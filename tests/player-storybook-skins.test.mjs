import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../纯音乐播放器.js', import.meta.url), 'utf8');

function section(start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `missing section: ${start}`);
  return source.slice(first, last);
}

test('musicbox empty-queue GIF asset and theme presets exist', () => {
  assert.ok(existsSync(new URL('../musicbox/queue-empty.gif', import.meta.url)));
  assert.match(source, /const MUSICBOX_THEMES=\{'cream-lavender':'奶油薰衣草','lavender-mist':'柔雾紫罗兰','strawberry-cloud':'草莓牛奶云','starry-lullaby':'星夜安眠曲'\}/);
  assert.match(source, /const MINT_THEMES=\{mint:'薄荷奶盖',peach:'草莓牛奶',night:'星夜薄荷'\}/);
});

test('splitStorybookLyricLines splits inline translations and multi-line lyrics cleanly', () => {
  const fnSource = section('  function splitStorybookLyricLines', '  function paintTime');
  const createEl = tag => {
    const el = {
      tagName: tag.toUpperCase(),
      className: '',
      textContent: '',
      innerHTML: '',
      dataset: {},
      children: [],
      attributes: new Map(),
      style: { setProperty() {} },
      classList: {
        _set: new Set(),
        add(c) { this._set.add(c); },
        toggle(c, force) { force ? this._set.add(c) : this._set.delete(c); },
        contains(c) { return this._set.has(c); },
      },
      setAttribute(k, v) { this.attributes.set(k, String(v)); },
      removeAttribute(k) { this.attributes.delete(k); },
      appendChild(child) { this.children.push(child); },
      replaceChildren() { this.children = []; },
      querySelector() { return null; },
    };
    return el;
  };
  const lyricBox = Object.assign(createEl('div'), {
    clientHeight: 160,
    scrollCalls: [],
    scrollTo(opts) { this.scrollCalls.push(opts); },
  });
  const player = {
    classList: { contains: name => name === 'skin-mint' },
    matches: () => false,
    querySelector: sel => (sel === '.selene-mint-lyrics' ? lyricBox : null),
  };
  const timeline = [
    { time: 10, lines: ['Ride it slow girl take your time (慢点来，姑娘)'] },
    { time: 20, lines: ['First line', '第一行翻译'] },
    { time: 30, lines: ['Third line'] },
  ];
  const { splitStorybookLyricLines, renderStorybookLyrics } = new Function(
    'DOC', 'ROOT', 'audio', 'lyricTimeline', 'lyricState', 'clock', 'esc',
    `${fnSource};return { splitStorybookLyricLines, renderStorybookLyrics };`,
  )(
    { createElement: createEl },
    { matchMedia: () => ({ matches: false }) },
    { ended: false },
    timeline,
    '加载歌词…',
    s => String(s),
    s => String(s),
  );

  assert.deepEqual(splitStorybookLyricLines(['Ride it slow girl take your time (慢点来，姑娘)']), {
    main: 'Ride it slow girl take your time',
    sub: '慢点来，姑娘',
  });
  assert.deepEqual(splitStorybookLyricLines(['晴天 (Live)']), { main: '晴天 (Live)', sub: '' });

  renderStorybookLyrics(player, 1, true);
  assert.equal(lyricBox.children.length, 3);
  assert.equal(lyricBox.children[0].children[0].textContent, 'Ride it slow girl take your time');
  assert.equal(lyricBox.children[0].children[1].textContent, '慢点来，姑娘');
  assert.ok(lyricBox.children[1].classList.contains('is-active'));
  assert.ok(lyricBox.children[0].classList.contains('is-near'));
  assert.ok(lyricBox.children[2].classList.contains('is-near'));
  assert.equal(lyricBox.scrollCalls.length, 1);
});

