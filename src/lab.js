/* The pyramid lab: watch one rise, and try each idea about how the blocks got up there. */
import * as THREE from 'three';
import {Builder, person, mat, TAU, V, rng, water} from './kit.js';

export const BASE = 230, HEIGHT = 146.6;
const half = y => BASE / 2 * (1 - y / HEIGHT);
const LIME = '#f6dfae';

/* ev: 0 established, 1 likely, 2 debated, 3 rejected */
export const METHODS = [
  {id: 'straight', ev: 1, name: ['直线长坡道', 'One straight ramp'], how: ['从采石场方向修一条长坡道，人拉滑橇沿坡上行，塔越高坡道越长越高。', 'A long ramp faces the quarry; teams drag sledges up it, and it grows with the pyramid.'], pro: ['简单；埃及确实使用土坡和砖坡，吉萨附近和其他金字塔旁有坡道残迹。', 'Simple. Egyptians certainly used ramps, and remains survive at Giza and other pyramids.'], con: ['按 1:8 的坡度要到塔顶，坡道长超过 1 公里，体积堪比金字塔本身。大多认为只适合下部。', 'At 1 in 8 it would need to run over 1 km to reach the top, with a volume rivalling the pyramid. Mostly seen as good for the lower part only.']},
  {id: 'zigzag', ev: 2, name: ['之字形坡道', 'Zigzag ramp'], how: ['坡道在一个侧面上来回折返爬升。', 'The ramp switches back and forth up one face.'], pro: ['用料少得多。', 'Needs far less material.'], con: ['拐角处掉头拉几吨重的滑橇很困难；没有直接遗迹。', 'Turning a sledge of several tonnes at each bend is hard, and no direct traces survive.']},
  {id: 'spiral', ev: 2, name: ['外部螺旋坡道', 'Spiral ramp outside'], how: ['坡道贴着四个面盘旋上升。', 'The ramp winds round all four faces.'], pro: ['不需要巨大的独立土坡，可以多段同时用。', 'No giant free-standing ramp.'], con: ['会挡住棱角，难以一路校正形状；拐角同样难转。', 'It hides the edges the builders needed to sight along, and the corners are awkward.']},
  {id: 'internal', ev: 2, name: ['内部螺旋坡道', 'Internal ramp'], how: ['下部用外坡道，上部在塔身内部挖出一条螺旋坡道（建筑师乌丹 2007 年提出）。', 'An outer ramp for the bottom, then a spiral tunnel inside the body (architect Jean-Pierre Houdin, 2007).'], pro: ['解释了为什么看不到巨大外坡道遗迹。', 'Explains why no giant outer ramp is found.'], con: ['扫描发现过空腔（2017 年“大空洞”），但没有证实这条坡道。', 'Muon scans found voids (the 2017 Big Void) but have not confirmed such a ramp.']},
  {id: 'edge', ev: 2, name: ['嵌入棱边的坡道', 'Ramps built into the edges'], how: ['在塔身外缘留出临时坡道，封顶后自上而下补齐。2026 年一项计算机模型称底部可同时开多条，约 20–27 年建成。', 'Temporary ramps left in the outer edges, filled in from the top down. A 2026 computer model (Rosell Roig) runs many at once and finishes in about 20–27 years.'], pro: ['几乎不需要额外土方，模型里工期可行。', 'Little extra material, and the modelled schedule works.'], con: ['只是模型推演，作者也表示并不能证明古人这样做过。', 'A simulation only; it does not show the Egyptians did this.']},
  {id: 'lever', ev: 2, name: ['杠杆一级级撬', 'Levers, step by step'], how: ['用木杠杆和垫木把石块一级级抬上台阶。古希腊史家希罗多德提到过某种“机械”。', 'Blocks are levered up one step at a time on packing. Herodotus, writing 2,000 years later, mentions “machines”.'], pro: ['适合最后塔顶的小石块。', 'Plausible for the small stones near the tip.'], con: ['速度慢；希罗多德距建造已约两千年。', 'Slow, and Herodotus lived about two millennia after the work.']},
  {id: 'pulley', ev: 2, name: ['滑道加配重', 'Counterweights and pulley-like beams'], how: ['让配重滑橇沿斜道下滑，带动绳索把石块拉上去（2025 年一项研究提出，认为大走廊是滑道）。', 'A counterweight slides down while ropes haul a block up (a 2025 paper reads the Grand Gallery as such a slide).'], pro: ['能解释部分内部结构，可搬更重的石梁。', 'Offers a use for some internal features and for the heaviest beams.'], con: ['那时埃及没有真正的滑轮，专家大多尚未接受。', 'Egypt had no true wheel pulleys then, and most specialists have not accepted it.']},
  {id: 'hydraulic', ev: 2, name: ['水力浮台', 'Water-powered lift'], how: ['向中央竖井注水，浮台托着石块上升。2024 年研究是针对更早的左塞尔阶梯金字塔提出的。', 'Water fills a central shaft and a float lifts stones. A 2024 study proposed this for the earlier Step Pyramid of Djoser, not this one.'], pro: ['思路新颖，提出了可检验的水利结构。', 'An inventive idea with testable water works.'], con: ['许多埃及学家质疑水量、压力控制和阶段性建造的证据；没有证据表明大金字塔这样建。', 'Many Egyptologists doubt the water supply and pressure control; nothing shows the Great Pyramid was built this way.']},
  {id: 'aliens', ev: 3, name: ['外星人或浇筑石头', 'Aliens, or poured stone'], how: ['流行说法称外星人相助，或石块是现场浇筑的“混凝土”。', 'Popular claims: alien help, or blocks cast on site like concrete.'], pro: ['没有可靠证据支持。', 'No sound evidence supports either.'], con: ['采石场、未完成的石块、工具痕迹、工人村、墓葬和当时的运输日志都说明是古埃及人自己建的。', 'Quarries, unfinished blocks, tool marks, the workers’ town, their tombs and a logbook all show Egyptians built it.']},
];

