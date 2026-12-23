# Cinématique des coups de pied : positions clés pour les démos 3D

Fiche du chercheur, 21/12/2026. Pour le lot « 3D coups de pied » (démos correctes, le prof n'est pas filmé).
Aucune vidéo n'a été regardée : seulement des articles, des résumés de congrès, une thèse et des textes d'instructeurs. Le manuel Kukkiwon (Taekwondo Textbook) n'est pas lisible en ligne ; seules des pages qui s'en inspirent l'ont été.

## Résumé en 5 lignes
1. **Chiffres mesurés et sourcés** (études 3D) : Tolyo tchagui (le mieux documenté), Tuit tchagui, Momdolyo tchagui, Ap tchagui, Yop tchagui, et pour les sautés, la hauteur du centre de masse et le temps de vol du Tuyo tuit tchagui et du 540.
2. **Partiellement estimés** : 360 tolyo tchagui (tornado) et Tuyo tuit tchagui. Le minutage et la hauteur viennent d'études voisines (540, sauté arrière). Les angles en l'air sont estimés.
3. **Estimés** (pas d'étude trouvée) : Tuyo tolyo tchagui, 360 crescent, angles des bras et de la tête, pied d'appui dans la garde. Chaque fois, l'estimation est justifiée par la description des instructeurs.
4. Règles sûres pour tous les coups : la tête tourne avant le tronc, le pied d'appui pivote (talon vers la cible pour tolyo, yop, tuit et momdolyo), le genou monte haut **devant** avant l'extension, et le retour passe par le ré-armé. Les études montrent un enchaînement des segments du bassin vers le pied.
5. Deux points à trancher par le prof : le sens du **360 crescent** (an ou bakat) et la jambe de réception des sautés. Ils sont signalés plus bas.

---

## 0. Conventions pour le codeur

- **Côté** : chaque coup est décrit **jambe droite qui frappe, garde pied gauche devant** (sauf le tornado et le Tuyo tolyo, où la jambe gauche frappe, voir leurs sections). Pour l'autre côté, il suffit d'inverser le côté.
- **Cible** à +Z. **Yaw du corps** = rotation du bassin autour de la verticale, en degrés : 0 = bassin face à la cible ; + = vers la gauche (même sens que `twist +` dans `ex3d`). On compte sans repli à ±180 : −420 = −60 après un tour complet.
- **Orientation du pied d'appui** : 0 = orteils vers la cible ; ±180 = talon vers la cible.
- **Angles articulaires** dans les conventions de `ex3d_v1_reference.js` : hanche + = flexion, genou + = flexion (0 = tendu), cheville + = pointe vers le haut (donc négatif = pied en extension, « pointé »), `pitch` + = tronc vers l'avant, `spineSide` + = inclinaison à gauche, `neck` + = menton rentré. On ajoute : **abd** = abduction de hanche (+ = jambe vers l'extérieur) et **rot** = rotation de hanche (+ = interne, orteils vers l'intérieur).
- **Conversion** : beaucoup d'études donnent l'angle « inclus » (180 = tendu). Flexion = 180 − angle inclus. Elle est faite dans les tableaux.
- **Coude ≤ 130°** partout (limite du moteur, `CLAUDE.md`).
- **CdM** = hauteur du centre de masse (prendre le bassin comme repère), en mètres, **par rapport à la garde debout**.
- **Temps de vol et hauteur** : pour un saut qui retombe à la hauteur du décollage, la montée du CdM vaut h = g·t²/8. Exemples : t = 0,30 s donne 0,11 m ; 0,40 s donne 0,20 m ; 0,45 s donne 0,25 m ; 0,60 s donne 0,44 m. Les tableaux respectent cette relation.
- **« est. »** = estimation (aucune source chiffrée). La justification est donnée sous le tableau. Les autres chiffres portent l'étiquette de leur source (liste à la fin).
- **Plusieurs repères** : les études n'utilisent pas toutes le même système d'axes. Quand l'écart entre deux sources vient sans doute du repère, les deux sont données et la valeur retenue pour la démo est indiquée.

---

## 1. Garde de combat (Kyeurogui junbi)

**Description** : de profil, les pieds sur une même ligne, écartés d'environ 1,5 largeur d'épaules, les orteils tournés d'environ 45°, le poids à peu près à 50/50, souple et léger [JAXA]. Le corps est de côté pour offrir moins de surface, les genoux un peu fléchis, les mains hautes pour protéger la tête ; dans les arts qui donnent beaucoup de coups de pied, le poids est un peu plus sur la jambe arrière [WPST]. Les talons décollent et se reposent dans un petit rebond, chevilles, genoux et hanches prêts à pousser [NBT-pas].

| Élément | Valeur | Source |
|---|---|---|
| Écart des pieds | ~1,5 largeur d'épaules (≈ 0,55-0,70 m pour 1,75 m) | [JAXA] ; mètres : est. |
| Pied avant (gauche) | orientation −20 à −45 | [JAXA] 45° ; est. pour la fourchette |
| Pied arrière (droit) | orientation −45 à −90, talon un peu levé (2-4 cm) | [JAXA], [NBT-pas] ; hauteur : est. |
| Poids | 50/50 à 40/60 (avant/arrière) | [JAXA], [WPST] |
| Genoux | flexion 15-25 des deux côtés | est. (« un peu fléchis » [WPST]) |
| Yaw du bassin | −45 à −75 (de profil) | [WPST], [JAXA] ; valeur : est. |
| Tronc | `pitch` +5 à +10, droit | est. |
| Bras avant (gauche) | épaule `sh` 50-70, `shAbd` 15-25, coude 90-110, poing à hauteur d'épaule ou de menton | est. (« mains hautes » [WPST]) |
| Bras arrière (droit) | `sh` 30-50, coude 110-130, poing près du menton ou de la poitrine | est. |
| Tête | regard vers la cible : cou tourné de +45 à +70 par rapport au tronc, menton rentré (`neck` +10) | est. |
| Rebond | talons qui décollent et se reposent, CdM ±0,02 m, environ 2 Hz | [NBT-pas] ; chiffres : est. |

Une étude de 2011 (deux athlètes seulement) trouve que le tolyo tchagui part plus vite quand les pieds pointent vers la cible (0° : 0,505 s) ou à 45° (0,540 s) que lorsqu'ils sont perpendiculaires (90° : 0,600 s) [EF11]. Avec un pied à 90°, la hanche et le genou sont déjà plus fléchis au départ [EJ12]. Pour la démo, une garde à environ 45° convient.

**Erreurs à ne pas montrer** : pieds sur deux rails écartés (face à la cible), jambes tendues, mains basses (Hee Il Cho reproche de baisser les deux mains [HIC]), menton levé.

---

## 2. Tuit tchagui (dwit chagi, arrière), jambe droite

**Phases** (instructeurs) : depuis la garde, regarder la cible **avant** de tourner, croiser le pied avant sur la ligne et tourner jusqu'à ce que la nuque soit face à la cible ; le genou qui frappe passe devant la jambe d'appui ; pousser le talon et la hanche vers la cible en penchant le tronc ; ramener aussitôt le talon vers la fesse, poser le pied dos à la cible, puis faire un demi-tour inverse pour revenir en garde [KURZ-dwit]. Le pied d'appui pivote d'environ 180° pendant l'armé ; le talon monte vers la cible, pied fléchi, orteils vers le sol ; les hanches deviennent carrées quand le pied quitte le sol ; c'est un demi-tour suivi d'une frappe en ligne droite, pas une vraie toupie [NBT]. La jambe qui frappe frôle la jambe d'appui ; on frappe avec le dessous du talon [TPS-dwit].

**Mesures** :
- De la levée du pied à l'impact : 0,27 s. Pic de vitesse du pied 11,5 m/s ; la vitesse baisse après 58 % du temps du coup. Amplitude d'abduction de hanche 33°, de rotation 17,5° [KKI11].
- Phase de rotation 0,64 s (72 % du temps), puis flexion maximale de hanche 0,12 s (15 %), puis extension 0,10 s (13 %). Pic de vitesse du pied 8,9 m/s chez des athlètes élites [DL].
- Genou (angle inclus) : 58-61° au plus fléchi, 152-153° au plus tendu [LC08]. Cela fait une flexion de 119-122 à l'armé et d'environ 28 à l'extension.
- Événements en temps normalisé : levée du pied 21 %, flexion maximale du genou 68 %, impact 79 %. Flexion du genou 133 à l'armé ; de hanche 94 à l'armé et 69 à l'impact (cible au ventre, frappe avant l'extension complète). Amplitude de rotation du bas du tronc 62°, du haut du tronc 97° : les épaules tournent plus que le bassin. Inclinaison latérale du tronc d'environ 55° à l'impact [LCK07].
- Pic de vitesse du pied quand la jambe atteint environ 80 % de sa longueur maximale [WG16].
- Le genou de la jambe d'appui est plus fléchi du côté dominant [XU25].

| Phase | t | Jambe droite (frappe) | Jambe gauche (appui) | Bassin / tronc | Bras | Tête |
|---|---|---|---|---|---|---|
| Garde | 0,00 | voir §1 | voir §1 | yaw −60 | garde | regard cible |
| Regard + début du tour | 0,12 | pied au sol, se décolle du talon | pivot commencé : orientation −90 ; genou 20 | yaw −80 ; `pitch` +10 | serrés devant la poitrine (coudes 120) [est.] | tourne **la première** : cou −60 à −90 par rapport au tronc [KURZ-dwit] ; reste sur la cible |
| Dos à la cible (fin de rotation, levée du pied) | 0,45 | hanche 30, genou 60, quitte le sol | orientation −160 à −180 ; genou 25-30 [XU25 qualitatif, est.] | yaw −150 à −170 ; `pitch` +20 | serrés | regard par-dessus l'épaule droite ou sous le bras (voir « Demande à ton prof ») |
| Armé | 0,54 | hanche **90-95** [LCK07], genou **120-133** [LC08, LCK07], abd 0-10, rot +5 à +10 [LCK07], cheville +10 (talon en avant) | orientation ±180 (talon vers la cible) [NBT] ; genou 25-35 [est.] | yaw ±180 (dos à la cible) ; `pitch` +30 ; le genou est devant la jambe d'appui [KURZ-dwit] | coudes serrés, poings près du menton [est.] | regard sur la cible |
| Impact (extension) | 0,62 | genou **~28** (fourchette 0-30) [LC08] ; hanche −10 à −20 (en extension) [est.] ; abd 10-20 [KKI11 amplitude 33, est.] ; rot +10 (orteils vers le sol) [NBT] ; cheville +10 à +20 (talon en avant) [KURZ-dwit] | genou 25-35 [est.] ; orientation ±180 | yaw ±180 ; `pitch` +35 à +50 [est., d'après l'inclinaison de 55° de LCK07] ; épaules un peu en avance sur le bassin [LCK07] | bras gauche devant le visage ; bras droit le long du flanc droit [est.] | regard sur la cible |
| Ré-armé | 0,72 | hanche 80, genou 120 (talon vers la fesse) [KURZ-dwit] | genou 25 | yaw ±180 ; `pitch` +25 | serrés | cible |
| Pied posé (dos à la cible) | 0,85 | pied posé devant, genou 20 | genou 20 | yaw −170 ; `pitch` +10 | garde | cible par-dessus l'épaule |
| Retour en garde | 1,00 | voir §1 | voir §1 | yaw −60 (demi-tour inverse) [KURZ-dwit] | garde | cible |

**Minutage** : environ 1,4 s à vitesse normale (rotation ≈ 0,64 s [DL], puis levée → impact 0,22-0,27 s [DL, KKI11]). Le retour n'est pas mesuré [est. 0,5 s].
**Pourquoi ces estimations** : l'extension de hanche à l'impact se déduit d'une jambe à l'horizontale derrière un tronc penché vers l'avant. Les auteurs donnent encore 69° de flexion parce que leur impact (cible au ventre) arrive avant l'extension complète [LCK07]. Pour la démo, on montre l'extension complète, comme le décrivent les instructeurs [NBT, KURZ-dwit].
**Variante de retour** : en combat, on peut aussi poser le pied vers l'avant et finir garde inversée. La démo garde la version de Kurz (retour par le même demi-tour), plus simple à apprendre.

**Erreurs à ne pas montrer** : frapper avec la plante au lieu du talon [KURZ-dwit] ; tourner tout le corps sans que la tête mène, ou « partir en toupie » et perdre l'équilibre [TPS-dwit] ; genou qui ouvre sur le côté (on obtient alors un dwidora yop tchagui, coup différent avec lequel on le confond souvent [NBT]) ; pied d'appui qui ne pivote pas ; jambe qui part en arc au lieu de passer près de la jambe d'appui [TPS-dwit].

**Demande à ton prof** : Kurz conseille de regarder droit devant ou sous le bras, car regarder par-dessus l'épaule ralentirait le coup et ferait rater [KURZ-dwit] ; d'autres font regarder par-dessus l'épaule [TPS-dwit]. La démo regarde par-dessus l'épaule droite, la variante la plus courante en club, mais il faut le signaler.

---

## 3. Momdolyo tchagui (retourné circulaire, spinning hook), jambe droite

**Phases** (instructeurs) : jambe qui frappe du côté opposé à la cible ; repérer la cible avant de tourner et la garder des yeux ; pivoter sur le pied avant, la tête d'abord, puis les épaules, les hanches et la jambe ; lier la rotation au fouetté et au crochet ; après l'impact, ramener la jambe en tirant la hanche et en tournant le haut du corps ; l'impact doit avoir lieu à **180° de rotation** [KURZ-hook]. Le crochet part comme un yop tchagui, le pied s'étend environ 40° à côté de la cible puis décrit un arc ; on frappe avec le dessous du talon, jambe tendue, et le genou se replie près de la cible [NBT]. La jambe arrière reste tendue sur le côté et fouette à travers la cible en visant un peu au-delà ; il faut engager la hanche [TPS-hook].

**Mesures** :
- Thèse de 1989 (3 compétiteurs, cible à hauteur de tête) : appui du pied pivot 0,24-0,31 s, poussée 0,07-0,09 s, trajet du pied jusqu'à la cible 0,30-0,35 s, total 0,63-0,71 s. En proportion : pose du pied 36-44 %, poussée 8-14 %, frappe 48-53 % [W89].
- Genou à l'impact (angle inclus) : 145-177°, donc une flexion de 3 à 35 [W89].
- Vitesse de l'avant-pied à l'impact : 12,4-15,5 m/s [W89].
- Tête : chez deux sujets, elle tourne en retard au départ ; le troisième la tourne avant les épaules et regarde par-dessus l'épaule droite. Un sujet a la tête perpendiculaire aux épaules à la fin de la poussée [W89].
- Dwi huryeo chagi, cible haute : 0,36 s de la levée du pied à l'impact ; amplitude d'abduction de hanche 59° ; amplitude flexion-extension du genou 81° [KKI11].

| Phase | t | Jambe droite (frappe) | Jambe gauche (appui) | Bassin / tronc | Bras | Tête |
|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible |
| Pivot (pose ou pivot du pied avant) | 0,19 | au sol, se charge | orientation −120 ; genou 25 | yaw −90 | serrés [est.] | **tourne en premier** : cou −70 à −90 par rapport au tronc [KURZ-hook, W89] |
| Fin de la poussée (pied droit décolle) | 0,25 | hanche 20, genou 40 | orientation −150 ; genou 25-30 | yaw −120 ; `pitch` +15 | serrés | déjà sur la cible, par-dessus l'épaule droite [W89] |
| Montée (jambe vers le côté) | 0,38 | hanche 40-60, abd 40-55 [KKI11 amplitude 59, est.], genou 30-60 | orientation −170 ; genou 25-30 | yaw −150 ; inclinaison du tronc loin de la cible : `spineSide` +25 [est.] | serrés | cible |
| Impact | 0,49 | genou **3-35** [W89] ; hanche 40-70 [est., cible tête], abd 45-60 [est.] ; cheville 0 (talon devant) | orientation ±180 [NBT, KURZ-hook] ; genou 20-30 [est.] | yaw ≈ −180 à −200 : **impact à 180° de rotation** [KURZ-hook] ; `spineSide` +30 à +50 (inclinaison franche) [KURZ-hook « inclinaison profonde » ; valeur est.] | bras droit qui part vers l'arrière, bras gauche devant le visage [est.] | regard sur la cible |
| Crochet (traverse la cible) | 0,58 | genou se plie à 90-110 (talon vers la fesse) [NBT : genou qui se replie près de la cible] ; abd 40 | orientation −200 | yaw −220 | — | cible |
| Pied posé (tour complet) | 0,80 | pied posé derrière, genou 20 | orientation −270 à −330 | yaw −330 à −400 | garde | cible |
| Retour en garde | 1,00 | §1 | §1 | yaw −420 (= −60 après un tour) | garde | cible |

**Minutage** : environ 1,4 s (impact vers 0,68 s [W89], retour estimé à 0,7 s).
**Estimations** : abduction et inclinaison viennent de l'amplitude d'abduction de 59° [KKI11] et de « l'inclinaison profonde du tronc » demandée par Kurz [KURZ-hook]. Le retour par un tour complet est l'une des sorties possibles ; l'autre (ramener la jambe en arrière) est aussi admise [KURZ-hook].

**Erreurs à ne pas montrer** : impact avant 180° (manque de souplesse, raideur, tronc pas assez penché) ou après 180° (jambe levée trop tard) [KURZ-hook] ; partir en toupie et perdre l'équilibre [TPS-hook] ; tronc droit ; jambe tendue dès le sol, en balancier sans armé ; regard qui arrive après les hanches.

---

## 4. Tolyo tchagui (dollyo, circulaire), jambe droite

**Phases** (instructeurs) : pivoter sur le pied d'appui en lançant la jambe pliée et sa hanche **droit vers la cible**, pas sur le côté ; à la fin, les orteils du pied d'appui sont à 135° ou plus de la ligne de la jambe ; armer plus haut que la cible, genou à hauteur de la cible ou au-dessus ; le bras du côté qui frappe descend derrière le dos, l'autre protège le visage, le tronc s'abaisse ; regarder la cible par-dessus l'épaule du côté qui frappe ; revenir à l'armé genou haut, puis poser [KURZ-dol]. Pivot du pied d'appui de 135 à 180° juste après l'armé [NBT]. En taekwondo traditionnel, le talon d'appui finit face à la cible, environ 180° [TKT]. L'armé et le pivot se font ensemble ; à l'armé, le bas de la jambe est parallèle au sol ; il ne faut pas découper le coup en pivot, armé puis extension [HIC].

**Mesures** :
- Taekwondo, 8 pratiquants experts [GS17]. Phases en part du coup complet : préparation 6 %, armé 14 %, extension 11 %, retour 69 %. Préparation 0,080 s ; durée totale 1,54 s, retour lent jusqu'au talon posé compris. Flexion maximale du genou 96° ± 2. À l'impact : genou 16° ± 10, hanche en flexion 35° ± 30, abduction 51° ± 4, rotation interne 15° ± 17. Amplitude du bassin : rotation axiale vers l'avant 122°, bascule postérieure 75°, bascule latérale 12°. Vitesse maximale du pied 14,7 m/s ; vitesse de rotation du bassin 448°/s.
- Sans pas préalable : réaction 0,23 s, poussée jusqu'à la levée du pied 0,21 s, flexion 0,12 s, extension 0,09 s [JP18]. Avec un pas de recul : genou droit à 84° d'angle inclus au plus fléchi (flexion 96) et 152° à l'impact (flexion 28) ; hanche à 146° à l'impact (flexion d'environ 34) ; angle du tronc 155-167° (tronc penché de 13 à 25° environ) [JP20].
- Vers le torse : préparation 0,35 s, montée de la jambe 0,125 s, frappe 0,081 s [KF].
- À l'impact, environ 44° de déplacement angulaire de hanche dans le plan sagittal, quelle que soit la garde [EJ12].
- Pic de vitesse du pied vers 80 % de l'extension de la jambe, durée moyenne 0,57 s [WS15].
- Les mains bougent nettement : 5,4 m/s pour la main du côté qui frappe, 5,75 m/s pour l'autre [W23].

| Phase | t | Jambe droite (frappe) | Jambe gauche (appui) | Bassin / tronc | Bras | Tête |
|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible |
| Transfert sur l'appui (levée du pied) | 0,19 | quitte le sol : hanche 0-10, genou 50 [EJ12 : genou ≈ 47-50 à la levée] | genou 20 ; pivot commencé, orientation −20 | yaw −45 | garde | cible |
| Armé (genou au plus fléchi) | 0,30 | genou **96-99** [GS17, JP20] ; hanche 70-90 [est.] ; abd 30-45 [est.] ; genou pointé vers la cible, bas de la jambe parallèle au sol [HIC] | orientation +60 à +90 (pivot en cours, **en même temps** que l'armé [HIC]) ; genou 20-25 [est.] | yaw 0 à +20 ; `spineSide` −10 (début d'inclinaison vers l'arrière, loin de la cible) [est.] | le bras droit commence à descendre [KURZ-dol] | cible par-dessus l'épaule droite [KURZ-dol] |
| Impact | 0,38 | genou **15-30** [GS17 16 ± 10 ; JP20 28] ; hanche **35-45** [GS17, EJ12] ; abd **50 ± 4** [GS17] ; rot +15 [GS17] ; cheville −50 à −70 (cou-de-pied tendu) [est.] | orientation **+135 à +180** (talon vers la cible) [KURZ-dol, NBT, TKT] ; genou 15-25 [est.] ; pied à plat [TKT] | yaw **+50 à +70** (amplitude de rotation du bassin 122 depuis −60 [GS17]) ; inclinaison loin de la cible 15-25 à hauteur du corps [JP20], 30-45 à hauteur de tête [est.] | bras droit le long du flanc, vers l'arrière (`sh` −20, coude 20) ; bras gauche devant le visage (`sh` 70, coude 110) [KURZ-dol] | cible ; menton rentré |
| Ré-armé | 0,50 | genou 90-100, hanche 70, abd 40 : retour à l'armé genou haut [KURZ-dol, TKT] | orientation +150 | yaw +30 | revient | cible |
| Pied posé | 0,75 | pied posé devant (garde inversée) ou derrière (même garde), genou 20 | revient vers −20 [est.] | yaw −20 à −60 | garde | cible |
| Garde | 1,00 | §1 | §1 | yaw −60 | garde | cible |

**Minutage** : environ 1,1 s pour la démo. Le temps de la levée du pied à l'impact (≈ 0,21 s [JP18]) est respecté : 0,19 → 0,38 sur 1,1 s. La part du retour (69 % du coup [GS17]) est raccourcie, car elle comprend dans l'étude une pose lente.
**Estimations** : la flexion de hanche à l'armé vient d'un genou « à hauteur de cible ou au-dessus » [KURZ-dol] ; l'abduction à l'armé est plus faible qu'à l'impact (50 [GS17]) car le genou monte d'abord **devant** [KURZ-dol, HIC] ; l'inclinaison à hauteur de tête découle de la description d'un tronc « abaissé » [KURZ-dol].

**Erreurs à ne pas montrer** : armé sur le côté (cuisse levée latéralement), qui ralentit et fatigue le dos [KURZ-dol] ; armé bas ; genou qui descend sous le pied ; coup qui ne pénètre pas (levé mollement et retiré) [KURZ-dol] ; pied d'appui qui ne pivote pas ou se met sur la pointe [TKT] ; coup découpé en trois temps [HIC] ; genou armé devant en ligne, qui se bloque [TKT].

---

## 5. Ap tchagui (de face), jambe arrière droite

**Phases** (instructeurs) : genou d'appui un peu fléchi, pied à plat ; monter le genou qui frappe au-dessus de la ceinture, orteils tirés vers le haut, menton rentré, tronc un peu en avant ; frapper avec la plante (bol du pied), revenir à l'armé, puis poser. Le débutant fait deux temps (armer puis frapper) ; le confirmé fait un seul geste [KURZ-ap]. L'armé est à hauteur de poitrine ; le pied d'appui pivote légèrement [NBT].

**Mesures** (4 athlètes, plus de 10 ans de pratique [L05]) :
- Durée totale 0,61 s : levée du pied à 0,44 s, genou au plus fléchi à 0,54 s, impact à 0,61 s. Proportions : préparation 72 %, flexion 11 %, extension 11 %.
- Genou (angle inclus) 170 → 142 → 71 → 131, soit une flexion de 10 (garde), 38 (levée), **109 (armé)**, 49 (impact sur une cible moyenne).
- Hanche (angle tronc-cuisse) 151 → 141 → 131 → 119, soit une flexion de 29, 39, 49, **61 à l'impact**.
- Cheville en extension rapide quand le pied quitte le sol.
- Le CdM monte de 14 cm et avance de 46 cm. Le haut du corps ne se tord pas.

| Phase | t | Jambe droite | Jambe gauche (appui) | Bassin / tronc | Bras | Tête |
|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible |
| Levée du pied | 0,44 | genou 38, hanche 39 [L05] | genou 15-20 ; orientation −5 à 0 (corrigé, voir la note) | yaw −20 (bassin qui se met face) | garde | cible |
| Armé | 0,54 | genou **109**, hanche 49-90 (49 pour le ventre [L05], 90 pour la tête [est.]) ; cheville −50 | genou 15-18 ; orientation **+20** : le pied s'ouvre un peu vers l'**extérieur** [TPS-ap], pivot léger [NBT] | yaw 0 à +10 ; `pitch` +5 [KURZ-ap] ; CdM +0,07 | garde serrée | cible ; menton rentré [KURZ-ap] |
| Impact | 0,61 | genou 5-15 en extension complète [est.] (49 sur la cible moyenne de [L05]) ; hanche **61** pour le ventre [L05], 80-100 pour la tête [est.] ; cheville −50 à −70, orteils relevés [KURZ-ap] | genou 10-15 ; orientation **+25** (+35 pour la tête, est.) ; pied à plat [KURZ-ap] | yaw 0 à +20, pas de torsion [L05] ; `pitch` 0 à +5 (ne pas se pencher en arrière) [KURZ-ap] ; CdM **+0,14** [L05] | garde ; légère opposition du bras gauche [est.] | cible |
| Ré-armé | 0,70 | genou 100, hanche 70 | genou 15 | yaw 0 | garde | cible |
| Pied posé | 0,85 | posé devant ou ramené derrière | genou 15 | yaw −30 | garde | cible |
| Garde | 1,00 | §1 | §1 | yaw −60 | garde | cible |

**Correction du 23/12/2026 (anatomie.md §2.1)** : le tableau donnait un pied d'appui orienté de −45 à −70, c'est-à-dire tourné vers l'**intérieur**. C'était une erreur de signe. Les instructeurs demandent de l'ouvrir « un peu vers l'extérieur » [TPS-ap] : +20 à +25 pour le ventre, +35 pour la tête (valeurs estimées). Mesuré sur le squelette : avec −55, la hanche d'appui se tord de 66° vers l'intérieur ; avec +25, de 8° seulement. Source : [TPS-ap] https://taekwondopreschool.com/frontkick.html

**Minutage** : 1,0 s (0,61 s jusqu'à l'impact [L05], retour estimé).
**Erreurs à ne pas montrer** : armé bas (orteils qui butent) ; tronc penché en arrière ; deux temps visibles chez un confirmé [KURZ-ap] ; frappe avec les orteils.

---

## 6. Yop tchagui (latéral), jambe arrière droite

**Phases** (instructeurs) : côté qui frappe vers la cible, la regarder par-dessus l'épaule ; poids sur la jambe d'appui fléchie, pied à plat ; genou monté au-dessus de la ceinture, pied au-dessus et un peu devant le genou d'appui, tranchant du pied formé ; le tronc s'éloigne de la cible pendant que le corps avance ; extension en ligne droite, retour par le même chemin [KURZ-yop]. Pied d'appui pivoté de 180° ; à l'extension, oreille, épaule, hanche, genou et cheville sont alignés [NBT]. Genou près de la poitrine, bas de la jambe parallèle au sol, tronc penché en arrière [HIC].

**Mesures** :
- Levée de la jambe → extension complète 0,39 s ; total 0,71 s ; pic de vitesse du pied à environ 82 % de l'extension. Garde de départ en L, poids 70 % arrière [W11].
- Angles maximaux, novices vs confirmés : hanche 118,5 vs **135,2** ; genou 102 vs **121** (armé). Durée totale 451 vs 369 ms [H26].
- Yop tchagui double du poomsae Koryo, chez les confirmés [SO16] : genou au plus fléchi 101° d'angle inclus (flexion 79) ; genou à l'impact au visage 169° (flexion **11**) ; hanche 103,5° (angle inclus) ; genou d'appui 169° (flexion **11**).

| Phase | t | Jambe droite | Jambe gauche (appui) | Bassin / tronc | Bras | Tête |
|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible |
| Levée de la jambe | 0,27 | hanche 30, genou 60 | genou 20 ; orientation −60 | yaw −30 | garde | cible |
| Armé | 0,45 | genou **100-120** [H26, SO16] ; hanche 90-110, genou près de la poitrine [HIC] ; abd 30 ; rot −20 à −40 (le tranchant se prépare, la plante ne se tourne pas encore vers la cible) [KURZ-yop ; valeurs est.] ; cheville +10 | orientation +90 à +135 ; genou 20 | yaw +30 à +60 ; `spineSide` −15 | garde | par-dessus l'épaule droite [KURZ-yop] |
| Impact | 0,59 | genou **~11** [SO16] ; abd 60-90 suivant la hauteur [est.] ; hanche 20-40 [est.] ; tranchant et talon en avant, orteils légèrement vers le bas | orientation **±180** (talon vers la cible) [NBT] ; genou **~11** [SO16] | yaw +90 (côté droit face à la cible) ; ligne oreille-épaule-hanche-genou-cheville [NBT] : `spineSide` −30 à −60 selon la hauteur [est.] | bras gauche devant le visage, bras droit le long de la jambe ou sur la poitrine [est.] | cible |
| Ré-armé | 0,70 | retour par le même chemin à l'armé [KURZ-yop] | genou 20 | yaw +60 | garde | cible |
| Pied posé | 0,85 | posé | genou 15 | yaw 0 à −60 | garde | cible |
| Garde | 1,00 | §1 | §1 | yaw −60 | garde | cible |

**Minutage** : 1,2 s (0,71 s jusqu'à l'extension [W11] ; les confirmés vont plus vite, 0,37 s [H26]).
**Estimations** : l'inclinaison du tronc se déduit de l'alignement oreille-cheville [NBT] : plus le pied est haut, plus le tronc penche.
**Complément du 23/12/2026 : orientation du tibia et du talon à l'armé** (retour de Jonas : « le pied pend »). Textes lus (résumés de page), aucune vidéo.
- *Instructeurs* : genou près de la poitrine, pied haut, **bas de la jambe parallèle au sol** [HIC] ; pour le « side thrust kick », tibia parallèle au sol et bord du talon vers la cible, alors que le « side snap kick » s'arme tibia presque vertical [TKDT] ; talon pointé vers la cible avant l'extension, ligne droite, retour à l'armé serré [TAEM] ; genou le plus haut possible, talon près de la fesse, tranchant ou talon vers la cible, retour par le même trajet [XIWEN] ; jambe armée en travers du corps, trajet linéaire [TPS-side].
- *Études* : **aucune ne mesure l'orientation du tibia ou du talon, ni l'écart à la ligne droite** ([H26], [SO16], [W11], [KIM10]). Elles ne confirment donc pas la consigne et ne la contredisent pas.
- *Nuance de Kurz* : le pied est au-dessus du genou d'appui, un peu devant, et la plante ne doit pas se tourner vers la cible **bien avant** que le genou dépasse la ceinture [KURZ-yop]. D'où l'ordre de la démo : genou d'abord, talon ensuite. La rotation « −20 à −40 » du tableau (externe) laissait pendre le pied : la 3D utilise **+33 (interne, est.)**.
- *Chiffres à prendre avec prudence* : [H26] ne définit pas ses angles (« flexion plus grande » chez les confirmés : 118-121 lu comme une flexion) ; [SO16] trouve moins de flexion à l'armé (79 à 86), mais sur un double coup de poomsae.
- **Erreur relevée dans cette fiche** : relu deux fois, le tableau 4 de [SO16] donne 169° au genou qui **frappe** et **148,7° ± 4,6 au genou d'appui** à l'impact, soit une flexion d'environ **31**, pas 11. La 3D garde 12 pour l'instant : à trancher.

**Erreurs à ne pas montrer** : armé bas ; genou qui descend sous le pied ; pied qui quitte la ligne droite ; plante tournée trop tôt vers la cible [KURZ-yop] ; armé au genou d'appui ou à hauteur de genou [HIC] ; pied d'appui qui ne pivote pas ; tronc droit.

---

## 7. 360 tolyo tchagui (tornado), frappe de la jambe gauche

**Qui fait quoi** (garde pied gauche devant) : on tourne vers la jambe arrière, dans le sens des aiguilles d'une montre vu d'en haut (yaw qui diminue). Le genou droit (arrière) monte comme genou d'élan, on saute sur le pied gauche, la jambe gauche fait le tolyo tchagui en l'air, et on se **reçoit sur la jambe d'élan (droite)**. Sources : genou arrière monté haut et serré, changement de jambe en l'air, puis tolyo tchagui en passant la hanche [NS] ; ramasser le genou arrière, tourner vers cette jambe, sauter sur la jambe avant d'origine, frapper, se recevoir sur le pied arrière d'origine [GM]. Le 540 se distingue justement par une réception sur la jambe qui frappe [WP540]. La règle « réception sur la jambe d'élan » de `PROJET.md` (lot 7) est cohérente avec ces sources.

**Phases** (instructeurs) : pied avant posé, hanches qui se détournent, pied planté en T, épaules qui suivent jusqu'à 180° ; genou arrière monté, puis on continue à tourner sur la plante du pied avant ; regard par-dessus l'épaule arrière ; bras abaissés puis ramenés en diagonale devant le corps pendant la rotation [WH, auteur non identifié]. Il faut repérer la cible le plus longtemps possible pendant la rotation [NS].

**Mesures** (études voisines, aucune étude du tornado lui-même) :
- 540 (Dwihuryeochagi), 11 démonstrateurs élites : rotation au sol 0,40 ± 0,04 s ; temps de vol **0,60 ± 0,02 s** ; vitesse de rotation maximale du tronc 810°/s, à 45 % de la phase aérienne ; CdM maximal à **0,88 × la taille** ; force verticale maximale 3,3 fois le poids du corps [KA13]. C'est la **limite haute** (démonstrateurs, 540).
- Dolgae chagi : les démonstrateurs restent plus longtemps en l'air et montent plus haut que les combattants, qui misent sur une rotation rapide au sol ; ils fléchissent davantage la hanche [HEO21]. Une forte flexion de hanche aide à monter et à finir la rotation [LEE20].
- Ordre de grandeur de la montée du CdM dans un coup sauté-tourné : +0,25 m (sauté arrière [L08]), +0,30 m (coups en salto arrière [KIM-BS]).

| Phase | t | Jambe gauche (appui, puis frappe) | Jambe droite (élan, puis réception) | Bassin / tronc | Bras | Tête | CdM |
|---|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible | 0 |
| Pas / pivot | 0,12 | plante, orientation −90 ; genou 30 | pied qui se décolle | yaw −100 | bras abaissés [WH] | **avant le tronc** | −0,03 |
| Dos à la cible, genou d'élan | 0,30 | orientation −180 ; genou **35-45** (flexion d'impulsion) [est.] | **hanche 90-110, genou 90-110** : genou haut et serré [NS] | yaw −180 ; tronc vertical [checklist de l'appli] | ramenés en diagonale devant le corps [WH] | par-dessus l'épaule droite [WH] | −0,08 [est.] |
| Décollage | 0,40 | pousse : hanche 0, genou 5-10, cheville −30 | hanche 100, genou 90 | yaw −220 | serrés, coudes 110-130 | revient vers la cible | 0 → monte |
| Sommet / changement de jambe | 0,52 | armé : hanche 80, genou 100, abd 30 [est.] | descend : hanche 40, genou 60 | yaw −320 ; vitesse de rotation maximale vers le milieu du vol [KA13] | serrés | cible | **+0,20 à +0,30** [est., d'après L08, KIM-BS ; 540 plus haut, KA13] ; version « basse » +0,10 à +0,15 |
| Impact | 0,60 | tolyo tchagui : genou 15-30, hanche 35-45, abd 50 [repris du §4, GS17] | hanche 20, genou 40, prête à recevoir | yaw ≈ −410 à −430 (environ 360° depuis la garde) [est.] | bras gauche vers l'arrière, bras droit devant le visage (miroir du §4) | cible | presque au sommet : dans le sauté arrière, l'impact a lieu juste sous le sommet [L08] |
| Réception sur la jambe d'élan | 0,66 | ré-armé : genou 90 | **pied droit posé** : genou 30-45, amortit [est.] | yaw −430 | garde | cible | 0 à −0,08 |
| Pied gauche posé | 0,78 | posé devant, genou 20 | genou 25 | yaw −420 | garde | cible | −0,03 |
| Garde | 1,00 | §1 | §1 | yaw −420 (= −60) | garde | cible | 0 |

**Minutage** : environ 1,6 s. Le vol (0,40 → 0,66) dure ≈ 0,42 s, ce qui correspond à +0,22 m par h = g·t²/8. Pour une version « bas » : vol de 0,30 s, +0,11 m. Le 540 élite dure 0,4 s au sol et 0,6 s en l'air [KA13].
**Estimations** : les angles de la jambe d'élan viennent de « genou haut et serré vers la poitrine » [NS]. Les angles de frappe reprennent ceux du tolyo tchagui au sol [GS17]. La hauteur se déduit des études voisines par la formule du §0.

**Erreurs à ne pas montrer** : pivot bâclé (rotation bancale) ; jambe balancée au lieu d'armée [NS] ; regard qui quitte la cible trop tôt [NS] ; hanche qui ne tourne pas, si bien que le coup devient un croissant (checklist de l'appli) ; réception sur la jambe qui frappe (c'est un 540) ; réception jambe tendue ; bras qui partent loin du corps pendant la rotation.

---

## 8. Tuyo tolyo tchagui (sauté circulaire), frappe de la jambe gauche [estimé]

Aucune étude ni décomposition chiffrée trouvée. La version retenue est le tornado **sans rotation au sol** : genou d'élan droit, saut sur le pied gauche, changement de jambe, tolyo tchagui gauche, réception sur la jambe d'élan. Le parcours de l'appli fait déjà monter le genou d'élan avant de sauter (Berlow, cité dans `app.html`). L'autre version courante (saut sur l'appui et frappe de la même jambe arrière) est à demander au prof.

| Phase | t | Jambe gauche (appui, puis frappe) | Jambe droite (élan) | Bassin / tronc | Bras | Tête | CdM |
|---|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible | 0 |
| Flexion d'impulsion | 0,20 | genou 40 | genou 30 | yaw −60 | bras qui descendent | cible | −0,08 |
| Genou d'élan + décollage | 0,35 | pousse : genou 5-10, cheville −30 | hanche 100, genou 100 | yaw −80 | bras qui montent (élan) | cible | 0 |
| Changement de jambe | 0,45 | armé : hanche 80, genou 100, abd 30 | descend : hanche 40 | yaw −120 | serrés | cible | +0,15 à +0,20 |
| Impact | 0,52 | genou 15-30, hanche 35-45, abd 50 (§4) | hanche 20, genou 40 | yaw −170 à −190 (bassin du tolyo gauche, miroir du §4) | miroir du §4 | cible | +0,15 à +0,20 |
| Réception sur la jambe d'élan | 0,62 | ré-armé | genou 30-45 | yaw −160 | garde | cible | −0,05 |
| Garde | 1,00 | §1 (garde inversée possible) | §1 | yaw −60 ou +60 | garde | cible | 0 |

**Minutage** : environ 1,2 s, avec un vol de 0,3-0,35 s (+0,11 à +0,15 m) [est. par h = g·t²/8].
**Erreurs à ne pas montrer** : saut sans genou d'élan ; frappe après le sommet (on frappe en descendant) ; réception jambe tendue ; tronc qui part en arrière.

---

## 9. Tuyo tuit tchagui (sauté arrière, twio dwit), jambe droite

**Mesures** :
- Sauté arrière, 7 athlètes [L08] : phase de rotation **0,29 ± 0,03 s** ; CdM de 77,7 cm au départ de la rotation à **102,6 cm au sommet**, soit **+24,8 cm** ; à l'impact, 101,4 cm, donc **juste sous le sommet**. Force verticale maximale pendant la rotation 1,7 fois le poids. Pendant la frappe, le genou et la cheville d'appui passent de l'extension à la flexion. La hanche de la jambe qui frappe continue de s'ouvrir.
- Coup arrière / sauté arrière / sauté arrière 360 [LH06] : temps d'attaque 0,66 / 0,72 / 0,99 s ; hauteur d'impact 1,04 / 1,07 / 1,21 m ; distance 1,47 / 1,53 / 1,69 m. Vitesse de rotation du bas du tronc pendant la rotation 676 / 555 / 450°/s.
- Sauté arrière 360 (casse, 8 entraîneurs 5e dan ou plus) : appuis au sol 0,42 s, rotation sur la jambe d'appui ≈ 47 % de ce temps, impulsion de la jambe libre ≈ 9 % ; force verticale maximale sur la jambe d'appui 2,3 fois le poids [LH-360].
- Coups sautés en salto arrière : la réussite tient à une flexion d'impulsion plus longue et plus profonde (+0,31 m de montée chez les meilleurs) [KIM-BS].

Version retenue [est.] : depuis la garde, demi-tour vers la droite au sol, flexion, saut sur les deux pieds ou sur le gauche. La jambe droite frappe en tuit tchagui pendant la montée. **Réception sur la jambe gauche** (impulsion), puis la droite se pose, et retour en garde. À faire confirmer par le prof.

| Phase | t | Jambe droite (frappe) | Jambe gauche (impulsion / réception) | Bassin / tronc | Bras | Tête | CdM |
|---|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible | 0 |
| Rotation au sol + flexion | 0,25 | genou 40, pied au sol | orientation −160 ; genou **40-60** (flexion profonde [KIM-BS]) | yaw −150 ; `pitch` +15 | bras serrés | **avant le tronc**, par-dessus l'épaule droite | **−0,15 à −0,20** [est., d'après la chute du CdM avant l'impulsion, L08] |
| Décollage | 0,38 | armé qui commence : hanche 60, genou 100 | pousse : genou 5-10, cheville −30 | yaw −180 | serrés | cible | 0 |
| Armé en l'air | 0,46 | hanche 90-95, genou 120-133 (§2) | hanche 30, genou 60 (repliée) | yaw ±180 ; `pitch` +25 | serrés | cible | +0,18 |
| Impact (juste sous le sommet) | 0,52 | genou ~28, hanche −10 à −20, rot +10 (§2, [LC08]) | hanche 30-50, genou 70-90 [est.] | yaw ±180 ; `pitch` +35 à +45 | comme le §2 | cible | **+0,23 à +0,25** [L08] |
| Ré-armé | 0,60 | genou 110 | se tend vers le sol | yaw ±180 | — | cible | +0,10 |
| Réception | 0,68 | se pose ensuite | **genou 30-45**, amortit [est.] | yaw −170 ; `pitch` +10 | garde | cible | −0,05 |
| Garde | 1,00 | §1 | §1 | yaw −60 | garde | cible | 0 |

**Minutage** : environ 1,4 s. Le vol (0,38 → 0,68) dure 0,42 s, ce qui correspond à ≈ +0,22-0,25 m. Rotation au sol ≈ 0,29 s [L08].
**Erreurs à ne pas montrer** : toutes celles du §2 ; flexion d'impulsion trop courte, qui donne un saut bas [KIM-BS] ; frappe en redescendant, alors que l'impact est presque au sommet [L08] ; réception sur la jambe qui frappe encore tendue.

---

## 10. 360 crescent, jambe droite [estimé, sens à faire confirmer]

**Ce que disent les sources** : saut avec un tour complet de 360°, corps droit et vertical ; la jambe qui frappe se tend, droite et haute, dès que les pieds quittent le sol ; c'est la jambe **du côté de la rotation** (rotation à droite, jambe droite) ; orteils vers le haut ou vers l'avant ; on frappe avec le **tranchant extérieur** du pied ou le côté du talon ; les hanches font le tour complet [WP360, DOCSURF]. Un tranchant extérieur avec une jambe qui suit la rotation, cela correspond à un **bakat tchagui** (intérieur → extérieur) fait par la **jambe d'élan**.

**Attention, incohérence avec l'appli** : `app.html` décrit le 360 crescent comme « an tchagui tournant sauté, pop 360 ». Un an tchagui (extérieur → intérieur) pendant une rotation à droite serait fait par la **jambe gauche, celle de l'impulsion**. C'est le « tornado kick » des tricks, décrit comme un croissant fait par la jambe d'impulsion et reçu sur le pied arrière [GM]. Il y a donc deux gestes différents sous des noms proches. **Demande au prof lequel il appelle « 360 crescent »**. Le tableau ci-dessous suit la définition de [WP360] (bakat, jambe d'élan, jambe tendue).

| Phase | t | Jambe droite (frappe, jambe d'élan) | Jambe gauche (impulsion) | Bassin / tronc | Bras | Tête | CdM |
|---|---|---|---|---|---|---|---|
| Garde | 0,00 | §1 | §1 | yaw −60 | garde | cible | 0 |
| Pivot, dos à la cible | 0,25 | se décolle, genou 20 | orientation −180 ; genou 40-50 | yaw −180 ; tronc vertical [WP360] | bras abaissés | avant le tronc | −0,10 |
| Décollage | 0,38 | **jambe tendue qui monte** : hanche 60, genou 0-10, abd 20 [WP360] | pousse : genou 5-10 | yaw −230 | bras qui montent puis se serrent | revient vers la cible | 0 |
| Montée de la jambe | 0,48 | hanche 100-120, genou 0-10, abd 10 [est.] ; orteils vers le haut (cheville +10) [WP360] | se replie : hanche 50, genou 90 | yaw −320 ; tronc vertical | serrés | cible | +0,20 [est.] |
| Impact | 0,55 | hanche 100-120, abd 20-40 (la jambe passe de gauche à droite devant le corps) ; tranchant extérieur [WP360] | hanche 50, genou 90 | yaw ≈ −400 à −420 (face à la cible après un tour) [est.] | serrés | cible | +0,20 à +0,25 [est.] |
| Descente de la jambe | 0,62 | redescend sur le côté, genou 10 | se tend vers le sol | yaw −430 | ouverts pour l'équilibre | cible | +0,05 |
| Réception | 0,68 | se pose ensuite | genou 30-45 [est.] | yaw −430 | garde | cible | −0,05 |
| Garde | 1,00 | §1 | §1 | yaw −420 | garde | cible | 0 |

**Minutage** : environ 1,5 s ; vol ≈ 0,45 s (+0,25 m) [est., même ordre que le tornado]. Version basse : +0,10 m.
**Erreurs à ne pas montrer** : tronc qui se penche (il reste vertical [WP360]) ; jambe pliée, alors qu'elle est tendue dès le décollage [WP360] ; mouvement circulaire commencé dès que la jambe quitte le sol au lieu de monter d'abord : Hee Il Cho le reproche pour les croissants au sol [HIC] ; impact avant la fin de la rotation.

---

## 11. Tableau de synthèse des durées (vitesse normale de la démo)

| Coup | Durée démo | Impact à t = | Base |
|---|---|---|---|
| Garde (rebond) | boucle d'environ 0,5 s | — | [NBT-pas], est. |
| Tuit tchagui | 1,4 s | 0,62 | [DL], [KKI11], [LCK07] |
| Momdolyo tchagui | 1,4 s | 0,49 | [W89], [KKI11] |
| Tolyo tchagui | 1,1 s | 0,38 | [JP18], [GS17], [KF] |
| Ap tchagui | 1,0 s | 0,61 | [L05] |
| Yop tchagui | 1,2 s | 0,59 | [W11], [H26] |
| 360 tolyo (tornado) | 1,6 s | 0,60 | [KA13], [L08], est. |
| Tuyo tolyo | 1,2 s | 0,52 | est. |
| Tuyo tuit | 1,4 s | 0,52 | [L08], [LH06] |
| 360 crescent | 1,5 s | 0,55 | est. |

Pour les vitesses « lente » et « très lente », il suffit d'étirer le temps : les positions clés ne changent pas.

---

## Ce que ça change pour Coachy Taekwondo

- Le codeur peut animer **toutes les démos** à partir de ces tableaux. Pour Tuit, Momdolyo, Tolyo, Ap et Yop, les angles des jambes sont mesurés. Pour les sautés, la hauteur et le temps de vol sont calés sur des mesures et cohérents entre eux (h = g·t²/8).
- **Contrôles possibles par le vérificateur** : talon d'appui vers la cible à l'impact (Tolyo, Yop, Tuit, Momdolyo) ; tête qui tourne avant le bassin dans les retournés ; impact du Momdolyo à environ 180° de rotation ; réception du tornado sur la jambe d'élan ; impact des sautés près du sommet.
- Le mode « décomposer » peut reprendre les noms des phases des tableaux : garde, pivot, armé, impact, ré-armé, réception.
- **À ajouter aux « Demande à ton prof »** : le regard dans le Tuit tchagui (par-dessus l'épaule ou sous le bras) ; le sens du 360 crescent (an, jambe d'impulsion, ou bakat, jambe d'élan) ; la version du Tuyo tolyo ; la jambe de réception du Tuyo tuit.
- Les valeurs marquées « est. » sont à vérifier à l'œil sur la planche 3D et à montrer au prof avant d'être présentées comme sûres.

---

## Sources

**Études (biomécanique)**
- [GS17] Gavagan C.J., Sayers M.G.L. (2017). A biomechanical analysis of the roundhouse kicking technique of expert practitioners. *PLoS ONE* 12(8) : e0182645. https://pmc.ncbi.nlm.nih.gov/articles/PMC5571909
- [KKI11] Kim Y.K., Kim Y.H., Im S.J. (2011). Inter-joint coordination in producing kicking velocity of taekwondo kicks. *J Sports Sci Med* 10 : 31-38. https://jssm.org/jssm-10-31.xml-Fulltext
- [DL] Detjareny T., Limroongreungrat W. et al. Taekwondo back kick kinematics of elite and youth athletes. ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/5736/5226
- [LCK07] Lee O.-J., Choi J.-Y., Kim S.-J. (2007). Interjoint and intersegmental coordination pattern of dwichagi in taekwondo. *Korean J Sport Biomech* 17(4) : 73-82. https://koreascience.kr/article/JAKO200734939517820.pdf
- [LC08] Lee C.-L., Chen A.-H. (2008). The support leg and attack pattern relationship of back kick movement in taekwondo. ISBS Séoul. https://ojs.ub.uni-konstanz.de/cpa/article/view/1942/1810
- [L08] Lee C.-L. (2008). Analysis of jump back kick movement in taekwondo. ISBS Séoul. https://ojs.ub.uni-konstanz.de/cpa/article/view/1944/1812
- [LH06] Lee C.-L., Huang C. (2006). Biomechanical analysis of back kicks attack movement in taekwondo. ISBS Salzbourg. https://ojs.ub.uni-konstanz.de/cpa/article/view/189/149
- [LH-360] Lee C.-L., Huang C. Rotation movement analysis in taekwondo power breaking movement of 360° jump back kick. ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/5739/5229
- [WG16] Wąsik J., Góra T. (2016). The kinematics of taekwon-do back kick. *Baltic J Health Phys Act* 8(4) : 49-55. https://www.balticsportscience.com/journal/vol8/iss4/6
- [XU25] Xu Q. et al. (2025). Biomechanical differences in bilateral lower limb movement during the back kick technique. *Life* 15(12) : 1822. https://www.mdpi.com/2075-1729/15/12/1822
- [W89] Wohlin S.G. (1989). A biomechanical description of the taekwondo turning hook kick. Mémoire de master, Montana State University. https://scholarworks.montana.edu/server/api/core/bitstreams/7aec9042-b60a-42bd-b2e4-fca63d1129c4/content
- [EF11] Estevan I., Falco C., Jandacka D. (2011). Mechanical analysis of the roundhouse kick according to the stance position (pilot study). ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/4811/4451
- [EJ12] Estevan I., Jandacka D., Farana R., Falco C. (2012). Kinematic analysis of a roundhouse kick according to the stance position. ISBS Melbourne. https://ojs.ub.uni-konstanz.de/cpa/article/view/5388/4954
- [JP18] Jung T., Park H. (2018). The effects of defensive footwork on the kinematics of taekwondo roundhouse kicks. *Eur J Hum Mov* 40 : 78-95. https://dialnet.unirioja.es/descarga/articulo/6535163.pdf
- [JP20] Jung T., Park H. (2020). The effects of back-step footwork on taekwondo roundhouse kick for the counterattack. *Eur J Hum Mov* 44 : 129-145. https://dialnet.unirioja.es/descarga/articulo/7938672.pdf
- [KF] Kinoshita M., Fujii N. The analysis of kinematical characteristics in taekwondo roundhouse kick. ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/5737/5227
- [WS15] Wąsik J., Shan G. (2015). Kinematics of the turning kick. *Archives of Budo* 11. https://opus.uleth.ca/bitstream/10133/5316/1/Shan-kinematics-of-the-turning-kick.pdf
- [W23] Wąsik J. et al. Vitesses du tronc et des membres supérieurs pendant le turning kick (Vicon, 13 athlètes ITF). https://pmc.ncbi.nlm.nih.gov/articles/10170541
- [RY24] Ryu S. et al. (2024). Kinematic differences according to the types of front leg roundhouse kicks. *Korean J Appl Biomech* 34(4). https://koreascience.or.kr/article/JAKO202406551896749.pdf (consulté, non utilisé dans les tableaux : coups de la jambe avant)
- [L05] Lee C.-H., Lee Y.-J., Cheong C.-C. (2005). A kinematical analysis of the taekwondo apchagi. ISBS Pékin. https://ojs.ub.uni-konstanz.de/cpa/article/view/1206/1093
- [W11] Wąsik J. (2011). Kinematics and kinetics of taekwon-do side kick. *J Hum Kinet* 30. https://pmc.ncbi.nlm.nih.gov/articles/PMC3588635
- [H26] Hidayat R., Jin X., Dou C., Yang B. (2026). Movement efficiency in taekwondo side kick (Yop Chagi). *Front Physiol* 16. https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2025.1708748/full
- [SO16] So J.M. et al. (2016). Kinematic characteristics based on proficiency in geoduepyeopchagi in poomsae Koryo. *Korean J Sport Biomech* 26(4) : 343-351. https://koreascience.kr/article/JAKO201609636670737.pdf
- [KA13] Kang D.-K., Kang S.-J., Yu Y.-J. (2013). A biomechanical analysis of 540° dwihuryeochagi. *Korean J Sport Biomech* 23(1) : 19-24. https://koreascience.kr/article/JAKO201332479080067.pdf
- [YOO] Yoo S.-H. et al. Successful factors of 540° dwihuryeochagi. ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/6101/5581 (consulté : la réussite va avec une montée plus rapide du CdM et une réception plus longue ; pas de chiffres d'angles)
- [HEO21] Heo B. (2021). Analysis of the kinetic difference of dolgaechagi between kyorugi players and demonstrators. *Int J Martial Arts* 6(2) : 73-83. https://scholar.kyobobook.co.kr/article/detail/4010028389803
- [LEE20] Lee H. (2020). Kinematic analysis of reverse rotation dolgaechagi. *Int J Martial Arts* 5(2) : 81-88. https://scholar.kyobobook.co.kr/article/detail/4010027921374
- [KIM-BS] Kim Y.-K. et al. Biomechanical analysis of back-somersault kicks in taekwondo. ISBS. https://ojs.ub.uni-konstanz.de/cpa/article/view/5735/5225
- [YA25] Yılmaz E.A., Ateş O. (2025). Taekwondo kicks at the center of biomechanical research: a systematic review. *Kinesiology* 57(2) : 289-307. https://hrcak.srce.hr/file/494493 (vue d'ensemble ; ses chiffres sont à vérifier dans les articles d'origine, la revue contient des erreurs de citation)

**Instructeurs et manuels**
- [KURZ-dwit], [KURZ-dol], [KURZ-hook], [KURZ-yop], [KURZ-ap] : Thomas Kurz (auteur de *Science of Sports Training*), série « Common Errors in Basic Kicks », Stadion Publishing.
  https://stadionbooks.com/errors-in-basic-kicks-back-kick/ · https://stadionbooks.com/errors-in-basic-kicks-roundhouse-kick/ · https://stadionbooks.com/?p=1905 (hook, spinning hook) · https://stadionbooks.com/errors-in-basic-kicks-side-thrust-kick/ · https://stadionbooks.com/errors-in-basic-kicks-front-knee-kick-and-front-thrust-kick/
- [TKDT] TKD Tutor, « Side kicks » (auteur non nommé dans la partie lue). https://tkdtutor.blogspot.com/p/martial-arts-taekwondo-side-kicks.html · [TAEM] TaeMaster, « Biomechanics of the side kick », 21/02/2026, sans auteur. https://taemaster-ovr.web.app/articles/biomechanics-of-the-side-kick-yop-chagi · [XIWEN] blog de Xiwen Yuan, 06/2025, sans diplôme d'enseignement indiqué. https://xiwenyuan.blogspot.com/2025/06/side-kick-yeop-chagi-introduction-from.html · [TPS-side] https://mail.taekwondopreschool.com/sidekick.html
- [KIM10] Kim et Kim 2010, *Korean J Sport Biomech* 20(2) (12 athlètes ; vitesse du Yop 8,8-9,1 m/s). https://koreascience.kr/article/JAKO201020163390992.pdf
- [HIC] Hee Il Cho (grand maître de taekwondo), « Kick Fix », *Black Belt Magazine*. https://www.blackbeltmag.com/post/kick-fix-taekwondo-legend-hee-il-cho-corrects-the-most-common-kicking-problems
- [NS] Nate Smith (@natesmithtkd), tutoriel du tornado (grade non indiqué). https://www.lemon8-app.com/@natesmithtkd/7486236126064656942?region=us
- [GM] David Younglove (maître de karaté, USA Karate) pour Greatmats : jumping crescent et tornado. https://greatmats.com/martial-arts-mats/how-to-wheel-kick-crescent-kick-tornado-kick.php
- [NBT] *Taekwondo Compendium* (nbtkda.com, auteur non nommé, suit la pratique Kukkiwon) : coups https://nbtkda.com/kicks ; [NBT-pas] déplacements https://www.nbtkda.com/footwork
- [TKT] tkdtutor (MasterWorks, auteur non nommé) : https://tkdtutor.blogspot.com/p/martial-arts-taekwondo-round-kicks.html
- [TPS-dwit], [TPS-hook] Taekwondo Preschool (site, auteur non nommé) : https://taekwondopreschool.com/backkick.html · https://taekwondopreschool.com/spinhookkick.html
- [WH] wikiHow « Do a Tornado Kick » (auteur non identifié ; poids faible). https://wiki.gameproshop.net/content/wikihow_en_maxi_2023-03/Do-a-Tornado-Kick
- [WP540] Wikipédia, 540 kick. https://en.wikipedia.org/wiki/540_kick
- [WP360] Wikipédia, 360 Crescent kick. https://en.wikipedia.org/wiki/360_Crescent_kick ; [DOCSURF] même contenu : https://www.doc.surf/wiki/360-crescent-kick
- [WPST] Wikipédia, Taekwondo stances. https://en.wikipedia.org/wiki/Taekwondo_stances
- [JAXA] Page « Stances » d'un club (auteur non nommé). https://www.ir.isas.jaxa.jp/~cpp/TKD/technique/stances-e.html

**Non trouvés ou non lisibles** : Kukkiwon Taekwondo Textbook (pas de texte en ligne ; une page MASTKD autorisée par le Kukkiwon le cite sans donner de chiffres : https://www.mastkd.com/2026/09/seogi-and-junbijase-stances-and-forms-of-preparation-in-taekwondo/) ; document FFTDA décrivant les coups phase par phase ; étude cinématique propre au tornado, au Tuyo tolyo et au 360 crescent ; thèses coréennes de l'université Chosun sur les coups tournés de casse (pages illisibles sans JavaScript).
