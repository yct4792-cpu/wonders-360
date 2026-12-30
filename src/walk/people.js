/* Jointed, skinned people: one mesh each, with elbows, knees, a jaw, eyelids and period clothing. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng} from '../kit.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* bone list: name, parent, rest position (model space) */
const BONES = [['hips', -1, 0, .94, 0], ['spine', 0, 0, 1.06, 0], ['chest', 1, 0, 1.24, 0], ['neck', 2, 0, 1.46, 0], ['head', 3, 0, 1.55, 0],
  ['armL', 2, -.205, 1.39, 0], ['foreL', 5, -.235, 1.1, 0], ['handL', 6, -.25, .84, 0], ['armR', 2, .205, 1.39, 0], ['foreR', 8, .235, 1.1, 0], ['handR', 9, .25, .84, 0],
  ['legL', 0, -.095, .92, 0], ['shinL', 11, -.095, .5, 0], ['footL', 12, -.095, .08, 0], ['legR', 0, .095, .92, 0], ['shinR', 14, .095, .5, 0], ['footR', 15, .095, .08, 0],
  ['jaw', 4, 0, 1.6, .02], ['lidL', 4, -.04, 1.652, .085], ['lidR', 4, .04, 1.652, .085]];
const B = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

const col = new THREE.Color();
function mk(list, geo, color, w, jitter = 0) {
  if (geo.index) geo = geo.toNonIndexed();
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
  const p = geo.attributes.position, n = p.count, c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    col.set(typeof color === 'function' ? color(x, y, z) : color);
    const j = jitter ? 1 + Math.sin(x * 91 + y * 57 + z * 133) * jitter : 1;
    c[i * 3] = col.r * j; c[i * 3 + 1] = col.g * j; c[i * 3 + 2] = col.b * j;
    const r = typeof w === 'function' ? w(x, y, z) : [w, 1];
    si[i * 4] = r[0]; sw[i * 4] = r[1]; if (r.length > 2) { si[i * 4 + 1] = r[2]; sw[i * 4 + 1] = r[3]; }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  list.push(geo); return geo;
}
/* a turned shape from [radius, y] pairs (bottom to top) */
const lathe = (pts, seg = 14, sz = 1, x = 0, z = 0) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.scale(1, 1, sz); g.translate(x, 0, z); g.computeVertexNormals(); return g; };
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, ws = 10, hs = 8) => { const g = new THREE.SphereGeometry(r, ws, hs); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
const boxg = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
const two = (a, b, y0, y1) => (x, y) => { const t = sm(y0, y1, y); return [a, 1 - t, b, t]; };

const torsoW = (x, y) => y < 1.06 ? [B.hips, 1 - sm(.96, 1.06, y), B.spine, sm(.96, 1.06, y)] : y < 1.3 ? [B.spine, 1 - sm(1.12, 1.26, y), B.chest, sm(1.12, 1.26, y)] : [B.chest, 1];
/* skirts follow the thighs more the lower and further to the side they hang */
const skirtW = (top, hem) => (x, y) => { const d = sm(top, hem, y) * .85, side = sm(-.11, .11, x); return y > top - .001 ? [B.hips, 1] : [B.hips, 1 - d, side > .5 ? B.legR : B.legL, d * Math.abs(side - .5) * 2]; };
const norm = w => (x, y, z) => { const r = w(x, y, z); if (r.length > 2) { const s = r[1] + r[3]; r[1] /= s; r[3] /= s; } return r; };

let MAT = null;
export const personMat = () => MAT || (MAT = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide}));

