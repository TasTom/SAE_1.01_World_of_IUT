# Lys et Orren : bustes H et corps D

Importer body.glb (terrain) ou head.glb (dialogue) dans Blender. Les textures couleur 2048 × 2048 sont intégrées. Les pièces nouvelles utilisent aussi des couleurs par sommet. Dans la collection, masquer une pièce à la fois avec l'icône de visibilité. Les noms peuvent recevoir un suffixe numérique lors de l'import.

## Organisation

- Face : surface du visage, avec relief du nez et des joues. Anatomy : volumes de soutien du crâne, du cou et du buste, et des membres sur le corps. Ce sont des formes de construction, pas une anatomie complète ni une seconde peau prête à être montrée sans la tenue.
- Hair : masse principale. Locks.L et Locks.R : mèches latérales. Les tresses principales restent dans Hair. Garment : coque vestimentaire avec retours sur les bords. Ce n'est pas un système de garde-robe interchangeable et il n'y a pas de simulation de tissu.
- Ocular.L et Ocular.R : surfaces oculaires convexes avec iris et pupilles colorés, pas des sphères anatomiques fermées. Lids : paupières et bord des cils. Le buste utilise les os des yeux et la clé Blink. Les yeux du modèle de terrain suivent la tête.
- Hand.L et Hand.R : paume et cinq doigts modelés, entraînés par la main, sans articulation individuelle des doigts. Cuffs : manchettes. Boots : bottes. Hammer : marteau d'Orren. Autres pièces selon le fichier : Beard, Goggles, Flowers et Forearms.

Dans Blender, choisir l'action idle, run ou work sur le corps. Le buste propose Idle et Speak et six clés de forme : Open, Smile, Brow, Blink, Round, Concern. Les pièces externes sont issues du découpage du modèle C, complété par des formes neuves. Certaines transitions sous les bras, à la racine des cheveux et au bas du buste restent visibles sous des angles extrêmes.

## Orbites H

Ocular.L et Ocular.R sont désormais des volumes fermés, profilés individuellement pour les visages stylisés. La face antérieure porte les pièces Iris, Pupil et Light. Dans Blender, isoler ces huit pièces pour vérifier les globes sans les paupières. Les os de regard déplacent les éléments colorés et non le globe entier. Les surfaces Socket et Canthus relient les paupières à la peau autour du globe. Le clignement recouvre les yeux sans aplatir la pupille. Une faible démarcation du pli supérieur reste visible chez Lys en gros plan.

Les boucles des lèvres sont redistribuées à distance plus régulière, les deux frontières du raccord Perioral restent en place et les couleurs de peau sont adoucies localement sur l'atlas. Il s'agit d'une retopologie locale, pas d'une reconstruction intégrale du crâne. Les descriptions suivantes retracent les éditions antérieures ; pour les yeux, H remplace G.

## Regard et finitions G

Importer head.glb pour examiner le portrait. Les pièces Ocular.L et Ocular.R forment le blanc de l'œil. Les objets Iris, Pupil et Light sont liés aux os Eye.L et Eye.R. Lids et Lashes se ferment devant ces éléments, sans écraser les pupilles. Brow est indépendant. La frange de Lys recouvre l'un de ses sourcils. Le modèle est conçu pour les angles du dialogue, pas pour une inspection anatomique à 360 degrés. Il utilise des surfaces oculaires courbes, pas des globes complets.

Dans Blender, sélectionner les maillages Lids et Lashes.L / Lashes.R et régler leur clé Blink à 0, 0,5 puis 1 pour étudier la fermeture après avoir désactivé les actions de ces clés. Le sourire relève légèrement le bord inférieur. L'action Speak est un exemple, pas un enregistrement de la scène de jeu.

Plaits regroupe trois brins entrelacés par tresse, posés sur la masse de cheveux existante. BeardLocks forme les mèches en volume du menton. Whiskers accompagne la moustache. Piping et Fittings ajoutent des bordures et des détails métalliques ; Leather porte les bandes de cuir d'Orren. La tenue reste une coque et non un ensemble de vêtements interchangeables. Les matériaux différenciés sont ceux du GLB. En jeu, les couleurs et reliefs sont traduits en glyphes ASCII, sans reproduire toutes les propriétés optiques du rendu Blender.

## Sculpture F

Nose et Ear.L / Ear.R sont des zones de la surface d'origine, subdivisées et déplacées localement avec leurs UV, pas des pièces de rechange. Les narines sont des creux ombrés, pas des conduits. Le pavillon de l'oreille se prolonge dans la chevelure. Les paupières et les joues réagissent au sourire. Les pièces Wisp.L et Wisp.R ajoutent des mèches aux tempes ; Plaits ajoute des mèches de surface aux tresses de Lys, Whiskers des mèches à la barbe et à la moustache d'Orren. La base des tresses et de la barbe reste sculptée en masse. Les mèches ne sont pas simulées brin par brin.

Le moteur module les sourcils et le sourire pendant les répliques. L'action Speak du GLB illustre les clés de forme mais ne reproduit pas le minutage propre au texte du jeu. Pour comparer la silhouette et les détails, examiner le modèle de face et de trois quarts. Les détails fins ne sont pas tous visibles à la résolution ASCII.

## Bouche des portraits

Les deux lèvres (Lip.Upper et Lip.Lower) remplacent la partie découpée du visage. Perioral relie leurs contours aux joues ou à la barbe. OralCavity forme le fond de bouche. Teeth.Upper et Teeth.Lower regroupent chacune huit couronnes visibles, pas une dentition médicale complète. Tongue accompagne l'ouverture. Pour voir les rangées dans Blender, isoler les deux objets Teeth et masquer les lèvres et la cavité.

