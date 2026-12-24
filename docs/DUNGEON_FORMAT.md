# Format d'un donjon

Un donjon écrit à la main tient dans un seul fichier : `web/src/lairs/<région>.mjs`.
C'est de la donnée pure, sans code. `web/src/lair-builder.mjs` en tire la carte,
les créatures, les mécanismes et le butin. Le fichier de la région l'importe
(`import lair from '../lairs/<région>.mjs'`) et le place dans son export (`lair,`).

Vérifier un donjon et dessiner sa carte :

```powershell
node tools/check-lair.mjs fen
```

`--court` n'affiche que le bilan. L'outil essaie les mécanismes dans tous les
ordres : il signale ce qui reste hors d'atteinte, un ordre de jeu qui bloquerait
le voyageur, ou un gardien accessible sans rien ouvrir.

## Lieu

| Champ | Rôle |
|---|---|
| `name`, `subtitle`, `size` | nom, sous-titre, largeur et hauteur en cases |
| `door` | case de l'entrée **dans la zone** ; il faut 7 cases libres de large et 5 de haut |
| `sign` | panneau à côté de la porte |
| `out`, `entry`, `exit` | retour vers la zone, arrivée, sortie ouverte par la mort du gardien |
| `walls`, `floor`, `tone`, `light` | `block`, `rock` ou `wood` ; sol ; couleurs ; lumière des torches |
| `soft` | bords du sol irréguliers (d'office avec `rock`) |

## Forme

`rooms` (salles nommées), `halls` (couloirs), `partitions`, `pools`, `floors`,
`runners`, `columns`, `monuments`, `torches`. Une forme est une boîte `[x, y, l, h]`
ou une grotte `{ round: [x, y, rx, ry] }` au bord irrégulier (`even: true` pour un
bord net). Un couloir peut aussi suivre des points : `{ width, points }`.

## Mécanismes (`devices`)

| `kind` | Effet |
|---|---|
| (aucun) | sert une fois |
| `toggle` | s'allume et s'éteint ; `drives` fait partager un même état à plusieurs commandes |
| `order` | à toucher dans l'ordre de `step`, au sein d'un `group` ; une erreur remet tout à zéro |
| `flame` | un seul allumé à la fois dans le `group` ; `drives` permet de l'allumer depuis un autre endroit |
| `riddle` | question à choix ; se tromper n'ouvre rien et ne punit pas |

`weakens: true` affaiblit le gardien : c'est toujours facultatif. `skin` choisit
l'apparence (`DEVICE_SKINS` dans `web/src/gfx/actors.mjs`).

## Barrières et passages

- `gates` : `box`, `skin` (`GATE_LOOKS`), `text`, et `when` ; sans `when`, il faut la clé.
- `passages` : miroirs (`mirror`), chutes (`pit`) ou bulles (`bubble`), dans la même carte.
- `when` accepte `done` (mécanismes activés), `set` (états exacts), `slain` et `has`.

## Rencontres et butin

- `foes` : `[x, y, créature, niveaux en plus]`, facultatives.
- `warden` et `boss` : `pattern`, `rage` (le gardien change de rythme à mi-vie),
  `look`, `bestiary` (texte, conseil, faiblesse) et `fall` (texte de fin).
- `prize` : arme ou armure du gardien, aussi forte que celle de la région suivante, avec son effet propre dans `trait` (liste dans [EQUIPMENT.md](EQUIPMENT.md)).
- `chests`, `camps`, `signs`, puis `steps` : les objectifs affichés, dans l'ordre.

Niveaux, vie, expérience et or se calculent à partir du rang de la région. Le
donjon vise la fin de la région et un peu plus.

## Quête (`quest`)

Un habitant de la ville de la région envoie dans le donjon. Il faut un habitant
qui n'a pas déjà une demande (sauf dans une grande région, où il peut tenir un chapitre avant).

- `giver` (`folk0` ou `folk1`), `name`, `offer`, `reminder`, `after`.
- `needs` : `take` (coffre, objet ou mécanisme, un seul ou une liste), `read`
  (écrit du donjon) ou `slain`, avec un `label`. Le gardien s'ajoute tout seul.
- Fin : `complete` (texte), ou `prompt` et `options`. Une option a un `value`, un
  `label`, une `line` et `give` : `remede`, `matiere` ou `or`.
- `keepsakes` : objets personnels à ramasser dans le donjon (`id`, `at`, `name`, `text`).

`offer` et `reminder` doivent nommer le lieu de la porte : un test le vérifie. Un
donjon terminé avant d'avoir accepté la quête compte quand même. L'identifiant est
`<région>.lair.quest`, et la récompense suit le rang de la région.

## Second donjon d'une grande région

Le fichier est exporté dans la section `lair2` de la région, avec `part: 'lair2'`. Ses
identifiants commencent alors par `<région>.lair2.`. Sa quête se donne au hameau :
`place: 'hamlet'` et `giver: 'folk2'`. Le premier donjon vise le milieu de la région et sa
récompense vaut un demi-rang ; le second vise la fin, et sa récompense vaut l'atelier de
la région suivante. Vérifier avec `node tools/check-lair.mjs quilt2`.

Le test `web/tests/lairs.test.mjs` joue chaque donjon de la porte à la sortie : ajouter
l'ordre des gestes dans `SOLUTIONS`.

## Identifiants

Tout reçoit le préfixe `<région>.lair.`. Ces identifiants vont dans les
sauvegardes : ne pas renommer un élément déjà publié. Déplacer une porte de zone
demande de relancer `tools/check-region.mjs`.

## Limites actuelles

- Un donjon est une seule carte ; pas d'étages.
- Deux donjons au plus par région.
- Il se fait une fois : gardien, coffres et mécanismes ne reviennent pas.
- L'abbaye de Cendre reste écrite à part (`web/src/abbey-dungeon.mjs`).
