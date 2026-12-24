// Package the reviewed local prop views and placement data into synchronous
// browser modules. Artifacts stay outside the repository; the game never needs
// a network request or a second source of truth at runtime.
import { readFile, writeFile } from 'node:fs/promises';
import { localAsciiStaticFrames } from '../src/local-ascii-asset.mjs';
import { WIDTH, HEIGHT, WORLD } from '../src/world.mjs';

const webRoot = new URL('../', import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, webRoot), 'utf8'));
const directions = ['down', 'right', 'up', 'left'];
const library = await readJson('assets/lowpoly/props.json');
const houseLibrary = await readJson('assets/lowpoly/houses.json');
const placementFile = await readJson('assets/lowpoly/prop-placement.json');
const housePlacementFile = await readJson('assets/lowpoly/house-placement.json');

if (library.schemaVersion !== 1 || houseLibrary.schemaVersion !== 1) {
  throw new Error('Version de catalogue invalide.');
}
if (placementFile.schemaVersion !== 1 || housePlacementFile.schemaVersion !== 1) {
  throw new Error('Version de placement invalide.');
}
if (placementFile.status !== 'published-local') {
  throw new Error('Le placement des decors doit etre explicitement publie en local.');
}
if (houseLibrary.status !== 'published-local' || housePlacementFile.status !== 'published-local') {
  throw new Error('Les maisons doivent etre explicitement publiees en local.');
}

const assets = {
  ...Object.fromEntries(Object.entries(library.assets).map(([id, asset]) => [
    id,
    { ...asset, conversion: library.conversion, kind: 'prop' },
  ])),
  ...Object.fromEntries(Object.entries(houseLibrary.assets).map(([id, asset]) => [
    id,
    { ...asset, conversion: houseLibrary.conversion, kind: 'house' },
  ])),
};

function packFrame(frame) {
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
  return { width: frame.width, height: frame.height, rows: frame.rows, rgba: Buffer.from(bytes).toString('base64'), anchor: frame.anchor };
}

const packed = {};
for (const [id, asset] of Object.entries(assets)) {
  const manifest = await readJson(asset.asciiManifest);
  // Each model now carries the glyph grid its own size earns, so the library's
  // `conversion` block is a record of the raster settings rather than one
  // shared frame size. `localAsciiStaticFrames` still checks every frame
  // against its own manifest.
  if (manifest.frames?.length !== 4) {
    throw new Error(`Conversion ASCII invalide pour ${id}.`);
  }
  const frames = localAsciiStaticFrames(manifest);
  packed[id] = {
    label: asset.label,
    category: asset.category ?? asset.kind,
    kind: asset.kind,
    scale: asset.suggestedScale,
    frames: Object.fromEntries(directions.map(direction => [direction, packFrame(frames[direction])])),
  };
}

function validatePlacements(placements, allowedIds) {
  const ids = new Set();
  for (const placement of placements) {
    if (typeof placement.id !== 'string' || !/^[a-z0-9][a-z0-9-]+$/.test(placement.id)) {
      throw new Error(`Identifiant de placement invalide : ${placement.id}`);
    }
    if (ids.has(placement.id)) throw new Error(`Placement duplique : ${placement.id}`);
    ids.add(placement.id);
    if (!allowedIds.has(placement.asset)) {
      throw new Error(`Decor inconnu pour ${placement.id} : ${placement.asset}`);
    }
    if (!directions.includes(placement.facing)) throw new Error(`Orientation invalide : ${placement.id}`);
    if (!Number.isFinite(placement.scale) || placement.scale < 0.1 || placement.scale > 1.5) {
      throw new Error(`Echelle invalide : ${placement.id}`);
    }
    if (placement.area !== '*' && !Object.hasOwn(WORLD, placement.area)) {
      throw new Error(`Zone inconnue : ${placement.id}`);
    }
    if (placement.entityType) {
      if (placement.area === '*') continue;
      const area = WORLD[placement.area];
      if (!area.entities.some(entity => entity.type === placement.entityType)) {
        throw new Error(`Entite ${placement.entityType} absente pour ${placement.id}`);
      }
      continue;
    }
    if (!Number.isFinite(placement.x) || !Number.isFinite(placement.y) ||
        placement.x < 0 || placement.y < 0 || placement.x >= WIDTH || placement.y >= HEIGHT) {
      throw new Error(`Ancrage hors carte : ${placement.id}`);
    }
  }
}

const propIds = new Set(Object.keys(library.assets));
const houseIds = new Set(Object.keys(houseLibrary.assets));
validatePlacements(placementFile.placements, propIds);
validatePlacements(housePlacementFile.placements, houseIds);

