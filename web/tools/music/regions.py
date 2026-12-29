"""Une piece par grande region : chacune a sa mesure, son mode et ses solistes."""
from score import Score

STRINGS = 'v1 v2 va vc cb'
FLOW, WAVE = [0, 2, 3, 4, 5, 4, 3, 2], [0, 2, 4, 5, 6, 5, 4, 2]
flat = lambda text: text.replace('~', '')


def marsh(looped):
    s = Score('Les Marches noyees', 63, 3, -2)
    A, B = 'Gm Gm/F Eb D Gm Cm D Gm', 'Eb Bb F Gm Eb Cm D D'
    tune = 'G4:2~ Bb4:1 | A4:1.5~ G4:.5~ F4:1 | G4:2~ Eb4:1 | D4:3 | G4:1~ Bb4:1~ D5:1 | Eb5:2~ C5:1 | D5:1~ C5:1~ A4:1 | G4:3'
    song = 'G3:2~ Bb3:1 | D4:2~ F4:1 | C4:1.5~ A3:.5~ F3:1 | G3:3 | Bb3:1~ Eb4:1~ G4:1 | Eb4:2~ C4:1 | A3:1~ D4:1~ F#4:1 | D4:3'
    def rock(bar, chords): s.run(bar, chords, 'bc', [0, 1, 2, 3, 2, 1], low=43); s.bass(bar, chords, ('cb',))
    s.say('bc vb', 0, 'mf'); s.say('cb', 0, 'p'); rock(0, 'Gm Gm Eb D'); s.line('vb', 0, 'r:2 D5:1 | r:3 | r:1 G5:2 | r:2 F#5:1')
    s.say('eh', 4, 'mf'); s.say('va vc', 4, 'p'); s.line('eh', 4, tune); rock(4, A); s.pad(4, A, ('va', 'vc'), (60, 51)); s.line('vb', 5, 'r:2 D5:1 | r:3 | r:2 A5:1 | r:3 | r:2 G5:1 | r:3 | r:2 D5:1')
    s.say('cs hp', 12, 'mf'); s.say('v2 va', 12, 'mp'); s.line('cs', 12, song); s.pad(12, B, ('v2', 'va'), (69, 62), 't'); s.bass(12, B); s.run(12, B, 'hp', FLOW[:6], low=43)
    s.say('v1 eh fl', 20, 'mf'); s.say(STRINGS, 20, 'mf'); s.line('v1', 20, tune, 12); s.line('eh', 20, tune); rock(20, A); s.pad(20, A, ('v2', 'va', 'vc'), (65, 58, 50)); s.say('te ba', 20, 'mp'); s.pad(20, A, ('te', 'ba'), (58, 46)); s.line('fl', 23, 'r:1 A5:1~ F#5:1 | G5:3 | r:3 | r:1 F#5:1~ A5:1 | D5:3')
    s.line('cs', 28, song); s.line('ob', 28, 'Bb4:3~ | D5:3 | C5:3~ | Bb4:3 | G4:3~ | G4:3 | F#4:3~ | A4:3'); s.say('ob', 28, 'mp'); s.pad(28, B, ('v2', 'va'), (69, 62)); s.bass(28, B); s.run(28, B, 'hp', FLOW[:6], low=43); s.say('v2 va cb', 28, 'mp')
    return looped(s)


def coast(looped):
    s = Score('La Cote des lanternes', 132, 3, 0)
    A = 'G G F G C G F G'
    one = 'G4:1 B4:1 D5:1 | D5:1.5~ C5:.5~ B4:1 | C5:1~ A4:1~ F4:1 | G4:3 | E5:1 C5:1 G4:1 | D5:1.5~ B4:.5~ G4:1 | A4:1~ C5:1~ F5:1 | D5:3'
    two = 'G4:1 B4:1 D5:1 | G5:1.5~ F5:.5~ D5:1 | C5:1~ A4:1~ F4:1 | B4:3 | C5:1 E5:1 G5:1 | D5:1~ B4:1~ G4:1 | A4:1~ F4:1~ A4:1 | G4:3'
    B, wide = 'Em D C G Em D F D', 'E5:2~ G5:1 | F#5:2~ D5:1 | E5:1~ D5:1~ C5:1 | B4:2~ D5:1 | G5:2~ B5:1 | A5:1.5~ F#5:.5~ D5:1 | C5:1~ F5:1~ A5:1 | A5:2~ F#5:1'
    def sway(bar, chords): s.bass(bar, chords, ('cb',), [0], 40); s.run(bar, chords, 'vc', [0, '_', 2], step=1, low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, 3], step=1, low=52, art='.'); s.run(bar, chords, 'v2', ['_', 3, 4], step=1, low=55, art='.')
    s.say('cb vc va v2', 0, 'mp'); sway(0, 'G G F G')
    s.say('vs', 4, 'f'); s.line('vs', 4, one); s.line('vs', 12, two); sway(4, A); sway(12, A)
    s.say('pc cl', 20, 'mf'); s.line('pc', 20, one, 24); s.line('cl', 20, one); s.line('pc', 28, two, 24); s.line('cl', 28, two); sway(20, A); sway(28, A); s.say('hn', 20, 'mp'); s.pad(20, A + ' ' + A, ('hn',), (59,))
    s.say(STRINGS + ' hp', 36, 'mf'); s.line('v1', 36, wide); s.line('v1', 44, wide); s.pad(36, B + ' ' + B); s.bass(36, B + ' ' + B); s.run(36, B + ' ' + B, 'hp', FLOW[:6], low=45); s.say('hn', 44, 'mf'); s.line('hn', 44, 'B3:3~ | A3:3 | G3:3~ | D4:3 | E4:3~ | F#4:3 | F4:3~ | F#4:3'); s.say(STRINGS, 50, 'cresc')
    s.say(STRINGS + ' vs pc hn tp ti', 52, 'f'); s.line('v1', 52, one, 12); s.line('vs', 52, one); s.line('hn', 52, one, -12); s.line('v1', 60, two, 12); s.line('pc', 60, two, 24); s.line('tp', 60, two); s.pad(60, A, ('hn',), (59,)); sway(52, A); sway(60, A); s.drum(52, 16, 'X.x', 'G2')
    s.say('v2 va vc cb', 68, 'mp'); sway(68, 'G G F G')
    return looped(s, 4)


