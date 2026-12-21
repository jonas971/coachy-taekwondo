// Démos 3D Coachy : deux corps (MakeHuman, CC0) animés à partir des animations AN (vues 2D).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const V3 = a => new THREE.Vector3(...a);
const COL = { skin: new THREE.Color('#D9DADF'), cloth: new THREE.Color('#2A3B70'), hair: new THREE.Color('#3A3234'), eye: new THREE.Color('#2B2D33'), hl: new THREE.Color('#FF7A1A') };
const PROP_MAT = new THREE.MeshStandardMaterial({ color: '#BCC6D8', roughness: 0.8 });
const TOWEL_MAT = new THREE.MeshStandardMaterial({ color: '#3D6FD1', roughness: 0.9 });
const IRON = new THREE.MeshStandardMaterial({ color: '#3A3F4B', roughness: 0.4, metalness: 0.6 });
const HAIR_MAT = new THREE.MeshStandardMaterial({ color: COL.hair, roughness: 0.7 });

/* ---------- utilitaires ---------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
function basisQuat(yAxis, zHint) {
  const y = yAxis.clone().normalize();
  let z = zHint.clone().sub(y.clone().multiplyScalar(zHint.dot(y)));
  if (z.lengthSq() < 1e-6) z = Math.abs(y.z) < 0.9 ? V(0, 0, 1).sub(y.clone().multiplyScalar(y.z)) : V(0, 1, 0).sub(y.clone().multiplyScalar(y.y));
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  _m.makeBasis(x, y, z);
  return new THREE.Quaternion().setFromRotationMatrix(_m);
}
function setWorldQuat(o, qWorld) {
  o.parent.updateMatrixWorld(true);
  o.parent.getWorldQuaternion(_q);
  o.quaternion.copy(_q.invert().multiply(qWorld));
  o.updateMatrixWorld(true);
}
const qX = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
const qY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const qZ = a => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
const wpos = o => o.getWorldPosition(new THREE.Vector3());
const J = (parent, pos) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
function smoothR(ctrl, t) {
  for (let i = 0; i < ctrl.length - 1; i++) {
    const [t0, r0] = ctrl[i], [t1, r1] = ctrl[i + 1];
    if (t <= t1) { const k = (t - t0) / (t1 - t0 || 1); const s = k * k * (3 - 2 * k); return r0 + (r1 - r0) * s; }
  }
  return ctrl[ctrl.length - 1][1];
}
function limb(L, ctrl) {
  const pts = [], rB = smoothR(ctrl, 1), rT = smoothR(ctrl, 0), K = 8, N = 24;
  for (let k = 0; k <= K; k++) { const f = k / K * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, rB * Math.sin(f)), -L - rB * Math.cos(f))); }
  for (let i = 1; i < N; i++) { const t = 1 - i / N; pts.push(new THREE.Vector2(smoothR(ctrl, t), -t * L)); }
  for (let k = 0; k <= K; k++) { const f = Math.PI / 2 - k / K * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, rT * Math.sin(f)), rT * Math.cos(f))); }
  const g = new THREE.LatheGeometry(pts, 24); g.computeVertexNormals(); return g;
}

/* ---------- données du corps ---------- */
async function loadBody() {
  const el = document.getElementById('body3d');
  const bin = Uint8Array.from(atob(el.textContent.trim()), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const jl = new DataView(buf).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl)));
  const base = 4 + jl;
  const T = { uint16: Uint16Array, uint32: Uint32Array, uint8: Uint8Array, float32: Float32Array };
  const arr = ([off, len, dt]) => new T[dt](buf.slice(base + off, base + off + len));
  return { meta, arr };
}

