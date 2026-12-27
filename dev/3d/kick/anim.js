// Ligne de temps d'un coup : positions clés en angles articulaires -> pose à l'instant t.
// - Rotations (hanches, épaules, tronc, tête, chevilles) : quaternions, spline d'Hermite dans l'espace logarithmique
//   local (pas d'angles d'Euler interpolés, donc pas de saut).
// - Scalaires (genoux, coudes, lacets du bassin et des pieds, talon levé) : Hermite monotone (pas de dépassement).
// - Courbes d'accélération par segment : 'l' (fluide), 'io' (arrêt marqué), 'i' (accélère : frappe), 'o' (freine : retour).
// - Placement : pied d'appui verrouillé (la plante ne bouge pas, le pied pivote autour), centre de masse au-dessus
//   de l'appui, hauteur donnée par la flexion du genou d'appui ; en l'air, centre de masse en parabole (g = 9,81).
import * as THREE from 'three';
import { V, DEG, qAx, limbQuat, trunkQuat, solve, centerOfMass, limbAngles, plantAnkle, handQuat, applyToSkeleton } from './rig.js';

const G = 9.81;
export const LIMITS = { // degrés : limites articulaires actives réalistes (adulte entraîné)
  hipFlex: [-35, 135], hipAbd: [-35, 105], hipRot: [-50, 55], knee: [0, 150], elbow: [0, 132],
  shFlex: [-60, 175], shAbd: [-20, 170], ankle: [-35, 70], trunkFlex: [-30, 60], neckYaw: [-85, 85],
};
const clampA = (v, [a, b]) => Math.max(a, Math.min(b, v));

const EASE = {
  l: u => u,
  io: u => u * u * (3 - 2 * u),
  i: u => u * u * (1.6 - 0.6 * u),            // accélère jusqu'à l'impact
  o: u => 1 - (1 - u) * (1 - u) * (1.6 - 0.6 * (1 - u)), // freine en fin de segment
};

const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function hermite(p0, p1, m0, m1, u, dt) {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 * dt + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1 * dt;
}
function tangent(ps, ts, i) { // pente monotone (Fritsch-Carlson simplifié), en valeur par seconde
  const n = ps.length;
  if (i <= 0 || i >= n - 1) return 0;
  const d0 = (ps[i] - ps[i - 1]) / (ts[i] - ts[i - 1]), d1 = (ps[i + 1] - ps[i]) / (ts[i + 1] - ts[i]);
  if (d0 * d1 <= 0) return 0;
  let m = (ps[i + 1] - ps[i - 1]) / (ts[i + 1] - ts[i - 1]);
  const lim = 3 * Math.min(Math.abs(d0), Math.abs(d1));
  return Math.sign(m) * Math.min(Math.abs(m), lim);
}
function logQ(q) { // quaternion unitaire -> vecteur rotation
  const w = Math.max(-1, Math.min(1, q.w)), s = Math.sqrt(1 - w * w);
  const a = 2 * Math.acos(w);
  return s < 1e-6 ? V(q.x * 2, q.y * 2, q.z * 2) : V(q.x, q.y, q.z).multiplyScalar(a / s);
}
function expQ(v) {
  const a = v.length(); if (a < 1e-9) return new THREE.Quaternion();
  return new THREE.Quaternion().setFromAxisAngle(v.clone().multiplyScalar(1 / a), a);
}

