// SillyTavern extension entry point.
const ROOT = (() => {
  let root = window;
  try { while (root.parent !== root && root.parent.document) root = root.parent; } catch {}
  return root;
})();

// Every local runtime asset inherits the hot reload token, including lazy reloads.
// This fulfils extension_hot_reload.self_managed_modules in manifest.json.
const PLAYER_MODULE_VERSION = '2.11.24';
const INSTALL_COMMAND = `node -e "fetch('https://raw.githubusercontent.com/soso454u/-/v2.11.24/install-background.cjs').then(r=>r.text()).then(s=>{require('assert').strictEqual(require('crypto').createHash('sha256').update(s).digest('hex'),'e68eee6428efc531830eca92b73a24803eb2c027965328e8e55c64efa15467db');require('child_process').execFileSync(process.execPath,['-'],{input:s,stdio:['pipe','inherit','inherit']})})"`;
// Keep only the two newest versions, with one short sentence per release.
const RELEASE_NOTES = [
  ['2.11.24', '加强优先播放和混播的中断恢复，静音保活可叠加服务端托管，说明书下方新增一键安装。'],
  ['2.11.23', '支持播放进度恢复和聊天断线续传，可用 Selene 独立服务端或云月。'],
];
const entryUrl = new URL(import.meta.url);
const hotReloadToken = entryUrl.searchParams.get('st_hot_reload');
const extensionAsset = file => {
  const url = new URL(file, entryUrl);
  url.searchParams.set('v', PLAYER_MODULE_VERSION);
  if (hotReloadToken) url.searchParams.set('st_hot_reload', hotReloadToken);
  return url;
};
const playerModuleUrl = () => extensionAsset('纯音乐播放器.js');
let playerLoad;
let cancelStartupRetry;
let startupError = '';
let readyPlayer;
let retired = false;
const previousOwner = ROOT.__SELENE_EXTENSION_PANEL_OWNER__;
let lifecycleActive = true;
let lifecycleEpoch = 0;
function configureRuntimeAssets() {
  ROOT.__SELENE_EXTENSION_MODE__ = true;
  ROOT.__SELENE_BACKGROUND_URL__ = extensionAsset('background.mjs').href;
  ROOT.__SELENE_KEEPALIVE_URL__ = extensionAsset('keepalive.m4a').href;
  ROOT.__SELENE_KEEPALIVE_ARTWORK_URL__ = extensionAsset('keepalive-cover.png').href;
  ROOT.__SELENE_WINTER_ASSET_BASE__ = extensionAsset('winter-notebook/').href;
  ROOT.__SELENE_MUSICBOX_ASSET_BASE__ = extensionAsset('musicbox/').href;
  ROOT.__SELENE_MINT_ASSET_BASE__ = extensionAsset('mint-keys/').href;
  ROOT.__SELENE_MINI_MASCOT_ASSET_BASE__ = extensionAsset('mini-mascots/').href;
}

const DOC = ROOT.document;
const PANEL_ID = 'selene-music-extension-settings';
const FIRST_RUN_KEY = 'selene-music-extension-first-run-v1';
const MENU_DEFAULT_KEY = 'selene-music-extension-menu-default-v1';
let panelObserver;
let panelMountObserver;
let panelPlayer;
let mountedPanel;
const initializedPlayers = new WeakSet();
const panelOwner = {
  detach() {
    retired = true;
    lifecycleActive = false;
    cancelStartupRetry?.();
    readyPlayer = undefined;
    playerLoad = undefined;
    detachPanel();
  },
};
const ownsPanel = () => lifecycleActive && ROOT.__SELENE_EXTENSION_PANEL_OWNER__ === panelOwner;

function api() {
  return ROOT.__SELENE_MUSIC_PLAYER__;
}

function setStatus(text, state = '') {
  if (!ownsPanel()) return;
  const output = DOC.querySelector(`#${PANEL_ID} [data-selene-status]`);
  if (!output) return;
  output.textContent = text;
  output.dataset.state = state;
}

