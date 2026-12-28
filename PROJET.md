# Coachy — feuille de route

Tenue à jour par l'agent **chef-de-projet**. Chaque tâche a des critères d'acceptation vérifiables par l'agent **verificateur**.

## Fait (v3.1)
- XP, série, jokers, coffres, niveaux avec récompenses, bilan du dimanche
- Rappels seulement quand on est libre (indisponibilités par jour, vacances, ponctuelles), conseils les jours de repos
- 3 coachs mascottes, présentation guidée, icône qui suit le coach
- 56 exercices (4 par muscle) + 6 étirements, démos 3D homme/femme
- Recherche d'exercices, favoris, progression par ressenti, versions plus dures
- Objectif « corps tracé » (sèche puis maintien), pesée, volume par muscle, personnalisation âge/taille/poids/sexe
- Partage de l'appli par QR code

## En cours : Coachy Taekwondo (nom de travail, voir question 1)

### Étape 0 — Cadrage (réponses de Jonas, 15/12/2026)
- **Une nouvelle application, tirée de Coachy** (même moteur : XP, niveaux, rappels, 3D…), entièrement orientée taekwondo.
- **Public** : pratiquants qui ont déjà des bases (Jonas est **intermédiaire**, ceinture verte à bleue).
- **Buts** : améliorer la **condition physique** pour le taekwondo et s'entraîner aux **mouvements compliqués**, en particulier les **coups de pied complexes et sautés**.
- Tout passe en taekwondo : la musculation actuelle ne sert plus que de préparation physique au taekwondo.

### Étape 1 — Recherche : faite (15/12/2026)
- `dev/recherche/taekwondo.md` : qualités physiques, grades (grille FFTDA non trouvée), techniques de base, échauffement, blessures, applis existantes.
- `dev/recherche/coups-de-pied-complexes.md` : familles de coups sautés/retournés, échelles de progression par coup, prérequis, familles d'exercices **A à H** (+ **I** technique décomposée, **J** rounds cardio), risques, maison ou club, vidéo et imagerie.

---

### Étape 2 — Plan (chef de projet, 15/12/2026)

#### 2.1 Vision
Coachy Taekwondo est le **préparateur physique et le carnet de technique à la maison** d'un pratiquant qui va déjà au club. Il construit le corps dont les coups de pied complexes ont besoin (détente, rotation, gainage, souplesse active, équilibre sur une jambe, cardio par à-coups) et fait monter chaque coup de pied **marche par marche** (coup de base propre → pivot → geste lent → sauté bas → … → « à faire en club »), avec des démos 3D au ralenti et un auto-contrôle par la vidéo. Il garde ce qui rend Coachy motivant (XP, série, coach, récompenses, rappels quand on est libre) mais ne remplace jamais le professeur : pas de contact, pas de grade officiel, et les coups les plus risqués restent au club.

**Depuis le 15/12/2026** : tout est tourné vers **un but**, réussir les coups sautés compliqués (tornado, twio dwit, 360 crescent, puis 540 au club). Le **parcours en 7 étapes** (`dev/recherche/ceintures-noires.md`) est le cœur de l'appli ; la préparation physique le sert. Voir « Réorganisation du 15/12/2026 » au début des lots 2 et suivants.

