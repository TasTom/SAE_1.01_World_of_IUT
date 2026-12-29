"""Les quinze combats de la Terre sans nom : pas de forme commune, pas de moteur commun.

Toccata a sept temps, swing, poursuite, boogie de train, combat a voix basse, palindrome, tarentelle,
fugue, duel de fanfares, machine, verre, gigue a neuf temps, basse obstinee, unisson, chasse a cors.
"""
from lands import new
from score import transposed

STRINGS = 'v1 v2 va vc cb'
FAST = dict(loud=-16.5)


def backward(text):
    """The same line, read from the end; the slurs go, the accents stay on their notes."""
    return ' | '.join(' '.join(token.replace('~', '') for token in reversed(bar.split())) for bar in reversed(text.split('|')))


def nearly(looped):
    """Seven quavers. Whatever is played is played again at once, almost the same: a semitone too high."""
    s = new('A-Peu-Pres, combat', 184, 3.5, -3); A, B = 'Cm Cm Ab G Cm Fm Db G', 'Fm Bb Eb Ab Dm7b5 G Cm G'; M = [0, 2, 3, 0, 2, 0, 3]
    tune = 'C5:1! Eb5:.5. D5:1! C5:.5. G4:.5. | C5:.5. D5:.5. Eb5:.5. G5:1! F5:.5. Eb5:.5. | Ab5:1! G5:.5. F5:1! Eb5:.5. C5:.5. | D5:1.5! B4:1! G4:1! | C5:1! Eb5:.5. D5:1! C5:.5. G4:.5. | F5:.5. G5:.5. Ab5:.5. C6:1! Ab5:.5. F5:.5. | F5:1! Eb5:.5. Db5:1! Ab4:.5. Db5:.5. | B4:1.5! D5:1! G5:1!'
    wide = 'Ab5:1.5~ C6:2 | Bb5:1.5~ F5:2 | G5:1.5~ Bb5:2 | Eb5:3 r:.5 | F5:1.5~ Ab5:2 | G5:1.5~ B4:2 | Eb5:1.5~ D5:1~ C5:1 | D5:3! r:.5'
    def motor(bar, ch, loud=0.5, full=False):
        n = len(ch.split()); s.run(bar, ch, 'pl', M, low=36, art='.'); s.hit('lo', bar, n, 'X..x.x.', loud); s.hit('mi', bar, n, '.xo.x.x', loud * 0.7)
        if full: s.run(bar, ch, 'vc', M, low=38, art='.'); s.bass(bar, ch, ('cb',), [0, 1.5, 2.5], 38, '.'); s.hit('bd', bar, n, 'X..x.x.', loud); s.hit('sn', bar, n, '..x..x.|..x.xxx', loud * 0.6)
    s.say('pl pn', 0, 'f'); motor(0, 'Cm Cm Cm G'); s.line('pn', 4, tune, 0); motor(4, A)
    s.line('pn', 12, tune, 1); s.say('cl xy', 12, 'f'); s.line('cl', 12, tune, 1); motor(12, transposed(A, 1)); s.line('xy', 13, 'r:2.5 C#6:.5. G#5:.5. | r:3.5 | r:2.5 C6:.5. D#6:.5. | r:3.5 | r:2.5 C#6:.5. A5:.5. | r:3.5 | r:2.5 D#6:.5. G#6:.5.')
    s.say(STRINGS + ' tp hn tb tu', 20, 'f'); s.voices(20, tune, ('v1', 12), ('tp', 0)); motor(20, A, 0.6, True); s.pad(20, A, ('tb', 'hn'), (55, 60), '.'); s.run(20, A, 'va', [2, '_', '_', 2, '_', 2, '_'], low=52, art='.')
    s.voices(28, tune, ('v1', 13), ('ob', 1), ('hn', -11)); s.say('ob', 28, 'f'); motor(28, transposed(A, 1), 0.7, True); s.pad(28, transposed(A, 1), ('tb',), (55,), '.'); s.hit('cy', 28, 1, 'x......', 0.7)
    s.say('vs cs', 36, 'f'); s.line('vs', 36, wide); s.line('cs', 36, 'F3:1.5~ Ab3:2 | D3:1.5~ F3:2 | Eb3:1.5~ G3:2 | C3:3 r:.5 | Ab3:1.5~ F3:2 | D3:1.5~ G3:2 | C4:1.5~ G3:2 | B3:3! r:.5'); motor(36, B, 0.45); s.say('va v2', 36, 'mp'); s.pad(36, B, ('v2', 'va'), (67, 60), 't')
    # For four bars they cannot agree where the bar begins.
    s.line('pn', 44, 'C6:.5. C6:.5. r:.5 C6:.5. C6:.5. r:1 | r:.5 C#6:.5. C#6:.5. r:.5 C#6:.5. C#6:.5. r:.5 | D6:.5. D6:.5. r:.5 D6:.5. D6:.5. r:1 | Eb6:.5. Eb6:.5. Eb6:.5. Eb6:.5. Eb6:.5. Eb6:.5. Eb6:.5.!'); s.hit('sn', 44, 4, 'xx.xx..|.xx.xx.|xx.xx..|xxxxxxX', 0.5); s.hit('bd', 44, 4, 'x......', 0.6); s.swell(48, 0.8, 'short')
    s.say(STRINGS + ' tp hn tb tu pn', 48, 'ff'); s.voices(48, tune, ('v1', 12), ('tp', 0), ('pn', 12), ('hn', -12)); motor(48, A, 0.8, True); s.bass(48, A, ('tu',), [0, 1.5, 2.5], 36, '.'); s.pad(48, A, ('tb',), (55,), '.'); s.run(48, A, 'va', [2, 3, 2, 3, 2, 3, 2], low=52, art='.'); s.hit('cy', 48, 8, 'x......|.......|.......|.......', 0.8)
    s.voices(56, wide, ('v1', 12), ('hn', -12)); motor(56, B, 0.8, True); s.pad(56, B, ('tb', 'tp'), (55, 67), '-'); s.run(56, B, 'va', [2, 3, 2, 3, 2, 3, 2], low=52, art='.')
    return looped(s, piano=1.7, kit=0.9, **FAST)


def ball(looped):
    """The dance floor turns too fast: a ride cymbal, trombones that laugh, stops where one has to jump."""
    s = new('Ciel par terre, combat', 232, 3, 2); A, B = 'Bm Bm F#7 F#7 F#7 F#7 Bm Bm Bm B7 Em Em F#7 F#7 Bm Bm', 'G G D D A7 A7 D D G G Bm Bm C#7 C#7 F#7 F#7'
    tune = 'F#4:1. B4:1. D5:1! | C#5:.5 D5:.5 C#5:.5 B4:.5 A#4:1. | F#4:1. A#4:1. E5:1! | D5:.5 E5:.5 D5:.5 C#5:.5 A#4:1. | F#5:2! E5:1. | C#5:1. A#4:1. F#4:1. | B4:1. D5:1. F#5:1! | F#5:1! r:2 | F#4:1. B4:1. D5:1! | A5:.5 G5:.5 A5:.5 F#5:.5 D#5:1. | G5:2! E5:1. | B4:1. E5:1. G5:1. | F#5:1! E5:1. C#5:1. | A#4:1. C#5:1. E5:1. | D5:1! B4:1. r:1 | B4:1! r:2'
    wide = 'B5:3~ | D6:2 B5:1 | A5:3~ | F#5:3 | G5:3~ | E5:2 C#5:1 | F#5:3~ | F#5:3 | B5:3~ | D6:2 G5:1 | F#5:3~ | D5:3 | F5:3~ | G#5:2 F5:1 | F#5:3~ | A#5:3'
    def swing(bar, ch, loud=0.5, sticks=True):
        n = len(ch.split()); s.hit('sb', bar, n, 'x.xxx.', loud); s.hit('bd', bar, n, 'x.....|x...x.', loud * 0.8); s.bass(bar, ch, ('cb',), [0, 1, 2], 40)
        if sticks: s.hit('sn', bar, n, '..x...|..x..x', loud * 0.6)
    s.say('cb', 0, 'pizz.'); s.say('cb pl', 0, 'f'); swing(0, 'Bm Bm F#7 F#7', 0.4, False)
    s.say('tb', 4, 'f'); s.line('tb', 4, tune, -12); swing(4, A); s.comp(4, A, '__c___', art='.'); s.say('cl tp', 11, 'f'); s.line('cl', 11, 'r:1 F#5:.5 B5:.5 D6:1! | r:3 | r:3 | r:3 | r:1 E5:.5 G5:.5 B5:1! | r:3 | r:3 | r:1 F#5:.5 B5:.5 D6:1!')
    s.say('v1 tp hn', 20, 'f'); s.voices(20, tune, ('v1', 12), ('tp', 0)); swing(20, A, 0.65); s.comp(20, A, '__c.c_', art='.'); s.pad(20, A, ('hn', 'tb'), (62, 55), '.'); s.hit('cy', 20, 16, 'x..|...|...|...|...|...|...|...', 0.6)
    s.say('v2 va vc', 36, 'mf'); s.voices(36, wide, ('v1', 0), ('hn', -12)); swing(36, B, 0.55); s.pad(36, B, ('v2', 'va'), (67, 61)); s.comp(36, B, 'b.c.c.', art='.')
    # Stops: the floor is not there; jump.
    s.say(STRINGS[3:] + ' tp tb tu', 52, 'ff')
    for k in range(4):
        s.pad(52 + 2 * k, ['Bm', 'Em', 'C#7', 'F#7'][k], ('v2', 'va', 'tb', 'tp'), (71, 66, 58, 69), '!', cut=2); s.hit('bd', 52 + 2 * k, 1, 'X..', 0.7); s.hit('sn', 52 + 2 * k, 1, 'X..', 0.5)
        s.line('pn', 52 + 2 * k, ['r:1 F#6:.5 D6:.5 B5:.5 F#5:.5 | D5:.5 B4:.5 F#4:.5 D4:.5 r:1', 'r:1 G6:.5 E6:.5 B5:.5 G5:.5 | E5:.5 B4:.5 G4:.5 E4:.5 r:1', 'r:1 F6:.5 B5:.5 G#5:.5 F5:.5 | C#5:.5 B4:.5 G#4:.5 F4:.5 r:1', 'r:1 E6:.5 C#6:.5 A#5:.5 F#5:.5 | E5:.5 C#5:.5 A#4:.5 F#4:.5 r:1'][k])
    s.say('pn', 52, 'f'); s.hit('sn', 59, 1, '..xxxx', 0.5)
    s.say(STRINGS + ' fl', 60, 'arco'); s.say(STRINGS + ' fl tp hn tb tu', 60, 'ff'); s.voices(60, tune, ('v1', 12), ('fl', 12), ('tb', -12)); s.line('tp', 61, 'r:1 F#5:1. F#5:1! | r:3 | r:1 E5:1. E5:1! | r:3 | r:1 E5:1. E5:1! | r:3 | r:1 F#5:1. F#5:1! | r:3 | r:1 A5:1. A5:1! | r:3 | r:1 G5:1. G5:1! | r:3 | r:1 E5:1. E5:1! | r:3 | r:1 F#5:1. B5:1!'); swing(60, A, 0.8); s.bass(60, A, ('tu', 'vc'), [0], 38, '.'); s.comp(60, A, '__c.c_', art='.'); s.run(60, A, 'va', ['_', 2, 3], step=1, low=54, art='.'); s.run(60, A, 'v2', ['_', 3, 4], step=1, low=57, art='.'); s.hit('cy', 60, 16, 'x..|...|...|...', 0.7)
    s.voices(76, wide, ('v1', 12), ('hn', -12), ('tp', -12)); swing(76, B, 0.8); s.bass(76, B, ('tu', 'vc'), [0], 38, '.'); s.pad(76, B, ('v2', 'va', 'tb'), (71, 62, 55), 't'); s.comp(76, B, 'b.c.c.', art='.')
    return looped(s, 4, piano=1.2, kit=1.1, **FAST)


