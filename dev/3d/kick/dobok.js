// Dobok en volume (lot « Apparence 3D », 23/12/2026).
// Le corps MakeHuman ne garde que les triangles visibles (tête, mains, pieds, encolure) ; le vêtement est fait de deux coques
// tirées du même maillage (pantalon, veste), lissées puis écartées du corps, et d'une ceinture (tour de taille, nœud, deux pans).
// Tout tient dans UNE géométrie skinnée : un seul appel de dessin, même squelette, même skinning.
// Les bords (encolure en V, poignets, chevilles, ourlet) sont découpés au pixel dans le shader, à partir de la position de repos :
// pas d'escalier, et les manches et les jambes sont de vraies ouvertures. Les couleurs sont des uniformes : changer de ceinture,
// de peau ou de cheveux ne recalcule aucun sommet.
import * as THREE from 'three';
import { boneSegments } from './rig.js';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const PART = { skin: 0, pants: 1, jacket: 2, belt: 3 };
const HEM = 0.135;            // ourlet de la veste, sous l'axe des hanches (m)
const V_DEPTH = 0.185, V_SLOPE = 0.37; // encolure : profondeur du V et demi-ouverture par mètre
const CUFF_ARM = 0.86, CUFF_LEG = 0.052; // poignet (part de l'avant-bras), bas du pantalon (m au-dessus de la cheville)

// repères du corps utilisés par la construction et par le shader
function marks(M) {
  const H = n => M.head[n];
  const e = H('lowerarm01.L'), w = H('wrist.L'), d = w.map((v, i) => v - e[i]), l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return { hip: H('upperleg01.L')[1], ank: H('foot.L')[1], knee: H('lowerleg01.L')[1], neck: H('neck01')[1], neckZ: H('neck01')[2], e, ax: d.map(v => v / l2), eye: H('eye.L') };
}
const armT = (U, x, y, z) => (Math.abs(x) - U.e[0]) * U.ax[0] + (y - U.e[1]) * U.ax[1] + (z - U.e[2]) * U.ax[2];
// distance signée à l'encolure (positive = tissu) : V devant, coupe autour du cou derrière
function neckD(U, x, y, z) {
  const back = U.neck - 0.004 - y - 0.12 * (z - U.neckZ) + Math.max(0, Math.hypot(x, z - U.neckZ) - U.neck * 0.045); // le long de l'épaule : distance au cou
  const v = (Math.abs(x) - V_SLOPE * (y - (U.neck - V_DEPTH))) * 0.918;
  return Math.min(back, z > U.neckZ ? v : v + (U.neckZ - z) * 1.5);
}

