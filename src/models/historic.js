import * as THREE from 'three';
import {TAU, rock, figure, sculpt, column, archBay, archPanel, stone, flight, rail} from './util.js';
import {water, hills} from '../kit.js';

const trees = (B, n, r0, r1, colors = ['#4c7234', '#5d8440', '#3b5f2c'], s = 1) => { for (let i = 0; i < n; i++) { const a = B.r() * TAU, d = B.r.range(r0, r1), h = B.r.range(5, 11) * s; B.cyl('wood', '#6d5238', .3 * s, .5 * s, h * .6, Math.cos(a) * d, 0, Math.sin(a) * d, 5); for (let k = 0; k < 3; k++) B.ball('soft', B.r.pick(colors), h * .28, Math.cos(a) * d + B.r.range(-1, 1) * h * .18, h * .72 + B.r.range(-.6, .9), Math.sin(a) * d + B.r.range(-1, 1) * h * .18, 1.1, .8, 1.1, 1); } };
/* inside faces of a shape, for domes seen from within */
const flip = g => { if (g.index) g = g.toNonIndexed(); for (const k of ['position', 'normal']) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) { const t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; } } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g; };
/* a ring of wall built from short straight pieces, leaving a doorway centred on +z */
function ringWall(B, m, c, r, h, t, y, cx, cz, door = 0, n = 56) {
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; if (door && z > 0 && Math.abs(x) < door / 2 + r * TAU / n / 2 - .1) continue; B.box(m, c, r * TAU / n + .15, h, t, cx + x, y, cz + z, a); }
}
/* a moai: heavy brow, long nose, pursed lips, long ears and hands on the belly */
function moai(B, x, y, z, h, S, hat) {
  const u = h / 10, part = (w, hh, d, px, py, pz, taper = 1, m = 'rock') => { const g = new THREE.BoxGeometry(w * u, hh * u, d * u, 8, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const ex = Math.pow(Math.abs(X / (w * u) * 2), 6), ez = Math.pow(Math.abs(Z / (d * u) * 2), 6), ey = Math.pow(Math.abs(Y / (hh * u) * 2), 8); const k = 1 - .16 * ex * ez - .05 * ey, t = Y / (hh * u) + .5, tp = 1 - (1 - taper) * t; p.setXYZ(i, X * k * tp * (1 - .13 * ez), Y, Z * k * tp * (1 - .13 * ex)); } g.computeVertexNormals(); B.add(g, m, S, x + px * u, y + (py + hh / 2) * u, z + pz * u, 0, 0, 0, .05); };
  part(3.5, 2.6, 2.3, 0, 0, 0, 1.08); part(3.7, 2.6, 2.5, 0, 2.4, 0, .82);
  part(2.7, 4.8, 2.3, 0, 4.9, .05, .86);                      /* head */
  part(2.75, .55, .8, 0, 8.3, 1.05, 1);                       /* brow ridge */
  part(.62, 2.5, .8, 0, 6.1, 1.35, .55);                      /* nose */
  part(.95, .34, .6, 0, 5.9, 1.3, 1);                         /* nostrils */
  part(1.35, .28, .5, 0, 5.45, 1.2, 1); part(1.15, .24, .45, 0, 5.16, 1.18, 1);  /* lips */
  part(1.6, .5, .5, 0, 4.55, 1.05, .9);                       /* chin */
  for (const k of [-1, 1]) { part(.42, 3, .8, k * 1.42, 5.6, .05, 1); part(.5, 2.8, .7, k * 1.9, 1.7, .3, .9); part(1.7, .34, .4, k * .9, 1.75, 1.2, 1);
    if (B.walk) { B.ball('paint', '#f4f0e6', .3 * u, x + k * .68 * u, y + 7.9 * u, z + 1.12 * u, 1.35, .75, .5, 1); B.ball('plain', '#6a2a18', .15 * u, x + k * .68 * u, y + 7.9 * u, z + 1.27 * u); }
    else B.box('plain', '#2e2a22', .75 * u, .45 * u, .2 * u, x + k * .68 * u, y + 7.65 * u, z + 1.12 * u); }
  if (hat) { B.cyl('rock', '#a5533c', 1.55 * u, 1.75 * u, 1.5 * u, x, y + 9.65 * u, z, 24); B.cyl('rock', '#a5533c', .7 * u, .9 * u, .5 * u, x, y + 11.15 * u, z, 16); }
}
function buddha(B, x, y, z, s, ry, c = '#8c877d') {
  const at = (lx, ly, lz) => [x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * s, y + ly * s, z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * s];
  B.ball('soft', c, .55 * s, ...at(0, .2, .05), 1.25, .38, .9); B.lathe('soft', c, [[.3 * s, 0], [.22 * s, .25 * s], [.34 * s, .62 * s], [.26 * s, .74 * s], [0, .8 * s]], ...at(0, .25, -.08), 9);
  for (const k of [-1, 1]) { B.beam('soft', c, at(k * .34, .86, -.08), at(k * .42, .48, .02), .09 * s); B.beam('soft', c, at(k * .42, .48, .02), at(k * .05, .34, .32), .075 * s); }
  B.ball('soft', c, .2 * s, ...at(0, 1.24, -.06), 1, 1.18, 1); B.ball('soft', c, .11 * s, ...at(0, 1.47, -.07)); for (const k of [-1, 1]) B.box('soft', c, .05 * s, .16 * s, .08 * s, ...at(k * .2, 1.14, -.06), ry);
}

