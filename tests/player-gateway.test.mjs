import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
const section=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const song={id:'A:1',source:'A',mediaId:'1',title:'Fixture',artist:'Test',audio:'https://stale.test/file',note:'private'};
const session={base:'https://gateway.test',credential:'test_key'};
function harness(fetch,connection=session){
  const ROOT={AbortController,setTimeout,clearTimeout,fetch};
  return new Function('ROOT','connection',`
    const SOURCE_CODES=['A','B'],settings={sourceQualities:{A:'128',B:'320'}},sourceRates=new Map([['A',['128','320']],['B',['192','320']]]);
    const channelCode=s=>/^[A-Z]{1,4}$/.test(s)&&s!=='AUTO',playbackSources=new WeakMap();
    const getSongTitle=s=>s.title,getSongArtist=s=>s.artist,getSongAlbum=()=>'',songDuration=()=>10;
    ${section('const PUBLIC_GATEWAY_ROUTES=','const publicConnection=')}
    ${section('const dataRequestControllers=','function querySongHits')}
    ${section('function playbackSourceChoice','async function managedCover')}
    ${section('function sourceQualityPreference','async function playManaged')}
    return {settings,sourceRates,gatewayRequest,playbackSources,resolveManaged,searchSource,gatewayOrigin};
  `)(ROOT,connection);
}
test('one credential per installation, HTTPS roots only and no implicit fallback on denial',async()=>{
  const seen=[];
  const api=harness(async(url,init)=>{seen.push([url,init]);return {ok:false,status:401};});
  for(const base of ['http://local.test','https://example.org/redirect','https://user@example.org','https://example.org/?t=1'])assert.throws(()=>api.gatewayOrigin(base));
  await assert.rejects(api.resolveManaged(song,'auto',[]),/授权/);
  assert.equal(seen.length,1);
  const [url,init]=seen[0];
  assert.equal(url,session.base+'/v1/resolve');
  assert.equal(init.headers.Authorization,'Bearer test_key');
  assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit');
  assert.doesNotMatch(init.body,/stale|private|test_key/);
  await assert.rejects(harness(()=>assert.fail(),null).searchSource('auto','Test'),/激活/);
});
test('activation is unauthenticated, rejection does not print raw upstream text',async()=>{
  const api=harness(async(url,init)=>{
    assert.equal(init.headers.Authorization,undefined);
    return {ok:false,status:502,text:async()=>'private'};
  });
  await assert.rejects(api.gatewayRequest('activate',{code:'demo'}),e=>!e.message.includes('private'));
});
test('manual per-track quality does not mutate automatic preferences',async()=>{
  const seen=[];
  const api=harness(async(url,init)=>{
    const b=JSON.parse(init.body);seen.push(b);
    return {ok:true,json:async()=>({data:{url:'https://cdn.test/clip',source:'B',quality:b.qualities.B}})};
  });
  api.playbackSources.set(song,{source:'B',quality:'192'});
  await api.resolveManaged(song,'B',[]);
  api.playbackSources.set(song,{source:'auto',quality:''});
  await api.resolveManaged(song,'auto',['A']);
  assert.equal(seen[0].qualities.B,'192');
  assert.deepEqual(seen[1].qualities,{A:'128',B:'320'});
  assert.equal(seen[1].source,'AUTO');assert.deepEqual(seen[1].exclude,['A']);
});
test('no media through the gateway, no managed URL reuse and no redirect to a different manual channel',async()=>{
  const api=harness(async()=>({ok:true,json:async()=>({data:{source:'B',quality:'320',url:'https://cdn.test/sample'}})}));
  await assert.rejects(api.resolveManaged(song,'A',[]));
  assert.match(section('async function playManaged','let pendingPlay=null'),/playUrl\(data.url,.*blobRetry:false/);
  assert.doesNotMatch(section('async function performPlay','function parse(text'),/playUrl\(s.audio/);
});
test('default public playback sends no activation or authorization and uses a separate API',async()=>{
  const api=harness(async(url,init)=>{
    assert.equal(url,'https://gateway.test/public/v1/search');
    assert.equal(init.headers.Authorization,undefined);
    assert.equal(init.credentials,'omit');
    return {ok:true,json:async()=>({data:[{title:'Fixture',id:'1',source:'A'}]})};
  },{base:'https://gateway.test',public:true});
  assert.equal((await api.searchSource('auto','Fixture'))[0].mediaId,'1');
});
test('playlist import works without catalog, playback source, or private token',async()=>{
  const api=harness(async(url,init)=>{
    assert.equal(url,'https://gateway.test/public/v1/playlist');
    assert.deepEqual(JSON.parse(init.body),{platform:'Q',id:'123'});
    assert.equal(init.headers.Authorization,undefined);
    return {ok:true,json:async()=>({data:[{id:'track',title:'Fixture'}]})};
  },{base:'https://gateway.test',public:true,sources:[]});
  assert.equal((await api.gatewayRequest('playlist',{platform:'Q',id:'123'}))[0].title,'Fixture');
});

test('legacy saved IDs survive gateway migration without changing the playlist',async()=>{
  const seen=[];
  const api=harness(async(url,init)=>{
    const {song}=JSON.parse(init.body);seen.push(song);
    return {ok:true,json:async()=>({data:{source:song.source,url:'https://cdn.test/mock',quality:'320'}})};
  });
  const old={title:'Fixture',artist:'Test',source:'netease',id:'netease:123:Test',mediaId:'123'};
  await api.resolveManaged(old,'auto',[]);
  await api.resolveManaged({...old,source:'joox',id:'joox:ab+cd==',mediaId:''},'B',[]);
  assert.deepEqual(seen.map(x=>[x.source,x.id]),[['A','123'],['B','ab+cd==']]);
  assert.equal(old.source,'netease');
});
test('safe gateway error messages distinguish missing streams from upstream failures',async()=>{
  for(const [error,pattern] of [['NO_URL',/播放地址/],['BAD_RESPONSE',/音源返回异常/],['BLOCKED',/安全检查/]]){
    const api=harness(async()=>({ok:false,status:502,json:async()=>({error,detail:'secret'})}));
    await assert.rejects(api.resolveManaged(song,'auto',[]),e=>pattern.test(e.message)&&!e.message.includes('secret'));
  }
});

test('first play can fall back before the public catalog arrives',async()=>{
  const attempts=[],audio={dataset:{}};
  const play=new Function('audio','attempts',`
    const SOURCE_CODES=[],failedPlaybackUrls=new Set(),pendingPlay=null;
    const isNotAllowed=()=>false,setStatus=()=>{},songDuration=()=>10;
    async function resolveManaged(s,source,exclude){
      attempts.push([...exclude]);
      return {source:exclude.length?'B':'MC',quality:'auto',url:'https://cdn.test/sample'};
    }
    async function playUrl(){if(attempts.length===1)throw Error('CDN unavailable')}
    ${section('function qualityLabel','function sourceQualityOptions')}
    ${section('async function playManaged','let pendingPlay=null')}
    return playManaged;
  `)(audio,attempts);
  await play(song,'auto',()=>true);
  assert.deepEqual(attempts,[[],['MC']]);
  assert.equal(audio.dataset.seleneChannel,'B · 自动');
  assert.equal(audio.dataset.seleneFallback,'yes');
});

test('old preview duration never rejects the replacement track, no invented cooldown',async()=>{
  const duration=new Function(section('function songDuration','const SONG_VERSION_PATTERN')+'return songDuration;')();
  assert.equal(duration({source:'SY',duration:30}),0);
  assert.equal(duration({source:'MC',duration:30}),30);
  assert.equal(duration({source:'SY',duration:196}),196);
  const api=harness(async()=>({ok:false,status:429}));
  await assert.rejects(api.resolveManaged(song,'auto',[]),e=>!e.retryAt&&e.message.includes('音源限制'));
});

test('extended catalogs preserve distinct IDs across search, resolve and legacy QQ records',async()=>{
  const seen=[],ids={songmid:'mid',songid:'42',mediaId:'filemid',urlId:'urlref',coverId:'cover',lyricId:'lyric'};
  const api=harness(async(url,init)=>{
    if(url.endsWith('/search'))return {ok:true,json:async()=>({data:[{source:'A',id:'raw',title:'Fixture',artist:'Test',...ids}]})};
    seen.push(JSON.parse(init.body).song);
    return {ok:true,json:async()=>({data:{source:'A',quality:'128',url:'https://cdn.test/a'}})};
  },{...session,sources:[{code:'A',platform:'tx'}]});
  const [hit]=await api.searchSource('auto','Fixture');
  await api.resolveManaged(hit,'auto',[]);
  assert.equal(hit.id,'A:raw');assert.equal(seen[0].id,'raw');
  for(const [key,value] of Object.entries(ids))assert.equal(seen[0][key],value);
  await api.resolveManaged({...song,source:'tencent',qqMid:'oldmid'},'auto',[]);
  assert.equal(seen[1].songmid,'oldmid');
});

test('cancelling a superseded lookup aborts transport and releases ownership',async()=>{
  const owner={},api=harness((url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason))));
  const task=api.resolveManaged(song,'auto',[],owner);
  owner.cancelLookup();
  await assert.rejects(task,/取消/);
  assert.equal(owner.cancelLookup,undefined);
});