// Published houses now cover a full 8x3 town facade with a pair of 4x3
// visuals. The prefab's nominal 3x3 footprint only describes the model; the
// placement footprint is the half-facade actually represented by each sprite.
const facadeWidth = housePlacementFile.facadeWidth;
const facadeHeight = housePlacementFile.facadeHeight;
const halfWidth = housePlacementFile.halfWidth;
const porchOffset = housePlacementFile.porchOffset;
if (facadeWidth !== 8 || facadeHeight !== 3 || halfWidth !== 4 ||
    !Number.isFinite(porchOffset) || porchOffset < 0 || porchOffset > .5) {
  throw new Error('Dimensions de facade invalides.');
}
for (const placement of housePlacementFile.placements) {
  const house = houseLibrary.assets[placement.asset];
  const footprint = placement.footprint;
  const building = placement.building;
  if (!footprint || footprint.width !== halfWidth || footprint.height !== house.footprint.height) {
    throw new Error(`Empreinte invalide pour ${placement.id}`);
  }
  if (!building || building.width !== facadeWidth || building.height !== facadeHeight) {
    throw new Error(`Facade invalide pour ${placement.id}`);
  }
  if (footprint.x < building.x || footprint.y < building.y ||
      footprint.x + footprint.width > building.x + building.width ||
      footprint.y + footprint.height > building.y + building.height) {
    throw new Error(`Empreinte hors facade pour ${placement.id}`);
  }
  if (placement.x !== footprint.x + footprint.width / 2 ||
      Math.abs(placement.y - (footprint.y + footprint.height) - porchOffset) > 1e-9) {
    throw new Error(`Ancrage hors empreinte pour ${placement.id}`);
  }
  if (placement.door.x !== footprint.x + footprint.entrance.x ||
      placement.door.y !== footprint.y + footprint.entrance.y) {
    throw new Error(`Porte hors empreinte pour ${placement.id}`);
  }
  if (placement.occluder !== true) throw new Error(`Occlusion absente pour ${placement.id}`);
  const area = WORLD[placement.area];
  for (let y = building.y; y < building.y + building.height; y++) {
    for (let x = building.x; x < building.x + building.width; x++) {
      if (area.blocked[y][x] !== true) throw new Error(`${placement.id} bloquerait ${x},${y}`);
    }
  }
  if (area.blocked[placement.door.y][placement.door.x] !== false) {
    throw new Error(`La porte de ${placement.id} serait bloquee`);
  }
  if (area.entities.some(entity => entity.x === placement.door.x && entity.y === placement.door.y)) {
    throw new Error(`Un element occupe la porte de ${placement.id}`);
  }
}

for (const assetId of propIds) {
  if (!placementFile.placements.some(placement => placement.asset === assetId)) {
    throw new Error(`Le decor ${assetId} n'est place dans aucune carte.`);
  }
}
for (const assetId of houseIds) {
  if (!housePlacementFile.placements.some(placement => placement.asset === assetId)) {
    throw new Error(`La maison ${assetId} n'est placee dans aucune carte.`);
  }
}

const propPlacements = placementFile.placements;
const housePlacements = housePlacementFile.placements;
const module = `// Generated by web/tools/build-playable-props.mjs.
const data=${JSON.stringify(packed)};
export const PROP_PLACEMENTS=Object.freeze(${JSON.stringify(propPlacements)});
export const HOUSE_PLACEMENTS=Object.freeze(${JSON.stringify(housePlacements)});
const cache=new Map();
export const PROP_DIRECTIONS=Object.freeze(${JSON.stringify(directions)});
const propIds=${JSON.stringify([...propIds])};
const houseIds=${JSON.stringify([...houseIds])};
export const PROP_IDS=Object.freeze(propIds);
export const HOUSE_IDS=Object.freeze(houseIds);
export const ALL_PROP_IDS=Object.freeze([...propIds,...houseIds]);
export function propFrame(kind,facing='down'){
  if(!Object.hasOwn(data,kind))throw new Error('Decor inconnu : '+kind);
  const direction=Object.hasOwn(data[kind].frames,facing)?facing:'down',key=kind+':'+direction;
  if(cache.has(key))return cache.get(key);
  const raw=data[kind].frames[direction],glyphs=Uint8Array.from([...raw.rows.join('')],c=>c.charCodeAt(0)),inks=new Uint16Array(glyphs.length),coverage=new Uint8Array(glyphs.length),colors=['#000000'],lookup=new Map([['#000000',0]]),bytes=atob(raw.rgba);let j=0;
  for(let i=0;i<glyphs.length;i++){if(glyphs[i]===32)continue;const color='#'+[bytes.charCodeAt(j++),bytes.charCodeAt(j++),bytes.charCodeAt(j++)].map(n=>n.toString(16).padStart(2,'0')).join('');if(!lookup.has(color)){lookup.set(color,colors.length);colors.push(color);}inks[i]=lookup.get(color);coverage[i]=bytes.charCodeAt(j++);}
  if(j!==bytes.length)throw new Error('Donnees de decor corrompues');
  const frame={asset:kind,width:raw.width,height:raw.height,rows:raw.rows,glyphs,inks,colors,coverage,anchor:raw.anchor,scale:data[kind].scale,backing:'#080f0e',converted:true,large:data[kind].kind==='house'};cache.set(key,frame);return frame;
}
`;

await writeFile(new URL('../src/playable-props.mjs', import.meta.url), module, 'utf8');
console.log(`Decors jouables : ${Object.keys(packed).length} modeles, ${propPlacements.length} regles de decor, ${housePlacements.length} maisons, ${Buffer.byteLength(module)} octets.`);