def desert(looped):
    s = Score('Les Sables de verre', 96, 4, -2)
    A, B = 'D Eb D Cm D Gm Eb D', 'Gm Cm D Gm Eb Cm Eb D'
    tune = 'A4:1.5~ Bb4:.5~ A4:.5~ G4:.5~ F#4:1 | G4:1.5~ F4:.5~ Eb4:1~ G4:1 | F#4:3~ D4:1 | Eb4:1~ G4:1~ C5:1.5~ Bb4:.5 | A4:3 r:1 | D5:1.5~ C5:.5~ Bb4:1~ G4:1 | Bb4:.5~ A4:.5~ G4:1~ F4:.5~ G4:.5~ Eb4:1 | D4:3 r:1'
    wide = 'D5:2~ G5:1.5~ F5:.5 | Eb5:2~ C5:2 | F#5:1.5~ G5:.5~ A5:1~ F#5:1 | G5:3 r:1 | Bb5:1.5~ A5:.5~ G5:1~ Eb5:1 | C5:1~ Eb5:1~ G5:2 | Bb5:.5~ A5:.5~ G5:1~ F5:.5~ G5:.5~ Eb5:1 | D5:3 r:1'
    def ride(bar, chords): s.run(bar, chords, 'vc', [0, '_', '_', 2, 0, '_', 2, '_'], low=38, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 38)
    s.say('ti', 0, 'mp'); s.say('vc cb', 0, 'mp'); s.say('vc cb', 0, 'pizz.'); s.drum(0, 16, 'x..xx.x.', 'D3'); ride(0, 'D5 D5 D5 D5'); s.say('va', 2, 'p'); s.line('va', 2, 'D4:4~ | D4:4')
    s.say('ob', 4, 'mf'); s.line('ob', 4, tune); ride(4, A); s.line('va', 4, 'D4:4 | Eb4:4 | D4:4 | Eb4:4 | D4:4 | D4:4 | Eb4:4 | D4:4')
    s.say('bc vs hp', 12, 'mf'); s.line('vs', 12, tune); s.line('bc', 12, tune, -12); ride(12, A); s.run(12, A, 'hp', [0, 2, 4, 2, 5, 4, 2, 4], low=45); s.line('va', 12, 'D4:4 | Eb4:4 | D4:4 | Eb4:4 | D4:4 | D4:4 | Eb4:4 | D4:4')
    s.say('v1 v2 va', 20, 'mf'); s.line('v1', 20, wide); s.line('v2', 20, wide, -12); ride(20, B); s.pad(20, B, ('hn',), (58,)); s.say('hn', 20, 'mp'); s.run(20, B, 'hp', WAVE, low=43); s.say('ti', 20, 'mp'); s.drum(20, 8, 'x..x..x.', 'D3')
    s.say(STRINGS + ' ob tp hn ti fl', 28, 'f'); s.line('v1', 28, tune, 12); s.line('ob', 28, tune); s.line('fl', 28, tune, 12); s.line('tp', 28, tune); ride(28, A); s.run(28, A, 'v2', [2, 3, 2, 4], low=55, art='.'); s.pad(28, A, ('hn', 'va'), (58, 62)); s.drum(28, 8, 'X..xX.x.', 'D3')
    s.say('ob va vc cb ti', 36, 'mp'); s.line('ob', 36, 'A4:1.5~ Bb4:.5~ A4:.5~ G4:.5~ F#4:1 | G4:3 r:1'); s.pad(36, 'D Eb', ('va',), (62,)); ride(36, 'D Eb'); s.drum(36, 2, 'x..xx.x.', 'D3')
    return looped(s)


def snow(looped):
    """A frozen lake at night: a piano that does not want to break the ice, a violin alone. Then bells far away, a sledge that comes, passes with its whole orchestra, and is gone; and the lake is as it was."""
    s = Score('La Couronne de givre', 126, 3, 1); A, B = 'Em Em C C G G D/F# D/F# Am Am Em Em C C B B', 'G D Em C G D Am B'
    tune = 'B4:3~ | E5:1.5~ F#5:1.5 | G5:3~ | G5:1.5~ E5:1.5 | D5:3~ | B4:1.5~ G4:1.5 | A4:3~ | A4:2 r:1 | C5:1.5~ E5:1.5 | A5:3 | G5:3~ | E5:1.5~ B4:1.5 | C5:1.5~ E5:1.5 | F#5:1.5~ G5:1.5 | F#5:3~ | F#5:2 r:1'
    ride = 'B5:1. B5:.5. B5:1. G5:.5. | A5:1. A5:.5. F#5:1.5 | G5:1. G5:.5. E5:1. G5:.5. | E5:1.5 C5:1.5 | D5:.5. G5:.5. B5:.5. D6:1. B5:.5. | A5:1. F#5:.5. D5:1.5 | C5:1. E5:.5. A5:1. C6:.5. | B5:2.5! r:.5'
    def ice(bar, ch, how='~'): s.comp(bar, ch, 'b___f_', art=how, around=72)
    s.say('pl pn', 0, 'p'); ice(0, 'Em Em C C'); s.line('pn', 1, 'r:1.5 B6:1.5 | r:3 | r:2 G6:1'); s.say('vs', 4, 'mf'); s.line('vs', 4, tune); ice(4, A); s.line('pn', 5, 'r:1.5 E6:1.5 | r:3 | r:2 C7:1 | r:3 | r:1.5 D6:.5 G6:1 | r:3 | r:2 A6:1 | r:3 | r:1.5 E6:1.5 | r:3 | r:2 B6:1 | r:3 | r:1.5 G6:1.5 | r:3 | r:1 D#6:1 F#6:1'); s.hit('bw', 11, 1, 'x..', 0.25)
    # Bells. Nobody yet.
    s.hit('sl', 20, 4, 'x.x.x.', 0.25); s.hit('sl', 24, 8, 'x.xxx.', 0.4); s.say('va vc cb', 22, 'pizz.'); s.say('va vc cb', 22, 'p'); s.bass(22, 'G G', ('cb',), [0, 1.5], 40); s.say('fl', 24, 'mf'); s.line('fl', 24, ride); s.bass(24, B, ('cb',), [0, 1.5], 40); s.run(24, B, 'va', ['_', 2, 3, '_', 2, 3], low=55, art='.'); s.say('va vc cb', 24, 'mp'); s.hit('ll', 24, 8, 'x..x..', 0.3)
    s.say('v1 v2 ob hn vc', 32, 'f'); s.say('vc', 32, 'arco'); s.voices(32, ride, ('v1', 0), ('ob', 0)); s.voices(40, ride, ('v1', 12), ('fl', 12), ('hn', -12)); 
    for bar in (32, 40): s.bass(bar, B, ('cb', 'vc'), [0, 1.5], 40, '.'); s.run(bar, B, 'va', ['_', 2, 3, '_', 2, 3], low=55, art='.'); s.run(bar, B, 'v2', ['_', 3, 4, '_', 3, 4], low=59, art='.'); s.hit('sl', bar, 8, 'x.xxxx', 0.6); s.hit('cw', bar, 8, '.....x|......', 0.4); s.hit('tk', bar, 8, 'x..x..', 0.35)
    s.say('so al te ba', 40, 'mp'); s.pad(40, B, ('so', 'al', 'te', 'ba'), (74, 67, 59, 45)); s.hit('sl', 48, 4, 'x.xxx.', 0.35); s.hit('sl', 52, 4, 'x.....', 0.2); s.say('hn', 48, 'mp'); s.line('hn', 48, 'G4:3~ | D4:3 | E4:3~ | E4:3')
    s.say('vs', 52, 'mp'); s.line('vs', 52, ' | '.join(tune.split(' | ')[8:])); ice(48, 'G D Em Em Am Am Em Em C C B B')
    return looped(s, 4, piano=3, kit=4)


