import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const script = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');
function section(start, end) {
  const first = script.indexOf(start), last = script.indexOf(end, first);
  assert.ok(first >= 0 && last > first);
  return script.slice(first, last);
}

const meting = 'https://meting.test/api';
const worker = 'https://tang.api.s01s.cn/music_open_api.php';
const track = { title: '测试歌曲', artist: '原唱歌手', source: 'joox', mediaId: 'joox-only', gdLyricId: 'gd-lyrics', duration: 226 };
const songId = '002FsceO4WxKyF';
function workerQuery(url, options) {
  assert.equal(`${url.origin}${url.pathname}`, worker);
  assert.equal(options.method, 'GET');
  assert.equal(options.credentials, 'omit');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.headers, undefined);
  assert.equal(options.body, undefined);
  return Object.fromEntries(url.searchParams);
}
function player(fetch, enabled, resolveGd = () => null, playMedia = () => {}, savedSongs = [], { now = Date.now, offline = () => null, delay = setTimeout, metadataBases = [meting], coverBases = metadataBases, xhs = {}, rootExtras = {} } = {}) {
  const audio = { dataset: {}, duration: 226, pause() {} };
  const urls = [], lyrics = [], fallback = [], statuses = [], saves = [], countdowns = [];
  const build = new Function('ROOT', 'audio', 'fetch', 'enabled', 'xhs', 'urls', 'lyrics', 'fallback', 'statuses', 'resolveGd', 'playMedia', 'savedSongs', 'saves', 'Date', 'offline', 'countdowns', `
    const SELENE_METING_API=${JSON.stringify(meting)},GD_SOURCES=['netease','joox'],GD_SOURCE_LABELS={tencent:'QQ',netease:'网易云'},METING_METADATA_APIS=${JSON.stringify(metadataBases)},METING_COVER_APIS=${JSON.stringify(coverBases)};
    const getResponseUrl=value=>value||'';
    ${section('const defaults =', 'const KEEPALIVE_NAME').replace('DEFAULT_COMPANION_PRESET', "''").replace('DEFAULT_RECOMMEND_PROMPT', "''")}
    const isVideoEntry=()=>false,bilibiliPlayer={close(){}};
    const settings={...defaults,xhsNetease:false,xhsQQ:false,...xhs,lxMusicEnabled:enabled??defaults.lxMusicEnabled,playlists:[{songs:savedSongs}]},playbackSources=new WeakMap(),dataRequestControllers=new Set(),failedPlaybackUrls=new Set();
    let queue=[],queueIndex=-1,verifiedPlaybackSong=null,resumePoint=null;
    const checkpointPlayback=()=>{},recordPlaybackStart=()=>false;let current=null;
    const reuseLibraryCovers=()=>false,count=()=>{},playListEntry=play,save=()=>saves.push(structuredClone(savedSongs));
    const setStatus=(message,persistent,retryAt)=>{statuses.push(message);if(retryAt)countdowns.push(retryAt);},toast=(kind,message)=>statuses.push(message);
    let playRequest=0,disposed=false,pendingPlaybackSelection=false,playbackWanted=false,playbackPhase='',audioPriming=false;
    let playbackRecoveryCount=0,playbackBlobRetryUsed=false,lyricTimeline=[],currentLyricWords='',lyricState='';
    const emitPlaybackOptionsState=()=>{},emitLyricsState=()=>{},resetLyrics=(message='暂无歌词')=>{lyricTimeline=[];currentLyricWords='';lyricState=message;};
    const cancelPlaybackProbe=()=>{},applyAudioSessionMode=()=>{},pauseKeepAliveForTrack=()=>{},primeAudioFromGesture=()=>{},updatePlayButton=()=>{},show=(song,message)=>{current=song;if(message!==undefined)resetLyrics(message);},paintTime=()=>{};
    const playOfflineSong=async()=>offline(),gdFallback=async(song,attempt,isActive,excluded,sources,onSource,quick,preferences)=>{fallback.push(sources);return resolveGd(sources,song,preferences);};
    const isNotAllowed=e=>e.name==='NotAllowedError',clearFailedPlayback=()=>{playbackWanted=false;},mediaDetail=e=>e.message;
    const playUrl=async(url,label,isolated,options)=>{urls.push({url,label,isolated,options});return playMedia(url);};
    const recordCompanionPlay=()=>{},maybeAutoCompanion=()=>{},applyCurrentCover=()=>{};
    const resolveLyrics=async()=>{lyrics.push('fallback');return {original:'[00:01]备用歌词',translation:''};};
    ${section('function lyricFitsAudio','function isInstrumental')}
    ${section('async function loadLyrics','const LX_SOURCES=')}
    const console={warn(){}};
    ${section('function normalizeSongText', '// Share upstream cooldown')}
    ${section('function metingSearchUrl', 'async function coverSearch')}
    ${section('function playbackSourceChoice', 'async function gdCover')}
    ${section('const playlistPlaybackOrigins=', 'function bindDesktopLyrics')}
    ${section('let musicProxyUnavailable=false;','async function gdTransportFetch')}
    ${section('const LX_SOURCES=', 'function parse(text')}
    return {play,playLxSource,searchMetingSource,cancel:()=>{playbackWanted=false;++playRequest;},playSaved:()=>{playPlaylistAt(savedSongs);return pendingPlay?.promise;},select:(song,source,quality)=>playbackSources.set(song,{source,quality}),quality:value=>settings.s01sQuality=value,timeline:()=>lyricTimeline};
  `);
  return { ...build({ ...rootExtras, AbortController, setTimeout: delay, clearTimeout }, audio, fetch, enabled, xhs, urls, lyrics, fallback, statuses, resolveGd, playMedia, savedSongs, saves, { now, parse: Date.parse }, offline, countdowns), urls, lyrics, fallback, statuses, saves, countdowns };
}

