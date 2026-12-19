'use strict';
/* =====================================================================
   Personnages 3D cartoon : Seraphou, sa copine, lutins + objets
   ===================================================================== */
const EXPR = {
  happy: { smile: 1, open: 0, frown: 0, brow: 0, bR: 0, eye: 1 },
  big: { smile: 0, open: 1, frown: 0, brow: .03, bR: 0, eye: .7, ow: 1.25, oh: .8 },
  open: { smile: 0, open: 1, frown: 0, brow: .09, bR: 0, eye: 1.25, ow: .7, oh: 1.1 },
  bad: { smile: 0, open: 0, frown: 1, brow: -.02, bR: .38, eye: .85 },
  smug: { smile: 1, open: 0, frown: 0, brow: .02, bR: -.2, eye: .8, asym: 1 },
  wink: { smile: 1, open: 0, frown: 0, brow: 0, bR: 0, eye: 1, wink: 1 },
  angry: { smile: 0, open: 0, frown: 1, brow: -.03, bR: .6, eye: .8 }
};
function mesh(parent, geo, mat, x, y, z, sx, sy, sz) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx !== undefined) m.scale.set(sx, sy, sz); if (parent) parent.add(m); return m; }
const SPH = (r, w, h) => new THREE.SphereGeometry(r, w || 16, h || 12);
const CYL = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 14);
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const BLACK = tm(0x16120f), WHITE = tm(0xffffff);

const PEOPLE = {
  sera: { kind: 'sera', scale: .86, skin: 0xf1c5a1, hair: 0x1c1511, top: 0x17181d, topDark: 0x2c2e36, jeans: 0x1c2848, legR: .165, legX: .2, foot: 0x9da3ae, toe: 0xc7ccd6, sole: 0xf3f3f3, laces: 0xffffff },
  girl: { kind: 'girl', scale: .84, skin: 0xf5d0b5, hair: 0xa65a2e, hair2: 0xc47a3f, top: 0x1b1c22, topDark: 0x33343c, jeans: 0x1f2d4e, legR: .21, legX: .21, foot: 0xf2f2f6, toe: 0xffffff, sole: 0xdadde6, laces: 0xb8bcc8 },
  elf: { kind: 'elf', scale: .52, skin: 0xf2c8a6, hair: 0x6b3a1e, top: 0x2e9e4e, topDark: 0xc8232c, jeans: 0xc8232c, legR: .17, legX: .17, foot: 0x5a3418, toe: 0x7a4a24, sole: 0x3a2210, laces: 0x5a3418 }
};