def sylve(looped):
    s = Score('La Sylve des geants', 84, 4, 0)
    A, B = 'Am D Am G Am D F E', 'F C G Am F C Dm E'
    tune = 'A3:1.5~ C4:.5~ E4:2 | F#4:3 D4:1 | E4:1.5~ D4:.5~ C4:1~ A3:1 | B3:3 r:1 | A3:1.5~ C4:.5~ E4:1~ A4:1 | F#4:2~ A4:2 | C5:1~ A4:1~ F4:2 | E4:3 r:1'
    def tread(bar, bars, chords): s.drum(bar, bars, 'X...x.x.', 'A2'); s.bass(bar, chords, ('cb', 'tu'), [0, 2], 38); s.run(bar, chords, 'vc', [0, 2, 0, 1], step=1, low=43)
    s.say('ti cb vc', 0, 'mf'); s.say('tu', 0, 'mp'); tread(0, 4, 'A5 A5 A5 A5'); s.say('fl', 1, 'mf'); s.line('fl', 1, 'r:1 E6:.25 D6:.25 E6:.5 r:2 | r:4 | r:2 A6:.25 G6:.25 A6:.5 E6:1')
    s.say('hn', 4, 'f'); s.line('hn', 4, tune); tread(4, 8, A); s.say('va', 4, 'mp'); s.pad(4, A, ('va',), (60,)); s.line('fl', 7, 'r:1 D6:.25 E6:.25 D6:.5 B5:1 r:1 | r:4 | r:4 | r:4 | r:1 E6:.25 F6:.25 E6:.5 B5:1 r:1')
    s.say('v1 v2 va cl hp', 12, 'mf'); s.line('v1', 12, 'C5:2~ A5:1.5~ G5:.5 | E5:3 C5:1 | D5:2~ B5:1.5~ A5:.5 | A5:3 r:1 | C6:2~ A5:1~ F5:1 | G5:2~ E5:2 | F5:1~ A5:1~ D6:2 | B5:3 r:1'); s.pad(12, B); s.bass(12, B); s.run(12, B, 'hp', WAVE, low=45); s.line('cl', 12, 'A4:4 | G4:4 | B4:4 | C5:4 | A4:4 | G4:4 | A4:4 | Ab4:4'); s.say('v1 v2 va vc cb', 18, 'cresc')
    s.say(STRINGS + ' hn tp tb ti tu so al te ba', 20, 'f'); s.line('hn', 20, tune); s.line('tp', 20, tune); s.line('v1', 20, tune, 24); tread(20, 8, A); s.pad(20, A, ('so', 'al', 'te', 'ba'), (74, 66, 57, 45)); s.pad(20, A, ('v2', 'va'), (69, 60), 't'); s.pad(20, A, ('tb',), (55,), '-')
    s.say('bn eh va vc cb', 28, 'mp'); s.line('eh', 28, 'A4:1.5~ C5:.5~ E5:2 | F#5:2~ D5:2 | E5:4~ | E5:3 r:1'); s.pad(28, 'Am D Am A5', ('va', 'vc'), (60, 52)); s.bass(28, 'Am D Am A5'); s.line('bn', 28, 'A2:4 | A2:4 | A2:4 | A2:4')
    return looped(s)


def cinders(looped):
    s = Score('Les Terres de scories', 112, 5, -4)
    A, B = 'Fm Fm Db C Fm Fm Bbm C', 'Db Ab Bbm C Db Ab Gb C'
    tune = 'F3:2! C4:1 Bb3:1 Ab3:1 | F3:3 Ab3:2 | Db4:2! C4:1 Bb3:1 Ab3:1 | G3:4 r:1 | F3:2! C4:1 Db4:1 C4:1 | F4:3 Eb4:2 | Db4:2 Bb3:1 F3:1 Bb3:1 | C4:4 r:1'
    wide = 'F5:2~ Ab5:2~ F5:1 | Eb5:3~ C5:2 | Db5:2~ F5:2~ Bb5:1 | G5:4 r:1 | Ab5:2~ F5:2~ Db5:1 | C5:2~ Eb5:2~ Ab5:1 | Gb5:2~ Bb5:2~ Db6:1 | C6:4 r:1'
    def forge(bar, bars, chords): s.run(bar, chords, 'vc', [0, 0, 0, 2, 0, 0, 0, 1, 0, 2], low=36, art='.'); s.bass(bar, chords, ('cb',), [0, 2, 3], 36, '.'); s.drum(bar, bars, 'X..x..X.x.', 'F2')
    s.say('vc cb ti', 0, 'f'); s.say('xy', 0, 'mf'); forge(0, 4, 'Fm Fm Db C'); s.line('xy', 0, 'r:4 F6:.5 F6:.5 | r:5 | r:4 F6:.5 F6:.5 | r:2 C6:.5 C6:.5 r:2')
    s.say('tb', 4, 'f'); s.line('tb', 4, tune); forge(4, 8, A); s.say('va', 4, 'mf'); s.run(4, A, 'va', [2, '_', '_', 2, 3, '_', 2, '_', 3, '_'], low=52, art='.')
    s.say('v1 v2 hn', 12, 'f'); s.line('v1', 12, wide); s.line('v2', 12, wide, -12); forge(12, 8, B); s.pad(12, B, ('hn', 'va'), (60, 63)); s.say('bn', 12, 'mf'); s.pad(12, B, ('bn',), (48,))
    s.say('bc va cb ti', 20, 'mp'); s.drum(20, 6, 'x.........', 'F2'); s.line('bc', 20, 'F3:5 | Gb3:5 | F3:5 | E3:5 | F3:5 | Gb3:5 | G3:5 | G3:5'); s.pad(20, 'Fm Gb Fm C Fm Gb C C', ('va', 'v2'), (60, 67), 't'); s.bass(20, 'Fm Gb Fm C Fm Gb C C'); s.say('v2 va cb', 24, 'cresc'); s.note('ti', 130, 10, 'C3', 't'); s.say('cl', 21, 'mf'); s.line('cl', 21, 'Bb4:2~ Db5:3 | C5:3~ Ab4:2 | G4:4 r:1 | C5:2~ F5:3 | Db5:3~ Bb4:2 | C5:5 | E5:4 r:1')
    s.say(STRINGS + ' tb hn tp tu ti xy ba te', 28, 'f'); s.line('tb', 28, tune); s.line('hn', 28, tune); s.line('tp', 28, tune, 12); forge(28, 8, A); s.bass(28, A, ('tu',), [0, 3], 36, '!'); s.run(28, A, 'v2', [2, 3, 2, 4, 3, 2, 3, 2, 4, 3], low=55, art='.'); s.run(28, A, 'v1', [4, 5, 4, 6, 5, 4, 5, 4, 6, 5], low=60, art='.'); s.pad(28, A, ('te', 'ba'), (57, 46), '!'); s.line('xy', 28, 'r:4 F6:.5 F6:.5 | r:5 | r:4 F6:.5 F6:.5 | r:2 C6:.5 C6:.5 r:2')
    return looped(s, loud=-17.5)


