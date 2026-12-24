# Les îles et la Cour de Kovak

## Les îles

On y va par bateau, avec Marin, à Port-Lanterne. Chaque île est une zone d'un seul tenant, avec un
mécanisme à défaire avant son gardien, et la braise d'un Veilleur.

| Île | Identifiant | Niveau |
| --- | --- | --- |
| L'Île-Tortue | `isle.turtle` | 20 |
| L'Atoll des perles | `isle.atoll` | 26 |
| Les Dents de givre | `isle.ice` | 32 |
| L'Île aux épaves | `isle.wrecks` | 43 |
| L'Île du premier arbre | `isle.tree` | 52 |
| Le Fourneau | `isle.furnace` | 68 |
| L'Île maudite | `isle.cursed` | 79 |

Les six braises ouvrent la passe vers l'Île maudite. Celle-ci n'a pas de gardien : elle a une porte.

## La Cour

24 salles, `court.h1` à `court.h24`, du niveau 79 au niveau 194 (cinq niveaux par salle), puis le
puits, `court.well`, où l'on affronte Kovak au niveau 200. Chaque salle garde une chose que
quelqu'un ne voulait pas perdre ; le reflet d'un gardien connu y attend. Autour du
puits, sept braseros : chacun allumé affaiblit Kovak. Chaque pacte signé le renforce.

Chaque salle a ses murs, sa lumière, un morceau de sol de son pays et ses meubles : la table
`DRESS` de `court.mjs`, dans l'ordre des salles. La dernière est presque vide, exprès.

## Équilibre mesuré

Deux joueurs simulés : l'un ne fait que frapper et se soigner, l'autre lit les intentions et se
sert de ses techniques. Lancer `node artifacts/dev/balance-saga.mjs isles`, `court` ou `kovak`.

| Combat | Joueur simple | Joueur habile |
| --- | --- | --- |
| Gardiens des îles | 11 à 19 tours | 4 à 7 tours |
| Gardiens de la Cour | 12 à 22 tours | 7 à 9 tours |
| Kovak, aucun brasero | perd | gagne de peu |
| Kovak, sept braseros | gagne | gagne |

`tests/saga-balance.test.mjs` garde ces bornes pour la Cour. Ce sont des simulations : aucune
personne n'a encore joué cette partie du début à la fin.

## Ajouter une île

1. Un fichier dans `web/src/isles/`, bâti par `isle-builder.mjs`.
2. Son ambiance dans `src/gfx/biomes.mjs` et dans `src/music.mjs` (un test le vérifie).
3. Sa place dans `ISLES` de `world-map.mjs`.
4. `node artifacts/dev/check-new.mjs` puis les tests.