test('channel budgets only extend opted-in requests and are bounded',()=>{
  const timeout=new Function(section('function gatewayTimeout','async function gatewayRequest')+'return gatewayTimeout;')();
  const session={sources:[{code:'C',budget:{search:35000,resolve:80000,slow:true}}]};
  assert.equal(timeout('search',{source:'C'},session),38000);
  assert.equal(timeout('resolve',{source:'C'},session),83000);
  assert.equal(timeout('resolve',{source:'AUTO'},session),107000);
  assert.equal(timeout('resolve',{source:'AUTO',exclude:['C']},session),27000);
  assert.equal(timeout('resolve',{source:'B'},session),27000);
  assert.equal(timeout('lyrics',{source:'C'},session),27000);
  session.sources[0].budget.resolve=Infinity;
  assert.equal(timeout('resolve',{source:'C'},session),27000);
});

test('resolve-only channels stay out of searches and legacy X/S IDs only change on the wire',async()=>{
  const catalog=new Function('ROOT',section('const SOURCE_CODES=','const SEARCH_MODES =')+'return {updateCatalog,SOURCE_CODES,SEARCH_CODES};')({localStorage:{getItem:()=>null}});
  const sources=[{code:'SQ',platform:'tx',qualities:['auto'],capabilities:['match','resolve']},{code:'XQ',platform:'tx',qualities:['standard']}];
  catalog.updateCatalog(sources);
  assert.deepEqual(catalog.SEARCH_CODES,['XQ']);assert.deepEqual(catalog.SOURCE_CODES,['SQ','XQ']);
  const sent=[];
  const api=harness(async(url,init)=>{
    const s=JSON.parse(init.body).song;sent.push(s);
    return {ok:true,json:async()=>({data:{source:s.source,quality:'128',url:'https://cdn.test/mock'}})};
  },{...session,sources});
  for(const source of ['xhs-netease','xhs-qq','lx-tencent']){
    const track={source,id:source+':'+(source==='xhs-netease'?'123':'000123456789AB'),title:'Test',artist:'Artist'};
    await api.resolveManaged(Object.freeze(track),'auto',[]);
  }
  assert.deepEqual(sent.map(s=>[s.source,s.id,s.songmid]),[['XW','123',undefined],['XQ','000123456789AB','000123456789AB'],['SQ','000123456789AB','000123456789AB']]);
});

