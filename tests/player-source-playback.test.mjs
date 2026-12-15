import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);}
const matching=section('function normalizeSongText','// Share upstream cooldown');
function matcher(){return new Function(`${matching};${section('function querySongHits','async function searchRecommendationCandidates')};return {scoreSongHit,scorePlaybackHit,bestSongHit,querySongHits,rankSearchResults,normalizeSongText,scoreRecommendationHit,recommendationQueries};`)();}
const jay={title:'七里香',artist:'周杰伦',duration:299,album:'七里香'};

test('explicit singers reject covers and substring identities; known Jay aliases match',()=>{
  const api=matcher();
  for(const artist of ['翻唱者','周杰伦翻唱团','周杰','周杰伦/翻唱者',''])assert.equal(api.scoreSongHit({...jay,artist},jay),-Infinity);
  for(const artist of ['周杰倫','Jay Chou'])assert.ok(Number.isFinite(api.scoreSongHit({...jay,artist},jay)));
  assert.equal(api.querySongHits([{...jay,artist:'翻唱者'}],'七里香 周杰伦').length,0);
  assert.equal(api.querySongHits([{...jay,artist:'周杰倫'}],'七里香 周杰伦').length,1);
});

test('version, album version and available duration evidence constrain candidates',()=>{
  const api=matcher();
  for(const song of [{...jay,version:'DJ'},{...jay,album:'Live演唱会'},{...jay,title:'七里香 (伴奏)'},{...jay,duration:230}])assert.equal(api.scoreSongHit(song,jay),-Infinity);
  for(const version of ['Live','Cover','Remix']){
    const requested={...jay,title:`七里香 (${version})`};
    assert.ok(Number.isFinite(api.scoreSongHit({...requested},requested)));
    assert.equal(api.querySongHits([requested],`${requested.title} 周杰伦`).length,1);
  }
  assert.equal(api.bestSongHit([{...jay,id:1,album:'精选'},{...jay,id:2}],jay).id,2);
});

function searchHarness(responses,settings={}){
  const calls=[],metingCalls=[],statuses=[],api=matcher();let played;
  const searchSource=async(source,word)=>{calls.push(source);return typeof responses[source]==='function'?responses[source](word):responses[source]||[];};
  const searchRecommendationCandidates=new Function('settings','GD_SOURCES','recommendationQueries','scoreRecommendationHit','searchSource','searchMetingSource',
    `let disposed=false;${section('async function searchRecommendationCandidates','async function search(word')};return searchRecommendationCandidates;`
  )(settings,['netease','joox'],api.recommendationQueries,api.scoreRecommendationHit,searchSource,async(platform,word)=>{metingCalls.push([platform,word]);return responses.meting?responses.meting(platform,word):[];});
  const search=new Function('GD_SOURCES','searchSource','querySongHits','play','DOC','ROOT','render','setStatus','toast','hydrateResultCovers','settings','rankSearchResults','normalizeSongText','searchRecommendationCandidates',`
    let searchRequest=0,disposed=false,results=[];const ID='test',current=null,queue=[],save=()=>{};
    ${section('async function search(word','async function searchOtherMusic')}
    return {search,results:()=>results};
  `)(['netease','joox'],searchSource,api.querySongHits,async song=>{played=song;},{querySelector:()=>null},{setTimeout:()=>{}},()=>{},message=>statuses.push(message),()=>{},()=>{},settings,api.rankSearchResults,api.normalizeSongText,searchRecommendationCandidates);
  return {...search,calls,metingCalls,statuses,played:()=>played};
}
test('search stops at correct Netease result; wrong singer falls through to JOOX',async()=>{
  const first=searchHarness({netease:[{...jay,source:'netease'}],joox:[jay]});
  await first.search('七里香 周杰伦',true);assert.deepEqual(first.calls,['netease']);
  const fallback=searchHarness({netease:[{...jay,artist:'翻唱者'}],joox:[{...jay,source:'joox'}]});
  await fallback.search('七里香 周杰伦',true);assert.deepEqual(fallback.calls,['netease','joox']);assert.equal(fallback.played().source,'joox');
});

test('manual artist-only search displays the provider song list without requiring a title',async()=>{
  const songs=[{...jay,title:'七里香'},{...jay,title:'晴天'},{...jay,title:'稻香 (Live)'}];
  const api=searchHarness({netease:songs});
  await api.search('周杰伦');assert.deepEqual(api.results(),songs);assert.deepEqual(api.calls,['netease','joox']);assert.equal(api.played(),undefined);
});
test('manual partial or remembered titles retain relevant provider candidates and alternate versions',async()=>{
  const songs=[{title:'今天你要嫁给我',artist:'陶喆/蔡依林'},{title:'今天我要嫁给你',artist:'冯小慈'},{title:'今天你要嫁给我 (Live)',artist:'陶喆/蔡依林'}];
  for(const query of ['今天你就要嫁给我','今天我要','嫁给我']){
    const api=searchHarness({netease:songs});await api.search(query);assert.deepEqual(api.results(),songs);assert.equal(api.played(),undefined);
  }
});
test('empty manual results fall back sequentially; structured automatic picks remain strict',async()=>{
  const songs=[{...jay,source:'joox'}];
  const manual=searchHarness({joox:songs});await manual.search('周杰伦');assert.deepEqual(manual.calls,['netease','joox']);assert.deepEqual(manual.results(),songs);
  const auto=searchHarness({netease:[{...jay,artist:'翻唱者'}],joox:songs});
  await auto.search('七里香 周杰伦',true,true,'',false,jay);assert.deepEqual(auto.calls,['netease','joox']);assert.equal(auto.played().artist,'周杰伦');
});

