# Musique orchestrale

Les partitions sont dans `pieces.py` et, pour les grandes régions, `regions.py` et `battles.py` (une pièce de voyage et un combat par région : notes, nuances, articulations). `score.py` les écrit en MusicXML,
`render.py` les fait jouer par MuseScore 4 avec Muse Sounds, règle le niveau, prépare la boucle et pose
les MP3 dans `assets/music/` ainsi que les points de boucle dans `src/music-files.mjs`.

```powershell
python tools/music/render.py            # tout (quelques minutes)
python tools/music/render.py battle     # une pièce
python tools/music/render.py --mix battle  # refait le mixage sans rejouer la partition
```

Il faut : MuseScore 4 (`KAVOK_MUSESCORE`, sinon celui du projet voisin `Idle-Reparateurs-Realite`), Muse Hub avec
Muse Strings, Brass, Woodwinds, Percussion et Choir, `ffmpeg`, Python avec `numpy` et `scipy`. La harpe n'est pas dans
ces banques : elle est jouée avec les sons de VSCO 2 Community Edition (domaine public, CC0 ; `KAVOK_HARP`).

Pièges :
- la banque est écrite dans la partition (`activeSoundProfile`), sinon le rendu reste en sons de base ;
- le cor en sons réels est pris pour un cor alto, qui n'a pas d'enregistrement : `render.py` corrige son nom ;
- le journal de MuseScore donne le nombre de pupitres joués par Muse Sounds (`MuseSamplerWrapper::addTrack`) :
  il doit être égal au nombre de parties, harpe exceptée ;
- les points de boucle sont à l'échantillon près : ne pas les arrondir.

Avant une vente du jeu, relire les conditions de Muse Sounds sur l'usage des rendus.