def counting(looped):
    """A chase on tiptoe: they run, they freeze, somebody counts, they run again; each time they freeze for less."""
    s = new('Cache-cache, combat', 204, 3, -1); A, B = 'Dm Dm Bb7 A7 Dm Dm Bb7 A7', 'Gm Gm Dm Dm Bb7 Bb7 A7 A7'
    creep = 'D4:.5. r:.5 F4:.5. A4:.5. r:.5 G#4:.5. | A4:.5. r:.5 D5:.5. C#5:.5. C5:.5. B4:.5. | Bb4:.5. r:.5 Ab4:.5. F4:.5. r:.5 D4:.5. | E4:.5. F4:.5. F#4:.5. G4:.5. G#4:.5. A4:.5. | D4:.5. r:.5 F4:.5. A4:.5. r:.5 G#4:.5. | A4:.5. r:.5 D5:.5. F5:.5. E5:.5. Eb5:.5. | D5:.5. r:.5 Bb4:.5. Ab4:.5. r:.5 F4:.5. | A4:1.5! r:1.5'
    brass = 'G4:1.5! Bb4:1.5! | D5:3 | F5:1.5! D5:1.5! | A4:3 | Ab4:1.5! D5:1.5! | F5:3 | E5:1.5! C#5:1.5! | A4:3'
    def feet(bar, n, loud=0.4): s.hit('ll', bar, n, 'x..x..', loud); s.hit('lh', bar, n, '..x..x|.xx..x', loud); s.hit('st', bar, n, 'x.xx.x', loud * 0.8)
    def walk(bar, ch, who=('cb', 'vc')): s.run(bar, ch, 'vc', [0, 1, 2, 3, 2, 1], low=40, art='.'); s.bass(bar, ch, ('cb',), [0, 1.5], 38, '.')
    s.say('vc cb', 0, 'pizz.'); s.say('vc cb v2 va', 0, 'mf'); walk(0, 'Dm Dm Dm A7'); feet(0, 4, 0.3)
    s.say('bn cl', 4, 'f'); s.voices(4, creep, ('bn', -12)); walk(4, A); feet(4, 8); s.voices(12, creep, ('cl', 0), ('bn', -12)); walk(12, A); feet(12, 8); s.say('xy', 12, 'mf'); s.line('xy', 13, 'r:1.5 A5:.5. C#6:.5. E6:.5. | r:3 | r:3 | r:3 | r:1.5 D6:.5. F6:.5. A6:.5.')
    s.hit('cv', 20, 4, 'x.....', 0.7)  # Frozen. One, two, three, four.
    s.say(STRINGS, 24, 'arco'); s.say(STRINGS + ' tb tp hn tu', 24, 'ff'); s.voices(24, creep, ('v1', 12), ('v2', 0)); s.pad(24, A, ('tb', 'hn', 'tp'), (55, 62, 69), '.', cut=2); walk(24, A); s.run(24, A, 'va', [2, '_', 3], low=52, art='.'); feet(24, 8, 0.5); s.hit('bd', 24, 8, 'X..x..', 0.6); s.hit('cy', 24, 1, 'x..', 0.7)
    s.voices(32, brass, ('hn', 0), ('tb', -12)); s.run(32, B, 'v1', [4, 3, 5, 4, 3, 2], low=62, art='.'); s.run(32, B, 'v2', [3, 2, 4, 3, 2, 1], low=57, art='.'); walk(32, B); feet(32, 8, 0.5); s.hit('bd', 32, 8, 'X..x..', 0.6)
    s.hit('cv', 40, 2, 'x.....', 0.7); s.say('pc', 41, 'f'); s.line('pc', 41, 'r:1.5 A6:.25 G6:.25 A6:.5. r:.5')
    s.say('pn', 42, 'f'); s.line('pn', 42, creep, 12); s.line('bn', 42, creep, -12); walk(42, A); feet(42, 8, 0.5); s.hit('cv', 50, 1, 'x.....', 0.7)
    s.say(STRINGS + ' tb tp hn tu ob xy', 51, 'ff'); s.voices(51, creep, ('v1', 12), ('ob', 12), ('v2', 0), ('xy', 24)); s.line('tp', 51, 'A5:1! r:2 | r:3 | F5:1! r:2 | E5:1.5! C#5:1.5! | A5:1! r:2 | r:3 | F5:1! r:2 | E5:3!'); s.pad(51, A, ('tb', 'hn'), (55, 62), '.', cut=2); walk(51, A); s.run(51, A, 'va', [2, '_', 3], low=52, art='.'); s.bass(51, A, ('tu',), [0, 1.5], 36, '.'); s.hit('sn', 51, 8, 'X.xX.x|XxxXxx', 0.5); s.hit('bd', 51, 8, 'X..X..', 0.7); s.hit('cy', 51, 8, 'x..|...|...|...', 0.8); feet(51, 8, 0.4)
    s.voices(59, brass, ('hn', 0), ('tp', 0), ('tb', -12)); s.run(59, B, 'v1', [6, 5, 7, 6, 5, 4], low=62, art='.'); s.run(59, B, 'v2', [3, 2, 4, 3, 2, 1], low=62, art='.'); walk(59, B); s.bass(59, B, ('tu',), [0, 1.5], 36, '.'); s.hit('sn', 59, 8, 'X.xX.x|XxxXxx', 0.5); s.hit('bd', 59, 8, 'X..X..', 0.7)
    s.voices(67, creep, ('bn', -12), ('cl', 0)); walk(67, A); feet(67, 8, 0.4)
    return looped(s, 4, piano=1.6, kit=1.1, **FAST)


def platform(looped):
    """The train left, and the fight is on its roof: boogie in the left hand, sixteen strokes to the bar, a whistle at every bend."""
    s = new('Le Long Au revoir, combat', 160, 4, -1); A, B = 'Dm7 Dm7 G9 Dm7 Gm7 A7 Dm7 A7', 'Bb Bb F F Gm Gm A7 A7'; BOOGIE = [0, 0, 2, 2, 3, 3, 2, 2]
    riff = 'r:.5 D5:.5! F5:.5. G5:.5. G#5:.5 A5:1.5! | r:1 C6:.5. A5:.5. G5:.5. F5:.5. D5:1! | r:.5 B4:.5! D5:.5. F5:.5. G5:.5 B5:1.5! | A5:1.5! F5:.5 D5:2 | r:.5 G5:.5! Bb5:.5. D6:.5. C6:.5 Bb5:1.5! | A5:.5. G5:.5. E5:.5. C#5:.5. A4:2! | r:.5 D5:.5! F5:.5. G5:.5. G#5:.5 A5:1.5! | E5:1! C#5:1! A4:2!'
    wide = 'F5:3~ D5:1 | Bb4:2~ D5:2 | C5:3~ A4:1 | F4:2~ A4:2 | D5:3~ Bb4:1 | G4:2~ Bb4:2 | C#5:3~ E5:1 | A5:4'
    def train(bar, n, loud=0.4): s.hit('sn', bar, n, 'XoxoXoxoXoxoXoxo', loud); s.hit('bd', bar, n, 'x.x.x.x.', loud * 1.3); s.hit('st', bar, n, '.x.x.x.x.x.x.x.x', loud * 0.7)
    def whistle(bar): s.say('fl ob cl tp', bar, 'f'); [s.line(p, bar, f'{n}:.5! r:.5 {n}:2 r:1') for p, n in (('fl', 'B5'), ('ob', 'G#5'), ('cl', 'F5'), ('tp', 'D5'))]
    s.say('pl', 0, 'f'); s.run(0, 'Dm7 Dm7 Dm7 Dm7', 'pl', BOOGIE, low=38, art='.'); train(0, 4, 0.3); whistle(3)
    s.say('vs cb', 4, 'f'); s.line('vs', 4, riff); s.run(4, A, 'pl', BOOGIE, low=38, art='.'); s.bass(4, A, ('cb',), [0, 1, 2, 3], 38, '.'); train(4, 8, 0.35)
    s.say('hn tb', 12, 'f'); s.voices(12, riff, ('cl', 0), ('hn', -12)); s.run(12, A, 'pl', BOOGIE, low=38, art='.'); s.bass(12, A, ('cb',), [0, 1, 2, 3], 38, '.'); s.line('tb', 12, 'r:3 F3:1! | r:4 | r:3 F3:1! | r:4 | r:3 D4:1! | r:3 C#4:1! | r:3 F3:1! | C#4:1! r:2 C#4:1!'); train(12, 8, 0.45)
    whistle(20); s.hit('sc', 20, 1, 'x...', 0.6); train(20, 1, 0.4); s.run(20, 'E7', 'pl', BOOGIE, low=38, art='.')
    s.say(STRINGS, 21, 'f'); s.voices(21, wide, ('v1', 12), ('va', 0)); s.pad(21, B, ('v2',), (69,), 't'); s.run(21, B, 'vc', [0, 0, 2, 0], low=38, art='.'); s.bass(21, B, ('cb',), [0, 1, 2, 3], 38, '.'); s.run(21, B, 'pl', BOOGIE, low=38, art='.'); s.say('pn', 21, 'f'); s.run(21, B, 'pn', ['_', 4, 5, '_', 4, 5, '_', 6], low=62, art='.'); train(21, 8, 0.45)
    # A tunnel: only wheels.
    s.hit('lo', 29, 4, 'X.x.xx.xX.x.xx.x', 0.5); s.hit('bd', 29, 4, 'x.......', 0.6); s.hit('br', 29, 4, '....x.......x...', 0.4); s.say('bc cs', 29, 'mf'); s.line('cs', 29, 'D3:4~ | Eb3:4~ | D3:4~ | C#3:4'); s.run(29, 'Dm Eb Dm A7', 'bc', [0, 0, 1, 0], low=38, art='.'); s.swell(33, 0.9, 'long')
    whistle(33); s.hit('cy', 33, 1, 'X...', 0.8); train(33, 1, 0.6)
    s.say(STRINGS + ' hn tb tp tu', 34, 'ff'); s.say('ob', 34, 'ff'); s.voices(34, riff, ('v1', 12), ('ob', 0), ('tp', -12), ('hn', -12)); s.pad(34, A, ('v2', 'va'), (69, 62), '.'); s.run(34, A, 'pl', BOOGIE, low=38, art='.'); s.run(34, A, 'vc', BOOGIE, low=38, art='.'); s.bass(34, A, ('cb', 'tu'), [0, 1, 2, 3], 38, '.'); train(34, 8, 0.6); s.line('tb', 34, 'r:3 F3:1! | r:4 | r:3 F3:1! | r:4 | r:3 D4:1! | r:3 C#4:1! | r:3 F3:1! | C#4:1! r:2 C#4:1!'); s.hit('cy', 34, 8, 'x...|....|....|....', 0.7)
    s.voices(42, wide, ('v1', 12), ('hn', -12), ('tp', 0)); s.pad(42, B, ('v2', 'va', 'tb'), (69, 62, 55), 't'); s.run(42, B, 'pl', BOOGIE, low=38, art='.'); s.run(42, B, 'vc', [0, 0, 2, 0], low=38, art='.'); s.bass(42, B, ('cb', 'tu'), [0, 1, 2, 3], 38, '.'); train(42, 8, 0.6); s.run(42, B, 'pn', ['_', 4, 5, '_', 4, 5, '_', 6], low=62, art='.')
    return looped(s, piano=1.7, kit=1.1, **FAST)


