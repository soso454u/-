import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `missing section: ${start}`);
  return source.slice(a, b);
}

test('all 15 skins remain grouped with albumglass first and green last', () => {
  const block = section('  function bindFloatingSkinMenu(el){', '  function seleneMiniArt(){');
  const keys = [...block.matchAll(/\['([a-z]+)','[^']+','[^']+'\]/g)].map(m => m[1]);
  assert.equal(keys.length, 15);
  assert.equal(keys[0], 'albumglass');
  assert.equal(keys[keys.length - 1], 'green');
  assert.equal(new Set(keys).size, 15);
  for (const expected of ['albumglass', 'orbit', 'moonlight', 'magazine', 'velvet', 'musicbox', 'mint', 'winter', 'film', 'white', 'black', 'cream', 'blue', 'red', 'green']) {
    assert.ok(keys.includes(expected), `missing skin: ${expected}`);
  }
  assert.match(block, /玻璃与黑胶/);
  assert.match(block, /手账与主题/);
  assert.match(block, /纯色彩玻/);
});

test('earphone share cards render safely inside companion bubbles and convert to natural history text', () => {
  const messageStart = source.indexOf('  function companionMessageItems(');
  const coverHelper = section('  function safeCompanionCoverUrl(', '  function buildCompanionShareText(');
  const messageEnd = source.indexOf('  function renderCompanionDialog()', messageStart);
  const chatStart = source.indexOf('  function companionChatOutputRule('), chatEnd = source.indexOf('  function normalizeCompanionReply(', chatStart);
  const chatMessageText = new Function('cleanCompanionText', `${source.slice(chatStart, chatEnd)};return companionChatMessageText;`)(text => text);
  const { render } = new Function('esc', 'cleanCompanionText', 'companionAssistantParts', 'companionChatMessageText', `${coverHelper}${source.slice(messageStart, messageEnd)};return {render:companionConversationMarkup};`)(esc, text => text, () => [], chatMessageText);

  const share = '[耳机分享｜<晴天>｜周杰伦｜刮风这天我试过握着你手｜javascript:alert(1)]';
  const html = render([{ role: 'user', content: share, time: 1000000 }], {});
  assert.ok(html.includes('companion-share-card'));
  assert.ok(html.includes('音乐分享'));
  assert.ok(html.includes('&lt;晴天&gt;'));
  assert.ok(!html.includes('javascript:alert(1)'));

  const historyFn = section('  function companionHistoryText(', '  function companionBookNamesFrom(');
  const historyText = new Function('companionCharacter', 'companionMessages', 'companionChatMessageText', `${historyFn};return companionHistoryText;`)(
    () => ({ name: '迟川', isGroup: false, ctx: { name1: '我' } }),
    () => [{ role: 'user', content: '[耳机分享｜蓝色月台｜听澜｜潮声刚好落在这一拍｜https://example.com/a.jpg]' }],
    text => text,
  )();
  assert.equal(historyText, '我：[分享了《蓝色月台》 — 听澜，刚好唱到：“潮声刚好落在这一拍”]');
});

test('queue insertPlayNext deduplicates upcoming tracks and moveQueueTrack preserves queueIndex', () => {
  const code = section('  // ===== 播放队列「下一首播放（插队）」与排序 =====', '  // ===== 角色专属歌单绑定 =====');
  const queue = [
    { id: '1', title: 'A', artist: 'X' },
    { id: '2', title: 'B', artist: 'Y' },
    { id: '3', title: 'C', artist: 'Z' },
  ];
  const api = new Function('queue', 'offlineKey', 'strip', 'count', 'playListEntry', 'setStatus', 'toast', 'DOC', 'ID', 'render', `
    let queueIndex = 0, queueDragCleanup = null;
    ${code}
    return {
      insertPlayNext,
      moveQueueTrack,
      get queueIndex() { return queueIndex; },
      set queueIndex(v) { queueIndex = v; },
    };
  `)(queue, s => `${s.title}::${s.artist}`, s => ({ ...s }), () => {}, () => {}, () => {}, () => {}, { querySelector: () => null }, 'p', () => {});

  api.insertPlayNext({ id: '3', title: 'C', artist: 'Z' });
  assert.deepEqual(queue.map(s => s.title), ['A', 'C', 'B']);
  assert.equal(api.queueIndex, 0);

  api.moveQueueTrack(0, 2);
  assert.deepEqual(queue.map(s => s.title), ['C', 'B', 'A']);
  assert.equal(api.queueIndex, 2);
});

