import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
const section=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);};
const matching=section('function normalizeSongText','// Share upstream cooldown');
const urls=section('function getResponseUrl','async function gdCover');
const song={title:'夜曲',artist:'周杰倫',source:'joox',gdSource:'joox',mediaId:'selected'};
const quiet={warn(){}};
function requests(fetch,{fastDeadline=false,rootExtras={}}={}){
  const delays=[],deadlines=[];
  const root={...rootExtras,AbortController,clearTimeout,setTimeout(fn,delay){
    deadlines.push(delay);
    if(delay<2000){delays.push(delay);return setTimeout(fn,0);}
    return setTimeout(fn,fastDeadline?0:delay);
  }};
  const api=new Function('ROOT','fetch','console',`
    const GD_API='https://music-api.gdstudio.xyz/api.php',gdRate={times:[],until:0};
    ${urls};${section('const gdResponses=','async function lyricJson')};
    return {get:gdJson,fetch:gdFetch,cache:gdResponses,pending:gdRequests,rate:gdRate};
  `)(root,fetch,quiet);
  return {...api,delays,deadlines,logs:()=>root.__SELENE_GD_DIAGNOSTICS__||[]};
}
function fallback(get,play=async()=>{},active=()=>true,requested=song,quick=false,sources=['joox','netease'],preferredBitrates={}){
  return new Function('gdJson','playUrl','console',`
    const GD_SOURCES=['netease','joox'],GD_SOURCE_LABELS={joox:'JOOX',netease:'网易云'},isNotAllowed=e=>e.name==='NotAllowedError';
    ${matching};${urls};${section('function gdSong','async function searchSource')};
    ${section('async function resolveGdSourceTracks','async function gdMetadata')};return gdFallback;
  `)(get,play,quiet)(requested,0,active,new Set(),sources,()=>{},quick,preferredBitrates);
}

test('signed and empty URL responses share only in-flight work, while searches retain caching',async()=>{
  let calls=0;
  const api=requests(async()=>{const n=++calls;await Promise.resolve();return new Response(JSON.stringify(n===1?{url:''}:{url:`https://cdn.test/track?vkey=${n}`}));});
  const params={types:'url',source:'joox',id:'selected',br:'320'};
  const [a,b]=await Promise.all([api.get(params),api.get(params)]);assert.deepEqual(a,b);assert.equal(calls,1);
  assert.equal((await api.get(params)).url,'https://cdn.test/track?vkey=2');
  assert.equal((await api.get(params)).url,'https://cdn.test/track?vkey=3');assert.equal(api.cache.size,0);
  const search={types:'search',source:'joox',name:'夜曲'};await api.get(search);await api.get(search);assert.equal(calls,4);
});

test('an explicit fresh request does not join an older ordinary request',async()=>{
  const pending=[],sent=[];
  const api=requests(url=>{sent.push(String(url));return new Promise(resolve=>pending.push(resolve));});
  const params={types:'url',source:'joox',id:'selected',br:'320'};
  const old=api.get(params),fresh=api.get(params,{fresh:true,nonce:'test'});
  assert.equal(sent.length,2);assert.equal(new URL(sent[1]).searchParams.get('_selene'),'test');
  pending[1](new Response('{"url":"https://cdn.test/fresh"}'));await fresh;
  pending[0](new Response('{"url":""}'));await old;assert.equal(api.pending.size,0);assert.equal(api.cache.size,0);
});

test('HTTP bodies, Safari Load failed, empty URL and malformed responses remain distinct evidence',async()=>{
  const cases=[
    {fetch:async()=>new Response('<html>upstream unavailable</html>',{status:503}),kind:'gateway',status:503,body:/upstream/,message:/上游服务暂时不可用，非本曲问题/},
    {fetch:async()=>new Response('bad request',{status:400}),kind:'http',status:400,body:/bad request/},
    {fetch:async()=>{throw TypeError('Load failed');},kind:'network',message:/Load failed/},
    {fetch:async()=>new Response('upstream garbage'),kind:'invalid-response',status:200,body:/garbage/},
  ];
  for(const item of cases){const api=requests(item.fetch);await assert.rejects(api.get({types:'url',source:'joox',id:'selected'}),error=>{
    assert.equal(error.kind,item.kind);assert.equal(error.status,item.status);assert.equal(error.params.id,'selected');
    if(item.body)assert.match(error.body,item.body);if(item.message)assert.match(error.message,item.message);return true;
  });
    const log=api.logs()[0];
    assert.equal(log.kind,item.kind);assert.equal(log.phase,'gd-request');
    assert.equal(log.possibleCors,item.kind==='network');
    if(log.possibleCors)assert.equal(log.causeName,'TypeError');
  }
  const api=requests(async()=>new Response('{"url":"","message":"not available"}'));await api.get({types:'url',source:'joox',id:'selected'});
  assert.equal(api.logs()[0].kind,'empty-url');assert.match(api.logs()[0].body,/not available/);
});

