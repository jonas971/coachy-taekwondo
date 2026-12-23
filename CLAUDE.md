# Coachy Taekwondo — mémoire du projet

Appli Android gratuite de **préparation physique taekwondo à la maison**, tirée de Coachy (XP, série, niveaux, mascotte, rappels, démos 3D).
Propriétaire : Jonas (GitHub `jonas971`, dépôt `jonas971/coachy-taekwondo`). Il parle français, n'est pas développeur.
Atelier : `/home/claude/coachy-tkd/` (dépôt git local). **Coachy (v3.1) reste dans `/home/claude/sport-xp/` et n'est plus modifié** sauf demande de Jonas.
Feuille de route : `PROJET.md` (lots 1 à 11, réorganisés le 15/12/2026 autour du **parcours en 7 étapes vers les coups sautés** : tornado, twio dwit, 360 crescent, 540 au club). Faits : lots 1, 2, 2b, 3D-1 (visualiseur des coups), 3D-2 (éducatifs des figures en 3D, vérifié et corrigé le 22/12/2026) Corée (sources coréennes, hangeul, Momdolyo corrigé, 23/12/2026) et 3D-3 (figures avancées en 3D, au club seulement, 23/12/2026) et Inclusif (profil pour les réglages, textes neutres, « Mon avatar », 23/12/2026) et Apparence 3D (dobok en volume, ceinture du profil, dojang, 23/12/2026).

