/* The walk-in world: you stand at the wonder, with people, weather, sound, a guide and a part to play. */
import * as THREE from 'three';
import {Builder, mat, water, rng, hills} from '../kit.js';
import {MODELS} from '../models/index.js';
import {$, esc, T1, P, lang, store} from '../util.js';
import {Atmosphere, WEATHER, skyState} from './sky.js';
import {Sound} from './audio.js';
import {Solid} from './solid.js';
import {Person, personMat, tool} from './people.js';
import {Human, loadPeople, peopleReady} from './human.js';
import {scatter, sway, animal, flock} from './nature.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const turnTo = (a, b, k) => a + ((((b - a) + Math.PI) % TAU + TAU) % TAU - Math.PI) * Math.min(1, k);
const EVN = [['已证实', 'Established'], ['很可能', 'Likely'], ['有争论', 'Debated'], ['想象复原', 'Imagined']];
const B2 = ([zh, en]) => lang() === 'en' ? esc(en) : lang() === 'zh' ? esc(zh) : `${esc(zh)}<small>${esc(en)}</small>`;

export class Walk {
  constructor(site) {
    this.site = site;
    const el = this.el = document.createElement('div'); el.className = 'walk';
    el.innerHTML = `<div class="wcv"></div><div class="wlabels"></div><div class="wfade"></div>
      <div class="wtop"><button type="button" data-a="close" aria-label="${T1('关闭', 'Close')}">✕</button><div class="wtitle"></div><button type="button" data-a="sound" aria-label="${T1('声音', 'Sound')}">🔊</button><button type="button" data-a="full" aria-label="${T1('全屏', 'Expand')}">⛶</button></div>
      <div class="wtools"><button type="button" data-a="guide">🧭<span>${T1('导览', 'Tour')}</span></button><button type="button" data-a="role">🎭<span>${T1('角色', 'Role')}</span></button><button type="button" data-a="time">🕒<span>${T1('昼夜', 'Time')}</span></button><button type="button" data-a="weather">⛅<span>${T1('天气', 'Weather')}</span></button><button type="button" data-a="view">👁<span>${T1('视角', 'View')}</span></button><button type="button" data-a="info">ℹ️<span>${T1('真假', 'Real?')}</span></button></div>
      <div class="wtask" hidden></div><div class="wsheet" hidden></div><div class="wcard" hidden></div><div class="wtoast" hidden></div>
      <div class="wstick"><i></i></div>
      <div class="wbtns"><button type="button" class="wact" data-a="act" hidden></button><button type="button" data-a="jump">⤒<span>${T1('跳/爬', 'Jump')}</span></button><button type="button" data-a="run" aria-pressed="false">🏃<span>${T1('跑', 'Run')}</span></button></div>
      <div class="wload"><p>${T1('正在搭建世界…', 'Building the world…')}</p></div>`;
    this.bindUI();
  }
  q(s) { return this.el.querySelector(s); }

  person(spec, seed) { return peopleReady() ? new Human(spec, seed) : new Person(spec, seed); }

  mount(holder, {onClose, onFull} = {}) { this.onClose = onClose; holder.appendChild(this.el); setTimeout(async () => { try { await loadPeople(); if (this.dead || !this.el.isConnected) return; this.build(); this.start(); } catch (e) { console.error(e); this.q('.wload').innerHTML = `<p>${T1('这台设备无法打开 3D 世界。', 'This device could not open the 3D world.')}<br><small>${esc(e.message)}</small></p>`; } }, 60); }

  /* ---------- the world ---------- */
  build() {
    const S = this.site, r = this.r = rng(97);
    const R = this.renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
    this.ratio = Math.min(devicePixelRatio || 1, 1.5); R.setPixelRatio(this.ratio);
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
    R.domElement.className = 'gl'; this.q('.wcv').appendChild(R.domElement);
    const scene = this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, 1, .08, 9000); this.camera.rotation.order = 'YXZ';
    const big = Math.min(screen.width, screen.height) >= 700;
    this.atm = new Atmosphere(scene, R, {size: big ? 4096 : 2048, range: S.shadow || 42});
    this.atm.fogBase = S.fog ?? .0011;
    this.hour = S.hour ?? 10; this.weather = S.weather?.[0] || 'clear'; this.atm.set(this.hour, this.weather);
    const world = this.world = new THREE.Group(); scene.add(world);

    /* the monument itself */
    const model = new THREE.Group(); world.add(model);
    if (S.model) { const B = new Builder(); B.walk = true; MODELS[S.model](B, model); B.finish(model); }
    this.model = model;

