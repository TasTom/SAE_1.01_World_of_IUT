# Le grand plan de Kavok World

Proposition du 24 décembre 2026, à valider. Objectif confirmé par l'utilisateur : un jeu aussi grand
que Dofus, voire plus, avec une histoire au moins aussi étoffée. **Ce document raconte la fin.**

## Où l'on en est

307 lieux, 436 quêtes, 33 régions, 548 créatures, 402 objets, environ 266 000 mots (26 décembre 2026).
Les quatorze régions « légères » ont leur grand récit, avec chacune une épreuve nouvelle. Les Marches
noyées, le Pays Cousu, le Delta d'Encre et la Table des Géants gardent leur histoire d'origine.
La Terre sans nom a quinze régions : les À-Peu-Près (niveaux 79 à 87), Le Ciel par terre (87 à 95),
Le Grand Cache-cache (95 à 103), Le Long Au revoir (103 à 111), Le Pays à voix basse (111 à 119), Le Pays à reculons (119 à 127), Le Pays pour plus tard (127 à 135), Le Pays qui sait tout (135 à 143), Le Pays où tout le monde gagne (143 à 151), Le Pays où tout le monde est d'accord (151 à 159), Le Pays où rien ne casse (159 à 167), Le Pays grand ouvert (167 à 175), Le Pays où rien ne s'efface (175 à 183), Le Pays où l'on ne ment plus (183 à 191) et Le Pays où l'on n'appelle personne (191 à 199).

## Le grand fil : le Registre

Aujourd'hui, chaque récit se suffit. Il manque une raison de les lire ensemble.

- Quelqu'un tient le compte de ce qui a été gardé. Le Compteur de la marée, sur la Côte, est le
  premier de ses employés que l'on rencontre : poli, consciencieux, dépassé.
- Chaque récit de région laisse **une page du Registre** : ce qui a été donné, par qui, et ce que
  cela a coûté. Dans les Monts de Fer, un prénom.
- Les pages se répondent : un nom perdu ici se retrouve là-bas.
- La question qui monte : **qui a écrit la première ligne ?** Pas Kovak : Alban, le septième
  Veilleur, la nuit du puits.
- Le Registre complet ouvre un nouvel acte après la fin actuelle. On rend, page par page, ce qui a
  été gardé. Certains n'en veulent plus.

## Les chantiers, dans l'ordre

1. **Un récit par région.** Fait : quatorze récits, quatorze épreuves.
2. **Les pages du Registre**, reliées aux récits et consultables dans le jeu. Fait : lignes 4 118 à 4 131, et onze notes qui les relient. Elles mènent à la ligne 4 117, puis à la ligne 1.
3. **Trois grandes quêtes de continent**, longues, avec des personnages qui voyagent et se souviennent.
   Fait : « Les deux noces » sur Les Vieilles Terres (`web/src/noces.mjs`), « Sifflez le traître » dans Les
   Confins (`web/src/confins.mjs`), « La rue qui flotte » d'île en île jusqu'à la première plage de la Terre
   sans nom (`web/src/large.mjs`). Trente-deux étapes, trois épreuves, neuf fins.
   Fait ensuite : une quatrième, « Onze bougies de retard » (`web/src/fete.mjs`), qui relie les quinze pays
   de la Terre sans nom une fois leurs histoires racontées. Dix-sept étapes, une épreuve, trois fins.
4. **De nouvelles terres** entre les régions : zones, villages, donjons, à chaque tranche jusqu'au niveau 200.
   Commencé : « Les À-Peu-Près » (`web/src/regions/mimic.mjs`), derrière la première plage, puis « Le Ciel
   par terre » (`web/src/regions/lune.mjs`), à l'est, « Le Grand Cache-cache » (`web/src/regions/cache.mjs`), « Le Long Au revoir » (`web/src/regions/quai.mjs`), « Le Pays à voix basse » (`web/src/regions/murmure.mjs`), « Le Pays à reculons » (`web/src/regions/rebours.mjs`), « Le Pays pour plus tard » (`web/src/regions/housse.mjs`), « Le Pays qui sait tout » (`web/src/regions/savoir.mjs`), « Le Pays où tout le monde gagne » (`web/src/regions/bravo.mjs`), « Le Pays où tout le monde est d'accord » (`web/src/regions/accord.mjs`), « Le Pays où rien ne casse » (`web/src/regions/coque.mjs`), « Le Pays grand ouvert » (`web/src/regions/seuil.mjs`), « Le Pays où rien ne s'efface » (`web/src/regions/craie.mjs`), « Le Pays où l'on ne ment plus » (`web/src/regions/franc.mjs`) et « Le Pays où l'on n'appelle personne » (`web/src/regions/appel.mjs`),
   plus loin encore. Il reste sur la Terre sans nom de quoi en poser d'autres.
5. **L'acte du Registre**, la suite de l'histoire. Fait : « La première ligne », six étapes, une épreuve à deux rives, un duel et trois fins (`web/src/act.mjs`).
6. **Une raison de revenir demain.** Fait : l'almanach, 366 jours et quatre fêtes de saison (`docs/ALMANAC.md`).
7. **Une raison de revenir la semaine prochaine, et de recommencer autrement.** Fait : trois confréries, leurs rangs, leurs missions, leurs bannières et leurs longues quêtes (`docs/ORDERS.md`).
8. **Quelqu'un avec qui faire la route.** Fait : six compagnons, leur confiance, leurs veillées et leurs six histoires (`docs/COMPANIONS.md`).

## Règles

- Un lieu nouveau a une raison d'être visité une deuxième fois.
- Pas de quêtes de remplissage pour gonfler un total.
- Chaque récit donne de l'expérience : vérifier que le joueur ne dépasse pas trop la région suivante.
