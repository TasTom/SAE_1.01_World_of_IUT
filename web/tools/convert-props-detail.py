"""Re-convert the Blender prop/house renders into detailed ASCII sprites.

The first conversion sampled each 384 x 384 render into a 64 x 32 grid and
picked a glyph from a plain luminance ramp. Two things went wrong there:

  * the model only ever filled a third of that grid, so a tree that stands
    forty columns wide on screen was described by twenty-two glyphs — two
    screen cells per glyph. The sprite could never show more detail than that,
    and the character grid under it was twice as fine as the sprite on it.
  * luminance was used raw against a ramp of seventeen marks, and a moonlit
    paint job sits in the top fifth of the range. Every lit surface clamped to
    `B` and `@`, the canopy came out as one flat block, and since the backdrop
    is black rather than transparent there was no silhouette to break it up.

This script fixes both:

  * the model is cropped to the union bounding box of its four orientations and
    that box is fitted to the whole frame, so every asset spends the full grid
    on its own silhouette;
  * the black backdrop is masked out by flood-filling it from the frame's
    corners, which keeps the model's own shadows instead of punching holes in
    them;
  * luminance is contrast-stretched between the sprite's own percentiles before
    it picks a glyph, and the rim is pushed down, so the canopy shows its
    modelling and every silhouette gets a dark edge to separate it from what
    stands behind it;
  * edge cells keep a fractional coverage, so the outline is not a staircase.

Output is the `ascii-local-rgb-v1` manifest the game already reads.

    python tools/convert-props-detail.py --library props
    python tools/convert-props-detail.py --library houses
    python tools/convert-props-detail.py --library props --only tree1 --preview
"""

import argparse
import hashlib
import json
import re
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent

# Dark to bright. Punctuation first so a shadowed face stays quiet, letters and
# dense marks last so a lit face becomes a page of text — the effect the
# reference frames are built on.
RAMP = " .,:;-=+*ox%#&8B@"
DIRECTIONS = ["down", "right", "up", "left"]
CELL_ASPECT = 1.1  # glyph cells are a little taller than they are wide

# How many glyph cells one world tile is worth. The painter puts a tile at
# about sixteen screen cells where the traveller walks, so a sprite sampled at
# this density lands on the same grid as the ground instead of being finer or
# coarser than the field it stands on — and a barrel, which is under a tile
# wide, is described by eleven marks rather than being stretched over sixty.
# The renders frame their model with 28% of air, so a model's bounding box runs
# about a third wider than the footprint the painter gives it; twelve cells per
# modelled tile therefore lands on the sixteen the screen spends per tile.
CELLS_PER_TILE = 12.0
MAX_WIDTH, MAX_HEIGHT = 128, 96


