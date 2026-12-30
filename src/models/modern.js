import * as THREE from 'three';
import {TAU, tower, prism, rock, tube, figure, flight, rail} from './util.js';
import {water, Builder, rng} from '../kit.js';

/* a surrounding city: towers with window bands, a stone base and something on the roof */
const city = (B, n, r0, r1, hMax, keep = () => true) => {
  if (B.bare) return;
  for (let i = 0; i < n; i++) {
    const a = B.r() * TAU, d = B.r.range(r0, r1), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!keep(x, z)) continue;
    const w = B.r.range(16, 34), h = B.r.range(12, hMax), t = B.r.range(16, 34), ry = B.r() * .5, c = B.r.pick(['#cfd8e2', '#e3d9c8', '#b9c6d4', '#d8cfc0', '#c9a58c']);
    B.box('glass', c, w, h, t, x, 0, z, ry);
    B.box('ashlar', '#b3a995', w + .8, 4.5, t + .8, x, 0, z, ry);
    for (let y = 8; y < h; y += B.walk ? 4.2 : 8.4) B.box('soft', '#8d939b', w + .25, .45, t + .25, x, y, z, ry);
    B.box('soft', '#9a958c', w * .4, 2.4, t * .4, x, h, z, ry);
  }
};
/* a car of the given period, standing on y */
export function car(B, x, y, z, ry, color, old) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const part = (m, col, w, h, d, dx, dy, dz) => { const [px, pz] = at(dx, dz); B.box(m, col, w, h, d, px, y + dy, pz, ry); };
  part('paint', color, 1.85, .6, 4.4, 0, .42, 0);
  part('glass', '#8fa6b8', 1.7, old ? .72 : .58, old ? 1.7 : 2.3, 0, 1.0, old ? -.55 : -.25);
  part('paint', color, 1.74, .08, old ? 1.75 : 1.9, 0, old ? 1.72 : 1.56, old ? -.55 : -.3);
  if (old) { part('paint', color, 1.1, .5, 1.1, 0, .9, 1.35); for (const k of [-1, 1]) part('paint', '#14141a', .35, .14, 4, k * 1.05, .62, 0); }
  for (const dx of [-.95, .95]) for (const dz of [-1.45, 1.45]) { const g = new THREE.CylinderGeometry(.38, .38, .28, 16); g.rotateZ(Math.PI / 2); g.rotateY(ry); const [px, pz] = at(dx, dz); B.add(g, 'plain', '#18181c', px, y + .38, pz); }
  for (const k of [-.6, .6]) { part('paint', '#fff4c8', .34, .18, .06, k, .72, 2.22); part('paint', '#c4302a', .34, .18, .06, k, .72, -2.22); }
}
/* cars driving to and fro along a straight road */
function traffic(group, {y, z, x0, x1, n, speed = 9, old, ry = Math.PI / 2, colors = ['#c23b2e', '#2a5a9a', '#e8e6e0', '#22242a', '#d9a53c', '#3a6a4a']}) {
  if (!group) return;
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), C = new Builder(); C.walk = true; C.r = rng(i + 3);
    car(C, 0, 0, 0, 0, colors[i % colors.length], old); C.finish(g);
    g.userData.ghost = true; g.rotation.y = speed > 0 ? ry : ry + Math.PI;
    const len = x1 - x0, start = i / n * len;
    g.userData.update = t => { const k = ((start + t * speed) % len + len) % len; g.position.set(x0 + k, y, z); };
    g.userData.update(0); group.add(g);
  }
}
const lamp = (B, x, y, z, h = 5) => { B.cyl('metal', '#3a3f46', .09, .14, h, x, y, z, 8); B.ball('paint', '#fff1c4', .28, x, y + h + .2, z); };
/* a floor you can stand on, with a railing round it */
const terrace = (B, y, r, {color = '#b9b6ae', sides = 24, inner = 0} = {}) => {
  if (inner) B.add(new THREE.RingGeometry(inner, r, sides).rotateX(-Math.PI / 2), 'ashlar', color, 0, y, 0);
  B.add(new THREE.CylinderGeometry(r, r, .4, sides, 1, !!inner), 'ashlar', color, 0, y - .21, 0);
  if (!inner) B.add(new THREE.CircleGeometry(r, sides).rotateX(-Math.PI / 2), 'ashlar', color, 0, y, 0);
  const pts = []; for (let i = 0; i <= sides; i++) { const a = i / sides * TAU; pts.push([Math.cos(a) * (r - .25), y, Math.sin(a) * (r - .25)]); }
  rail(B, pts, {h: 1.2, gap: 2.4});
};