function buildHuman(sex, B) {
  const { meta, arr } = B, M = meta[sex], H = n => V3(M.head[n]);
  const nv = meta.nv;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr(M.pos), 3));
  geo.setIndex(new THREE.BufferAttribute(arr(meta.index), 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(arr(meta.skinIndex)), 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Float32Array.from(arr(meta.skinWeight), x => x / 255), 4));
  geo.computeVertexNormals();
  const color = new Float32Array(nv * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
  const baseC = arr(M.base);
  const masks = {}; for (const k in M.masks) masks[k] = arr(M.masks[k]);
  const baseCol = new Float32Array(nv * 3); const c = new THREE.Color();
  for (let i = 0; i < nv; i++) {
    c.copy(COL.skin).lerp(COL.cloth, baseC[i * 4] / 255).lerp(COL.hair, baseC[i * 4 + 1] / 255).lerp(COL.eye, baseC[i * 4 + 2] / 255);
    baseCol[i * 3] = c.r; baseCol[i * 3 + 1] = c.g; baseCol[i * 3 + 2] = c.b;
  }
  const bones = meta.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; return o; });
  meta.bones.forEach((b, i) => {
    const hp = H(b.n);
    if (b.p >= 0) { bones[b.p].add(bones[i]); bones[i].position.copy(hp.sub(H(meta.bones[b.p].n))); }
    else bones[i].position.copy(hp);
  });
  const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0 }));
  mesh.add(bones[0]); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.castShadow = true; mesh.frustumCulled = false;
  const bone = Object.fromEntries(bones.map(b => [b.name, b]));

  // squelette virtuel : bras pendants, jambes droites ; il pilote les os
  const R0 = H('root');
  const root = new THREE.Group();
  const pelvis = J(root, [0, 0, 0]);
  const spine1 = J(pelvis, H('spine05').sub(R0).toArray());
  const spine2 = J(spine1, H('spine03').sub(H('spine05')).toArray());
  const neck = J(spine2, H('neck01').sub(H('spine03')).toArray());
  const head = J(neck, H('head').sub(H('neck01')).toArray());
  const arms = {}, legs = {}, corr = {};
  const inv = y => basisQuat(y, V(0, 0, 1)).invert();
  const shrug = { 1: 0, '-1': 0 };
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const SH = H('upperarm01.' + S), EL = H('lowerarm01.' + S), WR = H('wrist.' + S);
    const shBase = SH.clone().sub(H('spine03'));
    const sh = J(spine2, shBase.toArray());
    const L1 = SH.distanceTo(EL), L2 = EL.distanceTo(WR);
    const el = J(sh, [0, -L1, 0]), wr = J(el, [0, -L2, 0]);
    arms[s] = { sh, el, wr, L1, L2, shBase, clav: H('upperarm01.' + S).distanceTo(H('clavicle.' + S)) };
    const cu = inv(SH.clone().sub(EL)), cl = inv(EL.clone().sub(WR));
    corr['upperarm01.' + S] = [sh, cu]; corr['upperarm02.' + S] = [sh, cu];
    corr['lowerarm01.' + S] = [el, cl]; corr['lowerarm02.' + S] = [el, cl]; corr['wrist.' + S] = [wr, cl];
    const HIP = H('upperleg01.' + S), KN = H('lowerleg01.' + S), AN = H('foot.' + S);
    const hip = J(pelvis, HIP.clone().sub(R0).toArray());
    const T1 = HIP.distanceTo(KN), T2 = KN.distanceTo(AN);
    const kn = J(hip, [0, -T1, 0]), an = J(kn, [0, -T2, 0]);
    legs[s] = { hip, kn, an, L1: T1, L2: T2 };
    const lu = inv(HIP.clone().sub(KN)), ll = inv(KN.clone().sub(AN));
    corr['upperleg01.' + S] = [hip, lu]; corr['upperleg02.' + S] = [hip, lu];
    corr['lowerleg01.' + S] = [kn, ll]; corr['lowerleg02.' + S] = [kn, ll];
    corr['foot.' + S] = [an, null];
    corr['clavicle.' + S] = [spine2, null, s];
    for (const n of ['breast.']) corr[n + S] = [spine2, null];
    corr['pelvis.' + S] = [pelvis, null];
  }
  Object.assign(corr, { root: [pelvis, null], spine05: [spine1, null], spine04: [spine1, null], spine03: [spine2, null], spine02: [spine2, null], spine01: [spine2, null], neck01: [neck, null], neck02: [neck, null], neck03: [neck, null], head: [head, null] });
  if (sex === 'f') {
    const pony = new THREE.Group(); pony.position.set(0, 0.105, -0.085); pony.rotation.x = 0.55;
    const pm = new THREE.Mesh(limb(0.19, [[0, 0.028], [0.25, 0.036], [1, 0.01]]), HAIR_MAT);
    pm.castShadow = true; pony.add(pm); bone.head.add(pony);
  }
  const AN = H('foot.L'), HIP = H('upperleg01.L');
  const D = { ankH: AN.y, hipOffY: HIP.y - R0.y };
  const standY = AN.y + legs[1].L1 + legs[1].L2 - D.hipOffY;
  D.hipH = standY + D.hipOffY;
  const W = new Map(), q = new THREE.Quaternion();
  function drive() {
    root.updateMatrixWorld(true);
    meta.bones.forEach((b, i) => {
      const c = corr[b.n]; let w;
      if (c) {
        w = c[0].getWorldQuaternion(new THREE.Quaternion());
        if (c[2]) w.multiply(qZ(c[2] * shrug[c[2]]));
        if (c[1]) w.multiply(c[1]);
      } else w = W.get(b.p).clone();
      W.set(i, w);
      bones[i].quaternion.copy(b.p >= 0 ? q.copy(W.get(b.p)).invert().multiply(w) : w);
    });
    bones[0].position.copy(wpos(pelvis));
    mesh.updateMatrixWorld(true);
  }
  let hlKey = null;
  function highlight(list) {
    const key = list.join(','); if (key === hlKey) return; hlKey = key;
    for (let i = 0; i < nv; i++) {
      let m = 0; for (const k of list) if (masks[k]) m = Math.max(m, masks[k][i] / 255);
      m *= 0.92;
      for (let j = 0; j < 3; j++) color[i * 3 + j] = baseCol[i * 3 + j] + ([COL.hl.r, COL.hl.g, COL.hl.b][j] - baseCol[i * 3 + j]) * m;
    }
    geo.attributes.color.needsUpdate = true;
  }
  function reset() {
    root.traverse(o => { if (o.isGroup && o !== root) o.quaternion.identity(); });
    root.position.set(0, 0, 0); root.quaternion.identity();
    shrug[1] = shrug[-1] = 0;
    for (const s of [1, -1]) arms[s].sh.position.copy(arms[s].shBase);
  }
  return { sex, root, mesh, pelvis, spine1, spine2, neck, head, arms, legs, D, standY, toeLocal: V3(M.lm.toe), drive, highlight, reset, shrug };
}

