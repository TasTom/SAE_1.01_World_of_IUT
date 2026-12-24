# Direction technique du premier prototype

Base du prototype : 23 octobre 2026. Mise a jour du rendu : 7 novembre 2026.

## Choix d'implementation provisoire

Le prototype utilise du HTML, du CSS et du JavaScript natif avec des modules `.mjs`, dans le sous-dossier `web/`. Ce choix est pris dans le cadre de l'autorisation de changer de langage et de viser un maximum de plateformes. Il reste ajustable apres les retours sur le prototype. Il n'implique pas la suppression du moteur C historique.

Le nom confirme du jeu est **Vaeloria — Les Royaumes Brisés**. Valombre est la region de depart. Les libelles du jeu, le nom du paquet et le nom des fichiers exportes ont ete mis a jour. Les identifiants techniques historiques `valombre.v1.*` et `valombre-ascii` restent conserves pour retrouver et charger les sauvegardes existantes sans migration supplementaire.

Le navigateur permet ici de distribuer une meme interface, d'utiliser les touches et les controles tactiles, et de jouer sans compiler le jeu. Le prototype est statique, sans compte, service distant, telechargement de police ou dependance npm. Node.js n'est utilise que pour le serveur de developpement et les tests ; n'importe quel serveur statique avec des types MIME corrects peut servir le jeu.

## Rendu ASCII

Camera courante, recalee le 7 novembre apres retour utilisateur : plongee
3/4 a 58 degres, distance de suivi 22, champ horizontal d'environ 51 degres
au zoom 20. Le point suivi reste a 50 % de la largeur et 61 % de la hauteur,
sur ordinateur comme sur mobile. Les valeurs sont propres a notre cadrage,
sans pretendre connaitre celles du moteur de reference.

Le rendu principal est la perspective 3/4 de `perspective-canvas.mjs`. Le terrain vient de `world-ground.mjs` : marques ASCII deterministes en coordonnees monde, hauteur interpolee, atlas de glyphes et plaques transparentes mises en cache. La camera projette ces marques existantes ; elle ne regenere pas une grille de bruit a chaque image. Les sprites des modeles low-poly sont composes par profondeur. Le zoom de reference est 20, et les niveaux 11, 14 et 26 changent le champ de vision. Methode, preuves et limites dans [RENDER_WORLD_GROUND.md](RENDER_WORLD_GROUND.md).

Depuis la passe Ansenjeo du 7 novembre 2026 : la lune et le ciel sont ancrés caméra avec une parallaxe réduite de 92 % (`MOON_PARALLAX = 0.08`, `SKY_PARALLAX = 0.12`) — le disque lunaire est dessiné en espace écran, son reflet d'eau reste ancré monde ; les ondulations derrière le voyageur sont ralenties (×0.55) ; chaque matière possède sa grille unique de symboles (`SCALE_GLYPHS`, `BARK_GLYPHS`, `GRASS_GLYPHS`, `WATER_GLYPHS` dans `world-ground.mjs`).

Les cartes et illustrations sont des chaines de caracteres ASCII imprimables. Le rendu utilise des elements `pre` et des fragments `span` colores avec une police monospace du systeme. Aucun dessin raster, SVG, emoji ou glyphe de bordure Unicode n'est utilise dans le jeu.

Le rendu raster alternatif conserve `raster-scene.mjs` et `raster-canvas.mjs`. La scene echantillonne le plan logique a quatre cellules par case (260 x 108), construit ses champs de materiau, ton et hauteur et fournit aussi les hauteurs au rendu perspective. Le peintre raster historique reste accessible aux outils de revue, ainsi que l ancien atlas et la vue classique.

Le rendu fin historique reste livre tel quel : `web/pilot.html` compile Clairval en 520x108 cellules de caracteres puis dessine sur Canvas, avec silhouettes, camera, lumieres et animations ; il reutilise le plan logique en lecture et ne lit ni n'ecrit les sauvegardes. `detailed-scene.mjs` produit la meme surface fine pour les autres cartes fixes et les etages generes, et fournit au raster ses lumieres de feu et ses etiquettes. Ce dessinateur reste utilise par les pages de revue et les tests. Les caches rasterisent uniquement les glyphes produits par le code ; aucun fichier image ne remplace les surfaces ASCII. Architecture, controles, mesures et limites dans `ASCII_RENDER_PILOT.md`.

La geometrie des collisions est distincte des couleurs et des illustrations. Les symboles des personnages, objets et ennemis sont places par-dessus le decor. Les couleurs sont accompagnees de symboles et d'une legende ; elles ne sont pas la seule source d'information.

La camera de la carte principale est une plongee 3/4 elevee : le terrain remplit la fenetre sans bande de ciel ni horizon de camera rasante. Les sprites gardent leur hauteur verticale et leur ombre de contact, afin que le relief reste lisible sans transformer la carte logique en vue purement plane.

Sur petit ecran, la carte conserve la taille de ses caracteres et defile pour suivre le personnage. Les boutons tactiles restent accessibles. Les menus disposent de boutons HTML pour la navigation au clavier et au pointeur ; leurs libelles, illustrations et jauges suivent la presentation ASCII.

## Separation des responsabilites

