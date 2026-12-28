// « Le coup en morceaux » (demande de Jonas, 27/12/2026, à voir en virtuel) : un coup sauté découpé en 5 morceaux que l'on regarde en boucle.
// Découpage calculé sur les positions clés (décollage, impact, réception) : il suit donc le modèle si celui-ci est corrigé.
// ex = éducatif au sol ou à faible hauteur, déjà dans l'appli (drills.js, power.js) ; 0 = au club seulement.
const TURN = { depart: 'd_tour_genou', appel: 'd_elan_pointe', air: 'd_toupie', frappe: 0, land: 'd_recep_quart' };   // réception sur une jambe
const BACK = { depart: 'd_pivot180', appel: 'd_squat_saute', air: 'd_arme_tuit', frappe: 0, land: 'd_recep_quart' };
const STRAIGHT = { depart: 'd_squat_vite', appel: 'd_elan_pointe', air: 'd_groupe', frappe: 0, land: 'd_recep_saut' };
export const BLOC_EX = {
  j_ap: { ...STRAIGHT, frappe: 'ap' }, j_tolyo: { ...STRAIGHT, frappe: 'tolyo' }, j_yop: { ...STRAIGHT, frappe: 'yop' },
  j_crescent: { ...TURN, frappe: 'an' }, f_360tolyo: { ...TURN, frappe: 'tolyo' }, f_540: { ...TURN, frappe: 'tolyo' }, f_540momdolyo: { ...BACK, air: 'd_toupie', frappe: 'momdolyo' },
  j_tuit: { ...BACK, frappe: 'tuit' }, j_momdolyo: { ...BACK, frappe: 'momdolyo' },
};
const NAME = { depart: 'Le départ', appel: 'L\'appel', air: 'En l\'air', frappe: 'La frappe', land: 'La réception' };
export function blocsOf(id, k) {
  const ex = BLOC_EX[id]; if (!ex) return [];
  const [a, b] = k.air, i = k.impact, n = k.keys.length - 1, cut = { depart: [0, a - 1], appel: [a - 1, a], air: [a, i - 1], frappe: [i - 1, Math.min(b, i + 1)], land: [Math.min(b, i + 1), Math.min(n, k.land + 2)] };
  return Object.keys(cut).filter(q => cut[q][1] > cut[q][0]).map(q => {
    const [from, to] = cut[q], ph = k.phases.filter(p => p.to > from && p.from < to).sort((x, y) => Math.min(y.to, to) - Math.max(y.from, from) - (Math.min(x.to, to) - Math.max(x.from, from)));
    return { q, name: NAME[q], from, to, cue: ph[0].cue, focus: ph[0].focus, knee: ph[0].knee, ex: ex[q] || null };
  });
}
