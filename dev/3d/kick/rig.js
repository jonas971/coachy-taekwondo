// Squelette cinématique des coups de pied : angles articulaires -> transformations rigides des os MakeHuman.
// Repère du personnage : Y vers le haut, la cible est en +Z. Au repos (angles nuls) le pratiquant regarde +Z,
// son côté gauche est en +X. Côtés : s = 1 gauche (L), s = -1 droite (R).
// Conventions des angles (degrés dans kicks.js) :
//   hanche/épaule [flex, abd, rot] : q = Rx(-flex) · Rz(s·abd) · Ry(s·rot)  (flexion vers l'avant, abduction vers l'extérieur,
//                                     rotation externe positive). Zéro = segment vertical vers le bas.
//   genou : flexion positive (la jambe se plie vers l'arrière) ; coude : flexion positive (vers l'avant).
//   cheville : flexion plantaire positive (pointe tendue) ; orteils : flexion positive vers le bas.
//   bassin [lacet, bascule avant, inclinaison] ; colonne et tête [flexion, inclinaison latérale, rotation].
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
export const qAx = (ax, a) => Q().setFromAxisAngle(AX[ax], a);
export const DEG = Math.PI / 180;
const DOWN = V(0, -1, 0);

export function limbQuat(s, flex, abd, rot) {
  return qAx('x', -flex).multiply(qAx('z', s * abd)).multiply(qAx('y', s * rot));
}
// inverse de limbQuat (pour les contrôles de limites)
export function limbAngles(s, q) {
  const d = DOWN.clone().applyQuaternion(q);
  const abd = Math.asin(Math.max(-1, Math.min(1, s * d.x)));
  const flex = Math.atan2(d.z, -d.y);
  const sw = qAx('x', -flex).multiply(qAx('z', s * abd));
  const tw = sw.invert().multiply(q);
  const rot = 2 * Math.atan2(tw.y, tw.w) * s;
  return [flex / DEG, abd / DEG, wrapDeg(rot / DEG)];
}
export const wrapDeg = a => ((a + 540) % 360) - 180;
export function trunkQuat(flex, lat, twist) { // flexion avant, inclinaison vers la gauche, rotation vers la gauche
  return qAx('y', twist).multiply(qAx('x', flex)).multiply(qAx('z', -lat));
}
function swingTwist(q, axis) { // q = swing · twist, twist autour de axis
  const p = V(q.x, q.y, q.z).projectOnVector(axis);
  const tw = new THREE.Quaternion(p.x, p.y, p.z, q.w);
  if (tw.lengthSq() < 1e-12) tw.identity(); else tw.normalize();
  const sw = q.clone().multiply(tw.clone().invert());
  return [sw, tw];
}
const powQ = (q, f) => Q().slerp(q, f);

// Transformation rigide d'un segment : x_posé = q · x_repos + t
class Rigid {
  constructor() { this.q = Q(); this.t = V(); }
  set(q, pivotRest, pivotPosed) { this.q.copy(q); this.t.copy(pivotPosed).sub(pivotRest.clone().applyQuaternion(q)); return this; }
  apply(p) { return p.clone().applyQuaternion(this.q).add(this.t); }
  matrix(m) { return m.compose(this.t, this.q, V(1, 1, 1)); }
  copy(r) { this.q.copy(r.q); this.t.copy(r.t); return this; }
}

