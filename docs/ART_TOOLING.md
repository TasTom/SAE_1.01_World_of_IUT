# Outils de rendu de Vaeloria

Configuration du 6 novembre 2026. Ces outils servent a produire et verifier les assets ; le jeu distribue dans `web/` reste sans dependance externe. Aucune modification artistique n'est impliquee par leur installation.

## Skills

- `ascii-local` : conversion hors ligne d'images et d'animations, caracteres imprimables, couleurs RGB, transparence, hashes et apercu. Copie maintenue dans `web/tools/skills/ascii-local/`.
- `vaeloria-visuals` : travail sur le rendu de Vaeloria, choix du pipeline, comparaison aux captures d'Ansenjeo et controle du scintillement. Copie maintenue dans `web/tools/skills/vaeloria-visuals/`.
- `playwright`, `screenshot`, `frontend-design` et `web-design-guidelines` etaient deja disponibles. Playwright dispose maintenant d'un lanceur Windows et d'une installation locale epinglee ; le design d'interface n'est pas un substitut au travail sur le moteur de rendu.

Les deux premiers skills sont installes dans `C:/Users/tomta/.codex/skills/`. Les mises a jour des copies du depot doivent etre repercutees dans les copies personnelles ; les nouveaux skills seront disponibles au prochain tour de conversation.

## Blender, Python et ComfyUI

La configuration propre a ce PC se trouve dans `web/tools/art-tools.local.json`, ignore par Git. Elle contient `blenderPath`, `pythonPath`, `nodePath`, `comfyUiPath` et `comfyUiUrl`. Pour une autre machine, creer ce fichier avec ses chemins ; ne pas modifier les chemins par defaut historiques des scripts pour tous les utilisateurs.

Valeurs constatees : Blender **5.0.1**, Node **22.19.0**, Python **3.11.6**, Pillow **12.2.0**, installation ComfyUI dans `D:/ComfyUI`. Le convertisseur local fonctionne avec ce Node ; il n'est pas necessaire d'installer Node 24. Les anciens scripts Blender cherchent parfois la version 5.2, d'ou le lanceur ci-dessous.

Depuis la racine du depot, dans PowerShell :

```powershell
./web/tools/art-tools.ps1 check
./web/tools/art-tools.ps1 run web/tools/generate-source-image.mjs --help
# Production effective, uniquement lorsqu'un rendu est necessaire :
./web/tools/art-tools.ps1 run web/tools/render-lowpoly-sprites.mjs --asset traveler
```

`run` transmet `BLENDER_PATH` et le chemin Python au seul processus lance, puis restaure l'environnement. ComfyUI est interroge sur `http://127.0.0.1:8188` sans lancer de generation. Si son API est arretee, `check` le signale sans demarrer de service ni charger de modele. Le generateur accepte explicitement `--base-url` pour une autre adresse locale.

## Verification dans le navigateur

`@playwright/cli` **0.1.23** est une dependance de developpement isolee dans `web/tools/browser-qa/`, avec un fichier de verrouillage. Son moteur transitif est Playwright `1.65.0-alpha-2026-10-30` ; la version est epinglee pour rendre cet environnement reproductible. Les controles utilisent Chrome deja installe. Le lanceur utilise un profil isole en memoire, la session `vaeloria-review`, une vue 1440 x 900 a densite 1 et des sorties dans `output/playwright/`.

```powershell
# Reinstallation sur une autre machine :
npm.cmd ci --prefix web/tools/browser-qa --ignore-scripts --no-fund --no-audit
./web/tools/browser-qa/install-video.ps1
# Dans un terminal reserve au serveur ; choisir un port libre :
$env:PORT = '4175'
node web/tools/serve.mjs
# Dans un autre terminal, a la racine du depot :
./web/tools/browser-qa/browser.ps1 open http://127.0.0.1:4175
./web/tools/browser-qa/browser.ps1 snapshot
./web/tools/browser-qa/browser.ps1 screenshot
./web/tools/browser-qa/browser.ps1 resize 390 844
./web/tools/browser-qa/browser.ps1 console error
./web/tools/browser-qa/browser.ps1 close
```

Les commandes de clic utilisent les references du dernier snapshot. Pour observer le scintillement, utiliser une sequence de deplacement et un enregistrement (`video-start`, `video-stop`) en plus des captures. Une capture ou les tests du moteur ne suffisent pas a valider une animation. Le lanceur reste utilisable avec les autorisations habituelles du poste ; aucune desactivation globale des protections n'est configuree.

Le composant video FFmpeg de Playwright est installe dans son cache utilisateur. `install-video.ps1` desactive le nettoyage automatique des anciens navigateurs pendant cette installation, puis restaure la variable d'environnement. La premiere installation avait nettoye quatre anciens caches ; Chromium 1228, Headless Shell 1228, Firefox 1532 et WebKit 2311 ont tous ete retablis a leurs versions exactes. Dans Codex sous Windows, le lancement de Chrome peut necessiter une autorisation ponctuelle ; lancer le serveur de test dans le meme contexte pour que le navigateur accede a son adresse locale.

