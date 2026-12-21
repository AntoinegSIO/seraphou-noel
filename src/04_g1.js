'use strict';
/* =====================================================================
   Communs aux mini-jeux + Épreuve 1 : Défi des gourmands
   ===================================================================== */
function miniBase(o) {
  const scene = new THREE.Scene(); scene.background = gradientBg(o.bg); if (o.fog) scene.fog = new THREE.FogExp2(o.fog[0], o.fog[1]);
  addLights(scene, o.light || {}); const cam = new THREE.PerspectiveCamera(55, G.W / G.H, .1, 500); return { scene, cam };
}
let _hk = '';
function miniHud(o) {
  const k = JSON.stringify(o); if (k === _hk) return; _hk = k;
  setMiniHud((o.time !== undefined ? '<span class="pill">⏱ ' + o.time + '</span>' : '') + (o.a ? '<span class="pill">' + o.a + '</span>' : '') + (o.b ? '<span class="pill">' + o.b + '</span>' : '') + (o.bar !== undefined ? '<div class="bar"><i style="width:' + Math.round(clamp(o.bar, 0, 1) * 100) + '%"></i></div>' : ''));
}
function resetMiniHud() { _hk = ''; setMiniHud(''); }
function setMg(on) { $('hud').classList.toggle('mg', !!on); }
const _cg = {}; const cg = (k, f) => _cg[k] || (_cg[k] = f());
function invisMat() { return cg('invis', () => new THREE.MeshBasicMaterial({ visible: false })); }
function angryEyes(g, y, z, s, angry) {
  for (const sx of [-1, 1]) {
    mesh(g, SPH(.1 * s, 8, 6), WHITE, sx * .16 * s, y, z); mesh(g, SPH(.05 * s, 6, 5), BLACK, sx * .16 * s, y - .01 * s, z + .07 * s);
    if (angry) mesh(g, BOX(.22 * s, .05 * s, .03 * s), BLACK, sx * .16 * s, y + .12 * s, z + .05 * s).rotation.z = sx * .45;
  }
  if (angry) mesh(g, BOX(.2 * s, .04 * s, .03 * s), BLACK, 0, y - .2 * s, z + .02);
}
function stripeTex(c1, c2, n) { return canvasTex(64, 16, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); x.fillStyle = c2; for (let i = 0; i < n; i += 2) x.fillRect(i * w / n, 0, w / n, h); }, { repeat: true }); }

/* =====================================================================
   Épreuve 1 : Le mémoire de Noël — retrouver toutes les paires de cartes
   Pièce d'une maison hollandaise décorée, table au milieu, cartes face cachée.
   ===================================================================== */
