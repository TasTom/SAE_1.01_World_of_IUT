import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaults = {
  input: resolve(root, 'artifacts/real-assets/blocky-characters/traveler-a-20261031'),
  output: resolve(root, 'assets/ascii/candidates/traveler-kenney-20261031.json'),
};
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Valeur absente pour ${name}.`);
  return resolve(args[index + 1]);
};
const input = option('--input', defaults.input);
const output = option('--output', defaults.output);
const metaPath = option('--meta', null);
const directions = ['down', 'right', 'up', 'left'];
const gamma = .45, paletteStep = 17;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function correctColor(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`Couleur invalide : ${color}`);
  return '#' + [1, 3, 5].map(offset =>
    Math.min(255, Math.round((255 * (parseInt(color.slice(offset, offset + 2), 16) / 255) ** gamma) / paletteStep) * paletteStep)
      .toString(16).padStart(2, '0')).join('');
}

function splitGrid(raw) {
  const columns = 3, rows = 3, width = raw.width / columns, height = raw.height / rows;
  if (raw.provider !== 'https://imagetoascii.app/' || raw.width !== 180 || raw.height !== 120 ||
      width !== 60 || height !== 40 || raw.lines?.length !== 120 || raw.colors?.length !== 120 ||
      raw.lines.some(line => line.length !== 180 || /[^\x20-\x7e]/.test(line)) ||
      raw.colors.some(row => row.length !== 180 || row.some(color => !/^#[0-9a-f]{6}$/i.test(color)))) {
    throw new Error('Planche Image to ASCII invalide ou dimensions inattendues.');
  }
  const frames = [];
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const palette = [], indices = new Map(), x = column * width;
    const lines = raw.lines.slice(row * height, (row + 1) * height).map(line => line.slice(x, x + width));
    const colors = raw.colors.slice(row * height, (row + 1) * height).map(source => source.slice(x, x + width).map(color => {
      const corrected = correctColor(color);
      if (!indices.has(corrected)) { indices.set(corrected, palette.length); palette.push(corrected); }
      return indices.get(corrected);
    }));
    frames.push({ width, height, lines, palette, colors, sourceRect: { x, y: row * height, width, height } });
  }
  return frames;
}

const report = JSON.parse(await readFile(resolve(input, 'report.json'), 'utf8'));
const sourceMeta = metaPath ? JSON.parse(await readFile(metaPath, 'utf8')) : {
  pack: 'Blocky Characters 2.0', author: 'Kenney', character: 'character-a',
  license: 'CC0', sourceUrl: 'https://kenney.nl/assets/blocky-characters',
  glb: 'Models/GLB format/character-a.glb', blenderReport: 'report.json',
};
if (report.character !== sourceMeta.character ||
    !String(sourceMeta.license).toLowerCase().startsWith(String(report.license).toLowerCase()) ||
    report.walkFrames?.length !== 8 || report.outputs?.length !== 36) {
  throw new Error('Rapport Blender inattendu.');
}
const poses = {}, provenanceDirections = {};
const allSourceHashes = new Set(), allHtmlHashes = new Set();
for (const direction of directions) {
  const sheetPath = resolve(input, 'sheets', `traveler-${direction}-source.png`);
  const htmlPath = resolve(input, 'website', `${direction}-180.html`);
  const jsonPath = resolve(input, 'website', `${direction}-180.json`);
  const [sheet, html, raw, json] = await Promise.all([
    readFile(sheetPath), readFile(htmlPath), readFile(jsonPath, 'utf8').then(JSON.parse), readFile(jsonPath, 'utf8'),
  ]);
  if (raw.sourceSha256 !== hash(sheet)) throw new Error(`La planche ${direction} ne correspond pas a son export.`);
  const frames = splitGrid(raw);
  if (frames.length !== 9 || new Set(frames.map(frame => frame.lines.join('\n'))).size < 8) {
    throw new Error(`Les neuf poses de ${direction} doivent former un cycle lisible.`);
  }
  poses[direction] = frames;
  const outputs = report.outputs.filter(entry => entry.direction === direction);
  if (outputs.length !== 9) throw new Error(`Neuf rendus attendus pour ${direction}.`);
  provenanceDirections[direction] = {
    sourceSheet: `sheets/traveler-${direction}-source.png`,
    sourceSha256: hash(sheet),
    exportHtml: `website/${direction}-180.html`,
    htmlSha256: hash(html),
    exportJson: `website/${direction}-180.json`,
    exportJsonSha256: hash(Buffer.from(json)),
    frameWidth: 60,
    frameHeight: 40,
    frames: frames.map((frame, index) => ({
      index,
      sourceRect: frame.sourceRect,
      glyphSha256: hash(frame.lines.join('\n')),
      sourceFrame: outputs[index]?.file ?? null,
      action: outputs[index]?.action ?? null,
      sourceAnimationFrame: outputs[index]?.frame ?? null,
    })),
  };
  allSourceHashes.add(hash(sheet));
  allHtmlHashes.add(hash(html));
}
if (allSourceHashes.size !== 4 || allHtmlHashes.size !== 4) throw new Error('Les quatre planches doivent etre distinctes.');

const candidate = {
  format: 'vaeloria-ascii-actor-candidate-v1',
  asset: 'hero',
  approval: 'pending',
  selectedForGame: false,
  scale: .28,
  colorAdjustment: { gamma, paletteStep },
  provenance: {
    conversion: {
      provider: 'https://imagetoascii.app/', detail: 180, charset: 'Dense',
      invert: false, color: true, width: 180, height: 120, columns: 3, rows: 3,
    },
    preprocessing: 'Rendu reel du GLB anime Kenney en quatre directions, neuf frames par direction, puis conversion directe des planches sans redessin.',
    sourceAsset: { ...sourceMeta, glbSha256: report.sourceSha256 },
    sourceVisualReview: 'pending',
    convertedVisualReview: 'pending',
    approvedForGame: false,
    rendering: {
      camera: report.camera,
      directions: report.directions,
      directionOffset: report.directionOffset ?? 0,
      outfit: report.outfit ?? 'none',
      idleAction: report.idleAction,
      walkAction: report.walkAction,
      walkFrames: report.walkFrames,
    },
    directions: provenanceDirections,
  },
  poses,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(candidate) + '\n', 'utf8');
console.log(`Candidat reel non integre : ${output}`);