/* ---------- préparation d'un coup ---------- */
// Chaque clé est convertie en valeurs « brutes » (quaternions, radians), puis cuite : pour un pied en appui,
// les angles de la jambe viennent de l'IK de la clé (ainsi la jambe quitte et retrouve le sol sans saut).
export function prepare(R, kick, mesh) {
  const K = kick.keys.map(k => toRaw(k, kick.dur));
  // plantes : une plante reste au même endroit tant que le pied est en appui sans interruption
  for (let i = 0; i < K.length; i++) for (const s of [1, -1]) {
    const p = K[i].plant[s]; if (!p) continue;
    const prev = i ? K[i - 1].plant[s] : null;
    if (prev && p.keep) { p.ball = prev.ball.clone(); }
  }
  if (kick.exo) for (const k of K) for (const s of [1, -1]) {   // exercices : écarts à l'échelle du corps ; pointe relevée : le talon reste posé
    const c = R.standH / STAND_M, p = k.plant[s], h = k.hand[s], L = R.side[s];
    if (p) { p.ball.x *= c; p.ball.z *= c; if (p.heel < 0) p.ball.y = Math.sin(-p.heel) * (L.ballF.z - L.heel.z + 0.012); }
    if (h && !/avantbras|hanche/.test(h.mode)) { h.p.z *= c; if (h.mode !== 'murG') h.p.x *= c; }
  }
  const T = K.map(k => k.t);
  const tl = { kick, K, T, dur: T[T.length - 1], R, mesh, floor: K.some(k => k.gr) };
  for (const k of K) for (const s of [1, -1]) if (k.hand[s]) k.hand[s].q = handAim(R, s, k.hand[s].mode);
  // intervalles en l'air
  tl.air = [];
  for (let i = 0; i < K.length; i++) if (K[i].air) {
    let a = i; while (a > 0 && K[a].air) a--; let b = i; while (b < K.length - 1 && K[b].air) b++;
    if (!tl.air.some(x => x.a === a)) tl.air.push({ a, b, ta: T[a], tb: T[b] });
  }
  // cuisson des clés au sol
  for (let i = 0; i < K.length; i++) if (!K[i].air) {
    const F = frameFromKey(K[i]);
    const out = tl.floor ? ground(tl, F, K[i].gr) : place(R, F, null);
    K[i].root = F.root.clone(); K[i].com = out.com.clone();
    for (const s of [1, -1]) if (K[i].plant[s]) {
      K[i].hip[s] = out.eff['hip' + s].clone(); K[i].knee[s] = out.eff['knee' + s];
      K[i].ankle[s] = out.eff['ankle' + s].clone();
      K[i].toe[s] = qAx('x', -K[i].plant[s].heel);
    }
  }
  for (const A of tl.air) {
    A.c0 = K[A.a].com.clone(); A.c1 = K[A.b].com.clone();
  }
  tl.cache = new Map();
  return tl;
}

// clé de kicks.js (conventions de la fiche du chercheur) -> valeurs internes du squelette (rig.js)
function toRaw(k, dur) {
  const r = { t: k.t * dur, e: k.e || 'l', ek: k.ek || k.e || 'l', air: !!k.air }; // ek : courbe propre aux genoux (fouetté)
  const p = k.pel || [0, 0, 0];
  r.yaw = p[0] * DEG; r.tilt = p[1] * DEG; r.roll = -p[2] * DEG; r.spin = (p[3] || 0) * DEG; // spin : vrille autour de l'axe du corps (lot 3D-3)
  const sp = k.sp || [0, 0, 0];
  r.spine = trunkQuat(sp[0] * DEG, sp[1] * DEG, sp[2] * DEG);
  const hd = k.hd || [0, 0, 0];
  r.neck = trunkQuat(hd[0] * DEG, hd[1] * DEG, hd[2] * DEG);
  r.hip = {}; r.knee = {}; r.ankle = {}; r.toe = {}; r.sh = {}; r.elbow = {}; r.plant = {}; r.pron = {};
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const h = k['hip' + S] || [0, 0, 0]; // rotation + = interne dans la fiche, + = externe dans rig.js
    r.hip[s] = limbQuat(s, clampA(h[0], LIMITS.hipFlex) * DEG, clampA(h[1], LIMITS.hipAbd) * DEG, clampA(-h[2], LIMITS.hipRot) * DEG);
    r.knee[s] = clampA(k['knee' + S] ?? 5, LIMITS.knee) * DEG;
    r.ankle[s] = qAx('x', clampA(-(k['ank' + S] ?? 0), LIMITS.ankle) * DEG); // + = pointe vers le haut dans la fiche
    r.toe[s] = qAx('x', -(k['toe' + S] ?? 0) * DEG);
    const sh = k['sh' + S] || [0, 10, 0];
    r.sh[s] = limbQuat(s, clampA(sh[0], LIMITS.shFlex) * DEG, clampA(sh[1], LIMITS.shAbd) * DEG, -sh[2] * DEG);
    r.elbow[s] = clampA(k['el' + S] ?? 10, LIMITS.elbow) * DEG;
    r.pron[s] = (k['pr' + S] ?? 0) * DEG;
    const f = k['f' + S];
    if (f && !r.air) r.plant[s] = { ball: V(f[0], f[5] || 0, f[1]), yaw: (f[2] || 0) * DEG, heel: (f[3] || 0) * DEG, keep: f[4] !== 'new' };
    else r.plant[s] = null;
  }
  r.hand = {};
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) { const h = k['h' + S]; r.hand[s] = h ? { p: V(h[0], h[1], h[2]), mode: h[3], pole: V(...h[4]) } : null; }
  r.gr = k.root ? { x: k.root[0], z: k.root[1], on: k.on, pin: k.pin || null, line: !!k.line, dy: k.dy || 0 } : null;
  r.w = k.w ?? 0.5; // part du poids sur le pied gauche quand les deux pieds sont au sol
  r.comOff = V((k.comOff || [0, 0])[0], 0, (k.comOff || [0, 0])[1]);
  r.fist = k.fist ?? 1;
  return r;
}