- `world.mjs` : donnees de contenu et cartes dessinees a la main.
- `valombre-scenery.mjs` : sols, chemins et materiaux des trois lieux du prologue ; aucune modification des collisions ou entites.
- `regional-scenery.mjs` : dix compositions propres aux lieux des Marches noyees et des Monts de Fer, appliquees apres la construction des cartes.
- `frontier-scenery.mjs` : compositions des six dernieres regions, du Carrefour et de la Citadelle.
- `scenery-paint.mjs` : primitives communes de surface et de retouche des silhouettes ; elles ne changent pas les masques de collision.
- `ascii-scene.mjs` : echelle de grille, palette, hash et camera partages par les deux rendus.
- `world-ground.mjs` : echantillons ASCII persistants du terrain, interpolation des hauteurs et bornes de visibilite monde.
- `perspective-canvas.mjs` : caches de glyphes et de plaques, projection 3/4, reaction de l herbe, eau animee, sprites low-poly et ancres en pixels.
- `raster-scene.mjs` : echantillonnage de lecture du plan ecrit a deux glyphes par case ; materiaux, hauteurs, trames par materiau, rives, lumieres et cartouches.
- `raster-canvas.mjs` : peinture de la carte jouable, normales, eclairage jour/nuit, ombres, eau animee, entites, voyageur multi-lignes et camera.
- `tile-scene.mjs` : ancien atlas de cases, conserve en repli et pour les pages de revue.
- `tile-canvas.mjs` : peinture de l'atlas, champ de terrain lisse, eclairage, ombres, eau animee, entites et voyageur.
- `game-map-canvas.mjs` : choix de la scene et du peintre (perspective par defaut), bascule classique/detaillee, zoom et cycle de vie.
- `water-atmosphere.mjs` : reflets, berges, lune, air ambiant et theme atmospherique, sans toucher aux regles ni aux sauvegardes.
- `detailed-scene.mjs` : compilation generique d'une carte jouable en surface fine, avec sols denses organises en bosquets, eau, lave, vegetation, volumes de materiaux, themes decoratifs regionaux, lumiere et etiquettes.
- `roncenoire-scene.mjs` : composition fine propre a Roncenoire, couronnes, fougeres, clairieres, loge et cercle du sanctuaire ; aucun changement de geometrie. Les trois runes visibles sont pilotees par la projection de l'etat existant du moteur.
- `abbey-scene.mjs` : composition fine de la nef, chapelles, piliers, murs, fenetres et autel. L'inscription et la Braise sont dessinees par le moteur partage ; l'etat de l'autel vient de la victoire existante sur le gardien.
- `pilot-enemies.mjs` : silhouettes ASCII des ennemis sur la carte (bete, spectre, behemoth), sans toucher aux regles ni aux sauvegardes.
- `playable-props.mjs` : trente-trois modeles de decors ASCII et les 343 regles publiees.
- `prop-placement.mjs` : resolution des ancrages fixes, des entites de coffre encore vivantes et du tri par pied.
- `prop-variation.mjs` : variantes deterministes d'echelle, de teinte et de miroir selon le biome et l'identifiant de placement.
- `converted-map-art.mjs` : adapteur des grilles RGB reelles d'Image to ASCII vers les sprites de carte ; conserve caracteres et couleurs et calcule l'ancrage aux pieds. Le Gardien de Cendre utilise desormais un export 60x30, avec son portrait de combat 100x50 issu de la meme source ComfyUI.
- `region-art.mjs` : douze prototypes ASCII colores de gardiens et de boss ; `art.mjs` les fusionne avec les illustrations generees.
- `bestiary.mjs` : 58 fiches de creatures, tactiques, faiblesses et lecture des rencontres vaincues.
- `movement.mjs` : touches, vecteurs des huit directions et orientation des sprites.
- `engine.mjs` : etat et regles sans dependance au DOM ni au stockage.
- `save.mjs` : schema versionne, validation defensive, empreinte de corruption et emplacements.
- `app.mjs` : entrees, acces au stockage, interface et annonces accessibles.

Cette separation permet de tester le parcours complet avec Node.js sans automatiser un navigateur, puis de verifier les controles et le rendu dans le navigateur.

Les touches utilisent la valeur de `KeyboardEvent.key` pour respecter les caracteres du clavier, ainsi que les codes des touches numeriques pour faciliter les choix sur AZERTY. La specification de cette propriete tient compte de la disposition du clavier. Voir la [documentation KeyboardEvent.key de MDN](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key).

## Persistance

Le schema de sauvegarde actuel est la version 2. Le fichier contient les donnees du joueur, l'inventaire, la position, les regions visitees, les quetes, les decisions narratives, les decouvertes, le dernier refuge et l'etat de l'expedition. Les dialogues et combats en cours ne sont pas serialises.

La sauvegarde automatique est differee de 500 ms apres une action, avec un instantane de l'etat sur. Si un combat commence, le dernier instantane hors combat est conserve. Les transitions de visibilite et la fermeture de la page demandent aussi l'ecriture de l'instantane en attente. L'emplacement manuel est independant.

Le stockage utilise `localStorage`, qui conserve les valeurs entre les sessions pour une meme origine. Son acces peut etre bloque et ses donnees peuvent etre supprimees par le navigateur ou l'utilisateur ; elles ne sont pas synchronisees entre appareils. Voir la [documentation localStorage de MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

