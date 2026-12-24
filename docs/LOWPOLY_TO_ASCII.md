# Assets low-poly vers ASCII

## Direction retenue

Le 31 octobre 2026, l'utilisateur precise que les petits sprites et leurs
animations doivent etre construits avant conversion comme de vrais assets
top-down. Les sources peuvent etre des modeles low-poly libres ou des modeles
generes localement. Une vue orthographique elevee, proche de l'isometrique,
doit rester coherente entre les quatre orientations et les differentes poses.

Le rendu final du jeu reste exclusivement du texte ASCII colore. Les modeles
3D, les images OpenGL et les PNG de travail sont des intermediaires de
production.

## Premiere chaine implementee

Le manifeste `web/assets/lowpoly/assets.json` declare le voyageur :

- modele low-poly procedural construit par Blender ;
- quatre directions et trois poses par direction ;
- camera orthographique fixe a 58 degrees d'elevation ;
- cadres de 240x160 pixels assembles en planches de 720x160 ;
- conversion cible de 180x40 cellules, soit trois cadres de 60x40.

Le generateur `web/tools/lowpoly/render_sprite_sheet.py` emploie les couleurs
de la tenue existante, une lumiere controlee et des contours noirs. Il ne
depend d'aucun addon ni d'aucun asset telecharge. Blender 5.2.1 a servi au
premier rendu reel.

Generer les quatre planches :

```powershell
node web/tools/render-lowpoly-sprites.mjs --asset traveler `
  --output-dir web/artifacts/lowpoly-poses/traveler-review --save-blend
```

Si Blender n'est pas au chemin Windows par defaut, definir `BLENDER_PATH` ou
passer `--blender <chemin>`. Le dossier de sortie contient les quatre PNG, le
rapport de camera et, avec `--save-blend`, la scene editable.

## Controle local

Pillow est utilise uniquement pour verifier rapidement le cadrage et produire
une planche de comparaison. Cette conversion locale n'est pas presentee comme
un export d'Image to ASCII.

```powershell
node web/tools/convert-lowpoly-preview.mjs `
  --input web/artifacts/lowpoly-poses/traveler-review `
  --output-dir web/artifacts/lowpoly-poses/traveler-review/preview
```

La page produite est
`web/artifacts/lowpoly-poses/traveler-review/preview/review.html`. Elle affiche
chaque rendu Blender a cote de la grille ASCII coloree, avec la mention
`revue pending`.

Le controle a confirme :

- quatre planches de 720x160 et quatre grilles de 180x40 ;
- trois cadres de meme taille dans chaque orientation ;
- silhouette centree avec une marge stable autour de chaque personnage ;
- tete, capuche, cape, bras, jambes et changement de pas visibles apres
  reduction ;
- aucune image raster chargee par les donnees du jeu.

La comparaison visuelle finale reste a effectuer avec l'utilisateur. Le rendu
low-poly est volontairement plus simple que les grands portraits ComfyUI ; il
doit surtout produire des poses coherentes et lisibles a la taille de la carte.

## Passage vers l'asset de production

Pour chaque direction :

1. charger `traveler-<direction>-source.png` dans Image to ASCII ;
2. choisir Detail 180, Dense, Invert desactive et Color active ;
3. exporter le HTML ;
4. extraire les donnees avec `web/tools/import-ascii-html.py` ;
5. verifier une grille de 180x40 et trois cadres de 60x40 ;
6. consigner le fournisseur, la palette, les couleurs et les hashes dans la
   provenance ;
7. comparer les quatre orientations en marche avant de modifier
   `web/assets/ascii/actor-sources.json` et `web/src/actor-poses.mjs`.

Une conversion locale, meme reussie, ne doit pas etre enregistree comme export
du site. Le pipeline de production conserve cette distinction.

## Limites de la premiere passe (etat historique)

- Le premier modele procedural ne remplace encore aucun sprite livre.
- L'import direct de fichiers GLB ou OBJ libres reste a ajouter au generateur.
- L'export production Image to ASCII n'a pas encore ete execute ; l'acces
  navigateur automatise etait indisponible pendant cette passe.
- Le cycle ne contient que trois poses, sans interpolation 3D dans le jeu.
- Les autres habitants et ennemis conservent leurs assets actuels.

## Essai des exports du site, 31 octobre 2026

Les quatre planches originales ont ete chargees sur Image to ASCII, puis
exportees en HTML avec Detail 240, Dense, Invert desactive et Color active.
Le site produit des grilles de 240 x 27 caracteres : trois poses de 80 x 27.
Ce format observe remplace, pour cet essai, la cible supposee de 180 x 40.
Les HTML du site et les JSON/TXT extraits sont conserves dans
`web/artifacts/lowpoly-poses/traveler-review/website-20261031/`, dossier ignore
par Git. Les hashes des sources et exports sont dans `provenance.json`.

Une tentative intermediaire a etire les images verticalement pour obtenir
180 x 40 ; elle deforme les proportions et n'est pas retenue. Les exports
240 x 27 utilisent les PNG Blender originaux, sans deformation.

La page `website-20261031/review.html`, reconstruite par
`node web/tools/review-lowpoly-site.mjs`, compare les sources et les trois poses
animees dans chaque direction. L'apercu applique un gamma de 0,45 aux couleurs,
comme le voyageur existant, sans modifier les exports ni les caracteres.
Les quatre grilles et leurs couleurs ont ete controlees ; les trois poses sont
distinctes dans chaque vue. Le personnage reste petit et peu contraste dans
la source : cet essai n'etablit pas encore une qualite artistique suffisante.
Rien n'a ete integre au jeu, en attendant comparaison et validation.

## Variante mieux cadree et eclairee

Le manifeste `web/assets/lowpoly/traveler-detailed.json` conserve le meme
modele et la camera elevee a 58 degres, mais rapproche le cadrage et renforce
la lumiere. Il ne remplace pas le manifeste historique.

```powershell
node web/tools/render-lowpoly-sprites.mjs --asset traveler `
  --manifest web/assets/lowpoly/traveler-detailed.json `
  --output-dir web/artifacts/lowpoly-poses/traveler-detailed-v2-20261031 --save-blend