## Règles qui ne changent pas
- **Tout gratuit** : pas de service payant, pas de bibliothèque à licence restrictive (GPL interdite ; MIT, CC0, OFL OK).
- **Virtuel d'abord** : chaque changement est d'abord fait et montré dans la simulation (artifact), puis porté sur GitHub quand Jonas le demande.
- **Langue** : interface en français, phrases simples, tutoiement. Pas d'emojis dans l'interface (jugés « trop IA »). **Textes neutres** (lot Inclusif) : pas d'accord imposé avec la personne (« Sur le dos » et non « Allongé », « On commence ? » et non « Prêt ? »), pas de point médian ; `dev/tests/inclusiftest.py` le vérifie sur les sources et tous les écrans.
- **Fondé sur la science** : conseils d'entraînement, de motivation et de nutrition appuyés sur des sources (études, positions officielles) et cités.
- **Sécurité** : jamais d'objectif extrême ; garde-fous par l'âge (moins de 18 ans, 50 ans et plus), pas de culpabilisation.
- **Personnalisation** : âge et profil pour les réglages changent le dosage (fonction `personal()` ; `P.sex` = `f`, `m` ou `x` « je préfère ne pas répondre » = valeurs intermédiaires, pause 30 s, répétitions ×1,05). **Ni taille, ni poids, ni IMC** (retirés à la demande de Jonas, 15/12/2026 ; d'anciennes valeurs peuvent rester dans `P.body` mais ne sont plus lues).

## Où est le code
| Chemin | Rôle |
|---|---|
| `dev/app.html` | **Source unique de l'interface et de la logique** (HTML + CSS + JS). Contient `/*BODY3D*/`, `/*D3*/` et `<!--PANEL-->`, remplis ou retirés au build. Depuis la reconstruction du 21/12/2026, les données (exercices, parcours, mascottes) sont **directement dans ce fichier**. |
| (perdu le 21/12) `dev/data/tkd_data.py` | **Exercices taekwondo** : familles E (force jambes), F (gainage), G (mobilité hanches), H (pivot/équilibre), `WARMUP` (échauffement dynamique), `STRETCHES` (étirements tenus). Chaque exercice : `id`, `fam`, `d3` (clé `ex3d.js` ou vide = fiche texte), `uni`, `space`, 2 `cues` + `err`, `next` (version plus dure). Le build vérifie ids, conseils et clés 3D. |
| `dev/data/muscles_data.py` | Muscles (pour le dessin du corps) et anciens exercices Coachy (servent encore à `tests/sheet.py`). |
| `dev/data/mascots.js` | Mascottes SVG originales en dobok : **panda roux Miso** (par défaut), tanuki Pon, chat léopard Sora, loutre Nami. Corps commun (dobok, ceinture = couleur du profil via `mBelt()`), tête et queue par animal ; humeurs, poses (`flex` = garde de combat), queue animée. Planche : `python3 dev/tests/mascotsheet.py`. |
| `dev/data/anims.js` | Anciennes animations 2D (secours si pas de WebGL). Les conseils affichés viennent de `tkd_data.py`. |
| `dev/data/body.py` | Cartes du corps homme/femme (face/dos) en SVG. |
| `dev/3d/demo3d.js` | Moteur 3D (three.js, MIT) : corps MakeHuman (CC0) skinnés, moteur de poses en angles articulaires, verrous mains/pieds, sol, matériel, caméra, miniatures. |
| `dev/3d/ex3d.js` | Les 60 mouvements 3D (56 exercices + étirements) en angles articulaires. Conventions en tête de fichier. |
| `dev/3d/kick/` | **Visualiseur des coups de pied** (21/12/2026) : `kicks.js` (positions clés en angles, phases, consignes, sources = `dev/recherche/cinematique-coups.md`), moteur avec pied d'appui verrouillé, phase aérienne, skinning qui garde le volume, outils (ralenti, phases, trace, fantômes, vues, gauche/droite). Bundlé par `dev/build.py`. Test : `python3 dev/tests/kicktest.py [id…]` (planches `dev/out/shots/k3d_*`). `drills.js` (lot 3D-2) : Momdolyo tchagui (impact à −228 de lacet ; armé, extension, fouet du genou à 28° à l'impact puis talon vers la fesse, 23/12/2026) + 12 éducatifs (dont rebonds puis Tolyo, lot Corée) (pivot 180°, armés tenus, genou d'élan, sauts 180°/360° avec phase aérienne, changement de jambe, tour sur la plante), temps en secondes. Petite vue en boucle du lecteur : `Kick3D.mini(emplacement, {kick, leg})`. `kicks2.js` (lot Mouvements détaillés) : huit coups au sol (Ap, Bandal, Yop, Mireu, An, Bakat, Nelyo, Furyeu). `figures.js` (lot 3D-3) : 360 tolyo tchagui sauté (`f_360tolyo`), 540 (`f_540`, 540도 돌개차기), 540 momdolyo tchagui (`f_540momdolyo`, 540도 뒤후려차기), cheat 720 (`f_720`), butterfly twist (`f_btwist`) : champ `club` (étiquette « au club seulement »), `rot` (rotation totale vérifiée), `src`/`est` (sources et estimations, bouton « Sources » du visualiseur et encart des fiches d'étape 4 et 6) ; plus `d_360_marche` (360 tolyo « marché », sans saut, seule 3D de figure dans les séances maison, éducatif e4_marche). Le bassin a un 4e angle `pel[3]` = vrille autour de l'axe du corps (butterfly twist). |
| `dev/3d/kick/dobok.js` | **Apparence du personnage** (lot Apparence 3D) : coques pantalon et veste tirées du corps, ceinture nouée, shader (col, ourlets, yeux, cheveux, barrettes) ; `LOOK` = couleurs partagées. Attribut `aPart` : partie (0 peau, 1 pantalon, 2 veste, 3 ceinture) + 2 valeurs. Silhouette construite à la première utilisation (`engine.meshes.m` / `.f`). Ceinture : `setBelt` (`body.js`), lue dans `window.__tkd.beltOf` par `entry.js`. Décor du dojang : `setupScene` (`viewer.js`). |
| `dev/3d/legacy_d3.js` | Moteur 3D des autres exercices, **bundle minifié récupéré** (sources finales perdues le 21/12). Mannequin gris : suit la silhouette de l'avatar (`data-sex`), pas la teinte (couleurs figées à la construction du maillage, aucune API). |
| Avatar (lot Inclusif) | `P.avatar = { body: m/f, skin: 0-1, hair: indice de HAIRS }` (indépendant de `P.sex`). `skinHex(t)` : 9 tons réels (`SKIN_STOPS`) interpolés en OKLab ; `avLook()` ; `Kick3D.look({skin, hair})` → `setLook` (`body.js`, uniformes du shader, aucun sommet recalculé). Aperçu : petite vue `Kick3D.mini` avec `view: 'trois'`, `bare` (sans repères), `zoom`. |
| `dev/3d/body.bin.b64` | Corps 3D compressés (produits par `dev/3d/mhexport.py` depuis les assets MakeHuman). |
| `dev/build.py` | Construit `dev/out/simulation.html` (artifact) et `app/src/main/assets/index.html` (APK). |
| `dev/tests/` | `kicktest.py` (toutes les animations ; figures du lot 3D-3 : rotation totale, sommet du centre de masse = g·t²/8 au-dessus de la moyenne décollage/réception, pied d'impact sur la ligne de la cible, corps horizontal du butterfly, boutons « au club seulement », aucune figure en séance maison ; ceinture du profil relue à l'écran dans les 3 vues, visualiseur plein écran ; genou de la jambe qui frappe par phase (tableau KNEE) ; planches côté + face + dessus `k3d_f_*`, interface `k3d_figures_ui.png`), `lot3d2test.py` (critères (a)-(g) du lot 3D-2, captures `l3d2_*`), `scrolltest.py` (défilement des écrans), `inclusiftest.py` (lot Inclusif : 3 profils, accords imposés dans les sources, les données et 147 écrans, avatar ; planche `avatar_teintes.png`), `ergotest.py` (lot Ergonomie : 9 points joués avec de vrais clics), `lot1test.py` (les 11 critères du lot 1, captures `dev/out/shots/l1_*`), `sheet.py` (planche 3D). `sportxp_empreinte.sha256` = empreinte de `sport-xp/dev` avant le lot 1 (critère « sport-xp inchangé »). |
| `app/` | Appli Android : WebView qui charge `assets/index.html` + pont natif (`MainActivity.kt` : notifications, vibration, icône, partage, écran allumé ; `Reminders.kt` : alarmes ; `Updater.kt` : mises à jour). |
| `.github/workflows/` | `android.yml` (APK signé + `version.json` en release) et `page.yml` (page d'installation). |

## Commandes
```bash
python3 dev/build.py                       # construit simulation + appli, vérifie la syntaxe JS
python3 dev/tests/lot1test.py              # 11 critères du lot 1 : présentation, semaine type, club, progression, âge…
python3 dev/tests/buildtest.py && python3 dev/tests/sheet.py m   # planche des 60 mouvements 3D (homme ; f = femme)
```
Captures dans `dev/out/shots/`. Chrome : `/usr/bin/google-chrome` avec `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.

## Publication
- **Simulation** : artifact « Coachy Taekwondo – Simulation », slug `3d5573d8-4eed-43fc-a596-6a0bc0182ff4` (lot 1 publié le 15/12/2026). L'artifact Coachy `71e3e5f7-…` reste intact. Publier `dev/out/simulation.html` sous le nom `index.html`.
- **GitHub** : dépôt `jonas971/coachy-taekwondo`. Claude y pousse directement : `git push origin main` (l'avertissement « push negotiation failed » est normal).
- **Appli Android** (`com.coachy.taekwondo`, « Coachy TKD ») : `.github/workflows/android.yml` construit et publie la version `1.<numéro>` dès que `app/` change sur `main` (donc aussi quand `dev/build.py` réécrit `app/src/main/assets/index.html`). **Pousser `app/` = proposer une mise à jour à tous les utilisateurs** : mettre à jour `app/nouveautes.txt` (4 lignes au plus, montrées dans l'appli) et passer les tests avant.
- **Mises à jour dans l'appli** : `Updater.kt` lit `version.json` de la dernière release, vérifie l'empreinte SHA-256, installe avec `PackageInstaller`. Page : `checkUpdate`, `onUpdateInfo`, `onUpdateState`, `updateCard` dans `dev/app.html`. Test : `python3 dev/tests/majtest.py`.
- **Clé de signature** : jamais dans le dépôt (public). Secrets GitHub `COACHY_KEYSTORE_B64` et `COACHY_KEYSTORE_PASSWORD` ; Jonas garde une copie. Clé perdue = plus aucune mise à jour possible par-dessus l'appli installée. Sans ces secrets, la construction vérifie seulement que le code compile.
- **Page d'installation** : `docs/` → https://jonas971.github.io/coachy-taekwondo/ (`page.yml`, GitHub Pages en source « GitHub Actions »). Le QR code de l'appli (`APP_URL`, `APP_QR`) mène à cette page.
- **Icônes** : `python3 dev/icones.py` (une par coach, à partir des mascottes).

## Architecture de l'appli (dev/app.html)
- État persistant `P` (localStorage **`coachy-tkd-v1`**, constante `STORE`), créé par `fresh()` puis complété par les lignes `??=` de migration : **toute nouvelle donnée doit être ajoutée aux deux endroits**. Profil pratiquant : `P.tkd = { belt, leg, floor, space, club }`, jours maison `P.days`.
- État d'écran `S`, rendu complet par `render()` (innerHTML) ; actions via `data-act`, `data-*`.
- Horloge virtuelle (`S.now`) pour la simulation ; `APP` vrai dans l'APK ; `NATIVE` = pont Android.
- Rappels calculés en JS (`reminderAt`, `nextReminder`, `nextTip`, `nextRecap`) puis programmés en natif via `buildSchedule()`. Seulement les jours maison (`isHome`) ; aucun rappel, conseil ni bilan un jour de club (`isClub`). Un jour de club compte pour la série (`isTraining = isHome || isClub`) quand on touche « J'ai fait mon entraînement au club » (`clubDone`).
- Jeu : `Game` (XP, courbe de niveaux `need(l)`, série, jokers, coffres), `LEVEL_REWARDS` (objets, thèmes).
- Semaine : `forceDays()` place 2 séances « Force & gainage » (E + F) à ≥ 48 h, en évitant la veille du club ; les autres jours maison sont « Mobilité & équilibre » (G + H). `planFor(e)`.
- Séances : `workoutFor()` = `warmup` + `exercises` (créneaux par famille, `mdFor`, favoris, `P.upg`, espace réduit = pas d'exercice `space`) + `stretches`. Lecteur : `buildSteps()` (échauffement → tours → étirements ; exercice tenu d'un côté = 2 étapes, côté faible d'abord via `sideOrder()`).
- Lecteur (lot Ergonomie) : `S.player` = étape `k`, phase `work` / `ready` (compte à rebours) / `rest`, `did` (étapes faites, par `stepKey`) ; `enterStep`, `completeStep`, `skipStep`, `advance`, `endSession` ; séance gardée dans `P.resume` (`keepSession`, `resumable`). « Séance complète » seulement si toutes les étapes sont faites. Toute action du lecteur doit passer par ces fonctions.
- Progression : ressenti Trop dur / Juste bien / Facile → `applyProgress()` ; chaînes `next` de `tkd_data.py`. `personal()` : âge, sexe, moins de 18 ans (`young`).
- Éducatifs par étape (lot 3D-2) : `EDU` dans `app.html` (`step`, `k3d`, `sets`×`reps` par côté, `side` jambe/sens, `jump` + `noimpact`, `pivot`, `crit`). `eduRes()` applique la règle du sol ; `techFor()` construit le bloc « Technique de ton étape » (`w.tech`, `w.techMin`) ; dans `buildSteps()`, parties `tech` (un pas par côté, faible d'abord) puis `check` (auto-tests). `mountKickMini()` replace la 3D du lecteur après chaque `render()`. Attention : `data-leg` est réservé au choix de la jambe forte du profil.
- Tableau des qualités (`weekQual`, `P.qsets`) à la place de la carte des muscles. Plus de « corps tracé », de pesée ni de choix d'objectif.
- Identité visuelle taekwondo (variables CSS en tête de `app.html`) : ceinture noire `--ink` #16181D, dobok `--card` #FFFFFF, hong `--flame` #C8102E (action), chung `--chung` #0B4DA2 (sélection), or `--volt` #E0B13A (XP), fond `--chalk` #EDEEF1. Le bandeau d'accueil est traversé par la ceinture du profil (`heroBelt()`). Thèmes `THEMES` : ceinture noire, chung, dojang, hong, or, chung et hong, dobok de maître (clair, `light: true`) ; les clés restent celles de la v1.
- Accès de test : `window.__tkd` (état, `Game`, `planFor`, `buildSchedule`, `applyProgress`…).

## Équipe d'agents
Définis dans `.claude/agents/` : **chef-de-projet**, **chercheur**, **chercheur-coree** (sources coréennes : Kukkiwon, World Taekwondo, KCI, maîtres coréens ; recherche aussi en coréen ; demandé par Jonas le 22/12/2026), **critique-visuel**, **anatomie-mouvement**, **ergonomie** (demandés par Jonas le 23/12/2026 ; rapports dans `dev/critiques/`, sans modifier le code), **codeur**, **verificateur**.
Cycle d'une fonctionnalité : chef de projet (cadre, critères d'acceptation dans `PROJET.md`) → chercheur (sources dans `dev/recherche/`) → codeur (modifie `dev/`, construit) → vérificateur (tests, captures, relecture, verdict) → publication de la simulation → retour de Jonas.

## Historique des décisions importantes
- WebView plutôt que Kotlin/Compose (pas de SDK Android dans l'atelier, moins de risque de compilation).
- Démos : vidéos MuscleWiki abandonnées (ouvrir le navigateur), puis 2D, puis 3D MakeHuman + three.js ; mouvements décrits en angles (la conversion depuis la 2D était trop approximative). Coude limité à 132° (déformation de la peau au-delà).
- Niveaux : XP par niveau croissante puis plafonnée (~10 séances), une récompense à chaque niveau.
- iPhone : pas d'installation de fichier possible gratuitement ; option retenue si besoin = web app (GitHub Pages + « Sur l'écran d'accueil »), rappels limités sans serveur.