/* ---------- construction ---------- */
export function makeRig(meta, sex) {
  const M = meta[sex], H = n => V(...M.head[n]), Tl = n => V(...M.tail[n]);
  const bones = meta.bones.map(b => b.n), bidx = Object.fromEntries(bones.map((n, i) => [n, i]));
  const R = { meta, sex, bones, bidx, side: {}, M };
  R.hipC = H('upperleg01.L').add(H('upperleg01.R')).multiplyScalar(0.5);
  R.spine = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'].map(n => ({ n, h: H(n) }));
  R.neck = ['neck01', 'neck02', 'neck03', 'head'].map(n => ({ n, h: H(n) }));
  R.headTop = Tl('head');
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const hip = H('upperleg01.' + S), knee = H('lowerleg01.' + S), ankle = H('foot.' + S);
    const ballJ = H('toe1-1.' + S).add(H('toe5-1.' + S)).multiplyScalar(0.5);
    const ballF = V(ballJ.x, 0, ballJ.z);
    const sh = H('upperarm01.' + S), el = H('lowerarm01.' + S), wr = H('wrist.' + S), clav = H('clavicle.' + S), sh01 = H('shoulder01.' + S);
    const Nth = Q().setFromUnitVectors(DOWN, knee.clone().sub(hip).normalize());
    const Nsh = Q().setFromUnitVectors(DOWN, ankle.clone().sub(knee).normalize());
    let Nua = Q().setFromUnitVectors(DOWN, el.clone().sub(sh).normalize());
    const dfa = wr.clone().sub(el).normalize();
    let d = dfa.clone().applyQuaternion(Nua.clone().invert());
    const phi = Math.atan2(d.x, d.z);
    Nua = Nua.multiply(qAx('y', phi));
    d = dfa.clone().applyQuaternion(Nua.clone().invert());
    const e0 = Math.atan2(d.z, -d.y);
    const Nfa = Nua.clone().multiply(qAx('x', -e0));
    // repères de la main : axe de flexion des doigts (index -> auriculaire)
    const across = H('finger2-1.' + S).sub(H('finger5-1.' + S)).normalize();
    R.side[s] = {
      S, hip, knee, ankle, ballJ, ballF, sh, el, wr, clav, sh01,
      L1: hip.distanceTo(knee), L2: knee.distanceTo(ankle), A1: sh.distanceTo(el), A2: el.distanceTo(wr),
      Nth, Nsh, Nua, Nfa, e0, across,
      thighAxis: knee.clone().sub(hip).normalize(), uaAxis: el.clone().sub(sh).normalize(), faAxis: dfa,
      heel: V(ankle.x, 0, ankle.z - 0.075), toeTip: V(ballJ.x, 0, ballJ.z + 0.075),
    };
  }
  R.standH = R.hipC.y; // hauteur du bassin debout jambes droites (repos MakeHuman)
  // segments du calcul du centre de masse (fractions de masse de de Leva 1996)
  R.mass = { pelvis: 0.142, abdomen: 0.139, thorax: 0.216, head: 0.081, thigh: 0.1, shank: 0.0465, foot: 0.0145, ua: 0.028, fa: 0.016, hand: 0.006 };
  R.segOf = boneSegments(bones, meta);
  return R;
}

// chaque os MakeHuman -> nom de segment piloté (les os non listés suivent leur parent)
export function boneSegments(bones, meta) {
  const seg = {};
  const fix = { root: 'pelvis', spine05: 'spine05', spine04: 'spine04', spine03: 'spine03', spine02: 'spine02', spine01: 'spine01', 'breast.L': 'spine02', 'breast.R': 'spine02', neck01: 'neck01', neck02: 'neck02', neck03: 'neck03', head: 'head' };
  Object.assign(seg, fix);
  for (const S of ['L', 'R']) {
    Object.assign(seg, {
      ['pelvis.' + S]: 'pelvis.' + S, ['upperleg01.' + S]: 'thigh1.' + S, ['upperleg02.' + S]: 'thigh.' + S,
      ['lowerleg01.' + S]: 'shin.' + S, ['lowerleg02.' + S]: 'shin.' + S, ['foot.' + S]: 'foot.' + S,
      ['clavicle.' + S]: 'clav.' + S, ['shoulder01.' + S]: 'sh01.' + S, ['upperarm01.' + S]: 'ua1.' + S, ['upperarm02.' + S]: 'ua.' + S,
      ['lowerarm01.' + S]: 'fa1.' + S, ['lowerarm02.' + S]: 'fa.' + S, ['wrist.' + S]: 'hand.' + S,
    });
  }
  bones.forEach((n, i) => {
    if (seg[n]) return;
    if (/^toe/.test(n)) { seg[n] = 'toes.' + n.slice(-1); return; }
    if (/^(finger|metacarpal)/.test(n)) { seg[n] = 'f:' + n; return; }
    let p = meta.bones[i].p; while (p >= 0 && !seg[bones[p]]) p = meta.bones[p].p;
    seg[n] = p >= 0 ? seg[bones[p]] : 'pelvis';
  });
  return seg;
}

/* ---------- résolution d'une pose ----------
 F (pose évaluée) : { root:V, pelvis:Q (monde), spine:Q, neck:Q (tête / thorax), hip:{1:Q,-1:Q}, knee:{}, ankle:{}, toe:{},
     sh:{1:Q,-1:Q}, elbow:{}, fist:0..1, plant:{1: null|{ball:V, yaw, heel}, -1: ...}, ikBlend:{1:0..1,-1:0..1} }
 Résultat : segments (Rigid), articulations posées, et angles effectifs des jambes en appui (pour les contrôles). */
