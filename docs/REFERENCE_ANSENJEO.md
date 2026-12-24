# Référence visuelle : le rendu d'Ansenjeo

Notes prises le 4 novembre 2026 en lisant le compte Instagram
[ansenjeo](https://www.instagram.com/ansenjeo/) dans le Chrome de l'utilisateur :
légendes, commentaires, réponses de l'auteur et images extraites des reels.
Les captures sont dans `web/artifacts/browser/ig/` (hors dépôt).

## Ce que l'auteur dit lui-même de sa technique

Réponses d'Ansenjeo dans les commentaires :

> « characters and enemies are 3d with custom renderer, environment and other
> things are grids with symbols »
> — sous « Lets talk about visuals », 31 octobre 2026

> « Yes🤝, Claude Code for code, to be precise. I used it to build a rendering
> system in JS that would meet my needs. I just explained what I wanted in words
> and experimented with it. I drew all the assets myself too, and built a
> converter based on the same principles I explained to Claude. There's a lot
> more to it. Also, this isn't really 2D, and I still had to make the characters
> in Three.js. Then a shader converts them using the approach I'd been
> explaining to Claude for weeks, trying to get it to achieve what I had in
> mind. »
> — sous « Water reflection test », réponse à « what engine is this ? did you
> write your own engine »

> « Initially, I was thinking about going full 3D, but it looked really boring.
> It was basically just a shader slapped on top of everything, or a custom
> renderer. You couldn't do cool stuff with the grass and things like that. »
> — sous « Water reflection test », réponse à « I wish it was actually ASCII
> instead of just assets with a stylized ASCII texture »

> « That's actually a really good question! I think it makes sense when we're
> talking about something with a recognizable pattern and texture. For example,
> a dragon made entirely of scales, grass that always grows upward from the
> ground, and things like that. Tree bark is probably another good example.
> I think it would be really cool to translate all of these into their own
> unique grid of symbols »
> — même fil, réponse à « which elements stay pure ASCII »

> « it's not only ascii shader »
> — sous « Water reflection test »

> « having a huge palette of symbols and using them to create a face in the
> character creator »
> — sous « Lets talk about visuals », réponse à « Ahaha, that was actually the
> idea! »

Un spectateur résume bien ce qu'il voit :

> « the ascii doesn't stay on the same spot on the screen and moves with the 3D
> objects, it's clearly a texture based shader »

## Ce que montrent les images

Reel « Lets talk about visuals » (73 s) :

- **Herbe** : des milliers de brins individuels, un ou deux glyphes chacun
  (`|`, `/`, `\`, `'`), vert très sombre, pointes plus claires. Ce n'est pas un
  remplissage par case : chaque brin est posé.
- **Dragon** *(caption : « I'm working on dragon skin »)* : silhouette entièrement
  faite d'écailles, `#`, `@`, `%`, `8` en dégradé ; deux points rouges pour les
  yeux. Le contour se lit à distance, l'échelle est décorative.
- **Village nocturne** : trois personnages avec étiquettes de nom, un pilier de
  pierre, des flaques d'eau où la lune se reflète en pointillés blancs, une brume
  au sol.
- **Eau** : reflets en stries horizontales, disque de lune en dithering, la
  lumière ne suit pas un contour de case.

Reel « Water reflection test » (30 s) : plan d'eau large, reflet de lune en
colonne verticale, rives d'herbe dense et de fleurs blanches. Un spectateur
relève un détail d'animation : « the grass bending effect as you walk by looks
amazing » — l'herbe se courbe sur le passage du personnage. Un autre discute de
la parallaxe : la lune et les ondulations devraient suivre la caméra, pas le
personnage, et les ondulations derrière la silhouette devraient remonter plus
lentement que celles de face.

Reel « Normal map test » (55 s) : une nappe de lumière chaude tombée sur
l'herbe révèle le relief ; hors de la nappe tout est presque noir. Ombres
portées douces, contraste très élevé.

Reel « Fixing the map » (58 s) : vue du dessus d'un champ d'herbe continu ; un
panneau d'interface en ASCII en bas à droite.

## Ce que cela impose à Vaeloria

1. **Ce n'est pas un atlas de cases.** Une case = un glyphe fixe est une
   impasse. Il faut échantillonner la scène à la résolution des glyphes :
   chaque cellule reçoit une couleur et un glyphe choisi selon la luminance
   rendue, avec une rampe **par matière** (herbe, bois, pierre, eau, toile).
2. **Le détail est sous-cellulaire.** Les brins d'herbe, les écailles, les
   tuiles de toit sont des glyphes individuels posés dans les cellules, pas une
   texture par case.
3. **La lumière fait le travail.** Soleil directionnel, normal maps, ombres
   portées, nappe de lumière, brume : c'est ce qui distingue cette référence
   d'un simple dégradé.
4. **Les personnages sont rendus, pas dessinés.** Un petit volume éclairé
   projeté dans les cellules, avec sa propre rampe.
5. **Palette sombre et contrastée.** Fond presque noir, verts désaturés,
   hautes lumières chaudes et blanches.
6. **L'herbe réagit au passage.** Le personnage courbe les brins sur son
   chemin ; le décor n'est pas une image fixe sur laquelle on glisse.
7. **Le personnage est fait en 3D puis converti.** Les modèles existent en
   Three.js et un convertisseur les projette en glyphes ; ce n'est pas un
   sprite dessiné à la main.
8. **La caméra est en perspective 3/4.** Les bâtiments montrent une face
   verticale ; le monde n'est pas une planche vue du dessus. C'est la direction
   confirmée par l'utilisateur le 5 novembre 2026, et elle est implémentée par
   projection oblique (voir « Perspective 3/4 confirmée » dans
   `docs/PROJECT_MEMORY.md`).

## État dans Vaeloria (4 novembre 2026)

La refonte correspondante est **implémentée** : `web/src/raster-scene.mjs`
échantillonne chaque plan à deux glyphes par case et `web/src/raster-canvas.mjs`
applique hauteur, normales, éclairage directionnel, ombres portées, nappe de
lumière, eau à stries et sprites multi-lignes. Les points 1, 2, 3, 5 et 6 sont
couverts : `RasterCanvas.bendGrass` replie l'herbe autour du voyageur, la
couche cuite est effacée localement puis redessinée, plus fort aux pieds qu'au
bord du rayon.

Le point 4 est **partiellement couvert** depuis le 4 novembre 2026 :
`shadeVolume` traite le corps du voyageur et des créatures comme un cylindre
éclairé par la même lumière que le terrain — les colonnes s'écartant de l'axe
s'assombrissent, le sommet regarde le ciel, les pieds tombent dans l'ombre — de
sorte que le flanc clair d'un personnage répond au flanc clair de l'herbe
derrière lui. `castShadow` leur donne l'ombre portée que le relief possède déjà,
orientée à l'opposé du vecteur lumineux. Ce sont toujours des sprites, mais ils
ne sont plus teintés ligne par ligne : ils sont éclairés et posés sur le sol.

Le point 7 est **couvert depuis le 5 novembre 2026** : le voyageur est rendu
depuis le modèle low-poly par Blender, converti localement en glyphes colorés
par `web/tools/convert-raster-sprite.py`, puis empaqueté dans
`web/src/raster-hero.mjs` par `web/tools/build-raster-hero.mjs`. Le sprite fait
12 colonnes sur 16, contre 7 au premier essai, et ses quatre directions comme
ses trois poses de marche viennent du même rendu. Une version précédente de ce
document affirmait que Blender était absent de la machine : c'était faux,
Blender 5.2.1 LTS est installé et le pipeline a été exécuté de bout en bout.

Ce qui reste **non couvert** : la parallaxe lune/ondulations liée à la caméra,
et le scintillement du reflet de la lune sur l'eau.

La passe perspective du 5 novembre 2026 couvre maintenant deux écarts
supplémentaires : les `scene.lights` des feux, torches et autels produisent une
atténuation chaude locale sur le terrain et l'eau, et les marques d'herbe ou de
marais se déforment dans un rayon de 2,2 cases autour du voyageur. Le reflet de
lune reçoit aussi un léger déplacement temporel, sans quitter la surface d'eau.

Depuis la passe du 5 novembre 2026, la **densité des matières** est alignée sur
celle de la référence : une surface n'y porte plus une marque par cellule. La
prairie pousse en touffes isotropes, le feuillage en houppes dont la
surélévation suit la hauteur de l'arbre, le marais, le sentier et le pavé
laissent ouvert le sol sous les glyphes, et le sable comme la neige gardent une
nappe claire au lieu d'un brun de boue ou d'un gris d'ardoise. Les murs
intérieurs prennent une lumière de chandelle au lieu du clair de lune, qui les
rendait cyan. Voir la section « Densité des matières et lumière intérieure » de
`docs/PROJECT_MEMORY.md`.
L'écart de proportion relevé ici en novembre est **traité** : à taille de
cellule, un voyageur de 12 colonnes occupait six cases de large, presque un
quart de la hauteur de la carte. Il est désormais dessiné à 0,70 de la cellule,
ce qui garde le détail du modèle sans renoncer à la vue d'ensemble du village.
Voir `docs/PROJECT_MEMORY.md`, sections « Rendu raster au glyphe », « Voyageur
issu du modèle 3D » et « Perspective 3/4 confirmée et structures en volume ».

## Mesure au 5 novembre 2026

La comparaison avec ces captures ne se fait plus de mémoire. Sur une région de
prairie au même cadrage, mesurée avec Pillow, après la passe qualité :

| | moyenne | écart-type | p10 | médiane | p90 |
| --- | --- | --- | --- | --- | --- |
| référence | 53,9 | 30,2 | 19 | 49 | 91 |
| rendu | 52,6 | 27,5 | 32 | 44 | 83 |

La moyenne et la médiane sont **à parité**. Le rendu reste un peu moins profond
dans les ombres — son p10 est à 32 quand la référence descend à 19 — ce qui est
le prix d'une carte qui doit rester lisible partout, y compris dans les coins
que le joueur doit explorer.

Ce qui a changé depuis les captures d'octobre : le sol d'herbe n'est plus noir
sous les brins, il porte le même lavis que ses glyphes et reçoit la teinte
nocturne ; les brins sont courts et denses au lieu de longs et rares ; les
cellules entre deux brins gardent une marque ; la nappe de clair de lune ne
sature plus ; le halo des lanternes ne brunit plus la prairie ; la pierre est
passée au-dessus de la valeur de l'herbe ; le lavis de sol est calculé à la
résolution des cellules avec une ombre de contact, au lieu d'être une couleur
par case étirée jusqu'à l'écran ; et un bloom de post-traitement fait déborder
les hautes lumières.

Ce qui reste **différent**, et qui n'est pas une affaire de qualité du peintre :
la référence est filmée en perspective 3/4, avec des tours et des murs qui ont
une vraie face verticale. Une version précédente de ce document concluait que
la carte vue du dessus interdisait d'extruder les bâtiments sans masquer le sol
jouable. **Cette conclusion est fausse et a été levée le 5 novembre 2026** :
l'utilisateur a confirmé vouloir la perspective 3/4, et la projection oblique
est implémentée. Le plan reste lu du dessus pour les collisions et les
déplacements, mais les structures sont peintes en volume — face supérieure
levée, face sud, face est, masque de couverture — et un toit à deux pans avec
crête et cours d'ardoise les fait lire comme des bâtiments plutôt que comme des
rectangles posés sur l'herbe. Détail dans `docs/PROJECT_MEMORY.md`, section
« Perspective 3/4 confirmée et structures en volume ».

Un second écart relevé plus haut est lui aussi **traité** : à taille de cellule,
le voyageur de douze colonnes faisait six cases de large, aussi large qu'une
chaumière. Il est désormais dessiné à 0,70 de la cellule, ce qui garde le détail
du modèle et lui rend une taille de personne. La conversion a été reprise au
passage : la rampe n'emploie plus `@` ni `0`, qui se lisaient comme des anneaux
à la taille de la carte.

Le cadrage, lui, se règle : la référence travaille avec moins de glyphes à
l'écran, chacun plus gros. Les zooms `20` et `26` px de la caméra reproduisent ce
cadrage ; le défaut reste à `14` px pour garder la vue du village. Le détail
complet est dans `docs/PROJECT_MEMORY.md`, section « Passe qualité du rendu ».


## Lecture directe des images, 5 novembre 2026

Les captures ont ete ouvertes une par une (`DfKvDLGOzm4-f0`, `-f2`, `DeUqed7xIoO-f0`) au lieu d'etre resumees de memoire. Voici ce qu'on y voit, dans l'ordre d'importance pour le rendu.

### 1. Aucune surface vide

Le sol est couvert **bord a bord**. Il n'y a pas de zone ou la couleur du terrain affleure seule : partout un grain de glyphes tres fins. C'est la propriete qui manquait le plus a Vaeloria, et la passe du 5 novembre l'a corrigee (voir « Analyse directe... » dans `docs/PROJECT_MEMORY.md`).

### 2. Le grain est petit et tres disperse en valeur

Les marques du sol sont les plus petits signes disponibles — `. , ' ` : ; "` — et leurs valeurs vont du presque noir a la haute lumiere. Ce n'est **pas** une texture uniforme : c'est un bruit a large dynamique. Une surface dense mais de valeur unique redevient un tapis ; c'est exactement le « tapis de `o` » qu'a connu le jeu.

### 3. Les objets se detachent par le contour, pas par la couleur

Le monolithe de `DfKvDLGOzm4-f0` est de la meme famille chromatique que l'herbe autour de lui : c'est son **contour franc** et son appareil de pierre visible qui le separent du champ. Les houppes d'arbres ont une silhouette arrondie et un tronc sombre ; les personnages une ombre au sol. Rien n'est « plus clair que le decor » : tout est plus **structure**.

### 4. Le clair est rare et localise

Les seules valeurs vraiment claires du cadre sont les fleurs blanches, les reflets de lune et quelques aretes eclairees. Le reste est sombre. C'est ce contraste rare qui donne l'impression de nuit.

### 5. L'eau est texturee, jamais vide

Sur `DeUqed7xIoO-f0`, la surface de l'eau est entierement couverte de striures horizontales, avec le reflet de lune en colonne verticale et le disque lunaire en dithering. Une eau peinte comme une nappe unie serait le plus grand ecart restant de ce cote.

### 6. Le cadre

La reference montre une **fenetre** du monde : environ 150-200 colonnes de glyphes, un personnage qui fait une douzaine de colonnes de haut. Elle ne montre jamais la carte entiere. Vaeloria echantillonne deux glyphes par case et affiche la carte complete a partir de certains zooms : c'est la limite structurelle decrite en fin de `docs/PROJECT_MEMORY.md`.

### Ce qui a ete fait a partir de cette lecture

Couverture dense des six matieres de sol, grain petit et tres disperse en valeur, toits et facades rendus par du grain au lieu d'un damier de caracteres, nappe des batis passee du cote ombre, desalignement sous-cellulaire renforce, lumiere de prairie a grande echelle, planches d'interieur texturees. Detail et mesures dans `docs/PROJECT_MEMORY.md`, section « Analyse directe des rendus d'Ansenjeo et passe densite + matiere ».

### Ce qui a ete fait depuis (passe du 5 novembre, rendu 3/4)

Le point 6 est engage et la limite structurelle a saute : le rendu par defaut est desormais le peintre **perspective** (`src/perspective-canvas.mjs`), qui echantillonne seize glyphes par case de monde et laisse la camera montrer une fenetre du monde. Depuis le 5 novembre, sa plongee est quasi top-down (`pitch: 72 degres`) avec un faible recul pour garder une face verticale aux modeles. Les decors et les maisons sont des sprites **convertis depuis les modeles low-poly**, a la resolution de glyphes que la taille de chaque objet lui vaut. Les rendus Blender ont ete refaits sans emission (0,03 au lieu de 0,25) parce que l'ancien reglage ecrasait chaque facette dans le haut de la plage et que le convertisseur n'avait plus rien a decrire. Les marques d'un sprite sont decalees et re-pesees, c'est-a-dire superposees, comme dans la reference. Detail dans `docs/PROJECT_MEMORY.md`, section « Rendu 3/4 par defaut, conversion low-poly corrigee ».

### Ce qui n'est pas encore fait

Le scintillement du reflet sur l'eau et les stries de surface restent à affiner.
Le contour franc du point 3 demeure aussi une faiblesse des sprites convertis,
en particulier du voyageur.

## Audit de l'ensemble de la grille publique, 5 novembre 2026

La grille publique contient 40 publications, dont les reels « Water reflection
test », « Weather test », « Fixing the map », « Hair Physics Test », « PVP +
Dodge Roll », « Added sound », « Normal map test », « Poison and bleed added »,
« Fog testing + Cursor view », « High ground and clouds », « Water brush »,
« Dungeon atmosphere », « Grass physics test » et « Enemy spawn test ». Les
publications plus anciennes et les essais de systemes confirment les memes
invariants visuels :

| Famille de posts | Trait visuel a reproduire | Priorite Vaeloria |
| --- | --- | --- |
| Water reflection / Water brush | stries horizontales, reflets de lune en colonne, rives couvertes et eau jamais vide | P0 |
| Weather / Fog / High ground and clouds | nappes de brume, profondeur atmospherique, nuages et reliefs lisibles sans eclaircir toute la scene | P0 |
| Normal map / Added sound / Dungeon atmosphere | lumiere locale, ombres douces, palette presque noire, effets visibles seulement autour de leur source | P0 |
| Grass physics / Hair physics | brins qui se courbent localement autour des volumes, sans deformation globale du tapis | P1 |
| Fixing the map / procedural locations | compositions de lieux distinctes, murs et chemins lisibles, corrections manuelles apres generation | P1 |
| Enemy / Necromancer / dragon skin | silhouettes 3D nettes, contours structurels, materiaux propres a chaque creature, effets de phase | P1 |
| PVP / skills / DOT / support gems | effets lisibles par la couleur, la forme et le mouvement, sans remplacer le terrain | P2 |
| destructibility / props | objets du decor traites comme volumes individuels et non comme motifs repetes de cases | P1 |
| character creation / hair | visages, cheveux et equipements conservant une silhouette a distance | P1 |

Ce relevé montre que l'objectif « même rendu » ne peut pas être atteint par
un seul changement de glyphes. Il faut une chaîne cohérente : scène 3D pour
les volumes, terrain ASCII dense pour les surfaces, lumière locale et
atmosphère, puis effets de mouvement attachés aux positions du monde. La
première correction issue de cet audit est l'eau striée et son reflet localisé
dans `PerspectiveCanvas.paintGround`; les modèles low-poly restent produits
localement dans Blender et leurs sources ne sont pas chargées par le jeu.

## Relecture complémentaire des reels, 6 novembre 2026

Les reels encore accessibles dans la grille confirment quatre exigences
visuelles : les esquives doivent rester lisibles pendant le mouvement, les
silhouettes doivent se détacher par un contour structurel, les ombres et
lumières doivent rester locales, et l'eau doit bouger par bandes cohérentes
plutôt que scintiller cellule par cellule. Certains reels n'ont pas pu être
lus image par image pendant cette passe, le CDN vidéo ou la fenêtre de
connexion Instagram interrompant le chargement ; leurs vignettes et leurs
métadonnées sont conservées comme indices, pas comme preuve visuelle.

La correction issue de cette relecture est dans
`web/src/perspective-canvas.mjs` : la sélection des glyphes `- ~ = _` et leur
décalage de surface utilisent une phase temporelle commune dérivée de `wx` et
`wy`. Le mouvement de l'eau reste ainsi cohérent sans introduire de texture
raster ni modifier le plan logique.

Le contour sombre des glyphes des sprites low-poly a aussi ete renforce dans
le meme renderer. Il sert a separer le voyageur, les creatures et les props
du grain de prairie, en conservant leur palette propre plutot qu'en les
eclaircissant artificiellement.

## Terrain persistant, 7 novembre 2026

La relecture des captures `DfKvDLGOzm4-f0` et `DeUqed7xIoO-f0` a ete suivie
d'une comparaison du renderer en mouvement. L'ancien terrain echantillonnait
encore ses points depuis l'ecran ; plusieurs de ses hashes changeaient donc
avec la camera. Les marques ont ete remplacees par des caracteres persistants
dans le monde et des caches de texte transparents, avec reaction locale de
l'herbe. Les ombres et noms de lieux ont aussi retrouve leurs ancres en pixels.

La [methode et les mesures du 7 novembre](RENDER_WORLD_GROUND.md) distinguent
le gain mesure sur un trajet identique, les controles dans le vrai jeu et les
limites artistiques. La stabilite ne se deduit pas d'une luminance moyenne ou
d'une seule capture. Les silhouettes, la texture des batiments et le reflet
d'eau restent des ecarts visibles ; la passe ne demontre pas une egalite avec
les rendus de la reference.

## Correction du cadrage apres retour utilisateur, 7 novembre 2026

L'utilisateur a ensuite signale que la camera restait mal placee. Les vues
locales du village et des reflets ont ete relues : notre voyageur etait trop
haut dans le cadre et le champ tres large etirait le premier plan. L'ancien
recul et la hauteur ne correspondaient pas a l'axe optique choisi.

Le cadrage courant utilise une orbite coherente a 58 degres et une lentille
plus moderee. Le point suivi reste a 50 % de la largeur et 61 % de la hauteur,
ce qui ramene le corps pres du centre visuel. Ces valeurs sont une calibration
de Vaeloria, pas une mesure des parametres du renderer d'Ansenjeo. Les
variantes et les preuves sont dans `web/artifacts/camera-review-20261107/` et
`output/playwright/camera-*.png`. Le suivi a ete verifie en marchant, aux quatre
zooms et sur les formats bureau/mobile ; aucune approbation artistique de
l'utilisateur n'est encore declaree pour ce cadrage.
