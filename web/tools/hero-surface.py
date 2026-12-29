"""Fit cross-sections to the Pixal point clouds. No colour projection."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter,median_filter,distance_transform_edt
import cv2,json
root=Path('output/playwright/clairval-continu')
for key in ('heroM','heroF'):
    folder=root/key
    raw=np.load(folder/'raw.npz')
    p=raw['p']
    # The shape VAE sometimes emits the six sides of the bounding box.
    p=p[(abs(p)<abs(p).max(0)-[.005,.006,.005]).all(1)]
    mask=cv2.imread(str(root/'mira-3d/input'/(key+'-body-front.png'))).max(2)>20
    yy,xx=np.where(mask)
    x,y,z=p.T
    ix=np.round((x/np.ptp(x)+.5)*np.ptp(xx)+xx.min()).astype(int)
    iy=np.round((.5-y)*np.ptp(yy)+yy.min()).astype(int)
    use=mask[iy,ix]
    x,y,z=p[use].T
    # Upper and lower surfaces by robust, local depth quantile. Preserve both
    # sides instead of using one projection for the front and back of the cape.
    u=np.round(152+x*540).astype(int)
    v=np.round((.5-y)*540).astype(int)
    shape=(541,305)
    bins=v*shape[1]+u
    order=np.lexsort((z,bins))
    keys,start,count=np.unique(bins[order],return_index=True,return_counts=True)
    def surface(q):
        out=np.full(shape,np.nan)
        out.flat[keys]=z[order[start+np.rint((count-1)*q).astype(int)]]
        idx=distance_transform_edt(np.isnan(out),return_distances=False,return_indices=True)
        return gaussian_filter(median_filter(out[tuple(idx)],7),2.2)
    front,back=surface(.88),surface(.12)
    has=np.zeros(shape,bool);has.flat[keys]=True
    area=distance_transform_edt(~has)<3.9
    heights=np.arange(541)/540
    # Anatomical landmarks in normalized sheet space. Separate the arms from
    # the cape, even where Pixal has bridged the two at the cuffs.
    female=key=='heroF'
    guides={
      'skull':[(.025,0,.043),(.065,0,.069),(.127,0,.059),(.164,0,.041),(.181,0,.026)],
      'chest':[(.19,0,.065),(.25,0,.096),(.318,0,.085),(.39,0,.074),(.446,0,.086)],
      'pelvis':[(.392,0,.078),(.466,0,.094),(.56,0,.108),(.642,0,.118)],
      'arm':[(.202,.089,.034),(.264,.113,.042),(.32,.139 if female else .119,.039),(.386,.163 if female else .14,.036)],
      'wrist':[(.372,.157 if female else .137,.037),(.412,.191 if female else .154,.034),(.471,.214 if female else .177,.026)],
      'leg':[(.5,.05,.047),(.62,.06,.043),(.705,.068,.031),(.77,.074,.033),(.833,.084,.035)],
      'boot':[(.809,.08,.045),(.856,.083,.043),(.925,.091,.038),(.967,.1,.052),(.995,.104,.05)],
      'cloak':[(.16,0,.069),(.23,0,.122),(.39,0,.162),(.634,0,.173),(.732,0,.182)]}
    parts={}
    for name,g in guides.items():
        h,c,w=np.array(g).T
        levels=np.linspace(h[0],h[-1],32)
        # Measure both halves. Reject outlying neighbouring components, not
        # folds on the front of the fabric. Store a full 2D surface per zone.
        grid=np.linspace(-1,1,33)[None,:]
        centers=np.interp(levels,h,c)[:,None];radius=np.interp(levels,h,w)[:,None]
        yy=np.rint(levels*540).astype(int)[:,None]
        xx=np.rint(152+540*(centers+radius*grid)).astype(int)
        fields=[]
        for surf in (front,back):
            sample=surf[yy,xx]
            if c.max()>0:sample=(sample+surf[yy,304-xx])/2
            fields.append(gaussian_filter(sample,(.69,.77)))
        parts[name]=np.stack(fields).round(6).tolist()
    print(key,len(p),len(x),np.ptp(front),np.ptp(back))
    (folder/'surface.json').write_text(json.dumps({'zones':parts,'hash':str(raw['sha']),'points':len(x)},separators=(',',':')))
    images=[]
    for depth in (front,-back[:,::-1]):
        a,b=np.gradient(depth*540)
        shade=57+170*(.67+.51*a+.45*b)/np.sqrt(1+a*a+b*b)
        images.append(np.where(area if not images else area[:,::-1],shade.clip(12,255),13))
    cv2.imwrite(str(folder/'surface.png'),np.hstack(images).astype('uint8'))
