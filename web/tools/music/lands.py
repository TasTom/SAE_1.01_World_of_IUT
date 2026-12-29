"""Les quinze pays de la Terre sans nom : quinze genres, et pas deux formes pareilles.

Piano et violoncelle, valse de bal, scherzo, chanson de train, choeur seul, palindrome, valse a cinq
temps, fugue, deux fanfares, musique repetitive, verre, gigue, bolero, air tout nu, nuit de cors.
"""
from score import Score, chord, near

STRINGS = 'v1 v2 va vc cb'
FLOW, WAVE = [0, 2, 3, 4, 5, 4, 3, 2], [0, 2, 4, 5, 6, 5, 4, 2]


def new(title, bpm, beats=4, sharps=0):
    return Score(title, bpm, beats, sharps, strict=True)


def nearly(looped):
    """A piano says something. A cello says it again from memory, nearly right, so that the harmony has to follow the mistake; a vibraphone does no better. At the end everybody says it together, each their own way, and it is the finest of all."""
    s = new('Les A-Peu-Pres', 80, 4, -4); LEFT = 'b.c.c...'
    A, W, V, B = 'Fm Fm Bbm6 Fm Fm Db C7 Fm', 'F Fm C9 F Bdim7 Bb Em D7', 'Fm Dbmaj9 Gm7b5 Fm Ab Db Gb C7', 'Ab Eb/G Fm C Db Ab/C Bbm C'
    tune = 'C5:1~ B4:.5~ C5:.5~ Ab5:1.5~ G5:.5 | F5:3 r:1 | Db5:1~ C5:.5~ Db5:.5~ G5:1.5~ F5:.5 | C5:3 r:1 | C5:1~ B4:.5~ C5:.5~ Ab5:1~ C6:1 | Bb5:1.5~ Ab5:.5~ F5:2 | E5:1~ F5:.5~ G5:.5~ Bb5:1~ E5:1 | F5:3 r:1'
    wrong = 'C5:1~ B4:.5~ C5:.5~ A5:1.5~ G5:.5 | F5:3 r:1 | D5:1~ C5:.5~ D5:.5~ G5:1.5~ E5:.5 | C5:3 r:1 | D5:1~ C#5:.5~ D5:.5~ Ab5:1~ B5:1 | Bb5:1.5~ A5:.5~ F5:2 | E5:1~ F#5:.5~ G5:.5~ B5:1~ E5:1 | F#5:3 r:1'
    worse = 'C5:1 B4:.5 C5:.5 Ab5:1 r:.5 G5:.5 | Eb5:3 r:1 | Db5:1 C5:.5 Db5:.5 F5:1 r:.5 G5:.5 | Ab5:3 r:1 | C5:1 B4:.5 C5:.5 Eb5:1 Ab5:1 | F5:1 r:.5 Ab5:.5 Db5:2 | Bb4:1 Db5:.5 Eb5:.5 Gb5:1 Bb4:1 | C5:3 r:1'
    song = 'Eb5:2~ C5:1~ Ab4:1 | Bb4:3~ G4:1 | Ab4:1~ C5:1~ F5:1.5~ Eb5:.5 | E5:3 r:1 | F5:2~ Db5:1~ Ab4:1 | C5:2~ Eb5:2 | Db5:1.5~ C5:.5~ Bb4:1~ Db5:1 | C5:3 r:1'
    s.say('pl', 0, 'p'); s.comp(0, 'Fm Fm Fm Fm', LEFT, art='~'); s.say('pn', 4, 'mf'); s.line('pn', 4, tune); s.comp(4, A, LEFT, art='~')
    s.say('va', 8, 'pp'); s.pad(8, 'Fm Db C7 Fm', ('va',), (60,))
    s.say('cs', 12, 'mf'); s.say('pl pn', 12, 'mp'); s.line('cs', 12, wrong, -12); s.comp(12, W, LEFT, art='~')
    s.line('pn', 12, 'r:4 | r:2 C6:.5 B5:.5 C6:1 | r:4 | r:2 C6:.5 B5:.5 C6:1 | r:4 | r:4 | r:4 | r:1 C6:.5 B5:.5 C6:1 r:1')
    s.say('v1 v2 va vc cb', 20, 'mp'); s.line('v1', 20, song); s.line('vc', 20, 'Ab3:2~ Eb3:2 | G3:4 | F3:2~ Ab3:2 | G3:2~ C3:2 | Db3:2~ F3:2 | Eb3:2~ C3:2 | Bb2:2~ Db3:2 | E3:3 r:1'); s.pad(20, B, ('v2', 'va'), (65, 60)); s.bass(20, B); s.run(20, B, 'pn', [0, 2, 4, 5], step=1, low=68, art='~')
    s.say('v1', 26, 'dim')
    s.say('vb', 28, 'f'); s.say('v1 v2 va vc cb', 28, 'pizz.'); s.say('va vc cb', 28, 'mp'); s.line('vb', 28, worse); s.bass(28, V, ('cb', 'vc'), [0, 2.5], 42); s.run(28, V, 'va', ['_', 2, '_', 3], step=1, low=52)
    s.line('cs', 31, 'r:1 C4:1~ B3:1~ C4:1 | r:4 | r:4 | r:4 | r:1 E4:1~ F4:1~ G4:1')
    s.say('v1 v2 va vc cb', 36, 'arco'); s.say('v1 vb pn pl cs ob', 36, 'mf'); s.say('v2 va vc cb', 36, 'mp')
    s.line('pn', 36, tune, 12); s.line('v1', 36, 'C5:1~ B4:.5~ C5:.5~ Ab5:2 | r:.5 F5:2.5~ Eb5:1 | Db5:1.5~ C5:.5~ G5:2 | r:.5 C5:2.5 r:1 | C5:1.5~ B4:.5~ Ab5:1~ C6:1 | Bb5:2~ F5:2 | E5:1.5~ G5:.5~ Bb5:2 | Ab5:3 r:1')
    s.line('cs', 36, 'C4:4~ | F4:3~ Eb4:1 | Db4:2~ G3:2 | C4:4 | Ab3:2~ C4:2 | Db4:2~ F4:2 | G4:1.5~ F4:.5~ E4:2 | F4:4'); s.line('ob', 40, 'Ab4:4~ | Ab4:2~ Db5:2 | C5:2~ Bb4:2 | Ab4:4')
    s.comp(36, A, LEFT, art='~'); s.pad(36, A, ('v2', 'va'), (65, 58)); s.bass(36, A, ('cb', 'vc'), None, 43)
    s.say('pn pl', 44, 'p'); s.line('pn', 44, 'r:2 C6:.5 B5:.5 C6:1 | r:4 | r:2 C6:.5 B5:.5 C#6:1 | r:4'); s.comp(44, 'Fm Fm Bbm6 Fm', LEFT, art='~')
    return looped(s, piano=2.6)


def ball(looped):
    """The big waltz of a ballroom where the moon came down: a band on a stage, brushes, a trombone who has loved once. In the middle the moon dances alone on the piano. Then the band holds the chord, forty years if need be, and the second dance begins."""
    s = new('Le Ciel par terre', 176, 3, 2)
    A = 'Bm Bm F#7 F#7 F#7 F#7 Bm Bm Bm B7 Em Em Bm F#7 Bm Bm'; B = 'D D A7 A7 A7 A7 D D D D7 G Gm D A7 D F#7'; C = 'Gmaj9 Gmaj9 Dmaj9 Dmaj9 Gmaj9 Gmaj9 C#m7b5 F#7b9 Em9 Em9 Bm9 Bm9 Em9 F#7b9 Bm9 Bm9'
    tune = 'F#4:2~ B4:1 | D5:3 | C#5:2~ A#4:1 | E5:3 | F#5:1~ E5:1~ C#5:1 | A#4:2~ C#5:1 | D5:3~ | D5:2 r:1 | F#5:2~ D5:1 | A5:2~ F#5:1 | G5:3 | E5:1~ F#5:1~ G5:1 | F#5:2~ D5:1 | C#5:1~ D5:1~ A#4:1 | B4:3~ | B4:2 r:1'
    wide = 'A5:2~ F#5:1 | D5:1~ F#5:1~ A5:1 | C#6:2~ G5:1 | E5:3 | E5:1~ G5:1~ C#6:1 | B5:2~ A5:1 | F#5:3~ | F#5:2 r:1 | A5:2~ F#5:1 | C6:2~ A5:1 | B5:3 | Bb5:1~ A5:1~ G5:1 | F#5:2~ A5:1 | G5:1~ E5:1~ C#5:1 | D5:3~ | C#5:2 r:1'
    moon = 'r:1 D6:1 F#6:1 | A6:3 | r:1 C#6:1 E6:1 | F#6:3 | r:1 B5:1 D6:1 | F#6:2 A6:1 | G6:3 | E6:1 D6:1 C#6:1 | r:1 G5:1 B5:1 | D6:3 | r:1 F#5:1 A5:1 | C#6:3 | r:1 B5:1 D6:1 | E6:1 D6:1 A#5:1 | B5:3~ | B5:3'
    def band(bar, chords, loud=0.5):
        n = len(chords.split()); s.comp(bar, chords, 'b.c.c.', art='.'); s.bass(bar, chords, ('cb',), [0], 38); s.run(bar, chords, 'va', ['_', 2, 2], step=1, low=54, art='.'); s.run(bar, chords, 'v2', ['_', 3, 3], step=1, low=55, art='.')
        s.hit('bd', bar, n, 'x..', loud * 0.7); s.hit('st', bar, n, '..x.xo', loud); s.hit('sb', bar, n, 'x.x.xo|x.x.x.', loud * 0.6)
    s.say('pl cb va v2', 0, 'mp'); band(0, 'Bm Bm F#7 F#7', 0.4)
    s.say('tb', 4, 'mf'); s.line('tb', 4, tune, -12); band(4, A); s.say('cl', 6, 'mp'); s.line('cl', 7, 'r:1 E5:.5 F#5:.5 E5:1 | r:3 | r:3 | r:1 F#5:.5 G5:.5 F#5:1 | r:1 B4:.5 C#5:.5 D5:1 | r:3 | r:3 | r:1 B5:.5 C6:.5 B5:1 | r:3 | r:3 | r:3 | r:1 F#5:1. D5:1. | B4:1. r:2')
    s.say('v1 cl fl', 20, 'mf'); s.voices(20, wide, ('v1', 0), ('cl', -12)); band(20, B, 0.6); s.say('hn', 20, 'mp'); s.pad(20, B, ('hn',), (57,)); s.line('fl', 27, 'r:1 A6:.5 F#6:.5 D6:1 | r:3 | r:3 | r:1 D6:1 G6:1 | Bb6:3 | A6:3 | G6:3 | F#6:3')
    # The moon, alone on the floor.
    s.say('pn', 36, 'mp'); s.say('gl v1 v2 va', 36, 'pp'); s.line('pn', 36, moon); s.comp(36, C, 'b.c...', art='~'); s.pad(44, 'Em9 Em9 Bm9 Bm9 Em9 F#7b9 Bm9 Bm9', ('v1', 'v2', 'va'), (74, 67, 61), 't'); s.line('gl', 37, 'r:2 D7:1 | r:3 | r:2 C#7:1 | r:3 | r:2 D7:1 | r:3 | r:2 E7:1'); s.hit('tr', 36, 16, 'o..|...|...|...', 0.5)
    # They hold it.
    s.say('hn tb va vc', 52, 'p'); s.pad(52, 'F#7 F#7 F#7 F#7', ('hn', 'tb', 'va', 'vc'), (64, 58, 61, 46)); s.say('hn tb va vc', 53, 'cresc'); s.swell(56, 0.6, 'long'); s.say('hn tb va vc', 56, 'mf')
    s.say('v1 fl tp tb ti tu', 56, 'f'); s.say('v2 cb pl', 56, 'mf'); s.voices(56, tune, ('v1', 12), ('tp', 0), ('fl', 12)); s.line('tb', 56, 'B3:3~ | F#3:3 | A#3:3~ | F#3:3 | E3:3~ | F#3:3 | B3:1 A3:1 G3:1 | F#3:3 | B3:3 | D#4:3 | E4:3 | G3:3 | F#3:3 | A#3:3 | B3:1 F#3:1 D3:1 | B2:2 r:1'); band(56, A, 0.8); s.bass(56, A, ('tu',), [0], 36); s.hit('cy', 56, 16, 'x..|...|...|...|...|...|...|...', 0.6)
    s.voices(72, wide, ('v1', 12), ('hn', -12), ('cl', 0)); s.say('hn cl', 72, 'f'); band(72, B, 0.8); s.bass(72, B, ('tu',), [0], 36); s.hit('cy', 72, 16, 'x..|...|...|...|...|...|...|...', 0.6)
    s.say('pl cb va v2', 88, 'mp'); band(88, 'Bm Bm F#7 F#7', 0.4)
    return looped(s, 4, piano=1.6)


