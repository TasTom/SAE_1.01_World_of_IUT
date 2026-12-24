# Maisons completes — revue d'empreinte

## Statut

Les quatre prefabs sont **publies localement dans le jeu depuis le 4 novembre
2026**, apres validation visuelle et correction du plan de pose.

- `web/assets/lowpoly/houses.json` : `published-local`, quatre modeles :
  chaumiere, maison de ville, forge et herboristerie.
- `web/assets/lowpoly/house-placement.json` : 40 placements, 9 zones.
- Chaque facade 8 x 3 recoit deux maisons 4 x 3.
- Les facades nommees de Clairval utilisent leur prefab : FORGE recoit la forge,
  HERBES recoit l'herboristerie. Les autres facades alternent chaumiere et
  maison de ville.
- Aucune collision ni sauvegarde n'est modifiee : toutes les cases couvertes
  etaient deja bloquees.
- Le catalogue de decors reste a 33 props et 312 regles dans
  `prop-placement.json`; les maisons vivent dans leur propre fichier.

## Sources et rendu

- Generateur : `web/tools/lowpoly/build_vaeloria_house_models.py`.
- Rendu : `render_static_prop.py`, quatre vues 512 x 512 par maison.
- Conversion : `ascii-local`, quatre grilles 96 x 48 par maison.
- Licences et hashes : `web/assets/real-assets/vaeloria-houses/`.
- Revue des volumes : `node web/tools/lowpoly/build_house_review.mjs`.
- Controle de cadrage : `python web/tools/lowpoly/validate_house_bounds.py`.

| Maison | Empreinte du modele | Entree du modele | Role |
| --- | --- | --- | --- |
| chaumiere | 3 x 3 cases | x=1, y=3 | facades generiques |
| maison de ville | 3 x 3 cases | x=1, y=3 | facades generiques |
| forge | 3 x 3 cases | x=1, y=3 | FORGE a Clairval |
| herboristerie | 3 x 3 cases | x=1, y=3 | HERBES a Clairval |

L'empreinte 3 x 3 decrit le modele, pas la pose finale : chaque sprite est
dessine dans une moitie de facade de 4 x 3 cases (voir ci-dessous).

La forge est en pierre sombre avec bandes de fer, porte double, fenetre de four
chaude et enclume dans la cour. L'herboristerie a un toit moussu, des bottes
d'herbes suspendues, des jardineres et une enseigne en forme de feuille. Le jeu
distingue ainsi les deux batiments nommes de Clairval.

## Correction de la revue visuelle

La premiere pose candidate placait une maison 3 x 3 sur un batiment de ville.
L'audit de collision etait correct, mais la revue visuelle a revele deux
problemes :

1. Dans `web/src/world.mjs`, `house()` construit une facade bloquee de **8 x 3**
   cases. Le candidat 3 x 3 n'en couvrait qu'un fragment.
2. A l'echelle `0.25`, le dessin utile du prefab (environ 50 x 21 cellules)
   tombait a environ 1,6 x 1,3 case : la maison etait presque invisible et
   l'ancienne facade restait apparente.

La pose publiee corrige les deux points :

- deux sprites par facade, chacun ancre au bas d'une moitie de 4 x 3 cases ;
- echelle `0.66` : la chaumiere mesure environ 4,13 x 3,47 cases, la maison de
  ville 3,96 x 3,96 cases ; la paire couvre toute la facade 8 x 3 ;
- leger decalage sud de `0.32` case pour aligner le porche sur la derniere
  rangee de la facade ;
- chaque moitie possede sa propre porte au bas de son empreinte, sur une case
  libre et sans entite ;
- le renderer efface le rectangle 8 x 3 de l'ancienne facade avant de dessiner
  la paire (`prop.building`), afin qu'aucun glyphe de l'ancien toit ne traverse
  les pixels transparents des sprites.

Les deux maisons d'une facade utilisent le meme prefab. Les facades generiques
alternent chaumiere et maison de ville ; FORGE recoit deux forges et HERBES deux
herboristeries. La variation de biome continue de s'appliquer, mais sans
miroir, sans variation d'echelle et sans decalage, pour conserver l'alignement
exact sur l'empreinte.

## Pose publiee

- 20 facades auditees, deux maisons chacune, soit 40 placements.
- Clairval possede quatre facades (AUBERGE, ARCHIVES, FORGE, HERBES), donc huit
  maisons ; les huit autres villes ont deux facades et quatre maisons chacune.
- `house-placement-candidates.json` conserve les 20 candidats
  (`candidate-pending-user-approval`) comme source de verite des facades. Les
  deux premières paires gardent leurs identifiants historiques ; les facades
  nommees de Clairval utilisent `house-plan-village-forge` et
  `house-plan-village-herbalist`.
- `house-activation-audit.json` conserve l'audit historique
  (`audit-pending-manual-approval`) : 20/20 candidats neutres, 0 a revoir,
  0 migration de sauvegarde.
- `house-activation.json` enregistre la decision
  (`activated-by-user-2026-11-04`) et les compteurs reels : 20 candidats,
  40 placements, 2 maisons par facade.
- `playable-props.mjs` expose `HOUSE_PLACEMENTS` separement de
  `PROP_PLACEMENTS`; `propPlacementsFor()` fusionne les deux listes a l'affichage.

Pages locales (serveur `node web/tools/serve.mjs`) :

- `http://127.0.0.1:4173/house-placement-review.html` : comparaison avant/apres
  sur les cartes reelles.
- `http://127.0.0.1:4173/artifacts/house-prefab-review-20261104/index.html` :
  revue des volumes et des conversions.

## Verification

- Quatre sources GLB CC0 et quatre hashes.
- Seize images 512 x 512 et seize grilles ASCII 96 x 48.
- 20 facades 8 x 3 verifiees : toutes les cases sont deja bloquees.
- 40 empreintes 4 x 3 verifiees : entierement bloquees, portes libres, sans
  entite.
- Aucune case praticable n'est bloquee, aucune migration de sauvegarde.
- Les deux portes de chaque facade sont separees et alignees sur les deux
  moities.
- Occlusion opt-in : une maison s'estompe quand le joueur passe derriere elle.
- 137 tests Node passent, dont la provenance, les conversions, la pose par
  paires, les portes, l'audit et le rendu des decors.
- Revue visuelle : capture `web/artifacts/house-activation-20261104/placement-review-pairs.png`,
  avec la facade historique a gauche et la paire publiee a droite.
- Facades nommees de Clairval : captures `forge-zoom.png`, `herbes-zoom.png`,
  `forge-in-game.png` et `herbalist-in-game.png`. La forge lit en pierre sombre
  et l'herboristerie en vert moussu ; les libelles FORGE et HERBES restent
  lisibles.

## Limites restantes

- Les maisons remplacent visuellement les facades ; elles n'ont pas encore
  d'interieur ni de transition de porte.
- Les deux moities d'une facade partagent le meme modele. Une variation de
  modele par moitie pourra etre ajoutee plus tard sans changer les collisions.
- L'ancien libelle de batiment (AUBERGE, ARCHIVES, etc.) reste affiche au-dessus
  de la facade.
- La page de comparaison est un outil de revue interne, pas une interface de jeu.

Ne pas transformer les maisons en simples decors sans collision : le joueur
pourrait les traverser. Toute nouvelle pose doit rester sur des cases deja
bloquees ou faire l'objet d'une migration de sauvegarde explicite.