def whisper(looped):
    """A fight that must not wake the child: plucked strings, fingernails on a drum, five quavers, all of it very soft. Now and then somebody forgets, for a single bar, and everybody freezes."""
    s = new('Pays a voix basse, combat', 172, 2.5, -1); A, B = 'Dm Dm Gm A7 Dm Bb Eb A7', 'F C Dm Bb Gm Dm Eb A7'; Q = 'pp'
    tune = 'D5:.5. F5:.5. A5:.5. G5:.5. F5:.5. | E5:.5. F5:.5. D5:.5. A4:1. | G4:.5. Bb4:.5. D5:.5. F5:.5. E5:.5. | C#5:.5. E5:.5. A4:.5. r:1 | D5:.5. F5:.5. A5:.5. C6:.5. A5:.5. | Bb5:.5. A5:.5. F5:.5. D5:1. | G5:.5. F5:.5. Eb5:.5. Bb4:.5. G4:.5. | A4:.5. C#5:.5. E5:.5. r:1'
    lull = 'A5:1.5~ C6:1 | G5:1.5~ E5:1 | F5:1.5~ A5:1 | D5:2 r:.5 | Bb4:1.5~ D5:1 | F5:1.5~ A4:1 | G4:1.5~ Bb4:1 | C#5:2 r:.5'
    def nails(bar, n, loud=0.35): s.hit('st', bar, n, 'x.oxoxo.xo|xoxo.oxoxo', loud); s.hit('mi', bar, n, 'x..x.', loud * 0.6)
    def tread(bar, ch): s.bass(bar, ch, ('cb', 'vc'), [0, 1.5], 41); s.run(bar, ch, 'va', ['_', 2, 3, '_', 2], low=52)
    def oops(bar, name):
        s.say(STRINGS, bar, 'arco'); s.say(STRINGS + ' tp tb hn', bar, 'ff'); s.pad(bar, name, ('v1', 'v2', 'va', 'vc'), (81, 74, 62, 50), '^', cut=1.5); s.pad(bar, name, ('tp', 'hn', 'tb'), (74, 62, 55), '^', cut=1.5); s.hit('bd', bar, 1, 'X....', 0.8); s.hit('cy', bar, 1, 'x....', 0.6); s.say(STRINGS, bar + 1, 'pizz.'); s.say(STRINGS, bar + 1, 'pp')
    s.say(STRINGS, 0, 'pizz.'); s.say(STRINGS, 0, 'p'); nails(0, 4); tread(0, 'Dm Dm Dm A7'); s.line('v1', 4, tune); tread(4, A); nails(4, 8); s.say('fl', 12, 'p'); s.line('fl', 12, tune, 12); tread(12, A); nails(12, 8); s.line('v2', 13, 'r:1.5 A4:.5. D5:.5. | r:2.5 | r:1.5 C#5:.5. E5:.5. | r:2.5 | r:1.5 D5:.5. F5:.5.')
    oops(20, 'Bb7'); s.hit('cv', 21, 1, '...o.', 0.3)
    s.say('so al', 23, 'pp'); s.line('so', 23, lull); s.pad(23, B, ('al',), (65,)); tread(23, B); nails(23, 8); s.say('gl', 23, 'p'); s.line('gl', 24, 'r:1.5 G6:.5 E6:.5 | r:2.5 | r:1.5 F6:.5 D6:.5 | r:2.5 | r:1.5 A6:.5 F6:.5')
    oops(31, 'Ebmaj7'); oops(33, 'A7')
    s.say('bc vb', 36, 'mp'); s.voices(36, tune, ('bc', -12), ('vb', 0)); tread(36, A); nails(36, 8, 0.4); s.line('v1', 44, tune); s.line('fl', 44, tune, 12); s.line('bc', 44, tune, -12); tread(44, A); nails(44, 8, 0.45); s.say(STRINGS + ' fl bc', 44, 'mp')
    # And then the child wakes.
    s.hit('sn', 52, 2, 'xxxxxxxxxx', 0.3); s.swell(54, 0.9, 'mid')
    s.say(STRINGS, 54, 'arco'); s.say(STRINGS + ' tp tb hn tu fl', 54, 'ff'); s.voices(54, lull, ('v1', 12), ('tp', 0), ('hn', -12)); s.run(54, B, 'fl', [5, 4, 6, 5, 4], low=65, art='.'); s.run(54, B, 'vc', [0, 2, 0, 2, 0], low=38, art='.'); s.run(54, B, 'va', [2, 3, 2, 3, 2], low=52, art='.'); s.run(54, B, 'v2', [3, 4, 3, 4, 3], low=57, art='.'); s.bass(54, B, ('cb', 'tu'), [0, 1.5], 38, '.'); s.pad(54, B, ('tb',), (55,), '-'); s.hit('sn', 54, 8, 'X.xX.|XxxXx', 0.6); s.hit('bd', 54, 8, 'X..x.', 0.7); s.hit('cy', 54, 8, 'x....|.....|.....|.....', 0.8)
    s.voices(62, tune, ('v1', 12), ('tp', 0)); s.run(62, A, 'vc', [0, 2, 0, 2, 0], low=38, art='.'); s.run(62, A, 'va', [2, 3, 2, 3, 2], low=52, art='.'); s.run(62, A, 'v2', [3, 4, 3, 4, 3], low=57, art='.'); s.bass(62, A, ('cb', 'tu'), [0, 1.5], 38, '.'); s.pad(62, A, ('tb', 'hn'), (55, 62), '-'); s.hit('sn', 62, 8, 'X.xX.|XxxXx', 0.6); s.hit('bd', 62, 8, 'X..x.', 0.7); s.hit('gg', 70, 1, 'x....', 0.5)
    s.say(STRINGS, 71, 'pizz.'); s.say(STRINGS, 71, 'pp'); nails(71, 3, 0.25)
    return looped(s, 4, loud=-17.5)


