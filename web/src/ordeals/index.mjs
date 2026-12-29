// The trials of the tales: small rules with a state of their own, kept in townQuests.trial.
// One file for each region; the contract is in docs/REGION_FORMAT.md. They import nothing from the engine.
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

export const ORDEALS = Object.fromEntries([ash, veil, moor, gold, bone, spore, rust, reef, hour, act, noce, large, confins, fete].filter(Boolean).map(one => [one.quest, one]));
