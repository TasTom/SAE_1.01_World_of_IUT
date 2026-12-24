import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

test('the tracked Kenney source model matches the recorded CC0 candidate provenance', async () => {
  const [model, license, candidateText] = await Promise.all([
    readFile(new URL('../assets/real-assets/kenney-blocky-characters/character-a.glb', import.meta.url)),
    readFile(new URL('../assets/real-assets/kenney-blocky-characters/License.txt', import.meta.url), 'utf8'),
    readFile(new URL('../assets/ascii/candidates/traveler-kenney-20261031.json', import.meta.url), 'utf8'),
  ]);
  const candidate = JSON.parse(candidateText);
  const hash = createHash('sha256').update(model).digest('hex');
  assert.equal(hash, candidate.provenance.sourceAsset.glbSha256);
  assert.match(license, /License: \(Creative Commons Zero, CC0\)/);
  assert.match(license, /Kenney \(www\.kenney\.nl\)/);
  assert.equal(candidate.provenance.sourceAsset.pack, 'Blocky Characters 2.0');
  assert.equal(candidate.provenance.sourceAsset.character, 'character-a');
});

test('the tracked Quaternius humanoid and texture match their CC0 candidate provenance', async () => {
  const [model, texture, license, candidateText] = await Promise.all([
    readFile(new URL('../assets/real-assets/quaternius-rpg-characters/Animated Human.fbx', import.meta.url)),
    readFile(new URL('../assets/real-assets/quaternius-rpg-characters/ClothedLightSkin.png', import.meta.url)),
    readFile(new URL('../assets/real-assets/quaternius-rpg-characters/License.txt', import.meta.url), 'utf8'),
    readFile(new URL('../assets/ascii/candidates/traveler-quaternius-20261031.json', import.meta.url), 'utf8'),
  ]);
  const candidate = JSON.parse(candidateText);
  const source = candidate.provenance.sourceAsset;
  assert.equal(createHash('sha256').update(model).digest('hex'), source.glbSha256);
  assert.equal(createHash('sha256').update(texture).digest('hex'), source.textureSha256);
  assert.match(license, /License:\s+CC0 1\.0 Universal/);
  assert.match(license, /LowPoly Models by @Quaternius/);
  assert.equal(source.pack, 'RPG Character Pack');
  assert.equal(source.character, 'Human Armature');
});
