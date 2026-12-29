// Handcrafted pure printable colored ASCII emblems (0x20..0x7E) for the Six Paths
// and signature UI modals (Atlas, Bestiaire, Grimoire). Zero external dependencies.

const TONES = Object.freeze({
  f: '#ff9642', // ember fire
  F: '#ffd478', // bright flame core
  r: '#e2545c', // crimson ember / thorn
  w: '#6bc0ff', // water bright
  W: '#2e7ac4', // deep tide
  t: '#d8b06c', // sandstone / earth gold
  T: '#8e6b44', // dark rock / iron
  a: '#aaf5df', // wind pale mint
  A: '#64c9b2', // wind cyan
  v: '#cda8ff', // arcane violet
  V: '#8d6ee6', // deep clockwork violet
  g: '#f2c46d', // royal gold
  G: '#fff0c2', // ivory highlight
  s: '#9aa8b8', // silver steel
  m: '#6e7c8a', // muted stone
  e: '#78d986', // living sap / leaf
});

// Each painted ASCII art spec pairs an art array (pure 0x20..0x7E) with an equal-length
// tone map where each non-space character picks a color key from TONES.
export const PATH_EMBLEMS = Object.freeze({
  braisier: {
    profile: { offense: 5, guard: 2, control: 3, tempo: 4 },
    sigil: {
      art: [
        '   /^\\   ',
        '  /(*)\\  ',
        ' ==\\=/== ',
      ],
      map: [
        '   fFf   ',
        '  fFGff  ',
        ' TTfFfTT ',
      ],
    },
    crest: {
      art: [
        '         . * .         ',
        '       .\' /^\\ \'.       ',
        '      /  /\\*/\\  \\      ',
        '     |  ( (F) )  |     ',
        '      \\  \\*#*/  /      ',
        '    .--\\__\\#/__/--.    ',
        '   /====\\===== /===\\   ',
        '        `-----`        ',
      ],
      map: [
        '         F G F         ',
        '       f  fFf  f       ',
        '      r  fFGff  r      ',
        '     r  f FGF f  r     ',
        '      r  rfFfr  r      ',
        '    TTTTTTfrfTTTTTT    ',
        '   TggggTgggggTTgggT   ',
        '        TTTTTTT        ',
      ],
    },
  },
  passeur: {
    profile: { offense: 3, guard: 5, control: 4, tempo: 3 },
    sigil: {
      art: [
        '  .-*-.  ',
        ' ~~/ \\~~ ',
        ' ~~~=~~~ ',
      ],
      map: [
        '  ggGgg  ',
        ' wwW Www ',
        ' WwwGwwW ',
      ],
    },
    crest: {
      art: [
        '        _.---._        ',
        '      .\'  (*)  \'.      ',
        '     /   /| |\\   \\     ',
        '    ~   / | | \\   ~    ',
        '  ~~~--/==|=|==\\--~~~  ',
        ' ~~~~~~~~\\===/~~~~~~~~ ',
        '   ~~~====~~~====~~~   ',
        '      ~~~=====~~~      ',
      ],
      map: [
        '        ggggggg        ',
        '      g   gGg   g      ',
        '     w   ggGgg   w     ',
        '    w   t gGg t   w    ',
        '  wwwWWtTTgGgTTtWWwww  ',
        ' WwwwwwWWtTTTtWWwwwwwW ',
        '   wwwWWWWwwwWWWWwww   ',
        '      WWWwwwwwWWW      ',
      ],
    },
  },
  carrier: {
    profile: { offense: 4, guard: 5, control: 4, tempo: 2 },
    sigil: {
      art: [
        '  _/\\_   ',
        ' /_##_\\  ',
        ' [====]  ',
      ],
      map: [
        '  tGGt   ',
        ' tTffTt  ',
        ' TggggT  ',
      ],
    },
    crest: {
      art: [
        '         _/\\_          ',
        '      __/====\\__       ',
        '     /  /\\##/\\  \\      ',
        '    |  [||**||]  |     ',
        '    |   \\####/   |     ',
        '   /|____\\==/____|\\    ',
        '  /======[##]======\\   ',
        '  `----------------`   ',
      ],
      map: [
        '         tGGt          ',
        '      ttTggggTtt       ',
        '     t  tTffTt  t      ',
        '    T  sTTfGTTs  T     ',
        '    T   TffffT   T     ',
        '   tTttttTggTttttTt    ',
        '  TggggggTffTggggggT   ',
        '  TTTTTTTTTTTTTTTTTT   ',
      ],
    },
  },
  courlis: {
    profile: { offense: 5, guard: 2, control: 3, tempo: 5 },
    sigil: {
      art: [
        '  \\  //  ',
        ' -->>*>> ',
        '  //  \\  ',
      ],
      map: [
        '  a  AG  ',
        ' AAaaGaa ',
        '  GA  a  ',
      ],
    },
    crest: {
      art: [
        '    \\\\           //    ',
        '     \\\\\\   *   ///     ',
        '   ---\\\\\\ / \\ ///---   ',
        '  ====>>>( * )<<<====  ',
        '   ---/// \\ / \\\\\\---   ',
        '     ///  \'|\'  \\\\\\     ',
        '    //    / \\    \\\\    ',
        '         ~   ~         ',
      ],
      map: [
        '    aa           aa    ',
        '     aaA   G   Aaa     ',
        '   AAAaaA aGa AaaAAA   ',
        '  wwAAaaaA G AaaaAAww  ',
        '   AAAaaA aGa AaaAAA   ',
        '     aaA  sGs  Aaa     ',
        '    ww    s s    ww    ',
        '         w   w         ',
      ],
    },
  },
  ronceur: {
    profile: { offense: 5, guard: 3, control: 4, tempo: 4 },
    sigil: {
      art: [
        '  \\^/^/  ',
        ' -(>*<)- ',
        '  /^\\^\\  ',
      ],
      map: [
        '  rTrTr  ',
        ' TrfGfrT ',
        '  rTrTr  ',
      ],
    },
    crest: {
      art: [
        '      \\  \\ ^ /  /      ',
        '    -->\\ /\\*/\\ /<--    ',
        '      / ( r#r ) \\      ',
        '   --*--\\=*#*= /--*--  ',
        '      \\  /\\#/\\  /      ',
        '    -->\\/  |  \\/<--    ',
        '      /  \\/|\\/  \\      ',
        '        `--^--`        ',
      ],
      map: [
        '      r  T r T  r      ',
        '    rrTr rFGFf rTrr    ',
        '      T r rfr r T      ',
        '   TTfTTrrFGFfrTTfTT   ',
        '      T  rrfrr  T      ',
        '    rrTr  T|T  rTrr    ',
        '      r  eT|Te  r      ',
        '        TTTrTTT        ',
      ],
    },
  },
  horloger: {
    profile: { offense: 4, guard: 3, control: 5, tempo: 5 },
    sigil: {
      art: [
        '  .-|-.  ',
        ' (  *->) ',
        '  `---`  ',
      ],
      map: [
        '  vvGvv  ',
        ' v  Gggv ',
        '  vvVvv  ',
      ],
    },
    crest: {
      art: [
        '       .-==*==-.       ',
        '     .\'  \\ | /  \'.     ',
        '    /  .  \\|/  .  \\    ',
        '   | --*---O---*-- |   ',
        '    \\  \'  /|\\  \'  /    ',
        '     \'.  / | \\  .\'     ',
        '       `-==+==-`       ',
        '          /|\\          ',
      ],
      map: [
        '       vvggGggvv       ',
        '     vV  v g v  Vv     ',
        '    v  a  vgv  a  v    ',
        '   V gggGGgGgGGggg V   ',
        '    v  a  v|v  a  v    ',
        '     vV  v | v  Vv     ',
        '       vvggGggvv       ',
        '          gGg          ',
      ],
    },
  },
});

