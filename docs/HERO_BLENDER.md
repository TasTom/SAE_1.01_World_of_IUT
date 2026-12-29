# Kavok World : héros en pied

## Fichiers

- **Kavok-heroM.blend et Kavok-heroF.blend** : modèles de travail Blender 5.2. Armature de 15 os, six objets (corps, bras, tenue, cape, yeux et cheveux), matériaux et textures intégrés. Une action de travail regroupe les 115 poses avec des marqueurs de début. Pour voir les couleurs, choisir le mode d'aperçu des matériaux.
- **Kavok-heroM-12.glb et Kavok-heroF-12.glb** : exports autonomes. Les animations sont séparées et ont leurs propres cadences : idle, run, strike, slash, smash, thrust, cast, call, shoot, guard, hurt, drink. Les armes ne sont pas figées dans les fichiers. Le jeu les équipe séparément.
- **HeroD_masculine et HeroD_feminine** : planches de travail d'origine, face, profil et dos, générées localement avec FLUX.3 Klein. Pas de portrait de dialogue.

## Méthode

Le maillage brut de Pixal3D présente des surfaces parasites, des jonctions bras-cape et du bruit. Le modèle jouable n'est pas une décimation directe. Le script mesure deux champs de profondeur sur les nuages Pixal3D, les contraint par les silhouettes et ajuste des sections anatomiques à topologie contrôlée dans Blender. Le visage, les yeux, les doigts, la coiffure et les ornements sont redessinés en géométrie. Les matériaux utilisent des UV dépliés et des motifs de cuir, de fil et de chevelure générés séparément, sans projection d'une planche entière.

Dans le jeu, les fichiers hero-blender-masculine.json et hero-blender-feminine.json sont dérivés des triangles Blender. Ils contiennent les coordonnées locales, les indices de matériaux et les poids de liaison. Le moteur calcule les positions par pose sur le squelette existant et remplace les microtextures par les teintes des matières pour la grille ASCII. Le port d'arme, les teintures, la cape en mouvement et la queue de cheval en mouvement sont gérés au chargement ou au rendu. Les coupes spécifiques du Garde et de la Mystique et les coiffures de personnalisation restent des modules de la version D. L'ancienne géométrie est disponible si les données d'une morphologie sont absentes ou invalides.

## Reproduction depuis la racine du projet

Utiliser le ComfyUI local configuré pour mira-3d, Python avec NumPy, SciPy, OpenCV et Pillow, Node et Blender 5.2. Les commandes suivantes supposent que python et blender pointent vers les bons exécutables. Les deux planches en pied peuvent être réutilisées.

1. node web/tools/hero-d-flux.mjs puis attendre les planches. Pour chaque nom heroM et heroF : python web/tools/clairval-plates.py NOM body.
2. node web/tools/clairval-mesh.mjs heroM-body heroF-body puis attendre les deux GLB de forme.
3. python web/tools/hero-depth.py heroM heroF puis python web/tools/hero-surface.py.
4. blender -b --factory-startup --python-exit-code 1 -P web/tools/hero-blender.py -- heroM heroF --install. Omettre --install pour une génération d'essai hors des assets du jeu.
5. node web/tools/hero-clips.mjs puis blender -b --factory-startup --python-exit-code 1 -P web/tools/hero-verify.py.
6. node web/tools/browser-qa/clairval-check.mjs hero-blender/final hero. Le mode dressing teste le changement de silhouette. Le mode hero movie capture une démonstration cadrée dans le moteur ASCII, pas une partie jouée.

## Limites à examiner

Les images de référence sont plus fines que le rendu à la distance normale de jeu. Les vues de dos et en course sont à vérifier pour chaque nouvelle armure volumineuse. Les modèles sont constitués de pièces superposées pour permettre le changement d'équipement, pas d'une peau continue. Les deux GLB sont des bases de personnage sans arme et non quatre tenues complètes.
