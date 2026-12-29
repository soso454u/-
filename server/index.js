// SPDX-License-Identifier: AGPL-3.0-only
// Native stream adapter derived from soso454u/SillyTavern-Cloud-Lounge-Accelerator
// (2191372). Selene has no runtime dependency on CloudMoon.
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { Writable } from 'node:stream';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const maxBytes = 4 * 1024 * 1024;
const lifetime = 10 * 60_000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const compatible = data => ['normal', 'regenerate'].includes(data?.type)
    && ['openai', 'custom'].includes(data.chat_completion_source) && Array.isArray(data.messages)
    && !data.tools?.length && !data.json_schema && !data.request_images && (data.n ?? 1) === 1;

export function replyText(bytes, stream) {
    try {
        const raw = bytes.toString('utf8');
        const parts = stream ? raw.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trim()) : [raw];
        if (stream && parts.pop() !== '[DONE]') return;
        let finished = false;
        const content = [];
        for (const part of parts) {
            const data = JSON.parse(part);
            if (data.error || !Array.isArray(data.choices)) return;
            if (!data.choices.length) continue;
            const choice = data.choices[0];
            const delta = stream ? choice.delta : choice.message;
            if (finished || data.choices.length !== 1 || !delta || delta.tool_calls || delta.function_call
                || delta.refusal || delta.images || (delta.content != null && typeof delta.content !== 'string')) return;
            if (choice.finish_reason != null && choice.finish_reason !== 'stop') return;
            finished = choice.finish_reason === 'stop';
            if (delta.content) content.push(delta.content);
        }
        const text = content.join('');
        if (finished && text.trim() && text.trim() !== '...') return text;
    } catch { /* Malformed or interrupted streams must not count as completed. */ }
}

// Native OpenAI/Custom handlers only. Their close listener belongs to the job,
// not to a particular mobile connection. Keep the actual client as a live sink.
function run(job, req, res, native, finish) {
    const socket = new EventEmitter();
    const request = Object.create(req, { socket: { value: socket } });
    const chunks = [];
    const listeners = new Set();
    job.follow = (response, offset) => {
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > size || size > maxBytes)
            return response.status(416).json({ error: true });
        if (listeners.size >= 6) return response.status(429).json({ error: true });
        response.setHeader('Content-Type', 'application/octet-stream');
        response.setHeader('X-Accel-Buffering', 'no');
        response.setHeader('Cache-Control', 'no-store, no-transform');
        response.flushHeaders?.();
        response.once('close', () => listeners.delete(response));
        listeners.add(response);
        let pos = 0;
        for (const chunk of chunks) {
            const from = Math.max(0, offset - pos);
            if (from < chunk.length) response.write(chunk.subarray(from));
            pos += chunk.length;
        }
    };
    job.endFollowers = () => {
        for (const follower of listeners) {
            if (job.state === 'done') follower.end();
            else follower.destroy();
        }
        listeners.clear();
        job.follow = job.endFollowers = null;
    };
    let size = 0;
    const connected = () => !res.destroyed && !res.writableEnded;
    const sink = new Writable({
        write(chunk, encoding, done) {
            if (job.state !== 'running') return done();
            size += chunk.length;
            if (size <= maxBytes && chunks.length < 65536) chunks.push(chunk);
            else { size = maxBytes + 1; chunks.length = 0; }
            for (const follower of listeners) {
                if (size > maxBytes || follower.writableLength > maxBytes) follower.destroy();
                else follower.write(chunk);
            }
            if (connected()) {
                if (!res.headersSent) res.statusCode = sink.statusCode;
                if (res.writableLength > maxBytes) res.destroy();
                else res.write(chunk);
            }
            done();
        },
    });
    Object.assign(sink, {
        socket, statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        send(value) {
            if (typeof value !== 'string' && !Buffer.isBuffer(value)) {
                if (connected() && !res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8');
                value = JSON.stringify(value);
            }
            return this.end(value);
        },
        json(value) { return this.send(value); },
    });
    Object.defineProperty(sink, 'headersSent', { get: () => size > 0 });
    job.cancel = (state = 'cancelled') => {
        if (job.state !== 'running') return;
        finish(job, state);
        socket.emit('close');
        sink.destroy();
        if (connected()) res.destroy();
    };
    sink.on('error', () => job.cancel?.('failed'));
    sink.once('finish', () => {
        if (job.state !== 'running') return;
        const bytes = size <= maxBytes && sink.statusCode === 200 ? Buffer.concat(chunks, size) : null;
        job.text = bytes && replyText(bytes, req.body.stream);
        if (job.text) job.bytes = bytes;
        finish(job, job.text ? 'done' : 'failed');
        if (connected()) {
            if (!res.headersSent) res.statusCode = sink.statusCode;
            res.end();
        }
    });
    Promise.resolve().then(() => native(request, sink, () => job.cancel?.('failed')))
        .catch(() => job.cancel?.('failed'));
}

