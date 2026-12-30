/* Lifelike people: rigged, motion-captured 3D humans (Microsoft Rocketbox, MIT licence, (c) 2020 Microsoft).
   Period clothes are built on their bodies here. Same interface as the simple figure in people.js. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng} from '../kit.js';
import {hatGeometry, personMat, tool} from './people.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };

/* ---------- loading ---------- */
let DATA = null, loading = null;
export const peopleReady = () => !!DATA;
export function loadPeople() {
  return loading ||= (async () => {
    const src = window.PEOPLE; if (!src) return;
    const bin = bytes(src.bin), chars = {};
    for (const [id, c] of Object.entries(src.chars)) {
      const tex = {};
      await Promise.all(Object.entries(c.tex).map(async ([k, uri]) => {
        const img = new Image(); img.src = uri; await img.decode();
        const t = new THREE.Texture(img); t.flipY = false; t.anisotropy = 4; t.needsUpdate = true;
        if (!k.endsWith('N')) t.colorSpace = THREE.SRGBColorSpace;
        tex[k] = t;
      }));
      chars[id] = unpack(id, c, bin, tex);
      chars[id].tone = skinTone(chars[id]);
    }
    const clips = {};
    for (const [g, set] of Object.entries(src.clips)) {
      clips[g] = {};
      for (const [name, c] of Object.entries(set)) {
        const pos = new Float32Array(bin, c.pos[0], c.pos[1]), rot = {};
        for (const [bone, [at, n]] of Object.entries(c.rot)) rot[bone] = Float32Array.from(new Int16Array(bin, at, n), v => v / 32767);
        clips[g][name] = {pos, rot, frames: c.frames, duration: (c.n - 1) / c.fps, step: c.step / c.fps, speed: c.speed};
      }
    }
    DATA = {chars, clips};
  })().catch(e => { console.warn('people', e); loading = null; });
}

/* skin colour of a texture: the middle value over the cheeks (head) and the hands (body) */
function skinTone(ch) {
  const read = (m, keep) => {
    const t = ch.tex[m]; if (!t || !ch.groups[m]) return null;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(t.image, 0, 0, 256, 256);
    const px = g.getImageData(0, 0, 256, 256).data, uv = ch.attr.uv.array, got = [[], [], []];
    for (const i of ch.groups[m]) {
      if (!keep(i)) continue;
      const x = clamp(Math.floor(uv[i * 2] * 256), 0, 255), y = clamp(Math.floor(uv[i * 2 + 1] * 256), 0, 255), k = (y * 256 + x) * 4;
      for (let j = 0; j < 3; j++) got[j].push(px[k + j]);
    }
    if (got[0].length < 8) return null;
    const mid = a => a.sort((x, y) => x - y)[a.length >> 1] / 255;
    return new THREE.Color().setRGB(mid(got[0]), mid(got[1]), mid(got[2]), THREE.SRGBColorSpace);
  };
  const h = ch.where.Bip01_Head;
  return {head: read('head', i => ch.part[i] === 'head' && ch.pos[i * 3 + 2] > h.z + .06 && ch.pos[i * 3 + 1] > h.y - .02 && ch.pos[i * 3 + 1] < h.y + .09),
    body: read('body', i => ch.part[i] === 'hand')};
}

/* which part of the body a bone belongs to */
const PART = n => /Head|Eye/.test(n) ? 'head' : /Neck/.test(n) ? 'neck' : /UpperArm/.test(n) ? 'uarm' : /Forearm/.test(n) ? 'farm' : /Hand|Finger/.test(n) ? 'hand' : /Thigh/.test(n) ? 'thigh' : /Calf/.test(n) ? 'calf' : /Foot|Toe/.test(n) ? 'foot' : 'torso';

function unpack(id, c, bin, tex) {
  const n = c.n, i16 = ([at, len]) => new Int16Array(bin, at, len), u8 = ([at, len]) => new Uint8Array(bin, at, len);
  const pos = Float32Array.from(i16(c.pos), v => v / 8000), nrm = Float32Array.from(new Int8Array(bin, c.nrm[0], c.nrm[1]), v => v / 127);
  const uv = Float32Array.from(i16(c.uv), v => v / 8192), joints = new Uint16Array(u8(c.joints)), weights = Float32Array.from(u8(c.weights), v => v / 255);
  const morphs = Object.entries(c.morphs).map(([name, [ix, d]]) => {
    const a = new Float32Array(n * 3), I = new Uint16Array(bin, ix[0], ix[1]), D = i16(d);
    for (let k = 0; k < I.length; k++) for (let j = 0; j < 3; j++) a[I[k] * 3 + j] = D[k * 3 + j] / 400000;
    const at = new THREE.BufferAttribute(a, 3); at.name = name; return at;
  });
  const groups = Object.fromEntries(Object.entries(c.groups).map(([m, [at, len]]) => [m, new Uint16Array(bin, at, len)]));
  /* bind pose: bone world positions */
  const bones = c.bones, W = [];
  bones.forEach(([, p, t, q], i) => { const m = new THREE.Matrix4().compose(V(...t), new THREE.Quaternion(...q), V(1, 1, 1)); W[i] = p < 0 ? m : W[p].clone().multiply(m); });
  const where = Object.fromEntries(bones.map((b, i) => [b[0], V().setFromMatrixPosition(W[i])]));
  const part = new Array(n);
  for (let i = 0; i < n; i++) { let best = 0; for (let k = 1; k < 4; k++) if (weights[i * 4 + k] > weights[i * 4 + best]) best = k; part[i] = PART(bones[joints[i * 4 + best]][0]); }
  const index = Object.fromEntries(bones.map((b, i) => [b[0], i]));
  const y = name => where['Bip01_' + name].y;
  const land = {neck: y('Neck'), waist: y('Spine') + .02, hip: y('L_Thigh'), knee: y('L_Calf'), ankle: y('L_Foot'), shoulder: where.Bip01_L_UpperArm.y};
  const attr = {position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 3), uv: new THREE.BufferAttribute(uv, 2), skinIndex: new THREE.BufferAttribute(joints, 4), skinWeight: new THREE.BufferAttribute(weights, 4)};
  return {id, c, n, pos, nrm, joints, weights, part, groups, morphs, bones, W, where, index, land, attr, tex, g: c.g, cache: {}};
}

