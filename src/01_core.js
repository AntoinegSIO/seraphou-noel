'use strict';
/* =====================================================================
   SERAPHOU EN MISSION NOËL — moteur commun
   ===================================================================== */
const PI = Math.PI, TAU = PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = n => '#' + ('000000' + n.toString(16)).slice(-6);

const GIRL = 'MOON', HERO = 'SERAPHOU';
const G = { W: innerWidth, H: innerHeight, time: 0, step: 0, stars: 0, active: null, handler: null, maxDt: .05, sfxOn: true, musOn: true, started: false };
const SAVE_KEY = 'seraphou_noel_v1';
function saveGame() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ step: G.step, stars: G.stars })); } catch (e) { } }
function loadGame() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s.step === 'number') return s; } catch (e) { } return null; }
function clearGame() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } }

/* ---------- rendu ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: location.hash === '#test' });
function fitRenderer() {
  G.W = innerWidth; G.H = innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, G.W > 900 ? 1.5 : 1.75));
  renderer.setSize(G.W, G.H, false); PTS_SCALE.value = renderer.domElement.height / 2;
  if (G.active && G.active.resize) G.active.resize();
  layoutTitle();
}
addEventListener('resize', fitRenderer);
addEventListener('orientationchange', () => setTimeout(fitRenderer, 200));

/* ---------- matériaux dessin animé ---------- */
const toonGrad = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
const _tm = {};
function tm(c, o) { const k = c + (o ? JSON.stringify(o) : ''); return _tm[k] || (_tm[k] = new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: toonGrad }, o || {}))); }
const lamb = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));

function canvasTex(w, h, fn, opts) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (opts && opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const glowTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const flakeTex = canvasTex(32, 32, (x, w, h) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
function gradientBg(stops) { return canvasTex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(s => g.addColorStop(s[0], s[1])); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
function textSprite(text, o) {
  o = o || {}; const w = o.w || 512, h = o.h || 128;
  const tex = canvasTex(w, h, (x) => {
    if (o.bg) { x.fillStyle = o.bg; rr(x, 4, 4, w - 8, h - 8, o.r || 22); x.fill(); x.lineWidth = 8; x.strokeStyle = o.border || '#f6c453'; x.stroke(); }
    x.fillStyle = o.fg || '#fff3d6'; x.font = '700 ' + (o.fs || 64) + 'px Fredoka, Arial Rounded MT Bold, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (o.stroke) { x.lineWidth = 10; x.strokeStyle = o.stroke; x.lineJoin = 'round'; x.strokeText(text, w / 2, h / 2 + 3); }
    x.fillText(text, w / 2, h / 2 + 3);
  });
  return tex;
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function signMesh(text, w, h, o) { o = Object.assign({ w: 512, h: Math.round(512 * h / w) }, o); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textSprite(text, o), transparent: true, side: THREE.DoubleSide })); return m; }

/* ---------- fusion de géométries (1 appel de dessin par lot) ---------- */
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _n3 = new THREE.Matrix3(), _c = new THREE.Color();
const geoCache = {};
function unitGeo(k) {
  if (geoCache[k]) return geoCache[k]; let g;
  switch (k) {
    case 'box': g = new THREE.BoxGeometry(1, 1, 1); break;
    case 'cyl': g = new THREE.CylinderGeometry(1, 1, 1, 12); break;
    case 'cyl6': g = new THREE.CylinderGeometry(1, 1, 1, 7); break;
    case 'cone': g = new THREE.ConeGeometry(1, 1, 10); break;
    case 'cone6': g = new THREE.ConeGeometry(1, 1, 7); break;
    case 'sph': g = new THREE.SphereGeometry(1, 12, 8); break;
    case 'sph6': g = new THREE.SphereGeometry(1, 8, 6); break;
    case 'pyr': g = new THREE.ConeGeometry(1, 1, 4); break;
    case 'plane': g = new THREE.PlaneGeometry(1, 1); break;
    case 'tor': g = new THREE.TorusGeometry(1, .09, 6, 18); break;
    case 'torT': g = new THREE.TorusGeometry(1, .22, 6, 12); break;
  }
  return geoCache[k] = g;
}
class Batch {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; this.n = 0; }
  add(geo, m4, color) {
    const p = geo.attributes.position, nn = geo.attributes.normal, uv = geo.attributes.uv; _n3.getNormalMatrix(m4); _c.set(color === undefined ? 0xffffff : color);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m4); this.P.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(nn, i).applyMatrix3(_n3).normalize(); this.N.push(_v.x, _v.y, _v.z);
      this.C.push(_c.r, _c.g, _c.b); if (uv) this.U.push(uv.getX(i), uv.getY(i)); else this.U.push(0, 0);
    }
    if (geo.index) { const a = geo.index.array; for (let i = 0; i < a.length; i++) this.I.push(a[i] + this.n); } else { for (let i = 0; i < p.count; i++) this.I.push(i + this.n); }
    this.n += p.count; return this;
  }
  put(kind, x, y, z, sx, sy, sz, color, ry, rx, rz) { _e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz); _m4.compose(_p, _q, _s); return this.add(unitGeo(kind), _m4, color); }
  box(w, h, d, x, y, z, c, ry, rx, rz) { return this.put('box', x, y, z, w, h, d, c, ry, rx, rz); }
  cyl(r, h, x, y, z, c, hex6) { return this.put(hex6 ? 'cyl6' : 'cyl', x, y, z, r, h, r, c); }
  cone(r, h, x, y, z, c, lo) { return this.put(lo ? 'cone6' : 'cone', x, y, z, r, h, r, c); }
  sph(r, x, y, z, c, sy, sz) { return this.put('sph', x, y, z, r, r * (sy || 1), r * (sz || 1), c); }
  geo(g, x, y, z, c, ry, sc) { _e.set(0, ry || 0, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sc || 1, sc || 1, sc || 1); _m4.compose(_p, _q, _s); return this.add(g, _m4, c); }
  build(mat) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2));
    g.setIndex(this.n > 65000 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1));
    return new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
}

