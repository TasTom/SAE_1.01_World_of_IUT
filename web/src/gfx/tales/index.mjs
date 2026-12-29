// How what the tales bring is drawn: objects of the road, the charm on the hip, creatures.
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
import feasts from './feasts.mjs';
import orders from './orders.mjs';
import mates from './mates.mjs';

export const TALE_LOOKS = [ash, veil, moor, gold, bone, spore, rust, reef, hour, act, noce, large, confins, fete, feasts, ...orders, ...mates].filter(Boolean);