/* ---------- materials ---------- */
const MATS = {};
/* multiply a texture so that `tone` comes out as the wanted skin colour */
function tintFor(tone, skin, ease = .1) {
  if (!skin || !tone) return null;
  const a = skin.isColor ? skin : new THREE.Color(skin);
  const t = new THREE.Color(clamp(a.r / tone.r, .18, 1.15), clamp(a.g / tone.g, .16, 1.15), clamp(a.b / tone.b, .16, 1.15));
  return t.lerp(new THREE.Color(1, 1, 1), ease);
}
function skinMat(ch, m, tint) {
  const key = ch.id + m + (tint ? tint.getHexString() : '');
  return MATS[key] ||= (() => {
    const o = {map: ch.tex[m] || null, roughness: m === 'head' ? .62 : m === 'helmet' ? .45 : .72, metalness: 0};
    if (ch.tex[m + 'N']) { o.normalMap = ch.tex[m + 'N']; o.normalScale = new THREE.Vector2(.8, -.8); }
    if (m === 'opacity') Object.assign(o, {alphaTest: .42, side: THREE.DoubleSide, roughness: .7});
    if (tint && (m === 'head' || m === 'body')) o.color = tint;
    return new THREE.MeshStandardMaterial(o);
  })();
}
let CLOTH = null;
function clothMat() {
  if (CLOTH) return CLOTH;
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n), r = rng(5);
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = Math.sin(x * Math.PI / 2) * Math.sin(y * Math.PI / 2) * .6 + r() * .7;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x];
    img.data[i] = 128 - dx * 55; img.data[i + 1] = 128 + dy * 55; img.data[i + 2] = 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return CLOTH = new THREE.MeshStandardMaterial({vertexColors: true, normalMap: t, normalScale: new THREE.Vector2(.6, .6), roughness: .9, metalness: 0, side: THREE.DoubleSide});
}

/* ---------- clothes ---------- */
const WEARS = {kilt: {hem: .55, sleeves: 'none', flare: .035, bare: true}, loin: {hem: .7, sleeves: 'none', flare: .02, bare: true}, tunic: {hem: .55, sleeves: 'short', flare: .06}, robe: {hem: .1, sleeves: 'long', flare: .1},
  gown: {hem: .08, sleeves: 'short', flare: .12}, dress: {hem: .42, sleeves: 'short', flare: .12}, sarong: {hem: .18, sleeves: 'short', flare: .05}, chiton: {hem: .12, sleeves: 'none', flare: .09},
  coat: {hem: .42, sleeves: 'long', flare: .08}, trousers: {hem: .1, sleeves: 'long', flare: 0, legs: true}, overalls: {hem: .1, sleeves: 'short', flare: 0, legs: true}, chuba: {hem: .25, sleeves: 'wide', flare: .11}, armor: {hem: .6, sleeves: 'short', flare: .07}};

/* heights in the old 1.7 m plan, mapped onto this body */
function mapY(L, h) {
  const T = [[0, 0], [.08, L.ankle], [.5, L.knee], [.92, L.hip], [1.02, L.waist], [1.47, L.neck]];
  for (let i = 1; i < T.length; i++) if (h <= T[i][0]) { const [a, A] = T[i - 1], [b, B] = T[i]; return A + (B - A) * (h - a) / (b - a); }
  return L.neck;
}
/* how far along a limb a point is */
function along(ch, i, from, to) {
  const s = ch.pos[i * 3] > 0 ? 'L' : 'R', a = ch.where[`Bip01_${s}_${from}`], b = ch.where[`Bip01_${s}_${to}`];
  const d = V().subVectors(b, a); return V(ch.pos[i * 3], ch.pos[i * 3 + 1], ch.pos[i * 3 + 2]).sub(a).dot(d) / d.lengthSq();
}

function outfit(s) {
  const wear = s.wear || 'tunic', base = WEARS[wear];
  if (!base || base.legs && !s.period) return null;
  const bareTop = s.top === null;
  let sleeves = s.sleeves ?? (bareTop ? 'none' : base.sleeves);
  return {wear, hem: s.hem ?? base.hem, flare: base.flare, sleeves, legs: !!base.legs, bareTop: bareTop && wear !== 'armor', female: !!s.female,
    top: bareTop ? null : s.top || '#e9e2d0', bottom: s.bottom || s.top || '#e9e2d0', trim: s.trim || s.bottom || s.top || '#cbb78a',
    belt: s.belt || (wear === 'kilt' || wear === 'loin' ? '#8a5a2a' : null), collar: s.collar || null, drape: s.drape || null, cloak: s.cloak || null, apron: s.apron || null,
    stripes: !!s.stripes, armor: s.armor || (wear === 'armor' ? '#8a8e94' : null), sandals: !s.shoes, shoes: s.shoes || '#7a5232'};
}

class Cloth {
  constructor() { this.p = []; this.n = []; this.uv = []; this.col = []; this.ji = []; this.jw = []; this.idx = []; }
  vert(p, n, col, ji, jw) {
    const c = col.isColor ? col : new THREE.Color(col); this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z);
    this.uv.push(Math.atan2(p.x, p.z) * 3.2, p.y * 7); this.col.push(c.r, c.g, c.b); this.ji.push(...ji); this.jw.push(...jw);
    return this.p.length / 3 - 1;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.ji, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.jw, 4));
    g.setIndex(this.idx); return g;
  }
}
const pt = (ch, i) => V(ch.pos[i * 3], ch.pos[i * 3 + 1], ch.pos[i * 3 + 2]);
const nm = (ch, i) => V(ch.nrm[i * 3], ch.nrm[i * 3 + 1], ch.nrm[i * 3 + 2]);

