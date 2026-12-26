// 酒馆助手脚本入口，与 SillyTavern 扩展共用播放器。
// 资源版本与 index.js / manifest.json 保持一致。
const ROOT = (() => {
  let root = window;
  try { while (root.parent !== root && root.parent.document) root = root.parent; } catch {}
  return root;
})();

const SCRIPT_ASSET_VERSION = '2.10.183';
const entryUrl = new URL(import.meta.url);
const scriptAsset = file => {
  const url = new URL(file, entryUrl);
  url.searchParams.set('v', SCRIPT_ASSET_VERSION);
  return url;
};

const hostReady = ROOT.__TAURITAVERN__?.ready ?? ROOT.__TAURITAVERN_MAIN_READY__;
if (hostReady) await hostReady;
if (!ROOT.__SELENE_EXTENSION_PANEL_OWNER__) {
  ROOT.__SELENE_WINTER_ASSET_BASE__ = scriptAsset('winter-notebook/').href;
  ROOT.__SELENE_MUSICBOX_ASSET_BASE__ = scriptAsset('musicbox/').href;
  ROOT.__SELENE_MINT_ASSET_BASE__ = scriptAsset('mint-keys/').href;
  ROOT.__SELENE_MINI_MASCOT_ASSET_BASE__ = scriptAsset('mini-mascots/').href;

  void import(scriptAsset('纯音乐播放器.js').href).catch(error => {
    console.error('[Selene] 脚本加载失败', error);
  });
}