export function solve(R, F, out) {
  out = out || { seg: {}, J: {}, eff: {} };
  const seg = name => out.seg[name] || (out.seg[name] = new Rigid());
  const J = out.J;
  // bassin et colonne
  const qp = F.pelvis.clone();
  seg('pelvis').set(qp, R.hipC, F.root);
  let prev = seg('pelvis'), qprev = qp;
  const fr = [0.12, 0.3, 0.5, 0.75, 1];
  R.spine.forEach((b, i) => {
    const q = qp.clone().multiply(powQ(F.spine, fr[i]));
    const pos = prev.apply(b.h);
    seg(b.n).set(q, b.h, pos); prev = seg(b.n); qprev = q;
  });
  const qch = qprev, chest = prev;
  J.chest = chest.apply(R.spine[4].h);
  const nf = [0.25, 0.5, 0.75, 1];
  R.neck.forEach((b, i) => {
    const q = qch.clone().multiply(powQ(F.neck, nf[i]));
    seg(b.n).set(q, b.h, prev.apply(b.h)); prev = seg(b.n);
  });
  J.head = prev.apply(R.neck[3].h.clone().lerp(R.headTop, 0.45));
  J.headTop = prev.apply(R.headTop);
  J.gaze = V(0, 0, 1).applyQuaternion(prev.q);
  J.pelvisC = F.root.clone();
  for (const s of [1, -1]) {
    const L = R.side[s], S = L.S;
    // ---------- jambe ----------
    const H = seg('pelvis').apply(L.hip);
    let Wth, Wsh, Wft, Wtoe, K, A, kneeA;
    const fkTh = qp.clone().multiply(F.hip[s]);
    const fkSh = fkTh.clone().multiply(qAx('x', F.knee[s]));
    let ik = null;
    // alignement du genou sur le pied : seulement en appui sur une jambe (fondu quand l'autre pied se pose ou décolle)
    const solo = F.plant[-s] ? 1 - (F.ikBlend ? F.ikBlend[-s] ?? 1 : 1) : 1;
    if (F.plant[s]) ik = plantIK(R, s, H, F.plant[s], qp, solo, F.kneeUp);
    const w = ik ? (F.ikBlend ? F.ikBlend[s] : 1) : 0;
    if (w > 0) {
      Wth = fkTh.clone().slerp(ik.Wth, w); Wsh = fkSh.clone().slerp(ik.Wsh, w);
    } else { Wth = fkTh; Wsh = fkSh; }
    const fkFt = Wsh.clone().multiply(F.ankle[s]);
    if (w > 0) {
      Wft = fkFt.clone().slerp(ik.Wft, w);
      Wtoe = fkFt.clone().multiply(F.toe[s]).slerp(ik.Wtoe, w);
    } else { Wft = fkFt; Wtoe = fkFt.clone().multiply(F.toe[s]); }
    // pied qui ne porte pas : il ne traverse jamais le sol. Correction continue (lot « Mouvements détaillés » ; avant : flexions
    // par pas de 7° et seuil brusque, d'où un bond du pied au décollage) : la cheville monte de ce qui manque, le pied garde son
    // orientation, le genou se plie de ce qu'il faut ; la hauteur demandée grandit avec la part de la jambe déjà libérée.
    if (w < 0.999) {
      const free = Math.min(1, (1 - w) / 0.4), lim = 0.014 * free * free * (3 - 2 * free) - 0.002 * (1 - free);
      const shinV = sh => V(0, -L.L2, 0).applyQuaternion(sh), k0 = V(0, -L.L1, 0).applyQuaternion(Wth), a0 = k0.clone().add(shinV(Wsh)); // depuis la hanche
      const fp = p => a0.y + H.y + p.clone().sub(L.ankle).applyQuaternion(Wft).y;
      const tp = p => fp(L.ballJ) + p.clone().sub(L.ballJ).applyQuaternion(Wtoe).y;
      const miss = lim - Math.min(fp(L.heel), fp(L.ballF), tp(L.toeTip), tp(L.ballF));
      if (miss > 0) {
        const a1 = a0.clone().add(V(0, miss, 0)), want = a1.length(), relSh = Wth.clone().invert().multiply(Wsh);
        const bent = dk => Wth.clone().multiply(relSh).multiply(qAx('x', dk));
        let lo = 0, hi = 100 * DEG; for (let it = 0; it < 16; it++) { const m = (lo + hi) / 2; if (k0.clone().add(shinV(bent(m))).length() > want) lo = m; else hi = m; }
        const sh = bent(lo), turn = Q().setFromUnitVectors(k0.clone().add(shinV(sh)).normalize(), a1.normalize());
        Wth = turn.clone().multiply(Wth); Wsh = turn.multiply(sh);
      }
    }
    K = H.clone().add(V(0, -L.L1, 0).applyQuaternion(Wth));
    A = K.clone().add(V(0, -L.L2, 0).applyQuaternion(Wsh));
    const qth = Wth.clone().multiply(L.Nth.clone().invert());
    // os de correction : pelvis.S prend une part de la flexion de hanche (pli de fesse et aine plus doux)
    const [sw] = swingTwist(qp.clone().invert().multiply(qth), L.thighAxis);
    seg('pelvis.' + S).set(qp.clone().multiply(powQ(sw, 0.22)), L.hip, H);
    const [sw2, tw2] = swingTwist(qp.clone().invert().multiply(qth), L.thighAxis);
    seg('thigh1.' + S).set(qp.clone().multiply(sw2).multiply(powQ(tw2, 0.55)), L.hip, H);
    seg('thigh.' + S).set(qth, L.hip, H);
    seg('shin.' + S).set(Wsh.clone().multiply(L.Nsh.clone().invert()), L.knee, K);
    seg('foot.' + S).set(Wft, L.ankle, A);
    const bj = seg('foot.' + S).apply(L.ballJ);
    seg('toes.' + S).set(Wtoe, L.ballJ, bj);
    J['hip' + s] = H; J['knee' + s] = K; J['ankle' + s] = A; J['ball' + s] = seg('foot.' + S).apply(L.ballF);
    J['heel' + s] = seg('foot.' + S).apply(L.heel.clone().setY(0.03));
    J['toe' + s] = seg('toes.' + S).apply(L.toeTip.clone().setY(0.01));
    J['instep' + s] = seg('foot.' + S).apply(L.ankle.clone().lerp(L.ballJ, 0.55).add(V(0, 0.035, 0)));
    J['footC' + s] = seg('foot.' + S).apply(L.ankle.clone().lerp(L.ballJ, 0.4).setY(0.0));
    out.eff['hip' + s] = qp.clone().invert().multiply(Wth);
    out.eff['knee' + s] = Math.acos(Math.max(-1, Math.min(1, V(0, -1, 0).applyQuaternion(Wth).dot(V(0, -1, 0).applyQuaternion(Wsh)))));
    out.eff['ankle' + s] = Wsh.clone().invert().multiply(Wft);
    out.eff['ik' + s] = ik ? ik.reach : null;
    // ---------- bras ----------
    if (F.hands && F.hands[s]) armIK(R, F, s, qch, chest);
    const qcl = qch.clone();
    seg('clav.' + S).set(qcl, L.clav, chest.apply(L.clav));
    const Wua = qch.clone().multiply(F.sh[s]);
    const qua = Wua.clone().multiply(L.Nua.clone().invert());
    const [swa] = swingTwist(qch.clone().invert().multiply(qua), L.uaAxis);
    seg('sh01.' + S).set(qch.clone().multiply(powQ(swa, 0.28)), L.sh01, chest.apply(L.sh01));
    const Sp = seg('sh01.' + S).apply(L.sh);
    const [swb, twb] = swingTwist(qch.clone().invert().multiply(qua), L.uaAxis);
    seg('ua1.' + S).set(qch.clone().multiply(swb).multiply(powQ(twb, 0.5)), L.sh, Sp);
    seg('ua.' + S).set(qua, L.sh, Sp);
    const E = Sp.clone().add(V(0, -L.A1, 0).applyQuaternion(Wua));
    const Wfa = Wua.clone().multiply(qAx('x', -F.elbow[s])).multiply(qAx('y', s * (F.pron ? F.pron[s] : 0)));
    const qfa = Wfa.clone().multiply(L.Nfa.clone().invert());
    const [swc, twc] = swingTwist(qua.clone().invert().multiply(qfa), L.faAxis);
    seg('fa1.' + S).set(qua.clone().multiply(swc).multiply(powQ(twc, 0.4)), L.el, E);
    seg('fa.' + S).set(qfa, L.el, E);
    seg('hand.' + S).set(qfa, L.el, E);
    if (F.hands && F.hands[s] && F.hands[s].q) { const h = F.hands[s], wp = seg('hand.' + S).apply(L.wr); seg('hand.' + S).set(qfa.clone().slerp(h.q, h.w), L.wr, wp); }
    J['sh' + s] = Sp; J['el' + s] = E; J['wr' + s] = seg('hand.' + S).apply(L.wr);
    J['fist' + s] = seg('hand.' + S).apply(L.wr.clone().lerp(R.side[s].wr.clone().add(L.faAxis.clone().multiplyScalar(0.08)), 1));
  }
  return out;
}

