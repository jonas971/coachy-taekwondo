// Détente (lot « Vitesse et détente », 25/12/2026) : rebonds de chevilles, squat sauté, saut groupé, et la variante sans impact.
// Même format que kicks.js, temps en SECONDES. Pieds parallèles, face à la caméra « cible » ; pas de frappe. Sauts BAS, sur place.
// Montée du centre de masse = g·t²/8 (moteur) : rebond 0,24 s -> 7 cm ; squat sauté 0,46 s -> 26 cm ; groupé 0,46 s -> 26 cm.
// Réception : plantes puis talons, genoux qui plient dans l'axe des pieds [RYU20, PARK24] ; bras lancés [Enkamp].
// Angles estimés (gestes courants, aucun relevé retenu).
import { GUARD } from './kicks.js';
import { mk } from './figures.js';

const X = 0.12;
const ST = (o = {}) => ({ ...GUARD, pel: [0, 3, 0], sp: [3, 0, 0], hd: [-3, 0, 0], w: 0.5, kneeL: 12, kneeR: 12, fL: [X, 0.08, 10, 3], fR: [-X, 0.08, -10, 3],
  shL: [40, 14, 24], elL: 112, shR: [40, 14, 24], elR: 112, ...o });
const feet = heel => ({ fL: [X, 0.08, 10, heel], fR: [-X, 0.08, -10, heel] });
const nw = heel => ({ fL: [X, 0.08, 10, heel, 'new'], fR: [-X, 0.08, -10, heel, 'new'] });
const both = (h, k, a) => ({ hipL: [h, 5, 0], hipR: [h, 5, 0], kneeL: k, kneeR: k, ankL: a, ankR: a });
const BACK = { shL: [-30, 14, 0], elL: 32, shR: [-30, 14, 0], elR: 32 }, MID = { shL: [20, 16, 0], elL: 58, shR: [20, 16, 0], elR: 58 }, UP = { shL: [88, 16, 10], elL: 84, shR: [88, 16, 10], elR: 84 };
const SQUAT = { pel: [0, 32, 0], sp: [6, 0, 0], hd: [-26, 0, 0], kneeL: 84, kneeR: 84, ...feet(1), ...BACK };
const LAND = { ...nw(43), pel: [0, 8, 0], sp: [5, 0, 0], hd: [-8, 0, 0], kneeL: 20, kneeR: 20, ...MID };
const SOFT = { ...feet(1), pel: [0, 26, 0], sp: [8, 0, 0], hd: [-22, 0, 0], kneeL: 66, kneeR: 66 };
const J = [1, -1];

