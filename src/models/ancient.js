/* The seven ancient wonders. Lost ones are imagined from written descriptions. */
import * as THREE from 'three';
import {TAU, rock, figure, prism, sculpt, column, archBay, archPanel, flight, rail} from './util.js';
import {water} from '../kit.js';

const LIME = '#e6c995', CASING = '#f2ead6', MARBLE = '#eee8da';
export function pyramid(B, x, z, base, h, color = LIME, courses = 46, cap = true) {
  const ch = h / courses;
  for (let i = 0; i < courses; i++) {
    const a = base * (1 - i / courses), b = base * (1 - (i + 1) / courses);
    B.taper('ashlar', color, a - 1.2, ch, a - 1.2, b + .2, b + .2, x, i * ch, z);
    /* individual blocks along each face, so the courses read as stone */
    const n = Math.max(1, Math.round(a / 4.6)), w = a / n;
    for (let k = 0; k < n; k++) {
      const u = -a / 2 + (k + .5) * w, d = 1.4, j = B.r.range(-.18, .18);
      for (const s of [-1, 1]) {
        B.box('ashlar', color, w - .12, ch * .97, d, x + u, i * ch, z + s * (a / 2 - d / 2 + j));
        B.box('ashlar', color, d, ch * .97, w - .12, x + s * (a / 2 - d / 2 + j), i * ch, z + u);
      }
    }
  }
  if (cap) B.taper('ashlar', CASING, base * .1, h * .1, base * .1, .3, .3, x, h * .9, z);
}
const gable = (B, w, d, h, y, z = 0, color = '#c2603c') => { B.gable('tile', color, d, w, h, 0, y, z, Math.PI / 2, 1, .6); B.gableEnds('paint', '#e3d8c0', d, w, h, 0, y, z, Math.PI / 2); };
/* steps all round a rectangular platform of height h */
function steps(B, m, color, w, d, h, x, y, z, n) { const r = h / n; for (let i = 0; i < n; i++) B.box(m, color, w + (n - 1 - i) * 1.1, r, d + (n - 1 - i) * 1.1, x, y + i * r, z); }