function syncPanel() {
  if (!ownsPanel() || !mountedPanel) return;
  const controls = readyPlayer && readyPlayer === api() ? readyPlayer : null;
  const retry = mountedPanel.querySelector('[data-selene-retry]');
  retry.hidden = !startupError;
  retry.style.display = startupError ? '' : 'none';
  retry.disabled = !startupError;
  for (const input of mountedPanel.querySelectorAll('input, select, button:not([data-selene-retry],[data-selene-copy])')) {
    if (input.disabled !== !controls) input.disabled = !controls;
  }
  if (!controls) {
    setStatus(startupError || '正在加载播放器…', startupError ? 'error' : 'loading');
    return;
  }

  const state = controls.getState();
  const versionOutput = DOC.querySelector(`#${PANEL_ID} [data-selene-version]`);
  if (versionOutput && state.version) versionOutput.textContent = `v${state.version}`;
  $('#selene_player_visible').prop('checked', state.visible);
  $('#selene_companion_visible').prop('checked', state.companionVisible);
  $('#selene_auto_show').prop('checked', state.autoShow);
  $('#selene_menu_enabled').prop('checked', state.menuEnabled);
  $('#selene_keep_alive').prop('checked', state.protectionMode !== 'off');
  $('#selene_audio_session_mode').val(state.audioSessionMode || 'priority');
  const audioPolicyNote = DOC.querySelector(`#${PANEL_ID} [data-selene-audio-policy-note]`);
  if (audioPolicyNote) audioPolicyNote.textContent = state.audioSessionMode === 'mix'
    ? (state.audioSessionSupported ? '尝试让音乐和视频一起出声，能否同时播放由系统决定。'
      : '已选同时播放。当前浏览器无法控制混音，视频仍可能让音乐暂停。')
    : '优先占用系统音频通道，音乐被打断后会尝试恢复。想两边都听，选「允许同时播放」。';
  const method = mountedPanel.querySelector('[data-selene-method]');
  method.hidden = state.protectionMode === 'off' || (!state.serverAvailable && !state.backgroundJobs);
  method.querySelector('select').value = state.protectionMode;
  mountedPanel.querySelector('[data-selene-hosting]').hidden = !state.backgroundJobs;
  mountedPanel.querySelector('[data-selene-background-status]').textContent = state.backgroundStatus;
  const keepAliveStatus = DOC.querySelector(`#${PANEL_ID} [data-selene-keepalive-status]`);
  const keepAliveNative = DOC.querySelector(`#${PANEL_ID} [data-selene-keepalive-native]`);
  const resume = mountedPanel.querySelector('[data-selene-return-keepalive]');
  resume.hidden = !state.keepAlive || state.keepAliveActive;
  resume.textContent = state.keepAliveSuspended ? '暂停歌曲，切到静音保活' : '启动静音保活';
  if (keepAliveStatus) {
    keepAliveStatus.textContent = state.keepAliveActive
      ? state.keepAliveManualTakeover
        ? '已手动回到静音保活'
        : '未选歌曲，静音保活运行中'
      : state.keepAliveSuspended
        ? '已选歌曲，静音保活已暂停'
      : state.keepAliveError
        ? `启动失败：${state.keepAliveError}`
      : state.keepAlive
        ? '等待启动静音音频'
        : state.backgroundJobs ? '仅服务端托管，不播放无声轨。' : '已关闭，仍会记住播放进度。';
    keepAliveStatus.dataset.state = state.keepAliveActive ? 'active' : state.keepAliveError ? 'error' : state.keepAlive ? 'pending' : 'off';
  }
  if (keepAliveNative) keepAliveNative.hidden = !state.keepAlive || state.keepAliveActive || state.keepAliveSuspended;
  setStatus(state.visible ? '播放器窗口已显示' : '播放器窗口已隐藏', state.visible ? 'visible' : 'hidden');
}

