// Éducatifs des figures (lot 3D-2) et Momdolyo tchagui : même format que kicks.js (conventions en tête de kicks.js).
// Les temps des clés sont écrits en SECONDES (champ ts) puis normalisés par mk() ; jambe DROITE qui travaille,
// rotation vers la droite (lacet qui diminue). L'autre côté (et l'autre sens de rotation) = miroir du visualiseur.
// Sources : dev/recherche/cinematique-coups.md (fiche du chercheur) et le parcours de dev/app.html
// (Lozo, Berlow, Enkamp, Chou & Link, van Roon). « est. » = estimation, justifiée en commentaire.
import { GUARD, KICKS as BASE } from './kicks.js';
import { KICKS2, KICK2_ORDER } from './kicks2.js';   // huit coups au sol (Ap, Bandal, Yop…), ajoutés au même catalogue

const G = (o = {}) => ({ ...GUARD, ...o });
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
const TIGHT = { shL: [48, 12, 35], elL: 122, shR: [44, 10, 35], elR: 128 };
// bras lancés vers l'arrière (flexion d'impulsion) puis vers le haut (décollage) [Enkamp, cité au parcours, étape 2]
// (mouvements détaillés, 23/12/2026 : amplitude réduite et montée étalée sur 0,35 s : mains à 8 m/s au plus, avant 16-19)
const ARMS_BACK = { shL: [-30, 14, 0], elL: 30, shR: [-30, 14, 0], elR: 30 };
const ARMS_MID = { shL: [34, 16, 0], elL: 62, shR: [34, 16, 0], elR: 62 };
const ARMS_UP = { shL: [106, 16, 6], elL: 76, shR: [106, 16, 6], elR: 76 };
// clé d'un coup de kicks.js reprise telle quelle (sans temps ni courbe), avec des changements
const keyOf = (id, i, o = {}) => { const { t, e, ek, ...k } = BASE[id].keys[i]; return { ...k, ...o }; };
// Transfert du poids avant que le pied arrière quitte le sol (dev/critiques/anatomie.md §1.1) : ≈ 86 % sur l'appui (est.), pied
// arrière encore posé sur la plante. PUSH : face à la cible (Tolyo) ; TRANS : dos à la cible (Tuit).
const PUSH = keyOf('tolyo', 2), TRANS = keyOf('tuit', 3);
// ts (secondes) -> t (0..1)
function mk(d) {
  const dur = d.dur;
  d.keys = d.keys.map(k => { const { ts, ...r } = k; return { ...r, t: +(ts / dur).toFixed(5) }; });
  return d;
}

/* ---------- pivots, armés ---------- */
// Dos à la cible après le demi-tour sur les plantes : pieds −175 / −160, bassin −165, poids 60 % devant
// (fiche §2, clé « dos à la cible » ; tête par-dessus l'épaule droite [KURZ-dwit, TPS-dwit]).
const BACKTURN = {
  pel: [-165, 6, 0], sp: [4, 0, -38], hd: [0, 0, -75], w: 0.6,   // épaules 38 en avance : la tête voit la cible (avant : 14, tête à 108° de la cible)
  fL: [FRONT[0], FRONT[1], -175, 12], fR: [BACK[0], BACK[1], -160, 22], kneeL: 24, kneeR: 22, ...TIGHT,
};
// début du tour : la tête part la première (fiche §2, 0,12)
const LOOK = G({ pel: [-80, 5, 0], sp: [4, 0, -14], hd: [-2, 0, -14], w: 0.56, fL: [FRONT[0], FRONT[1], -88, 10], fR: [BACK[0], BACK[1], -76, 20], shL: [54, 12, 32], elL: 114, shR: [34, 30, 14], elR: 104 });
// Armé de Tuit tchagui « tibia parallèle au sol, tronc vertical » (critère de l'étape 0, Lozo) et hanche ≈ 80 (fiche §2 :
// 90-95 dans le coup complet, tronc penché de 30°). Genou 138 (corrections du 23/12/2026 ; avant : 150, au-delà du maximum
// actif moyen, 138-142 [CDC]) : pour garder le tibia presque à plat (6° sous l'horizontale, mesuré), la hanche descend de 80 à 66 : cuisse à 54° de la verticale.
const ARME_TUIT_LEG = { hipR: [66, 2, 6], kneeR: 138, ankR: 10 };
const ARME_TUIT = {
  pel: [-184, 12, 0], sp: [0, 0, -38], hd: [2, 0, -75], w: 1,
  fL: [FRONT[0], FRONT[1], -178, 8], kneeL: 26, ...ARME_TUIT_LEG, ...TIGHT,
};

// levée du pied vers l'armé, dos à la cible
const LIFT_TUIT = { pel: [-172, 8, 0], sp: [2, 0, -36], hd: [1, 0, -75], w: 1, fL: [FRONT[0], FRONT[1], -174, 9], kneeL: 28,
  hipR: [46, 3, 6], kneeR: 104, ankR: 4, ...TIGHT };

// frappe tenue à hauteur de hanche (Tuit tchagui lent) : même tronc et même tête que l'impact du Tuit corrigé, un peu moins penchés
const TUIT_BAS = { pel: [-192, 48, 0], sp: [-10, -8, -40], hd: [-20, -12, -75], w: 1, fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 28,
  hipR: [-24, 10, 12], kneeR: 12, ankR: 14, shL: [66, 10, 30], elL: 118, shR: [16, 12, 10], elR: 112 };

