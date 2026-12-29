// 酒馆助手脚本入口，与 SillyTavern 扩展共用播放器。
// 资源版本与 index.js / manifest.json 保持一致。
const ROOT = (() => {
  let root = window;
  try { while (root.parent !== root && root.parent.document) root = root.parent; } catch {}
  return root;
})();

const SCRIPT_ASSET_VERSION = '2.11.25';
const entryUrl = new URL(import.meta.url);
// 分支上的入口只负责选版本，播放器和皮肤从同一个发布标签加载。
const assetBase = new URL('.', entryUrl);
assetBase.pathname = assetBase.pathname.replace(/@main\/$/, `@v${SCRIPT_ASSET_VERSION}/`);
const scriptAsset = file => {
  const url = new URL(file, assetBase);
  url.searchParams.set('v', SCRIPT_ASSET_VERSION);
  return url;
};

function loadPlayer() {
  if (ROOT.__SELENE_EXTENSION_PANEL_OWNER__) return;
  ROOT.__SELENE_BACKGROUND_URL__ = scriptAsset('background.mjs').href;
  ROOT.__SELENE_WINTER_ASSET_BASE__ = scriptAsset('winter-notebook/').href;
  ROOT.__SELENE_MUSICBOX_ASSET_BASE__ = scriptAsset('musicbox/').href;
  ROOT.__SELENE_MINT_ASSET_BASE__ = scriptAsset('mint-keys/').href;
  ROOT.__SELENE_MINI_MASCOT_ASSET_BASE__ = scriptAsset('mini-mascots/').href;

  void import(scriptAsset('纯音乐播放器.js').href).catch(error => {
    console.error('[Selene] 脚本加载失败', error);
  });
}

const hostReady = ROOT.__TAURITAVERN__?.ready ?? ROOT.__TAURITAVERN_MAIN_READY__;
if (hostReady) await hostReady;
if (!ROOT.__SELENE_EXTENSION_PANEL_OWNER__) {
  // 固定安装地址可能命中浏览器旧缓存。只给小入口加时间戳，主文件和皮肤仍按版本复用。
  if (entryUrl.searchParams.has('refresh')) {
    loadPlayer();
  } else {
    entryUrl.searchParams.set('refresh', Date.now());
    try {
      await import(entryUrl.href);
    } catch (error) {
      console.warn('[Selene] 检查更新失败，使用当前入口加载播放器', error);
      loadPlayer();
    }
  }
}
