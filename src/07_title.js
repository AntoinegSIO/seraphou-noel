'use strict';
/* =====================================================================
   Page d'accueil : le vrai Amsterdam du jeu, vu depuis le quai.
   Même moteur, mêmes matériaux, mêmes décors que le monde et les mini-jeux :
   façades à pignons, canal, pont, lampadaires à couronnes, guirlandes, pavés cerclés,
   neige, cadeaux emballés (ceux de l'écran « cadeau »), bonhomme de neige, sapin décoré.
   Le panneau, le bandeau et le bouton restent ceux de l'illustration d'origine (par-dessus).
   ===================================================================== */
const TIT = { iw: 941, ih: 1672 };            /* repère de l'illustration d'origine (les éléments restent calés dessus) */
const TITLE_VIEW = { pos: [46, 2.2, 9.8], tgt: [-20, 3.0, 0.5], fov: 62, drop: .07 };
const TITLE_P = { gd: 13.4, gu: -.8, gs: .75 };
const TS = { built: false, on: false, group: null, mode: null, cam: null, saved: null, t: 0 };

/* cadre de l'illustration dans la fenêtre (même règle qu'avant : couvrir en portrait, tenir entier en paysage) */
function titleBox() {
  const w = innerWidth, h = innerHeight, cover = w / h < (TIT.iw / TIT.ih) * 1.12, sc = cover ? Math.max(w / TIT.iw, h / TIT.ih) : Math.min(w / TIT.iw, h / TIT.ih), dw = TIT.iw * sc, dh = TIT.ih * sc;
  return { sc, dw, dh, ox: (w - dw) / 2, oy: (h - dh) / 2, w, h };
}
/* caméra : cadrage de l'illustration, horizon abaissé par décalage d'objectif (verticales droites) */
function titleCamSet(cam, b) {
  const V = TITLE_VIEW, d = V.drop; cam.fov = V.fov; cam.aspect = TIT.iw / (TIT.ih * (1 + 2 * d)); cam.near = .3; cam.far = 420;
  cam.position.set(V.pos[0], V.pos[1], V.pos[2]); cam.lookAt(V.tgt[0], V.tgt[1], V.tgt[2]);
  cam.setViewOffset(b.dw, b.dh * (1 + 2 * d), -b.ox, -b.oy, b.w, b.h); cam.updateProjectionMatrix();
}