function bindSwitch(selector, setter) {
  $(selector).on('input', async function () {
    const controls = api();
    if (!controls) {
      syncPanel();
      return;
    }
    await setter(controls, Boolean($(this).prop('checked')));
    syncPanel();
  });
}

function panelContainer() {
  return DOC.getElementById('selene_music_container')
    ?? DOC.getElementById('extensions_settings2')
    ?? DOC.getElementById('extensions_settings');
}

function mountPanel() {
  if (!lifecycleActive || ROOT.__SELENE_EXTENSION_PANEL_OWNER__ !== panelOwner) return;
  const container = panelContainer();
  if (!container) {
    // Older hosts and asynchronously rendered settings may provide this later.
    if (!panelMountObserver && DOC.body && typeof ROOT.MutationObserver === 'function') {
      panelMountObserver = new ROOT.MutationObserver(() => {
        if (panelContainer()) mountPanel();
      });
      panelMountObserver.observe(DOC.body, { childList: true, subtree: true });
    }
    return;
  }
  const previous = DOC.getElementById(PANEL_ID);
  if (previous && previous === mountedPanel) return;
  detachPanel();
  previous?.remove();

  $(container).append(`
    <div id="${PANEL_ID}" class="inline-drawer selene-music-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>Selene 音乐播放器</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content">
        <div class="selene-setting-grid">
          <label class="checkbox_label" for="selene_player_visible">
            <input id="selene_player_visible" type="checkbox">
            <span>显示播放器窗口</span>
          </label>
          <label class="checkbox_label" for="selene_auto_show">
            <input id="selene_auto_show" type="checkbox">
            <span>启动时自动显示</span>
          </label>
          <label class="checkbox_label" for="selene_companion_visible">
            <input id="selene_companion_visible" type="checkbox">
            <span>显示角色陪听窗口</span>
          </label>
          <label class="checkbox_label" for="selene_menu_enabled">
            <input id="selene_menu_enabled" type="checkbox">
            <span>显示扩展菜单入口</span>
          </label>
        </div>
        <div class="selene-background-options">
          <section>
            <label class="selene-audio-policy" for="selene_audio_session_mode">
              <b>听歌时播放视频</b>
              <select id="selene_audio_session_mode">
                <option value="priority">优先播放（推荐）</option>
                <option value="mix">允许同时播放</option>
              </select>
            </label>
            <small data-selene-audio-policy-note></small>
          </section>
          <section>
            <label class="checkbox_label" for="selene_keep_alive">
              <input id="selene_keep_alive" type="checkbox">
              <b>静音保活</b>
            </label>
            <small>没选歌时循环播放无声轨，开始听歌后自动让给歌曲。无需服务端，手机仍可能暂停网页。</small>
            <label class="selene-audio-policy" data-selene-method hidden>
              <span>保活方式</span>
              <select id="selene_protection_mode">
                <option value="phone">仅手机音频</option>
                <option value="both">手机音频 + 服务端托管</option>
                <option value="server">仅服务端，不用无声轨</option>
              </select>
            </label>
            <small data-selene-keepalive-status data-state="off"></small>
            <div data-selene-hosting hidden>
              <small data-selene-background-status role="status"></small>
              <small>服务器可在断线后继续生成回复，仍可能计费。取回和停止请到播放器设置 → 后台播放与保活。</small>
            </div>
            <div class="selene-keepalive-native" data-selene-keepalive-native hidden></div>
            <button type="button" class="menu_button" data-selene-return-keepalive hidden>启动静音保活</button>
          </section>
        </div>
        <div class="selene-setting-actions">
          <button type="button" class="menu_button" data-selene-reset-position>重置播放器位置</button>
          <button type="button" class="menu_button" data-selene-reset-window>重置窗口尺寸</button>
          <button type="button" class="menu_button" data-selene-reset-companion-position>重置角色陪听位置</button>
        </div>
        <button type="button" class="menu_button" data-selene-retry hidden disabled>重试加载播放器</button>
        <small data-selene-status>正在检查播放器…</small>
        <div class="selene-panel-help">
          <details>
            <summary>简单说明书</summary>
            <div class="selene-quick-guide">
              <section>
                <h4>没装服务端，能边刷视频边等回复吗？</h4>
                <p>开启「静音保活」，选「允许同时播放」。手机会尝试保留播放通道。浏览器还在运行且连接正常时，酒馆可以继续接收回复。系统挂起网页或断网后，手机无法保证继续生成。</p>
              </section>
              <section>
                <h4>有服务端，怎样保留原来的音频？</h4>
                <p>打开「静音保活」，检测到 Selene 或云月服务端后会出现「保活方式」。用「仅手机音频」保留原来的用法。选「手机音频 + 服务端托管」可以保留无声轨和歌曲切换，并让服务器接手聊天。只想刷视频等回复，可选「仅服务端，不用无声轨」。</p>
                <p>选择托管后，等到「服务端已接手」再切出去。若已在云月开启托管，请以云月状态为准。需要安装时，展开说明书下方的「独立服务端一键安装」。</p>
              </section>
              <section>
                <h4>回来后怎么取回或停止回复</h4>
                <p>原页面会尝试接着收。若页面被关闭，在同一浏览器登录原账号，打开「播放器设置 → 后台播放与保活 → 取回上次回复」，复制原文。Selene 独立服务端最多保留 10 分钟，重启会清空。</p>
                <p>取消时点酒馆停止键，或在原标签页点「停止后台任务」。关掉开关只影响之后的请求。由云月托管时，请在云月面板操作。</p>
                <p>支持单人 OpenAI / Custom 普通文本生成和重新生成。群聊、工具调用、图片和角色陪听不参与托管。</p>
              </section>
              <section>
                <h4>听歌和刷视频能一起出声吗？</h4>
                <p>「优先播放」会争取占用系统音频通道。「允许同时播放」会尝试让音乐和视频都出声，遇到打断时等系统允许再恢复。有些浏览器无法控制混音，回到页面后才可能续播。</p>
              </section>
              <section>
                <h4>无声轨和歌曲怎么切换？</h4>
                <p>没选歌时，无声轨循环播放。播放音乐时，歌曲自动接替无声轨。暂停歌曲后保留歌曲的锁屏控制；若要切回无声轨，点「暂停歌曲，切到静音保活」。</p>
              </section>
              <section>
                <h4>安装、打开与恢复窗口</h4>
                <p>从酒馆的「扩展 → 安装扩展」粘贴 Selene 仓库链接。安装后可以在本面板开启「显示播放器窗口」，也可以在魔杖菜单里点「音乐播放器」。若窗口跑到屏幕边缘，先点「重置播放器位置」，尺寸不合适再点「重置窗口尺寸」。</p>
              </section>
              <section>
                <h4>换肤、固定与悬浮窗</h4>
                <p>播放器顶栏「✦」打开外观选择。选中绯夜后，再打开外观菜单即可选择跟随系统、日间或夜间。图钉用来锁定窗口位置和尺寸。在「设置 → 播放器窗口」可缩成悬浮窗，轻点控制播放或暂停，双击恢复窗口。</p>
              </section>
              <section>
                <h4>搜索、播放与音源</h4>
                <p>安装后可直接搜歌播放。自动切源遵循网关优先级，也可按渠道设置音质，或在播放键左侧为本曲切源。</p><p>A、B 渠道由 GD音乐台（music.gdstudio.xyz）提供，仅供个人学习，请勿下载、传播或商用。</p>
              </section>
              <section>
                <h4>收藏、导入和批量管理</h4>
                <p>点歌曲旁的爱心后，在「喜欢」里查看收藏。「歌单」可以新建列表、批量导入本地音频或添加 MP3 直链，以及导入N、Q 和 K的分享歌单。打开自建歌单后点「批量管理」，勾选歌曲即可播放、入队、移出或加入其他歌单。</p>
              </section>
              <section>
                <h4>队列、最近播放和离线缓存</h4>
                <p>用歌曲右侧的三点菜单加入队列，在「队列」里查看播放顺序。重开酒馆后点播放键可以续播，「更多功能 → 最近播放」可重听或重新入队。离线请先用歌曲菜单下载缓存，再到「更多功能 → 离线歌曲」播放。缓存保存在当前浏览器。</p>
              </section>
              <section>
                <h4>同步歌词与悬浮歌词</h4>
                <p>底部迷你播放栏的封面可展开播放页。歌曲播放后，点击播放页封面可查看同步歌词，点歌词行可跳到对应时间。顶栏「词」控制桌面悬浮歌词，解锁后可拖动位置。歌曲有译文时会优先显示译文。</p>
              </section>
              <section>
                <h4>本层推荐与世界书歌单</h4>
                <p>「更多功能 → 本层推荐」从当前楼层的 AI 回复中读取歌曲推荐，可在「设置 → 歌曲推荐 → 推荐格式」自定义格式，原有标签仍可使用。「读取推荐」读取世界书里的作者推荐歌单。用暗夜杂志时，也可以在「队列」页直接查看本层配乐和世界书推荐。</p>
              </section>
              <section>
                <h4>角色陪听与模型连接</h4>
                <p>从播放器的「陪听」进入消息页。点右上角齿轮，在「模型与连接」里选用酒馆当前模型，或填写自定义兼容 API 的地址、模型和所需密钥。可点「获取列表」检查连接。陪听记录分开保存在浏览器里，主聊天记录独立保存。</p>
              </section>
              <section>
                <h4>私聊、群聊和陪听工具</h4>
                <p>点联系人进入私聊，点「＋ 建群」并勾选至少两位联系人即可创建群聊。群聊中输入 @角色名 可指定回应人物，也能在手机上长按头像或在电脑上右键头像插入。「更多功能」里可以查看我们的歌、音乐记忆、陪听时长和听后票根。</p>
              </section>
            </div>
          </details>
          <details class="selene-install">
            <summary>独立服务端一键安装</summary>
            <div class="selene-quick-guide">
              <section>
                <h4>仅供需要聊天后台生成的酒馆管理员使用</h4>
                <p>已用云月托管，或只想听歌，可以跳过。使用别人提供的酒馆，请把命令交给管理员。</p>
                <p>先停止酒馆，在含有 server.js 和 config.yaml 的酒馆根目录打开终端。Windows、macOS、Linux 和 Termux 通用，需要 Node.js 20 及以上。</p>
                <p>命令从本项目 GitHub 下载并校验安装文件。若服务端插件开关未开启，会先备份配置并开启它。此开关对所有服务端插件生效，请先确认 plugins 目录中的插件都可信。</p>
                <textarea data-selene-command aria-label="独立服务端安装命令" readonly spellcheck="false" rows="4"></textarea>
                <button type="button" class="menu_button" data-selene-copy>复制安装命令</button>
                <small role="status" data-selene-copy-status></small>
                <p>整行粘贴到终端并回车。看到「Selene 服务端已就绪」后重启酒馆、刷新页面。开启「静音保活」，在「保活方式」中选带服务端的选项。</p>
              </section>
            </div>
          </details>
          <details>
            <summary>更新日志</summary>
            <ul class="selene-release-notes">
              ${RELEASE_NOTES.map(([version, note]) => `<li><b>v${version}</b><span>${note}</span></li>`).join('')}
            </ul>
          </details>
        </div>
        <small class="selene-version-footer" data-selene-version>v${PLAYER_MODULE_VERSION}</small>
      </div>
    </div>`);

  bindSwitch('#selene_player_visible', (controls, value) => controls.setVisible(value));
  bindSwitch('#selene_companion_visible', (controls, value) => controls.setCompanionVisible(value));
  bindSwitch('#selene_auto_show', (controls, value) => controls.setAutoShow(value));
  bindSwitch('#selene_menu_enabled', (controls, value) => controls.setMenuEnabled(value));
  $('#selene_protection_mode').on('change', function () {
    void api()?.setProtectionMode(this.value);
  });
  bindSwitch('#selene_keep_alive', (controls, value) => controls.setKeepAlive(value));
  $('#selene_audio_session_mode').on('change', function () {
    api()?.setAudioSessionMode?.(this.value);
    syncPanel();
  });

  $(`#${PANEL_ID} [data-selene-retry]`).on('click', () => {
    if (ownsPanel() && startupError) void activateRuntime();
  });
  $(`#${PANEL_ID} [data-selene-return-keepalive]`).on('click', async () => {
    const controls = api();
    if (!controls?.returnToKeepAlive) {
      setStatus('播放器版本过旧，请刷新页面', 'error');
      return;
    }
    await controls.returnToKeepAlive();
    syncPanel();
  });
  $(`#${PANEL_ID} [data-selene-reset-position]`).on('click', () => {
    api()?.resetPosition();
    syncPanel();
    ROOT.toastr?.success?.('已重置播放器位置');
  });
  $(`#${PANEL_ID} [data-selene-reset-window]`).on('click', () => {
    api()?.resetWindow();
    syncPanel();
    ROOT.toastr?.success?.('已重置播放器窗口');
  });
  $(`#${PANEL_ID} [data-selene-reset-companion-position]`).on('click', () => {
    const controls = api();
    if (!controls?.resetCompanionPosition) {
      setStatus('播放器版本过旧，请刷新页面', 'error');
      return;
    }
    controls.resetCompanionPosition();
    syncPanel();
    ROOT.toastr?.success?.('已重置角色陪听窗口位置');
  });

  ROOT.addEventListener('selene-music-player-state', syncPanel);
  mountedPanel = DOC.getElementById(PANEL_ID);
  const field = mountedPanel.querySelector('[data-selene-command]');
  const feedback = mountedPanel.querySelector('[data-selene-copy-status]');
  field.value = INSTALL_COMMAND;
  mountedPanel.querySelector('[data-selene-copy]').addEventListener('click', async () => {
    try {
      await ROOT.navigator.clipboard.writeText(INSTALL_COMMAND);
      feedback.textContent = '已复制，可粘贴到酒馆终端。';
    } catch {
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      feedback.textContent = '命令已选中，请长按复制或按 Ctrl/Cmd + C。';
    }
  });
  watchPanel(mountedPanel);
  connectPanel();
  syncPanel();
}