function frameFromKey(k) {
  const pelvis = qAx('y', k.yaw).multiply(qAx('x', k.tilt)).multiply(qAx('z', k.roll)).multiply(qAx('y', k.spin));
  return {
    root: V(0, 0.9, 0), pelvis, spine: k.spine.clone(), neck: k.neck.clone(),
    hip: { 1: k.hip[1].clone(), '-1': k.hip[-1].clone() }, knee: { ...k.knee }, ankle: { 1: k.ankle[1].clone(), '-1': k.ankle[-1].clone() },
    toe: { 1: k.toe[1].clone(), '-1': k.toe[-1].clone() }, sh: { 1: k.sh[1].clone(), '-1': k.sh[-1].clone() }, elbow: { ...k.elbow },
    pron: { ...k.pron }, plant: { 1: k.plant[1] && { ...k.plant[1] }, '-1': k.plant[-1] && { ...k.plant[-1] } },
    ikBlend: { 1: 1, '-1': 1 }, hands: handsOf(k, k, 0), w: k.w, comOff: k.comOff.clone(), fist: k.fist, kneeTarget: { ...k.knee }, air: k.air,
  };
}

/* ---------- exercices : mains posées, corps au sol ---------- */
const STAND_M = 0.93;    // hauteur de hanche du corps d'homme = échelle 1
const POIGNET = 0.052;   // hauteur du poignet, main à plat
function handAim(R, s, mode) {
  if (mode === 'sol') return handQuat(R, s, V(-s * 0.18, -0.06, 1), V(0, -1, 0));
  if (mode === 'mur') return handQuat(R, s, V(0, 1, 0.05), V(0, 0, 1));
  if (mode === 'murG') return handQuat(R, s, V(0.05, 1, 0.1), V(1, 0, 0));
  return null;
}
function handsOf(A, B, u) {
  const o = {};
  for (const s of [1, -1]) {
    const a = A.hand[s], b = B.hand[s]; if (!a && !b) { o[s] = null; continue; }
    const m = a || b, p = a && b ? a.p.clone().lerp(b.p, u) : m.p.clone(), w = a && b ? 1 : a ? 1 - smooth(u) : smooth(u);
    if (m.mode === 'sol') p.y += POIGNET; else if (m.mode === 'mur') p.z -= POIGNET; else if (m.mode === 'murG') p.x -= POIGNET;
    if (w < 1 && m.mode === 'sol') p.y += 0.24 * (1 - w);
    if (m.mode === 'hanche') p.set(0, 0, 0);
    o[s] = { p, mode: m.mode, dir: m.mode === 'avantbras' ? m.p : null, pole: a && b ? a.pole.clone().lerp(b.pole, u) : m.pole, q: m.q || null, w };
  }
  return o;
}
// parties du corps qui peuvent toucher le tapis : quelques centaines de sommets de la peau et du dobok, suivis à chaque image
const PART = { tronc: /^(spine|pelvis|root|breast|clavicle|shoulder)/, haut: /^(spine0[12]|breast|neck|clavicle|shoulder)/, bassin: /^(pelvis|root|spine0[45]|upperleg01)/, flanc: /^(spine|pelvis|root|clavicle|shoulder|upperarm|upperleg|lowerleg)/, genoux: /^(upperleg02|lowerleg)/, genouG: /^(upperleg02|lowerleg)..\.L/, genouD: /^(upperleg02|lowerleg)..\.R/, pieds: /^(foot|toe)/, corps: /^(spine|pelvis|root|breast|clavicle|shoulder|upperleg|lowerleg)/ };
function partOf(mesh, name) {
  const c = mesh.userData.parts || (mesh.userData.parts = {}); if (c[name]) return c[name];
  const g = mesh.geometry, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, ok = mesh.skeleton.bones.map(b => PART[name].test(b.name)), l = [];
  for (let i = 0, n = SI.length / 4; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) if (ok[SI[i * 4 + j]]) w += SW[i * 4 + j]; if (w > 0.6) l.push(i); }
  const st = Math.max(1, Math.floor(l.length / 900)); return (c[name] = l.filter((_, i) => i % st === 0));
}
const _p = V(), _q = V();
function lowest(mesh, idx) {
  const g = mesh.geometry, P = g.attributes.position.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, sk = mesh.skeleton;
  const bm = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]).elements); let lo = 1e9;
  for (const i of idx) { let y = 0; for (let j = 0; j < 4; j++) { const w = SW[i * 4 + j]; if (!w) continue; const e = bm[SI[i * 4 + j]]; y += w * (e[1] * P[i * 3] + e[5] * P[i * 3 + 1] + e[9] * P[i * 3 + 2] + e[13]); } if (y < lo) lo = y; }
  return lo;
}
function ground(tl, F, gr, gr2, u = 0) {
  F.kneeUp = V(0, 0, 1).applyQuaternion(F.pelvis).y > 0.3;
  const R = tl.R, mix = (a, b) => a + (b - a) * u, x = gr2 ? mix(gr.x, gr2.x) : gr.x, z = gr2 ? mix(gr.z, gr2.z) : gr.z;
  F.root.set(x, F.root.y, z);
  if (gr.line) { // corps droit : la hanche est au bout de la jambe tendue, à partir de la cheville
    for (let it = 0; it < 3; it++) {
      const o = solve(R, F), d = V(); for (const s of [1, -1]) {
        const L = R.side[s], dir = V(0, -1, 0).applyQuaternion(F.pelvis.clone().multiply(F.hip[s]));
        d.add(plantAnkle(R, s, F.plant[s]).addScaledVector(dir, -(L.L1 + L.L2) * 0.997).sub(o.J['hip' + s]).multiplyScalar(0.5)); }
      F.root.add(d);
    }
    const o = solve(R, F); o.com = centerOfMass(R, o); return o;
  }
  let o = solve(R, F);
  const at = (o, p) => p === 'kneeC' ? o.J.knee1.clone().add(o.J['knee-1']).multiplyScalar(0.5) : o.J[p];
  const drop = on => lowest(tl.mesh, partOf(tl.mesh, on));
  for (let it = 0; it < 2; it++) {
    applyToSkeleton(R, o, tl.mesh.skeleton, F.fist ?? 1);
    F.root.y -= gr2 && gr2.on !== gr.on ? mix(drop(gr.on), drop(gr2.on)) : drop(gr.on);
    F.root.y -= 0.004 - (gr.dy || 0);   // le tapis cède un peu
    if (gr.pin) { const a = at(o, gr.pin), b = gr2 && gr2.pin ? at(o, gr2.pin) : a; F.root.x += (gr.pin === 'kneeC' || /^knee/.test(gr.pin) && gr2 && gr2.pin !== gr.pin ? 0 : 0); F.root.z += z - mix(a.z, b.z); }
    o = solve(R, F);
  }
  o.com = centerOfMass(R, o); return o;
}

