"""Les quatre fetes de l'annee, sur la place de Clairval. Un noel qui s'allume voix par voix, un quintette
a vent qui se prete un theme, une habanera qui attend l'aube, une fanfare faite avec les restes des autres pieces.
"""
from lands import FLOW, new
from score import transposed

STRINGS, CHOIR = 'v1 v2 va vc cb', 'so al te ba'


def winter(looped):
    """La Veillee longue: one voice, then four, as candles are lit from one another. A country dance to keep warm. Then all of them are blown out but one."""
    s = new('Quarante et une bougies', 92, 3, -1); A = 'F F/A Gm F F/A Gm C F'; B = 'Dm Eb F C F/A Bb C F'
    one = 'F4:1 A4:1~ G4:1 | F4:2 C4:1 | Bb4:1~ A4:1~ G4:1 | A4:3 | C5:1 D5:1~ C5:1 | Bb4:1.5~ A4:.5 G4:1 | A4:1~ G4:1~ E4:1 | F4:3'
    two = 'A4:1 C5:1~ D5:1 | Eb5:2 D5:1 | C5:1~ Bb4:1~ A4:1 | G4:3 | F4:1 A4:1~ C5:1 | F5:1.5~ E5:.5 D5:1 | C5:1~ Bb4:1~ G4:1 | F4:3'
    dance = 'F5:.5 G5:.5 A5:.5 Bb5:.5 A5:.5 G5:.5 | F5:1 E5:.5 D5:.5 C5:1 | Bb5:.5 C6:.5 Bb5:.5 A5:.5 G5:.5 F5:.5 | A5:2 C5:1 | C6:.5 Bb5:.5 C6:.5 D6:.5 C6:1 | Bb5:.5 A5:.5 G5:.5 A5:.5 Bb5:.5 G5:.5 | A5:.5 F5:.5 G5:.5 F5:.5 E5:1 | F5:3'
    turn = 'D5:.5 E5:.5 F5:.5 G5:.5 A5:1 | G5:.5 F5:.5 Eb5:.5 F5:.5 G5:1 | F5:.5 G5:.5 A5:.5 C6:.5 A5:.5 F5:.5 | G5:2 C5:1 | F5:.5 G5:.5 A5:.5 Bb5:.5 C6:1 | D6:.5 C6:.5 Bb5:.5 C6:.5 D6:1 | C6:.5 A5:.5 Bb5:.5 G5:.5 E5:1 | F5:3'
    drone = lambda bar, n: (s.line('vc', bar, ' | '.join(['F2+C3:3'] * n)), s.line('va', bar, ' | '.join(['F3+C4:3'] * n)))
    drum = lambda bar, n, loud: (s.hit('lo', bar, n, 'X.oxox', loud), s.hit('tm', bar, n, '..x..x', loud * 0.7))
    s.say('so', 0, 'mp'); s.line('so', 0, one); s.say('te', 4, 'p'); s.line('te', 4, 'F3:3~ | G3:3 | G3:3 | F3:3'); s.hit('tk', 7, 1, '..x', 0.4)
    s.say(CHOIR, 8, 'mp'); s.line('so', 8, two); s.pad(8, B, ('al', 'te', 'ba'), (64, 56, 46)); s.say('gl', 12, 'p'); s.line('gl', 12, 'C6:.5 F6:.5 A6:2 | r:3 | r:1 G6:.5 E6:.5 C6:1 | F6:3')
    s.say('ob', 16, 'mf'); s.say('va vc', 16, 'mp'); drone(16, 8); s.line('ob', 16, dance); drum(16, 8, 0.4)
    s.say('bn cb', 24, 'mf'); s.say('cb', 24, 'pizz.'); s.line('ob', 24, turn); s.line('bn', 24, two, -12); s.bass(24, B, ('cb',), [0, 2], 40); s.pad(24, B, ('va', 'vc'), (62, 53)); drum(24, 8, 0.5); s.hit('sl', 24, 8, 'x.x.x.', 0.35)
    s.say('v1 v2 pc hn', 32, 'f'); s.say('cb', 32, 'arco'); s.voices(32, dance, ('v1', 0), ('pc', 12)); s.line('ob', 32, one, 12); s.line('hn', 32, one); s.pad(32, A, ('v2', 'va', 'vc'), (67, 60, 50)); s.bass(32, A, ('cb',), [0, 2], 40); drum(32, 8, 0.7); s.hit('bd', 32, 8, 'x....o', 0.5); s.hit('sl', 32, 8, 'xoxoxo', 0.45)
    s.swell(40, 0.6, 'mid'); s.say(CHOIR, 40, 'f'); s.line('so', 40, two); s.pad(40, B, ('al', 'te', 'ba'), (65, 57, 46)); s.line('v1', 40, two, 12); s.line('hn', 40, 'D4:3 | Eb4:3 | F4:3 | E4:3 | C4:3 | D4:3 | E4:3 | F4:3'); s.pad(40, B, ('v2', 'va', 'vc'), (67, 60, 50)); s.bass(40, B); s.run(40, B, 'hp', FLOW[:6], low=45); s.hit('bd', 40, 8, 'x.....', 0.5); s.hit('sl', 40, 8, 'x.x.x.', 0.35); s.line('gl', 40, 'D6:1 F6:1 A6:1 | G6:3 | C7:1 A6:1 F6:1 | G6:3 | F6:1 A6:1 C7:1 | D7:3 | C7:1 Bb6:1 G6:1 | F6:3')
    # Blown out. Somebody lit one more, for whoever is not born yet.
    s.say('fl', 49, 'p'); s.line('fl', 49, one, 12); s.say('gl', 53, 'pp'); s.line('gl', 53, 'r:3 | r:3 | C6:3 | r:1 F6:2'); s.say('vc va', 53, 'pp'); drone(53, 4); s.hit('tr', 56, 1, 'x..', 0.35)
    return looped(s, 4, harp=0.09, kit=1.2)


