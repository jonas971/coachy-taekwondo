// Coups de pied en positions clés (angles articulaires), calés sur dev/recherche/cinematique-coups.md.
//
// Conventions (celles de la fiche du chercheur) — jambe DROITE qui frappe, garde pied GAUCHE devant, cible en +Z.
// L'autre jambe est obtenue par miroir (dans le visualiseur).
//   t      : temps normalisé 0..1 (multiplié par `dur`, en secondes)
//   e      : courbe pour arriver à cette clé : 'l' fluide, 'io' arrêt marqué, 'i' accélère (frappe), 'o' freine (retour)
//   ek     : courbe propre aux genoux, si elle diffère de `e` (ex. e 'l' + ek 'i' : le bassin tourne régulièrement, le genou fouette)
//   ts     : temps en secondes, à la place de t (normalisé par mk())
//   pel    : bassin [yaw, pitch, side, spin] (spin : vrille autour de l'axe du corps, appliquée en dernier ; lot 3D-3)
//            yaw 0 = face à la cible, + vers la gauche, sans repli (−420 = −60 après un tour) ;
//            pitch + = vers l'avant ; side + = inclinaison à gauche
//   sp     : tronc par rapport au bassin [pitch, side, twist] (twist + vers la gauche)
//   hd     : tête par rapport au tronc [neck (+ menton rentré), side, yaw (+ vers la gauche)]
//   hipL/R : [flexion, abduction, rotation (+ interne)] ; kneeL/R : flexion (0 = tendu)
//   ankL/R : + = pointe vers le haut (négatif = pied pointé) ; toeL/R : orteils (+ relevés)
//   shL/R  : épaule [flexion, abduction, rotation (+ interne)] ; elL/R : coude (≤ 130)
//   fL/fR  : pied en appui [x, z, orientation, talon levé°] — x, z = position de la plante (m), orientation 0 = orteils
//            vers la cible, ±180 = talon vers la cible ; la plante reste fixe tant que le pied est en appui.
//            5e élément 'new' = nouvel appui (pied reposé ailleurs). Absent = pied en l'air (angles ci-dessus).
//            Pour un pied en appui, hanche et cheville viennent de l'IK ; la flexion du genou du pied qui porte
//            le plus de poids fixe la hauteur du bassin.
//   w      : part du poids sur le pied gauche quand les deux pieds sont au sol
//   air    : true = phase aérienne (centre de masse en parabole, h = g·t²/8 entre décollage et réception)
//   phases : { from, to (indices de clés), name, cue, focus: ['tete','appui','genou','hanche','pied'] }
//   ko     : nom en hangeul (dev/recherche/sources-coree.md §1), affiché en petit après le nom FFTDA
//   ghosts : indices des clés montrées en silhouettes ; strike : surface qui frappe ('talon', 'coudepied', 'plante')
//   impact : indice de la clé d'impact (raquette) ; trace : [clé de début, clé de fin] de la trace du pied qui frappe
//
// Format prévu pour Momdolyo tchagui, 360 tolyo tchagui (yaw jusqu'à −420, `air`, réception sur l'autre pied avec 'new')
// et Tuyo tuit tchagui (`air` après la flexion d'impulsion) : voir les tableaux §3, §7 et §9 de la fiche.

// ---------- garde de combat (§1 de la fiche) ----------
// Pieds ≈ 0,62 m [JAXA, 1,5 largeur d'épaules] ; avant −30, arrière −70 talon un peu levé [JAXA, NBT-pas] ;
// poids 50/50 [JAXA] ; genoux 20 (est.) ; bassin −60 [WPST] ; mains hautes [WPST, HIC] ; regard sur la cible [WPST]
// (hd −4 : regard à 1° sous l'horizontale ; avant le 23/12/2026 : 8, regard 13° vers le bas).
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
export const GUARD = {
  pel: [-60, 4, 0], sp: [4, 0, 6], hd: [-4, 0, 52],
  fL: [FRONT[0], FRONT[1], -30, 4], fR: [BACK[0], BACK[1], -70, 12], w: 0.5,
  kneeL: 20, kneeR: 20,
  shL: [62, 18, 20], elL: 105, shR: [38, 16, 28], elR: 118,
};
const G = (o = {}) => ({ ...GUARD, ...o });
// ts (secondes) -> t (0..1)
export function mk(d) {
  d.keys = d.keys.map(k => { const { ts, ...r } = k; return ts == null ? k : { ...r, t: +(ts / d.dur).toFixed(5) }; });
  return d;
}
// bras serrés pendant les rotations (est. : « bras serrés », fiche §2-3)
const TIGHT = { shL: [48, 12, 35], elL: 122, shR: [44, 10, 35], elR: 128 };