test('playback tolerates provider labels and omitted version tags only with recording evidence',()=>{
  const {scorePlaybackHit,scoreSongHit}=matcher();
  const wanted={title:'夜曲（2024 巡演现场）',artist:'翻唱歌手',duration:228,album:'巡演纪念'};
  const live={title:'夜曲 [Live]',artist:'翻唱歌手',duration:230};
  const unlabelled={title:'夜曲（官方音频）',author:'翻唱歌手',duration:229};
  assert.ok(Number.isFinite(scorePlaybackHit(live,wanted)));
  assert.ok(Number.isFinite(scorePlaybackHit(unlabelled,wanted)));
  assert.equal(scoreSongHit(live,wanted),-Infinity,'auto search retains its strict rules');
  for(const item of [{...unlabelled,duration:0},{...unlabelled,duration:31},{...unlabelled,author:'周杰伦'},{...live,title:'夜曲 (Remix)'},{...unlabelled,title:'夜曲伴奏'}])assert.equal(scorePlaybackHit(item,wanted),-Infinity);
  assert.equal(scorePlaybackHit(live,{...wanted,title:'夜曲'}),-Infinity);
});

function resolver(){
  const calls=[];
  const resolve=new Function('gdJson',`${matching};${section('function gdSong','async function searchSource')};${section('async function resolveGdSourceTracks','async function resolveGdSourceTrack(')};const getResponseUrl=x=>x.url;return resolveGdSourceTracks;`)(async params=>{
    calls.push(params);
    return params.types==='search'?[{id:'J-7',name:'七里香',artist:['周杰倫'],album:'七里香',duration:299,pic_id:'cover-J',lyric_id:'lyric-J'}]:{url:'https://cdn.test/J.mp3'};
  });
  return {resolve,calls};
}
test('source changes replace IDs, cover and lyrics together; one quality requested on demand',async()=>{
  const api=resolver(),tracks=await api.resolve({...jay,source:'netease',mediaId:'N-1',cover:'https://old.test/N.jpg',lyricId:'lyric-N'},'joox',false);
  const track=tracks[0];assert.equal(track.id,'joox:J-7');assert.equal(track.mediaId,'J-7');assert.equal(track.gdLyricId,'lyric-J');assert.equal(track.lyricId,'lyric-J');assert.equal(track.coverId,'cover-J');assert.equal(track.cover,'');assert.equal(track.artist,'周杰倫');
  assert.deepEqual(api.calls.map(x=>x.types),['search','url']);assert.equal(api.calls[1].br,'320');
});

class FakeAudio extends EventTarget{
  currentTime=0;paused=true;readyState=4;duration=299;src='';currentSrc='';ended=false;seeking=false;error=null;loads=0;
  load(){this.loads++;this.currentTime=0;}
  play(){this.paused=false;this.currentSrc=this.src;return this.denial?Promise.reject(this.denial):Promise.resolve();}
  pause(){this.paused=true;}
  emit(event){this.dispatchEvent(new Event(event));}
}
function playback({userAgent,standalone=false,fetchBlob=async()=>{throw Error('unexpected blob retry');}}={}){
  const player=new FakeAudio(),doc=new EventTarget(),callbacks=new Map(),statuses=[],recoveries=[];doc.visibilityState='visible';
  let now=0,next=0;
  const warnings=[],revoked=[];
  const ROOT={Audio:FakeAudio,navigator:{userAgent,standalone},URL:{revokeObjectURL:url=>revoked.push(url),createObjectURL:()=> 'blob:safari-transport'},setInterval:cb=>{callbacks.set(++next,cb);return next;},clearInterval:id=>callbacks.delete(id)};
  const api=new Function('ROOT','DOC','audio','Date','setStatus','recoverStuckPlayback','updatePlayButton','console','fetchCacheBlob',`
    let cancelPlaybackProbe=null,audioPriming=false,playbackPhase='idle',companionListeningAwaitingPlay=true,playbackBlobRetryUsed=false,currentCacheObjectUrl='';
    const failedPlaybackUrls=new Set(),isNotAllowed=e=>e.name==='NotAllowedError',mediaText=()=> '解码错误';
    ${section('function releaseOfflineObjectUrl(', 'async function playOfflineSong')}
    ${section('function playUrl(','async function resolveGdSourceTracks')}
    return {playUrl,cancel:()=>cancelPlaybackProbe?.(),phase:()=>playbackPhase,failed:()=>failedPlaybackUrls};
  `)(ROOT,doc,player,{now:()=>now},x=>statuses.push(x),(error,url)=>recoveries.push({error,url}),()=>{},{info(){},warn:(_,data)=>warnings.push(data)},fetchBlob);
  return {...api,player,doc,statuses,recoveries,warnings,revoked,tick(ms=250,time=player.currentTime){now+=ms;player.currentTime=time;for(const cb of [...callbacks.values()])cb();},timers:callbacks};
}
async function flush(){await Promise.resolve();await Promise.resolve();}
test('play promise, metadata and playing cannot certify a frozen Safari clock',async()=>{
  const api=playback();let success=false;
  const pending=api.playUrl('https://cdn.test/track.mp3').then(()=>success=true);
  api.player.emit('loadedmetadata');api.player.emit('playing');await flush();assert.equal(success,false);
  api.tick(250,.1);await flush();assert.equal(success,false);
  api.tick(250,.4);await pending;assert.equal(api.phase(),'playing');api.cancel();assert.equal(api.timers.size,0);
});
test('brief waiting recovers, sustained stall fails once, including after playback starts',async()=>{
  const api=playback(),pending=api.playUrl('https://cdn.test/track.mp3');
  api.tick(250,.25);api.tick(250,.5);await pending;
  api.player.emit('waiting');api.tick(5000,.5);assert.equal(api.recoveries.length,0);assert.equal(api.phase(),'loading');
  api.tick(250,.75);api.tick(250,1);assert.equal(api.phase(),'playing');
  api.player.emit('stalled');api.tick(20001,1);assert.equal(api.recoveries.length,1);api.tick(30000,1);assert.equal(api.recoveries.length,1);assert.equal(api.timers.size,0);
});
test('frozen startup rejects after grace; pause/cancel and autoplay denial do not fall through',async()=>{
  const api=playback(),pending=api.playUrl('https://cdn.test/track.mp3');
  api.tick(20001,0);await assert.rejects(pending,/无播放进度/);assert.equal(api.recoveries.length,0);
  const paused=playback(),cancelled=paused.playUrl('https://cdn.test/track.mp3');paused.cancel();await assert.rejects(cancelled,{name:'AbortError'});assert.equal(paused.timers.size,0);
  const denied=playback();denied.player.denial=Object.assign(Error('tap required'),{name:'NotAllowedError'});
  await assert.rejects(denied.playUrl('https://cdn.test/track.mp3'),{name:'NotAllowedError'});assert.equal(denied.failed().size,0);assert.equal(denied.timers.size,0);
});
test('resume keeps source/time intact; seeks and hidden timer throttling cannot fake playback or a stall',async()=>{
  const api=playback();api.player.src='https://cdn.test/track.mp3';api.player.currentTime=40;
  const pending=api.playUrl(api.player.src,'继续',false,{resume:true});assert.equal(api.player.loads,0);assert.equal(api.player.currentTime,40);
  api.player.emit('seeking');api.tick(250,100);api.player.emit('seeked');api.tick(250,100.25);api.tick(250,100.5);await pending;
  api.doc.visibilityState='hidden';api.tick(600000,100.5);assert.equal(api.recoveries.length,0);
  api.doc.visibilityState='visible';api.doc.dispatchEvent(new Event('visibilitychange'));api.tick(250,100.75);assert.equal(api.recoveries.length,0);api.cancel();
});
test('media errors are terminal for one candidate and leave no watchdog behind',async()=>{
  const api=playback(),pending=api.playUrl('https://cdn.test/bad.flac');api.player.error={code:3};api.player.emit('error');await assert.rejects(pending,/解码/);assert.equal(api.timers.size,0);
});
test('an already ended audio element cannot leave startup waiting forever',async()=>{
  const api=playback(),pending=api.playUrl('https://cdn.test/zero-length.m4a');
  api.player.ended=true;api.tick();await assert.rejects(pending,/未开始播放即结束/);assert.equal(api.timers.size,0);
});

