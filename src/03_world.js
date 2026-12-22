'use strict';
/* =====================================================================
   Amsterdam à Noël : le monde ouvert
   ===================================================================== */
/* monde compact : canal de XW à XE, maison mystérieuse au bout de la ruelle nord, circuit au bout de la ruelle sud */
const XW = -46, XE = 73, MZ = -38, CZ = 46;
const WALK = [
  [XW, -13, XE, -5], [XW, 5, XE, 13], [-12, 12.9, 12, 24],
  [-3, -5, 3, 5], [57, -5, 63, 5],
  [56, MZ, 64, -12.9], [56, 12.9, 64, CZ - 1], [50, CZ - 15, 70, CZ + 1], [52, MZ, 68, MZ + 8]
];
const BRIDGES = [{ x0: -3, x1: 3 }, { x0: 57, x1: 63 }];
const COLL = [];
const DOORS = [
  { id: 0, x: -27.5, z: 11.6, r: 3.3, name: 'Maison de Noël', ex: -27.5, ez: 8.6, sy: 1.57 },
  { id: 1, x: 10, z: -11.4, r: 3.6, name: 'Seras-tu me battre ?', ex: 10, ez: -8.6 },
  { id: 2, x: 60, z: MZ + 2.4, r: 3.3, name: 'Maison mystérieuse', ex: 60, ez: MZ + 5.4 },
  { id: 3, x: 60, z: CZ - 4.5, r: 4.0, name: 'Es-tu un vrai fan de l\'ASSE ?', ex: 60, ez: CZ - 8 }
];
function groundY(x, z) { for (const b of BRIDGES) if (x > b.x0 && x < b.x1 && z > -5 && z < 5) return Math.sin((z + 5) / 10 * PI) * .9; return 0; }
function inWalk(x, z) { for (let i = 0; i < WALK.length; i++) { const r = WALK[i]; if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return true; } return false; }
function hitCirc(x, z, r) { for (let i = 0; i < COLL.length; i++) { const c = COLL[i], dx = x - c.x, dz = z - c.z, rr = c.r + r; if (dx * dx + dz * dz < rr * rr) return true; } return false; }
function canStand(x, z, r) { return inWalk(x - r, z - r) && inWalk(x + r, z - r) && inWalk(x - r, z + r) && inWalk(x + r, z + r) && !hitCirc(x, z, r); }
function walkBox(x, z, r) { return inWalk(x - r, z - r) && inWalk(x + r, z - r) && inWalk(x - r, z + r) && inWalk(x + r, z + r); }
function slide(p, dx, dz, r) {
  let nx = p.x + dx, nz = p.z + dz;
  /* obstacles ronds : on est repoussé le long du bord, donc on contourne au lieu de rester collé */
  for (let it = 0; it < 3; it++) for (let q = 0; q < COLL.length; q++) { const c = COLL[q], ex = nx - c.x, ez = nz - c.z, rr = c.r + r, d2 = ex * ex + ez * ez; if (d2 < rr * rr) { const d = Math.sqrt(d2) || .001; nx = c.x + ex / d * rr; nz = c.z + ez / d * rr; } }
  if (walkBox(nx, nz, r)) { p.x = nx; p.z = nz; return true; }
  let ok = false; if (walkBox(p.x + dx, p.z, r) && !hitCirc(p.x + dx, p.z, r)) { p.x += dx; ok = true; } if (walkBox(p.x, p.z + dz, r) && !hitCirc(p.x, p.z + dz, r)) { p.z += dz; ok = true; } return ok;
}

/* ---------- textures des façades ---------- */
const PALS = [
  { b: 0xa4502f, t: '#a4502f', t2: '#8a3f24', door: '#1e5b3a' },
  { b: 0x8e3b2f, t: '#8e3b2f', t2: '#742e24', door: '#23406b' },
  { b: 0xd1a24a, t: '#d1a24a', t2: '#b5873a', door: '#7a1f24' },
  { b: 0x5f7f95, t: '#5f7f95', t2: '#4a687c', door: '#7a1f24' },
  { b: 0xb9694c, t: '#b9694c', t2: '#a15739', door: '#2b4f3a' },
  { b: 0xc9b693, t: '#c9b693', t2: '#b09e7c', door: '#8a2430' }
];
const _facade = {};
function drawStar(x, cx, cy, R, r, col) { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 10; k++) { const rad = k % 2 ? r : R, a = -PI / 2 + k * PI / 5; x.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } x.closePath(); x.fill(); }
function drawWindow(x, cx, cy, r) {
  const w = 58, h = 92; x.fillStyle = '#f3eee4'; x.fillRect(cx - w / 2, cy - h / 2, w, h);
  const lit = r() < .84, g = x.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  if (lit) { g.addColorStop(0, '#ffeaa8'); g.addColorStop(1, '#ffae4a'); } else { g.addColorStop(0, '#2c3a6c'); g.addColorStop(1, '#1b2349'); }
  x.fillStyle = g; x.fillRect(cx - w / 2 + 6, cy - h / 2 + 6, w - 12, h - 12);
  if (lit) {
    const k = r();
    if (k < .35) drawStar(x, cx, cy - 4, 13, 6, '#fff7c8'); else if (k < .6) { x.fillStyle = '#2f8f4e'; x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx + 14, cy + 14); x.lineTo(cx - 14, cy + 14); x.fill(); x.fillStyle = '#ffd76a'; x.fillRect(cx - 3, cy - 2, 5, 5); x.fillRect(cx + 3, cy + 7, 4, 4); } else if (k < .8) { x.fillStyle = '#fff'; x.fillRect(cx - 3, cy + 4, 6, 20); x.fillStyle = '#ffec7a'; x.beginPath(); x.ellipse(cx, cy, 4, 8, 0, 0, TAU); x.fill(); }
    x.fillStyle = r() < .5 ? '#b3262e' : '#2f7d4a'; x.beginPath(); x.moveTo(cx - w / 2 + 6, cy - h / 2 + 6); x.lineTo(cx - 4, cy - h / 2 + 6); x.lineTo(cx - w / 2 + 6, cy + 10); x.fill(); x.beginPath(); x.moveTo(cx + w / 2 - 6, cy - h / 2 + 6); x.lineTo(cx + 4, cy - h / 2 + 6); x.lineTo(cx + w / 2 - 6, cy + 10); x.fill();
  }
  x.fillStyle = '#f3eee4'; x.fillRect(cx - 2, cy - h / 2 + 6, 4, h - 12); x.fillRect(cx - w / 2 + 6, cy - 3, w - 12, 5);
  x.fillStyle = '#ffffff'; x.fillRect(cx - w / 2 - 5, cy + h / 2, w + 10, 8); x.fillStyle = '#cfd9ee'; x.fillRect(cx - w / 2 - 5, cy + h / 2 + 6, w + 10, 2);
}
function drawDoor(x, cx, H, pal, r) {
  x.fillStyle = '#e9e3d6'; x.fillRect(cx - 32, H - 108, 64, 108); x.fillStyle = pal.door; x.fillRect(cx - 26, H - 100, 52, 100);
  x.fillStyle = '#ffd98a'; x.fillRect(cx - 18, H - 94, 36, 22); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - 18, H - 83, 36, 3); x.fillRect(cx - 1, H - 94, 2, 22);
  x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(cx - 20, H - 62, 18, 52); x.fillRect(cx + 2, H - 62, 18, 52);
  x.strokeStyle = '#2f8f4e'; x.lineWidth = 7; x.beginPath(); x.arc(cx, H - 62, 12, 0, TAU); x.stroke();
  x.fillStyle = '#d9232d'; for (let i = 0; i < 5; i++) { const a = i * 1.3; x.beginPath(); x.arc(cx + Math.cos(a) * 12, H - 62 + Math.sin(a) * 12, 2.6, 0, TAU); x.fill(); }
  x.fillStyle = '#d9232d'; x.fillRect(cx - 7, H - 52, 14, 5); x.fillStyle = '#ffd76a'; x.fillRect(cx + 15, H - 40, 4, 4);
  x.fillStyle = '#d8dce8'; x.fillRect(cx - 38, H - 8, 76, 8);
}
function facadeTex(cols, floors, pi, v) {
  const key = cols + '_' + floors + '_' + pi + '_' + v; if (_facade[key]) return _facade[key];
  const CW = 96, CH = 128, W = cols * CW, H = floors * CH, r = rng(pi * 131 + cols * 17 + floors * 7 + v * 3 + 5), pal = PALS[pi];
  return _facade[key] = canvasTex(W, H, (x) => {
    x.fillStyle = pal.t; x.fillRect(0, 0, W, H); x.strokeStyle = pal.t2; x.lineWidth = 1.5;
    for (let y = 0; y < H; y += 8) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let xx = ((y / 8) % 2) * 12; xx < W; xx += 24) { x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 8); x.stroke(); } }
    x.globalAlpha = .13; for (let i = 0; i < 140; i++) { x.fillStyle = r() < .5 ? '#000' : '#fff'; x.fillRect(r() * W, r() * H, 14, 8); } x.globalAlpha = 1;
    for (let f = 0; f < floors; f++)for (let c = 0; c < cols; c++) {
      const cx = c * CW + CW / 2, cy = H - f * CH - CH / 2 - 4;
      if (f === 0 && ((cols === 2 && c === 0) || (cols === 3 && c === 1))) drawDoor(x, cx, H, pal, r); else drawWindow(x, cx, cy, r);
    }
    for (let f = 1; f < floors; f++) { x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(0, H - f * CH + 2, W, 5); }
    x.fillStyle = '#efe9db'; x.fillRect(0, 0, W, 9);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,15,50,.28)'); g.addColorStop(.5, 'rgba(10,15,50,0)'); g.addColorStop(1, 'rgba(10,15,50,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
}
function gablePts(type, w, gh) {
  const hw = w / 2;
  const T = { bell: [[-1, 0], [-1, .25], [-.86, .38], [-.58, .45], [-.44, .55], [-.44, .8], [-.3, .93], [0, 1], [.3, .93], [.44, .8], [.44, .55], [.58, .45], [.86, .38], [1, .25], [1, 0]], neck: [[-1, 0], [-1, .15], [-.58, .3], [-.58, .85], [-.42, 1], [.42, 1], [.58, .85], [.58, .3], [1, .15], [1, 0]], spout: [[-1, 0], [-1, .18], [0, 1], [1, .18], [1, 0]], step: [[-1, 0], [-1, .25], [-.78, .25], [-.78, .5], [-.55, .5], [-.55, .75], [-.3, .75], [-.3, 1], [.3, 1], [.3, .75], [.55, .75], [.55, .5], [.78, .5], [.78, .25], [1, .25], [1, 0]] };
  return (T[type] || T.step).map(p => [p[0] * hw, p[1] * gh]);
}
function polyGeo(pts, depth, sc) { const s = new THREE.Shape(); pts.forEach((p, i) => { const x = p[0] * (sc || 1), y = p[1] * (sc || 1); if (i) s.lineTo(x, y); else s.moveTo(x, y); }); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); }