/* ---------- matériau de points à taille bornée ---------- */
const PTS_SCALE = { value: 400 };
function pointsMat(map, size, maxPx, o) {
  o = o || {};
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, size: { value: size }, scale: PTS_SCALE, maxPx: { value: maxPx || 30 }, op: { value: o.opacity === undefined ? 1 : o.opacity }, tint: { value: new THREE.Color(o.color === undefined ? 0xffffff : o.color) }, useVC: { value: o.vc === false ? 0 : 1 } },
    vertexShader: 'attribute vec3 color; varying vec3 vC; uniform float size; uniform float scale; uniform float maxPx; uniform float useVC; void main(){ vC=mix(vec3(1.0),color,useVC); vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(size*scale/max(-mv.z,0.1),1.0,maxPx); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D map; uniform float op; uniform vec3 tint; varying vec3 vC; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC*tint*t.rgb,t.a*op); }',
    transparent: true, depthWrite: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending
  });
}
/* ---------- guirlandes lumineuses (Points) ---------- */
class Lights {
  constructor() { this.p = []; this.c = []; }
  add(x, y, z, col) { this.p.push(x, y, z); _c.set(col); this.c.push(_c.r, _c.g, _c.b); }
  line(a, b, n, sag, cols) { for (let i = 0; i <= n; i++) { const t = i / n; this.add(lerp(a.x, b.x, t), lerp(a.y, b.y, t) - Math.sin(t * PI) * sag, lerp(a.z, b.z, t), cols[i % cols.length]); } }
  build(size, opts) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const p = new THREE.Points(g, pointsMat(glowTex, size || .55, (opts && opts.maxPx) || 26, { opacity: opts && opts.opacity })); p.frustumCulled = false; return p;
  }
}
const XMAS = [0xffd27a, 0xff4d4d, 0x58e07a, 0xffd27a, 0x5ab4ff, 0xffa03a];

/* ---------- neige ---------- */
function makeSnow(n, box, size) {
  const pos = new Float32Array(n * 3), sp = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-box.x, box.x); pos[i * 3 + 1] = rnd(0, box.y); pos[i * 3 + 2] = rnd(-box.z, box.z); sp[i * 2] = rnd(.8, 2.0); sp[i * 2 + 1] = rnd(0, TAU); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, pointsMat(flakeTex, size || .28, 9, { add: false, vc: false, opacity: .95 })); pts.frustumCulled = false;
  pts.userData = { n, box, sp, c: new THREE.Vector3() };
  return pts;
}
function updateSnow(s, dt, center, t) {
  const u = s.userData, p = s.geometry.attributes.position.array, b = u.box;
  for (let i = 0; i < u.n; i++) {
    const k = i * 3; p[k + 1] -= u.sp[i * 2] * dt * 1.6; p[k] += Math.sin(t * .8 + u.sp[i * 2 + 1]) * dt * .5;
    if (p[k + 1] < 0) { p[k + 1] = b.y; }
  }
  s.position.set(center.x, center.y, center.z);
  s.geometry.attributes.position.needsUpdate = true;
}