def counting(looped):
    """Somebody counts on two sticks. A bassoon creeps by on tiptoe, a clarinet hides behind it; nobody moves for a whole bar; somebody giggles on the xylophone. Then they are all found at once, and everybody runs."""
    s = new('Le Grand Cache-cache', 164, 3, -1)
    A = 'Dm Dm Bb7 A7 Dm Gm A7 Dm'; B = 'F F C7 C7 Gm Bb A7 A7'
    creep = 'D3:.5. r:.5 F3:.5. A3:.5. r:.5 G#3:.5. | A3:.5. r:.5 D3:.5. r:1.5 | Bb3:.5. A3:.5. G#3:.5. G3:.5. F#3:.5. F3:.5. | E3:.5. r:.5 C#3:.5. A2:.5. r:1 | D3:.5. r:.5 F3:.5. A3:.5. r:.5 C#4:.5. | D4:.5. r:.5 Bb3:.5. G3:.5. r:1 | E3:.5. F3:.5. G3:.5. A3:.5. Bb3:.5. C#4:.5. | D4:.5. r:1 D3:.5. r:1'
    run = 'F5:1 A5:.5. C6:1 A5:.5. | F5:.5. G5:.5. A5:.5. F5:1. r:.5 | E5:1 G5:.5. Bb5:1 G5:.5. | E5:.5. F5:.5. G5:.5. C5:1. r:.5 | D5:1 G5:.5. Bb5:1 A5:.5. | G5:.5. F5:.5. D5:.5. Bb4:1. r:.5 | C#5:.5. E5:.5. G5:.5. A5:.5. Bb5:.5. G5:.5. | A5:1.5! r:1.5'
    def tiptoe(bar, chords): s.bass(bar, chords, ('cb',), [0, 1.5], 40); s.run(bar, chords, 'va', ['_', '_', 2, '_', '_', 3], low=52); s.run(bar, chords, 'v2', ['_', '_', 3, '_', '_', 4], low=55)
    s.say(STRINGS, 0, 'pizz.'); s.say(STRINGS, 0, 'mp'); s.hit('cv', 0, 4, 'x.....', 0.6); s.bass(2, 'Dm A7', ('cb',), [0], 40)
    s.say('bn', 4, 'mf'); s.line('bn', 4, creep); tiptoe(4, A); s.hit('cv', 4, 8, 'x.....', 0.4)
    s.say('cl', 12, 'mf'); s.line('bn', 12, creep); s.line('cl', 13, ' | '.join(creep.split('|')[:6]), 24); tiptoe(12, A); s.hit('ll', 12, 8, 'x..o..', 0.4); s.hit('lh', 12, 8, '..x..o', 0.35)
    # Nobody moves.
    s.hit('cv', 21, 1, 'x.....', 0.5); s.hit('cv', 23, 1, 'x.....', 0.35); s.say('xy', 22, 'mf'); s.line('xy', 22, 'r:1.5 F6:.25 E6:.25 F6:.5. r:.5 | r:2 F6:.25 E6:.25 F6:.5.'); s.say('pc', 24, 'mf'); s.line('pc', 24, 'r:1 A6:.25 G6:.25 A6:.25 G6:.25 E6:1.'); s.hit('rt', 25, 1, '...x..', 0.6)
    # Found.
    s.say('v1 fl', 26, 'arco'); s.say('v1 fl xy tm cb vc va v2 hn', 26, 'f'); s.voices(26, run, ('v1', 0), ('fl', 12)); s.comp(26, B, 'b_cb_c', 'pl', 40, 57, art='.'); s.say('pl', 26, 'f'); s.bass(26, B, ('cb', 'vc'), [0, 1.5], 43); s.hit('tm', 26, 8, 'x.ox.x', 0.6); s.hit('st', 26, 8, 'X.xxxx', 0.5); s.hit('bd', 26, 8, 'x..x..', 0.5)
    s.voices(34, run, ('v1', 12), ('ob', 0)); s.say('ob', 34, 'f'); s.line('xy', 34, 'r:1.5 C6:.5. A5:.5. F5:.5. | r:1.5 C6:.5. F6:1. | r:1.5 Bb5:.5. G5:.5. E5:.5. | r:1.5 G5:.5. C6:1. | r:1.5 Bb5:.5. G5:.5. D5:.5. | r:1.5 F5:.5. Bb5:1. | r:1.5 E6:.5. C#6:.5. A5:.5. | A5:1. r:2'); s.line('hn', 34, 'F4:3 | A4:3 | G4:3 | E4:3 | D4:3 | F4:3 | E4:3 | C#4:1.5! r:1.5'); s.comp(34, B, 'b_cb_c', 'pl', 40, 57, art='.'); s.bass(34, B, ('cb', 'vc'), [0, 1.5], 43); s.hit('tm', 34, 8, 'x.ox.x', 0.7); s.hit('st', 34, 8, 'X.xxxx', 0.6); s.hit('bd', 34, 8, 'x..x.x', 0.6); s.swell(41, 0.5, 'short'); s.hit('cw', 41, 1, 'x.....', 0.6)
    # Again, by one who hides better: low flute, vibraphone, and long shadows in the strings.
    s.say('v1 v2 va vc cb', 43, 'arco'); s.say('vc va v2', 43, 'pp'); s.say('bc vb', 43, 'mf'); s.line('bc', 43, creep); s.pad(43, 'Dm Dm Bb7 A7 Dm Gm A7 Dm', ('v2', 'va', 'vc'), (69, 62, 50), 't'); s.line('vb', 43, 'D6:3 | r:3 | G#5:3 | A5:3 | D6:3 | Bb5:3 | C#6:3 | D6:3'); s.hit('cv', 43, 8, 'x.....', 0.4); s.hit('gs', 46, 1, '...x..', 0.5)
    s.say('pn cs', 51, 'f'); s.line('pn', 51, creep, 24); s.line('cs', 51, 'D4:3~ | F4:3~ | D4:3~ | C#4:3~ | A3:3~ | Bb3:3~ | G3:3~ | F3:3'); s.say('v2 va cb', 51, 'pizz.'); s.say('v2 va cb', 51, 'mp'); tiptoe(51, A); s.hit('ll', 51, 8, 'x..o..', 0.4); s.hit('lh', 51, 8, '..x..o', 0.35)
    s.voices(59, run, ('v1', 12), ('cl', 0), ('fl', 12)); s.say('v1 cl fl tp tu', 59, 'f'); s.line('tp', 59, 'F5:3 | r:1.5 A4:.5. C5:.5. F5:.5. | E5:3 | r:1.5 G4:.5. C5:.5. E5:.5. | D5:3 | r:1.5 F4:.5. Bb4:.5. D5:.5. | E5:3 | A4:1.5! r:1.5'); s.bass(59, B, ('cb', 'vc', 'tu'), [0, 1.5], 43); s.comp(59, B, 'b_cb_c', 'pl', 40, 57, art='.'); s.hit('tm', 59, 8, 'x.ox.x', 0.8); s.hit('sn', 59, 8, 'X.xxxx', 0.5); s.hit('bd', 59, 8, 'x..x.x', 0.7); s.hit('cy', 59, 8, 'x.....|......|......|......', 0.5)
    s.hit('cv', 67, 3, 'x.....', 0.6); s.line('xy', 69, 'r:1.5 F6:.25 E6:.25 F6:.5. r:.5')
    return looped(s, piano=1.4)


