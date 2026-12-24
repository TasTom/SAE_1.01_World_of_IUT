# Les voies, l'arbre et les éléments

Demandé par l'utilisateur en décembre 2026 : des classes « comme dofus un peu », un arbre de
compétences, des affinités élémentaires, des attaques cohérentes et chaque équipement visible.
Cette demande remplace l'ancienne règle « progression sans classe ». Noms, textes et chiffres
sont des propositions de l'assistant.

## Les six voies

| Voie | Éléments | Branches | Rythme |
|---|---|---|---|
| **Braisier** : le feu qui monte | Feu, Air | Foyer, Tirage, Cendre | **Chaleur**. Chaque sort de feu fait monter la Chaleur : +5 % de dégâts par point. À 5, le coup suivant déborde (x1,4) et tout retombe. |
| **Passeur** : l'eau qui porte | Eau, Terre | Courant, Vase, Gué | **Marée**. Trois tours de marée montante (soins +40 %), trois de marée descendante (dégâts +20 %), et cela recommence. |
| **Carrier** : la pierre qui rend les coups | Terre, Feu | Roche, Four, Assise | **Assise**. Chaque coup reçu ou gardé donne un point d'Assise : -4 % de dégâts subis par point. Vos plus gros sorts la dépensent. |
| **Courlis** : jamais deux fois le même pas | Air, Eau | Vent, Embrun, Esquive | **Cadence**. Jouer autre chose qu'au tour précédent donne un point de Cadence : +4 % de dégâts par point. Se répéter la remet à zéro. |
| **Ronceur** : la plaie qui rend fort | Terre, Feu | Épine, Fièvre, Sève | **Soif**. Moins il vous reste de vie, plus la Soif monte : +6 % de dégâts par point. |
| **Horloger** : ce qui arrive au bon moment | Air, Eau | Ressort, Clepsydre, Remontoir | **Aiguille**. Tous les quatre tours, midi sonne : ce tour-là, vos sorts ne coûtent rien et frappent un quart plus fort. |

- La voie se choisit après la difficulté, ou plus tard avec X. La première est offerte.
- En changer se fait près d'un feu : gratuit avant le niveau 10, puis 12 or par niveau. Les
  points reviennent tous.
- « Sans voie » reste possible. Les éléments ne comptent pas alors, et le combat est celui
  d'avant. Une ancienne sauvegarde se charge ainsi.
- Aucune arme, aucune armure n'est réservée à une voie.

## L'arbre (touche X)

Trois branches de cinq étapes par voie : sort, don, sort, don, sort. En tout 54 sorts et 36 dons.

- Étapes ouvertes aux niveaux 1, 3, 8, 20, 45, et seulement si l'étape d'avant a un point.
- Cinq rangs par étape, trois pour la dernière. Un rang de sort donne +7 % de puissance.
- Un point par niveau jusqu'au 10, puis un tous les cinq niveaux : 48 au niveau 200. On ne remplit
  donc jamais les trois branches.
- « Placer pour moi » répartit les points selon un ordre raisonnable (`advise`).
- Huit sorts et techniques emportés au lieu de quatre. Touches 6 à 9, puis A Z E R.

## Les éléments

L'eau noie le feu, le feu dévore l'air, l'air use la terre, la terre boit l'eau.

- Sur le point faible : +30 % de dégâts. Contre le même élément : −25 %.
- Chaque créature a un élément : d'après son nom, sinon son pays (`natureOf`). Il est écrit
  sous sa vie en combat, et dans le bestiaire. Kovak en change tous les deux tours.
- Certaines armes ont un élément. Une armure de région protège de 10 % contre celui de son pays.
- **Affinités** : un point par niveau, 100 au plus par élément. Un point donne +0,3 % de dégâts
  et −0,15 % subis. Le corps donne +0,25 % de vie par point.

## Des attaques cohérentes

- L'arme décide du geste et du mot : tailler, écraser, piquer, tirer, servir (`FAMILIES`).
- Chaque sort a un geste et un effet visible (`src/gfx/spell-fx.mjs`).
- Une créature frappe avec le corps qu'elle a : le loup mord, le crabe pince, la sangsue suce.
  Le nom du coup est annoncé avant (`src/attacks.mjs`).

## L'équipement visible

`src/gfx/outfits.mjs` décrit ce que l'on voit de chaque arme, armure, anneau et talisman, plus
l'écharpe de la voie. Les pièces sont accrochées aux os du personnage : elles suivent la marche
et les gestes, sur la carte, au sac et au combat. Un test refuse un objet sans dessin, ou deux
objets d'un même genre dessinés pareil.

Ajouter un objet demande donc une ligne dans `outfits.mjs`, et une dans `ARM_OF` pour une arme.

Chaque voie a au moins un sort qui touche tout un groupe ; l'arbre le dit sous chaque sort.

## Équilibre

Une voie rend plus fort : les adversaires gagnent donc de la vie et de l'attaque, à mesure du
niveau du lieu, jusqu'au niveau 60 (`toughen`). Sans voie, rien ne change.

```powershell
$env:WAY='passeur'; node tools/playtest/play-through.mjs wise
```

Joueur automatique, histoire entière jusqu'au niveau 200, **avant les groupes d'ennemis** (mesure
actuelle : [GROUPS.md](GROUPS.md)) :

| Voie | Prévoyant | Simple |
|---|---|---|
| Braisier | 18,3 h, 0 défaite | 18,1 h, 1 défaite |
| Passeur | 19,0 h, 0 | 18,5 h, 0 |
| Carrier | 18,4 h, 0 | 18,2 h, 0 |
| Courlis | 18,5 h, 0 | 18,5 h, 1 |
| Ronceur | 17,9 h, 0 | 18,1 h, 0 |
| Horloger | 18,4 h, 0 | 18,4 h, 1 |
| sans voie | 17,8 h, 0 | 17,9 h, 0 |

Ce robot ne se perd jamais et lit vite. Aucun humain n'a encore jugé ces voies.

## Fichiers

`src/paths.mjs` (voies, arbre, points), `src/elements.mjs`, `src/attacks.mjs`,
`src/path-view.mjs` (écrans), `src/engine.mjs` (règles), `src/gfx/outfits.mjs`,
`src/gfx/wardrobe.mjs`, `src/gfx/spell-fx.mjs`. Tests : `tests/paths.test.mjs`, `tests/outfits.test.mjs`.
