# Musique orchestrale

Les partitions (notes, nuances, articulations) :

| Fichier | Contenu |
| --- | --- |
| `pieces.py` | l'écran titre, Valombre, la Cour, Kovak, les fanfares, et la table `PIECES` qui réunit tout |
| `regions.py` | les régions de Kavok |
| `lands.py` | les quinze pays de la Terre sans nom, chacun dans son genre (fugue, boléro, palindrome, gigue...) |
| `battles.py` | les dix-huit combats de Kavok : percussions (`GROOVES`), ordre des parties (`form`), moteur, solistes |
| `clashes.py` | les quinze combats de la Terre sans nom, sans forme commune |
| `feasts.py` | les quatre fêtes de saison, sur la place de Clairval |
| `orders.py` | l'Auberge des Quatre : trois airs sans basse, et la pièce où ils vont ensemble |
| `places.py` | refuges, souterrains et gardiens, partagés entre les pays par `src/music.mjs` |

`score.py` les écrit en MusicXML,
`render.py` les fait jouer par MuseScore 4 avec Muse Sounds, règle le niveau, prépare la boucle et pose
les MP3 dans `assets/music/` ainsi que les points de boucle dans `src/music-files.mjs`.

```powershell
python tools/music/render.py            # tout (quelques minutes)
python tools/music/render.py battle     # une pièce
python tools/music/render.py --mix battle  # refait le mixage sans rejouer la partition
```

Il faut : MuseScore 4 (`KAVOK_MUSESCORE`, sinon celui du projet voisin `Idle-Reparateurs-Realite`), Muse Hub avec
Muse Strings, Brass, Woodwinds, Percussion et Choir, `ffmpeg`, Python avec `numpy` et `scipy`. La harpe (`hp`), le piano
(`pn`, main gauche `pl`) et les percussions (`s.hit`, `s.swell`) ne passent pas par MuseScore : `recorded.py` les joue avec
les sons de VSCO 2 Community Edition (domaine public, CC0 ; `KAVOK_SAMPLES`, `KAVOK_HARP`). Une pièce règle leur niveau
avec `piano=`, `kit=` et `harp=` dans `looped(...)`.

## Pour que deux morceaux ne se ressemblent pas

En décembre 2026, les combats partageaient la même forme, le même moteur de cordes et les mêmes timbales : l'utilisateur
l'a entendu tout de suite. Avant d'ajouter une pièce, lui donner au moins trois de ces choses à elle : une mesure, un
genre, une couleur d'accords, des percussions, un instrument qui mène, une forme, un événement que l'on raconte. Ne pas
recopier un `engine` existant.

Pièges :
- la banque est écrite dans la partition (`activeSoundProfile`), sinon le rendu reste en sons de base ;
- le cor en sons réels est pris pour un cor alto, qui n'a pas d'enregistrement : `render.py` corrige son nom ;
- le journal de MuseScore donne le nombre de pupitres joués par Muse Sounds (`MuseSamplerWrapper::addTrack`) :
  il doit être égal au nombre de parties, sans la harpe ni le piano ;
- les points de boucle sont à l'échantillon près : ne pas les arrondir.

Avant une vente du jeu, relire les conditions de Muse Sounds sur l'usage des rendus.
