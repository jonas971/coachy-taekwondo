// Coups sautés sans rotation (étape 3 du parcours, lot « Coups sautés », 25/12/2026) : Tuyo ap, Tuyo tolyo et Tuyo yop tchagui.
// Même format que kicks.js, temps en SECONDES (ts). La jambe DROITE frappe dans les données.
//   - Tuyo ap et Tuyo tolyo : garde pied DROIT devant ; le genou GAUCHE (arrière) monte pour l'élan, appel sur le pied droit,
//     changement de jambe en l'air (ciseau), frappe du DROIT, réception sur le GAUCHE [TPS-jap ; Berlow ; fiche §8].
//   - Tuyo yop : garde pied GAUCHE devant ; appel à gauche, le genou DROIT monte, le pied gauche se replie sous le corps, frappe
//     du DROIT, réception à GAUCHE [FLASH-yop].
// Base : dev/critiques/anatomie.md §2.9 et cinematique-coups.md §8. Le §8 donne un bassin qui recule jusqu'à −190 pour le Tuyo tolyo :
// incompatible avec le Tolyo du §4 (bassin à ±78 à l'impact) ; ici le bassin s'ouvre vers la cible avec le genou d'élan, puis passe à +78.
// Hauteur : montée du centre de masse = g·t²/8 (calculée par le moteur). Vol 0,42 à 0,45 s -> 22 à 25 cm : sauts BAS.
// Réception : pied tourné vers l'extérieur, plante puis talon, genou 16-21 puis 35-50 [RYU20, PARK24] ; l'autre pied se pose
// aussitôt : garde sur deux pieds (consigne de l'étape 3).
import { G, Gm, guardAt, mk, TOL_IMP, TOL_RE, TIGHT, ARMS_BACK } from './figures.js';

const HOME = 'Bas et sur place, sur un sol qui amortit, après un premier essai au club.';
// garde pied droit devant : flexion d'impulsion, les deux pieds posés, le poids passe sur le pied avant (droit)
const M0 = (o = {}) => Gm({ fR: [-0.04, 0.30, 30, 4], fL: [0.08, -0.32, 70, 12], ...o });
const loadM = (t1, t2) => [
  { ts: 0, e: 'l', ...Gm() },
  { ts: t1, e: 'l', ...M0({ pel: [54, 10, 0], sp: [8, 0, 6], hd: [-8, 0, -58], w: 0.42, kneeR: 36, kneeL: 34, fL: [0.08, -0.32, 66, 18],
    shL: [6, 18, 14], elL: 70, shR: [4, 18, 14], elR: 74 }) },
  { ts: t2, e: 'l', ...M0({ pel: [36, 9, 0], sp: [8, 0, -8], hd: [-8, 0, -26], w: 0.055, kneeR: 44, kneeL: 36, fR: [-0.04, 0.30, 18, 7], fL: [0.08, -0.32, 52, 46],
    shL: [-22, 16, 8], elL: 50, shR: [-20, 16, 8], elR: 54 }) },
];
const UP = { shL: [96, 14, 24], elL: 96, shR: [84, 14, 24], elR: 104 };   // bras lancés vers le haut, coudes pliés
const LX = 0.06, LZ = 0.52;   // réception : ~20 cm devant l'appel

