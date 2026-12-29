"""Regression gate on actual delivery GLBs. No Blender session required."""
import sys,struct,json
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
root=Path('output/playwright/clairval-continu')
def inspect(path):
    raw=path.read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        dtype={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        n={'VEC4':4,'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
        assert not v.get('byteStride')
        return np.frombuffer(raw,dtype,n*a['count'],28+size+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    def cross(t):
        a,b,c=t.transpose(1,0,2)
        return np.linalg.norm(np.cross(b-a,c-a),axis=1)
    degenerate=stretched=collapsed=overlaps=total=0
    occupancy=np.zeros((2048,2048),np.uint16)
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            a=prim['attributes']
            p=read(a['POSITION']);uv=read(a['TEXCOORD_0']);f=read(prim['indices']).reshape(-1,3)
            assert np.isfinite(p).all() and np.isfinite(uv).all()
            assert uv.min()>=0 and uv.max()<=1
            assert np.allclose(read(a['WEIGHTS_0']).sum(1),1,atol=1e-5)
            t=uv[f].astype('f8');u=t[:,1]-t[:,0];v=t[:,2]-t[:,0]
            det=u[:,0]*v[:,1]-u[:,1]*v[:,0]
            bad=(abs(det)<1e-10).sum()
            tiny=(cross(p[f])<1e-9).sum()
            long=(np.ptp(t,axis=1).max(1)>.16).sum()
            total+=len(f);collapsed+=int(bad);degenerate+=int(tiny);stretched+=int(long)
            # Pixel centres strictly inside a triangle, excluding shared edges.
            t*=2048
            lo=np.floor(t.min(1)).astype(int);hi=np.ceil(t.max(1)).astype(int)
            wh=hi-lo;area=wh.prod(1)
            for k in range(23):
                ids=np.flatnonzero((area>=2**k)&(area<2**(k+1))&(abs(det)>1e-10))
                chunk=max(1,200000//(2**(k+1)))
                for off in range(0,len(ids),chunk):
                    ii=ids[off:off+chunk];m=np.arange(area[ii].max())[None,:]
                    x=lo[ii,0,None]+m%wh[ii,0,None];y=lo[ii,1,None]+m//wh[ii,0,None]
                    dx=(x+.5-t[ii,0,0,None])/2048;dy=(y+.5-t[ii,0,1,None])/2048
                    s=(dx*v[ii,1,None]-dy*v[ii,0,None])/det[ii,None]
                    r=(dy*u[ii,0,None]-dx*u[ii,1,None])/det[ii,None]
                    ok=(s>1e-6)&(r>1e-6)&(s+r<.999999)&(m<area[ii,None])
                    np.add.at(occupancy,(y[ok],x[ok]),1)
            print(mesh['name'],len(f),'flatUV',bad,'longUV',long,'flat3D',tiny)
    report=dict(triangles=total,flatUV=collapsed,longUV=stretched,flat3D=degenerate,
                overlapPixels=int((occupancy>1).sum()),paintedPixels=int((occupancy>0).sum()),
                clips=len(doc['animations']),bones=len(doc['skins'][0]['joints']))
    print(path.name,report,flush=True)
    return report
if __name__=='__main__':
    for key in ('Aurel','Elane'):
        directory=root/key/sys.argv[1]
        report=inspect(directory/('Kavok-'+key+'-12.glb'))
        (directory/'quality.json').write_text(json.dumps(report,indent=2))
        if '--check' in sys.argv:
            assert report['flatUV']==report['longUV']==report['flat3D']==report['overlapPixels']==0
            assert report['clips']==12 and report['bones']==15