/* ---------- conversion des poses 2D -> squelette 3D ---------- */
const REF = { thigh: 28, shin: 28, ua: 21, fa: 20 };
function prep(an) {
  if (an._prep) return an._prep;
  const keys = new Set(); an.frames.forEach(f => Object.keys(f).forEach(k => keys.add(k)));
  const motion = {};
  for (const k of keys) {
    let mn = [1e9, 1e9], mx = [-1e9, -1e9];
    for (const f of an.frames) { const p = f[k] || f[k.replace(/2$/, '')]; if (!p) continue; for (const i of [0, 1]) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } }
    motion[k] = Math.hypot(mx[0] - mn[0], mx[1] - mn[1]);
  }
  const low = f => Math.max(...Object.values(f).map(p => p[1]));
  const ground = Math.max(...an.frames.map(low));
  const side = an.view !== 'front';
  let anchors = [...keys].filter(k => motion[k] < 1.5 && k !== 'mid' && k !== 'hand');
  if (!anchors.length) anchors = side ? ['hip'] : ['hipL', 'hipR'];
  const wr2still = an.frames.every(f => f.wrist2) && motion.wrist2 < 1.5;
  an._prep = { side, anchors, ground, low, wr2still };
  return an._prep;
}

function makePoser(h) {
  const k = h.D.hipH / 60;
  const tmp = new THREE.Object3D();
  function T(pt, side) { return side ? V(0, (140 - pt[1]) * k, (pt[0] - 100) * k) : V((pt[0] - 100) * k, (140 - pt[1]) * k, 0); }
  function dirOf(a, b, L, side, s) {
    const d = T(b, side).sub(T(a, side)); const l2 = d.length() / k;
    if (l2 < L * 0.92) { const extra = Math.sqrt(Math.max(0, L * L - l2 * l2)) * k; if (side) d.x += s * extra; else d.z += extra; }
    return d.normalize();
  }
  function frontHint(d, side) {
    if (side) { const h = V(0, d.z, -d.y); return h.lengthSq() > 0.09 ? h : h.add(V(0, 0, 0.6)); }
    return Math.abs(d.z) > 0.6 ? V(0, Math.sign(d.z) || 1, 0).multiplyScalar(1).add(V(0, 0, 0)) : V(0, 0, 1);
  }
  const aim = (j, d, hint) => setWorldQuat(j, basisQuat(d.clone().negate(), hint));
  const pitch = v => Math.atan2(v.z, v.y);
  const PHI0 = Math.atan2(2, 12);
  const MARK = [];
  function markers() {
    const out = [];
    for (const s of [1, -1]) {
      const L = h.legs[s], A = h.arms[s];
      out.push([wpos(L.hip), 0.085], [wpos(L.kn), 0.05], [wpos(L.an), 0.07], [L.an.localToWorld(h.toeLocal.clone().setX(s * Math.abs(h.toeLocal.x) * 0 + h.toeLocal.x * (s === 1 ? 1 : -1))), 0.015], [wpos(A.el), 0.04], [wpos(A.wr), 0.03], [A.wr.localToWorld(V(0, -0.09, 0)), 0.02]);
    }
    out.push([wpos(h.spine2), 0.1], [h.spine1.localToWorld(V(0, 0.05, 0)), 0.1], [h.head.localToWorld(V(0, 0.1, 0.02)), 0.11]);
    return out;
  }
  function modelPt(key, side) {
    const m = key.match(/^(knee|ankle|toe|elbow|wrist)(2?)$/);
    if (side) {
      if (key === 'hip') return wpos(h.legs[1].hip).add(wpos(h.legs[-1].hip)).multiplyScalar(0.5);
      if (key === 'neck') return wpos(h.neck);
      if (key === 'head') return h.head.localToWorld(V(0, 0.1, 0.02));
      if (m) {
        const s = m[2] ? 1 : -1, L = h.legs[s], A = h.arms[s];
        return { knee: () => wpos(L.kn), ankle: () => wpos(L.an), toe: () => L.an.localToWorld(h.toeLocal.clone().setX(h.toeLocal.x * s)), elbow: () => wpos(A.el), wrist: () => wpos(A.wr) }[m[1]]();
      }
      return null;
    }
    const f = key.match(/^(hip|kn|an|sh|el|wr)([LR])$/);
    if (key === 'neck') return wpos(h.neck);
    if (key === 'head') return h.head.localToWorld(V(0, 0.1, 0.02));
    if (!f) return null;
    const s = f[2] === 'L' ? -1 : 1, L = h.legs[s], A = h.arms[s];
    return { hip: () => wpos(L.hip), kn: () => wpos(L.kn), an: () => wpos(L.an), sh: () => wpos(A.sh), el: () => wpos(A.el), wr: () => wpos(A.wr) }[f[1]]();
  }

  return function pose(an, p) {
    const pr = prep(an), side = pr.side;
    h.reset();
    h.root.updateMatrixWorld(true);
    if (side) {
      const hip = T(p.hip, true), nk = T(p.neck, true);
      let t1, t2;
      if (p.mid) { const md = T(p.mid, true); t1 = pitch(md.clone().sub(hip)); t2 = pitch(nk.clone().sub(md)); }
      else t1 = t2 = pitch(nk.clone().sub(hip));
      setWorldQuat(h.pelvis, qX(t1)); setWorldQuat(h.spine1, qX((t1 + t2) / 2)); setWorldQuat(h.spine2, qX(t2));
      setWorldQuat(h.neck, qX(pitch(T(p.head, true).sub(nk))));
      for (const [s, sf] of [[-1, ''], [1, '2']]) {
        const kn = p['knee' + sf] || p.knee, ak = p['ankle' + sf] || p.ankle, to = p['toe' + sf] || p.toe;
        const L = h.legs[s];
        let d = dirOf(p.hip, kn, REF.thigh, true, s); d.x += s * 0.03; d.normalize(); aim(L.hip, d, frontHint(d, true));
        d = dirOf(kn, ak, REF.shin, true, s); d.x += s * 0.015; d.normalize(); aim(L.kn, d, frontHint(d, true));
        const t = T(to, true).sub(T(ak, true));
        setWorldQuat(L.an, qX(Math.atan2(-t.y, t.z) - PHI0).multiply(qY(s * 0.08)));
        const el = p['elbow' + sf] || p.elbow, wr = p['wrist' + sf] || p.wrist, A = h.arms[s];
        d = dirOf(p.neck, el, REF.ua, true, s); d.x += s * 0.16; d.normalize(); aim(A.sh, d, frontHint(d, true));
        d = dirOf(el, wr, REF.fa, true, s); d.x += s * 0.05; d.normalize(); aim(A.el, d, frontHint(d, true));
        if (s === -1 && p.hand) { d = dirOf(wr, p.hand, 8, true, s); aim(A.wr, d, frontHint(d, true)); }
      }
    } else {
      const hm = T(p.hipL, false).add(T(p.hipR, false)).multiplyScalar(0.5), nk = T(p.neck, false);
      const dd = nk.clone().sub(hm), roll = Math.atan2(-dd.x, dd.y);
      setWorldQuat(h.pelvis, qZ(roll * 0.5)); setWorldQuat(h.spine1, qZ(roll * 0.8)); setWorldQuat(h.spine2, qZ(roll));
      const hd = T(p.head, false).sub(nk); setWorldQuat(h.neck, qZ(Math.atan2(-hd.x, hd.y)));
      // haussement d'épaules
      if (p.shL && p.shR) for (const [s, S] of [[-1, 'L'], [1, 'R']]) {
        const rise = (42 - p['sh' + S][1]) * k - (roll ? 0 : 0);
        const base = (p.neck[1] + 6) - p['sh' + S][1];
        const r = Math.max(0, Math.min(0.07, (base) * k));
        h.shrug[s] = Math.atan2(r, h.arms[s].clav); h.arms[s].sh.position.copy(h.arms[s].shBase).add(V(0, r, 0));
      }
      for (const [s, S] of [[-1, 'L'], [1, 'R']]) {
        const L = h.legs[s], A = h.arms[s];
        let d = dirOf(p['hip' + S], p['kn' + S], REF.thigh, false, s); aim(L.hip, d, frontHint(d, false));
        d = dirOf(p['kn' + S], p['an' + S], REF.shin, false, s); aim(L.kn, d, frontHint(d, false));
        setWorldQuat(L.an, qY(s * 0.15));
        d = dirOf(p['sh' + S], p['el' + S], REF.ua, false, s); aim(A.sh, d, frontHint(d, false));
        d = dirOf(p['el' + S], p['wr' + S], REF.fa, false, s); aim(A.el, d, frontHint(d, false));
      }
    }
    h.root.updateMatrixWorld(true);
    // placement : points fixes (ancrage horizontal), puis sol
    let n = 0; const off = V();
    for (const key of pr.anchors) {
      if (!p[key]) continue; const m = modelPt(key, side); if (!m) continue;
      off.add(T(p[key], side).sub(m)); n++;
    }
    if (n) off.multiplyScalar(1 / n);
    if (side) off.x = 0; else off.z = 0;
    h.root.position.copy(off); h.root.updateMatrixWorld(true);
    const lift = Math.max(0, (pr.ground - pr.low(p))) * k;
    let mn = 1e9; for (const [v, r] of markers()) mn = Math.min(mn, v.y - r);
    h.root.position.y += lift - mn;
    h.root.updateMatrixWorld(true);
    h.drive();
  };
}

