# Lys, Mira et Orren : portraits animés en ASCII adaptatif

## Extension de Clairval

StageView sélectionne le personnage par identifiant, pas par costume. Le composant dialogue-art.mjs accepte le format LYS1 d'origine et DLG2 (identifiant du personnage et trois rectangles pour le visage, les yeux et la bouche). Chaque portrait est chargé à la demande. Les données de caractères sont conservées pour la session ; un seul ensemble de canevas est actif. Un chargement tardif ou invalide ne doit pas remplacer le personnage courant. Les modèles 3D de terrain et les bustes de secours demeurent en place.

Mira (30 087 cellules) apparaît inquiète à la première rencontre et sourit lorsque le joueur rapporte la Braise. Orren (31 811 cellules) ouvre la forge avec une expression neutre. Les messages d'achat et de bourse insuffisante ne sont pas prononcés. Les autres expressions sont disponibles pour la mise en scène. Les contrôles « portraits » forcent aussi les émotions pour la revue, sans changer les répliques du jeu.

### Production des deux nouveaux portraits

Conserver les fichiers *01_face_* dans output/playwright/clairval-continu/mira-3d. Le modèle de Mira part de la référence 2D, celui d'Orren de la vue de face de la planche FLUX.3 Klein. Ne régénérer que si nécessaire : node web/tools/duo-flux.mjs base mira orren puis, après contrôle, node web/tools/duo-flux.mjs expressions mira orren. La surprise d'Orren utilise également la bouche de la variante produite par node web/tools/duo-flux.mjs surprise2 orren.

1. python web/tools/duo-portraits.py study mira orren : vérifier les repères sur les planches dans duo-live.
2. python web/tools/duo-portraits.py mira orren : contrôler les paupières, la bouche et les 16 illustrations composées, puis comparer les fichiers avant d'installer les deux dialogue.bin dans leurs dossiers respectifs. Ne pas écraser les données de Lys.
3. node --test web/tests/clairval-duo-dialogue.test.mjs web/tests/clairval-lys-dialogue.test.mjs
4. node web/tools/browser-qa/clairval-check.mjs duo-live/jeu dialogue portraits
5. python web/tools/duo-dialogue-delivery.py : captures, vidéo muette et archives des 16 illustrations 2D préparées avant conversion. Le comparatif utilise les captures historiques dans duo-live/avant.

## Pilote de Lys

Dans Clairval, parler à Lys à l'herboristerie. Son portrait 01 est neutre à l'accueil puis sourit après l'acceptation de la quête. Le modèle sur la carte et les portraits des autres personnages restent inchangés. La mise en scène peut préciser ui.emotion : calm, joy, anger, sadness, worry, surprise, suspicion ou laugh. Le texte cité est prioritaire sur les indications de jeu. Les huit états sont disponibles, sans introduire artificiellement des répliques dans la quête.

## Données et animation

Le fichier dialogue.bin contient une table des 95 caractères ASCII imprimables, les niveaux de détail, le contraste, les couleurs et caractères de la base puis les variantes des régions mobiles (visage, yeux et lèvres). Il ne contient ni vidéo ni planche de portraits bitmap. La grille 150 × 96 contient des cellules subdivisées en 2 × 2 et 3 × 3, soit 29 589 caractères sur le portrait entier. Les parties du visage se composent à la demande. Le mouvement utilise les syllabes du texte et non une piste audio. Les animations désactivées laissent une image stable avec l'expression de la réplique.

Le pilote utilise le composant de dialogue existant, qui nécessite le support 3D du jeu. Une erreur de lecture des données du portrait laisse le rendu précédent actif. La génération ne tourne jamais pendant la partie.

## Reproduction locale

La base approuvée est output/playwright/clairval-continu/lys-dialogue-2d/Lys-anime.png. Conserver les sept PNG d'édition de mira-3d et leur empreinte dans lys-live/references.json. Le script web/tools/lys-emotions-flux.mjs utilise la configuration ComfyUI locale du projet ; ne pas relancer la génération si les sept variantes existent déjà.

1. python web/tools/lys-pack.py study : contrôler les repères de chaque visage, ajuster les positions dans marks si les sources changent.
2. python web/tools/lys-pack.py : construire lys-live/dialogue.bin. Comparer avant de remplacer web/assets/lys/dialogue.bin.
3. node --test web/tests/clairval-lys-dialogue.test.mjs
4. node web/tools/browser-qa/clairval-check.mjs lys-live/final dialogue lys : session isolée, huit états, acceptation de quête, mobile, autre personnage, pause et fichier de secours.
5. python web/tools/lys-live-delivery.py : planches, vidéo et archive des illustrations sources. Les six émotions hors quête sont déclenchées dans le navigateur de test seulement.
