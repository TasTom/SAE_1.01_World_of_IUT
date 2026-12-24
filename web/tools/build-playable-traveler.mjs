// Package the approved local traveler silhouettes into one synchronous game asset.
import { readFile, writeFile } from 'node:fs/promises';
import { localAsciiFrames, localAsciiIdleFrames } from '../src/local-ascii-asset.mjs';
import { TRAVELER_APPEARANCES } from '../src/traveler-appearance.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const specifications = [
  {
    id: 'traveler',
    variant: null,
    walk: '../assets/ascii/candidates/traveler-local-detail-90-20261101.json',
    idle: '../assets/ascii/candidates/traveler-local-idle-90-20261101.json',
    walkReport: '../artifacts/real-assets/quaternius/man-fixed-final-20261101/report.json',
    idleReport: '../artifacts/real-assets/quaternius/man-idle-20261101/report.json',
  },
  {
    id: 'scout',
    variant: 'scout',
    walk: '../artifacts/ascii-variant-scout-walk-20261101/manifest.json',
    idle: '../artifacts/ascii-variant-scout-idle-20261101/manifest.json',
    walkReport: '../artifacts/real-assets/quaternius/variant-scout-full-20261101/report.json',
    idleReport: '../artifacts/real-assets/quaternius/variant-scout-idle-20261101/report.json',
  },
  {
    id: 'guard',
    variant: 'guard',
    walk: '../artifacts/ascii-variant-guard-walk-20261101/manifest.json',
    idle: '../artifacts/ascii-variant-guard-idle-20261101/manifest.json',
    walkReport: '../artifacts/real-assets/quaternius/variant-guard-full-20261101/report.json',
    idleReport: '../artifacts/real-assets/quaternius/variant-guard-idle-20261101/report.json',
  },
  {
    id: 'mystic',
    variant: 'mystic',
    walk: '../artifacts/ascii-variant-mystic-walk-20261101/manifest.json',
    idle: '../artifacts/ascii-variant-mystic-idle-20261101/manifest.json',
    walkReport: '../artifacts/real-assets/quaternius/variant-mystic-full-20261101/report.json',
    idleReport: '../artifacts/real-assets/quaternius/variant-mystic-idle-20261101/report.json',
  },
];

const appearanceIds = TRAVELER_APPEARANCES.map(item => item.id);
if (appearanceIds.join(',') !== specifications.map(item => item.id).join(',')) {
  throw new Error('Les apparences déclarées ne correspondent pas aux sources du voyageur.');
}

const settingKeys = [
  'width', 'height', 'background', 'blackCutoff', 'charset', 'dither',
  'lumaGamma', 'colorGamma', 'alphaCutoff', 'sampling',
];
const settingsReference = {};
const packed = {};
const provenance = {
  format: 'vaeloria-traveler-appearances-v1',
  approvedByUser: '2026-11-01',
  defaultAppearance: 'traveler',
  cosmeticOnly: true,
  appearances: {},
};

function validateReportSources(report, manifest, expectedCount) {
  if (report.outputs?.length !== expectedCount) {
    throw new Error(`Rendu incomplet : ${report.outputs?.length || 0} images au lieu de ${expectedCount}.`);
  }
  for (const frame of manifest.frames) {
    const matches = report.outputs.filter(item => item.file === frame.name);
    if (matches.length !== 1 || matches[0].sha256 !== frame.sourceSha256) {
      throw new Error(`Provenance invalide : ${frame.name}`);
    }
  }
}

function packFrames(frames) {
  return frames.map(frame => {
    const bytes = [];
    for (let index = 0; index < frame.glyphs.length; index++) {
      if (frame.glyphs[index] === 32) continue;
      const color = frame.colors[frame.inks[index]];
      bytes.push(
        parseInt(color.slice(1, 3), 16),
        parseInt(color.slice(3, 5), 16),
        parseInt(color.slice(5, 7), 16),
        frame.coverage[index],
      );
    }
    return { rows: frame.rows, rgba: Buffer.from(bytes).toString('base64'), anchor: frame.anchor };
  });
}