def backwards(looped):
    """Everything that is thrown comes back: each phrase is answered by itself, read from the end, and the harmony backs away with it."""
    s = new('Pays a reculons, combat', 158, 4, 1); A, B = 'Em Em Am C Em G F B', 'C D Em Am C D F#dim7 B'
    tune = 'E5:.5. G5:.5. F#5:.5. E5:.5. B4:1! E5:1. | G5:.5. A5:.5. G5:.5. F#5:.5. E5:2! | A5:.5. C6:.5. B5:.5. A5:.5. E5:1! A5:1. | G5:1.5! E5:.5 C5:2 | E5:.5. G5:.5. F#5:.5. E5:.5. B4:1! E5:1. | D6:1! B5:.5. G5:.5. D5:2 | C6:1! A5:.5. F5:.5. C5:1! F5:1. | F#5:2! D#5:1! B4:1!'
    def engine(bar, ch, loud=0.5, full=False, back=False):
        n = len(ch.split()); beat = 'X..x..x.X.xx..x.'; s.run(bar, ch, 'vc', [0, 2, 1, 2] if not back else [2, 1, 2, 0], low=40, art='.'); s.bass(bar, ch, ('cb',), [0, 1.5, 3] if not back else [0, 1, 2.5], 38, '.'); s.hit('sd', bar, n, beat[::-1] if back else beat, loud * 0.7); s.hit('bd', bar, n, 'x.....x.' if not back else '.x.....x', loud)
        if full: s.run(bar, ch, 'va', [2, 3, 2, 4], low=52, art='.'); s.pad(bar, ch, ('tb', 'hn'), (55, 62), '-')
    AB, TB = ' '.join(reversed(A.split())), backward(tune); s.say(STRINGS, 0, 'f'); engine(0, 'Em Em C B', 0.4)
    s.say('cl bc ob', 4, 'f'); s.line('cl', 4, tune); engine(4, A); s.line('bc', 12, TB, -12); s.line('ob', 12, TB); engine(12, AB, back=True); s.hit('ll', 12, 8, '..x...x.', 0.4)
    s.say('tp hn tb', 20, 'f'); s.voices(20, tune, ('v1', 12), ('tp', -12)); engine(20, A, 0.6, True); s.hit('gg', 28, 1, 'x...', 0.4); s.voices(28, TB, ('v1', 12), ('ob', 0), ('cl', 0)); engine(28, AB, 0.6, True, True)
    # Forwards and backwards at once, over one held chord.
    s.say('va v2', 36, 'mp'); s.say('vc cb', 36, 'mf'); s.pad(36, 'Em Em Em Em', ('v2', 'va'), (67, 59), 't'); s.bass(36, 'Em Em Em Em', ('cb', 'vc'), [0], 40, '.'); half = ' | '.join(['E5:.5. G5:.5. F#5:.5. E5:.5. B4:1! E5:1.', 'G5:.5. B5:.5. G5:.5. F#5:.5. E5:2!'] * 2); s.say('fl bn pn', 36, 'f'); s.line('fl', 36, half); s.line('pn', 36, backward(half), 0); s.hit('cv', 36, 4, 'x.x.x.x.', 0.4); s.swell(40, 0.8, 'mid')
    s.say(STRINGS + ' tp hn tb tu', 40, 'ff'); wide = 'E5:2~ G5:2 | F#5:2~ A5:2 | B5:3~ G5:1 | E5:4 | G5:2~ C6:2 | A5:2~ D6:2 | C6:2~ A5:2 | B5:4'; s.voices(40, wide, ('v1', 12), ('hn', -12)); engine(40, B, 0.7); s.run(40, B, 'va', [2, 3, 2, 4], low=52, art='.'); s.pad(40, B, ('tb', 'v2'), (55, 69), 't'); s.hit('cy', 40, 1, 'X...', 0.7)
    s.voices(48, backward(wide), ('v1', 12), ('tp', -12), ('hn', -12)); engine(48, ' '.join(reversed(B.split())), 0.7, back=True); s.run(48, ' '.join(reversed(B.split())), 'va', [2, 3, 2, 4], low=52, art='.'); s.pad(48, ' '.join(reversed(B.split())), ('tb', 'v2'), (55, 69), 't')
    s.voices(56, tune, ('v1', 12), ('tp', -12), ('hn', -12)); engine(56, A, 0.8); s.run(56, A, 'va', [2, 3, 2, 4], low=52, art='.'); s.pad(56, A, ('tb',), (55,), '-'); s.bass(56, A, ('tu',), [0, 1.5, 3], 36, '.'); s.hit('cy', 56, 8, 'x...|....|....|....', 0.7)
    return looped(s, piano=1.6, kit=1.1, **FAST)


def someday(looped):
    """A tarantella that is always about to end: every round is cut one bar short, and the next one trips over it. The last is danced to the end, out of breath."""
    s = new('Pays pour plus tard, combat', 212, 3, -1); A, B = 'Dm Dm A7 A7 Dm Gm A7 Dm', 'F F C C Gm Dm A7 A7'
    tune = 'D5:.5. E5:.5. F5:.5. A5:1! F5:.5. | D5:.5. F5:.5. A5:.5. D6:1! A5:.5. | C#6:.5. A5:.5. G5:.5. E5:1! G5:.5. | A5:.5. G5:.5. E5:.5. C#5:1! A4:.5. | D5:.5. E5:.5. F5:.5. A5:1! D6:.5. | Bb5:.5. A5:.5. G5:.5. D5:1! G5:.5. | A5:.5. G5:.5. F5:.5. E5:.5. C#5:.5. E5:.5. | D5:1! r:2'
    wide = 'A5:1~ C6:.5 F6:1~ C6:.5 | A5:2.5 r:.5 | G5:1~ C6:.5 E6:1~ C6:.5 | G5:2.5 r:.5 | Bb5:1~ D6:.5 G6:1~ D6:.5 | F6:1~ D6:.5 A5:1.5 | E6:1~ C#6:.5 A5:1~ G5:.5 | A5:2.5! r:.5'
    seven = lambda text: ' | '.join(text.split('|')[:7]); cut = lambda ch: ' '.join(ch.split()[:7])
    def dance(bar, ch, loud=0.5, full=False):
        n = len(ch.split()); s.hit('tm', bar, n, 'X.xx.x|XxxXxx', loud); s.bass(bar, ch, ('cb',), [0, 1.5], 40, '.'); s.run(bar, ch, 'va', ['_', 2, 3, '_', 2, 3], low=52, art='.'); s.run(bar, ch, 'vc', [0, '_', '_', 2, '_', '_'], low=43, art='.')
        if full: s.run(bar, ch, 'v2', ['_', 3, 4, '_', 3, 4], low=57, art='.'); s.hit('bd', bar, n, 'x..x..', loud); s.hit('sn', bar, n, '..x..x', loud * 0.7); s.pad(bar, ch, ('hn',), (60,), '-')
    s.say(STRINGS, 0, 'f'); dance(0, 'Dm Dm A7 Dm', 0.4); s.say('vs', 4, 'f'); s.line('vs', 4, seven(tune)); dance(4, cut(A), 0.45); s.voices(11, seven(tune), ('vs', 0), ('pc', 12)); s.say('pc hn', 11, 'f'); dance(11, cut(A), 0.55, True)
    s.line('v1', 18, seven(wide)); dance(18, cut(B), 0.55, True); s.voices(25, seven(tune), ('v1', 0), ('cl', 0), ('tp', -12)); s.say('cl tp', 25, 'f'); dance(25, cut(A), 0.65, True)
    # Cut in the middle: covers over everything, one music box still going.
    s.hit('cy', 32, 1, 'x..', 0.5); s.say('gl', 33, 'mp'); s.line('gl', 33, 'D6:.5 E6:.5 F6:.5 A6:1 F6:.5 | D6:1.5 r:1.5 | r:3 | D6:.5 E6:.5 F6:.5 A6:1 r:.5'); s.hit('sn', 37, 1, 'xxxxxxxxxxxx', 0.35); s.swell(38, 0.7, 'short')
    s.say(STRINGS + ' tp hn tb tu fl', 38, 'ff'); s.voices(38, tune, ('v1', 0), ('fl', 12), ('tp', -12)); dance(38, A, 0.75, True); s.bass(38, A, ('tu', 'tb'), [0, 1.5], 40, '.')
    s.voices(46, wide, ('v1', 0), ('fl', 0), ('tp', -12)); dance(46, B, 0.75, True); s.bass(46, B, ('tu', 'tb'), [0, 1.5], 40, '.'); s.hit('cy', 46, 8, 'x..|...|...|...', 0.6)
    up = transposed(A, 2); s.voices(54, tune, ('v1', 2), ('fl', 2), ('tp', -10), ('xy', 14)); s.say('xy', 54, 'f'); dance(54, up, 0.85, True); s.bass(54, up, ('tu', 'tb'), [0, 1.5], 40, '.')
    s.voices(62, tune, ('v1', 2), ('ob', 2), ('tp', -10)); s.say('ob', 62, 'f'); dance(62, up, 0.85, True); s.bass(62, up, ('tu', 'tb'), [0, 1.5], 40, '.'); s.hit('cy', 62, 8, 'x..|...|...|...', 0.7); s.hit('gg', 69, 1, '..x', 0.4); s.line('ti', 70, 'A2:1! A2:1! A2:1!'); s.say('ti', 70, 'f')
    return looped(s, 4, kit=1.1, **FAST)


def asking(looped):
    """A fugue with swords: a question in the basses, an answer that will not wait for the end, and at last all the answers together."""
    s = new('Pays qui sait tout, combat', 142, 4, 1)
    M = dict(S='E4:.5. E4:.25 F#4:.25 G4:.5. E4:.5. B4:.5! A4:.25 G4:.25 F#4:.5. D#4:.5. | E4:.5. G4:.25 A4:.25 B4:.5. C5:.5. B4:.5. A4:.5. G4:.5. F#4:.5.', C='B4:1. E5:1. D#5:1! B4:1. | B4:.5. E5:.5. G5:1. E5:.5. C5:.5. D#5:1.', F='G4:2~ F#4:2 | G4:1.5~ E4:.5 A4:1 B4:1', B='E3:1. E3:1. B2:1. B2:1. | E3:1. D3:1. C3:1. B2:1.')
    def block(bar, up, *who):
        for part, voice, octave in who: s.line(part, bar, M[voice], up + 12 * octave)
    def pulse(bar, n, loud=0.4): s.hit('sd', bar, n, 'x.xxx.x.', loud); s.hit('bd', bar, n, 'x...x...', loud * 1.2)
    s.say(STRINGS, 0, 'f'); block(0, 0, ('vc', 'S', -1)); block(2, 7, ('va', 'S', 0), ('vc', 'C', -1)); block(4, 0, ('v2', 'S', 1), ('va', 'C', 0), ('vc', 'F', -1), ('cb', 'B', -1)); block(6, 7, ('v1', 'S', 1), ('v2', 'C', 0), ('va', 'F', 0), ('cb', 'B', -1), ('vc', 'B', 0)); pulse(4, 4, 0.3)
    s.say('bn cl ob fl', 8, 'f'); block(8, 5, ('bn', 'S', -1), ('ob', 'C', 0), ('cb', 'B', -1)); block(10, 5, ('cl', 'S', 0), ('fl', 'C', 1), ('bn', 'B', 0), ('va', 'F', 0)); block(12, 3, ('ob', 'S', 1), ('cl', 'C', 0), ('bn', 'B', 0)); block(14, -2, ('fl', 'S', 2), ('ob', 'C', 1), ('cl', 'F', 0), ('bn', 'B', 0)); s.hit('cv', 8, 8, '..x...x.', 0.35)
    # They all answer before being asked: the head of the question, one beat apart.
    s.say('tp hn tb tu', 16, 'ff'); s.say(STRINGS, 16, 'ff')
    for k in range(4):
        up = [0, 3, 6, 7][k]
        for j, (part, octave) in enumerate((('tb', 0), ('hn', 0), ('tp', 1), ('v1', 2))):
            for at, long, n in ((0, 0.5, 0), (0.5, 0.25, 0), (0.75, 0.25, 2), (1, 1, 3)):
                if j + at + long <= 4: s.note(part, (16 + k) * 4 + j + at, long, 52 + n + up + 12 * octave, '!' if at == 1 else '.')
        s.note('tu', (16 + k) * 4, 4, 40 + up if up < 6 else 28 + up, '!'); s.note('cb', (16 + k) * 4, 4, 28 + up, 't')
    pulse(16, 4, 0.55); s.swell(20, 0.9, 'mid')
    block(20, 0, ('v1', 'S', 2), ('v2', 'C', 1), ('va', 'S', 0), ('vc', 'B', 0), ('cb', 'B', -1), ('hn', 'F', 0), ('tp', 'S', 1)); block(22, 0, ('v1', 'C', 1), ('v2', 'S', 1), ('va', 'S', 0), ('vc', 'B', 0), ('cb', 'B', -1), ('tb', 'S', -1), ('hn', 'F', 0), ('tu', 'B', -1)); pulse(20, 4, 0.7); s.hit('cy', 20, 4, 'x...|....', 0.7)
    # The one it does not know.
    s.say(STRINGS, 24, 'p'); s.pad(24, 'Am7 Bm7 Cmaj7 F#m7b5', ('v1', 'v2', 'va'), (76, 69, 62), 't'); s.say('vs pn', 24, 'f'); s.line('vs', 24, 'E5:2~ C5:1~ A4:1 | D5:3~ F#5:1 | G5:2~ E5:1~ B5:1 | A5:3 r:1'); s.run(24, 'Am7 Bm7 Cmaj7 F#m7b5', 'pn', [0, 2, 3, 4], low=48, art='.'); s.hit('st', 24, 4, 'x.xxx.xxx.xxx.xx', 0.35)
    s.say(STRINGS, 28, 'ff'); block(28, 0, ('vc', 'S', -1), ('cb', 'S', -2), ('bn', 'S', -1)); block(30, 0, ('va', 'S', 0), ('hn', 'S', 0), ('vc', 'C', -1), ('cb', 'B', -1)); pulse(28, 4, 0.5)
    for bar, up in ((32, 0), (34, 5), (36, 2), (38, 0)): block(bar, up, ('v1', 'S', 1), ('fl', 'S', 1), ('v2', 'C', 0), ('ob', 'C', 0), ('va', 'F', 0), ('vc', 'B', 0), ('cb', 'B', -1), ('tb', 'B', 0), ('tp', 'C', 0) if bar < 38 else ('tp', 'S', 1), ('hn', 'F', 0))
    pulse(32, 8, 0.75); s.hit('sn', 32, 8, '....X.......X..x', 0.5); s.hit('cy', 32, 8, 'x...|....', 0.6)
    s.say('ti', 40, 'ff'); s.line('ti', 40, 'E3:.5! E3:.25 E3:.25 E3:.5. B2:.5. E3:.5! E3:.25 E3:.25 B2:1! | E3:.5! E3:.25 E3:.25 E3:.5. B2:.5. E3:.5! E3:.25 E3:.25 B2:1!'); s.bass(40, 'E5 B', ('cb', 'vc'), [0], 40, '!')
    return looped(s, piano=1.7, kit=1.1, **FAST)


