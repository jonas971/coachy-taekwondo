// Coups de pied en positions clés (angles articulaires), calés sur dev/recherche/cinematique-coups.md.
//
// Conventions (celles de la fiche du chercheur) — jambe DROITE qui frappe, garde pied GAUCHE devant, cible en +Z.
// L'autre jambe est obtenue par miroir (dans le visualiseur).
//   t      : temps normalisé 0..1 (multiplié par `dur`, en secondes)
//   e      : courbe pour arriver à cette clé : 'l' fluide, 'io' arrêt marqué, 'i' accélère (frappe), 'o' freine (retour)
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
// poids 50/50 [JAXA] ; genoux 20 (est.) ; bassin −60 [WPST] ; mains hautes [WPST, HIC] ; regard sur la cible (est.).
const FRONT = [0.04, 0.30], BACK = [-0.08, -0.32];
export const GUARD = {
  pel: [-60, 4, 0], sp: [4, 0, 6], hd: [8, 0, 52],
  fL: [FRONT[0], FRONT[1], -30, 4], fR: [BACK[0], BACK[1], -70, 12], w: 0.5,
  kneeL: 20, kneeR: 20,
  shL: [62, 18, 20], elL: 105, shR: [38, 16, 28], elR: 118,
};
const G = (o = {}) => ({ ...GUARD, ...o });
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

  tuit: {
    // §2 de la fiche : 1,4 s ; levée du pied 0,45 → impact 0,62 (0,24 s, [KKI11] 0,27 s) ; retour par le demi-tour inverse [KURZ-dwit]
    id: 'tuit', name: 'Tuit tchagui', ko: '뒤차기', fr: 'coup de pied arrière', dur: 1.4, strike: 'talon',
    keys: [
      G({ t: 0, e: 'l' }),
      // 1. Regard + début du tour (0,12) : la tête tourne la première, cou −60 à −90 [KURZ-dwit] ; pied d'appui −90 ; bassin −80
      G({ t: 0.12, e: 'l', pel: [-82, 8, 0], sp: [4, 0, -8], hd: [8, 0, -10], w: 0.68,
        fL: [FRONT[0], FRONT[1], -88, 10], fR: [BACK[0], BACK[1], -70, 22], ...TIGHT }),
      // 2. Rotation (0,36) : les deux pieds pivotent sur la plante, le poids passe sur l'appui (est., [NBT] demi-tour)
      { t: 0.34, e: 'l', pel: [-138, 12, 0], sp: [4, 0, -12], hd: [6, 0, -62], w: 0.6,
        fL: [FRONT[0], FRONT[1], -145, 10], fR: [BACK[0], BACK[1], -135, 26], kneeL: 26, kneeR: 24, ...TIGHT },
      // 3. Dos à la cible (0,45) : appui −165, genou 25-30 [XU25, est.] ; bassin −160, pitch +20 ; pied droit quitte le sol : hanche 30, genou 60
      { t: 0.45, e: 'l', pel: [-160, 18, 0], sp: [4, 0, -14], hd: [6, 0, -72], w: 1,
        fL: [FRONT[0], FRONT[1], -168, 10], kneeL: 27, hipR: [36, 4, 4], kneeR: 70, ankR: 6, ...TIGHT },
      // 3. Armé (0,54) : hanche 90-95 [LCK07], genou 120-133 [LC08, LCK07], rot +5 à +10, cheville +10 ; appui ±180 [NBT] ; bassin ±180, pitch +30
      //    (bascule du bassin limitée à +14 : la flexion de la fiche est mesurée cuisse-tronc ; ici hanche 104 + bassin 14 = cuisse à l'horizontale)
      { t: 0.54, e: 'io', pel: [-180, 14, 0], sp: [8, 0, -16], hd: [-2, 0, -80], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [104, 2, 8], kneeR: 128, ankR: 10, ...TIGHT },
      // 4b. Mi-extension (0,585) : clé intermédiaire pour que le talon file en ligne droite vers la cible (pas d'arc vers le bas)
      { t: 0.585, e: 'i', pel: [-182, 40, 0], sp: [2, 0, -20], hd: [-24, 0, -80], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [24, 3, 9], kneeR: 90, ankR: 12, ...TIGHT },
      // 4. Impact (0,62) : genou ~28 [LC08] (on montre presque tendu sans verrouiller : 12 ; avant 6, corrections du 23/12/2026) ; hanche −10 à −20 ; abd 10-20 ; rot +10 ; cheville +15 ;
      //    pitch +35 à +50 (est. d'après l'inclinaison 55° [LCK07]) ; épaules en avance sur le bassin [LCK07]
      // (écart : abd 4 au lieu de 10-20 et bassin −184, pour que le talon file sur la ligne de la cible ; hanche −28, bascule 58
      //  pour un talon à hauteur de ventre, ≈ 1 m)
      { t: 0.62, e: 'l', pel: [-184, 58, 0], sp: [-2, 0, -22], hd: [-40, 0, -80], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 30, hipR: [-28, 4, 10], kneeR: 12, ankR: 15,
        shL: [70, 10, 30], elL: 118, shR: [10, 12, 10], elR: 120 },
      // 5. Ré-armé (0,72) : hanche 80, genou 120 (talon vers la fesse) [KURZ-dwit]
      { t: 0.72, e: 'o', pel: [-180, 16, 0], sp: [6, 0, -16], hd: [-4, 0, -78], w: 1,
        fL: [FRONT[0], FRONT[1], -180, 8], kneeL: 27, hipR: [92, 4, 8], kneeR: 122, ankR: 10, ...TIGHT },
      // 6. Pied posé dos à la cible (0,85) : pied droit posé, genou 20 ; bassin −170, pitch +10
      { t: 0.85, e: 'io', pel: [-172, 8, 0], sp: [4, 0, -10], hd: [6, 0, -70], w: 0.55,
        fL: [FRONT[0], FRONT[1], -175, 6], fR: [BACK[0], BACK[1], -170, 8, 'new'], kneeL: 20, kneeR: 20, ...TIGHT },
      // 7. Retour en garde (1,00) par le demi-tour inverse [KURZ-dwit] : le pied droit revient derrière
      G({ t: 1, e: 'io' }),
    ],
    phases: [
      { from: 0, to: 1, name: 'Le regard part en premier', cue: 'Les yeux d\'abord, le pied ensuite : tourne la tête vers ton épaule arrière (côté de la jambe qui frappe) avant le reste du corps, et garde la cible par-dessus l\'épaule.', focus: ['tete'] },
      { from: 1, to: 3, name: 'Pivot, dos à la cible', cue: 'Pivote sur la plante du pied avant jusqu\'à mettre le talon vers la cible.', focus: ['appui', 'tete'] },
      { from: 3, to: 4, name: 'L\'armé', cue: 'Genou devant, près de la jambe d\'appui, talon vers la fesse.', focus: ['genou', 'appui'] },
      { from: 4, to: 6, name: 'La frappe', cue: 'Pousse le talon en ligne droite vers la cible, orteils vers le sol.', focus: ['pied', 'tete'] },
      { from: 6, to: 7, name: 'Le ré-armé', cue: 'Ramène tout de suite le talon vers la fesse, genou en haut.', focus: ['genou'] },
      { from: 7, to: 9, name: 'Retour en garde', cue: 'Pose le pied dos à la cible, puis refais le demi-tour pour revenir en garde.', focus: ['appui'] },
    ],
    ghosts: [0, 4, 6, 8], impact: 6, trace: [4, 7],
  },

  tolyo: {
    // §4 de la fiche : 1,1 s ; levée 0,19 → impact 0,38 (0,21 s [JP18]) ; armé et pivot ensemble [HIC]
    id: 'tolyo', name: 'Tolyo tchagui', ko: '돌려차기', fr: 'coup de pied circulaire', dur: 1.1, strike: 'coudepied',
    keys: [
      G({ t: 0, e: 'l' }),
      // 1. Transfert sur l'appui, levée du pied (0,19) : hanche 0-10, genou 50 [EJ12] ; appui −20, genou 20 ; bassin −45
      G({ t: 0.19, e: 'l', pel: [-42, 4, 0], hd: [8, 0, 40], w: 1, fR: undefined,
        fL: [FRONT[0], FRONT[1], -18, 6], hipR: [8, 4, 0], kneeR: 50, ankR: -20 }),
      // 2. Armé (0,30) : genou 96-99 [GS17, JP20] ; hanche 70-90, abd 30-45 (est.) ; genou vers la cible, tibia parallèle au sol [HIC] ;
      //    appui +60 à +90 en même temps [HIC] ; bassin 0 à +20 ; tronc qui commence à s'éloigner de la cible (est.) ;
      //    bras droit commence à descendre [KURZ-dol]. Bassin +35 basculé (hanche qui passe) + abd 55 + rotation interne 45 :
      //    seule combinaison qui met le tibia à plat avec le genou vers la cible (vérifié sur le squelette) ; appui +72.
      { t: 0.3, e: 'l', pel: [35, 0, 30], sp: [2, -4, 4], hd: [8, 4, -22], w: 1,
        fL: [FRONT[0], FRONT[1], 72, 10], kneeL: 22, hipR: [70, 55, 45], kneeR: 98, ankR: -45,
        shL: [70, 16, 30], elL: 112, shR: [22, 14, 10], elR: 100 },
      // 3. Impact (0,38) : genou 15-30 [GS17, JP20] (20) ; hanche 35-45 [GS17, EJ12] ; abd 50 ± 4 [GS17] ; rot +15 [GS17] ;
      //    cheville −50 à −70 (est.) ; appui +135 à +180 [KURZ-dol, NBT, TKT] ; bassin +50 à +70 (rotation 122 [GS17]) ;
      //    inclinaison loin de la cible 15-25 à hauteur du corps [JP20] (côté gauche : side +) ; bras droit le long du flanc,
      //    gauche devant le visage [KURZ-dol].
      //    Bassin +82 et appui +145 (corrections du 23/12/2026 ; avant : +78 et +122, talon d'appui à 58° de la cible) :
      //    mesuré sur le squelette, rotation externe de la hanche d'appui 41° (limite 55) et torsion de la cheville 22° (avant
      //    29°) ; plus loin (+160), la hanche passerait 55-70°. Talon d'appui à 35° de la cible, dans la fourchette 135-180 des
      //    sources. La flexion de hanche descend à 30 pour garder la cuisse vers la cible.
      //    Genou 18 (avant 14, sous la fourchette 15-30) : le genou « claque » (extension la plus grande à l'impact, puis
      //    ré-armé tout de suite), sans verrouiller.
      { t: 0.38, e: 'i', pel: [82, -4, 28], sp: [0, 0, 6], hd: [10, -10, -40], w: 1,
        fL: [FRONT[0], FRONT[1], 145, 8], kneeL: 20, hipR: [30, 55, 15], kneeR: 18, ankR: -60,
        shL: [72, 18, 35], elL: 112, shR: [-18, 16, 0], elR: 24 },
      // 4. Ré-armé (0,50) : genou 90-100, hanche 70, abd 40 : retour à l'armé genou haut [KURZ-dol, TKT] ; appui gardé ; bassin +70
      { t: 0.5, e: 'o', pel: [70, 0, 26], sp: [2, -2, 6], hd: [8, 0, -34], w: 1,
        fL: [FRONT[0], FRONT[1], 137, 10], kneeL: 22, hipR: [70, 55, 42], kneeR: 98, ankR: -40,
        shL: [68, 16, 30], elL: 112, shR: [24, 14, 10], elR: 100 },
      // 5. Pied posé derrière, même garde (0,75) : appui revient vers −20 (est.) ; bassin −40
      G({ t: 0.75, e: 'io', pel: [-48, 4, 0], hd: [8, 0, 42], w: 0.65, fL: [FRONT[0], FRONT[1], -26, 4],
        fR: [BACK[0], BACK[1], -58, 10, 'new'], kneeR: 22 }),
      G({ t: 1, e: 'io' }),
    ],
    phases: [
      { from: 0, to: 1, name: 'Le poids passe devant', cue: 'Charge la jambe avant : le pied arrière se décolle.', focus: ['appui'] },
      { from: 1, to: 2, name: 'Armé et pivot ensemble', cue: 'Genou haut vers la cible, tibia à plat ; le pied d\'appui tourne en même temps.', focus: ['genou', 'appui'] },
      { from: 2, to: 3, name: 'La frappe', cue: 'Tends le genou d\'un coup, frappe avec le cou-de-pied, talon d\'appui vers la cible.', focus: ['pied', 'appui', 'hanche'] },
      { from: 3, to: 4, name: 'Le ré-armé', cue: 'Ramène le pied, genou toujours haut, avant de le poser.', focus: ['genou'] },
      { from: 4, to: 6, name: 'Retour en garde', cue: 'Repose le pied derrière, mains hautes, regard sur la cible.', focus: ['tete'] },
    ],
    ghosts: [0, 2, 3, 4], impact: 3, trace: [2, 4],
  },
};

export const KICK_ORDER = ['garde', 'tuit', 'tolyo'];
// noms affichés dans le parcours -> démo 3D disponible
export const KICK_BY_NAME = { 'Kyeurogui junbi': 'garde', 'Tuit tchagui': 'tuit', 'Tolyo tchagui': 'tolyo', 'Momdolyo tchagui': 'momdolyo', // Momdolyo : drills.js
  // figures avancées (figures.js, lot 3D-3, au club seulement)
  '360 tolyo tchagui': 'f_360tolyo', '540': 'f_540', '540 momdolyo tchagui': 'f_540momdolyo', 'Cheat 720': 'f_720', 'Butterfly twist': 'f_btwist' };
