/* Layered 3D sound, made in the browser: wind, birds, night insects, water, crowds, rain, work, footsteps, bells. */
export class Sound {
  constructor() { this.on = true; this.ctx = null; this.layers = {}; this.spots = []; this.next = {}; this.voice = true; }
  /* must be called from a tap */
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(); this.master = c.createGain(); this.master.gain.value = this.on ? .9 : 0; this.master.connect(c.destination);
    const n = c.sampleRate * 3, white = c.createBuffer(1, n, c.sampleRate), brown = c.createBuffer(1, n, c.sampleRate);
    const w = white.getChannelData(0), b = brown.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { w[i] = Math.random() * 2 - 1; last = (last + .02 * w[i]) / 1.02; b[i] = last * 3.4; }
    this.white = white; this.brown = brown;
    this.layers.wind = this.loop(brown, 'lowpass', 420, .7); this.layers.rain = this.loop(white, 'highpass', 1400, .4); this.layers.city = this.loop(brown, 'lowpass', 160, .6);
  }
  loop(buf, type, freq, q, out) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(out || this.master); s.start(0, Math.random() * 2);
    return {s, f, g};
  }
  panner(x, y, z, ref = 5) {
    const p = this.ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.4; p.maxDistance = 400;
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z);
    p.connect(this.master); return p;
  }
  /* a sound that stays in one place: water, crowd, fire */
  place(kind, x, y, z) { this.spots.push({kind, x, y, z, node: null}); }
  clear() { for (const s of this.spots) if (s.node) { s.node.s.stop(); s.node.p.disconnect(); } this.spots = []; for (const k in this.layers) if (this.ctx) this.layers[k].g.gain.value = 0; this.stopTalking(); }
  listener(cam) {
    const l = this.ctx.listener, p = cam.position, e = cam.matrixWorld.elements, f = [-e[8], -e[9], -e[10]];
    if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f[0]; l.forwardY.value = f[1]; l.forwardZ.value = f[2]; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
    else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f[0], f[1], f[2], 0, 1, 0); }
  }
  tone(freq, dur, gain, out, type = 'sine', slide = 0, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(out || this.master); o.start(t); o.stop(t + dur + .05);
  }
  burst(freq, q, dur, gain, out, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.white; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.master); s.start(t, Math.random() * 2, dur + .02);
  }
  step(surface, hard = 1) {
    if (!this.ctx) return;
    const [f, q, d, g] = {sand: [900, .6, .13, .2], grass: [2200, .5, .12, .13], stone: [1600, 1.6, .07, .25], wood: [420, 3, .1, .5], snow: [3200, .8, .15, .14], metal: [2600, 7, .12, .3], water: [700, .7, .2, .3]}[surface] || [1400, 1, .08, .2];
    this.burst(f * (.85 + Math.random() * .3), q, d, g * hard);
  }
  chime(x, y, z, base = 520) { if (!this.ctx) return; const p = this.panner(x, y, z, 12); [1, 2.01, 2.76, 4.1].forEach((m, i) => this.tone(base * m, 3.4 - i * .6, .22 / (i + 1), p)); }
  gong(x, y, z) { if (!this.ctx) return; const p = this.panner(x, y, z, 16); [1, 1.48, 2.02, 2.54, 3.9].forEach((m, i) => this.tone(92 * m, 4.5 - i * .5, .4 / (i + 1), p, 'sine', -3)); this.burst(300, 1, .2, .5, p); }
  knock(x, y, z) { if (!this.ctx) return; const p = this.panner(x, y, z, 5); this.burst(2400, 5, .06, .7, p); this.tone(880, .12, .12, p, 'triangle', -300); }
  blip() { if (!this.ctx) return; this.tone(660, .12, .12); this.tone(990, .2, .12, null, 'sine', 0, .09); }
  horn(x, y, z) { if (!this.ctx) return; const p = this.panner(x, y, z, 40); this.tone(147, 2.4, .25, p, 'sawtooth'); this.tone(185, 2.4, .2, p, 'sawtooth'); }
  update(dt, cam, env) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.listener(cam);
    const t = this.ctx.currentTime, set = (n, v) => this.layers[n].g.gain.setTargetAtTime(v, t, .6);
    set('wind', (env.wind ?? .12) * (env.weather === 'sand' ? 4 : env.weather === 'rain' || env.weather === 'snow' ? 1.8 : 1) * (1 + .5 * Math.sin(t * .23) * Math.sin(t * .61)));
    this.layers.wind.f.frequency.setTargetAtTime(330 + 260 * (1 + Math.sin(t * .17)) * (env.weather === 'sand' ? 3 : 1), t, 1);
    set('rain', env.weather === 'rain' ? .22 : 0); set('city', env.city ? .16 : 0);
    const p = cam.position;
    for (const s of this.spots) {
      const near = Math.hypot(p.x - s.x, p.z - s.z) < 130;
      if (near && !s.node) {
        const pn = this.panner(s.x, s.y, s.z, s.kind === 'sea' ? 18 : 6);
        const n = s.kind === 'water' || s.kind === 'sea' ? this.loop(this.brown, 'lowpass', s.kind === 'sea' ? 520 : 900, .5, pn) : s.kind === 'fire' ? this.loop(this.white, 'highpass', 2600, .4, pn) : this.loop(this.brown, 'bandpass', 480, 1.3, pn);
        n.p = pn; s.node = n;
      } else if (!near && s.node) { s.node.s.stop(); s.node.p.disconnect(); s.node = null; }
      if (s.node) {
        const v = s.kind === 'sea' ? .5 + .35 * Math.sin(t * .8 + s.x) : s.kind === 'crowd' ? (env.night > .6 ? .05 : .35 + .2 * Math.sin(t * 3.1 + s.z) * Math.sin(t * 1.3)) : s.kind === 'fire' ? (Math.random() < .2 ? .25 : .04) : .5;
        s.node.g.gain.setTargetAtTime(v, t, s.kind === 'fire' ? .02 : .2);
        if (s.kind === 'crowd' && env.night < .6 && Math.random() < dt * 2.5) this.tone(180 + Math.random() * 240, .12 + Math.random() * .16, .05, s.node.p, 'triangle', (Math.random() - .5) * 90);
      }
    }
    if (env.birds && env.night < .4 && env.weather === 'clear' || env.birds && env.night < .4 && env.weather === 'cloudy') {
      if (!this.next.bird || t > this.next.bird) {
        this.next.bird = t + .6 + Math.random() * 4;
        const a = Math.random() * 6.28, pn = this.panner(p.x + Math.cos(a) * 14, p.y + 4 + Math.random() * 5, p.z + Math.sin(a) * 14, 8), f = 2200 + Math.random() * 2400;
        for (let i = 0; i < 2 + Math.random() * 4; i++) this.tone(f * (1 + Math.random() * .2), .08, .09, pn, 'sine', (Math.random() - .3) * 900, i * .11);
      }
    }
    if (env.night > .6 && env.insects !== false && env.weather !== 'rain' && env.weather !== 'snow') {
      if (!this.next.cricket || t > this.next.cricket) {
        this.next.cricket = t + .5 + Math.random() * .9;
        const a = Math.random() * 6.28, pn = this.panner(p.x + Math.cos(a) * 7, p.y - 1, p.z + Math.sin(a) * 7, 4);
        for (let i = 0; i < 4; i++) this.tone(4300, .035, .07, pn, 'sine', 0, i * .05);
      }
    }
    if (env.weather === 'rain' && Math.random() < dt * .05) { this.burst(90, .5, 2.6, .9, null, .5); }
  }
  mute(m) { this.on = !m; if (this.master) this.master.gain.value = this.on ? .9 : 0; if (m) this.stopTalking(); }
  say(text, lang) {
    if (!this.on || !this.voice || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 1; speechSynthesis.speak(u); } catch (e) {}
  }
  stopTalking() { try { window.speechSynthesis?.cancel(); } catch (e) {} }
  stop() { this.clear(); this.ctx?.suspend?.(); }
}