L'ecriture prepare et verifie une valeur temporaire, garde la precedente valeur valide en secours, puis remplace la cle principale. Ce mecanisme utilise le remplacement d'une valeur du stockage navigateur ; il ne pretend pas etre une transaction de systeme de fichiers. Les erreurs de stockage sont visibles. L'export/import JSON offre une copie independante du navigateur. L'empreinte detecte les alterations accidentelles ; ce n'est pas une protection contre la triche.

Les versions futures inconnues sont refusees. Les fichiers version 1 sont verifies avec leur empreinte d'origine, puis migres vers la version 2 en ajoutant un etat de campagne neuf et en conservant le joueur et le prologue. Les noms des cles de stockage historiques restent stables pour retrouver les anciens emplacements.

## Extension du monde

`campaign-content.mjs` definit huit regions fixes, leurs personnages, leurs histoires, leurs mysteres, trois quetes par region et les recettes d'artisanat. Les cartes fixes sont assemblees avec une disposition stable et des compositions visuelles ecrites. Elles ne sont pas regenerees a chaque partie.

`campaign.mjs` gere les objectifs et recompenses, les decisions uniques, le voyage entre refuges decouverts, les expeditions et la conclusion de campagne. Les recompenses de quete et decisions ne peuvent pas etre reclamees plusieurs fois.

Les combats ajoutent des intentions de venin et de brise-garde, des statuts de brulure, saignement, poison et armure brisee, des paliers de competence a 8 et 16 usages, ainsi que des variantes d'elite deterministes dans les expeditions. Ces etats vivent dans l'interface de combat et ne modifient pas le schema de sauvegarde.

`dungeons.mjs` utilise son propre generateur pseudo-aleatoire initialise par une graine. Six salles reservees sont reliees par des couloirs ; un parcours verifie les acces avant de livrer l'etage. Aucun appel a `Math.random` ne participe a la generation. La version de generation actuelle correspond au schema 2 : si l'algorithme change, ajouter une migration ou conserver cette version pour les expeditions en cours. Les affixes d'elite sont tires apres la construction du parcours pour ne pas modifier la geometrie. Chaque region applique ensuite un theme de surface (marais, cuivre, epaves, verre, givre, racines, scories, cristal, landes venteuses) et des salles nommees, sans nouvel appel aleatoire et sans changer les collisions.

Le bestiaire est une lecture derivee : les ennemis fixes vaincus sont retrouves via `game.defeated`, les gardiens d'expedition via l'etat de l'expedition en cours. Aucun nouvel identifiant n'est ajoute au schema de sauvegarde. Les 58 fiches couvrent le prologue, les deux creatures et le boss de chaque region, la route epilogue, les trois gardiens de profondeur et le boss final.

Une expedition conserve sa region, sa graine, son numero et ses ennemis/coffres propres. Le contenu fixe utilise un etat separe. Trois identifiants d'etage servent aux differentes expeditions ; leurs geometries sont reconstruites a la demande, sans modifier les cartes partagees. Le cache de geometries est borne a 32 entrees.

Le monde courant comprend 50 lieux fixes et trois emplacements d'etages proceduraux. La conclusion principale demande les huit feux regionaux et le prologue ; une neuvieme route epilogue, ouverte une fois les huit feux reunis, mene aux Hautes-Landes. Les donjons restent disponibles ensuite. Aucun nombre d'heures de jeu n'est annonce : la richesse et la progression demandent encore des retours sur des parties reelles.

## Production des assets

Le 25 octobre 2026, l'utilisateur a choisi de generer des images sources dans ComfyUI local, puis de les convertir avec Image to ASCII. Apres un premier loup en 60x20, une seconde passe plus contrastee fournit quatre illustrations integrees au prototype : loup 100x33, Mira 120x50, abbaye 120x45 et foret 100x42. Ce sont des illustrations independantes de la grille jouable, qui reste en 65x27. Les images raster restent des intermediaires de developpement ; aucun dessin raster n'est ajoute au rendu du jeu.

`web/tools/generate-source-image.mjs` utilise les modeles deja installes dans ComfyUI et conserve le prompt, la graine, le workflow API et la provenance des sorties. `web/tools/import-ascii-html.py` extrait les caracteres et les couleurs de l'export HTML du site ; `web/tools/convert-image-ascii.py` fournit aussi une conversion locale de comparaison. Les fichiers TXT ne contiennent que les caracteres ; le format JSON `vaeloria-ascii-rgb-v1` conserve les lignes et une grille de couleurs RGB de memes dimensions.

`web/tools/build-illustrations.mjs` valide les exports choisis dans `web/assets/ascii/sources.json`, eclaircit leurs couleurs avec un gamma de 0,62 puis quantifie les canaux par pas de 17. Il produit `web/src/illustrations.mjs` et une provenance separee. L'application rend ces donnees en texte et spans colores, en regroupant les caracteres consecutifs de meme couleur. Le jeu distribue ne charge pas les images sources et ne contacte ni ComfyUI ni le convertisseur.