const qqSong = () => ({ ...track, source: 'tencent', mediaId: songId, gdSource: 'tencent' });
const payload = extra => ({ song_mid: songId, song_play_url: 'http://cdn.test/default.m4a', song_play_time: 226, song_lyric: '[00:01]为你弹奏萧邦的夜曲', ...extra });

test('auto prioritizes Netease even with a cached QQ MID or saved QQ audio',async()=>{
  for(const song of [{...track,source:'netease',qqMid:songId},{...qqSong(),audio:'https://cdn.test/saved'}]){
    const api=player(async()=>Response.json(payload()),true,()=>({source:'netease',offline:false}));
    await api.play(song);
    assert.deepEqual(api.fallback,[['netease']]);assert.deepEqual(api.urls,[]);
  }
});

test('auto falls back to QQ after Netease, manual QQ skips GD and cancellation stops fallback',async()=>{
  for(const mode of ['auto','manual','cancel']){
    const order=[],song={...track,source:'netease',qqMid:songId};
    const api=player(async()=>{order.push('qq');return Response.json(payload());},true,sources=>{
      order.push(...sources);if(mode==='cancel')api.cancel();return null;
    });
    if(mode==='manual')api.select(song,'lx-tencent');
    await api.play(song);
    assert.deepEqual(order,mode==='auto'?['netease','qq']:mode==='manual'?['qq']:['netease']);
  }
});

test('S01S uses GET mid only, upgrades audio to HTTPS and uses the same response lyrics', async () => {
  let calls = 0;
  const api = player(async (url, options) => {
    calls++;
    assert.deepEqual(workerQuery(url, options), { mid: songId });
    return Response.json(payload());
  });
  const song = qqSong();
  await api.play(song);
  assert.equal(calls, 1);
  assert.equal(api.urls[0].url, 'https://cdn.test/default.m4a');
  assert.deepEqual(api.timeline()[0].lines, ['为你弹奏萧邦的夜曲']);
  assert.deepEqual(api.lyrics, []);
  assert.equal(song.audio, undefined);
});

test('each quality selects its own field without additional API requests', async () => {
  for (const [quality, field] of Object.entries({ auto: 'song_play_url', standard: 'song_play_url_standard', hq: 'song_play_url_hq', sq: 'song_play_url_sq', pq: 'song_play_url_pq' })) {
    let calls = 0;
    const api = player(async () => { calls++; return Response.json(payload({ [field]: 'https://cdn.test/' + quality })); });
    api.quality(quality);
    await api.play(qqSong());
    assert.equal(calls, 1);
    assert.equal(api.urls[0].url, 'https://cdn.test/' + quality);
  }
});

