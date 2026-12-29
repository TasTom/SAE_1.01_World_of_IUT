# Les compagnons de route

Demandé par l'utilisateur le 29 décembre 2026 (« Oui, les compagnons »). Code : `web/src/mates/`.

Six personnes que l'on rencontre au bord du chemin et qui acceptent de marcher avec le voyageur. Une seule à la fois, à
côté de la bête s'il y en a une. Elles parlent en marchant, aident au combat, et chacune a son histoire.

| | Où | Niveau | Bonus (puis confiance 5) | Au combat, tous les 5 tours | Son histoire |
| --- | --- | --- | --- | --- | --- |
| **Hugues**, garde d'une porte sans mur | Carrefour des Veilleurs | 5 | coups lourds −8 % (renvoie 4 %) | Derrière moi : un bouclier | La relève |
| **Balbine**, partie chercher du pain en mars | Pont-Saule | 10 | vie après un combat (fioles) | Coup de sac : frappe et gèle les coups lourds | La liste de courses |
| **Domitille**, cartographe, et perdue | Aubegivre | 22 | un matériau de plus (critiques) | Par ici : aura, et techniques plus tôt | Un pouce de blanc |
| **Lancelin**, voleur, d'un seul gant à la fois | Grangeclaire | 37 | or (premier coup) | Main dans la poche : frappe et affaiblit | L'autre gant |
| **Godefroy et Petit-Jean**, ventriloque et marionnette | Ourlebourg | 55 | magie (jouer varié) | Un mot de Petit-Jean : affaiblit tout le groupe | Le dernier mot |
| **Pénombre**, une ombre sans personne | Belle-Étoile | 87 | attaque (tour sans technique) | Par en dessous : frappe et fait saigner | Sans personne au bout |

## Les règles

- **La confiance**, cinq rangs (`TRUST` : 0, 12, 35, 70, 120) : un combat +1, un gardien +3, un pays nouveau +3, une
  veillée, une étape de l'histoire +12. Chaque rang renforce de 10 % ce que le compagnon fait au combat ; le cinquième donne un second bonus.
- **Les veillées** : cinq par personne, une par rang, près d'un feu ou dans une auberge. On y répond, et la réponse compte.
- **Les histoires** : quatre étapes chacune. La troisième met face à une créature à la mesure du voyageur, qui se calme
  au bout de sept tours. La quatrième se finit à deux (`along`), se choisit, et donne un souvenir à porter.
- **En chemin** : une phrase à l'arrivée dans un pays nouveau, un souvenir de ce que l'on a fait, un mot si le silence
  dure. Compté en pas (250 et 900) : le moteur ne lit jamais l'heure.
- **Les deux ensemble** : `pairs.mjs` contient quinze échanges, un pour chaque paire de compagnons.
- Personne ne se vexe d'attendre. Celui que l'on quitte rentre chez lui ; à partir de la confiance 3, il peut venir dîner
  à la petite maison.
- Aucun bonus ne touche la vie ni l'aura maximales.

## À l'écran

Touche L : parler en marchant, ou faire agir le compagnon au combat (B reste la bête). Sur téléphone, son nom est le premier
bouton de la barre du bas. Renom, onglet « Compagnons » : qui, où, la confiance, le bonus, l'histoire.

## Dans le code

| Fichier | Rôle |
| --- | --- |
| `hugues.mjs` ... `penombre.mjs` | un fichier par personne : textes, veillées, quêtes, lieux, créature |
| `kit.mjs` | les aides d'écriture |
| `mates.mjs` | la liste, et la pose dans le monde |
| `rules.mjs` | confiance, coups, phrases du chemin, validation de sauvegarde |
| `play.mjs` | dialogues et choix |
| `../ui/mates-view.mjs` | l'onglet de Renom, la ligne du journal |
| `../gfx/tales/mates.mjs` | tenues, objets, créatures ; `BUST` : ce qui s'ajoute au portrait rapproché |

`tests/mates.test.mjs` contrôle tout cela ; `tests/tales.test.mjs` joue les six histoires. Pour un septième compagnon : copier un
fichier, l'ajouter à `MATES`, écrire ses échanges avec les autres dans `pairs.mjs`, puis sa tenue et son `BUST`.

## Pas encore vérifié

- Les six histoires ont été jouées par les tests, pas à la main de bout en bout.
- La force des compagnons n'a pas été mesurée par la partie automatique, qui joue sans eux.
