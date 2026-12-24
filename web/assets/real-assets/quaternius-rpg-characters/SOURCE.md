# Quaternius RPG Character Pack

- Author: Quaternius
- Pack: RPG Character Pack (November 2020)
- Source page: https://quaternius.com/packs/rpgcharacters.html
- License: CC0 1.0
- License copy: `License.txt`
- Included model: `Animated Human.fbx`
- Included texture: `ClothedLightSkin.png`
- SHA-256 values: recorded in `web/assets/ascii/candidates/traveler-quaternius-20261031.json`

The official download currently points to a Google Drive folder that can return
a quota error. The exact files were retrieved from the public GitHub mirror
[`beep2bleep/FreeAssetsByKenneyNLandQuaternius`](https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius)
under the copied CC0 license.

The FBX is a production source only. The game loads ASCII character grids, not
the 3D model. It is retained so the four-direction renders can be reproduced
without downloading the package again.

Rendering command:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb 'web/assets/real-assets/quaternius-rpg-characters/Animated Human.fbx' `
  --texture web/assets/real-assets/quaternius-rpg-characters/ClothedLightSkin.png `
  --output-dir web/artifacts/real-assets/quaternius-traveler `
  --character 'Human Armature' --ortho-scale 6.0 --target-height 2.6 `
  --direction-offset 270 --outfit quaternius-traveler `
  --license CC0 --source-url https://quaternius.com/packs/rpgcharacters.html

python web/tools/lowpoly/compose_actor_grid.py `
  --input-dir web/artifacts/real-assets/quaternius-traveler `
  --output-dir web/artifacts/real-assets/quaternius-traveler/sheets
```

`--outfit quaternius-traveler` adds the procedural hood (weighted to `Head`),
the faceted cape (weighted to `Spine2`) and a copper clasp. The direction offset
of 270 degrees is required because this asset faces +X in Blender.

After converting each 1152 x 1536 sheet on Image to ASCII (Detail 180, Dense,
color enabled, invert disabled), use a source metadata JSON with the fields
recorded in the generated candidate and run:

```powershell
node web/tools/build-real-asset-candidate.mjs `
  --input web/artifacts/real-assets/quaternius-traveler `
  --meta path/to/source-meta.json `
  --output web/assets/ascii/candidates/traveler-quaternius-20261031.json
```
