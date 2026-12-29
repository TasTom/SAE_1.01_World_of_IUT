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
| `again` | refait le dernier coup donné, à cette part de ses dégâts (« Encore ! ») |
| `wax`, `full` | grandit de cette part à chaque tour où on ne la joue pas, `full` tours au plus (« Pleine lune ») |
| `counts` | force du coup selon le nombre de tours de suite où on la joue ; autre chose entre-temps, et l'on recompte (« Un, deux, trois ») |
| `pent` | force en plus pour chaque tour passé sans technique, cinq au plus (« Cri du cœur ») |
| `kept` | force en plus pour chaque fiole que l'on n'a pas bue dans le combat (« L'argenterie ») |
| `catch` | part de la force du coup qui revient au tour suivant, si l'on ne joue aucune technique ; sinon elle est perdue (« Aller-retour ») |
| `aboard` | force en plus pour chaque autre technique prête qui se repose (« En voiture ! ») |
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
| `copy` (Copie) | refait ce que vous avez fait au tour d'avant : technique, coup lourd ; coup simple, attaque ; garde ou fiole, soin | choisir votre tour en pensant au sien |
| `hang` (Étoile) | accroche une étoile au-dessus de vous ; elle tombe deux tours plus tard, en plus du geste de ce tour-là | garder ce tour-là : l'étoile lui revient |
| `hide` (Cachette) | ne frappe pas ; au tour suivant, son geste frappe une fois et demie plus fort | garder pendant la cachette : trouvé, son geste perd la moitié de sa force |
| `load` (Bagage) | ne frappe pas ; vous met une valise dans les bras, trois au plus : vos coups perdent 12 % par valise | garder : vous les lui rendez toutes, et chacune fait mal |
| `lull` (Berceuse) | ne frappe pas ; vous endort d'un cran, trois au plus : les coups reçus font 18 % de plus par cran | jouer une technique : elle réveille tout à fait |
| `rewind` (Rebours) | ne frappe pas ; reprend le tour d'avant : chacun retrouve la vie qu'il y a perdue | garder : ce qui est fait reste fait |
| `drape` (Housse) | ne frappe pas ; se glisse sous un drap, et le coup suivant ne fait que le tirer (les plaies et brûlures passent dessous) | prendre un petit coup pour tirer le drap |
| `guess` (Devinette) | ne frappe pas ; devine le genre de votre prochain geste d'après celui de ce tour : le même ne porte qu'à moitié | faire autre chose : le coup porte alors une fois et demie |
| `concede` (Bon perdant) | ne frappe pas et vous laisse gagner : au tour suivant vos coups portent une fois et demie, puis il reprend un tiers de ce qu'il a perdu | frapper fort et se mettre en garde au bon moment : la garde réduit de moitié ce qu'il reprend |
| `agree` (D'accord) | ne frappe pas et fait comme vous : rend une part de vos coups, se garde si vous vous gardez, se soigne sinon | frapper peu (garde, soin ou petit coup) ou préparer un coup à deux tours |
| `harden` (Il durcit) | ne frappe pas et durcit : un coup simple ne passe qu'au quart et revient dans le bras, une technique passe entière | frapper avec une technique, se garder ou se soigner |
| `ajar` (Il ouvre une porte) | ne frappe pas : la porte battante lui rend 4 % de sa vie à chaque tour | se garder, pour la lui claquer au nez |
| `brood` (Il ressasse) | ne frappe pas : son coup suivant porte en plus une part du coup que vous venez de donner | se garder (on s'excuse), ou frapper fort juste après |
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

## Gestes et coups critiques

- Tout coup direct a 5 % de chances d'être critique (×1,5). `combatAction(game, choix, { grade, roll })` : sans `roll`, jamais de critique.
- `TRIALS` (`web/src/trials.mjs`) donne à un sort une forme (`instant`, `hold`, `trace`, `beats`) et une difficulté de 1 à 3. Seulement un sort qui frappe, avec au moins 3 tours de repos.
- Le nombre écrit sur le bouton est celui d'un geste correct. Le geste et la chance multiplient tout le coup, y compris ce qu'il touche autour ; pas les ripostes, ni les brûlures.

« La devinette » (Hyacinthe, faiseuse de devinettes, à Va-Savoir) porte deux fois la première fois qu'on la pose dans un combat.

« La revanche » (Lisette, maîtresse de jeux, au Logis d'Ex-Aequo) ajoute à un coup ce que le tour d'avant vous a coûté, une fois et demie.

« Objection ! » (Maître Venance, avocat, au Logis de Va-Pour) est un coup de lame qui porte bien plus fort quand l'adversaire ne prépare pas une attaque simple.

« Trouver la veine » (Maître Gaspard, tailleur de pierre, à Rien-de-Grave) est un coup de lame qui porte 70 % plus fort tant que l'adversaire a plus de 80 % de sa vie.

« Claquer la porte » (Maître Roch, portier, à Courant-d'Air) est un coup de lame qui porte 80 % plus fort si vous étiez en garde au tour d'avant.

« Repasser à la craie » (Maîtresse Ursule, calligraphe, à Craie-Vive) est un coup de lame qui porte 30 % plus fort à sa deuxième reprise dans le même combat, puis 60 % plus fort ensuite.

« Couper la parole » (Maître Achille, avocat, à Entre-Nous) est un coup de lame qui porte 70 % plus fort quand l'adversaire ne prépare aucune attaque : il cherche ses mots, profitez-en.

« Faire l'appel » (Maîtresse Euphrasie, institutrice, à Chez-Truc) est un coup de lame qui porte un quart plus fort pour chaque autre technique déjà employée dans le même combat, quatre au plus.
