import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const source = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');
const section = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)));
function fixture(mode, session) {
    let queued;
    const root = { setTimeout(fn) { queued = fn; return 1; }, clearTimeout() { queued = null; } };
    const audio = { paused: true, currentTime: 42, count: 0, async play() { this.count++; } };
    const doc = { hidden: true };
    const controls = new Function('ROOT', 'audio', 'audioSession', 'DOC', 'settings', `
        let interruptionRetryTimer=0,interruptionRetryCount=0,playRequest=1,playbackWanted=true;
        let current={},verifiedPlaybackSong=current,disposed=false,pendingPlaybackSelection=false;
        let audioPriming=false,cancelPlaybackProbe=null,priority=0;
        const setupMediaSession=()=>{},checkpointPlayback=()=>{},setStatus=()=>{};
        const resumeMainAudioFromMediaSession=async()=>{applyAudioSessionMode();priority++;};
        ${section('  let ownedSessionMode=', '  function setMediaAction(')}
        return {recover:scheduleInterruptionRecovery,change:handleAudioSessionState,
            priority:()=>priority,pause:()=>{playbackWanted=false;},skip:()=>{playRequest++;}};
    `)(root, audio, session, doc, { audioSessionMode: mode });
    return { ...controls, audio, doc, fire() { const run = queued; queued = null; return run?.(); } };
}

test('mix resumes the same song after system interruption, without changing to priority or retrying in a loop', async () => {
    const session = { type: 'ambient', state: 'interrupted' };
    const f = fixture('mix', session);
    f.change();
    await f.fire();
    assert.equal(f.audio.count, 0);
    session.state = 'active';
    f.change();
    await f.fire();
    f.recover();
    await f.fire();
    assert.equal(f.audio.count, 1);
    assert.equal(f.audio.currentTime, 42);
    assert.equal(session.type, 'ambient');
    assert.equal(f.priority(), 0);
});

test('unsupported mix waits for foreground, and manual pause or changing tracks cancels recovery', async () => {
    for (const action of ['pause', 'skip', 'resume']) {
        const f = fixture('mix', null);
        f.recover();
        await f.fire();
        assert.equal(f.audio.count, 0);
        f.doc.hidden = false;
        f.recover();
        if (action !== 'resume') f[action]();
        await f.fire();
        assert.equal(f.audio.count, action === 'resume' ? 1 : 0);
    }
});

test('priority still requests the playback session in the background', async () => {
    const session = { type: 'auto', state: 'active' };
    const f = fixture('priority', session);
    f.recover();
    await f.fire();
    assert.equal(f.priority(), 1);
    assert.equal(session.type, 'playback');
});
