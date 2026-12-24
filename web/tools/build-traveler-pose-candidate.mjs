import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Pack twelve independent, genuine Image to ASCII exports into the existing
// candidate format. The source PNGs and exported HTML are never redrawn.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaults = {
  input: resolve(root, 'artifacts/traveler-poses-experiment-20261031'),
  output: resolve(root, 'assets/ascii/candidates/traveler-poses-20261031.json'),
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
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const poseNames = ['idle-clean', 'walk-left', 'walk-right'];
const directions = ['down', 'right', 'up', 'left'];
const conversion = {
  provider: 'https://imagetoascii.app/', detail: 60, charset: 'Dense',
  invert: false, color: true, width: 60, height: 40,
};

function correctColor(color, gamma, paletteStep) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`Couleur invalide : ${color}`);
  return '#' + [1, 3, 5].map(offset =>
    Math.min(255, Math.round((255 * (parseInt(color.slice(offset, offset + 2), 16) / 255) ** gamma) / paletteStep) * paletteStep)
      .toString(16).padStart(2, '0')).join('');
}

function pack(raw, gamma = .45, paletteStep = 17) {
  if (raw.provider !== conversion.provider || raw.width !== 60 || raw.height !== 40 ||
      raw.lines?.length !== 40 || raw.colors?.length !== 40 ||
      raw.lines.some(line => line.length !== 60 || /[^\x20-\x7e]/.test(line)) ||
      raw.colors.some(row => row.length !== 60 || row.some(color => !/^#[0-9a-f]{6}$/i.test(color)))) {
    throw new Error('Export Image to ASCII invalide ou dimensions inattendues.');
  }
  const palette = [], indices = new Map();
  const colors = raw.colors.map(row => row.map(color => {
    const corrected = correctColor(color, gamma, paletteStep);
    if (!indices.has(corrected)) {
      indices.set(corrected, palette.length);
      palette.push(corrected);
    }
    return indices.get(corrected);
  }));
  return { width: 60, height: 40, lines: raw.lines, palette, colors, sourceRect: { x: 0, y: 0, width: 60, height: 40 } };
}

const poses = {}, provenanceDirections = {};
const sourceHashes = new Set(), exportedHashes = new Set();
for (const direction of directions) {
  poses[direction] = [];
  const proofs = [], sourceBytes = [], htmlBytes = [];
  for (const poseName of poseNames) {
    const stem = `${poseName}-${direction}`;
    const [source, html, raw] = await Promise.all([
      readFile(resolve(input, `${stem}.png`)),
      readFile(resolve(input, 'website', `${stem}.html`)),
      readFile(resolve(input, 'website', `${stem}.json`), 'utf8').then(JSON.parse),
    ]);
    if (raw.sourceSha256 !== hash(source)) throw new Error(`La source de ${stem} ne correspond pas a son export.`);
    poses[direction].push(pack(raw));
    const proof = { pose: poseName, sourceFile: `${stem}.png`, exportFile: `${stem}.html`, sourceSha256: hash(source), htmlSha256: hash(html) };
    proofs.push(proof);
    sourceHashes.add(proof.sourceSha256);
    exportedHashes.add(proof.htmlSha256);
    sourceBytes.push(source);
    htmlBytes.push(html);
  }
  if (new Set(poses[direction].map(frame => frame.lines.join('\n'))).size !== 3) {
    throw new Error(`Les trois poses de ${direction} doivent etre distinctes.`);
  }
  provenanceDirections[direction] = {
    sourceSha256: hash(Buffer.concat(sourceBytes)),
    htmlSha256: hash(Buffer.concat(htmlBytes)),
    frameWidth: 60,
    frameHeight: 40,
    poses: proofs,
  };
}
if (sourceHashes.size !== 12 || exportedHashes.size !== 12) throw new Error('Les douze sources et exports doivent etre distincts.');

const candidate = {
  format: 'vaeloria-ascii-actor-candidate-v1',
  asset: 'hero',
  approval: 'pending',
  selectedForGame: false,
  scale: .28,
  colorAdjustment: { gamma: .45, paletteStep: 17 },
  provenance: {
    conversion,
    preprocessing: 'Aucune deformation : chacune des douze sources a ete exportee separement sur Image to ASCII, puis conservee sans redessin.',
    sourceVisualReview: 'approved-by-user-2026-10-31',
    convertedVisualReview: 'pending',
    approvedForGame: false,
    directions: provenanceDirections,
  },
  poses,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(candidate) + '\n', 'utf8');
console.log(`Candidat non integre : ${output}`);
