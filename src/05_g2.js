'use strict';
/* =====================================================================
   Épreuve 2 : Puissance 4 — le duel des robots
   Vrai Puissance 4 (7 colonnes × 6 lignes) contre ROBO-NOËL, dans un atelier
   futuriste d'une maison hollandaise décorée pour Noël. IA minimax à 3 niveaux.
   ===================================================================== */
const C4_ORDER = [3, 2, 4, 1, 5, 0, 6];
const C4_WINS = (() => {
  const w = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const er = r + dr * 3, ec = c + dc * 3; if (er < 0 || er > 5 || ec < 0 || ec > 6) continue;
    w.push([r * 7 + c, (r + dr) * 7 + c + dc, (r + dr * 2) * 7 + c + dc * 2, er * 7 + ec]);
  }
  return w;
})();
const C4_DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function c4Line(b, idx, p) { /* renvoie les 4+ cases alignées passant par idx, sinon null */
  const r = (idx / 7) | 0, c = idx % 7;
  for (const [dr, dc] of C4_DIRS) {
    const cells = [idx];
    for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && b[rr * 7 + cc] === p) { cells.push(rr * 7 + cc); rr += dr * s; cc += dc * s; } }
    if (cells.length >= 4) return cells;
  }
  return null;
}
function c4Four(b, idx, p) {
  const r = (idx / 7) | 0, c = idx % 7;
  for (const [dr, dc] of C4_DIRS) {
    let n = 1;
    for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && b[rr * 7 + cc] === p) { n++; rr += dr * s; cc += dc * s; } }
    if (n >= 4) return true;
  }
  return false;
}
function c4Eval(b, p) {
  const o = 3 - p; let s = 0;
  for (const w of C4_WINS) {
    let cp = 0, co = 0; for (let k = 0; k < 4; k++) { const v = b[w[k]]; if (v === p) cp++; else if (v === o) co++; }
    if (cp && co) continue; if (cp === 3) s += 6; else if (cp === 2) s += 2; else if (co === 3) s -= 5; else if (co === 2) s -= 2;
  }
  for (let r = 0; r < 6; r++) { const v = b[r * 7 + 3]; if (v === p) s += 3; else if (v === o) s -= 3; }
  return s;
}
function c4Nega(b, h, d, al, be, p, last) {
  if (last >= 0 && c4Four(b, last, 3 - p)) return -100000 - d;
  if (d === 0) return c4Eval(b, p);
  let best = -1e9, any = false;
  for (const c of C4_ORDER) {
    if (h[c] >= 6) continue; any = true; const i = h[c] * 7 + c; b[i] = p; h[c]++;
    const v = -c4Nega(b, h, d - 1, -be, -al, 3 - p, i); h[c]--; b[i] = 0;
    if (v > best) best = v; if (best > al) al = best; if (al >= be) break;
  }
  return any ? best : 0;
}
/* choisit la colonne de p : profondeur de recherche + part de coups « étourdis » */
function c4Pick(b, h, p, depth, rand) {
  const legal = C4_ORDER.filter(c => h[c] < 6); if (!legal.length) return -1;
  for (const c of legal) { const i = h[c] * 7 + c; b[i] = p; const w = c4Four(b, i, p); b[i] = 0; if (w) return c; }
  if (Math.random() < rand) return pick(legal);
  let bv = -1e9, bs = [];
  for (const c of legal) { const i = h[c] * 7 + c; b[i] = p; h[c]++; const v = -c4Nega(b, h, depth - 1, -1e9, 1e9, 3 - p, i); h[c]--; b[i] = 0; if (v > bv) { bv = v; bs = [c]; } else if (v === bv) bs.push(c); }
  return depth < 6 ? pick(bs) : bs[0];
}
const C4_LEVELS = [{ n: 'Facile', d: 2, r: .3 }, { n: 'Normal', d: 4, r: .08 }, { n: 'Difficile', d: 6, r: 0 }];

