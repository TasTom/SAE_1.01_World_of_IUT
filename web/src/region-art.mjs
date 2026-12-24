// Hand-authored colored ASCII prototypes for the six later regions.
// They use the same data shape as the Image to ASCII exports, without pretending
// to be ComfyUI outputs. The production pipeline can replace them later.

const BASE = {
  ' ': '#0b1312', '.': '#111a17', '#': '#1b2420', d: '#2a3530', D: '#3d4a43', L: '#5b6a60',
  s: '#8a6b55', S: '#c49a7a', '@': '#e8c6a4', o: '#f0d36b',
  m: '#5a4a3b', M: '#8f7657', N: '#c2a678',
  g: '#8a6d3b', G: '#e0bc76', W: '#f2ead0',
  b: '#2c4d63', B: '#5f93ad', t: '#3c7a77', T: '#79c9c1',
  r: '#7a2f2f', R: '#c25b4a', e: '#c46b3f', E: '#f0a35e',
  v: '#3d2f5e', V: '#8f7bc0', P: '#c9b6f2', i: '#b7d8e8',
};

function blank(width, height) {
  return Array.from({ length: height }, () => Array(width).fill(' '));
}
function artLines(text) {
  const lines = text.replace(/^\n/, '').replace(/\n$/, '').split('\n');
  const indents = lines.filter(line => line.trim()).map(line => line.match(/^ */)[0].length);
  const indent = indents.length ? Math.min(...indents) : 0;
  return lines.map(line => line.slice(indent));
}
function paste(grid, x, y, text) {
  const lines = artLines(text);
  lines.forEach((line, dy) => [...line].forEach((char, dx) => {
    const px = x + dx, py = y + dy;
    if (py >= 0 && py < grid.length && px >= 0 && px < grid[py].length) grid[py][px] = char;
  }));
}
function makeArt(label, grid, palette = {}) {
  const lines = grid.map(row => row.join(''));
  const width = lines[0].length, height = lines.length;
  const chars = [...new Set(lines.join(''))];
  const colors = [], indexes = new Map();
  const colorGrid = lines.map(line => [...line].map(char => {
    if (!indexes.has(char)) {
      indexes.set(char, colors.length);
      colors.push((palette[char] || BASE[char] || '#0b1312').toLowerCase());
    }
    return indexes.get(char);
  }));
  return { label, width, height, lines, palette: colors, colors: colorGrid };
}

function bust(cloak, accent, hat, prop) {
  const g = blank(40, 20);
  paste(g, 4, 5, String.raw`
        .------.
      .##########.
     .#DDDDDDDDDD#.
    .#DDDDDDDDDDDD#.
    .#DDD..@@..DDD#.
    .#DD.@S@@S@.DD#.
    .#DD.@SooS@.DD#.
    .#DDD.@SS@.DDD#.
     .#DDD.@@.DDD#.
      .#DDDDDDDD#.
   ..#DDDDDDDDDDDD#..
  .#DDDDDDDDDDDDDDDD#.
 .#DDDDDDDDDDDDDDDDDD#.
 .#DDD..............DDD#.
 .#DD..              ..DD#.
 .#D..                ..D#.
 .#.                    .#.
`);
  paste(g, 13, 14, String.raw`
    .-G-.
   /  G  \
  '--G--'
`);
  if (hat) paste(g, hat.x, hat.y, hat.text);
  if (prop) paste(g, prop.x, prop.y, prop.text);
  return makeArt('', g, { D: cloak, d: cloak, G: accent, g: accent, '/': accent, '\\': accent, '|': accent, '-': accent, '=': accent, ':': accent, '*': accent });
}

