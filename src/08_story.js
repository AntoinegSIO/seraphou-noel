'use strict';
/* =====================================================================
   Déroulé de l'aventure : accueil, monde, épreuves, cadeaux, final
   ===================================================================== */
let introT = [], W = null, worldReady = false, busy = false, pendingStart = false, started = false;
const OBJ = ['Direction la maison de Noël : une partie de mémoire t\'attend 🧠', 'Rends-toi à l\'atelier : Moon te défie au Puissance 4 ! 🔴🟡', 'Trouve la maison mystérieuse 🔎', 'Rejoins la place de Noël, c\'est le dernier défi ! 💚'];
const FACT = [makeG1, makeG2, makeG3, makeG4];
const VICT = [
  { icon: '🧠', title: 'PAS MAL SERAPHOU !', lines: ['Tu as une sacrée mémoire !', 'Première mission réussie. Une surprise t\'attend !'], btn: 'CONTINUER L\'AVENTURE' },
  { duo: true, title: 'QUOI ?! TU AS RÉUSSI À ME BATTRE ?!', lines: ['Bon… cette fois, tu as gagné un peu plus doué qu\'au Dobble !', 'Une nouvelle surprise t\'attend !'], btn: 'RÉCUPÉRER MA SURPRISE', small: true },
  { icon: '🏠', title: 'MAIS OUI SERAPHOU !', lines: ['Tu as fini par trouver ce qui était caché !', 'Tu as bien mérité ta troisième surprise !'], btn: 'OUVRIR MON CADEAU' },
  { icon: '💚', title: 'BRAVO SERAPHOU !', lines: ['Tu as récupéré tous les accessoires !', 'Quelle performance !', 'Tu viens de réussir ton quatrième et dernier défi !'], btn: 'TERMINER MA MISSION' }
];
const FAIL = [
  ['Prends ton temps, la mémoire reviendra !', 'Réessaie : les cartes sont prêtes.'],
  ['Moon a gagné cette manche !', 'Elle se croit invincible… Réessaie, tu peux la battre !'],
  [''],
  ['Le temps est écoulé !', 'Il manquait quelques accessoires… Retente ta chance !']
];
const GIFT_LINES = [
  ['Ta récompense est prête, Seraphou ! Va la récupérer en vrai 😊', 'Quand tu l\'as en main, appuie sur le bouton pour continuer l\'aventure.'],
  ['Une deuxième surprise t\'attend !', 'Va la récupérer, puis reviens ici pour continuer.'],
  ['Ta troisième surprise est prête !', 'Va la récupérer, puis continue l\'aventure.'],
  ['La dernière surprise est là !', 'Va la récupérer, puis termine la mission.']
];

/* ------------------------------------------------------------------ */
/* Écran d'accueil                                                      */
/* ------------------------------------------------------------------ */
const TBTN = { x: 205, y: 1350, w: 557, h: 173 };
function layoutTitle() {
  const img = $('tImg'); if (!img || !img.naturalWidth) return;
  const iw = img.naturalWidth, ih = img.naturalHeight, w = innerWidth, h = innerHeight;
  const cover = w / h < (iw / ih) * 1.12, sc = cover ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih), dw = iw * sc, dh = ih * sc, ox = (w - dw) / 2, oy = (h - dh) / 2;
  const art = $('tArt'); if (!art.dataset.set) { art.dataset.set = 1; art.style.backgroundImage = 'url(' + img.src + ')'; $('tBg').style.backgroundImage = 'url(' + img.src + ')'; }
  art.style.left = ox + 'px'; art.style.top = oy + 'px'; art.style.width = dw + 'px'; art.style.height = dh + 'px';
  const b = $('tStart'); b.style.left = (ox + TBTN.x * sc) + 'px'; b.style.top = (oy + TBTN.y * sc) + 'px'; b.style.width = (TBTN.w * sc) + 'px'; b.style.height = (TBTN.h * sc) + 'px'; b.style.borderRadius = (TBTN.h * sc / 2) + 'px';
  const cv = $('tSnow'); cv.width = w; cv.height = h;
}
const TitleFx = { on: true, flakes: [], init() { for (let i = 0; i < 70; i++) this.flakes.push({ x: Math.random(), y: Math.random(), r: rnd(1.2, 3.6), v: rnd(.03, .09), p: rnd(0, 6) }); this.loop(); }, loop() { if (!this.on) return; const cv = $('tSnow'), x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = 'rgba(255,255,255,.85)'; const t = performance.now() / 1000; for (const f of this.flakes) { f.y += f.v / 60; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } x.beginPath(); x.arc((f.x + Math.sin(t * .6 + f.p) * .02) * cv.width, f.y * cv.height, f.r, 0, TAU); x.fill(); } requestAnimationFrame(() => this.loop()); } };
function refreshTitle() { const s = loadGame(); const prog = s && s.step > 0; $('tReset').style.display = prog ? 'block' : 'none'; $('tStars').textContent = '⭐ ' + (s ? s.stars : 0); }