/* ---------- le robot ---------- */
function robotFaceTex(kind) {
  return cg('rf' + kind, () => canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = '#04161c'; rr(x, 0, 0, w, h, 24); x.fill();
    const col = kind === 'angry' ? '#ff6a5a' : '#6af4ff'; x.shadowColor = col; x.shadowBlur = 16; x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 13; x.lineCap = 'round';
    const ex = [72, 184], ey = 62;
    const smile = () => { x.beginPath(); x.arc(128, 96, 30, .18 * PI, .82 * PI); x.stroke(); };
    if (kind === 'ok') { for (const a of ex) { rr(x, a - 19, ey - 25, 38, 50, 12); x.fill(); } smile(); }
    else if (kind === 'happy') { for (const a of ex) { x.beginPath(); x.arc(a, ey + 12, 24, 1.1 * PI, 1.9 * PI); x.stroke(); } x.beginPath(); x.arc(128, 90, 38, .08 * PI, .92 * PI); x.stroke(); }
    else if (kind === 'think') { rr(x, ex[0] - 19, ey - 25, 38, 50, 12); x.fill(); rr(x, ex[1] - 13, ey - 13, 28, 28, 10); x.fill(); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(98 + i * 30, 126, 7, 0, TAU); x.fill(); } }
    else if (kind === 'angry') { for (const [i, a] of ex.entries()) { x.save(); x.translate(a, ey + 6); x.rotate((i ? -1 : 1) * .35); rr(x, -23, -13, 46, 28, 8); x.fill(); x.restore(); } x.beginPath(); x.moveTo(92, 128); x.lineTo(164, 128); x.stroke(); }
    else if (kind === 'sad') { for (const a of ex) { x.beginPath(); x.moveTo(a - 20, ey - 18); x.lineTo(a + 20, ey + 22); x.moveTo(a + 20, ey - 18); x.lineTo(a - 20, ey + 22); x.stroke(); } x.beginPath(); x.arc(128, 150, 28, 1.2 * PI, 1.8 * PI); x.stroke(); }
    else if (kind === 'smug') { for (const a of ex) { rr(x, a - 20, ey - 8, 40, 30, 10); x.fill(); x.fillStyle = '#04161c'; x.fillRect(a - 24, ey - 14, 48, 16); x.fillStyle = col; } x.beginPath(); x.moveTo(94, 112); x.quadraticCurveTo(140, 132, 170, 98); x.stroke(); }
  }));
}
function makeRobot() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const teal = tm(0x1fb6a6), steel = tm(0xe4edf2), dark = tm(0x2b3440), red = tm(0xd9232d), white = tm(0xffffff), gold = tm(0xffc83a), cyan = new THREE.MeshBasicMaterial({ color: 0x6af4ff });
  for (const s of [-1, 1]) { mesh(body, BOX(.55, .5, 1.5), dark, s * .72, .25, 0); for (const z of [-.75, .75]) mesh(body, CYL(.27, .27, .56, 12), dark, s * .72, .27, z).rotation.z = PI / 2; mesh(body, BOX(.6, .08, 1.2), tm(0x57ffe6), s * .72, .02, 0); }
  mesh(body, BOX(1.7, 1.1, 1.2), teal, 0, 1.05, 0); mesh(body, BOX(1.76, .16, 1.26), red, 0, .66, 0); mesh(body, BOX(1.76, .16, 1.26), white, 0, .5, 0);
  const chest = new THREE.Mesh(new THREE.PlaneGeometry(.95, .6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 80, (x, w, h) => { x.fillStyle = '#04161c'; rr(x, 0, 0, w, h, 10); x.fill(); x.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🎄', w / 2, h / 2 + 3); }) })); chest.position.set(0, 1.18, .61); body.add(chest);
  const hp = new THREE.Group(); hp.position.set(0, 1.62, 0); body.add(hp);
  mesh(hp, CYL(.2, .26, .16, 10), dark, 0, .02, 0); const hd = new THREE.Group(); hd.position.y = .1; hp.add(hd);
  mesh(hd, BOX(1.45, 1.0, 1.15), steel, 0, .55, 0); mesh(hd, BOX(1.5, .12, 1.2), teal, 0, .12, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .74), new THREE.MeshBasicMaterial({ map: robotFaceTex('ok') })); face.position.set(0, .56, .585); hd.add(face);
  for (const s of [-1, 1]) { const e = mesh(hd, CYL(.24, .24, .16, 12), teal, s * .8, .56, 0); e.rotation.z = PI / 2; mesh(hd, CYL(.14, .14, .18, 10), cyan, s * .81, .56, 0).rotation.z = PI / 2; }
  mesh(hd, CYL(.04, .04, .42, 6), dark, .38, 1.2, 0); const ant = mesh(hd, SPH(.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4a5a }), .38, 1.45, 0);
  const hat = new THREE.Group(); hat.position.set(-.18, 1.0, -.02); hat.rotation.z = .22; hd.add(hat);
  mesh(hat, new THREE.ConeGeometry(.52, .9, 12), red, 0, .42, 0).rotation.z = .18; mesh(hat, CYL(.6, .6, .2, 14), white, 0, 0, 0); mesh(hat, SPH(.14, 8, 6), white, .17, .88, 0);
  const arms = []; for (const s of [-1, 1]) { const ap = new THREE.Group(); ap.position.set(s * 1.0, 1.4, 0); body.add(ap); mesh(ap, CYL(.14, .14, .9, 8), steel, 0, -.45, 0); mesh(ap, SPH(.19, 8, 6), teal, 0, 0, 0); mesh(ap, SPH(.24, 8, 6), gold, 0, -1.0, 0); arms.push(ap); }
  const R = { root, body, hd, face, arms, t: 0, exp: 'ok', expT: 0, look: 0, jump: 0, think: false, sad: false, dance: 0, pt: 0 };
  R.setExpr = (k, secs) => { R.exp = k; R.expT = secs || 0; face.material.map = robotFaceTex(k); };
  R.update = (dt) => {
    R.t += dt; const t = R.t; if (R.expT > 0) { R.expT -= dt; if (R.expT <= 0 && R.exp !== 'sad') R.setExpr(R.think ? 'think' : 'ok'); }
    const jy = R.jump > 0 ? Math.abs(Math.sin(R.jump * 9)) * .5 : 0; R.jump = Math.max(0, R.jump - dt);
    body.position.y = Math.sin(t * 2.2) * .03 + jy + (R.dance > 0 ? Math.abs(Math.sin(t * 8)) * .25 : 0); R.dance = Math.max(0, R.dance - dt);
    ant.scale.setScalar(1 + .35 * Math.sin(t * 6)); hd.rotation.y = damp(hd.rotation.y, R.think ? Math.sin(t * 3) * .35 : R.look, 6, dt);
    hd.rotation.x = damp(hd.rotation.x, R.sad ? .38 : R.think ? Math.sin(t * 5) * .05 : 0, 5, dt); hd.rotation.z = R.dance > 0 ? Math.sin(t * 9) * .12 : 0;
    const up = R.dance > 0 || R.jump > 0; arms[0].rotation.z = damp(arms[0].rotation.z, up ? -2.5 : R.think ? -.9 + Math.sin(t * 9) * .25 : -.08, 8, dt);
    arms[1].rotation.z = damp(arms[1].rotation.z, up ? 2.5 : R.pt > 0 ? 2.2 : .08, 8, dt); R.pt = Math.max(0, R.pt - dt);
  };
  return R;
}
function miniBotB(b, x, z, y, s, col) { /* petits robots décoratifs (étagères, sol) */
  b.box(.7 * s, .6 * s, .55 * s, x, y + .3 * s, z, col); b.box(.55 * s, .42 * s, .45 * s, x, y + .82 * s, z, 0xe4edf2); b.cyl(.02 * s, .3 * s, x, y + 1.2 * s, z, 0x2b3440, true); b.sph(.07 * s, x, y + 1.38 * s, z, 0xff4a5a);
  b.box(.38 * s, .1 * s, .05 * s, x, y + .86 * s, z + .23 * s, 0x6af4ff); b.cone(.2 * s, .32 * s, x - .05 * s, y + 1.18 * s, z, 0xd9232d, true); b.sph(.05 * s, x - .05 * s, y + 1.36 * s, z, 0xffffff);
}