test('transient gateway failures recover with bounded backoff and count actual requests',async()=>{
  const replies=[502,'network',504,200];
  const api=requests(async()=>{
    const status=replies.shift();
    if(status==='network')throw TypeError('Load failed');
    return new Response(status===200?'{"url":"https://cdn.test/recovered.mp3"}':'gateway',{status});
  });
  const params={types:'url',source:'joox',id:'selected'};
  assert.equal((await api.get(params)).url,'https://cdn.test/recovered.mp3');
  assert.equal(api.rate.times.length,4);
  assert.equal(api.delays.length,3);
  assert.ok(api.delays.every((delay,index)=>delay>=220*2**index&&delay<=220*2**index+140));
  assert.equal(api.rate.gatewayDown,0);
});

test('a sustained outage stops each source after its first gateway failure',async()=>{
  const sources=[];let status=503;
  const api=requests(async url=>{
    sources.push(url.searchParams.get('source'));
    return new Response(status===200?'{"url":"https://cdn.test/recovered.mp3"}':'gateway',{status});
  });
  await assert.rejects(fallback(api.get),error=>{
    assert.ok(error.failures.every(source=>source.attempts.length===1&&source.attempts[0].kind==='gateway'));
    return true;
  });
  assert.deepEqual(sources,['joox','joox','joox','joox','netease']);
  assert.ok(api.rate.gatewayDown>Date.now());
  const params={types:'url',source:'joox',id:'selected'};
  status=500;
  await assert.rejects(api.get(params),error=>error.kind==='gateway'&&error.status===500);
  assert.ok(api.rate.gatewayDown>Date.now());
  status=200;
  assert.equal((await api.get(params)).url,'https://cdn.test/recovered.mp3');
  assert.equal(api.rate.gatewayDown,0);
  assert.equal(sources.length,7);
});

test('an aborted backoff and an upstream cooldown both prevent another fetch',async()=>{
  const controller=new AbortController();
  let calls=0;
  const api=requests(async()=>{
    calls++;
    return new Response('gateway',{status:503});
  });
  const pending=api.fetch(new URL('https://music-api.gdstudio.xyz/api.php'),{signal:controller.signal});
  for(let tick=0;tick<5;tick++)await Promise.resolve();
  assert.equal(api.delays.length,1);
  controller.abort();
  await assert.rejects(pending,{name:'AbortError'});
  assert.equal(calls,1);

  let started=0;
  const limited=requests(async()=>++started===1
    ?new Response('gateway',{status:503})
    :new Response('slow down',{status:429,headers:{'Retry-After':'30'}}));
  const url=new URL('https://music-api.gdstudio.xyz/api.php');
  const retrying=limited.fetch(url),limiting=limited.fetch(url);
  await assert.rejects(limiting,error=>error.status===429&&error.kind==='rate-limit');
  await assert.rejects(retrying,error=>error.kind==='rate-limit'&&error.requestCount===2);
  assert.equal(started,2);
});

test('429 and JSON rate limits retain evidence and stop further network traffic',async()=>{
  for(const response of [()=>new Response('slow down',{status:429,headers:{'Retry-After':'120'}}),()=>new Response('{"code":429,"message":"too many requests"}')]){
    let calls=0;const api=requests(async()=>{calls++;return response();});
    const params={types:'url',source:'joox',id:'selected'};
    await assert.rejects(api.get(params),e=>e.kind==='rate-limit'&&e.limitSource==='upstream'&&e.requestCount===1&&e.retryAt>Date.now()&&!!e.body);
    await assert.rejects(api.get({...params,br:'192'}),e=>e.kind==='rate-limit'&&e.limitSource==='upstream');assert.equal(calls,1);
  }
});

