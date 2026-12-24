---
name: ascii-local
description: Convert local images or ordered PNG animation frames into colored printable ASCII grids without sending files online. Use for image-to-ASCII assets and frame-by-frame animation previews, including transparent or black backgrounds. Not a text-to-image generator.
---

# Conversion ASCII locale

Use the bundled converter to produce real printable ASCII characters with per-cell RGB colors from existing images or animation frames. It runs entirely locally using Python with Pillow and Node.js 22.18 or later (native TypeScript type stripping); it includes the relevant unmodified Glyph engine modules and their MIT license. It does not generate images or automatically install its prerequisites. Node.js 22.19 and Pillow 12.2 were verified on the current Vaeloria workstation.

## Workflow

1. Examine the source, desired grid dimensions, aspect ratio, and any project-specific asset constraints. For Vaeloria, read `docs/PROJECT_MEMORY.md` and `docs/ASCII_GLYPH_COMPARISON.md`; keep the current traveler until a replacement has passed visual review. Use the corrected PNG frames, not the mislabeled 31 October Quaternius candidate.
2. Run `node <skill>/scripts/convert.mjs --help`. For a single image use `--input`; for ordered PNG frames use `--input-dir`. Specify a fresh output directory, grid size, and background mode. `--background black` is a deliberate color key: it can remove true dark details, so use only for sources known to have a black background. The default `alpha` retains opaque black. For character animations with a common camera and dimensions, use the same settings for every frame.
3. Inspect `review.html` and the output JSON at the intended game scale. In Vaeloria, compare all four directions, idle, the entire walk cycle, anchoring, silhouette, color and background on a representative map. ASCII validity alone is not artistic approval. Brightness, gamma, font and sampler affect results; compare settings or the earlier real site exports when useful, without calling a local conversion a site export.
4. Record the actual source hashes, converter version and settings. Outputs contain ASCII, RGB and coverage per cell, but use the consuming project's adapter and validation before integration. Do not replace existing game assets merely because conversion succeeded. Raster previews are development artifacts; a strict ASCII game must render characters and colors, not the original PNGs.

The Glyph Floyd-Steinberg implementation quantizes to two levels; `none` or `bayer` are better starting points for detailed character sprites. Evaluate temporal shimmer instead of assuming a dither algorithm is stable. Preserve filenames/order, orientation and transparency; never send source files to external services for this workflow.
