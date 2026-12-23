# Anatomie du mouvement : démos 3D comparées aux sources

Agent anatomie-mouvement, 23/12/2026. **Aucune vidéo regardée** : seulement des études, des résumés et des textes d'instructeurs.
Mesures : squelette de la simulation (`dev/out/critique_anatomie/mesure.py`, 100 images/s, corps `m`, jambe droite) et planches `dev/out/shots/`.
Étiquettes des sources déjà connues ([GS17], [KURZ-dol]…) : voir `dev/recherche/cinematique-coups.md` et `sources-coree.md`. Les nouvelles sont à la fin.
**(est.)** = estimation. **(V)** = pose essayée sur le squelette, placement du pied vérifié ; cela ne prouve pas que l'angle vient d'une étude.

## 0. En bref
1. Les angles de genou et de hanche au moment de la frappe sont bons. Ce qui fait « peu détaillé » est autour : départ, épaules, tête, réception.
2. **Le pied qui décolle fait un saut brusque** dans 10 animations sur 22 : 15 à 28 m/s en une ou deux images, genou de 3 200 à 6 500 °/s. C'est un défaut de transition du moteur, à corriger en premier.
3. **Pas de transfert du poids** : au Tolyo, le pied arrière quitte le sol à 0,03 s avec 47 % du poids sur l'avant. Le bassin glisse ensuite de 29 cm en 0,1 s.
4. **Épaules et bassin tournent en bloc** : 5° d'écart ou moins au Tolyo, 18° au plus au Tuit.
5. **La tête ne regarde pas la cible** au Tuit : 117° à côté à l'impact.
6. Erreur trouvée dans la fiche cinématique, §5 : le pied d'appui de l'Ap tchagui doit s'ouvrir vers **l'extérieur (+20 à +35)**, pas −45 à −70 (voir 2.1).

## 1. Animations existantes

### 1.1 Corrections communes

| Sujet | Mesuré | Cible | Base |
|---|---|---|---|
| Décollage du pied | bond de 15-28 m/s en 1-2 images : `tuit` 0,53 s ; `momdolyo` 0,32 ; `d_arme_tuit` et `d_tuit_lent` 0,88 et 0,96 ; `f_360tolyo` et `f_540` 0,22 ; `f_540momdolyo` 0,20 ; `d_tour_genou` 0,39 ; `d_360_marche` 0,40 ; `d_elan_pointe` 0,49 | aucune image hors frappe au-dessus de 8 m/s ni de 1 500 °/s (est.) | défaut du moteur : le mélange IK/angles et l'anti-sol se déclenchent d'un coup |
| Poids avant la levée | 47 % (`tolyo`), 65 % (`tuit`), 76 % (`momdolyo`) sur l'appui | 85-95 % (est.). Ajouter une clé pied arrière **encore posé**, talon levé 35-40, `w` 0,9 | la poussée dure 0,21 s [JP18], 0,24-0,28 s [KF] |
| Avancée du bassin | 29 cm en 0,1 s (`tolyo`), soit 3 m/s | étalée sur 0,25-0,35 s, environ 1 m/s | Ap tchagui : 46 cm en 0,61 s [L05] |
| Contre-rotation | épaules-bassin de −1 à +5 (`tolyo`) | prise d'élan −12, puis épaules en avance de +15 à +20 à la levée (valeurs est.) | l'expert fait plus de contre-mouvements, surtout au tronc et à la préparation [HWANG04] (2 sujets) ; le haut du tronc a déjà tourné d'environ 60° à la fin de la poussée [KF-ARM] |
| Regard en garde | tête 13° vers le bas | 0 à −3 : `hd[0]` de 8 à **−4** → mesuré −1 (V) | regard sur la cible [WPST] |
| Limite du cou | jusqu'à 80 dans les données | 75 au plus, le reste vient des épaules | rotation active 70-74 ± 11 de chaque côté [COU] |
| Bras | figés en `TIGHT` pendant tout le tour | ouvrir le bras du côté du tour à la prise d'élan, serrer au tour, contrer à l'impact (est.) | mains à 5,4-5,8 m/s au coup circulaire [W23] |
| Bras des sauts | 16-19 m/s (`d_saut180`, `d_saut360`, `d_elan_saut`) | 8 m/s au plus : montée étalée sur 0,35 s au lieu de 0,22 (est.) | — |
| Orteils | jamais réglés (`toeL/R` absents) | relevés à +50 pour Ap ; tendus à −15 pour Tolyo ; 0 pour les frappes du talon (est.) | orteils relevés pour la plante [TPS-ap] |
| Réception : cheville | pointe 8-16 au contact | **pointe 35-40** au contact, puis +13 à l'amorti | −40 puis +13 [RYU20] |
| Réception : genou | 26-28 au contact, 44-52 à l'amorti | 16-22 au contact, 35-50 à l'amorti | 16-21 puis 35-38 [RYU20] ; plus fléchi chez les meilleurs [PARK24] |

### 1.2 Verdict par animation