for (const specification of specifications) {
  const [walk, idle, walkReport, idleReport] = await Promise.all([
    read(specification.walk),
    read(specification.idle),
    read(specification.walkReport),
    read(specification.idleReport),
  ]);
  const expectedWalk = 36, expectedIdle = 32;
  validateReportSources(walkReport, walk, expectedWalk);
  validateReportSources(idleReport, idle, expectedIdle);
  if (walkReport.previewOnly || idleReport.previewOnly ||
      walkReport.directionOffset !== 0 || idleReport.directionOffset !== 0 ||
      idleReport.idleCycle?.type !== 'balanced-breathing' ||
      idleReport.idleCycle.frames !== 8 || idleReport.idleCycle.durationMs !== 3200) {
    throw new Error(`Rapport de rendu inattendu pour ${specification.id}.`);
  }
  if (specification.variant && (walkReport.variant !== specification.variant || idleReport.variant !== specification.variant)) {
    throw new Error(`Variante inattendue pour ${specification.id}.`);
  }
  if (walkReport.sourceSha256 !== idleReport.sourceSha256) {
    throw new Error(`Sources différentes entre marche et repos pour ${specification.id}.`);
  }
  for (const key of settingKeys) {
    if (!(key in settingsReference)) settingsReference[key] = walk.settings[key];
    if (walk.settings[key] !== settingsReference[key] || idle.settings[key] !== settingsReference[key]) {
      throw new Error(`Réglage de conversion différent pour ${specification.id}: ${key}.`);
    }
  }
  const walkFrames = localAsciiFrames(walk);
  const allFrames = localAsciiIdleFrames(idle, walkFrames);
  for (const direction of ['down', 'right', 'up', 'left']) {
    const frames = allFrames[direction];
    if (frames.length !== 17) throw new Error(`Poses incomplètes pour ${specification.id}/${direction}.`);
    const firstIdle = frames[9];
    if (['lines', 'colors', 'coverage'].some(key => JSON.stringify(firstIdle[key]) !== JSON.stringify(frames[0][key]))) {
      throw new Error(`La première pose de repos diffère de la marche pour ${specification.id}/${direction}.`);
    }
  }
  packed[specification.id] = Object.fromEntries(
    Object.entries(allFrames).map(([direction, frames]) => [direction, packFrames(frames)]),
  );
  provenance.appearances[specification.id] = {
    sourceModelSha256: walkReport.sourceSha256,
    sourcePack: 'RPG Character Pack - Animated Human',
    author: 'Quaternius',
    license: walkReport.license,
    sourceUrl: walkReport.sourceUrl,
    variant: walkReport.variant ?? 'original',
    outfit: walkReport.outfit,
    bodyScale: walkReport.bodyScale,
    directions: walkReport.directions,
    idleCycle: idleReport.idleCycle,
    walkReport: specification.walkReport,
    idleReport: specification.idleReport,
  };
}

const data = JSON.stringify(packed);
const module = `// Generated by web/tools/build-playable-traveler.mjs from user-approved local ASCII assets.
import { DEFAULT_TRAVELER_APPEARANCE } from './traveler-appearance.mjs';
const data=${data};
const cache=new Map();
export const HERO_WALK_POSES=9, HERO_IDLE_START=9, HERO_IDLE_POSES=8, HERO_IDLE_MS=3200;
export function heroIdlePose(time){return HERO_IDLE_START+Math.floor(((Math.max(0,time)%HERO_IDLE_MS)/HERO_IDLE_MS)*HERO_IDLE_POSES);}
export function playableTravelerFrame(facing='down',pose=0,appearance=DEFAULT_TRAVELER_APPEARANCE){
  const variant=Object.hasOwn(data,appearance)?appearance:DEFAULT_TRAVELER_APPEARANCE;
  const direction=Object.hasOwn(data[variant],facing)?facing:'down',frames=data[variant][direction],index=Number.isInteger(pose)&&pose>=0&&pose<frames.length?pose:0,key=variant+':'+direction+':'+index;
  if(cache.has(key))return cache.get(key);
  const raw=frames[index],glyphs=Uint8Array.from([...raw.rows.join('')],c=>c.charCodeAt(0)),inks=new Uint16Array(glyphs.length),coverage=new Uint8Array(glyphs.length),colors=['#000000'],lookup=new Map([['#000000',0]]),bytes=atob(raw.rgba);let j=0;
  for(let i=0;i<glyphs.length;i++){if(glyphs[i]===32)continue;const color='#'+[bytes.charCodeAt(j++),bytes.charCodeAt(j++),bytes.charCodeAt(j++)].map(n=>n.toString(16).padStart(2,'0')).join('');if(!lookup.has(color)){lookup.set(color,colors.length);colors.push(color);}inks[i]=lookup.get(color);coverage[i]=bytes.charCodeAt(j++);}
  if(j!==bytes.length)throw new Error('Donnees du voyageur corrompues');
  const frame={appearance:variant,width:90,height:60,rows:raw.rows,glyphs,inks,colors,coverage,anchor:raw.anchor,scale:.28*60/90*1.25,backing:'#080f0e',converted:true};cache.set(key,frame);return frame;
}
`;

await writeFile(new URL('../src/playable-traveler.mjs', import.meta.url), module, 'utf8');
await writeFile(
  new URL('../assets/ascii/traveler-appearance-provenance.json', import.meta.url),
  JSON.stringify(provenance, null, 2) + '\n',
  'utf8',
);
console.log(`Voyageur publiable : ${specifications.length} apparences, ${specifications.length * 68} poses, ${Buffer.byteLength(module)} octets.`);