def spring(looped):
    """Le Grand Rendu: five winds and one tune between them. Each lends a bar and gets it back with a note more."""
    s = new('Rendu, et un peu plus', 138, 4, 3); A = 'A E A D A F#m Bm,E A'; B = 'F#m C#m D A Bm F#m D E'
    lent = [('fl', 'E5:.5. A5:.5. C#6:.5. A5:.5. B5:1 r:1'), ('cl', 'G#4:.5. B4:.5. E5:.5. B4:.5. D5:.5~ C#5:.5~ B4:1'), ('ob', 'A4:.5. C#5:.5. E5:.5. C#5:.5. A5:1 r:1'), ('bn', 'D3:.5. F#3:.5. A3:.5. F#3:.5. D4:.5~ C#4:.5~ B3:.5~ A3:.5'),
            ('fl', 'E5:.5. A5:.5. C#6:.5. E6:.5. D6:.5~ C#6:.5~ B5:.5~ A5:.5'), ('cl', 'A4:.5. C#5:.5. F#5:.5. C#5:.5. E5:.5~ D5:.5~ C#5:1'), ('ob', 'D5:.5. F#5:.5. B5:.5. F#5:.5. G#5:.5. B5:.5. E5:1')]
    whole = 'E5:.5. A5:.5. C#6:.5. A5:.5. B5:1 r:1 | G#5:.5. B5:.5. E6:.5. B5:.5. D6:.5~ C#6:.5~ B5:1 | A5:.5. C#6:.5. E6:.5. C#6:.5. A5:1 r:1 | D5:.5. F#5:.5. A5:.5. F#5:.5. D6:.5~ C#6:.5~ B5:.5~ A5:.5 | E5:.5. A5:.5. C#6:.5. E6:.5. D6:.5~ C#6:.5~ B5:.5~ A5:.5 | A5:.5. C#6:.5. F#6:.5. C#6:.5. E6:.5~ D6:.5~ C#6:1 | D6:.5. B5:.5. F#5:.5. B5:.5. G#5:.5. B5:.5. E6:1 | A5:1! E5:.5. C#5:.5. A5:1! r:1'
    song = 'C#5:1.5~ D5:.5~ C#5:1~ A4:1 | G#4:1.5~ A4:.5~ B4:2 | F#5:1.5~ E5:.5~ D5:1~ F#5:1 | E5:3 r:1 | D5:1.5~ E5:.5~ F#5:1~ B5:1 | A5:1.5~ G#5:.5~ F#5:2 | D5:1~ F#5:1~ A5:1~ F#5:1 | G#5:1~ B5:1~ E5:1 r:1'
    def relay(bar): [s.line(who, bar + i, what) for i, (who, what) in enumerate(lent)]; s.line('fl', bar + 7, 'A5:1! E5:.5. C#5:.5. A5:1! r:1'); s.line('ob', bar + 7, 'C#5:1! r:1 C#5:1! r:1'); s.line('cl', bar + 7, 'E4:1! r:1 E4:1! r:1'); s.line('bn', bar + 7, 'A2:1! r:1 A2:1! r:1')
    def step(bar, ch, how=1): s.run(bar, ch, 'v2', ['_', 2, '_', 3], low=57, art='.'); s.run(bar, ch, 'va', ['_', 1, '_', 2], low=52, art='.'); s.bass(bar, ch, ('vc', 'cb') if how > 1 else ('vc',), [0, 2] if ',' not in ch or how < 2 else [0], 45, '.')
    s.say('fl ob cl bn', 0, 'mf'); s.say('hn', 0, 'p'); relay(0); s.line('hn', 0, 'E4:4 | E4:4 | C#4:4 | D4:4 | C#4:4 | C#4:4 | D4:2 E4:2 | C#4:1 r:3'); s.hit('tk', 1, 6, '....|x...', 0.3)
    s.say('v2 va vc cb', 8, 'pizz.'); s.say('v2 va vc cb', 8, 'mp'); relay(8); step(8, A); s.line('hn', 8, 'r:2 E4:.5. E4:.5. r:1 | r:4 | r:2 E4:.5. E4:.5. r:1 | r:4 | r:2 E4:.5. E4:.5. r:1 | r:4 | r:4 | E4:1! r:1 E4:1! r:1'); s.hit('tm', 8, 8, '..x...x.', 0.35); s.hit('lh', 8, 8, 'x..x..x.', 0.25)
    s.say('cl bn', 16, 'mf'); s.line('cl', 16, song); s.line('bn', 16, 'F#3:2~ A3:2 | E3:2~ G#3:2 | A3:2~ F#3:2 | C#4:2~ A3:2 | B3:2~ D4:2 | C#4:2~ A3:2 | F#3:2~ A3:2 | B3:2~ G#3:1 r:1'); s.pad(16, B, ('hn',), (61,)); s.line('fl', 17, 'r:3 B5:.5. E6:.5. | C#6:1 r:3 | r:3 C#6:.5. E6:.5. | A6:1 r:3 | r:3 C#6:.5. F#6:.5. | D6:1 r:3 | r:2 E6:.5. G#6:.5. B6:1')
    s.say('v1 ob', 24, 'mf'); s.say('v1', 24, 'arco'); s.voices(24, song, ('v1', 12), ('ob', 0)); step(24, B, 2); s.run(24, B, 'cl', [2, 3, 4, 3], low=50, art='.'); s.pad(24, B, ('hn',), (61,)); s.hit('tm', 24, 8, 'x.x.x.xx', 0.3)
    # Everybody has given everything back, and there is one too many: they play it together.
    s.say('v1 fl pc tp', 32, 'f'); s.say('v2 va vc cb', 32, 'mf'); s.voices(32, whole, ('v1', 0), ('fl', 0)); s.line('tp', 32, song.replace('C#5:1.5~ D5:.5~ C#5:1~ A4:1', 'E5:2~ C#5:2').replace('G#4:1.5~ A4:.5~ B4:2', 'B4:2~ G#4:2').replace('F#5:1.5~ E5:.5~ D5:1~ F#5:1', 'C#5:2~ E5:2').replace('E5:3 r:1', 'F#5:3 r:1').replace('D5:1.5~ E5:.5~ F#5:1~ B5:1', 'E5:2~ C#5:2').replace('A5:1.5~ G#5:.5~ F#5:2', 'C#5:2~ A4:2').replace('D5:1~ F#5:1~ A5:1~ F#5:1', 'B4:2~ G#4:2').replace('G#5:1~ B5:1~ E5:1 r:1', 'A4:1! r:1 A4:1! r:1'))
    step(32, A, 2); s.pad(32, A, ('hn',), (61,)); s.run(32, A, 'bn', [0, '_', 2, '_', 1, '_', 2, '_'], low=40, art='.'); s.run(32, A, 'cl', [2, 3, 4, 3], low=50, art='.'); s.hit('tm', 32, 8, 'x.xxx.xx', 0.45); s.hit('sd', 32, 8, 'x..xx.x.', 0.3); s.hit('bd', 32, 8, 'x...x...', 0.45); s.hit('cy', 32, 1, 'x...', 0.5)
    s.line('bn', 41, 'D3:.5. F#3:.5. A3:.5. F#3:.5. D4:1 r:1'); s.line('cl', 42, 'A4:.5. C#5:.5. F#5:.5. C#5:.5. E5:1 r:1'); s.line('ob', 43, 'D5:.5. F#5:.5. B5:.5. F#5:.5. G#5:1 r:1'); s.line('fl', 44, 'E5:.5. A5:.5. C#6:.5. A5:.5. B5:1 r:1'); s.line('fl', 45, 'r:3 E6:1.'); s.hit('tk', 45, 1, '...x', 0.4)
    return looped(s, kit=1.2)


