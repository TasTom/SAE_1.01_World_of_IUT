"""L'Auberge des Quatre. Trois maisons, trois airs, ecrits sur les memes accords et sans basse : chacune
croit avoir la piece entiere. La basse est l'air du cuisinier. Dans la piece du milieu, les quatre vont ensemble.
"""
from lands import FLOW, new
from score import transposed

STRINGS, CHOIR = 'v1 v2 va vc cb', 'so al te ba'
# In G, one bar a chord. Whatever is changed here must be tried with the three others.
FOUR = 'G D/F# Em C G/B C Am,D G'
GIVE = 'D5:.5 G5:.5 B5:.5 A5:.5 G5:.5 D5:.5 E5:.5 F#5:.5 | A5:1 F#5:.5 E5:.5 D5:1 r:1 | E5:.5 G5:.5 B5:.5 A5:.5 G5:.5 E5:.5 F#5:.5 G5:.5 | E5:1 C5:.5 D5:.5 E5:1 r:1 | D5:.5 G5:.5 B5:.5 D6:.5 B5:.5 G5:.5 A5:.5 B5:.5 | C6:1 G5:.5 A5:.5 G5:.5 E5:.5 G5:1 | A5:.5 C6:.5 B5:.5 A5:.5 F#5:.5 A5:.5 D5:.5 F#5:.5 | G5:1 D5:1 G5:1 r:1'
KEEP = 'G4:1 A4:1 B4:1 D5:1 | F#4:1 A4:1 D5:1 r:1 | E4:1 B4:1 G4:1 E4:1 | E4:1 G4:1 C5:1 r:1 | D4:1 G4:1 B4:1 D5:1 | E5:1 D5:1 C5:1 G4:1 | A4:1 C5:1 D5:1 C5:1 | B4:1 r:1 G4:1 r:1'
REST = 'B4:3~ A4:1 | A4:4 | G4:4 | E4:4 | G4:2~ D5:2 | C5:3~ B4:1 | A4:2~ F#4:2 | G4:4'
SOUP = 'G2:1.5~ A2:.5~ B2:2 | F#2:3~ D3:1 | E2:1.5~ F#2:.5~ G2:2 | C3:3~ B2:1 | B2:1.5~ C3:.5~ D3:2 | C3:3~ B2:1 | A2:2~ D3:2 | G2:3 r:1'


def bars(text, first, last): return ' |'.join(text.split('|')[first:last]).strip()


