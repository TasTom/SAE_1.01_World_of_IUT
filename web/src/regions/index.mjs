// Regions written as one file each. Adding a zone: write the file, list it here.
import fen from './fen.mjs';
import peaks from './peaks.mjs';
import coast from './coast.mjs';
import dunes from './dunes.mjs';
import frost from './frost.mjs';
import wild from './wild.mjs';
import ash from './ash.mjs';
import veil from './veil.mjs';
import moor from './moor.mjs';
import gold from './gold.mjs';
import bone from './bone.mjs';
import spore from './spore.mjs';
import rust from './rust.mjs';
import reef from './reef.mjs';
import hour from './hour.mjs';
import quilt from './quilt.mjs';
import ink from './ink.mjs';
import feast from './feast.mjs';

export const ZONE_REGIONS = [fen, peaks, coast, dunes, frost, wild, ash, veil, moor, gold, bone, spore, rust, reef, hour, quilt, ink, feast];
// Beyond the ninth fire: regions whose file holds everything, village included.
export const FAR_REGIONS = ZONE_REGIONS.filter(region => region.town);
// The newest atlas: a save older than a zone's `since` is moved into that zone.
// 8: the zones received the doors of their dungeons.
export const ATLAS = Math.max(8, ...ZONE_REGIONS.map(region => region.zone.since));