export const MODAL_CRESTS = Object.freeze({
  atlas: {
    art: [
      '     N     ',
      '  \\  |  /  ',
      ' W--(*)--E ',
      '  /  |  \\  ',
    ],
    map: [
      '     G     ',
      '  g  g  g  ',
      ' gggwGwggg ',
      '  g  g  g  ',
    ],
  },
  bestiary: {
    art: [
      '  /\\___/\\  ',
      ' (  o_o  ) ',
      '  \\ === /  ',
      '  //   \\\\  ',
    ],
    map: [
      '  tTgggTt  ',
      ' t  rGr  t ',
      '  T ggg T  ',
      '  ss   ss  ',
    ],
  },
  grimoire: {
    art: [
      '  _______  ',
      ' / * | ~ \\ ',
      '| ===|=== |',
      ' \\___|___/ ',
    ],
    map: [
      '  ggggggg  ',
      ' g F g w g ',
      'g vvvgvvv g',
      ' ggggggggg ',
    ],
  },
});

const PROFILE_ROWS = [
  ['offense', 'Impact'],
  ['guard', 'Tenue'],
  ['control', 'Contrôle'],
  ['tempo', 'Rythme'],
];

/** Converts an { art, map } ASCII spec into colored span runs per line. */
export function paintedRuns({ art, map }) {
  return art.map((line, r) => {
    const mask = map[r] || '';
    const runs = [];
    let curTone = null, curText = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const tone = ch === ' ' ? null : (TONES[mask[i]] || TONES.g);
      if (tone === curTone) {
        curText += ch;
      } else {
        if (curText) runs.push([curText, curTone]);
        curTone = tone;
        curText = ch;
      }
    }
    if (curText) runs.push([curText, curTone]);
    return runs;
  });
}

function renderAsciiBlock(h, spec, className) {
  if (!spec) return null;
  const rows = paintedRuns(spec);
  return h('pre', { class: className, 'aria-hidden': 'true' },
    rows.map((runs, idx) => [
      ...runs.map(([text, color]) => (color ? h('span', { style: `color:${color}` }, text) : text)),
      idx < rows.length - 1 ? '\n' : '',
    ]));
}

export function renderPathSigil(h, pathId) {
  return renderAsciiBlock(h, PATH_EMBLEMS[pathId]?.sigil, 'way-sigil');
}

export function renderPathCrest(h, pathId) {
  return renderAsciiBlock(h, PATH_EMBLEMS[pathId]?.crest, 'way-crest');
}

export function renderPathProfile(h, pathId) {
  const prof = PATH_EMBLEMS[pathId]?.profile;
  if (!prof) return null;
  return h('div', { class: 'way-bars', role: 'list', 'aria-label': 'Profil de la voie' },
    PROFILE_ROWS.map(([key, label]) => {
      const score = Math.max(1, Math.min(5, prof[key] || 1));
      const bar = '[' + '#'.repeat(score) + '.'.repeat(5 - score) + ']';
      return h('span', { class: 'way-bar', role: 'listitem' },
        h('span', { class: 'way-bar-label' }, label),
        h('code', { class: 'way-bar-meter', 'aria-label': `${score} sur 5` }, bar));
    }));
}

export function renderModalCrest(h, kind) {
  return renderAsciiBlock(h, MODAL_CRESTS[kind], 'modal-crest modal-crest-' + kind);
}
