/* Sky with sun, moon, stars and clouds; day and night lighting; weather. */
import * as THREE from 'three';
import {rng, WET, SNOW} from '../kit.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), C = c => new THREE.Color(c);
/* keyframes by sun height: [elevation, zenith, horizon, sun colour, sun power, sky light, ground light, ambient] */
const KEYS = [
  [-.5, '#0a1430', '#24345c', '#b4c8ff', .75, '#6a80b8', '#3a3440', 1.35],
  [-.12, '#14244c', '#3c466e', '#b0c0ff', .65, '#6c7cb4', '#383038', 1.3],
  [0, '#33508c', '#f09a62', '#ff8a3c', .8, '#8a86b0', '#50382c', 1.0],
  [.12, '#4a7fc4', '#f6cf9a', '#ffbe72', 1.9, '#b4c4e8', '#86684a', 1.25],
  [.4, '#3f86d6', '#cfe0ee', '#ffeac4', 2.5, '#d4e6ff', '#9a8060', 1.45],
  [1, '#2b72c8', '#c4dcf2', '#fff6e4', 2.7, '#dcecff', '#a08a68', 1.5],
];
export function skyState(hour) {
  const a = (hour - 6) / 12 * Math.PI, el = Math.sin(a), az = a - Math.PI / 2;
  const dir = new THREE.Vector3(Math.cos(a) * .9, el * .95, .42 + .2 * Math.sin(az)).normalize();
  let i = 0; while (i < KEYS.length - 2 && el > KEYS[i + 1][0]) i++;
  const p = KEYS[i], q = KEYS[i + 1], k = clamp((el - p[0]) / (q[0] - p[0]), 0, 1);
  const mix = j => C(p[j]).lerp(C(q[j]), k), num = j => p[j] + (q[j] - p[j]) * k;
  const night = clamp((.04 - el) / .18, 0, 1);
  return {el, dir, night, top: mix(1), hor: mix(2), sunCol: mix(3), sunPow: num(4), hemiSky: mix(5), hemiGround: mix(6), hemi: num(7)};
}

export function makeSky() {
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: C('#3f86d6')}, hor: {value: C('#cfe0ee')}, sd: {value: new THREE.Vector3(0, 1, 0)}, sc: {value: C('#fff')}, time: {value: 0}, night: {value: 0}, cover: {value: .35}, dark: {value: 0}},
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, hor, sd, sc; uniform float time, night, cover, dark;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.52; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.13+vec2(3.1,1.7); a*=.5; } return v; }
      void main(){
        vec3 v = normalize(d); float up = clamp(v.y,0.,1.);
        vec3 c = mix(hor, top, pow(up, .5));
        c = mix(c, hor*.82, smoothstep(0.,-.25,v.y));
        float s = max(dot(v, sd), 0.);
        c += sc * (pow(s, 7.)*.22 + pow(s, 80.)*.25) * (1.-night) * (1.-dark);
        c += sc * smoothstep(.9994,.9997,s) * 3. * (1.-night) * (1.-dark);
        if (night > 0.) {
          vec3 md = normalize(vec3(-sd.x, abs(sd.y)*.8+.25, -sd.z)); float mm = dot(v, md);
          float disc = smoothstep(.9995,.9997,mm); float shade = .78 + .22*n(v.xy*180.);
          c = mix(c, vec3(.93,.95,1.)*shade, disc*night*(1.-dark)); c += vec3(.2,.26,.4)*pow(max(mm,0.),300.)*night;
          vec2 sp = vec2(atan(v.z,v.x)*190., v.y*260.); vec2 id = floor(sp); float r = h(id);
          float star = step(.982, r) * smoothstep(.42,.05,length(fract(sp)-.5)) * (.6+.4*sin(time*2.+r*60.));
          c += vec3(star) * night * smoothstep(.02,.18,v.y) * (1.-dark);
          float band = exp(-pow((dot(v, normalize(vec3(.35,.55,-.76))))*6.,2.)); c += vec3(.10,.11,.17)*band*fbm(v.xz*9.)*night*up;
        }
        if (v.y > -.02) {
          vec2 q = v.xz/(up+.16)*1.25 + vec2(time*.008, time*.003);
          float cl = fbm(q + fbm(q*1.7)*.55); float m = smoothstep(.78-cover*.55, .98-cover*.45, cl) * smoothstep(.0,.14,v.y);
          float lit = fbm(q*1.6 + sd.xz*.35);
          vec3 cc = mix(vec3(.62,.66,.74), vec3(1.03,1.01,.98), smoothstep(.35,.75,lit));
          cc = mix(cc, hor*1.15, .25); cc = mix(cc, sc, pow(s,4.)*.35); cc = mix(cc, vec3(.13,.16,.26), night*.92); cc = mix(cc, vec3(.34,.37,.42)*(1.-night*.7), dark);
          c = mix(c, cc, clamp(m + dark*.65, 0., 1.));
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), m); mesh.renderOrder = -10; mesh.frustumCulled = false; mesh.material.depthTest = false;
  return mesh;
}

