# Direction technique

Mise à jour : 24 décembre 2026. Décrit le code tel qu'il est. L'ancienne version, avec l'historique des premiers moteurs d'affichage, reste dans git (commit `03c3589`).

## Principes

- HTML, CSS et JavaScript natif en modules `.mjs`, dans `web/`. Aucune dépendance npm, aucun service distant. Node.js ne sert qu'au serveur local, aux tests et aux outils.
- Rendu uniquement en caractères ASCII colorés.
- Les règles ne dépendent ni du DOM ni de l'affichage (`engine.mjs`), ce qui permet de les tester avec Node.js.
- L'affichage lit l'état du jeu et ne le modifie pas.

## Démarrage

`index.html` charge `src/app.mjs`, qui gère les entrées, les écrans, le stockage et relie les règles au rendu et au son.

## Règles et contenu (`web/src/`)

| Sujet | Modules |
| --- | --- |
| Moteur et campagne | `engine.mjs`, `campaign.mjs`, `campaign-content.mjs`, `saga.mjs`, `saga-play.mjs` |
| Monde | `world.mjs`, `zone-builder.mjs`, `isle-builder.mjs`, `lair-builder.mjs`, `hamlet-builder.mjs`, `town-plan.mjs`, `regions/`, `isles/`, `lairs/` |
| Cour, Réserve, expéditions | `court.mjs`, `reserve.mjs`, `dungeons.mjs`, `delve-events.mjs` |
| Combat | `paths.mjs`, `techniques.mjs`, `elements.mjs`, `packs.mjs`, `attacks.mjs`, `difficulty.mjs` |
| Progression et objets | `progression.mjs`, `region-balance.mjs`, `gear.mjs`, `sets.mjs`, `trades.mjs`, `deeds.mjs` |
| Vie du monde | `town-quests.mjs`, `townsfolk.mjs`, `rumors.mjs`, `bounties.mjs`, `home.mjs`, `strays.mjs`, `evenings.mjs`, `table.mjs`, `wonders.mjs` |

Les fichiers `*-play.mjs` font le lien entre une fonctionnalité et le moteur. Ils renvoient `null` quand une action ne les concerne pas.

Pour ajouter du contenu : [format d'une région](REGION_FORMAT.md) et [format d'un donjon](DUNGEON_FORMAT.md) (vérification avec `web/tools/check-lair.mjs`).

## Rendu (`web/src/gfx/`)

Moteur ASCII en WebGL2, caméra orthographique de trois quarts calée sur la grille de caractères pour éviter le scintillement.

- `renderer.mjs`, `shaders.mjs` : le monde est dessiné en 3D dans un tampon intermédiaire, puis chaque cellule devient un glyphe coloré.
- `world-scene.mjs` : transforme une carte logique en scène 3D.
- `game-view.mjs` : vue en direct du lieu ; `stage-view.mjs` : gros plans des combats et des dialogues.
- `models.mjs` et les fichiers `.bin` : modèles exportés depuis Blender.
- `actors.mjs`, `species.mjs`, `fauna.mjs`, `beasts.mjs`, `oddities.mjs`, `people.mjs`, `pets.mjs` : apparence des personnages et des créatures.
- `wardrobe.mjs`, `outfits.mjs` : équipement visible.
- `map-view.mjs`, `map-worker.mjs` : affichage de l'atlas, dessiné par `world-map.mjs`.

## Son

`music.mjs` et `noises.mjs` contiennent les règles (quel morceau, quel bruitage), `audio.mjs` les joue. `music-files.mjs` et `noise-files.mjs` sont produits par les outils de `web/tools/music/` et `web/tools/sfx/`.

## Sauvegarde

- `save.mjs` : format `valombre-ascii`, version 2, avec migration de la version 1. Seules les données explicitement prévues sont copiées et validées.
- Stockage `localStorage`, emplacement automatique (écriture 500 ms après une action) et emplacement manuel, avec copie de secours.
- Import et export JSON. L'import est limité à 100 000 caractères ; une partie automatique terminée en produit environ 50 000.
- Les identifiants historiques `valombre*` doivent être conservés pour relire les anciennes parties.

## Vérification

- `npm test` depuis `web/` (516 tests au 24 décembre 2026).
- `node tools/playtest/play-through.mjs wise` : partie complète automatique.
- `web/tools/browser-qa/` : contrôles dans le navigateur. Les tests Node seuls ne jugent pas la qualité visuelle.

## À nettoyer

35 modules de `web/src/` ne sont plus chargés par le jeu depuis `app.mjs` (environ 6 000 lignes) : anciens moteurs d'affichage (`perspective-*`, `raster-*`, `tile-*`, `pilot-*`, `detailed-scene.mjs`, `game-map-canvas.mjs`, etc.) et pages de revue. Certains servent encore aux tests, aux outils ou aux pages `*-review.html` : vérifier ces usages avant toute suppression.