def mists(looped):
    """One walks, and somebody walks behind, two steps late: a canon. A violin, then its echo, then the echo of its echo, over chords made of fourths that belong to nobody. Once the fog lifts, for eight bars. Then no more."""
    s = Score('Les Hautes brumes', 58, 2.5, -3); A = 'Cq Cq Fq Fq Bbq Bbq Ebq Ebq Abq Abq Fq Fq Bbq Bbq'; tune = 'Bb4:1.5~ Eb5:1 | F5:2.5~ | F5:1~ G5:1.5 | C5:2.5 | Bb4:1.5~ F5:1 | Ab5:2.5~ | Ab5:.5~ G5:2 | Eb5:2.5 | C5:1.5~ Eb5:1 | Bb5:2.5~ | Bb5:1~ G5:1.5 | F5:2.5'
    def follow(bar, *who):
        for k, (part, shift) in enumerate(who): s.line(part, bar + k, tune, shift)
    s.say('vb', 0, 'mp'); s.line('vb', 0, 'C4:1 F4:1.5 | Bb4:2.5 | C4:1 F4:1.5 | Bb4:1 Eb5:1.5'); s.hit('bw', 0, 1, 'x....', 0.4); s.hit('tk', 1, 2, 'x....', 0.2)
    s.say('vs v2 fl', 4, 'mf'); s.say('v2 fl', 4, 'p'); follow(4, ('vs', 0), ('v2', 0), ('fl', 12)); s.pad(4, A, ('va', 'vc'), (58, 51), 't'); s.say('va vc', 4, 'pp'); s.hit('bw', 11, 1, 'x....', 0.3)
    s.say('cl bc vb', 19, 'mf'); s.say('vb', 19, 'mp'); follow(19, ('cl', 0), ('vb', 0), ('bc', -12)); s.pad(19, A, ('va', 'vc'), (58, 51), 't'); s.say('gl', 21, 'p'); s.line('gl', 21, 'r:1.5 F6:1 | r:2.5 | r:2.5 | r:1.5 Bb6:1 | r:2.5 | r:2.5 | r:1.5 C7:1')
    # It lifts. There was a valley.
    C = 'Ab Eb/G Fm Db Ab Eb Db Bb'; s.swell(34, 0.5, 'long'); s.say(STRINGS + ' hn so al te', 34, 'f'); s.line('v1', 34, 'C6:1.5~ Eb6:1 | Bb5:2.5 | Ab5:1.5~ C6:1 | F6:2.5 | Eb6:1.5~ C6:1 | G5:2.5 | F5:1~ Ab5:1.5 | D6:2.5'); s.pad(34, C, ('v2', 'va', 'vc'), (70, 62, 51)); s.bass(34, C); s.line('hn', 34, 'Eb4:2.5 | Eb4:2.5 | F4:2.5 | F4:2.5 | Ab4:2.5 | G4:2.5 | F4:2.5 | F4:2.5'); s.pad(34, C, ('so', 'al', 'te'), (75, 68, 60)); s.say('hp', 34, 'mf'); s.run(34, C, 'hp', [0, 2, 3, 4, 5], low=44); s.say(STRINGS + ' hn so al te', 40, 'dim')
    s.say('so va vc', 42, 'p'); s.say('eh vb', 42, 'mp'); s.line('so', 43, ' | '.join(tune.split(' | ')[:8])); s.line('eh', 42, ' | '.join(tune.split(' | ')[:8])); s.pad(42, 'Cq Cq Fq Fq Bbq Bbq Ebq Ebq Ebq', ('va', 'vc'), (58, 51), 't'); s.line('vb', 44, ' | '.join(tune.split(' | ')[:7])); s.hit('gg', 50, 1, 'o....', 0.3)
    return looped(s, 2, harp=0.1)


def moor(looped):
    s = Score('Les Hautes-Landes', 76, 3, 1)
    A = 'D C G D D C Am D G D C G D C D D'
    tune = 'D4:1~ F#4:.5~ G4:.5~ A4:1 | C5:1~ B4:.5~ G4:.5~ E4:1 | D4:1~ G4:1~ B4:1 | A4:3 | D5:1.5~ C5:.5~ A4:1 | G4:1~ E4:1~ C4:1 | E4:1~ A4:.5~ G4:.5~ E4:1 | D4:3 | B4:1~ D5:1.5~ B4:.5 | A4:1~ F#4:1~ D4:1 | E4:1~ G4:1~ C5:1 | B4:3 | D5:1~ A4:.5~ G4:.5~ F#4:1 | G4:1~ E4:1~ C4:1 | D4:1~ E4:.5~ F#4:.5~ E4:1 | D4:3'
    s.say('vc cb', 0, 'mp'); s.line('vc', 0, 'D3+A3:3 | D3+A3:3 | D3+A3:3 | D3+A3:3'); s.bass(0, 'D D D D')
    s.say('vs', 4, 'mf'); s.line('vs', 4, tune); s.line('vc', 4, ' | '.join(['D3+A3:3'] * 16)); s.bass(4, ' '.join(['D'] * 16))
    s.say('eh hp', 20, 'mf'); s.say('v2 va', 20, 'mp'); s.line('eh', 20, tune.replace('C4', 'E4')); s.pad(20, A); s.bass(20, A, around=38); s.run(20, A, 'hp', FLOW[:6], low=43); s.line('vs', 24, 'F#5:3~ | E5:3 | E5:3~ | D5:3 | r:3 | r:3 | G5:3~ | G5:3 | F#5:3~ | E5:3 | D5:2~ E5:1 | D5:3')
    s.say(STRINGS + ' hn tp tb fl ti', 36, 'f'); s.line('v1', 36, tune, 12); s.line('hn', 36, tune); s.line('fl', 36, tune, 24); s.pad(36, A); s.bass(36, A, ('cb', 'tb'), around=43); s.drum(36, 16, 'X.x', 'D3'); s.say(STRINGS, 50, 'dim')
    return looped(s)