/* cover: cloud amount; dark: grey sky; fog: thickness; rain/snow/sand: particles */
export const WEATHER = {
  clear: {name: ['晴', 'Clear'], icon: '☀️', cover: .28, dark: 0, fog: 1},
  cloudy: {name: ['多云', 'Cloudy'], icon: '⛅', cover: .72, dark: .25, fog: 1.4},
  rain: {name: ['下雨', 'Rain'], icon: '🌧️', cover: .9, dark: .75, fog: 2.6, rain: 1},
  snow: {name: ['下雪', 'Snow'], icon: '❄️', cover: .85, dark: .45, fog: 3, snow: 1},
  fog: {name: ['起雾', 'Mist'], icon: '🌫️', cover: .5, dark: .2, fog: 7},
  sand: {name: ['沙尘', 'Sandstorm'], icon: '🏜️', cover: .4, dark: .08, fog: 8, sand: 1, tint: '#c9a06a'},
};

export class Atmosphere {
  constructor(scene, renderer, {size = 2048, range = 55} = {}) {
    this.scene = scene; this.renderer = renderer; this.range = range;
    this.sky = makeSky(); scene.add(this.sky);
    this.hemi = new THREE.HemisphereLight('#dbeaff', '#a08660', 1.4); scene.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight('#fff1d4', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(size, size);
    const c = sun.shadow.camera; c.left = c.bottom = -range; c.right = c.top = range; c.near = 1; c.far = 900; c.updateProjectionMatrix();
    sun.shadow.bias = -.0005; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
    scene.fog = new THREE.FogExp2('#cfe0ee', .001);
    this.hour = 10; this.weather = 'clear'; this.fogBase = .0011; this.t = 0; this.cur = {cover: .28, dark: 0, fog: 1};
    this.rain = this.particles(3200, false); this.snow = this.particles(2600, true); this.dust = this.particles(1800, true, '#d8b47c', .09);
    this.envScene = new THREE.Scene(); this.envSky = makeSky(); this.envScene.add(this.envSky);
    this.envSky.material.depthTest = true; this.pmrem = new THREE.PMREMGenerator(renderer); this.envAt = -99; this.flash = 0;
  }
  particles(n, points, color = '#ffffff', size = .11) {
    const r = rng(n), pos = new Float32Array(n * (points ? 3 : 6));
    for (let i = 0; i < n; i++) { const x = r.range(-30, 30), y = r.range(0, 26), z = r.range(-30, 30); if (points) pos.set([x, y, z], i * 3); else pos.set([x, y, z, x + .03, y + .55, z], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    let o;
    if (points) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); o = new THREE.Points(g, new THREE.PointsMaterial({color, size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .9})); }
    else o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: '#b8cce0', transparent: true, opacity: .45}));
    o.frustumCulled = false; o.visible = false; this.scene.add(o); return o;
  }
  set(hour, weather) { if (hour !== undefined) this.hour = hour; if (weather) this.weather = weather; this.envAt = -99; }
  update(dt, focus, cam) {
    this.t += dt;
    const w = WEATHER[this.weather], cur = this.cur, k = Math.min(1, dt * 1.6);
    cur.cover += (w.cover - cur.cover) * k; cur.dark += (w.dark - cur.dark) * k; cur.fog += (w.fog - cur.fog) * k;
    WET.value += ((w.rain ? 1 : 0) - WET.value) * Math.min(1, dt * .5); SNOW.value += ((w.snow ? 1 : 0) - SNOW.value) * Math.min(1, dt * .35);
    const s = skyState(this.hour); this.state = s;
    for (const sky of [this.sky, this.envSky]) { const u = sky.material.uniforms; u.top.value.copy(s.top); u.hor.value.copy(s.hor); if (w.tint) { u.top.value.lerp(C(w.tint), .75); u.hor.value.lerp(C(w.tint), .85); } u.sd.value.copy(s.dir); u.sc.value.copy(s.sunCol); u.time.value = this.t; u.night.value = s.night; u.cover.value = cur.cover; u.dark.value = cur.dark; }
    this.sky.position.copy(cam.position);
    /* lightning in heavy rain */
    if (w.rain && Math.random() < dt * .05) this.flash = .35;
    this.flash = Math.max(0, this.flash - dt);
    const flash = this.flash > .2 || (this.flash > .05 && this.flash < .12) ? 2.4 : 0;
    const ld = s.night > .5 ? new THREE.Vector3(-s.dir.x, Math.max(.45, -s.dir.y), -s.dir.z).normalize() : s.dir.clone(); if (ld.y < .12) { ld.y = .12; ld.normalize(); }
    const step = this.range * 2 / this.sun.shadow.mapSize.x * 4, fx = Math.round(focus.x / step) * step, fz = Math.round(focus.z / step) * step;
    this.sun.target.position.set(fx, focus.y, fz); this.sun.position.set(fx, focus.y, fz).addScaledVector(ld, 420);
    this.sun.color.copy(s.sunCol); this.sun.intensity = s.sunPow * (1 - cur.dark * .72);
    this.hemi.color.copy(s.hemiSky); this.hemi.groundColor.copy(s.hemiGround); this.hemi.intensity = s.hemi * (1 - cur.dark * .15) + flash;
    const fog = this.scene.fog; fog.color.copy(s.hor); if (w.tint) fog.color.lerp(C(w.tint), .85).multiplyScalar(1 - s.night * .8); else fog.color.lerp(C('#8a94a0').multiplyScalar(1 - s.night * .75), cur.dark * .6);
    fog.density = this.fogBase * cur.fog * (1 + s.night * .2);
    for (const [o, on, speed] of [[this.rain, w.rain, 16], [this.snow, w.snow, 1.4], [this.dust, w.sand, .6]]) {
      o.visible = !!on; if (!on) continue;
      const p = o.geometry.attributes.position, a = p.array, lines = o.isLineSegments, st = lines ? 6 : 3;
      for (let i = 0; i < a.length; i += st) {
        let y = a[i + 1] - dt * speed; const wind = o === this.dust ? 9 : o === this.snow ? Math.sin(this.t + i) * .5 : 1.2; let x = a[i] + wind * dt;
        if (y < 0) y += 26; if (x > 30) x -= 60;
        a[i] = x; a[i + 1] = y; if (lines) { a[i + 3] = x + .03; a[i + 4] = y + .55; }
      }
      p.needsUpdate = true; o.position.set(cam.position.x, cam.position.y - 9, cam.position.z);
    }
    /* reflections for glass and metal follow the sky */
    if (this.t - this.envAt > (this.envAt < 0 ? 0 : 6)) { this.envAt = this.t; this.env?.dispose(); this.env = this.pmrem.fromScene(this.envScene, 0, .1, 500); this.scene.environment = this.env.texture; }
  }
  dispose() { this.env?.dispose(); this.pmrem.dispose(); this.sun.shadow.map?.dispose(); WET.value = 0; SNOW.value = 0; for (const o of [this.rain, this.snow, this.dust]) { o.geometry.dispose(); o.material.dispose(); } }
}
