"""Run from repository root after checking the silhouettes and panel boundaries."""
from pathlib import Path
from PIL import Image
import sys

folder = Path('output/playwright/clairval-continu/mira-3d')
kind, first, second = sys.argv[1:]
sheet = Image.open(folder / f'Mira_{kind}_00001_.png').convert('RGB')
edges = [0, int(first), int(second), sheet.width]
views = []
for x, end in zip(edges, edges[1:]):
    panel = sheet.crop((x, 0, end, sheet.height))
    bounds = panel.convert('L').point(lambda n: 255 if n > 30 else 0).getbbox()
    views.append(panel.crop(bounds))
side = round(1.1 * max(max(view.size) for view in views))
for name, view in zip(['front', 'left', 'back'], views):
    square = Image.new('RGB', (side, side))
    square.paste(view, ((side-view.width)//2, (side-view.height)//2))
    square.resize((1024,1024), Image.Resampling.LANCZOS).save(folder / 'input' / f'mesh-{kind}-{name}.png')
