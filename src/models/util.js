import * as THREE from 'three';
import {mat} from '../kit.js';
import {Person} from '../walk/people.js';
export const TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* four flights, one on each face */
export function fourStairs(B, m, color, half, h, w, steps = 24, depth = 6) {
  for (let f = 0; f < 4; f++) {
    const a = f * Math.PI / 2, run = depth / steps;
    for (let i = 0; i < steps; i++) { const d = half - i * (half - depth) / steps; B.box(m, color, w, h / steps * 1.2, Math.max(run, (half - depth) / steps * 1.6), Math.sin(a) * d, h * i / steps, Math.cos(a) * d, a); }
  }
}
/* a box with window texture that can taper */
export const tower = (B, color, w, h, d, y, tw = w, td = d, x = 0, z = 0) => B.taper('glass', color, w, h, d, tw, td, x, y, z);
/* n-gon or star prism */
export function prism(B, m, color, radii, n, h, x, y, z, rot = 0) {
  const pts = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, r = radii[i % radii.length]; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
    B.quad(m, color, [x + bx, y, z + bz], [x + ax, y, z + az], [x + ax, y + h, z + az], [x + bx, y + h, z + bz]);
    B.tri(m, color, [[x, y + h, z], [x + bx, y + h, z + bz], [x + ax, y + h, z + az]]);
  }
}
/* a craggy rock mass */
export function rock(B, color, r, x, y, z, sx = 1, sy = 1, sz = 1) {
  const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), j = 1 + .16 * Math.sin(X * 9.1 / r + 1.7) * Math.cos(Z * 7.3 / r) + .09 * Math.sin(Y * 17 / r + X * 11 / r); p.setXYZ(i, X * j * sx, Y * j * sy, Z * j * sz); }
  g.computeVertexNormals();
  return B.add(g, 'rock', color, x, y, z);
}
/* a tube through points, its own mesh (cables, internal passages) */
export function tube(group, pts, radius, color, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', opts.tension ?? .5);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, opts.seg || pts.length * 8, radius, opts.sides || 6, false), opts.material || new THREE.MeshLambertMaterial({color}));
  mesh.castShadow = !opts.material; group.add(mesh); return mesh;
}
/* ---------- sculpture: a posed, sculpted person turned to stone, bronze or living colours ---------- */
export function sculpt(B, spec, {pose = 'stand', x = 0, y = 0, z = 0, h = 1.8, ry = 0, color, m = 'soft', bones} = {}) {
  const p = new Person(spec, 11); p.pose = pose; p.blink = 9; p.look = 0; p.t = .2; p.phase = 0; p.update(.0001); bones?.(p.b);
  const mesh = p.mesh, geo = mesh.geometry.clone();
  mesh.scale.set(1, 1, 1); p.root.updateMatrixWorld(true); mesh.skeleton.update();
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(mesh.geometry.attributes.position, i); mesh.applyBoneTransform(i, v); pos.setXYZ(i, v.x, v.y, v.z); }
  geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight');
  if (color) { const c = geo.attributes.color, base = new THREE.Color(color); for (let i = 0; i < c.count; i++) { const l = .2126 * c.getX(i) + .7152 * c.getY(i) + .0722 * c.getZ(i), k = .72 + .34 * Math.min(1, l * 1.6); c.setXYZ(i, base.r * k, base.g * k, base.b * k); } }
  geo.computeVertexNormals();
  const s = h / 1.76; geo.scale(s, s, s); geo.rotateY(ry); geo.translate(x, y, z);
  p.dispose();
  return B.baked(geo, m);
}
const SEATED_Y = .42;
/* a seated or standing colossus; h = total height. Small ones in passers-by colours are people, not statues. */
export function figure(B, color, x, y, z, h, {seated, arm, staff, m = 'soft', ry = 0, spec} = {}) {
  if (h < 2 && !seated && !spec) { if (!B.walk) sculpt(B, {wear: 'tunic', top: color, skin: '#a9704a'}, {x, y, z, h, ry: B.r() * 6.28, m: 'plain'}); return; }
  const look = spec || {wear: 'robe', sleeves: 'short', top: color, skin: color, hair: color, female: false};
  if (seated) {
    const H = h / .8;
    sculpt(B, look, {pose: 'sit', x, y: y + h * .055, z: z - h * .04, h: H, ry, color, m});
    /* throne or block seat */
    const c = Math.cos(ry), s = Math.sin(ry);
    B.box(m, color, h * .42, H / 1.76 * SEATED_Y, h * .3, x - s * h * .13, y, z - c * h * .13, ry);
    B.box(m, color, h * .44, h * .06, h * .5, x, y, z + c * h * .06, ry);
  } else {
    sculpt(B, look, {pose: arm ? 'torch' : 'stand', x, y, z, h: h * .98, ry, color, m, bones: arm ? b => { b.armR.rotation.set(-.15, 0, 2.75); b.foreR.rotation.set(0, 0, .15); } : undefined});
  }
  if (staff) { const c = Math.cos(ry), s = Math.sin(ry), dx = h * .2, dz = h * .16; B.beam('paint', '#d5a437', [x + dx * c + dz * s, y, z - dx * s + dz * c], [x + dx * c + dz * s, y + h * .95, z - dx * s + dz * c], h * .013); B.ball('paint', '#d5a437', h * .035, x + dx * c + dz * s, y + h * .97, z - dx * s + dz * c); }
}

