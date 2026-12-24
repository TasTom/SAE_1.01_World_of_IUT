"""Sample local images to premultiplied RGBA grids; all inputs via stdin."""
import hashlib
import json
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit('Pillow is required: install it in your Python environment first.')

request = json.load(sys.stdin)
output = []
for name in request['files']:
    path = Path(name)
    with Image.open(path) as image:
        original_size = list(image.size)
        source = image.convert('RGBA')
        if request['background'] == 'black':
            threshold = request['black_cutoff']
            pixels = [(r, g, b, a if max(r, g, b) > threshold else 0)
                      for r, g, b, a in source.getdata()]
            source.putdata(pixels)
        grid = source.resize((request['width'], request['height']), Image.Resampling.BOX)
        pixels = list(grid.getdata())
    output.append({'source': str(path.resolve()), 'source_sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                   'source_size': original_size, 'pixels': pixels})
json.dump(output, sys.stdout, separators=(',', ':'))
