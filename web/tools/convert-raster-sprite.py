"""Convert rendered sprite sheets into map-scale ASCII frames with per-cell colour.

Every sheet is a horizontal strip of `--frames` identical-size renders on a black
backdrop. All sheets share one union bounding box, so the same figure keeps the
same size whether it faces the camera or turns its back; every frame is then
reduced to `--width` columns.
"""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageFilter

# Dense glyphs first, the hollow ones last. `@` and `0` read as donuts at map
# size, so a figure a dozen cells wide turned into a column of rings; `#`, `8`
# and `%` keep their weight while still showing the shape of each cell.
RAMP = ".:-=+*%8#"


def lit(image, threshold):
    """Bounding box of everything brighter than the backdrop."""
    pixels = image.load()
    xs, ys = [], []
    for y in range(image.height):
        for x in range(image.width):
            if sum(pixels[x, y]) > threshold:
                xs.append(x)
                ys.append(y)
    if not xs:
        raise ValueError("Cadre vide : aucun pixel au-dessus du seuil.")
    return min(xs), min(ys), max(xs) + 1, max(ys) + 1


def frames_of(path, frame_width, count, threshold):
    with Image.open(path) as sheet:
        sheet = sheet.convert("RGBA")
        background = Image.new("RGBA", sheet.size, (0, 0, 0, 255))
        background.alpha_composite(sheet)
        rgb = background.convert("RGB")
        frames, boxes = [], []
        for index in range(count):
            frame = rgb.crop((index * frame_width, 0,
                              (index + 1) * frame_width, rgb.height))
            boxes.append(lit(frame, threshold))
            frames.append(frame)
    return frames, boxes


def sample(crop, width, cell_aspect):
    height = max(1, round(crop.height / crop.width * width * cell_aspect))
    small = crop.resize((width, height), Image.Resampling.BOX)
    # BOX averaging on a dozen cells blurs the edge of a shoulder into the
    # backdrop and the fold of a cloak into the tunic. A light unsharp pass puts
    # the contrast back where the silhouette is, without ringing the flat areas.
    return small.filter(ImageFilter.UnsharpMask(radius=1.2, percent=110, threshold=2)), height


def luminance(pixel):
    r, g, b = pixel
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def cluster_cells(frames, levels, background, rounds=14):
    """Flat colour regions for the body.

    A straight luminance ramp keeps every shading gradient of the render, and a
    character only a dozen cells wide turns into a noisy blob. Grouping the body
    cells into a handful of colours makes the cloak, the hood, the face and the
    trousers read as separate shapes, the way a hand-drawn ASCII figure does.
    """
    samples = []
    for frame in frames:
        for y in range(frame.height):
            for x in range(frame.width):
                pixel = frame.getpixel((x, y))
                if luminance(pixel) > background:
                    samples.append(pixel)
    if len(samples) < levels:
        return None
    ordered = sorted(samples, key=lambda p: luminance(p))
    centres = [list(ordered[round(i * (len(ordered) - 1) / (levels - 1))]) for i in range(levels)]
    for _ in range(rounds):
        buckets = [[] for _ in centres]
        for pixel in samples:
            nearest = min(range(len(centres)),
                          key=lambda i: (pixel[0] - centres[i][0]) ** 2
                          + (pixel[1] - centres[i][1]) ** 2
                          + (pixel[2] - centres[i][2]) ** 2)
            buckets[nearest].append(pixel)
        for index, bucket in enumerate(buckets):
            if not bucket:
                continue
            centres[index] = [round(sum(p[channel] for p in bucket) / len(bucket))
                              for channel in range(3)]
    centres.sort(key=luminance)
    return centres


def convert_flat(sampled, centres, background):
    """One glyph and one flat colour per region."""
    rows, colors = [], []
    glyphs = [RAMP[round(i * (len(RAMP) - 1) / max(1, len(centres) - 1))]
              for i in range(len(centres))]
    for y in range(sampled.height):
        line, row = [], []
        for x in range(sampled.width):
            pixel = sampled.getpixel((x, y))
            if luminance(pixel) <= background:
                line.append(" ")
                row.append("#000000")
                continue
            nearest = min(range(len(centres)),
                          key=lambda i: (pixel[0] - centres[i][0]) ** 2
                          + (pixel[1] - centres[i][1]) ** 2
                          + (pixel[2] - centres[i][2]) ** 2)
            line.append(glyphs[nearest])
            r, g, b = centres[nearest]
            row.append(f"#{r:02x}{g:02x}{b:02x}")
        rows.append("".join(line))
        colors.append(row)
    return rows, colors


