# Vaeloria handmade town furniture

These four low-poly sources are built by this repository and used as small
decorative furniture beside markets, workshops and resting places.

- Generator: `web/tools/lowpoly/build_vaeloria_town_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_town_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-town
```

## Models and hashes

| File | Role | SHA-256 |
| --- | --- | --- |
| `barrel.glb` | tonneau, atelier et taverne | `f35ae67280cd94ba4bbaf2ad0c8ec3751f7980841984eddb1504467dd6ab0c59` |
| `crate.glb` | caisse, marche et reserve | `2f4c2874fef49b9e03689d5fb3303e23c7062929097600d5f235b658a8d7b39c` |
| `bench.glb` | banc, place et feu de camp | `3f6f00b06f1a5a3c9115200780dfec54ed146e92598d6e31972369ea9db7ae3e` |
| `signpost.glb` | panneau, carrefour et entree | `db4ed3b4c68c4b2c36b9e2b71d462ee9bf7c41e9a00049efbc7ec0eb503c06cc` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