function buildPerson(cfg) {
  const P = { root: new THREE.Group(), kind: cfg.kind, ph: 0, t: rnd(0, 6), expr: 'happy', exprT: 0, blinkT: rnd(1, 4), pose: 'swing', pants: 0, squat: 0, throwT: 0, aL: { x: 0, z: 0 }, aR: { x: 0, z: 0 }, lean: 0 };
  const model = P.model = new THREE.Group(); model.scale.setScalar(cfg.scale); P.root.add(model);
  const hips = P.hips = new THREE.Group(); hips.position.y = .8; model.add(hips);
  const skin = tm(cfg.skin), hairM = tm(cfg.hair), topM = tm(cfg.top), jeansM = tm(cfg.jeans);
  const isElf = cfg.kind === 'elf', isGirl = cfg.kind === 'girl', isSera = cfg.kind === 'sera';

  /* jambes */
  P.legs = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(s * cfg.legX, 0, 0); hips.add(pv);
    const L = { pv };
    if (isSera) { L.skinLeg = mesh(pv, CYL(.115, .1, .78, 10), skin, 0, -.39, 0); L.boxer = mesh(pv, CYL(.172, .17, .3, 10), tm(0xd62839), 0, -.17, 0); }
    L.jeans = mesh(pv, CYL(cfg.legR, cfg.legR * .96, .78, 12), jeansM, 0, -.39, 0);
    // pied
    const sh = new THREE.Group(); pv.add(sh);
    mesh(sh, BOX(.3, .075, .6), tm(cfg.sole), 0, -.765, .08);
    mesh(sh, BOX(.28, .2, .5), tm(cfg.foot), 0, -.65, .07);
    if (isSera) { mesh(sh, BOX(.27, .2, .26), tm(cfg.foot), 0, -.5, -.03); mesh(sh, BOX(.19, .03, .2), tm(cfg.laces), 0, -.545, .1); mesh(sh, BOX(.26, .11, .2), tm(cfg.toe), 0, -.71, .26); mesh(sh, BOX(.2, .03, .08), tm(0xffffff), 0, -.46, -.06); }
    else { mesh(sh, BOX(.25, .1, .2), tm(cfg.toe), 0, -.69, .26); mesh(sh, BOX(.18, .03, .2), tm(cfg.laces), 0, -.55, .1); }
    if (isElf) { mesh(sh, SPH(.09, 8, 6), tm(0xffd54a), 0, -.68, .42); }
    P.legs.push(L);
  }
  /* bassin (jean) */
  P.waist = mesh(hips, CYL(.43, .435, .3, 16), jeansM, 0, .02, 0, 1, 1, .72);
  if (isSera) { P.boxerWaist = mesh(hips, CYL(.385, .39, .26, 16), tm(0xd62839), 0, .0, 0, 1, 1, .72); mesh(P.boxerWaist, CYL(.395, .395, .05, 16), tm(0xffffff), 0, .1, 0); }

  /* buste */
  const torso = P.torso = new THREE.Group(); hips.add(torso);
  mesh(torso, CYL(.37, .42, .82, 18), topM, 0, .4, 0, 1, 1, .72);
  if (!isElf) {
    mesh(torso, BOX(.035, .8, .02), tm(cfg.topDark), 0, .4, .305);             // fermeture
    if (isSera) { mesh(torso, BOX(.2, .035, .02), tm(cfg.topDark), -.12, .55, .3, 1, 1, 1).rotation.z = -.35; mesh(torso, BOX(.2, .035, .02), tm(cfg.topDark), .12, .55, .3).rotation.z = .35; mesh(torso, new THREE.TorusGeometry(.27, .09, 8, 18), topM, 0, .83, -.03).rotation.x = PI / 2; mesh(torso, SPH(.24, 10, 8), topM, 0, .78, -.2, 1, 1, .8); mesh(torso, BOX(.02, .1, .02), WHITE, -.06, .7, .31); mesh(torso, BOX(.02, .1, .02), WHITE, .06, .7, .31); }
    else { mesh(torso, BOX(.16, .02, .02), tm(cfg.topDark), -.18, .62, .3); mesh(torso, new THREE.TorusGeometry(.26, .08, 8, 18), topM, 0, .83, 0).rotation.x = PI / 2; }
  } else { mesh(torso, CYL(.43, .43, .1, 16), tm(0xffffff), 0, .05, 0, 1, 1, .72); mesh(torso, CYL(.28, .3, .12, 14), tm(0xc8232c), 0, .84, 0, 1, 1, .85); for (let i = 0; i < 3; i++)mesh(torso, SPH(.05, 8, 6), tm(0xffd54a), 0, .55 - i * .17, .3); }

  if (!isElf) { /* écharpe de Noël */
    const scM = tm(0xc8232c), swM = tm(0xffffff);
    mesh(torso, new THREE.TorusGeometry(.3, .105, 8, 20), scM, 0, .88, 0, 1, 1, .8).rotation.x = PI / 2;
    const tail = new THREE.Group(); tail.position.set(.15, .66, .29); tail.rotation.z = .1; torso.add(tail);
    mesh(tail, BOX(.17, .5, .07), scM, 0, 0, 0); mesh(tail, BOX(.175, .06, .075), swM, 0, -.1, 0); mesh(tail, BOX(.175, .06, .075), swM, 0, .08, 0); mesh(tail, BOX(.17, .07, .09), swM, 0, -.26, 0);
    mesh(torso, SPH(.13, 8, 6), scM, .15, .82, .27);
    for (const a of [-1.0, -.35, .35, 1.0]) mesh(torso, BOX(.1, .06, .08), swM, Math.sin(a) * .31, .88, Math.cos(a) * .24).rotation.y = a;
  }
  /* bras */
  P.arms = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(s * .5, .68, 0); torso.add(pv);
    mesh(pv, CYL(.12, .105, .62, 10), topM, 0, -.3, 0); mesh(pv, SPH(.125, 10, 8), skin, 0, -.66, 0);
    if (isSera) mesh(pv, CYL(.113, .113, .05, 10), tm(cfg.topDark), 0, -.57, 0);
    P.arms.push(pv);
  }
  if (isGirl) { // petite fleur dans la main droite
    const f = P.flower = new THREE.Group(); f.position.set(0, -.72, .08); P.arms[1].add(f);
    mesh(f, CYL(.012, .012, .26, 5), tm(0x3c9a50), 0, .1, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(f, SPH(.06, 6, 5), tm(i % 2 ? 0xf29bc8 : 0xffffff), Math.cos(a) * .06, .26, Math.sin(a) * .06, 1, .5, 1); }
    mesh(f, SPH(.035, 6, 5), tm(0xffd54a), 0, .27, 0);
  }

  /* tête */
  const head = P.head = new THREE.Group(); head.position.set(0, 1.23, 0); hips.add(head);
  mesh(head, SPH(.42, 22, 16), skin, 0, 0, 0, 1, 1.02, .96);
  for (const s of [-1, 1]) { mesh(head, SPH(.07, 8, 6), skin, s * .41, -.02, 0, .6, 1, .9); if (isElf) mesh(head, new THREE.ConeGeometry(.12, .5, 6), skin, s * .52, .05, 0).rotation.z = -s * (PI / 2 + .35); }
  if (isSera) {
    const cap = mesh(head, new THREE.SphereGeometry(.45, 20, 14, 0, TAU, 0, PI * .56), hairM, 0, .0, -.03); cap.rotation.x = -.3;
    for (const f of [[-.2, .27, .37, .35], [0, .31, .4, 0], [.2, .27, .37, -.35], [-.35, .13, .3, .6], [.35, .13, .3, -.6]]) mesh(head, BOX(.2, .1, .11), hairM, f[0], f[1], f[2]).rotation.z = f[3];
    mesh(head, BOX(.09, .22, .22), hairM, -.4, .02, -.02); mesh(head, BOX(.09, .22, .22), hairM, .4, .02, -.02);
    // barbe légère
    const st = tm(0x3a2a22); mesh(head, SPH(.07, 8, 6), st, 0, -.31, .35, 1.4, .8, .6); mesh(head, BOX(.2, .03, .02), st, 0, -.12, .4);
    const jaw = new THREE.MeshBasicMaterial({ color: 0x2b1e18, transparent: true, opacity: .22 }); mesh(head, new THREE.SphereGeometry(.425, 14, 8, 0, TAU, PI * .62, PI * .3), jaw, 0, 0, 0, 1, 1.02, .97);
  }
  if (isGirl) {
    const cap = mesh(head, new THREE.SphereGeometry(.46, 20, 14, 0, TAU, 0, PI * .62), hairM, 0, .0, -.03); cap.rotation.x = -.18;
    mesh(head, SPH(.45, 14, 12), hairM, 0, -.52, -.27, 1, 1.35, .6);
    const h2 = tm(cfg.hair2);
    for (const s of [-1, 1]) { const st = mesh(head, CYL(.085, .07, .9, 8), s > 0 ? hairM : h2, s * .36, -.62, .1); st.rotation.z = s * .04; mesh(head, SPH(.07, 8, 6), s > 0 ? hairM : h2, s * .365, -1.07, .1); }
    mesh(head, BOX(.012, .14, .02), tm(0x6d3516), 0, .385, .15).rotation.x = .5; // raie
    mesh(head, BOX(.2, .08, .08), hairM, -.2, .27, .36).rotation.z = .45; mesh(head, BOX(.2, .08, .08), hairM, .2, .27, .36).rotation.z = -.45;
  }
  if (isElf) {
    const hat = new THREE.Group(); hat.position.set(0, .26, 0); head.add(hat); hat.rotation.z = -.15;
    mesh(hat, new THREE.ConeGeometry(.43, .95, 12), tm(0xc8232c), 0, .45, 0); mesh(hat, new THREE.TorusGeometry(.4, .07, 6, 14), WHITE, 0, .02, 0).rotation.x = PI / 2; mesh(hat, SPH(.1, 8, 6), WHITE, .02, .95, 0);
  }
  /* visage */
  const eyeM = tm(0x1a1411);
  P.eyes = []; P.brows = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * .15, .04, .385); head.add(eg);
    mesh(eg, SPH(.06, 10, 8), eyeM, 0, 0, 0, 1, 1.35, .55); mesh(eg, SPH(.02, 6, 5), WHITE, .02, .035, .03);
    P.eyes.push(eg);
    const br = mesh(head, BOX(.14, .03, .02), isElf ? tm(0x6b3a1e) : hairM, s * .15, .16, .39); P.brows.push(br);
    if (isGirl || isElf) mesh(head, new THREE.CircleGeometry(.07, 10), new THREE.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: .4 }), s * .25, -.09, .36).rotation.y = s * .5;
  }
  mesh(head, SPH(.035, 6, 5), tm(isGirl ? 0xe8aa90 : 0xdba383), 0, -.04, .405);
  const mouth = P.mouth = new THREE.Group(); mouth.position.set(0, -.15, .385); head.add(mouth);
  const mouthM = tm(0x7a2230);
  P.smile = mesh(mouth, new THREE.TorusGeometry(.075, .014, 6, 14, PI), mouthM, 0, .03, 0); P.smile.rotation.z = PI;
  P.frown = mesh(mouth, new THREE.TorusGeometry(.065, .014, 6, 14, PI), mouthM, 0, -.04, 0); P.frown.visible = false;
  P.open = mesh(mouth, SPH(.07, 10, 8), tm(0x5a1018), 0, -.01, -.01, 1, .9, .3); P.open.visible = false;
  P.tongue = mesh(mouth, SPH(.04, 8, 6), tm(0xe8607a), 0, -.045, .005, 1.2, .6, .3); P.tongue.visible = false;

  /* ombre */
  const sh = P.shadow = new THREE.Mesh(new THREE.CircleGeometry(.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3, depthWrite: false })); sh.rotation.x = -PI / 2; sh.position.y = .03; P.root.add(sh);

  /* --- API --- */
  P.setExpr = function (n, t) { this.expr = n; this.exprT = t || 0; this._applyExpr(); };
  P._applyExpr = function () {
    const e = EXPR[this.expr] || EXPR.happy;
    this.smile.visible = !!e.smile; this.frown.visible = !!e.frown; this.open.visible = !!e.open; this.tongue.visible = !!e.open && e.ow > 1;
    this.smile.rotation.z = PI + (e.asym ? .22 : 0); if (e.open) this.open.scale.set(.07 * (e.ow || 1) / .07 * 1, .9 * (e.oh || 1), .3);
    this.brows[0].position.y = this.brows[1].position.y = .16 + e.brow; this.brows[0].rotation.z = -e.bR; this.brows[1].rotation.z = e.bR; if (e.asym) { this.brows[1].position.y += .05; }
    this._eyeBase = e.eye; this._wink = e.wink;
  };
  P._applyExpr();
  P.setPants = function (l) {
    if (cfg.kind !== 'sera') return; this.pants = l;
    const top = -.4 * l, len = .78 - .4 * l;
    for (const L of this.legs) { L.jeans.scale.set(1 + .35 * l, len / .78, 1 + .35 * l); L.jeans.position.y = top - len / 2; L.jeans.visible = true; }
    this.waist.position.y = .02 - .52 * l; this.waist.scale.set(1 + .1 * l, 1, .72);
  };
  P.setPants(0);
  P.update = function (dt, speed) {
    speed = speed || 0; this.t += dt; this.ph += dt * (4 + speed * 8);
    if (this.exprT > 0) { this.exprT -= dt; if (this.exprT <= 0) this.setExpr('happy'); }
    this.blinkT -= dt; let blink = 1; if (this.blinkT < 0) { blink = .1; if (this.blinkT < -.13) this.blinkT = rnd(2, 5); }
    const eb = this._eyeBase || 1; this.eyes[0].scale.y = eb * blink; this.eyes[1].scale.y = (this._wink ? .1 : eb * blink);
    const sw = Math.sin(this.ph) * .78 * speed;
    const pantsPen = 1 - this.pants * .45;
    this.legs[0].pv.rotation.x = this.pose === 'sit' ? -1.4 : sw * pantsPen; this.legs[1].pv.rotation.x = this.pose === 'sit' ? -1.4 : -sw * pantsPen;
    let tl = { x: sw * .9, z: 0 }, tr = { x: -sw * .9, z: 0 };
    switch (this.pose) {
      case 'hold': tl = { x: -.95, z: -.28 }; tr = { x: -.95, z: .28 }; break;
      case 'cheer': tl = { x: -2.7 + Math.sin(this.t * 11) * .3, z: -.25 }; tr = { x: -2.7 + Math.cos(this.t * 11) * .3, z: .25 }; break;
      case 'panier': tl = { x: -1.3, z: -.15 }; tr = { x: -1.3, z: .15 }; break;
      case 'grab': tl = { x: -.55, z: -.5 + Math.sin(this.t * 18) * .08 }; tr = { x: -.55, z: .5 - Math.sin(this.t * 18) * .08 }; break;
      case 'sit': tl = { x: -1.15, z: -.1 }; tr = { x: -1.15, z: .1 }; break;
      case 'wave': tl = { x: sw * .9, z: 0 }; tr = { x: -2.6, z: .35 + Math.sin(this.t * 9) * .4 }; break;
      case 'up': tl = { x: -3.05, z: -.14 }; tr = { x: -3.05, z: .14 }; break;
      case 'point': tl = { x: sw * .9, z: 0 }; tr = { x: -1.55, z: .05 }; break;
    }
    if (this.throwT > 0) { this.throwT -= dt; const k = 1 - this.throwT / .5; tr = { x: lerp(-3.0, .6, clamp(k * 1.6, 0, 1)), z: .1 }; }
    const k = Math.min(1, dt * 16);
    this.aL.x += (tl.x - this.aL.x) * k; this.aL.z += (tl.z - this.aL.z) * k; this.aR.x += (tr.x - this.aR.x) * k; this.aR.z += (tr.z - this.aR.z) * k;
    this.arms[0].rotation.set(this.aL.x, 0, this.aL.z); this.arms[1].rotation.set(this.aR.x, 0, this.aR.z);
    const bob = Math.abs(Math.cos(this.ph)) * .08 * speed + Math.sin(this.t * 2.2) * .012;
    this.model.position.y = bob - this.squat * .35 + (this.pose === 'sit' ? -.32 : 0); this.model.scale.y = cfg.scale * (1 - this.squat * .35);
    this.torso.rotation.x = lerp(this.torso.rotation.x, .1 * speed + this.lean + (this.pants > .5 ? .18 * this.pants : 0), Math.min(1, dt * 8));
    this.head.rotation.z = Math.sin(this.t * 1.5) * .02;
    this.shadow.scale.setScalar(1 - Math.abs(bob) * .5);
  };
  P.face = function (ang, dt, rate) { this.root.rotation.y += angDiff(this.root.rotation.y, ang) * Math.min(1, dt * (rate || 12)); };
  P.root.userData.person = P;
  return P;
}
const makeSera = () => buildPerson(PEOPLE.sera);
const makeGirl = () => buildPerson(PEOPLE.girl);
const makeElf = (tint) => { const c = Object.assign({}, PEOPLE.elf); if (tint === 1) { c.top = 0xc8232c; c.topDark = 0x2e9e4e; c.jeans = 0x2e9e4e; } if (tint === 2) { c.top = 0x2f7de0; c.topDark = 0xffd54a; c.jeans = 0x1f4fa8; } c.scale = .5 + Math.random() * .12; return buildPerson(c); };

