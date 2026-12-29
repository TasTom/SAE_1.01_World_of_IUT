# L'almanach de Kavok

Demandé par l'utilisateur le 28 décembre 2026 (« Le calendrier »). Code : `web/src/almanac/`.

Un jour que personne ne fête finit par ne pas avoir eu lieu : Kovak, en bas, ramasse ceux dont
personne ne veut. Madame Quantième les tient, à Clairval ; chaque auberge a une copie de son livre.

## Un jour

- 366 jours écrits à la main (`days-*.mjs`, une ligne `code|Nom|texte`). La première lettre du code est le
  cadeau, la seconde ce que le jour demande. Le 29 février existe toujours : « le jour en trop, dans l'escalier ».
- **Le cadeau** vaut pour tout le monde, toute la journée, sans rien faire (`GIFTS`) : expérience +15 %, or,
  récolte, commandes d'atelier, fioles, contrats, repousse, critiques, premier coup, vie après une victoire.
  Jamais la vie ni l'aura maximales : une sauvegarde pleine deviendrait invalide le lendemain.
- **L'offrande** (`WISHES`) : quatre matériaux d'un pays déjà visité et proche du niveau, deux soins, un peu d'or,
  trois combats, quatre récoltes ou neuf cents pas. En échange : un dixième de niveau, de l'or, un élixir, et la page.
- **Rien n'est perdu.** Un jour manqué se rattrape, un par jour, du plus récent au plus ancien : six matériaux,
  moitié moins d'expérience, pas d'or.
- **Les pages gardées** donnent des bonus pour toujours, à 7, 30, 90, 180 et 366 pages (`MILESTONES`).

## Quatre fêtes

Deux semaines chacune, sur la place de Clairval. Sept étapes, trois fins sans mauvaise réponse, une tenue coupée au
niveau du voyageur, une musique. Tous les refuges se décorent. Une fête commencée reprend l'année suivante.

| Fête | Dates | Histoire | Tenue | Musique |
| --- | --- | --- | --- | --- |
| La Veillée longue | 20 décembre au 3 janvier | quarante et un absents, quarante-deux bougies : la dernière attend celui qui n'est pas encore arrivé, le voyageur | Manteau de la Veillée | un noël à une voix, puis quatre |
| Le Grand Rendu | 20 mars au 2 avril | une échelle, un chat, un panier et des poules ; et Kovak a rendu un miroir | Gilet du Grand Rendu | quintette à vent, un air prêté mesure par mesure |
| La Nuit courte | 19 juin au 2 juillet | Timoléon veut voir la fin de la nuit ; le reflet du seau aussi | Chemise de la Nuit courte | habanera, puis l'aube |
| La Soupe aux restes | 21 septembre au 4 octobre | ce qui manque à la soupe, c'est quelqu'un à qui elle fasse du bien | Tablier de la Soupe | fanfare qui cite l'auberge, le marché et la route |

## Dans le code

| Fichier | Rôle |
| --- | --- |
| `calendar.mjs` | jours, cadeaux, demandes, dates des fêtes |
| `feasts.mjs` | les quatre histoires, les gens, les objets, `layFeasts` (place et décors) |
| `rules.mjs` | mémoire, offrande, rattrapage, paliers, validation de sauvegarde |
| `play.mjs` | dialogues (même contrat que `campaign.mjs` : null = pas à moi) |
| `../ui/almanac-view.mjs` | onglet Almanach de Renom [K], ligne sous l'objectif, annonce du jour |
| `../gfx/tales/feasts.mjs` | objets, décors de saison, habits des gens |
| `tools/music/feasts.py` | les quatre musiques |

- **Le moteur ne lit jamais l'heure.** Seule l'interface appelle `dawn(game, new Date())`. Sans date, aucun
  cadeau et aucune fête : les tests donnent le même résultat tous les jours.
- `after: { feast: 'hiver' }` (ou `'any'`) fait apparaître une entité `crew` pendant une fête.
- Les fêtes ne comptent pas dans « tous les services rendus », et leurs tenues sont des armures, pas des bijoux :
  aucun exploit existant ne demande d'attendre un an.
- L'heure est celle de l'appareil : avancer son horloge avance le calendrier. C'est accepté, le jeu est local.
- Pour voir une autre saison à l'écran, remplacer `Date` avant le chargement de `app.mjs` (page de test, jamais dans le jeu).

Tests : `web/tests/almanac.test.mjs`.
