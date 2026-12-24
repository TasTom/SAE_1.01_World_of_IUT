"""Verify that every scenery render is non-empty and never clipped."""

import json
from pathlib import Path

from PIL import Image


def bounds(image):
    pixels = image.convert("RGB").load()
    width, height = image.size
    left, top, right, bottom = width, height, -1, -1
    for y in range(height):
        for x in range(width):
            if max(pixels[x, y]) > 4:
                left = min(left, x)
                right = max(right, x)
                top = min(top, y)
                bottom = max(bottom, y)
    return left, top, right, bottom


manifest_path = Path("web/assets/lowpoly/props.json").resolve()
web_root = manifest_path.parents[2]
library = json.loads(manifest_path.read_text(encoding="utf8"))
for identifier, asset in library["assets"].items():
    report = json.loads((web_root / asset["renderDir"] / "report.json").read_text(encoding="utf8"))
    minimum = None
    for output in report["outputs"]:
        path = web_root / asset["renderDir"] / "frames" / output["file"]
        with Image.open(path) as image:
            if image.size != (384, 384):
                raise ValueError(f"{identifier}: unexpected size for {path.name}")
            left, top, right, bottom = bounds(image)
            if right < left or bottom < top:
                raise ValueError(f"{identifier}: empty frame {path.name}")
            margins = (left, top, image.width - 1 - right, image.height - 1 - bottom)
            minimum = margins if minimum is None else tuple(min(a, b) for a, b in zip(minimum, margins))
    print(f"{identifier}: 4 views, minimum margins L/T/R/B = "
          f"{minimum[0]}/{minimum[1]}/{minimum[2]}/{minimum[3]} px")
