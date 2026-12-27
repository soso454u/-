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