def summer(looped):
    """La Nuit courte: a habanera under paper lanterns, a trumpet that whispers, a voice at a window. The dance stops by itself; and then it is pink, then yellow."""
    s = new('Cinq minutes avant l aube', 90, 4, -3); A = 'Ebmaj9 Ebmaj9 Abmaj9 Abmaj9 Fm9 Bb9 Cm9,Fm9 Ebmaj9'; B = 'Gm7 C7b9 Fm9 Bb9 Abmaj9 Gm7 Fm9 Bb9'; UP = transposed('Eb Cm Ab Bb Eb/G Ab Bb Eb', 2)
    tune = 'G4:1.5~ Bb4:.5~ D5:2 | Eb5:.5~ F5:.5~ D5:.5~ Bb4:.5~ G4:2 | C5:1.5~ Eb5:.5~ G5:2 | r:1 F5:.5~ Eb5:.5~ D5:2 | Eb5:1.5~ D5:.5~ C5:1~ Ab4:1 | F5:1.5~ Eb5:.5~ D5:1~ Bb4:1 | G4:1~ Bb4:1~ F5:1.5~ Eb5:.5 | Eb5:3 r:1'
    song = 'D5:2~ Bb4:1~ G4:1 | Db5:1.5~ C5:.5~ Bb4:1~ G4:1 | Ab4:1.5~ G4:.5~ Ab4:1~ C5:1 | D5:3 r:1 | C5:2~ G4:1~ Eb5:1 | Bb4:1.5~ A4:.5~ Bb4:1~ F5:1 | G4:1.5~ Ab4:.5~ Eb5:2 | F5:2~ D5:1 r:1'
    sun = 'G4:2~ Bb4:2 | Eb5:3~ D5:1 | C5:2~ Eb5:2 | F5:3~ D5:1 | G5:2~ Bb5:2 | Ab5:3~ G5:1 | F5:2~ D5:2 | Eb5:4'
    def dance(bar, ch, loud=0.35, full=False):
        n = len(ch.split()); s.bass(bar, ch, ('cb',), [0, 1.5, 2, 3] if ',' not in ch.split()[0] else [0], 40); s.hit('lo', bar, n, 'x..xx.x.', loud); s.hit('ts', bar, n, '..x...x.', loud); s.hit('cv', bar, n, 'x..x..x...x.x...', loud * 0.4)
        s.run(bar, ch, 'vb', ['_', 2, 4, '_', 3, '_', 5, '_'], low=55)
        if full: s.hit('hi', bar, n, '......xx|...x..x.', loud); s.pad(bar, ch, ('v2', 'va', 'vc'), (67, 60, 53))
    s.say('cb', 0, 'pizz.'); s.say('cb vb', 0, 'mp'); dance(0, 'Ebmaj9 Ebmaj9', 0.3); s.say('tp', 2, 'p'); s.line('tp', 2, tune); dance(2, A)
    s.say('v2 va vc', 10, 'p'); s.say('vs', 10, 'mf'); s.line('vs', 10, song, 12); dance(10, B, 0.4, True); s.say('cl', 11, 'mp'); s.line('cl', 11, 'r:2 E4:.5~ G4:.5~ Bb4:1 | r:4 | r:2 F4:.5~ Ab4:.5~ C5:1 | r:4 | r:2 D4:.5~ F4:.5~ A4:1 | r:4 | r:2 Ab4:.5~ C5:.5~ D5:1')
    s.say('so', 18, 'mp'); s.line('so', 18, tune.replace('G4:1.5~ Bb4:.5~ D5:2', 'G4:1.5~ Bb4:.5~ D5:2'), 0); s.line('tp', 19, 'r:3 G4:.5~ Bb4:.5 | r:4 | r:3 Ab4:.5~ C5:.5 | G4:2 r:2 | r:4 | Eb4:2~ F4:2 | G4:3 r:1'); dance(18, A, 0.4, True); s.run(18, A, 'hp', FLOW, low=48)
    # The musicians yawn. One by one they put something down.
    s.line('vb', 26, 'G4:1 r:3 | r:2 D5:1 r:1 | r:4 | Bb4:1 r:3'); s.hit('lo', 26, 2, 'x..xx.x.|x..x....', 0.25); s.hit('tk', 27, 5, '...x..x.|......x.|.x......|....x..x', 0.25); s.line('cb', 26, 'Eb2:2 r:2 | Bb2:1 r:3'); s.say('bc', 28, 'p'); s.line('bc', 28, 'Eb3:4~ | D3:4 | C3:4~ | Bb2:4')
    s.say('fl', 30, 'p'); s.line('fl', 30, 'r:2 G6:.25 Bb6:.25 G6:.5 r:1 | r:1 F6:.25 Bb6:.25 F6:.25 Bb6:.25 r:2'); s.say('v1 v2 va', 32, 'pp'); s.say('vc cb', 32, 'arco'); s.say('vc cb', 32, 'pp'); s.say('v1 v2 va vc cb', 32.25, 'cresc'); s.pad(32, transposed('Eb Eb Ab Bb', 2), ('v1', 'v2', 'va', 'vc'), (81, 74, 65, 53), 't'); s.bass(32, 'F F Bb C'); s.line('fl', 33, 'r:2 A6:.25 C7:.25 A6:.5 r:1 | r:4 | r:1 G6:.25 C7:.25 G6:.25 C7:.25 r:2'); s.swell(36, 0.8, 'long')
    s.say(STRINGS + ' hn tp', 36, 'f'); s.say('so al te', 36, 'mf'); s.voices(36, sun, ('v1', 14), ('hn', -10)); s.pad(36, UP, ('v2', 'va', 'vc'), (69, 62, 53)); s.pad(36, UP, ('so', 'al', 'te'), (74, 65, 57)); s.bass(36, UP); s.run(36, UP, 'hp', FLOW, low=45); s.line('tp', 39, 'r:2 C5:1~ E5:1 | F5:3 r:1 | r:4 | r:2 G4:1~ C5:1 | A4:4'); s.hit('gg', 36, 1, 'o...', 0.4)
    s.say(STRINGS, 44, 'p'); s.pad(44, 'F F Cm9 Bb9', ('v2', 'va', 'vc'), (69, 62, 53)); s.bass(44, 'F F C Bb'); s.say('ob', 44, 'mp'); s.line('ob', 44, 'r:1 C5:1~ F5:1~ A5:1 | G5:3 r:1 | r:1 Eb5:1~ G5:1~ D5:1 | C5:2~ D5:2'); s.hit('lo', 47, 1, '....x.x.', 0.25)
    return looped(s, harp=0.08, kit=1.2)


