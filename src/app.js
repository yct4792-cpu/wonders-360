import {$, $$, esc, store, lang, setLang, T1, NB, P, DESC, year} from './util.js';
import {popWiki, popMap, photos, popImage, popFrame, closePop} from './popup.js';
import {Viewer} from './viewer.js';
import {Lab, METHODS, KNOWN, HEIGHT} from './lab.js';
import {WONDERS, CATS} from '../data/wonders.js';
import {Walk} from './walk/walk.js';
import {SITES} from './sites/index.js';

const view = $('#view'), W = id => WONDERS.find(w => w.id === id), IMG = window.IMG || {}, CUT = window.CUTS || {};
const CCOL = ['#c8861d', '#b83a2e', '#2f6f9f', '#2f7a5a'];
const EV = [['已证实', 'Established'], ['很可能', 'Likely'], ['有争论', 'Debated'], ['不成立', 'Rejected']], EVC = ['#3f8f4a', '#c99a1c', '#c4502f', '#8a857a'];
const evTag = n => `<span class="ev ev${n}">${esc(P(EV[n]))}</span>`;
const legend = () => `<div class="legend">${[0, 1, 2, 3].map(evTag).join('')}</div>`;
let viewer = null, failed = false, lab = null, loaded = null;
function getViewer() { if (!viewer && !failed) { try { viewer = new Viewer(); } catch (e) { failed = true; } } return viewer; }
let walk = null;
function leaveStage() { if (walk) walk.destroy(); if (viewer) { viewer.unmount(); viewer.clear(); viewer.H = undefined; } loaded = null; lab = null; }
const num = n => n.toLocaleString(lang() === 'zh' ? 'zh-CN' : 'en-US', {maximumFractionDigits: 1});
const metres = h => `${num(h)} ${T1('米', 'm')}`;
const tile = w => `<a class="tile" href="#w-${w.id}"><img src="${IMG[w.id] || ''}" alt="" loading="lazy"><span><b>${NB(w.name)}</b><small>${esc(P(w.place))} · ${esc(year(w.year, true))}</small></span></a>`;