/* ------------------------------------------------------------------ */
/* Monde                                                                */
/* ------------------------------------------------------------------ */
function enterWorld(first) {
  setMode(W.mode); W.paused = false; W.active = true; W.setTarget(Math.min(G.step, 3)); setHud(true); setMg(false); setStats(); setObj(OBJ[Math.min(G.step, 3)]);
  const j = $('joyHint'); j.style.display = 'flex'; j.style.opacity = first ? 1 : .0;
  let x = -8, z = 9, yaw = -1.57;
  if (G.step > 0) { const d = DOORS[G.step - 1], n = DOORS[Math.min(G.step, 3)]; x = d.ex; z = d.ez; yaw = d.sy !== undefined ? d.sy : Math.atan2(n.x - x, n.z - z); }
  W.place(x, z, yaw); W.pad.reset(); $('act').onclick = onAct;
  if (first) { introT = [setTimeout(() => { W.say('me', 'Mission Noël : c\'est parti ! 🎅', 3000, { force: true }); }, 900), setTimeout(() => { W.say('girl', 'Suis la flèche dorée… et fais attention où tu marches ! 😏', 4000, { force: true }); }, 4200)]; }
  else { setTimeout(() => W.say('girl', pick(['Allez, direction la suite ! 😄', 'Tu as encore de l\'énergie ? Moi, j\'ai les pieds gelés !']), 3200, { force: true }), 1200); }
}
function onAct() { if (busy || !W || W.paused) return; if (W.inDoor === W.target) runStep(W.target); }

async function runStep(i) {
  if (busy) return; busy = true; W.paused = true; $('act').style.display = 'none'; W.pad.reset(); $('joyHint').style.display = 'none'; Aud.sfx('click');
  await fadeOut(450); introT.forEach(clearTimeout); Say.clear(); let fails = 0, g, res;
  for (; ;) {
    g = FACT[i]({ easy: fails >= 2, fails }); window.__cur = g; setMode(g.mode); setHud(true); setMg(true); setObj(g.obj); resetMiniHud(); setStats();
    if (fails === 2) setTimeout(() => toast('Petit coup de pouce activé ! 🍀', 2600), 1200);
    await fadeIn(500);
    if (i === 3) await countdown(); else await wait(i === 2 ? 400 : 700);
    g.begin(); setTimeout(() => { if (G.active === g.mode) setObj(''); }, 6500); res = await g.done;
    if (res === 'win') { await wait(i === 2 ? 1900 : i === 3 ? 2200 : i === 1 ? 600 : 1500); break; }
    await wait(500); await card({ icon: '😅', title: 'PAS ENCORE !', lines: FAIL[i], btn: 'RÉESSAYER', confetti: false });
    g.dispose(); await fadeOut(350); fails++;
  }
  G.stars += 3 + ((g.S && g.S.stars) || 0);
  await card(VICT[i]); g.dispose(); setHud(false); setMg(false);
  await fadeOut(450); await giftInterlude(i);
  G.step = i + 1; saveGame();
  if (G.step >= 4) { await finalScene(); busy = false; return; }
  enterWorld(false); await fadeIn(600); busy = false;
}