/* a layer of cloth that follows the body: every triangle with a corner inside `want` is lifted off the skin */
function shell(out, ch, tris, want, lift, colour) {
  const seen = new Map();
  const at = i => {
    let k = seen.get(i);
    if (k === undefined) {
      const p = pt(ch, i), n = nm(ch, i), d = lift(i, p);
      p.addScaledVector(n, d);
      k = out.vert(p, n, colour(i, p), ch.joints.subarray(i * 4, i * 4 + 4), ch.weights.subarray(i * 4, i * 4 + 4));
      seen.set(i, k);
    }
    return k;
  };
  for (let t = 0; t < tris.length; t += 3) {
    const a = tris[t], b = tris[t + 1], c = tris[t + 2];
    if (want(a) + want(b) + want(c) >= 2) out.idx.push(at(a), at(b), at(c));
  }
}

/* outline of the body at a height, as a radius for each direction */
function rings(ch, na, ys, usePart) {
  return ys.map(y => {
    const R = new Array(na).fill(0);
    for (let i = 0; i < ch.n; i++) {
      if (!usePart(ch.part[i])) continue;
      const dy = ch.pos[i * 3 + 1] - y; if (Math.abs(dy) > .045) continue;
      const x = ch.pos[i * 3], z = ch.pos[i * 3 + 2], a = Math.atan2(x, z), r = Math.hypot(x, z);
      for (let k = -2; k <= 2; k++) { const j = ((Math.round(a / TAU * na) + k) % na + na) % na; R[j] = Math.max(R[j], r * Math.cos(k * TAU / na)); }
    }
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < na; j++) if (!R[j]) R[j] = Math.max(R[(j + 1) % na], R[(j + na - 1) % na]);
    return R.map((r, j) => (R[(j + na - 1) % na] + 2 * r + R[(j + 1) % na]) / 4);
  });
}
function weightsFrom(map) {
  const top = Object.entries(map).filter(e => e[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((s, e) => s + e[1], 0) || 1;
  return [[0, 1, 2, 3].map(k => top[k] ? +top[k][0] : 0), [0, 1, 2, 3].map(k => top[k] ? top[k][1] / tot : 0)];
}
/* skirts and robes: hang from the widest point above and follow the legs lower down */
function skirt(out, ch, o, top, hem, colour, extra = 0) {
  const L = ch.land, na = 48, nz = 16, B = ch.index;
  const ts = [...Array.from({length: nz - 3}, (_, j) => .86 * j / (nz - 4)), .918, .921, 1];   /* a doubled row keeps the hem band crisp */
  const ys = ts.map(t => top + (hem - top) * t);
  const R = rings(ch, na, ys, p => p === 'torso' || p === 'thigh');
  const run = new Array(na).fill(0), verts = [];
  for (let j = 0; j < nz; j++) {
    const t = ts[j], y = ys[j];
    for (let i = 0; i <= na; i++) {
      const k = i % na, a = k / na * TAU;
      if (i < na) run[k] = Math.max(run[k], y > L.hip - .08 ? R[j][k] : 0);
      const fold = (Math.sin(a * 11 + 1.7 * t) * .6 + Math.sin(a * 23 - 3 * t) * .25 + Math.sin(a * 5) * .3) * (.004 + .016 * t);
      const r = run[k] + .016 + extra + o.flare * Math.pow(t, 1.25) + fold * sm(0, .2, t);
      const p = V(Math.sin(a) * r, y, Math.cos(a) * r * (Math.abs(Math.cos(a)) > .5 ? 1.04 : 1));
      const depth = sm(0, 1, (L.hip + .06 - y) / Math.max(.2, L.hip - Math.max(hem, L.knee - .1)));
      const leg = depth * .9, left = sm(-.11, .11, p.x), low = sm(L.knee + .08, L.knee - .28, y) * .65, up = sm(L.waist - .08, L.waist + .04, y) * .6;
      const map = {};
      map[B.Bip01_L_Thigh] = leg * left * (1 - low); map[B.Bip01_R_Thigh] = leg * (1 - left) * (1 - low);
      map[B.Bip01_L_Calf] = leg * left * low; map[B.Bip01_R_Calf] = leg * (1 - left) * low;
      map[B.Bip01_Spine] = (map[B.Bip01_Spine] || 0) + (1 - leg) * up; map[B.Bip01_Pelvis] = (1 - leg) * (1 - up);
      const [ji, jw] = weightsFrom(map);
      const n = V(Math.sin(a), .12, Math.cos(a)).normalize();
      /* the hollows of the folds are a little darker */
      const shade = 1 + clamp(fold * 9, -.2, .05);
      verts.push(out.vert(p, n, new THREE.Color(colour(p, a, t)).multiplyScalar(shade), ji, jw));
    }
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < na; i++) { const a = verts[j * (na + 1) + i], b = verts[(j + 1) * (na + 1) + i], c = verts[(j + 1) * (na + 1) + i + 1], d = verts[j * (na + 1) + i + 1]; out.idx.push(a, b, c, a, c, d); }
}
function band(out, ch, y, h, lift, colour) {
  const na = 40, R = rings(ch, na, [y], p => p === 'torso' || p === 'thigh')[0], B = ch.index, verts = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i <= na; i++) {
    const a = (i % na) / na * TAU, r = R[i % na] + lift + (j === 1 ? .008 : 0), p = V(Math.sin(a) * r, y + (j - 1) * h / 2, Math.cos(a) * r);
    const [ji, jw] = weightsFrom({[B.Bip01_Pelvis]: .5, [B.Bip01_Spine]: .5});
    verts.push(out.vert(p, V(Math.sin(a), (j - 1) * .5, Math.cos(a)).normalize(), colour, ji, jw));
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < na; i++) { const a = verts[j * (na + 1) + i], b = verts[(j + 1) * (na + 1) + i], c = verts[(j + 1) * (na + 1) + i + 1], d = verts[j * (na + 1) + i + 1]; out.idx.push(a, c, b, a, d, c); }
}
/* a broad bead collar lying on the neck and shoulders */
function collar(out, ch, colour) {
  const L = ch.land, na = 48, rows = 6, B = ch.index, cols = [colour, '#c9a227', '#2f6f8f', colour, '#d9ad32'];
  const ys = Array.from({length: rows}, (_, j) => L.neck - j * .02);
  const R = rings(ch, na, ys, p => p === 'torso' || p === 'neck');
  for (let j = 0; j < rows - 1; j++) {
    const verts = [];
    for (let e = j; e <= j + 1; e++) for (let i = 0; i <= na; i++) {
      const a = (i % na) / na * TAU, front = Math.max(0, Math.cos(a));
      const r = Math.min(R[e][i % na], .068 + e * .026) + .028 + front * .006, y = ys[e] + .014 - front * (.01 + e * .006);
      const [ji, jw] = weightsFrom({[B.Bip01_Spine2]: .8, [B.Bip01_Neck]: e ? 0 : .5});
      verts.push(out.vert(V(Math.sin(a) * r, y, Math.cos(a) * r + .006), V(Math.sin(a), .8, Math.cos(a)).normalize(), cols[j], ji, jw));
    }
    for (let i = 0; i < na; i++) { const a = verts[i], b = verts[na + 1 + i], c = verts[na + 2 + i], d = verts[i + 1]; out.idx.push(a, b, c, a, c, d); }
  }
}
/* a length of cloth worn across the body from one shoulder */
function sash(out, ch, colour) {
  const L = ch.land, na = 56, B = ch.index, ys = Array.from({length: 14}, (_, j) => L.hip + (L.neck - L.hip) * j / 13);
  const R = rings(ch, na, ys, p => p === 'torso' || p === 'neck'), verts = [];
  const radius = (a, y) => { const f = clamp((y - ys[0]) / (ys[13] - ys[0]) * 13, 0, 12.99), j = Math.floor(f), k = f - j, i = ((Math.round(a / TAU * na) % na) + na) % na; return R[j][i] * (1 - k) + R[j + 1][i] * k; };
  for (let e = 0; e < 2; e++) for (let i = 0; i <= na; i++) {
    const a = i / na * TAU, mid = L.waist + .2;
    let y = mid, r = radius(a, y);
    for (let k = 0; k < 6; k++) { y = clamp(mid + Math.sin(a) * r * 1.15 + (e - .5) * .15, L.hip, L.neck - .05); r = radius(a, y); }
    const [ji, jw] = weightsFrom(y > L.waist + .16 ? {[B.Bip01_Spine2]: 1} : y > L.waist ? {[B.Bip01_Spine1]: 1} : {[B.Bip01_Pelvis]: .5, [B.Bip01_Spine]: .5});
    verts.push(out.vert(V(Math.sin(a) * (r + .034), y, Math.cos(a) * (r + .034)), V(Math.sin(a), e ? .4 : -.2, Math.cos(a)).normalize(), colour, ji, jw));
  }
  for (let i = 0; i < na; i++) { const a = verts[i], b = verts[na + 1 + i], c = verts[na + 2 + i], d = verts[i + 1]; out.idx.push(a, c, b, a, d, c); }
}
function cloak(out, ch, colour, trim) {
  const L = ch.land, na = 20, nz = 14, B = ch.index, verts = [], top = L.shoulder + .05, hem = mapY(L, .4);
  for (let j = 0; j < nz; j++) for (let i = 0; i <= na; i++) {
    const t = j / (nz - 1), u = i / na, a = Math.PI + (u - .5) * (2.6 - .5 * (1 - t)), y = top + (hem - top) * t;
    const r = .15 + .1 * sm(0, .25, t) + .12 * t + Math.sin(u * 26) * .012 * t;
    const p = V(Math.sin(a) * r * 1.18, y, Math.cos(a) * r * .86 - .03);
    const k = sm(L.waist + .1, L.hip - .2, y);
    const [ji, jw] = weightsFrom({[B.Bip01_Spine2]: 1 - sm(.2, .6, t), [B.Bip01_Pelvis]: sm(.2, .6, t) * (1 - k * .6), [B.Bip01_L_Thigh]: k * .3, [B.Bip01_R_Thigh]: k * .3});
    verts.push(out.vert(p, V(Math.sin(a), .2, Math.cos(a)).normalize(), t > .94 ? trim : colour, ji, jw));
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < na; i++) { const a = verts[j * (na + 1) + i], b = verts[(j + 1) * (na + 1) + i], c = verts[(j + 1) * (na + 1) + i + 1], d = verts[j * (na + 1) + i + 1]; out.idx.push(a, b, c, a, c, d); }
}

/* returns {geometry of clothes, body triangles still showing} */
function dress(ch, o) {
  const L = ch.land, out = new Cloth(), body = ch.groups.body, hem = mapY(L, o.hem);
  const high = o.sleeves === 'long' || o.sleeves === 'wide';
  const waist = L.waist, neck = L.neck + (high ? .012 : -.025), sleeve = o.sleeves;
  const inTorso = i => (ch.part[i] === 'torso' || ch.part[i] === 'neck') && ch.pos[i * 3 + 1] < neck - (ch.pos[i * 3 + 2] > 0 ? (high ? .012 : .035) : 0);
  const armT = i => ch.part[i] === 'uarm' ? along(ch, i, 'UpperArm', 'Forearm') : 0;
  const inSleeve = i => sleeve === 'none' ? false : ch.part[i] === 'uarm' ? sleeve !== 'short' || armT(i) < .6 : ch.part[i] === 'farm' ? sleeve !== 'short' && along(ch, i, 'Forearm', 'Hand') < .9 : false;
  const shoulderCap = i => ch.part[i] === 'uarm' && armT(i) < .14;
  const top = i => !o.bareTop && ch.pos[i * 3 + 1] > waist - .07 && (inTorso(i) || (sleeve !== 'none' && inSleeve(i)) || (sleeve === 'none' && shoulderCap(i) && o.female));
  const loose = o.wear === 'robe' || o.wear === 'chuba' || o.wear === 'chiton' || o.wear === 'gown';
  const drapeAt = () => false;
  const stripe = (y, c) => o.stripes && Math.floor(y * 16) % 3 === 0 ? o.trim : c;
  const metal = (p, c) => o.armor ? (Math.floor(p.y * 26) % 2 ? o.armor : '#55585e') : c;
  if (!o.bareTop) shell(out, ch, body, top, (i, p) => {
    const a = Math.atan2(p.x, p.z), arm = ch.part[i] === 'farm' || ch.part[i] === 'uarm';
    let d = .011 + (loose ? .006 * (1 + Math.sin(a * 9 + p.y * 17)) : .003 * (1 + Math.sin(a * 13 + p.y * 31)));
    if (sleeve === 'wide' && arm) d += ch.part[i] === 'farm' ? .02 + along(ch, i, 'Forearm', 'Hand') * .03 : armT(i) * .02;
    if (o.armor && !arm) d += .012;
    return d;
  }, (i, p) => {
    if (drapeAt(p)) return o.drape;
    if (ch.part[i] === 'farm' && along(ch, i, 'Forearm', 'Hand') > .78) return o.trim;
    if (sleeve === 'short' && ch.part[i] === 'uarm' && armT(i) > .48) return o.trim;
    if (p.y > neck - .045 && inTorso(i)) return o.trim;
    return o.armor && (ch.part[i] === 'torso') ? metal(p, o.top) : stripe(p.y, o.top);
  });
  const skirtTop = o.wear === 'gown' || o.wear === 'chiton' || o.wear === 'robe' ? waist + .08 : waist + .015;
  if (o.legs) {
    shell(out, ch, body, i => ch.part[i] === 'thigh' || ch.part[i] === 'calf' && ch.pos[i * 3 + 1] > L.ankle + .02 || ch.part[i] === 'torso' && ch.pos[i * 3 + 1] < waist + .03,
      (i, p) => .014 + (ch.part[i] === 'calf' ? .007 : .003) * (1 + Math.sin(p.y * 43 + Math.atan2(p.x, p.z) * 4)), () => o.bottom);
    if (o.wear === 'overalls') shell(out, ch, body, i => ch.part[i] === 'torso' && ch.pos[i * 3 + 2] > 0 && Math.abs(ch.pos[i * 3]) < .12 && ch.pos[i * 3 + 1] < waist + .24 && ch.pos[i * 3 + 1] > waist - .03, () => .024, () => o.bottom);
  } else skirt(out, ch, o, skirtTop, hem, (p, a, t) => {
    if (drapeAt(p)) return o.drape;
    if (o.apron && t > .04 && Math.abs(p.x) < .13 && p.z > 0) return o.apron;
    if ((o.wear === 'kilt' || o.wear === 'loin') && Math.abs(p.x) < .045 && p.z > 0) return o.trim;
    if (t > .92) return o.trim;
    if (o.armor) return Math.floor((a / TAU) * 22) % 2 ? o.trim : '#6a4a30';
    return stripe(p.y, o.bottom);
  });
  if (o.belt) band(out, ch, skirtTop - .012, .055, .026, o.belt);
  if (o.collar) collar(out, ch, o.collar);
  if (o.cloak) cloak(out, ch, o.cloak, o.trim);
  if (o.drape) sash(out, ch, o.drape);
  if (!o.sandals && ch.id === 'mb') shell(out, ch, body, i => ch.part[i] === 'foot' || ch.part[i] === 'calf' && ch.pos[i * 3 + 1] < L.ankle + (o.wear === 'armor' ? .26 : .06),
    (i, p) => p.y < ch.c.foot + .03 ? .016 : .008, () => o.shoes);
  if (o.sandals && ch.id === 'mb') shell(out, ch, body, i => ch.part[i] === 'foot' && (ch.pos[i * 3 + 1] < ch.c.foot + .03 || Math.abs(ch.pos[i * 3 + 2] - ch.where.Bip01_L_Foot.z - .09) < .022 || Math.abs(ch.pos[i * 3 + 1] - L.ankle) < .014),
    i => ch.pos[i * 3 + 1] < ch.c.foot + .03 ? .014 : .005, () => o.shoes);
  /* body surfaces under the clothes are dropped, so nothing pokes through */
  const hidden = i => {
    const p = ch.part[i], y = ch.pos[i * 3 + 1];
    if (o.legs && (p === 'thigh' || p === 'calf' || p === 'torso' && y < waist + .02)) return y > L.ankle + .06;
    if (p === 'thigh' || p === 'calf') return y > hem + .07;
    if (p === 'torso') return y < waist + .02 ? y > hem + .07 : !o.bareTop && y < neck - .07;
    if (o.bareTop) return false;
    if (p === 'uarm') return sleeve === 'long' || sleeve === 'wide' || sleeve === 'short' && armT(i) < .45;
    if (p === 'farm') return (sleeve === 'long' || sleeve === 'wide') && along(ch, i, 'Forearm', 'Hand') < .75;
    return false;
  };
  const show = [];
  for (let t = 0; t < body.length; t += 3) if (!(hidden(body[t]) && hidden(body[t + 1]) && hidden(body[t + 2]))) show.push(body[t], body[t + 1], body[t + 2]);
  return {cloth: out.geometry(), body: show};
}

/* the body mesh, one group per texture; cached for everyone wearing the same thing */
/* the head group also carries the top of the chest, so a swap cuts both at the neck */
function cutAtNeck(ch, list, above, lift) {
  const y = ch.where.Bip01_Neck.y + lift, out = [];
  for (let t = 0; t < list.length; t += 3) { const c = (ch.pos[list[t] * 3 + 1] + ch.pos[list[t + 1] * 3 + 1] + ch.pos[list[t + 2] * 3 + 1]) / 3; if (c > y === above) out.push(list[t], list[t + 1], list[t + 2]); }
  return out;
}

function bodyGeometry(ch, show, skip = [], cut = null) {
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(ch.attr)) g.setAttribute(k, a);
  g.morphAttributes.position = ch.morphs; g.morphTargetsRelative = true;
  const names = [], idx = [];
  for (const [m, t] of Object.entries(ch.groups)) {
    if (skip.includes(m)) continue;
    let list = m === 'body' && show ? show : t;
    if (cut && m === 'head') list = cutAtNeck(ch, list, cut.above, cut.lift);
    g.addGroup(idx.length, list.length, names.length); names.push(m); for (let i = 0; i < list.length; i++) idx.push(list[i]);
  }
  g.setIndex(idx); g.userData.names = names; return g;
}