node web/tools/review-lowpoly-site.mjs `
  --input web/artifacts/lowpoly-poses/traveler-detailed-v2-20261031/website
```

Les douze poses du rendu retenu ont ete controlees dans leurs cadres de
240 x 160 : le pixel significatif le plus proche du bord est a huit pixels
ou plus. Un premier cadrage plus serre coupait les pieds et a ete ecarte.
La variante retenue a ete convertie sur le site en Dense, Detail 240,
couleur activee et inversion desactivee ; les quatre exports produisent
240 x 27 cellules et leurs couleurs correspondent a leurs sources respectives.
La revue, les PNG, le rapport Blender, les HTML et leurs hashes sont dans le
dossier de sortie ignore par Git. Aucun sprite du jeu n'a ete remplace.

L'eclairage ameliore la lisibilite dans la page de revue, mais le modele reste
volontairement simple et l'apparence en jeu n'a pas ete validee. La revue
artistique de l'utilisateur reste necessaire avant integration.

## Reference confirmee et essai de proportions

L'utilisateur prefere les proportions du voyageur actuellement jouable.
Celui-ci reste en jeu et constitue la reference pour les prochains essais.
La variante `web/assets/lowpoly/traveler-proportions.json` essaie une silhouette
plus elancee ; elle n'est ni identique ni approuvee. Les bandes visibles et la
lisibilite a l'echelle de la carte demandent encore du travail.

Reproduire le rendu Blender, puis convertir chaque planche sur Image to ASCII
en Detail 240, Dense, Invert desactive et Color active. Exporter en HTML et
utiliser `web/tools/import-ascii-html.py` pour obtenir les fichiers JSON/TXT
`down-240`, `right-240`, `up-240` et `left-240` dans le dossier `website`.
Ensuite :

```powershell
node web/tools/render-lowpoly-sprites.mjs --asset traveler `
  --manifest web/assets/lowpoly/traveler-proportions.json `
  --output-dir web/artifacts/lowpoly-poses/traveler-proportions-20261031 --save-blend
# Apres conversion et extraction des quatre exports du site :
node web/tools/review-lowpoly-site.mjs `
  --input web/artifacts/lowpoly-poses/traveler-proportions-20261031/website
node web/tools/review-traveler-on-map.mjs `
  --input web/artifacts/lowpoly-poses/traveler-proportions-20261031/website `
  --candidate-output web/assets/ascii/candidates/traveler-proportions-20261031.json
```

Le candidat autonome conserve ses grilles, couleurs et provenance et reste
marque `approval: pending`, `selectedForGame: false`. Les sources Blender et
exports bruts sont dans `web/artifacts/lowpoly-poses/traveler-proportions-20261031/`,
ignore par Git : les sauvegarder separement si necessaire.

L'atelier durable `http://127.0.0.1:4173/traveler-review.html` compare le
voyageur actuel au candidat avec le vrai moteur de rendu, quatre directions,
marche, eclairage et tailles. Il ne lit ni n'ecrit de sauvegarde et ne change
pas le sprite jouable. Le port peut varier selon le serveur local.

