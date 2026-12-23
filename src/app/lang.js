import WORDS from './words';

export const LANGS = [['de', 'DE', 'Deutsch'], ['ar', 'ع', 'العربية'], ['en', 'EN', 'English']];
const KEY = 'gk_lang';
const saved = localStorage.getItem(KEY);
export const LANG = LANGS.some(([k]) => k === saved) ? saved : 'de';
export const DIR = LANG === 'ar' ? 'rtl' : 'ltr';
export const END = LANG === 'ar' ? 'left' : 'right';
export const START = LANG === 'ar' ? 'right' : 'left';
document.documentElement.lang = LANG;
document.documentElement.dir = DIR;

const word = (key) => (LANG === 'ar' ? undefined : WORDS[key]?.[LANG === 'en' ? 1 : 0]);

// T('عرض {0}', number) gives the text in the chosen language.
export function T(text, ...values) {
  const key = text.trim();
  const hit = word(key);
  const out = hit === undefined ? text : text.replace(key, () => hit);
  return values.length ? out.replace(/\{(\d)\}/g, (_, i) => values[i]) : out;
}

// Messages of the server arrive in Arabic, some of them with a name or a list inside.
const PATTERNS = Object.keys(WORDS).filter((k) => k.includes('{0}') && !k.includes('{1}')).map((k) => [k, new RegExp(`^${k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{0}', '([\\s\\S]+)')}$`)]);
export function fromServer(text) {
  if (!text || LANG === 'ar') return text;
  if (word(text.trim()) !== undefined) return T(text);
  for (const [key, re] of PATTERNS) {
    const m = text.match(re);
    if (m) return T(key, m[1].split('، ').map((x) => T(x)).join(', '));
  }
  return text;
}

// Names of services, properties and extras, and the lines of a calculation.
export const nameOf = (x) => (LANG === 'ar' ? x.ar : LANG === 'en' ? x.en || x.de : x.de) || x.de;
export const lineOf = (l) => (LANG === 'ar' ? l.ar : LANG === 'en' ? l.en : l.desc) || l.desc;

// Set while a form has entries that are not stored anywhere yet.
export const unsaved = { on: false };
export function setLang(lang) {
  localStorage.setItem(KEY, lang);
  sessionStorage.setItem('gk_no_splash', '1');
  window.location.reload();
}