| Animation | Verdict | Points propres à elle (actuel → cible) |
|---|---|---|
| `garde` | juste | regard (1.1) |
| `tolyo` | à corriger | voir 1.3 |
| `tuit` | à corriger | voir 1.4 |
| `momdolyo` | à corriger (léger) | tête à 47° de la cible → 34° avec `sp[2]` −32 et `hd[2]` −75 (V). Genou 70/60/10/28/110 : juste. Pied 16 m/s : proche des 12,4-15,5 mesurés [W89]. Hanche demandée à −40 mais **bridée à −35** par `LIMITS` : écrire −35 |
| `d_pivot180` | à corriger | tête à 108° de la cible à l'arrêt : `sp[2]` −14 → −38 |
| `d_arme_tuit` | à corriger | tête à 89° → environ 60° ; genou 150 → **135-140** (maximum actif moyen 138-142 [CDC]) ; tibia à plat à revérifier ; deux bonds du pied |
| `d_arme_plante` | juste | poids à 47 % à la levée |
| `d_tuit_lent` | à corriger | comme `d_arme_tuit` ; tête à 102° pendant la frappe tenue |
| `d_sautille_tolyo` | à corriger | hérite du `tolyo` |
| `d_elan_pointe` | à corriger (léger) | bond du pied à 0,49 s |
| `d_elan_saut`, `d_changement` | juste | bras trop rapides, cheville au contact |
| `d_saut180`, `d_saut360` | juste | bras trop rapides ; amorti 50 : bon |
| `d_saut180_arme` | à corriger (léger) | tête à 85° de la cible pendant l'armé tenu |
| `d_tour_genou` | à corriger (léger) | bond du pied à 0,39 s |
| `d_360_marche` | à corriger (léger) | bond du pied à 0,40 s ; tête à 47° à la frappe |
| `f_360tolyo` | à corriger (léger) | tête à 43° à l'impact ; pied 26 m/s ; bassin 1 400 °/s |
| `f_540` | à corriger (léger) | idem, 27,7 m/s ; main droite 22,6 m/s à 0,97 s |
| `f_540momdolyo` | à corriger (léger) | pied 25,6 m/s contre un pic mesuré de **8,8** [KANG13] ; bassin 1 120 °/s contre 810 pour le tronc [KANG13]. Vol 0,60 s : juste |
| `f_720` | à corriger (léger) | même frappe ; aucune étude de ce coup |
| `f_btwist` | à corriger (léger) | pied d'appel à 37 m/s à 1,06 s, juste après le décollage : étaler la montée de la jambe sur 0,15 s (est.) |

Aucune animation n'est « fausse » : le geste reste reconnaissable partout.

### 1.3 Tolyo tchagui : valeurs cibles

| Phase | Actuel | Cible |
|---|---|---|
| Prise d'élan (**nouvelle clé**, 0,12 s) | absente | bassin −62, `sp[2]` −12, genoux 26, `w` 0,45, les deux pieds posés (est.) |
| Poussée (**nouvelle clé**, 0,28 s) | absente | bassin −35, `sp[2]` +18, `w` 0,9, `kneeL` 26, talon droit levé 40, pied encore posé (est.) |
| Levée (0,34 s) | genou 64 | genou 50 [EJ12], bassin −15 |
| Armé (0,46 s) | genou 98, hanche 70, abduction 55 | inchangé (96-99 [GS17, JP20]) |
| Impact (0,56 s) | genou 18, hanche 30, abduction 55, cheville −60, appui 145 | inchangé ; `sp[2]` −6 et `hd` [2,−6,−75] : la tête revient vers la cible (−3° en azimut avec `hd[2]` −78, V) |
| Vitesse | pied 27 m/s, bassin 857 °/s | environ 15 m/s [GS17 : 14,7] ; 450 °/s [GS17 : 448 ± 30]. Bassin en courbe `'l'`, garder `'i'` pour le genou |
| Retour | 0,55 s | 0,7-0,8 s (69 % du geste dans l'étude [GS17]) |

La flexion de cheville de 60 est en haut de la plage active moyenne (55 chez les hommes, 62 chez les femmes [CDC]) : ne pas l'augmenter.
La « bascule postérieure » de 75° de [GS17] dépend de son repère : ne pas la copier dans `pel[1]`.

### 1.4 Tuit tchagui : valeurs cibles

| Phase | Actuel | Cible |
|---|---|---|
| Regard | tête −101 à 0,17 s | juste : la tête part avant le corps |
| Pivot | 0 à 0,63 s | durée juste (0,64 s [DL]) ; ajouter la clé de transfert à 0,50 s |
| Armé | genou 128, hanche 104 ; épaules-bassin −16 ; tête à 84° | jambe inchangée ; `pel` −186, `sp[2]` **−38**, `hd` [4,0,−75] → tête à 60° (V) |
| Impact | genou 12 ; bassin penché 58 ; épaules-bassin −16 ; tête à **117°** ; talon à 1,01 m | `pel` [−194,54,0], `sp` [−12,−8,−40], `hd` [−24,−14,−75], `hipR` [−30,12,12], `kneeR` 12 → tête à **75°**, talon à 0,98 m et x = 0,09 (V). Les yeux font le reste (est.) |
| Vitesse du talon | plante du pied à 27 m/s | 9 à 11,5 m/s [DL, KKI11] : supprimer le pic autour de la clé 0,585, courbe régulière |
| Retour | demi-tour en 0,21 s, 1 150 °/s | 0,45-0,5 s (est.) ; durée totale 1,7 s |

Base de l'écart épaules-bassin : le haut du tronc tourne de 97°, le bas de 62° [LCK07], soit environ 35° de plus en haut.
Si l'on veut la tête plus près de la cible : bassin penché 40 → tête à 49°, mais talon à 0,84 m seulement (V, avec `hd[2]` −85).

## 2. Coups manquants

Conventions de `kicks.js`, jambe droite. Appui gauche posé en [0,04 ; 0,30]. `fL` ci-dessous = orientation / talon levé. `T` = bras `TIGHT`. Toutes les démos commencent et finissent par la garde, avec la clé de transfert de 1.1 (`w` 0,9, pied arrière encore posé).
Les colonnes de temps sont en secondes. Bassin, tronc, tête et bras sont estimés sauf mention.

### 2.1 Ap tchagui (앞차기), 1,0 s
Tableau de base : fiche cinématique **§5**. **Correction** : le pied d'appui s'ouvre vers l'extérieur, comme le dit [TPS-ap] (« un peu vers l'extérieur »). Avec −55, la hanche d'appui se tord de 66° vers l'intérieur ; avec +25, de 8° seulement (V).

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR / toeR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Levée | 0,44 | −20,4,0 | 4,0,4 | 0,0,14 | −5/6 | 18 | 39,2,0 | 38 [L05] | −20/20 | garde |
| Armé (V) | 0,54 | 2,2,0 | 6,0,−8 | −2,0,4 | 20/4 | 18 | 98,2,0 | 112 [L05 : 109] | −45/50 | T |
| Impact ventre (V) | 0,61 | 6,−10,0 | 8,0,−12 | 2,0,4 | 25/4 | 12 | 84,2,0 | 10 | −50/50 | G devant ; D `sh` 10, coude 80 |
| Impact tête (V) | 0,61 | 6,−20,0 | 10,0,−12 | 6,0,4 | 35/6 | 10 | 112,2,0 | 8 | −50/50 | T |
| Ré-armé | 0,72 | 2,0,0 | 6,0,−6 | −2,0,4 | 20/4 | 18 | 90,2,0 | 105 | −45/50 | T |