/* ---------- audio ---------- */
const TUNES = [
  { bpm: 132, notes: [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, .5], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2], [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1], [65, 1], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]] },
  { bpm: 150, notes: [[62, 1], [67, 1], [67, .5], [69, .5], [67, .5], [66, .5], [64, 1], [64, 1], [64, 1], [69, 1], [69, .5], [71, .5], [69, .5], [67, .5], [66, 1], [62, 1], [62, 1], [71, 1], [71, .5], [72, .5], [71, .5], [69, .5], [67, 1], [64, 1], [62, .5], [62, .5], [64, 1], [69, 1], [66, 1], [67, 2]] }
];
const Aud = {
  ctx: null, m: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC();
      this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(c.destination);
      this.sg = c.createGain(); this.sg.gain.value = G.sfxOn ? 1 : 0; this.sg.connect(this.out);
      this.mg = c.createGain(); this.mg.gain.value = G.musOn ? .16 : 0; this.mg.connect(this.out);
    } catch (e) { this.ctx = null; }
  },
  tone(f, t0, d, type, vol, dest, slide) {
    const c = this.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + d + .05);
  },
  sfx(n) {
    if (!this.ctx || !G.sfxOn) return; const t = this.ctx.currentTime, d = this.sg; const T = (f, o, du, ty, v, sl) => this.tone(f, t + o, du, ty, v || .3, d, sl);
    switch (n) {
      case 'good': T(660, 0, .1, 'triangle'); T(990, .07, .14, 'triangle'); break;
      case 'bad': T(190, 0, .24, 'sawtooth', .22, 80); break;
      case 'click': T(520, 0, .06, 'square', .1); break;
      case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => T(f, i * .11, .26, 'triangle', .3)); break;
      case 'lose': [392, 330, 262].forEach((f, i) => T(f, i * .18, .3, 'triangle', .3)); break;
      case 'star': T(1200, 0, .08, 'sine', .22); T(1700, .06, .12, 'sine', .22); break;
      case 'hit': T(150, 0, .28, 'square', .25, 50); break;
      case 'whoosh': T(300, 0, .25, 'sine', .14, 900); break;
      case 'pop': T(500, 0, .08, 'sine', .3, 900); break;
      case 'bell': T(1318, 0, .5, 'sine', .22); T(2637, 0, .3, 'sine', .08); break;
      case 'splat': T(240, 0, .2, 'sawtooth', .18, 70); break;
      case 'boing': T(200, 0, .3, 'sine', .3, 650); break;
      case 'zip': T(400, 0, .12, 'sawtooth', .1, 1300); break;
      case 'tick': T(900, 0, .04, 'square', .08); break;
      case 'fw': T(900, 0, .35, 'sine', .15, 120); T(150, .05, .25, 'square', .12, 60); break;
      case 'engine': T(90, 0, .1, 'sawtooth', .05); break;
    }
  },
  startMusic() { if (!this.ctx || this.m) return; this.m = { ti: 0, ni: 0, next: this.ctx.currentTime + .15 }; this.mt = setInterval(() => this.pump(), 120); },
  pump() {
    const m = this.m, c = this.ctx; if (!c || !m || c.state !== 'running') { if (m && c) m.next = Math.max(m.next, c.currentTime); return; }
    while (m.next < c.currentTime + .4) {
      const tune = TUNES[m.ti], nt = tune.notes[m.ni], n = nt[0], dur = nt[1] * 60 / tune.bpm;
      if (n > 0) { const f = 440 * Math.pow(2, (n - 69) / 12); this.tone(f, m.next, Math.min(dur * 1.1, 1.1), 'triangle', .5, this.mg); this.tone(f * 2, m.next, .22, 'sine', .14, this.mg); if (m.ni % 4 === 0) this.tone(f / 2, m.next, dur * .9, 'sine', .32, this.mg); }
      m.next += dur; m.ni++; if (m.ni >= tune.notes.length) { m.ni = 0; m.ti = (m.ti + 1) % TUNES.length; m.next += .5; }
    }
  },
  setSfx(on) { G.sfxOn = on; if (this.sg) this.sg.gain.value = on ? 1 : 0; },
  setMus(on) { G.musOn = on; if (this.mg) this.mg.gain.value = on ? .16 : 0; }
};
document.addEventListener('visibilitychange', () => { if (!Aud.ctx) return; if (document.hidden) Aud.ctx.suspend().catch(() => { }); else Aud.ctx.resume().catch(() => { }); });
function bindSound() {
  const refresh = () => { ['bSnd', 'tSnd'].forEach(i => $(i).classList.toggle('off', !G.sfxOn)); ['bMus', 'tMus'].forEach(i => $(i).classList.toggle('off', !G.musOn)); };
  ['bSnd', 'tSnd'].forEach(i => $(i).onclick = e => { e.stopPropagation(); Aud.init(); Aud.setSfx(!G.sfxOn); refresh(); Aud.sfx('click'); });
  ['bMus', 'tMus'].forEach(i => $(i).onclick = e => { e.stopPropagation(); Aud.init(); Aud.setMus(!G.musOn); if (G.musOn) Aud.startMusic(); refresh(); });
  refresh();
}