test('past 50 calls, playback and artwork still reach GD until GD reports a cooldown',async()=>{
  let calls=0;
  const api=requests(async()=>{calls++;return new Response('{"url":"https://cdn.test/album.jpg"}');});
  const params={types:'pic',source:'joox',id:'album'};
  await api.get(params);
  api.rate.times=Array(50).fill(Date.now());
  assert.equal((await api.get(params)).url,'https://cdn.test/album.jpg');
  assert.equal((await api.get({...params,id:'other'})).url,'https://cdn.test/album.jpg');
  await api.get({types:'url',source:'joox',id:'selected'});
  assert.equal(calls,3);
  api.rate.until=Date.now()+120000;
  assert.equal((await api.get(params)).url,'https://cdn.test/album.jpg');
  assert.equal((await api.get({...params,id:'third'})).url,'');
  await assert.rejects(api.get({types:'url',source:'joox',id:'selected'}),e=>e.limitSource==='upstream');
  assert.equal(calls,3);
});

test('a temporary empty JOOX result gets one URL-only refresh and success stops all fallback',async()=>{
  const calls=[],plays=[];
  const result=await fallback(async(params,options)=>{calls.push({params,options});return {url:options?.fresh?'https://hk.stream.music.joox.com/ok.mp3':''};},async url=>plays.push(url));
  assert.equal(result.source,'joox');assert.equal(result.refreshed,true);assert.equal(calls.length,6);
  assert.ok(calls.every(c=>c.params.types==='url'&&c.params.id==='selected'));assert.equal(calls.filter(c=>c.options.fresh).length,1);assert.equal(plays.length,1);
});

test('alternate strict-matching JOOX releases also try 192k and never use the cover singer',async()=>{
  const calls=[];
  const result=await fallback(async params=>{
    calls.push(params);
    if(params.types==='search')return [{id:'cover',name:'夜曲',artist:['翻唱者']},{id:'release',name:'夜曲',artist:['周杰倫']}];
    return {url:params.id==='release'&&params.br==='192'?'https://cdn.test/release.mp3':''};
  });
  assert.equal(result.mediaId,'release');assert.equal(result.bitrate,'192');assert.ok(calls.every(c=>c.id!=='cover'));
  assert.deepEqual(calls.filter(c=>c.id==='release').map(c=>c.br),['320','192']);
});

test('a third matching JOOX release can be the only one with a playable 128k address',async()=>{
  const calls=[];
  const result=await fallback(async params=>{
    calls.push(params);
    if(params.types==='search')return params.source==='joox'?[
      {id:'cover',name:'夜曲',artist:['翻唱者']},
      {id:'alternate',name:'夜曲',artist:['周杰倫']},
      {id:'working',name:'夜曲',artist:['周杰倫']}
    ]:[];
    return {url:params.id==='working'&&params.br==='128'?'https://cdn.test/working.mp3':''};
  });
  assert.equal(result.mediaId,'working');
  assert.equal(result.bitrate,'128');
  assert.ok(calls.every(c=>c.source==='joox'&&c.id!=='cover'));
  assert.deepEqual(calls.filter(c=>c.id==='working').map(c=>c.br),['320','192','128']);
});

test('replaying a known JOOX track requests its last successful quality with a new URL',async()=>{
  const calls=[];
  const resolve=async params=>{
    calls.push(params.br);
    return {url:params.br==='128'?'https://cdn.test/working.mp3':''};
  };
  const first=await fallback(resolve);
  calls.length=0;
  const replay=await fallback(resolve,undefined,undefined,first);
  assert.equal(replay.requestedBitrate,'128');
  assert.deepEqual(calls,['128']);
});

test('JOOX only retries network faults that are outside the transport retry policy',async()=>{
  for(const error of [Object.assign(Error('Load failed'),{kind:'network'}),Object.assign(Error('HTTP 503'),{kind:'gateway',status:503,body:'gateway'}),Object.assign(Error('limited'),{kind:'rate-limit',retryAt:Date.now()+120000})]){
    const calls=[];
    await assert.rejects(fallback(async params=>{calls.push(params);if(params.source==='joox')throw error;return [];}),e=>{
      assert.equal(e.failures[0].attempts[0].error,error);return true;
    });
    const joox=calls.filter(c=>c.source==='joox');
    assert.deepEqual(joox.map(c=>c.br),error.kind==='network'?['320','320']:['320']);
    if(error.retryAt)assert.equal(calls.length,1);
  }
});

