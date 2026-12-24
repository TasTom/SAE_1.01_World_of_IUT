# Comparaison Glyph et Image to ASCII

Essai realise le 1er novembre 2026, a la demande de l'utilisateur qui confie les decisions et les tests pour explorer les pistes ASCII. Il s'agit d'une experimentation de production, pas d'un changement de direction artistique valide ni d'un remplacement de sprite.

## Methode

Les memes 36 images Blender du modele Quaternius avec capuche et cape, deja presentes localement, ont ete echantillonnees en 60 x 40. L'outil appelle directement les fonctions TypeScript de luminosite, de tramage et de selection des caracteres du depot [Glyph](https://github.com/Codeptor/glyph), commit `c127b773d8d17890109f156da768ab29898f2127`. Le skill [ascii-shader-tsx](https://github.com/Codeptor/ascii-shader-tsx), commit `c2bec997364de3da64218e19432b9f53ec289468`, est un ensemble d'instructions et de references qui s'appuie sur Glyph ; il n'est pas un convertisseur autonome. Ses indications de luminance lineaire et d'echantillonnage ont ete etudiees.

La comparaison comprend l'export reel anterieur d'[Image to ASCII](https://imagetoascii.app/), en Dense, et quatre sorties produites avec les fonctions de Glyph : jeu standard sans trame, Bayer 8 x 8 a 0,25, Floyd-Steinberg a 0,25 et jeu dense sans trame avec luminosite +0,20. La luminosite des trois premiers est 0 et le contraste est 1. Les couleurs RGB echantillonnees sont conservees. Les conversions Glyph utilisent Pillow BOX sur fond noir ; ce ne sont pas des captures ni des exports de l'interface Glyph. Le site a converti quatre planches 3 x 3, ensuite decoupees : l'echantillonnage, la gamme de caracteres et les reglages ne sont pas identiques. Les ecarts ne prouvent donc pas la superiorite generale d'un outil.

Les sources raster et les controles sont dans `web/artifacts/`, ignore par Git. Les sorties Glyph contiennent les lignes ASCII et les couleurs mais ne constituent pas encore un format de sprite de production : en particulier, le cas dense eclairci attribue des caracteres au fond noir, dont il faudra conserver le masque avant composition sur une carte. Aucun changement n'est applique au jeu, aux collisions ou aux sauvegardes.

## Resultat observe

- Sur les vues face et droite de la troisieme pose de marche, l'export Image to ASCII garde une silhouette plus remplie que les trois variantes Glyph standard aux reglages essayes. Le dense eclairci recupere davantage la forme mais reste sombre et produit des caracteres noirs sur le fond.
- La variante Floyd-Steinberg de Glyph quantifie ici la luminosite en deux niveaux avant selection des caracteres : sur la pose face examinee, elle donne 50 cellules autres que des espaces, avec seulement espace et `@`, contre 290 pour la variante sans trame. Ce nombre est un constat sur cet essai, pas une mesure de qualite artistique.
- Bayer donne ici un motif plus marque ; aucune mesure ne demontre une meilleure stabilite temporelle ou un meilleur rendu en jeu. Les 36 poses sont consultables en animation, mais aucune comparaison de performance en jeu n'a ete realisee.
- La conversion seule ne corrige pas les proportions, les poses ou la direction artistique du modele source. Le voyageur actuellement jouable reste la reference de proportions retenue par l'utilisateur.

Decision de travail : conserver Image to ASCII pour le pipeline de production existant ; garder Glyph comme piste d'experimentation. Ne pas remplacer le personnage jouable sur la base de cet essai. L'interface complete de Glyph, d'autres reglages, d'autres sujets et le rendu en conditions de jeu restent a tester avant de conclure plus largement.

## Revoir et reproduire

Demarrer `node web/tools/serve.mjs` depuis la racine puis ouvrir [la comparaison animee](http://127.0.0.1:4173/artifacts/glyph-comparison-20261101/index.html). Les boutons changent de direction ; la pause revient a la pose immobile. Une planche statique est aussi disponible dans `web/artifacts/glyph-comparison-20261101/comparison.png`. Ces fichiers sont locaux et ignores par Git.

Pour reconstruire l'essai, disposer des 36 images et des quatre exports existants sous `web/artifacts/real-assets/quaternius/man-outfit-20261031/`, de Python avec Pillow, de Git et de Node 24 ou plus recent (execution directe du TypeScript Glyph). Cloner Glyph dans `web/artifacts/research-glyph`, puis utiliser le commit indique ci-dessus. Enfin :

```sh
node web/tools/compare-glyph.mjs
```

Le script refuse un autre commit de Glyph, verifie le hash de chaque image contre le rapport Blender, controle les dimensions et les caracteres, puis regenere JSON, page HTML et planche PNG. Le code de comparaison n'est pas une dependance du jeu distribue.

Validation : 36 images traitees ; 98 tests Node du projet reussis. Dans Chromium automatise, les quatre directions ont ete selectionnees et la pause verifiee sur la pose 0 ; l'image source et les cinq rendus sont charges. Une capture montre la source et sa conversion. Un premier favicon absent donnait une erreur 404, corrigee dans la page. La comparaison n'a pas ete testee sur mobile physique ni integree a la carte.
