# Scene pilote de Clairval

L'utilisateur a accepte le 25 octobre 2026 d'essayer une carte plus fine et animee, apres avoir montre la video de l'ASCII MMORPG d'Ansenjeo. Cette page compare une direction de rendu et ne pretend pas reproduire le moteur ou les assets d'Ansenjeo. Depuis le 26 octobre, ce rendu est aussi disponible dans le vrai jeu pour toutes les zones fixes et les etages generes ; Clairval garde sa propre scene composee a la main. L'atelier pilote reste independant.

## Ouvrir et comparer

Lancer `node web/tools/serve.mjs`, puis ouvrir [Clairval / scene pilote](http://127.0.0.1:4173/pilot.html). Un lien existe aussi sur l'accueil du jeu.

- Fleches, ZQSD ou WASD : marcher ; combinez deux directions pour un pas diagonal. Des boutons tactiles (quatre directions et quatre diagonales) permettent aussi de se deplacer.
- E ou Observer : lire une courte description de l'element proche.
- Vue classique / Vue detaillee : comparer au meme emplacement.
- Rapprocher / Eloigner et Vue d'ensemble : regler la camera.
- Jour / Crepuscule : comparer les palettes et les lumières.
- Animation active / en pause : suspendre ou reprendre les effets du decor. Les deplacements restent disponibles.
- Qualite et fluidite : afficher le compteur de rendu.
- Personnages : examiner les cinq silhouettes en grand ; choisir le personnage, son orientation et activer ou arreter sa marche. Observer un habitant sur la carte selectionne aussi sa fiche.

L'exploration reste dans Clairval. Les habitants, le feu et les passages servent de reperes ; les dialogues de quetes, boutiques, combats et changements de zone restent dans le jeu principal, accessible par Revenir au jeu.

## Direction visuelle

La vue reste du dessus. Chaque case logique de la carte 65x27 est representee par huit colonnes et quatre lignes de caracteres, soit une surface de 520x108 et 56 160 cellules ASCII. Leurs proportions a l'ecran rendent les cases logiques presque carrees.

Les sols, toitures, cimes, planches du pont, puits, plantes et feu sont composes depuis les materiaux et emplacements de Clairval. La vegetation possede plusieurs teintes et masses de feuillage ; les toitures ont des versants et des seuils eclaires. Le personnage et quatre habitants utilisent de petites silhouettes de plusieurs caracteres avec des noms lisibles. La riviere, les brins d'herbe, le feuillage et les braises changent dans le temps. Les lumieres teintent les couleurs de premier plan et de fond des cellules ASCII, sans dessiner de halo raster importe.

Ce rendu d'environnement est construit en code parce qu'il doit suivre le plan et ses collisions. Le pipeline ComfyUI puis Image to ASCII reste celui des illustrations detaillees. Aucun PNG, SVG, modele 3D ou moteur externe n'est charge par la scene pilote. La fonte monospace vient du systeme.

Depuis le 26 octobre, les cinq personnages du pilote utilisent des sprites de 29x24 caracteres, avec une pose au repos et deux pas pour chacune des quatre directions. Chaque personnage possede une palette et des accessoires : cape et fourreau du voyageur, lanterne de Mira, marteau et tablier d'Orren, tresses et fiole de Lys, chapeau et luth du musicien. Les dessins sont ancres aux pieds et tries par profondeur sur la carte. La vue rapprochee reutilise exactement leurs donnees ASCII. Il s'agit de sprites composes a la main dans le code ; ils ne sont pas presentes comme des generations ComfyUI et ne remplacent pas les grands portraits de dialogue.

## Separation technique

| Fichier | Role |
| --- | --- |
| `web/pilot.html`, `web/pilot.css` | Scene, commandes et adaptation aux largeurs d'ecran |
| `web/src/pilot-scene.mjs` | Compilation de la grille fine, composition de Clairval, controle des deplacements et bornes de camera |
| `web/src/ascii-scene.mjs` | Echelle, palette, hash et camera partages avec le compositeur generique |
| `web/src/water-atmosphere.mjs` | Reflets, berges, lune, air ambiant et theme atmospherique |
| `web/src/detailed-scene.mjs` | Composition detaillee generique des autres cartes fixes et des etages generes |
| `web/src/pilot-canvas.mjs` | Dessin des glyphes, couches de decor, reflets, ombres, plaques de noms et camera |
| `web/src/game-map-state.mjs`, `web/src/game-map-canvas.mjs` | Projection en lecture et integration du rendu detaille dans le jeu principal |
| `web/src/pilot.mjs` | Entrees clavier/pointeur, comparaison classique, interface et boucle de rendu |
| `web/src/pilot-actors.mjs` | Cinq profils, palettes, 60 poses et dessin ASCII commun |
| `web/src/pilot-character-study.mjs`, `web/pilot-actors.css` | Vue rapprochee, selection, orientations et marche |
| `web/tests/pilot-actors.test.mjs` | Conformite des 60 poses et silhouettes non coupees |
| `web/tests/pilot.test.mjs` | Conformite ASCII, geometrie, traversee du pont et bornes de camera |

La scene importe les donnees de `WORLD.village` en lecture. Le joueur de l'essai a un etat local et temporaire ; aucun acces au stockage ou aux sauvegardes n'est effectue. Les collisions du terrain sont celles de Clairval et les cases des habitants restent occupees. Les regles et fichiers de sauvegarde du jeu ne sont pas modifies.

Les glyphes colores sont reutilises depuis un atlas Canvas calcule localement. Les fonds statiques et les phases d'animation de l'environnement sont mis en cache ; la camera et les acteurs peuvent ainsi etre dessines sans reconstruire tous les decors. Ces caches sont des resultats internes de rasterisation des caracteres, pas des assets images substitues a l'ASCII. Le ratio de pixels est borne a deux. Les caches de fonds sont bornes a quatre et la boucle s'arrete lorsque la page est masquee.

La cible de dessin est 30 images/s. Le compteur est indicatif : son resultat varie avec le zoom, les caches en cours de preparation, la fenetre active et la charge de la machine. Une mesure de performance reproductible au premier plan et les autres plateformes restent a traiter avant d'adopter ce moteur pour tout le jeu. La preference systeme de reduction des mouvements desactive les effets et supprime l'interpolation ; le bouton de pause a ete teste manuellement.

## Verification de cette passe

- 38 tests Node.js passent, dont trois nouveaux tests de la scene. La carte source reste identique apres compilation ; caracteres, couleurs, emplacements des toitures et eau hors du pont sont controles.
- La passe personnages du 26 octobre porte ce total a 39 tests. Le test supplementaire couvre les 60 poses ASCII, leurs couleurs, les pieds dans la grille et les quatre orientations. Les caches de sprites de carte sont bornes a 60 entrees ; l'apercu de marche ne se redessine que lorsqu'il est visible et que sa pose change.
- Le controleur traverse le pont existant, refuse l'eau, la rambarde, les limites et les cases occupees. La camera reste bornee, y compris quand la vue d'ensemble depasse les dimensions du monde.
- Chrome : marche reelle sur la place et le pont, refus de franchir la rambarde, observation de Mira, comparaison des deux rendus au meme emplacement, zoom, vue d'ensemble, jour/crepuscule et pause avec deplacement verifies.
- Commandes tactiles et absence de debordement horizontal verifies avec les profils d'outil 390x844 et 320x720. La mise a l echelle du navigateur donnait des surfaces CSS effectives observees de 355x767 et 291x654 ; ne pas les presenter comme des tests a 390 et 320 pixels CSS exacts.
- La verification utilise le port 4175, separe du jeu principal. Les captures locales sont dans `web/artifacts/pilot/`, ignore par Git. Les autres navigateurs, appareils physiques et la preference systeme de reduction des mouvements n'ont pas ete testes directement.

ComfyUI etait inactif, sans generation ni tache en attente. Son cache de modeles a ete libere par l'API locale pendant les mesures ; les fichiers de poids et les images produites restent presents, et les modeles se rechargeront lors de la prochaine generation.

## Verification des personnages, 26 octobre 2026

Chrome : selection des cinq personnages, face/profils/dos, activation et arret de la marche, retour a la carte et comparaison classique/detaillee verifies. Sur petit ecran, deplacement tactile de 31,13 vers 31,14 avec les nouveaux sprites. Aucun debordement horizontal aux profils 390x844 et 320x720 (largeurs CSS observees 355 et 291), aucun message d'erreur dans la console. Le controle de profondeur est code par position des pieds ; cette passe ne constitue pas une validation de toutes les situations d'occlusion du monde. Captures dans `web/artifacts/pilot/`. L'orientation artistique reste a evaluer avec l'utilisateur.

## Carte detaillee dans le jeu principal

Le jeu principal affiche maintenant toutes les zones fixes et les etages generes en vue detaillee par defaut, avec un bouton de retour a la vue classique. Clairval conserve sa composition composee a la main ; les autres lieux passent par `detailed-scene.mjs`, qui derive une grille fine de leurs tuiles et couleurs. Zoom, jour/crepuscule et pause sont disponibles sous la carte. Les preferences de reduction des mouvements desactivent les effets et l'interpolation. Le choix de vue dure pendant la session.

`game-map-state.mjs` projette l'etat du moteur en lecture, en filtrant les entites deja ramassees. `game-map-canvas.mjs` reutilise le dessinateur et les sprites du pilote sans utiliser son controleur de deplacement : toutes les actions restent gerees par le vrai moteur. La scene est reconstruite quand la zone ou l'expedition change. Le Canvas est conserve lors des rafraichissements de l'interface. Ses caches, observateurs et ecouteurs sont liberes lors d'un changement de zone, d'un retour au titre ou du choix classique. La boucle s'arrete hors ecran et quand la page est masquee ; les panneaux suspendent les animations. En cas d'indisponibilite du contexte Canvas, l'affichage classique reste disponible.

Les ennemis, coffres, passages, quetes, ressources et PNJ sont dessines a partir de `entities(game)` ; les portes et les gardiens diagonaux restent interactifs. Les sauvegardes ne contiennent aucun nouvel etat graphique. Le personnage conserve sa vraie position et les coffres suivent les collectes, y compris apres rechargement. L'apparence de la tenue du voyageur est encore fixe ; elle ne reflete pas les changements d'armes ou d'armure.

Validation : 52 tests, dont les tests de projection couvrant dialogue, collecte, sauvegarde et aller-retour par les vrais passages, la conformite de toutes les cartes fines fixes et generees, les combinaisons de touches et les huit directions. Chrome sur une origine de test distincte (`localhost:4176`) : parcours de Mira au coffre, sauvegarde manuelle et reprise, pont vers Roncenoire puis retour, cartes de Port-Lanterne, du Palais du faux soleil, du Jardin sous la glace et donjons themes marais/scories, bestiaire de 52 fiches. Comparaison des vues, pause avec deplacement et maintien d'un bouton tactile verifies aux largeurs CSS de 390 et 320 pixels, sans debordement horizontal ni erreur de console. Les autres navigateurs et le signal systeme de mouvement reduit ne sont pas directement testes. Captures : `playable-clairval.jpg`, `playable-mobile.jpg`.

## Passe atmosphere et reflets, 26 octobre 2026

La vegetation ouverte devient un tapis continu de brins et de litiere, tandis que les toits, bois, pierres et metaux recoivent un eclairage haut/bas. Les rivieres et nappes d'eau animent leurs vaguelettes, refletent la rive opposee, recoivent de l'ecume et affichent parfois une lune et sa trainee. Un theme d'air neige, braises, brume, spores ou poussiere suit chaque lieu. Les etiquettes des habitants et des especes ennemies sont posees sur des plaques sombres ; les boss restent anonymes sous `BOSS`.

Verification : 55 tests, dont les nouvelles couches decoratives et leurs bornes ASCII et colores. Chrome sur `127.0.0.1:4173` : nouvelle partie, marche reelle vers Roncenoire, lune et vegetation de Clairval, etiquettes `LOUP`, zoom et animation continue. La validation artistique reste ouverte.

## Themes decoratifs regionaux, 26 octobre 2026

Le compositeur generique applique maintenant un theme decoratif par region : roseaux des marais, graviers des montagnes, coquillages des cotes, rides des dunes, givre, racines, scories et echos de cristal. Les douze palettes regionales restent lisibles parce que les glyphes changent, pas la geometrie ni les marqueurs. Clairval conserve son theme de Valombre.

Verification : 57 tests, dont la resolution des neuf villes regionales et de deux donjons, ainsi que la distinction des alphabets decoratifs. Chrome : galerie locale des themes, Roncenoire rechargee sans erreur visible et etiquettes conservees. La validation artistique reste ouverte.

## Densification et ennemis lisibles, 26 octobre 2026

Les sols ouverts sont presque entierement remplis, avec des bosquets lents qui evitent l'uniforme. Les ennemis recoivent des silhouettes dediees a l'echelle de la carte, avec ombre portee, plaque d'espece et etoile d'elite, triees en profondeur avec les habitants. Les lumieres, personnages et passages proches projettent un reflet ondule sur l'eau.

Verification : 60 tests, dont les sprites ennemis et la densite des sols. Chrome : marche jusqu'au pont avec reflet du voyageur, foret et donjon avec ennemis lisibles. La validation artistique reste ouverte.

## Fenetres eclairees et verification Playwright, 26 octobre 2026

Chaque maison de Clairval recoit deux fenetres eclairees avec halo lumineux, sans toucher aux collisions. Le CLI Playwright officiel fonctionne mais exige un shell persistant indisponible ici : les regressions visuelles scriptées attendront un terminal persistant.

Verification : 62 tests, dont les fenetres eclairees et leurs halos, plus un controle textuel du decor (`###` sur chaque facade, 13 lumieres). La validation artistique reste ouverte.

## Facades en volume et nuit contrastée, 26 octobre 2026

Colombages, assises de pierre et fumee de cheminee sur les toits de Clairval ; la nuit s'assombrit loin des lumieres pendant que les halos, la lune et les reflets restent lisibles. Les canopees recoivent des liseres eclaires et l'eau des etincelles.

Verification : 63 tests, dont fumees et liseres, pilote sans erreur console via l'API Playwright et captures du pilote et du jeu. La validation artistique reste ouverte.

## Animation eased et respiree, 26 octobre 2026

Les pas utilisent un easing cubique, les poses suivent la progression reelle du pas, le voyageur rebondit legerement, les PNJ respirent a l'arret et des poussieres marquent chaque appui. Les sprites de carte sont agrandis pour la presence. Les skills `playwright` et `screenshot` sont installes pour automatiser la verification visuelle.

Verification : 61 tests, dont l'easing et les poses synchronisees, plus une capture independante de la fenetre Chrome via le skill `screenshot`. La validation artistique reste ouverte.

## Roncenoire et les runes, 26 octobre 2026

La foret recoit maintenant une composition fine dediee dans `roncenoire-scene.mjs` : dix-huit couronnes de trois types, racines, litieres du creux des loups, fougeres, champignons, loge en ruine et cercle de pierres. Quatre etiquettes distinguent les reperes ; le niveau de lumiere ambiante nocturne remonte legerement pour lire la vegetation. Les indices des petits details sont exclus du vent de l'herbe. Le monde source et tous ses passages restent identiques.

Le loup et l'ombre de Valombre possedent des contours ASCII propres, tout en gardant les illustrations et regles de combat existantes. Ces sprites de carte sont composes en code ; cette passe n'a pas produit de nouvelle source ComfyUI.

Le sanctuaire dispose de trois signes (Y, O, *) et d'un compteur qui suit les vrais choix de runes. Une erreur remet le dessin a zero ; le Sceau acquis affiche SCEAU OBTENU, y compris apres sauvegarde et reprise. La description accessible contient aussi la progression. Les donnees de presentation ne sont pas ecrites dans la sauvegarde.

La recette a revele une erreur preexistante dans les poussieres : des nombres etaient passes au dessinateur de lignes de texte. Le test de regression echouait avec la meme exception `r is not iterable` ; les virgules et points sont maintenant passes comme caracteres. Un contexte Canvas enregistreur exerce les vrais appels de rendu pour la marche, l'expiration des poussieres et les trois etats du sanctuaire.

Verification : 66 tests Node.js. Chrome sur `127.0.0.1:4180` : nouvelle partie et marche reelle jusqu'au loup (garde/fuite), sanctuaire, erreur/reussite de l'enigme, sauvegarde manuelle et reprise, passage ouvert vers l'abbaye et retour. Apres correction, aucune nouvelle erreur de console sur les deplacements et controles verifies. Commandes tactiles et comparaison classique/detaillee sans debordement horizontal aux profils 390x844 et 320x720 (largeurs CSS effectives 355 et 291). Captures dans `web/artifacts/roncenoire-review/`. La validation artistique et les autres plateformes restent ouvertes.

## Abbaye de Cendre et Gardien, 26 octobre 2026

Mise a jour apres retour utilisateur : le dessin manuel du Gardien de cette passe a ete remplace par une vraie conversion Image to ASCII. L'entree `cinder-guardian` contient le portrait 100x50 et une variante de carte 60x30, tous deux issus du meme PNG ComfyUI. La grille de carte conserve les caracteres et couleurs par cellule ; voir `IMAGE_TO_ASCII_WORKFLOW.md` et la comparaison `web/artifacts/guardian-review/index.html`. Les autres silhouettes manuelles restent des prototypes a reprendre. La nouvelle verification en combat a ete bloquee par la limite d'usage du controle navigateur ; les 70 tests locaux passent.

La passe de portraits suivante ajoute le voyageur, Orren et Lys par le meme flux reel, dans la fiche et les dialogues du jeu. Les petits personnages de la carte et l'atelier de poses du pilote restent les silhouettes manuelles provisoires ; les nouveaux portraits ne sont pas presentes comme une animation generee. Voir la galerie `web/artifacts/ascii-gallery/` et la memoire du projet pour les verifications des 71 tests et du navigateur.

`abbey-scene.mjs` approfondit le plan existant : grands pavements decales, allee de procession, huit piliers sculptes, murs appareilles, trois fenetres brisees et fragments colores sur le sol, pavement de chapelle et autel borde de laiton. Quatre reperes et quatre braseros decoratifs rythment la nef. Les lumieres sont composees avec les effets deja disponibles ; les nouveaux motifs suivent les collisions historiques, sans ajouter de barrieres ou d'interactions.

Le Gardien de Cendre recoit une silhouette propre sur la carte. Son statut de boss est lu dans le registre d'ennemis et sa plaque est placee au-dessus du heaume. L'inscription devient visible avec son symbole [?]. L'autel montre la Braise gardee puis emportee selon la vraie defaite de `sentinel` ; la projection accessible et la reprise suivent ce meme etat. Les grands portraits de combat sont conserves et cette passe ne produit aucune nouvelle image ComfyUI.

Verification : 69 tests, dont composition/invariance, parcours jusqu'a la victoire/restauration et dessin des nouveaux reperes. Chrome sur `127.0.0.1:4180` : exploration et equipement dans les deux zones, inscription lue, retraite du boss desactivee, victoire en onze actions ordinaires, Braise presente dans le sac, sauvegarde manuelle puis rechargement avec boss absent et autel vide. Commandes tactiles et comparaison des rendus aux profils 390x844 et 320x720 (largeurs CSS observees 355 et 291), sans debordement horizontal ni erreur de console. Captures dans `web/artifacts/abbey-review/`. Validation artistique et autres plateformes a poursuivre.