export default {
  giza(B) {
    pyramid(B, 0, 0, 230, 146.6, LIME, 60, false);
    B.taper('marble', CASING, 41, 27, 41, .4, .4, 0, 121.5, 0);
    if (B.bare) return;
    /* the entrance on the north face */
    B.box('plain', '#1c130a', 2.4, 3, 2, 3, 17, -102.4); for (const s of [-1, 1]) B.box('ashlar', '#d8bc8a', 4.6, .9, 1.4, 3 + s * 1.6, 20.4, -102.8, 0, 0, s * .6);
    pyramid(B, -275, 255, 215, 136, '#dcbc86', 50); pyramid(B, -500, 470, 103, 65, '#d5b07c', 30);
    for (const k of [-1, 0, 1]) pyramid(B, 165, 20 + k * 58, 46, 29, '#d8b680', 14, false);
    /* the Sphinx, facing east: lion body, forepaws, and a king's head in the striped headcloth */
    const sx = 330, sz = 250, S = '#cfa870';
    B.box('sandstone', S, 62, 3, 24, sx - 6, 0, sz);
    const body = (r, x, y, z, a, b, c) => { const g = new THREE.SphereGeometry(r, 28, 18); g.scale(a, b, c); B.add(g, 'sandstone', S, x, y, z); };
    body(10, sx - 14, 8, sz, 2.2, .72, .72); body(9, sx - 32, 9, sz, 1.05, 1, .85); body(8, sx + 4, 10, sz, 1, 1.05, .88);
    for (const k of [-1, 1]) {
      B.cyl('sandstone', S, 1.9, 2.1, 24, sx + 8 - 0, 3 + 1.8, sz + k * 5, 16, 0, 0, -Math.PI / 2);
      B.box('sandstone', S, 20, 3.4, 3.8, sx + 18, 3, sz + k * 5); for (let t = 0; t < 3; t++) body(.9, sx + 28.4, 4.2, sz + k * 5 + (t - 1) * 1.25, 1.2, 1, .7);
      body(6, sx - 30, 6, sz + k * 5.6, 1.3, .9, .55);
    }
    B.taper('sandstone', S, 9, 9, 10, 6.5, 7.5, sx + 9, 11, sz);
    sculpt(B, {wear: 'tunic', top: S, skin: S, hair: S, hat: 'nemes', hatColor: S, female: false}, {x: sx + 10, y: -19.6, z: sz, h: 46, ry: Math.PI / 2, color: S, m: 'sandstone'});
    B.box('sandstone', '#b8905a', 5, 7, 4, sx + 20, 3, sz);
  },
  gardens(B, group) {
    B.box('brick', '#b98a62', 92, 2, 92, 0, 0, 0);
    for (let i = 0; i < 5; i++) {
      const w = 80 - i * 13, y = 2 + i * 4.6, BR = i % 2 ? '#c49668' : '#b88a5e';
      B.box('brick', BR, w - 4, 4.6, w - 4, 0, y, 0);
      /* arched galleries round each terrace */
      const n = Math.round(w / 6.5), bw = w / n;
      for (let k = 0; k < n; k++) { const t = -w / 2 + (k + .5) * bw; for (const s of [-1, 1]) { if (s > 0 && Math.abs(t) < 5) continue; archBay(B, 'brick', BR, bw, 4.6, 1.4, bw * .55, 3.5, t, y, s * (w / 2 - .7)); archBay(B, 'brick', BR, bw, 4.6, 1.4, bw * .55, 3.5, s * (w / 2 - .7), y, t, Math.PI / 2); } }
      B.box('soft', '#d9b98a', w + .5, .35, w + .5, 0, y + 4.45, 0);
      B.box('grass', '#7fa449', w - 1, .2, w - 1, 0, y + 4.62, 0);
      for (let n2 = 0; n2 < (w * w - (w - 13) * (w - 13)) / 16; n2++) { const e = n2 % 4, t = B.r.range(-w / 2 + 2, w / 2 - 2), off = w / 2 - B.r.range(1.5, 5), x = e < 2 ? t : (e === 2 ? off : -off), z = e < 2 ? (e ? off : -off) : t; if (Math.abs(x) < 5.5 && z > 0) continue; if (n2 % 9 === 0) B.palm(x, z, B.r.range(3.5, 6), .6, y + 4.8); else if (n2 % 13 === 0) B.cypress(x, z, B.r.range(3, 4.4), y + 4.8); else { B.ball('soft', B.r.pick(['#4f8a34', '#6fa03e', '#3f7430', '#8fae48']), B.r.range(.6, 1.4), x, y + 5.1, z, 1, .85, 1, 1); if (n2 % 3 === 0) for (let f = 0; f < 6; f++) B.ball('paint', B.r.pick(['#e85a6a', '#f2c53a', '#f6f0e4', '#a86ac8']), .14, x + B.r.range(-1.2, 1.2), y + 5.1 + B.r.range(0, .9), z + B.r.range(-1.2, 1.2), 1, 1, 1, 0); } }
      /* vines spilling over the edge */
      for (let v = 0; v < w * .9; v++) { const s = v % 2 ? 1 : -1, t = B.r.range(-w / 2, w / 2), len = B.r.range(1, 3.6), side = v % 4 < 2; const x = side ? t : s * (w / 2 + .25), z = side ? s * (w / 2 + .25) : t; if (side && s > 0 && Math.abs(t) < 6) continue; for (let l = 0; l < len; l += .35) B.ball('soft', B.r.pick(['#4f8a34', '#6fa03e', '#3f7430']), .28 - l * .04, x + B.r.range(-.15, .15), y + 4.6 - l, z + B.r.range(-.15, .15), 1, 1, 1, 0); }
    }
    for (const [x, z] of [[-4, -4], [4, 4], [-4, 4], [4, -4]]) B.palm(x, z, 7, .8, 25);
    /* the grand stair up the front */
    for (let i = 0; i < 6; i++) { const w = 80 - i * 13, y0 = i ? 2 + (i - 1) * 4.6 + 4.8 : 0, y1 = 2 + Math.min(i, 4) * 4.6 + 4.8; if (i === 0) flight(B, 'brick', '#d0a578', [0, 0, 52], [0, 2, 46], 9, .3); if (i < 5) flight(B, 'brick', '#d0a578', [0, i ? y0 : 2, w / 2 + 6.4], [0, y1, w / 2 - .2], 7, .3, i ? y0 - .4 : 0); }
    if (B.bare) return;
    group.add(water(150, 26, 0, .6, -64, '#3f8a92'));
    B.cyl('wood', '#7d5a36', 5, 5, 1.6, 42, 8, -44, 16, 0, Math.PI / 2); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; B.pot('#b5653a', 42 + Math.cos(a) * 5.2, 13 + Math.sin(a) * 5.2 - .3, -44, 3); }
    for (const [x, y, z] of [[20, 2, -34], [-18, 6.6, -29]]) { B.box('plain', '#bfe0ea', 2.4, 4.6, .2, x, y, z - 6); }
  },
  zeus(B) {
    const L = '#d9cfb8', S = '#cfc4aa';
    steps(B, 'ashlar', S, 29, 66, 1.8, 0, 0, 0, 6);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) column(B, -12.6 + i * 5.04, 1.8, s * 31, 10.4, 1.12, {c: L});
    for (let j = 1; j < 12; j++) for (const s of [-1, 1]) column(B, s * 12.6, 1.8, -31 + j * 62 / 12, 10.4, 1.12, {c: L});
    /* entablature with triglyphs */
    for (const s of [-1, 1]) { B.box('soft', L, 27.6, 1.3, 2.4, 0, 12.2, s * 31); B.box('soft', L, 2.4, 1.3, 64.4, s * 12.6, 12.2, 0); for (let k = -13; k <= 13.1; k += 2.6) B.box('paint', '#3a5a7a', 1, 1.2, .25, k, 13.5, s * 32.1); for (let k = -31; k <= 31; k += 2.6) B.box('paint', '#3a5a7a', .25, 1.2, 1, s * 13.7, 13.5, k); B.box('soft', '#e4dcc6', 27.8, 1.2, 2.2, 0, 13.5, s * 31); B.box('soft', '#e4dcc6', 2.2, 1.2, 64.2, s * 12.6, 13.5, 0); B.box('soft', L, 29, .5, 3, 0, 14.7, s * 31); B.box('soft', L, 3, .5, 65, s * 12.9, 14.7, 0); }
    /* the inner room, with its great door facing the front */
    for (const s of [-1, 1]) { B.box('ashlar', '#d2c6aa', 1.2, 12, 44, s * 7.6, 1.8, -3); B.box('ashlar', '#d2c6aa', 5.2, 12, 1.2, s * 5, 1.8, 19); }
    B.box('ashlar', '#d2c6aa', 16.4, 12, 1.2, 0, 1.8, -25); B.box('ashlar', '#d2c6aa', 4.8, 3, 1.2, 0, 10.8, 19);
    for (let j = 0; j < 7; j++) for (const s of [-1, 1]) { column(B, s * 4.9, 1.8, -20 + j * 6, 5.4, .45, {c: '#e4dcc6'}); column(B, s * 4.9, 7.5, -20 + j * 6, 4.6, .34, {c: '#e4dcc6'}); B.box('soft', L, 1, .35, 6.2, s * 4.9, 7.2, -20 + j * 6); }
    /* the gold and ivory god on his cedar throne, about 12.4 m */
    const IV = '#f0e4c8', GOLD = '#d5a437';
    B.box('marble', '#2a2a30', 8.4, 1.4, 7.4, 0, 1.8, -19);
    B.box('wood', '#6a3a1c', 5.6, 4.2, 4.2, 0, 3.2, -20.2); for (const x of [-2.6, 2.6]) for (const z of [-22.1, -18.3]) { B.cyl('paint', GOLD, .28, .36, 4.2, x, 3.2, z, 12); B.ball('paint', GOLD, .42, x, 7.5, z); }
    B.box('wood', '#7a4a24', 5.6, 7.8, .5, 0, 7.4, -22.2); B.box('paint', GOLD, 5.9, .5, .7, 0, 15.2, -22.2);
    sculpt(B, {wear: 'loin', top: IV, skin: IV, bottom: GOLD, trim: GOLD, drape: GOLD, beard: '#c9962e', longBeard: true, hair: '#c9962e', hairStyle: 'long', hat: 'wreath'}, {pose: 'sit', x: 0, y: 4.1, z: -19.6, h: 12.6, m: 'soft', bones: b => { b.armR.rotation.set(-.55, 0, .12); b.foreR.rotation.set(-1.05, 0, 0); b.armL.rotation.set(-.35, 0, -.7); b.foreL.rotation.set(-1.5, 0, 0); }});
    B.box('paint', GOLD, 3.6, .7, 3.2, 0, 3.2, -16.4);
    /* the winged Victory in his right hand, the sceptre and eagle in his left */
    sculpt(B, {wear: 'gown', top: GOLD, skin: IV, hair: GOLD, female: true}, {x: 1.9, y: 9.2, z: -16.6, h: 2, color: GOLD}); for (const k of [-1, 1]) B.tri('paint', GOLD, [[1.9, 10.4, -16.7], [1.9 + k * 1.2, 11.6, -16.9], [1.9 + k * .2, 9.9, -16.8]]);
    B.cyl('paint', GOLD, .12, .12, 12, -3, 3.2, -17.6, 10); B.ball('paint', GOLD, .34, -3, 15.4, -17.6, 1, 1.2, 1.4); for (const k of [-1, 1]) B.tri('paint', GOLD, [[-3, 15.5, -17.6], [-3 + k * .9, 16, -17.8], [-3 + k * .2, 15.2, -17.7]]);
    B.box('plain', '#2f5f6a', 6.4, .06, 6, 0, 1.82, -11.5); for (const s of [-1, 1]) { B.box('marble', '#2a2a30', 6.8, .25, .3, 0, 1.8, -11.5 + s * 3.1); B.box('marble', '#2a2a30', .3, .25, 6, s * 3.25, 1.8, -11.5); }
    if (B.walk) { gable(B, 27, 63, 4.4, 15.2); B.box('wood', '#6a4a2a', 24, .4, 62, 0, 14.9, 0); }
    else { for (let k = -30; k <= 30; k += 5) B.box('wood', '#8a6238', 26, .3, .4, 0, 14.9, k < -6 ? k : 100); }
  },
  artemis(B, group) {
    steps(B, 'marble', '#ded6c2', 134, 68, 2.4, 0, 0, 0, 8);
    const ring = (w, d, nx, nz, r) => { for (let i = 0; i < nx; i++) for (const s of [-1, 1]) column(B, -w / 2 + i * w / (nx - 1), 2.4, s * d / 2, 18, r, {order: 'ionic', flutes: 24}); for (let j = 1; j < nz - 1; j++) for (const s of [-1, 1]) column(B, s * w / 2, 2.4, -d / 2 + j * d / (nz - 1), 18, r, {order: 'ionic', flutes: 24}); };
    ring(126, 60, 21, 9, 1.1); ring(112, 46, 19, 7, 1);
    for (let j = 0; j < 4; j++) for (const x of [42, 49]) column(B, x, 2.4, -10.5 + j * 7, 18, 1, {order: 'ionic'});
    /* the cella: walls with a tall doorway facing east (+x) */
    for (const s of [-1, 1]) { B.box('marble', MARBLE, 82, 18, 1.4, -10, 2.4, s * 13); B.box('marble', MARBLE, 1.4, 18, 8.5, 31, 2.4, s * 8.8); }
    B.box('marble', MARBLE, 1.4, 18, 27.4, -51, 2.4, 0); B.box('marble', MARBLE, 1.4, 6, 9.4, 31, 14.4, 0);
    for (let j = 0; j < 9; j++) for (const s of [-1, 1]) column(B, -44 + j * 8, 2.4, s * 8, 12, .6, {order: 'ionic'});
    /* the statue of Ephesian Artemis */
    const G = '#d5a437';
    B.box('marble', '#c9bfa8', 6, 2, 5, -40, 2.4, 0);
    sculpt(B, {wear: 'gown', top: G, trim: '#8a6a2a', skin: '#3a2a1c', hair: G, female: true, hat: 'crown', collar: G, sleeves: 'none'}, {x: -40, y: 4.4, z: 0, h: 9, ry: Math.PI / 2, bones: b => { b.foreL.rotation.set(-1.35, 0, -.2); b.foreR.rotation.set(-1.35, 0, .2); }});
    for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) B.ball('paint', '#c9a05a', .26, -39.2, 10 - j * .48, i * .34, 1, 1.35, 1);
    B.box('soft', MARBLE, 130, 2.2, 3.4, 0, 20.4, -30); B.box('soft', MARBLE, 130, 2.2, 3.4, 0, 20.4, 30); for (const s of [-1, 1]) B.box('soft', MARBLE, 3.4, 2.2, 64, s * 63.2, 20.4, 0);
    for (const s of [-1, 1]) { B.box('paint', '#35607f', 130.4, .9, 3.6, 0, 21.5, s * 30); B.box('paint', '#a5452f', 130.6, .5, 3.8, 0, 22.4, s * 30); for (let k = -62; k <= 62; k += 3) B.box('paint', '#d9b44a', .9, .7, .2, k, 21.6, s * 31.85); }
    if (B.bare) return;
    if (B.walk) { B.box('wood', '#8a6238', 128, .5, 62, 0, 22.9, 0); B.gable('tile', '#c2603c', 130, 64, 8, 0, 23.3, 0, 0, 1.6, .7); B.gableEnds('paint', '#e3d8c0', 130, 66, 8, 0, 23.3, 0); }
    else { B.gable('tile', '#c2603c', 130, 64, 8, 0, 22.9, 0, 0, 1.6, .7); B.gableEnds('paint', '#e3d8c0', 130, 66, 8, 0, 22.9, 0); }
  },
  mausoleum(B) {
    steps(B, 'ashlar', '#d8cfb8', 42, 36, 3, 0, 0, 0, 10);
    B.box('marble', MARBLE, 36, 15, 30, 0, 3, 0);
    for (const [y, c] of [[8, '#a5452f'], [15, '#35607f']]) { B.box('paint', c, 36.3, 1.6, 30.3, 0, y, 0); if (y === 8) for (let k = -16; k <= 16; k += 4) for (const s of [-1, 1]) sculpt(B, {wear: 'tunic', top: '#f0e8d4', skin: '#f0e8d4', hair: '#f0e8d4'}, {pose: ['stand', 'wave', 'point', 'cheer'][Math.abs(k * 10 | 0) % 4], x: k, y: y + .05, z: s * 15.15, h: 1.55, ry: s > 0 ? 0 : Math.PI, color: '#f0e8d4'}); }
    for (let k = -16; k <= 16; k += 4) for (const s of [-1, 1]) { figure(B, '#e6ddc8', k, 18, s * 15.6, 2.6, {ry: s > 0 ? 0 : Math.PI, spec: {wear: 'robe', top: '#e6ddc8', skin: '#e6ddc8', hair: '#e6ddc8'}}); if (Math.abs(k) < 13) figure(B, '#e6ddc8', s * 18.6, 18, k, 2.6, {ry: s * Math.PI / 2, spec: {wear: 'gown', female: true, top: '#e6ddc8', skin: '#e6ddc8', hair: '#e6ddc8'}}); }
    B.box('soft', MARBLE, 34, .8, 28, 0, 18, 0);
    for (let i = 0; i < 11; i++) for (const s of [-1, 1]) column(B, -14.5 + i * 2.9, 18.8, s * 11.5, 11, .65, {order: 'ionic'});
    for (let j = 1; j < 8; j++) for (const s of [-1, 1]) column(B, s * 14.5, 18.8, -11.5 + j * 2.875, 11, .65, {order: 'ionic'});
    B.box('ashlar', '#ddd5bf', 20, 11, 15, 0, 18.8, 0); B.box('soft', MARBLE, 32, 2, 26, 0, 29.8, 0);
    for (let i = 0; i < 24; i++) { const t = i / 24; B.box('marble', i % 2 ? MARBLE : '#e2dac4', 32 - t * 25, .42, 26 - t * 21, 0, 31.8 + i * .42, 0); }
    /* the four-horse chariot with the king and queen */
    B.box('soft', '#d9cfb8', 7, 1.4, 4.4, 0, 41.9, 0); for (const k of [-1.6, -.55, .55, 1.6]) B.beast('donkey', 1.4, k, 0, 43.3);
    sculpt(B, {wear: 'robe', top: '#e6ddc8', skin: '#e6ddc8', hair: '#e6ddc8', beard: '#e6ddc8'}, {x: -1.4, y: 43.4, z: -.5, h: 3.4, ry: Math.PI / 2, color: '#e6ddc8'}); sculpt(B, {wear: 'gown', female: true, top: '#e6ddc8', skin: '#e6ddc8', hair: '#e6ddc8'}, {x: -1.4, y: 43.4, z: .6, h: 3.2, ry: Math.PI / 2, color: '#e6ddc8'});
    B.box('plain', '#2a1a10', 4, 6, .4, 0, 3, 15.1); for (const x of [-5, 5]) { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(1, .8, 1.7); B.add(g, 'soft', '#d9cfb8', x, 3.8, 17); B.ball('soft', '#d9cfb8', .75, x, 4.7, 18.4); }
  },
  colossus(B, group) {
    steps(B, 'ashlar', '#cfc4aa', 14, 14, 2, 0, 0, 0, 7); B.box('marble', '#ded6c2', 9, 5, 9, 0, 2, 0); B.box('soft', '#cfc4aa', 9.8, .6, 9.8, 0, 6.6, 0);
    const BZ = '#b0763a';
    sculpt(B, {wear: 'loin', top: BZ, skin: BZ, bottom: BZ, trim: BZ, hair: BZ, cloak: BZ}, {x: 0, y: 7.2, z: 0, h: 30, color: BZ, m: 'metal', bones: b => { b.armR.rotation.set(-.2, 0, 2.7); b.foreR.rotation.set(0, 0, .25); }});
    B.cyl('paint', '#d9a83a', .5, .9, 1.6, -6.4, 37.6, .4, 16); for (let i = 0; i < 5; i++) B.cone('paint', ['#ffb020', '#ff8a10', '#ffd040'][i % 3], .7 - i * .08, 2.4 - i * .2, -6.4 + Math.sin(i * 2.2) * .35, 39, .4 + Math.cos(i * 2.2) * .35, 8);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.05 + i / 8 * .9); B.beam('paint', '#e2b84a', [Math.cos(a) * 2.1, 35.1 + Math.sin(a) * 2.2, .2], [Math.cos(a) * 4.8, 35.1 + Math.sin(a) * 4.7, .2], .2); }
    if (B.bare) return;
    group.add(water(160, 60, 0, .1, 46, '#2f7f96'));
    for (const s of [-1, 1]) { B.box('ashlar', '#c6ba9e', 50, 1.6, 8, s * 36, 0, 12); for (let k = 0; k < 8; k++) B.cyl('wood', '#5a4426', .28, .28, 1.2, s * (14 + k * 6.4), 1.2, 15.6, 8); }
    B.boat(12, -.2, 34, .2, 16, '#9a6f40', '#f0e6cc'); B.boat(-26, -.2, 50, -.3, 12, '#9a6f40', '#f0e6cc');
  },
  pharos(B, group) {
    if (!B.bare) { group.add(water(330, 330, 0, .15, 0, '#2f7f96')); rock(B, '#c4b08a', 26, 0, -8, 0, 1.6, .5, 1.4); }
    B.box('ashlar', '#d8cfb4', 46, 8, 46, 0, 0, 0);
    for (let i = 0; i < 23; i++) for (const s of [-1, 1]) { B.box('ashlar', '#e4dcc4', 1.1, 1.3, 1.1, -22 + i * 2, 8, s * 22.4); B.box('ashlar', '#e4dcc4', 1.1, 1.3, 1.1, s * 22.4, 8, -22 + i * 2); }
    B.taper('marble', CASING, 30, 56, 30, 23, 23, 0, 8, 0);
    for (let y = 16; y < 58; y += 8) for (const s of [-1, 1]) for (const k of [-5, 0, 5]) { const h = 15 - (y - 8) / 56 * 3.5; archPanel(B, 'plain', '#33261a', 1.6, 3, k, y, s * h, 0); archPanel(B, 'plain', '#33261a', 1.6, 3, s * h, y, k, Math.PI / 2); }
    archPanel(B, 'plain', '#2a1c10', 4, 6, 0, 8, 15, 0);
    B.box('soft', MARBLE, 26, 2, 26, 0, 64, 0); for (const [x, z] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) sculpt(B, {wear: 'loin', top: '#b98a4a', skin: '#b98a4a', hair: '#b98a4a'}, {pose: 'wave', x, y: 66, z, h: 7, ry: Math.atan2(x, z), color: '#b98a4a', m: 'metal'});
    prism(B, 'marble', CASING, [8.4], 8, 27, 0, 66, 0, Math.PI / 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; archPanel(B, 'plain', '#33261a', 1.6, 3.4, Math.cos(a) * 7.7, 80, Math.sin(a) * 7.7, -a + Math.PI / 2); }
    B.cyl('soft', MARBLE, 9, 9, 1.4, 0, 93, 0, 8);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; column(B, Math.cos(a) * 4.6, 94.4, Math.sin(a) * 4.6, 9, .7, {order: 'ionic'}); }
    B.cone('paint', '#ff9a2a', 2.8, 6, 0, 94.4, 0, 16); B.cyl('soft', MARBLE, 6, 6, 1.2, 0, 103.4, 0, 24); B.cone('tile', '#c2603c', 6, 4, 0, 104.6, 0, 24);
    sculpt(B, {wear: 'loin', top: '#b98a4a', skin: '#b98a4a', hair: '#b98a4a', beard: '#b98a4a'}, {x: 0, y: 108, z: 0, h: 7, color: '#b98a4a', m: 'metal'});
    if (B.bare) return;
    B.box('ashlar', '#c6ba9e', 14, 3, 100, 0, 0, 74);
    flight(B, 'ashlar', '#d8cfb4', [0, 3, 42], [0, 8, 23], 8, .3, 0);
    for (const s of [-1, 1]) rail(B, [[s * 4, 3, 42], [s * 4, 8, 23]], {color: '#c9bfa8', m: 'ashlar', h: 1, r: .14, gap: 3});
    B.boat(52, -.3, 40, .9, 24, '#8a5f36', '#f0e6cc'); B.boat(-70, -.3, -30, 2.4, 18, '#8a5f36', '#f0e6cc');
  },
};
