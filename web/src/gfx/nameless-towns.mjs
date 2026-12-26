// Render-only Lumière + layer for the fifteen Terre sans nom towns and hamlets (zones 19..33).
// Deliberately runs after horizonScene so existing wild-only invariants (town/hamlet === blank) stay intact.
import { dreamTownScene } from './dream-realms.mjs';
import { whisperTownScene } from './whisper-realms.mjs';
import { reverseTownScene } from './reverse-realms.mjs';
import { keepsakeTownScene } from './keepsake-realms.mjs';
import { scholarTownScene } from './scholar-realms.mjs';
import { championTownScene } from './champion-realms.mjs';
import { assentTownScene } from './assent-realms.mjs';
import { unbrokenTownScene } from './unbroken-realms.mjs';
import { thresholdTownScene } from './threshold-realms.mjs';
import { chalkTownScene } from './chalk-realms.mjs';
import { candourTownScene } from './candour-realms.mjs';
import { unnamedTownScene } from './unnamed-realms.mjs';

const PASSES = [
  dreamTownScene,
  whisperTownScene,
  reverseTownScene,
  keepsakeTownScene,
  scholarTownScene,
  championTownScene,
  assentTownScene,
  unbrokenTownScene,
  thresholdTownScene,
  chalkTownScene,
  candourTownScene,
  unnamedTownScene,
];

export function namelessTownScene(base, area, ground, lib, entities = []) {
  if (!base || base.horizon || !/\.(town|hamlet)$/.test(area?.id || '') || !area.blocked?.[0]) return base;
  // Town maps omit area.width (only .wild/.hamlet set it); shallow-supply blocked[0].length
  // and map .hamlet -> .town for the module guards without mutating area or area.flora refs.
  const sized = {
    ...area,
    id: area.id.replace(/\.hamlet$/, '.town'),
    width: area.width || area.blocked[0].length,
  };
  return PASSES.reduce((scene, pass) => pass(scene, sized, ground, lib, entities), base);
}
