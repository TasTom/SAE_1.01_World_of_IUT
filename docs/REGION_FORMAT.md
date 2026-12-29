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

À partir du rang 16, une région couvre huit niveaux (`isGreat`, dans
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

- **Retour ailleurs** : `zone.back`, la case de la porte vers le village quand elle n'est pas au bord ouest.
- **Un geste qui copie** : `copy` dans `habits` ; **une étoile qui tombe deux tours plus tard** : `hang` ;
  **se cacher pour surgir** : `hide` ;
  **un bagage dans les bras** : `load` ;
  **une berceuse** : `lull` ;
  **un tour repris** : `rewind`.
  Voir [TECHNIQUES.md](TECHNIQUES.md).
- **Sol peint** : `strokes: n`, de larges coups de pinceau, à côté de `quilt`, `check` et `lines`.

L'expérience se répartit autrement : chapitres 40 %, quête principale 16 %, donjons 14 %.
Un test vérifie que l'histoire vaut exactement les huit niveaux.

## Ajouter une région

1. Écrire `web/src/regions/<id>.mjs` et le vérifier avec l'outil.
2. L'ajouter à `web/src/regions/index.mjs`.
3. Prendre le rang suivant et `since` = 10. Il n'en reste aucun sur la Terre sans nom : le rang 33 couvre les
   niveaux 191 à 199, et le niveau maximal est 200.
4. Lui donner sa place sur la carte du monde : voir [WORLD_MAP.md](WORLD_MAP.md).
5. Lancer `node --test tests/*.test.mjs` ; adapter les nombres de lieux fixes.

### Sur la Terre sans nom

`land: 'third'` sort la région des Confins : elle n'est ni sur leur route, ni dans leur compte, ni dans leur
fin (`THIRD_REGIONS`, dans `campaign-content.mjs`). On y vient de la première plage, une fois « La rue qui
flotte » finie (`large.greve.nord`, dans `large.mjs`). Chaque région s'ouvre
ensuite depuis la précédente : `zone.onward` (`at`, `land`, `to`, `name`, `after`) pose la porte vers la
suivante, fermée tant que `after` n'est pas rempli ; `land` est la case où l'on revient. `atlas.mjs`
(`thirdKnown`) la sort alors de la brume. Ajouter aussi sa ligne dans `AFTER` (`campaign.mjs`) : ce qu'on dit
une fois l'histoire finie.
Modèle : `mimic.mjs`. Ses décors (`straydoor`, `upturned`, `petalmill`, `lampflower`, `nostairs`,
`wrongmoon`) sont dans `gfx/nearly.mjs`, ses corps `coatrack` et `firsttry` dans `gfx/oddities.mjs`.

`lune.mjs` ajoute deux réglages : `look.sunless: 'stars'` (ni soleil ni lune, mais une clarté d'étoiles qui
laisse voir le pays) et `biome.sprig` (la teinte des touffes et des fleurs, quand le vert ferait des trous
noirs). Ses neuf décors sont dans `gfx/skyfall.mjs`, ses huit corps dans `gfx/oddities.mjs`.

`cache.mjs` ajoute `hedge: true` sur une crête (`ridges`) : la même bande, plantée au lieu d'être en pierre ;
et `skin` sur `barrier` et `passes` (`'sheet'` : un drap tendu). Ses décors sont dans `gfx/hideouts.mjs`, ses
corps dans `gfx/oddities.mjs`.

`quai.mjs` ajoute, dans `things`, `flat: true` (posé au sol, on marche dessus) et `row: [[x, y], [x, y], pas]`
(une file de pièces ; prendre une longueur multiple du pas, sinon il reste des trous). Rails, voitures,
sémaphores et bagages sont dans `gfx/railway.mjs`.

Les souvenirs de la Terre sans nom ont leurs propres étagères dans la petite maison (`THIRD_ROW` puis `FOURTH_ROW`,
dans `home.mjs`), huit places chacune : une seule est libre sur la seconde.

Le mobilier de chambre du Pays à voix basse (lit géant, mobile, veilleuses, tas d'oreillers, moulin emmitouflé) est
dans `gfx/bedroom.mjs`. Les sols très pâles deviennent gris sous l'éclairage du jeu : préférer des teintes franches
pour `cloth1` à `cloth4`.

Le Pays à reculons (`rebours.mjs`, mobilier dans `gfx/bakehouse.mjs`) montre qu'un sol bleu se lit comme de l'eau : garder
le bleu pour l'eau, et vérifier à l'écran le bourg, le hameau et l'entrée.

Le Pays pour plus tard (`housse.mjs`, mobilier dans `gfx/parlour.mjs`, corps dans `gfx/oddities.mjs`) ajoute l'habitude
`drape` : l'ennemi se glisse sous un drap au lieu de frapper, et le coup suivant ne fait que le tirer (les plaies
ouvertes continuent de saigner). Dans la scène, un drap le recouvre (`sheetLook`, `gfx/actors.mjs`). Avant de nommer
un habitant, lancer la liste des doublons : un prénom déjà pris ailleurs se remarque en jouant.

Le Pays qui sait tout (`savoir.mjs`, mobilier dans `gfx/scholar.mjs`) ajoute l'habitude `guess` : l'ennemi ne frappe
pas, il devine le genre du prochain geste (coup simple, technique, pause) à partir de celui qu'on vient de faire. Le
même geste ne porte qu'à moitié, un autre porte une fois et demie. La barrière du plateau a son propre aspect,
`slate` (un tableau noir, `gfx/actors.mjs`).

Le Pays où tout le monde gagne (`bravo.mjs`, mobilier dans `gfx/champions.mjs`) ajoute l'habitude `concede` : l'ennemi
ne frappe pas, il vous laisse gagner. Au tour suivant les coups portent une fois et demie, puis il reprend un tiers de
ce qu'il a perdu (jamais plus de 30 % de la vie du héros, moitié moins en garde). Barrière et passe en `ribbon` (un
ruban d'arrivée). Les peintures de sol de la carte (`GROUND`, `world-map.mjs`) reçoivent la position dans le
continent : pour dessiner autour du pays, partir de `LANDS.<id>.at`.

Le Pays où tout le monde est d'accord (`accord.mjs`, mobilier dans `gfx/assent.mjs`) ajoute l'habitude `agree` :
l'ennemi fait comme vous au lieu de frapper. Si vous frappez, il rend 30 % du coup (au plus 20 % de la vie du héros) ;
si vous vous gardez, il se garde aussi et le tour suivant les coups ne portent qu'à moitié ; si vous faites autre
chose, il se soigne d'un dixième. Aucun dégât n'est annoncé pour ce tour (`foeBlow`, `foesOf`). Barrière en `shutter`
(deux volets), passe en `crossing` (un pont).

Le Pays où rien ne casse (`coque.mjs`, mobilier dans `gfx/unbroken.mjs`) ajoute l'habitude `harden` : l'ennemi ne
frappe pas et durcit. Un coup simple ne passe qu'au quart et revient dans le bras (au plus 12 % de la vie du héros),
sauf si vous vous gardez ; une technique passe entière. Aucun dégât n'est annoncé pour ce tour. Barrière en `fluff`
(des matelas), passe en `crossing`. Les donjons ajoutent les mécanismes dessinés `nest` (un nid et sa poule) et
`egg` (un œuf sur son coussin).

Le Pays grand ouvert (`seuil.mjs`, mobilier dans `gfx/thresholds.mjs`) ajoute l'habitude `ajar` : l'ennemi ne
frappe pas et ouvre une porte derrière lui (`doorLook`, dans `gfx/actors.mjs`). Tant qu'elle bat, il reprend 4 % de
sa vie à chaque tour ; en garde, vous la lui claquez au nez (8 % de sa vie, sans l'achever). Les donjons ajoutent les
mécanismes dessinés `window`, `linen` et `latchdoor`.

Le Pays où rien ne s'efface (`craie.mjs`, mobilier dans `gfx/chalk.mjs`) ajoute l'habitude `brood` : l'ennemi ne
frappe pas, il ressasse le coup reçu et en rend une part avec son coup suivant (`battle.grudge`, au plus 18 % de la
vie du joueur). En garde, vous vous excusez et il n'a rien à retenir. Tant qu'il n'a pas oublié, un tableau de
comptes se dresse derrière lui (`tallyLook`, dans `gfx/actors.mjs`). Les donjons ajoutent les mécanismes dessinés
`deskslate`, `chalkline`, `copybook`, `stainpatch`, `washboard` et `sluice`.

Le Pays où l'on ne ment plus (`franc.mjs`, mobilier dans `gfx/frank.mjs`) ajoute l'habitude `candid` : l'ennemi vous
dit la vérité, et le coup fait d'autant plus mal que vous allez mal (la moitié d'un coup simple à pleine vie, puis de
plus en plus). Se soigner avant est la parade. Barrière en `mirrorwall`, passe en `crossing`. Les donjons ajoutent
les mécanismes dessinés `doorcurtain`, `wallglass`, `birdcage`, `sugarbin`, `pillmold`, `turbine` et `sugarsieve`.

Deux pièges rencontrés en l'écrivant : un libellé de quête déjà pris ailleurs fait échouer les tests, et un nom de
drapeau de technique déjà utilisé par une autre (`again` servait à « Encore ») change les deux à la fois.

Le Pays où l'on n'appelle personne (`appel.mjs`, mobilier dans `gfx/unnamed.mjs`) ajoute l'habitude `tip` :
l'ennemi ne frappe pas, mais vous laisse un mot sur le bout de la langue, et sans garde aucune technique ne vient
au tour suivant. Barrière en `sheetwall`, passe en `bridge`. Les donjons ajoutent les mécanismes dessinés
`countershutter`, `stamppad`, `ledgerbook`, `inkpot`, `bellrope`, `louvre` et `clapper`. La dernière quête de
récit donne un nom à la terre : le choix est lu par `thirdName` (`atlas.mjs`) pour l'atlas et le journal.

## Limites actuelles

- Tous les villages gardent la même ossature : deux maisons, un carrefour, un feu.
- Un arbre de plus de 6 cases ou une falaise de plus de 3 cache le héros qui
  passe derrière.
- Un gardien et deux sortes de créatures par région (quatre dans une grande région).
- Le donjon de la région a son propre fichier et son propre format : voir
  `docs/DUNGEON_FORMAT.md`. Seule l'abbaye reste écrite à part.

## Un récit de région (`tale`)

Une histoire facultative en plusieurs étapes. Modèle : `src/regions/peaks.mjs` ; contrôles : `tests/tales.test.mjs`.

- La région porte `tale: 'Nom du récit'` ; ses étapes sont des `errands` avec `tale: 1, 2...`, `share: 'tale'` et `requires`.
- `options` : une réponse fausse porte `wrong: 'texte'` et laisse la question ouverte. `line` et `prompt` acceptent une liste.
- `hears: { habitant: [lignes] }` : ce que disent les témoins, avec un besoin `event: 'hear:<quête>:<habitant>'`.
- `race: { steps, label, text }` : une chose qui ne peut pas attendre. Le but est un `signs` avec `race: '<quête>'` et `won: [lignes]` ; le besoin est `event: 'race:<quête>'`. Compter le chemin en escalier, et garder au moins 10 % de marge.
- `zone.duels` : une créature du récit (`foe`, `name`, `level`), présente quand `after` est vrai. `after: { asked: '<quête>' }` ou `{ slain: ['<créature>'] }`, aussi pour un `signs`.
- Dernière étape : `after` propre à chaque choix, et `echo: { habitant: { choix: [lignes] } }` pour ce que les autres en disent.

Ajouts du récit de la Côte (`src/regions/coast.mjs`) :

- `after: { read: ['<panneau>'] }` : apparaît quand un autre `signs` a été lu ; sert à faire une piste. Le panneau lu doit être un besoin `event: 'read:...'`.
- `brew: [{ prompt, options }]` : une chose faite en plusieurs gestes. Chaque option a `said` ; les mauvaises ont `wrong`, dit à la fin. On peut recommencer.
- `row: { order, wrong, lit, done }` : des `signs` à activer dans l'ordre (champ `row: '<quête>'`) ; le besoin est `event: 'row:<quête>'`.
- `swap: { start, end, things, deals, no }` : un troc en chaîne. Chaque habitant de `deals` a `wants`, `gives`, `ask`, `line` ; le besoin est `event: 'swap:<quête>'`.
- `race.stops: [panneaux]` : une course par étapes, `steps` pas pour chacune. Trop tard, on repart de la dernière étape atteinte. Chaque panneau porte `stop: '<quête>'` ; ajouter `idle`, `again`, `late`.
- `ends: '<habitant>'` : la quête se rend à un autre que celui qui l'a donnée.
- `people` accepte `after` et `gone` (même forme) : quelqu'un arrive, ou s'en va. `told: ['race:<quête>']` attend un événement déjà noté.
- Le greffier du Registre (`folk-tally`) n'a pas besoin de `gone` : `src/clerk.mjs` le fait partir dès qu'une étape qui a besoin de lui est prise dans une autre région, sauf si une étape reste ouverte ici.
- Chaque récit a sa page dans `web/src/registry.mjs`, avec une note en marge pour chaque choix. Un test le vérifie.
- `hold: 6, dawn: 'texte'` sur un `duels` : le combat est gagné si l'on tient ce nombre de tours, ou si l'on abat la créature.
- `look: 'steps' | 'boots' | 'lamp'` (avec `tint`) et `verb` sur un `signs` : autre chose qu'un poteau.
- `buried: '<quête>'` sur un `signs` (`look: 'buried'`, `verb: 'Creuser :'`) : une chose cachée, visible à moins de 2,3 pas. Une jauge « froid, tiède, chaud » s'affiche tant qu'il en reste une ; besoin `event: 'read:...'`. Espacer les cachettes de 30 pas, et dire la direction dans le rappel.
- `chose: { '<quête>': ['<choix>'] }` dans `after` ou `gone` : le lieu change selon la décision prise. Un `signs` accepte `gone`, et `wide` (demi-largeur) pour ne pas être traversé.
- `own: { key, pattern, element, bestiary }` sur un `duels` : une créature à elle seule, avec sa page de bestiaire. Lui donner un corps dans `gfx/species.mjs` et des coups dans `attacks.mjs`. `wait: [annonce, compte, dernier tour]` remplace les phrases du lever du jour de `hold`.
- La première étape peut attendre un service ordinaire (`requires: ['frost.pack']`), si le même habitant donne les deux.
- Garder libre la place des merveilles (`src/wonders.mjs`) : `check-region` ne la vérifie pas, les tests oui.

Ajouts du récit de la forêt (`src/regions/wild.mjs`) :

- `lead: { who, to, looks, label, text, first, near, whispers, caught, lost, done }` sur une étape : on conduit quelqu'un qui suit sans qu'on se retourne (`src/lead.mjs`). Besoin `event: 'lead:<quête>'`. Des gens avec `sight` (portée en pas) regardent passer ; vus trop souvent, on recommence.
- `during: '<quête>'` dans `after` ou `gone` : seulement pendant cette étape. `says` sur un `duels` : ce que la créature dit, tour après tour.
- `people` accepte `like` (habillé comme un autre), `size` (0.72 : un enfant) et `beast` (corps d'une créature de `gfx/species.mjs`).

### Ce qu'un récit apporte hors de son fichier

Pour les neuf dernières régions, tout tient dans des fichiers à leur nom. Les fichiers communs les lisent seuls.

- `src/tales/<id>.mjs`, sans import : `page` (Registre), `item` et `drawing` (talisman de la fin), `rumor`, `foe` (coups et voix de la créature).
- `src/gfx/tales/<id>.mjs` : `looks` (objets posés sur la route), `charm` (à la hanche), `species` (corps de la créature).
- `src/ordeals/<id>.mjs`, sans import : l'épreuve jouée. `begin`, `touch`, `choose`, et si besoin `step`, `hud`, `entities`, `valid`. L'état est du JSON simple, gardé dans `townQuests.trial`. Une réponse est `{ text, choices, log, done, over }`.
- L'étape porte `trial: { label, text }` et le besoin `event: 'trial:<quête>'` ; ses panneaux portent `trial: '<quête>'`.
- `tests/ordeal-<id>.test.mjs` joue l'épreuve pour de vrai. `tests/tale-looks.test.mjs` vérifie que tout se dessine.

### Un récit sans région

L'acte du Registre (`src/act.mjs`) est rangé dans `TALES` sous la clé `act`, sans région : `src/tales/act.mjs` porte donc `errand` (dernière étape) et `town`.

- `over: true` sur une étape : elle ne s'ouvre qu'après la fin de la grande histoire.
- `after` et `gone` acceptent aussi `over`, `finished: ['<quête>']` (terminées) et `trying: '<quête>'` (épreuve en cours).
- `opens: ['window']` sur une option : des travaux faits dans la petite maison.
- `done: '<quête>'` sur une note du Registre : elle attend cette quête.
- Sur un lieu : `overview: 31` recule la caméra et la garde au milieu, pour voir deux rives à la fois ; `plain: true` ne laisse pousser que ce qui arrête.

### Une quête de continent

« Les deux noces » (`src/noces.mjs`) traverse neuf régions. Elle est rangée dans `TALES` sous la clé `noce`, avec `road: true` : pas de région, pas de page du Registre.

- Le fichier garde tout : `NOCE_QUESTS` (les étapes), `layNoce(WORLD)` (qui pose gens, objets et créatures dans les lieux existants), un lieu à elle et ses deux créatures. `src/tales/noce.mjs`, `src/gfx/tales/noce.mjs` et `src/ordeals/noce.mjs` suivent le format des récits.
- `share: 'road'` sur une étape : sa part d'expérience, plus petite que celle d'un récit, car elle s'ajoute aux régions traversées.
- `where: 'texte'` : où l'on est attendu. Le journal le montre entre deux étapes (`noceNext`).
- `recall: [{ when, text }]` sur une personne ou une étape : une phrase de plus si `when` est vrai (même forme que `after`). C'est ainsi que l'on se souvient d'un choix fait trois régions plus tôt.
- `then: [{ when, text }]` sur une étape : ce qui s'ajoute après la réponse choisie.
- `people` dans `src/gfx/tales/<id>.mjs` : couleurs et accessoires de ceux qui voyagent. `like: 'blandine'` les habille pareil partout.
- `passing: true` sur quelqu'un : il marche et ne se laisse pas aborder.
- Une même personne peut figurer plusieurs fois dans un lieu, avec des `after` et `gone` qui s'excluent.
- Vérifier les places libres : `tests/ordeal-noce.test.mjs` contrôle qu'elles sont accessibles et à deux pas de tout le reste.
- Les quatre grandes quêtes : `noces.mjs`, `confins.mjs`, `large.mjs`, puis `fete.mjs` (la Terre sans nom). Chacune a aussi ses trois fichiers dans `tales/`, `gfx/tales/` et `ordeals/`.
- Une personne peut être une pièce d'une épreuve : `trial: '<quête>'` sur elle envoie la conversation à `rules.touch`, comme pour un objet.
- L'objet d'un récit (`item.id`) doit être un nom neuf : sinon il remplace celui qui existe déjà.
- Les îles n'ont pas de région : l'expérience des étapes de « La rue qui flotte » est écrite dans `large.mjs` (`LEVELS`, `pay`).

### Une quête de confrérie

Les quatre quêtes de l'auberge (`src/orders/tales-*.mjs`, voir `docs/ORDERS.md`) ajoutent quelques clés :

- `order: { id, rank }` sur une étape : réservée à une maison, à partir d'un rang. `oneOf: ['<quête>', ...]` : une seule de ces quêtes suffit pour l'ouvrir.
- `not: { ... }` dans `after` ou `gone` : la condition inverse (même forme).
- `measured: true` sur une créature : elle a le niveau du voyageur, 12 au moins.
- Sur une salle : `cabin: true` (sa propre taille), `cloths: [[r, v, b], [r, v, b]]` (couleurs du tapis).

### Une histoire de compagnon

Les six histoires (`src/mates/`, voir `docs/COMPANIONS.md`) ajoutent :

- `mate: { id, rank }` sur une étape : proposée par ce compagnon, à partir d'une confiance. Son `giver` est `route.<id>`, et se trouve là où il marche.
- `along: true` sur une étape : la réponse se donne à deux, le compagnon présent.
- Une créature « à la mesure » descend jusqu'au niveau du voyageur ; ses points de vie ont un plancher (`enemyFor`, `src/engine.mjs`).