function connectPanel() {
  if (!readyPlayer || readyPlayer !== api()) return;
  const player = DOC.getElementById('safe-music-player');
  if (mountedPanel && player && panelPlayer !== player) {
    panelObserver?.disconnect();
    readyPlayer.attachKeepAliveControl?.(mountedPanel.querySelector('[data-selene-keepalive-native]'));
    panelPlayer = player;
    if (player && typeof ROOT.MutationObserver === 'function') {
      panelObserver = new ROOT.MutationObserver(syncPanel);
      panelObserver.observe(player, { attributes: true, attributeFilter: ['class'] });
    }
  }
  // Reattaching settings must not reapply startup visibility during playback.
  if (player && !initializedPlayers.has(player)) {
    // Repair the old hidden-menu state once while still allowing extension users
    // to change the preference afterwards. Fresh installs therefore start on.
    if (!ROOT.localStorage.getItem(MENU_DEFAULT_KEY)) {
      ROOT.localStorage.setItem(MENU_DEFAULT_KEY, '1');
      api()?.setMenuEnabled(true);
    }

    if (!ROOT.localStorage.getItem(FIRST_RUN_KEY)) {
      ROOT.localStorage.setItem(FIRST_RUN_KEY, '1');
      api()?.setVisible(true);
    } else if (api()?.getState().autoShow === false) {
      api()?.setVisible(false, { persist: false });
    } else {
      api()?.setVisible(true, { persist: false });
    }
    initializedPlayers.add(player);
  }
}

