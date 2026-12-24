# Bibliotheque low-poly de Vaeloria

## Objectif et principes

Le jeu ne charge jamais de modele 3D. Les fichiers FBX sont des sources de
production conservees pour rendre des images de reference, puis convertir ces
images en grilles ASCII colorees. Cette separation permet de reproduire les
sprites sans embarquer Blender ni les modeles dans le jeu distribue.

Le catalogue courant est `web/assets/lowpoly/models.json`. Il distingue :

- les sources suivies dans `web/assets/real-assets/` ;
- les rendus raster ignores par Git sous `web/artifacts/` ;
- les conversions ASCII locales, egalement ignorees par Git ;
- la revue de validation `web/artifacts/model-library-review-20261101/`.

Au 1er novembre 2026, le voyageur et ses trois apparences cosmetiques sont
publies. Les quatre creatures sont egalement branchees sur leurs rôles
coherents dans le jeu ; les autres ennemis conservent leurs silhouettes
historiques.

## Sources retenues

Toutes les sources de ce lot viennent de Quaternius et sont sous **CC0 1.0**.
Le texte de licence est copie a cote de chaque famille de fichiers.

| ID | Modele | Pack | Animations utiles | Usage |
| --- | --- | --- | --- | --- |
| `wolf` | `Wolf.fbx` | Animal Pack Vol.2 | `Idle`, `Walking` | loup de Valombre, loup de givre |
| `bat` | `Bat.fbx` | Monster Pack Animated | `Bat_Flying`, attaques, mort | ombre, spectre, nuisible volant |
| `skeleton` | `Skeleton.fbx` | Monster Pack Animated | `Skeleton_Idle`, `Skeleton_Running` | gardien, armure animee, squelette |
| `dragon` | `Dragon.fbx` | Monster Pack Animated | `Dragon_Flying`, attaques, mort | behemoth, boss regional, Dernier Roi |

Pages de reference :

- animaux : https://quaternius.com/packs/ultimateanimatedanimals.html
- monstres : https://quaternius.com/packs/animatedmonster.html
- miroir exact des fichiers recuperes :
  https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius

Le miroir conserve des archives plus anciennes que les pages actuelles. Le
`Wolf.fbx` appartient notamment a l'ancien `Animal Pack Vol.2` ; la page actuelle
des animaux est une reference de catalogue, pas une preuve que le fichier est
identique a la version actuelle.

## Production du premier lot

Le rendu commun utilise une camera orthographique elevee a 58 degres et des
images 384 x 512. `--auto-frame` calcule le cadrage depuis les limites du modele.
Les noms d'actions acceptent maintenant les variantes Quaternius :

- `Idle`, `Skeleton_Idle` ;
- `Walking`, `Run`, `Running`, `Flying` ;
- surcharge possible avec `--idle-action` et `--walk-action`.

Le parent commun tourne aussi les armatures secondaires, notamment les yeux
separes de la chauve-souris et du dragon. Sans cela, le corps tournait mais les
yeux restaient dans leur orientation d'origine.

### Correction des materiaux et palette

La chauve-souris, le squelette et le dragon paraissaient presque noirs avec le
shader importe. Un premier rendu en `Emission` totalement plat a rendu les
formes visibles, mais l'utilisateur a juge les sprites des mobs peu convaincants.
La version courante applique donc deux corrections :

1. une palette propre a Vaeloria pour les materiaux nommes ;
2. un shader Principled reconstruit avec un plancher d'emission, afin de garder
   les volumes et les facettes du low-poly.

| Modele | Theme | Emission | Rendu |
| --- | --- | --- | --- |
| loup | bleu-gris sombre | 0.2 | volumes d'origine, teinte de nuit |
| chauve-souris | violet, ventre ocre, yeux ardents | 0.35 | ombre volante |
| squelette | ivoire | 0.25 | os lisibles sans devenir blancs |
| dragon | rouge sombre, ailes noires, ventre braise | 0.35 | boss massif |

Les valeurs sont dans `materialTransform` du manifeste et dans le rapport
Blender. Les anciens essais noirs et les aplats sont conserves uniquement comme
archives. Une image sombre ou dont le contenu touche le bord doit etre rejetee.

## Sorties du lot

Chaque modele possede 36 PNG : une pose de repos et huit phases de mouvement
dans les quatre directions. Quatre planches 3 x 3 de 1152 x 1536 sont assemblees
par modele. Les 144 PNG sont ensuite convertis localement dans deux formats :

- 90 x 60 pour la revue de detail ;
- 60 x 40 pour evaluer la lisibilite a la taille de la carte.

Les deux sorties conservent les caracteres ASCII imprimables, les couleurs RGB
et la couverture par cellule.

Emplacements :

- loup : `web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101/`
- chauve-souris : `web/artifacts/real-assets/quaternius-monsters/bat-theme-20261101/`
- squelette : `web/artifacts/real-assets/quaternius-monsters/skeleton-theme-20261101/`
- dragon : `web/artifacts/real-assets/quaternius-monsters/dragon-theme-20261101/`

Conversions :

- detail 90 x 60 : `web/artifacts/ascii-creature-<modele>-themed-20261101/`
- carte 60 x 40 : `web/artifacts/ascii-creature-<modele>-map-20261101/`

