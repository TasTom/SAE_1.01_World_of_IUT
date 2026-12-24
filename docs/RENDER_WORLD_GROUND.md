# Terrain ASCII ancre dans le monde

Passe du 7 novembre 2026. Le rendu principal reste le Canvas en perspective
3/4 elevee ; le moteur, les collisions et les sauvegardes ne changent pas.

## Probleme corrige

L'ancien peintre intersectait le terrain depuis chaque cellule de l'ecran.
Les coordonnees monde issues de ces rayons changeaient avec la camera, puis
alimentaient encore des hashes discontinus. Quantifier certains hashes ne
suffisait pas : la camera regenerait un nouvel ensemble de points a chaque
image. Reprojeter ces points ne leur donnait pas une identite persistante.

## Rendu actuel

`web/src/world-ground.mjs` produit 64 marques par case logique, decalees sur
un reseau fin dans le monde. Leurs positions, caracteres, tons et dimensions
restent fixes. La grille logique choisit le materiau ; elle ne produit aucun
rectangle colore. La hauteur est interpolee entre les centres des cellules
du champ existant, et ses pentes contribuent a l'eclairage des marques.

L'herbe est de nouveau faite de vrais caracteres ASCII imprimables, comme
`|`, `/`, `\` et `'`. La pierre, la terre, les planches, le sable et l'eau
possedent des alphabets propres. Les brins proches du voyageur se couchent
progressivement ; le reste du champ garde sa texture. L'eau utilise des
striures et une modulation continue ; aucune graine aleatoire ne depend du
temps. La bande de reflet est situee dans le monde, pas sur une colonne de
l'ecran.

`PerspectiveCanvas` prepare un atlas transparent de glyphes puis des petites
surfaces de caracteres en coordonnees monde. La camera transforme ces surfaces
existantes. Seules les quelques plaques sous le voyageur sont redessinees
caractere par caractere pour la reaction de l'herbe. Ces surfaces sont des
caches internes de texte, pas des images sources utilisees comme decors.

La projection de chaque plaque est une approximation affine locale autour de
son centre, sur le champ de hauteur ; ce n'est pas une nouvelle scene 3D ni un
shader reproduisant celui d'Ansenjeo. Les sprites low-poly existants gardent
leur provenance et leur rendu separe.

Les caches du terrain sont limites a 12 millions de pixels de plaques, avec
une preparation a 32 pixels par case aux deux zooms eloignes et 64 aux autres.
Ils sont reconstruits lors d'un changement de lumiere ou de resolution, puis
liberes en quittant la scene. Les emprises des maisons low-poly ne recoivent
plus le dessin procedural d'une seconde facade.

## Corrections associees

- Ombres : la projection retourne des cellules, converties en pixels avant
  d'appeler les peintres d'ombres de contact et d'ombres portees.
- Noms de lieux : meme conversion de coordonnees, taille bornee et maintien
  dans la fenetre, y compris sur mobile.
- Zoom : le champ de vision varie reellement. Le niveau par defaut est 20 ;
  26 rapproche la camera, 14 et 11 l'eloignent.
- Pause et mouvement reduit : les phases temporelles sont figees lorsque le
  controleur desactive l'animation ; marcher reste possible.

## Verification

**207 tests Node passent**, dont six controles sur les marques
deterministes, l'interpolation continue des hauteurs, le defilement de glyphes
existants avec la camera, le changement de lumiere et la liberation des caches,
le zoom, les ancres d'ombres et les noms de lieux dans le cadre.
Deux controles supplementaires verifient le suivi de camera et les bornes
visibles apres la correction de cadrage decrite ci-dessous.

```powershell
node --test web/tests/*.test.mjs
```

Chrome isole sous Windows : parcours clavier de 30,19 a 29,22 a Clairval,
zoom 20/26/20, jour/nuit, pause verifiee par deux images identiques,
rechargement et reprise a la meme position. Vues 1440 x 900 et 390 x 844
inspectees ; largeur de page mobile 390 pour une fenetre de 390, sans erreur
ni avertissement dans la console du jeu.

Les captures comparees couvrent aussi les batiments de Clairval, Roncenoire,
l'auberge, les Sables et une grande surface d'eau des Cotes. Les references
locales d'Ansenjeo `DfKvDLGOzm4-f0` et `DeUqed7xIoO-f0` ont ete relues.

Sur un parcours de camera identique de trois cases, dans une scene de
1000 x 540 au zoom 20, avec enregistrement video :

| Mesure | Avant | Apres |
| --- | ---: | ---: |
| Peinture mediane | 24,2 ms | 5,9 ms |
| Peinture p90 | 26,7 ms | 8,1 ms |
| Intervalle median entre images du banc | 50 ms | 16,7 ms |

Ce banc n'est pas la boucle du jeu, qui reste limitee a 30 images/s. Il ne
mesure pas le cout du premier chargement : preparer une zone ou une nouvelle
lumiere peut encore prendre plusieurs centaines de millisecondes. Les deux
conditions ont ete executees sur ce PC ; aucune performance multiplateforme
n'est promise.

Les tests de geometrie et les images extraites de la video confirment que les
marques defilent avec le monde. Une difference brute entre deux captures
melange le defilement normal, la densite de caracteres et le scintillement :
elle ne constitue pas, seule, une mesure du scintillement residuel.

## Preuves locales et limites artistiques

- Avant/apres et scripts : `web/artifacts/visual-pass-20261107/`.
- Captures : `output/playwright/terrain-before-*.png`, `terrain-after-*.png`,
  `terrain-game-desktop.png`, `terrain-game-mobile.png`, `terrain-final-map.png`.
- Videos : `output/playwright/terrain-motion-comparison.webm` et
  `terrain-game-walk.webm`.

Ces preuves locales sont ignorees par Git. La passe ameliore le terrain et son
comportement pendant la marche ; elle ne vaut pas approbation artistique de
l'utilisateur ni egalite avec la reference. Les silhouettes du voyageur, les
textures internes des batiments, certaines transitions de matiere et la force
du reflet sur l'eau restent a travailler.

## Camera corrigee apres retour utilisateur

Le cadrage precedent a ete rejete le 7 novembre. La plongee est maintenant de
58 degres, avec une orbite a distance 22 et un champ horizontal d'environ
51 degres au zoom par defaut. Hauteur et recul sont derives de l'angle, afin
que l'axe de visee pointe bien vers le voyageur. Son ancre au sol est a 50 %
de la largeur et 61 % de la hauteur : le corps se lit pres du centre du cadre.

Les bornes de visibilite et la projection utilisent le meme centre decale,
sans arrondir les dimensions en cellules. L'inclinaison des caches suit celle
de la camera. La distance de brouillard reste relative au point suivi, pour
conserver l'eclairage du decor malgre le changement de recul.

Les variantes 52/58/64 degres ont ete comparees en images ; 58 est la
proposition courante, pas une mesure de la camera privee de la reference.
Le parcours clavier, les quatre zooms et les vues bureau/mobile conservent
l'ancre 0,5/0,61 sans horizon apparent. Preuves dans
`web/artifacts/camera-review-20261107/` et `output/playwright/camera-*.png` ;
video du parcours `output/playwright/camera-game-follow.webm`.
