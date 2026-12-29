"""Compare triangle corners after UV reindexing, then optionally publish the checked set."""
from pathlib import Path
import numpy as np,sys,runpy,shutil
tools=runpy.run_path('web/tools/uv-bake.py')
root=tools['root']
unpack=tools['unpack']
copies=[]
for who in ('lys','orren'):
    a=root/'A'/who
    c=root/'C'/who
    for kind in ('body','head'):
        name=kind+'.glb'
        src,buf,arr=unpack(a/name)
        dst,data,get=unpack(c/name)
        assert src['animations']==dst['animations'] and src['skins']==dst['skins'] and src['nodes']==dst['nodes']
        for anim in src['animations']:
            for channel in anim['samplers']:
                for k in ('input','output'):
                    i=channel[k]
                    assert np.array_equal(get(i),arr(i))
        for skin in src['skins']:
            i=skin['inverseBindMatrices']
            assert np.array_equal(get(i),arr(i))
        prim=src['meshes'][0]['primitives'][0]
        i=prim['indices']
        old,new=arr(i).ravel(),get(i).ravel()
        attrs=prim['attributes']
        for idx in [attrs[k] for k in ['POSITION','WEIGHTS_0','JOINTS_0']]+[t['POSITION'] for t in prim.get('targets',[])]:
            assert np.array_equal(arr(idx)[old],get(idx)[new])
        uv=get(attrs['TEXCOORD_0'])
        assert np.all((uv>=0)&(uv<=1))
        filename=who+'-'+kind+'.bin'
        before=(a/filename).read_bytes()
        after=(c/filename).read_bytes()
        stop=len(old)*4
        assert before[stop:]==after[stop:] and before[3:stop:4]==after[3:stop:4]
        assert before[:stop]!=after[:stop]
        print(who,kind,len(new)//3,'triangles preserved, UV bounds',uv.min(),uv.max())
        copies.extend([(c/name,Path('web/assets')/who/name),(c/filename,Path('web/assets/models')/filename)])
if '--publish' in sys.argv:
    for source,target in copies:
        original=root/'A'/source.parent.name/source.name
        assert target.read_bytes() in (original.read_bytes(),source.read_bytes()),target
    for source,target in copies:shutil.copyfile(source,target)