test('backup export strips API keys and merge restore preserves existing credentials', () => {
  const code = section('  // ===== 一键备份导出与导入恢复（自动剥离 API Key）=====', '  // ===== 听后票根离线 Canvas 2x 高清 PNG 导出 =====');
  const settings = {
    skin: 'albumglass',
    companionApiKey: 'sk-secret-do-not-export',
    companionApiUrl: 'https://private.example/v1',
    companionModel: 'my-model',
    favorites: [{ id: '1', title: '旧歌', artist: 'A' }],
    playlists: [{ id: 'pl-1', name: '夜晚', songs: [{ id: '1', title: '旧歌', artist: 'A' }] }],
    characterPlaylists: { 'character:alice': { playlistId: 'pl-1', playlistName: '夜晚', characterName: 'Alice' } },
    companionRosters: {},
    companionSharedSongs: {},
    companionMemories: {},
    companionTickets: {},
    companionListeningStats: {},
    companionConversations: {},
  };
  const api = new Function('settings', 'strip', 'offlineKey', 'playbackRecord', 'RECENT_PLAY_LIMIT', 'VERSION', 'ROOT', 'DOC', 'ID', 'toast', 'save', 'writePlaybackRecord', 'applySkin', 'applyCustomScales', 'showPlaylists', 'updateCurrentFavorite', 'openSeleneModal', `
    ${code}
    return { buildSeleneBackupPayload, mergeSeleneBackupPayload };
  `)(settings, s => ({ ...s }), s => `${s.title}::${s.artist}`, { recent: [] }, 100, '2.10.167', {}, {}, 'p', () => {}, () => {}, () => {}, () => {}, () => {}, () => {}, () => {}, async () => null);

  const exported = api.buildSeleneBackupPayload();
  const serialized = JSON.stringify(exported);
  assert.equal(exported.format, 'selene-music-backup');
  assert.ok(!serialized.includes('sk-secret-do-not-export'));
  assert.ok(!serialized.includes('private.example'));

  api.mergeSeleneBackupPayload({
    format: 'selene-music-backup',
    version: 1,
    data: {
      favorites: [{ id: '1', title: '旧歌', artist: 'A' }, { id: '2', title: '新歌', artist: 'B' }],
      playlists: [{ id: 'pl-1', name: '夜晚', songs: [{ id: '2', title: '新歌', artist: 'B' }] }],
      preferences: { skin: 'orbit', companionApiKey: 'evil-override', favorites: [], companionModels: ['bad'] },
    },
  }, { mode: 'merge' });

  assert.equal(settings.favorites.length, 2);
  assert.equal(settings.playlists[0].songs.length, 2);
  assert.equal(settings.skin, 'orbit');
  assert.equal(settings.companionModels,undefined);
  assert.throws(()=>api.mergeSeleneBackupPayload({...exported,data:{favorites:[],playlists:[null]}},{mode:'replace'}),/歌单/);
  assert.equal(settings.favorites.length,2);
  assert.equal(settings.companionApiKey, 'sk-secret-do-not-export');
});

test('character playlist binding resolves and toggles cleanly per character key', () => {
  const code = section('  // ===== 角色专属歌单绑定 =====', '  // ===== 一键备份导出与导入恢复（自动剥离 API Key）=====');
  const settings = { playlists: [{ id: 'pl-a', name: '古风', songs: [{ id: 's1', title: '棠梨煎雪', artist: '银临' }] }], favorites: [], characterPlaylists: {} };
  let activeKey = 'character:a';
  const api = new Function('settings', 'baseCompanionCharacter', 'companionBaseKey', 'favoritePlaylist', 'save', 'toast', 'setStatus', 'audio', 'strip', 'count', `
    let lastCharacterPlaylistKey = '', queue = [], queueIndex = -1, current = null, playbackWanted = false, resumePoint = null;
    const show=song=>{current=song;},paintTime=()=>{},updatePlayButton=()=>{};
    ${code}
    return {
      toggleCharacterPlaylistBinding,
      resolveBoundPlaylistForCharacter,
      isPlaylistBoundToCurrentCharacter,
      boundCharacterNameForPlaylist,
      handleCharacterPlaylistSwitch,
      get queue() { return queue; },
    };
  `)(settings, () => ({ name: '沈令仪' }), () => activeKey, () => ({ id: 'selene-favorites', name: '收藏歌单', isFavorites: true, songs: [] }), () => {}, () => {}, () => {}, { paused: true }, s => ({ ...s }), () => {});

  const bound = api.toggleCharacterPlaylistBinding(settings.playlists[0]);
  assert.equal(bound, true);
  assert.equal(api.isPlaylistBoundToCurrentCharacter('pl-a'), true);
  assert.equal(api.boundCharacterNameForPlaylist('pl-a'), '沈令仪');
  assert.equal(api.handleCharacterPlaylistSwitch(), true);
  assert.equal(api.queue.length, 1);
  assert.equal(api.toggleCharacterPlaylistBinding(settings.playlists[0]), false);
  assert.equal(api.resolveBoundPlaylistForCharacter('character:a'), null);
});

test('sharing without a track only shows a hint and does not enqueue messages', () => {
  const notices=[],messages=[];
  const share=new Function('toast','sendCompanionMessage',`
    const current=null,currentLyricWords='';
    ${section('  function shareCurrentSongWithCompanion(', '  function bindCompanionLyrics(')}
    return [shareCurrentSongWithCompanion,askCurrentLyric];
  `)((kind,text)=>notices.push(text),text=>messages.push(text));
  for(const action of share){action();action();}
  assert.deepEqual(messages,[]);
  assert.equal(notices.length,4);
});

test('TauriTavern uses the host safe frame once and falls back to the browser viewport', () => {
  const frame={left:8,top:16,width:344,height:398};
  const ROOT={visualViewport:{width:390,height:710},__TAURITAVERN__:{api:{layout:{snapshot:()=>({safeFrame:frame})}}}};
  const viewport=new Function('ROOT',section('  function miniViewport()', '  let miniDockObserver')+';return miniViewport;')(ROOT);
  assert.deepEqual(viewport(),frame);
  ROOT.__TAURITAVERN__.api.layout.snapshot=()=>{throw Error('unavailable');};
  assert.deepEqual(viewport(),{left:0,top:0,width:390,height:710});
});
