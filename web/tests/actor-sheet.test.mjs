import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { splitActorSheet } from '../tools/actor-sheet.mjs';

test('pose extraction preserves cell boundaries and RGB and rejects another source',()=>{
  const png=Buffer.from('source fixture');
  const raw={provider:'https://imagetoascii.app/',sourceSha256:createHash('sha256').update(png).digest('hex'),width:6,height:2,lines:[' @#%+=','./<>* '],colors:[['#000000','#f0e1d2','#456789','#123456','#abcdef','#aaaaaa'],['#001122','#ff8000','#987654','#334455','#005599','#000000']]};
  const poses=splitActorSheet(raw,png);
  assert.equal(poses.length,3);
  for(let y=0;y<raw.height;y++)assert.equal(poses.map(p=>p.lines[y]).join(''),raw.lines[y],'Splitting never redraws or moves glyphs');
  for(let step=0;step<3;step++){
    const p=poses[step];assert.deepEqual([p.width,p.height],[2,2]);
    const unchanged=splitActorSheet(raw,png,{gamma:1,paletteStep:1})[step];
    for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++)assert.equal(unchanged.palette[unchanged.colors[y][x]],raw.colors[y][x+step*2],'RGB cells keep their own position');
  }
  assert.throws(()=>splitActorSheet(raw,Buffer.from('different source')),/incoherents/);
  assert.throws(()=>splitActorSheet({...raw,colors:[[]]},png),/invalide/);
});
