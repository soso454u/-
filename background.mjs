// SPDX-License-Identifier: AGPL-3.0-only
// Offset recovery adapted from soso454u/SillyTavern-Cloud-Lounge-Accelerator (2191372).
// Loaded only when the user explicitly requests background chat generation.
function token() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = 64 | bytes[6] & 15;
    bytes[8] = 128 | bytes[8] & 63;
    const hex = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function wait(signal, root, delay) {
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
        const timer = setTimeout(finish, delay);
        function finish() {
            clearTimeout(timer);
            root.removeEventListener?.('online', finish);
            signal.removeEventListener('abort', finish);
            if (signal.aborted) reject(signal.reason);
            else resolve();
        }
        root.addEventListener?.('online', finish, { once: true });
        signal.addEventListener('abort', finish, { once: true });
    });
}

// A dropped transport may replay bytes of the same job only. Never retry a POST to the model.
async function reconnect(job, offset, signal) {
    let delay = 1000;
    while (Date.now() < job.deadline) {
        signal.throwIfAborted();
        let res;
        try {
            res = await job.root.fetch(job.url, { method: 'POST', headers: job.headers(), signal,
                body: JSON.stringify({ action: 'result', id: job.id, offset, live: job.live || undefined }), cache: 'no-store' });
        } catch {
            await wait(signal, job.root, delay);
            delay = Math.min(15000, delay * 2);
            continue;
        }
        if (!res.ok) throw Error('无法取回后台任务，未重复生成。');
        if (res.headers.get('content-type')?.startsWith('application/octet-stream')) return res;
        if ((await res.json()).state !== 'running') throw Error('后台任务未正常完成。');
        await wait(signal, job.root, 1500);
    }
    throw Error('后台生成超时。');
}

export async function sendJob(send, init, job) {
    job.deadline = Date.now() + 30 * 60_000;
    const replay = new AbortController();
    const signal = !init.signal ? replay.signal : AbortSignal.any
        ? AbortSignal.any([init.signal, replay.signal]) : init.signal;
    let res, reader, offset = 0;
    const native = send(init);
    // Non-streaming requests may not send headers until the model finishes.
    // Show server ownership only after an acknowledgement, never on dispatch.
    let acknowledged = false;
    function confirm() {
        if (acknowledged || signal.aborted) return;
        acknowledged = true;
        job.confirm?.();
    }
    const probe = job.confirm && setTimeout(async () => {
        if (signal.aborted || job.root.document?.hidden) return;
        try {
            const result = await job.command('status', { id: job.id });
            if (result.state === 'running') confirm();
        } catch { /* No confirmation, keep the ordinary progress label. */ }
    }, 1500);
    // Mobile browsers can leave a pending read unresolved after the page becomes visible.
    // Check the exact job before detaching from a potentially healthy request.
    let resume;
    const returned = new Promise(resolve => { resume = resolve; });
    if (job.live) job.resume = async () => {
        if (job.checking || signal.aborted) return;
        job.checking = true;
        const pending = reader;
        const position = offset;
        try {
            const result = await job.command('status', { id: job.id });
            if (!job.resume || position !== offset || reader !== pending || signal.aborted
                || !['done', 'running'].includes(result.state)) return;
            confirm();
            if (!reader) resume(null);
            else {
                reader = null;
                void pending.cancel().catch(() => {});
            }
        } catch { /* A failed probe must not cancel a working stream. */ }
        finally { job.checking = false; }
    };
    try {
        try { res = await (job.resume ? Promise.race([native, returned]) : native); }
        catch (error) {
            if (signal.aborted) throw error;
        }
        if (!res) {
            void native.then(late => late.body?.cancel()).catch(() => {});
            res = await reconnect(job, 0, signal);
        } else {
            const mode = res.headers.get(job.header);
            if (!res.ok) job.failed?.();
            if (!mode || !res.ok || !res.body) {
                if (!mode) job.bypass?.();
                job.resume = null;
                return res;
            }
            confirm();
        }
        reader = res.body.getReader();
    } catch (error) { job.resume = null; throw error; }
    finally { clearTimeout(probe); }
    let cancelled = false;
    return new Response(new ReadableStream({
        async pull(controller) {
            try {
                while (!cancelled) {
                    if (!reader) {
                        const next = await reconnect(job, offset, signal);
                        if (cancelled) return next.body.cancel();
                        reader = next.body.getReader();
                    }
                    const source = reader;
                    let chunk;
                    try { chunk = await source.read(); }
                    catch (error) {
                        if (signal.aborted) throw error;
                        reader = null;
                        continue;
                    }
                    if (cancelled || reader !== source) continue;
                    if (chunk.done) { job.resume = null; return controller.close(); }
                    offset += chunk.value.length;
                    controller.enqueue(chunk.value);
                    return;
                }
            } catch (error) {
                job.resume = null;
                if (cancelled) return;
                job.failed?.();
                throw error;
            }
        },
        cancel(reason) {
            cancelled = true;
            job.resume = null;
            replay.abort();
            return reader?.cancel(reason);
        },
    }), { status: res.status, headers: res.headers });
}