def autumn(looped):
    """La Soupe aux restes: a brass band behind a cauldron. What goes in is what was left: the tune of the inn, the tune of the market, the tune of the road."""
    s = new('Ce qui reste dans la marmite', 106, 4, -2); A = 'Bb Bb7 Eb Edim7 Bb/F G7 C7,F7 Bb'; INN = 'Bb G7 Cm F7 Bb G7 C7 F7'; SQUARE = 'Bb Ab Eb Bb Bb Ab Cm F7'; ROAD = 'Gm C/G F/A Dm Gm C Bb,F Gm'
    soup = 'r:.5 D4:.5. F4:.5. G4:.5~ F4:1 D4:1 | r:.5 D4:.5. F4:.5. Ab4:.5~ F4:1 D4:1 | r:.5 G3:.5. Bb3:.5. Eb4:.5~ G4:1 Eb4:1 | r:.5 G4:.5. E4:.5. Db4:.5~ Bb3:2 | D4:1.5! F4:.5 D4:1 Bb3:1 | B3:1.5! D4:.5 F4:1 D4:1 | E4:1 G4:.5. Bb4:.5. A4:1 C4:1 | Bb3:2! r:2'
    inn = 'r:.5 C5:.5 D5:.5 F5:.5 A5:1~ G5:.5 F5:.5 | F#5:1.5~ E5:.5 D5:2 | r:.5 D5:.5 F5:.5 A5:.5 Bb5:1~ A5:.5 G5:.5 | E5:3 r:1 | r:.5 C5:.5 D5:.5 F5:.5 A5:1~ C6:1 | C6:1~ A5:.5 F#5:.5 D5:2 | B4:.5 D5:.5 F5:.5 A5:.5 G5:1~ F5:1 | E5:2 r:2'
    square = 'D5:.5. G5:.5. r:.5 B5:.5. A5:.5. G5:.5. D5:1 | C5:.5. F5:.5. r:.5 A5:.5. G5:.5. F5:.5. C5:1 | E5:.5. G5:.5. C6:1 B5:.5. A5:.5. G5:.5. E5:.5. | D5:1.5 B4:.5 G4:1 r:1 | D5:.5. G5:.5. r:.5 B5:.5. D6:.5. B5:.5. G5:1 | A5:.5. C6:.5. r:.5 A5:.5. F5:.5. A5:.5. C6:1 | B5:.5. A5:.5. G5:.5. E5:.5. C5:.5. E5:.5. A5:1 | F#5:1.5 E5:.5 D5:1 r:1'
    road = 'D5:2~ A5:1.5~ G5:.5 | B5:2~ D6:2 | C6:1.5~ B5:.5~ A5:1~ G5:1 | A5:3 r:1 | D5:2~ A5:1.5~ G5:.5 | B5:1~ D6:1~ E6:2 | F6:1.5~ E6:.5~ D6:1~ C6:1 | D6:3 r:1'
    def street(bar, ch, loud=0.45, spoons=True):
        n = len(ch.split()); s.bass(bar, ch, ('tu',), [0, 1.5, 2, 3] if ',' not in ch else [0, 1], 36, '!'); s.hit('bd', bar, n, 'x..x..x.....x.x.', loud); s.hit('st', bar, n, 'x.xoX.xxo.xoX.xo', loud); s.hit('sd', bar, n, '...x..x...x.x...', loud * 0.6)
        if spoons: s.hit('br', bar, n, '..x...x.|..x..xx.', loud * 0.5); s.hit('cw', bar, n, 'x..x..x...x.x...', loud * 0.35)
    # The pot, the lid, a spoon. Then the tuba leans over to smell it.
    s.hit('br', 0, 2, '..x...x.|..x..xx.', 0.35); s.hit('ll', 0, 4, 'x..x..x.....x.x.', 0.4); s.hit('cw', 1, 3, 'x..x..x...x.x...', 0.2); s.hit('st', 2, 2, 'o.ooX.xoo.xoX.xo', 0.35); s.say('tu', 2, 'mf'); s.bass(2, 'Bb F7', ('tu',), [0, 1.5, 2, 3], 36, '!')
    s.say('tb', 4, 'f'); s.line('tb', 4, soup); street(4, A)
    s.say('cl', 12, 'f'); s.line('cl', 12, inn, 5); street(12, INN); s.say('tb hn', 12, 'mp'); s.pad(12, INN, ('hn', 'tb'), (62, 55), '-', 1)
    s.say('pc xy', 20, 'mf'); s.voices(20, square, ('pc', 15), ('xy', 3)); street(20, SQUARE); s.say('bn', 20, 'mf'); s.run(20, SQUARE, 'bn', [0, '_', 2, 1, '_', 2, '_', 1], low=43, art='.'); s.hit('gu', 20, 8, '..x...x.', 0.35)
    # The road goes in last, slowly, in the minor, and everybody makes room.
    s.say('tp', 28, 'mf'); s.line('tp', 28, road, -7); s.pad(28, ROAD, ('hn', 'tb'), (60, 53)); s.bass(28, ROAD, ('tu',), None, 36); s.hit('bd', 28, 8, 'x.......x.......', 0.4); s.hit('st', 28, 8, '....X..o....X.oo', 0.3); s.hit('ll', 28, 8, 'x..x..x.....x.x.', 0.25); s.say('cl', 29, 'mp'); s.line('cl', 29, 'r:2 G5:.5~ E5:.5~ C5:1 | r:4 | r:2 F5:.5~ E5:.5~ D5:1 | r:4 | r:2 G5:.5~ E5:.5~ G5:1 | r:4 | r:1 G5:.5 A5:.5 Bb5:.5 B5:.5 C6:.5 C#6:.5'); s.swell(36, 0.6, 'short')
    s.say('tp tb cl pc hn', 36, 'ff'); s.voices(36, soup, ('tb', 0), ('tp', 12)); s.line('cl', 36, 'D6:4* | Ab5:4* | G5:.5 Bb5:.5 Eb6:.5 Bb5:.5 G5:.5 Bb5:.5 Eb6:1 | Db6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 Db6:1 | D6:2* F5:.5 Bb5:.5 D6:1 | F5:.5 G5:.5 B5:.5 D6:.5 F6:2 | E6:.5 C6:.5 Bb5:.5 G5:.5 A5:.5 C6:.5 Eb6:1 | D6:2 r:2'); s.pad(36, A, ('hn',), (60,), '-', 1); street(36, A, 0.6); s.hit('tm', 36, 8, 'x.xxx.xx', 0.45); s.hit('cy', 36, 8, 'x...|....|....|....', 0.5)
    s.say('v1 v2 va', 44, 'mf'); s.line('cl', 44, inn, 5); s.voices(44, soup.replace('r:.5 D4:.5. F4:.5. Ab4:.5~ F4:1 D4:1', 'r:.5 D4:.5. F4:.5. G4:.5~ F4:1 D4:1').replace('r:.5 G4:.5. E4:.5. Db4:.5~ Bb3:2', 'r:.5 G4:.5. Eb4:.5. C4:.5~ A3:2').replace('E4:1 G4:.5. Bb4:.5. A4:1 C4:1', 'E4:1 G4:.5. Bb4:.5. G4:1 E4:1').replace('Bb3:2! r:2', 'A3:2! r:2'), ('tb', 0)); s.pad(44, INN, ('v2', 'va'), (69, 62), '.', 3); s.line('pc', 44, 'F6:4* | r:4 | G6:.5. Eb6:.5. C6:1 r:2 | r:4 | F6:4* | r:4 | r:2 E6:.5. G6:.5. Bb6:1 | A6:2* r:2'); s.pad(44, INN, ('hn',), (60,), '-', 1); s.line('tp', 45, 'r:3 G4:.5. B4:.5. | C5:1 r:3 | r:2 F4:.5. A4:.5. C5:1 | r:4 | r:3 D5:.5. F5:.5. | E5:1 r:3 | F5:1! Eb5:.5. C5:.5. A4:1 r:1'); street(44, INN, 0.6); s.hit('tm', 44, 8, 'x.xxx.xx', 0.45)
    s.line('tb', 52, 'Bb3:1! r:3'); s.line('tu', 52, 'Bb1:1! r:3'); s.hit('br', 52, 2, '..x...x.|..x..xx.', 0.35); s.hit('ll', 52, 2, 'x..x..x.....x.x.', 0.4)
    return looped(s, kit=1.4)


FEASTS = {'feast-winter': winter, 'feast-spring': spring, 'feast-summer': summer, 'feast-autumn': autumn}
