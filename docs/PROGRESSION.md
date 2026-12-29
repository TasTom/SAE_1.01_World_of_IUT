# Progression, renom et son

## Niveaux

Niveau maximal 200. Il faut `25 × niveau × 1,05^(niveau − 1)` points d'expérience pour le suivant.
Un niveau rend toute la vie et toute la braise. Il donne aussi des points à placer dans
l'arbre de sa voie et ses affinités ([les voies](CLASSES.md)). Les techniques viennent en plus, de l'usage,
des maîtres et des gardiens ([techniques](TECHNIQUES.md)).

## Renom (touche K)

- **Exploits** : 96, en quinze familles, pour 2 810 points. En tête du panneau, les quatre plus
  proches d'être finis.
- **Titres** : huit, de « Quelqu'un de passage » à « Le Matin » (1 100 points). Chacun donne un
  petit avantage, et ces avantages s'ajoutent.
- **Chroniques** et **pactes** : voir [LORE](LORE.md).
- **Contrats** : trois avis par auberge, à la mesure du joueur, et une prime pour les trois.

Tout gain est annoncé quelques secondes en haut de l'écran, sans arrêter le jeu.
Données : `deeds.mjs`, `saga.mjs`, `bounties.mjs`. Écran : `renownPanel` dans `app.mjs`.

## Son (touche O : muet, doux, fort)

Rien n'est téléchargé : tout est calculé par le navigateur.

- `music.mjs` décide des notes : une gamme, un tempo et un fond (vent, mer, pluie, feu, grotte)
  par région, une version de combat, une de gardien, une de Kovak. Même lieu, mêmes notes.
- Depuis le 24 décembre 2026, la musique est orchestrale et enregistrée : `pieceOf` choisit la pièce, `Orchestra` la joue ; les notes calculées ne servent plus qu'en secours. Voir `web/tools/music/README.md`.
- Les bruitages et les ambiances sont aussi des enregistrements : `noises.mjs` dit quel son va avec quel geste, quel sol et quelle créature, `Noises` les joue ; les sons calculés ne servent plus qu'en secours. Voir `web/tools/sfx/README.md`.
- `audio.mjs` les joue, avec 15 bruitages (lame, étincelle, garde, coup reçu, victoire…).
- Le son commence à la première touche ou au premier clic, comme l'exigent les navigateurs, et se
  tait quand l'onglet est caché. Le volume est gardé hors des sauvegardes.
- Mesuré : crête à 0,83 au plus fort, donc sans saturation. **La qualité musicale reste à juger à
  l'oreille** ; elle n'a été vérifiée que par les notes et les niveaux.

## Rythme

Règles (22 décembre 2026, propositions à valider) :

- **Lieux dépassés** : un lieu donne toute son expérience jusqu'à un niveau au-dessus du
  sien, puis 20 % de moins par niveau, jamais moins de 20 % (`teachesAt`,
  `src/progression.mjs`). Les montants affichés sont les montants reçus. Les contrats,
  taillés pour le voyageur, ne baissent jamais.
- **Trois fioles par combat** (`FLASKS_PER_FIGHT`, `src/engine.mjs`).
- **Retremper** coûte beaucoup plus cher à haut niveau (`temperGold`).
- **La Cour** donne environ quatre niveaux et demi sur les cinq de chaque salle, dont un peu
  plus d'un demi-niveau pour la personne assise que l'on fait se lever (`src/table.mjs`). La
  Réserve ou les contrats donnent le reste : une descente toutes les une ou deux salles.

Mesuré par un joueur automatique qui respecte les vraies règles et fait toutes les quêtes :

```powershell
node tools/playtest/play-through.mjs plain
```

`plain` joue simplement, `wise` réfléchit deux tours à l'avance. On peut ajouter un lieu
d'arrêt (`fen`). `LOG=1` montre chaque combat important. `RHYTHM=1` compte, heure par heure,
ce qui arrive de nouveau, et liste les plus longues attentes.

Pour ne pas tout rejouer : `SAVE=partie.json AT=appel,act` garde l'état avant ces étapes, et
`LOAD=partie-act.json` repart de là. Mesure du 26 décembre 2026 (tout le jeu, 436 quêtes sur
436, niveau 200) : aucune défaite sur 2 236 combats, ni pour `wise` ni pour `novice`, en
difficulté Voyage. L'automate accorde les épreuves au lieu de les jouer.

| Mesure | Avant | Après |
|---|---|---|
| Niveau à l'entrée du niveau conseillé 28 / 52 / 71 | 35 / 62 / 80 | 32 / 56 / 75 |
| Or à la fin du jeu | 106 000 | 35 000 |
| Tours contre le gardien d'une salle de la Cour (prévoyant / simple, médiane selon la voie) | 4 à 6 / 6 à 13 | 6 à 7 / 9 à 15 avec le verre |
| Tours contre Kovak, braseros allumés | 5 et plus | 8 à 9 / 9 à 15 |
| Durée estimée | 19 h | 25 h, puis 22 h avec la grande table, puis 19 h (surtout un automate qui repasse moins souvent en ville), puis 17,8 à 19 h selon la voie |