const selene = '/api/plugins/selene-background/generation';
const cloud = '/api/plugins/cloud-lounge-accelerator/generation';
const cloudEnabled = ctx => ctx?.extensionSettings?.cloud_lounge_accelerator?.alerts?.background === true;
function compatible(data) {
    return ['normal', 'regenerate'].includes(data?.type) && Array.isArray(data.messages)
        && ['openai', 'custom'].includes(data.chat_completion_source) && !data.tools?.length
        && !data.request_images && !data.json_schema && (data.n ?? 1) === 1;
}

// Only arm for the native settings event. Never intercept companion or unrelated POSTs.
export function createBackground({ root, context, headers, report }) {
    const ctx = context(), events = ctx?.eventSource, types = ctx?.eventTypes || ctx?.event_types;
    const remove = events?.off || events?.removeListener;
    if (!events?.on || !remove || !types?.CHAT_COMPLETION_SETTINGS_READY || !types.GENERATION_STOPPED)
        throw Error('当前酒馆不支持后台生成事件');
    let backend, active, release, closed = false, probing, lastProbe = 0;
    const listeners = [];
    const status = value => { if (!closed) report(value); };
    const bind = (key, fn) => {
        if (types[key]) {
            events.on(types[key], fn);
            listeners.push(() => remove.call(events, types[key], fn));
        }
    };
    function endpoint(url) {
        return async (action, fields = {}) => {
            const response = await root.fetch(url, { method: 'POST', headers: headers(), cache: 'no-store',
                signal: AbortSignal.timeout(6000), body: JSON.stringify({ action, ...fields }) });
            if (!response.ok) throw Error('后台任务不可用或已过期');
            return response.json();
        };
    }
    function detect() {
        if (closed || backend) return;
        if (probing) return probing;
        lastProbe = Date.now();
        probing = (async () => {
            status('正在检查后台服务…');
            for (const url of cloudEnabled(context()) ? [cloud, selene] : [selene, cloud]) {
                if (closed) return;
                try {
                    const command = endpoint(url);
                    const cap = await command('capability');
                    if (closed) return;
                    if (cap.protocol !== 1 || !/^[a-f0-9]{64}$/.test(cap.scope)) continue;
                    backend = { root, url, command, headers, scope: cap.scope, live: cap.live === true,
                        header: url === cloud ? 'X-CloudMoon-Job' : 'X-Selene-Job',
                        key: 'selene.job.' + url + '.' + cap.scope };
                    status(url === cloud ? '已连接云月后台服务' : '已连接 Selene 后台服务');
                    return;
                } catch { /* Only capability requests can fall back to another server. */ }
            }
            status('未连接后台服务，继续使用酒馆原生生成');
        })().finally(() => { probing = null; });
        return probing;
    }
    // A fresh tab can preview a completed result after OS eviction. Never
    // allow this fallback to stop another tab's live generation.
    function remember(job) {
        const ref = JSON.stringify({ id: job.id, at: Date.now() });
        for (const storage of ['sessionStorage', 'localStorage']) {
            try { root[storage].setItem(job.key, ref); } catch { /* storage is optional */ }
        }
    }
    function recent(allowOtherTab = false) {
        if (active) return active;
        if (!backend) return;
        for (const storage of allowOtherTab ? ['sessionStorage', 'localStorage'] : ['sessionStorage']) {
            try {
                const ref = JSON.parse(root[storage].getItem(backend.key));
                if (ref?.id && ref.at > Date.now() - 40 * 60000) return { ...backend, id: ref.id };
                if (ref) root[storage].removeItem(backend.key);
            } catch { /* disabled storage */ }
        }
    }
    async function stop(job = recent()) {
        if (!job) return status('本标签页没有后台任务');
        try {
            const result = await job.command('stop', { id: job.id });
            status(result.state === 'cancelled' ? '后台任务已停止' : '后台任务已结束');
        } catch { status('未确认停止，请检查网络后重试'); }
    }
    function prepare(data) {
        release?.();
        const c = context();
        if (!backend || closed || !compatible(data) || !c?.chatId || c.groupId != null) return;
        if (cloudEnabled(c) && backend.url === cloud) {
            status('由云月管理，请在云月取回或停止任务');
            return;
        }
        const original = root.fetch;
        const expire = setTimeout(disarm, 10000);
        function disarm() {
            clearTimeout(expire);
            if (root.fetch === dispatch) root.fetch = original;
            if (release === disarm) release = null;
        }
        function dispatch(url, init) {
            if (release !== disarm || url !== '/api/backends/chat-completions/generate'
                || init?.method !== 'POST' || init.signal?.aborted) return original.apply(this, arguments);
            let matches = false;
            try { matches = JSON.stringify(data) === init.body; } catch { /* leave native behavior */ }
            if (!matches) return original.apply(this, arguments);
            disarm();
            const next = new Headers(init.headers);
            if (next.has('X-CloudMoon-Job') || next.has('X-Selene-Job') || c.chatId !== context()?.chatId)
                return original.apply(this, arguments);
            const job = active = { ...backend, id: token(),
                bypass() {
                    if (active !== job) return;
                    active = null;
                    status('本次由酒馆原生处理，未托管');
                },
                confirm() {
                    if (active !== job) return;
                    status('服务端已接手，断线后仍会生成');
                },
                failed() { if (active === job) status('传输中断，可稍后取回原文'); } };
            next.set(job.header, [job.scope, job.id].join('.'));
            // Store before dispatch. The browser may disappear before headers.
            remember(job);
            status('正在确认后台任务…');
            return sendJob(options => original.call(this, url, options), { ...init, headers: next }, job)
                .catch(error => { job.failed(); throw error; });
        }
        release = disarm;
        root.fetch = dispatch;
    }
    function end() {
        release?.();
        if (active) status('本轮已结束，可尝试取回完整原文');
        active = null;
    }
    function detach() {
        release?.();
        for (const off of listeners.splice(0)) off();
        active = null;
    }
    return {
        get available() { return !!backend && !closed; },
        probe: detect,
        start() {
            if (closed) return;
            if (!listeners.length) {
                bind('CHAT_COMPLETION_SETTINGS_READY', prepare);
                bind('GENERATION_STOPPED', () => { const job = active; end(); if (job) void stop(job); });
                bind('GENERATION_ENDED', end);
                bind('CHAT_CHANGED', end);
            }
            return detect();
        },
        detach,
        resume() {
            if (active) void active.resume?.();
            else if (!backend && Date.now() - lastProbe > 3000) void detect();
        },
        async preview() {
            const job = recent(true);
            if (!job) throw Error('此浏览器没有近期后台任务');
            const result = await job.command('result', { id: job.id });
            if (!result.text) throw Error(result.state === 'running' ? '仍在后台生成，请稍后取回' : '没有可取回的完整回复');
            return result.text;
        },
        stop,
        close() {
            closed = true;
            detach();
        },
    };
}