function watchPanel(panel) {
  if (!panel || typeof ROOT.MutationObserver !== 'function') return;
  // Only observe the direct edges up to the document. Chat and lyric updates
  // inside sibling subtrees must not trigger settings reconciliation.
  const path = new Set();
  const observer = new ROOT.MutationObserver(records => {
    if (observer !== panelMountObserver || !lifecycleActive || ROOT.__SELENE_EXTENSION_PANEL_OWNER__ !== panelOwner) return;
    if (!records.some(record => Array.from(record.removedNodes).some(node => path.has(node)))) return;
    observer.disconnect();
    if (panel.isConnected) {
      // Hosts may reorder live drawers without destroying their handlers.
      watchPanel(panel);
      return;
    }
    detachPanel();
    panel.remove();
    mountPanel();
  });
  panelMountObserver = observer;
  for (let node = panel; node.parentNode; node = node.parentNode) {
    path.add(node);
    observer.observe(node.parentNode, { childList: true });
  }
}

function playerReady() {
  const player = api();
  try {
    const state = player?.getState?.();
    return state?.version === PLAYER_MODULE_VERSION && state.loaded && player.getPlaybackState?.()?.loaded &&
      typeof player.getCapabilities === 'function' && !!DOC.getElementById('safe-music-player');
  }
  catch { return false; }
}