test('a temporary error fetching the matched JOOX alternate retries that exact ID and quality',async()=>{
  const calls=[];
  const result=await fallback(async(params,options)=>{
    calls.push({...params,fresh:!!options?.fresh});
    if(params.types==='search')return [{id:'release',name:'夜曲',artist:['周杰倫']}];
    if(params.id==='selected')return {url:''};
    if(!options?.fresh)throw Object.assign(TypeError('Failed to fetch'),{kind:'network'});
    return {url:'https://cdn.test/recovered.mp3'};
  });
  assert.equal(result.mediaId,'release');
  assert.equal(result.refreshed,true);
  assert.deepEqual(calls.filter(c=>c.id==='release').map(c=>[c.br,c.fresh]),[['320',false],['320',true]]);
  assert.ok(calls.every(c=>c.source==='joox'));
});

test('expired-media symptoms refresh once and retain the original media error without asserting expiry',async()=>{
  let count=0;const played=[],media={code:4,message:'unsupported or expired'};
  const result=await fallback(async(params,opts)=>{count++;return {url:opts.fresh?'https://cdn.test/new.mp3':'https://cdn.test/stale.mp3'};},async url=>{
    played.push(url);if(url.includes('stale'))throw Object.assign(Error('MEDIA_ERR_SRC_NOT_SUPPORTED'),{media});
  });
  assert.equal(result.audio,'https://cdn.test/new.mp3');assert.equal(count,6);assert.deepEqual(played,['https://cdn.test/stale.mp3','https://cdn.test/new.mp3']);
});

test('cancellation after search prevents a late URL request',async()=>{
  let active=true,count=0;
  const result=await fallback(async()=>{count++;active=false;return [{id:'matched',name:'夜曲',artist:['周杰倫']}];},()=>assert.fail('late playback'),()=>active,{...song,gdSource:''});
  assert.equal(result,null);assert.equal(count,1);
});

function playerHarness(failure=Error('接口未返回播放地址')){
  const warnings=[],pending=[];let selections=0;
  const api=new Function('wait','warnings','console','failure',`
    let playRequest=0,disposed=false,pendingPlaybackSelection=false,playbackWanted=false,playbackPhase='',audioPriming=false,playbackRecoveryCount=0,playbackBlobRetryUsed=false,lyricTimeline=[],currentLyricWords='',lyricState='';
    const failedPlaybackUrls=new Set(),GD_SOURCES=['joox'],GD_SOURCE_LABELS={},settings={},audio={pause(){}},DOC={querySelector:()=>null},ID='test';
    const isVideoEntry=()=>false,bilibiliPlayer={close(){}},playbackSourceChoice=s=>s.choice||'auto',cancelPlaybackProbe=()=>{},applyAudioSessionMode=()=>{},pauseKeepAliveForTrack=()=>{},primeAudioFromGesture=()=>{},updatePlayButton=()=>{},show=()=>{},paintTime=()=>{},setStatus=()=>{},playOfflineSong=()=>wait(),playbackSourceOrder=()=>['joox'],gdFallback=async()=>{throw failure;},isNotAllowed=()=>false,mediaDetail=e=>e.message;
    let verifiedPlaybackSong=null,resumePoint=null;
    const checkpointPlayback=()=>{};
    const playbackSources=new WeakMap(),s01sQuality=()=> 'auto',playbackLyrics=new WeakMap(),emitPlaybackOptionsState=()=>{},resetLyrics=message=>{lyricTimeline=[];currentLyricWords='';lyricState=message;},clearFailedPlayback=()=>{playbackWanted=false;},toast=(kind,message)=>warnings.push(message);
    ${matching};
    ${section('function playbackQualityChoice','function playbackSourceOrder')};
    ${section('let pendingPlay=null;','function parse(text')};
    return {play,cancel:()=>{++playRequest;playbackWanted=false;}};
  `)(()=>{selections++;return new Promise(resolve=>pending.push(resolve));},warnings,quiet,failure);
  return {...api,warnings,pending,selections:()=>selections};
}
test('duplicate play calls share one selection and one warning; later deliberate retry remains available',async()=>{
  const api=playerHarness(),a=api.play({...song}),b=api.play({...song});assert.equal(a,b);assert.equal(api.selections(),1);
  api.pending[0](null);await Promise.all([a,b]);assert.equal(api.warnings.length,1);
  const retry=api.play({...song});assert.equal(api.selections(),2);api.pending[1](null);await retry;assert.equal(api.warnings.length,2);
});
test('separate clicks during the same GD cooldown show one warning',async()=>{
  const api=playerHarness(Object.assign(Error('GD 冷却中'),{retryAt:Date.now()+120000,limitSource:'upstream'}));
  for(let i=0;i<2;i++){
    const attempt=api.play({...song,mediaId:String(i)});
    api.pending[i](null);
    await attempt;
  }
  assert.equal(api.warnings.length,1);
});
test('switching song, choosing a source or cancelling supersedes the old selection without a stale warning',async()=>{
  for(const next of [{...song,mediaId:'other'},{...song,choice:'joox'}]){
    const api=playerHarness(),old=api.play(song),latest=api.play(next);assert.equal(api.selections(),2);
    api.pending[0](null);await old;assert.equal(api.warnings.length,0);api.pending[1](null);await latest;assert.equal(api.warnings.length,1);
  }
  const api=playerHarness(),old=api.play(song);api.cancel();api.pending[0](null);await old;assert.equal(api.warnings.length,0);
});


