import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { convertedMapFrame } from '../src/converted-map-art.mjs';
import { alignSpriteFrames } from '../src/sprite-anchors.mjs';

for (const file of ['traveler-lowpoly-20261031.json', 'traveler-proportions-20261031.json']) {
test(`the unapproved candidate ${file} preserves four ASCII sheets and stable anchors`, async () => {
  const candidate = JSON.parse(await readFile(new URL(`../assets/ascii/candidates/${file}`, import.meta.url), 'utf8'));
  assert.equal(candidate.format, 'vaeloria-ascii-actor-candidate-v1');
  assert.equal(candidate.approval, 'pending');
  assert.equal(candidate.selectedForGame, false);
  assert.equal(candidate.provenance.conversion.provider, 'https://imagetoascii.app/');
  assert.deepEqual(candidate.colorAdjustment, { gamma: 0.45, paletteStep: 17 });
  assert.deepEqual(Object.keys(candidate.poses), ['down', 'right', 'up', 'left']);
  const sourceHashes = new Set();
  for (const [direction, poses] of Object.entries(candidate.poses)) {
    const proof = candidate.provenance.directions[direction];
    assert.match(proof.sourceSha256, /^[0-9a-f]{64}$/);
    assert.match(proof.htmlSha256, /^[0-9a-f]{64}$/);
    sourceHashes.add(proof.sourceSha256);
    assert.equal(poses.length, 3);
    assert.equal(new Set(poses.map(pose => pose.lines.join('\n'))).size, 3);
    for (const [index, pose] of poses.entries()) {
      assert.deepEqual([pose.width, pose.height], [80, 27]);
      assert.deepEqual(pose.sourceRect, { x: 80 * index, y: 0, width: 80, height: 27 });
      assert.equal(pose.lines.length, 27);
      assert.equal(pose.colors.length, 27);
      assert.ok(pose.lines.every(line => line.length === 80 && /^[\x20-\x7e]+$/.test(line)));
      assert.ok(pose.palette.every(color => /^#[0-9a-f]{6}$/i.test(color)));
      assert.ok(pose.colors.every(row => row.length === 80 && row.every(ink => Number.isInteger(ink) && ink >= 0 && ink < pose.palette.length)));
      assert.ok(pose.lines.some(line => line.trim()), `${direction}/${index} contains a silhouette`);
    }
    const aligned = alignSpriteFrames(poses.map(convertedMapFrame));
    assert.equal(new Set(aligned.map(frame => frame.anchor.y)).size, 1);
    assert.ok(aligned.every(frame => frame.anchor.x === 40));
  }
  assert.equal(sourceHashes.size, 4);
});
}

test('the pose candidate contains twelve separate genuine exports with stable anchors', async () => {
  const candidate = JSON.parse(await readFile(
    new URL('../assets/ascii/candidates/traveler-poses-20261031.json', import.meta.url), 'utf8'));
  assert.equal(candidate.format, 'vaeloria-ascii-actor-candidate-v1');
  assert.equal(candidate.approval, 'pending');
  assert.equal(candidate.selectedForGame, false);
  assert.equal(candidate.scale, .28);
  assert.equal(candidate.provenance.conversion.provider, 'https://imagetoascii.app/');
  assert.deepEqual(candidate.provenance.conversion,
    { provider: 'https://imagetoascii.app/', detail: 60, charset: 'Dense', invert: false, color: true, width: 60, height: 40 });
  assert.equal(candidate.provenance.sourceVisualReview, 'approved-by-user-2026-10-31');
  assert.equal(candidate.provenance.convertedVisualReview, 'pending');
  assert.equal(candidate.provenance.approvedForGame, false);
  assert.deepEqual(Object.keys(candidate.poses), ['down', 'right', 'up', 'left']);
  const allArts = new Set(), allSources = new Set(), allExports = new Set();
  for (const [direction, poses] of Object.entries(candidate.poses)) {
    const proof = candidate.provenance.directions[direction];
    assert.equal(proof.poses.length, 3);
    assert.deepEqual([proof.frameWidth, proof.frameHeight], [60, 40]);
    assert.equal(poses.length, 3);
    for (const [index, pose] of poses.entries()) {
      assert.deepEqual([pose.width, pose.height], [60, 40]);
      assert.deepEqual(pose.sourceRect, { x: 0, y: 0, width: 60, height: 40 });
      assert.equal(pose.lines.length, 40);
      assert.equal(pose.colors.length, 40);
      assert.ok(pose.lines.every(line => line.length === 60 && /^[\x20-\x7e]+$/.test(line)));
      assert.ok(pose.palette.every(color => /^#[0-9a-f]{6}$/i.test(color)));
      assert.ok(pose.colors.every(row => row.length === 60 &&
        row.every(ink => Number.isInteger(ink) && ink >= 0 && ink < pose.palette.length)));
      assert.ok(pose.lines.some(line => line.trim()), `${direction}/${index} contains a silhouette`);
      const sourceProof = proof.poses[index];
      assert.match(sourceProof.sourceSha256, /^[0-9a-f]{64}$/);
      assert.match(sourceProof.htmlSha256, /^[0-9a-f]{64}$/);
      allArts.add(pose.lines.join('\n'));
      allSources.add(sourceProof.sourceSha256);
      allExports.add(sourceProof.htmlSha256);
    }
    const aligned = alignSpriteFrames(poses.map(convertedMapFrame));
    assert.equal(new Set(aligned.map(frame => frame.anchor.y)).size, 1);
    assert.ok(aligned.every(frame => frame.anchor.x === 30));
  }
  assert.equal(allArts.size, 12);
  assert.equal(allSources.size, 12);
  assert.equal(allExports.size, 12);
});

test('the real Kenney candidate preserves nine-frame directional grids and its CC0 provenance', async () => {
  const candidate = JSON.parse(await readFile(
    new URL('../assets/ascii/candidates/traveler-kenney-20261031.json', import.meta.url), 'utf8'));
  assert.equal(candidate.format, 'vaeloria-ascii-actor-candidate-v1');
  assert.equal(candidate.approval, 'rejected-by-user-2026-10-31');
  assert.equal(candidate.selectedForGame, false);
  assert.equal(candidate.scale, .28);
  assert.equal(candidate.provenance.conversion.provider, 'https://imagetoascii.app/');
  assert.deepEqual(candidate.provenance.conversion,
    { provider: 'https://imagetoascii.app/', detail: 180, charset: 'Dense',
      invert: false, color: true, width: 180, height: 120, columns: 3, rows: 3 });
  const sourceAsset = candidate.provenance.sourceAsset;
  assert.equal(sourceAsset.pack, 'Blocky Characters 2.0');
  assert.equal(sourceAsset.author, 'Kenney');
  assert.equal(sourceAsset.character, 'character-a');
  assert.equal(sourceAsset.license, 'CC0 1.0');
  assert.equal(sourceAsset.sourceUrl, 'https://kenney.nl/assets/blocky-characters');
  assert.equal(sourceAsset.glb, 'Models/GLB format/character-a.glb');
  assert.match(sourceAsset.glbSha256, /^[0-9a-f]{64}$/);
  assert.equal(sourceAsset.blenderReport, 'report.json');
  assert.equal(candidate.provenance.sourceVisualReview, 'rejected-by-user-2026-10-31');
  assert.equal(candidate.provenance.convertedVisualReview, 'rejected');
  assert.equal(candidate.provenance.approvedForGame, false);
  assert.deepEqual(Object.keys(candidate.poses), ['down', 'right', 'up', 'left']);
  const allHashes = new Set();
  for (const [direction, poses] of Object.entries(candidate.poses)) {
    const proof = candidate.provenance.directions[direction];
    assert.equal(poses.length, 9);
    assert.equal(proof.frames.length, 9);
    assert.match(proof.sourceSha256, /^[0-9a-f]{64}$/);
    assert.match(proof.htmlSha256, /^[0-9a-f]{64}$/);
    assert.equal(new Set(poses.map(pose => pose.lines.join('\n'))).size >= 8, true);
    for (const [index, pose] of poses.entries()) {
      assert.deepEqual([pose.width, pose.height], [60, 40]);
      assert.deepEqual(pose.sourceRect, { x: (index % 3) * 60, y: Math.floor(index / 3) * 40, width: 60, height: 40 });
      assert.equal(pose.lines.length, 40);
      assert.equal(pose.colors.length, 40);
      assert.ok(pose.lines.every(line => line.length === 60 && /^[\x20-\x7e]+$/.test(line)));
      assert.ok(pose.palette.every(color => /^#[0-9a-f]{6}$/i.test(color)));
      assert.ok(pose.colors.every(row => row.length === 60 &&
        row.every(ink => Number.isInteger(ink) && ink >= 0 && ink < pose.palette.length)));
      assert.match(proof.frames[index].sourceFrame, new RegExp(`${direction}-`));
      allHashes.add(proof.frames[index].glyphSha256);
    }
    const aligned = alignSpriteFrames(poses.map(convertedMapFrame));
    assert.equal(new Set(aligned.map(frame => frame.anchor.y)).size, 1);
    assert.ok(aligned.every(frame => frame.anchor.x === 30));
  }
  assert.ok(allHashes.size >= 32);
});

test('the Quaternius humanoid candidate preserves nine distinct frames and its CC0 provenance', async () => {
  const candidate = JSON.parse(await readFile(
    new URL('../assets/ascii/candidates/traveler-quaternius-20261031.json', import.meta.url), 'utf8'));
  assert.equal(candidate.format, 'vaeloria-ascii-actor-candidate-v1');
  assert.equal(candidate.approval, 'superseded-by-outfit-20261031');
  assert.equal(candidate.selectedForGame, false);
  assert.equal(candidate.scale, .28);
  assert.deepEqual(candidate.provenance.conversion,
    { provider: 'https://imagetoascii.app/', detail: 180, charset: 'Dense',
      invert: false, color: true, width: 180, height: 120, columns: 3, rows: 3 });
  const sourceAsset = candidate.provenance.sourceAsset;
  assert.equal(sourceAsset.pack, 'RPG Character Pack');
  assert.equal(sourceAsset.author, 'Quaternius');
  assert.equal(sourceAsset.character, 'Human Armature');
  assert.equal(sourceAsset.license, 'CC0 1.0');
  assert.equal(sourceAsset.sourceUrl, 'https://quaternius.com/packs/rpgcharacters.html');
  assert.equal(sourceAsset.glb, 'Animated Human.fbx');
  assert.equal(sourceAsset.texture, 'ClothedLightSkin.png');
  assert.match(sourceAsset.glbSha256, /^[0-9a-f]{64}$/);
  assert.match(sourceAsset.textureSha256, /^[0-9a-f]{64}$/);
  assert.equal(candidate.provenance.sourceVisualReview, 'superseded');
  assert.equal(candidate.provenance.convertedVisualReview, 'superseded');
  assert.equal(candidate.provenance.approvedForGame, false);
  const allHashes = new Set();
  for (const [direction, poses] of Object.entries(candidate.poses)) {
    assert.equal(poses.length, 9);
    assert.equal(new Set(poses.map(pose => pose.lines.join('\n'))).size, 9);
    const proof = candidate.provenance.directions[direction];
    for (const [index, pose] of poses.entries()) {
      assert.deepEqual([pose.width, pose.height], [60, 40]);
      assert.deepEqual(pose.sourceRect, { x: (index % 3) * 60, y: Math.floor(index / 3) * 40, width: 60, height: 40 });
      assert.equal(pose.lines.length, 40);
      assert.equal(pose.colors.length, 40);
      assert.ok(pose.lines.every(line => line.length === 60 && /^[\x20-\x7e]+$/.test(line)));
      assert.ok(pose.palette.every(color => /^#[0-9a-f]{6}$/i.test(color)));
      assert.ok(pose.colors.every(row => row.length === 60 &&
        row.every(ink => Number.isInteger(ink) && ink >= 0 && ink < pose.palette.length)));
      allHashes.add(proof.frames[index].glyphSha256);
    }
    const aligned = alignSpriteFrames(poses.map(convertedMapFrame));
    assert.equal(new Set(aligned.map(frame => frame.anchor.y)).size, 1);
    assert.ok(aligned.every(frame => frame.anchor.x === 30));
  }
  assert.equal(allHashes.size, 36);
});

test('the Quaternius hood-and-cape candidate records its 3D outfit and corrected direction', async () => {
  const candidate = JSON.parse(await readFile(
    new URL('../assets/ascii/candidates/traveler-quaternius-outfit-20261031.json', import.meta.url), 'utf8'));
  assert.equal(candidate.format, 'vaeloria-ascii-actor-candidate-v1');
  assert.equal(candidate.approval, 'pending');
  assert.equal(candidate.selectedForGame, false);
  assert.equal(candidate.provenance.sourceAsset.outfit.type, 'procedural-hood-cape');
  assert.equal(candidate.provenance.sourceAsset.outfit.attachments.hood, 'Head');
  assert.equal(candidate.provenance.sourceAsset.outfit.attachments.cape, 'Spine2');
  assert.equal(candidate.provenance.rendering.directionOffset, 270);
  assert.equal(candidate.provenance.rendering.outfit, 'quaternius-traveler');
  assert.equal(candidate.provenance.rendering.directions.down, 270);
  assert.equal(candidate.provenance.rendering.directions.right, 0);
  assert.deepEqual(candidate.provenance.conversion,
    { provider: 'https://imagetoascii.app/', detail: 180, charset: 'Dense',
      invert: false, color: true, width: 180, height: 120, columns: 3, rows: 3 });
  for (const [direction, poses] of Object.entries(candidate.poses)) {
    assert.equal(poses.length, 9);
    assert.equal(new Set(poses.map(pose => pose.lines.join('\n'))).size, 9);
    const aligned = alignSpriteFrames(poses.map(convertedMapFrame));
    assert.equal(new Set(aligned.map(frame => frame.anchor.y)).size, 1);
    assert.ok(aligned.every(frame => frame.anchor.x === 30));
    for (const pose of poses) {
      assert.deepEqual([pose.width, pose.height], [60, 40]);
      assert.equal(pose.lines.length, 40);
      assert.equal(pose.colors.length, 40);
      assert.ok(pose.lines.every(line => line.length === 60 && /^[\x20-\x7e]+$/.test(line)));
    }
  }
});
