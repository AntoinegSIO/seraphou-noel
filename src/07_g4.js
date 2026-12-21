'use strict';
/* =====================================================================
   Épreuve 4 : Le défi des gourmands — pluie d'accessoires de supporters vert et blanc
   On attrape avec le panier les accessoires qui tombent du ciel sur une place festive
   d'Amsterdam, on évite les pièges, et on tient le chrono. La copine chipe, se moque…
   (aucun écusson ni logo : seulement des objets vert et blanc)
   ===================================================================== */
const ASSE_GOOD = ['scarf', 'beanie', 'jersey', 'pennant', 'ball', 'flag'], ASSE_BAD = ['rock', 'soap', 'ice', 'bauble'];
const ASSE_GREEN = 0x0a9a45;
function asseTex(kind) {
  return cg('asse' + kind, () => {
    if (kind === 'stripe') return stripeTex('#0a9a45', '#ffffff', 8);
    if (kind === 'stripeV') { const t = stripeTex('#0a9a45', '#ffffff', 8).clone(); t.center.set(.5, .5); t.rotation = PI / 2; t.needsUpdate = true; return t; }
    if (kind === 'ball') return canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#0a9a45'; const pts = [[16, 16], [48, 44], [80, 14], [112, 42], [32, 56], [96, 58], [64, 30]]; for (const [a, b] of pts) { x.beginPath(); for (let i = 0; i < 5; i++) { const an = -PI / 2 + i * TAU / 5; x.lineTo(a + Math.cos(an) * 10, b + Math.sin(an) * 10); } x.closePath(); x.fill(); } x.strokeStyle = '#9ad8b0'; x.lineWidth = 2; for (const [a, b] of pts) { x.beginPath(); x.arc(a, b, 15, 0, TAU); x.stroke(); } });
    return canvasTex(64, 40, (x, w, h) => { x.fillStyle = '#0a9a45'; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#ffffff'; x.fillRect(0, h / 2, w, h / 2); });
  });
}
const toonT = (t, side) => new THREE.MeshToonMaterial({ map: t, gradientMap: toonGrad, side: side || THREE.FrontSide });
function asseMesh(kind) {
  const g = new THREE.Group(), gr = tm(ASSE_GREEN), wh = tm(0xffffff), brown = tm(0x8a5a24);
  switch (kind) {
    case 'scarf': { mesh(g, BOX(1.15, .34, .12), toonT(asseTex('stripe')), 0, .18, 0); for (const [x, r] of [[-.34, .08], [-.1, -.06]]) { mesh(g, BOX(.3, .78, .1), toonT(asseTex('stripeV')), x, -.36, 0).rotation.z = r; for (let i = 0; i < 4; i++) mesh(g, BOX(.04, .14, .05), wh, x - .11 + i * .075, -.8 + (r > 0 ? .02 : -.02), 0); } mesh(g, BOX(.12, .36, .14), gr, .59, .18, 0); break; }
    case 'beanie': { mesh(g, new THREE.SphereGeometry(.42, 14, 10, 0, TAU, 0, PI * .55), gr, 0, -.02, 0); mesh(g, CYL(.44, .46, .2, 14), wh, 0, -.16, 0); mesh(g, CYL(.455, .455, .06, 14), gr, 0, -.16, 0); mesh(g, CYL(.43, .43, .05, 14), gr, 0, .1, 0); mesh(g, SPH(.15, 10, 8), wh, 0, .42, 0); break; }
    case 'jersey': { mesh(g, BOX(.76, .86, .26), gr, 0, 0, 0); for (const s of [-1, 1]) { const sl = mesh(g, BOX(.36, .3, .24), gr, s * .54, .3, 0); sl.rotation.z = -s * .55; mesh(g, BOX(.37, .07, .25), wh, s * .62, .2, 0).rotation.z = -s * .55; } mesh(g, BOX(.78, .12, .28), wh, 0, -.1, 0); mesh(g, BOX(.34, .1, .28), wh, 0, .42, 0); mesh(g, BOX(.1, .1, .28), gr, 0, .42, 0); break; }
    case 'pennant': { mesh(g, CYL(.03, .03, 1.05, 6), brown, -.35, 0, 0); const sh = new THREE.Shape(); sh.moveTo(0, .38); sh.lineTo(.95, 0); sh.lineTo(0, -.38); sh.closePath(); const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshToonMaterial({ color: ASSE_GREEN, gradientMap: toonGrad, side: THREE.DoubleSide })); gm.position.set(-.33, .08, 0); g.add(gm); const sh2 = new THREE.Shape(); sh2.moveTo(0, .1); sh2.lineTo(.5, 0); sh2.lineTo(0, -.1); sh2.closePath(); const wm = new THREE.Mesh(new THREE.ShapeGeometry(sh2), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGrad, side: THREE.DoubleSide })); wm.position.set(-.3, .08, .01); g.add(wm); mesh(g, SPH(.06, 6, 5), tm(0xffd76a), -.35, .52, 0); g.rotation.z = .2; break; }
    case 'ball': { mesh(g, new THREE.SphereGeometry(.4, 18, 12), toonT(asseTex('ball')), 0, 0, 0); break; }
    case 'flag': { mesh(g, CYL(.03, .03, 1.1, 6), brown, -.4, 0, 0); mesh(g, new THREE.PlaneGeometry(.8, .5), toonT(asseTex('flag'), THREE.DoubleSide), 0, .28, 0); mesh(g, SPH(.06, 6, 5), tm(0xffd76a), -.4, .56, 0); g.rotation.z = -.15; break; }
    /* pièges */
    case 'rock': { mesh(g, new THREE.DodecahedronGeometry(.42, 0), tm(0x7c8088), 0, 0, 0); mesh(g, new THREE.DodecahedronGeometry(.18, 0), tm(0x686c74), .22, .2, .22); angryEyes(g, .06, .36, .85, true); break; }
    case 'soap': { mesh(g, BOX(.74, .46, .32), tm(0x7fd1e8)); mesh(g, SPH(.1, 6, 5), tm(0xe8f8ff), .3, .3, .15); mesh(g, SPH(.07, 6, 5), tm(0xe8f8ff), -.32, .28, .1); angryEyes(g, .02, .17, .9, true); break; }
    case 'ice': { mesh(g, BOX(.62, .62, .62), tm(0xb4e8ff), 0, 0, 0).rotation.set(.3, .5, .1); mesh(g, BOX(.3, .3, .3), tm(0xe6f8ff), .26, .3, .2); angryEyes(g, .02, .34, .85, true); break; }
    case 'bauble': { mesh(g, SPH(.4, 14, 10), tm(0xd9232d), 0, 0, 0); mesh(g, CYL(.12, .12, .14, 8), tm(0xffd76a), 0, .42, 0); mesh(g, new THREE.TorusGeometry(.07, .02, 4, 8), tm(0xffd76a), 0, .56, 0); angryEyes(g, .04, .36, .9, true); break; }
  }
  if (ASSE_GOOD.includes(kind)) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xd8ffe4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .38 })); h.scale.set(1.9, 1.9, 1); h.position.z = -.12; g.add(h); }
  return g;
}

