// Visualiseur 3D des coups de pied : scène, personnage, silhouettes fantômes, trace du pied, points clés,
// et interface d'apprentissage (lecture, vitesse, image par image, mode phases, vues, jambe).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadBody, buildMesh, patchDQS, cpuSkin } from './body.js';
import { makeRig, applyToSkeleton, V } from './rig.js';
import { prepare, frameAt, jointReport, LIMITS } from './anim.js';
import { KICKS, KICK_ORDER } from './kicks.js';
import { DRILLS, DRILL_ORDER } from './drills.js';
import { FIGURES, FIGURE_ORDER } from './figures.js';
import { JUMPS, JUMP_ORDER } from './jumps.js';   // coups sautés sans rotation (étape 3)
import { POWER, POWER_ORDER } from './power.js';   // détente (lot « Vitesse et détente »)
import { ERRORS, buildErrors, phaseTime } from './errors.js';   // erreurs fréquentes
import { EXOS, EXO_ALIAS, SUITE } from './exos.js';   // les 54 exercices, même personnage
import { blocsOf } from './blocs.js';   // le coup en morceaux
// éducatifs et Momdolyo tchagui (lot 3D-2), figures avancées (lot 3D-3, au club seulement) : même format, même moteur
Object.assign(KICKS, DRILLS, FIGURES, JUMPS, POWER);
buildErrors(KICKS);
Object.assign(KICKS, EXOS);
for (const a in EXO_ALIAS) KICKS[a] = { ...KICKS[EXO_ALIAS[a]], id: a };
for (const id of [...DRILL_ORDER, ...JUMP_ORDER, ...FIGURE_ORDER, ...POWER_ORDER]) if (!KICK_ORDER.includes(id)) KICK_ORDER.push(id);

const C = { ink: '#16181D', chalk: '#EDEEF1', hong: '#C8102E', chung: '#0B4DA2', volt: '#E0B13A', mute: '#5F6472' };
const KICK_SIDE = -1, SUPPORT = 1; // données : jambe droite qui frappe, appui gauche

