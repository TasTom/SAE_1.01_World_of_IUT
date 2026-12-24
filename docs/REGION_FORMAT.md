# Format d'une région

Une région tient dans **un fichier** de `web/src/regions/`. C'est une donnée pure :
pas de code, pas d'import. `web/src/zone-builder.mjs` en fait une grande zone
continue. Les quinze régions du jeu l'utilisent : `fen.mjs` (marais), `peaks.mjs`
(falaises), `coast.mjs` (mer et navires), `dunes.mjs`, `frost.mjs` (lac gelé),
`wild.mjs` (forêt et plates-formes), `ash.mjs` (lave), `veil.mjs` (îles et
ponts), `moor.mjs` (pierres levées), et six régions **entières**, village
compris : `gold.mjs` (champs et moulins), `bone.mjs` (ossements),
`spore.mjs` (sous la montagne), `rust.mjs` (automne), `reef.mjs` (fond de mer à
sec), `hour.mjs` (ville arrêtée).

```powershell
node tools/check-region.mjs fen
```

L'outil dit pourquoi un fichier est refusé, puis dessine la carte.

## Contenu

`story` : identité et histoire (`id`, `name`, `town`, `theme`, `rank`, lieux,
gardien, mystère, choix…). `rank` fixe les niveaux (rang 1 = 10 à 13, trois par
rang) et la force des monstres.

`zone` : le terrain.

