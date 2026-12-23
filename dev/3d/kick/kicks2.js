// Huit coups au sol du programme FFTDA (lot « Mouvements détaillés », 23/12/2026) : Ap, Bandal, Yop, Mireu, An, Bakat, Nelyo et
// Furyeu tchagui. Même format que kicks.js (conventions en tête de kicks.js), temps en SECONDES (ts). Jambe DROITE qui frappe,
// départ et retour en garde ; l'autre côté = miroir du visualiseur.
// Base : dev/critiques/anatomie.md §2 (poses essayées sur le squelette, « V ») et dev/recherche/cinematique-coups.md §5-6.
// Tous commencent comme un vrai coup : prise d'élan (épaules un peu en arrière), poussée avec le poids qui passe devant
// (≈ 86 %) alors que le pied arrière est encore posé, puis levée du pied. Ces trois clés sont estimées (anatomie.md §1.1).
// Noms : dev/recherche/terminologie-fftda.md. Hangeul (`ko`) seulement s'il est vérifié dans dev/recherche/sources-coree.md :
// An 안차기 et Bakat 바깥차기 (§1), Ap 앞차기 (titres d'études coréennes lues, [YU20], [TKDBASE]).
// push : indice de la clé de fin de poussée (Mireu) : la cible recule avec le pied entre `impact` et `push`.
// aim : la cible fait face au trajet des `aim` dernières secondes (0,03 par défaut ; plus long pour une poussée droite).
// strike : 'plante', 'talon', 'coudepied', et ici 'interieur' (bord intérieur du pied) et 'tranchant' (bord extérieur).
// Sources : [L05], [KURZ-ap], [KURZ-yop], [NBT], [HIC], [W11], [H26], [SO16] : cinematique-coups.md ; [LARA11], [PARK03], [RYEW05],
// [TSAI04], [TSAI05], [TPS-…], [CDC] : anatomie.md §6 ; [KURZ-hook], [W89], [KKI11] : cinematique-coups.md §3.
import { GUARD, mk } from './kicks.js';

const G = (o = {}) => ({ ...GUARD, ...o });
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
const TIGHT = { shL: [48, 12, 35], elL: 122, shR: [44, 10, 35], elR: 128 };
const sup = (yaw, heel) => [FRONT[0], FRONT[1], yaw, heel];     // pied d'appui : orientation, talon levé

// prise d'élan puis poussée (les deux pieds posés), communes aux huit coups ; t1, t2 en secondes
const start = (t1, t2, o = {}) => [
  G({ ts: 0, e: 'l' }),
  G({ ts: t1, e: 'l', pel: [-62, 5, 0], sp: [5, 0, -10], hd: [-4, 0, 68], w: 0.45, kneeL: 26, kneeR: 26,
    fL: sup(-30, 5), fR: [BACK[0], BACK[1], -70, 14], shL: [66, 14, 24], elL: 100, shR: [28, 20, 22], elR: 112 }),
  G({ ts: t2, e: 'l', pel: [-36, 2, 0], sp: [4, 0, 16], hd: [-4, 0, 22], w: 0.945, kneeL: 26, kneeR: 30,
    fL: sup(-14, 7), fR: [BACK[0], BACK[1], -50, 46], shL: [60, 22, 22], elL: 104, shR: [50, 14, 30], elR: 114, ...o }),
];
// pied qui redescend puis se pose derrière (plante d'abord), puis garde
const finish = (t1, t2, t3, o = {}) => [
  G({ ts: t1, e: 'l', pel: [-14, 4, 2], sp: [4, 0, 4], hd: [-3, 0, 10], w: 1, fL: sup(4, 7), kneeL: 22, fR: undefined,
    hipR: [34, 8, 4], kneeR: 74, ankR: -14, ...TIGHT, ...o }),
  G({ ts: t2, e: 'l', pel: [-48, 6, 0], sp: [4, 0, 6], hd: [-4, 0, 42], w: 0.62, kneeL: 25, kneeR: 26, fL: sup(-24, 5),
    fR: [BACK[0], BACK[1], -62, 20, 'new'] }),
  G({ ts: t3, e: 'io' }),
];
const PH0 = [
  { from: 0, to: 1, name: 'La prise d\'élan', cue: 'Genoux qui se chargent, épaules un peu en arrière, regard fixé sur la cible.', focus: ['genou', 'tete'] },
  { from: 1, to: 2, name: 'La poussée', cue: 'Pousse le sol avec le pied arrière : le poids passe devant, le talon se lève, puis le pied décolle.', focus: ['appui'] },
];
const back = (from, to, cue) => ({ from, to, name: 'Retour en garde', cue: cue || 'Repose le pied derrière, plante puis talon, mains hautes, regard sur la cible.', focus: ['appui'] });
const EST0 = 'prise d\'élan, transfert du poids, bras, tête et retour';

