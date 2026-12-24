# Essai de detail ASCII local

Le 1er novembre 2026, les 36 poses Blender corrigees du voyageur Quaternius ont ete converties hors ligne avec le skill `ascii-local`. Toutes les sorties contiennent des caracteres ASCII imprimables, des couleurs RGB et une couverture par cellule. Les PNG restent des sources de travail ; la carte dessine les caracteres.

Lancer `node web/tools/serve.mjs`, puis ouvrir [la comparaison dans Clairval](http://127.0.0.1:4173/ascii-detail-review.html). Les controles permettent de changer la direction, la marche, la lumiere, la conversion et la taille affichee. L'apercu agrandi aide a examiner les caracteres ; les deux cartes donnent le contexte a l'echelle du jeu. La taille proposee a 125 % concerne uniquement cet essai. Le candidat 90 x 60 est conserve dans `web/assets/ascii/candidates/traveler-local-detail-90-20261101.json` et charge par defaut ; il est en attente de validation et ne remplace pas le voyageur jouable.

Les essais comparent une reference 60 x 40 sans trame, une variante 60 x 40 Bayer legere avec gamma de luminance 0,45 et gamma de couleur 0,55, puis 90 x 60 et 120 x 80 sans trame avec les gammas par defaut du skill. Les conversions utilisent l'alphabet detaille, un fond noir et un seuil de noir de 4. Les variantes autres que 90 x 60 sont dans `web/artifacts/`, ignore par Git ; il faut les regenerer si ce dossier est absent.

Le 90 x 60 contient 5 400 cellules contre 2 400 pour le 60 x 40, mais davantage de cellules ne garantit pas davantage de details lisibles : a taille constante, les caracteres 120 x 80 deviennent tres petits. Les essais 125 % et 150 % augmentent la taille a l'ecran et peuvent modifier la perception des proportions ou provoquer des chevauchements. La conversion ne peut pas inventer les details absents du modele et ne corrige pas la rigidite de la cape. La stabilite de la trame sur toute l'animation, les performances et le rendu sur mobile physique restent a examiner.

La version 90 x 60 dispose maintenant d'un repos anime : huit phases sur 3,2 secondes dans chaque direction, autour de la pose debout equilibree. Les rotations locales sont appliquees a `Spine2` et `Head` ; les pieds conservent leur position et les frames partagent leur ancrage avec la marche. Le cycle est visible et desactivable dans la page de comparaison, et respecte au chargement la preference de mouvement reduit. C'est toujours un candidat d'atelier : il n'est pas encore dans le jeu. Le candidat ASCII et sa provenance sont conserves dans `web/assets/ascii/candidates/traveler-local-idle-90-20261101.json`.

Pour reproduire, disposer de Node 24+, Python/Pillow, du skill `web/tools/skills/ascii-local` et des rendus corriges dans `web/artifacts/real-assets/quaternius/man-fixed-final-20261101/frames`. La creation des sources est expliquee dans `docs/LOWPOLY_TO_ASCII.md`. Depuis la racine, en utilisant des dossiers de sortie absents :

```sh
node web/tools/skills/ascii-local/scripts/convert.mjs --input-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101/frames --output web/artifacts/ascii-local-installed-20261101 --width 60 --height 40 --background black --black-cutoff 4 --charset detailed --dither none --directional
node web/tools/skills/ascii-local/scripts/convert.mjs --input-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101/frames --output web/artifacts/ascii-detail-60-bayer-20261101 --width 60 --height 40 --background black --black-cutoff 4 --charset detailed --dither bayer --dither-strength 0.05 --luma-gamma 0.45 --color-gamma 0.55 --directional
node web/tools/skills/ascii-local/scripts/convert.mjs --input-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101/frames --output web/artifacts/ascii-detail-90-20261101 --width 90 --height 60 --background black --black-cutoff 4 --charset detailed --dither none --directional
node web/tools/skills/ascii-local/scripts/convert.mjs --input-dir web/artifacts/real-assets/quaternius/man-fixed-final-20261101/frames --output web/artifacts/ascii-detail-120-20261101 --width 120 --height 80 --background black --black-cutoff 4 --charset detailed --dither none --directional
node web/tools/build-local-ascii-candidate.mjs
```

Le script d'empaquetage verifie notamment les hashes du rapport de rendu, les reglages principaux, les 36 frames et le commit Glyph inclus avant de reecrire le candidat. Tests : `node --test web/tests/*.test.mjs`, 101 tests reussis. La page a ete essayee dans Chromium, sans erreur de console.

Pour reconstruire le repos, executer la commande Blender du rendu corrige dans `docs/LOWPOLY_TO_ASCII.md` avec un nouveau dossier de sortie `web/artifacts/real-assets/quaternius/man-idle-20261101` et ajouter `--idle-cycle-only` apres `--balanced-idle`. Convertir les 32 PNG et empaqueter :

```sh
node web/tools/skills/ascii-local/scripts/convert.mjs --input-dir web/artifacts/real-assets/quaternius/man-idle-20261101/frames --output web/artifacts/ascii-idle-90-20261101 --width 90 --height 60 --background black --black-cutoff 4 --charset detailed --dither none
node web/tools/build-local-idle-candidate.mjs
```

Le constructeur controle les hashes de chaque source, les reglages de conversion, le modele et l'egalite de la premiere pose avec le candidat marche. Verification actuelle : 102 tests Node passent ; pause, marche, directions et mouvement reduit verifies dans Chromium sans erreur de console. L'evaluation visuelle du mouvement et les recouvrements de la cape restent a confirmer.

## Publication du 1er novembre 2026

Apres cette revue, l'utilisateur a demande de publier les silhouettes dans le jeu. Le candidat 90 x 60 et son cycle de repos ne sont plus seulement des essais : ils alimentent l'apparence `traveler`. Trois variantes supplementaires (`scout`, `guard`, `mystic`) ont recu le meme cycle complet et sont selectionnables avec `C`. Le choix est cosmetique et sauvegarde ; les anciennes parties reprennent l'apparence `traveler`. Voir la fin de `LOWPOLY_TO_ASCII.md` pour les commandes et les limites.
