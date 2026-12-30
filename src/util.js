export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const LOCKED = /claude|anthropic/i.test(location.hostname);
const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem('wonders360.' + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('wonders360.' + k, JSON.stringify(v)); } catch (e) {} },
};
let LANG = store.get('lang', 'bi');
export const lang = () => LANG;
export const setLang = l => { LANG = l; store.set('lang', l); };
export const T1 = (zh, en) => LANG === 'en' ? en : zh;
export const P = ([zh, en]) => LANG === 'en' ? en : zh;
export const NB = ([zh, en]) => LANG === 'zh' ? esc(zh) : LANG === 'en' ? esc(en) : `${esc(zh)} <span class="en">${esc(en)}</span>`;
export const DESC = ([zh, en], cls = '') => {
  const one = (t, c) => `<p class="${c}">${esc(t)}</p>`;
  return LANG === 'zh' ? one(zh, cls) : LANG === 'en' ? one(en, cls) : one(zh, cls) + one(en, cls + ' enp');
};
export const year = (y, short) => y < 0 ? (LANG === 'en' ? `${-y} BC` : `${short ? '前' : '公元前'} ${-y}`) : (LANG === 'en' ? `AD ${y}` : `${short ? '' : '公元 '}${y}`);