test('GD identical search requests share in-flight work and reuse the bounded cache',async()=>{
  let calls=0;
  const api=new Function('ROOT','gdFetch',`const GD_API='https://music-api.gdstudio.xyz/api.php';${section('const gdResponses=','async function gdFetch')}return gdJson;`)({AbortController,setTimeout,clearTimeout},async()=>{calls++;await Promise.resolve();return {ok:true,json:async()=>[{id:1}]};});
  await Promise.all([api({types:'search',source:'netease',name:'七里香'}),api({types:'search',source:'netease',name:'七里香'})]);
  await api({types:'search',source:'netease',name:'七里香'});assert.equal(calls,1);
});

test('explicit versions match version metadata and equivalent Live notation without filtering them out',()=>{
  const api=matcher(),requested={title:'七里香 (Live)',artist:'周杰伦'};
  const found={title:'七里香',artist:'周杰伦',version:'Live'};
  assert.equal(api.querySongHits([found],'七里香 Live 周杰伦').length,1);
  assert.ok(Number.isFinite(api.scoreSongHit({...found,title:'七里香 (现场)'},requested)));
  assert.equal(api.querySongHits([found],'七里香 周杰伦').length,0);
});
test('a short preview with correct metadata is rejected using the actual audio duration',async()=>{
  const api=playback(),pending=api.playUrl('https://cdn.test/preview.mp3','预览',false,{expectedDuration:299});
  api.player.duration=30;api.tick(250,.25);await assert.rejects(pending,/时长/);assert.equal(api.timers.size,0);
});
for(const [userAgent,rate,duration] of [['Safari',44100,.1],['iPhone AppleWebKit/605.1.15 Mobile',44100,.1]])test(userAgent+' primes synchronously with bounded local PCM',async()=>{
  const player=new FakeAudio();let called=false,blob;
  player.play=()=>{called=true;player.paused=false;return Promise.resolve();};
  const prime=new Function('ROOT','audio',`let disposed=false,audioPriming=false,audioPrimeUrl='',playbackPhase='idle';${section('function primeAudioFromGesture','function clearFailedPlayback')};return primeAudioFromGesture;`)({navigator:{userAgent,userActivation:{isActive:true}},Blob,URL:{createObjectURL:value=>{blob=value;return 'blob:short-prime';}}},player);
  prime();assert.equal(called,true);assert.equal(player.src,'blob:short-prime');assert.equal(player.muted,false);assert.equal(player.loads,1);
  const view=new DataView(await blob.arrayBuffer());assert.equal(view.getUint32(24,true),rate);assert.equal(view.getUint32(40,true)/2/rate,duration);await flush();assert.equal(player.paused,false);
});
test('post-start recovery is bounded to one source-resolution pass per user selection',()=>{
  let resolutions=0,pauses=0;const statuses=[];
  const recover=new Function('play','audio','setStatus',`let disposed=false,playbackWanted=true,current={title:'七里香'},playbackRecoveryCount=0;const failedPlaybackUrls=new Set(),clearFailedPlayback=()=>{playbackWanted=false;audio.pause();},mediaDetail=e=>e.message,toast=()=>{};${section('function recoverStuckPlayback','function playUrl(')};return recoverStuckPlayback;`)(()=>resolutions++,{pause:()=>pauses++},x=>statuses.push(x));
  recover(Error('卡住'),'one');recover(Error('再次卡住'),'two');recover(Error('旧事件'),'one');assert.equal(resolutions,1);assert.equal(pauses,1);
});