function buildWorld() {
  const W = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(60, 1, .3, 420), pad: makePad(), tx: 0 }, sc = W.scene;
  sc.background = gradientBg([[0, '#0a1038'], [.18, '#1f2a72'], [.3, '#6b5b9c'], [.37, '#d89a78'], [.42, '#6b5a8e'], [1, '#6b5a8e']]);
  sc.fog = new THREE.FogExp2(0x6b5a8e, .0105);
  sc.add(new THREE.HemisphereLight(0xaab8ff, 0x6a5878, 1.0)); const sun = new THREE.DirectionalLight(0xffd9a6, .55); sun.position.set(-30, 50, 20); sc.add(sun);
  const B = new Batch(), L = new Lights(), R = rng(2024); const facades = {};
  const fbatch = (cols, floors, pi, v) => { const k = cols + '_' + floors + '_' + pi + '_' + v; return facades[k] || (facades[k] = { b: new Batch(), tex: facadeTex(cols, floors, pi, v) }); };

  /* --- sol : neige avec un trou pour le canal --- */
  const shp = new THREE.Shape(); shp.moveTo(-240, -240); shp.lineTo(240, -240); shp.lineTo(240, 240); shp.lineTo(-240, 240); shp.lineTo(-240, -240);
  const hole = new THREE.Path(); hole.moveTo(XW, -5); hole.lineTo(XW, 5); hole.lineTo(XE, 5); hole.lineTo(XE, -5); hole.lineTo(XW, -5); shp.holes.push(hole);
  const ground = new THREE.Mesh(new THREE.ShapeGeometry(shp), lamb(0xdfe7f7)); ground.rotation.x = -PI / 2; sc.add(ground);
  const cobble = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#8f8a96'; x.fillRect(0, 0, w, h); const r = rng(9);
    /* chaque pavé est dessiné aussi de l'autre côté du bord : la texture se répète sans aucune couture */
    const wrap = (cx, cy, rx, ry, rot, line) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (cx + ox + rx < 0 || cx + ox - rx > w || cy + oy + ry < 0 || cy + oy - ry > h) continue; x.beginPath(); x.ellipse(cx + ox, cy + oy, rx, ry, rot, 0, TAU); x.fill(); if (line) { x.strokeStyle = 'rgba(30,25,45,.45)'; x.lineWidth = 2; x.stroke(); } } };
    for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h; x.fillStyle = ['#a39dab', '#7e7886', '#938da0', '#6f6a7a', '#a59a96'][Math.floor(r() * 5)]; wrap(cx, cy, 15 + r() * 9, 10 + r() * 6, r() * 3, true); }
    for (let i = 0; i < 34; i++) { x.fillStyle = 'rgba(245,248,255,' + (.22 + r() * .3) + ')'; wrap(r() * w, r() * h, 3 + r() * 8, 2 + r() * 4, r() * 3); }
  }, { repeat: true });
  const cobMat = new THREE.MeshLambertMaterial({ map: cobble, color: 0xd6dcf2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  WALK.forEach((r, ri) => {
    const w = r[2] - r[0], d = r[3] - r[1]; const g = new THREE.PlaneGeometry(w, d); const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (r[0] + uv.getX(i) * w) / 1.7, (r[3] - uv.getY(i) * d) / 1.7);
    const m = new THREE.Mesh(g, cobMat); m.rotation.x = -PI / 2; m.position.set((r[0] + r[2]) / 2, .03 + ri * .004, (r[1] + r[3]) / 2); sc.add(m);
  });
  /* --- canal --- */
  const waterTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#1b2d62'; x.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(160,190,255,' + (.08 + r() * .14) + ')'; x.lineWidth = 2 + r() * 2; const y = r() * h, xx = r() * w; x.beginPath(); x.moveTo(xx, y); x.quadraticCurveTo(xx + 30, y + 6, xx + 70, y); x.stroke(); } }, { repeat: true });
  waterTex.repeat.set(16, 1.4);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(XE - XW, 10), new THREE.MeshLambertMaterial({ map: waterTex, color: 0x9fb4ee })); water.rotation.x = -PI / 2; water.position.set((XE + XW) / 2, -.9, 0); sc.add(water); W.water = water; W.waterTex = waterTex;
  for (const s of [-1, 1]) { B.box(XE - XW, 1.6, .4, (XE + XW) / 2, -.8, s * 5.15, 0x56485a); }
  B.box(.4, 1.6, 10, XW - .2, -.8, 0, 0x56485a); B.box(.4, 1.6, 10, XE + .2, -.8, 0, 0x56485a);
  /* bordures de quai avec neige, interrompues aux ponts */
  const gaps = [[-3, 3], [57, 63]];
  for (const s of [-1, 1]) {
    let x0 = XW; const segs = []; for (const g of gaps.slice().sort((a, b) => a[0] - b[0])) { segs.push([x0, g[0]]); x0 = g[1]; } segs.push([x0, XE]);
    for (const sg of segs) { const len = sg[1] - sg[0]; B.box(len, .35, .55, (sg[0] + sg[1]) / 2, .17, s * 5.28, 0x9a97a8); B.box(len + .1, .14, .7, (sg[0] + sg[1]) / 2, .42, s * 5.28, 0xf6f9ff); }
  }
  /* --- ponts bossus --- */
  for (const br of BRIDGES) {
    const sh = new THREE.Shape(); sh.moveTo(-5, -1.7); sh.lineTo(-5, 0);
    for (let i = 1; i <= 12; i++) { const z = -5 + i / 12 * 10; sh.lineTo(z, Math.sin(i / 12 * PI) * .9 + .001); }
    sh.lineTo(5, -1.7); sh.lineTo(-5, -1.7);
    const ho = []; for (let i = 0; i <= 18; i++) { const a = PI - i / 18 * PI; ho.push(new THREE.Vector2(Math.cos(a) * 3.7, -1.6 + Math.sin(a) * 1.95)); } sh.holes.push(new THREE.Path(ho));
    const g = new THREE.ExtrudeGeometry(sh, { depth: br.x1 - br.x0, bevelEnabled: false }); B.geo(g, br.x0, 0, 0, 0x8a5a4a, PI / 2);
    for (const s of [0.18, br.x1 - br.x0 - .18]) for (let i = 0; i < 12; i++) {
      const z0 = -5 + i / 12 * 10, z1 = -5 + (i + 1) / 12 * 10, y0 = Math.sin(i / 12 * PI) * .9, y1 = Math.sin((i + 1) / 12 * PI) * .9, ang = Math.atan2(y1 - y0, z1 - z0);
      B.box(.34, .75, 10 / 12 + .05, br.x0 + s, (y0 + y1) / 2 + .37, (z0 + z1) / 2, 0x7a4e42, 0, -ang * 1);
      B.box(.5, .12, 10 / 12 + .08, br.x0 + s, (y0 + y1) / 2 + .78, (z0 + z1) / 2, 0xf6f9ff, 0, -ang);
      if (i % 2 === 0) { L.add(br.x0 + s, y0 + 1.0, z0, XMAS[i % XMAS.length]); }
    }
  }

  /* --- maisons --- */
  W.lightsFacade = [];
  function addHouse(cx, cz, rotY, w, floors, d, pi, gtype, opt) {
    opt = opt || {}; const h = floors * 3.6, sn = Math.sin(rotY), cs = Math.cos(rotY), loc = (lx, ly, lz) => [cx + lx * cs + lz * sn, ly, cz - lx * sn + lz * cs];
    const cols = w < 6.9 ? 2 : 3, v = (Math.floor(R() * 2)); const pal = PALS[pi];
    B.box(w, h, d, cx, h / 2, cz, pal.b, rotY);
    const fb = fbatch(cols, floors, pi, v); let p = loc(0, h / 2, d / 2 + .03); fb.b.put('plane', p[0], p[1], p[2], w, h, 1, 0xffffff, rotY);
    p = loc(0, h + .12, 0); B.box(w + .35, .4, d + .35, p[0], p[1], p[2], 0xf4f8ff, rotY);
    p = loc(0, h - .1, d / 2 + .14); B.box(w + .4, .3, .5, p[0], p[1], p[2], 0xf1ece0, rotY);
    const gh = Math.max(2.2, w * .42), pts = gablePts(gtype, w, gh);
    p = loc(0, h + .3, d / 2 - .8); B.geo(polyGeo(pts, .8), p[0], p[1], p[2], pal.b, rotY);
    p = loc(0, h + .3, d / 2 - .95); B.geo(polyGeo(pts, .5, 1.07), p[0], p[1] - .06, p[2], 0xf4efe6, rotY);
    p = loc(0, h + .3 + gh * .72, d / 2 + .45); B.box(.18, .18, 1.5, p[0], p[1], p[2], 0x3a281c, rotY);
    p = loc(0, h + .3 + gh * .72 - .3, d / 2 + 1.1); B.sph(.12, p[0], p[1], p[2], 0x8a8a96);
    for (let i = 0; i < pts.length - 1; i += 1) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .8)); for (let k = 0; k < n; k++) { const t = k / n; const q = loc(lerp(a[0], b[0], t), h + .35 + lerp(a[1], b[1], t), d / 2 + .12); L.add(q[0], q[1], q[2], XMAS[(i + k) % XMAS.length]); } }
    for (let i = 0; i <= Math.round(w / .8); i++) { const q = loc(-w / 2 + i * .8, h - .2, d / 2 + .3); L.add(q[0], q[1], q[2], XMAS[(i + 2) % XMAS.length]); }
    if (!opt.noLowLights) for (let i = 0; i <= Math.round(w / .9); i++) { const q = loc(-w / 2 + i * .9, 3.6 + Math.sin(i * 1.7) * .12, d / 2 + .25); L.add(q[0], q[1], q[2], XMAS[(i + 1) % XMAS.length]); }
    return { h, loc };
  }
  /* rangée de maisons le long d'un axe */
  const AOL = [];
  function houseRow(a0, a1, fixed, mode, depth) {
    let a = a0; const types = ['step', 'bell', 'neck', 'spout']; let k = 0;
    while (a < a1 - 5) {
      const cols = R() < .5 ? 2 : 3, w = cols * 2.7 * (.96 + R() * .08), floors = 3 + (R() < .5 ? 1 : 0); let ww = w; if (a + ww > a1) ww = a1 - a; if (ww < 5) break;
      const c = a + ww / 2, pi = Math.floor(R() * PALS.length), gt = types[(k++ + Math.floor(R() * 3)) % 4];
      AOL.push([mode, c, fixed, ww]);
      if (mode === 'N') addHouse(c, fixed - depth / 2, 0, ww, floors, depth, pi, gt);
      else if (mode === 'S') addHouse(c, fixed + depth / 2, PI, ww, floors, depth, pi, gt);
      else if (mode === 'WL') addHouse(fixed - depth / 2, c, PI / 2, ww, floors, depth, pi, gt);
      else if (mode === 'WR') addHouse(fixed + depth / 2, c, -PI / 2, ww, floors, depth, pi, gt);
      a += ww;
    }
  }
  houseRow(XW, 3, -13, 'N', 9); houseRow(17, 47, -13, 'N', 9);
  houseRow(XW, -33, 13, 'S', 9); houseRow(-22, -12, 13, 'S', 9); houseRow(12, 47, 13, 'S', 9);
  houseRow(MZ + 8, -13, 56, 'WL', 9); houseRow(MZ + 8, -13, 64, 'WR', 9);
  houseRow(13, CZ - 15, 56, 'WL', 9); houseRow(13, CZ - 15, 64, 'WR', 9);
  /* fonds de canal / place sud : plus aucun vide visible */
  houseRow(-13, 13, XW, 'WL', 9); houseRow(-13, 13, XE, 'WR', 9); houseRow(-12, 12, 24, 'S', 9);
  addHouse(47.5, MZ + 4, PI / 2, 8.1, 4, 9, 1, 'bell'); addHouse(72.5, MZ + 4, -PI / 2, 8.1, 4, 9, 4, 'step');
  addHouse(45.5, CZ - 11, PI / 2, 8.1, 3, 9, 0, 'step'); addHouse(45.5, CZ - 3, PI / 2, 8.1, 4, 9, 5, 'neck'); addHouse(74.5, CZ - 11, -PI / 2, 8.1, 4, 9, 2, 'spout'); addHouse(74.5, CZ - 3, -PI / 2, 8.1, 3, 9, 3, 'bell');

  /* --- boutique gourmande --- */
  {
    const cx = -27.5, cz = 13, w = 11, d = 9, h = 7.6;
    B.box(w, h, d, cx, h / 2, cz + d / 2, 0xe3b98a, 0);
    const tex = canvasTex(484, 334, (x, W2, H2) => {
      x.fillStyle = '#f0c9a2'; x.fillRect(0, 0, W2, H2); x.strokeStyle = '#d8ab80'; x.lineWidth = 1.5; for (let y = 0; y < H2; y += 9) { x.beginPath(); x.moveTo(0, y); x.lineTo(W2, y); x.stroke(); }
      for (let i = 0; i < 3; i++) drawWindow(x, 80 + i * 162, 76, rng(30 + i));
      x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 150, W2, 6);
      // vitrine
      x.fillStyle = '#6a3a22'; x.fillRect(20, 176, 270, 158); const g = x.createLinearGradient(0, 186, 0, 330); g.addColorStop(0, '#ffe7a6'); g.addColorStop(1, '#ffb455'); x.fillStyle = g; x.fillRect(32, 188, 246, 142);
      x.fillStyle = '#7a4a2a'; for (let i = 0; i < 3; i++)x.fillRect(32, 222 + i * 36, 246, 6);
      const cols = ['#d9232d', '#2f8f4e', '#f2a31a', '#e8648c', '#7a4a2a', '#ffffff', '#3f8ef0'];
      for (let r = 0; r < 4; r++)for (let c = 0; c < 8; c++) { x.fillStyle = cols[(r * 3 + c) % cols.length]; x.beginPath(); x.arc(46 + c * 30, 214 + r * 36 - (r === 3 ? -4 : 0), 10, 0, TAU); x.fill(); }
      x.fillStyle = '#fff'; x.fillRect(150, 188, 4, 142);
      // porte
      x.fillStyle = '#e9e3d6'; x.fillRect(330, 170, 122, 164); x.fillStyle = '#7b2530'; x.fillRect(340, 180, 102, 154); x.fillStyle = '#ffd98a'; x.fillRect(352, 192, 78, 56); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(389, 192, 4, 56);
      x.strokeStyle = '#2f8f4e'; x.lineWidth = 9; x.beginPath(); x.arc(391, 282, 18, 0, TAU); x.stroke(); x.fillStyle = '#d9232d'; x.fillRect(381, 296, 20, 7);
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8def5 })); front.position.set(cx, h / 2, cz - .02); front.rotation.y = PI; sc.add(front);
    B.box(w + .4, .5, d + .4, cx, h + .25, cz + d / 2, 0xf4f8ff);
    const pts = gablePts('bell', w, 3.6); B.geo(polyGeo(pts, .8), cx, h, cz + .8, 0xe3b98a, PI); B.geo(polyGeo(pts, .5, 1.07), cx, h - .06, cz + .95, 0xf4efe6, PI);
    // auvent rayé
    for (let i = 0; i < 12; i++) { const x0 = cx + 5.6 - i * (11.2 / 12) - .47; B.box(11.2 / 12, .12, 2.1, x0, 3.5, cz - 1.0, i % 2 ? 0xffffff : 0xd9232d, 0, -.32); }
    for (let i = 0; i < 12; i++) { const x0 = cx + 5.6 - i * (11.2 / 12) - .47; B.box(11.2 / 12, .28, .14, x0, 2.78, cz - 1.93, i % 2 ? 0xffffff : 0xd9232d); L.add(x0, 2.7, cz - 2.0, XMAS[i % XMAS.length]); }
    // enseigne
    const sign = signMesh('Maison de Noël', 7.6, 1.5, { bg: '#7a1c26', fg: '#fff0c8', stroke: '#3a0a10', fs: 66, w: 640, h: 126 }); sign.position.set(cx, 4.7, cz - .55); sign.rotation.y = PI; sc.add(sign); W.shopSign = sign;
    for (let i = 0; i < 18; i++)L.add(cx - 3.8 + i * .45, 5.6 - Math.sin(i / 17 * PI) * .3, cz - .7, XMAS[i % XMAS.length]);
    // décor devant
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++)B.cyl(.12, .5, cx + s * 5.9, .3 + i * .5, cz - 1.6, i % 2 ? 0xffffff : 0xd9232d, true); B.sph(.26, cx + s * 5.9, 3.2, cz - 1.6, 0xd9232d); }
    snowmanB(B, cx - 7.2, cz - 2.2, .75, PI); COLL.push({ x: cx - 7.2, z: cz - 2.2, r: .8 });
    B.cyl(.55, .9, cx + 7, .45, cz - 2.0, 0x7a4a2a, false); B.sph(.5, cx + 7, 1.05, cz - 2.0, 0xd9232d); COLL.push({ x: cx + 7, z: cz - 2.0, r: .7 });
    treeB(B, L, cx - 5.8, 0, cz - 2.6, 3.0, { decor: true, n: 8, bulbs: 18 }); COLL.push({ x: cx - 5.8, z: cz - 2.6, r: .8 });
  }
  /* --- atelier des lutins --- */
  {
    const cx = 10, cz = -13, w = 14, d = 10, h = 8.4;
    B.box(w, h, d, cx, h / 2, cz - d / 2, 0x8a3a2a);
    const tex = canvasTex(560, 336, (x, W2, H2) => {
      x.fillStyle = '#9a4430'; x.fillRect(0, 0, W2, H2); x.strokeStyle = '#6e2a1c'; x.lineWidth = 3; for (let xx = 0; xx < W2; xx += 28) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, H2); x.stroke(); }
      x.fillStyle = '#2f7d4a'; x.fillRect(0, 150, W2, 10); x.fillRect(0, 0, W2, 12); x.fillStyle = '#ffd76a'; for (let i = 0; i < 28; i++)x.fillRect(i * 20 + 4, 152, 8, 6);
      for (const wx of [60, 160, 400, 500]) { for (const wy of [78]) { x.fillStyle = '#f3eee4'; x.fillRect(wx - 34, wy - 46, 68, 92); const g = x.createLinearGradient(0, wy - 40, 0, wy + 40); g.addColorStop(0, '#ffe7a0'); g.addColorStop(1, '#ffaa44'); x.fillStyle = g; x.fillRect(wx - 28, wy - 40, 56, 80); x.fillStyle = '#2f7d4a'; x.beginPath(); x.moveTo(wx - 12, wy + 40); x.lineTo(wx - 12, wy + 6); x.lineTo(wx - 22, wy + 6); x.lineTo(wx - 6, wy - 12); x.lineTo(wx, wy - 4); x.lineTo(wx + 6, wy - 12); x.lineTo(wx + 22, wy + 6); x.lineTo(wx + 12, wy + 6); x.lineTo(wx + 12, wy + 40); x.fill(); x.fillStyle = '#c8232c'; x.beginPath(); x.moveTo(wx - 8, wy - 12); x.lineTo(wx, wy - 36); x.lineTo(wx + 8, wy - 12); x.fill(); x.fillStyle = '#f3eee4'; x.fillRect(wx - 2, wy - 40, 4, 80); x.fillRect(wx - 28, wy - 2, 56, 4); x.fillStyle = '#fff'; x.fillRect(wx - 40, wy + 46, 80, 9); } }
      for (const wx of [60, 160, 400, 500]) { x.fillStyle = '#f3eee4'; x.fillRect(wx - 34, 196, 68, 92); const g = x.createLinearGradient(0, 200, 0, 284); g.addColorStop(0, '#ffe7a0'); g.addColorStop(1, '#ffaa44'); x.fillStyle = g; x.fillRect(wx - 28, 202, 56, 80); x.fillStyle = '#f3eee4'; x.fillRect(wx - 2, 202, 4, 80); x.fillRect(wx - 28, 240, 56, 4); drawStar(x, wx, 224, 14, 6, '#c8232c'); }
      // grande porte
      x.fillStyle = '#e9e3d6'; x.fillRect(222, 170, 116, 166); x.fillStyle = '#2f7d4a'; x.fillRect(230, 178, 100, 158); x.fillStyle = '#1f5a34'; x.fillRect(278, 178, 4, 158); drawStar(x, 255, 226, 18, 8, '#ffd76a'); drawStar(x, 305, 226, 18, 8, '#ffd76a');
      x.fillStyle = '#ffd76a'; x.fillRect(264, 258, 8, 8); x.fillRect(288, 258, 8, 8);
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8def5 })); front.position.set(cx, h / 2, cz + .02); sc.add(front);
    // toit à pignon enneigé
    for (const sg of [-1, 1]) { B.box(w + 1.2, .5, 6.0, cx, h + 1.6, cz - d / 2 + sg * 2.6, 0x5a2d22, 0, sg * .5, 0); B.box(w + 1.3, .35, 5.9, cx, h + 1.95, cz - d / 2 + sg * 2.6, 0xf4f8ff, 0, sg * .5, 0); }
    B.box(w + .4, .4, d + .4, cx, h + .2, cz - d / 2, 0x5a2d22);
    const pts = [[-7.6, 0], [0, 3.1], [7.6, 0]]; B.geo(polyGeo(pts, .5), cx, h, cz - .5, 0x8a3a2a); B.geo(polyGeo(pts, .4, 1.05), cx, h - .05, cz - .65, 0xf4efe6);
    // cheminée + cadeau géant sur le toit
    B.box(1.6, 3, 1.6, cx + 4.8, h + 3, cz - 5.5, 0x7a3a2e); B.box(1.9, .35, 1.9, cx + 4.8, h + 4.6, cz - 5.5, 0xf4f8ff);
    B.box(2.2, 1.8, 2.2, cx - 3.5, h + 2.9, cz - 4.2, 0xc8232c); B.box(2.3, 1.82, .5, cx - 3.5, h + 2.9, cz - 4.2, 0xffd76a); B.box(.5, 1.82, 2.3, cx - 3.5, h + 2.9, cz - 4.2, 0xffd76a); B.sph(.5, cx - 3.9, h + 4.1, cz - 4.2, 0xffd76a, .7); B.sph(.5, cx - 3.1, h + 4.1, cz - 4.2, 0xffd76a, .7);
    const sign = signMesh('Seras-tu me battre ?', 8, 1.3, { bg: '#0d3a44', fg: '#8afaff', stroke: '#06222a', fs: 56, w: 640, h: 120 }); sign.position.set(cx, 4.75, cz + .5); sc.add(sign);
    for (let i = 0; i < 20; i++)L.add(cx - 7 + i * .74, h - .2 + Math.sin(i / 19 * PI) * -.35, cz + .35, XMAS[i % XMAS.length]);
    for (let i = 0; i < 20; i++)L.add(cx - 7 + i * .74, 3.8 - Math.sin(i / 19 * PI) * .3, cz + .35, XMAS[(i + 2) % XMAS.length]);
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++)B.cyl(.15, .5, cx + s * 4, .3 + i * .5, cz + 1.6, i % 2 ? 0xffffff : 0xd9232d, true); B.sph(.32, cx + s * 4, 4.3, cz + 1.6, 0xd9232d); COLL.push({ x: cx + s * 4, z: cz + 1.6, r: .4 }); }
    treeB(B, L, cx - 6, 0, cz + 2.3, 4.2, { decor: true, n: 12, bulbs: 26 }); COLL.push({ x: cx - 6, z: cz + 2.3, r: 1 });
    treeB(B, L, cx + 6, 0, cz + 2.3, 4.2, { decor: true, n: 12, bulbs: 26 }); COLL.push({ x: cx + 6, z: cz + 2.3, r: 1 });
    W.chimney = new THREE.Vector3(cx + 4.8, h + 5, cz - 5.5);
  }
  /* --- maison mystérieuse (fond de la ruelle nord) --- */
  {
    const cx = 60, cz = MZ, w = 8.1, d = 10, floors = 4; const hh = addHouse(cx, cz - d / 2, 0, w, floors, d, 3, 'neck', { noLowLights: true });
    W.mystery = { x: cx, z: cz };
    B.box(2.4, .12, 1.6, cx, .12, cz + 1.2, 0x2f7d4a); B.box(.3, 1.2, .3, cx - 3.6, .6, cz + 1.4, 0x5a3820); B.box(1.0, .6, .5, cx - 3.6, 1.35, cz + 1.4, 0x2a5fa0);
    for (const s of [-1, 1]) { B.cyl(.07, 3.2, cx + s * 1.9, 1.6, cz + 1.0, 0x222630); B.box(.5, .6, .5, cx + s * 1.9, 3.5, cz + 1.0, 0xcfffe0); L.add(cx + s * 1.9, 3.5, cz + 1.0, 0x66ffaa); }
    const q = signMesh('?', 1.8, 1.8, { w: 128, h: 128, fs: 110, fg: '#ffe27a', stroke: '#2a1a00', bg: 'rgba(40,20,90,.85)', border: '#66ffaa', r: 60 }); q.position.set(cx, 5.2, cz + .6); sc.add(q); W.qSign = q;
    const s2 = signMesh('Maison mystérieuse', 6.2, 1.1, { bg: '#2a2150', fg: '#e8f0ff', fs: 56, w: 640, h: 112, border: '#66ffaa' }); s2.position.set(cx, 4.2, cz + .55); sc.add(s2);
    treeB(B, L, cx - 5.5, 0, cz + 3, 4, { decor: true, n: 10, bulbs: 22 }); COLL.push({ x: cx - 5.5, z: cz + 3, r: 1 });
    treeB(B, L, cx + 5.5, 0, cz + 3, 4, { decor: true, n: 10, bulbs: 22 }); COLL.push({ x: cx + 5.5, z: cz + 3, r: 1 });
  }
  /* --- arche de la place de Noël (vert et blanc) --- */
  {
    const cx = 60, cz = CZ;
    for (const s of [-1, 1]) { for (let i = 0; i < 16; i++)B.cyl(.55, .5, cx + s * 8, .25 + i * .5, cz, i % 2 ? 0xffffff : 0x0a9a45, true); COLL.push({ x: cx + s * 8, z: cz, r: .8 }); B.sph(.7, cx + s * 8, 8.4, cz, 0xffd76a); }
    B.box(17.4, 2.6, 1, cx, 9.4, cz, 0x0b3a22);
    for (let i = 0; i < 34; i++)B.box(.5, .5, 1.02, cx - 8.5 + i * .5, 8.4 + ((i % 2)) * .5 + .25, cz, (i % 2) ? 0xffffff : 0x0a9a45);
    const sg = signMesh('PLACE DE NOËL', 16, 2.2, { bg: '#0a9a45', fg: '#ffffff', fs: 82, w: 768, h: 106, stroke: '#054a22' }); sg.position.set(cx, 9.5, cz - .55); sg.rotation.y = PI; sc.add(sg);
    const sg2 = sg.clone(); sg2.position.z = cz + .55; sg2.rotation.y = 0; sc.add(sg2);
    for (let i = 0; i < 40; i++)L.add(cx - 8.2 + i * .42, 10.9 + Math.sin(i * .5) * .1, cz - .2, XMAS[i % XMAS.length]);
    for (let i = 0; i < 12; i++) { const t = i / 11; L.add(cx - 8, 8.2 - 0, cz - .2 + 0, 0xffffff); }
    // fanions
    for (let i = 0; i < 14; i++) { B.put('cone6', cx - 7.5 + i * 1.15, 7.8, cz - .8, .28, .6, .28, [0x0a9a45, 0xffffff][i % 2], 0, PI, 0); }
    // cadeaux empilés (emballés) au pied de l'arche
    for (const [gx, gz, gs, gc] of [[5, -9, 1.5, 0xd9232d], [6.4, -9.6, 1.1, 0x0a9a45], [4.6, -10.2, 1.0, 0xffffff]]) { B.box(gs, gs * .85, gs, cx + gx, gs * .42, cz + gz, gc, .3); B.box(gs * 1.02, gs * .2, gs * 1.02, cx + gx, gs * .42, cz + gz, 0xffd76a, .3); B.sph(gs * .2, cx + gx, gs * .9, cz + gz, 0xffd76a, .7); }
    COLL.push({ x: cx + 5.4, z: cz - 9.4, r: 1.6 });
    // petits sapins illuminés le long de la place
    for (const sx of [-1, 1]) for (let zz = CZ - 13; zz <= CZ - 2; zz += 3.6) { treeB(B, L, cx + sx * 8.8, 0, zz, 3.6, { decor: true, n: 8, bulbs: 14 }); COLL.push({ x: cx + sx * 8.8, z: zz, r: .9 }); }
  }
  /* --- pavillon du circuit : ferme le fond de la ruelle sud --- */
  {
    const cx = 60, cz = CZ + 1, w = 20, h = 9.5, d = 10;
    B.box(w, h, d, cx, h / 2, cz + d / 2, 0x2b2858); B.box(w + .8, .5, d + .8, cx, h + .25, cz + d / 2, 0xf4f8ff);
    const gt = canvasTex(640, 300, (x, W2, H2) => {
      const bg = x.createLinearGradient(0, 0, 0, H2); bg.addColorStop(0, '#3a3470'); bg.addColorStop(1, '#241f4f'); x.fillStyle = bg; x.fillRect(0, 0, W2, H2);
      x.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < H2; y += 14) x.fillRect(0, y, W2, 2);
      for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#ffffff' : '#0a9a45'; x.fillRect(i * 20, j * 20, 20, 20); }
      const c0 = 320, bw = 230, top = 66, rr = bw / 2;
      x.fillStyle = '#fff3d6'; x.beginPath(); x.moveTo(c0 - rr - 14, H2); x.lineTo(c0 - rr - 14, top + rr); x.arc(c0, top + rr, rr + 14, PI, 0); x.lineTo(c0 + rr + 14, H2); x.fill();
      const g = x.createLinearGradient(0, top, 0, H2); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#ff9a3c'); x.fillStyle = g;
      x.beginPath(); x.moveTo(c0 - rr, H2); x.lineTo(c0 - rr, top + rr); x.arc(c0, top + rr, rr, PI, 0); x.lineTo(c0 + rr, H2); x.fill();
      x.fillStyle = '#eef4ff'; x.fillRect(c0 - rr, H2 - 30, bw, 30);
      for (let k = 0; k < 4; k++) { const yy = top + rr - 10 + k * 40, ww = 40 + k * 24; x.fillStyle = k % 2 ? '#1f7a3f' : '#0a9a45'; x.beginPath(); x.moveTo(c0, yy - 34); x.lineTo(c0 + ww, yy + 22); x.lineTo(c0 - ww, yy + 22); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(c0 - ww * .7, yy + 16, ww * 1.4, 6); }
      x.fillStyle = '#ffd76a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, an = -PI / 2 + i * PI / 5; x.lineTo(c0 + Math.cos(an) * r, top + rr - 54 + Math.sin(an) * r); } x.fill();
      for (const [bx, by, bc] of [[-18, 20, '#d9232d'], [22, 56, '#ffffff'], [-34, 70, '#ffd76a'], [8, 100, '#d9232d'], [-8, 128, '#ffffff']]) { x.fillStyle = bc; x.beginPath(); x.arc(c0 + bx, top + rr + by - 30, 6, 0, TAU); x.fill(); }
      for (const wx of [78, 168, 472, 562]) drawWindow(x, wx, 190, rng(wx));
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: gt, color: 0xd8def5 })); front.position.set(cx, h / 2, cz - .02); front.rotation.y = PI; sc.add(front);
    for (let i = 0; i < 31; i++) L.add(cx - 9.6 + i * .64, 8.1 - Math.sin(i / 30 * PI) * .35, cz - .5, XMAS[i % XMAS.length]);
    const sg = signMesh('ES-TU UN VRAI FAN DE L\'ASSE ?', 12.4, 1.3, { bg: '#0a9a45', fg: '#ffffff', fs: 52, w: 880, h: 92, stroke: '#054a22' }); sg.position.set(cx, 7.1, cz - .6); sg.rotation.y = PI; sc.add(sg);
  }
  /* --- sapin géant et marché sur la place --- */
  treeB(B, L, 0, 0, 19, 12, { decor: true, n: 46, bulbs: 120 }); COLL.push({ x: 0, z: 19, r: 2.4 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; const gx = Math.cos(a) * 3.6, gz = 19 + Math.sin(a) * 3.6; B.box(1.1, .9, 1.1, gx, .45, gz, [0xd9232d, 0x2f8f4e, 0xf0deb0, 0x27407f][i % 4], a); B.box(1.14, .2, .25, gx, .6, gz, 0xffd76a, a); B.box(.25, .92, 1.14, gx, .46, gz, 0xffd76a, a); }
  function stall(x, z, ry, c1) {
    B.box(3, 1.1, 1.4, x, .55, z, 0x7a4a2a, ry); const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const s of [-1, 1]) B.box(.14, 3, .14, x + s * 1.4 * cs, 1.5, z - s * 1.4 * sn, 0x5a3820, ry);
    for (let i = 0; i < 8; i++) { const lx = -1.4 + i * .4 + .2; B.box(.4, .1, 2.0, x + lx * cs + .0, 3.15, z - lx * sn, i % 2 ? 0xffffff : c1, ry, .0); L.add(x + lx * cs + sn * .9, 2.95, z - lx * sn + cs * .9, XMAS[i % XMAS.length]); }
    B.box(3.3, .25, 2.3, x, 3.35, z, 0xf4f8ff, ry);
    for (let i = 0; i < 5; i++)B.sph(.17, x + (-1.1 + i * .55) * cs, 1.25, z - (-1.1 + i * .55) * sn, [0xd9232d, 0xf2a31a, 0xffffff, 0x7a4a2a, 0xe8648c][i]);
    COLL.push({ x, z, r: 1.6 });
  }
  stall(-8, 19.5, -PI / 2.4, 0xd9232d); stall(8, 19.5, PI / 2.4, 0x2f8f4e); stall(-6.5, 14.8, 0, 0x2a5fa0); stall(6.5, 14.8, 0, 0xd9232d);
  /* --- lampadaires --- */
  const lampXs = []; for (let x = XW + 4; x <= XE - 3; x += 12) { if (BRIDGES.some(b => x > b.x0 - 5 && x < b.x1 + 5)) continue; lampXs.push(x); }
  const lampGlow = [];
  for (const x of lampXs) for (const s of [-1, 1]) {
    const z = s * 5.9; B.cyl(.09, 4.6, x, 2.3, z, 0x23262e, true); B.box(.7, .15, .7, x, 4.7, z, 0x23262e); B.box(.5, .7, .5, x, 5.15, z, 0xffe4a0); B.cone(.5, .45, x, 5.65, z, 0x23262e, true); B.sph(.14, x, 5.9, z, 0xf4f8ff);
    COLL.push({ x, z, r: .3 }); L.add(x, 5.15, z, 0xffd68a); L.add(x, 5.15, z, 0xffd68a); lampGlow.push([x, z]);
  }
  /* lampes de ruelles */
  for (const zz of [-20, -32, 20, 32, CZ - 6]) for (const xx of [57.5, 62.5]) { const z = zz; B.cyl(.08, 4.2, xx, 2.1, z, 0x23262e, true); B.box(.5, .6, .5, xx, 4.5, z, 0xffe4a0); B.cone(.45, .4, xx, 5.0, z, 0x23262e, true); L.add(xx, 4.5, z, 0xffd68a); COLL.push({ x: xx, z, r: .3 }); lampGlow.push([xx, z]); }
  /* --- sapins en bacs, bancs, vélos --- */
  for (let x = XW + 4; x <= XE - 3; x += 17) for (const s of [-1, 1]) {
    const px = x + (s > 0 ? 7 : 0), pz = s * 11.8; if (BRIDGES.some(b => px > b.x0 - 4 && px < b.x1 + 4)) continue; if (px > 54 && px < 66) continue; if (px > -3 && px < 24 && s < 0) continue; if (px > -36 && px < -19 && s > 0) continue; if (Math.abs(px) < 14 && s > 0) continue;
    B.box(1.1, .6, 1.1, px, .3, pz, 0x7a4a2a); treeB(B, L, px, .6, pz, 3.6, { decor: true, n: 9, bulbs: 22 }); COLL.push({ x: px, z: pz, r: .8 });
  }
  W.hides = [];
  const bikeCols = [0xd9232d, 0x2a5fa0, 0x2f8f4e, 0xf2a31a, 0x111111, 0xe8648c];
  function bike(x, z, ry, c) {
    const cs = Math.cos(ry), sn = Math.sin(ry), P = (lx, y) => [x + lx * cs, y, z - lx * sn];
    for (const lx of [-.62, .62]) { const p = P(lx, .45); B.put('tor', p[0], p[1], p[2], .45, .45, .45, 0x222222, ry, 0, 0); }
    const seg = (a, b, w) => { const pa = P(a[0], a[1]), pb = P(b[0], b[1]); const dx = pb[0] - pa[0], dz = pb[2] - pa[2], dy = pb[1] - pa[1], len = Math.hypot(dx, dz), ang = Math.atan2(dy, len); B.box(Math.hypot(len, dy), w || .06, w || .06, (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2, c, ry, 0, ang); };
    seg([-.62, .45], [-.1, .45]); seg([-.1, .45], [.2, 1.0]); seg([-.62, .45], [-.3, .95]); seg([-.3, .95], [.2, 1.0]); seg([.2, 1.0], [.62, .45]); seg([.2, 1.0], [.28, 1.2]); seg([.28, 1.2], [.35, 1.2], .05);
    const sp = P(-.32, .98); B.box(.34, .07, .18, sp[0], sp[1] + .05, sp[2], 0x2a2a2a, ry); const bp = P(.78, .85); B.box(.36, .22, .4, bp[0], bp[1], bp[2], 0x6b4a2a, ry);
    COLL.push({ x, z, r: .6 });
  }
  const bikeSpots = [[-40, 5.6], [-36, -5.6], [-30, 5.6], [-24, 5.6], [-20, -5.6], [-12, -5.6], [-10, 5.6], [10, -5.6], [14, 5.6], [24, -5.6], [28, 5.6], [36, -5.6], [40, 5.6], [48, 5.6], [48, -5.6], [70, -5.6]];
  bikeSpots.forEach((b, i) => bike(b[0], b[1] + (b[1] > 0 ? .3 : -.3), (i % 2 ? PI : 0), bikeCols[i % bikeCols.length]));
  for (const [x, z] of [[57.4, -24], [62.6, -30], [57.4, 24], [62.6, 32], [57.4, 38]]) bike(x, z, PI / 2, bikeCols[Math.floor(R() * 6)]);
  for (const [x, z] of [[-16, 7], [40, -8], [22, -8], [-40, 8], [57.5, -28], [62.5, 36]]) { snowmanB(B, x, z, .8, R() * TAU); COLL.push({ x, z, r: .8 }); }
  W.hides = [[-18, 11.5], [-13, -11.8], [8, 11.8], [38, 11.7], [45, -11.6], [-38, -11.7], [-40, 11.8], [-29, -11], [60.5, -26], [60.5, 34]];
  /* --- finitions : stands à enseigne, bancs, boîtes aux lettres, couronnes, neige, guirlandes, lutins --- */
  function stallS(x, z, txt, c1, bg) {
    stall(x, z, 0, c1);
    for (const f of [0, PI]) { const m = signMesh(txt, 3.2, .62, { bg, fg: '#fff3d6', fs: 50, w: 512, h: 100, border: '#ffd76a' }); m.material = m.material.clone(); m.material.side = THREE.FrontSide; m.position.set(x, 4.0, z + (f ? -1.22 : 1.22)); m.rotation.y = f; sc.add(m); }
    B.cyl(.35, .45, x + 1.15, 1.35, z, 0x3a3a44); B.cyl(.3, .08, x + 1.15, 1.6, z, 0xf4f8ff);
    for (let i = 0; i < 3; i++) L.add(x + 1.15 + (i - 1) * .1, 1.9 + i * .35, z, 0xffffff);
  }
  stallS(-40, 10.8, 'CHOCOLAT CHAUD', 0x7a4a2a, '#5a2f18'); stallS(20, 10.8, 'STROOPWAFELS', 0xe8a84a, '#8a4a18'); stallS(-30, -10.8, 'MARRONS CHAUDS', 0xd9232d, '#6b1a1a'); stallS(34, -10.8, 'FRITES MAISON', 0x2a5fa0, '#1c3a6a');
  function bench(x, z, ry) {
    B.box(1.9, .12, .6, x, .52, z, 0x8a5a2a, ry); B.box(1.9, .6, .1, x - Math.sin(ry) * .3, .95, z - Math.cos(ry) * .3, 0x7a4a22, ry); for (const s of [-.8, .8]) B.box(.12, .5, .5, x + s * Math.cos(ry), .25, z - s * Math.sin(ry), 0x23262e, ry);
    B.box(2.0, .1, .7, x, .62, z, 0xf6f9ff, ry); COLL.push({ x, z, r: .9 });
  }
  for (const [x, z] of [[-20, 7.4], [16, 7.4], [38, 7.4], [-34, -7.4], [-14, -7.4], [30, -7.4], [50, -7.4]]) bench(x, z, z > 0 ? PI : 0);
  function postbox(x, z) { B.box(.55, 1.15, .45, x, .58, z, 0xd9232d); B.cyl(.28, .45, x, 1.2, z, 0xd9232d, true); B.box(.4, .08, .05, x, 1.0, z + .24, 0x1a1a1a); B.box(.3, .3, .06, x, .5, z + .24, 0xffd76a); COLL.push({ x, z, r: .5 }); }
  postbox(-23.6, 12.3); postbox(13.8, -12.3); postbox(55.2, 16); postbox(64.8, -16);
  function bin(x, z) { B.cyl(.32, .8, x, .4, z, 0x4a5a4a); B.cyl(.35, .1, x, .85, z, 0xcfd4da); B.cyl(.3, .08, x, .9, z, 0xf6f9ff); COLL.push({ x, z, r: .4 }); }
  for (const [x, z] of [[-18, 12.4], [22, -12.4], [44, 12.4], [-36, -12.4], [57, 28], [63, -26]]) bin(x, z);
  for (const x of lampXs) for (const s of [-1, 1]) { const z = s * 5.9 + s * .3; B.put('tor', x, 3.7, z, .5, .5, .5, 0x2f8f4e, 0, 0, 0); B.put('tor', x, 3.7, z, .38, .38, .38, 0xf4f8ff, 0, 0, 0); B.sph(.13, x - .22, 3.15, z + s * .06, 0xd9232d); B.sph(.13, x + .22, 3.15, z + s * .06, 0xd9232d); }
  { const rs2 = rng(5);
    for (let x = XW + 2; x < XE - 1; x += 2.2 + rs2() * 1.6) for (const sz of [-1, 1]) { if (Math.abs(x - 10) < 3.5 && sz < 0) continue; if (Math.abs(x + 27.5) < 3.5 && sz > 0) continue; if (BRIDGES.some(b => x > b.x0 - 1 && x < b.x1 + 1)) continue; if (Math.abs(x) < 13 && sz > 0) continue; B.sph(.45 + rs2() * .5, x, .03, sz * 12.55, 0xf6f9ff, .38, .55); }
    for (let z = MZ + 9; z < CZ - 14; z += 2.4 + rs2() * 1.6) { if (z > -14 && z < 14) continue; for (const x of [56.6, 63.4]) B.sph(.4 + rs2() * .4, x, .03, z, 0xf6f9ff, .38, .6); } }
  for (const z of [-20, -30, 20, 32, CZ - 6]) L.line({ x: 56, y: 8.4, z }, { x: 64, y: 8.4, z }, 16, 1.3, XMAS);
  W.npcs = [];
  for (const [x, z, t, ry, pose] of [[-8.4, 17, 1, .6, 'cheer'], [8.4, 17, 0, -.6, 'wave'], [5.4, -9.6, 0, 0, 'wave'], [14.6, -9.6, 1, 0, 'swing'], [-31.2, 10.2, 1, -.4, 'wave'], [54.2, CZ - 9, 0, 1.2, 'cheer'], [65.8, MZ + 7, 1, -1.2, 'wave']]) {
    const e = makeElf(t); e.root.position.set(x, 0, z); e.root.rotation.y = ry; e.pose = pose; sc.add(e.root); W.npcs.push({ p: e, x, z }); COLL.push({ x, z, r: .55 });
  }
  /* --- ciel lointain : silhouettes, église, moulin --- */
  const rs = rng(77);
  for (let i = 0; i < 46; i++) { const x = -110 + i * 6.2 + rs() * 2, h = 16 + rs() * 22, s = rs() < .5 ? -1 : 1, bw = 5 + rs() * 3, bz = s * (34 + rs() * 12), lx = x + rs() * 2 - 1, ly = 6 + rs() * (h - 6), lit = rs() < .6; if (x + bw / 2 > 36 && x - bw / 2 < 86) continue; B.box(bw, h, 6, x, h / 2, bz, 0x2e2f62); if (lit) L.add(lx, ly, s * 31, 0xffd27a); }
  B.box(7, 46, 7, -26, 23, -60, 0x4a3d70); B.cone(4.5, 18, -26, 55, -60, 0x2a3a6a, true); B.box(.3, 5, .3, -26, 66, -60, 0xffd76a); L.add(-26, 44, -56, 0xffe9a0); L.add(-26, 44, -56, 0xffe9a0);
  B.cone(5.5, 14, 92, 14, -78, 0x6a4a40, true); B.cyl(3.2, 20, 92, 10, -78, 0x8a5a48, true); B.cone(3.8, 4, 92, 21, -78, 0x4a3a50, true);
  const blades = new THREE.Group(); blades.position.set(92, 17, -72); for (let i = 0; i < 4; i++) { const bm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 15, .3), lamb(0xe8dcc4)); bm.position.y = 0; const g = new THREE.Group(); g.rotation.z = i * PI / 2; bm.position.y = 7.5; g.add(bm); blades.add(g); } sc.add(blades); W.blades = blades;
  sc.add(B.build());
  for (const k in facades) { const f = facades[k]; sc.add(f.b.build(new THREE.MeshBasicMaterial({ map: f.tex, color: 0xd6dcf5 }))); }
  /* --- guirlandes qui traversent le canal --- */
  for (let x = XW + 4; x <= XE - 3; x += 8) { if (BRIDGES.some(b => x > b.x0 - 1 && x < b.x1 + 1)) continue; if (Math.abs(x) < 13) continue; L.line({ x, y: 9.2, z: -13 }, { x, y: 9.2, z: 13 }, 34, 3.4, XMAS); }
  const lt = L.build(.62, { maxPx: 20 }); sc.add(lt); W.lights = lt;
  /* --- ombres douces : pied des façades, arbres, lampadaires, bonshommes de neige... --- */
  { const aoTex = canvasTex(4, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(10,8,30,.78)'); g.addColorStop(.45, 'rgba(10,8,30,.3)'); g.addColorStop(1, 'rgba(10,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const AB = new Batch(), yw = { N: 0, S: PI, WL: PI / 2, WR: -PI / 2 };
    for (const [mode, c, f, ww] of AOL) { const o = 1.25; let x, z; if (mode === 'N') { x = c; z = f + o; } else if (mode === 'S') { x = c; z = f - o; } else if (mode === 'WL') { x = f + o; z = c; } else { x = f - o; z = c; } AB.put('plane', x, .08, z, ww, o * 2, 1, 0xffffff, yw[mode], -PI / 2, 0); }
    sc.add(AB.build(new THREE.MeshBasicMaterial({ map: aoTex, vertexColors: true, transparent: true, depthWrite: false })));
    const SB = new Batch(); for (const q of COLL) SB.put('plane', q.x + .12, .085, q.z + .1, Math.max(.9, q.r * 2.9), Math.max(.9, q.r * 2.9), 1, 0xffffff, 0, -PI / 2, 0);
    sc.add(SB.build(new THREE.MeshBasicMaterial({ map: glowTex, color: 0x0a0820, vertexColors: false, transparent: true, opacity: .5, depthWrite: false }))); }
  /* --- ciel : étoiles et grosse lune --- */
  W.sky = new THREE.Group(); sc.add(W.sky);
  { const sp = [], r = rng(31); for (let i = 0; i < 360; i++) { const a = r() * TAU, e = .3 + Math.pow(r(), .75) * .95, R = 300; sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    const st = new THREE.Points(g, new THREE.PointsMaterial({ size: 4.2, sizeAttenuation: false, map: flakeTex, transparent: true, depthWrite: false, fog: false, opacity: .85, color: 0xfff4d8 })); st.frustumCulled = false; W.sky.add(st);
    const moonTex = canvasTex(256, 256, (x) => {
      const h = x.createRadialGradient(128, 128, 20, 128, 128, 128); h.addColorStop(0, 'rgba(255,244,210,.55)'); h.addColorStop(.35, 'rgba(255,230,170,.18)'); h.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = h; x.fillRect(0, 0, 256, 256);
      const d = x.createRadialGradient(118, 118, 6, 128, 128, 44); d.addColorStop(0, '#fffbe8'); d.addColorStop(1, '#f1dfae'); x.fillStyle = d; x.beginPath(); x.arc(128, 128, 44, 0, TAU); x.fill();
      x.fillStyle = 'rgba(190,165,110,.35)'; for (const c of [[112, 112, 10], [140, 120, 7], [126, 144, 12], [148, 146, 6], [108, 138, 5]]) { x.beginPath(); x.arc(c[0], c[1], c[2], 0, TAU); x.fill(); }
    });
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, depthWrite: false, transparent: true })); moon.scale.set(110, 110, 1); moon.position.set(-120, 135, -250); W.sky.add(moon); }

  /* reflets sur l'eau et halos au sol (plans à plat, pas de points géants) */
  { const HB = new Batch(); for (const [x, z] of lampGlow) HB.put('plane', x, .07, z, 8, 8, 1, 0xffc878, 0, -PI / 2, 0); for (const d of DOORS) HB.put('plane', d.x, .075, d.z, 8, 6.5, 1, 0xffb868, 0, -PI / 2, 0);
    sc.add(HB.build(new THREE.MeshBasicMaterial({ map: glowTex, vertexColors: true, transparent: true, opacity: .33, blending: THREE.AdditiveBlending, depthWrite: false })));
    const RB = new Batch(); for (const x of lampXs) for (const s of [-1, 1]) RB.put('plane', x, -.8, s * 3.2, 2.6, 6, 1, 0xffb050, 0, -PI / 2, 0);
    for (let i = 0; i < 90; i++) RB.put('plane', rnd(XW + 4, XE - 3), -.8, rnd(-3.6, 3.6), 1.6, 3.4, 1, [0xff5050, 0x66ff88, 0xffcc66, 0x66aaff][i % 4], 0, -PI / 2, 0);
    W.refl = RB.build(new THREE.MeshBasicMaterial({ map: glowTex, vertexColors: true, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); sc.add(W.refl); }
  /* --- bateaux --- */
  W.boats = [];
  for (let i = 0; i < 3; i++) {
    const bb = new Batch(), c = [0x2a5fa0, 0xd9232d, 0x2f8f4e][i]; bb.box(7, 1.0, 2.2, 0, .1, 0, c); bb.box(8, .35, 2.5, 0, .72, 0, 0xf4f8ff); bb.box(4.6, 1.2, 1.8, -.4, 1.5, 0, 0xcfe8ff); bb.box(5, .3, 2.1, -.4, 2.2, 0, 0xf4f8ff);
    for (let k = 0; k < 8; k++)bb.sph(.1, -2.4 + k * .65, 2.4, .95, XMAS[k % 6]);
    const m = bb.build(); const g = new THREE.Group(); g.add(m); const lb = new Lights(); for (let k = 0; k < 12; k++)lb.add(-3 + k * .55, 2.45, 1.0, XMAS[k % 6]); g.add(lb.build(.5)); const wl = new Lights(); wl.add(-.4, 1.6, 0, 0xffe0a0); g.add(wl.build(2.2, { opacity: .6 }));
    g.position.set(-30 + i * 38, -.55, i % 2 ? -1.8 : 1.8); g.userData = { v: (i % 2 ? -1 : 1) * (1.3 + i * .35) }; sc.add(g); W.boats.push(g);
  }
  /* fumée de la cheminée */
  const sp = new THREE.BufferGeometry(); const spp = new Float32Array(30 * 3); sp.setAttribute('position', new THREE.BufferAttribute(spp, 3)); const smoke = new THREE.Points(sp, pointsMat(glowTex, 3.4, 110, { add: false, vc: false, color: 0xdde3f2, opacity: .32 })); smoke.frustumCulled = false; sc.add(smoke); W.smoke = smoke;
  /* --- faisceau lumineux, flèche, neige --- */
  const beamTex = canvasTex(4, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,225,120,0)'); g.addColorStop(.5, 'rgba(255,225,120,.55)'); g.addColorStop(1, 'rgba(255,225,120,.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 46, 14, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.y = 23; sc.add(beam); W.beam = beam;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.9, 28), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -PI / 2; ring.position.y = .12; sc.add(ring); W.ring = ring;
  const arrow = new THREE.Group(); const am = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .95, depthTest: false }); const ac = new THREE.Mesh(new THREE.ConeGeometry(.3, .6, 8), am); ac.rotation.x = PI / 2; ac.position.z = .55; const ar = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .6, 8), am); ar.rotation.x = PI / 2; ar.position.z = .0; arrow.add(ac, ar); arrow.renderOrder = 9; sc.add(arrow); W.arrow = arrow; W.arrowMat = am;
  W.snow = makeSnow(900, { x: 26, y: 22, z: 26 }, .3); sc.add(W.snow);
  W.snow2 = makeSnow(70, { x: 9, y: 8, z: 9 }, 1); W.snow2.material = pointsMat(flakeTex, .8, 40, { add: false, vc: false, opacity: .3 }); sc.add(W.snow2);

  /* --- personnages --- */
  W.p = makeSera(); sc.add(W.p.root); W.g = makeGirl(); sc.add(W.g.root);
  W.pos = new THREE.Vector3(0, 0, 9); W.vel = new THREE.Vector3(); W.yaw = PI; W.head = { x: 0, z: -1 }; W.camPos = new THREE.Vector3(0, 6, 18); W.camInit = false;
  W.gs = { state: 'follow', t: 0, cd: 14, tgt: new THREE.Vector3(), stuck: 0, bub: 0, lastPos: new THREE.Vector3(2, 0, 11), ball: null, said: 0 };
  W.g.root.position.set(2.5, 0, 11);
  W.ball = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a7a9a })); W.ball.visible = false; sc.add(W.ball);
  W.puffs = [];
  W.target = 0; W.inDoor = -1; W.doorSay = 0; W.active = false; W.chat = 0;

  /* ===== mise à jour ===== */
  const _t = new THREE.Vector3();
  W.place = function (x, z, yaw) { W.pos.set(x, 0, z); W.vel.set(0, 0, 0); W.yaw = yaw === undefined ? W.yaw : yaw; W.head.x = Math.sin(W.yaw); W.head.z = Math.cos(W.yaw); W.p.root.rotation.y = W.yaw; W.g.root.position.set(x + Math.cos(W.yaw) * 1.8 - Math.sin(W.yaw) * 2, 0, z - Math.sin(W.yaw) * 1.8 - Math.cos(W.yaw) * 2); if (!canStand(W.g.root.position.x, W.g.root.position.z, .5)) W.g.root.position.set(x + 1, 0, z + 1); W.gs.state = 'follow'; W.gs.cd = 14; W.camInit = false; W.mv = null; W.ball.visible = false; W.pad.reset(); };
  W.setTarget = function (i) { W.target = i; };
  W.say = (who, txt, ms, o) => Say.say(who, txt, who === 'girl' ? W.g.root : W.p.root, ms || 2800, who === 'girl' ? 2.7 : 2.8, o);
  /* petite bulle d'emoji au-dessus de Moon : une mimique plutôt qu'une phrase */
  W.fx = (txt) => { const v = W.g.root.position.clone(); v.y += 2.3; const q = worldToScreen(v, W.cam); if (q.z < 1) floatText(txt, q.x, q.y); };
  const GIRL_FOLLOW = ['Alors, on se promène ? 😏', 'Tu marches comme un pingouin.', 'Tu es sûr que c\'est par là ?', 'Regarde derrière toi… non, rien.', 'Tu as froid aux oreilles ?'];
  W.girlTick = function (dt) {
    const g = W.g.root.position, gs = W.gs, p = W.pos, dx = p.x - g.x, dz = p.z - g.z, dist = Math.hypot(dx, dz), hx = W.head.x, hz = W.head.z;
    gs.t += dt; let speed = 0, want = null, face = null;
    if (dist > 15) gs.far = (gs.far || 0) + dt; else gs.far = 0;
    if ((gs.state !== 'follow' && dist > 24) || gs.far > 2.5) { gs.far = 0; gs.state = 'follow'; W.g.pose = 'swing'; W.g.squat = 0; const hx0 = W.head.x, hz0 = W.head.z; for (const d of [3, 2.4, 1.8, 1.2]) { _t.set(p.x - hx0 * d + hz0 * 1.2, 0, p.z - hz0 * d - hx0 * 1.2); if (canStand(_t.x, _t.z, .5)) { g.x = _t.x; g.z = _t.z; break; } } }
    const follow = () => { _t.set(p.x - hx * 2.4 + hz * 1.6, 0, p.z - hz * 2.4 - hx * 1.6); if (!canStand(_t.x, _t.z, .5)) _t.set(p.x - hx * 2, 0, p.z - hz * 2); if (!canStand(_t.x, _t.z, .5)) _t.set(p.x, 0, p.z); return _t; };
    switch (gs.state) {
      case 'follow': {
        want = follow(); gs.cd -= dt; gs.said -= dt;
        if (gs.cd <= 0 && !W.paused) {
          gs.cd = rnd(18, 28); const dd = DOORS[W.target]; const tdist = dd && W.target < 4 ? Math.hypot(dd.x - p.x, dd.z - p.z) : 0; const opts = ['chat', 'snow', 'hide', 'ahead'];
          if (tdist > 22) opts.push('wrong', 'wrong'); const k = pick(opts);
          if (k === 'chat') { if (Math.random() < .5) W.say('girl', pick(GIRL_FOLLOW)); else { W.g.setExpr(pick(['wink', 'smug', 'big']), 1.6); W.fx(pick(['😏', '😜', '🎶'])); } }
          else if (k === 'snow' && dist < 14) { gs.state = 'aim'; gs.t = 0; W.g.setExpr('smug', 1.6); W.fx('❄️'); }
          else if (k === 'hide') { const hs = W.hides.filter(h => { const d = Math.hypot(h[0] - p.x, h[1] - p.z); return d > 8 && d < 24; }); if (hs.length) { const h = pick(hs); gs.tgt.set(h[0], 0, h[1]); gs.state = 'hide'; gs.t = 0; W.say('girl', 'Chut… cherche-moi ! 🤫', 1800); } }
          else if (k === 'ahead') { let ok = false; for (let d = 11; d >= 4; d -= 1.5) { _t.set(p.x + hx * d, 0, p.z + hz * d); if (canStand(_t.x, _t.z, .5)) { gs.tgt.copy(_t); ok = true; break; } } if (ok) { gs.state = 'ahead'; gs.t = 0; W.g.setExpr('big', 1.6); if (Math.random() < .4) W.say('girl', pick(['Rattrape-moi si tu peux !', 'Le dernier arrivé a perdu !']), 2400); } }
          else if (k === 'wrong' && dd) { let ok = false; const ax = (dd.x - p.x), az = (dd.z - p.z), al = Math.hypot(ax, az) || 1; for (let d = 9; d >= 3; d -= 1.5) { _t.set(p.x - ax / al * d, 0, p.z - az / al * d); if (canStand(_t.x, _t.z, .5)) { gs.tgt.copy(_t); ok = true; break; } } if (ok) { gs.state = 'wrong'; gs.t = 0; W.g.setExpr('wink', 1.6); W.say('girl', 'C\'est par là ! Je te jure ! 😇', 2600, { force: true }); } }
        }
        break;
      }
      case 'ahead': want = gs.tgt; if (Math.hypot(gs.tgt.x - g.x, gs.tgt.z - g.z) < .6) { face = Math.atan2(dx, dz); W.g.pose = 'wave'; if (dist < 5 || gs.t > 9) { gs.state = 'follow'; W.g.pose = 'swing'; } } break;
      case 'wrong': want = gs.tgt; if (Math.hypot(gs.tgt.x - g.x, gs.tgt.z - g.z) < .6) { face = Math.atan2(dx, dz); W.g.pose = 'point'; if (!gs.said2) { gs.said2 = 1; gs.t = 0; } if (gs.t > 2.6 || dist < 3.5) { if (dist > 3) { W.g.setExpr('big', 1.6); W.fx('😂'); } gs.state = 'follow'; gs.said2 = 0; W.g.pose = 'swing'; } } break;
      case 'hide': want = gs.tgt; if (Math.hypot(gs.tgt.x - g.x, gs.tgt.z - g.z) < .6) { W.g.squat = lerp(W.g.squat, .85, .2); face = Math.atan2(dx, dz); if (dist < 4.2 || gs.t > 14) { W.g.squat = 0; W.g.pose = 'cheer'; W.g.setExpr('big', 1.4); W.fx('😜'); gs.state = 'pop'; gs.t = 0; } } break;
      case 'pop': W.g.squat = 0; face = Math.atan2(dx, dz); if (gs.t > 1.3) { W.g.pose = 'swing'; gs.state = 'follow'; } break;
      case 'aim': face = Math.atan2(dx, dz); if (gs.t > 1.0) { W.g.throwT = .5; Aud.sfx('whoosh'); gs.state = 'throw'; gs.t = 0; gs.from = W.g.root.position.clone().setY(1.7); const T = .75; gs.to = new THREE.Vector3(p.x + W.vel.x * T, 1.2, p.z + W.vel.z * T); W.ball.visible = true; } break;
      case 'throw': {
        face = Math.atan2(dx, dz); const T = .75, k = clamp(gs.t / T, 0, 1); W.ball.position.set(lerp(gs.from.x, gs.to.x, k), lerp(gs.from.y, gs.to.y, k) + Math.sin(k * PI) * 1.4, lerp(gs.from.z, gs.to.z, k));
        if (k >= 1) { W.ball.visible = false; const hit = Math.hypot(W.pos.x - gs.to.x, W.pos.z - gs.to.z) < 1.25 && !W.paused; if (hit) { splat(5); W.p.setExpr('open', 1.5); W.g.setExpr('big', 1.8); W.fx('😆'); } else { W.g.setExpr('bad', 1.4); W.fx('😤'); Aud.sfx('pop'); } gs.state = 'follow'; gs.cd = rnd(16, 24); }
        break;
      }
    }
    if (want) {
      const wx = want.x - g.x, wz = want.z - g.z, wd = Math.hypot(wx, wz);
      if (wd > .5) { speed = Math.min(gs.state === 'follow' ? 8.5 : 7.5, wd * 3.2); const mx = wx / wd * speed * dt, mz = wz / wd * speed * dt; const ox = g.x, oz = g.z; if (!slide(g, mx, mz, .5)) { gs.stuck += dt; } else gs.stuck = Math.max(0, gs.stuck - dt); if (Math.hypot(g.x - ox, g.z - oz) < speed * dt * .2) gs.stuck += dt * .5; face = Math.atan2(wx, wz); }
      if (gs.stuck > 1.2) { gs.stuck = 0; if (dist > 4) { const f = follow(); g.x = f.x; g.z = f.z; } if (gs.state !== 'follow') { gs.state = 'follow'; W.g.pose = 'swing'; W.g.squat = 0; } }
    }
    if (face !== null) W.g.face(face, dt, 10);
    g.y = groundY(g.x, g.z);
    W.g.update(dt, clamp(speed / 7, 0, 1.1));
  };
  W.update = function (dt) {
    const pad = W.pad, in_ = W.paused ? { x: 0, y: 0, l: 0 } : pad.read();
    if (pad.camDrag) { W.yaw -= pad.camDrag * .0065; pad.camDrag = 0; W.camDragT = G.time; }
    /* déplacement relatif à la caméra, repère figé le temps du geste : la direction ne tourne jamais toute seule */
    let tvx = 0, tvz = 0;
    if (in_.l > 0) {
      if (!W.mv) W.mv = { yaw: W.yaw };
      const ux = in_.x / in_.l, uy = in_.y / in_.l, fx = Math.sin(W.mv.yaw), fz = Math.cos(W.mv.yaw), rx = -Math.cos(W.mv.yaw), rz = Math.sin(W.mv.yaw);
      const sp = 8.2 * Math.min(1, in_.l * 1.15); tvx = (fx * uy + rx * ux) * sp; tvz = (fz * uy + rz * ux) * sp;
    } else W.mv = null;
    const k = Math.min(1, dt * 11); W.vel.x += (tvx - W.vel.x) * k; W.vel.z += (tvz - W.vel.z) * k;
    const spd = Math.hypot(W.vel.x, W.vel.z);
    const ox = W.pos.x, oz = W.pos.z;
    if (spd > .05) slide(W.pos, W.vel.x * dt, W.vel.z * dt, .55);
    /* la caméra se replace derrière le sens réellement parcouru (jamais vers un mur contre lequel on pousse) */
    { const mx = W.pos.x - ox, mz = W.pos.z - oz, mv = Math.hypot(mx, mz) / Math.max(dt, 1e-3);
      if (in_.l > 0 && mv > 1.6 && G.time - (W.camDragT || -9) > 1.2) { let dlt = Math.atan2(mx, mz) - W.yaw; dlt = Math.atan2(Math.sin(dlt), Math.cos(dlt)); W.yaw += dlt * Math.min(1, dt * 1.6); } }
    W.pos.y = groundY(W.pos.x, W.pos.z);
    if (spd > .6) { const a = Math.atan2(W.vel.x, W.vel.z); W.p.face(a, dt, 14); W.head.x = lerp(W.head.x, Math.sin(a), Math.min(1, dt * 5)); W.head.z = lerp(W.head.z, Math.cos(a), Math.min(1, dt * 5)); const hl = Math.hypot(W.head.x, W.head.z) || 1; W.head.x /= hl; W.head.z /= hl; }
    W.p.root.position.copy(W.pos); W.p.update(dt, clamp(spd / 8.2, 0, 1));
    W.girlTick(dt);
    for (const n of W.npcs) { n.p.update(dt, 0); const dx = W.pos.x - n.x, dz = W.pos.z - n.z; if (dx * dx + dz * dz < 150) n.p.face(Math.atan2(dx, dz), dt, 4); }
    // porte
    let near = -1; for (const d of DOORS) { if (Math.hypot(d.x - W.pos.x, d.z - W.pos.z) < d.r) near = d.id; }
    const act = $('act');
    if (near >= 0 && near === W.target && !W.paused) { if (act.style.display !== 'block') { act.style.display = 'block'; act.textContent = near === 3 ? 'Démarrer' : 'Entrer'; Aud.sfx('pop'); } }
    else { if (act.style.display !== 'none') act.style.display = 'none'; if (near >= 0 && near !== W.target && W.target < 4 && W.inDoor !== near && !W.paused) { W.say('girl', pick(['Pas encore ! Un défi à la fois 😏', 'Cette porte attendra son tour !', 'Doucement, ce n\'est pas la bonne !']), 2600, { force: true }); } }
    W.inDoor = near;
    // caméra
    let dist = 8.6 * (G.W < G.H ? 1.1 : 1), height = 4.9;
    let cx, cz; const tx = W.pos.x, tz = W.pos.z;
    for (let i = 0; i < 12; i++) { cx = tx - Math.sin(W.yaw) * dist; cz = tz - Math.cos(W.yaw) * dist; if (walkBox(cx, cz, .6) || (cx > -69 && cx < 79 && cz > -5.2 && cz < 5.2) || (cx > -11 && cx < 11 && cz > 13.6 && cz < 23.4)) break; dist = Math.max(1.6, dist * .82); }
    for (let it = 0; it < 6 && dist > 2.6; it++) {
      let hit = false; for (let q = 0; q < COLL.length; q++) { const c = COLL[q]; if (c.r < .5) continue; const ddx = cx - c.x, ddz = cz - c.z, rr = c.r + .9; if (ddx * ddx + ddz * ddz < rr * rr) { hit = true; break; } }
      if (!hit) break; dist = Math.max(2.6, dist * .8); cx = tx - Math.sin(W.yaw) * dist; cz = tz - Math.cos(W.yaw) * dist;
    }
    const dp = new THREE.Vector3(cx, W.pos.y + Math.max(height * (dist / 8.6), 2.4), cz);
    if (!W.camInit) { W.camPos.copy(dp); W.camInit = true; } else { W.camPos.x = damp(W.camPos.x, dp.x, 9, dt); W.camPos.y = damp(W.camPos.y, dp.y, 9, dt); W.camPos.z = damp(W.camPos.z, dp.z, 9, dt); }
    W.cam.position.copy(W.camPos); W.cam.lookAt(tx + Math.sin(W.yaw) * 2, W.pos.y + 1.3, tz + Math.cos(W.yaw) * 2);
    // éléments animés
    W.waterTex.offset.x += dt * .004; W.blades.rotation.z += dt * .5; W.refl.material.opacity = .5 + Math.sin(G.time * 2) * .08; W.lights.material.uniforms.size.value = .7 + Math.sin(G.time * 3.1) * .08;
    for (const b of W.boats) { b.position.x += b.userData.v * dt; if (b.position.x > XE + 4) b.position.x = XW - 4; if (b.position.x < XW - 4) b.position.x = XE + 4; }
    { const sp = W.smoke.geometry.attributes.position.array; for (let i = 0; i < 30; i++) { const t = ((G.time * .22 + i / 30) % 1); sp[i * 3] = W.chimney.x + Math.sin(i * 2.3 + t * 3) * (.4 + t * 1.2) + t * 1.5; sp[i * 3 + 1] = W.chimney.y + t * 9; sp[i * 3 + 2] = W.chimney.z + Math.cos(i * 1.7) * .3; } W.smoke.geometry.attributes.position.needsUpdate = true; }
    // guidage
    const d = DOORS[W.target];
    if (d && W.target < 4) {
      W.beam.visible = false; W.ring.visible = true; W.ring.position.set(d.x, .12, d.z); W.ring.scale.setScalar(1 + Math.sin(G.time * 3) * .12);
      const ax = d.x - W.pos.x, az = d.z - W.pos.z, ad = Math.hypot(ax, az); W.arrow.visible = ad > 10; W.arrow.scale.setScalar(.7); W.arrow.position.set(W.pos.x, W.pos.y + 3.5 + Math.sin(G.time * 4) * .12, W.pos.z); W.arrow.rotation.y = Math.atan2(ax, az); W.arrowMat.opacity = clamp((ad - 10) / 14, 0, .9);
    } else { W.beam.visible = W.ring.visible = W.arrow.visible = false; }
    W.qSign.rotation.y = Math.sin(G.time * 1.5) * .2; W.qSign.position.y = 5.2 + Math.sin(G.time * 2) * .12;
    updateSnow(W.snow, dt, W.cam.position, G.time); updateSnow(W.snow2, dt, W.cam.position, G.time); W.sky.position.copy(W.cam.position); W.lights.material.uniforms.op.value = .88 + Math.sin(G.time * 3.1) * .08 + Math.sin(G.time * 7.3) * .04;
  };
  W.resize = function () { W.cam.aspect = G.W / G.H; W.cam.fov = G.W < G.H ? 66 : 58; W.cam.updateProjectionMatrix(); };
  W.handler = W.pad.handler;
  W.mode = { scene: sc, cam: W.cam, update: W.update, resize: W.resize, handler: W.handler };
  return W;
}
