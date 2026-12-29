// What each tale brings outside its region file: a page of the Registry, an object, a rumour,
// the words of a creature. One file for each region (docs/REGION_FORMAT.md); no code, no import.
import ash from './ash.mjs';
import veil from './veil.mjs';
import moor from './moor.mjs';
import gold from './gold.mjs';
import bone from './bone.mjs';
import spore from './spore.mjs';
import rust from './rust.mjs';
import reef from './reef.mjs';
import hour from './hour.mjs';
import act from './act.mjs';
import noce from './noce.mjs';
import large from './large.mjs';
import confins from './confins.mjs';
import fete from './fete.mjs';
import ordre from './ordre.mjs';
import route from './route.mjs';

export const TALE_PIECES = [ash, veil, moor, gold, bone, spore, rust, reef, hour, act, noce, large, confins, fete, ...ordre, ...route].filter(Boolean);