/* ---------- construction ---------- */
export function buildDobok(meta, M, P0, idx, SI0, SW0, base) {
  const n = P0.length / 3, U = marks(M);
  const hair = new Float32Array(n), eye = new Float32Array(n), t = new Float32Array(n), nd = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2];
    hair[i] = base[i * 4 + 1] / 255; eye[i] = base[i * 4 + 2] / 255;
    t[i] = Math.abs(x) > 0.25 && y > U.hip - 0.1 ? armT(U, x, y, z) : -9; nd[i] = neckD(U, x, y, z);
  }
  // voisins (listes compactes)
  const deg = new Uint32Array(n + 1);
  for (let k = 0; k < idx.length; k++) deg[idx[k] + 1] += 2;
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(0, n), adj = new Uint32Array(idx.length * 2);
  for (let k = 0; k < idx.length; k += 3) {
    const a = idx[k], b = idx[k + 1], c = idx[k + 2];
    adj[fill[a]++] = b; adj[fill[a]++] = c; adj[fill[b]++] = a; adj[fill[b]++] = c; adj[fill[c]++] = a; adj[fill[c]++] = b;
  }
  const smooth = (src, dim, w, passes) => { // moyenne des voisins, w = poids par sommet
    let q = Float32Array.from(src), r = Float32Array.from(src);
    const on = []; for (let i = 0; i < n; i++) if (w[i] >= 0.01) on.push(i);
    for (let p = 0; p < passes; p++) {
      for (const i of on) {
        const wi = w[i], a = deg[i], b = deg[i + 1], f = wi / (b - a);
        for (let d = 0; d < dim; d++) { let s = 0; for (let k = a; k < b; k++) s += q[adj[k] * dim + d]; r[i * dim + d] = q[i * dim + d] * (1 - wi) + s * f; }
      }
      [q, r] = [r, q];
    }
    return q;
  };
  const normals = pos => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g.attributes.normal.array; };
  const nr0 = normals(P0);
  const all = new Float32Array(n).fill(0.5);
  // 1. lissage de la zone habillée (efface pectoraux, nombril, fessiers, mollets)
  const w = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = P0[i * 3 + 1];
    w[i] = 0.5 * sm(U.ank + 0.0, U.ank + 0.05, y) * (1 - sm(0.9, 1, t[i])) * sm(-0.05, 0.03, nd[i]) * (y > U.neck + 0.05 ? 0 : 1);
  }
  const wt = w.map((v, i) => v * sm(0.2, 0.15, Math.abs(P0[i * 3])) * sm(U.hip - 0.1, U.hip, P0[i * 3 + 1]) * sm(0.02, 0.08, nd[i])); // tronc : plus lisse encore
  // maillage serré (nombril, mamelons, devant seulement) : la moyenne des voisins y avance peu, on insiste localement
  const wd = wt.map((v, i) => {
    if (v < 0.01 || P0[i * 3 + 2] < 0 || nd[i] < 0.06) return 0; let L = 0; for (let k = deg[i]; k < deg[i + 1]; k++) L += Math.hypot(P0[adj[k] * 3] - P0[i * 3], P0[adj[k] * 3 + 1] - P0[i * 3 + 1], P0[adj[k] * 3 + 2] - P0[i * 3 + 2]);
    return v * sm(0.018, 0.013, L / (deg[i + 1] - deg[i]));
  });
  const wide = smooth(wd, 1, all, 6).map((v, i) => Math.min(0.5, v * 5) * (wt[i] > 0.01 ? 1 : 0)); // zone élargie : la membrane rejoint le tissu sans bosse
  const S = smooth(smooth(smooth(smooth(P0, 3, wide, 100), 3, w, 26), 3, wt, 40), 3, wide, 100), nr = smooth(smooth(normals(S), 3, all, 4), 3, wide, 60);
  for (let i = 0; i < n; i++) { const l = Math.hypot(nr[i * 3], nr[i * 3 + 1], nr[i * 3 + 2]) || 1; for (let a = 0; a < 3; a++) nr[i * 3 + a] /= l; }
  // 2. écart au corps
  let offP = new Float32Array(n), offJ = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = P0[i * 3 + 1];
    offP[i] = 0.013 + 0.012 * sm(U.hip - 0.1, U.knee + 0.05, y) + 0.034 * sm(U.knee + 0.06, U.ank + 0.04, y);
    let o = 0.015;
    if (t[i] > -8) o = 0.017 + 0.022 * sm(-0.5, 0.95, t[i]);
    else if (y < U.hip + 0.2) o = 0.015 - 0.006 * sm(0.07, 0.02, Math.abs(y - U.hip - 0.064)) + 0.016 * sm(U.hip + 0.04, U.hip - 0.13, y) + 0.012 * sm(U.hip + 0.09, U.hip + 0.15, y) * sm(U.hip + 0.34, U.hip + 0.2, y);
    offJ[i] = o * (0.45 + 0.55 * sm(0, 0.09, nd[i]));
  }
  offP = smooth(offP, 1, all, 4); offJ = smooth(smooth(offJ, 1, all, 6), 1, wide, 150);
  // près des ouvertures, le tissu garde au moins 9 mm de jeu avec la peau (écart lissé, sinon les bords ondulent)
  const wn = w.map((v, i) => Math.max(v, 0.5 * sm(-0.07, -0.05, nd[i]) * (nd[i] < 0.1 && P0[i * 3 + 1] < U.neck + 0.08 ? 1 : 0)));
  const shell = off => {
    const q = new Float32Array(n * 3); let push = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const near = Math.max(sm(U.ank + 0.2, U.ank + 0.12, P0[i * 3 + 1]), sm(0.5, 0.7, t[i]), sm(0.13, 0.09, nd[i]));
      let d = 0; if (near) for (let a = 0; a < 3; a++) d += (S[i * 3 + a] + nr[i * 3 + a] * off[i] - P0[i * 3 + a]) * nr0[i * 3 + a];
      push[i] = near ? Math.max(0, 0.010 - d) * near : 0;
    }
    push = smooth(push, 1, all, 3);
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
      let o = nr[i * 3 + a] * (off[i] + push[i] * 1.25);
      if (a === 0 && P0[i * 3 + 1] < U.hip && o * P0[i * 3] < 0 && Math.abs(P0[i * 3]) < 0.25) o *= 0.5; // entrejambe : deux fois moins
      q[i * 3 + a] = S[i * 3 + a] + o;
    }
    return smooth(q, 3, wn, 4);
  };
  const PP = shell(offP), PJ = smooth(shell(offJ), 3, wide, 80);
  // poitrine : le maillage y est 20 fois plus serré, le lissage laisse une pointe ; on la remplace par la surface (quadrique)
  // ajustée sur le tissu tout autour
  for (const s of [1, -1]) {
    let c = -1, best = 9;
    for (let i = 0; i < n; i++) {
      const x = P0[i * 3] * s, y = P0[i * 3 + 1]; if (x < 0.04 || x > 0.17 || y < U.neck - 0.36 || y > U.neck - 0.12 || P0[i * 3 + 2] < 0.03) continue;
      let L = 0; for (let k = deg[i]; k < deg[i + 1]; k++) L += Math.hypot(P0[adj[k] * 3] - P0[i * 3], P0[adj[k] * 3 + 1] - y, P0[adj[k] * 3 + 2] - P0[i * 3 + 2]);
      L /= deg[i + 1] - deg[i]; if (L < best) { best = L; c = i; }
    }
    const C = new THREE.Vector3().fromArray(PJ, c * 3), N = new THREE.Vector3(), q = new THREE.Vector3(), near = [];
    for (let i = 0; i < n; i++) { const r = q.fromArray(PJ, i * 3).distanceTo(C); if (r < 0.085 && wt[i] > 0.01) { near.push(i); if (r > 0.03) N.add(q.fromArray(nr, i * 3)); } }
    N.normalize(); const A = new THREE.Vector3(0, 1, 0).cross(N).normalize(), B = new THREE.Vector3().crossVectors(N, A);
    const row = (a, b) => [1, a, b, a * a, a * b, b * b], loc = i => { q.fromArray(PJ, i * 3).sub(C); return [q.dot(A), q.dot(B), q.dot(N)]; };
    const Mx = Array.from({ length: 6 }, () => new Float64Array(7));
    for (const i of near) { const [a, b, h] = loc(i), r = Math.hypot(a, b); if (r < 0.035) continue; const f = row(a, b); for (let j = 0; j < 6; j++) { for (let k = 0; k < 6; k++) Mx[j][k] += f[j] * f[k]; Mx[j][6] += f[j] * h; } }
    for (let j = 0; j < 6; j++) { let p = j; for (let k = j + 1; k < 6; k++) if (Math.abs(Mx[k][j]) > Math.abs(Mx[p][j])) p = k; [Mx[j], Mx[p]] = [Mx[p], Mx[j]]; for (let k = 0; k < 6; k++) if (k !== j) { const f = Mx[k][j] / Mx[j][j]; for (let l = j; l < 7; l++) Mx[k][l] -= f * Mx[j][l]; } }
    const K = Mx.map((m, j) => m[6] / m[j]);
    for (const i of near) { const [a, b, h] = loc(i), k = sm(0.055, 0.03, Math.hypot(a, b)); if (!k) continue; const f = row(a, b), d = (f.reduce((t, v, j) => t + v * K[j], 0) - h) * k; PJ[i * 3] += N.x * d; PJ[i * 3 + 1] += N.y * d; PJ[i * 3 + 2] += N.z * d; }
  }
  // distance à l'encolure sur la veste finie, adoucie autour du cou (la pointe du V reste nette)
  let ndJ = new Float32Array(n); const wj = new Float32Array(n);
  for (let i = 0; i < n; i++) { ndJ[i] = neckD(U, PJ[i * 3], PJ[i * 3 + 1], PJ[i * 3 + 2]); wj[i] = 0.5 * sm(U.neck - 0.1, U.neck - 0.05, PJ[i * 3 + 1]); }
  ndJ = smooth(ndJ, 1, wj, 6);
  // peau : un peu rentrée sous le tissu ; cheveux un peu épais
  const hs = smooth(hair, 1, all, 9);
  for (let i = 0; i < n; i++) { const dy = P0[i * 3 + 1] - U.eye[1]; if (Math.abs(P0[i * 3]) > 0.067 && dy < 0.03 && P0[i * 3 + 2] > U.eye[2] - 0.235) hs[i] = 0; } // oreilles
  for (let i = 0; i < n; i++) if (P0[i * 3 + 1] < U.eye[1] + 0.035 && P0[i * 3 + 2] > U.eye[2] - 0.02) hs[i] = hair[i]; // sourcils : non lissés (trop fins)
  const PS = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = Math.abs(P0[i * 3]), y = P0[i * 3 + 1];
    const under = Math.max(sm(U.ank + 0.055, U.ank + 0.075, y) * (1 - sm(U.hip, U.hip + 0.05, y)) * (x < 0.35 ? 1 : 0), t[i] > -8 ? sm(CUFF_ARM - 0.02, CUFF_ARM - 0.1, t[i]) : 0, y < U.neck + 0.03 && y > U.hip && x < 0.3 ? sm(0, 0.02, nd[i]) : 0);
    const o = (y > U.neck + 0.17 ? 0.008 * sm(0.3, 0.6, hs[i]) : 0) - (t[i] > -8 || y < U.hip ? 0.006 : 0.014) * under;
    for (let a = 0; a < 3; a++) PS[i * 3 + a] = P0[i * 3 + a] + nr0[i * 3 + a] * o;
  }
  // 3. poids du tissu : regroupés par segment rigide (plusieurs os MakeHuman bougent ensemble), main et pied remplacés par
  // l'avant-bras et le tibia (le bas ne suit pas le pied), puis lissés sur le maillage : pas de pli cassé à l'épaule ni à l'aine
  const names = meta.bones.map(b => b.n), seg = boneSegments(names, meta), rep = [], col = {};
  const slot = names.map(b => {
    const s = b.slice(-2), k = /^(foot|toe)/.test(b) ? 'shin' + s : /^(wrist|finger|metacarpal)/.test(b) ? 'fa' + s : /^(neck0|head)/.test(seg[b]) ? 'neck01' : /^clav/.test(seg[b]) || /^breast/.test(b) ? 'spine01' : seg[b]; // clavicule : même mouvement que le haut du dos (rig.js)
    if (col[k] == null) { col[k] = rep.length; rep.push(names.findIndex(x => seg[x] === k)); } return col[k];
  });
  const D = rep.length; let W = new Float32Array(n * D);
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) W[i * D + slot[SI0[i * 4 + j]]] += SW0[i * 4 + j];
  // la taille reste au bassin : au niveau de la ceinture, le tissu ne suit plus la cuisse qui monte
  const thigh = rep.map((r, k) => (/^(thigh|pelvis\.)/.test(seg[names[r]]) ? k : -1)).filter(k => k >= 0), pel = col.pelvis;
  for (let i = 0; i < n; i++) { const f = sm(U.hip - 0.03, U.hip + 0.045, P0[i * 3 + 1]); if (f && t[i] < -8) for (const k of thigh) { const v = W[i * D + k] * f; W[i * D + k] -= v; W[i * D + pel] += v; } }
  W = smooth(W, D, w.map((v, i) => (v || nd[i] > -0.07 ? 0.5 : 0)), 5);
  const SIc = new Uint16Array(n * 4), SWc = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    let tot = 0; const o = i * D, best = [];
    for (let j = 0; j < 5; j++) { let m = 0, v = 0; for (let k = 0; k < D; k++) if (W[o + k] > v) { v = W[o + k]; m = k; } W[o + m] = 0; best.push([m, v]); }
    // 4 influences au plus : on retire le poids de la 5e aux autres, pour qu'aucune n'apparaisse d'un coup d'un sommet à l'autre
    for (let j = 0; j < 4; j++) { const v = best[j][1] - best[4][1]; SIc[i * 4 + j] = rep[best[j][0]]; SWc[i * 4 + j] = v; tot += v; }
    for (let j = 0; j < 4; j++) SWc[i * 4 + j] /= tot || 1;
  }

  // 4. assemblage
  const pos = [], part = [], si = [], sw = [], tri = [];
  const addShell = (Q, inside, code, SI, SW) => {
    const id = new Int32Array(n).fill(-1), start = tri.length;
    for (let k = 0; k < idx.length; k += 3) {
      const a = idx[k], b = idx[k + 1], c = idx[k + 2];
      if (!inside(a, b, c)) continue;
      for (const v of [a, b, c]) {
        if (id[v] < 0) {
          id[v] = pos.length / 3; pos.push(Q[v * 3], Q[v * 3 + 1], Q[v * 3 + 2]);
          if (code === PART.jacket) part.push(code, ndJ[v] * 10, 0); // distance à l'encolure (dm)
          else part.push(code, code ? 0 : hs[v], code ? 0 : eye[v]);
          for (let j = 0; j < 4; j++) { si.push(SI[v * 4 + j]); sw.push(SW[v * 4 + j]); }
        }
        tri.push(id[v]);
      }
    }
    return [start, tri.length];
  };
  const X = i => Math.abs(P0[i * 3]), Y = i => P0[i * 3 + 1];
  const isSkin = i => t[i] > CUFF_ARM - 0.18 || (X(i) < 0.35 && Y(i) < U.ank + 0.105) || Y(i) > U.neck + 0.03 || (X(i) < 0.3 && nd[i] < 0.028 && Y(i) > U.hip + 0.2);
  addShell(PS, (a, b, c) => isSkin(a) || isSkin(b) || isSkin(c), PART.skin, SI0, SW0);
  const inP = i => X(i) < 0.35 && Y(i) > U.ank + 0.012 && Y(i) < U.hip + 0.01 && t[i] < -8;
  const rP = addShell(PP, (a, b, c) => inP(a) && inP(b) && inP(c), PART.pants, SIc, SWc);
  const inJ = i => t[i] < 1.02 && Y(i) > U.hip - HEM - 0.035 && nd[i] > -0.045 && Y(i) < U.neck + 0.05 && (X(i) < 0.35 || t[i] > -8);
  const rJ = addShell(PJ, (a, b, c) => inJ(a) && inJ(b) && inJ(c), PART.jacket, SIc, SWc);
  addBelt(U, { pos, part, si, sw, tri }, rP, rJ);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  geo.setIndex(tri); geo.computeVertexNormals();
  geo.userData.marks = U;
  return geo;
}