def give(looped):
    """Les Rendeurs: a fiddle that runs from door to door, a bell at each, and nobody underneath, for nobody has the time to sit down."""
    s = new('Trois paires de bottes', 138, 4, 3); K = 2; A = transposed(FOUR, K); B = 'F#m C#m D A Bm F#m D E'; C = 'F#m E D A/C# Bm A/C# D,B E'
    up = 'F#5:.5 G#5:.5 A5:.5 C#6:.5 A5:1 F#5:.5 A5:.5 | G#5:1 E5:.5 C#5:.5 G#5:1 r:1 | F#5:.5 A5:.5 D6:.5 A5:.5 F#5:1 A5:.5 F#5:.5 | E5:1 C#5:.5 A4:.5 E5:1 r:1 | D5:.5 F#5:.5 B5:.5 D6:.5 B5:1 F#5:1 | A5:1 F#5:.5 C#5:.5 A5:1 r:1 | F#5:.5 A5:.5 D6:.5 F#6:.5 D6:.5 A5:.5 F#5:.5 A5:.5 | G#5:1 B5:1 E5:1 r:1'
    def legs(bar, ch, full=False):
        s.run(bar, ch, 'va', [0, 2, 1, 2], low=52, art='.'); s.hit('tm', bar, len(ch.split()), 'x.xox.xo', 0.32 if not full else 0.5)
        if full: s.run(bar, ch, 'v2', ['_', 1, '_', 2], low=61, art='.'); s.hit('sd', bar, len(ch.split()), 'x..xx.x.', 0.22)
    bell = lambda bar, high='C#7:.5 A6:3.5': (s.line('gl', bar, high))
    s.say('va v2', 0, 'mp'); s.say('v2 va', 0, 'pizz.'); s.say('gl', 0, 'mp'); legs(0, 'A A'); bell(1)
    s.say('vs', 2, 'f'); s.line('vs', 2, GIVE, K); legs(2, A); bell(3); bell(5); bell(9)
    s.say('cl', 10, 'mf'); s.line('cl', 10, GIVE, K - 12); s.line('vs', 10, 'r:4 | r:2 E6:.5. D6:.5. C#6:.5. B5:.5. | r:4 | r:2 F#5:.5. A5:.5. D6:1 | r:4 | r:2 D6:.5. C#6:.5. B5:.5. A5:.5. | B5:.5. D6:.5. C#6:.5. B5:.5. G#5:.5. B5:.5. E5:1 | A5:1! r:3'); legs(10, A, True); bell(11); bell(13)
    # Uphill. A street that gets steeper, and the last house at the top.
    s.say('fl', 18, 'mf'); s.say('hn', 18, 'p'); s.line('fl', 18, up, 0); legs(18, B, True); s.pad(18, B, ('hn',), (61,)); s.say('ob', 22, 'mp'); s.line('ob', 22, 'D5:2~ B4:2 | C#5:2~ A4:2 | D5:2~ F#5:2 | E5:3 r:1')
    s.say('v1', 26, 'mf'); s.say('v1', 26, 'arco'); s.voices(26, bars(up, 0, 4), ('v1', 0), ('fl', 12)); s.line('v1', 30, 'D5:.5 F#5:.5 B5:.5 D6:.5 C#6:.5 B5:.5 A5:.5 B5:.5 | C#6:1 A5:.5 E5:.5 C#6:1 r:1 | D6:.5 F#6:.5 E6:.5 D6:.5 D#6:.5 B5:.5 C#6:.5 D#6:.5 | E6:1 B5:1 G#5:1 E5:1'); legs(26, C, True); s.pad(26, C, ('hn', 'vc'), (62, 57)); s.say('vc', 26, 'mp'); s.hit('tm', 32, 2, 'xxxxxxxx', 0.4)
    # Everybody was at home.
    s.say('v1 pc hn', 34, 'f'); s.say('vs', 34, 'f'); s.voices(34, GIVE, ('v1', K), ('pc', K + 12)); s.line('hn', 34, REST, K); legs(34, A, True); s.pad(34, A, ('vc',), (57,)); s.run(34, A, 'xy', ['_', 2, '_', 3], low=69, art='.'); s.say('xy', 34, 'mp'); [bell(b) for b in (35, 37, 41)]; s.hit('cw', 34, 8, 'x..x..x.', 0.2)
    # One pair of boots after another; then only the fiddle, already round the corner.
    s.say('ob cl', 42, 'mf'); s.line('ob', 42, bars(GIVE, 0, 4), K); s.line('cl', 42, 'r:2 E4:.5 A4:.5 C#5:.5 B4:.5 | A4:.5 E4:.5 F#4:.5 G#4:.5 B4:1 G#4:.5 F#4:.5 | E4:1 r:1 F#4:.5 A4:.5 C#5:.5 B4:.5 | A4:.5 F#4:.5 G#4:.5 A4:.5 F#4:1 r:1'); legs(42, 'A E/G# F#m D'); s.say('vs', 46, 'mp'); s.line('vs', 46, bars(GIVE, 4, 8), K); legs(46, 'A/C# D Bm,E A'); bell(49, 'r:2 C#7:.5 A6:1.5')
    return looped(s, kit=1.1)