function playbackHarness(fetch,playUrl=async()=>{}){
  const {resolveManaged}=harness(fetch);
  const audio={dataset:{}},statuses=[];
  const play=new Function('resolveManaged','audio','statuses','playUrl',`
    const failedPlaybackUrls=new Set(),pendingPlay={},gatewayError=Error,songDuration=()=>10;
    const playbackQualityChoice=()=>'',sourceQualityPreference=()=>'',sourceRates=new Map();
    const setStatus=(...args)=>statuses.push(args),isNotAllowed=e=>e.name==='NotAllowedError';
    ${section('function qualityLabel','function sourceQualityOptions')}
    ${section('async function playManaged','let pendingPlay=null')}
    return playManaged;
  `)(resolveManaged,audio,statuses,playUrl);
  return {play,audio,statuses};
}
const channelError=(error,status=404)=>({ok:false,status,json:async()=>({error})});
const resolved=source=>({ok:true,json:async()=>({data:{source,quality:'128',url:'https://cdn.test/'+source}})});
test('timed lyrics returned by XQ and YW reach the player even if independent lyrics fail',async()=>{
  for(const source of ['XQ','YW']){
    const data={source,quality:'standard',url:'https://cdn.test/file',original:'[00:02]Fixture',translation:'[00:02]测试'};
    const {play}=playbackHarness(async()=>({ok:true,json:async()=>({data})}));
    assert.deepEqual((await play(song,source,()=>true)).inlineLyrics,{original:data.original,translation:data.translation});
  }
});
test('preferred channels hand the original track to AUTO once on matching and provider failures',async()=>{
  for(const [code,error,status] of [['XQ','NO_MATCH',404],['MC','DURATION_UNKNOWN',404],['YW','BLOCKED',502],
    ['YQ','VERSION_MISMATCH',404],['B','TIMEOUT',504],['A','PREVIEW',404],['A','BLOCKED',502],['TX','NO_URL',404],
    ['NEW','COOLDOWN',429],['A','UPSTREAM_BUSY',503]]){
    const calls=[];
    const {play,audio,statuses}=playbackHarness(async(_,init)=>{
      calls.push(JSON.parse(init.body));
      return calls.length===1?channelError(error,status):resolved('XW');
    });
    await play(song,code,()=>true);
    assert.deepEqual(calls.map(x=>[x.source,x.exclude]),[[code,[]],['AUTO',[code]]]);
    assert.deepEqual(calls[1].song,calls[0].song);
    assert.equal(calls[1].song.source,'A');
    assert.equal(audio.dataset.seleneChannel,'XW · 128 kbps');
    assert.equal(audio.dataset.seleneFallback,'yes');
    assert.ok(statuses.some(([msg,visible])=>visible&&msg.includes(code)&&msg.includes('同一版本')));
  }
});
test('after a decoder error AUTO excludes both the unavailable preference and failed CDN channel',async()=>{
  const calls=[];
  const {play}=playbackHarness(async(_,init)=>{
    calls.push(JSON.parse(init.body));
    return calls.length===1?channelError('NO_MATCH'):resolved(calls.length===2?'A':'B');
  },async url=>{if(url.endsWith('/A'))throw {media:{code:3}};});
  await play(song,'XQ',()=>true);
  assert.deepEqual(calls.map(x=>x.exclude),[[],['XQ'],['XQ','A']]);
});
test('media failure can switch directly from a preferred channel, never on pause or autoplay denial',async()=>{
  for(const problem of [{media:{code:2}},{name:'NotAllowedError'},{name:'AbortError'},{pausedAtStart:true}]){
    const calls=[];
    const {play}=playbackHarness(async(_,init)=>{
      calls.push(JSON.parse(init.body));return resolved(calls.length===1?'B':'A');
    },async()=>{if(calls.length===1)throw problem;});
    if(problem.media){
      await play(song,'B',()=>true);
      assert.deepEqual(calls.map(x=>x.exclude),[[],['B']]);
    }else{
      await assert.rejects(play(song,'B',()=>true),e=>e===problem);
      assert.equal(calls.length,1);
    }
  }
});
test('strict selection, session errors, gateway rate limits and obsolete requests never switch channels',async()=>{
  for(const [error,status,strict] of [['NO_MATCH',404,true],['RATE_LIMIT',429],['CANCELED',499],['FORBIDDEN',403],['UPSTREAM_ERROR',401],['BUSY',503]]){
    let calls=0;
    const {play}=playbackHarness(async()=>{calls++;return channelError(error,status);});
    await assert.rejects(play(song,'XQ',()=>true,!strict));
    assert.equal(calls,1);
  }
  let active=true,calls=0;
  const {play}=playbackHarness(async()=>{calls++;active=false;return channelError('NO_MATCH');});
  assert.equal(await play(song,'XQ',()=>active),null);
  assert.equal(calls,1);
});

test('automatic quality follows available tiers, with per-channel and per-track overrides',async()=>{
  const seen=[];
  const api=harness(async(url,init)=>{
    seen.push(JSON.parse(init.body).qualities);
    return {ok:true,json:async()=>({data:{source:'B',quality:'high',url:'https://cdn.test/clip'}})};
  });
  api.sourceRates.set('A',['standard','lossless','high']);
  api.sourceRates.set('B',['highest','medium','hi_res']);
  await api.resolveManaged(song,'auto',[]);
  assert.deepEqual(seen.pop(),{A:'lossless',B:'hi_res'});
  api.settings.sourceQualities={A:'standard',B:'medium'};
  api.playbackSources.set(song,{source:'B',quality:'best'});
  await api.resolveManaged(song,'B',[]);
  assert.deepEqual(seen.pop(),{A:'standard',B:'hi_res'});
  api.sourceRates.set('B',['320','192','128','740','999']);
  await api.resolveManaged(song,'auto',[]);
  assert.equal(seen.pop().B,'999');
});