def luminance(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def opaque_bbox(image, threshold=10):
    """Bounding box of the lit model over the black backdrop."""
    width, height = image.size
    pixels = image.load()
    min_x, max_x, min_y, max_y = width, -1, height, -1
    for y in range(height):
        for x in range(width):
            if luminance(pixels[x, y][:3]) > threshold:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y
    if max_x < 0:
        return None
    return (min_x, min_y, max_x + 1, max_y + 1)


def union_box(boxes):
    boxes = [box for box in boxes if box]
    if not boxes:
        return None
    return (
        min(box[0] for box in boxes),
        min(box[1] for box in boxes),
        max(box[2] for box in boxes),
        max(box[3] for box in boxes),
    )


def silhouette(crop):
    """Coverage of the model, 255 inside and 0 on the backdrop.

    The renders are composited over black, not over transparency, so the
    backdrop is the near-black region *connected to the border*: flood filling
    from the corners is what tells it apart from a shadow that belongs to the
    model and sits enclosed by it.
    """
    mask = crop.convert("L").point(lambda value: 0 if value <= 10 else 255)
    width, height = mask.size
    for seed in ((0, 0), (width - 1, 0), (0, height - 1), (width - 1, height - 1)):
        if mask.getpixel(seed) == 0:
            ImageDraw.floodfill(mask, seed, 128, thresh=0)
    return mask.point(lambda value: 0 if value == 128 else 255)


def percentiles(values, low=0.03, high=0.97):
    ordered = sorted(values)
    if not ordered:
        return 0.0, 1.0
    lo = ordered[min(len(ordered) - 1, int(len(ordered) * low))]
    hi = ordered[min(len(ordered) - 1, int(len(ordered) * high))]
    if hi - lo < 1e-6:
        hi = lo + 1.0
    return lo, hi


def world_width(render_dir, box):
    """How wide the model is in world units, read back from the render report.

    The orthographic camera was framed automatically, so the report's scale is
    the one number that turns a bounding box in pixels back into a size in
    tiles — and therefore into the number of glyphs the sprite deserves.
    """
    report = json.loads((render_dir.parent / "report.json").read_text(encoding="utf-8"))
    frame_w = report["frameSize"][0]
    return (box[2] - box[0]) / frame_w * report["camera"]["orthoScale"]


# The painter decides how many tiles wide a sprite stands, and that — not the
# size of the model inside its own render — is what its marks have to fill.
# `ASSET_WIDTH` is read out of the painter so the two cannot drift apart: a
# town gate that stands 2.6 tiles wide needs sixteen glyphs per tile, and
# sampling its model at the model's own width would leave it with seven.
SCREEN_CELLS_PER_TILE = 16.0


def painter_widths():
    source = (ROOT / "src/perspective-canvas.mjs").read_text(encoding="utf-8")
    block = re.search(r"const ASSET_WIDTH = \{(.*?)\};", source, re.S)
    if not block:
        return {}
    widths = {}
    for name, value in re.findall(r"['\"]?([\w-]+)['\"]?\s*:\s*([\d.]+)", block.group(1)):
        widths[name] = float(value)
    return widths


def frame_size(box, tiles, cells_per_tile=CELLS_PER_TILE, painter_tiles=None):
    """Width of the sprite's glyph grid, in marks.

    A model's own width is the honest measure when the painter draws it at
    that width. When the painter stretches it — a cottage model is narrower
    than the four-tile facade it stands for — the grid has to follow the
    screen instead, or the house is drawn with half the marks per cell of
    the lawn around it.
    """
    box_w, box_h = box[2] - box[0], box[3] - box[1]
    if painter_tiles:
        width = painter_tiles * SCREEN_CELLS_PER_TILE
    else:
        width = tiles * cells_per_tile
    width = max(6, min(MAX_WIDTH, int(round(width))))
    height = max(4, min(MAX_HEIGHT, int(round(width * box_h / (box_w * CELL_ASPECT)))))
    return width, height


def frame_cells(image, mask, box, width, height):
    """Crop and sample one orientation into the frame, which is its own box."""
    crop = image.crop(box)
    # BOX averaging is what keeps the silhouette honest when 384 pixels of
    # canopy are asked to become forty cells: an averaged cell is a real tone,
    # not a nearest-neighbour spike.
    small = crop.convert("RGB").resize((width, height), Image.Resampling.BOX)
    cover = mask.crop(box).resize((width, height), Image.Resampling.BOX)
    return [[(luminance(rgb), rgb, cover.getpixel((x, y)))
             for x, rgb in ((x, small.getpixel((x, y))) for x in range(width))]
            for y in range(height)]


def glyph_for(level):
    return RAMP[max(0, min(len(RAMP) - 1, int(round(level * (len(RAMP) - 1)))))]


def shade(rgb, gain):
    return tuple(max(0, min(255, int(round(channel * gain)))) for channel in rgb)


def frame_of(cells, width, height, pad=18):
    inside = [cell[0] for row in cells for cell in row if cell and cell[2] > 200]
    lo, hi = percentiles(inside)
    lines, colors, coverage = [], [], []
    for y in range(height):
        line, colour_row, cover_row = [], [], []
        for x in range(width):
            cell = cells[y][x]
            if cell is None or cell[2] <= 40:
                line.append(" ")
                colour_row.append("#000000")
                cover_row.append(cell[2] if cell else 0)
                continue
            lum, rgb, cover = cell
            # Contrast-stretch inside the sprite so a canopy uses the ramp's
            # whole length instead of clamping to its last mark.
            level = max(0.0, min(1.0, (lum - lo) / (hi - lo))) ** 0.92
            # A cell on the silhouette's rim is pushed down: that contour is
            # what separates a sprite from whatever stands behind it.
            rim = any(
                0 <= x + dx < width and 0 <= y + dy < height
                and (cells[y + dy][x + dx] is None or cells[y + dy][x + dx][2] <= 40)
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1))
            )
            if rim:
                level *= 0.55
            # The floor of the ramp is the shadow inside the silhouette; it
            # must stay a mark, not a hole.
            line.append(glyph_for(level) if level > 0.06 else ",")
            # The renders are lit for a moonlit scene and come back very dark;
            # the painter normalises each sprite's mean anyway, so what matters
            # here is that neighbouring cells keep their relative colour.
            colour_row.append("#%02x%02x%02x" % shade(rgb, 1.15))
            cover_row.append(255 if cover >= 200 else int(cover))
        lines.append("".join(line))
        colors.append(colour_row)
        coverage.append(cover_row)
    return {"lines": lines, "colors": colors, "coverage": coverage}