Plante à 0,93 m (ventre) et 1,57 m (tête). Frappe : plante, orteils relevés. Les sources se contredisent sur le tronc : ne pas pencher en arrière [KURZ-ap], ou « légèrement » [TPS-ap]. Ici le tronc recule de 13° (ventre), ce qui suit la bascule du bassin.

### 2.2 Bandal tchagui (반달차기), 1,0 s
Trajectoire entre Ap et Tolyo, à hauteur de tronc. Une étude (1 athlète) donne une flexion maximale du genou semblable au Tolyo, un pied à 10,1 m/s et moins haut [LARA11]. Attention : [NBT] donne aussi ce nom à l'an tchagui. L'appli suit la FFTDA (semi-circulaire).

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Armé (V) | 0,42 | 20,2,14 | 4,−2,0 | 4,0,−14 | 40/8 | 22 | 78,32,25 | 100 | −45 | T |
| Impact (V) | 0,52 | 64,−6,22 | 4,0,−4 | 4,−4,−54 | 115/8 | 20 | 52,42,20 | 20 | −55 | comme Tolyo |
| Ré-armé | 0,64 | 40,0,16 | 4,−2,0 | 4,0,−30 | 100/8 | 22 | 74,36,25 | 98 | −40 | T |

Cou-de-pied à 0,84 m, x = −0,02. Erreur à ne pas montrer : en faire un Tolyo (genou de côté, tibia à plat).

### 2.3 Yop tchagui (옆차기), 1,2 s
Base : fiche **§6** ; elle reste valable. Répartition mesurée : préparation 60 %, genou replié 26 %, frappe 14 % [PARK03].

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Armé (V) | 0,52 | 62,4,14 | 8,0,−10 | 4,0,−46 | 115/8 | 24 | 108,20,25 | 118 [H26] | 12 | T |
| Impact ventre (V) | 0,68 | 100,6,32 | 2,0,−4 | −6,−18,−72 | 174/6 | 12 [SO16] | 8,54,10 | 10 [SO16] | 12 | G `sh` 60 coude 118 ; D le long de la jambe |
| Impact tête (V) | 0,68 | 100,6,50 | 2,−4,−4 | −6,−30,−72 | 176/8 | 10 | 8,72,10 | 10 | 12 | T |
| Ré-armé | 0,82 | comme l'armé | | | | | | | | |

Talon à 1,00 m (ventre) et 1,61 m (tête). Le regard monte de 34° à l'impact : baisser `hd` à l'œil.

### 2.4 Mireu tchagui (밀어차기), 1,3 s [presque tout estimé]
Genou monté puis poussée, avec la plante pour la version de face [TPS-mireu]. Aucun angle publié trouvé. Le contact dure, contrairement à l'Ap.

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR / toeR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Armé (V) | 0,50 | 2,−6,0 | 14,0,−6 | −2,0,4 | 20/4 | 24 | 122,4,0 | 122 | 8/20 | T |
| Contact | 0,62 | 3,−12,0 | 14,0,−7 | 2,0,4 | 22/4 | 20 | 98,3,0 | 60 | 6/20 | T |
| Fin de poussée (V) | 0,80 | 4,−22,0 | 14,0,−8 | 6,0,4 | 25/6 | 12 | 74,2,0 | 12 | 4/20 | T |

Plante à 1,06 m. Erreur à ne pas montrer : un fouet du genou, ou les orteils en avant.