/* ---------- matériel ---------- */
function box(w, hgt, d, x, y, z, mat = PROP_MAT) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function buildProps(an, k) {
  const g = new THREE.Group(), dyn = [];
  const Z = x => (x - 100) * k, Y = y => (140 - y) * k;
  for (const pr of an.props || []) {
    const [kind, a1, a2, a3] = pr;
    if (kind === 'wall') { const z0 = Z(a1) + (a1 > 100 ? 0.06 : 6 * k - 0.06); g.add(box(1.6, 2.2, 0.12, 0, 1.1, z0)); }
    if (kind === 'bench' || kind === 'chair') {
      const top = Y(a2), z0 = Z(a1), z1 = Z(a1 + a3), w = 0.42, zc = (z0 + z1) / 2;
      g.add(box(w, 0.045, z1 - z0, 0, top - 0.022, zc));
      for (const zz of [z0 + 0.03, z1 - 0.03]) for (const xx of [-w / 2 + 0.03, w / 2 - 0.03]) g.add(box(0.035, top - 0.045, 0.035, xx, (top - 0.045) / 2, zz));
      if (kind === 'chair') { const bz = a1 < 100 ? z0 + 0.02 : z1 - 0.02; g.add(box(w, 36 * k, 0.03, 0, top + 18 * k, bz)); }
    }
    if (kind === 'table') {
      const top = Y(a3 - 4), z0 = Z(a1), z1 = Z(a2), w = 1.1;
      g.add(box(w, 0.04, z1 - z0, 0, top - 0.02, (z0 + z1) / 2));
      for (const zz of [z0 + 0.04, z1 - 0.04]) for (const xx of [-w / 2 + 0.04, w / 2 - 0.04]) g.add(box(0.045, top - 0.04, 0.045, xx, (top - 0.04) / 2, zz));
    }
    if (kind === 'towel' || kind === 'towelHands') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 10), TOWEL_MAT); m.castShadow = true; g.add(m);
      dyn.push({ kind, m, pt: a2 ? V(0, Y(a2[1]), Z(a2[0])) : null });
    }
    if (kind === 'towelHeel') for (const s of [1, -1]) { const m = box(0.14, 0.012, 0.22, 0, 0.006, 0, TOWEL_MAT); g.add(m); dyn.push({ kind, m, s }); }
  }
  return { g, dyn };
}
function stretch(m, a, b) {
  const d = b.clone().sub(a), L = d.length();
  m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(L, 1e-3), 1);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
}
function dumbbell() {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 12), IRON); g.add(bar);
  for (const y of [-0.075, 0.075]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 20), IRON); p.position.y = y; g.add(p); }
  g.traverse(o => o.isMesh && (o.castShadow = true));
  return g;
}