test('visible result artwork loads one row at a time and ignores a track that switched source',async()=>{
  const rows=Array.from({length:6},(_,i)=>({...jay,source:'netease',mediaId:`N-${i}`,cover:''}));
  const images=rows.map((_,i)=>({isConnected:true,parentElement:{dataset:{i}},hasAttribute(){return !!this.src;},getAttribute(){return this.src||null;}}));
  const observed=[],pending=[];
  let notify;
  class Observer{
    constructor(callback){notify=callback;}
    observe(img){observed.push(img);}
    unobserve(){}
    disconnect(){}
  }
  const box={querySelectorAll:()=>images};
  const art=new Function('rows','resolveCover','ROOT','DOC',`let results=rows,disposed=false,current=null;const settings={favorites:[],playlists:[]},queue=[],playlistPlaybackOrigins=new WeakMap(),scheduleMusicLibraryState=()=>{},save=()=>{},setArtworkSource=(img,cover)=>{img.src=cover;};const ID='test',isVideoEntry=()=>false;${section('let resultCoverObserver=null','function render(')};return {hydrateResultCovers,syncResultCover};`)(rows,song=>new Promise(resolve=>pending.push({song,resolve})),{IntersectionObserver:Observer},{querySelector:()=>box,querySelectorAll:()=>images.filter(img=>!img.src)});
  art.hydrateResultCovers(rows);
  assert.equal(observed.length,6);
  assert.equal(pending.length,0);
  notify([{target:images[4],isIntersecting:true},{target:images[5],isIntersecting:true}]);
  assert.deepEqual(pending.map(x=>x.song.mediaId),['N-4']);
  pending[0].resolve('https://art.test/4.jpg');
  await flush();
  assert.deepEqual(pending.map(x=>x.song.mediaId),['N-4','N-5']);
  Object.assign(rows[5],{source:'joox',mediaId:'J-7'});
  pending[1].resolve('https://art.test/old.jpg');
  await flush();
  assert.equal(images[4].src,'https://art.test/4.jpg');
  assert.equal(rows[5].cover,'');
  assert.equal(images[5].src,undefined);
  rows[0].coverId=rows[1].coverId='same-album';
  art.syncResultCover({...rows[0],cover:'https://art.test/playing.jpg'});
  assert.equal(images[0].src,'https://art.test/playing.jpg');
  assert.equal(images[1].src,'https://art.test/playing.jpg');
  assert.equal(images[2].src,undefined);
});
test('GD artwork waits for foreground playback and skips obsolete result rows',async()=>{
  let finish,active=true;
  const startup=new Promise(resolve=>{finish=resolve;});
  const calls=[];
  const gdCover=new Function('startup','gdJson',`
    const pendingPlay={request:1,promise:startup},playRequest=1,playbackWanted=true;
    let disposed=false,pendingPlaybackSelection=true;
    startup.then(()=>{pendingPlaybackSelection=false;});
    ${section('function getResponseUrl','function primeAudioFromGesture')};
    return gdCover;
  `)(startup,async params=>{calls.push(params.id);return {url:'https://art.test/cover.jpg'};});
  const current=gdCover({source:'joox',coverId:'current'});
  const old=gdCover({source:'joox',coverId:'old'},()=>active);
  await flush();
  assert.deepEqual(calls,[]);
  active=false;
  finish();
  assert.equal(await current,'https://art.test/cover.jpg');
  assert.equal(await old,'');
  assert.deepEqual(calls,['current']);
});
test('resuming a cancelled selection resolves that selection instead of playing an older source',async()=>{
  const calls=[];
  const resume=new Function('play',`let current={title:'new selection'},playbackWanted=false,pendingPlaybackSelection=true,audioPriming=false,resumePoint=null;const bilibiliPlayer={close(){}},audio={error:null,currentSrc:'https://old.test/track.mp3',src:'https://old.test/track.mp3'},syncKeepAliveWithPlayback=()=>{},applyAudioSessionMode=()=>{},pauseKeepAliveForTrack=()=>{},updateMediaMetadata=()=>{};${section('async function resumeMainAudioFromMediaSession','function setupMediaSession')};return resumeMainAudioFromMediaSession;`)(async song=>calls.push(song.title));
  await resume();assert.deepEqual(calls,['new selection']);
});

test('manual source selection queries only the chosen provider',async()=>{
  const joox={...jay,id:'joox:J7',source:'joox'},api=searchHarness({netease:[jay],joox:[joox]},{searchSource:'joox'});
  await api.search('周杰伦夜曲');assert.deepEqual(api.calls,['joox']);assert.deepEqual(api.results(),[joox]);
});
test('Netease covers do not hide a requested singer on JOOX; fuzzy candidates remain visible',async()=>{
  const cover={title:'夜曲',artist:'翻唱歌手',id:'netease:N1',source:'netease'},original={title:'夜曲',artist:'周杰倫',id:'joox:J1',source:'joox'};
  const api=searchHarness({netease:[cover],joox:[original]});await api.search('周杰伦夜曲');
  assert.deepEqual(api.calls,['netease','joox']);assert.deepEqual(api.results(),[original,cover]);assert.equal(api.played(),undefined);
});
test('title-only discovery includes later sources without guessing who the original singer is',async()=>{
  const cover={title:'夜曲',artist:'翻唱歌手',id:'N1',source:'netease'},other={title:'夜曲',artist:'周杰伦',id:'J1',source:'joox'};
  const api=searchHarness({netease:[cover],joox:[other]});await api.search('夜曲');
  assert.deepEqual(api.calls,['netease','joox']);assert.deepEqual(api.results(),[cover,other]);
});

test('Safari direct audio gets one CORS-permitted Blob retry per selection',async()=>{
  let fetched=0;
  const api=playback({userAgent:'Version/26.0 Safari/605.1.15',fetchBlob:async()=>{fetched++;return new Blob(['audio data']);}});
  const pending=api.playUrl('https://cdn.test/remote.mp3','direct',false,{blobRetry:true});api.player.error={code:2};api.player.emit('error');await flush();await flush();
  assert.equal(api.player.src,'blob:safari-transport');api.player.error=null;api.tick(250,.25);api.tick(250,.5);await pending;assert.equal(fetched,1);api.cancel();
  const next=api.playUrl('https://cdn.test/another.mp3','direct',false,{blobRetry:true});api.player.error={code:2};api.player.emit('error');await assert.rejects(next);assert.equal(fetched,1);
});