/* ---------- placement du bassin ---------- */
export function place(R, F, airTarget) {
  const planted = [1, -1].filter(s => F.plant[s]);
  let out;
  if (!planted.length) {
    // en l'air : on place le bassin pour que le centre de masse suive la parabole
    for (let it = 0; it < 3; it++) {
      out = solve(R, F); const com = centerOfMass(R, out);
      F.root.add(airTarget.clone().sub(com));
    }
    out = solve(R, F);
    // jamais sous le sol
    let low = Infinity; for (const s of [1, -1]) for (const k of ['ball', 'heel', 'toe']) low = Math.min(low, out.J[k + s].y);
    const lim = 0.012 * (F.clear ?? 1); // marge qui s'annule au contact (décollage, réception) : pas de saut du bassin
    if (low < lim) { F.root.y += lim - low; out = solve(R, F); }
    out.com = centerOfMass(R, out);
    return out;
  }
  // cible du centre de masse : au-dessus des appuis (plante si le talon est levé) ; un pied qui décolle ou se pose
  // (appui partiel) compte au prorata de son engagement, mais ne fixe pas la hauteur
  const full = planted.filter(s => !(F.ikBlend && F.ikBlend[s] < 0.999));
  const engage = s => (full.includes(s) ? 1 : F.ikBlend[s]);
  const raw = s => (planted.length === 1 ? 1 : (s === 1 ? F.w : 1 - F.w)) * engage(s);
  const tot = planted.reduce((a, s) => a + raw(s), 0) || 1;
  const wOf = s => raw(s) / tot;
  // hauteur du bassin : fixée par le pied qui porte le plus ; d'un pied à l'autre, le passage est progressif (F.carry : part de la
  // hauteur donnée par un pied qui décolle ou se pose), sinon le bassin sautait d'un coup quand le pied posé devenait un appui
  let share;
  if (planted.length === 1) share = { [planted[0]]: 1 };
  else {
    const c = F.carry || { 1: 1, '-1': 1 }, k = smooth((F.w - 0.4) / 0.1), l = k * c[1] + (1 - k) * (1 - c[-1]);
    share = { 1: l, '-1': 1 - l };
  }
  for (let it = 0; it < 6; it++) {
    out = solve(R, F);
    const tgt = V();
    for (const s of planted) {
      const pl = F.plant[s];
      const c = out.J['footC' + s].clone().lerp(pl.ball, Math.min(1, pl.heel / (25 * DEG))).setY(0);
      tgt.addScaledVector(c, wOf(s));
    }
    tgt.add(F.comOff);
    const com = centerOfMass(R, out);
    F.root.x += tgt.x - com.x; F.root.z += tgt.z - com.z;
    // hauteur : flexion voulue du genou d'appui principal
    let up = 0;
    for (const s of planted) if (share[s] > 0) {
      const L = R.side[s];
      const H = out.seg.pelvis.apply(L.hip).add(V(F.root.x - out.J.pelvisC.x, 0, F.root.z - out.J.pelvisC.z));
      const A = plantAnkle(R, s, F.plant[s]);
      const hz = Math.hypot(H.x - A.x, H.z - A.z);
      const kn = F.kneeTarget[s];
      const d = Math.sqrt(L.L1 * L.L1 + L.L2 * L.L2 + 2 * L.L1 * L.L2 * Math.cos(kn));
      const dy = Math.sqrt(Math.max(1e-4, d * d - hz * hz));
      up += share[s] * (A.y + dy - H.y);
    }
    F.root.y += up;
    // les autres appuis complets doivent rester atteignables (sinon on descend le bassin)
    const o2 = solve(R, F);
    for (const s of planted) {
      const L = R.side[s], H = o2.J['hip' + s], A = plantAnkle(R, s, F.plant[s]);
      const dmax = (L.L1 + L.L2) * 0.997, hz = Math.hypot(H.x - A.x, H.z - A.z);
      const ymax = A.y + Math.sqrt(Math.max(1e-4, dmax * dmax - hz * hz));
      if (H.y > ymax) F.root.y -= (H.y - ymax) * engage(s); // pied qui décolle ou se pose : contrainte relâchée peu à peu
    }
  }
  out = solve(R, F);
  out.com = centerOfMass(R, out);
  return out;
}