def rematch(looped):
    """Two bands, one street, no referee: trumpets on the right, horns and trombones on the left, throwing the same four bars at each other, each time shorter."""
    s = new('Pays ou tout le monde gagne, combat', 148, 4, 2); A = 'D D G A D Bm Em A'; B = 'Bb Bb Eb F Bb Gm Cm F'
    right = 'D5:.5! D5:.25 D5:.25 F#5:.5. A5:.5. F#5:1! D5:1. | A5:1.5! F#5:.5. D5:2! | G5:.5! G5:.25 G5:.25 B5:.5. G5:.5. D5:1! G5:1. | E5:1! C#5:1! A4:2!'
    left = 'F4:1! Bb4:1! D5:1.5 C5:.5 | Bb4:1! F4:1! D4:2 | Eb4:1! G4:1! Bb4:1.5 G4:.5 | A4:1! C5:1! F4:2!'
    drums = 'X..xX.xxX..xXxxx|X.xxX.xxXxxxXxXx'
    def snare(bar, n, loud=0.5): s.hit('sn', bar, n, drums, loud * 0.8); s.hit('bd', bar, n, 'X.x.', loud)
    snare(0, 2, 0.4); s.say('tp hn tb tu', 2, 'f')
    def one(bar, how='.'): s.line('tp', bar, right); s.bass(bar, 'D D G A', ('cb',), [0, 1, 2, 3], 38, how); s.pad(bar, 'D D G A', ('ob', 'cl'), (74, 66), how)
    def two(bar): s.voices(bar, left, ('hn', 0), ('tb', -12)); s.bass(bar, 'Bb Bb Eb F', ('tu', 'bn'), [0, 2], 40, '.')
    s.say('ob cl cb bn', 2, 'f'); one(2); two(6); snare(2, 8); one(10); s.say(STRINGS, 10, 'f'); s.run(10, 'D D G A', 'v1', [3, 4, 5, 4], step=0.25, low=62, art='.'); two(14); s.run(14, 'Bb Bb Eb F', 'v1', [3, 4, 5, 4], step=0.25, low=62, art='.'); snare(10, 8, 0.6)
    # Shorter and shorter.
    r, l = right.split(' | '), left.split(' | ')
    s.line('tp', 18, r[0]); s.voices(19, l[0], ('hn', 0), ('tb', -12)); s.line('tp', 20, r[2]); s.voices(21, l[2], ('hn', 0), ('tb', -12)); snare(18, 4, 0.6)
    s.line('tp', 22, 'A5:1! r:1 A5:1! r:1 | A5:1! r:1 A5:1! r:1')
    s.voices(22, 'r:1 F4:1! r:1 F4:1! | r:1 F4:1! r:1 F4:1!', ('hn', 0), ('tb', 0)); s.hit('bd', 22, 2, 'XXXX', 0.7); s.hit('cy', 22, 2, 'xxxx', 0.6)
    s.pad(24, 'Bb7', ('tp', 'hn', 'tb'), (74, 65, 58), '!'); s.hit('gg', 24, 1, 'X...', 0.7); s.hit('rt', 25, 1, 'x...', 0.5); s.say('tp hn tb', 24, 'ff')
    # Somebody whistles while tying a shoe.
    s.say('pc', 26, 'mf'); s.line('pc', 26, 'D6:.5. D6:.25 D6:.25 F#6:.5. A6:.5. F#6:1 D6:1. | A6:1.5 F#6:.5. D6:2'); s.hit('st', 26, 4, 'x..xx.xxx..xxxxx', 0.3); s.say('bn', 28, 'mf'); s.line('bn', 28, 'F3:1. Bb3:1. D4:1.5 C4:.5 | Bb3:1. F3:1. D3:2'); s.swell(30, 0.7, 'short')
    s.say(STRINGS + ' tp hn tb tu fl', 30, 'ff'); wide = 'F#5:2~ A5:2 | D6:3~ A5:1 | B5:2~ G5:2 | A5:3 E5:1 | F#5:2~ A5:2 | D6:2~ B5:2 | G5:1~ B5:1~ E6:2 | C#6:4'
    s.voices(30, wide, ('v1', 0), ('fl', 0)); s.line('tp', 30, ' | '.join(['r:2 D5:.5! D5:.25 D5:.25 F#5:.5. A5:.5.', 'r:4'] * 4)); s.line('hn', 30, 'D4:1! F#4:1! A4:2 | r:4 | D4:1! G4:1! B4:2 | r:4 | D4:1! F#4:1! A4:2 | r:4 | E4:1! G4:1! B4:2 | A4:2! C#5:2!'); s.pad(30, A, ('v2', 'va'), (69, 62), 't'); s.pad(30, A, ('tb',), (55,), '-'); s.bass(30, A, ('cb', 'vc', 'tu'), [0, 1, 2, 3], 38, '.'); snare(30, 8, 0.7); s.hit('cy', 30, 8, 'x...|....', 0.7)
    s.line('tp', 38, right + ' | ' + right); s.line('hn', 38, 'r:2 A4:1! F#4:1! | D4:2 A4:2 | r:2 B4:1! G4:1! | E4:2! A4:2! | r:2 A4:1! F#4:1! | D4:2 F#4:2 | r:2 B4:1! G4:1! | E4:2! C#5:2!'); s.run(38, 'D D G A D D G A', 'v1', [5, 6, 7, 6], step=0.25, low=62, art='.'); s.pad(38, 'D D G A D D G A', ('v2', 'va', 'tb'), (69, 62, 55), '.'); s.bass(38, 'D D G A D D G A', ('cb', 'vc', 'tu'), [0, 1, 2, 3], 38, '.'); snare(38, 8, 0.8); s.hit('cy', 38, 8, 'x.x.', 0.5)
    return looped(s, kit=1.1, **FAST)


