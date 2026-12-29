# Orren et Lys : modèles multivues

Deux personnages indépendants, quatre GLB au format glTF 2.0. Importer un fichier dans Blender, puis sélectionner l'armature dans l'éditeur d'actions. Les textures UV sont embarquées.

- Corps : 21 os, actions idle, run et work. Le marteau d'Orren est lié à Hand.R. Les mains n'ont pas de squelette de doigts indépendant.
- Bustes : 8 os, actions Idle et Speak. Les six clés de forme Open, Smile, Brow, Blink, Round et Concern modifient la surface du visage. Les yeux sont peints sur une surface mobile, pas des globes indépendants. Les UV privilégient la vue de face et de trois quarts.
- Jeu : les poses du corps et les déformations du visage sont converties dans le format compact du moteur. L'animation suit les syllabes du texte et non un signal audio. Pas de génération à l'exécution. Le modèle de secours reste disponible si une partie d'un personnage est absente.

## Reproduction depuis le dépôt

Le serveur local ComfyUI utilise le port 8197, avec output/playwright/clairval-continu/mira-3d comme sortie et son sous-dossier input en entrée. Les commandes suivantes utilisent Python avec NumPy, Pillow, OpenCV et SciPy, puis Blender 5.2. Remplacer ID par orren ou lys, et attendre la fin des générations avant chaque découpe.

1. node web/tools/clairval-flux.mjs body ID
2. python web/tools/clairval-plates.py ID body (limites explicites 570 920 pour Orren)
3. node web/tools/clairval-flux.mjs head ID
4. python web/tools/clairval-plates.py ID head 680 1050 pour Orren, 690 1060 pour Lys. Vérifier visuellement les trois panneaux avant de continuer.
5. node web/tools/clairval-mesh.mjs orren-body lys-body orren-head lys-head
6. python web/tools/clairval-clean.py orren-body lys-body orren-head lys-head
7. blender -b --factory-startup --python-exit-code 1 -P web/tools/clairval-shell.py -- orren-body lys-body orren-head lys-head
8. python web/tools/clairval-rig.py orren lys
9. blender -b --factory-startup --python-exit-code 1 -P web/tools/mira-validate.py -- ID --preview
10. node --test web/tests/clairval-multiview.test.mjs

Le volume provient de Pixal3D MultiView, délimité par les silhouettes FLUX.3 Klein. Les faces internes et les panneaux parasites sont éliminés par reconstruction de l'enveloppe externe. Les UV sont projetés depuis les trois références. En cas de nouvelle génération, réviser les repères de visage, la segmentation des membres et la prise du marteau.
