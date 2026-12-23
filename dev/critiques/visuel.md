# Critique visuelle (23/12/2026)

Demande de Jonas : « je veux que le visuel de l'application soit plus agréable ».
Captures relues en 360 × 760, mode appli, boucle 3D arrêtée. Dossier : `dev/out/critique_visuel/` (non suivi par git).

- `planche_ecrans_actuel_direction.png` : 6 écrans, en haut l'appli actuelle avec ses vraies polices, en bas l'essai de la direction (`direction.css`).
- `planche_dobok_avant_proto.png` : 6 cadrages 3D, en haut l'actuel, en bas le prototype (`proto.js`).
- `01_` à `14_` : écrans actuels (avec la police de secours, voir F1). `15_` : gros plans de l'avatar.

`direction.css` et `proto.js` sont des essais injectés dans une copie, pas du code à livrer tel quel.

## Direction : « Le tapis et la ceinture »

L'écran est un dojang : un fond calme, un tapis bleu, et du blanc réservé au dobok et à ce qui compte. La ceinture est le seul motif décoratif. Elle existe déjà sur l'accueil et devient le fil du parcours, puis la récompense de niveau.

| Rôle | Valeur | Usage, et seulement celui-là |
|---|---|---|
| Ceinture noire `--ink` | #16181D | texte, bandeau d'accueil, repos |
| Dobok `--card` | #FFFFFF (3D : #F2F1EC) | la carte forte de l'écran, le dobok |
| Hong `--flame` | #C8102E | action principale, étape en cours, trace du pied |
| Chung `--chung` | #0B4DA2 | choix sélectionné |
| **Tapis `--mat` (nouveau)** | #3F6288, foncé #2C4966 | sol 3D, haut de la carte de séance, bas de l'écran de niveau |
| Or `--volt` | #E0B13A | XP, coffre, niveau, « au club » |
| Fond `--chalk` | #E9EDF2 (au lieu de #EDEEF1) | fond, filets #D3D9E2 |

- **Polices** : Barlow Condensed 800 pour titres et chiffres, Nunito 600 à 800 pour le reste. Échelle : 84 / 38 / 34 / 24 / 15 / 13. Rien sous 12 px.
- **Trois formes, pas une** : carte forte (blanche, une par écran, rayon 22, ombre `0 6px 18px rgba(44,73,102,.16)`), liste groupée (un seul bloc blanc, rayon 14, filets de 1 px), ligne simple (sans fond, filet dessous).
- **Majuscules** : aucune étiquette en capitales.
- Contrastes calculés : blanc sur tapis 6,3 ; texte gris sur fond 5,0 ; blanc sur hong 5,9 ; noir sur or 8,9.

## Défauts, du plus grave au plus léger

### Fort

**F1. Les polices viennent de Google Fonts.** `app.html`, lignes 7 à 9. Sans réseau (mes captures `01_` à `14_`), tout passe dans une police système plus large : titres sur 3 lignes, « Salut, moi c'est Miso / ! », ligne du coffre cassée. L'APK hors ligne aura le même problème.
Correction : intégrer Barlow Condensed 600/700/800 et Nunito 600/700/800, sous-ensemble latin, en `@font-face` base64. Licence OFL, paquets npm `@fontsource/barlow-condensed` et `@fontsource/nunito`. Poids : 117 Ko, environ 155 Ko en base64. Supprimer les 3 `<link>`. Remplacer aussi les `font-weight:500`.

**F2. Le dobok est une combinaison moulante** (`15_torse`, `15_dos`, `15_pied`). Pectoraux, nombril, fessiers et mollets sont visibles. C'est ce qui donne l'air de mannequin.
Correction : volume par décalage des sommets, voir « 3D prête à coder ».

**F3. La ceinture 3D est toujours noire** (`09_avatar`, `14_visu0`), même avec un profil ceinture bleue. Cause : `entry.js` teste `typeof beltOf === 'function'`, mais `beltOf` n'est pas global (vérifié : `undefined`).
Correction : ajouter `beltOf` à `window.__tkd` et lire `globalThis.__tkd.beltOf(k)[3]`. Ajouter un test sur la couleur.

**F4. Col en V et revers en escalier** (`15_torse`). La couleur est posée par sommet, donc elle suit les triangles.
Correction : dessiner les zones par pixel dans le shader, à partir de la position de repos.

**F5. Le visualiseur ne remplit pas l'écran en mode appli** (`14_visu*`). On voit l'accueil derrière, sur 11 px de chaque côté, et la barre du bas coupée. Cause : `.k3d.k3d-phone{inset:11px;border-radius:38px}`.
Correction : `body.app .k3d.k3d-phone{inset:0;border-radius:0}` et en-tête `padding-top:calc(var(--sat,24px) + 10px)`.