const keepers = {
  'coast-keeper': () => {
    const art = bust('#2c4d63', '#e0bc76', { x: 8, y: 1, text: String.raw`
       .------------.
     .################.
   .####################.
  .###....########....###.
  .#..    .####.        .#.
` }, { x: 29, y: 10, text: String.raw`
   .-------.
  /:::::::::\
  \:::::::::/
   '--G----'
` });
    art.label = 'Iria, maitresse du phare';
    return art;
  },
  'dunes-keeper': () => {
    const art = bust('#8a6d3b', '#f0d36b', { x: 10, y: 1, text: String.raw`
        .--.
      .######.
    .##########.
   .############.
   .###..@@..###.
` }, { x: 28, y: 10, text: String.raw`
    .---.
   /  G  \
  |  / \  |
   \_____/
` });
    art.label = 'Sahir, cartographe des vents';
    return art;
  },
  'frost-keeper': () => {
    const art = bust('#5f93ad', '#b7d8e8', { x: 9, y: 0, text: String.raw`
      .^^^^^^^^.
    .^^^^^^^^^^^^.
   .^^^^^^^^^^^^^^.
  .^^^..@@@@..^^^.
` }, { x: 29, y: 10, text: String.raw`
    .-.
   / * \
  |  B  |
   \___/
    | |
` });
    art.label = 'Edda, veilleuse des graines';
    return art;
  },
  'wild-keeper': () => {
    const art = bust('#476043', '#e0bc76', { x: 7, y: 0, text: String.raw`
   \              /
    \    .--.    /
     \  /####\  /
      \/######\/
       .######.
` }, { x: 28, y: 11, text: String.raw`
    .-G-.
   /  *  \
  |   |   |
   \_____/
` });
    art.label = 'Aelis, gardienne des noms';
    return art;
  },
  'ash-keeper': () => {
    const art = bust('#675e54', '#e08a6f', { x: 12, y: 2, text: String.raw`
     .--------.
    /##########\
   |##..##..##|
   |##.@@@@.##|
    \########/
` }, { x: 28, y: 10, text: String.raw`
   .-====-.
  /   ||   \
 |    ||    |
  \___||___/
` });
    art.label = 'Brann, artisan des refuges';
    return art;
  },
  'veil-keeper': () => {
    const art = bust('#3d2f5e', '#c9b6f2', { x: 11, y: 0, text: String.raw`
      *   *   *
    .--*---*---*--.
   /##############\
   |###..@@@@..###|
` }, { x: 27, y: 10, text: String.raw`
   .---------.
  /|:::::::::| \
  \|:::::::::| /
   '---------'
` });
    art.label = 'Ys, archiviste des echos';
    return art;
  },
};

function amiral() {
  const g = blank(44, 20);
  paste(g, 8, 3, String.raw`
        .--------------.
      .##################.
    .######################.
   .###....########....######.
   .#..    .####.        .###.
`);
  paste(g, 10, 8, String.raw`
     .------------.
    /##############\
   |###..@@..@@..###|
   |##.@SooS@SooS@##|
   |##.@S@SSSS@S@.##|
   |###.@SS----SS@.###|
    \###.@@@@@@@@.###/
     '---########---'
`);
  paste(g, 6, 14, String.raw`
   ..####################..
  .########################.
 .###D####D####D####D####D###.
 .##D####D####D####D####D####D##.
 .#D####D####D####D####D####D###.
 .#D###D####D####D####D####D####.
 .#D##D####D####D####D####D###D##.
  '##D####D####D####D####D####D##'
`);
  paste(g, 35, 2, String.raw`
      |
      |
   .--|--.
   \  |  /
    \ | /
     \|/
      |
      |
      |
     / \
`);
  return makeArt('L Amiral sans retour', g, { D: '#2c4d63', d: '#1c3240', G: '#79c9c1', B: '#79c9c1', R: '#c25b4a',
    '/': '#79c9c1', '\\': '#5f93ad', '|': '#79c9c1', '-': '#5f93ad', '*': '#f2ead0' });
}

function prince() {
  const g = blank(44, 20);
  paste(g, 10, 2, String.raw`
        *   .   *
      .---. | .---.
     /#####\|/#####\
    |###..@@@@@@..###|
    |##.@SooS@SooS@.##|
    |##.@S@SSSS@S@.##|
    |###.@SS--SS@.###|
     \###.@@@@@@.###/
      '---####----'
`);
  paste(g, 8, 12, String.raw`
     .----------------.
   .####################.
  .##D##D##D##D##D##D##D##.
 .##D##D##D##D##D##D##D##D##.
 .#D##D##D##D##D##D##D##D##D#.
 .#D##D##D##D##D##D##D##D##D#.
  '##D##D##D##D##D##D##D##D##'
   '------------------------'
`);
  for (const [x, y] of [[3, 4], [39, 4], [2, 10], [40, 10], [5, 16], [37, 16], [20, 15]]) {
    paste(g, x, y, ' * ');
  }
  return makeArt('Le Prince aux sept reflets', g, { D: '#8a6d3b', d: '#5f4a2a', G: '#f0d36b', B: '#93d7c5', V: '#c9b6f2',
    '/': '#f0d36b', '\\': '#c2a678', '|': '#f0d36b', '-': '#c2a678', '*': '#c9b6f2' });
}

