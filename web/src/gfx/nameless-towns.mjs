// Render-only Lumière + layer for the nine Terre sans nom towns (zones 19..27).
// Deliberately runs after horizonScene so existing wild-only invariants (town === blank) stay intact.
import { dreamTownScene } from './dream-realms.mjs';
import { whisperTownScene } from './whisper-realms.mjs';
import { reverseTownScene } from './reverse-realms.mjs';
import { keepsakeTownScene } from './keepsake-realms.mjs';
import { scholarTownScene } from './scholar-realms.mjs';
import { championTownScene } from './champion-realms.mjs';

export function namelessTownScene(base, area, ground, lib, entities = []) {
  if (!base || base.horizon || !area?.id?.endsWith('.town') || !area.blocked?.[0]) return base;
  // Town maps omit area.width (only .wild sets it); shallow-supply blocked[0].length
  // so occupied-tile keys never collapse to NaN while preserving area.flora references.
  const sized = area.width ? area : { ...area, width: area.blocked[0].length };
  return championTownScene(
    scholarTownScene(
      keepsakeTownScene(
        reverseTownScene(
          whisperTownScene(
            dreamTownScene(base, sized, ground, lib, entities),
            sized, ground, lib, entities,
          ),
          sized, ground, lib, entities,
        ),
        sized, ground, lib, entities,
      ),
      sized, ground, lib, entities,
    ),
    sized, ground, lib, entities,
  );
}