// main posée (exercices) : épaule et coude trouvés pour que le poignet soit en h.p ; h.w = part de la main posée (0 = angles de la clé)
function armIK(R, F, s, qch, chest) {
  const L = R.side[s], h = F.hands[s], sh0 = F.sh[s].clone(), el0 = F.elbow[s]; let q = sh0.clone(), el = el0;
  for (let it = 0; it < 4; it++) {
    const qua = qch.clone().multiply(q).multiply(L.Nua.clone().invert());
    const [swa] = swingTwist(qch.clone().invert().multiply(qua), L.uaAxis);
    const Sp = new Rigid().set(qch.clone().multiply(powQ(swa, 0.28)), L.sh01, chest.apply(L.sh01)).apply(L.sh);
    // « avantbras » : coude à l'aplomb de l'épaule, avant-bras posé vers h.dir ; « hanche » : main posée sur la taille
    if (h.mode === 'avantbras') h.p = V(Sp.x, 0.055, Sp.z).addScaledVector(h.dir, L.A2);
    if (h.mode === 'hanche') h.p = F.root.clone().add(V(s * 0.185, 0.1, 0.035).applyQuaternion(F.pelvis));
    const d = h.p.clone().sub(Sp), dist = Math.max(0.12, Math.min((L.A1 + L.A2) * 0.998, d.length())); d.normalize();
    const pole = h.pole.clone().sub(d.clone().multiplyScalar(h.pole.dot(d))).normalize();
    const a = (L.A1 * L.A1 - L.A2 * L.A2 + dist * dist) / (2 * dist), hg = Math.sqrt(Math.max(1e-6, L.A1 * L.A1 - a * a));
    const u = d.clone().multiplyScalar(a).addScaledVector(pole, hg).normalize(), f = d.clone().multiplyScalar(dist).addScaledVector(u, -L.A1).normalize();
    const y = u.clone().negate(), z = f.clone().sub(u.clone().multiplyScalar(f.dot(u))); if (z.lengthSq() < 1e-8) z.copy(pole).negate(); z.normalize();
    q = qch.clone().invert().multiply(Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)));
    el = Math.acos(Math.max(-1, Math.min(1, u.dot(f))));
  }
  F.sh = { ...F.sh, [s]: sh0.clone().slerp(q, h.w) }; F.elbow = { ...F.elbow, [s]: el0 + (el - el0) * h.w };
}
// orientation de la main dans le monde : doigts vers `dir`, paume vers `palm`
export function handQuat(R, s, dir, palm) {
  const L = R.side[s], x0 = L.across.clone().multiplyScalar(-1), y0 = L.faAxis.clone(); x0.sub(y0.clone().multiplyScalar(x0.dot(y0))).normalize(); // auriculaire -> index
  const n0 = V().crossVectors(x0, y0), A = new THREE.Matrix4().makeBasis(x0, y0, n0);
  const y1 = dir.clone().normalize(), n1 = palm.clone().multiplyScalar(s === 1 ? 1 : -1).normalize(), x1 = V().crossVectors(y1, n1);
  return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x1, y1, n1).multiply(A.invert()));
}

