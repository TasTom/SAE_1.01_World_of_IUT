"""Acceptance checks on the assembled static GLB, not a preview render."""
from pathlib import Path
import hashlib,json,struct,io
import numpy as np
from PIL import Image
root=Path('output/playwright/clairval-continu')
folder=root/'hero-head-C'
def read(path):
    raw=path.read_bytes()
    n=struct.unpack_from('<I',raw,12)[0]
    assert raw[:4]==b'glTF' and len(raw)==struct.unpack_from('<I',raw,8)[0]
    doc=json.loads(raw[20:20+n])
    def view(i):
        v=doc['bufferViews'][i];start=28+n+v.get('byteOffset',0)
        return raw[start:start+v['byteLength']]
    def get(i):
        a=doc['accessors'][i]
        return np.frombuffer(view(a['bufferView']),{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]).reshape(a['count'],-1)
    return doc,get,[view(i['bufferView']) for i in doc['images']]
src=root/'mira-3d'/'Aurel-pbr-pilot-hd_00001_.glb'
assert hashlib.sha256(src.read_bytes()).hexdigest().upper()=='684762C982F17B47F7C3779F0D5F189CDD11F9C909267FCB90BC9B176F3BD427'
old,original,images=read(src)
doc,get,maps=read(folder/'Voyageur-C.glb')
assert all(a==b for a,b in zip(images,maps)) and len(images)==3
assert len(maps)>=7 and all(Image.open(io.BytesIO(x)).size==(2048,2048) for x in maps[:6])
assert len(doc['meshes'])>=4
report={'bodyMapsUnchanged':True,'meshes':{},'sizes':[Image.open(io.BytesIO(m)).size for m in maps]}
for i,m in enumerate(doc['meshes']):
    prim=m['primitives'][0]
    p=get(prim['attributes']['POSITION']);uv=get(prim['attributes']['TEXCOORD_0'])
    f=get(prim['indices']).reshape(-1,3)
    assert np.isfinite(p).all() and f.max()<len(p) and np.isfinite(uv).all()
    if i==0:
        oldprim=old['meshes'][0]['primitives'][0]
        for attr in ['POSITION','TEXCOORD_0','NORMAL','TANGENT']:
            a=original(oldprim['attributes'][attr]);b=get(prim['attributes'][attr])
            assert np.array_equal(a,b[:len(a)]),attr
        subset=original(oldprim['indices']).reshape(-1,3)
        subset=subset[(a0:=original(oldprim['attributes']['POSITION']))[subset,1].max(1)<.317]
        check=set(map(tuple,f));assert all(tuple(t) in check for t in subset)
    if i==1:assert .477<p[:,1].max()<.505
    report['meshes'][m['name']]=len(f)
print(json.dumps(report))
(folder/'verification.json').write_text(json.dumps(report,indent=2))