**F6. Toutes les cartes se ressemblent.** Sur Aujourd'hui, 5 blocs de même rayon, même ombre et même largeur précèdent ou entourent la séance. Profil et Exercices sont des piles de barres blanches identiques.
Correction : les trois formes ci-dessus. Séance = carte forte, titre 38 px, bord haut `6px solid var(--mat)`. « Mon but », « Coups en 3D » et le coffre = lignes simples. Profil, Exercices = listes groupées.

**F7. Deux moteurs, deux personnages** (`06_fiche0` contre `10_lect_tech`). Mannequin gris torse nu en short d'un côté, avatar en dobok de l'autre, avec cadrage et sol différents.
Correction : un seul moteur, déjà prévu au lot « Un modèle pour chaque exercice ». Même décor partout. En attendant, ne pas retoucher l'ancien.

**F8. Blanc sur blanc en 3D.** Dobok #F4F5F7 sur fond #F7F8FA à #E4E7EC : contraste 1,1. La silhouette, donc le mouvement, se lit mal.
Correction : tapis #3F6288, bordure #6E3440, filet #F2F1EC, fond `linear-gradient(180deg,#D9DEE6,#B4BECB 45%,#8E9BAC)`. Ligne de cible en blanc. Un premier essai avec une bordure rouge vif #A3283A disputait l'attention à la trace : à éviter.

### Moyen

**M1. Lecteur sans 3D trop plein** (`10_lect_warm`, `10_lect_main`). Bleu, gris et rose empilés, et le nom de l'exercice arrive après trois encadrés.
Correction : nom d'abord, puis visuel, puis chiffre à 84 px, puis 2 consignes sans fond. Garder le seul encadré « Erreur fréquente ». La consigne de douleur reste, une fois, au premier mouvement.

**M2. Parcours sans chemin** (`03_parcours`). Sept cartes, bord bleu partout, « SUR TON CHEMIN » répété sur presque chacune.
Correction : une ceinture verticale de 8 px relie les numéros (blanc, jaune, vert, bleu, rouge, noir). Seule l'étape en cours est une carte. Retirer `.waytag` de la liste, le garder dans la fiche.

**M3. Yeux noirs et creux** (`15_visage`). L'œil entier est peint #25272D.
Correction : blanc #F1EEE8, iris #3A2618 rayon 6 mm, pupille 2,7 mm. Validé dans le prototype.

**M4. Cheveux en dents de scie** (`15_visage`).
Correction : lisser le masque (8 passes), seuil dans le shader entre 0,42 et 0,50, épaisseur 9 mm. Les dents disparaissent, la ligne reste un peu ondulée.

**M5. Repères qui cachent le geste.** Le cerceau bleu ressemble à un chapeau (`10_lect_tech`) et « Genou » couvre la cuisse (`14_visu_tuit_trois`).
Correction : remplacer le cerceau par la seule flèche du regard. Étiquettes décalées de 28 px vers l'extérieur avec un trait de 1,5 px. Une seule étiquette à la fois, celle de la phase.

**M6. Bouton lecture à icône noire sur rouge** (`14_visu0`). `.k3d button{color:inherit}` l'emporte sur `.k3d-play`.
Correction : `.k3d .k3d-play{color:#fff}`, et `.k3d .k3d-x{color:#fff}` par sécurité.

**M7. Avatar petit dans la scène** (`14_visu0`, `14_visu_f_540_trois`). Beaucoup de vide autour du corps.
Correction : tester un facteur de distance de 0,62 au lieu de 0,72 dans `view()`, et vérifier pieds et mains sur `kicktest.py`. Non essayé.

**M8. Niveau et coffre vides** (`13_niveau`, `13_coffre`). Un rond or sur du noir, sans lien avec le taekwondo.
Correction : la ceinture se noue sous le chiffre (deux moitiés qui entrent en 350 ms, nœud à 420 ms), bas de l'écran en #2C4966 avec le coach debout dessus (140 px). Même tapis pour le coffre. Animation unique, coupée si `prefers-reduced-motion`.

**M9. Coach trop petit au quotidien.** 50 px sur Aujourd'hui, absent du lecteur et du repos.
Correction : 72 px sur Aujourd'hui, 96 px au repos sous le chrono. Pas dans le lecteur pendant l'effort.