test('an unsupported lossless format retries once on the pinned channel, respecting autoplay denial',async()=>{
  const attempts=[],audio={dataset:{}};
  const play=new Function('audio','attempts',`
    const sourceRates=new Map([['XQ',['standard','high','lossless']]]),failedPlaybackUrls=new Set(),pendingPlay=null;
    const isNotAllowed=e=>e.name==='NotAllowedError',setStatus=()=>{},songDuration=()=>10,gatewayError=Error;
    async function resolveManaged(s,source,exclude,owner,quality){
      attempts.push([source,quality]);
      return {source:'XQ',quality:quality||'lossless',url:'https://cdn.test/'+(quality||'lossless')};
    }
    async function playUrl(url){
      if(audio.denied)throw new DOMException('denied','NotAllowedError');
      if(url.endsWith('lossless'))throw Object.assign(Error('decode'),{media:{code:3}});
    }
    ${section('function qualityLabel','function sourceQualityOptions')}
    ${section('async function playManaged','let pendingPlay=null')}
    return playManaged;
  `)(audio,attempts);
  await play(song,'XQ',()=>true,false);
  assert.deepEqual(attempts,[['XQ',''],['XQ','high']]);
  assert.equal(audio.dataset.seleneChannel,'XQ · 高音质');
  audio.denied=true;
  await assert.rejects(play(song,'auto',()=>true),{name:'NotAllowedError'});
  assert.equal(attempts.length,3);
});

test('public playback shares enrollment, keeps the credential out of import and does not replace a disabled install',async()=>{
  const credential='x'.repeat(43);
  let calls=0,disabled=false;
  const api=harness(async(url,{headers,body})=>{
    if(url.endsWith('/install')){
      calls++;assert.equal(headers.Authorization,undefined);
      return {ok:true,json:async()=>({data:{id:'A'.repeat(16),credential}})};
    }
    assert.equal(headers.Authorization,url.endsWith('/resolve')?'Selene '+credential:undefined);
    assert.ok(!body.includes(credential));
    if(disabled)return {ok:false,status:403,json:async()=>({error:'INSTALL_DISABLED'})};
    if(url.endsWith('/resolve'))return resolved('A');
    return {ok:true,json:async()=>({data:[]})};
  },{base:'https://gateway.test',public:true,installationMode:'auto'});
  await Promise.all([api.gatewayRequest('resolve',{}),api.gatewayRequest('resolve',{})]);
  await api.gatewayRequest('playlist',{platform:'N',id:'123'});
  disabled=true;
  await assert.rejects(api.gatewayRequest('resolve',{}),/已停用/);
  assert.equal(calls,1);
});

test('B station results use video metadata only and ignore stale errors',async()=>{
  let finish;
  const stale=new Promise((_,reject)=>{finish=reject;});
  const ui=new Function('stale',`
    let results=[],searchRequest=0,disposed=false,connection={},search={},opened=[];
    const setStatus=()=>{},render=()=>{},bilibili={video:x=>x,openSearch:q=>opened.push(q)};
    const gatewayRequest=(op,{keyword})=>keyword==='old'?stale:keyword==='failed'?Promise.reject(Error()):Promise.resolve([{title:keyword,bvid:'BV1g1C6Y2Ef3',pic:'https://invalid.example'}]);
    ${section('async function searchVideos','function showBilibiliVideo')}
    return {searchVideos,opened,read:()=>results};
  `)(stale);
  const old=ui.searchVideos('old');
  await ui.searchVideos('new');
  finish(Error());await old;
  assert.deepEqual(ui.opened,[]);
  assert.equal(ui.read()[0].title,'new');
  assert.equal(ui.read()[0].pic,undefined);
  await ui.searchVideos('failed');
  assert.deepEqual(ui.opened,['failed']);
});

test('default-only channels route explicit quality to a listed resolver without changing saved preferences',async()=>{
  const sent=[];
  const api=new Function('sent',`
    const ROOT={localStorage:{getItem:()=>null}};
    ${section('const SOURCE_CODES=','const SEARCH_MODES =')}
    updateCatalog([{code:'XQ',platform:'tx',qualities:['standard','lossless']},{code:'XW',platform:'wy',qualities:['standard','lossless']},
      {code:'SY',platform:'wy',qualities:['auto']},{code:'CYQ',platform:'tx',qualities:['auto']},{code:'CYK',platform:'kg',qualities:['auto'],capabilities:['search']}]);
    const settings={sourceQualities:{SY:'XW:lossless',CYK:'XQ:standard',XQ:'lossless'}};
    const audio={dataset:{}},failedPlaybackUrls=new Set(),pendingPlay=null,playbackSources=new WeakMap();
    const playUrl=async()=>{},managedTrack=s=>s,setStatus=()=>{},songDuration=()=>90;
    const gatewayRequest=async(op,body)=>{sent.push(body);return {source:body.source==='AUTO'?'XQ':body.source,quality:'standard',url:'https://cdn.test/a'};};
    ${section('function playbackSourceChoice','async function managedCover')}
    ${section('function sourceQualityPreference','let pendingPlay=null')}
    ${section('function qualityLabel','function bindPlaybackSources')}
    return {playManaged,settings,playbackSources,sourceQualityOptions,fixedQualityLabel,SOURCE_CODES,SEARCH_CODES,playbackSourceChoice};
  `)(sent);
  for(const id of ['CYQ','CYK'])assert.equal(api.fixedQualityLabel(id),'');
  assert.ok(api.sourceQualityOptions('CYQ').some(([v,label])=>v==='XQ:lossless'&&label.includes('QQ')));
  assert.ok(!api.SOURCE_CODES.includes('SY')&&!api.SEARCH_CODES.includes('SY'));
  const old={source:'SY'};
  api.playbackSources.set(old,{source:'SY',allowFallback:false});
  await api.playManaged(old,api.playbackSourceChoice(old),()=>true);
  assert.equal(sent.at(-1).source,'AUTO');
  await api.playManaged({source:'CYK'},'auto',()=>true);
  assert.equal(sent.at(-1).qualities.XQ,'standard');
  assert.equal(sent.at(-1).qualities.CYK,undefined);
  assert.equal(api.settings.sourceQualities.XQ,'lossless');
  const item={source:'A'};
  api.playbackSources.set(item,{source:'CYQ',quality:'XQ:standard'});
  await api.playManaged(item,'CYQ',()=>true);
  assert.equal(sent.at(-1).source,'XQ');
  assert.equal(sent.at(-1).qualities.XQ,'standard');
});