### 2.5 An tchagui (안차기), 1,1 s [angles estimés]
Monter, traverser, descendre ; ne pas commencer le cercle dès le sol [HIC]. Frappe avec l'intérieur du pied [NBT].

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Montée dehors (V) | 0,45 | −20,−4,0 | 6,0,4 | 0,0,14 | 0/6 | 16 | 84,38,0 | 16 | 8 | T |
| Impact (V) | 0,58 | 10,−14,0 | 8,0,−12 | 4,0,2 | 35/8 | 14 | 106,4,−20 | 10 | 10 | T |
| Après la cible (V) | 0,68 | 34,−8,0 | 6,0,−12 | 4,0,−22 | 45/8 | 14 | 84,−8,−10 | 14 | 8 | T |
| Repli | 0,82 | 10,0,0 | 4,0,0 | 0,0,0 | 20/6 | 18 | 60,0,0 | 60 | 0 | T |

Le pied va de x = −0,80 à +0,50 en passant par la cible à 1,35-1,45 m.

### 2.6 Bakat tchagui (바깥차기), 1,1 s [angles estimés]
Jambe un peu pliée, montée en dépassant l'axe du corps vers l'intérieur, puis arc vers l'extérieur ; tranchant extérieur [TPS-bakat] ; hanche et taille donnent la force [HIC].

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Montée dedans (V) | 0,45 | 30,−4,0 | 6,0,−14 | 0,0,−16 | 35/6 | 16 | 92,−14,10 | 18 | 8 | T |
| Impact (V) | 0,58 | 8,−14,0 | 8,0,−4 | 4,0,−4 | 20/8 | 14 | 106,4,15 | 8 | 10 | T |
| Après la cible (V) | 0,68 | −14,−8,0 | 6,0,8 | 4,0,6 | 5/8 | 14 | 84,36,10 | 14 | 8 | T |
| Repli | 0,82 | −10,0,0 | 4,0,0 | 0,0,8 | 5/6 | 18 | 60,10,0 | 60 | 0 | T |

### 2.7 Nelyo tchagui (내려차기), 1,1 s
Mesures : élan 0,33-0,34 s, frappe 0,03-0,05 s, total 0,91 s, genou fléchi d'environ 10 à la frappe [RYEW05] ; genou plié de 86-106 au maximum (jambe arrière) et de 9 à l'impact (jambe avant) [TSAI04, TSAI05]. La jambe peut donc monter pliée ou presque tendue. Pousser la hanche en avant à la fin, mains hautes, tronc un peu en arrière [HIC].

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Armé (V) | 0,42 | 2,−4,0 | 10,0,−8 | 0,0,4 | 10/6 | 18 | 110,4,0 | 85 | 0 | T |
| Sommet (V) | 0,56 | 4,−18,0 | 12,0,−8 | 4,0,4 | 25/14 | 10 | 130,2,0 | 12 | −10 | T |
| Impact (V) | 0,62 | 4,−26,0 | 8,0,−8 | 12,0,4 | 30/8 | 12 | 110,2,0 | 8 | −35 | T |
| Descente freinée | 0,76 | 0,−4,0 | 6,0,−4 | 0,0,4 | 20/6 | 16 | 50,2,0 | 12 | −20 | T |

Talon à 1,59 m au sommet et 1,43 m à l'impact. Hanche 130 = limite moyenne [CDC] : c'est une démo de personne souple, à dire dans la fiche.

### 2.8 Furyeu tchagui (후려차기), 1,2 s
Départ de l'armé du Yop, moins replié [KURZ-hook]. Pied tendu à côté de la cible, du côté des orteils, puis ramené [TPS-hook2] ; environ 40° à côté [NBT]. Le genou à l'impact est repris du retourné (3-35 [W89]).

| Phase | t | pel | sp | hd | fL | kneeL | hipR | kneeR | ankR | Bras |
|---|---|---|---|---|---|---|---|---|---|---|
| Armé | 0,46 | 62,4,14 | 8,0,−10 | 4,0,−46 | 115/8 | 24 | 100,24,20 | 95 | 5 | T |
| Extension à côté (V) | 0,60 | 84,0,34 | 2,0,−4 | −6,−16,−66 | 155/8 | 16 | 56,56,10 | 10 | 0 | T |
| Impact, fouet (V) | 0,68 | 94,6,36 | 2,0,−4 | −6,−20,−70 | 170/6 | 16 | 10,60,10 | 28 | 4 | T |
| Crochet (V) | 0,78 | 104,6,30 | 2,0,−4 | −6,−16,−72 | 175/6 | 18 | −6,54,10 | 100 | 4 | T |

Talon : x = +0,17, −0,14, puis −0,33, à 1,15-1,18 m. L'impact se place **entre** les deux clés V : avancer la raquette de 0,04 s ou prendre `hipR[0]` ≈ 25. Pour bien montrer le passage à côté, porter la hanche de l'extension à 65-70 (est.).

### 2.9 Sautés : règles communes
Contact et amorti : tableau 1.1. Montée = g·t²/8. Pied de réception tourné vers l'extérieur, environ 130-140° [RYU20]. Les poses en l'air sont **estimées** et n'ont pas été essayées sur le squelette.
**Contradiction** : réception sur les deux pieds [TPS-jap, TPS-jyop] ou sur la jambe d'appel [FLASH-yop]. À demander au prof.

**Tuyo ap tchagui (뛰어 앞차기), 1,4 s.** Garde miroir (pied droit devant) ; le genou arrière monte pour l'élan, la jambe avant frappe [TPS-jap].

