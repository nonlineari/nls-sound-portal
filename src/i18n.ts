'use client';

export type Lang = 'en' | 'ja' | 'zh';

export {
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
  normalizeLang,
} from './i18n.js';
