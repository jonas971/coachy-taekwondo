# Critique ergonomie, 23/12/2026

**Méthode.** Copie `dev/out/critique_ergonomie/simulation.html`, mode appli, 360 × 760, Chrome. Parcours joués par touchers simulés sur les vrais boutons, depuis une première ouverture. Profil : ceinture bleue, 25 ans, tapis et moquette, moins de 2 m, club mardi et jeudi. L'état interne a été lu pour mesurer, jamais modifié pour avancer. Le bouton retour d'Android est simulé par `window.onBack()`, la fonction que l'APK appelle.
**Limites.** Pas de vrai téléphone ni de vraie personne. Les hésitations sont mon jugement. Le texte à 130 % est simulé en multipliant les tailles de police. « Défilement » = pixels parcourus pour atteindre la cible. Captures : `dev/out/critique_ergonomie/`.

## 1. Les tâches

| Tâche | Touchers | Défilement | Hésitation ou erreur possible |
|---|---|---|---|
| Première ouverture jusqu'à la séance, visite passée | 25 (dont 3 pour l'âge) | 1030 px (ceinture 223, buts 274, bilan 533) | 12 écrans, 998 mots, puis visite de 10 bulles |
| La même avec la visite entière | 34 | 1030 px | L'accueil reste défilé vers le bas après la visite (`accueil.png`) |
| Séance complète « Mobilité & équilibre » (31 étapes, 26 min annoncées) | 71 en écourtant chronos et repos ; 48 au minimum | 0 | Un retour au téléphone à chaque étape, même pour lancer un chrono |
| Mettre en pause | impossible | - | Pendant le chrono : seulement Quitter, Conseils, « J'ai fini ». Ouvrir la fiche n'arrête pas le temps (58 → 56 s) |
| Reculer d'une étape, passer un exercice | impossible | - | Un toucher de trop sur « C'est fait » ne se rattrape pas |
| Quitter puis reprendre | 1 puis 1 | 0 | Aucune question ; la séance repart à 1/31 (elle était à 8/31). Pareil après une coupure |
| 540 au ralenti par « Coups en 3D » | 3 | 844 px de côté | 7e onglet sur 10, hors écran |
| 540 au ralenti par Parcours, étape 6 | 4 | 678 px | L'étape est « fermée » : on peut croire que la 3D l'est aussi |
| 540 par la recherche | échec | - | « Aucun exercice ne correspond » alors que la démo existe |
| Trouver « planche » | 3 + le mot | 0 | Bien. La croix d'effacement n'apparaît pas pendant la saisie |
| Cocher et vérifier un critère, deux côtés | 17 | 0 | Deux fois 5 points : long, mais voulu (auto-test) |
| Marquer le club, jour prévu | 2 | 0 | Pas d'annulation. Un jour non prévu oblige à changer la semaine type |
| Changer le sol | 3 | 0 | Aucune |
| Changer un jour de club | 2 de plus | 341 px | Mercredi passé en club : la séance maison disparaît sans message |
| Changer les cheveux de l'avatar | 2 de plus | 758 px | L'aperçu sort de l'écran quand on descend aux cheveux |

## 2. Mesures

**Durée de la première ouverture.** Prête en 0,9 s sur cette machine. Lecture : environ 5 min à 200 mots par minute (estimation), hors gestes et visite. Écrans les plus longs : bilan 241 mots, ceinture 144, jours 124.

