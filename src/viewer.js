/* Turn-around viewer for one model at true scale. */
import * as THREE from 'three';
import {Builder, sky, V, TAU} from './kit.js';
import {MODELS, FRAME} from './models/index.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const GROUND = {sand: ['dirt', '#c39a68'], grass: ['grass', '#90a860'], stone: ['dirt', '#c3bbab'], none: null};

export class Viewer {
  constructor({alpha = false} = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({antialias: true, alpha, logarithmicDepthBuffer: true, powerPreference: 'high-performance'});
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    r.domElement.className = 'gl';
    this.camera = new THREE.PerspectiveCamera(42, 1, 1, 20000);
    this.auto = true; this.t = 0; this.updates = [];
    this.bindInput();
    this.ro = new ResizeObserver(() => this.resize());
  }
  stage(R, {sunDir = [.45, .7, .55], shadow = R * 1.3, hemi = 1.5} = {}) {
    this.clear();
    const scene = this.scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#dbeaff', '#a08660', hemi));
    const sun = new THREE.DirectionalLight('#fff1d4', 2.3), sd = V(...sunDir).normalize();
    sun.position.copy(sd).multiplyScalar(R * 4); sun.castShadow = true;
    const big = Math.min(screen.width, screen.height) >= 700; sun.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
    const c = sun.shadow.camera; c.left = -shadow; c.right = shadow; c.top = shadow; c.bottom = -shadow; c.near = R; c.far = R * 8; c.updateProjectionMatrix();
    sun.shadow.bias = -.0004; sun.shadow.normalBias = R * .0016;
    scene.add(sun); this.sun = sun;
    this.sky = sky('#4f94dc', '#e9e2d0', sunDir); this.sky.scale.setScalar(R * 12 / 900); scene.add(this.sky);
    scene.fog = new THREE.Fog('#e4ddcb', R * 7, R * 16);
    return scene;
  }
  build(id, {bare = false, group} = {}) {
    group = group || new THREE.Group();
    const B = new Builder(); B.bare = bare;
    MODELS[id](B, group);
    B.finish(group);
    return group;
  }
  load(id) {
    const [R, H, gname, yaw] = FRAME[id];
    const scene = this.stage(Math.max(R, H * .6), {shadow: Math.max(R, H * .8) * 1.35});
    const group = this.build(id); scene.add(group); this.group = group;
    const g = GROUND[gname];
    if (g) { const B = new Builder(); B.add(new THREE.CircleGeometry(Math.max(R, H) * 14, 48).rotateX(-Math.PI / 2), g[0], g[1], 0, id === 'hoover' ? -4.5 : -.35, 0, 0, 0, 0, 0); B.finish(scene); }
    scene.traverse(o => { if (o.userData.update) this.updates.push(o.userData.update); });
    this.R = R; this.H = H; this.home = {yaw, pitch: id === 'potala' || id === 'redeemer' ? .16 : .34};
    this.reset();
    this.renderer.shadowMap.needsUpdate = true;
  }
  reset() {
    this.yaw = this.home.yaw; this.pitch = this.home.pitch; this.zoomF = 1;
    this.target = V(0, this.H * .4, 0); this.fit();
  }
  fit() {
    const a = this.camera.aspect || 1, t = Math.tan(this.camera.fov * Math.PI / 360);
    this.dist = Math.max(this.H * .62 / t, this.R * 1.02 / (t * Math.max(.75, a))) * (this.zoomF || 1) * 1.05;
  }
  clear() {
    this.updates = [];
    if (!this.scene) return;
    this.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose?.(); if (o.userData.update || o.material.isShaderMaterial || o.userData.own) o.material.dispose(); } if (o.isDirectionalLight && o.shadow.map) o.shadow.map.dispose(); });
    this.scene = null;
  }
  mount(wrap) { this.wrap = wrap; wrap.prepend(this.renderer.domElement); this.ro.disconnect(); this.ro.observe(wrap); this.resize(); this.start(); }
  unmount() { this.stop(); this.ro.disconnect(); this.renderer.domElement.remove(); this.wrap = null; }
  resize() {
    if (!this.wrap) return;
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.H !== undefined) this.fit();
  }
  place() {
    const c = this.camera, d = this.dist;
    c.near = Math.max(.5, d * .01); c.far = d * 60; c.updateProjectionMatrix();
    c.position.set(this.target.x + Math.sin(this.yaw) * Math.cos(this.pitch) * d, this.target.y + Math.sin(this.pitch) * d, this.target.z + Math.cos(this.yaw) * Math.cos(this.pitch) * d);
    c.lookAt(this.target);
    this.sky.position.copy(c.position);
    this.scene.fog.near = d * 2.2; this.scene.fog.far = d * 9;
  }
  frame(dt) {
    this.t += dt;
    if (this.auto && performance.now() > (this.holdUntil || 0)) this.yaw += dt * .12;
    for (const u of this.updates) u(this.t, dt);
    this.sky.material.uniforms.time.value = this.t;
    this.place();
    this.renderer.render(this.scene, this.camera);
  }
  start() {
    if (this.raf) return;
    let last = performance.now();
    const loop = now => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (document.hidden || !this.scene || !this.wrap) return;
      const box = this.wrap.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  zoom(f) { this.zoomF = clamp((this.zoomF || 1) * f, .18, 2.4); this.fit(); this.holdUntil = performance.now() + 4000; }
  bindInput() {
    const el = this.renderer.domElement, pts = new Map(); let pinch = 0;
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
    const up = e => { pts.delete(e.pointerId); pinch = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointermove', e => {
      const prev = pts.get(e.pointerId); if (!prev) return;
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
      pts.set(e.pointerId, [e.clientX, e.clientY]); this.holdUntil = performance.now() + 5000;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(pinch / d); pinch = d; return; }
      this.yaw -= dx * .007; this.pitch = clamp(this.pitch + dy * .005, .02, 1.45);
    });
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)); }, {passive: false});
  }
  /* a still picture: a card thumbnail, or (bare) a side-view cut-out for the size chart */
  snapshot(id, w, h, view) {
    this.load(id); if (view) { this.yaw = view.yaw; this.pitch = view.pitch; this.zoomF = view.zoom; this.target.y = this.H * view.aim; }
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fit();
    for (const u of this.updates) u(3, .1);
    this.place(); this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/jpeg', .85);
  }
  cutout(id, maxH = 700) {
    const scene = this.stage(FRAME[id][0], {shadow: 1});
    const g = this.build(id, {bare: true}); scene.add(g); scene.remove(this.sky); scene.fog = null;
    const remove = []; g.traverse(o => { if (o.userData.update) remove.push(o); }); remove.forEach(o => o.parent.remove(o));
    const box = new THREE.Box3().setFromObject(g), size = box.getSize(V()), mid = box.getCenter(V());
    const yaw = ({hoover: 0, millau: 0, goldengate: 0, petra: 0, abusimbel: 0, moai: 0, colossus: 0, liberty: 0, redeemer: 0, greatwall: 0, sydney: Math.PI / 2})[id] ?? .42;
    const half = Math.abs(Math.cos(yaw)) * size.x / 2 + Math.abs(Math.sin(yaw)) * size.z / 2;
    const bottom = Math.max(0, box.min.y), top = box.max.y, H = top - bottom;
    let hh = maxH, ww = Math.round(maxH * half * 2 / H); if (ww > 1400) { hh = Math.round(hh * 1400 / ww); ww = 1400; }
    const cam = new THREE.OrthographicCamera(-half, half, H / 2, -H / 2, 1, 40000);
    cam.position.set(mid.x + Math.sin(yaw) * 8000, (bottom + top) / 2, mid.z + Math.cos(yaw) * 8000); cam.lookAt(mid.x, (bottom + top) / 2, mid.z);
    this.renderer.setPixelRatio(1); this.renderer.setSize(ww, hh, false); this.renderer.setClearColor(0x000000, 0);
    this.renderer.render(scene, cam);
    return {url: this.renderer.domElement.toDataURL('image/png'), h: H, w: half * 2};
  }
}
