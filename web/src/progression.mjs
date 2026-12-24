// Levels: cap and experience curve, shared by the rules and the save checks.
export const MAX_LEVEL = 200;

// Experience needed to go from `level` to the next one. The 1.05 factor makes it
// exponential; the first levels stay close to the earlier linear curve.
export const xpToNext = level => Math.round(25 * level * 1.05 ** (level - 1));

// What a place still teaches: everything up to one level past its own, then a
// fifth less per level, down to a fifth. The story alone never gets there.
export const teachesAt = (level, top) => Math.max(0.2, Math.min(1, 1 - 0.2 * (level - top - 1)));