/* ---------- entrées tactiles / clavier ---------- */
const Keys = {};
addEventListener('keydown', e => { Keys[e.code] = true; if (G.handler && G.handler.key) G.handler.key(e); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { Keys[e.code] = false; });
const ptrs = new Map(); const touchEl = $('touch');
touchEl.addEventListener('pointerdown', e => {
  e.preventDefault(); try { touchEl.setPointerCapture(e.pointerId); } catch (_) { }
  const p = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), dist: 0, zone: e.clientX < G.W * .5 ? 'L' : 'R' };
  ptrs.set(e.pointerId, p); Aud.init(); const h = G.handler; if (h && h.down) h.down(p, e);
});
touchEl.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return; e.preventDefault(); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.dist = Math.hypot(p.x - p.sx, p.y - p.sy);
  const h = G.handler; if (h && h.move) h.move(p, dx, dy, e);
});
const endP = e => { const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); const tap = p.dist < 12 && performance.now() - p.t < 320; const h = G.handler; if (h && h.up) h.up(p, tap, e); };
touchEl.addEventListener('pointerup', endP); touchEl.addEventListener('pointercancel', endP); touchEl.addEventListener('lostpointercapture', endP);
/* un doigt « perdu » (appel, notification, onglet masqué) ne doit jamais laisser le perso bloqué en train de courir */
function releaseAll() { Array.from(ptrs.values()).forEach(p => { ptrs.delete(p.id); const h = G.handler; if (h && h.up) h.up(p, false); }); }
addEventListener('blur', releaseAll); document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
['touchend', 'click'].forEach(ev => addEventListener(ev, () => Aud.init(), { passive: true }));
touchEl.addEventListener('contextmenu', e => e.preventDefault());

