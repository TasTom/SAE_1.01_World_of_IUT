---
name: vaeloria-visuals
description: Improve or investigate Vaeloria's Ansenjeo-inspired rendering, low-poly-to-ASCII assets, camera, lighting and animation stability. Use only inside Vaeloria / SAE_1.01_World_of_IUT, not for unrelated web UI or a different game.
---

# Vaeloria visual production and review

Run from the repository root. Read `AGENTS.md`, the current decisions and recent entries of `docs/PROJECT_MEMORY.md`, and `docs/ART_TOOLING.md` before work. For reference comparisons read `docs/REFERENCE_ANSENJEO.md` and inspect the actual available frames in `web/artifacts/browser/ig/`. Distinguish observed reference behavior from assumptions; old reports and passing engine tests do not establish visual equivalence.

## Choose the relevant path

- **Playable rendering:** start with `web/src/game-map-canvas.mjs`, `perspective-canvas.mjs`, `raster-scene.mjs` and the specific material/asset adapter involved. Perspective is currently the default; verify the live code instead of following old README descriptions of raster defaults. World tiles describe gameplay and collisions, not the required visual sampling grid.
- **Low-poly map assets:** read `docs/SCENERY_ASSET_LIBRARY.md` and the relevant manifest under `web/assets/lowpoly/`. Use the existing Blender scripts through `web/tools/art-tools.ps1 run` so the workstation path is applied. Keep source licenses, hashes, camera, exposure, orientation, frame order and foot anchors. `render-prop-detail.mjs` renders libraries; do not run it just to check connectivity or overwrite an earlier candidate.
- **Source illustrations:** read `docs/IMAGE_TO_ASCII_WORKFLOW.md`. Use the installed local ComfyUI pipeline, then the existing conversion tools. A ComfyUI image is a production intermediate. Check the server and model availability before queueing work; tool setup alone does not authorize a large model download.
- **Local image conversion:** use `$ascii-local` from its installed directory, or the working copy in `web/tools/skills/ascii-local/`. Inspect the source first; generate into a fresh directory and compare at the intended on-map scale before integration. Do not call a local conversion a real Image to ASCII website export.

## Evaluate a concrete change

Choose one visible defect and a representative scene before editing. Capture the baseline and candidate with matching location, camera, viewport, zoom, lighting and animation phase. Prefer Clairval for buildings/characters, Roncenoire for dark vegetation and a wide water surface for reflections. Include an interior when changing shared lighting. Use `web/artifacts/` for production candidates and `output/playwright/` for browser evidence; both are ignored by Git.

Use the installed `playwright` skill with the Windows entrypoint `web/tools/browser-qa/browser.ps1` (pinned local CLI). Keep a named isolated browser session. Start the local server on a free test port (4175 is a convention, not a guaranteed free port). Do not attach to the player's saved browser profile. Take a fresh snapshot before using element references. Use normal keyboard/touch controls to verify gameplay; internal state staging is only for visual diagnostics.

Review silhouettes, internal material detail, contact shadows, occlusion and readable colored marks at normal zoom. A good luminance average does not establish resemblance. For movement, inspect multiple frames and a short sustained walk: grass, dithering and glyph selection must stay attached to world positions. In particular, `project` returns cell coordinates that must be scaled to pixels, and a raw floating-point coordinate must not seed a discontinuous random hash. Do not declare shimmer solved from two still images.

The confirmed camera is elevated 3/4 with the terrain filling the frame. Preserve the current traveler and proportions until a candidate passes visual review. Keep the requested colored character rendering; the memory also records an explicit later allowance for grass strokes and rejects colored background tiles. Apply the user's current instructions if they revise these choices. Do not claim knowledge of Ansenjeo's private renderer or copy third-party assets without rights.

For a shared renderer change, inspect desktop and 390 x 844 mobile, check the console, and run `node --test web/tests/*.test.mjs`. Preserve historical save keys, schema, collision masks and turn-based gameplay unless the task explicitly changes them. Use the strongest relevant checks without presenting an engine test as artistic validation.

Record the exact scenes and settings, inspected captures, functional results and remaining visible defects in `docs/PROJECT_MEMORY.md`. Distinguish implemented, technically verified and approved by the user. Configuration work by itself does not improve the game's art.