export const KNOWN = [
  [['吉萨就有采石场', 'Quarries at Giza itself'], ['金字塔旁能看到采石坑、切割痕迹和没运走的石块。', 'Pits, cutting marks and abandoned blocks sit beside the pyramid.']],
  [['一本运石日志', 'A shipping logbook'], ['2013 年在红海港口瓦迪·贾夫发现的纸草（梅勒尔日记）记录了胡夫晚年用船把图拉石灰石运往吉萨。', 'Papyri found in 2013 at Wadi al-Jarf, the Diary of Merer, record boats carrying Tura limestone to Giza late in Khufu’s reign.']],
  [['工人村与墓地', 'A workers’ town and tombs'], ['考古发现面包房、宿舍区、大量牛羊骨头和工匠墓葬。建造者是有组织、有口粮的劳动力，不是电影里的奴隶大军。', 'Bakeries, barracks, cattle bones and builders’ tombs show an organised, fed workforce, not the slave hordes of films.']],
  [['滑橇加湿沙', 'Sledges on wet sand'], ['较晚的中王国壁画画着有人在滑橇前倒水；2014 年实验显示适度湿沙可让拉力减半左右。', 'A later Middle Kingdom painting shows water poured before a sledge; 2014 experiments found damp sand can roughly halve the pull.']],
  [['陡坡道技术', 'Steep ramps existed'], ['2018 年在哈特努布雪花石膏采石场发现胡夫时代的坡道系统：坡度 20% 以上，两侧有台阶和插绳桩的柱孔。', 'At the Hatnub alabaster quarry a ramp system of Khufu’s time was reported in 2018: a slope over 20%, with stairs and post holes for hauling.']],
  [['水路很近', 'Water came close'], ['地质研究显示当时尼罗河支流和港池靠近金字塔区，方便船运。', 'Geological work shows Nile branches and harbour basins reached near the pyramid fields.']],
];