test('unavailable addresses and service errors continue through the existing independent fallback', async () => {
  for (const response of [
    Response.json(payload({ song_play_url: '', song_play_url_pq: '' })),
    Response.json({ message: 'unavailable' }, { status: 503 }),
    Response.json({ song_mid: 'wrong', song_play_url: 'https://cdn.test/wrong' }),
  ]) {
    let calls = 0;
    const api = player(async () => { calls++; return response; }, true, () => ({ source: 'netease', offline: false }));
    api.quality('pq');
    await api.play({ ...qqSong(), lxSearch: true });
    assert.equal(calls, 1);
    assert.deepEqual(api.fallback, [['netease', 'joox']]);
    assert.deepEqual(api.urls, []);
  }
});

test('default quality can recover from an unusable format using a compatible URL from the same response', async () => {
  let calls = 0;
  const api = player(async () => { calls++; return Response.json(payload({ song_play_url: 'https://cdn.test/unsupported.flac', song_play_url_hq: 'https://cdn.test/compatible.m4a' })); },
    true, () => null, url => { if (url.endsWith('.flac')) throw Error('decode'); });
  await api.play(qqSong());
  assert.equal(calls, 1);
  assert.deepEqual(api.urls.map(row => row.url), ['https://cdn.test/unsupported.flac', 'https://cdn.test/compatible.m4a']);
});

test('missing or mistimed S01S lyrics use the normal lyric fallback', async () => {
  for (const song_lyric of ['', '[10:00]不匹配的歌词']) {
    const api = player(async () => Response.json(payload({ song_lyric })));
    await api.play(qqSong());
    assert.deepEqual(api.lyrics, ['fallback']);
    assert.deepEqual(api.timeline()[0].lines, ['备用歌词']);
  }
});

test('switching from S01S to another source clears its lyrics', async () => {
  const api = player(async () => Response.json(payload()), true, () => ({ source: 'netease', offline: false }));
  const song = qqSong();
  api.select(song, 'lx-tencent');
  await api.play(song);
  api.select(song, 'netease');
  await api.play(song);
  assert.deepEqual(api.lyrics, ['fallback']);
  assert.deepEqual(api.timeline()[0].lines, ['备用歌词']);
});

test('cancellation and browser playback denial do not apply the response lyrics', async () => {
  let complete;
  let begin;
  const started = new Promise(resolve => { begin = resolve; });
  const api = player(() => new Promise(resolve => { complete = resolve; begin(); }));
  const pending = api.play(qqSong());
  await started;
  api.cancel();
  complete(Response.json(payload()));
  await pending;
  assert.deepEqual(api.urls, []);
  assert.deepEqual(api.timeline(), []);

  const denied = player(async () => Response.json(payload()), true, () => assert.fail('No fallback on browser denial'), () => { throw new DOMException('denied', 'NotAllowedError'); });
  await denied.play({...qqSong(),lxSearch:true});
  assert.match(denied.statuses.at(-1), /浏览器阻止播放/);
  assert.deepEqual(denied.timeline(), []);
});


const backupMeting='https://backup.test/api';
const searchRow=(mid,extra={})=>({title:track.title,author:track.artist,songmid:mid,...extra});

test('S01S checks the second metadata provider when the first has only a cover',async()=>{
  const searches=[],mids=[];
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn'){mids.push(url.searchParams.get('mid'));return Response.json(payload());}
    searches.push(url.origin);
    return Response.json(url.hostname==='meting.test'?[searchRow('001AT6MC1nTzDO',{author:'翻唱歌手'})]:[searchRow(songId)]);
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting]});
  const song={...track};await api.play(song);
  assert.deepEqual(searches,['https://meting.test','https://backup.test']);
  assert.deepEqual(mids,[songId]);assert.equal(api.urls.length,1);assert.equal(song.qqMid,songId);
});

test('S01S restores v146 metadata priority for cross-platform recordings',async()=>{
  const searches=[];
  const song={...track,title:track.title+' (Live)'};
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload());
    searches.push(url.origin);return Response.json([searchRow(songId,{title:song.title})]);
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting],coverBases:[backupMeting,meting]});
  await api.play(song);
  assert.deepEqual(searches,['https://meting.test']);assert.equal(api.urls.length,1);
});