export default {
  liberty(B, group) {
    const C = '#79b39a';
    if (!B.bare) group.add(water(600, 600, 0, -.4, 0, '#3f7a96'));
    prism(B, 'ashlar', '#c4bba6', [58, 36], 22, 9, 0, -.5, 0);
    if (!B.bare) {
      B.cyl('ashlar', '#b9b09c', 92, 94, 1.6, 0, -1.4, 0, 48); B.add(new THREE.RingGeometry(64, 88, 64).rotateX(-Math.PI / 2), 'grass', '#7fa24e', 0, .26, 0);
      B.box('ashlar', '#d8d0bc', 9, .1, 44, 0, .22, 74); flight(B, 'ashlar', '#cfc6b0', [0, .2, 66], [0, 8.5, 34], 9, .32, 0);
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; if (Math.abs(Math.sin(a)) < .12 && Math.cos(a) > 0) continue; lamp(B, Math.sin(a) * 63, .2, Math.cos(a) * 63, 3.4); if (i % 2) B.tree(Math.sin(a) * 78, Math.cos(a) * 78, 6, '#5d8440'); }
      const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; pts.push([Math.sin(a) * 91, .2, Math.cos(a) * 91]); } rail(B, pts, {gap: 3, color: '#5a5f66'});
      city(B, 70, 330, 520, 90, (x, z) => z < -120);
    }
    B.box('ashlar', '#d3c8b0', 34, 11, 34, 0, 8, 0); B.box('ashlar', '#ddd2ba', 24, 6, 24, 0, 19, 0);
    B.taper('ashlar', '#e0d6c0', 20, 20, 20, 17, 17, 0, 25, 0); for (const s of [-1, 1]) for (let k = -5; k <= 5; k += 3.4) { B.box('plain', '#4a4034', 1.6, 4, .3, k, 36, s * 9); B.box('plain', '#4a4034', .3, 4, 1.6, s * 9, 36, k); }
    B.box('ashlar', '#d3c8b0', 21, 2, 21, 0, 45, 0);
    B.lathe('soft', C, [[7, 0], [6.4, 6], [5, 14], [4.4, 20], [4.7, 24], [3.4, 28], [1.6, 29.5], [0, 30]], 0, 47, 0, 14);
    B.ball('soft', C, 2.7, 0, 79.5, 0, .9, 1.1, .95);
    /* face, hair and the folds of the robe */
    for (const k of [-1, 1]) { B.ball('soft', '#5f9480', .34, k * .9, 80, 2.34, 1.3, .7, .6); B.box('soft', C, 1.1, .26, .5, k * .9, 80.45, 2.35); B.ball('soft', C, .8, k * 2.2, 79.3, .4, .8, 1.2, 1.1); }
    B.taper('soft', C, .7, 1.5, .8, .3, .4, 0, 78.7, 2.5); B.box('soft', '#5f9480', 1.3, .22, .3, 0, 78.05, 2.45);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .09, z = Math.cos(a), x = Math.sin(a); B.beam('soft', '#8cc4aa', [x * 6.7, 48, z * 6.7], [x * 4.5, 68, z * 4.5], .34); B.beam('soft', '#6aa890', [Math.sin(a + .17) * 6.4, 48, Math.cos(a + .17) * 6.4], [Math.sin(a + .7) * 4.2, 72, Math.cos(a + .7) * 4.2], .26); }
    for (let i = 0; i < 7; i++) { const a = Math.PI * (.12 + i / 6 * .76); B.beam('soft', C, [Math.cos(a) * 2.4, 81.2 + Math.sin(a) * 1.8, .4], [Math.cos(a) * 5.6, 81.2 + Math.sin(a) * 4.4, .6], .28); }
    B.beam('soft', C, [-3, 72, 0], [-6.2, 82, .6], 1.3); B.beam('soft', C, [-6.2, 82, .6], [-6, 88.5, .8], .9);
    B.cyl('paint', '#8a9a7a', 1.4, .9, 1.6, -6, 88.5, .8, 10); B.cone('paint', '#f0b83a', 1.1, 3, -6, 90.1, .8, 8);
    B.beam('soft', C, [3, 72, .5], [5, 66, 3], 1.2); B.box('soft', C, 4.4, 7, 1, 5.2, 63, 3.2, -.5);
  },
  eiffel(B, group) {
    const I = '#8a6a4c';
    const half = y => y < 57 ? 62.5 - (62.5 - 35) * y / 57 : y < 115 ? 35 - (35 - 19.5) * (y - 57) / 58 : y < 276 ? 19.5 * Math.pow(1 - (y - 115) / 161, 1.7) + 5.2 : 5;
    const legW = y => y < 57 ? 13 - 5 * y / 57 : y < 115 ? 8 - 3 * (y - 57) / 58 : 0;
    const levels = [0, 14, 29, 43, 57, 70, 85, 100, 115];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const corner = (y, i, j) => [sx * (half(y) - (i ? legW(y) : 0)), y, sz * (half(y) - (j ? legW(y) : 0))];
      for (let k = 0; k < levels.length - 1; k++) {
        const a = levels[k], b = levels[k + 1];
        for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) B.beam('soft', I, corner(a, i, j), corner(b, i, j), 1.15);
        const faces = [[[0, 0], [0, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [0, 0]]];
        for (const [p, q] of faces) { B.beam('soft', I, corner(a, ...p), corner(b, ...q), .42); B.beam('soft', I, corner(a, ...q), corner(b, ...p), .42); B.beam('soft', I, corner(b, ...p), corner(b, ...q), .5); }
      }
    }
    let y = 115;
    while (y < 276) {
      const nxt = Math.min(276, y + 5 + half(y) * .55), c = (yy, i) => [half(yy) * [1, -1, -1, 1][i], yy, half(yy) * [1, 1, -1, -1][i]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B.beam('soft', I, c(y, i), c(nxt, i), .9); B.beam('soft', I, c(y, i), c(nxt, j), .34); B.beam('soft', I, c(y, j), c(nxt, i), .34); B.beam('soft', I, c(nxt, i), c(nxt, j), .38); }
      y = nxt;
    }
    for (const [yy, w, h] of [[57, 76, 5], [115, 43, 4], [276, 18, 5]]) {
      B.box('soft', I, w, h, w, 0, yy - h / 2, 0);
      const core = B.walk ? (yy === 276 ? .4 : .46) : .72; B.box('glass', '#d9c9a8', w * core, h * .9, w * core, 0, yy + h / 2, 0); B.box('soft', I, w * core + 1.4, .5, w * core + 1.4, 0, yy + h * 1.4, 0);
      if (!B.bare) { const e = w / 2 - .35, y = yy + h / 2; B.box('ashlar', '#9a8266', w - .6, .06, w - .6, 0, y - .04, 0); rail(B, [[-e, y, -e], [e, y, -e], [e, y, e], [-e, y, e], [-e, y, -e]], {h: 1.3, gap: 2.2, color: '#6a5038'}); }
    }
    /* rivet plates where the lattice members meet */
    if (B.walk) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of levels.slice(0, 5)) for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) B.box('soft', '#7a5c40', 2.1, 2.1, 2.1, sx * (half(yy) - (i ? legW(yy) : 0)), yy - 1, sz * (half(yy) - (j ? legW(yy) : 0)), Math.PI / 4);
    B.box('soft', I, 9, 12, 9, 0, 281, 0); B.dome('soft', I, 5, 0, 293, 0, 1); B.cyl('soft', I, .9, 1.6, 20, 0, 297, 0, 8); B.cyl('paint', '#c04a3a', .4, .6, 13, 0, 317, 0, 6);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), P = (x, yy) => { const d = half(yy) - .5; return [x * c + d * s, yy, -x * s + d * c]; }; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI, t2 = (i + 1) / 20 * Math.PI; B.beam('soft', I, P(Math.cos(t) * 37, 8 + Math.sin(t) * 37), P(Math.cos(t2) * 37, 8 + Math.sin(t2) * 37), 1); B.beam('soft', I, P(Math.cos(t) * 37, 8 + Math.sin(t) * 37), P(Math.cos(t) * 37, 53), .3); } }
    if (B.bare) return;
    B.box('grass', '#86a84e', 90, .3, 340, 0, 0, 0); B.box('ashlar', '#d3cbb8', 150, .2, 150, 0, 0, 0);
    for (const sx of [-1, 1]) for (let z = -170; z <= 170; z += 13) if (Math.abs(z) > 78) { B.tree(sx * 52, z, 9, '#5d8440'); lamp(B, sx * 40, .2, z + 6, 4.4); }
    for (const sx of [-1, 1]) B.box('ashlar', '#d9d2c0', 9, .12, 340, sx * 38, .22, 0);
    city(B, 130, 210, 340, 26, x => Math.abs(x) > 80);
  },
  goldengate(B, group) {
    const R = '#c8452c', span = 1280, side = 343, H = 227, deck = 67;
    if (!B.bare) group.add(water(2600, 900, 0, 0, 0, '#3a6f8a'));
    for (const s of [-1, 1]) {
      const x = s * span / 2;
      B.box('ashlar', '#b9b2a4', 46, 14, 66, x, 0, 0);
      for (const z of [-15, 15]) { B.taper('paint', R, 16, deck, 10, 14, 9, x, 10, z); B.taper('paint', R, 14, H - deck, 9, 8, 6, x, deck, z); }
      for (const [y, h] of [[deck + 36, 9], [deck + 78, 9], [deck + 118, 9], [H - 8, 11]]) B.box('paint', R, 7, h, 30, x, y, 0);
      B.box('paint', R, 8, 8, 30, x, 40, 0);
    }
    B.box('paint', '#5a5a5e', span + side * 2, 3, 27, 0, deck, 0);
    if (!B.bare) {
      const L = span + side * 2, y = deck + 3;
      for (const z of [-11, 11]) { B.box('ashlar', '#a9a69e', L, .2, 4.6, 0, y, z); rail(B, [[-L / 2, y + .2, z * 1.21], [L / 2, y + .2, z * 1.21]], {h: 1.35, gap: 3.2, color: R, m: 'paint', r: .07}); rail(B, [[-L / 2, y + .2, z * .78], [L / 2, y + .2, z * .78]], {h: .8, gap: 6, color: R, m: 'paint'}); }
      for (let x = -L / 2; x < L / 2; x += 12) B.box('paint', '#e8c23a', 6, .04, .3, x, y, 0);
      for (let x = -L / 2 + 20; x < L / 2; x += 60) for (const z of [-12.8, 12.8]) lamp(B, x, y, z, 6);
      traffic(group, {y: y + .02, z: -4.2, x0: -L / 2, x1: L / 2, n: 14, speed: 13}); traffic(group, {y: y + .02, z: 4.2, x0: -L / 2, x1: L / 2, n: 14, speed: -12});
    }
    for (const z of [-13.6, 13.6]) { B.box('paint', R, span + side * 2, 1.4, 1.4, 0, deck + 3, z); B.box('paint', R, span + side * 2, 1.2, 1.2, 0, deck - 7, z); for (let x = -span / 2 - side; x < span / 2 + side; x += 24) { B.beam('paint', R, [x, deck - 6.4, z], [x + 12, deck + .4, z], .6); B.beam('paint', R, [x + 12, deck + .4, z], [x + 24, deck - 6.4, z], .6); } }
    for (const z of [-14, 14]) {
      const main = x => deck + 5 + (H - deck - 5) * Math.pow(x / (span / 2), 2);
      const pts = []; for (let x = -span / 2; x <= span / 2; x += 40) pts.push([x, main(x), z]);
      tube(group, pts, 1.6, R, {seg: 96});
      for (const s of [-1, 1]) tube(group, [[s * span / 2, H, z], [s * (span / 2 + side / 2), deck + 56, z], [s * (span / 2 + side), deck + 2, z]], 1.6, R, {seg: 30, tension: .2});
      for (let x = -span / 2 + 24; x < span / 2; x += 24) B.beam('paint', R, [x, deck + 2, z], [x, main(x), z], .32);
    }
    if (B.bare) return;
    for (const s of [-1, 1]) { const x = s * (span / 2 + side + 110); rock(B, '#8a8258', 130, x + s * 30, -40, -40, 1.1, .9, 1.4); rock(B, '#76804c', 100, x + s * 90, -20, 110, 1.2, .8, 1); B.box('ashlar', '#b9b2a4', 80, deck, 50, x - s * 110, 0, 0); }
    B.box('paint', '#e6e8ea', 120, 16, 22, 120, 0, 130); B.box('paint', '#b53a2e', 126, 6, 23, 120, 0, 130); B.box('glass', '#e8e8e8', 18, 22, 18, 70, 16, 130);
  },
  empire(B, group) {
    const S = '#e2d6bc';
    const t = (w, h, d, y) => { tower(B, S, w, h, d, y); B.box('soft', '#c9bc9c', w + 1.2, 1.6, d + 1.2, 0, y + h - .8, 0); for (let k = -w / 2 + 4; k < w / 2; k += 8) for (const s of [-1, 1]) B.box('soft', '#efe6d0', 1.3, h, 1, k, y, s * (d / 2 + .3)); };
    t(129, 24, 57, 0); t(92, 60, 50, 24); t(74, 20, 46, 84); t(64, 172, 42, 104); t(52, 40, 36, 276); t(40, 26, 30, 316); t(30, 30, 24, 342); B.box('soft', '#c9bc9c', 22, 9, 18, 0, 372, 0);
    B.cyl('soft', '#b9bec4', 6, 8, 30, 0, 381, 0, 16); for (let i = 0; i < 4; i++) B.box('soft', '#d8dde2', 1.2, 26, 20, 0, 381, 0, i * Math.PI / 4); B.dome('soft', '#b9bec4', 6, 0, 411, 0, 1);
    B.cyl('paint', '#8f949a', 1, 2, 18, 0, 416, 0, 8); B.cyl('paint', '#c04a3a', .35, .6, 9, 0, 434, 0, 6);
    city(B, 200, 135, 330, 110);
    if (B.bare) return;
    if (B.walk) traffic(group, {y: .14, z: 56, x0: -120, x1: 120, n: 6, speed: 7, old: true, colors: ['#22242a', '#4a2a24', '#2a3a2e', '#e8c13a']});
    /* the 86th-floor terrace */
    B.box('ashlar', '#cfc4a8', 51, .2, 35, 0, 316.62, 0);
    rail(B, [[-25.6, 316.8, -17.6], [25.6, 316.8, -17.6], [25.6, 316.8, 17.6], [-25.6, 316.8, 17.6], [-25.6, 316.8, -17.6]], {h: 1.5, gap: 1.5, color: '#b9a878'});
    /* the street: asphalt, kerbs, lamps, period cars */
    B.box('asphalt', '#86888d', 260, .1, 190, 0, .02, 0);
    B.box('ashlar', '#c9c2b0', 150, .25, 76, 0, .06, 0);
    for (let x = -120; x <= 120; x += 9) B.box('paint', '#e8e2c8', 4, .03, .25, x, .13, 52);
    for (let x = -72; x <= 72; x += 18) { lamp(B, x, .3, 36.5, 5); lamp(B, x, .3, -36.5, 5); }
    for (const [x, c] of [[-52, '#22242a'], [-30, '#6a2a24'], [18, '#22242a'], [44, '#e8c13a']]) car(B, x, .12, 42, Math.PI / 2, c, true);
  },
  hoover(B, group) {
    const C = '#d6cfc0';
    /* the arch curves towards the reservoir (-z) */
    const R = 185, half = 1.04;
    for (let i = -20; i <= 20; i++) {
      const a = i / 20 * half, x = Math.sin(a) * R, z = R - 48 - Math.cos(a) * R, k = 1 - Math.pow(Math.abs(i) / 20, 3) * .62, h = 221;
      for (let s = 0; s < 8; s++) { const t = s / 8, thick = 100 - 86 * Math.pow((s + .5) / 8, .7); const depth = thick * k; if (h * t < h * (1 - k) * .8) continue; B.box('plaster', C, R * half / 20 * (1 - depth * .5 / R) + .8, h / 8 + .2, depth, x - Math.sin(a) * depth / 2, h * t, z + Math.cos(a) * depth / 2, -a); }
      B.box('ashlar', '#bfb7a6', R * half / 20 + 1.2, 3, 16, x - Math.sin(a) * 6, h, z + Math.cos(a) * 6, -a);
      if (!B.bare) for (const d of [-1.9, 13.9]) { const px = x - Math.sin(a) * d, pz = z + Math.cos(a) * d, ux = Math.cos(a) * R * half / 40, uz = Math.sin(a) * R * half / 40; B.box('plaster', '#d8d0bc', R * half / 20 + .6, .95, .5, px, h + 3, pz, -a); if (i % 4 === 0 && d > 0) lamp(B, px - ux * .2, h + 3, pz - uz * .2, 4); }
    }
    for (const x of [-60, -30, 30, 60]) { const a = Math.asin(x / R), z = R - 48 - Math.cos(a) * R; B.box('ashlar', '#cfc6b2', 11, 40, 11, x, 205, z - 5); }
    for (const s of [-1, 1]) { B.box('plaster', '#cfc7b6', 24, 34, 110, s * 46, 0, 62); for (let k = 16; k < 112; k += 12) B.box('plain', '#4a4034', .4, 12, 5, s * 34, 14, k); }
    if (B.bare) return;
    /* the two ends of the crest road, on the canyon walls */
    for (const s of [-1, 1]) { const a = s * half, x = Math.sin(a) * R, z = R - 48 - Math.cos(a) * R; B.box('rock', '#96644a', 46, 224, 46, x + s * 27, 0, z - 4); B.box('ashlar', '#bfb7a6', 40, .3, 30, x + s * 20, 223.8, z + 3); for (const [dx, dz] of [[24, -4], [36, 6]]) car(B, x + s * dx, 224.1, z + dz, s * 1.2, '#2a3a2e', true); }
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { rock(B, ['#a9745a', '#96644a', '#b5825e'][k % 3], 62, s * (205 + (k % 3) * 24), 30 + (k % 2) * 40, -190 + k * 55, 1, 1.5 + (k % 3) * .25, .9); rock(B, '#8a5a44', 40, s * (168 + (k % 2) * 14), 8, -150 + k * 48, 1, 1.1, 1); }
    group.add(water(330, 260, 0, 190, -210, '#2f7a8c')); group.add(water(150, 420, 0, 5, 200, '#3a7f7a'));
    B.box('rock', '#96644a', 420, 4, 800, 0, -4, 0);
  },
  sydney(B, group) {
    const W = '#f6f2e8';
    if (!B.bare) group.add(water(700, 700, 0, -1, 0, '#2f6f96'));
    B.box('ashlar', '#c89c82', 100, 8, 170, 0, -1, -4); B.box('ashlar', '#d3a98e', 120, 4, 40, 0, -1, -100); flight(B, 'ashlar', '#d9b49a', [0, 3, -112], [0, 7, -89], 92, .28, -1);
    if (!B.bare) {
      B.box('ashlar', '#d3a98e', 120, 4, 26, 0, -1, -123); B.box('ashlar', '#c9b49c', 96, 8, 30, 0, -1, 96);
      flight(B, 'ashlar', '#d9b49a', [0, 3, 111], [0, 7, 111.1], 20, .28, -1);
      for (const x of [-48, 48]) for (let z = -80; z <= 108; z += 14) lamp(B, x, 7, z, 3.6);
      for (const s of [-1, 1]) rail(B, [[s * 49.4, 7, -84], [s * 49.4, 7, 80], [s * 47, 7, 110]], {gap: 3, color: '#5a5048'});
      rail(B, [[-47, 7, 110.6], [47, 7, 110.6]], {gap: 3, color: '#5a5048'});
      for (let x = -36; x <= 36; x += 18) { B.cyl('plain', '#d9c8ac', 1.3, 1.3, .9, x, 7, 92, 12); B.cyl('cloth', '#2f5f8a', 2.6, .1, .7, x, 9.4, 92, 8); B.cyl('metal', '#5a5048', .08, .08, 2.6, x, 7, 92, 6); }
      city(B, 90, 340, 480, 130, (x, z) => z < -140);
    }
    /* each shell is a pair of pointed curved surfaces, after the single-sphere idea */
    const shell = (x, z, h, len, w, dir) => {
      const N = 12, M = 8, at = (u, v, side) => {
        const ridgeY = 7 + h * Math.sin(u * Math.PI / 2), ridgeZ = z + dir * len * (u * u * .9 + u * .1);
        const baseZ = z + dir * len * .34 * u, baseY = 7;
        const bulge = Math.sin(v * Math.PI / 2);
        return [x + side * w * bulge * (1 - u * u * .92), ridgeY + (baseY - ridgeY) * v * v, ridgeZ + (baseZ - ridgeZ) * v];
      };
      for (const side of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = at(i / N, j / M, side), b = at((i + 1) / N, j / M, side), c = at((i + 1) / N, (j + 1) / M, side), d = at(i / N, (j + 1) / M, side); const col = j % 2 ? '#efe9da' : W; B.quad('plaster', col, a, b, c, d); B.quad('plaster', col, d, c, b, a); }
      B.tri('glass', '#6d8a94', [at(0, 1, -1), at(0, 0, 1), at(0, 1, 1)]);
      for (const side of [-1, 1]) B.beam('soft', '#d9d2c0', at(0, 0, side), at(0, 1, side), .6);
    };
    for (const [x, k] of [[-24, 1], [22, .82]]) { shell(x, -34 * k, 54 * k, 40 * k, 19 * k, 1); shell(x, -2, 43 * k, 32 * k, 16 * k, 1); shell(x, 28, 32 * k, 24 * k, 12 * k, 1); shell(x, -46 * k, 26 * k, 24 * k, 12 * k, -1); }
    shell(-32, -70, 16, 16, 8, 1); shell(-32, -74, 11, 11, 7, -1);
    if (B.bare) return;
    for (let i = 0; i < 9; i++) figure(B, B.r.pick(['#a9432f', '#3f6f8a', '#b9883a']), B.r.range(-46, 46), 7, B.r.range(48, 76), 1.7);
    B.boat(95, -1.6, 60, 1.2, 30, '#e8e4da'); B.boat(-110, -1.6, -20, .4, 18, '#e8e4da', '#ffffff');
  },
  cntower(B) {
    const C = '#d3cec2';
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; for (let s = 0; s < 17; s++) { const t = s / 17, r = 30 * Math.pow(1 - t, 1.8) + 6; B.box('plaster', C, r, 20.2, 7 - t * 3, Math.cos(a) * r / 2, s * 19.7, Math.sin(a) * r / 2, -a); } }
    prism(B, 'plaster', '#c4beb0', [8], 6, 340, 0, 0, 0);
    B.lathe('soft', '#e8e6e0', [[7, 0], [18, 6], [20, 10], [17, 14], [13, 20], [8, 24]], 0, 330, 0, 32); B.cyl('glass', '#9ab0c4', 19, 19.6, 6, 0, 340, 0, 32); B.cyl('paint', '#e0dcd2', 14, 17, 3, 0, 346, 0, 32);
    B.cyl('plaster', C, 4.6, 6, 98, 0, 349, 0, 12); B.lathe('soft', '#e8e6e0', [[4.6, 0], [9, 3], [8.6, 8], [4, 10]], 0, 442, 0, 24); B.cyl('glass', '#9ab0c4', 8.8, 8.8, 3, 0, 446, 0, 24);
    B.cyl('paint', '#e8e8e8', 1.6, 3.6, 60, 0, 452, 0, 8); B.cyl('paint', '#c04a3a', .7, 1.4, 41, 0, 512, 0, 6);
    if (!B.bare) {
      terrace(B, 354.6, 19.5, {inner: 4.6, sides: 36, color: '#a9a69e'});
      B.box('ashlar', '#c9c2b0', 200, .2, 200, 0, .02, 0);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; lamp(B, Math.cos(a) * 44, .2, Math.sin(a) * 44, 4); if (i % 2 === 0) B.tree(Math.cos(a) * 58, Math.sin(a) * 58, 7, '#5d8440'); }
    }
    city(B, 170, 90, 320, 150); if (!B.bare) B.dome('soft', '#e8e8ea', 55, -100, 0, 60, .5);
  },
  petronas(B) {
    const G = '#c9d8e6', Sv = '#e8edf2';
    const star = R => [R, R * .84];
    for (const x of [-37, 37]) {
      let y = 0;
      for (const [r, h] of [[24, 250], [22, 55], [19, 38], [15.5, 30], [12, 22]]) { prism(B, 'glass', G, star(r), 16, h, x, y, 0, Math.PI / 8); y += h; prism(B, 'soft', Sv, star(r + .8), 16, 2, x, y - 2, 0, Math.PI / 8); }
      for (let yy = 8; yy < 246; yy += 8) prism(B, 'soft', Sv, star(24.5), 16, .7, x, yy, 0, Math.PI / 8);
      for (const [r, h] of [[9, 8], [7, 7], [5, 6]]) { prism(B, 'soft', Sv, [r], 8, h, x, y, 0); y += h; }
      B.cone('soft', Sv, 4, 16, x, y, 0, 12); B.cyl('paint', '#cfd6de', .5, 1.4, 34, x, y + 10, 0, 8); for (let k = 0; k < 4; k++) B.ball('paint', Sv, 2.2 - k * .4, x, y + 16 + k * 6, 0);
      B.cyl('glass', G, 11, 11, 170, x + Math.sign(x) * 20, 0, 0, 16); B.cone('soft', Sv, 11, 6, x + Math.sign(x) * 20, 170, 0, 16);
    }
    /* the two-storey skybridge and its arch-like legs */
    if (!B.walk) B.box('glass', G, 30, 9, 5.6, 0, 168, 0);
    else {
      B.box('ashlar', '#6a7686', 28, .12, 5.4, 0, 168, 0);
      for (const z of [-2.85, 2.85]) { for (let x = -14; x <= 14; x += 2) B.box('metal', Sv, .14, 9, .16, x, 168, z); for (const yy of [169.1, 172.4]) B.beam('metal', Sv, [-14, yy, z], [14, yy, z], .07); }
      for (const z of [-2.9, 2.9]) B.box('paint', '#3a4656', 28, .35, .1, 0, 168.1, z);
      for (let x = -12; x <= 12; x += 6) B.box('paint', '#fff1c4', 1.4, .08, .5, x, 176.8, 0);
    }
    B.box('soft', Sv, 30, 1, 6.4, 0, 177, 0); B.box('soft', Sv, 30, 1, 6.4, 0, 167, 0);
    for (const s of [-1, 1]) B.beam('soft', Sv, [s * 15, 121, 0], [s * 1.5, 167, 0], 1.1);
    if (B.bare) return;
    B.box('ashlar', '#d3cbb8', 190, 1.4, 120, 0, 0, 0); B.box('glass', '#d8cfc0', 130, 22, 40, 0, 0, -44);
    B.box('plain', '#4f93a3', 90, .3, 40, 0, 1.5, 68);
    for (let x = -90; x <= 90; x += 15) { B.palm(x, 96, 11, 1); }
    city(B, 150, 150, 330, 130, (x, z) => z < 110 || Math.abs(x) > 130);
  },
  millau(B, group) {
    const W = '#eef0f2', C = '#cfcbc0', deck = 250, n = 7, span = 342, L = 2460;
    const hill = (x, z, r, h, c) => B.lathe('grass', c, [[r, 0], [r * .75, h * .45], [r * .5, h * .8], [r * .2, h * .98], [0, h]], x, -2, z, 14);
    const piers = [155, 190, 245, 230, 195, 130, 80].map(h => h);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + 204 + span * i + 0, top = deck, h = piers[i], base = top - h;
      if (base > 4 && !B.bare) hill(x, 0, 90 + base, base + 3, '#6f8448');
      B.taper('plaster', C, 24, h * .66, 16, 17, 11, x, base, 0);
      for (const k of [-6, 6]) B.taper('plaster', C, 5.6, h * .34, 10, 4, 9, x + k * .8, base + h * .66, 0);
      B.taper('paint', W, 9, 87, 5, 2.6, 2, x, deck + 4, 0);
      for (let c = 1; c <= 11; c++) for (const s of [-1, 1]) B.beam('paint', '#dfe3e8', [x, deck + 40 + c * 4.2, 0], [x + s * c * 14.6, deck + 4, 0], .55);
    }
    B.box('paint', '#7d858e', L, 4.4, 32, 0, deck, 0); B.box('paint', W, L, 1, 32.6, 0, deck - 1, 0); for (const z of [-16, 16]) B.box('paint', W, L, 3, .4, 0, deck + 4.4, z);
    if (B.bare) return;
    { const y = deck + 4.4;
      for (let x = -L / 2; x < L / 2; x += 14) for (const z of [-7, 7]) B.box('paint', '#f4f4f0', 6, .04, .25, x, y, z);
      B.box('paint', '#c9ccd2', L, .9, .5, 0, y, 0);
      for (const z of [-11.5, 11.5]) rail(B, [[-L / 2, y, z], [L / 2, y, z]], {h: 1.1, gap: 8, color: '#dfe3e8', m: 'paint'});
      traffic(group, {y: y + .02, z: -4, x0: -L / 2, x1: L / 2, n: 14, speed: 24}); traffic(group, {y: y + .02, z: 4, x0: -L / 2, x1: L / 2, n: 14, speed: -23}); }
    for (const s of [-1, 1]) { hill(s * (L / 2 + 330), 40, 560, deck + 4, '#7d8f52'); hill(s * (L / 2 + 150), -500, 460, deck - 40, '#6f8448'); hill(s * (L / 2), 600, 420, deck - 80, '#86935a'); }
    for (let i = 0; i < 420; i++) { const x = B.r.range(-L / 2, L / 2), z = B.r.range(60, 520) * (i % 2 ? 1 : -1); B.ball('soft', B.r.pick(['#4c7234', '#5d8440', '#3b5f2c']), B.r.range(6, 13), x, 3, z, 1.3, .8, 1.3, 0); }
    group.add(water(70, 1400, 40, 1, 0, '#3f7a80'));
    for (let i = 0; i < 26; i++) B.box('plaster', '#e8dcc2', 18, B.r.range(8, 16), 12, B.r.range(100, 420), 0, B.r.range(70, 260), B.r());
  },
  burj(B, group) {
    const G = '#c4d6e6', S = '#eef2f6';
    const tiers = 27;
    for (let i = 0; i < tiers; i++) {
      const y = i * 22.4, t = i / tiers;
      for (let w = 0; w < 3; w++) {
        const a = w / 3 * TAU + Math.PI / 2;
        /* one wing steps back at a time, spiralling upwards */
        const len = 48 * (1 - Math.max(0, i - w * 1) / (tiers - 2) * .96);
        if (len < 6) continue;
        const width = 19 - t * 9;
        B.box('glass', G, len, 22.4, width, Math.cos(a) * len / 2, y, Math.sin(a) * len / 2, -a);
        B.cyl('glass', G, width / 2, width / 2, 22.4, Math.cos(a) * len, y, Math.sin(a) * len, 12);
        B.cyl('soft', S, width / 2 + .7, width / 2 + .7, 1.2, Math.cos(a) * len, y + 21.4, Math.sin(a) * len, 12);
      }
      prism(B, 'glass', G, [13 - t * 7], 6, 22.4, 0, y, 0);
    }
    B.cyl('glass', G, 4.4, 6, 50, 0, 604, 0, 12); B.cyl('paint', S, 3, 4.4, 60, 0, 654, 0, 12); B.cyl('paint', S, 1.4, 3, 60, 0, 714, 0, 10); B.cyl('paint', S, .35, 1.4, 54, 0, 774, 0, 6);
    if (!B.bare) group.add(water(260, 120, -40, .6, 150, '#3f96b0'));
    if (!B.bare) {
      terrace(B, 448.4, 30, {inner: 6, sides: 40, color: '#b9b6ae'});
      B.box('ashlar', '#d9ccb0', 260, .2, 190, 0, .02, -5);
      for (let x = -110; x <= 110; x += 16) { B.palm(x, 82, 9, .5); lamp(B, x + 8, .2, 80, 4.2); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; B.palm(Math.cos(a) * 72, Math.sin(a) * 66, 10, .8); }
    }
    city(B, 220, 150, 470, 190, (x, z) => !(z > 80 && z < 220 && Math.abs(x + 40) < 160));
  },
};