/* ---------- architecture ---------- */
/* a fluted shaft with a little swelling, a base and a capital. order: doric, ionic, corinth, plain */
export function column(B, x, y, z, h, r, {c = '#eee8da', order = 'doric', flutes = 20, m = 'soft', broken = false} = {}) {
  const base = order === 'doric' ? 0 : r * .7, cap = order === 'corinth' ? r * 2.1 : order === 'ionic' ? r * 1.1 : r * .95, sh = h - base - (broken ? 0 : cap);
  const g = new THREE.CylinderGeometry(1, 1, sh, flutes * 3, 6, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), t = Y / sh + .5;
    let R = r * (1 - .2 * t + .045 * Math.sin(t * Math.PI)); if (order !== 'plain') R *= 1 - .085 * Math.pow(Math.abs(Math.sin(a * flutes / 2)), .6);
    let yy = Y; if (broken && t > .99) yy += Math.sin(a * 3 + x) * r * .5 + Math.sin(a * 7 + z) * r * .2;
    p.setXYZ(i, Math.cos(a) * R, yy, Math.sin(a) * R);
  }
  g.computeVertexNormals(); B.add(g, m, c, x, y + base + sh / 2, z, 0, 0, 0, .03);
  if (base) { B.cyl(m, c, r * 1.22, r * 1.38, base * .4, x, y, z, 24); B.cyl(m, c, r * 1.02, r * 1.2, base * .3, x, y + base * .4, z, 24); B.cyl(m, c, r * 1.1, r * 1.04, base * .3, x, y + base * .7, z, 24); }
  if (broken) { B.cyl(m, c, r * .8, r * .8, .06, x, y + base + sh - .1, z, 16); return; }
  const top = y + h - cap;
  if (order === 'doric' || order === 'plain') { B.cyl(m, c, r * 1.3, r * .8, cap * .55, x, top, z, 24); B.box(m, c, r * 2.7, cap * .45, r * 2.7, x, top + cap * .55, z); }
  else if (order === 'ionic') {
    B.cyl(m, c, r * 1.05, r * .84, cap * .4, x, top, z, 24); B.box(m, c, r * 2.6, cap * .28, r * 1.9, x, top + cap * .48, z); B.box(m, c, r * 2.8, cap * .24, r * 2.8, x, top + cap * .76, z);
    for (const k of [-1, 1]) for (const [R, t] of [[r * .52, r * 1.9], [r * .3, r * 2.0]]) B.cyl(m, c, R, R, t, x + k * r * 1.12, top + cap * .42 - t / 2, z, 16, 0, Math.PI / 2);
  } else {
    B.lathe(m, c, [[r * .82, 0], [r * .9, cap * .2], [r * .86, cap * .45], [r * 1.05, cap * .7], [r * 1.35, cap * .86]], x, top, z, 24);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + ring * .31; const g2 = new THREE.SphereGeometry(r * .3, 8, 6); g2.scale(.6, 1.9 - ring * .3, .35); g2.rotateY(-a + Math.PI / 2); B.add(g2, m, c, x + Math.cos(a) * r * (.92 + ring * .1), top + cap * (.22 + ring * .28), z + Math.sin(a) * r * (.92 + ring * .1)); }
    B.box(m, c, r * 2.8, cap * .14, r * 2.8, x, top + cap * .86, z);
  }
}
/* one bay of wall with a true arched opening; width along x, faces +z/-z */
export function archBay(B, m, color, w, h, d, ow, oh, x, y, z, ry = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-ow / 2, 0); const spring = Math.max(.01, oh - ow / 2);
  s.lineTo(-ow / 2, spring); s.absarc(0, spring, ow / 2, Math.PI, 0, true); s.lineTo(ow / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 6}); g.translate(0, 0, -d / 2);
  B.add(g, m, color, x, y, z, ry);
}
/* a solid arched shape (a blind window, a door recess, a pointed niche) */
export function archPanel(B, m, color, w, h, x, y, z, ry = 0, {pointed = false, d = .25} = {}) {
  const s = new THREE.Shape(), sp = pointed ? h - w * .62 : h - w / 2;
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, sp);
  if (pointed) { s.quadraticCurveTo(w / 2, h - w * .15, 0, h); s.quadraticCurveTo(-w / 2, h - w * .15, -w / 2, sp); }
  else s.absarc(0, sp, w / 2, 0, Math.PI, false);
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 9}); g.translate(0, 0, -d / 2);
  B.add(g, m, color, x, y, z, ry);
}
/* a rough hand-worked stone: a box with irregular faces */
export function stone(B, m, color, w, h, d, x, y, z, ry = 0, {rough = .06, taper = .1, seed = x * 7 + z * 13} = {}) {
  const g = new THREE.BoxGeometry(w, h, d, 6, 10, 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = Math.sin(X * 3.1 + Y * 1.7 + seed) * .5 + Math.sin(Y * 4.3 + Z * 5.1 + seed * 2) * .3 + Math.sin(X * 9 + Z * 8 + Y * 11 + seed) * .2;
    const t = Y / h + .5, k = 1 - taper * t, corner = 1 - rough * Math.pow(Math.abs(X / w * 2), 4) * Math.pow(Math.abs(Y / h * 2), 4);
    p.setXYZ(i, X * k * corner * (1 + n * rough), Y + (t > .97 ? n * rough * h * .35 : 0), Z * k * corner * (1 + n * rough * 1.4));
  }
  g.computeVertexNormals(); return B.add(g, m, color, x, y + h / 2, z, ry, 0, 0, .06);
}
/* a straight flight of steps climbing from (x0,y0,z0) to (x1,y1,z1), solid underneath to `base` */
export function flight(B, m, color, from, to, width, rise = .32, base) {
  const [x0, y0, z0] = from, [x1, y1, z1] = to, n = Math.max(2, Math.ceil(Math.abs(y1 - y0) / rise)), dx = (x1 - x0) / n, dz = (z1 - z0) / n, run = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), lo = base ?? Math.min(y0, y1);
  for (let i = 0; i < n; i++) { const top = y0 + (y1 - y0) * (i + 1) / n; B.box(m, color, width, Math.max(.05, top - lo), run + .06, x0 + dx * (i + .5), lo, z0 + dz * (i + .5), ry); }
}
/* a railing along points */
export function rail(B, pts, {h = 1.1, color = '#8a8f96', m = 'metal', gap = 2, r = .05} = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(len / gap));
    for (let k = 0; k <= n; k++) { const t = k / n; B.cyl(m, color, r * .8, r * .8, h, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 6); }
    for (const yy of [h, h * .55]) B.beam(m, color, [a[0], a[1] + yy, a[2]], [b[0], b[1] + yy, b[2]], r);
  }
}
export {mat};