test('S01S continues to the backup provider after a search service error',async()=>{
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload());
    if(url.hostname==='meting.test')throw TypeError('Load failed');
    return Response.json([searchRow(songId)]);
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting]});
  await api.play({...track});assert.equal(api.urls.length,1);
});

test('QQ search accepts a validated MID in id but rejects numeric track IDs',async()=>{
  const api=player(async()=>Response.json([
    {title:track.title,author:track.artist,id:'12345678901234'},
    {title:track.title,author:track.artist,id:songId},
  ]),true);
  const rows=await api.searchMetingSource('tencent',track.title);
  assert.deepEqual(rows.map(row=>row.mediaId),[songId]);
});

test('S01S rejects live versions and covers when every provider lacks the requested recording',async()=>{
  let midRequests=0;
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn'){midRequests++;assert.fail('wrong recording must not reach S01S');}
    return Response.json([searchRow(songId,{title:track.title+' (Live)'}),searchRow('001AT6MC1nTzDO',{author:'翻唱歌手'})]);
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting]});
  await api.play({...track});assert.equal(midRequests,0);assert.equal(api.urls.length,0);
  assert.match(api.statuses.at(-1),/未找到同一录音/);
});


test('S01S bilingual song titles can match the provider local title without accepting covers',async()=>{
  const queries=[];
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload());
    queries.push(url.searchParams.get('id'));
    return Response.json([searchRow(songId,{title:'나비'}),searchRow('001AT6MC1nTzDO',{title:'나비',author:'翻唱歌手'})]);
  },true);
  const song={...track,title:'Butterfly (나비)'};
  await api.play(song);assert.equal(api.urls.length,1);assert.equal(song.qqMid,songId);
});

test('S01S tries a local-title query when the bilingual display title returns no matches',async()=>{
  const queries=[];
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload());
    const query=url.searchParams.get('id');queries.push(query);
    return Response.json(query==='나비 '+track.artist?[searchRow(songId,{title:'나비'})]:[]);
  },true);
  await api.play({...track,title:'Butterfly (나비)'});
  assert.ok(queries.includes('나비 '+track.artist));assert.equal(api.urls.length,1);
});

test('S01S MID lookup and URL resolution both recover through the Tavern proxy',async()=>{
  const routes=[];
  const api=player(async target=>{
    if(!String(target).startsWith('/proxy/'))throw TypeError('Failed to fetch');
    const url=new URL(String(target).slice('/proxy/'.length));routes.push(url.hostname);
    return Response.json(url.hostname==='tang.api.s01s.cn'?payload():[searchRow(songId)]);
  },true,()=>null,()=>{},[],{
    metadataBases:['https://api.i-meto.com/meting/api'],
    rootExtras:{location:{protocol:'https:'},getContext:()=>({})},
  });
  await api.play({...track});assert.equal(api.urls.length,1);
  assert.deepEqual(routes,['api.i-meto.com','tang.api.s01s.cn']);
});


test('missing HQ plays standard before GD, and the next song still prefers HQ',async()=>{
  let calls=0;
  const api=player(async()=>Response.json(payload({
    song_play_url:'',song_play_url_hq:++calls===1?'':'https://cdn.test/hq',
    song_play_url_standard:'https://cdn.test/standard',
  })),true,()=>assert.fail('GD should not be needed'));
  api.quality('hq');
  await api.play({...qqSong(),lxSearch:true});
  assert.match(api.urls.at(-1).label,/标准/);
  assert.equal(api.statuses.at(-1),'正在播放');
  await api.play({...qqSong(),lxSearch:true});
  assert.equal(calls,2);
  assert.deepEqual(api.urls.map(x=>x.url),['https://cdn.test/standard','https://cdn.test/hq']);
  assert.deepEqual(api.fallback,[]);
});