test('playlist queues keep every entry and shuffle excludes the same recording in a different object',()=>{
  const tracks=[
    {id:'n1',source:'netease',mediaId:'123',title:'第一首',version:'Live',cover:'cover.jpg'},
    {id:'v1',source:'bilibili-video',bvid:'BV1Q54y1U7LH'},
    {id:'j2',source:'joox',mediaId:'second',title:'第二首'},
  ];
  const player=new Function('tracks',`
    let queue=[],queueIndex=-1,current=null;
    const settings={playMode:'loop'},bilibiliPlayer={isOpen:()=>false};
    const isVideoEntry=song=>song?.source==='bilibili-video';
    const reuseLibraryCovers=()=>false,count=()=>{},playListEntry=song=>{current={...song};};
    const Math={random:()=>0,floor:globalThis.Math.floor};
    ${section('function nextSong(','function bindDesktopLyrics')}
    playPlaylistAt(tracks,0);
    return {queue,step:nextSong,mode:value=>settings.playMode=value};
  `)(tracks);
  assert.deepEqual(player.queue,tracks);
  assert.notEqual(player.queue[0],tracks[0]);
  assert.equal(player.step().id,'j2');
  assert.equal(player.step(-1).id,'n1');
  player.mode('shuffle');
  assert.equal(player.step().id,'j2');
});

test('recommendations accept bilingual titles and lead-artist feature credits',()=>{
  const api=matcher(),choice={title:'Obsession (악몽)',artist:'G-Dragon'};
  assert.ok(Number.isFinite(api.scoreRecommendationHit({title:'악몽',artist:'G-DRAGON'},choice)));
  assert.ok(Number.isFinite(api.scoreRecommendationHit({title:'악몽 (Obsession)',artist:'G-DRAGON'},choice)));
  for(const song of [
    {title:'Butterfly',artist:'G-DRAGON / JIN JUNG'},
    {title:'Butterfly (Feat. Jin Jung)',artist:'G-DRAGON'},
  ])assert.ok(Number.isFinite(api.scoreRecommendationHit(song,{title:'Butterfly',artist:'G-Dragon'})));
  assert.deepEqual(api.recommendationQueries(choice),['Obsession (악몽) G-Dragon','Obsession G-Dragon','악몽 G-Dragon','Obsession (악몽)']);
  for(const song of [
    {title:'악몽 (Obsession) (Live)',artist:'G-DRAGON'},
    {title:'악몽',artist:'ASH ISLAND'},
  ])assert.equal(api.scoreRecommendationHit(song,choice),-Infinity);
  for(const song of [
    {title:'Butterfly',artist:'BTS'},
    {title:'Butterfly',artist:'JIN JUNG / G-DRAGON'},
    {title:'Butterfly (Remix)',artist:'G-DRAGON'},
    {title:'Butterfly (Part 2)',artist:'G-DRAGON'},
  ])assert.equal(api.scoreRecommendationHit(song,{title:'Butterfly',artist:'G-Dragon'}),-Infinity);
  assert.equal(api.scoreSongHit({title:'Butterfly',artist:'G-DRAGON / JIN JUNG'},{title:'Butterfly',artist:'G-Dragon'}),-Infinity,'audio recording matching keeps its duration requirements');
});

test('structured floor search retries the Korean title without changing the requested artist',async()=>{
  const correct={title:'악몽',artist:'G-DRAGON',source:'netease'};
  const api=searchHarness({netease:word=>word==='악몽 G-Dragon'?[correct]:[]},{searchSource:'netease'});
  await api.search('Obsession (악몽) G-Dragon',true,true,'',false,{title:'Obsession (악몽)',artist:'G-Dragon'});
  assert.equal(api.played(),correct);
});

test('a recommendation can use existing metadata fallback after GD rejects requests',async()=>{
  const correct={title:'Butterfly',artist:'G-DRAGON / JIN JUNG',source:'netease',mediaId:'22833494'};
  const blocked=()=>{throw Object.assign(Error('HTTP 403'),{status:403});};
  const api=searchHarness({netease:blocked,joox:blocked,meting:async()=>[correct]});
  await api.search('Butterfly G-Dragon',true,true,'',false,{title:'Butterfly',artist:'G-Dragon'});
  assert.equal(api.played(),correct);
  assert.deepEqual(api.calls,['netease','joox'],'failed GD sources are not repeated for each query');
  assert.deepEqual(api.metingCalls,[['netease','Butterfly G-Dragon']]);
});

test('an obsolete recommendation search does not use fallback or play its result',async()=>{
  let resolveFirst;
  const api=searchHarness({netease:word=>word==='Butterfly G-Dragon'?new Promise(resolve=>{resolveFirst=resolve;}):[]},{searchSource:'netease'});
  const old=api.search('Butterfly G-Dragon',true,true,'',false,{title:'Butterfly',artist:'G-Dragon'});
  await api.search('another query');
  resolveFirst([{title:'Butterfly',artist:'G-DRAGON'}]);await old;
  assert.equal(api.played(),undefined);
  assert.deepEqual(api.metingCalls,[]);
});

test('slow play promises stay in flight despite paused ticks and a queued pause event',async()=>{
  for(const resume of [false,true]){
    const api=playback(),url='https://cdn.test/track.m4a';
    let resolve,calls=0;
    api.player.src=url;
    api.player.play=()=>{calls++;return new Promise(done=>{resolve=done;});};
    const start=api.playUrl(url,'slow',false,{resume});
    api.player.emit('pause');api.player.emit('canplay');
    for(let i=0;i<12;i++)api.tick();
    assert.equal(api.phase(),'loading');assert.equal(calls,1);
    api.player.paused=false;resolve();await flush();
    api.tick(250,.25);api.tick(250,.5);await start;
    assert.equal(api.phase(),'playing');api.cancel();
  }
});