const kickOf = id => KICKS[id] || {};
/* ---------- moteur ---------- */
class Engine {
  constructor(B) {
    patchDQS();
    this.B = B;
    this.rigs = {}; this.tls = new Map();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false; // l'ombre n'est refaite que si la pose change (pas quand on tourne la caméra)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
    this.scene = new THREE.Scene(); this.sky = new THREE.Color('#C9D0DA');   // au-dessus du mur : même teinte (vue double, écran étroit)
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.setupScene(); this.scene.background = this.sky;
    // silhouettes construites à la première utilisation (une seule sert en général)
    this.meshes = {};
    for (const sx of ['m', 'f']) Object.defineProperty(this.meshes, sx, { configurable: true, enumerable: false, get: () => {
      const m = buildMesh(B, sx); m.castShadow = true; m.receiveShadow = true; m.visible = false; this.world.add(m);
      Object.defineProperty(this.meshes, sx, { value: m, enumerable: true }); return m;
    } });
    this.ghosts = [];
    this.markers = this.makeMarkers();
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false; this.controls.enablePan = false;
    this.controls.minDistance = 1.6; this.controls.maxDistance = 9; this.controls.maxPolarAngle = Math.PI * 0.495;
  }
  setupScene() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight('#F3F5FA', '#6B7180', 1.6));
    const key = new THREE.DirectionalLight('#FFF5EA', 2.05);
    key.position.set(-2.6, 4.6, 2.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 12 });
    key.shadow.radius = 3; key.shadow.bias = -0.0015; key.shadow.normalBias = 0.045;
    s.add(key); s.add(key.target);
    const rim = new THREE.DirectionalLight('#C9D6FF', 0.9); rim.position.set(2.8, 2.4, -3); s.add(rim);
    // dojang : tapis octogonal bleu, filet clair, bordure bordeaux ; un mur en fond (faces intérieures seulement : la caméra peut
    // passer derrière sans être gênée). Deux textures dessinées une fois, sans autre objet.
    const S = 12, px = 1024, cv = document.createElement('canvas'); cv.width = cv.height = px;
    const g = cv.getContext('2d'), u = px / S;
    const oct = r => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(px / 2 + Math.cos(a) * r * u, px / 2 + Math.sin(a) * r * u); } g.closePath(); g.fill(); };
    g.fillStyle = '#6A3840'; g.fillRect(0, 0, px, px);
    g.fillStyle = '#E9E7DF'; oct(3.68); g.fillStyle = '#3F6288'; oct(3.62);
    g.strokeStyle = 'rgba(12,26,50,.22)'; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= S; i++) { g.moveTo(i * u, 0); g.lineTo(i * u, px); g.moveTo(0, i * u); g.lineTo(px, i * u); } g.stroke();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshLambertMaterial({ map: tex }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.3); floor.receiveShadow = true; s.add(floor);
    const wc = document.createElement('canvas'); wc.width = 4; wc.height = 256; const w = wc.getContext('2d');
    const gr = w.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#C9D0DA'); gr.addColorStop(1, '#A3AFBF'); w.fillStyle = gr; w.fillRect(0, 0, 4, 256);
    w.fillStyle = '#7F8DA0'; w.fillRect(0, 184, 4, 72); w.fillStyle = '#E4E3DD'; w.fillRect(0, 181, 4, 3); w.fillStyle = '#4B586B'; w.fillRect(0, 248, 4, 8);
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
    const wm = new THREE.MeshBasicMaterial({ map: wt, side: THREE.BackSide, toneMapped: false });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(S / 2 * Math.SQRT2, S / 2 * Math.SQRT2, 4, 4, 1, true), wm);
    wall.rotation.y = Math.PI / 4; wall.position.set(0, 2, 0.3); s.add(wall);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 3.2), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6 }));
    line.rotation.x = -Math.PI / 2; line.position.set(0, 0.002, 0.7); s.add(line);
    this.floor = floor;
    // raquette de frappe (pao) à l'endroit de l'impact
    const pao = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 40), new THREE.MeshStandardMaterial({ color: C.hong, roughness: 0.55, transparent: true, opacity: 0.38, depthWrite: false }));
    pad.rotation.x = Math.PI / 2; pao.add(pad);
    const rimM = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 10, 48), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5 }));
    rimM.position.z = -0.036; pao.add(rimM);
    pao.traverse(o => o.isMesh && (o.castShadow = true));
    this.pao = pao; this.world.add(pao);
  }
  rig(sex) { return this.rigs[sex] || (this.rigs[sex] = makeRig(this.B.meta, sex)); }
  timeline(id, sex) {
    const k = id + '|' + sex;
    if (!this.tls.has(k)) this.tls.set(k, prepare(this.rig(sex), KICKS[id], this.meshes[sex]));
    return this.tls.get(k);
  }
  makeMarkers() {
    const grp = new THREE.Group(); this.world.add(grp);
    const mk = (geo, color, op = 0.9) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthTest: false })); m.renderOrder = 5; grp.add(m); return m; };
    const M = {
      gaze: mk(new THREE.ConeGeometry(0.035, 0.13, 16), C.chung),
      support: mk(new THREE.RingGeometry(0.08, 0.115, 40), C.volt, 0.95),
      knee: mk(new THREE.SphereGeometry(0.045, 20, 14), C.hong, 0.85),
      hip: mk(new THREE.SphereGeometry(0.05, 20, 14), C.hong, 0.75),
      foot: mk(new THREE.SphereGeometry(0.04, 20, 14), C.hong, 0.9),
      dot: mk(new THREE.SphereGeometry(0.022, 16, 10), C.hong, 1),
    };
    M.support.rotation.x = -Math.PI / 2;
    grp.visible = true;
    this.markGrp = grp;
    return M;
  }
  // --- choix du coup ---
  setKick(id, sex, leg) {
    this.id = id; this.sex = sex; this.leg = leg;
    this.R = this.rig(sex); this.tl = this.timeline(id, sex);
    this.mesh = this.meshes[sex];
    for (const sx in this.meshes) this.meshes[sx].visible = sx === sex;
    this.world.scale.x = leg === 'L' ? -1 : 1;
    this.setProps(KICKS[id].props); this.buildGhosts(); this.buildTrace(); this.frameCamera();
  }
  pose(t) {
    const { F, out } = frameAt(this.tl, t);
    applyToSkeleton(this.R, out, this.mesh.skeleton, F.fist ?? 1);
    this.cur = { t, F, out }; if (this.live) this.live(out); this.renderer.shadowMap.needsUpdate = true;
    return this.cur;
  }
  // matériel des exercices : chaise, mur, haltères, serviette (formes simples, mates)
  setProps(list) {
    if (this.props) { this.world.remove(this.props); this.props.traverse(o => o.geometry && o.geometry.dispose()); this.props = null; } this.live = null; if (!list) return;
    const g = this.props = new THREE.Group(); this.world.add(g); const M = c => new THREE.MeshLambertMaterial({ color: c });
    const box = (w, h, d, x, y, z, c, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = !o.ns; m.receiveShadow = true; g.add(m); return m; };
    const halt = () => { const h = new THREE.Group(), c = (r, l, z, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 20), M(col)); m.rotation.x = Math.PI / 2; m.position.z = z; m.castShadow = true; h.add(m); }; c(0.013, 0.2, 0, '#8A93A1'); for (const s of [1, -1]) c(0.048, 0.06, s * 0.095, '#2A2E37'); g.add(h); return h; };
    for (const p of list) { const [n, a, b, dir] = Array.isArray(p) ? p : [p];
      if (n === 'chaise' || n === 'marche') { const w = 0.46, z = b + dir * 0.1; box(w, 0.04, 0.44, a, 0.43, z, '#B98B5E'); for (const x of [-1, 1]) for (const y of [-1, 1]) box(0.04, 0.41, 0.04, a + x * 0.2, 0.205, z + y * 0.19, '#8F6A45'); if (n === 'chaise') box(w, 0.34, 0.03, a, 0.68, z + dir * 0.21, '#B98B5E'); }
      if (n === 'mur') { box(1.5, 2.1, 0.06, 0, 1.05, (a || 0.5) + 0.03, '#D8DCE3', { ns: 1 }).userData.mur = 1; }
      if (n === 'murG') { box(0.06, 2.1, 1.3, 0.65, 1.05, 0.05, '#D8DCE3', { ns: 1 }).userData.mur = 1; }
      if (n === 'bandeau') {   // yeux fermés : un bandeau, plus lisible que des paupières
        const t = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.045, 28, 1, true), new THREE.MeshLambertMaterial({ color: '#16181D', side: THREE.DoubleSide })); g.add(t);
        this.live = o => { const q = o.seg.head.q; t.quaternion.copy(q); t.scale.set(0.083, 1, 0.105); t.position.copy(o.J.headTop).add(V(0, -0.112, 0.012).applyQuaternion(q)); };
      }
      if (n === 'serviette') { const t = box(0.42, 0.012, 0.3, 0, 0.008, 0, '#E0B13A', { ns: 1 }); this.live = o => { t.position.z = (o.J.heel1.z + o.J['heel-1'].z) / 2; }; }
      if (n === 'halteres') { const h = [1, -1].map(s => [s, halt()]); this.live = o => h.forEach(([s, m]) => { const q = o.seg['hand.' + (s === 1 ? 'L' : 'R')]; m.position.copy(o.J['fist' + s]); m.quaternion.copy(o.seg.pelvis.q).setFromAxisAngle(V(0, 1, 0), 0); }); }
      if (n === 'halterePoitrine') { const h = halt(); this.live = o => { h.position.copy(o.J.fist1).add(o.J['fist-1']).multiplyScalar(0.5); h.quaternion.setFromAxisAngle(V(1, 0, 0), Math.PI / 2); }; } }
  }
  strikePoint(J) {
    const s = KICK_SIDE, k = KICKS[this.id].strike;
    if (k === 'interieur' || k === 'tranchant') return J['footC' + s].clone(); // bords du pied (kicks2.js : An, Bakat)
    return k === 'talon' ? J['heel' + s].clone().add(V(0, 0.01, 0)) : k === 'coudepied' ? J['instep' + s] : J['ball' + s];
  }
  buildGhosts() {
    for (const g of this.ghosts) { this.world.remove(g); }
    this.ghosts = [];
    const kick = KICKS[this.id];
    for (const ki of kick.ghosts || []) {
      const bones = this.mesh.skeleton.bones.map(b => { const o = new THREE.Bone(); o.name = b.name; return o; });
      const g = new THREE.SkinnedMesh(this.mesh.geometry, this.mesh.userData.ghostMat);
      g.bindMode = THREE.DetachedBindMode; g.bind(new THREE.Skeleton(bones, this.mesh.skeleton.boneInverses), new THREE.Matrix4());
      g.frustumCulled = false; g.renderOrder = 2;
      const { out } = frameAt(this.tl, this.tl.T[ki]);
      applyToSkeleton(this.R, out, g.skeleton, 1);
      g.userData.key = ki;
      this.world.add(g); this.ghosts.push(g);
    }
  }
  buildTrace() {
    if (this.trace) { this.world.remove(this.trace); this.trace.geometry.dispose(); }
    this.trace = null; this.pao.visible = false; this.impact = null;
    const kick = KICKS[this.id]; if (!kick.strike) return;
    const pts = [], n = Math.round(this.tl.dur * 90);
    const imp = kick.impact;
    // trace : de l'armé au ré-armé (le trajet de la frappe), plus fine avant et après
    const t0 = this.tl.T[kick.trace[0]], t1 = this.tl.T[kick.trace[1]];
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; pts.push(this.strikePoint(frameAt(this.tl, t).out.J)); }
    if (pts.length < 4) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, pts.length * 2, 0.0075, 8, false);
    const col = new Float32Array(geo.attributes.position.count * 3), c0 = new THREE.Color('#F2B8C2'), c1 = new THREE.Color(C.hong), c = new THREE.Color();
    const segs = pts.length * 2 + 1;
    for (let i = 0; i < geo.attributes.position.count; i++) { const u = Math.floor(i / 9) / segs; c.copy(c0).lerp(c1, Math.min(1, u * 1.6)); col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.trace = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 }));
    this.world.add(this.trace);
    // raquette à l'impact, face au trajet du pied
    if (imp > 0) {
      const ti = this.tl.T[imp];
      const p1 = this.strikePoint(frameAt(this.tl, ti).out.J), p0 = this.strikePoint(frameAt(this.tl, ti - (kick.aim || 0.03)).out.J);
      const dir = kick.push ? this.strikePoint(frameAt(this.tl, this.tl.T[kick.push]).out.J).clone().sub(p1).normalize() : p1.clone().sub(p0).normalize();
      this.pao.position.copy(p1).addScaledVector(dir, 0.075);
      this.pao.lookAt(this.pao.position.clone().add(dir));
      this.pao.visible = true; this.impact = p1; this.paoAt = null;
    }
  }
  frameCamera() {
    const box = new THREE.Box3();
    for (let i = 0; i <= 12; i++) {
      const { out } = frameAt(this.tl, this.tl.dur * i / 12);
      for (const k in out.J) if (out.J[k].isVector3) box.expandByPoint(out.J[k]);
    }
    box.expandByPoint(V(box.min.x, 0, box.min.z));
    if (this.impact) box.expandByPoint(this.impact.clone().add(V(0, 0, 0.12)));
    this.center = box.getCenter(V()); this.center.y = Math.max(0.92, (box.max.y + 0.3) / 2); // bras levés, sauts : on cadre aussi la hauteur
    this.size = box.getSize(V());
    if (kickOf(this.id).exo) { this.center.y = (Math.max(0.35, box.max.y + 0.08)) / 2; this.exoR = [Math.hypot(this.size.x, this.size.z) / 2 + 0.16, this.center.y + 0.06]; }
  }
  // exercices : caméra propre à chaque mouvement, serrée sur le corps
  viewExo(aspect) {
    const d = V(...(kickOf(this.id).cam || [-1, 0.2, 0.3])).normalize(), c = this.center.clone(); if (this.leg === 'L') { d.x *= -1; c.x *= -1; }
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2, [hr, vr] = this.exoR;
    const dist = Math.max(vr * (1 + 0.55 * d.y) / Math.tan(vf), hr / (Math.tan(vf) * aspect)) + hr * 0.45;
    this.camera.position.copy(c).addScaledVector(d, Math.max(1.7, dist)); this.controls.target.copy(c); this.camera.lookAt(c); this.silent = true; this.controls.update(); this.silent = false;
  }
  view(name, aspect) {
    this.viewName = name; if (kickOf(this.id).exo) return this.viewExo(aspect);
    const dirs = { trois: V(-0.55, 0.14, 0.85), face: V(0.05, 0.12, 1), cote: V(-1, 0.12, 0.08), dessus: V(0.0, 1, 0.16), derriere: V(0.05, 0.3, -1) };
    const d = dirs[name].clone().normalize(); if (this.leg === 'L') d.x *= -1;
    const c = this.center.clone(); if (this.leg === 'L') c.x *= -1;
    const r = Math.max(1.2, Math.hypot(this.size.x, this.size.z) * 0.5 + 0.45, (this.center.y + 0.1) / 0.72); // pieds et mains toujours dans le cadre
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2, hf = Math.atan(Math.tan(vf) * aspect);
    const dist = Math.max(r / Math.tan(Math.min(vf, hf)) * 0.72, 2.8) * ({ dessus: 1.05, face: 1.12, derriere: 1.2 }[name] || 1) * (this.id?.startsWith('j_') && name !== 'dessus' ? 1.2 : 1);
    if (this.id?.startsWith('j_') && name !== 'dessus') c.y += 0.16; // coups sautés : la tête reste sous les boutons au sommet
    this.camera.position.copy(c).addScaledVector(d, dist);
    this.controls.target.copy(c); this.camera.lookAt(c); this.silent = true; this.controls.update(); this.silent = false;
  }
  updateMarkers(focus, showKeys, showTrace, showGhosts, kneeSide = KICK_SIDE) {
    const M = this.markers, J = this.cur.out.J, F = this.cur.F;
    for (const k in M) M[k].visible = false;
    if (this.trace) this.trace.visible = showTrace;
    if (this.pao) this.pao.visible = showTrace && !!this.impact && this.viewName !== 'face';
    const kk = KICKS[this.id]; // Mireu : la cible recule avec le pied pendant la poussée
    if (kk.push && this.impact) {
      const T = this.tl.T, p = this.strikePoint(frameAt(this.tl, Math.max(T[kk.impact], Math.min(T[kk.push], this.cur.t))).out.J);
      this.pao.position.add(p.clone().sub(this.paoAt || this.impact)); this.paoAt = p;
    } else this.paoAt = null;
    for (const g of this.ghosts) g.visible = showGhosts;
    if (showTrace && KICKS[this.id].strike) { M.dot.visible = true; M.dot.position.copy(this.strikePoint(J)); }
    if (!showKeys) return [];
    const labels = [];
    const sup = KICKS[this.id].focusSide?.appui || [SUPPORT];
    if (focus.includes('tete')) {
      M.gaze.visible = true; // la flèche du regard suffit (l'anneau autour de la tête ressemblait à un chapeau)
      const g = J.gaze.clone().setY(0).normalize();
      M.gaze.position.copy(J.head).addScaledVector(g, 0.24);
      M.gaze.quaternion.setFromUnitVectors(V(0, 1, 0), g);
      labels.push(['tete', J.headTop.clone().add(V(0, 0.08, 0)), 'Tête']);
    }
    if (focus.includes('appui')) {
      sup.filter(s => F.plant[s] && (F.ikBlend?.[s] ?? 1) > 0.5).forEach((s, i, on) => {
        const m = i === 0 ? M.support : (M.support2 || (M.support2 = (() => { const c = M.support.clone(); c.material = M.support.material; this.markGrp.add(c); return c; })()));
        m.visible = true; m.position.copy(F.plant[s].ball).setY(0.004);
        if (i === 0) labels.push(['appui', F.plant[s].ball.clone(), on.length > 1 ? 'Appuis' : 'Pied d\'appui']);
      });
    }
    if (focus.includes('genou')) {
      M.knee.visible = true; M.knee.position.copy(J['knee' + kneeSide]);
      const kl = KICKS[this.id].kneeLabel; labels.push(['genou', J['knee' + kneeSide], this.id === 'garde' ? 'Genoux fléchis' : kl || 'Genou']);
    }
    if (focus.includes('hanche')) { M.hip.visible = true; M.hip.position.copy(J['hip' + KICK_SIDE]); labels.push(['hanche', J['hip' + KICK_SIDE], 'Hanche']); }
    if (focus.includes('pied') && KICKS[this.id].strike) {
      M.foot.visible = true; M.foot.position.copy(this.strikePoint(J));
      labels.push(['pied', this.strikePoint(J), KICKS[this.id].strike === 'talon' ? 'Talon' : KICKS[this.id].strike === 'coudepied' ? 'Cou-de-pied' : ({ interieur: 'Bord intérieur', tranchant: 'Tranchant' })[KICKS[this.id].strike] || 'Plante']);
    }
    return labels;
  }
  // image fixe du personnage, fond transparent (vignettes et affiches de l'appli) ; remet ensuite le moteur comme il était
  poster({ id, t, leg = 'R', sex = 'm', w = 160, h = 160, view = 'cote', pad = 1 }) {
    const was = { id: this.id, sex: this.sex, leg: this.leg, pos: this.camera.position.clone(), tgt: this.controls.target.clone(), v: this.viewName, t: this.cur && this.cur.t };
    const env = this.scene.children.filter(o => o !== this.world && !o.isLight), vis = env.map(o => o.visible), r = this.renderer, size = [r.domElement.width, r.domElement.height], pr = r.getPixelRatio();
    this.setKick(id, sex, leg); const T = this.tl.T, k = KICKS[id]; if (this.props) this.props.children.forEach(o => { if (o.userData.mur) o.visible = false; }); t = t ?? (k.impact != null ? T[k.impact] : k.air ? (T[k.air[0]] + T[k.air[1]]) / 2 : T[Math.min(2, T.length - 1)]);
    this.pose(t); this.updateMarkers([], false, false, false); env.forEach(o => { o.visible = false; }); this.scene.background = null;
    // cadrage serré sur la pose elle-même
    this.view(view, w / h); const J = this.cur.out.J, pts = Object.values(J).filter(p => p && p.isVector3), tmp = V();
    let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9]; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld(); this.world.updateMatrixWorld(true);
    for (const p of pts) { tmp.copy(p).applyMatrix4(this.world.matrixWorld).project(this.camera); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); }
    const m = 0.055 * pad; x0 -= m * h / w; x1 += m * h / w; y0 -= m; y1 += m * 1.5;
    const s = Math.max((x1 - x0) / 2, (y1 - y0) / 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    r.setPixelRatio(2); r.setSize(w, h, false); const sh = r.shadowMap.enabled;
    this.camera.setViewOffset(w, h, (cx - s + 1) / 2 * w, (1 - cy - s) / 2 * h, w * s, h * s); r.render(this.scene, this.camera);
    let url = r.domElement.toDataURL('image/webp', 0.86); if (!url.startsWith('data:image/webp')) url = r.domElement.toDataURL();
    this.camera.clearViewOffset(); env.forEach((o, i) => { o.visible = vis[i]; }); this.scene.background = this.sky; r.shadowMap.enabled = sh; r.setPixelRatio(pr); r.setSize(size[0] / pr, size[1] / pr, false);
    if (was.id) { this.setKick(was.id, was.sex, was.leg); if (was.t != null) this.pose(Math.min(was.t, this.tl.dur)); this.viewName = was.v; this.camera.position.copy(was.pos); this.controls.target.copy(was.tgt); this.camera.lookAt(was.tgt); }
    return url;
  }
  // point surligné (erreurs) : vert sur le bon modèle, rouge sur l'autre
  mark(key, color) {
    if (!key) { if (this.markDot) this.markDot.visible = false; return; }
    const J = this.cur.out.J, m = this.markDot || (this.markDot = (() => { const g = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.145, 44), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })); g.renderOrder = 6; this.markGrp.add(g); return g; })());
    const p = J[key] || J.pelvisC; m.visible = true; m.position.copy(p); m.material.color.set(color); m.quaternion.copy(this.camera.quaternion); if (this.world.scale.x < 0) m.scale.x = -1; else m.scale.x = 1;
    m.material.side = THREE.DoubleSide;
  }
  render(w, h) {
    const r = this.renderer;
    if (r.domElement.width !== Math.round(w * r.getPixelRatio()) || r.domElement.height !== Math.round(h * r.getPixelRatio())) r.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    r.render(this.scene, this.camera);
  }
  project(p, w, h) {
    const v = p.clone().applyMatrix4(this.world.matrixWorld).project(this.camera);
    return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z < 1];
  }
  // --- contrôles automatiques (tests) ---
  checks(id, sex) {
    const tl = this.timeline(id, sex), R = this.rig(sex), kick = KICKS[id];
    const mesh = this.meshes[sex];
    const res = { id, slip: 0, slipT: 0, minY: 1, minYT: 0, limits: [], reach: 0, comOut: 0, comOut2: 0, frames: 0 };
    const n = Math.round(tl.dur * 60);
    let prev = null;
    const buf = new Float32Array(mesh.geometry.attributes.position.count * 3);
    for (let i = 0; i <= n; i++) {
      const t = tl.dur * i / n;
      const { F, out, air } = frameAt(tl, t);
      res.frames++;
      // pied d'appui : la plante ne bouge pas tant qu'il est en appui complet
      for (const s of [1, -1]) {
        if (F.plant[s] && F.ikBlend[s] > 0.999 && prev && prev.plant[s] && prev.ib[s] > 0.999 && prev.plant[s].ball === F.plant[s].ball) {
          const d = Math.hypot(out.J['ball' + s].x - prev.J['ball' + s].x, out.J['ball' + s].z - prev.J['ball' + s].z);
          if (d > res.slip) { res.slip = d; res.slipT = t; }
          const dd = Math.hypot(out.J['ball' + s].x - F.plant[s].ball.x, out.J['ball' + s].z - F.plant[s].ball.z);
          if (dd > res.slip) { res.slip = dd; res.slipT = t; }
        }
        if (!air && out.eff['ik' + s] != null && F.ikBlend[s] > 0.999 && out.eff['ik' + s] > res.reach) { res.reach = out.eff['ik' + s]; res.reachT = t; }
      }
      prev = { plant: { 1: F.plant[1], '-1': F.plant[-1] }, ib: { ...F.ikBlend }, J: { ball1: out.J.ball1.clone(), 'ball-1': out.J['ball-1'].clone() } };
      // angles dans les limites
      const rep = jointReport(R, out);
      for (const s of [1, -1]) {
        const [f, a, r] = rep['hip' + s], side = s === 1 ? 'G' : 'D';
        const chk = (v, [lo, hi], nm) => { if (v < lo - 3 || v > hi + 3) res.limits.push(`${t.toFixed(2)}s ${nm} ${side} ${v.toFixed(0)}`); };
        chk(f, LIMITS.hipFlex, 'flexion hanche'); chk(a, LIMITS.hipAbd, 'abduction hanche'); chk(r, LIMITS.hipRot, 'rotation hanche');
        chk(rep['knee' + s], LIMITS.knee, 'genou'); chk(rep['ankle' + s], LIMITS.ankle, 'cheville');
        if (Math.abs(rep['ankTwist' + s]) > 40) res.limits.push(`${t.toFixed(2)}s torsion cheville ${side} ${rep['ankTwist' + s].toFixed(0)}`);
      }
      // centre de masse au-dessus de l'appui (au sol)
      if (!air) {
        const sup = [1, -1].filter(s => F.plant[s] && F.ikBlend[s] > 0.999);
        if (sup.length === 1 && !F.plant[-sup[0]]) {
          const s = sup[0], c = out.com, a = out.J['ball' + s], h = out.J['heel' + s];
          const d = distSeg2(c, a, h);
          res.comOut = Math.max(res.comOut, d);
        }
        // deux appuis complets : centre de masse dans le polygone des deux pieds (plantes et talons)
        if (sup.length === 2) {
          const pts = []; for (const s of sup) for (const k of ['ball', 'heel', 'toe']) pts.push(out.J[k + s]);
          res.comOut2 = Math.max(res.comOut2 || 0, outsideHull(out.com, pts));
        }
      }
      // phase aérienne : hauteur, pieds décollés, lacet au décollage et à la réception, genoux à l'amorti
      if (kick.air) {
        const ta = tl.T[kick.air[0]], tb = tl.T[kick.air[1]];
        const A = res.airInfo || (res.airInfo = { flight: tb - ta, rise: 0, footMin: 1, yaw0: 0, yaw1: 0, kneeLand: 0, c0: null });
        if (Math.abs(t - ta) < 0.5 / 60) { A.yaw0 = F.yaw / (Math.PI / 180); A.c0 = out.com.y; }
        if (Math.abs(t - tb) < 0.5 / 60) { A.yaw1 = F.yaw / (Math.PI / 180); A.c1 = out.com.y; }
        if (A.c0 != null && t > ta && t < tb) { A.rise = Math.max(A.rise, out.com.y - A.c0); A.apex = Math.max(A.apex ?? 0, out.com.y); }
        if (t > ta + 0.3 * (tb - ta) && t < tb - 0.3 * (tb - ta)) for (const s of [1, -1]) for (const k of ['ball', 'heel', 'toe']) A.footMin = Math.min(A.footMin, out.J[k + s].y);
        if (t >= tb && t < tb + 0.4) { const r = jointReport(R, out); A.kneeLand = Math.max(A.kneeLand, Math.min(r.knee1, r['knee-1'])); }
      }
      // lot 3D-3 : vrille et inclinaison du corps en plein vol, point de frappe à l'impact
      if (kick.air) {
        const A = res.airInfo, ta = tl.T[kick.air[0]], tb = tl.T[kick.air[1]];
        if (Math.abs(t - ta) < 0.5 / 60) A.spin0 = F.spin / (Math.PI / 180);
        if (Math.abs(t - tb) < 0.5 / 60) A.spin1 = F.spin / (Math.PI / 180);
        if (t > ta + 0.2 * (tb - ta) && t < tb - 0.2 * (tb - ta)) {
          // angle entre l'axe du corps (bassin -> tête) et l'horizontale
          const ax = out.J.head.clone().sub(out.J.pelvisC).normalize(), el = Math.asin(Math.abs(ax.y)) / (Math.PI / 180);
          A.elevMax = Math.max(A.elevMax ?? 0, el); A.elevMin = Math.min(A.elevMin ?? 90, el);
        }
      }
      if (kick.impact != null && Math.abs(t - tl.T[kick.impact]) < 0.5 / 60 && kick.strike) {
        const k = kick.strike, J = out.J, s = KICK_SIDE;
        const p = k === 'talon' ? J['heel' + s] : k === 'coudepied' ? J['instep' + s] : k === 'interieur' || k === 'tranchant' ? J['footC' + s] : J['ball' + s];
        res.impactPt = p.toArray(); res.impactCom = out.com.toArray(); res.impactAir = !!air;
      }
      // aucun sommet sous le sol (skinning calculé comme dans le shader)
      if (i % 2 === 0) {
        applyToSkeleton(R, out, mesh.skeleton, F.fist ?? 1);
        cpuSkin(mesh, buf);
        let mn = Infinity; for (let j = 1; j < buf.length; j += 3) if (buf[j] < mn) mn = buf[j];
        if (mn < res.minY) { res.minY = mn; res.minYT = t; }
      }
    }
    // rotation totale (champ rot des figures) : lacet du bassin, ou vrille autour de l'axe du corps (spin)
    if (kick.rot) {
      const idx = v => v === 'land' ? kick.land : v === 'impact' ? kick.impact : v === 'takeoff' ? kick.air[0] : v;
      const fa = frameAt(tl, tl.T[idx(kick.rot.from)]).F, fb = frameAt(tl, tl.T[idx(kick.rot.to)]).F;
      const g = kick.rot.spin ? 'spin' : 'yaw';
      res.rot = { deg: kick.rot.deg, got: Math.abs(fb[g] - fa[g]) / (Math.PI / 180), what: kick.rot.what, yaw: Math.abs(fb.yaw - fa.yaw) / (Math.PI / 180) };
    }
    return res;
  }
}
// distance (plan horizontal) d'un point à l'enveloppe convexe de points ; 0 s'il est dedans
function outsideHull(p, pts) {
  const P = pts.map(q => [q.x, q.z]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const H = lo.slice(0, -1).concat(up.slice(0, -1));
  let inside = true, dmin = Infinity;
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[(i + 1) % H.length];
    if (cr(a, b, [p.x, p.z]) < 0) inside = false;
    dmin = Math.min(dmin, distSeg2(p, { x: a[0], z: a[1] }, { x: b[0], z: b[1] }));
  }
  return inside ? 0 : dmin;
}
function distSeg2(p, a, b) {
  const ax = b.x - a.x, az = b.z - a.z, l = ax * ax + az * az;
  let u = l ? ((p.x - a.x) * ax + (p.z - a.z) * az) / l : 0; u = Math.max(0, Math.min(1, u));
  return Math.hypot(p.x - (a.x + u * ax), p.z - (a.z + u * az));
}