def contrary(looped):
    """A machine of small hammers, three and three and two. What the basses take down, the trumpets carry up; it never stops, it only turns another wheel."""
    s = new('Pays ou tout le monde est d accord, combat', 152, 4, -1); CELL = [0, 2, 4, 1, 3, 5, 2, 4]; G = 'X..x..x.'
    lands = ['Dm7', 'Dm7', 'Bbmaj7', 'Bbmaj7', 'Gm7', 'Gm7', 'Ebmaj7', 'A7']; ups = ['D5:4~ | F5:4', 'D5:4~ | F5:4', 'F5:4~ | A5:4', 'D5:4~ | A5:4', 'G5:4~ | Bb5:4', 'Bb5:4~ | D6:4', 'Bb5:4~ | G5:4', 'G5:4~ | E5:4']; downs = ['D4:4~ | A3:4', 'F3:4~ | D3:4', 'D4:4~ | Bb3:4', 'F3:4~ | D3:4', 'G3:4~ | F3:4', 'D3:4~ | G2:4', 'Eb3:4~ | G3:4', 'C#3:4~ | A2:4']
    def wheel(bar, name, n, who, turn=0):
        four, plain = ' '.join([name] * n), ' '.join([name.replace('maj7', '').replace('m7', 'm')] * n)
        for k, (part, low) in enumerate(who): c = CELL[(k * 3 + turn) % 8:] + CELL[:(k * 3 + turn) % 8]; s.run(bar, plain if part in ('vc', 'va') else four, part, c, step=0.5 if part in ('pl', 'vc', 'va') else 0.25, low=low, art='.')
    s.say('mb xy pn pl va vc', 0, 'f'); wheel(0, 'Dm7', 2, [('mb', 53)]); wheel(2, 'Dm7', 2, [('mb', 53), ('xy', 65)]); s.hit('ll', 2, 2, G, 0.4)
    for k, name in enumerate(lands):
        bar = 4 + 2 * k; wheel(bar, name, 2, [('mb', 53), ('xy', 65)] + ([('pn', 60)] if k > 3 else []), k); s.hit('ll', bar, 2, G, 0.45); s.hit('bd', bar, 2, G, 0.45); s.hit('tk', bar, 2, 'xxxxxxxx', 0.4); s.bass(bar, f'{name} {name}', ('cb',), [0, 1.5, 3], 38, '.')
        s.say('cl cs', bar, 'f'); s.line('cl', bar, ups[k]); s.line('cs', bar, downs[k])
    for k, name in enumerate(lands):
        bar = 20 + 2 * k; wheel(bar, name, 2, [('mb', 53), ('xy', 65), ('pn', 60), ('va', 52), ('vc', 38)], k + 1); s.hit('lo', bar, 2, G, 0.6); s.hit('bd', bar, 2, G, 0.6); s.hit('sn', bar, 2, '....x.......x.xx', 0.45); s.bass(bar, f'{name} {name}', ('cb', 'tu'), [0, 1.5, 3], 38, '.')
        s.say('tp tb hn', bar, 'f'); s.line('tp', bar, ups[k], -12); s.line('tb', bar, downs[k] if '2:' not in downs[k] else downs[k].replace('G2', 'G3').replace('A2', 'A3')); plain = name.replace('maj7', '').replace('m7', 'm'); s.pad(bar, f'{plain} {plain}', ('hn',), (62,), '-')
    # Agreed.
    s.say('v1 v2 va vc cb tp hn tb pl pn', 36, 'ff'); same = ' | '.join(['D4:.5! D4:1. D4:.5! D4:1. D4:1.'] * 4); s.voices(36, same, ('v1', 12), ('v2', 0), ('va', 0), ('vc', -12), ('tb', -12), ('tp', 0), ('hn', 0), ('pn', 12), ('pl', -12)); s.hit('sn', 36, 4, G, 0.6); s.hit('bd', 36, 4, G, 0.7); s.hit('an', 36, 4, 'x.......', 0.4); s.swell(40, 0.8, 'short')
    order = [6, 7, 4, 5, 2, 3, 0, 7]
    for k, i in enumerate(order):
        bar, name = 40 + 2 * k, lands[i]; wheel(bar, name, 2, [('mb', 53), ('xy', 65), ('pn', 60), ('va', 52), ('vc', 38)], k + 3); s.hit('lo', bar, 2, G, 0.7); s.hit('bd', bar, 2, G, 0.75); s.hit('sn', bar, 2, 'x..xx..xx..xx.xx', 0.45); s.bass(bar, f'{name} {name}', ('cb', 'tu'), [0, 1.5, 3], 38, '.')
        s.voices(bar, ups[i], ('v1', 0), ('fl', 0), ('hn', -12)); s.say('v1 fl hn tb', bar, 'ff'); s.line('tb', bar, downs[i] if '2:' not in downs[i] else downs[i].replace('G2', 'G3').replace('A2', 'A3')); plain = name.replace('maj7', '').replace('m7', 'm'); s.pad(bar, f'{plain} {plain}', ('tp',), (69,), '.', cut=2.5)
        if k % 2 == 0: s.hit('cy', bar, 1, 'x...', 0.6)
    return looped(s, piano=1.4, kit=1.7, **FAST)


def unbroken(looped):
    """Everything here is up on a shelf: hammers on glass, very fast and very high; and below, something large that ought not to be moving. Each time it leans, something breaks."""
    s = new('Pays ou rien ne casse, combat', 186, 3, 1); A, B = 'Em Em C C Am Am B7 B7', 'Cmaj7 Cmaj7 Am7 Am7 F#m7b5 F#m7b5 B7 B7'
    tune = 'E6:.5. B5:.5. G5:.5. B5:.5. E6:.5. F#6:.5. | G6:1. E6:1. r:1 | E6:.5. C6:.5. G5:.5. C6:.5. E6:.5. F#6:.5. | G6:1. C6:1. r:1 | A6:.5. E6:.5. C6:.5. E6:.5. A6:.5. G6:.5. | F#6:1. E6:1. r:1 | D#6:.5. B5:.5. F#5:.5. B5:.5. D#6:.5. F#6:.5. | A6:1. F#6:1. r:1'
    low = 'E3:2~ G3:1 | F#3:1.5 E3:1.5 | C3:3 | E3:2 G3:1 | A3:2~ C4:1 | B3:1.5 A3:1.5 | F#3:2~ A3:1 | B3:3'
    def lean(bar, loud): s.hit('bd', bar, 1, 'X..', loud); s.hit('an', bar, 1, 'x..', loud * 0.7); s.hit('bt', bar, 1, 'x..', loud); s.hit('tk', bar, 1, '.xx.x.', loud); s.hit('gg', bar, 1, 'o..', loud * 0.7)
    s.say('pn gl xy', 0, 'f'); s.hit('tk', 0, 4, 'x.x.x.', 0.4); s.run(0, 'Em Em Em Em', 'pn', [0, 2, 4, 1, 3, 5], low=76, art='.')
    s.line('gl', 4, tune); s.run(4, A, 'pn', [0, 2, 4, 1, 3, 5], low=76, art='.'); s.hit('tk', 4, 8, 'x.x.x.', 0.4); s.say('cb vc', 8, 'p'); s.bass(8, 'Am Am B7 B7', ('cb',), None, 36, 't')
    s.say('cb vc bc tb tu', 12, 'mf'); s.voices(12, low, ('vc', 0), ('bc', 0)); s.bass(12, A, ('cb',), None, 36, 't'); s.line('xy', 12, tune); s.run(12, A, 'pn', [0, 2, 4, 1, 3, 5], low=76, art='.'); s.hit('bd', 12, 8, 'x..|...', 0.45); s.say('v1 v2', 12, 'mf'); s.run(12, A, 'v1', ['_', 4, '_', 5, '_', 4], low=76, art='.')
    lean(20, 0.7); s.hit('sb', 21, 1, 'x.x...', 0.4)
    s.say('v1 v2 va vc cb tb tu hn', 22, 'f'); s.voices(22, low, ('tb', 0), ('vc', 0), ('hn', 12)); s.bass(22, A, ('cb', 'tu'), [0], 36, '!'); s.run(22, A, 'v1', [4, 2, 5, 3, 6, 4], low=74, art='.'); s.run(22, A, 'v2', [2, 4, 3, 5, 4, 6], low=67, art='.'); s.run(22, A, 'pn', [0, 2, 4, 1, 3, 5], low=76, art='.'); s.hit('bd', 22, 8, 'X..x..', 0.6); s.hit('st', 22, 8, 'xxxxxx', 0.4)
    # Two against three: which of them is falling?
    s.say('fl', 30, 'f'); s.line('v1', 30, 'B5:1.5! G5:1.5! | E6:1.5! B5:1.5! | C6:1.5! A5:1.5! | E6:1.5! C6:1.5! | A5:1.5! E5:1.5! | C6:1.5! A5:1.5! | B5:1.5! F#5:1.5! | D#6:3!'); s.line('fl', 30, 'G6:1. E6:1. B5:1. | C6:1. E6:1. G6:1. | A6:1. G6:1. E6:1. | C6:1. E6:1. G6:1. | A6:1. E6:1. C6:1. | F#6:1. E6:1. C6:1. | A6:1. F#6:1. D#6:1. | B5:1. D#6:1. F#6:1.'); s.pad(30, B, ('v2', 'va'), (69, 62), 't'); s.bass(30, B, ('cb', 'vc'), [0, 1.5], 38, '.'); s.hit('bd', 30, 8, 'x..x..', 0.5); s.hit('tk', 30, 8, 'x.x.x.', 0.5); s.hit('sl', 30, 8, 'x.x.x.', 0.3); s.say('hn', 30, 'f'); s.pad(30, B, ('hn',), (59,))
    lean(38, 0.85); lean(40, 0.6); s.say('gl', 41, 'p'); s.line('gl', 41, 'r:2 B6:1'); s.hit('cv', 43, 1, '..x', 0.3)
    s.say(STRINGS + ' tb tu hn tp', 44, 'ff'); s.voices(44, low, ('tb', 0), ('hn', 12), ('vc', 0)); s.line('tp', 44, 'E5:2~ G5:1 | F#5:1.5 E5:1.5 | C5:3 | E5:2 G5:1 | A5:2~ C6:1 | B5:1.5 A5:1.5 | F#5:2~ A5:1 | B5:3'); s.bass(44, A, ('cb', 'tu'), [0, 1, 2], 36, '.'); s.line('gl', 44, tune); s.line('xy', 44, tune); s.run(44, A, 'v1', [4, 2, 5, 3, 6, 4], low=74, art='.'); s.run(44, A, 'v2', [2, 4, 3, 5, 4, 6], low=67, art='.'); s.pad(44, A, ('va',), (62,), 't'); s.hit('bd', 44, 8, 'X..x.x', 0.75); s.hit('sn', 44, 8, 'x.xx.x', 0.45); s.hit('cy', 44, 8, 'x..|...|...|...', 0.7)
    s.line('v1', 52, 'B5:1.5! G5:1.5! | E6:1.5! B5:1.5! | C6:1.5! A5:1.5! | E6:1.5! C6:1.5! | A5:1.5! E5:1.5! | C6:1.5! A5:1.5! | B5:1.5! F#5:1.5! | D#6:3!'); s.pad(52, B, ('v2', 'va', 'tp'), (71, 62, 67), 't'); s.pad(52, B, ('hn', 'tb'), (62, 55), '-'); s.bass(52, B, ('cb', 'vc', 'tu'), [0, 1.5], 38, '.'); s.run(52, B, 'xy', [4, 2, 3, 1, 3, 2], low=72, art='.'); s.hit('bd', 52, 8, 'X..X..', 0.75); s.hit('sn', 52, 8, 'x..x.x', 0.45); lean(60, 0.9); s.run(61, 'Em Em Em', 'pn', [0, 2, 4, 1, 3, 5], low=76, art='.'); s.hit('tk', 61, 3, 'x.x.x.', 0.4)
    return looped(s, 4, piano=1.5, kit=1.1, **FAST)