async function ensurePlayer(current) {
  const hostReady = ROOT.__TAURITAVERN__?.ready ?? ROOT.__TAURITAVERN_MAIN_READY__;
  if (hostReady) await hostReady;
  // The shared script also runs standalone. Serialize its side effects across
  // entry URLs so a late import sees its own owner before touching globals.
  while (ROOT.__SELENE_EXTENSION_IMPORT__) {
    await ROOT.__SELENE_EXTENSION_IMPORT__.pending.catch(() => {});
  }
  if (!current()) return;
  // A standalone copy belongs to its script iframe and dies when that frame is removed.
  const reuse = ROOT.__SELENE_EXTENSION_MODE__ && playerReady();
  configureRuntimeAssets();
  if (reuse) return;
  try {
    await importPlayer(current);
  } catch (error) {
    // A transient module fetch failure is cached by URL. Retry once with a fresh instance.
    if (!current() || error?.name !== 'TypeError') throw error;
    await new Promise(resolve => {
      const timer = ROOT.setTimeout(resolve, 800);
      cancelStartupRetry = () => { ROOT.clearTimeout(timer); resolve(); };
    });
    cancelStartupRetry = undefined;
    if (current()) await importPlayer(current);
  }
}

async function importPlayer(current) {
  const url = playerModuleUrl();
  const seq = (ROOT.__SELENE_EXTENSION_SEQUENCE__ || 0) + 1;
  ROOT.__SELENE_EXTENSION_SEQUENCE__ = seq;
  url.searchParams.set('instance', String(seq));
  const previousCleanup = ROOT.__SAFE_MUSIC_CLEANUP__;
  const job = { current, host: window, pending: import(url.href) };
  ROOT.__SELENE_EXTENSION_IMPORT__ = job;
  try {
    await job.pending;
    if (current() && !playerReady()) throw Error(`播放器未完成注册（预期 v${PLAYER_MODULE_VERSION}）`);
  } catch (error) {
    // Only release a partially registered instance from this import.
    if (current() && ROOT.__SAFE_MUSIC_CLEANUP__ !== previousCleanup) {
      try { ROOT.__SAFE_MUSIC_CLEANUP__?.(); }
      catch (cleanupError) { console.warn('[Selene] 启动清理失败', cleanupError); }
    }
    throw error;
  } finally {
    if (ROOT.__SELENE_EXTENSION_IMPORT__ === job) delete ROOT.__SELENE_EXTENSION_IMPORT__;
  }
}

