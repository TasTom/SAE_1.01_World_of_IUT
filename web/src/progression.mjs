// Levels: cap and experience curve, shared by the rules and the save checks.
export const MAX_LEVEL = 200;

// Experience needed to go from `level` to the next one. The 1.05 factor makes it
// exponential; the first levels stay close to the earlier linear curve.
export const xpToNext = level => Math.round(25 * level * 1.05 ** (level - 1));

// What a place still teaches: everything up to its last level, then a third less or so per
// level, down to a tenth. The story alone never gets there: it is worth exactly its levels.
export const teachesAt = (level, top) => Math.max(0.1, Math.min(1, 1 - 0.3 * (level - top)));