/* ======================= Tuyo ap tchagui (뛰어 앞차기) ======================= */
const AP = mk({
  id: 'j_ap', name: 'Tuyo ap tchagui', ko: '뛰어 앞차기', fr: 'coup de pied sauté de face', dur: 1.88, strike: 'plante', side: 'frappe', home: HOME,
  keys: [
    ...loadM(0.18, 0.36),
    // genou d'élan : la jambe arrière monte devant, l'appui commence à pousser
    { ts: 0.57, e: 'l', pel: [16, 5, 0], sp: [6, 0, -4], hd: [-6, 0, -10], w: 0, fR: [-0.04, 0.30, 14, 14], kneeR: 34, hipL: [70, 2, 0], kneeL: 96, ankL: -14,
      shL: [40, 14, 18], elL: 90, shR: [30, 14, 18], elR: 96 },
    // appel : cheville, genou et hanche tendus, genou d'élan haut
    { ts: 0.68, e: 'l', pel: [8, 2, 0], sp: [3, 0, 0], hd: [-3, 0, -6], w: 0, fR: [-0.04, 0.30, 12, 34], kneeR: 8, ankR: -30, hipL: [98, 2, 0], kneeL: 100, ankL: -18, ...UP },
    // ciseau : le genou d'élan redescend, la jambe d'appel arme
    { ts: 0.85, e: 'l', air: true, pel: [6, -2, 0], sp: [8, 0, 4], hd: [-4, 0, -6], hipR: [92, 2, 0], kneeR: 108, ankR: -45, toeR: 45, hipL: [56, 4, 0], kneeL: 74, ankL: -18, ...TIGHT },
    // impact juste après le sommet
    { ts: 0.965, e: 'l', air: true, pel: [4, -12, 0], sp: [10, 0, 8], hd: [2, 0, -6], hipR: [84, 2, 0], kneeR: 10, ankR: -50, toeR: 50, hipL: [30, 4, 0], kneeL: 50, ankL: -22,
      shL: [48, 14, 30], elL: 116, shR: [12, 16, 10], elR: 84 },
    // réception à gauche, plante puis talon ; la jambe qui a frappé est déjà repliée
    { ts: 1.1, e: 'l', ek: 'o', pel: [14, 3, 0], sp: [6, 0, 0], hd: [-4, 0, -12], w: 1, fL: [LX, LZ, 40, 40, 'new'], kneeL: 19, hipR: [72, 4, 0], kneeR: 98, ankR: -20, ...TIGHT },
    { ts: 1.26, e: 'o', pel: [24, 10, 0], sp: [8, 0, 0], hd: [-8, 0, -22], w: 1, fL: [LX, LZ, 46, 0], kneeL: 44, hipR: [56, 6, 0], kneeR: 78, ankR: -12, ...TIGHT },
    { ts: 1.54, e: 'io', ...guardAt('M', 0, [LX, LZ], { w: 0.55, kneeL: 30, kneeR: 27 }), fR: [LX - 0.12, LZ + 0.62, 30, 6, 'new'] },
    { ts: 1.88, e: 'io', ...guardAt('M', 0, [LX, LZ]) },
  ],
  phases: [
    { from: 0, to: 2, name: 'La flexion', cue: 'Descends sur tes jambes, bras vers l\'arrière : le poids passe sur le pied avant.', focus: ['genou', 'appui'] },
    { from: 2, to: 4, name: 'Le genou d\'élan et l\'appel', cue: 'Monte vite le genou arrière et les bras, puis pousse le sol avec le pied avant jusqu\'à la pointe.', focus: ['genou', 'appui'], knee: 1 },
    { from: 4, to: 5, name: 'Le changement de jambe', cue: 'En l\'air, le genou d\'élan redescend et l\'autre monte : talon vers la fesse, orteils relevés.', focus: ['genou'] },
    { from: 5, to: 6, name: 'La frappe', cue: 'Tends la jambe au sommet du saut et frappe avec la plante, le buste reste droit.', focus: ['pied', 'hanche'] },
    { from: 6, to: 8, name: 'La réception', cue: 'Replie tout de suite, retombe sur la jambe d\'élan : plante puis talon, le genou plie, sans bruit.', focus: ['appui', 'genou'], knee: 1 },
    { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose l\'autre pied aussitôt : tu es en garde, stable sur deux pieds.', focus: ['appui'] },
  ],
  ghosts: [0, 2, 4, 6, 8], impact: 6, trace: [5, 7], air: [4, 7], land: 7, focusSide: { appui: [1, -1] },
  src: 'Taekwondo Preschool (genou arrière qui monte, ciseau, frappe de la jambe avant) ; Lee, Lee et Cheong 2005 (armé et frappe de l\'Ap tchagui) ; Ryu 2020 et Park 2024 (réception plante puis talon, genou qui plie).',
  est: 'Estimé : angles et durées en l\'air ; vol 0,42 s, soit 22 cm de montée. Certains maîtres font retomber sur les deux pieds en même temps : demande à ton prof.',
});