// sous-titre : côté montré (miroir = jambe gauche, ou rotation vers la gauche)
function subSide(kick, leg) {
  const g = leg === 'L';
  if (kick.side === '') return '';   // détente : les deux jambes font la même chose
  if (kick.side === 'tour') return 'tour vers la ' + (g ? 'gauche' : 'droite');
  if (kick.side === 'tourarme') return 'tour vers la ' + (g ? 'gauche' : 'droite') + ', jambe ' + (g ? 'gauche' : 'droite') + ' qui arme';
  if (kick.side === 'elan') return 'jambe ' + (g ? 'gauche' : 'droite') + ' d\'élan, ' + (g ? 'droite' : 'gauche') + ' qui arme';
  if (kick.side === 'bt') return 'jambe ' + (g ? 'gauche' : 'droite') + ' lancée, appel et réception sur le pied ' + (g ? 'droit' : 'gauche');
  if (kick.side === 'travaille') return 'jambe ' + (g ? 'gauche' : 'droite') + ' qui travaille';
  if (kick.strike) return 'jambe ' + (g ? 'gauche' : 'droite') + ' qui frappe';
  return 'pied ' + (g ? 'droit' : 'gauche') + ' devant';
}
/* ---------- interface ---------- */
const ICO = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  restart: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const CSS = `
.k3d{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;background:${C.chalk};font-family:var(--body,"Nunito",system-ui,sans-serif);color:${C.ink};border-radius:inherit;overflow:hidden}
.k3d.k3d-phone{inset:11px;border-radius:38px}
body.app .k3d.k3d-phone{inset:0;border-radius:0}
body.app .k3d-hd{padding-top:calc(var(--sat,24px) + 10px)}
body.app .k3d-nav{padding-bottom:calc(6px + var(--sab,0px))}
.k3d *{box-sizing:border-box}
.k3d button{font:inherit;color:inherit;cursor:pointer}
.k3d :focus-visible{outline:3px solid ${C.hong};outline-offset:2px}
.k3d-hd{background:${C.ink};color:#fff;padding:40px 14px 10px;display:flex;align-items:flex-start;gap:10px;flex-shrink:0;position:relative}
.k3d-hd::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:linear-gradient(90deg,${C.hong} 0 50%,${C.chung} 50% 100%)}
.k3d-ttl{flex:1;min-width:0}
.k3d-ttl b{display:block;font-family:var(--display,"Barlow Condensed",system-ui,sans-serif);font-weight:800;font-size:30px;line-height:1;letter-spacing:.2px}
.k3d-nm b{display:inline}.k3d-nm small{font-size:15px;font-weight:600;color:#B9BDC7;margin-left:8px;white-space:nowrap}
.k3d-ttl span{display:block;font-size:13px;color:#B9BDC7;margin-top:3px}
.k3d-x{width:40px;height:40px;border-radius:12px;border:0;background:#2B2E36;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.k3d-x svg{width:20px;height:20px}
.k3d-tabs{display:flex;gap:6px;padding:10px 12px 0;flex-shrink:0;overflow-x:auto}
.k3d-tabs button{border:2px solid #D9DCE3;background:#fff;border-radius:999px;padding:5px 9px;font-weight:800;font-size:12.5px;white-space:nowrap}
.k3d-tabs button.on{background:${C.ink};border-color:${C.ink};color:#fff}
.k3d-stage{position:relative;flex:1;min-height:220px;margin:10px 12px 0;border-radius:18px;overflow:hidden;background:#C9D0DA}
.k3d-views{position:absolute;left:8px;top:8px;display:flex;gap:4px;z-index:2}
.k3d-views button{border:0;background:rgba(255,255,255,.88);border-radius:9px;padding:5px 8px;font-weight:800;font-size:12px;box-shadow:0 1px 3px rgba(22,24,29,.18)}
.k3d-views button.on{background:${C.chung};color:#fff}
.k3d-lbl{position:absolute;z-index:2;transform:translate(-50%,-130%);background:${C.ink};color:#fff;font-size:11.5px;font-weight:800;border-radius:7px;padding:2px 7px;white-space:nowrap;pointer-events:none}
.k3d-lbl.appui{background:${C.volt};color:${C.ink}}.k3d-lbl.tete{background:${C.chung}}.k3d-lbl.genou,.k3d-lbl.pied,.k3d-lbl.hanche{background:${C.hong}}
.k3d-ph{margin:10px 12px 0;flex-shrink:0}
.k3d-rib{position:relative;height:30px}
.k3d-segs{position:absolute;inset:6px 0;display:flex;gap:3px}
.k3d-segs i{display:block;height:100%;border-radius:4px;background:#C9CDD6}
.k3d-segs i.on{background:${C.ink}}.k3d-segs i.hit{background:${C.hong}}
.k3d-rib input{position:absolute;inset:0;width:100%;margin:0;opacity:0;cursor:pointer}
.k3d-head{position:absolute;top:0;width:4px;height:30px;margin-left:-2px;border-radius:2px;background:${C.volt};box-shadow:0 0 0 2px ${C.ink};pointer-events:none}
.k3d-card{display:flex;gap:10px;align-items:flex-start;margin-top:6px;min-height:58px}
.k3d-num{font-family:var(--display,"Barlow Condensed",sans-serif);font-weight:800;font-size:30px;line-height:1;min-width:36px;color:${C.hong}}
.k3d-num small{font-size:15px;color:${C.mute}}
.k3d-cue b{display:block;font-size:15.5px;line-height:1.2}
.k3d-cue span{display:block;font-size:13.5px;line-height:1.35;color:#3A3E48;margin-top:2px}
.k3d-ctl{display:flex;align-items:center;gap:8px;margin:8px 12px 0;flex-shrink:0}
.k3d .k3d-play,.k3d .k3d-x,.k3d .k3d-next{color:#fff}
.k3d-play{width:52px;height:52px;border-radius:50%;border:0;background:${C.hong};color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(200,16,46,.35)}
.k3d-play svg{width:24px;height:24px}
.k3d-step{width:40px;height:40px;border-radius:12px;border:2px solid #D9DCE3;background:#fff;display:flex;align-items:center;justify-content:center}
.k3d-step svg{width:20px;height:20px}
.k3d-seg{display:flex;background:#fff;border:2px solid #D9DCE3;border-radius:12px;overflow:hidden;margin-left:auto}
.k3d-seg button{border:0;background:none;padding:8px 8px;font-weight:800;font-size:13px;font-variant-numeric:tabular-nums}
.k3d-seg button.on{background:${C.chung};color:#fff}
.k3d-opts{display:flex;gap:4px;margin:8px 12px 10px;flex-shrink:0}
.k3d-nav{display:flex;gap:4px;background:#fff;border-top:1px solid #D9DCE3;padding:6px 8px;flex-shrink:0}
.k3d .k3d-nav button{flex:1;border:0;background:none;border-radius:12px;min-height:50px;padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:800;font-size:12.5px;color:#4C5361}
.k3d .k3d-nav button.on{background:${C.ink};color:#fff}.k3d-nav svg{width:22px;height:22px}.k3d .k3d-nav button[hidden]{display:none}
.k3d-opts[hidden],.k3d-chips[hidden],.k3d-two[hidden],.k3d-gb[hidden],.k3d-num[hidden]{display:none}
.k3d-chips{display:flex;gap:6px;margin:8px 0 10px;padding:0 44px 0 12px;flex-shrink:0;overflow-x:auto;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 86%,transparent);mask-image:linear-gradient(90deg,#000 86%,transparent)}.k3d-chips::-webkit-scrollbar{display:none}
.k3d .k3d-chips button{border:2px solid #C9CFD9;background:#fff;border-radius:12px;min-height:44px;padding:0 12px;font-weight:800;font-size:13.5px;white-space:nowrap;display:flex;align-items:center;gap:7px;flex-shrink:0}
.k3d .k3d-chips button.on{border-color:${C.ink};background:${C.ink};color:#fff}.k3d-chips i{font-style:normal;width:21px;height:21px;border-radius:50%;background:#E1E5EB;color:${C.ink};display:grid;place-items:center;font-size:12px}.k3d-chips .ok i{background:#1E7B45;color:#fff}
.k3d-two{position:absolute;inset:0;width:100%;height:100%;background:#fff;pointer-events:none}
.k3d-coach{position:absolute;left:8px;right:8px;bottom:8px;z-index:4;display:flex;align-items:center;gap:6px;pointer-events:none}.k3d-coach[hidden]{display:none}.k3d-coach svg{flex-shrink:0;width:60px;height:60px}.k3d-coach span{background:#fff;color:${C.ink};border-radius:14px 14px 14px 4px;padding:8px 11px;font-size:14px;font-weight:800;line-height:1.25}.k3d-coach.hop svg{animation:cohop .5s ease-out 2}
.k3d-num.k3d-face{line-height:0;flex:0 0 52px}.k3d-num.k3d-face svg{width:52px;height:52px}
.k3d-gb{position:absolute;bottom:8px;font-style:normal;font-weight:800;font-size:14px;color:#fff;border-radius:9px;padding:4px 11px;z-index:3}.k3d-gb.ok{left:8px;background:#1E7B45}.k3d-gb.no{right:8px;background:${C.hong}}
.k3d-err .k3d-leg,.k3d-err .k3d-views [data-view=dessus],.k3d-err .k3d-views [data-view=derriere]{display:none}.k3d-err .k3d-rib{opacity:.55}.k3d .k3d-fix{display:inline;font-size:13.5px}
.k3d-bb{display:flex!important;gap:8px;margin-top:7px!important}.k3d .k3d-bb button{border:2px solid #C9CFD9;background:#fff;border-radius:10px;min-height:44px;padding:0 12px;font-weight:800;font-size:13.5px}.k3d .k3d-bb button.on{background:#1E7B45;border-color:#1E7B45;color:#fff}
.k3d-opts button{border:2px solid #D9DCE3;background:#fff;border-radius:10px;padding:6px 2px;font-weight:800;font-size:12.5px;flex:1 0 auto;white-space:nowrap}
.k3d-opts button.on{border-color:${C.ink};background:${C.ink};color:#fff}
.k3d-leg{position:absolute;right:8px;top:8px;z-index:2;margin:0;flex-direction:column;border:0;border-radius:9px;background:rgba(255,255,255,.88);box-shadow:0 1px 3px rgba(22,24,29,.18)}
.k3d-lbl.cote{transform:translate(0,-50%)}.k3d-lbl.cote.g{transform:translate(-100%,-50%)}
.k3d-next{position:absolute;right:10px;bottom:10px;z-index:3;border:0;background:${C.ink};color:#fff;border-radius:12px;padding:9px 14px;font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(22,24,29,.3)}
.k3d-msg{padding:30px 20px;font-weight:700;line-height:1.45}
.k3d-club{display:inline-block;margin-top:5px;background:${C.volt};color:${C.ink};font-size:11.5px;font-weight:800;border-radius:7px;padding:2px 7px}
.k3d-club[hidden],.k3d-leg[hidden]{display:none}
.k3d-tabs button i{font-style:normal;font-size:10.5px;background:${C.volt};color:${C.ink};border-radius:5px;padding:0 4px;margin-left:4px}
.k3d-src{position:absolute;left:8px;right:8px;bottom:8px;z-index:4;background:rgba(255,255,255,.96);border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.38;color:#3A3E48;box-shadow:0 2px 8px rgba(22,24,29,.25);max-height:70%;overflow:auto}
.k3d-src b{color:${C.ink}}
@media (prefers-reduced-motion: reduce){.k3d *{transition:none!important}}
.k3m{position:relative;width:100%;height:100%;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;background:${C.ink}}
.k3m-re{display:none;position:absolute;left:8px;top:10px;z-index:2;min-height:36px;padding:0 13px;border:0;border-radius:18px;background:rgba(255,255,255,.88);color:#16181D;font:inherit;font-size:14px;font-weight:800;cursor:pointer}.k3m.still .k3m-re{display:block}.k3m.still .k3m-bar{visibility:hidden}
.k3m-st{position:relative;flex:1;min-height:0;background:#C9D0DA}
.k3m-st canvas{position:absolute;inset:0}
.k3m-cue{flex-shrink:0;color:#fff;padding:6px 10px 7px;font-size:12.5px;line-height:1.3;font-weight:700;text-align:left;min-height:48px}
.k3m-cue b{color:#E0B13A;margin-right:5px}
.k3m-bar{position:absolute;left:0;right:0;top:0;height:4px;z-index:2;background:rgba(22,24,29,.12)}.k3m-bar i{display:block;height:100%;background:#C8102E}

`;

