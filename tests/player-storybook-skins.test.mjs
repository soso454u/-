import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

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
  assert.match(styleBlock, /const musicboxAll=`\$\{musicboxPlay\},\$\{musicboxLibrary\}`/);
  assert.match(styleBlock, /const mintAll=`\$\{mintPlay\},\$\{mintLibrary\}`/);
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
        if (sel.includes(':not(')) return meta;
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
  const meta = makeNode('meta');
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

  // Switch to musicbox playing view
  player.classList.remove('skin-mint');
  player.classList.add('skin-musicbox');
  init(player);
  assert.equal(disc.parentElement, boxOrb);
  assert.equal(progress.parentElement, boxTrack);
  assert.equal(controls.parentElement, boxDeck);
  assert.equal(fav.parentElement, controls);

  // Enter library view: layout controls return to clean resting positions
  player.classList.add('velvet-library');
  init(player);
  assert.equal(disc.parentElement, now);
  assert.equal(progress.parentElement, controls);
  assert.equal(controls.parentElement, body);
  assert.equal(volumeInput.parentElement, volume);
  assert.equal(fav.parentElement, now);
});