def threshold(looped):
    """A slip jig through every door of the house: nine quavers, a fiddle in front, hands on the drum, and the brass that comes in without knocking."""
    s = new('Pays grand ouvert, combat', 208, 4.5, 2); A, B = 'Bm Bm A A Bm G Em F#', 'D A G D Bm G Em F#'
    tune = 'B4:.5 C#5:.5 D5:.5 F#5:1 D5:.5 B4:1 F#4:.5 | B4:.5 D5:.5 F#5:.5 B5:1 F#5:.5 D5:1 F#5:.5 | A5:.5 G5:.5 F#5:.5 E5:1 C#5:.5 A4:1 C#5:.5 | E5:1 C#5:.5 A5:1 E5:.5 C#5:1.5 | B4:.5 C#5:.5 D5:.5 F#5:1 D5:.5 B4:1 F#4:.5 | G4:.5 B4:.5 D5:.5 G5:1 F#5:.5 E5:1 D5:.5 | G5:.5 F#5:.5 E5:.5 B4:1 E5:.5 G5:1 E5:.5 | F#5:1 C#5:.5 A#4:1.5 F#4:1.5'
    wide = 'F#5:3~ A5:1.5 | E5:3~ C#5:1.5 | D5:3~ B4:1.5 | A4:4.5 | D5:3~ F#5:1.5 | B5:3~ G5:1.5 | E5:1.5~ G5:1.5~ B5:1.5 | A#5:3! F#5:1.5!'
    def hands(bar, n, loud=0.5): s.hit('lo', bar, n, 'X..x..x..', loud); s.hit('mi', bar, n, '.ox.ox.xx', loud * 0.8)
    def floor(bar, ch, full=False):
        s.bass(bar, ch, ('cb',), [0, 1.5, 3], 38, '.'); s.run(bar, ch, 'va', ['_', 2, 3], low=54, art='.')
        if full: s.run(bar, ch, 'vc', [0, 2, 2, 0, 2, 2, 1, 2, 2], low=40, art='.'); s.hit('bd', bar, len(ch.split()), 'X..x..x..', 0.6); s.hit('tm', bar, len(ch.split()), 'x.xx.xx.x', 0.5)
    hands(0, 2, 0.4); s.hit('ll', 1, 1, '......xxx', 0.5); s.say('vs', 2, 'ff'); s.line('vs', 2, tune); hands(2, 8, 0.45); s.say('va cb vc', 6, 'f'); floor(6, 'Bm G Em F#')
    s.say('pc', 10, 'f'); s.voices(10, tune, ('vs', 0), ('pc', 12)); hands(10, 8, 0.55); floor(10, A, True)
    s.say('hn tb v1 v2', 18, 'f'); s.voices(18, wide, ('hn', -12), ('v1', 0)); s.run(18, B, 'v2', [2, 3, 4, 5, 4, 3, 4, 3, 2], low=57, art='.'); hands(18, 8, 0.55); floor(18, B, True); s.pad(18, B, ('tb',), (55,), '-')
    # A door: silence. Another: silence. The third is the wrong one.
    s.hit('ll', 26, 1, 'x..x..x..', 0.7); s.hit('ll', 28, 1, 'x..x..x..', 0.8); s.say('bc', 27, 'mf'); s.line('bc', 27, 'r:1.5 F#3:1.5 G3:1.5'); s.line('bc', 29, 'r:1.5 G3:1.5 A#3:1.5'); s.hit('rb', 29, 1, 'x........', 0.6); s.hit('bd', 30, 1, 'X........', 0.8); s.hit('gg', 30, 1, 'x........', 0.6)
    s.say('ob', 31, 'f'); s.voices(31, tune, ('ob', 0)); s.voices(32, ' | '.join(tune.split(' | ')[:7]), ('cl', -12)); s.say('cl', 32, 'f'); hands(31, 8, 0.45); s.bass(31, A, ('cb',), [0, 1.5, 3], 38, '.')
    s.swell(39, 0.8, 'mid'); s.say(STRINGS + ' tp hn tb tu fl', 39, 'ff'); s.voices(39, tune, ('v1', 12), ('fl', 12), ('tp', 0)); hands(39, 8, 0.7); floor(39, A, True); s.pad(39, A, ('v2',), (69,), 't'); s.pad(39, A, ('hn', 'tb'), (62, 55), '-'); s.bass(39, A, ('tu',), [0, 1.5, 3], 36, '.'); s.hit('sn', 39, 8, 'x..x..x.x', 0.45); s.hit('cy', 39, 8, 'x........|.........|.........|.........', 0.7)
    s.voices(47, wide, ('v1', 12), ('tp', 0), ('hn', -12)); s.line('vs', 47, 'D5:.5 F#5:.5 A5:.5 D6:1 A5:.5 F#5:1 D5:.5 | C#5:.5 E5:.5 A5:.5 C#6:1 A5:.5 E5:1 C#5:.5 | B4:.5 D5:.5 G5:.5 B5:1 G5:.5 D5:1 B4:.5 | A4:.5 D5:.5 F#5:.5 A5:1 F#5:.5 D5:1 A4:.5 | B4:.5 D5:.5 F#5:.5 B5:1 F#5:.5 D5:1 B4:.5 | B4:.5 D5:.5 G5:.5 B5:1 G5:.5 D5:1 B4:.5 | B4:.5 E5:.5 G5:.5 B5:1 G5:.5 E5:1 B4:.5 | A#4:.5 C#5:.5 F#5:.5 A#5:1 F#5:.5 C#5:1 A#4:.5'); hands(47, 8, 0.7); floor(47, B, True); s.pad(47, B, ('v2', 'tb'), (69, 55), 't'); s.bass(47, B, ('tu',), [0, 1.5, 3], 36, '.'); s.hit('sn', 47, 8, 'x..x..x.x', 0.45); s.hit('cy', 47, 1, 'X........', 0.6)
    return looped(s, kit=1.1, **FAST)


def chalk(looped):
    """Four bars in the basses that nobody can erase. Every four bars one more hand writes over them, and all of it stays, until the slate is white."""
    s = new('Pays ou rien ne s efface, combat', 138, 4, 0); G = 'Am G F E'
    ground = 'A2:.5. A2:.5. C3:.5. A2:.5. E3:1! D3:.5. C3:.5. | B2:.5. B2:.5. D3:.5. B2:.5. G3:1! F3:.5. D3:.5. | A2:.5. A2:.5. C3:.5. F3:.5. A3:1! G3:.5. F3:.5. | E3:.5. E3:.5. G#3:.5. B3:.5. E3:1! E3:.5. E3:.5.'
    layers = [
        ('va', 'E4:.5. r:.5 E4:.25. E4:.25. r:.5 E4:.5. r:.5 E4:1! | D4:.5. r:.5 D4:.25. D4:.25. r:.5 D4:.5. r:.5 D4:1! | C4:.5. r:.5 C4:.25. C4:.25. r:.5 C4:.5. r:.5 C4:1! | B3:.5. r:.5 B3:.25. B3:.25. r:.5 B3:.5. r:.5 B3:1!'),
        ('cl', 'A4:1.5 B4:.5 C5:2 | B4:1.5 C5:.5 D5:2 | C5:1.5 D5:.5 F5:2 | E5:3! r:1'),
        ('v2', 'r:1 A4:.25 C5:.25 E5:.5. r:1 A4:.25 C5:.25 E5:.5. | r:1 G4:.25 B4:.25 D5:.5. r:1 G4:.25 B4:.25 D5:.5. | r:1 A4:.25 C5:.25 F5:.5. r:1 A4:.25 C5:.25 F5:.5. | r:1 G#4:.25 B4:.25 E5:.5. r:1 G#4:.25 B4:.25 E5:.5.'),
        ('hn', 'E4:4~ | D4:2~ G4:2 | F4:4~ | E4:2 G#4:2'),
        ('v1', 'C6:1! B5:.5. A5:.5. E5:2 | D6:1! C6:.5. B5:.5. G5:2 | F6:1! E6:.5. C6:.5. A5:2 | G#5:1! B5:1! E6:2!'),
        ('xy', 'E6:.5. r:1.5 A6:.5. r:1.5 | D6:.5. r:1.5 G6:.5. r:1.5 | C6:.5. r:1.5 F6:.5. r:1.5 | B5:.5. r:1.5 E6:.5. r:1.5'),
        ('tb', 'r:2 A3:1! A3:1! | r:2 G3:1! G3:1! | r:2 F3:1! F3:1! | r:2 E3:1! E3:1!'),
        ('tp', 'A5:3~ E5:1 | G5:3~ D5:1 | A5:2~ F5:2 | E5:2! G#5:2!'),
        ('fl', 'E6:.25 F6:.25 E6:.25 F6:.25 E6:1 A6:2 | D6:.25 E6:.25 D6:.25 E6:.25 D6:1 G6:2 | C6:.25 D6:.25 C6:.25 D6:.25 C6:1 F6:2 | B5:.25 C6:.25 B5:.25 C6:.25 B5:1 E6:2')]
    s.hit('st', 0, 60, 'x.xxx.x.x.xxx.xx', 0.3); s.say('vc cb', 0, 'f'); s.say(' '.join(p for p, _ in layers), 0, 'mf'); bar = 0
    def write(bar, count, up=0):
        s.line('vc', bar, ground, up); s.bass(bar, transposed(G, up), ('cb',), [0, 1, 2, 3], 36, '.')
        for part, text in layers[:count]: s.line(part, bar, text, up)
    for count in range(10):
        if count > 4: s.hit('bd', bar, 4, 'x...x.x.', 0.35 + 0.04 * count)
        if count > 6: s.hit('sn', bar, 4, '....X.......X.xx', 0.05 * count)
        write(bar, count); bar += 4
    s.say('vc cb ' + ' '.join(p for p, _ in layers), 28, 'f')
    # Somebody wipes the slate with a sleeve. It was written underneath too.
    s.hit('gs', bar, 1, 'x...', 0.8); s.hit('gs', bar + 1, 1, 'x...', 0.8); s.say('cs', bar, 'mf'); s.line('cs', bar, 'A3:1.5 B3:.5 C4:2 | B3:1.5 C4:.5 D4:2 | C4:1.5 D4:.5 F4:2 | E4:3 r:1'); s.bass(bar, G, ('cb',), [0], 36, '.'); bar += 4; s.swell(bar, 0.9, 'mid')
    s.say('tu', bar, 'f'); s.say('vc cb ' + ' '.join(p for p, _ in layers), bar, 'ff')
    for up in (3, 3, 0, 0):
        write(bar, 9, up); s.bass(bar, transposed(G, up), ('tu',), [0, 2], 36, '.'); s.hit('bd', bar, 4, 'X..xX.x.', 0.7); s.hit('sn', bar, 4, '....X.......X.xx', 0.55); s.hit('cy', bar, 4, 'x...|....', 0.6); bar += 4
    return looped(s, kit=1.8, **FAST)