/* ---------- cadeaux emballés (rien d'écrit dessus) ---------- */
const WRAPS = [
  { base: '#c8232c', pat: 'star', col: '#ffd76a', ribbon: 0xffd76a },
  { base: '#2f7d4a', pat: 'tree', col: '#ffd76a', ribbon: 0xc8232c },
  { base: '#f1deb4', pat: 'flake', col: '#c8232c', ribbon: 0xc8232c },
  { base: '#27407f', pat: 'dot', col: '#e9eefc', ribbon: 0xe9c25a }
];
const _wrapTex = {};
function wrapTex(i) {
  if (_wrapTex[i]) return _wrapTex[i]; const w = WRAPS[i];
  return _wrapTex[i] = canvasTex(128, 128, (x, W, H) => {
    x.fillStyle = w.base; x.fillRect(0, 0, W, H); x.fillStyle = w.col; x.strokeStyle = w.col; x.lineWidth = 3; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let a = 0; a < 3; a++)for (let b = 0; b < 3; b++) {
      const cx = 22 + a * 42 + (b % 2) * 14, cy = 22 + b * 42;
      if (w.pat === 'star') { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 11, an = -PI / 2 + k * PI / 5; x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.closePath(); x.fill(); }
      else if (w.pat === 'tree') { x.beginPath(); x.moveTo(cx, cy - 11); x.lineTo(cx + 9, cy + 7); x.lineTo(cx - 9, cy + 7); x.closePath(); x.fill(); x.fillRect(cx - 2, cy + 7, 4, 5); }
      else if (w.pat === 'flake') { for (let k = 0; k < 3; k++) { const an = k * PI / 3; x.beginPath(); x.moveTo(cx + Math.cos(an) * 10, cy + Math.sin(an) * 10); x.lineTo(cx - Math.cos(an) * 10, cy - Math.sin(an) * 10); x.stroke(); } }
      else { x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); }
    }
  }, { repeat: true });
}
function makeGift(i, w, h, d, bowScale) {
  const g = new THREE.Group(), W = WRAPS[i % 4], tex = wrapTex(i % 4);
  const wm = new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad }), rm = tm(W.ribbon);
  mesh(g, BOX(w, h, d), wm, 0, h / 2, 0);
  mesh(g, BOX(w * 1.03, h * 1.02, d * .17), rm, 0, h / 2, 0); mesh(g, BOX(w * .17, h * 1.02, d * 1.03), rm, 0, h / 2, 0);
  const bs = (bowScale || 1) * Math.min(w, d) * .3;
  for (const s of [-1, 1]) { const l = mesh(g, SPH(bs, 10, 8), rm, s * bs * .85, h + bs * .5, 0, 1.1, .6, .7); l.rotation.z = s * -.5; }
  mesh(g, SPH(bs * .45, 8, 6), rm, 0, h + bs * .4, 0);
  return g;
}