Verification du 6 novembre : ouverture du vrai jeu et demarrage d'une partie dans le profil de test, captures 1440 x 900 et 390 x 844 inspectees, commandes clavier et enregistrement WebM verifies, aucune erreur ou alerte dans la console, **199 tests Node reussis**. Preuves locales : `output/playwright/tooling-game-desktop.png`, `tooling-game-mobile.png` et `tooling-walk-verified.webm`. Ces controles valident les outils ; ils ne constituent pas une validation artistique du rendu actuel.

## Plugins et limites

Le catalogue a ete consulte pour Blender, ComfyUI et la creation 3D. Aucun plugin Blender/ComfyUI adapte n'a ete trouve. Les outils locaux existants couvrent ces besoins ; aucune connexion a un generateur distant, aucun nouveau modele et aucune migration de moteur ne sont ajoutes. Le controle d'ordinateur et GitHub etaient deja disponibles, sans nouvelle connexion requise.

Le fichier `C:/Users/tomta/.codex/RTK.md`, reference par `AGENTS.md`, est absent a l'emplacement indique. Son contenu n'a pas ete suppose.

## Rendu par la forme (24 decembre 2026)

Chaque caractere lit seize points de la scene (`SAMPLES = 4` dans `web/src/gfx/shaders.mjs`) au lieu de quatre. De ces points, la passe ASCII tire deux choses :

- **au bord d'un objet**, les quarts de case qu'il remplit choisissent la lettre (`SHAPES` dans `materials.mjs` : `d b q P [ ] /` et les autres), posee sur ce qui est derriere. Les contours s'arrondissent, un bras se detache du corps ;
- **a l'interieur**, une case coupee en clair et sombre prend la lettre du cote clair. Les plis et les aretes se lisent sans grain ajoute.

Regles a garder :

- une silhouette de personnage garde toute sa largeur : une demi-case de tissu reste du tissu. Sans cela le voyageur maigrit et se ternit ;
- une couleur trop vive est ramenee sans changer de teinte, sinon la peau au soleil vire au jaune ;
- tout ce qui varie au sol est ancre au monde, jamais a l'ecran, et ne depend pas du temps, sauf l'eau et le vent. C'est ce qui evite le clignotement.

**Sols** : nuances de prairie, touffes hautes par plaques, boue et mousse par plaques, dunes et congeres modelees, eau claire ou profonde, bords effranges entre deux sols (`GROUND_FS`). **Petites choses** : fleurs en nappes, roseaux et pierres au bord de l'eau, nenuphars, cailloux au bord des chemins (`world-scene.mjs`, partie 6). **Toits** : une nuance par ardoise. **Feuillages** : eclaires comme une boule, par grandes touches.

## Interieurs et donjons (24 decembre 2026)

`web/src/gfx/rooms.mjs` habille les pieces et les donjons. Il lit le plan, ne le change jamais : ni collision, ni sauvegarde.

- `wallsOf` separe les murs (ce qui touche le pourtour) du mobilier (les autres groupes de cases). `furnishRoom` reconnait chaque groupe par sa couleur, sa taille et le metier de la maison (`which`), puis le dessine (`make`) : atre, comptoir, tables mises, escalier, etablis, enclume, bac, lingots, jardinieres, rayonnages, sceau.
- Pour un nouveau meuble : une forme de cases distincte dans `web/src/interiors.mjs`, une ligne dans `which`, une fonction dans `make`. Un groupe non reconnu devient un tas de caisses et de tonneaux.
- `roomColours` donne a chaque pays ses murs et son bois (`WALLS`). `floorOf` donne un seul sol par piece ; les cases d'une autre couleur deviennent des miettes peintes dans le sol (`crumbOf`).
- Rien de dresse a plus de 0,6 case d'un mur ou d'un meuble la ou l'on marche : `tests/rooms.test.mjs` le verifie. Un tapis est plat, on marche dessus.
- La maison du joueur garde les meubles de `web/src/home.mjs` ; seuls ses murs, son sol et son tapis viennent d'ici.
- `dressHall` pose sur les murs du fond des donjons torcheres (la ou il fait trop noir), bannieres, niches, grilles, chaines, lierre ou neige, et a leur pied pierres, os et pots. `inlaysOf` trace le filet et les rosaces des salles pavees. Les cavernes n'ont ni l'un ni l'autre.
- Le moteur eclaire 24 lampes a la fois (`nearestLights` dans `renderer.mjs`). Au-dela, les plus lointaines s'eteignent en douceur : rester sobre en bougies qui eclairent, les autres peuvent n'etre que dessinees.

## Coiffures, barbes, chapeaux et vetements

`web/src/gfx/people.mjs` en decrit vingt-deux, piece par piece, accroches aux os et colores par la palette de celui qui les porte. Un passant sans description recoit les siens d'apres son identifiant (`drawnBy`), toujours les memes. Pour habiller un personnage nomme, donner la liste dans `actors.mjs`.