/* ======================= Tuyo tolyo tchagui (뛰어 돌려차기) ======================= */
const TOLYO_J = mk({
  id: 'j_tolyo', name: 'Tuyo tolyo tchagui', ko: '뛰어 돌려차기', fr: 'coup de pied sauté circulaire', dur: 2.02, strike: 'coudepied', side: 'frappe', home: HOME,
  keys: [
    ...loadM(0.18, 0.36),
    { ts: 0.57, e: 'l', pel: [24, 5, 0], sp: [6, 0, -4], hd: [-6, 0, -18], w: 0, fR: [-0.04, 0.30, 26, 14], kneeR: 34, hipL: [70, 2, 0], kneeL: 96, ankL: -14,
      shL: [40, 14, 18], elL: 90, shR: [30, 14, 18], elR: 96 },
    { ts: 0.68, e: 'l', pel: [24, 2, 0], sp: [3, 0, -4], hd: [-3, 0, -18], w: 0, fR: [-0.04, 0.30, 32, 34], kneeR: 8, ankR: -30, hipL: [98, 2, 0], kneeL: 100, ankL: -18, ...UP },
    // changement de jambe : armé hanche 80, genou 100 (fiche §8), le bassin commence à passer
    { ts: 0.9, e: 'l', air: true, pel: [44, 0, 14], sp: [3, 0, 4], hd: [0, 0, -42], hipR: [80, 30, 20], kneeR: 102, ankR: -42, toeR: -10, hipL: [50, 4, 2], kneeL: 72, ankL: -20, ...TIGHT },
    // impact : Tolyo tchagui (bassin 78) juste après le sommet
    { ts: 1.0, e: 'l', ek: 'i', air: true, ...TOL_IMP, pel: [78, -4, 24], hipL: [26, 6, 0], kneeL: 52, ankL: -20 },
    { ts: 1.12, e: 'l', ek: 'o', ...TOL_RE, pel: [66, 4, 14], sp: [4, -2, -2], hd: [0, 0, -58], w: 1, fL: [LX, LZ, 78, 40, 'new'], kneeL: 19 },
    { ts: 1.29, e: 'o', ...TOL_RE, pel: [64, 10, 9], sp: [6, -2, 0], hd: [-4, 0, -56], w: 1, fL: [LX, LZ, 76, 0], kneeL: 45 },
    { ts: 1.68, e: 'io', ...guardAt('M', 0, [LX, LZ], { w: 0.55, kneeL: 30, kneeR: 27 }), fR: [LX - 0.12, LZ + 0.62, 30, 6, 'new'] },
    { ts: 2.02, e: 'io', ...guardAt('M', 0, [LX, LZ]) },
  ],
  phases: [
    { from: 0, to: 2, name: 'La flexion', cue: 'Descends sur tes jambes, bras vers l\'arrière : le poids passe sur le pied avant.', focus: ['genou', 'appui'] },
    { from: 2, to: 4, name: 'Le genou d\'élan et l\'appel', cue: 'Monte vite le genou arrière et les bras, puis pousse le sol avec le pied avant jusqu\'à la pointe.', focus: ['genou', 'appui'], knee: 1 },
    { from: 4, to: 5, name: 'Le changement de jambe', cue: 'Le genou d\'élan redescend ; l\'autre s\'arme, genou vers la cible, talon vers la fesse.', focus: ['genou'] },
    { from: 5, to: 6, name: 'La frappe', cue: 'La hanche passe par-dessus et la jambe claque : frappe avec le cou-de-pied, orteils pointés.', focus: ['pied', 'hanche'] },
    { from: 6, to: 8, name: 'La réception', cue: 'Replie tout de suite, retombe sur la jambe d\'élan : plante puis talon, le genou plie, sans bruit.', focus: ['appui', 'genou'], knee: 1 },
    { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose l\'autre pied aussitôt : tu es en garde, stable sur deux pieds.', focus: ['appui'] },
  ],
  ghosts: [0, 2, 4, 6, 8], impact: 6, trace: [5, 7], air: [4, 7], land: 7, focusSide: { appui: [1, -1] },
  src: 'Berlow (genou monté avant le saut, changement de jambe) ; frappe du Tolyo tchagui reprise du modèle au sol (Gavagan et Sayers 2017) ; Ryu 2020 et Park 2024 (réception plante puis talon, genou qui plie).',
  est: 'Estimé : presque tout ce qui se passe en l\'air (aucune étude trouvée) ; vol 0,44 s, soit 24 cm de montée. Une autre version courante saute et frappe de la jambe arrière : demande à ton prof laquelle il enseigne.',
});

