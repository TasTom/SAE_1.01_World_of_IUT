# Bibliotheque de decors low-poly

## Portee

Ce lot prepare des props statiques pour les cartes de Vaeloria. Les modeles
sources restent des FBX ou GLB CC0 ; le jeu utilise uniquement leurs grilles
ASCII colorees. Le catalogue est maintenant publie localement dans les cartes
fixes.

Le catalogue courant est `web/assets/lowpoly/props.json`. Il contient trente-trois
assets, chacun rendu en quatre orientations et converti en ASCII 64 x 32.

## Sources CC0

| ID | Usage | Source |
| --- | --- | --- |
| `tree1` | arbre, foret, Valombre | Nature Pack Essentials vol.3 |
| `bush2` | buisson et sous-bois | Nature Pack Essentials vol.3 |
| `rock1` | rocher, montagne, ruine | Nature Pack Essentials vol.3 |
| `well` | puits de Clairval | Farm Buildings |
| `fence` | barriere et limite de champ | Farm Buildings |
| `chest` | coffre et butin | Updated Modular Dungeon |
| `torch` | lumiere d'abbaye ou de donjon | Updated Modular Dungeon |
| `column` | colonne d'abbaye ou ruine | Updated Modular Dungeon |
| `arch` | arche de donjon ou passage | Updated Modular Dungeon |
| `grass-tuft` | touffe d'herbe, sol et lisiere | Vaeloria handmade ground props |
| `flower-cluster` | fleurs basses, village et clairiere | Vaeloria handmade ground props |
| `mushroom-cluster` | champignons, sous-bois et crypte | Vaeloria handmade ground props |
| `old-stump` | souche moussue, foret et ruine | Vaeloria handmade ground props |
| `barrel` | tonneau, atelier et taverne | Vaeloria handmade town furniture |
| `crate` | caisse, marche et reserve | Vaeloria handmade town furniture |
| `bench` | banc, place et feu de camp | Vaeloria handmade town furniture |
| `signpost` | panneau, carrefour et entree | Vaeloria handmade town furniture |
| `broken-wall` | mur brise, crypte et refuge | Vaeloria handmade ruin modules |
| `ruined-corner` | angle de ruine et enceinte | Vaeloria handmade ruin modules |
| `broken-arch` | porte effondree et sanctuaire | Vaeloria handmade ruin modules |
| `rubble-pile` | gravats et pierres dispersees | Vaeloria handmade ruin modules |
| `plank-bridge` | passerelle de bois et ponton | Vaeloria handmade bridge modules |
| `stone-bridge` | pont de pierre et passage monumental | Vaeloria handmade bridge modules |
| `rope-bridge` | passerelle de corde et marais | Vaeloria handmade bridge modules |
| `broken-bridge` | pont rompu et acces perdu | Vaeloria handmade bridge modules |
| `pine-tree` | conifere des montagnes et du givre | Vaeloria handmade biome trees |
| `willow-tree` | saule des marais et de la cote | Vaeloria handmade biome trees |
| `ancient-tree` | grand arbre de la Sylve et des Brumes | Vaeloria handmade biome trees |
| `dead-tree` | arbre mort des Sables et des Scories | Vaeloria handmade biome trees |
| `market-awning` | auvent d'etal et de marche | Vaeloria handmade modular buildings |
| `porch-roof` | porche et avancee de toit | Vaeloria handmade modular buildings |
| `timber-wall` | mur a colombages et jardinet | Vaeloria handmade modular buildings |
| `town-gate` | porte de ville et seuil | Vaeloria handmade modular buildings |

Les fichiers exacts, leurs hashes et les licences sont dans
`web/assets/real-assets/quaternius-scenery/SOURCE.md` et
`web/assets/real-assets/vaeloria-ground/SOURCE.md` et
`web/assets/real-assets/vaeloria-town/SOURCE.md` et
`web/assets/real-assets/vaeloria-ruins/SOURCE.md` et
`web/assets/real-assets/vaeloria-bridges/SOURCE.md` et
`web/assets/real-assets/vaeloria-trees/SOURCE.md` et
`web/assets/real-assets/vaeloria-buildings/SOURCE.md`. Tous sont sous CC0 1.0.

## Rendu statique

`web/tools/lowpoly/render_static_prop.py` differe du rendu des personnages :
il ne recherche aucune animation et produit quatre vues fixes. Il applique :

- une camera orthographique elevee a 58 degres ;
- un cadrage automatique depuis les limites du modele ;
- des contours Freestyle ;
- des materiaux Principled reconstruits avec une petite emission ;
- une marge de securite configurable.

Le rendu brut sans reconstruction des materiaux etait presque noir pour tous
les props testes. La version courante utilise gamma 1 et emission 0.25, ce qui
conserve les couleurs de feuillage, de bois et de pierre.

L'arche a d'abord touche le haut et le bas de son cadre. Elle a ete rendue a
nouveau avec `--frame-padding 1.55`, et non acceptee telle quelle.

