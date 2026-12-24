# Bruitages et ambiances

`build.py` découpe, superpose et égalise des enregistrements, puis écrit `assets/sound/` et `src/noise-files.mjs`.
La table `NOISES` du script donne la recette de chaque son ; `src/noises.mjs` dit quand le jeu les joue.

```powershell
python -P tools/sfx/build.py
```

Il faut `ffmpeg`, `numpy`, `scipy` et les sources, un dossier par archive (extraite dans `x/`), dans `artifacts/sfx/src/`.
Toutes sont annoncées CC0 (domaine public) par leur page, relevée le 24 décembre 2026 :

| Dossier | Fichier | Page |
|---|---|---|
| `kenney` | `RPGsounds_Kenney.zip` | https://opengameart.org/content/50-rpg-sound-effects |
| `rpg` | `rpg_sound_pack.zip` | https://opengameart.org/content/rpg-sound-pack |
| `cc0rpg` | `80-CC0-RPG-SFX_0.zip` | https://opengameart.org/content/80-cc0-rpg-sfx |
| `creature` | `80-CC0-creature-SFX_0.zip` | https://opengameart.org/content/80-cc0-creature-sfx |
| `sword`, `clash` | `sword_-_starninjas_1.zip`, `sword_clash_-_starninjas_0.zip` | https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes |
| `steps` | `Fantozzi-footsteps.7z` | https://opengameart.org/content/fantozzis-footsteps-grasssand-stone |
| `snow` | `corsica_s-walking_in_snow.7z` | https://opengameart.org/content/42-snow-and-gravel-footsteps |
| `fire` | `fire.wav` | https://opengameart.org/content/fireplace-sound-loop |
| `sea` | `wave_01` à `wave_04` | https://opengameart.org/content/beach-ocean-waves |
| `rain` | `Rain OGG.zip` | https://opengameart.org/content/rain-loopable |
| `storm` | `storm_arwen_2022.flac` | https://opengameart.org/content/storm-arwen-2022 |
| `night` | `crickets_1.mp3` | https://opengameart.org/content/crickets-ambient-noise-loopable |
| `cave` | `atmosbasement.mp3_.flac` | https://opengameart.org/content/dripping-water-loop |
| `clock` | `ticks.zip` | https://opengameart.org/content/ticking-clock |

Tambour, enclume, gong, cymbale, triangle et cloches : percussions de VSCO 2 Community Edition (CC0), `KAVOK_PERCUSSION`.
