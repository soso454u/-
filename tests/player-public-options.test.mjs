import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);}
const track=()=>({id:'netease:1',mediaId:'1',source:'netease',audio:'https://old.test/audio'});
function harness(playback=async()=>true){
  const events=[],calls=[],cache=new Map();
  const ROOT={CustomEvent:class{constructor(type,{detail}){this.type=type;this.detail=detail;}},dispatchEvent:event=>events.push(event)};
  const button={dataset:{},setAttribute(){}};
  const api=new Function('ROOT','calls','gdResponses','playback','button',`
    const ID='test',DOC={getElementById:()=>({}),querySelector:()=>button},SOURCE_CODES=['A','B'],sourceRates=new Map([['B',['320','192']]]),
      settings={playMode:'loop'},playbackSources=new WeakMap();
    let playbackPublicReady=true,disposed=false,current=null,verifiedPlaybackSong=null,audioPriming=false,pendingPlaybackSelection=false,playRequest=0,lastPlaybackOptionsStateKey='';
    const audio={src:'',dataset:{}},isVideoEntry=s=>s.source==='bilibili-video';
    const save=()=>{calls.push('save');emitPlaybackOptionsState();};
    const toast=()=>{};
    const play=song=>{playRequest++;verifiedPlaybackSong=null;calls.push(['play',song]);return playback(song).then(started=>{if(started){verifiedPlaybackSong=song;audio.src='https://new.test/audio';}return started;});};
    ${section('  function updatePlayMode','  function nextSong')}
    ${section('  function playbackSourceChoice','  async function managedCover')}
    ${section('  function sourceQualityPreference','  async function resolveManaged')}
    ${section('  function playbackSourceOptions','  function bindPlaybackSources')}
    ${section('  // Optional playback controls','  // Lyrics protocol v1')}
    return {getPlayMode:getPublicPlayMode,setPlayMode:setPublicPlayMode,getPlaybackSources:getPublicPlaybackSources,
      setPlaybackSource:setPublicPlaybackSource,emitPlaybackOptionsState,settings,audio,
      select(song){current=song;verifiedPlaybackSong=null;emitPlaybackOptionsState();},
      menuSelect:source=>selectPlaybackSource(current,source),menuQuality:quality=>selectPlaybackSource(current,'B',quality),
      cancel:()=>playRequest++,unload(){disposed=true;emitPlaybackOptionsState();playbackPublicReady=false;},
    };
  `)(ROOT,calls,cache,playback,button);
  return {...api,events,calls,cache,button};
}

test('mode updates one saved setting and the existing UI path, with validated input and deduplicated events',()=>{
  const api=harness();assert.deepEqual(api.getPlayMode(),{ok:true,mode:'loop'});
  for(const mode of ['one','shuffle','loop']){assert.deepEqual(api.setPlayMode(mode),{ok:true,mode});assert.equal(api.settings.playMode,mode);assert.equal(api.button.dataset.mode,mode);}
  const count=api.events.length;api.setPlayMode('loop');api.emitPlaybackOptionsState();assert.equal(api.events.length,count);
  assert.equal(api.calls.filter(x=>x==='save').length,4);
  assert.equal(api.setPlayMode('invalid').error.code,'INVALID_MODE');assert.equal(api.settings.playMode,'loop');
  api.unload();assert.equal(api.setPlayMode('one').error.code,'UNLOADED');assert.equal(api.getPlayMode().ok,false);
});

test('sources and qualities follow live configuration, reject unsupported operations and return fresh copies',async()=>{
  const api=harness();assert.equal(api.getPlaybackSources().error.code,'NO_TRACK');
  api.select(track());let state=api.getPlaybackSources();
  assert.deepEqual(state.options.map(x=>x.id),['auto','A','B']);
  state.options[0].label='changed';state.qualityOptions.pop();assert.equal(api.getPlaybackSources().options[0].label,'自动回退');
  assert.equal((await api.setPlaybackSource('https://fake.test')).error.code,'INVALID_SOURCE');
  for(const source of ['direct','bilibili-video']){api.select({...track(),source});assert.equal((await api.setPlaybackSource('auto')).error.code,'UNSUPPORTED_TRACK');}
});

test('public and menu controls share the same catalog and selection',async()=>{
  const api=harness();api.select(track());
  const state=await api.setPlaybackSource('B');
  assert.equal(state.ok,true);assert.equal(state.selected,'B');
  assert.deepEqual(state.qualityOptions.map(x=>x.id),['','320','192']);
  await api.menuSelect('A');assert.equal(api.getPlaybackSources().selected,'A');
  await api.menuQuality('192');assert.equal(api.getPlaybackSources().quality,'192');
  assert.equal(api.events.at(-1).type,'selene-music-playback-options-state');
  const count=api.events.length;for(let i=0;i<10;i++){api.audio.currentTime=i;api.emitPlaybackOptionsState();}
  assert.equal(api.events.length,count);
  api.unload();assert.equal(api.events.at(-1).detail.loaded,false);assert.equal(api.events.at(-1).detail.trackId,'');assert.equal(api.events.at(-1).detail.actualSource,'');
});

test('failed, replaced and unloaded replays return structured errors without changing another track',async()=>{
  let finish;const api=harness(()=>new Promise(resolve=>{finish=resolve;}));api.select(track());
  const pending=api.setPlaybackSource('B');api.select({...track(),id:'netease:2'});finish(true);
  assert.equal((await pending).error.code,'CANCELED');
  const failed=harness(async()=>false);failed.select(track());assert.equal((await failed.setPlaybackSource('auto')).error.code,'PLAYBACK_NOT_STARTED');
  const thrown=harness(async()=>{throw Error('internal secret');});thrown.select(track());
  const error=await thrown.setPlaybackSource('auto');assert.equal(error.error.code,'PLAYBACK_FAILED');assert.doesNotMatch(JSON.stringify(error),/internal secret/);
  const unloading=api.setPlaybackSource('auto');api.unload();finish(true);assert.equal((await unloading).error.code,'UNLOADED');
});

test('single-rate catalogs label the fixed quality, leaving multi-rate choices available',()=>{
  const fixed=new Function(`
    const SOURCE_CODES=['XW','CYQ','A','NEW','XQ'],SOURCE_UI_NAMES={A:'网易 · A'};
    const sourceRates=new Map([['XW',['standard']],['CYQ',['auto']],['A',['128','320']],['NEW',['192']],['XQ',['high','standard']]]);
    ${section('function qualityLabel','function sourceQualityOptions')}
    return fixedQualityLabel;
  `)();
  assert.equal(fixed('XW'),'标准音质 · 仅此档');
  assert.equal(fixed('CYQ'),'');
  assert.equal(fixed('NEW'),'192 kbps · 仅此档');
  assert.equal(fixed('A'),'');
});