def platform(looped):
    """Brushes on a snare: a train that breathes and does not leave. A fiddle and a piano say goodbye; the cadence turns aside once, twice, three times. The fourth, somebody blows the whistle, and it goes."""
    s = new('Le Long Au revoir', 112, 4, 2)
    A = 'Dadd9 G/D D A Bm7 G D/A'; B = 'G A F#m7 Bm7 Em9 A7 D D7'
    tune = 'r:.5 A4:.5 D5:.5 E5:.5 F#5:1.5~ E5:.5 | D5:1~ B4:1~ G4:2 | r:.5 A4:.5 D5:.5 E5:.5 F#5:1~ A5:1 | E5:3 r:1 | F#5:1.5~ E5:.5~ D5:1~ A4:1 | B4:1.5~ D5:.5~ G5:2 | F#5:1.5~ E5:.5~ D5:1~ E5:1'
    song = 'B5:1.5~ A5:.5~ G5:2 | A5:1~ G5:1~ E5:2 | F#5:1.5~ A5:.5~ C#6:2 | B5:1~ A5:1~ F#5:2 | G5:1~ F#5:1~ E5:1~ B4:1 | C#5:1~ E5:1~ G5:1~ B5:1 | A5:3~ F#5:1 | D5:3 r:1'
    def train(bar, bars, loud=0.35, full=False): s.hit('st', bar, bars, 'xoXoxoXoxoXoxoXo', loud); s.hit('bd', bar, bars, 'x...x...' if full else 'x.......', loud)
    def whistle(bar, how='mf'): s.say('fl ob cl hn', bar, how); s.line('fl', bar, 'F#5:.5! r:.5 F#5:3'); s.line('ob', bar, 'D5:.5! r:.5 D5:3'); s.line('cl', bar, 'B4:.5! r:.5 B4:3'); s.line('hn', bar, 'G4:.5! r:.5 G4:3')
    train(0, 4, 0.25); s.say('pl pn', 0, 'mp'); s.comp(0, 'D5 D5 D5 D5', 'b...f...', bass=42, art='~'); s.run(0, 'Dadd9 Dadd9 G/D D', 'pn', [0, 2, 3, 2, 4, 2, 3, 2], low=62, art='~')
    bar = 4
    # Three goodbyes, and each time five more minutes.
    for turn, (last, note) in enumerate((('Bm7', 'D5:3 r:1'), ('Gm6', 'D5:3 r:1'), ('Bbmaj9', 'D5:3 r:1'))):
        chords = f'{A},A7 {last}'; train(bar, 8, 0.25 + turn * 0.06)
        s.say('vs', bar, 'mf'); s.line('vs' if turn != 1 else 'eh', bar, tune + ' | ' + note, 0); s.say('eh', bar, 'mf'); s.comp(bar, chords, 'b..cf.c.', art='~')
        if turn: s.say('cs', bar, 'mp'); s.line('cs', bar, 'D3:4~ | B3:2~ G3:2 | F#3:4 | E3:2~ C#4:2 | D4:4~ | B3:4 | A3:2~ C#4:2 | ' + ('Bb3:4' if turn == 1 else 'F4:4'))
        if turn == 2: s.say('v2 va vc', bar, 'p'); s.pad(bar, chords, ('v2', 'va'), (69, 62)); s.say('pn', bar, 'mp'); s.run(bar, chords, 'pn', [0, 2, 3, 2, 4, 2, 3, 2], low=62, art='~')
        bar += 8
    s.say('v1 v2 va vc cb', bar, 'mf'); s.say('vs', bar, 'f'); s.line('v1', bar, song); s.line('vs', bar, 'D5:4~ | C#5:4 | A4:4~ | D5:4 | B4:4~ | A4:4 | F#4:2~ A4:2 | F#4:3 r:1'); s.pad(bar, B, ('v2', 'va', 'vc'), (67, 62, 52)); s.bass(bar, B, ('cb',), [0, 2], 40); s.comp(bar, B, 'b..cf.c.', art='~'); s.say('pl', bar, 'mf'); train(bar, 8, 0.45, True); bar += 8
    # The platform goes quiet: only the breath of the engine.
    train(bar, 2, 0.2); s.comp(bar, 'Bbmaj9 A7', 'b...c...', art='~'); s.say('vs', bar, 'p'); s.line('vs', bar, 'D5:4~ | C#5:4'); bar += 2
    whistle(bar, 'f'); s.say(STRINGS + ' tp', bar + 1, 'f'); s.swell(bar + 1, 0.5, 'mid')
    chords = A + ' D'; s.voices(bar + 1, tune + ' | D5:3 r:1', ('v1', 12), ('vs', 0), ('tp', 0)); s.pad(bar + 1, chords, ('v2', 'va'), (69, 62), 't'); s.run(bar + 1, chords, 'vc', [0, 0, 2, 0], low=38, art='.'); s.bass(bar + 1, chords, ('cb',), [0, 1, 2, 3], 38, '.'); s.run(bar + 1, chords, 'pn', [0, 2, 3, 2, 4, 2, 3, 2], low=62, art='~'); s.comp(bar + 1, chords, 'b.cbf.cb', art='~'); s.hit('sn', bar + 1, 8, 'XoxoXoxoXoxoXoxo', 0.4); s.hit('bd', bar + 1, 8, 'x.x.x.x.', 0.6); s.hit('cy', bar + 1, 1, 'x...', 0.6); bar += 9
    whistle(bar, 'mf'); s.voices(bar + 1, song, ('v1', 0), ('hn', -12)); s.pad(bar + 1, B, ('v2', 'va'), (67, 62), 't'); s.run(bar + 1, B, 'vc', [0, 0, 2, 0], low=38, art='.'); s.bass(bar + 1, B, ('cb',), [0, 1, 2, 3], 38, '.'); s.comp(bar + 1, B, 'b.cbf.cb', art='~'); s.hit('sn', bar + 1, 8, 'XoxoXoxoXoxoXoxo', 0.35); s.hit('bd', bar + 1, 8, 'x.x.x.x.', 0.5); s.say(STRINGS + ' hn', bar + 6, 'dim'); s.hit('sn', bar, 1, '........XoxoXoxo', 0.35); bar += 9
    # It is far already.
    train(bar, 4, 0.2); s.say('vs', bar, 'p'); s.line('vs', bar, 'r:.5 A4:.5 D5:.5 E5:.5 F#5:2 | r:4 | r:.5 A4:.5 D5:.5 E5:.5 D5:2 | r:4'); s.comp(bar, 'D5 D5 D5 D5', 'b...f...', bass=42, art='~'); s.say('fl ob cl', bar, 'pp'); s.line('fl', bar + 1, 'r:1 F#5:3'); s.line('ob', bar + 1, 'r:1 D5:3'); s.line('cl', bar + 1, 'r:1 B4:3')
    return looped(s, piano=1.8)


def whisper(looped):
    """Voices, and nothing else: a village that sings with its mouth almost shut so as not to wake a child. A bowed cymbal is the night; a harp puts one drop here and there. Twice the choir swells, and twice it catches itself."""
    s = new('Le Pays a voix basse', 63, 4, -1)
    A = 'Fadd9 Dm7 Bbmaj7 C Am7 Dm7 Gm7 C'; B = 'Bb C/Bb Am7 Dm Gm7 Eb Csus4 C'; E = 'Dbmaj7 Ab/C Bbm7 F Gbmaj7 Db/F Gm7b5 C'
    tune = 'C5:2~ A4:1~ G4:1 | A4:3~ A4:1 | D5:2~ C5:1~ A4:1 | G4:3 r:1 | C5:2~ E5:1~ D5:1 | C5:2~ A4:2 | Bb4:1~ A4:1~ G4:1~ D5:1 | C5:3 r:1'
    song = 'D5:2~ F5:2 | E5:3~ C5:1 | C5:2~ E5:1~ G5:1 | F5:3 r:1 | D5:2~ Bb4:1~ D5:1 | Eb5:2~ G5:2 | F5:2~ D5:2 | E5:3 r:1'
    dark = 'C5:2~ F5:2 | Eb5:3~ C5:1 | Db5:2~ F5:1~ Ab5:1 | A5:3 r:1 | F5:2~ Db5:2 | F5:2~ Ab5:2 | G5:1~ F5:1~ Db5:1~ Bb4:1 | C5:3 r:1'
    lower = ('al', 'te', 'ba')
    s.hit('bw', 0, 1, 'x...', 0.4); s.say('al te', 0, 'pp'); s.line('al', 1, 'F4:4~ | F4:4~ | G4:4'); s.line('te', 1, 'C4:4~ | C4:4~ | Bb3:4'); s.say('hp', 0, 'p'); s.line('hp', 0, 'r:3 C6:1 | r:4 | r:3 A5:1 | r:4')
    s.say('so', 4, 'p'); s.say('al te ba', 4, 'pp'); s.line('so', 4, tune); s.pad(4, A, lower, (64, 57, 46)); s.line('hp', 5, 'r:3 C6:1 | r:4 | r:3 G5:1 | r:4 | r:3 D6:1 | r:4 | r:2 G5:1 C6:1')
    s.say('te', 12, 'mp'); s.say('so al ba', 12, 'p'); s.line('te', 12, song, -12); s.pad(12, B, ('so', 'al', 'ba'), (72, 65, 46)); s.say('so al te ba', 16, 'cresc'); s.say('so al te ba', 18, 'mf'); s.say('so al te ba', 19, 'pp')
    s.hit('bw', 20, 1, 'x...', 0.4); s.line('hp', 20, 'C6:1 r:3 | r:4')
    # The women, then the men, a bar behind: a round, very low.
    s.say('so al', 22, 'p'); s.say('te ba', 22, 'p'); s.line('so', 22, 'F5:1~ E5:1~ C5:2 | D5:1~ C5:1~ A4:2 | F5:1~ E5:1~ C5:2 | D5:1~ C5:1~ A4:2 | C5:4~ | C5:4'); s.line('te', 23, 'F4:1~ E4:1~ C4:2 | D4:1~ C4:1~ A3:2 | F4:1~ E4:1~ C4:2 | D4:1~ C4:1~ A3:2 | E4:4'); s.line('al', 22, 'A4:4~ | F4:4 | A4:4~ | F4:4 | G4:4~ | G4:4'); s.line('ba', 22, 'F3:4 | Bb2:4 | F3:4 | Bb2:4 | C3:4~ | C3:4')
    s.say('so', 28, 'mp'); s.say('al te ba', 28, 'p'); s.line('so', 28, dark); s.pad(28, E, lower, (65, 58, 46)); s.say('so al te ba', 32, 'cresc'); s.say('so al te ba', 34, 'f'); s.say('so al te ba', 35, 'pp'); s.hit('gg', 34, 1, 'o...', 0.4)
    # A father calls, three notes going up, and nobody says hush.
    s.say('cs', 36, 'mf'); s.line('cs', 36, 'r:1 F3:1 A3:1 C4:1~ | C4:4'); s.hit('bw', 36, 1, 'x...', 0.4)
    s.say('so al te ba', 38, 'mf'); s.say('cs', 38, 'mp'); s.line('so', 38, tune); s.line('al', 38, 'F4:4~ | F4:2~ G4:2 | F4:4 | G4:4 | G4:4 | F4:4 | F4:2~ G4:2 | G4:4'); s.pad(38, A, ('te', 'ba'), (57, 46)); s.line('cs', 38, 'F3:4 | D3:2~ F3:2 | Bb3:4 | G3:2~ E3:2 | A3:4 | D4:2~ A3:2 | G3:2~ Bb3:2 | G3:4'); s.run(38, A, 'hp', FLOW, low=53)
    s.say('so al te ba', 46, 'pp'); s.pad(46, 'Bbmaj7 F Fadd9', ('so', 'al', 'te', 'ba'), (69, 65, 57, 46)); s.line('hp', 46, 'r:4 | r:3 C6:1 | r:4')
    return looped(s, harp=0.08)


