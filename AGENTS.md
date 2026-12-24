# Consignes du projet

@C:\Users\tomta\.codex\RTK.md

## Memoire persistante

- Lire [docs/PROJECT_MEMORY.md](docs/PROJECT_MEMORY.md) avant de proposer ou de realiser une evolution du jeu ; sa premiere section resume l'etat actuel.
- Nom du jeu confirme le 22 decembre 2026 : **Kavok World** (remplace « Vaeloria — Les Royaumes Brisés »). Le monde de l'histoire se nomme **Kavok** (confirme le meme jour) ; Valombre est la region de depart. Conserver les identifiants de sauvegarde historiques pour la compatibilite.
- Ce document contient les choix confirmes par l'utilisateur et les points encore ouverts. Ne pas reposer les questions deja tranchees, sauf si une nouvelle demande remet ces choix en cause.
- Lorsqu'une nouvelle decision est prise avec l'utilisateur, mettre a jour cette memoire en distinguant les decisions confirmees, les propositions et ce qui est effectivement implemente.
- Respecter en particulier le rendu integralement en ASCII colore, la carte vue du dessus, les combats au tour par tour, les six voies (classes, arbre de competences et elements, decision de decembre 2026 qui remplace « sans classe » ; voir `docs/CLASSES.md`), l'equipement visible sur le personnage et l'objectif multiplateforme.
- Une premiere implementation web locale, sans dependances, existe dans `web/` ; lire aussi `docs/TECHNICAL_DIRECTION.md` et le README pour la lancer et la tester. Le code C historique est conserve. Le choix technique et les autres noms restent ajustables apres retour de l'utilisateur ; le titre du jeu est deja valide.
- L'utilisateur exige un monde tres vaste et riche, sans duree cible chiffree : regions et histoires ecrites a la main, donjons generes rejouables. Ne pas presenter la repetition seule comme de la richesse.
- Pour les futurs dessins, lire `docs/ASCII_GENERATION.md` et `docs/IMAGE_TO_ASCII_WORKFLOW.md` : le 25 octobre 2026, l'utilisateur a choisi de generer les images sources localement avec ComfyUI, puis de les convertir en ASCII. Ce choix remplace l'exigence precedente de generation native par un modele ASCII. Le rendu du jeu reste integralement en ASCII colore ; les illustrations actuelles et les premiers essais restent a valider visuellement.

## Outils de production et de verification

- Pour la musique et les bruitages, lire `web/tools/music/README.md` et `web/tools/sfx/README.md` : decision du 24 decembre 2026, orchestre et vrais enregistrements ; page d'ecoute `web/music-review.html`.
- Pour un chantier de rendu ou d'assets, lire `docs/ART_TOOLING.md` et utiliser le skill `vaeloria-visuals` ; sa copie maintenue est dans `web/tools/skills/vaeloria-visuals/`.
- Pour les conversions d'images et d'animations, le skill `ascii-local` et sa copie `web/tools/skills/ascii-local/` sont disponibles.
- Sous Windows, lancer les scripts de production avec `web/tools/art-tools.ps1 run` pour utiliser le Blender installe ; verifier l'environnement avec `web/tools/art-tools.ps1 check`.
- Les controles navigateur utilisent `web/tools/browser-qa/browser.ps1`, une session isolee et un port de test libre. Comparer les images et le mouvement ; les tests Node seuls ne valident pas la qualite artistique.