// talon levé haut (poussée, réception sur la plante) : la peau sous la plante s'épaissit, on remonte l'appui de quelques mm
const lifted = (ball, h) => ball.clone().add(V(0, Math.max(0, h / DEG - 26) * 0.00035, 0));
export function plantAnkle(R, s, pl) {
  const L = R.side[s];
  return lifted(pl.ball, pl.heel).add(L.ankle.clone().sub(L.ballF).applyQuaternion(qAx('y', pl.yaw).multiply(qAx('x', pl.heel))));
}
// pied en appui : la plante (ball) reste fixe, le pied tourne autour (lacet) et le talon se lève (heel)
function plantIK(R, s, H, pl, qp, solo = 1, kneeUp = false) {
  const L = R.side[s];
  const max = (L.L1 + L.L2) * 0.9995, min = Math.abs(L.L1 - L.L2) + 0.02;
  let heel = pl.heel, ball = pl.ball;
  const ank = h => lifted(ball, h).add(L.ankle.clone().sub(L.ballF).applyQuaternion(qAx('y', pl.yaw).multiply(qAx('x', h))));
  if (pl.soft && ank(heel).distanceTo(H) > max) {
    // pied qui décolle ou se pose : il roule sur la plante (talon qui monte) plutôt que de s'étirer, puis quitte le sol
    let lo = heel, hi = Math.max(heel, 42 * DEG);
    if (ank(hi).distanceTo(H) > max) { heel = hi; const A0 = ank(hi), dd = A0.distanceTo(H) - max; ball = ball.clone().add(H.clone().sub(A0).normalize().multiplyScalar(dd)); }
    else { for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (ank(m).distanceTo(H) > max) lo = m; else hi = m; } heel = hi; }
  }
  const Wft = qAx('y', pl.yaw).multiply(qAx('x', heel));
  const Wtoe = heel < 0 ? Wft.clone() : qAx('y', pl.yaw);   // pointe relevée (appui sur le talon) : les orteils suivent le pied
  const A = ank(heel);
  let d = A.clone().sub(H); const dist = d.length(); d.normalize();
  const reach = dist / (L.L1 + L.L2);
  const dc = Math.max(min, Math.min(max, dist));
  // genou dans l'axe des orteils : direction de préférence = avant du pied (+ un peu vers l'extérieur)
  const fwd = V(0, 0, 1).applyQuaternion(qAx('y', pl.yaw)).add(V(s * 0.12, 0, 0).applyQuaternion(qAx('y', pl.yaw)));
  if (kneeUp) { fwd.set(s * 0.06, 1, 0.35); solo = 0; }   // sur le dos ou assis : genoux vers le haut
  let pole = fwd.clone().sub(d.clone().multiplyScalar(fwd.dot(d)));
  if (pole.lengthSq() < 1e-8) pole = V(0, 0, 1).applyQuaternion(qp);
  pole.normalize();
  const a = (L.L1 * L.L1 - L.L2 * L.L2 + dc * dc) / (2 * dc), hgt = Math.sqrt(Math.max(0, L.L1 * L.L1 - a * a));
  // genou au-dessus de l'axe talon-orteils (ni en dedans ni en dehors, fiche §4.1 « genou dans l'axe du pied ») :
  // en appui sur une jambe, on tourne le genou autour de l'axe hanche-cheville jusqu'au plan vertical du pied (au plus 35°)
  const C = H.clone().addScaledVector(d, a);
  if (hgt > 0.03 && solo > 0) {
    const f = V(0, 0, 1).applyQuaternion(qAx('y', pl.yaw)), n = V(-f.z, 0, f.x).normalize();
    const e2 = V().crossVectors(d, pole).normalize(), p1 = n.dot(pole), p2 = n.dot(e2), Rr = Math.hypot(p1, p2);
    if (Rr > 1e-4) {
      const c = Math.max(-1, Math.min(1, (n.dot(A) - n.dot(C)) / (hgt * Rr))), phi = Math.atan2(p2, p1);
      const cand = [phi + Math.acos(c), phi - Math.acos(c)].map(t => Math.atan2(Math.sin(t), Math.cos(t)));
      let th = Math.abs(cand[0]) < Math.abs(cand[1]) ? cand[0] : cand[1];
      th = Math.max(-35 * DEG, Math.min(35 * DEG, th)) * solo;
      pole = pole.clone().multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th)).normalize();
    }
  }
  const K = C.clone().addScaledVector(pole, hgt);
  const Ac = H.clone().addScaledVector(d, dc);
  const tdown = K.clone().sub(H).normalize(), sdir = Ac.clone().sub(K).normalize();
  let back = sdir.clone().sub(tdown.clone().multiplyScalar(sdir.dot(tdown)));
  if (back.lengthSq() < 1e-8) back = pole.clone().negate(); back.normalize();
  const y = tdown.clone().negate(), z = back.clone().negate(), x = V().crossVectors(y, z);
  const Wth = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const kn = Math.acos(Math.max(-1, Math.min(1, tdown.dot(sdir))));
  const Wsh = Wth.clone().multiply(qAx('x', kn));
  return { Wth, Wsh, Wft, Wtoe, reach };
}

