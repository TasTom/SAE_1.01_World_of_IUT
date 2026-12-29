# La carte du monde

Touche M. La carte est un vrai dessin en ASCII coloré, calculé par le jeu : aucun fichier
image. Un relief est levé à partir de quelques tables, éclairé depuis le nord-ouest, vu
d'en haut et un peu du sud, puis traduit en caractères, comme le reste du jeu.

| Fichier | Rôle |
| --- | --- |
| `web/src/world-map.mjs` | Côtes, rivières, routes, sol de chaque région, villages, lumière, caractères |
| `web/src/atlas.mjs` | Ce que le voyageur connaît, et où il se trouve |
| `web/src/gfx/map-view.mjs` | Affichage par morceaux, zoom, glissement, mini-carte, noms cliquables |
| `web/src/gfx/map-worker.mjs` | Calcul en arrière-plan (jusqu'à quatre à la fois), pour ne pas figer la page |

## Le monde

La carte mesure 480 sur 270 unités : au plus près, environ cinq écrans de large. Seuls les
morceaux regardés sont dessinés ; elle peut donc encore grandir.

- **Les Vieilles Terres** : Valombre, les huit régions, les Hautes-Landes.
- **Les Confins** : neuf régions lointaines, dont les trois grandes (Pays Cousu, Delta
  d'Encre, Table des Géants) au nord-est, puis une presqu'île sous la brume au sud-est.
- **Terre sans nom** : troisième continent, réservé, seuls ses pics dépassent. Sa première plage sort
  de la brume une fois visitée (quête « La rue qui flotte »), puis les À-Peu-Près, derrière la colline, Le Ciel par terre, à l'est, Le Grand Cache-cache, plus loin, Le Long Au revoir, Le Pays à voix basse et Le Pays à reculons, sur la côte est, et Le Pays pour plus tard, au sud, avec Le Pays qui sait tout à son ouest, puis Le Pays où tout le monde gagne, plus à l'ouest encore, et Le Pays où tout le monde est d'accord à la pointe
ouest, puis Le Pays où rien ne casse, sur la côte qui s'avance encore plus loin à l'ouest, puis Le Pays grand ouvert, au bout de cette côte, puis Le Pays où rien ne s'efface, là où la côte avance une dernière fois, puis Le Pays où l'on ne ment plus, tout au bout, sous l'Île-Tortue, dont un bras de mer le sépare, puis Le Pays où l'on n'appelle personne, à l'extrême ouest : la côte s'avance encore, et le serpent de mer, le navire, un îlot et le nom « Mer du Sud » ont été poussés plus loin.
- **La passe** : cinq îlots reliés par un pont, de Ventepierre au Relais des Confins.
- **L'Ile maudite**, au centre : la forteresse de Kovak, le roi démon (niveau 200).
- **Six îles nommées**, jouables par bateau ([les îles](ISLES.md)), et sept îlots de décor.

## Ce que le joueur voit

- **Visitée** : en couleurs. **Connue de nom** : ternie. **Inconnue** : sous la brume, sans
  nom. Les Hautes-Landes sortent de la brume après les huit feux, les Confins après les
  Hautes-Landes.
- Un feu brûle au centre d'un village quand sa quête principale est finie.
- La porte d'un donjon apparaît une fois visitée : rouge, puis verte quand le gardien est
  vaincu.
- `@` : le voyageur. `!` devant un nom : quête principale ou secondaire en cours là-bas.
- Un clic sur un nom ouvre sa fiche : niveaux, lieux, codex, voyage rapide.

## Ajouter une région

1. Dans `LANDS` : `mass` (le continent), `at` (le village), `pull` (l'étendue, autour de 1),
   `lair` (la porte du donjon, à 8 à 26 unités du village), `roof` et `wall`. Les positions
   sont propres au continent ; `spotOf` et `lairOf` donnent celles du monde. Garder 14 unités
   au moins entre deux lieux, 26 en largeur si les noms sont à la même hauteur.
2. Dans `GROUND` : une fonction qui donne, en un point, hauteur, couleur et matière.
3. Dans `ROADS` : la route qui y mène ; les îlots cités ensuite portent un pont.
4. Au besoin, un monument propre à la région avec `landmark`.
   Une grande région ajoute `lair2` et `hamlet` à sa ligne de `LANDS`.
5. Repousser la brume du continent : `blankFrom` (vers l'est) et `blankBelow` (au sud de
   cette ligne seulement) dans `MASSES`.

6. Une terre encore seule dans la brume porte `reach` (`[23, 18]`) : la brume ne s'écarte que
   jusque-là. Modèles : `mimic`, `lune` (un croissant et des échelles posés à plat, avec `brush`),
   `cache` (des haies en rond, une armoire et un lit debout, avec `raise`),
   `quai` (un train et sa fumée ; la voie est peinte par son sol), `murmure` (un lit de cuivre au bout
   d'un édredon), `rebours` (un fournil, une brioche et une cascade qui monte), `housse` (des bosses sous drap, un kiosque, une robe
   jaune et des lampions), `savoir` (des parcelles étiquetées, une école, un grand tableau noir et un globe), `bravo` (une piste
   de course, un podium, une coupe et des fanions), `accord` (un grand carrefour, des volets et une table de soupe), `coque` (un œuf bandé sur sa colline, des rangs de noyers), `seuil` (la porte bleue entre deux poteaux blancs, une maison au toit bleu et un étal rayé), `craie` (une grande ardoise sur ses deux montants, une école au toit bleu, un bonhomme de neige), `franc` (un grand miroir sur pied tourné vers la route, un étal rayé, une balance et une maison blanche), `appel` (une cloche d'or sans inscription sous sa charpente, une mairie au toit mauve et du linge qui sèche).

## Ouvrir un bord de côte

Une ligne dans `SHORES` : continent, position, `reach` (jusqu'où l'on voit). Son sol va dans `GROUND`,
autour de son propre milieu, et ses monuments dans `landmark`. Il reste caché tant que
`knowledge` (`atlas.mjs`) le dit `hidden`. La plage montre le radeau, puis les six portes, puis la
pancarte, et porte le nom que le joueur y a fait peindre (`shoreName`).

## Ajouter une île

Une ligne dans `ISLES` : position, sol, formes rondes, et au besoin `name` et `about` pour
qu'elle ait un nom et une fiche. Son sol va dans `GROUND`, autour de son propre milieu.

`web/tests/world-map.test.mjs` refuse une région sans place sur la carte, et une couture
visible entre deux morceaux.