Les grands portraits utilisent des dialogues plus larges ; l'accueil juxtapose l'abbaye et le texte sur bureau. Les tailles des caracteres decoratifs s'adaptent aux petits ecrans. Les croquis de lieu s'ouvrent dans un panneau distinct depuis Roncenoire ou l'abbaye, sans modifier la carte ni ses collisions. Le portrait de Mira est identifie par `mira` et ne remplace pas les anciens des autres regions.

Une troisieme passe ajoute Nelle et Doran (120x50), la Sangsue de tourbe (100x33) et le Colosse sourd (100x42), soit huit illustrations au total. `keeperArt` selectionne les portraits dans les dialogues de gardien et les choix conservent ce champ. Les deux rencontres `fen.foe0` et `peaks.boss` ont des illustrations propres ; les adversaires d'expedition deja clones conservent leurs dessins generiques. Les regles, statistiques, recompenses, collisions et formats de sauvegarde ne changent pas. La galerie de production courante est `web/artifacts/ascii-gallery/`.

Apres le retour utilisateur du 26 octobre exigeant l'usage de vrais outils pour les assets, une neuvieme source ComfyUI fournit le Gardien de Cendre. Deux exports HTML reels du site Image to ASCII produisent le portrait 100x50 et le sprite de carte 60x30. Le constructeur accepte une variante `mapFile`, verifie l'image source commune et conserve les couleurs par cellule. La comparaison source/conversions et l'apercu de carte ont ete inspectes dans Chrome ; le nouveau panneau de combat n'a pas pu etre verifie visuellement, le controle automatique du navigateur ayant atteint sa limite d'usage. Les tests locaux de selection du portrait et de dessin du sprite passent.

Une passe suivante ajoute les portraits du voyageur (100x42), d'Orren et de Lys (120x50 chacun), soit douze sources ComfyUI selectionnees. Les trois exports proviennent reellement d'Image to ASCII. Le voyageur est visible dans la fiche laterale et un volet de l'inventaire ; les dialogues conservent les identifiants `smith` et `healer`. Un cache borne de fragments DOM evite la reconstruction des grilles a chaque action. Les portraits ont ete verifies sur bureau et petit ecran ; leurs silhouettes animees de carte restent provisoires et manuelles.

Les six dernieres regions recoivent douze prototypes ASCII colores ecrits a la main : un gardien et un boss par region. Ils sont declares dans `region-art.mjs`, fusionnes avec les illustrations generees par `art.mjs` et utilises respectivement par `keeperArt` et le champ `art` des boss. Ce ne sont pas des sorties ComfyUI ; leur provenance distingue explicitement les prototypes des huit assets convertis. Le rendu reste entierement ASCII colore et aucun fichier raster n'entre dans le jeu. Ces prototypes sont remplacables un par un par le pipeline image vers ASCII.

Les grands blocs ASCII des dialogues s'adaptent aux petites largeurs avec une taille de caracteres et une marge reduites. Nelle est verifiee sans defilement horizontal du portrait en 390x844 et 320x720. Sur bureau, le dessin plus haut du colosse utilise une taille propre, afin que le titre, la silhouette entiere et les cinq actions restent visibles ensemble dans la vue testee. Les autres creatures gardent leur taille precedente.

Le protocole est decrit dans `IMAGE_TO_ASCII_WORKFLOW.md`. Les anciens essais natifs et leur client LM Studio/Ollama restent dans `ASCII_GENERATION.md` et `web/tools/generate-ascii.mjs` a titre de comparaison. La production d'illustrations reste distincte du moteur procedural de donjons : elle ne modifie pas automatiquement la geometrie des cartes ni leurs collisions.

## Sprites low-poly et animation, 31 octobre 2026

L'utilisateur precise que les petits sprites animes doivent provenir d'assets top-down construits avant la conversion : modeles low-poly libres ou generes localement, rendus sous un angle orthographique eleve, puis transformes en ASCII. Cette direction complete le flux ComfyUI destine aux grandes illustrations ; elle ne suppose pas que la generation de texte ASCII soit le point de depart des animations.

`web/tools/lowpoly/render_sprite_sheet.py` construit le premier modele de voyageur directement dans Blender. `web/assets/lowpoly/assets.json` fixe quatre rotations cardinales, trois poses, une camera a 58 degrees et des cadres de 240x160 assembles en planches de 720x160. Le generateur ajoute lumieres et contours, conserve la camera fixe entre les poses et produit un rapport de provenance. `web/tools/render-lowpoly-sprites.mjs` valide le manifeste avant de lancer Blender 5.2 en mode sans interface.

`web/tools/convert-lowpoly-preview.mjs` transforme les planches en grilles de 180x40, soit trois cadres de 60x40, et assemble une page de revue source/ASCII. Pillow sert uniquement a ce controle interne. Le format de production reste une exportation HTML de chaque planche par Image to ASCII, suivie de l'importeur existant et d'une revue visuelle. Tant que cette etape n'a pas abouti, `actor-poses.mjs` et les sprites visibles du jeu ne sont pas remplaces.

Le PNG, le fichier `.blend` et les images de revue restent sous `web/artifacts/` et sont ignores par Git. Le jeu distribue continue de charger uniquement des caracteres ASCII et des couleurs RGB. Cette separation permet aux joueurs de jouer sans Blender, sans ComfyUI, sans Python et sans service de conversion.

