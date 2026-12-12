import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');
const start = source.indexOf('  function cleanupContextEvents(){');
const end = source.indexOf('  function events(){', start);
function bindings(context) {
  const tasks = new Map(), warnings = [];
  const ROOT = { setTimeout: fn => { tasks.set(1, fn); return 1; }, clearTimeout: id => tasks.delete(id) };
  const result = new Function('ROOT', 'context', 'recommendation', 'console', `let disposed=false,contextEventBindings=[],contextRecommendationTimer=0,recommendPromptReady=false; const clearRecommendPrompt=()=>{};
    ${source.slice(start, end)}
    return {bindContextEvents,cleanupContextEvents,dispose(){disposed=true;},count:()=>contextEventBindings.length};`)(ROOT, () => context, () => tasks.set('ran', true), { warn: (...args) => warnings.push(args) });
  return { ...result, tasks, warnings };
}

test('missing or non-removable optional bus does not block startup', () => {
  bindings(null).bindContextEvents();
  const b = bindings({ eventSource: { on() { throw Error('must not subscribe'); } }, eventTypes: { CHAT_CHANGED: 'chat' } });
  b.bindContextEvents();
  assert.equal(b.count(), 0);
  assert.equal(b.warnings.length, 0);
});

test('one failed subscription preserves supported events and cleanup continues after a failed off', () => {
  const removed = [], callbacks = [];
  const b = bindings({ eventTypes: { CHAT_CHANGED: 'chat', MESSAGE_SWIPED: 'swipe', MESSAGE_EDITED: 'edit' }, eventSource: {
    on(type, fn) { if(type==='swipe') throw Error('unsupported'); callbacks.push(fn); },
    off(type) { removed.push(type); if(type==='edit') throw Error('already removed'); },
  } });
  b.bindContextEvents();
  assert.equal(b.count(), 2);
  callbacks[0]();callbacks[1]();
  assert.equal(b.tasks.size, 1);
  b.cleanupContextEvents();
  assert.deepEqual(removed, ['edit','chat']);
  assert.equal(b.tasks.size, 0);
  assert.equal(b.count(), 0);
  assert.equal(b.warnings.length, 2);
  b.dispose();callbacks[0]();
  assert.equal(b.tasks.size, 0);
});

test('legacy event_types and removeListener remain supported with alias deduplication', () => {
  const added = [], removed = [];
  const b = bindings({ event_types: { MESSAGE_SWIPED: 'same', CHAT_CHANGED: 'same' }, eventSource: {
    on: type => added.push(type), removeListener: type => removed.push(type),
  } });
  b.bindContextEvents();b.bindContextEvents();b.cleanupContextEvents();
  assert.deepEqual(added, ['same','same']);
  assert.deepEqual(removed, ['same','same']);
});
