"""Convert a source illustration to printable ASCII with per-cell RGB colors."""

import argparse
import base64
import hashlib
import html
import json
from pathlib import Path

from PIL import Image


def convert(image, width, cell_aspect, gamma):
    background = Image.new("RGBA", image.size, (0, 0, 0, 255))
    background.alpha_composite(image.convert("RGBA"))
    height = max(1, round(image.height / image.width * width * cell_aspect))
    sampled = background.convert("RGB").resize((width, height), Image.Resampling.BOX)
    ramp = " .:-=+*#%@"
    lines, colors = [], []
    for y in range(height):
        line, row = [], []
        for x in range(width):
            r, g, b = sampled.getpixel((x, y))
            luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            level = round(luminance ** gamma * (len(ramp) - 1))
            line.append(ramp[level])
            row.append(f"#{r:02x}{g:02x}{b:02x}")
        lines.append("".join(line))
        colors.append(row)
    return lines, colors, ramp


def colored_text(lines, colors):
    rendered = []
    for line, row in zip(lines, colors):
        rendered.append("".join(
            " " if char == " " else f'<span style="color:{color}">{html.escape(char)}</span>'
            for char, color in zip(line, row)
        ))
    return "\n".join(rendered)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--width", type=int, default=64)
    parser.add_argument("--cell-aspect", type=float, default=0.545,
                        help="Character width / line height; preserves image proportions.")
    parser.add_argument("--gamma", type=float, default=0.8)
    parser.add_argument("--output-dir", type=Path)
    args = parser.parse_args()
    if not 1 <= args.width <= 512 or not 0 < args.cell_aspect <= 2 or not 0 < args.gamma <= 5:
        parser.error("Invalid width, cell aspect or gamma.")
    source = args.input.resolve()
    output = (args.output_dir or source.parent).resolve()
    output.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        lines, colors, ramp = convert(image, args.width, args.cell_aspect, args.gamma)
        original_size = list(image.size)
    stem = f"ascii-{args.width}"
    text = "\n".join(lines) + "\n"
    assert all(char == "\n" or 32 <= ord(char) <= 126 for char in text)
    (output / f"{stem}.txt").write_text(text, encoding="ascii", newline="\n")
    metadata = {
        "format": "vaeloria-ascii-rgb-v1",
        "source": str(source),
        "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "sourceSize": original_size,
        "width": args.width, "height": len(lines),
        "cellAspect": args.cell_aspect, "gamma": args.gamma, "ramp": ramp,
        "resampling": "Pillow BOX", "background": "#000000",
        "lines": lines, "colors": colors,
        "visualReview": "pending", "approvedForGame": False,
    }
    (output / f"{stem}.json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
    embedded = base64.b64encode(source.read_bytes()).decode("ascii")
    preview = f'''<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vaeloria - Essai image vers ASCII</title>
<style>
* {{ box-sizing: border-box; }}
body {{ margin: 0; padding: 32px; background: #101512; color: #e2dcc6; font: 15px/1.6 system-ui,sans-serif; }}
main {{ max-width: 1400px; margin: auto; }}
h1 {{ color: #e0bc76; font-size: 26px; font-weight: 500; margin-bottom: 8px; }}
h2 {{ font-size: 16px; font-weight: 500; }}
.grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }}
figure {{ margin: 0; min-width: 0; }}
img {{ width: 100%; display: block; background: #000; }}
pre {{ margin: 0; padding: 16px; background: #000; color: #a8afa3; white-space: pre; overflow: auto;
font: 16px/1.1 "Cascadia Mono",Consolas,"Liberation Mono",monospace; font-variant-ligatures: none; }}
.note {{ color: #a3ad96; max-width: 850px; }}
@media(max-width:1000px) {{ .grid {{ grid-template-columns: 1fr; }} body {{ padding:16px; }} }}
</style>
<main><h1>Vaeloria - Essai image vers ASCII</h1>
<p class="note">Illustration source generee dans ComfyUI. Conversion locale en caracteres ASCII imprimes et couleurs RGB. Essai a examiner ; aucun asset du jeu remplace.</p>
<div class="grid"><figure><h2>Source ComfyUI</h2><img alt="Illustration source" src="data:image/png;base64,{embedded}"></figure>
<figure><h2>ASCII colore - {args.width} colonnes, {len(lines)} lignes</h2><pre>{colored_text(lines, colors)}</pre></figure></div>
<h2>Memes caracteres sans couleur</h2><pre>{html.escape(text.rstrip(chr(10)))}</pre>
<p class="note">La geometrie de la carte jouable et ses collisions sont conservees par le moteur. Cette illustration est un essai d'asset. Les fichiers TXT conservent les caracteres ; les fichiers JSON conservent aussi les couleurs.</p></main></html>'''
    (output / f"{stem}.html").write_text(preview, encoding="utf-8")
    print(f"ASCII {args.width}x{len(lines)}: {output / (stem + '.html')}")


if __name__ == "__main__":
    main()
