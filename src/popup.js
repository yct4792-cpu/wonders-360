/* Links open in a window inside the app (shared with World Explorer 360 and Dinosaur 360).
   Wikipedia: an in-app reader. Maps: OpenStreetMap's embeddable map. YouTube: the embedded player. */
import {$, esc, T1, lang, LOCKED} from './util.js';

const popEl = document.createElement('div');
popEl.id = 'pop'; popEl.hidden = true;
popEl.innerHTML = `<div class="psheet" role="dialog" aria-modal="true"><div class="shead"><button type="button" id="pBack" hidden>‹</button><h3 id="pTitle"></h3><button type="button" id="pClose">✕</button></div><div id="pBody"></div></div>`;
document.body.appendChild(popEl);
let popStack = [], popRun = 0, popFocus = null;
export const popOpen = () => !popEl.hidden;
function popShow(entry) {
  if (popEl.hidden) popFocus = document.activeElement;
  popStack.push(entry); popEl.hidden = false; popDraw(); $('#pClose').focus({preventScroll: true});
}
function popDraw() {
  const e = popStack[popStack.length - 1], body = $('#pBody'), run = ++popRun;
  $('#pTitle').textContent = e.title; $('#pBack').hidden = popStack.length < 2;
  $('#pBack').setAttribute('aria-label', T1('返回', 'Back')); $('#pClose').setAttribute('aria-label', T1('关闭', 'Close'));
  body.className = ''; body.innerHTML = ''; body.scrollTop = 0;
  e.draw(body, () => run === popRun && !popEl.hidden);
}
export function closePop() { if (popEl.hidden) return; popEl.hidden = true; popStack = []; popRun++; $('#pBody').innerHTML = ''; if (popFocus && popFocus.isConnected) popFocus.focus({preventScroll: true}); }
$('#pClose').onclick = closePop;
$('#pBack').onclick = () => { popStack.pop(); popDraw(); };
popEl.addEventListener('click', e => { if (e.target === popEl) closePop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !popEl.hidden) { e.stopImmediatePropagation(); closePop(); } }, true);
const outLink = (url, label) => `<a class="chip" data-out href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
const lockedNote = () => T1('此预览环境不允许在窗口内加载外部网页；安装后的应用或网页版可以正常使用。', 'This preview does not allow outside pages inside the window. It works in the installed app or the web address.');

export function popFrame(title, src, {outside = src, note, cls = ''} = {}) {
  popShow({title, draw(body) {
    if (LOCKED) { body.innerHTML = `<div class="pmsg"><p>${lockedNote()}</p>${outLink(outside, T1('在外部打开', 'Open outside'))}</div>`; return; }
    if (location.protocol === 'file:' && /youtube/.test(src)) { body.innerHTML = `<div class="pmsg"><p>${T1('YouTube 无法在下载的文件中播放；安装后的应用或网页版可以播放。', 'YouTube does not play inside a downloaded file. It plays in the installed app or the web address.')}</p>${outLink(outside, T1('在外部打开', 'Open outside'))}</div>`; return; }
    body.className = 'pframe';
    body.innerHTML = `<iframe class="${cls}" src="${esc(src)}" title="${esc(title)}" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <div class="pfoot"><span class="small muted">${esc(note || T1('页面空白？部分网站不允许在应用内显示。', 'Blank page? Some sites refuse to be shown inside an app.'))}</span>${outLink(outside, T1('在外部打开', 'Open outside'))}</div>`;
  }});
}
export function popMap(lat, lon, z, title) {
  const dx = Math.min(170, 260 / 2 ** z), dy = Math.min(80, dx * .7);
  const bbox = [Math.max(-180, lon - dx), Math.max(-85, lat - dy), Math.min(180, lon + dx), Math.min(85, lat + dy)].map(n => n.toFixed(4)).join(',');
  popFrame(title, `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lon}`, {outside: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${z}/${lat}/${lon}`, note: T1('地图：© OpenStreetMap 贡献者。可拖动和缩放。', 'Map: © OpenStreetMap contributors. Drag and pinch to explore.')});
}
export const popVideo = (id, title) => popFrame(title, 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id), {outside: 'https://www.youtube.com/watch?v=' + encodeURIComponent(id), cls: 'video', note: T1('YouTube 视频', 'YouTube video')});

/* ----- real photographs from the Wikipedia article (Wikimedia Commons) ----- */
export function popImage(src, title, page) {
  popShow({title, draw(body) { body.innerHTML = `<div class="photo"><img src="${esc(src)}" alt="${esc(title)}"><p class="src">${esc(title)}<br>${T1('图片来自维基共享资源，版权与说明见来源页。', 'From Wikimedia Commons; see the source page for credit and licence.')}</p>${page ? outLink(page, T1('来源页', 'Source page')) : ''}</div>`; }});
}
const photoCache = new Map();
export async function photos(title) {
  if (photoCache.has(title)) return photoCache.get(title);
  const j = await wjson(wapi('en') + '&action=query&redirects=1&generator=images&gimlimit=60&prop=imageinfo&iiprop=url%7Cmime&iiurlwidth=900&titles=' + encodeURIComponent(title));
  const list = ((j.query && j.query.pages) || []).map(p => ({name: p.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), info: p.imageinfo && p.imageinfo[0]}))
    .filter(p => p.info && p.info.mime === 'image/jpeg' && /^https:\/\/upload\.wikimedia\.org\//.test(p.info.thumburl || ''))
    .slice(0, 12).map(p => ({name: p.name, src: p.info.thumburl, page: p.info.descriptionurl}));
  photoCache.set(title, list);
  return list;
}

