# Héros modulaires de Kavok

Les fichiers de jeu sont sous web/assets/models. Le prototype HD de référence ne remplace pas le personnage animé.

## Corps et couches

- web/tools/hero-bases.py : maillage corporel seul de MPFB, cibles adultes, poids du squelette game_engine ramenés aux deux influences principales sur le squelette de Kavok. Source des données : extension locale de Blender 5.2. Licence des bases : https://static.makehumancommunity.org/mpfb/faq/can_i_sell_models.html
- web/src/gfx/hero-anatomy.mjs : le mode technique baseOnly utilise la géométrie complète du mannequin. Le rendu habillé sélectionne les triangles visibles des mains et avant-bras selon les gants et la longueur des manches. Chemise et pantalon restent la sous-couche de jeu. La coupe basse réaffecte les triangles du mollet au pantalon avec leurs poids d'origine. Le cuir et le tissu ont des caches distincts. Ourlet et coupe du pantalon sont mémorisés dans shirtCut et legCut.
- web/src/gfx/hero-tailoring.mjs : jonction articulée entre le crâne et le buste, col, empiècements reliant le torse aux bras, ceinture textile et revers de bottes. Le cou pénètre sous la mâchoire et le col. Les pièces sont superposées, non soudées. Les contrôles de recouvrement sur 115 poses sont des contrôles de volumes, pas une preuve d'absence d'intersections entre toutes les surfaces.
- Visages de jeu : les têtes 3D rapprochées fournissent le relief et la couleur UV de la zone faciale. Le crâne et les oreilles sont reconstruits séparément ; les détails des yeux, sourcils et bouche sont ajustés pour le rendu ASCII. Le résultat est une adaptation colorée par sommet, sans expressions et sans portrait. Les cheveux restent amovibles. Les modèles de secours gardent l'ancienne tête si le fichier est absent.
- Pour reconstruire les têtes de jeu depuis les GLB : lancer web/tools/hero-game-head.py puis web/tools/hero-hair-c.py, sans argument pour Aurel et avec --elane pour Élane. Si le GLB change, reconstruire le tampon de profondeur avec --inspect puis vérifier les repères. Les ressources attendues sont hero-head-masculine.json, hero-head-feminine.json, hero-wavy.json et hero-elane-hair.json. Les tests hero-fit et les contrôles navigateur hero face, hero movie et dressing vérifient cette passe.
- web/src/gfx/hero-balance.mjs : la vue du héros copie les 15 pistes, sans modifier celles des PNJ. Au repos, un solveur à deux segments fixe les deux chevilles et conserve les longueurs des cuisses et des tibias. Les genoux restent souples ; le haut du corps respire sur dix poses. Pour les autres clips, les surfaces sous les pieds déterminent la correction verticale des chevilles. Ne pas appliquer une deuxième inclinaison dans travellerPositions. Cette compensation travaille sur le plan local des pieds, pas sur les pentes du terrain.
- web/src/gfx/hero-accessories.mjs : fourreau fixé à la ceinture pour les épées, carquois sur le harnais pour les arcs et paire d'épaulières conditionnée par le manteau, portée par les bras. Le harnais peut se monter sur la chemise en l'absence du manteau. Le carquois historique reste réservé aux PNJ. Les incompatibilités désactivent les commandes sans effacer les préférences.
- web/src/gfx/hero-anchors.mjs : les ancrages rigides s'expriment relativement à leur parent, en unités du squelette et en degrés. Un parent absent désactive l'enfant sauf si fallback est explicite. Une boucle ou un doublon est une erreur. Les pièces de voyage sont centrées sur le bassin ; les deux utilisent la même origine pour la correction de posture. Les vêtements souples conservent leurs influences multiples. Les armes gardent leur propre prise et leurs animations.
- Pour un nouvel objet avec plusieurs montages possibles, inclure le montage et sa transformation dans la clé du modèle mis en cache. Les accessoires de voyage actuels n'ont qu'un montage par morphologie. Le jeu conserve les choix dans kavok.cosmetics.v1. Les statistiques et les sauvegardes de la partie sont indépendantes.
- Les modèles de secours historiques ne garantissent pas les mêmes séparations si des ressources manquent. Vérifier la présence des deux fichiers anatomy, des deux hero-blender et de hero-wavy lors d'une livraison.