Exemple de reproduction :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_static_prop.py -- `
  --glb 'web/assets/real-assets/quaternius-scenery/nature/Tree1.fbx' `
  --output-dir web/artifacts/real-assets/quaternius-scenery/tree1-prop-20261101 `
  --name tree1 --material-gamma 1 --material-emission 0.25 `
  --rebuild-shaded-materials --license CC0 `
  --source-url https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius
```

## Conversion ASCII

Les quatre sorties sont converties localement sans redessin :

```powershell
node web/tools/skills/ascii-local/scripts/convert.mjs `
  --input-dir web/artifacts/real-assets/quaternius-scenery/tree1-prop-20261101/frames `
  --output web/artifacts/ascii-prop-tree1-20261101 `
  --width 64 --height 32 --background black --black-cutoff 4 `
  --charset detailed --dither none
```

Le format 64 x 32 compense la hauteur des cellules monospace : une source
carree reste visuellement proche d'un carre dans le jeu.

`web/src/local-ascii-asset.mjs` expose `localAsciiStaticFrames` pour aligner
les quatre orientations sur un meme ancrage de sol.

Les quatre vegetaux de sol sont construits par
`web/tools/lowpoly/build_vaeloria_ground_models.py`, puis rendus par le meme
outil. Leur source reproductible ne depend d'aucun asset tiers :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_ground_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-ground
```

Les quatre meubles sont construits de la meme facon par
`build_vaeloria_town_models.py`. Ces generateurs sont deterministes : une
nouvelle execution sur la meme version de Blender produit les memes hashes GLB.

Les quatre ruines sont produites par `build_vaeloria_ruins_models.py`. Le
generateur assemble des blocs, gravats et taches de mousse sans texture externe.

Les quatre ponts sont produits par `build_vaeloria_bridge_models.py` et restent
des surcouches decoratives : ils ne creent aucune traversee et ne changent pas
la grille de collision.

Les quatre arbres de biome sont produits par `build_vaeloria_tree_models.py`.
Ils conservent `Tree1.fbx` comme reference de Clairval et Roncenoire.

Les quatre elements de batiment sont produits par
`build_vaeloria_building_models.py`. Ils servent d'habillage aux places, ateliers
et auberges existants et ne remplacent pas leurs empreintes historiques.

## Revue

La revue est generee par :

```powershell
node web/tools/lowpoly/build_prop_library.mjs
python web/tools/lowpoly/validate_prop_bounds.py
```

Page locale :

`http://127.0.0.1:4173/artifacts/prop-library-review-20261101/index.html`

Elle affiche, pour chaque prop, la source rasterisee et le canvas ASCII, avec
les quatre orientations. Elle n'ecrit aucune sauvegarde et ne modifie pas les
cartes.

## Verification

- Trente-trois sources CC0 et trente-trois hashes de modeles verifies.
- 132 PNG 384 x 384, quatre vues par prop.
- 132 frames ASCII 64 x 32, quatre orientations par prop.
- Aucun cadre vide et aucune silhouette rognee.
- Marges minimales observees : 27 px a droite pour le buisson, 28 px en haut
  pour l'arche, 33 px en haut pour le coffre.
- Les hashes, conversions, ancrages communs et regles du catalogue restent
  couverts par la suite actuelle de 133 tests Node.

## Premiere integration dans les cartes, 4 novembre 2026

`web/assets/lowpoly/prop-placement.json` est la source de verite des placements.
La premiere passe contient 80 regles : 79 ancrages fixes et une regle de coffre
qui suit les entites encore presentes dans la carte courante. La passe de
vegetation ajoute 88 couvertures de sol, la passe de mobilier 29 meubles, la
passe de ruines 52 modules, la passe de ponts 12 passerelles, la passe d'arbres
16 variantes et la passe de batiments 35 elements, soit 312 regles au total.
Les 45 lieux fixes recoivent au moins un decor ; les trois etages de donjon
gardent leurs propres volumes et seuls leurs coffres utilisent la regle
dynamique.

La passe ajoute notamment :

- deux reperes aux deux approches de chacune des huit villes regionales ;
- un repere a l'entree de chaque lieu sauvage, sanctuaire, crypte et donjon fixe ;
- une arche centrale au Carrefour et deux reperes a la Citadelle ;
- les placements deja visibles dans Clairval, Roncenoire et l'Abbaye.
- des tonneaux pres des ateliers, des caisses pres des marches et des bancs pres
  des feux de camp dans les huit villes regionales ;
- quatre meubles a Clairval et un panneau au Carrefour.
- des arches brisees et gravats dans les sanctuaires, des murs et gravats dans
  les cryptes, puis des angles et murs dans les donjons fixes ;
- deux modules de ruine a l'Abbaye de Cendre et a la Citadelle, ainsi qu'au
  Carrefour.
- des passerelles de bois a Clairval, dans les Marches noyees et sur les
  pontons cotiers ;
- des passerelles de corde dans les zones humides, un pont de pierre dans les
  Hautes brumes et un acces rompu sur la Cote.
