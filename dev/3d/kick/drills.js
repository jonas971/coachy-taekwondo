// Éducatifs des figures (lot 3D-2) et Momdolyo tchagui : même format que kicks.js (conventions en tête de kicks.js).
// Les temps des clés sont écrits en SECONDES (champ ts) puis normalisés par mk() ; jambe DROITE qui travaille,
// rotation vers la droite (lacet qui diminue). L'autre côté (et l'autre sens de rotation) = miroir du visualiseur.
// Sources : dev/recherche/cinematique-coups.md (fiche du chercheur) et le parcours de dev/app.html
// (Lozo, Berlow, Enkamp, Chou & Link, van Roon). « est. » = estimation, justifiée en commentaire.
import { GUARD, KICKS as BASE } from './kicks.js';

const G = (o = {}) => ({ ...GUARD, ...o });
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
const TIGHT = { shL: [48, 12, 35], elL: 122, shR: [44, 10, 35], elR: 128 };
// bras lancés vers l'arrière (flexion d'impulsion) puis vers le haut (décollage) [Enkamp, cité au parcours, étape 2]
const ARMS_BACK = { shL: [-38, 14, 0], elL: 24, shR: [-38, 14, 0], elR: 24 };
const ARMS_UP = { shL: [140, 16, 0], elL: 34, shR: [140, 16, 0], elR: 34 };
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
  pel: [-165, 8, 0], sp: [4, 0, -14], hd: [6, 0, -72], w: 0.6,
  fL: [FRONT[0], FRONT[1], -175, 12], fR: [BACK[0], BACK[1], -160, 22], kneeL: 24, kneeR: 22, ...TIGHT,
};
// début du tour : la tête part la première (fiche §2, 0,12)
const LOOK = G({ pel: [-82, 8, 0], sp: [4, 0, -8], hd: [8, 0, -10], w: 0.62, fL: [FRONT[0], FRONT[1], -88, 10], fR: [BACK[0], BACK[1], -76, 20], ...TIGHT });
// Armé de Tuit tchagui « tibia parallèle au sol, tronc vertical » (critère de l'étape 0, Lozo) et hanche ≈ 80 (fiche §2 :
// 90-95 dans le coup complet, tronc penché de 30°) : hanche 80, genou 150 (limite) -> cuisse ≈ 70° de la verticale,
// tibia ≈ 10° sous l'horizontale, talon vers la cible, tronc ≈ 15° (mesuré). Plus haut, le tibia ne reste plus à plat
// sans pencher le tronc (il faudrait un genou au-delà de 150°).
const ARME_TUIT_LEG = { hipR: [80, 2, 6], kneeR: 150, ankR: 10 };
const ARME_TUIT = {
  pel: [-178, 12, 0], sp: [0, 0, -14], hd: [6, 0, -78], w: 1,
  fL: [FRONT[0], FRONT[1], -178, 8], kneeL: 26, ...ARME_TUIT_LEG, ...TIGHT,
};