/* ---------- walking inside, and full page for the 3D stages ---------- */
function enter(id, st) {
  if (walk) walk.destroy();
  if (viewer) viewer.stop();
  st.classList.add('walking'); walk = new Walk(SITES[id]);
  window.__walk = walk; walk.mount(st, {onClose: () => { walk = null; st.classList.remove('walking'); if (viewer && st.isConnected) viewer.start(); }});
  st.scrollIntoView({block: 'start'});
}
const walkBtn = () => `<button type="button" class="walkbtn" data-walk>🚶 ${T1('走进去', 'Walk inside')}</button>`;
const fullBtn = () => `<button type="button" data-full aria-label="${T1('全屏', 'Expand')}">⛶</button>`;
function expand(st, on) {
  st.classList.toggle('full', on); document.documentElement.classList.toggle('stage-full', on);
  const b = $('[data-full]', st); if (b) { b.textContent = on ? '✕' : '⛶'; b.setAttribute('aria-label', on ? T1('关闭全屏', 'Close') : T1('全屏', 'Expand')); }
  try { if (on) { const x = (st.requestFullscreen || st.webkitRequestFullscreen)?.call(st); x?.catch?.(() => {}); } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
  if (viewer) setTimeout(() => viewer.resize(), 80);
}
view.addEventListener('click', e => { const b = e.target.closest('[data-full]'); if (b) { const st = b.closest('.stage'); expand(st, !st.classList.contains('full')); } });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $$('.stage.full').forEach(st => expand(st, false)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.stage.full').forEach(st => expand(st, false)); });

/* ---------- home ---------- */
function home() {
  view.innerHTML = `<div class="page">
    <div class="hero"><div class="stage tall" id="hero"></div>
      <div class="htext"><div class="kicker">${T1('3D 建造实验室', '3D building lab')}</div>
      <h1>${lang() === 'en' ? 'How did ancient people build pyramids without modern machinery?' : '没有现代机械，古人怎么建起金字塔？'}${lang() === 'bi' ? '<small>How did ancient people build pyramids without modern machinery?</small>' : ''}</h1>
      <p class="muted">${T1('看它一层层长高，逐个试 9 种说法，哪些有证据、哪些只是猜想一眼分清。', 'Watch it rise, try nine ideas one by one, and see at a glance which have evidence and which are guesses.')}</p>
      <a class="btn" href="#build">🏗️ ${T1('进实验室', 'Open the lab')}</a></div></div>
    ${CATS.map((c, i) => `<h2 class="sec">${NB(c)}</h2><div class="grid two">${WONDERS.filter(w => w.cat === i).map(tile).join('')}</div>`).join('')}
    <details class="note"><summary>${T1('模型和文字有多可靠？', 'How reliable are the models and text?')}</summary><p>${T1('3D 模型是按大致尺寸做的简化示意，不是测绘；已消失的奇迹外形是想象。建造说法标了依据程度。文字由 AI 整理；主要数字抽查过网上资料，其余没有逐条查证。', 'The 3D models are simplified to rough proportions, not surveys; lost wonders are imagined. Building ideas are labelled by how firm they are. The text was written by AI; main figures were spot-checked online, the rest not line by line.')}</p>${legend()}</details>
    <details class="note"><summary>${T1('人物模型的来源', 'Credits for the people')}</summary><p>${T1('人物模型和动作来自 Microsoft Rocketbox（MIT 许可），衣服是另外做的。', 'People and their movements come from Microsoft Rocketbox (MIT licence); the clothes were made separately.')}</p><p class="muted" style="white-space:pre-wrap">MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</p></details>
  </div>`;
  startLab($('#hero'), true);
}
function startLab(st, tour) {
  const v = getViewer();
  if (!v) { st.style.background = `url(${IMG.giza}) center/cover`; return; }
  setTimeout(() => {
    if (!st.isConnected) return;
    lab = new Lab(v); lab.method = tour ? 'straight' : store.get('method', 'straight'); lab.p = tour ? .5 : store.get('p', .45);
    lab.open(); v.mount(st); v.auto = tour; lab.rebuild();
  }, 30);
}

/* ---------- the list ---------- */
let cat = -1, sort = 'cat', q = '';
function all() {
  view.innerHTML = `<div class="page"><h1>${T1(`${WONDERS.length} 个世界奇迹与名建筑`, `${WONDERS.length} wonders and landmarks`)}</h1>
    <input type="search" id="q" placeholder="${T1('搜索名字或地点', 'Search a name or place')}" value="${esc(q)}" aria-label="${T1('搜索', 'Search')}">
    <div class="scroller">${[[-1, ['全部', 'All']], ...CATS.map((c, i) => [i, c])].map(([i, c]) => `<button type="button" class="chip" data-cat="${i}">${esc(P(c))}</button>`).join('')}</div>
    <div class="scroller">${[['cat', ['按分类', 'By group']], ['old', ['最古老', 'Oldest first']], ['tall', ['最高', 'Tallest first']]].map(([k, l]) => `<button type="button" class="chip" data-sort="${k}">${esc(P(l))}</button>`).join('')}</div>
    <div class="grid two" id="list" style="margin-top:8px"></div></div>`;
  const draw = () => {
    const k = q.trim().toLowerCase();
    const list = WONDERS.filter(w => (cat < 0 || w.cat === cat) && (!k || [...w.name, ...w.place].join(' ').toLowerCase().includes(k)));
    if (sort === 'old') list.sort((a, b) => a.year - b.year); if (sort === 'tall') list.sort((a, b) => b.h - a.h);
    $('#list').innerHTML = list.map(tile).join('') || `<p class="muted">${T1('没有找到。', 'Nothing found.')}</p>`;
    $$('[data-cat]', view).forEach(b => b.classList.toggle('on', +b.dataset.cat === cat)); $$('[data-sort]', view).forEach(b => b.classList.toggle('on', b.dataset.sort === sort));
  };
  $('#q').oninput = e => { q = e.target.value; draw(); };
  $$('[data-cat]', view).forEach(b => b.onclick = () => { cat = +b.dataset.cat; draw(); });
  $$('[data-sort]', view).forEach(b => b.onclick = () => { sort = b.dataset.sort; draw(); });
  draw();
}

/* ---------- size chart ---------- */
function chart(ids, hpx = 260) {
  const list = ids.map(W), top = Math.max(...list.map(w => w.h), 6);
  /* shrink to fit the screen where that keeps things readable, else scroll */
  const metresWide = list.reduce((s, w) => s + (CUT[w.id] ? CUT[w.id].w / CUT[w.id].h * w.h : top * .2), 0), room = Math.min(view.clientWidth || 360, 1000) - 180;
  const k = Math.max(Math.min(hpx / top, room / metresWide), hpx / top * .6);
  hpx = Math.ceil(top * k);
  const widths = list.map(w => { const c = CUT[w.id]; return c ? Math.max(2, c.w / c.h * w.h * k) : 30; });
  const refs = [{n: ['人 1.7 米', 'Person 1.7 m'], w: Math.max(2, .5 * k), h: Math.max(2, 1.7 * k)}, {n: ['双层巴士 4.4 米', 'Double-decker 4.4 m'], w: Math.max(4, 11 * k), h: Math.max(3, 4.4 * k)}];
  const colW = x => Math.max(52, Math.ceil(x));
  return `<div class="chart"><div class="cols" style="height:${hpx + 6}px">${refs.map(r => `<div class="col" style="width:${colW(r.w)}px"><span class="ref" style="width:${r.w}px;height:${r.h}px"></span></div>`).join('')}${list.map((w, i) => `<div class="col" style="width:${colW(widths[i])}px">${CUT[w.id] ? `<img src="${CUT[w.id].url}" style="width:${widths[i]}px;height:${w.h * k}px" alt="${esc(P(w.name))}">` : ''}</div>`).join('')}</div>
    <div class="names">${refs.map(r => `<div style="width:${colW(r.w)}px">${esc(P(r.n))}</div>`).join('')}${list.map((w, i) => `<div style="width:${colW(widths[i])}px"><b>${esc(P(w.name))}</b><br>${esc(metres(w.h))}</div>`).join('')}</div></div>`;
}
function modern(w) {
  const lines = [];
  if (w.id !== 'petronas') { const r = w.h / 451.9; lines.push(r >= 1 ? T1(`高度是吉隆坡双峰塔的 ${num(r)} 倍。`, `${num(r)} times the height of the Petronas Towers.`) : T1(`高度约为吉隆坡双峰塔（451.9 米）的 ${Math.max(1, Math.round(r * 100))}%。`, `About ${Math.max(1, Math.round(r * 100))}% of the Petronas Towers (451.9 m).`)); }
  const floors = Math.max(1, Math.round(w.h / 3.2)); lines.push(T1(`大约相当于 ${num(floors)} 层住宅楼。`, `Roughly as tall as a ${num(floors)}-storey block of flats.`));
  if (w.year < 2000) lines.push(T1(`距今约 ${num(2026 - w.year - (w.year < 0 ? 1 : 0))} 年。`, `About ${num(2026 - w.year - (w.year < 0 ? 1 : 0))} years old.`));
  if (w.id === 'giza') lines.push(T1('总重约 600 万吨，大约是哈利法塔自重（约 50 万吨）的 12 倍。', 'At about 6 million tonnes it weighs roughly 12 times the Burj Khalifa (about 500,000 t).'));
  return lines;
}

/* ---------- one wonder ---------- */
function detail(id) {
  const w = W(id); if (!w) return all();
  const i = WONDERS.indexOf(w), prev = WONDERS[(i + WONDERS.length - 1) % WONDERS.length], next = WONDERS[(i + 1) % WONDERS.length];
  view.innerHTML = `<div class="page">
    <div class="small muted">${NB(CATS[w.cat])}</div><h1 style="margin:2px 0 10px">${NB(w.name)}</h1>
    <div class="stage tall" id="st"><div class="stagebtns"><button type="button" id="bAuto" aria-pressed="true">⟳</button><button type="button" id="bIn" aria-label="${T1('放大', 'Zoom in')}">＋</button><button type="button" id="bOut" aria-label="${T1('缩小', 'Zoom out')}">－</button>${fullBtn()}</div>${SITES[id] ? walkBtn() : ''}<p class="cap">${T1('拖动旋转', 'Drag to turn')} · ${T1('3D 示意模型', 'simplified model')}</p></div>
    ${w.note ? `<p class="small muted">ℹ️ ${esc(P(w.note))}</p>` : ''}
    <div class="kv"><div><b>${T1('地点', 'Where')}</b>${esc(P(w.place))}</div><div><b>${T1('年代', 'When')}</b>${esc(P(w.when))}</div><div><b>${T1('高度', 'Height')}</b>${esc(metres(w.h))}</div><div><b>${T1('现状', 'Today')}</b>${esc(P(w.status))}</div></div>
    <h2 class="sec">${T1('历史意义', 'Why it matters')}</h2>${DESC(w.about)}
    <h2 class="sec">${T1('尺寸', 'Dimensions')}</h2><ul class="dims">${w.dims.map(d => `<li>${NB(d)}</li>`).join('')}</ul>
    <h2 class="sec">${T1('怎么建的：证据与说法', 'How it was built: evidence and theories')}</h2>
    ${w.build.map(([ev, t, text]) => `<div class="theory" style="--c:${EVC[ev]}"><h3>${NB(t)} ${evTag(ev)}</h3>${DESC(text)}</div>`).join('')}
    ${id === 'giza' ? `<p><a class="btn" href="#build">🏗️ ${T1('进建造实验室', 'Open the building lab')}</a></p>` : ''}
    <h2 class="sec">${T1('和现代比一比', 'Against the modern world')}</h2><ul class="dims">${modern(w).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${chart(id === 'petronas' ? ['petronas', 'burj'] : [id, 'petronas'], 200)}
    <p><button type="button" class="chip" id="bCmp">📏 ${T1('和别的奇迹比大小', 'Compare with others')}</button></p>
    <h2 class="sec">${T1('地图与资料', 'Map and more')}</h2>
    <div class="chips"><button type="button" class="chip" id="bMap">📍 ${T1('地图', 'Map')}</button><button type="button" class="chip" id="bWiki">📖 ${T1('维基百科', 'Wikipedia')}</button><button type="button" class="chip" id="bPhoto">📷 ${T1('实景照片', 'Real photos')}</button></div>
    <div id="photos" class="grid two" style="margin-top:8px"></div>
    <div class="pair" style="margin-top:18px"><a class="chip" href="#w-${prev.id}">‹ ${esc(P(prev.name))}</a><a class="chip" href="#w-${next.id}" style="justify-content:flex-end">${esc(P(next.name))} ›</a></div>
  </div>`;
  $('#bMap').onclick = () => popMap(w.lat, w.lon, 14, P(w.name));
  $('#bWiki').onclick = () => popWiki(w.wiki);
  $('#bPhoto').onclick = async () => {
    const box = $('#photos');
    if (/claude|anthropic/i.test(location.hostname)) { box.innerHTML = `<p class="small muted">${T1('此预览页不能加载外部图片；安装后的应用或网页版可以显示。', 'This preview cannot load outside pictures. They show in the installed app or web address.')}</p>`; return; }
    box.innerHTML = `<p class="muted">${T1('载入中…', 'Loading…')}</p>`;
    try { const list = await photos(w.wiki); if (!box.isConnected) return; box.innerHTML = list.map((p, k) => `<button type="button" class="tile" data-ph="${k}"><img src="${esc(p.src)}" alt="${esc(p.name)}" loading="lazy"></button>`).join('') || `<p class="muted">${T1('没有找到照片。', 'No photos found.')}</p>`; $$('[data-ph]', box).forEach(b => b.onclick = () => { const p = list[+b.dataset.ph]; popImage(p.src, p.name, p.page); }); }
    catch (e) { if (box.isConnected) box.innerHTML = `<p class="muted">${T1('无法载入照片。', 'Photos could not be loaded.')}</p>`; }
  };
  if (SITES[id]) $('[data-walk]').onclick = () => enter(id, $('#st'));
  $('#bCmp').onclick = () => { picked = [id, ...picked.filter(x => x !== id)].slice(0, 4); store.set('picked', picked); location.hash = 'compare'; };
  const st = $('#st'), v = getViewer();
  if (!v) { st.style.background = `url(${IMG[id]}) center/cover`; $$('.stagebtns,.cap', st).forEach(e => e.hidden = true); return; }
  setTimeout(() => {
    if (!st.isConnected) return;
    v.load(id); loaded = id; v.auto = true; v.mount(st);
  }, 30);
  $('#bAuto').onclick = e => { v.auto = !v.auto; v.holdUntil = 0; e.currentTarget.setAttribute('aria-pressed', v.auto); };
  $('#bIn').onclick = () => v.zoom(.75); $('#bOut').onclick = () => v.zoom(1.33);
}

/* ---------- the building lab ---------- */
const QUIZ = [
  [['大金字塔是戴镣铐的奴隶大军建的。', 'Slave armies in chains built the Great Pyramid.'], false, ['工人村、口粮和墓葬显示是有组织、有供养的劳动力。', 'The workers’ town, rations and tombs show an organised, provided-for workforce.']],
  [['长城在月球上用肉眼就能看见。', 'The Great Wall can be seen with the naked eye from the Moon.'], false, ['月球太远，不可能。', 'The Moon is far too distant.']],
  [['有一本纸草记下了给大金字塔运石头的船队。', 'A papyrus logs boats carrying stone for the Great Pyramid.'], true, ['瓦迪·贾夫出土的梅勒尔日记。', 'The Diary of Merer from Wadi al-Jarf.']],
  [['考古学家已经找到巴比伦空中花园。', 'Archaeologists have found the Hanging Gardens of Babylon.'], false, ['没有公认的遗迹。', 'No agreed remains exist.']],
  [['克利奥帕特拉离我们比离大金字塔建成更近。', 'Cleopatra lived closer to us than to the building of the Great Pyramid.'], true, ['金字塔约公元前 2560 年，她卒于公元前 30 年。', 'The pyramid dates to c. 2560 BC; she died in 30 BC.']],
  [['复活节岛石像只有头，没有身体。', 'Easter Island statues are just heads.'], false, ['著名的“大头”其实身体埋在土里。', 'The famous “heads” have bodies buried below ground.']],
  [['万神殿仍是世界最大的无筋混凝土穹顶。', 'The Pantheon is still the largest unreinforced concrete dome.'], true, ['直径约 43.3 米。', 'It spans about 43.3 m.']],
];
let quizAt = 0;
function build() {
  const method = store.get('method', 'straight'), p = store.get('p', .45);
  view.innerHTML = `<div class="page">
    <h1>${T1('没有现代机械，怎么建金字塔？', 'How do you build a pyramid without machines?')}</h1>
    <div class="stage tall" id="st" style="margin-top:8px"><div class="stagebtns"><button type="button" id="bPlay">▶ ${T1('播放建造', 'Play')}</button><button type="button" id="bIn" aria-label="${T1('放大', 'Zoom in')}">＋</button><button type="button" id="bOut" aria-label="${T1('缩小', 'Zoom out')}">－</button>${fullBtn()}</div>${SITES.lab ? walkBtn() : ''}<p class="cap">${T1('拖动旋转 · 人和滑橇放大显示', 'Drag to turn · haulers enlarged')}</p></div>
    <input type="range" id="prog" min="3" max="100" value="${Math.round(p * 100)}" aria-label="${T1('建造高度', 'Height built')}">
    <p class="small" id="progOut" style="text-align:center;margin:0"></p>
    <h2 class="sec">${T1('选一种说法', 'Pick an idea')}</h2>${legend()}
    <div class="methods">${METHODS.map(m => `<button type="button" class="chip" data-m="${m.id}"><span class="dot" style="--c:${EVC[m.ev]}"></span>${esc(P(m.name))}</button>`).join('')}</div>
    <div id="mOut" aria-live="polite"></div>
    <h2 class="sec">${T1('我们确实知道什么', 'What we actually know')}</h2>
    ${KNOWN.map(([t, b]) => `<div class="theory" style="--c:${EVC[0]}"><h3>${NB(t)} ${evTag(0)}</h3>${DESC(b)}</div>`).join('')}
    <h2 class="sec">${T1('算一算：多久放一块？', 'Do the sum: how often must a block land?')}</h2>
    <div class="card"><label class="small">${T1('工期', 'Years')}: <b id="yOut"></b><input type="range" id="yrs" min="10" max="30" value="20"></label><label class="small">${T1('每天干几小时', 'Hours a day')}: <b id="hOut"></b><input type="range" id="hrs" min="8" max="14" value="10"></label><div class="big" id="rate"></div><p class="small muted" id="rateNote" style="text-align:center"></p></div>
    <h2 class="sec">${T1('真的还是传说？', 'Evidence or myth?')}</h2><div class="card quiz" id="quiz"></div>
    <h2 class="sec">${T1('其他建造之谜', 'Other building puzzles')}</h2>
    <div class="grid two">${['stonehenge', 'moai', 'greatwall', 'pantheon', 'petra', 'machu', 'hoover', 'burj'].map(id => tile(W(id))).join('')}</div>
  </div>`;
  const desc = () => {
    const m = METHODS.find(x => x.id === (lab ? lab.method : store.get('method', 'straight')));
    $('#mOut').innerHTML = `<div class="theory" style="--c:${EVC[m.ev]}"><h3>${NB(m.name)} ${evTag(m.ev)}</h3>${DESC(m.how)}<p><b>👍 ${T1('支持', 'For')}</b></p>${DESC(m.pro)}<p><b>👎 ${T1('疑问', 'Against')}</b></p>${DESC(m.con)}</div>`;
    $$('[data-m]', view).forEach(b => b.classList.toggle('on', b.dataset.m === m.id));
  };
  const prog = () => { const f = +$('#prog').value / 100; $('#progOut').textContent = T1(`高度 ${Math.round(f * HEIGHT)} 米（${Math.round(f * 100)}%）· 石块已放约 ${Math.round((1 - Math.pow(1 - f, 3)) * 100)}%`, `${Math.round(f * HEIGHT)} m high (${Math.round(f * 100)}%) · about ${Math.round((1 - Math.pow(1 - f, 3)) * 100)}% of the blocks are in`); };
  let pending = 0, playing = 0;
  const setP = () => { prog(); store.set('p', +$('#prog').value / 100); cancelAnimationFrame(pending); pending = requestAnimationFrame(() => lab && lab.set(null, +$('#prog').value / 100)); };
  const stop = () => { clearInterval(playing); playing = 0; const b = $('#bPlay'); if (b) b.textContent = `▶ ${T1('播放建造', 'Play')}`; };
  $('#prog').oninput = () => { stop(); setP(); };
  $('#bPlay').onclick = () => {
    if (playing) return stop();
    $('#bPlay').textContent = `⏸ ${T1('暂停', 'Pause')}`;
    const s = $('#prog'); if (+s.value >= 100) s.value = 3;
    playing = setInterval(() => { if (!s.isConnected) return stop(); s.value = +s.value + 2; setP(); if (+s.value >= 100) stop(); }, 260);
  };
  $$('[data-m]', view).forEach(b => b.onclick = () => { store.set('method', b.dataset.m); if (lab) lab.set(b.dataset.m); desc(); $('#st').scrollIntoView({behavior: 'smooth', block: 'nearest'}); });
  $('#bIn').onclick = () => viewer && viewer.zoom(.75); $('#bOut').onclick = () => viewer && viewer.zoom(1.33);
  const sum = () => {
    const y = +$('#yrs').value, h = +$('#hrs').value, day = 2.3e6 / (y * 365), sec = h * 3600 / day;
    $('#yOut').textContent = ` ${y}`; $('#hOut').textContent = ` ${h}`;
    $('#rate').textContent = T1(`每 ${Math.round(sec)} 秒一块`, `one every ${Math.round(sec)} seconds`);
    $('#rateNote').textContent = T1(`按约 230 万块估算：每天约 ${Math.round(day)} 块。多个班组同时干才做得到。`, `Using c. 2.3 million blocks: about ${Math.round(day)} a day, which needs many teams at once.`);
  };
  $('#yrs').oninput = sum; $('#hrs').oninput = sum;
  const quiz = () => {
    const [s, truth, why] = QUIZ[quizAt % QUIZ.length];
    $('#quiz').innerHTML = `<p class="small muted">${quizAt % QUIZ.length + 1} / ${QUIZ.length}</p><p><b>${NB(s)}</b></p><button type="button" data-a="1">✅ ${T1('有根据', 'Evidence says yes')}</button><button type="button" data-a="0">❌ ${T1('不对', 'No')}</button><div id="ans" aria-live="polite"></div>`;
    $$('#quiz [data-a]').forEach(b => b.onclick = () => { const ok = (b.dataset.a === '1') === truth; $('#ans').innerHTML = `<p class="callout">${ok ? T1('答对了！', 'Right! ') : T1('不对哦。', 'Not quite. ')} ${esc(P(why))}</p><button type="button" id="nextQ">${T1('下一题', 'Next')} ›</button>`; $('#nextQ').onclick = () => { quizAt++; quiz(); }; });
  };
  prog(); desc(); sum(); quiz();
  if (SITES.lab) $('[data-walk]').onclick = () => { stop(); enter('lab', $('#st')); };
  startLab($('#st'), false);
}

/* ---------- compare ---------- */
let picked = store.get('picked', ['giza', 'eiffel', 'petronas']).filter(W);
function compare() {
  view.innerHTML = `<div class="page"><h1>${T1('大小对比', 'Size comparison')}</h1><p class="muted">${T1('最多选 4 个，按同一比例排在一起。图表可左右滑动。', 'Pick up to four; they stand side by side at one scale. Swipe the chart sideways.')}</p>
    <div id="ch"></div><div id="tbl" class="scroll" style="margin-top:8px"></div>
    <h2 class="sec">${T1('选择', 'Choose')}</h2><div class="chips">${WONDERS.map(w => `<button type="button" class="chip" data-p="${w.id}">${esc(P(w.name))}</button>`).join('')}</div>
    <h2 class="sec">${T1('全部高度排行', 'All, by height')}</h2>${[...WONDERS].sort((a, b) => b.h - a.h).map(w => `<a class="bar" href="#w-${w.id}"><span>${esc(P(w.name))}</span><i style="--c:${CCOL[w.cat]};width:${(w.h / 828 * 52).toFixed(1)}%"></i><em>${esc(metres(w.h))}</em></a>`).join('')}</div>`;
  const draw = () => {
    const ids = [...picked].sort((a, b) => W(a).h - W(b).h);
    $('#ch').innerHTML = ids.length ? chart(ids) : `<p class="muted">${T1('请在下面选一个。', 'Pick one below.')}</p>`;
    const rows = [[['年代', 'When'], w => P(w.when)], [['地点', 'Where'], w => P(w.place)], [['高度', 'Height'], w => metres(w.h)], [['现状', 'Today'], w => P(w.status)]];
    $('#tbl').innerHTML = ids.length ? `<table class="cmp"><tr><th></th>${ids.map(i => `<th><a href="#w-${i}">${esc(P(W(i).name))}</a></th>`).join('')}</tr>${rows.map(([t, f]) => `<tr><th>${esc(P(t))}</th>${ids.map(i => `<td>${esc(f(W(i)))}</td>`).join('')}</tr>`).join('')}</table>` : '';
    $$('[data-p]', view).forEach(b => { const on = picked.includes(b.dataset.p); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  $$('[data-p]', view).forEach(b => b.onclick = () => { const id = b.dataset.p; picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id].slice(-4); store.set('picked', picked); draw(); });
  draw();
}

/* ---------- map ---------- */
const px = (lon, lat) => [(lon + 170) * 3, (75 - lat) * 3];
const REGIONS = [['w', ['全世界', 'World'], null], ['eu', ['欧洲', 'Europe'], [-12, 30, 36, 60]], ['me', ['地中海与中东', 'East Med and Middle East'], [20, 48, 20, 45]], ['as', ['亚洲', 'Asia'], [70, 122, -10, 45]], ['am', ['美洲', 'Americas'], [-125, -40, -30, 46]]];
let region = 'w', mapCat = -1, sel = null;
function map() {
  view.innerHTML = `<div class="page"><h1>${T1('它们在哪里', 'Where they are')}</h1>
    <div class="scroller">${REGIONS.map(([k, l]) => `<button type="button" class="chip" data-rg="${k}">${esc(P(l))}</button>`).join('')}</div>
    <div class="scroller">${[[-1, ['全部', 'All']], ...CATS.map((c, i) => [i, c])].map(([i, c]) => `<button type="button" class="chip" data-mc="${i}">${i >= 0 ? `<span class="dot" style="--c:${CCOL[i]}"></span>` : ''}${esc(P(c))}</button>`).join('')}</div>
    <div id="mapbox" style="margin-top:8px"></div><div id="selBox"></div><div id="mlist" class="grid two" style="margin-top:10px"></div></div>`;
  const draw = () => {
    const r = REGIONS.find(x => x[0] === region)[2];
    const vb = r ? [...px(r[0], r[3]), (r[1] - r[0]) * 3, (r[3] - r[2]) * 3] : [0, 0, 1050, 400];
    const list = WONDERS.filter(w => mapCat < 0 || w.cat === mapCat);
    const inside = w => !r || (w.lon >= r[0] && w.lon <= r[1] && w.lat >= r[2] && w.lat <= r[3]);
    const rad = vb[2] / 120;
    $('#mapbox').innerHTML = `<svg class="map" viewBox="${vb.join(' ')}" role="img" aria-label="${T1('世界地图', 'World map')}"><path class="land" d="${window.LAND}" vector-effect="non-scaling-stroke"/>${list.map(w => { const [x, y] = px(w.lon, w.lat); return `<g class="pin${w.id === sel ? ' on' : ''}" data-pin="${w.id}" role="button" tabindex="0" aria-label="${esc(P(w.name))}"><circle cx="${x}" cy="${y}" r="${w.id === sel ? rad * 1.7 : rad * 1.15}" fill="${CCOL[w.cat]}" vector-effect="non-scaling-stroke"/></g>`; }).join('')}</svg>`;
    const choose = id => { sel = id; draw(); };
    $$('[data-pin]').forEach(g => { g.onclick = () => choose(g.dataset.pin); g.onkeydown = e => { if (e.key === 'Enter') choose(g.dataset.pin); }; });
    const s = sel && W(sel);
    $('#selBox').innerHTML = s ? `<a class="card bar" href="#w-${s.id}" style="margin-top:8px"><img src="${IMG[s.id] || ''}" alt="" style="width:110px;border-radius:10px"><span style="width:auto;flex:1;white-space:normal"><b>${NB(s.name)}</b><br><span class="muted">${esc(P(s.place))} · ${T1('点开看详情', 'Open')} ›</span></span></a>` : `<p class="small muted">${T1('点地图上的圆点；点太挤时先选一个地区。', 'Tap a dot. Where they crowd, pick a region first.')}</p>`;
    $('#mlist').innerHTML = list.filter(inside).map(tile).join('');
    $$('[data-rg]', view).forEach(b => b.classList.toggle('on', b.dataset.rg === region)); $$('[data-mc]', view).forEach(b => b.classList.toggle('on', +b.dataset.mc === mapCat));
  };
  $$('[data-rg]', view).forEach(b => b.onclick = () => { region = b.dataset.rg; sel = null; draw(); });
  $$('[data-mc]', view).forEach(b => b.onclick = () => { mapCat = +b.dataset.mc; sel = null; draw(); });
  draw();
}

/* ---------- routing: plain #name links only ---------- */
let lastKey = null;
const scrolls = {};
function render(r, id) { ({home, all, build, compare, map, w: () => detail(id)}[r] || home)(); }
function route() {
  closePop();
  const [r = 'home', id] = (location.hash.slice(1) || 'home').split('-');
  if (lastKey) scrolls[lastKey] = view.scrollTop;
  leaveStage();
  render(r, id); lastKey = id ? `${r}-${id}` : r;
  view.scrollTop = r === 'all' || r === 'map' ? scrolls[lastKey] || 0 : 0;
  const tab = r === 'w' ? 'all' : r;
  $$('#nav a').forEach(a => { a.classList.toggle('on', a.dataset.r === tab); a.setAttribute('aria-current', a.dataset.r === tab ? 'page' : 'false'); });
}
addEventListener('hashchange', route);
function applyLang() {
  document.documentElement.lang = lang() === 'en' ? 'en' : 'zh-CN';
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang()));
  $$('#nav span').forEach(s => s.textContent = T1(s.dataset.zh, s.dataset.en));
}
$$('#langs button').forEach(b => b.onclick = () => { setLang(b.dataset.lang); applyLang(); const top = view.scrollTop; route(); view.scrollTop = top; });
const theme = d => document.documentElement.classList.toggle('dark', d);
theme(store.get('dark', false));
$('#btnTheme').onclick = () => { const d = !document.documentElement.classList.contains('dark'); theme(d); store.set('dark', d); };
if (IMG.logo) { const l = $('#logo'); l.textContent = ''; l.style.backgroundImage = `url(${IMG.logo})`; }
applyLang(); route();