/* ---------- moteur ---------- */
const E = { ready: null, ok: false };
let renderer, scene, camera, controls, humans, posers, bells, ring, shadowFloor;
let tRenderer = null, tCam = null;
const propCache = new Map();
let cur = null; // { en, sex, mus, el }
let running = false, t0 = performance.now();
const thumbs = new Map(), queue = [];

function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

function setupScene() {
  scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#E4ECFF', '#3A4466', 1.25));
  const key = new THREE.DirectionalLight('#FFF3E6', 2.3);
  key.position.set(-2.4, 4, 2.4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 0.5, far: 10 });
  key.shadow.radius = 4; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#9FB8FF', 1.1); rim.position.set(2.5, 2.2, -2.8); scene.add(rim);
  shadowFloor = new THREE.Mesh(new THREE.CircleGeometry(1.8, 48), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.receiveShadow = true; scene.add(shadowFloor);
  ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.0, 96), new THREE.MeshBasicMaterial({ color: '#8C9AB8', transparent: true, opacity: 0.45 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.001; scene.add(ring);
}

async function init() {
  if (!webglOk() || typeof DecompressionStream === 'undefined' || !document.getElementById('body3d')) throw new Error('no 3d');
  const B = await loadBody();
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
  camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false; controls.maxPolarAngle = Math.PI * 0.56;
  setupScene();
  humans = { m: buildHuman('m', B), f: buildHuman('f', B) };
  posers = { m: makePoser(humans.m), f: makePoser(humans.f) };
  bells = [dumbbell(), dumbbell()];
  for (const sx of ['m', 'f']) { scene.add(humans[sx].root); scene.add(humans[sx].mesh); humans[sx].mesh.visible = false; }
  bells.forEach(b => scene.add(b));
  E.ok = true;
}

function musclesFor(m) { return Array.isArray(m) ? m : (m ? [m] : []); }
function frameP(an, t) { return window.animFrame(an, t); }

function setup(en, sex, mus) {
  const an = window.AN[en]; const h = humans[sex];
  for (const sx of ['m', 'f']) humans[sx].mesh.visible = sx === sex;
  h.highlight(musclesFor(mus));
  for (const [key, v] of propCache) v.g.visible = key === en + '|' + sex;
  let pc = propCache.get(en + '|' + sex);
  if (!pc) { pc = buildProps(an, h.D.hipH / 60); propCache.set(en + '|' + sex, pc); scene.add(pc.g); }
  pc.g.visible = true;
  return { an, h, pc, pose: posers[sex] };
}

function placeExtras(ctx, p) {
  const { an, h, pc } = ctx, pr = prep(an);
  const db = an.db;
  bells.forEach(b => b.visible = false);
  if (db) {
    const handPt = s => h.arms[s].wr.localToWorld(V(0, -0.075, 0.01));
    const ax = (s, axis) => axis.clone().applyQuaternion(h.arms[s].wr.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const close = handPt(1).distanceTo(handPt(-1)) < 0.2;
    if (db === 'center' || close) {
      const b = bells[0]; b.visible = true; b.position.copy(handPt(1).add(handPt(-1)).multiplyScalar(0.5)).add(V(0, -0.04, 0)); b.quaternion.identity();
    } else {
      const sides = pr.side && pr.wr2still ? [-1] : [-1, 1];
      sides.forEach((s, i) => {
        const b = bells[i]; b.visible = true; b.position.copy(handPt(s));
        b.quaternion.setFromUnitVectors(V(0, 1, 0), ax(s, pr.side ? V(1, 0, 0) : V(0, 0, 1)));
      });
    }
  }
  for (const d of pc.dyn) {
    if (d.kind === 'towel') stretch(d.m, h.arms[1].wr.localToWorld(V(0, -0.06, 0)).add(h.arms[-1].wr.localToWorld(V(0, -0.06, 0))).multiplyScalar(0.5), d.pt);
    if (d.kind === 'towelHands') stretch(d.m, h.arms[1].wr.localToWorld(V(0, -0.07, 0)), h.arms[-1].wr.localToWorld(V(0, -0.07, 0)));
    if (d.kind === 'towelHeel') { const a = wpos(h.legs[d.s].an); d.m.position.set(a.x, 0.006, a.z - 0.02); }
  }
}

function poseAt(ctx, t) { const p = frameP(ctx.an, t); ctx.pose(ctx.an, p); placeExtras(ctx, p); return p; }

function fitCamera(ctx, cam, aspect, ctl) {
  const { an, h, pc } = ctx, side = prep(an).side, dur = an.dur || 1600;
  const box = new THREE.Box3();
  const ts = an.loop === 'cycle' ? [0, dur / 4, dur / 2, dur * 3 / 4] : [0, dur / 2, dur];
  for (const t of ts) { poseAt(ctx, t); h.mesh.computeBoundingBox(); box.union(h.mesh.boundingBox.clone().applyMatrix4(h.mesh.matrixWorld)); }
  pc.g.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') box.expandByObject(o); });
  const c = box.getCenter(V()), size = box.getSize(V());
  const dir = side ? V(-2.5, 0.75, 1.0).normalize() : V(0.75, 0.55, 2.6).normalize();
  // distance pour que la boîte tienne dans le cadre
  cam.aspect = aspect; cam.updateProjectionMatrix();
  const vf = THREE.MathUtils.degToRad(cam.fov) / 2, hf = Math.atan(Math.tan(vf) * aspect);
  const r = size.length() / 2;
  const dist = Math.max(r * 0.82 / Math.sin(Math.min(vf, hf)), 1.4);
  cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c);
  if (ctl) { ctl.target.copy(c); ctl.minDistance = dist * 0.55; ctl.maxDistance = dist * 1.6; ctl.update(); }
  ring.scale.setScalar(Math.max(0.7, Math.min(1.4, Math.max(size.x, size.z) * 0.75)));
  ring.position.set(c.x, 0.001, c.z); shadowFloor.position.set(c.x, 0, c.z);
}

function loop(now) {
  if (!running || !cur) return;
  const el = cur.el;
  if (!el.isConnected) { running = false; return; }
  const w = el.clientWidth, hh = el.clientHeight;
  if (w && hh) {
    const pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); }
    const ctx = setup(cur.en, cur.sex, cur.mus);
    poseAt(ctx, now - t0);
    controls.update();
    renderer.render(scene, camera);
  }
  pumpThumbs();
  requestAnimationFrame(loop);
}