export const KICKS = {
  garde: {
    id: 'garde', name: 'Kyeurogui junbi', fr: 'garde de combat', dur: 1.0, loop: true, strike: null,
    keys: [
      G({ t: 0, e: 'l' }),
      // petit rebond : talons qui décollent, CdM ±0,02 m, ≈ 2 Hz [NBT-pas] (chiffres est.)
      G({ t: 0.25, e: 'l', kneeL: 26, kneeR: 26, fL: [FRONT[0], FRONT[1], -30, 2], fR: [BACK[0], BACK[1], -70, 8] }),
      G({ t: 0.5, e: 'l', fL: [FRONT[0], FRONT[1], -30, 9], fR: [BACK[0], BACK[1], -70, 18], kneeL: 17, kneeR: 17 }),
      G({ t: 0.75, e: 'l', kneeL: 26, kneeR: 26, fL: [FRONT[0], FRONT[1], -30, 2], fR: [BACK[0], BACK[1], -70, 8] }),
      G({ t: 1, e: 'l' }),
    ],
    phases: [
      { from: 0, to: 1, name: 'Les pieds', cue: 'De profil, pieds sur une même ligne, écartés d\'une fois et demie tes épaules.', focus: ['appui'] },
      { from: 1, to: 2, name: 'Les genoux', cue: 'Genoux un peu fléchis, poids partagé entre les deux pieds.', focus: ['genou'] },
      { from: 2, to: 3, name: 'Le rebond', cue: 'Les talons décollent à peine : rebond souple, de quoi pousser tout de suite.', focus: ['appui'] },
      { from: 3, to: 4, name: 'Les mains et le regard', cue: 'Mains hautes devant le visage, menton rentré, regard sur la cible.', focus: ['tete'] },
    ],
    ghosts: [], focusSide: { appui: [1, -1] },
  },

  tuit: mk({
    // §2 de la fiche, corrigé le 23/12/2026 (dev/critiques/anatomie.md §1.4) : 1,82 s ; pivot 0,64 s [DL] ; pied décollé 0,55 → impact
    // 0,90 ([KKI11] 0,27 s) ; retour par le demi-tour inverse [KURZ-dwit] en 0,47 s (est. ; avant : 0,21 s).
    // Épaules en avance sur le bassin pendant tout le coup : haut du tronc 97°, bas 62° [LCK07], soit ≈ 35-40 d'écart.
    id: 'tuit', name: 'Tuit tchagui', ko: '뒤차기', fr: 'coup de pied arrière', dur: 1.82, strike: 'talon',
    keys: [
      G({ ts: 0, e: 'l' }),
      // 1. Regard + début du tour : la tête tourne la première, cou −60 à −90 [KURZ-dwit], puis les épaules, puis le bassin ;
      //    le bras du côté du tour s'ouvre pour lancer la rotation (est.)
      G({ ts: 0.17, e: 'l', pel: [-80, 5, 0], sp: [4, 0, -14], hd: [-2, 0, -14], w: 0.56,
        fL: [FRONT[0], FRONT[1], -88, 10], fR: [BACK[0], BACK[1], -70, 20], shL: [54, 12, 32], elL: 114, shR: [34, 30, 14], elR: 104 }),
      // 2. Rotation : les deux pieds pivotent sur la plante, bras qui se serrent (est., [NBT] demi-tour)
      { ts: 0.36, e: 'l', pel: [-124, 5, 0], sp: [4, 0, -26], hd: [-1, 0, -58], w: 0.62,
        fL: [FRONT[0], FRONT[1], -132, 10], fR: [BACK[0], BACK[1], -118, 32], kneeL: 26, kneeR: 24, ...TIGHT },
      // 2b. Transfert du poids : le pied arrière est encore posé (plante, talon levé 18), ≈ 86 % du poids sur l'appui, qui se charge (est.)
      { ts: 0.5, e: 'l', pel: [-148, -4, 0], sp: [0, 0, -32], hd: [0, 0, -72], w: 0.8,
        fL: [FRONT[0], FRONT[1], -162, 10], fR: [BACK[0], BACK[1], -138, 18], kneeL: 30, kneeR: 30, ...TIGHT },
      // 3. Dos à la cible : appui −172, genou 25-30 [XU25, est.] ; le pied droit a quitté le sol et frôle la jambe d'appui [TPS-dwit]
      { ts: 0.67, e: 'l', pel: [-170, 10, 0], sp: [6, 0, -36], hd: [3, 0, -75], w: 1,
        fL: [FRONT[0], FRONT[1], -174, 9], kneeL: 29, hipR: [76, 3, 6], kneeR: 104, ankR: 4, ...TIGHT },
      // 3. Armé : hanche 90-95 [LCK07], genou 120-133 [LC08, LCK07], rot +5 à +10, cheville +10 ; appui ±180 [NBT] ;
      //    (bascule du bassin limitée à +14 : la flexion de la fiche est mesurée cuisse-tronc ; ici hanche 104 + bassin 14 = cuisse à l'horizontale)
      { ts: 0.77, e: 'l', pel: [-184, 14, 0], sp: [6, 0, -38], hd: [4, 0, -75], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [104, 2, 8], kneeR: 128, ankR: 10, ...TIGHT },
      // 4b. Mi-extension : clé intermédiaire pour que le talon file en ligne droite vers la cible (pas d'arc vers le bas)
      { ts: 0.84, e: 'l', pel: [-188, 36, 0], sp: [-4, -4, -39], hd: [-10, -7, -75], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [34, 6, 10], kneeR: 88, ankR: 12, ...TIGHT },
      // 4. Impact : genou ~28 [LC08] (on montre presque tendu sans verrouiller : 12) ; hanche en extension ; cheville +15 ;
      //    bassin penché 54 (est. d'après l'inclinaison 55° [LCK07]) ; épaules 40 en avance [LCK07] : la tête revient à 75° de la
      //    cible, les yeux font le reste (est. ; avant : 117°) ; bras droit le long du flanc, le gauche protège
      { ts: 0.905, e: 'l', pel: [-194, 54, 0], sp: [-12, -8, -40], hd: [-24, -14, -75], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [-30, 12, 12], kneeR: 12, ankR: 15,
        shL: [70, 10, 30], elL: 118, shR: [10, 12, 10], elR: 112 },
      // 5. Ré-armé : hanche 80, genou 120 (talon vers la fesse) [KURZ-dwit]
      { ts: 1.07, e: 'l', ek: 'o', pel: [-184, 18, 0], sp: [4, -2, -34], hd: [0, -4, -75], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 27, hipR: [88, 4, 8], kneeR: 120, ankR: 10, ...TIGHT },
      // 6. Pied posé dos à la cible : plante d'abord, genou 20 ; bassin −170 ; regard toujours sur la cible
      { ts: 1.34, e: 'l', pel: [-172, 10, 0], sp: [4, 0, -24], hd: [2, 0, -72], w: 0.6,
        fL: [FRONT[0], FRONT[1], -174, 8], fR: [BACK[0], BACK[1], -168, 14, 'new'], kneeL: 22, kneeR: 22, ...TIGHT },
      // 7. Retour en garde par le demi-tour inverse [KURZ-dwit] : le pied droit revient derrière
      G({ ts: 1.82, e: 'io' }),
    ],
    phases: [
      { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Les yeux d\'abord, le pied ensuite : tourne la tête vers ton épaule arrière (côté de la jambe qui frappe) avant le reste du corps, et garde la cible par-dessus l\'épaule.', focus: ['tete'] },
      { from: 1, to: 3, name: 'Pivot, le poids passe devant', cue: 'Les épaules tournent, le bassin suit. Pivote sur la plante du pied avant jusqu\'à mettre le talon vers la cible ; le pied arrière reste au sol tant que le poids n\'est pas passé devant.', focus: ['appui', 'tete'] },
      { from: 3, to: 5, name: 'L\'armé', cue: 'Le pied quitte le sol et frôle la jambe d\'appui : genou devant, talon vers la fesse.', focus: ['genou', 'appui'] },
      { from: 5, to: 7, name: 'La frappe', cue: 'Pousse le talon en ligne droite vers la cible, orteils vers le sol. Les épaules restent tournées, le regard passe par-dessus l\'épaule.', focus: ['pied', 'tete'] },
      { from: 7, to: 8, name: 'Le ré-armé', cue: 'Ramène tout de suite le talon vers la fesse, genou en haut.', focus: ['genou'] },
      { from: 8, to: 10, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour pour revenir en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 5, 7, 9], impact: 7, trace: [5, 8],
    src: 'Fiche cinématique §2 : Kim, Kim et Im 2011 (0,27 s de la levée à l\'impact, pied à 11,5 m/s), Lee, Choi et Kim 2007 (hanche et genou à l\'armé ; épaules qui tournent plus que le bassin), Kurz (tête en premier, retour) ; Kukkiwon et KTA d\'après Taekwondobase (« les yeux d\'abord »).',
    est: 'Estimé : bras, tête, répartition du poids avant la levée (≈ 86 % sur l\'appui), durée du retour.',
  }),

  tolyo: mk({
    // §4 de la fiche, corrigé le 23/12/2026 (dev/critiques/anatomie.md §1.3) : pied décollé 0,30 → impact 0,59 ([JP18] 0,21 s, [KF] 0,21 s) ; armé et
    // pivot ensemble [HIC] ; prise d'élan puis poussée [HWANG04, KF] ; retour 0,8 s (69 % du geste dans l'étude [GS17]).
    id: 'tolyo', name: 'Tolyo tchagui', ko: '돌려차기', fr: 'coup de pied circulaire', dur: 1.42, strike: 'coudepied',
    keys: [
      G({ ts: 0, e: 'l' }),
      // 1. Prise d'élan : les épaules partent un peu en arrière (contre-rotation −12 [HWANG04], valeur est.), genoux qui se chargent
      G({ ts: 0.12, e: 'l', pel: [-62, 5, 0], sp: [5, 0, -12], hd: [-4, 0, 70], w: 0.45, kneeL: 26, kneeR: 26,
        fL: [FRONT[0], FRONT[1], -30, 5], fR: [BACK[0], BACK[1], -70, 14], shL: [66, 14, 24], elL: 100, shR: [26, 22, 20], elR: 110 }),
      // 2. Poussée : le poids passe devant (≈ 85 %) pendant que le pied arrière est encore posé, talon levé 46 ; les épaules prennent
      //    15-20 d'avance sur le bassin (est. ; [KF-ARM] : tronc déjà tourné d'environ 60 à la fin de la poussée) ; le bras gauche s'ouvre
      G({ ts: 0.27, e: 'l', pel: [-35, 2, 0], sp: [4, 0, 18], hd: [-4, 0, 20], w: 0.945, kneeL: 26, kneeR: 30,
        fL: [FRONT[0], FRONT[1], -14, 7], fR: [BACK[0], BACK[1], -52, 46], shL: [62, 32, 14], elL: 92, shR: [50, 14, 30], elR: 112 }),
      // 3. Levée du pied : genou 47-50 à la levée [EJ12], ici 60 un peu après ; le genou part vers l'avant
      G({ ts: 0.38, e: 'l', pel: [-14, 4, 8], sp: [3, 0, 16], hd: [-2, 0, 0], w: 1, fR: undefined, kneeL: 24,
        fL: [FRONT[0], FRONT[1], 12, 8], hipR: [26, 18, 16], kneeR: 60, ankR: -34, toeR: -8, shL: [66, 24, 24], elL: 104, shR: [38, 14, 22], elR: 108 }),
      // 4. Armé : genou 96-99 [GS17, JP20] ; hanche 70-90, abd 30-45 (est.) ; genou vers la cible, tibia parallèle au sol [HIC] ;
      //    appui +60 à +90 en même temps [HIC] ; bras droit commence à descendre [KURZ-dol]. Bassin +35 basculé (hanche qui
      //    passe) + abd 55 + rotation interne 45 : seule combinaison qui met le tibia à plat avec le genou vers la cible.
      { ts: 0.49, e: 'l', pel: [35, 0, 30], sp: [2, -4, 6], hd: [2, 2, -36], w: 1,
        fL: [FRONT[0], FRONT[1], 72, 10], kneeL: 22, hipR: [70, 55, 45], kneeR: 98, ankR: -45, toeR: -12,
        shL: [70, 16, 30], elL: 112, shR: [22, 14, 10], elR: 100 },
      // 5. Impact : genou 15-30 [GS17, JP20] (18) ; hanche 30 ; abd 50 ± 4 [GS17] ; rot +15 [GS17] ; cheville −50 à −70 (est.),
      //    orteils tendus ; appui +135 à +180 [KURZ-dol, NBT, TKT] (145 : au-delà de 160 la hanche d'appui dépasse sa rotation) ;
      //    bassin +82 (rotation 122 [GS17]) ; inclinaison loin de la cible 15-25 [JP20] ; bras droit le long du flanc, gauche devant
      //    le visage [KURZ-dol] ; tête ramenée vers la cible par les épaules et le cou (avant : 47° à côté). Le bassin tourne
      //    régulièrement (≈ 450°/s [GS17]), seul le genou fouette (ek 'i').
      { ts: 0.595, e: 'l', ek: 'i', pel: [82, -4, 28], sp: [0, 0, -6], hd: [2, -6, -75], w: 1,
        fL: [FRONT[0], FRONT[1], 145, 8], kneeL: 20, hipR: [30, 55, 15], kneeR: 18, ankR: -60, toeR: -15,
        shL: [72, 18, 35], elL: 112, shR: [-18, 16, 0], elR: 24 },
      // 6. Ré-armé : genou 90-100, hanche 70, abd 40 : retour à l'armé genou haut [KURZ-dol, TKT]
      { ts: 0.735, e: 'l', ek: 'o', pel: [72, 0, 26], sp: [2, -2, -2], hd: [2, -2, -66], w: 1,
        fL: [FRONT[0], FRONT[1], 137, 10], kneeL: 22, hipR: [70, 55, 42], kneeR: 98, ankR: -40, toeR: -8,
        shL: [68, 16, 30], elL: 112, shR: [10, 14, 6], elR: 74 },
      // 7. Descente : la hanche se referme, le genou redescend sous le bassin avant que le pied reparte derrière (est.)
      { ts: 0.91, e: 'l', pel: [22, 4, 10], sp: [3, 0, 4], hd: [-2, 0, -26], w: 1,
        fL: [FRONT[0], FRONT[1], 62, 8], kneeL: 24, hipR: [38, 22, 18], kneeR: 78, ankR: -20,
        shL: [64, 18, 24], elL: 108, shR: [30, 16, 20], elR: 104 },
      // 8. Pied posé derrière, plante puis talon, même garde
      G({ ts: 1.15, e: 'l', pel: [-46, 6, 0], sp: [4, 0, 6], hd: [-4, 0, 40], w: 0.62, fL: [FRONT[0], FRONT[1], -22, 5],
        fR: [BACK[0], BACK[1], -60, 20, 'new'], kneeL: 26, kneeR: 26 }),
      G({ ts: 1.42, e: 'io' }),
    ],
    phases: [
      { from: 0, to: 1, name: 'La prise d\'élan', cue: 'Genoux qui se chargent, épaules un peu en arrière, regard fixé sur la cible.', focus: ['genou', 'tete'] },
      { from: 1, to: 2, name: 'La poussée', cue: 'Pousse le sol avec le pied arrière : le poids passe devant, le talon se lève, les épaules tournent avant le bassin.', focus: ['appui'] },
      { from: 2, to: 4, name: 'Armé et pivot ensemble', cue: 'Genou haut vers la cible, tibia à plat ; le pied d\'appui tourne en même temps.', focus: ['genou', 'appui'] },
      { from: 4, to: 5, name: 'La frappe', cue: 'Tends le genou d\'un coup, orteils pointés, frappe avec le cou-de-pied, talon d\'appui vers la cible. Le bras du même côté descend pour équilibrer.', focus: ['pied', 'appui', 'hanche'] },
      { from: 5, to: 6, name: 'Le ré-armé', cue: 'Ramène le pied, genou toujours haut, avant de le poser.', focus: ['genou'] },
      { from: 6, to: 9, name: 'Retour en garde', cue: 'Referme la hanche, repose le pied derrière, plante puis talon, mains hautes, regard sur la cible.', focus: ['tete'] },
    ],
    ghosts: [0, 4, 5, 6], impact: 5, trace: [4, 6],
    src: 'Fiche cinématique §4 : Gavagan et Sayers 2017 (genou, hanche, bassin 448°/s, pied 14,7 m/s), Jung et Park 2018 et 2020 (durées, genou), Estevan 2012 (levée du pied), Hwang 2004 (contre-mouvement du tronc), Kinoshita et Fujii (rotation du tronc à la poussée), Kurz ; manuel Kukkiwon 2005 d\'après Eom 2021.',
    est: 'Estimé : bras, tête, orteils, cheville, valeurs de la prise d\'élan et du transfert du poids (≈ 85 % devant).',
  }),
};

export const KICK_ORDER = ['garde', 'tuit', 'tolyo'];
// noms affichés dans le parcours -> démo 3D disponible
export const KICK_BY_NAME = { 'Kyeurogui junbi': 'garde', 'Tuit tchagui': 'tuit', 'Tolyo tchagui': 'tolyo', 'Momdolyo tchagui': 'momdolyo', // Momdolyo : drills.js
  // huit coups au sol (kicks2.js)
  'Ap tchagui': 'ap', 'Bandal tchagui': 'bandal', 'Yop tchagui': 'yop', 'Mireu tchagui': 'mireu', 'An tchagui': 'an', 'Bakat tchagui': 'bakat', 'Nelyo tchagui': 'nelyo', 'Furyeu tchagui': 'furyeu',
  // figures avancées (figures.js, lot 3D-3, au club seulement)
  '360 tolyo tchagui': 'f_360tolyo', '540': 'f_540', '540 momdolyo tchagui': 'f_540momdolyo', 'Cheat 720': 'f_720', 'Butterfly twist': 'f_btwist' };