test('unplayable preferred audio skips duplicates and recovers without a second lookup',async()=>{
  let calls=0;
  const api=player(async()=>{calls++;return Response.json(payload({
    song_play_url_hq:'http://cdn.test/bad',song_play_url:'https://cdn.test/bad',
    song_play_url_standard:'https://cdn.test/ok',
  }));},true,()=>null,url=>{if(url.endsWith('/bad'))throw Error('decode');});
  api.quality('hq');
  await api.play({...qqSong(),lxSearch:true});
  assert.equal(calls,1);
  assert.deepEqual(api.urls.map(x=>x.url),['https://cdn.test/bad','https://cdn.test/ok']);
  assert.deepEqual(api.fallback,[]);
});

test('cold S01S stalls yield to another host without a full song download',async()=>{
  const api=player(async()=>Response.json(payload({
    song_play_url_hq:'https://cdn.test/hq',song_play_url_standard:'https://cdn.test/standard',
    song_play_url_sq:'https://other.test/sq',
  })),true,()=>null,url=>{if(url.includes('cdn.test'))throw Object.assign(Error('stall'),{startupTimeout:true});});
  api.quality('auto');await api.play(qqSong());
  assert.deepEqual(api.urls.map(x=>x.url),['https://cdn.test/default.m4a','https://cdn.test/hq','https://other.test/sq']);
  assert.ok(api.urls.every(x=>x.options.streamFallback&&x.options.blobRetry));
});

test('a slow MID provider is cancelled after a strict alternate wins, with one URL and one play',async()=>{
  let slow,urls=0;
  const api=player(async(url,{signal})=>{
    if(url.hostname==='tang.api.s01s.cn'){urls++;return Response.json(payload());}
    if(url.hostname==='meting.test'){
      slow=signal;
      return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
    }
    return Response.json([searchRow(songId)]);
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting],delay:(fn,ms)=>setTimeout(fn,ms===220?1:ms)});
  await api.play({...track});
  assert.ok(slow.aborted);assert.equal(urls,1);assert.equal(api.urls.length,1);
});

test('changing tracks cancels an unfinished metadata lookup before it starts another provider',async()=>{
  let started,signalSeen,metadata=0;
  const ready=new Promise(resolve=>{started=resolve;});
  const api=player(async(url,{signal})=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload());
    signalSeen=signal;metadata++;started();
    return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
  },true,()=>null,()=>{},[],{metadataBases:[meting,backupMeting]});
  const old=api.play({...track});await ready;
  await Promise.all([old,api.play(qqSong())]);
  assert.ok(signalSeen.aborted);assert.equal(metadata,1);assert.equal(api.urls.length,1);
});

test('S01S matches a simplified QQ title while preserving the original display title',async()=>{
  const song={title:'下完這場雨',artist:'后弦',source:'tencent',id:'tencent:下完這場雨'};
  const api=player(async url=>url.hostname==='tang.api.s01s.cn'?Response.json(payload()):Response.json([
    searchRow('001AT6MC1nTzDO',{title:'下完这场雨',author:'翻唱歌手'}),
    searchRow(songId,{title:'下完这场雨',author:'后弦'}),
  ]),true);
  await api.play(song);
  assert.equal(api.urls.length,1);assert.equal(song.qqMid,songId);
  assert.equal(song.title,'下完這場雨');
});

const xhs={xhsNetease:true,xhsQQ:true};
const xhsTrack=()=>({...track,source:'netease',gdSource:'netease',mediaId:'2588700',qqMid:songId});
const resolvedXhs=(extra={})=>Response.json({code:200,title:track.title,singer:track.artist,quality:'MP3 320kbps',music_url:'https://test.invalid/audio',...extra});

test('Xunhuisi uses verified IDs sequentially between GD Netease and S01S',async()=>{
  const calls=[];
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn'){calls.push('S01S');return Response.json(payload());}
    calls.push([url.pathname,url.searchParams.get('id'),url.searchParams.get('quality')]);
    return Response.json({code:403});
  },true,sources=>{calls.push(...sources);return null;},undefined,[],{xhs});
  assert.equal(await api.play(xhsTrack()),true);
  assert.deepEqual(calls,['netease',...['high','standard'].map(q=>['/API/NetEaseMusic/Song.php','2588700',q]),
    ...['high','standard'].map(q=>['/API/QQMusic/Song.php',songId,q]),'S01S']);
});