def franc(looped):
    """No harmony at all: everybody plays the same line, bare, in octaves, and only the drums dare to contradict them."""
    s = new('Pays ou l on ne ment plus, combat', 126, 4, -1)
    one = 'D4:.5! D4:.5. F4:.5. D4:.5. G4:.5! F4:.5. D4:.5. C4:.5. | D4:.5! D4:.5. A4:.5. G4:.5. F4:1! r:1 | D4:.5! D4:.5. F4:.5. D4:.5. Bb4:.5! A4:.5. G4:.5. F4:.5. | A4:1! G4:.5. E4:.5. D4:1! r:1'
    two = 'A4:1! C5:.5. A4:.5. D5:1! A4:1. | r:.5 G4:.5! A4:.5. C5:.5. A4:1! r:1 | F4:1! A4:.5. F4:.5. Bb4:1! F4:1. | r:.5 E4:.5! F4:.5. G4:.5. A4:1! r:1'
    long = 'D4:3~ F4:1 | E4:3 r:1 | G4:3~ A4:1 | F4:2 E4:2 | D4:3~ A4:1 | C5:3 r:1 | Bb4:2~ G4:2 | A4:4'
    def drums(bar, n, loud=0.5, k=0): s.hit('bd', bar, n, ['X..x..x.', 'X.xX..x.', 'X..X..X.'][k], loud); s.hit('sd', bar, n, ['....x..x|..x...x.', '..x..x..|x..x..xx', 'x.xx.xx.'][k], loud * 0.8); s.hit('lo', bar, n, '..x...xx..x.x...', loud * 0.7)
    drums(0, 2, 0.45); s.say('vc va cb', 2, 'f'); s.voices(2, one, ('vc', -12), ('cb', -12), ('va', 0)); s.hit('bd', 2, 4, 'x.......', 0.4)
    s.say('hn tb bn', 6, 'f'); s.voices(6, two, ('hn', 0), ('tb', -12), ('bn', -12)); drums(6, 4, 0.4)
    s.voices(10, one, ('vc', -12), ('cb', -12), ('va', 0), ('v2', 0), ('v1', 12), ('bn', -12)); s.say('v1 v2', 10, 'f'); drums(10, 4, 0.55); s.voices(14, two, ('hn', 0), ('tb', -12), ('tp', 0), ('va', 0), ('vc', -12)); s.say('tp', 14, 'f'); drums(14, 4, 0.6, 1)
    # The drums have the floor.
    s.hit('lo', 18, 4, 'X.xX.xx.X.xxX.x.', 0.6); s.hit('mi', 18, 4, '..x..x.xx..x.xx.', 0.55); s.hit('hi', 18, 4, '....X.....x...Xx|x...X..x..x.X.xx', 0.55); s.hit('bd', 18, 4, 'X.......X..x....', 0.6); s.hit('br', 18, 4, '........x.......', 0.35)
    s.say('ob cs', 22, 'f'); s.voices(22, long, ('ob', 12), ('cs', -12)); s.hit('lo', 22, 8, 'x..x..x.', 0.4); s.hit('tk', 22, 8, '..x...x.', 0.4); s.swell(30, 0.7, 'mid')
    s.say(STRINGS + ' hn tb tp tu fl ob', 30, 'ff')
    for bar, text in ((30, one), (34, one), (38, two)): s.voices(bar, text, ('v1', 12), ('v2', 0), ('va', 0), ('vc', -12), ('hn', 0), ('tb', -12), ('tp', 12 if text is one else 0), ('ob', 12), ('fl', 24), ('cb', -12) if text is one else ('bn', -12))
    drums(30, 12, 0.75, 2); s.hit('cy', 30, 12, 'x...|....|....|....', 0.7); s.hit('sn', 30, 12, '....X.......X...', 0.5)
    s.voices(42, long, ('v1', 12), ('tp', 0), ('hn', 0), ('tb', -12), ('vc', -12), ('fl', 12)); s.run(42, 'D5 D5 D5 D5 D5 D5 D5 D5', 'va', [2, 2], low=50, art='.'); drums(42, 8, 0.75, 1); s.hit('gg', 50, 1, 'x...', 0.5); s.hit('bd', 51, 1, 'X.......', 0.6)
    s.voices(52, one, ('bn', -12), ('cl', 0)); s.say('cl', 52, 'f'); drums(52, 4, 0.4)
    return looped(s, kit=2, **FAST)


def appel(looped):
    """A hunt by night. The horns call, the woods give the call back a little late; one can no longer tell which are the hounds. For four bars nobody calls at all, and one hears the hooves."""
    s = new('Pays ou l on n appelle personne, combat', 180, 3, 1); A, B = 'Em Em G G Am Am B B', 'C C G G Am Em F#dim7 B'
    call = 'E4:1. E4:.5. B4:1. B4:.5. | E5:1.5! B4:1.5! | D4:1. D4:.5. B4:1. B4:.5. | D5:1.5! B4:1.5! | E4:1. A4:.5. C5:1. A4:.5. | E5:1.5! C5:1.5! | F#4:1. B4:.5. D#5:1. B4:.5. | D#5:3!'
    wide = 'G5:2~ E5:1 | C6:3 | B5:2~ G5:1 | D5:3 | E5:2~ A5:1 | G5:3 | A5:2~ F#5:1 | B5:3'
    def hooves(bar, ch, loud=0.45, full=False):
        n = len(ch.split()); s.hit('ll', bar, n, 'x.xx.x', loud); s.hit('lo', bar, n, 'x..x.x', loud); s.run(bar, ch, 'vc', [0, '_', 0, 2, '_', 0], low=40, art='.'); s.bass(bar, ch, ('cb',), [0, 1.5], 38, '.')
        if full: s.run(bar, ch, 'va', [2, '_', 2, 3, '_', 2], low=52, art='.'); s.run(bar, ch, 'v2', [3, '_', 3, 4, '_', 3], low=57, art='.'); s.hit('bd', bar, n, 'X..x..', loud); s.hit('sn', bar, n, 'x.xx.x|x.xxxx', loud * 0.6)
    s.say(STRINGS, 0, 'f'); hooves(0, 'Em Em Em Em', 0.35); s.say('hn', 4, 'f'); s.line('hn', 4, call); hooves(4, A); s.say('tp', 5, 'p'); s.line('tp', 6, 'r:1.5 E5:1.5 | B4:1.5 r:1.5 | r:1.5 D5:1.5 | B4:1.5 r:1.5 | r:1.5 E5:1.5 | C5:1.5 r:1.5')
    s.say('tb v1', 12, 'f'); s.line('hn', 12, call); s.line('v1', 12, 'r:1.5 E6:.5. D6:.5. B5:.5. | G5:1.5! r:1.5 | r:1.5 D6:.5. B5:.5. G5:.5. | D5:1.5! r:1.5 | r:1.5 E6:.5. C6:.5. A5:.5. | E5:1.5! r:1.5 | r:1.5 D#6:.5. B5:.5. A5:.5. | F#5:3!'); s.pad(12, A, ('tb',), (55,), '-'); hooves(12, A, 0.5, True)
    s.say('ob fl', 20, 'f'); s.voices(20, wide, ('v1', 0), ('ob', 0)); hooves(20, B, 0.5, True); s.pad(20, B, ('hn',), (59,)); s.line('fl', 21, 'r:1.5 G6:.25 F#6:.25 E6:.5 C6:.5 | r:3 | r:1.5 D6:.25 E6:.25 D6:.5 B5:.5 | r:3 | r:1.5 E6:.25 F#6:.25 G6:.5 B6:.5 | r:3 | r:1.5 F#6:.25 G6:.25 A6:.5 B6:.5')
    # Only hooves. Then very far away, two notes.
    s.hit('ll', 28, 6, 'x.xx.x', 0.4); s.hit('lo', 28, 6, 'x..x.x', 0.4); s.hit('cw', 28, 6, '...o..|......', 0.3); s.say('hn', 30, 'p'); s.line('hn', 30, 'D5:1~ B4:2 | r:3'); s.say('tp', 32, 'pp'); s.line('tp', 32, 'D5:1~ B4:2 | r:3'); s.swell(34, 0.9, 'long'); s.say('ti', 32, 'p'); s.line('ti', 32, 'B2:3 | B2:3', art='t'); s.say('ti', 32.2, 'cresc')
    s.say('hn tp tb tu fl ob ' + STRINGS, 34, 'ff'); s.line('hn', 34, call); s.line('tp', 34, 'r:1.5 B4:.5. E5:.5. G5:.5. | G5:1.5! E5:1.5! | r:1.5 B4:.5. D5:.5. G5:.5. | G5:1.5! D5:1.5! | r:1.5 C5:.5. E5:.5. A5:.5. | A5:1.5! E5:1.5! | r:1.5 B4:.5. D#5:.5. F#5:.5. | A5:3!'); s.line('v1', 34, 'E6:1.5! B5:1.5 | G5:1. B5:.5. E6:1.5! | D6:1.5! B5:1.5 | G5:1. B5:.5. D6:1.5! | E6:1.5! C6:1.5 | A5:1. C6:.5. E6:1.5! | D#6:1.5! B5:1.5 | F#5:1. A5:.5. B5:1.5!'); s.pad(34, A, ('tb',), (55,), '-'); s.bass(34, A, ('tu',), [0, 1.5], 36, '.'); hooves(34, A, 0.7, True); s.hit('cy', 34, 8, 'x..|...|...|...', 0.7)
    s.voices(42, wide, ('v1', 12), ('tp', 0), ('hn', -12)); hooves(42, B, 0.7, True); s.pad(42, B, ('tb',), (55,), '-'); s.bass(42, B, ('tu',), [0, 1.5], 36, '.')
    up = transposed(A, 3)
    s.voices(50, call, ('tp', 3), ('tb', -9)); s.voices(50, call, ('v1', 15), ('ob', 3)); s.pad(50, up, ('hn',), (62,), '-'); hooves(50, up, 0.75, True); s.bass(50, up, ('tu',), [0, 1.5], 36, '.'); s.hit('cy', 50, 8, 'x..|...|...|...', 0.7); s.say(STRINGS, 58, 'mf'); hooves(58, 'Am Am B B', 0.4); s.line('hn', 58, 'D5:1~ B4:2 | r:3 | D5:1~ B4:2 | r:3'); s.say('hn', 58, 'mf')
    return looped(s, 4, kit=1.1, **FAST)


CLASHES = dict(nearly=nearly, ball=ball, counting=counting, platform=platform, whisper=whisper, backwards=backwards, someday=someday, asking=asking, rematch=rematch, contrary=contrary, unbroken=unbroken, threshold=threshold, chalk=chalk, franc=franc, appel=appel)