def harvest(looped):
    s = Score('Les Terrasses blondes', 126, 4, 2)
    A, B = 'D D G A D G A D', 'Bm A G D Bm A G A'
    reel = 'D5:.5. F#5:.5. A5:.5. F#5:.5. D5:1 A4:1 | D5:.5. E5:.5. F#5:.5. G5:.5. A5:1 F#5:1 | B5:.5. A5:.5. G5:.5. F#5:.5. G5:1 B5:1 | A5:.5. G5:.5. F#5:.5. E5:.5. E5:2 | D5:.5. F#5:.5. A5:.5. F#5:.5. D5:1 A5:1 | B5:.5. D6:.5. B5:.5. G5:.5. B5:1 G5:1 | A5:.5. G5:.5. F#5:.5. E5:.5. C#5:1 E5:1 | D5:2 r:2'
    song = 'F#5:1.5~ E5:.5~ D5:1~ B4:1 | C#5:2~ E5:2 | D5:1.5~ E5:.5~ G5:1~ B5:1 | A5:3 r:1 | B5:1.5~ A5:.5~ F#5:1~ D5:1 | E5:2~ C#5:2 | B4:1~ D5:1~ G5:1~ B5:1 | A5:3 r:1'
    def stomp(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 38); s.run(bar, chords, 'vc', [0, 2], step=1, low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=54, art='.'); s.run(bar, chords, 'v2', ['_', 3, '_', 4], low=55, art='.')
    s.say('v2 va vc cb', 0, 'mf'); stomp(0, 'D D')
    s.say('vs', 2, 'f'); s.line('vs', 2, reel); stomp(2, A)
    s.say('fl cl', 10, 'mf'); s.line('fl', 10, reel); s.line('cl', 10, reel, -12); stomp(10, A); s.say('mb', 10, 'mf'); s.run(10, A, 'mb', [0, 2, 3, 2], low=57)
    s.say('v1 hn hp', 18, 'mf'); s.line('v1', 18, song); s.pad(18, B, ('hn',), (59,)); stomp(18, B); s.run(18, B, 'hp', WAVE, low=45); s.say('ob', 22, 'mf'); s.line('ob', 22, 'D5:4 | C#5:4 | B4:2 D5:2 | C#5:3 r:1')
    s.say('v1 vs pc tp ti', 26, 'f'); s.line('v1', 26, reel); s.line('vs', 26, reel); s.line('pc', 26, reel, 12); stomp(26, A); s.drum(26, 8, 'X.x.X.xx', 'D3'); s.pad(26, A, ('hn',), (59,), '!')
    s.line('v1', 34, song); s.line('tp', 34, song, -12); s.line('fl', 34, song, 12); stomp(34, B); s.pad(34, B, ('hn',), (59,)); s.drum(34, 8, 'X...X...', 'D3')
    s.line('v1', 42, reel); s.line('pc', 42, reel, 12); s.line('cl', 42, reel); stomp(42, A); s.drum(42, 8, 'X.x.X.xx', 'D3'); s.run(42, A, 'mb', [0, 2, 3, 2], low=57)
    return looped(s)


def bones(looped):
    s = Score('Le Grand Ossuaire', 60, 3, -3)
    G = 'Cm G/B Bb F/A Ab Cm/G Fm G'  # A ground bass that never stops going down.
    s.say('vc cb bl', 0, 'mp'); s.bass(0, G, ('vc',), around=48); s.bass(0, G, ('cb',), around=40); s.line('bl', 0, 'C5:3 | r:3 | r:3 | r:3 | C5:3 | r:3 | r:3 | G4:3')
    s.say('cs', 8, 'mf'); s.line('cs', 8, 'G3:2~ C4:1 | D4:2~ B3:1 | D4:1.5~ C4:.5~ Bb3:1 | A3:3 | Eb4:2~ C4:1 | Eb4:1.5~ D4:.5~ C4:1 | F3:1~ Ab3:1~ C4:1 | B3:3'); s.bass(8, G, ('vc',), around=48); s.bass(8, G, ('cb',), around=40)
    s.say('al te ba', 16, 'mp'); s.say('eh', 16, 'mf'); s.pad(16, G, ('al', 'te', 'ba'), (63, 55, 48)); s.bass(16, G, ('cb',), around=40); s.line('eh', 16, 'Eb5:2~ D5:1 | D5:3 | D5:2~ F5:1 | C5:3 | C5:1~ Eb5:1~ Ab4:1 | G4:2~ Eb5:1 | C5:1~ Ab4:1~ F4:1 | G4:3'); s.run(16, G, 'hp', [0, 2, 3, 4, 3, 2], low=48); s.say('hp', 16, 'mp'); s.line('bl', 16, 'C5:3'); s.line('bl', 23, 'G4:3')
    s.say(STRINGS, 24, 'mf'); s.line('v1', 24, 'G5:2~ C6:1 | B5:2~ G5:1 | Bb5:1.5~ C6:.5~ D6:1 | C6:2~ A5:1 | C6:1~ Eb6:1~ C6:1 | G5:3 | Ab5:1~ G5:1~ F5:1 | D5:3'); s.pad(24, G, ('v2', 'va', 'vc'), (67, 60, 51)); s.bass(24, G, ('cb',), around=40); s.say('hn', 24, 'mp'); s.pad(24, G, ('hn',), (60,)); s.say(STRINGS + ' hn', 30, 'cresc')
    s.say(STRINGS + ' so al te ba hn tb tu ti bl', 32, 'f'); s.line('v1', 32, 'Eb6:2~ D6:1 | D6:3 | D6:2~ F6:1 | C6:3 | C6:1~ Eb6:1~ Ab5:1 | G5:2~ Eb6:1 | C6:1~ Ab5:1~ F5:1 | G5:3'); s.line('hn', 32, 'G3:2 C4:1 | D4:2 B3:1 | D4:1.5 C4:.5 Bb3:1 | A3:3 | Eb4:2 C4:1 | Eb4:1.5 D4:.5 C4:1 | F3:1 Ab3:1 C4:1 | B3:3'); s.pad(32, G, ('so', 'al', 'te', 'ba'), (75, 67, 59, 48)); s.pad(32, G, ('v2', 'va', 'vc'), (67, 60, 51), 't'); s.bass(32, G, ('cb', 'tu'), around=40); s.pad(32, G, ('tb',), (55,), '-'); s.drum(32, 7, 'X..', 'C3'); s.line('bl', 32, 'C5:3 | r:3 | r:3 | r:3 | C5:3'); s.say(STRINGS + ' so al te ba hn tb tu', 38, 'dim')
    return looped(s)


