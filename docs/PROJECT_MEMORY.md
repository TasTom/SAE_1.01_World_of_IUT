# Memoire du projet — RPG fantasy ASCII

Derniere mise a jour : 30 decembre 2026.

- **30 décembre, budget `field-realms`, ambiances intérieures/donjons, confort Sac/Bestiaire/F5 et mixage audio/minicarte (implémenté et vérifié techniquement ; validation artistique utilisateur ouverte).**
  - *Correction du dernier test rouge (`web/src/gfx/field-realms.mjs`)* : simplification géométrique de `maple(g, c)` (`field:russet` et `field:amber`, troncs `9→7` faces, branches `11→9` en angle d'or, rameaux `8→5`, feuilles `4→3` triangles) ramenant les deux modèles strictement sous le budget de `10 000` sommets sans modifier le seuil de `field-realms.test.mjs`.
  - *Ambiances intérieures/donjons et halos interactifs (`Lumière +`)* : `web/src/gfx/particles.mjs` et `web/src/gfx/game-view.mjs` ajoutent `indoorMode` (`indoor` poussières dorées, `dungeon` éclats cristallins) et des balises ascendantes 100 % ASCII (`treasure`, `hearth`, `beacon`) sur coffres, brasiers/feux, portails, escaliers, autels et sanctuaires des Profondeurs (parité `Lumière C` intacte).
  - *Confort RPG (418 objets, 416 créatures)* : recherche instantanée insensible aux accents dans le Sac (`I`) et dans tout le Bestiaire (`B`, avec filtres `Tout` / `Vaincus` / `Inconnus` / `Boss` et compteur de résultats dans `web/src/ui/bag-view.mjs`, `web/src/app.mjs`, `web/game.css`), `Échap` à deux niveaux dans le champ de recherche (vide le texte puis ferme), et sauvegarde rapide **`F5`** (emplacement manuel + toast + son `'page'` + mention dans `? Aide` et `P Sauver`).
  - *Mixage audio indépendant & préférence minicarte* : `Sound.setMix({ music, sfx })` dans `web/src/audio.mjs` et réglages `Musique`, `Bruitages` (`Coupé` / `Doux` / `Normal`) et `Minicarte HUD` (`Affichée` / `Masquée`) dans `web/src/ui/settings.mjs` (`G`), cumulés proprement avec le bouton global `O`.
  - *Contrôles* : nouveau test `web/tests/qol-audio-search.test.mjs` (**4/4**) ; suite Node complète du dépôt **`1 244 / 1 244` au vert** (`0` échec, `0` ignoré, `field-realms.test.mjs` et `mates.test.mjs` compris) ; 6 captures Playwright WebGL2 inspectées dans `output/playwright/qol-and-companions/` (Auberge, `F5`, recherche Sac, filtre Boss + recherche Bestiaire, Réglages audio/minicarte, onglet `Renom → Compagnons`, `0` erreur console/WebGL). Non vérifié : FPS hors SwiftShader, écoute audio réelle des 3 paliers de mixage.

- **29 décembre, moteur ASCII multi-échelles, VFX/game feel combat, blasons ASCII, minicarte, Profondeurs et vie des bourgs (implémenté et vérifié techniquement ; validation artistique utilisateur ouverte).**
  - *Moteur ASCII organique multi-échelles (`Lumière +` et duels)* : nouvel atlas `web/src/gfx/organic-atlas.mjs` (3 paliers optiques `4×6` / `5×7` / `6×10` suréchantillonnés 4×, 10 rangées 100 % ASCII symbolique imprimable sans bruit alphabétique), shader `organicGlyph` dans `web/src/gfx/shaders.mjs` avec décalage par matériau ancré au monde, contours directionnels, découpe de toits par tramage Bayer 4×4, particules ASCII dédiées (`POINT_FS` tag `251/255` : pluie `/ \`, braises `^ *`, flocons `* +`, éclats `~`), écume de rive animée et reflets sur l'eau et les pavés humides (`uOrgWet`). Sélecteur en direct dans Réglages (`G → Moteur ASCII` : `Multi-échelles` / `Grille classique` via `dataset.ascii`). Encre dédiée du héros, visages fins `uFine`, portraits de dialogue `uConversation` et parité `Lumière C` préservés.
  - *Combat VFX & ressenti tactique* : `web/src/gfx/combat-fx.mjs` (`CombatParticles` injecté dans `StageView` + `impactShake` avec micro hit-stop respectant le mouvement réduit), `spell-fx.mjs` enrichi, badges d'intention ennemie (`[X] MORTEL`, `[!] LOURD`, `[~] EFFET`, `[#] GARDE`, `[/] ATTAQUE`), mise en valeur élémentaire directe (`↑ +30 %` / `↓ −25 %`), nombres flottants différenciés (`.is-crit`, `.is-weak`, `.is-resist`, `.is-heal`), gestes QTE recadrés en instruments ASCII (`web/src/trial-view.mjs`) et écran *Victoire* enrichi (résumé de gains/niveau) avec correctif anti-flash noir sur redimensionnement (`#frame(0)` dans `stage-view.mjs`).
  - *Emblèmes ASCII, minicarte, transitions et Profondeurs* : blasons et sigils ASCII colorés pour les 6 Voies + barres de profil et en-têtes Atlas/Bestiaire/Grimoire (`web/src/ui/path-emblems.mjs`, `path-view.mjs`) ; minicarte ASCII colorée repliable + boussole d'objectif (`web/src/ui/minimap.mjs`, masquée sur mobile `≤ 960 px`) ; transitions de zone en rideau ASCII + cartouche (`web/src/gfx/transition.mjs`) ; vie ambiante (passants, animaux de ferme et hirondelles en `Lumière +`) étendue aux 51 autres bourgs et hameaux extérieurs (`web/src/gfx/town-life.mjs`) ; 4 nouvelles rencontres risque-récompense dans les Profondeurs (`shrine`, `coffer`, `brazier`, `oracle` dans `delve-events.mjs`, `dungeons.mjs`, `engine.mjs`, `actors.mjs`, `DELVE_ONE_TIME_IDS`) + bandeau d'étage et de gardiens dans le HUD ; chevauchements `.toasts`/`.hud-menu` et `.hud-hint`/`.hud-log` corrigés dans `web/game.css`.
  - *Contrôles* : tests dédiés `organic-ascii.test.mjs`, `combat-and-emblems.test.mjs`, `town-life.test.mjs`, `minimap-and-delves.test.mjs` et suites existantes (`delve-events`, `game`, `trials`, `ui-modules`, `visual-life`, `hero-ascii`, `human-ink`, `people`, `nameless-towns`) ; captures Playwright WebGL2 bureau `1280×800` et mobile `390×844` dans `output/playwright/ascii-engine-after/`, `output/playwright/four-pillars/` et `output/playwright/five-pillars/` (`0` erreur console, `0` chevauchement HUD, `0` débordement mobile). Non vérifié : FPS hors SwiftShader.

- **29 décembre, décision confirmée et reconstruction E.** Les morphologies FLUX Aurel-ajuste et Elane-ajustee sont validées, pas les reconstructions 3D. Priorité à la préservation des détails. Pixal3D MultiView exécuté à partir de face, profil gauche et dos détourés. Conserver les maillages bruts avant remaillage, pas seulement les copies PBR. Sorties dans output/playwright/clairval-continu/mira-3d/Kavok-E/hd. Aurel : 1 951 086 triangles bruts, 259 906 PBR ; Élane : 2 364 212 bruts, 259 884 PBR. Les graphes Aurel-HD.json et Elane-HD.json du dossier parent produisent les deux versions (nœud 55 : géométrie décodée et couleurs par sommet ; 52 : raffinement 1024, remaillage 768 et trois cartes PBR 2048). Les premiers essais à 62 000 triangles sont séparés. Contrôle Blender 5.2.1 : vues orthographiques, volumes sans couleur, visages, rotation 360°, textures intégrées vérifiées après réouverture. Défauts persistants : yeux en relief anormal chez Élane, iris et lèvres peu lisibles, doigts et orteils fusionnés ou mal définis, reflets et taches du short. Les tenues techniques font partie du maillage. Ne pas valider les visages sur les seules silhouettes. Prochaine étape proposée : références rapprochées et reconstruction localisée des visages et mains, avant retopologie et squelette. Aucun changement des avatars en jeu.

- **29 décembre, version E des héros : génération FLUX.3 Klein demandée pour les corps eux-mêmes.** Deux planches par adulte, sans cheveux ni accessoires, en pose A et tenue technique. Candidats à valider : Aurel-ajuste et Elane-ajustee dans output/playwright/clairval-continu/mira-3d/Kavok-E. Vues face, profil gauche et dos recadrées dans selection. Contrôler les doigts d’Aurel et l’orientation des mains d’Élane avant la reconstruction. Ce sont des références 2D, pas des corps articulés. Aucun remplacement des héros D ni des références HD précédentes. La reconstruction Pixal3D, la retopologie et les contrôles Blender restent à faire.

- **29 décembre, épaules et bras, à valider visuellement.** Aurel et Élane : épaules plus basses au repos, mouvement lié à la respiration, poignets moins écartés et pouces rapprochés de la paume. Empiècements articulés, manches longues ajustées et option « Retroussées » au-dessus du coude (la valeur sauvegardée reste short). Les sommets ouverts des manches sont refermés sur les deux morphologies. Rendu ASCII coloré conservé. Contrôles : hero-arms.test.mjs et clairval-check.mjs avec hero arms.

- **28 décembre, traits et cou, à valider visuellement.** Les maillages jouables d’Aurel et Élane gardent les yeux, les coiffures amovibles et le rendu ASCII. Profils distincts pour le nez, les lèvres, les pommettes et le menton, oreilles creusées, barbe plus douce sur Aurel. Cou effilé à double influence avec ombre sous la mâchoire et retour intérieur du col. Tests dans web/tests/hero-profile.test.mjs ; la planche de comparaison utilise les arguments traits-2 --profiles de hero-detail-board.py. Ces retouches ne modifient ni les portraits de PNJ ni les GLB sources.

- **28 décembre, regard et mèches des héros, à valider visuellement.** Aurel et Élane ont des yeux statiques en relief avec paupières, iris ambre ou vert et reflets orientés du même côté. Les coiffures amovibles ont des mèches effilées dont les pointes suivent la foulée, sans mouvement propre au repos. Les diagonales ASCII suivent le contraste des cheveux. Les détails des yeux se voient surtout en gros plan, pas au zoom courant de Clairval. Aucun portrait de dialogue ajouté pour les héros.

- **28 décembre, lisibilité ASCII des héros.** Les modèles du joueur utilisent six gammes de caractères ASCII imprimables (tissu, peau, cheveux, cuir, métal, cape). Grille minimale 3 × 5, avec une taille plus grande pour les vues rapprochées et une grille plus fine sur la tête. Motif ancré au monde, aucune animation aléatoire des lettres. Les décors et PNJ conservent leur rendu. Contrôles dans web/tests/hero-ascii.test.mjs et web/tools/browser-qa/clairval-check.mjs avec les arguments hero ink. Rendu à valider artistiquement.

- **28 décembre, rendu des héros.** Maintenir un ASCII coloré lisible, même en améliorant la finesse des visages et des équipements. L'aspect des caractères prime sur un faux rendu lisse. Comparer à caméra identique sur la carte et de près.

- **28 décembre, troisième passe jouable, à valider visuellement.** Les visages par défaut sont maintenant deux maillages de jeu dérivés des têtes Pixal3D rapprochées d'Aurel et Élane, sans expressions. Cou à double influence tête/torse, col et empiècements aux épaules. Dans « Votre tenue » : ourlet libre ou rentré, pantalon droit ou ample et bottes hautes ou basses. La géométrie du bas des jambes revient au pantalon en bottes basses. Les variations de tissu ne modifient plus le cuir. Les GLB haute résolution ne sont pas chargés directement en jeu. Les quatre apparences s'appuient toujours sur deux identités de base.

- **28 décembre, suite demandée.** Séparer réellement chemise, pantalon et bottes sur les deux morphologies. Reprendre le raccord cou/torse et rapprocher les visages statiques en jeu du design validé, pas de la tête générique du mannequin. Références de travail : Voyageur C et Élane de la planche FLUX.

- **28 décembre, deuxième passe jouable.** Squelette propre aux héros (15 os, 12 clips) : repos debout, respiration, appuis fixes, correction des genoux par cinématique inverse et compensation du passage des semelles sous le sol. Les pistes source restent disponibles pour les PNJ. Sur les deux morphologies, chemise, manches, avant-bras, gants ou mains, pantalon, bottes, manteau et pans séparés. Fourreau des épées sur la ceinture, carquois des arcs sur le manteau ou la tunique, épaulières sur le manteau. Réglages cosmétiques dans « Votre tenue ». Les versions de secours et les anciennes armures ne proposent pas toutes les combinaisons. Le prototype C reste une référence statique distincte.

- **28 décembre, consigne confirmée pour le héros.** Le visage du modèle de jeu reste statique, sans expressions. Continuer la modularisation des vêtements, superpositions et équipements. Revoir en priorité les appuis, le dos trop courbé et les jambes trop fléchies au repos sur les deux morphologies. Les portraits de dialogue des PNJ ne sont pas concernés.

- **28 décembre, première intégration modulaire en jeu.** Deux bases MPFB adultes de 13 380 sommets chacune, liées aux 15 os de Kavok ; les visages et les cous visibles viennent de ces bases. La tenue longue recouvre le reste du corps, non envoyé au rendu en mode habillé. Les coiffures sont séparées. Le menu « Votre tenue » gère aussi la ceinture et la sacoche de voyage. Chaîne réelle : bassin, pantalon, ceinture, sacoche. La suppression de la ceinture masque la sacoche sans écraser le choix enregistré. Les autres équipements utilisent les attaches existantes du squelette. Ce n'est pas encore une garde-robe où chaque manche, botte, gant et sous-couche se retire individuellement. Voir docs/HERO_MODULAR.md.
- **28 décembre, prototype C distinct de l'avatar animé.** Voyageur-C.glb et Voyageur-C.blend dans output/playwright/clairval-continu/hero-head-C : corps avec cartes PBR d'origine, tête séparée et deux yeux indépendants. Référence statique, pas de portrait, pas encore la tête HD dans le moteur ASCII. Une version simplifiée de sa coiffure est amovible en jeu. Essais locaux sur la branche feat/mira-rig-b, sans validation artistique de l'utilisateur à ce stade.

- **28 décembre, précision sur les personnages adaptatifs.** Deux bases anatomiques adultes, masculine et féminine, sans coiffure ni habit incorporé. Coiffures et équipements interchangeables. Points d'ancrage sur le squelette ou sur la couche portée en dessous, par exemple sacoche sur ceinture. Ne pas confondre la référence visuelle du costume 1024/PBR 2K et le corps nu du personnage.

- **28 décembre, option C choisie.** Le corps du Voyageur Aurel-pbr-pilot-hd_00001.glb (raffinement 1024, PBR 2K) et ses matières sont appréciés. Ne pas les régénérer. Reconstruire séparément la tête avec des vues techniques rapprochées et ses propres matériaux, en priorité les yeux et la bouche, puis contrôler le raccord du cou. Aucun portrait de dialogue. Le pilote de départ est statique, sans squelette.

- **28 décembre, rendu peint jugé insuffisant, recherche 2D vers 3D demandée.** Les essais de correction UV et du mouvement de la pèlerine sont isolés dans Aurel/fine et Elane/fine ; ne pas les installer sans vérifier la liaison avec le bras en course. La priorité passe à la chaîne de reconstruction à partir des vues 2D. Le pilote ComfyUI local du Voyageur est dans output/playwright/clairval-continu/pbr-pilot, voir docs/HERO_PBR_PILOT.md. Avec les trois vues brutes, une coque rectangulaire a été reconstruite. En ne changeant que les fonds détourés, la coque a disparu. Avec raffinement 1024 et remaillage 512, le GLB statique compte 61 994 triangles, trois images PBR 2048, pas de squelette. Les yeux et les doigts restent à reprendre. Pas d'installation de poids ou de mise à jour de ComfyUI. Aucun modèle du jeu remplacé dans ce pilote. La variante à quatre vues et les pièces séparées restent des pistes, pas des décisions validées.

- **28 décembre, deuxième version Blender peinte intégrée localement, à valider artistiquement.** Voir docs/HERO_PAINTED.md. Deux nouvelles planches FLUX.3 Klein en pied (fichiers Aurel et Elane, noms de production seulement), Pixal3D, sections ajustées au nuage, UV peints par pièce et surface de visage continue comme pour Mira B. Maillages de 24 160 et 25 984 triangles. Les deux GLB ont été réimportés dans Blender : six objets, quinze os, douze animations, peinture intégrée. Dans le jeu, RGB échantillonné aux sommets avec teintures partielles, sous-tunique ajustée à la cotte de mailles. Les quatre apparences partagent deux bases. Aucun portrait. Captures sous output/playwright/clairval-continu/hero-peint : même cadrage à Clairval que le premier Blender, comparaison avec Mira, rotation/course/attaque, essayage à 1100 × 680 et 390 × 844 ; 107 tests ciblés réussis, pas de nouvelle suite complète. Détails du regard réduits à la distance carte, raccords de profil et autres armures encore à surveiller.

- **28 décembre, correction artistique demandée :** le premier héros Blender D est insatisfaisant. Viser le réalisme stylisé de Mira en pied, proportions adultes, détails peints, matières et regard naturels. Pas de portrait. Le premier export reste une référence de comparaison, pas une validation artistique.

- **28 décembre, héros Pixal3D et Blender intégré localement, validation visuelle utilisateur en attente.** Les surfaces des deux morphologies sont reconstruites par sections ajustées au relief Pixal3D puis dépliées, équipées et liées au rig dans Blender 5.2. Voir docs/HERO_BLENDER.md. La version D procédurale reste un repli. Les deux GLB ont été réimportés : 12 574 triangles pour heroM, 12 830 pour heroF, six objets, quinze os et douze animations chacun. Les GLB utilisent des textures UV ; les modèles du jeu reprennent les triangles et les teintes des matières en ASCII, avec équipements distincts. Les coiffures du Garde et de la Mystique restent spécifiques à D. 105 tests ciblés réussis. Comparaisons avec D à Clairval, caméra identique, et vidéo de contrôle sous output/playwright/clairval-continu/hero-blender. Pas de validation exhaustive de toutes les armures ni de portrait de dialogue.

- **28 décembre, nouvelle décision :** reconstruire le héros en pied depuis les deux planches FLUX.3 Klein via Pixal3D multivue et Blender, sans portrait. Garder la version D procédurale comme repli. Conserver la personnalisation et les prises d'armes sur le rig du jeu.

- **28 décembre, héros D intégré localement, appréciation artistique en attente.** Les planches en pied FLUX.3 Klein (web/tools/hero-d-flux.mjs) servent de références, pas de textures : profils et sections 3D dessinés à la main en JavaScript, couleurs par matière et par sommet. Ni reconstruction Pixal3D ni GLB requis au chargement. web/src/gfx/hero-d.mjs et hero-shape.mjs : deux morphologies, quatre apparences, yeux, coiffures, tunique, ceinture, gants et bottes articulés sur le rig existant (115 poses, 12 clips). Carte, combat et essayage passent par heroLook. Le sélecteur « Votre tenue / Silhouette » est enregistré dans kavok.cosmetics.v1, sans toucher à la progression. Aucun portrait de dialogue du héros ajouté.
- **Contrôles D.** Comparaison Chrome isolé à Clairval (30,16), 1100 × 680, sans nuit, lumière renforcée. Planches en pied à échelle 0,75 et inclinaison 0,31, pose idle 1,25 s. Captures sous output/playwright/clairval-continu/hero-D : avant, v2 (carte, face, dos, maille), motion (108 images, rotation, course, attaque épée/arc en studio), v3 (essayage réel, grille doublée, 1100 × 680 et 390 × 844). À distance normale, les détails du regard restent petits ; pas de validation exhaustive de chaque combinaison d'armures. 102 tests ciblés réussis après réglage de l'essayage. Suite générale avant ce dernier réglage : 1128/1129, seul échec indépendant dans field-realms.test.mjs : field:russet et field:amber ont chacun 11664 sommets pour un seuil strict de 10000. Ne pas relâcher ce seuil. Les deux décors n'ont pas été modifiés pour le héros.

- **28 décembre, décision pour le héros : direction D.** Combiner une silhouette fantasy stylisée lisible sur la carte et les détails d'un dessin anime. Uniquement le personnage 3D jouable en ASCII coloré, sans portrait de dialogue. Conserver les équipements visibles, les apparences, les animations et les sauvegardes.

- **27 décembre, extension validée et intégrée : Mira et Orren.** Avec Lys, trois locuteurs utilisent désormais un portrait 2D en ASCII adaptatif, huit expressions par personnage. Les fichiers restent indépendants dans web/assets/{mira,orren,lys}/dialogue.bin. Le lecteur commun est web/src/gfx/dialogue-art.mjs ; repli sur les bustes 3D et aucun remplacement du terrain. Mira passe de l'inquiétude à la joie au retour de la Braise ; la forge s'ouvre sur un Orren neutre. Les 16 poses ont été vérifiées par sélection explicite dans une session de test, elles n'ont pas toutes une réplique dédiée. Voir docs/LYS_DIALOGUE.md. Les autres habitants n'ont pas été convertis.

- **27 décembre, décision : Lys 01 en ASCII adaptatif C pour le dialogue.** L'essai validé privilégie les détails des yeux et de la bouche. Le pilote porte sur Lys, avec huit expressions, sans changement du modèle de terrain. Cette décision remplace le statut ouvert des essais B/C pour ce personnage seulement.

- **Implémentation du pilote** : StageView charge web/assets/lys/dialogue.bin uniquement pour Lys. Le portrait est recomposé en caractères ASCII colorés (29 589 cellules, glyphes et couleurs par région). Le buste H reste disponible si les données ne se chargent pas. La quête utilise le neutre et la joie ; les six autres expressions sont disponibles pour la mise en scène, vérifiées en imposant les émotions dans la session de test. Les gestes suivent le texte, sans synchronisation audio. Comparatifs et captures : output/playwright/clairval-continu/lys-live. Voir docs/LYS_DIALOGUE.md.

- **27 décembre, direction artistique validée pour Lys : 01 anime.** Retenir le portrait de face FLUX.3 Klein aux yeux rééquilibrés, `output/playwright/clairval-continu/lys-dialogue-2d/Lys-anime.png`, et non la variante aquarelle ou le recadrage de la planche multivue. Les essais ASCII B (fixe) et C (animé) restent des maquettes hors jeu. Choix B/C, remplacement du buste H et extension aux autres PNJ non décidés.

- **27 décembre, Lys et Orren : portraits H**. Poursuite de la reconstruction des orbites. Quatre globes fermés adaptés à la forme des visages, raccords de peau Socket et Canthus, paupières ajustées, redistribution locale des boucles des lèvres et retouche de peau sur les UV. La version G est conservée dans anatomie/portrait-G. Les corps de terrain D ne sont pas modifiés. Le rendu reste stylisé ; légère démarcation sur la paupière de Lys en très gros plan. La qualité visuelle reste à apprécier par le joueur. Voir docs/ANATOMIE_CLAIRVAL.md.

- **27 décembre, Lys et Orren : portraits G**. Priorité demandée au regard et au visage. Les yeux ont des iris, des pupilles et des reflets indépendants, avec paupières couvrantes, cils, sourcils mobiles et sourire des paupières. Le flux facial conserve huit octets par sommet. Les tags 30/31 portent le mouvement des iris et la pente de la surface ; le tag 32 porte le clignement en profondeur. Les bustes ajoutent les tresses en volume de Lys, des mèches sur la barbe d'Orren, des finitions de col et des matériaux GLB différenciés. Corps D inchangés. Les entrées et contrôles sont décrits dans docs/ANATOMIE_CLAIRVAL.md. L'appréciation artistique et la généralisation aux autres PNJ restent ouvertes.

- **27 décembre, Lys et Orren : portraits F**. Poursuite validée de la passe anatomique. Implémenté dans les bustes de dialogue : nez et narines en relief, pavillons d'oreille, joues et paupières ajustées, mèches sur les tempes, tresses et barbe, variations des sourcils et du sourire. Les textures UV sont retouchées localement, les tresses ne sont pas entièrement séparées et la chevelure ne fait pas l'objet d'une simulation physique. Corps D inchangés, animation de bouche E conservée. Voir docs/ANATOMIE_CLAIRVAL.md pour la reconstruction et les limites.

- **27 décembre, portraits de Lys et Orren : édition E**. Demande confirmée : reconstruction 3D de la bouche, des lèvres et des dents. Les bustes de dialogue ont désormais deux lèvres animées, une cavité, une langue et deux rangées de huit couronnes visibles. Le moteur anime les formes à partir du texte et désactive l'ancienne ombre ovale uniquement sur ces portraits. Ce n'est pas une synchronisation audio. Corps de terrain inchangés (D). Pour reconstruire sans écraser les bustes E, voir docs/ANATOMIE_CLAIRVAL.md.

- **27 décembre, Lys et Orren : édition D**. Sur demande, séparation physique de la chevelure, de la tenue, des yeux et des paupières sur les corps et les bustes, reconstruction de volumes internes simplifiés et des mains, intégration au moteur ASCII. Voir docs/ANATOMIE_CLAIRVAL.md. Les fichiers UV C servent d'entrée, pas de sortie finale. Les doigts ne sont pas articulés individuellement et les vêtements ne sont pas interchangeables.

- **Textures Lys et Orren** : l'assemblage de trois illustrations sur des triangles a été remplacé par la version C (dépliage Blender, atlas couleur 2K, fusion multivue avec visibilité et couleurs natives Pixal3D). Les quatre GLB et les couleurs des flux de terrain et de dialogue ont été mis à jour ; géométrie et animations inchangées. Voir docs/CLAIRVAL_UV.md avant de régénérer pour ne pas rétablir les anciennes textures.

- **26 décembre, nouvelle demande : reconstruction individuelle complète plutôt que simple adaptation des modèles génériques.** Orren et Lys disposent désormais chacun de deux maillages indépendants (corps et portrait), issus de leurs propres planches FLUX.3 Klein et de Pixal3D MultiView, avec UV et armatures. Voir docs/CLAIRVAL_3D.md. La passe précédente sur squelette commun sert de secours. Mira conserve ses modèles. Les autres habitants sont encore sur le système partagé.

- **26 décembre, extension validée aux autres personnages** : le rendu adaptatif est appliqué en vue de terrain au squelette humain commun (héros, habitants, artisans, passants et voyageurs). Zones définies par triangle dans `web/src/gfx/field-ink.mjs`, teintes et animations conservées. Cinq variantes de regard, coiffes et accessoires retravaillés. Les modèles et portraits multivues propres à Mira restent distincts : aucune reconstruction Pixal individuelle des autres PNJ dans cette passe. Pas de changement de caméra, des animaux ni du système de dialogue.

- **Mira A, rendu adaptatif demandé et intégré sur la carte uniquement** : les triangles portent une zone stable (tissu, cheveux, bijoux et liserés, visage). Le tissu conserve la grille normale, les trois autres zones utilisent deux subdivisions par axe. Le portrait reste indépendant. Contrôle : `node web/tools/browser-qa/clairval-check.mjs mira-adaptive-final silhouettes adaptive` puis `python web/tools/browser-qa/mira-detail-board.py --adaptive`. La généralisation aux autres personnages n'est pas décidée.

- **Choix confirmé : silhouette A pour Mira sur la carte** (26 décembre). Taille +8 %, tête +18 % par rapport au corps Mira B. Le buste de dialogue reste celui de Mira B. Le flux de terrain dérivé est produit par `node web/tools/mira-field.mjs` après la génération du corps. Les caractères plus fins et les accents de couleur sur la carte restent à valider visuellement.

- **Mira B, 26 décembre, remplace le pilote sans squelette** : approche B validée, reconstruction avant généralisation. Après comparaison locale TRELLIS.2 et Pixal3D, volumes Pixal retenus, reconstruction par boucles pour le corps et enveloppe Blender pour le portrait. GLB articulés et texturés dans web/assets/mira ; poses et déformations dérivées pour le rendu ASCII. Voir docs/MIRA_B.md. Warult-home consulté en lecture seule. Seule Mira a été convertie, validation artistique ouverte.

- **Implémenté localement pour Mira uniquement** : `web/assets/models/mira.json` et deux flux binaires, 19 019 triangles pour le terrain, 190 514 pour le gros plan. Deux GLB en pose neutre vérifiés dans Blender 5.2.1 ; ils ne contiennent pas de squelette. Les poses simples du corps, les déformations du visage et le rendu ASCII sont gérés dans le jeu. Procédure : `web/tools/MIRA.md`. Les remarques plus anciennes sur la maquette 2D non intégrée ne concernent pas ces modèles.

- **Demande confirmée, 26 décembre** : reconstruire les personnages et les portraits en vraie 3D à partir de plusieurs vues 2D cohérentes, pas afficher une illustration fixe. Pilote : Mira, deux jeux de trois vues FLUX.3 Klein (face, profil, dos), Pixal3D MultiView local, puis conversion en géométrie colorée pour le moteur ASCII. La généralisation aux autres personnages reste à valider.

Ce document conserve les demandes et les choix de l'utilisateur pour reprendre le travail d'une session a l'autre. Il decrit la direction du futur jeu ; il ne signifie pas que les fonctionnalites sont deja implementees. Une nouvelle instruction explicite de l'utilisateur peut faire evoluer ces choix.

## Ou en est le projet (26 decembre 2026) : a lire en premier

- **Portraits stylisés et expressifs (26 décembre, direction validée)** : l'utilisateur veut des morphologies masculines et féminines distinctes, des visages individualisés, des cheveux et tenues naturels, des expressions (joie, colère, tristesse, inquiétude) et une bouche animée. Conserver impérativement l'ASCII coloré. Trois références consultées dans `output/playwright/clairval-continu/reference-portrait/` (regards en amande, mèches, poses de trois quarts).
- **Sources 2D : demande explicite FLUX.3 Klein dans ComfyUI local.** Essai Mira non intégré dans `output/playwright/clairval-continu/mira-flux3/`. Modèle `flux3_image_klein_sd_Q4_K_M.gguf`, encodeur `qwen3vl_4b_int8_convrot.safetensors`, `flux2-vae.safetensors`, graine 127004, er_sde / simple, 15 étapes, CFG 1, 960 × 1088. Installation de ce poste : `~/ComfyUI/venv/Scripts/python.exe`. Versions ASCII 240 × 163 et 100 × 64, maquette de dialogue statique à valider. Le remplacement des bustes animés et la génération de maillages ne sont pas décidés par cet essai.
- **Implémenté localement** : `web/src/gfx/expressive-busts.mjs` compose des bustes 3D de dialogue distincts du modèle de terrain, avec palettes communes et profils dédiés notamment à Mira, Lys, Orren et Soline. Les proportions des épaules, de la taille et du bassin des PNJ humains varient sur la carte. Les répliques orientent les expressions par mots-clés français ou `ui.emotion` explicite ; le rythme de parole est synthétique et non synchronisé avec un enregistrement. Les captures `expressions-final` du contrôle `clairval-check.mjs` incluent quatre émotions forcées sur Mira pour inspection, et les dialogues réels. La validation esthétique et la direction manuelle des répliques restent ouvertes.

- **Exigence confirmée le 26 décembre : qualité des personnages et animaux.** Le modèle 3D d'un PNJ doit aussi tenir le gros plan dans le cadre de discussion, pas seulement sur la carte. Contrôler les visages, le regard, les cheveux, les vêtements et le contraste sur ordinateur et mobile. Le rendu reste en ASCII coloré.
- **Passe locale sur les portraits** : cadrage et éclairage de conversation dans `stage-view.mjs`, fond bleu pétrole en cellules ASCII, détails et clignement des yeux sur le squelette, habits de métier des douze ateliers de Clairval et mantelet de départ. Nouveaux volumes articulés pour le cheval, le chien, le chat et la poule. Corps humain de base partagé, pas de remplacement global des personnages. Les captures de contrôle sont produites avec `node web/tools/browser-qa/clairval-check.mjs dialogue-livraison dialogue` et `node web/tools/browser-qa/clairval-check.mjs modeles-livraison studio`. Validation artistique par le joueur en attente.

- **Direction validée le 26 décembre : villages continus.** Caméra suiveuse, quartiers reliés à pied, pas de découpage en écrans. Clairval est le pilote, pas un plan à recopier partout. Les hameaux de 75 × 50 et les grandes villes de 220 × 160 restent des gabarits proposés, non déployés.
- **Deuxième passe de Clairval (26 décembre, implémentée localement)** : fontaine à huit jets, deux charrettes, sept groupes de caisses et tonneaux, trois potagers et cinq clôtures. Les douze nouveaux ateliers conservent leurs plans de base, avec postes de travail, palettes, enseignes et gestes différenciés. Les 13 trajets d'ambiance de Lumière + (4 passants, 2 chiens, 2 chats, 2 chevaux, 3 poules) sont visuels et indépendants des PNJ de quête. Les sauvegardes et points de repos sur un nouveau meuble sont décalés sur une case libre voisine. Vérification Chrome isolée : `web/tools/browser-qa/clairval-check.mjs vie-apres life`, comparatifs dans `output/playwright/clairval-continu/`. Les autres bourgs n'ont pas encore reçu ces aménagements.
- **Implémenté localement :** Clairval 140 × 100, centre historique conservé, 12 nouvelles maisons accessibles avec registres et résidents, 7 habitants de rue supplémentaires, 6 étals et 2 ponts supplémentaires. Les intérieurs réutilisent des plans meublés existants. En Lumière + : seuils de salles, repère chaud sur mur dégagé près des sorties de donjons compatibles, salut des habitants et faune de Clairval. Les monstres articulés en exploration prennent une posture de garde. Pas de changement de format de sauvegarde. Comparatifs dans `output/playwright/clairval-continu/`. Validation artistique et déclinaison régionale encore à faire.

Le reste du document est un journal, du plus ancien au plus recent : en cas de contradiction, cette page et les sections les plus recentes l'emportent.

- **Epreuve durcie dans la seconde moitie (27 decembre 2026, decision de l'utilisateur, implementee, non committee)** : `src/difficulty.mjs`, `epreuve.late = { from: 100, full: 120, hp: 1.15, attack: 1.2 }` ; a partir d'un adversaire de niveau 100, montee progressive jusqu'au niveau 120, en plus des +30 % de vie et +15 % d'attaque. Voyage et Conte inchanges. Mesure (joueur reflechi, adversaires au-dessus du niveau 100) : en faisant tout, vie mediane aux gardiens de pays de 83 % a 67 %, combats finis sous 35 % de vie de 9 a 35 sur 313, 436/436 ; histoire ordinaire de 68 % a 54 %, sous 35 % de 7 a 28 sur 87, 118/118. Le debutant ne venait pas a bout de l'Epreuve et n'en vient toujours pas a bout (261/436 quetes avant comme apres), arrete plus tot dans la Cour (niveau 114 au lieu de 177). Certains gardiens restent a 80 % et plus (la Cache, le Seuil, le Murmure). Non juge a la main par l'utilisateur. Un reglage plus fort (+20 % / +25 %) a ete essaye et ecarte (7 % de vie au plus juste pour l'histoire ordinaire).
- **Difficulte mesuree avant d'y toucher (27 decembre 2026 ; choix de l'utilisateur : mesurer d'abord ; aucun reglage change)** : `play-through.mjs` a maintenant `STORY=1` (droit au but), `STORY=2` (l'histoire et ce qu'on croise), `MODE=epreuve|conte` et `RECORD=fichier.json` ; la vie restante est celle d'avant le dernier coup (une montee de niveau rend toute la vie). En Voyage, vie mediane aux gardiens de pays (joueur reflechi / debutant) : droit au but 43 % / 52 %, niveau 5 a 6 sous le gardien, le debutant perd 25 combats et doit faire un detour au Grand Cache-cache et au Pays a voix basse ; histoire ordinaire 50 % / 44 %, aucune defaite ; tout faire 80 % / 72 %, aucune defaite. Histoire ordinaire avec chacune des six voies (reflechi) : 47 % (courlis) a 71 % (braisier), aucune defaite. Epreuve en faisant tout (reflechi) : 20 % aux trois premiers pays, puis encore 76 a 92 % aux cinq derniers ; le debutant n'en vient pas a bout. Limites : epreuves de recit accordees, gestes (QTE) non joues, un seul combat par gardien. Decision prise ensuite : Voyage reste tel quel, seule l'Epreuve est durcie dans la seconde moitie (bullet ci-dessus).
- **Partie complete rejouee par l'automate (26 decembre 2026, non committee)** : `web/tools/playtest/play-through.mjs` sait revenir de la Terre sans nom (voyage rapide depuis un refuge), jouer les 24 salles de la Cour en alternance avec les pays, la grande quete des bougies, creuser un objet enterre et compter les quetes restantes a la fin. Resultat : 436 quetes sur 436, niveau 200, chaque coffre ouvert et chaque adversaire battu, environ 60 h avant la grande quete (sa duree mesuree est gonflee : l'automate refait le tour de 30 lieux a chaque passage). Aucun combat perdu sur 2 236, avec le joueur reflechi comme avec le debutant, en difficulte Voyage : le jeu est probablement trop facile pour qui fait tout, a decider avec l'utilisateur (les epreuves sont accordees, pas jouees). Defaut trouve et corrige : dans `craie` et `franc`, traverses d'est en ouest, la porte de retour au bourg etait a l'ouest, derriere un pont ferme (`zone-builder.mjs`, test `tests/ways-back.test.mjs`).
- **Quatrieme grande quete (26 decembre 2026, implementee, non committee)** : "Onze bougies de retard" (`web/src/fete.mjs`, prefixe `fete`), 17 etapes, apres les quinze histoires de la Terre sans nom ; pre `fete.pre`, deux creatures (le Contretemps, l'Empechement), une epreuve (appeler quatorze invites), trois fins, amulette `douzieme`. Trois fichiers `tales/`, `gfx/tales/`, `ordeals/` et `tests/ordeal-fete.test.mjs`. Deux corrections dans `engine.mjs` : une quete sans etape a remplir ni `prompt` ne laisse plus de ligne vide dans le dialogue (plantage a l'affichage) ; une personne peut etre une piece d'epreuve. Comptes : 307 lieux, 436 quetes, 548 creatures, 402 objets, 409 fiches.
- **Le jeu** : Kavok World, RPG de fantasy sombre en ASCII colore, jouable dans le navigateur (`web/`, JavaScript natif, sans dependance ; serveur local sur le port 4173).
- **Le Pays ou l'on n'appelle personne (`appel`, zone 33 — 15e et derniere region) Lumiere + `.wild`/`.town`/`.hamlet` et audit combat du boss 15 (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/unnamed-realms.mjs` (zone 33 dans `horizons.mjs`, `nameless-towns.mjs`, `renderer.mjs`, `air-shader.mjs` et `regional-air.mjs` ; `appel` deja dans `traceProps` `.wild`/`.town`/`.hamlet` de `world-scene.mjs`) : 7 maillages originaux remplacant les 6 monuments (`criersdrum` tambour rouge a baguettes croisees et avis interrompu, `blankpost` poteau a 4 panneaux vierges, `washline` + `tagcloth` anime a 4 draps pastel portant une etiquette blanche vierge, `emptycradle` berceau a bascule vide, capote lin, courtepointe lilas et ruban rouge, `blankbell` cloche en bronze lisse non baptisee + halo `r=4.1`, `bigbook` lutrin du grand registre ouvert a lignes vierges et plume + halo `r=3.9`) ; brume lilas-ivoire douce (`0.08` dehors / `0.04` en bourg et hameau), fines lignes de registre au sol, ondes douces sur l'eau et syllabes perdues autour des cloches et livres. Controle : `unnamed-realms.test.mjs` + `candour-realms.test.mjs` + `nameless-towns.test.mjs` (**15** bourgs et **15** hameaux / **211/211** monuments sans reste, `horizonScene(blank, town/hamlet) === blank` intact) + 12 autres suites `*-realms`/`horizons`/`regional-air` (**47/47**), 13 captures SwiftShader WebGL2 (`output/playwright/unnamed-and-boss/`, 0 erreur console/WebGL) couvrant les 6 monuments `appel.wild`, `appel.town` (*Machin-sur-Chose*), `appel.hamlet` (*Chez-Truc*), parite Lumiere C (`criersdrum`, `blankbell`), animation (`washline` `t1`/`t2` distincts), portrait `390x844` et **audit combat WebGL2 reel du boss 15** (`Le Grand Je-ne-sais-quoi niv. 198` — **15/15 regions et 15/15 boss de la Terre sans nom** complets et audites). Les tests dependant de `franc`/`appel` (`candour-realms.test.mjs`, `unnamed-realms.test.mjs`, `nameless-towns.test.mjs`) restent non commites tant que ces regions ne sont pas commitees. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays ou l'on ne ment plus (`franc`, zone 32) Lumiere + `.wild`/`.town`/`.hamlet` et audit combat du boss 14 (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/candour-realms.mjs` (zone 32 dans `horizons.mjs`, `nameless-towns.mjs`, `renderer.mjs`, `air-shader.mjs` et `regional-air.mjs` ; `franc` deja dans `traceProps` `.wild`/`.town`/`.hamlet` de `world-scene.mjs`) : 7 maillages originaux remplacant les 6 monuments (`applestall` etal raye rouge/lin, 3 rangs de pommes, tonneau et ardoise + halo verger, `noticeboard` + `noteflutter` anime a 9 notes epinglees et toit de tuiles rouges, `mirrorstand` psyche chevalet argent-bleu a boules dorees + halo miroir, `veiledmirror` miroir drappe sous drap de lin noue, `cuthedge` haie carree rase sur bordure pierre avec mot epingle, `plainbench` banc nu a pieds de pierre et 3 coches d'encre) ; brume argent-bleu limpide (`0.065` dehors / `0.032` en bourg et hameau), eclats nets sur l'eau et reflets argentes autour des miroirs (zone neutre autour du heros). Correctif associe repere sur captures (`web/game.css`) : ajout de `z-index: 1; isolation: isolate;` sur `.view-labels` pour que les etiquettes `.tag` triees par `z-index` (commit `d8b6308`) restent strictement sous `.hud` (`z-index: 2`, ex. `!` sur `Lumiere +` et `@` sur `Pour-Tout-Vous-Dire`). Controle : `candour-realms.test.mjs` + `nameless-towns.test.mjs` (**14** bourgs et **14** hameaux / **197/197** monuments sans reste) + 12 suites `*-realms`/`horizons`/`regional-air` (**45/45**), 13 captures SwiftShader WebGL2 (`output/playwright/candour-and-boss/`, 0 erreur console/WebGL) couvrant les 6 monuments `franc.wild`, `franc.town` (*Pour-Tout-Vous-Dire*), `franc.hamlet` (*Entre-Nous*), parite Lumiere C (`applestall`, `mirrorstand`), animation (`noticeboard` `t1`/`t2`), portrait `390x844` et **audit combat WebGL2 reel du boss 14** (`La Grande Psyche niv. 190`, **14/14 boss de la Terre sans nom** audites). Les tests dependant de `franc` (`candour-realms.test.mjs`, `nameless-towns.test.mjs`) restent non commites tant que `franc` n'est pas commite. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Corrections profondeur, superposition et lisibilite (26 decembre 2026)** : audit visuel multi-ecrans (canopee `forest`, interieur `in-village-auberge`, `V Plan` `rebours.town`, Atlas bureau/mobile, `1150x768`, `768x1024`, combat mobile multi-ennemis `390x844`) et correctifs cibles sans toucher aux regles ni aux sauvegardes : (1) `web/game.css` : ajout des 5 classes de sol manquantes en vue `V Plan` (`.paving` 22 969 cases, `.soil` 8 573, `.wetground` 6 432, `.marshfloor` 2 689, `.copper` 748 — auparavant retombant en gris `#5d6b66`), correction du chevauchement `.hud-place`/`.hud-menu` sur `761..1440px` (`place.right=314 < menu.left=318`, -68 px a `1150x768` et -26 px a `768x1024` elimines), retour a la ligne propre de `.hud-prompt` sur `761..1240px` (plus de troncature brutale, marges verifiees), correction de la coupure `Etincell/e` sur les boutons de combat mobile `390x844`, et contraste `.trial .q-miss/.q-out` releve de `#4a4f5c` a `#71788c` ; (2) `web/src/gfx/game-view.mjs` (`#tags()`) : tri des etiquettes par proximite et profondeur (`adjacent`, puis `anchor.y` decroissant), `z-index` explicite et decalage vertical anti-superposition (jusqu'a 2 crans de 20 px). Controle : 8 captures SwiftShader WebGL2 avant/apres (`output/playwright/depth-audit/`, 0 erreur console/WebGL). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Hameaux de la Terre sans nom Lumiere + (13 hameaux, 182 monuments) et finitions UI/accessibilite (26 decembre 2026)** : (1) `web/src/gfx/nameless-towns.mjs` simplifie en liste `PASSES.reduce(...)` et etendu aux `.hamlet` (copie legere `id: .hamlet -> .town`, `width: area.width || area.blocked[0].length`, sans muter `area` ni `area.flora`) ; `traceProps` de `world-scene.mjs` etendu aux 13 `.hamlet` (`mimic.hamlet`..`craie.hamlet`) ; maillage `compartment` ajoute dans `web/src/gfx/dream-props.mjs` (et halo dans `dream-realms.mjs`) pour couvrir les 11 compartiments de `quai.hamlet` ; (2) `web/game.css` : `.hud-prompt` recale proprement entre `.hud-status` et `.hud-tools` sur `1101..1560px` (`max-width`, `ellipsis`, 56 px de marge de chaque cote a `1280x800`, 18 px au-dessus de `.hud-tools` a `1024x768`) et `@media (prefers-reduced-motion: reduce)` etendu a `.foe-life i`, `.map-you`, `.blow-number`, `.passage canvas`, `.passage-veil` et `.passage-title` (`opacity: 0` pour eviter un voile noir fixe) ; (3) favicon SVG monogramme `K` or/obsidienne ajoute dans `web/index.html`. Controle : **43/43** tests (`nameless-towns` couvrant les 13 bourgs et **182/182** monuments de hameaux sans reste, `horizonScene(blank, hamlet) === blank` intact, `dream-realms`..`chalk-realms`, `horizons`, `regional-air`) ; 8 captures SwiftShader WebGL2 (`output/playwright/hamlets-and-hud/`, 0 erreur console/WebGL : `mimic.hamlet`, `housse.hamlet`, `craie.hamlet` Lumiere + et C, `quai.hamlet` `compartment` Lumiere + et C, mesures HUD `1280x800` et `1024x768` sans chevauchement). `README.md`, `GRAND_PLAN.md` et `WORLD_MAP.md` etaient deja en cours de mise a jour par l'autre agent (compteurs 278 lieux / 31 regions / 74 MP3 deja actualises ; il restera la mention `946 tests` et les touches `N`/`V` apres son commit). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays ou rien ne s'efface (`craie`, zone 31) Lumiere + `.wild`/`.town` et audit combat du boss 13 (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/chalk-realms.mjs` (zone 31 dans `horizons.mjs`, `nameless-towns.mjs`, `renderer.mjs`, `air-shader.mjs` et `regional-air.mjs` ; `craie` deja dans `traceProps` `.wild` et `.town` de `world-scene.mjs`) : 7 maillages originaux remplacant les 6 monuments (`tallyslate` tableau d'ecole en chene a craies/calculs/batons de 4 barres en rose + halo craie, `oldsnowman` bonhomme gris de quatre hivers a lunettes rondes, echarpe rouge et pain, `posterwall` mur a 12 affiches superposees et papiers tombes, `stainedsheets` + `stainedcloth` anime au vent a 3 taches vin/encre/boue, `stainedtable` nappe a carreaux rouges, 7 cercles de vin, 3 assiettes bleues et bouteille + halo rose-vin, `footstone` dalle usee de 5 pas et panier de pains) ; brume craie-ivoire (`0.09` dehors / `0.045` en bourg), fines lignes de cahier/poussiere de craie au sol, ondes lentes sur l'eau et poussieres blanches/roses/bleues autour des ardoises (zone neutre autour du heros). Controle : `chalk-realms.test.mjs` + `nameless-towns.test.mjs` (**13** bourgs) + 11 suites `*-realms`/`horizons`/`regional-air` (**42/42**), 12 captures SwiftShader WebGL2 (`output/playwright/chalk-and-boss/`, 0 erreur console/WebGL) couvrant les 6 monuments `craie.wild`, `craie.town` (*Toujours-La*), parite Lumiere C (`tallyslate`, `oldsnowman`), animation (`stainedsheets` `t1`/`t2` distincts), portrait `390x844` et **audit combat WebGL2 reel du boss 13** (`La Grande Ardoise niv. 182`, **13/13 boss de la Terre sans nom** audites sans defaut de cadrage ni de lisibilite). Defaut HUD preexistant repere hors perimetre : sur `1280x800`, un long libelle `.hud-prompt` (`[E] Affronter Vieille rancune niv. 180...` / `La Grande Ardoise niv. 182`) chevauche `.hud-tools` (`O Muet`..`V Plan`). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Finition transversale UI et Lumiere + (26 decembre 2026)** : quatre ameliorations visuelles et UX ciblees sans toucher aux regles ni aux sauvegardes (`web/src/gfx/game-view.mjs`, `web/src/gfx/regional-air.mjs`, `web/game.css`) : (1) en Lumiere + uniquement, remplacement des ovales jaunes plats devant les portes (`entity.type === 'door'`) par un seuil en pierre patinee et un petit paillasson tisse ocre doux (parite Lumiere C strictement preservee) ; (2) barre `.hud-menu` mobile `390x844` passee en defilement horizontal net (`safe flex-start`, `scroll-snap-type: x proximity`, masque de fondu droit, boutons `nowrap` sans coupure de texte) ; (3) brume doree legere (`0.08`) et 36 pollens matinaux derives dans `prelude` (*Le Sentier de l'Aube*) sans modifier les autres cartes `meadow` ; (4) suppression de deux chevauchements HUD bureau (`1280x800`) : les 11 boutons `.hud-menu` tiennent sur une seule ligne (`menu.bottom=44`, `quest.top=62`, ecart 18 px) et `.hud-hint` est releve a `bottom: 152px` au-dessus d'un journal a 4 lignes (`hint.bottom=648`, `log.top=656`, ecart 8 px). Controle : 60/60 tests (`regional-air`, `visual-life`, `old-growth`, `nameless-towns`), 6 captures SwiftShader WebGL2 (`output/playwright/polish/`, 0 erreur console/WebGL : `seuil.town` Lumiere + et C, `bravo.town`, Clairval, mobile `390x844`, `prelude`). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays grand ouvert (`seuil`, zone 30) Lumiere + `.wild`/`.town` et audit combat des boss 10-12 (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/threshold-realms.mjs` (zone 30 dans `horizons.mjs`, `nameless-towns.mjs`, `renderer.mjs`, `air-shader.mjs` et `regional-air.mjs` ; `seuil` deja dans `traceProps` `.wild` et `.town` de `world-scene.mjs`) : 9 maillages originaux remplacant les 6 monuments (`lonedoor` porte bleue ouverte sur rien + halo dore, `washline` + `washcloth` anime au vent, `opentrunk` malle ouverte a robe bleue, `shutterframe` + `curtainwind` flottant et halo, `doorpile` quatre portes degondees, `lidstall` + `floatinglids` cinq couvercles flottants) ; brume matinale craie-bleu (`0.09` dehors / `0.045` en bourg), rafales d'air sur les pres et poussieres de soleil filant vers l'est. Controle : `threshold-realms.test.mjs` + `assent`/`unbroken`/`nameless-towns` (12 bourgs) + 8 suites `*-realms`/`horizons`/`regional-air` (**40/40**), 15 captures SwiftShader WebGL2 (`output/playwright/threshold-and-bosses/`, 0 erreur console/WebGL) couvrant les 6 monuments `seuil.wild`, `seuil.town` (*Entrez-Donc*), parite Lumiere C (`lonedoor`, `lidstall`), animations (`lidstall`/`washline` `t1`/`t2`), portrait `390x844` et **audit combat WebGL2 reel des 3 boss** (`accord`: `Le Grand Oui niv. 158`, `coque`: `La Grande Coquille niv. 166`, `seuil`: `La Grande Porte niv. 174`, **12/12 boss de la Terre sans nom** audites sans defaut de cadrage ni de lisibilite). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur. Les tests dependant de `accord`/`coque`/`seuil` restent non commites tant que ces regions ne sont pas commitees.
- **Le Pays ou tout le monde est d'accord (`accord`, zone 28) et Le Pays ou rien ne casse (`coque`, zone 29), Lumiere + `.wild` et `.town` (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/assent-realms.mjs` (zone 28 : 7 maillages remplacant `windvane` + `vanecock` anime est, `yespost`, `ballotbox` + `ballotslip` flottant, `souptable`, `shutters`, et `nobottles` pret ; brume creme-sauge `0.10` dehors / `0.05` en bourg, halos sur `shutters` et `souptable`, bulletins/vapeur dans `air-shader.mjs` et `regional-air.mjs`) et `web/src/gfx/unbroken-realms.mjs` (zone 29 : 6 maillages remplacant `incubator`, `panerack`, `eggstall`, `nutpile`, `paddedtree`, `bales` ; brume coquille-or `0.10` dehors / `0.05` en bourg, halo chaud de couveuse et eclat vitre, trame paille/verre dans `air-shader.mjs` et `regional-air.mjs`). Branches dans `horizons.mjs` (`.wild`), `nameless-towns.mjs` (`.town`, `town === blank` preserve), `renderer.mjs` (`swayYaw`/`bob` zone 28) et `traceProps` `.town` dans `world-scene.mjs`. Controle : `assent-realms.test.mjs`, `unbroken-realms.test.mjs`, `nameless-towns.test.mjs` (11 bourgs) + 8 suites `*-realms`/`horizons`/`regional-air` (**38/38**), 20 captures SwiftShader WebGL2 (`output/playwright/assent-unbroken/`, 0 erreur console/WebGL) couvrant tous les monuments `accord.wild`, `coque.wild`, les deux bourgs, parite Lumiere C (`souptable`, `shutters`, `eggstall`, `incubator`), animation (`ballotbox` `t1`/`t2`) et portrait `390x844`. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur. Les tests dependant de `accord`/`coque` restent non commites tant que ces deux regions ne sont pas commitees.
- **Bourgs de la Terre sans nom Lumiere + (26 decembre 2026)** : couche purement graphique `web/src/gfx/nameless-towns.mjs` appelee dans `game-view.mjs` **apres** `horizonScene` (les invariants `horizonScene(blank, town) === blank` des 6 suites `*-realms.test.mjs` restent strictement intacts). Reutilise les maillages, animations et halos existants des 6 modules (`dreamTownScene`, `whisperTownScene`, `reverseTownScene`, `keepsakeTownScene`, `scholarTownScene`, `championTownScene`), avec brume adoucie de moitie en refuge (`bank[3]` entre `0.05` et `0.13` ; `area.width` absent des cartes `.town` fourni en copie legere via `blocked[0].length`). `traceProps` etendu dans `world-scene.mjs` aux 9 bourgs (`mimic.town`..`bravo.town`) pour retirer proprement tous les blocs provisoires (`propOrigin`). Les bancs (`bench`), batiments (`ATELIER`/`AUBERGE`), collisions et sauvegardes ne changent pas. Controle : `nameless-towns.test.mjs` (**3/3**, 76/76 monuments remplaces sans reste), suite Node complete **990/990** au vert (0 echec), 4 captures de reference (`output/playwright/nameless-towns/baseline/`) + 17 captures candidates SwiftShader WebGL2 (`output/playwright/nameless-towns/candidate/`, 0 erreur console/WebGL) couvrant les 9 bourgs, parite Lumiere C (`bravo.town`), animations (`tombolawheel` et `globeball` `t1`/`t2`), lanternes/fauteuil de `housse.town` et portrait `390x844` (`savoir.town`, `bravo.town`). Defaut preexistant hors perimetre : deux ovales jaunes plats devant les portes des batiments (`ATELIER`/`AUBERGE`). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Verification bout-en-bout `prelude` et audit des 9 boss (26 decembre 2026)** : suite Node complete **979/979** au vert (`bravo`, `savoir`, `prelude`, `champion-realms`, `scholar-realms` compris ; 5 commits atomiques `df621c3`..`7e574fd` sur `main`, non pousses). Parcours complet de `prelude` verifie (logique headless BFS + 4 captures clavier WebGL2 dans `output/playwright/prelude-e2e/`, 0 erreur) : raccourci vers Clairval, sac, feuilles de lune, loup solo, feu, meute a 2 avec garde, grille du fortin fermee avant leviers (`x` bloque a `45`, dialogue `"La grille du fortin"`) et ouverte apres les 2 leviers (`x` passe a `47`), mini-boss `prelude.warden` declenche par `[E]`, arrivee a Clairval `niv. 2`, `53 or`, `42/42 PV`, `10/10 Aura`, `6` fioles, point de retour remis sur `village (30, 19)`. Audit combat WebGL2 reel des **9 boss de la Terre sans nom** (`mimic`..`bravo`, `output/playwright/bosses/`, 0 erreur) : cadrage, silhouettes, lisibilite de la ligne doree et barre `[1..5]` propres sur les 9. Non verifie : FPS hors SwiftShader, ecoute audio dans `web/music-review.html`, validation artistique finale par l'utilisateur.
- **Le Pays ou tout le monde gagne (`bravo.wild`), zone 27 Lumiere + (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/champion-realms.mjs` (zone 27 de `horizons.mjs`, `bravo` deja dans `traceProps` de `world-scene.mjs`, rotation `turning` et balancement `swayYaw` dans `renderer.mjs`) : 9 maillages originaux remplacant les 7 monuments de `bravo.wild` (`podium` 4 marches premieres avec `1` dessus/devant, `bigcup` coupe geante doree a cocarde, `bigdie` de pipe 6/6, `tombola` + `tombolawheel` tournante a 12 parts, `bunting` + `buntingflags` animes a 13 fanions, `rosettepost` cocarde et confettis, `skittles` 3 quilles et boule bleue arretee) ; portes de donjon et bourg `bravo.town` intacts. `air-shader.mjs` et `regional-air.mjs` : couloirs de craie sur sol (`CLS.SOIL`/16), reflets festifs dores sur l'eau (`CLS.WATER`/3), halos sur `tombola` et `bigcup`, confettis multicolores et etincelles dorees (zone neutre autour du heros). Controle : `champion-realms.test.mjs` + `scholar`/`keepsake`/`reverse`/`whisper`/`dream`/`horizons`/`regional-air` (**31/31**), 12 captures SwiftShader WebGL2 (`output/playwright/champion/`, 0 erreur console/WebGL) couvrant les 7 monuments sans obstacle, parite Lumiere C (`podium`, `tombola`, `skittles`), rotation de la roue (`t1`/`t2`) et portrait `390x844`. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays qui sait tout (`savoir.wild`), zone 26 Lumiere + (26 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/scholar-realms.mjs` (zone 26 de `horizons.mjs`, `savoir` deja dans `traceProps` de `world-scene.mjs`, animations `spin` et `bob` dans `renderer.mjs`) : 9 maillages originaux remplacant les 7 monuments de `savoir.wild` (`bigtag` etiquette geante a ficelle rouge, `bookstack` pile de dictionnaires + `floatingpages` animes, `globestand` + `globeball` tournant, `manyarrows` poteau a 4 fleches, `cardfiles` fichier a tiroir ouvert, `bigslate` tableau vert a craies et `?` ocre courbe, `telescope` lunette laiton sur trepied) ; portes de donjon et bourg `savoir.town` intacts. `air-shader.mjs` et `regional-air.mjs` : fines lignes de cahier sur parchemin (`CLS.SOIL`/16), ondes calmes sur les mares (`CLS.WATER`/3), halos doux sur `bigslate`, `globestand` et `telescope`, poussieres de craie et paillettes dorees (zone neutre autour du heros). Retouche apres 1re passe WebGL : `?` ocre de `bigslate` arrondi (ressemblait a un `T` a 50 degres). Controle : `scholar-realms.test.mjs` + `keepsake`/`reverse`/`whisper`/`dream`/`horizons`/`regional-air` (29/29), 12 captures SwiftShader WebGL2 (`output/playwright/scholar/`, 0 erreur console/WebGL) couvrant les 7 monuments sans obstacle, parite Lumiere C (`bigslate`, `globestand`, `bookstack`), rotation du globe (`t1`/`t2`) et portrait `390x844`. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays pour plus tard (`housse.wild`), zone 25 Lumiere + (25 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/keepsake-realms.mjs` (zone 25 de `horizons.mjs`, `traceProps` etendu dans `world-scene.mjs`, balancement doux `swayYaw` dans `renderer.mjs`) : 12 maillages originaux remplacant les 10 monuments de `housse.wild` (`lanternpost` + `paperlanterns` animes, `bandstand` raye rose/creme avec instruments sous drap, `shroud` fauteuil sous housse avec pied bois visible, `belljar` gateau sous cloche de verre, `dresser` vaisselier en gradins, `dressform` robe jaune de Victorine, `longtable` table de bal sous nappe avec `balllanterns` animes, `jarwall` etagere de confitures en gradins, `tissuebox` piles de paquets cadeaux, `shoeshine` banc de souliers vernis jamais portes) ; portes de donjon et bourg `housse.town` intacts. `air-shader.mjs` et `regional-air.mjs` : trame de lin repasse (`CLS.SOIL`/16), reflets solaires sur l'eau (`CLS.WATER`/3), halos dores/claires sur `dressform` et `belljar`, poussieres de grenier dorees et eclats de verre (zone neutre autour du heros). Controle : suite Node complete **959/959** au vert (`keepsake-realms.test.mjs` inclus), 16 captures SwiftShader WebGL2 (`output/playwright/keepsake/`, 0 erreur console/WebGL) couvrant les 10 monuments sans obstacle, parite Lumiere C (`lanternpost`, `bandstand`, `dressform`), animation (`t1`/`t2` distincts sur `lanternpost` et `longtable`) et portrait `390x844`. Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Le Pays a reculons (`rebours.wild`), zone 24 Lumiere + (25 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `web/src/gfx/reverse-realms.mjs` (zone 24 de `horizons.mjs`, `traceProps` etendu dans `world-scene.mjs`, animations `bob` et `riseLoop` dans `renderer.mjs`) : 13 maillages originaux remplacant les 10 monuments de `rebours.wild` (`breadoven`, `bigbrioche`, `loafrack`, `upfall` + 3 `upfallfoam` remontants, `unhouse` + `unbricks` flottants, `kitchentable` avec chaise renversee, `turnsign`, `mailreturn` + `mailletters` flottantes, `floursacks`, `bootheap` avec semelle percee) ; bancs, portes de donjon et bourg `rebours.town` intacts. `air-shader.mjs` et `regional-air.mjs` : trame de tablier legerement farineuse (`CLS.SOIL`/16), ondes concentriques inversees sur l'eau (`CLS.WATER`/3), halos de four (`breadoven`, `unhouse`) et brume au pied d'`upfall`, braises/embruns/poussieres de farine montant vers le ciel (zone neutre autour du heros). Retouches apres premiere inspection WebGL2 : gueule et corniche du four avancees, `loafrack` en gradins pour la camera a 50 degres, plis et perles de sucre de `bigbrioche` accentues, bassin d'`upfall` resserre avec rochers plus chauds et ecume blanche remontante, fenetre d'`unhouse` croisillonnee et briques plus mobiles. Controle : `reverse-realms.test.mjs` + `whisper`/`dream`/`horizons`/`regional-air` (25/25), deux passes de captures SwiftShader WebGL2 couvrant les 10 monuments sans obstacle, parite Lumiere C (`bigbrioche`, `breadoven`, `upfall`), animation (`t1`/`t2`) et portrait `390x844` (`output/playwright/reverse/`, 0 erreur console/WebGL). Non verifie : FPS hors SwiftShader, validation artistique finale par l'utilisateur.
- **Sentier de l'Aube (`prelude`, 25 decembre 2026)** : zone de tutoriel facultative facon Incarnam avant Clairval (`web/src/prelude.mjs`, 65 x 27, province Valombre, theme meadow), activee par defaut sur l'ecran « Une nouvelle route » (case decochable dans `web/src/app.mjs`) et passable des le depart par le raccourci `prelude-skip`. Cinq etapes : Arnaud et sac de voyage (+6 or, +1 fiole), deux feuilles de lune et jeune loup niv. 1, feu de camp (+8 or, +1 fiole) et meute fixe de deux loups avec garde du corps (`e.pack` dans `packs.mjs`), petit fortin etanche a deux leviers et grille (+10 or, +1 fiole), puis mini-boss `prelude.warden` (golem niv. 2) et descente vers Clairval (24 or = prix de l'Epee de fer d'Orren, 27 XP -> passage niv. 2, soin complet et point de retour remis sur Clairval). `createGame()` reste sur `village` pour la compatibilite des sauvegardes et des tests. `save.mjs` autorise `prelude` comme point de repos. Introduction de 2 pages dans `tales.mjs`, entrees bestiaire sous Valombre (`bestiary.mjs`), indice Mira coupe dans `prelude` (`hints.mjs`), corps animes dans `species.mjs`. Bugs corriges apres verification reelle et suite complete : cairn qui bloquait le raccourci, dimensions 62 x 28 -> 65 x 27, mur est du fortin contournable, `checkpoint` refuse par `save.mjs`, Arnaud `type: 'giver'` passe en `type: 'elder'`, `'rock'` -> `'stone'` dans `prelude.mjs`, `'prelude'` ajoute a `VALOMBRE` dans `atlas.mjs`, filtrage de `prelude` dans les tests historiques (`scenery.test.mjs`, `prop-placement.test.mjs`), exemption `e.pack` dans `groups.test.mjs`, et classe CSS `.map .paving` ajoutee dans `web/style.css` (pour `rebours.town` et `housse.town`). Controle : suite Node complete **955/955** au vert (avant ajout de `reverse-realms.test.mjs`, lui-meme vert ensuite dans le lot 25/25), captures WebGL desktop, Lumiere C et portrait `390x844` sans erreur (`output/playwright/verify/`). Non verifie : parcours manuel complet au clavier jusqu'au mini-boss.
- **Monuments secondaires des quatre pays et Le Pays a voix basse (`murmure`), rendus 139+ (25 decembre 2026)** : exploration Lumiere + uniquement, grille C 3 x 5 et proportions C. `whisper-realms.mjs` (zone 23 de `horizons.mjs`, `traceProps` etendu dans `world-scene.mjs`, rotation douce dans `renderer.mjs`) : 11 maillages originaux remplacant 79 monuments de `murmure.wild` (86 statiques avec `millarms` tournant et `mobilewheel` en orbite : moulin en pull, lit a baldaquin, mobile, berceau de Madeleine, paravent matelasse, veilleuse champignon, cloche en chaussette, tas de coussins, pelotes). `air-shader.mjs` et `regional-air.mjs` : trame laineuse douce (`0.94..1.05`), ondes lentes sur les etangs, halos respirants et duvet/poussieres de veilleuse. `dream-props.mjs` (branche dans `dream-realms.mjs`, passe de 18 a 34 maillages) : 16 monuments secondaires restants de `mimic.wild` (`nostairs`, `wrongmoon`), `lune.wild` (`skyladder`, `starnet`, `skyslab`, `dancelamp`), `cache.wild` (`cartons`, `sheetline`, `searchlamp`, `keytree`, `giftpile`) et `quai.wild` (`bufferstop`, `awning`, `watertower`, `hankyline`, `luggage`) ; halos au sol pour `dancelamp` et `searchlamp` dans `air-shader.mjs`. Bourgs/hameaux intacts. Bugs corriges : recentrage de `mobilewheel`, `watertower` flaque verticale -> horizontale, tampons de `bufferstop` orientes en `+x`. Controle : 30/30 tests (`prelude`, `dream-realms`, `whisper-realms`, `bestiary`, `horizons`, `regional-air`), captures WebGL de tous les monuments (`output/playwright/whisper/` et `output/playwright/verify/`) avec 0 erreur console/WebGL et parite Lumiere C visible. Non verifie : mesure de FPS hors SwiftShader, validation visuelle par le joueur.
- **Le monde** : Kavok, 312 lieux dont 105 interieurs (avec `prelude` et les maisons de Clairval) ; Valombre au depart, 33 autres regions (les quinze dernieres sont sur la Terre sans nom, des A-Peu-Pres au Pays ou l'on n'appelle personne, niveaux 79 a 199), trois continents, des iles et l'ile maudite de Kovak. Grandes zones a deplacement libre, transition seulement entre lieux importants. Niveau maximum 200.
- **Les systemes** : combat au tour par tour contre des groupes, six voies avec arbre de competences et quatre elements, equipement visible, 39 panoplies, six metiers, donjons ecrits et generes, quetes, contrats, exploits, bestiaire anime, betes perdues, petite maison, sauvegardes.
- **Le son** : quatre-vingt-onze morceaux d'orchestre (dont un combat par grande region, un par fete de saison, et quatre musiques de refuge, de souterrain et de gardien partagees entre les pays), 221 bruitages et sept ambiances, tous enregistres. Page d'ecoute : `web/music-review.html`.
- **Les compagnons de route (29 decembre 2026, demande par l'utilisateur, implemente, commite, `docs/COMPANIONS.md`)** : six personnes (Hugues, Balbine, Domitille, Lancelin, Godefroy et Petit-Jean, Penombre), une a la fois, a cote de la bete. Elles suivent sur la carte, parlent en chemin, agissent au combat (touche L), gagnent en confiance (cinq rangs), ont cinq veillees et une histoire en quatre etapes chacune ; quinze echanges entre elles, six souvenirs a porter, portraits propres, invitees a la petite maison. Corrige au passage : une creature ramenee tres loin sous le niveau de son pays pouvait tomber a zero point de vie (plancher dans `enemyFor`). Comptes : 312 lieux, 105 interieurs, 580 quetes, 418 objets, 124 exploits, 416 fiches, 95 morceaux. 1239 tests sur 1240 (`field-realms`, modele 3D trop lourd, anterieur ; corrige le 30 decembre -> 1244/1244). Verifie a l'ecran sur ordinateur et telephone. Pas verifie : histoires non jouees a la main en entier ; force des compagnons non mesuree par la partie automatique. Idee gardee : des montures, une fois les corps des heros (version E) stabilises.
- **Les confreries (29 decembre 2026, demande par l'utilisateur, implemente, non commite, `docs/ORDERS.md`)** : l'Auberge des Quatre au Carrefour, trois maisons (Rendeurs, Gardeurs, Souffleurs), dix rangs, cinq missions chaque lundi, bannieres dans les villages, changement de camp dont on se souvient, trois tenues, quatre musiques, trois longues quetes de six etapes et un epilogue de trois. Les trois airs sont ecrits pour aller ensemble : ne pas en changer un seul. Corrige au passage dans `game-view.mjs` : la camera se perdait (ecran blanc) si la premiere image arrivait avant que la vue ait une taille. Comptes : 312 lieux, 105 interieurs, 556 quetes, 412 objets, 118 exploits, 412 fiches, 95 morceaux. 1208 tests sur 1209 (`field-realms`, modele 3D trop lourd, anterieur). Pas verifie : musiques non ecoutees, quetes non jouees a la main en entier. Idee gardee : des compagnons de route.
- **L'almanach (28 et 29 decembre 2026, demande par l'utilisateur, `docs/ALMANAC.md`)** : 366 jours ecrits a la main, chacun avec un cadeau pour tous et une petite offrande ; un jour manque se rattrape, un par jour. Quatre fetes de deux semaines a Clairval (sept etapes, trois fins, une tenue, une musique), tous les refuges decores. Le moteur ne lit jamais l'heure : seul `app.mjs` appelle `dawn`. Six exploits de plus. Au passage, les portraits de dialogue reconnaissent de nouveau les coiffures et les barbes des habitants (`extra:town:`, `expressive-busts.mjs`). Idee gardee pour plus tard : des montures, une fois le squelette du heros stabilise.
- **Les A-Peu-Pres, le Ciel par terre, le Grand Cache-cache et le Long Au revoir, rendus 134 a 138 (25 decembre 2026)** : exploration Lumiere + uniquement, zones 19 a 22 de horizons.mjs. dream-realms.mjs : 18 maillages originaux sur les emprises existantes (moulin a sept petales, maison renversee, porte, fleur, croissant, etoile, telescope, planetaire, armoire, cabane, lit, voitures, tender, locomotive de manoeuvre, horloge a 8 h 07 et signal vert). Le boss reste independant. propOrigin identifie les seules primitives et lumieres a remplacer, sans toucher aux rails ou aux entites. Reflets, veilleuses, vapeur et projections de fenetres dans air-shader.mjs. Controle : 44 vues Lumiere C identiques, 4 temoins des regions precedentes, 4 captures portrait, video WebGL 192 images ; 184 tests sur copie Windows isolee avant integration de murmure. Grille 3 x 5, proportions C, combats, regles et sauvegardes inchanges.

- **Marches noyees, Table des Geants, passages et profondeur, rendus 129 a 133 (25 decembre 2026)** : exploration Lumiere +, grille C 3 x 5 et proportions C. crossings.mjs et horizons.mjs : huit modeles. fen.wild (21,68 et 110,50) : rameaux de saule, racines, nenuphars, lanternes de la vanne, bois humide et brume basse. feast.wild (32,34 et 170,91) : porcelaine, vapeur, chandelles, pain, gateaux et nappe. regional-air.mjs et air-shader.mjs : raccord de la terre et des herbes aux portails bourg / exterieur (reef.town 60,14 et reef.wild 5,30), brume lointaine et premier plan assombri en exterieur (gold.wild 20,29 et wild.wild 23,89). Pas de modification des cartes, vannes, collisions, combats ou sauvegardes. Tests : crossings.test.mjs et horizons.test.mjs ; 913 tests Windows reussis en 3 groupes sans isolation. WebGL sur le miroir : 31 temoins Lumiere C et deux vues de Valombre en Lumiere + identiques a sequence egale.
- **La Mer partie, La Ville arretee, Le Pays Cousu et Le Delta d'Encre, rendus 124 a 128 (25 decembre 2026)** : exploration Lumiere +, grille ASCII C 3 x 5 et proportions C. atlas-realms.mjs et horizons.mjs : 24 variantes sur les monuments existants. reef.wild (14,53 et 92,55) : epave, coraux, nacre lumineuse et sable ride. hour.wild (104,56 et 29,101) : cadran fixe a 4 h 10, reverberes, paves humides et gouttes suspendues. quilt.wild (118,74 et 18,18) : trame du tissu, aiguilles enfilees, bobines et boutons. ink.wild (130,197 et 121,80) : encriers, lettres flottantes, plumes, parchemins et courant violet. Effets : renderer.mjs, regional-air.mjs, air-shader.mjs. Aucun changement de carte, collisions, combats ou sauvegardes. Comparatif WebGL sur le miroir : 20 images Lumiere C et 8 anciennes vues Lumiere + identiques. Tests : web/tests/atlas-realms.test.mjs.
- **Hautes-Landes, Terrasses blondes, Grand Ossuaire et Futaie rousse, rendus 119 a 123 (25 decembre 2026)** : exploration Lumiere +, grille ASCII C 3 x 5, proportions C. field-realms.mjs et horizons.mjs : douze modeles sur les decors existants. moor.wild (14,34 et 98,17) : pierres gravees, bruyere et brume, falaises sur les cretes. gold.wild (20,29 et 46,49) : tour, ailes, gerbes et epis animes. Les trois moulins secondaires tournent, le Moulin sans vent (115,15) reste immobile pour l'enigme. bone.wild (50,61 et 75,44) : crane cornu, cotes, lumieres suspendues. rust.wild (12,55 et 28,56) : erables, feuilles au sol et tourbillons. Effets : renderer.mjs, regional-air.mjs, air-shader.mjs. Aucun changement de carte, collisions, combats ou sauvegardes. Comparatif WebGL : 20 images Lumiere C et 8 anciennes vues Lumiere + identiques. Tests : web/tests/field-realms.test.mjs.
- **Sylve des geants, Terres de scories, Hautes brumes et Lueurs profondes, rendus 114 a 118 (25 decembre 2026)** : exploration Lumiere +, ASCII C 3 x 5 et proportions C. upper-realms.mjs et horizons.mjs : dix modeles sur cases deja bloquees, hors emplacements reserves. wild.wild (43,104 et 33,39) : arbres geants, lianes, arches de racines et rayons. ash.wild (113,57 et 92,46) : cheminees, aiguilles de basalte, fissures de lave et braises. veil.wild (72,65 et 48,83) : arches suspendues, cascades et brume. spore.wild (161,26 et 59,31) : champignons lumineux, spores et cristaux. Shaders et particules : air-shader.mjs, regional-air.mjs. Aucun changement de collision, de regles ou de sauvegarde. Comparaisons WebGL identiques sur 20 vues Lumiere C et 8 anciennes scenes Lumiere +. Tests : web/tests/upper-realms.test.mjs.
- **Monts de Fer, Cote des lanternes, Sables de verre et Couronne de givre, rendus 109 a 113 (25 decembre 2026)** : Lumiere + uniquement, grille ASCII C 3 x 5. horizons.mjs : neuf modeles sur cases deja bloquees. peaks.wild (143,68 et 142,67) : falaise, galerie, chaines, foyer et fumee. coast.wild (117,84) : phare tournant, voilier, ecume selon la distance au rivage. dunes.wild (98,49 et 168,65) : dunes, mirage du sable et prismes. frost.wild (78,46) : reflet par masque de glace, failles, corniches, stalactites et trainees de neige pendant la bourrasque. Shaders horizon-shader.mjs et air-shader.mjs ; la lumiere, les reflets et les mouvements sont purement visuels. Aucun changement des sauvegardes ni des regles. Comparaison : 17 temoins Lumiere C et quatre anciennes scenes Lumiere + identiques. Tests : web/tests/horizons.test.mjs.
- **Marais, carrieres, Parvis et Abbaye, rendus 104 a 108 (25 decembre 2026)** : landmarks-east.mjs habille la scene Lumiere + en exploration, sans toucher aux cases, au butin ou aux rencontres. Marais des Roseaux (92,99) : saules, barques, massettes et lucioles de nuit. Collines Grises : treuil (111,11), strates rocheuses, eboulis et pins (123,16). Parvis de Cendre (168,72 et 189,28) : veilleurs de pierre, ecu, lames et bannieres usees. Abbaye de Cendre : lancettes et cierges autour des rosaces (27,8), statues sur les piliers de la nef (34,34). regional-air.mjs module brume et particules avec des transitions progressives ; les vitraux reutilisent le shader de lumiere regionale. Tests : web/tests/landmarks-east.test.mjs.
- **Routes et vestiges de Valombre, rendus 100 a 103 (25 decembre 2026)** : en exploration Lumiere + seulement, wayside.mjs ajoute quatre charrettes, sept segments de cloture, les abris des chasseurs et des pelerins, deux arches brisees et du lierre sur les murs. Deux petites cascades en amont des ponts, sur l'eau deja bloquee. wayside-shader.mjs suit les virages de la route principale pour les ornieres et les flaques, accentue les remous en aval des rochers et reutilise le signal de zone de Valombre. Ni nouveaux obstacles ni nouvelles entites. Reperes (x,y) : charrette (18,58), feux (113,68) et (172,36), ponts (65,61) et (77,18), ferme (33,34), sanctuaire (129,24). Tests : web/tests/wayside.test.mjs.
- **Faune de Valombre, rendus 97 a 99 (25 decembre 2026)** : en exploration Lumiere + seulement, wildlife.mjs et wildlife-models.mjs placent cerfs, lapins, trios d'oiseaux et grenouilles sur la carte forest. Approche, fuite, repos puis retour apres eloignement. Les trajectoires terrestres evitent cases bloquees, routes et entites reservees ; les contacts plient les plantes sans modifier la trace du heros. Troncs, nids, souches, pierres moussues et terriers sans collision. A l'etang, nenuphars et libellules, poissons et ondes de plongeon dans le shader du sol. Aucune entree dans les sauvegardes ni dans les combats. Grille C 3 x 5 et proportions C conservees. Reperes (x,y) : sortie de Clairval (8,60), prairie (33,71), rive (20,83). Tests : web/tests/wildlife.test.mjs.
- **Sous-bois, rendus 94 a 96 (25 decembre 2026)** : en exploration Lumiere +, old-growth.mjs fournit les chenes et arbres morts de Roncenoire et de la Sylve, le bois mort des Marches noyees et les parasols a franges des Lueurs profondes. Quatre variantes par forme d'arbre, dimensions et ancrages C conserves. Fougeres, jeunes noisetiers et plantes de verre uniquement sur herbe libre, hors objets et portes. Les pousses utilisent le shader de flexion existant et la trace visuelle du heros, avec au plus huit feuilles supplementaires lors du contact. Sous les couronnes superposees, le shader degage la silhouette du voyageur. Pas de changement des collisions, sauvegardes ou regles.
- **Controles de cette passe** : 109/109 sur le miroir, 121/121 tests graphiques et animations sur le PC (13 fichiers, Node sans isolation). 32 vues WebGL paysage et trois en portrait ; neuf temoins Lumiere C strictement identiques avant/apres. Comparatifs 94 Roncenoire et 95 Sylve et Lueurs profondes ; video 96 avec comparaison de la transparence. Sur le PC, pendant le chantier des nouvelles regions, le passage general sur 98 fichiers a donne 782/814, dont des echecs sur mimic, les dialogues et les routes. Ne pas confondre ce diagnostic ponctuel avec la suite graphique.
- **Ambiances regionales, rendus 90 a 93 (25 decembre 2026)** : en exploration Lumiere +, regional-air.mjs choisit les nappes de brume et garde au plus huit sources proches du decor. air-shader.mjs retrouve la surface par sa profondeur et colore encre et fond sans remplacer les glyphes. Rayons sous la canopee, rosaces projetees avec poussieres, halos de geodes, champignons lumineux, cristaux et berges de lave. Effet reduit au voisinage du voyageur. Pas de couche regionale dans les maisons, la Cour, les cartes plain ou overview, les cinematiques ni en Lumiere C.
- **Evenements** : sur 360 secondes de temps visuel, vent de sable de 78 a 109 s dans le desert, reflets d'aurore de 179 a 221 s sur la neige la nuit, attenues par les bourrasques. Aucun des deux en souterrain. Horloge existante, pas de nouvel etat sauvegarde. Les particules passent apres les emetteurs existants, a tampon constant.
- **Controles** : tests regional-air.test.mjs inclus, 104/104 sur le miroir ; 778/778 sous Windows (94 fichiers, Node sans isolation : 209 + 266 + 303). Grille C 3 x 5 et proportions conservees. Vingt vues WebGL en paysage et quatre en portrait ; neuf temoins Lumiere C identiques octet par octet. Bascule et mode Fige controles. Comparatifs 90 brumes, 91 souterrains, 92 aurore et sable ; video 93.
- **Donjons et cavernes, rendus 86 a 89 (25 decembre 2026)** : en Lumiere + seulement, vaults.mjs ajoute des ensembles proceduraux aux parois de fond suffisamment epaisses. Corniches, stalactites, lianes, geodes a facettes et arches brisees ; les cotes fossiles ont priorite. Maconnerie : rosaces, fourneaux, disques solaires et glacons selon la region. Pas de decor supplementaire dans les salles en bois, la Cour ou les cartes plain. Ne pas modifier le plan logique, les portes, les collisions ni les sauvegardes.
- **Eau et feu** : deversoir sur le bassin bloque du canal haut des Citernes du roi, avec deux emetteurs de gouttes. Piliers de basalte, chaines et gouffre en trompe-l'oeil sur la lave au nord du Puits des serments, pas sur son pont. Shaders propres aux maillages vault (classe -2) : reflets des geodes, filets d'eau et profondeur du puits. Grille C 3 x 5, alphabet et proportions conserves.
- **Controles** : 97/97 tests sur le miroir, 771/771 sous Windows (93 fichiers Node sans isolation : 209 + 266 + 296), huit vues Lumiere C strictement identiques avant/apres. Comparatifs WebGL 86 cavernes, 87 murs des donjons, 88 eau et feu ; 89 traversee en mouvement.
- **Lumiere +, rendus 80 a 85 (25 decembre 2026)** : amenagements supplementaires des interieurs (foyers, comptoir, lanternes, chemins de table, outils, alambic, jardinieres et anneaux du sceau). La petite maison conserve ses meubles a debloquer. Six familles de toitures et palettes locales pour les 18 bourgs et leurs trois hameaux, sans deplacer les portes. Grille C 3 x 5 et proportions C conservees.
- **Vie locale et contacts** : trajets visuels sur une ou deux cases libres selon le metier et l'heure, retour au point de dialogue quand le heros approche. Pas de simulation de changement de domicile. Shader au sol : 12 contacts au maximum, neige et sable imprimes, rides et gouttes en terrain humide, poussiere et brins d'herbe. Pas de persistance ni de modification des collisions, des combats ou des sauvegardes. Garder les options overview et plain des cartes recentes.
- **Controles 80 a 85** : 92/92 tests du miroir, 756/756 sur Windows (91 fichiers, lots 208 + 242 + 306, Node sans isolation). Huit vues Lumiere C identiques octet pour octet avant/apres. Captures WebGL : 80 auberge et maison, 81 metiers et archives, 82 facades, 83 atlas des 18 bourgs ; 84 habitants et 85 pas sur quatre terrains, videos a 75 % de la vitesse de simulation.
- **Clairval, rendus 75 a 79 (25 decembre 2026)** : sous Lumiere +, etages en encorbellement, galeries fleuries, volets, etals et accessoires de metier. Feuilles et cailloux au sol, fanions au vent, hirondelles, gestes des habitants, fumees de cheminee et fenetres eclairees. Grille C 3 x 5 et proportions C conservees. Aucun changement de combat, de sauvegarde ou de collision dans cette passe visuelle.
- **Cycle solaire** : par defaut en exterieur sous Lumiere +, six minutes par cycle. N : Cycle > Jour > Nuit > Cycle. Fige suspend l'horloge visuelle. Lumiere C garde le choix jour/nuit. Le cycle ne s'applique pas aux interieurs, grottes et zones sans soleil.
- **Controles 75 a 79** : 742/742 tests Windows (89 fichiers, Node sans isolation, 204 + 242 + 296), dont les tests de zone qui passent desormais. Rendus WebGL : 75 auberge et archives avant/apres ; 76 metiers et marche avant/apres ; 77 aube, midi, crepuscule et nuit ; 78 video avec crepuscule accelere ; 79 cinq cadrages portrait.
- **Lumiere +, rendus 70 a 74 (25 decembre 2026)** : en exploration, rayons et poussieres sous les arbres, brume eclairee par les lanternes et ombres solaires calees sur les texels. Contacts au sol par masque des racines et fondations et jusqu'a 24 empreintes mobiles. Contraste des contours pondere par la couverture ; orientation des caracteres de pierre, bois et toit selon la pente locale, sans nouvel atlas. Grille C 3 x 5, echelles et combats conserves.
- **Meteo** : cycle visuel de 104 s. Impacts des gouttes au sol, rafales, film humide qui seche apres l'averse et depot de neige sur les surfaces exposees. Pas de nouvel etat en sauvegarde. Hors interieurs, grottes et zones sans soleil.
- **Controles 70 a 74** : 85/85 tests du miroir, 738/739 sur Windows en 89 fichiers (204/204 + 242/242 + 292/293, Node sans isolation). Seul echec connu : reef.tale3: giver. 23 vues paysage et 6 portrait sur le miroir WebGL, 12 controles Lumiere C identiques octet par octet. Rendus : 70 lumiere, 71 contacts et contours, 72 orage, 73 neige, 74 video foret, pont et neige a 75 % de la vitesse de simulation.
- **Verification** : 735/736 tests Windows lors des rendus 65 a 69 (25 decembre 2026, 89 fichiers, Node sans isolation, lots 204/204 + 242/242 + 289/290). Meme echec que pour les rendus 61 a 64 : reef.tale3 indique reef.wild alors que reef.town.folk0 se trouve a reef.town. Quete non modifiee dans cette passe graphique.

### Sculptures des paysages, entrees et ouvrages (25 decembre 2026)

- **Cadre** : exploration Lumiere +, proportions C, grille 3 x 5. Le rendu Lumiere C, les combats et la logique de jeu sont conserves. Les maillages statiques de web/src/gfx/landscape.mjs sont crees a la demande, partages entre instances et utilises aussi par les passes d'ombre et de reflet. Le module reutilise les primitives de clairval.mjs.
- **Roche et arbres** : couches de roche decalees, surplombs, failles et eboulis sur les blocs de paysage. Racines et ramures pour les arbres, etages de branches des pins avec neige en montagne enneigee, rameaux pendants des saules et bois mort. Les accessoires et le decor lointain ne sont pas convertis en reliefs.
- **Seuils** : les 21 entrees de type lairdoor declinent 18 couronnements regionaux. Le foyer des braseros et la case d'entree ne changent pas. Les entrees d'une meme region se partagent leur architecture.
- **Ouvrages** : arches faites de claveaux, pans de murs en assises, colonnes cannelees, ponts avec cordages et platelage sur les cases de bois ouvertes. Ni deplacement ni ajout d'obstacles.
- **Controles** : construction sur PC des 169 lieux, dont 49 avec scene enrichie ; portes et cases bloquees identiques avant et apres construction. 82/82 tests du miroir. 38 prises de vue en paysage et 10 en portrait sur le miroir WebGL. Treize controles Lumiere C identiques octet par octet. Dans Rendus : 65 falaises, 66 arbres, 67 atlas des 18 entrees regionales, 68 ouvrages, 69 traversee video.

### Proportions C des paysages et seuils (24 decembre 2026)

- **Exploration Lumiere +** : grille ASCII C 3 x 5 conservee. Arbres ordinaires x1,40 en hauteur et x1,12 en largeur et profondeur. Arbres geants : largeur stable, gain vertical limite a 25 % et plafond de croissance de 7,8 unites. Pas de seconde mise a l'echelle de Clairval.
- **Roche** : world-scene.mjs distingue les blocs de paysage des accessoires et des pieges. vegetation.mjs conserve les ancrages et l'emprise des pierres, n'agrandit pas celles de hauteur <= 0,8 et releve progressivement les rochers (+30 % maximum) et parois (+46 % maximum).
- **Seuils** : ouverture sous linteau de 3,36 unites, socles, chapiteaux, clef centrale et deux braseros. game-view.mjs utilise les lumieres recalees de la scene enrichie sans modifier celles de Lumiere C. Aucun changement de combat, de donnees de sauvegarde ou de collision.
- **Controles** : 21 entrees dans 18 regions controlees sur PC avec leurs themes, portes et grilles de collision identiques. 78/78 tests sur le miroir dont deux nouveaux tests dans visual-life.test.mjs. Onze captures Lumiere C et deux vues Lumiere + de Clairval identiques aux references. Rendus du moteur sur le miroir : 61 forets, 62 roches et seuils, 63 traversee video a 75 % de la vitesse, 64 vue portrait.

### Proportions C des monstres et animaux (24 decembre 2026)

- **Decision** : etendre la reduction de 25 % du heros aux ennemis, boss, membres des groupes, animaux sauvages, apprivoises et compagnons en exploration Lumiere +. Cette decision remplace l'exception animaux et monstres du paragraphe suivant. La grille ASCII reste en 3 x 5.
- **Integration** : le facteur de 0,75 porte sur la geometrie et les positions relatives des pieces, les hauteurs de vol, les reperes visuels et les sources lumineuses portees. La taille relative de chaque espece, la formation des groupes et les rayons de detection restent distincts. Les donnees du combat, de la carte et des sauvegardes ne changent pas.
- **Controle** : tests des pieces articulees et des animaux, des accessoires fixes et des etincelles. Six captures de controle identiques en Lumiere C, essais WebGL paysage et portrait. Rendus 58 et 59 : comparatifs ; video 60 : meute, jeune dragon et Dernier Roi.

### Proportions d'exploration : choix C du comparatif 55 (24 decembre 2026)

- **Decision** : variante C retenue pour les proportions, distincte de la grille ASCII C 3 x 5 qui ne change pas. Lumiere + par defaut, Lumiere C conserve les anciennes proportions.
- **Personnages** : facteur 0,75 sur le heros, sa tenue, son arme et les PNJ humains debout en exploration. Foulee reduite a vitesse constante, etiquettes ajustees. Barques, cercles de detection, animaux, monstres, combats et cinematiques hors de ce reglage.
- **Clairval** : 8 facades et 20 arbres rehausses de 40 %, arbres elargis de 12 % sur les deux axes au sol. Fumees et feuilles recalees. Hauteurs nominales du heros et de la porte : 2,33 et 2,80 unites. Aucun changement aux collisions, aux portes ni aux sauvegardes.
- **Controle** : six captures Lumiere C identiques aux references. Verification WebGL en paysage et portrait, comparatif 56 et video synchronisee 57 dans Rendus. Les hauteurs de cheminee decrites dans la note precedente sont celles des modeles avant mise a l'echelle.

### Arbres et facades de Clairval (24 decembre 2026)

- **Portee** : exploration de village en Lumiere + seulement, profil C et grille logique 3 x 5. Dans web/src/gfx/clairval.mjs, 20 arbres et 8 facades recoivent un maillage procedural reutilise pour les ombres et les reflets. La limite est celle de la grille blocked. Les arbres lointains et les autres cartes gardent leurs modeles.
- **Arbres** : racines, fourches, rameaux et cimes irregulieres, ecorce claire des bouleaux, champignons sur les vieux arbres. Les feuilles partent a la hauteur du nouveau modele.
- **Batiments** : auberge, archives, forge, herboristerie et maison. Tuiles, lucarnes, enseignes, fenetres a eclairage stable et cheminees aux positions des fumees. Aucun changement aux portes, collisions, sauvegardes ou combats.
- **Controle** : deux tests de geometrie et d'integration ajoutes. Six PNG en Lumiere C identiques avant/apres, essais WebGL 816 x 512 et 390 x 844, rendu repete stable, sans mesure de performances GPU Windows. Comparatifs 52 et 53 et video 54 (trois parcours, vitesse 75 %) dans Rendus.

### Atmosphere et eclairage sur base C (24 decembre 2026)

- **Rendu 49** : carte locale des cimes et du sous-bois en RG8, calculee par lieu. En exterieur, quatre echantillons de brume devant la surface visible et dix pas a travers les ombres solaires pour les rayons. Mouvement lie au vent et aux ouvertures du feuillage, sans deplacement des glyphes.
- **Rendu 50** : occlusion de contact du sol par comparaison de profondeur corrigee de la pente de vue. Les particules restent testees contre le decor mais ne remplacent plus sa profondeur en Lumiere +. Rebond diffus approxime d'apres la couleur du sol sous chaque source, y compris dans les interieurs.
- **Rendu 51** : en exploration Lumiere +, voile nuageux avant la pluie puis eclair diffus dans les nuages et sur les surfaces humides. Une seule impulsion progressive par cycle de 104 s (46,92 a 48,62 s), sans flash plein ecran. Aucun orage en mouvement reduit, zone seche, interieur ou monde sans ciel.
- **Controles** : 70/70 tests sur le miroir. Grille 3 x 5 et portrait 390 x 844 controles sans erreur WebGL. Cinq PNG en Lumiere C identiques avant/apres (Sylve, forge, pont et deux vues sous la pluie). Profils, combats et sauvegardes inchanges. Installation locale par empreintes SHA-256 sans commit ni push. Pas de mesure de debit sur GPU Windows.

### Vegetation vivante sur base C (24 decembre 2026)

- **Profil** : Lumiere + en exploration uniquement. Grille et caracteres C en 3 x 5, sans Relief. vegetation.mjs ajoute des maillages proceduraux, sans modifier les placements d'origine, les collisions, les regles ou les sauvegardes.
- **Rendu 46** : marguerites et coquelicots a Clairval, fougeres et iris a Valombre, champignons rouges et dores dans la Sylve des geants. Dispersion deterministe sur les cases d'herbe libres.
- **Rendu 47** : massettes des Marches noyees, herbes seches de la Futaie rousse et chapeaux mouchetes des Lueurs profondes. Pas de chute de feuilles dans les zones sans soleil.
- **Rendu 48** : vent ancre au monde, retard des cimes, jusqu'a 24 feuilles 3D par vue et passage du heros memorise 0,72 s. Racines fixes et flexion partagee par le decor, les ombres et les reflets. Historique vide au changement de lieu, sans mouvement ou au retour a Lumiere C.
- **Controles** : 160 captures WebGL en mouvement a 75 % de la vitesse de simulation, sans interpolation. PNG Lumiere C strictement identiques avant/apres a Clairval et dans la Sylve. Grille 3 x 5 et portrait 390 x 844 controles sans erreur WebGL. Installation Windows par SHA-256, sans commit ni push. Pas de mesure de debit sur GPU Windows.

### Matieres procedurales du decor sur base C (24 decembre 2026)

- **Profil** : Lumiere + en exploration, grille et caracteres de C en 3 x 5. Les shaders traitent le sol et les objets statiques avant conversion en caracteres. Motifs sans horloge, dans les coordonnees du monde ou du modele au repos. La passe des acteurs reste a part.
- **Rendu 43** : mousse sur les replats rocheux selon le milieu, fentes et strates, sillons des troncs et marques de bouleau, terre et petits cailloux. Les sols speciaux partagent parfois le code SOIL : les cailloux sur ce support sont limites aux biomes naturels prevus et exclus en interieur.
- **Rendu 44** : planches veinees avec noeuds et clous alignes sur les joints par le meme decalage que world-scene, aretes des dalles, nuances des toits, acier brosse de l'enclume. Les reflets de pluie restent appliques apres la matiere.
- **Rendu 45** : traversee du pont de Clairval et course a Valombre, 92 images WebGL a 75 % de la vitesse de simulation. Comparatifs captures dans le moteur, sans retouche de la scene.
- **Controles** : en Lumiere C, PNG identiques avant/apres sur le pont et les rochers. Sur le pont, aucune variation des 7409 echantillons du heros dans le tampon 3D avec/sans les matieres. Format 390 x 844 sans erreur WebGL. Installation Windows par SHA-256, sans commit ni push. Pas de mesure de debit sur GPU Windows.

### Eau animee et reflets de decor sur base C (24 decembre 2026)

- **Lumiere +** : en exploration, deux echelles de courant font onduler les reflets et les caracteres de la rampe d'eau C. Ecume au bord, filets descendants sur la cascade et trainees de lumiere devant les feux. La pluie ajoute des cercles et mouille les paves et les planches en exterieur.
- **Rendu** : passe miroir des modeles avec pose, couleurs et vent. Projection inversee sur le plan du sol, decalee pour l'eau a -0,38. Une grille de materiaux par blocs de 2 x 2 evite la passe loin de l'eau et des sols mouilles. Cible reutilisee, deux echantillons par axe de caractere, plafond de 1536 x 1024. Pas de mesure de performance sur GPU Windows.
- **41** : comparatif avant/apres, Sylve des geants, Port-Lanterne et Clairval (paves a pluie maximale, particules figees). **42** : 138 images du moteur a 15 images par seconde, avec la cascade et l'averse en mouvement. Captures effectuees sur le miroir WebGL.
- **Controles** : projection et selection des sols testees. Rendu fige stable, retour Lumiere C identique au pixel pres sur la riviere de Clairval, reactivation identique et portrait 390 x 844 sans erreur WebGL. Grille C 3 x 5, combat et sauvegardes inchanges. Installation locale par empreintes SHA-256, sans commit ni push.

### Ombres locales et atmosphere sur base C (24 decembre 2026)

- **Exploration** : Lumiere + conserve les caracteres de C et la grille logique 3 x 5. Relief reste desactive. Aucun changement de sauvegarde, de combat ou d'equilibrage.
- **Ombres portees** : jusqu'a trois feux ou torches proches, avec transition progressive. Projection des modeles animes dans un atlas de profondeur, puis ombres filtrees sur les sols non liquides. Tests de projection et de selection des sources.
- **Atmosphere** : brume basse simulee par caractere en exterieur, attenuee pres des feux. Rayons de jour lies au couvert des arbres et aux ombres du soleil. Les interieurs conservent les ombres locales sans la brume exterieure.
- **Rendu 39** : comparaison WebGL avec le rendu 38 a Clairval de nuit, puis a Valombre de jour et de nuit. A Clairval, la capture en Lumiere C est identique au rendu 37 (SHA-256 du PNG). Forge et cadrage portrait 390 x 844 controles sans erreur WebGL. Pas de mesure de debit sur le GPU Windows.
- **Rendu 40** : 27 images du moteur a l'Abbaye de Cendre, course devant une torche a demi-vitesse. Installation locale verifiee par SHA-256, sans commit ni push du jeu.

### Installation des shaders sur base C (24 decembre 2026)

- **Demande** : « oui installe sur le PC et il faut des shaders bien sûr ». Conserver la grille logique 3 x 5 et le profil C ; ne pas reactiver Relief. Cette section remplace le reglage temporaire du rendu 37.
- **Installe** : Lumiere + actif par defaut en exploration. Retour a Lumiere C par le meme bouton. Preference kavok.world.lightPlus locale, hors des sauvegardes ; aucune modification des regles et des duels. Halos attenues par la profondeur, reflets du metal et du cristal, ecume aux berges, reflets des lampes et ombre de contact en GLSL WebGL2. Pas de passe de post-traitement sur la police.
- **Controles** : rendu 38 dans Rendus, captures navigateur isole, nuit figee zoom 1, Clairval 30,19 (928 x 488) et 53,8 (940 x 522), forge 30,18. Base C desactivee de tout effet additionnel identique aux deux captures exterieures de reference par SHA-256. A la riviere, deux trames figees et le retour a Lumiere + sont identiques, erreur WebGL 0. Mobile simule 390 x 844 : appui tactile, rechargement et reprise avec choix conserve, sans debordement. Tests Windows : 570/570 ; cinq fichiers transferes et verifies par SHA-256. Ni mesure des FPS sur le PC ni validation artistique par le joueur a ce stade. Aucun commit ni publication.

### Decision graphique : conserver la base C 3 x 5 (24 decembre 2026)

- **Choix de l'utilisateur** : « oui mais on va rester sur base C grille 3x5 ». La base C reste la reference pour la suite. Relief est un essai archive dans le code, sans activation en jeu. L'ancienne preference locale est ignoree, y compris si elle valait 1.
- **Eclairage** : bouton Lumiere + en exploration uniquement. Option temporaire desactivee a chaque chargement, sans modifier les sauvegardes, les combats ou les caracteres. Ombre de contact du voyageur, lumiere diffuse des lampes et reflets sur les vagues. Rendu 37 : meme vue nocturne de Clairval sur la grille C, avant et apres activation.
- **Verification** : captures WebGL par defaut identiques par SHA-256 aux references C de Clairval de jour, du heros face au loup et du Dernier Roi. Aucune publication ni commit.

### Rendu ASCII : base C et mode Relief (24 decembre 2026)

- **Direction** : C du comparatif 33 est la base commune, grille logique de 3 x 5 pixels corrigee selon la densite de l'ecran. Inspiration visuelle : Unlit Night, d'Ansenjeo (https://store.steampowered.com/app/5788570/Unlit_Night/), sans reprise de ses assets. Rendus WebGL : 34 Clairval, 35 duels, 36 riviere de nuit.
- **Reglage** : Relief actif par defaut. En exploration 3D, appuyer sur Relief pour revenir a Base C, et inversement. Preference locale kavok.world.relief hors sauvegardes, commune au monde, aux duels et au bestiaire. Le plan 2D est distinct.
- **Technique** : web/src/gfx/renderer.mjs, game-view.mjs, shaders.mjs, materials.mjs, web/src/app.mjs, web/tests/visual-life.test.mjs. Atlas filtre a partir d'un dessin 6x en Relief, douze gammes de caracteres supplementaires (tissu, ecailles, pierre, metal), fond commun sans remplissage colore par case. Herbe ancree au monde, trame du voyageur relative a sa position, reflets d'eau, ombres froides et lumiere chaude. Camera haute trois quarts, sauvegardes, equilibre, mecanique du tour par tour et animations inchanges.
- **Controles** : SHA-256 des transferts PC, 568/568 tests Windows. En Chromium isole, retour a C identique au pixel sur deux duels, deux images figees identiques a la riviere. Ecran mobile simule 390 x 844, DPR 2 : bascule, rechargement et reprise en Base C puis retour en Relief. Pas de mesure des FPS sur le GPU du joueur. Travail local sans commit ni publication.

### Dragons et boss : attaques et morts (24 decembre 2026)

- **Demande** : « Continue avec les dragons et les boss, animations d'attaque et de mort propres ». Rendus moteur 30 a 32 dans Rendus du projet, deux videos au ralenti et une planche. Travail local sans commit ni publication.
- **Dragons (30)** : souffle de braise du Dernier Roi, balayage azur de la Dragonne qui reve, bond et morsure du dragon trop jeune. Le souffle suit la gueule en duel. Pattes qui cedent, ailes rabattues en decale, cou, tete et queue qui reposent au sol. Les reflets conservent le mouvement de l'original.
- **Boss (31, 32)** : eclats de Kovak, chaine du Gardien de Cendre, marteau et effondrement du Colosse, ramure des cerfs, pinces et tentacules. Chutes et gestes par famille pour les autres gardiens, pas 72 animations uniques. Bouton « Voir sa chute » pour les boss vaincus du bestiaire, quand le mouvement est actif. Une nouvelle attaque ou un encaissement reinitialise la pose.
- **Technique** : web/src/gfx/boss-motion.mjs, stage-view.mjs, actors.mjs, fauna.mjs, oddities.mjs, hero-actions.mjs et web/src/app.mjs. Choregraphie visuelle uniquement : memes horloges d'impact, aucun changement des degats, du tour par tour, de la carte ou des sauvegardes.
- **Controles** : 9 tests ajoutes dans web/tests/boss-motion.test.mjs. Parcours numerique des 72 entrees boss dont 24 reflets. Captures WebGL sur une selection, controle du bestiaire 390 x 844 et de la desactivation du mouvement. Correction du cadrage et de la hauteur du marteau apres inspection. Huit fichiers du code et des tests verifies par SHA-256 sur le PC ; 565/565 tests Windows et git diff --check OK.

### Cinq priorites visuelles, premiere passe (24 decembre 2026)

- **Demande** : traiter les priorites dans l'ordre, avec de vrais rendus moteur pour chaque etape. Rendus 24 a 29 dans le dossier Rendus du projet. Modifications locales, sans commit ni publication.
- **Ennemis (24, 25)** : Loup des ronces remodele (masque, oreilles, crocs, poitrail, griffes, queue) ; respiration, appuis, bond, morsure et chute sur le flanc. Gestes partages par famille, pattes des arthropodes, pas des golems, lumiere de rage et ailes du dragon. La rage existante reste decidee par le moteur. Pas une animation unique par ennemi.
- **Voyageur (26)** : coffre articule, levier, cueillette, gestes d'interaction et repos au feu. Les objets en main passent sur le dos pendant le geste puis reviennent en main. Posture de carte affaiblie a 25 % de vie ou moins. Tenue [C] : cheveux, barbe, cape et finitions sur cet appareil (kavok.cosmetics.v1, stockage facultatif hors sauvegarde). Les casques gardent la priorite.
- **Monde (27)** : mouvements locaux des PNJ et gestes de conversation, vent, reflets, rides, cascade au nord du pont de Clairval, papillons, fronts de pluie et ciel orageux sans flash. Pas de modification des cases, des interactions ou du plan des zones. La neige existante reste propre aux biomes.
- **Duels (28)** : rapprochement de 2,1 % maximum en duel seul sur degats, sans suivi pour les groupes, projections et contre-jour. Les eclats dores suivent le signal de point faible existant, pas de nouvelle regle de critique. Le rendu 28 est une demonstration du moteur avec signal de faiblesse simule.
- **Interface (29)** : essayer une arme ou armure du sac [I] sans l'equiper, vues auto/face/profil/dos dans le sac, la tenue et le bestiaire [B], rejeu de la reaction des ennemis connus, icones ASCII et progression par branche [X]. Finitions du titre et des passages.
- **Controles** : 7 nouveaux tests dans web/tests/visual-life.test.mjs. 556/556 sur Windows, aucun ignore, git diff --check propre. Captures WebGL du miroir local, verification du coffre, du feu, d'un duel et d'un groupe ; a 390 x 844 sans animation, aucun debordement horizontal du dialogue sac, tenue, bestiaire ou voies. Pas de changement des regles de combat, de la progression ni du format des sauvegardes.

### Potion, incantations et fin du duel (24 decembre 2026)

- **Demande** : sortir la fiole, la porter aux levres, boire ; gestuelle propre a chaque element ; relachement, epuisement et chute. Rendus du moteur 21 (epee et arc), 22 (quatre elements) et 23 (victoire et defaite).
- **Heros** : web/src/gfx/hero-actions.mjs calcule les poses et les effets sur l'horloge de StageView. Fiole verte en main gauche, col cale aux levres, bascule puis retour a la ceinture. Etincelles de soin apres la gorgee. Dans wardrobe.mjs, arc dans le dos pour boire, mains liberees pour les incantations. Feu : projection de la paume ; eau : mouvement ample des deux bras ; terre : appui et abaissement ; air : pivot et soulevement. Les effets de sort et leurs temps de contact restent ceux de spell-fx.mjs.
- **Fin de combat** : stage-view.mjs et app.mjs jouent aussi le dernier tour, puis le souffle et l'arme qui retombe, ou le flechissement et la chute. La scene peut etre passee (Continuer, Entree, Espace, E, Echap). Ne bloque ni la sauvegarde ni la resolution par le moteur. Pas de scene en fuite, sans rendu 3D ou en mouvement reduit. Pas de modification de engine.mjs, des regles, des fichiers de sauvegarde ni du rendu de la carte.
- **Controles** : web/tests/hero-actions.test.mjs, six nouveaux tests. Comparaison des positions d'equipement avec la version precedente : sur 35 armes et 4 025 echantillons, 3 386 identiques ; seules les trames cast, call et drink (arc) changent. Navigateur isole : potion normale, gratuite et refusee a pleine vie, fuite, mode sans mouvement, fin passee ou automatique, defaite apres deux ripostes, dernier ennemi d'un groupe et victoire simultanee a 1 PV. git diff --check propre. Modifications locales sans commit ni push.

### Parade et encaissement du heros (24 decembre 2026)

- **Demande** : passer aux animations de parade et d'encaissement. Rendu 19 : avant/apres en mouvement et au ralenti. Rendu 20 : comparaison au meme instant, face au Loup des ronces.
- **Rendu** : web/src/gfx/defence-motion.mjs et stage-view.mjs conservent chaque impact du tour. La garde reste levee jusqu'au dernier contact, le trait bleu remplace les blocs opaques ; la technique Parade repousse le coup. Sans garde, recul amorti puis retour progressif ; choc plus ample sur les attaques lourdes. Le second rang franchit la distance supplementaire. app.mjs indique seulement au rendu les parades et les coups manques.
- **Controles** : 7 nouveaux tests dans web/tests/defence-motion.test.mjs, 543 tests passes sur le PC. Duel et enchainement de deux loups verifies dans le moteur, avec et sans protection ; 5 captures du tir a l'arc identiques. Aucune modification du calcul des degats ni des sauvegardes.

### Tir a l'arc du heros (24 decembre 2026)

- **Validation** : l'utilisateur prefere l'essai des rendus 16 et 17. Correction integree dans web/src/gfx/wardrobe.mjs et combat-motion.mjs. Rendu 18 issu du moteur en duel contre le Loup des ronces.
- **Geste** : bois centre dans la paume gauche, corde en deux segments qui suit la main droite a l'armement puis revient droite. Fleche avec pointe et empennage visible avant la decoche (0,18 s), impact a 0,30 s. La course conserve sa corde et sa prise d'origine.
- **Controles** : 14 captures de course identiques au pixel pres, 3 910 poses d'equipement des 34 autres armes et 486 echantillons d'effets de melee inchanges. Tests de prise en main et de tirs successifs ajoutes ; 536 tests passent sur le PC.

### Gestes de combat du heros (24 decembre 2026)

- **Demande** : ameliorer les animations de combat, en priorite le heros. Rendus 14 (duels avant/apres a vitesse normale et au ralenti) et 15 (quatre gestes) : captures du moteur ASCII en mode duel contre le Loup des ronces.
- **Rendu** : web/src/gfx/combat-motion.mjs orchestre la taille, la frappe lourde, l'estoc et le tir. Preparation, portee et inclinaison selon la cible, bref maintien au contact, recul amorti du monstre, retour en garde. L'archer reste sur place et tire une fleche. StageView conserve le temps d'impact (0,30 s), la riposte (0,80 s) et les effets distincts des sorts. Le renderer reutilise le melange de poses pour la transition vers le repos, ombre et equipement compris.
- **Controles** : 5 nouveaux tests dans web/tests/combat-motion.test.mjs ; 534 tests au total, aucun echec. Quatre sequences de 24 images avant et apres, images de repos en debut et fin identiques au pixel pres. Tir vers le loup du second rang verifie dans le moteur. Aucun changement des regles, des sauvegardes ou des modeles exportes.

### Port des autres armes en course (24 decembre 2026)

- **Demande** : poursuivre apres la posture et la foulee du heros. Etape realisee : adapter le port des 24 armes autres que les epees et sabres.
- **Rendu** : weaponCarry dans web/src/gfx/sword-arm.mjs utilise les 14 familles de ARM_OF et partage quatre poses de bras entre les 35 armes. Les marteaux et haches reviennent pres de l'epaule, les lances pointent devant, les faux s'inclinent en arriere, les batons restent plus droits. Arc tenu bas a gauche, branches et corde alignees sur les 14 poses de course. Les onze epees et sabres conservent le geste precedent.
- **Verification** : tests de la main, du mouvement sur la boucle, de la garde au sol et des autres poses pour toutes les armes. Quatre captures d'attaque comparees pixel par pixel sans ecart (marteau, lance, arc, faux). Repos, combats, PNJ, regles et sauvegardes inchanges. Rendus 12 (avant/apres en video) et 13 (neuf autres familles).

### Silhouette et course du heros (24 decembre 2026)

- **Demande confirmee** : ameliorer la morphologie et les deplacements du heros en conservant ce qui rend mieux. Les choix de pose restent a apprecier sur les rendus 10 et 11.
- **Realise** : appuis plus ecartes, epaules elargies et respiration lissee au repos ; buste incline et contre-rotation des epaules en course. Transitions de depart et d'arret sur 0,15 et 0,21 seconde. Ni la vitesse de jeu ni les contacts au sol pendant la course ne sont modifies.
- **Isolation** : seuls les maillages marques traveller par heroLook sont ajustes au chargement dans le moteur de rendu (hero-motion.mjs et renderer.mjs). La garde et l'arme suivent le deplacement de la prise comme un seul bloc (wardrobe.mjs). Aucun changement aux poses de combat, aux PNJ ou aux sauvegardes.
- **Validation** : tests sur la posture, la stabilite des pieds en course, les 35 armes et les poses de combat. Capture de taille a l'epee identique pixel par pixel. Rendus 10 (face et vue de Clairval) et 11 (depart, course normale et ralentie, arret).

### Port de l'epee en course (24 decembre 2026)

- **Retour utilisateur** : la tenue de l'arme pendant la course du heros paraissait etrange. La lame passait devant le visage de profil.
- **Correction visuelle** : `web/src/gfx/sword-arm.mjs` adapte uniquement les 14 poses de course du bras droit du heros. Coude flechi, main pres de la hanche, pointe vers l'avant ; poignet et lame tournent ensemble. Le corps et l'equipement utilisent la meme pose. Les onze epees et sabres sont identifies dans `outfits.mjs`. PNJ, autres armes, repos, attaques, regles et sauvegardes inchanges.
- **Controle** : deux tests ajoutes dans `web/tests/hero-motion.test.mjs` (prise et inclinaison sur le cycle, conservation des autres poses et du modele commun). Comparatif 08 du moteur ASCII, profil et trois quarts, vitesse normale et ralenti.

### Rendu du 24 decembre 2026 : personnages, priorite au heros

- **Demande confirmee** : commencer par les personnages, monstres et animations, surtout le heros. Continuer a montrer des rendus. Les choix graphiques qui suivent restent a valider par le joueur.
- **Implemente** : quatre coupes sur la tenue de depart, visages, manteau avec epaulette, baudrier, sacoche, brassards et bottes ; lame de voyage redessinee. Cape propre au heros avec lisere et mouvement du tissu. Le jeu melange repos et course, avec une foulee liee a la distance et une pose fixe si les animations sont desactivees. Aucun changement des regles ni des sauvegardes.
- **Personnages et bestiaire** : Mira porte le feu, Orren des lunettes et des protections de forge, Lys une couronne vegetale et des fioles. La collerette de ronces du loup suit le souffle. Il ne s'agit pas d'une refonte de tout le bestiaire.
- **Controle** : trois tests dans web/tests/hero-motion.test.mjs. Dans Chromium sur copie isolee : vues de face et de trois quarts, quatre apparences, sequence de six secondes sous deux angles, trois habitants et loup. Sur la carte, controle du depart et de l'arret synchronises des cinq parties du Voyageur, y compris en mode sans animation. Performances sur telephone physique non mesurees.

### Rendu du 24 decembre 2026 : cavernes puis Clairval

- **Demande confirmee** : ameliorer les cavernes en premier, continuer sur les autres decors et montrer un rendu a chaque etape. Les choix visuels ci-dessous sont implementes, pas encore valides par le joueur.
- **En place** : relief rocheux variable, premier plan bas, cristaux colores et sols mineraux dans les antres rocheux et les profondeurs generees. Champignons en etages dans le Dortoir, cotes fossiles dans la Longue Echine, racines dans le Ventre du premier arbre et coraux au Palais sans eau. A Clairval : rosace de la place, sept lanternes et bordures fleuries. Modifications du rendu uniquement, sans changement du format de sauvegarde.
- **Controle** : quatre nouveaux tests dans web/tests/caverns.test.mjs. Comparatifs WebGL avant/apres a cadrage fixe, inspection des sept antres et d'un etage genere dans Chromium sur une copie isolee. Demarrage en Voyage, marche a Clairval, ouverture du sac, des quetes, des sauvegardes, de l'aide et du bestiaire. Vue 390 x 844 simulee, pas de test sur telephone physique.

**Regles a ne pas oublier** (decisions de l'utilisateur) :
- rendu uniquement en caracteres ASCII colores, sans tuiles de fond colorees ; rien ne doit scintiller ;
- camera haute de trois quarts ; ZQSD et fleches ; combat au tour par tour ;
- regions et histoires ecrites a la main ; ne pas presenter la repetition comme de la richesse ;
- identifiants de sauvegarde historiques conserves ;
- musique d'orchestre et vrais bruitages, pas de son synthetique sauf en secours ;
- telechargement de fichiers et commit seulement avec son accord ; Ruflo ecarte.

**Ce qui attend l'utilisateur** : ecouter les bruitages (surtout les cris de creatures, l'oiseau et la mer) et les musiques refaites le 27 decembre ; jouer une partie entiere ; essayer sur un vrai telephone.

**Pistes proposees, non decidees** : cavernes a embellir ; multijoueur (ni exclu, ni decide). Avant une vente : relire les conditions de Muse Sounds.

**Git** : depuis le 24 decembre 2026, `web/`, `docs/`, `AGENTS.md` et `.claude/` sont commites en local sur `main` (accord de l'utilisateur ; premier commit `03c3589`). Rien n'est pousse sur GitHub, le depot distant etant public. Les mentions « Rien n'est commite » plus bas datent d'avant. `web/artifacts/` reste hors de git. `README.md` et `docs/TECHNICAL_DIRECTION.md` ont ete reecrits le meme jour.

## Objectif

Reprendre et ameliorer le jeu existant pour en faire un RPG d'aventure fantasy complet, entierement represente en ASCII art detaille, avec un monde tres vaste, une tres grande duree de vie et une sauvegarde permettant de reprendre sa progression. L'utilisateur privilegie la richesse du monde sans fixer un nombre d'heures.

L'utilisateur souhaite participer a la conception : poser des questions ciblees sur les choix encore ouverts, en tenant compte des reponses deja donnees.

## Decisions confirmees par l'utilisateur

### Univers et ambiance

- Remplacer la direction maison/manoir contemporain par un monde fantasy.
- Ambiance principalement sombre : fantasy sombre.
- Conserver quelques lieux joyeux pour varier l'ambiance.
- **Nom du jeu confirme le 22 decembre 2026 : Kavok World.** Il remplace « Vaeloria — Les Royaumes Brisés », confirme le 23 octobre 2026. Les sections plus anciennes emploient encore l'ancien titre.
- **Nom du monde de l'histoire confirme le 22 decembre 2026 : Kavok** (remplace Vaeloria).
- **Valombre** devient la region de depart du monde de Kavok : Clairval, Roncenoire et l'abbaye de Cendre.
- L'ancien titre de travail etait « Les Cendres de Valombre ». Les autres noms, personnages et details de l'histoire restent ajustables.

### Representation et interface

- Tout doit etre illustre en ASCII art, avec un niveau de detail soigne.
- Carte jouable en vue du dessus.
- ASCII en couleur, avec une couleur adaptee aux materiaux, creatures et effets magiques.
- La direction visuelle couvre les decors, personnages, creatures, objets, portraits, menus, inventaire et ecrans de jeu.
- Les illustrations sont composees de caracteres ASCII ; des images classiques, emojis ou glyphes Unicode ne doivent pas remplacer cette direction artistique.
- Des illustrations detaillees peuvent accompagner la carte ; leur disposition et leur format restent a concevoir.
- Le 31 octobre 2026, l'utilisateur prefere les proportions du voyageur jouable actuel a celles de la premiere proposition low-poly. Conserver le voyageur actuel et ses proportions comme reference ; ne pas le remplacer par une proposition non validee.
- Le 31 octobre 2026, l'utilisateur precise que les poses immobiles et de marche doivent etre correctes et coherentes dans chaque direction.

### Controles

- Deplacements avec ZQSD et les fleches directionnelles.
- Touches dediees aux interactions.
- Les touches exactes des autres actions restent a definir.
- Les controles supplementaires necessaires aux autres plateformes restent a etudier.

### Gameplay et progression

- Demande d'un gameplay complet.
- Combats au tour par tour.
- ~~Aventurier sans classe imposee.~~ **Remplace en decembre 2026** a la demande de l'utilisateur : classes « comme dofus un peu », arbre de competences, affinites. Voir `docs/CLASSES.md` et la derniere section.
- Progression selon l'equipement et les competences.
- ~~Ne pas imposer un choix de classe de type guerrier, mage ou rodeur a la creation.~~ Remplace aussi ; « sans voie » reste possible.
- Aventure longue, jouable sur plusieurs sessions, avec sauvegarde.
- Monde tres vaste et complet, avec une tres grande duree de vie : exigence centrale, pas une option.
- Pas de duree cible chiffree : privilegier la richesse du monde. Ne pas annoncer un nombre d'heures sans le mesurer sur des parties reelles.
- Regions et histoires ecrites a la main, avec des donjons rejouables generes : choix confirme apres question.
- Difficulte, regles de defaite, equilibrage et decoupage narratif restent ajustables.

### Production des illustrations : demande supplementaire

- L'utilisateur demande un vrai modele generateur d'ASCII gratuit, eventuellement local, et souhaite identifier le meilleur choix.
- Le 23 octobre 2026, l'utilisateur a demande de conduire les essais via **LM Studio** plutot qu'Ollama. Cette preference est confirmee pour le protocole actuel ; elle ne vaut pas encore choix definitif d'un modele de production.
- Le 25 octobre 2026, l'utilisateur indique avoir change de PC et demande d'examiner un outil de generation ASCII en ligne. Il confirme ensuite le flux **images generees localement dans ComfyUI, puis conversion avec Image to ASCII**. Ce choix remplace la demande precedente de generation native d'ASCII ; ne pas lui demander de retablir LM Studio pour ce pipeline.
- Ne pas presenter un simple convertisseur d'images comme un modele generatif natif.
- Les illustrations actuelles et les motifs de decor restent provisoires jusqu'a une comparaison et une validation visuelle d'un generateur.
- Retour confirme le 25 octobre 2026 : l'utilisateur juge l'ensemble du rendu mediocre, avec des dessins trop simples et des decors trop repetitifs. La reprise doit traiter les personnages, creatures et illustrations autant que la composition et la diversite des cartes ; changer uniquement de generateur ne resout pas la repetition des motifs.
- Recherche, sources et protocole de comparaison : `docs/ASCII_GENERATION.md`.
- Candidat local experimental identifie : `sayshara/nemotron-3-nano-4b-ascii-art-GGUF`. Ce choix est une recommandation d'essai, pas un vainqueur demontre ni une decision de production validee.
- Materiel historique des essais du 23 octobre : RTX 4070 / 12282 Mio de VRAM. LM Studio 0.4.23 avait ete repare, le runtime CUDA llama.cpp 2.63.0 selectionne et l'API locale fonctionnait sur `127.0.0.1:1234`.
- Nouveau PC inspecte le 25 octobre : NVIDIA RTX 3060 Laptop, 6144 Mio de VRAM ; ComfyUI installe dans `D:\ComfyUI`. FLUX.2 Klein 4B FP8, son encodeur Qwen et son VAE sont deja presents. Aucun nouveau modele telecharge pour le premier essai.
- Le candidat ASCII specialise a finalement termine son telechargement en arriere-plan. Ses quantifications Q4_K_M et Q5_K_M produisent des sorties malformees ou repetitives dans LM Studio ; aucun asset n'est valide.
- Qwen 3.5 4B Q4_K_M a aussi ete essaye dans LM Studio. La desactivation du raisonnement fonctionne, mais la qualite ASCII et la fidelite au sujet sont insuffisantes pour le jeu.
- Un autre GGUF specialise, `nonetrix/llama-3-8b-ascii-art-gen` Q4_K_M, est plus stable avec des prompts tres courts. Le loup passe les controles en 19x23, mais les trois autres sujets depassent leurs limites ; le rendu reste trop sommaire.
- Qwen 3.8 27B Q4_K_M produit un loup techniquement valide en 23x27 qui ressemble en fait a une chouette, puis un triangle avec une consigne plus precise. Une passe d'affinage du croquis 8B par Qwen depasse les dimensions et ne preserve pas le sujet.
- L'outil de generation accepte maintenant une entree `--input` pour effectuer une seconde passe sur un croquis ASCII valide. Les essais d'affinage n'ont pas encore donne un asset approuve.
- Le jeu final doit fonctionner chez les joueurs sans installer le modele de production des assets.

### Technique et plateformes

- Aucune contrainte technique ni contrainte de SAE imposee par l'utilisateur.
- Conserver le C est possible ; utiliser un autre langage est egalement autorise.
- Un premier choix d'implementation, fait dans cette autorisation, utilise HTML/CSS/JavaScript natif pour un prototype web local dans `web/`. Il est documente dans `TECHNICAL_DIRECTION.md` et reste ajustable apres retour sur le prototype. Ce n'est pas un choix de langage explicitement impose par l'utilisateur.
- Viser le plus de plateformes possible.
- Windows, Linux et macOS sont des cibles a evaluer en premier ; le navigateur et le mobile sont des pistes a evaluer, pas des compatibilites deja acquises.
- Le support de chaque plateforme devra etre verifie avant d'etre annonce comme fonctionnel.
- Le rendu ASCII est obligatoire ; le prototype utilise le navigateur. D'autres modes de distribution restent des pistes, sans engagement de compatibilite deja verifiee.

## Perimetre propose pour concretiser le gameplay complet

La discussion a propose les systemes suivants : exploration, quetes principales et secondaires, dialogues, enigmes, combats, equipement, progression et marchands. Ils constituent une base de conception ; leurs mecanismes precis ne sont pas encore definis individuellement avec l'utilisateur.

La sauvegarde est confirmee. Le jeu implemente deux emplacements distincts, automatique et manuel, un format JSON version 2, une copie de secours, une validation au chargement et l'import/export. Les sauvegardes version 1 sont migrees en conservant leur progression. Ces details sont des choix d'implementation, pas des preferences imposees par l'utilisateur.

## Etat constate du depot (octobre 2026, historique)

- Projet existant : WorldOfIUT, aventure textuelle en C.
- Entree actuelle : `WorldOfIUT.c` ; compilation decrite par `Makefile`.
- Le code existant utilise des commandes textuelles, des lieux connectes, un inventaire, des objets et des passages conditionnes par des objets.
- L'univers actuel comprend une maison, ses alentours et un manoir ; il ne correspond pas encore au monde fantasy souhaite.
- Quelques portraits ASCII existent dans `askii_art.c`.
- `pnj.c` contient une ebauche de dialogues, mais n'est pas liste dans les sources du Makefile actuel.
- Le README initial etait principalement le modele GitLab. Il a ete remplace par les instructions de lancement, de jeu et de verification du prototype, avec une note sur l'ancien jeu C.
- Les fichiers de code C historiques n'ont pas ete modifies pendant cette iteration. Leur compilation n'a pas ete verifiee.

## Premier prototype implemente le 23 octobre 2026

- Sous-dossier `web/` : jeu statique sans dependances externes, moteur separe de l'affichage.
- Trois cartes ASCII colorees dessinees a la main, vue du dessus, collisions et passages.
- ZQSD, fleches, WASD, interactions par touches et boutons a l'ecran ; commandes tactiles sur petit ecran.
- Village, habitants et dialogues ; forge et herboristerie ; coffres, collecte de plantes et repos.
- Quete principale jouable jusqu'a une conclusion, avec enigme et gardien ; quete secondaire de Lys.
- Combats au tour par tour avec lame, etincelle, garde, soin, retraite et intentions ennemies visibles.
- Aventurier sans classe ; equipement, niveaux et competences qui progressent selon leur utilisation.
- Sauvegarde locale automatique distincte de la sauvegarde manuelle, copie de secours, import et export JSON. Pas de sauvegarde en cours de combat : reprise au dernier etat sur.
- Le prototype ne constitue pas encore l'aventure longue demandee. Il sert a valider les fondations et la direction visuelle avant d'etendre le contenu.
- Historique : les noms, personnages, histoire et equilibrage etaient initialement des propositions. Le titre Vaeloria — Les Royaumes Brisés et le statut de Valombre comme region de depart ont depuis ete confirmes ; les autres propositions restent a valider.

### Verification realisee

- 13 tests Node.js passent : parcours du chapitre complet sans teleportation, quete secondaire, enigme, combats, defaite, recompenses uniques, equipement, sauvegarde et recuperation.
- Chrome sous Windows : demarrage, touches rapides, exploration, dialogue, inventaire, sauvegarde manuelle, rechargement, restauration et victoire en combat verifies.
- Vue Chrome de 390 x 844 pixels : carte defilante, commandes tactiles et absence de debordement horizontal de la page verifies. Cela ne remplace pas un test sur un vrai appareil mobile.
- Autres navigateurs, Linux, macOS et appareils mobiles physiques : non verifies.
- Aucun deploiement distant realise.

## Extension du monde implementee le 23 octobre 2026

- 45 lieux fixes connectes, dont les trois lieux du prologue, un carrefour, huit regions de cinq lieux et la Citadelle finale. Trois emplacements d'etages generes s'ajoutent pour chaque expedition ; ne pas les compter comme trois regions fixes supplementaires.
- Huit regions proposees : Marches noyees, Monts de Fer, Cote des lanternes, Sables de verre, Couronne de givre, Sylve des geants, Terres de scories et Hautes brumes.
- Pour chaque region : un refuge, quatre zones d'exploration, un arc principal, deux quetes secondaires, un mystere, deux pages de memoire et une decision narrative conservee. Noms et histoires restent des propositions de travail.
- 24 quetes regionales, en plus du contenu du prologue. Les decisions changent les recits locaux ; ne pas pretendre qu'elles changent deja toutes les cartes ou creent de vastes branches de campagne.
- Artisanat regional, ressources, 16 equipements regionaux et elixirs. Les refuges possedent ateliers, marches et points de repos.
- Atlas et codex accessibles par M ; voyage rapide entre refuges deja visites, uniquement depuis une zone sure.
- Donjons generes de trois etages, reproductibles par graine, adversaires et coffres propres a chaque expedition, regeneration d'un nouveau parcours au lancement d'une autre expedition et difficulte croissante bornee.
- Les huit arcs regionaux reunis et le prologue permettent une rencontre finale et un choix de conclusion. L'exploration et les expeditions restent disponibles ensuite.
- Les decors fixes sont assembles depuis des motifs provisoires avec une disposition stable ; ils n'ont pas encore ete remplaces par des assets issus du modele local.
- Cette extension augmente effectivement le contenu. Elle ne suffit pas a prouver une duree de vie precise ni une qualite editoriale finale.
- Outil de comparaison du generateur prepare : `web/tools/generate-ascii.mjs` et quatre sujets fixes. Il utilise LM Studio par defaut et conserve Ollama comme fournisseur compatible de comparaison.

### Verification de l'extension

- 28 tests automatises passent : les 13 tests historiques, huit tests de campagne et sept tests du client, de l'affinage et du validateur ASCII.
- Un test parcourt le prologue, les huit regions, les 24 quetes, le combat final et une expedition complete en marchant et en utilisant les ressources obtenues ; il ne teleporte pas le personnage pour accomplir les quetes.
- 768 combinaisons region/graine/etage verifiees : geometrie reproductible, entrees et interactions accessibles.
- Migration d'une sauvegarde version 1, preservation des decisions, des points de repos et de l'etat des donjons verifies par les tests.
- Chrome : ancienne sauvegarde chargee, atlas, trajet Clairval/Carrefour/Pont-Saule, acceptation d'une quete et entree/sortie d'une expedition verifies. Vue 390 x 844 verifiee sans debordement de page, avec controles tactiles et conservation du focus. Les dessins ne sont pas encore issus d'un modele genere localement.

## Points a traiter pour la suite

1. Reprendre la qualite de l'ensemble du rendu : dessins plus reconnaissables et detailles, compositions de lieux distinctes et reduction des motifs repetes. Comparer les generateurs sur des illustrations representatives ; remplacer les assets provisoires seulement apres validation visuelle, puis ajouter leur coloration. Le corpus du candidat Nemotron est trop sommaire pour constituer une preuve de capacite a produire nos grandes illustrations ; voir l'audit du 25 octobre dans `ASCII_GENERATION.md`.
2. Recueillir les retours sur la richesse des regions, la navigation, les combats et les quetes ; approfondir le contenu ecrit plutot que multiplier les cartes equivalentes.
3. Continuer a enrichir les regions, les branches de quetes, les competences et les activites pour servir la tres grande duree de vie demandee.
4. Mesurer l'equilibrage et la progression sur des parties reelles, sans annoncer d'heures non verifiees.
5. Verifier progressivement les autres plateformes et navigateurs vises et maintenir documentation, memoire et tests.

Ces etapes constituent une proposition de travail, pas une liste de realisations terminees. Maintenir ce document a jour au fil des decisions et des implementations.

## Reprise du 25 octobre 2026 : qualite ASCII

- Realise : relecture des essais conserves, audit du corpus local `web/artifacts/ascii-dataset.jsonl` et reverification des pistes publiques. Aucun nouveau dessin ni remplacement d'asset effectue pendant cet audit.
- Corpus local du candidat Nemotron : 1 221 exemples, 236 reponses distinctes, hauteur mediane de trois lignes et maximum de onze lignes ; 60 reponses contiennent des caracteres hors ASCII. Ces limites justifient de declasser cette piste pour les illustrations detaillees, sans prouver la cause des sorties malformees du runtime.
- SVE-ASCII : le depot de poids annonce ne contient toujours que `.gitattributes` au moment de la verification ; il ne fournit pas un modele local installable.
- Limite actuelle des nouveaux essais : l'API LM Studio sur `127.0.0.1:1234` refuse la connexion et le CLI echoue a joindre son service. Les anciens GGUF ASCII ne sont plus presents dans le dossier de modeles configure. Cela ne remet pas en cause les essais archives du 23 octobre.
- Proposition de travail : comparer une creature, un personnage et deux compositions de lieux a la taille du jeu, en separant conformite ASCII et qualite visuelle. Verifier le format d'inference publie par chaque candidat avant de l'evaluer. La direction graphique precise et le modele de production restent ouverts.
- Nouvelle piste proposee apres l'annonce du changement de PC : essayer la generation directe de texte dans Google AI Studio avec un modele accessible gratuitement, sans supposer une superiorite artistique deja mesuree. Une conversion image-vers-ASCII reste une alternative distincte, pas un modele natif valide. Voir les sources dans `ASCII_GENERATION.md` ; aucune generation en ligne executee a ce stade.

## Pipeline ComfyUI vers ASCII confirme puis essaye le 25 octobre

- Decision utilisateur : generer des illustrations sources dans ComfyUI local, puis les convertir avec Image to ASCII. Les images sont des intermediaires de production ; le rendu du jeu reste du texte ASCII colore.
- Realise : generation locale d'un loup en 768x512 avec FLUX.2 Klein 4B FP8, graine 123, quatre etapes, en environ 26 secondes. Le prompt complet et le graphe d'inference sont conserves dans le rapport de l'essai.
- Realise : import de cette image sur `imagetoascii.app`, reglage Detail 60 / Classic 10 / Invert desactive / Color active, puis recuperation de l'export HTML. L'import automatique a initialement echoue sur une permission de l'extension Chrome ; il a fonctionne apres la reconnexion du navigateur, sans modification des permissions par l'agent.
- Realise : extraction de l'export en TXT et JSON avec une couleur RGB par case. Le dessin du site tient en 60x20 et passe le validateur ASCII du loup. La silhouette est reconnaissable ; les petits details et les contrastes restent a affiner. Aucun asset approuve ni integre au jeu.
- Realise : deux conversions locales de comparaison en 64x23 et 96x35, avec texte, couleurs et apercu HTML. Le format 96x35 depasse les limites actuelles de l'illustration du loup ; il reste une proposition de comparaison.
- Outils prepares : `web/tools/generate-source-image.mjs`, `web/tools/workflows/flux2-klein-source.api.json`, `web/tools/convert-image-ascii.py` et `web/tools/import-ascii-html.py`. Les quatre sujets sont prepares ; seul le loup a ete genere et converti dans cette iteration.
- Verification : execution reelle dans ComfyUI et Chrome, extraction des caracteres/couleurs du site, conformite ASCII et dimensions du loup, sept tests existants du validateur/client ASCII. Le gameplay et ses sauvegardes n'ont pas ete modifies.
- Documentation reproductible : `docs/IMAGE_TO_ASCII_WORKFLOW.md`. Une planche source/site/ancien dessin et les rapports sont dans `web/artifacts/image-ascii-tests/wolf-1792929207326/`, dossier ignore par Git. La production des autres assets et le travail sur la repetition des decors restent a faire.

## Seconde passe et integration au prototype le 25 octobre

- L'utilisateur a demande de continuer apres le premier essai. Cela autorise la poursuite de la production et des ameliorations ; il n'a pas encore exprime de validation artistique finale des quatre nouvelles illustrations.
- Realise : cinq nouvelles sources generees dans ComfyUI avec les poids deja installes, sans telechargement. Les sources de loup, Mira et abbaye utilisent le style `carved`, plus contraste. La premiere foret oblique a ete ecartee ; une seconde passe `map` respecte la vue du dessus.
- Realise : comparaison des petites grilles puis adoption de formats d'illustration plus larges pour conserver les details. Loup 100x33 (palette Standard), Mira 120x50, abbaye 120x45 et foret 100x42 (Classic 10). Les quatre exports proviennent bien du site Image to ASCII et sont entierement ASCII. La carte jouable reste en 65x27.
- Realise : correction du gamma des couleurs a 0,62 et quantification RGB par pas de 17, sans changement des caracteres. Les exports bruts sont conserves. La provenance enregistre aussi l'alphabet reel, car le site peut reinitialiser son preset apres le chargement d'une image.
- Integre : abbaye coloree a l'accueil dans une composition a deux colonnes sur bureau ; portrait propre a Mira dans ses trois dialogues ; loup colore en combat ; bouton `[ Croquis du lieu ]` dans Roncenoire et l'abbaye. Les autres anciens gardent leurs portraits precedents. Les croquis n'alterent pas les collisions ni les trajets des cartes.
- Outils et donnees : `web/tools/build-illustrations.mjs`, selection dans `web/assets/ascii/sources.json`, donnees autonomes dans `web/src/illustrations.mjs`, provenance dans `web/assets/ascii/provenance.json`. Le jeu ne necessite ni ComfyUI ni le site pour afficher ces assets.
- Verification : 31 tests Node.js passent. Chrome, bureau : accueil, dialogue de Mira, trajet reel Clairval/Roncenoire, combat, garde, retraite et croquis verifies. Les cinq actions de combat sont visibles ensemble. Chrome 390x844 : accueil, combat et croquis sans debordement horizontal, commandes accessibles par defilement. Les tests navigateur utilisent une origine de verification separee sur le port 4174.
- Limites : les illustrations restent des choix de prototype revisables apres retour de l'utilisateur. Les autres creatures, objets, personnages et illustrations regionales restent a produire ; la composition et la repetition des decors jouables ne sont pas encore corrigees par ces quatre assets. Ne pas annoncer une refonte visuelle complete du monde.
- Galerie et preuves locales : `web/artifacts/ascii-round2/`. Ces fichiers de production sont ignores par Git, contrairement aux quatre illustrations du jeu et a leur provenance.

## Composition des decors jouables du prologue, 25 octobre 2026

- L'utilisateur a demande de reprendre et continuer. La reduction de la repetition des decors reste une demande confirmee ; les compositions de cette passe sont des choix d'implementation a lui montrer, pas une approbation artistique recueillie.
- Realise : `web/src/valombre-scenery.mjs` recompose les surfaces des trois cartes initiales. Clairval possede une place pavee, des voies vers ses quatre batiments, des toitures distinctes, un jardin d'herbes et une riviere rythmee de berges et de planches. Roncenoire possede plusieurs clairieres, des sentiers sinueux, un creux humide et les plans d'un sanctuaire et d'une ruine. L'abbaye distingue sa nef, son dallage, ses piliers et ses chapelles.
- Realise : motifs communs d'arbres et de maisons vus du dessus, avec le meme masque de collision. Ils ameliorent aussi certains lieux regionaux, sans recomposer leurs cartes. Deux cases bloquantes de Clairval auparavant masquees par les espaces d'une bande de fleurs ont retrouve un glyphe visible.
- Compatibilite : dimensions 65x27, toutes les collisions et toutes les donnees d'entites des 45 lieux fixes identiques a la reference capturee avant modification. Aucun changement de schema de sauvegarde, de quete, de recompense ou de position de passage. Les dessins detailles issus de ComfyUI restent independants des plans jouables.
- Verification : 33 tests Node.js passent, dont deux nouveaux controles de compatibilite des decors et de visibilite/couleurs des obstacles. Le parcours automatise complet de la campagne passe toujours. Chrome : dialogue de Mira, marche reelle vers le sanctuaire, resolution des trois runes, ouverture du passage vers l'abbaye et reprise apres rechargement verifies sur le port 4175. Chrome 390x844 : deplacement tactile, suivi du personnage et absence de debordement de page verifies ; disposition des boutons de contexte corrigee apres detection d'un debordement avec texte long. Pas d'erreur de console sur ce parcours.
- Comparaison et preuves locales : `web/artifacts/map-review/`, ignore par Git. Outil de revue : `web/tools/review-maps.mjs`, utilisant la capture locale `before.json`. La refonte des autres regions, creatures et personnages reste a poursuivre ; ne pas annoncer une refonte complete du monde.

## Premiere passe regionale, 25 octobre 2026

- L'utilisateur a demande d'enchainer apres la livraison du prologue. Les dix compositions de cette passe restent des propositions artistiques implementees, sans validation finale exprimee par l'utilisateur. Aucun nouveau choix de gameplay ou de pipeline d'illustration n'est impose.
- Realise : dix lieux recomposes dans `web/src/regional-scenery.mjs`, cinq pour les Marches noyees et cinq pour les Monts de Fer. Chaque identifiant dispose d'une composition ecrite : Pont-Saule, Chaussee des roseaux, Jardin englouti, Vannes anciennes, Palais sous les eaux ; Forgehaute, Col des enclumes, Cloche fendue, Galeries de cuivre, Coeur de la montagne.
- Realise : chaussees et passerelles, roselieres, sols humides franchissables, anciens parterres, chenaux limoneux et machines d'eclusiers dans les Marches. Terrasses et escaliers, contours rocheux vus du dessus, sol de bronze grave, voie de roulage ramifiee, filons et anneaux de la chambre mecanique dans les Monts. Les sols et les points d'interet suivent des dispositions propres aux lieux ; aucun contenu narratif nouveau n'est revendique.
- Technique : primitives de peinture extraites dans `web/src/scenery-paint.mjs` et partagees avec Valombre. La comparaison ponctuelle de caracteres/couleurs des 35 autres cartes fixes et des trois etages initiaux est strictement identique a l'etat precedent. Les 45 masques de collision et toutes les donnees d'entites restent identiques a la reference de compatibilite version 2. Le schema de sauvegarde et le generateur de donjons ne changent pas.
- Verification : les 33 tests passent, avec le controle d'obstacles visibles et de classes de couleurs etendu aux dix cartes. Chrome : revue avant/apres des dix lieux, parcours reel depuis Clairval vers les deux refuges et leurs premieres zones, quetes de Nelle/Doran acceptees, saule noir et cuivre recoltes. Rechargement puis reprise au Col avec les deux materiaux x3 verifies dans le sac. Vue 390x844 : commande tactile, personnage visible et aucun debordement de page ; aucune erreur de console sur ce parcours. L'origine de test reste le port 4175, distinct du jeu principal.
- Preuves locales : `web/artifacts/region-review/`, ignore par Git. Reconstruction de la galerie : `node web/tools/review-maps.mjs --regions`, avec la capture `before.json` locale. Les six autres regions, le Carrefour et la Citadelle restent a recomposer ; les portraits et creatures regionales restent a produire avec le pipeline ComfyUI vers ASCII.

## Portraits et creatures regionaux, 25 octobre 2026

- Decision utilisateur : poursuivre avec les portraits de Nelle et Doran, la Sangsue de tourbe et le Colosse sourd, via le pipeline ComfyUI local puis ASCII colore. Les details d'apparence et les quatre resultats sont des propositions artistiques implementees ; ne pas les presenter comme une validation artistique finale de l'utilisateur.
- Realise : quatre sources generees dans ComfyUI avec les memes poids installes, style `carved`, graines 421 a 424. Nelle : chapeau de roseaux, tresse et cle d'ecluse ; Doran : barbe courte, tablier et cloche ; sangsue : corps annele sans membres et bouche circulaire ; colosse : blocs de pierre, articulations de bronze et resonateur de poitrine. Aucune installation ni nouveau telechargement de modele.
- Realise : quatre conversions reelles sur Image to ASCII, Classic 10, Invert desactive et Color active ; Nelle et Doran 120x50, sangsue 100x33 et colosse 100x42. Exports HTML/TXT/JSON et workflows dans leurs dossiers `web/artifacts/image-ascii-tests/`, ignores par Git. Donnees ASCII autonomes dans `web/src/illustrations.mjs`, selection et prompts complets dans `web/assets/ascii/sources.json` et `provenance.json`. Huit illustrations au total ; le jeu n'affiche pas les images raster et ne contacte pas les outils de production.
- Integre : `keeperArt` dans les deux regions selectionne Nelle et Doran pour leurs dialogues et suivis de quete. Seuls `fen.foe0` et `peaks.boss` changent d'illustration de combat ; les autres ennemis et les variantes d'expedition gardent leurs dessins precedents. Statistiques, recompenses, quetes, collisions et sauvegardes inchangees.
- Realise : taille des portraits ajustee sur petit ecran pour eviter leur propre defilement horizontal. Taille du colosse ajustee sur bureau pour afficher ensemble le titre, le dessin entier et les cinq actions dans la vue de verification. La page de comparaison courante est maintenant `web/artifacts/ascii-gallery/index.html` ; `ascii-round2` reste l'archive precedente.
- Verification : 35 tests Node.js passent, dont deux tests supplementaires d'affectation et de conservation des portraits apres choix. Chrome sur l'origine de test 4175 : ancienne sauvegarde regionale reprise, dialogues de Nelle et Doran, garde et victoire contre la sangsue ; parcours normal vers le colosse apres enigme, garde et retraite desactivee. Le boss n'a pas ete vaincu pendant ce parcours navigateur ; le test de campagne complet passe. Aucun message d'erreur de console. Vue 390x844 : Nelle et les deux creatures sans debordement horizontal de page, panneau ou dessin ; Nelle aussi testee en 320x720. Vue bureau 1536x674 : titre, silhouette et cinq actions du colosse visibles sans defilement du panneau.
- Captures : `nelle-dialog.jpg`, `doran-dialog.jpg`, `leech-combat.jpg`, `colossus-combat.jpg`, `mobile-nelle.jpg`, `mobile-leech.jpg`, `mobile-colossus.jpg` dans `web/artifacts/ascii-gallery/`. Les six autres regions, les autres personnages et creatures et l'enrichissement narratif restent a poursuivre.

## Reference visuelle Ansenjeo, 25 octobre 2026

- Retour utilisateur : la carte actuelle est « pas mal » ; il demande si un rendu similaire a l'ASCII MMORPG d'Ansenjeo est possible. Ce retour ne constitue pas une approbation artistique finale de tous les assets ni une demande de multijoueur.
- Reference fournie : https://www.linkedin.com/videos/anjosaaa_indie-developer-ansenjeo-is-making-the-ascii-activity-7517571589597564929-Usnx/ . La video a ete consultee dans Chrome, avec observation de plusieurs moments de la rencontre du dragon. Le lecteur montre une grille de caracteres beaucoup plus fine, des personnages et un dragon de plusieurs caracteres, de la vegetation dense, des volumes et des effets lumineux. Le moteur exact n'est pas etabli par cette observation ; ne pas transformer les affirmations de republications en faits techniques verifies.
- Proposition, non implementee : essayer un affichage de carte plus fin et anime sur canvas, avec plusieurs caracteres par case logique, des silhouettes de plusieurs caracteres, des couches de decor, ombres/lumieres et une camera qui suit le joueur. Commencer par une scene pilote de Clairval pour comparer la lisibilite, l'ambiance et les performances. Canvas est une piste technique pour notre code JavaScript, pas une affirmation sur la technique d'Ansenjeo.
- Les choix confirmes restent ASCII colore, vue du dessus et combats au tour par tour. Aucune migration de rendu, de geometrie ou de sauvegarde realisee pendant cette analyse ; la perspective inclinee et les effets exacts restent a discuter si necessaire. Le pipeline ComfyUI vers ASCII reste celui des illustrations sources.

## Scene pilote de Clairval animee, 25 octobre 2026

- Decision utilisateur : realiser la scene pilote proposee pour explorer un rendu plus proche de la reference Ansenjeo. Cela autorise l'essai, pas une migration definitive des 45 lieux ni un changement vers un MMORPG ou des combats en temps reel.
- Realise : `web/pilot.html` et son lien depuis l'accueil. Une grille Canvas ASCII de 520x108 (huit caracteres horizontaux et quatre verticaux par case logique), materiaux plus fins, toitures, cimes, riviere, bassin et pont, silhouettes pour le joueur et quatre habitants. Camera suiveuse, zoom, vue d'ensemble, jour/crepuscule, lumieres colorees, animation d'eau/herbe/feuillage/braises, pause et commandes tactiles.
- Realise : comparaison classique/detaillee au meme emplacement et descriptions courtes par E. L'essai reste une exploration visuelle de Clairval ; il ne propose pas les quetes, boutiques, combats ou changements de zone du jeu principal. L'etat est temporaire, sans acces aux sauvegardes.
- Architecture : `pilot-scene.mjs` compose les surfaces depuis la carte existante sans la modifier ; `pilot-canvas.mjs` dessine les caracteres et caches ; `pilot.mjs` gere les entrees et la comparaison. Les glyphes et fonds sont caches, le ratio de pixels est borne et la boucle s'arrete quand la page est masquee. Aucun asset raster ou modele 3D importe dans cette scene ; la production des autres illustrations reste ComfyUI vers ASCII.
- Verification : 38 tests passent, dont trois nouveaux tests de conformite de la grille, invariance de la carte source, emplacements des toitures, eau hors pont, deplacements et bornes de camera. Chrome sur le port 4175 : marche, pont et rambarde, observation de Mira, modes classique/detaille au meme emplacement, zoom, vue d'ensemble, jour/crepuscule et deplacement pendant la pause verifies. Commandes tactiles et absence de debordement horizontal verifies aux profils d'outil 390x844 et 320x720 ; les surfaces CSS effectives observees dans cet environnement etaient 355x767 et 291x654.
- Performance : objectif de rendu 30 i/s avec compteur visible dans Qualite et fluidite ; mesures observees variables pendant l'iteration, ne pas promettre une frequence stable sur toutes les machines. Le cache des modeles ComfyUI a ete libere uniquement apres verification d'une file vide, sans supprimer de poids ou interrompre de generation. Un benchmark au premier plan et les autres plateformes restent a verifier.
- Documentation et captures : `docs/ASCII_RENDER_PILOT.md` et `web/artifacts/pilot/`. Le resultat artistique du pilote reste a evaluer avec l'utilisateur avant extension ou remplacement du rendu principal.

## Personnages detailles du pilote, 26 octobre 2026

- Decision utilisateur : poursuivre le projet avec des personnages plus detailles. Interpretation mise en oeuvre : ameliorer les silhouettes visibles dans le village et offrir une vue rapprochee de leur tenue et de leur equipement. Le dessin exact de chaque personnage reste une proposition artistique a evaluer.
- Realise : cinq sprites ASCII colores de 29x24 caracteres pour le voyageur, Mira, Orren, Lys et le musicien. Quatre orientations, pose au repos et deux pas de marche ; cape, visage, cheveux ou capuche, ceinture, bottes et accessoires propres a chaque personnage. Lanterne de Mira, marteau et tablier d'Orren, tresses et fiole de Lys, chapeau et luth du musicien. La tenue du voyageur n'introduit aucune classe.
- Realise : remplacement des petites silhouettes du pilote par ces sprites, ancrage aux pieds et ordre de dessin selon la profondeur. Vue rapprochee accessible par Personnages, selection des cinq habitants, rotation face/profils/dos et apercu de marche. Observer un habitant selectionne aussi sa fiche. Le depart temporaire du pilote est decale d'une case vers l'est pour distinguer le voyageur de Mira.
- Production : ces petits sprites animes sont des compositions ASCII ecrites dans `pilot-actors.mjs`, pas des sorties ComfyUI. Ils reutilisent la meme grille pour la carte et la vue rapprochee. Les grands portraits existants et le pipeline ComfyUI vers ASCII restent en place ; aucune nouvelle image source n'a ete generee dans cette passe.
- Verification : 39 tests Node.js passent, dont les 60 poses des personnages (ASCII imprimable, couleurs valides, silhouette entiere, orientations et pas distincts). Les captures et controles navigateur sont decrits dans `ASCII_RENDER_PILOT.md`. Le pilote reste independant des sauvegardes et du rendu du jeu principal.

## Integration jouable de Clairval, 26 octobre 2026

- Suite demandee par l'utilisateur. Passe realisee : connecter le nouveau rendu au vrai jeu pour Clairval. Le choix d'activer cette vue par defaut dans ce lieu est une decision d'implementation reversible ; il ne constitue pas une validation artistique finale ni une migration des autres lieux.
- Realise : les personnages, materiaux, lumieres, camera et animations du pilote sont affiches dans le jeu principal a Clairval. Vue classique accessible au meme emplacement, zoom, jour/crepuscule et pause. Les autres cartes conservent leur rendu actuel ; le retour a Clairval reactive le choix de la session. La page pilote reste un atelier visuel independant.
- Regles : tous les mouvements et interactions passent par `engine.mjs`. Mira, boutiques, quetes, coffres et passages utilisent les etats existants. Les entites affichees viennent de `entities(game)` : un coffre ramasse ne reapparait pas dans le dessin. Aucun schema de sauvegarde ni identifiant historique modifie ; les preferences visuelles et l'orientation du sprite restent hors sauvegarde.
- Architecture : `game-map-state.mjs` projette l'etat en lecture, `game-map-canvas.mjs` conserve un Canvas entre les actions et gere interpolation, camera et cycle de vie. Boucle suspendue lorsque la page ou la carte est masquee ; animation arretee pendant les panneaux, preference de mouvement reduit respectee ; observateurs, ecouteurs et caches liberes quand cette vue est retiree. Repli sur la carte classique si le contexte Canvas 2D est indisponible.
- Verification : 41 tests passent. Chrome sur `localhost:4175` : nouvelle partie, marche vers Mira, dialogue avec son portrait, coffre collecte, comparaison au meme emplacement, sauvegarde manuelle, rechargement/reprise en 21,10, pont vers Roncenoire classique puis retour a Clairval detaille en 62,14. Commandes tactiles, marche en pause et absence de debordement horizontal verifies a 390 et 320 pixels CSS ; aucune erreur de console sur ce parcours. Les emplacements de `127.0.0.1:4173` et l'ancienne partie de test `127.0.0.1:4175` n'ont pas ete modifies par cette recette.
- Limites : rendu detaille limite a Clairval, tenue dessinee du voyageur fixe (pas encore adaptee a l'equipement porte), pas de benchmark multiplateforme ni de verification directe de la preference systeme de mouvement reduit. Captures dans `web/artifacts/pilot/playable-*.jpg`.

## Deplacement diagonal, 26 octobre 2026

- Demande utilisateur : ajouter le deplacement en diagonale au projet. Les huit directions sont desormais acceptees dans le jeu principal et dans la scene pilote de Clairval.
- Regles : un pas diagonal avance d'une case en x et en y, compte comme un deplacement et refuse d'etre tente si l'une des deux cases orthogonales intermediaires est bloquee, afin de ne pas passer en biais par un coin. Le voisin orthogonal le plus proche reste prioritaire pour E ; un voisin diagonal est utilise en second choix. Les combats, passages, coffres et dialogues continuent de passer par les fonctions existantes.
- Entrees : au clavier, maintenir deux directions (ZQSD, WASD ou fleches melangeables) produit la diagonale correspondante ; les deux touches peuvent etre relachees dans n'importe quel ordre. Sur les commandes tactiles, quatre boutons supplementaires completent la rose des directions, soit huit directions. Le rendu Canvas interpole aussi les pas diagonaux et conserve une orientation de sprite cardinale.
- Fichiers : `web/src/movement.mjs` centralise les touches, les vecteurs et l'orientation ; `engine.mjs` valide les pas et les voisins ; `app.mjs`, `game-map-canvas.mjs`, `pilot.mjs`, `pilot-scene.mjs`, `pilot.html`, `pilot.css` et `style.css` adaptent les commandes et l'affichage. Aucun changement du schema de sauvegarde, des collisions, des quetes, des statistiques ou du generateur de donjons.
- Verification : 44 tests Node.js passent, dont trois nouveaux tests sur la combinaison des touches, les huit vecteurs, le refus des coins, l'interaction diagonale et les bornes de la scene pilote. Chrome sur le port 4176 : au clavier, Clairval passe de 30,19 a 31,17 avec Z puis D maintenus, puis E ouvre le dialogue de Mira depuis la diagonale 31,15 ; les fleches font aussi passer 32,16 a 31,18, et le bouton tactile sud-est mene de 31,15 a 32,16. Scene pilote : 31,13 a 32,11 au clavier ZQSD et avec les fleches, puis 31,12 par le bouton tactile sud-ouest. Aucun message d'erreur dans la console apres rechargement ; a 390x844 et 320x720, aucun debordement horizontal, panneaux tactiles de 351x170 et 281x170 pixels CSS avec une rose de 152 pixels. La sauvegarde automatique a repris en 31,18 apres rechargement.
- Limites a cette etape : les autres lieux gardaient alors leur carte classique ; la passe complete du meme jour a etendu le rendu detaille a toutes les zones. Les manettes, les diagonales par glissement continu et les autres navigateurs ou appareils physiques n'ont pas ete testes. Les anciennes captures ne montrent pas encore la nouvelle rose des directions.

## Passe complete monde, combat et illustrations, 26 octobre 2026

- Demande utilisateur : « FAIT TOUT » apres la liste des cinq chantiers proposes. La passe couvre la carte detaillee, les six regions restantes, le gameplay, les illustrations et le mobile. Les choix visuels et les prototypes restent a valider ; ils ne constituent pas une approbation artistique finale.
- Carte detaillee : `detailed-scene.mjs` compile toutes les cartes fixes et les etages generes a partir de leurs tuiles, couleurs, obstacles et entites. Clairval conserve la scene composee a la main ; les autres zones utilisent le compositeur generique. `game-map-state.mjs` expose toutes les zones, `game-map-canvas.mjs` reconstruit la scene quand la zone ou l'expedition change. Le rendu affiche aussi ennemis, coffres, passages, ressources, quetes et PNJ. La vue classique reste disponible.
- Regions : `frontier-scenery.mjs` ajoute 32 compositions (cinq lieux pour chacune des six regions restantes, plus le Carrefour et la Citadelle), portant la couverture a 42 cartes d'extension et 45 lieux fixes avec le prologue. Les collisions et entites des 45 lieux restent identiques a la reference version 2. Les compositions precedent les anciennes surfaces et ne changent ni quetes, ni recompenses, ni destinations.
- Combat : intentions `venom` et `sunder`, statuts de brulure, saignement, poison et armure brisee, soin qui dissipe le poison, paliers de competence a 8 et 16 usages (saignement, brulure, renvoi de degats) et affixes d'elite deterministes dans les donjons (`cuirasse`, `ardent`, `vorace`, `ancien`, `spectral`). Les affixes sont tires apres la construction du parcours pour ne pas modifier les salles. Les nouveaux etats vivent dans `game.ui` et ne changent pas le schema de sauvegarde.
- Illustrations : douze prototypes ASCII colores ecrits a la main dans `region-art.mjs` (un gardien et un boss par region restante), fusionnes avec les huit illustrations generees par `art.mjs`. Les gardiens remplacent le portrait generique et les boss remplacent `sentinel` dans leurs rencontres. Ce ne sont pas des sorties ComfyUI ; les huit assets convertis conservent leur provenance. ComfyUI n'etait pas actif et aucune nouvelle image source n'a ete generee.
- Mobile : maintien d'un bouton tactile avec repetition toutes les 145 ms, arret au relachement, diagonales conservees ; les boutons de la rose restent accessibles et la carte se reconstruit sans perdre la direction tenue. Les grandes illustrations regionales utilisent une taille adaptee.
- Verification : 49 tests Node.js passent. Chrome sur le port 4176 : cartes detaillees de Clairval, Roncenoire, Port-Lanterne, du Palais du faux soleil, du Jardin sous la glace et d'un etage genere ; bascule classique/detaillee ; dialogue d'Iria avec son portrait ; combat contre l'Amiral avec son illustration ; maintien tactile de 30,19 a 30,23 puis arret. Vues 390x844 et 320x720 sans debordement horizontal ; aucune erreur de console pendant ces parcours. La sauvegarde automatique s'est declenchee pendant le maintien tactile et la reprise de sauvegarde a ete verifiee sur les autres parcours.
- Limites : les cartes generiques sont plus schematiques que la scene authored de Clairval ; les douze prototypes d'illustration sont des dessins sommaires a remplacer par le pipeline ComfyUI ; l'equilibrage des statuts, des affixes et des rencontres reste a mesurer sur des parties reelles ; certaines surfaces d'eau ou de citerne restent traversables car les masques de collision historiques n'ont pas ete modifies ; les autres navigateurs, manettes et appareils physiques ne sont pas testes.

## Donjons themes et bestiaire, 26 octobre 2026

- Demande utilisateur : continuer apres la passe complete. Deux ajouts ciblent la rejouabilite et la lecture des combats.
- Donjons : chaque expedition applique maintenant un theme de surface propre a sa region (marais, cuivre, epaves, verre, givre, racines, scories, cristal) et six salles nommees. Les motifs de salle sont peints uniquement sur des cases ouvertes et n'appellent aucun nouvel aleatoire : la geometrie, les portes, les caches, les escaliers et les affixes d'elite restent determines par la graine comme avant. Le dernier palier recoit un motif et un libelle specifiques.
- Bestiaire : `bestiary.mjs` fournit 52 fiches (prologue, deux creatures et un boss par region, trois gardiens de profondeur, boss final) avec description, tactique et faiblesse. La touche `B` et le bouton du bandeau ouvrent le panneau. Les ennemis fixes vaincus sont marques via `game.defeated` ; les gardiens de donjon le sont pour l'expedition en cours via `campaign.expedition.defeated`. Aucun nouveau champ de sauvegarde.
- Verification : 52 tests Node.js passent, dont l'egalite entre les cles d'ennemis et les fiches, l'ouverture des fiches fixes et de donjon, l'ordre des neuf groupes et les themes de donjon sans changement de geometrie. Chrome sur le port 4176 : bestiaire de 52 fiches, donjons themes marais et scories, changement de region, aucune erreur de console. La passe visuelle des donjons et du panneau reste a valider par l'utilisateur.
- Limites : les motifs de donjon sont cosmetiques et ne changent pas les regles ; les fiches non vaincues affichent deja leur nom et leurs conseils, ce qui peut reveler trop d'informations ; le suivi des gardiens de profondeur est limite a l'expedition en cours ; l'equilibrage n'a pas ete mesure sur une partie longue.

## Passe visuelle inspiree d'Ansenjeo, 26 octobre 2026

- Reference confirmee par l'utilisateur : le compte Instagram https://www.instagram.com/ansenjeo/, et non plus seulement la video LinkedIn deja observee. Les motifs retenus sont l'eau animee avec reflets, une lune refletee, des ombres portees, des masses de vegetation denses et des etiquettes lisibles sur les creatures.
- Interprete comme une cible visuelle seulement : le jeu reste en vue du dessus, au tour par tour, sans classe imposee et sans multijoueur. Aucun asset d'Ansenjeo n'est copie ; les surfaces restent des caracteres ASCII produits par le code.
- Realise : `web/src/water-atmosphere.mjs` decrit les reflets verticaux, les berges animees, la lune et sa trainee, ainsi que l'air ambiant neige, braises, brume, spores ou poussiere selon le lieu. `detailed-scene.mjs` densifie les sols vegetaux et donne du volume aux toits, bois, pierres et metaux pour toutes les cartes fixes et generees. `pilot-scene.mjs` applique la meme grammaire a Clairval, avec une lune explicite sur la riviere. `pilot-canvas.mjs` anime ces couches, module la lumiere par une reponse en relief, projette des ombres selon la lumiere la plus proche et affiche des plaques de noms pour les habitants et les especes ennemies.
- Regles inchangees : collisions, entites, dialogues, combats, quetes, artisanat, decisions, generation des donjons et schema de sauvegarde. Les reflets, ecumes, lunes, poussieres et etiquettes sont purement decoratifs et peints au-dessus du decor, sans ecrire dans le monde.
- Verification : 55 tests Node.js passent, dont trois nouveaux tests sur les reflets, les berges, la lune et l'air ambiant. Chrome : nouvelle partie sur `127.0.0.1:4173`, marche reelle jusqu'au portail de Roncenoire, changement de zone, vegetation dense, etiquettes `LOUP`, zoom et poursuite de l'animation. La direction artistique reste a valider par l'utilisateur ; ce n'est pas une approbation finale.
- Limites de cette passe : perspective toujours vue du dessus, animations et combats inchanges, ombres et reflets simplifies, lunes absentes des lieux sans grande nappe d'eau, equilibrage et performances multiplateformes encore a mesurer.

## Themes decoratifs regionaux, 26 octobre 2026

- Suite demandee par l'utilisateur avec un simple « continue ». Interpretation mise en oeuvre : reduire la repetition visuelle entre regions et donjons sans toucher au contenu ecrit ni aux regles.
- Realise : `themeForArea` dans `web/src/detailed-scene.mjs` deduit un theme decoratif de la region fixe ou generee, avec des replis pour Valombre, le Carrefour, la Citadelle et les lieux inconnus. Les herbes, litieres, eaux libres, cimes et pierres utilisent des alphabets ASCII propres aux marais, montagnes, cotes, deserts, neiges, forets, volcans et cristaux.
- Regles inchangees : la geometrie, les collisions, les entites, les motifs de donjons, les recompenses et les sauvegardes restent identiques ; seul le choix des glyphes decoratifs change. Les tests existants de preservation des collisions et des entites continuent de passer.
- Verification : 57 tests Node.js passent, dont deux nouveaux tests sur la resolution des themes et la distinction des alphabets regionaux. Chrome : galerie locale des villes et de deux donjons, avec Roncenoire rechargee sans erreur visible et etiquettes conservees. La direction artistique reste a valider par l'utilisateur.
- Limites de cette passe : les palettes de couleurs restent partagees entre regions, les architectures et la composition des lieux ne changent pas, et la validation mobile complete reste a refaire apres cette passe visuelle.

## Densification du rendu et ennemis lisibles, 26 octobre 2026

- Retour utilisateur : les visuels restent encore loin du compte Instagram de reference. Interpretation mise en oeuvre : combler l'ecart de densite et de lisibilite sans changer les regles, la vue du dessus ni le tour par tour.
- Realise : les sols ouverts du compositeur generique sont presque entierement remplis de glyphes, avec des touffes organisees en bosquets ; les chemins, dalles et rocailles restent distinguables par leur couleur et leur texture. Les ennemis de la carte utilisent des silhouettes multi-caracteres dediees (bete, spectre, behemoth) avec ombre portee et plaque de nom, triees en profondeur avec les habitants. Les feux, personnages, ennemis et passages magiques projettent un reflet ondule sur l'eau voisine.
- Regles inchangees : collisions, entites, dialogues, combats, quetes, artisanat, decisions, generation des donjons et schema de sauvegarde. Les reflets et silhouettes sont purement decoratifs.
- Verification : 60 tests Node.js passent, dont trois nouveaux tests sur les sprites ennemis et la densite des sols. Chrome : Clairval recharge avec sol dense et lune visible, marche jusqu'au pont avec reflet du voyageur, foret et donjon avec ennemis lisibles et etiquettes conservees.
- Limites de cette passe : la grille logique reste en 65x27 avec huit caracteres par case, les architectures ne changent pas, et la validation artistique finale appartient toujours a l'utilisateur.

## Animation du personnage et skills, 26 octobre 2026

- Demande utilisateur : des rendus professionnels, une animation parfaite du personnage, et recuperer/utiliser les meilleurs plugins et skills pour le projet.
- Skills installes depuis le depot officiel openai/skills via le skill `skill-installer` : `playwright` (automatisation navigateur et regression visuelle) et `screenshot` (captures d'ecran OS). Les skills locaux `frontend-design` (direction artistique), `web-design-guidelines` (revue d'interface) et `find-skills` (decouverte) ont guide cette passe. `plugin-management` a ete consulte : aucun plugin externe pertinent, le jeu restant 100 % local et sans dependance.
- Realise : pas eases en entree/sortie dans le jeu et le pilote, poses de marche synchronisees sur la progression du pas (plus de glissade), leger rebond vertical, respiration des PNJ immobiles, poussieres de pas pour le voyageur, et sprites de carte agrandis. `easeInOut` et `strideForStep` vivent dans `movement.mjs` et sont couverts par les tests.
- Regles inchangees : collisions, entites, dialogues, combats, quetes, artisanat, decisions, generation des donjons et schema de sauvegarde. L'animation reste inactive sous `prefers-reduced-motion` ou en pause.
- Verification : 61 tests Node.js passent, dont un nouveau test sur l'easing et la synchronisation des poses. Chrome : pilote recharge avec marche reelle et pose de marche visible, jeu recharge a Roncenoire avec sprites ennemis lisibles, capture independante via le skill `screenshot` de la fenetre Chrome affichant le pilote en mouvement.
- Limites de cette passe : cycle de marche a deux poses, pas de transition de rotation, reflets et ombres toujours simplifies, validation artistique finale a l'utilisateur.

## Facades en volume et nuit contrastée, 26 octobre 2026

- Retour utilisateur : exiger un rendu professionnel au niveau du compte Instagram de reference. Interpretation mise en oeuvre : attaquer les signaux les moins chers en premier, sans changer la grille ni les regles.
- Realise : colombages et assises de pierre sur les toits de Clairval, deux fenetres eclairees par maison avec halo, fumee de cheminee animee, contraste nocturne renforce (zones sombres assombries, halos preserves), liseres de canopees eclaires en lisiere, etincelles sur l'eau et briques alternees dans les donjons.
- Verification : 63 tests Node.js passent, dont deux nouveaux tests sur les fumees et les liseres. Chrome via l'API Playwright : pilote sans erreur console, fenetres et halos visibles, jeu recharge a Roncenoire avec foret contrastee et loups lisibles.
- Limites de cette passe : pas de parallaxe de ciel (vue du dessus), architectures des autres lieux inchangees, validation artistique finale a l'utilisateur.

## Fenetres eclairees et verification Playwright, 26 octobre 2026

- Constat : les batiments restaient le signal le plus « plat » face a la reference. Realise : deux fenetres eclairees par maison de Clairval (`#`, encre 21) avec halo lumineux propre, sans toucher aux collisions ni aux entites.
- Playwright : le CLI officiel fonctionne (`--help` OK, navigateurs Chromium deja en cache) et la session nommee a ete testee, mais le CLI exige un shell persistant qui n'existe pas dans cet environnement : chaque commande repart de zero. La verification automatisee reste donc confiee aux tests Node et aux captures (skill `screenshot`, extension navigateur quand son debogueur est attache). Prochaine etape : lancer `playwright-cli` depuis un terminal persistant pour des regressions visuelles scriptées.
- Verification : 62 tests Node.js passent, dont un nouveau test comptant les fenetres eclairees et leurs halos. Rendu textuel de controle : motifs `###` presents sur chaque facade, 13 lumieres au total.
- Limites de cette passe : pas de verification visuelle navigateur des fenetres (debogueur d'extension detache pendant la passe), architectures des autres lieux inchangees.

## Roncenoire composee et sanctuaire visible, 26 octobre 2026

- Suite demandee par l'utilisateur : continuer le projet. Constat de reprise : le rendu detaille et les silhouettes ennemies etaient deja etendus a toutes les cartes. Cette passe approfondit Roncenoire plutot que de presenter cette extension existante comme une nouveaute.
- Realise : `roncenoire-scene.mjs` applique une composition propre a la foret apres son expansion en grille fine. Dix-huit couronnes aux trois grammaires de chene, ronce et bouleau, traces de racines, litieres autour du creux des loups, fougeres, champignons, maconnerie de la loge en ruine et cercle de pierres au sanctuaire. Quatre reperes nommes et lumiere ambiante nocturne legerement relevee. Ces dessins et noms de reperes restent des propositions artistiques implementees, pas une validation finale de l'utilisateur.
- Realise : sprites de carte propres au loup et a l'ombre de Valombre, a base de contours et textures ASCII. Les autres familles ennemies gardent leurs sprites. Les grands dessins de combat existants sont conserves ; aucune nouvelle image ComfyUI generee pendant cette passe. Les petits sprites et les surfaces sont composes en code.
- Corrige : les entites de type `runes` n'avaient aucun marqueur dans le dessinateur detaille. Trois signes Y/O/*, compteur 0/3 a 3/3, puis SCEAU OBTENU utilisent maintenant les vrais `runeStep` et Sceau du moteur. Une erreur efface aussi la progression visible ; la description accessible suit cet etat et la reprise de sauvegarde.
- Corrige pendant la recette : les poussieres de marche passaient des nombres (44/46) a une fonction attendante de lignes de texte. Cela pouvait lever `r is not iterable` et interrompre le rendu. Le test de regression reproduisait bien cet echec avant correction ; le rendu recoit maintenant les caracteres virgule/point.
- Regles et compatibilite : pas de modification des collisions, tuiles, entites, trajets, quetes, combats, recompenses ou schema de sauvegarde. Le sanctuaire est une projection du moteur existant, pas une seconde enigme. Les animations d'herbe ne repeignent pas les nouveaux petits details de la composition.
- Verification : 66 tests Node.js passent. Trois tests ajoutes couvrent composition/invariance, vrais choix de runes (erreur, reussite et reprise), et dessin reel de trames de marche/poussieres et des trois etats du sanctuaire via un contexte Canvas enregistreur. Ce dernier verifie les commandes, pas l'apparence pixel par pixel.
- Chrome sur une origine de test separee `127.0.0.1:4180` : nouvelle partie, marche Clairval/Roncenoire/loup, garde et fuite, trajet au sanctuaire, mauvaise rune puis resolution, sauvegarde manuelle et rechargement en 49,9 avec Sceau conserve, passage vers l'abbaye et retour. Apres correction des poussieres, marche supplementaire sans nouvelle erreur de console. Controle tactile et bascule classique/detaillee aux profils 390x844 et 320x720 sans debordement horizontal ; largeurs CSS effectives observees 355 et 291. Les sauvegardes des autres origines n'ont pas ete touchees.
- Captures : `web/artifacts/roncenoire-review/`. Les autres navigateurs, appareils physiques et performances multiplateformes ne sont pas verifies dans cette passe. Les silhouettes, les proportions et la composition restent a evaluer visuellement avec l'utilisateur.

## Abbaye de Cendre et Gardien, 26 octobre 2026

- Suite demandee par l'utilisateur. Passe realisee : approfondir l'abbaye apres Roncenoire. Les choix de composition et la nouvelle silhouette du gardien sont des propositions artistiques implementees, sans validation finale exprimee par l'utilisateur.
- Realise : `abbey-scene.mjs` compose de grandes dalles decalees, l'allee de procession, huit piliers sculptes, les murs appareilles, trois fenetres brisees et leurs traces colorees, une chapelle au pavement circulaire et l'autel borde de laiton. Quatre reperes nommes (narthex, nef, chapelle et choeur), quatre braseros decoratifs et lumieres locales. Les decors suivent les anciens masques de collision ; les braseros n'ajoutent aucune interaction ou regle.
- Realise : silhouette propre au Gardien de Cendre sur la carte (heaume, epaulieres, cuirasse, bouclier et arme). Identification du boss depuis `ENEMIES`, y compris lorsque l'entite de carte ne repete pas le champ `boss`. Les plaques ennemies sont placees au-dessus de leur silhouette et les boss portent leur nom de famille de creature. Les autres familles gardent leurs dessins.
- Realise : l'inscription est representee par [?] et son etiquette dans le rendu detaille. L'autel affiche BRAISE GARDEE avant la victoire, puis BRAISE EMPORTEE apres la defaite du gardien. Cet etat est derive de `game.defeated`, expose aussi dans la description accessible et conserve a la reprise via les sauvegardes existantes.
- Production : compositions et petit sprite ecrits en ASCII dans le code. Les grands portraits et l'illustration de combat historique du Gardien sont conserves ; aucune nouvelle source ComfyUI ni conversion en ligne produite dans cette passe. Le pipeline confirme des futures grandes illustrations reste ComfyUI vers ASCII.
- Compatibilite : aucune modification des collisions, entites, trajets, statistiques, regles de combat, recompenses, quetes ou schema de sauvegarde. Les etats visuels de l'autel ne sont pas serialises separement.
- Verification : 69 tests Node.js passent. Trois tests supplementaires couvrent composition/invariance, parcours reel jusqu'a la victoire et restauration du Sceau/Braise, ainsi que les commandes de dessin de l'inscription, du gardien et des deux etats de l'autel. Le test d'apparence des ennemis verifie aussi le vrai gardien de `WORLD.abbey`, sans drapeau boss ajoute pour le test.
- Chrome sur l'origine de verification `127.0.0.1:4180` : reprise de la partie de Roncenoire, coffre forestier et epee equipes, passage vers l'abbaye, cache de chapelle et cotte equipee, lecture de l'inscription, marche jusqu'au gardien. Victoire en onze actions normales (Etincelle/garde/soin), retraite bien desactivee, Braise verifiee dans le sac. Sauvegarde manuelle puis rechargement/reprise en 53,14 : gardien absent et autel emporte. Aucun message d'erreur de console sur ce parcours.
- Mobile : controles tactiles avant/arriere dans la salle liberee, bascule classique/detaillee au meme emplacement et inscription toujours presente. Absence de debordement aux profils 390x844 et 320x720 ; largeurs CSS effectives observees 355 et 291. Les fenetres normales du navigateur ont ete restaurees. Captures : `web/artifacts/abbey-review/guardian-map.jpg` et `mobile-altar.jpg`.
- Limites : portraits de combat encore historiques, plateformes hors Chrome/Windows et appareils physiques non verifies, proportions et direction artistique a evaluer avec l'utilisateur.

## Correction de direction artistique : vrais outils, 26 octobre 2026

- Retour utilisateur explicite : certains assets sont mal faits ; il exige d'utiliser de vrais outils et cite `https://imagetoascii.app/`. Ne pas continuer a presenter des silhouettes dessinees a la main dans le code comme la reponse a cette demande. Les autres assets manuels restent des prototypes a reprendre. Le flux confirme demeure ComfyUI local pour l'image source, puis conversion reelle sur le site Image to ASCII.
- Premier remplacement realise : Gardien de Cendre. Source 768x768 generee dans ComfyUI avec FLUX.2 Klein 4B FP8, style carved, graine 526. Deux conversions effectuees dans Chrome sur le vrai site, puis exports HTML recuperes : portrait 100x50 et sprite de carte 60x30, Classic 10, Invert desactive, Color active. Les deux grilles sont des exports du site, pas des reconstructions manuelles ou des conversions locales presentees comme le site.
- Provenance : `web/artifacts/image-ascii-tests/sentinel-1793031832606/` contient source PNG, workflow, rapport et exports HTML/TXT/JSON `website-large` et `website-map`. Selection dans `sources.json`, provenance source et conversion dans `provenance.json`. Les donnees colorees autonomes sont dans `illustrations.mjs`, entree `cinder-guardian` et sa variante `map`. Les couleurs recoivent l'ajustement gamma 0,62 deja utilise pour les huit autres illustrations ; les caracteres ne changent pas.
- Integre : l'ancien petit dessin manuel du Gardien est retire de `pilot-enemies.mjs` et remplace par la grille 60x30 du site. `converted-map-art.mjs` conserve chaque caractere et couleur, calcule seulement l'ancrage aux pieds, puis le dessinateur partage met les glyphes en cache a l'echelle de la carte. Le vrai ennemi `sentinel` selectionne le portrait `cinder-guardian` en combat. Les autres ennemis utilisant encore l'ancien portrait generique `sentinel` restent distincts et n'ont pas ete remplaces par erreur.
- Comparaison : `web/tools/review-guardian.mjs` produit `web/artifacts/guardian-review/index.html` : image source, export de combat, export de carte et apercu fixe avec le vrai `PilotCanvas`. Cette page a ete inspectee dans Chrome et montrait la silhouette convertie dans le choeur. Un ajustement final regroupe le nom du boss et la mention de la Braise pour eviter leur superposition ; cet ajustement n'a pas ete reverifie visuellement ensuite.
- Verification locale : 70 tests passent, dont conservation exacte de la grille et des couleurs de carte, provenance commune des deux formats, selection du nouveau portrait par le moteur de combat, dessin des trames et anciens parcours. Il s'agit d'une premiere selection pour evaluation artistique, pas d'une approbation utilisateur du resultat.
- Limite navigateur : la tentative suivante d'ouvrir/importer une partie de demonstration sur `127.0.0.1:4182` a ete rejetee par le controle automatique d'autorisation, qui indiquait une limite d'usage atteinte. Aucune validation visuelle du nouveau portrait dans le panneau de combat n'est donc revendiquee. Aucun contournement du controle n'a ete tente ; seules les verifications locales ont continue. Le script de comparaison peut produire une sauvegarde de test atteinte par les vraies regles, mais son import navigateur n'a pas ete execute.
- ComfyUI : le premier calcul a echoue a enregistrer dans `D:\ComfyUI\output` (dossier protege). Le serveur lance pour cette tache a ete arrete, puis relance avec sorties, temporaire et utilisateur dans `web/artifacts/comfy-runtime/`, sans custom nodes ; aucun modele telecharge ni configuration permanente modifiee. La seconde generation a reussi en environ 36 secondes apres demarrage. Les assets generes sont uniquement des intermediaires de production ; le jeu conserve son rendu ASCII.

## Portraits du voyageur, d'Orren et de Lys via les vrais outils, 26 octobre 2026

- Suite demandee par l'utilisateur. L'acces a Image to ASCII a fonctionne pour cette nouvelle passe ; cela ne constitue pas une verification retroactive du combat du Gardien qui avait ete bloque. Passe realisee : remplacer trois portraits manuels, tout en conservant les silhouettes animees provisoires jusqu'a la production de poses coherentes.
- Sources ComfyUI locales, memes poids installes et style carved : `traveler` graine 627 (capuche bleue, col et bandouliere), `smith` graine 628 (barbe rousse, tablier et marteau), `healer` graine 629 (deux tresses, fiole et feuilles). Ces details d'apparence sont des propositions artistiques, pas des choix de personnalisation confirmes par l'utilisateur. Aucun choix de classe ajoute.
- Exports reels Image to ASCII dans Chrome, Classic 10, Invert desactive et Color active : voyageur 100x42, Orren et Lys 120x50. Fichiers HTML/TXT/JSON, PNG source, workflow et rapport conserves dans `web/artifacts/image-ascii-tests/traveler-1793048999673/`, `smith-1793048996829/` et `healer-1793049003976/`. Selection dans `sources.json`, provenance dans `provenance.json`, donnees autonomes dans `illustrations.mjs` sous les identifiants `hero`, `smith` et `healer`. Douze sources ComfyUI selectionnees au total ; les douze prototypes regionaux manuels restent distincts.
- Integre : portrait du voyageur dans la fiche laterale et dans le volet repliable Portrait du voyageur de l'inventaire, accessible aussi sur mobile. Les dialogues et suivis d'Orren et de Lys chargent leurs nouvelles illustrations via leurs identifiants existants. Tailles ajustees sur bureau pour voir le dessin entier avec les choix du dialogue. Les fragments DOM des portraits sont clones depuis un cache borne a 48 variantes pour eviter de reconstruire les grilles de couleurs a chaque pas.
- Corrige pendant la recette : a la plus petite largeur, le titre du dialogue de Lys poussait le bouton Fermer hors du panneau. L'en-tete peut maintenant passer sur plusieurs lignes, sans debordement horizontal. Ce changement concerne les panneaux et ne modifie pas les regles.
- Verification : 71 tests Node.js passent, dont un nouveau test de conservation de l'identite des portraits lors d'un achat ou d'une acceptation de quete. Chrome sur l'origine de test existante `127.0.0.1:4180` : nouvelle partie, fiche laterale du voyageur, marche vers Orren, dialogue, marche vers Lys et acceptation de sa quete avec le portrait conserve, rechargement et reprise. La sauvegarde automatique de cette partie de test a ete remplacee par la nouvelle partie ; la sauvegarde manuelle et les autres origines n'ont pas ete effacees.
- Mobile : Lys et volet du voyageur verifies aux profils 390x844 et 320x720, largeurs CSS effectives observees 355 et 291. Aucun debordement horizontal de page, de portrait ou de dialogue apres correction de l'en-tete ; aucune erreur de console sur le parcours. Les dimensions normales du navigateur ont ete restaurees.
- Captures : `web/artifacts/character-portraits/orren-dialog.jpg`, `lys-dialog.jpg`, `mobile-lys.jpg`, `mobile-traveler.jpg`. Comparaison sources/exports dans la galerie ASCII existante. Les sprites de carte de ces trois personnages restent manuels et les animations ne sont pas presentees comme issues de ces portraits. Validation artistique finale et autres plateformes a poursuivre.

## Pipeline low-poly anime, 31 octobre 2026

- Precision confirmee par l'utilisateur : les petits assets animes doivent d'abord etre construits comme des visuels top-down 2D/3D, avec une vue isometrique ou top-down, puis convertis en ASCII. Les sources peuvent etre des assets low-poly libres ou des modeles generes localement. L'ASCII reste le rendu final du jeu.
- Realise : manifeste `web/assets/lowpoly/assets.json`, generateur Blender `web/tools/lowpoly/render_sprite_sheet.py`, wrapper `web/tools/render-lowpoly-sprites.mjs` et atelier local `web/tools/convert-lowpoly-preview.mjs`. La documentation reproductible est dans `docs/LOWPOLY_TO_ASCII.md`.
- Realise : premier modele low-poly procedural du voyageur avec quatre orientations et trois poses. La camera orthographique reste fixe a 58 degrees ; chaque cadre mesure 240x160 avant assemblage en planche de 720x160. Le rendu du 31 octobre utilise Blender 5.2.1 et produit des donnees de provenance avec hashes.
- Realise : quatre conversions locales en 180x40, soit trois cadres de 60x40, et une page de revue source/ASCII. Le cadrage, la marge et la separation des trois poses ont ete verifies. Cette conversion Pillow est explicitement un controle local, pas un export du site Image to ASCII.
- Limite : aucune planche low-poly n'a encore ete importee dans Image to ASCII et aucun sprite livre n'a ete remplace. L'acces navigateur automatise etait indisponible et le CLI Playwright tente via `npx` est reste bloque sans reponse reseau. Les poses actuelles de `actor-poses.mjs` restent donc les assets jouables.
- Verification : 77 tests Node.js passent, dont les controles du manifeste low-poly, du format quatre directions x trois poses, de la camera top-down, de la commande Blender et de la separation source raster/ASCII. Le pipeline Blender et Python/Pillow ne fait pas partie des dependances du jeu.
- A suivre : convertir les quatre planches sur Image to ASCII en Detail 180, Dense, Invert desactive et Color active ; verifier visuellement les quatre orientations animees ; consigner les exports ; remplacer les poses seulement apres validation. Ajouter ensuite l'import direct de modeles GLB/OBJ libres et etendre la methode aux habitants et creatures.

## Reprise et clarification des poses, 31 octobre 2026

- Le jeu local a ete relance sur `127.0.0.1:4173` et son accueil ouvert dans Chrome. Les 77 tests Node.js passent lors de cette reprise.
- Clarification : le voyageur jouable utilise deja douze poses ASCII issues de quatre planches ComfyUI converties sur Image to ASCII, selectionnees pour le prototype avant la chaine low-poly. Les sources et controles figurent dans `web/assets/ascii/actor-sources.json`, `web/assets/ascii/actor-provenance.json` et `web/tests/pilot-actors.test.mjs`.
- Ces poses deja integrees ne proviennent pas du nouveau modele Blender low-poly. Les quatre planches low-poly restent des intermediaires a convertir et a comparer ; aucune substitution ni validation artistique n'a ete faite pendant cette reprise.

## Conversions low-poly reelles, 31 octobre 2026

- Apres accord de l'utilisateur, quatre planches Blender ont ete chargees dans Image to ASCII et exportees en HTML, Detail 240, Dense, Invert desactive et Color active. Les grilles mesurees font 240 x 27, soit trois poses de 80 x 27 par direction.
- Les fichiers HTML, TXT et JSON ainsi que `provenance.json` et la revue animee sont dans `web/artifacts/lowpoly-poses/traveler-review/website-20261031/`, dossier ignore par Git. `node web/tools/review-lowpoly-site.mjs` verifie dimensions, ASCII, couleurs, hash source et distinction des poses, puis regenere la revue.
- Un premier essai a etire les PNG pour obtenir davantage de lignes : il deformait les proportions et a ete ecarte. Les quatre exports retenus pour la revue utilisent les sources Blender originales, sans deformation. L'apercu eclaircit les couleurs avec le gamma 0,45 du voyageur existant, sans modifier les exports.
- Retour utilisateur : exiger un ASCII de bonne qualite et detaille, pas grossier. La revue montre que le personnage reste petit et peu contraste ; ces essais ne prouvent pas encore une qualite suffisante. Aucun remplacement des sprites jouables ni validation artistique finale.

## Cadrage et eclairage du voyageur low-poly, 31 octobre 2026

- A la demande de l'utilisateur, variante Blender plus rapprochee et mieux eclairee, sans changer le modele, la vue top-down ou la variante historique. Reglages reproductibles dans `web/assets/lowpoly/traveler-detailed.json` ; le generateur accepte ces reglages d'eclairage et les consigne dans son rapport.
- Le premier cadrage coupait les pieds ; il a ete ecarte. La variante v2 conserve une marge d'au moins huit pixels pour les douze poses mesurees sur les quatre planches 720 x 160.
- Les quatre PNG v2 ont ete convertis sur Image to ASCII en Dense, Detail 240, couleur activee et inversion desactivee. Quatre grilles de 240 x 27 (poses de 80 x 27), couleurs, hashes et poses distinctes controles ; les couleurs exportees correspondent a l'orientation de chaque source.
- Revue animee et sources dans `web/artifacts/lowpoly-poses/traveler-detailed-v2-20261031/website/`, dossier ignore par Git. Le cadrage et l'eclairage sont ameliores, mais la qualite artistique et l'apparence dans le jeu restent a valider ; aucun sprite jouable n'a ete remplace.

## Proportions du voyageur et atelier de comparaison, 31 octobre 2026

- Decision confirmee : l'utilisateur prefere les proportions du voyageur actuellement jouable. Elles servent de reference pour les futurs essais ; le sprite existant reste en jeu et aucun remplacement n'est approuve.
- Essai non valide : `web/assets/lowpoly/traveler-proportions.json` affine la silhouette Blender. Les quatre planches ont ete converties sur Image to ASCII, Dense, Detail 240, couleur activee et inversion desactivee. Chaque export fait 240 x 27 cellules, soit trois poses de 80 x 27. Ce sont des exports du site, pas une conversion locale presentee comme telle.
- Les candidats autonomes `web/assets/ascii/candidates/traveler-lowpoly-20261031.json` et `traveler-proportions-20261031.json` restent marques en attente et non selectionnes pour le jeu. Les images et exports originaux sont sous `web/artifacts/lowpoly-poses/`, dossier ignore par Git.
- L'atelier `web/traveler-review.html` compare les deux silhouettes sur la carte reelle avec le rendu du jeu, sans lire ni modifier de sauvegarde. Il aligne les ancrages des poses dans la comparaison uniquement. La nouvelle proposition est plus elancee, mais ses proportions et sa lisibilite ne sont pas identiques a l'original ; les bandes et details a la taille de jeu restent a ameliorer.
- Verification : 84 tests Node.js passent. Dans Chrome, les quatre directions, la marche, les trois tailles et le changement jour/crepuscule de l'atelier ont ete actionnes ; aucune erreur de console relevee. Cette verification ne constitue pas une validation artistique ni un test de toutes les plateformes.

## Stabilisation du voyageur existant, 31 octobre 2026

- Suite a la preference pour le voyageur actuel, ses grilles, couleurs, proportions et echelle sont conservees. Les trois poses partageant une meme planche utilisent maintenant le meme ancrage vertical par direction : auparavant, les poses de marche de profil etaient ancrees une cellule plus haut que la pose immobile, ce qui decalait la silhouette entiere au changement de pose.
- Cette correction de rendu ne genere aucun dessin, ne remplace aucun sprite et ne modifie ni collisions, ni regles, ni format de sauvegarde. Elle ne suffit pas a garantir une animation parfaite ou une lisibilite finale.
- Verification : 85 tests Node.js passent ; un test compare les caracteres, couleurs, echelle et ancrages aux poses converties originales dans les quatre directions. Chrome : reprise de la partie de test separee sur le port 4186 et un pas a gauche puis a droite, retour en 29,19, sans erreur console. La sauvegarde automatique de cette origine de test a ete actualisee ; celle du port 4173 n'a pas ete touchee. Le mouvement complet n'a pas fait l'objet d'une analyse image par image.

## Lisibilite des personnages sur la carte, 31 octobre 2026

- Realise : le dessinateur eclaircit legerement les couleurs de premier plan du voyageur et des habitants pour mieux distinguer leurs petits caracteres. L'ajustement de gamma 0,78 est applique uniquement lors de la creation du cache de rendu ; les palettes source, caracteres, tailles, proportions et fonds restent inchanges. Le Gardien et les autres ennemis ne sont pas concernes par cet ajustement.
- Realise : les noms des habitants choisissent un cote visible et sont maintenus dans les limites horizontales de la camera. Dans le cas observe a Clairval, le nom du musicien, auparavant coupe au bord droit, est entierement visible a gauche du personnage. Les noms tres longs peuvent toutefois depasser l'espace disponible sur les tres petites vues.
- Verification : 87 tests Node.js passent, notamment sur la conservation des palettes et le placement des etiquettes. Chrome sur la partie de test isolee du port 4186 : vues de jour et de crepuscule a Clairval, zoom rapproche, un deplacement de profil et pause de l'animation, sans erreur console. La sauvegarde automatique de cette origine de test a ete actualisee ; celle du port 4173 n'a pas ete touchee.
- Limites : aucun nouvel asset n'a ete produit et cette passe ne constitue pas une validation artistique ou un controle de toutes les cartes, de tous les zooms ni des appareils physiques. Les ennemis et la lisibilite des details minuscules restent a examiner.

## Poses immobiles et marche, 31 octobre 2026

- Retour confirme : les poses idle et marche doivent etre correctes. L'inspection des quatre planches ComfyUI actuellement utilisees montre que la premiere image n'est pas une vraie pose debout neutre dans toutes les directions, et que certaines poses de marche sont tres similaires ; les accessoires et l'arme changent aussi entre certaines vues. Trois images distinctes et un test ASCII ne prouvent donc pas une marche anatomiquement correcte. Ces limites restent ouvertes ; ne pas declarer les dessins valides.
- Correction du lecteur : un deplacement d'une case utilise maintenant une seule variante de marche, puis revient a la premiere image actuelle ; la variante alterne au pas reussi suivant. La selection utilise le temps brut du deplacement pour ne pas disparaitre au milieu du pas a cause de l'interpolation. Un simple rafraichissement ne change pas de pose ; une teleportation ou un changement de scene remet le cycle a zero. La scene pilote suit le meme principe.
- Animation en pause, mouvement reduit ou carte en pause : la carte revient directement a la position et la premiere image actuelles. Les grilles, couleurs sources, proportions, collisions et sauvegardes ne sont pas modifiees. La premiere image reste une solution provisoire, pas une veritable pose idle certifiee.
- Verification : 90 tests Node.js passent, dont l'alternance sur de vrais deplacements, l'arret, les modes de pause et les poses selectionnees par le dessinateur. Chrome sur le pilote sans sauvegarde : un deplacement dans chaque direction ; sur le jeu de test du port 4186 : un pas a gauche puis a droite, sans erreur console. La sauvegarde automatique de cette origine de test a ete actualisee ; celle du port 4173 n'a pas ete touchee. La qualite visuelle du cycle n'a pas ete verifiee image par image.
- A faire : produire puis verifier visuellement des poses neutres et deux pas vraiment distincts et coherents pour les quatre directions, en respectant les proportions du voyageur actuel et le pipeline convenu. Ne remplacer les assets qu'apres comparaison ; le correctif de lecture ne cree pas les poses manquantes.

## Batch poses experimentales ComfyUI, 31 octobre 2026 (soir)

- Produit en local avec ComfyUI (flux-2-klein-9b-Q4_K_S.gguf + qwen_3_8b_fp8mixed, 4 steps, Euler, CFG 1) : 4 poses neutres `idle-clean-{down,right,up,left}` (731/742/743/750/751) puis 8 pas `walk-left/right-{down,right,up,left}` (752-759) conditionnes sur les neutres nettoyees, consigne anti-epee explicite. Chaque PNG fait 384x512, silhouettes mesurees 114-255 px de large / 432-483 px de haut, pieds presents des deux cotes.
- Controle automatique (PIL/numpy) : les 3 poses de chaque direction sont distinctes (diff moyenne 7,8 a 17,0/255) et les deux pas different entre eux (10,6 a 15,7). Cela ne prouve ni l'anatomie ni l'absence d'epee en main : la revue visuelle par l'utilisateur reste requise.
- Revue : `web/artifacts/traveler-poses-experiment-20261031/review.html` (12 PNG + rapports/workflow par pose). Apercu local Pillow `ascii-60.html` fourni a titre de controle de lisibilite uniquement, jamais comme export du site.
- Pipeline respecte : aucune de ces 12 images n'est integree au jeu, aucune conversion Image to ASCII effectuee sur ce batch, aucun asset jouable remplace. Prochaine etape : validation visuelle utilisateur, puis conversion reelle des planches retenues sur Image to ASCII (Detail/Dense/Couleur), import via `import-ascii-html.py`, candidat `pending` + comparaison sur carte, et seulement ensuite remplacement.

## Poses source validees puis converties, 31 octobre 2026

- L'utilisateur a inspecte `web/artifacts/traveler-poses-experiment-20261031/review.html` et repondu que le batch etait bon. Cette validation porte sur les 12 sources raster et autorise leur conversion, pas encore sur les grilles ASCII finales.
- Les 12 PNG ont ete charges separement sur Image to ASCII, en Detail 60, Dense, Invert desactive et Color active. Les 12 exports HTML ont ete importes avec `web/tools/import-ascii-html.py` : chaque grille fait 60 x 40 cellules, avec ses caracteres et couleurs d'origine.
- `web/tools/build-traveler-pose-candidate.mjs` empaquette les exports dans `web/assets/ascii/candidates/traveler-poses-20261031.json`. Le candidat conserve les hashes des 12 PNG et HTML, utilise un gamma de 0,45 et une quantification par pas de 17, et reste `approval: pending`, `selectedForGame: false`, `convertedVisualReview: pending`.
- L'atelier `web/traveler-review.html` charge ce candidat, compare le voyageur actuel aux nouvelles poses sur la vraie carte et affiche les 12 grilles coloriees dans un volet repliable. Les images raster et exports HTML sont dans `web/artifacts/traveler-poses-experiment-20261031/`, ignore par Git.
- Verification : 91 tests Node.js passent, dont les dimensions 60 x 40, les 12 grilles et hashes distincts, les palettes valides, les poses distinctes et les ancrages communs. Dans Chrome, le volet affiche 12 figures colorees ; les quatre directions, la marche et les trois tailles ont ete actionnees sans erreur console.
- Limites : l'aspect artistique des grilles ASCII sur la carte n'est pas encore valide par l'utilisateur. Aucun sprite jouable n'a ete remplace. Si le candidat est accepte, l'integration devra encore verifier les quatre directions dans le jeu principal, les sauvegardes, le mouvement reduit et les petites largeurs.

## Fluidite de la marche, 31 octobre 2026

- Retour utilisateur : la marche n'etait ni naturelle ni fluide, puis apres une premiere correction, elle etait meilleure mais pas parfaite. Constat dans le code : chaque case etait parcourue en 100 ms avec un ease-in/ease-out complet, donc un arret a chaque limite de case. Surtout, le jeu dependait de la repetition clavier du navigateur, qui attend souvent environ une demi-seconde avant son premier evenement repete. Une touche maintenue ne produisait alors qu'un seul pas au lieu d'une marche continue.
- Realise : le jeu possede maintenant sa propre boucle de repetition des touches. La direction maintenue est reevaluee toutes les 240 ms, sans attendre la repetition du navigateur. Une case se parcourt en 250 ms avec une interpolation lineaire ; le cycle alterne uniquement contact gauche et contact droit toutes les 240 ms. La pose neutre n'est plus intercalee pendant la marche et n'est utilisee qu'a l'arret.
- Realise : le cycle reste continu entre deux cases avec une tolerance de 360 ms. Un changement de scene, une perte de focus, un passage en arriere-plan ou un arret arretent la boucle clavier et remettent le cycle a zero. La repetition tactile utilise la meme cadence. Le pilote et l'atelier de comparaison suivent le meme rythme. Le balancement vertical reste reduit a 0,025 cellule.
- Verification : 92 tests Node.js passent. Chrome sur l'origine de test 4186 : reprise de la partie, puis maintien de la fleche gauche pendant 1,25 seconde. Le voyageur a avance de six cases, de la colonne 23 a la colonne 17, au lieu d'une seule avant la boucle interne, sans erreur console. Ce test confirme la continuite du maintien ; il ne mesure pas la qualite image par image. L'atelier a aussi ete recharge et sa marche lancee sans erreur.
- Limites : l'appreciation visuelle finale reste a l'utilisateur. La fluidite sur un appareil lent, le rendu a 60 Hz et les changements de direction pendant un maintien n'ont pas ete mesures image par image. Aucun sprite jouable n'a ete remplace par le candidat.

## Asset reel anime pour le voyageur, 31 octobre 2026

- Demande utilisateur : recuperer de vrais assets via Unity Asset Store ou une autre plateforme, car les corrections de timing ne suffisent pas a rendre la marche naturelle.
- Realise : telechargement du pack **Blocky Characters 2.0** de Kenney depuis `https://kenney.nl/assets/blocky-characters`, sous licence **CC0 1.0**. Le personnage `character-a.glb`, sa licence et les informations de source sont conserves dans `web/assets/real-assets/kenney-blocky-characters/`. Le GLB reste une source de production, pas un asset charge par le jeu.
- Realise : `web/tools/lowpoly/render_glb_actor.py` importe le GLB anime dans Blender, active les actions `idle` et `walk`, rend quatre directions avec une camera orthographique elevee et produit une frame de repos plus huit frames de marche par direction, soit 36 rendus 384 x 512. `web/tools/lowpoly/compose_actor_grid.py` assemble chaque direction en une planche 1152 x 1536.
- Realise : les quatre planches ont ete converties sur le vrai site Image to ASCII en Detail 180, Dense, Invert desactive et Color active. Chaque grille fait 180 x 120 et se divise en neuf cellules 60 x 40. `web/tools/build-real-asset-candidate.mjs` construit `web/assets/ascii/candidates/traveler-kenney-20261031.json` avec les hashes, la licence, les frames Blender d'origine et neuf poses par direction.
- Comparaison : `web/traveler-review.html` charge ce candidat et permet de comparer le voyageur actuel au modele 3D dans les quatre directions, avec marche et trois tailles. La source raster est visible dans `web/artifacts/real-assets/blocky-characters/traveler-a-20261031/review.html`, dossier ignore par Git.
- Verification : 95 tests Node.js passent, dont l'egalite du hash du GLB conserve avec la provenance, les quatre planches 180 x 120, les 36 cellules 60 x 40, les ancrages, la licence et les neuf frames par direction. Chrome : la page de comparaison charge 36 apercus ASCII ; les quatre directions et la marche ont ete actionnees. Le candidat reste `pending`, `selectedForGame: false` ; aucun sprite jouable n'a ete remplace.
- Limites : le style blocky de Kenney est plus simple et plus trapu que le voyageur existant. Il resout la coherence et le nombre de frames, pas encore la direction artistique finale. L'utilisateur doit valider ou refuser ce candidat. Le pack source complet reste sous `web/artifacts/real-assets/blocky-characters/`, ignore par Git ; seul le personnage choisi et sa licence sont conserves dans les assets suivis.

## Retour utilisateur sur l'asset blocky et source Quaternius, 31 octobre 2026

- Decision utilisateur : le candidat Kenney Blocky Characters est rejete. L'utilisateur le compare a un personnage Minecraft et le juge inadapte au voyageur. Le candidat `traveler-kenney-20261031.json` est marque `rejected-by-user-2026-10-31` et ne doit plus etre presente comme la direction du personnage.
- Nouvelle source reelle : **RPG Character Pack** de Quaternius, modele humain articule `Animated Human`, licence **CC0 1.0**. La page officielle est `https://quaternius.com/packs/rpgcharacters.html`. Son dossier Google Drive etait temporairement bloque par un quota ; les fichiers exacts ont ete recuperes depuis le miroir GitHub public `beep2bleep/FreeAssetsByKenneyNLandQuaternius`, avec la licence CC0 copiee.
- Fichiers suivis : `web/assets/real-assets/quaternius-rpg-characters/Animated Human.fbx`, `ClothedLightSkin.png`, `License.txt` et `SOURCE.md`. Le modele contient les actions nommees `Idle`, `Walk`, `Run` et d'autres animations ; le rendu utilise `Idle` et `Walk`. Le personnage mesure environ 5,25 unites de haut, contre 2,7 pour le modele blocky.
- Realise : le rendu directionnel generique importe maintenant GLB ou FBX, choisit les actions par nom, utilise une texture externe si necessaire et calcule la cible de camera depuis les limites du modele. Le rendu Quaternius produit 36 images 384 x 512 : une pose de repos et huit frames de marche dans quatre directions. Les frames de `Walk` sont echantillonnees aux frames 1, 4, 7, 10, 13, 16, 19 et 22.
- Conversion : les quatre planches 1152 x 1536 ont ete converties sur Image to ASCII en Detail 180, Dense, Invert desactive et Color active. Chaque grille 180 x 120 est divisee en neuf cellules 60 x 40. `web/tools/build-real-asset-candidate.mjs` accepte maintenant une metadata de source et genere `web/assets/ascii/candidates/traveler-quaternius-20261031.json`.
- Comparaison : `web/traveler-review.html` charge desormais le candidat Quaternius. La source raster est visible dans `web/artifacts/real-assets/quaternius/man-render-20261031/review.html`. Les deux pages sont independantes des sauvegardes.
- Verification : 97 tests Node.js passent. Ils couvrent le hash du FBX suivi, le hash de sa texture, la licence CC0, les quatre planches, les 36 cellules, les neuf frames distinctes par direction et les ancrages. Chrome : 36 apercus charges, marche et quatre directions actionnees sans erreur console ; la console d'un nouvel onglet est vide apres le chargement.
- Limites : l'utilisateur n'a pas encore valide le rendu Quaternius. Le modele reste un humain low-poly generique, pas encore une transposition exacte de la capuche, de la cape et des proportions du voyageur actuel. Aucun sprite jouable n'est remplace. Si ce candidat est refuse, la prochaine etape devra etre un pack plus proche de la silhouette souhaitee ou une adaptation du modele 3D, pas une nouvelle correction cosmetique du blocky.

## Capuche et cape ajoutees au modele Quaternius, 31 octobre 2026

- Question utilisateur : peut-on modifier les images une par une pour ajouter la capuche et la cape ? Reponse retenue : modifier le maillage 3D est plus coherent, car les accessoires suivent alors automatiquement le squelette et les 36 frames sans retouche manuelle repetitive.
- Realise : `web/tools/lowpoly/render_glb_actor.py` accepte un outfit procedural. Une capuche basse ouverte sur le visage est ponderee sur l'os `Head`, une cape facetee et son liseré sur `Spine2`, avec une agrafe de cuivre. Les couleurs sont `#244554`, `#416b82` et `#bd7547`. Aucun asset supplementaire n'est charge par le jeu.
- Corrige : le modele Quaternius regarde vers +X. Le rendu applique maintenant un decalage de direction de 270 degres. Le premier candidat Quaternius, rendu sans ce decalage, est marque `superseded-by-outfit-20261031` ; ses directions ne doivent pas servir de reference.
- Realise : 36 nouvelles frames 384 x 512 avec la tenue, quatre planches 1152 x 1536, puis conversion reelle Image to ASCII en Detail 180, Dense, Invert desactive et Color active. Chaque grille 180 x 120 est divisee en neuf frames 60 x 40. Le candidat `web/assets/ascii/candidates/traveler-quaternius-outfit-20261031.json` reste `pending` et `selectedForGame: false`.
- Comparaison : `web/traveler-review.html` charge ce candidat. La revue source est dans `web/artifacts/real-assets/quaternius/man-outfit-20261031/review.html`. La page de l'essai sans tenue redirige vers cette revue pour eviter de presenter des directions incorrectes.
- Verification : 98 tests Node.js passent, dont la provenance de l'outfit, le decalage de 270 degres, les neuf frames distinctes et les ancrages. Chrome et navigateur integre : 36 apercus charges, marche, quatre directions et tailles actionnees sans erreur console.
- Limites : la cape est un maillage low-poly rigide pondere au haut du dos, sans simulation de tissu. Son mouvement est donc coherent avec le torse mais moins souple qu'une cape animee par plusieurs os. La silhouette et le rendu ASCII doivent encore etre valides par l'utilisateur. Le voyageur actuel reste le sprite jouable.

## Recherche Glyph, 1er novembre 2026

- L'utilisateur a demande d'examiner les comptes Instagram d'Ansenjeo et d'ASCII Realms, le skill `ascii-shader-tsx` et d'autres pistes, puis a laisse Codex prendre les decisions et effectuer des essais. Les comptes et leurs commentaires n'ont pas pu etre examines exhaustivement : ne pas presenter comme verifiee l'affirmation sur le moteur d'ASCII Realms.
- Essai realise : les fonctions de Glyph ont converti les 36 images Quaternius existantes en quatre variantes, comparees aux exports reels Image to ASCII dans une page animee. Details, commits, protocole, observations et limites : `docs/ASCII_GLYPH_COMPARISON.md`.
- Decision de travail : conserver le pipeline Image to ASCII actuel, sans remplacer le voyageur jouable. Aux reglages testes, Floyd-Steinberg ne fournit que deux caracteres et le dense eclairci produit aussi des caracteres noirs en fond ; l'outil et d'autres reglages restent des pistes, pas une superiorite ou une inferiorite generale prouvee. 98 tests passent ; direction droite et pause de la page de revue ont ete verifiees dans Chromium.

## Reprise du voyageur, 1er novembre 2026

- Retour utilisateur : la capuche et la cape sont mal placees sur certaines frames. La revue des PNG du 31 octobre revele aussi que les directions etiquetees etaient decalees. Les affirmations precedentes sur le bon decalage de 270 degres etaient fausses ; les anciens candidats Quaternius sont des archives a ne pas prendre comme references de direction ou d'accessoires.
- Le generateur rattache maintenant capuche, cape et agrafe au pivot commun, en plus du squelette. La capuche est refermee en haut ; la cape est raccourcie. Le rendu utilise le decalage 0 et une pose de repos experimentale interpolee entre deux phases de marche. 36 PNG et quatre planches sont produits sous `web/artifacts/real-assets/quaternius/man-fixed-final-20261101/`, avec une revue animee `review.html`. Voir `docs/LOWPOLY_TO_ASCII.md`.
- Verification realisee : 36 images et hashes verifies, controles pause et image suivante dans Chromium ; un test Blender controle les accessoires sur huit phases et quatre orientations ; 98 tests Node passent. Ces controles ne prouvent pas l'absence de collision du tissu, et la cape reste rigide.
- A ce stade, les nouveaux PNG n'etaient pas convertis. Le controle automatique a bloque la selection d'une image pour Image to ASCII comme possible divulgation d'un fichier prive ; la demande suivante a prefere une conversion locale. Le rendu ASCII final et les proportions doivent toujours etre examines sur la carte.

## Skill de conversion locale, 1er novembre 2026

- Nouvelle demande utilisateur : configurer ou installer un skill pour convertir en ASCII localement. Cette demande ouvre une voie de conversion hors ligne ; elle ne valide pas automatiquement la qualite d'un convertisseur ni le remplacement du sprite jouable. Les exports du site restent une reference historique, pas une etape obligatoire pour cet essai local.
- Realise : skill `ascii-local` installe dans `C:/Users/tomta/.codex/skills/ascii-local`, avec copie maintenue dans `web/tools/skills/ascii-local/`. Il utilise les modules originaux de Glyph (licence MIT incluse), Node 24 et Python/Pillow, sans envoi de fichiers. Il preserve les caracteres ASCII, couleurs RGB, couvertures et hashes source ; sa conversion des fonds noirs est explicite car elle peut supprimer des details sombres.
- La version installee a converti les 36 PNG corriges en 60 x 40 dans `web/artifacts/ascii-local-installed-20261101/` (ignore par Git). Apercu anime `review.html`. Il s'agit d'un essai local, pas d'un export Image to ASCII ni d'un asset de jeu integre. Il reste a comparer les proportions, la lisibilite et les ancrages a la taille de la carte.
- Verification : skill valide, test de conversion sur pixels transparents/opaques, couleurs, ASCII, hashes, fond noir et protection des sorties existantes ; 36 poses converties ; apercu controle dans Chromium ; 98 tests Node du jeu passent. Le personnage du jeu n'a pas ete change.

## Detail de la conversion locale, 1er novembre 2026

- Retour utilisateur : la transformation est plutot satisfaisante mais manque de details. Les memes 36 PNG corriges ont ete convertis localement en 60 x 40, 90 x 60 et 120 x 80, ainsi qu'en 60 x 40 avec contraste et trame Bayer legere. Le candidat 90 x 60, ses couleurs, sa couverture et sa provenance sont conserves dans `web/assets/ascii/candidates/traveler-local-detail-90-20261101.json` ; il reste en attente et n'est pas selectionne pour le jeu.
- Realise : `web/ascii-detail-review.html` compare le voyageur actuel aux essais dans le decor de Clairval, avec quatre directions, marche, jour/nuit, taille ajustable et vue agrandie. L'adaptateur conserve la couverture de chaque cellule et le rendu des personnages l'applique sans modifier les sprites qui n'en ont pas. Les autres variantes sont des artefacts locaux ignores par Git. Reproduction et limites : `docs/ASCII_DETAIL_EXPERIMENT.md`.
- Observation : a taille physique egale sur la carte, 120 x 80 apporte peu de detail discernable par rapport a une grille moins dense ; agrandir le personnage aide, mais change ses proportions a l'ecran et peut provoquer des chevauchements. Le reglage 90 x 60 a 125 % est une proposition pour la comparaison, pas une validation artistique. La source et la cape rigide limitent aussi les details disponibles.
- Verification : 101 tests Node passent, y compris les 36 frames, les hashes, l'ancrage, les couleurs et la couverture. Dans Chromium, les variantes, directions, marche et tailles ont ete essayees sans erreur de console. Aucun remplacement du voyageur jouable ni validation sur appareil mobile physique.

## Animation de repos du voyageur, 1er novembre 2026

- Retour utilisateur : le rendu presente convient et il demande maintenant une animation idle. L'accord porte sur le rendu presente dans l'atelier ; l'animation de repos elle-meme reste a examiner en mouvement. Le sprite jouable historique n'a pas ete remplace.
- Realise : huit phases de respiration sur 3,2 secondes, dans quatre directions. La pose de base est celle du candidat 90 x 60 : le haut du corps et la tete bougent legerement autour de leur position neutre, les jambes restent fixes. La cape et la capuche suivent leurs os comme dans les precedents rendus ; aucune simulation de tissu n'est ajoutee. Les 32 rendus Blender ont ete convertis localement avec les memes reglages et empaquetes dans `web/assets/ascii/candidates/traveler-local-idle-90-20261101.json`.
- Dans `web/ascii-detail-review.html`, le candidat 90 x 60 respire au repos et utilise les poses de marche quand celle-ci est lancee. Un ancrage commun lie les 17 poses de chaque direction ; la premiere pose de repos est identique a celle de la marche. Un bouton met le repos en pause ; il est initialement immobile si le navigateur demande une reduction des mouvements.
- Verification : 102 tests Node passent ; 32 hashes source, quatre directions, caracteres, couleurs, couverture, pose initiale et ancrages sont verifies. Dans Chromium, cinq images ASCII distinctes ont ete observees sur un cycle de huit phases symetriques ; directions, pause, reprise et marche ont ete actionnees sans erreur de console. Le mouvement reduit a ete emule et le repos charge immobile. L'atelier ne valide pas automatiquement l'aspect artistique ni l'absence d'intersection de la cape et n'integre pas encore le candidat au jeu.

## Poursuite des PNG et variantes d'equipement, 1er novembre 2026

- Demande utilisateur : continuer le projet au stade de la creation des PNG a partir du personnage principal.
- Etat de code constate : `web/src/pilot-actors.mjs` dirige maintenant `actorFrame('hero')` vers `web/src/playable-traveler.mjs`. Le jeu charge donc les 68 poses locales 90 x 60 (neuf poses de marche et huit de repos par direction) au lieu des douze anciennes poses. Cet etat etait deja present au debut de la reprise, mais la memoire precedente ne l'avait pas encore consigne et les anciens tests du voyageur ne correspondaient plus. L'approbation artistique finale et le rendu sur appareil mobile restent a confirmer ; les candidats JSON conservent leurs champs `approval: pending`.
- Realise : trois variantes de silhouette issues du meme modele Quaternius, `scout`, `guard` et `mystic`, ont ete rendues completement avec une pose de repos et huit phases de marche dans quatre directions. Chaque variante possede 36 PNG 384 x 512, quatre planches 1152 x 1536 et une revue animee locale. Les sorties sont dans `web/artifacts/real-assets/quaternius/variant-*-full-20261101/`, ignore par Git. Ce sont des essais d'equipement, pas des classes jouables.
- Realise : `web/tools/lowpoly/build_variant_review.py` verifie les hashes et dimensions des quatre variantes et genere une comparaison cote a cote dans `web/artifacts/real-assets/quaternius/variants-review-20261101/index.html`.
- Verification : 108 nouveaux PNG controles, 12 planches composees, quatre rapports a 36 sorties et page de comparaison chargee dans Chrome sans erreur console. La suite Node passe avec 101/101 tests apres adaptation des tests du voyageur au cycle de neuf poses et a l'ancrage du candidat 90 x 60. En navigateur headless, le jeu demarre, la carte de Clairval est presente et un maintien de fleche gauche deplace le voyageur de la colonne 30 a 26 sans erreur console.
- Limites : les trois variantes n'ont pas ete converties en ASCII, ne sont pas selectionnees et ne remplacent aucun asset. Leurs silhouettes, leur cape rigide et leurs intersections possibles avec les bras doivent encore etre examinees visuellement. La validation du voyageur 90 x 60 integre au jeu, notamment en mouvement et sur les petites largeurs, reste elle aussi a confirmer par l'utilisateur.

## Publication des apparences du voyageur, 1er novembre 2026

- Decision utilisateur : apres avoir examine la page de comparaison, l'utilisateur a demande de publier les silhouettes dans le jeu. Les quatre apparences sont donc visibles et selectionnables ; il ne s'agit pas de classes et aucune statistique ne depend d'elles.
- Realise : les trois variantes ont recu un cycle de repos de huit phases, puis chaque marche et chaque repos ont ete convertis localement en grilles 90 x 60. Le module `web/src/playable-traveler.mjs` contient maintenant 272 poses : 68 pour chacune des apparences `traveler`, `scout`, `guard` et `mystic`.
- Realise : `web/src/traveler-appearance.mjs` declare les noms, descriptions et identifiants valides. La touche `C` ouvre le menu Apparence, dessine quatre apercus ASCII et permet de porter une silhouette. Le choix est conserve dans la sauvegarde automatique et manuelle.
- Compatibilite : les anciennes sauvegardes sans champ `appearance` chargent `traveler`. Un identifiant inconnu est refuse par le validateur. Les identifiants de sauvegarde historiques et la version 2 du format restent inchanges.
- Provenance : `web/assets/ascii/traveler-appearance-provenance.json` conserve la source CC0, le modele Quaternius, les cycles de repos et les rapports utilises. Les deux candidats ASCII d'origine sont marques `approved-by-user-2026-11-01` et `selectedForGame: true`.
- Verification : 104 tests Node passent, dont la persistance de l'apparence, l'absence de changement des statistiques, les 272 poses, les quatre silhouettes distinctes et le rejet d'un identifiant inconnu. Dans Chrome, le menu charge quatre apercus, l'apparence `mystic` est selectionnee, sauvegardee, retrouvee apres rechargement et le voyageur se deplace sans erreur console. La vue 390 x 844 ne deborde pas horizontalement.
- Limites : la qualite artistique en mouvement, les intersections de la cape et le confort sur appareils physiques restent a verifier. Aucun deploiement distant n'est effectue ; la publication est l'integration locale dans le prototype web.

## Bibliotheque low-poly de creatures, 1er novembre 2026

- Demande utilisateur : recuperer sur le web ou creer des modeles low-poly pour les differents assets du jeu. Decision de travail : utiliser le catalogue Quaternius deja employe pour le voyageur, sous CC0, et conserver une bibliotheque de sources reproductible.
- Realise : quatre modeles Quaternius ont ete ajoutes : `Wolf.fbx`, `Bat.fbx`, `Skeleton.fbx` et `Dragon.fbx`. Les fichiers exacts, leurs hashes, les licences CC0 et les references de source sont dans `web/assets/real-assets/quaternius-animals/` et `web/assets/real-assets/quaternius-monsters/`. Le manifeste global est `web/assets/lowpoly/models.json`.
- Realise : le generateur accepte maintenant les noms d'actions `Walking`, `Skeleton_Idle`, `Skeleton_Running` et `Flying`, des surcharges explicites `--idle-action`/`--walk-action`, le cadrage automatique `--auto-frame` et la rotation de toutes les armatures racines, y compris les yeux separes de la chauve-souris et du dragon.
- Correction technique : les materiaux importes de trois monstres etaient presque noirs. Le generateur peut reconstruire les materiaux en shaders emission plats avec un gamma et une intensite controles. Le loup conserve ses materiaux d'origine ; la chauve-souris et le dragon utilisent gamma 0.6, le squelette gamma 1, avec emission 1.
- Realise : 36 PNG 384 x 512 par creature, soit 144 images et 16 planches 1152 x 1536. Chaque creature est convertie localement en 36 frames ASCII 90 x 60, avec neuf frames par direction. Les sorties finales sont sous `web/artifacts/ascii-creature-*-final-20261101/`, ignore par Git.
- Revue : `web/artifacts/model-library-review-20261101/index.html` affiche pour chaque creature la source 3D rasterisee et le canvas ASCII anime, avec quatre directions, pause et avance image par image. Documentation : `docs/LOWPOLY_ASSET_LIBRARY.md`.
- Verification : 109 tests Node passent. Les hashes des sources et des rapports, les noms d'actions, les 144 frames et les licences CC0 sont controles. `validate_frame_bounds.py` confirme que les 144 PNG ne touchent aucun bord, avec une marge minimale de 9 px pour la chauve-souris. Dans Chrome, les quatre sources et quatre canvas sont non vides, les controles fonctionnent sans erreur console et la vue 390 x 844 ne deborde pas.
- Limites : les creatures ne sont pas encore integrees au jeu ; le loup, l'ombre, le gardien et le dragon actuels restent dessines a la main. Les animations d'attaque, de degats et de mort ne sont pas encore converties. La chauve-souris et le dragon n'ont que `Flying`, le squelette seulement `Running` comme deplacement. Les PNJ, les decors et les accessoires demandent les lots suivants.

## Retour sur les sprites de mobs et seconde passe, 1er novembre 2026

- Retour utilisateur : les sprites des animaux et mobs ne sont pas convaincants. La premiere version avait deux defauts identifies : des materiaux importes presque noirs, puis un correctif en emission entierement plat qui supprimait les volumes ; de plus, une grille 90 x 60 pouvait etre trop dense a la taille de la carte.
- Realise : le generateur accepte maintenant un theme de materiaux (`wolf`, `bat`, `skeleton`, `dragon`). Les palettes sont propres a Vaeloria : loup bleu-gris, ombre violette aux yeux ardents, squelette ivoire, dragon rouge sombre aux ailes noires et au ventre braise.
- Realise : les materiaux importes sont reconstruits en Principled avec emission de faible intensite (`0.2` a `0.35`) afin de conserver les facettes et un minimum de lisibilite. Les rendus plats precedents restent des archives et ne sont plus la sortie courante.
- Realise : 144 nouveaux PNG themes et 16 planches ont ete produits. Chaque creature est convertie en 90 x 60 pour la revue de detail et en 60 x 40 pour la lecture a l'echelle de la carte, soit 288 frames ASCII finales.
- Revue : la page de comparaison permet maintenant de basculer entre `ASCII detail 90 x 60` et `ASCII carte 60 x 40`, en plus des quatre directions et de l'animation.
- Verification : 109 tests Node passent ; les quatre rendus themes, les hashes, les deux conversions par creature et les licences sont controles. Chrome charge les sources et les deux densites sans erreur console ; les canvas restent colores et la vue 390 x 844 ne deborde pas.
- Limites : si la silhouette en mouvement reste insuffisante a la taille de carte, il faudra passer a des modeles custom plus expressifs ou remplacer certains choix de pack.

## Publication des creatures dans le jeu, 1er novembre 2026

- Demande utilisateur : mettre les creatures en jeu, puis passer aux decors. Le choix retenu evite les correspondances abusives : tous les crabes, sangsues et araignees ne deviennent pas des squelettes, et tous les boss ne deviennent pas des dragons.
- Integration : `web/tools/build-playable-creatures.mjs` empaquette les quatre conversions carte 60 x 40 dans `web/src/playable-creatures.mjs`, soit 144 poses. `web/src/pilot-canvas.mjs` charge ces sprites pour les ennemis reconnus et conserve `ENEMY_SPRITES` comme repli pour les autres.
- Correspondances publiees : loup pour `wolf` et les noms contenant `Loup` ; chauve-souris pour `shade`, les ombres et les spectres ; squelette pour `sentinel` et le Gardien de Cendre ; dragon pour `last-king` et le Dernier Roi. Les creatures volantes utilisent leur cycle de vol et les personnages orientent leur sprite vers le joueur.
- Les statistiques, attaques, collisions, quetes et sauvegardes ne changent pas. Seul le rendu ASCII des ennemis concernes est remplace.
- Verification : 109 tests Node passent, dont les quatre correspondances, les 144 poses jouables et le rendu des quatre branches. Chrome demarre une nouvelle partie, charge la carte avec les nouveaux modules et deplace le voyageur de `30,19` a `30,16` sans erreur console.
- Suite demandee : passer a la bibliotheque de decors low-poly. Les objets et architectures devront rester separes des sprites de personnages et creatures.

## Premier lot de decors low-poly, 1er novembre 2026

- Demande utilisateur : reprendre apres interruption et continuer les decors de facon minutieuse. Le lot initial se limite aux objets a faible empreinte et a fort impact visuel ; les maisons et batiments modulaires sont repousses.
- Sources : neuf modeles Quaternius CC0 ont ete ajoutes sous `web/assets/real-assets/quaternius-scenery/` : `Tree1.fbx`, `Bush2.fbx`, `Rock1.fbx`, `Well.fbx`, `Fence.fbx`, `Chest.fbx`, `Torch.fbx`, `Column.fbx` et `Arch.fbx`. Les hashes, packs et licences sont dans `SOURCE.md` et dans `web/assets/lowpoly/props.json`.
- Rendu : `web/tools/lowpoly/render_static_prop.py` produit quatre vues statiques par prop, avec camera orthographique, cadrage automatique, materiaux Principled reconstruits et emission 0.25. Le rendu importe brut etait presque noir.
- Correction : l'arche touchait les bords de son cadre ; elle a ete rendue a nouveau avec `--frame-padding 1.55`. Aucun asset rogne n'a ete conserve comme version courante.
- Sorties : 36 PNG 384 x 384 et 36 conversions ASCII 64 x 32. Les conversions sont sous `web/artifacts/ascii-prop-*-20261101/`, ignore par Git. Les props sont dans `web/assets/lowpoly/props.json`.
- Revue : `web/artifacts/prop-library-review-20261101/index.html` compare sources rasterisees et grilles ASCII dans quatre orientations. Documentation : `docs/SCENERY_ASSET_LIBRARY.md`.
- Verification : 112 tests Node passent. `validate_prop_bounds.py` confirme quatre vues non vides par prop et aucune silhouette rognee. Les marges minimales vont de 27 px pour le buisson a 33 px en haut pour le coffre ; l'arche corrigee conserve 28/29 px en haut et en bas.
- Limites : les props ne sont pas encore places dans les cartes. Il faut definir empreinte, occlusion, repetition des barrieres et positions authorisees avant integration. Les maisons, toitures, bâtiments modulaires et objets animes demandent des lots separes.

## Continuation des decors et discussion Perplexity, 4 novembre 2026

- Demande utilisateur : continuer le projet et conserver en memoire la discussion Perplexity ouverte dans Chrome a l'adresse `https://www.perplexity.ai/search/ec6132ba-83ae-4ce0-b28a-4fc87b257465`. La session portait initialement sur un moteur de jeu ASCII base sur des comptes Instagram, puis sur le choix de modeles low-poly convertis en ASCII pour un rendu top-down.
- Discussion effectuee : un suivi a ete envoye dans cette session Perplexity pour demander des regles concretes d'echelle, d'ancrage, d'occlusion, de collisions decoratives, de repetition et de prochains assets. Perplexity a recommande de separer le pied du sprite, l'empreinte de collision et la ligne de tri en Y ; de garder les cellules vides transparentes ; d'ajouter une ombre de contact ; de decouper les props larges en tranches ; de varier par hash et palette de biome ; de limiter les collisions aux nouvelles cartes ; puis de commencer par les plantes de sol, murs/ruines, chemins/ponts et mobilier. Ces conseils sont une aide externe, pas une validation artistique ni une decision utilisateur.
- Realise : 51 placements ont ete ajoutes aux 29 regles existantes, soit 80 regles publiees : 79 ancrages fixes et une regle dynamique de coffre. Les 45 lieux fixes ont maintenant au moins un decor ; les huit villes ont deux reperes d'approche et les lieux sauvages, sanctuaires, cryptes, donjons fixes, le Carrefour et la Citadelle ont recu leurs premiers reperes.
- Realise : `prop-variation.mjs` introduit des variantes deterministes par identifiant et biome. Les props naturels peuvent etre mirroites ; l'architecture et les coffres ne le sont pas. Les teintes suivent le marais, les monts, la cote, le desert, le givre, la foret, le volcan, le cristal, le Carrefour, la Citadelle et les profondeurs. Le cache des decors est separe de celui des personnages et creatures.
- Regles conservees : aucune modification des collisions, entites, cartes source, quetes, combats, positions de sauvegarde ou schema de sauvegarde. Les decors historiques restent sans collision. Un coffre loote ne laisse pas son decor derriere lui.
- Verification : 119 tests Node passent, dont l'unicite et les bornes des 80 regles, la couverture des 45 lieux, le suivi des coffres vivants, les palettes de biome, le miroir reserve aux props naturels et le cache du rendu regional. Chrome recharge Clairval avec les nouveaux modules sans erreur ni avertissement de console. Aucun jugement artistique subjectif ni test sur appareil mobile physique n'a ete realise dans cette passe.
- Points restants apres cette premiere passe : verifier visuellement l'echelle des nouveaux reperes dans chaque biome, decouper les barrieres et grandes architectures en tranches si necessaire, ajouter une silhouette de secours derriere les canopees et poursuivre par le mobilier prioritaire. La vegetation de sol a ete produite dans la passe suivante.

## Vegetation de sol et seconde passe de decors, 4 novembre 2026

- Demande utilisateur : continuer apres la discussion Perplexity et la premiere integration des 80 regles de decors.
- Realise : quatre nouveaux assets CC0 ont ete construits localement dans Blender plutot que telecharges : `grass-tuft.glb`, `flower-cluster.glb`, `mushroom-cluster.glb` et `old-stump.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_ground_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-ground/`.
- Rendu et conversion : chaque GLB possede quatre vues 384 x 384 rendues avec la meme camera orthographique et une emission de 0,25, puis quatre frames ASCII 64 x 32 converties localement. Les 52 images et 52 grilles du catalogue complet ne touchent aucun bord ; les quatre nouveaux modeles passent `validate_prop_bounds.py`.
- Placements : `plan_ground_props.mjs` choisit deux couvertures de sol par carte sur des cases libres, hors entites, sans eau/lave et avec une distance minimale. 88 placements ont ete ajoutes dans 44 des 45 lieux fixes. Le pont du Vaisseau des veuves reste volontairement sans vegetation. Le total passe a 168 regles : 167 ancrages fixes et une regle dynamique de coffre.
- Rendu : les quatre vegetaux rejoignent les props naturels qui peuvent etre mirroites. Le cache separe, les ombres de contact, le tri par pied et les palettes de biome restent inchanges. Aucun tic de rendu ne depend de `Math.random`.
- Regles conservees : aucune modification des collisions, entites, cartes source, quetes, combats, positions de sauvegarde ou schema de sauvegarde. Les nouveaux vegetaux sont decoratifs et peuvent etre traverses, comme les autres decors historiques.
- Verification : 120 tests Node passent, dont les 13 sources CC0, les hashes, les 52 rendus et conversions, les placements sur cases libres, l'absence de vegetation sur le pont, les variantes de biome et le cache regional. La revue locale charge 13 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : la validation artistique subjective des quatre vegetaux et de leur echelle reste ouverte. Aucun test sur appareil mobile physique n'a ete effectue. Les prochains gains proposes sont le mobilier de ville, les murs et ruines modulaires, les ponts, les variantes d'arbres par biome et le decoupage en tranches des props larges.

## Mobilier de ville et occlusion, 4 novembre 2026

- Demande utilisateur : continuer le projet apres la passe de vegetation.
- Realise : quatre meubles CC0 ont ete construits localement dans Blender : `barrel.glb`, `crate.glb`, `bench.glb` et `signpost.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_town_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-town/`.
- Rendu et conversion : quatre vues 384 x 384 et quatre frames ASCII 64 x 32 par meuble, avec la meme emission et la meme camera que le reste du catalogue. Les 68 images et 68 grilles du catalogue complet ne touchent aucun bord.
- Placements : `plan_town_furniture.mjs` ajoute 29 meubles dans Clairval, les huit villes regionales et le Carrefour. Les tonneaux sont pres des ateliers, les caisses pres des marches et les bancs pres des feux de camp ; le Carrefour recoit un panneau. Le total passe a 197 regles : 196 ancrages fixes et une regle dynamique de coffre.
- Rendu : `propOcclusionAlpha` rend un grand decor semi-transparent lorsque les pieds du voyageur sont derriere sa silhouette opaque. Le tri par pied, l'ombre de contact, les variantes deterministes, les palettes de biome et le cache separe restent inchanges.
- Regles conservees : aucune modification des collisions, entites, cartes source, quetes, combats, positions de sauvegarde ou schema de sauvegarde. Le mobilier reste decoratif.
- Verification : 122 tests Node passent, dont les 17 sources CC0, les hashes, les 68 rendus et conversions, les 88 placements de sol, les 29 meubles sur cases libres, l'unicite des 197 regles et le fondu du heros derriere les grands props. La revue locale charge 17 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : la validation artistique subjective du mobilier et du fondu d'occlusion reste ouverte. Aucun test sur appareil mobile physique n'a ete effectue. Les prochains gains proposes sont les ponts, les variantes d'arbres par biome et le decoupage en tranches des props larges. Les murs et ruines modulaires ont ete produits dans la passe suivante.

## Ruines modulaires, 4 novembre 2026

- Demande utilisateur : poursuivre apres le mobilier et l'occlusion.
- Realise : quatre modules CC0 construits localement dans Blender : `broken-wall.glb`, `ruined-corner.glb`, `broken-arch.glb` et `rubble-pile.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_ruins_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-ruins/`.
- Rendu et conversion : quatre vues 384 x 384 et quatre frames ASCII 64 x 32 par module. Le catalogue complet atteint 21 modeles, 84 images et 84 grilles, sans cadre vide ni silhouette rognee.
- Placements : `plan_ruin_props.mjs` ajoute 52 modules dans 26 lieux. Les sanctuaires recoivent arche et gravats, les cryptes mur et gravats, les donjons fixes angle et mur ; l'Abbaye, le Carrefour et la Citadelle ont aussi leurs modules. Le pont du Vaisseau des veuves reste exclu faute de sol mineral compatible.
- Totaux : 249 regles de placement, dont 248 ancrages fixes et une regle dynamique de coffre. Les 45 lieux fixes restent couverts ; collisions, entites, quetes, combats et sauvegardes sont inchanges.
- Verification : 123 tests Node passent, dont les 21 sources CC0, les hashes, les 84 rendus et conversions, les 88 placements de sol, les 29 meubles, les 52 ruines sur cases compatibles, l'unicite des 249 regles et le fondu des grands props. La revue charge 21 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : la validation artistique des ruines reste ouverte. Les modules sont statiques et ne composent pas encore des salles completes ; les maisons modulaires, ponts, tentes et variantes d'arbres restent a produire. Le decoupage des grands props en tranches reste une amelioration technique.

## Ponts et passerelles modulaires, 4 novembre 2026

- Demande utilisateur : continuer apres les ruines.
- Realise : quatre ponts CC0 construits localement dans Blender : `plank-bridge.glb`, `stone-bridge.glb`, `rope-bridge.glb` et `broken-bridge.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_bridge_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-bridges/`.
- Rendu et conversion : quatre vues 384 x 384 et quatre frames ASCII 64 x 32 par pont. Le catalogue complet atteint 25 modeles, 100 images et 100 grilles, sans cadre vide ni silhouette rognee.
- Placements : `plan_bridge_props.mjs` ajoute 12 passerelles dans 11 lieux. Elles sont limitees aux cases de bois, pierre ou rivage deja praticables : Clairval, les Marches noyees, la Cote, les Hautes brumes et le Carrefour. Aucun pont ne cree de nouvelle traversee ni ne modifie la collision.
- Totaux : 261 regles de placement, dont 260 ancrages fixes et une regle dynamique de coffre. Les 45 lieux fixes restent couverts ; quetes, combats et sauvegardes sont inchanges.
- Verification : 124 tests Node passent, dont les 25 sources CC0, les hashes, les 100 rendus et conversions, les 88 placements de sol, les 29 meubles, les 52 ruines, les 12 ponts sur surfaces praticables et l'unicite des 261 regles. La revue charge 25 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : les ponts sont des surcouches decoratives et ne remplacent pas les geometries de passage existantes. Le decoupage en tranches, les maisons modulaires, les tentes et les variantes d'arbres par biome restent a produire. La validation artistique et les appareils mobiles physiques restent ouverts.

## Arbres par biome, 4 novembre 2026

- Demande utilisateur : continuer apres les ponts.
- Realise : quatre arbres CC0 construits localement avec Blender : `pine-tree.glb`, `willow-tree.glb`, `ancient-tree.glb` et `dead-tree.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_tree_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-trees/`.
- Correspondances : saule pour les Marches noyees et la Cote, pin pour les Monts de Fer et la Couronne de givre, arbre ancien pour la Sylve et les Hautes brumes, arbre mort pour les Sables et les Terres de scories. Clairval et Roncenoire conservent `Tree1.fbx`.
- Rendu et conversion : quatre vues 384 x 384 et quatre frames ASCII 64 x 32 par arbre. Le catalogue complet atteint 29 modeles, 116 images et 116 grilles, sans cadre vide ni silhouette rognee.
- Placements : `plan_tree_props.mjs` ajoute 16 arbres dans les seize lieux sauvages et sanctuaires regionaux, sur des sols compatibles et hors entites. Le total passe a 277 regles : 276 ancrages fixes et une regle dynamique de coffre.
- Verification : 126 tests Node passent, dont les 29 sources CC0, les hashes, les 116 rendus et conversions, les 88 placements de sol, les 29 meubles, les 52 ruines, les 12 ponts, les 16 arbres de biome et l'unicite des 277 regles. La revue charge 29 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : la validation artistique des quatre silhouettes reste ouverte. Les arbres restent decoratifs et ne modifient pas les collisions. Les maisons modulaires, les tentes, les objets animes et le decoupage en tranches des grands props restent a produire.

## Elements de batiment modulaires, 4 novembre 2026

- Demande utilisateur : continuer apres les arbres par biome.
- Realise : quatre elements CC0 construits localement dans Blender : `market-awning.glb`, `porch-roof.glb`, `timber-wall.glb` et `town-gate.glb`. Le generateur reproductible est `web/tools/lowpoly/build_vaeloria_building_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-buildings/`.
- Rendu et conversion : quatre vues 384 x 384 et quatre frames ASCII 64 x 32 par element. Le catalogue complet atteint 33 modeles, 132 images et 132 grilles, sans cadre vide ni silhouette rognee.
- Placements : `plan_building_props.mjs` ajoute 35 elements dans Clairval et les huit villes regionales : neuf auvents de marche, neuf porches, neuf murs a colombages et huit portes de ville. Ils sont poses sur des cases libres et ne remplacent pas les empreintes des maisons historiques.
- Totaux : 312 regles de placement, dont 311 ancrages fixes et une regle dynamique de coffre. Les 45 lieux fixes restent couverts ; collisions, quetes, combats et sauvegardes sont inchanges.
- Verification : 127 tests Node passent, dont les 33 sources CC0, les hashes, les 132 rendus et conversions, les 88 placements de sol, les 29 meubles, les 52 ruines, les 12 ponts, les 16 arbres de biome, les 35 elements de batiment et l'unicite des 312 regles. La revue charge 33 cartes sans erreur console ; Chrome recharge Clairval sans erreur ni avertissement.
- Limites : les elements de batiment sont un habillage modulaire, pas encore des maisons completes assemblables. Les tentes, objets animes et le decoupage en tranches des grands props restent a produire. La validation artistique et les appareils mobiles physiques restent ouverts.

## Maisons completes en revue, 4 novembre 2026

- Demande utilisateur : poursuivre apres les elements de batiment.
- Realise : deux prefabs CC0 construits localement : `cottage.glb` (chaumiere) et `townhouse.glb` (maison de ville). Le generateur est `web/tools/lowpoly/build_vaeloria_house_models.py`; les sources, licences et hashes sont dans `web/assets/real-assets/vaeloria-houses/`.
- Rendu et conversion : quatre vues 512 x 512 et quatre grilles ASCII 96 x 48 par maison. Les huit images sont non rognees et les empreintes proposees sont 3 x 3 cases pour les deux maisons.
- Statut historique de cette revue : `preview-only / pending-collision-review`, aucun prefab n'entrait alors dans une carte. **Depasse par l'activation du meme jour** (voir « Activation des maisons » plus bas) ; les collisions, entites et sauvegardes restent, elles, inchangees.
- Revue : `web/tools/lowpoly/build_house_review.mjs` produit `web/artifacts/house-prefab-review-20261104/index.html`, avec source, ASCII, orientation, empreinte et entree logique. `docs/HOUSE_PREFAB_REVIEW.md` contient la checklist d'integration.
- Verification : 131 tests Node passaient lors de la revue initiale, dont les deux sources CC0, les hashes, les rendus 512 x 512, les conversions 96 x 48, les empreintes, le statut de revue, les 18 emplacements candidats sur cases deja bloquees, la source de props injectee dans le renderer et l'absence de placement en jeu. La comparaison avant/apres et la revue chargent sans erreur ni avertissement console.
- Limites de l'epoque : aucune case de collision n'etait definie ou publiee pour ces maisons. Ces points ont ete traites par l'activation : acces, portes, occlusion et positions sauvegardees valides, sans migration necessaire. Il reste vrai qu'aucune maison n'a d'interieur.

## Audit d'activation des maisons, 4 novembre 2026

- Demande utilisateur : continuer apres la revue des maisons. La discussion Perplexity reste a conserver a l'adresse `https://www.perplexity.ai/search/ec6132ba-83ae-4ce0-b28a-4fc87b257465`; elle a deja ete consultee et ses conseils sont consignes dans la section du 4 novembre sur les decors.
- Realise : `web/tools/lowpoly/evaluate_house_activation.mjs` evalue les 18 candidats de `house-placement-candidates.json` contre les collisions, les entites, les portes et les portails entrants. L'audit est conserve dans `web/assets/lowpoly/house-activation-audit.json` et la page generee est `web/artifacts/house-activation-review-20261104/index.html`.
- Resultat : 18 candidats sur 18 sont neutres pour les collisions. Aucune case actuellement praticable ne deviendrait bloquee, les 18 portes proposees sont libres et sans entite, et aucune migration de sauvegarde n'est necessaire. Les statuts du fichier restent `audit-pending-manual-approval` et `collision-neutral-pending-activation` : ce sont des pieces historiques, pas l'etat courant.
- Regle de l'epoque : cet audit ne publiait aucune maison. Depasse par l'activation ci-dessous ; le fichier `house-activation-audit.json` est conserve comme provenance.
- Verification d'alors : 133 tests Node passaient sur 133. La page d'audit a ete chargee dans le navigateur integre sans erreur ni avertissement console.

## Activation des maisons, 4 novembre 2026

- Demande utilisateur (reponse « Activer les maisons ») : integrer les deux prefabs dans les neuf villes en partant des 18 candidats audites, puis verifier portes et occlusion et publier avec les tests.
- **Decision confirmee** : les maisons sont publiees localement dans le jeu, pas seulement en revue. **Proposition ouverte** : donner plus tard un interieur et une transition de porte a chaque maison.
- Correction du plan de pose, decidee apres revue visuelle : les candidats 3 x 3 ne couvraient qu'un fragment des facades de **8 x 3** produites par `house()` dans `web/src/world.mjs`, et l'echelle `0.25` rendait le sprite presque invisible. La pose publiee utilise **deux maisons 4 x 3 par facade, a l'echelle 0.66**, ancrees au bas de chaque moitie, avec un decalage sud de 0.32 case ; la paire couvre la facade entiere.
- Implementation effective :
  - `web/tools/lowpoly/activate_house_placements.mjs` transforme les 18 candidats en **36 placements** lors de la premiere activation (chiffres etendus le meme jour a 20 candidats et 40 placements, voir « Extension des facades » ci-dessous) et ecrit `web/assets/lowpoly/house-placement.json` (`facadeWidth` 8, `facadeHeight` 3, `halfWidth` 4, `scale` 0.66, `porchOffset` 0.32) et `house-activation.json` (`activated-by-user-2026-11-04`).
  - `web/assets/lowpoly/houses.json` passe a `published-local`.
  - `web/src/playable-props.mjs` expose `HOUSE_PLACEMENTS` separement de `PROP_PLACEMENTS` ; `propPlacementsFor()` fusionne les deux a l'affichage. `prop-placement.json` reste a 33 props / 312 regles.
  - `web/src/pilot-canvas.mjs` efface le rectangle 8 x 3 (`prop.building`) avant de dessiner la paire, pour qu'aucun glyphe de l'ancienne facade ne traverse les pixels transparents.
  - `web/src/house-placement-review.mjs` et `house-placement-review.html` comparent la facade historique et la pose publiee.
- Collisions, entites et schema de sauvegarde : **inchanges**. Les 8 x 3 cases de chaque facade etaient deja bloquees ; les deux portes tombent sur des cases libres ; `saveMigrationRequired` reste faux.
- Verification : **137 tests Node passent** (`cd web && node --test tests/*.test.mjs`), dont la pose par paires, les portes, les compteurs d'activation et le cache des props. Revue visuelle dans `web/artifacts/house-activation-20261104/placement-review-pairs.png` : ancienne facade a gauche, paire publiee a droite, libelle de batiment conserve.
- Limites restantes : pas d'interieur ni de transition de porte ; les deux moities partagent le meme modele ; l'ancien libelle (AUBERGE, ARCHIVES...) reste affiche au-dessus ; la page de comparaison est un outil interne.
- Regle a conserver : toute nouvelle pose de maison doit rester sur des cases deja bloquees ou faire l'objet d'une migration de sauvegarde explicite ; ne jamais transformer une maison en simple decor traversable.

## Extension des facades, 4 novembre 2026

- Demande utilisateur (choix « Finir les facades »), suite immediate de l'activation.
- Constat corrige avant implementation : seules deux facades existent dans chacune des huit villes hors Clairval ; Clairval en a quatre. L'extension reelle ne porte donc pas sur dix-huit facades mais sur **deux** : FORGE et HERBES a Clairval, soit **4 maisons de plus**.
- Realise : `plan_house_placements.mjs` scanne aussi la rangee basse de la carte (y 22 a 24). Le plan passe a **20 candidats**, l'audit a **20/20 neutres**, l'activation a **40 placements** (Clairval : 8 maisons ; les huit autres villes : 4).
- Compatibilite : les identifiants historiques des 18 premiers candidats sont conserves ; les deux nouvelles facades ajoutent `house-plan-village-cottage-2` et `house-plan-village-townhouse-2`. La page de comparaison selectionne desormais une facade precise (identifiant du candidat) et non plus une maison.
- Collisions, entites et sauvegardes : toujours **inchanges** ; les cases FORGE et HERBES etaient deja bloquees et les portes tombent sur des cases libres.
- Verification : **137 tests Node passent** ; captures `forge-zoom.png` et `herbes-zoom.png` dans `web/artifacts/house-activation-20261104/`, ou la paire recouvre chaque facade et les libelles restent lisibles.
- Limite de cette passe : FORGE et HERBES reutilisaient encore les prefabs chaumiere et maison de ville. Traite dans « Prefabs de forge et d'herboristerie » ci-dessous.

## Prefabs de forge et d'herboristerie, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok continue ») apres l'extension des facades.
- **Decision d'implementation, non imposee par l'utilisateur** : produire deux nouveaux prefabs complets plutot que laisser FORGE et HERBES avec les modeles generiques.
- Realise : `build_vaeloria_house_models.py` ajoute `build_forge()` (pierre sombre, bandes de fer, double porte, fenetre de four, enseigne a enclume, enclume et tonneau dans la cour) et `build_herbalist()` (toit moussu, bottes d'herbes suspendues, jardineres, enseigne en feuille, pot de plantes). Les deux GLB sont exportes localement avec Blender 5.2.1 et ont des hashes dans `SOURCE.md`.
- Rendu et conversion : quatre vues 512 x 512 et quatre grilles ASCII 96 x 48 par prefab, avec les memes reglages que la chaumiere ; sorties dans `web/artifacts/real-assets/vaeloria-houses/{forge,herbalist}-prefab-20261104/` et `web/artifacts/ascii-house-{forge,herbalist}-20261104/`.
- Integration : `houses.json` contient maintenant quatre assets ; `world.mjs house()` enregistre `area.houseLabels` ; `plan_house_placements.mjs` choisit `forge` pour FORGE et `herbalist` pour HERBES, sans changer les identifiants historiques des 18 premiers candidats. Toujours 20 facades et 40 placements.
- Collisions, entites et sauvegardes : **inchanges**. Les deux nouveaux prefabs gardent une empreinte nominale 3 x 3 et sont poses dans les moities de facade existantes.
- Verification : **137 tests Node passent** ; la revue `build_house_review.mjs` accepte desormais l'etat publie et affiche les quatre modeles. Captures en jeu `forge-in-game.png` et `herbalist-in-game.png` : la forge lit en gris-bleu, l'herboristerie en vert moussu, les libelles restent lisibles.
- Limites : les modeles sont construits a la main et restent simples ; l'apparence artistique doit encore etre validee par l'utilisateur. Les batiments n'ont toujours pas d'interieur ni de transition de porte.

## Interieurs et portes, 4 novembre 2026

- Demande utilisateur (choix « Interieurs et portes ») : ouvrir une piece derriere les maisons des villes, atteignable par la porte, avec une sortie et son propre decor, pour finir proprement le chantier des maisons sans toucher aux sauvegardes existantes.
- **Decision d'implementation, non imposee par l'utilisateur** : une seule salle par facade (20 salles, pas 40). Les deux portes d'une facade ouvrent le meme hall, et la sortie ramene sur le trottoir devant le batiment. L'autre option, une salle par moitie de maison, aurait cree deux moities de batiment incoherentes.
- Module : `web/src/interiors.mjs` construit les 20 salles a partir de `area.houseLabels` deja publies par `world.mjs house()`. Cinq plans ecrits a la main (`inn`, `workshop`, `forge`, `herbalist`, `archives`) dessinent le mobilier en rect et stamps solides ; un semis deterministe ajoute du petit decor non bloquant.
- Plan de chaque salle : anneau de murs, ouverture en bas au centre (x 31-33), seuil a `=`. Entree et sortie partagent la case `(32, 24)` ; la porte de sortie ramene a `(facade.x + 4, facade.y + 3)`, verifiee praticable sur les 20 facades.
- Textes : 20 notices manuscrites, une par batiment, en ASCII imprimable, portees par une entite `notice`. Les 20 textes sont tous differents et tiennent en deux ou trois lignes.
- Diversite visuelle : neuf palettes regionales (valombre, marais, montagne, cote, dunes, givre, sylve, scories, crystal) changent le materiau des murs, la litiere et l'accent. Deux nouvelles couleurs de sol interieur, `plank` et `flagstone`, donnent un plancher discret pour que le mobilier reste lisible ; `style.css` recoit leurs classes.
- Eclairage : chaque salle declare `lightPoints` (foyer, lampe d'etabli, brasero, luminaire) plus une lampe au-dessus de la porte ; `detailed-scene.mjs` les convertit en lumieres de scene et remonte l'ambiance interieure a 0.4. La route reste sombre a l'exterieur, les salles sont chaudes de nuit.
- **Compatibilite sauvegarde** : les portes vivent dans `area.doors`, jamais dans `area.entities`. L'empreinte `tests/fixtures/world-v2-geometry.json` des 45 lieux fixes reste donc identique, et aucune migration n'est necessaire. `engine.mjs entities()` fusionne les portes a l'affichage.
- Deplacements : une porte ne se declenche pas en marchant dessus ; `move()` ne l'active plus automatiquement (seuls `herb`, `chest` et `resource` le font). E sur une porte appelle `travel()`, E sur une notice ouvre un dialogue.
- Outil de revue : `web/interior-review.html`, `web/interior-review.css` et `web/src/interior-review.mjs` rendent une salle avec le vrai moteur, choix de la salle, vue d'ensemble ou echelle du jeu, et crepuscule activable. Captures dans `web/artifacts/interiors-20261104/`.
- Verification : **142 tests Node passent** (137 avant), dont les 5 nouveaux de `web/tests/interiors.test.mjs` : bijection facade/salle, deux portes vers le meme hall, aller-retour a pied avec lecture de la notice, sauvegarde ecrite dans une salle, et les 20 notices completes et distinctes. Les tests d'ambiance et de decors excluent explicitement les salles pour continuer d'affirmer les 45 lieux fixes.
- Limites : le mobilier reste simple et la qualite artistique doit etre validee par l'utilisateur ; aucune salle n'a de PNJ, de commerce ni de quete propre. Les notices sont decoratives pour l'instant.

## Les salles prennent vie, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok continue ») apres la livraison des interieurs.
- **Decision d'implementation, non imposee par l'utilisateur** : donner a chaque salle un gardien plutot que la laisser decor et notices. Les auberges deviennent un vrai point de repos ; les autres gardiens parlent seulement, pour ne pas dupliquer les services deja tenus dehors par les quetes, ateliers et marches.
- Realise : vingt gardiens ecrits a la main dans `KEEPERS` de `web/src/interiors.mjs`, un par batiment et par ville. Nom, role, art de sprite et trois lignes chacun ; les vingt textes sont tous differents. Les gardiens sont poses sur une case libre du plan (`keeperAt` de chaque type de salle) et n'empechent ni l'acces a la notice ni la sortie.
- Mecanique : `innkeeper` (les neuf auberges) restaure entierement les PV et la braise et deplace le point de repos (`campaign.checkpoint`) dans la salle, avec un journal adapte si le voyageur etait deja au complet. `keeper` ouvre un dialogue simple. Les deux types sont traites dans `engine.mjs`, apres `notice`.
- Rendu : `pilot-canvas.mjs` utilise `e.art` quand une entite le declare, sinon la table `actorSprites` existante ; les gardiens reutilisent donc les silhouettes de Mira, Orren, Lys et du musicien selon leur role. La vue classique affiche l'initiale du nom, classe `npc`.
- Revue : `interior-review.html` affiche le gardien, son role et ses lignes, en plus de la notice.
- Compatibilite : les nouvelles entites vivent uniquement dans les salles, jamais dans les 45 lieux fixes ; l'empreinte de geometrie et les sauvegardes existantes restent inchangees. Un point de repos dans une salle reste valide car les salles portent `safe: true`.
- Verification : **145 tests Node passent** (142 avant), dont trois nouveaux dans `web/tests/interiors.test.mjs` : un gardien joignable et au bon role par salle, un repos d'auberge qui restaure PV, braise et point de repos, et les vingt gardiens complets, ASCII et distincts.
- Limites restantes : les gardiens hors auberge ne vendent, ne fabriquent et ne donnent aucune quete ; les dialogues sont fixes et ne tiennent pas compte de la progression. Aucune nouvelle illustration n'accompagne ces personnages.

## Les metiers des gardiens, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok ensuite »). Choix explicite recueilli par question ciblee : **les gardiens hors auberge rendent un service propre a leur metier**, plutot que de rester de simples dialogues. Cette decision est confirmee ; le detail des services est une proposition d'implementation a valider par le jeu.
- Realise : onze services ecrits a la main, un par gardien non-aubergiste, declares dans `KEEPERS` (`web/src/interiors.mjs`) et transmis a l'entite. Quatre natures seulement, chacune avec son propre texte :
  - `upgrade` (une fois, paye en or ou en materiau regional) : Tamsin aiguise la lame (+1 attaque, 10 or) ; Garth la trempe au cuivre (+1 attaque, 2 cuivre rouge) ; Hob double le cuir de lattes (+1 defense, 2 saule noir) ; Cor le cloute d'obsidienne (+1 defense, 2 obsidienne tiede) ; Vek coud des plaques d'os (+4 PV max, 2 cristal de givre) ; Maud souffle un verre a braise (+2 braise max, 1 verre de mer) ; Nym grave un echo dans la garde (+1 braise max, 2 cristal d'echo).
  - `trade` (repetable tant que le materiau dure) : Nour echange 1 eclat de verre solaire contre 2 elixirs ; Sil echange 1 ecorce de coeur-bois contre 3 fioles.
  - `lore` (une fois) : Alix lit une page jamais recopiee et donne 25 experience.
  - `heal` (repetable, sans deplacer le point de repos) : Noe pose un cataplasme qui restaure les PV.
- Moteur : `activate` ouvre le dialogue du gardien avec un choix de service; `choose` traite l'action `keeper` dans `keeperService`. Les services a usage unique sont memorises dans `game.services` (identifiant de salle) ; les bonus permanents dans `game.bonus` (`attack`, `armor`, `hp`, `mana`). `stats()` additionne ces bonus ; un soin ou une braise gagnee remonte aussi la valeur courante.
- Sauvegarde : deux champs additifs, facultatifs a la lecture. Les anciennes sauvegardes version 2 sans `bonus` ni `services` se chargent avec des zeros et une liste vide ; aucun changement de numero de version ni migration. La validation borne les bonus et n'accepte que des identifiants de salles interieures existantes.
- Revue : `interior-review.html` affiche le service du gardien et sa phrase d'accueil, en plus de ses repliques et de la notice.
- Verification : **149 tests Node passent** (145 avant), dont quatre nouveaux dans `web/tests/interiors.test.mjs` : un service ecrit par gardien artisanal et aucun pour les aubergistes, un aiguisage paye une seule fois puis refuse, un echange regional repetable et son refus sans materiau, la conservation des bonus et services dans la sauvegarde avec chargement des anciennes sauvegardes. Capture headless de l'atelier de Pont-Saule : le service s'affiche sous le gardien.
- Limites assumees : les bonus restent modestes et sans choix propose ; les echanges sont bornes par les materiaux recoltes ; aucun nouvel objet, aucune illustration ni quete nouvelle ; les aubergistes ne vendent rien au-dela du repos ; les textes sont fixes et ne tiennent pas compte de la progression.

## Les habitants de rue, 4 novembre 2026

- Suite donnee par l'utilisateur (« continue ») apres les services des gardiens. Le chantier reprend l'option proposee « PNJ de rue » : faire vivre les neuf villes hors des batiments, avec des habitants nommes et des dialogues de trottoir.
- **Decision d'implementation, non imposee par l'utilisateur** : deux habitants par ville, dix-huit au total, plutot qu'un seul ou une foule anonyme. Un couple par ville suffit a donner une voix au lieu sans remplir la carte ni multiplier les dialogues vides.
- Module : `web/src/townsfolk.mjs` porte un tableau `TOWNSFOLK` ecrit a la main (nom et metier, sprite, case, trois repliques) et `addTownsfolk(area)` qui construit `area.folk`. Chaque habitant reprend la forme d'une entite (`id`, `x`, `y`, `type: 'townsfolk'`, `glyph`, `name`, `text`, `art`) mais vit hors de `area.entities`.
- Ecriture : chaque replique parle du lieu, d'un usage local et de ce que l'habitant ne comprend pas encore ; les textes renvoient aux autres habitants, gardiens ou creatures deja ecrits (Mira, Doran, Sahir, Aelis, Edda, Brann, Ys). Les dix-huit noms et les cinquante-quatre lignes sont tous differents.
- Placement : case libre, hors de la couleur `path`, a distance de Chebyshev superieure a 1 de chaque entite, porte et decoration publiee. Les habitants se tiennent donc sur les cotes des places, pas sur la grand-route ni dans les facades.
- Moteur : `engine.mjs entities()` fusionne `area.doors` et `area.folk` a l'affichage ; `activate` traite `townsfolk` comme un dialogue simple. Un pas vers un habitant ouvre la conversation et ne le traverse jamais, comme pour les autres PNJ.
- Rendu : `detailed-scene.mjs` construit une liste `presence` (entites + portes + habitants) pour les sprites, les lumieres et les decorations ; `pilot-canvas.mjs` et la vue classique les affichent sans changement, l'initiale servant de glyphe et `art` choisissant la silhouette existante.
- **Compatibilite** : `area.folk` est un canal separe, comme `area.doors`. L'empreinte de geometrie des 45 lieux fixes, les collisions, les quetes et les sauvegardes restent identiques ; aucune migration, aucun champ nouveau.
- Revue : `web/townsfolk-review.html` et `web/src/townsfolk-review.mjs` rendent chaque ville avec le vrai moteur, choix de la ville, vue d'ensemble ou echelle du jeu, crepuscule, et affichent les deux habitants, leurs cases et leurs repliques. Captures headless verifiees sur Clairval et Pont-Saule.
- Verification : **154 tests Node passent** (149 avant), dont cinq nouveaux dans `web/tests/townsfolk.test.mjs` : deux habitants nommes par ville hors de `area.entities`, placement libre et a distance des facades et decors, textes ASCII complets et tous differents, presence rendue avec dialogue qui interrompt le pas, et relecture de sauvegarde qui reconstruit les habitants depuis le monde sans en garder la prose.
- Limites assumees : les habitants ne vendent, ne soignent, ne donnent aucune quete et ne reagissent pas a la progression ; leurs lignes sont fixes. Aucune illustration ni animation propre ; ils reutilisent quatre silhouettes existantes. Les villes restent petites a l'echelle du monde promis, qui demande encore des quartiers et des histoires supplementaires.

## Les besognes de trottoir, 4 novembre 2026

- Demande utilisateur : « Prochaine etape », suivie d'un choix explicite par question ciblee : **donner aux habitants une vraie petite quete ecrite**, une par ville, de forme differente a chaque fois. Cette orientation est confirmee ; le contenu precis reste une proposition d'implementation a valider par le jeu.
- **Decision d'implementation, non imposee par l'utilisateur** : neuf quetes, une par ville et par donneur, chacune avec une epreuve mecaniquement differente pour ne pas transformer la vie de rue en suite de cueillettes. Donneurs : Aveline (Clairval), Marin (Pont-Saule), Runa (Forgehaute), Sila (Port-Lanterne), Tarek (Mirage-sur-Sel), Anni (Aubegivre), Eli (Clairiere-des-Rires), Hesse (Braisevive), Nora (Belvedere-des-Echos).
- Formes d'epreuve : cueillette (`village.oven`, deux feuilles de lune consommees), livraison entre deux villes (`fen.letter`, Marin vers Sila), outil forge possede (`peaks.order`, Marteau des sonneurs), nuit passee au feu de la ville (`coast.vigil`), lieu visite (`dunes.well`, premiers sables), bete vaincue (`frost.flock`, entite `frost.wild.foe`), choix moral a deux issues (`wild.name`, rendu ou garde), expedition generee terminee (`ash.delve`), page de lore lue (`veil.echo`).
- Module : `web/src/town-quests.mjs` porte les donnees (`TOWN_QUESTS`), l'etat initial (`newTownQuests`), la lecture d'etat (`townQuestStatus`) et l'enregistrement d'evenements (`recordTownEvent`). Les objectifs sont declaratifs : `item`, `visited`, `discovery`, `defeated`, `event`.
- Moteur : `case 'townsfolk'` compose le dialogue de l'habitant avec sa besogne (offre, rappel, objectifs coches, choix, remise) et traite les livraisons recues. `townQuestChoose` accepte, decide ou remet ; `completeTownQuest` paie or, experience et objet une seule fois et memorise la quete terminee.
- Evenements : `deliver:<quete>` en parlant au destinataire, `camp:<ville>` en se reposant au camp de la ville, `rift:<region>` a la fin d'une expedition. Le titre du feu de camp utilise desormais le nom de la ville au lieu de « Le feu de Clairval ».
- Sauvegarde : champ additif `townQuests` (`accepted`, `completed`, `events`, `choices`). Les parties anterieures se chargent avec des listes vides ; la validation borne les identifiants, les evenements connus et les valeurs de choix. Aucun changement de numero de version.
- Revue : `townsfolk-review.html` affiche pour chaque habitant sa besogne, son rappel et ses objectifs, ainsi que la lettre qu'il recoit le cas echeant.
- Verification : **161 tests Node passent** (154 avant), dont sept nouveaux dans `web/tests/town-quests.test.mjs` : une besogne par ville et neuf formes distinctes, cueillette payee une fois, livraison obligatoire avant paiement, veillee valide seulement au bon camp, choix paye selon la branche, cinq autres epreuves, et sauvegarde avec chargement des anciennes parties.
- Limites assumees : une seule besogne par ville et par habitant ; les quetes ne se declenchent pas selon la progression de la campagne ; les recompenses restent modestes ; aucun nouvel objet, aucune illustration et aucune quete de rue pour les neuf autres habitants.

## Les rumeurs des villes, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok continue fait tout pas a pas ») apres les besognes de trottoir. Le chantier reprend l'option « Rumeurs vivantes » : les habitants de rue ne disent plus seulement une phrase fixe, ils commentent ce que la campagne a change dans leur ville. Le principe est retenu ; la formulation des lignes reste une proposition d'ecriture a valider par le jeu.
- **Decision d'implementation, non imposee par l'utilisateur** : une echelle de rumeurs par ville, de sept ou huit etats, dont le premier vrai est prononce. La rumeur la plus locale et la plus recente passe avant les nouvelles du reste de Vaeloria. L'ordre retenu est : conclusion (`campaign.finale`), braise revenue (`flags.ending`), region liberee (`<region>.main` terminee), decision regionale (`campaign.choices`), besogne de rue terminee, moitie des feux (quatre regions principales), puis defaut. Clairval ajoute les remedes rendus et les profondeurs explorees avant la ligne par defaut.
- Module : `web/src/rumors.mjs` porte `RUMORS` (neuf villes, sept a huit entretiens `{label, when, text}`) et `rumorFor(game, townId)` qui renvoie le premier texte dont la condition tient. Chaque ligne nomme un fait precis de sa region : la roue des marees, la cloche fendue, le chenal libre, le puits du Prince aux sept reflets, le jardin d'Edda, le Cerf sans memoire, les forges de Braisevive, le premier chant de Belvedere.
- Moteur : dans `case 'townsfolk'`, la rumeur est ajoutee apres les trois repliques du resident et avant l'offre de besogne. Le dialogue garde donc sa forme, mais sa derniere ligne change avec la partie. Aucun nouvel etat, aucun objet, aucun compteur.
- **Compatibilite** : rien n'est sauvegarde. La rumeur se deduit a chaque dialogue de la progression deja presente dans la sauvegarde (`campaign`, `flags`, `townQuests`). Les parties existantes gagnent les rumeurs sans migration ni changement de numero de version.
- Revue : `townsfolk-review.html` affiche, sous les habitants, l'echelle complete de la ville avec son etiquette et son texte, de l'etat le plus local au defaut.
- Verification : **167 tests Node passent** (161 avant), dont six nouveaux dans `web/tests/rumors.test.mjs` : structure et fin par un defaut toujours vrai avec des textes ASCII tous differents, defaut entendu en debut de partie et braise qui le remplace, priorite conclusion > braise > region liberee, region liberee/decision/besogne qui parlent chacune dans leur ville, seuil exact de la moitie des feux, et rumeur reellement prononcee par un resident puis remplacee apres la campagne. `townsfolk.test.mjs` a ete ajuste : le dialogue d'un resident non donneur fait trois repliques plus une rumeur.
- Limites assumees : une seule rumeur par ville a la fois, donc les faits anciens ne sont plus entendus une fois remplaces ; les lignes sont fixes et ne varient pas selon l'heure, le lieu dans la ville ou l'habitante qui parle ; aucune rumeur propre aux gardiens, marchands ou enfants ; les autres regions du monde promis n'ont pas encore leurs echelles.

## Les donjons plus riches, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok continue fait tout pas a pas ») apres les rumeurs. Le chantier reprend l'option « Donjons plus riches » : les expeditions generees ne doivent plus etre une suite de cinq gardiens entre deux coffres. L'orientation est retenue ; le contenu precis reste une proposition d'ecriture a valider par le jeu.
- **Decision d'implementation, non imposee par l'utilisateur** : un evenement de salle ecrit par etage, de quatre natures, choisi par rotation avec la profondeur (`(profondeur - 1 + graine % 4) % 4`). Une expedition de trois etages montre donc toujours trois evenements differents, et la graine decide de leur ordre, de leur salle et du marchand nomme. Les evenements se posent dans une salle a gardien, jamais dans le hall d'entree ni la chambre finale.
- Les quatre natures :
  - **Autel des profondeurs** : choix entre deposer 12 or (vie et braise entieres, +15 experience) et poser la main (contact gratuit, +8 experience). Un seul usage.
  - **Marchand errant** : trois marchands nommes et ecrits (Clet, Oda, Bris) qui vendent elixir, fiole et materiau regional au prix du marche. Repeatable tant que l expedition dure, jamais enregistre.
  - **Dalle ancienne** : sauter coute `4 + 2 x profondeur` PV (jamais lethaux, au moins 1 PV restant) et donne 10 experience ; sonder avec 2 braise la desarme sans degat et donne 8 experience. Un seul usage.
  - **Gravure effacee** : une page d histoire propre a la region, 10 experience, lue une seule fois.
- Ecriture : `web/src/delve-events.mjs` porte les textes region par region (deux lignes pour l autel, la dalle et la gravure dans chacune des huit regions) et les trois marchands. Chaque autel, chaque dalle et chaque gravure sont differents ; les textes renvoient aux histoires regionales deja ecrites (la roue des marees, les cloches de mineurs, les sept marins, le faux soleil, les hivers comptes, les noms des arbres, le geolier, le copiste).
- Generation : `dungeons.mjs` place l entite apres la cache. Les identifiants sont `rift-<profondeur>.<nature>` (`altar`, `peddler`, `trap`, `echo`), donc independants de la graine et verifiables par la sauvegarde.
- Moteur : quatre cas dans `activate` (`delve-altar`, `delve-peddler`, `delve-trap`, `delve-echo`) et une action `delve` dans `choose` (`delveChoose`). La gravure donne son experience et disparait des l activation ; l autel et la dalle ouvrent un dialogue a deux choix. Le marchand reutilise les actions `buy` et `buy-material` deja en place.
- **Compatibilite** : les evenements a usage unique ecrivent leur identifiant dans `game.campaign.expedition.looted`, deja valide et deja filtre par `entities()`. `save.mjs` complete sa liste connue avec `DELVE_ONE_TIME_IDS`, construit statiquement dans `dungeons.mjs` : aucun champ nouveau, aucun changement de version, aucune migration. Le nombre de gardiens reste exactement quinze par expedition, donc la regle de recompense (`defeated.length === 15`) ne bouge pas.
- Rendu : `pilot-canvas.mjs` dessine l autel, la dalle et la gravure avec leur etiquette ; le marchand est un acteur existant (`art: bard`) nomme sur la carte. `app.mjs` classe les trois premiers en couleur magique ; `detailed-scene.mjs` ajoute une lumiere a l autel.
- Revue : `web/delve-review.html` et `web/src/delve-review.mjs` choisissent la region, la profondeur et la graine, rendent l etage reel et listent l evenement, ses textes, les gardiens, la cache et la descente. Captures headless verifiees sur un autel aux Marches noyees et une marchande a Port-Lanterne.
- Le dialogue de la faille annonce desormais l evenement de salle.
- Verification : **175 tests Node passent** (167 avant), dont huit nouveaux dans `web/tests/delve-events.test.mjs` : un evenement ecrit et deterministe par etage sur 384 combinaisons region/graine/profondeur, trois types differents dans une meme expedition, les textes propres a chaque region et les trois marchands, l autel paye une fois et retrouve vide apres sauvegarde, l offrande refusee sans or, la dalle qui coute des PV au saut et se desarme avec la braise, la gravure lue une fois, et le marchand qui vend puis reste jusqu a la fin de l expedition.
- Limites assumees : un seul evenement par etage et quatre natures seulement ; aucune salle secrete, aucun couloir piege, aucune rencontre aleatoire hors des cinq gardiens ; les evenements ne reagissent pas au niveau du joueur ni a la progression de la campagne ; l autel et la dalle se resolvent en un choix, sans jet ni risque reel ; les trois marchands partagent la meme silhouette.

## La neuvieme region, 4 novembre 2026

- Suite donnee par l'utilisateur (« ok continue fait tout pas a pas ») apres les evenements de profondeur. La question sur l'identite de la neuvieme region a recu la reponse « je te laisse choisir » : le choix ci-dessous est donc une **decision d'implementation deleguee**, pas une validation artistique ou narrative explicite de l'utilisateur.
- Proposition implementee : **Les Hautes-Landes** (identifiant `moor`), ville de **Ventepierre**, theme `moor`. Pays de vent, hautes herbes, tourbieres et pierres levees ; un peuple qui deplace son feu avec les saisons plutot que de le fixer. Gardienne : Orla. Recit principal : le feu qui change de place ; boss : le Berger de pierre ; materiau : tourbe fumeuse ; relique : braise des quatre vents.
- **Structure d'epilogue, pas de neuvieme feu** : `EPILOGUE_REGIONS` (moor) est ajoute a cote de `REGIONS` (les huit feux historiques) ; `ALL_REGIONS` sert au contenu, aux quetes, aux recipes et aux decouvertes, tandis que `REGIONS` continue de piloter les rumeurs de Carrefour, la porte de la Citadelle et le compteur « huit feux ». La porte du Carrefour vers `moor.town` (`road.moor`, glyphe `P`) ne s'ouvre que lorsque les huit regions principales sont terminees. Le journal et l'atlas n'affichent la route des Hautes-Landes qu'apres les huit feux ou une premiere visite.
- Contenu ecrit : cinq lieux (`moor.town`, `moor.wild`, `moor.shrine`, `moor.crypt`, `moor.keep`), trois quetes regionales, une enigme de pierre qui penche, deux pages de codex, une decision narrative (laisser les pierres bouger ou les fixer sur une carte), un boss, six creatures de bestiaire et un theme de donjon `moor` (motif `wind`, salles nommees Fosse de tourbe, Butte basse, Pierre levee, Abri des bergers, Cercle bas, Feu nomade).
- Habitants et services : Senn et Iselle sur le trottoir de Ventepierre, avec une besogne de rue (`moor.circle`, visite du Cercle des vents) ; Maelle, selliere, tient l'atelier et double la cape de laine feutree (+2 defense contre 3 tourbes) ; Loic tient l'auberge et deplace le point de repos. Dix villes, vingt habitants, dix besognes et vingt-deux salles au total.
- Decors : composantes ecrites dans `regional-scenery.mjs` (`ventepierre`, `cheminDesPierres`, `cercleDesVents`, `fossesDeTourbe`, `feuQuiMarche`) avec bruyeres, tourbieres, cercles de pierres, braziers et lignes de vent ; entrees `moor` dans les tables de rendu detaille, les variantes de props et les themes de donjon. Les placements de props et de maisons ont ete regeneres par les outils officiels : 343 regles de props, 44 maisons sur 22 facades dans 10 zones.
- **Compatibilite** : aucune collision ni entite historique des 45 lieux fixes n'a ete modifiee. Les cinq nouveaux lieux ajoutent leurs propres hashes a `tests/fixtures/world-v2-geometry.json` ; les 45 hashes anterieurs restent identiques. Les champs de sauvegarde restent inchanges et facultatifs ; une partie des huit feux continue de se charger sans connaitre `moor`.
- Verification : **175 tests Node passent**. Les tests de campagne, d'interieurs, de maisons, de props, d'habitants, de quetes de rue et de rumeurs ont ete etendus aux nouveaux totaux (50 lieux fixes, 27 quetes de campagne, 22 facades/salles/gardiens, 12 services, 20 habitants, 10 besognes, 58 fiches de bestiaire, 343 placements). Verification visuelle headless sous Chrome : titre, reprise d'une sauvegarde a Ventepierre, les cinq cartes en jour, l'atlas et le journal avec leur section epilogue. Trois libelles avaient ete troues ou rognes par des cellules bloquees ou une ligne de vent (`ATELIER`, `cercle des vents`, `QUATRE VENTS`, `pierres levees`) ; ils ont ete deplaces sur des rangees libres et recontroles.
- Limites assumees : la neuvieme region reprend exactement la forme des huit precedentes (cinq lieux, trois quetes, un boss, un donjon) ; elle n'ajoute aucune mecanique nouvelle. Ses decors, ses textes et ses personnages restent une proposition a valider par l'utilisateur. Orla reutilise le portrait de Nelle et le Berger de pierre la silhouette du Colosse sourd, faute d'illustrations propres ; ces reemplois sont des propositions visuelles, pas une validation artistique. La porte reste invisible dans le jeu tant que les huit feux ne sont pas reunis, donc le contenu n'est pas accessible en debut de partie. Les autres regions du monde promis restent a ecrire.

## Refonte du rendu de la carte : l'atlas de cases, 4 novembre 2026

> Historique : cette etape est **remplacee** par le rendu raster au glyphe (section suivante). L'atlas reste dans le code en repli (`renderer: 'atlas'`) et dans les pages de revue.

- Demande utilisateur : « Le gros probleme actuel c'est le rendu et le moteur c'est pas bon du tout », avec six depots de reference sur l'ASCII anime et les moteurs ASCII. La cible exprimee reste le rendu de l'ASCII MMORPG d'Ansenjeo. Les references techniques n'ont pas pu etre regardees en video (X renvoie 402, Instagram/TikTok non recuperables) ; les depots cites ont servi de repere de grammaire, pas de source copiee.
- Diagnostic du rendu precedent : la scene detaillee dessine huit caracteres par case horizontale et quatre par case verticale, soit une grille de 520 x 108 dans un panneau d'environ 950 pixels. Chaque glyphe tombait sous deux pixels, d'ou une apparence de neige visuelle sans structure lisible, et aucune composition ni lumiere ne venait compenser.
- **Decision d'implementation, reversible** : la carte jouable est peinte par un **atlas de cases** ; chaque case du plan ecrit (65 x 27) devient deux caracteres de large sur une ligne, ce qui garde une cellule carree et permet d'afficher toute la carte. La scene detaillee et `PilotCanvas` sont conserves intacts pour leurs tests et leurs pages de revue ; la bascule « Vue classique » reste disponible.
- Module de projection : `web/src/tile-scene.mjs` lit `area.tiles`, `area.colors` et `area.blocked` sans jamais les modifier. L'eau prend `~ ~`, les obstacles doublent leur glyphe ecrit (un `#` si la case est vide), les lettres ecrites dans le plan restent une simple enseigne non doublee, et le sol ouvert recoit des tampons de deux caracteres tires de `field()` et `hash()` pour garder des clairieres vides au lieu d'un tapis uniforme. Une etiquette deja ecrite dans la matrice (`AUBERGE`) n'est pas redessinee au-dessus.
- Module de peinture : `web/src/tile-canvas.mjs` compose, du fond vers l'avant, un champ de couleur de terrain lisse (un pixel par case, agrandi au plus proche puis adouci par un filtre de flou proportionnel a la taille de police), les glyphes eclaires par la lune ou le soleil et par les feux, les ombres portees des structures, des ombres de nuages qui derivent en mode `multiply`, l'eau animee, les entites, le voyageur en deux lignes avec ombre de contact et marqueur `v`, les enseignes restantes et une vignette. La camera suit le voyageur avec un amortissement.
- Integre : `game-map-canvas.mjs` construit l'atlas depuis la scene deja existante et lui transmet les lumieres de feu et les etiquettes de la scene detaillee ; `app.mjs` expose le zoom `[12, 15, 18]` et le contraste jour/nuit. Au-dela de 18 les deux caracteres par case ne remplissent plus la surface, d'ou l'arret du zoom a cette taille.
- Revue : `web/comparison-review.html` et `web/src/render-review.mjs` affichent la meme zone, le meme voyageur et la meme lumiere avec les deux moteurs, en glissiere ou cote a cote ; choix de la zone, du jour et de l'animation. Page en lecture seule, sans sauvegarde.
- Regles inchangees : toute la logique de deplacement, d'interaction, de combat, de quete et de sauvegarde passe toujours par `engine.mjs`. L'atlas est une projection de lecture. Aucune collision, entite ou position de passage des 50 lieux fixes n'a ete modifiee, et aucun champ de sauvegarde n'a ete ajoute.
- Verification : **182 tests Node passent** (175 avant), dont sept nouveaux dans `web/tests/tile-atlas.test.mjs` : conformite imprimable et palette sur chaque zone du monde, invariance des collisions et entites, determinisme, structure ecrite qui ne disparait pas dans le sol ouvert, regles d'enseigne et d'eau, dessin complet du peintre avec un faux canvas, et echantillonnage du terrain cache a la resolution de l'ecran (correction d'un cadrage casse en ecran HiDPI). Recette Chrome (CDP headless) : partie neuve, zoom 12 vers 18 et retour, bascule jour/crepuscule, vue classique et retour, marche reelle de Clairval (30,19) a la porte des bois (63,14) et entree dans Roncenoire, sans erreur de console. Captures dans `web/artifacts/verify-moor-20261104/`, dossier ignore par Git.
- Limites assumees : la carte reste en 65 x 27, donc la densite d'un MMO n'est pas atteinte ; l'atlas ne remplace pas les illustrations et ne change pas la repetition des compositions regionales ; les personnages de carte gardent leurs petits sprites, seuls les portraits et illustrations de combat restent les assets images vers ASCII. La validation artistique du resultat reste a faire par l'utilisateur.




## Reference Ansenjeo regardee pour de vrai, 4 novembre 2026

- L'utilisateur a ouvert une session de debogage dans son propre Chrome (`chrome://inspect/#remote-debugging`, port 9222). Le projet contient maintenant `web/artifacts/browser/cdp.mjs` (attachement, onglets, capture, evaluation), `ig-reels.mjs` (images extraites d'un reel a des instants choisis) et `ig-post.mjs` (legende, commentaires, reponses deplies). Dossier ignore par Git ; ce sont des outils de lecture, pas du code du jeu.
- Ce qui a ete lu : les legendes, les commentaires et les **reponses de l'auteur** sous « Lets talk about visuals », « Water reflection test », « Normal map test », « Fixing the map » ; des images prelevees sur toute la duree de ces reels. Le detail est dans `docs/REFERENCE_ANSENJEO.md`.
- Confirmations de l'auteur : « characters and enemies are 3d with custom renderer, environment and other things are grids with symbols » ; « it's not only ascii shader » ; chaque matiere doit avoir « its own unique grid of symbols » (ecailles, herbe qui pousse vers le haut, ecorce) ; il a bati le moteur de rendu en **JavaScript** avec Claude Code. Les personnages sont **modelises en Three.js puis convertis par un shader**, et les assets sont dessines a la main : « I drew all the assets myself too, and built a converter based on the same principles ». Il a d'abord essaye le tout-3D et l'a rejete (« it looked really boring... You couldn't do cool stuff with the grass »). La palette de symboles sert aussi au createur de personnage.
- Detail d'animation confirme par les images et les spectateurs : **l'herbe se courbe au passage du personnage** ; la lune et les ondulations doivent suivre la camera (parallaxe), pas le personnage.
- Consequence : **l'atlas de cases ne peut pas atteindre cette reference**. Une case = un glyphe fixe est une impasse. La cible est un echantillonnage de la scene a la resolution des glyphes, avec une couleur et un glyphe par cellule choisis selon la luminance rendue, des rampes propres a chaque matiere, des brins et des ecailles poses individuellement, une lumiere directionnelle avec normales, des ombres portees, une eau a stries reflechissantes et une brume. La palette de reference est sombre et tres contrastee.
- Statut au 4 novembre, apres lecture de la reference : l'utilisateur a autorise la refonte correspondante (« si tout est bon oui il faut faire la refonte correspondant »). Le remplacement de l'atlas par un rendu raster au glyphe est donc decide et implemente ; voir la section suivante.

## Rendu raster au glyphe, 4 novembre 2026

- **Decision confirmee par l'utilisateur** : refonte du rendu de la carte pour se rapprocher de la reference Ansenjeo, en tirant parti du fait que les caracteres peuvent etre orientes et animes. La carte jouable n'est plus peinte par un atlas de cases mais par un echantillonnage du plan a la resolution des glyphes.
- **Implemente** : `web/src/raster-scene.mjs` echantillonne chaque plan a `CELLS_PER_TILE = 2`, soit 130 x 54 cellules pour 65 x 27. Il produit des tampons de materiau (quinze materiaux), de ton, de hauteur, de motif explicite, d'eau, de rive, d'inclinaison, de sol, de lumieres et de cartouches. Chaque materiau a sa propre trame : touffes d'herbe a hauteur variable avec tiges inclinees et fleurs blanches, toits a joints et tuiles, chemins a bords pointilles, eau a longues ondulations, etc.
- **Implemente** : `web/src/raster-canvas.mjs` derive des normales du champ de hauteur, applique un eclairage directionnel (nuit et jour), des ombres portees, des bevels sur les pentes fortes, une nappe de clair de lune, un halo chaud autour des feux, une eau animee a stries et une rive claire. Le voyageur et les ennemis sont des sprites multi-lignes dessines selon l'orientation et la demarche.
- **Implemente** : `shadeVolume` eclaire chaque glyphe du voyageur et des creatures comme un volume, avec la meme lumiere directionnelle que le terrain. Le corps est traite comme un cylindre : les colonnes loin de l'axe s'ecartent de la lumiere, le sommet regarde le ciel, les pieds tombent dans l'ombre. Les personnages ne sont donc plus teintes ligne par ligne mais eclaires, avec un flanc clair et un flanc sombre coherents avec l'herbe derriere eux.
- **Implemente** : `castShadow` projette l'ombre du voyageur et des creatures sur le sol, dans la direction opposee au vecteur lumineux, avec un degrade qui s'efface a la pointe. L'ombre tourne avec la bascule jour/nuit comme les ombres portees du relief, et une tache sombre serree reste sous les pieds.
- **Implemente** : `RasterCanvas.bendGrass` fait plier l'herbe autour du voyageur, comme dans la reference : les cases d'herbe dans un rayon de 6,6 glyphes sont effacees de la couche cuite puis redessinees, couchees sous les pieds (`,`, `'`) et de plus en plus dressees vers le bord du rayon, la tige s'inclinant du cote oppose au personnage. La passe est sautee avec les animations en pause ou en mouvements reduits, et ne touche que le materiau herbe.
- **Integre** : `game-map-canvas.mjs` choisit le raster par defaut (`renderer: 'raster'`) et conserve l'atlas par `renderer: 'atlas'` pour les revues et comme repli. La camera, la bascule jour/nuit et la vue classique sont inchangees. Le fond est cuit une fois par zone, lumiere, taille de police et densite d'ecran.
- **Regles inchangees** : aucune collision, aucune entite, aucune position de passage des 50 lieux fixes ni des etages n'a ete modifiee ; aucun champ de sauvegarde n'a ete ajoute. Le raster ne fait que lire le plan.
- **Verification** : **195 tests Node passent** (182 avant la refonte), dont dix nouveaux dans `web/tests/raster-scene.test.mjs` : conformite imprimable et typage complet sur toutes les zones, invariance des collisions et entites, determinisme et hauteur des toits, trames non vides, brins d'herbe plus nombreux que les clairieres et rive d'eau, dessin du peintre sans navigateur (plus de 1000 glyphes, voyageur, entites, cartouche, eau), echantillonnage du fond cache a la resolution de l'ecran, herbe qui s'ecarte du voyageur sans toucher un sol qui n'est pas de l'herbe, ombrage volumique des personnages (flanc eclaire, flanc sombre, sommet plus clair que les pieds, creature dessinee sur plusieurs lignes), et ombre portee des personnages orientee a l'oppose du vecteur lumineux, y compris quand la lumiere change. Trois autres tests couvrent le sprite du voyageur issu du modele 3D (voir la section suivante). Rendu verifie par captures CDP headless sur plus de dix iterations (village de nuit, jour, gros plan de toiture) sans erreur de console, plus une comparaison de la meme image animation active / animation en pause pour isoler l'effet de l'herbe.
- **Revue** : `web/comparison-review.html` et `web/src/render-review.mjs` opposent maintenant le rendu fin historique au raster, avec la meme zone, le meme voyageur et la meme lumiere.
- **Statut non valide** : la qualite artistique du rendu n'a pas encore ete jugee par l'utilisateur ; la lisibilite sur petit ecran et la charge sur appareil modeste restent a verifier. Les sprites low-poly animes et la conversion des props demeurent en revue, sans integration dans ce rendu.
- **Ecarts connus avec la reference** : la lune n'a pas de parallaxe liee a la camera. L'herbe se courbe au passage du voyageur, le voyageur comme les creatures sont eclaires comme des volumes par la meme lumiere que le terrain, ils y projettent une ombre, et le voyageur sort desormais d'un modele 3D converti (voir ci-dessous). Les ecarts restants sont notes dans `docs/REFERENCE_ANSENJEO.md` comme non couverts.
- **Correction du 5 novembre** : une version precedente de ce document affirmait que Blender n'etait pas installe sur cette machine. C'etait faux. Blender 5.2.1 LTS est present a `C:/Program Files/Blender Foundation/Blender 5.2/blender.exe`, qui est justement le chemin par defaut code dans le projet ; il n'est simplement pas sur le PATH. Les rendus low-poly sont donc regenerables localement, et le pipeline ci-dessous a ete execute de bout en bout.

## Voyageur issu du modele 3D, 5 novembre 2026

- **Decision confirmee par l'utilisateur** : le voyageur doit utiliser davantage de glyphes que la premiere conversion 7 colonnes (« ansenjoe utilisait plus de character que ca ») et sortir du modele 3D low-poly, pas d'un dessin ecrit a la main.
- **Implemente** : `web/tools/build-raster-hero.mjs` rend les quatre directions du voyageur avec Blender, convertit les planches avec `web/tools/convert-raster-sprite.py`, puis empaquette le resultat dans `web/src/raster-hero.mjs`. Le rendu du modele reste la source unique : silhouette, couleurs et trois poses de marche viennent des images, aucun glyphe n'est ecrit a la main.
- **Implemente** : la conversion travaille sur un recadrage commun aux quatre planches, pour qu'un personnage qui se retourne ne change pas de taille. Les cellules sous le niveau du fond deviennent des espaces, ce qui decoupe la silhouette dans le rectangle au lieu de laisser les coins noirs diluer la rampe.
- **Implemente** : `--levels` regroupe le corps en quelques couleurs plates (6 par defaut) au lieu de suivre chaque degrade du rendu. Une rampe continue sur douze colonnes redevient une masse bruitee ; des regions plates font lire la capuche, le visage, la cape et les jambes comme des formes separees.
- **Implemente** : le sprite fait **12 colonnes sur 16 lignes**, contre 7 colonnes au premier essai. Le peintre l'ancre sur sa derniere ligne ecrite, donc sur l'ombre portee, et non sur le bas de la grille : le cadre garde de l'air sous les bottes, et sans cet ancrage le personnage flottait au-dessus de son ombre.
- **Implemente** : le rendu ne releve plus les couleurs par une constante ajoutee, qui blanchissait la cape. Une courbe de puissance garde les braies sombres lisibles sans eclaircir les hautes lumieres, et la teinte nocturne refroidit l'ensemble.
- **Decision en attente** : a `CELLS_PER_TILE = 2`, un personnage de 12 colonnes mesure six cases de large, soit pres d'un quart de la hauteur de la carte. Passer plus haut (16 colonnes et davantage) demanderait d'augmenter la densite du monde, donc de perdre la vue d'ensemble du village et de redessiner la composition. L'essai a `CELLS_PER_TILE = 3` a ete fait puis annule : la carte debordait de la fenetre et la lecture d'ensemble etait perdue. Le choix reste ouvert et n'a pas ete tranche par l'utilisateur.
- **Verification** : **195 tests Node passent**, dont trois nouveaux qui controlent la grille du sprite (dimensions, glyphes imprimables, couleurs), la silhouette decoupee et non pleine, et la difference entre poses de marche et de repos. Le rendu a ete verifie par captures CDP en gros plan, de nuit et avec le rendu de jour.

## Calibration du rendu sur la capture de reference, 5 novembre 2026

- **Methode** : pour repondre a la question « est-on au meme niveau que le projet d'Ansenjeo ? », la comparaison ne se fait plus de memoire mais sur les captures reelles (`web/artifacts/browser/ig/`) : statistiques de luminance et de couleur par region, mesurees avec Pillow, puis captures CDP du jeu avec la meme region (`web/artifacts/raster/shot.mjs`).
- **Diagnostic** : le champ etait un tapis noir sous des brins presque blancs, ce qui se lisait comme de la pluie et non comme une prairie. Trois causes mesurees : le sol sous les glyphes valait `#373f35` multiplie deux fois par 0,35, la nappe de clair de lune montait a x1,9 une fois elevee a la puissance 1,4, et le bonus d'energie de l'herbe (`x1,5`) s'ajoutait par-dessus.
- **Corrige** : le sol d'herbe prend l'encre `#647f57`, la meme famille que les glyphes, et recoit la teinte nocturne comme eux ; la nappe est ramenee a 0,58..1,32 et elevee a 1,1 ; le bonus d'herbe tombe a `x1,12` ; les brins passent de 5..9 cellules a 2..4, dans une bande de 5 cellules, et les cases entre deux brins recoivent un petit glyphe au lieu d'un espace.
- **Corrige** : le halo des lanternes est reduit (rayon x1,05 au lieu de x1,6, opacite 0,14/0,05 au lieu de 0,22/0,09). Additionne sur tout le village, il peignait une brume brune sur la prairie.
- **Corrige** : la pierre et les toits prennent l'encre 12 (`#acbcb0`) au lieu de 23 (`#756e5c`). Dans la reference, la pierre est la surface batie la plus claire, nettement au-dessus de l'herbe.
- **Mesure apres correction** (region de prairie, meme cadrage) : reference `moyenne (43,6 / 52,1 / 55,5)`, hauts a 155, 1,5 % au-dessus de 140 ; rendu `moyenne (43,2 / 53,0 / 47,4)`, hauts a 169, 1,7 % au-dessus de 140. La luminance est donc a parite ; l'ecart restant est dans le bleu, la reference etant plus froide de huit points.
- **Implemente** : la caméra garde quatre tailles `[11, 14, 20, 26]` ; les deux plus proches existent pour retrouver le cadrage serre de la reference, ou chaque glyphe redevient lisible. Le defaut reste 14 px, qui montre tout le village.
- **Statut non valide** : ces reglages sont une calibration mesuree, pas un jugement artistique. L'utilisateur doit encore valider le rendu.
- **Verification** : **195 tests Node passent** apres la calibration ; captures de nuit, de jour et aux quatre zooms sans erreur de console.

## Passe qualite du rendu, 5 novembre 2026

- **Demande confirmee par l'utilisateur** : pousser le rendu au meilleur niveau possible, jusqu'a depasser la reference si c'est atteignable (« on doit vraiment avoir les meilleurs rendus et la meilleure qualite possible, voire limite mieux que ce que fait Ansenjeo »).
- **Implemente** : le sol sous les glyphes n'est plus une couleur par case du plan etiree et floutee a l'ecran (ce qui fondait chaque bord de materiau en tache), mais un tampon a la resolution des cellules, `scene.groundCell` (130 x 54), avec un grain par cellule et une **ombre de contact** : une cellule qui se trouve sous un voisin plus haut perd jusqu'a la moitie du ciel. Le pave garde son bord, le mur est pose sur sa pelouse.
- **Implemente** : la prairie n'est plus d'une seule valeur. Une nappe de bruit lent (0,58..1,46) module le sol d'herbe et de marais, ce qui fait apparaitre des zones d'ombre et de lumiere a l'echelle de quelques cases.
- **Implemente** : **bloom** de post-traitement. Une copie du cadre reduite au quart, floutee et recomposee en `screen` a 20 % : c'est ce qui fait que les taches de lumiere (fleurs, cretes d'eau, pierre eclairee, lanternes) debordent au lieu de rester des glyphes plats. Sauté en mouvements reduits, et protege par `try/catch` si le contexte ne gere pas `filter`.
- **Implemente** : **motes** flottant sur la prairie, trente-quatre points lents et pulsants en `screen`, purement atmospheriques. Ils mettent de l'air entre la camera et le champ.
- **Corrige** : le sol d'herbe est plus sombre (0,42 la nuit au lieu de 0,52), les brins sont moins lumineux que les hautes lumieres (tige 112, pointe 196), les cases entre deux brins gardent un glyphe plus visible (ton 70), les clairieres sont reduites (`tuft < 0,18`) et gardent tout de meme des marques, et le sol des toits passe de l'encre 9 (brun) a l'encre 23, ce qui detache les toits de la prairie.
- **Mesure apres la passe** (meme cadrage de prairie) : reference `moyenne 53,9`, ecart-type `30,2`, p10 `19`, p50 `49`, p90 `91` ; rendu `moyenne 52,6`, ecart-type `27,5`, p10 `32`, p50 `44`, p90 `83`. La moyenne et la mediane sont donc a parite ; le rendu reste un peu moins profond dans les ombres (p10 32 contre 19).
- **Limite levee le meme jour** : la reference est filmee en perspective 3/4, avec des tours et des murs qui ont une vraie face verticale. Une version precedente de cette note concluait que la carte vue du dessus interdisait d'extruder les batiments ; cette conclusion est fausse. L'utilisateur a confirme la direction 3/4 et la projection oblique est implementee (voir la section suivante).
- **Statut non valide** : la passe est mesuree et capturee (nuit, jour, quatre zooms), pas encore jugee par l'utilisateur.

## Perspective 3/4 confirmee et structures en volume, 5 novembre 2026

- **Decision confirmee par l'utilisateur** : « Oui je veux une perspective 3/4 comme le projet de ANSENJEO je te l'avais deja dis. » Cette decision remplace la lecture « carte vue du dessus uniquement » qui figurait dans les notes precedentes. La carte reste lue depuis le plan : aucune donnee de collision, d'entite ou de passage n'a ete touchee.
- **Implemente — projection oblique** : chaque materiau bati a une hauteur dans `LIFT_OF` (`web/src/raster-canvas.mjs`), en dixiemes de cellule : toit 32, pierre 29, bois 26, cristal 22, feuillage 18, or et panneau 12, sol 0. Une structure est peinte a trois endroits : sa face superieure a `gy - steps`, sa face sud entre le plan et cette hauteur, et une face est d'une colonne a `gx * cw + cw * 0,55`. Le parcours de haut en bas garde l'occlusion : une structure proche cache celle qui est derriere.
- **Implemente — masque de couverture** : un `Uint8Array` note chaque cellule qu'une face de structure recouvre. `drawGlyph` et la boucle du voyageur sautent ces cellules, de sorte qu'un personnage derriere une maison est cache par elle au lieu de flotter devant la facade.
- **Implemente — toit a deux pans** : le peintre mesure l'etendue du bati dans le plan (bornee a douze cellules pour ne pas traverser une rangee de maisons jointives), place la crete au milieu et eclaire les deux pans differemment. Le pan lointain s'assombrit vers son egout, le pan proche reste clair, et la ligne de crete (`^` / `=`) est la plus lumineuse de la construction. Les tuiles sont des marques denses (`#`, `%`) en rangs alternes avec un joint oblique tous les cinq glyphes : `-` et `=` laissaient un vide entre deux cellules qui se lisait comme un lattis, pas comme de l'ardoise.
- **Implemente — facade** : sous l'avant-toit, une corniche, puis des montants de bois (`|`) tous les cinq glyphes sur un remplissage dense, et un socle. La pierre est posee en appareil a joints decales, ce qui fait lire une surface comme de la maconnerie au lieu d'une grille. Une fenetre s'ouvre sur un rythme de baies, `o` chaud la nuit et `o` froid le jour : la maison se lit a toute heure.
- **Implemente — voyageur a l'echelle** : le sprite de 12 colonnes est dessine a 0,70 de la cellule (`heroScale`) avec sa propre police. A taille de cellule il faisait six cases de large, aussi large qu'une chaumiere ; a 0,70 il garde le detail du modele et reprend une taille de personne. L'ancre reste le pied, l'ombre portee et la tache de contact suivent la meme echelle.
- **Corrige — conversion du sprite** : la rampe de `web/tools/convert-raster-sprite.py` devient `.:-=+*%8#`. `@` et `0` se lisent comme des anneaux a la taille de la carte et saturaient le corps en une colonne de donuts. Le sous-echantillonnage recoit un leger passage d'accentuation (`UnsharpMask`), et la rampe continue est reglee a gamma 0,9 avec 10 % de contraste coupe aux deux bouts. La silhouette porte desormais six niveaux distincts ; le glyphe le plus frequent reste sous 60 % des cellules encrées.
- **Verification** : **197 tests Node passent**, dont deux nouveaux : le voyageur est texture et non une colonne d'un seul glyphe (au moins six glyphes distincts, aucun `@`), et seules les structures montent dans le tampon `lift` (toit, pierre, bois, feuillage, cristal, or, panneau), la plus haute atteignant au moins deux cellules. Captures CDP de nuit, de jour et au premier zoom, sans erreur de console.
- **Statut non valide** : la qualite du rendu 3/4 n'a pas encore ete jugee par l'utilisateur. Les maisons lisent comme des volumes poses sur la prairie ; il reste a decider si une silhouette de pignon, une cheminee et une porte valent le cout de glyphes supplementaires.
- **Verification** : **195 tests Node passent** ; captures CDP sans erreur de console ; comparaison cote a cote produite dans `web/artifacts/raster/compare.png`.


## Densite des matieres et lumiere interieure, 5 novembre 2026

- **Suite du mandat confirme** : « Oui fait » validait le plan propose — finir la lecture « batiment » en 3/4 (cheminee, porte, pignon, ombre portee, bande d'occlusion en pied de mur), puis auditer la projection oblique partout (interieurs, donjons, regions desert / neige / cristal) aux quatre zooms, de jour comme de nuit.
- **Diagnostic commun** : la plupart des defauts restants n'etaient pas des defauts d'eclairage mais des defauts de *densite*. Un motif qui pose une marque dans chaque cellule transforme une surface en tapis : prairie en pluie, desert en averse, neige en gravier, pave en demi-teinte, sol d'auberge en route, bois en moquette de points. Le sol sous les glyphes existe precisement pour porter la surface quand les marques se rarifient.
- **Implemente — prairie** : le champ de touffes etait lent en y et rapide en x, donc chaque touffe devenait une colonne verticale de plusieurs cellules : une tige par colonne, meme rythme, du haut en bas de la carte, c'est-a-dire de la pluie. Le champ est desormais quasi isotrope, une touffe n'occupe que deux colonnes sur cinq (les autres restent sombres, ce qui separe les brins au lieu de les aligner en palissade), les brins font une a deux cellules, les fleurs sont trois fois plus rares, la pointe tombe de 208 a 178 et l'inclinaison de 0,34 a 0,22 cellule : au soleil, une pointe a 208 et une inclinaison forte blanchissaient le champ et le faisaient lire comme une averse. `bendGrass` accepte aussi les marques basses (`.`) pour que le passage du voyageur couche vraiment l'herbe d'une touffe.
- **Implemente — feuillage** : une seule octave a l'echelle de la cellule mettait le meme `o` partout et le bois se lisait comme un champ de bulles. Deux octaves font des houppes de la taille d'un arbre, la ombre entre deux houppes est laissee ouverte (aucun glyphe), et surtout la surélévation suit le champ de houppes (12 a 26 dixiemes, contre 16 uniformes) : un arbre depasse enfin son voisin, et les vides entre houppes restent au sol.
- **Implemente — marais** : `marsh` est la matiere du sol forestier de ce jeu (972 cases du plan). Un motif par cellule en faisait un tapis pointille qui se lisait comme du gravier. Des touffes de joncs (`"`, `;`, `,`) se regroupent, le sol mouille entre elles reste ouvert, et les mares ne gardent qu'un reflet rare (`~`).
- **Implemente — sentier** : les marques couvraient sept cellules sur huit. Un sentier reste un sentier avec un tiers de sol nu, et les forets du jeu en sont couvertes : c'est ce qui rendait le sol du bois un tapis.
- **Implemente — pave** : le dallage libre posait un `#` toutes les trois cellules dans les deux axes, ce qui formait une trame de demi-teinte (le « circuit imprime » d'une version precedente, sous une autre forme). Les joints sont maintenant decales par assise (`hash(course) % 4`), les dalles different, et leur face est laissee a la nappe avec une eclaboussure ou deux.
- **Corrige — nappe du desert et de la neige** : la nappe est la moitie du cadre. Le sable prenait l'encre 9 (brun) et la neige l'encre 12 (gris sauge), donc le desert se lisait comme de la boue et la neige comme de l'ardoise mouillee. Le sable passe a l'encre 10 (`#dbb980`) et la neige a l'encre 33 (`#b7d8e8`), et la nappe de jour monte de 0,50 a 0,62 (nuit 0,34 a 0,38) : a 0,50 la prairie de jour devenait un marais olive sombre. La meme valeur sert a la passe qui repose l'herbe sous le voyageur, pour qu'elle efface vers la bonne couleur.
- **Corrige — interieurs** : les murs de pierre interieurs gardent l'appareil a joints decales au lieu d'un `#` uniforme qui se lisait comme un grillage clair. La teinte nocturne d'un interieur est chaude (`1,14 / 1,00 / 0,82`) et partagee par la nappe et les faces : une taverne eclairee a la chandelle prenait le clair de lune et devenait cyan.
- **Outillage** : `web/artifacts/raster/dump-layer.mjs` projette un contexte 2D factice sur le peintre et rejoue la couche cuite en texte (un caractere par cellule, couleurs sur demande). C'est ce qui a permis de diagnostiquer chaque matiere sans navigateur, et de constater que le « champ de bulles » d'une zone venait du marais et non du feuillage.
- **Verification** : **199 tests Node passent**, dont deux nouveaux dans `web/tests/raster-scene.test.mjs` : le terrain ouvert (sable, neige, pave) garde plus de 40 % de cellules vides, et un interieur pose des planches (`board`, plus de 200 cellules) sans fenetre, alors que le village reste exterieur. Captures CDP de nuit et de jour sur `village`, `forest`, `dunes.wild`, `frost.town`, `veil.town`, `in-village-auberge` et `rift-1`, sans erreur de console.
- **Statut non valide** : ces reglages sont mesures et captures, pas encore juges par l'utilisateur. Les ecarts connus restent la parallaxe de la lune et le scintillement de son reflet sur l'eau.

## Retour utilisateur du 5 novembre 2026 : « ca ne ressemble pas a Ansenjeo »

- **Critique recue** : « ca manque terriblement de detail, on distingue les textures en ascii art et clairement les contours des objets dans son projet, et dans son projet ce n'est pas construit via des cases, et les characters ne sont pas places dans des grilles ». Puis : « la plupart des assets sont des modeles 3d lowpoly qui sont transformes en vues ascii ». C'est la description de la technique de la reference, et elle est exacte : elle indique la direction a suivre, pas seulement un jugement.
- **Cause racine acceptee** : le rendu peint **un glyphe par cellule, a l'alignement exact de la grille**, et remplissait les cellules vides depuis la rampe de matiere. Deux consequences : la trame se lit avant le dessin, et les cellules vides portaient une marque (`o`, `%`, `,`) qui transformait le sol en tapis.
- **Implemente — suppression du remplissage par rampe** : une cellule sans motif ne prend plus de glyphe de rampe hors structure surelevee. Sur le village, cela retirait 784 cellules de pierre et 1 240 cellules au total qui posaient des `o` sur la chaussee. La rampe reste utilisee pour les faces en volume (murs, toits), qui doivent effectivement etre denses.
- **Implemente — brins d'herbe** : la prairie ne seme plus de ponctuation (`,`, `.`) ; un brin est une tige sombre (`|`) surmontee d'une pointe claire incline e par le vent, et le sol entre deux brins reste a la nappe. Une pointe sur trois seulement est claire : une pointe eclairee sur chaque brin faisait tomber la pluie.
- **Implemente — nappe de prairie assombrie** : le lavis d'herbe passe a 0,58 de sa valeur (les autres matieres gardent la leur). Une prairie porte des brins sur un sol sombre ; une nappe claire avec des traits dessus se lit comme une averse.
- **Implemente — sentier** : plus de bordure en pointilles (elle tombait sur une bande entiere de la route, a deux cellules par case) et un grain qui couvre une cellule sur cinq au lieu de deux sur trois. Les chips brillantes `o` sont supprimees.
- **Implemente — desalignement** : chaque marque de sol est decalee d'une fraction de cellule par un hash fixe (0,58 cellule en x, 0,44 en y) et l'inclinaison des pointes est conservee. C'est le premier pas pour que la trame de cellules cesse de se lire.
- **Implemente — cadrage par defaut** : `mapZoom` passe de 1 (14 px) a 2 (20 px), le cadrage que la reference emploie. A 14 px la carte montre 130 x 54 glyphes et chaque case fait 7 px : aucune texture d'objet ne peut y etre lisible. Le detail n'existe qu'a partir de 20 px.
- **Verification** : **199 tests Node passent**. Captures CDP jour et nuit sur `village` aux zooms 14, 20 et 26 px, sans erreur de console.
- **Reste a faire, et c'est le chantier decisif** : peindre les **assets depuis les modeles low-poly** au lieu de les fabriquer case par case. L'infrastructure existe deja et n'est pas branchee sur le rendu raster : `assets/lowpoly/houses.json` (44 maisons), `props.json` / `playable-props.mjs` (343 decors, quatre orientations, 64 x 32 glyphes), `house-placement.json`, et `pilot-canvas.mjs` qui sait deja composer ces sprites avec ombre, variation et occlusion. Il faut (1) les dessiner dans `raster-canvas` a leur propre resolution de glyphes, independante de la grille de la carte, (2) supprimer la peinture procedurale des emprises couvertes par une maison, (3) prolonger le pipeline Blender aux assets manquants.
- **Statut** : ameliorations mesurees et capturees, **pas encore jugees** par l'utilisateur ; le rendu reste en deca de la reference sur les contours et la lisibilite des batiments.

## Analyse directe des rendus d'Ansenjeo et passe « densite + matiere », 5 novembre 2026

- **Mandat** : « Fais en sorte qu'on ait les memes rendus visuels que ceux proposes par Ansenjeo, je te laisse voir et analyser les rendus proposes par Ansenjeo. » Les images ont ete ouvertes et lues cette fois directement (`web/artifacts/browser/ig/`), et non resumees de memoire.
- **Ce que montrent les images, mesure** : la reference ne laisse **aucune surface vide**. Le sol y est couvert bord a bord d'un grain tres fin, et ce qui le distingue d'un tapis n'est pas la rarete des marques mais (a) leur **taille** — ce sont les plus petits glyphes du jeu, `. , ' ` : ; "` — et (b) la **dispersion de leurs valeurs**, du presque noir jusqu'a la haute lumiere. Les seules taches vraiment claires sont des fleurs blanches isolees et des reflets. Les objets (monolithe, arbres, personnages) se detachent par un **contour franc** et une texture interne ordonnee (appareil de pierre, houppe de feuillage), pas par une couleur plus vive que le sol.
- **Diagnostic corrige** : la passe precedente avait conclu « trop de marques partout » et rendu les surfaces *rares*. C'etait la correction du mauvais defaut : le probleme etait la **repetition d'un meme glyphe**, pas la couverture. Une surface vide n'est pas une surface au repos, c'est un trou dans le cadre.
- **Implemente — densite de couverture** : prairie, sentier, sable, neige, marais et dallage libre passent d'environ 20-35 % de cellules marquees a 85-100 %. Le garde-fou a change de nature : le test « open terrain keeps open cells » a ete remplace par « open terrain is covered in texture rather than in one repeated glyph », qui exige une couverture superieure a 60 %, au moins cinq glyphes distincts sur une surface plate, et aucun glyphe au-dela de 60 % des cellules marquees. C'est le vrai defaut (« tapis de `o` ») qui est desormais surveille.
- **Implemente — prairie sans pluie** : la tige `|` est retiree de la quasi-totalite des cellules. Elle ne subsiste que sur les brins hauts que le vent courbe (environ 3 % des cellules), parce qu'une barre verticale repetee dans une colonne, decalee par le jitter, dessinait des traînées diagonales qui se lisaient comme de la pluie. Le champ est un grain de traits courts, du noir (valeur 16) au clair (valeur 220), avec une fleur blanche pour deux cents cellules.
- **Implemente — sentier sombre** : le grain d'un chemin doit etre *sous* la nappe, pas au-dessus. Les marques passent de la plage 112-200 a la plage 44-108, et la nappe prend l'encre 4 au lieu de 8. La place du village cessait debriller plus fort que les maisons.
- **Implemente — toits et facades** : c'etait le plus gros reste du « construit via des cases ». Le dessus de toit etait ecrase par une passe de bardage (`%` / `#` en damier, `^`/`=` sur la crete) et les facades par un damier `%`/`#` : autrement dit, le plan etait **reimprime en caracteres** par-dessus la matiere. Le toit prend maintenant le grain de tuiles peint par `patternFor('roof')` (bruit a deux octaves, `.":,`), la crete ne garde qu'un `^` un glyphe sur cinq, et la facade de pierre porte un joint vertical tous les sept glyphes avec un grain de `:` et `.` entre les joints. Le volume est dit par la **valeur** (pan lointain assombri, pan proche eclaire), pas par un motif repete.
- **Implemente — scaffolding ASCII du plan** : les caracteres `+`, `-` et `|` du plan sont les traits avec lesquels la carte a ete dessinee. Ils restent dessines sur une case **libre** (une cloture, un rail, un bord de rigole sont de vrais objets), mais une case **bloquee** les ignore : le materiau peint la surface, la projection oblique donne le volume. C'etait la source directe du « cadre en texte » autour de chaque maison. Les portes `[` `]` restent lisibles.
- **Implemente — nappe des batis assombrie** : pierre, bois et toit prenaient l'encre 23, un gris pale. Les glyphes poses sur une nappe claire faisaient de chaque maison un panneau eclaire avec des marques dessus. La nappe est le cote ombre de la matiere (encre 4) ; le clair appartient aux glyphes et aux faces que la lumiere atteint.
- **Implemente — lumiere de prairie** : un champ lent (environ dix cellules) module l'energie de l'herbe et du marais. Un champ uniforme est du bruit, aussi fin soit-il ; c'est ce lent passage d'ombre et de clair de lune qui fait lire un paysage.
- **Implemente — desalignement renforce** : le decalage sous-cellulaire passe de 0,58 x 0,44 cellule a 0,94 x 0,74. Les rangees de glyphes restaient lisibles a l'ancienne valeur, et l'utilisateur avait justement releve que « les caracteres ne sont pas places dans des grilles ».
- **Implemente — plancher d'auberge** : les planches n'avaient qu'un joint et une marque rare ; le sol d'auberge etait une nappe brune avec des meubles flottant dessus. Le grain est dense et de faible contraste (surface sciee), les joints restent horizontaux.
- **Verification** : **199 tests Node passent**. Huit captures CDP regenerees sur `village` (jour et nuit), `forest`, `dunes.wild`, `frost.town`, `veil.town`, `in-village-auberge` et `rift-1`, sans erreur de console. Planche locale : `web/artifacts/raster/vaeloria-rendus.html`.
- **Ce qui reste, et qui est le vrai plafond** : le rendu echantillonne **deux glyphes par case** (`CELLS_PER_TILE = 2`). Une maison de huit cases de large fait donc seize glyphes, ce qui interdit toute texture interne lisible ; les sprites low-poly deja produits par le projet font 96 colonnes pour la meme maison. Les brancher suppose d'echantillonner 4 a 6 glyphes par case et de laisser la camera montrer une fenetre du monde plutot que la carte entiere. C'est un chantier structurel, engage mais **non commence** : rien n'a ete modifie dans `CELLS_PER_TILE` ni dans la projection a ce jour.
- **Statut** : mesures et captures, **pas encore jugees** par l'utilisateur. Aucun commit.

## Rendu 3/4 par defaut, conversion low-poly corrigee, 5 novembre 2026

- **Mandat** : « regarde les images notre jeu ressemble pas du tout a ca, il y a de la superposition de caractere ascii aussi, et pas que des caracteres ascii egalement, les personnages on voit bien que ce sont des modeles 3d low poly qui ont subi une transformation en caractere ascii. » Puis : « on doit vraiment avoir les meilleurs rendus et la meilleure qualite possible, voire limite mieux que ce que fait Ansenjeo. » La description de la reference est exacte et c'est la direction retenue.
- **Cause racine des sprites plats (corrigee)** : les rendus Blender des decors etaient faits avec `--rebuild-shaded-materials --material-emission 0.25` et une exposition de +0,45. L'emission ajoutee a la couleur de base poussait **chaque facette dans le haut de la plage** : un arbre revenait avec une mediane de luminance a 249 sur 255. Le convertisseur n'avait plus rien a decrire qu'une seule marque plate, et l'emission etait le seul eclairage puisque les materiaux importes sont presque noirs.
- **Implemente — nouveau rendu des 37 modeles** : `web/tools/render-prop-detail.mjs` rend les deux bibliotheques en 640 x 640 avec `--rebuild-shaded-materials --material-emission 0.03 --exposure -0.9`. L'arbre mesure alors p5 61, mediane 162, p95 205 : les facettes low-poly redeviennent visibles et la rampe a enfin une plage a decrire. Le script Blender gagne `--exposure` et `--view-transform` (valeurs par defaut inchangees) et les ecrit dans `report.json`.
- **Implemente — silhouette reelle** : `web/tools/convert-props-detail.py` masque le fond par **remplissage depuis les quatre coins**, pas par le canal alpha : les rendus sont composes sur du noir opaque, donc le fond est la region presque noire *connectee au bord*, ce qui preserve l'ombre enfermee dans le modele. L'ancienne lecture de l'alpha renvoyait une couverture de 255 partout.
- **Implemente — taille de grille par asset** : chaque manifeste declare sa propre grille. Le convertisseur lit `ASSET_WIDTH` dans `src/perspective-canvas.mjs` (source unique, pas de copie) et donne a chaque sprite **seize glyphes par case de monde**, soit ~38 colonnes pour un arbre, 11 pour un tonneau, 64 pour une chaumiere. L'ancien cadrage uniforme de 64 colonnes donnait 64 glyphes a un tonneau de 0,7 case, c'est-a-dire environ un pixel par marque : de la bouillie. Une option `--cells-per-tile` reste disponible.
- **Implemente — voyageur** : re-converti depuis le meme rendu a 14 colonnes (`--from` evite un rendu Blender), avec une option `--ramp` ; dessine a 1,35 case de large au lieu de 0,95 pour que ses cellules atteignent ~8 px et que les glyphes aient une forme. Son gain est plafonne a 1,12 : la cible commune lissait sa tunique beige en blanc et son capuchon bleu en seconde lumiere.
- **Implemente — superposition des marques** : dans `layerFor`, chaque marque d'un sprite est decalee d'un hash (0,62 cellule en x, 0,42 en y) et une sur cinq change de graisse de 6 a 8 %. Les sprites convertis se lisaient comme une trame imprimee — la couronne d'un arbre revenait en filet de `%` — et c'est exactement ce que la reference ne fait pas.
- **Implemente — sol en bouquets** : deux champs de bruit decident la densite (un a l'echelle de quelques pas pour les stations d'herbe, un a l'echelle du pas pour l'eparpillement), la densite exigee monte avec l'ombre (`0,74 - 0,46 * niveau`), et un grain par cellule module la valeur de 0,80 a 1,20. Une troisieme passe de brins plus grands ne se produit que dans les stations epaisses. Le sol etait un tapis regulier compare a un champ.
- **Implemente — glyph dithering** : un tiers des cellules monte ou descend d'un cran dans la rampe de sa matiere. Un chemin de terre posait le meme `;` dans chaque cellule, la trame se lisait a travers.
- **Implemente — rendu 3/4 par defaut** : `this.options.renderer` passe de `'raster'` a `'perspective'` dans `src/game-map-canvas.mjs`. C'est la decision deja confirmee par l'utilisateur (« je veux une perspective 3/4 comme le projet de ANSENJEO »), et le rendu `raster` et le rendu `atlas` restent selectionnables. Aucune donnee de plan, de collision ou d'entite n'a ete touchee.
- **Corrige — bibliotheque repointee** : `props.json` et `houses.json` pointaient encore vers les rendus du 1er et du 4 novembre, donc vers les images lavees. Les 37 `renderDir` pointent maintenant vers les rendus du 5, et les deux bibliotheques ont ete reconverties.
- **Verification** : **199 tests Node passent**. Trois tests ont ete mis a jour, pas contournes : les dimensions de cadre ne sont plus 64 x 32 / 96 x 48 mais celles declarees par chaque manifeste, et les rapports de rendu sont maintenant attendus en 640 x 640 avec une emission de 0,03 et une exposition de -0,9. Captures CDP `p19` a `p27` sur `village` en perspective, sans erreur de console.
- **Statut** : applicable et capture, **pas encore juge par l'utilisateur**. Le voyageur reste la piece la plus faible : a seize colonnes sur une centaine de pixels, sa tunique, son capuchon et ses jambes se distinguent, mais le modele est une silhouette en poncho et le contour ne se lit pas encore comme celui de la reference. Aucun commit.

## Correction de la camera Ansenjeo, 5 novembre 2026

- **Decision confirmee par l'utilisateur** : la camera precedente etait trop basse et montrait un horizon avec une bande de ciel. La reference visee est une camera elevee, presque top-down, en 3/4 : le terrain remplit le cadre, tandis que les personnages et les structures gardent une face verticale lisible.
- **Implemente** : `PerspectiveCanvas.cameraFor` utilise maintenant une plongee
  quasi top-down (`back: 4,2`, `rise: 8,4`, `pitch: 72 degres`). Le recul
  reste suffisant pour conserver une mince face verticale sur les modeles au
  lieu de transformer la scene en plateau orthographique. Le plan logique, les
  collisions et les sauvegardes restent inchanges.
- **Implemente** : le voyageur conserve ses proportions et sa conversion
  detaillee de **20 x 27 cellules**, issue du meme modele low-poly Blender,
  mais sa largeur de projection passe de 1,35 a 1,65 case pour que
  ses details de tunique, capuche et jambes restent lisibles dans la vue
  elargie.
- **Statut** : correction appliquee et **199 tests Node passent** ; la
  prochaine capture doit juger cette plongee sur une zone contenant le
  voyageur et des structures.

## Lisibilite des silhouettes, 5 novembre 2026

- **Implemente** : les sprites du voyageur et des decors low-poly recoivent
  maintenant un contour ASCII sombre tres fin avant leur couleur de surface.
  Le contour est plus ferme sur le voyageur et plus discret sur les maisons,
  arbres et accessoires afin de separer les volumes de la prairie nocturne.
- **Implemente** : le contour est applique dans la couche rasterisee cachee,
  donc il conserve les performances et les poses existantes sans modifier les
  ancres, les collisions ou les sauvegardes.
- **Verification** : **199 tests Node passent**.

## Lisibilite ASCII hors zoom, 6 novembre 2026

- **Constat** : a l'echelle normale de la carte, les glyphes lointains
  devenaient trop petits et ne formaient plus une texture lisible ; le rendu
  de reference conserve des marques visibles sans devoir zoomer.
- **Implemente** : le facteur de reduction des glyphes de terrain est borne a
  `0.68` au lieu de `0.5`, avec une taille minimale de six pixels pour les
  marques lointaines. La resolution logique et la projection restent
  inchangees.
- **Verification** : **199 tests Node passent**.

## Nuages volumetriques animes, 5 novembre 2026

- **Observe** : le Reel « High ground test » montre des nuages ASCII en
  amas, avec plusieurs densites et une derive lente au-dessus du relief.
- **Implemente** : les bandes atmospheriques ajoutent maintenant de petits
  amas `..***..` ou `.~..~.` en plus des traines `~`, toujours translucides
  et animes. Le ciel gagne une profondeur en couches sans eclaircir le sol.
- **Verification** : **199 tests Node passent**.

## Ombres portees et haut relief, 5 novembre 2026

- **Observe** : le Reel « High ground test » confirme des silhouettes
  volumetriques tres lisibles, des canopees denses et une ombre portee
  decalee, plus large que l'ombre de contact.
- **Implemente** : les props, le voyageur et les ennemis recoivent maintenant
  une ombre portee douce decalee selon la lumiere, en plus de leur ombre de
  contact. La couche reste visuelle et ne modifie pas les hauteurs logiques.
- **Verification** : **199 tests Node passent**.

## Reflet du voyageur sur l'eau, 5 novembre 2026

- **Implemente** : lorsqu'une case d'eau borde la position du voyageur, le
  renderer projette une copie ASCII verticale de son sprite sous son ancrage,
  avec une opacite reduite et une compression verticale. L'effet reste
  purement visuel et ne s'applique pas aux collisions.
- **Reference video** : l'effet reprend le reflet du personnage visible dans
  le Reel « Fake shadows test », avec l'ombre de contact distincte du reflet.
- **Verification** : **199 tests Node passent**.

## Relief et ombres de nuages, 5 novembre 2026

- **Implemente** : les surfaces d'eau, de pierre, de bois et de toit reçoivent
  une modulation temporelle tres faible simulant le passage de nuages, ainsi
  qu'un relief de valeur plus lisible pour les materiaux construits.
- **Statut** : effet visuel uniquement, valide par les **199 tests Node** ; les
  plans, collisions et sauvegardes restent inchanges.

## Correction raster navigateur, 5 novembre 2026

- **Corrige** : la rasterisation perspective des sprites utilisait les
  offsets de glyphes avant leur declaration, ce qui levait une erreur
  navigateur et laissait la carte noire des qu'un prop etait dessine.
- **Verification visuelle** : la carte detaillee se rend de nouveau dans le
  navigateur, en jour comme au crepuscule, avec terrain texture, structures et
  portrait du voyageur.

## Verification video Ansenjeo, 5 novembre 2026

- **Observe** : un Reel lisible de 37,9 secondes montre une herbe tres dense
  en traits verticaux et diagonaux, des ombres portees artificielles sous le
  personnage, des bandes de brume basses, un reflet de lune sur l'eau et des
  ombres/reflets de nuages qui se deplacent.
- **Implemente** : les surfaces `grass` et `marsh` utilisent maintenant un
  melange de glyphes ASCII `|`, `/`, `\`, `~`, `;` et `:` au lieu de seuls
  signes fins ponctuels. Cela renforce la densite visuelle sans modifier la
  logique de terrain.
- **Verification** : **199 tests Node passent**.

## Silhouettes des ennemis en perspective, 5 novembre 2026

- **Implemente** : la vue perspective ne remplace plus les ennemis par un
  unique glyphe `@`, `w` ou `s` lorsque leur art detaille existe. Elle charge
  maintenant les silhouettes ASCII du loup, de l'ombre, du gardien et des
  boss depuis `pilot-enemies.mjs`.
- **Implemente** : les palettes de ces sprites sont converties vers les encres
  partagees, puis rendues avec la meme projection, le meme contour et la meme
  ombre de contact que le voyageur.
- **Verification** : **199 tests Node passent** ; aucune regle de combat,
  collision ou sauvegarde n'a ete modifiee.

## Brume de profondeur perspective, 5 novembre 2026

- **Implemente** : trois nappes de brume ASCII `~` sont posees entre le ciel
  et le terrain, avec des densites et vitesses differentes. Leur couleur
  reste froide la nuit et claire le jour ; leur opacite est volontairement
  faible pour conserver les ombres et les contours.
- **Implemente** : la brume est purement une couche de presentation et ne
  change ni la carte, ni les hauteurs logiques, ni les collisions.
- **Verification** : **199 tests Node passent**.

## Audit complet des posts Ansenjeo, 5 novembre 2026

- **Analyse realisee** : la grille publique de 40 publications a ete relue
  par familles : eau et reflets, meteo et brouillard, herbe et cheveux,
  reliefs, normal maps, donjons, creatures, effets de combat, destruction et
  generation de lieux.
- **Constats prioritaires** : le rendu de reference combine une couverture de
  glyphes tres dense, une lumiere locale rare, des silhouettes 3D nettes, des
  stries d'eau horizontales, des reflets de lune, une brume de profondeur et
  une herbe qui reagit aux volumes. Le gain ne peut donc pas venir des glyphes
  seuls.
- **Implemente** : `PerspectiveCanvas.paintGround` rend maintenant l'eau par
  stries `- ~ = _`, avec une variation sous-cellulaire et une bande de reflet
  de lune localisee la nuit. Le traitement conserve le plan logique, les
  collisions et les sauvegardes.
- **Documentation detaillee** : la comparaison post par post, les priorites
  P0/P1/P2 et les ecarts restants sont consignes dans
  `docs/REFERENCE_ANSENJEO.md`.
- **Statut** : passe eau validee par les tests ; les prochaines priorites sont
  la brume/les nuages, les ombres locales et le contour des sprites low-poly.

## Passe lumiere locale et herbe reactive, 5 novembre 2026

- **Implemente** : la vue perspective consomme maintenant les sources
  `scene.lights` deja declarees par les cartes. Leur attenuation quadratique
  colore localement le sol, l'eau et les glyphes sans eclaircir toute la scene.
- **Implemente** : le reflet de lune varie legerement dans le temps et se
  decale a l'ecran, tandis que les stries de l'eau restent horizontales.
- **Implemente** : dans un rayon de 2,2 cases autour du voyageur, les marques
  de prairie et de marais sont decalees et inclinees dans la direction du
  passage. Le calcul est visuel uniquement et ne change ni les collisions ni
  les sauvegardes.
- **Verification** : **199 tests Node passent** et `git diff --check` est
  propre. La scene locale a ete rechargee dans le navigateur ; la capture
  conserve le contraste sombre de la reference, mais Clairval ne montre pas
  encore une nappe d'eau assez large pour juger le reflet en situation.

## Analyse complementaire des reels et stries animees, 6 novembre 2026

- **Analyse realisee** : les reels accessibles depuis la grille publique ont
  ete recoupes avec leurs vignettes et leurs metadonnees video. Les posts
  recents confirment l'importance des esquives lisibles, des silhouettes
  detachees par leur contour, des ombres locales et d'une lumiere concentree.
  Plusieurs reels restent limites par le chargement CDN ou la fenetre de
  connexion Instagram ; ils ne sont pas presentes comme observes image par
  image.
- **Implemente** : dans `PerspectiveCanvas.paintGround`, les stries d'eau
  utilisent maintenant une phase temporelle coherente derivee des coordonnees
  du monde. Les glyphes voisins se deplacent ensemble et leur decalage reste
  faible, pour eviter un scintillement independant de chaque cellule.
- **Implemente** : le contour sombre des glyphes des sprites low-poly est
  renforce, surtout pour le voyageur, afin que les silhouettes restent
  detachees d'une prairie dense sans les rendre artificiellement plus claires.
- **Regles conservees** : aucune modification des cartes, collisions,
  combats, mouvements ou sauvegardes.
- **Verification a refaire** : comparer une grande nappe d'eau en navigateur
  sur plusieurs instants ; la zone de Clairval actuellement visible ne suffit
  pas a valider visuellement cet effet.

## Passe lisibilite mesuree, 6 novembre 2026

- **Demande utilisateur** : « on voit pas grand chose et c'est pas ressemblant
  au video de ansenjeo ». Le rendu a donc ete mesure au lieu d'etre juge a
  l'oeil.
- **Mesures avant** : luminance moyenne 21 sur 255, 1,6 % de pixels clairs,
  maximum 154. La reference mesuree le 5 novembre donne 53,9 de moyenne, 19 en
  p10, 49 en mediane et 91 en p90. Le rendu etait donc deux fois et demie trop
  sombre et n'avait aucune haute lumiere.
- **Cause 1, lavis flou** : `paintWash` dessinait son image par cellule avec
  `imageSmoothingEnabled = true`, ce qui agrandissait une grille de lavis en
  aplats flous. Le champ paraissait peint a l'aquarelle sous une poussiere de
  glyphes. L'agrandissement est passe en plus proche voisin et le lavis recoit
  maintenant un bruit par cellule.
- **Cause 2, mauvais alphabet au loin** : la branche « champ lointain » de
  `paintGround` remplacait les brins par `.` `,` `'`, les plus petits signes de
  la police. Avec la camera ouverte, **toutes** les cellules passaient dans
  cette branche, donc la prairie entiere etait dessinee en poussiere. Les
  matieres herbeuses y gardent desormais `| / \\ ~ ; :` sur trois rangs.
- **Cause 3, cadrage** : `tanHalfX` valait 0,62, soit environ dix cases de
  large. Il passe a 1,45, soit une trentaine de cases, pour retrouver la
  fenetre sur le monde que montrent les reels.
- **Mesures apres** : moyenne 37, mediane 30, p90 68 sur la meme scene
  (fontSize 20). Le champ est maintenant un tapis de brins visible sans zoom.
- **Regles conservees** : aucune modification des cartes, collisions, combats,
  mouvements ou sauvegardes. Les 199 tests Node passent.
- **Reste a faire** : le lavis garde des aplats de la taille d'une case, et les
  bâtiments restent plus sombres que la prairie qui les entoure.

## Relief branche sur le champ de hauteur, 6 novembre 2026

- **Observation utilisateur** : « l'ensemble de la carte n'est pas construite
  dans une tilemap ». Verifie : `world.mjs` construit bien une tilemap 65 x 27
  (`tiles`, `colors`, `blocked`), et `raster-scene.mjs` en derive un **champ de
  hauteur de 260 x 108** avec `reliefFor` et `HEIGHT_OF`. Mais
  `perspective-canvas.mjs` **ignorait ce champ** et intersectait un plan plat :
  la vue 3/4 n'avait donc aucun relief a eclaire.
- **Implemente** : `groundHits` marche maintenant chaque rayon dans le champ de
  hauteur (depart a la camera, pas adaptatif, huit bisections) et calcule la
  normale de la surface touchee. La lumiere directionnelle du soleil, identique
  a celle des ombres portees, module le lavis et les glyphes via `hits.light`.
- **Bug corrige** : la constante locale d'echelle s'appelait `HEIGHT` et masquait
  la constante `HEIGHT` de la carte importee de `world.mjs`. Le test
  `wy >= HEIGHT` devenait donc `wy >= 1.9`, toutes les cellules etaient classees
  « hors plan » et la carte entiere etait peinte en herbe uniforme. L'echelle est
  renommee `RELIEF_SCALE` / `PerspectiveCanvas.HEIGHT_WORLD`.
- **Observation utilisateur** : « l'herbe ce n'est pas des caracteres ascii ».
  Dans les reels de reference, l'herbe est dessinee en traits fins par un
  shader, pas en caracteres composes. Le jeu garde l'obligation d'un rendu
  integralement ASCII, donc les brins restent des glyphes `| / \\ ~ ; :`, mais
  ils passent de 0,68 a 0,46 de la taille de police et sont multiplies : le
  champ se lit comme des brins fins et non plus comme des `Y` et des `V` poses.
- **Mesures apres** : moyenne 33,7, p10 16, mediane 29, p90 56 ; les matieres
  sont de nouveau distinctes (prairie, feuillage, sentier, pierre, bois, or).
- **Regles conservees** : aucune modification des cartes, collisions, combats,
  mouvements ou sauvegardes. Les 199 tests Node passent.
- **Reste a faire** : separer l'herbe du sol plat par un vrai couvert de
  brins par case (le lavis reste visible entre les glyphes).

## La couleur vient des glyphes, pas du fond, 6 novembre 2026

- **Decision utilisateur, 6 novembre 2026** : « Non je n'impose pas un rendu
  totalement ASCII et dans le projet de ansenjeo y'a pas de tile coloree en
  background, la couleur est rendue via les symboles / caracteres colores ».
  Deux consequences, toutes deux appliquees :
  1. la contrainte de rendu **integralement ASCII est assouplie** : l'herbe peut
     etre dessinee autrement que par des caracteres composes si le rendu y gagne ;
  2. `paintWash` ne peint plus une case de couleur par cellule. Le fond est
     presque noir (5,5 % de la matiere) et **toute la couleur du cadre vient des
     glyphes**.
- **Pourquoi c'etait le vrai ecart** : le lavis par case produisait la mosaique
  de carres plats qui donnait l'aspect « aquarelle » ; la reference n'a pas de
  fond, seulement des traits colores sur du noir.
- **Implemente** : lavis abaisse de 0,26 a 0,055, tons des glyphes releves
  (`0.95 + 1.45 * level`, herbe lointaine 1,25, passes fines jusqu'a 2,3) et
  quatre brins par cellule de prairie au lieu d'un.
- **Mesures apres** : moyenne 19,1, p10 4, mediane 7, p90 61. Le profil est
  desormais celui de la reference — fond quasi noir, hautes lumieres portees par
  les marques — mais la couverture reste plus faible qu'elle, d'ou une moyenne
  plus basse.
- **Regles conservees** : aucune modification des cartes, collisions, combats,
  mouvements ou sauvegardes. Les 199 tests Node passent.
- **Reste a faire** : augmenter la couverture pour rejoindre la moyenne de la
  reference sans reintroduire de fond, et remplacer les glyphes d'herbe par de
  vrais traits si le rendu le demande.

## Scintillement supprime : marques ancrees dans le monde, 6 novembre 2026

- **Retour utilisateur** : « tout scintille a l'ecran quand je me deplace, ce
  n'est pas fluide du tout ». Deux causes distinctes ont ete mesurees.
- **La fluidite n'etait pas le probleme** : les phases de `paint` coutent
  `groundHits` 7,5 ms, lavis 1,7 ms, sol 6,8 ms, atmosphere 0,1 ms, props 0,3 ms,
  soit environ 16 ms, donc ~60 images par seconde.
- **Le scintillement venait de l'espace ecran** : les decalages et les tirages
  utilisaient `col` / `row`, c'est-a-dire l'indice de la case *a l'ecran*. Or la
  camera suit le voyageur, donc chaque case ecran contient une parcelle de sol
  legerement differente a chaque image : tout etait re-tire au hasard 30 fois par
  seconde et la prairie « bouillait » au lieu de defiler.
- **Implemente** :
  - `screenDither` derive maintenant de `wx` / `wy` et non de `col` / `row` ;
  - le bruit du lavis suit la position monde ;
  - chaque marque est placee en **projetant un point monde**
    (`this.project(camera, wx + jitter, wy + jitter, 0)`) au lieu de
    `col * cw + offset`. Comme la projection est continue, une marque reste la
    meme marque pendant qu'elle traverse l'ecran.
- **Mesure de la coherence** : deplacer la camera de 0,05 case ne change l'image
  que de **1,42 / 255** en moyenne, et deux rendus a la meme position sont
  strictement identiques (difference 0). Le scintillement est donc supprime.
- **Correction associee** : l'herbe est dessinee en traits (`addBlade`), groupes
  en un seul chemin par couleur, ce qui permet une couverture dense sans fond
  colore. Trois marques par cellule au lieu d'une pour les matieres non
  herbeuses.
- **Regles conservees** : aucune modification des cartes, collisions, combats,
  mouvements ou sauvegardes. Les 199 tests Node passent.
- **Reste ouvert** : la luminance moyenne de Roncenoire reste tres basse (7,1) ;
  les matieres non herbeuses sont encore loin de la densite de la reference.

## Correction du placement des brins et coherence temporelle, 6 novembre 2026

- **Retour utilisateur** : « toute l'herbe est placee en haut a gauche de
  l'ecran ». Deux bugs distincts ont ete trouves.
- **Bug 1, unites melangees** : `PerspectiveCanvas.project` renvoie ses
  coordonnees en **cases** (`camera.cols / 2 + ...`), alors que le dessin se fait
  en **pixels**. L'ancrage des brins multipliait par `cw` / `ch` pour les props
  mais pas pour l'herbe : tout etait donc dessine a l'echelle 1, tasse dans le
  coin superieur gauche. Corrige par `anchor.x * cw` et `anchor.y * ch`.
- **Bug 2, graine hypersensible** : `pointHash` vaut
  `fract(sin(x * 127.1 + y * 311.7 + z * 74.3) * 43758.5453)`. Nourri d'une
  coordonnee monde brute, il change completement pour un millieme de case : les
  marques etaient donc re-tirees a chaque image, quelle que soit l'amplitude du
  deplacement. La graine est desormais lissee par `patchHash`, qui echantillonne
  la **case de reseau** (3 patches par case de monde) et donne une reponse
  stable tant que la marque reste dans le meme patch.
- **Mesure de la coherence** : difference moyenne entre deux images pour un
  deplacement de 0,002 / 0,02 / 0,2 case = **5,0 / —  / 14,4** sur 255. La
  difference croit avec le deplacement, ce qui est la signature d'un defilement
  et non d'un tirage aleatoire ; deux rendus a la meme position restent
  strictement identiques.
- **Ajustements visuels** : epaisseur des brins 0,085 de la largeur de case
  (au lieu de 0,14), longueur 0,34 a 0,78 case (au lieu de 0,75 a 1,6), trois
  brins par cellule. Luminance moyenne 15,9 et p90 52 sur Roncenoire, contre
  7,1 et 7 avant la correction des unites.
- **Regles conservees** : aucune modification des cartes, collisions, combats,
  mouvements ou sauvegardes. Les 199 tests Node passent.

## Outillage de production visuelle, 6 et 7 novembre 2026

- **Demande confirmee** : poursuivre Vaeloria vers les rendus proposes par
  Ansenjeo, en commencant par installer et configurer les skills et plugins
  utiles. Cette passe porte sur cet outillage, pas sur une nouvelle validation
  artistique du jeu.
- **Installe et valide** : `ascii-local` retabli depuis sa copie du depot et
  nouveau skill `vaeloria-visuals` dans `C:/Users/tomta/.codex/skills/`. Les copies
  maintenues sont sous `web/tools/skills/`. Les deux skills passent le validateur
  et sont disponibles a partir du prochain tour. Le second relie les vrais
  points d'entree du rendu perspective, le pipeline low-poly, les references
  d'Ansenjeo et le controle des animations ; il ne change pas les regles du jeu.
- **Installe et configure** : `@playwright/cli` 0.1.23 et son verrouillage dans
  `web/tools/browser-qa/`, separes du jeu distribue. Lanceur PowerShell, profil
  Chrome isole en memoire, captures 1440 x 900 / 390 x 844, sorties ignorees dans
  `output/playwright/`, composant FFmpeg pour les enregistrements WebM. Le moteur
  transitif est Playwright 1.65.0-alpha-2026-10-30, epingle par le verrouillage.
  Les skills Playwright, screenshot et design deja presents sont conserves.
- **Configuration du PC verifiee** : Blender 5.0.1 se trouve dans
  `C:/Program Files/Blender Foundation/Blender 5.0/`, alors que plusieurs scripts
  cherchaient 5.2. `web/tools/art-tools.ps1` applique `BLENDER_PATH` et le chemin
  Python uniquement a la commande lancee depuis `art-tools.local.json` ignore
  par Git. Node 22.19.0, Python 3.11.6 et Pillow 12.2.0 verifies. Le convertisseur
  fonctionne avec ce Node ; son ancienne exigence Node 24 a ete corrigee.
- **ComfyUI** : installation presente dans `D:/ComfyUI`, API 8188 arretee au
  controle. Aucun modele telecharge, service lance ou rendu Blender produit
  pendant cette preparation. Le lanceur interroge seulement l'etat de l'API.
- **Plugins** : recherche dans le catalogue pour Blender, ComfyUI et la creation
  3D ; aucun plugin Blender/ComfyUI adapte trouve. Les outils locaux sont
  utilises, sans connexion a un generateur distant ou migration de moteur.
- **Verification effectuee** : les deux skills installes passent le validateur,
  et le test de conversion verifie RGB, transparence, ASCII, hashes et refus
  d'ecrasement. Les **199 tests Node passent**. Dans Chrome isole : accueil,
  demarrage d'une partie, commandes clavier, captures bureau/mobile inspectees,
  video WebM produite (918 597 octets), zero erreur ou alerte de console.
  Preuves : `output/playwright/tooling-game-desktop.png`,
  `tooling-game-mobile.png`, `tooling-walk-verified.webm`. La sequence sert a
  verifier l'outil video, pas a declarer le scintillement du jeu resolu.
- **Incident d'installation corrige** : l'installation initiale de FFmpeg a
  nettoye automatiquement les caches Chromium 1228, Headless Shell 1228,
  Firefox 1532 et WebKit 2311. Ces quatre versions exactes ont ete retablies via
  Playwright 1.61.0, puis leur presence et FFmpeg 1013 reverifies. Le lanceur
  `install-video.ps1` desactive ce nettoyage pour ses futures installations,
  sans modifier les reglages globaux. Le navigateur et les deux serveurs de
  test lances pour cette passe ont ete arretes.
- **Documentation et suite** : `docs/ART_TOOLING.md`, README et AGENTS relies
  aux nouveaux outils. Le fichier RTK reference dans AGENTS est absent a son
  emplacement indique ; son contenu n'a pas ete invente. La prochaine passe
  artistique reste a realiser : comparaison au meme cadrage, amelioration d'un
  ecart concret et controle en mouvement avant toute affirmation de ressemblance.

## Terrain persistant et fluidite, 7 novembre 2026

- **Mandat** : apres l'installation des outils, l'utilisateur demande de
  continuer. Passe realisee : stabiliser le terrain pendant les deplacements
  et ameliorer sa lecture, avec comparaison aux captures locales d'Ansenjeo.
  Ce n'est pas une nouvelle approbation artistique du resultat par l'utilisateur.
- **Cause etablie** : les anciens rayons echantillonnaient depuis l'ecran.
  Leurs points monde variaient avec la camera et alimentaient encore des hashes
  discontinus ; quantifier certains hashes ne suffisait pas. Les notes du
  6 novembre presentaient donc trop vite le scintillement comme supprime.
- **Implemente** : `world-ground.mjs` produit des marques fixes, decalees dans
  le monde, avec un alphabet par matiere, leur teinte et leur dimension. Les
  hauteurs sont interpolees et les pentes participent a l'eclairage. L'herbe
  utilise de vrais caracteres ASCII imprimes, et non les segments vectoriels
  de la passe precedente. La couleur vient des marques sur un fond neutre,
  sans cases colorees. Le voyageur et les decors gardent leurs modeles actuels.
- **Implemente** : `PerspectiveCanvas` met en cache l'atlas de glyphes et les
  plaques transparentes de texte dans le monde. La camera les transforme ;
  seules les plaques proches du voyageur sont redessinees par glyphe pour
  courber l'herbe. Budget de plaques de 12 millions de pixels, preparation a
  32 ou 64 pixels par case selon le zoom, invalidation jour/nuit et liberation
  des pixels a la sortie. L'ancien ray-marching et la peinture du terrain
  depuis les cellules ecran ont ete retires du renderer perspective.
- **Implemente** : stries d'eau stables, modulation temporelle continue et
  bande de reflet en coordonnees monde. Les maisons low-poly masquent le
  dessin procedural de leur emprise ; aucune nouvelle source 3D n'a ete creee.
- **Corrige** : ombres de contact/portees et noms de lieux utilisaient des
  coordonnees de cellules comme des pixels. Les ancres sont converties avant
  le dessin. Les noms de lieux sont plus petits, rejetes hors champ et bornes
  au cadre pour eviter les textes coupes sur mobile.
- **Corrige** : le zoom change maintenant vraiment le champ de vision. Le
  niveau 20 conserve le cadrage courant, 26 rapproche, 14/11 eloignent. Les
  phases d'eau et d'atmosphere se figent quand le controleur suspend l'animation.
- **Verification** : **205 tests Node passent**, dont six nouveaux tests sur
  le terrain deterministe, l'interpolation, la reutilisation des glyphes quand
  la camera bouge, l'invalidation et la liberation des caches, le zoom, les
  ancres d'ombres et les noms de lieux non coupes. Collisions et sauvegardes
  restent couvertes par les tests historiques, sans changement de schema.
- **Navigateur** : Chrome isole sous Windows, parcours au clavier de 30,19 a
  29,22, zoom 20/26/20, jour/nuit, pause verifiee par deux images identiques,
  rechargement et reprise a la meme position. Vues 1440x900 et 390x844
  inspectees ; aucune erreur ni alerte dans la console du jeu, aucun
  debordement horizontal de page sur mobile. Des comparaisons de Clairval,
  Roncenoire, de l'auberge, des Sables et d'une grande surface d'eau ont aussi
  ete inspectees. Les appareils physiques et les autres navigateurs ne sont
  pas valides par cette passe.
- **Mesure en mouvement** : sur le meme trajet de trois cases dans le banc
  1000x540 au zoom 20, avec enregistrement, peinture mediane 24,2 -> 5,9 ms,
  p90 26,7 -> 8,1 ms ; intervalle median des images du banc 50 -> 16,7 ms.
  La boucle du vrai jeu reste limitee a 30 i/s. Le cout initial de preparation
  d'une zone ou d'une lumiere reste de plusieurs centaines de millisecondes ;
  ces medianes ne doivent pas etre presentees comme le temps de chargement.
- **Preuves** : `docs/RENDER_WORLD_GROUND.md`, copie du renderer avant la passe
  et scripts sous `web/artifacts/visual-pass-20261107/`, captures
  `output/playwright/terrain-before-*.png`, `terrain-after-*.png`,
  `terrain-final-map.png`, `terrain-game-desktop.png`, `terrain-game-mobile.png`,
  videos `terrain-motion-comparison.webm` et `terrain-game-walk.webm`.
  Les pixels d'une video ont ete extraits pour inspecter plusieurs positions.
- **Limites et suite proposee** : la stabilite des ancres est corrigee, mais
  une difference brute entre captures ne mesure pas seule le scintillement
  residuel. La projection des plaques est une approximation affine locale,
  pas une recreation du moteur prive d'Ansenjeo. Le voyageur reste sommaire,
  les batiments manquent de texture interne, certaines transitions de matiere
  restent trop franches et le reflet d'eau peut etre plus lisible. Continuer
  sur ces ecarts ; aucune egalite artistique avec la reference n'est declaree.

## Recentrage de la camera apres retour utilisateur, 7 novembre 2026

- **Retour confirme** : l'utilisateur signale que la camera est mal placee
  par rapport aux vues d'Ansenjeo. Ce retour remet en cause le cadrage courant ;
  il ne valide pas les reglages precedents a 72 degres.
- **Observation** : relecture des images locales `DfKvDLGOzm4-f0`,
  `DfKvDLGOzm4-f2`, `DeUqed7xIoO-f2` et `Der5-CNhXYW-f0`. Le voyageur de
  Vaeloria etait trop haut dans le cadre et le grand-angle etirait le terrain.
- **Cause etablie** : recul 4,2 et hauteur 8,4 etaient independants de la
  plongee a 72 degres : l'axe optique ne visait pas le point suivi. Dans le
  cadre de comparaison 1000x540, le point au sol du voyageur arrivait a 38,35 %
  de la hauteur de l'image, son corps encore plus haut. Le champ horizontal
  par defaut depassait 110 degres.
- **Implemente** : orbite coherente a distance 22, plongee 58 degres, recul et
  hauteur derives du meme angle. Lentille moderee (`tanHalfX=0.48` au zoom 20,
  soit environ 51 degres de champ horizontal). Le point suivi est a 50 % de
  la largeur et 61 % de la hauteur, ce qui place le corps du voyageur pres du
  centre visuel et montre davantage de decor devant lui. Ces valeurs sont
  notre calibration d'implementation, pas des parametres connus d'Ansenjeo.
- **Implemente** : projection et bornes de terrain partagent le meme centre
  decale. Les dimensions de projection ne sont plus arrondies en cellules
  entieres, pour conserver l'ancre au redimensionnement et au zoom. Les
  plaques ASCII suivent la nouvelle inclinaison et sont reconstruites si elle
  change ; leurs points et glyphes monde ne sont pas regeneres par la camera.
- **Preserve** : la brume est calculee relativement a la distance de suivi,
  afin que le recul de la camera n'assombrisse pas tout le decor. Aucun
  horizon ni bande de ciel n'entre dans les vues testees. Modeles, proportions,
  carte logique, collisions, combats et sauvegardes restent inchanges.
- **Verification** : **207 tests Node passent**. Deux nouveaux tests couvrent
  le suivi et l'alignement optique sur trois tailles et quatre zooms, puis les
  bornes de visibilite d'une camera decalee sur le terrain eleve. Le test du
  cache verifie aussi l'invalidation des plaques quand l'angle change.
- **Navigateur** : variantes 52/58/64 degres comparees sur le village, ses
  maisons et une grande nappe d'eau ; 58 retenu comme proposition courante.
  Parcours reel au clavier de 30,19 a 27,22, zooms 20/14/11/14/20/26/20,
  vues 1440x900 et 390x844. L'ancre mesuree reste exactement 0,5/0,61, sans
  horizon visible, erreur de console ou debordement horizontal mobile.
  Enregistrement inspecte par extraction d'une image en mouvement.
- **Preuves** : `web/artifacts/camera-review-20261107/` conserve le renderer
  precedent, la comparaison et les scripts ; captures `output/playwright/`
  `camera-before-*.png`, `camera-58-*.png`, `camera-final-desktop.png`,
  `camera-final-mobile.png`, `camera-game-final.png`, `camera-game-mobile.png`,
  videos `camera-follow.webm` et `camera-game-follow.webm`.
- **Statut** : correction appliquee et verifiee techniquement, cadrage propose
  a l'utilisateur avec une capture. La ressemblance exacte et les autres
  limites artistiques ne sont pas declarees validees.

## Passe Ansenjeo : lune, eau, herbe et grilles par matiere, 7 novembre 2026

- **Source** : relecture directe du profil Instagram @ansenjeo (41 publications,
  57K abonnés) et de ses reels DeUqed7xIoO (eau/lune), Der5-CNhXYW (ombre
  factice, reflets de nuages), DfKvDLGOzm4 (visuels, grilles par matière),
  Decq_XrSogu (props). Citations de l'auteur : « characters and enemies are
  3d with custom renderer, environment and other things are grids with
  symbols », « it's not only ascii shader », « In JS. I tried many engines,
  but they all limited what I wanted to do », « I realized the water looked
  artificial without reflections, so I spent today fixing that. The sky is
  now faked too, especially the moon », « I couldn't figure out what was
  wrong with the moon or how to make it look right and realistic in an
  isometric view », « already done » (ondulations derrière la silhouette plus
  lentes), « Good point, thanks! » (lune trop rapide).
- **Retours communauté intégrés** : la lune doit suivre la caméra, pas le
  personnage, avec une parallaxe réduite de 85-98 % ; en vue isométrique elle
  est quasi stationnaire ; les ondulations derrière la figure doivent remonter
  plus lentement que celles de face ; l'herbe qui se courbe au passage est
  saluée ; 3,1M de brins sur la petite carte de départ (DfAg2Othm3G).
- **Implémenté — lune et ciel ancrés caméra** : `MOON_PARALLAX = 0.08` et
  `SKY_PARALLAX = 0.12` dans `perspective-canvas.mjs`. `moonScreenPos()` et
  `paintMoon()` dessinent le disque lunaire en espace écran avec seulement
  8 % du mouvement caméra ; `paintAtmosphere()` applique le même principe aux
  bandes de brume/nuages. Le reflet d'eau reste ancré monde (colonne de
  lumière fixe), pas personnage.
- **Implémenté — eau et ondulations** : la bande de reflet lunaire est une
  fonction de x monde uniquement ; les ondulations derrière le voyageur
  (ty < visualY) sont ralenties (vitesse 2600/2400 ms contre 1800/1700 ms,
  alpha ×0.55). Phases cohérentes par bandes, pas de scintillement cellule
  par cellule.
- **Implémenté — herbe et ombre factice** : la courbure de l'herbe autour du
  voyageur est conservée et documentée (rayon 2,2 cases, chute à 1,4) ; le
  héros reçoit ombre de contact + ombre portée comme les props (fake shadow
  de Der5-CNhXYW), et son reflet d'eau quand il est près de l'eau.
- **Implémenté — grilles uniques par matière** : `world-ground.mjs` expose
  `SCALE_GLYPHS` (#@%8, écailles dragon/cristal), `BARK_GLYPHS` (|:=-, écorce),
  `GRASS_GLYPHS` (|/\' , pousse vers le haut), `WATER_GLYPHS` (-~_=,
  horizontal) et `glyphsForMaterial()`. Chaque matière possède son alphabet
  et sa direction de croissance, pas seulement sa couleur.
- **Vérification** : **209 tests Node passent** (207 + 2 nouveaux : parallaxe
  lune/ciel réduite 85-98 % et ancrée caméra, grilles uniques par matière).
  Aucune modification des cartes, collisions, combats, mouvements ou
  sauvegardes. Validation navigateur bureau/mobile refaite le 7 novembre :
  Chrome isolé, démarrage, marche clavier (30,19 → 31,17), captures
  1440×900 nuit/jour et 390×844 inspectées, zéro erreur console, aucun
  débordement horizontal mobile. Preuves : `output/playwright/page-2026-11-07T10-46-57-469Z.png`,
  `page-2026-11-07T10-47-30-088Z.png`, `page-2026-11-07T10-48-06-764Z.png`,
  `page-2026-11-07T10-49-10-103Z.png`.
- **Statut** : implémenté et testé ; ressemblance exacte non déclarée validée.

## Passe complète Ansenjeo : brouillard, ennemis, procédural, cheveux, effets, 7 novembre 2026

- **P0 Brouillard/nuages + lumière locale** : `paintGroundMist()` (bandes basses
  dérivantes, alpha faible), `localLightAt()` documentée comme nappe chaude
  type normal-map (falloff quadratique), `hazeFor()` conservée. Le terrain
  reste lisible sous la brume.
- **P1 Silhouettes ennemies + matériaux** : `CREATURE_GRIDS` et
  `gridForCreature()` dans `pilot-enemies.mjs` — dragon/bête/béhémoth en
  écailles `#@%8`, squelette en `|:=-`, loup en `/\|`, ombre en `.:;*o`.
- **P1 Lieux procéduraux + props destructibles** : `PROCEDURAL_PROPS` et
  `proceduralPropsFor()` dans `prop-placement.mjs` — scatter déterministe
  (seed par area id) de rochers/débris destructibles et touffes, sans toucher
  collisions/sauvegardes.
- **P1 Création personnage / cheveux** : `HAIR_STYLES` (capuche, courts,
  longs, tresses, chignon) et `hairSwayFor()` dans `traveler-appearance.mjs`
  — balancement sinusoïdal avec la démarche, comme l'herbe.
- **P2 Effets skills/DOT** : `EFFECT_STYLES` et `effectStyleFor()` dans
  `engine.mjs` — brûlure orange `*` flicker, saignement rouge `:` drip,
  poison vert `o` bubble, brise-garde gris `#` crack. Lisibles par couleur,
  forme et mouvement.
- **Vérification** : **210 tests Node passent** (209 + 1 nouveau test
  « fog, enemy grids, procedural props, hair and skill effects are wired »).
  Navigateur : Chrome isolé, démarrage, captures 1440×900 et 390×844
  inspectées, zéro erreur console. Preuves :
  `output/playwright/page-2026-11-07T11-04-21-240Z.png`,
  `page-2026-11-07T11-05-31-108Z.png`.
- **Statut** : implémenté et testé ; ressemblance exacte non déclarée validée.

## Intégration visuelle : props procéduraux, effets combat, cheveux, 7 novembre 2026

- **Props procéduraux intégrés** : `placementsFor()` dans
  `perspective-canvas.mjs` fusionne désormais les placements auteur et
  `proceduralPropsFor()` (12 par zone). Les rochers/débris destructibles et
  touffes sont dessinés comme volumes triés par profondeur, sans toucher
  collisions/sauvegardes.
- **Effets combat visibles** : `app.mjs` affiche désormais le glyphe + couleur
  de chaque effet (`* orange Brulure`, `: red Saignement`, `o green Poison`,
  `# grey Armure brisee`) via `effectStyleFor()`. Lisibles par couleur, forme
  et mouvement, comme les support gems d'Ansenjeo.
- **Cheveux visibles** : `drawHero()` dessine 1-2 glyphes `~`/`~~` au-dessus
  de la tête avec un balancement sinusoïdal de la phase de démarche
  (`gaitPhase`), sauf pour la capuche. `paint()` propage `gaitPhase` et
  `hairStyle` depuis l'état.
- **Vérification** : **210 tests Node passent**. Navigateur : Chrome isolé,
  démarrage, capture 1440×900 inspectée (props procéduraux visibles en bas
  à droite), zéro erreur console. Preuve :
  `output/playwright/page-2026-11-07T11-26-09-463Z.png`.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  toujours en attente.

## Caméra plus haute et qualité générale, 7 novembre 2026

- **Retour utilisateur** : « la caméra n'est pas assez haute, et la qualité
  générale n'est pas convaincante par rapport à Ansenjeo ».
- **Comparaison aux captures** : Ansenjeo est quasi top-down (champ d'herbe
  continu, personnages vus d'en haut avec léger 3/4, lune en dithering en
  bas à droite, eau noire avec reflets). Vaeloria était à 58° avec un
  grand-angle qui étire le premier plan.
- **Implémenté — caméra** : pitch 58° → **68°**, distance 22 → **26**,
  `tanHalfX` 0.48 → **0.40** (FOV ~44° au lieu de ~51°), ancre 0.61 → **0.58**.
  Cadrage plus haut, plus top-down, moins d'étirement.
- **Implémenté — herbe** : `GROUND_DENSITY` 8 → **12** (144 marques/case au
  lieu de 64), tons relevés et étalés `(0.55 + 1.60*c^0.6)`, taille
  0.26-0.37 (était 0.21-0.30), fleurs plus fréquentes (c>0.975). Le champ
  est plus dense et plus contrasté, moins de trous noirs.
- **Implémenté — sprite** : héros 1.65 → **1.9** de large pour garder la
  silhouette lisible à la caméra plus haute.
- **Vérification** : **210 tests Node passent** (test d'ancre mis à jour
  0.61 → 0.58). Navigateur : Chrome isolé, capture 1440×900 inspectée,
  zéro erreur console. Preuve :
  `output/playwright/page-2026-11-07T11-50-32-307Z.png`.
- **Statut** : correction appliquée ; la ressemblance exacte reste à valider
  par l'utilisateur.

## Sprites 3D et colonne de lune, 7 novembre 2026

- **Sprites** : `CELL_LADDER` 3 → **4** minimum (plus de cellules minuscules
  qui font des blobs), contour héros renforcé (alpha 0.82 → **0.92**, largeur
  0.09 → **0.12**). La silhouette se détache de l'herbe par le contour, comme
  les personnages 3D d'Ansenjeo.
- **Eau/lune** : colonne de reflet resserrée (sigma 1.15 → **0.85**) et plus
  lumineuse (alpha 0.4-1.0 → **0.55-1.0**), pour correspondre à la strie
  verticale de DeUqed7xIoO. Toujours ancrée monde, pas personnage.
- **Vérification** : **210 tests Node passent**. Navigateur : Chrome isolé,
  capture 1440×900 inspectée, zéro erreur console. Preuve :
  `output/playwright/page-2026-11-07T12-33-05-409Z.png`.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Modèles 3D temps réel, 7 novembre 2026

- **Demande utilisateur** : « fait le nécessaire pour que tout soit pareil
  donc modèles 3d temps réel ».
- **Implémenté** : nouveau module `web/src/realtime-3d.mjs` — primitives 3D
  (boîte, cône, cylindre), modèle voyageur (corps + tête + capuche), rotation
  Y par facing, normales par face, ombrage Lambert, rampe ` .:-=+*#%@`,
  rasterisation par profondeur. Pur JS, sans WebGL/Three.js, comme le
  « custom renderer » d'Ansenjeo (« In JS »).
- **Intégration** : `drawHero()` dans `perspective-canvas.mjs` rend désormais
  le modèle 3D en ASCII chaque frame, avec yaw selon facing (down 0, up π,
  left -π/2, right π/2). L'ASCII bouge avec l'objet 3D, comme le shader
  texture de la référence.
- **Vérification** : **210 tests Node passent**. Navigateur : Chrome isolé,
  capture 1440×900 inspectée, zéro erreur console. Preuve :
  `output/playwright/page-2026-11-07T13-38-33-732Z.png`.
- **Statut** : implémenté et testé.

## Modèles 3D enrichis : ennemis et props, 7 novembre 2026

- **Ennemis 3D** : `dragonModel()` (corps+cou+tête+ailes+queue, écailles),
  `skeletonModel()` (crâne+côtes+bassin+jambes, os), `wolfModel()`
  (corps+tête+oreilles+4 pattes+queue, fourrure), `wraithModel()` (cône+tête,
  spectre), `enemyModelFor()` et `mergeModels()` dans `realtime-3d.mjs`.
  `drawEntity()` rend les ennemis en 3D temps réel.
- **Props 3D** : `houseModel()` (base+toit), `treeModel()` (tronc+couronne),
  `rockModel()`, `propModelFor()` dans `realtime-3d.mjs`. `drawPlacement()`
  rend maisons/arbres/rochers en 3D temps réel.
- **Vérification** : **210 tests Node passent** (test d'ombre mis à jour pour
  le rendu 3D). Navigateur : Chrome isolé, capture 1440×900 inspectée,
  zéro erreur console. Preuve :
  `output/playwright/page-2026-11-07T14-18-04-668Z.png`.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Retour aux vrais modèles low-poly convertis, 7 novembre 2026

- **Demande utilisateur** : « il fait des vrais modèles convertis oui ».
- **Implémenté** : suppression du prototype `realtime-3d.mjs` (primitives
  codées en JS). `perspective-canvas.mjs` utilise désormais uniquement les
  vrais modèles low-poly convertis en ASCII via le pipeline Blender :
  voyageur ([raster-hero.mjs](/C:/Users/tomta/Desktop/Projet_git/SAE_1.01_World_of_IUT/web/src/raster-hero.mjs)),
  props ([playable-props.mjs](/C:/Users/tomta/Desktop/Projet_git/SAE_1.01_World_of_IUT/web/src/playable-props.mjs)),
  ennemis ([pilot-enemies.mjs](/C:/Users/tomta/Desktop/Projet_git/SAE_1.01_World_of_IUT/web/src/pilot-enemies.mjs)).
- **Vérification** : **210 tests Node passent**. Navigateur : recharge,
  personnage low-poly converti visible, zéro erreur.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Voyageur refait de zéro, 7 novembre 2026

- **Retour utilisateur** : « le perso faut le refaire de zéro il rend très mal ».
- **Implémenté** : nouveau rendu Blender du voyageur low-poly
  (`web/tools/lowpoly/render_sprite_sheet.py`, 4 directions, 3 poses),
  converti en ASCII 16×22 (était 12×16) via
  `web/tools/build-raster-hero.mjs --width 16 --gamma 1.3`.
  Nouveau fichier `web/src/raster-hero.mjs` généré.
- **Vérification** : **210 tests Node passent**. Navigateur : recharge,
  nouveau voyageur visible, zéro erreur.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Voyageur style Ansenjeo, 7 novembre 2026

- **Retour utilisateur** : « Le personnage ne ressemble pas du tout à celui
  ansenjeo ».
- **Comparaison** : Ansenjeo (Senje) est une silhouette sombre quasi noire
  avec des reflets blancs, vue de dessus à 72°, petite dans le champ d'herbe.
  Vaeloria avait un voyageur bleu clair à 58°.
- **Implémenté** : palette passée au noir/blanc (`#1a1a1a` corps, `#ffffff`
  reflets), caméra Blender 58° → **72°** (top-down comme la référence),
  nouveau rendu 16×18 converti en ASCII. Fichiers de test mis à jour
  (`traveler-detailed.json`, `traveler-proportions.json` à 72°).
- **Vérification** : **210 tests Node passent**. Navigateur : recharge,
  voyageur sombre style Ansenjeo visible, zéro erreur.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Rendu et animation du voyageur corrigés, 7 novembre 2026

- **Retour utilisateur** : « le rendu actuel du personnage n'est pas bon et
  c'est pas fluide les animations ».
- **Implémenté — rendu** : héros 1.9 → **2.2** de large dans
  `perspective-canvas.mjs` pour une silhouette plus lisible.
- **Implémenté — animation** : `WALK_STEP_MS` 250 → **200**, `WALK_CYCLE_MS`
  500 → **400**, interpolation `easeInOut()` (était linéaire) dans
  `game-map-canvas.mjs` — marche plus fluide, sans arrêt à chaque case.
- **Vérification** : **210 tests Node passent** (tests de marche mis à jour
  pour le nouveau cycle 400 ms). Navigateur : recharge, voyageur plus grand
  et marche plus fluide, zéro erreur.
- **Statut** : implémenté et testé ; validation artistique par l'utilisateur
  en attente.

## Refonte du rendu et de l'interface, 22 décembre 2026

- **Demande utilisateur** : « Plein de choses ne vont pas dans ce projet il faut
  tout reprendre stp notamment visuellement c'est pas bon du tout ».
- **Implémenté — rendu** (`web/src/gfx/`) : moteur WebGL2 sans dépendance.
  Modèles 3D low-poly convertis en ASCII coloré en temps réel : ombres portées,
  un caractère choisi par cellule selon la matière, sans fond coloré par tuile,
  bords de terrain irréguliers, jour/nuit, lumières, particules, végétation
  masquant le héros rendue en transparence tramée.
- **Implémenté — personnages** : héros et habitants en modèles 3D animés par
  sommets (marche, repos, attaque, garde), orientés selon le déplacement.
  Export : `blender -b --factory-startup -P tools/export-models.py` depuis `web/`.
- **Implémenté — décors** : maisons avec façades et fenêtres éclairées, arbres,
  biomes par région, auberge et intérieurs (murs, poutres, tables, lampes),
  donjons bordés de rochers et de cristaux.
- **Implémenté — interface** : `web/game.css` et `app.mjs` réécrits : écran
  titre, HUD, dialogues avec buste 3D, combat en scène 3D, commandes tactiles.
- **Implémenté — textes** : apostrophes ajoutées dans les phrases. Le contenu
  reste en ASCII, sans accents (convention levee le 23 decembre 2026, voir la fin du document).
  Quelques titres, choix et noms restent sans apostrophe (données figées par
  les tests de compatibilité).
- **Confirmé par l'utilisateur le 22 décembre** (« Oui, on continue ») : garder
  le nouveau voyageur 3D en couleur (cape bleue, épée, sans capuche), qui
  remplace le voyageur du 31 octobre et la palette noir/blanc du 7 novembre, et
  la caméra à **50°** (au lieu de 72°).
- **Choix de ma part, non confirmé** : figures étirées de 1,22 en hauteur.
- **Vérification** : 210 tests Node passent. Navigateur (bureau et 390×844) :
  titre, village, forêt, auberge, donjon, désert, neige, dialogue, combat,
  inventaire, atlas, tenue, vue plan, sans erreur console. Rendu d'une image
  mesuré à environ 3 ms sur cette machine ; fluidité réelle à juger à l'écran.
- **Non vérifié** : toutes les régions une à une, changement de zoom, bascule
  jour/nuit, navigateurs autres que celui de l'application, vrai téléphone.
- **Conservé** : anciens moteurs de rendu, pages de revue, `style.css` et
  `game-map.css`. Copie de l'état précédent :
  `web/artifacts/backup-20261222/` (ignorée par git).
- **Statut** : implémenté ; validation artistique par l'utilisateur en attente.
  Rien n'est commité.

## Poursuite de la refonte visuelle, 22 décembre 2026

- **Implémenté — sols** : neige, sable, chemins, pavés, roche et planchers
  utilisent des motifs calmes et structurés (rides, congères, joints, fissures)
  à la place d'un bruit aléatoire.
- **Implémenté — décors** : auberge et intérieurs éclaircis ; ruines en pierres
  de hauteurs inégales avec joints visibles ; grandes colonnes entourées de
  gravats dans l'abbaye et la citadelle ; pierre dressée à runes pour les
  inscriptions, récits et énigmes.
- **Implémenté — monstres** : pelage nuancé et yeux lumineux pour les loups,
  côtes, orbites et yeux lumineux pour les squelettes (peints par
  `web/tools/export-models.py`, les sources 3D n'ayant qu'une couleur).
- **Implémenté — confort** : journal de messages sur fond opaque ; sur mobile,
  voyageur maintenu à l'écart de la croix de direction et zoom effectif.
- **Vérification** : 210 tests Node passent ; 75 zones se construisent sans
  modèle manquant. Navigateur : planches de toutes les régions de jour et de
  nuit, zoom, bascule jour/nuit et format 375×812, sans erreur console.
- **Non vérifié** : vrai téléphone, autres navigateurs, fluidité réelle.
- **Statut** : implémenté ; validation artistique par l'utilisateur en attente.
  Rien n'est commité.

- **Retour utilisateur** : buissons et arbres semblaient bouger vite et
  clignoter. Cause : les feuillages étaient re-déformés au hasard à chaque image
  par le vent. **Corrigé** : forme fixe, vent plus lent et plus faible, herbe
  animée par rafales. Pixels changeant d'une image à l'autre (forêt, village) :
  de 4 à 6 % avant à environ 0,2 % après.

## Arbres refaits, 22 décembre 2026

- **Demande** : « Oui, les arbres » (ils formaient des masses rondes toutes
  semblables).
- **Implémenté** : dix arbres modélisés par script
  (`web/tools/lowpoly/game_trees.py`, repris par `export-models.py`) : chênes
  (trois formes), bouleau, deux arbres anciens, deux sapins en étages, deux
  saules. Troncs hauts et visibles, feuillage en touffes séparées, teintes
  variées, placement plus serré et décalé.
- **Vérification** : 210 tests Node passent, 75 zones sans modèle manquant ;
  forêt, village, sauvage, marais et neige regardés de jour ou de nuit ; image
  stable (environ 0,2 % de pixels changeant d'une image à l'autre).
- **Statut** : implémenté ; validation artistique par l'utilisateur en attente.
  Rien n'est commité.

## Finitions visuelles, 22 décembre 2026

- **Demande** : « Oui, les finitions ».
- **Implémenté** : deux arbres morts remodelés (racines, branches fourchues,
  cime brisée) ; chauve-souris et dragon à pelage nuancé et yeux lumineux ;
  ruines en assises de pierres taillées avec gravats au centre ; affleurements
  et rochers de bordure faits de blocs irréguliers et mouchetés.
- **Vérification** : 210 tests Node passent, 75 zones sans modèle manquant ;
  planches de jour et de nuit (neige, crypte, abbaye, marais, côte, village) ;
  image stable une fois la caméra posée (0,06 à 0,55 % de pixels changeants,
  neige et animations comprises).
- **Statut** : implémenté ; validation artistique par l'utilisateur en attente.
  Rien n'est commité.

## Objectifs de long terme, précisés le 22 décembre 2026

- **Confirmé par l'utilisateur** : monde gigantesque, « aussi grand que
  Dofus », avec beaucoup de quêtes, des zones par niveau et des donjons.
- **Ouvert** : multijoueur « pas à exclure mais pas encore décidé ».
- **État constaté** : 75 zones fixes de 65 × 27 cases, 8 régions, 58 ennemis,
  45 objets ; contenu écrit dans le code.
- **Proposition (non validée)** : passer le contenu en données chargées par
  région avec vérification automatique, définir la courbe des niveaux, puis
  construire une région pilote complète et mesurer son coût avant de
  multiplier. Garder les règles séparées du rendu pour ne pas fermer la porte
  au multijoueur.

## Monde continu et niveaux, 22 décembre 2026

- **Confirmé par l'utilisateur** : pas de cartes en « cases » à la Dofus. Le
  déplacement est fluide et continu à l'intérieur d'une zone ; une transition
  soignée ne sépare que les lieux importants (zone, village, donjon).
- **Confirmé par l'utilisateur** : niveau maximal **200**, avec une expérience
  exponentielle.
- **Implémenté** : `web/src/progression.mjs` ; de `niveau` à `niveau + 1` :
  `25 × niveau × 1,05^(niveau − 1)` (25 au niveau 1, 313 098 au niveau 100,
  78 millions au niveau 199, 1,47 milliard au total). Les anciennes sauvegardes
  restent valides. Courbe choisie par moi, à ajuster après essai.
- **À faire** : monstres, récompenses et quêtes ne couvrent que les premiers
  niveaux ; les grandes zones continues ne sont pas encore construites (les
  zones actuelles font 65 × 27 et sont reliées par des portails).

## Déplacement libre, 22 décembre 2026

- **Confirmé par l'utilisateur** : « Oui, libre », aucune grille ressentie.
- **Implémenté** : `glide()` dans `web/src/engine.mjs` (positions continues,
  disque de rayon 0,3 qui glisse le long des murs, habitants solides, contact
  qui déclenche dialogue, combat, ramassage ou passage), 4,6 cases/s dans
  toutes les directions ; clavier et croix tactile à chaque image ; sauvegardes
  à position fractionnaire. `move()` (un pas entier) reste pour les tests.
- **Implémenté** : passage entre deux lieux (`web/src/gfx/transition.mjs`) :
  l'ancien lieu s'assombrit, le nom du nouveau s'affiche, puis il se découvre.
- **Vérification** : 217 tests passent ; 75 zones sans objet devenu
  inaccessible ; marche, dialogue, croix tactile et passage vérifiés au
  navigateur.
- **Statut** : implémenté ; ressenti à valider par l'utilisateur. La grille de
  collision reste sous le rendu ; les grandes zones ne sont pas encore
  construites. Rien n'est commité.

## Première grande zone : Valombre, 22 décembre 2026

- **Demande** : « Oui, construis-la ».
- **Implémenté** : `web/src/valombre-zone.mjs`, une carte de 200 × 120 cases
  d'un seul tenant (identifiant `forest` conservé) : Prés de Clairval,
  Roncenoire, Collines Grises, Marais des Roseaux, Parvis de Cendre ; rivière
  et deux ponts, chemins, ruines, 14 ennemis, 6 coffres, 2 feux de camp,
  3 poteaux indicateurs. Transitions seulement vers Clairval et l'abbaye.
- **Rendu** : arbres et rochers placés un à un, sol découpé en morceaux dont
  seuls les visibles sont dessinés, scènes récentes gardées en mémoire.
- **Sauvegardes** : une position dans l'ancienne petite forêt est replacée à
  l'entrée. `LEGACY_FOREST` ne sert qu'aux tests des anciens rendus 2D.
- **Vérification** : 220 tests passent (tout est atteignable à pied) ; environ
  2 ms par image hors chargement ; premier chargement de la zone d'environ 1 s ;
  captures des sous-régions au navigateur.
- **Limites** : niveaux affichés indicatifs, combats et expérience non
  équilibrés ; pas de nouvelles quêtes ; fluidité à juger par l'utilisateur.
  Rien n'est commité.

## Quêtes et équilibrage de Valombre, 22 décembre 2026

- **Demande** : « Oui, continue », après la proposition de peupler Valombre de
  quêtes et d'équilibrer les combats.
- **Implémenté** : `web/src/valombre-quests.mjs`, onze services donnés par neuf
  habitants (deux en proposent un second), nouveaux ennemis, coffres, feuilles
  et stèles ; `!` et `?` au-dessus des donneurs, suivi sous l'objectif et dans
  le journal. Une victoire obtenue avant d'accepter la quête compte.
- **Équilibrage** : chaque ennemi de la zone a un niveau (affiché dans son
  nom) qui règle PV, attaque, expérience et or. Mêmes règles et même
  sauvegarde que les quêtes des villes.
- **Vérification** : 225 tests passent. Une simulation (`artifacts/dev/sim.mjs`,
  non suivie par git) enchaîne tous les services puis les ennemis restants :
  niveau 8 à la fin, aucune défaite, 2 à 4 tours par combat.
- **Limites** : la simulation joue parfaitement et soigne le héros avant chaque
  combat ; les fioles s'accumulent (16 à la fin) ; les textes en jeu sont sans
  accents ; difficulté et rythme à juger par l'utilisateur. Rien n'est commité.

## Donjon de l'Abbaye de Cendre, 22 décembre 2026

- **Demande** : « Oui, le donjon ».
- **Implémenté** : `web/src/abbey-dungeon.mjs`, une carte de 104 × 68 à huit
  salles (narthex, nef, scriptorium, crypte, cloître, réfectoire, cellules,
  sanctuaire), 13 ennemis de niveau 6 à 8, 2 feux. Deux leviers lèvent la
  grille du chœur ; la clé, derrière le Chantre, ouvre le sanctuaire.
- **Gardien de Cendre** : 240 PV, seconde phase sous la moitié de sa vie ; deux
  braseros facultatifs l'affaiblissent ; il laisse la Lame de Cendre. Il est
  réglé pour un héros d'environ niveau 9 : les quêtes de Valombre sont
  désormais nécessaires avant de finir le chapitre.
- **Rendu** : murs de salle (hauts derrière, bas devant), torches sur pied,
  grilles, et décor de combat en pierre. Une ancienne sauvegarde dans l'abbaye
  revient à sa porte ; `LEGACY_ABBEY` ne sert qu'aux tests des anciens rendus.
- **Vérification** : 230 tests passent ; simulation des combats
  (`artifacts/dev/sim-abbey.mjs`) ; captures au navigateur. Le donjon n'a pas
  été joué à pied d'un bout à l'autre au clavier.
- **Limites** : difficulté à juger par l'utilisateur ; les régions suivantes
  ont été rééquilibrées ensuite (section suivante).
  Rien n'est commité.

## Équilibrage des régions suivantes, 22 décembre 2026

- **Demande** : « Oui, équilibre-les ».
- **Implémenté** : `web/src/region-balance.mjs`, réglage unique. Trois niveaux par
  région à partir de 10 (Marches noyées 10-13, Monts 13-16, … Hautes brumes
  31-34, Hautes-Landes 34-37 ; Dernier Roi niveau 35). Monstres dimensionnés
  d'après un héros de référence ; l'histoire d'une région (3 quêtes, gardien,
  2 monstres) rapporte exactement ses 3 niveaux. Expéditions et quêtes de
  village valent une part de la tranche. Les fioles rendent au moins 20 %
  (fiole) ou 45 % (élixir) de la vie. Niveaux affichés dans le bandeau et
  l'atlas.
- **Vérification** : 235 tests ; simulation des 8 régions, du roi et des Landes
  sans défaite (`artifacts/dev/sim-campaign.mjs`, `sim-delve.mjs`) ; bandeau et
  atlas vus au navigateur.
- **Lame** : au-delà du niveau 10, l'attaque gagne 1,5 par niveau pour rester un
  choix face à l'étincelle (test dédié). Armes de région : attaque +2, pour que
  la première forgée dépasse la Lame de Cendre.
- **Limites** : réglé par simulation, à juger en jeu. Or et élixirs s'accumulent
  (plus de 4 000 or, 50 élixirs en fin de parcours) : l'économie reste à revoir.
  Une ancienne sauvegarde avancée à bas niveau devra monter par les expéditions
  des premières régions. Rien n'est commité.

## Économie, 22 décembre 2026

- **Demande** : « Oui, l'économie » (or et élixirs doivent rester précieux).
- **Implémenté** : `priceAt` dans `web/src/region-balance.mjs` — fioles, élixirs,
  matériaux et offrande coûtent plus cher au-delà du niveau 10. Forge régionale
  40 + 30 × rang (arme) et 30 + 25 × rang (armure) ; marché nettement plus cher
  que la forge. Élixirs gratuits réduits (coffres, quête principale,
  expéditions) ; artisanat et troc d'élixirs ne les multiplient plus. Gardiens
  d'expédition moins riches.
- **Vérification** : 237 tests (l'instantané des coffres compare désormais les
  anciennes quantités d'élixirs) ; simulation : environ 1 700 or et 8 élixirs à
  la fin sans aucun achat, contre 4 100 or et 53 élixirs avant ; prix vus au
  marché de Pont-Saule.
- **Limites** : réglé par simulation, à juger en jeu. Les fioles et élixirs déjà
  dans une sauvegarde sont conservés. Rien n'est commité.

## Format « une région = un fichier », 22 décembre 2026

- **Demande** : « Oui, prépare-le ».
- **Implémenté** : `web/src/regions/*.mjs` (données pures) construits par
  `web/src/zone-builder.mjs` ; outil `web/tools/check-region.mjs` ; format décrit
  dans `docs/REGION_FORMAT.md`. Premier fichier : `regions/fen.mjs` — les Marches
  noyées sont désormais **une zone continue** de 160 × 100 (quatre lieux nommés,
  14 créatures facultatives, 3 habitants avec 3 quêtes, 2 feux). Le mystère du
  jardin lève la grande vanne devant le palais. Les anciennes sauvegardes sont
  déplacées dans la zone ; `LEGACY_SCREENS` garde les quatre écrans pour les tests.
- **Limites** : sept régions (et les Landes) sont encore en écrans ; une région
  entièrement nouvelle demande encore du code (bestiaire, route) ; pas de donjon
  dans le format.

## Monts de Fer en une zone, 22 décembre 2026

- **Demande** : « Oui, continue ».
- **Implémenté** : `web/src/regions/peaks.mjs`, zone de 150 × 110 (quatre lieux,
  14 créatures facultatives, 3 quêtes, 2 feux). La cloche lève la herse devant
  le Cœur de la montagne. Le format gagne les falaises (`ridges`) et la vanne
  devient une barrière générique (`barrier`).
- **Vérification** : 245 tests ; simulation de la campagne sans défaite ; points
  de la zone vus au navigateur. La suite est décrite ci-dessous.

## Les sept dernières régions en grandes zones, 22 décembre 2026

- **Demande** : « Toutes d'un coup ».
- **Implémenté** : côte, sables, givre, sylve, scories, brumes et Hautes-Landes,
  un fichier chacune dans `web/src/regions/`. Plus aucune région n'utilise les
  quatre anciens écrans ; les transitions ne restent qu'entre village, zone et
  donjon. Chaque zone : quatre lieux, 14 créatures facultatives, 2 feux,
  3 habitants, 3 petites quêtes, une barrière levée par le mystère.
- **Format** : mers et îles, bassins, lave, glace, planchers, monuments et
  barrières horizontales (`docs/REGION_FORMAT.md`).
- **Quête modifiée** : celle de Ventepierre demande de saluer la pierre du Cercle
  des vents, au lieu de visiter l'ancien écran. Les anciennes sauvegardes suivent.
- **Vérification** : 248 tests ; simulation sans défaite ; tous les chemins
  parcourus par le vrai code de déplacement (`artifacts/dev/walk-ways.mjs`) ;
  quelques points de chaque zone vus au navigateur, deux barrières au clavier.
- **Non vérifié** : aucune zone jouée de bout en bout à la main ; équilibre des
  créatures facultatives et des petites quêtes non simulé ; appareils modestes.

## Les Confins : trois régions neuves, 22 décembre 2026

- **Demande** : « De nouvelles régions ».
- **Implémenté** : trois régions entières, village compris, un fichier chacune.
  Les Terrasses blondes (`gold`, niveaux 37 à 40 : blés, moulins), le Grand
  Ossuaire (`bone`, 40 à 43 : côtes géantes, première gardienne dragon) et les
  Lueurs profondes (`spore`, 43 à 46 : sous la montagne, sans soleil).
  Chacune : 14 créatures facultatives, 3 quêtes régionales, 4 petites quêtes.
- **Accès** : la passe au sud de Ventepierre s'ouvre quand sa quête principale est
  rendue ; elle mène au Relais des Confins (`outlands`), d'où partent les routes.
  L'objectif, le journal et l'atlas en parlent.
- **Format** : une région neuve ne touche plus aucune autre table
  (`docs/REGION_FORMAT.md`).
- **Propositions à valider** : noms, histoires, Relais des Confins et condition
  d'ouverture viennent de l'assistant.
- **Vérification** : 252 tests ; simulation sans défaite jusqu'au niveau 46 ;
  tous les chemins parcourus par le vrai code ; plusieurs points de chaque zone,
  les trois villages, le passage de Ventepierre et deux combats vus au navigateur.
- **Non vérifié** : aucune de ces régions jouée de bout en bout à la main ;
  créatures facultatives et petites quêtes non simulées ; appareils modestes.
  Rien n'est commité.

## Un donjon par région, 22 décembre 2026

- **Demande** : « Un donjon par région ».
- **Implémenté** : douze donjons écrits à la main, un par région, chacun avec sa
  propre mécanique, un second gardien, un gardien final à deux rythmes, un
  affaiblissement facultatif et une pièce d'équipement unique. Un fichier chacun
  dans `web/src/lairs/` ; format et outil décrits dans `docs/DUNGEON_FORMAT.md`.
  | Région | Donjon | Mécanique | Gardien |
  |---|---|---|---|
  | fen | Les Citernes du roi | niveau d'eau commun | La Mère des citernes |
  | peaks | La Fonderie des cloches | quatre cloches dans l'ordre | Le Marteleur |
  | coast | Le Ventre du Serment | cinq lanternes et une clé | La Figure de proue |
  | dunes | La Galerie des reflets | miroirs honnêtes ou menteurs | Le Sphinx aux mille faces |
  | frost | La Serre des quatre saisons | poêles qui fondent la glace | Le Jardinier d'hiver |
  | wild | Le Ventre du premier arbre | trois énigmes | La Souche couronnée |
  | ash | Le Puits des serments | trois chaînes à défaire | Le Grand Geôlier |
  | veil | Les Rayons interdits | pages à réunir et déduction | L'Index |
  | moor | Le Tertre aux trois foyers | un seul feu pour trois foyers | Le Roi du tertre |
  | gold | Les Silos du Régisseur | poids exacts | Le Charançon-roi |
  | bone | La Longue Échine | chutes à sens unique | Le Rongeur d'échine |
  | spore | Le Dortoir des deux lueurs | deux couleurs de lumière | Le Vieux Chapeau |
- **Facultatifs** : aucune quête principale ne les exige. L'entrée est dans la zone,
  avec un panneau ; l'atlas les cite et le journal suit ceux déjà visités.
- **Propositions à valider** : noms, histoires, énigmes et apparence des gardiens
  viennent de l'assistant.
- **Rendu** : le décor de combat reprend la matière du donjon ; un grand gardien
  devient transparent quand le voyageur passe derrière lui.
- **Sauvegardes** : atlas 8 ; une ancienne position sous une porte est décalée.
- **Vérification** : 274 tests, dont un parcours scripté de chaque donjon avec
  sauvegarde et chargement à chaque étape ; simulation sans défaite, avec ou sans
  affaiblissement ; vues des douze donjons, des portes et des vingt-quatre gardiens
  au navigateur ; une cloche sonnée, deux combats joués (une victoire, une défaite).
- **Non vérifié** : aucun donjon joué de bout en bout à la main ; difficulté des
  énigmes pour un vrai joueur ; appareils modestes. Rien n'est commité.

## Les donjons reliés à des quêtes, 22 décembre 2026

- **Demande** : « Relie-les à des quêtes ».
- **Implémenté** : douze quêtes, une par donjon, confiées par l'habitant de chaque
  ville qui n'avait encore rien à demander. Chacune demande de trouver ou de lire
  quelque chose dans le donjon, puis de vaincre le gardien. Trois se terminent par
  un choix (Forgehaute, Port-Lanterne, Grangeclaire). Trois objets personnels à
  ramasser : falot, voile, livre. Format dans `docs/DUNGEON_FORMAT.md`.
- **Règles** : quêtes facultatives ; un donjon déjà fait compte ; un choix ne se
  propose qu'une fois le travail terminé. Le journal rappelle désormais où aller
  pour chaque service en cours. Le niveau conseillé s'affiche à l'acceptation.
- **Propositions à valider** : histoires et personnages (Bran, le frère de Hesse,
  la mère de Nora…) viennent de l'assistant.
- **Vérification** : 292 tests, dont chaque quête de l'offre au remerciement avec
  sauvegardes ; simulation sans défaite, environ un niveau d'avance par rapport
  aux régions seules ; offre, objet, journal et un choix final vus au navigateur.
- **Non vérifié** : aucune quête jouée de bout en bout à la main. Rien n'est commité.

## Trois autres régions aux Confins, 22 décembre 2026

- **Demande** : « D'autres régions ».
- **Implémenté** : trois régions entières, chacune avec village, grande zone, 3 quêtes
  régionales, 4 petites quêtes, un donjon et sa quête.
  | Région | Village | Niveaux | Donjon | Mécanique | Gardien |
  |---|---|---|---|---|---|
  | La Futaie rousse (`rust`) | Rousseval | 46 à 49 | La Maison du calendrier | une seule saison à la fois | La Cinquième Saison |
  | La Mer partie (`reef`) | Basse-Attente | 49 à 52 | Le Palais sans eau | bulles, salles à vider, conques dans l'ordre | La Lanterne des grands fonds |
  | La Ville arrêtée (`hour`) | Faubourg-Vivant | 52 à 55 | Les Rouages du beffroi | cadran à deux aiguilles | Le Grand Carillon |
- **Accès** : Relais des Confins, sixième place prise sur huit. Les arbres du Relais
  ont été écartés des routes.
- **Rendu** : feuillages recolorés pour de bon (`leaves`), coraux, passants figés,
  pluie immobile ; le décor de combat suit la région (bois roux, coraux, rue).
- **Propositions à valider** : noms, histoires, énigmes et apparences viennent de
  l'assistant.
- **Vérification** : 298 tests, dont le parcours scripté des trois donjons et de
  leurs quêtes ; simulation sans défaite, avec ou sans affaiblissement ; tous les
  chemins parcourus par le vrai code ; au navigateur : villages, zones de jour et en
  partie de nuit, salles, six gardiens, quatre combats ouverts, un dialogue, une
  commande du cadran, journal et atlas.
- **Non vérifié** : aucune de ces régions jouée de bout en bout à la main ; petites
  quêtes et créatures facultatives non simulées ; énigmes et appareils modestes non
  éprouvés. Rien n'est commité.

## Techniques de combat, 22 décembre 2026

- **Décision** : l'utilisateur a accepté (« Oui, les techniques ») des techniques sans
  classe, apprises par l'usage, auprès de maîtres ou en battant des gardiens, quatre
  emportées au plus et changées librement au feu.
- **Implémenté** : 22 techniques (9 par l'usage, 6 de maîtres, 7 de gardiens), trois
  rangs, panneau `T`, touches 6 à 9 en combat. Voir [TECHNIQUES.md](TECHNIQUES.md).
- **Règles changées** :
  - étincelle : 4 % de la braise maximale (2 au début) ; garde : rend 5 % (2 au début) ;
  - brûlure et saignement montent aussi avec le niveau, au-delà de 10 ;
  - régénération ennemie : 8 % au lieu de 12 % ;
  - le coup annoncé est toujours celui qui tombe : une rage change le rythme au tour suivant ;
  - gardiens de région et de donjon plus endurants (sauf la première région).
- **Sauvegardes** : champ `techniques` ajouté ; une ancienne partie reçoit celles que sa
  pratique et ses victoires lui ont déjà values. Une technique non méritée est refusée.
- **Propositions à valider** : noms, textes, maîtres, prix et effets viennent de l'assistant.
- **Vérification** : 314 tests ; campagne simulée sans défaite, avec et sans techniques ;
  au navigateur : combat, leçon, feu, panneau, bureau et téléphone.
- **Non vérifié** : aucun combat long joué à la main ; neuf régions n'ont pas de maître ;
  rien de neuf n'est écrit au-delà du niveau 55 environ. Rien n'est commité.

## Équipement, 22 décembre 2026

- **Décision** : l'utilisateur a choisi « Plutôt l'équipement », après une proposition
  d'anneaux, d'objets rares et de trouvailles de donjon.
- **Implémenté** : deux anneaux et un talisman en plus de l'arme et de l'armure ;
  33 trouvailles (17 en coffre, 8 au marché, 8 au bout des expéditions) ; un effet propre
  à chacune des 15 récompenses de donjon et à la Lame de Cendre ; retrempe en atelier ;
  sac rangé par catégories, avec comparaison. Voir [EQUIPMENT.md](EQUIPMENT.md).
- **Sauvegardes** : champs `worn` et `tempers` ajoutés. Une ancienne partie reçoit les
  trouvailles des coffres déjà ouverts.
- **Propositions à valider** : noms, textes, effets et prix viennent de l'assistant.
- **Vérification** : 326 tests ; campagne simulée sans défaite, sans bijou et bien équipé ;
  au navigateur : atelier, sac sur bureau et téléphone, coffre, combat.
- **Non vérifié** : aucune partie jouée à la main avec l'équipement ; bien équipé et bien
  joué, le jeu devient facile (environ 60 % de vie restante au pire moment d'un gardien).
  Rien n'est commité.

## Maîtres, difficulté et dessins d'objets, 22 décembre 2026

- **Décision** : l'utilisateur a demandé les points 1, 2 et 3 de la liste proposée : des
  maîtres pour les neuf régions restantes, la difficulté, un dessin par objet.
- **Implémenté** : neuf techniques de maîtres (31 au total), une par région restante ;
  trois difficultés, Voyage par défaut ; 122 dessins ASCII en couleur, tous différents,
  dans le sac, les places portées et la collection.
- **Prix** : quatre leçons existantes ont été abaissées pour que les prix suivent l'ordre
  des régions (dunes 280, sylve 390, scories 450, ossuaire 670).
- **Sauvegardes** : champ `difficulty` ajouté ; une ancienne partie reste en Voyage.
- **Propositions à valider** : le choix de trois modes plutôt que de gardiens durcis pour
  tous, les noms, les textes, les prix et les dessins viennent de l'assistant.
- **Vérification** : 339 tests ; campagne simulée aux trois difficultés. Conte et Voyage
  sans défaite. Épreuve : aucune défaite avec des techniques bien jouées ; en jeu simple,
  1 défaite bien équipé et 4 sans bijou. Vus au navigateur : départ, sac, dessins, leçon,
  combat, aide sur téléphone.
- **Non vérifié** : aucune partie jouée à la main. Bravade et Semis de braise ne sont
  presque jamais choisis par le joueur simulé ; leurs effets sont testés, pas leur attrait.
  Rien n'est commité.

## Carte du monde, 22 décembre 2026

- **Décision** : l'utilisateur a demandé la carte du monde avant les trois grandes régions,
  et a précisé : « la carte doit être détaillé et belle réelement ».
- **Implémenté** : l'Atlas (M) s'ouvre sur une carte en ASCII coloré, calculée par le jeu :
  un sol propre à chacune des 16 régions, rivières, routes, villages, monuments, portes de
  donjon ; trois niveaux de zoom, glissement, fiche et voyage rapide par clic. Les longues
  fiches en liste ont été remplacées. Voir [WORLD_MAP.md](WORLD_MAP.md).
- **Propositions à valider** : la géographie (Confins à l'est, place des régions, côtes,
  rivières) et le rendu viennent de l'assistant. L'est reste réservé aux régions à venir.
- **Vérification** : 350 tests ; au navigateur : début de partie, partie avancée, zoom,
  glissement, fiche, voyage, téléphone.
- **Non vérifié** : vrai écran tactile, autre navigateur que celui de l'application.
- **Suite déjà approuvée** : trois grandes régions, niveaux 55 à 79 environ.
  Rien n'est commité.

## Trois continents, des îles et l'île maudite, 22 décembre 2026

- **Décision** : l'utilisateur trouve la carte « vraiment bien » et demande trois
  continents, des îles, un roi démon sur une île maudite, et « vraiment une grande carte
  comme dofus ».
- **Implémenté** : monde de 480 sur 270 unités, à parcourir par glissement ; quatre zooms
  et une mini-carte ; Vieilles Terres, Confins et Terre sans nom ; un pont d'îlots pour la
  passe des Confins ; six îles nommées avec une fiche ; l'Ile maudite et sa forteresse.
  Les régions ont gardé leur dessin. Voir [WORLD_MAP.md](WORLD_MAP.md).
- **Propositions à valider** : tous les noms (continents, mers, îles) ; le roi démon se
  nomme **Kovak** (Kavok à l'envers) et serait l'adversaire final, niveau 200 : chaque feu
  éteint l'a nourri, chaque feu rallumé l'affaiblit.
- **Pas encore jouable** : les îles, la Terre sans nom et Kovak n'existent que sur la carte.
  Aucun personnage, quête ou combat n'en parle encore.
- **Vérification** : 351 tests ; au navigateur : début de partie, partie avancée, zooms,
  glissement, mini-carte, fiche de l'île maudite, téléphone. Au plus près, le premier
  dessin a pris 3 secondes ; la vue d'ensemble agrandie s'affiche en attendant.
- **Suite déjà approuvée** : trois grandes régions, niveaux 55 à 79 environ.
  Rien n'est commité.

## Les trois grandes régions, 22 décembre 2026

- **Décision** : l'utilisateur avait approuvé trois régions plus grandes (niveaux 55 à 79) ;
  il a choisi « Les trois régions » comme suite de la carte.
- **Implémenté** : le Pays Cousu (55 à 63), le Delta d'Encre (63 à 71) et la Table des
  Géants (71 à 79). Chacune : une grande zone, une ville, un hameau, une histoire en quatre
  chapitres, quatre autres demandes, celle des profondeurs, deux donjons avec leur quête,
  quatre sortes de créatures et trois trouvailles au moins. Le premier donjon ouvre la
  route de la seconde moitié. La brume des Confins recule jusqu'à elles sur la carte.
- **Combat** : trois gestes nouveaux, toujours annoncés : Couture, Rature, Élan puis
  Écrasement. Quatre techniques : Rapiéçage, Post-scriptum, Coup de fourchette, Point
  final (35 au total). Le décor des combats en plein air est propre à chaque région.
- **Corrigé au passage** : les couleurs très claires des salles de combat débordaient en
  taches bleues.
- **Propositions à valider** : tous les noms, histoires, prix et niveaux viennent de
  l'assistant.
- **Vérification** : 373 tests, dont les six donjons joués de la porte à la sortie et les
  chapitres dans l'ordre ; combats simulés au niveau prévu ; au navigateur : zones, villes,
  deux hameaux, six donjons, 27 adversaires, carte, un combat sur téléphone.
- **Équilibre simulé** : gardiens de région battus par un joueur simple avec 34 à 62 % de
  vie restante, fioles comprises. Les gardiens de donjon battent le joueur simple dans le
  Pays Cousu et le Delta, comme dans les régions précédentes ; un joueur appliqué les bat
  tous, parfois de justesse (8 % de vie face à l'Édition intégrale).
- **Non vérifié** : aucune région jouée à la main du début à la fin. Rien n'est commité.
- **Suite possible, pas décidée** : faire entrer Kovak dans l'histoire ; les îles ; la
  presqu'île encore sous la brume (après le niveau 79).

## Iles, Cour de Kovak et fin de l'histoire (chantier du 22 decembre 2026, EN COURS)

Objectif de l'utilisateur : un jeu professionnel, riche, avec un vrai lore, qui donne envie de revenir. Noms, textes et recompenses sont des propositions.

- Implemente et teste par `tests/isles.test.mjs` : six iles et l'Ile maudite (`src/isles/*.mjs`, `isle-builder.mjs`), le passeur Marin a Port-Lanterne, la Cour de 24 salles puis le combat contre Kovak (`court.mjs`), les scenes, pactes et deux fins (`saga.mjs`, `saga-play.mjs`).
- Implemente, sans test dedie : contrats d'auberge (`bounties.mjs`), exploits et titres (`deeds.mjs`).
- Pas encore vu a l'ecran : tous les nouveaux decors, creatures et vitrines. Pas encore equilibre : iles, salles 79 a 199, Kovak.
- A faire : panneaux Chroniques / Exploits / Contrats dans `app.mjs` (les donnees existent, aucun ecran ne les montre), son et musique, `docs/LORE.md`, `docs/ISLES.md`, `docs/PROGRESSION.md`.
- **Verifie a l'ecran le 22 decembre 2026** (par planches et par quelques passages en jeu, pas en jouant du debut a la fin) : les sept iles, une dizaine de salles sur 24, le puits, les creatures des iles, une partie des reflets, Marin, le Miroitier, le tableau des contrats, une scene de Kovak, le debut du combat final, la carte, le format telephone.
- Corrige a cette occasion : coques et grand arbre redessines ; barque du passeur, a quai sur l'eau ; Marin a une seule apparence ; douze gardiens des premieres regions ont chacun leur silhouette (`DRAWN` dans `src/gfx/actors.mjs`, accessoires dans `src/gfx/beasts.mjs`) au lieu du meme squelette teinte ; miroirs au fond des combats de la Cour ; combat final en exterieur (`open` sur `court.well`) ; portrait de Kovak ; niveaux des iles sur la carte ; trois avis differents au tableau (`tests/bounties.test.mjs`).
- **Fait ensuite, le 22 decembre 2026** : equilibrage des iles, de la Cour et de Kovak par simulation (`tests/saga-balance.test.mjs`) ; double chute en combat corrigee ; panneau Renom (touche K : exploits, titres, chroniques, pactes, contrats) et annonces a l'ecran ; un niveau rend toute la vie ; musique, ambiances et bruitages sans fichier (`music.mjs`, `audio.mjs`, touche O) ; documents `LORE.md`, `ISLES.md`, `PROGRESSION.md` ; les 24 salles de la Cour ont chacune leurs murs, leur lumiere, leur sol et leurs meubles (`DRESS` dans `court.mjs`), car elles se ressemblaient trop ; les deux fins vues a l'ecran. 385 tests passent.
- **Partie complete jouee par un automate, le 22 decembre 2026** (`tools/playtest/play-through.mjs`) : l'histoire va du niveau 1 a la fin sans blocage ni defaite. Ce que la mesure a fait changer (propositions, pas encore jugees par l'utilisateur) : experience reduite dans les lieux depasses, trois fioles par combat, retrempe plus chere, Cour plus resistante. Voir `docs/PROGRESSION.md`.
- **Implemente ensuite** : la Reserve sous le puits de Clairval (`src/reserve.mjs`), 55 rayons du niveau 30 au niveau 300, huit regles, 40 objets perdus a rendre ; le puits est enfin visible sur la place. Verifie a l'ecran : Tine, trois rayons, la remontee, un combat ; neuf salles de la Cour sur 24 en jeu.
- **Reste a faire ou a verifier** : ecoute de la musique par l'utilisateur ; une partie entiere jouee par un humain ; quinze salles de la Cour vues par planche seulement ; une partie des reflets. Rien n'est commite.
- **Ouverture, conseils et accents, le 23 decembre 2026** (implemente ; choix de l'assistant, a juger par l'utilisateur) :
  - premier soir et premier matin racontes sur les lieux du jeu (`src/tales.mjs`) ; quatorze conseils donnes une seule fois (`src/hints.mjs`, gardes dans la sauvegarde ; mots differents sur telephone) ;
  - en combat, les degats du prochain coup sont affiches, avec et sans garde, et exacts (`foeBlow`, teste) ; un gardien qui s'embrase ne change plus le coup deja annonce ;
  - premier gardien plus solide : 300 PV, attaque 16 ;
  - **les textes du jeu ont leurs accents**. La regle « sans accents » etait une habitude de l'assistant, pas une decision de l'utilisateur. Dessins, cartes et identifiants restent en ASCII. Outils : `web/tools/accents/` (`fixes.txt` = corrections relues a la main). Les nouveaux textes s'ecrivent directement accentues ; ne pas repasser `accent.py write` sur un texte deja accentue, il abime les « a / à » ;
  - verifie a l'ecran : les 24 salles de la Cour, le premier soir, le premier matin (fin « donner »), conseils et combat sur ordinateur et telephone. 397 tests passent ; l'automate finit l'histoire sans defaite, au meme rythme qu'avant.
- **Reste** : une partie entiere jouee par un humain ; la musique a ecouter ; des fautes d'accord ou d'accent peuvent subsister dans environ 7 000 textes (relus par familles de mots, pas ligne a ligne). Rien n'est commite.

## La petite maison et relecture du debut (23 decembre 2026)

- **Implemente** (choix de l'assistant, a juger par l'utilisateur) : apres la fin de l'histoire, Mira donne la cle d'une maison a Clairval, a cote de chez Lys (`web/src/home.mjs`, `home-play.mjs`, `gfx/home-looks.mjs`).
  - neuf amenagements, du foyer gratuit a la fenetre a 16 000 or (33 910 or en tout) ; chacun donne un petit bonus permanent ;
  - 24 souvenirs poses d'eux-memes sur les buffets : 18 regions, 6 iles ; 13 visiteurs, un cadeau chacun ; un chat apres trois amenagements ; des reves quand on dort ;
  - trois familles d'exploits « Chez soi ». Les anciennes sauvegardes se chargent sans la maison et la recoivent.
- **Verifie a l'ecran** : porte, maison vide, a moitie faite, pleine, apres la fin ; dialogue de la cheminee sur telephone. Tous les visiteurs et souvenirs ne l'ont pas ete un par un.
- **Textes** : les 7 124 textes du jeu (lieux, quetes, donjons, iles, Cour, exploits, chroniques) et ceux de l'interface ont ete relus ligne a ligne par l'assistant, en deux tours. Environ 160 fautes corrigees en tout, la plupart nees de la pose automatique des accents (« un jeu de des », « Prenez-là », « La Fossé », participes sans accent). Les pages d'outils (`*-review.mjs`) restent sans accents : elles ne font pas partie du jeu.
- 406 tests passent ; l'automate finit l'histoire au niveau 200 en 24,7 h estimees. Il ne visite pas la maison.
- **Reste** : une partie jouee par un humain, qui jugera aussi le ton des textes ; la musique a ecouter. Rien n'est commite.

## Les merveilles (23 decembre 2026)

- **Constat** : les premieres heures etaient les plus nues. Valombre n'avait aucun grand decor, les Marches noyees et les Monts de Fer un seul (la porte du donjon), les neuf anciens villages aucun ; les regions lointaines en ont de 50 a 300.
- **Implemente** (choix de l'assistant, a juger par l'utilisateur) : 46 « merveilles », une chose remarquable par lieu, a regarder de pres (`web/src/wonders.mjs`).
  - 28 dessins nouveaux dans `web/src/gfx/landmarks.mjs` : grue des carriers, chene a la porte, clocher couche, roue des vannes, cloche fendue, enclume du geant, arche des lanternes, harpe du vent... ; le moulin existait deja. 16 merveilles donnent un nom a un decor deja pose dans les Confins et les iles ;
  - chacune : deux phrases, un peu d'experience une seule fois (12 % d'un niveau du lieu), une page dans Renom (onglet Merveilles, avec un indice pour celles qui restent dans les lieux deja vus), un compte dans la fiche de l'atlas, trois exploits ;
  - gardees dans la sauvegarde (`wonders`) ; une ancienne sauvegarde se charge sans aucune.
- **Regle** : les murs des neuf anciens villages et de la Citadelle ne changent pas (`tests/scenery.test.mjs`). Leurs merveilles recouvrent des obstacles qui existaient (`over`, `boxes`). Le Carrefour n'en a pas : rien n'y bloque le passage.
- **Corrige au passage** : les cheminees de l'ile du Fourneau etaient dessinees comme la cheminee de la petite maison (deux dessins du meme nom ; un doublon arrete maintenant le jeu au chargement) ; niveaux des iles dans l'atlas ; un nom de poteau sans accent.
- **Verifie** : 410 tests ; l'automate finit l'histoire. A l'ecran : les 28 dessins et six merveilles des Confins et des iles, par planches ; le moulin en jeu (dialogue, experience), l'onglet Merveilles, l'atlas.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Le Carrefour vivant et la grande table (23 decembre 2026)

- **Mesure** : `RHYTHM=1 node tools/playtest/play-through.mjs wise` compte, heure par heure, ce qui arrive de nouveau (lieu, niveau, objet, quete, merveille...) et liste les plus longues attentes. Avant : 45 nouveautes par heure au debut, 17 a 28 dans la Cour, avec deux descentes de Reserve obligees entre deux salles (39 en tout).
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) :
  - `web/src/table.mjs`, `table-play.mjs` : dans chaque salle de la Cour, une personne est restee assise pres d'une vitrine. Une fois le reflet vaincu, trois phrases, une seule la fait se lever ; se tromper ne coute rien. Elle rentre au Carrefour et prend sa place a table (24 places, la derniere est celle du joueur). Experience : 12 % de la tranche de la salle ;
  - Perpetue met la table des le debut du jeu, avec les noms sur des cartons : ils annoncent la Cour. Son mari Auguste est dans la salle 22. Petits bonus permanents a 6, 12, 18 et 24 convives ;
  - 18 braseros, un par region, au bord des routes du Carrefour et du Relais : on y donne une braise quand la region est sauvee (10 % d'un niveau, un elixir) ;
  - apres la fin, quelqu'un de plus en bout de table (selon la fin choisie) ;
  - le Carrefour, qui etait vide : deux grandes tables sous des lampions, deux chariots, un poteau aux dix directions ;
  - deux familles d'exploits, deux conseils, l'objectif des salles apres le combat.
- **Regle** : les murs du Carrefour ne changent pas (`tests/scenery.test.mjs`). Tout y est pose dans `crew`, avec le type `solid` pour ce qui arrete le pas sans rien dire. Les braseros sont a trois cases des passages, pour ne pas voler la touche E.
- **Mesure apres** : environ 40 nouveautes par heure dans la Cour, 15 descentes au lieu de 39, histoire finie en 22 h estimees au lieu de 24,7.
- **Verifie** : 416 tests ; l'automate ramene les 24 convives et finit l'histoire. En jeu : le brasero des Marches noyees, la visite d'Evrard (mauvaise reponse puis bonne). Par planches : les tables vides et pleines, de jour et de nuit, les deux fins, cinq salles. Pas vu : les autres visiteurs un par un, ni le telephone.
- **Reste** : une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Les betes perdues (23 decembre 2026)

- **Constat** : dans chaque region, 14 a 17 combats separaient l'entree des terres sauvages du donjon, sans rien a decouvrir. Les heures les plus creuses etaient celles des trois grandes regions.
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) : 25 betes, une par region, trois dans chacune des trois grandes.
  - `web/src/strays.mjs` (contenu, controle de sauvegarde), `strays-play.mjs` (rencontre, combat, compagnon), `gfx/pets.mjs` (15 corps nouveaux) ;
  - Kovak a pris leur nom, et ce que l'on oublie grandit. Un avis en ville dit comment la bete aimait qu'on l'aborde, sans dire qui la cherche. Trois manieres de l'approcher : la bonne retire un quart de sa vie. Battue, elle rapetisse, retrouve son nom et rentre pres de son maitre. Experience : 22 % d'un niveau, et un elixir ;
  - une bete rentree peut accompagner le heros, une seule a la fois, avec un petit effet. Elle le suit sur la carte, passe les portes avec lui et se tient a ses cotes au combat. On en change dans Tenue ;
  - un onglet Betes dans Renom, une page du bestiaire (groupe « Un peu partout »), trois exploits (88 en tout), deux conseils.
- **Mesure** : l'automate revenait en ville sans raison apres chaque sortie, ce qui gonflait la duree et creusait les heures 13 a 16. Il ne revient plus que s'il s'est passe quelque chose ou si une quete l'attend. Ne pas comparer les durees d'avant et d'apres : 22 h devient 19 h surtout pour cela.
  - A automate egal (`NOBEASTS=1` pour jouer sans les betes) : l'heure la plus creuse avant la derniere passe de 21 a 30 nouveautes ; les attentes de plus de six minutes, niveaux et objets rendus non comptes, de 50 a 42.
  - Restent des attentes d'environ dix minutes avant plusieurs donjons (Terrasses blondes, Lueurs profondes) et entre certaines salles de la Cour.
- **Verifie** : 421 tests, 145 lieux ; l'automate gagne contre les 25 betes et finit l'histoire. En jeu : l'avis, la rencontre, le combat, le retour du nom, le compagnon en marche et d'une zone a l'autre, le sac, la tenue, l'onglet, et la rencontre sur telephone. Par planches : 24 betes de jour et une dans la neige de nuit ; douze une fois rentrees ou en compagnon.
- **Reste** : une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Les soirs d'avant (23 decembre 2026)

- **Implemente** (textes et chiffres : propositions de l'assistant) : 24 petites scenes, une par salle de la Cour, derriere une glace doree pres du deuxieme eclat (`web/src/evenings.mjs`, `evenings-play.mjs`). On y refait trois gestes du soir ou la personne a tout donne a Kovak, puis on rapporte la chose qu'il n'a pas prise. Le reflet de la salle en est trouble.
- **Verifie** : tests, 24 scenes finies par l'automate ; la premiere jouee en jeu jusqu'au bout. Les autres n'ont ete vues que par planches.

## Voies, arbre, elements et equipement visible (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « tous les equipements doivent apparaitre visuellement, il faut un arbre de competences, chaque attaque en combat doit etre coherente, des classes comme dofus un peu, affinites elementaires ». Elle **remplace la regle « progression sans classe »**.
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/CLASSES.md` :
  - six voies : Braisier, Passeur, Carrier, Courlis, Ronceur, Horloger. Chacune a deux elements, un rythme de combat propre et un arbre de trois branches ; 54 sorts et 36 dons en tout ;
  - quatre elements en anneau, un pour chaque creature, affinites par points, armures qui protegent de l'element de leur pays ;
  - coups nommes d'apres l'arme tenue ou le corps de la creature, un geste et un effet visible par sort, degats affiches au-dessus de celui qui les recoit ;
  - 35 armes, 34 armures, 23 anneaux et 29 talismans visibles sur le personnage, plus l'echarpe de la voie ; portrait tournant dans le sac. Le personnage a ete refait par `web/tools/export-hero.py` (Blender 5.2) ;
  - bestiaire avec l'element et le point faible, trois conseils, cinq exploits, aide ; combat refait sur telephone, un tour tient sur un ecran.
- **Compatibilite** : une ancienne sauvegarde se charge sans voie et son combat ne change pas. Elle peut en choisir une a tout moment (X).
- **Mesure** : l'automate finit l'histoire avec chaque voie en 17,9 a 19,0 h estimees, au plus une defaite.
- **Vu a l'ecran** : choix de la voie, arbre, affinites, sac, bestiaire, un combat avec chacune des six voies, sur ordinateur ; choix, arbre et combat sur telephone. Les effets et les tenues par planches. Pas vus un par un en combat : les 54 sorts.
- 441 tests passent.
- **Reste** : l'avis de l'utilisateur sur les voies ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Groupes d'ennemis (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Groupes d'ennemis », sur la proposition suivante : deux a quatre creatures a la fois, choix de la cible, sorts de groupe ou a cible unique, roles (proteger, soigner, frapper fort), bete compagne qui se bat, plus proche de Dofus.
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/GROUPS.md` :
  - environ 380 groupes dans le monde, tires de la creature elle-meme, rien dans la sauvegarde ; jamais avant le niveau 3 ; chefs, elites et contrats restent seuls ;
  - garde du corps, garde-malade, grosse brute, avec un signe au-dessus de la tete ; changer de cible ne prend pas de tour ;
  - 16 sorts de voie et 8 techniques touchent tout le groupe, trois passent derriere le garde ;
  - les 25 betes ont chacune une action (touche B), sans prendre de tour ;
  - les gardiens de donjon (niveau 20 et plus) et des salles de la Cour appellent des renforts a mi-vie, au prix de leur propre vie ;
  - arene a plusieurs, une carte par adversaire, total des degats du tour, avertissement si un coup lourd se prepare ailleurs que chez la cible ; conseils et aide.
- **Regle** : un gardien doit rester battable sans aucune technique. Le joueur automatique « simple » lit desormais les degats ecrits sur les boutons et le total du tour, et reessaie apres une defaite : ne pas comparer ses durees avec les anciennes.
- **Mesure** : histoire entiere avec chaque voie et sans voie, 17,3 a 18,5 h estimees ; aucune defaite pour le joueur prevoyant, quatre en sept parties pour le simple, toutes aux niveaux 5 a 8.
- **Vu a l'ecran** : groupes de deux et de quatre, renforts d'un chef, sort de groupe, bete simple et bete de groupe, sur ordinateur (1500 et 1366 de large) ; un groupe de quatre sur telephone, ou il faut encore defiler un peu. Les 54 sorts face a un groupe sont verifies par les tests, pas vus un par un.
- 451 tests passent.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Panoplies (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Les panoplies », sur la proposition suivante : des ensembles arme, armure, anneaux et talisman lies a une region ou a un donjon ; deux, trois ou quatre pieces donnent un bonus qui grandit et change la facon de jouer ; la panoplie complete se voit sur le personnage ; une raison de refaire un donjon pour la piece qui manque, comme dans Dofus. Les metiers viendraient plus tard, pour fabriquer certaines pieces (pas encore demande).
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) ; detail et liste dans `docs/SETS.md` :
  - 23 panoplies : une par region (18), Valombre, deux pour la Cour, et deux de trois bijoux (iles, profondeurs) qui se combinent avec deux pieces d'une autre ;
  - chaque panoplie complete donne une regle a elle seule (coups qui touchent les voisins, compagnon plus rapide, premier tour sans coup recu, surplus qui passe au suivant...) ;
  - douze bijoux nouveaux, trouves a coup sur au bout d'une expedition dans les profondeurs de leur region ; l'entree des profondeurs l'annonce ;
  - une crete lumineuse derriere les epaules, propre a chaque panoplie complete ;
  - sac : rubrique Panoplies, bouton « Tout porter », ce qui manque et ou ; bestiaire, conseil, aide, trois exploits (99 en tout) ;
  - une arme ou une armure de panoplie se retrempe, meme sans effet propre.
- **Compatibilite** : rien de nouveau dans la sauvegarde ; une ancienne sauvegarde profite des pieces deja trouvees.
- **Correction de compte** : le jeu a 34 armes et 32 armures (et non 35 et 34), 30 anneaux et 35 talismans.
- **Mesure** : histoire entiere, avec chaque voie et sans voie, en cherchant les panoplies ou non (28 parties). Sans les chercher : 17,1 a 18,5 h estimees ; en les cherchant : 17,9 a 19,0 h, avec douze expeditions de plus. Defaites : aucune pour le joueur prevoyant ; quatre en sept parties pour le simple dans les deux cas, toutes aux niveaux 5 a 8. Le collectionneur complete a peu pres une panoplie par region.
- **Constate, anterieur aux panoplies (corrige ensuite, section suivante)** : un joueur prevoyant qui a une voie bat les gardiens de la Cour en 3 ou 4 tours (7 a 11 pour le joueur simple). Les voies ont rendu la fin du jeu trop facile pour lui ; un reglage est propose a l'utilisateur.
- **Vu a l'ecran** : les 23 cretes par planches ; le sac, un combat de groupe, l'entree des profondeurs et la marche avec une panoplie complete, sur ordinateur ; le sac sur telephone. Les autres regles sont verifiees par les tests, pas vues une par une.
- 463 tests passent.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Gardiens de la Cour renforces (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Oui, renforce-les », a propos des gardiens de la Cour de Kovak.
- **Implemente** (nom, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/PROGRESSION.md`, « Sous verre » :
  - les deux gardiens de chaque salle et Kovak sont sous verre : un seul coup ne prend qu'une part de leur vie, les tres grands coups fendent le verre puis le brisent ; brulures, plaies et renvois passent dessous ; un verre neuf a mi-vie ;
  - un peu plus de vie et de force a partir de la septieme salle, et pour Kovak ;
  - une vitrine dessinee autour du gardien, avec ses fentes, a la taille de chacun ; les boutons montrent les degats arretes ; conseil, aide, bestiaire.
- **Pourquoi ainsi** : ajouter seulement de la vie aurait allonge les combats du joueur simple, deja longs, sans corriger les coups enormes des voies.
- **Mesure** (21 parties entieres) : reflets battus en 6 a 7 tours par le joueur prevoyant (4 a 6 avant), 9 a 15 par le simple (6 a 13) ; Kovak en 8 a 9 (5 avant dans la partie relevee) et 9 a 15. Aucune defaite nouvelle ; les panoplies ne redonnent pas l'avantage d'avant. L'histoire dure 17,2 a 18,5 h estimees.
- **Vu a l'ecran** : trois combats sur ordinateur, dont un jusqu'au bris du verre, Kovak sur telephone, les vitrines de tous les gardiens sur une planche.
- 469 tests passent.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Metiers (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Oui, les metiers », sur la proposition qu'ils servent a fabriquer certaines pieces de panoplie. (« Les metiers des gardiens », plus haut, est autre chose.)
- **Implemente** (noms, textes et chiffres : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/TRADES.md` :
  - six metiers de cent niveaux, tous ouverts a tous, appris en pratiquant : cueillette, mine, forge, couture, bijouterie, alchimie ;
  - 266 points de recolte, quatorze par pays, un dessin par pays ; ils repoussent apres 1500 pas ; 19 materiaux rares nouveaux ;
  - un etabli dans chaque atelier et chez Orren : commandes, une piece de panoplie par region (dont les douze des profondeurs, qui restent aussi a trouver), fournee d'elixirs ; retrempe de maitre a l'atelier ;
  - quatre chefs-d'oeuvre au niveau 90, avec quelque chose de chacun des dix-neuf pays ; ensemble, une vingt-quatrieme panoplie (boire une fiole ne prend plus de tour) ;
  - panneau Metiers (touche Y), deux conseils, aide, cinq exploits (104 en tout) ; sur petit ecran, ce que l'on ramasse s'affiche un instant.
- **Regle** : un pays enseigne jusqu'a son niveau plus douze, et une commande paie moins que ses materiaux au marche. Sans la premiere regle, les commandes rapportaient plus de 150 000 or.
- **Compatibilite** : champ `trades` facultatif ; une ancienne sauvegarde commence tous les metiers au niveau 1. Les anciennes recettes restent sans niveau demande.
- **Mesure** (quatorze parties entieres de collectionneur) : 18,7 a 19,6 h estimees pour le joueur prevoyant, aucune defaite ; 19,5 a 20,2 h pour le simple, deux defaites au niveau 8. Gardiens de la Cour inchanges.
- **Vu a l'ecran** : les recoltes des dix-neuf pays cote a cote, une recolte en marchant, le panneau, l'etabli et un combat avec la nouvelle panoplie sur ordinateur ; le panneau et l'etabli sur telephone.
- 480 tests passent.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Debut adouci (23 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Adoucir le debut ».
- **Implemente** (chiffres et textes : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/PROGRESSION.md`, « Les premiers niveaux » :
  - l'Ombre affamee frappe moins fort ; avant le niveau 10, un groupe de deux frappe a peine plus qu'une creature seule ;
  - une defaite avant le niveau 10 ne coute plus d'or ; a tout niveau, elle donne un conseil tire du combat perdu et rappelle le choix de difficulte.
- **Mesure** : Valombre, sept parties chacun, joueur simple et joueur debutant (nouveau) : quatre defaites avant, aucune apres. Histoire entiere du joueur simple : aucune defaite en sept parties, duree inchangee.
- **Vu a l'ecran** : la defaite et son conseil, sur ordinateur et sur telephone.
- 482 tests passent.
- **Reste** : l'avis de l'utilisateur ; une partie jouee par un humain ; la musique a ecouter. Rien n'est commite.

## Personnages et decors en ASCII (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : ameliorer ce qu'on peut en ASCII, notamment les personnages et les decors.
- **Implemente** (choix visuels : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/ART_TOOLING.md`, « Rendu par la forme » :
  - les lettres suivent la forme des objets : contours arrondis, bras detaches du corps, ombre au contact du sol ;
  - personnages : tetes un peu plus grandes, yeux visibles, lumiere modelee ; vingt-deux coiffures, barbes, chapeaux, robes, tabliers et sacs ; peaux variees ; Mira, Orren, Lys, Marin, Tine et le barde ont chacun leur silhouette ;
  - decors : prairies nuancees, bords de chemins effranges, boue et mousse, dunes, neige, eau, toits en ardoises, arbres en volume ; fleurs en nappes, roseaux, nenuphars, cailloux.
- **Corrige** : un lieu sauvage montre hors partie (veillees) restait noir s'il contenait un groupe d'ennemis.
- **Mesure** : avec le vent, 1,1 % des points de l'image changent en un sixieme de seconde (1,0 % avant), 1,2 % en marchant (1,2 % avant) : pas de clignotement ajoute. Environ 1 ms par image sur ce PC ; pas mesure sur un vrai telephone.
- **Vu a l'ecran** : avant et apres cote a cote au village et en foret, onze lieux de jour ou de nuit, deux interieurs, deux donjons, un combat a quatre, le sac, les vingt-quatre panoplies ; format telephone.
- 487 tests passent.
- **Reste** : l'avis de l'utilisateur ; l'essai sur un vrai telephone. Rien n'est commite.

## Interieurs et donjons en ASCII (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : ameliorer les interieurs (reponse « Oui, les interieurs »), donjons compris.
- **Implemente** (choix visuels : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/ART_TOOLING.md`, « Interieurs et donjons » :
  - chaque meuble du plan est dessine pour ce qu'il est : atre allume, comptoir et bouteilles, tables mises avec bancs, escalier, etablis et outils, enclume, bac d'eau, lingots, jardinieres, rayonnages, sceau des archives ;
  - murs avec fenetres, rideaux, tentures, outils ou herbes selon le metier ; cloisons plus fines ; tapis ; murs et bois propres a chaque pays ;
  - donjons : torcheres la ou il faisait trop noir, bannieres, niches, grilles, chaines, lierre ou neige, debris au pied des murs, dalles usees, filets et rosaces, margelles autour des bassins ;
  - maison du joueur : murs, fenetres et vrai tapis ; ses meubles ne changent pas.
- **Corrige** : les miettes du plan s'affichaient en carres d'herbe ; plusieurs meubles sortaient en pans de mur ; un sol tres eclaire par un feu virait au vert ; la lumiere d'une flamme sautait quand la camera bougeait (sa phase dependait de son rang) : elle garde son rythme, et les lampes au-dela de la 24e s'eteignent en douceur.
- **Inchange** : plans, collisions, objets et sauvegardes.
- **Mesure** : 0,3 % des points changent en un sixieme de seconde a l'auberge (0,2 % avant), 0,5 % a l'abbaye (0,5 % avant), 0,9 % aux archives et 1,2 % a la Cour (pas mesurees avant). Environ 1 ms par image sur ce PC.
- **Vu a l'ecran** : avant et apres cote a cote ; une quinzaine de pieces dans huit pays, la maison dans une vraie partie, l'abbaye, plusieurs antres et salles de la Cour ; une auberge au format telephone.
- 494 tests passent.
- **Reste** : l'avis de l'utilisateur ; les cavernes (antres rocheux), non retravaillees ; l'essai sur un vrai telephone. Rien n'est commite.

## Monstres en ASCII (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : ameliorer les monstres (reponse « Les monstres », de preference aux cavernes).
- **Implemente** (choix visuels : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/ART_TOOLING.md`, « Bestiaire anime » :
  - 123 creatures sur 303 n'etaient qu'un loup, une chauve-souris, un squelette ou un dragon repeints : plus aucune ;
  - une vingtaine de corps de betes animes : loups (ronces, givre, banquise, scorie), chien, sanglier, taupe, salamandre, ronce, araignee, scorpion, crabes, sangsue, corbeau, vautour, mite, moustique, ombres, eclat, minute perdue, dragons, golems, sphinx, rongeur ;
  - une vingtaine de personnes hostiles habillees : noyes, mineur petrifie, marin sans visage, garde du mirage, chevalier sous glace, gardien d'ecorce, armure en fusion, epouvantail, fossoyeur, marcheur de spores, ratisseur, geoliers et gardiens d'antres ;
  - les betes respirent, battent des ailes, remuent la queue, prennent leur elan, frappent et reculent ; les autres corps respirent et se penchent ;
  - elites reconnaissables a leur teinte et a ce qui tourne autour d'elles ; dans un groupe, chacun a sa nuance et sa place ; les creatures des profondeurs ressemblent a celles du pays ; betes perdues refaites aussi.
- **Corrige** : la seconde lampe des combats, tres bleue, effacait les couleurs des creatures ; elle est presque blanche.
- **Inchange** : forces, comportements, collisions et sauvegardes.
- **Mesure** : 0,7 a 2,2 % des points changent en un sixieme de seconde dans quatre lieux, du meme ordre qu'avant : pas de clignotement ajoute. 2 a 3 ms par image sur ce PC (1 a 2 avant).
- **Vu a l'ecran** : planches des creatures simples avant et apres, une dizaine de lieux, douze duels, deux combats de groupe en partie reelle, un combat au format telephone, trois betes perdues en portrait.
- 503 tests passent.
- **Reste** : l'avis de l'utilisateur ; les elites vues en duel mais pas sur la carte ; les corps deja construits (tache, livre, theiere, horloge...) ne bougent que d'un bloc ; les cavernes ; l'essai sur un vrai telephone. Rien n'est commite.

## Corps simples redessines et animes (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : reprendre les corps restes simples (reponse « Les corps simples », de preference aux cavernes).
- **Implemente** (choix visuels : propositions de l'assistant, a juger par l'utilisateur) ; detail dans `docs/ART_TOOLING.md`, « Bestiaire anime » :
  - une vingtaine de corps refaits et articules : ciseaux, pelote, mannequins, machine a coudre, tache, rature, plume, livre, pieuvre, Index, fourmi, couteau, flan, theiere, piece montee, poissons des profondeurs, bonshommes de neige, vers, souches, champignons, souffleur, charancon, horloge, cerfs, crabes a chapelle et a bollard ;
  - ceux qui partageaient un corps ont chacun le leur : le Grand Patron en papier, la Robe jamais portee, la Premiere Vendeuse, l'Essayeur, le Point final, le Plongeur, l'Edition integrale, le Regard du lagon ; le Prote et le Reflet sans maitre sont des personnes ;
  - les betes perdues tournent la tete, bougent les oreilles et la queue ; la cle de la souris tourne ;
  - en combat, les corps qui ont un visage de face se montrent de trois quarts.
- **Corrige** : la carte dessinait toutes les creatures du pays, meme tres loin de l'image.
- **Inchange** : forces, comportements, collisions et sauvegardes.
- **Mesure** (sur ce PC) : environ 2,7 ms par image avec un groupe de quatre dans les Brouillons (3 avant), 1,3 en foret (3,7 avant). Points qui changent en un sixieme de seconde : 1,2 % a la Courtepointe (1,1 avant), 0,5 % au Festin (0,1 avant), 1,9 % aux Brouillons (0,4 avant) : ce sont les creatures qui bougent, dans trois lieux seulement.
- **Vu a l'ecran** : toutes les creatures refaites sur planches, au repos, une partie en elan et en coup ; seize duels ; quatre lieux ; quatre elites sur la carte ; un combat de groupe en partie reelle ; les vingt-cinq betes perdues a deux instants.
- 505 tests passent.
- **Reste** : l'avis de l'utilisateur ; les cavernes ; l'essai sur un vrai telephone. Rien n'est commite.

## Portraits animes du bestiaire (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : montrer chaque creature dans le bestiaire (reponse « Oui, le bestiaire »).
- **Implemente** (mise en page et choix visuels : propositions de l'assistant, a juger par l'utilisateur) :
  - le bestiaire s'ouvre sur le pays ou l'on se trouve ; une liste et deux fleches changent de pays,
  - une vignette par creature et un grand portrait anime, chez elle ; bouton « Voir son coup » si les animations sont actives,
  - les noms de ses coups, une fois vaincue ; avant, une ombre, sans couleurs ni tactique (le nom reste visible, comme avant),
  - les vingt-cinq betes perdues ont chacune leur portrait, avec leur don une fois rentrees ; le total du bestiaire reste 209 fiches.
- **Inchange** : sauvegardes, combats, conditions pour inscrire une creature.
- **Vu a l'ecran** : les 233 vignettes sur une planche ; plusieurs pays en grand sur ordinateur ; Valombre au format telephone.
- 508 tests passent.
- **Reste** : l'avis de l'utilisateur ; les cavernes ; l'essai sur un vrai telephone. Rien n'est commite.

## Outils : Ruflo ecarte (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : se passer de Ruflo (github.com/ruvnet/ruflo, orchestration de plusieurs agents). Rien n'a ete installe. Raisons donnees : consommation, doublon avec les consignes du projet, aucun apport au jeu lui-meme.

## Musique orchestrale (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : une musique de qualite professionnelle, avec de vrais instruments et un orchestre, en s'inspirant de ce qui existe dans son projet `Idle-Reparateurs-Realite`.
- **Implemente** (compositions et repartition : propositions de l'assistant, a juger a l'oreille par l'utilisateur) :
  - onze pieces originales d'une a deux minutes (titre, refuges, pays ouverts, pays sombres, hauteurs, pays etranges, donjons, combat, boss, Cour, Kovak) et trois fanfares (victoire, defaite, niveau),
  - l'air de Kavok (re la sol si re) les relie ; il est a l'envers a la Cour et contre Kovak,
  - instruments enregistres : Muse Sounds (cordes, bois, cuivres, percussions, choeur) et harpe VSCO 2,
  - dans le jeu : fondus, boucles sans coupure, la musique d'un pays reprend ou le combat l'a coupee, fanfares par-dessus ; l'ancienne musique calculee sert de secours si un fichier manque.
- **Outils** : `web/tools/music/` (README) ; le projet voisin a seulement ete lu, ses outils sont utilises sur place.
- **Mesure** : 26 Mo en tout, charges piece par piece ; aucune saturation ; raccords de boucle controles.
- **Limite** : l'assistant n'entend pas ; il a verifie les partitions, les niveaux et le fonctionnement, pas la beaute. Page d'ecoute : `web/music-review.html`.
- 511 tests passent.
- **Suite** : style accepte, puis pieces par region et vrais bruitages (sections suivantes).

## Une musique par region (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : le style orchestral est accepte (« Oui, une par region ») ; chaque grande region a sa piece.
- **Implemente** : seize pieces nouvelles (`web/tools/music/regions.py`), chacune avec sa mesure, son mode et ses solistes. Valombre (avec la foret noire et l'Abbaye), les Monts de Fer et le Pays Cousu gardent quatre des pieces precedentes.
- Les iles empruntent la piece de la region qui leur ressemble. Refuges, donjons, combats, boss et Cour gardent une piece commune : proposition de l'assistant.
- **Mesure** : trente MP3, 63 Mo en tout, charges un par un ; aucune saturation ; raccords controles ; tous les pupitres sur Muse Sounds. 512 tests passent.
- Instruments ajoutes, tous dans Muse Sounds : piccolo, cor anglais, clarinette basse, marimba, xylophone, vibraphone, cloches, violon et violoncelle seuls.
- **Reste** : l'ecoute des seize pieces par l'utilisateur ; les combats par region sont faits (section suivante).

## Un combat par region (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Musiques de combat ».
- **Implemente** : dix-huit combats (`web/tools/music/battles.py`), un par grande region, chacun avec sa mesure, son moteur rythmique et ses solistes. Valombre, la Foret noire, l'Abbaye et la Cour gardent « Aux armes » ; les iles empruntent le combat de la region qui leur ressemble ; boss et Kovak gardent leurs pieces (proposition de l'assistant).
- Le combat du pays est charge d'avance (`ahead` dans `src/music.mjs`) et repart toujours de sa premiere mesure.
- **Mesure** : 48 MP3, 94 Mo en tout, charges un par un ; aucune saturation ; raccords controles ; tous les pupitres sur Muse Sounds. Chaine carte puis combat verifiee en jeu sur la Cote.
- **Reste** : l'ecoute par l'utilisateur (`web/music-review.html`), l'assistant n'entend pas. Travail non commite.

## Vrais bruitages (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : de vrais bruitages enregistres ; il a autorise le telechargement de dix-huit fichiers CC0 d'opengameart.org.
- **Implemente** : 221 bruitages pour 59 gestes et sept ambiances en boucle (vent, mer, pluie, feu, grotte, nuit, horloge), 4 Mo en tout.
  - Pas selon dix sols ; coup selon l'arme (lame, masse, pointe, arc), element, parade, coup recu ; seize voix de creatures selon le corps de `attacks.mjs`.
  - Cueillette, mine, forge, couture, bijou, alchimie, or, portes, depart, equipement.
  - Les sons suivent le minutage de la scene de combat (`turnNoises`) ; les anciens sons calcules servent de secours.
- **Outil** : `web/tools/sfx/build.py` ; sources brutes dans `web/artifacts/sfx/src` (hors du depot, a retelecharger d'apres le README de l'outil).
- **Limite** : l'assistant n'entend pas ; choix faits d'apres les noms et les mesures. Certains cris de creatures sont des enregistrements retravailles par leurs auteurs ou ralentis ici. Ecoute : `web/music-review.html`.
- 516 tests passent.
- **Reste** : l'ecoute par l'utilisateur, creature par creature ; conditions de Muse Sounds avant une vente. Rien n'est commite.

## Le recit des Monts de Fer (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : « Oui, commence » : ecrire une grande histoire dans les regions les plus maigres, en commencant par les Monts de Fer seuls. Il juge le ton et la longueur avant les treize autres.
- **Repartition** : un autre agent s'occupe des decors, de l'eau et de l'eclairage (`web/src/gfx/`, `app.mjs`).
- **Implemente** : « La treizieme lampe », cinq etapes facultatives, sur les lieux existants (`web/src/regions/peaks.mjs`, champ `tale`). Indices et deduction, quatre temoignages dont un mensonge, course de 84 pas avec du bronze en fusion, duel contre l'Echo de la Neuf, puis un choix a trois issues. Zelie, lampiste, est le seul personnage nouveau.
- Le choix change les paroles de Zelie, Lazare, Brenn, Runa et Ivo ; la rumeur de Forgehaute change aussi. Recompense : le talisman « La Treizieme lampe », visible sur le personnage.
- **Mecanique reutilisable** (`docs/REGION_FORMAT.md`) : mauvaises reponses (`wrong`), temoins (`hears`), course (`race`), duel et objets qui apparaissent avec le recit (`duels`, `after`), echos du choix (`echo`). La quete principale n'en depend pas ; les anciennes sauvegardes se chargent.
- **Mesure** : environ 20 minutes de plus pour l'automate, niveaux de la region inchanges. Tests : `web/tests/tales.test.mjs`.
- **Reste** : l'avis de l'utilisateur, puis les treize autres regions (proposition : une par une, chacune avec une epreuve differente). Travail non commite.

## Objectif de taille et recit de la Cote (24 decembre 2026)

- **Decision confirmee de l'utilisateur** : « il faut un jeu aussi grand voir plus que dofus et une histoire aussi etoffe voir plus que celle de dofus ». C'est l'objectif final, sans date.
- **Decision confirmee** : apres les Monts de Fer, « Oui, la suivante » : continuer les recits region par region.
- **Etat mesure** : 169 lieux, 142 quetes, 18 regions, 303 creatures, 211 objets, environ 87 000 mots de textes.
- **Proposition, a valider** : `docs/GRAND_PLAN.md`, le grand fil et l'ordre des chantiers.
- **Implemente** : « Il y a de la soupe », recit de la Cote des lanternes, cinq etapes facultatives (`web/src/regions/coast.mjs`). Une piste a suivre, une recette en trois gestes, quatre lanternes a allumer dans l'ordre, une nuit a tenir (six tours), un choix a trois issues. Nolwenn Morvan, soupiere, vit dans la proue echouee des Greves. Recompense : la « Louche des Morvan », talisman visible.
- **Mecanique reutilisable** : `brew`, `row`, `hold`, `look` et `after: { read }` (`docs/REGION_FORMAT.md`). Dessins des traces, bottes et lanternes : `web/src/gfx/notice-looks.mjs`. Une ou deux lignes ajoutees dans `actors.mjs`, `outfits.mjs` et `app.mjs`, que l'autre agent modifie aussi.
- **Mesure** : environ 24 minutes de plus pour l'automate, et un niveau de plus en sortant de la region (23 au lieu de 22). A surveiller si chaque region recoit un recit.
- **Reste** : douze regions legeres sans recit ; l'avis de l'utilisateur sur le plan. Travail non commite.

## Demandes du 24 decembre 2026 (soir) : aura, QTE, Registre

- **Decision confirmee de l'utilisateur** : la « barre de braise » devient une **barre d'aura / magie**, nom et dessin. Nom retenu par defaut : « Aura ». La braise de l'histoire (le feu rallume, les braises des Veilleurs) garde son nom.
- **Idee demandee par l'utilisateur, implementee depuis (voir plus bas)** : « pour certains sort difficile je pensais a faire des QTE plus ou moins difficile au joueur cela influera sur les degats finaux et le pourcentage de crit du sort/attaque ».
  - Constat : le moteur n'a pas encore de coup critique ; il faut le creer avec les QTE.
  - A concevoir : quels sorts, quelles formes d'epreuve, combien de paliers de difficulte, effet exact sur les degats et le critique.
  - Point a trancher avec l'utilisateur : une option pour simplifier ou desactiver les QTE (accessibilite, telephone).
  - Attention : le combat reste au tour par tour ; prevoir le resultat d'un QTE dans les simulations d'equilibre et l'automate.
- **Decision confirmee** : « Oui, le Registre » : le Registre est le grand fil de l'histoire (`docs/GRAND_PLAN.md`).

## Aura, Registre et recit des Sables de verre (24 decembre 2026, nuit)

- **Implemente, la barre d'aura** : la jauge « Aura » (violet vers cyan, segments en biais, terne quand une Etincelle n'est plus payable) remplace la braise sur la carte et en combat, avec tous les textes du jeu qui parlaient de la ressource. L'ecole de techniques et les sorts qui portent le mot « braise » gardent leur nom. Le nom « Aura » est un choix par defaut : l'utilisateur peut preferer « Magie ».
- **Implemente, le Registre** : `web/src/registry.mjs`, une page par recit termine (Monts de Fer, Cote, Sables de verre), avec une note en marge qui depend du choix. Lecture dans Renom, onglet Registre. Rien n'est ajoute a la sauvegarde : un recit deja fini donne sa page. A deux puis trois pages, des notes disent ce que les pages ont en commun.
- **Canon pose par les pages** : les trois dons datent du meme soir, il y a vingt ans, lignes 4 118 a 4 120. Ce soir-la, le Registre a change de main : l'ecriture d'avant est beaucoup plus vieille. La premiere ligne reste un mystere pour le joueur ; reponse prevue : Alban, le septieme Veilleur, la nuit du puits.
- **Implemente, « L'ombre en greve »**, cinq etapes facultatives (`web/src/regions/dunes.mjs`) : un troc en chaine, une enigme avec trois fausses ombres, un proces en trois arguments, une traversee en cinq etapes, un choix a trois issues. Le Compteur de la maree y revient comme greffier : premier personnage qui voyage d'une region a l'autre. Recompense : l'« Ombrelle de Selim », talisman visible.
- **Mecanique reutilisable** : `swap`, `race.stops`, `ends`, `people` avec `after` et `gone` (`docs/REGION_FORMAT.md`).
- **Mesure** : environ 36 minutes de plus pour l'automate dans la region. Il sort des Sables au niveau 26 pour une region conseillee 19 a 22 : cause mesuree et reglee ensuite, voir « Experience reglee ».
- **Etat** : 169 lieux, 147 quetes, 3 recits, 212 objets, environ 91 000 mots. 595 tests passent. Travail non commite.
- **Reste** : onze regions legeres sans recit.

## Gestes (QTE) et coups critiques (24 decembre 2026, nuit)

- **Decision confirmee de l'utilisateur** : « Oui, les QTE ». L'idee notee plus haut est maintenant **implementee** (`web/src/trials.mjs` pour les regles, `web/src/trial-view.mjs` pour l'ecran).
- **Coups critiques** : tout coup du voyageur a 5 % de chances de faire moitie plus de degats. Le hasard vient de l'interface (`roll`) : sans lui, le moteur reste exact, donc les tests et les simulations aussi. Les adversaires n'ont pas de critique.
- **Gestes** : 27 sorts et techniques qui frappent, marques d'un a trois losanges. Quatre formes : l'instant, le souffle, le trace, les battements. Resultat : manque, correct, beau, parfait. Selon la difficulte, parfait donne +15, +22 ou +30 % de degats et 25, 35 ou 45 % de critique ; manque retire 10, 15 ou 20 %.
- **Reglage** (Aide, « Les gestes et les coups critiques ») : Normaux, Doux (plus lents, plus larges, sans penalite) ou Sans (chaque sort part comme un geste correct). Garde sur l'appareil, hors sauvegarde. Choix par defaut de l'agent, a valider : cette option, les sorts concernes et les chiffres.
- Le combat reste au tour par tour : aucun tour ne passe pendant le geste. Une forme jouee pour la premiere fois attend que le joueur soit pret.
- **Mesure** : face aux gardiens de la Cour, quatre voies, joueur prudent : tout manquer ou tout reussir change un combat de 0 a 4 tours, tous restent gagnes. `GESTE=miss|ok|good|perfect` pour l'automate (`web/tools/playtest/play-through.mjs`).
- **Reste** : l'avis de l'utilisateur sur la difficulte, a la main et au telephone ; pas de piece d'equipement qui augmente le critique pour l'instant. Travail non commite.

## Experience reglee (24 decembre 2026, nuit)

- **Decision confirmee de l'utilisateur** : « Oui, regle-la ».
- **Mesure, qui corrige une note precedente** : l'avance ne s'accumulait pas et ne venait pas des recits. Elle restait de trois a cinq niveaux dans toutes les regions, avec ou sans recit, parce que le facultatif (rodeurs, donjon, petites quetes, serment) valait presque autant que l'histoire.
- **Implemente** (`web/src/region-balance.mjs`, `web/src/progression.mjs`) : le facultatif rapporte moins (petite quete 8 -> 4 %, donjon 15 -> 9 %, serment 10 -> 6 %, etape de recit 5 -> 4 %, rodeur 1,2 -> 0,55 % des trois niveaux) ; un lieu depasse enseigne 30 % de moins par niveau des son dernier niveau, jusqu'a 10 %. L'histoire garde exactement la meme experience.
- **Resultat** : qui fait tout sort avec deux niveaux d'avance (Sables : 24 au lieu de 26) ; qui ne suit que l'histoire reste au niveau prevu. Dans les grandes regions, l'avance est de trois niveaux a l'arrivee dans la Cour. Duree totale inchangee (19,4 h estimees), niveau 200 atteint a la fin, y compris par le joueur debutant de l'automate.
- **Regle pour la suite** : un nouveau recit de cinq etapes tient dans cette marge ; un test le verifie (`web/tests/region-balance.test.mjs`). 605 tests passent. Travail non commite.

## Recit de la Couronne de givre (24 decembre 2026, nuit)

- **Decision confirmee de l'utilisateur** : « Oui, le givre ».
- **Implemente** : « La dispute perdue », cinq etapes (`web/src/regions/frost.mjs`). Solveig et Bertil, soeur et frere, ont scie leur cabane en deux ; tous deux ont donne la meme dispute a Kovak, le meme soir, et ne savent plus qu'ils sont parents. Trois fins, reprises par quatre habitants, la rumeur de la ville et la cabane recollee.
- **Epreuve nouvelle** : trois mots geles caches sous la neige, a trouver avec une jauge « glace, froid, tiede, chaud, tres chaud, brulant ». Le recit s'ouvre apres « La meute des champs ».
- **Creature propre au recit** : la Dispute, avec ses coups, son corps et sa page de bestiaire ; la vaincre ou tenir sept tours.
- **Registre** : ligne 4 121 et une quatrieme note : quelqu'un, ce soir-la, a dit a cinq personnes que l'eau ecoutait ; la ligne 4 117 doit le savoir. Le greffier passe du desert au froid une fois son role fini dans les Sables.
- **Recompense** : Moufles de Maren (talisman, visible a la hanche).
- **Verifie** : 617 tests, automate jusqu'aux Cendres, jeu regarde a l'ecran (demi-cabanes, mot gele, combat, sac). Le recit n'a pas ete joue a la main d'un bout a l'autre. Travail non commite.
- **Reste** : dix regions legeres sans recit (wild, ash, veil, moor, gold, bone, spore, rust, reef, hour).

## Recit de la foret et neuf recits en parallele (24 decembre 2026, nuit)

- **Decisions confirmees de l'utilisateur** : « Oui, la foret », puis lancer d'autres agents en parallele pour les recits des autres regions.
- **Implemente** : « La partie de cache-cache », cinq etapes (`web/src/regions/wild.mjs`). Lilou, huit ans, a demande « encore cinq minutes » a une flaque, il y a vingt ans. Trois fins : petite, grande, ou ses annees rendues une par une.
- **Epreuve nouvelle** : mener quelqu'un derriere soi sans jamais se retourner, en evitant les rondes de lucioles (`web/src/lead.mjs`). Creature propre : le Loup qui s'habille, a tenir sept tours.
- **Registre** : ligne 4 122 et une cinquieme note : le vieux monsieur au gros livre, et le livre confie a un passant. Recompense : Sabots de Lilou, visibles a la hanche.
- **Organisation** : chaque nouveau recit tient dans des fichiers a son nom (`src/tales/`, `src/gfx/tales/`, `src/ordeals/`, `tests/ordeal-*.test.mjs`), lus par les fichiers communs. Voir `docs/REGION_FORMAT.md`.
- **Verifie** : jeu regarde a l'ecran (Loup, filature, indicateur, lucioles, tronc, trois fins). La filature n'a pas ete jouee au clavier d'un bout a l'autre. Travail non commite.

## Neuf recits relies (25 decembre 2026)

- **Implemente** : les quatorze regions legeres ont leur recit. Les neuf derniers (ash, veil, moor, gold, bone, spore, rust, reef, hour) ont ete ecrits en parallele par des agents, puis relus en entier et relies. Notes des auteurs : `web/artifacts/dev/agents/<region>/NOTES.md`.
- **Greffier** : un seul homme, a un seul endroit (`web/src/clerk.mjs`), sauf si une etape ouverte a encore besoin de lui.
- **Registre** : lignes 4 118 a 4 131, six notes nouvelles dans `web/src/registry.mjs`. Canon : le vieil homme pose la meme question a l'eau partout ; il craint l'eau, cherche un village avec un puits, garde une chaussette d'enfant, n'arrive pas a dire « ca suffit », et a emporte la page 4 117. Son nom (Alban) n'est jamais ecrit dans les recits ni dans les notes.
- **Retouches apres vue a l'ecran** : eau de la maree redessinee en nappe (reef) ; la statue dit qui est avec qui, car le panneau cachait la place (hour).
- **Corrige** : `reef.tale3` indique maintenant `reef.town` (l'echec « reef.tale3: giver » note plus haut n'existe plus).
- **Verifie** : 740 tests sur 740, `check-region` sur les regions touchees, voyageur simule de 1 a 200 (environ 25 h estimees, quatorze recits finis ; les epreuves lui sont accordees, elles ont leurs propres tests).
- **Pas verifie** : aucune epreuve jouee au clavier d'un bout a l'autre ; difficulte a juger par l'utilisateur ; toutes les fins n'ont pas ete vues a l'ecran. Travail non commite.
- **Acte du Registre** : valide par l'utilisateur puis implemente, voir la section suivante.

## Acte du Registre : « La premiere ligne » (25 decembre 2026)

- **Demande** : l'utilisateur a valide l'ecriture de l'acte (« Oui, l'acte »). Histoire resumee dans `docs/LORE.md`.
- **Implemente** : six etapes (`act.tale1` a `act.tale6`, `web/src/act.mjs`), ouvertes apres la fin et les quatorze recits. Greffier au puits, trois temoins, Alban au Carrefour, epreuve, duel, trois fins. Page « Ligne 1 », note « Ligne 4 117 », talisman Les deux chaussettes (visible a la hanche), deux invites a table, deux scenes au puits selon la fin choisie avec Kovak.
- **Epreuve** (`web/src/ordeals/act.mjs`) : la route sous le puits, `act.road`. Alban marche sur l'autre rive, a l'envers, et s'arrete devant les flaques ; il faut etre tous les deux sur les dalles en meme temps. Trois passages de 13 a 30 pas, tous prouves solubles par un test.
- **Duel** : le Registre, niveau 198, huit tours a tenir pendant qu'il ecrit sa ligne.
- **Rendu** : `overview` (recul de camera) dans `game-view.mjs` et `plain` (pas d'herbes folles) dans `world-scene.mjs` et `vegetation.mjs`, pour ce lieu seulement.
- **Corrige** : `fastTravel` refuse maintenant les interieurs, ou il posait le personnage dans un mur. L'atlas ne les proposait pas.
- **Greffiers** : le meme homme garde maintenant la meme tenue dans toutes les regions.
- **Voyageur simule** : il sort du puits de la Cour, lit ce qu'une quete demande et joue l'acte en entier (environ 1 h de jeu estimee, total environ 26 h). L'epreuve lui est accordee.
- **Verifie** : 756 tests sur 756 ; vu a l'ecran : puits, Carrefour, route, maison a l'envers, duel, premiere page, choix final, fin « La laisser finir », Registre.
- **Pas verifie** : epreuve non jouee au clavier d'un bout a l'autre ; les deux autres fins n'ont pas ete lues a l'ecran ; difficulte a juger par l'utilisateur. Travail non commite.

## Premiere grande quete de continent : « Les deux noces » (25 decembre 2026)

- **Demande** : l'utilisateur a valide le point 3 du grand plan (« Oui, la quete »), puis demande un sous-agent sur une autre tache pour avancer plus vite. Voir la section suivante pour les deux autres.
- **Implemente** : onze etapes (`noce.tale1` a `noce.tale11`, `web/src/noces.mjs`), de Pont-Saule aux Hautes-Landes, puis au Pre du milieu, par un echalier a l'est du Carrefour. Deux corteges (sept personnes) changent de region a chaque etape. Histoire resumee dans `docs/LORE.md`.
- **Memoire** : les choix sont rappeles plus loin par les personnages (`recall`) et tous a la fete (`then`). Des gens aides dans cinq recits de region viennent en invites.
- **Epreuve** (`web/src/ordeals/noce.mjs`) : quatre panneaux a tourner au milieu d'un chemin en rond. Laisses a eux-memes, les corteges ne se rencontrent jamais ; il faut en laisser passer un, tourner, attendre l'autre. Un secret garde a l'etape 7 fait devier Seraphin une fois.
- **Duels** : la Gourmande (cinq tours) et la Traine (huit tours), un corps nouveau en dentelle.
- **Recompense** : Noeud de noce, visible a la hanche. Le journal dit ou l'on est attendu entre deux etapes.
- **Voyageur simule** : quete jouee en entier, l'epreuve et les bouteilles lui etant accordees. Il finit les Hautes-Landes au niveau 40, comme sans la quete.
- **Verifie** : 779 tests sur 779 ; vu a l'ecran sans erreur de console : la plupart des etapes, la Traine en combat, l'epreuve, les trois fins. Un test joue l'epreuve pas a pas avec les vraies regles de marche.
- **Pas verifie** : epreuve non jouee au clavier ; difficulte a juger par l'utilisateur. Travail non commite.

## Les trois grandes quetes de continent (25 decembre 2026)

- **Demande** : « tu peux faire toutes les grandes quetes en meme temps ? ». Deux sous-agents ont ecrit les deuxieme et troisieme quetes dans des fichiers neufs ; la session principale les a relues, reliees, testees et regardees.
- **Implemente** : « Sifflez le traitre » (Les Confins, onze etapes, `web/src/confins.mjs`, lieu `confins.scene` au nord du Relais) et « La rue qui flotte » (sept iles, dix etapes, `web/src/large.mjs`, lieu `large.greve`, premiere plage de la Terre sans nom, par le radeau de l'Ile maudite). Le point 3 du grand plan est termine.
- **Epreuves nouvelles** : pousser trois decors a quatre faces sur leurs marques ; poser six portes sur neuf emplacements selon les voeux des voisins, qui dependent des choix faits en mer.
- **Creatures** : la Bronca (corps existant, `shade`) et la Rapporteuse (corps nouveau, `wave`).
- **Limite connue** : la rue posee par le joueur n'est pas gardee ; au matin, une des bonnes dispositions la remplace, et le texte le dit.
- **Terre sans nom** : toujours sans region. La plage est dessinee sur la carte du monde (demande du 25 decembre 2026 : « Oui, dessine-la ») : cachee avant la visite, puis le radeau, la rue, la pancarte ; elle prend le nom choisi a la fin, et le voyage rapide y mene (`SHORES` dans `web/src/world-map.mjs`).
- **Verifie** : 813 tests sur 813 ; quete des iles jouee 24 fois par un test ; voyageur simule sur les trois quetes, epreuves accordees. Vus a l'ecran sans erreur : une grande partie des lieux, les deux duels, les deux epreuves et plusieurs fins.
- **Pas verifie** : aucune epreuve jouee au clavier ; toutes les etapes et toutes les fins n'ont pas ete vues ; difficulte a juger par l'utilisateur. Travail non commite.

## Les A-Peu-Pres, premiere region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, ecris-la », en reponse a la proposition d'ecrire ce qu'il y a derriere la colline de la premiere plage.
- **Implemente** : region `mimic` (`web/src/regions/mimic.mjs`), rang 19, niveaux 79 a 87. Bourg Presque, hameau Encore-Presque, une zone de 200 x 232 cases pliee en deux (le nord recopie le sud), quatre chapitres, deux donjons (La Maison d'apres-memoire, La Reserve des essais). On y entre par le nord de la premiere plage, apres « La rue qui flotte ».
- **Idee du recit** : la terre n'avait jamais vu personne ; elle recopie ce qu'elle regarde. Le gardien est la copie du joueur, avec ses vetements et son arme. Voir `docs/LORE.md`.
- **Regle de combat nouvelle** : `copy`, un adversaire refait ce que le joueur a fait au tour d'avant ; il est toujours annonce. Technique « Encore ! » (refait le dernier coup) et panoplie « Le Pareil au meme » (effet `refrain`).
- **Aussi** : deux morceaux d'orchestre, trois betes perdues, un souvenir pour la petite maison, deux corps de creature, six decors, une terre de plus sur la carte. L'Habit du tour de Kavok demande desormais un materiau de ce pays a la place de la Nacre noire.
- **Reglages techniques** : `land: 'third'` separe la region des Confins ; voir `docs/REGION_FORMAT.md`.
- **Etat mesure** : 181 lieux, 251 quetes, 19 regions dans le registre des recits, 334 creatures, 238 objets, environ 158 000 mots.
- **Verifie** : 817 tests sur 817. Voyageur simule : histoire finie, du niveau 86 au niveau 90, environ 1 h 34 estimee. Vus a l'ecran : bourg, hameau, campagne, premiere salle des deux donjons, les trois interieurs, souvenir de la maison, carte du monde, deux tours du combat final, panoplie.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran. Le voyageur simule arrive au niveau 86, donc deja fort pour le debut de la region. Travail non commite.

## Le Ciel par terre, deuxieme region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, la suivante », en reponse a la proposition d'ecrire la region d'apres les A-Peu-Pres.
- **Implemente** : region `lune` (`web/src/regions/lune.mjs`), rang 20, niveaux 87 a 95. Bourg Belle-Etoile, hameau Quart-de-Lune, une zone de 236 x 196 cases, quatre chapitres, deux donjons (La Grande Echelle, Le Bureau des voeux). On y entre par l'est des A-Peu-Pres, une fois leur gardien vaincu.
- **Idee du recit** : au bal, il y a quarante ans, Desire a promis la lune a Suzanne et il est parti la chercher. En la decrochant, il a fait tomber tout le ciel. Fin : il la pose, ils dansent, elle remonte. Voir `docs/LORE.md`.
- **Regle de combat nouvelle** : `hang`, une etoile accrochee au-dessus du joueur tombe deux tours plus tard ; une garde la renvoie. Elle est annoncee des qu'elle est posee. Technique « Pleine lune » (grandit tant qu'on ne la joue pas), effet d'objet `luck` (coups critiques), panoplie « La Belle Etoile » (une etoile tombe en face tous les quatre tours).
- **Aussi** : deux morceaux d'orchestre (une valse et sa version de combat), trois betes perdues, un souvenir pour la petite maison, huit corps de creature, neuf decors, une clarte d'etoiles propre a la region (`look.sunless: 'stars'`), une terre de plus sur la carte.
- **Etat mesure** : 189 lieux, 263 quetes, 20 regions dans le registre des recits, 349 creatures, 250 objets, environ 166 000 mots.
- **Verifie** : 851 tests sur 851. Voyageur simule : histoire finie, du niveau 90 au niveau 98, environ 1 h 49 estimee. Vus a l'ecran : bourg, hameau, plusieurs coins de la zone, plusieurs salles des deux donjons, deux interieurs, les neuf creatures, la panoplie, la carte, l'ouverture de trois combats, une etoile annoncee puis renvoyee par une garde.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran. Le voyageur simule arrive au niveau 90, donc deja fort pour le debut de la region. Travail non commite.
- **Pour la prochaine region** : l'etagere des souvenirs de la petite maison n'a de place que pour deux regions de la Terre sans nom ; voir `docs/REGION_FORMAT.md`.

## Le Grand Cache-cache, troisieme region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, la suivante », en reponse a la proposition d'ecrire la troisieme region de la Terre sans nom.
- **Implemente** : region `cache` (`web/src/regions/cache.mjs`), rang 21, niveaux 95 a 103. Bourg Tout-Pres, hameau Tu-Chauffes, une grande zone ronde comme une cible (froid, tiede, chaud, tu brules), quatre chapitres, deux donjons (Le Dessous du lit, Le Grenier des surprises). On y entre par l'est du Ciel par terre, une fois son gardien vaincu.
- **Idee du recit** : Marceau, sept ans, s'est cache le soir de la naissance de sa soeur pour voir si on le chercherait. On l'a cherche. Il a voulu encore un peu, il y a trente-quatre ans. Voir `docs/LORE.md`.
- **Regle de combat nouvelle** : `hide`, l'adversaire se cache un tour, puis surgit une fois et demie plus fort ; une garde pendant la cachette le trouve, et son coup perd la moitie de sa force. Tout est annonce. Technique « Un, deux, trois » (a jouer trois tours de suite), panoplie « Le Champion de cache-cache » (hors d'atteinte tous les cinq tours), mecanisme de donjon `seek` (froid, tiede, chaud).
- **Aussi** : deux morceaux d'orchestre (exploration et combat), trois betes perdues, un souvenir pour la petite maison, neuf corps de creature, une terre de plus sur la carte.
- **Etat mesure** : 197 lieux, 275 quetes, 21 regions dans le registre des recits, 364 creatures, 262 objets, environ 173 000 mots.
- **Verifie** : 878 tests sur 878 (dont ceux de l'autre chantier de rendu en cours). Voyageur simule : histoire finie, du niveau 98 au niveau 106, environ 1 h 43 estimee. Vus a l'ecran : bourg, hameau, plusieurs coins de la zone, plusieurs salles des deux donjons, deux interieurs, les creatures, la panoplie, la carte, le souvenir, la porte, et le debut du combat contre Marceau (cachette, puis coup annonce).
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran ; la garde qui trouve l'adversaire cache est verifiee par un test, pas a l'ecran. Le voyageur simule arrive au niveau 98, donc deja fort pour le debut de la region. Travail non commite.
- **Pour la prochaine region** : les trois tetes d'etagere de la petite maison sont prises ; voir `docs/REGION_FORMAT.md`.

## Le Long Au revoir, quatrieme region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, la suivante », en reponse a la proposition d'ecrire la quatrieme region de la Terre sans nom.
- **Implemente** : region `quai` (`web/src/regions/quai.mjs`), rang 22, niveaux 103 a 111. Bourg Sur-le-Quai, hameau Cote-Fenetre (dans le train), quatre chapitres, deux donjons (La Consigne, Le Tunnel). On y entre par l'est du Grand Cache-cache, une fois son gardien vaincu.
- **Idee du recit** : Edmond, chef de gare, doit siffler le depart du train qui emmene sa fille. Il a demande cinq minutes, il y a vingt-six ans. Voir `docs/LORE.md`.
- **Regle de combat nouvelle** : `load`, l'adversaire vous met une valise dans les bras (trois au plus), chacune ote 12 % a vos coups ; une garde les lui rend toutes. Technique « En voiture ! » (plus forte quand les autres se reposent), panoplie « Les Habitues du quai » (une part des coups arrive un tour plus tard, une garde l'annule), passage de donjon a plusieurs destinations (`routes`).
- **Aussi** : deux morceaux d'orchestre, trois betes perdues, neuf corps de creature, les decors de chemin de fer (`gfx/railway.mjs`), un souvenir, une terre de plus sur la carte. Les souvenirs de la Terre sans nom ont leur propre etagere dans la petite maison : celui de `cache` se trouvait sur un meuble.
- **Panne corrigee** : le sac ne s'ouvrait plus tant qu'il manquait une des quatre breloques des grandes quetes (Acte, Noce, Large, Confins). Le defaut datait de ces quetes, pas de cette region. Aucun test ne le voyait ; `gear.test.mjs` le controle maintenant.
- **Etat mesure** : 205 lieux, 287 quetes, 22 regions dans le registre des recits, 379 creatures, 273 objets, environ 182 000 mots.
- **Verifie** : 900 tests sur 900. Voyageur simule : histoire finie, du niveau 106 au niveau 114, environ 1 h 42 estimee. Vus a l'ecran : bourg, hameau, plusieurs coins de la zone, plusieurs salles des deux donjons, trois interieurs, les creatures, la panoplie, la carte, le souvenir, le debut de trois combats dont une valise recue. Les onze panneaux du jeu s'ouvrent, sur une partie neuve et sur une partie avancee.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran ; rendre les valises d'une garde est verifie par un test, pas a l'ecran. Le voyageur simule arrive au niveau 106, donc deja fort pour le debut de la region. Travail non commite.
- **Pour la prochaine region** : `KEEP=fichier.json` garde la partie du voyageur simule a la fin de son parcours (`web/tools/playtest/play-through.mjs`).

## Le Pays a voix basse, cinquieme region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, la suivante », en reponse a la proposition d'ecrire la cinquieme region de la Terre sans nom.
- **Implemente** : region `murmure` (`web/src/regions/murmure.mjs`), rang 23, niveaux 111 a 119. Bourg Plus-Bas, hameau Dort-Debout, quatre chapitres, deux donjons (Le Depot des bruits, Le Reve de Madeleine). On y entre par l'est du Long Au revoir, une fois son gardien vaincu.
- **Idee du recit** : Solange a demande que sa fille Madeleine dorme, juste une nuit ; douze ans plus tard, tout un pays chuchote encore. Voir `docs/LORE.md`.
- **Regles nouvelles** : `lull`, l'adversaire chante et endort (les coups recus font 18 % de plus par cran, trois au plus ; une technique reveille). Donjon : plancher qui craque (`creaks`), mots a porter un par un (`fill` et `pour`). Technique « Cri du coeur » (plus forte apres des tours sans technique), panoplie « A pas de loup » (apres un tour sans technique, coups recus -20 %).
- **Aussi** : deux morceaux d'orchestre, trois betes perdues, neuf corps de creature, le mobilier de chambre (`gfx/bedroom.mjs`), un souvenir, une terre de plus sur la carte. Les chefs-d'oeuvre demandent maintenant une piece de chacun des vingt-quatre pays : La Fiole sans fond prend un Silence taille.
- **Etat mesure** : 213 lieux, 299 quetes, 23 regions dans le registre des recits, 394 creatures, 284 objets, environ 192 000 mots.
- **Verifie** : 929 tests sur 929. Voyageur simule : histoire finie, du niveau 114 au niveau 122, environ 1 h 42 estimee. Vus a l'ecran : bourg, hameau, plusieurs coins de la zone, plusieurs salles des deux donjons, un interieur, les creatures, les tenues, la carte, le souvenir, le debut de deux combats dont un cran de sommeil, le compteur de craquements et le retour au tapis. Les onze panneaux du jeu s'ouvrent, sur une partie neuve et sur une partie avancee.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran ; porter un mot est verifie par un test, pas a l'ecran. Le voyageur simule arrive au niveau 114, donc deja fort pour le debut de la region, et en sort trois niveaux au-dessus du conseil. Travail non commite.

## Le Pays a reculons, sixieme region de la Terre sans nom (25 decembre 2026)

- **Demande** : « Oui, la suivante », en reponse a la proposition d'ecrire la sixieme region de la Terre sans nom.
- **Implemente** : region `rebours` (`web/src/regions/rebours.mjs`), rang 24, niveaux 119 a 127. Bourg Revenez-y, hameau Demi-Tour, quatre chapitres, deux donjons (Le Fournil d'avant-hier, La Cuisine du dimanche). On y entre depuis Le Pays a voix basse, une fois son gardien vaincu.
- **Idee du recit** : deux freres boulangers, une pincee de sel ou de sucre, un mot de trop ; « je retire... tout », et tout est repris chaque nuit. Voir `docs/LORE.md`.
- **Regles nouvelles** : `rewind`, l'adversaire reprend le tour d'avant (la garde l'empeche). Donjons : mecanismes qui se defont apres quelques pas (`fades`), salles ou les commandes sont retournees (`backward`). Technique « Aller-retour » (elle revient si l'on ne fait rien d'autre), panoplie « La Brioche du dimanche » (en garde, on reprend la moitie du tour d'avant).
- **Aussi** : deux morceaux d'orchestre (l'air joue puis joue a l'envers), trois betes perdues, une cascade qui remonte, neuf corps de creature, le mobilier de fournil (`gfx/bakehouse.mjs`), un souvenir, une terre de plus sur la carte.
- **Etat mesure** (comptes incluant le prologue en cours d'un autre agent) : 222 lieux, 311 quetes, 24 regions, 411 creatures, 295 objets, environ 202 000 mots.
- **Verifie** : 946 tests, 939 passent ; les 7 echecs viennent du prologue en cours (`prelude`). Voyageur simule : histoire finie, du niveau 122 au niveau 130, environ 1 h 52 estimee. Vus a l'ecran : bourg, hameau, cascade, plusieurs salles des deux donjons, les creatures, les tenues, la carte, un combat avec le geste Rebours, le compte a rebours d'un mecanisme. Deux defauts corriges a cette occasion : sols bleus qui se lisaient comme de l'eau, sacs de farine qui ressemblaient a des nuages.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; donjons non parcourus en entier a l'ecran ; les salles a reculons sont verifiees par un test, pas a l'ecran. Travail non commite.

## Le Pays pour plus tard, septieme region de la Terre sans nom (25 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `housse` (`web/src/regions/housse.mjs`), rang 25, niveaux 127 a 135, a la suite du Pays a reculons. Bourg Mise-de-Cote, hameau Pas-Encore, quatre chapitres et la fin « Ce soir fera l'affaire », deux donjons (Le Grenier des housses, La Salle des fetes), douze quetes de bourg, profondeurs, trois betes perdues, une merveille, deux musiques d'orchestre, carte du monde.
- **Histoire** : Victorine, couturiere, a attendu « un jour assez beau » pour mettre sa robe jaune ; Antonin cire ses souliers depuis sept ans. Tout le pays garde tout, sous des draps : rien ne s'use, sauf les gens.
- **Regles nouvelles** : les ennemis se glissent sous une housse (`drape`) et le coup suivant ne fait que la tirer (un drap les recouvre a l'ecran) ; mecanisme de donjon `flip` (draps a tirer) ; technique `argenterie` (plus forte par fiole non bue) ; panoplie Les Habits du dimanche (`mint` : coups plus forts tant qu'on n'a pas ete touche).
- **Regle de redaction** : avant de nommer un personnage, verifier qu'aucun prenom n'est deja pris ailleurs (les premiers noms choisis faisaient doublon, ils ont ete changes).
- **Comptes** : 230 lieux, 65 interieurs, 323 quetes, 426 creatures, 306 objets, environ 210 000 mots de recit, 31 panoplies, 42 techniques, 311 fiches, 46 betes perdues, 62 morceaux.
- **Verifie** : 957 tests, tous passent. Voyageur simule (avant le renommage) : region finie, du niveau 130 au niveau 138, environ 1 h 52 estimee. Vus a l'ecran : entree, bourg, parvis, kiosque, draps du grenier, piste de la Salle des fetes, creatures, equipement, deux combats, carte.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; hameau, verger, allee et plusieurs salles non regardes. Les couleurs virent au mauve sous la lumiere du soir, comme dans le Pays a reculons.

## Le Pays qui sait tout, huitieme region de la Terre sans nom (25 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `savoir` (`web/src/regions/savoir.mjs`), rang 26, niveaux 135 a 143, a la suite du Pays pour plus tard. Bourg Parce-Que, hameau Va-Savoir, quatre chapitres et la fin « Je ne sais pas », deux donjons (Le Cabinet des etiquettes, L'Observatoire).
- **Histoire** : Gervais, cordonnier, repondait « je ne sais pas » aux questions de sa fille Margot ; il a demande a savoir repondre a tout. Elle ne demande plus rien. Voir `docs/LORE.md`.
- **Regles nouvelles** : `guess`, l'ennemi devine le genre du prochain geste (le meme porte a moitie, un autre une fois et demie) ; effet de panoplie `varied` ; technique « La devinette », double a son premier usage d'un combat.
- **Aussi** : neuf corps de creature, mobilier `gfx/scholar.mjs`, barriere en tableau noir (`slate`), trois betes perdues, deux morceaux (`asking`, `fight-asking`), une case sur la carte, un souvenir.
- **Comptes** : 238 lieux, 68 interieurs, 335 quetes, 441 creatures, 317 objets, environ 216 000 mots de recit, 32 panoplies, 43 techniques, 323 fiches, 49 betes perdues, 64 morceaux.
- **Verifie** : 967 tests, tous passent. Voyageur simule : les douze quetes finies, les trois gardiens battus, du niveau 138 au niveau 146, environ 1 h 55 estimee. Vus a l'ecran : bourg, plateau et sa barriere, un combat de rodeurs, les trois gardiens, une salle du premier donjon, la carte.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; hameau, bois, combe et le reste des donjons non regardes. Les vues dehors restent ternes, comme dans la region precedente (reglage de lumiere general). Travail non commite.
- **Ensuite** : `THIRD_ROW` n'a plus de place libre : la neuvieme region de la Terre sans nom demandera une seconde etagere. Prochain rang : 27 (apres le niveau 143).

## Le Pays ou tout le monde gagne, neuvieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `bravo` (`web/src/regions/bravo.mjs`), rang 27, niveaux 143 a 151, a la suite du Pays qui sait tout. Bourg Bien-Joue, hameau Ex-Aequo, quatre chapitres et la fin « Perdu ! », deux donjons (La Salle des coupes, Le Jeu de l'oie).
- **Histoire** : Arsene, facteur a la retraite, a demande que sa petite-fille Fanny gagne ; depuis six ans tout le monde gagne et elle n'ouvre plus la boite. Voir `docs/LORE.md`.
- **Regles nouvelles** : `concede`, l'ennemi vous laisse gagner (coups une fois et demie au tour suivant, puis il reprend un tiers, moitie moins en garde) ; effet de panoplie `lead` ; technique « La revanche » ; panoplie La Boite de petits chevaux.
- **Petite maison** : seconde etagere a souvenirs de la Terre sans nom (`FOURTH_ROW`, `home.mjs`), sept places libres.
- **Carte** : le pays est dessine (piste, podium, fanions). Corrige au passage : le plateau d'ardoise du Pays qui sait tout ne s'affichait pas (les peintures de sol recoivent la position dans le continent).
- **Aussi** : neuf corps de creature, mobilier `gfx/champions.mjs`, barriere en ruban d'arrivee, trois betes perdues, deux morceaux (`rematch`, `fight-rematch`), un souvenir, une merveille (la marelle inachevee).
- **Comptes** : 246 lieux, 71 interieurs, 347 quetes, 456 creatures, 329 objets, environ 224 000 mots de recit, 33 panoplies, 44 techniques, 335 fiches, 52 betes perdues, 66 morceaux.
- **Verifie** : 979 tests, tous passent. Voyageur simule : les douze quetes du bourg finies, les trois gardiens battus, du niveau 146 au niveau 154, environ 2 h 05 estimee (trois niveaux au-dessus du conseil, comme avant). Vus a l'ecran : bourg, pres, ruban d'arrivee, tableaux de la Salle des coupes, un rodeur, les trois gardiens, la petite maison, la carte.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; hameau, bois et la plupart des salles de donjon non regardes. Les vues dehors restent ternes (reglage de lumiere general).
- **Etat git** : la huitieme region a ete commitee depuis la note ci-dessus ; la neuvieme ne l'est pas. Prochain rang : 28 (apres le niveau 151).

## Le Pays ou tout le monde est d'accord, dixieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `accord` (`web/src/regions/accord.mjs`), rang 28, niveaux 151 a 159, a la suite du Pays ou tout le monde gagne. Bourg Comme-Tu-Veux, hameau Va-Pour, quatre chapitres et la fin « Pas d'accord ! », deux donjons (La Chambre des Unanimes, La Cave aux Non).
- **Histoire** : Alphonsine a demande a Justin d'etre d'accord avec elle, et a repondu « toujours » ; depuis huit ans tout le pays est d'accord. Voir `docs/LORE.md`.
- **Regles nouvelles** : `agree`, l'ennemi fait comme vous au lieu de frapper (aucun degat annonce ce tour) ; effet de panoplie `insist` ; technique « Objection ! » ; panoplie La Table du soir.
- **Aussi** : neuf corps de creature, mobilier `gfx/assent.mjs`, barriere a deux volets, passe par un pont, trois betes perdues et leur technique, deux morceaux (`contrary`, `fight-contrary`), un souvenir (la saliere a deux trous), une merveille.
- **Comptes** : 254 lieux, 74 interieurs, 359 quetes, 471 creatures, 341 objets, environ 230 000 mots de recit, 34 panoplies, 45 techniques, 347 fiches, 55 betes perdues, 68 morceaux.
- **Verifie** : 990 tests, tous passent. Voyageur simule : region finie (douze quetes, trois gardiens), du niveau 154 au niveau 162, environ 1 h 55 estimee. Vus a l'ecran : bourg, carrefour, hameau, volets, Chambre et Cave (une salle chacune et les deux gardiens), Grand Oui et son tour « d'accord », un groupe de rodeurs, auberge, petite maison, carte. Sols eclaircis (herbe, ble) apres ce controle.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; les bois, la butte et la plupart des salles de donjon non regardes. Les vues dehors et les donjons restent sombres.
- **Etat git** : la neuvieme region est commitee (`c8d8d8d`) ; la dixieme ne l'est pas. Prochain rang : 29 (apres le niveau 159).

## Le Pays ou rien ne casse, onzieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `coque` (`web/src/regions/coque.mjs`), rang 29, niveaux 159 a 167, a la suite du Pays ou tout le monde est d'accord. Bourg Tient-Bon, hameau Rien-de-Grave, quatre chapitres et la fin « On ne fait pas d'omelette », deux donjons (La Grande Couveuse, La Citerne des sanglots retenus).
- **Histoire** : Lucien est tombe du noyer ; son pere Basile a demande que plus rien ne casse chez lui. Depuis huit ans rien ne s'ouvre, ni les oeufs ni les bourgeons. Voir `docs/LORE.md`.
- **Regles nouvelles** : `harden` (un coup simple rebondit, une technique passe) ; effet de panoplie `crack` ; technique « Trouver la veine » ; panoplie La Premiere Felure.
- **Aussi** : neuf corps de creature, mobilier `gfx/unbroken.mjs`, deux mecanismes dessines (`nest`, `egg`), trois betes perdues et leur technique, deux morceaux (`unbroken`, `fight-unbroken`), un souvenir (la moitie du platre), une merveille (le noyer emmaillote).
- **Comptes** : 262 lieux, 77 interieurs, 371 quetes, 486 creatures, 353 objets, environ 236 000 mots de recit, 35 panoplies, 46 techniques, 359 fiches, 58 betes perdues, 70 morceaux.
- **Verifie** : 998 tests, tous passent. Voyageur simule : region finie (douze quetes, trois gardiens), du niveau 162 au niveau 170, environ 2 h estimees. Vus a l'ecran : bourg, vergers, hameau, colline, deux salles de la Couveuse (les oeufs, qui s'affichaient en moutons, et les nids ont ete redessines), les quatre creatures, les deux gardiens de donjon, la Grande Coquille et son tour « il durcit », les deux boss, auberge, petite maison, carte.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; la plupart des salles de donjon non regardees. Les vues dehors et les donjons restent sombres.
- **Etat git** : la neuvieme region est commitee (c8d8d8d) ; la dixieme et la onzieme ne le sont pas. Prochain rang : 30 (apres le niveau 167).

## Le Pays grand ouvert, douzieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `seuil` (`web/src/regions/seuil.mjs`), rang 30, niveaux 167 a 175, a la suite du Pays ou rien ne casse. Bourg Entrez-Donc, hameau Courant-d'Air, quatre chapitres et la fin « Frapper avant d'entrer », deux donjons (La Maison aux cent portes, La Cave aux claquements).
- **Histoire** : Romane a refuse a sa fille Flore l'ecole des cartographes ; Flore a claque la porte bleue ; Romane a demande qu'aucune porte ne reste fermee. Voir `docs/LORE.md`.
- **Regles nouvelles** : `ajar` (l'ennemi ouvre une porte et reprend des forces ; la garde la lui claque) ; effet de panoplie `brim` ; technique « Claquer la porte » ; panoplie La Porte qui ferme.
- **Aussi** : neuf corps de creature, mobilier `gfx/thresholds.mjs`, trois mecanismes dessines (`window`, `linen`, `latchdoor`), trois betes perdues et leur technique, deux morceaux (`threshold`, `fight-threshold`), un souvenir (le heurtoir de Flore), une merveille (la porte au milieu du pre).
- **Comptes** : 270 lieux, 80 interieurs, 383 quetes, 501 creatures, 365 objets, environ 242 000 mots de recit, 36 panoplies, 47 techniques, 371 fiches, 61 betes perdues, 72 morceaux.
- **Verifie** : 1010 tests, tous passent. Voyageur simule : region finie, du niveau 170 au niveau 178, environ 2 h estimees. Vus a l'ecran : bourg, pres, marche, bois, les quatre creatures, les gardiens de donjon et de region, les deux sous-gardiens, la porte ouverte en combat, deux salles de donjon, la petite maison, la page d'ecoute.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; hameau, cote et la plupart des salles de donjon non regardes. Vues dehors sombres : la passe « Lumiere + » (autre agent, `gfx/unbroken-realms.mjs`) ne couvre pas encore `seuil`.
- **Etat git** : la neuvieme region est commitee (c8d8d8d) ; les dixieme, onzieme et douzieme ne le sont pas. Prochain rang : 31 (apres le niveau 175). Niveau maximal 200 : il reste la place d'environ trois regions.

## Le Pays ou rien ne s'efface, treizieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `craie` (`web/src/regions/craie.mjs`), rang 31, niveaux 175 a 183, a la suite du Pays grand ouvert. Bourg Toujours-La, hameau Craie-Vive, quatre chapitres et la fin « Redire son nom », deux donjons (L'Ecole aux tableaux pleins, Le Lavoir qui ne rince pas).
- **Histoire** : Colombe a demande que plus rien ne s'efface, pour que son pere Anatole n'oublie plus son nom ; il apprend chaque matin que sa femme est morte. Voir `docs/LORE.md`.
- **Regles nouvelles** : `brood` (l'ennemi ressasse le coup recu et le rend ; la garde s'excuse) ; effet de panoplie `learnt` ; technique « Repasser a la craie » ; panoplie La Page qui tourne.
- **Aussi** : neuf corps de creature, mobilier `gfx/chalk.mjs`, six mecanismes dessines, trois betes perdues et leur technique, deux morceaux (`chalk`, `fight-chalk`), un souvenir (l'ardoise de Colombe), une merveille (le bonhomme de quatre hivers).
- **Comptes** : 278 lieux, 83 interieurs, 395 quetes, 516 creatures, 377 objets, environ 248 000 mots de recit, 37 panoplies, 48 techniques, 383 fiches, 64 betes perdues, 74 morceaux.
- **Verifie** : 1020 tests, tous passent. Vus a l'ecran : bourg, hameau, marche, chemins, champs de neige, les quatre creatures, les quatre gardiens de donjon et la gardienne de region (la Grande Ardoise), le tableau de comptes en combat, trois salles de donjon, l'atlas.
- **Voyageur simule** : region finie, du niveau 178 au niveau 186, environ 2 h estimees, les 12 quetes du bourg et les 3 d'histoire.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main. Vues dehors sombres : la passe « Lumiere + » couvre `seuil` (`gfx/threshold-realms.mjs`, autre agent) mais pas encore `craie`.
- **Etat git** : les regions jusqu'a la treizieme sont commitees (8ace039) ; seules les notes de la treizieme ne le sont pas. Prochain rang : 32 (apres le niveau 183). Niveau maximal 200 : il reste la place d'environ deux regions.

## Le Pays ou l'on ne ment plus, quatorzieme region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `franc` (`web/src/regions/franc.mjs`), rang 32, niveaux 183 a 191, a la suite du Pays ou rien ne s'efface. Bourg Pour-Tout-Vous-Dire, hameau Entre-Nous, quatre chapitres et la fin « Dire que ca ira », deux donjons (L'Immeuble aux murs minces, La Fabrique de dragees).
- **Histoire** : Armand a dit trois dimanches de suite a sa fille Clemence que sa mere allait bien ; Rose est morte ; Clemence a demande que plus personne ne lui mente. Voir `docs/LORE.md`.
- **Regles nouvelles** : `candid` (la verite fait d'autant plus mal qu'on va mal) ; effet de panoplie `forewarned` ; technique « Couper la parole » ; panoplie Le Franc-Parler.
- **Aussi** : neuf corps de creature, mobilier `gfx/frank.mjs`, sept mecanismes dessines, trois betes perdues, deux morceaux (`franc`, `fight-franc`), un souvenir (la page de Rose), une merveille (la psyche sous un drap), la cote de la carte prolongee vers l'ouest.
- **Corrige au passage** : la sauvegarde etait refusee au-dela de 100 000 caracteres alors qu'une partie complete en fait deja 97 000 (limite portee a un million, `SAVE_LIMIT`) ; « Repasser a la craie » partageait le drapeau `again` avec « Encore » (commit 8ace039), les deux techniques sont separees.
- **Comptes** : 298 lieux, 98 interieurs (dont ceux de Clairval), 407 quetes, 531 creatures, 389 objets, environ 255 000 mots de recit, 38 panoplies, 49 techniques, 395 fiches, 67 betes perdues, 76 morceaux.
- **Verifie** : 1045 tests, tous passent. Vus a l'ecran : bourg, hameau, marche, chemins, colline, entree de donjon, les quatre creatures, les gardiens et les deux boss de donjon, la Grande Psyche, des salles des deux donjons, l'atlas.
- **Voyageur simule** : region finie, du niveau 186 au niveau 194, environ 2 h estimees.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; pas de passe « Lumiere + » sur ce pays (vues dehors sombres par temps de pluie, salles de donjon tres sombres).
- **Etat git** : rien de ce pays n'est commite. Prochain rang : 33 (apres le niveau 191). Niveau maximal 200 : il reste la place d'environ une region.

## Le Pays ou l'on n'appelle personne, quinzieme et derniere region de la Terre sans nom (26 decembre 2026)

Demande : « Oui, la suivante ».

- **Implemente** : region `appel` (`web/src/regions/appel.mjs`), rang 33, niveaux 191 a 199, a la suite du Pays ou l'on ne ment plus. Bourg Machin-sur-Chose, hameau Chez-Truc, quatre chapitres et la fin ou le joueur nomme la terre, deux donjons (La Mairie aux cases vides, Le Clocher sans bapteme).
- **Histoire** : Seraphine n'a pas nomme sa fille nee trop petite, et a demande que rien ne vienne jamais l'appeler. Depuis onze ans rien n'a de nom. Voir `docs/LORE.md`.
- **Regles nouvelles** : `tip` (bout de la langue : sans garde, aucune technique au tour suivant) ; effet de panoplie `aloud` ; technique « Faire l'appel » ; panoplie Les Noms retrouves ; la terre prend le nom choisi sur l'atlas et dans le journal (`thirdName`, `atlas.mjs`).
- **Aussi** : neuf corps de creature, mobilier `gfx/unnamed.mjs`, sept mecanismes dessines, trois betes perdues, deux morceaux (`appel`, `fight-appel`), un souvenir (le premier prenom), une merveille (le berceau sous la lampe), la cote de la carte prolongee une derniere fois vers l'ouest.
- **Comptes** : 306 lieux, 101 interieurs, 419 quetes, 546 creatures, 401 objets, environ 261 000 mots de recit, 39 panoplies, 50 techniques, 407 fiches, 70 betes perdues, 78 morceaux.
- **Verifie** : 1060 tests, tous passent. Vus a l'ecran : bourg, hameau, chemins, colline, entree de donjon, berceau, les quatre creatures, les gardiens et les deux boss de donjon, le Grand Je-ne-sais-quoi et son attaque « bout de la langue », des salles des deux donjons, l'atlas et le journal avec la terre nommee.
- **Voyageur simule** : region finie (10 quetes sur 10, les deux donjons), du niveau 194 au niveau 200, environ 2 h estimees.
- **Pas verifie** : musiques non ecoutees ; region non jouee a la main ; pas de passe « Lumiere + » sur ce pays.
- **Etat git** : rien de ce pays ni du precedent n'est commite. C'etait le dernier rang avant le niveau 200.

## Des musiques qui ne se ressemblent plus (27 decembre 2026)

- **Demande de l'utilisateur** : beaucoup de musiques se ressemblaient et manquaient d'originalite et de profondeur.
- **Constat mesure** (`web/artifacts/dev/alike.py`, sur les partitions) : les combats partageaient la meme forme, le meme moteur de cordes et les memes timbales ; les quinze pays de la Terre sans nom, le meme plan. Une seule musique servait a tous les refuges, une a tous les souterrains, une a tous les gardiens.
- **Implemente** :
  - cinq musiques de voyage de Kavok recomposees (`snow`, `mists`, `autumn` en tango, `reef`, et les premiers souterrains `depths`) ;
  - quinze pays recomposes, chacun dans son genre (`tools/music/lands.py` : fugue, bolero, palindrome, choeur seul, gigue, valse boiteuse, minimalisme, deux fanfares...) ;
  - leurs quinze combats recomposes sans forme commune (`clashes.py` : toccata a sept temps, valse de jazz, poursuite, boogie, tarentelle, chasse...) ;
  - les dix-huit combats de Kavok gardent leurs airs, mais ont chacun leurs percussions, leur ordre, un soliste et souvent un autre moteur (`battles.py`) ;
  - neuf morceaux nouveaux (`places.py`) : refuges `hearth`, `market`, `evening` ; souterrains `crypt`, `works`, `hollow` ; gardiens `giant`, `spell`, `toccata`. Repartis par pays dans `src/music.mjs` ; les premiers pays gardent `village`, `depths` et `boss` ;
  - percussions pour « Aux armes », « Celui qui garde » et Kovak ;
  - piano et percussions enregistres (`recorded.py`, VSCO 2, CC0, deja sur le disque) : rien n'a ete telecharge.
- **Mesure apres** : paires de combats tres proches, 250 avant, 25 apres (sur 630) ; pays et lieux, 75 avant, 7 apres (avec neuf morceaux de plus). La mesure ne compte pas les percussions, qui les separent encore.
- **Inchange** : l'ecran titre, Valombre, la Cour, les fanfares et les autres musiques de voyage de Kavok.
- **Verifie** : les 87 fichiers (duree, niveau, silences, points de boucle conformes aux partitions), seize decodes dans le navigateur, page d'ecoute complete. Tests : 1126 sur 1127 ; l'echec, `tests/field-realms.test.mjs`, porte sur les modeles 3D des champs, pas sur la musique.
- **Encore proches** : l'ecran titre et les Monts de Fer ; Valombre, le Pays Cousu et les Terrasses blondes.
- **Limite** : l'assistant n'entend pas ; il a controle les partitions, les dissonances, les niveaux et les boucles, pas la beaute. Page d'ecoute : `web/music-review.html`. Anciens fichiers gardes dans `web/artifacts/music/before/`. Travail non commite.