function makeG2(opt) {
  opt = opt || {};
  const { scene, cam } = miniBase({ bg: [[0, '#07222b'], [1, '#16505a']], light: { hi: 1.0, sky: 0xcdf6ff, ground: 0x3a5a62, sun: 0xfff0e0, sunI: .55, sx: 8, sy: 40, sz: 30 } });
  const BY = 5.1, WZ = -6.5, DESK = 1.7;
  /* --- atelier : sol, mur, néons, fenêtre, tuyaux, guirlandes --- */
  const flr = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#1b3038'; x.fillRect(0, 0, w, h); x.fillStyle = '#233c46'; x.fillRect(4, 4, 56, 56); x.fillRect(68, 68, 56, 56); x.strokeStyle = '#3ee0d0'; x.lineWidth = 2; x.globalAlpha = .55; x.strokeRect(1, 1, w - 2, h - 2); x.globalAlpha = 1; }, { repeat: true }) })); flr.material.map.repeat.set(36, 18); flr.rotation.x = -PI / 2; flr.position.set(0, 0, -2); scene.add(flr);
  const wallTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#17414a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c4e58'; x.fillRect(6, 6, w - 12, h - 12); x.strokeStyle = '#0d2a31'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12); x.beginPath(); x.moveTo(w / 2, 6); x.lineTo(w / 2, h - 6); x.moveTo(6, h / 2); x.lineTo(w - 6, h / 2); x.stroke(); x.fillStyle = '#3a8a92'; for (const [a, b] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16], [w / 2, h / 2]]) { x.beginPath(); x.arc(a, b, 3.5, 0, TAU); x.fill(); } }, { repeat: true });
  wallTex.repeat.set(16, 5); const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), new THREE.MeshLambertMaterial({ map: wallTex })); wall.position.set(0, 15, WZ); scene.add(wall);
  const B = new Batch(), LT = new Lights(), neon = new Batch();
  B.box(120, 1.0, .5, 0, .5, WZ + .25, 0x0d2a31); neon.box(120, .14, .1, 0, 1.15, WZ + .55, 0x3ee0d0); neon.box(120, .14, .1, 0, 11.4, WZ + .55, 0x3ee0d0); B.box(120, .5, .5, 0, 11.7, WZ + .3, 0x0d2a31);
  /* fenêtre sur Amsterdam la nuit, au-dessus du plateau */
  B.box(5.8, .3, .5, 0, 15.5, WZ + .3, 0xf4ede0); B.box(6.0, .3, .6, 0, 11.45, WZ + .3, 0xf4ede0); B.box(.3, 4.1, .5, -2.9, 13.5, WZ + .3, 0xf4ede0); B.box(.3, 4.1, .5, 2.9, 13.5, WZ + .3, 0xf4ede0); B.box(.12, 3.9, .4, 0, 13.5, WZ + .3, 0xf4ede0);
  const winM = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.9), new THREE.MeshBasicMaterial({ map: canalViewTex() })); winM.position.set(0, 13.5, WZ + .05); scene.add(winM);
  for (const s of [-1, 1]) { B.box(1.0, 4.8, .45, s * 3.9, 13.4, WZ + .6, 0xb3202a); B.sph(.26, s * 3.9, 11.2, WZ + .6, 0xffd76a); }
  /* tuyaux et bagues dorées */
  for (const x of [-9.5, 9.5, -16, 16]) { B.cyl(.28, 11, x, 5.5, WZ + .5, 0x2a6a74, true); for (const y of [2, 5.5, 9]) B.cyl(.36, .3, x, y, WZ + .5, 0xffc83a, true); }
  B.box(120, .36, .36, 0, 11.0, WZ + .6, 0x2a6a74); for (const x of [-22, -12, 12, 22]) neon.sph(.34, x, 11.0, WZ + .62, 0x6af4ff);
  /* enseigne néon + guirlande de lumières */
  const sign = signMesh('ATELIER DES ROBOTS', 8.6, 1.3, { bg: '#06222a', fg: '#7af6ff', stroke: '#06222a', border: '#3ee0d0', fs: 50, w: 640, h: 98 }); sign.position.set(0, 10.0, WZ + .35); scene.add(sign);
  for (const y0 of [18.7]) LT.line({ x: -14, y: y0, z: WZ + .5 }, { x: 14, y: y0 - .2, z: WZ + .5 }, 40, 1.4, XMAS);
  LT.line({ x: -26, y: 9.2, z: WZ + .6 }, { x: -5.5, y: 9.2, z: WZ + .6 }, 24, 1.2, XMAS); LT.line({ x: 5.5, y: 9.2, z: WZ + .6 }, { x: 26, y: 9.2, z: WZ + .6 }, 24, 1.2, XMAS);
  /* étagères avec petits robots et cadeaux, côtés */
  for (const sx of [-1, 1]) {
    for (const [x, y] of [[13.5, 4.4], [13.5, 7.6], [20.5, 5.4]]) { const X = sx * x; B.box(5.6, .24, 1.3, X, y, WZ + .9, 0x8a5a30); B.box(.2, 3, .8, X - 2.5, y - .9, WZ + .8, 0x6a3c1a); B.box(.2, 3, .8, X + 2.5, y - .9, WZ + .8, 0x6a3c1a); const c = [0xd9232d, 0xffc83a, 0x1fb6a6]; miniBotB(B, X - 1.6, WZ + .9, y + .12, .9, c[(x + y | 0) % 3]); miniBotB(B, X + .4, WZ + .9, y + .12, 1.1, c[((x + y | 0) + 1) % 3]); B.box(.8, .8, .8, X + 2.0, y + .52, WZ + .9, [0x2f8f4e, 0xd9232d][(y | 0) % 2], .3); B.box(.84, .14, .84, X + 2.0, y + .52, WZ + .9, 0xffd76a, .3); }
  }
  /* sapin de Noël robotique dans le coin droit + cadeaux */
  treeB(B, LT, 10.4, 0, WZ + 2.4, 9, { decor: true, n: 34, bulbs: 80 }); for (const [x, z, s, c] of [[8.2, WZ + 3.4, 1.5, 0xd9232d], [12.8, WZ + 3.2, 1.2, 0xffc83a], [11.0, WZ + 4.6, 1.0, 0x1fb6a6], [-12.4, WZ + 2.8, 1.5, 0x1fb6a6], [-10.2, WZ + 3.6, 1.0, 0xd9232d]]) { B.box(s, s * .85, s, x, s * .42, z, c, .4); B.box(s * 1.02, s * .2, s * 1.02, x, s * .42, z, 0xffffff, .4); B.sph(s * .2, x, s * .9, z, 0xffd76a, .7); }
  for (const [x, z] of [[-6.8, 1.6], [7.0, 1.2], [-13.6, WZ + 4.4]]) miniBotB(B, x, z, 0, 1.3, [0xd9232d, 0xffc83a, 0x1fb6a6][(Math.abs(x) | 0) % 3]);
  /* console-bureau qui porte le plateau */
  B.box(11.2, DESK - .3, 3.0, 0, (DESK - .3) / 2, 0, 0x26343c); B.box(11.4, .3, 3.2, 0, DESK - .15, 0, 0x3a4c56); neon.box(11.2, .12, .1, 0, 1.0, 1.52, 0x6af4ff); neon.box(11.2, .12, .1, 0, DESK - .02, 1.62, 0xffc83a);
  for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.84; neon.box(.5, .5, .08, x, .95, 1.53, [0x57ffe6, 0xffc83a, 0xff6a6a][i % 3]); }
  scene.add(B.build(), neon.build(new THREE.MeshBasicMaterial({ vertexColors: true })), LT.build(.6, { maxPx: 20 }));
  /* --- plateau de Puissance 4 --- */
  const BW = 7.6, BH = 6.8, board = new THREE.Group(); board.position.set(0, BY, 0); scene.add(board);
  const sh = new THREE.Shape(); sh.moveTo(-BW / 2 + .35, -BH / 2); sh.lineTo(BW / 2 - .35, -BH / 2); sh.quadraticCurveTo(BW / 2, -BH / 2, BW / 2, -BH / 2 + .35); sh.lineTo(BW / 2, BH / 2 - .35); sh.quadraticCurveTo(BW / 2, BH / 2, BW / 2 - .35, BH / 2); sh.lineTo(-BW / 2 + .35, BH / 2); sh.quadraticCurveTo(-BW / 2, BH / 2, -BW / 2, BH / 2 - .35); sh.lineTo(-BW / 2, -BH / 2 + .35); sh.quadraticCurveTo(-BW / 2, -BH / 2, -BW / 2 + .35, -BH / 2);
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { const h = new THREE.Path(); h.absarc(c - 3, r - 2.5, .43, 0, TAU, true); sh.holes.push(h); }
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: false, curveSegments: 14 }), tm(0x2468d8)); front.position.z = .14; board.add(front);
  const back = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, .1), tm(0x1a4aa8)); back.position.z = -.08; board.add(back);
  const rimM = new THREE.Mesh(new THREE.BoxGeometry(BW + .3, .22, .7), tm(0xf2f6ff)); rimM.position.set(0, BH / 2 + .1, .2); board.add(rimM);
  for (const s of [-1, 1]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(.5, .45, .9), tm(0xf2f6ff)); lg.position.set(s * (BW / 2 - .3), -BH / 2 - .22, .2); board.add(lg); }
  const discGeo = new THREE.CylinderGeometry(.43, .43, .3, 22); discGeo.rotateX(PI / 2);
  const ringGeo = new THREE.TorusGeometry(.28, .05, 6, 20); const pcol = [0, 0xe8323c, 0xffcf2a], pcol2 = [0, 0xb81c28, 0xd9a000];
  function makeDisc(p) { const g = new THREE.Group(); const m = new THREE.Mesh(discGeo, tm(pcol[p])); g.add(m); for (const z of [.16, -.16]) { const r = new THREE.Mesh(ringGeo, tm(pcol2[p])); r.position.z = z; g.add(r); } return g; }
  const colX = c => c - 3, rowY = r => BY - 2.5 + r, DZ = .2;
  const glowM = (c) => new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .0 });
  /* --- personnages --- */
  const sera = makeSera(), girl = makeGirl(), robot = makeRobot(); scene.add(sera.root, girl.root, robot.root); sera.pose = 'swing'; girl.pose = 'sit';
  const stool = new THREE.Group(); { const sb = new Batch(); sb.cyl(.62, .8, 0, .4, 0, 0xd9232d, true); sb.cyl(.66, .12, 0, .82, 0, 0xffffff, true); stool.add(sb.build()); } scene.add(stool);
  const padM = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0x6af4ff, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); padM.rotation.x = -PI / 2; padM.position.y = .04; scene.add(padM);
  /* --- état --- */
  const b = new Int8Array(42), h = new Int8Array(7), discs = [];
  const S = { running: false, won: false, over: false, t: 0, turn: 'player', lvl: opt.easy ? 0 : 1, moves: 0, hover: -1, drop: null, think: 0, ai: -1, end: 0, line: null, winner: 0, wcd: 6, tauntT: 4, lastTaunt: 0, shake: 0, jig: 0, plays: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  const ghost = makeDisc(1); ghost.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .55; } }); ghost.visible = false; ghost.position.z = DZ; scene.add(ghost);
  const L = { land: null };
  function layout() {
    const land = G.W > G.H * 1.1; if (land === L.land) return; L.land = land;
    const bx = land ? 8.6 : 2.3, gx = land ? 6.0 : .2, z0 = land ? 2.2 : 6.6;
    sera.root.position.set(land ? -8.6 : -2.5, 0, z0); sera.root.rotation.y = .3; robot.root.position.set(bx, 0, z0); robot.root.rotation.y = -.25; robot.root.scale.setScalar(land ? .82 : .72); stool.position.set(gx, 0, z0 + .5);
    girl.root.position.set(gx, .0, z0 + .5); girl.root.rotation.y = -.2; padM.position.set(bx, .04, z0); padM.scale.setScalar(.85);
  }
  function resize() {
    cam.aspect = G.W / G.H; cam.fov = 50; layout(); const tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect, pitch = L.land ? .2 : .4;
    const d = L.land ? Math.max(12.6, 11.5 / th) : Math.max(5.0 / th, 17); const ty = L.land ? 4.6 : 4.3; sel.classList.toggle('top', !L.land);
    cam.position.set(0, ty + d * Math.sin(pitch), d * Math.cos(pitch)); cam.lookAt(0, ty, 0); cam.updateProjectionMatrix();
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -DZ), hitP = new THREE.Vector3();
  function colAt(px, py) { ndc.set(px / G.W * 2 - 1, -(py / G.H) * 2 + 1); ray.setFromCamera(ndc, cam); if (!ray.ray.intersectPlane(plane, hitP)) return -1; return clamp(Math.round(hitP.x + 3), 0, 6); }
  function say(w, t, ms) { Say.say(w, t, w === 'me' ? sera.root : w === 'girl' ? girl.root : robot.root, ms || 2600, L.land ? (w === 'girl' ? 2.2 : w === 'bot' ? 3.0 : 3.1) : (w === 'girl' ? 1.9 : w === 'bot' ? 2.6 : 2.8)); }
  /* répliques */
  const T = {
    botThink: ['Calcul en cours… 🧮', 'Hmm… 4 milliards de possibilités… 💭', 'Chargement de ma victoire… ⏳', 'Bip boup… je réfléchis ! 🤖'],
    botMove: ['Bip ! Et hop, par ici ! 😎', 'Ça, c\'est du calcul de haut niveau ! 🧠', 'Tu ne l\'avais pas vue venir, celle-là ! 😏', 'Mes circuits sont en feu ! 🔥', 'Même mon grille-pain joue mieux que toi ! 🍞'],
    botHurt: ['Hé ! Tu as triché ! …Non ? 😳', 'Hmm, pas mal pour un humain… 🤨', 'Erreur 404 : mon plan a disparu ! 😵', 'Tu as osé me bloquer ?! 😤'],
    girlGo: ['Vas-y ROBO ! Écrase-le ! 📣', 'Allez petit robot, tu peux le faire ! 💪', 'Seraphou joue comme un grille-pain ! 😂', 'Bravo le robot ! 👏'],
    girlTease: ['Tu es sûr de ton coup, Seraphou ? 😏', 'Le robot va te donner une leçon ! 🤭', 'Même moi je jouerais mieux, et je ne joue pas ! 😜'],
    me: ['Hmm, laisse-moi réfléchir… 🤔', 'Je vois ton plan, petit robot ! 👀', 'À moi de jouer ! 💪']
  };
  function taunt(kind) {
    if (S.t - S.lastTaunt < 2.6) return; S.lastTaunt = S.t;
    if (kind === 'move') { say('bot', pick(T.botMove), 2300); if (Math.random() < .55) setTimeout(() => { if (S.running) { girl.setExpr('big', 1.4); S.jig = 1; say('girl', pick(T.girlGo), 2300); } }, 900); }
    else if (kind === 'hurt') { say('bot', pick(T.botHurt), 2300); robot.setExpr('angry', 1.6); if (Math.random() < .6) setTimeout(() => { if (S.running) say('girl', pick(T.girlTease), 2300); }, 900); }
  }
  function setLevel(i) { S.lvl = i; const bt = document.querySelectorAll('#diffSel button'); bt.forEach((e, k) => e.classList.toggle('on', k === i)); }
  /* sélecteur de difficulté (bouton HTML) */
  const sel = document.createElement('div'); sel.id = 'diffSel'; sel.innerHTML = '<span>🤖 Niveau</span>' + C4_LEVELS.map((l, i) => '<button data-i="' + i + '">' + l.n + '</button>').join(''); document.body.appendChild(sel);
  sel.querySelectorAll('button').forEach(e => e.addEventListener('pointerdown', ev => { ev.stopPropagation(); Aud.sfx('click'); setLevel(+e.dataset.i); toast('Niveau : ' + C4_LEVELS[+e.dataset.i].n + ' 🤖', 1400); }));
  setLevel(S.lvl);
  /* --- règles --- */
  function legal(c) { return c >= 0 && c < 7 && h[c] < 6; }
  function startDrop(c, p) {
    const row = h[c]; h[c]++; b[row * 7 + c] = p; S.moves++;
    const m = makeDisc(p); m.position.set(colX(c), BY + BH / 2 + 1.6, DZ); scene.add(m);
    S.drop = { c, row, p, m, y: BY + BH / 2 + 1.6, vy: 0, ty: rowY(row), bounce: 0, landed: false }; discs.push({ m, c, row, p, idx: row * 7 + c }); Aud.sfx('whoosh');
    S.turn = 'anim'; ghost.visible = false;
  }
  function afterLand() {
    const d = S.drop; S.drop = null; Aud.sfx('click'); const idx = d.row * 7 + d.c, line = c4Line(b, idx, d.p);
    if (line) { endGame(d.p, line); return; }
    if (S.moves >= 42) { Aud.sfx('bad'); say('bot', 'Égalité ?! On recommence, vite ! 😮', 2400); S.end = -1; S.turn = 'reset'; S.resetT = 1.8; return; }
    if (d.p === 1) { S.turn = 'robot'; S.think = rnd(.9, 1.5); robot.think = true; robot.setExpr('think', 0); const lv = C4_LEVELS[S.lvl]; S.ai = c4Pick(b, h, 2, lv.d, lv.r); if (Math.random() < .5) say('bot', pick(T.botThink), 1400); }
    else { S.turn = 'player'; robot.think = false; robot.setExpr('ok', 0); }
  }
  function endGame(p, line) {
    S.line = line; S.winner = p; S.over = true; S.end = 2.4; S.turn = 'over'; S.running = false; S.lineT = 0;
    for (const dd of discs) { dd.hi = line.includes(dd.idx); if (dd.hi) { const gs = new THREE.Sprite(glowM(0xffffff)); gs.scale.set(1.9, 1.9, 1); gs.position.z = .45; dd.m.add(gs); dd.gs = gs; } }
    if (p === 1) { Aud.sfx('win'); sera.pose = 'cheer'; sera.setExpr('big', 9); robot.sad = true; robot.think = false; robot.setExpr('sad', 99); girl.setExpr('open', 9); say('bot', 'Erreur ! Court-circuit ! Mes circuits explosent ! 😵', 3000); setTimeout(() => say('girl', 'Mmh… le robot a dû buguer ! 😳', 2600), 1000); setTimeout(() => say('me', 'Intelligence humaine : 1, robot : 0 ! 😎', 2600), 2000); }
    else { Aud.sfx('lose'); robot.dance = 9; robot.setExpr('happy', 99); robot.think = false; sera.setExpr('open', 9); girl.setExpr('big', 9); S.jig = 3; say('bot', 'GAME OVER, humain ! Ha ha ha ! 🤖', 3000); setTimeout(() => say('girl', 'Hihi, battu par un robot ! 😆', 2600), 1000); }
  }
  function play(c) { /* le joueur lâche un jeton dans la colonne c */
    if (!S.running || S.turn !== 'player' || !legal(c)) return false; startDrop(c, 1); S.plays++; return true;
  }
  function resetBoard() { b.fill(0); h.fill(0); for (const d of discs) scene.remove(d.m); discs.length = 0; S.moves = 0; S.turn = 'player'; S.running = true; S.end = 0; S.drop = null; robot.think = false; robot.setExpr('ok', 0); say('bot', 'On remet tout à zéro, c\'est parti ! 🔄', 2000); }
  function win() { if (S.won) return; S.won = true; S.running = false; S.over = true; resolve('win'); }
  function lose() { if (S.won) return; S.over = true; S.running = false; resolve('lose'); }
  const api = {
    obj: 'Aligne 4 jetons avant le robot ! Touche une colonne.',
    mode: {
      scene, cam, resize,
      handler: {
        down(p) { if (S.running && S.turn === 'player') S.hover = colAt(p.x, p.y); }, move(p) { if (S.running && S.turn === 'player' && S.hover >= 0) S.hover = colAt(p.x, p.y); },
        up(p) { if (S.hover >= 0 && S.running && S.turn === 'player') { const c = colAt(p.x, p.y); S.hover = -1; if (legal(c)) play(c); else if (c >= 0) { Aud.sfx('bad'); toast('Colonne pleine ! 🙈', 1200); } } else S.hover = -1; }
      },
      update(dt) {
        S.t += dt; if (S.shake > 0) S.shake -= dt;
        /* jeton qui tombe */
        if (S.drop) { const d = S.drop; d.vy -= 46 * dt; d.y += d.vy * dt; if (d.y <= d.ty) { d.y = d.ty; if (d.bounce < 1 && d.vy < -9) { d.vy = -d.vy * .28; d.bounce++; } else if (!d.landed) { d.landed = true; d.vy = 0; d.m.position.y = d.ty; afterLand(); } } d.m.position.y = d.y; }
        /* tour du robot */
        if (S.turn === 'robot' && S.running) { S.think -= dt; if (S.think <= 0) { const c = S.ai; robot.pt = .9; robot.look = clamp(-(c - 3) * .06, -.4, .4); robot.think = false; robot.setExpr('smug', 1.2); startDrop(c, 2); robot.jump = .35; setTimeout(() => { if (!S.over) taunt('move'); }, 500); } }
        if (S.turn === 'reset') { S.resetT -= dt; if (S.resetT <= 0) resetBoard(); }
        /* aperçu du jeton du joueur */
        if (S.running && S.turn === 'player' && S.hover >= 0) { ghost.visible = true; ghost.position.set(colX(S.hover), BY + BH / 2 + 1.5 + Math.sin(S.t * 8) * .12, DZ); } else if (!S.drop) ghost.visible = false;
        /* fin de partie : la ligne gagnante brille, on rend la main au récit */
        if (S.over) { S.lineT = (S.lineT || 0) + dt; for (const dd of discs) { if (!dd.hi) continue; const k = 1 + .1 * Math.sin(S.lineT * 9 + dd.idx), sc = dd.p === S.winner ? k : 1; dd.m.scale.setScalar(sc); if (dd.gs) dd.gs.material.opacity = .55 + .35 * Math.sin(S.lineT * 9); } S.end -= dt; if (S.end <= 0 && !S.fin) { S.fin = true; S.winner === 1 ? win() : lose(); } }
        /* personnages */
        sera.update(dt, 0); girl.update(dt, 0); robot.update(dt); S.jig = Math.max(0, S.jig - dt);
        girl.root.rotation.z = S.jig > 0 ? Math.sin(S.t * 14) * .07 : 0; girl.root.position.y = S.jig > 0 ? Math.abs(Math.sin(S.t * 10)) * .12 : 0;
        sera.root.rotation.y = .3 + Math.sin(S.t * .9) * .06; padM.material.opacity = .45 + .2 * Math.sin(S.t * 3);
        /* préparation girl : taquine de temps en temps */
        if (S.running && S.turn === 'player') { S.tauntT -= dt; if (S.tauntT <= 0) { S.tauntT = rnd(9, 14); if (Math.random() < .5) { girl.setExpr('smug', 2); say('girl', pick(T.girlTease), 2400); } else say('me', pick(T.me), 2000); } }
        if (S.running || S.over) miniHud({ a: S.turn === 'robot' ? '🟡 Le robot réfléchit…' : S.turn === 'over' ? (S.winner === 1 ? '🔴 Gagné !' : '🟡 Perdu…') : '🔴 À toi !', b: '⚙️ ' + C4_LEVELS[S.lvl].n });
      }
    },
    begin() { S.running = true; setTimeout(() => say('bot', 'BIP BOP ! Je suis ROBO-NOËL, champion des galaxies ! 🤖', 3000), 300); setTimeout(() => { if (S.running) say('girl', 'Allez ROBO ! Montre-lui qui commande ! 📣', 2600); }, 3500); },
    done, dispose() { Say.clear(); resetMiniHud(); sel.remove(); }
  };
  resize();
  api.win = win; api.lose = lose; api.S = S; api.sera = sera; api.girl = girl; api.robot = robot; api.cam = cam; api.board = b; api.heights = h; api.play = play; api.colAt = colAt; api.best = (depth) => c4Pick(b, h, 1, depth || 5, 0); api.setLevel = setLevel;
  return api;
}
