# Les confréries

Demandé par l'utilisateur le 29 décembre 2026 (« Les confréries »). Code : `web/src/orders/`.

L'Auberge des Quatre, au Carrefour des Veilleurs, est sciée en trois. Trois maisons s'y disputent une question :
que faire de ce que Kovak a gardé ? Le quatrième, le cuisinier, est parti il y a vingt ans, un soir de dispute.

| | Les Rendeurs | Les Gardeurs | Les Souffleurs |
| --- | --- | --- | --- |
| Réponse | le rendre, porte par porte | le ranger mieux que lui | lui apprendre à le poser |
| Devise | « Tout est à quelqu'un. » | « Une place pour chaque chose. » | « Merci, bonne nuit. » |
| Maîtresse ou maître | Jacquemine (et Romuald) | Philibert (et Irénée) | Violaine (et Balthus) |
| Dons | or, vie après un combat, premier coup | défense, fioles, récolte | magie, aura, chance |
| Tenue (rang 5) | Tenue de tournée | Tablier d'inventaire | Cape des volets tirés |
| Musique | un violon qui court | un marimba qui compte | une voix grave dans le noir |

## Les règles

- **Dix rangs**, à l'estime (`RANKS`, de 0 à 360). Un rang compte quand le maître ou la maîtresse l'a annoncé. Les rangs
  pairs donnent un bonus, tant que l'on est de la maison ; le rang 5 donne la tenue, à la mesure du voyageur.
- **Cinq missions par semaine**, tirées parmi dix par maison, dans des pays déjà ouverts. Le tableau est neuf le
  lundi. Quatre genres : `carry` et `bring` se finissent dans une auberge, `fight` et `pick` se finissent seuls.
- **Les bannières.** Une mission faite, et la bannière du village change. Chaque lundi, un village passe à une autre
  maison. Clairval suit la majorité. À 13, 17, 22, 28 et 34 villages, un bonus.
- **Changer de camp** : une fois par semaine. L'estime reste, les bonus non. Tous les maîtres et leurs gens le savent, et le
  disent : ancien, rival, habitué des allers-retours, ou habillé aux couleurs d'en face.
- **Une longue quête par maison**, en six étapes, aux rangs 1, 2, 3, 5, 7 et 9. Avec une seule finie s'ouvre « Quatre
  bols », trois étapes : la pièce du milieu, le cinquième bol, et trois fins. Les trois quêtes se répondent.
- Les trois créatures (la Réclamation, le Capharnaüm, la Veilleuse) sont à la mesure de qui vient, et se
  calment au bout de sept tours : on peut rester plutôt que frapper.
- Aucun bonus ne touche la vie ni l'aura maximales. Le moteur ne lit jamais l'heure : la semaine est le lundi de `game.almanac.date`.

## La musique

Trois airs écrits sur les mêmes accords, sans basse : chaque maison croit avoir la pièce entière. La basse est l'air du
cuisinier, et on ne l'entend que dans la pièce du milieu, où les quatre vont ensemble (`tools/music/orders.py`).
Changer une note de `GIVE`, `KEEP`, `REST` ou `SOUP` oblige à réessayer les quatre à la fois.
La cour joue l'air de la maison du joueur, celui des refuges s'il n'en a pas, les quatre après la dernière quête (`houseTune`).

## Dans le code

| Fichier | Rôle |
| --- | --- |
| `orders.mjs` | les trois maisons : textes, rangs, missions, bonus, tenues |
| `rules.mjs` | rangs, semaine, bannières, changement de maison, validation de sauvegarde |
| `play.mjs` | dialogues, tableau, auberges (même contrat que `campaign.mjs` : null = pas à moi) |
| `places.mjs` | la cour, les quatre salles, ce qui est posé sur les routes, les créatures |
| `tales-*.mjs`, `tale-kit.mjs` | les quatre quêtes |
| `next.mjs` | l'étape suivante pour le journal, et la musique du lieu |
| `../ui/orders-view.mjs` | l'onglet « Confrérie » de Renom, les annonces |
| `../gfx/tales/orders.mjs` | façades, objets, gens, créatures |

`tests/orders.test.mjs` contrôle tout cela. Une salle avec `cabin: true` a sa propre taille et n'est pas un intérieur derrière une façade.

## Pas encore vérifié

- Les musiques ont été mesurées, pas écoutées. Les trois quêtes n'ont pas été jouées à la main de bout en bout.
- Au tout début, avec un seul pays ouvert, les cinq missions tombent au même endroit.