export const KICKS2 = {
  ap: mk({
    // [L05] : levée → impact 0,17 s ; genou 38 à la levée, 109 à l'armé ; hanche 61 et genou 49 à l'impact sur une cible moyenne
    // (ici extension complète, genou 10). Pied d'appui ouvert vers l'EXTÉRIEUR (+20 à +25) [TPS-ap] : avec −55 la hanche d'appui
    // se tordait de 66° vers l'intérieur (anatomie.md §2.1 ; §5 de la fiche corrigé).
    id: 'ap', name: 'Ap tchagui', ko: '앞차기', fr: 'coup de pied de face', dur: 1.44, strike: 'plante', side: 'frappe',
    keys: [
      ...start(0.13, 0.3),
      { ts: 0.42, e: 'l', pel: [-20, 4, 0], sp: [4, 0, 4], hd: [-4, 0, 14], w: 1, fL: sup(4, 6), kneeL: 20, hipR: [40, 2, 0], kneeR: 74, ankR: -28, toeR: 24, ...TIGHT },
      { ts: 0.54, e: 'l', pel: [2, 2, 0], sp: [6, 0, -8], hd: [-6, 0, 4], w: 1, fL: sup(20, 4), kneeL: 18, hipR: [98, 2, 0], kneeR: 112, ankR: -45, toeR: 50, ...TIGHT },
      { ts: 0.655, e: 'l', pel: [6, -10, 0], sp: [8, 0, -12], hd: [2, 0, 4], w: 1, fL: sup(25, 4), kneeL: 12, hipR: [84, 2, 0], kneeR: 10, ankR: -50, toeR: 50,
        shL: [66, 16, 30], elL: 108, shR: [10, 16, 10], elR: 82 },
      { ts: 0.8, e: 'l', ek: 'o', pel: [2, 0, 0], sp: [6, 0, -6], hd: [-4, 0, 4], w: 1, fL: sup(20, 4), kneeL: 18, hipR: [90, 2, 0], kneeR: 105, ankR: -45, toeR: 40, ...TIGHT },
      ...finish(0.98, 1.19, 1.44),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'Le genou monte', cue: 'Genou haut devant toi, talon vers la fesse, orteils tirés vers le haut. Le pied d\'appui s\'ouvre un peu vers l\'extérieur.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'La frappe', cue: 'Tends le genou d\'un coup, la hanche pousse : frappe avec la plante, orteils relevés.', focus: ['pied', 'hanche'] },
      { from: 5, to: 6, name: 'Le ré-armé', cue: 'Ramène tout de suite le pied vers la fesse, genou toujours haut.', focus: ['genou'] },
      back(6, 9)],
    ghosts: [0, 4, 5, 6], impact: 5, trace: [4, 6],
    src: 'Fiche cinématique §5 : Lee, Lee et Cheong 2005 (4 athlètes : durées, genou 38 à la levée et 109 à l\'armé), Kurz (genou au-dessus de la ceinture, orteils relevés, pas de recul du tronc) ; Taekwondo Preschool (pied d\'appui un peu vers l\'extérieur).',
    est: `Estimé : ${EST0} ; hanche et genou à l'extension complète. Le tronc recule de quelques degrés avec le bassin : Kurz le déconseille, Taekwondo Preschool l'accepte « légèrement ».`,
  }),

  bandal: mk({
    // Trajectoire entre Ap et Tolyo, à hauteur de tronc : genou plus fermé que le Tolyo, tibia en diagonale. [LARA11] (une athlète) :
    // flexion du genou semblable au Tolyo, pied à 10,1 m/s, moins haut. [NBT] donne aussi ce nom à l'an tchagui ; ici FFTDA.
    id: 'bandal', name: 'Bandal tchagui', fr: 'coup de pied semi-circulaire', dur: 1.5, strike: 'coudepied', side: 'frappe',
    keys: [
      ...start(0.13, 0.28),
      { ts: 0.425, e: 'l', pel: [-10, 3, 6], sp: [3, 0, 10], hd: [-3, 0, 2], w: 1, fL: sup(12, 8), kneeL: 23, hipR: [40, 16, 12], kneeR: 72, ankR: -34, toeR: -8, ...TIGHT },
      { ts: 0.54, e: 'l', pel: [20, 2, 14], sp: [4, -2, 0], hd: [0, 0, -18], w: 1, fL: sup(46, 8), kneeL: 22, hipR: [78, 32, 25], kneeR: 100, ankR: -45, toeR: -12, ...TIGHT },
      { ts: 0.69, e: 'l', ek: 'i', pel: [64, -6, 22], sp: [4, 0, -4], hd: [2, -4, -58], w: 1, fL: sup(115, 8), kneeL: 20, hipR: [52, 42, 20], kneeR: 20, ankR: -55, toeR: -15,
        shL: [70, 18, 34], elL: 112, shR: [4, 16, 8], elR: 70 },
      { ts: 0.845, e: 'l', ek: 'o', pel: [42, 0, 16], sp: [4, -2, 0], hd: [0, 0, -38], w: 1, fL: sup(94, 8), kneeL: 22, hipR: [74, 36, 25], kneeR: 98, ankR: -40, toeR: -8, ...TIGHT },
      ...finish(1.03, 1.25, 1.5, { pel: [6, 4, 6], hd: [-3, 0, -6], fL: sup(40, 7), hipR: [38, 18, 12] }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'Le genou monte en diagonale', cue: 'Genou vers la cible, à mi-chemin entre un Ap et un Tolyo : le tibia reste en biais, pas à plat.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'La frappe', cue: 'Le pied remonte en demi-cercle vers le flanc : frappe avec le cou-de-pied, orteils pointés, à hauteur de plastron.', focus: ['pied', 'hanche'] },
      { from: 5, to: 6, name: 'Le ré-armé', cue: 'Replie tout de suite la jambe, genou en haut.', focus: ['genou'] },
      back(6, 9)],
    ghosts: [0, 4, 5, 6], impact: 5, trace: [4, 6],
    src: 'Lara et al. 2011 (Bandal et Dolyo comparés : genou plié comme au Tolyo, pied à 10,1 m/s, frappe moins haute ; une seule athlète) ; nom et sens : programme FFTDA.',
    est: `Estimé : ${EST0} ; tous les angles, placés entre l'Ap tchagui et le Tolyo tchagui.`,
  }),

  yop: mk({
    // §6 de la fiche : levée → extension 0,39 s [W11] ; armé genou 100-121 [H26, SO16], genou près de la poitrine [HIC] ; impact genou 11,
    // appui 11 [SO16] ; appui ±180 [NBT] ; oreille-épaule-hanche-genou-cheville alignés [NBT].
    // Armé (lot Yop, 23/12/2026) : genou en travers du corps, plus haut que la hanche, tibia proche de l'horizontale et talon déjà tourné vers la
    // cible [HIC, TKDT, TAEM] : c'est la rotation INTERNE de hanche (33) et le bassin penché (37) qui amènent le talon à 0,96 m, presque la hauteur
    // de l'impact (1,00 m). Avant (rotation 20, abduction 38), le pied pendait à 0,76 m, orteils vers la cible, et le talon montait en arc.
    // Genou d'abord, pied ensuite (clé 3) : la plante ne se tourne pas vers la cible avant que le genou soit haut [KURZ-yop].
    id: 'yop', name: 'Yop tchagui', fr: 'coup de pied latéral', dur: 1.55, strike: 'talon', side: 'frappe',
    keys: [
      ...start(0.13, 0.3),
      { ts: 0.49, e: 'l', pel: [12, 4, 11], sp: [6, 0, 1], hd: [-3, -4, -14], w: 1, fL: sup(48, 9), kneeL: 23, hipR: [64, 5, 8], kneeR: 98, ankR: 8, ...TIGHT },
      { ts: 0.585, e: 'l', pel: [55, 2, 37], sp: [8, 0, -14], hd: [-4, -14, -46], w: 1, fL: sup(115, 8), kneeL: 24, hipR: [110, 0, 33], kneeR: 118, ankR: 18, ...TIGHT },
      { ts: 0.73, e: 'l', pel: [100, 6, 32], sp: [2, -4, -14], hd: [14, -26, -75], w: 1, fL: sup(174, 6), kneeL: 12, hipR: [8, 54, 10], kneeR: 10, ankR: 12,
        shL: [60, 16, 30], elL: 118, shR: [12, 26, 6], elR: 62 },
      { ts: 0.88, e: 'l', pel: [56, 2, 37], sp: [8, 0, -14], hd: [-2, -14, -47], w: 1, fL: sup(136, 8), kneeL: 24, hipR: [108, 0, 33], kneeR: 114, ankR: 18, ...TIGHT },
      ...finish(1.07, 1.3, 1.55, { pel: [14, 4, 6], hd: [-3, 0, -16], fL: sup(52, 7), hipR: [54, 14, 12], kneeR: 84 }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'L\'armé', cue: 'Genou haut près de la poitrine, puis talon tourné vers la cible, tibia presque à plat. Le pied d\'appui pivote en même temps.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'La poussée latérale', cue: 'Pousse le talon en ligne droite, talon d\'appui vers la cible : épaule, hanche, genou et cheville s\'alignent.', focus: ['pied', 'hanche', 'appui'] },
      { from: 5, to: 6, name: 'Le ré-armé', cue: 'Ramène le genou vers la poitrine par le même chemin.', focus: ['genou'] },
      back(6, 9)],
    ghosts: [0, 4, 5, 6], impact: 5, aim: 0.1, trace: [4, 6],
    src: 'Fiche cinématique §6 : Wąsik 2011 (0,39 s de la levée à l\'extension), Hidayat et al. 2026 et So et al. 2016 (genou 118 à l\'armé, 10 à l\'impact, genou d\'appui presque tendu), Kurz (trajet en ligne droite, retour par le même chemin), Hee Il Cho et TKD Tutor (tibia parallèle au sol à l\'armé, talon vers la cible), Park 2003 (préparation 60 %, armé 26 %, frappe 14 %).',
    est: `Estimé : ${EST0} ; orientation du tibia et du talon à l'armé (consigne d'instructeurs, aucune mesure trouvée), rotation de hanche et inclinaison du tronc (déduites de l'alignement épaule-hanche-cheville).`,
  }),

  mireu: mk({
    // Genou monté puis poussée avec la plante [TPS-mireu] : le contact DURE (0,2 s), le genou ne fouette pas. Aucun angle publié trouvé.
    // Armé (lot Yop) : genou plus haut et cheville fléchie pour que la plante commence à regarder la cible (est.) ; coup de face, tibia en biais.
    id: 'mireu', name: 'Mireu tchagui', fr: 'coup de pied poussé de face', dur: 1.66, strike: 'plante', side: 'frappe',
    keys: [
      ...start(0.14, 0.32),
      { ts: 0.46, e: 'l', pel: [-18, 2, 0], sp: [8, 0, 2], hd: [-5, 0, 12], w: 1, fL: sup(6, 6), kneeL: 23, hipR: [50, 4, 0], kneeR: 90, ankR: -4, toeR: 12, ...TIGHT },
      { ts: 0.58, e: 'l', pel: [2, -10, 0], sp: [14, 0, -6], hd: [-4, 0, 4], w: 1, fL: sup(20, 4), kneeL: 24, hipR: [128, 4, 0], kneeR: 114, ankR: 16, toeR: 20, ...TIGHT },
      { ts: 0.72, e: 'l', pel: [3, -14, 0], sp: [14, 0, -7], hd: [-1, 0, 4], w: 1, fL: sup(22, 4), kneeL: 20, hipR: [120, 3, 0], kneeR: 88, ankR: 10, toeR: 20,
        shL: [54, 14, 32], elL: 112, shR: [46, 12, 32], elR: 116 },
      { ts: 0.92, e: 'l', pel: [4, -22, 0], sp: [14, 0, -8], hd: [4, 0, 4], w: 1, fL: sup(25, 6), kneeL: 12, hipR: [70, 2, 0], kneeR: 12, ankR: 4, toeR: 20,
        shL: [58, 16, 30], elL: 104, shR: [48, 14, 30], elR: 108 },
      { ts: 1.08, e: 'l', pel: [2, -4, 0], sp: [8, 0, -4], hd: [-4, 0, 4], w: 1, fL: sup(18, 5), kneeL: 20, hipR: [92, 3, 0], kneeR: 98, ankR: 0, toeR: 10, ...TIGHT },
      ...finish(1.22, 1.42, 1.66),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'Le genou contre la poitrine', cue: 'Monte le genou très haut, devant toi, plante du pied tournée vers la cible.', focus: ['genou'] },
      { from: 4, to: 5, name: 'Le contact', cue: 'Pose la plante sur la cible, genou encore plié : ce n\'est pas un fouet.', focus: ['pied', 'genou'] },
      { from: 5, to: 6, name: 'La poussée', cue: 'Tends la jambe et avance la hanche : tu repousses la cible au lieu de la frapper.', focus: ['hanche', 'pied'] },
      { from: 6, to: 7, name: 'Le ré-armé', cue: 'Ramène le genou vers toi avant de poser.', focus: ['genou'] },
      back(7, 10)],
    ghosts: [0, 4, 5, 6], impact: 5, push: 6, trace: [4, 7],
    src: 'Taekwondo Preschool (genou monté puis poussée avec la plante) ; nom : programme FFTDA.',
    est: 'Estimé : presque tout (aucun angle ni durée publiés trouvés) : demande à ton prof de vérifier.',
  }),

  an: mk({
    // Balancé de l'extérieur vers l'intérieur, bord intérieur du pied [NBT]. Monter, traverser, descendre ; ne pas commencer le cercle
    // dès le sol [HIC]. Angles estimés.
    id: 'an', name: 'An tchagui', ko: '안차기', fr: 'coup de pied balancé, de l\'extérieur vers l\'intérieur', dur: 1.52, strike: 'interieur', side: 'frappe',
    keys: [
      ...start(0.13, 0.29),
      { ts: 0.41, e: 'l', pel: [-30, 1, 0], sp: [5, 0, 8], hd: [-4, 0, 20], w: 1, fL: sup(-8, 6), kneeL: 20, hipR: [30, 16, 0], kneeR: 58, ankR: 0, ...TIGHT },
      { ts: 0.57, e: 'l', pel: [-20, -4, 0], sp: [6, 0, 4], hd: [-2, 0, 14], w: 1, fL: sup(4, 6), kneeL: 16, hipR: [84, 38, 0], kneeR: 16, ankR: 8, ...TIGHT },
      { ts: 0.7, e: 'l', pel: [10, -14, 0], sp: [8, 0, -12], hd: [2, 0, 2], w: 1, fL: sup(35, 8), kneeL: 14, hipR: [106, 4, -20], kneeR: 10, ankR: 10, ...TIGHT },
      { ts: 0.8, e: 'l', pel: [34, -8, 0], sp: [6, 0, -12], hd: [0, 0, -22], w: 1, fL: sup(45, 8), kneeL: 14, hipR: [84, -8, -10], kneeR: 14, ankR: 8, ...TIGHT },
      { ts: 0.95, e: 'l', pel: [10, 0, 0], sp: [4, 0, 0], hd: [-3, 0, -8], w: 1, fL: sup(22, 6), kneeL: 18, hipR: [60, 0, 0], kneeR: 60, ankR: 0, ...TIGHT },
      ...finish(1.07, 1.28, 1.52, { hipR: [32, 6, 2], kneeR: 70 }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'La montée par l\'extérieur', cue: 'La jambe monte presque tendue, un peu sur le côté : monte d\'abord, le cercle vient après.', focus: ['hanche', 'appui'] },
      { from: 4, to: 5, name: 'La frappe', cue: 'Au plus haut, le pied traverse vers l\'intérieur : frappe avec le bord intérieur, pied fléchi.', focus: ['pied', 'hanche'] },
      { from: 5, to: 6, name: 'Après la cible', cue: 'Le pied passe devant toi sans s\'arrêter sur la cible, tronc droit.', focus: ['pied'] },
      { from: 6, to: 7, name: 'Le repli', cue: 'Plie le genou pour redescendre près du corps.', focus: ['genou'] },
      back(7, 10)],
    ghosts: [0, 4, 5, 6], impact: 5, trace: [4, 6],
    src: 'Taekwondo Compendium et Taekwondo Preschool (sens et surface de frappe) ; Hee Il Cho (monter, traverser, descendre).',
    est: `Estimé : ${EST0} ; tous les angles et la durée (aucune mesure trouvée).`,
  }),

  bakat: mk({
    // Jambe un peu pliée, montée en dépassant l'axe du corps vers l'intérieur, puis arc vers l'extérieur ; tranchant extérieur
    // [TPS-bakat] ; hanche et taille donnent la force [HIC]. Angles estimés.
    id: 'bakat', name: 'Bakat tchagui', ko: '바깥차기', fr: 'coup de pied balancé, de l\'intérieur vers l\'extérieur', dur: 1.52, strike: 'tranchant', side: 'frappe',
    keys: [
      ...start(0.13, 0.29),
      { ts: 0.42, e: 'l', pel: [-12, 1, 0], sp: [5, 0, 4], hd: [-4, 0, 8], w: 1, fL: sup(16, 6), kneeL: 20, hipR: [34, 0, 4], kneeR: 66, ankR: 0, ...TIGHT },
      { ts: 0.585, e: 'l', pel: [30, -4, 0], sp: [6, 0, -14], hd: [-2, 0, -16], w: 1, fL: sup(35, 6), kneeL: 16, hipR: [88, -13, 10], kneeR: 20, ankR: 8, ...TIGHT },
      { ts: 0.71, e: 'l', pel: [8, -14, 0], sp: [8, 0, -4], hd: [2, 0, -4], w: 1, fL: sup(20, 8), kneeL: 14, hipR: [106, 4, 15], kneeR: 8, ankR: 10, ...TIGHT },
      { ts: 0.81, e: 'l', pel: [-14, -8, 0], sp: [6, 0, 8], hd: [0, 0, 6], w: 1, fL: sup(5, 8), kneeL: 14, hipR: [84, 36, 10], kneeR: 14, ankR: 8,
        shL: [52, 14, 32], elL: 116, shR: [40, 24, 24], elR: 112 },
      { ts: 0.96, e: 'l', pel: [-10, 0, 0], sp: [4, 0, 2], hd: [-3, 0, 8], w: 1, fL: sup(5, 6), kneeL: 18, hipR: [60, 14, 8], kneeR: 60, ankR: 0, ...TIGHT },
      ...finish(1.07, 1.28, 1.52, { pel: [-22, 4, 0], fL: sup(-4, 6), hd: [-3, 0, 18], hipR: [32, 10, 4], kneeR: 70 }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'La montée par l\'intérieur', cue: 'La jambe monte un peu pliée et dépasse le milieu du corps vers l\'intérieur.', focus: ['hanche', 'appui'] },
      { from: 4, to: 5, name: 'La frappe', cue: 'La hanche s\'ouvre : le pied part vers l\'extérieur, frappe avec le tranchant.', focus: ['pied', 'hanche'] },
      { from: 5, to: 6, name: 'Après la cible', cue: 'Le pied continue vers l\'extérieur, tronc droit, mains hautes.', focus: ['pied'] },
      { from: 6, to: 7, name: 'Le repli', cue: 'Plie le genou pour redescendre près du corps.', focus: ['genou'] },
      back(7, 10)],
    ghosts: [0, 4, 5, 6], impact: 5, trace: [4, 6],
    src: 'Taekwondo Preschool (montée vers l\'intérieur, arc vers l\'extérieur, tranchant du pied) ; Hee Il Cho (la hanche et la taille donnent la force) ; Taekwondo Compendium.',
    est: `Estimé : ${EST0} ; tous les angles et la durée (aucune mesure trouvée).`,
  }),

  nelyo: mk({
    // [RYEW05] (3 athlètes nationaux) : élan 0,33 s, frappe 0,03-0,05 s, total 0,91 s, genou ≈ 10 à la frappe ; [TSAI04, TSAI05] : genou 86-106
    // au plus plié (jambe arrière), 9 à l'impact. Hanche en avant à la fin, mains hautes, tronc un peu en arrière [HIC].
    // Hanche 130 au sommet = limite moyenne [CDC] : démo de personne souple.
    id: 'nelyo', name: 'Nelyo tchagui', fr: 'coup de pied descendant', dur: 1.56, strike: 'talon', side: 'frappe',
    keys: [
      ...start(0.13, 0.29),
      { ts: 0.42, e: 'l', pel: [-18, 2, 0], sp: [6, 0, 2], hd: [-4, 0, 14], w: 1, fL: sup(0, 6), kneeL: 20, hipR: [42, 4, 0], kneeR: 74, ankR: -6, ...TIGHT },
      { ts: 0.55, e: 'l', pel: [2, -4, 0], sp: [10, 0, -8], hd: [-5, 0, 4], w: 1, fL: sup(12, 7), kneeL: 17, hipR: [112, 4, 0], kneeR: 90, ankR: 0, ...TIGHT },
      // la jambe se déplie AU-DESSUS de la cible en passant un peu par l'extérieur (est.) : sinon le pied la traverse en montant
      { ts: 0.62, e: 'l', pel: [3, -10, 0], sp: [11, 0, -8], hd: [-3, 0, 4], w: 1, fL: sup(18, 11), kneeL: 14, hipR: [128, 22, 0], kneeR: 74, ankR: -4, ...TIGHT },
      { ts: 0.7, e: 'l', pel: [4, -18, 0], sp: [12, 0, -8], hd: [0, 0, 4], w: 1, fL: sup(25, 14), kneeL: 10, hipR: [130, 9, 0], kneeR: 12, ankR: -10, ...TIGHT },
      { ts: 0.76, e: 'l', pel: [4, -26, 0], sp: [8, 0, -8], hd: [8, 0, 4], w: 1, fL: sup(30, 8), kneeL: 12, hipR: [110, 2, 0], kneeR: 8, ankR: -35, ...TIGHT },
      { ts: 0.95, e: 'l', pel: [0, -4, 0], sp: [6, 0, -4], hd: [-2, 0, 4], w: 1, fL: sup(20, 6), kneeL: 16, hipR: [54, 2, 0], kneeR: 14, ankR: -20, ...TIGHT },
      ...finish(1.1, 1.32, 1.56, { hipR: [26, 6, 2], kneeR: 52 }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'Le genou monte', cue: 'Monte le genou haut devant toi, jambe encore pliée, mains hautes.', focus: ['genou', 'appui'] },
      { from: 4, to: 6, name: 'Le sommet', cue: 'Passe un peu par l\'extérieur et déplie la jambe au-dessus de la cible. Si tu es moins souple, reste plus bas : ne tire pas.', focus: ['hanche', 'pied'] },
      { from: 6, to: 7, name: 'La frappe', cue: 'Le talon tombe sur la cible pendant que la hanche avance, genou presque tendu.', focus: ['pied', 'hanche'] },
      { from: 7, to: 8, name: 'La descente freinée', cue: 'Freine la jambe jusqu\'en bas : pas de talon qui claque au sol.', focus: ['pied'] },
      back(8, 11)],
    ghosts: [0, 4, 6, 7, 8], impact: 7, trace: [5, 8],
    src: 'Kim et Ryew 2005 (3 athlètes nationaux : élan 0,33 s, frappe 0,03 à 0,05 s, genou presque tendu) ; Tsai 2004 et 2005 (genou plié à 86-106 pendant la montée, 9 à l\'impact) ; Hee Il Cho (hanche en avant, mains hautes).',
    est: `Estimé : ${EST0} ; angles de la hanche et du tronc, montée un peu par l'extérieur. Démo d'une personne très souple (hanche à 130°).`,
  }),

  furyeu: mk({
    // Part de l'armé du Yop, moins replié [KURZ-hook] (même correction du tibia et du talon, lot Yop) ; pied tendu à côté de la cible, du côté des orteils, puis ramené [TPS-hook2],
    // environ 40° à côté [NBT] ; genou à l'impact repris du Momdolyo (3-35 [W89]).
    id: 'furyeu', name: 'Furyeu tchagui', fr: 'coup de pied circulaire revers', dur: 1.66, strike: 'talon', side: 'frappe',
    keys: [
      ...start(0.13, 0.3),
      { ts: 0.49, e: 'l', pel: [12, 4, 11], sp: [6, 0, 1], hd: [-3, -4, -14], w: 1, fL: sup(48, 9), kneeL: 23, hipR: [64, 6, 8], kneeR: 90, ankR: 6, ...TIGHT },
      { ts: 0.59, e: 'l', pel: [62, 4, 36], sp: [8, 0, -12], hd: [-4, -14, -50], w: 1, fL: sup(115, 8), kneeL: 24, hipR: [104, 18, 31], kneeR: 95, ankR: 14, ...TIGHT },
      { ts: 0.71, e: 'l', pel: [84, 0, 34], sp: [3, -2, -13], hd: [8, -20, -73], w: 1, fL: sup(155, 8), kneeL: 16, hipR: [64, 56, 10], kneeR: 10, ankR: 0,
        shL: [54, 14, 34], elL: 118, shR: [30, 18, 20], elR: 104 },
      { ts: 0.78, e: 'l', pel: [92, 4, 36], sp: [2, -4, -14], hd: [14, -26, -73], w: 1, fL: sup(167, 6), kneeL: 16, hipR: [25, 60, 10], kneeR: 28, ankR: 4,
        shL: [58, 16, 34], elL: 116, shR: [12, 24, 10], elR: 84 },
      { ts: 0.9, e: 'l', ek: 'o', pel: [102, 6, 30], sp: [2, 0, -6], hd: [-2, -16, -74], w: 1, fL: sup(172, 6), kneeL: 18, hipR: [-4, 54, 10], kneeR: 100, ankR: 4, ...TIGHT },
      ...finish(1.1, 1.38, 1.66, { pel: [40, 4, 10], sp: [4, 0, 0], hd: [-3, -2, -36], fL: sup(94, 8), hipR: [40, 26, 12], kneeR: 90 }),
    ],
    phases: [...PH0,
      { from: 2, to: 4, name: 'L\'armé', cue: 'Comme pour un Yop tchagui, genou un peu moins replié ; le pied d\'appui pivote en même temps.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'Extension à côté de la cible', cue: 'Tends la jambe un peu à côté de la cible, du côté des orteils.', focus: ['pied', 'hanche'] },
      { from: 5, to: 6, name: 'Le fouet', cue: 'Le talon revient à travers la cible et le genou se plie déjà : tu l\'accroches avec le talon.', focus: ['pied', 'genou'] },
      { from: 6, to: 7, name: 'Le crochet', cue: 'Continue de plier : le talon file vers la fesse, le regard reste sur la cible.', focus: ['genou', 'tete'] },
      back(7, 10, 'Referme la hanche, puis repose le pied derrière, mains hautes.')],
    ghosts: [0, 4, 5, 6, 7], impact: 6, trace: [4, 7],
    src: 'Kurz (armé du Yop moins replié, talon qui accroche la cible), Taekwondo Preschool (extension à côté de la cible, puis retour), Taekwondo Compendium (environ 40° à côté), Wohlin 1989 (genou de 3 à 35° à l\'impact, mesuré sur le coup retourné).',
    est: `Estimé : ${EST0} ; hanche, tronc et durées (mesures reprises du Momdolyo tchagui, pas du Furyeu lui-même).`,
  }),
};
export const KICK2_ORDER = ['ap', 'bandal', 'yop', 'mireu', 'an', 'bakat', 'nelyo', 'furyeu'];