def convert(sampled, lo, hi, gamma, background):
    """Ramp the frame over its own light range.

    A character occupies a handful of cells, and the render's backdrop is almost
    black: without stretching, every body cell lands on the same mid glyph and
    the figure turns into a blob. The range is shared by every pose and every
    direction so the same body keeps the same density when it turns.

    Cells at or below the backdrop level become spaces, which carves the
    silhouette out of the rectangular crop instead of letting the empty corners
    dilute the ramp.
    """
    rows, colors = [], []
    span = max(1e-6, hi - lo)
    for y in range(sampled.height):
        line, row = [], []
        for x in range(sampled.width):
            pixel = sampled.getpixel((x, y))
            level = luminance(pixel)
            if level <= background:
                line.append(" ")
                row.append("#000000")
                continue
            line.append(RAMP[round(max(0, min(1, (level - lo) / span)) ** gamma * (len(RAMP) - 1))])
            row.append(f"#{pixel[0]:02x}{pixel[1]:02x}{pixel[2]:02x}")
        rows.append("".join(line))
        colors.append(row)
    return rows, colors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", type=Path, nargs="+")
    parser.add_argument("--frame-width", type=int, default=240)
    parser.add_argument("--frames", type=int, default=3)
    parser.add_argument("--width", type=int, default=7,
                        help="Character columns of the converted sprite.")
    parser.add_argument("--cell-aspect", type=float, default=0.909,
                        help="Glyph width / line height of the game cell.")
    parser.add_argument("--ramp", default=None,
                        help="Glyphs du plus sombre au plus clair. A figure drawn "
                             "one cell per screen cell needs marks with air in "
                             "them: at this scale a full-height glyph such as # or "
                             "% stacks on the row below it and the body merges "
                             "into vertical bars.")
    parser.add_argument("--gamma", type=float, default=0.85)
    parser.add_argument("--contrast", type=float, default=0.0,
                        help="Share of the light range trimmed at each end before the ramp.")
    parser.add_argument("--levels", type=int, default=6,
                        help="Flat body colours; 0 keeps the continuous luminance ramp.")
    parser.add_argument("--bg-cut", type=float, default=0.06,
                        help="Luminance at or below which a cell is backdrop, not body.")
    parser.add_argument("--threshold", type=int, default=40)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if not 3 <= args.width <= 64:
        parser.error("La largeur doit rester entre 3 et 64 colonnes.")
    global RAMP
    if args.ramp:
        if len(args.ramp) < 3:
            parser.error("La rampe de glyphes doit compter au moins trois signes.")
        RAMP = args.ramp

    sheets, boxes = {}, []
    for path in args.inputs:
        frames, sheet_boxes = frames_of(path, args.frame_width, args.frames, args.threshold)
        sheets[path.stem] = frames
        boxes.extend(sheet_boxes)
    # One box for every sheet: a swinging leg or a turned head must not resize
    # the figure from one direction to the next.
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes),
           max(b[2] for b in boxes), max(b[3] for b in boxes))

    sampled, height = {}, 0
    levels = []
    for name, frames in sheets.items():
        sampled[name] = []
        for frame in frames:
            image, height = sample(frame.crop(box), args.width, args.cell_aspect)
            sampled[name].append(image)
            for y in range(image.height):
                for x in range(image.width):
                    level = luminance(image.getpixel((x, y)))
                    # The backdrop is black, so the corners of a tight crop carry
                    # no figure. Leaving them in the histogram flattens the ramp
                    # and every part of the body lands on the same middle glyph.
                    if level > args.bg_cut:
                        levels.append(level)
    levels.sort()
    if len(levels) < 4:
        raise ValueError("Silhouette introuvable : augmentez --bg-cut ?")
    trim = max(0, min(0.45, args.contrast)) * len(levels)
    lo = levels[min(len(levels) - 1, int(trim))]
    hi = levels[max(0, int(len(levels) - 1 - trim))]
    if hi - lo < 0.05:   # a flat frame would otherwise amplify noise
        lo, hi = levels[0], levels[-1]

    centres = None
    if args.levels > 1:
        centres = cluster_cells(
            [frame for frames in sampled.values() for frame in frames],
            args.levels, args.bg_cut)
    converted = {}
    for name, frames in sampled.items():
        converted[name] = [
            dict(zip(("rows", "colors"),
                     convert_flat(frame, centres, args.bg_cut) if centres
                     else convert(frame, lo, hi, args.gamma, args.bg_cut)))
            for frame in frames
        ]

    payload = {
        "format": "vaeloria-raster-sprite-v1",
        "sources": [path.name for path in args.inputs],
        "width": args.width,
        "height": height,
        "crop": list(box),
        "cellAspect": args.cell_aspect,
        "gamma": args.gamma,
        "contrast": args.contrast,
        "lightRange": [round(lo, 4), round(hi, 4)],
        "sheets": converted,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"{args.width}x{height} x {args.frames} poses x {len(args.inputs)} planches -> {args.output}")


if __name__ == "__main__":
    main()