/* ---------- évaluation à l'instant t ---------- */
export function frameAt(tl, t) {
  const { K, T } = tl;
  t = Math.max(0, Math.min(tl.dur, t));
  let i = 0; while (i < K.length - 2 && t >= T[i + 1]) i++;
  const dt = T[i + 1] - T[i];
  const u0 = dt > 0 ? (t - T[i]) / dt : 0;
  const u = EASE[K[i + 1].e] ? EASE[K[i + 1].e](u0) : u0;
  const uk = EASE[K[i + 1].ek] ? EASE[K[i + 1].ek](u0) : u;
  const sc = (get, v = u) => { const ps = K.map(get); return hermite(ps[i], ps[i + 1], tangent(ps, T, i), tangent(ps, T, i + 1), v, dt); };
  const qs = get => {
    const q0 = get(K[i]);
    const rel = j => { const k = K[Math.max(0, Math.min(K.length - 1, j))]; let q = q0.clone().invert().multiply(get(k)); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); return logQ(q); };
    const r = [rel(i - 1), V(), rel(i + 1), rel(i + 2)];
    const tt = j => T[Math.max(0, Math.min(K.length - 1, j))];
    const comp = c => {
      const ps = r.map(v => v[c]), ts = [tt(i - 1), T[i], T[i + 1], tt(i + 2)];
      const fix = (a, b) => (b - a) || 1;
      let m0 = i > 0 ? (ps[2] - ps[0]) / fix(ts[0], ts[2]) : 0, m1 = i + 2 < K.length ? (ps[3] - ps[1]) / fix(ts[1], ts[3]) : 0;
      const d = (ps[2] - ps[1]) / (dt || 1);
      // pas de dépassement : pente nulle aux extremums, bornée à 3x la pente du segment
      if (i > 0 && (ps[1] - ps[0]) * (ps[2] - ps[1]) <= 0) m0 = 0;
      if (i + 2 < K.length && (ps[2] - ps[1]) * (ps[3] - ps[2]) <= 0) m1 = 0;
      const lim = 3 * Math.abs(d) + 1e-9;
      m0 = Math.sign(m0) * Math.min(Math.abs(m0), lim); m1 = Math.sign(m1) * Math.min(Math.abs(m1), lim);
      return hermite(ps[1], ps[2], m0, m1, u, dt);
    };
    return q0.clone().multiply(expQ(V(comp('x'), comp('y'), comp('z'))));
  };
  const A = K[i], B = K[i + 1];
  const yaw = sc(k => k.yaw), tilt = sc(k => k.tilt), roll = sc(k => k.roll), spin = sc(k => k.spin);
  const F = {
    t, seg: i, u,
    pelvis: qAx('y', yaw).multiply(qAx('x', tilt)).multiply(qAx('z', roll)).multiply(qAx('y', spin)),
    spine: qs(k => k.spine), neck: qs(k => k.neck),
    hip: {}, knee: {}, ankle: {}, toe: {}, sh: {}, elbow: {}, pron: {}, plant: {}, ikBlend: {}, carry: { 1: 1, '-1': 1 }, kneeTarget: {},
    w: sc(k => k.w), comOff: V(sc(k => k.comOff.x), 0, sc(k => k.comOff.z)), fist: sc(k => k.fist),
    yaw, tilt, spin,
  };
  for (const s of [1, -1]) {
    F.hip[s] = qs(k => k.hip[s]); F.knee[s] = sc(k => k.knee[s], uk); F.kneeTarget[s] = F.knee[s];
    F.ankle[s] = qs(k => k.ankle[s]); F.toe[s] = qs(k => k.toe[s]);
    F.sh[s] = qs(k => k.sh[s]); F.elbow[s] = sc(k => k.elbow[s]); F.pron[s] = sc(k => k.pron[s]);
    const pa = A.plant[s], pb = B.plant[s];
    const same = pa && pb && Math.hypot(pa.ball.x - pb.ball.x, pa.ball.z - pb.ball.z) < 1e-4 && (tl.kick.exo || pa.ball.y === pb.ball.y);
    const val = (k, f) => k.plant[s] ? k.plant[s][f] : null;
    const scP = f => { const ps = K.map(k => val(k, f)); const j0 = ps.map((v, j) => v ?? ps[j - 1] ?? ps[j + 1] ?? 0); return hermite(j0[i], j0[i + 1], tangent(j0, T, i), tangent(j0, T, i + 1), u, dt); };
    if (same) { F.plant[s] = { ball: pa.ball.y === pb.ball.y ? pa.ball : V(pa.ball.x, Math.max(0, Math.sin(-scP('heel')) * (pa.ball.y / Math.sin(-pa.heel) || pb.ball.y / Math.sin(-pb.heel) || 0)), pa.ball.z), yaw: scP('yaw'), heel: scP('heel') }; F.ikBlend[s] = 1; }
    else if (pa && !A.air) { // décollage : le pied se soulève (talon puis plante), puis la jambe passe aux angles de la clé
      const up = smooth(u0 / 0.45);
      F.plant[s] = { ball: pa.ball.clone().add(V(0, 0.07 * up, 0)), yaw: pa.yaw, heel: pa.heel + Math.max(0, 30 * DEG - pa.heel) * smooth(u0 / 0.3), soft: true };
      F.ikBlend[s] = 1 - (B.air ? smooth(u0 / 0.65) : smooth((u0 - 0.05) / 0.7)); F.carry[s] = 1 - smooth(u0 / 0.5);
      F.lift = s;
    } else if (pb && !B.air) { // pose du pied : la jambe rejoint le point de pose par au-dessus, puis l'appui se reprend
      const up = 1 - smooth((u0 - 0.55) / 0.45);
      F.plant[s] = { ball: pb.ball.clone().add(V(0, 0.07 * up, 0)), yaw: pb.yaw, heel: pb.heel + 20 * DEG * up, soft: true };
      F.ikBlend[s] = A.air ? smooth((u0 - 0.35) / 0.65) : smooth((u0 - 0.15) / 0.7); // en l'air : le pied n'atteint le sol qu'au contact F.carry[s] = smooth((u0 - 0.35) / 0.65);
      if (F.ikBlend[s] <= 0) F.plant[s] = null;
      F.lift = s;
    } else { F.plant[s] = null; F.ikBlend[s] = 0; }
    if (F.plant[s] && F.ikBlend[s] < 1 && !(same)) F.soft = true;
  }
  F.root = V(sc(k => (k.root ? k.root.x : 0)), sc(k => (k.root ? k.root.y : 0.9)), sc(k => (k.root ? k.root.z : 0)));
  if (A.hand[1] || A.hand[-1] || B.hand[1] || B.hand[-1]) F.hands = handsOf(A, B, u);
  if (tl.floor) return { F, out: ground(tl, F, A.gr, B.gr, u), air: false };
  // appui principal (pour la hauteur) : seulement les appuis complets
  const air = tl.air.find(a => t > a.ta && t < a.tb);
  if (air) {
    // les pieds qui décollent / se reposent ne portent rien pendant le vol
    const s0 = (t - air.ta) / (air.tb - air.ta);
    const c = air.c0.clone().lerp(air.c1, s0);
    c.y += 0.5 * G * (t - air.ta) * (air.tb - t);
    // le pied quitte le sol (ou l'atteint) avec le corps : il suit la parabole au lieu de rester collé au sol jambe tendue
    for (const s of [1, -1]) if (F.plant[s]) F.plant[s].ball.y += Math.max(0, c.y - (A.air ? air.c1.y : air.c0.y));
    F.airTarget = c; F.clear = Math.min(1, (t - air.ta) / 0.05, (air.tb - t) / 0.05);
    const keep = {}; for (const s of [1, -1]) { keep[s] = F.plant[s]; }
    // en l'air, aucun pied ne porte : placement balistique, IK partielle seulement pour l'allure des pieds
    const pl = F.plant; F.plant = { 1: null, '-1': null };
    const out = place(tl.R, F, c);
    F.plant = pl;
    if (pl[1] || pl[-1]) { const o2 = solve(tl.R, F); o2.com = out.com; return { F, out: o2, air: true }; }
    return { F, out, air: true };
  }
  if (![1, -1].some(s => F.plant[s] && F.ikBlend[s] >= 0.999) && (F.plant[1] || F.plant[-1])) { // cas limite : on garde le pied le plus engagé
    const s = (F.ikBlend[1] || 0) >= (F.ikBlend[-1] || 0) ? 1 : -1; F.ikBlend[s] = 1;
  }
  const out = place(tl.R, F, null);
  return { F, out, air: false };
}

/* ---------- contrôles (tests) ---------- */
export function jointReport(R, out) {
  const rep = {};
  for (const s of [1, -1]) {
    const [f, a, r] = limbAngles(s, out.eff['hip' + s]);
    rep['hip' + s] = [f, a, r]; rep['knee' + s] = out.eff['knee' + s] / DEG;
    const ank = out.eff['ankle' + s];
    const fwd = V(0, 0, 1).applyQuaternion(ank);
    rep['ankle' + s] = Math.atan2(-fwd.y, fwd.z) / DEG; // flexion plantaire
    const p = V(ank.x, ank.y, ank.z).projectOnVector(V(0, 1, 0)); // torsion = rotation autour de l'axe du tibia
    rep['ankTwist' + s] = 2 * Math.atan2(p.y, ank.w) / DEG;
  }
  return rep;
}