test('cover lookups start during playback startup and share a single request',async()=>{
  const calls=[];
  const cover=new Function('gatewayRequest',`
    const connection={base:'https://gateway.test'},managedTrack=s=>s;
    const pendingPlaybackSelection=true,pendingPlay={promise:new Promise(()=>{})};
    ${section('const pendingCovers=new Map()', 'function primeAudioFromGesture')}
    return managedCover;
  `)(async op=>{calls.push(op);return {url:'https://images.test/art'};});
  const both=[cover(song,()=>true),cover({...song},()=>true)];
  assert.deepEqual(calls,['cover']);
  assert.deepEqual(await Promise.all(both),['https://images.test/art','https://images.test/art']);
});

test('only a preference with an alternative has a shorter deadline',async()=>{
  const calls=[];
  const resolve=new Function('gatewayRequest',`
    const SOURCE_CODES=['A','YQ'],sourceRates=new Map(),connection={},managedTrack=s=>s;
    ${section('async function resolveManaged','async function playManaged')}
    function channelCode(){return true;}
    return resolveManaged;
  `)(async(op,body,session,owner,limit)=>{
    calls.push(limit);
    return {source:body.source==='AUTO'?'A':body.source,url:'https://cdn.test/track',quality:'128'};
  });
  for(const [source,allow,exclude=[]] of [['A',true],['YQ',true],['XW',true],['A',false],['auto',true],['A',true,['YQ']]])
    await resolve(song,source,exclude,null,'',allow);
  assert.deepEqual(calls,[12000,16000,20000,Infinity,Infinity,Infinity]);
});

test('AUTO sends only recent playback outcomes to compatible gateways and keeps slow routes as fallback',async()=>{
  const requests=[],options=[];
  const session={base:'https://gateway.test',public:true,playbackHints:true};
  const {resolveManaged}=harness(async(_,init)=>{
    const body=JSON.parse(init.body);requests.push(body);
    return resolved(body.exclude.includes('A')?'B':'A');
  },session);
  const play=new Function('resolveManaged','playUrl',`
    const failedPlaybackUrls=new Set(),pendingPlay=null,audio={dataset:{}},songDuration=()=>0;
    const isNotAllowed=()=>false,setStatus=()=>{},gatewayError=Error;
    ${section('function qualityLabel','function sourceQualityOptions')}
    ${section('async function playManaged','let pendingPlay=null')}
    return playManaged;
  `)(resolveManaged,async(url,label,isolated,opts)=>{
    options.push(opts.quickStart);
    if(options.length===1)throw {media:{code:2}};
  });
  await play(song,'auto',()=>true);
  assert.deepEqual(options,[true,false]);
  await play(song,'auto',()=>true);
  assert.deepEqual(requests[2].playbackHints,{A:-1,B:1});
  assert.deepEqual(requests[2].exclude,[]);
  await play(song,'A',()=>true,false);
  session.playbackHints=false;
  await play(song,'auto',()=>true);
  assert.ok(requests.every((row,i)=>i===2||!row.playbackHints));
});

test('XQ and XW default to standard, honor quality overrides and keep QQ MID separate from numeric IDs',async()=>{
  const seen=[];
  const api=harness(async(_,init)=>{seen.push(JSON.parse(init.body));return resolved('XQ');},{...session,sources:[{code:'XQ',platform:'tx'}]});
  const track={...song,source:'XQ',songmid:'000123456789AB',gatewayId:'17'};
  const resolve=new Function('gatewayRequest','managedTrack',`
    const SOURCE_CODES=['XQ','XW'],sourceRates=new Map(SOURCE_CODES.map(c=>[c,['lossless','high','standard']]));
    const connection={},playbackQualityChoice=()=>'',sourceQualityPreference=c=>c==='XW'?'high':'',channelCode=()=>true;
    ${section('async function resolveManaged','async function playManaged')}
    return resolveManaged;
  `)(async(_,body)=>{seen.push(body);return {source:'XQ',quality:'standard',url:'https://cdn.test/a'}},s=>s);
  await api.resolveManaged(track,'auto',[]);
  assert.equal(seen[0].song.id,track.songmid);
  await resolve(track,'auto',[]);
  assert.deepEqual(seen[1].qualities,{XQ:'standard',XW:'high'});
});

function networkHarness(fetch,options={}){
  const connection={base:'https://fixture.test',public:true,...options};
  const root=Object.assign(new EventTarget(),{AbortController,setTimeout,clearTimeout,fetch,navigator:{onLine:true}});
  return new Function('ROOT','connection',`
    const VERSION='test',channelCode=x=>/^[A-Z]{1,4}$/.test(x),setStatus=()=>{};
    ${section('const PUBLIC_GATEWAY_ROUTES=','const publicConnection=')}
    ${section('const dataRequestControllers=','function managedTrack')}
    function refreshCatalog(){return gatewayRequest('catalog',{}).catch(()=>{});}
    return {root:ROOT,connection,routes:publicRoutes(connection),request:gatewayRequest,diagnosticText,cancelGatewayRequests,active:dataRequestControllers};
  `)(root,connection);
}
const turn=()=>new Promise(resolve=>setImmediate(resolve));
const lookup={source:'AUTO',song};
test('network recovery is bounded and abortable, credentials and payloads stay out of diagnostics',async()=>{
  let calls=0;
  const api=networkHarness(async()=>{
    if(++calls===1)throw TypeError('private');
    return Response.json({data:{source:'A',quality:'128',url:'https://cdn.test/secret'}},{headers:{'X-Request-ID':'1234567890abcdef'}});
  });
  await api.request('resolve',lookup);
  assert.equal(calls,2);assert.equal(api.active.size,0);
  assert.match(api.diagnosticText(),/重试 1 次/);assert.match(api.diagnosticText(),/1234567890abcdef/);
  assert.doesNotMatch(api.diagnosticText(),/secret|Fixture|https|private/);
  calls=0;
  api.root.fetch=async()=>{calls++;throw TypeError('private');};
  await assert.rejects(api.request('resolve',lookup),{code:'NETWORK'});assert.equal(calls,2);
  const owner={},next=api.request('resolve',lookup,undefined,owner);
  await turn();owner.cancelLookup('切歌');await assert.rejects(next,{cancelled:true});
  await turn();assert.equal(calls,3);assert.equal(api.active.size,0);
  for(const action of ['activate','install'])await assert.rejects(api.request(action,{}),{code:'NETWORK'});
  assert.equal(calls,5);
});

