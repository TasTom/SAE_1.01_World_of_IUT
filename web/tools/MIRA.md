# Mira : production multivue

Le pilote utilise deux reconstructions indépendantes : silhouette de terrain et buste de dialogue. La planche du buste ne vient pas d'un recadrage du corps. Les deux utilisent le même portrait de référence. Le résultat reste une interprétation, pas une reconstruction métrique.

Depuis la racine du dépôt, avec le Python de ComfyUI (NumPy et Pillow), utiliser une instance locale dédiée sur le port 8197. Dossier de sortie : `output/playwright/clairval-continu/mira-3d`, dossier d'entrée : son sous-dossier `input`. Y placer le portrait de référence sous le nom `mira.png`. Conserver les sorties précédentes à part : les scripts de ce pilote ciblent les premiers fichiers numérotés.

1. `node web/tools/mira-views.mjs both` : attendre les deux planches FLUX.3 Klein, contrôler l'orientation et l'espacement. Les limites suivantes sont propres à ces planches.
2. `python web/tools/mira-crop.py body 535 950` et `python web/tools/mira-crop.py head 612 1150` : six images carrées, échelle commune à chaque triplet.
3. `node web/tools/mira-pixal.mjs mesh-body` puis `node web/tools/mira-pixal.mjs mesh-head`. Le nœud Pixal3DMultiViewConditioning reçoit trois images distinctes ; le profil regardant vers la gauche correspond ici à la vue left. Attendre les deux GLB.
4. `python web/tools/mira-bake.py` : cette commande remplace les fichiers mira de web/assets/models. Filtrage du fond parasite, réduction par grille plus fine sur le visage, reprise des détails peints, export des GLB neutres et des flux du jeu. Le filtre de couleur est spécifique à ces fonds noirs. Contrôler les images de volume avant toute réutilisation.
5. `node --test web/tests/clairval-models.test.mjs web/tests/expressive-busts.test.mjs`. Pour les captures isolées : `node web/tools/browser-qa/clairval-check.mjs mira-studio studio` et `node web/tools/browser-qa/clairval-check.mjs mira-dialogue dialogue`. Puis `python web/tools/mira-review.py` avec les captures précédentes conservées localement.

Les GLB exportés n'ont pas de squelette. Le moteur interpole les poses du corps et déforme le visage du buste avec le shader, sous le contrôle de la piste de parole. Les coordonnées de la bouche et des yeux sont spécifiques à Mira. Le moteur n'a besoin ni des PNG ni de ComfyUI pour jouer.
