// Mouvements 3D des exercices Coachy, décrits en angles articulaires (degrés).
// Conventions (corps face à +Z) :
//  pitch + : buste vers l'avant (90 = à plat ventre, -90 = sur le dos) · roll + : bascule sur le côté droit
//  hip + : flexion de hanche · knee + : flexion · ankle + : pointe vers le haut
//  sh + : bras vers l'avant / le haut · shAbd + : bras sur le côté · shRot + : rotation externe
//  elbow + : flexion · pro + : paume vers l'avant (supination) · wrist + : flexion
//  spine + : enroulement · twist + : rotation vers la gauche · spineSide + : inclinaison à gauche · neck + : menton rentré
// Suffixes L / R pour un seul côté (L = gauche, R = droit, côté caméra).

const HANG = { shAbd: 7, elbow: 10 };
const STAND = { ...HANG, footFlat: true };
const SUP = { pitch: -90, anchor: 'hip' };                // sur le dos
const PRONE = { pitch: 90, anchor: 'hip', ankle: -65 };   // sur le ventre
const ARMS_FLOOR_SUP = { sh: -6, shAbd: 14, elbow: 4, pro: -60 };
const HANDS_HEAD = { sh: 150, shAbd: 45, shRot: 20, elbow: 145 };
const LOCK_HANDS = (pole = [0.6, -1, 0], extra = {}) => ({ handL: { y: 'floor', pole, ...extra }, handR: { y: 'floor', pole, ...extra } });
const reach = (k = 0.985) => (F, d) => 0.03 + d.reach * k;
const P = F => F.pitch;

// quadrupédie : bras verticaux, cuisses verticales
const QUAD = (more = {}) => ({
  solve: { v: 'pitch', range: [55, 115], y: reach(0.975) },
  hip: P, knee: 90, ankle: -45, sh: P, neck: -12, anchor: 'knees', ...more,
});
// planche haute (pompes)
const HIGH = (y, more = {}) => ({ solve: { v: 'pitch', range: [20, 89], y }, hip: 0, knee: 0, ankle: 12, sh: P, neck: -8, ...more });

// ---------- matériel ----------
const box = (w, h, d, x, y, z, c) => ({ box: [w, h, d], pos: [x, y, z], c });
function bench(x0, x1, z0, z1, top, c) {
  const t = 0.05, out = [box(x1 - x0, t, z1 - z0, (x0 + x1) / 2, top - t / 2, (z0 + z1) / 2, c)];
  for (const x of [x0 + 0.04, x1 - 0.04]) for (const z of [z0 + 0.04, z1 - 0.04]) out.push(box(0.04, top - t, 0.04, x, (top - t) / 2, z, c));
  return out;
}
function chair(xc, zFront, top, back = -1) {
  const w = 0.44, dpt = 0.42, z0 = back < 0 ? zFront - dpt : zFront, z1 = back < 0 ? zFront : zFront + dpt;
  const out = bench(xc - w / 2, xc + w / 2, z0, z1, top);
  const bz = back < 0 ? z0 + 0.015 : z1 - 0.015;
  out.push(box(w, 0.42, 0.03, xc, top + 0.21, bz));
  return out;
}
const wall = (z, x0 = -0.7, x1 = 0.9, face = 1) => [box(x1 - x0, 2.2, 0.12, (x0 + x1) / 2, 1.1, z + face * 0.06, 'wall')];