test('WebKit automatic GD searches keep the normal deadline and one fresh retry',async()=>{
  for(const [userAgent,standalone,webkit] of [['Chrome/132 Safari/537',false,false],['Version/18 Safari/605.1.15',false,true],['iPhone AppleWebKit/605.1.15 Mobile',true,true]]){
    let calls=0;
    const api=requests((_,{signal})=>{calls++;return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));},{
      fastDeadline:true,rootExtras:{navigator:{userAgent,standalone}},
    });
    await assert.rejects(api.get({types:'search',source:'netease',name:'N-1'},{quick:true}),/GD 请求超时/);
    assert.equal(calls,webkit?2:1);
    assert.deepEqual(api.deadlines,Array(webkit?2:1).fill(webkit?12000:5000));
  }
});

test('a browser abort with an active caller signal recovers through transport retry',async()=>{
  let calls=0;
  const api=requests(async()=>{
    if(++calls===1)throw new DOMException('signal is aborted without reason','AbortError');
    return Response.json({url:'https://cdn.test/recovered.mp3'});
  });
  assert.equal((await api.get({types:'url',source:'netease',id:'selected'})).url,'https://cdn.test/recovered.mp3');
  assert.equal(calls,2);assert.equal(api.delays.length,1);
});

test('a deadline retries once with a fresh signal and preserves shared in-flight work',async()=>{
  const signals=[];
  const api=requests(async(url,{signal})=>{
    signals.push(signal);
    if(signals.length===1)return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
    return Response.json({url:'https://cdn.test/recovered.mp3'});
  },{fastDeadline:true});
  const params={types:'url',source:'netease',id:'selected'};
  const [first,second]=await Promise.all([api.get(params),api.get(params)]);
  assert.deepEqual(first,second);assert.equal(first.url,'https://cdn.test/recovered.mp3');
  assert.equal(signals.length,2);assert.notEqual(signals[0],signals[1]);
  assert.equal(signals[0].aborted,true);assert.equal(signals[1].aborted,false);assert.equal(api.pending.size,0);
});

test('persistent deadlines remain bounded and report a timeout instead of cancellation',async()=>{
  let calls=0;
  const api=requests((url,{signal})=>{
    calls++;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
  },{fastDeadline:true});
  await assert.rejects(api.get({types:'search',source:'joox',name:'夜曲'}),error=>{
    assert.equal(error.name,'Error');assert.equal(error.kind,'timeout');assert.match(error.message,/请求超时/);return true;
  });
  assert.equal(calls,2);assert.equal(api.pending.size,0);
});


test('GD network failure recovers through the Tavern proxy without more direct retries',async()=>{
  const calls=[];
  const api=requests(async(url,options)=>{
    calls.push([String(url),options.credentials]);
    if(!String(url).startsWith('/proxy/'))throw TypeError('Failed to fetch');
    assert.equal(options.signal.aborted,false);
    return Response.json({url:'https://cdn.test/recovered.mp3'});
  },{rootExtras:{location:{protocol:'https:'},getContext:()=>({})}});
  assert.equal((await api.get({types:'url',source:'netease',id:'selected'})).url,'https://cdn.test/recovered.mp3');
  assert.equal(calls.length,2);assert.equal(calls[1][1],'same-origin');assert.equal(api.delays.length,0);
});

