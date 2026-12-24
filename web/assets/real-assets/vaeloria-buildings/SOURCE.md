# Vaeloria handmade modular buildings

Four small architectural pieces for market stalls, porches, low walls and town
gates. They are decorative overlays; existing authored building footprints and
collision cells remain authoritative.

- Generator: `web/tools/lowpoly/build_vaeloria_building_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_building_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-buildings
```

## Models and hashes

| File | Role | SHA-256 |
| --- | --- | --- |
| `market-awning.glb` | etal de marche et auvent | `05cce9354aba840e7184bd134c480a1970bab6d68a106943296e673ac93658c8` |
| `porch-roof.glb` | porche et avancee de toit | `3976174bfe1f414f517044c2d16f11cf5ae82a477e727991ac2273850f265ee0` |
| `timber-wall.glb` | mur a colombages et jardinet | `d5cee488e81d115595342d9ae6258298c8d357f6b23d4fc2852c6194cdbc39ab` |
| `town-gate.glb` | porte de ville et seuil | `a81dc29dbd7d0eef21d6a7a191272161d77cb57c837f4aad693f973ab15b4567` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