test('confirmed interruption recovers once on the same element, without reloading or restarting in the background',async()=>{
  const api=playback(),url='https://cdn.test/track.m4a';
  let calls=0;
  api.player.play=async()=>{calls++;api.player.paused=false;};
  const start=api.playUrl(url);await flush();
  api.player.pause();api.player.emit('pause');api.doc.visibilityState='hidden';api.tick();
  api.doc.visibilityState='visible';api.player.readyState=2;api.tick();
  assert.equal(calls,1);
  api.player.readyState=4;api.tick();await flush();
  assert.equal(calls,2);assert.equal(api.player.loads,0);assert.equal(api.player.src,url);
  api.tick(250,.25);api.tick(250,.5);await start;
  api.player.emit('stalled');assert.equal(api.phase(),'playing');api.cancel();
});

test('a second interruption stops cleanly and user cancellation never restarts playback',async()=>{
  for(const cancel of [true,false]){
    const api=playback();let calls=0;
    api.player.play=async()=>{calls++;throw new DOMException('interrupted','AbortError');};
    const start=api.playUrl('https://cdn.test/track.m4a');await flush();
    if(cancel)api.cancel();
    api.tick();await flush();api.tick();
    await assert.rejects(start,{name:'AbortError'});
    assert.equal(calls,cancel?1:2);assert.equal(api.timers.size,0);assert.equal(api.failed().size,0);
  }
});

test('first gesture after blocked autoplay verifies the existing source once and keeps loaded lyrics',async()=>{
  const calls=[];
  const resume=new Function('calls',`
    let current={title:'test',cover:'pic'},verifiedPlaybackSong=null,playbackWanted=false,pendingPlay=null,playRequest=2,
      disposed=false,pendingPlaybackSelection=false,audioPriming=false,resumePoint=null;
    const cancelPlaybackProbe=null,audio={paused:true,currentSrc:'blob:cached'},bilibiliPlayer={close(){}},applyAudioSessionMode=()=>{},
      pauseKeepAliveForTrack=()=>{},updateMediaMetadata=()=>{},emitPlaybackOptionsState=()=>{},
      playUrl=async(url,label,isolated,options)=>calls.push([url,options.resume]),
      recordPlaybackStart=s=>{verifiedPlaybackSong=s;calls.push('verified');},lyricTimeline=[{}];
    ${section('async function resumeMainAudioFromMediaSession','function setupMediaSession')}
    return resumeMainAudioFromMediaSession;
  `)(calls);
  await resume();await resume();
  assert.deepEqual(calls,[['blob:cached',true],'verified',['blob:cached',true]]);
});

test('a brief source-switch pause or interrupted play promise does not manufacture permission denial',async()=>{
  for(const interrupted of [false,true]){
    const api=playback();
    if(interrupted)api.player.denial=new DOMException('interrupted','AbortError');
    const start=api.playUrl('https://cdn.test/song.m4a');
    api.player.pause();api.player.emit('pause');api.player.emit('canplay');await flush();
    api.player.emit('timeupdate');api.player.emit('timeupdate');
    api.player.paused=false;api.player.emit('playing');api.tick(250,.25);api.tick(250,.5);
    await start;assert.equal(api.phase(),'playing');assert.equal(api.failed().size,0);api.cancel();
  }
});

test('Safari streams advance without full-file retry on network errors or cold stalls',async()=>{
  for(const ready of [0,3,4]){
    const api=playback({userAgent:'Version/26.0 Safari/605.1.15'});
    const task=api.playUrl('https://cdn.test/a.m4a','S01S',false,{streamFallback:true});
    api.player.readyState=ready;
    if(ready===4){api.player.error={code:2};api.player.emit('error');}
    else {
      const limit=20000;
      api.tick(limit-1);assert.equal(api.phase(),'loading');api.tick(1);
      assert.equal(api.player.paused,true);
    }
    await assert.rejects(task,ready===0?/未收到可播放数据/:ready===3?/无播放进度/:/解码错误/);
    assert.match(api.statuses[0],/正在加载音频/);
    assert.ok(!api.statuses.some(message=>/直链|兼容播放/.test(message)));
    if(ready!==4)assert.match(api.statuses.at(-1),ready===0?/等待音频数据/:/等待进度/);
    assert.equal(api.timers.size,0);
  }
});

test('online startup deadline never replaces normal playback buffering protection',async()=>{
  const api=playback(),task=api.playUrl('https://cdn.test/a.m4a','GD',false,{streamFallback:true});
  api.tick(100,.10);api.tick(100,.21);await task;
  api.player.emit('waiting');api.tick(9000,.21);
  assert.equal(api.recoveries.length,0);assert.equal(api.timers.size,1);
  api.tick(100,.32);api.tick(100,.44);assert.equal(api.phase(),'playing');api.cancel();
});

test('unpaired seeking events do not trap cold streams at zero or certify a seek as playback',async()=>{
  const stale=playback(),first=stale.playUrl('https://cdn.test/new','GD',false,{streamFallback:true});
  stale.player.emit('seeking');stale.tick(100,.1);stale.tick(100,.22);
  await first;stale.cancel();
  const stuck=playback(),second=stuck.playUrl('https://cdn.test/stuck','GD',false,{streamFallback:true});
  stuck.player.seeking=true;stuck.player.emit('seeking');
  stuck.tick(1000,.4);stuck.tick(1000,.8);
  assert.equal(stuck.phase(),'loading');assert.match(stuck.statuses.at(-1),/定位/);
  stuck.tick(6000,.8);await assert.rejects(second,/定位未完成/);assert.equal(stuck.timers.size,0);
});

