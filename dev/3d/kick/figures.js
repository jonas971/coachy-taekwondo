// Lot 3D-3 « Figures avancées en 3D » : 360 tolyo tchagui, 540 (540도 돌개차기), 540 momdolyo tchagui (540도 뒤후려차기),
// cheat 720 et butterfly twist. Même format que kicks.js et drills.js (conventions en tête de kicks.js), temps en SECONDES
// (champ ts, normalisés par mk()). Démos pour COMPRENDRE le geste : toutes marquées `club` (au club seulement, jamais dans
// une séance maison, sans minuteur ni XP).
//
// Côté : comme partout, la jambe DROITE frappe dans les données (le bouton Gauche/Droite du visualiseur fait le miroir).
//   - 360 tolyo et 540 : la jambe qui frappe est celle de l'appel (pied avant). La fiche (cinematique-coups.md §7) les décrit
//     garde pied gauche devant, jambe gauche qui frappe ; ici, le miroir exact : garde pied DROIT devant, tour vers la gauche
//     (lacet qui augmente), genou d'élan GAUCHE (jambe arrière), appel et frappe à DROITE.
//   - 540 momdolyo et cheat 720 : la jambe qui frappe est la jambe d'élan (pied arrière), comme le Momdolyo tchagui :
//     garde pied gauche devant, tour vers la droite (lacet qui diminue), appel à GAUCHE, frappe à DROITE.
//   - Butterfly twist : pas de frappe ; jambe DROITE lancée, appel et réception sur le pied GAUCHE [FLASH], tour vers la gauche.
//
// Rotation totale : chaque nom compte la rotation à sa façon. Elle est vérifiée par dev/tests/kicktest.py (champ `rot`) :
//   360 tolyo     : de la garde à la réception = 360 (lacet +60 -> +420) ; impact à ≈ +438 (bassin du Tolyo tchagui, kicks.js).
//   540           : de la garde à la réception sur la jambe qui frappe = 540 (+60 -> +600) ; même impact que le 360.
//   540 momdolyo  : de la garde à l'IMPACT = 540 (−60 -> −600) : 180 au sol puis 360 en l'air jusqu'à la frappe [KANG13].
//   cheat 720     : du départ dos à la cible à l'IMPACT = 720 (+120 -> −600) : le « cheat » (pas tournant au sol, 180)
//                   compte dans le nom ; puis le décollage du 540 et 180 de plus pour le crochet de la jambe d'élan [WP540].
//   butterfly twist : vrille de 360 autour de l'axe du corps, corps à moins de 45° de l'horizontale en plein vol [FIG-B457],
//                   plus un demi-tour du haut du corps au sol avant l'appel [FIG-B457].
// Temps de vol et hauteur : montée du centre de masse h = g·t²/8 (fiche §0), calculée par le moteur (parabole) :
//   360 tolyo 0,42 s -> 0,22 m (fiche §7) ; 540 0,52 s -> 0,33 m (est., entre le 360 et le 540 élite) ;
//   540 momdolyo 0,60 s -> 0,44 m [KA13, KANG13 : vol 0,60 ± 0,02 s] ; cheat 720 0,60 s -> 0,44 m (est., même ordre que
//   le 540 élite) ; butterfly twist 0,54 s -> 0,36 m (est.).
// Sources (fiches dev/recherche/cinematique-coups.md et sources-coree.md, et pour le tricking) :
//   [NS], [GM], [WH], [KA13], [L08], [KIM-BS], [HEO21], [LEE20] : fiche cinématique §7 ; [KANG13], [YOO13], [YOO-ISBS],
//   [SON15], [PARK24], [RYU20], [YU20] : sources-coree.md ; [WP540] Wikipédia « 540 kick » (le cheat 720 = « 540 wheel » :
//   même décollage que le 540, 180° de plus pour un crochet de la jambe qui n'a pas sauté) ; [FIG-B457] FIG aérobic,
//   élément B457 « Butterfly 1/1 twist » (demi-tour du haut du corps au sol, jambes ouvertes, vrille 360 à l'horizontale,
//   corps à moins de 45° de l'horizontale, réception sur un pied) ; [FLASH] Flash Mavi, « Wushu butterfly twist »
//   (appel sur la jambe gauche quand la droite est lancée, jambe lancée tendue au-dessus de l'horizontale, bras ouverts
//   puis mains réunies pour lancer la vrille, axe à environ 45°, réception sur la jambe gauche).
import { GUARD, KICKS as BASE } from './kicks.js';

// garde miroir (pied droit devant) : pour le 360 tolyo et le 540 (frappe de la jambe avant après le tour)
function mirror(k) {
  const o = { ...k };
  const sw = (a, b) => { const A = k[a], B = k[b]; if (B === undefined) delete o[a]; else o[a] = B; if (A === undefined) delete o[b]; else o[b] = A; };
  for (const [a, b] of [['hipL', 'hipR'], ['kneeL', 'kneeR'], ['ankL', 'ankR'], ['toeL', 'toeR'], ['shL', 'shR'], ['elL', 'elR']]) sw(a, b);
  const f = v => v && [-v[0], v[1], -v[2], v[3], ...(v[4] ? [v[4]] : [])];
  o.fL = f(k.fR); o.fR = f(k.fL); if (!o.fL) delete o.fL; if (!o.fR) delete o.fR;
  if (k.pel) o.pel = [-k.pel[0], k.pel[1], -k.pel[2], -(k.pel[3] || 0)];
  if (k.sp) o.sp = [k.sp[0], -k.sp[1], -k.sp[2]];
  if (k.hd) o.hd = [k.hd[0], -k.hd[1], -k.hd[2]];
  if (k.w != null) o.w = 1 - k.w;
  return o;
}
const GM = mirror(GUARD);
const G = (o = {}) => ({ ...GUARD, ...o });
const Gm = (o = {}) => ({ ...GM, ...o });
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
const TIGHT = { shL: [48, 12, 35], elL: 122, shR: [44, 10, 35], elR: 128 };
const ARMS_BACK = { shL: [-38, 14, 0], elL: 24, shR: [-38, 14, 0], elR: 24 };
// garde complète tournée de `turns` tours, pied arrière posé en `back` (x, z) : le pied avant est placé comme dans la garde
function guardAt(base, turns, back, o = {}) {
  const g = base === 'M' ? GM : GUARD, add = 360 * turns;
  const bk = base === 'M' ? 'fL' : 'fR', fr = base === 'M' ? 'fR' : 'fL';
  const dx = g[fr][0] - g[bk][0], dz = g[fr][1] - g[bk][1];
  return { ...g, pel: [g.pel[0] + add, g.pel[1], g.pel[2]], [bk]: [back[0], back[1], g[bk][2] + add, g[bk][3]],
    [fr]: [back[0] + dx, back[1] + dz, g[fr][2] + add, g[fr][3]], ...o };
}
// ts (secondes) -> t (0..1)
function mk(d) {
  const dur = d.dur;
  d.keys = d.keys.map(k => { const { ts, ...r } = k; return { ...r, t: +(ts / dur).toFixed(5) }; });
  return d;
}

// Tolyo tchagui de la jambe droite (kicks.js, clés « impact » et « ré-armé ») repris en l'air : genou 14, hanche 30,
// abduction 55, rotation interne 15 [GS17], bassin +78 (+ un tour), inclinaison loin de la cible.
const TOLYO = BASE.tolyo.keys;
const TOL_IMP = (() => { const { t, e, fL, w, kneeL, ek, ...k } = TOLYO[5]; return { ...k, shR: [0, 18, 4], elR: 62 }; })(); // bras moins lancé qu'au sol : le tour est plus rapide
const TOL_RE = (() => { const { t, e, fL, w, kneeL, ek, ...k } = TOLYO[6]; return k; })();

