# Vaeloria handmade biome trees

Four tree silhouettes used to distinguish the eight regions without replacing
the historical `Tree1.fbx` source of Clairval and Roncenoire.

- Generator: `web/tools/lowpoly/build_vaeloria_tree_models.py`
- Renderer: `web/tools/lowpoly/render_static_prop.py`
- Blender version used: 5.2.1 LTS
- License: CC0 1.0, copied in `LICENSE.txt`

## Rebuild

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' `
  --background --factory-startup `
  --python web/tools/lowpoly/build_vaeloria_tree_models.py -- `
  --output-dir web/assets/real-assets/vaeloria-trees
```

## Models and hashes

| File | Biome / role | SHA-256 |
| --- | --- | --- |
| `pine-tree.glb` | montagnes, givre, coniferes | `faacac9484e63a3ff58c9742a619a30f87a929c257ca1ac975bb030c266f3588` |
| `willow-tree.glb` | marais, cote, feuillage tombant | `32648d8985a58097fd4b2f266d03c4d8906e66922588791b15b30b2778c03ff5` |
| `ancient-tree.glb` | grande foret, arbre ancien | `f0c5159a3e5ae37c4d369882ae2a6c615041c7d7084b763559941f87faa0d07a` |
| `dead-tree.glb` | scories, desert, arbre mort | `e9c2a70ce3d51326ff8ca3278f029675b0fb53225cedb9a55371d511a4fc6631` |

The GLBs are development sources only. The shipped game reads the compiled ASCII
grids in `web/src/playable-props.mjs`.