## Premier asset GLB anime reel : Kenney (rejete), 31 octobre 2026

Une source reelle a ete ajoutee apres les essais proceduraux : **Kenney Blocky
Characters 2.0**, personnage `character-a`, licence CC0 1.0. Le GLB choisi, sa
licence et les instructions sont conserves dans
`web/assets/real-assets/kenney-blocky-characters/` ; le pack complet reste
dans `web/artifacts/real-assets/blocky-characters/`, ignore par Git.

Le GLB contient notamment les animations nommees `idle`, `walk`, `sprint`,
`die`, `pick-up` et plusieurs actions d'attaque. Le rendu de jeu utilise
`idle` et `walk`. `render_glb_actor.py` produit une frame de repos et huit
frames de marche pour chaque direction, a 384 x 512, avec une camera
orthographique elevee a 58 degres.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb web/assets/real-assets/kenney-blocky-characters/character-a.glb `
  --output-dir web/artifacts/real-assets/kenney-traveler `
  --character character-a --license CC0 `
  --source-url https://kenney.nl/assets/blocky-characters

python web/tools/lowpoly/compose_actor_grid.py `
  --input-dir web/artifacts/real-assets/kenney-traveler `
  --output-dir web/artifacts/real-assets/kenney-traveler/sheets
```

Chaque planche assemblee mesure 1152 x 1536, soit une grille 3 x 3 de frames
384 x 512. Les quatre planches ont ete converties sur le vrai site Image to
ASCII en Detail 180, Dense, Invert desactive et Color active. Chaque sortie
fait 180 x 120 cellules et se divise en neuf frames 60 x 40. Les exports sont
dans `web/artifacts/real-assets/blocky-characters/traveler-a-20261031/website/`.

```powershell
node web/tools/build-real-asset-candidate.mjs
node --test web/tests/*.test.mjs
```

Le candidat `web/assets/ascii/candidates/traveler-kenney-20261031.json`
conserve les hashes du GLB et des huit exports, la licence CC0, les neuf
frames par direction et reste `approval: pending`, `selectedForGame: false`.
La comparaison sur carte est dans `web/traveler-review.html`. Le style blocky
est coherent et anime, mais ses proportions sont plus trapues que le voyageur
actuel. L'utilisateur a ensuite rejete ce candidat comme trop proche d'un
personnage Minecraft. Il reste archive pour la provenance, mais ne doit plus
etre utilise comme direction du voyageur.

## Personnage humain Quaternius, 31 octobre 2026

**Correction du 1er novembre :** les affirmations historiques de cette section sur le decalage de direction et les accessoires etaient erronees. Les deux candidats Quaternius du 31 octobre sont des archives, pas des references de direction ou de placement de cape. Voir la reprise en fin de document.

La source actuellement comparee est **RPG Character Pack** de Quaternius,
modele `Animated Human`, licence CC0 1.0. Le FBX, sa texture et sa licence sont
conserves dans `web/assets/real-assets/quaternius-rpg-characters/`. Le modele
contient les actions `Idle`, `Walk`, `Run`, `Jump` et d'autres animations.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb 'web/assets/real-assets/quaternius-rpg-characters/Animated Human.fbx' `
  --texture web/assets/real-assets/quaternius-rpg-characters/ClothedLightSkin.png `
  --output-dir web/artifacts/real-assets/quaternius-traveler `
  --character 'Human Armature' --ortho-scale 6.0 --target-height 2.6 `
  --direction-offset 270 --outfit quaternius-traveler `
  --license CC0 --source-url https://quaternius.com/packs/rpgcharacters.html

python web/tools/lowpoly/compose_actor_grid.py `
  --input-dir web/artifacts/real-assets/quaternius-traveler `
  --output-dir web/artifacts/real-assets/quaternius-traveler/sheets