/* ======================= 1. 360 tolyo tchagui (돌개차기), fiche §7 en miroir ======================= */
// 2,0 s. Pas d'élan (version d'apprentissage ; l'élan s'ajoute à la fin, au club : « Demande à ton prof » de l'étape 4).
// Garde pied droit devant (lacet +60). Pivot sur la plante du pied avant jusqu'au dos à la cible, genou d'élan (jambe arrière)
// haut et serré [NS], flexion d'impulsion (genou 40, est.) ; appel sur le pied avant ; en l'air le genou d'élan redescend et
// la jambe d'appel arme puis frappe en Tolyo tchagui ; réception sur la jambe d'élan [NS, GM] ; puis le pied qui a frappé se
// pose devant : garde identique, un tour plus loin. Vol 0,74 -> 1,16 = 0,42 s -> +0,22 m (fiche §7).
const T360 = {
  takeoff: 0.74, land: 1.16,
};
const F_360 = mk({
  id: 'f_360tolyo', name: '360 tolyo tchagui', ko: '돌개차기', fr: 'tornado, version sautée complète', dur: 2.0, strike: 'coudepied', side: 'frappe',
  club: 'Version sautée complète : au club seulement. À la maison, seulement la version « marchée », sans saut.',
  rot: { deg: 360, from: 0, to: 'land', what: 'de la garde à la réception' },
  keys: [
    { ts: 0, e: 'l', ...Gm() },
    // pas / pivot (fiche 0,12) : plante du pied avant tournée à +90, genou 30 ; la tête part avant le tronc ; bras abaissés [WH]
    // puis le poids passe devant (≈ 86 %, est.) pendant que le pied arrière est encore posé ; épaules en avance sur le bassin
    { ts: 0.16, e: 'l', ...Gm({ pel: [84, 5, 0], sp: [4, 0, 14], hd: [-2, 0, 40], w: 0.4, fR: [-0.04, 0.30, 74, 12], fL: [0.08, -0.32, 84, 22],
      kneeR: 27, kneeL: 22, shL: [34, 34, 10], elL: 96, shR: [44, 14, 26], elR: 112 }) },
    { ts: 0.3, e: 'l', ...Gm({ pel: [118, 2, 0], sp: [3, 0, 22], hd: [-1, 0, 66], w: 0.16, fR: [-0.04, 0.30, 114, 13], fL: [0.08, -0.32, 112, 36],
      kneeR: 32, kneeL: 24, shL: [36, 14, 24], elL: 114, shR: [36, 14, 24], elR: 114 }) },
    // dos à la cible, genou d'élan (fiche 0,30) : pied avant à +180, genou 40 (flexion d'impulsion, est.) ; genou d'élan
    // hanche 100, genou 100, serré [NS] ; tronc vertical ; bras en diagonale devant le corps [WH] ; regard par-dessus l'épaule
    { ts: 0.56, e: 'l', pel: [186, 6, 0], sp: [4, 0, 24], hd: [-1, 0, 74], w: 0, fR: [-0.04, 0.30, 178, 14], kneeR: 40,
      hipL: [100, -2, 8], kneeL: 102, ankL: -20, ...TIGHT },
    // appel (fiche 0,40) : jambe d'appel qui pousse, sur la plante (genou 8) ; genou d'élan toujours haut ; lacet +220
    { ts: 0.74, e: 'l', ek: 'i', pel: [232, 2, 0], sp: [2, 0, 16], hd: [-1, 0, 60], w: 0, fR: [-0.04, 0.30, 214, 32], kneeR: 8, ankR: -30,
      hipL: [106, -2, 8], kneeL: 96, ankL: -20, ...TIGHT },
    // sommet, changement de jambe (fiche 0,52) : la jambe d'appel arme (hanche 80, genou 100, abd 30), le genou d'élan
    // redescend (hanche 40, genou 60) ; vitesse de rotation maximale vers le milieu du vol [KA13] ; la tête retrouve la cible
    { ts: 0.92, e: 'l', air: true, pel: [350, 0, 12], sp: [2, 0, 10], hd: [0, 0, 10], hipR: [80, 30, 20], kneeR: 102, ankR: -40,
      hipL: [44, 4, 4], kneeL: 62, ankL: -20, ...TIGHT },
    // impact (fiche 0,60), juste après le sommet [L08] : Tolyo tchagui de la jambe d'appel, bassin +438 (≈ 360 + 78)
    { ts: 1.05, e: 'l', ek: 'i', air: true, ...TOL_IMP, pel: [438, -4, 26], hipL: [22, 4, 0], kneeL: 44, ankL: -16 },
    // réception sur la jambe d'élan (fiche 0,66), plante puis talon, genou qui amortit ; la jambe qui a frappé ré-arme
    { ts: 1.16, e: 'l', ...TOL_RE, pel: [420, 4, 14], sp: [4, -2, -2], hd: [0, 0, -52], w: 1, fL: [0.06, 0.62, 432, 40, 'new'], kneeL: 19 },
    { ts: 1.33, e: 'o', ...TOL_RE, pel: [421, 10, 10], sp: [6, -2, 0], hd: [-4, 0, -50], w: 1, fL: [0.06, 0.62, 430, 0], kneeL: 44 },
    // le pied qui a frappé se pose devant (fiche 0,78) : garde pied droit devant, un tour plus loin
    { ts: 1.7, e: 'io', ...guardAt('M', 1, [0.06, 0.62], { w: 0.55, kneeL: 26, kneeR: 22 }), fR: [0.06 - 0.12, 0.62 + 0.62, 390, 6, 'new'] },
    { ts: 2.0, e: 'io', ...guardAt('M', 1, [0.06, 0.62]) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'La tête tourne vers ton épaule arrière ; le pied avant pivote sur la plante.', focus: ['tete', 'appui'] },
    { from: 1, to: 3, name: 'Dos à la cible, genou d\'élan', cue: 'Le genou de la jambe arrière monte haut et serré, bras serrés ; jambe d\'appui fléchie : descends avant de sauter.', focus: ['genou', 'appui'], knee: 1 },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse le sol avec le pied avant en continuant de tourner ; le regard revient vers la cible.', focus: ['appui', 'tete'] },
    { from: 4, to: 5, name: 'Changement en l\'air', cue: 'Le genou d\'élan redescend, la jambe d\'appel monte en armé, genou vers la cible.', focus: ['genou'] },
    { from: 5, to: 6, name: 'La frappe', cue: 'Tolyo tchagui de la jambe d\'appel, juste après le sommet : la hanche passe, frappe avec le cou-de-pied.', focus: ['pied', 'hanche'] },
    { from: 6, to: 8, name: 'Réception sur la jambe d\'élan', cue: 'Tu retombes sur le pied de la jambe d\'élan, plante puis talon, genou fléchi ; la jambe qui a frappé se replie.', focus: ['appui', 'genou'], knee: 1 },
    { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose devant le pied qui a frappé : même garde qu\'au départ, mains hautes.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 6, 7], impact: 6, trace: [5, 7], air: [4, 7], land: 7, focusSide: { appui: [1, -1] },
  src: 'Fiche cinématique §7 : Noh Sung (genou d\'élan haut et serré, changement de jambe), Gwai Lo Dan (réception sur la jambe d\'élan), Kang 2013 (vitesse de rotation), Lee 2008 (impact juste après le sommet) ; sources coréennes : Lee 2020 (flexion forte avant l\'appel), Heo 2021.',
  est: 'Estimé : angles en l\'air (aucune étude du 360 tolyo lui-même) ; vol 0,42 s et montée du centre de masse 22 cm (h = g·t²/8, d\'après les sautés voisins) ; sans élan.',
});

/* ======================= 2. 540 (540도 돌개차기) : tornado reçu sur la jambe qui frappe ======================= */
// Comme le 360 jusqu'à l'impact, mais plus haut (vol 0,52 s -> +0,33 m, est.) ; après la frappe, la rotation continue
// (≈ 160°) pendant que la jambe qui frappe se replie puis se pose : réception sur la jambe qui frappe [WP540, PROJET.md],
// la jambe d'élan reste groupée puis se pose devant : garde inversée (pied gauche devant), un tour et demi plus loin.
const F_540 = mk({
  id: 'f_540', name: '540', ko: '540도 돌개차기', fr: 'tornado reçu sur la jambe qui frappe', dur: 2.2, strike: 'coudepied', side: 'frappe',
  club: 'Étape 6 : au club seulement.',
  rot: { deg: 540, from: 0, to: 'land', what: 'de la garde à la réception sur la jambe qui frappe' },
  keys: [
    { ts: 0, e: 'l', ...Gm() },
    // puis le poids passe devant (≈ 86 %, est.) pendant que le pied arrière est encore posé ; épaules en avance sur le bassin
    { ts: 0.16, e: 'l', ...Gm({ pel: [84, 5, 0], sp: [4, 0, 14], hd: [-2, 0, 40], w: 0.4, fR: [-0.04, 0.30, 74, 12], fL: [0.08, -0.32, 84, 22],
      kneeR: 27, kneeL: 22, shL: [34, 34, 10], elL: 96, shR: [44, 14, 26], elR: 112 }) },
    { ts: 0.3, e: 'l', ...Gm({ pel: [118, 2, 0], sp: [3, 0, 22], hd: [-1, 0, 66], w: 0.16, fR: [-0.04, 0.30, 114, 13], fL: [0.08, -0.32, 112, 36],
      kneeR: 32, kneeL: 24, shL: [36, 14, 24], elL: 114, shR: [36, 14, 24], elR: 114 }) },
    // flexion d'impulsion plus profonde (genou 48) : la montée vient de la flexion [LEE20, KIM-BS]
    { ts: 0.58, e: 'l', pel: [186, 8, 0], sp: [6, 0, 24], hd: [-1, 0, 74], w: 0, fR: [-0.04, 0.30, 178, 14], kneeR: 48,
      hipL: [100, -2, 8], kneeL: 104, ankL: -20, ...TIGHT },
    { ts: 0.77, e: 'l', ek: 'i', pel: [236, 2, 0], sp: [2, 0, 16], hd: [-1, 0, 60], w: 0, fR: [-0.04, 0.30, 216, 32], kneeR: 7, ankR: -30,
      hipL: [108, -2, 8], kneeL: 98, ankL: -20, ...TIGHT },
    { ts: 0.97, e: 'l', air: true, pel: [368, 0, 13], sp: [2, 0, 8], hd: [0, 0, 0], hipR: [80, 30, 20], kneeR: 102, ankR: -40,
      hipL: [70, 4, 4], kneeL: 100, ankL: -20, ...TIGHT },
    // impact au même lacet que le 360 ; la jambe d'élan reste groupée (elle ne sert pas à la réception)
    { ts: 1.0833, e: 'l', ek: 'i', air: true, ...TOL_IMP, pel: [446, -4, 26], hipL: [72, 4, 4], kneeL: 104, ankL: -20 },
    // ré-armé tout de suite après la frappe (claquement du genou, comme le Tolyo tchagui [KURZ-dol, TKT]) : genou 96, genou haut
    // (corrections du 23/12/2026 : avant, la jambe passait de 14 à 70 en se repliant vers le bas, sans ré-armé)
    { ts: 1.155, e: 'l', ek: 'o', air: true, ...TOL_RE, pel: [490, 0, 18], hipR: [62, 36, 28], kneeR: 97, shR: [22, 14, 16], elR: 92, hipL: [76, 4, 4], kneeL: 106, ankL: -20 },
    // la rotation continue, la jambe qui a frappé descend sous le corps pour la réception, genou encore plié
    { ts: 1.222, e: 'l', air: true, pel: [548, 4, 5], sp: [4, 0, 8], hd: [-2, 0, -10], hipR: [36, -4, 0], kneeR: 62, ankR: -30,
      hipL: [80, 2, 6], kneeL: 108, ankL: -20, ...TIGHT },
    // réception sur la jambe qui frappe (lacet +600 = 540 depuis la garde), plante puis talon
    { ts: 1.29, e: 'l', pel: [600, 6, 0], sp: [4, 0, 10], hd: [-2, 0, 0], w: 0, fR: [-0.06, 0.78, 612, 40, 'new'], kneeR: 19,
      hipL: [78, 2, 6], kneeL: 104, ankL: -20, ...TIGHT },
    { ts: 1.47, e: 'o', pel: [606, 12, 0], sp: [8, 0, 12], hd: [-6, 0, 40], w: 0, fR: [-0.06, 0.78, 614, 0], kneeR: 46,
      hipL: [74, 2, 6], kneeL: 102, ankL: -20, ...TIGHT },
    // la jambe d'élan se pose devant : garde pied gauche devant (garde inversée), lacet +660
    { ts: 1.8, e: 'io', ...guardAt('N', 2, [-0.06, 0.78], { w: 0.4, kneeL: 22, kneeR: 26 }), fL: [-0.06 + 0.12, 0.78 + 0.62, 690, 6, 'new'], fR: [-0.06, 0.78, 650, 10] },
    { ts: 2.2, e: 'io', ...guardAt('N', 2, [-0.06, 0.78]) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'La tête tourne vers ton épaule arrière ; le pied avant pivote sur la plante.', focus: ['tete', 'appui'] },
    { from: 1, to: 3, name: 'Dos à la cible, genou d\'élan', cue: 'Genou de la jambe arrière haut et serré ; descends plus bas que pour le 360 : la hauteur vient de là.', focus: ['genou', 'appui'], knee: 1 },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse fort avec le pied avant, vers le haut, en continuant de tourner.', focus: ['appui', 'tete'] },
    { from: 4, to: 5, name: 'Armé en l\'air', cue: 'La jambe d\'appel arme, la jambe d\'élan reste groupée contre toi.', focus: ['genou'] },
    { from: 5, to: 6, name: 'La frappe', cue: 'Tolyo tchagui de la jambe d\'appel : la hanche passe, frappe avec le cou-de-pied.', focus: ['pied', 'hanche'] },
    { from: 6, to: 7, name: 'Le ré-armé', cue: 'Le genou claque : ramène tout de suite le pied, genou haut, comme un Tolyo tchagui.', focus: ['genou'] },
    { from: 7, to: 9, name: 'Continue de tourner', cue: 'Ne t\'arrête pas sur la frappe : la jambe qui a frappé descend sous toi pendant que tu finis le tour.', focus: ['genou', 'tete'] },
    { from: 9, to: 10, name: 'Réception sur la jambe qui frappe', cue: 'Tu retombes sur la jambe qui vient de frapper, plante puis talon, genou fléchi.', focus: ['appui', 'genou'] },
    { from: 10, to: 12, name: 'Retour en garde', cue: 'La jambe d\'élan se pose devant : tu finis en garde inversée.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 6, 7, 9], impact: 6, trace: [5, 7], air: [4, 9], land: 9, focusSide: { appui: [1, -1] },
  src: 'Fiche cinématique §7 (même départ que le 360) ; Wikipédia « 540 kick » (appel, frappe et réception sur la même jambe) ; Kang 2013 (vol 0,60 s, rotation du tronc 810°/s chez les démonstrateurs) ; Lee 2020 (flexion forte avant l\'appel) ; Son 2015 (mollets, tibial et abdominaux pour l\'appel).',
  est: 'Estimé : vol 0,52 s et montée du centre de masse 33 cm (entre le 360 et le 540 des démonstrateurs, h = g·t²/8) ; angles en l\'air ; garde inversée à la fin.',
});

/* ======================= 3. 540 momdolyo tchagui (540도 뒤후려차기), le « 540 » coréen ======================= */
// [KANG13] (11 démonstrateurs des équipes nationale et du Kukkiwon) : 180° au sol (0,40 s, pic 3,3 fois le poids), puis saut ;
// la jambe d'élan, lancée large, devient la jambe qui frappe en l'air ; vol 0,60 s, tronc à 810°/s vers 45 % du vol, centre de
// masse à 0,88 fois la taille. [YOO13, YOO-ISBS] : monter vite, frappe courte, genou plus tendu à l'impact chez ceux qui
// réussissent, réception plus longue. [PARK24] réception articulations fléchies. Frappe : Momdolyo tchagui (drills.js) repris
// en l'air, impact à −600 (540 depuis la garde). Réception sur la jambe d'appel, puis l'autre pied se pose devant (est. :
// aucune source ne nomme la jambe de réception) ; garde inversée (pied droit devant) au lacet −660.
// Action de la jambe qui frappe (retour de Jonas, 23/12/2026 : « la jambe est trop droite » ; sources-coree.md, section
// « Action de la jambe du Momdolyo et du 540 momdolyo ») : avant, la jambe d'élan restait presque tendue de l'appel à
// l'impact (genou 18-40, 6 à l'impact), en balancier. Maintenant : genou plié dès qu'elle quitte le sol (60) et à l'appel
// (85) [NAMU-hoe : armé genou plié ; KURZ-hook], armé serré pendant le tour le plus rapide (100) [KANG13 + est. : jambe
// repliée = inertie plus faible], ouverture vers le côté de la cible (65), extension à côté de la cible (12) [NBT, KURZ-hook,
// DAREBEE], puis le fouet : le genou se plie déjà à l'impact (28) [KKI11 : extension de hanche et flexion du genou juste
// avant l'impact ; W89 : 3 à 35] et le talon file vers la fesse (115) [KURZ-hook : « comme pour l'accrocher avec le talon et
// le ramener à la fesse »]. 28 et non 40 : les meilleurs ont le genou plus tendu à l'impact [YOO-ISBS].
const F_540M = mk({
  id: 'f_540momdolyo', name: '540 momdolyo tchagui', ko: '540도 뒤후려차기', fr: 'Momdolyo tchagui sauté avec un tour et demi (le « 540 » coréen)', dur: 2.3, strike: 'talon', side: 'frappe',
  club: 'Étape 6 : au club seulement.',
  rot: { deg: 540, from: 0, to: 'impact', what: 'de la garde à la frappe (180° au sol, 360° en l\'air)' },
  keys: [
    { ts: 0, e: 'l', ...G() },
    // la tête part la première, pivot du pied avant [KURZ-hook, TKDBASE]
    { ts: 0.16, e: 'l', ...G({ pel: [-84, 5, 0], sp: [4, 0, -16], hd: [-2, 0, -40], w: 0.6, fL: [FRONT[0], FRONT[1], -96, 14], fR: [BACK[0], BACK[1], -84, 24], kneeL: 28,
      shL: [50, 14, 30], elL: 108, shR: [26, 36, 10], elR: 84 }) },
    // le poids passe sur l'appui (≈ 86 %, est.), pied arrière encore posé sur la plante ; les bras s'abaissent en s'ouvrant un peu
    { ts: 0.32, e: 'l', pel: [-132, 0, 0], sp: [4, 0, -24], hd: [-1, 0, -70], w: 0.82, fL: [FRONT[0], FRONT[1], -146, 13], fR: [BACK[0], BACK[1], -130, 34], kneeL: 40, kneeR: 30,
      shL: [22, 24, 14], elL: 78, shR: [14, 34, 6], elR: 72 },
    // fin des 180° au sol, flexion d'impulsion profonde (genou 52, [LEE20]) ; la jambe d'élan part large, genou qui se plie (80)
    { ts: 0.52, e: 'l', pel: [-198, 12, 0], sp: [8, 0, -26], hd: [-1, 0, -75], w: 1, fL: [FRONT[0], FRONT[1], -210, 12], kneeL: 52,
      hipR: [60, 24, 0], kneeR: 80, ankR: -10, shL: [16, 26, 8], elL: 66, shR: [12, 32, 4], elR: 62 },
    // appel (180° depuis la garde) : jambe d'appel tendue sur la plante ; jambe d'élan lancée haut et large, genou plié (85) ;
    // bras qui montent puis se serrent (montée étalée sur 0,35 s)
    { ts: 0.7, e: 'l', ek: 'i', pel: [-250, 4, 0], sp: [2, 0, -18], hd: [-1, 0, -66], w: 1, fL: [FRONT[0], FRONT[1], -254, 34], kneeL: 8, ankL: -30,
      hipR: [72, 44, 0], kneeR: 85, ankR: -20, shL: [68, 22, 20], elL: 88, shR: [66, 24, 20], elR: 88 },
    // montée : les deux jambes groupées (genou d'élan 100), bras serrés : tour le plus rapide vers 45 % du vol [KANG13]
    { ts: 0.86, e: 'l', air: true, pel: [-382, 6, 4], sp: [2, 2, -14], hd: [-1, 0, -50], hipL: [80, 8, 0], kneeL: 110, ankL: -30,
      hipR: [66, 44, 0], kneeR: 100, ankR: -20, ...TIGHT },
    // sommet : le genou de la jambe qui frappe s'ouvre vers le côté de la cible (65), le tronc commence à se pencher loin de la cible
    { ts: 0.99, e: 'l', air: true, pel: [-498, 12, 12], sp: [2, 6, -24], hd: [2, -8, -72], hipL: [78, 8, 0], kneeL: 108, ankL: -30,
      hipR: [26, 50, 0], kneeR: 65, ankR: 0, ...TIGHT },
    // extension : la jambe se tend sur le côté, le pied passe à côté de la cible [NBT : environ 40° à côté de la cible]
    { ts: 1.063, e: 'l', air: true, pel: [-554, 20, 16], sp: [1, 9, -30], hd: [4, -14, -75], hipL: [70, 8, 0], kneeL: 100, ankL: -30,
      hipR: [-14, 52, 0], kneeR: 12, ankR: 4, shL: [56, 16, 35], elL: 118, shR: [16, 24, 12], elR: 98 },
    // impact (−600) : le fouet, le genou se plie déjà (28) [KKI11, W89], hanche en extension, tronc penché loin de la cible,
    // regard par-dessus l'épaule (Momdolyo tchagui, drills.js) ; la jambe d'appel reste groupée
    { ts: 1.1333, e: 'l', air: true, pel: [-600, 24, 18], sp: [0, 10, -32], hd: [6, -16, -75], hipL: [66, 8, 0], kneeL: 96, ankL: -30,
      hipR: [-35, 58, 0], kneeR: 28, ankR: 4, shL: [60, 18, 35], elL: 116, shR: [6, 28, 4], elR: 76 },
    // crochet : le talon file vers la fesse (genou 115) [KURZ-hook] ; la jambe d'appel descend pour la réception
    { ts: 1.215, e: 'l', ek: 'o', air: true, pel: [-640, 10, 8], sp: [2, 6, -6], hd: [8, -8, -50], hipL: [36, 6, 0], kneeL: 40, ankL: -24,
      hipR: [-4, 30, 0], kneeR: 115, ankR: 6, ...TIGHT },
    // réception sur la jambe d'appel (vol 0,70 -> 1,30 = 0,60 s [KANG13]), plante puis talon ; réception longue et fléchie [YOO13, PARK24]
    { ts: 1.3, e: 'l', pel: [-652, 6, 0], sp: [4, 0, -4], hd: [-2, 0, -60], w: 1, fL: [0.10, 0.70, -654, 40, 'new'], kneeL: 20,
      hipR: [10, 26, 0], kneeR: 95, ankR: 0, ...TIGHT },
    { ts: 1.52, e: 'o', pel: [-656, 14, 0], sp: [8, 0, -4], hd: [-2, 0, -64], w: 1, fL: [0.10, 0.70, -652, 0], kneeL: 50,
      hipR: [20, 20, 0], kneeR: 84, ankR: 0, ...TIGHT },
    // l'autre pied se pose devant : garde pied droit devant, lacet −660 (= +60 − 720)
    { ts: 1.88, e: 'io', ...guardAt('M', -2, [0.10, 0.70], { w: 0.65, kneeL: 30, kneeR: 22 }), fR: [0.10 - 0.12, 0.70 + 0.62, -690, 8, 'new'], fL: [0.10, 0.70, -650, 8] },
    { ts: 2.3, e: 'io', ...guardAt('M', -2, [0.10, 0.70]) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Repère la cible et tourne la tête vers ton épaule arrière avant les épaules et les hanches.', focus: ['tete'] },
    { from: 1, to: 3, name: 'Demi-tour au sol, flexion', cue: 'Un demi-tour sur la plante du pied avant ; descends bien sur la jambe d\'appui, la jambe arrière part large, genou qui se plie.', focus: ['appui', 'genou'] },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse vers le haut, vite : la jambe arrière, lancée large et haut, genou plié, entraîne le tour.', focus: ['appui', 'genou'] },
    { from: 4, to: 6, name: 'Le tour en l\'air, jambes pliées', cue: 'Bras serrés, les deux genoux pliés près du corps : tu tournes plus vite. La tête arrive la première.', focus: ['tete', 'genou'] },
    { from: 6, to: 7, name: 'Ouverture et extension', cue: 'Le genou s\'ouvre vers le côté de la cible, puis la jambe se tend : le pied passe un peu à côté de la cible.', focus: ['genou', 'hanche'] },
    { from: 7, to: 8, name: 'Le fouet', cue: 'Le talon traverse la cible et le genou se plie déjà : tu accroches la cible avec le talon. Tronc penché loin de la cible.', focus: ['pied', 'genou'] },
    { from: 8, to: 9, name: 'Le talon vers la fesse', cue: 'Continue de plier : le talon file vers la fesse ; la jambe d\'appel descend sous toi.', focus: ['genou'] },
    { from: 9, to: 11, name: 'Réception sur la jambe d\'appel', cue: 'Plante puis talon, genou bien fléchi : la réception dure, tu amortis.', focus: ['appui'] },
    { from: 11, to: 13, name: 'Retour en garde', cue: 'L\'autre pied se pose devant : tu finis en garde inversée.', focus: ['appui'] },
  ],
  ghosts: [0, 4, 5, 7, 8, 9], impact: 8, trace: [6, 9], air: [4, 10], land: 10, focusSide: { appui: [1, -1] },
  src: 'Kang 2013 (équipes de démonstration nationale et du Kukkiwon : 180° au sol en 0,4 s, jambe d\'élan lancée large qui frappe, vol 0,60 s, tronc à 810°/s) ; Yoo 2013 (monter vite, genou plus tendu à l\'impact chez ceux qui réussissent, réception longue) ; action de la jambe : namu.wiki « 회축 » (armé genou plié puis extension vers la cible), Kim, Kim et Im 2011 (Kyung Hee : extension de hanche et flexion du genou juste avant l\'impact), Wohlin 1989 (genou plié de 3 à 35° à l\'impact), Kurz (le talon accroche la cible et revient vers la fesse) ; Son 2015 (mollets, tibial, abdominaux) ; Park 2024 (réception fléchie) ; fiche cinématique §3 et sources-coree.md (§4.4 et « Action de la jambe »).',
  est: 'Estimé : angles en l\'air, dont le genou de la jambe qui frappe (85 à l\'appel, 100 pendant le tour, 12 à l\'extension, 28 à l\'impact, 115 après : aucune mesure du genou sur le 540) ; jambe de réception (aucune source ne la nomme : ici la jambe d\'appel, demande à ton prof) ; hauteur 44 cm calculée depuis le vol mesuré (h = g·t²/8).',
});

/* ======================= 4. Cheat 720 ======================= */
// [WP540] : le « cheat 720 » (ou « 540 wheel ») a le même décollage qu'un 540, puis ajoute 180° pour frapper en crochet avec la
// jambe qui n'a pas sauté. Le « cheat » : départ dos à la cible, un pas tournant au sol (180°) qui compte dans le nom (est.).
// Puis le décollage du 540 (genou d'élan haut et plié, appel sur le pied avant), un tour en l'air, et le crochet de la jambe
// d'élan à −600 (720 depuis le départ). Réception sur la jambe d'appel (est., comme le 540 momdolyo), garde inversée.
// Vol 0,60 s -> +0,44 m (est., même ordre que le 540 des démonstrateurs [KA13]).
const F_720 = mk({
  id: 'f_720', name: 'Cheat 720', fr: 'départ dos à la cible, pas tournant, puis crochet sauté de la jambe d\'élan', dur: 2.85, strike: 'talon', side: 'frappe',
  club: 'Étape 6 : au club seulement.',
  rot: { deg: 720, from: 0, to: 'impact', what: 'du départ dos à la cible à la frappe (le pas tournant au sol compte)' },
  keys: [
    // départ dos à la cible : la garde tournée d'un demi-tour (lacet +120), pied gauche vers l'arrière
    { ts: 0, e: 'l', ...G({ pel: [120, 4, 0], hd: [-2, 0, 40], fL: [-0.04, -0.30, 150, 4], fR: [0.08, 0.32, 110, 12] }) },
    // le poids passe sur la jambe droite, le pied gauche encore posé
    { ts: 0.16, e: 'l', ...G({ pel: [92, 5, 0], sp: [4, 0, -14], hd: [-2, 0, 0], w: 0.12, fL: [-0.04, -0.30, 122, 32], fR: [0.08, 0.32, 82, 14], kneeR: 28, kneeL: 26, shL: [50, 14, 30], elL: 110, shR: [30, 32, 12], elR: 96 }) },
    // le « cheat » : le pied gauche recule vers la cible en tournant (lacet qui diminue), la tête cherche la cible
    { ts: 0.38, e: 'l', pel: [30, 6, 0], sp: [4, 0, -20], hd: [-2, 0, -40], w: 0.2, fR: [0.08, 0.32, 34, 16], kneeR: 28,
      hipL: [30, 6, 0], kneeL: 50, ankL: -10, ...TIGHT },
    { ts: 0.62, e: 'l', ...G({ pel: [-76, 8, 0], sp: [6, 0, -18], hd: [-2, 0, -20], w: 0.6, fL: [0.10, 0.70, -96, 16, 'new'], fR: [0.08, 0.32, -76, 24], kneeL: 28, kneeR: 26, ...TIGHT }) },
    // le poids passe sur le pied avant, l'autre encore posé
    { ts: 0.76, e: 'l', pel: [-132, 4, 0], sp: [4, 0, -24], hd: [-1, 0, -64], w: 0.86, fL: [0.10, 0.70, -146, 14], fR: [0.08, 0.32, -124, 34], kneeL: 40, kneeR: 34, ...TIGHT },
    // le décollage du 540 : pivot sur le pied avant, genou d'élan haut et plié [NS], flexion d'impulsion profonde [LEE20]
    { ts: 0.95, e: 'l', pel: [-192, 10, 0], sp: [6, 0, -24], hd: [-1, 0, -75], w: 1, fL: [0.10, 0.70, -196, 14], kneeL: 50,
      hipR: [96, 2, 8], kneeR: 100, ankR: -20, ...TIGHT },
    // appel : 180° depuis la garde du milieu, 360° depuis le départ
    { ts: 1.12, e: 'l', ek: 'i', pel: [-250, 2, 0], sp: [2, 0, -14], hd: [-1, 0, -64], w: 1, fL: [0.10, 0.70, -254, 34], kneeL: 7, ankL: -30,
      hipR: [106, 6, 8], kneeR: 94, ankR: -20, ...TIGHT },
    // Action de la jambe qui frappe (corrections du 23/12/2026 ; avant : genou 40 à l'ouverture puis 6 à l'impact, jambe presque
    // tendue qui balaie) : même logique que le 540 momdolyo (sources-coree.md, « Action de la jambe du Momdolyo et du 540
    // momdolyo ») : genou d'élan plié pendant le tour (100), ouverture vers le côté de la cible (65), extension à côté de la
    // cible (12), fouet : genou déjà plié à l'impact (28) [KKI11, W89], talon vers la fesse (115) [KURZ-hook].
    // en l'air : la jambe d'appel se groupe ; la jambe d'élan reste pliée et serrée (tour le plus rapide [KANG13])
    { ts: 1.28, e: 'l', air: true, pel: [-382, 6, 4], sp: [2, 2, -14], hd: [-1, 0, -50], hipL: [82, 8, 0], kneeL: 112, ankL: -30,
      hipR: [68, 42, 0], kneeR: 100, ankR: -20, ...TIGHT },
    // ouverture : le genou s'ouvre vers le côté de la cible (65)
    { ts: 1.42, e: 'l', air: true, pel: [-498, 12, 12], sp: [2, 6, -24], hd: [2, -8, -72], hipL: [78, 8, 0], kneeL: 108, ankL: -30,
      hipR: [26, 50, 0], kneeR: 65, ankR: 0, ...TIGHT },
    // extension : la jambe se tend sur le côté, le pied passe à côté de la cible [NBT]
    { ts: 1.49, e: 'l', air: true, pel: [-556, 20, 16], sp: [1, 9, -30], hd: [4, -14, -75], hipL: [70, 8, 0], kneeL: 100, ankL: -30,
      hipR: [-14, 52, 0], kneeR: 12, ankR: 4, shL: [56, 16, 35], elL: 118, shR: [16, 24, 12], elR: 98 },
    // crochet de la jambe d'élan à −600 : 720° depuis le départ ; le fouet, le genou se plie déjà (28)
    { ts: 1.55, e: 'l', air: true, pel: [-600, 24, 18], sp: [0, 10, -32], hd: [6, -16, -75], hipL: [66, 8, 0], kneeL: 96, ankL: -30,
      hipR: [-35, 58, 0], kneeR: 28, ankR: 4, shL: [60, 18, 35], elL: 116, shR: [6, 28, 4], elR: 76 },
    // le talon file vers la fesse (115) ; la jambe d'appel descend pour la réception
    { ts: 1.635, e: 'l', ek: 'o', air: true, pel: [-640, 10, 8], sp: [2, 6, -6], hd: [8, -8, -50], hipL: [36, 6, 0], kneeL: 40, ankL: -24,
      hipR: [-4, 30, 0], kneeR: 115, ankR: 6, ...TIGHT },
    // réception (vol 1,12 -> 1,72 = 0,60 s)
    { ts: 1.72, e: 'l', pel: [-652, 6, 0], sp: [4, 0, -4], hd: [-2, 0, -60], w: 1, fL: [0.10, 1.10, -654, 40, 'new'], kneeL: 20,
      hipR: [10, 26, 0], kneeR: 90, ankR: 0, ...TIGHT },
    { ts: 1.94, e: 'o', pel: [-656, 14, 0], sp: [8, 0, -4], hd: [-2, 0, -64], w: 1, fL: [0.10, 1.10, -652, 0], kneeL: 50,
      hipR: [20, 20, 0], kneeR: 84, ankR: 0, ...TIGHT },
    { ts: 2.38, e: 'io', ...guardAt('M', -2, [0.10, 1.10], { w: 0.65, kneeL: 30, kneeR: 22 }), fR: [0.10 - 0.12, 1.10 + 0.62, -690, 8, 'new'], fL: [0.10, 1.10, -650, 8] },
    { ts: 2.85, e: 'io', ...guardAt('M', -2, [0.10, 1.10]) },
  ],
  phases: [
    { from: 0, to: 3, name: 'Le pas tournant (cheat)', cue: 'Dos à la cible, recule le pied avant vers la cible en tournant : la tête cherche la cible par-dessus l\'épaule.', focus: ['tete', 'appui'] },
    { from: 3, to: 5, name: 'Genou d\'élan, flexion', cue: 'Pivote sur la plante, genou de la jambe arrière haut et serré, descends sur la jambe d\'appui.', focus: ['genou', 'appui'] },
    { from: 5, to: 6, name: 'L\'appel', cue: 'Pousse vers le haut en continuant de tourner : c\'est le même départ que le 540.', focus: ['appui'] },
    { from: 6, to: 8, name: 'Le tour en l\'air', cue: 'Bras serrés, les deux genoux pliés près du corps : tu tournes plus vite. La tête arrive la première.', focus: ['tete', 'genou'] },
    { from: 8, to: 9, name: 'Ouverture et extension', cue: 'Le genou de la jambe d\'élan s\'ouvre vers le côté de la cible, puis la jambe se tend : le pied passe un peu à côté de la cible.', focus: ['genou', 'hanche'] },
    { from: 9, to: 10, name: 'Le fouet', cue: 'Le talon traverse la cible et le genou se plie déjà : tu accroches la cible avec le talon. Tronc penché loin de la cible.', focus: ['pied', 'genou'] },
    { from: 10, to: 11, name: 'Le talon vers la fesse', cue: 'Continue de plier : le talon file vers la fesse ; la jambe d\'appel descend sous toi.', focus: ['genou'] },
    { from: 11, to: 13, name: 'Réception sur la jambe d\'appel', cue: 'Plante puis talon, genou bien fléchi.', focus: ['appui'] },
    { from: 13, to: 15, name: 'Retour en garde', cue: 'L\'autre pied se pose devant : garde inversée.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 6, 8, 10, 12], impact: 10, trace: [8, 11], air: [6, 12], land: 12, focusSide: { appui: [1, -1] },
  src: 'Wikipédia « 540 kick » (cheat 720 ou « 540 wheel » : même départ que le 540, 180° de plus pour un crochet de la jambe qui n\'a pas sauté) ; Welch et Inauen (prérequis : un 540 stable) ; crochet : Momdolyo tchagui (fiche cinématique §3) ; action de la jambe : namu.wiki « 회축 », Kim, Kim et Im 2011, Wohlin 1989, Kurz (armé genou plié, extension, fouet du genou à l\'impact, talon vers la fesse, comme le 540 momdolyo) ; Kang 2013 (ordre de grandeur du vol).',
  est: 'Estimé : façon de compter le 720 (le pas tournant au sol compte pour 180°), angles (dont le genou de la jambe qui frappe : 100 pendant le tour, 12 à l\'extension, 28 à l\'impact, 115 après, repris du 540 momdolyo), vol 0,60 s et montée de 44 cm (h = g·t²/8), jambe de réception. Aucune étude du cheat 720 : demande à ton prof.',
});

/* ======================= 5. Butterfly twist ======================= */
// [FIG-B457] : demi-tour du haut du corps au sol (tête au niveau des hanches ou plus bas) avant l'appel ; jambe libre lancée
// tendue en diagonale vers l'arrière ; en l'air, jambes ouvertes et vrille complète (360°) à l'horizontale ; le corps ne
// dépasse pas 45° au-dessus ou au-dessous de l'horizontale ; réception sur un pied. [FLASH] : appel sur la jambe gauche quand
// la droite est lancée, jambe lancée tendue au-dessus de l'horizontale, bras ouverts, puis mains réunies pour lancer la vrille,
// axe à environ 45°, réception sur la jambe gauche. Ici sans course d'élan (un pas de préparation) : la course est à apprendre
// au club. Tour vers la gauche (lacet qui augmente) quand la jambe droite est lancée (le haut du corps balaie de la droite
// vers la gauche [FLASH]). Vol 0,54 s -> +0,36 m (est.).
const BT_ARMS_OPEN = { shL: [90, 70, 0], elL: 20, shR: [90, 70, 0], elR: 20 };
const F_BT = mk({
  id: 'f_btwist', name: 'Butterfly twist', fr: 'vrille à l\'horizontale', dur: 2.8, strike: null, side: 'bt',
  club: 'Étape 6 : au club seulement. Sur tapis épais ou fosse, avec quelqu\'un qui pare.',
  rot: { deg: 360, from: 'takeoff', to: 'land', what: 'vrille autour de l\'axe du corps, du décollage à la réception', spin: true },
  keys: [
    // départ : pieds écartés, tourné vers la droite, poids sur le pied droit, bras vers la droite (préparation [FLASH])
    { ts: 0, e: 'l', pel: [-80, 6, 0], sp: [6, 0, -16], hd: [-2, 0, -10], w: 0.3, fL: [0.0, 0.30, -80, 0], fR: [0.0, -0.30, -110, 0],
      kneeL: 18, kneeR: 30, shL: [70, 20, 20], elL: 40, shR: [40, 40, 10], elR: 30 },
    // fente à droite, haut du corps qui descend et tourne vers la droite
    { ts: 0.4, e: 'io', pel: [-110, 26, 0], sp: [24, 0, -20], hd: [10, 0, -10], w: 0.15, fL: [0.0, 0.30, -84, 6], fR: [0.0, -0.30, -112, 0],
      kneeL: 10, kneeR: 50, shL: [100, 30, 10], elL: 30, shR: [60, 60, 0], elR: 30 },
    // le poids passe sur la jambe d'appel fléchie pendant que l'autre pied est encore posé (≈ 86 %, est.)
    { ts: 0.68, e: 'l', pel: [-46, 40, 0], sp: [28, 0, -6], hd: [-6, 0, 0], w: 0.88, fL: [0.0, 0.30, -62, 8], fR: [0.0, -0.30, -92, 34],
      kneeL: 46, kneeR: 30, shL: [72, 52, 6], elL: 26, shR: [100, 60, 0], elR: 26 },
    // le haut du corps balaie vers la gauche, très bas (tête vers le niveau des hanches [FIG-B457]) ; la jambe droite part vers l'arrière
    { ts: 0.92, e: 'l', pel: [8, 60, 0], sp: [26, 0, 8], hd: [-14, 0, 0], w: 1, fL: [0.0, 0.30, -34, 8], kneeL: 50,
      hipR: [-8, 22, 0], kneeR: 26, ankR: -30, shL: [48, 68, 0], elL: 24, shR: [124, 62, 0], elR: 24 },
    // appel : jambe gauche qui pousse (genou 8, sur la plante) ; jambe droite lancée tendue au-dessus de l'horizontale ; bras ouverts
    { ts: 1.14, e: 'l', ek: 'i', pel: [62, 70, 0], sp: [8, 0, 6], hd: [-20, 0, 0], w: 1, fL: [0.0, 0.30, 12, 34], kneeL: 8, ankL: -30,
      hipR: [-24, 30, 0], kneeR: 8, ankR: -40, ...BT_ARMS_OPEN },
    // en l'air : corps à l'horizontale ; la jambe d'appel quitte le sol fléchie et remonte peu à peu (étalé sur 0,27 s ; avant :
    // 0,14 s, pied à 37 m/s) ; jambes ouvertes [FIG-B457], tendues sans verrouiller le genou ; les mains se réunissent pour
    // lancer la vrille [FLASH]
    { ts: 1.28, e: 'l', air: true, pel: [100, 84, 0, 50], sp: [4, 0, 0], hd: [-16, 0, 0], hipL: [66, 14, 0], kneeL: 52, ankL: -36,
      hipR: [-16, 34, 0], kneeR: 8, ankR: -40, shL: [72, 34, 16], elL: 68, shR: [72, 34, 16], elR: 68 },
    { ts: 1.41, e: 'l', air: true, pel: [125, 88, 0, 180], sp: [2, 0, 0], hd: [-10, 0, 0], hipL: [14, 24, 0], kneeL: 20, ankL: -40,
      hipR: [-8, 22, 0], kneeR: 8, ankR: -40, shL: [50, 6, 40], elL: 118, shR: [50, 6, 40], elR: 118 },
    { ts: 1.56, e: 'l', air: true, pel: [150, 64, 0, 310], sp: [6, 0, 0], hd: [0, 0, 0], hipL: [26, 12, 0], kneeL: 24, ankL: -30,
      hipR: [-10, 24, 0], kneeR: 8, ankR: -40, shL: [66, 36, 16], elL: 80, shR: [66, 36, 16], elR: 80 },
    // réception sur la jambe gauche (vol 1,14 -> 1,68 = 0,54 s), vrille terminée (360), le corps se redresse
    { ts: 1.68, e: 'l', pel: [165, 26, 0, 360], sp: [10, 0, 0], hd: [-1, 0, 0], w: 1, fL: [0.10, 0.75, 170, 40, 'new'], kneeL: 20,
      hipR: [-12, 24, 0], kneeR: 10, ankR: -30, shL: [74, 44, 10], elL: 66, shR: [74, 44, 10], elR: 66 },
    { ts: 1.9, e: 'o', pel: [168, 30, 0, 360], sp: [14, 0, 0], hd: [-1, 0, 0], w: 1, fL: [0.10, 0.75, 172, 0], kneeL: 50,
      hipR: [-6, 20, 0], kneeR: 20, ankR: -20, shL: [70, 40, 10], elL: 60, shR: [70, 40, 10], elR: 60 },
    // la jambe droite se pose, on se relève
    { ts: 2.35, e: 'io', pel: [178, 8, 0, 360], sp: [6, 0, 0], hd: [-1, 0, 0], w: 0.5, fL: [0.10, 0.75, 172, 0], fR: [0.42, 0.78, 182, 0, 'new'],
      kneeL: 26, kneeR: 26, shL: [50, 16, 25], elL: 112, shR: [50, 16, 25], elR: 112 },
    { ts: 2.8, e: 'l', pel: [180, 4, 0, 360], sp: [4, 0, 0], hd: [-1, 0, 0], w: 0.5, fL: [0.10, 0.75, 172, 0], fR: [0.42, 0.78, 182, 0],
      kneeL: 14, kneeR: 14, shL: [50, 16, 25], elL: 112, shR: [50, 16, 25], elR: 112 },
  ],
  phases: [
    { from: 0, to: 1, name: 'Préparation', cue: 'Pieds écartés, poids sur la jambe qui va être lancée, bras et regard du même côté.', focus: ['appui'] },
    { from: 1, to: 3, name: 'Le haut du corps balaie', cue: 'Le haut du corps descend très bas et balaie de l\'autre côté : un demi-tour au sol, le poids passe sur la jambe d\'appel.', focus: ['appui', 'tete'] },
    { from: 3, to: 4, name: 'L\'appel', cue: 'La jambe lancée monte tendue derrière toi, au-dessus de l\'horizontale ; la jambe d\'appel pousse ; bras ouverts.', focus: ['appui'] },
    { from: 4, to: 7, name: 'La vrille à l\'horizontale', cue: 'Corps à l\'horizontale, jambes ouvertes et tendues ; les mains se réunissent pour lancer la vrille, un tour complet.', focus: ['tete'] },
    { from: 7, to: 9, name: 'Réception', cue: 'Les bras s\'ouvrent pour freiner ; tu retombes sur la jambe d\'appel, plante puis talon, genou fléchi.', focus: ['appui'] },
    { from: 9, to: 11, name: 'Relève-toi', cue: 'Pose l\'autre pied et redresse-toi.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 6, 8], air: [4, 8], land: 8, focusSide: { appui: [1, -1] }, kneeLabel: 'Genou',
  src: 'FIG aérobic, élément B457 « Butterfly 1/1 twist » (demi-tour du haut du corps au sol, jambes ouvertes, vrille complète à l\'horizontale, moins de 45° de l\'horizontale, réception sur un pied) ; Flash Mavi, « Wushu butterfly twist » (appel et réception sur la jambe opposée à la jambe lancée, mains réunies pour lancer la vrille, fosse de sable ou tapis épais).',
  est: 'Estimé : angles ; vol 0,54 s et montée de 36 cm (h = g·t²/8) ; pas de course d\'élan (seulement le balayé au sol) ; tête moins basse que chez les spécialistes.',
});


/* ======================= éducatif maison : 360 tolyo tchagui « marché », sans saut (e4_marche, étape 4) ======================= */
// Seule exception aux séances maison (déjà prévue au parcours) : « pas, tour, genou, changement, tolyo tchagui lent : tout au
// sol » (JP3, MartialTalk). Même garde et même sens que le 360 ci-dessus ; le genou d'élan, au lieu d'appeler un saut, se
// pose (le « pas »), puis la jambe avant fait un Tolyo tchagui lent depuis ce nouvel appui (clés du Tolyo tchagui de
// kicks.js, tournées d'un tour). Aucun décollage : un pied au moins reste toujours au sol.
const WALK = [0.10, 0.52];                                       // pied d'élan posé (« le pas »)
const tolAt = (i, o = {}) => { const { t, e, ek, fL, ...k } = TOLYO[i]; return { ...k, pel: [k.pel[0] + 360, k.pel[1], k.pel[2]], fL: [WALK[0], WALK[1], fL[2] + 360, fL[3]], ...o }; };
const D_MARCHE = mk({
  id: 'd_360_marche', name: '360 tolyo tchagui « marché »', ko: '돌개차기', fr: 'éducatif, tout au sol, sans saut', dur: 3.9, strike: 'coudepied', side: 'frappe',
  keys: [
    { ts: 0, e: 'l', ...Gm() },
    { ts: 0.28, e: 'l', ...Gm({ pel: [84, 5, 0], sp: [4, 0, 14], hd: [-2, 0, 40], w: 0.4, fR: [-0.04, 0.30, 74, 12], fL: [0.08, -0.32, 84, 22],
      kneeR: 25, kneeL: 22, shL: [34, 34, 10], elL: 96, shR: [44, 14, 26], elR: 112 }) },
    // le poids passe devant, le pied arrière est encore posé
    { ts: 0.52, e: 'l', ...Gm({ pel: [118, 2, 0], sp: [3, 0, 22], hd: [-1, 0, 66], w: 0.16, fR: [-0.04, 0.30, 114, 13], fL: [0.08, -0.32, 112, 36],
      kneeR: 26, kneeL: 24, ...TIGHT }) },
    { ts: 0.95, e: 'io', pel: [186, 6, 0], sp: [4, 0, 24], hd: [-1, 0, 74], w: 0, fR: [-0.04, 0.30, 178, 14], kneeR: 22,
      hipL: [100, -2, 8], kneeL: 102, ankL: -20, ...TIGHT },
    // le pas : le pied d'élan se pose à côté du pied avant, déjà tourné ; on continue de tourner sur les plantes
    { ts: 1.42, e: 'l', pel: [262, 6, 0], sp: [4, 0, 16], hd: [-1, 0, 60], w: 0.6, fR: [-0.04, 0.30, 236, 26], fL: [WALK[0], WALK[1], 278, 10, 'new'],
      kneeR: 24, kneeL: 24, ...TIGHT },
    { ts: 1.68, e: 'l', ...tolAt(2, { fR: [-0.04, 0.30, 292, 36], pel: [306, 3, 0], sp: [4, 0, 14], hd: [-2, 0, 36], w: 1, kneeL: 24, kneeR: 28, fL: [WALK[0], WALK[1], 330, 14], ...TIGHT }) },
    // changement : le poids passe sur le pied posé, la jambe avant quitte le sol (Tolyo tchagui, clé 1)
    tolAt(3, { ts: 1.95, e: 'l' }),
    tolAt(4, { ts: 2.35, e: 'io' }),                                // armé et pivot ensemble
    tolAt(5, { ts: 2.75, e: 'l' }),                                 // frappe lente
    tolAt(6, { ts: 3.1, e: 'o' }),                                  // ré-armé
    { ts: 3.52, e: 'io', ...guardAt('M', 1, WALK, { w: 0.6, kneeL: 24, kneeR: 22 }), fR: [WALK[0] - 0.12, WALK[1] + 0.62, 390, 8, 'new'] },
    { ts: 3.9, e: 'l', ...guardAt('M', 1, WALK) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'La tête tourne vers ton épaule arrière ; le pied avant pivote sur la plante.', focus: ['tete', 'appui'] },
    { from: 1, to: 3, name: 'Dos à la cible, genou d\'élan', cue: 'Le genou de la jambe arrière monte haut et serré ; le tronc fait tourner.', focus: ['genou', 'appui'], knee: 1 },
    { from: 3, to: 4, name: 'Le pas', cue: 'Pose le pied d\'élan à côté de ton pied avant, sans sauter, et continue de tourner.', focus: ['appui'] },
    { from: 4, to: 7, name: 'Changement, puis armé', cue: 'Le poids passe sur le pied posé ; l\'autre jambe arme, genou vers la cible, et le pied d\'appui tourne.', focus: ['genou', 'appui'] },
    { from: 7, to: 8, name: 'Tolyo tchagui lent', cue: 'Tends lentement : la hanche passe, talon d\'appui vers la cible. Sens la torsion du tronc.', focus: ['pied', 'hanche', 'appui'] },
    { from: 8, to: 11, name: 'Retour en garde', cue: 'Ré-arme, puis pose le pied devant : même garde qu\'au départ.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 8], impact: 8, trace: [7, 9], focusSide: { appui: [1, -1] },
});

// 540 « marché », sans saut (28/12/2026, demande de Jonas) : le 360 marché, puis ce qui fait le 540 : la rotation continue après
// la frappe et c'est la jambe qui a frappé qui se pose. Progression proposée par l'agent coach (avis, pas une étude) ; est.
const POSE = [0.32, 0.50];
const D_540M = mk({
  id: 'd_540_marche', name: '540 « marché »', ko: '540도 돌개차기', fr: 'éducatif, tout au sol, sans saut', dur: 6.0, strike: 'coudepied', side: 'frappe',
  keys: [
    ...D_MARCHE.keys.slice(0, 10).map(({ t, ...k }) => ({ ...k, ts: +(t * 3.9).toFixed(4) })),
    // la rotation continue sur la plante de l'appui, jambe qui a frappé repliée, bras serrés
    { ts: 3.6, e: 'l', pel: [492, 5, 4], sp: [3, 0, 8], hd: [-2, 0, -14], w: 1, fL: [WALK[0], WALK[1], 486, 24], kneeL: 24, hipR: [58, 12, 10], kneeR: 98, ankR: -20, ...TIGHT },
    // la jambe qui a frappé se pose (la réception du 540)
    { ts: 4.05, e: 'l', pel: [566, 6, 0], sp: [4, 0, 8], hd: [-2, 0, 0], w: 0.6, fL: [WALK[0], WALK[1], 548, 26], fR: [POSE[0], POSE[1], 588, 14, 'new'], kneeL: 26, kneeR: 26, ...TIGHT },
    { ts: 4.3, e: 'l', pel: [588, 8, 0], sp: [5, 0, 9], hd: [-3, 0, 16], w: 0.07, fL: [WALK[0], WALK[1], 566, 42], fR: [POSE[0], POSE[1], 604, 4], kneeL: 34, kneeR: 34, ...TIGHT },
    { ts: 4.62, e: 'io', pel: [602, 10, 0], sp: [6, 0, 10], hd: [-4, 0, 30], w: 0, fR: [POSE[0], POSE[1], 612, 0], kneeR: 38, hipL: [84, 2, 6], kneeL: 102, ankL: -20, ...TIGHT },
    { ts: 5.2, e: 'l', pel: [604, 9, 0], sp: [6, 0, 10], hd: [-4, 0, 36], w: 0, fR: [POSE[0], POSE[1], 612, 0], kneeR: 34, hipL: [82, 2, 6], kneeL: 102, ankL: -20, ...TIGHT },
    { ts: 5.65, e: 'io', ...guardAt('N', 2, POSE, { w: 0.45, kneeL: 22, kneeR: 26 }), fL: [POSE[0] + 0.12, POSE[1] + 0.62, 690, 6, 'new'] },
    { ts: 6.0, e: 'l', ...guardAt('N', 2, POSE) },
  ],
  phases: [
    ...D_MARCHE.phases.slice(0, 5),
    { from: 8, to: 10, name: 'Ré-arme et continue de tourner', cue: 'Talon vers la fesse, bras serrés : tu ne t\'arrêtes pas, le pied d\'appui tourne encore sur la plante.', focus: ['genou', 'appui'] },
    { from: 10, to: 14, name: 'Pose la jambe qui a frappé', cue: 'C\'est elle qui te reçoit dans le 540. Genou fléchi dans l\'axe du pied, l\'autre genou monte : tiens 1 s.', focus: ['appui', 'genou'] },
    { from: 14, to: 16, name: 'Retour en garde', cue: 'Pose l\'autre pied devant, garde haute.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 8, 13], impact: 8, trace: [7, 9], focusSide: { appui: [1, -1] },
});

export const FIGURES = { d_540_marche: D_540M, f_360tolyo: F_360, f_540: F_540, f_540momdolyo: F_540M, f_720: F_720, f_btwist: F_BT, d_360_marche: D_MARCHE };
export const FIGURE_ORDER = ['f_360tolyo', 'f_540', 'f_540momdolyo', 'f_720', 'f_btwist', 'd_360_marche', 'd_540_marche'];
// partagé avec jumps.js (coups sautés sans rotation)
export { G, Gm, guardAt, mk, TOL_IMP, TOL_RE, TIGHT };
export const F360_START = F_360.keys.slice(0, 5).map(({ t, ...k }) => ({ ...k, ts: +(t * F_360.dur).toFixed(4) }));
