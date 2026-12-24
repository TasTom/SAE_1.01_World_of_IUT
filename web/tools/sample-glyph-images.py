"""Sample sources for the Glyph comparison, using one fixed grid for every pose."""
import json
import sys
import hashlib
from pathlib import Path
from PIL import Image

images = []
for filename in sys.argv[1:]:
    with Image.open(filename) as source:
        rgba = source.convert('RGBA')
        background = Image.new('RGBA', rgba.size, (0, 0, 0, 255))
        background.alpha_composite(rgba)
        rgb = background.convert('RGB').resize((60, 40), Image.Resampling.BOX)
        images.append({'sha256': hashlib.sha256(Path(filename).read_bytes()).hexdigest(),
                       'pixels': list(rgb.getdata())})
print(json.dumps(images, separators=(',', ':')))