function titleBuild() {
  if (TS.built) return TS; const V = TITLE_VIEW, P = TITLE_P;
  const cp = new THREE.Vector3(V.pos[0], 0, V.pos[2]), tg = new THREE.Vector3(V.tgt[0], 0, V.tgt[2]);
  const f = tg.clone().sub(cp).setY(0).normalize(), r = new THREE.Vector3(-f.z, 0, f.x), face = Math.atan2(-f.x, -f.z);
  const at = (u, d) => ({ x: cp.x + f.x * d + r.x * u, z: cp.z + f.z * d + r.z * u });
  const grp = new THREE.Group(), B = new Batch(), NB = new Batch(), L = new Lights(), anim = [];
  const halo = (x, y, z, s, col, op) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op })); h.scale.set(s, s, 1); h.position.set(x, y, z); grp.add(h); return h; };

  /* --- les trois cadeaux emballés (ceux de l'écran « cadeau », rien d'écrit dessus) --- */
  const gifts = [], GS = P.gs;
  for (const [wi, du, w, h, rot, bow] of [[1, -2.3, 1.75, 1.5, .26, .85], [0, 0, 2.05, 1.8, -.1, .95], [2, 2.35, 1.75, 1.45, -.3, .85]]) {
    const g = makeGift(wi, w * GS, h * GS, w * GS, bow), p = at(P.gu + du * GS, P.gd - (wi === 0 ? .4 : 0)); g.position.set(p.x, 0, p.z); g.rotation.y = face + rot; grp.add(g); gifts.push({ g, base: face + rot, ph: wi * 1.7 });
  }
  const gp = at(P.gu, P.gd);
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa850, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); gl.rotation.x = -PI / 2; gl.position.set(gp.x, .09, gp.z); grp.add(gl); anim.push(t => { gl.material.opacity = .72 + Math.sin(t * 2.1) * .1; }); }
  const hs = [-2.25, 0, 2.3].map((du, i) => { const p = at(P.gu + du * GS, P.gd + .5); return halo(p.x, 1.1 * GS, p.z, 5.2 * GS, [0xff9a58, 0xffc060, 0xffd890][i], .46); });
  anim.push(t => { hs.forEach((h, i) => { h.material.opacity = .42 + Math.sin(t * 2.4 + i * 1.3) * .08; }); });
  /* étincelles qui tournent autour du cadeau central (comme sur l'écran cadeau) */
  const sparks = new THREE.BufferGeometry(), sp3 = new Float32Array(48 * 3); sparks.setAttribute('position', new THREE.BufferAttribute(sp3, 3));
  const spts = new THREE.Points(sparks, pointsMat(glowTex, .42, 16, { vc: false, color: 0xffe9a0 })); spts.frustumCulled = false; grp.add(spts);
  anim.push(t => { for (let k = 0; k < 48; k++) { const a = t * .7 + k * .55, rr = 1.7 + (k % 7) * .34, hh = ((t * .32 + k / 48) % 1); sp3[k * 3] = gp.x + Math.cos(a) * rr * r.x * 1.0 + Math.sin(a) * rr * .45 * f.x; sp3[k * 3 + 1] = .5 + hh * 3.6; sp3[k * 3 + 2] = gp.z + Math.cos(a) * rr * r.z * 1.0 + Math.sin(a) * rr * .45 * f.z; } sparks.attributes.position.needsUpdate = true; });

  /* --- bonhomme de neige, à droite, au bord du quai --- */
  { const p = at(3.6, 17.0); snowmanB(B, p.x, p.z, 1.25, face + .5); }
  /* --- grand sapin décoré, à gauche --- */
  { const p = at(-4.5, 15.5); treeB(B, L, p.x, 0, p.z, 8.5, { decor: true, n: 34, bulbs: 90 }); for (const [du, dd, s, c] of [[-1.6, 1.2, 1.1, 0xd9232d], [1.3, .6, .9, 0x2f8f4e], [-.3, 2.2, .8, 0xffd76a]]) { const q = at(-4.5 + du, 15.5 - dd); B.box(s, s * .85, s, q.x, s * .42, q.z, c, face + du * .3); B.box(s * 1.04, s * .18, s * 1.04, q.x, s * .42, q.z, 0xffffff, face + du * .3); } }

  /* --- poteau « Amsterdam » (derrière les cadeaux, à gauche) --- */
  { const p = at(-1.4, 17.2); B.cyl(.11, 3.5, p.x, 1.75, p.z, 0x5a3820, true); B.box(.4, .1, .4, p.x, 3.55, p.z, 0xf4f8ff);
    const s1 = signMesh('Amsterdam', 2.4, .64, { bg: '#7a4a24', fg: '#fff0c8', stroke: '#2a1608', border: '#e0b060', fs: 74, w: 512, h: 137 }); s1.position.set(p.x - f.x * .06, 2.95, p.z - f.z * .06); s1.rotation.y = face + .1; grp.add(s1);
    B.box(2.46, .7, .08, p.x + f.x * .05, 2.95, p.z + f.z * .05, 0x4a2a12, face + .1); }

  /* --- lanterne posée sur une caisse (premier plan, à droite) --- */
  { const p = at(1.5, 6.9); B.box(1.05, .78, 1.05, p.x, .39, p.z, 0x7a4a24, face + .2); B.box(1.12, .14, 1.12, p.x, .82, p.z, 0xf4f8ff, face + .2);
    B.box(.62, .09, .62, p.x, .93, p.z, 0x2a2a32); NB.box(.46, .62, .46, p.x, 1.3, p.z, 0xffc060);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(.06, .66, .06, p.x + a * .25, 1.3, p.z + b * .25, 0x2a2a32);
    B.box(.64, .07, .64, p.x, 1.66, p.z, 0x2a2a32); B.cone(.44, .24, p.x, 1.82, p.z, 0x2a2a32, true); B.box(.4, .08, .4, p.x, 1.97, p.z, 0xf4f8ff); B.sph(.07, p.x, 2.04, p.z, 0x2a2a32);
    const lg = halo(p.x, 1.3, p.z, 3.4, 0xffb050, .8); anim.push(t => { lg.material.opacity = .72 + Math.sin(t * 7.3) * .06 + Math.sin(t * 12.7) * .04; }); }

  /* --- houx, baies et petits tas de neige (premier plan, à gauche) --- */
  { const p = at(-1.25, 6.1);
    B.sph(.78, p.x, .1, p.z, 0xf6f9ff, .42, .8); B.sph(.5, p.x + r.x * .8 + f.x * .3, .08, p.z + r.z * .8 + f.z * .3, 0xf6f9ff, .45, .8);
    for (let i = 0; i < 7; i++) { const a = face + (i - 3) * .42, lx = p.x + Math.sin(a) * .12 + r.x * (i - 3) * .12, lz = p.z + Math.cos(a) * .12 + r.z * (i - 3) * .12; B.put('sph', lx, .42 + (i % 2) * .07, lz, .36, .045, .13, i % 2 ? 0x1f6a34 : 0x2b8a4c, a + PI / 2 * 0, .22, (i - 3) * .17); }
    for (const [du, dy] of [[-.14, .3], [.1, .42], [-.02, .24]]) B.sph(.085, p.x + r.x * du + f.x * -.2, dy + .06, p.z + r.z * du + f.z * -.2, 0xd9232d); }
  { const p = at(2.6, 10.4); B.sph(.9, p.x, .12, p.z, 0xf6f9ff, .4, .85); B.sph(.55, p.x - r.x * .9, .09, p.z - r.z * .9, 0xf6f9ff, .45, .8); }

  /* --- moulin : tout au bout du canal, ses ailes tournent --- */
  { const wx = -52, wz = -2, k = .8; B.cone(5.5 * k, 14 * k, wx, 14 * k, wz, 0x6a4a40, true); B.cyl(3.2 * k, 20 * k, wx, 10 * k, wz, 0x8a5a48, true); B.cone(3.8 * k, 4 * k, wx, 21 * k, wz, 0x4a3a50, true);
    NB.box(.9, 1.4, .3, wx + 3.2 * k, 6 * k, wz, 0xffd27a);
    const mill = new THREE.Group(); mill.position.set(wx + 3.9 * k, 17 * k, wz); mill.rotation.y = PI / 2; const spin = new THREE.Group(); mill.add(spin);
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.z = i * PI / 2; const bm = new THREE.Mesh(new THREE.BoxGeometry(1.5 * k, 13 * k, .3 * k), new THREE.MeshLambertMaterial({ color: 0xe8dcc4 })); bm.position.y = 6.5 * k; g.add(bm); spin.add(g); }
    grp.add(mill); anim.push((t, dt) => { spin.rotation.z += dt * .55; }); }

  grp.add(B.build()); grp.add(NB.build(new THREE.MeshBasicMaterial({ vertexColors: true }))); grp.add(L.build(.62, { maxPx: 20 }));
  const cam = new THREE.PerspectiveCamera(V.fov, 1, .3, 420);
  TS.group = grp; TS.cam = cam; TS.anim = anim; TS.gifts = gifts; TS.built = true;
  TS.mode = {
    scene: null, cam, resize() { titleCamSet(cam, titleBox()); },
    update(dt) { titleUpdate(dt); }
  };
  return TS;
}

