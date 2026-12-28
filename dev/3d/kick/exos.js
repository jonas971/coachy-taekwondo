// Les 54 exercices (force, gainage, mobilité, équilibre, échauffement, étirements) avec le même personnage que les coups
// (demande de Jonas, 27/12/2026 : « ce serait bien d'en avoir partout mais que ce soit propre »). id = 'x_' + id de l'exercice.
// Même format de clé que kicks.js (angles, jambe DROITE qui travaille), plus :
//   fL/fR[5]     : hauteur de l'appui (chaise) ; talon négatif = pointe relevée, appui sur le talon
//   hL/hR        : [x, y, z, 'sol' | 'mur' | 'libre', coude [x, y, z]] main posée à cet endroit (IK du bras)
//   root         : [x, z] = exercice au sol ; hauteur réglée à chaque image pour que la partie `on` touche le tapis
//   pin          : articulation gardée à la verticale de root ; line : corps droit tendu depuis les plantes de pieds (planches)
//   props        : chaise, mur, haltères, serviette ; cam : direction de la caméra
// Gestes écrits d'après les consignes de chaque fiche ; angles estimés (est.), contrôlés dans dev/tests/exotest.py.
const mk = (id, dur, keys, o = {}) => ({ id: 'x_' + id, name: 'x_' + id, exo: true, dur, loop: true, strike: null, phases: [{ from: 0, to: keys.length - 1, name: '', cue: '', focus: [] }], ...o,
  keys: keys.map(([ts, ...parts]) => ({ e: 'io', ...Object.assign({}, ...parts), t: +(ts / dur).toFixed(5) })) });
const both = (a, el) => ({ shL: a, shR: a, elL: el, elR: el });
const GARDE = both([48, 14, 28], 112), DEVANT = both([82, 4, 0], 8), LONG = both([4, 9, 0], 14), TETE = both([128, 62, 0], 130);
const TAILLE = { hL: [0, 0, 0, 'hanche', [1, 0, -0.35]], hR: [0, 0, 0, 'hanche', [-1, 0, -0.35]], fist: 0.7 };   // mains sur la taille
const knees = (l, r = l) => ({ kneeL: l, kneeR: r });
const feet = (x = 0.11, yaw = 8, z = 0, h = 0) => ({ fL: [x, z, yaw, h], fR: [-x, z, -yaw, h] });
const UP = { pel: [0, 3, 0], sp: [0, 0, 0], hd: [0, 0, 0], ...feet(), ...knees(4), w: 0.5 };
const ONE = { pel: [0, 3, 0], sp: [0, 0, 0], hd: [0, 0, 0], fL: [0.03, 0, 6, 0], fR: null, kneeL: 12, w: 1, ...GARDE };   // appui gauche, jambe droite libre
const MURG = { hL: [0.62, 1.2, 0.1, 'murG', [0.3, -1, -0.3]] }, WALLG = ['murG'];   // main gauche au mur, à côté de soi
const DOS = { root: [0, 0], on: 'tronc', pel: [0, -90, 0], sp: [0, 0, 0], hd: [8, 0, 0], shL: [-6, 24, 0], shR: [-6, 24, 0], elL: 6, elR: 6, fist: 0.1 };
const PAUMES = { hL: [0.3, 0, 0.0, 'sol', [1, 0.25, -0.2]], hR: [-0.3, 0, 0.0, 'sol', [-1, 0.25, -0.2]] };   // bras au sol, paumes à plat
const COTE = [-1, 0.42, 0.25], COTE_BAS = [-1, 0.5, 0.35], BIAIS = [-0.75, 0.22, 0.75], FACE = [-0.18, 0.16, 1];
const sol = (x, z, pole = [0.7, 0.2, -0.7]) => [x, 0, z, 'sol', pole], solR = (x, z, pole = [-0.7, 0.2, -0.7]) => [-x, 0, z, 'sol', pole];
// planche haute : corps droit des plantes à la tête ; la bascule du bassin fixe la hauteur des épaules
const HAUT = { line: true, root: [0, 0], fL: [0.09, -0.95, 0, 72], fR: [-0.09, -0.95, 0, 72], pel: [0, 76, 0], sp: [0, 0, 0], hd: [-16, 0, 0], hipL: [0, 2, 0], hipR: [0, 2, 0], ...knees(0), fist: 0 };
const PIED_DOS = (x = 0.1, z = 0.46) => ({ fL: [x, z, 0, 0], fR: [-x, z, 0, 0] });
const MARCHE = { pel: [0, 3, 0], sp: [0, 0, 0], hd: [0, 0, 0] };
const ALT = (hip, knee, ank) => [
  [0, MARCHE, { fL: [0.08, 0, 4, 0], fR: null, w: 1, kneeL: 5, hipR: hip, kneeR: knee, ankR: ank, shL: [38, 8, 8], elL: 92, shR: [-22, 8, 0], elR: 78 }],
  [0.5, MARCHE, { fL: [0.08, 0, 4, 0], fR: [-0.08, 0, -4, 0], w: 0.5, ...knees(10), shL: [8, 8, 4], elL: 85, shR: [8, 8, 4], elR: 85 }],
  [1.0, MARCHE, { fL: null, fR: [-0.08, 0, -4, 0], w: 0, kneeR: 5, hipL: hip, kneeL: knee, ankL: ank, shR: [38, 8, 8], elR: 92, shL: [-22, 8, 0], elL: 78 }],
  [1.5, MARCHE, { fL: [0.08, 0, 4, 0], fR: [-0.08, 0, -4, 0], w: 0.5, ...knees(10), shL: [8, 8, 4], elL: 85, shR: [8, 8, 4], elR: 85 }],
  [2.0, MARCHE, { fL: [0.08, 0, 4, 0], fR: null, w: 1, kneeL: 5, hipR: hip, kneeR: knee, ankR: ank, shL: [38, 8, 8], elL: 92, shR: [-22, 8, 0], elR: 78 }]];