async function activateRuntime({ announce = false, forceVisible = false } = {}) {
  if (retired) return;
  lifecycleActive = true;
  const epoch = lifecycleEpoch;
  const current = () => ownsPanel() && epoch === lifecycleEpoch;
  if (!ownsPanel()) {
    ROOT.__SELENE_EXTENSION_PANEL_OWNER__?.detach();
    DOC.getElementById(PANEL_ID)?.remove();
    ROOT.__SELENE_EXTENSION_PANEL_OWNER__ = panelOwner;
  }
  mountPanel();
  if (!playerLoad && (!readyPlayer || readyPlayer !== api() || !playerReady())) {
    startupError = '';
    readyPlayer = undefined;
    syncPanel();
    playerLoad = ensurePlayer(current).then(() => {
      if (!current()) return;
      readyPlayer = api();
      connectPanel();
      syncPanel();
    }).catch(error => {
      if (!current()) return;
      readyPlayer = undefined;
      startupError = `播放器加载失败（纯音乐播放器.js v${PLAYER_MODULE_VERSION}）：${error?.message || error}`;
      console.error('[Selene]', startupError, error);
      syncPanel();
    }).finally(() => { if (current()) playerLoad = undefined; });
  }
  await playerLoad;
  if (!current() || !readyPlayer) return;
  if (forceVisible) readyPlayer.setVisible(true);
  if (announce) ROOT.toastr?.success?.('Selene 音乐播放器已加载');
}