def glow(looped):
    s = Score('Les Lueurs profondes', 92, 4, 0)
    A, B = 'F G/F F Em F G/F Am G', 'Dm Am F G Dm Am Bb C'
    tune = 'A4:1.5~ B4:.5~ C5:1~ E5:1 | D5:3~ B4:1 | C5:.5~ B4:.5~ A4:1~ F5:2 | E5:3 r:1 | A5:1.5~ G5:.5~ F5:1~ C5:1 | D5:1~ G5:1~ B5:2 | A5:1~ E5:1~ C5:2 | D5:3 r:1'
    dance = [0, '_', 2, 3, '_', 4, '_', 3]
    s.say('mb', 0, 'f'); s.say('bc', 0, 'mp'); s.run(0, 'F G/F F G/F', 'mb', dance, low=53); s.bass(0, 'F G/F F G/F', ('bc',), [0, 2.5], 41); s.say('gl', 2, 'mf'); s.line('gl', 2, 'r:3 E6:.5 B6:.5 | r:4')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); s.run(4, A, 'mb', dance, low=52); s.bass(4, A, ('bc',), [0, 2.5], 41); s.line('gl', 5, 'r:3 D6:.5 A6:.5 | r:4 | r:3 B5:.5 G6:.5 | r:4 | r:3 A6:.5 D6:.5 | r:4 | r:2 G6:.5 B6:.5 D7:1')
    s.say('fl vb', 12, 'mf'); s.say('v2 va vc', 12, 'mp'); s.line('fl', 12, 'F5:2~ A5:1~ D6:1 | C6:3~ E5:1 | A5:1~ C6:1~ F5:2 | G5:3 r:1 | D6:1.5~ C6:.5~ A5:1~ F5:1 | E5:2~ C5:2 | D5:1~ F5:1~ Bb5:2 | G5:3 r:1'); s.pad(12, B); s.run(12, B, 'vb', [0, 2, 3, 4], step=1, low=57); s.bass(12, B, ('cb',), [0], 40); s.say('cb', 12, 'pizz.'); s.say('cb', 12, 'mf')
    s.say('ob v1 v2 va vc', 20, 'mf'); s.line('ob', 20, tune); s.line('v1', 20, tune, 12); s.pad(20, A); s.run(20, A, 'mb', dance, low=52); s.bass(20, A, ('bc',), [0, 2.5], 41); s.bass(20, A, ('cb',), [0], 40); s.say('so al', 20, 'mp'); s.pad(20, A, ('so', 'al'), (72, 64))
    s.pad(28, B, ('so', 'al', 'te'), (74, 65, 57)); s.say('te', 28, 'mp'); s.line('cl', 28, 'F4:2~ A4:1~ D5:1 | C5:3~ E4:1 | A4:1~ C5:1~ F4:2 | G4:3 r:1 | D5:1.5~ C5:.5~ A4:1~ F4:1 | E4:4 | D4:1~ F4:1~ Bb4:2 | G4:3 r:1'); s.run(28, B, 'mb', dance, low=53); s.run(28, B, 'vb', [0, 2, 3, 4], step=1, low=57); s.bass(28, B, ('bc',), [0, 2.5], 41)
    return looped(s)


def autumn(looped):
    """A tango of dead leaves: a violin who has had enough and an old piano who still believes in it. They never dance at the same time; at the end, yes."""
    s = Score('La Futaie rousse', 116, 4, 2); A, B = 'Bm Bm Em Em F#7 F#7 Bm F#7', 'G D Em Bm G D C#7 F#7'
    tune = 'F#5:1.5! E5:.5 D5:.5. C#5:.5. B4:1 | F#4:1. B4:.5. D5:.5. F#5:2 | G5:1.5! F#5:.5 E5:.5. D5:.5. C#5:1 | B4:1. E5:.5. G5:.5. B5:2 | A#5:1.5! B5:.5 C#6:1 A#5:1 | F#5:.5. E5:.5. C#5:.5. A#4:.5. F#4:2 | B4:.5. C#5:.5. D5:.5. F#5:.5. B5:1.5! A5:.5 | A#5:1! F#5:1! r:2'
    song = 'B5:3~ A5:.5~ G5:.5 | F#5:2~ A5:2 | G5:1.5~ F#5:.5~ E5:1~ B4:1 | D5:4 | B5:1.5~ C#6:.5~ D6:1~ B5:1 | A5:2~ F#5:2 | F5:1.5~ G#5:.5~ B5:1~ G#5:1 | A#5:3 r:1'
    def step(bar, ch, loud=False):
        n = len(ch.split()); s.bass(bar, ch, ('cb',), [0, 1.5, 2, 3] if loud else [0, 1.5, 3], 40, '!'); s.comp(bar, ch, 'b__cb_c_', art='.'); s.hit('gu', bar, n, 'x...x.x.', 0.3); s.hit('cv', bar, n, 'x..x..x.', 0.25)
        if loud: s.pad(bar, ch, ('v2', 'vc'), (66, 50), '!', cut=1); s.run(bar, ch, 'va', [2, '_', '_', 2, 3, '_', 2, '_'], low=54, art='.'); s.hit('sn', bar, n, '......xx|....x.xx', 0.3)
    s.say('cb', 0, 'pizz.'); s.say('cb', 0, 'mf'); s.say('pl', 0, 'mf'); step(0, 'Bm Bm F#7 F#7'); s.say('vs', 4, 'f'); s.line('vs', 4, tune); step(4, A)
    s.say('pn', 12, 'f'); s.voices(12, tune, ('pn', 0)); step(12, A); s.say('v2 va', 12, 'pizz.'); s.say('v2 va', 12, 'mp'); s.run(12, A, 'v2', ['_', '_', 3, '_', '_', '_', 4, '_'], low=59, art='.')
    s.say('cs v2 va vc', 20, 'arco'); s.say('cs', 20, 'f'); s.say('v2 va', 20, 'mp'); s.line('cs', 20, song, -24); s.pad(20, B, ('v2', 'va'), (66, 59)); step(20, B); s.say('cl', 21, 'mf'); s.line('cl', 21, 'r:2 A5:.5 F#5:.5 D5:1 | r:4 | r:2 F#5:.5 D5:.5 B4:1 | r:4 | r:2 A5:.5 F#5:.5 D5:1 | r:4 | r:1 E5:.5 C#5:.5 A#4:2')
    # A stop. One foot in the leaves.
    s.hit('ts', 28, 1, 'x...', 0.5); s.say('vs', 29, 'f'); s.line('vs', 29, 'F#4:.5~ G4:.5~ A#4:.5~ C#5:.5~ E5:2 | E5:.5~ D5:.5~ C#5:.5~ A#4:.5~ F#4:2'); s.hit('ts', 31, 1, '..x.', 0.4)
    s.say(STRINGS[3:] + ' ob', 32, 'f'); s.voices(32, tune, ('v1', 0), ('ob', 0)); s.line('pn', 33, 'r:2 D6:.5. F#6:.5. B6:1 | r:4 | r:2 E6:.5. G6:.5. B6:1 | r:4 | r:2 C#6:.5. E6:.5. F#6:1 | r:4 | r:2 C#6:.5. E6:.5. A#6:1'); step(32, A, True)
    s.voices(40, song, ('v1', 0), ('cs', -24)); step(40, B, True); s.say('hn', 40, 'mf'); s.pad(40, B, ('hn',), (59,)); s.say('vs', 48, 'f'); s.voices(48, tune, ('vs', 0), ('pn', 0)); step(48, A)
    return looped(s, 4, piano=1.7, kit=6)