test('HTTP policies, proxy errors, invalid JSON and schema errors are distinct',async()=>{
  for(const [status,reason,code] of [[401,'UNAUTHORIZED'],[403,'ORIGIN_DENIED'],[404,'NOT_FOUND'],[429,'RATE_LIMIT'],
    [500,null,'HTTP_500'],[502,'UPSTREAM_ERROR'],[503,'BUSY'],[504,'TIMEOUT'],[200,null,'NON_JSON'],[200,'broken','INVALID_RESPONSE']]){
    let count=0;
    const api=networkHarness(async()=>{
      count++;
      return new Response(reason?JSON.stringify({error:reason}):'<html>private</html>',{status,headers:{'Retry-After':'60'}});
    });
    await assert.rejects(api.request('resolve',lookup),{status,code:code||reason});
    if(status===429)await assert.rejects(api.request('resolve',lookup),e=>e.retryAt>Date.now());
    assert.equal(count,1);assert.doesNotMatch(api.diagnosticText(),/private|broken/);
  }
  let calls=0;
  const api=networkHarness(async()=>++calls===1?new Response('<html/>',{status:503}):resolved('A'));
  await api.request('resolve',lookup);assert.equal(calls,2);
});

test('install sharing detaches one waiter, keeps sessions separate and never replaces rejected credentials',async()=>{
  const gate=Promise.withResolvers(),issued=[],credential='x'.repeat(43);
  let denied;
  const api=networkHarness(async(url,{signal})=>{
    if(url.endsWith('/install')){issued.push(signal);await gate.promise;return Response.json({data:{credential}});}
    return denied?channelError(denied,denied==='INSTALL_INVALID'?401:403):resolved('A');
  },{installationMode:'auto'});
  const owner={},one=api.request('resolve',lookup,undefined,owner),two=api.request('resolve',lookup);
  const other=api.request('resolve',lookup,{base:'https://other.test',public:true,installationMode:'approval'});
  owner.cancelLookup('暂停');await assert.rejects(one,{cancelled:true});
  assert.equal(issued.length,2);assert.equal(issued[0].aborted,false);
  gate.resolve();await Promise.all([two,other]);
  for(denied of ['INSTALL_INVALID','INSTALL_PENDING','INSTALL_DISABLED']){
    await assert.rejects(api.request('resolve',lookup),{code:denied});
    assert.match(api.diagnosticText(),/实例授权/);
  }
  assert.equal(issued.length,2);assert.equal(api.active.size,0);
});

test('first play before catalog enrolls only on INSTALL_REQUIRED, shared catalog and failed jobs release',async()=>{
  let installs=0,catalogs=0,old;
  const api=networkHarness(async(url,{headers,signal})=>{
    if(url.endsWith('/install')){
      if(!installs++){old=signal;return new Promise(()=>{});}
      return Response.json({data:{credential:'x'.repeat(43)}});
    }
    if(url.endsWith('/catalog')){catalogs++;return Response.json({sources:[]});}
    return headers.Authorization?resolved('A'):channelError('INSTALL_REQUIRED',401);
  });
  api.root.setTimeout=(fn,ms)=>setTimeout(fn,ms===10000?15:ms);
  await assert.rejects(api.request('resolve',lookup),{code:'TIMEOUT'});
  assert.equal(old.aborted,true);assert.equal(api.active.size,0);
  await api.request('resolve',lookup);assert.equal(installs,2);
  await Promise.all([api.request('catalog',{}),api.request('catalog',{})]);assert.equal(catalogs,1);
  assert.equal(api.active.size,0);
});

test('offline reconnect serves only active work, unload and a short deadline leave no retries',async()=>{
  let count=0;
  const api=networkHarness(async()=>{count++;return resolved('A');});
  api.root.navigator.onLine=false;
  const owner={},first=api.request('resolve',lookup,undefined,owner);
  owner.cancelLookup('暂停');await assert.rejects(first,{cancelled:true});
  const next=api.request('resolve',lookup);
  api.root.navigator.onLine=true;api.root.dispatchEvent(new Event('online'));await next;
  assert.equal(count,1);
  api.root.fetch=async()=>{count++;throw TypeError();};
  await assert.rejects(api.request('resolve',lookup,undefined,null,200),{code:'NETWORK'});
  assert.equal(count,2);
  const last=api.request('resolve',lookup);await turn();api.cancelGatewayRequests('卸载');
  await assert.rejects(last,{cancelled:true,reason:'卸载'});assert.equal(api.active.size,0);
  assert.equal(count,3);
});

test('an interrupted INSTALL_REQUIRED enrollment cannot be retried as a read',async()=>{
  const seen=[];
  const api=networkHarness(async url=>{
    seen.push(url.split('/').pop());
    if(url.endsWith('/install'))throw TypeError('offline');
    return channelError('INSTALL_REQUIRED',401);
  });
  await assert.rejects(api.request('resolve',lookup),{code:'NETWORK'});
  assert.deepEqual(seen,['resolve','install']);assert.equal(api.active.size,0);
});

test('independent install and resolve clocks still honor the end-to-end deadline',async()=>{
  const api=networkHarness(async url=>{
    if(url.endsWith('/install')){
      await new Promise(done=>setTimeout(done,70));
      return Response.json({data:{credential:'y'.repeat(43)}});
    }
    return resolved('A');
  },{installationMode:'optional'});
  assert.equal((await api.request('resolve',lookup,undefined,{},40)).source,'A');
  const saved={deadline:Date.now()+30};
  api.root.fetch=()=>new Promise(()=>{});
  await assert.rejects(api.request('resolve',lookup,undefined,saved),{code:'TIMEOUT'});
  assert.equal(api.active.size,0);
});