/* another person's head, moved to sit on this body's neck */
function headGeometry(head, ch) {
  return head.cache['on:' + ch.id] ||= (() => {
    const d = ch.where.Bip01_Head.clone().sub(head.where.Bip01_Head);
    const g = bodyGeometry(head, null, ['body', 'helmet', 'tools'], {above: true, lift: .025}), p = head.attr.position.clone();
    for (let i = 0; i < head.n; i++) p.setXYZ(i, p.getX(i) + d.x, p.getY(i) + d.y, p.getZ(i) + d.z);
    g.setAttribute('position', p); return g;
  })();
}

/* headwear reuses the simple figure's shapes, fitted to this head */
function hatFor(ch, s, body) {
  const g = hatGeometry(s); if (!g) return null;
  const [x0, , z0, x1, y1, z1] = ch.c.skull;
  const sx = clamp((x1 - x0) / .19, .9, 1.12), sz = clamp((z1 - z0) / .225, .92, 1.1);
  g.translate(0, -1.64, -.005); g.scale(sx * 1.04, 1.02, sz * 1.03); g.translate(0, y1 - .122, (z0 + z1) / 2 + .002);
  const d = body.where.Bip01_Head.clone().sub(ch.where.Bip01_Head); g.translate(d.x, d.y, d.z);
  g.applyMatrix4(body.W[body.index.Bip01_Head].clone().invert());
  return g;
}