| Phase | t | Bassin | Jambe droite (appel, frappe) | Jambe gauche (élan, réception) | Bras | CdM |
|---|---|---|---|---|---|---|
| Flexion | 0,30 | 55,14,0 | posée, genou 45 | posée, genou 34 | arrière | −0,08 |
| Appel | 0,50 | 25,2,0 | posée, talon 32, genou 8 | hanche 98, genou 100 | montent | 0 |
| Ciseau | 0,62 | 8,0,0 | hanche 95, genou 110, cheville −45 | hanche 50, genou 70 | serrés | +0,14 |
| Impact | 0,70 | 4,−12,0 | hanche 88, genou 10, cheville −50, orteils 50 | hanche 25, genou 45 | garde | +0,16 |
| Contact | 0,86 | 10,4,0 | hanche 60, genou 80 | posée, genou 20, cheville −38 | garde | 0 |
| Amorti | 1,02 | 25,12,0 | hanche 40, genou 60 | posée, genou 42 | garde | −0,10 |

Vol 0,36 s = +0,16 m. L'étude de [RYU20] vise une cible à 2,30 m : ne pas reprendre sa hauteur.

**Tuyo tolyo tchagui (뛰어 돌려차기), 1,4 s.** Garder le tableau **§8** de la fiche. Ajouter la flexion à 0,30 s (genou 45), garder la hanche 80 / genou 100 à l'armé, réutiliser `TOL_IMP` avec la tête corrigée (1.3), et la cheville de réception. Estimé.

**Tuyo yop tchagui (뛰어 옆차기), 1,5 s.** Appel pied gauche, genou droit vers le tronc, pied gauche ramené près de la cuisse droite, réception à gauche [FLASH-yop]. [TPS-jyop] décrit l'autre version (jambe avant).

| Phase | t | Bassin | Jambe droite (frappe) | Jambe gauche (appel, réception) | Bras | CdM |
|---|---|---|---|---|---|---|
| Flexion | 0,30 | −40,12,0 | posée, genou 34 | posée, genou 48 | arrière | −0,10 |
| Appel | 0,50 | 0,2,4 | hanche 98, abd 10, genou 105 | talon 32, genou 8, orientation 40 | hauteur de tête [FLASH-yop] | 0 |
| Groupé | 0,64 | 62,2,14 | hanche 108, abd 20, rot 25, genou 118 | hanche 85, abd 20, genou 115 | serrés | +0,20 |
| Impact | 0,74 | 100,4,28 | hanche 8, abd 58, rot 10, genou 10, cheville 12 | hanche 80, abd 25, genou 115 | comme Yop | +0,21 |
| Contact | 0,92 | 70,4,10 | hanche 90, abd 20, genou 105 | posée, genou 22, cheville −38, orientation 120 | garde | 0 |
| Amorti | 1,10 | 50,12,4 | hanche 60, genou 80 | posée, genou 46 | garde | −0,10 |

Vol 0,42 s = +0,22 m.

**Tuyo tuit tchagui (뛰어 뒤차기), 1,5 s.** Garder le tableau **§9** (montée +24,8 cm et impact juste sous le sommet mesurés [L08]). Remplacer tronc et tête par les valeurs de 1.4. Contact : genou 20, cheville −38. Réception à gauche : à confirmer.

**Tuyo momdolyo tchagui (뛰어 뒤후려차기), 1,6 s.** Réutiliser les clés du `momdolyo` et la jambe d'appel du `f_540momdolyo`, sans le tour de plus.

| Phase | t | Bassin | Jambe droite (frappe) | Jambe gauche (appel, réception) | Bras | CdM |
|---|---|---|---|---|---|---|
| Pivot + flexion | 0,34 | −120,14,0 | posée, talon 30, genou 35 | posée, orientation −140, genou 50 | ouverts puis serrés | −0,12 |
| Appel | 0,50 | −155,4,0 | hanche 60, abd 40, genou 85 | talon 32, genou 8, orientation −170 | T | 0 |
| Ouverture | 0,62 | −190,12,12 | hanche 20, abd 50, genou 65 | hanche 70, genou 100 | T | +0,18 |
| Extension | 0,68 | −214,20,16 | hanche −14, abd 52, genou 12 | hanche 68, genou 100 | D qui s'ouvre | +0,22 |
| Impact, fouet | 0,72 | −236,24,18 | hanche −35, abd 50, genou 28 | hanche 64, genou 96 | D vers l'arrière | +0,22 |
| Crochet | 0,82 | −290,10,8 | hanche −4, abd 30, genou 115 | hanche 30, genou 35 | T | +0,12 |
| Contact | 0,92 | −330,6,0 | hanche 10, abd 26, genou 95 | posée, genou 20, cheville −38 | T | 0 |
| Amorti | 1,10 | −345,14,0 | hanche 20, genou 80 | posée, genou 48 | garde | −0,10 |

Vol 0,42 s. Le lacet à l'impact est à ajuster pour mettre le talon sur la ligne de la cible.

