'use strict';
/* =====================================================================
   Épreuve 2 : Défi des lutins — le pantalon qui descend…
   ===================================================================== */
function goodAccessory(kind) {
  const g = new THREE.Group(), gold = tm(0xffc83a), red = tm(0xd9232d);
  if (kind === 0) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .22 : .5, a = PI / 2 + i * PI / 5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); const m = new THREE.Mesh(cg('starGeo', () => new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 })), gold); m.position.z = -.09; g.add(m); }
  else if (kind === 1) { mesh(g, new THREE.SphereGeometry(.42, 12, 8, 0, TAU, 0, PI * .62), gold, 0, .0, 0); mesh(g, CYL(.43, .46, .06, 12), tm(0xe0a020), 0, -.2, 0); mesh(g, SPH(.1, 8, 6), tm(0xb87a10), 0, -.3, 0); mesh(g, new THREE.TorusGeometry(.1, .03, 5, 10), gold, 0, .45, 0); }
  else if (kind === 2) { for (const s of [-1, 1]) { const w = mesh(g, SPH(.28, 10, 8), red, s * .27, 0, 0, 1.1, .85, .55); w.rotation.z = s * .3; mesh(g, BOX(.12, .4, .06), red, s * .14, -.38, 0).rotation.z = s * .25; } mesh(g, SPH(.13, 8, 6), tm(0xa4161e), 0, 0, 0); }
  else { const gi = makeGift(Math.floor(Math.random() * 4), .62, .55, .62, 1); gi.position.y = -.28; g.add(gi); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55 })); halo.scale.set(1.8, 1.8, 1); halo.position.z = -.1; g.add(halo);
  return g;
}
function badToy(kind) {
  const g = new THREE.Group();
  if (kind === 0) { mesh(g, BOX(1.1, .9, 1.1), tm(0x2f6fd0), 0, .45, 0); mesh(g, BOX(1.14, .16, 1.14), tm(0xffffff), 0, .5, 0); mesh(g, CYL(.08, .08, .5, 6), tm(0xdddddd), 0, 1.1, 0); mesh(g, SPH(.36, 10, 8), tm(0xffe0b0), 0, 1.5, 0); mesh(g, new THREE.ConeGeometry(.3, .6, 8), tm(0xd9232d), 0, 2.0, 0); mesh(g, SPH(.08, 6, 5), WHITE, 0, 2.3, 0); angryEyes(g, 1.55, .3, 1.1, true); }
  else if (kind === 1) { mesh(g, CYL(.62, .62, .9, 14), tm(0xd9232d), 0, .45, 0); mesh(g, CYL(.64, .64, .12, 14), tm(0xffffff), 0, .8, 0); mesh(g, CYL(.64, .64, .12, 14), tm(0xffffff), 0, .1, 0); for (const s of [-1, 1]) mesh(g, CYL(.05, .05, .9, 5), tm(0xd9b070), s * .25, 1.25, 0).rotation.z = s * .5; angryEyes(g, .45, .6, 1.2, true); }
  else { const c = [0xe8402a, 0x2f8bd0, 0xf5c400]; mesh(g, BOX(.9, .9, .9), tm(c[0]), -.5, .45, 0); mesh(g, BOX(.9, .9, .9), tm(c[1]), .5, .45, 0); mesh(g, BOX(.9, .9, .9), tm(c[2]), 0, 1.35, 0).rotation.y = .3; angryEyes(g, 1.4, .5, 1.1, true); }
  return g;
}
function makeG2(opt) {
  opt = opt || {}; const TARGET = opt.easy ? 10 : 14, TIME = opt.easy ? 58 : 50, LANES = [-2.5, 0, 2.5], SEG = 24, NSEG = 5;
  const { scene, cam } = miniBase({ bg: [[0, '#241338'], [1, '#6a3358']], fog: [0x3a1f4c, .017], light: { hi: 1.15, sky: 0xffe0c8, ground: 0x7a5060, sun: 0xffe8c8, sunI: .5 } });
  /* tapis roulant */
  const convTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#34363e'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4d58'; for (let i = 0; i < 3; i++) x.fillRect(i * 43 + 3, 0, 36, h); x.strokeStyle = '#f2c230'; x.lineWidth = 6; for (let y = 0; y < h; y += 32) { x.beginPath(); x.moveTo(0, y + 14); x.lineTo(w / 2, y); x.lineTo(w, y + 14); x.stroke(); } }, { repeat: true }); convTex.repeat.set(1, 44);
  const conv = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 176), new THREE.MeshLambertMaterial({ map: convTex })); conv.rotation.x = -PI / 2; conv.position.set(0, .02, -76); scene.add(conv);
  const rt = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 18), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: .0, depthWrite: false, blending: THREE.AdditiveBlending })); rt.rotation.x = -PI / 2; rt.position.set(0, .06, -11); scene.add(rt);
  /* tronçons d'atelier */
  const segs = [], elves = [];
  function buildSeg(k) {
    const g = new THREE.Group(), b = new Batch(), L = new Lights(), R = rng(k * 77 + 5), col = [0xe8402a, 0x2f8bd0, 0xf5c400, 0x58c870, 0xf06bb0, 0xffffff];
    for (let i = 0; i < 12; i++) b.box(16.8, .3, 2, 0, -.14, -i * 2 - 1, i % 2 ? 0x7a5640 : 0x6e4c38);
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) b.box(.34, .5, 2, s * 4.0, .25, -i * 2 - 1, i % 2 ? 0xd9232d : 0xffffff);
    for (const s of [-1, 1]) {
      b.box(.5, 9, SEG, s * 8.6, 4.3, -SEG / 2, s < 0 ? 0x2f6a4a : 0x7a2a3a); b.box(.6, .8, SEG, s * 8.55, .4, -SEG / 2, 0x4a2a1a); b.box(.6, .25, SEG, s * 8.55, 7.6, -SEG / 2, 0xffd76a);
      for (let i = 0; i < 3; i++) { b.box(.15, 2.4, 2, s * 8.3, 4.4, -4 - i * 8, 0xffe9a0); b.box(.2, 2.7, .2, s * 8.28, 4.4, -3 - i * 8, 0xfff3d6); b.box(.2, 2.7, .2, s * 8.28, 4.4, -5 - i * 8, 0xfff3d6); }
      // établis + jouets
      for (let i = 0; i < 2; i++) { const z = -5 - i * 11; b.box(1.8, 1.2, 5, s * 7.2, .6, z, 0x9a6a38); b.box(1.9, .15, 5.1, s * 7.2, 1.25, z, 0xe8d6b0); for (let j = 0; j < 5; j++) { const c = col[Math.floor(R() * 6)]; b.box(.5, .5, .5, s * 7.2 + (R() - .5) * .8, 1.6, z + (j - 2) * .9, c, R() * 3); } b.sph(.28, s * 7.2, 1.7, z + 2.0, 0xd9232d); }
      // piles de cadeaux
      for (let i = 0; i < 3; i++) { const z = -2 - i * 8 - R() * 3, w = .9 + R() * .5; b.box(w, w, w, s * 6.0, w / 2, z, col[Math.floor(R() * 6)], R() * 2); b.box(w * 1.04, w * .2, w * 1.04, s * 6.0, w / 2, z, 0xffffff, 0); }
      for (let i = 0; i < 3; i++) { const z = -3 - i * 8; b.cyl(.09, 2.5, s * 4.35, 1.25, z, i % 2 ? 0xd9232d : 0xffffff, true); b.sph(.17, s * 4.35, 2.6, z, 0xd9232d); }
    }
    b.box(18, .5, SEG, 0, 9.0, -SEG / 2, 0x3a2418); for (let i = 0; i < 3; i++) b.box(18, .5, .7, 0, 8.6, -3 - i * 8, 0x5a3a24);
    for (let i = 0; i < 3; i++) { const z = -4 - i * 8; L.line({ x: -8.2, y: 6.6, z }, { x: 8.2, y: 6.6, z }, 26, 1.4, XMAS); b.cyl(.06, 2, -4.2, 7.6, z, 0x222222, true); b.sph(.36, -4.2, 6.5, z, 0xffe9a0); b.cyl(.06, 2, 4.2, 7.6, z, 0x222222, true); b.sph(.36, 4.2, 6.5, z, 0xffe9a0); L.add(-4.2, 6.5, z, 0xffe9a0); L.add(4.2, 6.5, z, 0xffe9a0); }
    g.add(b.build()); g.add(L.build(.62, { maxPx: 18 }));
    const e = makeElf(k % 3); e.root.position.set(k % 2 ? 5.7 : -5.7, 0, -11); e.pose = 'grab'; g.add(e.root); e.face0 = k % 2 ? -PI / 2 : PI / 2; e.root.rotation.y = e.face0; elves.push(e);
    g.position.z = 24 - k * SEG; scene.add(g); segs.push(g);
  }
  for (let k = 0; k < NSEG; k++) buildSeg(k);
  /* héros */
  const sera = makeSera(); sera.root.rotation.y = PI; scene.add(sera.root); sera.pose = 'swing';
  const girl = makeGirl(); scene.add(girl.root); girl.root.position.set(-5.6, 0, -3); girl.pose = 'cheer';
  const gwarn = textSprite('⚠', { w: 128, h: 128, fs: 90, fg: '#ffe27a', stroke: '#8a0000' }); const warnSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gwarn, transparent: true, depthTest: false })); warnSp.scale.set(1.4, 1.4, 1); warnSp.visible = false; warnSp.renderOrder = 9; scene.add(warnSp);
  const S = { running: false, won: false, over: false, t: 0, timeLeft: TIME, count: 0, lane: 1, laneX: 0, pants: 0, drop: 0, squat: 0, inv: 0, spawn: 1.4, v: 9.6, items: [], gs: 'watch', gt: 4, glane: 1, shake: 0, pull: 0, beamCd: 8, hinted: {}, turn: 0 };
  let resolve; const done = new Promise(r => resolve = r);
  function resize() { cam.aspect = G.W / G.H; cam.fov = G.W < G.H ? 66 : 52; cam.position.set(0, 4.2, 7.4); cam.lookAt(0, 1.2, -6); cam.updateProjectionMatrix(); }
  function hint(key, txt) { if (S.hinted[key]) return; S.hinted[key] = 1; toast(txt, 2600); }
  function spawnItem(type, lane, z, sub) {
    let g; if (type === 'good') g = goodAccessory(sub === undefined ? rint(0, 3) : sub); else if (type === 'toy') g = badToy(sub === undefined ? rint(0, 2) : sub);
    else { g = new THREE.Group(); const b = new Batch(); b.cyl(.14, 4.4, -4.1, 2.2, 0, 0xd9232d, true); b.cyl(.14, 4.4, 4.1, 2.2, 0, 0xd9232d, true); b.box(8.2, .12, .12, 0, 2.7, 0, 0x2f7d4a); for (let i = 0; i < 12; i++) { b.sph(.18, -3.6 + i * .66, 2.55 + Math.sin(i * 2) * .1, 0, XMAS[i % 6]); } b.box(8.0, .9, .1, 0, 2.0, 0, 0xffd76a); for (let i = 0; i < 8; i++) b.box(.8, .8, .12, -3.5 + i, 2.0, 0, i % 2 ? 0xd9232d : 0xffffff); g.add(b.build()); for (let i = 0; i < 6; i++) { const bl = mesh(g, SPH(.17, 8, 6), tm(0xffc83a), -3.3 + i * 1.32, 1.45, 0); mesh(g, CYL(.015, .015, .5, 4), tm(0x886620), -3.3 + i * 1.32, 1.75, 0); } }
    g.userData = { type, lane, z, sub, hit: false, t: rnd(0, 6) }; g.position.set(type === 'beam' ? 0 : LANES[lane], 0, z); scene.add(g); S.items.push(g); return g;
  }
  function gesture(k) {
    if (!S.running || S.drop > 0) return; Aud.sfx('zip');
    if (k === 'L') S.lane = Math.max(0, S.lane - 1); else if (k === 'R') S.lane = Math.min(2, S.lane + 1);
    else if (k === 'U') { if (S.pull > 0) return; S.pull = .38; S.pants = Math.max(0, S.pants - .34); const p = worldToScreen(new THREE.Vector3(S.laneX, 1.1, 0), cam); floatText('Hop ! 👖', p.x, p.y - 40); Aud.sfx('boing'); sera.setExpr('smug', .6); }
    else if (k === 'D') { if (S.squat > 0) return; S.squat = .85; }
  }
  function hitFx(txt) { sera.setExpr('bad', .8); Aud.sfx('hit'); flashRed(); S.shake = .35; S.inv = 1.2; const p = worldToScreen(new THREE.Vector3(S.laneX, 1.4, 0), cam); floatText(txt, p.x, p.y - 30, true); }
  function win() { if (S.won) return; S.won = true; S.running = false; S.turn = 1; sera.pose = 'cheer'; sera.setExpr('big', 9); S.pants = 0; for (const e of elves) { e.pose = 'cheer'; } girl.pose = 'cheer'; girl.setExpr('happy', 9); girl.root.visible = true; Aud.sfx('win'); Say.say('girl', 'Pff… gagné. Cette fois. 😤', girl.root, 2600, 2.9); resolve('win'); }
  function lose() { if (S.over) return; S.over = true; S.running = false; sera.setExpr('open', 9); Aud.sfx('lose'); resolve('lose'); }
  const api = {
    obj: '← → pour changer de couloir · ↑ pour remonter ton pantalon · ↓ pour t\'accroupir',
    mode: {
      scene, cam, resize,
      handler: {
        down(p) { p.g2 = { x: 0, y: 0, d: false }; },
        move(p, dx, dy) { const q = p.g2; if (!q || q.d) return; q.x += dx; q.y += dy; const ax = Math.abs(q.x), ay = Math.abs(q.y); if (Math.max(ax, ay) > 24) { q.d = true; gesture(ax > ay ? (q.x > 0 ? 'R' : 'L') : (q.y < 0 ? 'U' : 'D')); } },
        key(e) { const m = { ArrowLeft: 'L', KeyA: 'L', KeyQ: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', KeyZ: 'U', Space: 'U', ArrowDown: 'D', KeyS: 'D' }[e.code]; if (m) gesture(m); }
      },
      update(dt) {
        S.t += dt; const run = S.running;
        if (run) {
          S.timeLeft -= dt; if (S.timeLeft <= 0) { S.timeLeft = 0; lose(); }
          S.v = 9.6 + Math.min(4, S.t * .06);
          if (S.drop <= 0) S.pants += dt * (.024 + S.t * .0003);
          if (S.pants >= 1 && S.drop <= 0) {
            S.drop = 1.7; S.pants = 1; S.count = Math.max(0, S.count - 2); sera.setExpr('open', 1.7); Aud.sfx('boing'); flashRed(); bigText('😱'); Say.say('me', 'MON PANTALON !! 😱', sera.root, 1700, 3.0);
            if (girl.root.visible) Say.say('girl', pick(['Jolis caleçons ! 🤣', 'Super le look de lutin !', 'Je te filme ! 📸']), girl.root, 1800, 2.9);
            for (const e of elves) { e.setExpr('big', 2); e.pose = 'cheer'; } setTimeout(() => { for (const e of elves) e.pose = 'grab'; }, 1900);
          }
          if (S.drop > 0) { S.drop -= dt; if (S.drop <= 0) { S.pants = .32; S.inv = 1.4; } }
          S.spawn -= dt; S.beamCd -= dt;
          if (S.spawn <= 0) {
            S.spawn = rnd(.62, 1.0) * (1 - Math.min(.2, S.t / 220)); const r = Math.random(), z = -74;
            if (S.beamCd <= 0 && S.t > 8 && r < .18) { spawnItem('beam', 1, z); S.beamCd = rnd(9, 14); S.spawn = 1.6; }
            else if (r < .6) { const lane = rint(0, 2); if (Math.random() < .35) { for (let i = 0; i < 3; i++) spawnItem('good', lane, z - i * 3.2, 0); } else spawnItem('good', lane, z); }
            else { const lane = rint(0, 2); spawnItem('toy', lane, z); if (Math.random() < .35) spawnItem('toy', (lane + rint(1, 2)) % 3, z - 1.5); }
          }
          // la copine tire sur le pantalon
          S.gt -= dt; const gp = girl.root.position;
          if (S.gs === 'watch') { if (S.gt <= 0 && S.t > 7) { S.gs = 'go'; girl.pose = 'swing'; Say.say('girl', 'J\'arrive pour ton pantalon ! 😈', girl.root, 1600, 2.9); } }
          else if (S.gs === 'go') { gp.z -= 15 * dt; girl.face(PI, dt, 14); girl.update(dt, 1); if (gp.z < -34) { S.gs = 'cross'; S.glane = rint(0, 2); } }
          else if (S.gs === 'cross') { gp.x = damp(gp.x, LANES[S.glane], 9, dt); girl.face(0, dt, 14); girl.update(dt, 1); if (Math.abs(gp.x - LANES[S.glane]) < .25) { S.gs = 'charge'; girl.pose = 'grab'; } }
          else if (S.gs === 'charge') {
            gp.z += (S.v + 4.5) * dt; girl.face(0, dt, 14); girl.update(dt, 1); gp.x = damp(gp.x, LANES[S.glane], 12, dt);
            if (gp.z > -26 && gp.z < -1) { warnSp.visible = true; warnSp.position.set(LANES[S.glane], 2.8, gp.z); warnSp.scale.setScalar(1.2 + Math.sin(S.t * 14) * .2); rt.position.set(LANES[S.glane], .06, gp.z / 2 - 1); rt.scale.y = Math.abs(gp.z) / 18 + .1; rt.material.opacity = .35 + Math.sin(S.t * 14) * .15; }
            if (gp.z > -1.1 && gp.z < 1.6 && S.lane === S.glane && S.drop <= 0 && S.inv <= 0) { S.pants += .42; hitFx('Aïe ! 😳'); girl.pose = 'cheer'; girl.setExpr('big', 1.5); Say.say('girl', 'Hihi, trop facile ! 😂', girl.root, 1400, 2.9); S.gs = 'leave'; S.gt = 3; }
            if (gp.z > 2.2) { Say.say('girl', 'Raté… 😤', girl.root, 1100, 2.9); S.gs = 'leave'; S.gt = 3; }
          } else if (S.gs === 'leave') { gp.z += (S.v + 4) * dt; girl.update(dt, 1); warnSp.visible = false; rt.material.opacity = 0; if (gp.z > 5.5) { girl.root.visible = false; S.gs = 'away'; } }
          else if (S.gs === 'away') { S.gt -= 0; if (S.gt <= 0) { S.gs = 'back'; girl.root.visible = true; gp.set(-5.6, 0, -34); girl.pose = 'swing'; girl.face(PI / 2 * 0, 1, 1); } }
          else if (S.gs === 'back') { girl.root.rotation.y = 0; gp.z += 17 * dt; gp.x = -5.6; girl.update(dt, 1); if (gp.z > -3) { gp.z = -3; S.gs = 'watch'; S.gt = rnd(7, 10); girl.pose = 'cheer'; girl.root.rotation.y = PI / 2; } }
          if (S.gs === 'watch') girl.update(dt, 0);
          if (S.gs !== 'charge') { warnSp.visible = false; rt.material.opacity = 0; }
          miniHud({ time: Math.ceil(S.timeLeft), a: '🎀 ' + S.count + '/' + TARGET, bar: S.count / TARGET });
          if (S.t > 1.2) hint('a', 'Glisse ← → pour changer de couloir et attraper les accessoires dorés !'); if (S.t > 7) hint('b', 'Ton pantalon descend ! Glisse ↑ pour le remonter.'); if (S.pants > .55) hint('c', '⬆ Vite, remonte ton pantalon !');
        } else { girl.update(dt, 0); }
        // décor qui défile
        const v = (run || S.won) ? S.v : 0; convTex.offset.y += v * dt / 4;
        for (const sg of segs) { sg.position.z += v * dt; if (sg.position.z > 24 + 2) sg.position.z -= SEG * NSEG; }
        for (const e of elves) { e.update(dt, 0); e.root.rotation.y = e.face0; e.root.position.y = Math.abs(Math.sin(S.t * 9 + e.t)) * .12; }
        // héros
        S.laneX = damp(S.laneX, LANES[S.lane], 14, dt); if (S.pull > 0) S.pull -= dt; if (S.squat > 0) { S.squat -= dt; } if (S.inv > 0) S.inv -= dt;
        sera.squat = S.squat > 0 ? Math.min(1, Math.sin(clamp(S.squat / .85, 0, 1) * PI) * 1.6) : 0;
        const faceCam = S.drop > 0 || S.won; S.turn = damp(S.turn, faceCam ? 1 : 0, 10, dt); sera.root.rotation.y = PI * (1 - S.turn);
        sera.root.position.set(S.laneX + Math.sin(S.t * 3) * .0, 0, 0); sera.setPants(clamp(S.drop > 0 ? 1 : S.pants, 0, 1));
        sera.pose = S.won ? 'cheer' : S.drop > 0 ? 'hold' : S.pull > 0 ? 'grab' : S.pants > .5 ? 'hold' : 'swing';
        sera.update(dt, (run && S.drop <= 0) ? 1 : 0); sera.lean = S.drop > 0 ? .3 : 0;
        sera.root.visible = !(S.inv > 0 && S.drop <= 0 && Math.floor(S.t * 14) % 2 === 0);
        // objets
        for (let i = S.items.length - 1; i >= 0; i--) {
          const g = S.items[i], u = g.userData; u.z += v * dt; g.position.z = u.z; u.t += dt;
          if (u.type === 'good') { g.position.y = 1.15 + Math.sin(u.t * 4) * .15; g.rotation.y = u.t * 2.2; }
          if (u.type === 'beam' && u.z > -20 && u.z < -4) { if (!u.said) { u.said = 1; hint('d', '⬇ Glisse vers le bas pour t\'accroupir !'); floatText('⬇ ACCROUPIS-TOI !', G.W / 2, G.H * .34, true); } }
          if (run && !u.hit && S.drop <= 0) {
            if (u.type === 'good' && Math.abs(u.z) < 1.3 && Math.abs(g.position.x - S.laneX) < 1.25) { u.hit = true; S.count++; Aud.sfx('good'); const p = worldToScreen(new THREE.Vector3(g.position.x, 1.5, 0), cam); floatText('+1', p.x, p.y); sera.setExpr('big', .5); scene.remove(g); S.items.splice(i, 1); if (S.count >= TARGET) win(); continue; }
            if (u.type === 'toy' && Math.abs(u.z) < 1.0 && Math.abs(g.position.x - S.laneX) < 1.15 && S.inv <= 0) { u.hit = true; S.pants += .3; hitFx('Aïe !'); g.userData.fly = .01; g.userData.side = g.position.x >= S.laneX ? 1 : -1; }
            if (u.type === 'beam' && Math.abs(u.z) < .7 && S.inv <= 0 && S.squat <= .12) { u.hit = true; S.pants += .3; hitFx('Aïe !'); }
          }
          if (u.fly) { u.fly += dt; g.position.y += 5 * dt; g.position.x += (u.side || 1) * 5 * dt; g.rotation.z += 9 * dt; g.scale.setScalar(Math.max(.001, 1 - u.fly * 2.6)); if (u.fly > .4) { scene.remove(g); S.items.splice(i, 1); continue; } }
          if (u.z > 7 || g.position.y > 7) { scene.remove(g); S.items.splice(i, 1); }
        }
        if (S.shake > 0) { S.shake -= dt; cam.position.x = Math.sin(S.t * 70) * .15 * S.shake; } else cam.position.x = 0;
        { const side = $('side'); side.style.display = (run || S.drop > 0) ? 'block' : 'none'; const k = 1 - clamp(S.pants, 0, 1); side.firstChild.style.height = (k * 100) + '%'; side.firstChild.style.background = k < .35 ? 'linear-gradient(#ff8a7a,#d62839)' : 'linear-gradient(#7be07b,#2fa84f)'; }
      }
    },
    begin() { S.running = true; toast('Glisse ← → pour changer de couloir et attraper les accessoires dorés !', 3400); S.hinted.a = 1; },
    done, dispose() { Say.clear(); resetMiniHud(); $('side').style.display = 'none'; }
  };
  resize(); api.win = win; api.S = S; api.sera = sera; api.girl = girl; api.TARGET = TARGET; api.spawnItem = spawnItem; api.gesture = gesture; api.cam = cam;
  return api;
}
