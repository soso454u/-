import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);}
function harness(playlists=[],rows=[{id:'8',title:'Song',artist:'Artist'}]){
  const requests=[],settings={playlists};
  const api=new Function('settings','requests','rows',`
    const disposed=false,PLAYLIST_SOURCE_LABELS={netease:'N',tencent:'Q',kugou:'K'},PLAYLIST_IMPORT_LIMIT=1000;
    const gatewayRequest=async(op,b)=>{requests.push(b);return rows;};
    const context=()=>null,setStatus=()=>{},toast=()=>{},save=()=>{},showPlaylists=()=>{},console={warn(){}};
    const getSongTitle=s=>s.name||s.title||'',getSongArtist=s=>s.artist,getSongAlbum=()=>'',songDuration=()=>0,getResponseUrl=()=>'',strip=s=>({...s}),offlineKey=s=>s.title+'::'+s.artist,lyricVersion=()=>'';
    ${section('  function songArtworkKey','  function reuseLibraryCovers')}
    ${section('  function playlistInputUrl','  let activeCompanionWorldText=')}
    ${section('  function renamePlaylist','  function queuePlaylistSongs')}
    return {importPlaylist,renamePlaylist,qqPlaylistTitle,neteasePlaylistTitle,neteasePlaylistTitleFromShare};
  `)(settings,requests,rows);
  return {...api,settings,requests};
}

test('playlist refresh retains a custom name and sends only the ID and platform',async()=>{
  const list={id:'local',name:'My list',importSource:'netease',importSourceId:'123',songs:[]};
  const api=harness([list]);await api.importPlaylist('https://music.163.com/playlist?id=123');
  assert.deepEqual(api.requests,[{platform:'N',id:'123'}]);
  assert.equal(list.name,'My list');assert.equal(list.songs.length,1);
  list.songs[0].cover='https://cover.test/8.jpg';
  await api.importPlaylist('https://music.163.com/playlist?id=123');
  assert.equal(list.songs[0].cover,'https://cover.test/8.jpg');
});

test('quoted share names avoid metadata requests, strip platform suffixes and preserve custom names',async()=>{
  const api=harness();
  await api.importPlaylist('分享歌单「夜里的月亮」 https://music.163.com/playlist?id=123');
  assert.equal(api.settings.playlists[0].name,'夜里的月亮');assert.equal(api.requests.length,1);
  assert.equal(api.neteasePlaylistTitle('月光 - 歌单 - 网易云音乐'),'月光');
  assert.equal(api.qqPlaylistTitle('月光 - QQ音乐'),'月光');
  await api.importPlaylist('分享歌单「平台新名称」 https://music.163.com/playlist?id=123');
  assert.equal(api.settings.playlists[0].name,'夜里的月亮');
});

test('malformed responses never empty a previously imported playlist',async()=>{
  const list={name:'Saved',importSource:'tencent',importSourceId:'123',songs:[{title:'Keep'}]};
  const api=harness([list],[null,{}]);
  await api.importPlaylist('https://y.qq.com/n/ryqq/playlist/123');
  assert.deepEqual(api.requests,[{platform:'Q',id:'123'}]);
  assert.deepEqual(list.songs,[{title:'Keep'}]);
});
test('Kugou collection ID is retained without sending the share URL',async()=>{
  const api=harness();
  await api.importPlaylist('https://activity.kugou.com/share/?global_collection_id=gcid_123');
  assert.deepEqual(api.requests,[{platform:'K',id:'gcid_123'}]);
  assert.equal(api.settings.playlists[0].songs.length,1);
});
