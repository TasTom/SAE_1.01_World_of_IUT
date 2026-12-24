# Combattre un groupe

Choix de l'utilisateur (23 décembre 2026) : « Groupes d'ennemis ». Les noms, les textes et les
chiffres ci-dessous sont des propositions à juger en jouant.

## Ce que voit le joueur

- Une créature marquée ×2, ×3 ou ×4 n'est pas seule ; les siens se tiennent autour d'elle.
- On choisit sa cible d'un clic, avec ← et →, ou Q et D. **Cela ne prend pas de tour.**
- Chaque adversaire a sa carte : vie, élément, prochain coup et ce qu'il coûtera. La ligne dorée
  donne le total du tour, et prévient si un coup lourd se prépare ailleurs que chez la cible.
- Une garde levée vaut contre tous. Le combat finit quand le dernier tombe.

## Les rôles

| Rôle | Signe | Ce qu'il fait |
|---|---|---|
| Garde du corps | écu bleu | Prend la moitié des coups portés aux autres (`COVER`) |
| Garde-malade | croix verte | Un tour sur deux, soigne le plus blessé (28 % de sa propre vie) |
| Grosse brute | point d'exclamation rouge | Prend son élan, puis écrase ; avant le niveau 15, un simple coup lourd |

La créature visible sur la carte mène le groupe et n'a pas de rôle.

## Les sorts

- `wide: 0.5` : le sort touche tout le groupe, à 50 % sur les voisins. Il passe au travers du garde.
  Une plaie, une brûlure ou un gel posé par un tel sort l'est sur tous.
- `past: true` : une seule cible, même derrière un garde du corps (Estoc, Pointe vive, Contretemps).
- Le reste frappe une cible. Le bouton montre toujours les dégâts réels, garde du corps compris.
- Seize sorts de voie et huit techniques touchent le groupe ; chaque voie en a au moins un.
- Les plaies partagées durent autant, mais chaque dose est réduite de 30 % (`PACK_WOUND`).

## La bête compagne

Touche B : la bête retrouvée qui vous suit entre en jeu, sans prendre de tour, puis souffle
quatre tours. Les 25 bêtes ont chacune leur action : `src/strays-moves.mjs`.

## Qui voyage en groupe

- Tiré de la créature elle-même (`packOf`) : la même a toujours la même compagnie, et rien n'est
  enregistré. Les anciennes sauvegardes ne changent pas.
- Avant le niveau 10, chacun des deux est plus faible (`YOUNG`) : ensemble, ils frappent à peine
  plus qu'un seul.
- Jamais avant le niveau 3. Deux jusqu'au niveau 10, trois jusqu'au niveau 30, puis quatre au plus.
- Seuls : les chefs, les élites, les contrats, les bêtes perdues.
- Le gardien d'un repaire (niveau 20 et plus) ou d'une salle de la Cour appelle un ou deux des
  siens à mi-vie : un garde, un garde-malade, jamais une brute. La vie qu'il leur donne est prise
  sur la sienne, et ses coups faiblissent d'un quart. S'il tombe, ils s'en vont.
- Chaque membre au-delà du premier ajoute 20 % d'expérience et d'or.

## Équilibre

À plusieurs, chacun a moins de vie et frappe moins fort (`PART`, `CHIEF`, `HELP` dans
`src/packs.mjs`). Joueur automatique, histoire entière jusqu'au niveau 200 :

| Voie | Prévoyant | Simple |
|---|---|---|
| Braisier | 17,3 h, 0 défaite | 18,0 h, 2 défaites |
| Passeur | 18,0 h, 0 | 18,0 h, 0 |
| Carrier | 17,7 h, 0 | 17,9 h, 0 |
| Courlis | 17,7 h, 0 | 18,5 h, 1 |
| Ronceur | 17,4 h, 0 | 18,0 h, 0 |
| Horloger | 17,9 h, 0 | 18,5 h, 1 |
| sans voie | 17,6 h, 0 | 18,0 h, 0 |

Les quatre défaites arrivent aux niveaux 5 et 8, contre des ombres affamées.

« Prévoyant » lit deux tours d'avance ; « simple » n'emploie que l'arme, l'étincelle, la garde et
les fioles. Aucun humain n'a encore jugé ces combats.

## Fichiers

`src/packs.mjs` (qui, combien, quel rôle), `src/engine.mjs` (règles), `src/strays-moves.mjs`,
`src/gfx/stage-view.mjs` (l'arène), `src/app.mjs` (cartes et boutons). Test : `tests/groups.test.mjs`.