const MEM_SYMS = ['🎄', '⛄', '🎁', '❄️', '🦌', '🔔', '⭐', '🍪', '🕯️', '🎅'];
const MEM_COL = ['#2f8f4e', '#3f8ef0', '#d9232d', '#3f8ef0', '#8a5a2a', '#e0a21a', '#e0a21a', '#b5702a', '#e0a21a', '#d9232d'];
function memFaceTex(i) {
  return cg('mf' + i, () => canvasTex(256, 352, (x, w, h) => {
    x.fillStyle = '#fffaf0'; rr(x, 0, 0, w, h, 26); x.fill();
    x.lineWidth = 12; x.strokeStyle = MEM_COL[i]; rr(x, 12, 12, w - 24, h - 24, 20); x.stroke();
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 118); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = MEM_COL[i]; for (const [a, b] of [[44, 44], [w - 44, 44], [44, h - 44], [w - 44, h - 44]]) { x.beginPath(); x.arc(a, b, 8, 0, TAU); x.fill(); }
    x.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(MEM_SYMS[i], w / 2, h / 2 + 8);
  }));
}
function memBackTex() {
  return cg('mb', () => canvasTex(256, 352, (x, w, h) => {
    x.fillStyle = '#b3202a'; rr(x, 0, 0, w, h, 26); x.fill();
    x.strokeStyle = '#ffd76a'; x.lineWidth = 8; rr(x, 14, 14, w - 28, h - 28, 18); x.stroke();
    x.strokeStyle = 'rgba(255,215,106,.5)'; x.lineWidth = 3; rr(x, 28, 28, w - 56, h - 56, 12); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const cx = 48 + i * 40, cy = 56 + j * 40; x.beginPath(); x.moveTo(cx, cy - 12); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 12); x.lineTo(cx - 12, cy); x.fill(); }
    x.strokeStyle = '#ffd76a'; x.lineWidth = 7; x.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const a = k * PI / 3; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.cos(a) * 54, h / 2 + Math.sin(a) * 54); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 32, h / 2 + Math.sin(a) * 32); x.lineTo(w / 2 + Math.cos(a + s * .55) * 48, h / 2 + Math.sin(a + s * .55) * 48); x.stroke(); } }
    x.fillStyle = '#ffd76a'; x.beginPath(); x.arc(w / 2, h / 2, 10, 0, TAU); x.fill();
  }));
}
function canalViewTex() {
  return cg('canal', () => canvasTex(256, 160, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a2250'); g.addColorStop(1, '#4a4a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const cols = ['#c9794a', '#6a7fb0', '#d7b25a', '#b05a5a']; for (let i = 0; i < 7; i++) { const bx = i * 38 - 6; x.fillStyle = cols[i % 4]; x.fillRect(bx, 62 + (i % 3) * 8, 34, 96); x.beginPath(); x.moveTo(bx - 2, 62 + (i % 3) * 8); x.lineTo(bx + 17, 40 + (i % 3) * 8); x.lineTo(bx + 36, 62 + (i % 3) * 8); x.fill(); x.fillStyle = '#f4f8ff'; x.fillRect(bx - 2, 58 + (i % 3) * 8, 38, 5); x.fillStyle = '#ffe9a0'; for (let k = 0; k < 6; k++) x.fillRect(bx + 6 + (k % 2) * 14, 76 + (i % 3) * 8 + Math.floor(k / 2) * 20, 8, 11); } x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }));
}
function makeG1(opt) {
  opt = opt || {}; const NP = MEM_SYMS.length, N = NP * 2, CW = 1.55, CH = 2.1, GX = .28, GZ = .3, TY = 2.3;
  const { scene, cam } = miniBase({ bg: [[0, '#1b3a34'], [1, '#6a4a34']], light: { hi: 1.15, sky: 0xfff0d8, ground: 0x8a6a48, sun: 0xfff2d8, sunI: .6, sx: 5, sy: 40, sz: 22 } });
  const room = new THREE.Group(); room.position.z = -3; scene.add(room);
  /* --- pièce : parquet, tapisserie, fenêtre, sapin, cadeaux --- */
  const flr = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#a8703c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6e4220'; x.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); for (let k = 0; k < 2; k++) { const px = ((i / 32) % 2 ? 36 : 92) + k * 64; x.beginPath(); x.moveTo(px % 128, i); x.lineTo(px % 128, i + 32); x.stroke(); } } }, { repeat: true }) })); flr.material.map.repeat.set(26, 14); flr.rotation.x = -PI / 2; flr.position.set(0, 0, 2); room.add(flr);
  const wallTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#2b5a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6652'; x.fillRect(0, 0, 64, h); x.fillStyle = 'rgba(255,230,160,.55)'; for (const [a, b] of [[32, 32], [96, 96]]) { x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 7, b); x.lineTo(a, b + 9); x.lineTo(a - 7, b); x.fill(); } x.fillStyle = 'rgba(255,255,255,.35)'; for (const [a, b] of [[96, 32], [32, 96]]) { x.beginPath(); x.arc(a, b, 3.5, 0, TAU); x.fill(); } }, { repeat: true });
  wallTex.repeat.set(30, 5); const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 20), new THREE.MeshLambertMaterial({ map: wallTex })); wall.position.set(0, 10, -10); room.add(wall);
  const RB = new Batch(), RL = new Lights();
  RB.box(90, 2.6, .3, 0, 1.3, -9.85, 0x6a3c1a); RB.box(90, .3, .45, 0, 2.7, -9.8, 0xf4ede0); RB.box(90, .35, .4, 0, 0.18, -9.8, 0xf4ede0);
  RB.box(90, .5, .5, 0, 14.5, -9.75, 0xf4ede0);
  /* fenêtre avec rideaux, vue sur les toits enneigés */
  const winM = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.0), new THREE.MeshBasicMaterial({ map: canalViewTex() })); winM.position.set(-1.2, 6.6, -9.7); room.add(winM);
  RB.box(6.8, .3, .5, -1.2, 8.7, -9.6, 0xf4ede0); RB.box(7.0, .3, .6, -1.2, 4.45, -9.55, 0xf4ede0); RB.box(.3, 4.3, .5, -4.6, 6.6, -9.6, 0xf4ede0); RB.box(.3, 4.3, .5, 2.2, 6.6, -9.6, 0xf4ede0); RB.box(.15, 4.1, .4, -1.2, 6.6, -9.6, 0xf4ede0);
  for (const s of [-1, 1]) { RB.box(1.1, 5.2, .5, -1.2 + s * 3.7, 6.5, -9.4, 0xb3202a); RB.box(.35, 5.2, .45, -1.2 + s * 3.3, 6.5, -9.3, 0x8f1219); RB.sph(.3, -1.2 + s * 3.7, 3.7, -9.3, 0xffd76a, .5); }
  /* guirlande de sapin + lumières sur le haut du mur */
  for (let i = 0; i <= 26; i++) { const t = i / 26, x = -12 + t * 24, y = 11.9 - Math.sin(t * PI * 3) * .6 - Math.abs(Math.sin(t * PI * 3)) * .0; RB.sph(.36, x, y, -9.5, i % 2 ? 0x1f7a3f : 0x2b8a4c, .8); if (i % 3 === 1) RB.sph(.17, x, y - .3, -9.3, [0xd9232d, 0xffd76a, 0x5ab4ff][((i / 3) | 0) % 3]); RL.add(x, y + .15, -9.25, XMAS[i % 6]); }
  /* cadre photo, étagère à bougies, horloge */
  RB.box(2.2, 2.6, .2, -8.2, 7.2, -9.7, 0x6a3c1a); RB.box(1.8, 2.2, .1, -8.2, 7.2, -9.6, 0xe8d8b0); RB.sph(.5, -8.2, 6.8, -9.5, 0xf6f9ff); RB.sph(.36, -8.2, 7.6, -9.5, 0xf6f9ff); RB.cyl(.22, .1, -8.2, 8.0, -9.5, 0x1a1a1f); RB.cone(.06, .35, -8.2, 7.6, -9.2, 0xff7a1a, true);
  RB.box(3.4, .24, .9, 5.8, 8.6, -9.3, 0x6a3c1a); for (const [x, h] of [[4.8, .9], [5.8, 1.3], [6.8, .8]]) { RB.cyl(.17, h, x, 8.72 + h / 2, -9.3, 0xfff3d6, true); RB.sph(.09, x, 8.8 + h, -9.3, 0xffd23a); RL.add(x, 8.9 + h, -9.3, 0xffd27a); }
  /* sapin de Noël dans le coin et tas de cadeaux */
  treeB(RB, RL, G.W > G.H * 1.1 ? 11 : 6.8, 0, -7.4, 8.2, { decor: true, n: 40, bulbs: 90 });
  const gc = [0xd9232d, 0x2f8f4e, 0xf0deb0, 0x27407f]; for (const [x, z, s, c] of [[-7.4, -6.6, 1.5, 0], [-5.6, -7.2, 1.1, 1], [-8.4, -4.6, 1.2, 2], [6.0, -5.2, 1.2, 3], [10.2, -4.8, 1.4, 0]]) { RB.box(s, s * .8, s, x, s * .4, z, gc[c], .3); RB.box(s * 1.02, s * .82, s * .2, x, s * .4, z, 0xffd76a, .3); RB.box(s * .2, s * .82, s * 1.02, x, s * .4, z, 0xffd76a, .3); RB.sph(s * .22, x, s * .86, z, 0xffd76a, .7); }
  /* tapis rond sous la table */
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b3202a'; x.fillRect(0, 0, w, h); for (const r of [['#f6ead0', .9], ['#2f8f4e', .8], ['#f6ead0', .7], ['#b3202a', .6]]) { x.fillStyle = r[0]; x.beginPath(); x.arc(128, 128, 128 * r[1], 0, TAU); x.fill(); } x.fillStyle = '#f6ead0'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; x.beginPath(); x.arc(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112, 6, 0, TAU); x.fill(); } }) }));
  rug.rotation.x = -PI / 2; rug.position.y = .03; scene.add(rug);
  room.add(RB.build()); room.add(RL.build(.6, { maxPx: 22 }));
  /* --- la table --- */
  const table = new THREE.Group(); scene.add(table);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1, .5, 1), lamb(0x6a3c1a)); frame.position.y = TY - .25; table.add(frame);
  const felt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#1f5a3a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 2) x.fillRect(i * 16, j * 16, 16, 16); x.strokeStyle = '#e0b04a'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.strokeStyle = 'rgba(224,176,74,.6)'; x.lineWidth = 2; x.strokeRect(22, 22, w - 44, h - 44); }) })); felt.rotation.x = -PI / 2; felt.position.y = TY + .015; table.add(felt);
  const legs = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.7, TY - .3, .7), lamb(0x5a3418)); l.position.y = (TY - .3) / 2; table.add(l); legs.push(l); }
  const tsh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: .45, depthWrite: false })); tsh.rotation.x = -PI / 2; tsh.position.y = .06; table.add(tsh);
  /* --- cartes --- */
  const syms = []; for (let i = 0; i < NP; i++) syms.push(i, i); for (let i = syms.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [syms[i], syms[j]] = [syms[j], syms[i]]; }
  const cards = [], tmat = (m) => m;
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(CW, .08, CH), lamb(0xfff3d6)); inner.add(edge);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(CW * .975, CH * .975), new THREE.MeshBasicMaterial({ map: memBackTex() })); back.rotation.x = -PI / 2; back.position.y = .042; inner.add(back);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(CW * .975, CH * .975), new THREE.MeshBasicMaterial({ map: memFaceTex(syms[i]) })); face.rotation.set(PI / 2, 0, PI); face.position.y = -.042; inner.add(face);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); glow.scale.set(3.4, 3.4, 1); glow.position.y = .3; g.add(glow);
    edge.userData.idx = i; scene.add(g);
    cards.push({ i, sym: syms[i], g, inner, edge, glow, up: 0, tgt: 0, matched: false, pop: 0, home: new THREE.Vector3() });
  }
  const fxs = []; /* petits éclats quand une paire est trouvée */
  function burst(pos) { for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: pick([0xffe08a, 0xffffff, 0xff8aa0, 0x8affb0]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.7); sp.position.copy(pos); scene.add(sp); const a = k / 10 * TAU; fxs.push({ sp, vx: Math.cos(a) * rnd(2, 4.2), vz: Math.sin(a) * rnd(2, 4.2), vy: rnd(3, 5.5), t: 0 }); } }
  /* --- personnages --- */
  const sera = makeSera(), girl = makeGirl(); scene.add(sera.root, girl.root); sera.pose = 'swing'; sera.setExpr('happy'); girl.pose = 'swing'; sera.root.rotation.y = PI; girl.root.rotation.y = 0;
  /* --- disposition (portrait 4×5, paysage 5×4) --- */
  const L = { cols: 4, rows: 5, tw: 9.4, td: 14.4, land: null };
  function layout() {
    const land = G.W > G.H * 1.1; if (land === L.land) return; L.land = land; L.cols = land ? 5 : 4; L.rows = land ? 4 : 5;
    L.tw = L.cols * CW + (L.cols - 1) * GX + 1.5; L.td = L.rows * CH + (L.rows - 1) * GZ + 1.5;
    frame.scale.set(L.tw + .6, 1, L.td + .6); felt.scale.set(L.tw, L.td, 1); tsh.scale.set(L.tw + 4, L.td + 4, 1); rug.scale.set(Math.max(L.tw, L.td) * .66, Math.max(L.tw, L.td) * .66, 1);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], k) => legs[k].position.set(a * (L.tw / 2 - .2), (TY - .3) / 2, b * (L.td / 2 - .2)));
    for (const c of cards) { const col = c.i % L.cols, row = Math.floor(c.i / L.cols); c.home.set((col - (L.cols - 1) / 2) * (CW + GX), TY + .06, (row - (L.rows - 1) / 2) * (CH + GZ)); c.g.position.copy(c.home); }
    sera.root.position.set(-2.4, 0, L.td / 2 + 1.9); girl.root.position.set(L.land ? 5.6 : 3.0, 0, -L.td / 2 - 3.4);
    L.gz = girl.root.position.z;
  }
  const S = { running: false, won: false, t: 0, time: 0, started: false, pairs: 0, tries: 0, first: null, second: null, lock: 0, back: 0, miss: 0, dcd: 11, swap: null, cheer: 0, stars: 0, hop: 0, helpT: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  function resize() {
    cam.aspect = G.W / G.H; cam.fov = 50; layout(); const tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect, pitch = L.land ? .72 : .8;
    const d = Math.max((L.tw / 2 + .6) / th, (L.td * Math.sin(pitch) + (L.land ? 5.4 : 8.5)) / (2 * tv) / (L.land ? .95 : 1)); const T = new THREE.Vector3(0, 1.9, L.land ? 2.0 : .6);
    cam.position.set(0, T.y + d * Math.sin(pitch), T.z + d * Math.cos(pitch)); cam.lookAt(T); cam.updateProjectionMatrix();
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function cardAt(px, py) { ndc.set(px / G.W * 2 - 1, -(py / G.H) * 2 + 1); ray.setFromCamera(ndc, cam); const hit = ray.intersectObjects(cards.map(c => c.edge), false)[0]; return hit ? cards[hit.object.userData.idx] : null; }
  function say(w, t, ms) { Say.say(w, t, w === 'me' ? sera.root : girl.root, ms || 2600, 2.6); }
  function flip(c, up) { c.tgt = up ? 1 : 0; Aud.sfx('pop'); }
  function press(c) {
    if (!S.running || S.won || !c || c.matched || c.tgt === 1 || S.lock > 0 || S.swap) return false;
    if (!S.started) S.started = true; flip(c, true);
    if (!S.first) { S.first = c; return true; }
    S.second = c; S.tries++; S.lock = 99;
    setTimeout(() => evaluate(), 620); return true;
  }
  function evaluate() {
    if (S.won) return; const a = S.first, b = S.second; if (!a || !b) return;
    if (a.sym === b.sym) {
      a.matched = b.matched = true; a.pop = b.pop = .6; S.pairs++; S.miss = 0; Aud.sfx('good'); Aud.sfx('star'); burst(a.g.position.clone().setY(TY + 1)); burst(b.g.position.clone().setY(TY + 1));
      S.first = S.second = null; S.lock = .35; S.cheer = 1.1; sera.pose = 'cheer'; sera.setExpr('big', 1.1);
      if (S.pairs >= NP) win(); else if (S.pairs === 1 || S.pairs === 5) say('me', pick(['Une paire ! 🎉', 'Je m\'en souvenais ! 😎', 'Trop fort ! 💪']), 1800);
    } else {
      S.miss++; Aud.sfx('bad'); sera.setExpr('open', .9); S.back = .75; S.lock = .75;
      if (S.miss >= 2 && Math.random() < .6) { girl.setExpr('big', 1.4); girl.pose = 'cheer'; setTimeout(() => { if (!S.won) girl.pose = 'swing'; }, 900); say('girl', pick(['Hihi, raté ! 😂', 'Tu as oublié, hein ? 😜', 'C\'est pas ça du tout ! 🤭']), 1900); }
    }
  }
  function win() {
    if (S.won) return; S.won = true; S.running = false; sera.pose = 'cheer'; sera.setExpr('big', 9); girl.pose = 'cheer'; girl.setExpr('happy', 9); Aud.sfx('win');
    for (const c of cards) { c.matched = true; c.tgt = 1; c.pop = .9 + c.i * .03; } say('girl', 'Mmh… pas mal, pour une fois ! 😏', 2400); setTimeout(() => resolve('win'), 900);
  }
  function distract() {
    const k = Math.random(); const faceUp = cards.filter(c => !c.matched && c.tgt === 0);
    if (k < .3) { girl.setExpr('big', 1.8); girl.pose = 'wave'; S.hop = .6; Aud.sfx('whoosh'); say('girl', pick(['Bouh ! Regarde ma grimace ! 😝', 'Hé Seraphou, regarde-moi ! 🤪', 'Bleeeh ! 😜']), 2200); setTimeout(() => { if (!S.won) girl.pose = 'swing'; }, 1900); }
    else if (k < .55 && faceUp.length >= 4) {
      say('girl', 'Mélange, mélange… 🌀', 1500); girl.pose = 'cheer'; setTimeout(() => { if (!S.won) girl.pose = 'swing'; }, 1500);
      const pool = faceUp.slice().sort(() => Math.random() - .5), pairs = []; for (let i = 0; i + 1 < pool.length && pairs.length < 3; i += 2) pairs.push([pool[i], pool[i + 1]]);
      S.swap = { t: 0, dur: 1.2, pairs }; Aud.sfx('whoosh'); setTimeout(() => { if (!S.won) say('girl', 'Je rigole : tout est à sa place ! 😜', 2200); }, 1700);
    }
    else if (k < .75) { girl.pose = 'point'; girl.setExpr('smug', 2.2); say('girl', 'Psst… je t\'aide : c\'est celle du milieu ! 😇', 1900); setTimeout(() => { if (!S.won) { say('girl', '…Ou pas ! Hihi 😈', 1700); girl.pose = 'swing'; } }, 2100); }
    else if (k < .9) { girl.throwT = .5; say('girl', 'Prends ça ! ❄️', 1100); setTimeout(() => { if (S.running) splat(3); }, 700); }
    else say('girl', pick(['Tu as déjà oublié où elle était ? 😏', 'Concentre-toi, Seraphou ! 🧠', 'Je compte les points, hein ! 😉']), 2300);
  }
  const api = {
    obj: 'Retourne deux cartes à la fois : retrouve toutes les paires !',
    mode: {
      scene, cam, resize,
      handler: { down(p) { press(cardAt(p.x, p.y)); }, move() { }, up() { } },
      update(dt) {
        S.t += dt; if (S.started && S.running) S.time += dt;
        if (S.lock > 0 && S.lock < 90) { S.lock -= dt; if (S.back > 0) { S.back -= dt; if (S.back <= 0 && S.first && S.second) { flip(S.first, false); flip(S.second, false); S.first = S.second = null; } } }
        if (S.running && !S.won) { S.dcd -= dt; if (S.dcd <= 0 && !S.first && !S.swap && S.lock <= 0) { S.dcd = rnd(11, 15); distract(); } }
        if (S.cheer > 0) { S.cheer -= dt; if (S.cheer <= 0 && !S.won) sera.pose = 'swing'; }
        /* mélange visuel (les cartes reviennent toutes à leur place) */
        let sw = null; if (S.swap) { S.swap.t += dt; sw = S.swap; if (sw.t >= sw.dur) { S.swap = null; sw = null; } }
        for (const c of cards) {
          c.up = damp(c.up, c.tgt, 14, dt); const f = c.up, e = f * f * (3 - 2 * f); c.inner.rotation.z = e * PI; c.inner.position.y = Math.sin(clamp(f, 0, 1) * PI) * .9;
          c.pop = Math.max(0, c.pop - dt); const pp = c.pop > 0 ? Math.sin(c.pop * 8) * c.pop * .5 : 0; c.g.position.copy(c.home); c.g.position.y = c.home.y + Math.max(0, pp); c.glow.material.opacity = c.matched ? .3 + Math.sin(S.t * 3 + c.i) * .08 : 0;
        }
        if (sw) { const k = sw.t / sw.dur; for (const [a, b] of sw.pairs) { const m = k < .5 ? k * 2 : 1 - (k - .5) * 2, e = m * m * (3 - 2 * m), hop = Math.sin(clamp(k, 0, 1) * PI * 2) * .6; a.g.position.lerpVectors(a.home, b.home, e); b.g.position.lerpVectors(b.home, a.home, e); a.g.position.y += Math.abs(hop); b.g.position.y += Math.abs(hop); } }
        for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; f.vy -= 9 * dt; f.sp.position.x += f.vx * dt; f.sp.position.z += f.vz * dt; f.sp.position.y += f.vy * dt; f.sp.material.opacity = clamp(1 - f.t / .9, 0, 1); if (f.t > .9) { scene.remove(f.sp); fxs.splice(i, 1); } }
        sera.update(dt, 0); girl.update(dt, 0); S.hop = Math.max(0, S.hop - dt); girl.root.position.y = S.hop > 0 ? Math.abs(Math.sin(S.hop * 14)) * .5 : 0;
        girl.root.rotation.y = damp(girl.root.rotation.y, 0, 6, dt); sera.root.rotation.y = PI + Math.sin(S.t * .8) * .08;
        if (S.running || S.won) { const m = Math.floor(S.time / 60), s = Math.floor(S.time % 60); miniHud({ time: m + ':' + (s < 10 ? '0' : '') + s, a: '🃏 ' + S.pairs + '/' + NP + ' · 🎯 ' + S.tries }); }
      }
    },
    begin() { S.running = true; say('me', 'Concentration… 🧠', 1800); setTimeout(() => say('girl', 'Je vais te déconcentrer, tu verras ! 😈', 2600), 1800); },
    done, dispose() { Say.clear(); resetMiniHud(); }
  };
  resize();
  api.win = win; api.S = S; api.sera = sera; api.girl = girl; api.cam = cam; api.cards = cards; api.press = press; api.cardAt = cardAt; api.NP = NP;
  return api;
}