def keep(looped):
    """Les Gardeurs: one note to a drawer. A marimba counts, each instrument is put away beside the last, and there is a place for the silence too."""
    s = new('Couvercle, etiquette, couvercle', 112, 4, -1); K = -2; A = transposed(FOUR, K); B = 'Dm A/C# Dm/C G/B Bb F/A Gm C7'
    second = 'F5:1. r:1 E5:1. r:1 | C5:1. r:1 E5:1. r:1 | D5:1. r:1 C5:1. r:1 | Bb4:1. r:1 D5:1. r:1 | C5:1. r:1 A4:1. r:1 | D5:1. r:1 F5:1. r:1 | Bb4:1. r:1 C5:1. r:1 | A4:1. r:1 F4:1. r:1'
    index = 'A4:.75. D5:.75. F5:.5. E5:.75. D5:.75. A4:.5. | G4:.75. C#5:.75. E5:.5. A5:2. | A4:.75. D5:.75. F5:.5. E5:.75. D5:.75. C5:.5. | B4:.75. D5:.75. G5:.5. F5:2. | D5:.75. F5:.75. Bb5:.5. A5:.75. G5:.75. F5:.5. | C5:.75. F5:.75. A5:.5. G5:.75. F5:.75. C5:.5. | Bb4:.75. D5:.75. G5:.5. F5:.75. D5:.75. Bb4:.5. | E5:1. G5:1. C5:1. r:1'
    tick = lambda bar, n, loud=0.4: (s.hit('tk', bar, n, 'x.o.x.o.', loud))
    tick(0, 2, 1); s.hit('cv', 0, 2, 'x...o...', 0.55); tick(2, 48); s.say('mb', 2, 'mf'); s.line('mb', 2, KEEP, K, '.')
    # Then in pairs: the second instrument stands exactly between the notes of the first.
    s.say('bn', 10, 'mf'); s.line('bn', 10, KEEP, K - 12, '.'); s.say('v2 va', 10, 'mp'); s.say('v2 va', 10, 'pizz.'); s.run(10, A, 'v2', ['_', 2], low=62, art='.'); s.run(10, A, 'mb', ['_', '_', 3, '_', '_', '_', 4, '_'], low=57, art='.')
    s.say('cl', 18, 'mf'); s.line('cl', 18, KEEP, K, '.'); s.say('ob', 18, 'mp'); s.line('ob', 18, second); s.run(18, A, 'v2', ['_', 2], low=62, art='.'); s.run(18, A, 'va', [0, '_', 1, '_'], low=53, art='.'); s.hit('cv', 18, 8, '...x...x', 0.25)
    # The index: three, three and two, which is how eight things go in a drawer made for six.
    s.say('vb', 26, 'mf'); s.say('bc', 26, 'mp'); s.voices(26, index, ('vb', 0), ('bc', -12)); s.run(26, B, 'va', [0, '_', '_', 1, '_', '_', 2, '_'], low=53, art='.'); s.pad(26, B, ('hn',), (60,)); s.say('hn', 26, 'pp'); s.hit('cv', 26, 8, 'x..x..x.', 0.3)
    s.say('v1 fl', 34, 'mf'); s.say('v1', 34, 'pizz.'); s.voices(34, index, ('v1', 0), ('fl', 12)); s.say('bn', 34, 'mf'); s.line('bn', 34, 'D3:1. r:1 A3:1. r:1 | C#3:1. r:1 A3:1. r:1 | C3:1. r:1 A3:1. r:1 | B2:1. r:1 G3:1. r:1 | Bb2:1. r:1 F3:1. r:1 | A2:1. r:1 F3:1. r:1 | G2:1. r:1 D3:1. r:1 | C3:1. r:1 E3:1. r:1'); s.run(34, B, 'va', [0, '_', '_', 1, '_', '_', 2, '_'], low=53, art='.'); s.pad(34, B, ('hn',), (60,)); s.hit('cv', 34, 8, 'x..x..x.', 0.35)
    # All of it on one shelf, in order of size.
    s.say('gl', 42, 'mf'); s.say('mb cl bn', 42, 'f'); s.voices(42, KEEP, ('gl', K + 24), ('mb', K), ('bn', K - 12)); s.voices(42, KEEP, ('v1', K), ('cl', K + 12)); s.line('ob', 42, second); s.run(42, A, 'v2', ['_', 2], low=62, art='.'); s.run(42, A, 'va', [0, '_', 1, '_'], low=53, art='.'); s.hit('cv', 42, 8, '...x...x', 0.35); s.hit('tr', 42, 8, 'x...|....', 0.25)
    # The drawer marked "rien": one bar of it. Then the first note is checked again.
    s.line('mb', 51, bars(KEEP, 0, 2), K, '.'); s.hit('tk', 51, 3, 'x.o.x.o.', 1); s.hit('cv', 53, 1, 'x...o...', 0.55); s.line('gl', 53, 'r:3 F6:1')
    return looped(s, kit=1.3)