test('manual QQ rejects numeric IDs, wrong artists and live versions, preserves metadata and refreshes addresses',async()=>{
  const song={...track,source:'tencent',mediaId:'221163223',cover:'original'};
  const calls=[];
  const api=player(async(url,options)=>{
    assert.equal(options.cache,'no-store');
    const params=Object.fromEntries(url.searchParams);calls.push(params);
    if(params.name)return Response.json({code:200,data:[
      {name:track.title,singer:'翻唱',mid:'001AT6MC1nTzDO'},
      {name:track.title+' (Live)',singer:track.artist,mid:'001AT6MC1nTzDO'},
      {name:track.title,singer:track.artist,mid:songId},
    ]});
    return resolvedXhs({quality:'AAC 320kbps',cover:'https://test.invalid/pic',music_url:'https://test.invalid/'+calls.length});
  },false,undefined,undefined,[],{xhs});
  api.select(song,'xhs-qq');
  assert.equal(await api.play(song),true);assert.equal(await api.play(song),true);
  assert.deepEqual(calls.map(x=>x.id),[undefined,songId,songId]);
  assert.equal(song.audio,undefined);assert.equal(song.cover,'original');
  assert.match(api.urls.at(-1).label,/巡回寺 QQ · AAC 320kbps/);
  assert.equal(api.statuses.at(-1),'正在播放');
  assert.equal(api.urls[0].isolated,false);assert.equal(api.urls[0].options.streamFallback,true);
  assert.notEqual(api.urls[0].url,api.urls[1].url);assert.deepEqual(api.fallback,[]);
});

test('lossless opt-in, empty high and expired standard use bounded re-resolution',async()=>{
  const calls=[],song=xhsTrack();
  const api=player(async url=>{
    calls.push(url.searchParams.get('quality'));
    return resolvedXhs({music_url:calls.length<3?'':'https://test.invalid/'+calls.length});
  },false,undefined,url=>{if(url.endsWith('/3'))throw Object.assign(Error('expired'),{media:{code:2}});},[],{xhs:{...xhs,xhsQuality:'lossless'}});
  api.select(song,'xhs-netease');
  assert.equal(await api.play(song),true);
  assert.deepEqual(calls,['lossless','high','standard','standard']);
});

test('timeouts, invalid JSON, incorrect recordings and throttling allow the independent QQ fallback',async()=>{
  for(const mode of ['timeout','json','mismatch','rate']){
    let count=0;
    const api=player(async(url,{signal})=>{
      if(url.pathname.includes('QQMusic'))return resolvedXhs();
      count++;
      if(mode==='timeout')return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
      if(mode==='json')return new Response('<html>');
      if(mode==='mismatch')return resolvedXhs({title:track.title+' (Live)'});
      return Response.json({code:429},{headers:{'Retry-After':'60'}});
    },false,undefined,undefined,[],{xhs,delay:fn=>setTimeout(fn,1)});
    assert.equal(await api.play(xhsTrack()),true);
    if(mode==='rate')assert.equal(await api.play(xhsTrack()),true);
    assert.equal(count,1);
    assert.ok(api.urls.every(row=>row.label.startsWith('巡回寺 QQ')));
  }
});

test('changing tracks aborts Xunhuisi and ignores even a late successful response',async()=>{
  let release,signal;
  const api=player(async(url,opts)=>{
    if(url.pathname.includes('QQMusic'))return resolvedXhs();
    signal=opts.signal;
    return new Promise(resolve=>{release=resolve;});
  },false,undefined,undefined,[],{xhs});
  const first=xhsTrack(),second=qqSong();
  api.select(first,'xhs-netease');api.select(second,'xhs-qq');
  const old=api.play(first);await Promise.resolve();
  await api.play(second);assert.ok(signal.aborted);
  release(resolvedXhs({cover:'https://test.invalid/stale'}));await old;
  assert.equal(api.urls.length,1);assert.equal(first.cover,undefined);
});

test('Xunhuisi fills missing cover and aligned translation without replacing matched lyrics',async()=>{
  const song=xhsTrack();
  const api=player(async()=>resolvedXhs({cover:'https://test.invalid/cover',lyric:'[00:01]alternate',trans:'[00:01]翻译'}),false,undefined,undefined,[],{xhs});
  api.select(song,'xhs-netease');
  await api.play(song);
  assert.equal(song.cover,'https://test.invalid/cover');
  assert.deepEqual(api.timeline()[0].lines,['备用歌词','翻译']);
});