export default {
  gobekli(B) {
    const S = '#d8c9a6', D = '#c2b08a';
    const pillar = (x, z, h, ry, arms) => {
      stone(B, 'sandstone', S, 1.05, h * .78, .42, x, 0, z, ry, {rough: .03, taper: .06}); stone(B, 'sandstone', '#e2d4b2', 2.1, h * .22, .52, x, h * .78, z, ry, {rough: .03, taper: 0});
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + c * lx + s * lz, ly, z - s * lx + c * lz];
      for (const k of [-1, 1]) {
        if (arms) { B.beam('soft', D, at(-.4, h * .66, k * .23), at(.12, h * .42, k * .23), .06); B.beam('soft', D, at(.12, h * .42, k * .23), at(.46, h * .36, k * .22), .05); for (let f = 0; f < 4; f++) B.beam('soft', D, at(.44, h * .38 - f * .06, k * .22), at(.58, h * .37 - f * .07, k * .22), .016); B.box('soft', D, 1.02, .18, .06, ...at(0, h * .28, k * .22), ry); }
        else { const yy = h * .45; B.ball('soft', D, .24, ...at(0, yy, k * .22), Math.abs(c) * 1.3 + .3, .6, Math.abs(s) * 1.3 + .3); B.ball('soft', D, .13, ...at(.3, yy + .14, k * .22)); for (const l of [-.2, -.08, .1, .22]) B.beam('soft', D, at(l, yy - .08, k * .22), at(l + .02, yy - .34, k * .22), .024); B.beam('soft', D, at(-.28, yy + .04, k * .22), at(-.42, yy + .3, k * .22), .03); }
      }
    };
    const circle = (cx, cz, R, n, ph) => {
      for (let i = 0; i < n; i++) { const a = i / n * TAU + ph; pillar(cx + Math.cos(a) * R, cz + Math.sin(a) * R, 3.6, -a, i % 3 === 0); }
      for (let i = 0; i < n * 9; i++) { const a = i / (n * 9) * TAU + ph; if (Math.sin(a) > .9) continue; for (let y = 0; y < 5; y++) stone(B, 'rock', ['#b8a680', '#c4b28c', '#a9976f', '#bcaa84'][(i + y) % 4], TAU * (R + .8) / (n * 9) + .08, .34, .9, cx + Math.cos(a) * (R + .9), y * .33, cz + Math.sin(a) * (R + .9), -a + Math.PI / 2, {rough: .14, taper: 0, seed: i * 9 + y}); }
      for (const k of [-1.7, 1.7]) pillar(cx + k, cz, 5.5, Math.PI / 2, true);
    };
    circle(0, 0, 9.5, 12, 0); circle(-23, -9, 7, 10, .3); circle(19, -15, 6, 9, .8);
    if (B.bare) return;
    for (let i = 0; i < 220; i++) rock(B, '#b8a27c', B.r.range(.15, .9), B.r.range(-55, 55), 0, B.r.range(15, 46) * (i % 2 ? 1 : -1), 1, .5, 1);
  },
  stonehenge(B) {
    const S = '#b3ab98', BL = '#7f8890';
    const up = (x, z, w, h, d, ry) => stone(B, 'rock', S, w, h, d, x, -.1, z, ry, {rough: .07, taper: .14});
    const lintel = (x, y, z, w, h, d, ry) => stone(B, 'rock', '#bdb5a2', w, h, d, x, y, z, ry, {rough: .05, taper: 0});
    const R = 16.5, all = B.walk;
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; if (!all && i > 17 && i % 3 !== 0) continue; up(Math.cos(a) * R, Math.sin(a) * R, 2.1, 4.2, 1.1, -a + Math.PI / 2); }
    for (let i = 0; i < (all ? 30 : 17); i++) { const a = (i + .5) / 30 * TAU; lintel(Math.cos(a) * R, 4.05, Math.sin(a) * R, 3.45, .8, 1, -a + Math.PI / 2); }
    [[0, -8.5, 7.3, 0], [-7.2, -4.2, 6.4, 1], [7.2, -4.2, 6.4, -1], [-7.6, 3.6, 6, 1.35], [7.6, 3.6, 6, -1.35]].forEach(([x, z, h, ry]) => { const c = Math.cos(ry), s = Math.sin(ry); for (const k of [-1.35, 1.35]) up(x + c * k, z - s * k, 2.2, h - 1, 1.3, ry); lintel(x, h - 1.15, z, 5.1, 1.05, 1.35, ry); });
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; if (i > 11 && i < 17) continue; stone(B, 'rock', BL, .9, B.r.range(1.2, 2.3), .6, Math.cos(a) * 12, -.1, Math.sin(a) * 12, -a + Math.PI / 2, {rough: .1, taper: .2}); }
    stone(B, 'rock', '#8f9684', 4.8, .5, 1.6, 0, 0, -3.4, 0, {rough: .06});
    stone(B, 'rock', S, 2.4, 4.7, 2, 26, -.1, 60, .5, {rough: .14, taper: .3});
    if (B.bare) return;
    for (let i = 0; i < 240; i++) { const a = i / 240 * TAU; if (Math.abs(a - 1.15) < .09) continue; B.ball('grass', '#8aa852', 1.5, Math.cos(a) * 52, -1, Math.sin(a) * 52, 1.2, 1, 1.2, 1); }
  },
  parthenon(B) {
    const M = '#eadfc4', W = B.walk;
    if (!B.bare) B.box('rock', '#c4ae88', 110, 6, 70, 0, -6, 0);
    for (let s = 0; s < 3; s++) B.box('marble', M, 74 - s * 2.2, .5, 35.4 - s * 2.2, 0, s * .5, 0);
    const y = 1.5, w = 67.5, d = 29, col = (x, z, h, r, broken) => column(B, x, y, z, h, r, {c: M, m: 'marble', broken});
    const ruin = (i, side) => !W && side > 0 && i > 5 && i < 12;
    for (let i = 0; i < 17; i++) for (const s of [-1, 1]) col(-w / 2 + i * w / 16, s * d / 2, ruin(i, s) ? 4 + (i % 3) * 2 : 10.4, .95, ruin(i, s));
    for (let j = 1; j < 7; j++) for (const s of [-1, 1]) col(s * w / 2, -d / 2 + j * d / 7, 10.4, .95);
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) col(s * 25, -8 + j * 3.2, 10, .8);
    if (W) { for (const s of [-1, 1]) { B.box('marble', '#e2d5b6', 42, 10, .9, 0, y, s * 8.6); B.box('marble', '#e2d5b6', .9, 10, 6.4, s * 21, y, s > 0 ? 5.4 : 5.4); B.box('marble', '#e2d5b6', .9, 10, 6.4, s * 21, y, -5.4); B.box('marble', '#e2d5b6', .9, 3, 4.4, s * 21, y + 7, 0); } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { column(B, -14 + i * 3.4, y, s * 4.6, 5.4, .42, {c: M}); column(B, -14 + i * 3.4, y + 5.4, s * 4.6, 4.4, .3, {c: M}); } }
    else { B.box('marble', '#e2d5b6', 16, 10, .9, -13, y, -8.6); B.box('marble', '#e2d5b6', 12, 5, .9, 1, y, -8.6); B.box('marble', '#e2d5b6', 14, 10, .9, 14, y, -8.6); B.box('marble', '#e2d5b6', 9, 3.4, .9, -14, y, 8.6); B.box('marble', '#e2d5b6', 10, 6, .9, 16, y, 8.6); }
    B.box('marble', M, w + 2.4, 1.3, 2.2, 0, y + 10.4, -d / 2); if (W) B.box('marble', M, w + 2.4, 1.3, 2.2, 0, y + 10.4, d / 2); else { B.box('marble', M, 24, 1.3, 2.2, -22.8, y + 10.4, d / 2); B.box('marble', M, 18, 1.3, 2.2, 25.8, y + 10.4, d / 2); }
    for (const s of [-1, 1]) B.box('marble', M, 2.2, 1.3, d + 2.4, s * w / 2, y + 10.4, 0);
    /* frieze: triglyphs and the carved panels between */
    const frieze = (x, z, ry, i) => { const c = Math.cos(ry), s = Math.sin(ry); if (i % 2) { for (const k of [-.45, 0, .45]) B.box('paint', '#4a6a8a', .3, 1.34, .3, x + c * k + s * .9, y + 11.7, z - s * k + c * .9, ry); B.box('marble', '#cbbb98', 1.7, 1.35, 1.7, x, y + 11.7, z, ry); } else { B.box('paint', '#8a3a2a', 1.9, 1.35, 1.6, x, y + 11.7, z, ry); if (!B.bare) { B.ball('marble', M, .34, x + s * .85, y + 12.3, z + c * .85, .9, 1.5, .5); B.ball('marble', M, .17, x + s * .9, y + 12.85, z + c * .9); B.beam('marble', M, [x + s * .9 - c * .1, y + 12.4, z + c * .9 + s * .1], [x + s * .9 - c * .7, y + 12.7, z + c * .9 + s * .7], .08); } } };
    for (let i = 0; i <= 32; i++) { const x = -w / 2 + i * w / 32; frieze(x, -d / 2, Math.PI, i); if (W) frieze(x, d / 2, 0, i); }
    for (const s of [-1, 1]) { for (let j = 1; j < 14; j++) frieze(s * w / 2, -d / 2 + j * d / 14, s * Math.PI / 2, j); B.box('marble', M, 2.8, .6, d + 3.4, s * w / 2, y + 13.05, 0); }
    B.box('marble', M, w + 3.4, .6, 2.8, 0, y + 13.05, -d / 2); if (W) B.box('marble', M, w + 3.4, .6, 2.8, 0, y + 13.05, d / 2);
    for (const s of [-1, 1]) { const x = s * w / 2; B.tri('marble', '#d8ccae', s > 0 ? [[x - .6, y + 13.6, 15.6], [x - .6, y + 13.6, -15.6], [x - .6, y + 17.8, 0]] : [[x + .6, y + 13.6, -15.6], [x + .6, y + 13.6, 15.6], [x + .6, y + 17.8, 0]]); for (const k of [-1, 1]) B.beam('marble', M, [x, y + 13.7, k * 15.8], [x, y + 18, 0], .42);
      if (!B.bare) for (let j = -4; j <= 4; j++) { const z = j * 2.9, hh = 3.5 * (1 - Math.abs(j) / 5.2); sculpt(B, {wear: j % 2 ? 'chiton' : 'loin', female: !!(j % 2), top: M, skin: M, hair: M, drape: M}, {pose: Math.abs(j) > 2 ? 'sitfloor' : j ? 'point' : 'stand', x: x + s * .2, y: y + 13.65, z, h: Math.abs(j) > 2 ? hh * 1.4 : hh, ry: s * Math.PI / 2, color: M, m: 'marble'}); } }
    if (W) {
      B.gable('tile', '#c2603c', d + 1.4, w + 1, 4.3, 0, y + 13.6, 0, Math.PI / 2, 1.2, .5);
      /* Athena Parthenos in gold and ivory, about 11.5 m */
      B.box('marble', '#c9bfa8', 5, 1.4, 7, -14, y, 0);
      sculpt(B, {wear: 'chiton', female: true, top: '#d5a437', skin: '#f0e4c8', hair: '#c9962e', drape: '#d5a437', hat: 'helmet', hatColor: '#d5a437', crest: '#8a2a22', collar: '#d5a437'}, {x: -14, y: y + 1.4, z: 0, h: 10.5, ry: Math.PI / 2, bones: b => { b.armR.rotation.set(-.6, 0, .2); b.foreR.rotation.set(-1, 0, 0); b.armL.rotation.set(-.15, 0, -.35); }});
      B.cyl('paint', '#d5a437', 2.3, 2.3, .3, -13.5, y + 3.6, -3, 28, 0, 0, Math.PI / 2); B.cyl('paint', '#d5a437', .1, .1, 11.6, -13, y + 1.4, -2.4, 8); B.cyl('plain', '#2f5f6a', 6.5, 6.5, .05, -5, y, 0, 32);
    }
    if (!B.bare) for (let i = 0; i < 40; i++) stone(B, 'marble', M, B.r.range(.8, 2.6), B.r.range(.5, 1.2), B.r.range(.8, 1.8), B.r.range(-40, 40), 0, B.r.range(21, 30), B.r() * 3);
  },
  moai(B, group) {
    if (!B.bare) B.box('grass', '#8a9a52', 110, .4, 50, 0, -.2, 20);
    B.box('rock', '#6d675c', 60, 2.4, 9, 0, 0, -2); for (let k = -29; k <= 29; k += 1.9) for (const s of [-1, 1]) stone(B, 'rock', ['#635d53', '#706a5e', '#59544b'][Math.abs(k * 3 | 0) % 3], 1.85, 2.3, .7, k, 0, -2 + s * 4.6, 0, {rough: .12, taper: .05, seed: k * 5 + s});
    for (let i = 0; i < 220; i++) rock(B, '#5d574e', B.r.range(.25, .6), B.r.range(-31, 31), B.r.range(0, .3), B.r.range(3.2, 5.6), 1, .7, 1);
    [5.6, 7.2, 6.3, 8.4, 6.8, 7.6, 5.9].forEach((h, i) => moai(B, -24 + i * 8, 2.4, -2.4, h, ['#8f8676', '#998f7d', '#857c6d'][i % 3], i === 1 || i === 3 || i === 5));
    if (B.bare) return;
    /* one left unfinished, half buried, and a plank ramp up to the platform */
    moai(B, -38, -2.6, 22, 6.5, '#877e6e');
    B.quad('rock', '#7a7468', [-8, .02, 9], [8, .02, 9], [8, 2.4, 2.4], [-8, 2.4, 2.4]);
    for (const [x, z] of [[-34, 14], [33, 18], [-40, 34], [40, 34]]) B.palm(x, z, 7, 1);
    group.add(water(600, 260, 0, -.6, -140, '#2f6f96'));
  },
  pantheon(B) {
    const BR = '#c08a66', C = '#b9b2a4', cz = -8, IN = 21.7;
    B.box('ashlar', '#b7ad9a', 80, .3, 110, 0, -.1, 14);
    ringWall(B, 'brick', BR, 26.6, 30, 2.2, 0, 0, cz, 7); B.add(new THREE.CylinderGeometry(27.7, 27.7, .9, 72, 1, true), 'soft', '#d9c8ac', 0, 13.4, cz); B.add(new THREE.CylinderGeometry(27.7, 27.7, .9, 72, 1, true), 'soft', '#d9c8ac', 0, 21.9, cz); B.add(new THREE.CylinderGeometry(28, 28, .9, 72, 1, true), 'soft', '#d9c8ac', 0, 30, cz);
    for (let i = 0; i < 6; i++) { const r = 27 - i * 1.3; B.add(new THREE.CylinderGeometry(r - .5, r, 1.25, 64, 1, true), 'concrete', C, 0, 31.1 + i * 1.25, cz); B.add(new THREE.RingGeometry(r - 2.3, r - .5, 64).rotateX(-Math.PI / 2), 'concrete', C, 0, 31.7 + i * 1.25, cz); }
    const g = new THREE.SphereGeometry(IN + .7, 64, 18, 0, TAU, .22, Math.PI / 2 - .22); g.scale(1, .95, 1); B.add(g, 'concrete', C, 0, 21.7, cz);
    B.add(new THREE.TorusGeometry(4.75, .35, 10, 48).rotateX(Math.PI / 2), 'metal', '#8a7a58', 0, 42.3, cz);
    /* inside: marble drum, niches, coffered dome and the round window */
    for (let i = 0; i < 64; i++) { const a = (i + .5) / 64 * TAU, x = Math.sin(a) * (IN + .7), z = Math.cos(a) * (IN + .7); if (z > 0 && Math.abs(x) < 4.5) { B.box('marble', '#d8cdb8', TAU * IN / 64 + .1, 9.7, 1, x, 12, cz + z, a); continue; } B.box('marble', Math.floor(i / 2) % 2 ? '#d8cdb8' : '#cbb8a0', TAU * IN / 64 + .1, 21.7, 1, x, 0, cz + z, a); }
    for (let k = 0; k < 8; k++) { if (k === 0) continue; const a = k / 8 * TAU, at = (r, da = 0) => [Math.sin(a + da) * r, Math.cos(a + da) * r + cz]; const [nx, nz] = at(IN + .1); archPanel(B, 'plain', '#4a3a2c', 7, 9.4, nx, 0, nz, a + Math.PI, {d: .2}); for (const da of [-.14, .14]) { const [px, pz] = at(IN - .5, da); column(B, px, 0, pz, 10.6, .55, {order: 'corinth', c: '#d8b08a', m: 'marble'}); } const [sx, sz] = at(IN - .7); B.box('marble', '#e8e0cc', 2, 1.2, 1.2, sx, 0, sz, a); if (!B.bare) sculpt(B, {wear: 'chiton', female: k % 2 === 0, top: '#efe8d8', skin: '#efe8d8', hair: '#efe8d8', drape: '#efe8d8'}, {pose: k % 3 ? 'stand' : 'wave', x: sx, y: 1.2, z: sz, h: 4.2, ry: a + Math.PI, color: '#efe8d8', m: 'marble'}); }
    for (const [r, y, c] of [[IN + .1, 12.2, '#efe6d2'], [IN + .1, 21.4, '#efe6d2']]) B.add(flip(new THREE.CylinderGeometry(r - .3, r - .3, .6, 72, 1, true)), 'marble', c, 0, y, cz);
    const dome = new THREE.SphereGeometry(IN, 72, 24, 0, TAU, .209, Math.PI / 2 - .209); B.add(flip(dome), 'concrete', '#d2c9b8', 0, 21.7, cz);
    for (let row = 0; row < 5; row++) { const th = Math.PI / 2 - .13 - row * .235, rr = Math.sin(th) * IN, yy = 21.7 + Math.cos(th) * IN, step = TAU * rr / 28; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; for (const [k, col, inset] of [[.8, '#b5ab98', .12], [.58, '#998f7e', .26], [.36, '#7d7466', .4]]) { const q = new THREE.PlaneGeometry(step * k, .235 * IN * k * .9); q.rotateX(-(th - Math.PI / 2)); q.rotateY(a + Math.PI); B.add(q, 'soft', col, Math.sin(a) * (rr - inset * .9 * Math.sin(th)), yy - inset * Math.cos(th), cz + Math.cos(a) * (rr - inset * .9 * Math.sin(th))); } } }
    /* patterned floor */
    B.add(new THREE.CircleGeometry(IN, 72).rotateX(-Math.PI / 2), 'marble', '#d6ccb8', 0, .26, cz);
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * 4.4, z = j * 4.4; if (Math.hypot(x, z) > IN - 3) continue; if ((i + j) % 2) B.add(new THREE.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2), 'marble', (i & 1) ? '#8a3a3a' : '#7a7a82', x, .28, cz + z); else B.box('marble', (i & 1) ? '#d8a850' : '#8a3a3a', 3, .02, 3, x, .26, cz + z); }
    /* the block between porch and drum, with the great bronze doors open */
    for (const s of [-1, 1]) B.box('brick', BR, 13.4, 26, 10.2, s * 10.3, 0, 20.1); B.box('brick', BR, 7.2, 14, 10.2, 0, 12, 20.1);
    for (const s of [-1, 1]) { B.box('marble', '#d8cdb8', .5, 11.6, 10.4, s * 3.6, 0, 20); B.box('metal', '#7a6238', .3, 11.2, 3.4, s * 3.2, 0, 26.6); }
    for (let i = 0; i < 4; i++) B.box('marble', '#d6ccb8', 36 - i, .32, 19 - i * 1.2, 0, i * .32, 34);
    const corinth = (x, z, r, c) => column(B, x, 1.28, z, 14.3, r, {order: 'corinth', c, m: 'marble', flutes: 1});
    for (let i = 0; i < 8; i++) corinth(-14.7 + i * 4.2, 41, .76, i % 2 ? '#d6cfc0' : '#cfc8b8');
    for (const x of [-14.7, -6.3, 6.3, 14.7]) for (const z of [35.5, 30]) corinth(x, z, .74, '#c4968a');
    B.box('marble', '#ded5c2', 34, 3.4, 17, 0, 15.6, 33.5); B.box('metal', '#8a7a48', 22, .9, .2, 0, 16.9, 42.1);
    B.gable('tile', '#a9785c', 17, 34, 6, 0, 19, 33.5, Math.PI / 2, .8, .6); B.gableEnds('paint', '#e3dac6', 17, 34, 6, 0, 19, 33.5, Math.PI / 2);
    if (B.bare) return;
    B.cyl('marble', '#c9bfa8', 5, 5.6, 1.6, 0, 0, 64, 24); B.box('marble', '#c9bfa8', 2.4, 3, 2.4, 0, 1.6, 64); B.taper('marble', '#c4968a', 1.3, 8, 1.3, .8, .8, 0, 4.6, 64); B.cyl('plain', '#4f93a3', 4.6, 4.6, .1, 0, 1.55, 64, 24);
  },
  hagia(B) {
    const P = '#d9906c', L = '#b9bcc2', S = '#e2cdb2', GOLD = '#d9ae52';
    B.box('marble', '#cfc4ac', 110, .3, 110, 0, -.1, 0);
    /* outer walls with three doors on the near side */
    for (const s of [-1, 1]) { B.box('plaster', P, 1.6, 22, 72, s * 34.2, 0, 0); for (let k = -30; k <= 30; k += 6) for (const yy of [6, 14]) { archPanel(B, 'plain', '#4a2c20', 2, 3.6, s * 35.05, yy, k, Math.PI / 2); if (k % 12) archPanel(B, 'plain', '#cfe0f0', 1.6, 3, s * 33.35, yy, k, Math.PI / 2, {d: .1}); } }
    B.box('plaster', P, 70, 22, 1.6, 0, 0, -35.2);
    for (const [x, w] of [[-23.5, 23], [23.5, 23], [-6, 5.4], [6, 5.4]]) B.box('plaster', P, w, 22, 1.6, x, 0, 35.2); for (const [x, w] of [[0, 6.6], [-10.4, 3.4], [10.4, 3.4]]) B.box('plaster', P, w, x ? 16 : 14.6, 1.6, x, x ? 6 : 7.4, 35.2);
    for (const x of [-30, -22, 22, 30]) for (const yy of [6, 14]) archPanel(B, 'plain', '#4a2c20', 2, 3.6, x, yy, 36.05);
    B.box('plaster', P, 70, 1, 72, 0, 22, 0);
    for (const s of [-1, 1]) { for (const k of [-20, 20]) B.box('plaster', '#c98060', 10, 34, 16, k, 0, s * 30); }
    /* the central square: piers, great arches, pendentives, drum and dome */
    for (const x of [-18, 18]) for (const z of [-18, 18]) { B.box('marble', '#c9b49a', 5, 36, 5, x, 0, z); B.box('paint', GOLD, 5.3, .8, 5.3, x, 21, z); }
    for (const z of [-18, 18]) archBay(B, 'marble', '#d8c4a8', 41, 16, 3, 31, 15.6, 0, 22, z, 0);
    for (const x of [-18, 18]) archBay(B, 'marble', '#d8c4a8', 41, 16, 3, 31, 15.6, x, 22, 0, Math.PI / 2);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2 + Math.PI / 4, c = Math.cos(a) * 16.5, s = Math.sin(a) * 16.5; for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6, at = (t, k) => { const w = 11.8 * t, px = Math.cos(a) * (23 - 6.5 * t) - Math.sin(a) * w * k, pz = Math.sin(a) * (23 - 6.5 * t) + Math.cos(a) * w * k; return [px, 27 + 11 * Math.sin(t * 1.45), pz]; }; const q = [at(t0, -1), at(t1, -1), at(t1, 1), at(t0, 1)]; B.quad('paint', GOLD, ...q); B.quad('paint', GOLD, q[0], q[3], q[2], q[1]); } B.ball('paint', '#7a2f28', 1.6, c * 1.08, 34, s * 1.08, 1, 1.5, 1); }
    B.add(new THREE.CylinderGeometry(17.6, 18, 5, 40, 1, true), 'plaster', S, 0, 40.5, 0); B.add(flip(new THREE.CylinderGeometry(16.6, 16.6, 5, 40, 1, true)), 'paint', GOLD, 0, 40.5, 0);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, c = Math.cos(a), s = Math.sin(a); archPanel(B, 'plain', '#4a2c20', 1.3, 3.2, c * 18, 39, s * 18, -a + Math.PI / 2); archPanel(B, 'plain', '#e8f0fa', 1.3, 3.2, c * 16.55, 39, s * 16.55, -a + Math.PI / 2, {d: .1}); B.box('soft', S, 1, 5.4, 2, Math.cos(a + TAU / 80) * 18.4, 38, Math.sin(a + TAU / 80) * 18.4, -a - TAU / 80 + Math.PI / 2); B.beam('paint', '#a8803a', [Math.cos(a + TAU / 80) * 16.4, 43, Math.sin(a + TAU / 80) * 16.4], [Math.cos(a + TAU / 80) * 3.4, 54.8, Math.sin(a + TAU / 80) * 3.4], .14); }
    const main = (r, c, m, inside) => { const g = new THREE.SphereGeometry(r, 56, 18, 0, TAU, 0, Math.PI / 2); g.scale(1, .76, 1); B.add(inside ? flip(g) : g, m, c, 0, 43, 0); };
    main(17.6, L, 'metal'); main(16.6, GOLD, 'paint', true);
    B.cyl('paint', '#2f5a4a', 3.4, 3.4, .2, 0, 55.4, 0, 32);
    B.cyl('paint', '#d5a437', .3, .5, 4, 0, 56, 0, 8); B.ball('paint', '#d5a437', .9, 0, 60.4, 0);
    for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(16, 40, 14, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2); g.scale(1, .72, 1); const out = g.clone(); B.add(out, 'metal', L, s * 20, 24, 0); const gi = new THREE.SphereGeometry(15.4, 40, 14, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2); gi.scale(1, .72, 1); B.add(flip(gi), 'paint', '#c9a05a', s * 20, 24, 0); for (const k of [-15, 15]) { B.cyl('plaster', P, 7, 7, 18, s * 29, 22, k * 1.2, 20); const d = new THREE.SphereGeometry(7, 24, 10, 0, TAU, 0, Math.PI / 2); d.scale(1, .7, 1); B.add(d, 'metal', L, s * 29, 40, k * 1.2); } }
    B.box('plaster', P, 8, 20, 60, 40, 0, 0); for (let k = -24; k <= 24; k += 8) B.dome('metal', L, 3.6, 40, 20, k, .6);
    /* two tiers of green and red marble columns with arches, and the galleries */
    for (const x of [-21, 21]) for (let k = -14; k <= 14; k += 5.6) { column(B, x, 0, k, 9.6, .62, {order: 'corinth', c: '#4a7a5a', m: 'marble', flutes: 1}); column(B, x, 11, k, 7.4, .45, {order: 'corinth', c: '#8a3a44', m: 'marble', flutes: 1}); }
    for (const x of [-21, 21]) { B.box('marble', '#e2d5bc', 3, 1.4, 32, x, 9.6, 0); B.box('marble', '#e2d5bc', 3, 1.2, 32, x, 18.4, 0); for (let k = -11.2; k <= 11.2; k += 5.6) { archBay(B, 'marble', '#d8c8ac', 5.6, 2.8, 1.2, 4.2, 2.3, x, 7.4, k + 2.8, Math.PI / 2); archBay(B, 'marble', '#d8c8ac', 5.6, 2.4, 1, 3.8, 1.9, x, 16.2, k + 2.8, Math.PI / 2); } }
    /* apse, mosaic, great hanging lamps and roundels */
    for (const x of [-9, -3, 3, 9]) for (const yy of [4, 11]) archPanel(B, 'plain', '#cfe0f0', 2.4, 4.4, x, yy, -34.3); archPanel(B, 'paint', GOLD, 9, 13, 0, 17, -34.3);
    if (!B.bare) sculpt(B, {wear: 'gown', female: true, top: '#2a3a7a', hat: 'veil', hatColor: '#2a3a7a'}, {pose: 'sit', x: 0, y: 19, z: -33.6, h: 8});
    B.box('marble', '#c9b49a', 14, .8, 7, 0, 0, -30); B.box('paint', GOLD, 6, 1.4, 2.4, 0, .8, -31);
    for (const [x, z] of [[-17.4, -15.6], [17.4, -15.6], [-17.4, 15.6], [17.4, 15.6]]) { B.cyl('paint', '#1f4a38', 3.8, 3.8, .3, x * .96, 18, z + (z > 0 ? -2.9 : 2.9), 32, 0, Math.PI / 2); B.add(new THREE.TorusGeometry(3.6, .16, 8, 40), 'paint', GOLD, x * .96, 18.15, z + (z > 0 ? -2.95 : 2.95)); }
    for (const [x, z, R] of [[0, 0, 11], [0, 24, 4], [0, -22, 4], [-12, 12, 3], [12, -12, 3]]) { B.add(new THREE.TorusGeometry(R, .09, 8, 64).rotateX(Math.PI / 2), 'metal', '#6a5a38', x, 6.2, z); for (let i = 0; i < R * 6; i++) { const a = i / (R * 6) * TAU; B.ball('paint', '#ffe2a0', .13, x + Math.cos(a) * R, 6.32, z + Math.sin(a) * R); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; B.beam('metal', '#4a4030', [x + Math.cos(a) * R, 6.2, z + Math.sin(a) * R], [x + Math.cos(a) * R * .4, R > 8 ? 38 : 22, z + Math.sin(a) * R * .4], .03, 4); } }
    for (const [x, z, c] of [[-44, -40, '#e8ddc8'], [-44, 40, '#e8ddc8'], [46, -40, '#e8ddc8'], [46, 40, '#c97f62']]) { B.box('ashlar', S, 6, 12, 6, x, 0, z); B.cyl('plaster', c, 2, 2.4, 44, x, 12, z, 20); for (const yy of [40, 52]) { B.cyl('soft', S, 3.2, 2.4, 1.4, x, yy, z, 20); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; B.box('soft', S, .18, 1.1, .18, x + Math.cos(a) * 3, yy + 1.4, z + Math.sin(a) * 3); } } B.cyl('plaster', c, 1.7, 1.8, 6, x, 56, z, 20); B.cone('metal', '#7f868f', 2.1, 12, x, 62, z, 20); B.cyl('paint', '#d5a437', .15, .15, 2, x, 74, z, 6); }
    if (!B.bare) trees(B, 40, 70, 105);
  },
  borobudur(B) {
    const S = '#8f8a80', S2 = '#a09a8e';
    const square = (w, h, y) => { B.box('ashlar', S, w, h, w, 0, y, 0); B.box('ashlar', S2, w + 1.2, .6, w + 1.2, 0, y + h - .6, 0); B.box('ashlar', S2, w + .7, .4, w + .7, 0, y, 0);
      for (let k = -w / 2 + 2.6; k <= w / 2 - 2.6; k += 4.4) { if (Math.abs(k) < 5) continue; for (const s of [-1, 1]) for (const [x, z, ry] of [[k, s * (w / 2 - .6), s > 0 ? 0 : Math.PI], [s * (w / 2 - .6), k, s * Math.PI / 2]]) { for (const e of [-.85, .85]) B.box('ashlar', '#7d786d', .35, 1.7, 1.1, x + Math.cos(ry) * e, y + h, z - Math.sin(ry) * e, ry); B.box('ashlar', '#7d786d', 2.1, .35, 1.2, x, y + h + 1.7, z, ry); B.cone('soft', S2, .7, 1.4, x, y + h + 2.05, z, 8); if (!B.bare) buddha(B, x, y + h, z, 1, ry); } } };
    B.box('ashlar', '#999387', 123, 3, 123, 0, 0, 0);
    const tiers = [[113, 4, 3], [98, 3.6, 7], [85, 3.4, 10.6], [73, 3.2, 14], [62, 3, 17.2]];
    tiers.forEach(([w, h, y]) => square(w, h, y));
    const stupa = (x, y, z, r, ry) => { B.cyl('ashlar', S, r * 1.15, r * 1.25, r * .5, x, y, z, 20);
      for (let ring = 0; ring < 3; ring++) { const t = ring / 3, rr = r * (1 - t * t * .42), yy = y + r * .5 + ring * r * .34, n = 14 - ring * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + ring * .22; B.beam('soft', S2, [x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr], [x + Math.cos(a + .24) * rr * .93, yy + r * .34, z + Math.sin(a + .24) * rr * .93], r * .07, 4); B.beam('soft', S2, [x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr], [x + Math.cos(a - .24) * rr * .93, yy + r * .34, z + Math.sin(a - .24) * rr * .93], r * .07, 4); } }
      B.lathe('soft', S2, [[r * .66, 0], [r * .45, r * .25], [0, r * .34]], x, y + r * 1.5, z, 14); B.box('ashlar', S, r * .6, r * .3, r * .6, x, y + r * 1.8, z); B.cone('soft', S2, r * .2, r * .9, x, y + r * 2.1, z, 8); if (!B.bare && ry !== undefined) buddha(B, x, y + r * .5, z, r * .55, ry); };
    [[26, 32, 20.2], [19.5, 24, 22.6], [13, 16, 25]].forEach(([R, n, y]) => { B.cyl('ashlar', '#99948a', R + 3, R + 3.4, 2.4, 0, y, 0, 64); for (let i = 0; i < n; i++) { const a = i / n * TAU + TAU / n / 2; stupa(Math.cos(a) * R, y + 2.4, Math.sin(a) * R, 1.75, Math.PI / 2 - a); } });
    B.cyl('ashlar', S, 8.4, 9, 2.2, 0, 27.4, 0, 48); B.cyl('ashlar', S, 5.6, 6, 2, 0, 29.6, 0, 40); B.lathe('soft', S2, [[4.8, 0], [5, 2.6], [4, 5.4], [1.8, 7], [0, 7.3]], 0, 31.6, 0, 40); B.box('ashlar', S, 2.6, 1.6, 2.6, 0, 38.6, 0); B.cone('soft', S2, 1, 4.4, 0, 40.2, 0, 12);
    /* a stair up each of the four sides */
    for (let f = 0; f < 4; f++) {
      const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), P = (d, y) => [s * d, y, c * d];
      const edges = [[61.5, 0, 3], [57.1, 3, 7], [49.6, 7, 10.6], [43.1, 10.6, 14], [37.1, 14, 17.2], [31.6, 17.2, 20.2], [29.4, 20.2, 22.6], [22.9, 22.6, 25], [16.4, 25, 27.4], [9, 27.4, 29.6]];
      for (const [d, y0, y1] of edges) flight(B, 'ashlar', '#b4ae9f', P(d + Math.min(4.6, (y1 - y0) * 1.25), y0), P(d - .3, y1), 6, .3, y0 - .4);
    }
    if (!B.bare) trees(B, 260, 100, 180, undefined, 1.4);
  },
  angkor(B, group) {
    const S = '#a99a80', S2 = '#bcae92';
    const spire = (x, y, z, h) => { const r = h * .2; B.box('ashlar', S, r * 2.2, h * .2, r * 2.2, x, y, z); const tiers = [[1.12, .0, .13], [.98, .13, .12], [.84, .25, .11], [.69, .36, .1], [.53, .46, .09], [.37, .55, .08]]; for (const [k, a, b] of tiers) { B.cyl('sandstone', S2, r * k * .92, r * k, h * b * .8, x, y + h * (.2 + a), z, 16); B.cyl('sandstone', S, r * k * 1.08, r * k * 1.08, h * b * .2, x, y + h * (.2 + a + b * .8), z, 16); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; B.cone('sandstone', S2, r * k * .17, h * .055, x + Math.cos(an) * r * k, y + h * (.2 + a + b * .95), z + Math.sin(an) * r * k, 6); } } B.lathe('sandstone', S2, [[r * .3, 0], [r * .34, h * .03], [r * .2, h * .08], [0, h * .17]], x, y + h * .83, z, 16); };
    const gallery = (w, d, y, h) => {
      for (const s of [-1, 1]) {
        for (const k of [-1, 1]) { B.box('ashlar', S, w / 2 - 4, h, 5, k * (w / 4 + 2), y, s * d / 2); B.box('ashlar', S, 5, h, d / 2 - 4, s * w / 2, y, k * (d / 4 + 2)); }
        B.box('ashlar', S, 8, h * .25, 5, 0, y + h * .75, s * d / 2); B.box('ashlar', S, 5, h * .25, 8, s * w / 2, y + h * .75, 0);
        for (const e of [-4.2, 4.2]) { column(B, e, y, s * (d / 2 + 3), h * .78, .42, {c: S2, order: 'plain', m: 'sandstone'}); column(B, s * (w / 2 + 3), y, e, h * .78, .42, {c: S2, order: 'plain', m: 'sandstone'}); }
        for (const [x, z, ry] of [[0, s * (d / 2 + 3), 0], [s * (w / 2 + 3), 0, Math.PI / 2]]) { B.box('sandstone', S2, 9.6, .7, 1.2, x, y + h * .78, z, ry); B.gableEnds('sandstone', S2, .5, 9, 3, x, y + h * .78 + .7, z, ry + Math.PI / 2); }
        B.gable('tile', '#8a7a62', w, 6, 2.6, 0, y + h, s * d / 2, 0, .4, .5); B.gable('tile', '#8a7a62', d, 6, 2.6, s * w / 2, y + h, 0, Math.PI / 2, .4, .5);
        for (let k = -w / 2 + 3; k < w / 2; k += 4) if (Math.abs(k) > 6) { B.box('plain', '#2e2418', 1.6, h * .5, .2, k, y + 1, s * (d / 2 + 2.55)); for (const b of [-.45, 0, .45]) B.cyl('sandstone', S2, .11, .11, h * .5, k + b, y + 1, s * (d / 2 + 2.65), 8); }
        for (let k = -d / 2 + 3; k < d / 2; k += 4) if (Math.abs(k) > 6) { B.box('plain', '#2e2418', .2, h * .5, 1.6, s * (w / 2 + 2.55), y + 1, k); for (const b of [-.45, 0, .45]) B.cyl('sandstone', S2, .11, .11, h * .5, s * (w / 2 + 2.65), y + 1, k + b, 8); }
      }
    };
    B.box('ashlar', S2, 215, 3, 187, 0, 0, 0); gallery(205, 177, 3, 6);
    B.box('ashlar', S, 117, 9, 103, 0, 3, 0); gallery(111, 97, 12, 6); for (const [x, z] of [[-55, -48], [55, -48], [-55, 48], [55, 48]]) spire(x, 12, z, 22);
    B.box('ashlar', S2, 73, 11, 73, 0, 12, 0); B.box('ashlar', S, 62, 7, 62, 0, 23, 0); gallery(56, 56, 30, 4);
    for (const [x, z] of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) spire(x, 30, z, 24);
    B.box('ashlar', S2, 22, 8, 22, 0, 30, 0); spire(0, 38, 0, 33);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), P = (d, y) => [s * d, y, c * d], w = f % 2 ? 58.5 : 51.5;
      flight(B, 'ashlar', '#c8ba9c', P(w + 12, 3), P(w - .3, 12), 7, .34, 2.6); flight(B, 'ashlar', '#c8ba9c', P(45, 12), P(30.8, 30), 6, .38, 11.6); flight(B, 'ashlar', '#c8ba9c', P(19, 30), P(10.8, 38), 5, .38, 29.6); }
    flight(B, 'ashlar', '#c8ba9c', [0, 3, 99], [0, 3.4, 96], 10, .2, 0);
    B.box('ashlar', '#c4b699', 10, 3.4, 148, 0, 0, 171); for (const s of [-1, 1]) { for (let z = 100; z < 244; z += 3) B.cyl('sandstone', S2, .18, .24, .9, s * 5.2, 3.4, z, 8); B.beam('sandstone', S, [s * 5.2, 4.5, 99], [s * 5.2, 4.5, 244], .26); B.ball('sandstone', S, 1.1, s * 5.2, 5, 244.5, 1.2, 1.3, .5); }
    flight(B, 'ashlar', '#c4b699', [0, 0, 254], [0, 3.4, 244.6], 9, .28, 0);
    if (B.bare) return;
    for (const s of [-1, 1]) B.box('plain', '#4f7f6a', 60, .2, 36, s * 38, .2, 140);
    for (const s of [-1, 1]) { group.add(water(70, 470, s * 180, .15, 20, '#3f7a70')); group.add(water(290, 60, 0, .15, s * 225 + 20 - (s > 0 ? -55 : 0), '#3f7a70')); }
    for (const [x, z] of [[-90, 120], [-108, 130], [94, 126], [112, 116], [-120, -110], [118, -114], [-70, 160], [74, 168], [-30, 118], [34, 122]]) B.palm(x, z, B.r.range(14, 20), 2);
    trees(B, 260, 280, 380, undefined, 2);
  },
  forbidden(B, group) {
    const Y = '#e3a93a', R = '#9c3226', W = '#ece6d8';
    if (!B.bare) B.box('ashlar', '#c8bda8', 230, .5, 290, 0, -.05, 0);
    const hall = (x, z, w, d, h, y, double, open) => {
      if (open) { B.box('plaster', R, w - 2, h, 1, x, y, z - d / 2 + 2); for (const s of [-1, 1]) { B.box('plaster', R, 1, h, d - 4, x + s * (w / 2 - 1.5), y, z); B.box('plaster', R, w / 2 - 6, h, 1, x + s * (w / 4 + 1.5), y, z + d / 2 - 2.5); } B.box('plaster', R, 9, h - 5.6, 1, x, y + 5.6, z + d / 2 - 2.5); B.box('wood', '#2f4a3a', w - 3, .3, d - 5, x, y + h - .5, z); }
      else { B.box('plaster', R, w - 2, h, d - 4, x, y, z); for (let k = -w / 2 + 3; k <= w / 2 - 3; k += (w - 2) / 8) { B.box('wood', '#7a2418', (w - 2) / 11, h * .7, .2, x + k + (w - 2) / 16, y, z + d / 2 - 1.95); B.box('paint', '#d9ad32', (w - 2) / 13, .12, .1, x + k + (w - 2) / 16, y + h * .45, z + d / 2 - 1.83); } }
      for (let k = -w / 2 + 1; k <= w / 2 - 1; k += (w - 2) / 8) { B.cyl('wood', '#b0392a', .45, .5, h, x + k, y, z + d / 2 - 1, 16); B.cyl('marble', W, .62, .7, .4, x + k, y, z + d / 2 - 1, 16); }
      /* painted brackets and beams */
      B.box('paint', '#2f6a5a', w, .7, d - 1, x, y + h - .3, z); B.box('paint', '#2a4a8a', w + .2, .35, d - .8, x, y + h + .4, z); for (let k = -w / 2 + .6; k <= w / 2; k += 1.5) for (const s of [-1, 1]) B.box('paint', (k * 2 | 0) % 2 ? '#d9ad32' : '#2a7a5a', .7, .5, 1.3, x + k, y + h + .75, z + s * (d / 2 - .2));
      const roof = (rw, rd, rh, ry) => { B.hip('tile', Y, rw, rd, rh, x, ry, z, 0, 2.6, .6); const e = rw * .3; B.beam('paint', '#c98a22', [x - e, ry + rh + .2, z], [x + e, ry + rh + .2, z], .42); for (const s of [-1, 1]) { B.cone('paint', '#c98a22', .55, 2, x + s * e, ry + rh, z, 8); for (const t of [-1, 1]) { B.beam('paint', '#c98a22', [x + s * e, ry + rh + .2, z], [x + s * (rw / 2 + 2.6), ry + .25, z + t * (rd / 2 + 2.6)], .26); for (let i = 1; i < 6; i++) B.ball('paint', '#e8b845', .22, x + s * (rw / 2 + 2.6 - i * .5), ry + .55 + i * .12, z + t * (rd / 2 + 2.6 - i * .45), 1, 1.4, 1); } } };
      roof(w, d, d * .2, y + h + 1);
      if (double) { const u = y + h + d * .1; B.box('plaster', R, w * .84, 3.4, d * .6, x, u + .2, z); B.box('paint', '#2f6a5a', w * .86, .9, d * .62, x, u + 3, z); roof(w * .84, d * .66, d * .24, u + 3.8); }
    };
    for (let s = 0; s < 3; s++) { const w = 76 - s * 6, d = 96 - s * 6, y = .5 + s * 2.7; B.box('marble', W, w, 2.7, d, 0, y, -30); B.box('marble', '#f4f0e6', w + .8, .4, d + .8, 0, y + 2.3, -30);
      for (let k = -w / 2; k <= w / 2; k += 2.6) for (const t of [-1, 1]) { if (t > 0 && Math.abs(k) < 7) continue; B.box('marble', W, .34, 1.1, .34, k, y + 2.7, -30 + t * d / 2); B.ball('marble', W, .2, k, y + 3.95, -30 + t * d / 2); }
      for (let k = -d / 2; k <= d / 2; k += 2.6) for (const t of [-1, 1]) { B.box('marble', W, .34, 1.1, .34, t * w / 2, y + 2.7, -30 + k); B.ball('marble', W, .2, t * w / 2, y + 3.95, -30 + k); } }
    flight(B, 'marble', W, [0, .5, 35], [0, 8.6, 11], 12, .3, .4); B.quad('marble', '#c9c2b2', [-2, .7, 35], [2, .7, 35], [2, 8.75, 11], [-2, 8.75, 11]);
    for (let s = 2; s >= 0; s--) { /* landing steps at the edges of the lower terraces */ }
    for (const s of [-1, 1]) for (const z of [-16, 4]) { B.lathe('metal', '#b08a3a', [[0, 0], [.7, .1], [.9, .8], [.6, 1.2], [.75, 1.4]], s * 14, 8.6, z + 14, 16); }
    hall(0, -58, 60, 33, 12, 8.6, true); hall(0, -30, 20, 18, 8, 8.6); hall(0, -5, 46, 22, 9, 8.6, true, B.walk);
    if (B.walk) { B.box('marble', '#c9b490', 12, 1.2, 6, 0, 8.6, -11.5); B.box('paint', '#d9ad32', 4, 1.2, 2.2, 0, 9.8, -12); B.box('paint', '#d9ad32', 4.4, 3.6, .5, 0, 11, -13); for (const x of [-9, -5, 5, 9]) column(B, x, 8.6, -8, 9, .6, {c: '#d9ad32', order: 'plain'}); for (const s of [-1, 1]) B.lathe('metal', '#d9ad32', [[0, 0], [.5, .1], [.3, .8], [.55, 1.6], [.2, 2.4], [0, 2.5]], s * 4.6, 9.8, -10.4, 14); }
    hall(0, 92, 46, 20, 9, .5, true);
    for (const s of [-1, 1]) for (const z of [-90, -55, -20, 25, 60]) { hall(s * 72, z, 26, 14, 6, .5); hall(s * 100, z + 14, 18, 12, 5, .5); }
    for (const s of [-1, 1]) B.box('plaster', R, 8.6, 12, 16, s * 7.7, .5, 130); B.box('plaster', R, 6.8, 5, 16, 0, 7.5, 130); hall(0, 130, 40, 18, 9, 12.5, true);
    for (const s of [-1, 1]) { B.box('wood', '#7a2418', 3.2, 7, .3, s * 4.9, .5, 138.4); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) B.ball('paint', '#d9ad32', .13, s * (3.8 + j * .7), 1.6 + i * 1.2, 138.62); }
    for (const s of [-1, 1]) { B.box('plaster', R, 5, 9, 290, s * 115, .5, 0); B.box('tile', Y, 6.4, 1.2, 290, s * 115, 9.5, 0); hall(s * 115, 145, 12, 12, 6, 9.5, true); hall(s * 115, -145, 12, 12, 6, 9.5, true); B.box('plaster', R, 103, 9, 5, s * 63.5, .5, 145); B.box('tile', Y, 103, 1.2, 6.4, s * 63.5, 9.5, 145); }
    B.box('plaster', R, 230, 9, 5, 0, .5, -145); B.box('tile', Y, 230, 1.2, 6.4, 0, 9.5, -145);
    if (B.bare) return;
    for (const s of [-1, 1]) group.add(water(40, 370, s * 148, .2, 0, '#3f7a80')); for (const s of [-1, 1]) group.add(water(256, 34, 0, .2, s * 168 + (s > 0 ? 22 : 0), '#3f7a80'));
    B.box('marble', W, 14, .9, 40, 0, -.3, 172);
  },
  potala(B, group) {
    const W = '#f1ece0', R = '#8f3528', G = '#e3b13a';
    if (!B.bare) B.lathe('rock', '#9a8a6a', [[210, 0], [160, 8], [115, 18], [85, 29], [50, 33], [0, 34]], 0, -1, -10, 64);
    const block = (x, y, z, w, h, d, c) => {
      B.taper('plaster', c, w, h, d, w * .94, d * .9, x, y, z); B.box('paint', '#5a2620', w * .95, 2.4, d * .91, x, y + h - 2.4, z); B.box('paint', G, w * .955, .5, d * .915, x, y + h, z);
      for (let k = -w / 2 + 2; k < w / 2 - 2; k += 2.4) B.ball('paint', G, .32, x + k * .95, y + h - 1.2, z + d * .456, 1, 1, .4);
      for (let yy = y + h * .3; yy < y + h - 5; yy += 4.4) for (let k = -w / 2 + 3; k < w / 2 - 2.4; k += 4.2) { const zf = z + d / 2 - (yy - y) / h * d * .05; B.taper('plain', '#231510', 1.9, 2.6, .5, 1.5, .5, x + k, yy, zf); B.box('paint', '#f4f0e6', 1.1, 1.9, .1, x + k, yy + .3, zf + .27); B.box('plain', '#2e1c16', .14, 1.9, .12, x + k, yy + .3, zf + .32); B.box('paint', '#4a2a22', 2.9, .45, 1.1, x + k, yy + 2.6, zf); B.box('paint', k % 8 ? '#c23b2e' : '#2a5a7a', 2.5, .5, .3, x + k, yy + 3, zf + .45); }
      for (let zz = -d / 2 + 4; zz < d / 2 - 3; zz += 6) for (const s of [-1, 1]) for (let yy = y + h * .45; yy < y + h - 5; yy += 5.4) B.box('plain', '#2e1c16', .4, 2.4, 1.7, x + s * (w / 2 - .5 - (yy - y) / h * w * .025), yy, z + zz);
    };
    block(-78, 30, -6, 74, 46, 40, W); block(76, 32, -10, 68, 44, 38, W); block(-4, 40, -18, 96, 58, 44, R); block(-4, 34, 8, 64, 34, 22, W); block(52, 48, -20, 30, 42, 30, W);
    for (const [x, z, w] of [[-30, -18, 22], [-2, -20, 26], [28, -18, 20]]) { B.box('plaster', R, w * .7, 7, 12, x, 98, z); B.hip('tile', G, w, 16, 6, x, 105, z, 0, 2, .55); B.cyl('paint', G, .5, .8, 5, x, 110.5, z, 12); for (const k of [-1, 1]) B.lathe('paint', G, [[0, 0], [1, .3], [.5, 1.4], [.9, 2], [0, 3]], x + k * w * .3, 106, z + 7.5, 14); }
    /* the stairs zig-zag up the white walls */
    const pts = [[-34, 12.5, 108], [-4, 19, 96], [-36, 25, 78], [-4, 30.5, 62], [-30, 33, 40], [-6, 34.2, 22]];
    for (let i = 0; i + 1 < pts.length; i++) { flight(B, 'ashlar', '#e8e0d0', pts[i], pts[i + 1], 5, .3, pts[i][1] - 6); const [a, b] = [pts[i], pts[i + 1]]; B.beam('plaster', W, [a[0], a[1] + 1, a[2] + 2.6], [b[0], b[1] + 1, b[2] + 2.6], .45); B.box('ashlar', '#e8e0d0', 6, .5, 6, b[0], b[1] - .45, b[2]); }
    for (const s of [-1, 1]) { B.box('plaster', W, 118, 9, 5, s * 66, 3, 130); B.box('paint', '#5a2620', 118, 1.6, 5.3, s * 66, 12, 130); }
    B.box('paint', '#5a2620', 15, 3, 6, 0, 12.5, 130); B.hip('tile', G, 15, 6, 3, 0, 15.5, 130, 0, 1.4, .6);
    if (!B.bare) hills(group, {r: 620, n: 26, h: [90, 190], color: '#a89878', snow: '#eef1f4', seed: 14});
  },
  abusimbel(B, group) {
    const S = '#d9a66c', S2 = '#e3b47a';
    if (!B.bare) { rock(B, '#c9955e', 38, -52, 4, -34, 1, 1, .8); rock(B, '#c08c58', 38, 52, 4, -34, 1, 1, .8); rock(B, '#cc9a62', 34, 0, 34, -56, 1.6, .9, .8); }
    /* the mountain face round the facade, leaving room for the halls behind the door */
    for (const s of [-1, 1]) B.taper('rock', '#d4a068', 14, 36, 22, 11, 16, s * 17, 0, -21); B.box('rock', '#d4a068', 22, 19, 22, 0, 13, -21); B.box('rock', '#d4a068', 22, 13, 2, 0, 0, -33);
    /* facade with its tall doorway */
    for (const s of [-1, 1]) B.taper('sandstone', S, 17, 31, 4, 15.6, 2.4, s * 10.5, 0, -10); B.box('sandstone', S, 4.2, 22.6, 2.8, 0, 8.4, -10.4);
    B.box('sandstone', S2, 36, 1.6, 4, 0, 31, -10); for (let x = -16; x <= 16; x += 2) { B.ball('sandstone', S2, .8, x, 33.2, -9, .8, 1.2, .8); B.ball('sandstone', S2, .45, x, 34.4, -8.9); }
    for (let x = -15; x <= 15; x += 1.5) if (Math.abs(x) > 2.4) { B.box('sandstone', '#b8834a', .9, 2.2, .2, x, 27, -8.55); B.box('sandstone', '#b8834a', .5, .5, .3, x, 26, -8.5); }
    for (const x of [-13.6, -6.6, 6.6, 13.6]) {
      sculpt(B, {wear: 'kilt', top: S2, skin: S2, hair: S2, hat: 'nemes', hatColor: S2, collar: S2, beard: S2}, {pose: 'sit', x, y: 1.1, z: -7.2, h: 25.5, color: S2, m: 'sandstone'});
      B.box('sandstone', '#d09c64', 5.6, 8.4, 4.6, x, 0, -8); B.cyl('sandstone', S2, .9, 1.5, 3, x, 23.8, -6.8, 20);
      B.box('sandstone', S, 6, 1.4, 8, x, -.2, -4); for (const k of [-2.6, 0, 2.6]) sculpt(B, {wear: 'gown', female: true, top: S, skin: S, hair: S}, {x: x + k, y: 1.2, z: -1.4 - Math.abs(k) * .1, h: k ? 4.2 : 2.4, color: S, m: 'sandstone'});
    }
    archPanel(B, 'sandstone', '#c9955e', 7, 11, 0, 12, -8.7, 0, {d: .3}); sculpt(B, {wear: 'kilt', top: S2, skin: S2, hair: S2, hat: 'nemes', hatColor: S2}, {x: 0, y: 12.4, z: -8.4, h: 7.4, color: S2, m: 'sandstone'}); B.cyl('paint', '#d98a2a', 1.6, 1.6, .4, 0, 21.4, -8.6, 24, 0, Math.PI / 2);
    /* the pillared hall and the shrine behind */
    B.box('sandstone', '#c9955e', 22, .12, 22, 0, -.02, -22);
    for (const x of [-4.2, 4.2]) for (const z of [-15, -20, -25]) { B.box('sandstone', '#dcae74', 2.2, 12.8, 2.2, x, 0, z); sculpt(B, {wear: 'kilt', top: '#efe0c0', skin: '#b87a48', bottom: '#f4efe2', hat: 'nemes', collar: '#2f8f7f', beard: '#3a2414'}, {x: x - Math.sign(x) * 1.5, y: .1, z, h: 9, ry: -Math.sign(x) * Math.PI / 2, bones: b => { b.foreL.rotation.set(-2, 0, .7); b.foreR.rotation.set(-2, 0, -.7); }}); }
    for (const x of [-10.9, 10.9]) for (let z = -13; z > -31; z -= 3.6) { B.box('paint', ['#a8432b', '#2f6f8a', '#d9a53c'][Math.abs(z * 2 | 0) % 3], .1, 4.4, 2.6, x, 3, z); if (!B.bare) sculpt(B, {wear: 'kilt', top: null, hat: 'nemes'}, {pose: 'point', x: x * .985, y: 3.2, z, h: 3.6, ry: -Math.sign(x) * Math.PI / 2}); }
    for (let k = 0; k < 4; k++) sculpt(B, {wear: 'kilt', top: '#d8a870', skin: '#d8a870', hair: '#d8a870', hat: k === 1 ? 'crown' : 'nemes'}, {pose: 'sit', x: -3.9 + k * 2.6, y: .6, z: -31, h: 4.4, color: '#d8a870', m: 'sandstone'}); B.box('sandstone', '#c9955e', 11, .8, 2.4, 0, 0, -31.2);
    B.box('ashlar', '#d9a66c', 46, .6, 14, 0, -.58, 1);
    if (B.bare) return;
    group.add(water(400, 160, 0, -.3, 110, '#3a7f8a'));
    B.boat(30, -1, 50, .3, 14, '#9a6f40', '#f0e6cc');
  },
  pisa(B, group) {
    const M = '#eee8da';
    const inner = new THREE.Group(); group.add(inner);
    const C = new B.constructor(); C.walk = B.walk;
    const ring = (y, h, r, n, cr) => {
      C.cyl('marble', '#e3dccb', r - 1.6, r - 1.6, h, 0, y, 0, 48);
      for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; column(C, x, y, z, h * .66, cr, {c: M, order: 'corinth', m: 'marble', flutes: 1}); const a2 = a + TAU / n / 2; archBay(C, 'marble', M, TAU * r / n + .04, h * .34, .5, TAU * r / n - cr * 2.2, h * .25, Math.cos(a2) * r, y + h * .66, Math.sin(a2) * r, -a2 + Math.PI / 2); }
      C.cyl('marble', M, r + .6, r + .6, .5, 0, y + h - .5, 0, 48); C.cyl('marble', '#8a9a92', r + .66, r + .66, .12, 0, y + h - .62, 0, 48);
    };
    ring(0, 11, 7.8, 15, .45); for (let i = 0; i < 6; i++) ring(11 + i * 6.3, 6.3, 7.7, 30, .2); ring(48.8, 7.2, 6, 16, .22);
    archBay(C, 'marble', M, 4, 6, 1, 2.2, 4.6, 0, 0, 7.6, 0); C.box('plain', '#241a10', 2.1, 4.4, .2, 0, 0, 6.5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; archPanel(C, 'plain', '#2e2418', 1.5, 3, Math.cos(a) * 4.45, 50.5, Math.sin(a) * 4.45, -a + Math.PI / 2); C.lathe('metal', '#8a6a3a', [[.55, 0], [.4, .25], [.25, .9], [0, 1]], Math.cos(a) * 4.9, 51.6, Math.sin(a) * 4.9, 12); }
    rail(C, Array.from({length: 25}, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * 7.6, 48.8, Math.sin(a) * 7.6]; }), {color: '#8a8f96', h: 1.2});
    C.finish(inner); inner.rotation.z = -4 * Math.PI / 180; inner.position.set(-.4, -.3, 0);
    if (B.bare) return;
    B.box('grass', '#86a84e', 130, .3, 100, 0, -.3, 0); B.box('marble', '#d6cfbf', 26, .4, 26, 0, -.2, 0);
    B.box('marble', M, 24, 22, 70, -38, 0, -6); for (let y = 3; y < 20; y += 6) for (let z = -38; z < 30; z += 3.4) { archPanel(B, 'plain', y > 10 ? '#4a4034' : '#8a8478', 1.8, 3.6, -25.9, y, z, Math.PI / 2, {d: .2}); column(B, -25.6, y - .2, z + 1.7, 4, .18, {c: M, order: 'plain'}); } B.gable('tile', '#c2603c', 70, 24, 7, -38, 22, -6, Math.PI / 2, 1); B.gableEnds('marble', M, 70, 24, 7, -38, 22, -6, Math.PI / 2);
    B.cyl('marble', M, 7, 8, 16, -38, 22, -6, 24); B.cyl('marble', M, 7.6, 7.6, .8, -38, 37.6, -6, 24); B.dome('metal', '#9aa4a0', 7, -38, 38, -6, 1.15);
  },
};