/* ----- Wikipedia reader ----- */
const artCache = new Map();
const SKIPNS = /^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|主题|讨论|用户)[:：]/i;
const wapi = l => `https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
async function wjson(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try { const r = await fetch(url, {signal: c.signal}); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(t); }
}
async function findTitle(l, q) {
  let j = await wjson(wapi(l) + '&action=query&redirects=1&titles=' + encodeURIComponent(q));
  const p = j.query && j.query.pages && j.query.pages[0];
  if (p && !p.missing && !p.invalid) return {lang: l, title: p.title, closest: false};
  j = await wjson(wapi(l) + '&action=query&list=search&srlimit=1&srsearch=' + encodeURIComponent(q));
  const hit = j.query && j.query.search && j.query.search[0];
  if (!hit) throw new Error('notfound');
  return {lang: l, title: hit.title, closest: true};
}
async function article(l, q, auto) {
  const key = l + '|' + lang() + '|' + auto + '|' + q;
  if (artCache.has(key)) return artCache.get(key);
  let f = await findTitle(l, q);
  if (auto && lang() !== 'en' && f.lang === 'en') {
    try {
      const j = await wjson(wapi('en') + '&action=query&redirects=1&prop=langlinks&lllang=zh&titles=' + encodeURIComponent(f.title));
      const x = j.query.pages[0].langlinks; if (x) f = {lang: 'zh', title: x[0].title, closest: f.closest};
    } catch (e) {}
  }
  const j = await wjson(wapi(f.lang) + '&action=parse&prop=text&redirects=1&disableeditsection=1&disablelimitreport=1' + (f.lang === 'zh' ? '&variant=zh-cn&uselang=zh-cn' : '') + '&page=' + encodeURIComponent(f.title));
  if (!j.parse) throw new Error('parse');
  const res = {title: String(j.parse.title), html: cleanArticle(j.parse.text, f.lang), lang: f.lang, closest: f.closest};
  artCache.set(key, res);
  return res;
}
/* keep text, tables, pictures and links to other articles; drop everything else */
function cleanArticle(html, l) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,base,iframe,frame,object,embed,form,input,button,select,textarea,noscript,template,svg,math,audio,video,source,map,area,.mw-editsection,.navbox,.vertical-navbox,.sistersitebox,.metadata,.ambox,.mbox-small,sup.reference,.mw-references-wrap,.reflist,.references,.mw-empty-elt,.noprint,.portalbox,.authority-control,[style*="display:none"],[style*="display: none"]').forEach(n => n.remove());
  const keep = new Set(['colspan', 'rowspan', 'alt']);
  doc.body.querySelectorAll('*').forEach(n => {
    const href = n.tagName === 'A' ? n.getAttribute('href') || '' : '', src = n.tagName === 'IMG' ? n.getAttribute('src') || '' : '', table = n.tagName === 'TABLE';
    for (const a of [...n.attributes]) if (!keep.has(a.name.toLowerCase())) n.removeAttribute(a.name);
    if (n.tagName === 'A') {
      let t = ''; try { t = href.startsWith('/wiki/') ? decodeURIComponent(href.slice(6).split('#')[0]).replace(/_/g, ' ') : ''; } catch (e) {}
      if (t && !SKIPNS.test(t)) { n.setAttribute('href', '#'); n.setAttribute('data-wl', l); n.setAttribute('data-wt', t); }
    }
    if (n.tagName === 'IMG') {
      const u = src.startsWith('//') ? 'https:' + src : src;
      if (/^https:\/\/upload\.wikimedia\.org\//.test(u)) { n.setAttribute('src', u); n.setAttribute('loading', 'lazy'); } else n.remove();
    }
    if (table) { const w = doc.createElement('div'); w.className = 'scroll'; n.replaceWith(w); w.appendChild(n); }
  });
  return doc.body.innerHTML;
}
export function popWiki(q, l = 'en', auto = true) {
  const outside = `https://${l}.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`;
  popShow({title: q, draw(body, live) {
    if (LOCKED) { body.innerHTML = `<div class="pmsg"><p>${lockedNote()}</p>${outLink(outside, T1('在外部打开', 'Open outside'))}</div>`; return; }
    body.innerHTML = `<div class="pmsg muted">${T1('正在从维基百科载入…', 'Loading from Wikipedia…')}</div>`;
    article(l, q, auto).then(a => {
      if (!live()) return;
      $('#pTitle').textContent = a.title;
      body.innerHTML = `${a.closest ? `<p class="callout small">${T1('最接近的搜索结果，可能并非同一对象。', 'Closest search match; it may not be the same subject.')}</p>` : ''}<div class="article">${a.html}</div><p class="src">${T1('内容来自维基百科（CC BY-SA），已省略参考文献。', 'From Wikipedia, CC BY-SA. References are left out.')}</p>`;
    }).catch(() => { if (live()) body.innerHTML = `<div class="pmsg"><p>${T1('无法载入条目，请检查网络。', 'The article could not be loaded. Check your connection.')}</p>${outLink(outside, T1('在外部打开', 'Open outside'))}</div>`; });
  }});
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-wt]');
  if (!a) return;
  e.preventDefault(); popWiki(a.dataset.wt, a.dataset.wl, false);
});