jQuery(() => {
  const owner = ROOT.__SELENE_EXTENSION_PANEL_OWNER__;
  if (lifecycleActive && (!owner || owner === previousOwner || owner === panelOwner)) {
    void activateRuntime().catch(error => console.error('[Selene] 面板初始化失败', error));
  }
});

export async function onInstall() {
  await activateRuntime({ announce: true, forceVisible: true });
}

// Hot Reload times hooks independently. The drawer owns asynchronous loading
// and its retry UI, so the manager need not wait for the large player asset.
function activateFromHook(context) {
  const pending = activateRuntime();
  if (context?.reason !== 'hot-update') return pending;
  void pending.catch(error => console.error('[Selene] 面板初始化失败', error));
}

export async function onUpdate(context) {
  if (lifecycleActive) await activateFromHook(context);
}

export async function onEnable() {
  await activateRuntime({ forceVisible: true });
}

export async function onActivate(context) {
  if (!lifecycleActive && context?.reason !== 'extension-delete-rollback') return;
  await activateFromHook(context);
}

function detachPanel() {
  panelMountObserver?.disconnect();
  panelMountObserver = undefined;
  panelObserver?.disconnect();
  panelObserver = undefined;
  panelPlayer = undefined;
  mountedPanel = undefined;
  ROOT.removeEventListener('selene-music-player-state', syncPanel);
}

export async function onDisable() {
  lifecycleActive = false;
  lifecycleEpoch++;
  cancelStartupRetry?.();
  playerLoad = undefined;
  readyPlayer = undefined;
  startupError = '';
  if (ROOT.__SELENE_EXTENSION_PANEL_OWNER__ !== panelOwner) return;
  detachPanel();
  delete ROOT.__SELENE_EXTENSION_PANEL_OWNER__;
  ROOT.__SAFE_MUSIC_CLEANUP__?.();
  DOC.getElementById(PANEL_ID)?.remove();
  delete ROOT.__SELENE_EXTENSION_MODE__;
  delete ROOT.__SELENE_KEEPALIVE_URL__;
  delete ROOT.__SELENE_KEEPALIVE_ARTWORK_URL__;
  delete ROOT.__SELENE_WINTER_SPRITES_URL__;
  delete ROOT.__SELENE_WINTER_ASSET_BASE__;
  delete ROOT.__SELENE_MUSICBOX_ASSET_BASE__;
  delete ROOT.__SELENE_MINT_ASSET_BASE__;
  delete ROOT.__SELENE_MINI_MASCOT_ASSET_BASE__;
}

export function onHotUnload(context) {
  if (context?.reason === 'hot-update') retired = true;
  return onDisable();
}

export function onDelete() {
  return onDisable();
}
