"""Visibility check on the actual quantised game triangles, not authoring floats."""
from pathlib import Path
import runpy,sys,json,numpy as np
raster=runpy.run_path('web/tools/uv-bake.py')['raster']
base=Path('output/playwright/clairval-continu/anatomie')/('portrait-H' if 'orbit' in sys.argv else 'portrait-G')
for who in ['lys','orren']:
    path=Path('web/assets/models') if 'live' in sys.argv else base/who
    meta=json.loads((path/(who+'.json')).read_text())[who+'-head']
    n=meta['vertices']
    points=np.fromfile(path/(who+'-head.bin'),'<i2',offset=n*4).reshape(-1,3)/6000
    motion=np.fromfile(path/(who+'-face.bin'),'i1').reshape(-1,8)/1000
    names=np.repeat([l['name'] for l in meta['layers']],[l['count'] for l in meta['layers']])
    for side in ['L','R']:
        eye=np.isin(names,[k+'.'+side for k in ['Ocular','Iris','Light','Pupil']])
        centre=points[names=='Pupil.'+side].mean(0)
        lids=((names=='Lids')|(names=='Lashes.'+side))&(abs(points[:,0]-centre[0])<.18)
        if meta.get('closedOrbits'):
            # A complete eye extends under skin beyond the lid aperture.
            # Include adjacent face surfaces and filter whole triangles.
            near=np.isin(names,['Socket.'+side,'Canthus.'+side,'Face','Nose','Hair'])
            roi=(abs(points[:,0]-centre[0])<.22)&(abs(points[:,1]-centre[1])<.21)
            coverSkin=np.repeat((near&roi).reshape(-1,3).any(1),3)
        else:coverSkin=np.zeros_like(lids)
        def render(p):
            depth=np.full((384,384),-5.)
            for i,x,y,b in raster((p[:,:,:2]-centre[:2])*1350+192,384):
                np.maximum.at(depth,(y,x),(b*p[i,:,2]).sum(1))
            return depth
        for angle in ([0,-.07,.07,-.14,.14,-.22,.22] if 'wide' in sys.argv else [0,-.14,.14]):
            q=points.copy()
            q[lids,1]+=motion[lids,3]
            q[lids,2]+=motion[lids,7]
            q[:,0]+=angle*(q[:,2]-centre[2])
            visible=render(q[eye].reshape(-1,3,3))
            cover=render(q[lids|coverSkin].reshape(-1,3,3))
            leaked=visible>cover
            print(who,side,angle,leaked.sum(),round(float((visible-cover).max()),5))
            if 'strict' in sys.argv:assert leaked.sum()==0
