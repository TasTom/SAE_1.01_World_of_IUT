# Kavok World

Un RPG fantasy sombre entierement en ASCII colore, avec quelques refuges joyeux. Le nouveau prototype jouable se trouve dans `web/`. Le jeu C historique WorldOfIUT reste conserve a la racine.

Le nom du jeu, **Kavok World**, a été confirmé par l'utilisateur le 22 décembre 2026 (il remplace « Vaeloria — Les Royaumes Brisés »). Le monde de l'histoire s'appelle désormais **Kavok** et **Valombre** désigne la région de départ : Clairval, Roncenoire et l'abbaye de Cendre.

L'objectif est un monde tres vaste et riche, avec une tres grande duree de vie. Aucun nombre d'heures n'est fixe : le contenu et sa qualite priment. La version jouable comprend maintenant le prologue, huit regions principales, une neuvieme route epilogue ouverte apres les huit feux, et une conclusion de campagne ; son enrichissement et sa production visuelle restent en cours.

## Jouer

Avec Node.js 20 ou plus recent, depuis la racine du depot :

```sh
node web/tools/serve.mjs
```

Ouvrir ensuite [le jeu local](http://127.0.0.1:4173). Garder ce terminal ouvert pendant la partie ; `Ctrl+C` arrete le serveur. Aucune installation de dependances n'est necessaire.

Alternative avec Python 3 :

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory web
```

Utiliser un serveur HTTP plutot que d'ouvrir `index.html` directement : le jeu utilise des modules JavaScript. Le jeu ne depend d'aucun service externe.

## Ce qui est jouable

- 66 lieux fixes connectes : le prologue de Clairval, neuf regions, neuf regions lointaines (les Confins, dont trois grandes regions du niveau 55 au niveau 79, avec un hameau et deux donjons chacune), un donjon ecrit a la main dans chaque autre region, un carrefour et la Citadelle finale.
- Exploration vue du dessus, collisions et passages entre les zones.
- Habitants, dialogues, marchands, coffres, plantes et repos au feu.
- Le prologue, 54 quetes regionales, dix-huit mysteres, trois histoires en quatre chapitres, des memoires a decouvrir et une conclusion de campagne.
- Huit decisions narratives qui modifient les recits locaux et sont conservees dans la sauvegarde.
- La Reserve, sous le puits de Clairval, apres l'epilogue : 55 rayons du niveau 30 au niveau 300, une regle differente a chaque descente et 40 objets perdus a rendre.
- Combats au tour par tour, seul a seul ou contre deux a quatre creatures : lame, magie, garde, soin et retraite. Garde du corps, garde-malade et grosse brute ; sorts de groupe ; la bete compagne se bat (voir [les groupes](docs/GROUPS.md)).
- Trois difficultes (Conte, Voyage, Epreuve), choisies au depart et modifiables dans l'aide.
- Six voies (classes), chacune avec un rythme propre et un arbre de quinze etapes ; quatre elements, affinites, faiblesses des creatures (voir [les voies](docs/CLASSES.md)).
- Chaque arme, armure, anneau et talisman se voit sur le personnage, sur la carte comme au combat.
- Trente-cinq techniques ouvertes a toutes les voies, apprises par l'usage, aupres de maitres ou en battant des gardiens ; huit sorts et techniques emportes au plus, quatre sans voie (voir [les techniques](docs/TECHNIQUES.md)).
- Six metiers ouverts a tous : cueillette, mine, forge, couture, bijouterie, alchimie. Des recoltes qui repoussent dans chaque pays, des commandes, une piece de panoplie a fabriquer par region et quatre chefs-d'oeuvre (voir [les metiers](docs/TRADES.md)).
- Vingt-quatre panoplies : des pieces assorties, un effet de plus a chaque piece, une regle du combat qui change et une crete visible quand elle est complete ; la piece manquante attend souvent au fond des profondeurs de sa region (voir [les panoplies](docs/SETS.md)).
- Soixante-sept anneaux et talismans, des recompenses de donjon a effet propre, et la retrempe en atelier ; un dessin ASCII en couleur propre a chaque objet (voir [l'equipement](docs/EQUIPMENT.md)).
- Intentions ennemies visibles, coups lourds, venin, brise-garde, regeneration, couture, rature et ecrasement ; statuts de brulure, saignement, poison et armure brisee.
- Competences a paliers : saignement, brulure et renvoi de degats a partir de 8 usages.
- Variantes d'elite dans les expeditions : cuirasse, ardent, vorace, ancien ou spectral.
- Progression par niveaux, points de voie, equipement et competences ameliorees par la pratique. Jouer sans voie reste possible.
- Quatre apparences cosmetiques du voyageur, accessibles avec C : elles changent uniquement la silhouette ASCII, jamais les statistiques.
- Artisanat, materiaux regionaux, 36 equipements regionaux et elixirs de soin.
- Grande carte du monde dessinee en ASCII colore (touche M), a parcourir : trois continents, des iles, l'ile maudite du roi demon, mini-carte, reliefs, rivieres, routes et villages, zoom, brume sur les terres inconnues, codex et voyage rapide entre les refuges deja visites.
- Sept iles accessibles par bateau et la Cour de Kovak, 24 salles jusqu'au niveau 200, avec deux fins (voir [les iles](docs/ISLES.md) et [l'histoire](docs/LORE.md)).
- Renom : 104 exploits, huit titres, douze chroniques, vingt pactes et des contrats d'auberge (voir [la progression](docs/PROGRESSION.md)).
- Musique orchestrale originale (vingt-sept pieces, dont une par grande region, et trois fanfares, dossier `web/assets/music/`, a ecouter sur `music-review.html`) ; ambiances et bruitages enregistres (dossier `web/assets/sound/`, sources du domaine public dans `web/tools/sfx/README.md`).
- Bestiaire consultable : 209 fiches rangees par pays, portrait anime de chaque creature (en ombre tant qu'elle n'est pas vaincue), noms de ses coups, tactiques, elements et points faibles des creatures vaincues.
- Vingt et un donjons ecrits a la main, chacun avec sa mecanique, son gardien et une quete confiee par un habitant (`web/src/lairs/`, voir [le format](docs/DUNGEON_FORMAT.md)).
- Expeditions rejouables de trois etages, generes a partir d'une graine. Chaque nouvelle expedition reconstruit le parcours, ses adversaires et ses coffres. Chaque region applique son propre theme de donjon (marais, cuivre, epaves, verre, givre, racines, scories, cristal ou hautes-landes venteuses) et des salles nommees.
- Sauvegarde automatique et manuelle separees, copie de secours, import et export JSON.

Les regions fixes et leurs histoires sont definies dans le contenu ; seuls les donjons d'expedition sont regeneres. Le pipeline choisi le 25 octobre genere des images sources dans ComfyUI local, puis les convertit en ASCII colore. Une premiere serie de quatre illustrations est integree au prototype : l'abbaye a l'accueil, Mira dans ses dialogues, le loup en combat et les croquis de Roncenoire et de l'abbaye. Le bouton `[ Croquis du lieu ]` apparait dans ces deux zones. Les trois cartes jouables du prologue ont aussi des compositions distinctes : place et jardins a Clairval, sentiers et clairieres a Roncenoire, nef et chapelles dans l'abbaye. Leurs collisions et quetes sont conservees. Voir le [workflow de production](docs/IMAGE_TO_ASCII_WORKFLOW.md) et l'[historique des essais](docs/ASCII_GENERATION.md).

Quatre illustrations regionales s'ajoutent a cette premiere serie : Nelle avec son chapeau de roseaux et sa cle d'ecluse, Doran avec sa cloche, la Sangsue de tourbe et le Colosse sourd. Les deux portraits restent presents pendant les choix de quete ; les deux creatures remplacent uniquement les illustrations de leurs rencontres respectives. Le jeu ne depend ni de ComfyUI ni du site de conversion pour les afficher.

Les six regions suivantes disposent maintenant de compositions ecrites et de deux illustrations propres par region : un portrait de gardien et une silhouette de boss. La Cote des lanternes melange pontons, phare et epaves ; les Sables de verre, miroirs, dunes et citernes ; la Couronne de givre, champs, jardins et tombeau ; la Sylve des geants, racines, arbres-noms et cerf ; les Terres de scories, basalte, cendres et creusets ; les Hautes brumes, cristaux, ponts et archives. Le Carrefour et la Citadelle ont aussi une composition dediee. Les collisions, les identifiants de quete et les sauvegardes restent inchanges.

Une **neuvieme route** s'ouvre au Carrefour des Veilleurs une fois les huit feux reunis : elle mene aux **Hautes-Landes**, cinq lieux autour de Ventepierre. Le vent y deplace les feux de butte en butte, les tourbieres se creusent en fosses et les pierres levees changent de place. La region ajoute trois quetes, une enigme, deux pages de codex, une decision narrative, un boss et un theme de donjon propre, sans changer les collisions ni les entites des 45 lieux historiques. Orla reutilise le portrait de Nelle et le Berger de pierre la silhouette du Colosse sourd : ces deux illustrations restent des propositions a remplacer.

Les portraits et creatures des six dernieres regions sont des prototypes ASCII ecrits a la main, pas des sorties ComfyUI. Ils utilisent le meme format de rendu que les illustrations generees et pourront etre remplaces par le pipeline image vers ASCII. Les douze illustrations issues de ComfyUI conservent leur provenance enregistree. Le Gardien de Cendre utilise deux vrais exports Image to ASCII de la meme source : combat 100x50 et carte 60x30. Une [comparaison source/exports/carte](http://127.0.0.1:4173/artifacts/guardian-review/index.html) est produite par `node web/tools/review-guardian.mjs`.

Une chaine separee prepare maintenant les petits sprites animes a partir de vrais modeles low-poly. Le premier prototype construit le voyageur dans Blender, rend quatre orientations avec une camera orthographique elevee et trois poses par direction, puis les convertit en grilles de travail. Cette passe sert a garantir une animation coherente avant la conversion ASCII. Le PNG reste un intermediaire : les exports Image to ASCII doivent encore etre valides avant de remplacer les poses du jeu. Voir [Assets low-poly vers ASCII](docs/LOWPOLY_TO_ASCII.md).

Deux vrais modeles animes CC0 ont ete essayes. **Blocky Characters 2.0** de Kenney a ete rejete par l'utilisateur, qui le juge trop proche de Minecraft. La source actuellement comparee est **RPG Character Pack** de Quaternius, modele `Animated Human`, conserve dans `web/assets/real-assets/quaternius-rpg-characters/` avec sa texture et sa licence. Une capuche liee a la tete, une cape liee au haut du dos et une agrafe de cuivre sont ajoutees au maillage 3D avant le rendu. Blender produit une frame de repos et huit frames de l'animation `Walk` dans quatre directions ; les planches sont converties sur Image to ASCII en 180 x 120, puis divisees en 36 frames 60 x 40. Le candidat reste experimental et n'est pas integre au voyageur jouable.

Correction du 1er novembre : les anciennes conversions Quaternius presentaient des directions et des accessoires mal places. Les [poses PNG corrigees](http://127.0.0.1:4173/artifacts/real-assets/quaternius/man-fixed-final-20261101/review.html) ont ete converties localement, publiees dans le jeu et completees par trois silhouettes cosmetiques. Les limites et commandes sont dans [LOWPOLY_TO_ASCII.md](docs/LOWPOLY_TO_ASCII.md).

La [bibliotheque low-poly des creatures](http://127.0.0.1:4173/artifacts/model-library-review-20261101/index.html) compare quatre sources Quaternius CC0 en raster et en ASCII : loup, chauve-souris, squelette et dragon. Les rôles coherents sont maintenant publies dans le jeu : loup pour les loups, chauve-souris pour les ombres, squelette pour le Gardien de Cendre et dragon pour le Dernier Roi. Les autres ennemis conservent leurs silhouettes existantes. La revue permet encore de comparer le detail 90 x 60 et la carte 60 x 40. Voir [LOWPOLY_ASSET_LIBRARY.md](docs/LOWPOLY_ASSET_LIBRARY.md).

Le catalogue low-poly contient maintenant trente-trois props CC0 : neuf sources Quaternius et vingt-quatre modeles construits localement pour Vaeloria. Tous sont rendus dans quatre orientations, convertis en ASCII 64 x 32 et places dans les cartes. Les passes ajoutent 98 couvertures de sol, 32 meubles, 58 ruines, 12 ponts, 18 arbres de biome et 39 elements de batiment. Les arbres distinguent saules des rives, pins des hauteurs, arbres anciens et arbres morts ; les batiments ajoutent auvents, porches, murs a colombages et portes de ville. Les ponts restent des surcouches decoratives sur des cases deja praticables. Le tablier du Vaisseau des veuves reste sans vegetation ni ruines, mais recoit une passerelle decorative. Les grands props deviennent semi-transparents quand le voyageur passe derriere leur silhouette. Les collisions historiques restent inchangees. La [revue des decors](http://127.0.0.1:4173/artifacts/prop-library-review-20261101/index.html) reste la reference des sources converties, et les 343 regles de publication sont dans `web/assets/lowpoly/prop-placement.json`. Voir [SCENERY_ASSET_LIBRARY.md](docs/SCENERY_ASSET_LIBRARY.md).

Quatre prefabs complets sont maintenant **publies localement dans le jeu** : une chaumiere, une maison de ville, une forge et une herboristerie, rendus en 512 x 512 puis convertis en ASCII 96 x 48. Chaque facade de ville 8 x 3 recoit deux maisons 4 x 3 a l'echelle 0.66, ce qui couvre entierement l'ancien batiment sans ajouter de collision : toutes les cases couvertes etaient deja bloquees. Le renderer efface l'ancienne facade derriere la paire, et chaque moitie possede sa porte sur une case libre. **Vingt-deux facades** sont couvertes dans les dix villes, soit 44 placements : les quatre de Clairval (AUBERGE, ARCHIVES, FORGE, HERBES) et deux par ville dans les neuf autres regions. Les facades nommees FORGE et HERBES utilisent leur propre prefab ; les autres alternent chaumiere et maison de ville. Une [comparaison avant/apres](http://127.0.0.1:4173/house-placement-review.html) montre le resultat sur les cartes reelles. Voir aussi la [revue des maisons](http://127.0.0.1:4173/artifacts/house-prefab-review-20261104/index.html), le [tableau des candidats](http://127.0.0.1:4173/artifacts/house-placement-review-20261104/index.html) et [HOUSE_PREFAB_REVIEW.md](docs/HOUSE_PREFAB_REVIEW.md).

Chaque facade nommee a maintenant **sa salle**, atteignable par ses deux portes : trente-quatre interieurs ecrits a la main, de 65 x 27 cases, avec murs, ouverture au centre, mobilier solide et petit decor non bloquant. Les deux portes d'une facade ouvrent la meme piece ; la sortie ramene sur le trottoir devant le batiment. Cinq plans (auberge, atelier, forge, herboristerie, archives) et dix palettes regionales font varier murs, sol et lumiere : foyer, lampe d'etabli, brasero ou luminaire chauffent la salle la nuit. Vingt-deux notices manuscrites, une par batiment, se lisent sur place. Chaque salle a aussi **son gardien** : vingt-deux personnages nommes, avec leur role et leurs propres repliques. Les dix aubergistes restaurent entierement les PV et la braise et fixent le point de repos dans la salle ; les douze autres gardiens rendent chacun un **service ecrit propre a leur metier** : aiguisage ou trempe de la lame (+1 attaque), lattes ou obsidienne sur le cuir (+1 defense), plaques d'os (+4 PV max), verre a braise (+2 braise max), echange de materiau regional contre elixirs ou fioles, page d'archives (+25 experience), cataplasme qui restaure les PV sans deplacer le repos. Neuf services s'achevent une fois et sont memorises dans la sauvegarde ; les echanges et le cataplasme se repetent. Les portes sont stockees separement des entites et les gardiens n'existent que dans les salles : l'empreinte des 50 lieux fixes et les sauvegardes existantes restent identiques. La [revue des interieurs](http://127.0.0.1:4173/interior-review.html) permet de choisir une salle, la vue d'ensemble ou l'echelle du jeu, le crepuscule, et affiche le gardien, son service et ses repliques.

Les trottoirs ont aussi **leurs habitants** : vingt personnages nommes, deux par ville, ecrits a la main et poses hors de la grand-route, a l'ecart des facades et des decors. Chacun a son metier, sa silhouette et trois repliques qui parlent du lieu, de ses habitudes et de ce qu'il ignore encore. Ils vivent a cote des objets historiques, jamais dedans : la collision, les quetes, les coffres et l'empreinte des 50 lieux fixes ne bougent pas, et aucune sauvegarde n'est migree. Un pas vers un habitant ouvre la conversation et ne le traverse jamais. La [revue des habitants](http://127.0.0.1:4173/townsfolk-review.html) rend chaque ville avec le moteur du jeu et affiche les deux residents, leurs cases et leurs repliques.

Dix de ces habitants confient maintenant une **petite besogne**, une par ville et de forme differente a chaque fois : deux feuilles de lune pour Aveline, une lettre portee de Pont-Saule a Port-Lanterne, un marteau forge montre a Runa, une nuit de veille au feu du quai, un puits retrouve dans les premiers sables, une bete chassee des givres, un nom rendu ou garde, une ombre revenue intacte des profondeurs, une page lue pour Nora, un cercle de pierres salue pour Senn. Les epreuves sont volontairement dissemblables : cueillette, livraison entre deux villes, artisanat, repos au camp, exploration, combat, choix, expedition generee, decouverte. Chaque besogne s'accepte, se remet a son donneur et se paie une seule fois en or, experience et objet ; l'etat vit dans `townQuests`, un champ additif de la sauvegarde, et les parties anterieures se chargent sans quete. La [revue des habitants](http://127.0.0.1:4173/townsfolk-review.html) affiche aussi la besogne et ses objectifs.

Les habitants racontent enfin ce qui arrive a leur ville. Chaque ville garde une **echelle de rumeurs** de sept ou huit etats, ecrits a la main, et le premier etat vrai est celui que tout resident du trottoir repete apres ses propres repliques : la conclusion, la braise revenue, la region liberee, la decision prise, la besogne achevee, les feux rallumes ailleurs, puis un defaut qui vaut pour les premiers jours. La rumeur la plus locale et la plus recente passe avant les nouvelles du reste de Vaeloria, si bien qu'une ville parle d'abord de ce qui lui est arrive. Rien n'est enregistre : la ligne se deduit de la sauvegarde a chaque dialogue, et les parties existantes gagnent ces rumeurs sans migration.

Les **profondeurs generees** ont gagne un lieu ecrit par etage. Chaque donjon garde six salles, cinq gardiens, une cache et une descente, plus un evenement de salle : un **autel** qui echange douze pieces contre toute la vie et la braise, un **marchand errant** nomme qui vend elixir, fiole et materiau regional, une **dalle ancienne** que l on peut sauter au prix de quelques PV ou desarmer avec deux points de braise, et une **gravure effacee** qui rend une page d histoire de la region. Le type tourne avec la profondeur, si bien qu une expedition de trois etages montre toujours trois evenements differents ; les textes sont ecrits region par region et le marchand change avec la graine. L autel, la dalle et la gravure ne servent qu une fois et s inscrivent dans `expedition.looted`, que la sauvegarde valide deja : aucune ancienne partie ne casse. La [revue des profondeurs](http://127.0.0.1:4173/delve-review.html) choisit la region, l etage et la graine et rend la carte reelle avec ses evenements.

Le skill `ascii-local` convertit les images et animations hors ligne. Le voyageur jouable charge maintenant quatre apparences de 68 poses chacune, avec marche et repos. Le skill est installe dans le dossier personnel Codex et sa copie de travail se trouve dans `web/tools/skills/ascii-local/`.

Une [comparaison animee historique des conversions Glyph et Image to ASCII](http://127.0.0.1:4173/artifacts/glyph-comparison-20261101/index.html) conserve la trace des essais ; sa methode et ses limites sont dans [ASCII_GLYPH_COMPARISON.md](docs/ASCII_GLYPH_COMPARISON.md).

## Rendu actuel et scene pilote

**La carte jouable utilise une perspective 3/4 elevee avec des caracteres ancres dans le monde.** Depuis le 7 novembre, les positions et les glyphes du terrain ne sont plus tires depuis les cellules de l ecran : l herbe, les chemins, la pierre et l eau defilent avec la camera. Un atlas de caracteres et des surfaces transparentes mises en cache limitent le travail pendant la marche ; les brins proches reagissent au voyageur. Les ombres et les noms de lieux sont ancres en pixels, le zoom change reellement le cadrage et la pause fige les animations. Le voyageur et les decors restent issus des modeles low-poly convertis. Les regles du jeu et les sauvegardes ne changent pas. Voir la [methode, les mesures et les limites](docs/RENDER_WORLD_GROUND.md). Les anciens rendus raster et atlas restent disponibles pour les pages de revue.

Une [scene de Clairval](http://127.0.0.1:4173/pilot.html), accessible aussi depuis l'accueil, compare la carte classique a un rendu ASCII plus fin sur Canvas : personnages de plusieurs caracteres, camera suiveuse, riviere et vegetation animees, lumieres et changement jour/crepuscule. Fleches ou ZQSD pour marcher, y compris en diagonale en combinant deux directions ; E pour observer ; boutons tactiles (huit directions), zoom, pause et vue d'ensemble disponibles.

Cet essai est une exploration visuelle independante. Il ne lit ni n'ecrit les sauvegardes ; les quetes et combats restent dans le jeu principal. Voir la [documentation du pilote](docs/ASCII_RENDER_PILOT.md) pour les controles, la validation et les mesures de fluidite.

Le bouton **Personnages** ouvre la vue rapprochee du voyageur, de Mira, d'Orren, de Lys et du musicien. Leurs sprites ASCII colores montrent leurs tenues et accessoires, avec quatre orientations et un apercu de marche. Ces memes silhouettes sont visibles sur la carte.

## Commandes

| Touche | Action |
| --- | --- |
| ZQSD ou fleches | Marcher ; WASD fonctionne aussi ; combinez deux directions pour aller en diagonale |
| E ou Entree | Interagir avec un element adjacent |
| I | Inventaire, equipement et competences |
| C | Choisir une apparence cosmetique du voyageur |
| J | Journal des quetes |
| M | Carte du monde, codex et voyage rapide depuis un refuge |
| K | Renom : exploits, titres, chroniques, pactes et contrats |
| Y | Metiers : niveaux, recoltes, pieces a fabriquer |
| O | Son : muet, doux ou fort |
| B | Bestiaire, tactiques et faiblesses des rencontres |
| H | Utiliser un soin adapte aux blessures |
| P | Sauvegardes, import et export |
| 1 a 5 | Action de combat ou choix de dialogue |
| 6 a 9 | Techniques emportees, en combat |
| T | Techniques connues et a apprendre |
| Echap | Fermer un panneau hors combat |
| ? ou F1 | Aide |

Des commandes a l'ecran permettent aussi de jouer sur un ecran tactile, avec huit directions dont quatre diagonales. La carte defile pour conserver un texte lisible sur les petits ecrans.

## Sauvegardes

La sauvegarde automatique conserve le dernier etat sur hors combat ; elle ne remplace pas l'emplacement manuel. Le schema version 2 conserve aussi les quetes regionales, les decisions, les decouvertes, le dernier point de repos et la graine du donjon. Les fichiers version 1 du prototype sont migres au chargement. Une copie de la precedente sauvegarde valide permet une recuperation si le fichier principal est endommage.

Les donnees restent dans le navigateur, pour l'adresse utilisee. Pour changer de navigateur, d'appareil ou d'adresse, exporter une sauvegarde depuis le menu `P`, puis importer ce fichier dans la nouvelle session. En cas de stockage bloque, le jeu affiche l'erreur et l'export reste disponible. L'import d'un fichier invalide laisse la partie courante intacte.

## Verifier le moteur

```sh
node --test web/tests/*.test.mjs
```

Les 516 tests couvrent notamment le prologue, les huit regions, la route epilogue et leurs quetes jusqu'a la conclusion, une expedition complete, l'artisanat, les decisions, la migration et la recuperation des sauvegardes, ainsi que le client LM Studio, l'affinage et la validation des assets ASCII. Deux tests verifient la combinaison des touches et les huit directions ; un autre couvre les pas diagonaux, le refus de couper un coin et l'interaction avec un voisin diagonal. Les tests couvrent aussi la grille fine de toutes les cartes fixes et generees, les deplacements, les bornes de camera, les 272 poses ASCII publiees du voyageur, la projection du vrai jeu (dialogues, collecte, sauvegarde, passages), les nouveaux statuts de combat, les paliers de competence, les affixes d'elite, les douze illustrations regionales et les 58 fiches du bestiaire. Le manifeste low-poly, la camera, les trois cadres, la separation entre PNG et donnees ASCII et la page de revue sont aussi controles. La bibliotheque de creatures verifie quatre sources CC0, leurs hashes, leurs animations, 144 PNG themes et 288 frames ASCII (90 x 60 et 60 x 40). Les quatre sprites jouables, leur selection narrative et le rendu des quatre branches sont egalement couverts. Les douze illustrations issues de ComfyUI et les douze prototypes sont controles pour leurs caracteres, dimensions, grilles de couleurs, provenance ou affectation aux personnages et rencontres prevus. Les 343 regles de decors verifient l'unicite, les bornes, la couverture des 50 lieux, le suivi des coffres non looter, les 98 couvertures de sol sur cases libres, les 32 meubles de ville, les 58 modules de ruine sur sols compatibles, les 12 ponts sur surfaces praticables, les 18 arbres de biome, les 39 elements de batiment et les variantes deterministes. Cinq tests supplementaires verifient les quatre prefabs complets publies, leurs empreintes, les 22 facades candidates, l'audit qui confirme 22 empreintes neutres pour les collisions et zero migration de sauvegarde, ainsi que la pose par paires de 44 maisons 4 x 3 et leurs portes ; la source de sprites de la comparaison est aussi couverte par le renderer. Douze tests verifient les interieurs : la bijection entre les 22 facades et les 22 salles, les deux portes qui ouvrent le meme hall, un aller-retour a pied avec lecture de la notice, une sauvegarde ecrite dans une salle, les 22 notices completes, ASCII et distinctes, un gardien joignable et au bon role dans chaque salle, un repos d'auberge qui restaure PV, braise et point de repos, les 22 gardiens complets, ASCII et tous differents, un service ecrit par gardien artisanal, un aiguisage paye une seule fois, un echange regional repetable, et la conservation des bonus et services dans la sauvegarde. Cinq tests verifient les habitants de rue : deux par ville, places sur une case libre hors de la route et a distance des facades et des decors, des textes ASCII complets et tous differents, une presence rendue sans entrer dans la liste historique des objets, un pas qui ouvre le dialogue sans traverser le personnage, et une relecture de sauvegarde qui les reconstruit depuis le monde sans en garder la prose. Sept tests verifient les besognes de rue : une par ville avec dix formes d'epreuve distinctes, une cueillette payee une seule fois et refusee ensuite, une lettre qui doit etre remise avant le retour au donneur, une nuit de veille qui ne compte qu'au feu de la bonne ville, un choix qui paie ce qu'il annonce, les autres epreuves (lieu visite, bete vaincue, outil forge, page lue, expedition terminee, cercle salue) et la conservation de l'etat dans la sauvegarde avec chargement des parties anterieures. Six tests verifient les rumeurs : une echelle d'au moins sept etats par ville terminee par un defaut toujours vrai et des textes ASCII tous differents, le defaut entendu en debut de partie, la priorite de la conclusion sur la braise et de la braise sur une region liberee, la region liberee, la decision et la besogne qui parlent chacune dans leur ville, le seuil de la moitie des feux, et la rumeur vraiment prononcee par un resident qui change apres la campagne. Huit tests verifient les evenements de profondeur : un evenement ecrit et deterministe par etage sur 384 combinaisons region/graine/profondeur, trois types differents dans une meme expedition, un autel et une dalle et une gravure propres a chaque region avec textes ASCII distincts et trois marchands nommes, l autel paye une seule fois puis disparu de la sauvegarde, l offrande refusee sans or et le contact gratuit, la dalle qui coute des PV au saut et se desarme avec la braise, la gravure lue une seule fois, et le marchand qui vend puis quitte avec l expedition. La refonte des decors preserve case par case les collisions et les donnees d'entites des 50 lieux fixes, en comparaison avec une empreinte prise avant modification. Le parcours complet utilise les mouvements et les ressources gagnees dans le jeu. La generation est aussi verifiee sur 768 combinaisons region/graine/etage. Les assets sources CC0 conserves, leurs licences, leurs hashes, les decalages de direction et les cellules converties sont verifies. Les tests du moteur utilisent uniquement Node.js ; le rendu low-poly depend de Blender et son apercu depend de Python/Pillow et ne font pas partie du jeu distribue.

Verification effectuee sous Windows dans Chrome : exploration, dialogue, inventaire, bestiaire, sauvegarde manuelle, rechargement, restauration, victoire en combat et bascule entre carte classique et detaillee. Le menu Apparence charge quatre apercus ASCII, conserve le choix dans la sauvegarde automatique et retrouve l'apparence apres rechargement. Les cartes detaillees de Clairval, Roncenoire, des Ports, des Sables, du Givre et des donjons themes (marais, scories) ont ete parcourues sans erreur de console. Une vue de 390 x 844 pixels a ete verifiee avec maintien d'un bouton tactile : le personnage avance tant que le doigt reste pose ; les vues 390 et 320 pixels restent sans debordement horizontal. Les appareils mobiles physiques, Firefox, Safari, Linux et macOS n'ont pas encore ete testes.

## Organisation

| Fichier | Role |
| --- | --- |
| `web/pilot.html` | Scene pilote de Clairval, comparaison classique/detaillee |
| `web/comparison-review.html` | Comparaison avant/apres de la carte jouable : ancien rendu fin contre rendu raster, meme zone et meme voyageur |
| `web/traveler-review.html` | Comparaison du voyageur actuel et d'un candidat ASCII non integre, sans sauvegarde |
| `web/ascii-detail-review.html` | Comparaison des resolutions et tailles du voyageur converti localement ; [methode et reproduction](docs/ASCII_DETAIL_EXPERIMENT.md) |
| `web/src/pilot-scene.mjs` | Composition ASCII fine de Clairval et controleur de la scene |
| `web/src/ascii-scene.mjs` | Echelle de grille, palette partagee, hash et camera |
| `web/src/water-atmosphere.mjs` | Reflets, berges, lune, air ambiant et theme atmospherique |
| `web/src/pilot-canvas.mjs` | Rendu des caracteres, camera, reflets, ombres, plaques de noms et caches |
| `web/src/pilot-enemies.mjs` | Silhouettes ASCII des ennemis sur la carte, sans toucher aux regles |
| `web/src/playable-props.mjs` | Empaquetage des trente-trois modeles ASCII, des 343 regles de decors et des 44 maisons |
| `web/assets/lowpoly/houses.json` | Manifeste des quatre prefabs complets publies localement |
| `web/assets/lowpoly/house-placement.json` | 44 placements de maisons 4 x 3 sur les 22 facades 8 x 3 |
| `web/assets/lowpoly/house-placement-candidates.json` | 22 facades candidates sur des cases deja bloquees |
| `web/src/prop-placement.mjs` | Resolution des placements fixes et des coffres encore presents |
| `web/src/prop-variation.mjs` | Variantes deterministes, miroirs, teintes de biome et palettes de rendu |
| `web/src/raster-scene.mjs` | Echantillonnage du plan a deux glyphes par case : materiaux, hauteurs, trames, rives, lumieres et cartouches |
| `web/src/raster-canvas.mjs` | Peinture raster : normales, eclairage, ombres, eau animee, entites et voyageur multi-lignes |
| `web/src/tile-scene.mjs` | Ancien atlas de cases, conserve en repli et pour les revues |
| `web/src/tile-canvas.mjs` | Peinture de l'atlas : terrain lisse, eclairage, ombres, eau animee, entites et voyageur |
| `web/src/game-map-canvas.mjs` | Choix de la scene et du peintre (raster par defaut, atlas en repli), bascule classique/detaillee, zoom et cycle de vie |
| `web/src/detailed-scene.mjs` | Compositeur fin historique, themes decoratifs regionaux, cartes fixes et generees |
| `web/src/roncenoire-scene.mjs` | Composition fine de Roncenoire : couronnes, fougeres, clairieres, loge et cercle du sanctuaire |
| `web/src/abbey-scene.mjs` | Composition fine de l'abbaye : nef, chapelles, piliers, murs, fenetres et autel |
| `web/tests/surface-theme.test.mjs` | Resolution des themes decoratifs et distinction des alphabets regionaux |
| `web/src/world.mjs` | Cartes, ASCII art, objets et ennemis |
| `web/src/valombre-scenery.mjs` | Composition visuelle des trois cartes du prologue, sans modifier les collisions |
| `web/src/regional-scenery.mjs` | Compositions ecrites des Marches noyees, des Monts de Fer et des Hautes-Landes |
| `web/src/frontier-scenery.mjs` | Compositions des six dernieres regions, du Carrefour et de la Citadelle |
| `web/src/scenery-paint.mjs` | Primitives de peinture ASCII partagees, sans modification de geometrie |
| `web/src/region-art.mjs` | Douze prototypes ASCII colores de gardiens et de boss |
| `web/src/art.mjs` | Fusion des illustrations generees et des prototypes regionaux |
| `web/src/movement.mjs` | Touches, vecteurs des huit directions et orientation des sprites |
| `web/src/campaign-content.mjs` | Regions, histoires, quetes, artisanat et contenu fixe |
| `web/src/campaign.mjs` | Progression regionale, decisions, voyages et expeditions |
| `web/src/lairs/` et `web/src/lair-builder.mjs` | Donjons ecrits des regions ; `web/tools/check-lair.mjs` les verifie |
| `web/src/dungeons.mjs` | Generation reproductible, themes regionaux et verification des donjons |
| `web/src/bestiary.mjs` | 151 fiches de creatures, tactiques et suivi des rencontres vaincues |
| `web/src/engine.mjs` | Regles, interactions, quetes et combats |
| `web/src/item-art.mjs` | Dessins ASCII en couleur des objets |
| `web/src/world-map.mjs` | Carte du monde ; voir `docs/WORLD_MAP.md` |
| `web/src/difficulty.mjs` | Les trois difficultes |
| `web/src/gear.mjs` | Anneaux, talismans et effets de l'equipement |
| `web/src/techniques.mjs` | Techniques de combat : effets, couts, facon de les apprendre |
| `web/src/save.mjs` | Validation, serialisation et stockage |
| `web/src/app.mjs` | Affichage, menus et controles |
| `web/style.css` | Couleurs, lisibilite et adaptation aux ecrans |
| `web/tools/serve.mjs` | Serveur local sans dependances |
| `web/house-placement-review.html` | Comparaison avant/apres des maisons sur les cartes reelles |
| `web/house-placement-review.css` | Mise en page de la revue avant/apres |
| `web/src/house-placement-review.mjs` | Superposition des paires publiees, façades 8 x 3 et portes |
| `web/interior-review.html` | Revue des vingt-deux salles : choix de la salle, vue d'ensemble ou echelle du jeu, crepuscule |
| `web/interior-review.css` | Mise en page de la revue des interieurs |
| `web/src/interior-review.mjs` | Rendu des salles avec le vrai moteur, gardien, service, notice et sortie |
| `web/src/interiors.mjs` | Construction des vingt-deux salles, palettes regionales, notices, gardiens et leurs services |
| `web/tests/interiors.test.mjs` | Bijection facade/salle, aller-retour, sauvegarde, notices, gardiens, repos et services |
| `web/townsfolk-review.html` | Revue des habitants : choix de la ville, vue d'ensemble ou echelle du jeu, crepuscule |
| `web/src/townsfolk-review.mjs` | Rendu des villes avec le vrai moteur, deux habitants, leurs cases et leurs repliques |
| `web/src/townsfolk.mjs` | Vingt habitants de rue ecrits a la main, deux par ville, poses hors de la liste historique |
| `web/tests/townsfolk.test.mjs` | Placement, textes ASCII, presence, dialogue sans traversee et relecture de sauvegarde |
| `web/src/town-quests.mjs` | Dix besognes de trottoir, une par ville, avec dix formes d'epreuve et leurs recompenses |
| `web/tests/town-quests.test.mjs` | Acceptation, livraison, veillee, choix, epreuves, paiement unique et sauvegarde |
| `web/src/rumors.mjs` | Echelle de rumeurs par ville, du fait local le plus recent a la ligne par defaut |
| `web/tests/rumors.test.mjs` | Structure des echelles, priorite des etats, seuil des feux et rumeur dite par un resident |
| `web/delve-review.html` | Revue des profondeurs : region, etage, graine, vue d'ensemble ou echelle du jeu |
| `web/src/delve-review.mjs` | Rendu des etages generes avec le vrai moteur, evenement, gardiens et cache |
| `web/src/delve-events.mjs` | Quatre evenements de salle, textes region par region et trois marchands nommes |
| `web/tests/delve-events.test.mjs` | Placement deterministe, rotation des types, autel, dalle, gravure, marchand et sauvegarde |
| `web/tools/lowpoly/render_sprite_sheet.py` | Rendu Blender deterministe des sprites low-poly top-down |
| `web/tools/lowpoly/build_vaeloria_ground_models.py` | Construction locale des quatre vegetaux de sol GLB |
| `web/tools/lowpoly/build_vaeloria_town_models.py` | Construction locale des quatre meubles de ville GLB |
| `web/tools/lowpoly/build_vaeloria_ruins_models.py` | Construction locale des quatre modules de ruine GLB |
| `web/tools/lowpoly/build_vaeloria_bridge_models.py` | Construction locale des quatre ponts GLB |
| `web/tools/lowpoly/build_vaeloria_tree_models.py` | Construction locale des quatre arbres de biome GLB |
| `web/tools/lowpoly/build_vaeloria_building_models.py` | Construction locale des quatre elements de batiment GLB |
| `web/tools/lowpoly/build_vaeloria_house_models.py` | Construction locale des quatre prefabs complets GLB |
| `web/tools/lowpoly/plan_ground_props.mjs` | Distribution sparse et deterministe des couvertures de sol sur cases libres |
| `web/tools/lowpoly/plan_town_furniture.mjs` | Placement deterministe du mobilier pres des services de ville |
| `web/tools/lowpoly/plan_ruin_props.mjs` | Placement des ruines sur sols mineraux compatibles |
| `web/tools/lowpoly/plan_bridge_props.mjs` | Placement des ponts sur les surfaces deja praticables |
| `web/tools/lowpoly/plan_tree_props.mjs` | Placement des arbres selon les regions et les sols |
| `web/tools/lowpoly/plan_building_props.mjs` | Placement des elements de batiment pres des services urbains |
| `web/tools/lowpoly/build_house_review.mjs` | Page de revue des maisons et de leurs empreintes proposees |
| `web/tools/lowpoly/plan_house_placements.mjs` | Plan de pose des maisons sur des cases deja bloquees |
| `web/tools/lowpoly/validate_house_bounds.py` | Controle de cadrage des rendus 512 x 512 des maisons |
| `web/tools/render-lowpoly-sprites.mjs` | Validation du manifeste et lancement local de Blender |
| `web/tools/convert-lowpoly-preview.mjs` | Conversion Pillow et atelier de comparaison source/ASCII |
| `web/tools/build-traveler-pose-candidate.mjs` | Empaquette les 12 exports reels du voyageur en candidat non integre |
| `web/tools/lowpoly/render_glb_actor.py` | Rend un GLB anime reel en quatre directions, repos et huit frames de marche |
| `web/tools/lowpoly/compose_actor_grid.py` | Assemble neuf frames en planche 3 x 3 pour Image to ASCII |
| `web/tools/build-real-asset-candidate.mjs` | Empaquette les quatre planches reelles en candidat ASCII non integre |
| `web/assets/real-assets/kenney-blocky-characters/` | GLB CC0 choisi, licence et instructions de reproduction |
| `web/assets/real-assets/quaternius-rpg-characters/` | FBX humain Quaternius CC0, texture, licence et instructions de reproduction |
| `web/assets/real-assets/vaeloria-ground/` | Quatre GLB CC0 construits localement, licence et hashes |
| `web/assets/real-assets/vaeloria-town/` | Quatre meubles GLB CC0 construits localement, licence et hashes |
| `web/assets/real-assets/vaeloria-ruins/` | Quatre modules de ruine GLB CC0, licence et hashes |
| `web/assets/real-assets/vaeloria-bridges/` | Quatre ponts GLB CC0 construits localement, licence et hashes |
| `web/assets/real-assets/vaeloria-trees/` | Quatre arbres de biome GLB CC0, licence et hashes |
| `web/assets/real-assets/vaeloria-buildings/` | Quatre elements de batiment GLB CC0, licence et hashes |
| `web/assets/real-assets/vaeloria-houses/` | Quatre prefabs complets GLB CC0 publies, licence et hashes |
| `web/assets/lowpoly/assets.json` | Camera, palette et format des assets low-poly |
| `web/src/home.mjs`, `home-play.mjs` | La maison du voyageur : amenagements, souvenirs, visiteurs |
| `web/tests/groups.test.mjs` | Groupes, roles, cibles, portee des 54 sorts et des techniques, renforts, bete compagne |
| `web/tests/home.test.mjs` | Cle, achats, souvenirs, visiteurs, sauvegarde et dessins de la maison |
| `web/tests/people.test.mjs` | Coiffures, vetements et tetes agrandies sur le squelette, passants varies, lettres de forme |
| `web/tests/rooms.test.mjs` | Meubles reconnus par metier, murs, sols par pays, rien de dresse sur le passage, filets des donjons, lampes sans saut |
| `web/tests/fauna.test.mjs` | Corps de chaque creature dans toutes ses poses, silhouettes propres a chaque pays, mouvement sans saut, elites, profondeurs, reflets |
| `web/tests/evenings.test.mjs` | Les 24 soirs d avant : gestes, objet rapporte, reflet trouble, sauvegarde |
| `web/tests/paths.test.mjs` | Six voies, arbre, points, elements, noms des coups, rythmes, 54 sorts, sauvegarde |
| `web/tests/outfits.test.mjs` | Chaque arme, armure, anneau et talisman a son dessin sur le personnage |
| `web/tests/great-regions.test.mjs` | Grandes regions : couture, rature, ecrasement, chapitres, hameaux |
| `web/tests/game.test.mjs` | Tests du moteur et de la sauvegarde |
| `web/tests/campaign.test.mjs` | Parcours du monde, generation et migration |
| `web/tools/generate-ascii.mjs` | Essai d'un modele ASCII dans LM Studio local |
| `web/tools/ascii-client.mjs` | Requetes LM Studio et Ollama pour la generation ASCII |

## Direction du projet

Les outils de production visuelle et de verification sont configures dans [ART_TOOLING.md](docs/ART_TOOLING.md) : conversion ASCII locale, Blender, ComfyUI et navigateur de test isole. Leur installation est reservee au developpement ; elle n'ajoute aucune dependance au jeu distribue.

Les choix confirmes, les propositions et l'etat reel du travail sont conserves dans la [memoire du projet](docs/PROJECT_MEMORY.md). Les choix de cette premiere implementation et leurs limites sont detailles dans la [direction technique](docs/TECHNICAL_DIRECTION.md).

Le titre est confirme ; les autres personnages et lieux restent des propositions de travail. La production visuelle passe par ComfyUI puis conversion en ASCII pour les illustrations generees ; les douze portraits et boss des six dernieres regions sont des prototypes ASCII ecrits a la main, a remplacer ou valider. - Les 50 lieux fixes disposent maintenant d'une composition ecrite et la carte detaillee couvre toutes les zones ; la suite consiste a valider visuellement ces propositions, enrichir les rencontres et l'equilibrage avec des parties reelles, puis remplacer progressivement les prototypes. Le nombre de cartes ou le caractere rejouable des donjons ne prouve pas a lui seul une duree de vie ou une richesse finales.

## Version C historique

Les fichiers C, le Makefile, le CSV de lieux et le sujet original de SAE sont conserves. Le Makefile continue de decrire l'ancien jeu, independamment du prototype web. La compilation de cette version historique n'a pas ete verifiee pendant cette iteration.
