import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot=resolve(fileURLToPath(new URL('..',import.meta.url)));
const library=JSON.parse(await readFile(resolve(webRoot,'assets/lowpoly/models.json'),'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const directions=['down','right','up','left'];

test('the Quaternius creature library keeps traceable CC0 sources and complete animations',async()=>{
  assert.equal(library.schemaVersion,1);
  assert.equal(library.reviewStatus,'pending-visual-review');
  assert.deepEqual(Object.keys(library.models),['wolf','bat','skeleton','dragon']);
  for(const [id,model] of Object.entries(library.models)){
    const source=await readFile(resolve(webRoot,model.source));
    assert.equal(hash(source),model.sourceSha256,id);
    const license=await readFile(resolve(webRoot,dirname(model.source),'License.txt'),'utf8');
    assert.match(license,/CC0 1\.0/,id);
    const report=JSON.parse(await readFile(resolve(webRoot,model.renderDir,'report.json'),'utf8'));
    assert.equal(report.sourceSha256,model.sourceSha256,id);
    assert.equal(report.character,model.character,id);
    assert.equal(report.directionOffset,model.directionOffset,id);
    assert.equal(report.camera.autoFrame,true,id);
    assert.equal(report.camera.materialGamma??1,model.materialTransform.gamma,id);
    assert.equal(report.camera.materialEmission??0,model.materialTransform.emission,id);
    assert.equal(report.camera.flatMaterials??false,model.materialTransform.flat,id);
    assert.equal(report.camera.materialTheme??'none',model.materialTransform.theme,id);
    assert.equal(report.camera.rebuildShadedMaterials??false,model.materialTransform.rebuildShaded,id);
    assert.equal(report.outputs.length,36,id);
    assert.equal(report.previewOnly,false,id);
    assert.equal(report.idleAction.split('|').at(-1),model.actions.idle,id);
    assert.equal(report.walkAction.split('|').at(-1),model.actions.move,id);
    const ascii=JSON.parse(await readFile(resolve(webRoot,model.asciiManifest),'utf8'));
    assert.equal(ascii.frames.length,36,id);
    assert.deepEqual([ascii.settings.width,ascii.settings.height],[90,60],id);
    assert.equal(ascii.settings.directional,true,id);
    assert.equal(ascii.visualReview,'pending',id);
    const mapAscii=JSON.parse(await readFile(resolve(webRoot,model.asciiMapManifest),'utf8'));
    assert.equal(mapAscii.frames.length,36,id);
    assert.deepEqual([mapAscii.settings.width,mapAscii.settings.height],[60,40],id);
    assert.equal(mapAscii.settings.directional,true,id);
    for(const direction of directions){
      const names=ascii.frames.filter(frame=>frame.name.startsWith(direction+'-')).map(frame=>frame.name);
      assert.equal(names.length,9,`${id}/${direction}`);
      assert.equal(new Set(names).size,9,`${id}/${direction}`);
    }
  }
});

test('the creature review builder records exact source, render and ASCII paths',async()=>{
  const source=await readFile(resolve(webRoot,'tools/lowpoly/build_model_library_review.mjs'),'utf8');
  assert.match(source,/createHash\('sha256'\)/);
  assert.match(source,/report\.outputs\?\.length !== 36/);
  assert.match(source,/ascii\.frames\?\.length !== 36/);
  assert.match(source,/localAsciiFrames/);
  assert.match(source,/drawActor/);
  assert.match(source,/les sprites actuels du jeu restent inchanges/i);
});
