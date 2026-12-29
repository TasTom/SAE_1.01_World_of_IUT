import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const who of ['lys','orren'])for(const kind of ['body','head']){
  test(who+' '+kind+' has separate skinned layers and moving eyes',()=>{
    const file=readFileSync(new URL('../assets/'+who+'/'+kind+'.glb',import.meta.url));
    const j=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)));
    const names=new Set(j.nodes.filter(n=>n.mesh!=null).map(n=>n.name));
    for(const name of ['Anatomy','Face','Hair','Garment','Ocular.L','Ocular.R','Lids']){
      assert.ok(names.has(name),name);
    }
    for(const node of j.nodes.filter(n=>n.mesh!=null)){
      const m=j.meshes[node.mesh],a=m.primitives[0].attributes;
      assert.equal(node.skin,0);
      for(const key of ['JOINTS_0','WEIGHTS_0','TEXCOORD_0','NORMAL'])assert.equal(j.accessors[a[key]].count,j.accessors[a.POSITION].count);
      if(kind==='head' && node.name==='Lids'){
        assert.ok(m.extras.targetNames.includes('Blink'));
        assert.ok(j.animations.every(anim=>anim.channels.some(ch=>ch.target.node===j.nodes.indexOf(node)&&ch.target.path==='weights')));
      }
    }
    const meta=JSON.parse(readFileSync(new URL('../assets/models/'+who+'.json',import.meta.url)))[who+'-'+kind];
    assert.equal(meta.layers.reduce((n,l)=>n+l.count,0),meta.vertices);
    assert.ok(meta.layers.some(l=>l.name==='Ocular.R' && l.count>100));
  });
}
