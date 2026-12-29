"""Measure the existing FLUX plate without touching live game assets."""
from pathlib import Path
from PIL import Image,ImageDraw
base=Path('output/playwright/clairval-continu')
out=base/'lys-bc'
out.mkdir(exist_ok=True)
src=Image.open(base/'mira-3d'/'lys_head_00001_.png')
print(src.size)
im=src.crop((215,145,410,285)).resize((975,700))
d=ImageDraw.Draw(im,'RGBA')
for x in range(220,410,5):
    X=(x-215)*5
    d.line((X,0,X,700),fill=(17,60,80,76))
    if x%10==0:d.text((X,12),str(x),fill='white')
for y in range(150,285,5):
    Y=(y-145)*5
    d.line((0,Y,975,Y),fill=(17,60,80,76))
    d.text((8,Y),str(y),fill='white')
im.save(out/'guide.png')
