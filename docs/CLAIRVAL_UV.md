# Clairval : textures multivues de Lys et Orren

Chaque dossier contient un corps et un buste au format GLB, chacun avec son propre atlas PNG 2048 × 2048 embarqué et fourni séparément. Importer les GLB dans Blender, sans réassigner les PNG. Les actions du corps sont idle, run et work. Les bustes ont les actions Idle et Speak ainsi que six clés de forme.

La version C utilise la couleur native de Pixal3D comme fond 3D et les références FLUX.3 Klein pour la précision. Les vues sont pondérées en fonction des normales et de la visibilité. Les deux flancs utilisent la même référence de profil avec un fond natif différent. Il s'agit d'une texture couleur stylisée et non d'un ensemble PBR complet. Le relief des mains et la base des bustes sont hérités de la géométrie originale. Les textures peuvent encore perdre du détail sur les côtés.

Dans les vidéos, A est le modèle initial, B le transfert des couleurs natives sur la même géométrie, C la version livrée. Les vidéos montrent les couleurs sans éclairage et non le rendu final ASCII. Les flux du jeu utilisent les couleurs de surface évaluées aux sommets, pas les PNG en pleine résolution.

## Régénération dans le projet

Conserver sous output/playwright/clairval-continu/uv/A/{lys,orren} les GLB initiaux et les flux binaires correspondants avant rebaking. Les commandes de reconstruction de CLAIRVAL_3D.md créent les modèles A, pas la finition C.

1. Lancer node web/tools/uv-native.mjs lys-head lys-body orren-head orren-body sur l'instance ComfyUI de production et attendre les quatre sorties.
2. Lancer blender -b --factory-startup --python-exit-code 1 -P web/tools/uv-unwrap.py -- lys-head lys-body orren-head orren-body.
3. Lancer python web/tools/uv-bake.py lys-head lys-body orren-head orren-body, puis python web/tools/uv-check.py. Le contrôle compare les triangles après réindexation, les poids, les animations, les clés de forme et les positions dans les flux du jeu.
4. Pour chaque version A, B et C et chaque personnage, lancer blender -b --factory-startup --python-exit-code 1 -P web/tools/inspect-clairval-uv.py -- VERSION PERSONNAGE spin. Inspecter les 36 angles avant d'appliquer python web/tools/uv-check.py --publish.
5. Vérifier avec node --test web/tests/uv-characters.test.mjs web/tests/clairval-multiview.test.mjs et avec mira-validate.py dans Blender.
