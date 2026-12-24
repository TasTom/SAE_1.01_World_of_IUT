# Images ComfyUI puis conversion ASCII

Flux confirme par l'utilisateur le 25 octobre 2026. Le jeu continue d'afficher du texte ASCII colore. Les images sources servent uniquement a la production des illustrations.

## Premier essai historique

- Nouveau PC : RTX 3060 Laptop, 6144 Mio de VRAM ; ComfyUI deja installe dans `D:\ComfyUI`.
- Modele disponible : `flux-2-klein-4b-fp8.safetensors`, encodeur `qwen_3_4b_fp4_flux2.safetensors`, VAE `flux2-vae.safetensors`.
- Loup genere en 768x512, graine 123, Euler, quatre etapes, CFG 1. Temps mesure du client : 26,3 secondes. Aucun nouveau poids telecharge.
- Conversion sur [Image to ASCII](https://imagetoascii.app/) : Detail 60, Charset **Classic 10**, **Invert desactive**, **Color active**.
- Export HTML recupere et transforme en TXT et JSON : 60 colonnes, 20 lignes, caracteres ASCII imprimables et couleurs RGB par case. Cela respecte les limites actuelles du loup, 64x28.
- Resultat visuellement reconnaissable comme un loup de profil. Le pelage et les petits details restent peu restitues ; aucune validation artistique finale ni integration au jeu.
- Comparaisons locales : 64x23 et 96x35. Le second format depasse la limite actuelle du combat et ne constitue pas un nouveau format valide.

Les fichiers de cet essai sont dans `web/artifacts/image-ascii-tests/wolf-1792929207326/` : `source.png`, `workflow.api.json`, `report.json`, `website-60.html`, `website-60.txt`, `website-60.json`, `comparison.html` et `comparison.jpg`. Le dossier `web/artifacts/` est ignore par Git ; il faut conserver ou exporter les fichiers retenus avant de changer de machine.

## Reproduire une image source

Lancer ComfyUI local sur `127.0.0.1:8188` avec les trois fichiers de modele listes ci-dessus, puis depuis le depot :

```sh
node web/tools/generate-source-image.mjs --case wolf --seed 123
```

Autres sujets : `keeper`, `abbey`, `forest`. Les quatre ont depuis ete executes. `--style carved` renforce la lumiere et les grandes textures ; `--style map` impose une vue cartographique. La veilleuse est maintenant un portrait de Mira avec sa lanterne, mieux adapte a un dialogue. Le graphe est adapte du template FLUX.2 Klein fourni avec ComfyUI et utilise uniquement des noeuds natifs. Le script ne telecharge pas de modele, n'installe pas de noeuds et ne remplace pas les assets du jeu. Il conserve le graphe API reellement envoye et le prompt final dans un nouveau dossier horodate.

Sujets regionaux ajoutes : `nelle`, `doran`, `leech`, `colossus`. Ils utilisent le meme modele local et le style `carved`, par exemple `node web/tools/generate-source-image.mjs --case nelle --style carved --seed 421`. Les illustrations de personnage ne sont pas des cartes et peuvent montrer une vue de trois quarts ; la contrainte vue du dessus reste celle des plans jouables.

ComfyUI est le moteur ; la generation utilise les poids locaux. Le guide [ComfyUI](https://docs.comfy.org/) et l'[exemple API officiel](https://github.com/Comfy-Org/ComfyUI/blob/master/script_examples/basic_api_example.py) decrivent le fonctionnement par graphe et l'envoi sur `/prompt`.

## Convertir avec Image to ASCII

1. Charger `source.png` dans [Image to ASCII](https://imagetoascii.app/).
2. Choisir une palette de caracteres strictement ASCII, telle que Classic 10. Les modes Blocks, Braille et autres glyphes Unicode ne respectent pas notre contrainte.
3. Ajuster Detail a la taille de l'illustration. Le curseur observe va de 60 a 260 par pas de dix ; il ne permet pas de choisir exactement 64. Un dessin de 60 colonnes tient dans la limite de 64.
4. Pour le fond noir du premier loup, desactiver Invert et conserver Color. Verifier le rendu a la taille du jeu.
5. Exporter en **HTML** pour garder les caracteres et leurs couleurs. Une copie TXT seule perd les couleurs. Un export PNG seul ne suffit pas comme asset texte.
6. Copier le HTML dans le dossier de l'essai avec un nom explicite, puis extraire les donnees :

```powershell
& 'D:\ComfyUI\venv\Scripts\python.exe' web/tools/import-ascii-html.py <export.html> --source-image <source.png>
```

L'importeur utilise uniquement la bibliotheque standard Python. Il extrait un seul bloc `pre`, decode les entites HTML, recupere les couleurs `rgb(...)` ou hexadecimales, refuse les caracteres hors ASCII et les lignes de longueurs differentes. Il ne tronque pas les silhouettes et n'execute pas le HTML. Les fichiers TXT et JSON sont ecrits a cote du HTML.

Lors du premier essai, le suivi automatique du telechargement n'a pas signale le fichier alors que Chrome l'avait bien enregistre dans Downloads. La verification du fichier HTML a permis de confirmer l'export. Le bouton Copy as text n'a pas fourni de contenu via le presse-papiers de l'automatisation ; l'export HTML a servi de source fiable.

Le site peut reinitialiser ses reglages automatiquement apres le chargement d'une image. Attendre l'apparition du nouvel apercu, puis verifier le preset, Detail, Invert et Color avant l'export. La palette Standard utilisee pour le loup reste strictement ASCII ; les trois autres illustrations utilisent Classic 10. L'alphabet reel de chaque export est conserve dans la provenance.

## Comparaison locale disponible

Un convertisseur local simple a egalement ete prepare pendant le blocage initial d'import du navigateur. Il utilise Pillow, deja disponible dans l'environnement ComfyUI de ce PC :

```powershell
& 'D:\ComfyUI\venv\Scripts\python.exe' web/tools/convert-image-ascii.py <source.png> --width 64
```

Il conserve les proportions avec un rapport largeur/hauteur de cellule de 0,545, reechantillonne l'image par moyenne de zone, associe la luminance a des caracteres ASCII et conserve les couleurs moyennes des cellules. Il produit un TXT, un JSON et un apercu HTML autonome. C'est une conversion de comparaison, pas un modele generatif ni une preuve de superiorite sur le site.

## Seconde passe integree au prototype

Les petites conversions perdaient trop de details, notamment sur le visage de Mira. Les illustrations de dialogue et de combat ont ete agrandies ; la grille de gameplay ne change pas.

| Illustration | Source retenue | Style source | Export du site | Usage |
| --- | --- | --- | --- | --- |
| Loup | `wolf-1792931594491` | carved | 100x33, Standard | Combat |
| Mira | `keeper-1792931604742` | carved | 120x50, Classic 10 | Ses trois dialogues |
| Abbaye | `abbey-1792931614952` | carved | 120x45, Classic 10 | Accueil et carnet du lieu |
| Roncenoire | `forest-1792931726010` | map | 100x42, Classic 10 | Carnet du lieu |

Le premier essai de foret `forest-1792931629192` a ete ecarte pour sa perspective oblique. La seconde image montre les cimes et l'autel depuis le dessus. Le croquis ne sert pas de geometrie de collision.

Les exports HTML retenus portent le nom `website-large.html` dans leurs dossiers, accompagnes des TXT et JSON extraits. Les variantes plus petites et les palettes Detailed restent dans `website.html` pour comparaison.

`web/assets/ascii/sources.json` selectionne ces fichiers et conserve les notes de revue visuelle de Codex. Pour reconstruire les donnees consommees par le jeu :

```sh
node web/tools/build-illustrations.mjs
node --test web/tests/*.test.mjs
```

Le constructeur exige les exports locaux originaux. Il corrige la luminosite des couleurs avec un gamma de 0,62 pour compenser les surfaces noires entre les traits des caracteres, puis quantifie les couleurs RGB par pas de 17. Les caracteres ne changent pas. `web/src/illustrations.mjs` est autonome et suffit au jeu ; `web/assets/ascii/provenance.json` conserve les sources, prompts, graines, palettes et ajustements. Les images sources et les galeries restent des fichiers de production ignores par Git.

La galerie de cette passe est `web/artifacts/ascii-round2/index.html`. Les captures `title.jpg`, `mira-game.jpg`, `combat.jpg` et `mobile-combat.jpg` montrent les controles dans Chrome. Les 31 tests couvrent aussi les nouvelles grilles colorees et leur provenance.

## Serie de personnages et creatures regionaux

Quatre sources generees localement puis exportees du site en Classic 10, Invert desactive et Color active :

| Illustration | Source retenue | Graine | Export du site | Affectation |
| --- | --- | --- | --- | --- |
| Nelle | `nelle-1792958347850` | 421 | 120x50 | Gardienne des digues et suivi de ses quetes |
| Doran | `doran-1792958378906` | 422 | 120x50 | Dernier sonneur et suivi de ses quetes |
| Sangsue de tourbe | `leech-1792958394705` | 423 | 100x33 | Ennemi `fen.foe0` |
| Colosse sourd | `colossus-1792958410801` | 424 | 100x42 | Boss `peaks.boss` |

Les HTML, TXT et JSON portent le nom `website-large` dans leurs dossiers. Les prompts complets, graines, hashes et ajustements de couleur sont aussi conserves dans `web/assets/ascii/provenance.json`. Gamma 0,62 et quantification par pas de 17 sont inchanges. Aucun modele supplementaire n'a ete telecharge.

Les portraits sont selectionnes par `keeperArt` pour les deux gardiens, puis conserves par les choix de quete. Les autres anciens gardent leurs illustrations. Les affectations des deux ennemis sont appliquees apres creation des adversaires d'expedition : les noms generiques de ces derniers ne recoivent pas automatiquement l'image d'une sangsue ou d'un colosse.

La commande de construction produit desormais la galerie `web/artifacts/ascii-gallery/index.html`, avec les huit sources et conversions, et des liens directs vers les versions corrigees. La galerie historique `ascii-round2` reste une archive de la passe precedente. Captures en jeu : `nelle-dialog.jpg`, `doran-dialog.jpg`, `leech-combat.jpg`, `colossus-combat.jpg`, `mobile-nelle.jpg`, `mobile-leech.jpg` et `mobile-colossus.jpg` dans `ascii-gallery`.

Verification : 35 tests passent, dont affectation des portraits apres les choix et des dessins dans les vrais etats de combat. Chrome : dialogues de Nelle et Doran, victoire contre la sangsue, parcours normal jusqu'au colosse apres enigme, garde et retraite de boss desactivee. Le combat du colosse n'a pas ete termine dans cette verification navigateur ; le parcours automatise complet passe toujours. Vue 390x844 : portraits et creatures sans defilement horizontal de leur bloc ni debordement de page ; Nelle est aussi verifiee en 320x720. Sur bureau, le colosse entier, son titre et les cinq actions tiennent dans le panneau de la vue testee (1536x674).

## Validation des prochaines illustrations

Le 26 octobre, l'utilisateur a de nouveau exige de vrais outils, en citant explicitement Image to ASCII, apres avoir juge insuffisants certains assets manuels. Les prochains remplacements doivent suivre ce flux reel ; une silhouette ecrite dans le code ou une conversion locale ne doit pas etre presentee comme une sortie du site.

### Gardien de Cendre : combat et carte

Source : cas `sentinel`, style `carved`, graine 526, 768x768, poids FLUX.2 Klein deja installes. Dossier retenu : `web/artifacts/image-ascii-tests/sentinel-1793031832606/`. Deux exports effectues sur le site : `website-large.html` en 100x50 et `website-map.html` en 60x30, Classic 10, Invert desactive et Color active. L'importeur existant a extrait les TXT/JSON et le hash commun de l'image source.

`sources.json` associe maintenant un `mapFile` optionnel a une illustration. Le constructeur valide les deux grilles, leur provenance et leur image commune, puis ajoute une variante `map` a l'asset genere. Le sprite de carte garde toutes ses couleurs RGB ; il ne repasse pas par une palette de couleur unique par caractere. L'ancrage est calcule sur les pieds visibles, sans redessiner ou tronquer l'export.

Reconstruction : `node web/tools/build-illustrations.mjs`, puis `node web/tools/review-guardian.mjs`. La page de comparaison est `http://127.0.0.1:4173/artifacts/guardian-review/index.html`. Elle presente explicitement la source raster et les deux conversions, puis un apercu ASCII avec le vrai dessinateur, sans charger de sauvegarde. Le jeu ne charge que les donnees ASCII generees.

Verification : 70 tests locaux, comparaison et apercu de carte inspectes dans Chrome. La verification visuelle du nouveau portrait dans un vrai combat est restee bloquee par le controle automatique du navigateur (limite d'usage) ; ne pas l'annoncer comme realisee. Les autres silhouettes manuelles restent a reprendre et le resultat artistique du Gardien reste a evaluer par l'utilisateur.

Pour relancer ComfyUI dans un environnement dont `D:\ComfyUI\output` est protege, les dossiers de sortie, temporaire et utilisateur peuvent etre explicitement places dans le projet via les arguments ComfyUI. La passe a utilise `web/artifacts/comfy-runtime/` et uniquement les noeuds natifs. Cela ne modifie pas la configuration permanente du poste.

### Voyageur, Orren et Lys : portraits

Trois nouvelles sources locales en 768x640, style carved, puis conversions reelles sur le site en Classic 10, Invert desactive et Color active :

| Asset du jeu | Cas / graine | Dossier source | Export |
| --- | --- | --- | --- |
| `hero` | traveler / 627 | `traveler-1793048999673` | 100x42 |
| `smith` | smith / 628 | `smith-1793048996829` | 120x50 |
| `healer` | healer / 629 | `healer-1793049003976` | 120x50 |

Chaque dossier sous `web/artifacts/image-ascii-tests/` contient `source.png`, rapport, workflow et `website-large.html`, TXT et JSON. Le constructeur genere les illustrations et leur provenance comme pour les autres selections. Le jeu utilise les portraits dans la fiche du voyageur et les dialogues de Clairval. Ce sont des portraits ; ils ne constituent pas des planches de poses animees et ne remplacent pas encore les petits sprites de carte.

Verification : 71 tests locaux ; Chrome sur la partie de test du port 4180, voyages et dialogues d'Orren/Lys, acceptation de quete, reprise et fiche du voyageur dans l'inventaire. Profils 390x844 et 320x720 sans debordement horizontal apres correction du titre des panneaux (largeurs CSS 355 et 291). Captures dans `web/artifacts/character-portraits/`. Cette nouvelle verification de portraits a abouti ; la verification du combat du Gardien anterieurement bloquee n'a pas ete rejouee dans cette passe.

Comparer la reconnaissance du sujet, les proportions, le contraste et le detail utile a la taille reelle du jeu. Une image source reussie peut devenir illisible apres conversion ; ajouter des details minuscules n'assure pas un meilleur asset ASCII.

## Poses du voyageur, seconde passe du 31 octobre 2026

Les 12 poses raster issues du batch FLUX local ont ete validees visuellement par l'utilisateur, puis converties separement sur Image to ASCII en Detail 60, Dense, Invert desactive et Color active. Chaque export fait 60 x 40, soit un cadre de carte comparable au voyageur existant. Les 12 exports HTML/TXT/JSON sont sous `web/artifacts/traveler-poses-experiment-20261031/website/`, dossier ignore par Git.

Reconstruire le candidat autonome :

```powershell
node web/tools/build-traveler-pose-candidate.mjs
node --test web/tests/*.test.mjs
```

Le candidat `web/assets/ascii/candidates/traveler-poses-20261031.json` conserve les 12 hashes de sources et d'exports, les caracteres et couleurs du site, et reste marque `pending` / `selectedForGame: false`. La page `web/traveler-review.html` le compare au voyageur actuel sur la vraie carte et affiche les douze cellules converties. Une comparaison raster reste distincte d'une validation de l'ASCII final ; aucun sprite du jeu n'est remplace avant cette derniere revue.

Les rapports bruts portent `approvedForGame: false` a leur creation. L'integration passe par une selection distincte apres revue visuelle, pas par leur chargement automatique. Les huit selections actuelles sont des choix d'implementation de Codex pour le prototype, pas une validation artistique finale exprimee par l'utilisateur. Les cartes jouables conservent leurs collisions, interactions et entites. Des passes distinctes dans `web/src/valombre-scenery.mjs`, `web/src/regional-scenery.mjs` et `web/src/frontier-scenery.mjs` recomposent les sols et materiaux du prologue et des 42 cartes d'extension ; elles ne transforment pas les images en collisions. Les douze portraits et boss des six dernieres regions sont des prototypes ASCII ecrits a la main, pas des sorties de ce pipeline ; ils restent a valider ou a remplacer.
