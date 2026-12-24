// Shared input mapping: holding two direction keys produces one diagonal step.
export const KEY_DIRECTIONS = {
  z: 'up', w: 'up', arrowup: 'up',
  s: 'down', arrowdown: 'down',
  q: 'left', a: 'left', arrowleft: 'left',
  d: 'right', arrowright: 'right',
};

export const DIRECTION_VECTORS = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
  'up-left': [-1, -1], 'up-right': [1, -1],
  'down-left': [-1, 1], 'down-right': [1, 1],
};

// A tile takes 200 ms to traverse (was 250) for a more fluid walk. Input
// repeats slightly before the end so a held direction has no idle gap.
// Walking alternates the two contact poses; the neutral pose is only used
// after the player actually stops. Cycle 400 ms (was 500) for smoother feet.
export const WALK_SPEED = 4.6; // tiles per second, the same in every direction
export const WALK_STEP_MS = 200;
export const WALK_REPEAT_MS = 190;
export const WALK_CONTINUITY_MS = 320;
export const WALK_CYCLE_MS = 400;
export const WALK_FRAME_MS = WALK_CYCLE_MS / 2;

export function directionFromKeys(keys) {
  const held = new Set();
  for (const key of keys) if (Object.hasOwn(KEY_DIRECTIONS, key)) held.add(KEY_DIRECTIONS[key]);
  const horizontal = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
  const vertical = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
  if (!horizontal && !vertical) return null;
  if (horizontal && vertical) return `${vertical > 0 ? 'down' : 'up'}-${horizontal > 0 ? 'right' : 'left'}`;
  return horizontal ? (horizontal > 0 ? 'right' : 'left') : vertical > 0 ? 'down' : 'up';
}

// Sprites only own four facings; a diagonal step faces its horizontal side.
export function facingFor(direction) {
  if (!direction) return null;
  if (direction === 'left' || direction.endsWith('left')) return 'left';
  if (direction === 'right' || direction.endsWith('right')) return 'right';
  if (direction === 'up' || direction.endsWith('up')) return 'up';
  if (direction === 'down' || direction.endsWith('down')) return 'down';
  return null;
}

// Every tile step eases in and out so the traveler never starts or stops dead.
export function easeInOut(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - ((-2 * clamped + 2) ** 3) / 2;
}

// Two walk poses alternate across one eased step, so feet land with the tile.
export function strideForStep(step) {
  return (Math.floor(Math.min(1, Math.max(0, step)) * 2) % 2) + 1;
}

// Continuous gait phase, independent of tile-boundary easing. This keeps the
// feet moving at a stable cadence while the body crosses each tile.
export function walkPoseForPhase(phaseMs, frameCount = 3) {
  const value = Number(phaseMs);
  const walkFrames = Math.max(0, Math.floor(Number(frameCount) || 0) - 1);
  if (!walkFrames) return 0;
  const frameMs = WALK_CYCLE_MS / walkFrames;
  const frame = Math.floor((Number.isFinite(value) ? Math.max(0, value) : 0) / frameMs) % walkFrames;
  return frame + 1;
}
