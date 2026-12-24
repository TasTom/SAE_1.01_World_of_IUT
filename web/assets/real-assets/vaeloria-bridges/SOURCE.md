# Vaeloria handmade bridge modules

Four modular bridge pieces for marsh boardwalks, coastal docks and crystal
crossings. They are decorative overlays: the authored collision grid and all
save positions remain authoritative.

- Generator: `web/tools/lowpoly/build_vaeloria_bridge_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_bridge_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-bridges
```

## Models and hashes

| File | Role | SHA-256 |
| --- | --- | --- |
| `plank-bridge.glb` | passerelle de bois, ponton et village | `ba43b3ea722f0ca6abe01e96e36459f910969bf4bfbf298305d0555105c39bf5` |
| `stone-bridge.glb` | pont de pierre, citadelle et brumes | `5a336721d26631584be3b06ddab443121acc92f443954e32a5ded34ad8530794` |
| `rope-bridge.glb` | passerelle suspendue et marais | `e41b83ce863777e4992538cf9867a80e499a8532f15260d9389e551a377a5ea6` |
| `broken-bridge.glb` | pont rompu et acces perdu | `4ff6b2a7a371bcc05f5b1b7efa1fed6a85e004e111bb4099c73e52915f7739b9` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
