/* Plants, rocks and animals: one detailed model each, drawn many times. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng, mat} from '../kit.js';

const TAU = Math.PI * 2, col = new THREE.Color();
function paint(geo, color, vary = .1, r) {
  if (geo.index) geo = geo.toNonIndexed();
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
  const p = geo.attributes.position, c = new Float32Array(p.count * 3); col.set(color); const k = 1 + (r ? (r() - .5) * vary * 2 : 0);
  for (let i = 0; i < p.count; i++) c.set([col.r * k, col.g * k, col.b * k], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
const rod = (L, a, b, r0, r1, color, r, seg = 7) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), len = d.length(), g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); L.push(paint(g, color, .1, r)); };
/* a single leaf or frond blade */
function blade(L, base, dir, len, width, droop, color, r, segs = 4) {
  const [bx, by, bz] = base, [dx, dy, dz] = dir, sx = -dz, sz = dx, sl = Math.hypot(sx, sz) || 1, v = [];
  let prev = null;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, w = width * Math.sin(t * Math.PI * .9 + .18) * .5, x = bx + dx * len * t, y = by + dy * len * t - droop * t * t, z = bz + dz * len * t;
    const cur = [[x + sx / sl * w, y - w * .35, z + sz / sl * w], [x, y, z], [x - sx / sl * w, y - w * .35, z - sz / sl * w]];
    if (prev) v.push(...prev[0], ...prev[1], ...cur[1], ...prev[0], ...cur[1], ...cur[0], ...prev[1], ...prev[2], ...cur[2], ...prev[1], ...cur[2], ...cur[1]);
    prev = cur;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); L.push(paint(g, color, .2, r));
}
/* a clump of many small leaves, for crowns and shrubs */
function clump(L, x, y, z, R, color, r, n = 90, size = .28) {
  const v = [];
  for (let i = 0; i < n; i++) {
    const u = r() * TAU, w = Math.acos(r.range(-1, 1)), d = R * Math.cbrt(r.range(.25, 1)), px = x + Math.sin(w) * Math.cos(u) * d, py = y + Math.cos(w) * d * .75, pz = z + Math.sin(w) * Math.sin(u) * d;
    const a = r() * TAU, s = size * r.range(.6, 1.3), ax = Math.cos(a) * s, az = Math.sin(a) * s, ay = r.range(-.4, .4) * s;
    v.push(px - ax, py - ay, pz - az, px - az * .45, py + s * .2, pz + ax * .45, px + ax, py + ay, pz + az, px - ax, py - ay, pz - az, px + ax, py + ay, pz + az, px + az * .45, py + s * .2, pz - ax * .45);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  const nr = new Float32Array(v.length); for (let i = 0; i < v.length; i += 3) { const nx = v[i] - x, ny = (v[i + 1] - y) + R * .8, nz = v[i + 2] - z, l = Math.hypot(nx, ny, nz) || 1; nr.set([nx / l, ny / l, nz / l], i); }
  g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); L.push(paint(g, color, .22, r));
}
const PLANTS = {
  palm(L, r) { const h = 7, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([t * t * 1.1, h * t, 0]); } for (let i = 0; i < 8; i++) { rod(L, pts[i], pts[i + 1], .23 - i * .012, .2 - i * .012, '#8a6a42', r); rod(L, [pts[i + 1][0], pts[i + 1][1] - .09, 0], [pts[i + 1][0], pts[i + 1][1], 0], .25 - i * .012, .21 - i * .012, '#6f5434', r); } const top = pts[8]; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + r() * .3, el = r.range(-.05, .75); blade(L, top, [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], r.range(2.8, 3.8), .85, r.range(1.2, 2.3), r.pick(['#4f8f36', '#5e9c3a', '#3f7a30']), r, 7); } for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(.13, 0); g.translate(top[0] + Math.cos(i * 2.4) * .26, top[1] - .25 - (i % 3) * .1, Math.sin(i * 2.4) * .26); L.push(paint(g, '#a8722a', .2, r)); } },
  tree(L, r) { rod(L, [0, 0, 0], [.1, 2.2, 0], .24, .15, '#6e5236', r); for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(), e = [Math.cos(a) * r.range(.8, 1.6), r.range(3, 4.4), Math.sin(a) * r.range(.8, 1.6)]; rod(L, [.08, r.range(1.5, 2.2), 0], e, .1, .04, '#6e5236', r, 5); clump(L, e[0], e[1], e[2], r.range(.9, 1.35), r.pick(['#4f7f32', '#5c8a3a', '#46722e']), r, 130, .24); } clump(L, 0, 4.6, 0, 1.3, '#659440', r, 150, .24); },
  olive(L, r) { rod(L, [0, 0, 0], [.2, 1, .1], .28, .2, '#6a5a44', r); for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(), e = [Math.cos(a) * 1.1, r.range(1.9, 2.7), Math.sin(a) * 1.1]; rod(L, [.2, 1, .1], e, .13, .04, '#6a5a44', r, 5); clump(L, e[0], e[1], e[2], .95, r.pick(['#7a8f5a', '#8a9c68', '#6c8250']), r, 150, .15); } },
  pine(L, r) { rod(L, [0, 0, 0], [0, 7, 0], .2, .05, '#5f4630', r); for (let i = 0; i < 11; i++) { const y = 1.6 + i * .52, R = 2 * (1 - i / 12.5); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + i * .7 + r() * .3; blade(L, [0, y, 0], [Math.cos(a), .12, Math.sin(a)], R * r.range(.8, 1.15), .7, R * .3, r.pick(['#2f5a34', '#386a3a', '#28502e']), r, 3); } } clump(L, 0, 7.1, 0, .35, '#2f5a34', r, 40, .16); },
  cypress(L, r) { rod(L, [0, 0, 0], [0, 1.4, 0], .16, .12, '#6d5034', r); for (let i = 0; i < 12; i++) { const t = i / 11; clump(L, 0, 1 + i * .52, 0, .25 + .62 * Math.sin(t * Math.PI * .85 + .3), '#315c33', r, 80, .17); } },
  jungle(L, r) { rod(L, [0, 0, 0], [0, 6, 0], .32, .2, '#6a5540', r); for (let k = 0; k < 4; k++) rod(L, [Math.cos(k * 1.57) * .8, 0, Math.sin(k * 1.57) * .8], [0, 1.3, 0], .08, .12, '#6a5540', r, 5); for (let i = 0; i < 7; i++) { const a = i * .9, e = [Math.cos(a) * r.range(1, 2.6), r.range(6, 8.5), Math.sin(a) * r.range(1, 2.6)]; rod(L, [0, r.range(4.5, 6), 0], e, .12, .05, '#6a5540', r, 5); clump(L, e[0], e[1], e[2], r.range(1.4, 2.1), r.pick(['#3f7a30', '#4c8a34', '#2f6228', '#5a9038']), r, 75, .55); } },
  blossom(L, r) { rod(L, [0, 0, 0], [0, 1.6, 0], .18, .12, '#5a4030', r); for (let i = 0; i < 5; i++) { const a = i * 1.26, e = [Math.cos(a) * 1.1, r.range(2.2, 3.1), Math.sin(a) * 1.1]; rod(L, [0, 1.4, 0], e, .08, .03, '#5a4030', r, 5); clump(L, e[0], e[1], e[2], .8, r.pick(['#e8a8b8', '#f2c4cc', '#d8889c']), r, 160, .13); } },
  bush(L, r) { for (let i = 0; i < 4; i++) clump(L, r.range(-.35, .35), r.range(.25, .55), r.range(-.35, .35), r.range(.35, .55), r.pick(['#587a38', '#6b8a40', '#45682f']), r, 80, .12); },
  scrub(L, r) { for (let i = 0; i < 26; i++) { const a = r() * TAU, el = r.range(.4, 1.4); blade(L, [r.range(-.15, .15), 0, r.range(-.15, .15)], [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], r.range(.25, .6), .05, .12, r.pick(['#8a8a52', '#9c9460', '#6f7a44']), r, 3); } },
  grass(L, r) { for (let i = 0; i < 22; i++) { const a = r() * TAU, d = r() * .45, el = r.range(.9, 1.5); blade(L, [Math.cos(a) * d, 0, Math.sin(a) * d], [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], r.range(.18, .48), .045, .08, r.pick(['#7a9a3f', '#8fae48', '#638a34', '#a2ac58']), r, 3); } },
  flower(L, r) { PLANTS.grass(L, r); for (let i = 0; i < 9; i++) { const x = r.range(-.4, .4), z = r.range(-.4, .4), h = r.range(.2, .45); rod(L, [x, 0, z], [x, h, z], .006, .006, '#5a7a34', r, 3); const g = new THREE.IcosahedronGeometry(.045, 0); g.scale(1, .55, 1); g.translate(x, h, z); L.push(paint(g, r.pick(['#e85a6a', '#f2c53a', '#f6f0e4', '#a86ac8']), .1, r)); } },
  reeds(L, r) { for (let i = 0; i < 30; i++) { const a = r() * TAU, d = r() * .8, x = Math.cos(a) * d, z = Math.sin(a) * d; blade(L, [x, 0, z], [r.range(-.15, .15), 1, r.range(-.15, .15)], r.range(1, 2.1), .08, .15, r.pick(['#7b9a43', '#93a850', '#617f36']), r, 4); if (i % 4 === 0) { const g = new THREE.SphereGeometry(.09, 7, 5); g.scale(1, .6, 1); g.translate(x, r.range(1.5, 2), z); L.push(paint(g, '#b8b860', .1, r)); } } },
  rock(L, r) { const g = new THREE.IcosahedronGeometry(.6, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 1 + .22 * Math.sin(x * 7 + 1) * Math.cos(z * 6) + .14 * Math.sin(y * 11 + x * 8); p.setXYZ(i, x * j * 1.2, Math.max(-.2, y * j * .75) + .2, z * j); } g.computeVertexNormals(); L.push(paint(g, '#a89c88', .1, r)); },
};
const geoCache = {};
const plantGeo = k => { if (!geoCache[k]) { const L = [], r = rng(k.length * 131 + k.charCodeAt(0)); PLANTS[k](L, r); geoCache[k] = mergeGeometries(L, false); } return geoCache[k]; };
let leafMat = null;
const SWAY = {value: 0};
function foliage() {
  if (leafMat) return leafMat;
  leafMat = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
  leafMat.onBeforeCompile = sh => { sh.uniforms.uSway = SWAY; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSway;').replace('#include <begin_vertex>', `#include <begin_vertex>
    float ph = instanceMatrix[3][0]*.21 + instanceMatrix[3][2]*.17;
    float k = max(0., position.y)*.018; transformed.x += sin(uSway*1.4+ph+position.y*.7)*k; transformed.z += cos(uSway*1.1+ph)*k*.6;`); };
  return leafMat;
}
/* kind, list of [x, y, z, scale, turn]; tint optional */
export function scatter(group, kind, spots, tint) {
  if (!spots.length) return;
  if (spots.length > 40) { const sectors = {}; let cx = 0, cz = 0; for (const p of spots) { cx += p[0] / spots.length; cz += p[2] / spots.length; } for (const p of spots) (sectors[Math.floor((Math.atan2(p[2] - cz, p[0] - cx) + Math.PI) / (Math.PI / 3)) % 6] ||= []).push(p); Object.values(sectors).forEach(a => bunch(group, kind, a, tint)); return; }
  bunch(group, kind, spots, tint);
}
function bunch(group, kind, spots, tint) {
  const m = new THREE.InstancedMesh(plantGeo(kind), kind === 'rock' ? mat('rock') : foliage(), spots.length), o = new THREE.Object3D(), c = new THREE.Color();
  let geo = m.geometry;
  if (kind === 'rock' && !geo.attributes.uv) { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) uv.set([(p.getX(i) + p.getZ(i)) / 2, p.getY(i) / 2], i * 2); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  spots.forEach(([x, y, z, s, a], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(0, a, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (tint) m.setColorAt(i, c.set(tint)); });
  m.castShadow = !['grass', 'flower', 'scrub'].includes(kind); m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); return m;
}
export const sway = t => { SWAY.value = t; };

/* ---------- animals with walking legs ---------- */
const KIND = {
  camel: {c: '#c49a62', leg: 1.35, body: [1.0, .5, .36], neck: [.55, .85], head: .2, hump: true, ear: .1, tail: .7},
  horse: {c: '#8a5a34', leg: 1.0, body: [.85, .38, .28], neck: [.45, .6], head: .18, ear: .14, mane: '#3a2414', tail: .8},
  donkey: {c: '#8d8279', leg: .72, body: [.62, .32, .25], neck: [.32, .36], head: .16, ear: .28, mane: '#4a4038', tail: .55},
  ox: {c: '#8a6448', leg: .75, body: [.95, .52, .4], neck: [.3, .12], head: .24, horn: .34, ear: .12, tail: .75},
  llama: {c: '#e4d4b4', leg: .8, body: [.52, .34, .26], neck: [.14, .8], head: .13, ear: .18, tail: .2},
  goat: {c: '#cfc2ac', leg: .46, body: [.42, .24, .18], neck: [.16, .26], head: .11, horn: .18, ear: .1, tail: .14},
  sheep: {c: '#e6ddc8', leg: .4, body: [.5, .34, .3], neck: [.14, .14], head: .12, face: '#4a4038', ear: .1, tail: .12},
  dog: {c: '#b0824e', leg: .38, body: [.34, .16, .13], neck: [.12, .18], head: .11, ear: .1, tail: .3},
  cat: {c: '#c09058', leg: .18, body: [.2, .1, .09], neck: [.06, .12], head: .075, ear: .06, tail: .28},
  elephant: {c: '#8a8580', leg: 1.4, body: [1.6, 1.0, .75], neck: [.4, .35], head: .55, ear: .7, trunk: true, tail: .9},
  horse_w: {c: '#e8e0d4', leg: 1.0, body: [.85, .38, .28], neck: [.45, .6], head: .18, ear: .14, mane: '#cfc6b8', tail: .8},
};
let animalMat = null;
export function animal(kind, seed = 1) {
  const K = KIND[kind], r = rng(seed * 31 + kind.length), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  animalMat ||= new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
  const mesh = (L, parent) => { const m = new THREE.Mesh(mergeGeometries(L, false), animalMat); m.castShadow = true; parent.add(m); return m; };
  const [bl, bh, bw] = K.body, by = K.leg + bh * .62, el = (x, y, z, sx, sy, sz, c = K.c, ws = 14, hs = 10) => { const s = new THREE.SphereGeometry(1, ws, hs); s.scale(sx, sy, sz); s.translate(x, y, z); return paint(s, c, .06, r); };
  const L = [el(0, by, 0, bl, bh, bw), el(bl * .55, by + bh * .08, 0, bl * .5, bh * .98, bw * .95), el(-bl * .55, by + bh * .05, 0, bl * .5, bh * .95, bw * 1.02)];
  if (K.hump) L.push(el(-bl * .05, by + bh * .85, 0, bl * .42, bh * .7, bw * .72));
  rod(L, [-bl * .98, by + bh * .2, 0], [-bl * 1.16, by - K.tail * .55, 0], bw * .1, bw * .06, K.mane || K.c, r);
  mesh(L, body);
  const H = new THREE.Group(); H.position.set(bl * .8, by + bh * .25, 0); body.add(H);
  const hx = K.neck[0], hy = K.neck[1], hd = K.head, N = [];
  rod(N, [-.05, -.05, 0], [hx * .55, hy * .45, 0], bw * .56, bw * .38, K.c, r, 12); rod(N, [hx * .55, hy * .45, 0], [hx, hy, 0], bw * .38, hd * .62, K.c, r, 12);
  N.push(el(hx + hd * .2, hy + hd * .1, 0, hd * 1.05, hd * .85, hd * .8, K.face || K.c));
  if (!K.trunk) { N.push(el(hx + hd * 1.2, hy - hd * .25, 0, hd * .85, hd * .52, hd * .5, K.face || K.c)); N.push(el(hx + hd * 1.95, hy - hd * .3, 0, hd * .22, hd * .3, hd * .36, '#3a2a22', 8, 6)); }
  else { let p = [hx + hd * .9, hy - hd * .2, 0]; for (let i = 0; i < 7; i++) { const q = [p[0] + (i < 4 ? .12 : -.02), p[1] - .24, 0]; rod(N, p, q, .2 - i * .021, .18 - i * .021, K.c, r, 10); p = q; } for (const s of [-1, 1]) rod(N, [hx + hd * .8, hy - hd * .5, s * hd * .4], [hx + hd * 1.9, hy - hd * .8, s * hd * .55], .06, .015, '#efe6d0', r); }
  for (const s of [-1, 1]) {
    N.push(el(hx + hd * .75, hy + hd * .3, s * hd * .68, hd * .13, hd * .13, hd * .1, '#1a120c', 8, 6));
    if (K.trunk) N.push(el(hx - hd * .2, hy, s * hd * 1.05, hd * .18, K.ear, K.ear * .7, K.c));
    else rod(N, [hx - hd * .1, hy + hd * .6, s * hd * .45], [hx - hd * .2, hy + hd * .6 + K.ear, s * hd * .7], hd * .2, .008, K.c, r, 6);
    if (K.horn) { rod(N, [hx + hd * .2, hy + hd * .7, s * hd * .4], [hx + hd * .1, hy + hd * .7 + K.horn * .5, s * (hd * .4 + K.horn * .7)], .045, .03, '#e8dcc0', r); rod(N, [hx + hd * .1, hy + hd * .7 + K.horn * .5, s * (hd * .4 + K.horn * .7)], [hx + hd * .35, hy + hd * .7 + K.horn, s * (hd * .4 + K.horn * .75)], .03, .006, '#e8dcc0', r); }
  }
  if (K.mane) for (let i = 0; i < 9; i++) { const t = i / 8; N.push(el(hx * t - .04, hy * t + bw * .36 * (1 - t) + hd * .5 * t, 0, .08, .11, .03, K.mane, 6, 5)); }
  mesh(N, H);
  const legs = [];
  for (const [lx, lz] of [[.66, .62], [.66, -.62], [-.66, .62], [-.66, -.62]]) {
    const hip = new THREE.Group(); hip.position.set(bl * lx, K.leg + bh * .25, bw * lz); body.add(hip);
    const knee = new THREE.Group(); knee.position.y = -(K.leg + bh * .25) * .5; hip.add(knee);
    const h = (K.leg + bh * .25) * .5, t = bw * (K.trunk ? .36 : .28), U = [], D = [];
    rod(U, [0, .06, 0], [0, -h, 0], t, t * .6, K.c, r, 9); D.push(el(0, 0, 0, t * .62, t * .62, t * .62));
    rod(D, [0, 0, 0], [0, -h + .05, 0], t * .55, t * (K.trunk ? .8 : .36), K.c, r, 9); D.push(el(.015, -h + .04, 0, t * (K.trunk ? .9 : .55), .05, t * (K.trunk ? .9 : .48), K.trunk ? K.c : '#3a2c20', 8, 6));
    mesh(U, hip); mesh(D, knee); legs.push([hip, knee]);
  }
  let stride = r() * 9;
  g.userData.step = (t, dt, speed) => {
    stride += dt * speed * 3.2 / Math.max(.3, K.leg);
    legs.forEach(([hip, knee], i) => { const ph = stride + [0, Math.PI, Math.PI * 1.5, Math.PI * .5][i]; hip.rotation.z = speed > .05 ? Math.sin(ph) * .42 : 0; knee.rotation.z = speed > .05 ? -Math.max(0, Math.cos(ph)) * .6 * (i < 2 ? 1 : -1) : 0; });
    body.position.y = speed > .05 ? Math.abs(Math.sin(stride)) * .03 : 0;
    H.rotation.z = speed > .05 ? Math.sin(stride * 2) * .05 : Math.sin(t * .5 + seed) > .55 && !K.trunk ? -(hy + .1) * .9 : Math.sin(t * .9 + seed) * .05;
  };
  return g;
}

/* a flock: instanced birds with flapping wings */
export function flock(n, center, radius, height, color = '#2a2a30', size = 1) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .28, -.55, 0, -.06, 0, 0, -.1, 0, 0, .28, 0, 0, -.1, .55, 0, -.06, 0, .02, .34, -.05, 0, -.3, .05, 0, -.3], 3));
  const m = new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide}), time = {value: 0};
  m.onBeforeCompile = sh => { sh.uniforms.uT = time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed.y += abs(position.x)*sin(uT*9. + instanceMatrix[3][0]*3.1)*.75;`); };
  const mesh = new THREE.InstancedMesh(g, m, n), r = rng(n + 5), o = new THREE.Object3D();
  const P = Array.from({length: n}, () => ({a: r() * TAU, R: radius * r.range(.5, 1.2), h: height + r.range(-6, 6), v: r.range(.12, .2), s: size * r.range(.8, 1.2)}));
  mesh.frustumCulled = false;
  mesh.userData.update = t => { time.value = t; P.forEach((p, i) => { const a = p.a + t * p.v * 40 / p.R; o.position.set(center[0] + Math.cos(a) * p.R, p.h + Math.sin(t * .7 + p.a * 3) * 2, center[1] + Math.sin(a) * p.R); o.rotation.set(0, -a, Math.sin(a * 2) * .2); o.scale.setScalar(p.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; };
  return mesh;
}