test('online streams keep the original play request through delayed first progress',async()=>{
  for(const userAgent of ['Chrome/132 Safari/537','Version/18 Safari/605.1.15']){
    for(const paused of [true,false]){
      const api=playback({userAgent}),url='https://cdn.test/ready.m4a';
      let accept,calls=0;
      api.player.play=()=>{calls++;api.player.paused=paused;return new Promise(resolve=>{accept=resolve;});};
      const pending=api.playUrl(url,'S01S',false,{streamFallback:true});
      api.player.emit('canplay');api.tick(100);api.tick(600);
      assert.equal(calls,1);
      api.tick(8300);assert.equal(api.phase(),'loading');
      api.player.paused=false;accept();await flush();api.player.emit('playing');
      api.tick(1000);assert.equal(api.phase(),'loading');
      api.tick(250,.25);api.tick(250,.5);await pending;
      assert.equal(api.failed().size,0);assert.equal(api.player.src,url);
      api.cancel();assert.equal(api.timers.size,0);
    }
  }
});

test('iPhone standalone: a paused first GD URL times out without cancelling the next quality',async()=>{
  const api=playback({userAgent:'iPhone AppleWebKit/605.1.15 Mobile',standalone:true});
  const attempts=[];
  let finishFirst;
  api.player.play=function(){
    attempts.push(this.src);
    if(attempts.length===1)return new Promise(resolve=>{finishFirst=resolve;});
    this.paused=false;return Promise.resolve();
  };
  const fallback=new Function('playUrl','console',`
    const GD_SOURCE_LABELS={joox:'JOOX'},isNotAllowed=e=>e.name==='NotAllowedError';
    const sourceBitrates=()=>['320','192'],songDuration=()=>0;
    const resolveGdSourceTracks=async(s,source,all,{bitrate})=>[{audio:'https://cdn.test/'+bitrate}];
    ${section('async function gdFallback','async function gdMetadata')}
    return gdFallback;
  `)(api.playUrl,{warn(){}});
  const task=fallback({source:'joox'},0,()=>true,api.failed(),['joox']);
  await flush();api.player.emit('canplay');api.tick(19999);
  assert.deepEqual(attempts,['https://cdn.test/320']);
  api.tick(1);await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(attempts,['https://cdn.test/320','https://cdn.test/192']);
  finishFirst();await flush();
  api.tick(250,.25);api.tick(250,.5);
  assert.equal((await task).audio,'https://cdn.test/192');
  assert.equal(api.phase(),'playing');api.cancel();assert.equal(api.timers.size,0);
});

test('online interruptions fail one candidate while actual permission denial stops immediately',async()=>{
  for(const denial of [false,true]){
    const api=playback({userAgent:'iPhone AppleWebKit/605.1.15 Mobile',standalone:true});
    let calls=0;
    api.player.play=async()=>{calls++;throw new DOMException('blocked',denial?'NotAllowedError':'AbortError');};
    const task=api.playUrl('https://cdn.test/track','S01S',false,{streamFallback:true,blobRetry:true});
    await flush();api.tick();await flush();api.tick();
    await assert.rejects(task,{name:denial?'NotAllowedError':'Error'});
    assert.equal(calls,denial?1:2);assert.equal(api.failed().size,denial?0:1);
    assert.equal(api.timers.size,0);
  }
});

test('pending streams never restart on foregrounding or cancellation',async()=>{
  const api=playback();let calls=0;
  api.player.play=()=>{calls++;return new Promise(()=>{});};
  const pending=api.playUrl('https://cdn.test/ready.m4a','S01S',false,{streamFallback:true});
  api.doc.visibilityState='hidden';api.tick(100);api.tick(1000);
  assert.equal(calls,1);
  api.doc.visibilityState='visible';api.tick(100);api.tick(600);api.tick(1000);
  assert.equal(calls,1);
  api.cancel();api.tick(1000);
  await assert.rejects(pending,{name:'AbortError'});
  assert.equal(calls,1);assert.equal(api.timers.size,0);
});

test('Safari and iOS standalone preserve play rejection before one bounded online retry',async()=>{
  for(const standalone of [false,true]){
    const userAgent=standalone?'iPhone AppleWebKit/605.1.15 Mobile/15E148':'Version/18 Safari/605.1.15';
    const api=playback({userAgent,standalone,fetchBlob:async({audio},timeout,controller,max)=>{
      assert.equal(audio,'https://cdn.test/signed');assert.equal(timeout,6000);assert.equal(max,16*1024*1024);
      assert.equal(controller.signal.aborted,false);api.player.denial=null;return new Blob(['audio']);
    }});
    api.player.readyState=0;api.player.networkState=3;
    api.player.denial=new DOMException('The operation is not supported','NotSupportedError');
    const task=api.playUrl('https://cdn.test/signed','GD',false,{streamFallback:true,blobRetry:true});
    assert.equal(api.player.src,'https://cdn.test/signed');
    await flush();await flush();
    const log=api.warnings[0];
    assert.equal(log.phase,'play');assert.equal(log.name,'NotSupportedError');
    assert.equal(log.media.networkState,3);assert.equal(log.media.readyState,0);
    assert.equal(api.player.src,'blob:safari-transport');
    api.tick(250,.25);api.tick(250,.5);await task;
    const next=api.playUrl('https://cdn.test/next');
    assert.deepEqual(api.revoked,['blob:safari-transport']);api.cancel();await assert.rejects(next);
  }
});

test('only Safari unsupported media triggers the online retry and a failed Blob is released',async()=>{
  for(const [agent,code,expected] of [['Chrome/132 Safari/537',4,0],['Safari',2,0],['Safari',3,0],['Safari',4,1]]){
    let calls=0;
    const api=playback({userAgent:agent,fetchBlob:async()=>{calls++;return new Blob(['audio']);}});
    const task=api.playUrl('https://cdn.test/song','S01S',false,{streamFallback:true,blobRetry:true});
    api.player.error={code};api.player.emit('error');await flush();await flush();
    assert.equal(calls,expected);
    if(expected){api.player.error={code:3};api.player.emit('error');}
    await assert.rejects(task,e=>e.media.code===code&&(!expected||e.blobFailure.media.code===3));
    assert.equal(api.revoked.length,expected);
  }
});