const joyEl = $('joy'), knobEl = $('knob'), joyHint = $('joyHint');
function showJoy(x, y) { joyEl.style.display = 'block'; joyEl.style.left = x + 'px'; joyEl.style.top = y + 'px'; knobEl.style.transform = 'translate(0,0)'; }
function hideJoy() { joyEl.style.display = 'none'; }
function makePad() {
  const pad = { x: 0, y: 0, camDrag: 0, joyId: null, camId: null, onTap: null }, base = { x: 0, y: 0 };
  pad.handler = {
    down(p) { if (p.zone === 'L' && pad.joyId === null) { pad.joyId = p.id; base.x = p.x; base.y = p.y; showJoy(p.x, p.y); joyHint.style.opacity = 0; } else if (pad.camId === null) { pad.camId = p.id; } },
    move(p, dx) {
      if (p.id === pad.joyId) {
        let vx = p.x - base.x, vy = p.y - base.y; const L = Math.hypot(vx, vy), R = 54;
        if (L > R) { base.x += vx / L * (L - R); base.y += vy / L * (L - R); joyEl.style.left = base.x + 'px'; joyEl.style.top = base.y + 'px'; vx = p.x - base.x; vy = p.y - base.y; }
        pad.x = vx / R; pad.y = -vy / R; knobEl.style.transform = 'translate(' + vx + 'px,' + vy + 'px)';
      } else if (p.id === pad.camId) pad.camDrag += dx;
    },
    up(p, tap) { if (p.id === pad.joyId) { pad.joyId = null; pad.x = pad.y = 0; hideJoy(); } if (p.id === pad.camId) pad.camId = null; if (tap && pad.onTap) pad.onTap(p); }
  };
  pad.reset = () => { pad.x = pad.y = 0; pad.joyId = pad.camId = null; pad.camDrag = 0; hideJoy(); };
  pad.read = () => {
    let x = pad.x, y = pad.y;
    if (Keys.ArrowLeft || Keys.KeyA || Keys.KeyQ) x -= 1; if (Keys.ArrowRight || Keys.KeyD) x += 1; if (Keys.ArrowUp || Keys.KeyW || Keys.KeyZ) y += 1; if (Keys.ArrowDown || Keys.KeyS) y -= 1;
    const l = Math.hypot(x, y); if (l < .12) return { x: 0, y: 0, l: 0 }; if (l > 1) { x /= l; y /= l; } return { x, y, l: Math.min(1, l) };
  };
  return pad;
}

/* ---------- bulles de dialogue ---------- */
const Say = {
  /* Une seule bulle à la fois (jamais deux en même temps). Règles :
     - un 6e argument {replace} : réaction directe à un geste du joueur, elle remplace la bulle en cours ;
     - {force} : réplique importante, mise en attente (une seule) si une bulle est affichée ;
     - sinon (ambiance) : ignorée si une bulle est affichée ou a fini il y a moins de 5 s, et MOON ne parle pas plus d'une fois toutes les 13 s. */
  list: [], pend: null, lastEnd: -99, lastGirl: -99, tap: false, _v: new THREE.Vector3(),
  setTap(on) { this.tap = !!on; $('bubs').classList.toggle('tap', !!on); },
  dismiss() { const b = this.list[0]; if (b) b.until = 0; },
  _show(who, text, anchor, ms, off) {
    const el = document.createElement('div'); el.className = 'bub ' + (who === 'girl' ? 'girl' : 'me'); el.innerHTML = '<b>' + (who === 'girl' ? GIRL : HERO) + '</b>' + text; $('bubs').appendChild(el);
    el.addEventListener('pointerdown', ev => { if (Say.tap) { ev.stopPropagation(); Say.dismiss(); } });
    const dur = Math.max(ms || 0, clamp(2000 + text.length * 55, 2600, 6500));
    const b = { who, el, anchor, until: G.time + dur / 1000, off: off === undefined ? 3.0 : off }; this.list.push(b); if (who === 'girl') this.lastGirl = G.time; return b;
  },
  say(who, text, anchor, ms, off, o) {
    o = o || {}; const now = G.time;
    if (this.list.length) {
      if (o.replace) { this.list.forEach(b => b.el.remove()); this.list = []; }
      else { if (o.force) this.pend = { who, text, anchor, ms, off, exp: now + 6 }; return null; }
    } else if (!o.replace && !o.force) {
      if (now - this.lastEnd < 5) return null; if (who === 'girl' && now - this.lastGirl < 13) return null;
    }
    this.pend = null; return this._show(who, text, anchor, ms, off);
  },
  clear() { this.list.forEach(b => b.el.remove()); this.list = []; this.pend = null; },
  update(cam) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i]; if (G.time > b.until) { b.el.remove(); this.list.splice(i, 1); this.lastEnd = G.time; continue; }
      b.el.classList.toggle('out', G.time > b.until - .35);
      b.anchor.getWorldPosition(this._v); this._v.y += b.off; this._v.project(cam);
      if (this._v.z > 1) { b.el.style.display = 'none'; continue; } b.el.style.display = '';
      const x = clamp((this._v.x * .5 + .5) * G.W, 112, G.W - 112), y = clamp((-this._v.y * .5 + .5) * G.H, 70, G.H - 10);
      b.el.style.transform = 'translate(' + (x - 0) + 'px,' + y + 'px) translate(-50%,-100%)';
    }
    const p = this.pend; if (p && !this.list.length) { if (G.time > p.exp) this.pend = null; else if (G.time - this.lastEnd >= .8) { this.pend = null; this._show(p.who, p.text, p.anchor, p.ms, p.off); } }
  }
};