export const DRILLS = {
  d_pivot180: mk({
    id: 'd_pivot180', name: 'Pivot 180° tête d\'abord', fr: 'éducatif, demi-tour sur les plantes', dur: 3.2, strike: null, side: 'tour',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.35, e: 'l', ...LOOK },
      { ts: 0.95, e: 'io', ...BACKTURN },
      { ts: 1.75, e: 'l', ...BACKTURN },  // position tenue (2 s dans l'exercice)
      { ts: 2.2, e: 'l', ...LOOK, hd: [8, 0, 30] },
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
    id: 'd_arme_tuit', name: 'Armé de Tuit tchagui tenu', fr: 'éducatif, armé du coup de pied arrière', dur: 3.6, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.3, e: 'l', ...LOOK },
      { ts: 0.85, e: 'io', ...BACKTURN },
      // le pied droit quitte le sol, poids sur l'avant (fiche §2, 0,45)
      { ts: 1.15, e: 'l', ...BACKTURN, w: 1, fR: undefined, pel: [-172, 10, 0], hipR: [24, 3, 4], kneeR: 80, ankR: 6 },
      { ts: 1.45, e: 'io', ...ARME_TUIT },
      { ts: 2.45, e: 'l', ...ARME_TUIT, kneeL: 27 },   // armé tenu (3 s dans l'exercice)
      { ts: 2.85, e: 'io', ...BACKTURN, fR: [BACK[0], BACK[1], -165, 10, 'new'], kneeR: 20 },
      { ts: 3.3, e: 'io', ...G() },
      { ts: 3.6, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 2, name: 'Tête, puis demi-tour', cue: 'Le regard part en premier, puis tu pivotes sur la plante jusqu\'à tourner le dos à la cible.', focus: ['tete', 'appui'] },
      { from: 2, to: 4, name: 'L\'armé', cue: 'Genou près de la jambe d\'appui, talon vers la cible, tibia parallèle au sol.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'Tiens 3 s', cue: 'Tronc vertical, regard sur la cible par-dessus l\'épaule, pied d\'appui immobile. Compte à voix haute.', focus: ['genou', 'tete', 'appui'] },
      { from: 5, to: 8, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour.', focus: ['appui'] },
    ],
    ghosts: [0, 4], kneeLabel: 'Tibia à plat',
  }),

  d_arme_plante: mk({
    // « Armé tenu sur la plante » (exercice chamberball, étape 0) : armé de Tolyo tchagui (fiche §4, clé 0,30) sur la plante,
    // talon d'appui décollé (≈ 30°, est.) et déjà tourné ; retour par le même chemin.
    id: 'd_arme_plante', name: 'Armé de Tolyo tchagui sur la plante', fr: 'éducatif, armé tenu talon décollé', dur: 3.4, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.3, e: 'l', ...G({ pel: [-42, 4, 0], hd: [8, 0, 40], w: 1, fR: undefined, fL: [FRONT[0], FRONT[1], -18, 10], hipR: [8, 4, 0], kneeR: 50, ankR: -20 }) },
      { ts: 0.75, e: 'io', pel: [30, 0, 26], sp: [2, -4, 4], hd: [8, 4, -20], w: 1, fL: [FRONT[0], FRONT[1], 66, 30], kneeL: 22,
        hipR: [70, 52, 44], kneeR: 100, ankR: -45, shL: [70, 16, 30], elL: 112, shR: [24, 14, 10], elR: 100 },
      { ts: 2.0, e: 'l', pel: [32, 0, 26], sp: [2, -4, 4], hd: [8, 4, -22], w: 1, fL: [FRONT[0], FRONT[1], 66, 30], kneeL: 23,
        hipR: [72, 52, 44], kneeR: 100, ankR: -45, shL: [70, 16, 30], elL: 112, shR: [24, 14, 10], elR: 100 },
      { ts: 2.75, e: 'io', ...G({ pel: [-48, 4, 0], hd: [8, 0, 42], w: 0.65, fL: [FRONT[0], FRONT[1], -26, 4], fR: [BACK[0], BACK[1], -58, 10, 'new'], kneeR: 22 }) },
      { ts: 3.4, e: 'io', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Le poids passe devant', cue: 'Charge la jambe avant : le pied arrière se décolle.', focus: ['appui'] },
      { from: 1, to: 2, name: 'Armé et pivot ensemble', cue: 'Genou haut vers la cible, tibia à plat ; tu montes sur la plante et le talon d\'appui tourne.', focus: ['genou', 'appui'] },
      { from: 2, to: 3, name: 'Tiens sur la plante', cue: 'Talon d\'appui décollé, garde en haut, sans te pencher en arrière.', focus: ['appui', 'genou'] },
      { from: 3, to: 5, name: 'Retour en garde', cue: 'Repose le pied derrière, sans bruit.', focus: ['appui'] },
    ],
    ghosts: [0, 2],
  }),

  d_tuit_lent: mk({
    // Tuit tchagui lent et bas, décomposé (étape 1) : mêmes clés que le Tuit tchagui (fiche §2) mais frappe à hauteur de
    // hanche (hanche −24, bascule 52 : talon ≈ 0,8 m, vérifié sur le squelette) et arrêts marqués à l'armé et jambe tendue (« positions fixes », Lozo, Shaw).
    id: 'd_tuit_lent', name: 'Tuit tchagui lent et bas', fr: 'éducatif, coup de pied arrière décomposé', dur: 4.2, strike: 'talon', side: 'frappe',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.3, e: 'l', ...LOOK },
      { ts: 0.85, e: 'io', ...BACKTURN },
      { ts: 1.15, e: 'l', ...BACKTURN, w: 1, fR: undefined, pel: [-172, 10, 0], hipR: [24, 3, 4], kneeR: 80, ankR: 6 },
      { ts: 1.5, e: 'io', ...ARME_TUIT },
      { ts: 2.1, e: 'l', ...ARME_TUIT, kneeL: 27 },
      { ts: 2.55, e: 'io', pel: [-182, 52, 0], sp: [0, 0, -18], hd: [-22, 0, -78], w: 1, fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 28,
        hipR: [-24, 4, 10], kneeR: 12, ankR: 14, shL: [66, 10, 30], elL: 118, shR: [16, 12, 10], elR: 120 },
      { ts: 3.15, e: 'l', pel: [-182, 52, 0], sp: [0, 0, -18], hd: [-22, 0, -78], w: 1, fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 29,
        hipR: [-24, 4, 10], kneeR: 12, ankR: 14, shL: [66, 10, 30], elL: 118, shR: [16, 12, 10], elR: 120 },
      { ts: 3.5, e: 'io', ...ARME_TUIT },
      { ts: 3.85, e: 'io', ...BACKTURN, fR: [BACK[0], BACK[1], -165, 10, 'new'], kneeR: 20 },
      { ts: 4.2, e: 'io', ...G() },
    ],
    phases: [
      { from: 0, to: 2, name: 'Tête, puis demi-tour', cue: 'Le regard part en premier ; tu tournes sur la plante sans réajuster le pied avant.', focus: ['tete', 'appui'] },
      { from: 2, to: 5, name: 'Armé, arrêt 1 s', cue: 'Genou près de la jambe d\'appui, talon vers la cible. Arrête-toi : tu es stable ?', focus: ['genou', 'appui'] },
      { from: 5, to: 7, name: 'La frappe, arrêt 1 s', cue: 'Pousse le talon en ligne droite, à hauteur de hanche. Orteils vers le sol. Tiens.', focus: ['pied', 'tete'] },
      { from: 7, to: 8, name: 'Le ré-armé', cue: 'Ramène le talon vers la fesse avant de reposer le pied.', focus: ['genou'] },
      { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour.', focus: ['appui'] },
    ],
    ghosts: [0, 4, 6], impact: 6, trace: [4, 8],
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
    // Hauteur : ventre, pas la tête (étape 1 : « jambe basse ») ; le talon sort à droite, monte, traverse la ligne puis repart à gauche.
    // Action de la jambe (retour de Jonas, 23/12/2026, « jambe trop droite » ; sources-coree.md, « Action de la jambe du
    // Momdolyo et du 540 momdolyo ») : avant, genou 44-46 puis 6 à l'impact (jambe tendue qui balaie). Maintenant : armé
    // genou plié (70) [NAMU-hoe], genou encore plié en montant (60), extension à côté de la cible (10) [NBT, KURZ-hook],
    // fouet : genou déjà plié à l'impact (28) [KKI11, W89], puis talon vers la fesse (110) [KURZ-hook]. Valeurs estimées.
    id: 'momdolyo', name: 'Momdolyo tchagui', ko: '뒤후려차기', fr: 'coup de pied retourné circulaire', dur: 1.5, strike: 'talon', side: 'frappe',
    keys: [
      { ts: 0, e: 'l', ...G() },
      // pivot du pied avant, la tête tourne la première (0,19 ; cou −70 à −90 [KURZ-hook, W89])
      { ts: 0.27, e: 'l', ...G({ pel: [-92, 8, 0], sp: [4, 0, -10], hd: [8, 0, -40], w: 0.72, fL: [FRONT[0], FRONT[1], -110, 14], fR: [BACK[0], BACK[1], -92, 24], kneeL: 25, ...TIGHT }) },
      // fin de la poussée : le pied droit décolle, genou qui se plie (armé : 70) [NAMU-hoe : « genou plié, levé à 45° »]
      { ts: 0.4, e: 'l', pel: [-128, 12, 0], sp: [4, 0, -12], hd: [8, 0, -70], w: 1, fL: [FRONT[0], FRONT[1], -150, 16], kneeL: 27,
        hipR: [24, 22, 0], kneeR: 70, ankR: 0, ...TIGHT },
      // montée de la jambe vers le côté et l'arrière, genou encore plié (60) ; le tronc commence à se pencher loin de la cible
      { ts: 0.56, e: 'l', pel: [-178, 10, 14], sp: [2, 8, -10], hd: [6, -8, -62], w: 1, fL: [FRONT[0], FRONT[1], -165, 16], kneeL: 27,
        hipR: [10, 44, 0], kneeR: 60, ankR: 4, ...TIGHT },
      // extension : la jambe se tend sur le côté, le pied passe à côté de la cible (genou 10) [NBT, KURZ-hook, DAREBEE]
      { ts: 0.645, e: 'i', pel: [-210, 22, 18], sp: [1, 9, -12], hd: [6, -14, -74], w: 1, fL: [FRONT[0], FRONT[1], -186, 15], kneeL: 26,
        hipR: [-24, 44, 0], kneeR: 10, ankR: 4, shL: [56, 16, 35], elL: 118, shR: [10, 24, 10], elR: 70 },
      // impact (0,49) : bassin −228 (sources-coree.md §4.4 : −225/−240) ; le fouet : genou qui se plie déjà (28 ; 3-35 [W89] ;
      // flexion du genou juste avant l'impact [KKI11]) ; hanche −40 (extension), abduction 36 ; tronc penché loin de la cible
      // (bassin +24 en avant, +18 sur le côté) ; tête par-dessus l'épaule. Le genou plié raccourcit la jambe : pour garder le
      // talon sur la ligne de la cible (écart 2 cm) à hauteur de ventre (1,06 m), lacet −228 au lieu de −232 (mesuré).
      { ts: 0.7, e: 'l', pel: [-228, 24, 18], sp: [0, 10, -14], hd: [6, -16, -80], w: 1, fL: [FRONT[0], FRONT[1], -198, 14], kneeL: 25,
        hipR: [-40, 36, 0], kneeR: 28, ankR: 4, shL: [60, 18, 35], elL: 116, shR: [-10, 30, 0], elR: 40 },
      // crochet : le talon file vers la fesse (genou 110) [KURZ-hook], le tronc se redresse
      { ts: 0.84, e: 'o', pel: [-292, 10, 10], sp: [2, 6, -6], hd: [8, -10, -50], w: 1, fL: [FRONT[0], FRONT[1], -252, 14], kneeL: 26,
        hipR: [-6, 32, 0], kneeR: 110, ankR: 6, ...TIGHT },
      // pied posé derrière après le tour complet (0,80)
      { ts: 1.15, e: 'io', ...G({ pel: [-408, 4, 0], hd: [8, 0, 46], w: 0.62, fL: [FRONT[0], FRONT[1], -386, 6], fR: [BACK[0], BACK[1], -424, 12, 'new'], kneeR: 22 }) },
      { ts: 1.5, e: 'io', ...G({ pel: [-420, 4, 0], fL: [FRONT[0], FRONT[1], -390, 4], fR: [BACK[0], BACK[1], -430, 12] }) },
    ],
    phases: [
      { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Repère la cible et tourne la tête vers ton épaule arrière avant les épaules et les hanches.', focus: ['tete'] },
      { from: 1, to: 3, name: 'Pivot et armé', cue: 'Pivote sur la plante, pied d\'appui relâché : c\'est le tronc qui fait tourner. La jambe monte genou plié, sur le côté et vers l\'arrière.', focus: ['appui', 'genou', 'tete'] },
      { from: 3, to: 4, name: 'Extension', cue: 'La jambe se tend sur le côté, le tronc se penche loin de la cible : le pied passe un peu à côté de la cible.', focus: ['genou', 'hanche'] },
      { from: 4, to: 5, name: 'Le fouet', cue: 'Le talon traverse la cible à hauteur de ventre et le genou se plie déjà : tu accroches la cible avec le talon. Talon d\'appui tourné vers la cible.', focus: ['pied', 'genou'] },
      { from: 5, to: 6, name: 'Le talon vers la fesse', cue: 'Continue de plier le genou : le talon file vers la fesse.', focus: ['genou'] },
      { from: 6, to: 8, name: 'Retour en garde', cue: 'Finis le tour et repose le pied derrière, garde haute.', focus: ['appui'] },
    ],
    ghosts: [0, 2, 4, 5, 6], impact: 5, trace: [3, 6],
  }),

  /* ---------- étape 2 : genou d'élan, sauts tournés (phase aérienne) ---------- */
  d_elan_pointe: mk({
    // variante sans impact (parcours, étape 2) : « même geste de bras ; le pied d'appui monte seulement sur la pointe »
    id: 'd_elan_pointe', name: 'Genou d\'élan sur la pointe', fr: 'éducatif sans impact, sans décoller', dur: 2.6, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.45, e: 'io', ...G({ kneeL: 36, kneeR: 30, w: 0.7, ...ARMS_BACK, pel: [-56, 10, 0], sp: [10, 0, 4] }) },
      // genou droit haut et serré devant (hanche 100-110, genou 90-110 [NS]) ; plante gauche, talon 35° (est.) ; bras en haut
      { ts: 0.85, e: 'o', pel: [-40, 2, 0], sp: [0, 0, 0], hd: [6, 0, 30], w: 1, fL: [FRONT[0], FRONT[1], -26, 36], kneeL: 6,
        hipR: [104, 4, 10], kneeR: 104, ankR: -20, ...ARMS_UP },
      // les bras se serrent (pour tourner) en gardant le genou
      { ts: 1.35, e: 'l', pel: [-42, 2, 0], sp: [2, 0, -4], hd: [6, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 34], kneeL: 8,
        hipR: [104, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 1.9, e: 'io', ...G({ w: 0.6, fR: [BACK[0], BACK[1], -70, 12, 'new'], kneeL: 24, kneeR: 24 }) },
      { ts: 2.6, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Prépare', cue: 'Genoux fléchis, bras qui partent vers l\'arrière.', focus: ['genou'] },
      { from: 1, to: 2, name: 'Genou d\'élan', cue: 'Le genou d\'élan monte haut et devant ; tu montes sur la pointe du pied d\'appui, bras vers le haut. Sans décoller.', focus: ['genou', 'appui'] },
      { from: 2, to: 3, name: 'Bras serrés', cue: 'Serre les bras contre toi, comme pour tourner. Tiens 1 s.', focus: ['appui'] },
      { from: 3, to: 5, name: 'Repose', cue: 'Repose le pied derrière, en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 2], kneeLabel: 'Genou d\'élan',
  }),

  d_elan_saut: mk({
    // Genou d'élan sauté, bras lancés puis serrés (parcours étape 2, Enkamp) : petit saut vertical sur la jambe gauche,
    // vol 0,32 s -> +0,12 m (h = g·t²/8, fiche §0) ; réception sur la même jambe, plante puis talon, genou fléchi (est. 30-40).
    id: 'd_elan_saut', name: 'Genou d\'élan sauté', fr: 'éducatif, saut sur place', dur: 2.6, strike: null, side: 'travaille',
    keys: [
      { ts: 0, e: 'l', ...G() },
      { ts: 0.45, e: 'io', ...G({ kneeL: 40, kneeR: 32, w: 0.75, ...ARMS_BACK, pel: [-56, 12, 0], sp: [10, 0, 4] }) },
      // décollage : jambe d'appui tendue, sur la plante ; genou d'élan qui monte, bras vers le haut
      { ts: 0.68, e: 'i', pel: [-44, 2, 0], sp: [0, 0, 0], hd: [6, 0, 30], w: 1, fL: [FRONT[0], FRONT[1], -26, 32], kneeL: 7,
        hipR: [88, 4, 10], kneeR: 100, ankR: -20, ...ARMS_UP },
      { ts: 0.84, e: 'l', air: true, pel: [-42, 2, 0], sp: [2, 0, -2], hd: [6, 0, 32], kneeL: 8, hipL: [6, 2, 0], ankL: -28,
        hipR: [106, 4, 10], kneeR: 106, ankR: -20, shL: [96, 14, 20], elL: 90, shR: [96, 14, 20], elR: 90 },
      // réception sur la plante gauche (talon encore levé), genou qui amortit
      // (bassin et tronc inclinés de 5° vers la jambe d'appui : la hanche revient au-dessus du pied, genou dans l'axe du pied, fiche §4.1)
      { ts: 1.0, e: 'l', pel: [-42, 4, 5], sp: [2, 5, -4], hd: [6, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 24, 'new'], kneeL: 18,
        hipR: [100, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 1.2, e: 'o', pel: [-44, 8, 5], sp: [6, 5, -4], hd: [6, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 0], kneeL: 38,
        hipR: [96, 4, 10], kneeR: 106, ankR: -20, ...TIGHT },
      { ts: 1.7, e: 'l', pel: [-44, 6, 5], sp: [4, 5, -4], hd: [6, 0, 32], w: 1, fL: [FRONT[0], FRONT[1], -26, 0], kneeL: 30,
        hipR: [94, 4, 10], kneeR: 104, ankR: -20, ...TIGHT },
      { ts: 2.15, e: 'io', ...G({ w: 0.6, fR: [BACK[0], BACK[1], -70, 12, 'new'], kneeL: 24, kneeR: 24 }) },
      { ts: 2.6, e: 'l', ...G() },
    ],
    phases: [
      { from: 0, to: 1, name: 'Flexion', cue: 'Descends avant de sauter : plie bien la jambe d\'appui, bras vers l\'arrière.', focus: ['genou'] },
      { from: 1, to: 3, name: 'Genou d\'élan et décollage', cue: 'Le genou d\'élan monte haut et devant, les bras partent vers le haut : tu décolles de quelques centimètres.', focus: ['genou', 'tete'] },
      { from: 3, to: 5, name: 'Réception', cue: 'Plante puis talon, genou fléchi dans l\'axe du pied, sans bruit. Bras serrés.', focus: ['appui'] },
      { from: 5, to: 8, name: 'Tiens, puis repose', cue: 'Tiens 1 s sur une jambe, puis repose le pied derrière en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 3], kneeLabel: 'Genou d\'élan', air: [2, 4], land: 4,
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
  const fly = deg >= 360 ? 0.44 : 0.34, t0 = 0.62, t1 = t0 + fly;
  const pre = -22;                                       // rotation déjà lancée au sol, sur les plantes (est.)
  const yawAt = f => GA + pre + (-deg - pre) * f;        // lacet du bassin en l'air
  const L = guardTurned(deg), o = GA - deg;
  const at = (heel, o2) => ({ ...G(), pel: [o, o2.tilt ?? 4, 0], fL: [L.fL[0], L.fL[1], L.fL[2], heel, ...(o2.nw ? ['new'] : [])],
    fR: [L.fR[0], L.fR[1], L.fR[2], heel + 8, ...(o2.nw ? ['new'] : [])], ...o2.k });
  const air = (f, o2) => ({ air: true, pel: [yawAt(f), 4, 0], sp: [2, 0, -6], hd: [4, 0, 30], ...TIGHT, ...o2 });
  const keys = [
    { ts: 0, e: 'l', ...G() },
    // flexion d'impulsion en garde : genoux 50 (est.), bras vers l'arrière, la tête tourne déjà vers l'épaule arrière
    { ts: 0.4, e: 'io', ...G({ kneeL: 50, kneeR: 50, pel: [GA, 20, 0], sp: [14, 0, 0], hd: [2, 0, 20], ...ARMS_BACK }) },
    // décollage : jambes tendues, sur les plantes ; bras lancés vers le haut ; le bassin et les pieds ont commencé à tourner
    { ts: t0, e: 'i', ...G({ pel: [GA + pre, 2, 0], sp: [0, 0, -6], hd: [4, 0, 14], kneeL: 10, kneeR: 10,
      fL: [FRONT[0], FRONT[1], GUARD.fL[2] - 14, 28], fR: [BACK[0], BACK[1], GUARD.fR[2] - 14, 30], ...ARMS_UP }) },
    // en l'air : bras serrés pour tourner [van Roon] ; jambes un peu groupées, puis déjà en garde avant de toucher le sol
    air(0.3, { ts: t0 + fly * 0.3, kneeL: 34, kneeR: 34, hipL: [30, 10, -10], hipR: [22, 10, -6], ankL: -20, ankR: -20 }),
    air(0.66, { ts: t0 + fly * 0.66, ...LEGS_G(6), ankL: -24, ankR: -24 }),
    // contact : plantes d'abord (talons levés), genoux 24, en garde
    { ts: t1, e: 'l', ...at(24, { nw: true, k: { sp: [4, 0, -2], kneeL: 24, kneeR: 24, ...TIGHT } }) },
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
    { ts: T + 0.45, e: 'io', ...at(2, { tilt: 10, k: { sp: [4, 0, -12], hd: [6, 0, -70], kneeL: 30, kneeR: 30, w: 0.75, ...TIGHT } }), fR: [L.fR[0], L.fR[1], L.fR[2], 12] },
    { ts: T + 0.85, e: 'io', pel: [-182, 12, 0], sp: [0, 0, -14], hd: [4, 0, -78], w: 1, fL: [fl[0], fl[1], -186, 8], kneeL: 28, ...ARME_TUIT_LEG, ...TIGHT },
    { ts: T + 1.75, e: 'l', pel: [-182, 12, 0], sp: [0, 0, -14], hd: [4, 0, -78], w: 1, fL: [fl[0], fl[1], -186, 8], kneeL: 29, ...ARME_TUIT_LEG, ...TIGHT },
    { ts: T + 2.2, e: 'io', ...at(6, { k: { hd: [6, 0, 10], kneeL: 20, kneeR: 20 } }), fL: [fl[0], fl[1], L.fL[2], 6], fR: [L.fR[0], L.fR[1], L.fR[2], 14, 'new'] },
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
  id: 'd_changement', name: 'Genou d\'élan et changement de jambe', fr: 'éducatif, saut bas avec changement de jambe', dur: 3.4, strike: null, side: 'elan',
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.42, e: 'io', ...G({ kneeL: 40, kneeR: 32, w: 0.75, ...ARMS_BACK, pel: [-56, 12, 0], sp: [10, 0, 4] }) },
    { ts: 0.66, e: 'i', pel: [-60, 2, 0], sp: [0, 0, 0], hd: [6, 0, 50], w: 1, fL: [FRONT[0], FRONT[1], -30, 32], kneeL: 7,
      hipR: [92, 4, 10], kneeR: 100, ankR: -20, ...ARMS_UP },
    { ts: 0.76, e: 'l', air: true, pel: [-62, 2, 0], sp: [2, 0, 0], hd: [6, 0, 50], kneeL: 30, hipL: [30, 6, 0], ankL: -24,
      hipR: [70, 4, 6], kneeR: 80, ankR: -16, ...TIGHT },
    // changement : la gauche monte en armé (hanche 80, genou 100, abd 30, fiche §8), la droite descend (hanche 40)
    { ts: 0.86, e: 'l', air: true, pel: [-66, 2, 0], sp: [2, 0, 0], hd: [6, 0, 52], kneeL: 100, hipL: [78, 26, 10], ankL: -30,
      hipR: [30, 4, 4], kneeR: 30, ankR: -22, ...TIGHT },
    // réception sur la jambe d'élan (droite), plante puis talon, genou fléchi
    // (bassin et tronc inclinés de 5° vers la jambe d'appui : genou dans l'axe du pied à l'amorti, fiche §4.1)
    { ts: 0.96, e: 'l', pel: [-68, 4, -5], sp: [2, -5, 0], hd: [6, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 22, 'new'], kneeR: 18,
      kneeL: 102, hipL: [80, 28, 10], ankL: -30, ...TIGHT },
    { ts: 1.14, e: 'o', pel: [-68, 10, -5], sp: [6, -5, 0], hd: [6, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 0], kneeR: 40,
      kneeL: 102, hipL: [78, 28, 10], ankL: -30, ...TIGHT },
    // armé de la jambe gauche tenu (pour le Tuyo tolyo tchagui gauche)
    { ts: 1.9, e: 'l', pel: [-68, 8, -5], sp: [4, -5, 0], hd: [6, 0, 52], w: 0, fR: [-0.04, 0.06, -62, 0], kneeR: 32,
      kneeL: 100, hipL: [76, 28, 10], ankL: -30, ...TIGHT },
    // le pied armé se pose devant, puis le pied d'élan recule à sa place de garde : on finit là où on a commencé (sur place)
    { ts: 2.4, e: 'io', ...G({ pel: [-62, 4, 0], hd: [8, 0, 50], w: 0.45, kneeL: 22, kneeR: 22, fR: [-0.04, 0.06, -64, 10], fL: [FRONT[0], FRONT[1], -30, 4, 'new'] }) },
    { ts: 2.75, e: 'l', ...G({ pel: [-60, 4, 0], hd: [8, 0, 52], w: 1, kneeL: 24, fL: [FRONT[0], FRONT[1], -30, 4], fR: undefined, hipR: [18, 4, 4], kneeR: 40, ankR: -10 }) },
    { ts: 3.05, e: 'io', ...G({ w: 0.6, kneeL: 22, kneeR: 22, fL: [FRONT[0], FRONT[1], -30, 4], fR: [BACK[0], BACK[1], -70, 12, 'new'] }) },
    { ts: 3.4, e: 'l', ...G() },
  ],
  phases: [
    { from: 0, to: 1, name: 'Flexion', cue: 'Descends avant de sauter : plie bien la jambe avant, bras vers l\'arrière.', focus: ['genou'] },
    { from: 1, to: 2, name: 'Genou d\'élan', cue: 'Le genou d\'élan (jambe arrière) monte haut et devant, tu décolles sur le pied avant.', focus: ['genou'] },
    { from: 2, to: 4, name: 'Changement en l\'air', cue: 'La jambe d\'élan descend, l\'autre jambe monte en armé : genou haut, tibia à plat.', focus: ['genou'], knee: 1 },
    { from: 4, to: 6, name: 'Réception sur la jambe d\'élan', cue: 'Tu retombes sur le pied de la jambe d\'élan, plante puis talon, genou fléchi dans l\'axe du pied. Garde l\'armé.', focus: ['appui', 'genou'], knee: 1 },
    { from: 6, to: 9, name: 'Tiens, puis reviens en garde', cue: 'Tiens 1 s, pose le pied armé devant toi, puis recule l\'autre pied : tu finis en garde, au même endroit.', focus: ['appui'] },
  ],
  ghosts: [0, 2, 4], air: [2, 5], land: 5, kneeLabel: 'Genou', focusSide: { appui: [1, -1] },
});

/* ---------- étape 4 : tour sur la plante, genou d'élan serré (partie au sol du 360 tolyo tchagui, sans saut) ---------- */
// Fiche §7 : pied avant planté, on tourne vers la jambe arrière sur la plante, genou arrière haut et serré [NS],
// bras serrés [WH], regard qui repère la cible le plus longtemps possible [NS]. Tour complet lent sur une jambe
// (« rotation serrée : la jambe d'élan passe au centre, pas en grand cercle », MartialTalk, van Roon), sans saut.
DRILLS.d_tour_genou = mk({
  id: 'd_tour_genou', name: 'Tour sur la plante, genou serré', fr: 'éducatif, rotation serrée sans saut', dur: 3.4, strike: null, side: 'tour',
  keys: [
    { ts: 0, e: 'l', ...G() },
    { ts: 0.35, e: 'l', ...G({ pel: [-88, 8, 0], sp: [4, 0, -8], hd: [8, 0, -36], w: 0.72, fL: [FRONT[0], FRONT[1], -78, 22], fR: [BACK[0], BACK[1], -84, 22], kneeL: 26, ...TIGHT }) },
    { ts: 0.75, e: 'l', pel: [-170, 4, 0], sp: [2, 0, -10], hd: [6, 0, -60], w: 1, fL: [FRONT[0], FRONT[1], -150, 30], kneeL: 16,
      hipR: [100, -4, 10], kneeR: 110, ankR: -20, ...TIGHT },
    { ts: 1.3, e: 'l', pel: [-275, 4, 0], sp: [2, 0, -8], hd: [6, 0, -50], w: 1, fL: [FRONT[0], FRONT[1], -245, 30], kneeL: 16,
      hipR: [104, -6, 10], kneeR: 112, ankR: -20, ...TIGHT },
    { ts: 1.85, e: 'l', pel: [-375, 4, 0], sp: [2, 0, 0], hd: [6, 0, -8], w: 1, fL: [FRONT[0], FRONT[1], -345, 30], kneeL: 16,
      hipR: [104, -6, 10], kneeR: 112, ankR: -20, ...TIGHT },
    { ts: 2.25, e: 'o', pel: [-410, 4, 0], sp: [2, 0, 4], hd: [8, 0, 40], w: 1, fL: [FRONT[0], FRONT[1], -385, 20], kneeL: 20,
      hipR: [96, -4, 10], kneeR: 110, ankR: -20, shL: [62, 18, 20], elL: 105, shR: [38, 16, 28], elR: 118 },
    { ts: 2.85, e: 'io', ...G({ pel: [-420, 4, 0], w: 0.6, fL: [FRONT[0], FRONT[1], -390, 6], fR: [BACK[0], BACK[1], -430, 12, 'new'], kneeR: 22 }) },
    { ts: 3.4, e: 'l', ...G({ pel: [-420, 4, 0], fL: [FRONT[0], FRONT[1], -390, 4], fR: [BACK[0], BACK[1], -430, 12] }) },
  ],
  phases: [
    { from: 0, to: 1, name: 'Le regard part en premier', cue: 'La tête tourne vers ton épaule arrière, le pied avant pivote sur la plante.', focus: ['tete', 'appui'] },
    { from: 1, to: 2, name: 'Genou d\'élan serré', cue: 'Le genou d\'élan (jambe arrière) monte haut et près du corps, bras serrés.', focus: ['genou', 'appui'] },
    { from: 2, to: 4, name: 'Le tour sur la plante', cue: 'Le tronc fait tourner, pas les jambes : tu tournes sur l\'avant du pied d\'appui, talon décollé, la jambe d\'élan reste au centre.', focus: ['appui', 'genou'] },
    { from: 4, to: 5, name: 'Retrouve la cible', cue: 'La tête retrouve la cible avant la fin du tour.', focus: ['tete'] },
    { from: 5, to: 7, name: 'Retour en garde', cue: 'Repose le pied derrière, garde haute.', focus: ['appui'] },
  ],
  ghosts: [0, 2, 3, 4], kneeLabel: 'Genou d\'élan',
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
      { from: 0, to: N, name: 'Les rebonds sur place', cue: 'Deux petits rebonds en garde, talons qui décollent à peine : tu restes léger, sans avancer.', focus: ['appui'] },
      ...T.phases.map(ph => ({ ...ph, from: ph.from + N, to: ph.to + N })),
    ],
    ghosts: [0, ...T.ghosts.slice(1).map(i => i + N)], impact: T.impact + N, trace: T.trace.map(i => i + N),
  });
})();

export const DRILL_ORDER = ['momdolyo', 'd_arme_tuit', 'd_arme_plante', 'd_pivot180', 'd_tuit_lent', 'd_elan_pointe', 'd_elan_saut',
  'd_saut180', 'd_saut360', 'd_changement', 'd_tour_genou', 'd_saut180_arme', 'd_sautille_tolyo'];