```

Les huit frames de marche sont echantillonnees aux frames Blender 1, 4, 7,
10, 13, 16, 19 et 22. Chaque planche assemblee mesure 1152 x 1536 et a ete
convertie sur Image to ASCII en Detail 180, Dense, Invert desactive et Color
active. Les quatre sorties 180 x 120 sont divisees en 36 frames 60 x 40.

Le candidat `web/assets/ascii/candidates/traveler-quaternius-20261031.json`
reste `pending` et `selectedForGame: false`. La comparaison sur carte est dans
`web/traveler-review.html` et les planches source dans
`web/artifacts/real-assets/quaternius/man-render-20261031/review.html`.
Le modele resout l'anatomie et les huit frames, mais reste un humain low-poly
generique : la validation visuelle de l'utilisateur reste obligatoire avant
tout remplacement.

Le Quaternius original regarde vers +X. Le premier rendu sans decalage avait
donc des directions incorrectes et a ete marque
`superseded-by-outfit-20261031`. Le rendu courant applique 270 degres.

Une capuche low-poly ouverte sur le visage est liee a l'os `Head`; une cape
facetee et son liseré sont lies a `Spine2`, avec une agrafe de cuivre. Le drapeau
`--outfit quaternius-traveler` ajoute ces elements au maillage avant le rendu.
Le candidat correspondant est
`web/assets/ascii/candidates/traveler-quaternius-outfit-20261031.json`, et la
revue source est dans
`web/artifacts/real-assets/quaternius/man-outfit-20261031/review.html`. La cape
n'a pas de simulation de tissu : elle suit le haut du dos comme un maillage
rigide, ce qui reste une limite visible a evaluer.

## Correction des poses et accessoires, 1er novembre 2026

L'utilisateur a signale que la capuche et la cape sont mal placees dans certaines frames. La revue des 36 PNG du 31 octobre montre aussi que face/droite/dos/gauche etaient decales et que la pose `Idle` etait tres asymetrique. Le pivot ne s'appliquait qu'a l'armature ; les trois accessoires ponderes sur les os ne partageaient pas ce pivot. Une rotation modifiait donc leur placement par rapport au corps. Les anciennes affirmations de correction de direction ne sont pas valides.

Dans `web/tools/lowpoly/render_glb_actor.py`, la capuche, la cape et l'agrafe partagent maintenant le pivot du corps et conservent leurs liaisons aux os. Le decalage directionnel utilise pour ce FBX est 0 : les images obtenues montrent face, profil droit, dos et profil gauche dans cet ordre. Le sommet de la capuche est referme, et la cape raccourcie rend les jambes plus visibles de dos. La cape reste rigide et certains recouvrements de bras et de tissu doivent encore etre evalues en mouvement : le test numerique ne demontre pas l'absence d'intersections.

Une pose de repos experimentale est obtenue par interpolation des transformations locales des os aux deux phases opposees de `Walk` (frames 1 et 13). C'est une pose construite, et non l'action `Idle` native. Les images sont conservees dans `web/artifacts/real-assets/quaternius/man-fixed-final-20261101/`, dossier ignore par Git : 36 PNG 384 x 512 et quatre planches 1152 x 1536. [Revue animee locale](http://127.0.0.1:4173/artifacts/real-assets/quaternius/man-fixed-final-20261101/review.html). Aucun PNG n'est charge par le jeu.

Reproduction :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' --background --factory-startup --python web/tools/lowpoly/render_glb_actor.py -- --glb 'web/assets/real-assets/quaternius-rpg-characters/Animated Human.fbx' --texture web/assets/real-assets/quaternius-rpg-characters/ClothedLightSkin.png --output-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101 --character 'Human Armature' --ortho-scale 6 --target-height 2.6 --direction-offset 0 --outfit quaternius-traveler --balanced-idle --license CC0 --source-url https://quaternius.com/packs/rpgcharacters.html
python web/tools/lowpoly/compose_actor_grid.py --input-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101 --output-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101/sheets
python web/tools/lowpoly/build_png_review.py web/artifacts/real-assets/quaternius/man-fixed-final-20261101
```

Validation : les 36 hashes et dimensions sont verifies par le constructeur de revue ; `verify_traveler_rig.py` evalue les accessoires sur huit frames et quatre rotations et detecte un decalage du pivot. Les 98 tests Node passent. Chromium charge les quatre images et les controles pause et image suivante fonctionnent. Le controle visuel a ete effectue sur les PNG et ne valide pas encore le rendu ASCII ni son animation en jeu.

Les quatre nouvelles planches n'ont pas ete converties sur Image to ASCII : le controle d'approbation automatique a rejete la selection d'un fichier local pour ce site, au motif qu'elle pourrait divulguer un PNG prive. L'utilisateur a ensuite demande un skill de conversion locale : les 36 frames sont maintenant converties hors ligne avec `ascii-local`, dans `web/artifacts/ascii-local-installed-20261101/`. [Apercu ASCII local](http://127.0.0.1:4173/artifacts/ascii-local-installed-20261101/review.html). Ces donnees et leur masque doivent encore etre adaptes et examines sur la carte ; aucun nouvel asset n'est integre. L'ancien voyageur reste jouable.

## Variantes de silhouette du voyageur, 1er novembre 2026

Trois variantes d'equipement ont ete ajoutees au generateur a partir du meme modele Quaternius : `scout`, `guard` et `mystic`. Il s'agit d'essais de silhouette et de proportions, pas de classes jouables : la progression sans classe reste la regle du jeu. Les variantes modifient la couleur de la cape, la longueur de la cape, la presence d'un tabard et l'echelle generale du corps.

