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
function foodMesh(kind) {
  const g = new THREE.Group();
  switch (kind) {
    case 'donut': { mesh(g, new THREE.TorusGeometry(.3, .16, 10, 18), tm(0xd9954a)); mesh(g, new THREE.TorusGeometry(.3, .125, 8, 18), tm(0xff6fae), 0, 0, .06); const sc = [0xffffff, 0xffe27a, 0x7be07b, 0x5ab4ff]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; mesh(g, BOX(.1, .03, .03), tm(sc[i % 4]), Math.cos(a) * .3, Math.sin(a) * .3, .19).rotation.z = a + 1; } break; }
    case 'cupcake': { mesh(g, CYL(.34, .24, .34, 10), tm(0xe9a84a), 0, -.18, 0); mesh(g, SPH(.36, 12, 8), tm(0xff8fbf), 0, .08, 0, 1, .75, 1); mesh(g, SPH(.24, 10, 8), tm(0xffb0d2), 0, .3, 0, 1, .8, 1); mesh(g, SPH(.09, 8, 6), tm(0xd9232d), 0, .5, 0); break; }
    case 'cookie': { mesh(g, CYL(.42, .42, .13, 14), tm(0xcf9150), 0, 0, 0).rotation.x = PI / 2; for (const c of [[-.15, .14], [.16, .1], [0, -.18], [-.22, -.1], [.2, -.2], [.02, .27]]) mesh(g, SPH(.07, 6, 5), tm(0x4a2a18), c[0], c[1], .08, 1, 1, .5); break; }
    case 'cheese': { mesh(g, CYL(.42, .42, .36, 14), tm(0xf3b21a), 0, 0, 0).rotation.x = PI / 2; mesh(g, new THREE.TorusGeometry(.42, .05, 6, 16), tm(0xd9232d), 0, 0, .18); mesh(g, new THREE.TorusGeometry(.42, .05, 6, 16), tm(0xd9232d), 0, 0, -.18); for (const c of [[-.12, .1], [.14, -.12], [.1, .2]]) mesh(g, SPH(.06, 6, 5), tm(0xc98a10), c[0], c[1], .19, 1, 1, .3); break; }
    case 'ginger': { const b = tm(0xb5642a), w = tm(0xffffff); mesh(g, SPH(.2, 10, 8), b, 0, .36, 0); mesh(g, BOX(.34, .42, .13), b, 0, -.02, 0); mesh(g, BOX(.5, .13, .13), b, 0, .1, 0); mesh(g, BOX(.13, .32, .13), b, -.1, -.34, 0); mesh(g, BOX(.13, .32, .13), b, .1, -.34, 0); for (const y of [.06, -.1]) mesh(g, SPH(.04, 6, 5), w, 0, y, .08); for (const x of [-.07, .07]) mesh(g, SPH(.025, 6, 5), BLACK, x, .4, .18); mesh(g, new THREE.TorusGeometry(.07, .012, 4, 10, PI), BLACK, 0, .34, .18).rotation.z = PI; break; }
    case 'cane': { class Hook extends THREE.Curve { getPoint(t, o) { o = o || new THREE.Vector3(); if (t < .6) return o.set(0, -.5 + t / .6 * .75, 0); const a = (t - .6) / .4 * PI; return o.set(-.22 + .22 * Math.cos(a), .25 + .22 * Math.sin(a), 0); } } const tex = stripeTex('#ffffff', '#d9232d', 12); tex.repeat.set(5, 1); mesh(g, new THREE.TubeGeometry(new Hook(), 24, .075, 7), new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad }), 0, 0, 0); g.rotation.z = .25; const w = new THREE.Group(); w.add(g); return w; }
    case 'waffle': { const tex = cg('waffleTex', () => canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#d99a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8651f'; x.lineWidth = 3; for (let i = 0; i <= 64; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); } })); const side = tm(0xb87a30), top = new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad }); const m = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .1, 16), [side, top, top]); m.rotation.x = PI / 2; g.add(m); mesh(g, SPH(.09, 6, 5), tm(0xffd76a), 0, 0, .07, 1, 1, .3); break; }
    case 'choco': { const tex = cg('chocoTex', () => canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#5a2e18'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a1a0c'; x.lineWidth = 4; for (let i = 0; i <= 64; i += 21) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); } })); const m = new THREE.Mesh(new THREE.BoxGeometry(.6, .8, .14), [tm(0x3a1a0c), tm(0x3a1a0c), tm(0x3a1a0c), tm(0x3a1a0c), new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad }), tm(0x3a1a0c)]); g.add(m); mesh(g, BOX(.64, .26, .16), tm(0xc8232c), 0, -.28, 0); break; }
    case 'lolly': { mesh(g, CYL(.035, .035, .6, 6), tm(0xffffff), 0, -.3, 0); const tex = stripeTex('#ff4d8d', '#ffe27a', 10); const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .08, 16), [tm(0xff4d8d), new THREE.MeshToonMaterial({ map: cg('lollyTex', () => canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#ff4d8d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); for (let a = 0; a < 18; a += .2) { x.lineTo(32 + Math.cos(a) * a * 1.7, 32 + Math.sin(a) * a * 1.7); } x.stroke(); })), gradientMap: toonGrad }), tm(0xff4d8d)]); m.rotation.x = PI / 2; m.position.y = .15; g.add(m); break; }
    /* mauvais */
    case 'sock': { mesh(g, CYL(.17, .2, .6, 10), tm(0x8f9a8a), 0, .15, 0); mesh(g, SPH(.26, 10, 8), tm(0x8f9a8a), .1, -.2, 0, 1.2, .8, 1); mesh(g, BOX(.36, .08, .3), tm(0x6a7a68), 0, .42, 0); angryEyes(g, .12, .2, .9, true); for (const p of [[.1, .25, .17], [-.1, .05, .18]]) mesh(g, SPH(.04, 5, 4), tm(0x4a5a48), p[0], p[1], p[2]); break; }
    case 'rock': { mesh(g, new THREE.DodecahedronGeometry(.42, 0), tm(0x7c8088), 0, 0, 0); mesh(g, new THREE.DodecahedronGeometry(.18, 0), tm(0x686c74), .22, .2, .22); angryEyes(g, .06, .36, .85, true); break; }
    case 'sprout': { mesh(g, SPH(.4, 12, 10), tm(0x6dae3a)); for (let i = 0; i < 3; i++) mesh(g, new THREE.TorusGeometry(.38, .018, 4, 16), tm(0x4a8a2a), 0, 0, 0).rotation.set(i * 1.0, i * .6, 0); mesh(g, SPH(.06, 6, 5), tm(0xc9d86a), 0, .4, 0); angryEyes(g, .06, .35, .9, true); break; }
    case 'boot': { mesh(g, CYL(.2, .24, .6, 10), tm(0xe8c21c), 0, .2, 0); mesh(g, BOX(.46, .22, .78), tm(0xe8c21c), 0, -.2, .15); mesh(g, BOX(.5, .06, .82), tm(0x3a3a3a), 0, -.33, .15); angryEyes(g, .15, .22, .85, true); break; }
    case 'soap': { mesh(g, BOX(.74, .46, .32), tm(0x7fd1e8)); mesh(g, SPH(.1, 6, 5), tm(0xe8f8ff), .3, .3, .15); mesh(g, SPH(.07, 6, 5), tm(0xe8f8ff), -.32, .28, .1); angryEyes(g, .02, .17, .9, true); break; }
  }
  return g;
}
const G1_GOOD = ['donut', 'cupcake', 'cookie', 'cheese', 'ginger', 'cane', 'waffle', 'choco', 'lolly'], G1_BAD = ['sock', 'rock', 'sprout', 'boot', 'soap'];

function makeG1(opt) {
  opt = opt || {}; const TARGET = opt.easy ? 12 : 15, TIME = opt.easy ? 58 : 46;
  const { scene, cam } = miniBase({ bg: [[0, '#3b2314'], [1, '#8a5a34']], light: { hi: 1.2, sky: 0xfff0d8, ground: 0x8a6a48, sun: 0xfff2d8, sunI: .55 } });
  const room = new THREE.Group(); scene.add(room);
  /* décor boutique */
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f3dfc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c9a0'; for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 8, h); x.fillStyle = '#c8232c'; x.fillRect(0, 0, w, 5); }, { repeat: true }) })); wall.material.map.repeat.set(24, 3); wall.position.set(0, 18, -4.2); room.add(wall);
  const flr = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#8a5a30'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3818'; x.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { repeat: true }) })); flr.material.map.repeat.set(30, 8); flr.rotation.x = -PI / 2; flr.position.set(0, 0, 5); room.add(flr);
  const B = new THREE.Group(); room.add(B); const bb = new Batch(), LL = new Lights();
  const jarCols = [0xd9232d, 0xffd76a, 0x58c870, 0xf06bb0, 0x5ab4ff, 0xff9a3a, 0xffffff];
  [[4.3, 0]].forEach(([y, off]) => { bb.box(26, .22, 1.4, 0, y, -3.4, 0x6a3c1a); for (let k = -9; k <= 9; k++) { const c = jarCols[(k + 9 + off) % jarCols.length], h = .75 + ((k + 9) % 3) * .22; bb.cyl(.42, h, k * 1.12, y + .11 + h / 2, -3.4, c, false); bb.cyl(.28, .15, k * 1.12, y + .11 + h + .07, -3.4, 0xffd76a, false); } });
  bb.box(34, 1.7, 1.4, 0, .85, -2.4, 0x7a4a24); bb.box(35, .22, 1.7, 0, 1.78, -2.4, 0xf4ede0);
  for (const x of [-5.6, -1.9, 1.9, 5.6, -9.4, 9.4]) { bb.cyl(.85, .18, x, 1.95, -2.4, 0xf4ede0, false); bb.sph(.75, x, 2.3, -2.4, x % 2 ? 0xffd0e0 : 0xfff0c0, .8); bb.sph(.12, x, 2.9, -2.4, 0xd9232d); }
  for (let i = 0; i < 16; i++) LL.add(-15 + i * 2, 13.85 + Math.sin(i * 1.7) * .25, -3.8, XMAS[i % 6]);
  for (let x = -17; x < 17; x += 2.9) bb.box(2.9, .5, .3, x + 1.45, 14.35, -3.9, (Math.round(x / 2.9) % 2) ? 0xc8232c : 0xffffff);
  const winM = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 158, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a2250'); g.addColorStop(1, '#4a4a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const cols = ['#c9794a', '#6a7fb0', '#d7b25a', '#b05a5a']; for (let i = 0; i < 7; i++) { const bx = i * 38 - 6; x.fillStyle = cols[i % 4]; x.fillRect(bx, 62 + (i % 3) * 8, 34, 96); x.beginPath(); x.moveTo(bx - 2, 62 + (i % 3) * 8); x.lineTo(bx + 17, 40 + (i % 3) * 8); x.lineTo(bx + 36, 62 + (i % 3) * 8); x.fill(); x.fillStyle = '#ffe9a0'; for (let k = 0; k < 6; k++)x.fillRect(bx + 6 + (k % 2) * 14, 76 + (i % 3) * 8 + Math.floor(k / 2) * 20, 8, 11); } x.fillStyle = '#fff'; for (let i = 0; i < 40; i++)x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }) })); winM.position.set(0, 8.6, -4.1); room.add(winM);
  bb.box(8, .3, .5, 0, 6.1, -4, 0x6a3c1a); bb.box(8, .3, .5, 0, 11.1, -4, 0x6a3c1a); bb.box(.3, 5.2, .5, -3.95, 8.6, -4, 0x6a3c1a); bb.box(.3, 5.2, .5, 3.95, 8.6, -4, 0x6a3c1a); bb.box(.2, 5.0, .4, 0, 8.6, -4, 0x6a3c1a);
  /* guirlande de sapin sur la fenêtre + nœud rouge + tapis */
  for (let i = 0; i <= 18; i++) { const t = i / 18, x = -4.3 + t * 8.6, y = 11.5 - Math.sin(t * PI) * .6; bb.sph(.36, x, y, -3.75, i % 2 ? 0x1f7a3f : 0x2b8a4c, .8); if (i % 3 === 1) bb.sph(.16, x, y - .26, -3.45, [0xd9232d, 0xffd76a, 0x5ab4ff][((i / 3) | 0) % 3]); LL.add(x, y + .14, -3.4, XMAS[i % 6]); }
  bb.sph(.34, -.32, 10.95, -3.4, 0xd9232d, .8); bb.sph(.34, .32, 10.95, -3.4, 0xd9232d, .8); bb.sph(.2, 0, 10.95, -3.3, 0xb01a22);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5.2, 40), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b3202a'; x.fillRect(0, 0, w, h); const rings = [['#f6ead0', .86], ['#2f8f4e', .74], ['#f6ead0', .62], ['#b3202a', .5]]; for (const r of rings) { x.fillStyle = r[0]; x.beginPath(); x.arc(128, 128, 128 * r[1], 0, TAU); x.fill(); } x.fillStyle = '#f6ead0'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.arc(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40, 7, 0, TAU); x.fill(); } }) }));
  rug.rotation.x = -PI / 2; rug.scale.set(1, .42, 1); rug.position.set(0, .03, .9); room.add(rug);
  B.add(bb.build()); B.add(LL.build(.6, { maxPx: 22 }));
  const neon = signMesh('Boutique gourmande', 6.5, 1.15, { w: 512, h: 90, fs: 52, fg: '#fff3d6', stroke: '#8f1219', bg: 'rgba(120,20,30,.92)', border: '#ffd76a', r: 26 }); neon.position.set(0, 12.55, -3.7); room.add(neon);
  /* héros */
  const sera = makeSera(); sera.root.position.set(0, 0, 0); scene.add(sera.root); sera.pose = 'up'; sera.setExpr('happy');
  const panier = new THREE.Group(); scene.add(panier); const wick = tm(0xb8803c);
  mesh(panier, CYL(1.0, .72, .62, 16), wick, 0, 0, 0); mesh(panier, new THREE.TorusGeometry(1.0, .09, 6, 20), tm(0x8a5a24), 0, .31, 0).rotation.x = PI / 2; for (let i = 0; i < 3; i++) mesh(panier, new THREE.TorusGeometry(.9 - i * .04, .035, 5, 20), tm(0x8a5a24), 0, -.18 + i * .18, 0).rotation.x = PI / 2;
  const cloth = mesh(panier, new THREE.CylinderGeometry(.96, .96, .04, 16), tm(0xc8232c), 0, .28, 0);
  const PAN_Y = 3.1;
  /* la copine */
  const girl = makeGirl(); scene.add(girl.root); girl.pose = 'swing';
  /* caméra */
  let fit = { dist: 20, hh: 9 }, hwAt = 4.2, fieldHalf = 3.4;
  function resize() { cam.aspect = G.W / G.H; fit = fitFront(cam, 3.7, 15.2, 52); cam.position.set(0, fit.hh - 1.4, fit.dist); cam.lookAt(0, fit.hh - 1.4, 0); hwAt = Math.tan(cam.fov * PI / 360) * cam.aspect * fit.dist; fieldHalf = Math.min(hwAt - .9, 7.5); girl.root.position.x = girl.side * Math.min(hwAt - .9, 8.5); }
  girl.side = 1;
  /* état */
  const S = { running: false, won: false, over: false, t: 0, timeLeft: TIME, count: 0, tx: 0, bx: 0, spawn: 1.0, gcd: 7, items: [], shake: 0, ball: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  function topY() { return fit.hh * 2 - 1.4 + 1.2; }
  function spawn(kind, x, y, vx, vy) { const g = foodMesh(kind); g.userData = { kind, bad: G1_BAD.includes(kind), x, y, vx: vx || 0, vy: vy || rnd(5.2, 7.2) + S.t * .03, rot: rnd(-2, 2), z: .3, prev: y }; g.position.set(x, y, .3); g.scale.setScalar(1.05); scene.add(g); S.items.push(g); return g; }
  function onCatch(g) {
    const u = g.userData, p = worldToScreen(g.position, cam);
    if (u.bad) { S.count = Math.max(0, S.count - 1); sera.setExpr('bad', .9); Aud.sfx('bad'); flashRed(); floatText('−1', p.x, p.y, true); S.shake = .4; }
    else { S.count++; sera.setExpr(S.count % 3 ? 'big' : 'happy', .6); Aud.sfx('good'); floatText('+1', p.x, p.y); panier.userData.pop = .25; if (S.count >= TARGET) win(); }
    scene.remove(g); S.items.splice(S.items.indexOf(g), 1);
  }
  function win() { if (S.won) return; S.won = true; S.running = false; sera.pose = 'cheer'; sera.setExpr('big', 9); girl.pose = 'cheer'; girl.setExpr('happy', 9); Aud.sfx('win'); for (const g of S.items) { scene.remove(g); } S.items = []; Say.say('girl', 'Mmh… tu as gagné cette fois ! 🍪', girl.root, 2500, 2.9); resolve('win'); }
  function lose() { if (S.over) return; S.over = true; S.running = false; sera.setExpr('open', 9); Aud.sfx('lose'); resolve('lose'); }
  const api = {
    obj: 'Glisse ton doigt : attrape les bonnes gourmandises, évite les mauvaises !',
    mode: {
      scene, cam, resize,
      handler: {
        down(p) { setTx(p.x); }, move(p) { setTx(p.x); },
        key() { }
      },
      update(dt) {
        S.t += dt;
        if (Keys.ArrowLeft || Keys.KeyA || Keys.KeyQ) S.tx -= 11 * dt; if (Keys.ArrowRight || Keys.KeyD) S.tx += 11 * dt; S.tx = clamp(S.tx, -fieldHalf, fieldHalf);
        const prevX = S.bx; S.bx = damp(S.bx, S.tx, 18, dt); const vx = (S.bx - prevX) / Math.max(dt, .001);
        sera.root.position.x = S.bx; sera.root.rotation.y = clamp(vx * .03, -.35, .35); sera.update(dt, 0); sera.root.rotation.z = clamp(-vx * .012, -.12, .12);
        const pop = panier.userData.pop || 0; panier.userData.pop = Math.max(0, pop - dt); panier.position.set(S.bx, 2.45 + Math.sin(S.t * 8) * .02 + pop * .5 + .25, .05); panier.scale.set(1 + pop * .6, 1 - pop * .5, 1 + pop * .6); panier.rotation.z = clamp(-vx * .02, -.2, .2);
        if (S.running) {
          S.timeLeft -= dt; if (S.timeLeft <= 0) { S.timeLeft = 0; lose(); }
          S.spawn -= dt; if (S.spawn <= 0) { S.spawn = rnd(.5, .85) * (1 - Math.min(.25, S.t / 200)); const bad = Math.random() < (.3 + Math.min(.12, S.t / 250)); spawn(pick(bad ? G1_BAD : G1_GOOD), rnd(-fieldHalf, fieldHalf), topY()); }
          S.gcd -= dt;
          if (S.gcd <= 0) {
            S.gcd = rnd(6, 8.5); girl.throwT = .5; girl.side = -girl.side; Aud.sfx('whoosh'); const gx = girl.root.position.x;
            if (S.t > 14 && Math.random() < .35) { Say.say('girl', 'Attention… boule de neige ! ❄️', girl.root, 1200, 2.9); setTimeout(() => { if (S.running) splat(4); }, 900); }
            else { Say.say('girl', pick(['Un petit cadeau pour toi ! 😈', 'Tiens, attrape ça ! 🧦', 'Miam, des légumes ! 🥬']), girl.root, 1700, 2.9); for (let i = 0; i < 3; i++) setTimeout(() => { if (S.running) spawn(pick(G1_BAD), gx, 3.4 + i * .5, (S.bx - gx) * rnd(.15, .35) + rnd(-.8, .8), rnd(1.2, 2.5)); }, 250 + i * 330); }
            const tgt = fit.hh * 0; void tgt;
          }
          miniHud({ time: Math.ceil(S.timeLeft), a: '🍪 ' + S.count + '/' + TARGET, bar: S.count / TARGET });
        }
        const gx = girl.side * Math.min(hwAt - .9, 8.5); girl.root.position.x = damp(girl.root.position.x, gx, 4, dt); girl.root.position.z = 1.2; girl.root.rotation.y = girl.side > 0 ? -.45 : .45; girl.update(dt, 0);
        for (let i = S.items.length - 1; i >= 0; i--) {
          const g = S.items[i], u = g.userData; u.prev = u.y; u.y -= u.vy * dt; u.x += u.vx * dt; u.vy += (u.vy < 9 ? 3 : 0) * dt; if (u.x < -hwAt + .3 || u.x > hwAt - .3) u.vx *= -.7;
          g.position.set(u.x, u.y, .3); g.rotation.z += u.rot * dt; g.rotation.y = Math.sin(S.t * 2 + i) * .3;
          if (S.running && u.prev >= PAN_Y && u.y < PAN_Y && Math.abs(u.x - S.bx) < 1.05) { onCatch(g); continue; }
          if (u.y < -.5) { scene.remove(g); S.items.splice(i, 1); }
        }
        if (S.shake > 0) { S.shake -= dt; cam.position.x = Math.sin(S.t * 60) * .12 * S.shake; } else cam.position.x = 0;
        sera.root.position.y = 0;
      }
    },
    begin() { S.running = true; Say.say('girl', 'Prêt à manger des légumes ? 😏', girl.root, 2200, 2.9); },
    done, dispose() { Say.clear(); resetMiniHud(); }
  };
  function setTx(px) { S.tx = clamp((px / G.W * 2 - 1) * hwAt, -fieldHalf, fieldHalf); }
  resize(); S.bx = S.tx = 0; girl.root.position.x = girl.side * Math.min(hwAt - .9, 8.5);
  api.win = win; api.S = S; api.sera = sera; api.girl = girl; api.TARGET = TARGET; api.spawn = spawn; api.cam = cam;
  return api;
}