Sur le buste, l'action Speak donne un exemple de parole. Pour poser les expressions manuellement, désactiver l'animation des clés de forme sur toutes les pièces et régler les mêmes coefficients partout : Open = 1 pour une ouverture franche, Open = 0,64 et Round = 1 pour une bouche arrondie, Open = Round = 0 au repos. Les mouvements en jeu viennent du texte, sans analyse audio. Le détail des dents se lit mieux dans Blender que dans les glyphes ASCII de la fenêtre de dialogue. Des transitions de texture peuvent rester visibles en très gros plan, notamment sur la barbe d'Orren.

## Intégration technique

Le jeu regroupe les surfaces visibles dans un flux par modèle et conserve les plages de chaque pièce dans le manifeste. Il ne dessine pas la structure interne Anatomy. Le regard et les paupières sont animés dans le dialogue ASCII. Les modèles précédents restent dans output/playwright/clairval-continu/anatomie/source, et les modèles préparés dans le sous-dossier D.

Depuis la racine du dépôt, avec les sources UV C de référence, reconstruire la base D si elle manque. Ne pas réinstaller D sur les portraits E. Procédure historique de la base D :

1. python web/tools/anatomy-study.py
2. python web/tools/build-anatomy.py lys orren
3. blender -b --factory-startup --python-exit-code 1 -P web/tools/anatomy-blender.py -- preview
4. python web/tools/anatomy-install.py --install
5. blender -b --factory-startup --python-exit-code 1 -P web/tools/anatomy-blender.py -- live check
6. node --test web/tests/anatomy.test.mjs web/tests/clairval-multiview.test.mjs web/tests/uv-characters.test.mjs

Ne pas exécuter directement le générateur UV C sur les GLB D : il suppose une seule surface. Utiliser les sauvegardes C comme entrée pour les étapes de projection.

### Reconstruction E à partir de C et du manifeste D

1. python web/tools/build-mouth.py
2. blender -b --factory-startup --python-exit-code 1 -P web/tools/mouth-render.py -- all
3. Contrôler les images dans output/playwright/clairval-continu/anatomie/mouth. Les fichiers préparés sont dans E/lys et E/orren.
4. python web/tools/mouth-install.py --install (refuse de remplacer un fichier différent de D et du résultat préparé ; sauvegarder et comparer toute autre édition avant de continuer).
5. node --test web/tests/clairval-mouth.test.mjs web/tests/anatomy.test.mjs web/tests/clairval-multiview.test.mjs web/tests/uv-characters.test.mjs
6. node web/tools/browser-qa/clairval-check.mjs anatomie/mouth/jeu dialogue duo

### Reconstruction F

Conserver les entrées C, la base D et la sauvegarde E dans anatomie/mouth/E. Ne pas réinstaller ces versions pour reconstruire F.

1. python web/tools/build-portrait.py
2. blender -b --factory-startup --python-exit-code 1 -P web/tools/portrait-render.py -- compare
3. Contrôler les fichiers de anatomie/portrait-F. Installation depuis E : python web/tools/mouth-install.py --portrait --install. La commande refuse un portrait local différent de E et de la version préparée.
4. node --test web/tests/clairval-portrait-f.test.mjs web/tests/clairval-mouth.test.mjs web/tests/anatomy.test.mjs
5. node web/tools/browser-qa/clairval-check.mjs anatomie/portrait-F/jeu dialogue duo
6. python web/tools/portrait-delivery.py

### Reconstruction G

Conserver portrait-F pour la comparaison et la restauration. La chaîne G réutilise les sources C et les étapes D à F sans écrire sur les GLB F. Le script de contrôle des yeux projette les triangles quantifiés du jeu, après fermeture complète, de face et suivant deux projections obliques. Il ne mesure ni la qualité esthétique ni toutes les poses intermédiaires.

1. python web/tools/build-gaze.py
2. python web/tools/gaze-check.py strict
3. blender -b --factory-startup --python-exit-code 1 -P web/tools/portrait-render.py -- gaze
4. python web/tools/mouth-install.py --gaze --install
5. python web/tools/gaze-check.py live strict
6. node --test web/tests/clairval-eyes.test.mjs web/tests/clairval-portrait-f.test.mjs web/tests/clairval-mouth.test.mjs web/tests/anatomy.test.mjs
7. node web/tools/browser-qa/clairval-check.mjs anatomie/portrait-G/jeu dialogue duo
8. python web/tools/gaze-delivery.py

### Reconstruction H

Conserver G et ses captures. Les commandes partent de la racine du projet. Le contrôle de couverture compare les profondeurs projetées des triangles des globes à celles des paupières et de la peau sur quatre yeux et sept angles, à fermeture complète, pas sur tous les états de l'animation.

1. python web/tools/build-orbits.py
2. python web/tools/gaze-check.py orbit wide strict
3. blender -b --factory-startup --python-exit-code 1 -P web/tools/portrait-render.py -- orbit
4. python web/tools/mouth-install.py --orbit --install
5. python web/tools/gaze-check.py live wide strict
6. node --test web/tests/clairval-orbits.test.mjs web/tests/clairval-eyes.test.mjs web/tests/clairval-mouth.test.mjs web/tests/anatomy.test.mjs
7. node web/tools/browser-qa/clairval-check.mjs anatomie/portrait-H/jeu dialogue duo
8. python web/tools/gaze-delivery.py --orbit