function mount(el) {
  const en = el.dataset.en, sex = el.dataset.sex === 'f' ? 'f' : 'm', mus = (el.dataset.mus || '').split(',').filter(Boolean);
  if (renderer.domElement.parentNode !== el) el.appendChild(renderer.domElement);
  const same = cur && cur.en === en && cur.sex === sex;
  cur = { en, sex, mus, el };
  if (!same) {
    t0 = performance.now();
    const ctx = setup(en, sex, mus);
    const w = el.clientWidth || 300, hh = el.clientHeight || 200;
    renderer.setSize(w, hh, false);
    fitCamera(ctx, camera, w / hh, controls);
  }
  if (!running) { running = true; requestAnimationFrame(loop); }
}

function thumbNow(en, sex, mus) {
  if (!tRenderer) {
    tRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    tRenderer.setPixelRatio(1); tRenderer.setSize(124, 92, false);
    tRenderer.toneMapping = THREE.ACESFilmicToneMapping; tRenderer.outputColorSpace = THREE.SRGBColorSpace;
    tCam = new THREE.PerspectiveCamera(30, 124 / 92, 0.05, 50);
  }
  const ctx = setup(en, sex, mus);
  const an = ctx.an, dur = an.dur || 1600;
  fitCamera(ctx, tCam, 124 / 92, null);
  poseAt(ctx, an.loop === 'cycle' ? 0 : dur);
  ring.visible = false;
  tRenderer.render(scene, tCam);
  ring.visible = true;
  const url = tRenderer.domElement.toDataURL('image/png');
  if (cur) { setup(cur.en, cur.sex, cur.mus); const c2 = setup(cur.en, cur.sex, cur.mus); fitCamera(c2, camera, camera.aspect, null); camera.position.copy(camera.position); controls.update(); }
  return url;
}
function keyOf(en, sex, mus) { return en + '|' + sex + '|' + mus; }
function pumpThumbs() {
  let budget = 2;
  while (queue.length && budget--) {
    const { en, sex, mus } = queue.shift(); const key = keyOf(en, sex, mus);
    if (thumbs.has(key)) continue;
    let url = null;
    try { url = thumbNow(en, sex, mus.split(',').filter(Boolean)); } catch (e) { url = ''; }
    thumbs.set(key, url);
    document.querySelectorAll('img.d3t').forEach(img => { if (keyOf(img.dataset.en, img.dataset.sex, img.dataset.mus || '') === key && url) img.src = url; });
  }
  if (queue.length && !running) requestAnimationFrame(pumpThumbs);
}

E.thumbSrc = (en, sex, mus) => thumbs.get(keyOf(en, sex, mus || '')) || '';
E.sync = () => {
  if (!E.ok) return;
  const el = document.querySelector('.d3[data-en]');
  if (el) mount(el); else { running = false; cur = null; controlsReset(); }
  document.querySelectorAll('img.d3t').forEach(img => {
    const key = keyOf(img.dataset.en, img.dataset.sex, img.dataset.mus || '');
    if (thumbs.get(key)) { if (!img.src) img.src = thumbs.get(key); }
    else if (!queue.some(q => keyOf(q.en, q.sex, q.mus) === key)) queue.push({ en: img.dataset.en, sex: img.dataset.sex, mus: img.dataset.mus || '' });
  });
  if (queue.length && !running) requestAnimationFrame(pumpThumbs);
};
function controlsReset() {}
E.ready = init().then(() => { E.sync(); return true; }).catch(e => { E.ok = false; console.warn('3D indisponible', e); return false; });
// accès test
E._debug = { pose: (en, sex, t) => { const ctx = setup(en, sex, []); poseAt(ctx, t); return ctx; } };
window.Demo3D = E;