**Lisibilité à 2 m.** Repère : 16 minutes d'arc par caractère, minimum repris par le [guide d'interface ACORN](https://arxiv.org/pdf/2312.12579), écrit pour des salles de commande et à adapter à la distance. Calcul avec 1 px = 0,159 mm et une majuscule à 0,73 de la police : il faut environ 80 px. À 5 minutes d'arc (25 px), on est à la limite d'une vue de 10/10.

| Élément du lecteur | Taille | Angle à 2 m | Verdict |
|---|---|---|---|
| Chrono, répétitions | 60 px | 12' | lisible, sous le repère |
| Quantité du bloc technique | 46 px | 9' | juste |
| Nom de l'exercice | 27 à 32 px | 5 à 6' | à la limite |
| Consigne, numéro d'étape | 14 px | 3' | illisible |
| Côté (« Jambe gauche ») | 12,5 px | 2,5' | illisible, alors que c'est l'information qui change |

**Zones tactiles sous 44 px** (largeur ou hauteur) : fiche d'étape, onglet Réussir 21 sur 26 ; visualiseur 3D 12 sur 13 visibles ; fiche d'étape 12 sur 15 ; Exercices 8 sur 19. Les pires : « Conseils et démo », « Je n'aime pas », « Voir en grand » et « Changer » (16 px de haut), « Réussi quand » (15), « 3D » (24), vues Face/Côté (25), onglets 3D (29), « Auto-test » (30), croix du lecteur (36 × 36). Accueil, Planning et Profil : presque tout est bon.

**Contrastes** (AA : 4,5 pour le petit texte). Trois échecs relevés, fonds en dégradé non mesurés : « Validé par ton prof » inactif 2,9 ; hangeul des fiches 3,42 en 10,7 px ; « D'après… » 3,97 en 11,5 px.

**Texte à 130 %.** « Commencer la séance » sort de l'écran (bas à 851 px pour 760). Dans le lecteur, titre et fiche se chevauchent (`z130_lecteur_warm.png`, `z130_lecteur_main.png`) ; dans le bloc technique, la 3D est écrasée. Les onglets du bas se touchent.

**Animations réduites.** Le réglage est suivi par l'interface, mais la 3D démarre quand même toute seule.

## 3. Défauts classés

### Bloquants
1. **« Je n'aime pas » casse la séance.** À l'étape 16/31, un toucher : la séance passe à 8 étapes, saute à la dernière et affiche « Exercice 4 sur undefined » (`dislike_apres.png`). Trois touchers après : « Séance complète, +50 XP ». Cause : `refreshPlayer()` reconstruit les étapes sans `part`, sans échauffement, technique ni étirements.
2. **Quitter ou être coupé fait tout perdre.** Croix, retour Android ou rechargement : retour à 1/31. Les ressentis donnés sont perdus aussi.
3. **Le retour Android ignore la 3D.** 3D ouverte pendant la séance : la séance se ferme derrière et la 3D reste. 3D ouverte depuis l'accueil : `onBack` répond « rien à fermer », ce qui fait sortir de l'appli.

### Importants
4. **Ni pause, ni retour, ni « passer ».**
5. **Il faut revenir au téléphone à chaque étape** : 48 touchers au minimum, et le chrono part dès le toucher, sans temps pour se placer.
6. **Le lecteur ne se lit pas à 2 m** : côté 12,5 px, consigne 14 px.
7. **Rien ne garde l'écran allumé** : aucun `FLAG_KEEP_SCREEN_ON` dans `app/src/main`, aucun `wakeLock` dans la page. L'écran risque de s'éteindre pendant un chrono de 60 s (lu dans le code, à confirmer sur téléphone).
8. **La recherche ne trouve pas les coups** : « 540 » → rien ; « tuit », « yop », « crescent » → des exercices, jamais la démo du coup. Le filtre « Coups et éducatifs 3D » mesure 5214 px.
9. **Texte à 130 %** : chevauchements et bouton principal hors écran.
10. **Zones trop petites**, surtout lecteur, 3D et critères.

### Gênants
11. Jour de club ajouté : séance maison retirée sans le dire.
12. Club : pas d'annulation, pas de saisie pour un jour non prévu.
13. Première ouverture longue ; le bilan (241 mots) arrive juste avant de commencer.
14. Avatar : l'aperçu disparaît pendant le réglage.
15. « Fiche · démo animée à venir » répété pendant la séance : inutile en plein effort.
16. Les trois contrastes ci-dessus, la 3D qui démarre malgré les animations réduites, l'accueil défilé après la visite.

## 4. Corrections prêtes à coder

### Déjà essayées sur une copie : défauts 1, 2, 3
`dev/out/critique_ergonomie/essai_corrections.py` applique les changements et produit `essai.html`. Rejoué au toucher : « Je n'aime pas » garde l'étape 16/31 et remplace l'exercice ; « Annuler » le remet ; quitter puis « Reprendre » revient à 17/31, aussi après rechargement ; retour Android ferme la 3D et garde la séance ; séance finie, console sans erreur. À reporter dans `dev/app.html` :
- `refreshPlayer()` : garder `pl.w`, remplacer seulement `exercises`, repasser par `buildSteps()`, retrouver l'étape par partie, tour, rang et côté.
- `window.onBack` : première ligne, `if (K3D && K3D.isOpen()) { K3D.close(); return true; }` (l'essai touche la croix, même effet).
- `P.resume` (jour, séance, étape, ressentis) écrit à chaque étape et à la sortie ; bouton « Reprendre (étape 17 sur 31) » au-dessus de « Commencer » ; effacé à la fin ou le lendemain. Ajouter `resume: null` dans `fresh()` et `P.resume ??= null`. Quand « Reprendre » est là, passer « Commencer » en bouton clair, « Recommencer du début ».

### Lecteur : défauts 4, 5, 6, 15 (non essayé)
- Barre sous la progression, trois boutons de 48 px : Précédent, Pause, Passer. Un exercice passé ne compte ni série ni ressenti.
- Pause : `stopTick(); pl.running = false; pl.paused = true`, garder `pl.left`, « Reprendre » relance `runTick` avec la même fin. Ouvrir une fiche ou la 3D met en pause.
- Compte à rebours de 5 s avant chaque chrono, avec les bips existants.
- Réglage « Enchaîner tout seul », activé par défaut pour les étapes chronométrées : fin du chrono → 5 s « Ensuite : … » → suivante. Les répétitions gardent leur bouton. Effet attendu : les 16 lancements disparaissent, et une partie des validations.
- Ressenti des exercices chronométrés : demandé pendant le repos, « Juste bien » si rien n'est touché.
- Mode effort, chrono en marche : chrono 120 px, côté 34 px (« GAUCHE »), nom 34 px, phase 3D courte 24 px. Le reste disparaît ; les consignes sont lues avant de lancer.
- **Garder** la consigne de sécurité du premier mouvement, les avertissements de sol et de réception avant le départ, et « Douleur : tu arrêtes l'exercice ».
- Retirer l'étiquette « démo animée à venir » du lecteur.

### Écran allumé : défaut 7 (non essayé)
Pont natif : `@JavascriptInterface fun keepScreen(on: Boolean) = a.runOnUiThread { if (on) a.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else a.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) }`. Appel avec `true` dans `startPlayer` et `resumePlayer`, `false` à la sortie, à la fin et après 10 min de pause.

### Recherche : défaut 8 (non essayé)
Dans `libResults()`, si `q.length` et groupe « Tous » : afficher d'abord les coups trouvés (nom coréen, hangeul, français, anciennes écritures de `SYN_X`), puis éducatifs, puis exercices. Croix toujours dans la page, cachée quand le champ est vide.

### Texte agrandi et zones : défauts 9, 10, 16 (non essayé)
```css
.player .body{overflow-y:auto;justify-content:flex-start}
.player .body>:first-child{margin-top:auto}.player .body>:last-child{margin-bottom:auto}
.player .body>*{flex-shrink:0}
.player .close,.k3d-x,.k3d-step{width:48px;height:48px}
.player .lnk,.wayto .lnk,.emore summary{min-height:44px;display:inline-flex;align-items:center}
.seg button,.stabs button,.cbtn,.chk,.chip,.e3d{min-height:44px}
.k3d-tabs button,.k3d-views button,.k3d-seg button,.k3d-opts button{min-height:44px;min-width:44px}
```
- 3D : pour ne pas rapetisser la scène, garder visibles lecture, vitesse et jambe ; ranger Trace, Fantômes, Points clés et Sources dans « Options ».
- Accueil à 130 % : mettre la carte de séance avant « Mon but » et « Coups en 3D ».
- Petits textes `--mute` et 12 px au moins ; niveau inactif sans opacité.
- Animations réduites : 3D ouverte en pause sur la frappe.
- Relancer `scrolltest.py` et `kicktest.py` après ces changements.

### Réglages et club : défauts 11 à 14 (non essayé)
- Message avec « Annuler » : « Mercredi passe en jour de club. Ta séance maison du mercredi est retirée. »
- Accueil, sous la séance : « Je suis allé au club aujourd'hui » n'est pas neutre ; écrire « Club aujourd'hui à la place ». Valable pour ce jour seulement. Après validation, « Annuler » pendant 5 s.
- Première ouverture en 6 écrans : coach ; âge et profil ; ceinture et jambe ; sol et place ; jours ; but. Bilan proposé après la première séance. Visite en 3 bulles : séance, parcours, exercices. Objectif : 15 touchers et 400 mots, sans retirer la sécurité ni la raison des questions.
- Avatar : aperçu en `position:sticky;top:0`.

## 5. Ranger la 3D : environ 80 mouvements et une vingtaine de coups

**Principe : la 3D est dans chaque fiche, pas dans une liste à part.** Pas de nouvel onglet en bas.

1. **Accès.** Une seule fiche « mouvement » pour coups, éducatifs et exercices : 3D en haut, dosage, deux consignes, erreur, favori. Même fiche depuis la séance, le parcours et la recherche.
2. **Onglet Exercices**, trois choix en haut : **Coups · Éducatifs · Exercices**. La recherche porte toujours sur les trois. Le filtre 3D disparaît, puisque tout en a une.
3. **Coups** : cinq lignes repliées. Au sol de face et de côté ; au sol retournés ; croissants et poussés ; sautés ; tournés sautés « au club seulement ». La ligne du coup de l'étape est ouverte. Un coup = une ligne de 56 px : image fixe, nom coréen, français, étiquette club.
4. **Filtres**, deux au plus : « Mon étape » et « Favoris ». L'étiquette club n'est pas un filtre et reste toujours visible.
5. **Favoris étendus** aux coups et éducatifs (aujourd'hui, le cœur n'existe que pour les exercices). En haut de l'onglet, une ligne « Vus récemment » de 3 éléments : revoir le 540 demanderait 2 touchers.
6. **Visualiseur** : remplacer les 10 onglets sur 1550 px par Précédent et Suivant dans la famille, plus un bouton « Changer de coup » qui ouvre la liste. La carte « Coups en 3D » de l'accueil ouvre l'étape en cours, pas tout le catalogue.
7. **Chargement.** Un seul moteur et un seul contexte WebGL. Listes en images fixes, jamais en 3D animée ; image calculée quand la ligne devient visible, puis gardée. Une animation est préparée à l'ouverture de la fiche, et la suivante de la séance pendant le repos. Tout reste dans l'appli, sans réseau.
8. **Poids.** Aujourd'hui 2,3 Mo, dont 613 Ko d'ancien moteur. Les éducatifs pèsent environ 3 Ko de source chacun : 37 démos de plus ≈ 110 Ko. Retirer l'ancien moteur ferait plus que compenser (estimation).
9. **Garde-fou à tester.** Liste repliée sous 760 px, coup quelconque en 3 touchers au plus, première image de la fiche en moins de 1 s sur un téléphone moyen.

## 6. À garder
- « Commencer la séance » visible sans défiler à taille normale ; lecteur sans défilement.
- Gros bouton unique en bas du lecteur, côté faible d'abord, 3D du bloc technique.
- Auto-test par côté, réglages avec leur valeur visible, club en 2 touchers.
- Consignes de sol, de douleur et « au club seulement » là où on en a besoin.

## Ordre conseillé
1, 2, 3 (essayés) → 7, 4 → 5, 6 → 8 → 9, 10 → rangement 3D → 11 à 16.