**M10. Étiquettes en capitales** : « SUR TON CHEMIN », « FERMÉE », « FICHE · DÉMO ANIMÉE À VENIR ».
Correction : `text-transform:none;letter-spacing:0;font-size:12px` sur `.ststate,.waytag,.goaltag,.exh,.tcard .lbl,.goal .gl1,.tvtag,.efiche`.

### Détail

- **D1.** Ronds des jours sur le bandeau : #3A3E48 sur #16181D, contraste 1,7. Passer à #6B7180.
- **D2.** Flamme éteinte #5D616C, contraste 2,9. Passer à #8A909D.
- **D3.** Barre de progression du lecteur en une trentaine de points. Passer à 4 segments : échauffement, technique, exercices, étirements.
- **D4.** Icône cube pour « Coups en 3D » : générique. Utiliser une vignette de l'avatar en Tolyo, rendue une fois.
- **D5.** Confettis verts et bleu clair. Garder hong, chung, or et blanc, et les passer derrière le texte.
- **D6.** Pas de transition entre onglets : c'est bien, ne pas en ajouter.

## 3D prête à coder

Coût actuel mesuré : 13 524 sommets, 59 516 triangles et 9 appels de dessin par image, ombre comprise.
Le prototype a pris 0,27 à 0,32 s de calcul, une fois, pour les deux silhouettes, **sur la machine de l'atelier**. À mesurer sur un téléphone. Il peut aussi être fait dans `mhexport.py`, donc gratuit au lancement.

Ordre, dans `body.js` :

1. **Lisser** la zone vêtement : 30 passes, poids 0,5. Efface l'anatomie sous le tissu.
2. **Gonfler** le long des normales : torse 16 mm ; manches 13 à 45 mm vers le poignet ; pantalon 16 à 52 mm vers la cheville ; bas de veste +16 mm sous la ceinture ; −7 mm sous la ceinture. Diviser par deux vers l'intérieur des cuisses.
3. **Peindre par pixel** : attribut `aRest` (position avant gonflement) et `onBeforeCompile` après `color_fragment`. Col, ourlet, couture latérale, ceinture et yeux deviennent nets.
4. **Ceinture nouée** : un nœud et deux pans (108 sommets), liés à l'os du bassin.
5. **Décor** : une texture 1024 × 1024 pour le tapis. Aucun objet de plus.

Ce que le prototype ne règle pas encore :

- **Revers absents** : ils n'apparaissent pas dans mon essai. Les faire en ruban de tissu (2 bandes de 34 mm, poids de peau du sommet le plus proche), gris #AEB5C2, noir #1C1E24 pour les dan.
- **Manches et bas en ballon** : le tissu se referme sur le poignet et la cheville. Ajouter 4 anneaux ouverts (tube de 16 côtés, 60 mm, `DoubleSide`) liés à l'avant-bras et au tibia.
- **Cou** : bord encore irrégulier sur l'épaule. Le ruban du col le couvrira.
- **Pans raides** : ils restent rigides, et ils peuvent traverser la cuisse. À contrôler genou monté.

Contrôle obligatoire : le bas gonflé ne doit pas passer sous le sol. `cpuSkin` et `kicktest.py` lisent la géométrie, donc ils le verront. Vérifier aussi les fantômes, qui partagent le maillage.

Trop lourd ou à éviter : simulation de tissu, maillage de vêtement séparé en haute définition, vrais cheveux, ombres en 2048, reflets et flou de profondeur, public ou dojang meublé.

## CSS testée

Les règles de `direction.css` ont été essayées sur 6 écrans. Deux points à reprendre au moment de coder :

- Les listes groupées ont des coins carrés dans l'essai. Les entourer d'un bloc `border-radius:14px;overflow:hidden`.
- Aujourd'hui descend d'environ 20 px : le bouton « Commencer la séance » reste visible. L'ordre des blocs revient à l'agent ergonomie. Visuellement, la séance devrait passer en premier.

## À ne pas toucher

- Les quatre coachs, leurs poses et leur dobok : c'est le meilleur atout de l'appli.
- La ceinture du profil dans le bandeau noir.
- Le bouton rouge en relief, avec un seul par écran.
- Le chrono de repos en or sur noir.
- Barlow Condensed pour les titres et les chiffres.
- La trace rouge et la raquette, lisibles d'un coup d'œil.
- Le curseur de teinte de peau et la barre de phases du visualiseur.

## Limites de cette critique

- Les captures viennent d'un rendu logiciel, pas d'un téléphone. Fluidité non mesurée.
- « +0 XP » sur `12_fin_*` vient de mon montage de capture, pas de l'appli.
- Le prototype n'a pas été passé dans `kicktest.py`, et je n'ai relu en images que la silhouette masculine.
