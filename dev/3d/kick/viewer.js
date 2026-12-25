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
// éducatifs et Momdolyo tchagui (lot 3D-2), figures avancées (lot 3D-3, au club seulement) : même format, même moteur
Object.assign(KICKS, DRILLS, FIGURES, JUMPS, POWER);
for (const id of [...DRILL_ORDER, ...JUMP_ORDER, ...FIGURE_ORDER, ...POWER_ORDER]) if (!KICK_ORDER.includes(id)) KICK_ORDER.push(id);

const C = { ink: '#16181D', chalk: '#EDEEF1', hong: '#C8102E', chung: '#0B4DA2', volt: '#E0B13A', mute: '#5F6472' };
const KICK_SIDE = -1, SUPPORT = 1; // données : jambe droite qui frappe, appui gauche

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
    this.scene = new THREE.Scene();
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.setupScene();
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
    if (!this.tls.has(k)) this.tls.set(k, prepare(this.rig(sex), KICKS[id]));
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
    this.buildGhosts(); this.buildTrace(); this.frameCamera();
  }
  pose(t) {
    const { F, out } = frameAt(this.tl, t);
    applyToSkeleton(this.R, out, this.mesh.skeleton, F.fist ?? 1);
    this.cur = { t, F, out }; this.renderer.shadowMap.needsUpdate = true;
    return this.cur;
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
  }
  view(name, aspect) {
    this.viewName = name;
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
body.app .k3d-film{margin-bottom:calc(14px + var(--sab,0px))}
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
.k3d-film{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 12px 14px;min-height:46px;border:0;border-radius:12px;background:${C.ink};font-weight:800;font-size:15px;flex-shrink:0}.k3d .k3d-film{color:#fff;font-weight:800;font-size:15px}.k3d-film svg{width:22px;height:22px}.k3d-film[hidden]{display:none}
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
      t: 0, playing: !opts.paused, speed: opts.speed || 0.5, phases: !!opts.phases, trace: true, ghosts: false, keys: true, view: opts.view || 'cote', wait: false,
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
  start() { if (this.running) return; this.running = true; this.last = performance.now(); const loop = now => { if (!this.running) return; this.tick(now); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  build() {
    const st = this.st, el = this.el;
    el.innerHTML = `
      <div class="k3d-hd"><div class="k3d-ttl"><div class="k3d-nm"><b data-k="name"></b><small data-k="ko" lang="ko"></small></div><span data-k="sub"></span><em class="k3d-club" data-k="club" hidden></em></div><button class="k3d-x" data-a="close" aria-label="Fermer">${ICO.close}</button></div>
      ${st.list.length > 1 ? `<div class="k3d-tabs" role="tablist">${st.list.map(k => `<button data-kick="${k}" role="tab">${KICKS[k].name}${KICKS[k].club ? '<i>club</i>' : ''}</button>`).join('')}</div>` : ''}
      <div class="k3d-stage" data-k="stage"><div class="k3d-views">${[['face', 'Face'], ['cote', 'Côté'], ['dessus', 'Dessus'], ['derriere', 'Derrière']].map(([k, l]) => `<button data-view="${k}" title="${k === 'derriere' ? 'Vue du pratiquant' : ''}">${l}</button>`).join('')}</div><div data-k="labels"></div><div class="k3d-seg k3d-leg" role="group" aria-label="Jambe qui frappe"><button data-leg="L">Gauche</button><button data-leg="R">Droite</button></div><button class="k3d-next" data-a="nextphase" hidden>Phase suivante</button><div class="k3d-src" data-k="src" hidden></div></div>
      <div class="k3d-ph"><div class="k3d-rib"><div class="k3d-segs" data-k="segs"></div><div class="k3d-head" data-k="head"></div><input type="range" min="0" max="1000" step="1" data-k="range" aria-label="Avancer dans le mouvement"></div>
        <div class="k3d-card"><div class="k3d-num" data-k="num"></div><div class="k3d-cue"><b data-k="pname"></b><span data-k="pcue"></span></div></div></div>
      <div class="k3d-ctl"><button class="k3d-step" data-a="back" aria-label="Image précédente">${ICO.prev}</button><button class="k3d-play" data-a="play" aria-label="Lecture"></button><button class="k3d-step" data-a="fwd" aria-label="Image suivante">${ICO.next}</button>
        <div class="k3d-seg" role="group" aria-label="Vitesse">${[[0.25, '0,25×'], [0.5, '0,5×'], [1, '1×']].map(([v, l]) => `<button data-speed="${v}">${l}</button>`).join('')}</div></div>
      <div class="k3d-opts"><button data-opt="phases" title="Mode phases : arrêt à la fin de chaque phase">Phases</button><button data-opt="trace">Trace</button><button data-opt="ghosts">Fantômes</button><button data-opt="keys" title="Points clés sur le corps">Repères</button><button data-opt="src" data-k="srcbtn">Sources</button></div>
      <button class="k3d-film" data-a="film" hidden><svg viewBox="0 0 24 24"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5z M15 10.5 21 7v10l-6-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Me filmer et comparer</button>`;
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
    E.view(st.view || 'cote', this.aspect());
    this.draw();
  }
  q(k) { return this.el.querySelector(`[data-k="${k}"]`); }
  aspect() { const s = this.q('stage'); return (s.clientWidth || 340) / (s.clientHeight || 300); }
  phaseAt(t, ending = false) { // ending : arrêt en fin de phase -> on montre la phase qui vient de se terminer
    const kick = KICKS[this.st.id], T = this.E.tl.T;
    let i = kick.phases.findIndex(p => (ending ? t <= T[p.to] + 1e-6 : t < T[p.to] - 1e-6)); if (i < 0) i = kick.phases.length - 1;
    return i;
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    const st = this.st, d = b.dataset;
    if (d.a === 'close') return this.close();
    if (d.a === 'film') return this.onFilm && this.onFilm(this.st);
    if (d.a === 'play') return this.toggle();
    if (d.a === 'back') return this.step(-1);
    if (d.a === 'fwd') return this.step(1);
    if (d.a === 'nextphase') { st.wait = false; st.playing = true; st.t += 1e-4; if (st.t >= this.E.tl.dur - 1e-4) st.t = 0; return this.draw(); }
    if (d.speed) { st.speed = +d.speed; return this.draw(); }
    if (d.view) { st.view = d.view; this.E.view(d.view, this.aspect()); return this.draw(); }
    if (d.leg) { st.leg = d.leg; this.load(); return; }
    if (d.kick) { st.id = d.kick; st.t = 0; st.wait = false; st.view = st.view || 'cote'; this.load(); return; }
    if (d.opt) { st[d.opt] = !st[d.opt]; st.wait = false; return this.draw(); }
  }
  toggle() {
    const st = this.st;
    if (st.wait) { this.click({ target: this.el.querySelector('[data-a="nextphase"]') }); return; }
    st.playing = !st.playing; if (st.playing && st.t >= this.E.tl.dur - 1e-4 && !KICKS[st.id].loop) st.t = 0; this.draw();
  }
  step(dir) { const st = this.st; st.playing = false; st.wait = false; st.t = Math.max(0, Math.min(this.E.tl.dur, st.t + dir / 60)); this.draw(); }
  tick(now) {
    const st = this.st, dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now;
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
    this.q('range').value = Math.round(st.t / dur * 1000);
    this.q('head').style.left = (st.t / dur * 100).toFixed(2) + '%';
    // le reste du panneau ne change qu'avec la phase ou un réglage : pas de travail à chaque image
    const key = [st.id, pi, st.playing && !st.wait, st.wait, st.speed, st.view, st.leg, st.phases, st.trace, st.ghosts, st.keys, st.src].join('|');
    if (key === this.uiKey) return; this.uiKey = key;
    [...this.q('segs').children].forEach((s, i) => s.classList.toggle('on', i === pi && !s.classList.contains('hit')));
    this.q('num').innerHTML = `${pi + 1}<small>/${kick.phases.length}</small>`;
    this.q('pname').textContent = ph.name; this.q('pcue').textContent = ph.cue;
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
    if (!slot) { this.stop(); return; }
    if (!document.getElementById('k3d-css')) { const st = document.createElement('style'); st.id = 'k3d-css'; st.textContent = CSS; document.head.appendChild(st); }
    const id = KICKS[o.kick] ? o.kick : 'garde', key = [id, o.leg, o.sex, o.view, o.bare ? 1 : 0].join('|');
    if (!this.el) {
      this.el = document.createElement('div'); this.el.className = 'k3m';
      this.el.innerHTML = '<div class="k3m-bar"><i></i></div><div class="k3m-st"></div><div class="k3m-cue" aria-live="polite"></div>';
    }
    if (key !== this.key) { this.key = key; this.o = { id, leg: o.leg === 'L' ? 'L' : 'R', sex: o.sex === 'f' ? 'f' : 'm', speed: o.speed || 0.5, view: o.view || 'cote', bare: !!o.bare, zoom: o.zoom || 0.16 }; this.t = 0; this.pi = -1; this.hold = 0; this.loaded = false; }
    if (this.el.parentNode !== slot) slot.appendChild(this.el);
    if (this.ui && this.ui.el) { this.stop(); return; } // le plein écran a la main
    this.draw(); this.start();
  }
  load() {
    const E = this.E, o = this.o; E.setKick(o.id, o.sex, o.leg);
    const r = this.el.querySelector('.k3m-st').getBoundingClientRect(); E.view(o.view, (r.width || 320) / (r.height || 200));
    E.camera.position.lerp(E.controls.target, o.zoom); E.camera.lookAt(E.controls.target); // petite vue : un peu plus près (aperçu de l'avatar : plus près encore)
    this.loaded = true;
  }
  start() { if (this.running) return; this.running = true; this.last = performance.now(); const loop = now => { if (!this.running) return; this.tick(now); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  tick(now) {
    if (!this.el || !this.el.isConnected || (this.ui && this.ui.el)) { this.stop(); return; }
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now;
    const dur = this.E.tl ? this.E.tl.dur : 1;
    if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.t = 0; }
    else { this.t += dt * this.o.speed; if (this.t >= dur) { this.t = dur; this.hold = KICKS[this.o.id].loop ? 0 : 1.0; if (KICKS[this.o.id].loop) this.t = 0; } }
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