function makeG4(opt) {
  opt = opt || {}; const TARGET = opt.easy ? 12 : 15, TIME = opt.easy ? 60 : 48;
  const { scene, cam } = miniBase({ bg: [[0, '#0a1330'], [.6, '#243a78'], [1, '#6a7fb8']], fog: [0x1a2a58, .008], light: { hi: 1.1, sky: 0xdfe8ff, ground: 0x6a7090, sun: 0xfff0d8, sunI: .55, sx: 6, sy: 30, sz: 20 } });
  const world = new THREE.Group(); scene.add(world);
  /* --- place festive : pavés enneigés, maisons de canal, grand sapin, étals, fanions vert et blanc --- */
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#6c6f82'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const o = (r % 2) * 8; x.fillStyle = (r + c) % 3 ? '#7b7e92' : '#686b7e'; x.fillRect(c * 16 + o - 8 + 1, r * 16 + 1, 14, 14); } x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, TAU); x.fill(); } }, { repeat: true }) })); gnd.material.map.repeat.set(30, 14); gnd.rotation.x = -PI / 2; gnd.position.set(0, 0, -8); world.add(gnd);
  const B = new Batch(), N = new Batch(), LT = new Lights(), R = rng(31);
  const brick = [0xa8442f, 0xc9794a, 0x8a3a30, 0xd9b27a, 0x6a7fb0, 0xb05a5a, 0xe0c890];
  for (let i = -8; i <= 8; i++) {
    const x = i * 4.7 + ((i * 7) % 3) * .2, w = 4.2 + (R() * .5), h = 9.5 + R() * 4.5, c = brick[(i + 8) % brick.length], z = -15 - (i % 2) * .6;
    B.box(w, h, 3.2, x, h / 2, z, c); B.box(w + .3, .4, 3.4, x, h + .1, z, 0xf4ede0);
    const k = (i + 8) % 3; if (k === 0) { B.box(w * .7, 1.2, 3.1, x, h + .8, z, c); B.box(w * .4, 1.2, 3.0, x, h + 2.0, z, c); B.box(w * .15, .8, 2.9, x, h + 3.0, z, c); } else if (k === 1) { B.cone(w * .72, 2.6, x, h + 1.3, z, 0x4a3a48, true); } else { B.box(w * .8, 1.6, 3.1, x, h + 1.0, z, c); B.box(w * .5, 1.0, 3.0, x, h + 2.2, z, c); B.sph(w * .25, x, h + 3.0, z, c, .8); }
    for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const wx = x + (q - .5) * w * .45, wy = 2.6 + r * 2.4; if (wy > h - 1) continue; B.box(1.0, 1.5, .3, wx, wy, z + 1.62, 0xf4ede0); N.box(.76, 1.25, .1, wx, wy, z + 1.8, R() < .8 ? 0xffe39a : 0x8aa0d0); }
    B.box(1.1, 2.2, .3, x, 1.1, z + 1.62, 0x3a2418);
  }
  /* sapin géant au centre, loin derrière : sombre, pour que les accessoires vert vif ressortent */
  treeB(B, LT, 5.2, 0, -9.5, 15, { decor: true, n: 46, bulbs: 140 });
  for (const [x, z, s, c] of [[2.8, -7.6, 1.6, 0xd9232d], [7.6, -7.8, 1.3, 0xf0deb0], [5.0, -6.6, 1.0, 0x27407f], [8.4, -6.6, 1.1, 0xd9232d], [1.4, -6.4, 1.2, 0xffffff]]) { B.box(s, s * .85, s, x, s * .42, z, c, .4); B.box(s * 1.02, s * .2, s * 1.02, x, s * .42, z, 0xffd76a, .4); B.sph(s * .2, x, s * .9, z, 0xffd76a, .7); }
  /* étals de marché de Noël */
  for (const [x, z, c] of [[-11, -9, 0xd9232d], [11.2, -9.2, 0x0a9a45], [-17, -8, 0x0a9a45], [17.4, -8.4, 0xd9232d]]) {
    B.box(3.2, 2.0, 2.0, x, 1.0, z, 0x7a4a24); B.box(3.5, .2, 2.4, x, 2.1, z, 0xf4ede0); for (const s of [-1, 1]) { B.cyl(.1, 3.2, x + s * 1.5, 1.6, z + .9, 0x6a3c1a, true); } B.box(3.6, .18, 2.8, x, 3.2, z + .2, c, 0, .3); B.box(3.6, .18, 1.4, x, 3.4, z - .7, 0xffffff, 0, .3);
    for (let i = 0; i < 4; i++) B.sph(.22, x - 1.0 + i * .66, 2.4, z + .6, [0xd9232d, 0xffd76a, 0xffffff, 0x0a9a45][i]); N.box(2.4, .1, .1, x, 3.0, z + 1.2, 0xffe39a);
  }
  /* lampadaires + guirlandes de fanions vert et blanc entre eux */
  const lampsX = [-8, 8, -22, 22]; for (const x of lampsX) { B.cyl(.14, 6.4, x, 3.2, -5, 0x2a2a34, true); B.box(.7, .15, .7, x, 6.5, -5, 0x2a2a34); N.sph(.42, x, 6.9, -5, 0xffe39a); LT.add(x, 6.9, -5, 0xffe9a0); }
  function bunting(x0, x1, y, z, sag) { const n = 14; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), yy = y - Math.sin(t * PI) * sag; B.put('cone6', x, yy - .3, z, .42, .62, .1, i % 2 ? 0xffffff : ASSE_GREEN, 0, 0, PI); } B.box(Math.abs(x1 - x0), .06, .06, (x0 + x1) / 2, y - .05, z, 0x2a2a34); }
  bunting(-8, 8, 6.2, -4.6, .9); bunting(-22, -8, 6.2, -4.6, .9); bunting(8, 22, 6.2, -4.6, .9);
  LT.line({ x: -14, y: 14.2, z: -13.4 }, { x: 5.2, y: 14.6, z: -9.5 }, 26, 1.4, XMAS); LT.line({ x: 24, y: 14.2, z: -13.4 }, { x: 5.2, y: 14.6, z: -9.5 }, 26, 1.4, XMAS);
  world.add(B.build()); world.add(N.build(new THREE.MeshBasicMaterial({ vertexColors: true }))); world.add(LT.build(.6, { maxPx: 22 }));
  const ban = signMesh('ALLEZ LES VERTS !', 6.4, 1.2, { bg: '#0a9a45', fg: '#ffffff', stroke: '#06502a', border: '#ffffff', fs: 54, w: 640, h: 120 }); ban.position.set(-3.5, 9.4, -12.8); world.add(ban);
  /* voile sombre dégradé derrière le jeu : les accessoires vert vif ressortent sur le décor */
  const dim = new THREE.Mesh(new THREE.PlaneGeometry(140, 40), new THREE.MeshBasicMaterial({ map: canvasTex(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(8,16,44,0)'); g.addColorStop(.25, 'rgba(8,16,44,.2)'); g.addColorStop(1, 'rgba(8,16,44,.5)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })); dim.position.set(0, 20, -3); dim.renderOrder = 2; world.add(dim);
  /* neige au sol : bosses blanches devant les maisons */
  const sn = new Batch(); for (let i = -10; i <= 10; i++) sn.sph(2.2 + R(), i * 3.6, -.2, -12.5 + R() * 1.5, 0xf4f8ff, .22); world.add(sn.build());
  const snowF = makeSnow(160, { x: 18, y: 24, z: 8 }, .26); scene.add(snowF);
  /* --- héros, panier, copine --- */
  const sera = makeSera(); sera.root.position.set(0, 0, 0); scene.add(sera.root); sera.pose = 'up'; sera.setExpr('happy');
  const panier = new THREE.Group(); scene.add(panier); const wick = tm(0xb8803c);
  mesh(panier, CYL(1.0, .72, .62, 16), wick, 0, 0, 0); mesh(panier, new THREE.TorusGeometry(1.0, .09, 6, 20), tm(0x8a5a24), 0, .31, 0).rotation.x = PI / 2; for (let i = 0; i < 3; i++) mesh(panier, new THREE.TorusGeometry(.9 - i * .04, .035, 5, 20), tm(0x8a5a24), 0, -.18 + i * .18, 0).rotation.x = PI / 2;
  mesh(panier, new THREE.CylinderGeometry(.96, .96, .04, 16), toonT(asseTex('stripe')), 0, .28, 0);
  const PAN_Y = 3.1;
  const girl = makeGirl(); scene.add(girl.root); girl.pose = 'swing'; girl.side = 1;
  let fit = { dist: 20, hh: 9 }, hwAt = 4.2, fieldHalf = 3.4;
  function resize() { cam.aspect = G.W / G.H; fit = fitFront(cam, 3.7, 15.2, 52); cam.position.set(0, fit.hh - 1.4, fit.dist); cam.lookAt(0, fit.hh - 1.4, 0); hwAt = Math.tan(cam.fov * PI / 360) * cam.aspect * fit.dist; fieldHalf = Math.min(hwAt - .9, 7.5); girl.root.position.x = girl.side * Math.min(hwAt - .9, 8.5); }
  /* --- état --- */
  const S = { running: false, won: false, over: false, t: 0, timeLeft: TIME, count: 0, tx: 0, bx: 0, spawn: .9, gcd: 7.5, items: [], fx: [], shake: 0, miss: 0, steals: 0, held: null, catches: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  const topY = () => fit.hh * 2 - 1.4 + 1.2;
  function spawn(kind, x, y, vx, vy) { const g = asseMesh(kind); g.userData = { kind, bad: ASSE_BAD.includes(kind), x, y, vx: vx || 0, vy: vy === undefined ? rnd(5.2, 7.2) + S.t * .03 : vy, rot: rnd(-2, 2), prev: y, state: 0, ground: 0 }; g.position.set(x, y, .3); g.scale.setScalar(1.05); scene.add(g); S.items.push(g); return g; }
  function poof(x, y) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, depthWrite: false, opacity: .8 })); sp.scale.set(.6, .6, 1); sp.position.set(x, y, .5); scene.add(sp); S.fx.push({ sp, t: 0 }); }
  function onCatch(g) {
    const u = g.userData, p = worldToScreen(g.position, cam);
    if (u.bad) { S.count = Math.max(0, S.count - 1); sera.setExpr('bad', .9); Aud.sfx('bad'); flashRed(); floatText('−1', p.x, p.y, true); S.shake = .4; }
    else { S.count++; S.catches++; sera.setExpr(S.count % 3 ? 'big' : 'happy', .6); Aud.sfx('good'); floatText('+1', p.x, p.y); panier.userData.pop = .25; if (S.catches % 6 === 0) Say.say('me', pick(['Allez les Verts ! 💚', 'On est les meilleurs ! 🤩', 'Encore une ! 🧣']), sera.root, 1500, 3.4); if (S.count >= TARGET) win(); }
    scene.remove(g); S.items.splice(S.items.indexOf(g), 1);
  }
  function win() { if (S.won) return; S.won = true; S.running = false; sera.pose = 'cheer'; sera.setExpr('big', 9); girl.pose = 'cheer'; girl.setExpr('happy', 9); Aud.sfx('win'); for (const g of S.items) scene.remove(g); S.items = []; if (S.held) { scene.remove(S.held.m); S.held = null; } Say.say('girl', 'Mmh… allez, bravo les Verts ! 💚', girl.root, 2500, 2.9); resolve('win'); }
  function lose() { if (S.over) return; S.over = true; S.running = false; sera.setExpr('open', 9); Aud.sfx('lose'); resolve('lose'); }
  /* la copine : chipe un accessoire, lance dans le mauvais sens, lance des pièges, se moque */
  function girlAct() {
    const gx = girl.root.position.x, r = Math.random(); girl.throwT = .5; Aud.sfx('whoosh');
    if (r < .3 && S.count >= 2 && !S.held) { /* vol d'un accessoire du panier */
      S.count--; S.steals++; const kind = pick(ASSE_GOOD), m = asseMesh(kind); m.scale.setScalar(.95); m.position.set(S.bx, PAN_Y, .4); scene.add(m); S.held = { m, t: 0, kind, from: new THREE.Vector3(S.bx, PAN_Y, .4), phase: 0 };
      Say.say('girl', pick(['Je te pique un accessoire ! 😜', 'Hop, c\'est à moi ça ! 🧣', 'Merci pour le cadeau ! 😈']), girl.root, 1800, 2.9); const p = worldToScreen(new THREE.Vector3(S.bx, PAN_Y + .5, .4), cam); floatText('−1', p.x, p.y, true); Aud.sfx('bad'); sera.setExpr('open', 1);
    } else if (r < .55) { /* boule de neige qui éclabousse l'écran */
      Say.say('girl', 'Attention… boule de neige ! ❄️', girl.root, 1200, 2.9); setTimeout(() => { if (S.running) splat(4); }, 900);
    } else if (r < .8) { /* pièges lancés vers le panier */
      Say.say('girl', pick(['Un petit cadeau pour toi ! 😈', 'Tiens, attrape ça ! 🪨', 'Miam, des glaçons ! 🧊']), girl.root, 1700, 2.9); for (let i = 0; i < 3; i++) setTimeout(() => { if (S.running) spawn(pick(ASSE_BAD), gx, 3.4 + i * .5, (S.bx - gx) * rnd(.15, .35) + rnd(-.8, .8), rnd(1.2, 2.5)); }, 250 + i * 330);
    } else { /* elle lance un accessoire dans le mauvais sens, exprès */
      Say.say('girl', pick(['Oups, je lance mal exprès ! 🙈', 'Ça, c\'est pour les voisins ! 😂']), girl.root, 1700, 2.9); setTimeout(() => { if (S.running) spawn(pick(ASSE_GOOD), gx, 4.2, (gx > 0 ? 1 : -1) * rnd(3.5, 5), 2.5); }, 400);
    }
    girl.side = -girl.side;
  }
  const api = {
    obj: 'Glisse ton doigt : attrape les accessoires vert et blanc, évite les pièges !',
    mode: {
      scene, cam, resize,
      handler: { down(p) { setTx(p.x); }, move(p) { setTx(p.x); }, key() { } },
      update(dt) {
        S.t += dt;
        if (Keys.ArrowLeft || Keys.KeyA || Keys.KeyQ) S.tx -= 11 * dt; if (Keys.ArrowRight || Keys.KeyD) S.tx += 11 * dt; S.tx = clamp(S.tx, -fieldHalf, fieldHalf);
        const prevX = S.bx; S.bx = damp(S.bx, S.tx, 18, dt); const vx = (S.bx - prevX) / Math.max(dt, .001);
        sera.root.position.x = S.bx; sera.root.rotation.y = clamp(vx * .03, -.35, .35); sera.update(dt, 0); sera.root.rotation.z = clamp(-vx * .012, -.12, .12);
        const pop = panier.userData.pop || 0; panier.userData.pop = Math.max(0, pop - dt); panier.position.set(S.bx, 2.45 + Math.sin(S.t * 8) * .02 + pop * .5 + .25, .05); panier.scale.set(1 + pop * .6, 1 - pop * .5, 1 + pop * .6); panier.rotation.z = clamp(-vx * .02, -.2, .2);
        if (S.running) {
          S.timeLeft -= dt; if (S.timeLeft <= 0) { S.timeLeft = 0; lose(); }
          S.spawn -= dt; if (S.spawn <= 0) { S.spawn = rnd(.5, .85) * (1 - Math.min(.25, S.t / 200)); const bad = Math.random() < (.28 + Math.min(.12, S.t / 250)); spawn(pick(bad ? ASSE_BAD : ASSE_GOOD), rnd(-fieldHalf, fieldHalf), topY()); }
          S.gcd -= dt; if (S.gcd <= 0) { S.gcd = rnd(6.5, 9); girlAct(); }
          miniHud({ time: Math.ceil(S.timeLeft), a: '🧣 ' + S.count + '/' + TARGET, bar: S.count / TARGET });
        }
        /* accessoire chipé : il file chez la copine, puis elle le brandit et… le relance */
        if (S.held) {
          const hd = S.held, gp = girl.root.position; hd.t += dt;
          if (hd.phase === 0) { const k = clamp(hd.t / .6, 0, 1); hd.m.position.set(lerp(hd.from.x, gp.x, k), lerp(hd.from.y, 3.6, k) + Math.sin(k * PI) * 1.8, .5); hd.m.rotation.z += dt * 9; if (k >= 1) { hd.phase = 1; hd.t = 0; girl.pose = 'cheer'; girl.setExpr('big', 2.2); } }
          else if (hd.phase === 1) { hd.m.position.set(gp.x, 4.7 + Math.sin(S.t * 8) * .12, .5); hd.m.rotation.z = Math.sin(S.t * 6) * .3; if (hd.t > 2.4) { scene.remove(hd.m); S.held = null; girl.pose = 'swing'; Say.say('girl', pick(['Bon, je te la rends… peut-être ! 😇', 'Attrape ! Enfin… essaie ! 🤭']), girl.root, 1700, 2.9); if (S.running) spawn(hd.kind, gp.x, 4.2, (S.bx - gp.x) * rnd(.18, .3), 1.8); } }
        }
        const gx = girl.side * Math.min(hwAt - .9, 8.5); girl.root.position.x = damp(girl.root.position.x, gx, 4, dt); girl.root.position.z = 1.2; girl.root.rotation.y = girl.side > 0 ? -.45 : .45; girl.update(dt, 0);
        for (let i = S.items.length - 1; i >= 0; i--) {
          const g = S.items[i], u = g.userData;
          if (u.state === 1) { /* au sol : écrasé, petit rebond rigolo, puis disparaît en fumée */
            u.ground += dt; const k = u.ground; g.scale.set(1.05 + Math.max(0, .5 - k) * .8, Math.max(.28, 1.05 - k * 3), 1.05); g.position.y = u.y + Math.max(0, Math.sin(k * 10)) * .35 * Math.max(0, 1 - k * 1.8); g.rotation.z += u.rot * dt * 2; if (k > .55) { poof(u.x, .5); scene.remove(g); S.items.splice(i, 1); } continue;
          }
          u.prev = u.y; u.y -= u.vy * dt; u.x += u.vx * dt; u.vy += (u.vy < 9 ? 3 : 0) * dt; if (u.x < -hwAt + .3 || u.x > hwAt - .3) u.vx *= -.7;
          g.position.set(u.x, u.y, .3); g.rotation.z += u.rot * dt; g.rotation.y = Math.sin(S.t * 2 + i) * .3;
          if (S.running && u.prev >= PAN_Y && u.y < PAN_Y && Math.abs(u.x - S.bx) < 1.05) { onCatch(g); continue; }
          if (u.y < .45) {
            if (u.bad || !S.running) { scene.remove(g); S.items.splice(i, 1); continue; }
            u.state = 1; u.y = .45; u.ground = 0; S.miss++; Aud.sfx('splat'); const p = worldToScreen(g.position, cam); floatText(pick(['Raté !', 'Oups !', 'Aïe !', 'Pff…']), p.x, p.y - 20, true); sera.setExpr('open', .8); sera.root.rotation.z = .16;
            if (S.miss % 3 === 0) Say.say('girl', pick(['Hihi, tu as les mains en beurre ! 🧈', 'Allez les Verts… mais pas toi ! 😝', 'Même un lutin ferait mieux ! 🧝']), girl.root, 1900, 2.9);
          }
        }
        for (let i = S.fx.length - 1; i >= 0; i--) { const f = S.fx[i]; f.t += dt; f.sp.scale.setScalar(.6 + f.t * 3); f.sp.material.opacity = Math.max(0, .8 - f.t * 2); if (f.t > .4) { scene.remove(f.sp); S.fx.splice(i, 1); } }
        updateSnow(snowF, dt, new THREE.Vector3(0, fit.hh - 1.4, 0), S.t);
        if (S.shake > 0) { S.shake -= dt; cam.position.x = Math.sin(S.t * 60) * .12 * S.shake; } else cam.position.x = 0;
        sera.root.position.y = 0;
      }
    },
    begin() { S.running = true; Say.say('girl', 'Prêt à attraper tes accessoires ? 😏', girl.root, 2200, 2.9); setTimeout(() => { if (S.running) Say.say('me', 'Allez les Verts ! 💚', sera.root, 1800, 3.4); }, 2400); },
    done, dispose() { Say.clear(); resetMiniHud(); }
  };
  function setTx(px) { S.tx = clamp((px / G.W * 2 - 1) * hwAt, -fieldHalf, fieldHalf); }
  resize(); S.bx = S.tx = 0; girl.root.position.x = girl.side * Math.min(hwAt - .9, 8.5);
  api.win = win; api.lose = lose; api.S = S; api.sera = sera; api.girl = girl; api.TARGET = TARGET; api.spawn = spawn; api.cam = cam;
  return api;
}