## Decors low-poly dans les cartes, 4 novembre 2026

Trente-trois props CC0 sont convertis en quatre orientations ASCII 64 x 32 et
publies dans `playable-props.mjs`. Le fichier `prop-placement.json` contient 342
ancrages fixes et une regle dynamique de coffre ; les 50 lieux fixes sont
couverts. Les regles de coffre suivent les entites encore presentes : un coffre
deja loote disparait sans modifier la carte source.

Les vingt-quatre derniers modeles sont construits localement avec Blender par
`build_vaeloria_ground_models.py`, `build_vaeloria_town_models.py` et
`build_vaeloria_ruins_models.py`, `build_vaeloria_bridge_models.py` et
`build_vaeloria_tree_models.py`, ainsi que `build_vaeloria_building_models.py`.
`plan_ground_props.mjs` selectionne deux
couvertures de sol par lieu, `plan_town_furniture.mjs` place 29 meubles pres des
ateliers, marches et feux de camp, puis `plan_ruin_props.mjs` ajoute 52 modules
dans les sanctuaires, cryptes, donjons fixes, l'Abbaye, le Carrefour et la
Citadelle. `plan_bridge_props.mjs` ajoute 12 ponts sur des cases deja
praticables, sans creer de traversee. `plan_tree_props.mjs` repartit enfin 16
arbres de biome dans les lieux sauvages et sanctuaires, puis
`plan_building_props.mjs` ajoute 35 elements de batiment aux abords des
services urbains. Les distributions sont figees dans le JSON et ne dependent
pas de `Math.random` au chargement. Le pont du Vaisseau des veuves est exclu des
vegetaux et des ruines car son tablier de bois n'offre pas de sol compatible.

Chaque placement est trie par son pied, puis par `x` et identifiant. Le dessin
ajoute une ombre de contact, un petit decalage lateral et une echelle bornee,
puis applique une palette biome deterministe (marais, montagnes, cote, desert,
givre, foret, volcan, cristal, Carrefour, Citadelle, profondeurs). Les props
naturels peuvent etre mirroites ; l'architecture et les coffres ne le sont pas.
Le cache est separe des personnages et des creatures afin d'eviter de recalculer
les decors visibles a chaque image. Les grands props deviennent semi-transparents
quand les pieds du heros passent derriere leur silhouette opaque.

La geometrie, les collisions, les entites, les quetes et les sauvegardes ne
changent pas. Dans ces cartes historiques, les decors restent sans collision ;
une evolution future devra introduire une empreinte au sol explicite et une
migration avant de bloquer de nouvelles cases. Le tri en tranches des props
larges et les objets animes restent a faire.

La verification courante compte 133 tests Node. Chrome recharge Clairval avec
les nouveaux modules sans erreur ni avertissement de console. La qualite
artistique des compositions et l'ergonomie sur appareil mobile physique ne sont
pas validees par ces controles automatiques.

## Maisons completes en revue, 4 novembre 2026

Deux prefabs de maisons sont ajoutes hors du catalogue publie : `cottage.glb` et
`townhouse.glb`. Ils sont rendus en 512 x 512 et convertis en ASCII 96 x 48,
mais restent `preview-only / pending-collision-review`. Le manifeste
`web/assets/lowpoly/houses.json` propose une empreinte de 3 x 3 cases pour la
chaumiere et 3 x 3 pour la maison de ville, avec les entrees logiques
documentees.

Aucun de ces prefabs n'entre dans `prop-placement.json`, `playable-props.mjs`
ou une carte. Les collisions, les entites et les sauvegardes restent donc
strictement inchangees. La page de revue et la checklist d'integration sont
decrites dans `HOUSE_PREFAB_REVIEW.md`.

Les sources sont verifiees par hash, les huit images ne touchent aucun bord et
la suite compte 133 tests Node. La page de comparaison avant/apres et la page de
revue chargent sans erreur de console. `PilotCanvas` accepte une source de
sprites de props injectee, ce qui permet de previsualiser les prefabs 96 x 48
sans les publier.

L'audit `evaluate_house_activation.mjs` examine les 18 emplacements candidats :
les 18 empreintes sont neutres pour les collisions, aucune ne bloque une case
actuellement praticable et aucune migration de sauvegarde n'est necessaire.
Le statut reste toutefois `audit-pending-manual-approval` et
`collision-neutral-pending-activation`. Cet audit ne publie aucune maison ; il
ne remplace ni la validation visuelle, ni les tests de porte et d'occlusion.

## Rendu raster de la carte, 4 novembre 2026

L'utilisateur a juge le rendu precedent tres eloigne de la reference MMORPG ASCII qui lui sert de modele, et a autorise la refonte en rappelant que les caracteres peuvent etre orientes et animes. La reference combine deux techniques : des personnages rendus en volume puis redessines en glyphes, et un decor fait de grilles de symboles ou chaque materiau possede sa propre trame.

La carte jouable est desormais peinte par [raster-scene.mjs](../web/src/raster-scene.mjs) et [raster-canvas.mjs](../web/src/raster-canvas.mjs). Le plan logique reste celui de `world.mjs`, sans aucune modification des collisions, des entites ni des sauvegardes.