def backwards(looped):
    """A clockwork walk that goes out as far as a slammed door and comes home note for note the other way round: the second half of the score is the first, read from the end. Those who listen for it will hear their own footsteps coming to meet them."""
    s = new('Le Pays a reculons', 104, 4, 1)
    A = 'Em Am6 Em B Em C Am B'; B = 'G D/F# Em C Am Em F B'
    tune = 'E5:.5. F#5:.5. G5:1 B5:1 A5:.5. G5:.5. | F#5:1.5~ E5:.5 C5:1 A4:1 | B4:.5. C5:.5. D5:.5. E5:.5. G5:1 F#5:1 | D#5:2 r:1 B4:1 | E5:.5. F#5:.5. G5:1 B5:1 E6:1 | D6:1.5~ C6:.5 G5:1 E5:1 | C6:.5. B5:.5. A5:.5. G5:.5. F#5:1 E5:1 | D#5:1.5~ F#5:.5 B5:2'
    song = 'D5:2~ G5:1~ B5:1 | A5:3 F#5:1 | G5:2~ E5:1~ B4:1 | C5:3 E5:1 | A5:2~ C6:1~ B5:1 | G5:3 E5:1 | F5:2~ A5:1~ C6:1 | B5:2 A5:1 F#5:1'
    walk = 'b_c_f_c_'
    s.say('bn pl', 0, 'mp'); s.comp(0, 'Em Em', walk, art='.'); s.hit('ll', 0, 2, 'x...o...', 0.4); s.hit('lh', 0, 2, '..x...o.', 0.35)
    s.say('cl', 2, 'mf'); s.line('cl', 2, tune); s.comp(2, A, walk, art='.'); s.hit('ll', 2, 8, 'x...o...', 0.4); s.hit('lh', 2, 8, '..x...o.', 0.35)
    s.say('va vc', 6, 'pizz.'); s.say('va vc', 6, 'mp'); s.run(6, 'Em C Am B', 'va', [2, 3, 4, 3], step=1, low=52)
    s.say('vs', 10, 'mf'); s.say('v2 va vc cb', 10, 'arco'); s.say('v2 va vc cb', 10, 'mp'); s.line('vs', 10, song); s.pad(10, B, ('v2', 'va'), (67, 60)); s.bass(10, B, ('cb', 'vc'), None, 43); s.line('fl', 11, 'r:2 D6:.5. C6:.5. A5:1 | r:4 | r:2 G5:.5. A5:.5. C6:1 | r:4 | r:2 B5:.5. C6:.5. E6:1 | r:4 | r:2 D#6:.5. F#6:.5. B6:1'); s.say('fl', 10, 'mf'); s.run(10, B, 'pl', [0, 2, 3, 4], step=1, low=43, art='~')
    s.say(STRINGS + ' ob bn tp tb', 18, 'f'); s.line('v1', 18, tune, 0); s.line('ob', 18, tune); s.line('bn', 18, 'E3:1. G3:1. B3:1. G3:1. | A3:1. C4:1. F#3:1. A3:1. | G3:1. B3:1. E3:1. G3:1. | B3:1. A3:1. F#3:1. D#3:1. | E3:1. G3:1. B3:1. E4:1. | C4:1. G3:1. E3:1. C3:1. | A3:1. B3:1. C4:1. E4:1. | B3:1. A3:1. F#3:1. B2:1.')
    s.pad(18, A, ('v2', 'va', 'tb'), (67, 60, 55), '.'); s.bass(18, A, ('cb', 'vc'), [0, 2], 43, '.'); s.comp(18, A, walk, art='.'); s.say('pl', 18, 'mf'); s.hit('sd', 18, 8, 'x..xx.x.', 0.35); s.hit('bd', 18, 8, 'x...x...', 0.5); s.line('tp', 22, 'B4:4 | E5:4 | E5:4 | D#5:2 F#5:2')
    # Here the door slams, and everything turns round.
    half, notes = 27 * s.size, {p: list(l) for p, l in s.notes.items()}; hits = [h for h in s.hits]
    for part, line in notes.items(): s.notes[part] = line + [(2 * half - a - n, n, p, art.replace('~', ''), False) for a, n, p, art, _ in line]
    s.hits += [(2 * 27 * 4 - at, name, level) for at, name, level in hits if at > 0]; s.bars = 54
    s.hit('bd', 26, 1, '..X.', 0.7); s.hit('gg', 26, 1, '..x.', 0.45); s.hit('sc', 26, 1, '..x.', 0.5)
    s.say(STRINGS + ' ob bn tp tb', 28, 'f'); s.say('v2 va vc cb', 36, 'mp'); s.say('cl vs fl', 28, 'mf'); s.say('va vc', 44, 'pizz.'); s.say('va vc', 44, 'mp'); s.say('va vc', 54, 'arco')
    return looped(s, piano=1.6)


def someday(looped):
    """A waltz with one step missing: five quavers where there ought to be six, because the end is kept for a better day. A music box, then a violin, then a whole ballroom limp along with it, very gracefully. And then somebody takes the covers off, and the waltz has all its steps."""
    s = new('Le Pays pour plus tard', 126, 2.5, -1)
    A = 'F F C7 C7 Gm7 C7 F F'; B = 'Dm A7 Bb F Gm7 Dm G9 C7'
    tune = 'C6:1 A5:.5 F5:1 | A5:1.5 r:1 | Bb5:1 G5:.5 E5:1 | G5:1.5 r:1 | D5:.5 G5:.5 Bb5:.5 D6:1 | C6:1 Bb5:.5 G5:1 | A5:1 C6:.5 F6:1 | F6:1 r:1.5'
    song = 'F5:1.5~ D5:1 | E5:1.5~ C#5:1 | D5:.5~ F5:.5~ Bb5:.5~ D6:1 | C6:1.5~ A5:1 | Bb5:1.5~ G5:1 | A5:.5~ F5:.5~ D5:.5~ F5:1 | B5:1.5~ G5:1 | Bb5:1.5~ E5:1'
    LIMP = 'b_cb_'
    def lame(bar, chords, loud=0.4): n = len(chords.split()); s.comp(bar, chords, LIMP, art='.'); s.hit('bd', bar, n, 'x..o.', loud); s.hit('st', bar, n, '..x.x', loud)
    s.say('gl pn', 0, 'mf'); s.line('gl', 0, tune, 12); s.line('gl', 8, tune, 12); s.run(8, A, 'pn', [0, 2, 4, 1, 3], low=65, art='~')
    s.say('vs pl', 16, 'mf'); s.voices(16, tune, ('vs', 0)); s.say('v2 va cb vc', 16, 'pizz.'); s.say('v2 va cb vc', 16, 'mp'); lame(16, A, 0.3); s.bass(16, A, ('cb',), [0, 1.5], 40); s.run(16, A, 'va', ['_', 2, 3, '_', 2], low=52)
    s.line('vs', 24, song); lame(24, B, 0.3); s.bass(24, B, ('cb',), [0, 1.5], 40); s.run(24, B, 'va', ['_', 2, 3, '_', 2], low=52); s.say('cl', 24, 'mp'); s.line('cl', 24, 'A4:2.5 | G4:2.5 | F4:2.5 | A4:2.5 | D5:2.5 | D5:2.5 | F5:2.5 | E5:2.5')
    s.say('v1 v2 va vc cb', 32, 'arco'); s.say('v1 fl hn', 32, 'f'); s.say('v2 va vc cb pl', 32, 'mf'); s.voices(32, tune, ('v1', 0), ('fl', 0)); lame(32, A, 0.5); s.bass(32, A, ('cb', 'vc'), [0, 1.5], 43, '.'); s.pad(32, A, ('hn',), (57,)); s.run(32, A, 'va', ['_', 2, 3, '_', 2], low=52, art='.'); s.run(32, A, 'v2', ['_', 3, 4, '_', 3], low=57, art='.')
    s.voices(40, song, ('v1', 12), ('cl', 0), ('hn', -12)); lame(40, B, 0.55); s.bass(40, B, ('cb', 'vc'), [0, 1.5], 43, '.'); s.run(40, B, 'va', ['_', 2, 3, '_', 2], low=52, art='.'); s.run(40, B, 'v2', ['_', 3, 4, '_', 3], low=57, art='.')
    # A dust cover comes off.
    s.swell(50, 0.6, 'long'); s.hit('bt', 49, 1, 'x', 0.6); s.say('hp v1 v2 va', 48, 'p'); s.pad(48, 'C7 C7', ('v1', 'v2', 'va'), (76, 70, 64), 't'); s.run(48, 'C7 C7', 'hp', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], step=0.25, low=48)
    # Three real beats: five bars of the waltz in every six of the score.
    s.strict = False; q = 2.5; at = 50
    full = 'C6:2 A5:1 F5:1 G5:1 A5:1 Bb5:2 G5:1 E5:1 F5:1 G5:1 D5:1 G5:1 Bb5:1 D6:3 C6:2 Bb5:1 A5:1 G5:1 E5:1 F5:3 F5:2 r:1 F5:2 A5:1 C6:3 E5:2 G5:1 C#6:3 D6:2 Bb5:1 F5:3 A5:2 F5:1 C5:3 D5:1 G5:1 Bb5:1 D6:2 Bb5:1 C6:1 Bb5:1 A5:1 G5:1 A5:1 E5:1 F5:3 F5:2 r:1'
    waltz = 'F F C7 C7 Gm7 Gm7 C7 C7 F F Dm Dm A7 A7 Bb Bb F F Gm7 Bb C7 C7 F F'.split()
    for part, shift in (('v1', 0), ('fl', 12), ('tp', -12), ('hn', -12)): s.say(part, at, 'f' if part != 'tp' else 'mf'); s.line(part, at, full, shift)
    for i, name in enumerate(waltz):
        root, tones = chord(name); t = at * q + i * 3
        s.note('cb', t, 1, near(root, 40), '.'); s.note('vc', t, 1, near(root, 48), '.'); s.note('pl', t, 1, near(root, 40))
        for k in (1, 2): s.note('va', t + k, 1, near(tones[1], 60), '.'); s.note('v2', t + k, 1, near(tones[2], 67), '.'); s.note('pl', t + k, 1, [near(n, 57) for n in tones[:3]], '.')
        s.hits += [(t, 'bd', 0.45), (t + 1, 'st', 0.4), (t + 2, 'st', 0.35), (t + 2, 'tm', 0.35)] + ([(t, 'cy', 0.45)] if i % 8 == 0 else [])
    s.say('v2 va vc cb', at, 'mf'); s.strict = True; end = 79; s.bars = max(s.bars, end + 1)
    s.say('gl', end, 'mp'); s.line('gl', end, 'C7:1 A6:.5 F6:1')
    s.line('gl', end + 1, 'A6:1.5 r:1')
    return looped(s, 4, piano=1.6, harp=0.05)