const direct='https://music.seleneverse.cn',backup='https://music-cdn.seleneverse.cn';
const catalog=()=>Response.json({sources:[{code:'XQ',qualities:['standard']}],installationMode:'auto'});
function publicApi(fetch,options={}){
  const calls=[],storage=new Map();
  const api=networkHarness((url,init)=>{
    const u=new URL(url),op=u.pathname.split('/').pop();
    calls.push([u.origin,op]);
    return fetch(u.origin,op,init);
  },{base:direct,...options});
  api.root.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  return {...api,calls,storage};
}
function clock(t,api){
  t.mock.timers.enable({apis:['Date','setTimeout'],now:1700000000000});
  api.root.setTimeout=setTimeout;api.root.clearTimeout=clearTimeout;
  return async ms=>{await turn();t.mock.timers.tick(ms);await turn();};
}
test('healthy built-in requests start synchronously, retain the slow source budget and never probe',async t=>{
  const pending=Promise.withResolvers();
  const api=publicApi((_,op)=>op==='catalog'?catalog():pending.promise,{sources:[{code:'YQ',budget:{resolve:80000}}]});
  const tick=clock(t,api);
  await api.request('catalog',{});
  const play=api.request('resolve',{source:'YQ'});
  assert.deepEqual(api.calls,[[direct,'catalog'],[direct,'resolve']]);
  await tick(65000);pending.resolve(resolved('YQ'));await play;
  assert.equal(api.calls.length,2);
  assert.match(api.diagnosticText(),/备用 未检测/);
});
test('cold catalog and pending reads migrate in the same budget, abort old transports and preserve XQ',async t=>{
  const signals=[],bodies=[],credential='k'.repeat(43);
  const api=publicApi((host,op,init)=>{
    if(op==='resolve')bodies.push([init.body,init.headers.Authorization,init.redirect]);
    if(host===direct){signals.push(init.signal);return new Promise(()=>{});}
    return op==='catalog'?catalog():op==='resolve'?resolved('XQ'):Response.json({data:op==='match'?{}:[]});
  },{installationMode:'auto'});
  api.storage.set('selene-install-v1:'+direct,JSON.stringify({credential}));
  const tick=clock(t,api),body={source:'XQ',song,qualities:{XQ:'standard'}};
  const tasks=[api.request('catalog',{}),api.request('catalog',{}),api.request('search',{}),api.request('resolve',body)];
  await tick(3999);assert.equal(api.calls.length,3);assert.ok(signals.every(s=>!s.aborted));
  await tick(1);assert.ok(signals.every(s=>s.aborted));
  await tick(400);
  assert.equal((await Promise.all(tasks))[3].source,'XQ');
  assert.equal(api.routes.changes,1);assert.equal(api.calls.length,6);
  assert.deepEqual(bodies,Array(2).fill([JSON.stringify(body),'Selene '+credential,'error']));
  assert.equal(api.connection.base,direct);assert.equal(api.storage.has('selene-install-v1:'+backup),false);
  for(const op of ['search','match','playlist','videos','charts'])await api.request(op,{});
  assert.ok(api.calls.slice(3).every(([host])=>host===backup));
  assert.match(api.diagnosticText(),/直连 4000 ms ROUTE_CHANGED → 备用/);
  assert.doesNotMatch(api.diagnosticText(),/https|Fixture|kkkk|private/);
  assert.equal(api.routes.waiting.size+api.active.size,0);
});
test('proxy failure triggers one alternate attempt, never for policy, provider, auxiliary or write errors',async t=>{
  const api=publicApi((host,op)=>host===direct?new Response('<html>private</html>',{status:503}):catalog());
  const tick=clock(t,api);
  const request=api.request('catalog',{});await tick(400);await request;
  assert.deepEqual(api.calls,[[direct,'catalog'],[backup,'catalog']]);
  for(const [op,status,code] of [['resolve',401,'INSTALL_INVALID'],['resolve',403,'INSTALL_DISABLED'],['resolve',403,'INSTALL_PENDING'],
    ['search',429,'RATE_LIMIT'],['resolve',502,'UPSTREAM_ERROR'],['resolve',503,'BUSY'],['resolve',504,'TIMEOUT'],['resolve',502,'QUOTA_EXHAUSTED'],
    ['lyrics',0],['cover',0],['install',0],['activate',0]]){
    const other=publicApi(()=>{if(!status)throw TypeError('secret');return channelError(code,status);});
    await assert.rejects(other.request(op,{}));
    assert.equal(other.calls.length,1);assert.equal(other.routes.current,'direct');
    assert.equal(other.routes.changes,0);
  }
});
test('offline, explicit cancellation, retry cancellation and stale failures cannot move the active route',async t=>{
  const late=Promise.withResolvers();
  const api=publicApi((host,op)=>{if(op==='search')return host===direct?late.promise:Response.json({data:[]});if(host===direct)throw TypeError();return catalog();});
  const tick=clock(t,api);
  api.root.navigator.onLine=false;
  const offline=api.request('catalog',{});api.cancelGatewayRequests('卸载');
  await assert.rejects(offline,{cancelled:true});assert.equal(api.routes.direct.failed,undefined);
  api.root.navigator.onLine=true;
  const owner={},read=api.request('resolve',lookup,undefined,owner);
  await turn();owner.cancelLookup('暂停');await assert.rejects(read,{cancelled:true});
  await tick(12000);assert.equal(api.calls.length,1);
  const old=api.request('search',{}),next=api.request('catalog',{});
  await tick(400);await next;late.reject(TypeError('late'));
  await tick(400);await old;
  assert.equal(api.routes.current,'backup');assert.equal(api.routes.changes,1);
  assert.equal(api.active.size+api.routes.waiting.size,0);
});
test('both unreachable stop at the single original deadline, with sanitized diagnostics',async t=>{
  const api=publicApi(()=>new Promise(()=>{}));
  const tick=clock(t,api);
  const done=assert.rejects(api.request('catalog',{}),{code:'TIMEOUT'});
  await tick(4000);await tick(400);await tick(5600);await done;
  assert.deepEqual(api.calls,[[direct,'catalog'],[backup,'catalog']]);
  assert.match(api.diagnosticText(),/10000 ms · 重试 1 次/);
  assert.match(api.diagnosticText(),/备用 \d+ ms TIMEOUT/);
  assert.equal(api.active.size,0);
});
test('shared visible recovery cools down 5, 10 and 15 minutes, ignores stale backup results',async t=>{
  let offline=true,slow;
  const api=publicApi((host,op)=>{
    if(host===direct&&offline)throw TypeError();
    if(host===backup&&op==='resolve')return slow.promise;
    return op==='catalog'?catalog():Response.json({data:[]});
  });
  const tick=clock(t,api);
  const first=api.request('catalog',{});await tick(400);await first;
  for(const wait of [5,10,15]){
    await tick(wait*60000);
    api.root.document={hidden:true};const before=api.calls.length;
    await api.request('search',{});assert.equal(api.calls.length,before+1);
    api.root.document.hidden=false;
    await Promise.all([api.request('search',{}),api.request('search',{})]);await tick(400);
    assert.equal(api.calls.slice(before).filter(([host])=>host===direct).length,1);
    assert.equal(api.routes.current,'backup');
  }
  slow=Promise.withResolvers();const inFlight=api.request('resolve',lookup);
  offline=false;api.routes.until=Date.now();api.routes.checkAfter=0;
  await api.request('catalog',{});assert.equal(api.routes.current,'direct');
  slow.resolve(resolved('A'));await inFlight;await api.request('search',{});
  assert.equal(api.calls.at(-1)[0],direct);assert.equal(api.routes.changes,2);
});
test('public route failure never replays install and personal credentials cannot target the backup',async t=>{
  const key='x'.repeat(43);
  const api=publicApi((host,op)=>{
    if(host===direct)throw TypeError();
    return op==='catalog'?catalog():op==='install'?Response.json({data:{credential:key}}):resolved('A');
  },{installationMode:'auto'});
  const tick=clock(t,api),first=api.request('catalog',{});
  await tick(400);await first;
  await Promise.all([api.request('resolve',lookup),api.request('resolve',lookup)]);
  assert.equal(api.calls.filter(([,op])=>op==='install').length,1);
  assert.equal(JSON.parse(api.storage.get('selene-install-v1:'+direct)).credential,key);
  await assert.rejects(api.request('search',{},{base:backup,credential:key}),{code:'INVALID_GATEWAY'});
  assert.ok(api.calls.every(([host],i)=>!i||host===backup));
  api.root.fetch=()=>{throw TypeError('offline');};
  const count=api.routes.changes;
  await assert.rejects(api.request('install',{}),{code:'NETWORK'});
  assert.equal(api.routes.changes,count);
});
test('backup can return early to direct and manual pinning never changes host',async t=>{
  let failed=direct;
  const api=publicApi(host=>{if(host===failed)throw TypeError();return catalog();});
  const tick=clock(t,api);
  const first=api.request('catalog',{});await tick(400);await first;
  failed=backup;
  const second=api.request('catalog',{});await tick(400);await second;
  assert.equal(api.routes.current,'direct');
  api.routes.mode='backup';
  const pinned=assert.rejects(api.request('catalog',{}),{code:'NETWORK'});await tick(400);await pinned;
  assert.deepEqual(api.calls.slice(-2),[[backup,'catalog'],[backup,'catalog']]);
});

