# Vaeloria handmade ruin modules

Four low-poly ruin pieces for shrines, crypts, keeps and the Citadel. They are
built locally, rendered in four views and published as ASCII grids.

- Generator: `web/tools/lowpoly/build_vaeloria_ruins_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_ruins_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-ruins
```

## Models and hashes

| File | Role | SHA-256 |
| --- | --- | --- |
| `broken-wall.glb` | mur brise, refuge et crypte | `dc5dcfcc1de459a9f276dad377f2f957cb38b42809a7f372f131bdabc671f8c8` |
| `ruined-corner.glb` | angle de ruine et enceinte | `1f53d54d9b85b9320554ab3987016b26fb802ade453f6250c8d6acab9e641cbb` |
| `broken-arch.glb` | porte effondree et sanctuaire | `ef0698f41bd0fd9b9dcc6e15925514a99f73ab97c0a511511635458688104aac` |
| `rubble-pile.glb` | gravats et pierres dispersees | `e293a6252ca1b275937437a18db3cea64216f24a25309617de6261c7fc9e2d19` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