def rest(looped):
    """Les Souffleurs: a low voice in the dark. The room begins full and is put out one light at a time, till the last breath has nothing under it."""
    s = new('Merci, bonne nuit', 66, 4, 2); K = -5; A = transposed(FOUR, K); B = 'Bm F#m G D/F# Em Bm G A'
    call = 'F#5:2~ D5:2 | C#5:3 r:1 | D5:2~ B4:2 | A4:3 r:1 | G4:2~ B4:2 | D5:3~ C#5:1 | B4:2~ D5:2 | E5:3 r:1'
    s.say('va vc v2', 0, 'pp'); s.say('vb', 0, 'p'); s.pad(0, 'D D', ('va', 'vc'), (62, 57)); s.line('vb', 0, 'r:1 A5:1~ F#5:2 | r:2 E5:2')
    s.say('al', 2, 'mp'); s.line('al', 2, REST, K); s.pad(2, A, ('v2', 'va', 'vc'), (66, 62, 57)); s.run(2, A, 'hp', [0, 2, 3, 4, '_', '_', '_', '_'], low=50); s.say('hp', 2, 'p')
    s.say('cs', 10, 'mp'); s.line('cs', 10, call, -12); s.pad(10, B, ('v2', 'va', 'vc'), (66, 62, 54)); s.run(10, B, 'hp', FLOW, low=47); s.say('fl', 11, 'p'); s.line('fl', 11, 'r:3 F#5:.5~ G#5:.5 | A5:2 r:2 | r:3 E5:.5~ F#5:.5 | G5:2~ F#5:2 | r:4 | r:2 A5:1~ B5:1 | C#6:3 r:1')
    s.say('so te', 18, 'mp'); s.say('al', 18, 'mp'); s.line('so', 18, REST, K + 12); s.pad(18, A, ('al', 'te'), (62, 57)); s.pad(18, A, ('v2', 'va', 'vc'), (69, 62, 57)); s.run(18, A, 'hp', FLOW, low=50); s.line('cs', 18, 'A3:4 | C#4:4 | B3:4 | B3:4 | D4:4 | B3:4 | B3:2~ C#4:2 | A3:4')
    # The harp goes out, then the violins, then the violas. Nobody is sad about it.
    s.say('eh', 26, 'mp'); s.line('eh', 26, bars(REST, 0, 4), K + 12); s.pad(26, 'D A/C# Bm G', ('v2', 'va', 'vc'), (66, 62, 57)); s.line('vb', 27, 'r:2 E5:2 | r:4 | r:2 D5:2')
    s.line('eh', 30, bars(REST, 4, 6), K + 12); s.pad(30, 'D/F# G', ('va', 'vc'), (62, 57)); s.say('fl', 32, 'pp'); s.line('fl', 32, 'E5:2~ C#5:2 | D5:4'); s.pad(32, 'Em,A', ('vc',), (57,)); s.hit('tr', 34, 1, 'x...', 0.25); s.line('vb', 34, 'r:2 D5:2')
    return looped(s, 2, harp=0.1)


