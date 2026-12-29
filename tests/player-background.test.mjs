import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';
import { setImmediate as tick } from 'node:timers/promises';
import test from 'node:test';
import { createBackground, sendJob } from '../background.mjs';
import { install, replyText } from '../server/index.js';

const route = '/api/backends/chat-completions/generate';
const data = { type: 'normal', chat_completion_source: 'openai', messages: [], stream: true };
const first = 'data: {"choices":[{"delta":{"content":"前"}}]}\n\n';
const last = 'data: {"choices":[{"delta":{"content":"后"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n';
const req = (body, handle = 'one') => ({
    body, socket: new EventEmitter(), headers: { 'x-csrf-token': 'fixture' },
    session: { csrfToken: 'fixture' }, user: { profile: { handle }, directories: { root: 'test' } },
});
function response() {
    return Object.assign(new EventEmitter(), {
        chunks: [], setHeader() {}, status(code) { this.statusCode = code; return this; },
        write(chunk) { this.chunks.push(chunk); }, json(body) { this.value = body; },
        end() { this.writableEnded = true; }, destroy() { this.destroyed = true; this.emit('close'); },
    });
}

test('independent task survives a closed phone socket, replays exact bytes and isolates accounts', async t => {
    let call;
    const native = t.mock.fn(), layer = { handle: native };
    const close = install({ post(path, fn) { call = fn; } },
        { stack: [{ route: { path: '/generate', methods: { post: true }, stack: [layer] } }] });
    t.after(close);
    const command = (body, handle) => {
        const res = response();
        call(req(body, handle), res);
        return res;
    };
    const { scope } = command({ action: 'capability' }).value;
    const id = randomUUID(), request = req(data), phone = response();
    request.headers['x-selene-job'] = scope + '.' + id;
    layer.handle(request, phone);
    await tick();
    const [upstream, sink] = native.mock.calls[0].arguments;
    const abort = t.mock.fn();
    upstream.socket.on('close', abort);
    sink.write(first);
    phone.destroy();
    request.socket.emit('close');
    assert.equal(abort.mock.callCount(), 0);
    const follower = command({ action: 'result', id, live: true, offset: Buffer.byteLength(first) });
    sink.end(last);
    await tick();
    assert.equal(Buffer.concat(follower.chunks).toString(), last);
    assert.equal(follower.writableEnded, true);
    assert.equal(command({ action: 'result', id }).value.text, '前后');
    assert.equal(command({ action: 'result', id }, 'two').statusCode, 404);
    const denied = req({ action: 'result', id }), reply = response();
    delete denied.headers['x-csrf-token'];
    call(denied, reply);
    assert.equal(reply.statusCode, 403);
    const duplicate = response();
    layer.handle(request, duplicate);
    assert.equal(duplicate.statusCode, 409);
    assert.equal(native.mock.callCount(), 1);
    assert.equal(replyText(Buffer.from(first), true), undefined);
    const ordinary = req(data);
    ordinary.headers['x-cloudmoon-job'] = 'managed';
    layer.handle(ordinary, phone);
    assert.equal(native.mock.calls[1].arguments[0], ordinary);
    close();
    assert.equal(layer.handle, native);
});

test('foreground recovery only resumes the accepted job, including a hung mobile stream', async t => {
    const stream = new ReadableStream({ start(controller) { controller.enqueue(Buffer.from(first)); } });
    const send = t.mock.fn(async () => new Response(stream, { headers: { 'X-Selene-Job': 'local' } }));
    const job = { id: randomUUID(), live: true, header: 'X-Selene-Job', headers: () => ({}),
        command: async () => ({ state: 'running' }),
        root: { fetch: async (_, options) => {
            assert.deepEqual(JSON.parse(options.body), { action: 'result', id: job.id, offset: Buffer.byteLength(first), live: true });
            return new Response(last, { headers: { 'Content-Type': 'application/octet-stream' } });
        } } };
    const res = await sendJob(send, {}, job);
    const reader = res.body.getReader();
    assert.equal(Buffer.from((await reader.read()).value).toString(), first);
    await job.resume();
    assert.equal(Buffer.from((await reader.read()).value).toString(), last);
    assert.ok((await reader.read()).done);
    assert.equal(send.mock.callCount(), 1);
});