- **Echantillonnage** : deux glyphes par case horizontale et verticale, soit 130 x 54 cellules pour un plan de 65 x 27. Le rendu lit le plan, il ne l'ecrit pas.
- **Trames par materiau** : quinze materiaux (herbe, feuillage, chemin, pierre, bois, toit, eau, sable, neige, lave, cristal, sol, marais, or, enseigne) disposent chacun de leur propre jeu de caracteres. L'herbe pousse en touffes a hauteur variable, avec des tiges inclinees et des fleurs blanches ; les toits alternent joints et tuiles ; les chemins ont des bords pointilles.
- **Relief** : un champ de hauteur continu alimente des normales, un eclairage directionnel, des ombres portees et des bevels sur les ruptures de pente.
- **Atmosphere** : une nappe basse frequence module l'energie lumineuse, les feux ajoutent un halo chaud, l'eau suit de longues ondulations animees avec une rive claire.
- **Herbe reactive** : autour du voyageur, les cases d'herbe sont effacees de la couche cuite puis redessinees couchees aux pieds et penchees du cote oppose, dans un rayon de 6,6 glyphes. La passe respecte la pause et les mouvements reduits.
- **Personnages eclaires** : `shadeVolume` traite le corps du voyageur et des creatures comme un cylindre soumis a la meme lumiere directionnelle que le terrain. Les colonnes s'ecartant de l'axe s'assombrissent, le sommet regarde le ciel, les pieds tombent dans l'ombre : un flanc clair et un flanc sombre coherents avec l'herbe derriere eux, au lieu d'une couleur fixe par ligne. `castShadow` ajoute leur ombre portee, orientee a l'oppose du vecteur lumineux et effacee en degrade vers la pointe ; elle tourne avec la bascule jour/nuit.
- **Voyageur issu du modele 3D** : `web/tools/build-raster-hero.mjs` rend les quatre directions du voyageur low-poly avec Blender, les convertit avec `web/tools/convert-raster-sprite.py` et empaquette le resultat dans `web/src/raster-hero.mjs` (12 colonnes sur 16, trois poses, quatre directions). La conversion utilise un recadrage commun aux quatre planches, vide les cellules au niveau du fond pour decouper la silhouette, et peut regrouper le corps en quelques couleurs plates (`--levels`) afin que capuche, visage, cape et jambes restent des formes separees. `--from <json>` reutilise une conversion existante sans relancer Blender.
- **Calibration sur la reference** : le sol d'herbe porte la meme famille d'encre que ses glyphes et recoit la teinte nocturne, la nappe de clair de lune est bornee (0,58..1,32), les brins font deux a quatre cellules dans une bande de cinq et les cases entre deux brins gardent un petit glyphe, le halo des lanternes est resserre, et la pierre et les toits passent au-dessus de la valeur de l'herbe. Mesure sur une region de prairie : moyenne 52,6 contre 53,9 pour la reference, mediane 44 contre 49.
- **Fond a la resolution des cellules** : `buildRasterScene` expose `groundCell` (130 x 54), un lavis de sol par cellule avec grain et ombre de contact (une cellule sous un voisin plus haut perd du ciel), module par une nappe de bruit lent sur l'herbe. Il remplace la couleur par case du plan etiree a l'ecran, qui fondait les bords de materiau.
- **Post-traitement** : `paintBloom` recompose une copie reduite au quart, floutee et passee en `screen` a 20 %, pour que les hautes lumieres debordent ; des motes lents flottent par-dessus. Les deux sont sautes en mouvements reduits.
- **Perspective 3/4** : le plan est toujours lu du dessus, mais chaque materiau bati se leve d'une hauteur propre (`LIFT_OF`, en dixiemes de cellule). Une structure est peinte sur trois faces : sa face superieure a `gy - steps`, sa face sud entre le plan et cette hauteur, et une face est d'une colonne. Le parcours de haut en bas assure l'occlusion. Un masque `cover` note les cellules qu'une face recouvre, et le voyageur comme les creatures sautent ces cellules : une maison cache ce qui est derriere elle au lieu d'etre une affiche. Un toit est mesure dans le plan, sa crete placee au milieu, ses deux pans eclaires differemment, et ses tuiles dessinees en rangs denses : `-` et `=` laissaient un vide entre deux cellules qui se lisait comme un lattis. La pierre est posee en appareil a joints decales, la facade porte montants de bois, corniche, socle, et des fenetres `o` chaudes la nuit, froides le jour.
- **Taille du voyageur** : le sprite de douze colonnes est dessine a 0,70 de la cellule avec sa propre police, ancre au pied. A taille pleine il faisait six cases de large, aussi large qu'une chaumiere ; a 0,70 il garde tout le detail du modele et reprend une taille de personne. La rampe de conversion devient `.:-=+*%8#`, sans `@` ni `0` qui se lisaient comme des anneaux, avec un leger passage d'accentuation avant la reduction, et une rampe continue reglee a gamma 0,9 et 10 % de contraste coupe.
- **Caches** : le fond est cuit une fois par zone, lumiere, taille de police et densite d'ecran ; seuls l'eau, l'herbe perturbee, les entites, le voyageur et le bloom sont redessines a chaque image.

