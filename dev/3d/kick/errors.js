// « Erreurs fréquentes » (demande de Jonas, 27/12/2026) : le bon mouvement à côté du mauvais, au même instant.
// Chaque erreur modifie les positions clés du BON modèle (mêmes temps) et donne un coup dérivé « id~n », jamais listé ni ouvert seul.
// Erreurs reprises des fiches (dev/recherche/cinematique-coups.md « Erreurs à ne pas montrer », sources-coree.md) : src. Sans source : est.
// see = quoi regarder, fix = comment corriger, at = phase où l'erreur se voit le mieux ('elan', 'arme', 'impact', 'land'), mark = articulation surlignée.
const cl = k => { const o = { ...k }; for (const p in o) if (Array.isArray(o[p])) o[p] = [...o[p]]; return o; };
const each = (K, a, b, f) => { for (let i = Math.max(0, a); i <= b && i < K.length; i++) f(K[i], i); };
const free = (k, s) => !k['f' + s] && k['hip' + s];
// --- modificateurs (k = coup, K = clés copiées) ---
const lowKnee = s => (k, K) => each(K, 1, k.impact - 1, x => { if (free(x, s)) { x['hip' + s][0] = Math.min(x['hip' + s][0], 26); x['knee' + s] = Math.min(x['knee' + s], 42); } });
const swing = (from = 0) => (k, K) => each(K, 1, k.impact - 1, x => { if (free(x, 'R')) { x.kneeR = Math.min(x.kneeR, 12); x.hipR[0] = Math.min(x.hipR[0], 72) * 0.85 + from; } });
const stiff = (k, K) => each(K, k.land, k.land + 1, x => { x.kneeL = 4; x.pel[1] = Math.min(x.pel[1], 4); });
const stiffR = (k, K) => each(K, k.land, k.land + 1, x => { x.kneeR = 4; x.pel[1] = Math.min(x.pel[1], 4); });
const lookBack = (k, K) => { const dir = Math.sign(K[k.impact].pel[0] - K[0].pel[0]) || 1; each(K, 1, k.impact - 1, x => { x.hd[2] = -dir * 48; }); };
const leanBack = (a = 20) => (k, K) => each(K, Math.max(1, (k.air ? k.air[0] : k.impact - 1)), k.impact, x => { x.sp[0] -= a; x.pel[1] -= a * 0.7; x.hd[0] += 6; });
const slowBack = (k, K) => each(K, k.impact + 1, k.land != null ? k.land : k.impact + 1, x => { if (free(x, 'R')) { x.kneeR = Math.min(x.kneeR, 14); x.hipR[0] = Math.max(x.hipR[0], 38); } });
const openKnee = (k, K) => each(K, 1, k.impact, (x, i) => { if (free(x, 'R')) x.hipR[1] = Math.min(46, x.hipR[1] + (i === k.impact ? 30 : 36)); });
const noPivot = (k, K) => { const p0 = K[0].pel[0], f0 = K[0].fL ? K[0].fL[2] : 0; each(K, 1, k.impact, x => { x.pel[0] = p0 + (x.pel[0] - p0) * 0.62; x.hd[2] *= 0.6; if (x.fL) x.fL[2] = f0 + (x.fL[2] - f0) * 0.45; }); };
const upright = (k, K) => each(K, 1, k.impact, x => { x.pel[2] *= 0.15; x.pel[1] *= 0.2; x.sp[0] = 0; x.sp[1] = 0; if (free(x, 'R')) x.hipR[0] = Math.max(x.hipR[0], 0) * 0.7; });

