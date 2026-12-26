import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');
function section(start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first);
  return source.slice(first, last);
}
function lyrics() {
  return new Function(`
    const isVideoEntry=()=>false,audio={duration:240};
    let disposed=false,lyricTimeline=[];const lyricCache=new Map(),lyricRequests=new Map();
    ${section('function normalizeSongText', 'function activeLyricIndex')}
    ${section('function activeLyricIndex', 'function renderImmersiveLyrics')}
    return {parseLrcGroups,mergeLyricTimeline,scoreLyricHit,lyricFitsAudio,lyricTimelinesMatch,resolveLyrics,
      index:(rows,time)=>{lyricTimeline=rows;return activeLyricIndex(time);}};
  `)();
}
const ok = value => ({ ok: true, status: 200, json: async () => value });
const song = { title: 'Song', artist: 'Singer', source: 'netease', lyricId: 'lyric-7', mediaId: 'track-1', duration: 240 };

test('common LRC precision, repeated tags, offsets and blank interludes retain real line timings', () => {
  const { parseLrcGroups } = lyrics();
  const rows = parseLrcGroups('[offset:-100]\r[00:01.1][00:02,123]Hello\r[00:03:45]World\r[00:04]\r[00:67]invalid\r[1:02:03.456]Long');
  assert.deepEqual(rows, [
    { time: 1, lines: ['Hello'] }, { time: 2.023, lines: ['Hello'] },
    { time: 3.35, lines: ['World'] }, { time: 3.9, lines: [] },
    { time: 3723.356, lines: ['Long'] },
  ]);
});

test('Enhanced LRC retains word boundaries, offsets, repeated lines and a final end tag', () => {
  const { mergeLyricTimeline } = lyrics();
  const rows = mergeLyricTimeline(
    '[offset:100]\n[00:02.000][00:08]<00:02.100>今<00:02.400>晚<00:02.900>',
    '[00:02.100]Tonight',
  );
  assert.deepEqual(rows[0].lines, ['今晚', 'Tonight']);
  assert.deepEqual(rows[0].wordTimes, [
    { text: '今', start: 2.2, end: 2.5 },
    { text: '晚', start: 2.5, end: 3 },
  ]);
  assert.equal(rows[1].wordTimes[0].start.toFixed(1), '8.2');
  assert.equal(mergeLyricTimeline('[00:02]<00:03>A<00:02.5>B', '')[0].wordTimes, undefined);
});

test('translation gaps and tightly spaced lines never steal the next translation', () => {
  const { mergeLyricTimeline } = lyrics();
  assert.deepEqual(mergeLyricTimeline('[00:10]A\n[00:11]B\n[00:12]C', '[00:11]乙\n[00:12.010]丙'), [
    { time: 10, lines: ['A'] }, { time: 11, lines: ['B', '乙'] }, { time: 12, lines: ['C', '丙'] },
  ]);
  assert.deepEqual(mergeLyricTimeline('[00:01]A\n[00:01.100]B', '[00:01.060]乙')[0].lines, ['A']);
});

test('long outros are valid, out-of-range timings are rejected, and seeking uses the correct boundary', () => {
  const api = lyrics(), rows = api.parseLrcGroups('[00:05]A\n[01:00]B\n[01:10]');
  assert.equal(api.lyricFitsAudio('[01:00]last sung line', 240), true);
  assert.equal(api.lyricFitsAudio('[04:20]wrong version', 240), false);
  assert.equal(api.index(rows, 4.99), -1);
  assert.equal(api.index(rows, 60), 1);
  assert.equal(api.index(rows, 70), 2);
  assert.equal(api.index(rows, 5), 0);
  assert.equal(api.lyricTimelinesMatch('[00:10]A\n[00:20]B', '[00:11]甲\n[00:20]乙'), false);
});

test('cross-source matching requires exact singers, version and measured duration', () => {
  const { scoreLyricHit } = lyrics();
  assert.ok(Number.isFinite(scoreLyricHit({ name: 'Song', artist: ['Singer'], dt: 240500 }, song)));
  for (const item of [
    { name: 'Song', artist: ['Singer'] },
    { name: 'Song (Live)', artist: ['Singer'], duration: 240 },
    { name: 'Song', artist: ['Singer tribute'], duration: 240 },
    { name: 'Song', artist: ['Singer', 'Guest'], duration: 240 },
    { name: 'Song', artist: ['Singer'], duration: 260 },
  ]) assert.equal(scoreLyricHit(item, song), -Infinity);
});

