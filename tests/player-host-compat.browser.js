// Run on an isolated same-origin page with jQuery. No music requests are needed.
async function runSeleneHostCompatRegression(entryUrl) {
  let passed = 0;
  const assert = (ok, message) => { if (!ok) throw Error(message); passed++; };
  const wait = () => new Promise(resolve => setTimeout(resolve, 180));
  window.__SAFE_MUSIC_CLEANUP__?.();
  document.querySelectorAll('#extensions_settings,#extensions_settings2,#selene_music_container').forEach(el => el.remove());
  const url = new URL(entryUrl, location.href);
  url.searchParams.set('st_hot_reload', `qa-host-${Date.now()}`);
  const entry = await import(url.href);
  await entry.onActivate();
  assert(window.__SELENE_MUSIC_PLAYER__?.getState().loaded, 'player loads without a settings container or optional context');
  assert(!document.getElementById('selene-music-extension-settings'), 'settings remain pending');
  const container = document.createElement('div');container.id = 'extensions_settings2';document.body.append(container);
  await wait();
  assert(container.querySelector('#selene-music-extension-settings'), 'late settings container receives controls');
  const player = document.getElementById('safe-music-player');
  assert(getComputedStyle(player).getPropertyValue('--smp-text').trim(), 'skin palette remains available without host theme variables');
  await entry.onActivate();
  assert(document.querySelectorAll('#selene-music-extension-settings').length === 1, 'activation remains idempotent');
  const saved = localStorage.getItem('safe-music-player-v1');
  document.getElementById('send_textarea')?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await entry.onDisable();await wait();
  assert(!window.__SELENE_MUSIC_PLAYER__ && !document.getElementById('safe-music-player'), 'disable clears player while keyboard correction is pending');
  assert(!document.querySelector('[id^="safe-music-player-"]'), 'disable clears menus and injected styles');
  assert(localStorage.getItem('safe-music-player-v1') === saved, 'disable preserves saved configuration');
  container.remove();await entry.onEnable();await entry.onDisable();
  document.body.append(container);await wait();
  assert(!document.getElementById('selene-music-extension-settings'), 'disabled entry cannot mount late controls');
  await entry.onEnable();
  assert(window.__SELENE_MUSIC_PLAYER__?.getState().loaded, 'enable restores runtime');
  assert(document.querySelectorAll('#selene-music-extension-settings').length === 1, 'enable restores one settings panel');
  await entry.onDelete();
  assert(!window.__SELENE_MUSIC_PLAYER__ && !document.getElementById('selene-music-extension-settings'), 'delete completes teardown');
  return { passed };
}