## Épaules et manches

Le repos des bras est calculé dans hero-balance.mjs. Seules les dix poses de repos changent pour le haut du corps. Les armes, les gants et les épaulières utilisent toujours les repères du squelette du joueur. Le mouvement des épaules se propage au coude puis au poignet, sans changer la longueur des os.

Dans hero-sleeves.mjs, les panneaux des manches longues et des brassards sont ajustés ensemble avant leur séparation. Le haut de chaque manche est fermé à partir des bords ouverts du maillage, en tenant compte des doublons aux coutures UV. La variante short utilise une manche retroussée avec revers intérieur sur le bras et laisse le coude libre. Le cache distingue les deux coupes. Les mains et les avant-bras partagent leur limite au poignet et ne prennent pas la teinture du tissu.

Contrôle visuel : lancer web/tools/browser-qa/clairval-check.mjs avec le dossier cible puis hero sleeves pour cinq poses ou hero arms pour ajouter la séquence de course et de combat. Le script web/tools/hero-arm-board.py prend le nom du dossier cible et compare les captures sans redimensionnement à bras-avant. Les tests hero-arms et hero-balance vérifient la posture, les coutures, les variantes d’habillage et les prises.

## Référence du Voyageur

Les vues rapprochées, la tête Pixal3D et le corps validé précèdent l'assemblage. Les coordonnées des paupières, lèvres et du col sont calibrées pour ces modèles précis. Référence de production : https://docs.comfy.org/tutorials/3d/pixal3d

1. Exécuter hero-c-assemble.py et hero-c-check.py depuis la racine avec le Python de ComfyUI. Le contrôle compare le hachage original, les trois cartes du corps et les attributs sous le raccord.
2. Rendre hero-c-views.py dans Blender avec les arguments A puis C. Produire les planches avec hero-c-board.py. L'assemblage est statique et le cou s'insère sous le col, sans fusion des maillages.
3. hero-hair-c.py isole une coiffure allégée pour le moteur. hero-c-preview.py crée une copie GLB 1K après les captures comparatives ; elle ne modifie pas la source 2K.

## Regard et coiffures de jeu

Depuis la racine, lancer hero-game-head.py et hero-hair-c.py dans web/tools avec le Python de ComfyUI, une fois pour Aurel (sans option), puis pour Élane (option --elane). Conserver les GLB sources et les cartes de profondeur locales. Les deux plages apertures décrivent les sommets des yeux sans les sourcils. La coiffure ne change pas le visage modulaire.

Les coiffures détaillées portent un poids flex par sommet, nul à la racine et croissant vers la pointe. Seule la course déforme ces mèches dans le repère de la tête. Les anciens modèles sans flex gardent leur comportement. Les tests hero-detail et hero-ascii contrôlent les yeux, le mouvement relatif à la tête et les glyphes.

Le générateur de tête corrige la profondeur issue du modèle source par un profil propre à chaque visage. Les lèvres, les pommettes et le nez sont en relief sur la surface continue, et les bords rejoignent ceux du crâne. Dans hero-tailoring.mjs, le premier anneau du cou suit Spine2, le dernier suit Head, avec un dégradé de poids entre eux. Le col reste solidaire du torse. Les contrôles hero-profile mesurent les profondeurs de profil, les bords communs et la stabilité des attaches dans les repères des os.

Pour comparer, lancer clairval-check.mjs avec un dossier de sortie puis hero ink (captures fixes) et hero detail (108 images à 18 images/s). Le script web/tools/hero-detail-board.py prend le nom du dossier de sortie et compare les vues face et angle à encre-finale, sans interpolation.

Ajouter --profiles après le nom du dossier pour comparer les vues de face, de trois quarts et la pose 090 de la séquence rapprochée à regard-2. Conserver les images PNG des deux séquences pour éviter de comparer des images compressées.

## Contrôles

Lancer les tests hero-balance, hero-anchors, hero-d, hero-blender, hero-motion, hero-actions, people et outfits. Les contrôles navigateur utilisent web/tools/browser-qa/clairval-check.mjs avec un dossier de sortie puis les arguments hero, hero rest, hero movie ou dressing. Le dernier passe par les sélecteurs de la vraie interface sur ordinateur et mobile. Les comparatifs de profil utilisent les mêmes vues, sans cape.
