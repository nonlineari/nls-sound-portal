/**
 * Visualist locales: English, Japanese, Chinese.
 * For livecoding artists, DJ gamers, and Visualists.
 */
export const LANGS = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'zh', label: 'Chinese', native: '中文' },
];

export const STRINGS = {
  en: {
    title: 'nls-sound-portal · Visualist live audio',
    kicker: 'NLS · Visualist · livecoding · DJ · gamer · MIT',
    heading: 'Client-only sound portal',
    audience:
      'A Visualist overlay for livecoding artists and DJ gamers — sound, MIDI, and picture in one session.',
    card1:
      'This page is static HTML — the RSC analogue. It does not create an AudioContext.',
    card1meta:
      'The overlay below is the client injector: one graph for the session, MIDI or keys <kbd>A</kbd>–<kbd>K</kbd>, analyser strip. Arm after a click (autoplay policy). HTTPS required for Web MIDI.',
    card2dropins:
      'Drop-ins for Next.js: <code>src/useSoundPortal.ts</code> · <code>src/SoundLiveInjector.tsx</code> · <code>src/sound-processor.js</code>',
    repo: 'github.com/nonlineari/nls-sound-portal',
    arm: 'Arm live audio',
    audioIdle: 'AudioContext idle (client only)',
    audioRunning: 'AudioContext running',
    midiOff: 'MIDI off',
    midiUnavailable: 'Web MIDI unavailable — keys A–K',
    midiNone: 'MIDI: no inputs — keys A–K',
    midiOn: 'MIDI {names}',
    chatPlaceholder: 'chat during play…',
    visualist: 'Visualist',
    livecoding: 'Livecoding',
    dj: 'DJ',
    gamer: 'Gamer',
    lang: 'Language',
  },
  ja: {
    title: 'nls-sound-portal · ヴィジュアリスト ライブ音声',
    kicker: 'NLS · ヴィジュアリスト · ライブコーディング · DJ · ゲーマー · MIT',
    heading: 'クライアント専用サウンドポータル',
    audience:
      'ライブコーディングのアーティストと DJ ゲーマーのためのヴィジュアリスト・オーバーレイ。音・MIDI・映像をひとつのセッションに。',
    card1:
      'このページは静的 HTML です（RSC 相当）。AudioContext は作りません。',
    card1meta:
      '下のオーバーレイがクライアント注入です。セッションごとに一つのグラフ、MIDI またはキー <kbd>A</kbd>–<kbd>K</kbd>、アナライザー。クリック後に有効化（自動再生ポリシー）。Web MIDI には HTTPS が必要です。',
    card2dropins:
      'Next.js 用ドロップイン：<code>src/useSoundPortal.ts</code> · <code>src/SoundLiveInjector.tsx</code> · <code>src/sound-processor.js</code>',
    repo: 'github.com/nonlineari/nls-sound-portal',
    arm: 'ライブ音声を有効化',
    audioIdle: 'AudioContext 待機（クライアントのみ）',
    audioRunning: 'AudioContext 動作中',
    midiOff: 'MIDI オフ',
    midiUnavailable: 'Web MIDI 非対応 — キー A–K',
    midiNone: 'MIDI：入力なし — キー A–K',
    midiOn: 'MIDI {names}',
    chatPlaceholder: 'プレイ中チャット…',
    visualist: 'ヴィジュアリスト',
    livecoding: 'ライブコーディング',
    dj: 'DJ',
    gamer: 'ゲーマー',
    lang: '言語',
  },
  zh: {
    title: 'nls-sound-portal · 视听主义 Visualist 现场音频',
    kicker: 'NLS · 视听主义 · 现场编程 · DJ · 玩家 · MIT',
    heading: '仅客户端声音门户',
    audience:
      '面向现场编程艺术家与 DJ 玩家的视听主义（Visualist）叠加层——在同一场次里同时处理声音、MIDI 与画面。',
    card1: '本页是静态 HTML（对应 RSC）。不会创建 AudioContext。',
    card1meta:
      '下方叠加层才是客户端注入：整场会话一个音频图、MIDI 或按键 <kbd>A</kbd>–<kbd>K</kbd>、分析器条。点击后启用（自动播放策略）。Web MIDI 需要 HTTPS。',
    card2dropins:
      'Next.js 接入文件：<code>src/useSoundPortal.ts</code> · <code>src/SoundLiveInjector.tsx</code> · <code>src/sound-processor.js</code>',
    repo: 'github.com/nonlineari/nls-sound-portal',
    arm: '启用现场音频',
    audioIdle: 'AudioContext 空闲（仅客户端）',
    audioRunning: 'AudioContext 运行中',
    midiOff: 'MIDI 关闭',
    midiUnavailable: '无 Web MIDI — 请用按键 A–K',
    midiNone: 'MIDI：无输入 — 请用按键 A–K',
    midiOn: 'MIDI {names}',
    chatPlaceholder: '游戏中对话…',
    visualist: '视听主义 Visualist',
    livecoding: '现场编程',
    dj: 'DJ',
    gamer: '玩家',
    lang: '语言',
  },
};

const STORAGE = 'nls-sound-portal-lang';
const HTML_LANG = { en: 'en', ja: 'ja', zh: 'zh-Hans' };

let current = 'en';
const listeners = new Set();

export function normalizeLang(code) {
  const raw = String(code || '').toLowerCase();
  if (raw.startsWith('ja')) return 'ja';
  if (raw.startsWith('zh')) return 'zh';
  if (raw.startsWith('en')) return 'en';
  return '';
}

export function detectLang() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const fromQ = normalizeLang(q);
    if (fromQ) return fromQ;
  } catch {
    /* no location */
  }
  try {
    const saved = normalizeLang(localStorage.getItem(STORAGE));
    if (saved) return saved;
  } catch {
    /* no storage */
  }
  if (typeof navigator !== 'undefined') {
    const list = navigator.languages || [navigator.language];
    for (const item of list) {
      const hit = normalizeLang(item);
      if (hit) return hit;
    }
  }
  return 'en';
}

export function t(key, vars, lang) {
  const pack = STRINGS[lang || current] || STRINGS.en;
  let out = pack[key] != null ? pack[key] : STRINGS.en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replaceAll('{' + k + '}', String(v));
    }
  }
  return out;
}

export function getLang() {
  return current;
}

export function onLang(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applyI18n(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope) return;
  scope.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  scope.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
  scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
  if (typeof document !== 'undefined') {
    document.documentElement.lang = HTML_LANG[current] || 'en';
    document.title = t('title');
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === current ? 'true' : 'false');
    });
  }
}

export function setLang(code) {
  const next = normalizeLang(code) || 'en';
  current = next;
  try {
    localStorage.setItem(STORAGE, next);
  } catch {
    /* ignore */
  }
  try {
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
  } catch {
    /* ignore */
  }
  applyI18n();
  listeners.forEach((fn) => fn(next));
  return next;
}

export function bindLangSwitcher(root) {
  const scope = root || (typeof document !== 'undefined' ? document : null);
  if (!scope) return;
  scope.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
  });
}

export function bootI18n() {
  current = detectLang();
  applyI18n();
  bindLangSwitcher();
}

if (typeof window !== 'undefined') {
  window.NLSSoundI18n = {
    LANGS,
    STRINGS,
    t,
    setLang,
    getLang,
    detectLang,
    applyI18n,
    bindLangSwitcher,
    bootI18n,
    onLang,
  };
}
