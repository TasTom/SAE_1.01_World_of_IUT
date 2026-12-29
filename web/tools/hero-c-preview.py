"""Shareable 1K copy; never modify the verified 2K GLB or its maps."""
from pathlib import Path
import json,struct,io
from PIL import Image,ImageDraw,ImageFont
base=Path('output/playwright/clairval-continu')
d=base/'hero-head-C'
raw=(d/'Voyageur-C.glb').read_bytes()
n=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+n])
maps={m['bufferView']:i for i,m in enumerate(doc['images'])}
buf=bytearray()
for i,view in enumerate(doc['bufferViews']):
    start=28+n+view.get('byteOffset',0)
    chunk=raw[start:start+view['byteLength']]
    if i in maps and maps[i]<6:
        out=io.BytesIO()
        im=Image.open(io.BytesIO(chunk)).convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS)
        im.save(out,'JPEG',quality=92,subsampling=0,optimize=True)
        chunk=out.getvalue()
        doc['images'][maps[i]]['mimeType']='image/jpeg'
    buf.extend(bytes(-len(buf)%4))
    view.update(byteOffset=len(buf),byteLength=len(chunk))
    buf.extend(chunk)
buf.extend(bytes(-len(buf)%4))
doc['buffers'][0]['byteLength']=len(buf)
info=json.dumps(doc,separators=(',',':')).encode('utf8')
info+=b' '*(-len(info)%4)
target=d/'Voyageur-C-apercu-1K.glb'
target.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(info)+28+len(buf),len(info),b'JSON')+info+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(target,target.stat().st_size)
sheet=Image.new('RGB',(1100,1010),(21,23,29))
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',23)
for i,(folder,caption) in enumerate([('hero-before-modular','Avant   /   Visages et cheveux peints sur la tête'),('hero-modular-fitted','Après   /   Deux bases anatomiques et des coiffures indépendantes')]):
    draw.text((22,i*505+10),caption,font=font,fill=(245,220,178))
    sheet.paste(Image.open(base/folder/'heros.png').crop((0,105,1100,560)),(0,i*505+50))
sheet.save(base/'hero-modular-fitted'/'Kavok-avant-apres.png')