const EX3 = {
  // ================= PECTORAUX
  'knee push up': {
    cam: 'side', anchor: 'knees', lock: LOCK_HANDS([0.7, -1, 0], { dx: 0.07 }),
    frames: [
      HIGH(reach(0.985), { knee: 105, ankle: -25, anchor: 'knees' }),
      HIGH((F, d) => 0.2, { knee: 105, ankle: -25, anchor: 'knees', neck: -14 }),
    ],
  },
  'push up': {
    cam: 'side', anchor: 'toes', lock: LOCK_HANDS([0.7, -1, 0], { dx: 0.07 }),
    frames: [HIGH(reach(0.985)), HIGH((F, d) => 0.2, { neck: -14 })],
  },
  'dumbbell floor press': {
    cam: [-2.2, 1.6, 0.6], db: 'both',
    frames: [
      { ...SUP, hip: 55, knee: 105, footFlat: true, shAbd: 62, sh: -4, elbow: 92, pro: 0 },
      { ...SUP, hip: 55, knee: 105, footFlat: true, shAbd: 10, sh: 88, elbow: 4, pro: 90 },
    ],
  },
  'dumbbell floor fly': {
    cam: [-2.2, 1.6, 0.6], db: 'both',
    frames: [
      { ...SUP, hip: 55, knee: 105, footFlat: true, shAbd: 80, sh: 2, elbow: 22, pro: 0, shRot: 0 },
      { ...SUP, hip: 55, knee: 105, footFlat: true, shAbd: 6, sh: 88, elbow: 14, pro: 0 },
    ],
  },
  // ================= ÉPAULES
  'plank shoulder tap': {
    cam: [-1.8, 1.3, 1.9], anchor: 'toes', dur: 1500, lock: LOCK_HANDS([0.7, -1, 0], { dx: 0.09 }),
    frames: [
      HIGH(reach(0.985), { hipAbd: 8 }),
      HIGH(reach(0.985), { hipAbd: 8, lock_handR: 0, shR: F => F.pitch + 25, shAbdR: -28, shRotR: -20, elbowR: 150, roll: -5 }),
    ],
  },
  'pike push up': {
    cam: 'side', anchor: 'toes', lock: { handL: { y: 'floor', pole: [0.5, -0.4, -1], dx: 0.06 }, handR: { y: 'floor', pole: [0.5, -0.4, -1], dx: 0.06 } },
    frames: [
      { pitch: 128, hip: 92, knee: 0, ankle: 18, sh: 168, elbow: 0, neck: -18 },
      { pitch: 146, hip: 112, knee: 0, ankle: 18, sh: 150, elbow: 60, neck: -22 },
    ],
  },
  'dumbbell lateral raise': {
    cam: 'front', db: 'both',
    frames: [{ ...STAND, shAbd: 9, elbow: 12 }, { ...STAND, shAbd: 88, sh: 8, elbow: 16 }],
  },
  'dumbbell overhead press': {
    cam: 'front', db: 'both',
    frames: [
      { ...STAND, shAbd: 78, sh: 12, shRot: 85, elbow: 98, pro: 0 },
      { ...STAND, shAbd: 168, sh: 8, shRot: 85, elbow: 6, pro: 0 },
    ],
  },
  // ================= BICEPS
  'towel bicep curl': {
    cam: [-2.2, 0.9, 1.4], dur: 2600, hold: 0.3, dyn: ['towelFoot'],
    frames: [
      { ...STAND, hipR: 12, kneeR: 8, sh: 12, shAbd: 6, elbow: 92, pro: 90 },
      { ...STAND, hipR: 12, kneeR: 8, sh: 14, shAbd: 6, elbow: 98, pro: 90, spine: 3 },
    ],
  },
  'inverted row': {
    cam: [-2.4, 1.1, 0.9], anchor: 'feet',
    lock: { handL: { y: 'keep', pole: [0.4, -0.6, -1] }, handR: { y: 'keep', pole: [0.4, -0.6, -1] } },
    props: (Q, d) => { const y = Q.wr[1].y + 0.035, z = Q.wr[1].z; return bench(-0.62, 0.62, z - 0.9, z + 0.04, y, 'wood'); },
    frames: [
      { pitch: -74, hip: 0, knee: 0, ankle: 8, sh: 90, shAbd: 14, elbow: 0, pro: -90, neck: 8 },
      { pitch: -60, hip: 0, knee: 0, ankle: 8, sh: 90, shAbd: 14, elbow: 0, pro: -90, neck: 12 },
    ],
  },
  'dumbbell curl': {
    cam: 'side', db: 'both',
    frames: [{ ...STAND, shAbd: 6, elbow: 8, pro: 90 }, { ...STAND, shAbd: 6, sh: 12, elbow: 140, pro: 90 }],
  },
  'dumbbell concentration curl': {
    cam: [-1.2, 0.9, 2.3], db: 'R', anchor: 'feet',
    props: (Q, d) => chair(Q.hip.x, Q.hip.z + 0.17, Q.hip.y - 0.085),
    frames: [
      { footFlat: true, hip: 92, knee: 88, hipAbd: 24, hipRot: 12, spine: 32, neck: 18, shR: 40, shAbdR: -12, elbowR: 10, proR: 90, shL: 40, shAbdL: 8, elbowL: 50 },
      { footFlat: true, hip: 92, knee: 88, hipAbd: 24, hipRot: 12, spine: 32, neck: 18, shR: 40, shAbdR: -12, elbowR: 138, proR: 90, shL: 40, shAbdL: 8, elbowL: 50 },
    ],
  },
  // ================= AVANT-BRAS
  'towel wring': {
    cam: [-1.5, 1.0, 2.2], dur: 1100, dyn: ['towelHands'],
    frames: [
      { ...STAND, sh: 30, shAbd: -6, elbow: 78, proL: 70, proR: -60, wristL: 15, wristR: -15 },
      { ...STAND, sh: 30, shAbd: -6, elbow: 78, proL: -60, proR: 70, wristL: -15, wristR: 15 },
    ],
  },
  'dumbbell hammer curl': {
    cam: 'side', db: 'both',
    frames: [{ ...STAND, shAbd: 6, elbow: 8, pro: 0 }, { ...STAND, shAbd: 6, sh: 12, elbow: 140, pro: 0 }],
  },
  'dumbbell wrist curl': {
    cam: [-2.2, 1.0, 1.2], db: 'both', anchor: 'feet',
    props: (Q, d) => chair(Q.hip.x, Q.hip.z + 0.17, Q.hip.y - 0.085),
    frames: [
      { footFlat: true, hip: 90, knee: 88, hipAbd: 8, spine: 28, neck: 15, sh: 8, shAbd: -6, elbow: 60, pro: 90, wrist: -45 },
      { footFlat: true, hip: 90, knee: 88, hipAbd: 8, spine: 28, neck: 15, sh: 8, shAbd: -6, elbow: 60, pro: 90, wrist: 40 },
    ],
  },
  'dumbbell farmer carry': {
    cam: 'side', db: 'both', loop: 'cycle', dur: 1300, anchor: 'hip',
    frames: [
      { shAbd: 10, elbow: 5, hipL: 22, kneeL: 4, ankleL: 10, hipR: -14, kneeR: 12, ankleR: -12, shL: -6, shR: 6 },
      { shAbd: 10, elbow: 5, hipL: 0, kneeL: 6, ankleL: 0, hipR: 16, kneeR: 52, ankleR: 2, shL: 0, shR: 0 },
      { shAbd: 10, elbow: 5, hipR: 22, kneeR: 4, ankleR: 10, hipL: -14, kneeL: 12, ankleL: -12, shR: -6, shL: 6 },
      { shAbd: 10, elbow: 5, hipR: 0, kneeR: 6, ankleR: 0, hipL: 16, kneeL: 52, ankleL: 2, shR: 0, shL: 0 },
    ],
  },
  // ================= ABDOS
  'crunch': {
    cam: [-2.3, 1.2, 0.9],
    frames: [
      { ...SUP, hip: 55, knee: 100, footFlat: true, ...HANDS_HEAD, neck: 6 },
      { ...SUP, hip: 55, knee: 100, footFlat: true, ...HANDS_HEAD, spine: 42, neck: 14 },
    ],
  },
  'dead bug': {
    cam: [-2.3, 1.4, 0.8], dur: 1900,
    frames: [
      { ...SUP, hip: 90, knee: 90, ankle: 5, sh: 90, shAbd: 6, elbow: 0 },
      { ...SUP, hipR: 90, kneeR: 90, hipL: 12, kneeL: 6, ankle: 5, shL: 90, shR: 170, shAbd: 6, elbow: 0 },
    ],
  },
  'plank': {
    cam: [-2.2, 1.1, 1.3], anchor: 'toes', dur: 2600, hold: 0.3,
    frames: [
      { solve: { v: 'pitch', range: [40, 89], y: (F, d) => d.uarm + 0.05 }, hip: 0, knee: 0, ankle: 12, sh: P, elbow: 90, shAbd: 4, pro: 0, neck: -6 },
      { solve: { v: 'pitch', range: [40, 89], y: (F, d) => d.uarm + 0.05 }, hip: 0, knee: 0, ankle: 12, sh: P, elbow: 90, shAbd: 4, pro: 0, neck: -6, spine: -2 },
    ],
  },
  'lying leg raise': {
    cam: [-2.3, 1.2, 0.8],
    frames: [
      { ...SUP, ...ARMS_FLOOR_SUP, hip: 10, knee: 0, ankle: -20 },
      { ...SUP, ...ARMS_FLOOR_SUP, hip: 90, knee: 4, ankle: -10 },
    ],
  },
  // ================= OBLIQUES
  'knee side plank': {
    cam: [0.3, 0.7, 2.6], anchor: 'knees', dur: 2400,
    frames: [
      { solve: { v: 'roll', range: [30, 89], y: (F, d) => d.uarm + 0.06, pt: 'shR' }, shAbdR: F => F.roll, elbowR: 90, proR: 0, hip: 5, knee: 95, shL: 10, shAbdL: 8, elbowL: 70, neckTurn: 0 },
      { solve: { v: 'roll', range: [30, 89], y: (F, d) => d.uarm + 0.06, pt: 'shR' }, shAbdR: F => F.roll, elbowR: 90, proR: 0, hip: 5, knee: 95, shL: 10, shAbdL: 8, elbowL: 70, spineSide: -14 },
    ],
  },
  'bicycle crunch': {
    cam: [-2.0, 1.5, 1.2], dur: 1300,
    frames: [
      { ...SUP, ...HANDS_HEAD, spine: 34, neck: 14, hipL: 88, kneeL: 105, hipR: 28, kneeR: 8, twist: 32, ankle: -10 },
      { ...SUP, ...HANDS_HEAD, spine: 34, neck: 14, hipR: 88, kneeR: 105, hipL: 28, kneeL: 8, twist: -32, ankle: -10 },
    ],
  },
  'russian twist': {
    cam: [0.9, 1.1, 2.4], dur: 1500, anchor: 'hip',
    frames: [
      { pitch: -42, spine: 10, hip: 100, knee: 95, ankle: -5, sh: 60, shAbd: -18, elbow: 70, pro: 0, twist: 42, neckTurn: 10 },
      { pitch: -42, spine: 10, hip: 100, knee: 95, ankle: -5, sh: 60, shAbd: -18, elbow: 70, pro: 0, twist: -42, neckTurn: -10 },
    ],
  },
  'dumbbell side bend': {
    cam: 'front', db: 'R',
    frames: [
      { ...STAND, spineSide: 8, shAbdR: 4, elbowR: 4, shL: 10, shAbdL: 35, elbowL: 110, shRotL: -20 },
      { ...STAND, spineSide: -24, shAbdR: 4, elbowR: 4, shL: 10, shAbdL: 35, elbowL: 110, shRotL: -20, neck: 0 },
    ],
  },
  // ================= QUADRICEPS
  'bodyweight squat': {
    cam: 'side',
    frames: [
      { ...STAND, hipAbd: 8, hipRot: 14 },
      { footFlat: true, pitch: 34, spine: 6, hip: 124, knee: 118, hipAbd: 12, hipRot: 16, sh: 128, shAbd: 8, elbow: 0, neck: -24 },
    ],
  },
  'wall sit': {
    cam: [-2.4, 0.9, 1.3], dur: 2600, hold: 0.3,
    props: (Q, d) => wall(Q.hip.z - 0.135, -0.9, 0.9, -1),
    frames: [
      { footFlat: true, hip: 90, knee: 90, hipAbd: 6, sh: 35, shAbd: 4, elbow: 45, pro: -40 },
      { footFlat: true, hip: 90, knee: 90, hipAbd: 6, sh: 35, shAbd: 4, elbow: 45, pro: -40, spine: 2, neck: 4 },
    ],
  },
  'forward lunge': {
    cam: 'side', anchor: 'footL',
    frames: [
      { ...STAND },
      { footFlatR: true, hipR: 88, kneeR: 96, hipL: -18, kneeL: 96, ankleL: 0, shAbd: 8, elbow: 12, spine: -2 },
    ],
  },
  'dumbbell goblet squat': {
    cam: 'side', db: 'goblet',
    frames: [
      { footFlat: true, hipAbd: 8, hipRot: 14, sh: 22, shAbd: -12, elbow: 148, pro: 30 },
      { footFlat: true, pitch: 26, spine: 4, hip: 122, knee: 120, hipAbd: 16, hipRot: 18, sh: 46, shAbd: -6, elbow: 146, pro: 30, neck: -20 },
    ],
  },
  // ================= MOLLETS
  'calf raise': { cam: 'side', anchor: 'toes', frames: [{ ...STAND }, { ...STAND, footFlat: false, ankle: -34 }] },
  'single leg calf raise': {
    cam: 'side', anchor: 'toeR',
    frames: [
      { ...HANG, footFlatR: true, hipL: 4, kneeL: 85, ankleL: -20 },
      { ...HANG, ankleR: -34, hipL: 4, kneeL: 85, ankleL: -20 },
    ],
  },
  'jump rope': {
    cam: 'side', dur: 420, hold: 0, anchor: 'toes',
    frames: [
      { sh: 6, shAbd: 28, elbow: 80, pro: 20, ankle: -12, knee: 10, hip: 6 },
      { sh: 6, shAbd: 28, elbow: 80, pro: 20, ankle: -38, knee: 4, hip: 2, lift: 0.07 },
    ],
  },
  'dumbbell calf raise': { cam: 'side', anchor: 'toes', db: 'both', frames: [{ ...STAND, shAbd: 9 }, { ...HANG, shAbd: 9, ankle: -34 }] },
  // ================= TRAPÈZES
  'prone y raise': {
    cam: [-2.2, 1.3, 1.4],
    frames: [
      { ...PRONE, sh: 168, shAbd: 32, elbow: 0, pro: 0 },
      { ...PRONE, sh: 192, shAbd: 32, elbow: 0, pro: 0, spine: -8, neck: -10 },
    ],
  },
  'dumbbell shrug': { cam: 'front', db: 'both', frames: [{ ...STAND, elbow: 4 }, { ...STAND, elbow: 4, shrug: 0.055 }] },
  'dumbbell upright row': {
    cam: [0.9, 0.9, 2.5], db: 'both',
    frames: [
      { ...STAND, sh: 12, shAbd: -4, elbow: 6, pro: -90 },
      { ...STAND, sh: 22, shAbd: 82, shRot: -55, elbow: 118, pro: -90 },
    ],
  },
  'dumbbell rear delt raise': {
    cam: [-1.3, 1.3, 2.2], db: 'both',
    frames: [
      { footFlat: true, pitch: 68, hip: 62, knee: 18, sh: 68, shAbd: 6, elbow: 16, neck: -26 },
      { footFlat: true, pitch: 68, hip: 62, knee: 18, sh: 68, shAbd: 84, elbow: 22, neck: -26 },
    ],
  },
  // ================= DOS
  'superman pull': {
    cam: [-2.2, 1.3, 1.4],
    frames: [
      { ...PRONE, sh: 178, shAbd: 14, elbow: 4, pro: 0, spine: -9, neck: -9, hip: -8 },
      { ...PRONE, sh: 100, shAbd: 72, shRot: 60, elbow: 105, pro: 0, spine: -13, neck: -12, hip: -10 },
    ],
  },
  'dumbbell row': {
    cam: [-2.4, 1.2, 0.9], db: 'R', anchor: 'footR',
    lock: { handL: { y: (F, d, Q) => Q.kn[1].y - 0.05 + 0.03 } },
    props: (Q, d) => bench(Q.kn[1].x - 0.24, Q.kn[1].x + 0.2, Q.kn[1].z - 0.45, Q.wr[1].z + 0.16, Q.kn[1].y - 0.05),
    frames: [
      { pitch: 82, hipL: 82, kneeL: 90, ankleL: -40, hipR: 72, kneeR: 12, footFlatR: true, shL: 82, elbowL: 0, shR: 82, elbowR: 5, neck: -18 },
      { pitch: 82, hipL: 82, kneeL: 90, ankleL: -40, hipR: 72, kneeR: 12, footFlatR: true, shL: 82, elbowL: 0, shR: 30, shAbdR: 12, elbowR: 98, neck: -18, twist: -6 },
    ],
  },
  'dumbbell bent over row': {
    cam: [-2.2, 1.0, 1.4], db: 'both',
    frames: [
      { footFlat: true, pitch: 56, hip: 52, knee: 22, sh: 56, shAbd: 5, elbow: 5, neck: -22 },
      { footFlat: true, pitch: 56, hip: 52, knee: 22, sh: 2, shAbd: 18, elbow: 100, neck: -22 },
    ],
  },
  // ================= LOMBAIRES
  'superman': {
    cam: [-2.2, 1.3, 1.4],
    frames: [
      { ...PRONE, sh: 172, shAbd: 12, elbow: 2 },
      { ...PRONE, sh: 194, shAbd: 12, elbow: 2, spine: -13, neck: -12, hip: -16 },
    ],
  },
  'bird dog': {
    cam: [-2.2, 1.3, 1.3], dur: 1900, anchor: 'kneeL', lock: LOCK_HANDS([0.3, -1, 0], { dx: 0.02 }),
    frames: [
      QUAD({ anchor: 'kneeL' }),
      QUAD({ anchor: 'kneeL', lock_handR: 0, shR: F => F.pitch + 88, elbowR: 0, proR: 0, hipL: F => F.pitch - 92, kneeL: 2, ankleL: -30 }),
    ],
  },
  'bodyweight good morning': {
    cam: 'side',
    frames: [
      { footFlat: true, ...HANDS_HEAD, sh: 120, shAbd: 75, shRot: 70, elbow: 140 },
      { footFlat: true, pitch: 72, hip: 66, knee: 16, sh: 120, shAbd: 75, shRot: 70, elbow: 140, neck: -22 },
    ],
  },
  'dumbbell deadlift': {
    cam: 'side', db: 'both',
    frames: [
      { ...STAND, shAbd: 9, elbow: 4 },
      { footFlat: true, pitch: 48, spine: 4, hip: 92, knee: 82, hipAbd: 6, sh: 52, shAbd: 9, elbow: 2, neck: -26 },
    ],
  },
  // ================= TRICEPS
  'close grip wall push up': {
    cam: [-2.5, 0.9, -0.6], anchor: 'feet',
    lock: { handL: { y: 'keep', pole: [0.15, -1, -0.3], orient: 'wall' }, handR: { y: 'keep', pole: [0.15, -1, -0.3], orient: 'wall' } },
    props: (Q, d) => wall(Q.wr[1].z + 0.035, -0.8, 0.8, 1),
    frames: [
      { footFlat: true, pitch: 22, sh: 106, shAbd: -9, elbow: 0, pro: -90, neck: -6 },
      { footFlat: true, pitch: 36, sh: 106, shAbd: -9, elbow: 0, pro: -90, neck: -10 },
    ],
  },
  'bench dips': {
    cam: [-2.4, 1.0, 1.0], snap: false, anchor: 'feet',
    lock: {
      handL: { y: (F, d) => d.kneeH + 0.03, fw: 'front', pole: [0.3, 0.2, -1], dx: -0.02 },
      handR: { y: (F, d) => d.kneeH + 0.03, fw: 'front', pole: [0.3, 0.2, -1], dx: -0.02 },
      footL: { y: (F, d) => 0.06 }, footR: { y: (F, d) => 0.06 },
    },
    props: (Q, d) => chair(0, Q.wr[1].z + 0.05, d.kneeH, -1),
    frames: [
      { solve: { v: 'y', range: [0.2, 1.3], y: (F, d) => d.kneeH + 0.03, pt: 'hands' }, hip: 78, knee: 14, ankle: 5, sh: -38, shAbd: 8, elbow: 0, pro: 0 },
      { y: (F, d, R) => R[0].y - 0.2, hip: 92, knee: 30, ankle: 5, sh: -55, shAbd: 8, elbow: 0, pro: 0 },
    ],
  },
  'dumbbell overhead tricep extension': {
    cam: [-1.9, 0.9, 1.7], db: 'goblet',
    frames: [
      { ...STAND, sh: 172, shAbd: -6, elbow: 6, pro: 0 },
      { ...STAND, sh: 166, shAbd: -2, elbow: 128, pro: 0 },
    ],
  },
  'dumbbell tricep kickback': {
    cam: [-2.3, 1.1, 1.0], db: 'both',
    frames: [
      { footFlat: true, pitch: 58, hip: 54, knee: 20, sh: -32, shAbd: 6, elbow: 92, neck: -22 },
      { footFlat: true, pitch: 58, hip: 54, knee: 20, sh: -32, shAbd: 6, elbow: 2, neck: -22 },
    ],
  },
  // ================= FESSIERS
  'glute bridge': {
    cam: [-2.4, 1.1, 0.8], anchor: 'feet',
    lock: { handL: { y: 'floor', flat: false }, handR: { y: 'floor', flat: false } },
    frames: [
      { ...SUP, anchor: 'feet', hip: 55, knee: 105, footFlat: true, ...ARMS_FLOOR_SUP },
      { ...SUP, anchor: 'feet', pitch: -122, hip: 12, knee: 108, footFlat: true, ...ARMS_FLOOR_SUP },
    ],
  },
  'donkey kick': {
    cam: [-2.3, 1.2, 1.1], anchor: 'kneeL', lock: LOCK_HANDS([0.3, -1, 0], { dx: 0.02 }),
    frames: [
      QUAD({ anchor: 'kneeL' }),
      QUAD({ anchor: 'kneeL', hipR: F => F.pitch - 112, kneeR: 92, ankleR: 15 }),
    ],
  },
  'step up': {
    cam: 'side', anchor: 'footR', dur: 1900,
    props: (Q, d) => bench(Q.an[-1].x - 0.3, Q.an[-1].x + 0.36, Q.an[-1].z - 0.2, Q.an[-1].z + 0.25, Q.an[-1].y - d.ankH + 0.005),
    frames: [
      { footFlat: true, pitch: 10, hipR: 78, kneeR: 82, hipL: 8, kneeL: 4, sh: 12, shAbd: 7, elbow: 15, shR: -10 },
      { footFlat: true, floor: (F, d, R, Q0) => Q0.an[-1].y - d.ankH, hipR: 0, kneeR: 2, hipL: 72, kneeL: 92, ankleL: 0, shL: -12, shR: 18, shAbd: 7, elbow: 18 },
    ],
  },
  'dumbbell hip thrust': {
    cam: [-2.4, 1.1, 0.9], anchor: 'feet', db: 'hips',
    props: (Q, d) => bench(-0.62, 0.62, Q.chest.z - 0.3, Q.chest.z + 0.07, Q.chest.y - 0.115),
    frames: [
      { pitch: -90, hip: 2, knee: 88, footFlat: true, hipAbd: 6, sh: 25, shAbd: 18, elbow: 95, pro: -40 },
      { solve: { v: 'pitch', range: [-89, -20], y: (F, d, R) => R[0]._q.chest.y, pt: 'chest' }, hip: 78, knee: 78, footFlat: true, hipAbd: 6, sh: 25, shAbd: 18, elbow: 95, pro: -40 },
    ],
  },
  // ================= ISCHIO-JAMBIERS
  'single leg romanian deadlift': {
    cam: 'side', anchor: 'footR',
    frames: [
      { ...STAND, hipL: 4, kneeL: 20, footFlatL: false },
      { footFlatR: true, pitch: 80, hipR: 76, kneeR: 16, hipL: -4, kneeL: 4, ankleL: 5, sh: 80, shAbd: 6, elbow: 6, neck: -24 },
    ],
  },
  'sliding leg curl': {
    cam: [-2.4, 1.1, 0.8], anchor: 'shoulders', dyn: ['towelHeel'],
    lock: { handL: { y: 'floor', flat: false }, handR: { y: 'floor', flat: false } },
    frames: [
      { ...SUP, anchor: 'shoulders', pitch: -100, hip: 4, knee: 12, ankle: 20, ...ARMS_FLOOR_SUP },
      { ...SUP, anchor: 'shoulders', pitch: -120, hip: 18, knee: 112, ankle: 20, ...ARMS_FLOOR_SUP },
    ],
  },
  'dumbbell romanian deadlift': {
    cam: 'side', db: 'both',
    frames: [
      { ...STAND, shAbd: 9, elbow: 4 },
      { footFlat: true, pitch: 74, hip: 70, knee: 16, sh: 76, shAbd: 9, elbow: 4, neck: -26 },
    ],
  },
  // ================= ÉTIREMENTS
  'cat cow stretch': {
    cam: [-2.3, 1.1, 1.0], dur: 2600, anchor: 'knees', lock: LOCK_HANDS([0.3, -1, 0], { dx: 0.02 }),
    frames: [QUAD({ spine: 26, neck: 30 }), QUAD({ spine: -24, neck: -30 })],
  },
  'hamstring stretch': {
    cam: [-2.4, 1.1, 1.1], dur: 2600, anchor: 'hip',
    frames: [
      { pitch: -4, hip: F => 90 + F.pitch, knee: 0, ankle: 15, sh: 45, shAbd: 4, elbow: 20 },
      { pitch: 34, spine: 24, hip: F => 90 + F.pitch, knee: 0, ankle: 15, sh: 128, shAbd: 4, elbow: 6, neck: 12 },
    ],
  },
  'kneeling hip flexor stretch': {
    cam: 'side', dur: 2600, anchor: 'kneeL', lock: { footR: { y: 'floor' } },
    frames: [
      { footFlatR: true, hipR: 88, kneeR: 92, hipL: -8, kneeL: 92, ankleL: -45, sh: 35, elbow: 40, shAbd: -4 },
      { footFlatR: true, hipR: 70, kneeR: 72, hipL: -28, kneeL: 88, ankleL: -45, sh: 35, elbow: 40, shAbd: -4, spine: -4 },
    ],
  },
  'thoracic rotation': {
    cam: [-1.6, 1.6, 1.8], dur: 2400, anchor: 'knees', lock: { handL: { y: 'floor', pole: [0.3, -1, 0], dx: 0.02 } },
    frames: [
      QUAD({ shR: 30, shAbdR: 100, shRotR: 85, elbowR: 140, twist: 18, neckTurn: 10 }),
      QUAD({ shR: 30, shAbdR: 100, shRotR: 85, elbowR: 140, twist: -48, neckTurn: -30 }),
    ],
  },
  'doorway chest stretch': {
    cam: [0.6, 0.8, 2.6], dur: 2600, anchor: 'feet',
    lock: { handR: { y: 'keep', flat: false } },
    props: (Q, d) => wall(Q.wr[-1].z - 0.06, Q.sh[-1].x - 0.85, Q.sh[-1].x - 0.02, -1),
    frames: [
      { footFlat: true, shAbdR: 90, shRotR: 88, elbowR: 90, shL: 0, shAbdL: 8, elbowL: 10 },
      { footFlat: true, pitch: 6, twist: 14, shAbdR: 90, shRotR: 88, elbowR: 90, shAbdL: 8, elbowL: 10, hipL: 20, kneeL: 15 },
    ],
  },
  'child pose': {
    cam: [-2.3, 1.2, 1.2], dur: 3000, hold: 0.25, anchor: 'knees', lock: LOCK_HANDS([0.3, 0.2, -1], { dx: 0.04 }),
    frames: [
      { pitch: 104, hip: 156, knee: 140, ankle: -55, sh: 172, shAbd: 10, elbow: 0, neck: 8 },
      { pitch: 108, hip: 158, knee: 141, ankle: -55, sh: 172, shAbd: 10, elbow: 0, neck: 10, spine: 4 },
    ],
  },
};

export default EX3;
