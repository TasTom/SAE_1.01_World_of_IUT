import test from 'node:test';
import assert from 'node:assert/strict';
import {heroGrid,heroFont,inkGroup,letters} from '../src/gfx/hero-ascii.mjs';
test('Hair strokes have mirrored diagonals and an upright strand at both scales',()=>{
  const {data,width}=heroFont();
  assert.equal(letters[2].slice(2,5),'/\\|');
  for(const [row,w,h] of [[2,3,5],[8,5,7]]){
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const start=(row*8+y)*width;
      assert.equal(data[start+12+x],data[start+18+w-1-x]);
    }
  }
});
test('Player ink is a printable ASCII font with visible negative space at both scales',()=>{
  const {width,height,data}=heroFont();
  assert.equal(data.length,width*height);
  assert.equal(letters.length,6);
  for(const [row,ramp] of letters.entries()){
    assert.match(ramp,/^[!-~]{12}$/);
    for(let i=0;i<12;i++)for(const large of [false,true]){
      let ink=0;
      const w=large?5:3,h=large?7:5;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const value=data[((row+(large?6:0))*8+y)*width+i*6+x];
        assert.ok(value===0||value===255);
        ink+=value/255;
      }
      assert.ok(ink>0&&ink<w*h,ramp[i]);
    }
  }
});
test('No sub-character rendering on the map or the high resolution wardrobe preview',()=>{
  for(const zoom of [.0007,.002,.0065,.015,.024])for(const [w,h] of [[3,5],[4,6],[6,10]]){
    const [x,y]=heroGrid(w,h,zoom);
    assert.ok(x>=3&&y>=5&&Number.isInteger(x)&&Number.isInteger(y));
  }
  assert.deepEqual(heroGrid(3,5,.02),[3,5]);
  assert.ok(heroGrid(3,5,.001)[0]>=5);
});
test('Materials are stable on the player, never assigned to town or dialogue meshes',()=>{
  const group=(layer,kind='human')=>inkGroup({balanced:true,kind,layer});
  assert.equal(inkGroup({kind:'human',layer:'eyes'}),0);
  assert.equal(inkGroup({kind:'static'}),0);
  assert.equal(group('eyes'),group('neck'));
  assert.equal(group('boots'),group('belt'));
  assert.notEqual(group('hair'),group('eyes'));
  assert.notEqual(group('shirt'),group('boots'));
  assert.notEqual(group('shirt'),group('gear','gear'));
});