def reef(looped):
    """The sea has gone and left its bed. A bass of five notes keeps coming back like a tide that has forgotten how; over it a call that slides, very big, very far down, and an English horn that answers from the beach. Bells of ships that touch nothing."""
    s = Score('La Mer partie', 80, 5, -1); A, B = 'Dm9 Dm9 Bbmaj7 Bbmaj7 Gm9 Gm9 A A', 'Fmaj7 C Dm Bb Gm Dm Eb A'
    tide = 'D3:1 A3:1 E4:1.5 D4:1.5 | D3:1 A3:1 F4:1.5 E4:1.5 | Bb2:1 F3:1 D4:1.5 A3:1.5 | Bb2:1 F3:1 D4:1.5 C4:1.5 | G2:1 D3:1 Bb3:1.5 A3:1.5 | G2:1 D3:1 Bb3:1.5 F3:1.5 | A2:1 E3:1 C#4:1.5 B3:1.5 | A2:1 E3:1 C#4:1.5 E4:1.5'
    whale = 'D3:2~ A3:3~ | A3:1~ F3:4 | D3:2~ F3:3~ | F3:1~ Bb2:4 | G3:2~ Bb3:3~ | Bb3:1~ D3:4 | E3:2~ A3:3~ | A3:5'
    tune = 'A4:2~ C5:1~ D5:2 | F5:3~ E5:2 | D5:2~ A4:3 | C5:5 | Bb4:2~ D5:1~ F5:2 | A5:3~ G5:2 | E5:2~ C#5:3 | E5:5'
    song = 'C6:2~ A5:3 | G5:3~ E5:2 | F5:2~ A5:3 | D5:5 | Bb5:2~ G5:3 | A5:3~ F5:2 | G5:2~ Eb5:3 | C#5:5'
    def bells(bar, n, loud=0.35): s.hit('gg', bar, n, 'o....|.....|.....|.....', loud); s.hit('an', bar, n, '.....|...x.|.....|x....', loud * 0.35)
    s.say('vc', 0, 'pizz.'); s.say('vc', 0, 'mf'); s.line('vc', 0, ' | '.join(tide.split(' | ')[:4])); s.hit('sc', 0, 1, 'x....', 0.3); s.say('tb', 4, 'mp'); s.line('vc', 4, tide); s.line('tb', 4, whale); bells(4, 8)
    s.say('eh bc', 12, 'mf'); s.line('eh', 12, tune); s.line('vc', 12, tide); s.line('bc', 12, 'D3:5~ | D3:5 | Bb2:5~ | Bb2:5 | G2:5~ | G2:5 | A2:5~ | A2:5'); s.say('bc', 12, 'p'); s.hit('sc', 12, 8, 'x....|.....|.....|.....', 0.25); s.say('gl', 13, 'mp'); s.line('gl', 13, 'r:3 E6:2 | r:5 | r:3 C6:2 | r:5 | r:3 A6:2 | r:5 | r:3 E6:2')
    s.say('v1 v2 va', 20, 'mf'); s.say('hn', 20, 'mf'); s.voices(20, song, ('v1', 0), ('hn', -12)); s.pad(20, B, ('v2', 'va'), (69, 62)); s.bass(20, B, ('cb',), [0, 3], 38); s.run(20, B, 'pl', [0, 2, 3, 4, 5], step=1, low=41); s.say('pl', 20, 'mf'); s.swell(24, 0.4, 'long'); s.hit('bd', 20, 8, 'x....', 0.4)
    # Silence, and something breathes under the sand.
    s.hit('rb', 28, 1, 'x....', 0.6); s.say('tb', 29, 'mf'); s.line('tb', 29, 'D3:2~ A3:3~ | A3:1~ Eb3:4'); s.hit('bw', 30, 1, 'x....', 0.4); s.say('cs', 31, 'mp'); s.line('cs', 31, 'E4:5')
    s.say('v1 v2 va tb', 32, 'f'); s.voices(32, tune, ('v1', 12), ('eh', 0)); s.line('vc', 32, tide); s.line('tb', 32, whale); s.pad(32, A, ('v2', 'va'), (72, 65), 't'); s.bass(32, A, ('cb',), [0], 38); bells(32, 8, 0.45); s.hit('bd', 32, 8, 'x..x.', 0.4); s.say('v1 v2 va tb', 38, 'dim')
    return looped(s, 2, piano=1.4, kit=2.5)


def clock(looped):
    s = Score('La Ville arretee', 120, 4, -3)
    A, B = 'Cm Cm Ab G Cm Fm G Cm', 'Eb Bb Cm Gm Ab Eb Fm G'
    tune = 'C4:1. Eb4:.5. G4:.5. C5:1- B4:1. | C5:.5. D5:.5. Eb5:1 G4:1. r:1 | Ab4:1. C5:.5. Eb5:.5. Ab5:1- G5:1. | F5:.5. D5:.5. B4:1 G4:1. r:1 | C5:1. Eb5:.5. G5:.5. C6:1- G5:1. | Ab5:.5. G5:.5. F5:1 C5:1. Ab4:1. | G4:.5. B4:.5. D5:.5. F5:.5. Eb5:1. D5:1. | C5:1! r:3'
    song = 'G5:2~ Eb5:1~ Bb4:1 | D5:2~ F5:2 | Eb5:1.5~ D5:.5~ C5:1~ G5:1 | Bb5:3 r:1 | C6:2~ Ab5:1~ Eb5:1 | G5:2~ Bb5:2 | Ab5:1~ G5:1~ F5:1~ C5:1 | D5:3 r:1'
    def tick(bar, chords): s.run(bar, chords, 'xy', [0, 2], step=1, low=72); s.run(bar, chords, 'v2', ['_', 3], low=55); s.run(bar, chords, 'va', [2, '_'], low=52); s.bass(bar, chords, ('vc',), [0, 2], 48); s.bass(bar, chords, ('cb',), [0], 40)
    s.say(STRINGS, 0, 'pizz.'); s.say('xy v2 va vc cb', 0, 'mf'); tick(0, 'Cm Cm Cm G'); s.say('bl', 0, 'mf'); s.line('bl', 0, 'C5:4 | r:4 | C5:4')
    s.say('bn', 4, 'mf'); s.line('bn', 4, tune, -12); tick(4, A)
    s.say('cl gl', 12, 'mf'); s.line('cl', 12, tune); s.line('gl', 12, tune, 24); tick(12, A)
    s.say('v1', 20, 'arco'); s.say('v1 hp', 20, 'mf'); s.say('hn', 20, 'mp'); s.line('v1', 20, song); tick(20, B); s.pad(20, B, ('hn',), (60,)); s.run(20, B, 'hp', FLOW, low=48); s.say('bl', 20, 'mp'); s.line('bl', 23, 'D5:4 | r:4 | r:4 | r:4 | G4:4')
    # Everything stops, except one hand of the clock.
    s.line('xy', 28, 'C6:1 r:3 | C6:1 r:3 | C6:1 r:3 | r:4'); s.say('v2 va', 28, 'arco'); s.say('v2 va', 28, 'mf'); s.say('xy bl', 28, 'f'); s.pad(28, 'Cm Ab Fm G', ('v2', 'va'), (72, 63), 't'); s.line('bl', 28, 'C5:4 | r:4 | r:4 | G4:4')
    s.say('v2 va', 32, 'pizz.'); s.say(STRINGS + ' fl ob bn tp ti', 32, 'f'); s.line('v1', 32, tune, 12); s.line('ob', 32, tune); s.line('bn', 32, tune, -12); tick(32, A); s.drum(32, 8, 'X.x.X.x.', 'C3'); s.pad(32, A, ('hn',), (60,), '!'); s.say('hn', 32, 'mf')
    s.line('v1', 40, song); s.line('fl', 40, song, 12); s.line('tp', 40, song, -12); tick(40, B); s.pad(40, B, ('hn',), (60,)); s.run(40, B, 'hp', FLOW, low=48); s.drum(40, 7, 'X...X...', 'C3')
    return looped(s)