Chaque variante a ete rendue sans `--preview-only`, avec une pose de repos equilibree et huit phases de marche dans quatre directions. Les sorties completes sont dans les dossiers ignores par Git `web/artifacts/real-assets/quaternius/variant-scout-full-20261101/`, `variant-guard-full-20261101/` et `variant-mystic-full-20261101/`.

Reproduction pour une variante :

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' --background --factory-startup --python web/tools/lowpoly/render_glb_actor.py -- --glb 'web/assets/real-assets/quaternius-rpg-characters/Animated Human.fbx' --texture web/assets/real-assets/quaternius-rpg-characters/ClothedLightSkin.png --output-dir web/artifacts/real-assets/quaternius/variant-scout-full-20261101 --character 'Human Armature' --ortho-scale 6 --target-height 2.6 --direction-offset 0 --outfit quaternius-traveler --variant scout --balanced-idle --license CC0 --source-url https://quaternius.com/packs/rpgcharacters.html
python web/tools/lowpoly/compose_actor_grid.py --input-dir web/artifacts/real-assets/quaternius/variant-scout-full-20261101 --output-dir web/artifacts/real-assets/quaternius/variant-scout-full-20261101/sheets
python web/tools/lowpoly/build_png_review.py web/artifacts/real-assets/quaternius/variant-scout-full-20261101
python web/tools/lowpoly/build_variant_review.py
```

Validation : 108 PNG supplementaires en 384 x 512, soit 36 par variante ; 12 planches 1152 x 1536 ; hashes et dimensions verifies par les constructeurs de revue. La comparaison commune est [dans le dossier local des artefacts](http://127.0.0.1:4173/artifacts/real-assets/quaternius/variants-review-20261101/index.html). Elle anime la marche et permet de changer de direction. Les trois variantes restent des sources de travail : elles n'ont pas ete converties en ASCII, ne sont pas selectionnees et ne remplacent aucun asset du jeu.

Limites : la cape reste rigide, les proportions modifiees peuvent accentuer les intersections avec les bras, et aucune des trois silhouettes n'a ete validee visuellement par l'utilisateur. La revue automatique ne prouve ni l'anatomie ni la qualite artistique.

## Publication des apparences dans le jeu, 1er novembre 2026

Apres la revue de la page de comparaison, l'utilisateur a demande de publier les silhouettes dans le jeu. Les trois variantes ont recu un cycle de repos de huit phases, rendu avec `--idle-cycle-only`, puis les 32 PNG de chaque cycle et les 36 PNG de chaque marche ont ete convertis localement en 90 x 60 avec les memes reglages que le voyageur d'origine.

Les quatre apparences sont maintenant empaquetees dans `web/src/playable-traveler.mjs` : 17 poses par direction et par apparence, soit 272 poses au total. `web/src/traveler-appearance.mjs` declare les identifiants `traveler`, `scout`, `guard` et `mystic` ; `web/tools/build-playable-traveler.mjs` verifie les rapports Blender, les conversions, les hashes et l'egalite de la premiere pose de repos avec la marche avant de regenerer le module. `web/assets/ascii/traveler-appearance-provenance.json` conserve la source CC0 et les cycles.

Dans le jeu, la touche `C` ouvre le menu Apparence. Le choix est cosmetique : il ne cree aucune classe et ne modifie ni attaque, ni defense, ni vie, ni braise. Il est conserve dans la sauvegarde et les anciennes sauvegardes sans ce champ reprennent `traveler`. La carte recharge le sprite sans changer la position ni l'etat de la partie.

Verification : 104 tests Node passent ; les quatre apparences sont distinctes, completes et ancrees. Chrome a charge les quatre apercus, selectionne `mystic`, conserve le choix dans la sauvegarde automatique, recharge la partie avec la meme apparence et deplace le voyageur sans erreur console. La vue 390 x 844 ouvre le menu sans debordement horizontal. Le rendu artistique final en mouvement et les intersections de la cape restent a apprecier sur les appareils cibles.

## Catalogue de creatures, 1er novembre 2026

Le loup, la chauve-souris, le squelette et le dragon ont ete ajoutes comme
sources CC0 et rendus dans les quatre directions. Le catalogue, les choix de
licence, les problemes de materiaux sombres, les commandes et les sorties sont
documentes dans [`LOWPOLY_ASSET_LIBRARY.md`](LOWPOLY_ASSET_LIBRARY.md). Ce lot
reste en revue et ne remplace pas encore les sprites jouables.