**360 crescent (돌개 안차기), 1,7 s.** Le tableau **§10** de la fiche (bakat, jambe d'élan) ne correspond pas à l'appli (an tchagui tournant). `sources-coree.md` §4.1 va dans le sens de l'appli. Prendre donc `f_360tolyo` (garde miroir, vol 0,42 s) et changer seulement :

| Phase | t | Bassin | Jambe droite (appel, frappe) | Jambe gauche (élan) | Tronc |
|---|---|---|---|---|---|
| Montée dehors | 0,82 | 335,−4,0 | hanche 84, abd 38, genou 25 | hanche 50, genou 70 | vertical |
| Impact | 0,95 | 370,−12,0 | hanche 104, abd 4, rot −20, genou 10, cheville 10 | hanche 24, genou 45 | recul 15 au plus |
| Après la cible | 1,01 | 394,−6,0 | hanche 80, abd −8, genou 20 | hanche 18, genou 30 | vertical |
| Contact | 1,06 | 405,4,0 | hanche 60, genou 60 | posée, genou 20, cheville −38 | — |

Estimé. Le choix an ou bakat reste une question pour le prof.

## 3. Exercices sans 3D
« Fam. » : D = debout, faisable avec le moteur actuel ; **M** = main au mur ; **S** = sol ; **C** = chaise. Le moteur `kick/` ne sait verrouiller que les pieds. Il faut ajouter des appuis main, genou, avant-bras, dos, bassin et pied surélevé.
Angles : flexion, 0 = tendu. Estimés sauf source.

### 3.1 Force et gainage
| Exercice | Fam. | Départ → arrivée | Appuis | Rythme | À ne pas montrer | Source |
|---|---|---|---|---|---|---|
| `bulgarian` | C | genou avant 10 → **85-95**, cuisse horizontale ; hanche avant 85-90 ; tronc penché 10-15 ; genou arrière 90-100 | pied avant, dessus du pied arrière à 40 cm ; environ 70-85 % du poids devant | 1,5 s / 1,5 s | pousser avec l'arrière | [BULG], [RFESS] |
| `slbridge` | S | bassin au sol → aligné épaule-genou ; genou d'appui 90 ; autre genou tendu, **cuisses parallèles** | épaules, un pied | 1 s / 1 s tenu / 2 s | bassin qui penche | [BOREN] |
| `glutemed` | S | abduction 0 → **30** ; hanche 0, pointe vers l'avant ; jambe du dessous pliée 45/90 | côté du corps | 1 s / 2 s | bassin qui roule | [BOREN] |
| `latwalk` | D | genoux et hanches à **30**, pas de la largeur des épaules, tronc à peine penché | un pied puis l'autre, toujours un au sol | 0,6 s par pas | se redresser, genoux dedans | [LBW] |
| `calftib` | M | à plat → pointe 45 → à plat → cheville +15 sur les talons ; genoux 5 | plantes, puis talons, une main | 1 / 2 / 1 / 1 s | rebond | amplitudes [CDC] |
| `hollow` | S | dos au sol, genoux pliés → épaules et jambes décollées, forme en C ; hanche 25-30, genoux 0-5, bras derrière la tête | bas du dos et fesses | tenu, respiration visible | dos creux | [HOLLOW] |
| `threadneedle` | S | planche latérale, bras au ciel → main sous l'aisselle ; rotation du tronc 70-80 | avant-bras (coude sous l'épaule), pieds superposés | 2 s / 2 s | hanches qui tombent, bras seul | [UCALG] |
| `kcore` | S | 4 poses : dead bug (hanche 90, genou 90, bras et jambe opposés tendus) ; pont (genou 90, hanche 0) ; bird dog (bras et jambe à l'horizontale) ; nageur (bras et jambe opposés à 10-15 du sol) | dos ; épaules et pieds ; main et genou ; ventre | 12 s, 5 s de repos | creux lombaire, apnée | [KANG21] pour le dosage ; poses est. |

### 3.2 Mobilité et équilibre
| Exercice | Fam. | Départ → arrivée | Appuis | Rythme | À ne pas montrer | Source |
|---|---|---|---|---|---|---|
| `frontraise` | M | hanche 0 → 70-80, genou 0-5, bassin fixe | un pied, une main | 2 s / 3 s | élan, dos rond | est. |
| `sideraise` | M | abduction 0 → 40-45, pointe devant, tronc droit | un pied, une main | 2 s / 3 s | tronc qui penche | est. |
| `chamber` | D | garde → hanche 95-100, genou 110-115 (armé d'Ap, 2.1) | un pied, genou 15 | 1 s / 3 s tenu / 1 s | tronc en arrière | [L05], [KURZ-ap] |
| `chamberext` | D | armé → hanche 80, genou 5-10 → armé → pose | un pied | 1 / 2 / 1 / 1 s | genou verrouillé | [L05] |
| `hipcircle` | M | hanche 90 devant → hanche 80 abd 45 → hanche 0 abd 20 → 0 ; genou 90 | un pied, une main | 4 s par cercle | bassin qui tourne | est. |
| `cossack` | D | pieds à 2 largeurs d'épaules → genou plié 110-120, hanche 110 ; autre jambe tendue, **orteils vers le haut** | pied à plat, autre talon | 2 s / 1 s / 2 s | talon décollé, dos rond | [COSSACK] |
| `lowlunge` | S | genou avant 90 → 105 ; hanche arrière 0 → extension 15 ; tronc droit | pied avant, genou et pied arrière | 2 s / 2 s | cambrure | [UCSF], [CDC] |
| `crescent` | D | An tchagui (2.5) à hauteur de hanche : hanche 70-75, abd 30 → −5, genou 10-15 | un pied | 3 s l'arc | trop haut | [HIC] ; est. |
| `balance` | D | genou d'appui 15, autre hanche 45, genou 80 | un pied | tenu, balancement ±1 cm | genou bloqué | est. |
| `balanceeyes` | D | même pose, paupières fermées, tête droite | un pied, mur proche | tenu, ±2 cm | continuer en vacillant | est. |
| `chamberball` | D | reprendre `d_arme_plante` | plante, talon 30 | tenu | talon qui retombe | fiche §4 |
| `pivot90` | D | garde, bassin et pied avant : 30, 60 puis 90 ; talon 15-20 | deux plantes | 0,8 s aller, 0,8 s retour | talon au sol | [KURZ-dol] ; est. |
| `pivot180` | D | reprendre `d_pivot180` corrigé | deux plantes | voir la démo | tête en dernier | 1.2 |

### 3.3 Échauffement et étirements
| Exercice | Fam. | Départ → arrivée | Appuis | Rythme | À ne pas montrer | Source |
|---|---|---|---|---|---|---|
| `w_guard` | D | garde ; genoux 18-28, talons 3-15 en alternance | toujours un pied au sol | 2 pas/s | sauter | [NBT-pas] ; est. |
| `w_circles` | M | cheville ±20 ; genoux joints, cercle 5 cm ; bassin, cercle 10 cm | un pied puis deux, main | 2-3 s par cercle | gestes brusques | est. |
| `w_knees` | D | hanche 0 → 90, genou 90, bras opposés | un pied | 1 pas/s | tronc en arrière | est. |
| `w_heels` | D | genou 0 → 115-120, cuisse verticale | un pied | 1 pas/s | cambrure | est. |
| `w_swingfront` | M | hanche −15 → +50 puis +75, genou 5-10 | un pied, une main | 1,2 s aller-retour | lancer fort au début | dos droit, corps qui ne tourne pas [DART] ; angles est. |
| `w_swingside` | M | abduction −15 → +40, jambe devant l'autre | un pied, deux mains | 1,2 s | buste qui tourne | [DART] ; angles est. |
| `w_lungetwist` | D | fente, deux genoux à 90, tronc droit → rotation 40-45 **vers la jambe avant** | pied avant, plante arrière | 1 / 2 / 1 s | genou dedans | [DART] tourne du côté **opposé** : l'appli choisit l'autre variante |
| `w_slowkicks` | D | Ap tchagui (2.1), hanche 70-75 à l'impact, 3 s par coup | un pied | lent puis 1,5 s | viser haut | [L05] |
| `s_butterfly` | S | assise, hanches 90 abd 45-50 rotation externe, genoux 100-110, plantes jointes | fesses, bords des pieds | 30 s, respiration | rebond | [UCSF] décrit la version sur le dos |
| `s_figure4` | S | sur le dos : hanche d'appui 90, autre cheville sur le genou, rotation externe 45 → hanche 105 | dos, tête | 30 s | tirer fort | [UCSF] décrit la version assise |
| `s_soleus` | M | jambe arrière : genou 10 → **25-30**, cheville +12-15 | deux pieds à plat, deux mains | 30 s | talon décollé | [UCSF] ; [CDC] pour la cheville |

### 3.4 Éducatifs
| Éducatif | Proposition | Rythme | Source |
|---|---|---|---|
| `e0_equilibre` | `balance` avec garde haute ; tête à −35 / +35 sur les 10 dernières secondes | 2 s par côté | Kim (déjà cité) ; est. |
| `e1_miroir` | clés du `tuit` corrigé : armé, extension, ré-armé, 2 s chacune ; pas de nouvelle pose | 8 s | Lozo, Shaw (déjà cités) |
| `e2_reception` | pieds parallèles → petit saut (0,30 s, +0,11 m) → garde : contact genou 20, cheville −38 ; amorti 45 | tenu 2 s | [RYU20], [YU20] |
| `e2_reception`, sans impact | pointes (talons 35) → descente en garde, genoux 40, pieds qui tournent | 2 s, tenu 2 s | est. |
| `e2_groupes` | flexion 50 → vol 0,36 s (+0,16 m), **cuisses à l'horizontale** au sommet, genoux 110 → contact 20, amorti 50, pieds à largeur d'épaules et parallèles | 3 s | [TJA] |
| `e2_groupes`, sans impact | montées de genou : hanche 90, genou 95, talon d'appui 25 | 2 par s | est. |
| `e3_ap` | Ap tchagui (2.1) avec talon d'appui 30 ; hanche 75 à l'extension, orteils 50 | 5 s | [KURZ-ap], [TPS-ap] |

### 3.5 Difficiles à modéliser
1. `threadneedle` : appui sur l'avant-bras, torsion du tronc et bras qui passe sous le corps (collisions).
2. `s_butterfly`, `s_figure4` : hanche pliée, ouverte et tournée à la fois ; plis de la peau à l'aine, contact pied-pied ou cheville-genou.
3. `kcore` : quatre positions et quatre types d'appui.
4. `cossack` : appui sur le talon seul et hanche très fléchie.
5. `bulgarian` : chaise et pied surélevé.
6. `balanceeyes` : le corps n'a peut-être pas de paupières animables ; un repère à l'écran peut suffire.

Les plus simples, à faire d'abord : `chamber`, `chamberext`, `chamberball`, `balance`, `pivot90`, `pivot180`, `crescent`, `w_slowkicks`, `w_knees`, `w_heels`, `w_guard`, `latwalk`, `e0_equilibre`, `e1_miroir`, `e3_ap`.

## 4. Ordre conseillé
1. Décollage du pied et clé de transfert du poids (moteur + données).
2. Tuit et Tolyo : épaules, tête, vitesse. Les figures et éducatifs qui les reprennent en profitent.
3. Cheville et genou de réception, regard de la garde.
4. Ap, Yop, Furyeu, Nelyo (données les plus solides), puis Bandal, An, Bakat, Mireu.
5. Exercices debout, puis nouveaux appuis pour le sol et le mur.

Tests à ajouter : écart épaules-bassin, angle tête-cible à l'impact (75° au plus au Tuit, 35° ailleurs), poids sur l'appui à la levée (85 % au moins), vitesse du pied image par image.

## 5. Solidité des données
- **Mesurées** : jambes de Tolyo, Tuit, Momdolyo, Ap, Yop ; genou et durées de Nelyo ; hauteur et vol du Tuyo tuit ; réception d'un sauté de face.
- **En partie** : Furyeu (texte d'instructeurs et genou du retourné), Bandal (une athlète).
- **Estimées** : An, Bakat, Mireu, Tuyo ap, Tuyo tolyo, Tuyo yop, Tuyo momdolyo, 360 crescent ; bras, tête et orteils partout.
- Les petites études (1 à 4 personnes : [LARA11], [HWANG04], [RYEW05], [L05]) donnent un ordre de grandeur, pas une norme.

## 6. Nouvelles sources
Lues par extraction automatique ; « résumé » = page de résumé seule.
- [HWANG04] Hwang, Lee, Lim, Yonsei, 2004, contre-mouvements du Tolyo (résumé). https://koreascience.kr/article/JAKO200434939596491.page?lang=en
- [KF-ARM] Kinoshita, Fujii, position du bras et rotation du tronc : 1,05 rad à la fin de la poussée, 1,97 rad à la fin de l'armé. https://core.ac.uk/download/235627896.pdf
- [LARA11] Lara et al., 2011, Bandal et Dolyo. https://ojs.ub.uni-konstanz.de/cpa/article/view/4833/4473
- [PARK03] Park Kwang-Dong, 2003, Yop tchagui (résumé). https://koreascience.or.kr/article/JAKO200334939596956.page
- [RYEW05] Kim, Ryew, 2005, coup descendant (찍어차기), 3 athlètes nationaux. https://koreascience.kr/article/JAKO200517338762897.pdf
- [TSAI04] https://ojs.ub.uni-konstanz.de/cpa/article/view/1347/1269 · [TSAI05] https://ojs.ub.uni-konstanz.de/cpa/article/view/827/750
- [RYU20] Ryu, 2020, réception du 뛰어 앞차기. https://koreascience.kr/article/JAKO202010565090806.pdf
- [CDC] Amplitudes articulaires de référence. https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html
- [COU] Rotation du cou, tableau 1 (étude non nommée sur la page). https://pmc.ncbi.nlm.nih.gov/articles/PMC3722990/table/tab1
- [TPS-ap] https://taekwondopreschool.com/frontkick.html · [TPS-mireu] https://www.taekwondopreschool.com/pushing_kick.html · [TPS-bakat] https://taekwondopreschool.com/crescent_outward.html · [TPS-hook2] https://taekwondopreschool.com/hookkick.html · [TPS-jap] https://www.taekwondopreschool.com/jumping_front_kick.html · [TPS-jyop] https://taekwondopreschool.com/jumping_side_kick.html (site, auteur non nommé)
- [FLASH-yop] Flash Mavi (qualification non indiquée). https://www.flashmavi.com/learn/jumping-side-kick-tae-kwon-do
- [BULG] https://pmc.ncbi.nlm.nih.gov/articles/PMC12408075 (28-39 % à l'arrière, calcul) · [RFESS] https://pubmed.ncbi.nlm.nih.gov/32796420/ (84 % à l'avant)
- [BOREN] Boren et al., 2011. https://pmc.ncbi.nlm.nih.gov/articles/PMC3201064 · [LBW] revue 2025. https://pmc.ncbi.nlm.nih.gov/articles/PMC12372021/
- [HOLLOW] https://www.hingehealth.com/gb/en/resources/articles/hollow-body-hold/ · [COSSACK] https://www.healthline.com/health/fitness-exercise/cossack-squat · [UCALG] https://ucalgary.ca/shred-injuries/all-sports/soccer/side-plank-torso-rotations
- [UCSF] https://sportsrehab.ucsf.edu/sites/g/files/tkssra10961/files/doc/Lower_Body_Stretches_Nov2025.pdf · [DART] https://www.dartmouth-hitchcock.org/sites/default/files/2020-12/dynamic-stretching-for-athletes.pdf
- [TJA] Critères du saut groupé. https://pmc.ncbi.nlm.nih.gov/articles/PMC4832222/table/T6
- [KANG21] https://koreascience.or.kr/article/JAKO202124458140075.pdf

**Non lus** : quatre pages de taekwondopreschool.com (`pushing_kick_front`, `crescent_inward`, `axekick`, `jumpkick`), car la demande d'autorisation est restée sans réponse ; le texte complet de [HWANG04], bloqué par le site.