function choose(s, seed) {
  const female = !!s.female, r = Math.abs(Math.sin(seed * 91.7 + 3.1)) % 1;
  const o = outfit(s);
  if (!o) {
    if (female) return {id: 'fc', head: 'fc', o: null};
    if (s.hat === 'hardhat') return {id: 'mw', head: 'mw', o: null};
    const id = ['mc', 'mo', 'md'][(seed + (s.wear === 'coat' ? 1 : 0)) % 3];
    return {id, head: id, o: null};
  }
  const covered = !o.bareTop && (o.sleeves === 'long' || o.sleeves === 'wide');
  if (female) return {id: 'fb', head: r < .45 ? 'fc' : 'fb', o};
  const head = ['mb', 'mc', 'md', 'mb', 'mc', 'mo'][(seed * 5 + 1) % 6];
  return {id: covered && head === 'mo' ? 'mo' : 'mb', head, o};
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qd = new THREE.Quaternion(), qi = new THREE.Quaternion();
const va = V(), vb = V(), vc = V();
const SEATED = ['sit', 'sitfloor'];

export class Human {
  constructor(spec, seed = 1) {
    this.spec = spec; const r = rng(seed * 7919 + 13);
    const pick = choose(spec, seed), {id, o} = pick, ch = this.ch = DATA.chars[id], head = DATA.chars[pick.head];
    const clips = this.clips = DATA.clips[ch.g];
    const bones = ch.bones.map(([name, , t, q]) => { const b = new THREE.Bone(); b.name = name; b.position.set(...t); b.quaternion.set(...q); return b; });
    ch.bones.forEach(([, p], i) => { if (p >= 0) bones[p].add(bones[i]); });
    bones[0].updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(bones);
    this.b = Object.fromEntries(bones.map(b => [b.name, b]));
    this.root = new THREE.Group(); const inner = this.inner = new THREE.Group(); this.root.add(inner);
    inner.add(bones[0]);

    const swap = head !== ch;
    const key = (o ? JSON.stringify(o) : '') + (swap ? '|swap' : '');
    const made = ch.cache[key] ||= (() => { const d = o ? dress(ch, o) : null; return {body: bodyGeometry(ch, d?.body, swap ? ['opacity'] : [], swap ? {above: false, lift: .045} : null), cloth: d?.cloth || null}; })();
    /* skin: dressed characters take the wanted colour; a swapped head is matched to the neck it sits on */
    const bodyTint = o ? tintFor(ch.tone.body, spec.skin) : null;
    let headTint = o ? tintFor(head.tone.head, spec.skin) : null;
    if (swap && !headTint) headTint = tintFor(head.tone.head, ch.tone.body, 0);
    const mesh = (g, m) => {
      const x = new THREE.SkinnedMesh(g, m); x.bind(this.skeleton, new THREE.Matrix4());
      x.boundingSphere = new THREE.Sphere(V(0, .95, 0), 1.5); x.castShadow = true; x.receiveShadow = true; inner.add(x); return x;
    };
    const mats = (who, g, tint) => g.userData.names.map(m => skinMat(who, m, tint));
    this.body = mesh(made.body, mats(ch, made.body, bodyTint || (swap ? null : headTint)));
    this.meshes = [this.body]; this.head = this.body;
    if (swap) { const g = headGeometry(head, ch); this.head = mesh(g, mats(head, g, headTint)); this.meshes.push(this.head); }
    if (made.cloth) this.meshes.push(mesh(made.cloth, clothMat()));
    const hat = id === 'mw' ? null : hatFor(head, spec, ch);
    if (hat) { const h = new THREE.Mesh(hat, personMat()); h.castShadow = true; this.b.Bip01_Head.add(h); this.hat = h; }

    const tall = spec.female ? (o ? 1.6 : 1.66) : (o ? 1.7 : 1.77);
    const k = tall / ch.c.height * (spec.scale || 1) * r.range(.965, 1.035);
    inner.scale.set(k * r.range(.97, 1.03), k, k); inner.position.y = -ch.c.foot * k;
    this.scaleK = k; this.hip = ch.c.hip; this.k = tall / 1.75 * (spec.scale || 1);
    this.idle = r() < .7 ? 'idle' : 'look'; this.talkClip = r() < .5 ? 'talk' : 'talk2';
    this.phase = r() * 10; this.t = r() * 20; this.speed = 0; this.pose = 'stand'; this.talk = 0; this.look = 0; this.lookPitch = 0; this.blink = r.range(1, 5);
    this.lookNow = 0; this.mouth = {next: 0, shape: null, w: 0, cur: {}}; this.smile = 0; this.dist = 0; this.skip = 0; this.pending = 0;
    this.mi = this.head.morphTargetDictionary || {};
    this.clipName = null; this.play('breathe', 0); this.time = r() * clips.breathe.duration;
    this.update(.001);
  }
  play(name, blend = .3) {
    if (name === this.clipName || !this.clips[name]) return;
    if (this.clipName) { this.from = {q: {}, p: this.b.Bip01_Pelvis.position.clone()}; for (const n in this.clip.rot) if (this.b[n]) this.from.q[n] = (this.base?.[n] || this.b[n].quaternion).clone(); }
    const phase = this.clip && (name === 'walk' || name === 'run') && (this.clipName === 'walk' || this.clipName === 'run') ? this.time / this.clip.duration : null;
    this.clipName = name; this.clip = this.clips[name]; this.fade = 0; this.blendFor = blend;
    this.time = phase !== null ? phase * this.clip.duration : name === 'wave' || name === 'cheer' ? 0 : (this.phase || 0) % this.clip.duration;
  }
  sample() {
    const c = this.clip, f = clamp(this.time / c.step, 0, c.frames - 1), i = Math.min(Math.floor(f), c.frames - 2), k = clamp(f - i, 0, 1);
    for (const n in c.rot) {
      const a = c.rot[n], b = this.b[n]; if (!b) continue;
      if (a.length === 4) b.quaternion.fromArray(a);
      else b.quaternion.fromArray(a, i * 4).slerp(qc.fromArray(a, (i + 1) * 4), k);
    }
    const p = this.b.Bip01_Pelvis, P = c.pos, j = i + 1;
    p.position.set(P[i * 3] + (P[j * 3] - P[i * 3]) * k, P[i * 3 + 1] + (P[j * 3 + 1] - P[i * 3 + 1]) * k, P[i * 3 + 2] + (P[j * 3 + 2] - P[i * 3 + 2]) * k).multiplyScalar(this.hip);
    if (this.fade < this.blendFor && this.from) {
      const w = 1 - sm(0, 1, this.fade / this.blendFor);
      for (const n in this.from.q) this.b[n].quaternion.slerp(this.from.q[n], w);
      p.position.lerp(this.from.p, w);
    }
  }
  /* point a limb in a direction given in the person's own frame (+x their left, +z ahead) */
  aim(bone, child, x, y, z, w = 1) {
    const b = this.b['Bip01_' + bone], c = this.b['Bip01_' + child];
    b.getWorldPosition(va); c.getWorldPosition(vb); vb.sub(va).normalize();
    this.root.getWorldQuaternion(qd); va.set(x, y, z).normalize().applyQuaternion(qd);
    qa.setFromUnitVectors(vb, va); if (w < 1) qa.slerp(qi.identity(), 1 - w);
    b.getWorldQuaternion(qb); b.parent.getWorldQuaternion(qc).invert();
    b.quaternion.copy(qc.multiply(qa.multiply(qb))); b.updateMatrixWorld(true);
  }
  arm(s, u, f, w = 1) { const S = s > 0 ? 'L' : 'R'; this.aim(S + '_UpperArm', S + '_Forearm', u[0], u[1], u[2], w); this.aim(S + '_Forearm', S + '_Hand', f[0], f[1], f[2], w); }
  leg(s, t, c) { const S = s > 0 ? 'L' : 'R'; this.aim(S + '_Thigh', S + '_Calf', ...t); this.aim(S + '_Calf', S + '_Foot', ...c); this.aim(S + '_Foot', S + '_Toe0', 0, -.35, 1); }
  /* turn a bone about an axis of the person's frame */
  turn(name, ax, ay, az, angle) {
    const b = this.b['Bip01_' + name]; this.root.getWorldQuaternion(qd); va.set(ax, ay, az).applyQuaternion(qd); qa.setFromAxisAngle(va, angle);
    b.getWorldQuaternion(qb); b.parent.getWorldQuaternion(qc).invert();
    b.quaternion.copy(qc.multiply(qa.multiply(qb))); b.updateMatrixWorld(true);
  }
  bend(a) { this.turn('Spine', 1, 0, 0, a * .55); this.turn('Spine1', 1, 0, 0, a * .45); }
  pelvis(y) { this.b.Bip01_Pelvis.position.y = y; this.b.Bip01_Pelvis.position.x = 0; this.b.Bip01_Pelvis.updateMatrixWorld(true); }

  posture(p, q, v) {
    const hip = this.hip;
    if (p === 'sitfloor') { this.pelvis(.14); this.leg(1, [.72, -.1, .68], [-.92, -.12, .2]); this.leg(-1, [-.72, -.1, .68], [.92, -.12, .32]); this.arm(1, [.2, -.95, .2], [-.3, -.45, .85], .9); this.arm(-1, [-.2, -.95, .2], [.3, -.45, .85], .9); }
    else if (p === 'kneel' || p === 'pray') {
      const k = p === 'pray' ? .5 + .5 * Math.sin(q * .7) : .15;
      this.pelvis(hip * .57); for (const s of [1, -1]) this.leg(s, [s * .08, -.97, .22], [0, -.08, -1]);
      this.bend(k * 1.05); for (const s of [1, -1]) this.arm(s, [s * .15, -.85, .5], [-s * .5, -.1 + k * -.6, .8]);
    } else if (p === 'hammer') { const h = Math.max(0, Math.sin(q * 3.2)); this.bend(.34 - h * .12); this.arm(-1, [-.22, -.75 + h * .95, .7], [.1, -.55 + h * 1.5, .9 - h * .5]); this.arm(1, [.22, -.85, .5], [-.3, -.35, .9]); this.turn('Head', 1, 0, 0, .2); }
    else if (p === 'sweep') { const s = Math.sin(q * 2.1); this.bend(.36); this.turn('Spine1', 0, 1, 0, s * .22); this.arm(-1, [-.25, -.85, .45], [.35 + s * .2, -.6, .7]); this.arm(1, [.15, -.65, .75], [-.65 + s * .2, -.35, .65]); this.turn('Head', 1, 0, 0, .18); }
    else if (p === 'haul') { this.bend(.52 + Math.sin(q * 2) * .07); this.arm(1, [.18, -.78, -.6], [.02, -.72, -.7]); this.arm(-1, [-.18, -.78, -.6], [-.02, -.72, -.7]); if (v <= .05) { this.pelvis(hip * .93); this.leg(1, [.08, -.85, .52], [0, -.95, -.3]); this.leg(-1, [-.08, -.92, -.38], [0, -.85, -.52]); } this.turn('Head', 1, 0, 0, -.3); }
    else if (p === 'carry') { for (const s of [1, -1]) this.arm(s, [s * .16, -.95, .26], [-s * .2, -.08, 1]); }
    else if (p === 'headload') { this.arm(-1, [-.55, .72, .15], [.55, .82, .05]); }
    else if (p === 'point') { this.arm(-1, [-.2, -.08, 1], [-.08, .02, 1]); }
    else if (p === 'bow') { this.bend(.8); for (const s of [1, -1]) this.arm(s, [s * .15, -.95, .25], [-s * .55, -.55, .6]); }
    else if (p === 'photo') { for (const s of [1, -1]) this.arm(s, [s * .3, -.55, .78], [-s * .55, .55, .62]); }
    else if (p === 'row') { const s = Math.sin(q * 2.4); this.bend(.12 + s * .28); for (const k of [1, -1]) this.arm(k, [k * .2, -.45 - s * .15, .85], [-k * .12, -.12 + s * .12, 1]); }
    else if (p === 'write') { this.arm(-1, [-.22, -.9, .36], [.35, -.12, .92]); this.arm(1, [.22, -.9, .36], [-.4, -.1, .9]); this.turn('Head', 1, 0, 0, .34); }
  }

  update(dt) {
    this.t += dt;
    /* far people are updated less often */
    this.pending += dt;
    const every = this.dist > 45 ? 4 : this.dist > 22 ? 2 : 1;
    if (this.clipName && ++this.skip < every) return;
    this.skip = 0; dt = this.pending; this.pending = 0;
    for (const m of this.meshes) m.castShadow = this.dist < 30;
    const p = this.pose, v = this.speed, q = this.t + this.phase;
    let name = 'breathe', rate = 1;
    if (SEATED.includes(p)) name = 'sit';
    else if (p === 'kneel' || p === 'pray' || p === 'write' || p === 'headload') name = v > .05 ? 'walk' : 'breathe';
    else if (v > .05) { name = v > 2.3 ? 'run' : 'walk'; const c = this.clips[name]; rate = clamp(v / (c.speed * this.hip * this.scaleK), .55, 1.7); }
    else if (p === 'wave' || p === 'cheer') name = p;
    else if (this.talk > 0 && p === 'stand') name = this.talkClip;
    else if (p === 'stand') name = this.idle;
    this.play(name, name === 'walk' || name === 'run' ? .22 : .35);
    this.time += dt * rate; this.fade += dt;
    const d = this.clip.duration;
    if (this.time > d) this.time %= d;
    this.sample();
    /* remember the pure motion, so the next cross-fade starts from it and not from the pose layered on top */
    this.base ||= {}; for (const n of ['Bip01_L_UpperArm', 'Bip01_R_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_Forearm', 'Bip01_Spine', 'Bip01_Spine1', 'Bip01_Neck', 'Bip01_Head']) (this.base[n] ||= new THREE.Quaternion()).copy(this.b[n].quaternion);
    this.root.updateMatrixWorld(true);
    this.posture(p, q, v);
    this.lookNow += (this.look - this.lookNow) * Math.min(1, dt * 4);
    if (Math.abs(this.lookNow) > .02 || this.lookPitch) { this.turn('Neck', 0, 1, 0, this.lookNow * .4); this.turn('Head', 0, 1, 0, this.lookNow * .5); if (this.lookPitch) this.turn('Head', 1, 0, 0, this.lookPitch); }
    this.carry(p);
    if (this.talk > 0) this.talk -= dt;
    if (this.dist < 14) this.face(dt, p);
  }
  face(dt, p) {
    const inf = this.head.morphTargetInfluences, I = this.mi; if (!inf) return;
    this.blink -= dt; const lid = this.blink < .16 ? Math.sin(clamp((.16 - this.blink) / .16, 0, 1) * Math.PI) : 0;
    if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.4;
    const m = this.mouth; m.next -= dt;
    if (this.talk > 0 && m.next <= 0) { m.shape = ['aa', 'oh', 'ee', 'pp', 'aa', null][Math.random() * 6 | 0]; m.w = .28 + Math.random() * .42; m.next = .08 + Math.random() * .1; }
    if (this.talk <= 0) m.shape = null;
    for (const s of ['aa', 'oh', 'ee', 'pp']) { m.cur[s] = (m.cur[s] || 0) + ((m.shape === s ? m.w : 0) - (m.cur[s] || 0)) * Math.min(1, dt * 20); inf[I[s]] = m.cur[s]; }
    this.smile += ((p === 'wave' || p === 'cheer' ? .6 : this.talk > 0 ? .25 : .06) - this.smile) * Math.min(1, dt * 4);
    inf[I.blinkL] = inf[I.blinkR] = .06 + lid * .94;
    inf[I.smileL] = inf[I.smileR] = this.smile; inf[I.brow] = this.smile * .3;
  }
  hold(kind) { this.drop(); const m = tool(kind); m.userData.kind = kind; this.root.add(m); this.held = m; this.carry(this.pose); return m; }
  drop() { if (this.held) { this.root.remove(this.held); this.held = null; } }
  /* keep what is held in the hands (or on the head) */
  carry(p) {
    const m = this.held; if (!m) return;
    this.root.updateMatrixWorld(true);
    const at = (name, v) => this.root.worldToLocal(this.b['Bip01_' + name].getWorldPosition(v));
    const load = ['jar', 'basket', 'block'].includes(m.userData.kind);
    m.quaternion.identity();
    if (load && p === 'headload') { at('Head', va); m.position.set(va.x, va.y + .2 * this.k, va.z); }
    else if (load) { at('L_Hand', va); at('R_Hand', vb); m.position.addVectors(va, vb).multiplyScalar(.5); m.position.z += .08; m.position.y += m.userData.kind === 'jar' ? -.12 : -.02; }
    else {
      at('R_Forearm', va); at('R_Hand', vb); vc.subVectors(vb, va).normalize(); m.position.copy(vb).addScaledVector(vc, .075);
      if (m.userData.kind === 'hammer') m.quaternion.setFromUnitVectors(va.set(0, -1, 0), vb.set(0, vc.z, -vc.y).normalize());
    }
  }
  dispose() { this.skeleton.dispose(); this.root.clear(); }
}