test('a concurrent Retry-After also blocks an already scheduled failover',async t=>{
  const denied=Promise.withResolvers();
  let count=0;
  const api=publicApi(()=>{if(++count===1)return denied.promise;throw TypeError();});
  const tick=clock(t,api);
  const first=assert.rejects(api.request('search',{}),{code:'RATE_LIMIT'});
  const second=assert.rejects(api.request('search',{}),{code:'RATE_LIMIT'});
  await turn();
  denied.resolve(Response.json({error:'RATE_LIMIT'},{status:429,headers:{'Retry-After':'60'}}));
  await tick(400);await Promise.all([first,second]);
  assert.deepEqual(api.calls,[[direct,'search'],[direct,'search']]);
});
test('stalled catalog body can fail over but an in-flight install is never duplicated',async t=>{
  const api=publicApi((host,op)=>{
    if(op==='install')throw TypeError('private');
    return host===direct?{ok:true,status:200,json:()=>new Promise(()=>{})}:catalog();
  },{installationMode:'auto'});
  const tick=clock(t,api),directory=api.request('catalog',{});
  await tick(4000);await tick(400);await directory;
  await assert.rejects(api.request('resolve',lookup),{code:'NETWORK'});
  assert.deepEqual(api.calls,[[direct,'catalog'],[backup,'catalog'],[backup,'install']]);
  assert.match(api.diagnosticText(),/线路尝试 备用 0 ms NETWORK/);
  assert.equal(api.active.size,0);
});
test('an unreachable second transport never blacklists the preferred channel',async t=>{
  const api=publicApi(host=>{if(host===direct)throw TypeError();return new Promise(()=>{});});
  const tick=clock(t,api);
  const done=assert.rejects(api.request('resolve',{source:'XQ'},undefined,{},12000),
    e=>e.code==='TIMEOUT'&&!e.channelFailure);
  await tick(400);await tick(11600);await done;
  assert.equal(api.calls.length,2);
});
test('cancelled lookups never migrate and stale responses cannot change routing',async t=>{
  const late=Promise.withResolvers();
  const api=publicApi((host,op)=>{
    if(op==='search')return late.promise;
    if(host===direct)throw TypeError();
    return catalog();
  });
  const tick=clock(t,api),owner={},old=api.request('search',{},undefined,owner);
  owner.cancelLookup('切歌');await assert.rejects(old,{cancelled:true});
  assert.equal(api.routes.direct.failed,undefined);
  const next=api.request('catalog',{});await tick(400);await next;
  late.resolve(Response.json({data:[]}));await turn();
  assert.equal(api.routes.current,'backup');
  assert.equal(api.routes.changes,1);assert.equal(api.calls.length,3);
  assert.equal(api.active.size+api.routes.waiting.size,0);
});
