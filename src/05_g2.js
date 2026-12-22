'use strict';
/* =====================================================================
   Épreuve 2 : « Seras-tu me battre ? » — Puissance 4 contre MOON (3 manches à gagner)
   Vrai Puissance 4 (7 colonnes × 6 lignes) : SERAPHOU affronte MOON dans l'atelier
   d'une maison hollandaise décorée pour Noël. Un seul niveau (facile à intermédiaire) :
   Moon est une joueuse étourdie, qui s'améliore à peine et qui laisse sa chance au joueur.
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

/* Moon joue comme une joueuse pressée : elle voit presque toujours un coup gagnant, bloque
   seulement de temps en temps, joue souvent un peu au hasard et tombe dans les pièges.
   `fails` = nombre de manches déjà perdues : elle devient de plus en plus étourdie. */
function moonLevel(fails) { return fails <= 0 ? { win: .9, block: .7, rand: .27, trap: .75, look: .4 } : fails === 1 ? { win: .8, block: .55, rand: .36, trap: .55, look: .25 } : { win: .65, block: .38, rand: .46, trap: .4, look: .12 }; }
function moonPick(b, h, L) {
  const legal = C4_ORDER.filter(c => h[c] < 6); if (!legal.length) return -1;
  const wins = [], blocks = [], poison = [];
  for (const c of legal) {
    const i = h[c] * 7 + c;
    b[i] = 2; if (c4Four(b, i, 2)) wins.push(c); b[i] = 1; if (c4Four(b, i, 1)) blocks.push(c);
    if (h[c] < 5) { b[i] = 2; b[i + 7] = 1; if (c4Four(b, i + 7, 1)) poison.push(c); b[i + 7] = 0; }
    b[i] = 0;
  }
  if (wins.length && Math.random() < L.win) return wins[0];
  if (blocks.length && Math.random() < L.block) return blocks[0];
  let cand = legal; if (poison.length && Math.random() < L.trap) { const ok = legal.filter(c => !poison.includes(c)); if (ok.length) cand = ok; }
  if (!wins.length && Math.random() < L.look) { const lc = c4Pick(b, h, 2, 3, 0); if (lc >= 0 && cand.includes(lc)) return lc; }
  if (Math.random() < L.rand) { const wt = [1, 2, 3, 4, 3, 2, 1]; let tot = 0; for (const c of cand) tot += wt[c]; let r = Math.random() * tot; for (const c of cand) { r -= wt[c]; if (r <= 0) return c; } return cand[0]; }
  let best = -1e9, bs = []; for (const c of cand) { const i = h[c] * 7 + c; b[i] = 2; const v = c4Eval(b, 2) + Math.random() * 4; b[i] = 0; if (v > best) { best = v; bs = [c]; } }
  return bs[0];
}
/* y a-t-il une colonne où le joueur p gagne immédiatement ? (pour les réactions de Moon) */
function c4Threat(b, h, p) { for (let c = 0; c < 7; c++) { if (h[c] >= 6) continue; const i = h[c] * 7 + c; b[i] = p; const w = c4Four(b, i, p); b[i] = 0; if (w) return c; } return -1; }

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
  const sign = signMesh('SERAS-TU ME BATTRE ?', 8.6, 1.3, { bg: '#06222a', fg: '#7af6ff', stroke: '#06222a', border: '#3ee0d0', fs: 46, w: 640, h: 98 }); sign.position.set(0, 10.0, WZ + .35); scene.add(sign);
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
  const sera = makeSera(), girl = makeGirl(); scene.add(sera.root, girl.root); sera.pose = 'swing'; girl.pose = 'swing';
  /* Moon « robot » : petite touche rigolote, un serre-tête à antennes lumineuses */
  { const dk = tm(0x2b3440), hb = new THREE.Mesh(new THREE.TorusGeometry(.47, .03, 6, 22, PI), tm(0x1fb6a6)); hb.rotation.x = -.15; girl.head.add(hb);
    for (const [s2, col] of [[-1, 0xff4a5a], [1, 0x6af4ff]]) { const st = mesh(girl.head, CYL(.016, .016, .42, 6), dk, s2 * .2, .66, -.02); st.rotation.z = -s2 * .32; mesh(girl.head, SPH(.07, 8, 6), new THREE.MeshBasicMaterial({ color: col }), s2 * .295, .88, -.02); } }
  const padGeo = new THREE.RingGeometry(1.15, 1.55, 32), mkPad = (c) => { const m = new THREE.Mesh(padGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .04; scene.add(m); return m; };
  const padS = mkPad(0xff5a64), padM = mkPad(0xffd84a);
  /* --- état --- */
  const b = new Int8Array(42), h = new Int8Array(7), discs = [];
  const S = { running: false, won: false, over: false, t: 0, turn: 'player', fails: opt.fails !== undefined ? opt.fails : opt.easy ? 2 : 0, moves: 0, hover: -1, drop: null, think: 0, ai: -1, end: 0, line: null, winner: 0, wins: 0, lost: 0, round: 1, goal: 3, wcd: 6, idle: 0, shake: 0, jig: 0, plays: 0, said: 0, grimT: 0, surpT: 0 };
  const M = { think: false, hop: 0, pt: 0, stomp: 0, yaw: -.3, yawT: -.3, wave: 0, cheer: 0 }; S.L = moonLevel(S.fails);
  let resolve; const done = new Promise(r => resolve = r);
  const ghost = makeDisc(1); ghost.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .55; } }); ghost.visible = false; ghost.position.z = DZ; scene.add(ghost);
  const L = { land: null };
  function layout() {
    const land = G.W > G.H * 1.1; if (land === L.land) return; L.land = land;
    const bx = land ? 8.2 : 2.6, z0 = land ? 2.2 : 6.6;
    sera.root.position.set(land ? -8.2 : -2.6, 0, z0); sera.root.rotation.y = .3; girl.root.position.set(bx, 0, z0); M.yaw = M.yawT = -.3; girl.root.rotation.y = -.3;
    padS.position.set(sera.root.position.x, .04, z0); padM.position.set(bx, .04, z0); padS.scale.setScalar(.8); padM.scale.setScalar(.8);
  }
  function resize() {
    cam.aspect = G.W / G.H; cam.fov = 50; layout(); const tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect, pitch = L.land ? .2 : .4;
    const d = L.land ? Math.max(12.6, 11.5 / th) : Math.max(5.0 / th, 17); const ty = L.land ? 4.6 : 4.3;
    cam.position.set(0, ty + d * Math.sin(pitch), d * Math.cos(pitch)); cam.lookAt(0, ty, 0); cam.updateProjectionMatrix();
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -DZ), hitP = new THREE.Vector3();
  function colAt(px, py) { ndc.set(px / G.W * 2 - 1, -(py / G.H) * 2 + 1); ray.setFromCamera(ndc, cam); if (!ray.ray.intersectPlane(plane, hitP)) return -1; return clamp(Math.round(hitP.x + 3), 0, 6); }
  /* Moon parle très peu : une phrase d'accueil, une petite pique de temps en temps. Le reste, ce sont des mimiques. */
  function say(w, t, ms, o) { return Say.say(w, t, w === 'me' ? sera.root : girl.root, ms || 2600, L.land ? 3.1 : 2.8, o); }
  const T = {
    hi: ['Prépare-toi à perdre, Seraphou ! 😏', 'Tu vas voir comment je joue ! 😏'],
    cocky: ['Je sens que ça va être pour moi… 😏', 'Alors, tu stresses un peu ? 😜'],
    hurt: ['Hé ! Tu as bloqué mon plan ! 😤', 'Hmm… pas mal du tout. 🤨'],
    pw: ['Pff… la prochaine manche sera pour moi ! 😤', 'Chance du débutant ! 😒'],
    mw: ['Une de plus pour moi ! 😝', 'Facile ! On en refait une ? 😏']
  };
  /* petites bulles d'emoji au-dessus de Moon (animations plutôt que dialogues) */
  function fx(txt, who, dy) { const o = who === 'me' ? sera : girl, v = new THREE.Vector3(); o.root.getWorldPosition(v); v.y += dy || 2.4; const q = worldToScreen(v, cam); if (q.z < 1) floatText(txt, q.x, q.y); }
  /* --- règles --- */
  function legal(c) { return c >= 0 && c < 7 && h[c] < 6; }
  function startDrop(c, p) {
    const row = h[c]; if (p === 1) S.hadThreat = c4Threat(b, h, 2); h[c]++; b[row * 7 + c] = p; S.moves++;
    const m = makeDisc(p); m.position.set(colX(c), BY + BH / 2 + 1.6, DZ); scene.add(m);
    S.drop = { c, row, p, m, y: BY + BH / 2 + 1.6, vy: 0, ty: rowY(row), bounce: 0, landed: false }; discs.push({ m, c, row, p, idx: row * 7 + c }); Aud.sfx('whoosh');
    S.turn = 'anim'; ghost.visible = false;
  }
  function afterLand() {
    const d = S.drop; S.drop = null; Aud.sfx('click'); const idx = d.row * 7 + d.c, line = c4Line(b, idx, d.p);
    if (line) { endGame(d.p, line); return; }
    if (S.moves >= 42) { Aud.sfx('bad'); toast('Égalité ! On recommence 🔄', 1800); girl.setExpr('open', 1.4); fx('😮', 'girl'); S.end = -1; S.turn = 'reset'; S.resetT = 1.8; return; }
    if (d.p === 1) {
      /* réactions de Moon au coup de Seraphou : surprise s'il bloque son coup gagnant ou s'il prépare un coup gagnant */
      const blocked = S.hadThreat >= 0 && d.c === S.hadThreat, danger = c4Threat(b, h, 1) >= 0;
      if ((blocked || danger) && S.t - S.surpT > 6) { S.surpT = S.t; girl.setExpr('open', 1.5); M.hop = .5; M.yawT = -.1; fx(blocked ? '😲' : '😳', 'girl'); if (blocked && !S.saidHurt && Math.random() < .5) { S.saidHurt = 1; setTimeout(() => { if (S.running) say('girl', pick(T.hurt), 2600); }, 700); } }
      S.turn = 'moon'; S.think = rnd(1.0, 1.7); M.think = true; S.ai = moonPick(b, h, S.L); S.idle = 0;
    } else {
      /* Moon vient de jouer : si elle a un coup gagnant en vue, elle fait la grimace */
      S.turn = 'player'; M.think = false; M.yawT = -.3; S.idle = 0;
      if (c4Threat(b, h, 2) >= 0 && S.t - S.grimT > 7) { S.grimT = S.t; setTimeout(() => { if (!S.running) return; girl.setExpr('big', 1.7); M.hop = .4; fx('😝', 'girl'); if (!S.saidCocky && Math.random() < .5) { S.saidCocky = 1; setTimeout(() => { if (S.running) say('girl', pick(T.cocky), 2400); }, 600); } }, 350); }
    }
  }
  function endGame(p, line) {
    S.line = line; S.winner = p; S.over = true; S.end = 2.6; S.turn = 'over'; S.running = false; S.lineT = 0; M.think = false;
    for (const dd of discs) { dd.hi = line.includes(dd.idx); if (dd.hi) { const gs = new THREE.Sprite(glowM(0xffffff)); gs.scale.set(1.9, 1.9, 1); gs.position.z = .45; dd.m.add(gs); dd.gs = gs; } }
    if (p === 1) { /* Seraphou gagne : Moon fait semblant d'être vexée */
      S.wins++; if (S.wins < S.goal) toast('Manche ' + S.wins + '/' + S.goal + ' gagnée ! 🎉', 2300);
      Aud.sfx('win'); sera.pose = 'cheer'; sera.setExpr('big', 9); girl.setExpr('angry', 99); M.stomp = 2.2; M.yawT = 1.9; setTimeout(() => { fx('💢', 'girl'); }, 300); setTimeout(() => { fx('😤', 'girl'); }, 1300); setTimeout(() => { M.yawT = 1.0; girl.setExpr('bad', 99); }, 1700);
    } else { /* Moon gagne : petite danse de la victoire */
      S.lost++; S.L = moonLevel(S.fails + S.lost); toast('Manche pour Moon ! Il t\'en faut ' + (S.goal - S.wins) + ' 💪', 2300);
      Aud.sfx('lose'); girl.pose = 'cheer'; girl.setExpr('big', 99); M.cheer = 3; sera.setExpr('open', 9); M.yawT = -.7; setTimeout(() => fx('😝', 'girl'), 300);
    }
  }
  function play(c) { /* le joueur lâche un jeton dans la colonne c */
    if (!S.running || S.turn !== 'player' || !legal(c)) return false; startDrop(c, 1); S.plays++; return true;
  }
  function resetBoard() { b.fill(0); h.fill(0); for (const d of discs) scene.remove(d.m); discs.length = 0; S.moves = 0; S.turn = 'player'; S.running = true; S.end = 0; S.drop = null; S.idle = 0; M.think = false; girl.setExpr('happy', 0); }
  /* fin d'une manche : 3 manches gagnées = victoire ; sinon le plateau est remis à zéro (le score est conservé) */
  function nextRound() {
    S.round++; S.over = false; S.fin = false; S.winner = 0; S.line = null; S.lineT = 0; S.saidCocky = 0; S.saidHurt = 0; S.hover = -1;
    M.stomp = 0; M.cheer = 0; M.wave = 0; M.hop = 0; M.yawT = -.3; M.think = false; girl.root.position.y = 0; girl.root.rotation.z = 0;
    girl.pose = 'swing'; sera.pose = 'swing'; girl.setExpr('happy', 0); sera.setExpr('happy', 0); resetBoard(); Aud.sfx('whoosh');
    setTimeout(() => { if (S.running && S.turn === 'player') say('girl', pick(S.wins > S.lost ? T.pw : T.mw), 2400); }, 900);
  }
  function roundEnd() { if (S.winner === 1 && S.wins >= S.goal) { win(); return; } nextRound(); }
  function win() { if (S.won) return; S.won = true; S.running = false; S.over = true; resolve('win'); }
  function lose() { if (S.won) return; S.over = true; S.running = false; resolve('lose'); }
  const api = {
    obj: 'Aligne 4 jetons avant Moon : 3 manches à gagner !',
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
        /* tour de Moon : elle réfléchit (tête qui penche), puis lâche son jeton avec un petit geste */
        if (S.turn === 'moon' && S.running) { S.think -= dt; M.yawT = -.85; if (S.think <= 0) { const c = S.ai; M.pt = .8; M.think = false; M.hop = .38; M.yawT = -.85 + clamp((c - 3) * .05, -.2, .2); girl.setExpr('wink', .9); startDrop(c, 2); } }
        if (S.turn === 'reset') { S.resetT -= dt; if (S.resetT <= 0) resetBoard(); }
        /* aperçu du jeton du joueur */
        if (S.running && S.turn === 'player' && S.hover >= 0) { ghost.visible = true; ghost.position.set(colX(S.hover), BY + BH / 2 + 1.5 + Math.sin(S.t * 8) * .12, DZ); } else if (!S.drop) ghost.visible = false;
        /* fin de partie : la ligne gagnante brille, on rend la main au récit */
        if (S.over) { S.lineT = (S.lineT || 0) + dt; for (const dd of discs) { if (!dd.hi) continue; const k = 1 + .1 * Math.sin(S.lineT * 9 + dd.idx), sc = dd.p === S.winner ? k : 1; dd.m.scale.setScalar(sc); if (dd.gs) dd.gs.material.opacity = .55 + .35 * Math.sin(S.lineT * 9); } S.end -= dt; if (S.end <= 0 && !S.fin) { S.fin = true; roundEnd(); } }
        /* animations de Moon */
        sera.update(dt, 0); girl.update(dt, 0);
        M.hop = Math.max(0, M.hop - dt); M.pt = Math.max(0, M.pt - dt); M.stomp = Math.max(0, M.stomp - dt); M.cheer = Math.max(0, M.cheer - dt); M.wave = Math.max(0, M.wave - dt);
        M.yaw = damp(M.yaw, M.yawT, 6, dt);
        girl.root.rotation.y = M.yaw;
        if (!S.over) girl.pose = M.pt > 0 ? 'point' : M.wave > 0 ? 'wave' : 'swing'; else if (S.winner === 1) girl.pose = M.stomp > 0 ? 'hold' : 'swing';
        let gy = 0, gz = 0; if (M.hop > 0) gy = Math.abs(Math.sin((1 - M.hop / .5) * PI)) * .35; if (M.stomp > 0) { gy = Math.max(0, Math.sin(S.t * 18)) * .16; gz = Math.sin(S.t * 18) * .05; } if (M.cheer > 0) gy = Math.abs(Math.sin(S.t * 10)) * .3; else if (S.over && S.winner === 2) gy = Math.abs(Math.sin(S.t * 8)) * .12;
        if (M.think) gz = Math.sin(S.t * 3.2) * .1; girl.root.position.y = gy; girl.root.rotation.z = gz; girl.head.rotation.z = M.think ? Math.sin(S.t * 3) * .22 : girl.head.rotation.z;
        sera.root.rotation.y = .3 + Math.sin(S.t * .9) * .06; padS.material.opacity = .45 + .2 * Math.sin(S.t * 3); padM.material.opacity = .45 + .2 * Math.sin(S.t * 3 + 1.6);
        /* si Seraphou traîne, Moon s'impatiente (geste + petit sablier, sans texte) */
        if (S.running && S.turn === 'player') { S.idle += dt; if (S.idle > 13) { S.idle = 0; M.wave = 1.6; girl.setExpr('smug', 1.8); fx('⏳', 'girl'); } }
        if (S.running || S.over) miniHud({ a: S.turn === 'moon' ? '🟡 Moon réfléchit…' : S.turn === 'over' ? (S.winner === 1 ? '🔴 Gagné !' : '🟡 Perdu…') : '🔴 À toi !', b: '🏆 ' + S.wins + '/' + S.goal });
      }
    },
    begin() { S.running = true; setTimeout(() => { if (S.running) { say('girl', pick(T.hi), 2800, { force: true }); girl.setExpr('smug', 2.4); M.wave = 1.4; } }, 500); },
    done, dispose() { Say.clear(); resetMiniHud(); }
  };
  resize();
  api.win = win; api.lose = lose; api.S = S; api.sera = sera; api.girl = girl; api.moon = girl; api.cam = cam; api.board = b; api.heights = h; api.play = play; api.colAt = colAt; api.best = (depth) => c4Pick(b, h, 1, depth || 5, 0);
  return api;
}