/* ---------- ceinture : tour de taille, nœud, deux pans ----------
   Chaque point est posé sur la surface du vêtement et prend les poids du triangle touché : les pans suivent la cuisse qui monte
   au lieu de la traverser. */
function addBelt(U, G, rP, rJ) {
  const { pos, part, si, sw, tri } = G, y0 = U.hip + 0.064, HB = 0.021;
  const blend = (list) => { // [[sommet, poids]…] -> 4 influences
    const m = new Map(); for (const [v, k] of list) for (let j = 0; j < 4; j++) { const b = si[v * 4 + j]; m.set(b, (m.get(b) || 0) + sw[v * 4 + j] * k); }
    const s = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4); while (s.length < 4) s.push([0, 0]);
    const T = s.reduce((a, b) => a + b[1], 0) || 1; return s.map(([b, k]) => [b, k / T]);
  };
  const put = (p, W, v, u = 0) => { const i = pos.length / 3; pos.push(...p); part.push(PART.belt, v, u); for (const [b, k] of W) { si.push(b); sw.push(k); } return i; };
  const T = [];
  for (const [a, b] of [rJ, rP]) for (let k = a; k < b; k += 3) T.push([tri[k], tri[k + 1], tri[k + 2]]);
  const P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  // rayon horizontal depuis l'axe du tronc : point du vêtement le plus loin
  const cz = -0.01, near = T.filter(f => f.some(v => Math.abs(pos[v * 3 + 1] - y0) < 0.06) && f.every(v => Math.abs(pos[v * 3]) < 0.27));
  const ring = (y, ang) => {
    const dx = Math.sin(ang), dz = Math.cos(ang); let best = null;
    for (const f of near) {
      const p = f.map(P);
      for (let e = 0; e < 3; e++) {
        const a = p[e], b = p[(e + 1) % 3]; if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue;
      }
      const cut = []; for (let e = 0; e < 3; e++) { const a = p[e], b = p[(e + 1) % 3]; if ((a[1] < y) === (b[1] < y)) continue; const u = (y - a[1]) / (b[1] - a[1]); cut.push([a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u - cz, f[e], f[(e + 1) % 3], u]); }
      if (cut.length < 2) continue;
      const [A, B] = cut, s0 = A[0] * dz - A[1] * dx, s1 = B[0] * dz - B[1] * dx; if (s0 * s1 > 0 || s0 === s1) continue;
      const k = s0 / (s0 - s1), x = A[0] + (B[0] - A[0]) * k, z = A[1] + (B[1] - A[1]) * k, r = x * dx + z * dz;
      if (r > 0 && (!best || r > best.r)) best = { r, w: [[A[2], (1 - A[4]) * (1 - k)], [A[3], A[4] * (1 - k)], [B[2], (1 - B[4]) * k], [B[3], B[4] * k]] };
    }
    return best;
  };
  const N = 56, rows = [y0 - HB, y0, y0 + HB].map(y => Array.from({ length: N }, (_, i) => ring(y, i / N * 2 * Math.PI)));
  const R = Array.from({ length: N }, (_, i) => Math.max(...rows.map(r => (r[i] ? r[i].r : 0))));
  for (let p = 0; p < 2; p++) { const c = R.slice(); for (let i = 0; i < N; i++) R[i] = Math.max(c[i], (c[(i + N - 1) % N] + c[(i + 1) % N]) / 2); }
  const prof = [[-HB, -0.004], [-HB, 0.0075], [0, 0.0085], [HB, 0.0075], [HB, -0.004]], first = pos.length / 3;
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * Math.PI, W = blend((rows[1][i] || rows[0][i] || rows[2][i]).w);
    for (const [dy, dr] of prof) put([Math.sin(a) * (R[i] + dr), y0 + dy, cz + Math.cos(a) * (R[i] + dr)], W, 1, dy);
  }
  const K = prof.length;
  for (let i = 0; i < N; i++) for (let j = 0; j < K - 1; j++) { const a = first + i * K + j, b = first + ((i + 1) % N) * K + j; tri.push(a, b, b + 1, a, b + 1, a + 1); }
  // surface avant du vêtement (rayon vers -z)
  const fr = T.filter(f => f.every(v => Math.abs(pos[v * 3]) < 0.17 && pos[v * 3 + 1] < y0 + 0.06 && pos[v * 3 + 1] > y0 - 0.34));
  const front = (x, y) => {
    let best = null;
    for (const f of fr) {
      const [a, b, c] = f.map(P), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-10) continue;
      const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, q = 1 - u - v;
      if (u < -1e-3 || v < -1e-3 || q < -1e-3) continue; const z = a[2] * u + b[2] * v + c[2] * q;
      if (!best || z > best.z) best = { z, w: [[f[0], u], [f[1], v], [f[2], q]] };
    }
    return best;
  };
  const zk = cz + R[0], Wk = blend(rows[1][0].w);
  // pans : ruban de 34 mm, 8 tronçons, épaisseur 5 mm
  for (const [sx, len, lean] of [[1, 0.225, 0.2], [-1, 0.205, 0.26]]) {
    const nS = 9, st = pos.length / 3; let zp = zk + 0.012;
    for (let i = 0; i <= nS; i++) {
      const s = i / nS * len, cx = sx * (0.012 + lean * s), y = y0 - 0.008 - s, hw = 0.0165;
      const c = front(cx, y) || front(cx, y + 0.01), l = front(cx - hw, y), r = front(cx + hw, y);
      const z = Math.max(c ? c.z : -9, l ? l.z : -9, r ? r.z : -9) + 0.007; zp = Math.max(z, zp - 0.006);
      const W = c ? blend(c.w) : Wk, tip = len - s;
      const tx = Math.cos(lean) * hw, ty = Math.sin(lean) * hw * sx;
      for (const [e, dz] of [[-1, 0], [1, 0], [1, 0.0045], [-1, 0.0045]]) put([cx + e * tx, y + e * ty, zp + dz], W, 2, tip);
    }
    for (let i = 0; i < nS; i++) for (let j = 0; j < 4; j++) { const a = st + i * 4 + j, b = st + i * 4 + (j + 1) % 4; tri.push(a, a + 4, b + 4, a, b + 4, b); }
    const e = st + nS * 4; tri.push(e, e + 2, e + 1, e, e + 3, e + 2);
  }
  // nœud : petit coussin aplati
  const nk = pos.length / 3, A = 12, B = 7;
  const se = (v, p) => Math.sign(v) * Math.abs(v) ** p;
  for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) {
    const th = i / A * 2 * Math.PI, ph = (j / B - 0.5) * Math.PI, c = se(Math.cos(ph), 0.6);
    put([0.029 * se(Math.cos(th), 0.6) * c, y0 + 0.026 * se(Math.sin(th), 0.6) * c, zk + 0.012 + 0.014 * se(Math.sin(ph), 0.8)], Wk, 3, 0);
  }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = nk + j * A + i, b = nk + j * A + (i + 1) % A; tri.push(a, b, b + A, a, b + A, a + A); }
}

