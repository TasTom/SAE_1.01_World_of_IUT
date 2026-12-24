# Vaeloria handmade house prefabs

Four complete house silhouettes. The cottage and the townhouse fill the generic
town facades; the forge and the herbalist fill the named lower facades of
Clairval. All four are published locally in the map renderer.

- Generator: `web/tools/lowpoly/build_vaeloria_house_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_house_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-houses
```

To rebuild only the named facades, add `--id forge --id herbalist`.

## Models and hashes

| File | Proposed logical footprint | SHA-256 |
| --- | --- | --- |
| `cottage.glb` | 3 x 3 tuiles, entree au centre bas | `9747d091260243e16a7b3a6c7a0f67f1736fc25a1dc3aad16ac30db67b5adfcb` |
| `townhouse.glb` | 3 x 3 tuiles, entree au centre bas | `7c2314c8e1d811f0800f4bbfa277d856f0af954bf89e9e43fec45e206fa74f44` |
| `forge.glb` | 3 x 3 tuiles, entree au centre bas | `65b49915bf936c32a1459dbe9a4aa3b93f744fa15d1dcd89a87570daf51be756` |
| `herbalist.glb` | 3 x 3 tuiles, entree au centre bas | `bc78a178315d17b0906dbb823c89537bd93311b4fc04da2ec409a53349acaf38` |

The GLBs are development sources only. The ASCII grids are produced from the
512 x 512 renders and packed by `web/tools/build-playable-props.mjs`.
