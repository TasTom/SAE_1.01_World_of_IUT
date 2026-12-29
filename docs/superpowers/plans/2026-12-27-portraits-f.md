# Kavok World : portraits F

Objectif validé : enrichir Lys et Orren sans remplacer les références FLUX, les UV, la bouche E ou les corps D. Travail local sur la branche de production des portraits, génération isolée dans anatomie/portrait-F.

- Tester d'abord les couches nasales et auriculaires, le clignement, les mèches et les expressions sur les flux livrés.
- Raffiner localement les triangles de la surface existante dans web/tools/build-portrait.py. Interpoler les UV, os, normales et six déformations en conservant les frontières communes. Sculpter les narines, le pavillon, les joues et le contour des yeux. Ajouter les détails de chevelure et de barbe. Garder la lecture en ASCII et la pause.
- Comparer E et F depuis la même caméra Blender avant installation. Vérifier que les corps n'ont pas changé et que les anciens fichiers sont conservés. Contrôler l'import Blender, les tests Node et les captures Playwright isolées sur ordinateur et mobile. Livrer les comparatifs et les deux archives GLB.
