// Material classes: each owns its own glyph ramp (dark to light), so a surface is
// recognised by its characters as much as by its colour. Printable ASCII only.
export const CLS = Object.freeze({
  VOID: 0, GRASS: 1, PATH: 2, WATER: 3, STONE: 4, WOOD: 5, ROOF: 6, FOLIAGE: 7, CLOTH: 8,
  EMISSIVE: 9, METAL: 10, SNOW: 11, SAND: 12, LAVA: 13, CRYSTAL: 14, FLOWER: 15, SOIL: 16, PAVING: 17,
});

export const RAMP_LENGTH = 12;

// Rows 20..31. Three neighbouring cuts per tone: vary a surface without
// changing the outline or making the texture depend on the frame counter.
export const CUTS = Object.freeze([
  '.:i?/caXGH%M', '.;!tV5uYK8WN', ",'rjzkH9AS#B", // woven cloth, hair
  '.:cSoGe69Q8@', ',;ry5u3S5GHM', ".'zJtK4XwB%W", // hide, scales
  '.:itCnuO0Q8B', ',;rVaoxZ6G%M', ".'jsQqkd9&WN", // stone
  '.:!lI1tHK8M#', ',;/iTxZA4%NW', ".'|fr7VX50QB", // metal
]);

export const RAMPS = Object.freeze([
  '            ',
  ' ..,\'`:;"|/\\',
  ' .,`\':;=+%o*',
  ' .--~~~==_**',
  '.:-=+*ooO#%@',
  '.-:=|Il[H#%M',
  '.-^<>/\\AVWMM',
  ' .,\'^*%&&@@@',
  '.:-=+*xX#%@@',
  '.:*+*o0O#@@@',
  '.:|!I1=H#M@@',
  ' .\'-`:*+**#*',
  ' .\'-~_:;oo%%',
  '.~-~=*o%#@@@',
  '.:/\\<>^*X#@@',
  '.**oo**@@**@',
  ' .,\'`,:;%&%#',
  ' .-\'_:=+#%@@',
]);

// Letters by the quarters they fill: 1 top left, 2 top right, 4 bottom left, 8 bottom right.
export const SHAPES = ' `\'",[/P.\\]q_bd#';
