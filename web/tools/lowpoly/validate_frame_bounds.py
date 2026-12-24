"""Check that every rendered creature frame has a non-empty, uncropped silhouette."""

import argparse
import json
from pathlib import Path

from PIL import Image


def visible_bounds(image):
    pixels = image.convert("RGB").load()
    width, height = image.size
    left, top, right, bottom = width, height, -1, -1
    for y in range(height):
        for x in range(width):
            red, green, blue = pixels[x, y]
            if max(red, green, blue) > 4:
                left = min(left, x)
                right = max(right, x)
                top = min(top, y)
                bottom = max(bottom, y)
    return left, top, right, bottom


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", type=Path, default=Path("web/assets/lowpoly/models.json"))
    args = parser.parse_args()
    manifest_path = args.manifest.resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf8"))
    web_root = manifest_path.parents[2]
    for identifier, model in manifest["models"].items():
        folder = web_root / model["renderDir"] / "frames"
        images = sorted(folder.glob("*.png"))
        if len(images) != 36:
            raise ValueError(f"{identifier}: 36 images expected, {len(images)} found")
        minimum = None
        for path in images:
            with Image.open(path) as image:
                if image.size != (384, 512):
                    raise ValueError(f"{identifier}: unexpected size for {path.name}")
                left, top, right, bottom = visible_bounds(image)
                if right < left or bottom < top:
                    raise ValueError(f"{identifier}: empty frame {path.name}")
                margins = (left, top, image.width - 1 - right, image.height - 1 - bottom)
                minimum = margins if minimum is None else tuple(min(a, b) for a, b in zip(minimum, margins))
        print(f"{identifier}: 36 frames, minimum margins L/T/R/B = "
              f"{minimum[0]}/{minimum[1]}/{minimum[2]}/{minimum[3]} px")


if __name__ == "__main__":
    main()