function reine() {
  const g = blank(44, 20);
  paste(g, 11, 1, String.raw`
       \  |  |  |  /
        \ |  |  | /
      .--\|__|__|/--.
     /####.------.####\
    |####/  o  o  \####|
    |###|    ____    |###|
    |###|   /    \   |###|
     \##\   \____/   /##/
      \##'.________.'##/
`);
  paste(g, 9, 11, String.raw`
      .----------------.
    .####################.
   .##D##D##D##D##D##D##D##.
  .##D##D##D##D##D##D##D##D##.
  .#D##D##D##D##D##D##D##D##D#.
  .#D##D##D##D##D##D##D##D##D#.
  .#D##D##D##D##D##D##D##D##D#.
  .#D##D##D##D##D##D##D##D##D#.
   '##D##D##D##D##D##D##D##D##'
    '------------------------'
`);
  paste(g, 35, 9, String.raw`
     |
    / \
   | * |
   | B |
   | B |
   | B |
    \ /
`);
  return makeArt('La Reine immobile', g, { D: '#5f93ad', d: '#2c4d63', G: '#b7d8e8', B: '#b7d8e8', i: '#e2e0c2', V: '#c9b6f2',
    '/': '#b7d8e8', '\\': '#93a9c0', '|': '#b7d8e8', '-': '#b7d8e8', '*': '#f2ead0' });
}

function cerf() {
  const g = blank(44, 20);
  paste(g, 8, 2, String.raw`
      \                /
       \    .--.      /
        \  /####\    /
         \/######\  /
          .########.
         /##..@@..##\
        /##.@SooS@.##\
       /###.@SSSS@.###\
      /####..@SS@..####\
     /######..##..######\
    /########.@@.########\
   /##########..##########\
  /###########..###########\
  \##########/  \##########/
   \########/    \########/
    \######/      \######/
     \####/        \####/
      \##/          \##/
`);
  paste(g, 17, 8, String.raw`
    *   *
     \ /
      |
`);
  return makeArt('Le Cerf sans memoire', g, { D: '#476043', d: '#2a3a2a', G: '#e0bc76', B: '#a6d18a', M: '#99704c', V: '#c9b6f2',
    '/': '#e2e0c2', '\\': '#c2a678', '|': '#c2a678', '-': '#e2e0c2', '*': '#f0d36b' });
}

function fondeur() {
  const g = blank(44, 20);
  paste(g, 7, 2, String.raw`
        .--------.
      .############.
    .################.
   .###..########..###.
   .##..@@..##..@@..##.
   .##.@Soo@@ooS@.##.
   .##.@S@SSSS@S@.##.
   .###.@SS--SS@.###.
    .###.@@@@@@.###.
     .############.
   .################.
  .##DD##DD##DD##DD##.
 .##DD##DD##DD##DD##DD##.
 .#DD##DD##DD##DD##DD##D#.
 .#D##DD##DD##DD##DD##DD#.
  '##DD##DD##DD##DD##DD##'
   '--------------------'
`);
  paste(g, 32, 4, String.raw`
      .--------.
     /##########\
    |####..####|
    |####..####|
     \##########/
      ||||||||
      ||||||||
       \____/
`);
  paste(g, 8, 15, String.raw`
    ^   ^   ^
   / \ / \ / \
`);
  return makeArt('Le Fondeur de serments', g, { D: '#675e54', d: '#3a332d', G: '#e08a6f', B: '#f0a35e', E: '#f0a35e', M: '#c2a678',
    '/': '#c2a678', '\\': '#8f7657', '|': '#c2a678', '-': '#e08a6f', '*': '#f0a35e' });
}

function bibliothecaire() {
  const g = blank(44, 20);
  paste(g, 9, 2, String.raw`
         .------.
       .##########.
      .############.
     .###..@@@@..###.
     .##.@S@oo@S@.##.
     .##.@SSSSSS@.##.
     .###.@SSSS@.###.
      .###.@@@@.###.
       .##########.
     .##############.
   .##################.
  .##DD##########DD##.
 .##DD############DD##.
 .#DD##DD##DD##DD##DD#.
 .#D##DD##DD##DD##DD#.
  '##DD##DD##DD##DD##'
   '------------------'
`);
  paste(g, 3, 8, String.raw`
    .--.
   /   \
  |  *  |
   \   /
    '--'
`);
  paste(g, 34, 8, String.raw`
    .--.
   /   \
  |  *  |
   \   /
    '--'
`);
  paste(g, 14, 15, String.raw`
   .---------.
  /|:::::::::| \
  \|:::::::::| /
   '---------'
`);
  return makeArt('Le Bibliothécaire aveugle', g, { D: '#3d2f5e', d: '#241d38', G: '#c9b6f2', B: '#93d7c5', V: '#c9b6f2',
    '/': '#93d7c5', '\\': '#8f7bc0', '|': '#93d7c5', '-': '#c9b6f2', '*': '#c9b6f2' });
}

const bosses = {
  'coast-boss': amiral,
  'dunes-boss': prince,
  'frost-boss': reine,
  'wild-boss': cerf,
  'ash-boss': fondeur,
  'veil-boss': bibliothecaire,
};

export const REGION_ILLUSTRATIONS = Object.fromEntries([
  ...Object.entries(keepers).map(([id, build]) => [id, build()]),
  ...Object.entries(bosses).map(([id, build]) => [id, build()]),
]);