/* ------------------------------------------------------------------ */
/* Interlude : le cadeau emballé (jamais décrit)                        */
/* ------------------------------------------------------------------ */
function makeGiftScene(i) {
  const { scene, cam } = miniBase({ bg: [[0, '#0c1236'], [.6, '#2a2f78'], [1, '#6a4a8a']], fog: [0x1a1f50, .006], light: { hi: 1.1, sky: 0xc8d4ff, ground: 0x7a6a9a, sun: 0xffe8c8, sunI: .7 } });
  const gr = new THREE.Mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshLambertMaterial({ color: 0xe8eeff })); gr.rotation.x = -PI / 2; scene.add(gr);
  const B = new Batch(), L = new Lights(); B.cyl(2.2, .6, 0, .3, 0, 0xc8232c, false); B.cyl(2.35, .18, 0, .7, 0, 0xffd76a, false); B.cyl(2.0, .3, 0, 0, 0, 0xffffff, false);
  treeB(B, L, -6, 0, -4, 6.5, { decor: true, n: 20, bulbs: 40 }); treeB(B, L, 6.5, 0, -5, 7, { decor: true, n: 20, bulbs: 40 }); treeB(B, L, -9.5, 0, -9, 6, { decor: false }); treeB(B, L, 10, 0, -10, 6, { decor: false });
  L.line({ x: -7, y: 8, z: -4 }, { x: 7, y: 8, z: -5 }, 30, 1.5, XMAS);
  for (let k = 0; k < 5; k++) { const x = -12 + k * 6; B.box(5, 7 + (k % 3) * 2, 4, x, 3.5 + (k % 3), -16, [0xc9794a, 0x6a7fb0, 0xd7b25a, 0xb05a5a, 0x7a9a6a][k]); B.put('pyr', x, 7.8 + (k % 3) * 2, -16, 3.6, 2.4, 3.2, 0x3a3a5a, PI / 4); for (let r = 0; r < 3; r++) B.box(.9, 1.1, .1, x - 1, 2.5 + r * 2, -13.9, 0xffe49a), B.box(.9, 1.1, .1, x + 1, 2.5 + r * 2, -13.9, 0xffe49a); }
  scene.add(B.build()); scene.add(L.build(.6, { maxPx: 20 }));
  const gift = makeGift(i, 2.6, 2.1, 2.6, 1.5); gift.position.y = 1.0; scene.add(gift);
  const rays = new THREE.Group(); for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 9), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffe9a0, transparent: true, opacity: .26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.y = 3.3; m.rotation.z = k / 8 * PI; rays.add(m); } rays.position.y = 1.6; scene.add(rays);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd76a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); halo.scale.set(9, 9, 1); halo.position.set(0, 2.4, -.5); scene.add(halo);
  const sp = makeSnow(500, { x: 16, y: 12, z: 12 }, .3); scene.add(sp);
  const sera = makeSera(), girl = makeGirl(); sera.root.position.set(-3.2, 0, 1.6); girl.root.position.set(3.2, 0, 1.6); sera.root.rotation.y = .5; girl.root.rotation.y = -.5; sera.pose = 'cheer'; girl.pose = 'cheer'; sera.setExpr('big', 99); girl.setExpr('happy', 99); scene.add(sera.root, girl.root);
  const sparks = new THREE.BufferGeometry(); const sp3 = new Float32Array(60 * 3); sparks.setAttribute('position', new THREE.BufferAttribute(sp3, 3)); const spts = new THREE.Points(sparks, pointsMat(glowTex, .5, 18, { vc: false, color: 0xffe9a0 })); spts.frustumCulled = false; scene.add(spts);
  function resize() { cam.aspect = G.W / G.H; const land = G.W > G.H * 1.15; const f = fitFront(cam, land ? 5 : 5.2, land ? 9 : 11, 50); const sx = land ? f.dist * Math.tan(cam.fov * PI / 360) * cam.aspect * .45 : 0; cam.position.set(sx, land ? 2.8 : 4.0, f.dist + 1); cam.lookAt(sx, land ? 2.0 : -.9, 0); }
  let t = 0;
  return {
    mode: {
      scene, cam, resize, update(dt) { t += dt; gift.position.y = 1.0 + Math.sin(t * 2.2) * .18; gift.rotation.y += dt * .9; rays.rotation.z += dt * .25; halo.material.opacity = .65 + Math.sin(t * 3) * .15; sera.update(dt, 0); girl.update(dt, 0); updateSnow(sp, dt, new THREE.Vector3(0, 0, 0), t); const p = sparks.attributes.position.array; for (let k = 0; k < 60; k++) { const a = t * .8 + k * .5, r = 1.8 + (k % 7) * .35, h = ((t * .4 + k / 60) % 1); p[k * 3] = Math.cos(a) * r; p[k * 3 + 1] = 1 + h * 5; p[k * 3 + 2] = Math.sin(a) * r * .6; } sparks.attributes.position.needsUpdate = true; }
    }
  };
}
async function giftInterlude(i) {
  const gs = makeGiftScene(i); setMode(gs.mode); setHud(false); setMg(false); Say.clear();
  $('gIcon').textContent = '🎁'; $('gTitle').textContent = 'CADEAU ' + (i + 1) + ' / 4'; $('gText').innerHTML = GIFT_LINES[i].map((l, k) => '<p' + (k === 0 ? ' class="big"' : '') + '>' + l + '</p>').join(''); $('gBtn').textContent = i === 3 ? 'J\'AI MON DERNIER CADEAU !' : 'J\'AI MON CADEAU !';
  confetti($('conf2'), true); await fadeIn(500); Aud.sfx('win'); $('scrGift').classList.add('on');
  await new Promise(r => { $('gBtn').onclick = () => { Aud.sfx('click'); $('scrGift').classList.remove('on'); setTimeout(r, 400); }; });
  await fadeOut(500);
}