def asking(looped):
    """A fugue, since in this country every question already has its answer: each voice comes in before the one ahead has finished. When four of them know everything at once, a flute asks something nobody knows. There is a silence. Then they start again, in the major, much happier not to be sure."""
    s = new('Le Pays qui sait tout', 92, 4, 1)
    # Two bars that always fit together: the question, what is said against it, a filling voice and a bass.
    minor = dict(S='E4:.5 G4:.5 B4:1 r:.5 C5:.5 B4:.5 A4:.5 | G4:.5 F#4:.5 E4:.5 G4:.5 F#4:1. B3:1.', C='G4:1.5~ F#4:.5 E4:1 A4:.5 G4:.25 F#4:.25 | B4:1. G4:.5 E4:.5 D#4:.5 C#4:.25 D#4:.25 B3:1.', F='B3:2 C4:1 E4:1 | E4:1 B3:1 B3:2', B='E3:1. E3:.5 D3:.5 C3:1. A2:1. | E3:1. C3:1. B2:1. B2:1.')
    major = dict(S='G4:.5 B4:.5 D5:1 r:.5 E5:.5 D5:.5 C5:.5 | B4:.5 A4:.5 G4:.5 B4:.5 A4:1. D4:1.', C='B4:1.5~ A4:.5 G4:1 C5:.5 B4:.25 A4:.25 | D5:1. B4:.5 G4:.5 F#4:.5 E4:.25 F#4:.25 D4:1.', F='D4:2 E4:1 G4:1 | G4:1 D4:1 D4:2', B='G3:1. G3:.5 F#3:.5 E3:1. C3:1. | G3:1. E3:1. D3:1. D3:1.')
    def block(bar, key, up, *who):
        for part, voice, octave in who: s.line(part, bar, key[voice], up + 12 * octave)
    # The exposition: question, answer a fifth higher, question, answer.
    s.say('va v2 vc v1', 0, 'mf'); s.say('cb', 0, 'mf')
    block(0, minor, 0, ('va', 'S', 0)); block(2, minor, 7, ('v2', 'S', 0), ('va', 'C', 0)); block(4, minor, 0, ('vc', 'S', -1), ('v2', 'C', 1), ('va', 'F', 1)); block(6, minor, 7, ('v1', 'S', 1), ('v2', 'C', 0), ('va', 'F', 0), ('vc', 'B', 0))
    # The winds have it by heart.
    s.say('ob cl bn fl', 8, 'mf'); s.say(STRINGS, 8, 'mp'); block(8, minor, 0, ('ob', 'S', 1), ('cl', 'C', 0), ('bn', 'B', 0)); block(10, minor, 5, ('cl', 'S', 0), ('fl', 'C', 1), ('bn', 'B', 0), ('va', 'F', 0)); block(12, major, 0, ('fl', 'S', 1), ('ob', 'C', 0), ('cl', 'F', 0), ('bn', 'B', 0)); block(14, major, -5, ('ob', 'S', 1), ('cl', 'C', 1), ('bn', 'B', 0), ('vc', 'F', 0))
    # Everybody interrupts: half a bar apart.
    s.say(STRINGS + ' fl ob cl bn hn tp', 16, 'f')
    head = [('vc', -12), ('hn', 0), ('va', 0), ('v2', 12), ('ob', 12), ('v1', 24), ('fl', 24)]
    for k, (part, up) in enumerate(head):
        for i in (0.0, 2.0) if k < 5 else (0.0, 1.0):
            at = (16 + i) * 4 + k; [s.note(part, at + d, long, 52 + 12 + n + up - (12 if up == 24 else 0)) for d, long, n in ((0, 0.5, 0), (0.5, 0.5, 3), (1, 1, 7))]
    s.bass(16, 'Em Em Em Em', ('cb', 'bn'), [0, 2], 40); s.hit('sd', 16, 4, 'x...x.x.', 0.3)
    block(20, minor, 0, ('v1', 'S', 1), ('fl', 'S', 1), ('v2', 'C', 1), ('ob', 'C', 1), ('va', 'F', 1), ('vc', 'B', 0), ('cb', 'B', -1), ('tp', 'S', 0)); block(22, minor, 7, ('tp', 'S', 0), ('hn', 'S', -1), ('v1', 'C', 1), ('fl', 'C', 1), ('v2', 'F', 1), ('va', 'F', 0), ('vc', 'B', 0), ('bn', 'B', 0))
    s.line('cb', 22, 'B2:4 | F#2:4'); s.note('ti', 88, 2, 'B2', '!'); s.say('ti', 20, 'f'); s.hit('cy', 24, 1, 'x...', 0.4)
    s.pad(24, 'B7', ('v1', 'v2', 'va', 'vc'), (78, 71, 63, 47))
    # What nobody knows.
    s.say('fl', 26, 'p'); s.line('fl', 26, 'r:1 E5:1 G5:1 B5:1~ | B5:2 C#6:2~ | C#6:3 r:1'); s.hit('tr', 29, 1, 'o...', 0.5)
    s.say('pn', 30, 'p'); s.line('pn', 30, 'r:1 E5:1 G5:1 B5:1~ | C#6:3 r:1'); s.say('vs', 32, 'mp'); s.line('vs', 32, 'B4:1~ D5:1~ G5:2 | F#5:1~ E5:1~ D5:2')
    # And they are all much happier.
    s.say(STRINGS + ' ob cl bn fl', 34, 'mf'); block(34, major, 0, ('cl', 'S', 0), ('vc', 'B', 0)); block(36, major, 7, ('ob', 'S', 0), ('cl', 'C', 0), ('vc', 'B', -1), ('va', 'F', 0)); block(38, major, 0, ('v1', 'S', 1), ('ob', 'C', 0), ('va', 'F', 0), ('vc', 'B', 0), ('cl', 'F', 0)); block(40, major, 5, ('fl', 'S', 1), ('v1', 'C', 0), ('v2', 'F', 0), ('bn', 'B', 0), ('hn', 'S', -1))
    s.say(STRINGS + ' ob cl bn fl hn tp tb', 42, 'f'); block(42, major, 0, ('v1', 'S', 1), ('tp', 'S', 0), ('v2', 'C', 1), ('ob', 'C', 0), ('va', 'F', 0), ('vc', 'B', 0), ('cb', 'B', -1), ('hn', 'F', 0)); block(44, major, 0, ('v1', 'C', 1), ('fl', 'C', 1), ('v2', 'S', 0), ('hn', 'S', 0), ('va', 'F', 0), ('vc', 'B', 0), ('cb', 'B', -1), ('tb', 'B', 0)); s.hit('tm', 42, 4, 'x.x.x.xx', 0.45); s.hit('bd', 42, 4, 'x...', 0.45)
    s.line('tp', 44, 'G4:.5 B4:.5 D5:1 r:.5 E5:.5 D5:.5 C5:.5 | B4:.5 A4:.5 G4:.5 B4:.5 A4:1. D5:1.'); s.say(STRINGS, 46, 'mp'); s.pad(46, 'G B7', ('v1', 'v2', 'va', 'vc'), (74, 67, 62, 47))
    return looped(s, piano=1.8)


def rematch(looped):
    """Two bands march in from opposite ends of the same street, each in its own key, each quite sure of having won. They meet in the middle, and nobody could say what is being played. A clarinet waits for them to finish. Then there is only one band, and it has lost, and it plays much better."""
    s = new('Le Pays ou tout le monde gagne', 116, 4, 2)
    A, B = 'D D A7 D G D/A A7 D', 'Bm F#m G D Em Bm A A7'
    tune = 'D5:1.5! A4:.5. D5:.5. E5:.5. F#5:1! | A5:1.5! F#5:.5 D5:2 | G5:.5. F#5:.5. E5:1! C#5:.5. D5:.5. E5:1! | F#5:3! r:1 | G5:1.5! F#5:.5. E5:.5. D5:.5. B4:1 | A5:1.5! F#5:.5 D5:2 | E5:.5. F#5:.5. G5:1! E5:1. C#5:1. | D5:3! r:1'
    other = 'F5:.5. F5:.5. Bb5:1! F5:.5. D5:.5. Bb4:1 | C5:1 D5:.5. Eb5:.5. C5:2 | F5:.5. F5:.5. A5:1! F5:.5. Eb5:.5. C5:1 | D5:1. F5:1. Bb5:2!'
    trio = 'D5:2~ F#5:2 | C#5:2~ A4:2 | B4:1.5~ C#5:.5~ D5:1~ B4:1 | A4:3 r:1 | G4:1.5~ A4:.5~ B4:1~ E5:1 | D5:2~ B4:2 | C#5:1~ D5:1~ E5:1~ G5:1 | E5:3 r:1'
    def march(bar, bars, loud=0.5, cym=True):
        s.hit('sn', bar, bars, 'X..xX.xxX..xXxxx|X..xX.xxX.xxXxXx', loud * 0.7); s.hit('bd', bar, bars, 'X.x.', loud)
        if cym: s.hit('cy', bar, bars, 'o.o.', loud * 0.7)
    s.hit('sn', 0, 2, 'X..xX.xxX..xXxxx', 0.3); s.hit('bd', 0, 2, 'x.x.', 0.3)
    # The first band, brass, in D.
    s.say('tp tb tu hn', 2, 'f'); s.line('tp', 2, tune); s.pad(2, A, ('hn', 'tb'), (62, 55), '.'); s.bass(2, A, ('tu',), [0, 1, 2, 3], 38, '.'); march(2, 8, 0.5)
    # The second, fifes and clarinets, in B flat, further up the street.
    s.say('pc cl bn ob', 10, 'f'); s.line('pc', 10, other, 12); s.line('ob', 10, other); s.line('cl', 10, other, -12); s.line('pc', 14, other, 12); s.line('ob', 14, other); s.line('cl', 14, other, -12); s.bass(10, 'Bb F F7 Bb Bb F F7 Bb', ('bn',), [0, 1, 2, 3], 43, '.'); s.hit('st', 10, 8, 'x.xxx.xxx.xxxxxx', 0.6); s.hit('tm', 10, 8, 'x.x.x.xx', 0.6)
    # They meet.
    s.line('tp', 18, ' | '.join(tune.split('|')[:4])); s.pad(18, 'D D A7 D', ('hn', 'tb'), (62, 55), '.'); s.bass(18, 'D D A7 D', ('tu',), [0, 1, 2, 3], 38, '.'); march(18, 4, 0.6); s.line('pc', 18, other, 12); s.line('ob', 18, other); s.line('cl', 18, other, -12); s.bass(18, 'Bb F F7 Bb', ('bn',), [0, 1, 2, 3], 43, '.')
    s.hit('gg', 22, 1, 'x...', 0.6); s.hit('cy', 22, 1, 'X...', 0.7); s.hit('rt', 22, 1, '..x.', 0.4)
    # Before there was anything to win.
    s.say('cl', 24, 'mp'); s.say(STRINGS, 24, 'pizz.'); s.say(STRINGS, 24, 'p'); s.line('cl', 24, trio); s.bass(24, B, ('cb', 'vc'), [0, 2], 43); s.run(24, B, 'va', ['_', 2, '_', 3], step=1, low=52)
    s.say(STRINGS, 32, 'arco'); s.say(STRINGS + ' cs', 32, 'mp'); s.line('cs', 32, trio, -12); s.line('v1', 32, 'F#5:4~ | E5:4 | D5:4~ | F#5:4 | G5:4~ | F#5:4 | E5:4~ | C#5:4'); s.pad(32, B, ('v2', 'va'), (66, 61)); s.bass(32, B, ('cb',)); s.hit('st', 36, 4, 'x..xx.xxx..xxxxx', 0.25); s.say(STRINGS, 38, 'cresc'); s.swell(40, 0.6, 'mid')
    # One band.
    s.say('tp tb tu hn pc cl ob bn ' + STRINGS, 40, 'f'); s.voices(40, tune, ('tp', 0), ('v1', 12), ('ob', 0)); s.voices(40, 'A4:1.5 F#4:.5 A4:1 D5:1 | C#5:1 D5:1 F#4:2 | E4:1 G4:1 A4:1 G4:1 | F#4:1 A4:1 D5:1 C5:1 | B4:2 G4:2 | A4:1 B4:1 A4:1 F#4:1 | G4:1 B4:1 C#5:1 A4:1 | A4:2 D4:2', ('hn', 0), ('cl', 0)); s.pad(40, A, ('v2', 'va'), (69, 62), '.'); s.pad(40, A, ('tb',), (55,), '.'); s.bass(40, A, ('tu', 'cb'), [0, 1, 2, 3], 38, '.'); s.bass(40, A, ('vc', 'bn'), [0, 2], 43, '.'); march(40, 8, 0.65)
    s.line('pc', 41, 'r:2 A6:.25 B6:.25 A6:.25 F#6:.25 D6:1. | r:4 | r:2 A6:.25 B6:.25 A6:.25 F#6:.25 D6:1. | r:4 | r:2 A6:.25 B6:.25 A6:.25 F#6:.25 D6:1. | r:4 | D7:2* r:2')
    s.voices(48, trio, ('v1', 12), ('hn', -12)); s.line('tp', 48, 'r:2 F#5:.5. F#5:.5. F#5:1! | r:4 | r:2 D5:.5. D5:.5. G5:1! | F#5:2 r:2 | r:2 B4:.5. B4:.5. E5:1! | r:4 | r:2 E5:.5. E5:.5. A5:1! | A5:2 r:2'); s.pad(48, B, ('v2', 'va'), (69, 61), 't'); s.pad(48, B, ('tb',), (55,)); s.bass(48, B, ('tu', 'cb', 'vc'), [0, 2], 38); march(48, 8, 0.55)
    s.hit('sn', 56, 2, 'X..xX.xxX..xXxxx', 0.3); s.hit('bd', 56, 2, 'x.x.', 0.3)
    return looped(s)