test('a missing Tavern proxy does not stop direct retries and is not tried again',async()=>{
  let direct=0,proxied=0;
  const api=requests(async url=>{
    if(String(url).startsWith('/proxy/')){proxied++;return new Response('missing',{status:404});}
    if(++direct===1)throw TypeError('Failed to fetch');
    return Response.json({url:'https://cdn.test/recovered.mp3'});
  },{rootExtras:{location:{protocol:'https:'},getContext:()=>({})}});
  assert.equal((await api.get({types:'url',source:'joox',id:'selected'})).url,'https://cdn.test/recovered.mp3');
  assert.equal(direct,2);assert.equal(proxied,1);
  await api.get({types:'url',source:'netease',id:'another'});assert.equal(proxied,1);
});

test('caller cancellation never starts a proxy request',async()=>{
  const controller=new AbortController();let calls=0;
  const api=requests(async()=>{calls++;controller.abort();throw controller.signal.reason;},
    {rootExtras:{location:{protocol:'https:'},getContext:()=>({})}});
  await assert.rejects(api.fetch(new URL('https://music-api.gdstudio.xyz/api.php'),{signal:controller.signal}),{name:'AbortError'});
  assert.equal(calls,1);
});

test('automatic Netease tries 128 after a 320 timeout, empty address or media failure',async()=>{
  for(const mode of ['timeout','empty','media']){
    const order=[];
    const requested={...song,source:'netease',gdSource:'netease',qqMid:'002FsceO4WxKyF'};
    const result=await fallback(async(params,options)=>{
      order.push(params.br);assert.equal(options.quick,true);
      if(params.br==='320'&&mode==='timeout')throw Object.assign(Error('timeout'),{kind:'timeout',params});
      if(params.br==='320'&&mode==='empty')return {url:''};
      return {url:'https://audio.test/'+params.br};
    },async url=>{if(url.endsWith('320'))throw Error('bad stream');},()=>true,requested,true,['netease']);
    assert.deepEqual(order,['320','128']);
    assert.equal(result.requestedBitrate,'128');
  }
});

test('automatic Netease URL uses one 12s deadline per quality',async()=>{
  for(const standalone of [false,true]){
    let calls=0;
    const api=requests((url,{signal})=>new Promise((resolve,reject)=>{
      calls++;signal.addEventListener('abort',()=>reject(signal.reason));
    }),{fastDeadline:true,rootExtras:{navigator:{standalone,userAgent:standalone?'iPhone AppleWebKit Mobile':'Chrome Safari'}}});
    await assert.rejects(api.get({types:'url',source:'netease',id:'one'},{quick:true}),{kind:'timeout'});
    assert.equal(calls,1);assert.equal(api.pending.size,0);assert.deepEqual(api.deadlines,[12000]);
  }
});

test('automatic GD fallback retains the short deadline after S01S has already run',async()=>{
  const requests=[];
  const track=await fallback(async(params,options)=>{
    requests.push(options.quick);
    return {url:'https://audio.test/'+params.br};
  },async url=>{
    if(url.endsWith('320'))throw Error('bad stream');
  },()=>true,song,true);
  assert.equal(track.requestedBitrate,'192');
  assert.deepEqual(requests,[true,true]);
});

test('manual GD bitrate takes priority over a previous successful bitrate',async()=>{
  const calls=[];
  await fallback(async params=>{calls.push(params.br);return {url:'https://test.invalid/track'};},
    undefined,undefined,{...song,requestedBitrate:'320'},false,['joox'],{joox:'192'});
  assert.deepEqual(calls,['192']);
});

test('automatic GD fallback uses the preference of each source before the previous bitrate',async()=>{
  const calls=[];
  const result=await fallback(async params=>{
    if(params.types==='search')return [{id:'other',name:song.title,artist:[song.artist]}];
    calls.push([params.source,params.br]);
    if(params.source==='netease')throw Error('unavailable');
    return {url:'https://test.invalid/joox'};
  },undefined,undefined,{...song,requestedBitrate:'320'},true,['netease','joox'],{netease:'128',joox:'192'});
  assert.deepEqual(calls,[['netease','128'],['joox','192']]);
  assert.equal(result.requestedBitrate,'192');
});