La revue cote a cote est disponible a l'adresse locale :

`http://127.0.0.1:4173/artifacts/model-library-review-20261101/index.html`

Elle anime la source rasterisee et le canvas ASCII, avec les quatre directions,
la pause, l'avance image par image et le choix entre les deux densites.

## Reproduction

Exemple du loup :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb 'web/assets/real-assets/quaternius-animals/Wolf.fbx' `
  --output-dir web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101 `
  --character WolfArmature --direction-offset 270 --auto-frame `
  --theme wolf --material-gamma 1 --material-emission 0.2 `
  --rebuild-shaded-materials `
  --license CC0 `
  --source-url https://quaternius.com/packs/ultimateanimatedanimals.html

python web/tools/lowpoly/compose_actor_grid.py `
  --input-dir web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101 `
  --output-dir web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101/sheets `
  --prefix wolf

node web/tools/skills/ascii-local/scripts/convert.mjs `
  --input-dir web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101/frames `
  --output web/artifacts/ascii-creature-wolf-themed-20261101 `
  --width 90 --height 60 --background black --black-cutoff 4 `
  --charset detailed --dither none --directional

node web/tools/skills/ascii-local/scripts/convert.mjs `
  --input-dir web/artifacts/real-assets/quaternius-animals/wolf-theme-20261101/frames `
  --output web/artifacts/ascii-creature-wolf-map-20261101 `
  --width 60 --height 40 --background black --black-cutoff 4 `
  --charset detailed --dither none --directional
```

Pour un monstre sombre, reprendre `materialTransform` du manifeste. Le
squelette utilise `--theme skeleton --material-gamma 1
--material-emission 0.25 --rebuild-shaded-materials`. Les options
`--flat-materials` et les anciens rendus sont conserves pour comparaison, mais
ne sont plus la sortie de production.

Verifications :

```powershell
node web/tools/lowpoly/build_model_library_review.mjs
python web/tools/lowpoly/validate_frame_bounds.py
node --test web/tests/*.test.mjs
```

## Verification du 1er novembre 2026

- Les 4 hashes de modeles et les licences CC0 sont verifies.
- Les 144 PNG font 384 x 512 et ne touchent jamais le bord : marge minimale
  observee de 9 px pour la chauve-souris, 15 px pour le loup, 28 px pour le
  dragon et 45 px pour le squelette.
- Les 8 conversions finales contiennent 36 frames chacune, neuf par direction :
  144 frames de detail 90 x 60 et 144 frames de carte 60 x 40.
- La revue charge quatre sources de 384 x 512 et quatre canvas non vides.
- Chrome : quatre canvas colores dans les deux densites, changement de
  direction, choix 90 x 60 / 60 x 40 et avance d'image sans erreur console.
  La vue 390 x 844 ne deborde pas horizontalement.
- 109 tests Node passent, dont les hashes, les noms d'actions, les sorties
  completes et la provenance de la bibliotheque.

## Publication dans le jeu, 1er novembre 2026

Le module genere `web/src/playable-creatures.mjs` contient 36 poses par modele,
soit 144 poses au total, issues des conversions carte 60 x 40. Le rendu les
charge sans PNG ni FBX.

Correspondances publiees :

| Ennemi | Modele | Regle |
| --- | --- | --- |
| `wolf` et noms contenant `Loup` | loup | loup de Valombre et loup de givre |
| `shade`, noms contenant `Ombre` ou `spectre` | chauve-souris | ombres et spectres |
| `sentinel`, Gardien de Cendre | squelette | gardien de l'abbaye |
| `last-king`, Dernier Roi | dragon | boss final |

Les autres boss et creatures regionales gardent les silhouettes historiques :
le dragon ne represente pas tous les boss et le squelette ne remplace pas les
crabes, sangsues ou araignees. Le loup, l'ombre, le Gardien et le Dernier Roi
sont orientes vers le joueur ; les deux creatures volantes utilisent leur cycle
de vol.

Le combat, les points de vie, les attaques, les sauvegardes et les collisions
restent inchanges. Il s'agit uniquement du rendu ASCII sur la carte.

## Limites et suites

- La chauve-souris et le dragon n'ont pas d'animation `Idle` distincte ; leur
  reference de repos est la premiere image de `Flying`.
- Le squelette utilise `Running` comme mouvement de reference ; la cadence
  devra etre ralentie dans le jeu.
- L'orientation du loup est corrigee par 270 degres, mais la qualite de la
  silhouette doit encore etre validee visuellement en mouvement.
- Le rendu en aplats, valide techniquement mais rejete visuellement, est
  conserve comme archive ; la sortie courante utilise les volumes eclaires et
  la palette Vaeloria.
- Aucun modele ne fournit encore les attaques, degats et morts necessaires aux
  animations de combat.
- Les PNJ Mira, Orren, Lys et le musicien n'ont pas encore leurs propres
  modeles low-poly. La prochaine passe devra adapter le squelette humain
  Quaternius avec des coiffures, vetements et accessoires distincts.
- Les decors, batiments, arbres, coffres et objets de quete demanderont un
  catalogue separe ; ils ne doivent pas etre melanges aux sprites de creatures.