export const POWER = {
  d_pogo: (() => {
    const keys = [{ ts: 0, e: 'l', ...ST() }, { ts: 0.3, e: 'io', ...ST({ kneeL: 24, kneeR: 24, pel: [0, 6, 0], ...feet(6) }) }]; let t = 0.3; const n = 3, air = [];
    for (let i = 0; i < n; i++) {
      keys.push({ ts: +(t + 0.16).toFixed(3), e: 'l', ...ST({ kneeL: 6, kneeR: 6, ...feet(34) }) }); air.push(keys.length - 1);
      keys.push({ ts: +(t + 0.28).toFixed(3), e: 'l', air: true, ...ST(both(8, 12, -32)), fL: undefined, fR: undefined });
      keys.push({ ts: +(t + 0.40).toFixed(3), e: 'l', ...ST({ kneeL: 14, kneeR: 14, ...nw(30) }) });
      keys.push({ ts: +(t + 0.52).toFixed(3), e: 'l', ...ST({ kneeL: 26, kneeR: 26, pel: [0, 6, 0], ...feet(9) }) }); t = +(t + 0.52).toFixed(3);
    }
    keys.push({ ts: +(t + 0.4).toFixed(3), e: 'io', ...ST() });
    return mk({ id: 'd_pogo', name: 'Rebonds de chevilles', fr: 'détente, petits sauts sur place', dur: +(t + 0.4).toFixed(3), strike: null, side: '', keys, air: [2, 4], land: 4, noAmorti: true,
      phases: [{ from: 0, to: 1, name: 'Grandis-toi', cue: 'Debout, genoux souples, gainage serré, mains hautes.', focus: ['appui'] },
        { from: 1, to: keys.length - 2, name: 'Les rebonds', cue: 'Rebondis sur l\'avant des pieds : contact très court, les chevilles font ressort, les genoux plient à peine.', focus: ['appui'] },
        { from: keys.length - 2, to: keys.length - 1, name: 'Arrêt', cue: 'Amortis et arrête-toi net, sans faire de pas.', focus: ['appui'] }],
      ghosts: [], focusSide: { appui: J } });
  })(),
  d_squat_saute: mk({
    id: 'd_squat_saute', name: 'Squat sauté', fr: 'détente, saut vertical sur place', dur: 2.6, strike: null, side: '',
    keys: [{ ts: 0, e: 'l', ...ST() }, { ts: 0.5, e: 'io', ...ST(SQUAT) }, { ts: 0.7, e: 'l', ...ST({ pel: [0, 16, 0], sp: [4, 0, 0], hd: [-14, 0, 0], kneeL: 48, kneeR: 48, ...feet(10), ...MID }) },
      { ts: 0.86, e: 'l', ...ST({ kneeL: 6, kneeR: 6, pel: [0, 1, 0], sp: [0, 0, 0], ...feet(36), ...UP }) },
      { ts: 1.09, e: 'l', air: true, ...ST({ ...both(10, 14, -34), ...UP, pel: [0, 1, 0], sp: [2, 0, 0] }), fL: undefined, fR: undefined },
      { ts: 1.32, e: 'l', ...ST(LAND) }, { ts: 1.5, e: 'o', ...ST(SOFT) }, { ts: 2.0, e: 'l', ...ST({ ...SOFT, kneeL: 62, kneeR: 62, pel: [0, 24, 0] }) }, { ts: 2.6, e: 'io', ...ST() }],
    phases: [{ from: 0, to: 1, name: 'La descente', cue: 'Descends comme pour t\'asseoir, bras vers l\'arrière, genoux dans l\'axe des pieds.', focus: ['genou'] },
      { from: 1, to: 3, name: 'La poussée', cue: 'Remonte le plus vite possible : pousse le sol, lance les bras, finis sur la pointe.', focus: ['appui'] },
      { from: 3, to: 5, name: 'En l\'air', cue: 'Corps bien droit, gainage serré, pointes vers le bas.', focus: ['appui'] },
      { from: 5, to: 7, name: 'La réception tenue', cue: 'Plantes puis talons, genoux qui plient sans rentrer : tiens 1 s, sans bruit.', focus: ['appui', 'genou'] },
      { from: 7, to: 8, name: 'Remonte', cue: 'Remonte tranquillement et respire avant le saut suivant.', focus: ['appui'] }],
    ghosts: [0, 1, 4], air: [3, 5], land: 5, focusSide: { appui: J }, kneeLabel: 'Genoux dans l\'axe',
  }),
  d_groupe: mk({
    id: 'd_groupe', name: 'Saut groupé bas', fr: 'détente, genoux vers la poitrine', dur: 2.6, strike: null, side: '',
    keys: [{ ts: 0, e: 'l', ...ST() }, { ts: 0.45, e: 'io', ...ST({ ...SQUAT, kneeL: 66, kneeR: 66, pel: [0, 24, 0], hd: [-20, 0, 0] }) }, { ts: 0.62, e: 'l', ...ST({ pel: [0, 12, 0], hd: [-12, 0, 0], kneeL: 40, kneeR: 40, ...feet(10), ...MID }) },
      { ts: 0.76, e: 'l', ...ST({ kneeL: 6, kneeR: 6, pel: [0, 1, 0], ...feet(36), ...UP }) },
      { ts: 0.99, e: 'l', air: true, ...ST({ ...both(92, 100, -20), pel: [0, 4, 0], sp: [14, 0, 0], hd: [-12, 0, 0], shL: [64, 14, 20], elL: 80, shR: [64, 14, 20], elR: 80 }), fL: undefined, fR: undefined },
      { ts: 1.24, e: 'l', ...ST(LAND) }, { ts: 1.42, e: 'o', ...ST(SOFT) }, { ts: 1.95, e: 'l', ...ST({ ...SOFT, kneeL: 62, kneeR: 62, pel: [0, 24, 0] }) }, { ts: 2.6, e: 'io', ...ST() }],
    phases: [{ from: 0, to: 1, name: 'La flexion', cue: 'Descends un peu, bras vers l\'arrière.', focus: ['genou'] },
      { from: 1, to: 3, name: 'La poussée', cue: 'Pousse le sol vers le bas et lance les bras.', focus: ['appui'] },
      { from: 3, to: 5, name: 'Les genoux montent', cue: 'Monte les genoux devant toi, le dos reste droit : ne cherche pas la hauteur.', focus: ['genou'] },
      { from: 5, to: 7, name: 'La réception tenue', cue: 'Déplie avant de toucher le sol : plantes puis talons, au même endroit, sans bruit.', focus: ['appui', 'genou'] },
      { from: 7, to: 8, name: 'Remonte', cue: 'Remonte tranquillement et respire avant le saut suivant.', focus: ['appui'] }],
    ghosts: [0, 1, 4], air: [3, 5], land: 5, focusSide: { appui: J }, kneeLabel: 'Genoux',
  }),
  d_squat_vite: mk({
    id: 'd_squat_vite', name: 'Squat rapide sur pointes', fr: 'détente sans impact, les pieds ne quittent pas le sol', dur: 2.3, strike: null, side: '',
    keys: [{ ts: 0, e: 'l', ...ST() }, { ts: 0.8, e: 'io', ...ST(SQUAT) }, { ts: 1.02, e: 'l', ...ST({ pel: [0, 14, 0], hd: [-12, 0, 0], kneeL: 44, kneeR: 44, ...feet(10), ...MID }) },
      { ts: 1.22, e: 'o', ...ST({ kneeL: 6, kneeR: 6, pel: [0, 1, 0], ...feet(32), ...UP }) }, { ts: 1.65, e: 'l', ...ST({ kneeL: 6, kneeR: 6, pel: [0, 1, 0], ...feet(32), ...UP }) }, { ts: 2.3, e: 'io', ...ST() }],
    phases: [{ from: 0, to: 1, name: 'Descends lentement', cue: 'Deux temps pour descendre, genoux dans l\'axe des pieds.', focus: ['genou'] },
      { from: 1, to: 3, name: 'Remonte vite', cue: 'Pousse le sol le plus vite possible, bras lancés, jusqu\'à la pointe des pieds.', focus: ['appui'] },
      { from: 3, to: 5, name: 'Tiens sur la pointe', cue: 'Tiens 1 s en équilibre, puis repose les talons sans bruit.', focus: ['appui'] }],
    ghosts: [0, 1, 3], focusSide: { appui: J }, kneeLabel: 'Genoux dans l\'axe',
  }),
};
export const POWER_ORDER = Object.keys(POWER);