L'ancien atlas de cases est conserve : `game-map-canvas.mjs` accepte `renderer: 'atlas'`, et les pages de revue comparent les deux. `web/comparison-review.html` oppose maintenant le rendu fin historique au raster.

Statut : implemente et teste (197 tests Node, rendu sans erreur de console dans Chrome). Reste a valider par l'utilisateur : le rendu visuel lui-meme, la lisibilite sur petit ecran et la charge du rendu sur appareil modeste. Les sprites animes a base de modeles low-poly et la conversion des props restent en revue, sans integration a ce stade. Le voyageur n'est plus agrandi a la taille d'une cellule : il est dessine a 0,70, ce qui repond au desequilibre de proportions sans changer la densite du monde.

## Composition des cartes du prologue, 25 octobre 2026

La carte jouable reste une grille ASCII de 65x27, independante des illustrations converties. `composeValombre` applique trois compositions ecrites a la main aux cartes terminees : place pavee, voies vers les batiments et berges a Clairval ; clairieres distinctes et pistes sinueuses a Roncenoire ; joints de pierre, nef et chapelles dans l'abbaye. Les arbres communs deviennent des couronnes vues du dessus et les maisons des plans de toiture. Ces deux motifs sont aussi utilises par certaines cartes regionales, sans constituer une recomposition de toutes les regions.

Les textures de sol sont discretes et deterministes ; elles ne generent ni lieux ni contenu narratif. Les surfaces sont peintes uniquement sur les cases libres, et les nouveaux contours d'obstacles restent dans leur masque historique. `web/tests/fixtures/world-v2-geometry.json` conserve les empreintes des 45 grilles de collision et de leurs entites avant cette passe. Le test de compatibilite detecte tout changement de case bloquee, identifiant, position, destination ou recompense. Une evolution future de la geometrie devra traiter explicitement les positions de sauvegarde avant de reviser cette reference.

La comparaison locale avant/apres est dans `web/artifacts/map-review/index.html`, reconstruite avec `node web/tools/review-maps.mjs` a partir du `before.json` local capture avant modification. Cette galerie et ses captures sont ignorees par Git ; les donnees des cartes et la reference de compatibilite sont livrees dans le code et les tests. Les trois compositions restent des propositions artistiques de prototype, sans validation finale exprimee par l'utilisateur.

## Premiere passe regionale, 25 octobre 2026

Les cinq lieux des Marches noyees et les cinq lieux des Monts de Fer possedent chacun une composition explicite dans `regional-scenery.mjs`. La selection utilise les identifiants fixes des lieux, sans appliquer un habillage aleatoire a toutes les cartes. Les passerelles et sols humides des Marches donnent place aux parterres engloutis, aux chenaux des vannes puis au dais envasi du palais. Les terrasses de Forgehaute ouvrent sur le col, une aire de bronze gravee, une voie de roulage ramifiee et les anneaux de la chambre mecanique. Les contours des affleurements solides utilisent leur empreinte existante, vue du dessus.

Les sols humides representent de la vase et des bas-fonds franchissables ; aucune riviere profonde ni barriere supplementaire n'est ajoutee. Tous les masques de collision et toutes les entites des 45 lieux fixes conservent leurs empreintes historiques. A cette etape, un controle ponctuel comparait aussi les caracteres et couleurs des 35 autres lieux fixes et des trois etages initiaux, tous inchanges ; les passes regionales suivantes ont depuis recompose les six dernieres regions, le Carrefour et la Citadelle. Cette passe ne modifie ni le generateur d'expedition ni la production des illustrations ComfyUI.

La galerie locale `web/artifacts/region-review/index.html` compare les dix lieux et dispose de liens vers chaque carte. La commande `node web/tools/review-maps.mjs --regions` la reconstruit depuis le `before.json` de cette passe, capture avant edition. Les sources de jeu sont autonomes ; cette galerie et ses captures ne sont pas requises pour jouer.

## Seconde passe regionale, 26 octobre 2026

Les six regions restantes, le Carrefour et la Citadelle recoivent maintenant une composition explicite dans `frontier-scenery.mjs`, soit 32 cartes. La Cote melange pontons, phare, greves et epaves ; les Sables, dunes, miroirs, citernes et palais ; la Couronne, champs, jardin glace, tombeau et trone ; la Sylve, clairieres, racines, arbre des noms et cerf ; les Scories, basalte, lac de cendres, forges et creuset ; les Brumes, pont des voix, bibliotheque, archives et tour. Le Carrefour et la Citadelle ont aussi leurs surfaces propres.

Chaque composition reste peinte uniquement sur les cases libres ; les contours d'obstacles utilisent leur masque existant. Les 42 cartes d'extension sont couvertes et les trois cartes du prologue gardent `valombre-scenery.mjs`. Les empreintes de collision et d'entites des 45 lieux fixes restent identiques a la reference version 2. Aucune quete, recompense, destination ou position de sauvegarde ne change.

## Portabilite et verification

