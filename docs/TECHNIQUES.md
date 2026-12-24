# Techniques de combat

Fichier unique : `web/src/techniques.mjs` (données et petites fonctions) ; les règles
sont jouées par `web/src/engine.mjs`. Les techniques sont ouvertes à toutes les voies ; les sorts
de voie, eux, sont dans `web/src/paths.mjs` ([les voies](CLASSES.md)) et suivent les mêmes règles.

## Règles

- **Apprendre** : `learn` vaut `practice` (école et nombre d'usages), `master` (salle et
  prix) ou `foe` (identifiant du gardien à battre). Ce qui est connu est recalculé
  depuis la partie ; seules les leçons achetées sont enregistrées.
- **Emporter** : quatre au plus, huit avec une voie (sorts compris), à moins de quatre pas d'un feu ou d'un aubergiste.
  Une technique apprise prend d'elle-même une place libre.
- **Coût** : `share`, part de la braise maximale (jamais moins de 2).
- **Repos** : `rest`, nombre de tours avant de pouvoir la reprendre. Au-delà de 20, une
  fois par combat.
- **Rangs** : à 20 usages le coût baisse d'un quart ; à 80 le repos perd un tour.
- Une technique compte comme un usage de son école (`blade`, `ember`, `guard`).
- **Portée** : une cible, sauf `wide` (tout le groupe, à cette part des dégâts sur les voisins).
  `past` passe derrière un garde du corps. Voir [les groupes](GROUPS.md).

## Effets

| Champ | Effet |
|---|---|
| `blade`, `ember` | force du coup ; 1 = un coup de lame ou une étincelle |
| `bleed`, `burn`, `spores` | tours de dégâts, celui en cours compris |
| `needs`, `spends` | exige une plaie, puis la consomme ; force gagnée par tour restant |
| `ifBurn`, `perWoe`, `despair` | plus fort si la cible brûle, par mal subi, par vie perdue |
| `breaks` | interrompt une régénération et multiplie le coup |
| `guard`, `riposte`, `mirror` | part du coup encaissée, coup rendu |
| `wall`, `weaken`, `chill`, `might`, `sight` | tours d'effet, celui en cours compris |
| `aim` | multiplie le prochain coup |
| `echo` | part du coup qui retombe au tour suivant |
| `plant`, `delay` | force d'une braise qui éclate plus tard, et dans combien de tours |
| `shield` | dégâts encaissés à votre place, en part de la vie maximale |
| `balm` | tours pendant lesquels 6 % de la vie revient |
| `replay` | rejoue la dernière technique, même au repos (sauf celles qui volent un tour) |
| `taunt` | le prochain coup adverse sera lourd, et l'intention l'annonce |
| `season` | force du coup selon le tour, en boucle |
| `all` | dépense toute la braise ; force gagnée selon ce qu'il en reste |
| `bill` | rend cette part des dégâts reçus depuis le dernier règlement |
| `patch` | rend cette part du dernier coup reçu |
| `free` | la technique suivante ne coûte rien et revient aussitôt |
| `bite` | dégâts ajoutés, en part de la vie qui reste à la cible |
| `closes` | multiplie le coup sous trois dixièmes de vie adverse |
| `stun`, `veil` | l'adversaire perd son tour ; son coup passe à côté |
| `heal`, `mana`, `drinks`, `pays`, `cleanse`, `refresh` | vie, braise, vol de vie, prix en vie, purge, repos remis à zéro |

Chaque région a son maître, le plus souvent l'artisan de l'atelier.

## Gestes des adversaires des grandes régions

| Geste | Effet | Réponse |
|---|---|---|
| `bind` (Couture) | coud pendant deux tours la première technique prête | la jouer avant |
| `erase` (Rature) | efface remparts, serments et préparations, puis frappe | ne rien poser juste avant |
| `gather` puis `crush` (Élan, Écrasement) | un tour sans frapper, puis le triple | garder, ou infliger les dégâts annoncés |

L'intention affichée dit toujours ce qui vient. `loose`, `dry` et `brace` en protègent
(voir [EQUIPMENT.md](EQUIPMENT.md)).

## En ajouter une

1. Ajouter l'entrée dans `TECHNIQUES` : textes en français accentué ; `lesson` pour un maître.
2. Sans dégâts, ajouter deux mots dans `SHORT` (`web/src/app.mjs`).
3. Lancer `node --test tests/*.test.mjs` depuis `web/`.

## Équilibre

Les gardiens doivent rester battables **sans aucune technique** : c'est le plancher.
Avec des techniques bien jouées, un gardien tombe en 6 tours environ contre 9 sans.
`keeperCasts` (`web/src/region-balance.mjs`) règle l'endurance des gardiens.
