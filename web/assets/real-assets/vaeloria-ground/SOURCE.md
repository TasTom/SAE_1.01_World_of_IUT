# Vaeloria handmade ground props

These four low-poly sources are built by this repository rather than downloaded
from a third-party pack. They are small decorative plants for the ASCII maps.

- Generator: `web/tools/lowpoly/build_vaeloria_ground_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_ground_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-ground
```

Then render each GLB with the established static prop command, convert the four
PNG views with `web/tools/skills/ascii-local/scripts/convert.mjs`, and rebuild
`web/src/playable-props.mjs` with `web/tools/build-playable-props.mjs`.

## Models and hashes

| File | Role | SHA-256 |
| --- | --- | --- |
| `grass-tuft.glb` | herbe, prairie, lisiere | `248d3359dc3ee5521f7ae353c661b6c11e3561cda6d1f2fc448566b70daff2e2` |
| `flower-cluster.glb` | fleurs basses, village, clairiere | `f085038398c42eea106b4f3ad5bc0eefa268e1d0d42a1e7d40acd09fa3c327a7` |
| `mushroom-cluster.glb` | champignons, sous-bois, crypte | `2efed4fcaec4e065faaceb70db54df921727ce18a4fd95adf8a3c6732c89025f` |
| `old-stump.glb` | souche moussue, foret, ruine | `900cf19857720431884cbab04d0326c55a55b46136e9bdce0235dede64b1659d` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
