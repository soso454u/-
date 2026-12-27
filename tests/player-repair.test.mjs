import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);}
const matching=section('function normalizeSongText','function lastLyricTime');
test('failed source resolution clears priming media without stopping a pending lyric lookup',()=>{
  const player={paused:false,src:'silent-ten-hours',pause(){this.paused=true;},removeAttribute(){this.src='';},load(){}};
  const repair=new Function('audio',`let cancelPlaybackProbe=()=>{},audioPriming=true,pendingPlaybackSelection=true,playbackWanted=true,playbackPhase='loading',lyricState='加载歌词…';const resetLyrics=message=>{lyricState=message;},releaseOfflineObjectUrl=()=>{},updatePlayButton=()=>{},paintTime=()=>{},clearMediaPosition=()=>{};${section('function clearFailedPlayback','function recoverStuckPlayback')};return ()=>{clearFailedPlayback();return {audioPriming,pendingPlaybackSelection,playbackWanted,playbackPhase,lyricState};};`)(player);
  const state=repair();assert.equal(player.src,'');assert.equal(player.paused,true);assert.equal(state.playbackPhase,'idle');assert.equal(state.audioPriming,false);assert.equal(state.playbackWanted,false);assert.equal(state.lyricState,'加载歌词…');
});

test('Legacy extra_data duration participates in strict version and lyric matching',()=>{
  const duration=new Function(`${matching};return songDuration;`)();
  assert.equal(duration({extra_data:{duration:226}}),226);
});

test('artist aliases and collaborator formatting are tolerant while identity remains explicit',()=>{
  const api=new Function(`${matching};return {scoreSongHit,scoreLyricHit,getSongArtist};`)();
  const song={title:'夜曲',artist:'周杰伦',duration:226,album:'十一月的萧邦'};
  for(const artist of ['周杰倫 (Jay Chou)','Jay Chou（周杰倫）','周杰倫 / Jay Chou','周杰倫 Jay Chou'])assert.ok(Number.isFinite(api.scoreSongHit({...song,artist},song)),artist);
  assert.equal(api.getSongArtist({singer:{name:'周杰倫'}}),'周杰倫');
  assert.ok(Number.isFinite(api.scoreSongHit({...song,artist:'周杰倫 + 合作歌手',duration:230},song)));
  for(const artist of ['周杰伦翻唱团','翻唱者','Jay Chou Tribute','周杰倫 (Cover)','Cover (周杰伦)'])assert.equal(api.scoreSongHit({...song,artist},song),-Infinity);
  assert.equal(api.scoreSongHit({...song,artist:'周杰倫/合作歌手',duration:0},song),-Infinity,'additional credits need duration evidence');
  assert.equal(api.scoreLyricHit({...song,artist:'周杰倫/合作歌手'},song),-Infinity,'audio tolerance does not mix cross-version lyrics');
  assert.equal(api.scoreLyricHit({...song,duration:235},song),-Infinity);
});
