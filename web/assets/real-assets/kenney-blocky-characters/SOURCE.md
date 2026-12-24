# Kenney Blocky Characters 2.0

- Author: Kenney (https://www.kenney.nl)
- Pack: Blocky Characters 2.0
- Source page: https://kenney.nl/assets/blocky-characters
- License: Creative Commons Zero 1.0 (CC0)
- License copy: `License.txt`
- Included model: `character-a.glb`, extracted from `Models/GLB format/character-a.glb`
- SHA-256: recorded in `web/assets/ascii/candidates/traveler-kenney-20261031.json`

The GLB is a production source only. The game loads ASCII character grids, not
the 3D model. It is retained so the four-direction renders can be reproduced
without downloading the package again.

Rendering command:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb web/assets/real-assets/kenney-blocky-characters/character-a.glb `
  --output-dir web/artifacts/real-assets/kenney-traveler `
  --character character-a --license CC0 `
  --source-url https://kenney.nl/assets/blocky-characters

python web/tools/lowpoly/compose_actor_grid.py `
  --input-dir web/artifacts/real-assets/kenney-traveler `
  --output-dir web/artifacts/real-assets/kenney-traveler/sheets
```

After conversion of each 1152 x 1536 sheet on Image to ASCII (Detail 180,
Dense, color enabled, invert disabled), rebuild the candidate with:

```powershell
node web/tools/build-real-asset-candidate.mjs `
  --input web/artifacts/real-assets/kenney-traveler
```
