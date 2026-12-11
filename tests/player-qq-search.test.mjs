import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
const sample=JSON.parse(readFileSync(new URL('./fixtures/qq-smartbox-artist.json',import.meta.url),'utf8'));
function section(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);}
function search({response=sample,providers=()=>[],mode='ok'}={}){
  const activeScripts=new Set(),requests=[],controllers=new Set();let active=true;
  const root={AbortController,setTimeout,clearTimeout};
  const doc={createElement(){return {remove(){activeScripts.delete(this);}};},head:{appendChild(script){
    activeScripts.add(script);requests.push(new URL(script.src));
    if(mode==='pending')return;
    queueMicrotask(()=>{if(mode==='error')script.onerror();else root[requests.at(-1).searchParams.get('jsonpCallback')]?.(response);});
  }}};
  return {...new Function('ROOT','DOC','dataRequestControllers','providers','isActive',`
    const METING_METADATA_APIS=['https://primary.test/api','https://backup.test/api'],METING_COVER_APIS=METING_METADATA_APIS,GD_SOURCE_LABELS={tencent:'QQ'};
    const requestLxJson=async url=>({response:{ok:true},data:await providers(url)});
    const getResponseUrl=()=>'';
    ${section('function normalizeSongText','// Share upstream cooldown')}
    ${section('const LX_SOURCES=','const S01S_URL_API')}
    ${section('function metingSearchUrl','async function coverSearch')}
    return {search:word=>searchMetingSource('tencent',word,{isActive})};
  `)(root,doc,controllers,providers,()=>active),requests,activeScripts,root,controllers,cancel(){active=false;for(const c of controllers)c.abort();}};
}

test('empty QQ providers fall back to official suggestions using a captured artist-search response',async()=>{
  const api=search();const rows=await api.search('周杰伦');
  assert.equal(rows.length,4);assert.ok(rows.every(row=>row.artist==='周杰伦'&&row.qqMid===row.mediaId));
  assert.equal(api.requests[0].hostname,'c.y.qq.com');assert.equal(api.requests[0].searchParams.get('key'),'周杰伦');
  assert.equal(api.activeScripts.size,0);assert.equal(api.controllers.size,0);
  assert.ok(!Object.keys(api.root).some(key=>key.startsWith('__seleneQqSuggest_')));
});

test('a working primary search does not load the official fallback',async()=>{
  const api=search({providers:()=>[{name:'七里香',singer:'周杰伦',mid:'004Z8Ihr0JIu5s'}]});
  assert.equal((await api.search('七里香'))[0].mediaId,'004Z8Ihr0JIu5s');assert.equal(api.requests.length,0);
});

test('a primary-service failure can still recover through official suggestions',async()=>{
  const api=search({providers:()=>{throw TypeError('Failed to fetch');}});
  assert.equal((await api.search('周杰伦')).length,4);
});

test('cancelling a pending official search removes its script and callback',async()=>{
  const api=search({mode:'pending'});const pending=api.search('周杰伦');
  for(let tick=0;tick<12&&!api.requests.length;tick++)await Promise.resolve();
  assert.equal(api.requests.length,1);api.cancel();
  await assert.rejects(pending,{name:'AbortError'});
  assert.equal(api.controllers.size,0);assert.equal(api.activeScripts.size,0);
});

test('official search failure is reported rather than rendered as an empty library',async()=>{
  const api=search({mode:'error'});
  await assert.rejects(api.search('周杰伦'),/备用搜索失败/);assert.equal(api.activeScripts.size,0);
});

test('QQ MID can come from a trusted lyrics link when audio is already a CDN URL',async()=>{
  const api=search({providers:()=>[
    {title:'七里香',author:'周杰伦',url:'https://cdn.test/audio.mp3',lrc:'https://backup.test/api?server=tencent&type=lrc&id=004Z8Ihr0JIu5s'},
    {title:'错误候选',author:'其他歌手',url:'https://cdn.test/other.mp3',lrc:'https://unknown.test/api?server=tencent&type=lrc&id=002FsceO4WxKyF'},
  ]});
  const rows=await api.search('七里香');assert.equal(rows.length,1);assert.equal(rows[0].mediaId,'004Z8Ihr0JIu5s');
});