- un arbre de biome dans chacun des seize lieux sauvages et sanctuaires
  regionaux : saules des rives, pins des hauteurs, arbres anciens et arbres
  morts.
- neuf auvents de marche, neuf porches, neuf murs a colombages et huit portes
  de ville dans les zones urbaines.

La passe de vegetation de sol ajoute deux petits decors dans 44 des 45 lieux
fixes, choisis sur des cases libres et hors interaction. Le pont du Vaisseau des
veuves reste volontairement nu : son tablier de bois n'offre pas de sol naturel
compatible. La distribution est calculee une seule fois par
`web/tools/lowpoly/plan_ground_props.mjs`, puis figee dans le JSON de placement.
Les ruines sont reparties de la meme facon par
`web/tools/lowpoly/plan_ruin_props.mjs`, avec un controle des sols mineraux et
des entites voisines.
Les ponts utilisent `plan_bridge_props.mjs`, qui les limite aux surfaces deja
praticables et evite de suggerer une nouvelle traversee.
Les arbres de biome sont places par `plan_tree_props.mjs` dans les lieux
sauvages et sanctuaires, selon la region et la palette du sol.
Les elements de batiment sont repartis par `plan_building_props.mjs` pres des
services urbains, sans modifier les empreintes des maisons.

`prop-placement.mjs` resout les placements dynamiques et les trie par pied, puis
par `x` et identifiant. `pilot-canvas.mjs` dessine une ombre de contact, applique
la palette du biome et conserve des variantes deterministes : orientation,
petite variation d'echelle, decalage lateral limite et miroir des seuls props
naturels. Aucun tirage `Math.random` n'intervient. Les props ont un cache separe
des personnages et des creatures. Les grands props deviennent semi-transparents
lorsque les pieds du voyageur passent derriere leur silhouette opaque ; cela
evite de cacher completement l'avatar sans changer l'ordre de tri.

Les collisions, entites, quetes, combats et sauvegardes restent inchanges. Les
decors sont volontairement sans collision dans ces cartes historiques, ce qui
preserve la compatibilite des positions sauvegardees. Les arbres, rochers et
colonnes sont ancres en priorite sur les silhouettes deja solides ; les petits
decors d'approche restent purement visuels.

Les conseils de la session Perplexity du 4 novembre convergent avec cette
approche : separer le pied du sprite, l'empreinte de collision et la cle de tri
en `Y`; conserver les trous du sprite transparents; utiliser une ombre de
contact; varier par hash et limiter les repetitions. Ces conseils ne remplacent
pas une validation artistique par l'utilisateur.

## Verification

- 312 regles de placement, 311 placements fixes et une regle dynamique de coffre.
- Trente-trois modeles ASCII, quatre orientations et un ancrage de sol partage par
  chaque modele.
- Les 45 lieux fixes ont au moins un decor et aucun placement fixe ne masque
  une entite au moment de sa publication.
- 88 couvertures de sol reparties dans 44 lieux, sur des cases libres ; le pont
  du Vaisseau des veuves est volontairement exclu.
- 29 meubles dans le village, les huit villes et le Carrefour, uniquement sur
  des cases libres.
- 52 modules de ruine dans 26 lieux, sur des sols mineraux compatibles ; le pont
  du Vaisseau des veuves reste exclu.
- 12 ponts dans 11 lieux, uniquement sur des cases de bois, pierre ou rivage
  deja praticables.
- 16 arbres de biome dans les seize lieux sauvages et sanctuaires regionaux,
  sur des sols compatibles et hors entites.
- 35 elements de batiment dans Clairval et les huit villes regionales,
  uniquement sur des cases libres.
- Onze palettes deterministes : Valombre, les huit regions, le Carrefour, la
  Citadelle et les profondeurs.
- 133 tests Node passent, dont l'unicite et les bornes des placements, la
  disparition des coffres deja lootes, les variantes colorees et le cache de
  rendu regional.
- L'audit des 18 candidats de maisons confirme qu'aucune case actuellement
  praticable ne serait bloquee et qu'aucune migration de sauvegarde n'est
  necessaire. Cet audit ne publie aucun prefab.
- Chrome recharge la partie en Clairval sans erreur ni avertissement de
  console. La verification artistique subjective des nouvelles compositions
  reste ouverte.

## Limites et suite

- Les grandes architectures et les barrieres longues utilisent encore un seul
  ancrage ; un decoupage en tranches sera necessaire quand des props couvriront
  plusieurs cases. Le fondu derriere les grands props est une aide, pas un
  decoupage du tronc et de la canopee.
- Le catalogue contient des elements modulaires, mais pas encore de maisons
  completes assemblables, de tentes ou de mobilier anime. Les ruines et ponts
  restent des modules statiques ; ils ne composent pas encore de salles ou de
  traverses completes.
- Les objets animes demanderont des frames supplementaires. La torche et le
  coffre restent statiques pour l'instant.
- Les appareils mobiles physiques et la validation artistique finale restent a
  effectuer.