test('bounded playback fetch enforces CORS, type, declared and streamed size, and deadline',async()=>{
  const get=new Function('ROOT','fetch',section('async function fetchCacheBlob','async function cacheSong')+';return fetchCacheBlob;');
  const run=(reply,timeout=1000)=>get({setTimeout,clearTimeout},(_,options)=>{
    assert.equal(options.mode,'cors');assert.equal(options.credentials,'omit');return reply(options.signal);
  })({audio:'https://cdn.test/song'},timeout,new AbortController(),9000);
  const response=(size,length,type='audio/mpeg')=>new Response(new Uint8Array(size),{headers:{'content-type':type,...(length?{'content-length':length}:{})}});
  assert.equal((await run(()=>response(8192))).size,8192);
  await assert.rejects(run(()=>response(8192,9001)),/大小限制/);
  await assert.rejects(run(()=>response(9001)),/大小限制/);
  await assert.rejects(run(()=>response(9001,8192)),/大小限制/);
  await assert.rejects(run(()=>response(8192,null,'text/html')),/非音频/);
  await assert.rejects(run(()=>{throw TypeError('Load failed');}),/Load failed/);
  await assert.rejects(run(signal=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason))),1),{name:'AbortError'});
});

test('Safari media event before play rejection keeps the original media snapshot',async()=>{
  const api=playback({userAgent:'Safari'});
  api.player.denial=new DOMException('The operation is not supported','NotSupportedError');
  const task=api.playUrl('https://cdn.test/song');
  api.player.error={code:4};api.player.emit('error');api.player.error=null;
  await assert.rejects(task,e=>e.media.code===4);
  assert.deepEqual(api.warnings.map(w=>[w.phase,w.name,w.media.code]),[['media','Error',4],['play','NotSupportedError',4]]);
});

test('switching songs aborts a Safari download even if its response resolves late',async()=>{
  let finish,signal;
  const api=playback({userAgent:'Safari',fetchBlob:(_,ms,controller)=>{
    signal=controller.signal;return new Promise(resolve=>{finish=resolve;});
  }});
  const old=api.playUrl('https://cdn.test/song','GD',false,{streamFallback:true,blobRetry:true});
  api.player.error={code:4};api.player.emit('error');await flush();api.player.error=null;
  const next=api.playUrl('https://cdn.test/next');
  assert.ok(signal.aborted);finish(new Blob(['audio']));await assert.rejects(old,{name:'AbortError'});
  assert.equal(api.player.src,'https://cdn.test/next');api.tick(250,.25);api.tick(250,.5);await next;api.cancel();
});

test('Safari can finish two sequential range requests while the original play is pending',async()=>{
  for(const standalone of [false,true]){
    const api=playback({userAgent:standalone?'iPhone AppleWebKit/605.1.15 Mobile':'Version/18 Safari/605.1.15',standalone});
    let accept,calls=0;
    api.player.play=()=>{calls++;api.player.paused=false;return new Promise(resolve=>{accept=resolve;});};
    const task=api.playUrl('https://cdn.test/slow','GD',false,{streamFallback:true,blobRetry:true});
    api.player.networkState=2;api.player.readyState=0;
    api.tick(5100);assert.equal(api.player.paused,false);
    api.tick(6100);api.player.readyState=4;api.player.networkState=1;accept();await flush();
    api.player.emit('playing');api.tick(150,.15);api.tick(150,.3);await task;
    assert.equal(calls,1);assert.equal(api.failed().size,0);api.cancel();
  }
});

test('Safari does not restart or interrupt a ready stream while its original play is pending',async()=>{
  for(const standalone of [false,true]){
    const api=playback({userAgent:standalone?'iPhone AppleWebKit/605.1.15 Mobile':'Version/18 Safari/605.1.15',standalone});
    let accept,calls=0;
    api.player.play=()=>{calls++;return new Promise(resolve=>{accept=resolve;});};
    api.player.readyState=4;api.player.networkState=1;
    const task=api.playUrl('https://cdn.test/ready','GD',false,{streamFallback:true,blobRetry:true});
    api.tick(600);api.tick(19300);
    assert.equal(calls,1);assert.equal(api.phase(),'loading');assert.equal(api.failed().size,0);
    api.player.paused=false;accept();await flush();
    api.tick(100,.1);api.tick(100,.2);await task;
    assert.equal(api.phase(),'playing');api.cancel();
  }
});

test('pending online loads get the baseline deadline and switching still cancels immediately',async()=>{
  for(const [agent,limit] of [['Chrome/132 Safari/537',20000],['Safari',20000],['Safari',null]]){
    const api=playback({userAgent:agent});
    let reject;
    api.player.play=()=>{api.player.paused=false;return new Promise((_,fail)=>{reject=fail;});};
    const task=api.playUrl('https://cdn.test/slow','S01S',false,{streamFallback:true,blobRetry:true});
    api.player.networkState=2;api.player.readyState=0;
    if(limit){
      api.tick(limit-1);assert.equal(api.player.paused,false);api.tick(1);
      await assert.rejects(task,e=>e.startupTimeout&&e.media.networkState===2&&e.media.currentTime===0);
      assert.equal(api.player.paused,true);
    }else{
      api.tick(6100);api.cancel();reject(new DOMException('cancelled','AbortError'));
      await assert.rejects(task,{name:'AbortError'});assert.equal(api.failed().size,0);
    }
    assert.equal(api.timers.size,0);
  }
});

test('Xunhuisi stream settings use the main element on simulated iPhone Safari and Chrome',async()=>{
  for(const browser of ['Version/18.0','CriOS/132.0']){
    const api=playback({userAgent:'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 '+browser+' Mobile/15E148 Safari/604.1'});
    for(const ext of ['m4a','mp3']){
      const url='https://cdn.test/stream.'+ext;
      const task=api.playUrl(url,'巡回寺',false,{streamFallback:true,expectedDuration:0});
      await flush();api.tick(150,.15);api.tick(150,.30);await task;
      assert.equal(api.player.src,url);assert.equal(api.phase(),'playing');api.cancel();
    }
  }
});