export class KickUI {
  constructor(engine) {
    this.E = engine; this.st = null; this.raf = 0; this.running = false;
    engine.controls.addEventListener('change', () => {
      if (engine.silent || !this.el || !engine.cur) return;
      this.st.view = ''; if (!this.st.playing || !this.running) this.draw(true);
    });
  }
  open(opts = {}) {
    const E = this.E;
    this.close();
    if (!document.getElementById('k3d-css')) { const s = document.createElement('style'); s.id = 'k3d-css'; s.textContent = CSS; document.head.appendChild(s); }
    // dans la simulation et l'appli : posé sur le téléphone (à côté de .screen, que render() réécrit sans arrêt)
    const host = opts.host || document.querySelector('.phone') || document.body;
    const el = document.createElement('div'); el.className = 'k3d'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Démo 3D du coup de pied');
    if (host.classList.contains('phone')) el.classList.add('k3d-phone');
    host.appendChild(el); this.el = el;
    const id = KICKS[opts.kick] ? opts.kick : 'tuit';
    this.st = {
      id, list: opts.list || [id], sex: opts.sex === 'f' ? 'f' : 'm', leg: opts.leg === 'L' ? 'L' : 'R',
      t: 0, playing: !opts.paused, speed: opts.speed || 0.5, phases: !!opts.phases, trace: true, ghosts: false, keys: true, view: opts.view || 'cote', wait: false, mode: opts.mode || 'coup', n: 0,
    };
    this.uiKey = this.lbKey = ''; this.build(); this.load();
    try { el.querySelector('.k3d-x').focus({ preventScroll: true }); } catch (e) {}
    this.last = performance.now();
    if (!opts.noLoop) this.start();
    return this;
  }
  close() {
    this.stop();
    if (this.el) { this.el.remove(); this.el = null; }
    if (this.onClose) { const f = this.onClose; this.onClose = null; f(); }
  }
  start() { if (this.running) return; this.running = true; this.last = performance.now(); const loop = now => { if (!this.running) return; if (now - this.last > 15) this.tick(now); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  build() {
    const st = this.st, el = this.el;
    el.innerHTML = `
      <div class="k3d-hd"><div class="k3d-ttl"><div class="k3d-nm"><b data-k="name"></b><small data-k="ko" lang="ko"></small></div><span data-k="sub"></span><em class="k3d-club" data-k="club" hidden></em></div><button class="k3d-x" data-a="close" aria-label="Fermer">${ICO.close}</button></div>
      ${st.list.length > 1 ? `<div class="k3d-tabs" role="tablist">${st.list.map(k => `<button data-kick="${k}" role="tab">${KICKS[k].name}${KICKS[k].club ? '<i>club</i>' : ''}</button>`).join('')}</div>` : ''}
      <div class="k3d-stage" data-k="stage"><div class="k3d-views">${[['face', 'Face'], ['cote', 'Côté'], ['dessus', 'Dessus'], ['derriere', 'Derrière']].map(([k, l]) => `<button data-view="${k}" title="${k === 'derriere' ? 'Vue du pratiquant' : ''}">${l}</button>`).join('')}</div><div data-k="labels"></div><canvas class="k3d-two" data-k="two" hidden></canvas><div class="k3d-coach" data-k="coach" role="status" hidden></div><em class="k3d-gb ok" hidden>Bien</em><em class="k3d-gb no" hidden>Erreur</em><div class="k3d-seg k3d-leg" role="group" aria-label="Jambe qui frappe"><button data-leg="L">Gauche</button><button data-leg="R">Droite</button></div><button class="k3d-next" data-a="nextphase" hidden>Phase suivante</button><div class="k3d-src" data-k="src" hidden></div></div>
      <div class="k3d-ph"><div class="k3d-rib"><div class="k3d-segs" data-k="segs"></div><div class="k3d-head" data-k="head"></div><input type="range" min="0" max="1000" step="1" data-k="range" aria-label="Avancer dans le mouvement"></div>
        <div class="k3d-card"><div class="k3d-num" data-k="num"></div><div class="k3d-cue"><b data-k="pname"></b><span data-k="pcue"></span></div></div></div>
      <div class="k3d-ctl"><button class="k3d-step" data-a="back" aria-label="Image précédente">${ICO.prev}</button><button class="k3d-play" data-a="play" aria-label="Lecture"></button><button class="k3d-step" data-a="fwd" aria-label="Image suivante">${ICO.next}</button>
        <div class="k3d-seg" role="group" aria-label="Vitesse">${[[0.25, '0,25×'], [0.5, '0,5×'], [1, '1×']].map(([v, l]) => `<button data-speed="${v}">${l}</button>`).join('')}</div></div>
      <div class="k3d-opts"><button data-opt="phases" title="Mode phases : arrêt à la fin de chaque phase">Phases</button><button data-opt="trace">Trace</button><button data-opt="ghosts">Fantômes</button><button data-opt="keys" title="Points clés sur le corps">Repères</button><button data-opt="src" data-k="srcbtn">Sources</button></div>
      <div class="k3d-chips" data-k="chips" hidden></div>
      <div class="k3d-nav" data-k="nav"><button data-mode="coup"><svg viewBox="0 0 24 24"><path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7zM3.5 7 12 11.5 20.5 7M12 11.5v10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>Le coup</button><button data-mode="blocs"><svg viewBox="0 0 24 24"><path d="M3 5h5v14H3zM9.5 5h5v14h-5zM16 5h5v14h-5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>Morceaux</button><button data-mode="err"><svg viewBox="0 0 24 24"><path d="M3 12.5 6.5 16 12 8M15 9l6 6M21 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Erreurs</button><button data-a="film" hidden><svg viewBox="0 0 24 24"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5z M15 10.5 21 7v10l-6-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Me filmer</button></div>`;
    el.querySelector('[data-k="stage"]').prepend(this.E.renderer.domElement);
    el.addEventListener('click', e => { e.stopPropagation(); this.click(e); });
    for (const ev of ['pointerdown', 'touchstart', 'keydown']) el.addEventListener(ev, e => e.stopPropagation());
    const rg = el.querySelector('[data-k="range"]');
    rg.addEventListener('input', () => { st.playing = false; st.wait = false; st.t = rg.value / 1000 * this.E.tl.dur; this.draw(); });
    el.addEventListener('keydown', e => {
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); this.toggle(); }
      if (e.key === 'ArrowRight' && e.target.tagName !== 'INPUT') this.step(1);
      if (e.key === 'ArrowLeft' && e.target.tagName !== 'INPUT') this.step(-1);
      if (e.key === 'Escape') this.close();
    });
  }
  load() {
    const st = this.st, E = this.E, kick = KICKS[st.id];
    E.setKick(st.id, st.sex, st.leg);
    st.t = Math.min(st.t, E.tl.dur);
    this.q('name').textContent = kick.name;
    this.q('ko').textContent = kick.ko || '';
    const cl = this.q('club'); cl.hidden = !kick.club && !kick.home; cl.textContent = kick.club ? 'Au club seulement' : kick.home ? 'Bas, sur un sol qui amortit' : ''; cl.title = kick.club || kick.home || '';
    this.el.querySelector('.k3d-leg').hidden = kick.side === '';
    this.q('srcbtn').hidden = !kick.src; if (!kick.src) st.src = false;
    this.q('src').innerHTML = kick.src ? `<b>D'après :</b> ${kick.src}${kick.est ? `<br><b>${kick.est.replace(/^Estimé :/, 'Estimé :</b>')}` : ''}${kick.club ? `<br><b>Au club seulement.</b> ${kick.club.replace(/^Étape 6 : au club seulement\.?\s*/, '').replace(/^Version sautée complète : au club seulement\.\s*/, '')}` : ''}${kick.home ? `<br><b>Chez toi :</b> ${kick.home[0].toLowerCase() + kick.home.slice(1)}` : ''}` : '';
    this.q('sub').textContent = `${kick.fr[0].toUpperCase() + kick.fr.slice(1)}${kick.side === '' ? '' : ', ' + subSide(kick, st.leg)}`;
    const T = E.tl.T, dur = E.tl.dur;
    this.q('segs').innerHTML = kick.phases.map(p => `<i style="flex:${T[p.to] - T[p.from]}" class="${/frappe/i.test(p.name) ? 'hit' : ''}" title="${p.name}"></i>`).join('');
    this.uiKey = '';
    this.errs = ERRORS[st.id] || []; this.blocs = blocsOf(st.id, kick);
    if ((st.mode === 'err' && !this.errs.length) || (st.mode === 'blocs' && !this.blocs.length)) st.mode = 'coup';
    this.setMode(st.mode, true);
    this.look();
    this.draw();
  }
  q(k) { return this.el.querySelector(`[data-k="${k}"]`); }
  aspect() { const s = this.q('stage'); return (s.clientWidth || 340) / (this.st.mode === 'err' ? 2 : 1) / (s.clientHeight || 300); }
  // Le coup | Morceaux (un passage en boucle) | Erreurs (le bon et le mauvais modèle côte à côte, au même instant)
  setMode(m, quiet) {
    const st = this.st, el = this.el, T = this.E.tl.T, k = KICKS[st.id]; if (m !== st.mode) st.n = 0; st.mode = m; st.wait = false; st.src = false;
    if (m !== 'coup') st.phases = false; st.n = Math.min(st.n, Math.max(0, (m === 'err' ? this.errs : this.blocs).length - 1));
    el.classList.toggle('k3d-err', m === 'err'); this.q('two').hidden = m !== 'err'; el.querySelectorAll('.k3d-gb').forEach(e => { e.hidden = m !== 'err'; });
    el.querySelector('.k3d-opts').hidden = m !== 'coup'; const ch = this.q('chips'); ch.hidden = m === 'coup';
    const l = m === 'err' ? this.errs : m === 'blocs' ? this.blocs : [], done = this.done();
    ch.innerHTML = l.map((x, i) => `<button data-n="${i}" class="${i === st.n ? 'on' : ''}${m === 'blocs' && done.includes(x.q) ? ' ok' : ''}" aria-pressed="${i === st.n}">${m === 'blocs' ? `<i>${done.includes(x.q) ? '✓' : i + 1}</i>` : ''}${x.name}</button>`).join('');
    el.querySelectorAll('[data-mode]').forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
    el.querySelector('[data-mode="err"]').hidden = !this.errs.length; el.querySelector('[data-mode="blocs"]').hidden = !this.blocs.length;
    if (m === 'blocs') { this.seg = [T[this.blocs[st.n].from], T[this.blocs[st.n].to]]; st.t = this.seg[0]; st.speed = 0.25; st.playing = true; }
    else if (m === 'err') { this.te = phaseTime(k, T, this.errs[st.n].at); st.t = Math.max(0, this.te - 0.28); st.speed = 0.25; st.playing = true; this.hold = 0; }
    this.E.mark(null); this.uiKey = ''; if (!quiet) { this.look(); this.draw(); }
  }
  // cadrage : tout le geste, ou (erreurs) serré sur le corps à l'instant qui compte
  look() {
    const st = this.st, E = this.E; E.view(st.view || 'cote', this.aspect()); if (st.mode !== 'err') return;
    const base = E.tl, P = []; E.world.updateMatrixWorld(true);
    for (const id of [st.id, st.id + '~' + st.n]) { E.tl = E.timeline(id, st.sex); E.pose(Math.min(this.te, E.tl.dur)); for (const p of Object.values(E.cur.out.J)) if (p && p.isVector3) P.push(p.clone().applyMatrix4(E.world.matrixWorld)); }
    E.tl = base; E.camera.updateMatrixWorld(); const ax = [V(), V(), V()]; E.camera.matrixWorld.extractBasis(...ax);
    const ext = a => { const l = P.map(p => p.dot(a)); return [Math.min(...l), Math.max(...l)]; }, [x, y, z] = ax.map(ext);
    const hs = Math.max((y[1] - y[0] + 0.3) * 1.3, (x[1] - x[0] + 0.3) / this.aspect(), 2.1);   // 1.3 : place des boutons de vue au-dessus de la tête
    const c = V().addScaledVector(ax[0], (x[0] + x[1]) / 2).addScaledVector(ax[1], (y[0] + y[1]) / 2 + hs * 0.075).addScaledVector(ax[2], (z[0] + z[1]) / 2);
    E.controls.target.copy(c); E.camera.position.copy(c).addScaledVector(ax[2], hs / (2 * Math.tan(E.camera.fov * Math.PI / 360))); E.camera.lookAt(c);
  }
  // le coach dit une phrase au bas de l'image, puis s'en va
  say(text, mood, pose, ms = 3200) {
    const b = this.q('coach'); clearTimeout(this.sayT); b.hidden = !text; if (!text) return;
    b.innerHTML = `${this.coach.face(mood, pose)}<span></span>`; b.lastChild.textContent = text; b.classList.remove('hop'); void b.offsetWidth; if (pose === 'cheer') b.classList.add('hop');
    this.sayT = setTimeout(() => { if (this.el) this.q('coach').hidden = true; }, ms);
  }
  done() { return (this.blocDone && this.blocDone(this.st.id)) || []; }
  phaseAt(t, ending = false) { // ending : arrêt en fin de phase -> on montre la phase qui vient de se terminer
    const kick = KICKS[this.st.id], T = this.E.tl.T;
    let i = kick.phases.findIndex(p => (ending ? t <= T[p.to] + 1e-6 : t < T[p.to] - 1e-6)); if (i < 0) i = kick.phases.length - 1;
    return i;
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    const st = this.st, d = b.dataset;
    if (d.a === 'close') return this.close();
    if (d.mode) return this.setMode(d.mode);
    if (d.n) { st.n = +d.n; return this.setMode(st.mode); }
    if (d.a === 'bloc') { const n0 = this.done().length; this.onBloc && this.onBloc(st.id, this.blocs[st.n].q); this.setMode('blocs'); const n1 = this.done().length;
      if (n1 > n0 && this.coach) this.say(n1 >= this.blocs.length ? this.coach.all : this.coach.ok, 'cheer', 'cheer', n1 >= this.blocs.length ? 5000 : 2200); else this.say(''); return; }
    if (d.a === 'blocex') { const x = this.blocs[st.n].ex; this.ret = { id: st.id, n: st.n }; st.id = x; st.mode = 'coup'; st.t = 0; return this.load(); }
    if (d.a === 'blocback') { const r = this.ret; this.ret = null; st.id = r.id; st.t = 0; st.mode = 'blocs'; st.n = r.n; return this.load(); }
    if (d.a === 'film') return this.onFilm && this.onFilm(this.st);
    if (d.a === 'play') return this.toggle();
    if (d.a === 'back') return this.step(-1);
    if (d.a === 'fwd') return this.step(1);
    if (d.a === 'nextphase') { st.wait = false; st.playing = true; st.t += 1e-4; if (st.t >= this.E.tl.dur - 1e-4) st.t = 0; return this.draw(); }
    if (d.speed) { st.speed = +d.speed; return this.draw(); }
    if (d.view) { st.view = d.view; this.look(); return this.draw(); }
    if (d.leg) { st.leg = d.leg; this.load(); return; }
    if (d.kick) { this.ret = null; st.id = d.kick; st.t = 0; st.wait = false; st.view = st.view || 'cote'; this.load(); return; }
    if (d.opt) { st[d.opt] = !st[d.opt]; st.wait = false; return this.draw(); }
  }
  blocExOf() { const b = this.ret && blocsOf(this.ret.id, KICKS[this.ret.id])[this.ret.n]; return b && b.ex; }
  toggle() {
    const st = this.st;
    if (st.mode !== 'coup') { st.playing = !st.playing; return this.draw(); }
    if (st.wait) { this.click({ target: this.el.querySelector('[data-a="nextphase"]') }); return; }
    st.playing = !st.playing; if (st.playing && st.t >= this.E.tl.dur - 1e-4 && !KICKS[st.id].loop) st.t = 0; this.draw();
  }
  step(dir) { const st = this.st; if (st.mode !== 'coup') { const n = (st.mode === 'err' ? this.errs : this.blocs).length; st.n = (st.n + dir + n) % n; this.setMode(st.mode); const c = this.q('chips').children[st.n]; c && c.scrollIntoView({ block: 'nearest', inline: 'center' }); return; } st.playing = false; st.wait = false; st.t = Math.max(0, Math.min(this.E.tl.dur, st.t + dir / 60)); this.draw(); }
  tick(now) {
    const st = this.st, dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now;
    if (st.playing && st.mode !== 'coup') {
      if (st.mode === 'blocs') { const [a, b] = this.seg; st.t += dt * st.speed; if (st.t >= b) { st.t = b; this.pauseB = (this.pauseB || 0) + dt; if (this.pauseB > 0.7) { this.pauseB = 0; st.t = a; } } }
      else if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) st.t += 1e-3; }
      else { const p = st.t; st.t += dt * st.speed; if (p < this.te && st.t >= this.te) { st.t = this.te; this.hold = 1.6; } if (st.t > Math.min(this.E.tl.dur, this.te + 0.35)) st.t = Math.max(0, this.te - 0.28); }
      return this.draw();
    }
    if (st.playing && !st.wait) {
      const T = this.E.tl.T, kick = KICKS[st.id], dur = this.E.tl.dur;
      const p0 = this.phaseAt(st.t);
      let t = st.t + dt * st.speed;
      if (st.phases) {
        const end = T[kick.phases[p0].to];
        if (st.t < end - 1e-6 && t >= end - 1e-6) { t = end; st.wait = true; }
      }
      if (t >= dur) { if (kick.loop || !st.phases) t = kick.loop ? t - dur : dur; if (!kick.loop) { st.playing = false; st.wait = false; this.pauseEnd = now; } }
      st.t = t;
      this.draw();
    } else if (!st.playing && this.pauseEnd && !KICKS[st.id].loop && !st.phases && now - this.pauseEnd > 1200 && st.t >= this.E.tl.dur - 1e-4) {
      // en lecture continue, on rejoue après une courte pause en garde
      this.pauseEnd = 0; st.t = 0; st.playing = true; this.draw();
    }
  }
  draw(camOnly) {
    const st = this.st, E = this.E, el = this.el; if (!el) return;
    const kick = KICKS[st.id], T = E.tl.T, dur = E.tl.dur;
    if (st.mode === 'err') { this.drawErr(); if (camOnly) return; return this.panel(); }
    if (!camOnly) E.pose(st.t);
    const pi = this.phaseAt(st.t, st.wait), ph = kick.phases[pi];
    const labels = E.updateMarkers(ph.focus || [], st.keys, st.trace, st.ghosts, ph.knee || KICK_SIDE);
    const stage = this.q('stage'), w = stage.clientWidth || 340, h = stage.clientHeight || 300;
    E.render(w, h);
    // étiquettes au-dessus du point ; si elles touchent les boutons de vue ou de jambe, elles passent à côté du point (lot Yop)
    const boxes = ['.k3d-views', '.k3d-leg'].map(q => el.querySelector(q)).map(b => [b.offsetLeft - 4, b.offsetTop - 4, b.offsetLeft + b.offsetWidth + 4, b.offsetTop + b.offsetHeight + 4]);
    const lb = labels.map(([k, p, txt]) => {
      const [x, y, ok] = E.project(p, w, h); if (!ok || x <= 30 || x >= w - 30 || y <= 20 || y >= h) return '';
      const lw = txt.length * 7 + 14, lh = 20, hit = (l, t) => l < 2 || l + lw > w - 2 || boxes.some(b => l < b[2] && l + lw > b[0] && t < b[3] && t + lh > b[1]);
      const spots = [['', x, y, x - lw / 2, y - lh * 1.3]]; // [classe, point d'ancrage, coin haut gauche]
      for (const dy of [0, 14, 28]) for (const d of [26, 42]) spots.push(['cote', x + d, y + dy, x + d, y + dy - lh / 2], ['cote g', x - d, y + dy, x - d - lw, y + dy - lh / 2]);
      const s = spots.find(q => !hit(q[3], q[4])); if (!s) return '';
      return `<span class="k3d-lbl ${k} ${s[0]}" style="left:${s[1].toFixed(0)}px;top:${s[2].toFixed(0)}px">${txt}</span>`;
    }).join('');
    if (lb !== this.lbKey) { this.lbKey = lb; this.q('labels').innerHTML = lb; }
    if (camOnly) return;
    this.panel();
  }
  // les deux modèles, l'un après l'autre avec le même moteur, recopiés dans un seul canevas
  drawErr() {
    const st = this.st, E = this.E, stage = this.q('stage'), w = stage.clientWidth || 340, h = stage.clientHeight || 300, two = this.q('two'), pr = E.renderer.getPixelRatio(), e = this.errs[st.n], base = E.tl;
    if (two.width !== Math.round(w * pr) || two.height !== Math.round(h * pr)) { two.width = Math.round(w * pr); two.height = Math.round(h * pr); }
    const g = two.getContext('2d'), hw = Math.floor(w / 2) - 1, near = Math.abs(st.t - this.te) < 0.14;
    [st.id, st.id + '~' + st.n].forEach((id, i) => {
      E.tl = E.timeline(id, st.sex); E.pose(Math.min(st.t, E.tl.dur)); E.updateMarkers([], false, false, false); E.mark(near ? e.mark : null, i ? C.hong : '#1E7B45'); E.render(hw, h);
      g.drawImage(E.renderer.domElement, 0, 0, E.renderer.domElement.width, E.renderer.domElement.height, i ? Math.round((hw + 2) * pr) : 0, 0, Math.round(hw * pr), Math.round(h * pr));
    });
    E.mark(null); E.tl = base; if (this.lbKey) { this.lbKey = ''; this.q('labels').innerHTML = ''; }
  }
  panel() {
    const st = this.st, E = this.E, el = this.el, kick = KICKS[st.id], dur = E.tl.dur, pi = this.phaseAt(st.t, st.wait), ph = kick.phases[pi];
    this.q('range').value = Math.round(st.t / dur * 1000);
    this.q('head').style.left = (st.t / dur * 100).toFixed(2) + '%';
    // le reste du panneau ne change qu'avec la phase ou un réglage : pas de travail à chaque image
    const key = [st.id, pi, st.playing && !st.wait, st.wait, st.speed, st.view, st.leg, st.phases, st.trace, st.ghosts, st.keys, st.src, st.mode, st.n, this.done().join()].join('|');
    if (key === this.uiKey) return; this.uiKey = key;
    [...this.q('segs').children].forEach((s, i) => s.classList.toggle('on', i === pi && !s.classList.contains('hit')));
    this.q('num').innerHTML = `${pi + 1}<small>/${kick.phases.length}</small>`;
    this.q('pname').textContent = ph.name; this.q('pcue').textContent = ph.cue;
    if (st.mode === 'err') { const e = this.errs[st.n]; this.q('num').innerHTML = this.coach ? this.coach.face('sad', 'point') : ''; this.q('pname').textContent = this.coach ? `${this.coach.name} : ${e.see[0].toLowerCase()}${e.see.slice(1)}` : e.see; this.q('pcue').innerHTML = `<b class="k3d-fix">Corrige :</b> ${e.fix}`; }
    if (st.mode === 'blocs') { const b = this.blocs[st.n], ok = this.done().includes(b.q); this.q('num').innerHTML = `${st.n + 1}<small>/${this.blocs.length}</small>`; this.q('pname').textContent = b.name;
      this.q('pcue').innerHTML = `${b.cue}<span class="k3d-bb">${b.ex ? '<button data-a="blocex">Exercice en 3D</button>' : ''}${this.onBloc ? `<button data-a="bloc" class="${ok ? 'on' : ''}" aria-pressed="${ok}">${ok ? 'Acquis' : 'Je le réussis'}</button>` : ''}</span>`; }
    this.q('num').hidden = st.mode === 'err' && !this.coach; this.q('num').classList.toggle('k3d-face', st.mode === 'err'); if (this.sayMode !== st.mode + st.n) { this.sayMode = st.mode + st.n; this.say(''); } const bk = this.ret && st.id === this.blocExOf(); if (bk) this.q('pcue').innerHTML = `${ph.cue}<span class="k3d-bb"><button data-a="blocback">Revenir au ${KICKS[this.ret.id].name}</button></span>`;
    const pb = el.querySelector('[data-a="play"]'); pb.innerHTML = st.playing && !st.wait ? ICO.pause : ICO.play; pb.setAttribute('aria-label', st.playing && !st.wait ? 'Pause' : 'Lecture');
    el.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === st.speed));
    el.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === st.view));
    el.querySelectorAll('[data-leg]').forEach(b => b.classList.toggle('on', b.dataset.leg === st.leg));
    el.querySelectorAll('[data-kick]').forEach(b => b.classList.toggle('on', b.dataset.kick === st.id));
    el.querySelectorAll('[data-opt]').forEach(b => { b.classList.toggle('on', !!st[b.dataset.opt]); b.setAttribute('aria-pressed', !!st[b.dataset.opt]); });
    el.querySelector('[data-a="film"]').hidden = !this.onFilm || !kick.strike || st.id.startsWith('d_');
    this.q('src').hidden = !st.src;
    const nx = el.querySelector('[data-a="nextphase"]'); nx.hidden = !st.wait || st.src;
    nx.textContent = pi + 1 < kick.phases.length ? 'Phase suivante' : 'Recommencer';
  }
}

