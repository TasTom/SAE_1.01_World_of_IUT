# Kavok World : héros peints, version inspirée de Mira B

Cette version remplace le premier modèle Blender en matière de rendu. Les noms Aurel et Elane identifient les fichiers de production, pas les noms du héros dans l'histoire.

## Utilisation

Chaque archive comprend le fichier de travail Blender 5.2, le GLB à douze actions séparées et la planche originale FLUX.3 Klein en pied. Ouvrir le fichier .blend en aperçu des matériaux. L'action de travail réunit 115 poses marquées sur la chronologie. Le GLB contient les pistes idle, run, strike, slash, smash, thrust, cast, call, shoot, guard, hurt et drink, chacune à sa cadence. Les armes sont ajoutées par le jeu, pas figées sur les mains.

## Fabrication

Le principe vient du corps de Mira B : silhouettes frontale, latérale et dorsale, volumes ajustés au nuage de points Pixal3D, peinture de la planche répartie par îlots UV. Les sections du visage sont plus serrées au niveau des orbites, du nez et des lèvres. Le regard est peint sur une surface continue au lieu de globes saillants. Le visage n'est pas un portrait et n'a pas de rig de dialogue. Les six objets utilisent un atlas embarqué. Les UV sont destinés au rendu de cette peinture, pas à un dépliage sans recouvrement pour un bake de lumière.

Le jeu charge les triangles indexés et les couleurs échantillonnées de l'atlas, avec quinze os. Les teintures de cape, de cuir et de cheveux préservent les variations de valeur. Les déclinaisons Voyageur, Éclaireur, Garde et Mystique partagent deux bases anatomiques. Le mouvement secondaire de la cape et des cheveux est propre au moteur. Le fichier .blend n'intègre pas ces déformations supplémentaires.

## Reproduire

Depuis la racine, avec les exécutables locaux configurés et le serveur ComfyUI du projet sur le port 8197 :

1. Réutiliser les deux planches originales dans output/playwright/clairval-continu/mira-3d, ou lancer node web/tools/hero-mira-flux.mjs. Les repères de hero-painted.py sont propres aux planches livrées : les recalibrer si elles changent.
2. Lancer python web/tools/clairval-plates.py NOM body pour Aurel et Elane, puis node web/tools/clairval-mesh.mjs Aurel-body Elane-body. Attendre les deux GLB.
3. Lancer python web/tools/hero-depth.py Aurel Elane puis python web/tools/hero-painted.py Aurel Elane avec le Python de ComfyUI.
4. Lancer blender -b --factory-startup --python-exit-code 1 -P web/tools/hero-painted-blender.py -- Aurel Elane. Examiner les images face et dos avant de copier les bind.json issus des dossiers Aurel et Elane dans web/assets/models/hero-blender-masculine.json et hero-blender-feminine.json respectivement.
5. Exécuter node web/tools/hero-clips.mjs --painted puis blender -b --factory-startup --python-exit-code 1 -P web/tools/hero-verify.py -- --painted.
6. Exécuter node web/tools/browser-qa/clairval-check.mjs hero-peint/verified hero puis vérifier la tenue, la comparaison avec Mira et la course en mode hero movie.

## Points à surveiller

Les motifs de la tunique, les coutures des bras et les cheveux dépendent de la fidélité des vues FLUX. Vérifier les raccords en profil et les interactions avec les armures volumineuses avant une diffusion définitive. À l'échelle de la carte, les broderies et les yeux occupent peu de caractères.