    /* ground */
    const G = S.ground || {}, baseY = G.y ?? -.35, hill = G.hill || (() => 0);
    this.terrain = (x, z) => baseY + hill(x, z);
    if (!G.none) {
      const size = G.size || 2600, seg = 150, g = new THREE.PlaneGeometry(2, 2, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), w = p.getZ(i), x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * size / 2, z = Math.sign(w) * Math.pow(Math.abs(w), 1.7) * size / 2; p.setXYZ(i, x, this.terrain(x, z), z); }
      g.computeVertexNormals();
      const B = new Builder(); B.add(g, G.mat || 'dirt', G.color || '#c39a68', 0, 0, 0, 0, 0, 0, 0); B.finish(world);
      world.children[world.children.length - 1].castShadow = false;
    }
    /* extra built things for this place */
    const extra = new THREE.Group(); world.add(extra);
    const ctx = {B: new Builder(), group: extra, r, terrain: this.terrain, walk: this};
    ctx.B.walk = true; S.build?.(ctx); ctx.B.finish(extra);
    for (const w of S.water || []) { const m = water(w.w, w.d, w.x, w.y ?? baseY + .12, w.z, w.color || '#2f7f96'); m.userData.ghost = true; extra.add(m); }
    if (S.hills) hills(scene, S.hills);
    this.updates = []; scene.traverse(o => { if (o.userData.update) this.updates.push(o.userData.update); });

    this.extra = extra; this.resolid();
    this.limit = S.limit || 320;

    /* where you start */
    const sp = S.spawn || [0, 60, 0];
    this.spawn = sp;
    this.pos = V(sp[0], 0, sp[1]); this.pos.y = this.standY(sp[0], sp[1], sp[3]); this.yaw = sp[2] || 0; this.pitch = S.pitch ?? .06; this.vy = 0; this.onGround = true;

    this.plant();
    for (const c of S.crowd || []) this.crowd(...c);
    this.populate();
    this.markers();
    this.lamps();

    this.third = false; this.role = null; this.avatar = null;
    this.sound = new Sound();
    for (const s of S.sounds || []) this.sound.place(s[0], s[1], s[2], s[3]);
    for (const w of S.water || []) this.sound.place(w.sea ? 'sea' : 'water', clamp(this.pos.x, w.x - w.w / 2, w.x + w.w / 2), w.y ?? 0, clamp(this.pos.z, w.z - w.d / 2, w.z + w.d / 2));
    this.q('.wtitle').innerHTML = `<b>${esc(P(S.title))}</b><small>${esc(P(S.when))}</small>`;
    this.q('.wload').hidden = true;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(this.el); this.resize();
    this.toast(T1('左下推动走路，右边拖动看四周，点人物可以聊天。', 'Push at lower left to walk, drag on the right to look, tap a person to talk.'), 6);
  }
  /* what can be stood on and bumped into; rebuilt when the building site changes */
  resolid() { this.solid = new Solid(this.terrain); this.solid.add(this.model); this.solid.add(this.extra); if (this.pos) this.pos.y = Math.max(this.pos.y, this.standY(this.pos.x, this.pos.z, this.pos.y)); }
  standY(x, z, hint) { return this.solid.ground(x, z, hint !== undefined ? hint + 1.6 : this.terrain(x, z) + 2.6); }
  openAt(x, z) { return this.solid.ground(x, z, 1e5) < this.terrain(x, z) + .7; }

  /* vegetation and loose stones, so no ground is left bare */
  plant() {
    const S = this.site, r = rng(31), world = this.world;
    const colliders = [];
    const put = o => {
      const spots = [], n = o.n;
      for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
        let x, z;
        if (o.at) [x, z] = o.at[i % o.at.length];
        else if (o.area) { x = o.area[0] + r.range(-o.area[2], o.area[2]); z = o.area[1] + r.range(-o.area[3], o.area[3]); }
        else { const c = o.c || [0, 0], a = r() * TAU, d = Math.sqrt(r.range((o.r0 || 0) ** 2, (o.r1 || 100) ** 2)); x = c[0] + Math.cos(a) * d; z = c[1] + Math.sin(a) * d; }
        if (!o.at && (o.keep && !o.keep(x, z) || (S.clear && S.clear(x, z)) || Math.hypot(x - this.spawn[0], z - this.spawn[1]) < 3 || !this.openAt(x, z) || (S.water || []).some(w => Math.abs(x - w.x) < w.w / 2 && Math.abs(z - w.z) < w.d / 2))) continue;
        const s = o.s ? r.range(o.s[0], o.s[1]) : r.range(.75, 1.25);
        spots.push([x, o.y ?? this.terrain(x, z) - .04, z, s, r() * TAU]); i++;
        if (['palm', 'tree', 'jungle', 'pine', 'cypress', 'olive', 'blossom'].includes(o.k)) colliders.push([x, this.terrain(x, z), z, .22 * s]);
        if (o.k === 'rock' && s > 1.4) colliders.push([x, this.terrain(x, z), z, .55 * s, .5 * s]);
      }
      if (o.k === 'grass' || o.k === 'flower' || o.k === 'scrub') { const cell = {}; for (const p of spots) (cell[(p[0] > this.spawn[0]) + '' + (p[2] > this.spawn[1])] ||= []).push(p); Object.values(cell).forEach(a => scatter(world, o.k, a, o.tint)); }
      else scatter(world, o.k, spots, o.tint);
    };
    for (const o of S.plants || []) put(o);
    const sx = this.spawn[0], sz = this.spawn[1];
    for (const [k, n, r1, s] of S.floor || [['rock', 260, 110, [.08, .45]], ['scrub', 420, 90, [.6, 1.3]]]) put({k, n, r1, c: [sx, sz * .7], s});
    for (const [x, y, z, rr, h = 3] of colliders) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU, p = [x + Math.cos(a) * rr, z + Math.sin(a) * rr], q = [x + Math.cos(b) * rr, z + Math.sin(b) * rr]; this.solid.push({x: p[0], y, z: p[1]}, {x: q[0], y, z: q[1]}, {x: q[0], y: y + h, z: q[1]}); this.solid.push({x: p[0], y, z: p[1]}, {x: q[0], y: y + h, z: q[1]}, {x: p[0], y: y + h, z: p[1]}); }
  }

  /* a seated crowd on rising rows: a few sculpted sitters, drawn many times */
  crowd(cx, cz, rx, rz, perRow, rows) {
    const r = rng(17), tops = ['#f4f0e6', '#c9bda0', '#a8553a', '#7a8a6a', '#6a5a8a', '#d9a53c', '#3a5a7a', '#8a2f22'];
    const kinds = tops.map((top, i) => { const p = new Person({wear: i % 3 ? 'tunic' : 'robe', top, female: i % 4 === 1, skin: ['#c89068', '#b87e56', '#d09c74', '#8a5530'][i % 4]}, i + 40); p.pose = i % 3 === 2 ? 'cheer' : 'sit'; p.blink = 9; p.update(.001); p.pose = 'sit'; if (i % 3 !== 2) p.update(.001); else { p.update(.001); p.b.hips.position.y = .5; p.b.legL.rotation.x = p.b.legR.rotation.x = -1.5; p.b.shinL.rotation.x = p.b.shinR.rotation.x = 1.5; }
      const geo = p.mesh.geometry.clone(), v = V(); p.mesh.scale.set(1, 1, 1); p.root.updateMatrixWorld(true); p.mesh.skeleton.update(); const pos = geo.attributes.position;
      for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(p.mesh.geometry.attributes.position, k); p.mesh.applyBoneTransform(k, v); pos.setXYZ(k, v.x, v.y, v.z); }
      geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight'); geo.computeVertexNormals(); p.dispose(); return {geo, list: []}; });
    for (let row = 0; row < rows; row++) {
      const n = perRow * 4 + row * 6;
      for (let i = 0; i < n; i++) {
        if (r() < .25) continue; const t = (i + r() * .5) / n * TAU, a = rx + 2.2 + row * 5.6, b = rz + 2.2 + row * 5.3, x = cx + Math.cos(t) * a, z = cz + Math.sin(t) * b;
        const y = this.solid.ground(x, z, 40); if (y < 2) continue;
        kinds[Math.floor(r() * kinds.length)].list.push([x, y - .42, z, Math.atan2(cx - x, cz - z)]);
      }
    }
    const o = new THREE.Object3D();
    for (const k of kinds) { if (!k.list.length) continue; const m = new THREE.InstancedMesh(k.geo, personMat(), k.list.length); k.list.forEach(([x, y, z, ry], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.computeBoundingSphere(); this.world.add(m); }
  }

  /* ---------- people and animals ---------- */
  addNpc(spec, o) {
    const p = this.person(spec, this.npcs.length + 3);
    const n = {p, x: o.x, z: o.z, y: 0, yaw: o.face ?? this.r() * TAU, mode: o.act || 'stroll', home: [o.x, o.z], rad: o.rad ?? 6, path: o.path, pi: 0, wait: this.r() * 3, speed: o.speed || .95, lines: o.lines, li: 0, greet: 0, floor: o.y, job: o.job};
    n.y = this.standY(n.x, n.z, o.y);
    if (o.prop) { p.hold(o.prop); }
    p.pose = ['stroll', 'path', 'guide'].includes(n.mode) ? (o.pose || 'stand') : n.mode === 'idle' ? (o.pose || 'stand') : n.mode;
    this.scene.add(p.root); this.npcs.push(n); return n;
  }
  populate() {
    const S = this.site, r = this.r; this.npcs = []; this.beasts = [];
    for (const g of S.people || []) {
      for (let i = 0; i < (g.n || 1); i++) {
        const spec = typeof g.who === 'function' ? g.who(r, i) : g.who;
        if (spec.child) continue;
        let x, z;
        if (g.pts) [x, z] = g.pts[i % g.pts.length];
        else if (g.path) { const k = Math.floor(i / (g.n || 1) * g.path.length); [x, z] = g.path[k]; }
        else { for (let t = 0; t < 12; t++) { const a = r() * TAU, d = Math.sqrt(r()) * (g.at[2] || 6); x = g.at[0] + Math.cos(a) * d; z = g.at[1] + Math.sin(a) * d; if (this.standY(x, z, g.y) < (g.y ?? this.terrain(x, z)) + .8) break; } }
        const n = this.addNpc(spec, {x, z, act: g.act || (g.path ? 'path' : 'stroll'), path: g.path, rad: g.at?.[2], face: g.face, y: g.y, pose: g.pose, prop: typeof g.prop === 'function' ? g.prop(i) : g.prop, speed: (g.speed || .95) * r.range(.85, 1.15), lines: g.say || S.chat});
        if (g.path) n.pi = (Math.floor(i / (g.n || 1) * g.path.length) + 1) % g.path.length;
      }
    }
    if (S.guide) { const f = V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.guide = this.addNpc(S.guide.who, {x: this.pos.x + f.x * 3.2 + f.z * 1.3, z: this.pos.z + f.z * 3.2 - f.x * 1.3, act: 'guide', y: this.spawn[3]}); this.guide.name = S.guide.name; }
    let k = 1;
    for (const a of S.animals || []) for (let i = 0; i < a.n; i++) {
      const g = animal(a.k, k++); let x, z;
      for (let t = 0; t < 12; t++) { const an = r() * TAU, d = Math.sqrt(r()) * a.at[2]; x = a.at[0] + Math.cos(an) * d; z = a.at[1] + Math.sin(an) * d; if (this.openAt(x, z) || a.y !== undefined) break; }
      g.scale.setScalar(a.s || 1); g.position.set(x, this.standY(x, z, a.y), z); this.scene.add(g);
      this.beasts.push({g, x, z, home: [a.at[0], a.at[1]], rad: a.at[2], yaw: r() * TAU, wait: r() * 6, tx: x, tz: z, v: a.k === 'camel' || a.k === 'elephant' ? .8 : 1, kind: a.k, floor: a.y, still: a.still});
    }
    for (const b of S.birds || [{n: 14, at: [0, 0], r: 60, h: 34}]) { const m = flock(b.n, b.at, b.r, b.h, b.color, b.s); this.scene.add(m); this.updates.push(m.userData.update); }
  }
  moveBody(n, tx, tz, dt, speed, solidR = .28) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz); if (d < .25) return true;
    const want = Math.atan2(dx, dz); n.yaw = turnTo(n.yaw, want, dt * 6);
    const step = Math.min(d, speed * dt * (Math.abs(((want - n.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI) > 1.2 ? .25 : 1));
    let x = n.x + dx / d * step, z = n.z + dz / d * step;
    const q = this.solid.push_out(x, n.y, z, solidR, [.8, 1.3]);
    const y = this.solid.ground(q[0], q[1], n.y + .6);
    if (y < n.y - 1.4) return true;   /* don't walk off ledges */
    const moved = Math.hypot(q[0] - n.x, q[1] - n.z); n.x = q[0]; n.z = q[1]; n.y += (y - n.y) * Math.min(1, dt * 12);
    return moved < step * .2;
  }
  updateNpcs(dt) {
    const px = this.pos.x, pz = this.pos.z;
    for (const n of this.npcs) {
      const d = Math.hypot(n.x - px, n.z - pz), p = n.p;
      p.root.visible = d < 140; p.dist = d;
      if (d > 140) continue;
      let speed = 0; p.look = 0; p.lookPitch = 0;
      const near = d < 3.2 && Math.abs(n.y - this.pos.y) < 1.5;
      if (n.mode === 'guide') {
        if (n.goal) { const done = this.moveBody(n, n.goal[0], n.goal[1], dt, d < 7 ? 2.6 : .6); speed = d < 7 ? 2.2 : .5; if (done) n.goal = null; }
        else {
          const f = [-Math.sin(this.yaw), -Math.cos(this.yaw)], tx = px + f[0] * 2.3 + f[1] * 1.3, tz = pz + f[1] * 2.3 - f[0] * 1.3, far = Math.hypot(tx - n.x, tz - n.z);
          if (d > 18 || Math.abs(n.y - this.pos.y) > 4) { n.x = px + f[0] * 2 + f[1] * 1.2; n.z = pz + f[1] * 2 - f[0] * 1.2; n.y = this.solid.ground(n.x, n.z, this.pos.y + 1); }
          else if (far > 2.2 || d > 4.5) { speed = clamp(far * .9, .9, 4.6); this.moveBody(n, tx, tz, dt, speed); }
          else n.yaw = turnTo(n.yaw, Math.atan2(px - n.x, pz - n.z), dt * 3);
        }
      } else if (near && n.mode !== 'pray' && n.mode !== 'sitfloor') {
        const a = Math.atan2(px - n.x, pz - n.z);
        if (['stroll', 'path', 'idle'].includes(n.mode)) n.yaw = turnTo(n.yaw, a, dt * 4); else p.look = clamp((((a - n.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI), -1, 1);
        if (!n.greet && d < 2.6) { n.greet = 9; if (!this.bubbleBusy(2)) { this.bubble(n, this.site.hello || ['你好！', 'Hello!'], 2.6); if (n.mode !== 'haul' && n.mode !== 'hammer') n.wave = 1.6; } }
      } else if (n.mode === 'stroll') {
        if (n.wait > 0) n.wait -= dt;
        else {
          if (!n.tg) { const a = this.r() * TAU, rr = this.r() * n.rad; n.tg = [n.home[0] + Math.cos(a) * rr, n.home[1] + Math.sin(a) * rr]; n.stuck = 0; }
          speed = n.speed; const blocked = this.moveBody(n, n.tg[0], n.tg[1], dt, speed); n.stuck = blocked ? n.stuck + dt : 0;
          if (Math.hypot(n.tg[0] - n.x, n.tg[1] - n.z) < .4 || n.stuck > .4) { n.tg = null; n.wait = 1 + this.r() * 4; }
        }
      } else if (n.mode === 'path') {
        const t = n.path[n.pi]; speed = n.speed;
        const blocked = this.moveBody(n, t[0], t[1], dt, speed, .2); n.stuck = blocked ? (n.stuck || 0) + dt : 0;
        if (Math.hypot(t[0] - n.x, t[1] - n.z) < .5 || n.stuck > 1.5) { n.pi = (n.pi + 1) % n.path.length; n.stuck = 0; }
      }
      if (n.greet > 0) n.greet -= dt;
      p.speed = speed;
      if (['stroll', 'path', 'idle', 'guide'].includes(n.mode)) p.pose = n.wave > 0 ? 'wave' : n.point > 0 ? 'point' : n.cheer > 0 ? 'cheer' : (n.job || 'stand');
      if (n.wave > 0) n.wave -= dt; if (n.point > 0) n.point -= dt; if (n.cheer > 0) n.cheer -= dt;
      p.root.position.set(n.x, n.y, n.z); p.root.rotation.y = n.yaw;
      if (d < 70) p.update(dt);
    }
    for (const b of this.beasts) {
      const d = Math.hypot(b.g.position.x - px, b.g.position.z - pz); b.g.visible = d < 220; if (d > 220) continue;
      let v = 0;
      if (b.wait > 0) b.wait -= dt;
      else if (!b.still) {
        const dx = b.tx - b.x, dz = b.tz - b.z, l = Math.hypot(dx, dz);
        if (l < .3) { b.wait = 3 + this.r() * 9; const a = this.r() * TAU, rr = this.r() * b.rad; b.tx = b.home[0] + Math.cos(a) * rr; b.tz = b.home[1] + Math.sin(a) * rr; }
        else {
          v = b.v; b.yaw = turnTo(b.yaw, Math.atan2(dx, dz), dt * 2);
          const y0 = b.g.position.y, q = this.solid.push_out(b.x + Math.sin(b.yaw) * v * dt, y0, b.z + Math.cos(b.yaw) * v * dt, .5, [.8]), y = this.solid.ground(q[0], q[1], y0 + .6);
          if (y < y0 - 1 || Math.hypot(q[0] - b.x, q[1] - b.z) < v * dt * .3) { b.tx = b.x; b.tz = b.z; } else { b.x = q[0]; b.z = q[1]; b.g.position.set(b.x, y, b.z); }
        }
      }
      b.g.rotation.y = b.yaw - Math.PI / 2; if (d < 90) b.g.userData.step(this.t, dt, v);
    }
  }

  /* ---------- guide stops, things to use, night lamps ---------- */
  markers() {
    const S = this.site, box = this.q('.wlabels'); this.stops = S.stops || []; this.things = [...(S.things || [])]; this.at = -1;
    this.stopEls = this.stops.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wmark'; b.textContent = i + 1; b.setAttribute('aria-label', P(s.t)); b.onclick = () => this.goStop(i); box.appendChild(b); const y = this.standY(s.p[0], s.p[1], s.p[2]); s.pos = V(...(s.look || [s.p[0], y + 2, s.p[1]])); s.mark = V(s.p[0], y + 2.5, s.p[1]); return b; });
    this.bubbles = [];
    const glow = this.beaconMat = new THREE.MeshBasicMaterial({color: '#ffd257', transparent: true, opacity: .38, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false});
    this.beacon = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 14, 20, 1, true), glow); this.beacon.position.y = -100; this.scene.add(this.beacon);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.7, 1, 28).rotateX(-Math.PI / 2), glow); this.ring.position.y = -100; this.scene.add(this.ring);
  }
  lamps() {
    const list = this.site.lamps || [[this.spawn[0] - 4, this.spawn[1] - 4], [this.spawn[0] + 4, this.spawn[1] - 4], ...this.stops.map(s => [s.p[0] + 2.4, s.p[1], s.p[2]])];
    const L = [], flames = [], B = new Builder(), g = new THREE.Group();
    for (const [x, z, h] of list) {
      const y = this.standY(x, z, h);
      if (this.site.modern) { B.cyl('metal', '#3a4046', .06, .09, 3.4, x, y, z, 8); B.box('metal', '#2a3036', .34, .22, .34, x, y + 3.4, z); flames.push(x, y + 3.38, z); L.push(V(x, y + 3.2, z)); }
      else { B.cyl('wood', '#5a4026', .05, .08, 1.5, x, y, z, 6); B.lathe('metal', '#8a6a3a', [[0, 0], [.16, .02], [.22, .18], [.18, .2]], x, y + 1.5, z, 10); flames.push(x, y + 1.86, z); L.push(V(x, y + 2.1, z)); }
    }
    B.finish(g); this.scene.add(g);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x2 = c.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 31); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.25, 'rgba(255,190,80,.9)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(flames, 3));
    this.flames = new THREE.Points(fg, new THREE.PointsMaterial({map: new THREE.CanvasTexture(c), size: .9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); this.scene.add(this.flames);
    for (const [x, z, h] of this.site.glow || []) { const v = V(x, this.standY(x, z, h) + 4, z); v.indoor = true; L.push(v); }
    this.lampPos = L; this.lights = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffb35c', 0, 26, 1.6); this.scene.add(l); return l; });
  }
  updateLamps() {
    const n = this.atm.state.night, dim = Math.max(n, this.atm.cur.dark - .4);
    this.flames.visible = dim > .15; this.flames.material.opacity = Math.min(1, dim * 1.6) * (.85 + .15 * Math.sin(this.t * 11));
    if ((this.lampT = (this.lampT || 0) + 1) % 30 === 1) { const near = this.lampPos.slice().sort((a, b) => a.distanceToSquared(this.pos) - b.distanceToSquared(this.pos)); this.lights.forEach((l, i) => { if (near[i]) { l.position.copy(near[i]); l.userData.indoor = near[i].indoor; } else l.visible = false; }); }
    this.lights.forEach((l, i) => { l.intensity = l.userData.indoor ? 30 : dim > .15 ? dim * 16 * (.9 + .1 * Math.sin(this.t * 9 + i * 2)) : 0; });
  }

  /* ---------- talk ---------- */
  bubbleBusy(n = 3) { return this.bubbles.length >= n; }
  bubble(n, text, secs = 4) {
    this.bubbles.filter(b => b.n === n).forEach(b => b.t = 0);
    const d = document.createElement('div'); d.className = 'wbub'; d.innerHTML = `${n.name ? `<b>${esc(P(n.name))}</b>` : ''}${B2(text)}`; this.q('.wlabels').appendChild(d);
    this.bubbles.push({n, d, t: secs}); n.p.talk = Math.min(secs, 3);
  }
  talk(n) {
    const S = this.site;
    if (n === this.guide) { const i = this.at < 0 ? this.nearestStop() : (this.at + 1) % this.stops.length; if (this.stops.length) return this.goStop(i, true); }
    const lines = n.lines || [['今天天气不错。', 'Fine day today.']];
    const line = lines[(n.li + this.npcs.indexOf(n)) % lines.length]; n.li++;
    this.bubble(n, line, 5); this.sound.say(lang() === 'en' ? line[1] : line[0], lang() === 'en' ? 'en-US' : 'zh-CN');
    if (this.task?.type === 'talk' && !this.task.met.has(n)) { this.task.met.add(n); this.progress(); }
  }
  nearestStop() { let best = 0, bd = 1e9; this.stops.forEach((s, i) => { const d = Math.hypot(s.p[0] - this.pos.x, s.p[1] - this.pos.z); if (d < bd) { bd = d; best = i; } }); return best; }
  goStop(i, walk) {
    const s = this.stops[i]; if (!s) return; this.at = i; this.closeSheet();
    const y = this.standY(s.p[0], s.p[1], s.p[2]), d = Math.hypot(s.p[0] - this.pos.x, s.p[1] - this.pos.z);
    const face = () => { const dx = s.pos.x - this.pos.x, dz = s.pos.z - this.pos.z, h = Math.hypot(dx, dz); this.aim = {yaw: Math.atan2(-dx, -dz), pitch: clamp(Math.atan2(s.pos.y - this.pos.y - 1.62, h), -.6, .9)}; if (this.guide) { this.guide.point = 3; this.guide.yaw = Math.atan2(dx, dz); } };
    if (walk && d < 45 && Math.abs(y - this.pos.y) < 3) { this.auto = {x: s.p[0], z: s.p[1], done: face, stuck: 0, fail: () => this.jumpTo(s.p[0], s.p[1], y, face)}; if (this.guide) this.guide.goal = [s.p[0] + 1.4, s.p[1] - .6]; }
    else this.jumpTo(s.p[0], s.p[1], y, face);
    this.card(i);
  }
  jumpTo(x, z, y, then) {
    const f = this.q('.wfade'); f.classList.add('on'); this.auto = null;
    setTimeout(() => { this.pos.set(x, y, z); this.vy = 0; this.climb = null; if (this.guide) { this.guide.goal = null; const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); this.guide.x = x + fx * 2.6 - fz * 1.7; this.guide.z = z + fz * 2.6 + fx * 1.7; this.guide.y = this.solid.ground(this.guide.x, this.guide.z, y + 1); } then?.(); f.classList.remove('on'); }, 280);
  }
  card(i) {
    const s = this.stops[i], c = this.q('.wcard'); c.hidden = false;
    c.innerHTML = `<div class="whd"><b>${i + 1}/${this.stops.length} · ${esc(P(s.t))}</b><span class="ev ev${s.ev ?? 0}">${esc(P(EVN[s.ev ?? 0]))}</span><button type="button" data-a="cardx" aria-label="${T1('收起', 'Hide')}">✕</button></div><div class="wbody">${B2(s.d)}</div><div class="wrow"><button type="button" data-a="prev">‹ ${T1('上一站', 'Back')}</button><button type="button" data-a="say">🗣 ${T1('讲给我听', 'Tell me')}</button><button type="button" data-a="next">${T1('带我去下一站', 'Next stop')} ›</button></div>`;
    this.sound.say(lang() === 'en' ? s.d[1] : s.d[0], lang() === 'en' ? 'en-US' : 'zh-CN');
    if (this.guide) this.guide.p.talk = 4;
  }

  /* ---------- roles and tasks ---------- */
  setRole(role) {
    this.closeSheet();
    if (this.avatar) { this.scene.remove(this.avatar.root); this.avatar.dispose(); this.avatar = null; }
    this.role = role; this.task = null; this.held = null; this.beacon.position.y = this.ring.position.y = -100; this.q('.wtask').hidden = true;
    if (!role) { this.third = false; return; }
    this.avatar = this.person(role.wear, 77); this.scene.add(this.avatar.root); this.third = true; this.camDist = 3.6;
    if (role.prop) this.avatar.hold(role.prop);
    const t = role.task;
    if (t) this.task = {...t, i: 0, n: t.n || t.spots?.length || 3, met: new Set(), carrying: false};
    this.progress(true);
    this.toast(P(role.job), 7); this.sound.blip();
  }
  progress(start) {
    const t = this.task, el = this.q('.wtask'); if (!t) { el.hidden = true; return; }
    if (!start && t.type !== 'carry') t.i++;
    if (t.type === 'talk') t.i = t.met.size;
    el.hidden = false;
    if (t.i >= t.n) {
      el.innerHTML = `🎉 ${B2(t.done || ['任务完成！', 'Task done!'])}`; this.beacon.position.y = this.ring.position.y = -100;
      this.sound.chime(this.pos.x, this.pos.y + 2, this.pos.z); this.npcs.forEach(n => { if (Math.hypot(n.x - this.pos.x, n.z - this.pos.z) < 14) n.cheer = 3.5; }); this.task = null; setTimeout(() => { if (!this.task) el.hidden = true; }, 9000); return;
    }
    el.innerHTML = `${esc(P(this.role.name))} · ${esc(P(t.label))} <b>${t.i}/${t.n}</b>`;
    const goal = t.type === 'carry' ? (t.carrying ? t.to : t.from) : t.type === 'talk' ? null : t.spots[t.i % t.spots.length];
    if (goal) { const y = this.standY(goal[0], goal[1], goal[2]); this.goal = V(goal[0], y, goal[1]); this.beacon.position.set(goal[0], y + 7, goal[1]); this.ring.position.set(goal[0], y + .08, goal[1]); if (t.type === 'visit') this.goalR = 2.4; else this.goalR = 1.8; }
    else { this.goal = null; this.beacon.position.y = this.ring.position.y = -100; }
  }
  nearAction() {
    const p = this.pos, t = this.task;
    if (t && this.goal && Math.hypot(p.x - this.goal.x, p.z - this.goal.z) < this.goalR && Math.abs(p.y - this.goal.y) < 2.2) {
      if (t.type === 'carry') return {label: t.carrying ? ['放下', 'Put down'] : ['搬起', 'Pick up'], do: () => { t.carrying = !t.carrying; const a = this.avatar; if (t.carrying) { this.held = a.hold(t.item); this.held.userData.kind = t.item; if (a.b.spine) { a.b.spine.add(this.held); this.held.position.set(0, t.item === 'jar' ? .5 : .16, .33); } this.sound.knock(p.x, p.y + 1, p.z); } else { a.drop(); const m = tool(t.item); m.position.set(this.goal.x + (t.i % 3) * .5 - .5, this.goal.y + .2, this.goal.z + Math.floor(t.i / 3) * .4); this.scene.add(m); this.sound.knock(p.x, p.y, p.z); t.i++; } this.progress(true); }};
      if (t.type === 'use') return {label: t.verb, do: () => { this.acting = {pose: t.anim || 'hammer', t: 1.8}; this.third = true; this.sound[t.sound || 'knock'](this.goal.x, this.goal.y + 1, this.goal.z); setTimeout(() => this.sound[t.sound || 'knock'](p.x, p.y + 1, p.z), 600); this.progress(); }};
      if (t.type === 'visit') { this.sound.blip(); this.progress(); return null; }
    }
    for (const h of this.things) {
      h.y ??= this.standY(h.p[0], h.p[1], h.p[2]);
      if (Math.hypot(p.x - h.p[0], p.z - h.p[1]) < (h.r || 2.4) && Math.abs(p.y - h.y) < 2.2) return {label: h.label, do: () => {
        if (h.to) { const [x, z, y] = h.to; this.jumpTo(x, z, this.standY(x, z, y), () => { if (h.yaw !== undefined) this.yaw = h.yaw; this.pitch = h.pitch ?? -.12; this.sound.blip(); }); }
        h.do?.(this);
        if (h.sound) this.sound[h.sound](h.p[0], h.y + 2, h.p[1]);
        if (h.say) this.toast(P(h.say), 7);
      }};
    }
    let best = null, bd = 2.4;
    for (const n of this.npcs) { const d = Math.hypot(p.x - n.x, p.z - n.z); if (d < bd && Math.abs(p.y - n.y) < 1.5) { bd = d; best = n; } }
    return best ? {label: ['交谈', 'Talk'], do: () => this.talk(best)} : null;
  }

  /* ---------- moving ---------- */
  jump() {
    if (this.climb) return;
    const p = this.pos, fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    /* a ledge right in front? climb it */
    for (const d of [.55, .9]) {
      const x = p.x + fx * d, z = p.z + fz * d, g = this.solid.ground(x, z, p.y + 2.7);
      if (g - p.y > .55 && g - p.y < 2.7 && this.solid.ray(x, g + .15, z, 0, 1, 0, 1.6) >= 1.5 && this.onGround) { this.climb = {t: 0, from: p.clone(), to: V(p.x + fx * (d + .25), g, p.z + fz * (d + .25))}; this.sound.step(this.surface(), 1.2); return; }
    }
    if (this.onGround) { this.vy = 5.4; this.onGround = false; this.sound.step(this.surface(), 1); }
  }
  surface() { const t = this.terrain(this.pos.x, this.pos.z); return this.pos.y > t + .25 ? (this.site.deck || 'stone') : this.weather === 'snow' ? 'snow' : (this.site.surface || 'sand'); }
  move(dt) {
    const k = this.keys;
    let f = -this.stick.y + (k.has('w') || k.has('ArrowUp') ? 1 : 0) - (k.has('s') || k.has('ArrowDown') ? 1 : 0);
    let s = this.stick.x + (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    this.yaw += ((k.has('ArrowLeft') ? 1 : 0) - (k.has('ArrowRight') ? 1 : 0)) * dt * 2;
    const run = this.running || k.has('Shift');
    let speed = run ? (this.site.run || 8.5) : 3.1; if (this.task?.carrying) speed *= .7;
    let m = Math.hypot(f, s); if (m > 1) { f /= m; s /= m; m = 1; }
    if (m > .1) { this.auto = null; this.aim = null; if (this.acting) this.acting.t = 0; }
    let vx = (-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * speed, vz = (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) * speed;
    if (this.auto) {
      const a = this.auto, dx = a.x - this.pos.x, dz = a.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < .5) { this.auto = null; a.done(); }
      else { this.yaw = turnTo(this.yaw, Math.atan2(-dx, -dz), dt * 3); this.pitch += (0 - this.pitch) * dt; const v = Math.min(3, d * 3); vx = dx / d * v; vz = dz / d * v; }
    }
    if (this.aim) { this.yaw = turnTo(this.yaw, this.aim.yaw, dt * 3); this.pitch += (this.aim.pitch - this.pitch) * Math.min(1, dt * 3); if (Math.abs(this.pitch - this.aim.pitch) < .02) this.aim = null; }
    const p = this.pos;
    if (this.climb) {
      const c = this.climb; c.t = Math.min(1, c.t + dt / .7);
      const up = Math.min(1, c.t / .65), fw = Math.max(0, (c.t - .45) / .55);
      p.set(c.from.x + (c.to.x - c.from.x) * fw, c.from.y + (c.to.y - c.from.y) * up, c.from.z + (c.to.z - c.from.z) * fw);
      if (c.t >= 1) { this.climb = null; this.vy = 0; this.onGround = true; }
      this.vel = 1; return;
    }
    const ox = p.x, oz = p.z, n = Math.max(1, Math.ceil(Math.hypot(vx, vz) * dt / .18));
    for (let i = 0; i < n; i++) {
      let x = p.x + vx * dt / n, z = p.z + vz * dt / n;
      [x, z] = this.solid.push_out(x, p.y, z, .34);
      p.x = x; p.z = z;
      if (this.onGround) { const g = this.solid.ground(x, z, p.y + .55); if (g > p.y - .55) p.y = g; else this.onGround = false; }
    }
    const r = Math.hypot(p.x, p.z); if (r > this.limit) { p.x *= this.limit / r; p.z *= this.limit / r; }
    if (!this.onGround) {
      this.vy -= 15 * dt; let y = p.y + this.vy * dt;
      if (this.vy > 0 && this.solid.ray(p.x, p.y + 1.5, p.z, 0, 1, 0, .5) < .3) this.vy = 0;
      const g = this.solid.ground(p.x, p.z, Math.max(p.y, y) + .35);
      if (this.vy <= 0 && y <= g) { y = g; this.onGround = true; if (this.vy < -5) this.sound.step(this.surface(), 1.6); this.vy = 0; }
      p.y = y;
    }
    if (p.y < this.terrain(p.x, p.z) - 6 || (this.site.fall !== undefined && p.y < this.site.fall)) this.jumpTo(this.spawn[0], this.spawn[1], this.standY(this.spawn[0], this.spawn[1], this.spawn[3]));
    this.vel = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 1e-3);
    if (this.onGround && this.vel > .6) { this.stepT = (this.stepT || 0) + dt * this.vel; if (this.stepT > (run ? 2 : 1.45)) { this.stepT = 0; this.sound.step(this.surface(), run ? 1.2 : .8); } }
    if (this.auto) { this.auto.stuck = this.vel < .5 ? this.auto.stuck + dt : 0; if (this.auto.stuck > 1.2) { const a = this.auto; this.auto = null; a.fail(); } }
  }
  place(dt) {
    const c = this.camera, p = this.pos;
    this.eyeY = this.eyeY === undefined || Math.abs(this.eyeY - p.y) > 3 ? p.y : this.eyeY + (p.y - this.eyeY) * Math.min(1, dt * 14);
    const bob = this.onGround && this.vel > .5 && !this.third ? Math.sin((this.bobT = (this.bobT || 0) + dt * this.vel * 4)) * .028 : 0;
    c.rotation.set(this.pitch, this.yaw, 0);
    const head = V(p.x, this.eyeY + (this.role?.wear.child ? 1.2 : 1.62) + bob, p.z);
    if (this.third) {
      const back = V(Math.sin(this.yaw) * Math.cos(this.pitch), -Math.sin(this.pitch) + .12, Math.cos(this.yaw) * Math.cos(this.pitch)).normalize();
      const want = this.camDist || 4.2, hit = this.solid.ray(head.x, head.y, head.z, back.x, back.y, back.z, want + .3), d = Math.max(.6, hit - .3);
      c.position.copy(head).addScaledVector(back, Math.min(want, d));
      c.position.y = Math.max(c.position.y, this.terrain(c.position.x, c.position.z) + .3);
    } else c.position.copy(head);
    const a = this.avatar;
    if (a) {
      a.root.visible = this.third; a.root.position.set(p.x, this.eyeY, p.z);
      const moving = this.vel > .3 && this.onGround;
      a.root.rotation.y = turnTo(a.root.rotation.y, this.acting?.t > 0 && this.goal ? Math.atan2(this.goal.x - p.x, this.goal.z - p.z) : moving ? Math.atan2(p.x - this.lastX, p.z - this.lastZ) || a.root.rotation.y : this.yaw + Math.PI, dt * 10);
      a.speed = moving ? this.vel : 0;
      a.pose = this.acting?.t > 0 ? this.acting.pose : this.climb ? 'cheer' : this.task?.carrying ? 'carry' : this.role.pose || 'stand';
      a.update(dt);
    } else if (this.third) {
      this.site.visitor ||= this.site.guide.who; this.avatar = this.person(this.site.visitor, 5); this.scene.add(this.avatar.root);
      this.role = {name: ['游客', 'Visitor'], wear: this.site.visitor};
    }
    if (this.acting) { this.acting.t -= dt; if (this.acting.t <= 0) this.acting = null; }
    this.lastX = p.x; this.lastZ = p.z;
  }

  frame(dt) {
    this.t = (this.t || 0) + dt;
    if (this.timelapse) { this.hour = (this.hour + dt * .8) % 24; this.atm.set(this.hour); const s = this.el.querySelector('[data-hour]'); if (s) { s.value = this.hour; this.el.querySelector('[data-hourout]').textContent = clock(this.hour); } }
    this.move(dt); this.place(dt);
    this.updateNpcs(dt); sway(this.t);
    for (const u of this.updates) u(this.t, dt);
    this.atm.update(dt, this.pos, this.camera); this.updateLamps();
    this.camera.updateMatrixWorld();
    this.sound.update(dt, this.camera, {weather: this.weather, night: this.atm.state.night, ...(this.site.env || {birds: true})});
    this.ring.scale.setScalar(1 + .14 * Math.sin(this.t * 4));
    this.shadowTick = (this.shadowTick || 0) + 1; if (this.shadowTick % 2 === 0) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.labels(dt);
    if (this.shadowTick % 8 === 0) {
      const a = this.nearAction(), btn = this.q('.wact'); this.action = a; btn.hidden = !a; if (a) { const html = `✋<span>${esc(P(a.label))}</span>`; if (btn.innerHTML !== html) btn.innerHTML = html; }
    }
  }
  labels(dt) {
    const w = this.el.clientWidth, h = this.el.clientHeight, cam = this.camera, v = V();
    const put = (el, pos, far, off = false) => { v.copy(pos); const d = v.distanceTo(cam.position); v.project(cam); const vis = v.z < 1 && Math.abs(v.x) < .95 && v.y < .9 && v.y > -.8 && d < far && !off; el.style.display = vis ? '' : 'none'; if (vis) el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; };
    this.stops.forEach((s, i) => { put(this.stopEls[i], s.mark, 90, Math.hypot(s.p[0] - this.pos.x, s.p[1] - this.pos.z) < 2.5); this.stopEls[i].classList.toggle('on', i === this.at); });
    for (let i = this.bubbles.length - 1; i >= 0; i--) { const b = this.bubbles[i]; b.t -= dt; if (b.t <= 0) { b.d.remove(); this.bubbles.splice(i, 1); continue; } put(b.d, V(b.n.x, b.n.y + 1.95 * b.n.p.k, b.n.z), 40); }
  }
  toast(text, secs = 4) { const t = this.q('.wtoast'); t.textContent = text; t.hidden = false; clearTimeout(this.toastT); this.toastT = setTimeout(() => t.hidden = true, secs * 1000); }
  resize() {
    if (!this.renderer) return;
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    this.camera.fov = clamp(2 * Math.atan(Math.tan(33 * Math.PI / 180) / Math.min(1, w / h * 1.05)) * 180 / Math.PI, 60, 84); this.camera.updateProjectionMatrix();
  }
  start() {
    let last = performance.now(), slow = 0, n = 0;
    const loop = now => {
      this.raf = requestAnimationFrame(loop);
      const raw = (now - last) / 1000, dt = Math.min(.1, raw); last = now;
      if (document.hidden || !this.el.isConnected || this.paused) return;
      this.frame(dt);
      /* keep it smooth on slower phones: lower the drawing resolution */
      slow += raw; if (++n === 90) { if (slow / n > .042 && this.ratio > .75) { this.ratio = Math.max(.75, this.ratio - .25); this.renderer.setPixelRatio(this.ratio); this.resize(); } n = 0; slow = 0; }
    };
    this.raf = requestAnimationFrame(loop);
  }

  /* ---------- controls ---------- */
  full(on = !this.isFull) {
    this.isFull = on; this.el.classList.toggle('full', on); document.documentElement.classList.toggle('walk-full', on);
    const b = this.q('[data-a=full]'); b.textContent = on ? '🗗' : '⛶'; b.setAttribute('aria-label', on ? T1('退出全屏', 'Shrink') : T1('全屏', 'Expand'));
    try { if (on) { const rq = this.el.requestFullscreen || this.el.webkitRequestFullscreen; const x = rq?.call(this.el); x?.catch?.(() => {}); } else if (document.fullscreenElement || document.webkitFullscreenElement) { const x = (document.exitFullscreen || document.webkitExitFullscreen).call(document); x?.catch?.(() => {}); } } catch (e) {}
    setTimeout(() => this.resize(), 80);
  }
  closeSheet() { const s = this.q('.wsheet'); s.hidden = true; s.dataset.k = ''; }
  sheet(k) {
    const s = this.q('.wsheet'); if (!s.hidden && s.dataset.k === k) return this.closeSheet();
    s.dataset.k = k; s.hidden = false; this.q('.wcard').hidden = true;
    const S = this.site, btn = (a, v, label, on) => `<button type="button" data-a="${a}" data-v="${v}" class="${on ? 'on' : ''}">${label}</button>`;
    if (k === 'time') s.innerHTML = `<h4>${T1('一天里的时间', 'Time of day')} <b data-hourout>${clock(this.hour)}</b></h4><input type="range" data-hour min="0" max="24" step="0.25" value="${this.hour}" aria-label="${T1('时间', 'Time')}"><div class="wopts">${[[6.2, ['日出', 'Sunrise']], [12, ['正午', 'Noon']], [17.6, ['黄昏', 'Dusk']], [23, ['夜晚', 'Night']]].map(([h, l]) => btn('hour', h, esc(P(l)))).join('')}${btn('lapse', 1, T1('▶ 时间流动', '▶ Let time run'), this.timelapse)}</div>`;
    if (k === 'weather') s.innerHTML = `<h4>${T1('天气', 'Weather')}</h4><div class="wopts">${(S.weather || ['clear', 'cloudy', 'rain', 'fog']).map(w => btn('wx', w, `${WEATHER[w].icon} ${esc(P(WEATHER[w].name))}`, w === this.weather)).join('')}</div>`;
    if (k === 'role') s.innerHTML = `<h4>${T1('选一个角色加入他们', 'Pick a part and join in')}</h4><div class="wlist">${btn('role', -1, `<b>${T1('自由参观', 'Just look around')}</b><small>${T1('第一人称走动', 'Walk in first person')}</small>`, !this.role)}${(S.roles || []).map((r, i) => btn('role', i, `<b>${esc(P(r.name))}</b><small>${esc(P(r.job))}</small>`, this.role === r)).join('')}</div>`;
    if (k === 'guide') s.innerHTML = `<h4>${T1('跟向导走', 'Tour with the guide')}</h4><div class="wlist">${this.stops.map((x, i) => btn('stop', i, `<b>${i + 1}. ${esc(P(x.t))}</b>`, i === this.at)).join('')}</div>`;
    if (k === 'info') s.innerHTML = `<h4>${T1('哪些是真的？', 'What is real here?')}</h4><p>${B2(S.real)}</p><p class="muted">${B2(['人物、对话和日常场景都是想象的演绎；模型按大致尺寸简化，不是测绘。这是手机浏览器里的 3D 画面，不是实拍照片。', 'People, their words and daily scenes are imagined. Models are simplified to rough true size, not surveys. This is 3D drawn in a phone browser, not photography.'])}</p><div class="wopts">${btn('voice', 1, T1('🗣 语音讲解', '🗣 Spoken guide'), this.sound.voice)}</div>`;
  }
  bindUI() {
    this.keys = new Set(); this.stick = {x: 0, y: 0}; this.aim = null;
    const el = this.el;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b || !el.contains(b) || !this.scene && b.dataset.a !== 'close') return;
      this.sound?.start();
      const a = b.dataset.a, v = b.dataset.v;
      if (a === 'close') { if (this.isFull) this.full(false); else this.destroy(); }
      else if (a === 'full') this.full();
      else if (a === 'sound') { this.sound.mute(this.sound.on); b.textContent = this.sound.on ? '🔊' : '🔇'; }
      else if (a === 'view') { this.third = !this.third; this.toast(this.third ? T1('第三人称：看得到自己', 'Third person: you can see yourself') : T1('第一人称', 'First person'), 2); }
      else if (a === 'guide' || a === 'role' && v === undefined || a === 'time' || a === 'weather' || a === 'info') this.sheet(a);
      else if (a === 'jump') { if (e.detail === 0) this.jump(); }
      else if (a === 'run') { this.running = !this.running; b.setAttribute('aria-pressed', this.running); }
      else if (a === 'act') { this.action?.do(); this.shadowTick = 7; }
      else if (a === 'hour') { this.timelapse = false; this.hour = +v; this.atm.set(this.hour); this.sheet('time'); this.sheet('time'); }
      else if (a === 'lapse') { this.timelapse = !this.timelapse; b.classList.toggle('on', this.timelapse); }
      else if (a === 'wx') { this.weather = v; this.atm.set(undefined, v); el.querySelectorAll('[data-a=wx]').forEach(x => x.classList.toggle('on', x.dataset.v === v)); }
      else if (a === 'role') this.setRole(+v < 0 ? null : this.site.roles[+v]);
      else if (a === 'stop') this.goStop(+v);
      else if (a === 'voice') { this.sound.voice = !this.sound.voice; this.sound.stopTalking(); b.classList.toggle('on', this.sound.voice); }
      else if (a === 'next') this.goStop((this.at + 1) % this.stops.length, true);
      else if (a === 'prev') this.goStop((this.at + this.stops.length - 1) % this.stops.length, true);
      else if (a === 'say') { const s = this.stops[this.at]; if (s) { this.sound.voice = true; this.sound.say(lang() === 'en' ? s.d[1] : s.d[0], lang() === 'en' ? 'en-US' : 'zh-CN'); if (this.guide) this.guide.p.talk = 5; } }
      else if (a === 'cardx') { this.q('.wcard').hidden = true; this.sound.stopTalking(); }
    });
    el.addEventListener('pointerdown', e => { if (e.target.closest('[data-a=jump]') && this.scene) { e.preventDefault(); this.sound.start(); this.jump(); } });
    el.addEventListener('input', e => { if (e.target.matches('[data-hour]')) { this.timelapse = false; this.hour = +e.target.value; this.atm.set(this.hour); el.querySelector('[data-hourout]').textContent = clock(this.hour); } });
    const cv = el.querySelector('.wcv'), stickEl = el.querySelector('.wstick'), knob = stickEl.firstChild, pts = new Map();
    let joy = null, pinch = 0;
    cv.addEventListener('pointerdown', e => {
      if (!this.scene) return; this.sound.start(); e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      const box = cv.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      const info = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now()};
      if (joy === null && x < box.width * .45 && y > box.height * .45) { joy = e.pointerId; info.joy = true; stickEl.style.left = x + 'px'; stickEl.style.top = y + 'px'; stickEl.classList.add('on'); }
      pts.set(e.pointerId, info); this.closeSheet(); pinch = 0;
    });
    cv.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (p.joy) { let jx = (e.clientX - p.x0) / 46, jy = (e.clientY - p.y0) / 46; const l = Math.hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; } this.stick = {x: jx, y: jy}; knob.style.transform = `translate(${jx * 34}px,${jy * 34}px)`; return; }
      const looks = [...pts.values()].filter(q => !q.joy);
      if (looks.length === 2) { const d = Math.hypot(looks[0].x - looks[1].x, looks[0].y - looks[1].y); if (pinch) this.zoom(pinch / d); pinch = d; return; }
      this.yaw += dx * .0052; this.pitch = clamp(this.pitch + dy * .0042, -1.2, 1.45); this.aim = null;
      if (this.auto) this.auto = null;
    });
    const up = e => {
      const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); pinch = 0;
      if (p.joy) { joy = null; this.stick = {x: 0, y: 0}; knob.style.transform = ''; stickEl.classList.remove('on'); stickEl.style.left = stickEl.style.top = ''; }
      if (e.type === 'pointerup' && performance.now() - p.t < 300 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 9) this.tap(e.clientX, e.clientY);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)); }, {passive: false});
    this.onKey = e => {
      if (!this.scene || e.target.closest?.('input,select,textarea') || !document.getElementById('pop')?.hidden) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, down = e.type === 'keydown';
      if (/^Arrow|^[wasd]$|^Shift$/.test(k)) { down ? this.keys.add(k) : this.keys.delete(k); e.preventDefault(); }
      else if (down && k === ' ') { e.preventDefault(); this.jump(); }
      else if (down && k === 'e') { this.action?.do(); }
      else if (down && k === 'v') this.third = !this.third;
      else if (down && k === 'Escape') { if (this.isFull) this.full(false); else this.destroy(); }
    };
    this.onBlur = () => { this.keys.clear(); this.stick = {x: 0, y: 0}; };
    this.onFs = () => { if (this.isFull && !document.fullscreenElement && !document.webkitFullscreenElement && this.wasFs) this.full(false); this.wasFs = !!(document.fullscreenElement || document.webkitFullscreenElement); };
    addEventListener('keydown', this.onKey); addEventListener('keyup', this.onKey); addEventListener('blur', this.onBlur); document.addEventListener('fullscreenchange', this.onFs);
  }
  zoom(f) { if (this.third) this.camDist = clamp((this.camDist || 4.2) * f, 1.6, 30); else { this.camera.fov = clamp(this.camera.fov * f, 30, 88); this.camera.updateProjectionMatrix(); } }
  tap(cx, cy) {
    const box = this.el.getBoundingClientRect(), v = V(); let best = null, bd = 48;
    for (const n of this.npcs) { if (Math.hypot(n.x - this.pos.x, n.z - this.pos.z) > 14) continue; for (const h of [1.55, 1]) { v.set(n.x, n.y + h * n.p.k, n.z).project(this.camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * box.width + box.left - cx, (1 - v.y) / 2 * box.height + box.top - cy); if (d < bd) { bd = d; best = n; } } }
    if (best) return this.talk(best);
    for (const b of this.beasts) { v.copy(b.g.position); v.y += 1; const near = v.distanceTo(this.pos) < 10; v.project(this.camera); if (near && v.z < 1 && Math.hypot((v.x + 1) / 2 * box.width + box.left - cx, (1 - v.y) / 2 * box.height + box.top - cy) < 50) { b.wait = 3; b.yaw = Math.atan2(this.pos.x - b.x, this.pos.z - b.z); this.sound.ctx && this.sound.tone(b.kind === 'cat' ? 700 : b.kind === 'dog' ? 320 : 180, .35, .18, null, 'sawtooth', -60); this.toast(T1('它抬头看着你。', 'It looks up at you.'), 2); return; } }
  }
  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf); this.ro?.disconnect();
    removeEventListener('keydown', this.onKey); removeEventListener('keyup', this.onKey); removeEventListener('blur', this.onBlur); document.removeEventListener('fullscreenchange', this.onFs);
    if (this.isFull) this.full(false); clearTimeout(this.toastT);
    this.sound?.stop(); this.sound?.ctx?.close?.();
    if (this.scene) {
      this.scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLineSegments) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
      for (const n of this.npcs) n.p.dispose();
      this.atm.dispose(); this.scene = null;
    }
    this.renderer?.dispose(); this.renderer?.forceContextLoss?.(); this.el.remove(); this.onClose?.();
  }
}
const clock = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