/* ---------- centre de masse ---------- */
export function centerOfMass(R, out) {
  const J = out.J, m = R.mass, seg = out.seg;
  const acc = V(); let tot = 0;
  const add = (p, w) => { acc.addScaledVector(p, w); tot += w; };
  add(seg.pelvis.apply(R.hipC.clone().add(V(0, 0.04, -0.01))), m.pelvis);
  add(seg.spine04.apply(R.spine[1].h.clone().add(V(0, 0.03, 0.02))), m.abdomen);
  add(seg.spine02.apply(R.spine[3].h.clone().add(V(0, 0.08, 0.03))), m.thorax);
  add(J.head, m.head);
  for (const s of [1, -1]) {
    add(J['hip' + s].clone().lerp(J['knee' + s], 0.41), m.thigh);
    add(J['knee' + s].clone().lerp(J['ankle' + s], 0.44), m.shank);
    add(J['ankle' + s].clone().lerp(J['ball' + s], 0.45), m.foot);
    add(J['sh' + s].clone().lerp(J['el' + s], 0.42), m.ua);
    add(J['el' + s].clone().lerp(J['wr' + s], 0.43), m.fa);
    add(J['wr' + s], m.hand);
  }
  return acc.multiplyScalar(1 / tot);
}

/* ---------- os MakeHuman ---------- */
const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();
export function applyToSkeleton(R, out, skeleton, fist = 0.9) {
  const M = R.M;
  const fingerRot = fingerPose(R, out, fist);
  skeleton.bones.forEach((b, i) => {
    const name = R.bones[i]; const sg = R.segOf[name];
    let rig;
    if (sg.startsWith('f:')) rig = fingerRot[name];
    else rig = out.seg[sg];
    rig.matrix(_m);
    b.matrixWorld.multiplyMatrices(_m, _t.makeTranslation(...M.head[name]));
  });
}

