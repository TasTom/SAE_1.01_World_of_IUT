# Équipement

Cinq places : arme, armure, deux anneaux, un talisman. Aucune n'est réservée à une voie. Tout ce qui est porté se voit sur le personnage (`web/src/gfx/outfits.mjs`, voir [les voies](CLASSES.md)). Un compagnon s'y ajoute : une bête perdue ramenée chez elle (`web/src/strays.mjs`), une seule à la fois, avec un petit effet.

- `web/src/gear.mjs` : les anneaux et talismans (`TRINKETS`), tous les effets (`TRAITS`)
  et leur texte. Un effet absent de `TRAITS` n'existe pas.
- `web/src/engine.mjs` : `perks(game)` additionne les effets portés ; `stats` et le combat s'en servent.
- `web/src/lairs/*.mjs` : `prize.trait`, l'effet de l'arme ou de l'armure du gardien.
- Effet `luck` : chances de coup critique en plus, pour toutes les attaques. Les objets du Ciel par terre le portent.
- Effet `den` : tous les tant de tours, aucun coup n'atteint le porteur. C'est la panoplie du Grand Cache-cache.
- Effet `late` : une part de chaque coup reçu arrive un tour plus tard, et une garde l'annule. C'est la panoplie du Long Au revoir.
- Effet `hush` : après un tour sans technique, les coups reçus sont moins forts. C'est la panoplie du Pays à voix basse.
- Effet `retake` : en gardant, on reprend une part de ce que le tour d'avant a coûté. C'est la panoplie du Pays à reculons.
- Effet `mint` : tant qu'aucun coup n'a touché le porteur dans le combat, ses coups sont plus forts. C'est la panoplie du Pays pour plus tard.
- Effet `varied` : quand le geste du tour n'est pas du même genre que le précédent, les coups sont plus forts. C'est la panoplie du Pays qui sait tout.
- Effet `lead` : tant que le porteur a une plus grande part de sa vie que l'adversaire de la sienne, ses coups sont plus forts. C'est la panoplie du Pays où tout le monde gagne.
- Effet `insist` : quand le porteur refait le même genre de geste qu'au tour d'avant (coup simple, technique, pause), ses coups sont plus forts. C'est la panoplie du Pays où tout le monde est d'accord.
- Effet `crack` : chaque coup qui porte retire en plus une petite part de ce qu'il reste à chaque adversaire touché, sans jamais l'achever. C'est la panoplie du Pays où rien ne casse.
- Effet `brim` : tant que l'aura est au moins aux trois quarts pleine, les coups portent plus fort. C'est la panoplie du Pays grand ouvert.
- Effet `learnt` : chaque garde vous reste ; les coups reçus baissent de 5 % jusqu'à la fin du combat, quatre fois au plus. C'est la panoplie du Pays où rien ne s'efface.
- Effet `forewarned` : quand l'adversaire annonce un coup lourd, un élan ou un écrasement, vos coups portent un quart plus fort. C'est la panoplie du Pays où l'on ne ment plus.
- Effet `aloud` : l'attaque « bout de la langue » ne vous prive jamais de vos techniques. C'est la panoplie du Pays où l'on n'appelle personne.

## Où on les trouve

| `from` | Source |
|---|---|
| `{ chest }` | un coffre précis ; l'objet s'ajoute à son contenu |
| `{ market }` | le marché d'une région, `60 + 45 x rang` or |
| `{ depths: true }` | la fin d'une expédition ; une trouvaille non possédée à chaque fois |
| `{ craft: région }` | un chef-d'œuvre, fabriqué à l'établi de cette région |
| `{ delve: région }` | la fin d'une expédition dans les profondeurs de cette région, avant les précédentes |

Les objets de même origine forment des [panoplies](SETS.md).

Une trouvaille se porte d'elle-même si une place est libre et si elle n'enlève rien.

Trois effets répondent aux gestes des grandes régions : `loose` (rien ne peut être cousu),
`dry` (rien ne peut être raturé), `brace` (écrasements adoucis).

## Retremper

Un atelier amène l'arme ou l'armure **portée**, si elle a un effet ou appartient à une panoplie, à la force de ce
qu'il fabrique lui-même (`forgedPower`), pour 4 ressources et le prix de la forge. Le
rang atteint est gardé dans `tempers`. Avec le niveau du pays en Forge ou en Couture, l'atelier va
un cran plus loin ([les métiers](TRADES.md)). Un objet aimé peut donc suivre tout le voyage.

## Ajouter un objet

1. Une ligne dans `TRINKETS` : textes en français accentué (dessins et cartes en ASCII), un ou deux effets.
2. Un effet nouveau : son texte dans `TRAITS`, puis son application dans `engine.mjs`.
3. Son dessin dans `web/src/item-art.mjs` : 4 à 6 lignes de 12 caractères au plus,
   une couleur de base et des couleurs par caractère. Les encres sont les classes
   `.ink-*` de `web/game.css`. Aucun dessin ne sert deux fois ; un test le vérifie.
4. Ce que l'on en voit sur le personnage, dans `web/src/gfx/outfits.mjs` ; pour une arme, son geste et son élément
   dans `ARM_OF` (`web/src/elements.mjs`). Un test le vérifie.
5. `node --test tests/*.test.mjs` depuis `web/`.

## Difficulté

`web/src/difficulty.mjs` : Conte, Voyage (par défaut, la référence de tous les réglages)
et Épreuve. Seuls la vie, l'attaque et l'or des adversaires changent, plus une rage à
mi-vie pour chaque gardien en Épreuve. L'expérience ne change jamais.

## Équilibre

- Les effets sont surtout des pourcentages, pour rester utiles jusqu'au niveau 200.
- Le prix des gestes suit l'aura du voyageur sans ses bijoux (`stats().ember`).
- La campagne doit rester faisable **sans aucun bijou**. En simulation, un joueur simple
  met 9 à 10 tours par gardien sans rien, 7 à 8 bien équipé.

Les trois tenues de confrérie (`ordre.rendeur`, `ordre.gardeur`, `ordre.souffleur`) s'obtiennent au rang 5 et sont coupées au niveau du voyageur, comme celles des fêtes (`docs/ORDERS.md`).
