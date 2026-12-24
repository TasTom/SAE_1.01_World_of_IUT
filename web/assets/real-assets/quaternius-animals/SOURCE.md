# Quaternius Animal Pack Vol.2

- Author: Quaternius
- Pack: Animal Pack Vol.2 (July 2017)
- Source page: https://quaternius.com/packs/ultimateanimatedanimals.html
- License: CC0 1.0, copied in `License.txt`
- Included model: `Wolf.fbx`
- SHA-256: `84a55b60ff741c1e7c0e725f9c7b659ef27ad4b658784642c09d191ba9636f0f`

The official page currently points to Google Drive. This exact file was
retrieved from the public GitHub mirror
[`beep2bleep/FreeAssetsByKenneyNLandQuaternius`](https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius)
under the copied CC0 license.

The mirror preserves the older `Animal Pack Vol.2`; the official Quaternius
page is the closest current catalogue reference, but it must not be described
as byte-identical to this 2017 archive.

The model contains `Idle` and `Walking` actions. It is a production source for
the raster preview and ASCII conversion only; the game does not load the FBX.
The model faces +X, so the directional renderer uses an offset of 270 degrees
for the face/down view.

Reproduction:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/render_glb_actor.py -- `
  --glb 'web/assets/real-assets/quaternius-animals/Wolf.fbx' `
  --output-dir web/artifacts/real-assets/quaternius-animals/wolf-walk-20261101 `
  --character WolfArmature --direction-offset 270 --auto-frame `
  --license CC0 `
  --source-url https://quaternius.com/packs/ultimateanimatedanimals.html
```
