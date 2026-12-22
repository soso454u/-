// Serve index.js as an ES module in an isolated page with jQuery and
// #extensions_settings. No SillyTavern account, music API or repository writes are needed.
async function runSeleneHotReloadRegression(entryUrl) {
  const checks = [];
  const assert = (ok, message) => { if (!ok) throw Error(message); checks.push(message); };
  const load = async token => {
    const url = new URL(entryUrl, location.href);
    url.searchParams.set('st_hot_reload', token);
    return import(url.href);
  };
  const initialToken = `qa-initial-${Date.now()}`;
  const oldEntry = await load(initialToken);
  const starting = Promise.all([oldEntry.onUpdate(), oldEntry.onActivate(), oldEntry.onActivate()]);
  const panel = document.getElementById('selene-music-extension-settings');
  assert(panel && !window.__SELENE_MUSIC_PLAYER__, 'settings exist before the runtime import finishes');
  await starting;
  assert(document.getElementById(panel.id) === panel, 'activation retains the original settings drawer');
  assert(document.querySelectorAll('#safe-music-player').length === 1, 'repeated activation keeps one player');
  assert(document.querySelectorAll('#selene-music-extension-settings').length === 1, 'repeated activation keeps one settings panel');
  window.__SELENE_MUSIC_PLAYER__.setCompanionVisible(true);
  const oldAudio = document.getElementById('selene-main-music-media');
  const oldDialog = document.getElementById('safe-music-player-companion');
  const stored = JSON.parse(localStorage.getItem('safe-music-player-v1'));
  await oldEntry.onHotUnload({ reason: 'hot-update' });
  assert(!oldAudio.isConnected && !oldDialog.isConnected, 'hot unload removes media and companion');
  assert(!document.querySelector('[id^="safe-music-player"]'), 'hot unload removes player, menu and injected styles');
  assert(!document.getElementById('selene-music-extension-settings'), 'hot unload removes extension controls');
  assert(!window.__SELENE_MUSIC_PLAYER__, 'hot unload releases the public runtime');
  const token = `qa-fresh-${Date.now()}`;
  const freshEntry = await load(token);
  await freshEntry.onUpdate(); await freshEntry.onActivate();
  assert(document.querySelectorAll('#safe-music-player').length === 1, 'update and activate share one fresh runtime');
  assert(document.querySelectorAll('#selene-music-extension-settings').length === 1, 'hot activation creates one settings panel');
  const restored = JSON.parse(localStorage.getItem('safe-music-player-v1'));
  assert(JSON.stringify(restored.favorites) === JSON.stringify(stored.favorites), 'hot activation retains favorites');
  assert(JSON.stringify(restored.playlists) === JSON.stringify(stored.playlists), 'hot activation retains playlists');
  assert(restored.skin === stored.skin, 'hot activation retains selected appearance');
  const runtimeUrl = performance.getEntriesByType('resource').map(item => new URL(item.name)).find(url => decodeURIComponent(url.pathname).endsWith('/纯音乐播放器.js') && url.searchParams.get('st_hot_reload') === token);
  assert(runtimeUrl?.searchParams.get('v') === window.__SELENE_MUSIC_PLAYER__.getState().version, 'runtime URL carries the release version and hot reload token');
  assert(new URL(window.__SELENE_KEEPALIVE_URL__).searchParams.get('st_hot_reload') === token, 'media asset URL inherits the same hot reload token');
  await freshEntry.onDisable(); await freshEntry.onEnable();
  assert(document.querySelectorAll('#safe-music-player').length === 1, 'disable and enable create one functioning runtime');
  await freshEntry.onHotUnload();
  const racingEntry = await load(`qa-pending-${Date.now()}`);
  const activating = racingEntry.onActivate();
  await racingEntry.onDisable(); await activating;
  assert(!document.getElementById('safe-music-player'), 'disable waits for an in-flight import without resurrecting the player');
  await racingEntry.onEnable();
  assert(Boolean(window.__SELENE_MUSIC_PLAYER__), 'a disabled in-flight import can be enabled again');

  const api = window.__SELENE_MUSIC_PLAYER__;
  const oldWindow = document.getElementById('safe-music-player');
  const getState = api.getState;
  api.getState = () => ({ ...getState(), version: 'previous-version' });
  const replacement = await load(`qa-replace-${Date.now()}`);
  await replacement.onUpdate();
  assert(!oldWindow.isConnected && window.__SELENE_MUSIC_PLAYER__ !== api, 'an old-version DOM is replaced on update');
  const currentReplacement = window.__SELENE_MUSIC_PLAYER__;
  await racingEntry.onDisable();
  await racingEntry.onActivate();
  assert(window.__SELENE_MUSIC_PLAYER__ === currentReplacement, 'stale activation leaves the new API alone');
  assert(document.querySelectorAll('#safe-music-player').length === 1, 'a late disable cannot remove the replacement');

  // Provide the magic-wand host when the test page does not already have it.
  let menuHost = document.getElementById('extensionsMenu');
  if (!menuHost) {
    menuHost = document.createElement('div');
    menuHost.id = 'extensionsMenu';
    document.body.append(menuHost);
  }
  const currentApi = window.__SELENE_MUSIC_PLAYER__;
  currentApi.setMenuEnabled(true);
  const menuItem = () => menuHost.querySelector('.selene-menu-item');
  const player = document.getElementById('safe-music-player');
  currentApi.setVisible(true);
  player.style.setProperty('left', '50000px', 'important');
  player.style.setProperty('top', '50000px', 'important');
  menuItem().click();
  const rect = player.getBoundingClientRect();
  assert(!player.hidden && rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight, 'the first menu click rescues a window placed off-screen');
  menuItem().click();
  assert(player.hidden, 'the menu can still hide a reachable window');
  menuItem().click();
  player.dispatchEvent(new Event('selene:mini'));
  assert(player.classList.contains('mini'), 'mini mode is active');
  menuItem().click();
  assert(!player.hidden && !player.classList.contains('mini'), 'the menu expands the floating player');

  const oldMenu = menuItem();
  const newHost = menuHost.cloneNode(false);
  menuHost.replaceWith(newHost);
  menuHost = newHost;
  await new Promise(resolve => setTimeout(resolve, 160));
  assert(menuItem() && menuItem() !== oldMenu && document.querySelectorAll('#safe-music-player-menu').length === 1, 'a replaced menu host gets one live entry');
  await replacement.onHotUnload();
  const nativeEntry = await import(new URL(entryUrl, location.href).href);
  await new Promise(resolve => jQuery(resolve));
  assert(document.getElementById('selene-music-extension-settings'), 'native jQuery startup mounts the panel without hooks');
  await window.__SELENE_EXTENSION_IMPORT__?.pending;
  await new Promise(resolve => setTimeout(resolve, 0));
  assert(window.__SELENE_MUSIC_PLAYER__?.getState().loaded, 'native initial load registers the player without a second navigation');
  await nativeEntry.onDisable();
  await nativeEntry.onActivate({ reason: 'extension-delete-rollback' });
  assert(window.__SELENE_MUSIC_PLAYER__?.getState().loaded, 'a cancelled deletion can restore its runtime');
  await nativeEntry.onDisable();

  // Standalone scripts can start before or after the extension during login.
  const loadFrame = async token => {
    const frame = document.createElement('iframe');
    document.body.append(frame);
    const script = frame.contentDocument.createElement('script');
    script.type = 'module';
    script.src = new URL(`纯音乐播放器.js?frame=${token}`, new URL(entryUrl, location.href)).href;
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      frame.contentDocument.head.append(script);
    });
    return frame;
  };
  const early = await loadFrame('early');
  const standalone = window.__SELENE_MUSIC_PLAYER__;
  assert(standalone?.getCapabilities().available, 'standalone exposes the phone library');
  await nativeEntry.onEnable();
  const extension = window.__SELENE_MUSIC_PLAYER__;
  assert(extension !== standalone, 'extension takes ownership from the temporary iframe');
  early.remove();
  const late = await loadFrame('late');
  late.remove();
  assert(extension === window.__SELENE_MUSIC_PLAYER__ && extension.getPlaybackState().loaded &&
    extension.getCapabilities().available, 'removing either iframe preserves the same live phone API');
  await nativeEntry.onDisable();
  return { passed: checks.length };
}