/* ======================= Tuyo yop tchagui (뛰어 옆차기) ======================= */
const YOP = mk({
  id: 'j_yop', name: 'Tuyo yop tchagui', fr: 'coup de pied sauté latéral', dur: 2.05, strike: 'talon', side: 'frappe',
  home: 'Avec de l\'élan : au club seulement. Sur place : bas, sur un sol qui amortit.',
  keys: [
    G({ ts: 0, e: 'l' }),
    G({ ts: 0.18, e: 'l', pel: [-54, 10, 0], sp: [8, 0, -6], hd: [-8, 0, 58], w: 0.58, kneeL: 36, kneeR: 34, fR: [-0.08, -0.32, -66, 18], shL: [4, 18, 14], elL: 74, shR: [6, 18, 14], elR: 70 }),
    G({ ts: 0.36, e: 'l', pel: [-34, 9, 0], sp: [8, 0, 8], hd: [-8, 0, 24], w: 0.945, kneeL: 46, kneeR: 36, fL: [0.04, 0.30, -10, 7], fR: [-0.08, -0.32, -50, 46],
      shL: [-20, 16, 8], elL: 54, shR: [-22, 16, 8], elR: 50 }),
    { ts: 0.6, e: 'l', pel: [2, 5, 4], sp: [6, 0, 2], hd: [-6, 0, -4], w: 1, fL: [0.04, 0.30, 26, 14], kneeL: 36, hipR: [72, 6, 6], kneeR: 98, ankR: -6, shL: [30, 14, 18], elL: 96, shR: [40, 14, 18], elR: 90 },
    // appel : genou droit haut, mains à hauteur de tête [FLASH-yop]
    { ts: 0.74, e: 'l', pel: [26, 3, 8], sp: [4, 0, -4], hd: [-3, -4, -20], w: 1, fL: [0.04, 0.30, 48, 34], kneeL: 8, ankL: -30, hipR: [100, 6, 16], kneeR: 108, ankR: 6, ...UP },
    // groupé : les deux genoux repliés, bassin de profil
    { ts: 0.89, e: 'l', air: true, pel: [66, 2, 24], sp: [8, 0, -12], hd: [-3, -10, -50], hipR: [110, 6, 30], kneeR: 118, ankR: 16, hipL: [72, 14, 6], kneeL: 100, ankL: -14, ...TIGHT },
    // impact au sommet : talon, bassin 100 comme le Yop au sol ; le pied d'appel reste ramené près de l'autre cuisse
    { ts: 1.0, e: 'l', air: true, pel: [100, 5, 30], sp: [3, -4, -14], hd: [10, -24, -74], hipR: [8, 56, 10], kneeR: 10, ankR: 12, hipL: [70, 20, 6], kneeL: 104, ankL: -14,
      shL: [60, 16, 30], elL: 118, shR: [12, 26, 6], elR: 62 },
    // réception à gauche
    { ts: 1.19, e: 'l', pel: [72, 4, 14], sp: [6, 0, -8], hd: [-2, -8, -58], w: 1, fL: [0.06, 0.50, 104, 40, 'new'], kneeL: 19, hipR: [92, 12, 24], kneeR: 106, ankR: 8, ...TIGHT },
    { ts: 1.36, e: 'o', pel: [58, 10, 8], sp: [8, 0, -4], hd: [-6, -4, -50], w: 1, fL: [0.06, 0.50, 98, 0], kneeL: 45, hipR: [70, 12, 16], kneeR: 90, ankR: 0, ...TIGHT },
    { ts: 1.68, e: 'io', ...guardAt('M', 0, [0.06, 0.50], { w: 0.55, kneeL: 30, kneeR: 27 }), fR: [0.06 - 0.12, 0.50 + 0.62, 30, 6, 'new'] },
    { ts: 2.05, e: 'io', ...guardAt('M', 0, [0.06, 0.50]) },
  ],
  phases: [
    { from: 0, to: 2, name: 'La flexion', cue: 'Descends sur tes jambes, bras vers l\'arrière : le poids passe sur le pied avant.', focus: ['genou', 'appui'] },
    { from: 2, to: 4, name: 'Le genou monte, l\'appel', cue: 'Monte le genou de la jambe qui frappe et les mains, puis pousse le sol avec l\'autre pied.', focus: ['genou', 'appui'] },
    { from: 4, to: 5, name: 'Le groupé', cue: 'Tourne-toi de profil, les deux genoux repliés : talon vers la cible, l\'autre pied ramené sous toi.', focus: ['genou', 'hanche'] },
    { from: 5, to: 6, name: 'La poussée latérale', cue: 'Au sommet, pousse le talon en ligne droite : épaule, hanche et talon s\'alignent.', focus: ['pied', 'hanche'] },
    { from: 6, to: 8, name: 'La réception', cue: 'Ramène le genou, retombe sur le pied d\'appel : plante puis talon, le genou plie, sans bruit.', focus: ['appui', 'genou'], knee: 1 },
    { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose devant le pied qui a frappé : garde sur deux pieds, mains hautes.', focus: ['appui'] },
  ],
  ghosts: [0, 2, 4, 6, 8], impact: 6, aim: 0.06, trace: [5, 7], air: [4, 7], land: 7, focusSide: { appui: [1, -1] },
  src: 'Flash Mavi, « flying side kick » (appel d\'un pied, genou vers le tronc, l\'autre pied ramené, réception sur le pied d\'appel) ; frappe du Yop tchagui reprise du modèle au sol (Wąsik 2011, So 2016, Kurz) ; Ryu 2020 et Park 2024 (réception).',
  est: 'Estimé : angles et durées en l\'air (aucune étude trouvée) ; vol 0,45 s, soit 25 cm de montée ; version sans élan. Une autre version frappe de la jambe avant : demande à ton prof.',
});

export const JUMPS = { j_ap: AP, j_tolyo: TOLYO_J, j_yop: YOP };
export const JUMP_ORDER = ['j_ap', 'j_tolyo', 'j_yop'];