/* ---------- matière ---------- */
// uniformes partagés par les deux silhouettes (couleurs), en espace linéaire
export const LOOK = {
  uSkin: { value: new THREE.Color('#D2B8A4') }, uHair: { value: new THREE.Color('#2E2A2B') },
  uBelt: { value: new THREE.Color('#16181D') }, uBar: { value: new THREE.Color('#16181D') }, uBarN: { value: 0 }, uLap: { value: new THREE.Color('#1C1E24') },
};
const g = x => { const s = (Object.is(x, -0) ? 0 : x).toFixed(5); return x < 0 ? `(${s})` : s; };
const vec = a => `vec3(${a.map(g).join(',')})`;
const lin = h => vec(new THREE.Color(h).toArray());
const cutGLSL = U => /* glsl */`
varying vec3 vR; varying vec3 vPt;
float dArm(vec3 p){ return dot(vec3(abs(p.x),p.yz)-${vec(U.e)}, ${vec(U.ax)}); }
bool cutCloth(vec3 p, float part){
  if(part>0.5&&part<1.5) return p.y<${g(U.ank + CUFF_LEG)};
  if(part>1.5&&part<2.5) return vPt.y<0.0 || (abs(p.x)<0.33 ? p.y<${g(U.hip - HEM)} : dArm(p)>${g(CUFF_ARM)});
  return false; }
`;
const VS_HEAD = 'attribute vec3 aPart; varying vec3 vR; varying vec3 vPt;\nvoid main() { vR = position; vPt = aPart;';
function patch(mat, U, color) {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', VS_HEAD);
    if (color) Object.assign(s.uniforms, LOOK);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `${cutGLSL(U)}${color ? COLOR_HEAD : ''}\nvoid main() { if (cutCloth(vR, vPt.x)) discard;`);
    if (color) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', colorGLSL(U)).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; if (vPt.x < 0.5) roughnessFactor = 0.6; else if (vPt.x > 2.5) roughnessFactor = 0.7;');
  };
  mat.customProgramCacheKey = () => 'dobok' + (color ? 1 : 0) + g(U.neck) + g(U.e[0]);
  return mat;
}
const COLOR_HEAD = /* glsl */`
uniform vec3 uSkin, uHair, uBelt, uBar, uLap; uniform float uBarN;
float st(float d){ float a=fwidth(d)*0.75+1e-5; return smoothstep(-a,a,d); }
float ln(float d,float w){ return st(w-abs(d)); }
`;
const colorGLSL = U => /* glsl */`
{
  vec3 R=vR, c; float ax=abs(R.x);
  if(vPt.x<0.5){
    c=mix(uSkin,uHair,st(vPt.y-0.46));
    if(vPt.z>0.5){ float er=length(vec2(ax-${g(U.eye[0])},R.y-${g(U.eye[1])}));
      c=mix(${lin('#EDE9E2')},${lin('#3A2618')},st(0.0062-er)); c=mix(c,vec3(0.008),st(0.0028-er)); }
  } else if(vPt.x<1.5){
    c=${lin('#F1F0EB')};
    c=mix(c,${lin('#B9BEC9')},ln(R.y-${g(U.ank + CUFF_LEG + 0.028)},0.0009));
  } else if(vPt.x<2.5){
    c=${lin('#F4F3EE')};
    float dn=vPt.y*0.1; c=mix(c,uLap,st(0.031-dn));
    c=mix(c,uLap*0.55,ln(dn-0.031,0.0012));
    bool body=ax<0.33;
    float h=body ? R.y-${g(U.hip - HEM + 0.022)} : (${g(CUFF_ARM - 0.1)}-dArm(R))*0.25;
    c=mix(c,${lin('#B9BEC9')},ln(h,0.0009));
  } else {
    c=uBelt;
    if(vPt.y<1.5) c*=1.0-0.35*ln(vPt.z,0.0011);
    else if(vPt.y<2.5&&uBarN>0.5){ float b=ln(vPt.z-0.026,0.0075); if(uBarN>1.5) b=max(b,ln(vPt.z-0.052,0.0075)); c=mix(c,uBar,b); }
  }
  if(!gl_FrontFacing && vPt.x>0.5) c*=0.72;
  diffuseColor.rgb=c;
}`;
export function dobokMaterials(U) {
  return {
    main: patch(new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }), U, true),
    depth: patch(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), U, false),
    ghost: patch(new THREE.MeshStandardMaterial({ color: '#0B4DA2', transparent: true, opacity: 0.2, depthWrite: false, roughness: 1 }), U, false),
  };
}