def contrary(looped):
    """Little wheels: a marimba repeats twelve notes, a xylophone the same twelve one step behind, then two, then three, and the pattern between them never stops changing although nobody changes anything. When an oboe climbs, a cello goes down. In the middle everybody agrees, on one note, and it is dreadful."""
    s = new('Le Pays ou tout le monde est d accord', 132, 3, -1)
    CELL = [0, 2, 4, 1, 3, 5, 2, 4, 3, 1, 4, 2]; LANDS = ['Fmaj9', 'Dm9', 'Bbmaj9', 'Gm9', 'Ebmaj9', 'Cm9', 'Db', 'C7']
    def wheels(bar, name, late, parts=('mb', 'xy'), lows=(55, 67)):
        for (part, low), back in zip(zip(parts, lows), (0, late)): s.run(bar, ' '.join([name] * 4), part, CELL[back:] + CELL[:back], step=0.25, low=low)
    climb = ['F4:3 | G4:3 | A4:3 | C5:3', 'D5:3 | E5:3 | F5:3 | A5:3', 'D5:3 | F5:3 | A5:3 | C6:3', 'Bb5:3 | D6:3 | A5:3 | F5:3', 'G5:3 | Bb5:3 | D6:3 | F6:3', 'Eb6:3 | D6:3 | C6:3 | G5:3', 'Ab5:3 | F5:3 | Ab5:3 | Db6:3', 'E5:3 | G5:3 | Bb5:3 | C6:3']
    fall = ['C4:3 | A3:3 | G3:3 | F3:3', 'F3:3 | E3:3 | D3:3 | A2:3', 'C4:3 | A3:3 | F3:3 | Bb2:3', 'D3:3 | Bb2:3 | F3:3 | A3:3', 'Bb3:3 | G3:3 | F3:3 | Eb3:3', 'C3:3 | Eb3:3 | G3:3 | Bb3:3', 'F3:3 | Ab3:3 | F3:3 | Db3:3', 'Bb3:3 | G3:3 | E3:3 | C3:3']
    s.say('mb xy', 0, 'mf'); s.run(0, 'Fmaj9 Fmaj9 Fmaj9 Fmaj9', 'mb', CELL, step=0.25, low=55)
    bar = 4
    for turn in range(8):
        name = LANDS[turn]; wheels(bar, name, turn + 1); s.hit('tk', bar, 4, 'x..x.x', 0.4)
        s.say('ob', bar, 'mf'); s.say('cs', bar, 'mf'); s.line('ob', bar, '~ '.join(climb[turn].split(' | ')).replace('~ ', '~ | ')) ; s.line('cs', bar, '~ '.join(fall[turn].split(' | ')).replace('~ ', '~ | '))
        if turn > 1: s.say('pl', bar, 'mp'); s.comp(bar, ' '.join([name] * 4), 'b..b..', bass=38, art='~'); s.hit('mi', bar, 4, 'x..x.x', 0.3)
        if turn > 3: s.say('v2 va', bar, 'mp'); s.run(bar, ' '.join([name] * 4), 'va', [2, 3], step=0.5, low=53, art='.'); s.run(bar, ' '.join([name] * 4), 'v2', [4, 3], step=0.5, low=57, art='.')
        if turn > 5: s.say('cb hn', bar, 'mf'); s.bass(bar, ' '.join([name] * 4), ('cb',), [0, 1.5], 38, '.'); s.pad(bar, ' '.join([name] * 4), ('hn',), (60,)); s.hit('bd', bar, 4, 'x..x..', 0.4)
        bar += 4
    # Everybody agrees.
    same = 'C4:.5. C4:.5. C4:.5. C4:.5. C4:.5. C4:.5. | ' * 5 + 'C4:.5. C4:.5. C4:.5. C4:.5. C4:.5. C4:.5.'
    s.say('v1 v2 va vc ob cl tp hn pl', bar, 'f'); s.voices(bar, same, ('v1', 12), ('v2', 0), ('va', 0), ('vc', 0), ('ob', 12), ('cl', 0), ('tp', 0), ('hn', 0), ('pl', -24)); s.hit('sn', bar, 6, 'xxxxxx', 0.4); s.hit('bd', bar, 6, 'xxxxxx', 0.35); s.hit('gg', bar + 6, 1, 'x..', 0.5); bar += 7
    # A question; its echo, which does not mean it; and everybody goes back to not agreeing at all.
    s.say('vs cs', bar, 'mp'); s.line('vs', bar, 'A5:1~ G5:1~ C6:1 | r:3'); s.line('cs', bar + 1, 'A3:1~ G3:1~ C4:1'); s.line('vs', bar + 2, 'A5:1~ G5:1~ D6:1 | r:3'); s.line('cs', bar + 3, 'A3:1~ G3:1~ C4:1'); bar += 4
    for turn, name in enumerate(('Dm9', 'Bbmaj9', 'Gm9', 'C9', 'Fmaj9', 'Fmaj9')):
        four = ' '.join([name] * 4); s.say('mb xy pn', bar, 'f'); wheels(bar, name, 3 + turn, ('mb', 'xy')); s.run(bar, four, 'pn', CELL[6:] + CELL[:6], step=0.25, low=60, art='.'); s.comp(bar, four, 'b..b..', bass=38, art='~'); s.run(bar, four, 'va', [2, 3], step=0.5, low=53, art='.'); s.bass(bar, four, ('cb',), [0, 1.5], 38, '.'); s.hit('bd', bar, 4, 'x..x..', 0.45); s.hit('mi', bar, 4, 'x..x.x', 0.4); s.hit('tk', bar, 4, 'x..x.x', 0.45)
        up, down = [('A5:3~ | C6:3~ | E6:3~ | F6:3', 'A3:3~ | G3:3~ | F3:3~ | D3:3'), ('D6:3~ | C6:3~ | D6:3~ | F6:3', 'F3:3~ | D3:3~ | C3:3~ | Bb2:3'), ('D6:3~ | F6:3~ | G6:3~ | A6:3', 'Bb3:3~ | A3:3~ | F3:3~ | G3:3'), ('G6:3~ | E6:3~ | D6:3~ | Bb5:3', 'C3:3~ | D3:3~ | E3:3~ | G3:3'), ('A5:3~ | C6:3~ | F6:3~ | G6:3', 'C4:3~ | A3:3~ | G3:3~ | F3:3'), ('A6:3~ | A6:3~ | A6:3~ | A6:3', 'F3:3~ | C3:3~ | F2:3~ | F2:3')][turn]
        s.say('v1 vc fl', bar, 'f'); s.voices(bar, up, ('v1', 0), ('fl', 0)); s.line('vc', bar, down); bar += 4
    return looped(s, 4, piano=1.3)


def unbroken(looped):
    """Glass: small hammers, a triangle, violins so high that they hardly touch. The harmony floats without ever landing, and every phrase stops one note short, on purpose. Then something cracks. Nobody dies of it; for the only time, the tune comes home."""
    s = new('Le Pays ou rien ne casse', 108, 4.5, 1)
    A = 'Gmaj9 Alyd Gmaj9 F#m9 Emaj9 F#m9 Cmaj9 D9'; B = 'Ebmaj9 Flyd Dm9 Gm9 Ebmaj9 Cm9 Am7b5 D7b9'
    tune = 'B5:1.5~ D6:1~ F#6:.5~ A6:1.5 | G#6:1.5~ E6:1~ C#6:.5~ B5:1.5 | B5:1.5~ D6:1~ F#6:.5~ B6:1.5 | A6:3 r:1.5 | G#6:1.5~ F#6:1~ D#6:.5~ B5:1.5 | C#6:1.5~ E6:1~ A6:.5~ G#6:1.5 | G6:1.5~ E6:1~ D6:.5~ B5:1.5 | C6:1.5~ A5:1 r:2'
    dark = 'D6:1.5~ Bb5:1~ G5:.5~ F5:1.5 | G5:1.5~ A5:1~ B5:.5~ C6:1.5 | A5:3~ F5:1.5 | Bb5:3 r:1.5 | D6:1.5~ F6:1~ D6:.5~ Bb5:1.5 | Eb6:1.5~ D6:1~ C6:.5~ G5:1.5 | C6:1.5~ Eb6:1~ D6:.5~ C6:1.5 | A5:3 r:1.5'
    ICE = [0, 2, 4, 5, 4, 2, 6, 4, 2]
    s.say('vb', 0, 'mp'); s.hit('tr', 0, 4, 'o........|.........', 0.5); s.run(0, 'Gmaj9 Alyd Gmaj9 F#m9', 'vb', ICE, low=62)
    s.say('gl', 4, 'mf'); s.line('gl', 4, tune); s.run(4, A, 'vb', ICE, low=62); s.say('v1 v2', 4, 'pp'); s.pad(4, A, ('v1', 'v2'), (86, 79), 't')
    s.say('pn pl', 12, 'mp'); s.say('fl', 12, 'mp'); s.line('fl', 12, tune); s.run(12, A, 'pn', ICE, low=74, art='~'); s.comp(12, A, 'b........', bass=50, art='~'); s.pad(12, A, ('v1', 'v2'), (86, 79), 't'); s.hit('tr', 12, 8, 'o........|.........', 0.5)
    s.say('ob cs v2 va', 20, 'mp'); s.say('v1', 20, 'p'); s.line('ob', 20, dark); s.pad(20, B, ('v1', 'v2', 'va'), (79, 72, 65), 't'); s.line('cs', 20, 'G3:4.5~ | A3:4.5~ | F3:4.5~ | D4:4.5~ | Bb3:4.5~ | G3:4.5~ | C4:4.5~ | A3:4.5'); s.run(20, B, 'hp', ICE, low=55); s.say('hp', 20, 'mp'); s.hit('sl', 20, 8, 'o..o..o..', 0.3)
    # It is taken up by more and more careful hands.
    s.say('v1 fl gl', 28, 'mf'); s.say('v2 va hn', 28, 'mp'); s.voices(28, tune, ('v1', 0), ('gl', 0), ('cl', -12)); s.say('cl vb', 28, 'mf'); s.run(28, A, 'pn', ICE, low=74, art='~'); s.run(28, A, 'vb', ICE[3:] + ICE[:3], low=62); s.pad(28, A, ('v2', 'va', 'hn'), (71, 66, 57)); s.comp(28, A, 'b...c....', bass=43, art='~'); s.say('v1 v2 va', 34, 'cresc'); s.swell(36, 0.7, 'mid')
    # Crack.
    s.hit('an', 36, 1, 'x........', 0.6); s.hit('bt', 36, 1, 'x........', 0.8); s.hit('tk', 36, 1, '.x.xx.x.x', 0.7); s.hit('sb', 36, 1, '..x..x...', 0.4)
    s.say('gl', 38, 'p'); s.line('gl', 38, 'r:3 D6:1.5 | r:4.5')
    s.say(STRINGS + ' hp cs', 40, 'mf'); s.voices(40, 'B4:1.5~ D5:1~ F#5:.5~ A5:1.5 | G5:1.5~ E5:1~ C5:.5~ B4:1.5 | A4:1.5~ C5:1~ D5:.5~ F#5:1.5 | G5:4.5', ('v1', 0), ('cs', -12)); s.pad(40, 'G C D G', ('v2', 'va', 'vc'), (67, 62, 50)); s.bass(40, 'G C D G'); s.run(40, 'G C D G', 'hp', ICE, low=43)
    s.voices(44, 'B5:1.5~ D6:1~ F#6:.5~ A6:1.5 | G6:1.5~ E6:1~ C6:.5~ B5:1.5 | A5:1.5~ C6:1~ D6:.5~ F#6:1.5 | G6:4.5', ('v1', 0), ('fl', 0)); s.pad(44, 'Em7 C D9 G', ('v2', 'va', 'vc'), (71, 64, 52)); s.bass(44, 'Em7 C D9 G'); s.run(44, 'Em7 C D9 G', 'hp', ICE, low=43); s.say('v1 v2 va vc cb', 46, 'dim')
    s.say('v1 v2 va vc cb', 48, 'pp')
    s.run(48, 'Gmaj9 Alyd', 'vb', ICE, low=62); s.hit('tr', 48, 2, 'o........', 0.5)
    return looped(s, piano=1.8, harp=0.09, kit=5)