const G0 = { pel: [-50, 4, 0], sp: [2, 0, 4], hd: [0, 0, 44], fL: [0.05, 0.26, -25, 4], fR: [-0.07, -0.26, -60, 12], ...knees(20), w: 0.5, shL: [62, 16, 20], elL: 105, shR: [40, 16, 28], elR: 118 };

const L = [
  // ===== force des jambes
  mk('squat', 3.4, [[0, UP, DEVANT], [1.5, UP, DEVANT, { pel: [0, 34, 0], sp: [-6, 0, 0], hd: [-16, 0, 0], ...knees(104), ...feet(0.17, 14) }], [1.9, UP, DEVANT, { pel: [0, 34, 0], sp: [-6, 0, 0], hd: [-16, 0, 0], ...knees(104) }], [3.4, UP, DEVANT]].map(k => [k[0], ...k.slice(1), feet(0.17, 14)]), { cam: BIAIS }),
  mk('lunge', 4.4, [[0, UP, GARDE], [0.55, UP, GARDE, { fR: null, w: 1, kneeL: 14, hipR: [48, 2, 0], kneeR: 62, ankR: 5 }],
    [1.1, UP, GARDE, { fL: [0.11, 0, 4, 40], fR: [-0.1, 0.86, -2, 0], w: 0.4, kneeR: 34, kneeL: 24 }], [2.0, UP, GARDE, { fL: [0.11, 0, 4, 52], fR: [-0.1, 0.86, -2, 0], w: 0.4, kneeR: 92, kneeL: 88, pel: [0, 6, 0] }],
    [2.3, UP, GARDE, { fL: [0.11, 0, 4, 52], fR: [-0.1, 0.86, -2, 0], w: 0.4, kneeR: 92, kneeL: 88, pel: [0, 6, 0] }], [3.2, UP, GARDE, { fL: [0.11, 0, 4, 40], fR: [-0.1, 0.86, -2, 0], w: 0.4, kneeR: 34, kneeL: 24 }],
    [3.8, UP, GARDE, { fR: null, w: 1, kneeL: 14, hipR: [48, 2, 0], kneeR: 62, ankR: 5 }], [4.4, UP, GARDE]], { cam: COTE }),
  mk('bulgarian', 3.6, [0, 1.6, 2.0, 3.6].map((t, i) => [t, GARDE, { pel: [0, i % 3 ? 14 : 8, 0], sp: [0, 0, 0], hd: [-6, 0, 0], fR: [-0.09, 0.4, -4, 0], fL: [0.09, -0.34, 0, i % 3 ? 104 : 84, 'keep', 0.45], w: 0.2, kneeR: i % 3 ? 78 : 16, kneeL: 60 }]), { cam: COTE, props: [['chaise', 0.0, -0.36, -1]] }),
  mk('stepup', 4.2, [[0, UP, GARDE, { fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0.75, kneeL: 6, kneeR: 88, pel: [0, 12, 0] }],
    [0.6, UP, GARDE, { fL: [0.11, 0, 6, 24], fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0.24, kneeR: 86, kneeL: 10, pel: [0, 26, 0], hd: [-10, 0, 0] }],
    [1.6, UP, GARDE, { fL: null, fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0, kneeR: 8, hipL: [38, 2, 0], kneeL: 62, ankL: 0 }], [2.1, UP, GARDE, { fL: null, fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0, kneeR: 8, hipL: [38, 2, 0], kneeL: 62, ankL: 0 }],
    [3.4, UP, GARDE, { fL: [0.11, 0, 6, 24], fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0.24, kneeR: 86, kneeL: 10, pel: [0, 26, 0], hd: [-10, 0, 0] }], [4.2, UP, GARDE, { fR: [-0.1, 0.42, -4, 0, 'keep', 0.45], w: 0.75, kneeL: 6, kneeR: 88, pel: [0, 12, 0] }]], { cam: COTE, props: [['marche', -0.02, 0.42, 1]] }),
  mk('goodmorning', 3.6, [0, 1.6, 2.0, 3.6].map((t, i) => [t, UP, TETE, { fist: 0.3, ...feet(0.13), ...(i % 3 ? { pel: [0, 66, 0], sp: [4, 0, 0], hd: [-18, 0, 0], ...knees(20) } : knees(10)) }]), { cam: COTE }),
  mk('slrdl', 4.0, [[0, ONE, LONG, { hipR: [8, 2, 0], kneeR: 22, ankR: -10 }], ...[1.8, 2.3].map(t => [t, ONE, { pel: [0, 78, 0], hd: [-24, 0, 0], kneeL: 20, hipR: [2, 2, 0], kneeR: 4, ankR: 0, ...both([76, 4, 0], 6), fist: 0.4 }]), [4.0, ONE, LONG, { hipR: [8, 2, 0], kneeR: 22, ankR: -10 }]], { cam: COTE }),
  mk('bridge', 3.4, [0, 1.3, 2.0, 3.4].map((t, i) => [t, DOS, PAUMES, PIED_DOS(), i % 3 ? { pel: [0, -118, 0], hd: [42, 0, 0], on: 'haut' } : { on: 'haut' }]), { cam: COTE_BAS }),
  mk('slbridge', 3.4, [0, 1.3, 2.0, 3.4].map((t, i) => [t, DOS, PAUMES, { on: 'haut', fL: [0.08, 0.44, 0, 0], fR: null, kneeR: 2, ankR: 5 }, i % 3 ? { pel: [0, -118, 0], hd: [42, 0, 0], hipR: [18, 2, 0] } : { hipR: [38, 2, 0] }]), { cam: COTE_BAS }),
  mk('glutemed', 3.2, [0, 1.3, 1.8, 3.2].map((t, i) => [t, { root: [0, 0], on: 'flanc', dy: 0.01, pel: [0, 90, 0, -90], sp: [0, -14, 0], hd: [0, 4, 0], hipL: [42, 0, 0], kneeL: 78, ankL: 0, hipR: [-4, i % 3 ? 34 : 2, 6], kneeR: 0, ankR: 14, hL: [-0.12, 0.06, 0.8, 'libre', [-0.5, 0, 1]], shR: [48, 0, 40], elR: 72, fist: 0.2 }]), { cam: [-1, 0.45, 0.02] }),
  mk('latwalk', 3.2, [[0, -0.18, 0.12, 0.5], [0.4, -0.18, null, 0], [0.8, -0.18, 0.42, 0.5], [1.2, null, 0.42, 1], [1.6, 0.12, 0.42, 0.5], [2.0, null, 0.42, 1], [2.4, -0.18, 0.42, 0.5], [2.8, -0.18, null, 0], [3.2, -0.18, 0.12, 0.5]].map(([t, r, l, w]) =>
    [t, { pel: [0, 24, 0], sp: [-4, 0, 0], hd: [-12, 0, 0], ...knees(68), w, fL: l == null ? null : [l, 0, 0, 0], fR: r == null ? null : [r, 0, 0, 0], hipL: [62, 8, 0], hipR: [62, 8, 0], ankL: 8, ankR: 8, ...GARDE }]), { cam: FACE }),
  mk('legcurl', 3.6, [0, 1.5, 1.9, 3.6].map((t, i) => [t, DOS, PAUMES, { on: 'haut', pel: [0, i % 3 ? -118 : -106, 0], hd: [i % 3 ? 42 : 32, 0, 0], fL: [0.09, i % 3 ? 0.42 : 0.74, 0, -22], fR: [-0.09, i % 3 ? 0.42 : 0.74, 0, -22], glisse: true }]), { cam: COTE_BAS, props: [['serviette']] }),
  mk('calf', 2.8, [0, 1.0, 1.5, 2.8].map((t, i) => [t, UP, LONG, feet(0.1, 4, 0, i % 3 ? 40 : 0), knees(3)]), { cam: BIAIS }),
  mk('slcalf', 2.8, [0, 1.0, 1.5, 2.8].map((t, i) => [t, ONE, LONG, MURG, { fL: [0.05, 0, 4, i % 3 ? 38 : 0], kneeL: 4, hipR: [6, 2, 0], kneeR: 74, ankR: -20, fist: 0 }]), { cam: BIAIS, props: WALLG }),
  mk('calftib', 4.2, [[0, 0], [0.9, 38], [1.3, 38], [2.2, 0], [2.9, -20], [3.3, -20], [4.2, 0]].map(([t, h]) => [t, UP, LONG, MURG, { fist: 0, fL: [0.1, 0, 4, h], fR: [-0.1, 0, -4, h], ...knees(h < 0 ? 6 : 3) }]), { cam: BIAIS, props: WALLG }),
  mk('goblet', 3.4, [0, 1.5, 1.9, 3.4].map((t, i) => [t, UP, both([38, 2, 30], 128), feet(0.19, 18), i % 3 ? { pel: [0, 26, 0], sp: [-6, 0, 0], hd: [-12, 0, 0], ...knees(106) } : {}]), { cam: BIAIS, props: [['halterePoitrine']] }),
  mk('dbrdl', 3.6, [0, 1.6, 2.0, 3.6].map((t, i) => [t, UP, feet(0.12, 4), i % 3 ? { pel: [0, 70, 0], hd: [-20, 0, 0], ...knees(16), ...both([64, 2, 0], 4) } : { ...knees(6), ...both([10, 10, 0], 8) }]), { cam: COTE, props: [['halteres']] }),
  // ===== gainage et rotation
  mk('deadbug', 4.0, [[0, 0], [1.4, 1], [1.7, 1], [2.0, 0], [3.4, -1], [3.7, -1], [4.0, 0]].map(([t, a], i) => [[0, 1.1, 1.5, 2.4, 3.5, 3.9, 4.8][i] / 1.2, DOS, { fist: 0.2, ...both([92, 4, 0], 4), hipL: [90, 2, 0], hipR: [90, 2, 0], ...knees(90), ...(a > 0 ? { hipR: [14, 2, 0], kneeR: 6, shL: [166, 6, 0] } : a < 0 ? { hipL: [14, 2, 0], kneeL: 6, shR: [166, 6, 0] } : {}) }]), { cam: COTE_BAS }),
  mk('hollow', 3.6, [[0, DOS, { ...both([60, 10, 0], 6), hipL: [70, 2, 0], hipR: [70, 2, 0], ...knees(80) }], ...[1.2, 2.6].map((t, i) => [t, DOS, { sp: [34, 0, 0], hd: [16, 0, 0], ...both([140, 6, 0], 6), hipL: [i ? 26 : 25, 2, 0], hipR: [i ? 26 : 25, 2, 0], ...knees(4), ankL: -25, ankR: -25 }]), [3.6, DOS, { ...both([60, 10, 0], 6), hipL: [70, 2, 0], hipR: [70, 2, 0], ...knees(80) }]], { cam: COTE_BAS }),
  mk('plank', 3.0, [0, 1.5, 3.0].map((t, i) => [t, HAUT, { pel: [0, 84, 0], hd: [-10, 0, 0], sp: [i === 1 ? 2 : 0, 0, 0], hL: [0, 0, 1, 'avantbras', [0, -1, -0.6]], hR: [0, 0, 1, 'avantbras', [0, -1, -0.6]], fist: 1 }]), { cam: COTE }),
  mk('shtap', 3.2, [[0, 0], [0.6, 1], [0.9, 1], [1.6, 0], [2.2, -1], [2.5, -1], [3.2, 0]].map(([t, a]) => [t, HAUT, { fL: [0.2, -0.95, 0, 72], fR: [-0.2, -0.95, 0, 72], hipL: [0, 7, 0], hipR: [0, 7, 0], hL: a > 0 ? null : sol(0.19, 0.37), hR: a < 0 ? null : solR(0.19, 0.37), shL: [78, -18, 40], elL: 126, shR: [78, -18, 40], elR: 126 }]), { cam: BIAIS }),
  mk('kneeside', 3.6, [0, 1.2, 2.4, 3.6].map((t, i) => [t, { root: [0, -0.45], pin: 'knee1', on: 'corps', pel: [0, i % 3 ? 70 : 79, 0, -90], sp: [0, i % 3 ? 0 : -20, 0], hd: [0, 0, 0], hipL: [6, 0, 0], hipR: [6, 0, 0], ...knees(88), ankL: -20, ankR: -20, hL: [-1, 0, 0, 'avantbras', [0.6, -1, 0]], shR: [10, 6, 0], elR: 10, fist: 0.6 }]), { cam: [-1, 0.3, 0.1] }),
  mk('threadneedle', 4.2, [[0, 0], [0.8, 0.5], [1.6, 1], [2.1, 1], [2.9, 0.5], [3.7, 0], [4.2, 0]].map(([t, a]) => [t, { root: [0, -0.95], pin: 'ankle1', on: 'pieds', pel: [0, 77, 0, -90 + 28 * a], sp: [6 * a, 0, 30 * a], hd: [0, 0, -10 + 20 * a], hipL: [0, 0, 0], hipR: [6, 0, 0], ...knees(2), hL: [-1, 0, 0, 'avantbras', [0.6, -1, 0]], e: a === 0.5 ? 'l' : 'io', hR: [[0, 1.12, 0.3, 'libre', [-0.1, 0.1, -1]], [-0.46, 0.62, 0.32, 'libre', [-0.1, 0.1, -1]], [0.22, 0.14, 0.3, 'libre', [-0.1, 0.1, -1]]][a * 2], shR: [4, 92, 0], elR: 4, fist: 0.2 }]), { cam: [-1, 0.3, 0.1] }),
  mk('twist', 3.2, [[0, 0], [0.7, 1], [1.0, 1], [2.3, -1], [2.6, -1], [3.2, 0]].map(([t, a]) => [t, { root: [0, 0], on: 'bassin', pel: [0, -34, 0], sp: [8, 0, a * 38], hd: [6, 0, a * 10], fL: [0.1, 0.56, 0, 0], fR: [-0.1, 0.56, 0, 0], ...both([52, 0, 30], 78) }]), { cam: BIAIS }),
  mk('birddog', 4.0, [[0, 0], [0.8, 1], [1.5, 1], [2.0, 0], [2.8, -1], [3.5, -1], [4.0, 0]].map(([t, a]) => [t, { root: [0, -0.02], pin: a > 0 ? 'knee1' : a < 0 ? 'knee-1' : 'kneeC', on: a > 0 ? 'genouG' : a < 0 ? 'genouD' : 'genoux', pel: [0, 75, 0], sp: [0, 0, 0], hd: [-10, 0, 0], hipL: [a < 0 ? 0 : 86, 4, 0], hipR: [a > 0 ? 0 : 86, 4, 0], kneeL: a < 0 ? 2 : 88, kneeR: a > 0 ? 2 : 88, ankL: -40, ankR: -40, hL: a > 0 ? null : sol(0.17, 0.42), hR: a < 0 ? null : solR(0.17, 0.42), ...both([168, 6, 0], 4), fist: 0 }]), { cam: COTE }),
  mk('legraise', 3.6, [0, 1.5, 1.9, 3.6].map((t, i) => [t, DOS, PAUMES, { hipL: [i % 3 ? 88 : 10, 1, 0], hipR: [i % 3 ? 88 : 10, 1, 0], ...knees(3), ankL: -20, ankR: -20 }]), { cam: COTE_BAS }),
  mk('kneepushup', 3.0, [0, 1.3, 1.6, 3.0].map((t, i) => [t, { root: [0, -0.62], pin: 'kneeC', on: 'genoux', pel: [0, i % 3 ? 82 : 58, 0], sp: [0, 0, 0], hd: [-14, 0, 0], hipL: [0, 3, 0], hipR: [0, 3, 0], ...knees(78), ankL: -30, ankR: -30, hL: sol(0.23, 0.3), hR: solR(0.23, 0.3), fist: 0 }]), { cam: COTE }),
  mk('pushup', 3.0, [0, 1.3, 1.6, 3.0].map((t, i) => [t, HAUT, { pel: [0, i % 3 ? 87 : 76, 0], hd: [-12, 0, 0], hL: sol(0.23, 0.37), hR: solR(0.23, 0.37) }]), { cam: COTE }),
  mk('kcore', 9.6, [], {}),
  // ===== mobilité des hanches
  mk('frontraise', 3.6, [0, 1.6, 2.0, 3.6].map((t, i) => [t, ONE, MURG, { fist: 0.1, shR: [6, 12, 0], elR: 12, hipR: [i % 3 ? 82 : 2, 2, 0], kneeR: 3, ankR: 12, kneeL: 6 }]), { cam: COTE, props: WALLG }),
  mk('sideraise', 3.6, [0, 1.6, 2.0, 3.6].map((t, i) => [t, ONE, MURG, { fist: 0.1, shR: [6, 14, 0], elR: 12, hipR: [0, i % 3 ? 46 : 4, 0], kneeR: 3, ankR: 12, kneeL: 6, pel: [0, 2, i % 3 ? 5 : 0], sp: [0, i % 3 ? -4 : 0, 0] }]), { cam: FACE, props: WALLG }),
  mk('chamber', 4.2, [[0, UP, GARDE], ...[1.0, 3.2].map(t => [t, ONE, { hipR: [102, 2, 0], kneeR: 128, ankR: -20, fL: [0.11, 0, 8, 0] }]), [4.2, UP, GARDE]], { cam: COTE }),
  mk('chamberext', 5.0, [[0, UP, GARDE], [0.9, ONE, { hipR: [98, 2, 0], kneeR: 122, ankR: 0, fL: [0.11, 0, 8, 0] }], ...[2.2, 2.7].map(t => [t, ONE, { hipR: [88, 2, 0], kneeR: 8, ankR: -10, toeR: 25, pel: [0, -6, 0], fL: [0.11, 0, 8, 0] }]), [4.0, ONE, { hipR: [98, 2, 0], kneeR: 122, ankR: 0, fL: [0.11, 0, 8, 0] }], [5.0, UP, GARDE]], { cam: COTE }),
  mk('hipcircle', 4.6, [[0, [2, 4, 0], 8], [1.1, [92, 0, 0], 95], [2.0, [84, 42, -20], 95], [2.8, [40, 66, -20], 92], [3.6, [4, 30, -8], 60], [4.6, [2, 4, 0], 8]].map(([t, h, k]) => [t, ONE, MURG, { fist: 0.1, e: 'l', shR: [10, 16, 0], elR: 14, hipR: h, kneeR: k, ankR: -5, kneeL: 6 }]), { cam: [-0.45, 0.18, 0.9], props: WALLG }),
  mk('cossack', 5.0, [[0, 0], [1.2, 1], [1.8, 1], [2.5, 0], [3.7, -1], [4.3, -1], [5.0, 0]].map(([t, a]) => [t, { pel: [0, a ? 34 : 8, 0], sp: [-4, 0, 0], hd: [-14, 0, 0], fL: a > 0 ? [0.55, 0, 30, -18] : [0.55, 0, 30, 0], fR: a < 0 ? [-0.55, 0, -30, -18] : [-0.55, 0, -30, 0], w: a > 0 ? 0.1 : a < 0 ? 0.9 : 0.5, comOff: [0, a ? -0.045 : 0], kneeR: a > 0 ? 88 : 4, kneeL: a < 0 ? 88 : 4, ...DEVANT, elL: 60, elR: 60 }]), { cam: FACE }),
  mk('lowlunge', 4.4, [0, 1.8, 2.6, 4.4].map((t, i) => [t, { root: [0, i % 3 ? 0.02 : -0.16], abs: true, on: 'genouG', pin: null, pel: [0, i % 3 ? 2 : 6, 0], sp: [0, 0, 0], hd: [0, 0, 0], fR: [-0.1, 0.42, -2, 0], hipL: [i % 3 ? -26 : -4, 0, 0], kneeL: i % 3 ? 62 : 84, ankL: -45, ...GARDE }]), { cam: COTE }),
  mk('crescent', 3.6, [[0, [2, 6, 0]], [0.9, [52, 52, 0]], [1.7, [84, 14, 0]], [2.4, [58, -16, 0]], [3.6, [2, 6, 0]]].map(([t, h]) => [t, ONE, { e: 'l', hipR: h, kneeR: 8, ankR: 14, kneeL: 10 }]), { cam: FACE }),
  // ===== pivot et équilibre
  mk('balance', 4.0, [0, 1.3, 2.7, 4.0].map((t, i) => [t, ONE, { e: 'l', pel: [[-2, 0, 2, -2][i], 3, [0, 1.5, -1, 0][i]], hipR: [62, 4, 0], kneeR: 82, ankR: -8, kneeL: [14, 17, 13, 14][i] }]), { cam: COTE }),
  mk('balanceeyes', 4.0, [0, 1.0, 2.0, 3.0, 4.0].map((t, i) => [t, ONE, { e: 'l', pel: [[-3, 1, 3, -1, -3][i], 3, [0, 3, -2, 2, 0][i]], sp: [0, [0, -3, 2, -2, 0][i], 0], hipR: [58, 6, 0], kneeR: 82, ankR: -8, kneeL: [14, 19, 13, 17, 14][i], ...both([40, [30, 40, 28, 36, 30][i], 10], 70) }]), { cam: COTE, props: ['bandeau'] }),
  mk('chamberball', 4.4, [[0, G0], ...[1.2, 3.2].map(t => [t, G0, { pel: [58, 10, 14], sp: [0, -10, -20], hd: [0, 0, -34], fL: [0.05, 0.26, 76, 30], fR: null, w: 1, kneeL: 12, hipR: [70, 44, 12], kneeR: 122, ankR: -30 }]), [4.4, G0]], { cam: [-0.8, 0.18, 0.65] }),
  mk('pivot90', 3.6, [[0, 0], [1.2, 1], [1.8, 1], [3.0, 0], [3.6, 0]].map(([t, a]) => [t, G0, a ? { pel: [34, 5, 0], hd: [0, 0, -30], fL: [0.05, 0.26, 65, 20], fR: [-0.07, -0.26, 28, 22], w: 0.6, kneeL: 22 } : { fL: [0.05, 0.26, -25, 10] }]), { cam: BIAIS }),
  mk('pivot180', 4.4, [], {}),
  // ===== échauffement
  mk('w_guard', 1.6, [[0, G0, { w: 0.5 }], [0.4, G0, { w: 0.8, fR: [-0.07, -0.26, -60, 30], kneeL: 24, kneeR: 34 }], [0.8, G0], [1.2, G0, { w: 0.2, fL: [0.05, 0.26, -25, 26], kneeR: 24, kneeL: 34 }], [1.6, G0]], { cam: BIAIS }),
  // cercles : chevilles (pointe posée, le talon dessine le cercle), puis genoux, puis hanches
  mk('w_circles', 9.6, [...[0, 0.6, 1.2, 1.8, 2.4, 3.0].map((t, i) => [t, UP, TAILLE, { e: 'l', w: 0.9, kneeL: 6, kneeR: 34, fR: [-0.13, 0.02, [-8, -30, -8, 16, -8, -30][i], [48, 38, 26, 38, 48, 38][i]] }]),
    ...[3.7, 4.3, 4.9, 5.5, 6.1].map((t, i) => [t, UP, TAILLE, { e: 'l', ...feet(0.07, 4), ...knees([38, 26, 14, 26, 38][i]), pel: [0, 14, 0], sp: [8, 0, 0], comOff: [[0, 0.035, 0, -0.035, 0][i], 0] }]),
    ...[6.8, 7.4, 8.0, 8.6, 9.1].map((t, i) => [t, UP, TAILLE, { e: 'l', ...feet(0.17, 10), ...knees(8), pel: [0, [14, 2, -10, 2, 14][i], [0, 10, 0, -10, 0][i]], sp: [[-9, 0, 9, 0, -9][i], [0, -9, 0, 9, 0][i], 0] }]),
    [9.6, UP, TAILLE, { e: 'l', w: 0.9, kneeL: 6, kneeR: 34, fR: [-0.13, 0.02, -8, 48] }]], { cam: BIAIS }),
  mk('w_knees', 2.0, ALT([90, 2, 0], 95, 0), { cam: COTE }), 
  mk('w_swingfront', 2.4, [[0, [-22, 2, 0], 14], [0.6, [22, 2, 0], 8], [1.2, [68, 2, 0], 5], [1.8, [22, 2, 0], 8], [2.4, [-22, 2, 0], 14]].map(([t, h, k]) => [t, ONE, MURG, { e: 'l', fist: 0.1, shR: [6, 16, 0], elR: 16, hipR: h, kneeR: k, ankR: 5, kneeL: 6 }]), { cam: COTE, props: WALLG }),
  mk('w_swingside', 2.4, [[0, [14, 44, 0]], [0.6, [16, 8, 0]], [1.2, [22, -20, 0]], [1.8, [16, 8, 0]], [2.4, [14, 44, 0]]].map(([t, h]) => [t, ONE, { e: 'l', fist: 0, hL: [0.2, 1.22, 0.5, 'mur', [0.6, -1, 0]], hR: [-0.2, 1.22, 0.5, 'mur', [-0.6, -1, 0]], hipR: h, kneeR: 4, ankR: 5, kneeL: 6 }]), { cam: [-0.45, 0.25, -0.95], props: ['mur'] }),
  mk('w_lungetwist', 3.8, [[0, 0], [1.2, 1], [1.8, 1], [3.0, 0], [3.8, 0]].map(([t, a]) => [t, { pel: [0, 5, 0], sp: [0, 0, a ? -38 : 0], hd: [0, 0, a ? -20 : 0], fL: [0.11, -0.43, 4, 50], fR: [-0.1, 0.43, -2, 0], w: 0.4, kneeR: 82, kneeL: 80, ...both([70, 10, 40], 88) }]), { cam: [-0.7, 0.2, 0.75] }),
  mk('w_slowkicks', 4.0, [[0, G0], [0.8, G0, { pel: [-12, 2, 0], hd: [0, 0, 10], fL: [0.05, 0.26, 24, 4], fR: null, w: 1, kneeL: 16, hipR: [86, 2, 0], kneeR: 112, ankR: 0 }], [1.6, G0, { pel: [2, -8, 0], hd: [6, 0, 0], fL: [0.05, 0.26, 28, 6], fR: null, w: 1, kneeL: 14, hipR: [78, 2, 0], kneeR: 10, ankR: -20, toeR: 30 }], [2.6, G0, { pel: [-12, 2, 0], hd: [0, 0, 10], fL: [0.05, 0.26, 24, 4], fR: null, w: 1, kneeL: 16, hipR: [86, 2, 0], kneeR: 112, ankR: 0 }], [4.0, G0]], { cam: COTE }),
  // ===== chevilles (28/12/2026)
  mk('w_balance', 4.8, [[0, 0], [1.0, 34], [1.6, 34], [2.8, -34], [3.6, -34], [4.8, 0]].map(([t, h], i) => [t, ONE, { hd: [0, 0, h], hipR: [40, 6, 0], kneeR: 66, ankR: -8, kneeL: [14, 17, 13, 16, 13, 14][i] }]), { cam: BIAIS }),
  mk('balreach', 6.6, [[0, [12, 6, 0], 30, 10], [1.0, [44, 4, 0], 6, 32], [1.4, [44, 4, 0], 6, 32], [2.2, [12, 6, 0], 34, 12], [3.2, [10, 42, 0], 4, 32], [3.6, [10, 42, 0], 4, 32], [4.4, [8, 8, 0], 40, 12], [5.4, [-12, 8, 0], 12, 38], [5.8, [-12, 8, 0], 12, 38], [6.6, [12, 6, 0], 30, 10]]
    .map(([t, h, k, s]) => [t, ONE, TAILLE, { hipR: h, kneeR: k, ankR: -24, kneeL: s, pel: [0, h[0] < 0 ? 16 : s > 20 ? 10 : 4, 0] }]), { cam: [-0.75, 0.3, 0.8] }),
  mk('toebal', 4.0, [0, 0.9, 2.0, 3.1, 4.0].map((t, i) => [t, ONE, { fL: [0.03, 0, 6, [0, 36, 34, 36, 0][i]], kneeL: [12, 5, 6, 5, 12][i], hipR: [46, 6, 0], kneeR: 74, ankR: -20 }]), { cam: BIAIS }),
  mk('tibraise', 2.8, [0, 1.0, 1.5, 2.8].map((t, i) => [t, UP, LONG, { fL: [0.1, 0.24, 4, i % 3 ? -22 : 0], fR: [-0.1, 0.24, -4, i % 3 ? -22 : 0], ...knees(4), comOff: [0, -0.17], pel: [0, 0, 0], fist: 0.1 }]), { cam: [-1, 0.2, 0.45], props: [['mur', -0.2]] }),
  // ===== étirements
  mk('s_butterfly', 4.0, [0, 2.0, 4.0].map((t, i) => [t, { root: [0, 0], on: 'bassin', pel: [0, i === 1 ? 14 : 8, 0], sp: [i === 1 ? 8 : 2, 0, 0], hd: [4, 0, 0], hipL: [122+(i===1?6:0), 55, -55], hipR: [122+(i===1?6:0), 55, -55], ...knees(140), ankL: -5, ankR: -5, hL: [0.05, 0.1, 0.4, 'libre', [1, 0.2, -0.3]], hR: [-0.05, 0.1, 0.4, 'libre', [-1, 0.2, -0.3]], fist: 0.6 }]), { cam: [-0.35, 0.35, 0.95] }),
  mk('s_hamstring', 4.4, [0, 1.8, 2.8, 4.4].map((t, i) => [t, { root: [0, 0], on: 'bassin', ...(i % 3 ? { pel: [0, 22, 0], sp: [24, 0, 0], hd: [0, 0, 0], hipL: [111, 2, 0], hipR: [111, 2, 0], hL: [0.13, 0.17, 0.74, 'libre', [1, 0.4, 0]], hR: [-0.13, 0.17, 0.74, 'libre', [-1, 0.4, 0]] } : { pel: [0, -2, 0], sp: [2, 0, 0], hd: [0, 0, 0], hipL: [87, 2, 0], hipR: [87, 2, 0], ...both([48, 6, 0], 10) }), ...knees(3), ankL: 8, ankR: 8, fist: 0.1 }]), { cam: COTE_BAS }),
  mk('s_hipflexor', 4.4, [0, 1.8, 2.8, 4.4].map((t, i) => [t, { root: [0, i % 3 ? 0.03 : -0.08], abs: true, on: 'genouG', pel: [0, i % 3 ? -4 : 4, 0], sp: [0, 0, 0], hd: [0, 0, 0], fR: [-0.1, 0.42, -2, 0], hipL: [i % 3 ? -30 : -12, 0, 0], kneeL: i % 3 ? 60 : 78, ankL: -45, ...TAILLE }]), { cam: COTE }),
  mk('s_figure4', 4.0, [0, 1.8, 2.6, 4.0].map((t, i) => [t, DOS, { hipL: [i % 3 ? 112 : 94, 2, 0], kneeL: 92, ankL: 0, hipR: [i % 3 ? 112 : 94, 40, -48], kneeR: 96, ankR: 10, hL: [0.09, i % 3 ? 0.42 : 0.5, i % 3 ? -0.12 : 0.0, 'libre', [1, 0, -0.4]], hR: [-0.02, i % 3 ? 0.42 : 0.5, i % 3 ? -0.12 : 0.0, 'libre', [-1, 0, -0.4]], fist: 0.5 }]), { cam: [-0.8, 0.5, 0.55] }),
  mk('s_soleus', 4.0, [0, 1.8, 2.6, 4.0].map((t, i) => [t, { pel: [0, i % 3 ? 12 : 9, 0], sp: [0, 0, 0], hd: [-4, 0, 0], fL: [0.1, 0.16, 0, 0], fR: [-0.1, -0.36, 0, 0], w: 0.55, kneeL: i % 3 ? 50 : 36, kneeR: i % 3 ? 22 : 14, comOff: [0, i % 3 ? 0.01 : 0], hL: [0.2, 1.25, 0.5, 'mur', [0.5, -1, 0]], hR: [-0.2, 1.25, 0.5, 'mur', [-0.5, -1, 0]], fist: 0 }]), { cam: [-1, 0.2, -0.35], props: [['mur', 0.5]] }),
];
export const EXOS = Object.fromEntries(L.filter(x => x.keys.length).map(x => [x.id, x]));
// le circuit coréen enchaîne quatre positions déjà décrites : la petite vue les montre l'une après l'autre (SUITE)
export const EXO_ALIAS = { x_pivot180: 'd_pivot180', x_kcore: 'x_deadbug' };
export const SUITE = { x_kcore: ['x_deadbug', 'x_bridge', 'x_birddog', 'x_nageur'] };
EXOS.x_nageur = mk('nageur', 4.0, [[0, 0], [0.8, 1], [1.5, 1], [2.0, 0], [2.8, -1], [3.5, -1], [4.0, 0]].map(([t, a]) => [t, { root: [0, 0], on: 'corps', pel: [0, 90, 0], sp: [a ? -14 : -7, 0, 0], hd: [-6, 0, 0], hipL: [a < 0 ? -16 : 0, 3, 0], hipR: [a > 0 ? -16 : 0, 3, 0], ...knees(2), ankL: -50, ankR: -50, shL: [a > 0 ? 175 : 171, 8, 0], shR: [a < 0 ? 175 : 171, 8, 0], elL: 6, elR: 6, fist: 0 }]), { cam: COTE_BAS });