/* ---------- sapin dans un Batch ---------- */
function treeB(b, L, x, y, z, h, o) {
  o = o || {}; const r = h * .3; const greens = [0x1c6b3a, 0x237a42, 0x2b8a4c, 0x1f7040];
  b.cyl(h * .045, h * .16, x, y + h * .08, z, 0x5a3820, true);
  for (let i = 0; i < 4; i++) {
    const lr = r * (1 - i * .2), lh = h * .34, ly = y + h * (.12 + i * .22);
    b.cone(lr, lh, x, ly + lh / 2, z, greens[i], true);
    b.cone(lr * .62, lh * .5, x, ly + lh * .68, z, 0xf4f8ff, true);
  }
  if (o.decor) {
    const cols = [0xd9232d, 0xffd76a, 0x3f8ef0, 0xf06bb0, 0xffffff];
    for (let i = 0; i < (o.n || 16); i++) { const t = Math.random(), a = Math.random() * TAU, yy = y + h * (.18 + t * .65), rr = r * (1 - t * .85) * 1.05 * (1 - (Math.floor((yy - y) / (h * .22)) % 1) * 0); b.sph(h * .028, x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr, pick(cols)); }
    b.sph(h * .04, x, y + h * 1.0, z, 0xffd76a);
    if (L) { for (let i = 0; i < (o.bulbs || 40); i++) { const t = i / (o.bulbs || 40), a = t * TAU * 5, yy = y + h * (.15 + t * .78), rr = r * (1 - t * .92) * 1.03; L.add(x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr, XMAS[i % XMAS.length]); } L.add(x, y + h * 1.03, z, 0xffe08a); }
  }
}
function snowmanB(b, x, z, s, ry) {
  s = s || 1; b.sph(.85 * s, x, .8 * s, z, 0xf6f9ff); b.sph(.6 * s, x, 1.95 * s, z, 0xf6f9ff); b.sph(.42 * s, x, 2.85 * s, z, 0xf6f9ff);
  const ca = Math.cos(ry || 0), sa = Math.sin(ry || 0);
  b.put('cone6', x + sa * .55 * s, 2.85 * s, z + ca * .55 * s, .07 * s, .5 * s, .07 * s, 0xff7a1a, ry || 0, PI / 2, 0);
  b.cyl(.34 * s, .08 * s, x, 3.25 * s, z, 0x1a1a1f); b.cyl(.24 * s, .4 * s, x, 3.48 * s, z, 0x1a1a1f);
  b.sph(.05 * s, x + sa * .32 * s - ca * .13 * s, 2.97 * s, z + ca * .32 * s + sa * .13 * s, 0x111111); b.sph(.05 * s, x + sa * .32 * s + ca * .13 * s, 2.97 * s, z + ca * .32 * s - sa * .13 * s, 0x111111);
  b.cyl(.43 * s, .14 * s, x, 2.55 * s, z, 0xc8232c);
  for (let i = 0; i < 3; i++)b.sph(.06 * s, x + sa * .55 * s, (1.75 - i * .3) * s, z + ca * .55 * s, 0x222222);
}
/* éclairage commun */
function addLights(scene, o) {
  o = o || {}; scene.add(new THREE.HemisphereLight(o.sky || 0x9fb2ff, o.ground || 0x4a3a5a, o.hi === undefined ? .95 : o.hi));
  const d = new THREE.DirectionalLight(o.sun || 0xffe2b8, o.sunI === undefined ? .6 : o.sunI); d.position.set(o.sx || -20, o.sy || 40, o.sz || 25); scene.add(d); return d;
}