export const info = Object.freeze({
    id: 'selene-background', name: 'Selene 后台生成',
    description: 'Optional, in-memory recovery for native SillyTavern text requests.',
});

function account(req) {
    const token = req.session?.csrfToken;
    const handle = req.user?.profile?.handle, root = req.user?.directories?.root;
    if (!token || req.headers['x-csrf-token'] !== token || !handle || !root) return;
    return createHash('sha256').update(JSON.stringify([root, handle])).digest('hex');
}

export function install(api, router) {
    const routes = router?.stack?.filter(l => l.route?.path === '/generate' && l.route.methods.post);
    const layer = routes?.length === 1 && routes[0].route.stack.length === 1 && routes[0].route.stack[0];
    const native = layer?.handle;
    if (typeof native !== 'function') throw Error('Unsupported native generation route');
    let active = true;
    const jobs = new Map();

    function finish(job, state) {
        clearTimeout(job.timer);
        job.state = state;
        job.endFollowers?.();
        job.cancel = null;
        job.timer = setTimeout(() => jobs.delete(job.key), lifetime).unref();
    }
    function generate(req, res, next) {
        const tag = req.headers['x-selene-job'];
        if (!active || !tag || req.headers['x-cloudmoon-job'] || !compatible(req.body)) return native(req, res, next);
        const [scope, id] = tag.split('.');
        if (!uuid.test(id) || account(req) !== scope) return native(req, res, next);
        const key = scope + id;
        if (jobs.has(key)) return res.status(409).json({ error: true });
        const all = [...jobs.values()].filter(j => j.state !== 'expired');
        const mine = all.filter(j => j.scope === scope);
        if (mine.filter(j => j.state === 'running').length >= 2 || jobs.size >= 2048)
            return res.status(429).json({ error: true });
        if (all.length >= 16 || mine.length >= 6) {
            const oldest = (mine.length >= 6 ? mine : all).find(j => j.state !== 'running');
            if (!oldest) return res.status(429).json({ error: true });
            oldest.bytes = oldest.text = undefined;
            oldest.state = 'expired';
        }
        const job = { scope, key, state: 'running' };
        jobs.set(key, job);
        res.setHeader('Cache-Control', 'no-store, no-transform');
        res.setHeader('X-Selene-Job', 'local');
        job.timer = setTimeout(() => job.cancel?.('failed'), 30 * 60000).unref();
        run(job, req, res, native, finish);
    }
    layer.handle = generate;
    api.post('/generation', (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-transform');
        const scope = account(req);
        if (!active || !scope) return res.status(403).json({ error: true });
        const { action, id, offset, live } = req.body ?? {};
        if (action === 'capability') return res.json({ scope, protocol: 1, live: true });
        const job = uuid.test(id) && jobs.get(scope + id);
        if (!job) return res.status(404).json({ error: true });
        if (action === 'stop') job.cancel?.();
        if (action === 'result') {
            if (job.state === 'running' && live === true) return job.follow(res, offset);
            if (job.state === 'done') {
                if (offset == null) return res.json({ state: job.state, text: job.text });
                if (!Number.isSafeInteger(offset) || offset < 0 || offset > job.bytes.length)
                    return res.status(416).json({ error: true });
                return res.send(job.bytes.subarray(offset));
            }
        }
        return res.json({ state: job.state });
    });
    return () => {
        active = false;
        if (layer.handle === generate) layer.handle = native;
        for (const job of jobs.values()) {
            job.cancel?.();
            clearTimeout(job.timer);
        }
        jobs.clear();
    };
}

let dispose;
export async function init(api) {
    const file = join(process.cwd(), 'src/endpoints/backends/chat-completions.js');
    const { router } = await import(pathToFileURL(file).href);
    dispose?.();
    dispose = install(api, router);
}
export function exit() {
    dispose?.();
    dispose = undefined;
}