test('storybook styles unify shell, navigation, and settings across playing and library modes', () => {
  const styleBlock = section('  function installStorybookSkins(player){', '  function bindMoonlightStyle(player){');
  assert.match(styleBlock, /const musicboxAll=`:is\(\$\{musicboxPlay\},\$\{musicboxLibrary\}\)`/);
  assert.match(styleBlock, /const mintAll=`:is\(\$\{mintPlay\},\$\{mintLibrary\}\)`/);
  assert.match(styleBlock, /overflow:visible!important;contain:layout style!important/);
  assert.match(styleBlock, /\$\{mintAll\}>\.body>\.selene-velvet-navigation/);
  assert.match(styleBlock, /\$\{musicboxAll\}>\.body>\.selene-velvet-navigation/);
  assert.match(styleBlock, /\$\{mintSettingsOpen\}>\.settings-panel\[style\*="display: block"\]\{\s*inset:52px 11px 74px 11px!important/);
  assert.match(styleBlock, /\$\{musicboxSettingsOpen\}>\.settings-panel\[style\*="display: block"\]\{\s*inset:52px 12px 72px 12px!important/);
  assert.match(styleBlock, /\[data-musicbox-theme=starry-lullaby\]/);
  assert.match(source, /DOC\.getElementById\(`\$\{ID\}-storybook-style`\)\?\.remove\(\)/);
});

test('syncStorybookLayout reparents and restores controls cleanly across skins and views', () => {
  function makeNode(cls = '') {
    const classes = new Set(cls.split(/\s+/).filter(Boolean));
    const node = {
      className: cls,
      textContent: '',
      parentElement: null,
      children: [],
      attributes: new Map(),
      style: {
        _map: new Map(),
        setProperty(k, v) { this._map.set(k, v); },
      },
      classList: {
        _set: classes,
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        toggle(c, force) { force ? this._set.add(c) : this._set.delete(c); },
        contains(c) { return this._set.has(c); },
      },
      matches: sel => sel.split(',').some(part => part.trim().split('.').filter(Boolean).every(c => classes.has(c))),
      setAttribute(k, v) { this.attributes.set(k, String(v)); },
      append(...nodes) {
        for (const n of nodes) {
          if (!n) continue;
          if (n.parentElement) n.parentElement.children = n.parentElement.children.filter(c => c !== n);
          n.parentElement = this;
          this.children.push(n);
        }
      },
      prepend(...nodes) {
        for (const n of [...nodes].reverse()) {
          if (!n) continue;
          if (n.parentElement) n.parentElement.children = n.parentElement.children.filter(c => c !== n);
          n.parentElement = this;
          this.children.unshift(n);
        }
      },
      insertBefore(n, ref) {
        if (!n) return;
        if (n.parentElement) n.parentElement.children = n.parentElement.children.filter(c => c !== n);
        n.parentElement = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx >= 0) this.children.splice(idx, 0, n);
        else this.children.push(n);
      },
      querySelector(sel) {
        const want = sel.split('>').pop().trim();
        const walk = root => {
          for (const ch of root.children) {
            if (want.startsWith('.') && ch.classList.contains(want.slice(1))) return ch;
            if (want === 'input' && ch.className === 'input') return ch;
            if (want === 'b' && ch.className === 'b') return ch;
            const found = walk(ch);
            if (found) return found;
          }
          return null;
        };
        if (sel === '.selene-player-head>b') return headTitle;
        return walk(this);
      },
    };
    return node;
  }

  const player = makeNode('skin-mint');
  const head = makeNode('selene-player-head');
  const headTitle = makeNode('b');
  head.append(headTitle);
  const body = makeNode('body');
  const now = makeNode('now');
  const disc = makeNode('selene-orbit-disc');
  const meta = makeNode('selene-now-meta');
  const reason = makeNode('reason');
  const mintOps = makeNode('selene-mint-meta-ops');
  meta.append(reason, mintOps);
  const fav = makeNode('current-favorite');
  const openLyrics = makeNode('selene-open-synced-lyrics');
  const boxBubble = makeNode('selene-musicbox-bubble-stage');
  const boxOrb = makeNode('selene-musicbox-orb');
  boxBubble.append(boxOrb);
  now.append(boxBubble, disc, meta, fav, openLyrics);

  const controls = makeNode('controls');
  const progress = makeNode('progress');
  progress.value = '420';
  const moonProg = makeNode('selene-moonlight-progress');
  const boxSlider = makeNode('selene-musicbox-slider');
  const mintSlider = makeNode('selene-mint-slider');
  controls.append(progress, moonProg, boxSlider, mintSlider);

  const time = makeNode('time');
  const volume = makeNode('volume');
  const volumeInput = makeNode('input');
  const knobWrap = makeNode('selene-mint-knob-wrap');
  volume.append(volumeInput, knobWrap);

  const anchor = makeNode('selene-mag-progress');
  const mintBubble = makeNode('selene-mint-bubble');
  const waveBox = makeNode('selene-mint-wave-box');
  mintBubble.append(waveBox);
  const mintDeck = makeNode('selene-mint-deck');
  const boxTrack = makeNode('selene-musicbox-progress-track');
  const boxDeck = makeNode('selene-musicbox-controls-card');

  body.append(now, controls, time, volume, anchor, mintBubble, mintDeck, boxTrack, boxDeck);
  player.append(head, body);

  const init = new Function(
    'settings', 'audio', 'updateCurrentFavorite', 'updatePlayMode', 'renderStorybookLyrics', 'activeLyricIndex',
    `let syncStorybookLayout, syncStorybookBanner;
     ${section('  function syncStorybookVolume(player){', '  function syncStorybookAppearance(player){')}
     return syncStorybookLayout;`,
  )({ volume: 0.7 }, { currentTime: 0 }, () => {}, () => {}, () => {}, () => 0);

  init(player);
  assert.equal(progress.parentElement, waveBox);
  assert.equal(controls.parentElement, mintDeck);
  assert.equal(volumeInput.parentElement, knobWrap);
  assert.equal(fav.parentElement, mintOps);
  assert.equal(time.parentElement, meta);
  assert.equal(mintOps.parentElement, meta);

  // Switch to musicbox playing view
  player.classList.remove('skin-mint');
  player.classList.add('skin-musicbox');
  init(player);
  assert.equal(disc.parentElement, boxOrb);
  assert.equal(progress.parentElement, boxTrack);
  assert.equal(controls.parentElement, boxDeck);
  assert.equal(fav.parentElement, controls);
  assert.equal(time.parentElement, body);
  assert.equal(mintOps.parentElement, meta);

  // Switching back never places song metadata inside the decorative orb.
  player.classList.remove('skin-musicbox');
  player.classList.add('skin-mint');
  init(player);
  assert.equal(disc.parentElement, now);
  assert.equal(time.parentElement, meta);
  assert.equal(fav.parentElement, mintOps);
  assert.equal(mintOps.parentElement, meta);
  player.classList.remove('skin-mint');
  player.classList.add('skin-musicbox');
  init(player);

  // Enter library view: layout controls return to clean resting positions
  player.classList.add('velvet-library');
  init(player);
  assert.equal(disc.parentElement, now);
  assert.equal(progress.parentElement, controls);
  assert.equal(controls.parentElement, body);
  assert.equal(volumeInput.parentElement, volume);
  assert.equal(fav.parentElement, now);
});

test('full player runtime boots cleanly across mint, musicbox, and default skins without ReferenceError', () => {
  for (const skin of ['mint', 'musicbox', 'albumglass', 'winter']) {
    const insertedHead = [];
    function makeEl(tag = 'div', id = '') {
      const classes = new Set();
      const attrs = new Map();
      return {
        tagName: String(tag).toUpperCase(),
        id,
        hidden: false,
        disabled: false,
        checked: false,
        value: '50',
        src: '',
        textContent: '',
        innerHTML: '',
        dataset: new Proxy({}, { get: (t, k) => t[k] ?? '', set: (t, k, v) => { t[k] = String(v); return true; } }),
        style: {
          setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; },
          display: 'none', transform: '', width: '', height: '', colorScheme: '',
        },
        classList: {
          add(...cs) { cs.forEach(c => c && classes.add(c)); },
          remove(...cs) { cs.forEach(c => classes.delete(c)); },
          toggle(c, f) { const on = f === undefined ? !classes.has(c) : !!f; on ? classes.add(c) : classes.delete(c); return on; },
          contains(c) { return classes.has(c); },
        },
        parentElement: null,
        isConnected: true,
        children: [],
        get firstElementChild() { return makeEl('span'); },
        get lastElementChild() { return makeEl('span'); },
        insertAdjacentHTML(pos, html) {
          if (this.tagName === 'HEAD') insertedHead.push(String(html));
        },
        append() {}, prepend() {}, before() {}, after() {},
        appendChild(n) { return n; },
        insertBefore(n) { return n; },
        replaceChildren() {},
        remove() { this.isConnected = false; },
        setAttribute(k, v) { attrs.set(k, String(v)); },
        getAttribute(k) { return attrs.get(k) ?? null; },
        removeAttribute(k) { attrs.delete(k); },
        toggleAttribute(k, f) { f ? attrs.set(k, '') : attrs.delete(k); },
        addEventListener() {}, removeEventListener() {},
        dispatchEvent() { return true; },
        matches() { return false; }, closest() { return null; }, contains() { return false; },
        focus() {}, click() {}, scrollTo() {},
        getBoundingClientRect() { return { left: 10, top: 10, right: 380, bottom: 610, width: 370, height: 600 }; },
        querySelector() { return makeEl('div'); },
        querySelectorAll() { return [makeEl('button')]; },
        elements: new Proxy({}, { get: () => makeEl('input') }),
        play() { return Promise.resolve(); }, pause() {}, load() {},
      };
    }

    const byId = new Map();
    const doc = {
      head: makeEl('head'),
      body: makeEl('body'),
      documentElement: makeEl('html'),
      visibilityState: 'visible',
      createElement: tag => makeEl(tag),
      getElementById: id => {
        if (!byId.has(id)) byId.set(id, makeEl('div', id));
        return byId.get(id);
      },
      querySelector: () => makeEl('div'),
      querySelectorAll: () => [],
      addEventListener() {},
      removeEventListener() {},
    };
    const store = new Map([['safe-music-player-v1', JSON.stringify({ skin, enabled: true })]]);
    const win = {
      document: doc,
      localStorage: {
        getItem: k => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: k => store.delete(k),
      },
      location: { href: 'http://localhost:8000/' },
      navigator: { mediaSession: { setActionHandler() {} }, userAgent: 'Mozilla/5.0' },
      URL, Blob,
      CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
      Event: class { constructor(t) { this.type = t; } },
      MutationObserver: class { observe() {} disconnect() {} },
      ResizeObserver: class { observe() {} disconnect() {} },
      IntersectionObserver: class { observe() {} disconnect() {} },
      Audio: function () { return makeEl('audio'); },
      Image: function () { return makeEl('img'); },
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      getComputedStyle: () => ({ getPropertyValue: () => '', display: 'block', visibility: 'visible', opacity: '1' }),
      setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
      requestAnimationFrame: () => 1, cancelAnimationFrame() {},
      addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
      innerWidth: 1280, innerHeight: 800, console,
    };
    win.window = win;
    win.parent = win;
    win.globalThis = win;

    vm.runInNewContext(source, win, { filename: '纯音乐播放器.js' });
    const state = win.__SELENE_MUSIC_PLAYER__?.getState?.();
    assert.equal(state?.loaded, true, `runtime failed to boot for skin ${skin}`);
    assert.equal(state?.version, JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version);
    const storybookStyle = insertedHead.find(html => html.includes('id="safe-music-player-storybook-style"'));
    assert.ok(storybookStyle, `missing #safe-music-player-storybook-style for skin ${skin}`);
    assert.match(
      storybookStyle,
      /#safe-music-player:is\(\.skin-musicbox,\.skin-mint\):not\(\.mini\):not\(\.immersive\):not\(\.velvet-library\)>\.body>:is\(\.selene-video-inline,\.selene-playback-notice\)/,
    );
    // A comma-separated root followed by a child selector must never apply
    // the child's fixed height, width, display or position to the player itself.
    const shared = '#safe-music-player:is(.skin-musicbox,.skin-mint):not(.mini):not(.immersive)';
    const grouped = ':is(' + shared + ':not(.velvet-library),' + shared + '.velvet-library)';
    assert.ok(storybookStyle.includes(grouped + ' .selene-storybook-set-head img{width:42px!important;height:42px!important;'));
    assert.ok(storybookStyle.includes(grouped + ' .controls input,' + grouped + ' .volume input{'));
    assert.ok(!storybookStyle.includes(shared + ':not(.velvet-library),' + shared + '.velvet-library .selene-storybook-set-head img'));
    assert.match(storybookStyle, /\.selene-orbit-disc>\.selene-player-artwork\[data-artwork-ready\]\[src\]/);
    assert.match(storybookStyle, /\.selene-orbit-disc>\.selene-mint-default,[^\n]*\.selene-orbit-disc>\.selene-musicbox-default\{display:none!important\}/);
    assert.match(storybookStyle, /\.now>\.selene-musicbox-bubble-stage\{display:none!important\}/);
    assert.match(storybookStyle, /\.selene-storybook-lyric-line\{\s*display:flex!important;flex:0 0 auto!important;/);
    assert.match(storybookStyle, /\.selene-storybook-lyrics\{\s*position:relative!important;/);
    assert.doesNotThrow(() => win.__SAFE_MUSIC_CLEANUP__?.());
  }
});

// The actual album cover must not be confused with the first decorative image in .now.
test('storybook artwork and metadata use explicit, stable targets', () => {
  assert.ok(source.includes('<div class="now"><img class="selene-player-artwork"><div class="selene-now-meta">'));
  assert.ok(!source.includes("querySelector('.now img')"));
  assert.ok(source.includes("const img=e.querySelector('.now .selene-player-artwork')"));
  assert.ok(source.includes("const meta=now.querySelector('.selene-now-meta')"));
  assert.ok(source.includes("meta=now.querySelector('.selene-now-meta'),controls"));
});

test('storybook more actions use independent full-width rows and collapse safely', () => {
  const styles = section('  function installStorybookSkins(player){', '  function bindMoonlightStyle(player){');
  assert.ok(styles.includes('${storybookLibrary}>.body>.selene-velvet-heading{\n        display:flex!important;flex:0 0 auto!important;flex-direction:column!important;'));
  assert.match(styles, /\.selene-velvet-heading>\.selene-storybook-banner-copy\{order:0!important/);
  assert.match(styles, /\.selene-velvet-heading>\.selene-velvet-page-tools\{order:1!important/);
  assert.match(styles, /\.selene-velvet-heading>\.actions\{order:2!important;[^\n]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(styles, /\.actions-collapsed \.selene-velvet-heading>\.actions\{display:none!important\}/);
});

test('immersive lyrics hide mint-only seek controls and skin cards wrap long text', () => {
  assert.ok(source.includes('.immersive .controls button.selene-mint-seek{display:none!important}'));
  assert.ok(!source.includes('.immersive .controls button:before,'));
  for (const tag of ['span', 'small']) {
    const rule = source.match(new RegExp('\\.selene-skin-options>button>'+tag+'\\{[^}]+\\}'))?.[0];
    assert.ok(rule?.includes('white-space:normal!important'));
    assert.ok(rule?.includes('overflow-wrap:anywhere!important'));
    assert.ok(rule?.includes('max-width:100%!important'));
  }
});

test('skin cards grow to fit wrapped names and descriptions', () => {
  assert.match(source, /\.selene-skin-options\{[^\n]*grid-auto-rows:max-content!important/);
  assert.match(source, /\.selene-skin-options>button\{[^\n]*grid-template-rows:36px max-content max-content;[^\n]*min-height:120px!important/);
});
test('musicbox decoration images have independent loading and dimensions', () => {
  assert.ok(source.includes(".now .selene-player-artwork:is(:not([data-artwork-ready])"));
  assert.ok(!source.includes(".now img:is(:not([data-artwork-ready])"));
  for (const name of ['tail','bubble']) assert.ok(source.includes("asset(musicboxBase,'"+name+".webp')"));
  assert.match(source, /\.selene-musicbox-tail\{display:block!important;position:absolute!important;/);
  assert.match(source, /\.selene-musicbox-bubble-buddy\{display:block!important;position:absolute!important;/);
});
test('mini mascot uses a single static or animated asset only in its selected state', () => {
  const code = section('  function miniMascotFile(', '  function bindMiniMascot(');
  const choose = new Function(code+'\nreturn miniMascotFile;')();
  assert.equal(choose('round',true,''),'');
  assert.equal(choose('dog',true,''),'dog-play.webp');
  assert.equal(choose('dog',false,'edge'),'dog-edge-idle.webp');
  assert.equal(choose('chiikawa',true,'edge'),'chiikawa-edge-play.webp');
  assert.equal(choose('chiikawa',true,'edge',true),'chiikawa-edge-idle.webp');
  assert.match(source, /attributeFilter:\['class','data-mini-shape','data-mini-dock','hidden'\]/);
  assert.match(source, /miniMascotCleanup\?\.\(\);miniMascotCleanup=null/);
});

test('custom mini mascots never reveal Selene while changing play or docking states', () => {
  assert.match(source, /\.mini:is\(\[data-mini-shape=dog\],\[data-mini-shape=chiikawa\]\) \.selene-mini-art\{display:none!important\}/);
  assert.ok(!source.includes('.mini-cover-shell:has(.selene-mini-mascot:not([data-artwork-ready])) .selene-mini-art'));
  const binding=section('  function bindMiniMascot(player){','  let miniTapTimer=0;');
  assert.ok(binding.includes("if(image.getAttribute('src')!==url.href)image.setAttribute('src',url.href)"));
  assert.ok(!binding.includes('setArtworkSource(image,url.href)'));
});

test('winter night trio uses a precise silhouette mask without changing the sticker or animation', () => {
  assert.match(source, /const winterTrioMask=svgBackground\("<svg[^\n]+viewBox=\\"0 0 433 205\\"/);
  assert.ok(source.includes(`\${winterPlaying}[data-winter-theme=night] .winter-trio>span{mask:\${winterTrioMask} center/contain no-repeat;-webkit-mask:\${winterTrioMask} center/contain no-repeat}`));
  assert.ok(source.includes("background:\${winterArt('trio_dance')} center/contain no-repeat"));
  assert.ok(source.includes('animation:selene-winter-trio-bounce 1.8s ease-in-out infinite'));
  assert.ok(!source.includes('winter-sticker-edge'));
});
