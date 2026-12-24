"""Compose nine rendered direction frames into a 3x3 conversion sheet."""

import argparse
import hashlib
from pathlib import Path

from PIL import Image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--prefix", default="traveler")
    args = parser.parse_args()
    frames = args.input_dir / "frames"
    args.output_dir.mkdir(parents=True, exist_ok=True)
    for direction in ("down", "right", "up", "left"):
        paths = [frames / f"{direction}-00-idle.png"] + [
            frames / f"{direction}-{index:02d}-walk.png" for index in range(1, 9)
        ]
        images = [Image.open(path).convert("RGB") for path in paths]
        width, height = images[0].size
        sheet = Image.new("RGB", (width * 3, height * 3), "black")
        for index, image in enumerate(images):
            sheet.paste(image, ((index % 3) * width, (index // 3) * height))
        output = args.output_dir / f"{args.prefix}-{direction}-source.png"
        sheet.save(output)
        print(direction, output.name, sheet.size, hashlib.sha256(output.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