Mesure du 27 décembre 2026 : `STORY=1` joue l'histoire droit au but (ni coffres ni quêtes
annexes), `STORY=2` l'histoire et ce qu'on croise, `MODE=epreuve` change la difficulté,
`WAY=braisier` choisit une voie. En Voyage, pour le joueur réfléchi, la vie restante médiane
aux gardiens de pays va d'environ 45 % (histoire) à 80 % (tout faire), et plus aucun combat
n'est perdu à partir de l'histoire ordinaire. Détail dans `PROJECT_MEMORY.md`.

Depuis le 27 décembre 2026, l'Épreuve monte encore à partir d'un adversaire de niveau 100
(jusqu'au niveau 120 : vie ×1,15 et attaque ×1,2 en plus). Voyage et Conte ne changent pas.

### Sous verre

Les 49 gardiens de la Cour (deux par salle, puis Kovak) sont sous verre (`GLASS` dans `src/court.mjs`,
`glassOf` dans `src/engine.mjs`) :

- un coup ne prend au plus qu'un huitième de leur vie (Conservateur), un dixième (reflet) ou un
  quatorzième (Kovak), et jamais moins que ce qu'il faut pour briser un écrasement ;
- chaque coup plus fort que cela fend le verre ; deux, trois ou quatre fentes le brisent ;
- brûlures, plaies, échos et renvois passent dessous ;
- à mi-vie, un reflet ou Kovak repasse sous un verre neuf, s'il était fendu.

Un joueur aux petits coups réguliers ne le sent pas : le verre ne règle que les très grands coups.
À partir de la septième salle, les gardiens ont aussi un peu plus de vie et de force à chaque salle.

Le joueur automatique va au bout avec les deux façons de jouer ; le prévoyant ne perd aucun combat,
le simple quatre en sept parties, aux niveaux 5 à 8. La durée est
celle d'un robot qui ne se perd jamais et lit vite. **Aucun humain n'a encore joué la
partie entière.**

### Les premiers niveaux

- Réglage demandé par l'utilisateur (23 décembre 2026) : adoucir le début. L'Ombre affamée, aux
  niveaux 5 à 8, était le seul adversaire qui batte encore le joueur automatique.
- Pourquoi elle gagnait : à deux, elles prenaient un quart de la vie à chaque tour. Le joueur
  simple se gardait sans arrêt, et le combat durait dix tours.
- L'Ombre frappe un peu moins fort, et gagne moins de force par niveau (`grow` dans `ENEMIES`).
  Avant le niveau 10, deux adversaires ensemble frappent à peine plus qu'un seul (`YOUNG` dans
  `web/src/packs.mjs`). La variante « ancien » a un peu moins de vie.
- Une défaite avant le niveau 10 ne coûte plus d'or (`GENTLE_UNTIL`) ; ensuite, 20 % comme avant.
  À tout niveau, elle dit ce qui aurait aidé le plus (`defeatLesson`), et rappelle que la
  difficulté se change dans l'Aide.
- Mesure : `node tools/playtest/play-through.mjs novice valombre` joue quelqu'un qui frappe, boit
  tard et ne se garde que d'un coup lourd annoncé. Valombre, avec chaque voie et sans voie : 4
  défaites en 7 parties avant, 0 après, pour lui comme pour le joueur simple. Combats finis sous
  30 % de vie, sur 294 : 12 puis 2 pour lui, 10 puis 0 pour l'autre.
- L'histoire entière du joueur simple : aucune défaite en sept parties, 17,8 à 18,5 h estimées.

## La Réserve

Sous le puits de Clairval, ouverte après l'épilogue des huit feux. Tine tient le comptoir.
Règles et textes : `src/reserve.mjs` ; déroulement : `src/reserve-play.mjs` ; mobilier :
`furnishReserve` dans `src/dungeons.mjs` ; tests : `tests/reserve.test.mjs`.

- 55 rayons, du niveau 30 au niveau 300, trois étages chacun, un gardien en bas.
- Chaque descente a une règle parmi huit (Rayon fragile, mercerie, papeterie...), annoncée
  avant de partir, et prend le décor et les créatures d'une région déjà visitée.
- Chaque descente rapporte un des 40 objets perdus, deux avec Gaspard le porteur, payé en
  or. Tous les dix objets rendus, un petit bonus définitif.
- Deux familles d'exploits. Elles sont en fin de liste : l'identifiant d'un exploit dépend
  de sa place.