**Ce qu'on garde de Coachy (copié, puis adapté)**
| Garde tel quel ou presque | Adapte |
|---|---|
| Moteur de jeu `Game` : XP, courbe `need(l)`, série, jokers, coffres, bilan du dimanche | Les niveaux deviennent des **barrettes virtuelles** (voir lot 6), titres de niveau en vocabulaire taekwondo |
| Rappels (`reminderAt`, indisponibilités, vacances, `buildSchedule`, pont natif `Reminders.kt`) | Les **jours de club** comptent comme entraînement et bloquent les rappels |
| Lecteur de séance (minuteur, repos, sons `sfx`, vibration) | Mode **rounds** (lot 3) |
| Progression par ressenti `applyProgress` (Trop dur / Juste bien / Facile), `P.prog`, versions plus dures `NEXT_EN` / `P.upg` | Chaînes de progression par **famille** (A à J) au lieu de par muscle |
| `personal()` (âge, sexe → dosage, `noJump` ; plus d'IMC) | Ajout : jambe forte, sol, espace ; garde-fous d'âge de la fiche |
| Moteur 3D `demo3d.js` (poses en angles, `yaw`/`pitch`/`roll` du corps, hauteur `y`/`snap:false`, `dur`, `loop:'cycle'`) et les mouvements de `ex3d.js` réutilisables (squat, fentes, pont, soulevé une jambe, leg curl glissé, mollets une jambe, dead bug, planches, russian twist, montées sur chaise, bird dog, étirements ischios / fléchisseurs) | Nouveaux mouvements : coups de pied, pivots, sauts, réglage **vitesse** et **angle de vue**, **miroir gauche/droite** |
| Mascottes, accessoires, thèmes, partage QR, favoris, recherche, `build.py`, tests Playwright, CI GitHub | Accessoires taekwondo (dobok, ceinture), nouveau nom/icône, nouveau QR |

**Ce qui disparaît** : objectif « corps tracé » (sèche, pesée hebdo, masse grasse, protéines), choix d'objectif `GOALS` (remplacé par un seul programme taekwondo), carte du corps par muscle (remplacée par un tableau des **qualités** : explosivité, force, gainage, souplesse, équilibre, cardio, technique), exercices du haut du corps sans intérêt taekwondo (curls, shrugs, kickbacks…, on ne garde que pompes et gainage pour le haut).

**Séparation technique d'avec Coachy**
- Atelier : nouveau dossier **`/home/claude/coachy-tkd/`**, copie de `sport-xp` (sans `dev/out/`). `sport-xp` (Coachy v3.1) n'est plus modifié sauf demande de Jonas.
- GitHub : **nouveau dépôt** créé par Jonas (proposition `jonas971/coachy-taekwondo`, public pour le QR), avec sa propre CI et ses releases (`CoachyTaekwondo.apk`).
- Android : nouvel **`applicationId` `com.coachy.taekwondo`** (les deux applis coexistent sur le téléphone). On garde `namespace = "com.sportxp.app"` pour ne pas déplacer les fichiers Kotlin (moins de risque de compilation sans SDK). Nouvelle clé de signature propre au projet, `versionName` 1.0.
- Données : nouvelle clé de stockage `coachy-tkd-v1` (aucune reprise des données Coachy).
- Simulation : nouvel artifact « Coachy Taekwondo – Simulation » (l'artifact Coachy reste intact).
- Moteur 3D copié, pas partagé : une correction du moteur doit être reportée à la main dans l'autre projet (accepté, Coachy est figé).

#### 2.2 Lots (dans l'ordre)
Chaque lot suit le cycle chercheur → codeur → vérificateur → publication de la simulation → retour de Jonas. « Simulation » = artifact de Coachy Taekwondo. Les dosages viennent des fiches de recherche (`taekwondo.md` §1.3, `coups-de-pied-complexes.md` §3.3) ; chaque conseil affiché garde sa source dans le code (commentaire) ou dans une fiche.

---

##### Lot 1 — Nouvelle appli + profil pratiquant + préparation physique sans sauts
**But** : avoir dès la première session une appli séparée qui donne à Jonas, chaque jour, une séance de préparation physique taekwondo adaptée à son profil et à ses jours de club.

**Ce que voit l'utilisateur**
- Nouvel écran d'accueil « Coachy Taekwondo », même coach et même jeu.
- Présentation guidée : coach, sexe, âge (taille et poids retirés le 15/12/2026), puis **ma ceinture** (liste blanche → noire, 10 keup + dan, mention « choisis la couleur la plus proche »), **jambe forte** (gauche / droite / je ne sais pas), **sol** (tapis ou tatami / parquet ou lino / carrelage ou béton / herbe), **espace** (je peux tendre la jambe en tournant sur moi : oui / non), **jours de club**, jours de séance à la maison.
- Semaine type : 2 séances **« Force & gainage »** (familles E + F, ~25 min) à au moins 48 h d'écart, et des séances courtes **« Mobilité & équilibre »** (familles G + H, ~10-12 min) les autres jours choisis. Chaque séance commence par l'**échauffement dynamique** de 5-8 min et finit par 3-4 **étirements tenus** 20-30 s (adducteurs, ischios, fléchisseurs de hanche, fessiers/piriforme, soléaire).
- Exercices faits **côté faible d'abord** quand ils sont unilatéraux (ex. « Fente bulgare — jambe gauche d'abord »).
- Les jours de club : bouton « J'ai fait mon entraînement au club » qui valide la journée (XP, série) ; pas de rappel ce jour-là.
- Tableau des **qualités** (barres par qualité travaillée dans la semaine) à la place de la carte des muscles.
- Message clair : « Pas de sauts pour l'instant : ils arrivent après 2 semaines de base » (lot 2).

**Tâches**
- *Chercheur* : finaliser la liste des exercices E, F, G, H et de l'échauffement avec dosages de départ et 2 conseils + 1 erreur fréquente par exercice ; indiquer pour chacun s'il existe déjà dans `ex3d.js` (clé EN) ; rédiger les 3 messages de sécurité du lot (douleur = stop, jamais d'étirement en rebond, échauffement obligatoire). Sortie : `dev/recherche/lot1-exercices.md`.
- *Codeur* : créer `/home/claude/coachy-tkd/` ; renommer (titre, textes, clé `coachy-tkd-v1`) ; remplacer `GOALS`/`SPLITS`/`SESSIONS` par les séances du lot (les **emplacements** de `SESSIONS` deviennent des familles au lieu de muscles, pour réutiliser `workoutFor`, `mdFor`, `P.prog`, `NEXT_EN`) ; ajouter les champs de profil dans `fresh()` **et** les lignes `??=` ; ajouter les exercices (champ `fam` A-J) dans un nouveau fichier de données ; retirer « corps tracé », pesée et carte des muscles de l'interface ; démo 3D quand elle existe, sinon fiche texte (2 conseils + erreur fréquente) marquée « démo animée à venir » ; jours de club dans les rappels ; adapter les tests existants (`tonetest`, `progtest`, `recaptest2`) ou les remplacer.
- *Vérificateur* : tests Playwright adaptés + captures de la présentation, d'une séance de chaque type et d'un jour de club.

**État (15/12/2026)** : réalisé par le codeur dans `/home/claude/coachy-tkd/` (commit « Lot 1 »), 11 critères vérifiés par `dev/tests/lot1test.py` ; en attente du vérificateur et de la publication de la simulation. La fiche `lot1-exercices.md` du chercheur n'existe pas : les exercices viennent directement de `taekwondo.md` et `coups-de-pied-complexes.md` (voir `dev/data/tkd_data.py`).

**Retouches demandées par Jonas (15/12/2026)** : identité visuelle taekwondo (palette ceinture noire / dobok / chung / hong / or, ceinture du profil sur le bandeau, vraies couleurs des ceintures, thèmes taekwondo) ; taille, poids et IMC retirés partout (âge et sexe gardés) ; coach par défaut **Miso le panda roux**, plus Pon le tanuki, Sora le chat léopard et Nami la loutre, tous en dobok avec la ceinture du profil. Reste pour le lot 9 : les icônes Android (`setIcon`, `activity-alias`) sont encore celles des coachs Coachy ; un coach inconnu garde l'icône actuelle.

**Critères d'acceptation**
1. `python3 dev/build.py` dans `/home/claude/coachy-tkd/` construit sans erreur ; le dossier `sport-xp` n'a pas changé (même empreinte des fichiers `dev/` qu'avant le lot).
2. La simulation affiche « Coachy Taekwondo » partout ; aucune mention de « corps tracé », de pesée ou de sèche ; aucun emoji ; tutoiement.
3. Le stockage utilise la clé `coachy-tkd-v1` ; ouvrir Coachy puis Coachy Taekwondo dans le même navigateur ne mélange pas les données.
4. La présentation demande ceinture, jambe forte, sol, espace, jours de club et jours maison ; ces valeurs sont modifiables ensuite dans les réglages et survivent à un rechargement.
5. Sur une semaine simulée avec 4 jours maison et 2 jours de club : exactement 2 séances « Force & gainage », séparées d'au moins 48 h, jamais la veille d'un jour de club si une autre place existe ; les autres jours maison sont « Mobilité & équilibre ».
6. Chaque séance commence par l'échauffement dynamique (5-8 min) et se termine par les étirements tenus ; aucune séance du lot ne contient de saut (squat sauté, sauts groupés, corde à sauter, etc.).
7. Avec « jambe forte = droite », tout exercice unilatéral indique la jambe gauche en premier.
8. Chaque exercice proposé a soit une démo 3D, soit une fiche texte avec 2 conseils et 1 erreur fréquente : aucune démo vide ou cassée.
9. Un jour de club, le bouton « J'ai fait mon entraînement au club » donne de l'XP et compte pour la série ; aucun rappel n'est programmé ce jour-là (vérifié via `buildSchedule()`).
10. Le ressenti Facile deux fois de suite fait monter le dosage ou passer à la version plus dure (ex. fente → fente bulgare), Trop dur deux fois le fait redescendre (test `progtest` adapté).
11. Profil de 55 ans : dosages réduits comme dans `personal()` ; la taille, le poids et l'IMC ne sont ni demandés ni utilisés ; profil de moins de 18 ans : message « volumes adaptés à ton âge » et dosages réduits.

---

##### Réorganisation du 15/12/2026 : le parcours vers les coups sautés devient le cœur de l'appli
Nouvelle orientation de Jonas : l'appli sert **un but**, réussir des coups de pied sautés compliqués : **tornado (dolgae chagui)**, **twio dwit chagui**, **360 crescent** (an chagui tournant sauté, « pop 360 »), puis le **540 au club**. Jonas est ceinture bleue, a **moins de 2 m** de place chez lui (sol non précisé), fait **3 séances maison par semaine** en plus du club.

Ce qui change par rapport au plan d'origine :
- Le **parcours en 7 étapes (0 à 6)** de `dev/recherche/ceintures-noires.md` (« Parcours proposé ») remplace les 6 échelles de l'ancien lot 5 et arrive **dès le lot 2**. Chaque étape a des exercices **maison** (adaptés à moins de 2 m), des exercices **« au club »** et des **critères de passage** (souvent filmés).
- La **préparation physique sert le parcours** : chaque séance maison prépare l'étape en cours ; priorité au **gainage rotatif** (la science le place avant la souplesse pour les coups tournés, Li 2025), à la **plyométrie sur place** et à la **souplesse active** (montées de jambe 3 directions × 12, Kurz).
- **Sauts sur place seulement si le sol amortit** (tapis, tatami, herbe) ; sinon (parquet, carrelage, « je ne sais pas ») l'appli propose une **variante sans impact** du même exercice. Jamais de bond en longueur ni de saut en contrebas à la maison.
- Étiquette **« au club »** sur tout ce qui demande élan, course, saut en longueur, pao, sac, partenaire, tapis épais ou geste sauté-tourné complet : visible, expliqué, mais **jamais de séance, de minuteur ni d'XP** pour le faire à la maison.
- **« Demande à ton prof »** sur chaque point où les instructeurs ne sont pas d'accord (`ceintures-noires.md` §3.2) : bras, élan dans le tornado, point de départ du tornado, hauteur du saut, apprendre seul en vidéo.
- **Checklist vidéo par coup** (consensus §3.1 et « Règles transversales ») et **démos 3D** avec **test du moteur sur les coups sautés** avant d'animer les coups complets.
- Anciens lots 2 à 9 : gardés mais réordonnés et redécoupés ci-dessous. Les anciens numéros ne sont plus utilisés.

| Lot | Contenu (une ligne) | Ancien lot |
|---|---|---|
| 1 | Nouvelle appli, profil pratiquant, préparation physique sans sauts (**fait**) | 1 |
| 2 | **Mon parcours** : les 7 étapes, maison / « au club », critères de passage à cocher, « demande à ton prof », carte « Mon but » à l'accueil | 5 (en partie) |
| 3 | **Séances au service de l'étape** : bloc technique de l'étape en début de séance + préparation physique ciblée (gainage rotatif, souplesse active) + imagerie | 1, 5 |
| 4 | **Checklist vidéo par coup** (« Filme-toi » sans vidéo dans l'appli) reliée aux critères de passage | 8 (étape 1) |
| 5 | **Sauts sur place** (étape 2) : plyométrie et sauts tournés 90° → 360°, règle du sol, questionnaire, contacts, 48 h | 2 |
| 6 | **Démos 3D** des gestes des étapes 0-2 + **test du moteur sur les coups sautés** | 4 |
| 7 | **Démos 3D des coups sautés** des étapes 3-5 (selon le test), mode « décomposer », 540 en positions figées | 7 |
| 8 | « Filme-toi » étape 2 : ta vidéo à côté de la démo 3D, au ralenti, rien n'est envoyé | 8 (étape 2) |
| 9 | Rounds de cardio (famille J) avec les coups déjà validés | 3 |
| 10 | Jeu adapté : barrettes virtuelles, badges d'étape, bilan du dimanche | 6 |
| 11 | Appli Android séparée (peut être avancé à tout moment) | 9 |

---

##### Lot 2 — Mon parcours vers les coups sautés (prochain lot, une session)
**But** : que Jonas voie tout de suite **où il en est** sur le chemin du tornado, du twio dwit et du 360 crescent, **ce qu'il fait à la maison et ce qui se fait au club**, et ce qu'il doit réussir pour passer à l'étape suivante.

**Ce que voit l'utilisateur**
- **Accueil** : une carte **« Mon but »** en haut : « Tornado, twio dwit, 360 crescent (puis le 540, au club) », l'étape en cours (« Étape 0 — Socle ») et le nombre de critères réussis (« 1 sur 4 »). Toucher la carte ouvre le parcours. La séance du jour affiche « Prépare l'étape 0 ».
- **Onglet « Parcours »** (remplace l'onglet « Programme » dans la barre du bas ; la semaine type et le tableau des qualités passent sous le parcours, dans le même onglet) :
  - en tête : « Ces étapes viennent d'instructeurs ceinture noire. Montre-les à ton prof : c'est lui qui a le dernier mot. » ;
  - les **7 étapes** dans l'ordre, chacune avec son nom, les coups qu'elle prépare et son état : **validée**, **en cours**, **fermée** (cadenas) :
    0. Socle — 1. Retournés au sol, bas et lents — 2. Saut, genou d'élan et rotation sans frappe — 3. Sautés sans rotation, bas — 4. Tornado et 360 crescent — 5. Retournés sautés (twio dwit) — 6. Au club seulement (540, cheat 720, butterfly twist).
  - Toucher une étape (même fermée) ouvre sa fiche : objectif en une phrase, **« À la maison »** (exercices, avec lien vers la fiche ou la démo quand l'exercice existe déjà dans l'appli), **« Au club »** (chaque ligne porte l'étiquette « au club »), **« Pour passer à l'étape suivante »** (critères), **« Demande à ton prof »** (si l'étape a un point de désaccord).
- **Critères de passage à cocher** (étape en cours seulement) : un critère qui se fait des deux côtés a une case **gauche** et une case **droite**. Quand tout est coché, le bouton **« Valider l'étape »** s'active : l'étape passe en « validée », la suivante s'ouvre, de l'XP est donnée une seule fois. Les étapes 3 à 5 se valident par **« Validé au club »** (mon prof m'a vu le faire). L'étape 6 n'a aucun critère maison.
  - Étape 0 : 30 s sur une jambe ; 5 demi-squats sur une jambe ; 10 dollyo et 10 huryeo propres sans vaciller ; armé de dwit chagui tenu 3 s, tibia parallèle au sol (tous des deux côtés).
  - Étapes 1 à 5 : critères de la fiche, avec la consigne **« Filme-toi : téléphone de côté, à environ 3 m, à hauteur de hanche ; de face pour la réception »** sur ceux qui se vérifient en vidéo (la checklist détaillée par coup arrive au lot 4).
- **Règle du sol** (étape 2, la seule de ce lot qui contient des sauts, et seulement en description : aucune séance de sauts n'est encore générée) : sol **tapis / tatami / herbe** → les sauts sur place sont listés avec les consignes de réception ; sol **parquet, carrelage ou « je ne sais pas »** → chaque saut est remplacé par sa **variante sans impact** (ex. sauts groupés → montées de genou rapides sans décoller ; saut tourné 180° → pivot 180° sur la plante avec réception tenue 2 s ; squat sauté → squat rapide sur pointes) et un message : « Les sauts sur place demandent un sol qui amortit (tapis, tatami, herbe). Sur ton sol, on garde les versions sans impact. » Ajout de l'option **« Je ne sais pas »** dans le choix du sol (présentation et profil).
- **« Au club »** : tout ce qui demande élan, course ou pas d'élan, saut en longueur, pao, sac, partenaire, tapis épais ou geste sauté-tourné complet porte l'étiquette « au club » et n'a **ni bouton « Commencer », ni minuteur, ni XP**. Rappel en tête des étapes 3 à 6 : « Pas d'élan à la maison : moins de 2 m, c'est trop court. »
- **« Demande à ton prof »** (encadré, les deux avis en une phrase chacun, puis la lecture conseillée) : **bras** (lancer ou serrer → « lance-les au décollage, serre-les pour tourner ») et **hauteur** à l'étape 2 ; **élan** et **point de départ du tornado** (dollyo sauté ou an chagui tournant) à l'étape 4 ; **apprendre seul en vidéo** en tête du parcours.
- Profil de **50 ans et plus** (`noJump`) : à l'étape 2, les sauts sont toujours remplacés par les variantes sans impact, quel que soit le sol ; **moins de 18 ans** : mention « volumes adaptés à ton âge » sur l'étape 2.

**Tâches**
- *Chercheur* : pas de nouvelle recherche (la fiche `ceintures-noires.md` suffit). Fournir au codeur, si besoin, la liste des variantes sans impact (une par saut de l'étape 2) en s'appuyant sur `coups-de-pied-complexes.md` §3.3 et §4.3.
- *Codeur* : données du parcours dans un nouveau fichier `dev/data/parcours.py` (étapes 0-6 : `id`, nom, objectif, coups visés, `home` et `club` — chaque ligne avec `where`, `ex` = id de `tkd_data.py` ou texte, `jump`, `noimpact` —, critères `crit` avec `sides` et `film`, `prof` pour les désaccords, `source` par renvoi à la fiche) injecté au build, avec contrôle au build (ids d'exercices existants, chaque saut a une variante sans impact, aucune ligne « club » sans étiquette) ; état **`P.path = { step, checks, done }`** ajouté dans `fresh()` **et** en ligne `??=` ; onglet « Parcours », fiche d'étape, carte « Mon but », ligne « Prépare l'étape N » sur la séance du jour ; option de sol « Je ne sais pas » (`FLOORS`) ; aucune modification des séances générées.
- *Vérificateur* : `dev/tests/lot2test.py` (critères ci-dessous) + `lot1test.py` relancé ; captures `dev/out/shots/l2_*` : accueil, parcours, fiche étape 0, fiche étape 2 (sol tapis puis sol carrelage), fiche étape 4, fiche étape 6.

**Critères d'acceptation**
1. `python3 dev/build.py` construit sans erreur ; `python3 dev/tests/lot1test.py` réussit toujours ses 11 critères.
2. L'onglet « Parcours » affiche les 7 étapes 0 à 6 dans l'ordre, avec nom, coups visés et état ; un nouveau profil est à l'étape 0 « en cours », les étapes 1 à 6 sont « fermées » mais leurs fiches s'ouvrent en lecture.
3. Chaque fiche des étapes 0 à 5 a les parties « À la maison », « Au club » et « Pour passer à l'étape suivante » ; l'étape 6 n'a que « Au club » (540, cheat 720, butterfly twist, avec prérequis) et aucun critère maison.
4. Toute ligne qui demande élan, course, saut en longueur, pao, sac, partenaire, tapis épais ou coup sauté-tourné complet porte l'étiquette « au club » ; aucune ligne « au club » n'a de bouton « Commencer », de minuteur ni d'XP (contrôle sur les données et sur l'écran).
5. Un critère « des deux côtés » demande les deux cases ; « Valider l'étape » reste inactif tant qu'une case manque ; valider ouvre l'étape suivante et crédite l'XP **une seule fois** (valider, décocher puis revalider ne redonne rien) ; les étapes 3 à 5 se valident par « Validé au club ».
6. Étape 2 avec sol « Tapis ou tatami » ou « Herbe » : les sauts sur place sont listés avec les consignes de réception ; avec « Parquet ou lino », « Carrelage ou béton » ou « Je ne sais pas » : aucun saut, chaque saut est remplacé par sa variante sans impact et le message sur le sol s'affiche. Changer le sol dans le profil met la fiche à jour sans recharger.
7. Profil de 55 ans : étape 2 sans aucun saut, même sur tapis ; profil de 15 ans : mention « volumes adaptés à ton âge ».
8. L'encadré « Demande à ton prof » apparaît pour les bras et la hauteur (étape 2), l'élan et le point de départ du tornado (étape 4) et l'apprentissage seul en vidéo (en tête du parcours), avec les deux avis et la lecture conseillée.
9. Les critères à vérifier en vidéo (étapes 1 à 5) affichent la consigne de placement du téléphone ; la phrase « Montre-les à ton prof » est visible en tête du parcours.
10. L'accueil affiche la carte « Mon but » (3 coups visés + « 540 au club », étape en cours, critères réussis sur total) qui ouvre le parcours ; la séance du jour affiche « Prépare l'étape N ».
11. Le parcours survit à un rechargement ; un ancien état sans `P.path` s'ouvre à l'étape 0 sans erreur dans la console.
12. Aucune séance générée ne contient de saut (critère 6 du lot 1 toujours vrai) ; aucun emoji, tutoiement partout.

---

##### Lot 3 — Séances au service de l'étape
**But** : chaque séance maison fait avancer l'étape en cours : un peu de technique, fraîche, au début, puis la préparation physique qui la sert.

**Ce que voit l'utilisateur**
- Les 3 séances maison de la semaine deviennent : échauffement dynamique → **bloc « Technique de l'étape N »** (8-12 min, gestes bas et lents, 5-8 répétitions par côté, côté faible d'abord) → **préparation physique ciblée** → étirements tenus → **1 min d'imagerie mentale** (texte à lire, yeux fermés).
- Préparation physique : 2 séances « Technique + force & **gainage rotatif** » (E + F, gainage rotatif et anti-rotation en premier) à ≥ 48 h, 1 séance « Technique + **souplesse active** & équilibre » (G + H). Option **« Montées de jambe du matin »** (devant, derrière, côté, 12 chacune, ~3 min ; le côté seulement si l'espace le permet), proposée en plus, sans obligation.
- Nouveaux gestes maison des étapes 0-1 en fiche texte (2 conseils + 1 erreur) : pivot 180° « tête d'abord », dwit chagui lent et bas sans réajuster le pied, dwi huryeo lent jambe basse, crochet avant avec petits sautillés, positions au miroir. Avec « espace = non » : jambe pas complètement tendue et rappel « vérifie la place derrière toi ».
- Rappel en début de bloc : « Technique d'abord, tant que tu es frais. »

**Tâches** : *chercheur* : dosages et textes des nouveaux gestes (étapes 0-2), texte d'imagerie (`ceintures-noires.md` §2.11, `coups-de-pied-complexes.md` §5) → `dev/recherche/lot3-technique.md`. *Codeur* : gestes dans `tkd_data.py` (famille I), `workoutFor()` construit le bloc technique depuis `P.path.step`, séances renommées, option du matin. *Vérificateur* : `lot3test.py`, captures.

**Critères d'acceptation**
1. Chaque séance maison contient, dans cet ordre : échauffement, bloc technique de l'étape en cours (8 à 12 min, 5 à 8 répétitions par côté), préparation physique, étirements, imagerie (1 min).
2. Changer d'étape (validation au lot 2) change le contenu du bloc technique dès la séance suivante.
3. Sur une semaine de 3 jours maison : 2 séances avec gainage rotatif placé avant les autres exercices de gainage, à ≥ 48 h, et 1 séance souplesse active & équilibre.
4. Aucun exercice « au club » et aucun saut dans les séances du lot.
5. L'option du matin propose 3 × 12 montées de jambe, sans compter comme séance obligatoire ; « espace = non » retire les montées sur le côté.
6. Avec « jambe forte = droite », tout geste technique commence par la jambe gauche.

---

##### Lot 4 — Checklist vidéo par coup (« Filme-toi », sans vidéo dans l'appli)
**But** : corriger son geste soi-même avec la vidéo, qui est le retour le plus efficace après le prof (Ericksen 2013), et en faire la preuve des critères de passage.

**Ce que voit l'utilisateur**
- Sur chaque geste technique et chaque critère « filmé » : bouton **« Filme-toi »** : où poser le téléphone, puis une **checklist de 4 à 6 points propre au coup**, tirée du consensus : tête avant le tronc ; talon d'appui vers la cible ; tronc vertical ; genou d'élan haut et devant ; bras serrés pendant la rotation ; rotation serrée ; hanche qui tourne vraiment (le tornado ne doit pas devenir un croissant) ; réception fléchie, genou dans l'axe, garde remise.
- On filme avec l'appareil photo du téléphone, on revoit, on coche ; chaque essai est gardé avec la date dans l'historique du coup.
- Un critère filmé de l'étape en cours se coche automatiquement quand une checklist complète est enregistrée pour ce coup et ce côté.

**Tâches** : *chercheur* : checklists par coup (étapes 1 à 5) → `dev/recherche/lot4-checklists.md`. *Codeur* : écran checklist, historique (`P.videoChecks` dans `fresh()` et `??=`), lien avec `P.path.checks`. *Vérificateur* : `lot4test.py`, captures.

**Critères d'acceptation**
1. Chaque coup des étapes 1 à 5 a une checklist de 4 à 6 points et la consigne de placement du téléphone.
2. Les checklists sont enregistrées avec date, coup et côté, et visibles dans l'historique.
3. Une checklist complète coche le critère filmé correspondant (bon coup, bon côté) ; une checklist incomplète ne le coche pas.
4. Le texte dit que la vidéo reste dans ton téléphone et que l'appli ne la voit pas.

---

##### Lot 5 — Sauts sur place (étape 2) : plyométrie et sauts tournés
**But** : construire la détente et la rotation dont les coups sautés ont besoin, sur place, avec des garde-fous stricts.

**Ce que voit l'utilisateur**
- Débloqué par la **validation de l'étape 0** (remplace « après 2 semaines » du lot 1) ; une séance de la semaine commence par un bloc **« Sauts sur place »** juste après l'échauffement : sauts groupés, squats sautés, sauts sur une jambe, changements de jambe sautés, genou d'élan avec bras lancés puis serrés, « aerostep » bas, sauts tournés **90° → 180° → 270° → 360°** dans les deux sens (réception tenue 2 s).
- **Règle du sol** : tapis, tatami ou herbe → sauts ; parquet, carrelage, « je ne sais pas » → variantes sans impact (même bloc, mêmes qualités).
- Avant le bloc, 3 questions : sol qui amortit et sec ? place dégagée et plafond assez haut ? pas de douleur ni de grosse fatigue ? Un « non » → variantes sans impact, la séance compte quand même.
- Compteur de **contacts** (40 au départ, +10 au plus par séance, plafond 80), **48 h** entre deux séances de sauts, pas la veille ni le lendemain d'un club « avec sauts » (option du profil). Consignes de réception visibles sur chaque saut ; message sur le vertige.

**Tâches** : *chercheur* : liste et dosages A-C sur place, variantes sans impact, texte des 3 questions → `dev/recherche/lot5-sauts.md`. *Codeur* : déblocage, bloc, questionnaire, contacts, règle des 48 h, progression des degrés par ressenti. *Vérificateur* : `lot5test.py`, captures.

**Critères d'acceptation**
1. Tant que l'étape 0 n'est pas validée, aucune séance ne contient de saut.
2. Avec un sol non amorti ou « je ne sais pas », ou un « non » au questionnaire, aucun saut : chaque saut est remplacé par sa variante sans impact, la séance reste valable pour l'XP et la série.
3. Les sauts sont toujours juste après l'échauffement ; aucun bond en longueur ni saut en contrebas n'existe dans l'appli.
4. Contacts : somme des sauts de la séance, ≤ 80, pas plus de +10 d'une séance de sauts à la suivante.
5. Deux séances de sauts jamais à moins de 48 h ; jamais la veille ni le lendemain d'un club marqué « avec sauts ».
6. Les sauts tournés passent au cran suivant (90 → 180 → 270 → 360) seulement après 2 ressentis « Facile » ou « Juste bien », et sont proposés dans les deux sens.
7. Profil de 50 ans et plus : aucun saut ; moins de 18 ans : pas de sauts sur une jambe enchaînés.

---

##### Lot 6 — Démos 3D des gestes des étapes 0 à 2 + test du moteur sur les coups sautés
**But** : voir les gestes de base en 3D, et savoir avant d'aller plus loin ce que le moteur peut montrer des coups sautés.

**Ce que voit l'utilisateur**
- Démos 3D de : garde, pivot 180° tête d'abord, dollyo, huryeo, an chagui, yeop, dwit chagui (bas), dwi huryeo (bas), armé de dwit tenu, saut tourné 360° sans frappe, tornado « marché » sans saut.
- Boutons **vitesse** (normale / lente / très lente), **vue** (côté / face / diagonale), **jambe** (gauche / droite, faible par défaut). Lecture garde → coup → garde en boucle, sans marche arrière.

**Tâches** : *chercheur* : positions clés en angles (4 à 6 par geste). *Codeur* : mouvements dans `ex3d.js`, pivot du pied d'appui, réglages, planche des coups. **Test moteur obligatoire** : (a) jambe tendue à la verticale (naeryo) : peau de la hanche ? (b) tour de 360° sur un pied ; (c) corps en l'air qui monte et redescend jambes repliées ; (d) tornado bas complet en essai. Compte rendu dans `dev/recherche/3d-faisabilite.md` : faisable / faisable avec limite / pas faisable, par coup sauté visé. *Vérificateur* : planche homme et femme, contrôle visuel, test des boutons.

**Critères d'acceptation**
1. Les 11 démos s'affichent pour les deux corps, sans erreur dans la console, et sont reliées à leur ligne du parcours.
2. Chaque geste se lit garde → coup → garde, puis recommence, sans marche arrière.
3. Vitesse ÷ 2 puis ÷ 4 ; la vue change l'angle ; le bouton jambe donne le miroir exact (captures).
4. Le pied d'appui tourne d'au moins 90° dans dollyo, yeop, dwit et dwi huryeo ; le saut tourné fait 360° (± 15°) sans pied sous le sol.
5. `3d-faisabilite.md` existe avec captures et une conclusion par coup visé (tornado, twio dwit, 360 crescent, twio ap / dollyo) ; elle décide du contenu du lot 7.

---

##### Lot 7 — Démos 3D des coups sautés (étapes 3 à 5)
**But** : montrer les coups que Jonas vise, dans la limite fixée par le test du lot 6.

**Ce que voit l'utilisateur**
- Selon le test : twio ap et twio dollyo bas, **tornado bas**, **360 crescent bas**, **twio dwit** ; sinon positions clés figées. Option **« décomposer »** : arrêt sur chaque position clé nommée (élan, décollage, rotation, frappe, réception).
- **540** : positions clés figées seulement, étiquette « au club », aucune animation.

**Tâches** : *chercheur* : positions clés de chaque coup sauté. *Codeur* : animations (corps en l'air, rotation), mode décomposer, repli prévu au lot 6. *Vérificateur* : planche, contrôle sol / jambe de réception / degrés.

**Critères d'acceptation**
1. Chaque démo retenue s'affiche pour les deux corps ; le corps quitte le sol et s'y repose sans pied sous le sol.
2. La rotation fait les degrés annoncés (± 15°) ; la réception se fait sur la jambe indiquée (jambe d'élan pour le tornado).
3. « Décomposer » s'arrête sur chaque position clé avec son nom.
4. Le 540 n'existe qu'en positions figées avec « au club ».
5. Chaque démo est rattachée à sa ligne du parcours (étapes 3 à 5).

---

##### Lot 8 — « Filme-toi » étape 2 : ta vidéo à côté de la démo 3D
**But** : comparer son geste à la démo, au ralenti, sans rien envoyer.
**Ce que voit l'utilisateur** : depuis la checklist d'un coup, « Choisir ma vidéo » ; elle se lit à côté de la démo 3D, avec ralenti.
**Tâches** : *codeur* : `<input type="file" accept="video/*">` dans la simulation ; dans l'APK, sélecteur de fichiers (`onShowFileChooser` dans `MainActivity.kt`). *Vérificateur* : lecture d'une vidéo de test, onglet réseau.
**Critères d'acceptation**
1. Une vidéo choisie se lit à côté de la démo 3D du même coup, avec ralenti.
2. Aucune requête réseau n'envoie la vidéo ; le texte dit qu'elle reste dans le téléphone.

---

##### Lot 9 — Rounds de cardio (famille J)
**But** : un cardio par à-coups qui ressemble au combat, avec les coups déjà validés dans le parcours.
**Ce que voit l'utilisateur** : séance « Rounds » (3 × 60 s, 60 s de repos, efforts de 4 à 10 s annoncés avec bip et vibration, rapport 1:7 → 1:4 puis rounds de 90 et 120 s) ; grand minuteur lisible de loin.
**Tâches** : *chercheur* : formats et actions → `dev/recherche/lot9-rounds.md`. *Codeur* : mode rounds du lecteur. *Vérificateur* : minuteur en horloge virtuelle.
**Critères d'acceptation**
1. Première séance : 3 rounds de 60 s, 60 s de repos, rapport 1:7 (± 1 s).
2. Chaque effort déclenche son et vibration et affiche l'action ; fin de round annoncée 3 s avant.
3. Deux « Facile » font passer au rapport suivant puis allongent les rounds ; « Trop dur » revient d'un cran.
4. Jamais le même jour qu'un bloc de sauts ; aucune annonce de coup non validé dans le parcours ni de coup sauté-tourné.

---

##### Lot 10 — Jeu adapté au taekwondo
**But** : un habillage motivant, sans confusion avec les vrais grades.
**Ce que voit l'utilisateur** : barrettes virtuelles Coachy (mention « pas un grade officiel »), titres de niveau taekwondo, accessoires (protège-tibias, pao), **badge par étape validée** et par « Validé au club », bilan du dimanche avec étape en cours, critères cochés, contacts de sauts, jours de club.
**Tâches** : *chercheur* : 8-10 conseils de repos sourcés, vocabulaire coréen de base. *Codeur* : `LEVEL_REWARDS`, `levelTitle`, badges, bilan. *Vérificateur* : captures niveaux 1, 5, 10, 20, bilan, badges.
**Critères d'acceptation**
1. La ceinture du profil ne change jamais toute seule ; aucune couleur de ceinture n'est « gagnée » par le jeu.
2. « Pas un grade officiel » visible sur l'écran des niveaux et à chaque passage de niveau.
3. Chaque étape validée donne un badge visible dans le profil.
4. Le bilan du dimanche affiche l'étape en cours, les critères cochés et les contacts de sauts de la semaine.

---

##### Lot 11 — Appli Android séparée (peut être avancé à tout moment)
**But** : installer Coachy Taekwondo à côté de Coachy.
**Tâches** : *codeur* : `applicationId` `com.coachy.taekwondo`, nom, icône (les icônes des coachs sont encore celles de Coachy), nouvelle clé, workflow qui publie `CoachyTaekwondo.apk`, `versionCode` 1 / `versionName` 1.0, zip pour le nouveau dépôt. *Vérificateur* : build CI vert, installation à côté de Coachy.
**Critères d'acceptation**
1. L'APK s'installe sans désinstaller Coachy ; données séparées.
2. Le QR code mène à la dernière release du nouveau dépôt.
3. Une mise à jour par-dessus garde les données.
4. Les rappels ne sonnent pas les jours de club ni pendant les indisponibilités.

---

#### 2.3 Questions pour Jonas (15/12/2026, après la nouvelle orientation)
Les anciennes questions 1, 3, 4 et 5 ont leur réponse (nom, ceinture bleue, 3 séances maison, coups visés). Les questions 2 (dépôt GitHub) et 6 (barrettes) attendent les lots 10 et 11.
1. **Ton sol à la maison** : sur quoi t'entraînes-tu (tapis, parquet, carrelage…) ? As-tu ou peux-tu avoir un tapis ?
   *Conseil* : sans sol qui amortit, l'appli garde les versions sans impact et les sauts restent au club. Un tapis puzzle en mousse d'environ 2 cm (quelques dalles, sur moins de 2 m × 2 m) suffit pour les sauts sur place du lot 5.
2. **Ton prof** : accepterait-il de regarder le parcours (7 étapes) et de te dire « validé » pour les étapes 3 à 5 ? Et sur les points de désaccord (bras, élan et départ du tornado), que t'apprend-il ?
   *Conseil* : oui, montre-lui l'onglet Parcours : ce qu'il enseigne passe avant l'appli, et on adaptera les textes à sa façon de faire.
3. **Par où commencer** : tu es ceinture bleue et tu réussis sans doute déjà une partie du socle. Veux-tu commencer à l'étape 0 et cocher tout de suite ce que tu réussis, ou choisir toi-même ton étape de départ ?
   *Conseil* : commencer à l'étape 0 et cocher les critères que tu réussis déjà : tu peux la valider dès ta première séance, et on est sûrs que les bases sont là avant les sauts.

#### 2.4 Risques et parades
| Risque | Parade |
|---|---|
| **Démos 3D des coups sautés** trop difficiles (corps en l'air, rotation 360°+, jambes hautes qui déforment la peau) | Test moteur au lot 6, avant le lot 7 ; repli : positions clés figées + « décomposer » + texte ; 540 jamais animé. Le parcours (lots 2-5) ne dépend pas de la 3D : il marche avec des fiches texte. |
| **Blessure à la maison** (réception, genou de pivot, ischios à froid, sol glissant, plafond, vertige) | Sauts seulement sur sol qui amortit, après l'étape 0 validée, questionnaire, plafond de contacts, 48 h ; étiquette « au club » sans séance ni XP ; pas d'élan à la maison ; garde-fous d'âge ; douleur = stop. |
| **Contenu non validé** (parcours = consensus d'instructeurs, peu de grades vérifiés, vidéos non vues) | « Montre-les à ton prof », « Demande à ton prof » sur les désaccords, validation des étapes 3-5 « au club », question 2. |
| **Auto-validation trop facile** (cocher sans réussir) | Critères filmés et checklist vidéo (lot 4) ; étapes 3-5 validées par le prof ; pas de pénalité, mais les sauts ne s'ouvrent qu'après l'étape 0. |
| **Surcharge avec le club** | Jours de club dans le planning ; option club « avec sauts » ; ressenti « Trop dur » qui réduit le volume. |
| **Lots trop gros** | Lot 2 sans nouvelle séance ni 3D (données + un écran) ; chaque lot suivant ajoute une seule brique. |
| **Deux projets à maintenir** (moteur 3D copié) | Coachy figé en v3.1 ; toute correction du moteur notée dans `CLAUDE.md` des deux projets. |
| **Confusion avec un vrai grade** | Barrettes virtuelles, mention « pas un grade officiel », ceinture modifiable seulement par l'utilisateur. |

### Étape 3 — Réalisation
Lot 1 fait. **Prochain : lot 2 (Mon parcours)**, faisable en une session sans attendre les réponses (le choix « Je ne sais pas » couvre le sol inconnu). Les réponses aux questions 1 et 2 sont utiles avant le lot 5 (sauts) et le lot 7 (coups sautés). Le test moteur du lot 6 peut être lancé plus tôt par le codeur s'il reste du temps : il ne touche pas l'interface. Le lot 11 (APK) peut être avancé à tout moment.

## Idées en attente
- Pas quotidiens, case protéines, tour de taille et photos, défis de la semaine
- Version iPhone en web app (GitHub Pages)
- Serveur de notifications pour l'iPhone
- Coachy Taekwondo : vocabulaire coréen avec prononciation, poomsae (Taegeuk) en 3D, défis entre amis du club, twio yeop / twio naeryo / doubles sautés comme parcours secondaires, 720 et butterfly twist détaillés (club)

### Réponses de Jonas (15/12/2026)
- Nom : **Coachy Taekwondo** (« Coachy TKD » sous l'icône).
- Ceinture actuelle : **bleue** ; grille courante 10 keup acceptée.
- Séances maison : **3 par semaine** en plus du club. Jours de club non précisés : on les choisit dans la présentation (réglables ensuite).
- Espace maison : **moins de 2 m**, sol non précisé. Conséquence : pas de coups sautés ni tournés complets à la maison tant que l'espace n'est pas suffisant ; l'appli propose des variantes sur place (pivots, sauts verticaux sans déplacement si le sol amortit) et renvoie le reste au club.
- Nouvelle orientation : l'appli est tournée vers **réussir des coups de pied sautés compliqués** : tornado, twio dwit, 360 crescent, puis 540 au club. Coups prioritaires = ces quatre-là (répond à l'ancienne question 5).

## Reprise du 21/12/2026 (atelier perdu)
L'atelier du 15-16/12 a été effacé (rien n'était sur GitHub). Le projet est **reconstruit depuis la simulation publiée** (version 1797425753-4b32, lots 1, 2, 2b et corrections inclus) :
- `dev/app.html` = la simulation, avec `/*BODY3D*/`, `/*D3*/` et `<!--PANEL-->` ; `dev/build.py` la reconstruit à l'identique (vérifié octet pour octet).
- Données du parcours et des exercices : maintenant **directement dans `dev/app.html`** (les fichiers Python `parcours.py`, `tkd_data.py` et leurs contrôles au build sont perdus).
- Moteur 3D des exercices : seulement le **bundle minifié** `dev/3d/legacy_d3.js` (sources `demo3d.js`/`ex3d.js` finales perdues ; versions anciennes gardées en `*_v1_reference.js`).
- Perdus : historique git, tests (`lot1test`, `lot2test`, `lot2btest`, `termtest`, `mascotsheet`), fiches `taekwondo.md`, `coups-de-pied-complexes.md`, `ceintures-noires.md` (leurs conclusions sont dans le parcours de l'appli et dans ce fichier). `terminologie-fftda.md` réécrite.
- Coque Android reprise du dépôt public `jonas971/sport-xp` (à renommer au lot 11).
- **Sauvegarde GitHub : `jonas971/coachy-taekwondo` (créé par Jonas le 21/12/2026), poussé directement depuis l'atelier** (`git push origin main`). Pousser après chaque lot.

### Réponses de Jonas (16/12) rappel
Prof d'accord pour valider les étapes ; sols tapis + moquette ; buts au choix ; bilan de départ + vérification à trois niveaux (lot 2b fait).

### Réponses de Jonas (21/12/2026)
- Le prof **ne sera pas filmé** : on s'inspire de **vidéos en ligne** comme exemples.
- Priorité : **démos 3D correctes** pour apprendre les coups (lot « 3D coups de pied », remonté avant les autres).

### Lot 3D-1 « Visualiseur des coups de pied » (21/12/2026) — fait
Garde, Tuit tchagui, Tolyo tchagui, calés sur `cinematique-coups.md`. Bouton « Voir le coup en 3D » dans les fiches d'étape. Reste : Momdolyo, Furyeu, 360 tolyo, Tuyo tuit, Tuyo tolyo, 360 crescent ; dobok à la place du short ; questions au prof (regard du Tuit, 360 crescent an/bakat, réception du Tuyo tuit).

### Lot 3D-2 « Éducatifs des figures en 3D » (demande de Jonas, 21/12/2026) — fait
Jonas : « je n'ai pas vu tes modèles 3D » et « ce serait bien de faire des exercices spécifiques pour les figures, avec modèle 3D ».
1. **3D visible partout** : entrée « Coups en 3D » sur Aujourd'hui (carte sous « Mon but ») et en haut de l'onglet Parcours, qui ouvre le visualiseur sur le coup de l'étape en cours ; bouton 3D sur chaque coup et chaque éducatif qui en a un (fiches d'étape, bibliothèque, lecteur de séance).
2. **Éducatifs par étape** (exercices spécifiques aux figures, tirés du parcours et des fiches ceintures noires / cinématique) animés avec le moteur `dev/3d/kick/` : pour chaque étape 0 à 5, 3 à 5 éducatifs, par exemple armé tenu sur la plante, pivot 180° avec regard, Tuit tchagui lent décomposé contre un appui (chaise ou mur), montée de genou d'élan + changement de jambe, saut sur place avec 180° puis 360° sans frappe (première utilisation de la phase aérienne), réception jambes fléchies en garde. Chaque éducatif : 3D en boucle avec phases et consigne, dosage (séries × répétitions par côté, côté faible d'abord), sécurité (sol tapis pour les sauts, pivots sur tapis si moquette, rien avec élan), critère de réussite relié à l'auto-test de l'étape.
3. **Séance Technique** : la séance du jour commence par un bloc « Technique de ton étape » (après l'échauffement, 8 à 12 min) qui enchaîne 2 ou 3 éducatifs de l'étape en cours, avec la 3D dans le lecteur ; les critères « à vérifier » sont proposés à la fin du bloc.
Critères : (a) depuis Aujourd'hui, la 3D est à un toucher ; (b) chaque étape 0-5 a au moins 3 éducatifs dont au moins 2 avec 3D ; (c) le lecteur de séance montre la 3D de l'éducatif en cours ; (d) aucun saut si le sol n'amortit pas (variante sans impact) ; (e) planches 3D relues sans pied d'appui qui glisse ni corps sous le sol, réception du saut 360° stable ; (f) noms FFTDA, français sans emojis, console sans erreur.
**Réalisé (21/12/2026)** : `dev/3d/kick/drills.js` (11 éducatifs animés + Momdolyo tchagui, même format que `kicks.js`), données `EDU` dans `dev/app.html` (21 éducatifs, 3 ou 4 par étape 0-5, dosage par côté, variante sans impact pour chaque saut, critère de réussite relié à un auto-test). Carte « Coups en 3D » (Aujourd'hui et Parcours), partie « Éducatifs de l'étape » dans les fiches, groupe « Coups et éducatifs 3D » dans la bibliothèque, bloc « Technique de ton étape » (8-12 min) après l'échauffement avec la 3D en boucle dans le lecteur et l'auto-test proposé à la fin du bloc. Tests : `kicktest.py` (15 animations, phase aérienne, réception), `lot3d2test.py` (a)-(f). Aucun nouvel état persistant.
Écarts et limites : Momdolyo à hauteur de ventre, impact à −282° de lacet (au lieu de −180/−200 dans la fiche) pour que le talon arrive sur la ligne de la cible ; fond de sol identique (tatami) quel que soit le sol réel ; pas de chaise ni de mur dans la scène ; sauts 180/360 depuis les pieds parallèles (pas depuis la garde) ; sans 3D : équilibre, positions au miroir, sauts groupés, Ap tchagui sur la pointe, 360 tolyo tchagui « marché ». Reste : Furyeu, 360 tolyo, Tuyo tuit, Tuyo tolyo, 360 crescent ; plafond de contacts de sauts (lot 5).

### Lot Corée « Sources coréennes dans l'appli » (23/12/2026) — fait
Demande de Jonas (22/12) : des sources de Corée, d'où vient le taekwondo. Fiche : `dev/recherche/sources-coree.md`.
1. **Sources** : sources coréennes ajoutées aux `src` des éducatifs (affichées maintenant sous chaque éducatif : « D'après : … ») et aux sources des étapes 0, 1, 2, 4, 5, 6 : Eom 2021 (manuel Kukkiwon 2005), Taekwondobase 2026 (« les yeux d'abord, le pied ensuite », d'après Kukkiwon et KTA), Lee 2007, Kim 2011, Hwang 2015, Lee 2020, Ryu 2020, Yu 2020, Park 2024, Park 2021, Kang 2021, Son 2015, Lee et Song 2019, Kang 2013. Une variante sans impact n'affiche que sa propre source (pas celle du saut).
2. **Hangeul** (§1 de la fiche) : table `KO` dans `app.html`, en petit après le nom FFTDA dans les fiches d'étape et les boutons 3D ; champ `ko` dans `kicks.js`/`drills.js`, affiché dans le titre du visualiseur. Pas de hangeul pour « 360 crescent » (aucun nom coréen vérifié) ni pour les coups absents du tableau (Furyeu, Tuyo ap, Tuyo yop).
3. **Regard du Tuit tchagui** : tranché (par-dessus l'épaule). La question n'était pas dans les « Demande à ton prof » de l'appli (seulement dans `cinematique-coups.md`) : elle est affichée comme « Question tranchée » dans la fiche de l'étape 1 (`PATH[1].settled`, `settledBox()`), avec les sources ; consigne de phase du Tuit 3D : « les yeux d'abord, le pied ensuite ».
4. **Tolyo** : remarque (`aside`) sur e0_arme_tolyo et e3_tolyo : manuel Kukkiwon 1993 = genou sur le côté (ancienne norme), 2005 = vers l'avant.
5. **540** : note de l'étape 6 : le 540 de l'appli = 540도 돌개차기 ; en Corée « 540 » = souvent 540도 뒤후려차기. « Demande à ton prof » ajoutés : 360 crescent an ou bakat (étape 4), jambe de réception du Tuyo tuit tchagui (étape 5).
6. **Nouveaux éducatifs** (EDU) : `e1_sautille_tolyo` (rebonds sur place puis Tolyo tchagui jambe arrière, 3D `d_sautille_tolyo`, saut minuscule → variante talons levés sans décoller, même 3D), `e1_momdolyo_cible` (Momdolyo lent vers un coussin, 3D `momdolyo`, 2 × 5), `e2_reception` (réception en garde pieds tournés, fiche texte, variante sans impact : descente en garde sur la pointe). Sautillé placé à l'étape 1 (pas de saut avant l'étape 0 validée).
7. **Préparation physique** (EXERCISES, fiches texte) : `calftib` mollets et relevés de pointe (E), `glutemed` abduction couché (E) → `latwalk` marche latérale accroupie (E), `kcore` circuit de gainage coréen (F, 10 × 12 s en boucle sur 4 positions, dosage fixe `fixed`/`amt` non modifié par le niveau, une série par tour).
8. **Consignes** : « pied d'appui relâché » (Tuit lent, Tuyo tuit, Momdolyo), « descends avant de sauter » (genou d'élan, sauts tournés, changement de jambe), « le tronc fait tourner » (pivot 180°, tour sur la plante, Momdolyo).
9. **Momdolyo 3D** : impact à −232 de lacet (avant −282), pied d'appui −198 (talon à 18° de la cible au lieu de 56°). La proposition de la fiche (hanche 0-20 de flexion) a été essayée : à −232 le talon passe 30 à 60 cm à côté de la ligne de la cible. Gardé : hanche en **extension −40**, abduction 42, bassin basculé +28 en avant et +20 sur le côté (tronc incliné ≈ 35°). Talon sur la ligne de la cible à l'impact, à ≈ 1 m.
Tests : `kicktest.py` (17 animations), `lot3d2test.py` passent sans modification.

### Lot 3D-3 « Figures avancées en 3D » (demande de Jonas, 23/12/2026 : « il y a des simus pour les mouvements genre 540 ou 720 ? » → « oui lance »)
Démos 3D complètes (ralenti, phases, vues, gauche/droite) **pour comprendre le geste**, marquées « au club seulement » pour les figures de l'étape 6 : pas de bouton dans les séances maison, pas de minuteur, pas d'XP.
Ordre : 1) **360 tolyo tchagui** (돌개차기, étape 4 ; version « marchée » à la maison déjà prévue, la version sautée complète = au club) ; 2) **540도 돌개차기** (le 540 de l'appli : tornado reçu sur la jambe qui frappe) ; 3) **540도 뒤후려차기** (540 coréen : Momdolyo sauté, un tour et demi) ; 4) **cheat 720** ; 5) **butterfly twist**.
Données : `cinematique-coups.md` (tornado, 540 : vol ~0,6 s, études voisines), `sources-coree.md` (Yoo et al. ISBS 540 dwihuryeochagi : montée du CdM plus rapide et réception plus longue), estimations marquées.
Critères : (a) chaque figure s'ouvre depuis sa fiche d'étape et la carte « Coups en 3D » avec l'étiquette « au club seulement » ; (b) phase aérienne crédible : temps de vol cohérent avec la hauteur, rotation totale juste (360/540/720 ; butterfly = corps horizontal), pied d'impact sur la cible, réception stable sans glissement ; (c) aucun sommet sous le sol, angles dans les limites ; (d) aucune de ces figures (sauf la version marchée du 360) n'entre dans une séance maison ; (e) noms FFTDA + hangeul, sources et estimations visibles ; (f) build, kicktest, lot3d2test passent, console sans erreur.
**Réalisé (23/12/2026)** : `dev/3d/kick/figures.js`, 5 figures en **animation complète** (aucune en positions figées) + `d_360_marche`.
| Figure | Rotation (vérifiée) | Vol | Montée du CdM (g·t²/8) | Réception |
|---|---|---|---|---|
| 360 tolyo tchagui (돌개차기) | 360 de la garde à la réception (impact à 378) | 0,42 s | 22 cm | jambe d'élan |
| 540 (540도 돌개차기) | 540 de la garde à la réception | 0,52 s (est.) | 33 cm | jambe qui frappe, garde inversée |
| 540 momdolyo tchagui (540도 뒤후려차기) | 540 de la garde à la frappe (180 au sol + 360 en l'air [KANG13]) | 0,60 s [KANG13] | 44 cm | jambe d'appel (est.) |
| Cheat 720 | 720 du départ dos à la cible à la frappe (le pas tournant compte, est.) | 0,60 s (est.) | 44 cm | jambe d'appel (est.) |
| Butterfly twist | vrille 360 autour de l'axe du corps, corps à 3-20° de l'horizontale en plein vol [FIG-B457] | 0,54 s (est.) | 36 cm | pied d'appel [FLASH] |
Sans élan (360 tolyo, 540, 540 momdolyo), pas tournant (cheat 720), balayé au sol sans course (butterfly). Pied d'impact à moins de 10 cm de la ligne de la cible, en l'air. Côté : la jambe droite frappe dans les données (360 et 540 écrits en miroir de la fiche §7), bouton Gauche/Droite = miroir.
Intégration : boutons 3D des étapes 4 (360 tolyo) et 6 (540, 540 momdolyo, cheat 720, butterfly twist) avec « au club seulement » et un encart « Démos 3D … : sources » ; carte « Coups en 3D » (onglets marqués « club ») ; dans le visualiseur, étiquette « Au club seulement » et bouton « Sources » (sources + estimations). Aucune figure dans les séances maison ; e4_marche a maintenant sa 3D `d_360_marche` (tout au sol). Moteur : 4e angle du bassin `pel[3]` (vrille), anneau d'appui masqué quand le pied est déjà en l'air. Tests : `kicktest.py` (24 animations, contrôles des figures, planches `k3d_f_*` côté + face + dessus, `k3d_figures_ui.png`), `lot3d2test.py` inchangé, passent ; console sans erreur.
Limites : angles en l'air estimés (aucune étude du tornado, du cheat 720 ni du butterfly twist) ; jambe de réception du 540 momdolyo et du cheat 720 non sourcée ; façon de compter le « 720 » (départ dos à la cible) estimée d'après Wikipédia ; sommet du CdM du 540 momdolyo à 1,50 m = 0,86 × la taille du modèle (1,74 m ; 0,88 mesuré [KANG13]) ; butterfly sans course d'élan et tête moins basse qu'un spécialiste ; pas de hangeul vérifié pour le cheat 720 et le butterfly twist (figures de tricking) ; pas de dobok (short).
**Correction du 23/12/2026 (retour de Jonas : « pour le 540 momdolyo, la jambe est trop droite »)** : `f_540momdolyo` et `momdolyo` refaits avec armé genou plié, extension à côté de la cible, **fouet** (genou déjà plié à 28° à l'impact et qui continue de se plier) puis talon vers la fesse (110-115). Sources : `sources-coree.md`, section « Action de la jambe du Momdolyo et du 540 momdolyo » (namu.wiki 회축, Kim, Kim et Im 2011, Wohlin 1989, Yoo ISBS, Kurz). Rotation 540, vol 0,60 s, talon sur la ligne de la cible (0,3 cm ; 2,3 cm au sol, lacet d'impact −228) inchangés ou vérifiés ; `kicktest.py` contrôle le genou par phase. Planches `dev/out/shots/k3d_540momdolyo_avant_apres.png` et `k3d_momdolyo_avant_apres.png`. Reste : le cheat 720 frappe encore genou tendu.

### Interface simplifiée du 23/12/2026 (retour de Jonas : « il faut beaucoup scroller dans l'application, faudrait plus simple ») — fait
Mesuré en mode appli (`#app`, 360 × 760, profil de Jonas, étape 1, mercredi 18:00) par `dev/tests/scrolltest.py` (`dev/out/scroll.json`, captures `dev/out/shots/ui_*_avant.png` / `ui_*_apres.png`). Pixels à faire défiler, avant → après :
| Écran | Avant | Après |
|---|---|---|
| Aujourd'hui | 1638 (« Commencer » hors écran) | 225 (« Commencer » visible) |
| Parcours | 2773 | 835 |
| Fiches d'étape 0 à 6 (onglet ouvert) | 2885, 4068, 3988, 2000, 3211, 2273, 652 | 328, 902, 652, 223, 376, 286, 47 |
| Exercices | 4555 | 0 (familles repliées) |
| Planning | 241 | 223 (reçoit la semaine type) |
| Profil | 2551 | 336 |
| Lecteur, visualiseur 3D, fin de séance | 0 | 0 |
Changements (`dev/app.html` seulement) :
- **Plein écran dans l'appli** : `body.app` (APK et `#app`) remplit l'écran sans cadre de téléphone ; barres système par `--sat`/`--sab` (déjà envoyées par `MainActivity.pushInsets`, règles perdues à la reconstruction du 21/12).
- Blocs repliables `fold(clé, titre, contenu, ouvert)` : contenu gardé dans la page (`hidden`), état dans `S.fold` (non sauvegardé). Onglets des fiches : `S.stab`/`S.stabK`.
- **Aujourd'hui** : bandeau compact (série, XP et joker sur une ligne ; niveau + récompense suivante dans un seul bouton) ; « Mon but » et « Coups en 3D » sur une ligne chacun ; séance avec « Commencer » sous le titre, sécurité en 2-3 lignes courtes, contenu de la séance replié ; « Prochain coffre » et « Cette semaine » fusionnés en une ligne. Retirés car en double : bouton « Prépare l'étape » (= Mon but), anneau de la semaine (= points du bandeau).
- **Fiches d'étape** : en-tête court (coups, boutons 3D sur une ligne qui défile de côté, but, « pas d'élan » dès l'étape 3), puis onglets Exercices · Maison · Club · Réussir · Sources ; éducatifs ouverts par défaut (sinon Maison, sinon Club ; « À vérifier » ouvre Réussir). Sous chaque éducatif : « Réussi quand, sources » replié ; consignes de sol, d'espace et de réception toujours visibles. Légende des trois niveaux repliée ; sources des démos 3D « au club seulement » dans l'onglet Sources (l'étiquette reste sur les boutons).
- **Parcours** : étapes juste sous « Coups en 3D » ; « Ma semaine type » passe dans l'onglet Planning (« Ma semaine » : plan visible, jours, pourquoi, qualités, matériel, heures occupées repliés).
- **Profil** : chaque réglage sur une ligne avec sa valeur (ceinture, jambe, sol, place, jours de club, séances maison, âge et sexe, coach), réglages rares repliés (rappels, sons et conseils, visite guidée, tout effacer).
- **Exercices** : « Tous » sans recherche = une ligne repliée par famille ; recherche et filtres inchangés.
- **Lecteur** : figure, titres et marges réduits pour tenir à 760 px sans défiler.
- Visite guidée : textes raccourcis, l'étape « exercices » montre « Contenu de la séance ».
Tests : `scrolltest.py` (−40 % au moins sur Aujourd'hui, fiches et Profil, « Commencer » visible, lecteur sans défilement, fonctions toujours présentes) ; `lot3d2test.py` (sélecteur des éducatifs de la fiche : `[data-part="edu"] .pl.edu`) et `kicktest.py` passent avec le moteur 3D du dépôt.

### Corrections 3D du 23/12/2026 (Jonas : « c'est pas mal, corrige tout ce qu'il y a à corriger »)
Revue de toutes les animations (`kicks.js`, `drills.js`, `figures.js`) : genou de la jambe qui frappe par phase, mesuré sur le squelette, comparé aux fiches (`cinematique-coups.md` §2, §4, §7 ; `sources-coree.md`, « Action de la jambe du Momdolyo et du 540 momdolyo »).
| Animation | Ce qui était faux | Ce qui a changé (mesuré) |
|---|---|---|
| Cheat 720 (`f_720`) | jambe d'élan presque tendue : genou 40 à l'ouverture, 6 à l'impact | même action que le 540 momdolyo : tour genou plié 100, ouverture 65, extension 12, **fouet 28 à l'impact** (14 -> 28 -> 76 sur ±0,03 s), talon vers la fesse 115 ; 720°, vol 0,60 s, talon à 1,5 cm de la ligne de la cible (réception décalée de 8 cm), réception inchangée |
| Tolyo tchagui | genou 14 à l'impact (sous 15-30) ; pied d'appui à +122 (talon à 58° de la cible) | genou 18, claquement vérifié (55 -> 18 -> 37 sur ±0,03 s, 72 à +0,06 s), ré-armé 98 ; pied d'appui **+147 mesuré** (talon à 33° de la cible, fourchette 135-180 des sources), bassin +82 : rotation externe de la hanche d'appui 41° (limite 55), torsion de cheville 22° (avant 29°). Au-delà (+160), la hanche passe 55-70° : pas plus loin. Repris par 360 tolyo, 540, rebonds puis Tolyo, 360 « marché » |
| Tuit tchagui, Tuit lent | genou 6 (8) à l'impact, verrouillé | 12 (fourchette 0-30 [LC08]) ; armé 128, ré-armé 122 inchangés ; talon à 1,0 m à l'impact |
| 540 (돌개차기) | après la frappe, la jambe passait de 14 à 70 en descendant, sans ré-armé | ré-armé genou 98 juste après la frappe (claquement, comme le Tolyo), puis la jambe descend pour la réception ; 540° et réception inchangés |
| Butterfly twist | genoux bloqués (2-4) en l'air | tendus sans verrouiller (6-12, est.) ; corps à 3-20° de l'horizontale |
| Sauts 180°, 360°, 180° + armé | départ et réception pieds parallèles | départ et réception **en garde de combat** ; 180 : garde tournée autour de l'aplomb du bassin (bassin au même endroit, 0 cm), 360 : mêmes places ; armé de Tuit après le 180 avec pivot du pied d'appui à −186 |
Vérifiés sans changement : Momdolyo et 540 momdolyo (corrigés plus tôt), 360 tolyo (genou d'élan 102, armé 102, impact 18, ré-armé 98 à la réception), armés tenus, genou d'élan, changement de jambe, tour sur la plante.
**Dobok** : veste croisée (ouverture en V, revers gris du cou vers la hanche opposée, ourlet) et pantalon blancs, peints en couleurs de sommets sur le maillage existant (skinning inchangé, `body.js` : `dobokMasks`, `paintBody`) ; ceinture = couleur du profil (`beltOf` de l'appli, lue par `Kick3D` à l'ouverture et pour la petite vue du lecteur ; noire sans profil ; `Kick3D.belt(couleur)` pour la changer) ; peau un peu plus chaude pour que le dobok se lise. Pas de revers noir pour les dan (marches visibles avec la résolution du maillage : revers gris plus foncé). Le moteur des exercices (`legacy_d3.js`) garde le short.
Tests : `kicktest.py` étend le tableau `KNEE` (tolyo, tuit, d_tuit_lent, f_720, f_360tolyo, f_540, avec le genou d'élan des 360 et 540) et contrôle le fouet (crochets) ou le claquement (Tolyo, Tuit, 360, 540) ; `lot3d2test.py` passe. Planches `dev/out/shots/k3d_*_avant_apres.png` (tolyo, tuit, d_tuit_lent, 720, 540, 360tolyo, btwist, d_saut180, d_saut360, d_saut180_arme).
Limites : angles en l'air toujours estimés ; Tuit : talon qui monte en diagonale de l'armé (0,56 m) à l'impact (1,0 m), tronc peu penché à l'armé (+14) ; revers du dobok un peu en escalier de près ; anneau d'appui, trace et fantômes vérifiés sur les planches, sans changement de code.

### Lot « Inclusif » (demande de Jonas, 23/12/2026 : « Dans la section "Moi et mon coach", j'aimerais bien que ce soit plus inclusif »)
Choix de Jonas : **Textes neutres**, **Profil pour les réglages**, et « je parle même niveau apparence de l'avatar, on peut travailler l'apparence ? genre la couleur qu'on peut graduer ou autre sans casser le modèle ? ».
1. **Profil pour les réglages** : « Pour régler tes volumes » = profil féminin / profil masculin / « je préfère ne pas répondre » (valeurs intermédiaires : pause 30 s, répétitions ×1,05), avec une phrase qui explique pourquoi (récupération entre séries, sources). Migration : `P.sex` existant conservé.
2. **Textes neutres** dans toute l'interface (présentation, coach, consignes, fiches) : tournures épicènes ou impératif (« On commence ? », « Allonge-toi »), sans point médian.
3. **Apparence de l'avatar 3D** (« Mon avatar ») indépendante du profil : silhouette (2 corps MakeHuman), **teinte de peau graduée** (curseur continu, du très clair au très foncé, couleurs réalistes), et autres réglages sûrs qui ne cassent pas le modèle (couleur des cheveux/sourcils si le maillage les a, carrure/taille seulement si elles ne déforment pas le skinning). Appliqué au visualiseur des coups et à la petite vue du lecteur ; aux démos des autres exercices si le bundle récupéré le permet. Aperçu en direct.
Critères : (a) 3 choix de profil, valeurs intermédiaires appliquées, explication visible ; (b) aucun accord masculin ou féminin imposé dans les textes affichés (test qui cherche « prêt », « allongé », « assis », « couché », « prête »… hors citations) ; (c) curseur de teinte continu, réglage sauvegardé (`fresh()` + `??=`), visible dans la 3D sans artefact, contraste du dobok conservé ; (d) kicktest, lot3d2test, scrolltest passent ; écran « Moi et mon coach » sans défilement excessif.

**Fait le 23/12/2026** (codeur) :
1. Profil pour les réglages : `SEXES` (profil féminin / profil masculin / « Je préfère ne pas répondre ») dans la présentation (étape 2, avec renvoi vers « Mon avatar ») et dans Profil (« Âge et profil ») ; `personal()` : pause 25 / 35 / 30 s, répétitions ×1,1 / ×1 / ×1,05 ; phrase `SEX_WHY` (Hunter 2014, fatigabilité selon le sexe, Acta Physiologica). `fresh()` : `sex: APP ? "x" : "m"` ; migration : valeur inconnue → `m`.
2. Textes neutres : 48 occurrences réécrites (consignes « Allongé/Assis/Couché/Penché » → « Sur le dos / Au sol / Fesses au sol / Buste penché », « Prêt pour ta séance ? » → « On y va pour ta séance ? », « On commence ta première séance… ? », « Tu es occupé » → « Créneau occupé », « tu seras content » → « tu te diras merci », « Toujours partant ? », « t'a vu réussir », « Apprendre seul », « tu restes léger » (rebonds), titres de niveau « Débutant / Motivé / Régulier » → « Premiers pas / Sur la lancée / Régularité », « Étoile de champion » → « Étoile d'or », « tes amis » → « tes partenaires », « Je suis ton préparateur » → « Je t'accompagne… », « professeur » → « prof »). Citations de sources non modifiées.
3. « Mon avatar » (replié dans « Moi et mon coach ») : aperçu 3D en direct (garde de combat, vue de trois quarts, sans repères), silhouette féminine/masculine, teinte de peau sur un curseur continu (0-1000, 9 tons du très clair #EFD0BC au très foncé #3E2418 en passant par olive et cuivré, interpolés en OKLab), cheveux et sourcils (7 couleurs : zones existantes du maillage). Appliqué au visualiseur des coups et à la petite vue du lecteur. Pas de carrure ni de taille (déformerait le skinning). Démos des autres exercices (`legacy_d3.js`) : silhouette seulement, la teinte n'est pas applicable proprement (mannequin gris, couleurs figées dans une fermeture du bundle, aucune API).
Tests : `inclusiftest.py` (a)-(c) tout bon ; `kicktest.py`, `lot3d2test.py`, `scrolltest.py` (Profil −84 %) passent ; console sans erreur. Captures `avatar_teintes.png`, `incl_profil.png`, `incl_presentation.png`, `incl_seance.png`.

### Lot « Un modèle pour chaque exercice » (demande de Jonas, 23/12/2026)
Jonas : visuel plus agréable, coups plus variés et mouvements plus détaillés, trois agents (critique visuel, anatomie du mouvement comparée aux sources en ligne, ergonomie), et « un modèle pour chaque exercice, c'est possible ? » → oui.
État compté : 54 exercices (force, gainage, mobilité, équilibre, échauffement, étirements), 22 avec 3D, 32 sans ; 24 éducatifs, 5 sans 3D. Les 22 existants utilisent l'ancien moteur (mannequin gris, sans avatar).
1. Rapports des trois agents dans `dev/critiques/`.
2. Un seul moteur 3D (`dev/3d/kick/`) pour tous les exercices : avatar, dobok, phases. L'ancien moteur est retiré quand tout est repris.
3. 3D des 37 exercices sans démo.
4. Coups manquants en 3D : Ap, Bandal, Yop, Mireu, An, Bakat, Nelyo, Furyeu, puis Tuyo ap / tolyo / yop / tuit / momdolyo et 360 crescent.
5. Corrections visuelles et ergonomiques, puis vérificateur.

### Lot « Mouvements détaillés » (23/12/2026, branche `mouvements`) — animations corrigées et 8 coups au sol
Demande de Jonas : « des coups plus variés et plus détaillés dans les mouvements ». Base : `dev/critiques/anatomie.md`.
**Moteur** (`rig.js`, `anim.js`) : le bond du pied au décollage (15-40 m/s en une image) venait d'une correction anti-sol par pas de 7° avec un seuil brusque. Elle est maintenant continue. La hauteur du bassin passe d'un pied à l'autre progressivement, et en l'air le pied suit la parabole du corps. Nouveau champ de clé `ek` : courbe propre aux genoux (le bassin tourne régulièrement, le genou fouette).
**Animations** : les coups et les éducatifs où un pied quitte le sol ont une clé de transfert du poids (≥ 85 % sur l'appui, pied arrière encore posé). Épaules et bassin dissociés, tête vers la cible, bras qui s'ouvrent puis se serrent, orteils, réception pointe tendue puis amorti, retour plus long.
| Mesure (avant → après) | Tolyo | Tuit | Momdolyo |
|---|---|---|---|
| Poids sur l'appui au départ | 46 → 87 % | 65 → 88 % | 76 → 87 % |
| Pied juste après le décollage | 9,7 → 7,4 m/s | 38 → 7,8 m/s | 26 → 7,5 m/s |
| Pied à la frappe (plante, max) | 27,6 → 19,8 m/s | 27,1 → 14,4 m/s | 16,2 → 13,4 m/s |
| Écart épaules-bassin | −1/+5 → −14/+18 | 16 → 36 à l'impact | 7 → 26 à l'impact |
| Tête à l'impact (écart à la cible) | 47 → 0° | 117 → 75° | 47 → 34° |

**Huit coups au sol** (`dev/3d/kick/kicks2.js`) : Ap, Bandal, Yop, Mireu, An, Bakat, Nelyo, Furyeu tchagui. Jambes appuyées sur des mesures : Ap, Yop, Nelyo ; en partie : Bandal (une athlète), Furyeu ; estimés : Mireu, An, Bakat. Hangeul : Ap, An, Bakat seulement (les autres ne sont pas dans les fiches). Champs nouveaux : `strike: 'interieur' | 'tranchant'`, `push` (la cible recule pendant la poussée du Mireu), `aim` (orientation de la cible).
**Fiche corrigée** : `cinematique-coups.md` §5, pied d'appui de l'Ap ouvert vers l'extérieur (+20 à +35).
**Tests** : `kicktest.py` contrôle aussi vitesses, bond, transfert du poids, dissociation, tête, réception, avec fourchettes sourcées ou « est. ». `lot3d2test.py` : fenêtre de l'amorti comptée depuis la réception (même durée, même seuil), car les durées ont changé.
**Limites affichées « LIMITE » par le test (12, non réussies)** : dans les figures en l'air et le saut 360°, pied hors frappe à 9-19 m/s au lieu de 8 (est.) ; mains à 9-12 m/s (540 momdolyo, cheat 720, butterfly) ; 540 momdolyo : talon à 21 m/s contre 8,8 mesurés [KANG13], cheat 720 : 20 m/s, 540 : 18 m/s. Avec un tour en 0,4 s, la rotation seule impose déjà une grande vitesse : à revoir avec le temps de vol et le rayon de la jambe.
**Reste** : coups sautés et exercices (lot suivant) ; dans `dev/app.html`, hangeul de l'Ap dans `KO`, `k3d: "ap"` possible pour `e3_ap`. Les 8 coups apparaissent déjà dans la carte « Coups en 3D ». À faire valider par le prof : Mireu, An, Bakat, montée du Nelyo par l'extérieur.

### Apparence 3D (demande de Jonas, 23/12/2026 : « je veux que le visuel de l'application soit plus agréable ») — fait
D'après `dev/critiques/visuel.md` (F2, F3, F4, F5, F8, M3, M4, M6, une partie de M5). Aucune donnée de mouvement touchée. Planche avant/après : `dev/out/shots/apparence3d_avant_apres.png` (non suivie par git ; le fond noir du « avant » vient de la capture sans fond).
1. **Dobok en volume** (`dev/3d/kick/dobok.js`) : deux coques (pantalon, veste) tirées du maillage MakeHuman, lissées puis écartées du corps, manches et bas ouverts et évasés. La peau cachée est retirée. Poids regroupés par segment rigide puis lissés ; le bas suit le tibia et non le pied, la taille suit le bassin et non la cuisse. Le tout dans une seule géométrie skinnée.
2. **Col en V** à bande (gris ; noir pour les dan), encolure, poignets, chevilles et ourlet découpés au pixel dans le shader. La veste croisée peinte est remplacée par une veste à col en V fermé. Yeux avec blanc, iris et pupille ; ligne de cheveux lissée.
3. **Ceinture** : tour de taille, nœud, deux pans qui suivent le tissu, barrettes du profil. Bug corrigé : `beltOf` est exposé dans `window.__tkd` et relu à chaque ouverture (visualiseur, petite vue, aperçu de l'avatar).
4. **Dojang** : tapis octogonal bleu, filet clair, bordure bordeaux, mur ; ligne de cible blanche. L'anneau bleu autour de la tête est retiré, la flèche du regard reste.
5. **Plein écran** en mode appli, icône de lecture blanche.
6. **Coût** (atelier, rendu logiciel sans carte graphique, machine partagée : mesures bruitées ; jamais mesuré sur un téléphone) : préparation d'une silhouette 0,2 à 0,45 s machine calme, à la première ouverture seulement (une silhouette au lieu de deux) ; première ouverture ≈ 0,4 -> 0,8 s ; image complète ≈ 41 -> 64 ms (meilleurs temps) ; part JavaScript d'une image ≈ 1,2 -> 0,7 ms (le panneau n'est réécrit que s'il change, l'ombre n'est refaite que si la pose change). 13 524 -> 15 284 sommets. Couleurs = uniformes : changer de ceinture ou de teinte ne recalcule aucun sommet.
Corrigé en passant : au premier affichage lent, le temps d'une image pouvait être négatif et la lecture partait en arrière.
Tests : `kicktest.py` relit la couleur de la ceinture sur le nœud à l'écran pour 5 ceintures, dans les 3 vues, et contrôle le plein écran ; `inclusiftest.py` lit la teinte de peau dans l'uniforme du shader (plus de couleurs de sommets).
Limites : pas de simulation de tissu (ni plis, ni inertie ; tête en bas, les pans restent plaqués) ; genou très haut (armé du Tuit), l'ourlet s'écarte de la cuisse et un bout de pan peut dépasser ; ligne de cheveux encore un peu ondulée ; teinte la plus foncée peu lisible dans l'ombre ; les exercices de `legacy_d3.js` gardent l'ancien mannequin ; fluidité à vérifier sur un vrai téléphone.

### Lot « Ergonomie » (23/12/2026, rapport `dev/critiques/ergonomie.md`)
Interface et logique seulement (`dev/app.html`, `MainActivity.kt`) ; pas de changement de la 3D ni du style des écrans.
1. **« Je n'aime pas »** : seul l'exercice écarté change (`swapOut`, `swapSteps`), à partir du tour en cours ; étape, échauffement, technique, étirements et ce qui est fait restent. « Annuler » le remet.
   **Séance incomplète** : une étape passée n'est pas « faite » (`pl.did`). À la fin, « Faire ce qui manque » ou « Terminer : séance partielle » (XP au prorata, `P.partial`). Sous la moitié des étapes de technique et d'exercices : rien n'est validé, la séance reste à reprendre. Une séance partielle compte pour la série et la semaine, comme une séance courte. L'auto-test « À vérifier » est facultatif et ne compte pas.
2. **Reprise** : `P.resume` écrit à chaque étape, à la pause et à la sortie. Règles : le jour même seulement ; plus de 30 min d'arrêt = échauffement refait, puis retour à l'étape gardée ; sol, place, jambe forte ou tranche d'âge changés = la séance repart du début avec un message. Le seuil de 30 min et celui de la moitié sont des choix de l'appli, sans source.
3. **Retour Android** : 3D, puis fiche ou fenêtre, puis séance (gardée).
4. **Écran allumé** : `keepAwake()` → pont `Android.keepScreen` (`FLAG_KEEP_SCREEN_ON`) et Wake Lock si la page y a droit ; rendu à la fin, à la sortie et après 10 min de pause ou d'attente. **Kotlin non compilé ici** : à vérifier au lot Android.
5. **Commandes de 48 px** : quitter, précédent, pause, passer (tout l'exercice, sans repos ni série ni ressenti). Fiche ou 3D ouverte, appli quittée : pause du chrono.
6. **Lecture à 2 m** : écran d'effort (chrono 140 px, côté 38, nom 36, consigne 26, réduits par `fitPlayer()` si l'écran déborde). Compte à rebours de 5 s, 10 s pour un nouvel exercice. `P.settings.auto` (Profil, « Pendant la séance ») enchaîne les étapes chronométrées ; les répétitions attendent toujours un toucher ; la première étape aussi, pour lire la consigne de sécurité. Ressenti d'un exercice chronométré : « Juste bien » par défaut, modifiable pendant le repos.
7. **Recherche commune** : coups (nom FFTDA, français, hangeul, anciennes écritures), éducatifs, exercices ; un coup sans démo est annoncé « démo 3D à venir ».
8. **Texte agrandi** (`body.big`, mesuré par `textScale()`) : séance avant « Mon but » ; zones de 44 px ; contrastes AA.
9. **Première ouverture** en 6 écrans (coach ; âge et profil ; jambe et ceinture ; sol et place ; jours ; but), visite en 3 bulles, bilan proposé après la première séance (`P.bilanAsk`). `INTRO` supprimé. Âge et sol restent obligatoires.
Test : `dev/tests/ergotest.py` (9 points, vrais clics, environ 8 min). `inclusiftest.py` adapté aux 6 écrans.
Non fait : défauts 11, 12, 14 et 16 (animations réduites pour la 3D) du rapport, et le rangement de la 3D (§ 5).

### Application Android et mises à jour (demande de Jonas, 23/12/2026)
Jonas : « en format application », « que les mises à jour soient proposées directement sur l'application », et un seul endroit à toucher après le QR code.
Fait : appli séparée `com.coachy.taekwondo` (Coachy reste installé à côté), icône par coach, partage natif, carte « Nouvelle version disponible » sur Aujourd'hui et « Mises à jour » dans Profil, page d'installation à un bouton, construction et publication automatiques.
À faire par Jonas, une seule fois : deux secrets (clé de signature) et GitHub Pages en source « GitHub Actions ».
Limites d'Android : première installation = autorisation du navigateur + « Installer » ; première mise à jour = autorisation de Coachy + accord. Ensuite Android 12 ou plus récent peut s'en passer, selon le fabricant.

### Lot « Le tapis et la ceinture » : style des écrans (23/12/2026, branche `style`)
Direction de `dev/critiques/visuel.md`, validée par Jonas sur planche. Interface seulement (`dev/app.html`) ; aucune modification de `dev/3d/`.
1. **Couleurs** : fond `--chalk` #E9EDF2, tapis `--mat` #3F6288 / `--mat-d` #2C4966 / `--mat-l` #E1E9F1. Hong = action et étape en cours ; or = récompense (et club) ; chung = choix (jours, réglages, favoris).
2. **Trois formes** : carte forte (une par écran au plus : séance, étape en cours, journée d'aujourd'hui, coach du profil), liste groupée (`glist()`, `.glist`), ligne simple. Plus de capitales, rien sous 12 px.
3. **Parcours** : ceinture `PATH_BELT` (blanc, jaune, vert, bleu, rouge, noir : repère, pas un grade). Bande large = chemin fait, fil mince = à venir ; la bande de l'étape en cours avance avec les critères (`--p`). États écrits, avec coche ou cadenas. « Sur ton chemin » reste dans la fiche ; dans la liste, seules les étapes au-delà des buts sont marquées « après tes buts ».
4. **Fin de séance, niveau, coffre** : bas de l'écran en tapis (`.ftop` / `.floor`), mascotte debout dessus, ceinture du profil qui se noue sous le niveau (0,5 s).
5. **Lecteur** : mise en page inchangée, couleurs seulement.
6. **Polices intégrées** : `dev/fonts/` (Barlow Condensed 800, Nunito 600/700/800, sous-ensemble latin, paquets npm `@fontsource` 5.3.1), insérées par `build.py` à la place de `/*FONTS*/` avec le texte de la licence SIL OFL 1.1 ; mention dans Profil, « Licences ». Hangeul : police du système. Autres graisses de Barlow non intégrées : l'appli n'utilise que la 800.
7. **Animations réduites** : règle globale en fin de CSS ; compteur d'XP affiché d'un coup. La lecture de la 3D n'est pas concernée (`dev/3d/`).
8. **Défauts d'ergonomie** : 11 (changer un jour prévient et s'annule, `undoDays`) ; 12 (« Club aujourd'hui à la place » pour un jour non prévu, `P.clubOnce` ; « Annuler la validation » le jour même, `P.clubUndo`) ; 14 (aperçu de l'avatar collé en haut pendant les réglages).
Corrigé en passant : « Ta semaine » (bilan) coupait le titre et écrasait son bouton quand le contenu dépassait l'écran.
Tests : nouveau `dev/tests/styletest.py`. `ergotest.py` : seul le chemin de `MainActivity.kt` est corrigé (ancien nom de paquet).
Reste : icône cube de « Coups en 3D » (vignette de l'avatar proposée, D4) ; progression du lecteur en une trentaine de points (D3) ; coach au repos (M9) ; styles du visualiseur 3D (`dev/3d/kick/viewer.js`) encore sur l'ancien gris et sous 12 px par endroits. Rendu à vérifier sur un vrai téléphone.

### Yop tchagui : armé corrigé (retour de Jonas, 23/12/2026, branche `yop`)
À l'armé, le pied pendait, orteils vers la cible, et le talon montait en arc. Sources et nuances : `dev/recherche/cinematique-coups.md` §6. Planche : `dev/out/shots/yop_avant_apres.png`.

| Mesure sur le squelette | Avant | Après |
|---|---|---|
| Yop, armé : tibia sous l'horizontale | 54° | 23° |
| Yop, armé : écart entre le talon et la direction de la cible | 71° | 34° |
| Yop, hauteur du talon à l'armé (impact à 1,00 m) | 0,76 m | 0,96 m |
| Yop, écart du talon à la ligne droite, extension / retour | 9,2 / 8,0 cm | 3,6 / 3,7 cm |
| Furyeu, armé : tibia / talon ; écart à la ligne | 59° / 63° ; 11,5 cm | 26° / 27° ; 3,3 cm |
| Mireu, armé : plante par rapport à la cible | 76° | 50° |

Inchangés pour le Yop : genou 118 à l'armé, 114 au ré-armé, 10 à l'impact, pose d'impact, durées de l'armé et de la frappe, pied d'appui.
**Visualiseur** : à 360 × 760, options sur une ligne (« Phases », « Repères »), choix de la jambe en haut à droite de la scène, étiquettes déplacées à côté du point quand elles toucheraient un bouton, texte de « Phase suivante » de nouveau lisible.
**Tests** : `kicktest.py`, tableau `CHAMBER` (seuils estimés) et contrôle de mise en page.
**À trancher** : genou d'appui du Yop à l'impact, 12° dans la 3D alors que [SO16] mesure environ 31° (erreur de lecture dans la fiche). **Limites** : aucune étude ne mesure l'orientation du tibia ; vu de dessus, le talon part 28 cm sur le côté et rejoint la cible en ligne droite mais en biais. À faire valider par le prof.
`app/src/main/assets/index.html` n'est pas commité : relancer `python3 dev/build.py` à la fusion.

### Lot Vidéo et prochain grade (23/12/2026, branche `video`)
Demande de Jonas : « fais la 2 » (se filmer et comparer) ; carnet « sans surcharger » ; grade d'après la FFTDA et le PDF de son club.
- **Me filmer et comparer** : 9 coups mesurés (genou à l'armé, à l'impact, au ré-armé ; buste), 2 conseils au plus ; coups sautés, balancés et figures : à l'œil, deux curseurs.
- **Mesuré sur des vidéos de notre modèle 3D** (angles connus) : de profil et à 20° de biais, aucun conseil à tort sur les 9 coups ; armé à 19° près au pire, impact à 30° près (Tuit). De face : jusqu'à 150° d'erreur, donc interdit par le guide.
- **Pas encore vérifié** : vraie personne, flou, dobok ample, vitesse d'analyse et appareil photo sur un vrai téléphone. Les seuils devront être revus avec de vraies vidéos.
- **Carnet** : réduit à une ligne (dernière mesure et mesure du jour) dans l'écran vidéo. À étendre si Jonas le demande.
- **Prochain grade** : livré en v1.6, **retiré le 25/12/2026** à la demande de Jonas (« ça serait s'éloigner de ce que je voulais »). Ne pas reproposer grade ni poumsés ; recherche gardée dans `dev/recherche/passage-de-grade.md`. Part avec la prochaine mise à jour.
- **Retour de Jonas (24/12/2026)** : mise à jour installée depuis l'appli, analyse « un peu longue mais ça va », traits « pas forcément précis, mais ça va ».
- Reste de la discussion : sauvegarde par fichier (1), réflexes selon les coups connus (4). Code du prof (6) : refusé.

### Coups sautés de l'étape 3 et sauvegarde (25/12/2026, branche `video`)
- **Fait** : Tuyo ap, Tuyo tolyo et Tuyo yop tchagui en 3D ; sauvegarde par fichier (≈ 11 Ko pour 400 jours d'entraînement).
- Le bassin du Tuyo tolyo de la fiche §8 (−170 à −190) contredisait le Tolyo du §4 : remplacé par ±78, comme au sol.
- **Réponses de Jonas (25/12/2026)** : (2) plutôt des exercices de vitesse et de détente qu'une mesure du saut ; (3) oui, à condition que l'appli soit sûre de ce qu'elle voit et garde l'historique sans prendre de place ; (4) oui, démonstrations des exercices sans 3D ; (5) oui si le fichier est petit.
- **Ensuite** : bloc « Vitesse et détente » (peu de sauts, 2 à 3 fois par semaine, sol qui amortit, variantes sans impact ; méta-analyse sports de combat, Sports 2023, doi 10.3390/sports11020033 : 4 à 12 semaines, 2-3 séances) ; 360 crescent, Tuyo tuit, Tuyo momdolyo ; défaut retenu seulement s'il revient sur plusieurs vidéos nettes ; 21 exercices sans démonstration.

### Vitesse et détente, derniers coups sautés, défauts vidéo (25-26/12/2026, branche `video`)
- **v1.7 publiée** (coups de l'étape 3, sauvegarde, retrait de la fiche de grade). Défaut trouvé après : les coups sautés étaient dans « Coups en 3D » mais pas dans les fiches d'étape (table de noms non complétée). Corrigé ici.
- **Fait** : bloc Vitesse et détente (6 exercices, 4 nouvelles 3D) ; 360 crescent, Tuyo tuit, Tuyo momdolyo en 3D ; défauts retenus seulement s'ils reviennent sur des vidéos nettes.
- Séances de force : environ 5 min de plus (médiane 37 -> 42 min).
- Sources du dosage : méta-analyse Sports 2023 (PMC9965890 : 12 études, saut avec élan ES 0,69 certitude faible, squat 1RM 0,77 ; vitesse du geste non prouvée ; 48 h entre séances) ; Human Kinetics (environ 40 contacts par séance pour débuter).
- **À confirmer** : sens du 360 crescent, jambe de réception des retournés sautés (prof) ; critère « vidéo nette » sur de vraies vidéos.
- **Reste** : exercices de force et mobilité sans démonstration (il faut les appuis mains, genoux, dos dans le moteur).

### Erreurs en 3D, coup en morceaux, personnage dans les écrans (demande de Jonas, 27/12/2026, branche `video`) — envoyé dans l'appli 1.9 le 28/12/2026 (accord de Jonas)
- Réponses de Jonas aux 6 idées : erreurs en 3D oui ; coup en morceaux « d'abord voir en virtuel » ; « une amélioration visuel sur le tout c'est possible ? ». Refusés : journal d'essais du club, rythme au son, question avant de sauter.
- **Erreurs** (`dev/3d/kick/errors.js`) : 39 erreurs sur 14 coups. Chaque erreur modifie les clés du bon modèle, mêmes temps, coup dérivé `id~n` jamais listé. Écran double Bien / Erreur, boucle autour de l'instant, arrêt 1,6 s, articulation cerclée. Reprises des fiches de recherche ; pour les coups sautés, certaines sont l'extension de l'erreur du même coup au sol. Pas pour le cheat 720 ni le butterfly twist.
- **Morceaux** (`dev/3d/kick/blocs.js`) : départ, appel, en l'air, frappe, réception, calculés sur `air`, `impact`, `land` ; 9 coups. `P.blocs[id]` = morceaux dits réussis.
- **Images du personnage** (`fig()` / `fillFigs()` dans `app.html`, `Engine.poster`) : calculées sur le téléphone, clé locale `coachy_fig_1`, 30 au plus, hors sauvegarde.
- Test : `dev/tests/errtest.py`. `filmtest.py ecran` a échoué une fois (machine chargée), puis réussi : à surveiller.

### La 3D pour les 54 exercices (demande de Jonas, 27/12/2026, branche `video`) — envoyé dans l'appli 1.9 le 28/12/2026 (accord de Jonas)
- `dev/3d/kick/exos.js` : un mouvement par exercice (`x_<id>`), même personnage, dobok et ceinture que les coups. Gestes écrits d'après les consignes des fiches, angles estimés.
- Moteur : `ground()` (corps au sol, hauteur réglée par le point le plus bas de la peau), `armIK()` (mains au sol, au mur, à la taille, avant-bras), appuis en hauteur, `setProps()` (chaise, mur, haltères, serviette). Échelle adaptée au corps de femme.
- Ancien moteur `legacy_d3.js` retiré : page plus légère d'environ 600 Ko.
- Test : `dev/tests/exotest.py` (deux corps : sol, vitesse, articulations, équilibre, boucle).
- Limites : « Cercles des chevilles, genoux et hanches » montre les hanches seulement ; « yeux fermés » garde les yeux ouverts ; le circuit coréen enchaîne ses 4 mouvements différents.
- Coachs animaux : 5 propositions faites à Jonas (séance, coups en 3D, parcours, caractère, repos), réponse attendue.

### Coachs plus présents (demande de Jonas, 28/12/2026 : « Je veux 1,2,3,4 et 5 », branche `video`) — envoyé dans l'appli 1.9 le 28/12/2026 (accord de Jonas)
- `VOICE` (`dev/app.html`) : phrases propres à chaque coach. Miso calme et précis, Pon blagueur, Sora brève et explosive, Nami joueuse. Tout nouveau moment doit exister chez les quatre.
- Séance : `coachIn(pl)` / `coachRow(pl)` : départ, moitié, 5 dernières secondes comptées, repos rythmé 4 s / 4 s, phrases calmes aux étirements. Masqué seulement sur un écran technique déjà plein (`t3`).
- Visualiseur : `coach` passé à `Kick3D.open` ; le coach explique l'erreur et réagit quand un morceau est coché.
- Parcours : coach dans la carte de l'étape en cours ; il saute à la validation.
- Repos : `offAct()` : s'étire, boit ou dort, chacun son tour ; dort après 21 h. Poses nouvelles : `stretch`, `drink`.
- Test : `dev/tests/coachtest.py`.
- `filmtest.py` fabrique ses vidéos en temps réel : à lancer seul, sinon des images manquent et l'appli refuse de conclure.

### Lot des trois spécialistes (28/12/2026, branche `video`) — envoyé dans l'appli 1.9 le 28/12/2026 (accord de Jonas)
Choix de Jonas : coach 1, 2, 4 ; chercheur 5 (avec des exercices de cheville) et 6 (« cherche un meilleur exercice ») ; visuel 7, 8 et 9 « juste le coach » ; images des familles repliées retirées.
- **Erreur corrigée** : le plafond de 40 sauts ne valait que les jours de force (54 sauts vus à l'étape 2, jour de mobilité ; présent aussi dans la 1.8). `capJumps`, `jumpDay` (48 h), aucun saut à l'étape 0, 360° sauté après 4 séances avec le 180° (`ready360`, seuil choisi ici).
- **Réception sur une jambe** : `d_recep_pas`, `d_recep_saut`, `d_recep_quart` (`r_*` dans EDU). **540 marché** : `d_540_marche` (`e6_marche`), progression = avis, à montrer au prof.
- **Rotation** : `d_toupie`, `d_snap180` (`v_*`). King 2005 (résumé) : arrêter net puis ramener vite bras et jambes. Adaptation au taekwondo : avis.
- **Chevilles** : famille `C` (6 exercices, 3 nouveaux), un par séance complète ; `w_balance` à chaque échauffement (remplace les talons-fesses), 3 niveaux à 6 et 12 séances (seuils choisis ici).
- **Club** : `CLUB_TRY`, une phrase selon l'étape. `also: []` dans EDU = autres étapes où l'éducatif sert.
- **Séance** : 3D pendant l'effort (30 i/s, `tickPaint` ne change que le chiffre), exercice suivant en image, progression en 4 blocs. **Parcours** : étapes finies repliées. **Fin** : salut du coach.
- Tests : `sautstest.py` (nouveau) ; `ergotest.py` dure environ 20 min avec la 3D pendant l'effort.
- À surveiller sur un vrai téléphone : batterie et fluidité de la 3D pendant l'effort.

### Coach qui prévient, séances plus courtes, batterie (28/12/2026, branche `video`) — envoyé dans l'appli 1.9 le 28/12/2026 (accord de Jonas)
Demande de Jonas : le coach surgit d'un coin avec une bulle pour l'erreur fréquente ; séance pas trop longue, sans deux mêmes séances dans la semaine ; moins de batterie.
- **Bulle** : `armWarn`, `warnView` (`.cowz` au-dessus du pied d'écran). Une fois par exercice et par séance ; à chaque séance les 3 premières fois, puis une sur trois (`P.warnN`). Toucher la bulle la ferme, toucher le coach du bas la rappelle. Dans les fiches : `errCoach`.
- **Séances** : `SESSIONS.*.vars` (Jambes & détente / Gainage & vitesse ; Mobilité des hanches / Équilibre & pivots), `max` 35 et 30 min, 4 exercices de renforcement au lieu de 5, un seul exercice de puissance. `weekPicks` évite les exercices déjà prévus dans la semaine. La technique de l'étape, elle, se répète exprès. Durée estimée : compte maintenant aussi le temps de placement.
- **Batterie** : `MiniView` montre le mouvement 2 fois (10 s au moins) puis s'arrête sur la pose clé (« Revoir ») ; `animLoop` ne tourne que s'il y a un dessin animé ; la queue du coach s'arrête après 3 mouvements. Mesuré sur 50 s d'effort : 991 images 3D avant, 207 après. Pas mesuré sur un vrai téléphone.
- Tests : `eviertest.py` (accepte une page en argument, par exemple à 130 %). `window.__noWarn` coupe la bulle dans `ergotest.py`.