def threshold(looped):
    """A jig, all windows open: a fiddle, a piccolo, a drum played with the hand, and a drone that holds the house up. It dances through every room and never sits down. Then three knocks. The door shuts, gently, behind somebody who has come in, and the same tune is a song by the fire."""
    s = new('Le Pays grand ouvert', 176, 3, 2)
    A, B, C = 'D D C G D D C D', 'G D C G G D Am D', 'Bm A G D Em G A A'
    one = 'D5:.5 E5:.5 F#5:.5 A5:1 F#5:.5 | A5:.5 B5:.5 A5:.5 F#5:1 D5:.5 | E5:.5 F#5:.5 E5:.5 C5:1 E5:.5 | D5:.5 B4:.5 G4:.5 B4:1 A4:.5 | D5:.5 E5:.5 F#5:.5 A5:1 F#5:.5 | A5:.5 B5:.5 C6:.5 B5:1 A5:.5 | G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 E5:.5 | D5:1.5 D5:1 r:.5'
    two = 'B5:1 G5:.5 B5:.5 C6:.5 D6:.5 | A5:1 F#5:.5 A5:.5 B5:.5 A5:.5 | G5:.5 E5:.5 C5:.5 E5:1 G5:.5 | D5:.5 G5:.5 B5:.5 D6:1.5 | B5:1 G5:.5 B5:.5 C6:.5 D6:.5 | A5:.5 F#5:.5 D5:.5 F#5:1 A5:.5 | C6:.5 B5:.5 A5:.5 E5:.5 A5:.5 C6:.5 | D5:1.5 D5:1 r:.5'
    slow = 'D5:2~ F#5:1 | E5:2~ C#5:1 | B4:1.5~ D5:.5~ G5:1 | F#5:3 | G5:2~ E5:1 | D5:1.5~ B4:.5~ G4:1 | A4:3~ | C#5:2 r:1'
    def hands(bar, bars, loud=0.5): s.hit('lo', bar, bars, 'X..x..', loud); s.hit('mi', bar, bars, '.ox.ox', loud * 0.8)
    def drone(bar, bars, how='mp'): s.say('va vc', bar, how); s.line('vc', bar, ' | '.join(['D3+A3:3'] * bars)); s.line('va', bar, ' | '.join(['D4:3'] * bars))
    hands(0, 4, 0.4); drone(0, 4, 'p')
    s.say('vs', 4, 'f'); s.line('vs', 4, one); drone(4, 8); hands(4, 8, 0.4); s.line('vs', 12, two); s.bass(12, B, ('cb',), [0, 1.5], 40); s.say('cb va', 12, 'mp'); s.run(12, B, 'va', ['_', 2, 3, '_', 2, 3], low=54, art='.'); hands(12, 8, 0.45); s.hit('tm', 12, 8, '..x..x', 0.4)
    s.say('pc cl', 20, 'mf'); s.voices(20, one, ('pc', 12), ('vs', 0)); s.line('cl', 20, 'A4:3 | F#4:3 | G4:3 | D4:3 | A4:3 | F#4:3 | G4:3 | F#4:1.5 F#4:1 r:.5'); drone(20, 8, 'mf'); hands(20, 8, 0.5); s.hit('sd', 20, 8, 'x.xx.x', 0.25)
    s.say('v1 v2 hn', 28, 'mf'); s.voices(28, two, ('v1', 0), ('pc', 12)); s.pad(28, B, ('hn', 'v2'), (59, 66)); s.bass(28, B, ('cb', 'vc'), [0, 1.5], 40, '.'); s.run(28, B, 'va', ['_', 2, 3, '_', 2, 3], low=54, art='.'); hands(28, 8, 0.6); s.hit('tm', 28, 8, 'x.xx.x', 0.45); s.hit('bd', 28, 8, 'x.....', 0.5)
    # Every room at once: the fiddle's tune, with the slow one over it.
    s.say(STRINGS + ' tp hn fl', 36, 'f'); s.line('v1', 36, slow, 12); s.line('hn', 36, slow, -12); s.run(36, C, 'vs', [2, 3, 4, 5, 4, 3], low=62); s.pad(36, C, ('v2',), (66,)); s.bass(36, C, ('cb', 'vc'), [0, 1.5], 40, '.'); s.run(36, C, 'va', ['_', 2, 3, '_', 2, 3], low=54, art='.'); hands(36, 8, 0.6); s.hit('bd', 36, 8, 'x..x..', 0.5); s.hit('tm', 36, 8, 'x.xx.x', 0.5)
    s.voices(44, one, ('v1', 12), ('fl', 12), ('tp', 0)); s.line('hn', 44, 'D4:3 | D4:3 | C4:3 | B3:3 | D4:3 | D4:3 | C4:3 | D4:3'); s.pad(44, A, ('v2', 'va'), (69, 62), '.'); s.bass(44, A, ('cb', 'vc'), [0, 1.5], 40, '.'); hands(44, 8, 0.7); s.hit('bd', 44, 8, 'x..x.x', 0.6); s.hit('sd', 44, 8, 'x.xx.x', 0.35); s.hit('cy', 44, 8, 'o.....|......|......|......', 0.6)
    # Somebody knocks.
    s.hit('ll', 53, 1, 'x.x.x.', 0.7); s.hit('bd', 55, 1, 'x..', 0.3); s.hit('rb', 54, 1, 'x..', 0.4)
    s.say('vs hp', 57, 'mp'); s.line('vs', 57, slow); s.run(57, C, 'hp', FLOW[:6], low=45); s.say('v2 va vc', 57, 'pp'); s.pad(57, C, ('v2', 'va', 'vc'), (66, 61, 50)); s.say('cs', 65, 'mf'); s.line('cs', 65, slow, -12); s.run(65, C, 'hp', FLOW[:6], low=45); s.pad(65, C, ('v2', 'va'), (66, 61)); s.bass(65, C); s.say('cb', 65, 'p'); s.line('vs', 65, 'F#5:3~ | E5:3 | D5:3~ | A5:3 | B5:3~ | D5:3 | E5:3~ | E5:2 r:1')
    hands(71, 4, 0.3); drone(73, 2, 'p')
    return looped(s, 4, harp=0.08)


def chalk(looped):
    """One rhythm on a side drum, from the first bar to the last; one tune, given from hand to hand, and never the same hand twice. Nothing is taken away: whoever has come in stays. It only grows. At the very top it rains."""
    s = new('Le Pays ou rien ne s efface', 88, 3, 0)
    G = 'C C C C Bb/C Bb/C C C C C Fm/C Fm/C Db/C Db/C C C'
    tune = 'C5:1.5~ D5:.25~ C5:.25~ B4:.5~ C5:.5 | G4:2~ E4:.5~ G4:.5 | A4:.75~ B4:.25~ C5:1~ B4:.5~ A4:.5 | G4:3 | F4:.5~ G4:.5~ Bb4:1~ A4:.5~ G4:.5 | F4:1.5~ D4:.5~ F4:1 | E4:.5~ F4:.25~ E4:.25~ D4:.5~ E4:.5~ G4:1 | C4:2 r:1 | C5:.5~ D5:.5~ E5:1.5~ D5:.5 | C5:1~ G4:2 | Ab4:.5~ Bb4:.25~ Ab4:.25~ G4:.5~ Ab4:.5~ C5:1 | F4:3 | Db5:.75~ C5:.25~ Bb4:.5~ Ab4:.5~ F4:1 | Ab4:.5~ G4:.5~ F4:.5~ Db4:.5~ F4:1 | E4:.5~ F4:.25~ E4:.25~ D4:.5~ C4:1.5~ | C4:2 r:1'
    BEAT = 'x.xxx.x.xoxo|x.xxx.xxxxxx'
    for b in range(0, 72, 2): s.hit('st' if b < 34 else 'sn', b, 2, BEAT, 0.3 + 0.004 * b if b < 34 else 0.2 + 0.0045 * b)
    def plucked(bar, chords, parts=('cb', 'vc')): s.bass(bar, chords, parts, [0, 1, 2], 41)
    s.say(STRINGS, 0, 'pizz.'); s.say('vc cb', 0, 'p'); plucked(0, 'C C')
    steps = [
        ('p', [('cl', 0)], ''), ('mp', [('bn', -12), ('eh', 0)], 'hp'), ('mf', [('tp', 0), ('fl', 12)], 'hp va v2'), ('f', [('v1', 12), ('ob', 0), ('hn', -12)], 'hp va v2 tb')]
    bar = 2
    for how, who, under in steps:
        for part, _ in who: s.say(part, bar, how)
        s.voices(bar, tune, *who); plucked(bar, G); s.say('vc cb', bar, how)
        if 'hp' in under: s.say('hp', bar, how); s.run(bar, G, 'hp', [0, 3, 4], step=1, low=43)
        if 'va' in under: s.say('va v2', bar, how); s.run(bar, G, 'va', ['_', 2, 2, '_', 2, 2], low=52); s.run(bar, G, 'v2', ['_', 3, 3, '_', 3, 3], low=55)
        if 'tb' in under: s.say('tb tu', bar, 'mf'); s.pad(bar, G, ('tb',), (55,), '-'); s.bass(bar, G, ('tu',), [0], 36); s.hit('bd', bar, 16, 'x..', 0.45); s.hit('tm', bar, 16, '..xx..', 0.35)
        bar += 16
    # For one moment another key, a door on another year, with everybody in it.
    s.say(STRINGS, bar, 'arco'); s.say(STRINGS + ' tp hn tb tu fl ob cl ti', bar, 'ff'); E = 'E E B7 B7 E E C G7'
    s.voices(bar, 'E5:1.5~ F#5:.25~ E5:.25~ D#5:.5~ E5:.5 | B4:2~ G#4:.5~ B4:.5 | A4:.75~ B4:.25~ C#5:1~ D#5:.5~ F#5:.5 | B4:3 | E5:.5~ F#5:.5~ G#5:1.5~ F#5:.5 | E5:1~ B4:2 | C5:.5~ D5:.25~ C5:.25~ B4:.5~ C5:.5~ E5:1 | D5:2 B4:1', ('v1', 12), ('tp', 0), ('ob', 0), ('hn', -12), ('fl', 12)); s.pad(bar, E, ('v2', 'va', 'tb'), (71, 64, 56), 't'); s.bass(bar, E, ('cb', 'vc', 'tu'), [0, 1, 2], 38); s.hit('bd', bar, 8, 'X.x', 0.6); s.hit('cy', bar, 8, 'x..|...', 0.6); s.hit('sn', bar, 8, BEAT, 0.5); bar += 8
    s.hit('gg', bar, 1, 'x..', 0.6); s.hit('cy', bar, 1, 'X..', 0.7); s.hit('bd', bar, 1, 'X..', 0.7)
    # The rain. Only the drum does not know that it is over.
    s.say(STRINGS + ' hp', bar, 'pp'); s.pad(bar, 'C C Fm/C Fm/C C C', ('v1', 'v2', 'va'), (84, 76, 67), 't'); s.run(bar, 'C C Fm/C Fm/C C C', 'hp', [7, 6, 5, 4, 3, 2], low=48); s.hit('bt', bar + 1, 1, 'x..', 0.4); s.hit('st', bar + 2, 4, BEAT, 0.22); s.say('fl', bar + 4, 'p'); s.line('fl', bar + 4, 'G5:1~ E5:.5~ C5:1.5~ | C5:3')
    return looped(s, harp=0.07, kit=2.2)


