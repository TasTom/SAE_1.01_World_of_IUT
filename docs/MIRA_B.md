# Mira B : reconstruction et jeu

Approche B validée le 26 décembre. Ne pas modifier warult-home.

1. Garder la V1 et les captures dans output/playwright/clairval-continu/mira-b. Comparer le corps TRELLIS.2 à Pixal3D sur les références FLUX.3 Klein.
2. Reconstruire une géométrie articulable : boucles autour des articulations, UV projetés, peau pondérée, accessoires mobiles. Créer deux niveaux de détail à partir des mêmes références et enregistrer les GLB de production.
3. Contrôler les os, poids, UV, morphologies et animations. Précalculer les poses pour le lecteur ASCII. Animer le regard, les paupières, les sourcils et la bouche dans le dialogue sans perturber les autres personnages.
4. Importer dans Blender, vérifier les tests Node et comparer les captures réelles du moteur sur ordinateur et mobile. Garder les limites constatées dans ce document.

## Livraison

- Mira-body.glb : 24 os, repos et déplacement (idle, run). Mira-head.glb : 8 os, repos et parole (Idle, Speak). Dans Blender, sélectionner l'armature et changer d'action dans le Dope Sheet. Le maillage du buste contient les clés Open, Smile, Brow, Blink, Round et Concern. Les iris courbes sont mobiles, pas des globes oculaires anatomiques.
- Les deux GLB contiennent leurs atlas UV. Le moteur web utilise des poses précalculées sur le squelette du corps et des déformations compactées du visage. Les GLB ne sont pas chargés au démarrage. L'animation suit le texte, pas une piste audio.
- Les UV projetés privilégient la face, le trois-quarts et le dos. Les raccords de profil, les doigts, les déformations extrêmes et les collisions de vêtements ne sont pas finalisés pour une cinématique. La cape et les cheveux ont des mouvements secondaires pilotés, pas une simulation physique.

## Reproduction dans le dépôt

Utiliser les références et les deux sorties Pixal de web/tools/MIRA.md, sans relancer la conversion V1. Pour le témoin TRELLIS.2, recadrer mesh-body-front.png du pixel 48 au pixel 976 sur les deux axes, redimensionner à 1024 carré et enregistrer trellis-front.png dans les entrées de ComfyUI. Exécuter node web/tools/mira-trellis.mjs, puis attendre le GLB. La comparaison est spécifique à cet essai, pas un classement général des modèles.

Dans l'environnement Python local (NumPy, SciPy, OpenCV, Pillow), avec le dossier de travail output/playwright/clairval-continu/mira-b créé :

1. python web/tools/mira-compare.py : les silhouettes de référence et le nuage Pixal de recalage.
2. blender -b --factory-startup --python-exit-code 1 -P web/tools/mira-shell.py : enveloppe du buste.
3. python web/tools/mira-rig.py body head publish : maîtres GLB et flux de jeu. Puis node web/tools/mira-field.mjs : appliquer la silhouette A retenue sur le terrain, sans modifier le GLB de référence ni le portrait. Comparaison : node web/tools/browser-qa/clairval-check.mjs mira-A-final silhouettes pair.
4. blender -b --factory-startup --python-exit-code 1 -P web/tools/mira-validate.py -- --preview : import, poids, déformation et deux rendus Cycles.
5. node --test web/tests/mira-b.test.mjs web/tests/clairval-models.test.mjs web/tests/expressive-busts.test.mjs
6. node web/tools/browser-qa/clairval-check.mjs mira-b/final dialogue reel puis node web/tools/browser-qa/clairval-check.mjs mira-b/terrain studio. Le mode reel capture quatre secondes à 12 images par seconde simulées. Les planches de mira-b-review.py nécessitent également les anciennes captures.
