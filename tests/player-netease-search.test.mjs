import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const code=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(a,b){const start=code.indexOf(a),end=code.indexOf(b,start);assert.ok(start>=0&&end>start);return code.slice(start,end);}
const backupSong={title:'晴天',author:'周杰伦',url:'https://backup.test/api?server=netease&type=url&id=186016',pic:'https://cover.test/1.jpg'};
function player({primary=async()=>[],backup=async()=>[backupSong],selected='netease'}={}){
  const calls=[],rendered=[],statuses=[];
  const api=new Function('primary','backup','calls','rendered','statuses','selected',`
    const GD_SOURCES=['netease','joox'],GD_SOURCE_LABELS={netease:'网易云'},METING_METADATA_APIS=['https://first.test/api','https://backup.test/api'],METING_COVER_APIS=METING_METADATA_APIS;
    const settings={searchSource:selected},ROOT={setTimeout(){}},DOC={querySelector:()=>null},ID='test';
    let disposed=false,searchRequest=0,results=[];
    const gdJson=async params=>{calls.push(['gd',params.source]);return primary(params);};
    const requestLxJson=async url=>{calls.push(['backup',url.hostname]);return {response:{ok:true},data:await backup(url)};};
    const render=rows=>rendered.push(rows),setStatus=message=>statuses.push(message),toast=()=>{},play=async()=>{},hydrateResultCovers=()=>{};
    ${section('function normalizeSongText','// Share upstream cooldown')}
    ${section('function getResponseUrl','function sourceBitrates')}
    ${section('const LX_SOURCES=','const S01S_URL_API')}
    ${section('function metingSearchUrl','async function coverSearch')}
    ${section('function gdSong','async function searchOtherMusic')}
    return {search,cancel(){++searchRequest;},getResults:()=>results};
  `)(primary,backup,calls,rendered,statuses,selected);
  return {...api,calls,rendered,statuses};
}

test('manual Netease search keeps primary results without sending backup requests',async()=>{
  const api=player({primary:async()=>[{id:1,name:'晴天',artist:'周杰伦'}]});
  await api.search('周杰伦');assert.equal(api.getResults()[0].mediaId,'1');assert.deepEqual(api.calls,[['gd','netease']]);
});

test('empty manual Netease search automatically tries both independent services',async()=>{
  const api=player({backup:async url=>url.hostname==='first.test'?[]:[backupSong]});
  await api.search('周杰伦');assert.equal(api.getResults()[0].mediaId,'186016');assert.equal(api.getResults()[0].source,'netease');
  assert.deepEqual(api.calls,[['gd','netease'],['backup','first.test'],['backup','backup.test']]);
});

test('GD network failure automatically recovers through independent Netease search',async()=>{
  const api=player({primary:async()=>{throw TypeError('Failed to fetch');}});
  await api.search('周杰伦');assert.equal(api.getResults().length,1);assert.ok(api.statuses.at(-1).includes('1 个'));
});

test('GD timeout and rate limiting do not block independent metadata search',async()=>{
  for(const error of [Error('GD 请求超时'),Object.assign(Error('GD 限流'),{retryAt:Date.now()+30000})]){
    const api=player({primary:async()=>{throw error;}});await api.search('周杰伦');assert.equal(api.getResults().length,1);
  }
});

test('a broken first backup automatically falls through to the second service',async()=>{
  const api=player({backup:async url=>{if(url.hostname==='first.test')throw TypeError('network');return [backupSong];}});
  await api.search('周杰伦');assert.equal(api.getResults()[0].mediaId,'186016');assert.equal(api.calls.length,3);
});

test('automatic source selection proceeds to JOOX after all Netease searches are empty',async()=>{
  const api=player({selected:'auto',primary:async p=>p.source==='joox'?[{id:'joox-1',name:'晴天',artist:'周杰伦'}]:[],backup:async()=>[]});
  await api.search('晴天');assert.equal(api.getResults()[0].source,'joox');
  assert.deepEqual(api.calls,[['gd','netease'],['backup','first.test'],['backup','backup.test'],['gd','joox']]);
});

test('cancelled primary search never starts a backup request',async()=>{
  let resolve;const api=player({primary:()=>new Promise(r=>resolve=r)});
  const pending=api.search('周杰伦');api.cancel();resolve([]);await pending;
  assert.deepEqual(api.calls,[['gd','netease']]);assert.equal(api.rendered.length,0);
});

test('obsolete backup results cannot replace the current search',async()=>{
  let resolve;const api=player({backup:()=>new Promise(r=>resolve=r)});
  const pending=api.search('周杰伦');for(let tick=0;tick<12&&!resolve;tick++)await Promise.resolve();
  assert.ok(resolve);api.cancel();resolve([backupSong]);await pending;assert.equal(api.rendered.length,0);
});