test('immersive empty/error/instrumental states replace loading text without a new timeline', () => {
  const box = { textContent: '', children: [], replaceChildren() { this.textContent = ''; } };
  const DOC = { querySelector: () => box, getElementById: () => ({ classList: { contains: () => false } }) };
  const render = new Function('DOC', `const ID='player',lyricTimeline=[];let lyricState='加载歌词…';${section('function renderImmersiveLyrics', 'function paintTime')};return state=>{lyricState=state;renderImmersiveLyrics(-1);};`)(DOC);
  for (const state of ['加载歌词…', '暂无歌词', '纯音乐 · 请欣赏', '歌词暂时加载失败']) {
    render(state);assert.equal(box.textContent, state);
  }
});

test('hidden lyrics build no rows and seeking only updates the two highlight neighborhoods',()=>{
  let visible=false,writes=0;
  const box={children:[],style:{setProperty(){}},replaceChildren(){this.children=[];},appendChild(row){this.children.push(row);},scrollTo(){}};
  const DOC={querySelector:()=>box,getElementById:()=>({classList:{contains:()=>visible}}),
    createElement:()=>({dataset:{},appendChild(){},classList:{toggle(){writes++;}},
      setAttribute(name){if(name==='aria-current')this.active=true;},removeAttribute(){this.active=false;}})};
  const timeline=Array.from({length:500},(_,time)=>({time,lines:[String(time)]}));
  const render=new Function('DOC','lyricTimeline',`const ID='test',ROOT={},clock=String;
    ${section('function renderImmersiveLyrics','function paintTime')};return (index,force,next)=>{if(next)lyricTimeline=next;renderImmersiveLyrics(index,force);};`)(DOC,timeline);
  render(1);assert.equal(box.children.length,0);
  visible=true;render(1);assert.equal(box.children.length,500);
  assert.equal(box.children[1].active,true);
  visible=false;render(123);writes=0;
  visible=true;render(450);
  assert.equal(writes,12);
  assert.deepEqual(box.children.filter(row=>row.active),[box.children[450]]);
  render(450,true);assert.equal(writes,12);
  render(-1);assert.equal(box.children.some(row=>row.active),false);
  visible=false;render(0,false,[{time:0,lines:['new']}]);
  assert.equal(box.children.length,0);
  visible=true;render(0);
  assert.equal(box.children.length,1);
  assert.equal(box.children[0].active,true);
});

test('floating lyric ticks reuse layout but a resize or a new line measures again',()=>{
  let reads=0;
  const text={style:{}},el={classList:{toggle(){}},style:{setProperty(){},removeProperty(){}},
    querySelector:()=>text,getBoundingClientRect(){reads++;return {height:30};}};
  const render=new Function('DOC',`const ID='test',ROOT={},audio={duration:100},settings={floatingLyrics:true,desktopPosition:{}},
    isMobile=()=>false,stopFloatingLyricAnimation=()=>{},lyricTimeline=[{lines:['same']},{lines:['same']}];
    ${section('function renderDesktopLyrics','const dataRequestControllers')};return renderDesktopLyrics;`)({getElementById:()=>el});
  for(let n=0;n<20;n++)render('same',0,n/4,true);
  assert.equal(reads,1);
  render('same',0,5);assert.equal(reads,2);
  render('same',1,6,true);assert.equal(reads,3);
});

test('one automatic lyric lookup keeps GD identities separate from playback and rejects incorrect timelines',async()=>{
  const calls=[];
  let text='[00:02]Preferred';
  const resolve=new Function('gatewayRequest',`
    const managedTrack=s=>({...s});
    ${section('function normalizeSongText','function activeLyricIndex')}
    return resolveLyrics;
  `)(async(op,b)=>{calls.push([op,b.source,b.song]);if(!text)throw Error('offline');return {original:text};});
  const original=Object.freeze({...song,source:'XQ',songmid:'old',id:'old',lyricId:'old'});
  const gd={source:'B',id:'new',lyricId:'lyric'};
  assert.equal((await resolve(original,undefined,gd)).original,text);
  assert.deepEqual(calls[0],['lyrics','AUTO',{title:song.title,artist:song.artist,duration:song.duration,...gd}]);
  assert.equal(original.lyricId,'old');
  const track={...song,source:'A',id:'original',lyricId:'exact'};
  await resolve(track,undefined,gd);
  assert.deepEqual(calls[1],['lyrics','AUTO',track]);
  text='[05:00]Wrong';
  assert.deepEqual(await resolve(song),{});
  text='';
  await assert.rejects(resolve(song),/offline/);
  assert.deepEqual(await resolve(song,()=>false),{});
  assert.equal(calls.length,4);
});