def franc(looped):
    """A tune with nothing on: no chord, no bass, no hurry. A trumpet far away says it; the strings say it all together, on one string. Where there are two voices they are a bare fifth apart. Only once, at the end, does somebody dare a chord, and it is a kind one."""
    s = new('Le Pays ou l on ne ment plus', 66, 4, -1)
    tune = 'C4:1 F4:1.5~ G4:.5 A4:1 | G4:1.5~ F4:.5 D4:2 | C4:1 F4:1 A4:1.5~ Bb4:.5 | C5:3 r:1 | D5:1.5~ C5:.5 A4:1 F4:1 | G4:2 A4:1 Bb4:1 | A4:1 G4:1 F4:1.5~ G4:.5 | F4:3 r:1'
    song = 'A4:2 C5:1 D5:1 | F5:3 D5:1 | C5:1.5~ A4:.5 G4:1 A4:1 | D4:3 r:1 | F4:1 G4:1 A4:1 C5:1 | D5:1.5~ F5:.5 G5:2 | F5:1 D5:1 C5:1 A4:1 | G4:3 r:1'
    s.say('tp', 0, 'p'); s.line('tp', 0, tune, 0)
    s.say('v1 v2 va vc', 9, 'mf'); s.voices(9, tune, ('v1', 0), ('v2', 0), ('va', 0), ('vc', -12))
    s.say('pn', 17, 'mp'); s.line('pn', 17, song); s.hit('bd', 18, 1, 'x...', 0.25); s.say('pl', 17, 'p'); s.line('pl', 17, 'D2+A2:4 | r:4 | F2+C3:4 | r:4 | D2+A2:4 | G2+D3:4 | Bb2+F3:4 | C2+G2:4')
    # Two voices, a fifth apart, that do not spare each other.
    s.say('ob bn', 25, 'mf'); s.line('ob', 25, tune, 7); s.line('bn', 25, tune, -12); s.say('ti', 25, 'pp'); s.line('ti', 26, 'F2:1 r:3 | r:4 | r:4 | r:4 | F2:1 r:3 | r:4 | F2:1 r:3')
    # Everybody, the same thing, to everybody's face.
    s.say('tp tb hn vc va v1 v2 cb tu', 33, 'f'); s.voices(33, song, ('tp', 0), ('hn', -12), ('tb', -12), ('v1', 12), ('v2', 0), ('va', 0), ('vc', -12), ('cs', -12)); s.say('cs ti', 33, 'f'); s.line('ti', 33, 'D3:1! r:3 | D3:1 r:3 | C3:1! r:3 | D3:1 r:3 | F2:1! r:3 | G2:1 r:3 | D3:1! r:3 | C3:1 r:3'); s.hit('bd', 33, 8, 'x...', 0.5); s.hit('be', 33, 8, 'x...|....', 0.4); s.line('cb', 33, 'D2:4 | D2:4 | C2:4 | D2:4 | F2:4 | G2:4 | D2:4 | C2:4')
    s.hit('gg', 41, 1, 'x...', 0.4)
    # Three falling notes, unsure.
    s.say('cs', 43, 'p'); s.line('cs', 43, 'A3:1 G3:1 r:2 | r:4 | A3:1 G3:1 F3:2 | r:4'); s.say('fl', 45, 'p'); s.line('fl', 45, 'r:4 | A5:1 G5:1 F5:2'); s.say('v1 v2 va vc cb', 47, 'mp'); s.pad(47, 'Bbmaj9 F Gm9 F', ('v1', 'v2', 'va', 'vc'), (74, 69, 62, 53)); s.bass(47, 'Bbmaj9 F Gm9 F'); s.line('cs', 47, 'A3:1~ G3:1~ F3:2 | C4:4 | Bb3:1~ A3:1~ G3:2 | F3:4'); s.say(STRINGS, 49, 'dim')
    return looped(s, piano=1.8)


def appel(looped):
    """Night, and a great deal of room. A horn calls in two falling notes; another horn, far off, might be an echo. The strings hold every note of the scale at once, very quietly, like a wood. The calls cross and come closer; they turn into a storm of calls. Then three notes, a name; and it is given back."""
    s = new('Le Pays ou l on n appelle personne', 60, 4, 1)
    def wood(bar, bars, how='pp', chords=None):
        s.say('v1 v2 va vc cb', bar, how)
        for part, note in (('v1', 'F#5+A5'), ('v2', 'D5+E5'), ('va', 'B4'), ('vc', 'E3+B3'), ('cb', 'E2')): s.line(part, bar, ' | '.join([note + ':4~'] * (bars - 1) + [note + ':4']))
    s.hit('gg', 0, 1, 'o...', 0.35); s.hit('bw', 1, 1, 'x...', 0.4); wood(0, 12)
    s.say('hn', 1, 'mf'); s.line('hn', 1, 'D5:1.5~ B4:2.5 | r:4 | r:4 | D5:1.5~ B4:1~ A4:1.5 | r:4 | r:4 | E5:1~ D5:.5~ B4:2.5 | r:4'); s.say('tp', 2, 'pp'); s.line('tp', 2, 'r:2 D5:1.5~ B4:.5~ | B4:4 | r:4 | r:2 D5:1.5~ B4:.5 | A4:4 | r:4 | r:1 E5:1~ D5:.5~ B4:1.5'); s.hit('cw', 3, 1, '..o...o.', 0.3); s.hit('cw', 7, 1, 'o..o....', 0.3); s.say('fl', 5, 'p'); s.line('fl', 5, 'r:2 A6:.25 F#6:.25 A6:.25 F#6:.25 r:1 | r:4 | r:1 B6:.25 A6:.25 F#6:.25 E6:.25 r:2 | r:4 | r:4 | r:3 A6:.5 F#6:.5')
    # A cello goes and looks.
    s.say('cs', 12, 'mf'); s.line('cs', 12, 'E3:1~ B3:2~ C#4:1 | D4:1.5~ C#4:.5~ B3:2 | A3:1~ B3:1~ F#4:2 | E4:3 r:1 | G4:1.5~ F#4:.5~ E4:1~ B3:1 | C4:2~ E4:2 | F#4:1~ E4:1~ C4:1~ A3:1 | B3:3 r:1'); s.say('va vc cb hp', 12, 'p'); s.pad(12, 'Em9 G F#m7 E C Am9 F#m7b5 B7', ('v2', 'va'), (66, 59), 't'); s.bass(12, 'Em9 G F#m7 E C Am9 F#m7b5 B7'); s.line('hp', 12, 'r:2 B4:1 F#5:1 | r:4 | r:2 C#5:1 E5:1 | r:4 | r:2 G5:1 B5:1 | r:4 | r:2 E5:1 A5:1 | r:4'); s.line('hn', 15, 'r:2 D4:1.5~ B3:.5 | r:4'); s.say('ti', 18, 'pp'); s.note('ti', 72, 8, 'B2', 't'); s.say('ti', 18.25, 'cresc')
    # The storm: the same two notes from every side.
    s.say('hn tp ob fl tb v1 v2 va vc cb', 20, 'mf'); C = 'Em G C Am Em Bb F#dim7 B7'
    s.line('hn', 20, 'D5:1.5! B4:2.5 | r:2 D5:2! | B4:2 r:2 | E5:1.5! C5:2.5 | r:1 E5:1.5! B4:1.5 | F5:1.5! D5:2.5 | r:1 E5:1.5! C5:1.5 | D#5:1.5! B4:2.5'); s.line('tp', 20, 'r:1 G5:1.5! E5:1.5 | r:4 | r:1 G5:1.5! E5:1.5 | r:2 A5:2! | G5:2 r:2 | r:1 Bb5:1.5! F5:1.5 | r:2 A5:2! | F#5:4'); s.line('ob', 20, 'r:3 B5:1! | G5:3 r:1 | r:3 C6:1! | A5:3 r:1 | r:3 B5:1! | G5:2 D6:2! | C6:3 r:1 | D#6:2! B5:2'); s.line('tb', 21, 'D4:1.5! B3:2.5 | r:4 | C4:1.5! A3:2.5 | r:4 | D4:1.5! Bb3:2.5 | C4:4 | B3:4')
    s.run(20, C, 'v1', [4, 5, 6, 5], step=0.25, low=67); s.run(20, C, 'v2', [3, 4, 5, 4], step=0.25, low=60); s.run(20, C, 'va', [2, 3, 4, 3], step=0.25, low=52); s.bass(20, C, ('vc', 'cb'), [0, 2], 40); s.hit('bd', 20, 8, 'x.....x.', 0.45); s.swell(24, 0.5, 'mid'); s.hit('sc', 24, 1, 'x...', 0.5); s.say(STRINGS, 25, 'cresc'); s.swell(28, 0.9, 'long'); s.say(STRINGS + ' ti', 27, 'f'); s.line('ti', 24, 'E3:1! r:1 E3:.5 E3:.5 B2:1 | F3:1! r:3 | C3:1! r:1 C3:.5 C3:.5 F#2:1 | B2:4'); s.hit('gg', 28, 1, 'X...', 0.6)
    # Nothing comes.
    wood(29, 5); s.hit('cw', 30, 1, '...o....', 0.3); s.line('hn', 31, 'D4:1.5~ B3:2.5'); s.hit('bw', 32, 1, 'x...', 0.4)
    # A name; and somebody looks behind them, and gives it back.
    s.line('cs', 34, 'D4:1~ E4:1~ B3:2 | r:4'); s.say('eh', 35, 'mp'); s.line('eh', 35, 'D5:1~ E5:1~ B4:2')
    s.say(STRINGS + ' hp so al te ba', 36, 'mp'); K = 'G C/G D/G G Em C Am9 D G C/G D/G G'; s.line('v1', 36, 'D5:2~ A5:1.5~ G5:.5 | G5:1~ E5:1~ C5:2 | F#5:1.5~ A5:.5~ D6:2 | B5:4 | B5:2~ G5:1~ E5:1 | E5:1~ G5:1~ C6:2 | B5:1.5~ A5:.5~ G5:1~ E5:1 | F#5:3 r:1 | D5:2~ A5:1.5~ G5:.5 | G5:1~ E5:1~ C5:2 | A5:1.5~ F#5:.5~ D5:2 | G5:4'); s.pad(36, K, ('v2', 'va', 'vc'), (67, 60, 50)); s.bass(36, K); s.run(36, K, 'hp', FLOW, low=43); s.pad(40, 'Em C Am9 D G C/G D/G G', ('so', 'al', 'te', 'ba'), (74, 67, 59, 47)); s.line('hn', 40, 'r:4 | r:2 E4:2 | r:4 | D4:1~ E4:1~ A3:2 | r:4 | r:4 | r:4 | D4:1~ E4:1~ B3:2'); s.say('hn', 40, 'mf'); s.say(STRINGS, 46, 'dim')
    return looped(s, harp=0.09)


LANDS = dict(nearly=nearly, ball=ball, counting=counting, platform=platform, whisper=whisper, backwards=backwards, someday=someday, asking=asking, rematch=rematch, contrary=contrary, unbroken=unbroken, threshold=threshold, chalk=chalk, franc=franc, appel=appel)
