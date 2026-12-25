// Analyse d'un coup filmé DE CÔTÉ : calcul seul (pas d'écran, pas de vidéo), utilisé par film.js et par dev/tests/filmtest.py.
// Entrée : une suite d'images { t, p } où p = { sh, hip, knee, ankle, vis } ; chaque articulation est donnée pour les deux côtés
// { L: [x, y], R: [x, y] } en pixels (y vers le bas). Angles mesurés dans le plan de l'image : justes de côté, faux de face
// (mesuré le 23/12/2026 : jusqu'à 150° d'écart de face). Le modèle 3D passe par le même calcul : on compare deux mesures de même nature.
const SIDES = ['L', 'R'];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
export function flexion(h, k, a) { // 0 = jambe tendue
  const u = sub(h, k), v = sub(a, k), d = len(u) * len(v); if (!d) return 0;
  return 180 - Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / d))) * 180 / Math.PI;
}
const swapSides = p => { const q = {}; for (const k in p) q[k] = { L: p[k].R, R: p[k].L }; return q; };
// l'outil échange parfois jambe gauche et jambe droite d'une image à l'autre : on garde l'attribution qui prolonge le mouvement
export function untangle(frames) {
  const out = [];
  for (const f of frames) {
    let p = f.p; const a = out[out.length - 1], b = out[out.length - 2];
    if (a) {
      const guess = (k, s) => { if (!b) return a.p[k][s]; const r = Math.min(1, (f.t - a.t) / Math.max(1e-3, a.t - b.t)) * 0.6; return [a.p[k][s][0] + (a.p[k][s][0] - b.p[k][s][0]) * r, a.p[k][s][1] + (a.p[k][s][1] - b.p[k][s][1]) * r]; };
      const cost = q => ['knee', 'ankle'].reduce((c, k) => c + SIDES.reduce((d, s) => d + len(sub(q[k][s], guess(k, s))), 0), 0);
      const alt = swapSides(p); if (cost(alt) < 0.6 * cost(p)) p = { ...alt, sh: p.sh };
    }
    out.push({ t: f.t, p });
  }
  return out;
}
const smooth = a => a.map((v, i) => i && i < a.length - 1 ? med([a[i - 1], v, a[i + 1]]) : v); // retire une image ratée isolée
export function analyse(raw) {
  if (raw.length < 6) return { ok: false, why: 'court' };
  const fr = untangle(raw), n = fr.length;
  const trunk = fr.map(f => len(sub(mid(f.p.sh.L, f.p.sh.R), mid(f.p.hip.L, f.p.hip.R)))).sort((a, b) => a - b), scale = trunk[Math.floor(n * 0.8)] || 1;
  const S = {};
  for (const s of SIDES) {
    const o = s === 'L' ? 'R' : 'L';
    S[s] = {
      lift: smooth(fr.map(f => (f.p.ankle[o][1] - f.p.ankle[s][1]) / scale)),
      flex: smooth(fr.map(f => flexion(f.p.hip[s], f.p.knee[s], f.p.ankle[s]))),
      reach: smooth(fr.map(f => len(sub(f.p.ankle[s], f.p.hip[s])) / scale)),
      knee: smooth(fr.map(f => (f.p.hip[s][1] - f.p.knee[s][1]) / scale)),
      vis: fr.map(f => f.p.vis ? f.p.vis[s] : 1),
    };
  }
  const leg = Math.max(...S.R.lift) >= Math.max(...S.L.lift) ? 'R' : 'L', k = S[leg], top = Math.max(...k.lift), iTop = k.lift.indexOf(top);
  if (top < 0.55) return { ok: false, why: 'bas', top };
  // un seul coup : la zone continue où le pied est en l'air, autour du point le plus haut
  let a = iTop, b = iTop; const low = Math.min(0.35, top * 0.3);
  while (a > 0 && k.lift[a - 1] > low) a--; while (b < n - 1 && k.lift[b + 1] > low) b++;
  let imp = -1; for (let i = a; i <= b; i++) if (k.lift[i] > top * 0.6 && (imp < 0 || k.reach[i] > k.reach[imp])) imp = i;
  let arm = a, re = Math.min(b, imp + 1); for (let i = a; i < imp; i++) if (k.flex[i] > k.flex[arm]) arm = i; for (let i = imp + 1; i <= b; i++) if (k.flex[i] > k.flex[re]) re = i;
  const span = { a: fr[a].t, b: fr[b].t };
  if (imp - a < 2 || arm >= imp || (b === n - 1 && imp >= n - 2)) return { ok: false, why: 'debut', leg, t: span };
  const f = fr[imp].p, hm = mid(f.hip.L, f.hip.R), sm = mid(f.sh.L, f.sh.R), dir = Math.sign(f.ankle[leg][0] - hm[0]) || 1;
  const lean = Math.atan2(-(sm[0] - hm[0]) * dir, hm[1] - sm[1]) * 180 / Math.PI; // buste qui part en arrière du coup : positif
  const vis = Math.min(...[arm, imp].map(i => med(k.vis.slice(Math.max(0, i - 1), i + 2))));
  // qualité, pour savoir si on peut retenir un défaut : jambe bien visible, coup vu sur assez d'images, et jambe à plat dans l'image à
  // l'impact (longueur apparente comparée à la plus grande vue sur la vidéo : elle raccourcit quand la caméra n'est pas de profil)
  const long = (i, s) => { const p = fr[i].p; return len(sub(p.hip[s], p.knee[s])) + len(sub(p.knee[s], p.ankle[s])); };
  const L = fr.flatMap((_, i) => SIDES.map(s => long(i, s))).sort((x, y) => x - y), plane = long(imp, leg) / (L[Math.floor(L.length * 0.95)] || 1);
  const q = { vis, plane, n: imp - a, seen: k.vis.slice(a, b + 1).filter(v => v >= 0.6).length / (b - a + 1) };
  return { q, ok: vis >= 0.5, why: vis >= 0.5 ? '' : 'cache', leg, dir, vis, top, i: { a, arm, imp, re, b }, t: { a: fr[a].t, arm: fr[arm].t, imp: fr[imp].t, re: fr[re].t, b: fr[b].t },
    m: { arm: k.flex[arm], imp: k.flex[imp], re: re > imp && re <= b ? k.flex[re] : null, knee: k.knee[arm], lean }, frames: fr, scale };
}
// points MediaPipe (33) -> notre format
export const fromLandmarks = (t, lm, w, h) => { const q = i => [lm[i].x * w, lm[i].y * h], v = i => lm[i].visibility ?? 1;
  return { t, p: { sh: { L: q(11), R: q(12) }, hip: { L: q(23), R: q(24) }, knee: { L: q(25), R: q(26) }, ankle: { L: q(27), R: q(28) }, vis: { L: Math.min(v(25), v(27)), R: Math.min(v(26), v(28)) } } }; };
// articulations du modèle 3D, vues de côté (z = vers la cible), jambe droite qui frappe
export const fromRig = (t, J) => { const q = k => ({ L: [J[k + '1'].z, -J[k + '1'].y], R: [J[k + '-1'].z, -J[k + '-1'].y] }); return { t, p: { sh: q('sh'), hip: q('hip'), knee: q('knee'), ankle: q('ankle') } }; };