export const DRILLS = {
  d_pivot180: mk({
    id: 'd_pivot180', name: 'Pivot 180° tête d\'abord', fr: 'éducatif, demi-tour sur les plantes', dur: 3.2, strike: null, side: 'tour',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.35, e: 'l', ...LOOK },
      { ts: 0.95, e: 'io', ...BACKTURN },
      { ts: 1.75, e: 'l', ...BACKTURN },  // position tenue (2 s dans l'exercice)
      { ts: 2.2, e: 'l', ...LOOK, sp: [4, 0, 14], hd: [-2, 0, 50] },
      { ts: 2.75, e: 'io', ...G() },
      { ts: 3.2, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Tourne la tête vers ton épaule arrière, du côté où tu tournes, avant le reste du corps.', focus: ['tete'] },
      { from: 1, to: 2, name: 'Demi-tour sur les plantes', cue: 'Le tronc fait tourner, talons décollés : tu tournes sur l\'avant des pieds jusqu\'à mettre le dos vers la cible.', focus: ['appui', 'tete'] },
      { from: 2, to: 3, name: 'Arrêt stable', cue: 'Arrête-toi net, genoux fléchis, regard sur la cible par-dessus l\'épaule. Tiens 2 s.', focus: ['appui', 'tete'] },
      { from: 3, to: 6, name: 'Retour en garde', cue: 'Refais le demi-tour dans l\'autre sens, la tête toujours en premier.', focus: ['tete'] },
    ],
    ghosts: [0, 2], focusSide: { appui: [1, -1] },
  }),

  d_arme_tuit: mk({
    // critère s0_chamber : « Armé de tuit tchagui tenu 3 s, tibia parallèle au sol » (Lozo : tronc vertical, la tête voit la cible)
    id: 'd_arme_tuit', name: 'Armé de Tuit tchagui tenu', fr: 'éducatif, armé du coup de pied arrière', dur: 4.1, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.3, e: 'l', ...LOOK },
      { ts: 0.85, e: 'io', ...BACKTURN },
      { ts: 1.2, e: 'l', ...TRANS },                     // le poids passe devant, le pied arrière est encore posé
      { ts: 1.5, e: 'l', ...LIFT_TUIT },                 // le pied quitte le sol et frôle la jambe d'appui
      { ts: 1.8, e: 'io', ...ARME_TUIT },
      { ts: 2.8, e: 'l', ...ARME_TUIT, kneeL: 27 },      // armé tenu (3 s dans l'exercice)
      { ts: 3.3, e: 'io', ...BACKTURN, fR: [BACK[0], BACK[1], -165, 14, 'new'], kneeR: 22 },
      { ts: 3.82, e: 'io', ...G() },
      { ts: 4.1, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 2, name: 'Tête, puis demi-tour', cue: 'Le regard part en premier, puis tu pivotes sur la plante jusqu\'à tourner le dos à la cible.', focus: ['tete', 'appui'] },
      { from: 2, to: 5, name: 'L\'armé', cue: 'Le poids passe devant, puis le pied quitte le sol. Genou près de la jambe d\'appui, talon vers la cible, tibia parallèle au sol.', focus: ['genou', 'appui'] },
      { from: 5, to: 6, name: 'Tiens 3 s', cue: 'Tronc vertical, regard sur la cible par-dessus l\'épaule, pied d\'appui immobile. Compte à voix haute.', focus: ['genou', 'tete', 'appui'] },
      { from: 6, to: 9, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour.', focus: ['appui'] },
    ],
    ghosts: [0, 5], kneeLabel: 'Tibia à plat',
  }),

  d_arme_plante: mk({
    // « Armé tenu sur la plante » (exercice chamberball, étape 0) : armé de Tolyo tchagui (fiche §4, clé 0,30) sur la plante,
    // talon d'appui décollé (≈ 30°, est.) et déjà tourné ; retour par le même chemin.
    id: 'd_arme_plante', name: 'Armé de Tolyo tchagui sur la plante', fr: 'éducatif, armé tenu talon décollé', dur: 3.8, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.4, e: 'l', ...PUSH },
      { ts: 0.68, e: 'l', ...keyOf('tolyo', 3, { fL: [FRONT[0], FRONT[1], 12, 18] }) },
      { ts: 1.1, e: 'io', pel: [30, 0, 26], sp: [2, -4, 4], hd: [2, 2, -32], w: 1, fL: [FRONT[0], FRONT[1], 66, 30], kneeL: 22,
        hipR: [70, 52, 44], kneeR: 100, ankR: -45, toeR: -12, shL: [70, 16, 30], elL: 112, shR: [24, 14, 10], elR: 100 },
      { ts: 2.3, e: 'l', pel: [32, 0, 26], sp: [2, -4, 4], hd: [2, 2, -34], w: 1, fL: [FRONT[0], FRONT[1], 66, 30], kneeL: 23,
        hipR: [72, 52, 44], kneeR: 100, ankR: -45, toeR: -12, shL: [70, 16, 30], elL: 112, shR: [24, 14, 10], elR: 100 },
      { ts: 3.2, e: 'io', ...G({ pel: [-48, 4, 0], hd: [-4, 0, 42], w: 0.65, fL: [FRONT[0], FRONT[1], -26, 4], fR: [BACK[0], BACK[1], -58, 16, 'new'], kneeR: 22 }) },
      { ts: 3.8, e: 'io', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Le poids passe devant', cue: 'Charge la jambe avant : le talon arrière se lève, le pied ne décolle qu\'après.', focus: ['appui'] },
      { from: 1, to: 3, name: 'Armé et pivot ensemble', cue: 'Genou haut vers la cible, tibia à plat ; tu montes sur la plante et le talon d\'appui tourne.', focus: ['genou', 'appui'] },
      { from: 3, to: 4, name: 'Tiens sur la plante', cue: 'Talon d\'appui décollé, garde en haut, sans te pencher en arrière.', focus: ['appui', 'genou'] },
      { from: 4, to: 6, name: 'Retour en garde', cue: 'Repose le pied derrière, sans bruit.', focus: ['appui'] },
    ],
    ghosts: [0, 3],
  }),

  d_tuit_lent: mk({
    // Tuit tchagui lent et bas, décomposé (étape 1) : mêmes clés que le Tuit tchagui (fiche §2) mais frappe à hauteur de
    // hanche (hanche −24, bascule 48 : talon ≈ 0,85 m, vérifié sur le squelette) et arrêts marqués à l'armé et jambe tendue (« positions fixes », Lozo, Shaw).
    id: 'd_tuit_lent', name: 'Tuit tchagui lent et bas', fr: 'éducatif, coup de pied arrière décomposé', dur: 5.0, strike: 'talon', side: 'frappe',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.3, e: 'l', ...LOOK },
      { ts: 0.85, e: 'io', ...BACKTURN },
      { ts: 1.2, e: 'l', ...TRANS },
      { ts: 1.5, e: 'l', ...LIFT_TUIT },
      { ts: 1.8, e: 'io', ...ARME_TUIT },
      { ts: 2.4, e: 'l', ...ARME_TUIT, kneeL: 27 },
      { ts: 2.95, e: 'io', ...TUIT_BAS },
      { ts: 3.55, e: 'l', ...TUIT_BAS, kneeL: 29 },
      { ts: 3.95, e: 'io', ...ARME_TUIT },
      { ts: 4.42, e: 'io', ...BACKTURN, fR: [BACK[0], BACK[1], -165, 14, 'new'], kneeR: 22 },
      { ts: 5.0, e: 'io', ...G() },
    ],
    phases: [
      { from: 0, to: 2, name: 'Tête, puis demi-tour', cue: 'Le regard part en premier ; tu tournes sur la plante sans réajuster le pied avant.', focus: ['tete', 'appui'] },
      { from: 2, to: 6, name: 'Armé, arrêt 1 s', cue: 'Genou près de la jambe d\'appui, talon vers la cible. Arrête-toi : tu es stable ?', focus: ['genou', 'appui'] },
      { from: 6, to: 8, name: 'La frappe, arrêt 1 s', cue: 'Pousse le talon en ligne droite, à hauteur de hanche. Orteils vers le sol. Tiens.', focus: ['pied', 'tete'] },
      { from: 8, to: 9, name: 'Le ré-armé', cue: 'Ramène le talon vers la fesse avant de reposer le pied.', focus: ['genou'] },
      { from: 9, to: 11, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour.', focus: ['appui'] },
    ],
    ghosts: [0, 5, 7], impact: 7, trace: [5, 9],
  }),

  /* ---------- Momdolyo tchagui (fiche §3) ---------- */
  momdolyo: mk({
    // 1,5 s ; jambe droite ; le pied d'appui (gauche) pivote sur la plante pendant tout le tour ; retour par le tour complet.
    // Lot Corée (23/12/2026), correction de sources-coree.md §4.4 : impact à −232 de lacet du bassin (avant : −282).
    // À −282, la jambe passait devant le plan du corps (hanche trop fléchie). Essai de la proposition de la fiche
    // (hanche 0 à 20 de flexion, abduction 50-60, tronc incliné 30-50, lacet −225/−240) : avec une flexion de 0 à 20,
    // le talon passe 30 à 60 cm à droite de la ligne de la cible à −232 (mesuré). Pour qu'il croise la ligne à −232,
    // la jambe doit partir vers l'ARRIÈRE et le côté : hanche en extension (−40), abduction 42, bassin basculé en avant
    // (+28) et sur le côté (+20), tronc +10 : inclinaison totale du tronc ≈ 35°, loin de la cible (« inclinaison
    // profonde » [KURZ-hook], « le tronc fait tourner » [HWANG15]). Talon sur la ligne de la cible à l'impact (écart
    // < 5 cm), à ≈ 1 m (ventre). Pied d'appui −198 : talon d'appui à 18° de la cible (avant : 56°).
    // Hanche −40 : ramenée à −35 par la limite articulaire du moteur, donc écrite −35 (23/12/2026).
    // Hauteur : ventre, pas la tête (étape 1 : « jambe basse ») ; le talon sort à droite, monte, traverse la ligne puis repart à gauche.
    // Action de la jambe (retour de Jonas, 23/12/2026, « jambe trop droite » ; sources-coree.md, « Action de la jambe du
    // Momdolyo et du 540 momdolyo ») : avant, genou 44-46 puis 6 à l'impact (jambe tendue qui balaie). Maintenant : armé
    // genou plié (70) [NAMU-hoe], genou encore plié en montant (60), extension à côté de la cible (10) [NBT, KURZ-hook],
    // fouet : genou déjà plié à l'impact (28) [KKI11, W89], puis talon vers la fesse (110) [KURZ-hook]. Valeurs estimées.
    id: 'momdolyo', name: 'Momdolyo tchagui', ko: '뒤후려차기', fr: 'coup de pied retourné circulaire', dur: 1.72, strike: 'talon', side: 'frappe',
    keys: [
      { ts: 0, e: 'l', ...G() },
      // pivot du pied avant, la tête tourne la première (0,19 ; cou −70 à −90 [KURZ-hook, W89])
      // les épaules puis le bassin suivent ; le bras du côté du tour s'ouvre (est.)
      { ts: 0.24, e: 'l', ...G({ pel: [-88, 5, 0], sp: [4, 0, -18], hd: [-2, 0, -40], w: 0.6, fL: [FRONT[0], FRONT[1], -104, 14], fR: [BACK[0], BACK[1], -88, 24], kneeL: 24,
        shL: [54, 12, 32], elL: 114, shR: [34, 34, 10], elR: 96 }) },
      // fin de la poussée : ≈ 86 % du poids sur l'appui, pied arrière encore posé sur la plante (est.)
      { ts: 0.41, e: 'l', ...TRANS, pel: [-122, -2, 0], sp: [2, 0, -26], hd: [0, 0, -72], w: 0.82, fL: [FRONT[0], FRONT[1], -142, 14], fR: [BACK[0], BACK[1], -124, 34] },
      // le pied droit a décollé, genou qui se plie (armé : 80) [NAMU-hoe : « genou plié, levé à 45° »]
      { ts: 0.575, e: 'l', pel: [-146, 10, 4], sp: [4, 3, -26], hd: [2, -2, -74], w: 1, fL: [FRONT[0], FRONT[1], -156, 16], kneeL: 28,
        hipR: [58, 20, 0], kneeR: 80, ankR: 0, ...TIGHT },
      // montée de la jambe vers le côté et l'arrière, genou encore plié (60) ; le tronc commence à se pencher loin de la cible
      { ts: 0.675, e: 'l', pel: [-178, 12, 14], sp: [2, 7, -28], hd: [2, -8, -74], w: 1, fL: [FRONT[0], FRONT[1], -168, 16], kneeL: 27,
        hipR: [10, 44, 0], kneeR: 60, ankR: 4, ...TIGHT },
      // extension : la jambe se tend sur le côté, le pied passe à côté de la cible (genou 10) [NBT, KURZ-hook, DAREBEE]
      { ts: 0.765, e: 'l', ek: 'i', pel: [-209, 22, 18], sp: [1, 9, -31], hd: [4, -14, -75], w: 1, fL: [FRONT[0], FRONT[1], -186, 15], kneeL: 26,
        hipR: [-22, 44, 0], kneeR: 10, ankR: 4, shL: [56, 16, 35], elL: 118, shR: [14, 26, 10], elR: 86 },
      // impact (0,82) : bassin −228 (sources-coree.md §4.4 : −225/−240) ; le fouet : genou qui se plie déjà (28 ; 3-35 [W89] ;
      // flexion du genou juste avant l'impact [KKI11]) ; hanche −35 (extension, limite), abduction 36 ; tronc penché loin de la
      // cible ; épaules 32 en avance sur le bassin et tête par-dessus l'épaule : regard à ≈ 35° de la cible (avant : 47°).
      { ts: 0.825, e: 'l', pel: [-228, 24, 18], sp: [0, 10, -32], hd: [6, -16, -75], w: 1, fL: [FRONT[0], FRONT[1], -198, 14], kneeL: 25,
        hipR: [-35, 36, 0], kneeR: 28, ankR: 4, shL: [60, 18, 35], elL: 116, shR: [0, 30, 0], elR: 62 },
      // crochet : le talon file vers la fesse (genou 110) [KURZ-hook], le tronc se redresse
      { ts: 0.97, e: 'l', ek: 'o', pel: [-292, 10, 10], sp: [2, 6, -12], hd: [2, -10, -52], w: 1, fL: [FRONT[0], FRONT[1], -252, 14], kneeL: 26,
        hipR: [-6, 32, 0], kneeR: 110, ankR: 6, ...TIGHT },
      // fin du tour, le genou redescend sous le bassin (est.)
      { ts: 1.16, e: 'l', pel: [-362, 6, 2], sp: [4, 0, 2], hd: [-2, 0, 0], w: 1, fL: [FRONT[0], FRONT[1], -330, 12], kneeL: 26,
        hipR: [6, 18, 0], kneeR: 70, ankR: 0, ...TIGHT },
      // pied posé derrière après le tour complet, plante puis talon
      { ts: 1.4, e: 'l', ...G({ pel: [-410, 5, 0], hd: [-4, 0, 46], w: 0.62, fL: [FRONT[0], FRONT[1], -384, 6], fR: [BACK[0], BACK[1], -424, 20, 'new'], kneeL: 24, kneeR: 24 }) },
      { ts: 1.72, e: 'io', ...G({ pel: [-420, 4, 0], fL: [FRONT[0], FRONT[1], -390, 4], fR: [BACK[0], BACK[1], -430, 12] }) },
    ],
    phases: [
      { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Repère la cible et tourne la tête vers ton épaule arrière avant les épaules et les hanches.', focus: ['tete'] },
      { from: 1, to: 4, name: 'Pivot et armé', cue: 'Pivote sur la plante, pied d\'appui relâché : c\'est le tronc qui fait tourner. La jambe monte genou plié, sur le côté et vers l\'arrière.', focus: ['appui', 'genou', 'tete'] },
      { from: 4, to: 5, name: 'Extension', cue: 'La jambe se tend sur le côté, le tronc se penche loin de la cible : le pied passe un peu à côté de la cible.', focus: ['genou', 'hanche'] },
      { from: 5, to: 6, name: 'Le fouet', cue: 'Le talon traverse la cible à hauteur de ventre et le genou se plie déjà : tu accroches la cible avec le talon. Talon d\'appui tourné vers la cible.', focus: ['pied', 'genou'] },
      { from: 6, to: 7, name: 'Le talon vers la fesse', cue: 'Continue de plier le genou : le talon file vers la fesse.', focus: ['genou'] },
      { from: 7, to: 10, name: 'Retour en garde', cue: 'Finis le tour et repose le pied derrière, garde haute.', focus: ['appui'] },
    ],
    ghosts: [0, 3, 5, 6, 7], impact: 6, trace: [4, 7],
  }),

  /* ---------- étape 2 : genou d'élan, sauts tournés (phase aérienne) ---------- */
  d_elan_pointe: mk({
    // variante sans impact (parcours, étape 2) : « même geste de bras ; le pied d'appui monte seulement sur la pointe »
    id: 'd_elan_pointe', name: 'Genou d\'élan sur la pointe', fr: 'éducatif sans impact, sans décoller', dur: 2.8, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.45, e: 'io', ...G({ kneeL: 36, kneeR: 30, w: 0.7, ...ARMS_BACK, pel: [-56, 10, 0], sp: [10, 0, 4] }) },
      // genou droit haut et serré devant (hanche 100-110, genou 90-110 [NS]) ; plante gauche, talon 35° (est.) ; bras en haut
      { ts: 0.66, e: 'l', ...PUSH, ...ARMS_MID, hd: [-2, 0, 22] },   // le poids passe devant, puis le pied décolle
      { ts: 0.98, e: 'l', pel: [-40, 2, 0], sp: [0, 0, 0], hd: [-2, 0, 30], w: 1, fL: [FRONT[0], FRONT[1], -26, 36], kneeL: 6,
        hipR: [104, 4, 10], kneeR: 104, ankR: -20, ...ARMS_UP },
      // les bras se serrent (pour tourner) en gardant le genou
      { ts: 1.45, e: 'l', pel: [-42, 2, 0], sp: [2, 0, -4], hd: [-2, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 34], kneeL: 8,
        hipR: [104, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 2.05, e: 'io', ...G({ w: 0.6, fR: [BACK[0], BACK[1], -70, 12, 'new'], kneeL: 24, kneeR: 24 }) },
      { ts: 2.8, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Prépare', cue: 'Genoux fléchis, bras qui partent vers l\'arrière.', focus: ['genou'] },
      { from: 1, to: 3, name: 'Genou d\'élan', cue: 'Le genou d\'élan monte haut et devant ; tu montes sur la pointe du pied d\'appui, bras vers le haut. Sans décoller.', focus: ['genou', 'appui'] },
      { from: 3, to: 4, name: 'Bras serrés', cue: 'Serre les bras contre toi, comme pour tourner. Tiens 1 s.', focus: ['appui'] },
      { from: 4, to: 6, name: 'Repose', cue: 'Repose le pied derrière, en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 3], kneeLabel: 'Genou d\'élan',
  }),

  d_elan_saut: mk({
    // Genou d'élan sauté, bras lancés puis serrés (parcours étape 2, Enkamp) : petit saut vertical sur la jambe gauche,
    // vol 0,32 s -> +0,12 m (h = g·t²/8, fiche §0) ; réception sur la même jambe, plante puis talon, genou fléchi (est. 30-40).
    id: 'd_elan_saut', name: 'Genou d\'élan sauté', fr: 'éducatif, saut sur place', dur: 2.8, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.45, e: 'io', ...G({ kneeL: 40, kneeR: 32, w: 0.75, ...ARMS_BACK, pel: [-56, 12, 0], sp: [10, 0, 4] }) },
      // poussée : le poids passe sur la jambe d'appui, les bras montent (étalé sur 0,36 s)
      { ts: 0.63, e: 'l', ...PUSH, kneeL: 34, ...ARMS_MID, hd: [-2, 0, 24] },
      // décollage : jambe d'appui tendue, sur la plante ; genou d'élan qui monte, bras vers le haut
      { ts: 0.82, e: 'l', pel: [-44, 2, 0], sp: [0, 0, 0], hd: [-2, 0, 30], w: 1, fL: [FRONT[0], FRONT[1], -26, 34], kneeL: 7,
        hipR: [70, 4, 10], kneeR: 96, ankR: -20, ...ARMS_UP },
      { ts: 0.98, e: 'l', air: true, pel: [-42, 2, 0], sp: [2, 0, -2], hd: [-2, 0, 32], kneeL: 10, hipL: [8, 2, 0], ankL: -34,
        hipR: [106, 4, 10], kneeR: 106, ankR: -20, shL: [88, 14, 18], elL: 92, shR: [88, 14, 18], elR: 92 },
      // réception sur la plante gauche, pointe tendue (cheville ≈ 35 [RYU20]), genou presque tendu puis qui amortit
      // (bassin et tronc inclinés de 5° vers la jambe d'appui : la hanche revient au-dessus du pied, genou dans l'axe du pied, fiche §4.1)
      { ts: 1.14, e: 'l', pel: [-42, 4, 6], sp: [2, 5, -4], hd: [-2, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 40, 'new'], kneeL: 18,
        hipR: [100, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 1.34, e: 'o', pel: [-44, 8, 6], sp: [6, 5, -4], hd: [-4, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 0], kneeL: 40,
        hipR: [96, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 1.84, e: 'l', pel: [-44, 6, 5], sp: [4, 5, -4], hd: [-4, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 0], kneeL: 30,
        hipR: [94, 4, 10], kneeR: 104, ankR: -20, ...TIGHT },
      { ts: 2.38, e: 'io', ...G({ pel: [-58, 4, 3], w: 0.72, fR: [BACK[0], BACK[1], -70, 14, 'new'], kneeL: 24, kneeR: 24 }) },
      { ts: 2.8, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Flexion', cue: 'Descends avant de sauter : plie bien la jambe d\'appui, bras vers l\'arrière.', focus: ['genou'] },
      { from: 1, to: 4, name: 'Genou d\'élan et décollage', cue: 'Le genou d\'élan monte haut et devant, les bras partent vers le haut : tu décolles de quelques centimètres.', focus: ['genou', 'tete'] },
      { from: 4, to: 6, name: 'Réception', cue: 'Plante puis talon, genou fléchi dans l\'axe du pied, sans bruit. Bras serrés.', focus: ['appui'] },
      { from: 6, to: 9, name: 'Tiens, puis repose', cue: 'Tiens 1 s sur une jambe, puis repose le pied derrière en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 4], kneeLabel: 'Genou d\'élan', air: [3, 5], land: 5,
  }),
};

// Saut sur place avec demi-tour ou tour complet, sans frappe (parcours étape 2 : « sauts tournés 90° -> 360° », Chou & Link ;
// réception tenue 2 s, genoux fléchis [Enkamp]). Rotation vers la droite (vers la jambe arrière, comme le Tuit et le Momdolyo).
// Départ en GARDE DE COMBAT (corrections du 23/12/2026 ; avant : pieds parallèles face à la cible) : on saute depuis la garde
// et on retombe en garde. 360 : même garde, mêmes places. 180 : la garde tourne d'un demi-tour autour de l'aplomb du bassin
// (le pied avant se pose à la place du pied arrière et inversement) : dos au point de départ, au même endroit.
// Vol : 180° = 0,34 s (+0,14 m), 360° = 0,44 s (+0,24 m) par h = g·t²/8 (fiche §0 ; ordre de grandeur des sautés, §7 et §9).
const GA = GUARD.pel[0];                                        // lacet du bassin en garde (−60)
// centre du demi-tour : aplomb du bassin en garde (mesuré sur le squelette : x 0,057, z −0,080 ; le bassin n'est pas au
// milieu des pieds) : le bassin retombe au même endroit (saut « sur place »)
const MID = [0.057, -0.080];
// garde tournée de −deg (vers la droite) : 360 -> mêmes places ; 180 -> pieds échangés autour du milieu
function guardTurned(deg, heel = null) {
  const half = deg % 360 !== 0, o = -deg;
  const pl = (P, yaw, h) => [half ? 2 * MID[0] - P[0] : P[0], half ? 2 * MID[1] - P[1] : P[1], yaw + o, heel ?? h];
  return { pel: [GA + o, GUARD.pel[1], 0], fL: pl(FRONT, GUARD.fL[2], GUARD.fL[3]), fR: pl(BACK, GUARD.fR[2], GUARD.fR[3]) };
}
// angles des jambes en garde (mesurés sur le squelette, convention de la fiche) : pour que les jambes soient déjà
// écartées en garde avant de toucher le sol
const LEGS_G = (dk = 0) => ({ hipL: [19, 15, -34], kneeL: 20 + dk, hipR: [11, 14, -15], kneeR: 29 + dk });
function spinJump(id, deg, name, extra) {
  const fly = deg >= 360 ? 0.44 : 0.34, t0 = 0.76, t1 = t0 + fly;
  const pre = -22;                                       // rotation déjà lancée au sol, sur les plantes (est.)
  const yawAt = f => GA + pre + (-deg - pre) * f;        // lacet du bassin en l'air
  const L = guardTurned(deg), o = GA - deg;
  const at = (heel, o2) => ({ ...G(), pel: [o + (o2.late || 0), o2.tilt ?? 4, 0], fL: [L.fL[0], L.fL[1], L.fL[2], heel, ...(o2.nw ? ['new'] : [])],
    fR: [L.fR[0], L.fR[1], L.fR[2], heel + (heel > 20 ? 4 : 8), ...(o2.nw ? ['new'] : [])], ...o2.k });
  const air = (f, o2) => ({ air: true, pel: [yawAt(f), 4, 0], sp: [2, 0, -10], hd: [-2, 0, 34], ...TIGHT, ...o2 });
  const keys = [
    { ts: 0, e: 'l', ...G() },
    // flexion d'impulsion en garde : genoux 50 (est.), bras vers l'arrière, la tête tourne déjà vers l'épaule arrière
    { ts: 0.4, e: 'io', ...G({ kneeL: 50, kneeR: 50, pel: [GA, 20, 0], sp: [14, 0, 0], hd: [-6, 0, 20], ...ARMS_BACK }) },
    // décollage : jambes tendues, sur les plantes ; bras lancés vers le haut ; le bassin et les pieds ont commencé à tourner
    { ts: t0, e: 'l', ek: 'i', ...G({ pel: [GA + pre, 2, 0], sp: [0, 0, -12], hd: [-2, 0, 18], kneeL: 10, kneeR: 10,
      fL: [FRONT[0], FRONT[1], GUARD.fL[2] - 14, 28], fR: [BACK[0], BACK[1], GUARD.fR[2] - 14, 30], ...ARMS_UP }) },
    // en l'air : bras serrés pour tourner [van Roon] ; jambes un peu groupées, puis déjà en garde avant de toucher le sol
    air(0.3, { ts: t0 + fly * 0.3, kneeL: 30, kneeR: 30, hipL: [25, 10, -16], hipR: [20, 10, -8], ankL: -20, ankR: -20 }),
    air(0.66, { ts: t0 + fly * 0.66, ...LEGS_G(6), ankL: -34, ankR: -34 }),
    // contact : plantes d'abord, pointes tendues (cheville ≈ 35 [RYU20]), genoux 20, en garde
    { ts: t1, e: 'l', ...at(36, { nw: true, late: 2, k: { sp: [4, 0, -2], kneeL: 20, kneeR: 20, ...TIGHT } }) },
    // amorti : talons posés, genoux 50, bassin en arrière, garde
    { ts: t1 + 0.16, e: 'o', ...at(2, { tilt: 18, k: { sp: [12, 0, 0], kneeL: 50, kneeR: 50 } }) },
    // réception tenue (2 s dans l'exercice ; 0,8 s ici)
    { ts: t1 + 0.96, e: 'l', ...at(2, { tilt: 16, k: { sp: [10, 0, 0], kneeL: 46, kneeR: 46 } }) },
    { ts: t1 + 1.4, e: 'io', ...at(4, { k: {} }) },
  ];
  const d = {
    id, name, fr: 'éducatif, saut sur place sans frappe, depuis la garde', dur: t1 + 1.4, strike: null, side: 'tour', air: [2, 5], land: 5, turn: deg, pre,
    keys,
    phases: [
      { from: 0, to: 1, name: 'Flexion et regard', cue: 'En garde, descends avant de sauter : genoux bien fléchis, bras vers l\'arrière ; la tête tourne déjà vers l\'épaule du côté où tu tournes.', focus: ['tete', 'genou'] },
      { from: 1, to: 2, name: 'Décollage', cue: 'Pousse le sol avec les deux pieds, bras lancés vers le haut.', focus: ['appui'] },
      { from: 2, to: 5, name: deg >= 360 ? 'Le tour en l\'air' : 'Le demi-tour en l\'air', cue: 'Serre les bras contre toi pour tourner ; la tête arrive la première.', focus: ['tete'] },
      { from: 5, to: 7, name: 'Réception', cue: 'Plantes puis talons, sur les deux pieds, en garde, genoux fléchis dans l\'axe des pieds, sans bruit.', focus: ['appui', 'genou'] },
      { from: 7, to: 8, name: 'Tiens 2 s', cue: deg >= 360 ? 'Tu retombes en garde, face au même point. Tiens sans faire de pas, puis remonte.' : 'Dos à ton point de départ, en garde. Tiens sans faire de pas, puis remonte.', focus: ['appui'] },
    ],
    ghosts: [0, 2, 5], focusSide: { appui: [1, -1] }, kneeLabel: 'Genoux fléchis',
  };
  if (extra) extra(d, { o, L, at });
  return mk(d);
}
DRILLS.d_saut180 = spinJump('d_saut180', 180, 'Saut 180° sans frappe');
DRILLS.d_saut360 = spinJump('d_saut360', 360, 'Saut 360° sans frappe');
// Saut 180° puis armé de Tuit tchagui (étape 5, Berlow : réception sur deux pieds, puis l'armé) : après l'amorti,
// le pied droit se lève en armé (tibia à plat, talon vers la cible qui est maintenant derrière), tenu, puis reposé.
DRILLS.d_saut180_arme = spinJump('d_saut180_arme', 180, 'Saut 180° puis armé de Tuit tchagui', (d, { o, L, at }) => {
  const k = d.keys, T = k[6].ts;
  const fl = [L.fL[0], L.fL[1], L.fL[2], 2];
  k.length = 7;
  // le poids passe sur le pied gauche, qui pivote sur la plante jusqu'au talon vers la cible (−186) ; la tête cherche la cible
  // par-dessus l'épaule ; la jambe droite arme (tibia à plat, talon vers la cible)
  k.push(
    { ts: T + 0.45, e: 'io', ...at(14, { tilt: 10, k: { sp: [4, 0, -26], hd: [0, 0, -74], kneeL: 30, kneeR: 30, w: 0.93, ...TIGHT } }), fR: [L.fR[0], L.fR[1], L.fR[2], 22] },
    { ts: T + 0.85, e: 'io', pel: [-186, 12, 0], sp: [0, 0, -38], hd: [2, 0, -75], w: 1, fL: [fl[0], fl[1], -186, 8], kneeL: 28, ...ARME_TUIT_LEG, ...TIGHT },
    { ts: T + 1.75, e: 'l', pel: [-186, 12, 0], sp: [0, 0, -38], hd: [2, 0, -75], w: 1, fL: [fl[0], fl[1], -186, 8], kneeL: 29, ...ARME_TUIT_LEG, ...TIGHT },
    { ts: T + 2.2, e: 'io', ...at(6, { k: { hd: [-2, 0, 10], kneeL: 20, kneeR: 20 } }), fL: [fl[0], fl[1], L.fL[2], 6], fR: [L.fR[0], L.fR[1], L.fR[2], 14, 'new'] },
    { ts: T + 2.6, e: 'l', ...at(4, { k: {} }) },
  );
  d.dur = T + 2.6;
  d.fr = 'éducatif, saut puis armé du coup de pied arrière'; d.side = 'tourarme';
  d.phases = d.phases.slice(0, 4).concat([
    { from: 6, to: 7, name: 'Regard sur la cible', cue: 'Sur les deux pieds, regarde la cible par-dessus l\'épaule, du côté où tu as tourné.', focus: ['tete'] },
    { from: 7, to: 9, name: 'Armé de Tuit tchagui', cue: 'Genou près de la jambe d\'appui, talon vers la cible, tibia à plat. Tiens 2 s.', focus: ['genou', 'appui'] },
    { from: 9, to: 11, name: 'Repose', cue: 'Repose le pied, garde haute.', focus: ['appui'] },
  ]);
  d.phases[3] = { ...d.phases[3], to: 6 };
  d.ghosts = [0, 5, 8]; d.kneeLabel = null;
});

/* ---------- étape 3 : genou d'élan + changement de jambe en l'air ---------- */
// Fiche §8 (Tuyo tolyo tchagui, version retenue) sans la frappe : genou d'élan droit, saut sur le pied gauche, en l'air la
// droite descend et la gauche monte en armé ; réception sur la jambe d'élan (droite), genou fléchi ; le pied gauche se pose
// devant (garde). Vol 0,30 s -> +0,11 m (version basse de la fiche).
DRILLS.d_changement = mk({
  id: 'd_changement', name: 'Genou d\'élan et changement de jambe', fr: 'éducatif, saut bas avec changement de jambe', dur: 3.7, strike: null, side: 'elan',
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.42, e: 'io', ...G({ kneeL: 40, kneeR: 32, w: 0.75, ...ARMS_BACK, pel: [-56, 12, 0], sp: [10, 0, 4] }) },
    { ts: 0.6, e: 'l', ...PUSH, pel: [-48, 2, 0], hd: [-2, 0, 32], kneeL: 34, ...ARMS_MID },   // le poids passe devant, bras qui montent
    { ts: 0.78, e: 'l', pel: [-60, 2, 0], sp: [0, 0, 0], hd: [-2, 0, 50], w: 1, fL: [FRONT[0], FRONT[1], -30, 32], kneeL: 7,
      hipR: [72, 4, 10], kneeR: 96, ankR: -20, ...ARMS_UP },
    { ts: 0.89, e: 'l', air: true, pel: [-62, 2, 0], sp: [2, 0, 0], hd: [-2, 0, 50], kneeL: 30, hipL: [30, 6, 0], ankL: -24,
      hipR: [70, 4, 6], kneeR: 80, ankR: -16, ...TIGHT },
    // changement : la gauche monte en armé (hanche 80, genou 100, abd 30, fiche §8), la droite descend (hanche 40)
    { ts: 1.0, e: 'l', air: true, pel: [-66, 2, 0], sp: [2, 0, 0], hd: [-2, 0, 52], kneeL: 100, hipL: [78, 26, 10], ankL: -30,
      hipR: [30, 4, 4], kneeR: 30, ankR: -22, ...TIGHT },
    // réception sur la jambe d'élan (droite), plante puis talon, genou fléchi
    // (bassin et tronc inclinés de 5° vers la jambe d'appui : genou dans l'axe du pied à l'amorti, fiche §4.1)
    { ts: 1.11, e: 'l', pel: [-68, 4, -5], sp: [2, -5, 0], hd: [-2, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 40, 'new'], kneeR: 18,
      kneeL: 102, hipL: [80, 28, 10], ankL: -30, ...TIGHT },
    { ts: 1.31, e: 'o', pel: [-68, 10, -5], sp: [6, -5, 0], hd: [-2, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 0], kneeR: 40,
      kneeL: 102, hipL: [78, 28, 10], ankL: -30, ...TIGHT },
    // armé de la jambe gauche tenu (pour le Tuyo tolyo tchagui gauche)
    { ts: 2.05, e: 'l', pel: [-68, 8, -5], sp: [4, -5, 0], hd: [-2, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 0], kneeR: 32,
      kneeL: 100, hipL: [76, 28, 10], ankL: -30, ...TIGHT },
    // le pied armé se pose devant, puis le pied d'élan recule à sa place de garde : on finit là où on a commencé (sur place)
    { ts: 2.52, e: 'io', ...G({ pel: [-62, 4, 0], hd: [-4, 0, 50], w: 0.45, kneeL: 22, kneeR: 22, fR: [-0.04, 0.06, -64, 10], fL: [FRONT[0], FRONT[1], -30, 4, 'new'] }) },
    { ts: 2.78, e: 'l', ...G({ pel: [-58, 3, 0], w: 1, kneeL: 26, kneeR: 28, fL: [FRONT[0], FRONT[1], -30, 16], fR: [-0.04, 0.06, -64, 26] }) },   // le poids passe devant
    { ts: 3.0, e: 'l', ...G({ pel: [-60, 4, 0], hd: [-4, 0, 52], w: 1, kneeL: 24, fL: [FRONT[0], FRONT[1], -30, 4], fR: undefined, hipR: [18, 4, 4], kneeR: 40, ankR: -10 }) },
    { ts: 3.32, e: 'io', ...G({ w: 0.6, kneeL: 22, kneeR: 22, fL: [FRONT[0], FRONT[1], -30, 4], fR: [BACK[0], BACK[1], -70, 12, 'new'] }) },
    { ts: 3.7, e: 'l', ...G() },
  ],
  phases: [
    { from: 0, to: 1, name: 'Flexion', cue: 'Descends avant de sauter : plie bien la jambe avant, bras vers l\'arrière.', focus: ['genou'] },
    { from: 1, to: 3, name: 'Genou d\'élan', cue: 'Le genou d\'élan (jambe arrière) monte haut et devant, tu décolles sur le pied avant.', focus: ['genou'] },
    { from: 3, to: 5, name: 'Changement en l\'air', cue: 'La jambe d\'élan descend, l\'autre jambe monte en armé : genou haut, tibia à plat.', focus: ['genou'], knee: 1 },
    { from: 5, to: 7, name: 'Réception sur la jambe d\'élan', cue: 'Tu retombes sur le pied de la jambe d\'élan, plante puis talon, genou fléchi dans l\'axe du pied. Garde l\'armé.', focus: ['appui', 'genou'], knee: 1 },
    { from: 7, to: 11, name: 'Tiens, puis reviens en garde', cue: 'Tiens 1 s, pose le pied armé devant toi, puis recule l\'autre pied : tu finis en garde, au même endroit.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 5], air: [3, 6], land: 6, kneeLabel: 'Genou', focusSide: { appui: [1, -1] },
});

/* ---------- étape 4 : tour sur la plante, genou d'élan serré (partie au sol du 360 tolyo tchagui, sans saut) ---------- */
// Fiche §7 : pied avant planté, on tourne vers la jambe arrière sur la plante, genou arrière haut et serré [NS],
// bras serrés [WH], regard qui repère la cible le plus longtemps possible [NS]. Tour complet lent sur une jambe
// (« rotation serrée : la jambe d'élan passe au centre, pas en grand cercle », MartialTalk, van Roon), sans saut.
DRILLS.d_tour_genou = mk({
  id: 'd_tour_genou', name: 'Tour sur la plante, genou serré', fr: 'éducatif, rotation serrée sans saut', dur: 3.4, strike: null, side: 'tour',
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.25, e: 'l', ...G({ pel: [-78, 5, 0], sp: [4, 0, -14], hd: [-2, 0, -10], w: 0.6, fL: [FRONT[0], FRONT[1], -62, 14], fR: [BACK[0], BACK[1], -78, 20], kneeL: 25, shL: [54, 12, 32], elL: 114, shR: [34, 30, 14], elR: 104 }) },
    // le poids passe sur la plante de l'appui, le pied arrière est encore posé
    { ts: 0.48, e: 'l', ...G({ pel: [-110, 2, 0], sp: [2, 0, -18], hd: [-2, 0, -44], w: 0.88, fL: [FRONT[0], FRONT[1], -98, 24], fR: [BACK[0], BACK[1], -104, 34], kneeL: 26, ...TIGHT }) },
    { ts: 0.86, e: 'l', pel: [-176, 4, 0], sp: [2, 0, -18], hd: [-2, 0, -70], w: 1, fL: [FRONT[0], FRONT[1], -150, 30], kneeL: 16,
      hipR: [100, -4, 10], kneeR: 110, ankR: -20, ...TIGHT },
    { ts: 1.3, e: 'l', pel: [-275, 4, 0], sp: [2, 0, -14], hd: [-2, 0, -60], w: 1, fL: [FRONT[0], FRONT[1], -245, 30], kneeL: 16,
      hipR: [104, -6, 10], kneeR: 112, ankR: -20, ...TIGHT },
    { ts: 1.85, e: 'l', pel: [-375, 4, 0], sp: [2, 0, 0], hd: [-2, 0, -8], w: 1, fL: [FRONT[0], FRONT[1], -345, 30], kneeL: 16,
      hipR: [104, -6, 10], kneeR: 112, ankR: -20, ...TIGHT },
    { ts: 2.25, e: 'o', pel: [-410, 4, 0], sp: [2, 0, 4], hd: [-4, 0, 40], w: 1, fL: [FRONT[0], FRONT[1], -385, 20], kneeL: 20,
      hipR: [96, -4, 10], kneeR: 110, ankR: -20, shL: [62, 18, 20], elL: 105, shR: [38, 16, 28], elR: 118 },
    { ts: 2.85, e: 'io', ...G({ pel: [-420, 4, 0], w: 0.6, fL: [FRONT[0], FRONT[1], -390, 6], fR: [BACK[0], BACK[1], -430, 12, 'new'], kneeR: 22 }) },
    { ts: 3.4, e: 'l', ...G({ pel: [-420, 4, 0], fL: [FRONT[0], FRONT[1], -390, 4], fR: [BACK[0], BACK[1], -430, 12] }) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'La tête tourne vers ton épaule arrière, le pied avant pivote sur la plante.', focus: ['tete', 'appui'] },
    { from: 1, to: 3, name: 'Genou d\'élan serré', cue: 'Le genou d\'élan (jambe arrière) monte haut et près du corps, bras serrés.', focus: ['genou', 'appui'] },
    { from: 3, to: 5, name: 'Le tour sur la plante', cue: 'Le tronc fait tourner, pas les jambes : tu tournes sur l\'avant du pied d\'appui, talon décollé, la jambe d\'élan reste au centre.', focus: ['appui', 'genou'] },
    { from: 5, to: 6, name: 'Retrouve la cible', cue: 'La tête retrouve la cible avant la fin du tour.', focus: ['tete'] },
    { from: 6, to: 8, name: 'Retour en garde', cue: 'Repose le pied derrière, garde haute.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 4, 5], kneeLabel: 'Genou d\'élan',
});

/* ---------- lot Corée : sautillé sur place (제자리 딛기) puis Tolyo tchagui de la jambe arrière ---------- */
// [LEE-SONG19] (sources-coree.md §2.3) : avec la jambe arrière, le coup est plus fort après un sautillé sur place.
// Deux petits rebonds de garde, talons qui décollent à peine, sans quitter le sol (même geste que la variante « talons
// levés » proposée par les auteurs) ; puis le Tolyo tchagui de kicks.js, tel quel, enchaîné sans pause.
DRILLS.d_sautille_tolyo = (() => {
  const T = BASE.tolyo, T0 = 0.9, N = 6;
  const up = { kneeL: 16, kneeR: 16, fL: [FRONT[0], FRONT[1], -30, 14], fR: [BACK[0], BACK[1], -70, 24] };
  const down = { kneeL: 28, kneeR: 28, fL: [FRONT[0], FRONT[1], -30, 3], fR: [BACK[0], BACK[1], -70, 9] };
  const keys = [
    { ts: 0, e: 'l', ...G() }, { ts: 0.15, e: 'l', ...G(down) }, { ts: 0.3, e: 'l', ...G(up) },
    { ts: 0.45, e: 'l', ...G(down) }, { ts: 0.6, e: 'l', ...G(up) }, { ts: 0.75, e: 'l', ...G(down) },
    ...T.keys.map(({ t, ...k }) => ({ ...k, ts: +(T0 + t * T.dur).toFixed(4) })),
  ];
  return mk({
    id: 'd_sautille_tolyo', name: 'Rebonds sur place puis Tolyo tchagui', ko: '제자리 딛기, 돌려차기', fr: 'éducatif, sautillé sur place puis coup de pied circulaire', dur: +(T0 + T.dur).toFixed(4),
    strike: T.strike, side: 'frappe', keys,
    phases: [
      { from: 0, to: N, name: 'Les rebonds sur place', cue: 'Deux petits rebonds en garde, talons qui décollent à peine, en souplesse, sans avancer.', focus: ['appui'] },
      ...T.phases.map(ph => ({ ...ph, from: ph.from + N, to: ph.to + N })),
    ],
    ghosts: [0, ...T.ghosts.slice(1).map(i => i + N)], impact: T.impact + N, trace: T.trace.map(i => i + N),
  });
})();

/* ---------- réception sur une jambe (28/12/2026) : pas tenu, petit saut de deux pieds vers un, puis avec quart de tour ---------- */
// [RYU20], [PARK24] : genou et hanche fléchis, plante puis talon. [ANG18] (cheville instable, 4 semaines) : se recevoir et se
// stabiliser, puis plus dur seulement quand c'est sans erreur. Hauteurs volontairement basses (vol 0,28 s -> +0,10 m). Jambe droite.
const DEB = { pel: [0, 3, 0], sp: [0, 0, 0], hd: [0, 0, 0], fL: [0.10, 0, 6, 0], fR: [-0.10, 0, -6, 0], kneeL: 6, kneeR: 6, w: 0.5, shL: [30, 14, 10], elL: 70, shR: [30, 14, 10], elR: 70 };
const BAL = { shL: [52, 30, 10], elL: 60, shR: [52, 30, 10], elR: 60 };
const unPied = (z, yaw, o = {}) => ({ pel: [yaw, 14, -3], sp: [8, -3, 0], hd: [-6, 0, 0], w: 0, fR: [-0.03, z, yaw - 4, 0], kneeR: 46, hipL: [22, 6, 0], kneeL: 58, ankL: -10, ...BAL, ...o });
const recPhases = (n, quart) => [
  { from: 0, to: 1, name: 'Descends', cue: 'Genoux fléchis, bras vers l\'arrière.', focus: ['genou'] },
  { from: 1, to: 4, name: quart ? 'Petit saut, quart de tour' : 'Petit saut', cue: quart ? 'Quelques centimètres seulement ; la tête tourne en premier, le corps suit d\'un quart de tour.' : 'Pousse avec les deux pieds, quelques centimètres seulement.', focus: ['appui'] },
  { from: 4, to: 5, name: 'Réception sur un pied', cue: 'Plante puis talon, genou fléchi dans l\'axe du pied, sans bruit.', focus: ['appui', 'genou'] },
  { from: 5, to: 6, name: 'Tiens 2 s', cue: 'Hanches à la même hauteur, le genou ne rentre pas. Si tu poses l\'autre pied, saute moins haut.', focus: ['genou', 'appui'] },
  { from: 6, to: n, name: 'Repose', cue: 'Repose l\'autre pied.', focus: ['appui'] },
];
DRILLS.d_recep_pas = mk({
  id: 'd_recep_pas', name: 'Pas tenu sur une jambe', fr: 'éducatif, réception sans saut', dur: 5.0, strike: null, side: 'travaille',
  keys: [
    { ts: 0, e: 'l', ...DEB },
    { ts: 0.28, e: 'l', ...DEB, w: 0.93, kneeL: 8, kneeR: 14, fR: [-0.10, 0, -6, 14], ...BAL },
    { ts: 0.5, e: 'l', ...DEB, w: 1, kneeL: 10, fR: undefined, hipR: [40, 2, 0], kneeR: 58, ankR: 0, ...BAL },
    { ts: 0.95, e: 'l', ...DEB, w: 0.55, fL: [0.10, 0, 6, 26], fR: [-0.03, 0.46, -4, 14, 'new'], kneeL: 16, kneeR: 20, ...BAL },
    { ts: 1.18, e: 'l', ...DEB, pel: [0, 9, -1], sp: [4, -2, 0], w: 0, comOff: [0, 0.04], fL: [0.10, 0, 6, 42], fR: [-0.03, 0.46, -4, 0], kneeL: 26, kneeR: 34, ...BAL },
    { ts: 1.5, e: 'io', ...unPied(0.46, 0) },
    { ts: 3.4, e: 'l', ...unPied(0.46, 0, { kneeR: 44 }) },
    { ts: 3.95, e: 'io', ...DEB, w: 0.6, fL: [0.10, 0, 6, 12, 'new'], fR: [-0.03, 0.46, -4, 6], kneeL: 20, kneeR: 16, ...BAL },
    { ts: 4.18, e: 'l', ...DEB, w: 0.93, fL: [0.10, 0, 6, 2], fR: [-0.03, 0.46, -4, 24], kneeL: 14, kneeR: 16, ...BAL },
    { ts: 4.44, e: 'l', ...DEB, w: 1, kneeL: 10, fR: undefined, hipR: [30, 2, 0], kneeR: 50, ankR: 0 },
    { ts: 5.0, e: 'io', ...DEB, fR: [-0.10, 0, -6, 0, 'new'] },
  ],
  phases: [
    { from: 0, to: 3, name: 'Un pas devant', cue: 'Avance un pied, plante puis talon.', focus: ['appui'] },
    { from: 3, to: 5, name: 'Tout le poids dessus', cue: 'Le genou fléchit dans l\'axe du pied, l\'autre pied décolle.', focus: ['genou', 'appui'] },
    { from: 5, to: 6, name: 'Tiens 2 s', cue: 'Hanches à la même hauteur, buste un peu penché, le genou ne rentre pas.', focus: ['genou'] },
    { from: 6, to: 10, name: 'Reviens', cue: 'Repose l\'autre pied et recule.', focus: ['appui'] },
  ],
  ghosts: [0, 5], kneeLabel: 'Genou',
});
const recep = (id, name, quart) => {
  const y = quart ? 90 : 0, z = 0.04;
  DRILLS[id] = mk({
    id, name, fr: 'éducatif, petit saut reçu sur un pied', dur: 4.6, strike: null, side: 'travaille', air: [2, 4], land: 4, ...(quart ? { turn: 90, pre: 10 } : {}),
    keys: [
      { ts: 0, e: 'l', ...DEB },
      { ts: 0.45, e: 'io', ...DEB, pel: [0, 20, 0], sp: [12, 0, 0], hd: [-8, 0, quart ? 24 : 0], kneeL: 46, kneeR: 46, ...ARMS_BACK },
      { ts: 0.84, e: 'l', ...DEB, pel: [quart ? 10 : 0, 2, 0], hd: [-2, 0, quart ? 26 : 0], fL: [0.10, 0, 6 + (quart ? 8 : 0), 30], fR: [-0.10, 0, -6 + (quart ? 8 : 0), 30], kneeL: 8, kneeR: 8, ...ARMS_MID },
      { ts: 0.98, e: 'l', air: true, pel: [quart ? 52 : 0, 2, 0], sp: [2, 0, 0], hd: [-2, 0, quart ? 18 : 0], hipR: [14, 2, 0], kneeR: 18, ankR: -34, hipL: [24, 4, 0], kneeL: 46, ankL: -26, ...ARMS_MID },
      { ts: 1.12, e: 'l', ...unPied(z, y, { pel: [y, 6, -3], sp: [4, -3, 0], fR: [-0.03, z, y - 4, 36, 'new'], kneeR: 20 }) },
      { ts: 1.32, e: 'o', ...unPied(z, y) },
      { ts: 3.3, e: 'l', ...unPied(z, y, { kneeR: 42 }) },
      { ts: 3.9, e: 'io', ...DEB, pel: [y, 5, 0], w: 0.4, fR: [-0.03, z, y - 4, 0], fL: quart ? [0, z - 0.20, 96, 8, 'new'] : [0.17, z, 6, 8, 'new'], kneeL: 16, kneeR: 16 },
      { ts: 4.6, e: 'io', ...DEB, pel: [y, 3, 0], fR: [-0.03, z, y - 4, 0], fL: quart ? [0, z - 0.20, 96, 0] : [0.17, z, 6, 0] },
    ],
    phases: recPhases(8, quart), ghosts: [0, 3, 5], kneeLabel: 'Genou',
  });
};
recep('d_recep_saut', 'Petit saut reçu sur un pied', false); recep('d_recep_quart', 'Quart de tour reçu sur un pied', true);

/* ---------- vitesse de rotation (28/12/2026) : ouvrir, puis serrer d'un coup ---------- */
// [KING05] (synthèse, sauts à plusieurs tours) : la vitesse vient surtout du freinage net des bras et de la jambe libre après l'impulsion,
// puis de leur rapprochement rapide de l'axe. « Snap » : exercice de patineurs hors glace (Nagasu). Au sol d'abord : on SENT l'accélération.
const OUVERT = { shL: [28, 74, 0], elL: 24, shR: [28, 74, 0], elR: 24 };
DRILLS.d_toupie = mk({
  id: 'd_toupie', name: 'Toupie : bras ouverts, puis serrés', fr: 'éducatif, vitesse de rotation sans saut', dur: 3.5, strike: null, side: 'tour',
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.35, e: 'l', ...G({ pel: [-72, 5, 0], sp: [4, 0, -6], hd: [-2, 0, -14], w: 0.62, fL: [FRONT[0], FRONT[1], -52, 16], fR: [BACK[0], BACK[1], -76, 22], kneeL: 26, shL: [36, 48, 10], elL: 64, shR: [36, 48, 10], elR: 64 }) },
    { ts: 0.62, e: 'l', ...G({ pel: [-104, 3, 0], sp: [2, 0, -8], hd: [-2, 0, -34], w: 0.9, fL: [FRONT[0], FRONT[1], -86, 26], fR: [BACK[0], BACK[1], -98, 34], kneeL: 22, ...OUVERT }) },
    { ts: 0.98, e: 'l', pel: [-146, 2, 0], sp: [2, 0, -6], hd: [-2, 0, -56], w: 1, fL: [FRONT[0], FRONT[1], -126, 32], kneeL: 14, hipR: [48, 20, 0], kneeR: 70, ankR: -20, ...OUVERT },
    { ts: 1.34, e: 'l', pel: [-192, 2, 0], sp: [2, 0, -6], hd: [-2, 0, -66], w: 1, fL: [FRONT[0], FRONT[1], -170, 32], kneeL: 14, hipR: [52, 20, 0], kneeR: 74, ankR: -20, ...OUVERT },
    { ts: 1.56, e: 'l', pel: [-250, 2, 0], sp: [2, 0, -6], hd: [-2, 0, -50], w: 1, fL: [FRONT[0], FRONT[1], -228, 32], kneeL: 14, hipR: [70, 0, 8], kneeR: 104, ankR: -20, ...TIGHT },
    { ts: 1.94, e: 'l', pel: [-388, 2, 0], sp: [2, 0, 0], hd: [-2, 0, 6], w: 1, fL: [FRONT[0], FRONT[1], -362, 30], kneeL: 16, hipR: [72, 0, 8], kneeR: 106, ankR: -20, ...TIGHT },
    { ts: 2.2, e: 'o', pel: [-416, 4, 0], sp: [2, 0, 2], hd: [-4, 0, 42], w: 1, fL: [FRONT[0], FRONT[1], -390, 14], kneeL: 24, hipR: [62, 2, 8], kneeR: 96, ankR: -20, ...TIGHT },
    { ts: 2.85, e: 'io', ...G({ pel: [-420, 4, 0], w: 0.6, fL: [FRONT[0], FRONT[1], -390, 6], fR: [BACK[0], BACK[1], -430, 12, 'new'], kneeR: 22 }) },
    { ts: 3.5, e: 'l', ...G({ pel: [-420, 4, 0], fL: [FRONT[0], FRONT[1], -390, 4], fR: [BACK[0], BACK[1], -430, 12] }) },
  ],
  phases: [
    { from: 0, to: 2, name: 'Pousse et ouvre', cue: 'La tête part, tu pousses avec le pied arrière et tu ouvres les bras sur les côtés.', focus: ['tete', 'appui'] },
    { from: 2, to: 4, name: 'Tourne ouvert', cue: 'Bras ouverts, sur la plante du pied : tu tournes lentement. Ne cherche pas la vitesse ici.', focus: ['appui'] },
    { from: 4, to: 5, name: 'Serre d\'un coup', cue: 'Bras contre la poitrine et genou près du corps, en même temps : tu dois sentir le tour accélérer tout seul.', focus: ['genou'] },
    { from: 5, to: 7, name: 'Retrouve la cible', cue: 'La tête arrive la première, puis arrête-toi net.', focus: ['tete'] },
    { from: 7, to: 9, name: 'Retour en garde', cue: 'Repose le pied derrière, garde haute.', focus: ['appui'] },
  ],
  ghosts: [0, 3, 5, 6],
});
DRILLS.d_snap180 = spinJump('d_snap180', 180, 'Saut 180° : ouvre, puis serre', d => {
  Object.assign(d.keys[2], { shL: [62, 36, 6], elL: 62, shR: [62, 36, 6], elR: 62 });
  Object.assign(d.keys[3], { shL: [56, 30, 14], elL: 80, shR: [56, 30, 14], elR: 80 }); d.keys[3].pel = [d.keys[3].pel[0] + 14, 4, 0];
  d.phases[1].cue = 'Pousse le sol avec les deux pieds, bras ouverts devant toi.'; d.phases[2].cue = 'Dès que tes pieds quittent le sol, serre les bras d\'un coup : c\'est ce qui accélère le tour.';
});

Object.assign(DRILLS, KICKS2);
export const DRILL_ORDER = ['momdolyo', ...KICK2_ORDER, 'd_arme_tuit', 'd_arme_plante', 'd_pivot180', 'd_tuit_lent', 'd_elan_pointe', 'd_elan_saut',
  'd_saut180', 'd_saut360', 'd_changement', 'd_tour_genou', 'd_saut180_arme', 'd_sautille_tolyo', 'd_recep_pas', 'd_recep_saut', 'd_recep_quart', 'd_toupie', 'd_snap180'];