| Champ | Rôle |
|---|---|
| `since` | version de sauvegarde qui apporte la zone : une de plus que la plus haute déjà utilisée |
| `size` | `[largeur, hauteur]` en cases |
| `entry` | case d'arrivée depuis le village ; le retour est sur le bord gauche |
| `parts` | lieux nommés : `name`, `levels` (conseil affiché), `box [x, y, l, h]` (sauf la dernière), `ground` (deux sols), `growth` (`kinds`, `thickets`, `lone`), `was` et `arrive` (anciennes sauvegardes ; absents d'une région neuve) |
| `ponds`, `channels`, `pools` | mares `[x, y, rayon]`, chenaux le long d'une ligne, mares dispersées dans une boîte |
| `liquid` | `'water'` (par défaut) ou `'lava'` ; sur la lave, les chemins deviennent des chaussées de pierre |
| `seas`, `isles` | grandes étendues `[x, y, l, h]` et îles `[x, y, rayon]` qui en sortent |
| `basins` | bassins `[x, y, l, h]`, remplis après les murs |
| `frozen` | glace où l'on marche, `[x, y, rayon]` |
| `decks` | planchers ovales `[x, y, rayon x, rayon y]` : ponts de navire, plates-formes |
| `ways` | chemins en ligne brisée ; sur l'eau ils deviennent des ponts, et percent les murs |
| `walls` | enceintes de pierre : `box`, `gaps`, `floor` |
| `ridges` | falaises de rochers le long d'une ligne ; les chemins y ouvrent des passes ; `height` (1 par défaut, 0.42 pour un muret de terrasse) |
| `cragPlant` | plante accrochée aux falaises (`'pine'` par défaut) |
| `fields` | champs de blé `[x, y, l, h]`, hors des chemins et des murs |
| `monuments` | objets posés : `model` (un nom ou une liste), `at` (cases) ou `ring` (`at`, `radius`, `count`), `blocks [l, h]` (cases bloquées), `wide`, `tall`, `deep`, `paint` (couleur de la région), `giant`, `turn` (quarts de tour), `light` (couleur de lumière). Ignorés s'ils tombent sur un chemin. Modèles construits sur place : `mill`, `scarecrow`, `glowcap`, `rib`, `coral`, `conch`, `anchor`, `lamp`, `clocktower`. `human` pose un passant figé : habits, pose et direction tirés au sort |
| `visits` | rare : ancien écran → événement, pour une quête qui demandait de le visiter |
| `clearings` | cercles sans arbres |
| `places` | emplacements des pièces de l'histoire |
| `creatures` | monstres facultatifs `[x, y, niveau]`, peu récompensés |
| `camps`, `chests`, `signs`, `people`, `lights` | feux, coffres, bornes, habitants, lumières |
| `barrier` | grille (`id`, `x` ou `y`, `from`, `to`) sur une colonne ou une ligne de cases, levée quand le mystère est résolu |

`errands` : petites quêtes (`giver`, `needs` : `slain`, `looted`, `event`, `item` ;
`reward`). L'expérience est calculée d'après la région.

## Région neuve : tout dans le fichier

Une région qui possède une section `town` n'a besoin d'aucune autre table. Ses
sections supplémentaires, avec `gold.mjs` comme modèle :

| Section | Rôle |
|---|---|
| `look` | `biome` (couleurs, arbres, petites plantes, air, brume ; `low` : plante basse du bord sud), `foes` (deux) et `boss` : `model` (`wolf`, `bat`, `skeleton`, `dragon`), `body` (créature de `beasts.mjs`) ou `human`, `tall`, `tint` ; `sunless: true` pour un lieu sous terre |
| `bestiary` | `foes` (deux) et `boss` : `[texte, conseil, faiblesse]` |
| `delve` | les profondeurs : `theme` (sols, motif, six noms de salles), `altar`, `trap`, `echo` (deux lignes chacun) |
| `town` | `ground`, `halls` (couleurs des salles), `patches` `[x, y, rayon x, rayon y, sol, bloquant ?]`, `trees` `[x, y, sorte]`, `monuments`, `folk` (deux habitants, `at`), `inn`, `workshop` (`notice`, `keeper`, `service`), `rumors` |

La petite quête du village est la première d'`errands`, avec
`town: '<id>.town'` et `giver: '<id>.town.folk0'` ou `folk1`. Un service
d'atelier ne donne pas plus de 4 points. Un arbre ou une mare posé sur un passage
du village est refusé.

Clés facultatives de `biome` :

- `leaves` : liste de couleurs de feuillage ; elles remplacent le vert des arbres.
- `corals` : couleurs des coraux (arbre `coral`) ; le combat se joue sur du sable.
- `street` : modèles de maisons placés derrière les combats, à la place des arbres.
- `air` : entre autres `leaves` (feuilles qui tombent), `bubbles`, `still` (pluie
  immobile).

La route s'ouvre d'elle-même au **Relais des Confins** (huit places au plus, six
prises).

## Grande région

Du rang 16 au rang 18, une région couvre huit niveaux (`isGreat`, dans
`web/src/region-balance.mjs`). Modèles : `quilt.mjs`, `ink.mjs`, `feast.mjs`.

- **Quatre sortes de créatures** : `foes`, `look.foes` et `bestiary.foes` en ont quatre ;
  `habits` donne leur rythme (`foes`, `boss`).
- **Un passage** : `zone.passes`, une barrière qui s'ouvre quand le gardien du premier
  donjon tombe (`after: 'lair.boss'`). Le hameau et le second donjon sont derrière.
- **Un hameau** : `hamlet` (taille, sol, chemins, maisons, feu, trois habitants, maître).
  Seule la première maison s'ouvre. Sa porte dans la zone est `zone.hamlet`.
- **Deux donjons** : voir [DUNGEON_FORMAT.md](DUNGEON_FORMAT.md).
- **Des chapitres** : quatre demandes d'`errands` avec `chapter: 1` à `4`,
  `share: 'chapter'` et `requires` (les demandes à finir avant). La quête principale
  attend la fin du quatrième. Une demande peut être tenue par un habitant de la zone
  (`town: '<id>.wild'`) ou du hameau (`'<id>.hamlet'`).
- **Sols tissés**, pour une partie de zone (`parts`) ou un hameau (`cloth`) :
  `quilt: [largeur, hauteur]` (pièces cousues), `check: n` (carreaux), `lines: n` (page
  écrite), avec les couleurs dans `ground`. `zone.dishes` : assiettes `[x, y, rayon]`.
- **Décor des combats** : `look.biome.set`, avec `cloth` (le sol tissé) et `things`
  (`[objet, x, z, { tall, wide, paint }]`), choisis parmi `GREAT_THINGS`
  (`web/src/gfx/world-scene.mjs`).

L'expérience se répartit autrement : chapitres 40 %, quête principale 16 %, donjons 14 %.
Un test vérifie que l'histoire vaut exactement les huit niveaux.

## Ajouter une région

1. Écrire `web/src/regions/<id>.mjs` et le vérifier avec l'outil.
2. L'ajouter à `web/src/regions/index.mjs`.
3. Prendre le rang suivant (19 = après le niveau 79) et `since` = 10.
4. Lui donner sa place sur la carte du monde : voir [WORLD_MAP.md](WORLD_MAP.md).
5. Lancer `node --test tests/*.test.mjs` ; adapter les nombres de lieux fixes.

## Limites actuelles

- Tous les villages gardent la même ossature : deux maisons, un carrefour, un feu.
- Un arbre de plus de 6 cases ou une falaise de plus de 3 cache le héros qui
  passe derrière.
- Un gardien et deux sortes de créatures par région (quatre dans une grande région).
- Le donjon de la région a son propre fichier et son propre format : voir
  `docs/DUNGEON_FORMAT.md`. Seule l'abbaye reste écrite à part.