export class Lab {
  constructor(viewer) { this.v = viewer; this.method = 'straight'; this.p = .45; }
  open() {
    const v = this.v;
    const scene = v.stage(260, {shadow: 330});
    this.scene = scene;
    const B = new Builder(), r = rng(5);
    B.add(new THREE.CircleGeometry(2600, 48).rotateX(-Math.PI / 2), 'dirt', '#bd9260', 0, -.5, 0, 0, 0, 0, 0);
    /* quarry to the east, harbour and river to the south */
    B.box('dirt', '#b9955f', 130, .4, 150, 235, -.2, 20);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) if (r() < .62) { const h = r.range(2, 9); B.box('ashlar', r() < .5 ? '#d8bc8a' : '#c9ab78', 11.5, h, 11.5, 185 + i * 12.5, 0, -45 + j * 12.5); }
    for (let i = 0; i < 24; i++) B.box('brick', '#b98a62', r.range(10, 22), r.range(4, 7), r.range(8, 16), -215 + (i % 6) * 24 + r.range(-4, 4), 0, -40 + Math.floor(i / 6) * 30);
    B.box('ashlar', '#cdb384', 160, 2, 12, 40, 0, 262);
    for (let i = 0; i < 90; i++) { const x = r.range(-420, 420), z = r.range(360, 440); B.palm(x, z, r.range(9, 14), 1.4); }
    B.boat(10, -1, 285, .05, 36, '#b98c50', '#f3ead2'); B.boat(90, -1, 300, -.2, 30, '#a9783f'); B.boat(-70, -1, 310, .15, 34, '#b98c50', '#f3ead2');
    B.finish(scene);
    const river = water(1500, 100, 0, .3, 320, '#3d8a8f'); scene.add(river); v.updates.push(river.userData.update);
    /* outline of the finished pyramid */
    const cone = new THREE.EdgesGeometry(new THREE.ConeGeometry(BASE / Math.SQRT2, HEIGHT, 4, 1, true).rotateY(Math.PI / 4));
    const line = new THREE.LineSegments(cone, new THREE.LineBasicMaterial({color: '#7a5a2a', transparent: true, opacity: .55}));
    line.position.y = HEIGHT / 2; scene.add(line);
    this.dyn = null; this.team = this.makeTeam();
    v.R = 250; v.H = 130; v.auto = false; v.home = {yaw: .55, pitch: .42}; v.reset(); v.target.set(30, 30, 50); v.zoomF = .72; v.fit();
    v.updates.push(t => this.animate(t));
    this.rebuild();
  }
  /* one sledge with its block, rope and haulers, drawn large so it can be seen */
  makeTeam() {
    const g = new THREE.Group(), B = new Builder();
    B.box('wood', '#7d5a36', 3, 1, 9, -2.2, 0, 0); B.box('wood', '#7d5a36', 3, 1, 9, 2.2, 0, 0); B.box('ashlar', '#efd9a8', 7, 5, 7, 0, 1, 0);
    for (const x of [-2.4, 2.4]) B.beam('wood', '#5a4326', [x, 2, 4], [x, 3, 30], .25);
    for (let i = 0; i < 5; i++) for (const x of [-3.6, 3.6]) { const z = 12 + i * 4.4; B.cyl('plain', '#efe6d2', 1, 1.2, 2.2, x, 1.8, z, 6); for (const k of [-.45, .45]) B.cyl('plain', '#9a5c36', .35, .35, 2, x + k, 0, z, 4); B.cyl('plain', '#9a5c36', .75, .9, 2.2, x, 3.8, z, 6); B.ball('plain', '#9a5c36', 1, x, 7, z); B.ball('plain', '#1d130d', .9, x, 7.5, z - .15, 1, .75, 1, 0); }
    B.jar('#b5653a', 0, .5, 7, 3.5); B.cyl('plain', '#efe6d2', .9, 1.1, 2.4, 0, 2, 5.6, 6); B.ball('plain', '#9a5c36', .9, 0, 5.4, 5.8);
    B.finish(g); return g;
  }
  set(method, p) { if (method) this.method = method; if (p !== undefined) this.p = p; this.rebuild(); }
  rebuild() {
    if (this.dyn) { this.scene.remove(this.dyn); this.dyn.traverse(o => { if (o.isMesh && !o.userData.keep) { o.geometry.dispose(); if (o.userData.own) o.material.dispose(); } }); }
    const dyn = this.dyn = new THREE.Group(); this.scene.add(dyn);
    const B = new Builder(), m = this.method, H = Math.max(3, this.p * HEIGHT * .985);
    const see = m === 'internal' || m === 'hydraulic' || m === 'pulley';
    const courses = 46, ch = HEIGHT / courses, stone = new Builder();
    for (let i = 0; i * ch < H - .1; i++) { const y = i * ch, h = Math.min(ch, H - y), a = half(y) * 2, b = half(y + h) * 2; stone.taper('ashlar', i % 2 ? LIME : '#e9cd95', a, h, a, b + 2.4, b + 2.4, 0, y, 0); }
    const py = new THREE.Group(); stone.finish(py); dyn.add(py);
    if (see) for (const c of py.children) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = .34; c.material.depthWrite = false; c.userData.own = true; c.castShadow = false; c.renderOrder = 2; }
    B.box('dirt', '#cfae74', half(H) * 2, .5, half(H) * 2, 0, H, 0);

    const paths = [], top = [0, H + .6, 0], quarry = [178, 0, 30];
    const ramp = (a, b, w = 22, fill = true) => {
      const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz), n = V(-dz / len * w / 2, 0, dx / len * w / 2);
      const p = (q, s, y) => [q[0] + n.x * s, y, q[2] + n.z * s];
      B.quad('mudbrick', '#c28a54', p(a, 1, a[1]), p(b, 1, b[1]), p(b, -1, b[1]), p(a, -1, a[1]));
      for (const s of [-1, 1]) { const q = [p(a, s, fill ? 0 : a[1] - 6), p(b, s, fill ? 0 : b[1] - 6), p(b, s, b[1]), p(a, s, a[1])]; if (s > 0) B.quad('mudbrick', '#a9744a', ...q); else B.quad('mudbrick', '#a9744a', q[1], q[0], q[3], q[2]); }
      B.quad('mudbrick', '#a9744a', p(b, -1, fill ? 0 : b[1] - 6), p(b, 1, fill ? 0 : b[1] - 6), p(b, 1, b[1]), p(b, -1, b[1]));
    };
    if (m === 'straight') {
      const foot = [0, 0, half(H) + H * 8], end = [0, H, half(H) - 1];
      ramp(foot, end, 36);
      paths.push([quarry, [120, 0, Math.min(foot[2], 330) + 0], [0, Math.max(0, H * (1 - (Math.min(foot[2], 330) - end[2]) / (foot[2] - end[2]))), Math.min(foot[2], 330)], end, top]);
    } else if (m === 'zigzag') {
      const n = Math.max(1, Math.ceil(H / 24)), pts = [];
      for (let i = 0; i <= n; i++) { const y = H * i / n, x = (i % 2 ? 1 : -1) * half(y) * .8; pts.push([x, y, half(y) + 11]); }
      for (let i = 0; i < n; i++) ramp(pts[i], pts[i + 1], 20, i === 0);
      paths.push([quarry, [140, 0, 150], ...pts, top]);
    } else if (m === 'spiral' || m === 'edge') {
      const inset = m === 'edge' ? -5 : 9, starts = m === 'edge' ? [0, 1, 2, 3] : [0];
      for (const k of starts) {
        const pts = []; let y = 0;
        for (let i = 0; i < 24 && y < H - 1; i++) {
          const c = (i + k) % 4, run = half(y) * 2, y2 = Math.min(H, y + Math.max(6, run * (m === 'edge' ? .16 : .11)));
          const corner = (q, yy) => { const d = half(yy) + inset; return [[1, 1], [1, -1], [-1, -1], [-1, 1]][q].map(s => s * d); };
          const a = corner(c, y), b = corner((c + 1) % 4, y2), A = [a[0], y + (m === 'edge' ? .8 : 0), a[1]], Bp = [b[0], y2 + (m === 'edge' ? .8 : 0), b[1]];
          ramp(A, Bp, m === 'edge' ? 11 : 17, false); if (!pts.length) pts.push(A); pts.push(Bp); y = y2;
        }
        paths.push([[quarry[0], 0, quarry[2] + k * 24 - 30], ...pts, top]);
      }
    } else if (m === 'internal') {
      const h0 = Math.min(H, 43), foot = [0, 0, half(h0) + h0 * 6];
      ramp(foot, [0, h0, half(h0) - 2], 30);
      const pts = [foot, [0, h0, half(h0) - 2]];
      if (H > 46) { let y = h0, c = 0; while (y < H - 2 && c < 26) { const y2 = Math.min(H, y + Math.max(5, half(y) * .17)), d = Math.max(3, half(y2) - 14), q = [[1, 1], [1, -1], [-1, -1], [-1, 1]][c % 4]; pts.push([q[0] * d, y2, q[1] * d]); y = y2; c++; } for (let i = 1; i + 1 < pts.length; i++) B.beam('paint', '#e8642a', pts[i], pts[i + 1], 3.2); }
      paths.push([quarry, [90, 0, Math.min(330, foot[2])], ...pts, top]);
    } else if (m === 'pulley') {
      const d = half(H);
      ramp([0, 0, half(0) + 70], [0, Math.min(H, 30), half(Math.min(H, 30)) - 1], 26);
      for (const x of [-7, 7]) B.beam('wood', '#7d5a36', [x, H, d * .3], [x, H + 16, d * .3], 1.2); B.beam('wood', '#5a4326', [-9, H + 15, d * .3], [9, H + 15, d * .3], 1.6);
      B.beam('wood', '#3a2a18', [0, H + 15, d * .3], [0, 4, half(0) * .82], .5); B.beam('wood', '#3a2a18', [0, H + 15, d * .3], [0, H * .3, -d - 6], .5);
      B.box('ashlar', '#8a7a62', 12, 12, 12, 0, H * .3 - 6, -half(H * .3) - 8);
      paths.push([quarry, [90, 0, 190], [0, 0, half(0) + 70], [0, Math.min(H, 30), half(Math.min(H, 30))], [0, H, d], top]);
    } else if (m === 'hydraulic') {
      for (const [x, z] of [[-9, 0], [9, 0], [0, -9], [0, 9]]) B.box('ashlar', '#b9a070', x ? 2 : 20, H, z ? 2 : 20, x, 0, z);
      const col = new THREE.Mesh(new THREE.BoxGeometry(15, 1, 15), new THREE.MeshPhongMaterial({color: '#2f8aa8', transparent: true, opacity: .8})); col.userData.own = true; dyn.add(col); this.float = col;
      const lift = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 12), mat('ashlar').clone()); lift.material.vertexColors = false; lift.material.color.set('#f0c060'); lift.userData.own = true; dyn.add(lift); this.lift = lift;
      B.box('dirt', '#a98a58', 150, 4, 16, -190, 0, -30); const canal = water(150, 10, -190, 4.2, -30, '#3d8a9f'); dyn.add(canal); canal.userData.own = true;
      paths.push([quarry, [120, 0, 130], [0, 0, half(0) + 14]]);
    } else if (m === 'lever') {
      for (let y = 0; y < H - 8; y += ch * 2) { const z = half(y) - 1.6; B.box('wood', '#7d5a36', 1.2, 7, 1.2, 9, y + ch * 2, z - ch * 1.2); B.beam('wood', '#8a6238', [9, y + ch * 2 + 9, z - ch], [9, y + ch * 2 - 1, z + 6], .8); B.box('ashlar', '#efd9a8', 6, 4.5, 6, 0, y + ch * 2, z - 4); }
      paths.push([quarry, [90, 0, 170], [0, 0, half(0) + 10], [0, H, half(H) + 2], top]);
    } else paths.push([quarry, [130, 0, 150], [0, 0, half(0) + 20]]);
    B.finish(dyn);
    /* the teams */
    this.paths = paths.map(pts => { const segs = []; let L = 0; for (let i = 0; i + 1 < pts.length; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]), l = a.distanceTo(b); if (l < .01) continue; segs.push({a, b, at: L, l}); L += l; } return {segs, L}; });
    this.teams = [];
    const per = paths.length > 1 ? 3 : 8;
    this.paths.forEach((path, k) => { for (let i = 0; i < per; i++) { const g = new THREE.Group(); g.scale.setScalar(1.35); for (const c of this.team.children) { const mm = new THREE.Mesh(c.geometry, c.material); mm.userData.keep = true; g.add(mm); } dyn.add(g); this.teams.push({g, path, d: (i / per + k * .07) * path.L}); } });
    this.last = undefined;
    this.v.renderer.shadowMap.needsUpdate = true;
  }
  animate(t) {
    const dt = this.last === undefined ? 0 : Math.min(.1, t - this.last); this.last = t;
    for (const s of this.teams) {
      s.d = (s.d + dt * 16) % s.path.L;
      const seg = s.path.segs.find(q => s.d < q.at + q.l) || s.path.segs[s.path.segs.length - 1], k = (s.d - seg.at) / seg.l;
      s.g.position.lerpVectors(seg.a, seg.b, k);
      s.g.rotation.set(0, 0, 0); s.g.lookAt(s.g.position.x + seg.b.x - seg.a.x, s.g.position.y + Math.min(seg.b.y - seg.a.y, Math.hypot(seg.b.x - seg.a.x, seg.b.z - seg.a.z) * .6), s.g.position.z + seg.b.z - seg.a.z);
    }
    if (this.method === 'hydraulic' && this.float) { const h = Math.max(6, this.p * HEIGHT * .985 - 6), y = (.5 - .5 * Math.cos(t * .5)) * h; this.float.scale.y = Math.max(.1, y); this.float.position.y = y / 2; this.lift.position.y = y + 3; }
  }
}
