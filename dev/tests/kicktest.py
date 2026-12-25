#!/usr/bin/env python3
"""Démos 3D des coups de pied (dev/3d/kick) : contrôles automatiques + planches d'images.

Contrôles, pour chaque coup (calcul image par image à 60 i/s, skinning recalculé comme dans le shader) :
  - pied d'appui immobile pendant le pivot : la plante ne glisse pas (< 1 mm) ;
  - aucun sommet du corps sous le sol (tolérance 5 mm, épaisseur de la peau de la plante) ;
  - angles dans les limites articulaires (hanches, genoux, chevilles, torsion de cheville) ;
  - centre de masse au-dessus du pied d'appui en appui simple (< 3 cm) ; jambe d'appui jamais tirée au-delà de sa longueur ;
  - intégration : bouton « Voir le coup en 3D » dans la fiche des étapes, page de démonstration du panneau, console sans erreur.
Planches (dev/out/shots/) : k3d_<coup>.png (une image par phase, vue de côté puis de face), k3d_hanche.png (gros plans
de la hanche jambe haute), k3d_ui.png (le visualiseur dans le téléphone, la fiche d'étape, jambe gauche en miroir).
Boucle de rendu arrêtée : chaque image est rendue à la demande.
Lot 3D-2 : les éducatifs (drills.js) et Momdolyo tchagui passent les mêmes contrôles, plus, en deux appuis, le centre de masse
dans le polygone des pieds, et pour les sauts : vol cohérent avec h = g·t²/8, pieds décollés, rotation de 180° ou 360°,
réception genoux fléchis (≥ 25°). Planche du saut avec des images supplémentaires en l'air (k3d_d_saut360.png).
Lot 3D-3 (figures avancées, ids f_*, au club seulement), contrôles en plus, par figure :
  - rotation totale juste (champ rot : 360, 540, 720 ; butterfly twist : vrille de 360 autour de l'axe du corps), ± 10° ;
  - temps de vol cohérent avec la hauteur : sommet du centre de masse au-dessus de la moyenne décollage/réception = g·t²/8 (± 2 cm) ;
  - pied d'impact sur la ligne de la cible (|x| < 10 cm, devant le pratiquant, en l'air) ; butterfly twist : corps à moins de
    45° de l'horizontale pendant le milieu du vol ;
  - réception sans glissement, aucun sommet sous le sol, angles dans les limites (contrôles communs ci-dessus) ;
  - intégration : boutons 3D des étapes 4 et 6 avec l'étiquette « au club seulement », carte « Coups en 3D », aucune figure
    dans les séances maison (bloc Technique).
  Planches k3d_f_*.png : côté, face et dessus.
Genou de la jambe qui frappe, par phase (retour de Jonas du 23/12/2026, « jambe trop droite » ; sources-coree.md, « Action de
la jambe du Momdolyo et du 540 momdolyo » ; cinematique-coups.md §2, §4, §7), tableau KNEE : momdolyo, f_540momdolyo, f_720
(armé genou plié, extension avant la cible, genou déjà plié à l'impact ET en train de se plier : le fouet, talon vers la
fesse) ; tolyo, tuit, d_tuit_lent, f_360tolyo, f_540 (armé, impact sans verrouiller, ré-armé ; Tolyo et 360/540 : le genou
claque, le plus tendu à l'impact puis ré-armé aussitôt ; genou d'élan haut pour le 360 et le 540).
Lot « Mouvements détaillés » (23/12/2026, dev/critiques/anatomie.md) : vitesse du pied (bond au décollage, frappe), part du poids sur
l'appui au départ du pied, écart épaules-bassin, tête à l'impact, pointe et genou à la réception, mains, limite du cou ; fourchettes
sourcées ou « est. » dans les tableaux SPEED, HEAD, TWIST et LAND. Ce qui ne peut pas être atteint est affiché « LIMITE » (jamais
compté comme réussi) et listé à la fin. Les huit coups au sol de kicks2.js passent tous les contrôles, avec leur planche côté + face + dessus.
Armé des coups poussés (lot Yop, 23/12/2026, retour de Jonas), tableau CHAMBER : tibia et talon (ou plante) vers la cible à l'armé, genou
haut, écart du talon à la ligne droite pendant l'extension et le ré-armé.
Visualiseur à 360 × 760 (mode appli) : options sur une ligne, aucune étiquette sur les boutons de vue ou de jambe, texte de « Phase suivante » lisible.
Ceinture (lot « Apparence 3D ») : pour 5 ceintures du profil, couleur relue sur le nœud à l'écran, dans le visualiseur, la petite
vue et l'aperçu de l'avatar, et nombre de barrettes ; visualiseur plein écran en mode appli.
Usage : python3 dev/tests/kicktest.py [id ...]   (après python3 dev/build.py ; avec des id : seulement ces animations)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = f"file://{D}/out/simulation.html"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ONLY = sys.argv[1:]
fails = []
# genou (flexion, 0 = tendu) par clé : (indice de clé, min, max, nom de la phase[, jambe]) ; jambe '-1' = droite (celle qui frappe
# dans les données), '1' = gauche (genou d'élan des 360 et 540). Fourchettes : fiches cinematique-coups.md (§2 Tuit, §4 Tolyo,
# §7 360) et sources-coree.md (« Action de la jambe du Momdolyo et du 540 momdolyo ») ; « est. » = estimée.
# Indice fractionnaire = instant entre deux clés (4.5 : à mi-chemin des clés 4 et 5).
KNEE = {
    # Tolyo tchagui : levée 47-50 [EJ12], armé 96-99 [GS17, JP20], impact 15-30 [GS17 16 ± 10, JP20 28], ré-armé 90-100 [KURZ-dol, TKT]
    "tolyo": [(3, 40, 70, "levée du pied"), (4, 90, 105, "armé"), (5, 15, 30, "impact"), (6, 85, 105, "ré-armé, genou haut")],
    # Tuit tchagui : levée genou 60 (fiche §2 ; le pied vient de quitter le sol, clé 3.7), armé 120-133 [LC08, LCK07], impact 0-30 [LC08], ré-armé 120
    "tuit": [(3.7, 50, 80, "levée du pied"), (5, 118, 135, "armé"), (7, 5, 30, "impact, poussée du talon (sans verrouiller)"), (8, 110, 130, "ré-armé, talon vers la fesse")],
    # armé tenu : 135-140, maximum actif moyen 138-142 [CDC]
    "d_arme_tuit": [(5, 135, 140, "armé tenu"), (6, 135, 140, "armé tenu, fin")],
    "d_tuit_lent": [(5, 135, 140, "armé tenu"), (7, 5, 30, "frappe tenue, sans verrouiller")],
    "momdolyo": [(3, 55, 90, "armé, genou plié"), (4, 45, 80, "montée, genou encore plié"), (5, 0, 20, "extension à côté de la cible"),
                 (6, 18, 38, "impact : le fouet"), (7, 95, 125, "talon vers la fesse")],
    "f_540momdolyo": [(3, 45, 80, "fin du demi-tour au sol"), (4, 70, 100, "appel, genou plié"), (5, 85, 120, "tour en l'air, jambes groupées"),
                      (6, 50, 80, "ouverture"), (7, 0, 20, "extension à côté de la cible"), (8, 18, 38, "impact : le fouet"),
                      (9, 100, 130, "talon vers la fesse")],
    # cheat 720 : même action de jambe que le 540 momdolyo (est.), genou d'élan haut au décollage [NS 90-110]
    "f_720": [(5, 90, 110, "genou d'élan haut"), (6, 80, 110, "appel, genou plié"), (7, 85, 120, "tour en l'air, jambes groupées"),
              (8, 50, 80, "ouverture"), (9, 0, 20, "extension à côté de la cible"), (10, 18, 38, "impact : le fouet"), (11, 100, 130, "talon vers la fesse")],
    # 360 tolyo et 540 (돌개차기) : genou d'élan 90-110 [NS], armé en l'air 100 (est., fiche §7), frappe en Tolyo 15-30, ré-armé
    "f_360tolyo": [(3, 90, 110, "genou d'élan haut et serré", "1"), (5, 90, 110, "armé en l'air"), (6, 15, 30, "impact (Tolyo)"), (7, 85, 105, "ré-armé à la réception")],
    "f_540": [(3, 90, 110, "genou d'élan haut et serré", "1"), (5, 90, 110, "armé en l'air"), (6, 15, 30, "impact (Tolyo)"), (7, 85, 105, "ré-armé juste après la frappe")],
    # ---- coups sautés sans rotation (jumps.js) : mêmes fourchettes que le coup au sol ----
    "j_ap": [(4, 90, 110, "genou d'élan haut", "1"), (5, 100, 118, "armé en l'air"), (6, 5, 15, "impact"), (7, 80, 110, "ré-armé à la réception")],
    "j_tolyo": [(4, 90, 110, "genou d'élan haut", "1"), (5, 90, 110, "armé en l'air"), (6, 15, 30, "impact"), (7, 80, 105, "ré-armé à la réception")],
    "j_yop": [(4, 95, 121, "genou haut à l'appel"), (5, 100, 121, "groupé"), (5, 85, 115, "groupé, pied d'appel ramené", "1"), (6, 5, 16, "impact"), (7, 90, 121, "ré-armé à la réception")],
    "j_crescent": [(3, 90, 110, "genou d'élan haut et serré", "1"), (6, 8, 30, "montée presque tendue"), (7, 5, 18, "impact")],
    "j_tuit": [(5, 116, 135, "armé en l'air"), (7, 5, 30, "impact"), (8, 90, 130, "ré-armé")],
    "j_momdolyo": [(4, 70, 100, "appel, genou plié"), (5, 45, 80, "ouverture"), (6, 0, 20, "extension à côté de la cible"), (7, 18, 38, "impact : le fouet"), (8, 95, 125, "talon vers la fesse")],
    # ---- huit coups au sol (kicks2.js) ----
    "ap": [(4, 100, 118, "armé [L05 : 109]"), (5, 5, 15, "impact (extension complète, est.)"), (6, 90, 110, "ré-armé (fiche §5 : 100)")],
    "bandal": [(4, 90, 106, "armé [LARA11 : comme le Tolyo]"), (5, 15, 30, "impact (est., comme le Tolyo)"), (6, 85, 105, "ré-armé (est.)")],
    "yop": [(4, 100, 121, "armé [H26, SO16]"), (5, 5, 16, "impact [SO16 : 11]"), (6, 100, 121, "ré-armé (même chemin)")],
    "mireu": [(4, 110, 130, "armé (est.)"), (5, 75, 110, "contact, genou encore plié (est.)"), (6, 5, 20, "fin de poussée (est.)")],
    "an": [(4, 8, 25, "montée presque tendue (est.)"), (5, 5, 18, "impact (est.)")],
    "bakat": [(4, 10, 30, "montée un peu pliée [TPS-bakat ; est.]"), (5, 5, 18, "impact (est.)")],
    "nelyo": [(4, 86, 106, "montée, genou plié [TSAI04]"), (7, 4, 15, "impact [TSAI05 : 9 ; RYEW05 : 10]")],
    "furyeu": [(4, 80, 110, "armé, moins replié que le Yop [KURZ-hook ; est.]"), (5, 0, 20, "extension à côté de la cible (est.)"), (6, 3, 35, "impact : le fouet [W89, coup retourné]"), (7, 90, 120, "crochet (est.)")],
}
# genou qui se plie PENDANT l'impact (crochet : le fouet) ou qui claque (extension la plus grande à l'impact, puis ré-armé rapide)
WHIP = {"j_momdolyo", "momdolyo", "f_540momdolyo", "f_720", "furyeu"}
SNAP = {"j_ap", "j_tolyo", "tolyo", "tuit", "f_360tolyo", "f_540", "ap", "bandal"}
NEW8 = ["ap", "bandal", "yop", "mireu", "an", "bakat", "nelyo", "furyeu"]
# ---------- lot « Mouvements détaillés » ----------
# Vitesse maximale (m/s) de la surface de frappe autour de l'impact : mesure publiée ± 20 % (marge est.), sinon plafond estimé (16).
SPEED = {"tolyo": (11.8, 17.7, "[GS17] 14,7 ± 20 %"), "d_sautille_tolyo": (11.8, 17.7, "[GS17] 14,7 ± 20 %"),
         "tuit": (7.1, 13.8, "[DL] 8,9 à [KKI11] 11,5, ± 20 %"), "momdolyo": (9.9, 18.6, "[W89] 12,4-15,5 ± 20 %"),
         "bandal": (8.1, 12.2, "[LARA11] 10,1 ± 20 %"), "f_540momdolyo": (7.0, 10.6, "[KANG13] 8,8 ± 20 %"),
         "f_360tolyo": (0, 17.7, "est., pas plus vite que le Tolyo"), "f_540": (0, 17.7, "est., pas plus vite que le Tolyo"), "f_720": (0, 18.6, "est., pas plus vite que le Momdolyo"),
         "mireu": (0, 8, "est. : une poussée, pas un fouet"),
         "j_tuit": (0, 13.8, "est., pas plus vite que le Tuit"), "j_momdolyo": (0, 18.6, "est., pas plus vite que le Momdolyo"), "j_crescent": (0, 16, "est."), "j_tolyo": (0, 17.7, "est., pas plus vite que le Tolyo"), **{k: (0, 16, "est.") for k in ("j_ap", "j_yop", "ap", "yop", "an", "bakat", "nelyo", "furyeu", "d_tuit_lent", "d_360_marche")}}
# Hors frappe : 8 m/s et 1 500 °/s au genou (est., anatomie.md §1.1). Tours complets en l'air : à 900 °/s, un pied à 0,6-0,8 m de l'axe fait déjà
# 9 à 13 m/s (calcul), donc « LIMITE » et non « OK » quand 8 est dépassé. Bond du pied : variation maximale d'une image (1/120 s) à l'autre (est.), hors ± 0,025 s autour du choc.
OUT_MAX, KNEE_MAX, BOND = 8.0, 1500, 4.0
# Tête : écart horizontal regard-cible à l'impact (°) : 75 au plus au Tuit, 35 ailleurs (est., anatomie.md §4) ; armés tenus dos à la cible 75 (est.)
HEAD = {"j_tuit": 75, "tuit": 75, "d_tuit_lent": 75}
HOLD = {"d_pivot180": (2, 85), "d_arme_tuit": (5, 75), "d_saut180_arme": (8, 75)}
# Épaules-bassin (°) : (contre-rotation au plus, avance au moins) avant l'impact, est. [HWANG04, KF-ARM pour l'idée] ; Tuit : épaules 25-45 en avance [LCK07 : 97 contre 62]
TWIST = {"tolyo": (-10, 15), "d_sautille_tolyo": (-10, 15), **{k: (-8, 12) for k in NEW8}}
# Réception [RYU20 : pointe −40 puis +13, genou 16-21 puis 35-38 ; PARK24 : plus fléchi chez les meilleurs] ; marges est.
LAND = dict(ank=(30, 43), knee=(16, 22), ank2=(-26, -5), knee2=(35, 50))
MOVE_JS = """(id) => { const E = Kick3D._debug.engine(); E.setKick(id, 'm', 'R'); const tl = E.tl, T = tl.T, K = tl.kick, R2 = 180 / Math.PI, n = Math.round(tl.dur * 120), S = [];
  const wrap = a => ((a + 540) % 360 + 360) % 360 - 180;
  const kn = (J, s) => 180 - J['hip' + s].clone().sub(J['knee' + s]).angleTo(J['ankle' + s].clone().sub(J['knee' + s])) * R2;
  const at = t => { const { F, out, air } = E.pose(t), J = {}; for (const k in out.J) J[k] = out.J[k].clone(); const v = J.sh1.clone().sub(J['sh-1']);
    let sy = Math.atan2(-v.z, v.x) * R2 - F.yaw * R2;
    return { t, air, J, com: out.com.clone(), ds: wrap(sy), head: Math.abs(wrap(Math.atan2(J.gaze.x, J.gaze.z) * R2)), full: { 1: !!F.plant[1] && F.ikBlend[1] > 0.999, '-1': !!F.plant[-1] && F.ikBlend[-1] > 0.999 }, k: { 1: kn(J, 1), '-1': kn(J, -1) }, yaw: F.yaw * R2, sp: E.strikePoint(J).clone() }; };
  for (let i = 0; i <= n; i++) S.push(at(tl.dur * i / n));
  const V = (a, b, j) => a.J[j].distanceTo(b.J[j]) / (b.t - a.t), imp = K.impact != null ? T[K.impact] : null, r = { lifts: [], bond: 0, strike: 0, out: 0, knee: 0, hands: 0, yawv: 0 };
  // fenêtre du coup : du décollage (+ 0,08 s) du pied qui frappe au ré-armé ; le reste est « hors frappe »
  let w0 = 1e9, w1 = -1; if (imp != null) { w1 = T[Math.min(T.length - 1, K.impact + 1)]; for (const s of S) if (s.t < imp && s.full['-1']) w0 = s.t + 0.08; }
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i];
    for (const s of [1, -1]) { const v = V(a, b, 'ball' + s), kv = Math.abs(b.k[s] - a.k[s]) / (b.t - a.t);
      if (i > 1 && !(imp != null && Math.abs(b.t - imp) < 0.025)) { // au moment du choc, le pied s'arrête net : c'est normal
        const d = Math.abs(v - V(S[i - 2], a, 'ball' + s)); if (d > r.bond) { r.bond = d; r.bondT = b.t; } }
      if (!(s === -1 && a.t >= w0 && b.t <= w1 + 1e-6)) { if (v > r.out) { r.out = v; r.outT = b.t; } if (kv > r.knee) { r.knee = kv; r.kneeT = b.t; } }
      const h = V(a, b, 'wr' + s); if (h > r.hands) { r.hands = h; r.handsT = b.t; }
      if (a.full[s] && !b.full[s] && b.full[-s]) { /* un pied quitte le sol, l'autre porte (pas un saut) */ const A = a.J['ball' + s], B = a.J['ball' + -s], dx = B.x - A.x, dz = B.z - A.z; let m = 0;
        for (let q = i; q < Math.min(S.length, i + 10); q++) m = Math.max(m, V(S[q - 1], S[q], 'ball' + s));
        r.lifts.push({ t: a.t, w: ((a.com.x - A.x) * dx + (a.com.z - A.z) * dz) / (dx * dx + dz * dz) * 100, v: m }); } }
    if (imp != null && a.t > imp - 0.17 && b.t < imp + 0.08) r.strike = Math.max(r.strike, a.sp.distanceTo(b.sp) / (b.t - a.t));
    r.yawv = Math.max(r.yawv, Math.abs(b.yaw - a.yaw) / (b.t - a.t)); }
  const pre = S.filter(s => imp == null || s.t <= imp); r.dsMin = Math.min(...pre.map(s => s.ds)); r.dsMax = Math.max(...pre.map(s => s.ds));
  if (imp != null) { const q = at(imp); r.head = q.head; r.ds = q.ds; r.pt = q.sp.toArray(); r.comImp = q.com.toArray(); r.support = E.pose(imp).out.J; r.support = [Math.atan2(r.support.ball1.x - r.support.heel1.x, r.support.ball1.z - r.support.heel1.z) * R2]; }
  r.headAt = T.map(t => at(t).head); r.neck = Math.max(...K.keys.map(k => Math.abs((k.hd || [0, 0, 0])[2])));
  if (K.land != null) { const F = E.pose(T[K.land]).F, s = F.plant[1] ? 1 : -1, a = Kick3D._debug.rep(id, T[K.land]), b = Kick3D._debug.rep(id, T[K.land + 1]);
    r.land = { ank: a['ankle' + s], knee: a['knee' + s], ank2: b['ankle' + s], knee2: b['knee' + s] }; }
  return r; }"""
# Armé des coups poussés (lot Yop) : tibia proche de l'horizontale et talon déjà tourné vers la cible [HIC, TKDT, TAEM], extension en ligne
# droite [KURZ-yop, TPS-side] ; aucune étude trouvée ne mesure ces trois grandeurs : tous les seuils sont est.
# id : (surface suivie, clés d'armé, tibia max (° sous l'horizontale), écart max talon-cible (°), [(clé de départ, clé d'arrivée, écart max en cm, nom)])
# écart talon-cible = angle entre la direction où pousse le dessous du talon (perpendiculaire à la semelle) et la cible
CHAMBER = {
    "yop": ("heel", [(4, "armé"), (6, "ré-armé")], 30, 40, [(4, 5, 4, "extension"), (5, 6, 4, "retour par le même chemin")]),
    "furyeu": ("heel", [(4, "armé")], 30, 40, [(4, 5, 4, "extension à côté de la cible")]),
    # Mireu : coup de face, le tibia reste en biais ; on contrôle la semelle tournée vers la cible et la poussée
    "mireu": ("ball", [(4, "armé")], None, 55, [(4, 6, 6, "armé, contact, fin de poussée")]),
}
CHAMBER_JS = """([id, part, keys, lines]) => { const E = Kick3D._debug.engine(); E.setKick(id, 'm', 'R'); const T = E.tl.T, D = 180 / Math.PI;
  const at = t => { const { out } = E.pose(t), J = {}; for (const k in out.J) J[k] = out.J[k].clone(); const q = out.seg['foot.R'].q.clone(), sh = J['ankle-1'].clone().sub(J['knee-1']).normalize();
    return { p: J[part + '-1'], shin: Math.asin(sh.y) * D, sole: Math.acos(Math.max(-1, Math.min(1, sh.clone().set(0, -1, 0).applyQuaternion(q).z))) * D, knee: J['knee-1'].y - J['hip-1'].y, ankle: J['ankle-1'].y, sup: J.knee1.y }; };
  const line = (a, b) => { const A = at(T[a]).p, u = at(T[b]).p.clone().sub(A).normalize(); let m = 0;
    for (let i = 0; i <= 60; i++) { const w = at(T[a] + (T[b] - T[a]) * i / 60).p.clone().sub(A); m = Math.max(m, w.addScaledVector(u, -w.dot(u)).length()); } return m * 100; };
  return { arm: keys.map(k => { const { p, ...r } = at(T[k]); return r; }), dev: lines.map(l => line(...l)) }; }"""
LAYOUT_JS = """async () => { await Kick3D.open({ kick: 'yop', noLoop: true, paused: true, list: Kick3D.kicks.map(k => k.id) });
  const R = b => b.getBoundingClientRect(), r = { n: 0, heads: 0, bad: [] }, opts = [...document.querySelectorAll('.k3d-opts button')], W = R(document.querySelector('.k3d'));
  r.rows = new Set(opts.map(b => Math.round(R(b).top))).size; r.fit = opts.every(b => R(b).left >= W.left && R(b).right <= W.right && b.scrollWidth <= b.clientWidth + 1); r.minH = Math.min(...opts.map(b => R(b).height));
  for (const k of Kick3D.kicks) for (const view of ['cote', 'face', 'dessus', 'derriere']) { Kick3D._debug.set({ id: k.id, t: 0, view }); const d = Kick3D._debug.engine().tl.dur;
    for (let i = 0; i < 10; i++) { Kick3D._debug.set({ t: d * i / 10 }); r.n++; const B = [...document.querySelectorAll('.k3d-views button, .k3d-leg')].map(R);
      for (const e of document.querySelectorAll('.k3d-lbl')) { const q = R(e); if (e.textContent === 'Tête') r.heads++;
        if (B.some(b => q.left < b.right && q.right > b.left && q.top < b.bottom && q.bottom > b.top)) r.bad.push([k.id, view, e.textContent]); } } }
  const c = getComputedStyle(document.querySelector('.k3d-next')); r.nx = [c.color, c.backgroundColor]; Kick3D.close(); return r; }"""
limits = []

def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg)
    if not cond: fails.append(msg)

def limite(cond, msg):
    """contrôle dont la cible ne peut pas être atteinte partout : OK, ou LIMITE affichée (jamais comptée comme réussie)"""
    print(("OK    " if cond else "LIMITE ") + msg)
    if not cond: limits.append(msg)

def sheet(paths, labels, out, cols):
    ims = [Image.open(p) for p in paths]; w, h = ims[0].size
    rows = (len(ims) + cols - 1) // cols
    S = Image.new("RGB", (cols * w, rows * (h + 26)), "white"); d = ImageDraw.Draw(S)
    f = ImageFont.truetype(FONT, 15)
    for i, (im, lb) in enumerate(zip(ims, labels)):
        x, y = (i % cols) * w, (i // cols) * (h + 26)
        S.paste(im, (x, y + 26)); d.text((x + 8, y + 4), lb, fill="#16181D", font=f)
    S.save(out)
    for p in paths: os.remove(p)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=CHROME)
        pg = await br.new_page(viewport={"width": 900, "height": 860})
        errors = []
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.goto(SIM)
        ready = await pg.evaluate("window.Kick3D ? Kick3D.ready : false")
        ok(ready is True, "Kick3D prêt (WebGL2, corps MakeHuman décodés)")
        if not ready: return
        KICKS = await pg.evaluate("Kick3D.kicks.map(k => k.id)")
        if ONLY: KICKS = [k for k in KICKS if k in ONLY]
        ok(not ONLY and len(KICKS) >= 15 or bool(ONLY), f"{len(KICKS)} animations : {', '.join(KICKS)}")
        # ---------- page de démonstration (panneau de la simulation) ----------
        if ONLY:
            await pg.evaluate("Kick3D.open({kick:'garde',noLoop:true})"); await pg.wait_for_selector(".k3d")
        else:
          await pg.click("[data-kickdemo]")
          await pg.wait_for_selector(".k3d")
          await pg.wait_for_timeout(1500)
          t_play = await pg.evaluate("Kick3D._debug.ui().st.t")
          ok(t_play > 0.2, f"lecture en temps réel (0,5×) : t = {t_play:.2f} s après 1,5 s")
          await pg.evaluate("Kick3D._debug.stop()")
          tabs = await pg.eval_on_selector_all(".k3d-tabs button", "b => b.map(x => x.textContent)")
          ok(tabs[:4] == ["Kyeurogui junbi", "Tuit tchagui", "Tolyo tchagui", "Momdolyo tchagui"] and len(tabs) == len(KICKS), f"page de démonstration : {len(tabs)} onglets {tabs[:5]}…")
        # ---------- contrôles automatiques ----------
        for k in KICKS:
            r = await pg.evaluate(f"Kick3D._debug.checks('{k}')")
            ok(r["slip"] < 0.001, f"{k} : plante d'appui immobile (glissement max {r['slip']*1000:.2f} mm)")
            ok(r["minY"] > -0.005, f"{k} : aucun sommet sous le sol (min {r['minY']*1000:.1f} mm à {r['minYT']:.2f} s)")
            ok(not r["limits"], f"{k} : angles dans les limites {r['limits'][:4]}")
            ok(r["comOut"] < 0.03, f"{k} : centre de masse au-dessus de l'appui ({r['comOut']*100:.1f} cm)")
            ok(r["reach"] < 0.999, f"{k} : jambe d'appui jamais étirée (portée {r['reach']:.3f})")
            ok(r["comOut2"] < 0.02, f"{k} : en deux appuis, centre de masse entre les pieds ({r['comOut2']*100:.1f} cm hors du polygone)")
            A = r.get("airInfo")
            if A:
                h = 9.81 * A["flight"] ** 2 / 8
                if not k.startswith("f_"): ok(abs(A["rise"] - h) < 0.05 and A["rise"] > 0.05, f"{k} : vol {A['flight']:.2f} s, montée du centre de masse {A['rise']*100:.0f} cm (g·t²/8 = {h*100:.0f} cm)")
                ok(A["footMin"] > (0.02 if k == "d_pogo" else 0.03), f"{k} : en plein vol, les deux pieds sont décollés (point le plus bas {A['footMin']*100:.1f} cm)")
                turn = (await pg.evaluate(f"Kick3D._debug.info('{k}')")).get("turn")
                if turn: ok(abs(abs(A["yaw1"] - A["yaw0"]) + abs((await pg.evaluate(f"Kick3D._debug.info('{k}')"))["pre"]) - turn) < 8, f"{k} : rotation {turn}° (bassin {A['yaw0']:.0f} -> {A['yaw1']:.0f} en l'air, plus l'élan au sol)")
                if k.startswith("f_") or "c1" in A:
                    mid = (A["c0"] + A["c1"]) / 2
                    ok(abs(A["apex"] - mid - h) < 0.02, f"{k} : sommet du centre de masse {(A['apex'] - mid)*100:.1f} cm au-dessus de la moyenne décollage/réception, pour g·t²/8 = {h*100:.1f} cm (vol {A['flight']:.2f} s)")
                ok(A["kneeLand"] >= 25, f"{k} : réception genoux fléchis (genou le moins plié à l'amorti : {A['kneeLand']:.0f}°)")
        # ---------- lot 3D-3 : figures avancées ----------
        for k in [k for k in KICKS if k.startswith("f_")]:
            r = await pg.evaluate(f"Kick3D._debug.checks('{k}')")
            R = r["rot"]; ok(abs(R["got"] - R["deg"]) < 10, f"{k} : rotation totale {R['got']:.0f}° pour {R['deg']}° ({R['what']})")
            if r.get("impactPt"):
                x, y, z = r["impactPt"]
                ok(abs(x) < 0.10 and z > r["impactCom"][2] + 0.3 and r["impactAir"], f"{k} : pied d'impact sur la ligne de la cible (écart {x*100:.1f} cm, hauteur {y:.2f} m, {z - r['impactCom'][2]:.2f} m devant le centre de masse, en l'air)")
            else:
                A = r["airInfo"]; ok(A["elevMax"] < 45, f"{k} : corps proche de l'horizontale en plein vol (axe du corps entre {A['elevMin']:.0f}° et {A['elevMax']:.0f}° de l'horizontale, limite 45°)")
            info = await pg.evaluate(f"Kick3D.kicks.find(x => x.id === '{k}')")
            ok(bool(info["club"]) and bool(info["src"]) and bool(info["est"]), f"{k} : « au club seulement », sources et estimations ({info['ko'] or 'pas de hangeul'})")
        # ---------- genou de la jambe qui frappe, par phase (fouet du Momdolyo, claquement du Tolyo) ----------
        for k in [k for k in KICKS if k in KNEE]:
            r = await pg.evaluate(f"""(() => {{ const E = Kick3D._debug.engine(); E.setKick('{k}', 'm', 'R'); const T = E.tl.T;
              const kn = (t, s = '-1') => {{ const J = E.pose(t).out.J, a = J['hip' + s].clone().sub(J['knee' + s]), b = J['ankle' + s].clone().sub(J['knee' + s]);
                return 180 - a.angleTo(b) * 180 / Math.PI; }};
              const imp = Kick3D._debug.info('{k}').impact;
              const fr = i => T[Math.floor(i)] + (i % 1) * ((T[Math.floor(i) + 1] ?? T[Math.floor(i)]) - T[Math.floor(i)]);
              return {{ keys: {json.dumps([e[0] for e in KNEE[k]])}.map(i => kn(fr(i))), keysL: {json.dumps([e[0] for e in KNEE[k]])}.map(i => kn(fr(i), '1')), before: kn(imp - 0.03), after: kn(imp + 0.03), after6: kn(imp + 0.06), imp: kn(imp) }}; }})()""")
            for i, e in enumerate(KNEE[k]):
                _, lo, hi, nm = e[:4]; left = len(e) > 4
                v = (r["keysL"] if left else r["keys"])[i]
                ok(lo <= v <= hi, f"{k} : genou {'de la jambe d’élan' if left else 'de la jambe qui frappe'}, {nm} = {v:.0f}° (attendu {lo}-{hi})")
            if k in WHIP:
                ok(r["before"] < r["imp"] < r["after"] and r["after"] - r["before"] > 10,
                   f"{k} : le genou se plie pendant l'impact (fouet) : {r['before']:.0f}° -> {r['imp']:.0f}° -> {r['after']:.0f}° sur ±0,03 s")
            if k in SNAP:
                ok(r["before"] > r["imp"] + 10 and r["after"] > r["imp"] + 10 and r["after6"] >= 60,
                   f"{k} : le genou claque (le plus tendu à l'impact, ré-armé aussitôt) : {r['before']:.0f}° -> {r['imp']:.0f}° -> {r['after']:.0f}° (±0,03 s), {r['after6']:.0f}° à +0,06 s")
        # ---------- lot Yop : orientation du tibia et du talon à l'armé, trajet en ligne droite ----------
        for k in [k for k in KICKS if k in CHAMBER]:
            part, arms, shin, sole, lines = CHAMBER[k]
            r = await pg.evaluate(CHAMBER_JS, [k, part, [a[0] for a in arms], [list(l[:2]) for l in lines]])
            for a, (_, nm) in zip(r["arm"], arms):
                if shin is not None: ok(abs(a["shin"]) <= shin, f"{k} : tibia à {-a['shin']:.0f}° sous l'horizontale, {nm} (≤ {shin}, est. ; « parallèle au sol » [HIC])")
                ok(a["sole"] <= sole, f"{k} : {'plante' if part == 'ball' else 'talon'} à {a['sole']:.0f}° de la cible, {nm} (≤ {sole}, est.)")
                ok(a["knee"] > 0.05 and a["ankle"] > a["sup"] + 0.1, f"{k} : genou {a['knee']*100:.0f} cm au-dessus de la hanche, cheville {(a['ankle'] - a['sup'])*100:.0f} cm au-dessus du genou d'appui, {nm} [KURZ-yop]")
            for d, l in zip(r["dev"], lines): ok(d <= l[2], f"{k} : {'plante' if part == 'ball' else 'talon'} à {d:.1f} cm de la ligne droite au plus, {l[3]} (≤ {l[2]}, est.)")
        # ---------- lot « Mouvements détaillés » : départ, vitesses, dissociation, tête, réception ----------
        for k in KICKS:
            r = await pg.evaluate(f"({MOVE_JS})('{k}')"); fig = k.startswith("f_"); spin = r["yawv"] > 700  # tour en l'air
            ok(r["bond"] <= BOND, f"{k} : pas de bond du pied (variation max {r['bond']:.1f} m/s d'une image à l'autre, à {r.get('bondT', 0):.2f} s ; limite {BOND:.0f}, est.)")
            for i, l in enumerate(r["lifts"]):
                ok(l["w"] >= 85, f"{k} : le poids passe sur l'appui avant que le pied décolle à {l['t']:.2f} s : {l['w']:.0f} % (≥ 85, est.)")
                ok(l["v"] <= OUT_MAX, f"{k} : pied qui décolle à {l['t']:.2f} s : {l['v']:.1f} m/s au plus pendant 0,08 s (≤ 8, est.)")
            (limite if fig or spin else ok)(r["out"] <= OUT_MAX, f"{k} : pied hors frappe {r['out']:.1f} m/s au plus à {r.get('outT', 0):.2f} s (≤ 8, est.)")
            ok(r["knee"] <= KNEE_MAX, f"{k} : genou hors frappe {r['knee']:.0f} °/s au plus (≤ {KNEE_MAX}, est.)")
            (limite if fig else ok)(r["hands"] <= OUT_MAX, f"{k} : mains {r['hands']:.1f} m/s au plus à {r.get('handsT', 0):.2f} s (≤ 8, est. ; [W23] 5,4-5,8 au Tolyo)")
            ok(r["neck"] <= 75, f"{k} : cou tourné de {r['neck']}° au plus (≤ 75 [COU])")
            if k in SPEED:
                lo, hi, src = SPEED[k]; (limite if fig else ok)(lo <= r["strike"] <= hi, f"{k} : surface de frappe {r['strike']:.1f} m/s (attendu {lo}-{hi}, {src})")
            if "head" in r and r["head"] is not None:
                h = HEAD.get(k, 35); ok(r["head"] <= h + 0.5, f"{k} : tête à {r['head']:.0f}° de la cible à l'impact (≤ {h}, est.)")
            if k in HOLD: i, h = HOLD[k]; ok(r["headAt"][i] <= h, f"{k} : tête à {r['headAt'][i]:.0f}° de la cible à la position tenue (≤ {h}, est.)")
            if k in TWIST:
                a, b = TWIST[k]; ok(r["dsMin"] <= a and r["dsMax"] >= b, f"{k} : épaules et bassin dissociés : {r['dsMin']:.0f} à la prise d'élan, +{r['dsMax']:.0f} à la poussée (≤ {a}, ≥ {b}, est.)")
            if k in ("tuit", "d_tuit_lent"): ok(-45 <= r["ds"] <= -25, f"{k} : épaules {-r['ds']:.0f}° en avance sur le bassin à l'impact (25-45 [LCK07] : ≈ 35)")
            if r.get("land"):
                L = r["land"]; n1 = f"pointe {L['ank']:.0f}°, genou {L['knee']:.0f}° au contact ; pointe {L['ank2']:.0f}°, genou {L['knee2']:.0f}° à l'amorti"
                lim = {**LAND, "knee2": (35, 75)} if k in ("d_squat_saute", "d_groupe") else {**LAND, "ank": (10, 43), "knee": (8, 22), "ank2": (-26, 5), "knee2": (18, 35)} if k == "d_pogo" else LAND   # sur deux pieds, on plie plus ; rebond de chevilles : raide exprès (est.)
                ok(all(lim[q][0] <= round(L[q]) <= lim[q][1] for q in lim), f"{k} : réception plante puis talon : {n1} ([RYU20] 40 / 16-21 puis −13 / 35-38, [PARK24])")
            if k.startswith("j_"):
                x, y, z = r["pt"]; ok(abs(x) < 0.12 and z > r["comImp"][2] + 0.5, f"{k} : surface de frappe sur la ligne de la cible à l'impact (écart {x*100:.1f} cm, hauteur {y:.2f} m)")
                q = await pg.evaluate(f"(() => {{ const i = Kick3D._debug.info('{k}'); return (i.impact - i.air[0]) / (i.air[1] - i.air[0]); }})()"); ok(0.45 <= q <= 0.75, f"{k} : frappe au sommet ou juste après ({q*100:.0f} % du vol [L08])")
            if k in NEW8:
                x, y, z = r["pt"]; ok(abs(x) < 0.12 and z > r["comImp"][2] + 0.5, f"{k} : surface de frappe sur la ligne de la cible à l'impact (écart {x*100:.1f} cm, hauteur {y:.2f} m)")
                lo, hi, src = {"ap": (0, 45, "[TPS-ap]"), "mireu": (0, 45, "est."), "an": (0, 60, "est."), "bakat": (0, 45, "est."), "nelyo": (0, 45, "est."), "bandal": (90, 150, "est."), "yop": (165, 195, "[NBT] 180"), "furyeu": (155, 195, "[NBT], est.")}[k]
                a = r["support"][0] % 360; ok(lo <= a <= hi, f"{k} : pied d'appui ouvert de {a:.0f}° vers l'extérieur à l'impact ({lo}-{hi}, {src})")
                info = await pg.evaluate(f"Kick3D.kicks.find(x => x.id === '{k}')"); ok(bool(info["src"]) and bool(info["est"]) and await pg.evaluate(f"Kick3D.idOf('{info['name']}')") == k, f"{k} : « {info['name']} », sources et estimations ({info['ko'] or 'hangeul non vérifié'})")
        # ---------- planches par phase : côté et face (et dessus pour les figures) ----------
        await pg.evaluate("Kick3D._debug.set({speed:0.5,keys:true,trace:true,ghosts:false})")
        for k in KICKS:
            ph = await pg.evaluate(f"Kick3D._debug.phases('{k}')")
            await pg.evaluate(f"Kick3D._debug.set({{id:'{k}',t:0,leg:'R'}})")
            paths, labels = [], []
            info = await pg.evaluate(f"Kick3D._debug.info('{k}')")
            times = []
            for i, x in enumerate(ph):
                t = x["t1"] - 1e-3 if i < len(ph) - 1 or k == "garde" else x["t0"] + 1e-3
                if k != "garde" and i == len(ph) - 1: t = (x["t0"] + x["t1"]) / 2
                times.append((t, f"{i+1}. {x['name']}"))
            if info.get("air"):  # images en l'air : décollage, sommet, avant la réception
                ta, tb = info["air"]
                times += [(ta + (tb - ta) * f, f"vol {int(f*100)} %") for f in (0.25, 0.5, 0.85)]
                times.sort()
            cols = len(times)
            for view, vname in [("cote", "côté"), ("face", "face")] + ([("dessus", "dessus")] if k.startswith("f_") or k in NEW8 else []):
                for t, lb in times:
                    await pg.evaluate(f"Kick3D._debug.set({{t:{t},view:'{view}'}})")
                    path = f"{OUT}/_k{len(paths)}.png"
                    await (await pg.query_selector(".k3d-stage")).screenshot(path=path)
                    paths.append(path); labels.append(f"{lb} ({vname}, {t:.2f} s)")
            sheet(paths, labels, f"{OUT}/k3d_{k}.png", cols)
        if ONLY:
            ok(not errors, f"console sans erreur {errors[:3]}"); await br.close(); return
        # ---------- gros plans hanche (jambe haute), sans marqueurs ----------
        await pg.evaluate("Kick3D._debug.set({keys:false,trace:false})")
        shots = [("tolyo", 0.47, [0.3, 0.2, 1], [-0.12, 0.95, 0.3], "Tolyo : armé, aine"),
                 ("tolyo", 0.47, [-1, 0.4, 0.2], [-0.12, 0.95, 0.3], "Tolyo : armé, fesse"),
                 ("tolyo", 0.595, [-0.6, 0.1, -1], [-0.1, 0.95, 0.35], "Tolyo : impact, derrière"),
                 ("tuit", 0.77, [1, 0.2, 0.6], [0.1, 0.85, 0.4], "Tuit : armé (hanche 104°)")]
        paths, labels = [], []
        for k, t, d, tg, lb in shots:
            await pg.evaluate(f"Kick3D._debug.set({{id:'{k}',t:{t}}})")
            await pg.evaluate(f"Kick3D._debug.look({json.dumps(d)},1.1,{json.dumps(tg)})")
            path = f"{OUT}/_h{len(paths)}.png"
            await (await pg.query_selector(".k3d-stage")).screenshot(path=path); paths.append(path); labels.append(lb)
        sheet(paths, labels, f"{OUT}/k3d_hanche.png", 4)
        # ---------- interface : téléphone, jambe gauche en miroir, fiche d'étape ----------
        await pg.evaluate("Kick3D._debug.set({id:'tolyo',t:0.58,keys:true,trace:true,ghosts:true,leg:'L',view:'cote',phases:true})")
        phone = await pg.query_selector(".phone")
        await phone.screenshot(path=f"{OUT}/_u0.png")
        sub = await pg.text_content(".k3d-ttl span")
        ok("gauche" in sub, f"jambe gauche (miroir) : « {sub} »")
        await pg.click(".k3d-x")
        ok(await pg.query_selector(".k3d") is None, "le visualiseur se ferme")
        await pg.evaluate("""() => { const T = window.__tkd; T.P.onboarded = true; T.save(); T.render(); }""")
        await pg.click('[data-tab="1"]')
        await pg.click('[data-step="1"]')
        await pg.wait_for_timeout(700)
        btns = await pg.eval_on_selector_all('.stsheet [data-act="kick3d"]', "b => b.map(x => x.dataset.kick)")
        ok(btns[:2] == ["Tuit tchagui", "Momdolyo tchagui"], f"fiche de l'étape 1 : boutons 3D {btns}")
        await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_u1.png")
        await pg.click('.stsheet [data-act="kick3d"]')
        await pg.wait_for_selector(".k3d")
        await pg.evaluate("Kick3D._debug.stop()")
        name = await pg.text_content(".k3d-ttl b")
        ok(name == "Tuit tchagui", f"le bouton ouvre la démo : {name}")
        leg = await pg.evaluate("Kick3D._debug.ui().st.leg")
        prof = await pg.evaluate("window.__tkd.P.tkd.leg")
        ok(leg == ("L" if prof == "L" else "R"), f"jambe par défaut = jambe forte du profil ({prof} -> {leg})")
        await pg.evaluate("Kick3D._debug.set({t:0.905})")
        await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_u2.png")
        sheet([f"{OUT}/_u0.png", f"{OUT}/_u1.png", f"{OUT}/_u2.png"],
              ["Tolyo, jambe gauche, mode phases", "Fiche de l'étape 1", "Tuit tchagui depuis la fiche"], f"{OUT}/k3d_ui.png", 3)
        # ---------- lot « Apparence 3D » : la ceinture du dobok est celle du profil (visualiseur, petite vue, aperçu de l'avatar) ----------
        await pg.click(".k3d-x"); await pg.click('[data-act="closeStep"]')
        # pixels du nœud de la ceinture, relus dans le canevas (part de rouge, vert, bleu)
        KNOT = """() => { const E = Kick3D._debug.engine(), cv = E.renderer.domElement, U = E.mesh.geometry.userData.marks, m = E.mesh, P = m.geometry.attributes.position.array, A = m.geometry.attributes.aPart.array;
          const Q = Kick3D._debug.skin(m); let bi = -1, bz = -9; for (let i = 0; i < A.length / 3; i++) if (A[i * 3] === 3 && A[i * 3 + 1] === 3 && P[i * 3 + 2] > bz) { bz = P[i * 3 + 2]; bi = i; }
          const v = E.center.clone().set(Q[bi * 3], Q[bi * 3 + 1], Q[bi * 3 + 2]), [x, y] = E.project(v, cv.width, cv.height);
          const c = document.createElement('canvas'); c.width = c.height = 5; const g = c.getContext('2d'); g.drawImage(cv, Math.round(x) - 2, Math.round(y) - 2, 5, 5, 0, 0, 5, 5);
          const d = g.getImageData(0, 0, 5, 5).data, s = [0, 0, 0]; for (let i = 0; i < 100; i++) if (i % 4 < 3) s[i % 4] += d[i] / 25; return s.map(Math.round); }"""
        hue = {"10k": lambda r, g, b: min(r, g, b) > 120 and max(r, g, b) - min(r, g, b) < 45, "8k": lambda r, g, b: r > b + 60 and g > b + 40,
               "4k": lambda r, g, b: b > r + 50, "1k": lambda r, g, b: r > g + 60 and r > b + 50, "dan": lambda r, g, b: max(r, g, b) < 75}
        for bk, good in hue.items():
            hx = await pg.evaluate("k => { const T = __tkd; T.P.tkd.belt = k; T.save(); T.render(); return T.beltOf(k).slice(3); }", bk)
            res = {}
            await pg.click('[data-tab="0"]'); await pg.click(".k3dcard"); await pg.wait_for_selector(".k3d")
            await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.set({id:'garde',t:0,view:'face',keys:false,trace:false}); Kick3D._debug.look([0.1,0.1,1],2.4)")
            res["visualiseur"] = await pg.evaluate(KNOT); cols = await pg.evaluate("Kick3D._debug.colors()"); bars = await pg.evaluate("[Kick3D.beltNow.hex, Kick3D.beltNow.bar, Kick3D.beltNow.bars]")
            await pg.click(".k3d-x")
            # petite vue (celle du lecteur) et aperçu « Mon avatar » : mêmes appels que l'appli, dans un emplacement de test
            for nm, o in [("petite vue", "{kick:'garde',view:'face'}"), ("aperçu avatar", "{kick:'garde',view:'trois',bare:true,zoom:0.34}")]:
                await pg.evaluate("""o => { let d = document.getElementById('bslot'); if (!d) { d = document.createElement('div'); d.id = 'bslot'; d.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:300px;z-index:99'; document.body.append(d); }
                  Kick3D.mini(d, o); Kick3D._debug.stop(); Kick3D._debug.mini().setT(0); const E = Kick3D._debug.engine(); E.updateMarkers([], false, false, false); E.render(320, 250); }""", await pg.evaluate("() => (" + o + ")"))
                res[nm] = await pg.evaluate(KNOT)
            await pg.evaluate("Kick3D.mini(null); document.getElementById('bslot').remove()")
            ok(all(good(*c) for c in res.values()) and bars[0] == hx[0] and (cols["uBarN"] or 0) == (hx[2] if len(hx) > 2 else 0),
               f"ceinture du profil {bk} ({hx[0]}, {cols['uBarN']} barrette(s)) sur le dobok : {res}")
        await pg.evaluate("__tkd.P.tkd.belt = '4k'; __tkd.save(); __tkd.render()")
        # mode appli : le visualiseur remplit l'écran, icône de lecture blanche
        full = await pg.evaluate("""async () => { document.body.classList.add('app'); await Kick3D.open({ kick: 'tuit', noLoop: true, paused: true });
          const r = document.querySelector('.k3d').getBoundingClientRect(), p = document.querySelector('.phone').getBoundingClientRect(), c = getComputedStyle(document.querySelector('.k3d-play')).color;
          Kick3D.close(); document.body.classList.remove('app'); return [Math.abs(r.left - p.left) + Math.abs(r.width - p.width) + Math.abs(r.height - p.height), c]; }""")
        ok(full[0] < 1 and full[1] == "rgb(255, 255, 255)", f"mode appli : visualiseur plein écran (écart {full[0]:.0f} px), icône de lecture {full[1]}")
        # visualiseur à 360 × 760, mode appli : options sur une ligne, étiquettes hors des boutons
        p2 = await br.new_page(viewport={"width": 360, "height": 760}); await p2.goto(SIM + "#app")
        lay = await p2.evaluate(LAYOUT_JS)
        ok(lay["rows"] == 1 and lay["fit"] and lay["minH"] >= 44, f"visualiseur 360 × 760 : options sur {lay['rows']} ligne, dans l'écran, hauteur ≥ 44 px ({lay['minH']:.0f})")
        ok(not lay["bad"] and lay["heads"] > 100, f"visualiseur 360 × 760 : aucune étiquette sur les boutons ({lay['n']} images, {lay['heads']} étiquettes « Tête ») {lay['bad'][:4]}")
        ok(lay["nx"][0] != lay["nx"][1], f"« Phase suivante » lisible ({lay['nx'][0]} sur {lay['nx'][1]})")
        await p2.close()
        await pg.click('[data-tab="1"]'); await pg.click('[data-step="1"]'); await pg.wait_for_timeout(400)
        await pg.click('.stsheet [data-act="kick3d"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        # ---------- lot 3D-3 : figures avancées dans l'appli ----------
        FIG = [k for k in KICKS if k.startswith("f_")]
        await pg.click(".k3d-x")
        await pg.click('[data-act="closeStep"]')
        await pg.evaluate("""() => { const T = window.__tkd; T.P.path.step = 4; T.P.tkd.floor = ['mat', 'carpet']; T.P.tkd.leg = 'R'; T.save(); T.render(); }""")
        miss = await pg.evaluate("[...new Set(__tkd.PATH.flatMap(s => s.kicks).concat(__tkd.GOALS.map(g => g.name)))].filter(n => !Kick3D.has(n))")
        ok(not miss, f"chaque coup du parcours et des buts a son bouton 3D {miss}")
        shots = []
        for st, want in [(4, ["360 tolyo tchagui", "360 crescent"]), (5, ["Tuyo tuit tchagui", "Tuyo momdolyo tchagui"]), (6, ["540", "540 momdolyo tchagui", "Cheat 720", "Butterfly twist"])]:
            await pg.click('[data-tab="1"]'); await pg.click(f'[data-step="{st}"]'); await pg.wait_for_timeout(500)
            b = await pg.eval_on_selector_all('.stsheet .k3dbtn', "b => b.map(x => [x.dataset.kick, !!x.querySelector('.k3club')])")
            club = [n for n, c in b if c]
            ok(club == want, f"fiche de l'étape {st} : boutons 3D « au club seulement » {club}")
            src = await pg.eval_on_selector_all('.stsheet .k3dsrc p', "p => p.length")
            ok(src == len(want), f"fiche de l'étape {st} : sources et estimations des démos ({src})")
            await pg.evaluate("document.querySelector('.stsheet .k3dsrc').open = true")
            await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_f{st}.png"); shots.append(f"{OUT}/_f{st}.png")
            await pg.click(f'.stsheet .k3dbtn[data-kick="{want[-1]}"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
            badge = await pg.evaluate("!document.querySelector('.k3d [data-k=club]').hidden && document.querySelector('.k3d [data-k=club]').textContent")
            ok(badge == "Au club seulement", f"étape {st} -> {want[-1]} : étiquette dans le visualiseur « {badge} »")
            await pg.evaluate("Kick3D._debug.set({t: Kick3D._debug.info(Kick3D._debug.ui().st.id).impact || 1.3, src: true, view: 'cote'})")
            await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_f{st}v.png"); shots.append(f"{OUT}/_f{st}v.png")
            await pg.click(".k3d-x"); await pg.click('[data-act="closeStep"]')
        await pg.click('[data-tab="0"]'); await pg.click(".k3dcard"); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        tabs = await pg.evaluate("Kick3D._debug.ui().st.list")
        ok(all(f in tabs for f in FIG), f"carte « Coups en 3D » : les {len(FIG)} figures dans les onglets, étiquette club ({await pg.eval_on_selector_all('.k3d-tabs button i', 'b => b.length')} onglets marqués)")
        await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_fc.png"); shots.append(f"{OUT}/_fc.png")
        await pg.click(".k3d-x")
        sheet(shots, ["Fiche étape 4", "360 tolyo (club), sources", "Fiche étape 6", "Butterfly twist (club), sources", "Coups en 3D (étape 4)"], f"{OUT}/k3d_figures_ui.png", 5)
        # aucune figure dans une séance maison (bloc Technique), à toutes les étapes, tous sols
        bad = await pg.evaluate("""(() => { const T = __tkd, out = []; for (const fl of [['mat'], ['mat', 'carpet'], ['tile']]) for (let k = 0; k <= 6; k++) {
            T.P.path.step = k; T.P.tkd.floor = fl; const w = T.Game.workoutFor(new Date(T.S.now), false);
            for (const x of w.tech || []) if (/^f_/.test(x.k3d || '')) out.push(k + ':' + x.k3d);
            for (const s of T.buildSteps(w)) if (s.x && /^f_/.test(s.x.k3d || '')) out.push('lecteur ' + k); }
          T.P.path.step = 4; T.render(); return out; })()""")
        ok(not bad, f"aucune figure avancée dans les séances maison (seul le 360 « marché » d_360_marche, étape 4) {bad}")
        marche = await pg.evaluate("__tkd.EDU.find(e => e.id === 'e4_marche').k3d")
        ok(marche == "d_360_marche", f"éducatif maison e4_marche : 3D {marche} (sans saut)")
        ok(not errors, f"console sans erreur {errors[:3]}")
        await br.close()

asyncio.run(main())
if limits: print(f"\n{len(limits)} limite(s) connue(s), non comptées comme réussies :\n  " + "\n  ".join(limits))
print(f"\n{'Tout est bon' if not fails else str(len(fails)) + ' échec(s)'} · planches : {OUT}/k3d_<id>.png (une par animation), k3d_hanche.png, k3d_ui.png")
sys.exit(1 if fails else 0)
