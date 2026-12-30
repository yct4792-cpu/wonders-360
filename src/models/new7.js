import * as THREE from 'three';
import {TAU, V, fourStairs, rock, figure, sculpt, column, archBay, archPanel, stone, flight, rail, tube} from './util.js';
import {hills} from '../kit.js';

/* shared with the walking place so people stand where the wall is */
export const wallLine = x => 34 * Math.sin(x / 90 + .6);
export const wallGround = x => { const z = wallLine(x), ridge = 22 + 16 * Math.sin(x / 70) + 8 * Math.sin(x / 31 + 1); return Math.max(0, ridge * Math.min(1, (260 - Math.abs(x)) / 90) + 2.5 * Math.sin(x / 17) * Math.sin(z / 13)); };
export const wallTop = x => wallGround(x) + 7;
const hillAt = (x, z) => { const ridge = 22 + 16 * Math.sin(x / 70) + 8 * Math.sin(x / 31 + 1); return Math.max(0, ridge * Math.exp(-Math.pow((z - wallLine(x)) / 55, 2)) * Math.min(1, (260 - Math.abs(x)) / 90) + 2.5 * Math.sin(x / 17) * Math.sin(z / 13)); };

/* a mountain with ridges and gullies, bare rock up high and forest lower down */
const peak = (B, x, z, r, h, seed, forest = '#4f7240', stone = '#8a8674') => {
  /* a craggy, forested summit: several sizes of ridge and ledge, bare granite where it is steepest */
  const na = 96, nr = 40, pos = [], grid = [], N = (u, v) => Math.sin(u * 1.3 + seed) * Math.sin(v * 1.7 - seed * 2);
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
    const a = (i % na) / na * TAU, t = j / nr;
    const ridge = 1 + (.2 * Math.sin(a * 3 + seed) + .11 * Math.sin(a * 7 - seed * 2 + t * 4) + .06 * Math.sin(a * 13 + t * 11) + .05 * N(a * 9, t * 23)) * (1 - t * .45);
    const rad = r * Math.pow(1 - t, .7) * ridge * (1 + .3 * Math.sin(Math.PI * t)) + (j && j < nr ? (N(a * 17, t * 40) + N(a * 29, t * 71) * .5) * r * .035 : 0);
    const y = h * t + (j && j < nr ? (N(a * 6, t * 19) * .022 + N(a * 19, t * 47) * .009) * h : 0);
    pos.push(x + Math.sin(a) * rad, y - 2, z + Math.cos(a) * rad);
  }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i; grid.push([a, a + 1, a + na + 2, a, a + na + 2, a + na + 1, j, i]); }
  const whole = new THREE.BufferGeometry(); whole.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); whole.setIndex(grid.flatMap(q => q.slice(0, 6))); whole.computeVertexNormals();
  const nm = whole.attributes.normal, bare = q => { const [a, , c, , , , j, i] = q, t = j / nr, a2 = i / na * TAU; return t > .82 || N(a2 * 8, t * 26) + (t - .45) * 1.1 > .62 && (nm.getY(a) + nm.getY(c)) < 1.1; };
  for (const rocky of [false, true]) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', whole.attributes.position.clone()); g.setAttribute('normal', nm.clone()); g.setIndex(grid.filter(q => bare(q) === rocky).flatMap(q => q.slice(0, 6)));
    B.add(g, rocky ? 'rock' : 'grass', rocky ? stone : forest);
  }
  for (let k = 0; k < 2600; k++) {
    const q = grid[Math.floor(B.r() * grid.length * .86)]; if (bare(q)) continue;
    const c = q.slice(0, 3).reduce((s, v) => [s[0] + pos[v * 3] / 3, s[1] + pos[v * 3 + 1] / 3, s[2] + pos[v * 3 + 2] / 3], [0, 0, 0]);
    B.ball('soft', B.r.pick(['#2f5028', '#416330', '#54743a', '#375a2c']), B.r.range(.8, 2.1) * r / 90, c[0], c[1], c[2], 1, B.r.range(.8, 1.5), 1, 0);
  }
};