def ink(looped):
    s = Score('Le Delta d\'Encre', 76, 4, 0)
    A, B = 'Am E/Ab Am F Dm Am B E', 'F Dm Am E F Dm E Am'
    tune = 'E4:2~ A4:1.5~ B4:.5 | C5:1.5~ B4:.5~ Ab4:2 | A4:1~ C5:1~ E5:1~ D5:1 | E5:1~ C5:1~ A4:2 | F5:1.5~ E5:.5~ D5:1~ A4:1 | C5:2~ E5:2 | Eb5:1.5~ F#5:.5~ B4:2 | E5:3 r:1'
    song = 'A5:1.5~ G5:.5~ F5:1~ C5:1 | D5:1~ F5:1~ A5:2 | E5:1.5~ D5:.5~ C5:1~ A4:1 | B4:3 r:1 | C5:1~ F5:1~ A5:1~ C6:1 | B5:1~ A5:1~ F5:2 | E5:1~ Ab5:1~ B5:1~ D6:1 | C6:3 r:1'
    drip = [0, '_', '_', 3, '_', 2, '_', '_']
    s.say('va vc cb', 0, 'pizz.'); s.say('va vc cb', 0, 'mf'); s.say('bc', 0, 'mp'); s.run(0, 'Am Am Am E', 'vc', drip, low=45); s.run(0, 'Am Am Am E', 'va', ['_', 2, '_', '_', 4, '_', '_', 3], low=57); s.line('bc', 0, 'A2:4 | A2:4 | A2:4 | E3:4')
    s.say('bc', 4, 'mf'); s.line('bc', 4, tune, -12); s.run(4, A, 'vc', drip, low=45); s.run(4, A, 'va', ['_', 2, '_', '_', 4, '_', '_', 3], low=55); s.say('vb', 4, 'mf'); s.line('vb', 5, 'r:3 E5:1 | r:4 | r:3 F5:1 | r:4 | r:3 A5:1')
    s.say('vs hp', 12, 'mf'); s.say('v2', 12, 'mp'); s.say('va vc', 12, 'arco'); s.say('va vc', 12, 'mp'); s.line('vs', 12, song); s.pad(12, B); s.bass(12, B, ('cb',), [0, 2], 40); s.run(12, B, 'hp', WAVE, low=45)
    s.say('fl', 20, 'mf'); s.say('va vc', 20, 'pizz.'); s.say('va vc', 20, 'mf'); s.line('fl', 20, tune, 12); s.line('bc', 20, tune, -12); s.run(20, A, 'vc', drip, low=45); s.run(20, A, 'va', ['_', 2, '_', '_', 4, '_', '_', 3], low=55); s.pad(20, A, ('al', 'te'), (64, 57)); s.say('al te', 20, 'mp')
    s.say('v1 v2 va vc cb hn', 28, 'mf'); s.say('va vc cb', 28, 'arco'); s.line('v1', 28, song); s.line('vs', 28, song); s.pad(28, B); s.bass(28, B); s.pad(28, B, ('hn',), (59,)); s.run(28, B, 'hp', WAVE, low=45)
    return looped(s, harp=0.05)


def feast(looped):
    s = Score('La Table des Geants', 116, 4, -1)
    A, B = 'F F C C F Bb C F', 'Dm A Dm C Bb F Gm C'
    tune = 'C5:.5. C5:.5. F5:1 A5:1- G5:.5. F5:.5. | A5:1. F5:1. C5:1. r:1 | Bb5:.5. A5:.5. G5:1 E5:1- C5:1. | G5:2! E5:1. r:1 | C5:.5. C5:.5. F5:1 A5:1- C6:1. | D6:1- Bb5:.5. G5:.5. F5:1. D5:1. | C5:.5. E5:.5. G5:.5. Bb5:.5. A5:1. G5:1. | F5:1! C5:1. F4:1! r:1'
    grave = 'D3:1.5- F3:.5. A3:1- D4:1 | C#4:1. A3:1. E3:1- A3:1. | F3:1.5- E3:.5. D3:1- F3:1 | G3:2! C3:1. r:1 | Bb2:1.5- D3:.5. F3:1- Bb3:1 | A3:1. F3:1. C3:1- F3:1. | G3:1- Bb3:1. D4:1- Bb3:1. | C4:2! C3:1. r:1'
    def oompah(bar, chords): s.run(bar, chords, 'tu', [0, '_', 2, '_'], low=36, art='.'); s.run(bar, chords, 'hn', ['_', 3, '_', 3], low=48, art='.'); s.run(bar, chords, 'va', ['_', 3, '_', 4], low=50, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 38, '.')
    s.say('tu va cb', 0, 'mf'); s.say('hn', 0, 'mp'); oompah(0, 'F F')
    s.say('cl', 2, 'mf'); s.line('cl', 2, tune); oompah(2, A)
    s.say('pc bn', 10, 'mf'); s.line('pc', 10, tune, 12); s.line('bn', 10, tune, -24); oompah(10, A); s.say('xy', 10, 'mf'); s.run(10, A, 'xy', [0, '_', 3, '_', 2, '_', 3, '_'], low=72)
    s.say('tb ti v1 v2', 18, 'f'); s.line('tb', 18, grave); s.pad(18, B, ('v1', 'v2'), (77, 69), 't'); s.bass(18, B, ('cb', 'tu'), [0, 2], 38); s.drum(18, 8, 'X...x...', 'D3'); s.run(18, B, 'va', [2, 3], low=52, art='.')
    s.say('ob', 26, 'mf'); s.line('ob', 26, tune); s.line('bn', 26, 'F3:1.5- F3:.5. A3:1- C4:1 | F3:1. C3:1. F3:1. r:1'); oompah(26, A); s.line('pc', 27, 'r:3 C6:.25 D6:.25 E6:.5 | r:4 | r:3 E6:.25 F6:.25 G6:.5 | r:4 | r:3 F6:.25 G6:.25 A6:.5')
    s.say('v1 v2 fl tp', 34, 'f'); s.line('v1', 34, tune); s.line('v2', 34, tune); s.line('fl', 34, tune, 12); s.line('tp', 34, tune.replace('F4:1!', 'A4:1!'), -12); oompah(34, A); s.pad(34, A, ('tb',), (57,), '!'); s.drum(34, 8, 'X.x.X.xx', 'F2'); s.run(34, A, 'xy', [0, '_', 3, '_', 2, '_', 3, '_'], low=72)
    return looped(s)


REGIONS = dict(marsh=marsh, coast=coast, desert=desert, snow=snow, sylve=sylve, cinders=cinders, mists=mists, moor=moor, harvest=harvest, bones=bones, glow=glow, autumn=autumn, reef=reef, clock=clock, ink=ink, feast=feast)