// poings fermés : chaque phalange tourne autour de l'axe index -> auriculaire, à partir de la main
function fingerPose(R, out, k) {
  const res = {}, M = R.M;
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const hand = out.seg['hand.' + S], ax = R.side[s].across.clone().multiplyScalar(s);
    for (const f of [2, 3, 4, 5]) {
      const mc = f === 2 ? 'metacarpal1' : f === 3 ? 'metacarpal2' : f === 4 ? 'metacarpal3' : 'metacarpal4';
      res[mc + '.' + S] = hand;
      let parent = hand;
      [80, 95, 65].forEach((deg, j) => {
        const n = `finger${f}-${j + 1}.${S}`; const h = V(...M.head[n]);
        const q = parent.q.clone().multiply(Q().setFromAxisAngle(ax, -deg * DEG * k));
        const r = new Rigid().set(q, h, parent.apply(h)); res[n] = r; parent = r;
      });
    }
    // pouce : replié devant l'index et le majeur
    let parent = hand;
    const tax = R.side[s].faAxis.clone();
    [[25, ax], [35, ax], [30, ax]].forEach(([deg, a], j) => {
      const n = `finger1-${j + 1}.${S}`; const h = V(...M.head[n]);
      const q = parent.q.clone().multiply(Q().setFromAxisAngle(j === 0 ? tax.clone().multiplyScalar(-s) : a, (j === 0 ? 30 : -deg) * DEG * k));
      const r = new Rigid().set(q, h, parent.apply(h)); res[n] = r; parent = r;
    });
    for (const n of R.bones) if (n.endsWith('.' + S) && R.segOf[n].startsWith('f:') && !res[n]) {
      // os de doigt restants (bases) : suivent la phalange parente
      let p = R.meta.bones[R.bidx[n]].p; while (p >= 0 && !res[R.bones[p]] && !out.seg[R.segOf[R.bones[p]]]) p = R.meta.bones[p].p;
      res[n] = res[R.bones[p]] || out.seg[R.segOf[R.bones[p]]] || hand;
    }
  }
  return res;
}