/* ------------------------------------------------------------------ */
/* Écran final : 4 cadeaux, feux d'artifice                             */
/* ------------------------------------------------------------------ */
function makeFinalScene() {
  const { scene, cam } = miniBase({ bg: [[0, '#050a24'], [.55, '#1a1f5a'], [1, '#4a3a7a']], fog: [0x141a4a, .004], light: { hi: 1.0, sky: 0xc0ccff, ground: 0x6a5a8a, sun: 0xffe0b8, sunI: .6 } });
  const gr = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshLambertMaterial({ color: 0xe8eeff })); gr.rotation.x = -PI / 2; scene.add(gr);
  const B = new Batch(), L = new Lights(), R = rng(9);
  for (let k = 0; k < 9; k++) { const x = -20 + k * 5, h = 7 + R() * 6; B.box(4.6, h, 4, x, h / 2, -18, [0xc9794a, 0x6a7fb0, 0xd7b25a, 0xb05a5a, 0x7a9a6a][k % 5]); B.put('pyr', x, h + 1.4, -18, 3.3, 2.8, 2.8, 0x2a2a4a, PI / 4); for (let r = 0; r < Math.floor(h / 2.3); r++) for (const s of [-1, 1]) B.box(.9, 1.1, .1, x + s * 1.1, 2 + r * 2.2, -15.95, 0xffe49a); }
  B.cyl(.4, 46, 0, 23, -30, 0x3a3a5a, true); B.cone(3.3, 9, 0, 50, -30, 0x2a3a6a, true);
  for (const [x, z, h] of [[-8, -5, 6.5], [8.5, -6, 7], [-13, -9, 6], [13, -9, 6.5]]) treeB(B, L, x, 0, z, h, { decor: true, n: 22, bulbs: 50 });
  for (let k = 0; k < 4; k++) L.line({ x: -14, y: 6.5 + k * .8, z: -7 - k }, { x: 14, y: 6.5 + k * .8, z: -7 - k }, 40, 2.2, XMAS);
  snowmanB(B, -5.5, 3, .9, .5); snowmanB(B, 5.5, 3, .9, -.5);
  scene.add(B.build()); scene.add(L.build(.65, { maxPx: 22 }));
  const gifts = []; const GP = [-3.9, -1.3, 1.3, 3.9]; for (let i = 0; i < 4; i++) { const g = makeGift(i, 1.7, 1.45, 1.7, 1.25); g.position.set(GP[i], 0, 0); scene.add(g); gifts.push(g); }
  const sera = makeSera(), girl = makeGirl(); sera.root.position.set(-1.9, 0, 3.9); girl.root.position.set(1.9, 0, 3.9); sera.pose = girl.pose = 'cheer'; sera.setExpr('big', 999); girl.setExpr('big', 999); scene.add(sera.root, girl.root);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff6d0, transparent: true, opacity: .95, depthWrite: false })); moon.scale.set(7, 7, 1); moon.position.set(14, 22, -36); scene.add(moon);
  const snow = makeSnow(600, { x: 20, y: 16, z: 14 }, .32); scene.add(snow);
  /* feux d'artifice */
  const N = 14, PER = 54, pos = new Float32Array(N * PER * 3), col = new Float32Array(N * PER * 3), vel = new Float32Array(N * PER * 3), base = new Float32Array(N * PER * 3), life = new Float32Array(N).fill(99), cent = new Float32Array(N * 3);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setAttribute('color', new THREE.BufferAttribute(col, 3)); const fpts = new THREE.Points(fg, pointsMat(glowTex, .6, 26, {})); fpts.frustumCulled = false; scene.add(fpts);
  let fi = 0; const FC = [0xff4d4d, 0xffd76a, 0x66ffa8, 0x66b8ff, 0xff7ad9, 0xffffff];
  function burst(x, y, z) { const b = fi++ % N, c = new THREE.Color(pick(FC)), c2 = new THREE.Color(pick(FC)); life[b] = 0; cent[b * 3] = x; cent[b * 3 + 1] = y; cent[b * 3 + 2] = z; for (let k = 0; k < PER; k++) { const i = (b * PER + k) * 3, th = Math.random() * TAU, ph = Math.acos(rnd(-1, 1)), sp = rnd(4, 8.5); vel[i] = Math.sin(ph) * Math.cos(th) * sp; vel[i + 1] = Math.cos(ph) * sp; vel[i + 2] = Math.sin(ph) * Math.sin(th) * sp * .6; const cc = k % 2 ? c : c2; base[i] = cc.r; base[i + 1] = cc.g; base[i + 2] = cc.b; pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; } Aud.sfx('fw'); }
  let t = 0, next = .4;
  function resize() { cam.aspect = G.W / G.H; const land = G.W > G.H * 1.15; const f = fitFront(cam, land ? 9.6 : 5.1, land ? 9 : 12, 52); const sx = land ? -f.dist * Math.tan(cam.fov * PI / 360) * cam.aspect * .3 : 0; cam.position.set(sx, land ? 3.4 : 4.8, f.dist + 1); cam.lookAt(sx, land ? 2.6 : 7.0, 0); }
  return {
    burst, mode: {
      scene, cam, resize, update(dt) {
        t += dt; next -= dt; if (next <= 0) { next = rnd(.45, 1.0); burst(rnd(-9, 9), rnd(8, 15), rnd(-8, -3)); }
        for (let b = 0; b < N; b++) { if (life[b] > 3) { for (let k = 0; k < PER; k++) { const i = (b * PER + k) * 3; col[i] = col[i + 1] = col[i + 2] = 0; } continue; } life[b] += dt; const f = clamp(1 - life[b] / 2.4, 0, 1); for (let k = 0; k < PER; k++) { const i = (b * PER + k) * 3; vel[i + 1] -= 4.2 * dt; pos[i] += vel[i] * dt; pos[i + 1] += vel[i + 1] * dt; pos[i + 2] += vel[i + 2] * dt; vel[i] *= .985; vel[i + 2] *= .985; col[i] = base[i] * f; col[i + 1] = base[i + 1] * f; col[i + 2] = base[i + 2] * f; } }
        fg.attributes.position.needsUpdate = true; fg.attributes.color.needsUpdate = true;
        gifts.forEach((g, i) => { g.position.y = Math.abs(Math.sin(t * 2.4 + i * .9)) * .5; g.rotation.y = Math.sin(t * 1.3 + i) * .35; });
        sera.update(dt, 0); girl.update(dt, 0); sera.root.rotation.y = .2; girl.root.rotation.y = -.2; updateSnow(snow, dt, new THREE.Vector3(0, 0, 0), t);
      }
    }
  };
}
async function finalScene() {
  const f = makeFinalScene(); setMode(f.mode); setHud(false); setMg(false); Say.clear(); for (let i = 0; i < 3; i++) f.burst(rnd(-7, 7), rnd(8, 14), -5);
  $('fTitle').textContent = 'MISSION NOËL TERMINÉE !'; $('fSub').textContent = 'SERAPHOU, TU AS RÉUSSI !';
  $('fText').innerHTML = '<p>4 défis, 4 cadeaux et une mission accomplie !</p><p>J\'espère que cette petite aventure t\'aura fait sourire autant que j\'ai aimé te la préparer.</p><p style="font-size:1.4em;font-weight:700">Joyeux Noël ❤️</p>';
  $('fBtn').style.display = 'none'; await fadeIn(700); Aud.sfx('win'); $('scrFinal').classList.add('on');
  setTimeout(() => { $('fBtn').style.display = 'inline-block'; }, 6000);
  $('fBtn').onclick = async () => { Aud.sfx('click'); await fadeOut(500); $('scrFinal').classList.remove('on'); clearGame(); G.step = 0; G.stars = 0; await showTitle(); busy = false; };
}