/* s: {skin, hair, hairStyle, beard, female, child, top, bottom, wear, hem, belt, sleeves, cloak, hat, hatColor, shoes, trim, collar, apron, pack, camera, scale} */
export function buildPerson(s) {
  const skin = s.skin || '#a9704a', hair = s.hair || '#1c120c', L = [], fem = !!s.female;
  const wear = s.wear || 'tunic', top = s.top === null ? skin : s.top || '#e9e2d0', bottom = s.bottom || top, trim = s.trim || bottom;
  const sleeves = s.sleeves ?? (s.top === null ? 'none' : 'short');
  /* torso */
  const torso = fem ? [[0, .87], [.135, .9], [.168, .97], [.115, 1.1], [.135, 1.19], [.172, 1.275], [.16, 1.34], [.14, 1.4], [.06, 1.47]] : [[0, .87], [.125, .9], [.142, .99], [.128, 1.09], [.158, 1.2], [.188, 1.31], [.185, 1.38], [.13, 1.43], [.062, 1.47]];
  const trousers = ['trousers', 'shorts', 'overalls', 'armor'].includes(wear);
  mk(L, lathe(torso, 16, .66), (x, y) => y < .99 && trousers ? bottom : s.top === null && y > 1 ? skin : top, torsoW, .035);
  mk(L, lathe([[.052, 1.42], [.047, 1.5], [.052, 1.58]], 12), skin, two(B.chest, B.neck, 1.43, 1.5));
  /* arms */
  const slc = y => sleeves === 'long' || sleeves === 'wide' ? y > .9 : sleeves === 'short' ? y > 1.2 : false;
  for (const [k, a, f, h] of [[-1, B.armL, B.foreL, B.handL], [1, B.armR, B.foreR, B.handR]]) {
    const x = k * .228, r = fem ? .9 : 1;
    const g = lathe([[.001, .835], [.025 * r, .84], [.03 * r, .9], [.042 * r, 1.0], [.036 * r, 1.09], [.04 * r, 1.12], [.052 * r, 1.22], [.05 * r, 1.32], [.058 * r, 1.39], [.03, 1.43]], 10);
    g.translate(x, 0, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + k * clamp((1.39 - p.getY(i)) * .055, -.004, .03)); g.computeVertexNormals();
    mk(L, g, (px, y) => slc(y) ? (s.sleeveColor || top) : skin, two(f, a, 1.05, 1.15));
    if (sleeves === 'wide') { const w = lathe([[.085, .93], [.06, 1.05], [.056, 1.2], [.062, 1.38]], 12, 1, x + k * .012); mk(L, w, s.sleeveColor || top, two(f, a, 1.04, 1.18)); mk(L, lathe([[.087, .93], [.087, .955]], 12, 1, x + k * .012), trim, f); }
    if (sleeves === 'short' && s.top !== null) mk(L, lathe([[.049 * r, 1.2], [.056 * r, 1.29], [.064 * r, 1.385], [.045, 1.43], [.001, 1.442]], 12, 1, x), top, a);
    mk(L, ball(.034, k * .258, .795, .004, .75, 1.35, .5), skin, h);
    mk(L, ball(.014, k * .24, .81, .022, .9, 2, .9, 6, 5), skin, h);
    for (let i = 0; i < 3; i++) mk(L, ball(.009, k * .262, .755, -.012 + i * .014, .8, 2.2, .8, 5, 4), skin, h);
    if (s.bracelet) mk(L, lathe([[.033, .855], [.033, .885]], 10, 1, k * .254), s.bracelet, f);
  }
  /* legs and feet */
  for (const [k, t, sh, ft] of [[-1, B.legL, B.shinL, B.footL], [1, B.legR, B.shinR, B.footR]]) {
    const x = k * .095, long = wear === 'trousers' || wear === 'overalls' || wear === 'armor';
    mk(L, lathe([[.001, .05], [.036, .08], [.039, .14], [.062, .34], [.05, .47], [.055, .52], [.074, .72], [.082, .86], [.07, .95]], 12, 1, x),
      (px, y) => long ? (y < .13 ? (s.shoes || '#3a2a1c') : bottom) : (wear === 'shorts' && y > .53) ? bottom : skin, two(sh, t, .44, .57), long ? .03 : 0);
    const shoe = s.shoes;
    mk(L, ball(.052, x, .045, .04, .95, .8, 2.1), shoe && s.boots !== false ? shoe : skin, ft);
    if (!shoe) { mk(L, boxg(.105, .018, .24, x, .012, .035), '#7a5232', ft); mk(L, boxg(.1, .012, .012, x, .083, .07, -.2), '#7a5232', ft); }
    if (shoe && s.tall) mk(L, lathe([[.045, .08], [.052, .25], [.06, .36]], 10, 1, x), shoe, sh);
  }
  /* skirts, robes, drapes */
  const hem = s.hem ?? ({kilt: .55, tunic: .58, robe: .1, gown: .06, dress: .42, sarong: .18, loin: .66, chiton: .12, coat: .42, chuba: .25}[wear]);
  if (hem !== undefined && !trousers) {
    const waist = wear === 'gown' || wear === 'robe' || wear === 'chiton' ? 1.1 : 1.02, flare = wear === 'gown' ? .34 : wear === 'sarong' ? .17 : wear === 'kilt' ? .23 : wear === 'loin' ? .17 : wear === 'robe' ? .26 : .22;
    const n = 10, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, y = hem + (waist - hem) * t; let r = flare + ((fem ? .128 : .14) - flare) * Math.pow(t, .65); if (y > .62 && y < .99) r = Math.max(r, (fem ? .205 : .197) * (y > .95 ? .87 : 1)); pts.push([r, y]); }
    const g = lathe(pts, 28, .78), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), f = 1 + Math.sin(a * 13) * .045 * sm(waist, hem, Y); p.setX(i, X * f); p.setZ(i, Z * f); }
    g.computeVertexNormals();
    mk(L, g, (x, y) => y < hem + .05 || (s.stripes && Math.floor(y * 14) % 3 === 0) ? trim : bottom, norm(skirtW(.97, hem)), .05);
    if (wear === 'kilt') mk(L, boxg(.09, .34, .015, 0, .8, .19, -.12), trim, norm(skirtW(.97, hem)));
  }
  if (wear === 'loin') { mk(L, boxg(.1, .36, .014, 0, .74, .13, -.06), trim, B.hips); mk(L, boxg(.14, .4, .014, 0, .72, -.13, .06), trim, B.hips); }
  if (wear === 'overalls') { mk(L, boxg(.2, .2, .02, 0, 1.17, .118), bottom, B.spine); for (const k of [-.09, .09]) mk(L, boxg(.035, .3, .015, k, 1.33, .12, .1), bottom, B.chest); }
  if (wear === 'armor') { mk(L, lathe([[.17, .9], [.152, 1.08], [.175, 1.2], [.203, 1.32], [.16, 1.41]], 18, .7), (x, y) => Math.floor(y * 22) % 2 ? (s.armor || '#6a6e72') : '#4a4c50', torsoW); for (const k of [-1, 1]) mk(L, ball(.082, k * .215, 1.39, 0, 1.1, .7, 1), s.armor || '#6a6e72', k < 0 ? B.armL : B.armR); mk(L, lathe([[.21, .66], [.17, .95]], 18, .75), trim, norm(skirtW(.95, .66))); }
  if (s.belt) mk(L, lathe([[.152, .985], [.146, 1.04]], 20, fem ? .78 : .8), s.belt, B.spine);
  if (s.drape) { const g = new THREE.TorusGeometry(.19, .045, 7, 22); g.scale(.95, 1.75, .78); g.rotateZ(.72); g.translate(.005, 1.14, 0); mk(L, g, s.drape, torsoW, .08); mk(L, boxg(.11, .52, .03, -.18, 1.06, -.09, .1), s.drape, B.chest); }
  if (s.cloak) { const g = new THREE.CylinderGeometry(.21, .34, 1.05, 16, 6, true, Math.PI * .6, Math.PI * .8); g.translate(0, .9, .02); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * .72 - .02); g.computeVertexNormals(); mk(L, g, s.cloak, (x, y) => y > 1.1 ? [B.chest, 1] : [B.spine, 1], .06); for (const k of [-.13, .13]) mk(L, ball(.022, k, 1.4, .1, 1, 1, .6), '#c9a227', B.chest); }
  if (s.collar) { for (let i = 0; i < 3; i++) { const g = new THREE.TorusGeometry(.085 + i * .024, .012, 5, 24); g.rotateX(Math.PI / 2 - .42); g.scale(1, 1, .85); g.translate(0, 1.44 - i * .022, .03 + i * .01); mk(L, g, [s.collar, '#c9a227', '#2f6f8f'][i], B.chest); } }
  if (s.apron) mk(L, boxg(.24, .46, .012, 0, .78, .19, -.14), s.apron, norm(skirtW(1, .55)));
  if (s.pack) { mk(L, boxg(.25, .34, .13, 0, 1.22, -.17), s.pack, B.chest); for (const k of [-.1, .1]) mk(L, boxg(.035, .34, .02, k, 1.29, .128, .05), s.pack, B.chest); }
  if (s.camera) { mk(L, boxg(.11, .07, .05, 0, 1.17, .17), '#222226', B.chest); mk(L, ball(.025, 0, 1.17, .2, 1, 1, .7), '#4a5a6a', B.chest); }
  if (s.necklace) { const g = new THREE.TorusGeometry(.075, .008, 5, 20); g.rotateX(Math.PI / 2 - .6); g.translate(0, 1.4, .075); mk(L, g, s.necklace, B.chest); }
  /* head and face */
  const hg = new THREE.SphereGeometry(.105, 24, 20), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i) * .94, y = hp.getY(i) * 1.16, z = hp.getZ(i) * 1.02;
    if (y < 0) { const t = -y / .122; x *= 1 - t * t * (fem ? .3 : .18); z *= 1 - (z < 0 ? t * .45 : t * .04); }
    if (z > .05 && Math.abs(Math.abs(x) - .037) < .03 && Math.abs(y - .012) < .022) z -= .012;
    hp.setXYZ(i, x, y + 1.64, z + .005);
  }
  hg.computeVertexNormals();
  mk(L, hg, (x, y, z) => z > .06 && y < 1.62 && y > 1.585 && Math.abs(x) > .03 && !s.old ? mix(skin, '#c2604a', .16) : s.beard && z > .02 && y < 1.6 ? mix(skin, s.beard, .35) : skin, (x, y, z) => { const j = z > 0 ? sm(1.595, 1.578, y) : 0; return [B.head, 1 - j, B.jaw, j]; });
  for (const [k, lid] of [[-1, B.lidL], [1, B.lidR]]) {
    mk(L, ball(.0155, k * .037, 1.65, .089, 1.15, .8, .7, 10, 8), '#f1ece4', B.head);
    mk(L, ball(.0078, k * .0365, 1.65, .0996, 1, 1, .5, 8, 6), s.eyes || '#2e1b0e', B.head);
    mk(L, ball(.0024, k * .034, 1.653, .1036, 1, 1, 1, 5, 4), '#ffffff', B.head);
    mk(L, boxg(.038, .006, .012, k * .037, 1.6635, .0955), mix(skin, '#000000', .28), lid);
    mk(L, boxg(.042, .007, .012, k * .039, 1.675, .0985, 0, 0, -k * .09), hair, B.head);
    mk(L, ball(.022, k * .1, 1.635, -.002, .45, 1.15, .75, 8, 6), skin, B.head);
    if (s.earring) mk(L, ball(.01, k * .108, 1.606, 0), s.earring, B.head);
  }
  { const g = new THREE.ConeGeometry(.018, .052, 7); g.rotateX(-.32); g.translate(0, 1.627, .106); mk(L, g, mix(skin, '#9a4030', .07), B.head); mk(L, ball(.0135, 0, 1.611, .11, 1.25, .8, .9, 8, 6), mix(skin, '#9a4030', .1), B.head); }
  mk(L, ball(.022, 0, 1.585, .089, 1.15, .32, .5, 10, 6), '#3a120e', B.head);
  mk(L, ball(.022, 0, 1.592, .0935, 1.1, .24, .55, 10, 6), mix(skin, '#8a2a24', fem ? .55 : .3), B.head);
  mk(L, ball(.02, 0, 1.578, .0915, 1.1, .28, .55, 10, 6), mix(skin, '#8a2a24', fem ? .5 : .24), B.jaw);
  /* hair and beard */
  const st = s.hairStyle || (fem ? 'long' : 'short');
  if (st !== 'bald') {
    const g = new THREE.SphereGeometry(.112, 24, 14, 0, TAU, 0, Math.PI * .56), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) * .97, y = p.getY(i) * 1.16, z = p.getZ(i) * 1.07; if (z > .02) y += Math.min(.045, (z - .02) * .75) * (y < .06 ? 1 : .2); const n = 1 + Math.sin(x * 260) * Math.sin(y * 210 + z * 190) * .025; p.setXYZ(i, x * n, y * n + 1.645, z * n - .008); }
    g.computeVertexNormals(); mk(L, g, hair, B.head, .12);
    if (st === 'long' || st === 'braid') { mk(L, lathe(st === 'braid' ? [[.05, 1.53], [.09, 1.6], [.1, 1.66]] : [[.1, 1.45], [.12, 1.52], [.113, 1.66]], 16, .7, 0, -.035), hair, two(B.chest, B.head, 1.47, 1.56), .12); }
    if (st === 'braid') for (let i = 0; i < 10; i++) mk(L, ball(.028 - i * .0015, 0, 1.52 - i * .05, -.115 - (i > 2 ? .02 : 0), 1, 1.15, .8), hair, i < 2 ? B.head : B.chest, .1);
    if (st === 'bun') mk(L, ball(.052, 0, 1.765, -.04), hair, B.head, .12);
    if (st === 'topknot') mk(L, ball(.038, 0, 1.79, -.005, 1, 1.2, 1), hair, B.head);
  }
  if (s.beard) { mk(L, ball(.062, 0, 1.557, .05, 1.05, s.longBeard ? 1.6 : .85, .75), s.beard, B.jaw, .16); mk(L, ball(.02, 0, 1.6, .097, 1.9, .35, .6), s.beard, B.head); }
  hats(L, s);
  const g = mergeGeometries(L, false); L.forEach(x => x.dispose());
  return g;
}
function mix(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

/* headwear alone, for fitting onto the lifelike heads */
export function hatGeometry(s) {
  const L = []; hats(L, s); if (!L.length) return null;
  const g = mergeGeometries(L, false); L.forEach(x => x.dispose()); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return g;
}
function hats(L, s) {
  const h = s.hat, c = s.hatColor, H = B.head;
  if (!h) return;
  const dome = (r, y, color, sy = 1, th = .5) => { const g = new THREE.SphereGeometry(r, 18, 10, 0, TAU, 0, Math.PI * th); g.scale(1, sy, 1.06); g.translate(0, y, -.008); mk(L, g, color, H, .05); };
  const brim = (r0, r1, y, color, lift = 0) => mk(L, lathe([[r1, y + lift], [r0, y]], 26), color, H);
  const cyl = (rt, rb, hh, y, color, z = -.008) => { const g = new THREE.CylinderGeometry(rt, rb, hh, 20); g.translate(0, y, z); mk(L, g, color, H); };
  if (h === 'nemes') { dome(.125, 1.69, c || '#e9d9a0', 1.05); const g = lathe([[.19, 1.45], [.15, 1.55], [.118, 1.68]], 18, .55, 0, -.03); mk(L, g, (x, y) => Math.floor(y * 60) % 2 ? '#1f4f8f' : c || '#d9b44a', two(B.chest, H, 1.48, 1.56)); for (const k of [-1, 1]) mk(L, boxg(.06, .2, .025, k * .095, 1.47, .07), (x, y) => Math.floor(y * 60) % 2 ? '#1f4f8f' : '#d9b44a', two(B.chest, H, 1.45, 1.55)); mk(L, ball(.015, 0, 1.73, .11, 1, 2, 1), '#c9a227', H); }
  if (h === 'headcloth') { dome(.122, 1.692, c || '#e8e0cc', .9, .46); const g = new THREE.LatheGeometry([[.16, 1.47], [.13, 1.58], [.118, 1.7]].map(([a, b]) => new THREE.Vector2(a, b)), 18, Math.PI * .45, Math.PI * 1.1); g.scale(1, 1, .9); g.translate(0, 0, -.008); g.computeVertexNormals(); mk(L, g, c || '#e8e0cc', two(B.chest, H, 1.5, 1.58)); const band = new THREE.TorusGeometry(.12, .008, 5, 28); band.rotateX(Math.PI / 2 - .08); band.translate(0, 1.702, -.006); mk(L, band, '#3a2a1c', H); }
  if (h === 'cap') { dome(.116, 1.7, c || '#2a3a5a', .8); mk(L, boxg(.13, .012, .09, 0, 1.708, .135, .1), c || '#2a3a5a', H); }
  if (h === 'flatcap') { const g = new THREE.SphereGeometry(.125, 18, 10, 0, TAU, 0, Math.PI * .5); g.scale(1, .55, 1.18); g.translate(0, 1.708, .012); mk(L, g, c || '#5a5048', H, .08); }
  if (h === 'hardhat') { dome(.122, 1.695, c || '#e0a526', .9); brim(.12, .15, 1.7, c || '#e0a526', -.005); }
  if (h === 'helmet') { dome(.122, 1.68, c || '#8a8a8e', 1.05); brim(.12, .145, 1.69, '#6a6a70', -.02); mk(L, boxg(.02, .07, .22, 0, 1.815, -.01), s.crest || '#a8231c', H); for (const k of [-.108, .108]) mk(L, boxg(.014, .08, .06, k, 1.62, .03), '#77777c', H); }
  if (h === 'conical') { const g = new THREE.ConeGeometry(.118, .2, 18, 1, true); g.translate(0, 1.79, -.008); mk(L, g, c || '#8a2f28', H); }
  if (h === 'straw') { const g = new THREE.ConeGeometry(.27, .13, 26, 2, true); g.translate(0, 1.76, 0); mk(L, g, c || '#d3b265', H, .12); }
  if (h === 'turban') { for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(.098 - i * .012, .03, 8, 24); g.rotateX(Math.PI / 2 + (i % 2 ? .14 : -.14)); g.translate(0, 1.71 + i * .024, -.008); mk(L, g, c || '#f0ead8', H, .06); } dome(.07, 1.77, c || '#f0ead8'); if (s.jewel) mk(L, ball(.018, 0, 1.73, .12), s.jewel, H); }
  if (h === 'tophat') { cyl(.092, .1, .17, 1.82, c || '#1c1c20'); brim(.095, .15, 1.737, c || '#1c1c20', .008); cyl(.102, .102, .025, 1.75, '#3a2a30'); }
  if (h === 'bowler') { dome(.108, 1.725, c || '#2a2420', 1.1); brim(.105, .145, 1.728, c || '#2a2420', .012); }
  if (h === 'fedora') { cyl(.085, .108, .095, 1.775, c || '#54463a'); brim(.104, .175, 1.728, c || '#54463a', .006); cyl(.11, .11, .022, 1.738, '#2a201a'); }
  if (h === 'bonnet') { dome(.126, 1.66, c || '#d8c8c0', 1, .58); brim(.1, .16, 1.73, c || '#d8c8c0', -.025); mk(L, ball(.025, .08, 1.74, .06), '#a84a5a', H); }
  if (h === 'veil') { const g = new THREE.SphereGeometry(.128, 18, 12, Math.PI * .7, Math.PI * 1.6, 0, Math.PI * .78); g.scale(1, 1.1, 1.05); g.translate(0, 1.65, -.012); mk(L, g, c || '#e8dfcb', H); mk(L, lathe([[.19, 1.2], [.14, 1.45], [.115, 1.62]], 16, .5, 0, -.07), c || '#e8dfcb', two(B.chest, H, 1.45, 1.55)); }
  if (h === 'feathers') { cyl(.114, .114, .035, 1.715, c || '#c9a227'); for (let i = -4; i <= 4; i++) { const g = new THREE.ConeGeometry(.02, s.big ? .42 : .26, 5); g.translate(0, s.big ? .21 : .13, 0); g.rotateZ(-i * .19); g.translate(i * .022, 1.72, -.05 + Math.abs(i) * .004); mk(L, g, i % 2 ? '#14805a' : (s.plume || '#c23b2e'), H); } }
  if (h === 'crown') { cyl(.108, .1, .06, 1.75, '#d9ad32'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, g = new THREE.ConeGeometry(.02, .06, 4); g.translate(Math.cos(a) * .1, 1.808, Math.sin(a) * .1 - .008); mk(L, g, '#e8c14a', H); } }
  if (h === 'wreath') { const g = new THREE.TorusGeometry(.11, .016, 6, 28); g.rotateX(Math.PI / 2 - .12); g.translate(0, 1.72, -.004); mk(L, g, '#5d7a34', H, .25); }
  if (h === 'chullo') { dome(.12, 1.685, c || '#a8392f', 1.25); for (const k of [-.1, .1]) mk(L, boxg(.02, .13, .06, k, 1.61, 0), c || '#a8392f', H); mk(L, ball(.024, 0, 1.845, -.01), '#e8c14a', H); }
  if (h === 'mandarin') { dome(.118, 1.7, '#1c1c22', .7); brim(.114, .15, 1.705, '#1c1c22', .03); cyl(.05, .09, .05, 1.785, c || '#a8231c'); mk(L, ball(.022, 0, 1.83, -.008), s.jewel || '#c23b2e', H); }
  if (h === 'wingcap') { cyl(.095, .112, .12, 1.755, '#141418'); for (const k of [-1, 1]) mk(L, boxg(.16, .018, .05, k * .17, 1.71, -.06), '#141418', H); }
  if (h === 'pelt') { dome(.128, 1.665, c || '#6a5038', 1.1, .55); for (const k of [-.07, .07]) mk(L, ball(.03, k, 1.8, -.01), c || '#6a5038', H, .2); }
}

