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
import { G, Gm, guardAt, mk, TOL_IMP, TOL_RE, TIGHT, F360_START } from './figures.js';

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

/* ======================= Étapes 4 et 5 : AU CLUB SEULEMENT (PATH) ======================= */
const FX = 0.04, FZ = 0.30, BX = -0.08, BZ = -0.32;
const CLUB = 'Au club seulement, avec ton prof et sur un sol adapté.';
const TURN = [
  { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Tourne la tête vers ton épaule arrière avant les épaules et les hanches.', focus: ['tete'] },
];

/* ---------- 360 crescent (le plus proche en coréen : 돌개 안차기, « an tchagui tornade », sources-coree.md §4.1) ---------- */
// Même départ que le 360 tolyo (pivot, genou d'élan, appel sur la jambe qui frappe) ; en l'air, An tchagui (kicks2.js) un tour plus loin.
const CRES = mk({
  id: 'j_crescent', name: '360 crescent', fr: 'coup de pied balancé sauté avec un tour', dur: 2.1, strike: 'interieur', side: 'frappe', club: CLUB,
  keys: [
    ...F360_START,
    { ts: 0.9, e: 'l', air: true, pel: [334, -2, 0], sp: [4, 0, 8], hd: [-2, 0, 16], hipR: [70, 36, 0], kneeR: 58, ankR: 0, hipL: [60, 2, 4], kneeL: 78, ankL: -20, ...TIGHT },
    { ts: 0.985, e: 'l', air: true, pel: [354, -6, 0], sp: [6, 0, 2], hd: [-1, 0, 6], hipR: [94, 28, -10], kneeR: 18, ankR: 8, hipL: [42, 2, 2], kneeL: 62, ankL: -20, ...TIGHT },
    { ts: 1.05, e: 'l', air: true, pel: [370, -12, 0], sp: [8, 0, -10], hd: [2, 0, 2], hipR: [104, 4, -20], kneeR: 10, ankR: 10, hipL: [28, 2, 0], kneeL: 48, ankL: -20, ...TIGHT },
    { ts: 1.12, e: 'l', air: true, pel: [388, -5, 0], sp: [6, 0, -10], hd: [0, 0, -16], hipR: [82, -6, -10], kneeR: 24, ankR: 8, hipL: [20, 2, 0], kneeL: 32, ankL: -26, ...TIGHT },
    { ts: 1.19, e: 'l', pel: [398, 4, 0], sp: [5, 0, -6], hd: [-2, 0, -26], w: 1, fL: [0.06, 0.60, 420, 40, 'new'], kneeL: 19, hipR: [64, 0, 0], kneeR: 58, ankR: 0, ...TIGHT },
    { ts: 1.36, e: 'o', pel: [404, 10, 0], sp: [8, 0, -4], hd: [-6, 0, -34], w: 1, fL: [0.06, 0.60, 418, 0], kneeL: 45, hipR: [50, 4, 0], kneeR: 70, ankR: 0, ...TIGHT },
    { ts: 1.74, e: 'io', ...guardAt('M', 1, [0.06, 0.60], { w: 0.55, kneeL: 28, kneeR: 24 }), fR: [0.06 - 0.12, 0.60 + 0.62, 390, 6, 'new'] },
    { ts: 2.1, e: 'io', ...guardAt('M', 1, [0.06, 0.60]) },
  ],
  phases: [...TURN,
    { from: 1, to: 3, name: 'Dos à la cible, genou d\'élan', cue: 'Le genou de la jambe arrière monte haut et serré ; descends sur la jambe d\'appui avant de sauter.', focus: ['genou', 'appui'], knee: 1 },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse le sol avec le pied avant en continuant de tourner ; le regard revient vers la cible.', focus: ['appui', 'tete'] },
    { from: 4, to: 6, name: 'La montée par l\'extérieur', cue: 'La jambe d\'appel monte sur le côté et se tend : monte d\'abord, le cercle vient après.', focus: ['hanche', 'genou'] },
    { from: 6, to: 7, name: 'La frappe', cue: 'Au plus haut, le pied traverse vers l\'intérieur : bord intérieur du pied, tronc droit.', focus: ['pied', 'hanche'] },
    { from: 7, to: 10, name: 'La réception', cue: 'Le pied traverse sans s\'arrêter ; retombe sur la jambe d\'élan, plante puis talon, genou qui plie.', focus: ['appui', 'genou'], knee: 1 },
    { from: 10, to: 12, name: 'Retour en garde', cue: 'Pose l\'autre pied devant : même garde qu\'au départ.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 7, 9], impact: 7, trace: [5, 8], air: [4, 9], land: 9, focusSide: { appui: [1, -1] },
  src: 'Départ du 360 tolyo tchagui (Noh Sung, Gwai Lo Dan) et frappe de l\'An tchagui (Taekwondo Compendium, Hee Il Cho) ; Ryu 2020 (réception).',
  est: 'Estimé : presque tout (aucune étude trouvée) ; vol 0,45 s, soit 25 cm de montée. Sens du coup à confirmer : ici An tchagui avec la jambe d\'appel ; d\'autres le font en Bakat tchagui avec la jambe d\'élan. Demande à ton prof.',
});

/* ---------- Tuyo tuit tchagui (뛰어 뒤차기), fiche §9 ---------- */
// [L08] : rotation 0,29 s, montée +24,8 cm, impact juste sous le sommet. Frappe du Tuit tchagui (kicks.js) reprise en l'air.
const TUIT_J = mk({
  id: 'j_tuit', name: 'Tuyo tuit tchagui', ko: '뛰어 뒤차기', fr: 'coup de pied sauté arrière', dur: 2.2, strike: 'talon', side: 'frappe', club: CLUB,
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.16, e: 'l', ...G({ pel: [-82, 5, 0], sp: [4, 0, -14], hd: [-2, 0, -26], w: 0.56, fL: [FX, FZ, -88, 12], fR: [BX, BZ, -78, 22], kneeL: 28, kneeR: 26, shL: [48, 14, 30], elL: 110, shR: [30, 28, 14], elR: 102 }) },
    { ts: 0.36, e: 'l', pel: [-128, 6, 0], sp: [6, 0, -28], hd: [-2, 0, -66], w: 0.8, fL: [FX, FZ, -138, 12], fR: [BX, BZ, -122, 28], kneeL: 46, kneeR: 34, ...TIGHT },
    // flexion d'impulsion, le pied arrière vient de quitter le sol
    { ts: 0.6, e: 'l', pel: [-160, 10, 0], sp: [6, 0, -34], hd: [1, 0, -75], w: 1, fL: [FX, FZ, -166, 14], kneeL: 44, hipR: [44, 4, 6], kneeR: 92, ankR: 2, ...TIGHT },
    { ts: 0.75, e: 'l', pel: [-174, 6, 0], sp: [4, 0, -36], hd: [2, 0, -75], w: 1, fL: [FX, FZ, -176, 34], kneeL: 8, ankL: -30, hipR: [78, 3, 8], kneeR: 112, ankR: 6, ...TIGHT },
    { ts: 0.87, e: 'l', air: true, pel: [-184, 16, 0], sp: [4, 0, -38], hd: [2, -2, -75], hipR: [102, 2, 8], kneeR: 126, ankR: 10, hipL: [34, 6, 0], kneeL: 60, ankL: -24, ...TIGHT },
    { ts: 0.945, e: 'l', air: true, pel: [-188, 36, 0], sp: [-4, -4, -39], hd: [-10, -7, -75], hipR: [36, 6, 10], kneeR: 88, ankR: 12, hipL: [54, 6, 0], kneeL: 84, ankL: -24, ...TIGHT },
    // impact juste après le sommet : pose du Tuit tchagui au sol, bassin un peu moins penché
    { ts: 1.015, e: 'l', air: true, pel: [-194, 50, 0], sp: [-12, -8, -40], hd: [-22, -14, -75], hipR: [-28, 12, 12], kneeR: 14, ankR: 15, hipL: [62, 6, 0], kneeL: 90, ankL: -24, shL: [70, 10, 30], elL: 118, shR: [10, 12, 10], elR: 112 },
    { ts: 1.12, e: 'l', ek: 'o', air: true, pel: [-186, 24, 0], sp: [0, -3, -36], hd: [-4, -6, -75], hipR: [54, 6, 8], kneeR: 104, ankR: 10, hipL: [40, 5, 0], kneeL: 48, ankL: -28, ...TIGHT },
    { ts: 1.21, e: 'l', pel: [-178, 10, 0], sp: [4, 0, -32], hd: [1, 0, -74], w: 1, fL: [0.04, 0.44, -168, 41, 'new'], kneeL: 20, hipR: [62, 4, 6], kneeR: 100, ankR: 6, ...TIGHT },
    { ts: 1.38, e: 'o', pel: [-174, 15, 0], sp: [6, 0, -30], hd: [0, 0, -74], w: 1, fL: [0.04, 0.44, -166, 0], kneeL: 46, hipR: [48, 4, 4], kneeR: 84, ankR: 2, ...TIGHT },
    { ts: 1.69, e: 'l', pel: [-168, 10, 0], sp: [4, 0, -26], hd: [1, 0, -74], w: 0.62, fL: [0.04, 0.44, -166, 8], fR: [-0.08, -0.18, -160, 16, 'new'], kneeL: 26, kneeR: 24, ...TIGHT },
    { ts: 2.2, e: 'io', ...G({ fL: [0.04, 0.44, -30, 4], fR: [-0.08, -0.18, -70, 12] }) },
  ],
  phases: [...TURN,
    { from: 1, to: 3, name: 'Demi-tour et flexion', cue: 'Pivote sur la plante du pied avant et descends : la hauteur vient de la flexion.', focus: ['appui', 'tete'] },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse le sol, genou de la jambe qui frappe qui monte ; garde la cible par-dessus l\'épaule.', focus: ['appui', 'genou'] },
    { from: 4, to: 5, name: 'L\'armé en l\'air', cue: 'Genou devant toi, talon vers la fesse, l\'autre jambe se replie.', focus: ['genou', 'tete'] },
    { from: 5, to: 7, name: 'La frappe', cue: 'Au sommet, pousse le talon en ligne droite vers la cible, orteils vers le sol.', focus: ['pied', 'tete'] },
    { from: 7, to: 10, name: 'Ré-armé et réception', cue: 'Ramène le talon, retombe sur le pied d\'appel : plante puis talon, le genou plie.', focus: ['genou', 'appui'], knee: 1 },
    { from: 10, to: 12, name: 'Retour en garde', cue: 'Pose l\'autre pied, puis refais le demi-tour pour revenir en garde.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 5, 7, 9], impact: 7, trace: [5, 8], air: [4, 9], land: 9, focusSide: { appui: [1, -1] },
  src: 'Lee 2008 (7 athlètes : montée de 24,8 cm, frappe juste sous le sommet, rotation 0,29 s) ; frappe du Tuit tchagui reprise du modèle au sol (Kim 2011, Lee 2007) ; Kim 2010 (flexion d\'impulsion plus profonde chez ceux qui réussissent) ; Ryu 2020 (réception).',
  est: 'Estimé : l\'autre jambe en l\'air, les bras, la jambe de réception (ici la jambe d\'appel : demande à ton prof).',
});

/* ---------- Tuyo momdolyo tchagui (뛰어 뒤후려차기) ---------- */
// Clés du Momdolyo tchagui (drills.js) et jambe d'appel du 540 momdolyo (figures.js), sans le tour de plus (anatomie.md §2.9).
const MOM_J = mk({
  id: 'j_momdolyo', name: 'Tuyo momdolyo tchagui', ko: '뛰어 뒤후려차기', fr: 'coup de pied sauté retourné circulaire', dur: 2.2, strike: 'talon', side: 'frappe', club: CLUB,
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.16, e: 'l', ...G({ pel: [-84, 5, 0], sp: [4, 0, -16], hd: [-2, 0, -36], w: 0.6, fL: [FX, FZ, -92, 14], fR: [BX, BZ, -82, 24], kneeL: 28, shL: [50, 14, 30], elL: 108, shR: [30, 32, 10], elR: 92 }) },
    { ts: 0.36, e: 'l', pel: [-124, 5, 0], sp: [5, 0, -26], hd: [-1, 0, -70], w: 0.82, fL: [FX, FZ, -136, 13], fR: [BX, BZ, -122, 34], kneeL: 44, kneeR: 32, shL: [30, 22, 18], elL: 88, shR: [22, 28, 10], elR: 84 },
    { ts: 0.55, e: 'l', pel: [-148, 10, 2], sp: [6, 2, -28], hd: [0, 0, -75], w: 1, fL: [FX, FZ, -160, 14], kneeL: 48, hipR: [52, 20, 0], kneeR: 80, ankR: -6, shL: [36, 20, 20], elL: 96, shR: [32, 24, 16], elR: 96 },
    { ts: 0.71, e: 'l', pel: [-170, 6, 5], sp: [4, 3, -28], hd: [1, -3, -75], w: 1, fL: [FX, FZ, -182, 34], kneeL: 8, ankL: -30, hipR: [50, 36, 0], kneeR: 84, ankR: -4, ...TIGHT },
    { ts: 0.845, e: 'l', air: true, pel: [-192, 13, 13], sp: [2, 7, -28], hd: [2, -8, -75], hipR: [12, 48, 0], kneeR: 62, ankR: 2, hipL: [50, 8, 0], kneeL: 80, ankL: -26, ...TIGHT },
    { ts: 0.925, e: 'l', air: true, pel: [-212, 20, 17], sp: [1, 9, -30], hd: [4, -14, -75], hipR: [-18, 48, 0], kneeR: 12, ankR: 4, hipL: [62, 8, 0], kneeL: 94, ankL: -28, shL: [56, 16, 35], elL: 118, shR: [14, 24, 10], elR: 94 },
    { ts: 0.99, e: 'l', air: true, pel: [-232, 24, 18], sp: [0, 10, -32], hd: [6, -16, -75], hipR: [-35, 42, 0], kneeR: 28, ankR: 4, hipL: [60, 8, 0], kneeL: 92, ankL: -28, shL: [60, 18, 35], elL: 116, shR: [4, 28, 2], elR: 74 },
    { ts: 1.09, e: 'l', ek: 'o', air: true, pel: [-272, 12, 10], sp: [2, 6, -14], hd: [4, -9, -58], hipR: [-6, 32, 0], kneeR: 108, ankR: 6, hipL: [38, 6, 0], kneeL: 46, ankL: -28, ...TIGHT },
    { ts: 1.18, e: 'l', pel: [-306, 7, 3], sp: [4, 1, -6], hd: [0, 0, -46], w: 1, fL: [0.06, 0.48, -296, 41, 'new'], kneeL: 20, hipR: [8, 26, 0], kneeR: 98, ankR: 2, ...TIGHT },
    { ts: 1.36, e: 'o', pel: [-328, 13, 0], sp: [7, 0, -2], hd: [-3, 0, -24], w: 1, fL: [0.06, 0.48, -312, 0], kneeL: 47, hipR: [20, 20, 0], kneeR: 80, ankR: 0, ...TIGHT },
    { ts: 1.78, e: 'l', ...G({ pel: [-404, 6, 0], hd: [-4, 0, 42], w: 0.62, fL: [0.06, 0.48, -376, 8], fR: [-0.06, -0.14, -424, 20, 'new'], kneeL: 28, kneeR: 26 }) },
    { ts: 2.2, e: 'io', ...G({ pel: [-420, 4, 0], fL: [0.06, 0.48, -390, 4], fR: [-0.06, -0.14, -430, 12] }) },
  ],
  phases: [...TURN,
    { from: 1, to: 3, name: 'Pivot et flexion', cue: 'Pivote sur la plante et descends sur la jambe avant ; la jambe arrière se plie.', focus: ['appui', 'genou'] },
    { from: 3, to: 4, name: 'L\'appel', cue: 'Pousse vers le haut ; la jambe arrière part sur le côté, genou plié.', focus: ['appui', 'genou'] },
    { from: 4, to: 6, name: 'Ouverture et extension', cue: 'Le genou s\'ouvre, puis la jambe se tend : le pied passe un peu à côté de la cible.', focus: ['genou', 'hanche'] },
    { from: 6, to: 7, name: 'Le fouet', cue: 'Le talon traverse la cible et le genou se plie déjà, tronc penché loin de la cible.', focus: ['pied', 'genou'] },
    { from: 7, to: 10, name: 'Le talon vers la fesse, réception', cue: 'Continue de plier ; retombe sur le pied d\'appel : plante puis talon, le genou plie.', focus: ['genou', 'appui'], knee: 1 },
    { from: 10, to: 12, name: 'Retour en garde', cue: 'Finis le tour et pose le pied derrière : même garde qu\'au départ.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 5, 7, 9], impact: 7, trace: [5, 8], air: [4, 9], land: 9, focusSide: { appui: [1, -1] },
  src: 'Action de la jambe du Momdolyo tchagui (Kim 2011, Kurz, namu.wiki « 회축 ») et appel du 540 momdolyo tchagui (Kang 2013, Yoo 2013) ; Ryu 2020 et Park 2024 (réception).',
  est: 'Estimé : tout ce qui se passe en l\'air (aucune étude de ce coup trouvée) ; vol 0,47 s, soit 27 cm de montée ; jambe de réception (ici la jambe d\'appel : demande à ton prof).',
});

export const JUMPS = { j_ap: AP, j_tolyo: TOLYO_J, j_yop: YOP, j_crescent: CRES, j_tuit: TUIT_J, j_momdolyo: MOM_J };
export const JUMP_ORDER = Object.keys(JUMPS);