/* ------------------------------------------------------------------ */
/* Démarrage                                                            */
/* ------------------------------------------------------------------ */
async function showTitle() { G.active = null; G.handler = null; setHud(false); Say.clear(); $('scrTitle').classList.remove('off'); TitleFx.on = true; TitleFx.loop(); started = false; refreshTitle(); layoutTitle(); await fadeIn(600); }
async function startAdventure() {
  if (started) return; started = true; Aud.init(); Aud.startMusic(); Aud.sfx('click');
  if (!worldReady) { pendingStart = true; return; }
  launch();
}
async function launch() {
  pendingStart = false; busy = true; $('scrTitle').classList.add('off'); TitleFx.on = false; await wait(550); await fadeOut(300);
  const s = loadGame(); if (s && s.step < 4) { G.step = s.step; G.stars = s.stars || 0; } else { G.step = 0; G.stars = 0; }
  enterWorld(G.step === 0); await fadeIn(700); busy = false;
}
(function boot() {
  const img = $('tImg'); if (img.complete && img.naturalWidth) layoutTitle(); else img.onload = layoutTitle;
  bindSound(); fitRenderer(); requestAnimationFrame(frame); TitleFx.init(); refreshTitle();
  $('tStart').onclick = startAdventure;
  $('tReset').onclick = () => { clearGame(); refreshTitle(); Aud.init(); Aud.sfx('click'); };
  fadeIn(700);
  setTimeout(() => { try { W = buildWorld(); worldReady = true; } catch (e) { console.error(e); } if (pendingStart) launch(); }, 80);
  window.__sera = { G, get W() { return W; }, runStep, enterWorld, giftInterlude, finalScene, makeG1, makeG2, makeG3, makeG4, setMode, startAdventure };
})();