export default {
  greatwall(B, group) {
    if (!B.bare) {
      const g = new THREE.PlaneGeometry(520, 280, 200, 110).rotateX(-Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, hillAt(p.getX(i), p.getZ(i)));
      g.computeVertexNormals(); B.add(g, 'grass', '#7f9450', 0, -.3, 0, 0, 0, 0, .02);
    }
    const lim = B.bare ? 60 : 232;
    for (let x = -lim; x < lim; x += 3) {
      const a = [x, wallTop(x), wallLine(x)], b = [x + 3, wallTop(x + 3), wallLine(x + 3)];
      const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
      const at = (p, s, y) => [p[0] + nx * s, y, p[2] + nz * s];
      B.quad('brick', '#a99d84', at(a, 3, a[1]), at(b, 3, b[1]), at(b, -3, b[1]), at(a, -3, a[1]));
      for (const s of [-1, 1]) {
        const q = [at(a, s * 3.3, Math.min(a[1], b[1]) - 8.4), at(b, s * 3.3, Math.min(a[1], b[1]) - 8.4), at(b, s * 3, b[1]), at(a, s * 3, a[1])];
        s > 0 ? B.quad('brick', '#bda98a', q[0], q[1], q[2], q[3]) : B.quad('brick', '#bda98a', q[1], q[0], q[3], q[2]);
        /* parapet: a solid foot, then merlons with gaps to look through */
        const h = s > 0 ? 1.15 : 1.0, pq = (o, y0, y1) => [at(a, o, a[1] + y0), at(b, o, b[1] + y0), at(b, o, b[1] + y1), at(a, o, a[1] + y1)];
        for (const o of [s * 2.62, s * 3.12]) { const r = pq(o, 0, h); B.quad('brick', '#b7a282', r[0], r[1], r[2], r[3]); B.quad('brick', '#b7a282', r[1], r[0], r[3], r[2]); }
        B.quad('ashlar', '#a89678', at(a, s * 2.6, a[1] + h), at(b, s * 2.6, b[1] + h), at(b, s * 3.14, b[1] + h), at(a, s * 3.14, a[1] + h));
        if (s > 0) for (const t of [.2, .7]) B.box('brick', '#bda98a', .9, .75, .55, a[0] + dx * t + nx * 2.87, a[1] + (b[1] - a[1]) * t + h, a[2] + dz * t + nz * 2.87, -Math.atan2(dz, dx));
      }
    }
    for (let x = -198; x <= 198; x += 66) {
      if (B.bare && Math.abs(x) > 60) continue;
      const y = wallTop(x), z = wallLine(x), ry = -Math.atan2(wallLine(x + 4) - wallLine(x - 4), 8), c = Math.cos(ry), s = Math.sin(ry);
      const at = (lx, lz) => [x + c * lx + s * lz, z - s * lx + c * lz];
      const low = wallGround(x) - 3;
      for (const lz of [-5.6, 5.6]) { const [px, pz] = at(0, lz); B.box('brick', '#c4b092', 12, y - low + .2, 1.4, px, low, pz, ry); for (const k of [-4, 0, 4]) { const [ax, az] = at(k, lz); archBay(B, 'brick', '#c4b092', 4, 5.4, 1.2, 1.7, 3.4, ax, y, az, ry); } }
      for (const lx of [-5.6, 5.6]) { for (const lz of [-3.9, 3.9]) { const [px, pz] = at(lx, lz); B.box('brick', '#c4b092', 1.2, 5.4, 2.4, px, y, pz, ry); } const [px, pz] = at(lx, 0); archBay(B, 'brick', '#c4b092', 5.6, 5.4, 1.2, 3.6, 4.4, px, y, pz, ry + Math.PI / 2); B.box('brick', '#c4b092', 1.4, y - low + .2, 12, px, low, pz, ry); }
      B.box('ashlar', '#a89678', 14, .7, 13, x, y + 5.4, z, ry);
      for (let k = -6; k <= 6; k += 2.4) for (const lz of [-6.2, 6.2]) { const [px, pz] = at(k, lz); B.box('brick', '#bda98a', 1.2, 1.3, .6, px, y + 6.1, pz, ry); }
      B.box('brick', '#bda98a', 7, 3.6, 6, x, y + 6.1, z, ry); B.hip('tile', '#666d74', 8, 7, 2.6, x, y + 9.7, z, ry, .9, .6);
    }
    if (B.bare) return;
    for (let i = 0; i < 900; i++) { const x = B.r.range(-250, 250), z = B.r.range(-135, 135); if (Math.abs(z - wallLine(x)) > 11) B.ball('soft', B.r.pick(['#587a38', '#6b8a40', '#45682f', '#7a8a40']), B.r.range(1.2, 3.4), x, hillAt(x, z) + .9, z, 1.1, .85, 1.1, 1); }
    hills(group, {r: 520, n: 24, h: [40, 90], color: '#8a9a78', green: '#6a8058', seed: 6});
    hills(group, {r: 900, n: 30, h: [90, 190], color: '#8c9cae', green: '#7a8c98', seed: 16});
  },
  petra(B) {
    const S = '#d08a64', S2 = '#dc9a70', D = '#3a1d12';
    if (!B.bare) {
      for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) rock(B, ['#b8704c', '#a9603f', '#c27a52'][k % 3], 15, s * (27 + (k % 3) * 8), 8 + k * 7, -11 - (k % 2) * 6, .85, 1.1, .75); rock(B, '#a9603f', 20, s * 42, 6, 8, .7, 1.4, .9); }
      for (let k = -2; k <= 2; k++) rock(B, '#b56a48', 15, k * 12, 50, -18, 1, .8, .8);
      /* the Siq: a winding slot canyon leading in */
      for (let z = 32; z < 130; z += 5.5) for (const s of [-1, 1]) { const mid = Math.sin((z - 32) / 17) * 7, gap = 3.6 + Math.sin(z * .37) * 1.2; for (let y = 0; y < 3; y++) rock(B, ['#b8704c', '#a9603f', '#c27a52', '#9c5236'][(y + Math.floor(z)) % 4], 7.5, mid + s * (gap + 6.4 + y * 1.1 * Math.sin(z + y)), 3 + y * 8.5, z, 1, 1.05, .8); }
    }
    /* the carved cliff, with the doorway left open into a plain chamber */
    for (const s of [-1, 1]) B.box('sandstone', '#c97f58', 24, 44, 8, s * 14, 0, -10);
    B.box('sandstone', '#c97f58', 4, 33, 8, 0, 11, -10);
    for (const s of [-1, 1]) B.box('sandstone', '#8a4a30', .8, 11, 12, s * 6.4, 0, -20); B.box('sandstone', '#8a4a30', 13.6, 11, .8, 0, 0, -26.4); B.box('sandstone', '#7a4028', 13.6, .8, 12.8, 0, 11, -20); for (const s of [-1, 1]) B.box('sandstone', '#8a4a30', 4.4, 11, .8, s * 4.2, 0, -14.2);
    for (let i = 0; i < 4; i++) B.box('ashlar', S, 27 - i * 1.5, .4, 9 - i, 0, i * .4, -2.2 - i * .4);
    for (const x of [-11, -7, -2.6, 2.6, 7, 11]) column(B, x, 1.6, -3.6, 16, 1, {c: S2, order: 'corinth', m: 'sandstone'});
    B.box('sandstone', S, 26, 1.8, 4.2, 0, 17.6, -4.2); for (let x = -12; x <= 12; x += 1.4) B.ball('sandstone', S2, .45, x, 18.4, -2.1, 1, 1.2, .6);
    B.tri('sandstone', S2, [[-6.5, 19.4, -2.6], [6.5, 19.4, -2.6], [0, 23.6, -2.6]]); for (const k of [-1, 1]) B.beam('sandstone', S, [k * 6.8, 19.5, -2.5], [0, 23.9, -2.5], .35);
    archPanel(B, 'plain', D, 3.6, 9, 0, 1.6, -13.9); for (const x of [-9, 9]) { B.box('plain', D, 2.2, 5, .3, x, 1.6, -5.85); B.box('sandstone', S2, 3, .7, .9, x, 6.6, -5.7); B.tri('sandstone', S2, [[x - 1.5, 7.3, -5.3], [x + 1.5, 7.3, -5.3], [x, 8.6, -5.3]]); }
    B.box('sandstone', S, 24, 2, 3, 0, 23.8, -5);
    for (const s of [-1, 1]) { for (const x of [6.6, 10.6]) column(B, s * x, 25.8, -3.8, 9.4, .7, {c: S2, order: 'corinth', m: 'sandstone'}); B.box('sandstone', S, 6.6, 1.2, 3, s * 8.6, 35.2, -4.4); B.tri('sandstone', S2, s < 0 ? [[-11.9, 36.4, -3], [-5.3, 36.4, -3], [-5.3, 39.4, -3]] : [[5.3, 36.4, -3], [11.9, 36.4, -3], [5.3, 39.4, -3]]); sculpt(B, {wear: 'chiton', female: true, top: S2, skin: S2, hair: S2}, {pose: 'wave', x: s * 8.6, y: 25.8, z: -5, h: 6.2, color: S2, m: 'sandstone'}); }
    B.cyl('sandstone', S, 3.4, 3.4, 8.6, 0, 25.8, -4.4, 28); for (let i = 0; i < 6; i++) { const a = Math.PI * (i / 5); column(B, Math.cos(a) * 3.8, 25.8, -4.4 + Math.sin(a) * 3.4, 8.4, .42, {c: S2, order: 'corinth', m: 'sandstone'}); }
    B.cone('sandstone', S2, 4.6, 3.4, 0, 34.4, -4.4, 24); B.jar(S, 0, 37.6, -4.4, 3.4); sculpt(B, {wear: 'gown', female: true, top: S2, skin: S2, hair: S2}, {x: 0, y: 27, z: -.9, h: 5.6, color: S2, m: 'sandstone'});
  },
  colosseum(B) {
    const A = 94, C = 78, N = 80, T = '#dcc9a4';
    const ring = (rx, rz, y, h, kind, ruinFrom) => {
      for (let i = 0; i < N; i++) {
        const t = i / N * TAU, t2 = (i + 1) / N * TAU, x1 = Math.cos(t) * rx, z1 = Math.sin(t) * rz, x2 = Math.cos(t2) * rx, z2 = Math.sin(t2) * rz;
        if (ruinFrom && !B.walk && i > 6 && i < 38) continue;
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, w = Math.hypot(x2 - x1, z2 - z1), ry = -Math.atan2(z2 - z1, x2 - x1);
        if (kind === 'arch') {
          archBay(B, 'ashlar', T, w + .12, h - 1, 3, w * .6, h * .72, mx, y, mz, ry);
          B.cyl('soft', '#efe2c4', .42, .5, h - 2, x1 * (1 + 1.8 / rx), y, z1 * (1 + 1.8 / rz), 12); B.box('soft', '#efe2c4', 1.3, .5, 1.3, x1 * (1 + 1.8 / rx), y + h - 2, z1 * (1 + 1.8 / rz), ry);
          if (B.walk && y > 1 && i % 5 === 0) sculpt(B, {wear: 'chiton', top: '#efe9da', skin: '#efe9da', hair: '#efe9da'}, {pose: i % 3 ? 'stand' : 'wave', x: mx, y: y + .02, z: mz, h: 4, ry: Math.atan2(mx / (rx * rx), mz / (rz * rz)), color: '#efe9da'});
        } else { B.box('ashlar', T, w + .2, h - 1, 2.4, mx, y, mz, ry); if (i % 2 === 0) B.box('plain', '#4a3824', w * .25, h * .24, 2.6, mx, y + h * .42, mz, ry); for (const k of [-.33, .33]) B.box('ashlar', '#cdb890', .5, .9, 3.3, mx + (x2 - x1) * k, y + h * .74, mz + (z2 - z1) * k, ry); }
        B.box('soft', '#efe2c4', w + .3, 1, 4.4, mx, y + h - 1, mz, ry);
      }
    };
    ring(A, C, 0, 12.3, 'arch', true); ring(A, C, 12.3, 12, 'arch', true); ring(A, C, 24.3, 12, 'arch', true); ring(A, C, 36.3, 12.2, 'wall', true);
    ring(A - 9, C - 9, 0, 11, 'arch'); ring(A - 9, C - 9, 11, 10, 'wall'); ring(A - 9, C - 9, 21, 9, 'wall');
    /* tiers of marble seats, broken by the two great entrances */
    for (let s = 0; s < 14; s++) { const rx = A - 14 - s * 2.9, rz = C - 14 - s * 2.75; for (let i = 0; i < N; i++) { if (i % 40 < 2 || i % 40 > 38) continue; const t = (i + .5) / N * TAU, w = Math.hypot(Math.sin(t) * rx, Math.cos(t) * rz) * TAU / N + .4; B.box('marble', s % 5 === 4 ? '#c4ae88' : '#e2d2b0', w, 27.6 - s * 1.75, 3, Math.cos(t) * rx, 0, Math.sin(t) * rz, -Math.atan2(Math.cos(t) * rz, -Math.sin(t) * rx)); } }
    for (let i = 0; i < N; i++) { if (i % 40 < 1 || i % 40 > 39) continue; const t = (i + .5) / N * TAU, rx = 44, rz = 29, w = Math.hypot(Math.sin(t) * rx, Math.cos(t) * rz) * TAU / N + .3; B.box('marble', '#d8c8a4', w, 3.6, 1, Math.cos(t) * rx, 0, Math.sin(t) * rz, -Math.atan2(Math.cos(t) * rz, -Math.sin(t) * rx)); B.box('paint', '#8a2f22', w, .5, 1.1, Math.cos(t) * rx, 3.6, Math.sin(t) * rz, -Math.atan2(Math.cos(t) * rz, -Math.sin(t) * rx)); }
    if (B.walk) { const g = new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2); g.scale(44, 1, 29); B.add(g, 'sand', '#d8b880', 0, .06, 0); B.box('wood', '#8a6a44', 8, .08, 6, -10, .06, 0); }
    else { for (let k = -5; k <= 5; k++) B.box('brick', '#a9744c', 2, 3, 2 * 30 * Math.sqrt(1 - Math.pow(k / 6, 2)), k * 7, 0, 0); B.box('wood', '#b08a56', 30, .4, 34, -20, 3, 0); }
    if (B.walk) for (let i = 0; i < N; i += 2) { const t = i / N * TAU; B.beam('wood', '#6a5030', [Math.cos(t) * A, 46, Math.sin(t) * C], [Math.cos(t) * A, 53, Math.sin(t) * C], .22); B.beam('cloth', '#c9b48a', [Math.cos(t) * A, 52.6, Math.sin(t) * C], [Math.cos(t) * 60, 45, Math.sin(t) * 48], .09); }
  },
  chichen(B) {
    let w = 55.3;
    for (let i = 0; i < 9; i++) { B.taper('ashlar', i % 2 ? '#d5cab0' : '#cbbfa4', w, 2.66, w, w - 1.6, w - 1.6, 0, i * 2.66, 0); B.box('ashlar', '#ded3b8', w - 1.3, .28, w - 1.3, 0, i * 2.66 + 2.4, 0); for (let k = -w / 2 + 3; k < w / 2 - 2; k += 3.4) if (Math.abs(k) > 8) for (const s of [-1, 1]) { B.box('ashlar', '#b7ab90', 1.6, 1.3, .5, k, i * 2.66 + .5, s * (w / 2 - .5)); B.box('ashlar', '#b7ab90', .5, 1.3, 1.6, s * (w / 2 - .5), i * 2.66 + .5, k); } w -= 4.1; }
    /* four stairs of 91 steps, with balustrades */
    for (let f = 0; f < 4; f++) {
      const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a);
      flight(B, 'ashlar', '#e0d6bd', [s * 33, 0, c * 33], [s * 8.4, 24, c * 8.4], 11, 24 / 91, 0);
      for (const k of [-6.1, 6.1]) B.quad('ashlar', '#c9bda2', [s * 33.6 + c * (k - .6), .7, c * 33.6 - s * (k - .6)], [s * 33.6 + c * (k + .6), .7, c * 33.6 - s * (k + .6)], [s * 8.4 + c * (k + .6), 24.7, c * 8.4 - s * (k + .6)], [s * 8.4 + c * (k - .6), 24.7, c * 8.4 - s * (k - .6)]);
    }
    for (const x of [-6.1, 6.1]) { B.box('soft', '#c4b89c', 1.6, 1.1, 2.6, x, 0, 34.6); B.ball('soft', '#c4b89c', 1, x, 1.3, 35.8, 1, .75, 1.3); B.box('soft', '#a89c80', 1.1, .2, 1.4, x, .7, 36.8); for (const k of [-.35, .35]) B.ball('plain', '#2a2018', .14, x + k, 1.8, 36.6); for (let t = 0; t < 4; t++) B.cone('soft', '#efe6cc', .09, .3, x - .45 + t * .3, .85, 37.1, 5); }
    B.box('ashlar', '#d5cab0', 16.8, .4, 16.8, 0, 23.6, 0);
    for (const s of [-1, 1]) { B.box('ashlar', '#d5cab0', 1.2, 6, 13, s * 6.6, 24, 0); B.box('ashlar', '#d5cab0', 4.4, 6, 1, s * 4.2, 24, 6.5); } B.box('ashlar', '#d5cab0', 12.4, 6, 1.2, 0, 24, -6); B.box('ashlar', '#d5cab0', 4.2, 1.6, 1, 0, 28.4, 6.5); B.box('ashlar', '#c4b89c', 14.6, .6, 14.6, 0, 29.9, 0);
    for (const x of [-1.5, 1.5]) column(B, x, 24, 6.7, 4.6, .55, {c: '#e0d6bd', order: 'plain'});
    B.box('ashlar', '#c4b89c', 15, .8, 14, 0, 30.4, 0); for (let k = -6.6; k <= 6.6; k += 1.6) B.box('ashlar', '#d5cab0', .9, 1, .7, k, 31.2, 6.4);
    if (B.bare) return;
    /* the great ball court, north-west */
    for (const s of [-1, 1]) { B.box('ashlar', '#cbbfa4', 7, 8, 70, -92 + s * 14, 0, 20); B.box('ashlar', '#d5cab0', 9, 1, 72, -92 + s * 14, 8, 20); B.add(new THREE.TorusGeometry(.9, .24, 10, 24).rotateY(Math.PI / 2), 'ashlar', '#b7ab90', -92 + s * 10.3, 6, 20); B.box('ashlar', '#c4b89c', 3, 1.4, 66, -92 + s * 9, 0, 20); }
    for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) column(B, 46 + x * 4.2, 0, -46 - z * 4.2, 4.4, .55, {c: '#cbbfa4', order: 'plain'});
  },
  machu(B) {
    const G = ['#86a04a', '#97ab52'], ST = '#b3aa9a';
    if (!B.bare) peak(B, -20, -190, 92, 180, 1, '#56743f');
    if (!B.bare) peak(B, 60, -150, 44, 70, 4, '#64823f');
    for (let i = 0; i < 12; i++) {
      const w = 190 - i * 9, z = 70 - i * 7.5;
      B.box('poly', ST, w, 2.4, 2, 0, i * 2.4, z + 4); B.box('grass', G[i % 2], w, .2, 7.6, 0, i * 2.4 + 2.2, z - .8); B.box('grass', '#6f8a3c', w, 2.2, 6, 0, i * 2.4, z - 1.4);
      flight(B, 'poly', '#c4bcae', [(i % 2 ? 9 : -5) - 2, i * 2.4, z + 8.4], [(i % 2 ? 9 : -5) + 2, i * 2.4 + 2.4, z + 5.2], 2, .3, i * 2.4);
    }
    B.box('grass', '#8ea24e', 110, 28.8, 80, 0, 0, -58);
    const house = (x, z, w, d, ry, roof) => {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + c * lx + s * lz, z - s * lx + c * lz];
      const wall = (lx, lz, ww, h, dd, y = 28.8) => { const [px, pz] = at(lx, lz); B.box('poly', '#bcb3a3', ww, h, dd, px, y, pz, ry); };
      for (const k of [-1, 1]) wall(k * (w / 4 + .4), d / 2, w / 2 - .8, 3.2, .9); wall(0, d / 2, 1.7, .7, .9, 31.3);
      wall(0, -d / 2, w, 3.2, .9); for (const k of [-1, 1]) wall(k * w / 2, 0, .9, 3.2, d);
      B.gableEnds('poly', '#a89f90', w, d, 3, x, 32, z, ry); if (roof) B.gable('thatch', '#c2a05e', w, d, 3, x, 32, z, ry, .5, .3); else for (let k = -w / 2 + .6; k < w / 2; k += 1.6) { const [px, pz] = at(k, 0); B.beam('wood', '#7a5a38', [px - s * d / 2, 32, pz - c * d / 2], [px, 34.8, pz], .07); }
      for (const k of [-1, 1]) { const [px, pz] = at(k * w / 4, -d / 2 + .46); B.box('plain', '#2a1e14', .7, .8, .12, px, 30.2, pz, ry); }
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i === 1 && j > 0) continue; house(-36 + i * 22 + B.r.range(-3, 3), -86 + j * 17, B.r.range(9, 15), 7, B.r.range(-.15, .15), B.r() < .55); }
    B.box('grass', '#9db458', 16, .2, 56, -14, 28.8, -54);
    B.cyl('poly', '#c6bdad', 6, 6.4, 5, 36, 28.8, -30, 28, 0); B.box('poly', '#bcb3a3', 4, 1.2, 4, 36, 33.8, -30);
    /* the carved "hitching post of the sun" */
    B.box('rock', '#9a948a', 5, 1.4, 4, 4, 28.8, -70); B.box('rock', '#a8a298', 2.6, .9, 2.2, 4, 30.2, -70); B.taper('rock', '#b4aea4', 1, 1.6, .8, .7, .55, 4, 31.1, -70, .4);
    if (!B.bare) for (let i = 0; i < 400; i++) { const a = B.r() * TAU, d = B.r.range(115, 230), x = Math.cos(a) * d, z = -50 + Math.sin(a) * d; B.ball('soft', B.r.pick(['#4c6a38', '#5d7a42', '#3f5c30']), B.r.range(3, 8), x, -1, z, 1.4, .8, 1.4, 1); }
  },
  redeemer(B) {
    const W = '#e8e4d8', lift = B.bare ? -116 : 0;
    const statue = y => {
      B.box('soft', '#b9b2a4', 9, 1, 9, 0, y, 0); B.box('marble', '#c9c4b8', 6.4, 7, 6.4, 0, y + 1, 0); for (const s of [-1, 1]) { B.box('plain', '#4a3a2a', 1.6, 3, .2, 0, y + 1, s * 3.25); }
      sculpt(B, {wear: 'robe', top: W, skin: W, hair: W, beard: W, hairStyle: 'long', sleeves: 'wide', drape: W, sleeveColor: W}, {x: 0, y: y + 8, z: 0, h: 30, color: W, bones: b => { b.armL.rotation.set(0, 0, -1.55); b.armR.rotation.set(0, 0, 1.55); b.foreL.rotation.set(0, 0, 0); b.foreR.rotation.set(0, 0, 0); b.head.rotation.x = .2; }});
    };
    if (B.bare) { B.box('ashlar', '#c9c2b2', 16, 6, 16, 0, 0, 0); statue(6); return; }
    B.lathe('grass', '#4f7240', [[170, 0], [115, 30], [70, 62], [40, 90], [22, 108], [17, 112]], 0, -1, 0, 40);
    for (const [x, y, z, r] of [[14, 80, 20, 22], [-20, 68, 24, 20], [0, 94, -14, 14]]) rock(B, '#8a8578', r, x, y, z, .7, 1.2, .5);
    B.cyl('ashlar', '#c9c2b2', 20, 18, 5, 0, 111, 0, 32); B.cyl('marble', '#d8d2c4', 20, 20, .3, 0, 116, 0, 32);
    const ring = Array.from({length: 33}, (_, i) => { const a = i / 32 * TAU; return [Math.cos(a) * 19.4, 116.3, Math.sin(a) * 19.4]; }); rail(B, ring, {color: '#d8d2c4', m: 'soft', r: .09, gap: 1.2});
    statue(116.3);
    for (let i = 0; i < 1100; i++) { const a = B.r() * TAU, t = B.r(), d = 24 + t * 140, y = d < 40 ? 108 - (d - 24) * 1.1 : d < 70 ? 90 - (d - 40) : d < 115 ? 60 - (d - 70) * .67 : 30 - (d - 115) * .55; B.ball('soft', B.r.pick(['#3f6a32', '#558040', '#2f5a2a', '#47702f']), B.r.range(2, 4.6), Math.cos(a) * d, y - 2.5, Math.sin(a) * d, 1.2, .85, 1.2, 1); }
    /* Rio below: city blocks, the bay and Sugarloaf */
    for (let i = 0; i < 1300; i++) { const a = B.r() * TAU, d = B.r.range(180, 520), x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 380 || Math.hypot(x - 260, z - 430) < 110) continue; B.box(B.r() < .5 ? 'glass' : 'plaster', B.r.pick(['#e8e0d0', '#d8c8b0', '#c9d0d8', '#c97f62', '#f0ece4']), B.r.range(7, 16), B.r.range(5, d > 300 ? 34 : 14), B.r.range(7, 16), x, -1, z, B.r() * .6); }
    B.lathe('rock', '#8a8070', [[75, 0], [50, 30], [38, 75], [26, 100], [12, 114], [0, 117]], 300, -2, 560, 32); B.lathe('grass', '#557a40', [[95, 0], [60, 26], [30, 40], [0, 44]], 215, -2, 520, 24);
  },
  taj(B, group) {
    const M = '#f4efe4', M2 = '#e9e3d6', y = 9;
    B.box('sandstone', '#c07a5a', 130, 2, 130, 0, 0, 0); B.box('marble', M2, 100, 7, 100, 0, 2, 0);
    flight(B, 'sandstone', '#c07a5a', [0, 0, 70], [0, 2, 65], 12, .25);
    for (const s of [-1, 1]) flight(B, 'marble', M2, [s * 17, 2, 57], [s * 2, 9, 57], 4, .28, 2);
    B.box('marble', M2, 6, 7, 9, 0, 2, 54.5);
    for (const s of [-1, 1]) for (let k = -48; k <= 48; k += 3) { B.box('marble', M, .5, 1, .5, s * 49.5, y, k); if (Math.abs(k) > 4 || s < 0) B.box('marble', M, .5, 1, .5, k, y, s * 49.5); }
    for (const s of [-1, 1]) { B.box('marble', M2, .5, .3, 100, s * 49.5, y + 1, 0); B.box('marble', M2, s > 0 ? 45 : 100, .3, .5, s > 0 ? -27 : 0, y + 1, s * 49.5); } B.box('marble', M2, 45, .3, .5, 27, y + 1, 49.5);
    /* the tomb: walls of arched recesses, the front great arch open into the chamber */
    const face = (a) => {
      const c = Math.cos(a), s = Math.sin(a), P = (x, yy, z) => [x * c + z * s, yy, -x * s + z * c], front = a === 0;
      const box = (col, w, h, d, x, yy, z, m = 'marble') => B.box(m, col, w, h, d, ...P(x, yy, z), a);
      for (const k of [-1, 1]) {
        box(M, 5.5, 35, 2.4, k * 9, y, 28.6); box(M, 9, 30, 2, k * 19.6, y, 18.3 + 9.6 * 0); box('#d8d0c0', .5, 22, .2, k * 6.2, y, 29.9);
        for (const yy of [y + 1.5, y + 15.5]) { archPanel(B, 'marble', '#cfc6b4', 7.4, 11, ...P(k * 19.6, yy, 19.35), a, {pointed: true, d: .2}); archPanel(B, 'plain', '#6d6458', 5.6, 9.4, ...P(k * 19.6, yy, 19.48), a, {pointed: true, d: .12}); }
        B.cyl('marble', M2, .45, .45, 40, ...P(k * 11.8, y, 29.6), 8); B.cone('marble', M, .7, 2.4, ...P(k * 11.8, y + 40, 29.6), 8);
      }
      box(M, 12.6, 14, 2.4, 0, y + 21, 28.6); box(M, 24, .9, 3, 0, y + 35, 28.6); box('#3a3a3a', 13.4, .5, .2, 0, y + 22, 29.9, 'plain'); box('#3a3a3a', .5, 22, .2, -6.6, y, 29.9, 'plain'); box('#3a3a3a', .5, 22, .2, 6.6, y, 29.9, 'plain');
      if (!front) { archPanel(B, 'marble', '#cfc6b4', 12.6, 21.4, ...P(0, y, 27.2), a, {pointed: true, d: .6}); archPanel(B, 'plain', '#6d6458', 5, 8, ...P(0, y, 27.6), a, {pointed: true, d: .2}); }
    };
    for (let f = 0; f < 4; f++) face(f * Math.PI / 2);
    for (const [x, z] of [[-23.75, -23.75], [23.75, -23.75], [-23.75, 23.75], [23.75, 23.75]]) B.box('marble', M, 10, 30, 10, x * .86, y, z * .86);
    /* the chamber with the screened cenotaphs */
    B.box('marble', '#e4ddcc', 24, .12, 24, 0, y, 0);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (Math.abs(a - Math.PI / 2) < .3) continue; archBay(B, 'marble', '#f0e8d4', 1.45, 2.4, .12, 1, 1.9, Math.cos(a) * 5.4, y, Math.sin(a) * 5.4, -a + Math.PI / 2); }
    B.box('marble', M, 2.4, .5, 4, 0, y, 0); B.box('marble', M, 1.2, .9, 2.8, 0, y + .5, 0); B.box('marble', M, 1.6, .4, 3, 3, y, .4); B.box('marble', M, .8, .7, 2.2, 3, y + .4, .4);
    for (const [x, z, col] of [[0, 1, '#2f7a5a'], [0, -1, '#a8384a'], [3, 1.2, '#2f5a9a']]) for (let k = 0; k < 5; k++) B.ball('paint', col, .09, x + Math.cos(k * 1.256) * .2, y + 1.42, z + Math.sin(k * 1.256) * .2);
    B.box('marble', M2, 58, 1.2, 39, 0, y + 30, 0); B.box('marble', M2, 39, 1.2, 58, 0, y + 30, 0);
    B.cyl('marble', M, 11.5, 11.5, 9, 0, y + 31, 0, 40);
    B.lathe('marble', M, [[11.3, 0], [12.4, 2], [13.3, 4.4], [13.5, 7.6], [12.8, 10.4], [11, 13.4], [8, 16.6], [5, 19], [2.6, 20.8], [1.2, 22.4], [0, 23]], 0, y + 40, 0, 56);
    B.lathe('paint', '#d5a437', [[1.3, 0], [.5, 1], [1.2, 2.2], [.4, 3.2], [.8, 4], [.2, 5], [.15, 7.5], [0, 7.8]], 0, y + 62, 0, 16);
    for (const [x, z] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; column(B, x + Math.cos(a) * 3.3, y + 31.2, z + Math.sin(a) * 3.3, 4.5, .36, {c: M, order: 'plain'}); } B.cyl('marble', M2, 4.4, 4.4, .7, x, y + 35.7, z, 20); B.lathe('marble', M, [[3.9, 0], [4.4, 1.8], [3.7, 3.6], [2, 5.2], [.8, 6], [0, 6.4]], x, y + 36.4, z, 28); B.cyl('paint', '#d5a437', .1, .1, 1.6, x, y + 42.6, z, 6); }
    for (const [x, z] of [[-47, -47], [47, -47], [-47, 47], [47, 47]]) {
      B.cyl('marble', M, 2.2, 3.2, 36, x, y, z, 28, 0, -Math.sign(z) * .012, Math.sign(x) * .012);
      const X = x + Math.sign(x) * .25, Z = z + Math.sign(z) * .25;
      for (const hh of [12, 24, 35]) { B.cyl('marble', M2, 3.7, 2.9, .9, X, y + hh, Z, 28); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; B.box('marble', M, .16, .9, .16, X + Math.cos(a) * 3.5, y + hh + .9, Z + Math.sin(a) * 3.5); } B.add(new THREE.TorusGeometry(3.5, .12, 6, 32).rotateX(Math.PI / 2), 'marble', M, X, y + hh + 1.8, Z); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.cyl('marble', M, .22, .22, 3, X + Math.cos(a) * 1.9, y + 36, Z + Math.sin(a) * 1.9, 8); }
      B.lathe('marble', M, [[2.8, 0], [2.7, 1], [1.8, 2.4], [.4, 3.4], [0, 3.6]], X, y + 39, Z, 24);
    }
    if (B.bare) return;
    /* mosque and guest house in red sandstone */
    for (const s of [-1, 1]) { const x = s * 96; B.box('sandstone', '#b4604a', 24, 2, 62, x, 0, 0); B.box('sandstone', '#b4604a', 20, 14, 56, x, 2, 0); for (const k of [-18, 0, 18]) { archPanel(B, 'marble', M, k ? 10 : 14, k ? 11 : 13, x - s * 10.1, 2, k, Math.PI / 2, {pointed: true, d: .2}); archPanel(B, 'plain', '#4a2a20', k ? 7.6 : 11, k ? 9.4 : 11.4, x - s * 10.25, 2, k, Math.PI / 2, {pointed: true, d: .12}); B.lathe('marble', M, [[5.6, 0], [6.6, 3], [5.4, 6], [2, 8.6], [0, 9.4]], x, 16, k, 28); } }
    /* the four-part garden with its water channels */
    for (const s of [-1, 1]) { B.box('grass', '#6f9a44', 55, .2, 68, s * 34, 0, 106); B.box('grass', '#6f9a44', 55, .2, 68, s * 34, 0, 182); for (let z = 76; z < 214; z += 9) B.cypress(s * 9.6, z, 7); B.box('marble', M2, .6, .5, 150, s * 4.4, 0, 142); B.box('sandstone', '#c08a6a', 2.2, .24, 150, s * 5.8, 0, 142); }
    B.box('marble', M2, 16, 1, 16, 0, 0, 144); B.box('plain', '#4f93a3', 12, .1, 12, 0, 1, 144);
    B.box('plain', '#4f93a3', 8.2, .1, 64, 0, .3, 104); B.box('plain', '#4f93a3', 8.2, .1, 64, 0, .3, 184);
    for (let z = 76; z < 214; z += 6) if (Math.abs(z - 144) > 9) B.cyl('marble', M, .12, .18, .7, 0, .35, z, 8);
    /* the great gate */
    for (const s of [-1, 1]) B.box('sandstone', '#b4604a', 14, 26, 14, s * 14, 0, 232);
    archBay(B, 'sandstone', '#b4604a', 14.4, 26, 12, 9, 17, 0, 0, 232, 0); B.box('marble', M, 43, 1.2, 15, 0, 26, 232); for (let k = -16; k <= 16; k += 4) B.lathe('marble', M, [[1.2, 0], [1.4, .8], [.9, 1.6], [0, 2.1]], k, 27.2, 238.6, 14);
  },
};
