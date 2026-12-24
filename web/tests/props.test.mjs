import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localAsciiStaticFrames } from '../src/local-ascii-asset.mjs';

const webRoot=resolve(fileURLToPath(new URL('..',import.meta.url)));
const library=JSON.parse(await readFile(resolve(webRoot,'assets/lowpoly/props.json'),'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const directions=['down','right','up','left'];

test('the scenery library contains thirty-three traceable CC0 props with four rendered views',async()=>{
  assert.equal(library.schemaVersion,1);
  assert.equal(library.reviewStatus,'pending-visual-review');
  assert.deepEqual(Object.keys(library.assets),['tree1','bush2','rock1','well','fence','chest','torch','column','arch','grass-tuft','flower-cluster','mushroom-cluster','old-stump','barrel','crate','bench','signpost','broken-wall','ruined-corner','broken-arch','rubble-pile','plank-bridge','stone-bridge','rope-bridge','broken-bridge','pine-tree','willow-tree','ancient-tree','dead-tree','market-awning','porch-roof','timber-wall','town-gate']);
  const licenses=await Promise.all([
    readFile(resolve(webRoot,'assets/real-assets/quaternius-scenery/License.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-ground/LICENSE.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-town/LICENSE.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-ruins/LICENSE.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-bridges/LICENSE.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-trees/LICENSE.txt'),'utf8'),
    readFile(resolve(webRoot,'assets/real-assets/vaeloria-buildings/LICENSE.txt'),'utf8'),
  ]);
  assert.ok(licenses.every(license=>/CC0 1\.0/.test(license)));
  for(const [id,asset] of Object.entries(library.assets)){
    const source=await readFile(resolve(webRoot,asset.source));
    assert.equal(hash(source),asset.sourceSha256,id);
    const report=JSON.parse(await readFile(resolve(webRoot,asset.renderDir,'report.json'),'utf8'));
    assert.equal(report.format,'vaeloria-static-prop-v1',id);
    assert.equal(report.sourceSha256,asset.sourceSha256,id);
    assert.equal(report.outputs.length,4,id);
    assert.deepEqual(report.frameSize,[640,640],id);
    assert.equal(report.camera.rebuildShadedMaterials,true,id);
    // Rendered lit, not emissive: at 0.25 emission every facet of a moonlit
    // canopy arrived in the top of the range and the ASCII had nothing left
    // to describe.
    assert.equal(report.camera.materialEmission,0.03,id);
    assert.equal(report.camera.exposure,-0.9,id);
    assert.equal(report.directionOffset,0,id);
    for(const direction of directions){
      const output=report.outputs.find(item=>item.direction===direction);
      assert.ok(output?.file===`${direction}.png`);
      assert.match(output.sha256,/^[a-f0-9]{64}$/);
    }
    const ascii=JSON.parse(await readFile(resolve(webRoot,asset.asciiManifest),'utf8'));
    assert.equal(ascii.frames.length,4,id);
    // Each model now declares the glyph grid its own size earns: a barrel is
    // not described by the same number of marks as a town gate, and forcing
    // them to agree is what made every small prop a smudge of sub-pixel marks.
    const {width,height}=ascii.settings;
    assert.ok(Number.isInteger(width)&&width>=6&&width<=128,id);
    assert.ok(Number.isInteger(height)&&height>=4&&height<=96,id);
    assert.deepEqual(ascii.frames.map(frame=>[frame.width,frame.height]),
      ascii.frames.map(()=>[width,height]),id);
    assert.ok(ascii.settings.tiles>0,id);
    assert.deepEqual(ascii.frames.map(frame=>frame.name).sort(),directions.map(direction=>`${direction}.png`).sort(),id);
    const frames=localAsciiStaticFrames(ascii);
    assert.deepEqual(Object.keys(frames),directions);
    assert.equal(new Set(Object.values(frames).map(frame=>frame.anchor.y)).size,1,id);
    assert.ok(Object.values(frames).every(frame=>frame.glyphs.every(code=>code>=32&&code<=126)),id);
  }
});

test('the scenery review builder keeps raster sources separate from published game data',async()=>{
  const source=await readFile(resolve(webRoot,'tools/lowpoly/build_prop_library.mjs'),'utf8');
  assert.match(source,/localAsciiStaticFrames/);
  assert.match(source,/report\.outputs\?\.length !== 4/);
  assert.match(source,/manifest\.frames\?\.length !== 4/);
  assert.match(source,/pending-visual-review/);
  assert.match(source,/sources rasterisees separees/i);
});
