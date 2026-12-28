// Detailed multi-layered pure-ASCII emblem and wordmark for the title screen.
// Every row is strictly centered at column 28 inside a 57-column frame.
// Color codes:
//   f = white-gold flame core   a = amber flame        c = deep copper ember
//   g = bright gold crest       b = burnished brass    z = antique bronze
//   i = ivory highlight         s = dark bevel/shadow  o = bronze frame
//   w = warm ember spark

export const LOGO_WIDTH = 57;

// Sun-flame beacon crest resting on the cartouche arch (cols 0..56, center col 28)
const CREST = [
  ["                            '                            ", "                            w                            "],
  ["                     .      )      .                     ", "                     w      f      w                     "],
  ["                  '     \\  ( )  /     '                  ", "                  w     a  afa  a     w                  "],
  ["               .    +   --(@@@)--   +    .               ", "               w    a   aofwwwfoa   a    w               "],
  ["            *   .--==\\   \\ \\#/ /   /==--.   *            ", "            a   ooooooc  c cfc c  coooooo   a            "],
  ["         .   \\  `--===+--<(###)>--+===--'  /   .         ", "         w   o  oooooogggogiiigogggoooooo  o   w         "],
];

// Double-framed beveled KAVOK (width = 49, centered inside 53)
const KAVOK = [
  ['##   _##    .##.    ##   ##   .####.   ##   _##', 'ggs  sgg   sgggs    gg   gg  sggggggs  gg   sgg'],
  ['##  .##    .#@@#.   ##   ##  ##\'  `##  ##  .## ', 'ggs sgg   sgiiigs   gg   gg  ggs  sgg  gg  sgg '],
  ['#####\'    ##\'  `##  `## ##\' ##      ## #####\'  ', 'gggbbo    ggo  ogg  sgb bgs bb      bb gggbbo  '],
  ['##`###.   ########   `###\'  ##      ## ##`###. ', 'bbsbbbs   bbbbbbbb   sbbbs  bb      bb bbsbbbs '],
  ['##  `##.  ##\'  `##    ###   ##.    .## ##  `##.', 'bbs sbbs  bbo  obb    bbb   bbo    obb bbs sbbs'],
  ['##   `##. ##    ##    `#\'    `######\'  ##   `##', 'zzs  szzs zz    zz    szs    szzzzzzs  zz   szz'],
];

// Wide-tracked beveled WORLD (width = 47, dead-centered at col 28)
const WORLD = [
  ['##     ##   .####.   ######.   ##       ######.', 'ii     ii  siiiiis   iiiiiiis  ii       iiiiiii'],
  ['##     ##  ##\'  `##  ##   `##  ##       ##   `##', 'ii     ii  iis  sii  ii   sii  ii       ii   sii'],
  ['## .#. ##  ##    ##  ######\'   ##       ##    ##', 'gg sgs gg  gg    gg  ggggggo   gg       gg    gg'],
  ['#### ####  ##.  .##  ##  `##.  ##       ##   .##', 'bbbb bbbb  bbs  sbb  bb  sbbs  bb       bb   sbb'],
  ['`##\' `##\'   `####\'   ##   `##  #######  ######\'', 'szzs szzs   szzzzs   zz   szz  zzzzzzz  zzzzzzo'],
];

function wrapRow(art, mask, edge = '|', edgeMask = 'o', fill = ' ') {
  const padL = Math.floor((55 - art.length) / 2);
  const padR = 55 - art.length - padL;
  return [
    edge + fill.repeat(padL) + art + fill.repeat(padR) + edge,
    edgeMask + fill.repeat(padL) + mask + fill.repeat(padR) + edgeMask,
  ];
}

const RAW = [
  ...CREST,
  ["  .+======o=============--=====--=============o======+.  ", "  ogggggggbgggggggggggggoobggggbooogggggggggggbgggggggo  "],
  [" / . . . . . . . . . . . . . . . . . . . . . . . . . . \\ ", " o w w w w w w w w w w w w w w w w w w w w w w w w w w o "],
  wrapRow('', ''),
  ...KAVOK.map(([a, m]) => wrapRow(a, m)),
  wrapRow('', ''),
  ["|====-----===<<<   .   *--<(+)>--*   .   >>>===-----====|", "ooooobbbbboooooo   w   aaoafaoaaoo   w   oooooobbbbbooooo"],
  wrapRow('', ''),
  ...WORLD.map(([a, m]) => wrapRow(a, m)),
  wrapRow('', ''),
  [" \\ . . . . . . . . . . . . . . . . . . . . . . . . . . / ", " o w w w w w w w w w w w w w w w w w w w w w w w w w w o "],
  ["  `+======o========---..__<(*)>__..---========o======+'  ", "  ozbbbbbbzbbbbbbbbooogggoaofaoagggooobbbbbbbbzbbbbbbzo  "],
  ["              `--.____  .  \\|/  .  ____.--'              ", "              ooozbbbbo w  acf  w obbbbzooo              "],
  ["                       `--._v_.--'                       ", "                       ooooafooooo                       "],
];

export const LOGO_LINES = RAW.map(([text, colors]) => ({
  text: text.padEnd(LOGO_WIDTH, ' ').slice(0, LOGO_WIDTH),
  colors: colors.padEnd(LOGO_WIDTH, ' ').slice(0, LOGO_WIDTH),
}));

export const LOGO_PALETTE = {
  f: 'logo-flame-core',
  a: 'logo-flame-amber',
  c: 'logo-flame-copper',
  g: 'logo-gold-top',
  b: 'logo-gold-mid',
  z: 'logo-gold-bot',
  i: 'logo-ivory',
  s: 'logo-shadow',
  o: 'logo-ornament',
  w: 'logo-spark',
};

export function logoNode(h) {
  const pre = h('pre', { class: 'logo', 'aria-hidden': 'true' });
  LOGO_LINES.forEach(({ text, colors }, rowIdx) => {
    let run = '', cls = '';
    const flush = () => {
      if (!run) return;
      pre.append(cls ? h('span', { class: cls }, run) : run);
      run = '';
    };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const nextCls = ch === ' ' ? '' : (LOGO_PALETTE[colors[i]] || 'logo-gold-mid');
      if (nextCls !== cls) { flush(); cls = nextCls; }
      run += ch;
    }
    flush();
    if (rowIdx < LOGO_LINES.length - 1) pre.append('\n');
  });
  return pre;
}