const E = (name, see, fix, at, mark, mod, src) => ({ name, see, fix, at, mark, mod, src });
const LAND = m => E('Réception raide', 'La jambe touche le sol presque tendue : le choc part dans le genou et le dos.', 'Pense « plante, talon, genou qui plie », sans bruit.', 'land', m === stiffR ? 'knee-1' : 'knee1', m, 'cinematique-coups.md §7-9 ; Ryu 2020');
const ELAN = E('Genou d\'élan trop bas', 'La jambe d\'élan reste sous la hanche : elle ne tire pas le corps vers le haut.', 'Monte ce genou au-dessus de la hanche avant de pousser le sol.', 'elan', 'knee1', lowKnee('L'), 'cinematique-coups.md §8');
const LATE = E('Le regard arrive en retard', 'La tête suit les épaules au lieu de les mener : la rotation ralentit et tu ne vois pas la cible.', 'Tourne la tête en premier et retrouve la cible avant de frapper.', 'elan', 'head', lookBack, 'cinematique-coups.md §3 et §7');
const SWING = E('Jambe balancée, sans armé', 'La jambe monte déjà tendue : le coup est lent et facile à voir venir.', 'Ramène d\'abord le talon vers la fesse, puis claque.', 'arme', 'knee-1', swing(), 'cinematique-coups.md §3 et §7');
const BACK = E('Le buste part en arrière', 'Tu perds de la hauteur et la réception devient instable.', 'Garde la poitrine haute et monte la hanche, pas seulement le pied.', 'impact', 'chest', leanBack(), 'cinematique-coups.md §5 et §8');
const REARM = E('Pas de ré-armé', 'La jambe redescend tendue : elle te déséquilibre avant la réception.', 'Dès l\'impact, ramène le talon vers la fesse.', 'after', 'knee-1', slowBack, 'sources-coree.md §2');

export const ERRORS = {
  tolyo: [E('Le pied d\'appui ne pivote pas', 'La hanche reste bloquée : le coup n\'arrive pas de côté et le genou d\'appui se tord.', 'Pivote le talon vers la cible pendant que le genou monte.', 'impact', 'ball1', noPivot, 'cinematique-coups.md §4'), SWING, REARM],
  tuit: [E('Le genou s\'ouvre sur le côté', 'Le pied fait un arc : ce n\'est plus un Tuit tchagui, et le talon rate la ligne.', 'Garde les genoux serrés, le talon passe près de l\'autre jambe.', 'arme', 'knee-1', openKnee, 'cinematique-coups.md §2'), LATE],
  momdolyo: [{ ...SWING, at: 'avant' }, LATE, E('Buste trop droit', 'La jambe ne peut pas monter ni passer derrière la cible.', 'Penche le buste loin de la cible pendant que la jambe s\'ouvre.', 'impact', 'chest', upright, 'cinematique-coups.md §3')],
  ap: [SWING, BACK],
  yop: [E('Buste trop droit', 'La hanche se bloque et le talon ne pousse pas en ligne droite.', 'Laisse le buste s\'incliner à l\'opposé du pied.', 'impact', 'chest', upright, 'cinematique-coups.md §6'), { ...REARM }],
  j_ap: [ELAN, BACK, LAND(stiff)], j_tolyo: [ELAN, SWING, LAND(stiff)], j_yop: [E('Genou pas assez monté', 'La jambe qui frappe part de trop bas : le talon n\'arrive pas en ligne droite.', 'Monte le genou à hauteur de poitrine avant de pousser.', 'elan', 'knee-1', lowKnee('R'), 'cinematique-coups.md §6'), LAND(stiff)],
  j_crescent: [ELAN, LATE, LAND(stiff)], j_tuit: [LATE, E('Le genou s\'ouvre sur le côté', 'Le corps part en toupie et le talon rate la ligne.', 'Garde les genoux serrés, le talon part tout droit.', 'arme', 'knee-1', openKnee, 'cinematique-coups.md §2'), LAND(stiff)],
  j_momdolyo: [LATE, { ...SWING, at: 'avant' }, LAND(stiff)],
  f_360tolyo: [ELAN, SWING, LATE, LAND(stiff)], f_540: [ELAN, SWING, LATE, LAND(stiffR)], f_540momdolyo: [LATE, { ...SWING, at: 'avant' }],
};
export const phaseTime = (k, T, at) => at === 'land' ? T[Math.min(T.length - 1, k.land + 1)] : at === 'impact' ? T[k.impact] : at === 'after' ? T[k.impact + 1] : at === 'arme' ? T[k.impact - 1] : at === 'avant' ? T[k.impact - 2] : T[Math.max(1, (k.air ? k.air[0] : k.impact - 2))];
export function buildErrors(KICKS) {
  for (const id in ERRORS) ERRORS[id].forEach((e, n) => {
    const k = KICKS[id], keys = k.keys.map(cl); e.mod(k, keys); KICKS[id + '~' + n] = { ...k, id: id + '~' + n, keys, ghosts: [], rot: null, club: k.club };
  });
}