test('微醺夜 falls back from Netease 403 to QQ with complete LRC credits and short status',async()=>{
  const song={source:'netease',gdSource:'netease',mediaId:'2072622250',title:'微醺夜',artist:'Veena / 怼怼 / 艾纳德',duration:191};
  const api=player(async url=>{
    if(url.pathname.includes('NetEase'))return Response.json({code:403});
    if(url.searchParams.has('name'))return Response.json({code:200,data:[
      {name:'微醺夜',singer:'其他歌手',mid:songId},
      {name:'微醺夜',singer:'Veena',mid:'000GhG5d2tSWRA'},
    ]});
    return resolvedXhs({title:'微醺夜',singer:'Veena',lyric:'[ti:微醺夜]\n[ar:Veena/怼怼/艾纳德]\n[00:01]微醺夜'});
  },false,()=>{throw Error('Failed to fetch');},undefined,[],{xhs});
  assert.equal(await api.play(song),true);
  assert.equal(song.qqMid,'000GhG5d2tSWRA');
  assert.equal(api.urls.length,1);
  assert.equal(api.statuses.at(-1),'正在播放');
  assert.doesNotMatch(api.statuses.join(' '),/网易云|QQ|巡回寺|Failed to fetch|403/);
});

test('a matching lead alone cannot authorize a different recording or missing co-artists',async()=>{
  for(const [title,lyric] of [['微醺夜',''],['微醺夜','[ar:Veena/其他歌手]'],['微醺夜 (Live)','[ar:Veena/怼怼/艾纳德]']]){
    const song={...qqSong(),title:'微醺夜',artist:'Veena / 怼怼 / 艾纳德'};
    const api=player(async()=>resolvedXhs({title,singer:'Veena',lyric}),false,undefined,undefined,[],{xhs});
    api.select(song,'xhs-qq');await api.play(song);
    assert.equal(api.urls.length,0);
    assert.equal(api.statuses.at(-1),'暂时无法播放，请重试或切换音源');
  }
});

test('per-song source quality overrides leave both X and S defaults intact',async()=>{
  const requested=[];
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload({song_play_url_sq:'https://test.invalid/sq'}));
    requested.push(url.searchParams.get('quality'));return resolvedXhs();
  },true,undefined,undefined,[],{xhs});
  for(const [source,quality] of [['xhs-qq','standard'],['xhs-netease','lossless'],['xhs-qq',''],['lx-tencent','sq'],['lx-tencent','']]){
    const song=xhsTrack();api.select(song,source,quality);assert.equal(await api.play(song),true);
  }
  assert.deepEqual(requested,['standard','lossless','high']);
  assert.deepEqual(api.urls.slice(-2).map(item=>item.url),['https://test.invalid/sq','https://cdn.test/default.m4a']);
});

test('automatic selection restores independent channel preferences after a track override',async()=>{
  const requested=[],bitrates=[];
  const sourceQualities={netease:'128',joox:'192','xhs-netease':'standard','xhs-qq':'lossless'};
  const api=player(async url=>{
    if(url.hostname==='tang.api.s01s.cn')return Response.json(payload({song_play_url_sq:'https://test.invalid/sq'}));
    requested.push([url.pathname,url.searchParams.get('quality')]);
    return Response.json({code:403});
  },true,([source],song,preferences)=>{
    bitrates.push(preferences[source]);
    return null;
  },undefined,[],{xhs:{...xhs,sourceQualities,s01sQuality:'sq'}});
  const song={...xhsTrack(),audio:'https://test.invalid/old'};
  api.select(song,'netease','320');
  await api.play(song);
  api.select(song,'auto');
  assert.equal(await api.play(song),true);
  assert.equal(bitrates[0],'320');
  assert.equal(bitrates.at(-1),'128');
  assert.deepEqual(requested,[['/API/NetEaseMusic/Song.php','standard'],
    ...['lossless','high','standard'].map(q=>['/API/QQMusic/Song.php',q])]);
  assert.deepEqual(api.urls.map(item=>item.url),['https://test.invalid/sq']);
});