test('CloudMoon owns enabled requests and Selene can also use its server alone', async t => {
    const eventSource = new EventEmitter();
    const settings = { alerts: { background: true } };
    const ctx = { chatId: 'test', extensionSettings: { cloud_lounge_accelerator: settings }, eventSource,
        eventTypes: { CHAT_COMPLETION_SETTINGS_READY: 'ready', GENERATION_STOPPED: 'stop', GENERATION_ENDED: 'end' } };
    const original = t.mock.fn(async (url, init) => {
        if (url !== route) {
            assert.match(url, /cloud-lounge-accelerator/);
            return Response.json({ protocol: 1, scope: 'a'.repeat(64), live: true });
        }
        assert.ok(init.headers.get('X-CloudMoon-Job'));
        assert.equal(init.headers.has('X-Selene-Job'), false);
        return new Response(first + last, { headers: { 'X-CloudMoon-Job': 'local' } });
    });
    const root = { fetch: original };
    const jobs = createBackground({ root, context: () => ctx, headers: () => ({}), report() {} });
    await jobs.start();
    eventSource.emit('ready', data);
    assert.equal(root.fetch, original);
    settings.alerts.background = false;
    eventSource.emit('ready', { ...data, tools: [{}] });
    assert.equal(root.fetch, original);
    eventSource.emit('ready', data);
    await (await root.fetch(route, { method: 'POST', body: JSON.stringify(data) })).text();
    assert.equal(root.fetch, original);
    assert.equal(original.mock.callCount(), 2);
    eventSource.emit('end');
    eventSource.emit('ready', data);
    jobs.close();
    assert.equal(root.fetch, original);
    assert.deepEqual(eventSource.eventNames(), []);
});

test('fresh tab can preview by owner scope, cannot cancel from shared storage, and stays native without a server', async () => {
    const eventSource = new EventEmitter();
    const ctx = { eventSource, eventTypes: { CHAT_COMPLETION_SETTINGS_READY: 'ready', GENERATION_STOPPED: 'stop' } };
    const commands = [];
    let available = true;
    const scope = 'b'.repeat(64), id = randomUUID();
    const root = {
        fetch: async (url, init) => {
            if (!available) return new Response(null, { status: 404 });
            const body = JSON.parse(init.body);
            commands.push(body);
            return Response.json(body.action === 'capability' ? { scope, protocol: 1 } : { text: '原文' });
        },
        localStorage: { getItem: key => key.endsWith(scope) ? JSON.stringify({ id, at: Date.now() }) : null },
    };
    const create = () => createBackground({ root, context: () => ctx, headers: () => ({}), report() {} });
    const jobs = create();
    await jobs.start();
    assert.equal(await jobs.preview(), '原文');
    await jobs.stop();
    assert.deepEqual(commands, [{ action: 'capability' }, { action: 'result', id }]);
    jobs.close();
    available = false;
    const offline = create();
    await offline.start();
    const send = root.fetch;
    eventSource.emit('ready', data);
    assert.equal(root.fetch, send);
    offline.close();
});

test('capability detection alone never intercepts generation, user can opt in and back out', async () => {
    const eventSource = new EventEmitter();
    const ctx = { eventSource, chatId: 'c', eventTypes: { CHAT_COMPLETION_SETTINGS_READY: 'ready', GENERATION_STOPPED: 'stop' } };
    const send = async () => Response.json({ protocol: 1, scope: 'c'.repeat(64), live: true });
    const root = { fetch: send };
    const jobs = createBackground({ root, context: () => ctx, headers: () => ({}), report() {} });
    await jobs.probe();
    assert.equal(jobs.available, true);
    assert.deepEqual(eventSource.eventNames(), []);
    await jobs.start();
    await jobs.start();
    assert.equal(eventSource.listenerCount('ready'), 1);
    eventSource.emit('ready', data);
    assert.notEqual(root.fetch, send);
    jobs.detach();
    assert.equal(root.fetch, send);
    assert.deepEqual(eventSource.eventNames(), []);
    jobs.close();
});
