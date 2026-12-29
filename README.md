# Kavok World

RPG de fantasy sombre, entièrement dessiné en caractères ASCII colorés, jouable dans le navigateur. Le prototype se trouve dans `web/`. Le jeu en C d'origine (WorldOfIUT, SAE 1.01) est conservé à la racine.

## Jouer

Il faut Node.js 20 ou plus récent et un navigateur avec WebGL2. Aucune dépendance à installer.

```sh
node web/tools/serve.mjs
```

Ouvrir ensuite <http://127.0.0.1:4173> et garder le terminal ouvert pendant la partie. Sans Node.js : `python -m http.server 4173 --bind 127.0.0.1 --directory web`. Ouvrir `index.html` directement ne fonctionne pas, le jeu étant écrit en modules JavaScript.

## Commandes

| Touche | Action |
| --- | --- |
| ZQSD, WASD, flèches | se déplacer |
| E, Entrée | interagir |
| M | atlas |
| I | inventaire |
| J | journal |
| B | bestiaire |
| T / X | techniques / voie |
| Y / K | métiers / renom |
| L | parler au compagnon de route |
| H | potion |
| C | apparence |
| P | sauvegardes |
| O | son |
| + / - | zoom |
| ? ou F1 | aide |

En combat : 1 à 5 pour attaque, magie, garde, potion et fuite ; 6 à 9, A, Z, E, R pour les sorts et techniques ; Q et D pour changer de cible ; B pour la bête, L pour le compagnon de route.

## Contenu

- 312 lieux, dont 105 intérieurs : Valombre au départ, 33 autres régions, des îles et la Cour de Kovak (24 salles).
- Niveau maximum 200, puis la Réserve : des expéditions sans fin, réparties en 55 rayons du niveau 30 au niveau 300.
- Combat au tour par tour contre des groupes, six voies avec arbre de compétences, quatre éléments ([voies](docs/CLASSES.md), [groupes](docs/GROUPS.md)).
- 54 sorts de voie, 50 techniques ouvertes à tous ([techniques](docs/TECHNIQUES.md)).
- 39 panoplies et un équipement visible sur le personnage ([panoplies](docs/SETS.md), [équipement](docs/EQUIPMENT.md)).
- Six métiers : cueillette, mine, forge, couture, bijouterie, alchimie ([métiers](docs/TRADES.md)).
- 416 fiches de bestiaire, 70 bêtes perdues à retrouver, 124 exploits, trois difficultés.
- Un almanach de 366 jours, chacun avec son histoire et son cadeau, et quatre fêtes de saison ([almanach](docs/ALMANAC.md)).
- Trois confréries à dix rangs, des missions chaque semaine et des villages qui changent de bannière ([confréries](docs/ORDERS.md)).
- Six compagnons de route qui marchent, parlent et se battent à côté du joueur, chacun avec son histoire ([compagnons](docs/COMPANIONS.md)).
- 95 morceaux d'orchestre, des bruitages et des ambiances enregistrés (écoute : `web/music-review.html`).
- Sauvegarde automatique et manuelle, copie de secours, import et export JSON.

## Développer

```sh
cd web
npm test
```

1 240 tests au 29 décembre 2026 (un échoue : un modèle 3D de décor dépasse la taille prévue). Une partie automatique complète permet de contrôler la progression (environ 19 h de jeu estimées, à confirmer par une vraie partie) :

```sh
node tools/playtest/play-through.mjs wise
```

La production des images, modèles et sons (Blender, ComfyUI, orchestre) ne concerne que le développement : voir [les outils](docs/ART_TOOLING.md), `web/tools/music/README.md` et `web/tools/sfx/README.md`. Le dossier `web/artifacts/` (sources et essais) n'est pas suivi par git.

## Documentation

| Document | Contenu |
| --- | --- |
| [Journal du projet](docs/PROJECT_MEMORY.md) | état actuel en tête, puis les décisions |
| [Direction technique](docs/TECHNICAL_DIRECTION.md) | architecture du code |
| [Progression](docs/PROGRESSION.md) | niveaux, difficulté, renom |
| [Histoire](docs/LORE.md) | le monde de Kavok (raconte la fin) |
| [Régions](docs/REGION_FORMAT.md), [donjons](docs/DUNGEON_FORMAT.md) | ajouter du contenu |
| [Carte du monde](docs/WORLD_MAP.md), [îles](docs/ISLES.md) | atlas et traversées |

## Limites connues

- Vérifié surtout sous Windows avec Chrome. Firefox, Safari, Linux, macOS et les vrais téléphones restent à essayer.
- Les noms, textes, chiffres et choix visuels sont en grande partie des propositions à valider.
- Avant toute vente, relire les conditions d'utilisation de Muse Sounds.

## Version C d'origine

Les sources C, le `Makefile`, `Location.csv` et le sujet de la SAE restent à la racine. Le `Makefile` ne concerne que cette version, dont la compilation n'a pas été revérifiée depuis le début du prototype web.
