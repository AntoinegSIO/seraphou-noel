'use strict';
/* =====================================================================
   Épreuve 4 : Christmas Race — 3 circuits
   ===================================================================== */
const CIRCUITS = [
  { name: 'Village de Noël', len: 480, v: 21, bg: [[0, '#0b1d4a'], [.55, '#3a4f9a'], [1, '#c9a3d8']], fog: 0x7a86c0, fd: .0075, ground: 0xe6edff, hemi: [0xbfd0ff, 0x7a6a8a] },
  { name: 'Forêt enchantée', len: 520, v: 23.5, bg: [[0, '#07142e'], [.5, '#1b4a5a'], [1, '#5a7a9a']], fog: 0x2a4a64, fd: .011, ground: 0xcfe3f0, hemi: [0x9fe0ff, 0x4a5a7a] },
  { name: 'Circuit du Père Noël', len: 560, v: 26, bg: [[0, '#10204e'], [.45, '#2a8a86'], [1, '#e08ab0']], fog: 0xa86aa0, fd: .008, ground: 0xfff0f6, hemi: [0xffd6ee, 0x7a5a7a] }
];
function buildKart(color, accent) {
  const g = new THREE.Group(), b = new Batch();
  b.box(1.9, .6, 3.0, 0, .55, 0, color); b.box(1.5, .5, 1.1, 0, .6, -1.9, color); b.box(1.9, .12, .5, 0, .95, 1.5, accent); b.box(.12, .9, .12, -.8, .7, 1.45, 0x333333); b.box(.12, .9, .12, .8, .7, 1.45, 0x333333);
  b.box(.8, .12, 1.0, 0, .9, -.6, 0x222222); b.box(1.95, .14, 1.2, 0, .85, 1.0, accent);
  for (const sx of [-1, 1]) for (const sz of [-1.1, 1.2]) { b.put('cyl', sx * 1.0, .45, sz, .48, .4, .48, 0x1c1c22, 0, 0, PI / 2); b.put('cyl', sx * 1.18, .45, sz, .24, .08, .24, 0xd8d8e0, 0, 0, PI / 2); }
  b.sph(.17, -.55, .7, -2.35, 0xffe9a0); b.sph(.17, .55, .7, -2.35, 0xffe9a0);
  const m = b.build(); g.add(m);
  const hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .7 })); hl.scale.set(2.6, 2, 1); hl.position.set(0, .7, -2.6); g.add(hl);
  // mini sapin à l'arrière
  const tb = new Batch(), tl = new Lights(); treeB(tb, tl, 0, 0, 0, 1.2, { decor: true, n: 5, bulbs: 10 }); const tr = tb.build(); tr.position.set(0, .95, -1.55); g.add(tr); const tp = tl.build(.3, { maxPx: 10 }); tp.position.set(0, .95, -1.55); g.add(tp);
  return g;
}
function racePickup(kind) {
  const g = new THREE.Group();
  if (kind === 'star') { const s = goodAccessory(0); s.scale.setScalar(.95); g.add(s); }
  else if (kind === 'shield') { mesh(g, new THREE.SphereGeometry(.65, 14, 10), new THREE.MeshLambertMaterial({ color: 0x66d9ff, transparent: true, opacity: .55, emissive: 0x2a8aff })); mesh(g, new THREE.OctahedronGeometry(.28), tm(0xffffff)); }
  else { const sh = new THREE.Shape(); sh.moveTo(0, -.4); sh.bezierCurveTo(-.6, .1, -.4, .6, 0, .3); sh.bezierCurveTo(.4, .6, .6, .1, 0, -.4); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }), tm(0xff3a5a)); m.position.z = -.1; g.add(m); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8aa0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .6 })); h.scale.set(1.8, 1.8, 1); g.add(h); }
  return g;
}
function raceObstacle(kind, R) {
  const g = new THREE.Group(); let w = 1.8, d = 1.8;
  if (kind === 'log') { const l = mesh(g, CYL(.55, .55, 4.6, 10), tm(0x6a4222), 0, .55, 0); l.rotation.z = PI / 2; for (const s of [-1, 1]) mesh(g, CYL(.5, .5, .05, 10), tm(0xd9b070), s * 2.32, .55, 0).rotation.z = PI / 2; mesh(g, BOX(4.2, .2, .7), tm(0xf4f8ff), 0, 1.05, 0); w = 4.6; d = 1.2; }
  else if (kind === 'bauble') { mesh(g, SPH(.95, 14, 10), tm(R() < .5 ? 0xd9232d : 0x2f6fd0), 0, 1.0, 0); mesh(g, CYL(.3, .3, .3, 10), tm(0xffd76a), 0, 2.0, 0); mesh(g, new THREE.TorusGeometry(.15, .04, 5, 10), tm(0xffd76a), 0, 2.25, 0); mesh(g, new THREE.TorusGeometry(.95, .06, 5, 18), tm(0xffd76a), 0, 1.0, 0); w = 1.9; d = 1.9; }
  else if (kind === 'gift') { const gi = makeGift(Math.floor(R() * 4), 1.7, 1.5, 1.7, 1.3); g.add(gi); w = 1.8; d = 1.8; }
  else if (kind === 'ice') { mesh(g, BOX(1.9, 1.3, 1.9), new THREE.MeshLambertMaterial({ color: 0xaee6ff, transparent: true, opacity: .78, emissive: 0x2a6a9a }), 0, .65, 0); mesh(g, BOX(1.0, .5, 1.0), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .5 }), .2, .8, .2); w = 2.0; d = 2.0; }
  else { const b = new Batch(); snowmanB(b, 0, 0, .5, PI); g.add(b.build()); w = 1.4; d = 1.4; }
  g.userData = { w, d }; return g;
}
function makeG4(opt) {
  opt = opt || {}; const SEG = 50, RW = 11;
  const { scene, cam } = miniBase({ bg: CIRCUITS[0].bg, fog: [CIRCUITS[0].fog, CIRCUITS[0].fd], light: { hi: 1.1, sky: 0xbfd0ff, ground: 0x7a6a8a, sun: 0xfff0d8, sunI: .6 } });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: 0xe6edff })); ground.rotation.x = -PI / 2; ground.position.y = -.05; scene.add(ground);
  const roadTex = canvasTex(64, 128, (x, w, h) => { x.fillStyle = '#6f7a96'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 40; i++)x.fillRect(Math.random() * w, Math.random() * h, 6, 3); x.fillStyle = '#fff'; x.fillRect(2, 0, 3, h); x.fillRect(w - 5, 0, 3, h); x.fillStyle = '#ffe27a'; x.fillRect(w / 2 - 2, 8, 4, 40); x.fillRect(w / 2 - 2, 72, 4, 40); }, { repeat: true });
  roadTex.repeat.set(1, SEG / 16); const roadMat = new THREE.MeshLambertMaterial({ map: roadTex });
  const segs = new Map(); let ci = 0; const obs = [], pick_ = [];
  const sera = makeSera(); sera.pose = 'sit'; const kart = buildKart(0xd9232d, 0xffd76a); const car = new THREE.Group(); car.add(kart); sera.root.scale.setScalar(.95); sera.root.position.set(0, .12, .35); sera.root.rotation.y = PI; car.add(sera.root); scene.add(car);
  const girl = makeGirl(); girl.pose = 'sit'; const gkart = buildKart(0x2f9a52, 0xf5f5ff); const rival = new THREE.Group(); rival.add(gkart); girl.root.scale.setScalar(.95); girl.root.position.set(0, .12, .35); girl.root.rotation.y = PI; rival.add(girl.root); scene.add(rival);
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), new THREE.MeshLambertMaterial({ color: 0x66d9ff, transparent: true, opacity: .28, emissive: 0x2a8aff })); shield.visible = false; scene.add(shield);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x7a8aaa })); ball.visible = false; scene.add(ball);
  const mark = new THREE.Mesh(new THREE.RingGeometry(.9, 1.3, 20), new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); mark.rotation.x = -PI / 2; mark.visible = false; scene.add(mark);
  const snowF = makeSnow(320, { x: 22, y: 16, z: 22 }, .24); scene.add(snowF);
  const S = { running: false, won: false, over: false, t: 0, lives: 3, stars: 0, x: 0, tx: 0, z: 0, v: 0, inv: 0, shieldT: 0, spin: 0, slow: 0, state: 'idle', stateT: 0, fails: 0, shake: 0, gx: 0, gtx: 0, gcd: 3, bcd: 7, ballT: -1, ballFrom: null, ballTo: null, rz: -26, nextSeg: 0, roll: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  function resize() { cam.aspect = G.W / G.H; cam.fov = G.W < G.H ? 64 : 54; cam.updateProjectionMatrix(); }
  /* ---------- tronçons ---------- */
  function genSeg(c, idx) {
    const g = new THREE.Group(), R = rng(c * 1331 + idx * 17 + 3), b = new Batch(), L = new Lights(), th = CIRCUITS[c], last = Math.ceil(th.len / SEG);
    g.position.z = -idx * SEG;
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(RW, SEG), roadMat); rd.rotation.x = -PI / 2; rd.position.set(0, .02, -SEG / 2); g.add(rd);
    for (const s of [-1, 1]) { b.box(2.4, .8, SEG, s * (RW / 2 + 1.1), .35, -SEG / 2, 0xf6f9ff); b.box(.4, .5, SEG, s * (RW / 2 - .1), .25, -SEG / 2, c === 2 ? 0xd9232d : 0xdfe6f5); }
    const cols = [0xe8402a, 0x2f8bd0, 0xf5c400, 0x58c870, 0xf06bb0, 0xff8a1a, 0x8a5ad8];
    if (c === 0) { // village
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const z = -5 - i * 12.5 - R() * 2, w = 5 + R() * 2.5, h = 5 + R() * 4.5, x = s * (11 + w / 2 + R() * 1.5), col = pick_c(cols, R);
        b.box(w, h, 6, x, h / 2, z, col); b.put('pyr', x, h + 1.4, z, w * .75, 2.8, 4.4, 0x8a3a3a, PI / 4); b.box(w * 1.05, .4, 6.3, x, h, z, 0xf4ede0);
        const fx = x - s * (w / 2 + .05); for (let r = 0; r < Math.floor(h / 2.4); r++) for (let k = -1; k <= 1; k += 2) b.box(.1, 1.2, 1.0, fx, 1.7 + r * 2.3, z + k * 1.4, 0xffe49a);
        b.box(.12, 2.0, 1.1, fx, 1.0, z, 0x6a2a2a); b.sph(.35, fx - s * .12, 2.2, z, 0x2f8f4e);
        L.line({ x: fx - s * .2, y: h - .2, z: z - 2.6 }, { x: fx - s * .2, y: h - .2, z: z + 2.6 }, 9, .3, XMAS);
        if (R() < .5) snowmanB(b, s * (9.2 + R() * 1.5), z + 3.4, .55, s > 0 ? -PI / 2 : PI / 2);
      }
      for (let i = 0; i < 3; i++) { const z = -4 - i * 16.5; for (const s of [-1, 1]) { b.cyl(.1, 4.6, s * 6.9, 2.3, z, 0x2a2a30, true); b.sph(.34, s * 6.9, 4.7, z, 0xffe9a0); L.add(s * 6.9, 4.7, z, 0xffe9a0); } L.line({ x: -6.9, y: 4.8, z }, { x: 6.9, y: 4.8, z }, 22, 1.0, XMAS); }
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; treeB(b, L, s * (8.3 + R() * 1.2), 0, -8 - i * 12, 3.6 + R(), { decor: true, n: 10, bulbs: 22 }); }
    } else if (c === 1) { // forêt
      for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (8.2 + R() * 14), z = -R() * SEG, h = 5 + R() * 7; treeB(b, L, x, 0, z, h, { decor: false }); if (R() < .45) for (let k = 0; k < 5; k++) L.add(x + rnd(-2, 2), 1 + R() * h * .8, z + rnd(-2, 2), [0x7ad8ff, 0xb68aff, 0x7affc0, 0xffe27a][k % 4]); }
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (7.2 + R() * 3), z = -R() * SEG, r = .3 + R() * .5; b.cyl(.14 * r * 3, r * 1.1, x, r * .55, z, 0xf4eee0, true); b.sph(r, x, r * 1.15, z, [0xd9232d, 0x8a5ad8, 0x2f9ad0][i % 3], .6); b.sph(r * .13, x + r * .3, r * 1.45, z + r * .2, 0xffffff); L.add(x, r * 1.1, z, [0xff6a6a, 0xb68aff, 0x6ac8ff][i % 3]); L.add(x, r * 1.1, z, [0xff6a6a, 0xb68aff, 0x6ac8ff][i % 3]); }
      for (let i = 0; i < 40; i++) L.add(rnd(-9, 9), rnd(1.2, 4), -R() * SEG, [0xfff3a0, 0x9affd8, 0xb8a0ff][i % 3]);
      for (let i = 0; i < 3; i++) { const z = -6 - i * 16; for (const s of [-1, 1]) { b.cyl(.1, 3.8, s * 6.7, 1.9, z, 0x4a3a28, true); b.cyl(.28, .5, s * 6.7, 3.9, z, 0x2a2a30, false); b.sph(.3, s * 6.7, 3.7, z, 0xffe9a0); L.add(s * 6.7, 3.7, z, 0xffe9a0); L.add(s * 6.7, 3.7, z, 0xffe9a0); } }
      for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; b.put('sph6', s * (9 + R() * 4), .5, -R() * SEG, 1.2 + R(), .8, 1.1 + R() * .5, 0xe8eef8); }
    } else { // circuit du Père Noël
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -2 - i * 5.5; b.cyl(.14, 3.0, s * 6.4, 1.5, z, i % 2 ? 0xd9232d : 0xffffff, true); b.cyl(.15, .6, s * 6.4, 1.2, z, i % 2 ? 0xffffff : 0xd9232d, true); b.sph(.18, s * 6.4, 3.1, z, 0xffd76a); L.add(s * 6.4, 3.1, z, 0xffd76a); }
      for (let i = 0; i < 2; i++) { const z = -9 - i * 25; for (let k = 0; k <= 26; k++) { const t = k / 26; L.add(-6.5 + 13 * t, .2 + 5.6 * Math.sin(t * PI), z, XMAS[k % 6]); } for (const s of [-1, 1]) b.cyl(.2, 5.6, s * 6.5, 2.8, z, 0xd9232d, true); }
      for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, x = s * (9.5 + R() * 6), z = -4 - i * 7 - R() * 3, w = 2 + R() * 2.2; b.box(w, w, w, x, w / 2, z, cols[Math.floor(R() * 7)], R() * 2); b.box(w * 1.04, w * .2, w * 1.04, x, w / 2, z, 0xffffff, 0); b.box(w * .5, w * .5, w * .5, x + .4, w + w * .25, z, cols[Math.floor(R() * 7)], .5); if (R() < .6) treeB(b, L, x + s * 4, 0, z + 2, 5 + R() * 3, { decor: true, n: 14, bulbs: 30 }); }
      for (let i = 0; i < 3; i++) { const s = i % 2 ? 1 : -1; snowmanB(b, s * (8 + R() * 2), -10 - i * 14, .9, s > 0 ? -PI / 2 : PI / 2); }
    }
    // arrivée
    if (idx === last - 1 || idx === last) { const fz = -(th.len - (last - 1) * SEG); if (idx === last - 1) { for (let k = 0; k < 11; k++) for (let j = 0; j < 2; j++) b.box(1, .04, 1, -5 + k, .07, fz - j, (k + j) % 2 ? 0xffffff : 0x111111); for (const s of [-1, 1]) b.cyl(.35, 7.2, s * 6.6, 3.6, fz, 0xd9232d, true); b.box(14.4, .9, .9, 0, 7.0, fz, 0xd9232d); for (let k = 0; k < 14; k++) b.box(1, .5, .95, -6.5 + k, 7.0, fz, k % 2 ? 0xffffff : 0x111111); const ba = signMesh('ARRIVÉE', 11, 2.0, { w: 512, h: 93, fs: 62, fg: '#fff3d6', stroke: '#7a0c14', bg: 'rgba(160,20,30,.95)', border: '#ffd76a', r: 24 }); ba.position.set(0, 5.4, fz + .1); g.add(ba); for (let k = 0; k < 30; k++) L.add(rnd(-6, 6), rnd(5, 8), fz, XMAS[k % 6]); } }
    g.add(b.build()); g.add(L.build(.55, { maxPx: 18 }));
    // obstacles et bonus
    const grace = idx === 0 ? 3 : 0, difficulty = [1, 1.25, 1.5][c] * (opt.easy || S.fails >= 2 ? .75 : 1), n = Math.round(4.2 * difficulty);
    for (let k = 0; k < n; k++) {
      const z = -(14 + k * (SEG - 18) / n + R() * 5) - grace * 10; if (-(idx * SEG + z * -1) < 0) { }
      const zw = -idx * SEG + z + 0; if (-zw > th.len - 8) continue;
      const kind = c === 1 ? pick_c(['log', 'log', 'bauble', 'ice', 'snow'], R) : c === 2 ? pick_c(['gift', 'ice', 'bauble', 'log', 'gift'], R) : pick_c(['log', 'bauble', 'gift', 'snow', 'ice'], R);
      const o = raceObstacle(kind, R), x = kind === 'log' ? (R() < .5 ? -2.3 : 2.3) + (R() - .5) * 1.4 : (R() - .5) * 2 * (RW / 2 - 1.4); o.position.set(x, 0, zw); scene.add(o); obs.push({ m: o, x, z: zw, w: o.userData.w, d: o.userData.d, seg: idx, hit: false });
    }
    for (let k = 0; k < 2; k++) { const lane = (R() - .5) * 2 * (RW / 2 - 2), z0 = -idx * SEG - 8 - k * 22 - R() * 6; if (-z0 > th.len - 8) continue; for (let j = 0; j < 4; j++) { const p = racePickup('star'); p.position.set(lane, 1.1, z0 - j * 3.2); scene.add(p); pick_.push({ m: p, kind: 'star', x: lane, z: z0 - j * 3.2, seg: idx }); } }
    if (idx > 0 && R() < .55) { const kind = R() < .5 ? 'shield' : 'heart', x = (R() - .5) * 2 * (RW / 2 - 2), z = -idx * SEG - 20 - R() * 10; if (-z < th.len - 8) { const p = racePickup(kind); p.position.set(x, 1.1, z); scene.add(p); pick_.push({ m: p, kind, x, z, seg: idx }); } }
    scene.add(g); segs.set(idx, g);
  }
  function pick_c(a, R) { return a[Math.floor(R() * a.length)]; }
  function dropSeg(idx) { const g = segs.get(idx); if (!g) return; scene.remove(g); segs.delete(idx); for (let i = obs.length - 1; i >= 0; i--) if (obs[i].seg === idx) { scene.remove(obs[i].m); obs.splice(i, 1); } for (let i = pick_.length - 1; i >= 0; i--) if (pick_[i].seg === idx) { scene.remove(pick_[i].m); pick_.splice(i, 1); } }
  function clearAll() { for (const k of [...segs.keys()]) dropSeg(k); for (const o of obs) scene.remove(o.m); for (const p of pick_) scene.remove(p.m); obs.length = 0; pick_.length = 0; }
  function setTheme(c) { const th = CIRCUITS[c]; scene.background = gradientBg(th.bg); scene.fog.color.setHex(th.fog); scene.fog.density = th.fd; ground.material.color.setHex(th.ground); }
  function startCircuit(c) {
    ci = c; clearAll(); setTheme(c); S.z = 0; S.x = S.tx = 0; S.v = 0; S.lives = 3; S.inv = 0; S.state = 'run'; S.rz = -26; S.gcd = 3; S.bcd = 8; S.ballT = -1; ball.visible = mark.visible = false;
    for (let i = 0; i < 5; i++) genSeg(c, i); setObj('Circuit ' + (c + 1) + '/3 — ' + CIRCUITS[c].name);
    toast('Circuit ' + (c + 1) + ' : ' + CIRCUITS[c].name, 2200); setTimeout(() => { if (G.active === api.mode) setObj(''); }, 4500);
  }
  function hurt() {
    if (S.inv > 0 || S.state !== 'run') return; S.lives--; S.inv = 1.8; S.spin = .9; S.slow = 1; S.shake = .45; sera.setExpr('open', 1); flashRed(); Aud.sfx('hit');
    if (S.lives <= 0) { S.state = 'crash'; S.stateT = 0; S.v *= .3; Say.say('girl', pick(['Oups ! On recommence ? 😏', 'Haha, la sortie de route ! 🤣']), girl.root, 1800, 2.9); }
  }
  function endCircuit() {
    S.state = 'finish'; S.stateT = 0; Aud.sfx('win'); bigText('🏁'); if (ci < 2) { sera.setExpr('big', 2); Say.say('me', 'Circuit ' + (ci + 1) + ' terminé ! 🏁', sera.root, 1600, 2.6); } else { S.won = true; S.running = false; sera.pose = 'sit'; sera.setExpr('big', 9); sera.root.userData.cheer = 1; setTimeout(() => resolve('win'), 300); }
  }
  const api = {
    obj: '', mode: {
      scene, cam, resize,
      handler: { down(p) { }, move(p, dx) { if (S.running && S.state === 'run') S.tx = clamp(S.tx + dx * (RW * .95 / (Math.min(G.W, 520) * .62)), -RW / 2 + 1.0, RW / 2 - 1.0); }, key() { } },
      update(dt) {
        S.t += dt; const th = CIRCUITS[ci];
        if (S.running) {
          if (Keys.ArrowLeft || Keys.KeyA || Keys.KeyQ) S.tx -= 8 * dt; if (Keys.ArrowRight || Keys.KeyD) S.tx += 8 * dt; S.tx = clamp(S.tx, -RW / 2 + 1.0, RW / 2 - 1.0);
          if (S.state === 'run') {
            const target = th.v * (S.slow > 0 ? .62 : 1); S.slow = Math.max(0, S.slow - dt); S.v += (target - S.v) * Math.min(1, dt * 1.6); S.z -= S.v * dt; S.x = damp(S.x, S.tx, 12, dt);
            if (S.inv > 0) S.inv -= dt; if (S.shieldT > 0) { S.shieldT -= dt; S.inv = Math.max(S.inv, .1); }
            // collisions
            for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i]; if (o.hit) continue; if (Math.abs(S.z - o.z) < o.d / 2 + 1.25 && Math.abs(S.x - o.x) < o.w / 2 + .8) { if (S.inv > 0 || S.shieldT > 0) { if (S.shieldT > 0) { o.hit = true; o.fly = 1; Aud.sfx('pop'); } } else { o.hit = true; o.fly = 1; hurt(); } } }
            for (let i = pick_.length - 1; i >= 0; i--) { const p = pick_[i]; if (Math.abs(S.z - p.z) < 1.6 && Math.abs(S.x - p.x) < 1.5) { scene.remove(p.m); pick_.splice(i, 1); const sp = worldToScreen(new THREE.Vector3(p.x, 1.5, p.z), cam); if (p.kind === 'star') { S.stars++; Aud.sfx('star'); floatText('+1 ⭐', sp.x, sp.y); } else if (p.kind === 'heart') { if (S.lives < 3) S.lives++; Aud.sfx('win'); floatText('+❤️', sp.x, sp.y); } else { S.shieldT = 5; Aud.sfx('bell'); floatText('🛡 Bouclier !', sp.x, sp.y); } } }
            if (-S.z >= th.len) endCircuit();
            // la copine
            S.gcd -= dt; S.bcd -= dt; const gx = S.gx; S.rz = S.z - 24 - Math.sin(S.t * .7) * 4; if (-S.z > th.len - 90) { const k = clamp((-S.z - (th.len - 90)) / 60, 0, 1); S.rz = lerp(S.rz, S.z + 5.5, k); if (k > .6) S.gtx = S.x > 0 ? -3.6 : 3.6; }
            S.gtx = S.gtx || 0; if (Math.abs(S.gx - S.gtx) < .3) S.gtx = rnd(-4, 4); S.gx = damp(S.gx, S.gtx, 2.2, dt);
            if (S.gcd <= 0 && -S.z < th.len - 120) { S.gcd = rnd(6, 9); Say.say('girl', pick(['Surprise ! 🎁', 'Bonne chance avec ça ! 😈', 'Un petit cadeau ! 🎁']), girl.root, 1400, 2.9); const o = raceObstacle(Math.random() < .5 ? 'gift' : 'bauble', Math.random); o.position.set(S.gx, 0, S.rz + 4); scene.add(o); obs.push({ m: o, x: S.gx, z: S.rz + 4, w: o.userData.w, d: o.userData.d, seg: Math.floor(-(S.rz + 4) / SEG), hit: false }); girl.root.userData.lean = .5; }
            if (S.bcd <= 0 && S.t > 12 && -S.z < th.len - 100) { S.bcd = rnd(8, 11); S.ballT = 0; S.ballFrom = new THREE.Vector3(S.gx, 2, S.rz); S.ballTo = new THREE.Vector3(S.x, .4, S.z - S.v * 1.0 - 4); mark.visible = true; mark.position.set(S.ballTo.x, .1, S.ballTo.z); Say.say('girl', 'Boule de neige ! ❄️', girl.root, 1100, 2.9); }
            if (S.ballT >= 0) { S.ballT += dt; const k = clamp(S.ballT / 1.0, 0, 1); ball.visible = true; ball.position.set(lerp(S.ballFrom.x, S.ballTo.x, k), lerp(S.ballFrom.y, S.ballTo.y, k) + Math.sin(k * PI) * 3, lerp(S.ballFrom.z, S.ballTo.z, k)); mark.scale.setScalar(1 + (1 - k) * .6); if (k >= 1) { ball.visible = mark.visible = false; S.ballT = -1; if (Math.abs(S.x - S.ballTo.x) < 1.5 && Math.abs(S.z - S.ballTo.z) < 2.8) { splat(5); S.slow = 1.2; sera.setExpr('open', 1); Say.say('girl', 'En plein dedans ! 😂', girl.root, 1400, 2.9); } else Aud.sfx('pop'); } }
          } else if (S.state === 'crash') { S.stateT += dt; S.v = Math.max(0, S.v - 25 * dt); S.z -= S.v * dt; S.x = damp(S.x, S.tx, 6, dt); if (S.stateT > 1.5 && !S.fading) { S.fading = true; S.fails++; fadeOut(350).then(() => { toast('Oups ! On recommence ce circuit', 2000); startCircuit(ci); S.fading = false; return fadeIn(400); }); } }
          else if (S.state === 'finish') { S.stateT += dt; S.v = Math.max(0, S.v - (ci < 2 ? 9 : 14) * dt); S.z -= S.v * dt; S.x = damp(S.x, 0, 2, dt); if (S.stateT > (ci < 2 ? 1.8 : 2.4) && !S.fading) { S.fading = true; if (ci < 2) { fadeOut(350).then(() => { startCircuit(ci + 1); S.fading = false; return fadeIn(450); }); } } }
          miniHud({ a: '❤️'.repeat(S.lives) + '🖤'.repeat(3 - S.lives), b: '⭐ ' + S.stars, bar: clamp(-S.z / th.len, 0, 1) });
        } else if (S.won) { S.stateT += dt; S.v = Math.max(0, S.v - 14 * dt); S.z -= S.v * dt; S.x = damp(S.x, 0, 2, dt); }
        // segments
        const cur = Math.floor(-S.z / SEG); for (let i = cur; i <= Math.min(cur + 4, Math.ceil(th.len / SEG) + 1); i++) if (!segs.has(i)) genSeg(ci, i); for (const k of [...segs.keys()]) if (k < cur - 1) dropSeg(k);
        // objets
        for (const o of obs) { if (o.fly) { o.m.position.y += 9 * dt; o.m.rotation.z += 7 * dt; o.m.position.x += (o.x > S.x ? 1 : -1) * 4 * dt; if (o.m.position.y > 9) { o.fly = 0; o.m.visible = false; } } else if (!o.hit && o.m.userData.bob === undefined) { } }
        for (const p of pick_) { p.m.rotation.y = S.t * 2.5; p.m.position.y = 1.2 + Math.sin(S.t * 4 + p.z) * .18; }
        // voiture
        car.position.set(S.x, 0, S.z); const lat = (S.tx - S.x); car.rotation.y = clamp(-lat * .12, -.3, .3) + S.spin * (S.spin > 0 ? 6.28 : 0); car.rotation.z = clamp(-lat * .05, -.15, .15); if (S.spin > 0) S.spin -= dt;
        car.visible = !(S.inv > 0 && S.shieldT <= 0 && Math.floor(S.t * 14) % 2 === 0); sera.update(dt, 0); sera.pose = 'sit'; sera.root.rotation.y = PI;
        shield.visible = S.shieldT > 0 && (S.shieldT > 1 || Math.floor(S.t * 10) % 2 === 0); shield.position.set(S.x, 1.1, S.z); shield.scale.setScalar(1 + Math.sin(S.t * 8) * .04);
        rival.position.set(S.gx, 0, S.rz); rival.rotation.y = clamp((S.gtx - S.gx) * -.1, -.3, .3); girl.update(dt, 0); girl.pose = 'sit'; girl.root.rotation.y = PI; girl.root.position.y = .12 + (girl.root.userData.lean ? Math.sin(S.t * 20) * .02 : 0);
        // caméra
        const cz = S.z + 8.6, cx = S.x * .62; if (S.t < .05) cam.position.set(cx, 5.0, cz); cam.position.x = damp(cam.position.x, cx, 8, dt); cam.position.y = 5.0 + (S.v > 5 ? Math.sin(S.t * 24) * .015 : 0); cam.position.z = damp(cam.position.z, cz, 18, dt);
        if (S.shake > 0) { S.shake -= dt; cam.position.x += Math.sin(S.t * 70) * .2 * S.shake; }
        cam.lookAt(S.x * .4, 1.0, S.z - 12);
        ground.position.z = S.z; ground.position.x = 0; updateSnow(snowF, dt, new THREE.Vector3(S.x, 0, S.z - 6), S.t);
      }
    },
    begin() { S.running = true; startCircuit(0); toast('Glisse ton doigt à gauche / à droite pour conduire !', 3000); },
    done, dispose() { Say.clear(); resetMiniHud(); clearAll(); }
  };
  resize(); setTheme(0); api.skip = () => { S.z = -CIRCUITS[ci].len + 4; }; api.S = S; api.sera = sera; api.girl = girl; api.cam = cam; api.endCircuit = endCircuit; api.startCircuit = startCircuit; api.obs = obs; api.pick_ = pick_;
  // preview setup before begin (affiche la voiture)
  car.position.set(0, 0, 0); for (let i = 0; i < 4; i++) genSeg(0, i); cam.position.set(0, 4.4, 8.6); cam.lookAt(0, 1.2, -12); rival.position.set(0, 0, -26);
  return api;
}
