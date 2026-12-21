'use strict';
/* =====================================================================
   Épreuve 3 : Cadeau mystère — la maison d'Amsterdam vue en coupe
   4 pièces visibles d'un coup, on touche les objets pour les inspecter.
   ===================================================================== */
function makeG3(opt) {
  opt = opt || {};
  const { scene, cam } = miniBase({ bg: [[0, '#0a0f2e'], [.5, '#1a2766'], [1, '#4d4c8c']], fog: null, light: { hi: 1.0, sky: 0xfff0dc, ground: 0x8a6a6a, sun: 0xffe8c8, sunI: .5, sx: 3, sy: 18, sz: 30 } });
  const RW = 9, RH = 4.5, ZB = -2.6, DEP = 4.4;
  const R = [], items = [], wr = {}, fires = [], GR = 3, GX = -2.0;
  const rr = rng(23);
  /* ---------- textures ---------- */
  const rep = (t, a, b) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); return c; };
  const papers = [
    canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#efdcae'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8b878'; x.fillRect(0, 0, 8, h); x.fillRect(32, 0, 8, h); x.fillStyle = '#b8323f'; x.fillRect(14, 0, 3, h); x.fillRect(46, 0, 3, h); }, { repeat: true }),
    canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8fb6cc'; x.lineWidth = 2; for (let r = 0; r < 4; r++) { const y = r * 16; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let k = 0; k < 3; k++) { const px = (r % 2 ? 16 : 0) + k * 32; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + 16); x.stroke(); } } }, { repeat: true }),
    canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#244a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9a24a'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.moveTo(a, b - 7); x.lineTo(a + 7, b); x.lineTo(a, b + 7); x.lineTo(a - 7, b); x.fill(); } x.fillStyle = '#2f5c48'; x.fillRect(0, 31, w, 2); }, { repeat: true }),
    canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#5a6fb8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3b0'; for (const [a, b, s] of [[10, 12, 3], [40, 8, 2], [26, 34, 3], [52, 44, 2], [8, 54, 2]]) { x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); } x.fillStyle = '#6c82cc'; x.fillRect(0, 0, 4, h); x.fillRect(32, 0, 4, h); }, { repeat: true })];
  const floors = [
    canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#b07a44'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a4a22'; x.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); for (let k = 0; k < 2; k++) { const px = (i / 32 % 2 ? 40 : 90) + k * 64; x.beginPath(); x.moveTo(px % 128, i); x.lineTo(px % 128, i + 32); x.stroke(); } } }, { repeat: true }),
    canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f3efe4'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a86c0'; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); }, { repeat: true }),
    canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#7a4a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a2a14'; x.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { repeat: true }),
    canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { repeat: true })];
  const winTex = canvasTex(64, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a4a'); g.addColorStop(1, '#3a4a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { x.globalAlpha = .5 + rr() * .5; x.fillRect(rr() * 62, rr() * 62, 2, 2); } x.globalAlpha = 1; x.fillStyle = '#ffd98a'; x.fillRect(8, 44, 5, 6); x.fillRect(44, 36, 5, 6); });
  /* ---------- pièces ---------- */
  const DECO = [new Batch(), new Batch(), new Batch(), new Batch()];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); R.push(g); scene.add(g);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), new THREE.MeshLambertMaterial({ map: rep(papers[i], RW / 4, RH / 4) })); w.position.set(0, RH / 2, ZB); g.add(w);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(RW, DEP), new THREE.MeshLambertMaterial({ map: rep(floors[i], i === 1 ? 5 : 4, i === 1 ? 5 : 2) })); f.rotation.x = -PI / 2; f.position.set(0, .01, ZB + DEP / 2); g.add(f);
    const d = DECO[i]; d.box(RW, .3, .12, 0, .15, ZB + .06, 0xf4ede0); d.box(RW, .1, .16, 0, 4.4, ZB + .08, 0x5a3a20);
  }
  function win(i, x, y, w, h, curt) {
    const g = R[i], m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: winTex })); m.position.set(x, y, ZB + .03); g.add(m);
    const d = DECO[i]; d.box(w + .3, .15, .2, x, y + h / 2 + .07, ZB + .1, 0xf4ede0); d.box(w + .3, .15, .2, x, y - h / 2 - .07, ZB + .1, 0xf4ede0); d.box(.15, h, .2, x - w / 2 - .07, y, ZB + .1, 0xf4ede0); d.box(.15, h, .2, x + w / 2 + .07, y, ZB + .1, 0xf4ede0); d.box(.08, h, .12, x, y, ZB + .09, 0xf4ede0); d.box(w, .08, .12, x, y, ZB + .09, 0xf4ede0);
    if (curt) for (const s of [-1, 1]) { d.box(.55, h + .5, .22, x + s * (w / 2 + .1), y - .1, ZB + .2, curt); d.box(.2, h + .4, .2, x + s * (w / 2 - .05), y - .1, ZB + .26, curt - 0x101010); }
  }
  /* ---------- fabrique d'objets cliquables ---------- */
  function mk(r, name, x, y, z, fn, hit, msgs, o) {
    o = o || {}; const g = new THREE.Group(); g.position.set(x, y, z); const b = new Batch(); fn(b, g); g.add(b.build());
    const hb = new THREE.Mesh(new THREE.BoxGeometry(hit[0], hit[1], hit[2] || 1.4), invisMat()); hb.position.set(o.hx || 0, hit[1] / 2 + (o.hy || 0), 0); g.add(hb);
    g.userData.it = { name, room: r, x: x + (o.hx || 0), y, msgs: msgs || [], gift: !!o.gift, wig: 0, act: o.act || null, hb, hing: g.userData.hing || [], vol: hit[0] * hit[1] * (hit[2] || 1.4) };
    R[r].add(g); items.push(g); return g;
  }
  function hinge(g, px, py, pz, axis, to, fn) {
    const n = new THREE.Group(); n.position.set(px, py, pz); const b = new Batch(); fn(b); n.add(b.build()); g.add(n);
    (g.userData.hing = g.userData.hing || []).push({ n, axis, to, cur: 0, tgt: 0 }); return n;
  }
  const M = {
    tree: ['Un sapin magnifique ! Mais ce n\'est pas lui que je cherche…', 'Des boules, des guirlandes… et aucun paquet.'],
    sofa: ['Un canapé tout moelleux. Je m\'assois cinq minutes ? …Non. Mission !', 'Rien sous les coussins. J\'ai vérifié.'],
    cushion: ['Un coussin rouge. Doux, mais pas emballé.', 'Idéal pour une bataille de coussins… plus tard.'],
    fire: ['Un bon feu de cheminée ! Chaud, mais pas ce que je cherche.', 'Je ne vais pas fouiller dans les flammes quand même…'],
    frame: ['Un tableau de bonhomme de neige. Très ressemblant, ma foi.', 'Le portrait de famille : Monsieur Glaçon. Rien derrière.'],
    pizza: ['Une part de pizza froide. Pas un cadeau, mais tentant !', 'De la pizza à Noël ? Pourquoi pas… mais non.'],
    duck: ['Un canard en plastique ! Suspect… mais pas un cadeau.', 'COIN COIN. Ce n\'est pas ce que je cherche.'],
    fridge: ['Le frigo : un bout de fromage et c\'est tout. Pas de cadeau.', 'Il fait froid là-dedans… et il n\'y a rien.'],
    jars: ['Des bocaux de bonbons ! Aucun n\'est emballé en cadeau.', 'Des bonbons, des bonbons… mais pas de paquet.'],
    carrot: ['Des carottes… pour le renne du Père Noël, sûrement.', 'Des carottes. Pas de cadeau là-dedans.'],
    pot: ['Une casserole qui mijote. Ça sent bon, mais ce n\'est pas ça.', 'De la soupe ! Pas un cadeau, en tout cas.'],
    cone: ['Un cône de chantier sur la table ?! Pourquoi ? Mystère.', 'Les travaux de Noël, sûrement.'],
    cheese: ['Un énorme fromage. Très hollandais, mais pas ce que je cherche.', 'Miam, du fromage ! Mais ce n\'est pas un cadeau.'],
    oven: ['Des biscuits au four ! Chauds, dorés… et pas emballés.', 'Ça sent bon… mais pas de cadeau là-dedans.'],
    shelf: ['Des livres, des livres, des livres… Rien d\'emballé ici.', 'Une jolie bibliothèque ! Mais aucun paquet.'],
    banana: ['Une banane entre les livres ?! Quel drôle de marque-page.', 'Une banane. Très nourrissante, très peu emballée.'],
    chair: ['Un fauteuil douillet. Pas de cadeau en vue.', 'Je m\'y installerais bien avec un bon livre…'],
    plant: ['Une plante verte. Elle est vraie ? …Elle ne répond pas.', 'Rien dans le pot. Juste de la terre.'],
    lamp: ['Une lampe de bureau. Ça éclaire, mais ça ne cache rien.', 'Pas de cadeau sous l\'abat-jour.'],
    globe: ['Un globe ! Je cherche Amsterdam… la voilà ! Mais pas de cadeau.', 'Le monde entier est là, sauf mon cadeau.'],
    desk: ['Un bureau bien rangé. Trop bien rangé, même.', 'Des papiers… aucun paquet cadeau.'],
    bed: ['Un grand lit tout bien fait. Rien sur le matelas.', 'Hmm, j\'ai regardé sur le lit : rien.'],
    teddy: ['Un ours en peluche. Il me regarde bizarrement…', 'Un câlin à l\'ours ! Mais pas de paquet.'],
    ward: ['L\'armoire : des manteaux, des écharpes… et rien d\'autre.', 'Pas de cadeau dans les manteaux.'],
    dresser: ['Une commode et une petite lampe. Les tiroirs sont vides.', 'Rien dans la commode, à part de la poussière.'],
    curtain: ['Derrière le rideau : la fenêtre, et la neige qui tombe.', 'Il neige dehors ! Mais pas de cadeau ici.']
  };
  /* ================= SALON ================= */
  mk(0, 'tree', -3.3, 0, -1.5, (b, g) => { b.cyl(.55, .5, 0, .25, 0, 0x8a2a2a); const L = new Lights(); treeB(b, L, 0, .4, 0, 3.6, { decor: true, n: 24, bulbs: 50 }); g.add(L.build(.42, { maxPx: 13 })); }, [2.4, 4.2, 2.2], M.tree);
  mk(0, 'sofa', -.2, 0, -1.7, (b) => { b.box(3.5, .7, 1.5, 0, .45, 0, 0x2f6f5a); b.box(3.5, 1.2, .45, 0, 1.2, -.55, 0x2a6350); b.box(.45, 1.0, 1.5, -1.55, .85, 0, 0x265a48); b.box(.45, 1.0, 1.5, 1.55, .85, 0, 0x265a48); b.box(1.4, .3, 1.0, -.65, .95, .1, 0x3f8a70); b.box(1.4, .3, 1.0, .65, .95, .1, 0x3f8a70); for (const sx of [-1.5, 1.5]) b.box(.25, .2, .25, sx, .1, .6, 0x3a2418); }, [3.6, 1.9, 1.6], M.sofa);
  mk(0, 'cushion', -1.25, 1.12, -1.35, (b) => { b.box(.75, .75, .3, 0, .38, 0, 0xd9232d, .3, -.15, 0); b.sph(.1, 0, .38, .18, 0xffd76a); }, [1.0, 1.0, .8], M.cushion);
  mk(0, 'fire', 3.3, 0, -2.1, (b, g) => {
    b.box(2.5, 3.2, .9, 0, 1.6, 0, 0x9a6a58); b.box(1.5, 1.5, .3, 0, .95, .45, 0x1a1210); b.box(2.9, .28, 1.2, 0, 3.3, .15, 0x5a3418);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) b.box(.7, .3, .1, -.8 + i * .8, .5 + j * .7 + (i % 2) * .1, .47, 0x8a5a48);
    b.cyl(.13, 1.2, -.3, .25, .55, 0x4a2a14); b.cyl(.13, 1.2, .3, .25, .6, 0x5a3418); b.cone(.4, .9, 0, .85, .55, 0xff8a1a, true); b.cone(.24, .65, .22, .78, .55, 0xffd23a, true); b.cone(.26, .7, -.26, .78, .55, 0xff5a1a, true);
    for (const x of [-.9, .2, 1.0]) { b.cyl(.1, .4, x, 3.62, .1, 0xfff3d6, true); b.sph(.06, x, 3.9, .1, 0xffd23a); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .75 })); gl.scale.set(3.4, 2.6, 1); gl.position.set(0, 1.0, .9); g.add(gl); fires.push(gl);
  }, [2.6, 3.4, 1.6], M.fire);
  mk(0, 'frame', -.2, 2.95, ZB + .1, (b) => { b.box(1.7, 1.3, .14, 0, 0, 0, 0xc9a24a); b.box(1.4, 1.0, .1, 0, 0, .05, 0x9ecbe8); b.sph(.34, 0, -.2, .1, 0xf6f9ff); b.sph(.24, 0, .24, .1, 0xf6f9ff); b.cone(.05, .3, .0, .24, .36, 0xff7a1a, true); b.cyl(.2, .06, 0, .46, .1, 0x1a1a1f); }, [1.8, 1.4, .5], M.frame, { hy: -.7 });
  mk(0, 'pizza', -.9, .74, -.3, (b) => { b.cyl(.55, .06, 0, .03, 0, 0xf1c56a); for (const [x, z] of [[-.2, .1], [.15, -.15], [.2, .2], [-.1, -.2]]) b.cyl(.09, .08, x, .09, z, 0xd9232d, true); }, [1.2, .6, 1.2], M.pizza);
  mk(0, 'duck', .5, .74, -.3, (b) => { b.sph(.32, 0, .3, 0, 0xffd21a, .85); b.sph(.2, .14, .62, 0, 0xffd21a); b.put('cone6', .36, .6, 0, .1, .22, .1, 0xff7a1a, 0, 0, -PI / 2); b.sph(.04, .22, .7, .1, 0x111111); }, [.9, .9, .9], M.duck);
  { const d = DECO[0]; d.box(2.8, .14, 1.5, -.2, .66, -.3, 0x9a6a38); for (const sx of [-1.2, 1.2]) for (const sz of [-.55, .55]) d.box(.16, .62, .16, -.2 + sx, .31, -.3 + sz, 0x6a4018); d.put('cyl', -.2, .02, .1, 2.6, .03, 1.5, 0x9c2a3a); d.box(.5, .9, .3, 1.55, .5, -2.4, 0x7a2434); }
  /* ================= CUISINE ================= */
  mk(1, 'fridge', -3.6, 0, -1.9, (b, g) => {
    b.box(1.7, 3.4, .14, 0, 1.7, -.55, 0xdfe6ec); b.box(.12, 3.4, 1.2, -.79, 1.7, 0, 0xe8eef4); b.box(.12, 3.4, 1.2, .79, 1.7, 0, 0xe8eef4); b.box(1.7, .12, 1.2, 0, 3.4, 0, 0xe8eef4); b.box(1.7, .12, 1.2, 0, .06, 0, 0xe8eef4);
    for (const y of [1.0, 2.0]) b.box(1.5, .06, 1.0, 0, y, 0, 0xcfe8f0); b.cyl(.34, .3, -.1, 1.17, 0, 0xf3b21a); b.box(.3, .3, .3, .4, 2.2, 0, 0xd9232d); b.sph(.18, -.4, 2.18, .0, 0x58c870);
    hinge(g, -.85, 0, .62, 'y', -1.75, (hb) => { hb.box(1.7, 3.4, .1, .85, 1.7, 0, 0xf2f5f8); hb.box(.1, 1.1, .14, 1.45, 2.4, .1, 0x7a8490); hb.box(.28, .28, .06, .5, 3.0, .08, 0xd9232d); hb.box(.28, .28, .06, .9, 2.6, .08, 0x2f8bd0); });
  }, [1.8, 3.5, 1.4], M.fridge, { act: 'open' });
  mk(1, 'carrot', -2.3, 0, -.1, (b) => { b.box(1.0, .5, .7, 0, .25, 0, 0xc89a60); for (let i = 0; i < 6; i++) { b.put('cone6', -.35 + i * .14, .72, 0, .1, .6, .1, 0xff7a1a, 0, .25 * (i - 2.5) * .3, .4 - i * .16); b.sph(.07, -.35 + i * .14, 1.05, .05, 0x2f9a4a); } }, [1.2, 1.2, .9], M.carrot);
  { const d = DECO[1]; d.box(2.6, 1.2, 1.3, -1.3, .6, -1.9, 0xc89a60); d.box(2.7, .1, 1.4, -1.3, 1.25, -1.9, 0xf4ede0); d.box(.9, .06, .7, -1.8, 1.31, -1.9, 0x8a94a0); d.cyl(.04, .5, -1.35, 1.55, -2.15, 0xaaaaaa); }
  win(1, -1.3, 2.7, 1.9, 1.4, 0xd9232d);
  mk(1, 'jars', 1.2, 3.25, ZB + .3, (b) => { b.box(2.8, .12, .6, 0, 0, 0, 0x6a3c1a); const c = [0xd9232d, 0xffd76a, 0x58c870, 0xf06bb0, 0x5ab4ff, 0xff9a3a]; for (let i = 0; i < 6; i++) { const h = .55 + (i % 3) * .12; b.cyl(.22, h, -1.15 + i * .46, h / 2 + .06, 0, c[i]); b.cyl(.15, .1, -1.15 + i * .46, h + .11, 0, 0xffffff); } }, [3.0, 1.0, .8], M.jars);
  { const d = DECO[1]; d.box(2.9, .12, 1.7, 1.0, 1.08, -.7, 0xf4ede0); d.box(2.5, .08, 1.5, 1.0, 1.0, -.7, 0xc89a60); for (const sx of [-1.2, 1.2]) for (const sz of [-.6, .6]) d.box(.14, 1.0, .14, 1.0 + sx, .5, -.7 + sz, 0x8a5a2a); }
  mk(1, 'pot', .05, 1.1, -.7, (b, g) => { b.cyl(.42, .5, 0, .25, 0, 0x7a7a86); b.cyl(.46, .08, 0, .54, 0, 0x9a9aa6); for (let i = 0; i < 4; i++) b.sph(.06, (i - 1.5) * .1, .8 + (i % 2) * .15, 0, 0xffffff); }, [1.0, 1.2, 1.0], M.pot);
  mk(1, 'cone', 1.0, 1.1, -.7, (b) => { b.cone(.28, .75, 0, .4, 0, 0xff6a1a); b.box(.7, .07, .7, 0, .04, 0, 0xff6a1a); b.cyl(.2, .08, 0, .35, 0, 0xffffff); b.cyl(.14, .08, 0, .55, 0, 0xffffff); }, [.9, 1.0, .9], M.cone);
  mk(1, 'cheese', 1.95, 1.1, -.7, (b) => { b.cyl(.45, .5, 0, .25, 0, 0xf3b21a); b.cyl(.47, .1, 0, .08, 0, 0xd9232d); b.cyl(.47, .1, 0, .42, 0, 0xd9232d); b.sph(.07, .2, .52, .1, 0xc98a10); }, [1.0, 1.0, 1.0], M.cheese);
  mk(1, 'oven', 3.5, 0, -1.9, (b, g) => {
    b.box(1.9, 1.5, 1.3, 0, .75, 0, 0x4a4a52); b.box(2.0, .1, 1.4, 0, 1.55, 0, 0xcfd4da); for (const [x, z] of [[-.5, -.3], [.5, -.3], [-.5, .3], [.5, .3]]) b.cyl(.2, .04, x, 1.62, z, 0x222222); b.box(1.5, 2.0, .8, 0, 2.5, -.2, 0x8a94a0); b.box(.6, 1.0, .6, 0, 3.4, -.3, 0x6a7480); b.box(1.5, .7, .06, 0, .7, .66, 0x2a1408);
    b.box(.34, .1, .34, -.35, .55, .62, 0xc98a40); b.box(.34, .1, .34, .35, .55, .62, 0xc98a40);
    hinge(g, 0, .3, .68, 'x', 1.5, (hb) => { hb.box(1.6, .95, .08, 0, .5, 0, 0x2a2a30); hb.box(1.1, .5, .02, 0, .55, .05, 0x7a5a3a); hb.box(1.4, .06, .1, 0, .98, .08, 0xcfd4da); });
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); gl.scale.set(2.2, 1.6, 1); gl.position.set(0, .7, .9); g.add(gl); g.userData.glow = gl;
  }, [2.0, 1.7, 1.4], M.oven, { act: 'open' });
  /* ================= BIBLIOTHÈQUE ================= */
  const bcols = [0xd9232d, 0x2f6fd0, 0x2f8f4e, 0xf5c400, 0x8a3a8a, 0xff8a1a, 0x1a8a9a, 0xe8e0d0, 0x5a3a2a], sr = rng(11);
  mk(2, 'shelf', -2.1, 0, -2.3, (b) => {
    b.box(4.8, 4.1, .15, 0, 2.05, -.3, 0x4a2a14); b.box(.22, 4.1, .8, -2.4, 2.05, 0, 0x5a3418); b.box(.22, 4.1, .8, 2.4, 2.05, 0, 0x5a3418); b.box(4.9, .2, .8, 0, 4.1, 0, 0x5a3418);
    for (let r = 0; r < 4; r++) { b.box(4.6, .14, .8, 0, .3 + r * 1.0, 0, 0x6a4020); let x = -2.15; while (x < 2.15) { const w = .18 + sr() * .2, h = .55 + sr() * .3; if (r === 1 && x > .75 && x < 1.55) { x = 1.6; continue; } b.box(w, h, .55, x + w / 2, .38 + r * 1.0 + h / 2, 0, bcols[Math.floor(sr() * bcols.length)]); x += w + .02; } }
  }, [4.9, 4.2, 1.0], M.shelf);
  mk(2, 'banana', -1.3, 1.46, -2.2, (b) => { b.put('tor', 0, .2, 0, .3, .3, .3, 0xf6d51a, 0, 0, 0); b.sph(.06, -.27, .2, 0, 0x4a3a10); }, [1.0, 1.0, .8], M.banana, { hy: -.1 });
  mk(2, 'chair', -2.3, 0, -.5, (b) => { b.box(1.9, .5, 1.5, 0, .55, 0, 0xb04030); b.box(1.9, 1.3, .4, 0, 1.2, -.6, 0xa03828); b.box(.4, .8, 1.5, -.9, .85, 0, 0x903020); b.box(.4, .8, 1.5, .9, .85, 0, 0x903020); b.box(1.3, .25, 1.0, 0, .85, .1, 0xc85040); for (const sx of [-.8, .8]) b.box(.15, .35, .15, sx, .17, .6, 0x3a2418); }, [2.0, 1.9, 1.7], M.chair);
  mk(2, 'plant', .95, 0, -1.9, (b) => { b.cyl(.45, .8, 0, .4, 0, 0xc86a3a); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.put('sph', Math.cos(a) * .4, 1.2 + (i % 3) * .3, Math.sin(a) * .4, .3, .8, .18, 0x2f9a4a, a, .2, 0); } }, [1.2, 2.2, 1.2], M.plant);
  { const d = DECO[2]; d.box(2.7, .15, 1.4, 2.95, 1.2, -1.6, 0x7a4a22); for (const sx of [-1.2, 1.2]) d.box(.18, 1.2, 1.2, 2.95 + sx, .6, -1.6, 0x5a3418); d.box(2.2, .9, .1, 2.95, .75, -2.15, 0x5a3418); d.box(.8, .06, .6, 3.4, 1.3, -1.5, 0xf4f0e0); d.put('cyl', -2.2, .02, -.3, 2.6, .03, 1.5, 0x6a1f2e); }
  win(2, 2.95, 3.0, 1.7, 1.4, 0x8a2a3a);
  mk(2, 'lamp', 2.1, 1.28, -1.7, (b, g) => { b.cyl(.28, .06, 0, .03, 0, 0x2f6a4a); b.cyl(.04, .8, 0, .45, 0, 0xaaaaaa); b.cone(.34, .32, 0, .92, 0, 0xffd76a); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd98a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); gl.scale.set(2.2, 2.2, 1); gl.position.set(0, .8, .2); g.add(gl); }, [.9, 1.4, .9], M.lamp);
  mk(2, 'globe', 3.75, 1.28, -1.6, (b) => { b.sph(.4, 0, .7, 0, 0x2f6fd0); b.sph(.41, .1, .75, .06, 0x2f8f4e, .55, .6); b.cyl(.04, .35, 0, .22, 0, 0xc9a24a); b.cyl(.25, .06, 0, .03, 0, 0xc9a24a); }, [1.0, 1.3, 1.0], M.globe);
  mk(2, 'desk', 2.95, 0, -1.5, (b) => { b.box(.1, .1, .1, 0, 0, 0, 0x5a3418); }, [2.9, 1.3, 1.5], M.desk);
  /* ================= CHAMBRE ================= */
  mk(3, 'bed', -2.1, 0, -1.3, (b, g) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(.2, 1.0, .2, sx * 1.95, .5, sz * 1.15, 0x5a3418);
    b.box(4.2, .5, 2.6, 0, 1.25, 0, 0x7a4a22); b.box(4.0, .35, 2.5, 0, 1.65, 0, 0xf4ede0); b.box(3.0, .18, 2.6, .55, 1.9, .05, 0xc8323c); b.box(3.0, .08, 2.65, .55, 1.99, .05, 0xf4ede0, 0, 0, 0);
    b.box(.2, 2.2, 2.6, -2.05, 1.7, 0, 0x5a3418); b.box(.9, .3, .9, -1.55, 2.0, -.5, 0xffffff); b.box(.9, .3, .9, -1.55, 2.0, .6, 0xffffff);
    b.box(.06, .95, 2.6, -2.07, .5, 0, 0xb8323f); b.box(.06, .95, 2.6, 2.07, .5, 0, 0xb8323f);
    b.box(4.14, .95, .07, 0, .52, 1.31, 0xb8323f); b.box(4.14, .1, .09, 0, .09, 1.32, 0xf4ede0);
  }, [4.3, 2.6, 2.7], M.bed);
  mk(3, 'teddy', -.5, 2.0, -.2, (b) => { b.sph(.38, 0, .38, 0, 0xb5733a); b.sph(.28, 0, .88, 0, 0xc5834a); for (const s of [-1, 1]) { b.sph(.11, s * .2, 1.12, 0, 0xb5733a); b.sph(.13, s * .36, .5, .1, 0xb5733a); b.sph(.05, s * .1, .92, .24, 0x111111); } b.sph(.09, 0, .82, .26, 0xe8c9a0); b.sph(.04, 0, .85, .33, 0x222222); b.put('cone6', 0, .62, .15, .22, .1, .08, 0xd9232d, 0, 0, PI / 2); }, [1.0, 1.4, .9], M.teddy);
  mk(3, 'ward', 1.6, 0, -1.8, (b, g) => {
    b.box(2.3, 3.7, .12, 0, 1.85, -.5, 0x3a2418); b.box(.12, 3.7, 1.1, -1.12, 1.85, 0, 0x6a4020); b.box(.12, 3.7, 1.1, 1.12, 1.85, 0, 0x6a4020); b.box(2.5, .2, 1.2, 0, 3.75, 0, 0x5a3418); b.box(2.3, .12, 1.1, 0, .06, 0, 0x5a3418);
    for (let i = 0; i < 5; i++) b.box(.22, 1.4 + (i % 2) * .3, .18, -.8 + i * .4, 2.2 - (i % 2) * .1, .0, [0x2f6fd0, 0xb8323f, 0x2f8f4e, 0x8a3a8a, 0xf5c400][i]);
    for (const s of [-1, 1]) hinge(g, s * 1.15, 0, .55, 'y', s * 1.9, (hb) => { hb.box(1.15, 3.6, .1, -s * .575, 1.8, 0, 0x8a5a2a); hb.box(.9, 1.4, .04, -s * .575, 2.5, .06, 0x9a6a38); hb.box(.9, 1.4, .04, -s * .575, 1.0, .06, 0x9a6a38); hb.sph(.07, -s * .15, 1.8, .1, 0xd9b24a); });
  }, [2.5, 3.8, 1.3], M.ward, { act: 'open' });
  mk(3, 'dresser', 3.7, 0, -2.0, (b, g) => { b.box(1.5, 1.1, .9, 0, .55, 0, 0x8a5a2a); for (let i = 0; i < 3; i++) { b.box(1.3, .28, .06, 0, .22 + i * .33, .47, 0x9a6a38); b.sph(.05, 0, .22 + i * .33, .52, 0xd9b24a); } b.cyl(.2, .05, .35, 1.12, 0, 0xffffff); b.cyl(.04, .55, .35, 1.4, 0, 0xcccccc); b.cone(.28, .3, .35, 1.75, 0, 0xff9ac0); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb0d0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .7 })); gl.scale.set(1.8, 1.8, 1); gl.position.set(.35, 1.75, .2); g.add(gl); }, [1.6, 2.0, 1.1], M.dresser);
  win(3, -2.1, 3.1, 1.6, 1.3, 0);
  mk(3, 'curtain', -2.1, 3.1, ZB + .25, (b) => { for (const s of [-1, 1]) { b.box(.55, 1.9, .24, s * 1.05, 0, 0, 0xe8a0b8); b.box(.2, 1.8, .22, s * .85, 0, .05, 0xd890a8); } b.box(2.8, .1, .2, 0, .98, .05, 0x5a3418); }, [2.8, 2.0, .6], M.curtain);
  { const d = DECO[3]; d.put('cyl', 1.0, .02, -.3, 2.6, .03, 1.5, 0x5a86c0); }
  /* le cadeau : on n'en voit qu'un tout petit coin de papier qui dépasse sous le lit (aucun halo, aucune flèche) */
  const gift = mk(3, 'gift', -3.15, 0, .2, (b, g) => {
    const pm = new THREE.MeshToonMaterial({ map: wrapTex(1), gradientMap: toonGrad, side: THREE.DoubleSide }), rb = tm(0xffd76a);
    const sh = new THREE.Shape(); sh.moveTo(-.2, 0); sh.lineTo(.26, 0); sh.lineTo(.08, .46); sh.lineTo(-.2, .3); sh.closePath();
    const pc = new THREE.Mesh(new THREE.ShapeGeometry(sh), pm); pc.rotation.set(-.3, .12, 0); g.add(pc);
    const rib = mesh(g, BOX(.07, .22, .012), rb, .06, .15, .035); rib.rotation.set(-.3, .12, .12);
  }, [.9, .8, .8], [], { gift: true });
  const fullGift = makeGift(1, .95, .85, .85, 1.1); fullGift.position.set(-3.0, 0, .55); fullGift.visible = false; R[3].add(fullGift);
  { const GL = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); GL.scale.set(3.2, 3.2, 1); GL.position.set(0, .5, .2); fullGift.add(GL); wr.glow = GL; }
  DECO.forEach((d, i) => R[i].add(d.build()));
  /* guirlandes lumineuses dans chaque pièce */
  for (let i = 0; i < 4; i++) { const l = new Lights(); l.line({ x: -4.4, y: 4.15, z: ZB + .3 }, { x: 4.4, y: 4.15, z: ZB + .3 }, 22, .4, XMAS); R[i].add(l.build(.4, { maxPx: 12 })); }
  /* ---------- décor extérieur (fixe) ---------- */
  { const B = new Batch(), L = new Lights(), ST = new Lights();
    const nb = ['#3b4a8a', '#4a3a7a', '#2f4a7a', '#523a6a', '#34466f'].map(c => parseInt(c.slice(1), 16));
    for (let k = -9; k <= 9; k++) { const w = 6 + rr() * 2, h = 14 + rr() * 14, x = k * 7.2; B.box(w, h, 3, x, h / 2 - 1, -9, nb[(k + 9) % 5]); B.box(w * .7, .8, 3.2, x, h - 1 + .4, -9, 0xf4f8ff); for (let r = 0; r < Math.floor(h / 3.2); r++) for (const dx of [-1.6, 1.6]) if (rr() < .55) B.box(.9, 1.3, .2, x + dx, 1.8 + r * 3.2, -7.4, rr() < .6 ? 0xffd98a : 0x24305f); }
    for (let i = 0; i < 160; i++) ST.add(rnd(-50, 50), rnd(8, 60), -40, 0xffffff);
    scene.add(B.build()); const sp = ST.build(.5, { maxPx: 6 }); scene.add(sp);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 80), new THREE.MeshLambertMaterial({ color: 0x6f7fae })); g.rotation.x = -PI / 2; g.position.set(0, -.95, -20); scene.add(g);
    const mn = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff3c8, transparent: true, depthWrite: false })); mn.scale.set(9, 9, 1); mn.position.set(-14, 30, -30); scene.add(mn);
  }
  /* ---------- façade, toit à pignon et disposition (portrait : 4 étages, paysage : 2×2) ---------- */
  const S = { running: false, won: false, t: 0, wrong: 0, empty: 0, seen: new Set(), hintLv: 0, land: null, focus: 0, idle: 0, gt: 6, pranked: false };
  let shell = null;
  function buildShell(land) {
    if (shell) { scene.remove(shell); shell.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    shell = new THREE.Group(); const B = new Batch(), L = new Lights();
    const cols = land ? 2 : 1, rows = land ? 2 : 4, GAP = .7, W = cols * RW + (cols - 1) * GAP, top = rows * RH, zc = ZB + DEP / 2, fz = ZB + DEP + .12;
    for (let r = 0; r <= rows; r++) { B.box(W + .8, .3, DEP + .2, 0, r * RH - .15, zc, 0x6a4a30); B.box(W + .9, .14, .14, 0, r * RH + .02, fz, 0xf4ede0); L.line({ x: -W / 2 + .2, y: r * RH + .2, z: fz + .06 }, { x: W / 2 - .2, y: r * RH + .2, z: fz + .06 }, Math.round(W * 2.4), .22, XMAS); }
    for (const s of [-1, 1]) { B.box(.4, top + .3, DEP + .2, s * (W / 2 + .2), top / 2, zc, 0x9a4a3a); for (let y = .3; y < top; y += .6) B.box(.42, .05, DEP + .22, s * (W / 2 + .2), y, zc, 0x7a3326); for (let r = 0; r <= rows; r++) B.box(.55, .2, DEP + .3, s * (W / 2 + .2), r * RH, zc, 0xf4ede0); }
    if (land) { B.box(GAP, top, DEP + .2, 0, top / 2, zc, 0x8a4030); for (let r = 0; r <= rows; r++) B.box(GAP + .15, .2, DEP + .3, 0, r * RH, zc, 0xf4ede0); }
    B.box(W + 1.9, .7, DEP + 1.2, 0, -.6, zc + .3, 0x5a5a66); B.box(W + 2.0, .16, DEP + 1.3, 0, -.2, zc + .3, 0xf4f8ff); B.box(W + 1.0, .24, DEP + .5, 0, top + .1, zc, 0xf4f8ff);
    for (let c = 0; c < cols; c++) {
      const cx = land ? (c ? 1 : -1) * (RW / 2 + GAP / 2) : 0, gw = RW + .6, wd = [gw, gw * .84, gw * .62, gw * .4, gw * .2], hs = [1.0, .85, .85, .75, .6]; let y = top + .22;
      for (let k = 0; k < 5; k++) { B.box(wd[k], hs[k], 1.2, cx, y + hs[k] / 2, ZB + .7, k % 2 ? 0xa85a44 : 0x9a4a3a); B.box(wd[k] + .2, .14, 1.3, cx, y + hs[k] + .07, ZB + .7, 0xf4ede0); B.box(wd[k] + .1, .12, 1.3, cx, y + hs[k] + .2, ZB + .7, 0xf4f8ff); L.line({ x: cx - wd[k] / 2, y: y + hs[k] + .3, z: ZB + 1.4 }, { x: cx + wd[k] / 2, y: y + hs[k] + .3, z: ZB + 1.4 }, Math.max(4, Math.round(wd[k] * 2.2)), .12, XMAS); y += hs[k] + .2; }
      B.box(1.0, .6, .1, cx, top + 1.5, ZB + 1.33, 0xffd98a); B.box(.12, .62, .14, cx, top + 1.5, ZB + 1.36, 0xf4ede0); B.box(1.1, .1, .16, cx, top + 1.2, ZB + 1.4, 0xf4ede0);
      B.cone(.2, .9, cx, y + .45, ZB + .7, 0xc9a24a, true); B.sph(.18, cx, y + 1.0, ZB + .7, 0xffd76a); B.box(.14, .14, 1.8, cx + 1.4, y - 1.3, ZB + 1.6, 0x5a3418); B.cyl(.03, 1.2, cx + 1.4, y - 1.95, ZB + 2.4, 0x333333);
    }
    for (const s of [-1, 1]) { const x = s * (W / 2 + 1.5); B.cyl(.09, 3.6, x, .9, ZB + 3.0, 0x2a2a30); B.box(.5, .5, .5, x, 2.9, ZB + 3.0, 0xffe9a0); B.box(.65, .1, .65, x, 3.22, ZB + 3.0, 0xf4f8ff); L.add(x, 2.9, ZB + 3.3, 0xffe9a0); }
    shell.add(B.build()); shell.add(L.build(.5, { maxPx: 15 })); scene.add(shell);
  }
  function layout() {
    const land = G.W > G.H * 1.12; if (land === S.land) return; S.land = land;
    R.forEach((r, i) => r.position.set(land ? (i % 2 ? 1 : -1) * (RW / 2 + .35) : 0, (land ? (i >> 1) : i) * RH, 0));
    buildShell(land); const rows = land ? 2 : 4, yMin = -.95, yMax = rows * RH + 5.2;
    S.bw = land ? 2 * RW + 3.4 : RW + 3.4; S.bh = yMax - yMin; S.cy = (yMin + yMax) / 2 + S.bh * .02; S.dirty = true;
  }
  function resize() {
    cam.aspect = G.W / G.H; cam.fov = 32; layout(); const tv = Math.tan(cam.fov * PI / 360), th = tv * cam.aspect;
    S.dist = Math.max(S.bw / 2 / th, S.bh / 2 * 1.04 / tv); cam.updateProjectionMatrix(); if (S.sM) { S.sM.pos.copy(standPos(S.sM.room, S.sM.x, new THREE.Vector3())); S.gM.pos.copy(standPos(S.gM.room, S.gM.x, new THREE.Vector3())); S.sM.mv = S.gM.mv = null; }
  }
  /* ---------- personnages ---------- */
  const sera = makeSera(), girl = makeGirl(); sera.root.scale.setScalar(.92); girl.root.scale.setScalar(.92); scene.add(sera.root, girl.root);
  const P = new THREE.Vector3();
  const standPos = (room, x, out) => out.set(R[room].position.x + x, R[room].position.y, R[room].position.z + .75);
  const mover = (c, room, x) => { const m = { c, room, x, pos: standPos(room, x, new THREE.Vector3()), mv: null, arrive: null }; c.root.position.copy(m.pos); return m; };
  const sM = S.sM = mover(sera, 0, -1.6), gM = S.gM = mover(girl, 0, 2.6); girl.root.rotation.y = -.3; sera.root.rotation.y = .2;
  function go(m, room, x, hop) {
    const to = standPos(room, clamp(x, -4.0, 4.0), new THREE.Vector3()), from = m.pos.clone(), dy = Math.abs(to.y - from.y), dist = Math.hypot(to.x - from.x, to.z - from.z);
    m.mv = { from, to, t: 0, dur: dy > .1 ? .8 : hop ? .5 : Math.max(.28, dist / 7), arc: dy > .1 ? 1.6 + dy * .15 : hop ? .9 : 0 }; m.room = room; m.x = to.x - R[room].position.x;
    if (m === sM && m.mv.arc) Aud.sfx('boing'); m.c.face(Math.atan2(to.x - from.x, 1.1), 1, 1);
  }
  function stepMover(m, dt) {
    const v = m.mv; if (v) { v.t += dt; const k = clamp(v.t / v.dur, 0, 1), e = k * k * (3 - 2 * k); m.pos.lerpVectors(v.from, v.to, e); m.pos.y += Math.sin(PI * k) * v.arc; m.c.update(dt, v.arc ? .3 : 1); if (k >= 1) { m.mv = null; m.pos.copy(v.to); const f = m.arrive; m.arrive = null; if (f) f(); } } else m.c.update(dt, 0);
    m.c.root.position.copy(m.pos);
  }
  const snowF = makeSnow(150, { x: 16, y: 26, z: 3 }, .2); scene.add(snowF);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGrad })); ball.visible = false; scene.add(ball);
  /* ---------- logique ---------- */
  let resolve; const done = new Promise(r => resolve = r);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v3 = new THREE.Vector3();
  function pickAt(px, py) {
    ndc.set(px / G.W * 2 - 1, -(py / G.H) * 2 + 1); ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects(items.map(g => g.userData.it.hb), false); let best = null;
    if (hits.length) { for (const h of hits) { const g = h.object.parent; if (!best || g.userData.it.vol < best.userData.it.vol) best = g; } return best; }
    let bd = 34; for (const g of items) { g.userData.it.hb.getWorldPosition(v3); v3.project(cam); const d = Math.hypot((v3.x * .5 + .5) * G.W - px, (-v3.y * .5 + .5) * G.H - py); if (d < bd) { bd = d; best = g; } } return best;
  }
  const TEASE = ['Alors, on cherche ? 😏', 'Moi ? Je ne sais pas du tout où il est ! 😇', 'Un indice ? Non, trop facile ! 🤭', 'Je ne dirai rien… même sous la torture de chatouilles ! 🤐'];
  const EMPTY = ['Rien ici… juste de l\'air ! 🌬️', 'Hmm, ça ne ressemble pas à un cadeau, ça. 🤔', 'Même la poussière a l\'air innocente… 🧹', 'Tu tapes dans le vide, Seraphou ! 😄'];
  function say(w, t, ms, o) { return Say.say(w, t, w === 'me' ? sera.root : girl.root, ms || 2800, 2.5, o); }
  function fx(txt) { const v = new THREE.Vector3(); girl.root.getWorldPosition(v); v.y += 2.2; const q = worldToScreen(v, cam); if (q.z < 1) floatText(txt, q.x, q.y); }
  const HINTS = ['Observe bien les petits détails du décor… 🧐', 'Un bout de papier cadeau, ça se remarque quand on regarde de près ! 👀', 'Moi ? Je ne sais rien du tout, hein ! 😇', 'Prends ton temps et fouille chaque pièce, de haut en bas ! 🏠'];
  function hint() { const t = HINTS[S.hintLv % HINTS.length]; S.hintLv++; say('girl', t, 3600, { force: true }); girl.setExpr('smug', 2); S.idle = 0; }
  function interact(g) {
    const it = g.userData.it; it.wig = .6; S.seen.add(it.name); S.idle = 0; sera.face(Math.atan2((it.x + R[it.room].position.x - sM.pos.x) * .5, 1), 1, 1);
    if (it.gift) { found(g); return; }
    Aud.sfx('pop'); S.wrong++; if (it.hing.length) { it.hing.forEach(h => h.tgt = h.to); it.openT = 2.8; }
    if (it.name === 'ward' && !S.pranked) { prank(g); return; }
    sera.setExpr(Math.random() < .5 ? 'wink' : 'smug', 1.2); if (S.wrong % 3 === 1) say('me', pick(it.msgs), 2900);
    if (S.wrong % 8 === 0) hint();
  }
  function prank(g) {
    S.pranked = true; const it = g.userData.it, wx = R[3].position.x + 1.6; S.prank = 1.2; gM.mv = null; gM.arrive = null; gM.pos.set(wx, R[3].position.y, R[3].position.z - .9); girl.root.position.copy(gM.pos); girl.face(0, 1, 1);
    setTimeout(() => { if (S.won) return; say('girl', 'BOUH ! 👻', 1800, { replace: true }); girl.pose = 'cheer'; girl.setExpr('big', 1.6); sera.setExpr('open', 1.6); setTimeout(() => { if (!S.won) say('me', 'AAAH ! 😱', 1800, { force: true }); }, 400); go(sM, 3, wx - 3.0, true); setTimeout(() => { girl.pose = 'swing'; go(gM, 3, 2.4, true); S.prank = 0; }, 900); }, 600);
  }
  function snowball() { S.ball = { t: 0, from: gM.pos.clone().add(new THREE.Vector3(0, 1.9, 0)) }; girl.setExpr('smug', 1.4); girl.throwT = .5; }
  function found(g) {
    if (S.won) return; S.won = true; S.running = false; Aud.sfx('win'); sera.pose = 'cheer'; sera.setExpr('big', 9); girl.pose = 'cheer'; girl.setExpr('big', 9); S.foundAt = G.time; g.visible = false; fullGift.visible = true; S.giftObj = fullGift;
    say('me', 'LE VOILÀ ! 🎁', 2600, { replace: true }); go(gM, 3, 1.4); setTimeout(() => resolve('win'), 500);
  }
  function tapAt(p) {
    if (!S.running) return; const g = pickAt(p.x, p.y); if (!g) { S.empty++; if (S.empty % 5 === 0) say('me', pick(EMPTY), 2400); return; } const it = g.userData.it; S.idle = 0;
    let tx = it.x + (sM.x <= it.x ? -1.5 : 1.5); if (tx < -4 || tx > 4) tx = it.x + (tx < -4 ? 1.5 : -1.5); tx = clamp(tx, -4, 4);
    go(sM, it.room, tx); sM.arrive = () => interact(g);
  }
  function girlTick(dt) {
    if (!S.running || S.won || S.prank || gM.mv || S.ball) return; S.gt -= dt; if (S.gt > 0) return; S.gt = rnd(14, 20); const k = Math.random();
    if (k < .35) { let r = Math.floor(Math.random() * 4); if (r === sM.room) r = (r + 1) % 4; go(gM, r, rnd(-3, 3)); gM.arrive = () => { girl.pose = 'wave'; girl.setExpr('smug', 1.6); setTimeout(() => { if (!S.won) girl.pose = 'swing'; }, 1500); if (Math.random() < .5) say('girl', pick(TEASE), 2800); else fx('😏'); }; }
    else if (k < .6 && S.t > 20) snowball();
    else { girl.setExpr(Math.random() < .5 ? 'wink' : 'smug', 1.6); fx(pick(['😏', '😇', '🤭'])); }
  }
  const camLook = new THREE.Vector3();
  const api = {
    obj: 'Un cadeau est caché : observe bien, puis touche !',
    mode: {
      scene, cam, resize, handler: { down() { }, move() { }, up(p, tap) { if (tap) tapAt(p); } },
      update(dt) {
        S.t += dt; stepMover(sM, dt); stepMover(gM, dt); P.copy(sM.pos); girlTick(dt);
        if (S.running) { S.idle += dt; if (S.idle > 32) hint(); }
        if (S.ball) { const b = S.ball; b.t += dt / .85; const k = clamp(b.t, 0, 1); v3.copy(sM.pos).y += 1.5; ball.visible = true; ball.position.lerpVectors(b.from, v3, k); ball.position.y += Math.sin(PI * k) * 1.4; if (k >= 1) { ball.visible = false; S.ball = null; Aud.sfx('splat'); sera.setExpr('angry', 1.3); say('me', 'Hé ! ❄️😤 Tu vas me le payer !', 2600, { replace: true }); girl.pose = 'cheer'; girl.setExpr('big', 1.4); setTimeout(() => { if (!S.won) girl.pose = 'swing'; }, 1100); } }
        for (const g of items) {
          const it = g.userData.it; if (it.wig > 0) { it.wig -= dt; g.rotation.z = Math.sin(it.wig * 40) * .1 * it.wig; g.scale.setScalar(1 + Math.sin(it.wig * 20) * .05 * it.wig); } else { g.rotation.z = 0; g.scale.setScalar(1); }
          if (it.openT > 0) { it.openT -= dt; if (it.openT <= 0) it.hing.forEach(h => h.tgt = 0); }
          for (const h of it.hing) { h.cur += (h.tgt - h.cur) * Math.min(1, dt * 9); h.n.rotation[h.axis] = h.cur; if (g.userData.glow) g.userData.glow.material.opacity = clamp(Math.abs(h.cur / h.to), 0, 1) * .9; }
        }
        fires.forEach(f => f.material.opacity = .65 + Math.sin(S.t * 13) * .12 + Math.sin(S.t * 7.3) * .1);
        if (S.won && S.giftObj) { const k = clamp((G.time - S.foundAt) / 1.2, 0, 1); S.giftObj.position.y = k * 1.5 + Math.sin(S.t * 5) * .08 * k; S.giftObj.rotation.y += dt * 3; wr.glow.material.opacity = .9 * k; S.focus = damp(S.focus, 1, 2.5, dt); }
        
        // caméra : la maison entière, qui se rapproche du cadeau quand on le trouve
        const f = S.focus; (S.giftObj || gift).getWorldPosition(v3); const d = S.dist * (1 - (S.land ? .38 : .5) * f), cx = lerp(0, v3.x, f), cy = lerp(S.cy, v3.y + .6, f);
        cam.position.set(cx, cy + d * .1, d); cam.lookAt(cx, cy, 0);
        updateSnow(snowF, dt, new THREE.Vector3(cx, -1, 3), S.t);
        if (S.running) miniHud({ a: '🔎 ' + S.seen.size });
      }
    },
    begin() { S.running = true; say('girl', 'Un cadeau s\'est caché quelque part dans la maison… ouvre l\'œil ! 👀', 3800, { force: true }); },
    done, dispose() { Say.clear(); resetMiniHud(); }
  };
  resize(); api.win = () => { if (!S.won) found(gift); }; api.S = S; api.P = P; api.sera = sera; api.girl = girl; api.cam = cam; api.items = items; api.tap = tapAt; api.pickAt = pickAt; api.interact = interact; api.R = R; api.sM = sM; api.gM = gM;
  return api;
}