- Verifie : Windows avec Chrome, rendu bureau, controles clavier, dialogues, inventaire, sauvegarde et restauration, combat jusqu'a la victoire.
- Verifie : interface a 390 x 844 pixels dans Chrome, absence de debordement horizontal de la page, carte defilante et action de deplacement tactile.
- Verifie : 71 tests Node.js, dont le parcours complet de la campagne, les clients de generation, les illustrations colorees, leur affectation aux rencontres, la recuperation de sauvegardes corrompues, la preservation des geometries historiques, les huit directions de deplacement, la scene pilote, les statuts de combat, les affixes d'elite, les compositions des 42 cartes d'extension, les 52 fiches du bestiaire, les nouveaux reflets, berges, lunes, airs ambiants, themes decoratifs regionaux, sprites ennemis, sols denses, easing des pas et poses synchronisees.
- Verifie le 25 octobre : nouvel accueil, dialogue de Mira, trajet a pied vers Roncenoire, portrait de combat, garde et retraite, ouverture du croquis ; controle a 390x844 sans debordement horizontal des illustrations. Sur bureau, les cinq commandes de combat restent visibles ensemble.
- Verifie apres recomposition : trajet reel Clairval/Roncenoire/sanctuaire/abbaye, resolution des runes et reprise de la sauvegarde dans Chrome sur une origine de test distincte (port 4175). Vue 390x844 : deplacement tactile, personnage visible dans la carte defilante et absence de debordement de page. Les boutons sous la carte passent sur leur propre ligne pour ne plus deborder lorsque le texte de contexte est long. Aucun message d'erreur de console sur ce parcours.
- Verifie apres la passe regionale : revue visuelle des dix comparaisons ; marche reelle Clairval/Carrefour/Pont-Saule/Chaussee/Carrefour/Forgehaute/Col ; acceptation des quetes de Nelle et Doran et collecte des deux ressources. Rechargement et reprise au Col, avec les deux materiaux x3 conserves dans l'inventaire. Chrome 390x844 : commande tactile, suivi du personnage et largeur de page inferieure a celle de la vue ; aucune erreur de console sur ce parcours. Les tests complets de campagne et les 33 tests passent toujours.
- Verifie pour les quatre nouvelles illustrations : reprise d'une sauvegarde de la passe regionale, portraits de Nelle et Doran et choix de quetes ; garde puis victoire contre la sangsue ; marche jusqu'au colosse apres resolution du mystere, garde et retraite impossible. Chrome 390x844 : aucun debordement horizontal du panneau ou du dessin pour Nelle et les deux creatures ; Nelle aussi verifiee a 320x720. Sur bureau 1536x674, le panneau du colosse tient sans defilement, titre et cinq actions compris. Pas d'erreur de console sur ce parcours. Origine de verification : port 4175.
- Verifie le 26 octobre : cartes detaillees de Clairval, Roncenoire, Port-Lanterne, du Palais du faux soleil, du Jardin sous la glace et de donjons themes marais/scories ; bascule classique/detaillee, changement de zone, combat de boss avec illustration propre, bestiaire de 52 fiches, maintien d'un bouton tactile de 30,19 a 30,23 puis arret au relachement. Vues 390x844 et 320x720 sans debordement horizontal ; aucune erreur de console pendant ces parcours. Les six compositions regionales et les douze prototypes d'illustration restent a valider visuellement par l'utilisateur.
- Verifie le 26 octobre : nouvelle partie sur `127.0.0.1:4173`, marche reelle jusqu'au portail de Roncenoire, changement de zone, lune et vegetation dense de Clairval, etiquettes d'ennemis et zoom dans Roncenoire. Aucune modification des sauvegardes existantes sur les autres origines locales. La nouvelle direction visuelle reste a valider par l'utilisateur.
- Verifie le 26 octobre : galerie locale des neuf villes regionales et de deux donjons, avec Roncenoire rechargee sans erreur visible et etiquettes conservees. Les themes changent uniquement les glyphes decoratifs, sans modifier collisions, entites ou sauvegardes.
- Verifie le 26 octobre : Clairval recharge avec sol dense et lune visible, marche jusqu'au pont avec reflet du voyageur, foret et donjon avec silhouettes d'ennemis lisibles et etiquettes conservees. Les sprites et reflets restent decoratifs, sans modifier collisions, entites ou sauvegardes.
- Verifie le 26 octobre : animation eased avec poses synchronisees et poussieres de pas dans le pilote, jeu recharge a Roncenoire avec sprites ennemis lisibles, capture independante via le skill `screenshot`. Les skills `playwright` et `screenshot` sont installes pour la regression visuelle ; aucun plugin externe requis.
- Verifie le 26 octobre : fenetres eclairees sur chaque maison de Clairval avec halos (13 lumieres, controle textuel du decor). CLI Playwright fonctionnel mais sessions non persistantes dans cet environnement : regressions visuelles scriptees a lancer depuis un terminal persistant.
- Verifie le 26 octobre : facades en volume (colombages, assises, fumee), nuit contrastée et liseres de canopees ; pilote sans erreur console via l'API Playwright, jeu recharge a Roncenoire avec foret contrastee et loups lisibles.
- A verifier : navigateurs Firefox et Safari, Linux, macOS, appareils iOS et Android physiques.
- A etudier plus tard si utile : distribution installable, fonctionnement hors ligne apres fermeture du navigateur et commandes de manette.

La version actuelle reste un prototype local. Aucun hebergement ou deploiement distant n'a ete realise. Le serveur fourni ecoute sur `127.0.0.1`.