def four(looped):
    """La piece du milieu: the three tunes, each cutting in on the others, then silence. Somebody has come back, and hums while he stirs: it was the bass. After that they fit."""
    s = new('Le cinquieme bol', 88, 4, 1); A = FOUR
    s.say('al', 0, 'p'); s.line('al', 0, bars(REST, 0, 2)); s.say('mb', 1, 'mf'); s.line('mb', 1, 'r:2 F#4:1. A4:1. | E4:1. B4:1. G4:1. E4:1. | E4:1. G4:1. r:2'); s.say('vs', 3, 'mf'); s.line('vs', 3, 'r:1.5 E5:.5 G5:.5 B5:.5 A5:.5 G5:.5 | D5:.5 G5:.5 B5:.5 D6:.5 r:2'); s.line('al', 4, 'r:1 G4:1~ D5:1 r:1'); s.line('mb', 4, 'r:3 E5:1.')
    s.hit('tk', 5, 1, 'x...x...', 0.35)
    # He was only out for salt.
    s.say('cb cs', 6, 'mf'); s.line('cs', 6, SOUP); s.hit('ll', 6, 8, '....x...|......x.', 0.2); s.say('pn', 10, 'p'); s.line('pn', 10, 'r:2 B4+D5:2 | r:2 E4+G4:2 | r:2 C5+F#5:2 | r:1 B4+D5:3')
    s.say('al', 14, 'mp'); s.line('al', 14, REST); s.line('cs', 14, SOUP); s.line('cb', 14, SOUP, 0); s.say('cb', 14, 'pizz.'); s.say('hp', 14, 'mp'); s.run(14, A, 'hp', FLOW, low=50); s.hit('ll', 14, 8, '....x...|......x.', 0.2)
    s.say('mb', 22, 'mf'); s.line('mb', 22, KEEP, 0, '.'); s.line('hn', 22, REST); s.say('hn', 22, 'mp'); s.line('cs', 22, SOUP); s.line('cb', 22, SOUP); s.pad(22, A, ('v2', 'va'), (67, 59)); s.say('v2 va', 22, 'p'); s.run(22, A, 'hp', FLOW, low=50); s.hit('tk', 22, 8, 'x.o.x.o.', 0.25)
    s.swell(30, 0.4, 'mid'); s.say('vs', 30, 'f'); s.line('vs', 30, GIVE); s.say('fl', 30, 'mf'); s.line('fl', 30, GIVE); s.line('mb', 30, KEEP, 0, '.'); s.say('cl', 30, 'mp'); s.line('cl', 30, KEEP, 0, '.'); s.say('al', 30, 'mf'); s.line('al', 30, REST); s.line('cs', 30, SOUP); s.line('cb', 30, SOUP); s.pad(30, A, ('v2', 'va'), (67, 59)); s.run(30, A, 'hp', FLOW, low=50); s.hit('tm', 30, 8, 'x.xox.xo', 0.3); s.hit('tk', 30, 8, 'x.o.x.o.', 0.25)
    s.swell(38, 0.6, 'mid'); s.say(STRINGS + ' hn tp pc', 38, 'f'); s.say('cb vc', 38, 'arco'); s.say(CHOIR, 38, 'f'); s.line('v1', 38, GIVE); s.line('pc', 38, GIVE, 12); s.line('so', 38, REST.replace('D5:2', 'B4:2'), 12); s.line('hn', 38, REST); s.line('tp', 38, KEEP, 0, '.'); s.line('gl', 38, KEEP, 24, '.'); s.say('gl', 38, 'mp'); s.line('vc', 38, SOUP); s.line('cb', 38, SOUP); s.line('ba', 38, SOUP, 12); s.pad(38, A, ('al', 'te'), (64, 57)); s.pad(38, A, ('v2', 'va'), (67, 59)); s.run(38, A, 'hp', FLOW, low=50); s.hit('tm', 38, 8, 'x.xox.xo', 0.5); s.hit('sd', 38, 8, 'x..xx.x.', 0.25)
    # The bowls are empty. Nobody gets up.
    s.say('cs', 46, 'mp'); s.line('cs', 46, bars(SOUP, 4, 8)); s.say('vs', 46, 'p'); s.line('vs', 46, bars(GIVE, 4, 5) + ' | r:4 | r:2 F#5:.5 A5:.5 D5:.5 F#5:.5 | G5:2 r:2'); s.line('mb', 47, 'E5:1. D5:1. C5:1. G4:1. | r:4 | B4:1. r:1 G4:1. r:1'); s.say('al', 48, 'p'); s.line('al', 48, 'A4:2~ F#4:2 | G4:4'); s.hit('ll', 49, 1, '....x...', 0.25)
    return looped(s, harp=0.09, kit=1.1)


ORDERS = {'house-give': give, 'house-keep': keep, 'house-rest': rest, 'house-four': four}