/* animation de la page d'accueil : le monde (eau, ailes, bateaux, fumée, neige, lumières) + les cadeaux qui rebondissent doucement */
function titleUpdate(dt) {
  const w = W; if (!w) return; TS.t += dt; const t = TS.t;
  w.waterTex.offset.x += dt * .004; w.blades.rotation.z += dt * .5; w.refl.material.opacity = .5 + Math.sin(G.time * 2) * .08; w.lights.material.uniforms.size.value = .7 + Math.sin(G.time * 3.1) * .08;
  for (const b of w.boats) { b.position.x += b.userData.v * dt; if (b.position.x > XE + 4) b.position.x = XW - 4; if (b.position.x < XW - 4) b.position.x = XE + 4; }
  { const sp = w.smoke.geometry.attributes.position.array; for (let i = 0; i < 30; i++) { const q = ((G.time * .22 + i / 30) % 1); sp[i * 3] = w.chimney.x + Math.sin(i * 2.3 + q * 3) * (.4 + q * 1.2) + q * 1.5; sp[i * 3 + 1] = w.chimney.y + q * 9; sp[i * 3 + 2] = w.chimney.z + Math.cos(i * 1.7) * .3; } w.smoke.geometry.attributes.position.needsUpdate = true; }
  const cp = TS.cam.position; updateSnow(w.snow, dt, cp, G.time); updateSnow(w.snow2, dt, cp, G.time); w.sky.position.copy(cp);
  w.lights.material.uniforms.op.value = .88 + Math.sin(G.time * 3.1) * .08 + Math.sin(G.time * 7.3) * .04;
  TS.gifts.forEach((o, i) => { const k = Math.max(0, Math.sin(t * 2.0 + o.ph)); o.g.position.y = k * k * .16; o.g.rotation.y = o.base + Math.sin(t * .9 + o.ph) * .05; });
  for (const a of TS.anim) a(t, dt);
}

/* affiche / retire la scène 3D sous le panneau */
function titleShow() {
  if (!W || !worldReady) return; titleBuild(); if (TS.on) return; TS.on = true; TS.t = 0;
  TS.saved = { p: W.p.root.visible, g: W.g.root.visible, beam: W.beam.visible, ring: W.ring.visible, arrow: W.arrow.visible };
  W.p.root.visible = W.g.root.visible = false; W.beam.visible = W.ring.visible = W.arrow.visible = false;
  TS.mode.scene = W.scene; W.scene.add(TS.group); setMode(TS.mode); requestAnimationFrame(() => requestAnimationFrame(() => { if (TS.on) $('scrTitle').classList.add('live'); }));
}
function titleHide() {
  if (!TS.on) return; TS.on = false; W.scene.remove(TS.group); const s = TS.saved; if (s) { W.p.root.visible = s.p; W.g.root.visible = s.g; W.beam.visible = s.beam; W.ring.visible = s.ring; W.arrow.visible = s.arrow; }
  $('scrTitle').classList.remove('live');
}