const TOOL_GEO = {};
export function tool(kind) {
  if (!TOOL_GEO[kind]) {
    const L = [], v = (g, c) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const p = g.attributes.position, a = new Float32Array(p.count * 3); col.set(c); for (let i = 0; i < p.count; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); L.push(g); };
    const rod = (l, r, x, y, z, c) => { const g = new THREE.CylinderGeometry(r, r, l, 8); g.translate(x, y, z); v(g, c); };
    if (kind === 'staff') { rod(1.7, .02, 0, .05, 0, '#7a5a38'); v(ball(.04, 0, .92, 0), '#c9a227'); }
    if (kind === 'spear') { rod(2.3, .018, 0, .2, 0, '#6a4a2a'); const g = new THREE.ConeGeometry(.04, .22, 6); g.translate(0, 1.45, 0); v(g, '#b8bcc4'); }
    if (kind === 'hammer') { rod(.34, .018, 0, -.1, 0, '#7a5a38'); v(boxg(.08, .09, .16, 0, -.28, 0), '#77706a'); }
    if (kind === 'broom') { rod(1.2, .016, 0, -.3, 0, '#8a6a40'); const g = new THREE.ConeGeometry(.11, .34, 9); g.translate(0, -.95, 0); v(g, '#c9a85a'); }
    if (kind === 'torch') { rod(.5, .024, 0, .1, 0, '#4a3420'); v(ball(.06, 0, .38, 0, 1, 1.2, 1), '#ffb040'); }
    if (kind === 'phone') { v(boxg(.075, .15, .012, 0, -.02, .02), '#16161a'); }
    if (kind === 'parasol') { rod(1.1, .012, 0, .4, 0, '#4a3a2a'); const g = new THREE.ConeGeometry(.55, .22, 16, 1, true); g.translate(0, .98, 0); v(g, '#e8d8d0'); }
    if (kind === 'jar') v(lathe([[0, 0], [.09, .02], [.17, .14], [.17, .24], [.09, .34], [.075, .39], [.1, .42]], 16), '#b5653a');
    if (kind === 'basket') { v(lathe([[0, 0], [.15, .01], [.21, .14], [.23, .17]], 16), '#c79a55'); for (let i = 0; i < 9; i++) v(ball(.055, Math.cos(i * 2.4) * (i % 3) * .06, .17, Math.sin(i * 2.4) * (i % 3) * .06), ['#c8502a', '#d9a53c', '#7d9a3f'][i % 3]); }
    if (kind === 'block') v(boxg(.46, .32, .34, 0, 0, 0), '#d8c091');
    if (kind === 'book') v(boxg(.17, .23, .05, 0, 0, 0), '#7a2f28');
    TOOL_GEO[kind] = mergeGeometries(L, false);
  }
  const m = new THREE.Mesh(TOOL_GEO[kind], personMat()); m.castShadow = true; return m;
}