// Petite vue 3D en boucle (lecteur de séance) : même moteur et même canevas que le visualiseur plein écran,
// qui le reprend quand il s'ouvre. L'élément survit aux rendus de l'appli : mount() le replace dans le nouvel emplacement.
export class MiniView {
  constructor(engine, ui) { this.E = engine; this.ui = ui; this.el = null; this.key = ''; this.t = 0; this.running = false; this.raf = 0; this.pi = -1; this.hold = 0; }
  mount(slot, o = {}) {
    if (!slot) { this.stop(); this.tag = null; return; }
    if (!document.getElementById('k3d-css')) { const st = document.createElement('style'); st.id = 'k3d-css'; st.textContent = CSS; document.head.appendChild(st); }
    const id = KICKS[o.kick] ? o.kick : 'garde', key = [id, o.leg, o.sex, o.view, o.bare ? 1 : 0].join('|');
    if (!this.el) {
      this.el = document.createElement('div'); this.el.className = 'k3m';
      this.el.innerHTML = '<div class="k3m-bar"><i></i></div><div class="k3m-st"></div><div class="k3m-cue" aria-live="polite"></div><button class="k3m-re">Revoir</button>';
      this.el.querySelector('.k3m-re').addEventListener('click', e => { e.stopPropagation(); this.replay(); this.t = 0; this.hold = 0; this.draw(); this.start(); });
    }
    if (key !== this.key) { this.key = key; this.o = { suite: id, id: SUITE[id] ? SUITE[id][0] : id, leg: o.leg === 'L' ? 'L' : 'R', sex: o.sex === 'f' ? 'f' : 'm', speed: o.speed || 0.5, view: o.view || 'cote', bare: !!o.bare, zoom: o.zoom || 0.16 }; this.t = 0; this.pi = -1; this.hold = 0; this.loaded = false; this.replay(); }
    if (this.el.parentNode !== slot) slot.appendChild(this.el);
    if (this.ui && this.ui.el) { this.stop(); return; } // le plein écran a la main
    if (o.tag !== this.tag) { this.tag = o.tag; this.replay(); }
    this.draw(); if (!this.still) this.start();
  }
  // Batterie (28/12/2026) : le mouvement est montré 2 fois (10 s au moins), puis l'image s'arrête sur la pose clé ; « Revoir » le relance.
  replay() { this.n = 0; this.tt = 0; this.still = false; this.el.classList.remove('still'); }
  keyT() { const k = KICKS[this.o.id], T = this.E.tl.T; return k.impact != null ? T[k.impact] : k.air ? (T[k.air[0]] + T[k.air[1]]) / 2 : T[Math.min(2, T.length - 1)]; }
  load() {
    const E = this.E, o = this.o; E.setKick(o.id, o.sex, o.leg);
    const r = this.el.querySelector('.k3m-st').getBoundingClientRect(); E.view(o.view, (r.width || 320) / (r.height || 200));
    E.camera.position.lerp(E.controls.target, o.zoom); E.camera.lookAt(E.controls.target); // petite vue : un peu plus près (aperçu de l'avatar : plus près encore)
    this.loaded = true;
  }
  start() { if (this.running) return; this.running = true; this.last = performance.now(); const loop = now => { if (!this.running) return; this.tick(now); this.to = setTimeout(() => { this.raf = requestAnimationFrame(loop); }, 22); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; clearTimeout(this.to); cancelAnimationFrame(this.raf); }
  tick(now) {
    if (!this.el || !this.el.isConnected || (this.ui && this.ui.el)) { this.stop(); return; }
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now;
    const dur = this.E.tl ? this.E.tl.dur : 1, t0 = this.t, id0 = this.o.id; this.tt += dt;
    if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.t = 0; }
    else { this.t += dt * this.o.speed; if (this.t >= dur) { this.t = dur; this.hold = KICKS[this.o.id].loop ? 0 : 1.0; if (KICKS[this.o.id].loop) this.t = 0;
      const S = SUITE[this.o.suite]; if (S) { this.o.id = S[(S.indexOf(this.o.id) + 1) % S.length] || S[0]; this.t = 0; this.hold = 0; this.loaded = false; } if (!S || this.o.id === S[0]) this.n++; } }
    if (this.o.id === id0 && (this.n >= 2 && this.tt >= 10 || this.n >= 1 && this.tt >= 20)) { const k = Math.min(this.keyT(), dur - 1e-3); if (t0 <= k && this.t >= k) { this.t = k; this.still = true; this.el.classList.add('still'); this.draw(); return this.stop(); } }
    this.draw();
  }
  setT(t) { this.t = t; this.draw(); }
  draw() {
    const E = this.E, o = this.o; if (!this.el || !this.el.isConnected) return;
    if (!this.loaded || E.id !== o.id || E.sex !== o.sex || E.leg !== o.leg) this.load();
    const st = this.el.querySelector('.k3m-st'), cv = E.renderer.domElement; if (cv.parentNode !== st) st.prepend(cv);
    const kick = KICKS[o.id], T = E.tl.T, t = Math.min(this.t, E.tl.dur);
    E.pose(t);
    let pi = kick.phases.findIndex(p => t < T[p.to] - 1e-6); if (pi < 0) pi = kick.phases.length - 1;
    const ph = kick.phases[pi];
    // aperçu de l'avatar (bare) : ni repères ni trace, seulement le corps
    if (o.bare) E.updateMarkers([], false, false, false); else E.updateMarkers(ph.focus || [], true, true, false, ph.knee || KICK_SIDE);
    const r = st.getBoundingClientRect(); E.render(r.width || 320, r.height || 200);
    this.el.querySelector('.k3m-bar i').style.width = (t / E.tl.dur * 100).toFixed(1) + '%';
    if (pi !== this.pi) { this.pi = pi; this.el.querySelector('.k3m-cue').innerHTML = `<b>${pi + 1}/${kick.phases.length} ${ph.name}</b>${ph.cue}`; }
  }
}
export async function createEngine() {
  const B = await loadBody();
  return new Engine(B);
}
export { KICKS, KICK_ORDER };