/* ---------- interface ---------- */
let toastT = 0;
function toast(t, ms) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2600); }
function bigText(t) { const e = $('big'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function setHud(on) { $('hud').classList.toggle('on', on); }
function setObj(t) { $('obj').textContent = t || ''; }
function setMiniHud(html) { $('mini').innerHTML = html || ''; }
function setStats() { $('starN').textContent = G.stars; $('giftN').textContent = Math.min(G.step, 4); }
function floatText(txt, x, y, bad) { const e = document.createElement('div'); e.className = 'flt' + (bad ? ' bad' : ''); e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 950); }
function worldToScreen(v, cam) { const p = v.clone().project(cam); return { x: (p.x * .5 + .5) * G.W, y: (-p.y * .5 + .5) * G.H, z: p.z }; }
function splat(n) {
  const s = $('splat'); s.innerHTML = ''; for (let i = 0; i < (n || 4); i++) { const d = document.createElement('i'), sz = rnd(90, 190); d.style.width = d.style.height = sz + 'px'; d.style.left = rnd(5, 80) + '%'; d.style.top = rnd(15, 75) + '%'; s.appendChild(d); }
  s.classList.add('on'); Aud.sfx('splat'); setTimeout(() => s.classList.remove('on'), 1100);
}
function flashRed() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
async function fadeOut(ms) { $('fade').style.transitionDuration = (ms || 450) + 'ms'; $('fade').style.opacity = 1; await wait((ms || 450) + 40); }
async function fadeIn(ms) { $('fade').style.transitionDuration = (ms || 450) + 'ms'; $('fade').style.opacity = 0; await wait((ms || 450) * .6); }
function confetti(el, on) { el.innerHTML = ''; if (!on) return; const em = ['🎄', '⭐', '❄️', '🎁', '✨', '🔔', '🍬']; for (let i = 0; i < 26; i++) { const s = document.createElement('span'); s.textContent = pick(em); s.style.left = rnd(0, 100) + '%'; s.style.animationDuration = rnd(3.5, 7) + 's'; s.style.animationDelay = -rnd(0, 6) + 's'; s.style.fontSize = rnd(16, 28) + 'px'; el.appendChild(s); } }
function card(o) {
  return new Promise(res => {
    const s = $('scrCard'); const ic = $('cIcon'); if (o.duo) ic.innerHTML = '<span class="duo"><span class="mo"><i>😤</i><i class="dr">💦</i><small>MOON</small></span><span class="se"><i>🥳</i><small>SERAPHOU</small></span></span>'; else ic.textContent = o.icon || '🎄'; s.classList.toggle('sm', !!o.small); $('cTitle').textContent = o.title; $('cText').innerHTML = (o.lines || []).map((l, i) => '<p' + (i === 0 && o.boldFirst ? ' class="big"' : '') + '>' + l + '</p>').join(''); const b = $('cBtn'); b.textContent = o.btn || 'OK';
    confetti($('conf'), o.confetti !== false); s.classList.add('on');
    b.onclick = () => { Aud.sfx('click'); s.classList.remove('on'); setTimeout(res, 380); };
  });
}
async function countdown() { for (const t of ['3', '2', '1']) { bigText(t); Aud.sfx('tick'); await wait(700); } bigText('GO !'); Aud.sfx('bell'); await wait(450); }

/* ---------- boucle principale ---------- */
let _last = 0;
function setMode(m) { G.active = m; G.handler = m ? (m.handler || null) : null; if (m && m.resize) m.resize(); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min((now - _last) / 1000 || 0, G.maxDt); _last = now; G.time += dt;
  const m = G.active; if (!m || !m.scene) return;
  if (m.update) m.update(dt);
  renderer.render(m.scene, m.cam); Say.update(m.cam);
}
/* positionne une caméra de face pour un terrain de largeur donnée */
function fitFront(cam, halfW, minVisH, fov) {
  cam.fov = fov || 50; cam.aspect = G.W / G.H; const tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect;
  const dist = Math.max(halfW / th, minVisH / (2 * tv)); const hh = dist * tv; cam.updateProjectionMatrix(); return { dist, hh };
}