/* a live figure: figure.update(dt) poses it */
export class Person {
  constructor(spec, seed = 1) {
    this.spec = spec; const r = rng(seed * 7919 + 13);
    const bones = BONES.map(([name]) => { const b = new THREE.Bone(); b.name = name; return b; });
    BONES.forEach(([, parent, x, y, z], i) => { const [px, py, pz] = parent < 0 ? [0, 0, 0] : BONES[parent].slice(2); bones[i].position.set(x - px, y - py, z - pz); if (parent >= 0) bones[parent].add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(buildPerson(spec), personMat());
    mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones)); mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
    this.mesh = mesh; this.b = Object.fromEntries(BONES.map((b, i) => [b[0], bones[i]]));
    this.root = new THREE.Group(); this.root.add(mesh);
    const k = (spec.child ? .66 : (spec.female ? .955 : 1)) * (spec.scale || 1) * r.range(.96, 1.04);
    mesh.scale.set(k * (spec.child ? 1.02 : r.range(.95, 1.05)), k, k); if (spec.child) this.b.head.scale.setScalar(1.22);
    this.k = k; this.phase = r() * 10; this.t = r() * 20; this.stride = 0; this.speed = 0; this.pose = 'stand'; this.talk = 0; this.look = 0; this.lookPitch = 0; this.blink = r.range(1, 5);
  }
  hold(kind, hand = 'R') { const m = tool(kind); const h = this.b['hand' + hand]; m.position.set(0, -.04, .03); h.add(m); this.held = m; this.heldHand = hand; return m; }
  drop() { if (this.held) { this.held.parent.remove(this.held); this.held = null; } }
  update(dt) {
    const b = this.b, t = (this.t += dt);
    for (const n in b) if (n !== 'hips' && !n.startsWith('lid')) b[n].rotation.set(0, 0, 0);
    b.hips.position.set(0, .94, 0); b.hips.rotation.set(0, 0, 0);
    b.armL.rotation.z = -.06; b.armR.rotation.z = .06;
    const v = this.speed, breathe = Math.sin(t * 1.6 + this.phase);
    b.chest.rotation.x = breathe * .012; b.armL.rotation.z -= breathe * .01; b.armR.rotation.z += breathe * .01;
    if (v > .05) {
      const run = v > 2.6; this.stride += dt * v * (run ? 2.4 : 3.9) / this.k;
      const a = this.stride, s = Math.sin(a), c = Math.cos(a), amp = run ? .78 : Math.min(.5, .22 + v * .16);
      b.legL.rotation.x = -s * amp; b.legR.rotation.x = s * amp;
      b.shinL.rotation.x = Math.max(0, c) * amp * (run ? 2 : 1.6) + .05; b.shinR.rotation.x = Math.max(0, -c) * amp * (run ? 2 : 1.6) + .05;
      b.footL.rotation.x = s * .12; b.footR.rotation.x = -s * .12;
      b.armL.rotation.x = s * amp * (run ? 1.1 : .75); b.armR.rotation.x = -s * amp * (run ? 1.1 : .75);
      b.foreL.rotation.x = -(run ? 1.3 : .25) - Math.max(0, -s) * .25; b.foreR.rotation.x = -(run ? 1.3 : .25) - Math.max(0, s) * .25;
      b.hips.position.y = .94 + Math.abs(c) * (run ? .06 : .025) - (run ? .02 : .015); b.hips.rotation.y = s * .07; b.chest.rotation.y = -s * .11; b.spine.rotation.x = run ? .2 : .04;
    } else {
      const w = Math.sin(t * .37 + this.phase * 3); b.hips.position.x = w * .016; b.legL.rotation.z = -w * .017; b.legR.rotation.z = -w * .017;
      b.head.rotation.y = Math.sin(t * .31 + this.phase) * .25 * (this.look ? 0 : 1);
    }
    const p = this.pose, q = t + this.phase;
    if (p === 'sit' || p === 'sitfloor') {
      const floor = p === 'sitfloor';
      b.hips.position.y = floor ? .16 : .5; b.legL.rotation.x = b.legR.rotation.x = floor ? -1.35 : -1.5; b.legL.rotation.z = floor ? -.6 : -.05; b.legR.rotation.z = floor ? .6 : .05;
      b.shinL.rotation.x = b.shinR.rotation.x = floor ? 2.35 : 1.5; b.armL.rotation.x = b.armR.rotation.x = -.45; b.foreL.rotation.x = b.foreR.rotation.x = -.75;
    } else if (p === 'kneel' || p === 'pray') {
      const bow = p === 'pray' ? .5 + .5 * Math.sin(q * .7) : .15;
      b.hips.position.y = .52; b.legL.rotation.x = b.legR.rotation.x = -.05; b.shinL.rotation.x = b.shinR.rotation.x = 1.62; b.spine.rotation.x = bow * .75; b.chest.rotation.x = bow * .35; b.armL.rotation.x = b.armR.rotation.x = -.6 - bow * .5; b.foreL.rotation.x = b.foreR.rotation.x = -1.1;
    } else if (p === 'hammer') { const s = Math.max(0, Math.sin(q * 3.2)); b.armR.rotation.x = -.5 - s * 1.5; b.foreR.rotation.x = -.5 - s * .8; b.armL.rotation.x = -.6; b.foreL.rotation.x = -.7; b.spine.rotation.x = .22 - s * .1; b.head.rotation.x = .2; }
    else if (p === 'sweep') { const s = Math.sin(q * 2.1); b.spine.rotation.x = .28; b.chest.rotation.y = s * .25; b.armR.rotation.x = -.55 + s * .25; b.foreR.rotation.x = -.5; b.armL.rotation.x = -.95 + s * .25; b.foreL.rotation.x = -.9; b.armL.rotation.z = .3; b.head.rotation.x = .2; }
    else if (p === 'haul') { const s = Math.sin(q * 2); b.spine.rotation.x = .45 + s * .06; b.armL.rotation.x = b.armR.rotation.x = .55; b.foreL.rotation.x = b.foreR.rotation.x = -.35; if (v <= .05) { b.legL.rotation.x = -.55; b.shinL.rotation.x = .7; b.legR.rotation.x = .25; b.shinR.rotation.x = .1; b.hips.position.y = .88; } b.head.rotation.x = -.25; }
    else if (p === 'carry') { b.armL.rotation.x = b.armR.rotation.x = -.55; b.foreL.rotation.x = b.foreR.rotation.x = -1.05; b.armL.rotation.z = .08; b.armR.rotation.z = -.08; }
    else if (p === 'headload') { b.armR.rotation.x = -2.7; b.armR.rotation.z = .3; b.foreR.rotation.x = -.35; }
    else if (p === 'wave') { b.armR.rotation.z = 2.55; b.armR.rotation.x = -.15; b.foreR.rotation.z = .25 + Math.sin(q * 8) * .42; b.foreR.rotation.x = 0; }
    else if (p === 'point') { b.armR.rotation.x = -1.45; b.armR.rotation.z = .25; b.foreR.rotation.x = -.05; }
    else if (p === 'bow') { b.spine.rotation.x = .55; b.chest.rotation.x = .25; b.armL.rotation.x = b.armR.rotation.x = -.45; b.foreL.rotation.x = b.foreR.rotation.x = -.9; b.armL.rotation.z = .25; b.armR.rotation.z = -.25; }
    else if (p === 'photo') { b.armR.rotation.x = -1.25; b.foreR.rotation.x = -.95; b.armL.rotation.x = -1.25; b.foreL.rotation.x = -.95; b.armL.rotation.z = .2; b.armR.rotation.z = -.2; }
    else if (p === 'cheer') { const s = Math.sin(q * 7); b.armR.rotation.z = 2.4 + s * .25; b.armL.rotation.z = -2.4 - s * .25; b.hips.position.y += Math.max(0, s) * .05; }
    else if (p === 'row') { const s = Math.sin(q * 2.4); b.spine.rotation.x = .1 + s * .3; b.armL.rotation.x = b.armR.rotation.x = -1.1 - s * .3; b.foreL.rotation.x = b.foreR.rotation.x = -.5 + s * .4; }
    else if (p === 'write') { b.armR.rotation.x = -.65; b.foreR.rotation.x = -1.25 + Math.sin(q * 9) * .06; b.armL.rotation.x = -.6; b.foreL.rotation.x = -1.2; b.head.rotation.x = .35; }
    if (this.talk > 0) {
      this.talk -= dt; b.jaw.rotation.x = Math.max(0, Math.sin(q * 17) * Math.sin(q * 5.3)) * .22;
      if (p === 'stand' && v <= .05) { b.armR.rotation.x = -.5 + Math.sin(q * 2.3) * .25; b.foreR.rotation.x = -.9 + Math.sin(q * 3.1) * .3; b.head.rotation.x = Math.sin(q * 2.7) * .06; }
    }
    if (this.look) { b.neck.rotation.y += this.look * .45; b.head.rotation.y += this.look * .55; b.head.rotation.x += this.lookPitch; }
    if (this.held && !['jar', 'basket', 'block'].includes(this.held.userData.kind)) { /* tools stay upright in the hand */ if (p === 'stand' || v > .05) { this.b['fore' + this.heldHand].rotation.x -= .5; } }
    this.blink -= dt; const shut = this.blink < .12; if (this.blink < 0) this.blink = 1.5 + Math.abs(Math.sin(t * 13)) * 4;
    b.lidL.position.y = b.lidR.position.y = (1.652 - 1.55) - (shut ? .014 : 0); b.lidL.scale.y = b.lidR.scale.y = shut ? 3 : 1;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