PAINTER_WIDTHS = painter_widths()


def convert_asset(asset, out_dir, preview=False, cells_per_tile=CELLS_PER_TILE):
    render_dir = ROOT / asset["renderDir"] / "frames"
    images, masks, boxes = {}, {}, []
    for direction in DIRECTIONS:
        path = render_dir / f"{direction}.png"
        if not path.exists():
            raise SystemExit(f"render manquant: {path}")
        image = Image.open(path).convert("RGB")
        images[direction] = image
        masks[direction] = silhouette(image)
        boxes.append(opaque_bbox(image))
    box = union_box(boxes)
    if not box:
        raise SystemExit(f"modele invisible: {asset.get('name')}")
    # A couple of pixels of air keep the outermost cells off the crop edge.
    pad = 2
    box = (max(0, box[0] - pad), max(0, box[1] - pad),
           min(images["down"].width, box[2] + pad), min(images["down"].height, box[3] + pad))
    tiles = world_width(render_dir, box)
    painter_tiles = PAINTER_WIDTHS.get(asset.get("name"))
    width, height = frame_size(box, tiles, cells_per_tile, painter_tiles)

    frames = []
    for direction in DIRECTIONS:
        cells = frame_cells(images[direction], masks[direction], box, width, height)
        data = frame_of(cells, width, height)
        frames.append({"name": f"{direction}.png", "width": width, "height": height, **data})
        if preview and direction == "down":
            print("\n".join(data["lines"]))
            marks = sum(1 for line in data["lines"] for ch in line if ch != " ")
            print(f"-- {asset.get('name')} {width}x{height}, {marks} marks, "
                  f"{tiles:.2f} tuiles de large\n")

    source = "".join(hashlib.sha256((render_dir / f"{d}.png").read_bytes()).hexdigest()
                     for d in DIRECTIONS)
    manifest = {
        "format": "ascii-local-rgb-v1",
        "visualReview": "pending",
        "approvedForGame": False,
        "generatedAt": "2026-11-05",
        "settings": {"width": width, "height": height, "tiles": round(tiles, 3)},
        "sourceSha256": hashlib.sha256(source.encode()).hexdigest(),
        "frames": frames,
    }
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "manifest.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")
    return out_dir / "manifest.json"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--library", choices=["props", "houses"], default="props")
    parser.add_argument("--only", action="append", default=None)
    # A re-render lands in a dated sibling of the directory the library names,
    # so the new frames can be auditioned before the library points at them.
    parser.add_argument("--render-stamp", default=None,
                        help="replace the trailing -YYYYMMDD of renderDir, e.g. 20261105")
    parser.add_argument("--preview", action="store_true")
    # A house's model is narrower than the facade the painter gives it, so the
    # same density would draw a cottage with half as many marks per screen
    # cell as the field under it. The library can ask for its own density.
    parser.add_argument("--cells-per-tile", type=float, default=CELLS_PER_TILE)
    args = parser.parse_args()

    library_path = ROOT / "assets/lowpoly" / f"{args.library}.json"
    library = json.loads(library_path.read_text(encoding="utf-8"))
    assets = library["assets"]
    stamp = "20261105c"
    produced = {}
    for key, asset in assets.items():
        if args.only and key not in args.only:
            continue
        asset = {**asset, "name": key}
        if args.render_stamp:
            asset["renderDir"] = re.sub(r"-\d{8}$", f"-{args.render_stamp}", asset["renderDir"])
        out_dir = ROOT / "artifacts" / f"ascii-{args.library[:-1]}-{key}-{stamp}"
        produced[key] = str(convert_asset(asset, out_dir, args.preview,
                                           args.cells_per_tile).relative_to(ROOT)).replace("\\", "/")
        print(f"{key}: {produced[key]}")
    if args.only:
        return
    # Point the library at the new manifests so the game build picks them up.
    # Each manifest declares its own size now: a barrel and a town gate are not
    # described by the same number of glyphs, and forcing them to be is what
    # made every small prop a smudge of sub-pixel marks.
    for key, manifest in produced.items():
        assets[key]["asciiManifest"] = manifest
    library_path.write_text(json.dumps(library, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
