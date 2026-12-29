from pathlib import Path
import runpy,numpy as np,cv2,io
from PIL import Image,ImageDraw
tools=runpy.run_path('web/tools/uv-bake.py')
base=tools['root'].parent/'anatomie'
for who in ['lys','orren']:
    for kind in ['head','body']:
        j,b,a=tools['unpack'](base/'source'/who/(kind+'.glb'))
        at=j['meshes'][0]['primitives'][0]['attributes']
        p=a(at['POSITION'])
        f=a(j['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
        uv=a(at['TEXCOORD_0'])
        pic=np.asarray(Image.open(io.BytesIO(b[j['images'][0]['bufferView']])))
        body=kind=='body'
        origin=3.0 if body else 1.12
        scale=620 if body else 520
        w,h=(1040,1860) if body else (1460,1290)
        xy=np.column_stack([w/2+p[:,0]*scale,(origin-p[:,1])*scale])
        depth=np.full((h,w),-10.,'f')
        rgb=np.zeros((h,w,3),'u1')
        for t,x,y,bary in tools['raster'](xy[f],max(w,h)):
            filt=(x<w)&(y<h)
            z=(p[f[t],2]*bary).sum(1)
            np.maximum.at(depth,(y[filt],x[filt]),z[filt])
            ok=filt.copy()
            ok[filt]=z[filt]>=depth[y[filt],x[filt]]
            u,v=(np.einsum('ijk,ij->ik',uv[f[t[ok]]],bary[ok])*2048).astype(int).T
            rgb[y[ok],x[ok]]=pic[v,u,:3]
        np.savez(base/(who+'-'+kind+'-map.npz'),rgb=rgb,depth=depth,scale=scale,origin=origin)
        im=Image.fromarray(rgb)
        d=ImageDraw.Draw(im,'RGBA')
        for i in range(0,w,50):
            d.line((i,0,i,h),fill=(180,255,255,65))
            for y in range(0,h,200):d.text((i,y),str(i),fill=(120,255,255,210))
        for i in range(0,h,50):
            d.line((0,i,w,i),fill=(255,255,255,65))
            for x in range(0,w,300):d.text((x,i+12),str(i),fill=(245,225,255,215))
        im.crop((220,0,820,530) if body else (330,0,1130,920)).save(base/(who+'-'+kind+'-grid.png'))
        if body:im.resize((520,930)).save(base/(who+'-full.png'))