Les tetes sont agrandies de 18 % au chargement (`HEAD` dans `wardrobe.mjs`), avec tout ce qu'elles portent. Au-dela de 20 %, le portrait du sac ressemble a une poupee. Les deux yeux ajoutes (`far: true`) ne servent que sur la carte : de pres, le modele a les siens.

## Personnage et tenues (23 decembre 2026)

`web/tools/export-hero.py` ecrit le corps, la capuche, la cape et `web/assets/models/rig.json` (os et poses). Les armes, armures et bijoux ne sont pas des modeles : `web/src/gfx/outfits.mjs` les decrit piece par piece et `wardrobe.mjs` les accroche aux os. Blender **5.2** est la version presente sur ce PC ; `art-tools.local.json` pointe encore vers la 5.0, qui n'y est plus.

```powershell
& "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" --background --python web/tools/export-hero.py
```

## Bestiaire anime (24 decembre 2026)

Les fichiers, apparence seulement :

- `web/src/gfx/fauna.mjs` : les betes. Chaque corps est une fonction `(teinte, lueur, pose, options)` qui rend une liste de solides, ecrite pour une hauteur de un, tournee vers le sud (+z). La pose est `{ t, hit }` : `t` en secondes, `hit` de -0,4 (l'elan) a 1 (le coup porte).
- `web/src/gfx/species.mjs` : quelle creature porte quel corps, ou quelle personne habillee (`human` : couleurs, accessoires de `people.mjs`, arme et armure de `outfits.mjs`).
- `web/src/gfx/people.mjs`, `STRANGE` : les accessoires des hostiles (algues, ecorce, glace, casque de mineur, masque...). L'etiquette 29 brille, dans la couleur de l'agrafe (dernier ton de la palette).

Regles :

- Une piece peut etre couchee dans n'importe quelle direction : `limb(de, a, epaisseur, ...)` calcule `turn`, une matrice 3x3 lue par `uTurn` dans `MODEL_VS`. Sans `turn`, rien ne change.
- Le nombre de pieces et leur ordre ne dependent jamais du temps ; les mouvements au repos sont lents et petits. `tests/fauna.test.mjs` refuse un saut de plus de 0,03 hauteur entre deux images.
- Une figure vivante porte `live(pose)` en plus de `parts`. Toute transformation doit passer par `remade` (actors.mjs), sinon l'animation la perd.
- `web/src/gfx/oddities.mjs` : les objets et les droles de corps (ciseaux, flan, theiere, horloge, livre, souche, ver...), memes regles que `fauna.mjs`. `hinge(k, pivot, [tangage, lacet, roulis], dessin)` fait tourner d'un bloc tout ce que `dessin` ajoute : couvercle, lame, balancier. Des options changent de personnage sans changer de corps : `dress` d'un mannequin, `gaze` d'un poisson, `crown` d'une souche.
- `web/src/gfx/pets.mjs` : les betes perdues restent des pieces fixes ; `JOINTS` dit lesquelles tournent, autour de quel point et comment. La plus petite articulation d'abord (l'oreille avant la tete).
- `FACED` (oddities.mjs) : les corps dont tout le visage est d'un cote ; le combat les montre de trois quarts.
- `LIVING` (beasts.mjs) reunit tous les corps ; il n'en reste aucun d'immobile, un test le verifie.
- Sur la carte, une creature a plus de 9 unites du bord de l'image n'est pas dessinee, et une petite piece ne porte pas d'ombre : c'est ce qui paie le detail.
- `ahead` et `behind` disent la longueur d'une bete : le combat et les groupes sur la carte lui laissent la place.
- Les profondeurs (`X.delve1` a `3`) des regions ecrites prennent les corps de leur pays ; le geolier est plus grand et porte des chaines. Une elite passe par `eliteLook` : plus grande, teintee, cinq objets qui tournent autour.
- Pour ajouter une creature : une entree dans `SPECIES`, et un corps dans `FAUNA` s'il n'existe pas.

## Portraits du bestiaire (24 decembre 2026)

- La grande image est la scene commune (`StageView`, mode `bust`, `whole` et `turning`), plantee dans le lieu ou vit la creature : `homeOf` dans `src/bestiary.mjs`. `look.around` (calcule dans `keeperLook`) empeche les corps larges de sortir du cadre.
- Les vignettes sont des images fixes, dessinees une a une par un seul moteur a part (`src/gfx/plates.mjs`) puis gardees : jamais un contexte WebGL par creature. Chacune est prise deux fois : de loin pour mesurer la place reelle, puis cadree dessus (`framed`).
- `shadowLook` (`src/gfx/actors.mjs`) garde la forme et retire toutes les couleurs, lumieres comprises.
- Une page partagee par plusieurs creatures prend le visage de la premiere (`faceOf`) ; les betes perdues ont chacune leur vignette.
