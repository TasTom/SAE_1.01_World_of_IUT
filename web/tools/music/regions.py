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
    s = Score('La Couronne de givre', 60, 4, 1)
    A, B = 'Em C G D/F# Am Em C B', 'Am D G C Am Em C B'
    tune = 'B4:2~ E5:1~ F#5:1 | G5:3~ E5:1 | D5:2~ B4:1~ G4:1 | A4:3 r:1 | C5:1~ E5:1~ A5:2 | G5:2~ E5:1~ B4:1 | C5:1~ E5:1~ F#5:1~ G5:1 | F#5:3 r:1'
    drops = 'r:.5 B6:.5 r:1 G6:.5 r:.5 E6:1 | r:1 G6:1 r:1 E6:1 | r:.5 D7:.5 r:1 B6:1 r:1 | r:1 A6:1 F#6:1 r:1'
    s.say('gl vb', 0, 'mf'); s.say('v1 v2', 0, 'p'); s.line('gl', 0, drops); s.pad(0, 'Em C G D/F#', ('v1', 'v2'), (83, 76), 't'); s.line('vb', 0, 'E4:4 | G4:4 | D4:4 | A4:4')
    s.say('vs', 4, 'mf'); s.say('va vc', 4, 'p'); s.line('vs', 4, tune); s.pad(4, A, ('v2', 'va', 'vc'), (71, 64, 52)); s.run(4, A, 'hp', [0, 2, 4, 5], step=1, low=52); s.say('hp', 4, 'mp')
    s.say('so al te ba', 12, 'mp'); s.say('fl', 12, 'mf'); s.pad(12, B, ('so', 'al', 'te', 'ba'), (74, 67, 59, 45)); s.line('fl', 12, 'E5:2~ C5:1~ E5:1 | F#5:2~ A5:2 | B5:2~ G5:1~ D5:1 | E5:3 r:1 | A5:1.5~ G5:.5~ E5:1~ C5:1 | B4:2~ G5:2 | E5:1~ G5:1~ C6:2 | B5:3 r:1'); s.line('gl', 12, 'r:2 E6:1 r:1 | r:3 A6:1 | r:2 D7:1 r:1 | r:3 G6:1 | r:2 C7:1 r:1 | r:3 B6:1 | r:4 | r:2 F#6:1 r:1'); s.bass(12, B); s.say('cb', 12, 'p')
    s.say(STRINGS + ' so al te ba hn', 20, 'f'); s.line('v1', 20, tune); s.line('vs', 20, tune, 12); s.pad(20, A, ('so', 'al', 'te', 'ba'), (76, 67, 59, 47)); s.pad(20, A); s.bass(20, A); s.run(20, A, 'hp', WAVE, low=45); s.line('hn', 20, 'E4:4 | E4:4 | D4:4 | D4:4 | C4:2 E4:2 | E4:4 | G4:4 | F#4:4'); s.say(STRINGS + ' so al te ba hn', 26, 'dim')
    return looped(s, harp=0.13)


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
    s = Score('Les Hautes brumes', 66, 4, -3)
    A, B = 'Eb F/Eb Gm Bb Ab Eb/G F Bb', 'Cm Gm Ab Eb Cm Gm F Bb'
    tune = 'Bb4:1~ Eb5:1~ G5:2 | A5:3~ F5:1 | Bb5:2~ G5:1~ D5:1 | F5:3 r:1 | C6:2~ Ab5:1~ Eb5:1 | G5:2~ Bb5:2 | A5:1~ G5:1~ F5:1~ C5:1 | D5:3 r:1'
    s.say('vb', 0, 'f'); s.say('v1 v2 va', 0, 'p'); s.run(0, 'Eb F/Eb Eb F/Eb', 'vb', [0, 2, 3, 4], step=1, low=58); s.pad(0, 'Eb F/Eb Eb F/Eb', ('v1', 'v2', 'va'), (79, 70, 63)); s.say('gl', 1, 'mf'); s.line('gl', 1, 'r:3 C7:1 | r:4 | r:2 A6:1 F6:1')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); s.run(4, A, 'vb', [0, 2, 3, 4], step=1, low=55); s.pad(4, A); s.say('v2 va vc', 4, 'p')
    s.say('so', 12, 'mf'); s.say('al te ba', 12, 'mp'); s.say('hp', 12, 'mp'); s.line('so', 12, 'C5:2~ Eb5:2 | D5:3~ Bb4:1 | C5:1~ Eb5:1~ Ab5:2 | G5:4 | Eb5:2~ G5:2 | D5:4 | C5:1~ F5:1~ A5:2 | F5:4'); s.pad(12, B, ('al', 'te', 'ba'), (62, 55, 44)); s.run(12, B, 'hp', WAVE, low=44); s.bass(12, B); s.say('cb', 12, 'p')
    s.say('v1 v2 va vc cb hn fl', 20, 'mf'); s.line('v1', 20, tune); s.line('fl', 20, tune); s.pad(20, A); s.bass(20, A); s.run(20, A, 'hp', WAVE, low=46); s.pad(20, A, ('so', 'al', 'te'), (74, 65, 58)); s.line('hn', 20, 'G3:4 | A3:4 | D4:4 | D4:4 | Eb4:4 | Eb4:4 | C4:2 F4:2 | F4:4'); s.line('gl', 21, 'r:3 C7:1 | r:4 | r:3 F6:1 | r:4 | r:3 G6:1 | r:4 | r:2 F6:1 Bb6:1')
    return looped(s, harp=0.17)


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
    s = Score('La Futaie rousse', 92, 3, 2)
    A, B = 'Bm Bm G A D Em F# Bm Bm Bm/A G D Em Bm/F# F# Bm', 'G A D Bm Em A D F#'
    tune = 'F#4:1~ B4:1~ D5:1 | C#5:1.5~ B4:.5~ F#4:1 | G4:1~ B4:1~ E5:1 | C#5:3 | A4:1~ D5:1~ F#5:1 | G5:1.5~ F#5:.5~ E5:1 | C#5:1~ E5:1~ A#4:1 | B4:3 | F#5:1~ B5:1~ A5:1 | F#5:1.5~ E5:.5~ D5:1 | B4:1~ D5:1~ G5:1 | F#5:3 | G5:1~ E5:1~ B4:1 | D5:1.5~ C#5:.5~ B4:1 | A#4:1~ C#5:1~ E5:1 | B4:3'
    song = 'B3:2~ D4:1 | C#4:2~ E4:1 | F#4:1.5~ E4:.5~ D4:1 | B3:3 | G3:1~ B3:1~ E4:1 | C#4:2~ A3:1 | D4:1~ F#4:1~ A4:1 | A#3:3'
    s.say('hp', 0, 'mf'); s.run(0, 'Bm Bm G F#', 'hp', FLOW[:6], low=47)
    s.say('cl', 4, 'mf'); s.say('v2 va vc', 4, 'p'); s.line('cl', 4, tune); s.pad(4, A); s.run(4, A, 'hp', [0, 3, 2], step=1, low=47); s.say('cb', 4, 'pizz.'); s.say('cb', 4, 'mp'); s.bass(4, A, ('cb',), [0], 40)
    s.say('cs', 20, 'f'); s.line('cs', 20, song); s.line('cs', 28, song); s.say('v2 va vc', 20, 'mp'); s.pad(20, B + ' ' + B, ('v2', 'va'), (67, 60)); s.bass(20, B + ' ' + B, ('cb',), [0], 40); s.run(20, B + ' ' + B, 'hp', FLOW[:6], low=45); s.say('fl', 28, 'mf'); s.line('fl', 28, 'D6:3~ | C#6:3 | A5:3~ | F#5:3 | G5:1~ B5:1~ E6:1 | E6:2~ C#6:1 | D6:3~ | C#6:3')
    s.say(STRINGS + ' ob hn', 36, 'mf'); s.say('cb', 36, 'arco'); s.line('v1', 36, tune, 12); s.line('ob', 36, tune); s.pad(36, A); s.bass(36, A, around=40); s.run(36, A, 'hp', FLOW[:6], low=45); s.pad(36, A, ('hn',), (59,)); s.say(STRINGS + ' hn', 50, 'dim')
    return looped(s, 4, harp=0.075)


def reef(looped):
    s = Score('La Mer partie', 63, 4, -1)
    A, B = 'Fmaj7 Am7 Bbmaj7 F/A Gm7 Dm Bb C', 'Dm Am Bb F Gm Dm Eb C'
    tide = [0, 2, 3, 5, 6, 5, 3, 2]
    tune = 'C5:3~ A4:1 | G4:2~ E5:2 | D5:3~ Bb4:1 | A4:4 | Bb4:1~ D5:1~ G5:2 | F5:2~ D5:2 | D5:1.5~ C5:.5~ Bb4:1~ F4:1 | G4:3 r:1'
    s.say('hp', 0, 'mf'); s.say('vc va cb', 0, 'p'); s.run(0, 'Fmaj7 Bbmaj7 Fmaj7 Bbmaj7', 'hp', tide, low=41); s.pad(0, 'F Bb F Bb', ('va', 'vc'), (60, 53)); s.say('vb', 1, 'mf'); s.line('vb', 1, 'r:2 A5:2 | r:4 | r:2 D5:2')
    s.say('eh', 4, 'mf'); s.say('v2', 4, 'p'); s.line('eh', 4, tune); s.run(4, A, 'hp', tide, low=41); s.pad(4, 'F Am Bb F/A Gm Dm Bb C'); s.bass(4, A)
    s.say('v1 so al te', 12, 'mf'); s.say('so al te ba', 12, 'mp'); s.line('v1', 12, 'D5:2~ F5:1~ A5:1 | C6:3~ A5:1 | Bb5:2~ F5:1~ D5:1 | A5:3 r:1 | G5:1~ Bb5:1~ D6:2 | A5:3~ F5:1 | G5:1~ Bb5:1~ Eb6:2 | E5:3 r:1'); s.pad(12, B, ('so', 'al', 'te', 'ba'), (72, 65, 57, 46)); s.pad(12, B); s.bass(12, B); s.run(12, B, 'hp', WAVE, low=41)
    s.say(STRINGS + ' fl hn so al te ba', 20, 'mf'); s.line('fl', 20, tune, 12); s.line('v1', 20, tune, 12); s.line('hn', 20, tune, -12); s.pad(20, 'F Am Bb F/A Gm Dm Bb C'); s.bass(20, A); s.run(20, A, 'hp', tide, low=41); s.pad(20, 'F Am Bb F/A Gm Dm Bb C', ('so', 'al', 'te'), (72, 65, 57)); s.line('vb', 21, 'r:2 E5:2 | r:4 | r:2 C5:2 | r:4 | r:2 A5:2 | r:4 | r:2 G5:2'); s.say(STRINGS + ' hn fl', 26, 'dim')
    return looped(s, harp=0.05)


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


def nearly(looped):
    """Somebody plays, somebody else does it again from memory: one or two notes are not the same."""
    s = Score('Les A-Peu-Pres', 98, 4, -3)
    A, B = 'Eb F Eb Bb Eb F Ab Bb', 'Cm Ab Eb Bb Cm F Ab Bb'
    said = 'G4:1. Bb4:.5~ C5:.5 D5:1.5~ Eb5:.5 | C5:1. A4:.5~ C5:.5 F5:2 | r:4 | r:4 | Bb4:1. Eb5:.5~ F5:.5 G5:1.5~ F5:.5 | A5:1. F5:.5~ C5:.5 A4:2 | r:4 | r:4'
    again = 'r:4 | r:4 | G4:1. Bb4:.5~ C5:.5 Eb5:1.5~ D5:.5 | F5:1. D5:.5~ Bb4:.5 F4:2 | r:4 | r:4 | C5:1. Eb5:.5~ F5:.5 Ab5:1.5~ G5:.5 | F5:1~ D5:1~ Bb4:1 r:1'
    song = 'Eb5:2~ D5:1~ C5:1 | Eb5:1.5~ Ab5:.5~ C5:2 | Bb4:1~ Eb5:1~ G5:2 | F5:3 r:1 | G5:2~ Eb5:1~ C5:1 | A5:1.5~ G5:.5~ F5:2 | Eb5:1~ C5:1~ Ab4:1~ C5:1 | D5:3 r:1'
    knock = 'r:3 Bb5:.5. Bb5:.5. | r:4 | r:3 Bb5:.5. Bb5:.5. | r:4 | r:3 Bb5:.5. Bb5:.5. | r:4 | r:3 C6:.5. C6:.5. | r:4'
    def step(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 38); s.run(bar, chords, 'vc', [0, '_', 2, '_'], low=43); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52); s.run(bar, chords, 'v2', ['_', 3, '_', 4], low=55)
    s.say('v2 va vc cb', 0, 'pizz.'); s.say('v2 va', 0, 'mp'); s.say('vc cb', 0, 'mf'); s.say('xy mb', 0, 'mf'); step(0, 'Eb F Eb Bb'); s.line('xy', 0, 'r:3 Bb5:.5. Bb5:.5. | r:4 | r:3 Bb5:.5. Bb5:.5. | r:4'); s.line('mb', 1, 'r:3 Bb4:.5. A4:.5. | r:4 | r:3 Bb4:.5. Bb4:.5.')
    s.say('fl cl', 4, 'mf'); s.line('fl', 4, said, 12); s.line('cl', 4, again); step(4, A); s.line('xy', 4, knock)
    s.say('vs bn hp', 12, 'mf'); s.line('vs', 12, said); s.line('bn', 12, again, -12); step(12, A); s.run(12, A, 'hp', FLOW, low=46); s.say('gl', 12, 'mp'); s.line('gl', 12, 'r:4 | r:4 | r:2 Eb6:.5 G6:.5 Bb6:1 | r:4 | r:4 | r:4 | r:2 Eb6:.5 Ab6:.5 C7:1')
    s.say('v2 va vc cb', 20, 'arco'); s.say(STRINGS + ' hn', 20, 'mf'); s.line('v1', 20, song); s.pad(20, B, ('v2', 'va'), (67, 60)); s.bass(20, B); s.run(20, B, 'hp', WAVE, low=43); s.line('hn', 24, 'C4:4 | A3:4 | Ab3:4 | Bb3:3 r:1'); s.say('ob', 20, 'mf'); s.line('ob', 21, 'r:2 C5:1~ Eb5:1 | r:4 | r:2 D5:1~ F5:1 | r:4 | r:2 C5:1~ F5:1 | r:4 | r:1 F5:1~ D5:1 r:1')
    s.say('v2 va vc cb', 28, 'pizz.'); s.say('v2 va vc cb fl ob cl bn vs', 28, 'mf'); s.line('fl', 28, said, 12); s.line('ob', 28, said); s.line('cl', 28, again); s.line('bn', 28, again, -12); s.line('vs', 28, again, 12); step(28, A); s.run(28, A, 'hp', FLOW, low=46); s.line('xy', 28, knock); s.line('mb', 29, 'r:3 Bb4:.5. A4:.5. | r:4 | r:3 Bb4:.5. D5:.5. | r:4 | r:3 A4:.5. A4:.5. | r:4 | r:3 D5:.5. D5:.5.')
    s.say('v2 va vc cb', 36, 'arco'); s.say(STRINGS + ' hn fl', 36, 'f'); s.line('v1', 36, song, 12); s.line('fl', 36, song, 12); s.line('v2', 36, song); s.pad(36, B, ('va', 'hn'), (62, 58)); s.bass(36, B); s.run(36, B, 'hp', WAVE, low=43); s.say('ti', 36, 'mp'); s.drum(43, 1, 'x...x.x.', 'Bb2')
    return looped(s)


def ball(looped):
    """A waltz whose second dance is late. The band holds the chord, forty years if need be."""
    s = Score('Le Ciel par terre', 88, 3, 2)
    A, B = 'D D G D Bm Em A A', 'G D/F# Em A F#m Bm Em A'
    tune = 'F#4:1.5~ G4:.5~ A4:1 | D5:2~ A4:1 | B4:1.5~ C#5:.5~ D5:1 | A4:3 | F#5:1.5~ E5:.5~ D5:1 | B4:2~ G4:1 | E4:1~ G4:1~ C#5:1 | B4:2~ A4:1'
    song = 'D5:2~ B4:1 | A4:1.5~ D5:.5~ F#5:1 | G5:2~ E5:1 | C#5:3 | A5:2~ F#5:1 | D5:1.5~ C#5:.5~ B4:1 | G4:1~ B4:1~ E5:1 | C#5:2 r:1'
    stars = 'r:1 F#6:.5 A6:.5 D7:1 | r:3 | r:2 B6:.5 G6:.5 | A6:1 r:2 | r:1 D6:.5 F#6:.5 B6:1 | r:3 | r:1 E6:.5 G6:.5 C#7:1 | r:3'
    def waltz(bar, chords): s.bass(bar, chords, ('cb',), [0], 38); s.run(bar, chords, 'vc', [0, '_', '_'], step=1, low=43); s.run(bar, chords, 'va', ['_', 2, 3], step=1, low=52, art='.'); s.run(bar, chords, 'v2', ['_', 3, 4], step=1, low=55, art='.')
    s.say('vc cb v2 va', 0, 'pizz.'); s.say('vc cb v2 va', 0, 'mp'); waltz(0, 'D D G A'); s.say('gl', 0, 'mp'); s.line('gl', 0, 'r:1 F#6:.5 A6:.5 D7:1 | r:3 | r:1 G6:.5 B6:.5 D7:1 | r:3')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); waltz(4, A); s.line('gl', 4, stars)
    s.say('vs hp', 12, 'mf'); s.line('vs', 12, tune, 12); s.say('bn', 12, 'mp'); s.line('bn', 12, 'D3:3~ | F#3:3 | G3:3~ | F#3:3 | B2:3~ | E3:3 | A3:3~ | G3:3'); waltz(12, A); s.run(12, A, 'hp', FLOW[:6], low=45)
    # Everybody stops, on the chord before the last. Only the stars go on.
    s.say('v2 va vc cb', 20, 'arco'); s.say('v1 v2 va vc cb', 20, 'p'); s.pad(20, 'A A Em A', ('v1', 'v2', 'va', 'vc'), (73, 67, 61, 52)); s.bass(20, 'A A Em A'); s.line('gl', 20, 'r:2 C#6:1 | E6:1 r:2 | r:1 G6:1 B6:1 | r:2 A6:1'); s.say('ob', 21, 'mp'); s.line('ob', 21, 'r:1 E5:1~ G5:1 | B5:2~ G5:1 | C#5:3')
    s.say(STRINGS + ' hn hp', 24, 'mf'); s.line('v1', 24, song); s.pad(24, B, ('v2', 'va'), (66, 59)); s.bass(24, B); s.run(24, B, 'hp', WAVE[:6], low=43); s.line('hn', 24, 'B3:3~ | A3:3 | B3:3~ | C#4:3 | C#4:3~ | D4:3 | B3:3~ | A3:3'); s.say('fl', 24, 'mp'); s.line('fl', 25, 'r:1 D5:1~ A5:1 | r:3 | r:1 E5:1~ A5:1 | r:3 | r:1 F#5:1~ B5:1 | r:3 | r:1 A5:1~ E5:1')
    s.say('v1 v2 va vc cb', 31, 'cresc'); s.say(STRINGS + ' fl hn ti', 32, 'f'); s.say('v2 va vc cb', 32, 'pizz.'); s.line('v1', 32, tune, 12); s.line('fl', 32, tune, 12); s.line('cl', 32, tune); s.pad(32, A, ('hn',), (59,)); waltz(32, A); s.run(32, A, 'hp', FLOW[:6], low=45); s.line('gl', 32, stars); s.drum(32, 8, 'X.x', 'D3')
    s.say('v2 va vc cb', 40, 'arco'); s.line('v1', 40, song, 12); s.line('ob', 40, song); s.line('hn', 40, song, -12); s.pad(40, B, ('v2', 'va'), (69, 62)); s.bass(40, B); s.run(40, B, 'hp', WAVE[:6], low=43); s.drum(40, 8, 'X.x', 'D3'); s.say('v1 v2 va vc cb hn ob ti', 46, 'dim'); s.say('v1 v2 va vc cb', 48, 'mp')
    return looped(s, harp=0.06)


def counting(looped):
    """The call of every playground, a falling third. Somebody counts; the band holds its breath; somebody giggles."""
    s = Score('Le Grand Cache-cache', 100, 4, -1)
    A, B = 'F F Bb C F Dm Gm C', 'Bb F/A Gm F Bb C Dm C'
    tune = 'C5:1 A4:.5 C5:.5 D5:.5 C5:.5 A4:1 | C5:1 A4:1 F4:2 | D5:1 Bb4:.5 D5:.5 F5:.5 D5:.5 Bb4:1 | C5:3 r:1 | C5:1 A4:.5 C5:.5 D5:.5 C5:.5 A4:1 | F5:1 D5:1 A4:2 | Bb4:.5 C5:.5 D5:.5 E5:.5 F5:1 D5:1 | E5:1 C5:1 r:2'
    call = 'F5:2~ D5:2 | r:2 C5:1~ A4:1 | D5:2~ Bb4:2 | A4:4 | F5:2~ D5:2 | G5:1.5~ F5:.5~ E5:2 | F5:1~ E5:1~ D5:1~ A4:1 | C5:3 r:1'
    giggle = 'r:3 A6:.5 F6:.5 | r:4 | r:2 D6:.5 F6:.5 Bb6:1 | r:4 | r:3 C7:.5 A6:.5 | r:4 | r:2 G6:.5 Bb6:.5 D7:1 | r:4'
    def steps(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 38); s.run(bar, chords, 'vc', [0, '_', 2, '_'], step=1, low=43); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=52, art='.'); s.run(bar, chords, 'v2', ['_', 3, '_', 4], step=1, low=55, art='.')
    # One, two, three, four, on the wood of a door.
    s.say('vc cb v2 va', 0, 'pizz.'); s.say('vc cb v2 va', 0, 'mp'); s.say('xy', 0, 'mp'); s.line('xy', 0, 'C5:1. C5:1. C5:1. C5:1. | C5:1. C5:1. A4:1. r:1'); steps(2, 'F C')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); steps(4, A); s.say('gl', 4, 'mp'); s.line('gl', 4, giggle)
    s.say('fl bn', 12, 'mf'); s.line('fl', 12, tune, 12); s.line('bn', 12, 'F3:2 A3:2 | F3:4 | Bb3:2 F3:2 | C3:3 r:1 | F3:2 A3:2 | D3:4 | G3:2 Bb3:2 | C3:2 r:2'); steps(12, A); s.run(12, A, 'hp', FLOW, low=48)
    # Those who call, from hill to hill; and, further away each time, the one who does not answer.
    s.say('v1 v2 va vc cb', 20, 'arco'); s.say(STRINGS + ' hp', 20, 'mf'); s.line('v1', 20, call); s.pad(20, B, ('v2', 'va'), (67, 59)); s.bass(20, B); s.run(20, B, 'hp', WAVE, low=43); s.say('hn', 20, 'mf'); s.line('hn', 21, 'C5:1~ A4:1 r:2 | r:4 | C5:1~ A4:1 r:2'); s.say('ob', 24, 'mp'); s.line('ob', 25, 'r:2 E5:1~ C5:1 | r:4 | r:4')
    # "Ready or not." Everybody stops, twice. One bell cannot help laughing.
    s.say('v2 va vc cb', 28, 'pizz.'); s.say('v2 va vc cb', 28, 'p'); steps(28, 'F'); s.say('gl', 28, 'p'); s.line('gl', 29, 'r:3 A6:.5 F6:.5'); steps(30, 'Dm'); s.line('gl', 31, 'r:2 F6:.5 A6:.5 D7:1'); s.say('xy', 31, 'mp'); s.line('xy', 31, 'C5:1. r:3')
    s.say('v2 va vc cb', 32, 'f'); s.say('v1 fl hn ti cl', 32, 'f'); s.line('v1', 32, tune, 12); s.line('cl', 32, tune); s.line('hn', 32, tune, -12); s.line('fl', 32, tune, 12); steps(32, A); s.run(32, A, 'hp', FLOW, low=48); s.line('gl', 32, giggle); s.drum(32, 8, 'X.x.X.x.', 'F2')
    s.say('v2 va vc cb', 40, 'arco'); s.line('v1', 40, call, 12); s.line('ob', 40, call); s.line('hn', 40, call, -12); s.pad(40, B, ('v2', 'va'), (69, 62)); s.bass(40, B); s.run(40, B, 'hp', WAVE, low=43); s.drum(40, 8, 'X...X...', 'F2'); s.say('v1 v2 va vc cb hn ob ti', 46, 'dim')
    # Night: one voice still calls, very low. Something answers, at last, from quite near.
    s.say('v1 v2 va vc cb', 48, 'p'); s.say('vs', 48, 'mp'); s.pad(48, 'Bb F Gm C', ('v1', 'v2', 'va'), (70, 65, 58)); s.bass(48, 'Bb F Gm C'); s.line('vs', 48, 'D5:2~ Bb4:2 | C5:2~ A4:2 | r:4 | r:4'); s.say('cl', 50, 'mp'); s.line('cl', 50, 'r:2 D5:1~ Bb4:1 | r:2 E5:1~ C5:1')
    return looped(s, harp=0.06)


def platform(looped):
    """A train that breathes and does not leave. The tune says goodbye, reaches the last note, and asks for five more minutes: the cadence turns aside, three times. The fourth, somebody blows the whistle."""
    s = Score('Le Long Au revoir', 84, 4, 2)
    A, B = 'D A/C# Bm F#m G D/F# Em A', 'G A F#m Bm Em A Bm A'
    tune = 'F#4:1~ A4:1~ D5:1.5~ C#5:.5 | E5:2~ C#5:1 A4:1 | D5:1~ C#5:1~ B4:1.5~ A4:.5 | C#5:3 A4:1 | B4:1~ D5:1~ G5:1.5~ F#5:.5 | F#5:2~ D5:1 A4:1 | G4:1~ B4:1~ E5:1~ D5:1 | C#5:3 r:1'
    turn = 'F#4:1~ A4:1~ D5:1.5~ C#5:.5 | E5:2~ C#5:1 A4:1 | D5:1~ C#5:1~ B4:1.5~ A4:.5 | C#5:3 A4:1 | B4:1~ D5:1~ G5:1.5~ F#5:.5 | A5:2~ F#5:1 D5:1 | E5:1~ F#5:1~ E5:1~ C#5:1 | D5:3 r:1'
    wave = 'B5:2~ A5:1 G5:1 | A5:2~ E5:2 | A5:2~ F#5:1 C#5:1 | D5:3 r:1 | G5:2~ F#5:1 E5:1 | E5:1.5~ F#5:.5~ G5:1 E5:1 | F#5:2~ D5:2 | E5:3 r:1'
    turned = A.replace('Em A', 'A Bm')
    # Pistons, in the low strings: one push, two small breaths.
    def pistons(bar, chords, loud='mp'): s.say('vc cb va', bar, loud); s.bass(bar, chords, ('cb',), [0, 2], 38); s.run(bar, chords, 'vc', [0, '_', 0, 0, 2, '_', 0, 0], low=38, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, '_', '_', 2, 3, '_'], low=50, art='.')
    pistons(0, 'D D D A', 'p'); s.say('hn', 0, 'p'); s.line('hn', 0, 'r:4 | A4:2~ F#4:2 | r:4 | A4:2~ E4:2')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); pistons(4, A); s.say('hp', 4, 'mp'); s.run(4, A, 'hp', FLOW, low=50)
    # Again, with a hand on the shoulder; and the last chord is not the last.
    s.say('cs fl', 12, 'mf'); s.line('cs', 12, turn, -12); s.line('fl', 14, 'r:4 | r:2 C#6:1~ A5:1 | r:4 | r:2 D6:1~ F#6:1 | r:4 | r:2 F#6:1~ D6:1'); pistons(12, turned); s.run(12, turned, 'hp', FLOW, low=50); s.say('v1 v2', 12, 'p'); s.pad(12, turned, ('v1', 'v2'), (74, 66))
    # From one end of the plain to the other, two handkerchiefs.
    s.say(STRINGS + ' hp', 20, 'mf'); s.line('v1', 20, wave); s.pad(20, B, ('v2', 'va'), (67, 59)); s.bass(20, B); s.run(20, B, 'hp', WAVE, low=43); s.say('ob hn', 20, 'mp'); s.line('ob', 21, 'r:2 C#5:1~ E5:1 | r:4 | r:2 F#5:1~ B4:1 | r:4 | r:2 C#5:1~ E5:1'); s.line('hn', 22, 'r:2 A4:1~ C#5:1 | r:4 | r:2 G4:1~ B4:1 | r:4 | r:2 B4:1~ D5:1')
    # Five minutes. The same four bars, smaller, and smaller again.
    pistons(28, 'D A/C# D A/C#', 'p'); s.say('vb', 28, 'p'); s.line('vb', 28, 'F#5:1 A5:1 D6:1.5 C#6:.5 | E6:2 r:2 | F#5:1 A5:1 D6:1.5 C#6:.5 | E6:2 r:2'); s.say('bn', 28, 'mp'); s.line('bn', 29, 'r:2 A3:1~ C#4:1 | r:4 | r:2 A3:1~ E3:1')
    # Everybody is at the window.
    s.say('v1 v2 va vc cb fl ob cl hn tb', 32, 'f'); s.line('v1', 32, tune, 12); s.line('ob', 32, tune); s.line('cl', 32, tune); s.line('hn', 32, tune, -12); pistons(32, A, 'f'); s.pad(32, A, ('v2',), (66,)); s.say('hp', 32, 'mf'); s.run(32, A, 'hp', WAVE, low=43); s.bass(32, A, ('tb',)); s.drum(32, 8, 'X.xxX.xx', 'D3'); s.say('ti', 32, 'mp')
    s.line('v1', 40, wave); s.line('fl', 40, wave, 12); s.line('hn', 40, wave, -12); pistons(40, B, 'f'); s.pad(40, B, ('v2',), (67,)); s.run(40, B, 'hp', WAVE, low=43); s.bass(40, B, ('tb',)); s.drum(40, 8, 'X.xxX.xx', 'D3'); s.say('v1 v2 va vc cb fl hn tb ti', 46, 'dim')
    # The whistle: three notes, once. And the chord that had been waiting.
    s.say('v1 v2 va vc cb', 48, 'p'); s.pad(48, 'G A D D', ('v1', 'v2', 'va'), (74, 66, 57)); s.bass(48, 'G A D D'); s.say('fl pc ob', 50, 'mp'); s.line('pc', 50, 'r:1 D7:2 r:1 | r:4'); s.line('fl', 50, 'r:1 A6:2 r:1 | r:4'); s.line('ob', 50, 'r:1 F#5:2 r:1 | r:4'); s.say('cl', 48, 'mp'); s.line('cl', 48, 'B4:1~ D5:1~ G5:2 | E5:2~ C#5:2 | D5:4 | r:4'); s.say('hp', 50, 'p'); s.run(50, 'D D', 'hp', FLOW, low=50)
    return looped(s, harp=0.07)


def whisper(looped):
    """A lullaby that everybody plays on tiptoe. Twice the band swells, and twice it catches itself. The third time a father calls, three notes going up, and nobody says hush."""
    s = Score('Le Pays a voix basse', 72, 3, -1)
    A, B = 'F C/E Dm Bb F Gm C F', 'Dm Am Bb F Gm C F C'
    tune = 'C5:2~ A4:1 | G4:2~ C5:1 | A4:1.5~ Bb4:.5~ A4:1 | F4:3 | C5:2~ F5:1 | D5:1.5~ C5:.5~ Bb4:1 | G4:1~ A4:1~ Bb4:1 | A4:2 r:1'
    song = 'A5:2~ F5:1 | E5:1.5~ D5:.5~ C5:1 | D5:2~ F5:1 | C5:3 | Bb4:1~ D5:1~ G5:1 | E5:2~ C5:1 | A4:1~ C5:1~ F5:1 | E5:2 r:1'
    call = 'C4:.5! F4:.5! A4:2! | C5:3!'
    def rock(bar, chords): s.bass(bar, chords, ('cb',), [0], 38); s.run(bar, chords, 'vc', [0, '_', '_'], step=1, low=43); s.run(bar, chords, 'va', ['_', 2, 3], step=1, low=52, art='.'); s.run(bar, chords, 'v2', ['_', 3, 4], step=1, low=55, art='.')
    # A music box, wound up long ago, and a harp that breathes in and out.
    s.say('gl hp', 0, 'p'); s.line('gl', 0, 'r:1 C6:1 A5:1 | r:1 G5:1 C6:1 | r:1 A5:1 F5:1 | r:3'); s.run(0, 'F C/E Dm Bb', 'hp', FLOW[:6], low=48)
    s.say('gl', 4, 'mp'); s.line('gl', 4, tune, 12); s.run(4, A, 'hp', FLOW[:6], low=45); s.say('v1 v2 va', 4, 'pp'); s.pad(4, A, ('v1', 'v2', 'va'), (69, 64, 57))
    # Slippers: the strings, plucked, one foot and then the other two.
    s.say('vc cb v2 va', 12, 'pizz.'); s.say('vc cb v2 va', 12, 'p'); rock(12, A); s.say('vs', 12, 'mf'); s.line('vs', 12, tune); s.say('cl', 12, 'p'); s.line('cl', 13, 'r:2 E4:1~ | F4:3 | r:3 | r:2 A4:1~ | Bb4:3 | r:3 | C4:2 r:1')
    # It swells. It remembers. One small bell, and everybody listens.
    s.say('v2 va vc cb', 20, 'arco'); s.say('v1 v2 va vc cb hn', 20, 'mp'); s.say('v1 v2 va vc cb hn', 20, 'cresc'); s.pad(20, 'Bb C', ('v1', 'v2', 'va', 'hn'), (77, 70, 62, 57)); s.bass(20, 'Bb C'); s.say('v1 v2 va vc cb hn', 22, 'p'); s.say('gl', 22, 'p'); s.line('gl', 22, 'r:3 | r:1 A6:1 r:1')
    s.say(STRINGS + ' ob hp', 24, 'mp'); s.line('ob', 24, song); s.pad(24, B, ('v1', 'v2', 'va'), (72, 65, 58)); s.bass(24, B); s.run(24, B, 'hp', WAVE[:6], low=43); s.say('cs', 28, 'mp'); s.line('cs', 28, 'G3:3~ | E3:3 | F3:3~ | G3:3')
    # Three notes, far away, inside a box.
    s.say('hn', 32, 'pp'); s.line('hn', 32, call); s.say('v1 v2 va vc cb', 32, 'p'); s.pad(32, 'F F Bb C', ('v1', 'v2', 'va'), (69, 64, 57)); s.bass(32, 'F F Bb C'); s.say('v1 v2 va vc cb', 34, 'cresc')
    # And then out of it.
    s.say(STRINGS + ' fl ob cl hn tp ti', 36, 'f'); s.line('tp', 36, call); s.line('hn', 36, call); s.line('v1', 36, tune, 12); s.line('fl', 36, tune, 12); s.line('cl', 36, tune); s.pad(36, A, ('v2', 'va'), (69, 62)); s.bass(36, A); s.say('hp', 36, 'mf'); s.run(36, A, 'hp', WAVE[:6], low=43); s.drum(36, 8, 'X.x', 'C3'); s.line('tp', 40, call, 0); s.line('hn', 40, 'A4:3~ | Bb4:3 | G4:3~ | A4:3'); s.say('gl', 36, 'mf'); s.line('gl', 36, 'F6:.5 A6:.5 C7:1 A6:1 | r:3 | r:1 F6:1 A6:1 | r:3 | F6:.5 A6:.5 C7:1 A6:1 | r:3 | r:1 G6:1 Bb6:1 | r:3')
    s.line('v1', 44, song, 12); s.line('ob', 44, song); s.line('hn', 44, song, -12); s.pad(44, B, ('v2', 'va'), (69, 62)); s.bass(44, B); s.run(44, B, 'hp', WAVE[:6], low=43); s.drum(44, 6, 'X.x', 'C3'); s.say('v1 v2 va vc cb hn ob ti', 49, 'dim')
    # Hush: this time it is for the mother.
    s.say('v1 v2 va vc cb', 52, 'pp'); s.pad(52, 'F Bb C F', ('v1', 'v2', 'va'), (69, 62, 57)); s.bass(52, 'F Bb C F'); s.say('vs gl', 52, 'p'); s.line('vs', 52, 'C5:2~ A4:1 | D5:1.5~ C5:.5~ Bb4:1 | G4:1~ A4:1~ Bb4:1 | A4:3'); s.line('gl', 55, 'r:1 C6:1 A5:1')
    return looped(s, harp=0.08)


def backwards(looped):
    """A tune that goes out and then comes home note for note the other way round. A clarinet plays it, a bassoon gives it back; they cut each other off; a door slams; and at the end they walk the same way."""
    s = Score('Le Pays a reculons', 96, 4, 1)
    A, B = 'G D/F# Em C G Am D G', 'Em Bm C G Am Em D D'
    turned = 'G D Am G C Em D/F# G'
    tune = 'D5:1 G5:1 B5:1.5 A5:.5 | A5:2 F#5:1 D5:1 | G5:1 F#5:.5 E5:.5 B4:2 | C5:1 E5:1 G5:2 | D5:1 G5:1 B5:1 D6:1 | C6:1.5 B5:.5 A5:1 E5:1 | F#5:1 A5:1 C6:1 B5:.5 A5:.5 | G5:3 r:1'
    home = ' | '.join(' '.join(reversed(bar.split())) for bar in reversed(tune.split('|')))
    def knead(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 38); s.run(bar, chords, 'vc', [0, '_', 2, '_'], step=1, low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=52, art='.'); s.run(bar, chords, 'v2', ['_', 3, '_', 4], step=1, low=55, art='.')
    # A clock that counts the wrong way, and the dough being slapped on the table.
    s.say('vc cb va v2', 0, 'pizz.'); s.say('vc cb va v2 gl hp', 0, 'p'); knead(0, 'G D/F# Em D'); s.line('gl', 0, 'r:4 | r:2 D6:1 B5:1 | r:4 | r:1 D6:1 A5:1 G5:1')
    # Gaston goes.
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); knead(4, A); s.say('hp', 4, 'mp'); s.run(4, A, 'hp', FLOW[:8], low=43)
    # Louis comes back: the same notes, from the last to the first.
    s.say('bn', 12, 'mf'); s.line('bn', 12, home, -24); knead(12, turned); s.run(12, turned, 'hp', FLOW[:8], low=43); s.say('fl', 12, 'p'); s.line('fl', 14, 'r:4 | r:2 D6:1~ G6:1 | r:4 | r:2 B5:1~ D6:1 | r:4 | r:2 F#6:1~ D6:1')
    # Three o'clock: they cut each other off, a little louder each time.
    s.say('vc cb va v2', 20, 'arco'); s.say('v1 v2 va vc cb cl bn', 20, 'mf'); s.pad(20, B, ('v2', 'va'), (67, 59)); s.bass(20, B); s.say('v1 v2 va vc cb', 24, 'cresc')
    s.line('cl', 20, 'B4:.5 B4:.5 E5:1 r:2 | r:4 | C5:.5 E5:.5 G5:1 r:2 | r:4 | A4:.5 C5:.5 E5:.5 A5:.5 r:2 | r:4 | F#5:.5 A5:.5 D6:1 r:2 | r:4')
    s.line('bn', 20, 'r:4 | r:2 F#3:.5 D3:.5 B2:1 | r:4 | r:2 D3:.5 B2:.5 G2:1 | r:4 | r:2 G3:.5 E3:.5 B2:1 | r:2 A3:.5 F#3:.5 D3:1 | A3:1! A3:1! D3:2!')
    s.say('tp hn tb ti', 27, 'ff'); s.line('tp', 27, 'r:2 D5:1! r:1'); s.line('hn', 27, 'r:2 F#4:1! r:1'); s.line('tb', 27, 'r:2 D3:1! r:1'); s.line('ti', 27, 'r:2 D3:1! r:1')
    # The door has slammed. One cello, walking home, alone.
    s.say('cs', 28, 'p'); s.line('cs', 28, home, -24); s.say('v1 v2 va', 28, 'pp'); s.pad(28, turned, ('v1', 'v2', 'va'), (71, 64, 57)); s.say('hp', 28, 'p'); s.run(28, turned, 'hp', [0, '_', 2, '_', 4, '_', 2, '_'], low=43)
    # Both, the same way, side by side.
    s.say(STRINGS + ' fl ob cl bn hn hp ti', 36, 'f'); s.line('cl', 36, tune); s.line('bn', 36, tune, -24); s.line('v1', 36, tune); s.line('fl', 36, tune, 12); s.line('ob', 40, ' | '.join(tune.split('|')[4:])); s.pad(36, A, ('v2', 'va'), (69, 62)); s.bass(36, A); s.pad(36, A, ('hn',), (59,)); s.run(36, A, 'hp', WAVE, low=43); s.drum(36, 8, 'X..xX.x.', 'D3'); s.run(36, A, 'vc', [0, 2, 1, 2], step=1, low=43)
    # And the clock again, the right way round this time.
    s.say('v1 v2 va vc cb', 44, 'p'); s.pad(44, 'C D G G', ('v1', 'v2', 'va'), (72, 64, 57)); s.bass(44, 'C D G G'); s.say('gl cl bn', 44, 'mp'); s.line('gl', 44, 'r:4 | r:2 A5:1 D6:1 | r:1 G5:1 B5:1 D6:1 | G6:4'); s.line('cl', 44, 'E5:4 | D5:4 | B4:4~ | B4:4'); s.line('bn', 44, 'C3:4 | A2:4 | G2:4~ | G2:4')
    return looped(s, harp=0.07)


def someday(looped):
    """A waltz that stops short. A music box begins it and gives up a bar early; a violin tries again and gives up too; the ballroom takes it up, holds its breath before the end, and then, at last, plays it through."""
    s = Score('Le Pays pour plus tard', 138, 3, -1)
    A, B = 'F F C7 C7 Gm C7 F F', 'Dm A7 Dm Gm Bb C F C7'
    tune = 'C5:1 F5:1 A5:1 | G5:2 F5:1 | E5:1 G5:1 Bb5:1 | A5:2 G5:1 | D5:1 G5:1 Bb5:1 | A5:1.5 G5:.5 E5:1 | F5:1 A5:1 C6:1 | F5:2 r:1'
    song = 'F5:2 E5:1 | C#5:2 A4:1 | D5:1.5 C5:.5 Bb4:1 | Bb4:2 G4:1 | D5:1 Bb4:1 F4:1 | E4:1 G4:1 C5:1 | A4:3 | G4:2 r:1'
    short = ' | '.join(tune.split(' | ')[:6]) + ' | r:3 | r:3'
    def oompah(bar, chords): s.bass(bar, chords, ('cb',), [0], 40); s.run(bar, chords, 'vc', ['_', 1, 2], step=1, low=48, art='.'); s.run(bar, chords, 'va', ['_', 2, 3], step=1, low=55, art='.')
    # The music box, and it stops.
    s.say('gl hp', 0, 'p'); s.line('gl', 0, 'C6:1 F6:1 A6:1 | G6:2 F6:1 | E6:1 G6:1 Bb6:1 | r:3')
    # A violin, alone, and it stops too.
    s.say('vs', 4, 'mp'); s.line('vs', 4, 'C5:1 F5:1 A5:1 | G5:2 F5:1 | E5:1 G5:1 Bb5:1 | r:3'); s.say('hp', 4, 'p'); s.run(4, 'F F C7', 'hp', FLOW[:6], low=43)
    # The floor fills: plucked strings, a clarinet, the whole of it.
    s.say('cl', 8, 'mf'); s.line('cl', 8, tune); s.say('vc cb va', 8, 'pizz.'); s.say('vc cb va', 8, 'mp'); oompah(8, A)
    # What she thought while it was under a sheet.
    s.say('vc cb va v2', 16, 'arco'); s.say('v1', 16, 'mf'); s.line('v1', 16, song); s.say('v2 va vc cb', 16, 'p'); s.pad(16, B, ('v2', 'va'), (69, 62)); s.bass(16, B); s.say('hp', 16, 'mp'); s.run(16, B, 'hp', WAVE[:6], low=43); s.say('ob', 20, 'mp'); s.line('ob', 20, 'D5:1 Bb4:1 F4:1 | E4:1 G4:1 C5:1 | A4:3 | G4:2 r:1')
    # Full, and two bars short of the end.
    s.say(STRINGS + ' fl hn hp ti', 24, 'f'); s.line('v1', 24, short, 12); s.line('fl', 24, short, 12); s.line('hn', 24, short, -12); s.pad(24, 'F F C7 C7 Gm C7', ('v2', 'va'), (69, 62)); s.bass(24, 'F F C7 C7 Gm C7'); s.run(24, 'F F C7 C7 Gm C7', 'hp', WAVE[:6], low=43); s.drum(24, 6, 'X..', 'C3')
    # Somebody dares, very quietly.
    s.say('cl', 32, 'pp'); s.line('cl', 32, 'F5:1 A5:1 C6:1 | r:3 | F5:1 A5:1 C6:1 | r:3'); s.say('hp', 34, 'pp'); s.run(34, 'C7 C7', 'hp', WAVE[:6], low=43)
    # And the waltz is danced, to the last note.
    s.say(STRINGS + ' fl ob cl hn tp hp ti gl', 36, 'f'); s.line('v1', 36, tune, 12); s.line('ob', 36, tune); s.line('cl', 36, tune, -12); s.line('tp', 36, tune); s.pad(36, A, ('v2',), (69,)); s.pad(36, A, ('hn',), (58,)); oompah(36, A); s.run(36, A, 'hp', WAVE[:6], low=43); s.drum(36, 8, 'X..', 'F2'); s.line('fl', 36, tune, 12); s.line('gl', 36, 'r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:1 A6:1 C7:1 | F7:2 r:1')
    # Nobody sits down. What she had been thinking, sung out loud this time.
    s.say(STRINGS + ' ob hn hp', 44, 'mf'); s.line('v1', 44, song, 12); s.line('ob', 44, song); s.pad(44, B, ('v2', 'va'), (69, 62)); s.pad(44, B, ('hn',), (55,)); s.bass(44, B); s.run(44, B, 'hp', WAVE[:6], low=43)
    # A second dance, with all the clothes getting creased.
    s.say(STRINGS + ' fl ob cl hn tp hp ti', 52, 'f'); s.line('v1', 52, tune, 12); s.line('fl', 52, tune, 12); s.line('cl', 52, tune, -12); s.line('tp', 52, tune); s.pad(52, A, ('v2',), (69,)); s.pad(52, A, ('hn',), (58,)); oompah(52, A); s.run(52, A, 'hp', WAVE[:6], low=43); s.drum(52, 8, 'X..', 'F2')
    # The music box again. This time it goes to the end.
    s.say('gl hp v2 va vc', 60, 'p'); s.line('gl', 60, 'C6:1 F6:1 A6:1 | G6:2 F6:1 | E6:1 G6:1 C7:1 | F6:3'); s.pad(60, 'F F C7 F', ('v2', 'va', 'vc'), (65, 57, 48)); s.run(60, 'F F C7 F', 'hp', ['_', 2, 3], step=1, low=53)
    return looped(s, harp=0.1)


def asking(looped):
    """A question, and an answer that arrives before it is over: the bells cut in, then the flute, then the whole country, every note where it was announced. A flute alone says what she asked. The question comes back and, this once, nothing answers; a violin admits it does not know, and everybody bursts out laughing."""
    s = Score('Le Pays qui sait tout', 104, 4, 1)
    A, B = 'G Em C D7 G C D7 G', 'Em Em Am B7 Em C Am D7'
    ask = 'D5:1 G5:1 A5:1 B5:1 | G5:2 E5:2 | E5:1 G5:1 C6:1 B5:1 | F#5:1 A5:1 D6:1.5 r:.5'
    reply = 'B5:1 D6:1 G6:1 D6:1 | E6:1.5 D6:.5 C6:1 A5:1 | A5:1 C6:1 F#5:1 A5:1 | G5:3 r:1'
    asked = 'B4:1 E5:1 G5:2 | F#5:1 E5:1 B4:2 | C5:1 E5:1 A5:2 | F#5:3 r:1 | G5:1 F#5:1 E5:1 B4:1 | C5:1 E5:1 G5:2 | A5:1.5 G5:.5 E5:1 C5:1 | D5:3 r:1'
    def stroll(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 40); s.run(bar, chords, 'vc', [0, 2, 1, 2], step=1, low=48, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=55, art='.')
    # An oboe asks; the bells have answered before the end.
    s.say('ob', 0, 'mp'); s.line('ob', 0, ask); s.say('hp', 0, 'p'); s.run(0, A, 'hp', ['_', 2, 3, 4], step=1, low=43); s.say('gl', 3, 'p'); s.line('gl', 3.5, reply); s.say('vc cb', 4, 'p'); s.bass(4, 'G C D7 G', ('vc', 'cb'))
    # A clarinet asks again, over plucked strings; the flute cuts in.
    s.say('vc cb va', 8, 'pizz.'); s.say('vc cb va', 8, 'mp'); stroll(8, A); s.say('cl', 8, 'mf'); s.line('cl', 8, ask); s.say('fl', 11, 'mf'); s.line('fl', 11.5, reply)
    # The country that knows: everything exactly on the beat.
    s.say('vc cb va v1 v2', 16, 'arco'); s.say(STRINGS + ' fl ob hn bn ti', 16, 'f'); s.line('v1', 16, ask); s.line('ob', 16, ask); s.line('v1', 20, reply, -12); s.line('fl', 20, reply)
    s.run(16, A, 'v2', [3, 4, 3, 2], low=57, art='.'); s.run(16, A, 'va', [2, 3, 2, 1], low=50, art='.'); s.run(16, A, 'bn', [0, '_', 2, '_'], low=43, art='.'); s.bass(16, A, ('vc', 'cb'), [0, 1, 2, 3], 40, '.'); s.pad(16, A, ('hn',), (55,)); s.drum(16, 8, 'X.x.x.x.', 'G2')
    # What she asked, when she still asked.
    s.say('fl hp v2 va vc cb', 24, 'p'); s.line('fl', 24, asked); s.run(24, B, 'hp', ['_', 1, 2, 3], step=1, low=43); s.pad(24, B, ('v2', 'va', 'vc'), (64, 57, 50)); s.bass(24, B, ('cb',))
    # The violins take it up, the cellos under them; an oboe tries an answer and does not finish.
    s.say(STRINGS + ' hn hp', 32, 'mf'); s.line('v1', 32, asked, 12); s.line('vc', 32, asked, -12); s.pad(32, B, ('v2', 'va'), (69, 62)); s.pad(32, B, ('hn',), (55,)); s.bass(32, B, ('cb',)); s.run(32, B, 'hp', WAVE, low=43)
    s.say('ob', 36, 'mp'); s.line('ob', 36, 'r:2 B4:1 D5:1 | C5:2 E5:2 | r:2 A4:1 C5:1 | A4:3 r:1')
    # The question, with everybody behind it.
    s.say(STRINGS + ' fl', 40, 'mf'); s.say(STRINGS + ' fl', 41, 'cresc'); s.say(STRINGS + ' fl', 43, 'f'); s.line('v1', 40, ask, 12); s.line('fl', 40, ask, 12); s.pad(40, 'G Em C D7', ('v2', 'va', 'vc'), (69, 62, 50)); s.bass(40, 'G Em C D7')
    # Nothing. Then a violin, who does not know.
    s.say('vs', 45, 'p'); s.line('vs', 45, 'B4:1 r:1 D5:1 r:1 | C5:2 r:2 | A4:1 B4:1 A4:2')
    # And everybody bursts out laughing: question and answer on top of one another.
    s.say(STRINGS + ' fl ob hn tp hp ti gl', 48, 'f'); s.line('v1', 48, ask, 12); s.line('tp', 48, ask, -12); s.line('fl', 48, reply); s.line('ob', 48, reply, -12)
    s.line('v1', 52, reply); s.line('fl', 52, ask, 12); s.line('tp', 52, reply, -12); s.line('ob', 52, ask); s.line('gl', 52, reply, 12)
    stroll(48, A); s.pad(48, A, ('v2',), (69,)); s.pad(48, A, ('hn',), (58,)); s.run(48, A, 'hp', WAVE, low=43); s.drum(48, 8, 'X..x....', 'G2')
    # The oboe asks once more, softly. Nobody answers, and it is very restful.
    s.say('ob hp v2 va vc cb', 56, 'p'); s.line('ob', 56, ask); s.run(56, 'G Em C D7', 'hp', ['_', 2, 3, 4], step=1, low=43); s.pad(56, 'G Em C D7', ('v2', 'va', 'vc'), (64, 57, 50)); s.bass(56, 'G Em C D7', ('cb',))
    s.say('hp va vc', 60, 'pp'); s.run(60, 'D7 D7', 'hp', [0, 1, 2, 3, '_', '_', '_', '_'], low=50); s.pad(60, 'D7 D7', ('va', 'vc'), (60, 50))
    return looped(s, harp=0.1)


def rematch(looped):
    """A fanfare that ends on a victory, then another one over it, then both at once until nobody could say who won. It stops. A clarinet plays what there was before, over plucked strings, and does not arrive. When the fanfare comes back, its last chord is not the one announced: somebody lost, and the whole country cheers."""
    s = Score('Le Pays ou tout le monde gagne', 112, 4, 2)
    A, B = 'D D G A D G A D', 'Bm F#m G D Em Bm G A'
    won = 'D5:1 F#5:1 A5:1.5 r:.5 | A5:.5 A5:.5 F#5:1 D6:2 | B5:1 G5:1 D6:1.5 r:.5 | C#6:.5 C#6:.5 A5:1 E6:2 | D6:1 A5:1 F#5:1 A5:1 | B5:1.5 A5:.5 G5:1 B5:1 | E5:1 A5:1 C#6:1 E6:1 | D6:3 r:1'
    before = 'B4:2 D5:1 F#5:1 | E5:2 C#5:2 | D5:1.5 E5:.5 D5:1 B4:1 | A4:3 r:1 | G4:1 B4:1 E5:2 | D5:2 B4:2 | B4:1.5 A4:.5 G4:1 B4:1 | C#5:3 r:1'
    def march(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 40); s.run(bar, chords, 'vc', [0, 2, 1, 2], step=1, low=45, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=55, art='.')
    # Four bars of trumpets: somebody, somewhere, has won something.
    s.say('tp hn ti', 0, 'mf'); s.line('tp', 0, 'D5:.5 D5:.5 D5:1 A4:1 D5:1 | F#5:3 r:1 | E5:.5 E5:.5 E5:1 C#5:1 E5:1 | D5:3 r:1'); s.pad(0, 'D D A D', ('hn',), (55,)); s.drum(0, 4, 'X.....x.', 'D2')
    s.say('hp', 0, 'p'); s.run(0, 'D D A D', 'hp', WAVE, low=43)
    # The first victory: an oboe and the violins, on a light step.
    s.say('vc cb va', 4, 'pizz.'); s.say('vc cb va', 4, 'mp'); march(4, A); s.say('ob v1', 4, 'mf'); s.line('ob', 4, won); s.line('v1', 4, won, -12)
    # The second, louder, with the horns: it is the same victory, and it is still very good.
    s.say('vc cb va v2', 12, 'arco'); s.say(STRINGS + ' fl ob hn bn ti', 12, 'f'); s.line('v1', 12, won); s.line('fl', 12, won); s.line('bn', 12, won, -36)
    march(12, A); s.pad(12, A, ('v2',), (66,)); s.pad(12, A, ('hn',), (55,)); s.drum(12, 8, 'X...x...', 'D2')
    # Everybody at once, each arriving first, two beats apart.
    s.say(STRINGS + ' fl ob tp hn ti gl', 20, 'f'); s.line('v1', 20, won); s.line('tp', 20, 'r:2 D5:1 F#5:1 | A5:1.5 r:.5 A5:.5 A5:.5 F#5:1 | D6:2 B5:1 G5:1 | D6:1.5 r:.5 C#6:.5 C#6:.5 A5:1 | E6:2 D6:1 A5:1 | F#5:1 A5:1 B5:1.5 A5:.5 | G5:1 B5:1 E5:1 A5:1 | C#6:1 E6:1 D6:1 r:1', -12)
    s.line('fl', 20, won); s.line('gl', 20, 'D6:4 | D6:4 | B5:4 | E6:4 | D6:4 | B5:4 | C#6:4 | D6:3 r:1'); march(20, A); s.pad(20, A, ('v2',), (69,)); s.pad(20, A, ('hn',), (58,)); s.drum(20, 8, 'X..x..x.', 'D2')
    # It stops. What there was before: a clarinet, and two fingers on the strings.
    s.say('vc cb va', 28, 'pizz.'); s.say('vc cb va', 28, 'p'); s.say('cl', 28, 'mp'); s.line('cl', 28, before); s.bass(28, B, ('cb',), [0], 40); s.run(28, B, 'va', ['_', 2, '_', 3], step=1, low=50, art='.'); s.run(28, B, 'vc', [0, '_', 2, '_'], step=1, low=45, art='.')
    # The violins remember it too.
    s.say('vc cb va v2', 36, 'arco'); s.say(STRINGS + ' hn hp', 36, 'mf'); s.line('v1', 36, before, 12); s.line('vc', 36, before, -12); s.pad(36, B, ('v2', 'va'), (69, 62)); s.pad(36, B, ('hn',), (55,)); s.bass(36, B, ('cb',)); s.run(36, B, 'hp', WAVE, low=43)
    # A die is thrown. Nobody knows what it will show.
    s.say(STRINGS + ' ti', 44, 'p'); s.say(STRINGS + ' ti', 45, 'cresc'); s.say(STRINGS + ' ti', 47, 'f'); s.pad(44, 'Em Em A7 A7', ('v2', 'va', 'vc'), (64, 57, 50), 't'); s.bass(44, 'Em Em A7 A7', ('cb',)); s.drum(44, 4, 'x.x.x.x.', 'A2')
    # The fanfare again, and its last chord is not the one it promised.
    s.say(STRINGS + ' fl ob tp hn bn ti', 48, 'f'); part = won.rsplit('|', 1)[0] + '| B5:3 r:1'
    s.line('v1', 48, part); s.line('fl', 48, part); s.line('tp', 48, part, -12); s.line('ob', 48, part, -12); march(48, 'D D G A D G A Bm'); s.pad(48, 'D D G A D G A Bm', ('v2',), (69,)); s.pad(48, 'D D G A D G A Bm', ('hn',), (55,)); s.drum(48, 7, 'X..x....', 'D2')
    # Lost! And the oboe and the clarinet cannot stop laughing about it.
    s.say('ob cl gl hp', 56, 'mf'); s.say('vc cb va', 56, 'pizz.'); s.say('vc cb va', 56, 'mf'); march(56, 'Bm G A D')
    s.line('ob', 56, 'F#5:.5 F#5:.5 D5:.5 F#5:.5 B5:1 r:1 | G5:.5 G5:.5 D5:.5 G5:.5 B5:1 r:1 | A5:.5 A5:.5 E5:.5 A5:.5 C#6:1 r:1 | D6:1 r:3')
    s.line('cl', 56, 'r:2 D5:.5 D5:.5 F#5:1 | r:2 B4:.5 B4:.5 D5:1 | r:2 C#5:.5 C#5:.5 E5:1 | F#5:1 r:3'); s.line('gl', 59, 'D6:1 r:3')
    # Another game is set out on the table.
    s.say('hp va vc', 60, 'pp'); s.say('vc cb va', 60, 'arco'); s.say('cl', 60, 'p'); s.line('cl', 60, 'B4:2 D5:2 | C#5:4 | E5:2 D5:2 | C#5:3 r:1'); s.run(60, 'Bm A Em A7', 'hp', ['_', 1, 2, 3], step=1, low=43); s.pad(60, 'Bm A Em A7', ('va', 'vc'), (60, 50))
    return looped(s, harp=0.1)


def contrary(looped):
    """An old quarrel in contrary motion: when the oboe goes up, the cello goes down, and both are perfectly happy. Then somebody asks for agreement, and every instrument says the same thing, on the same note, for a long while. A violin asks a question; the cello gives it back exactly, without meaning it. At the end they part again, one up and one down, and the last word is not agreed upon."""
    s = Score('Le Pays ou tout le monde est d accord', 104, 4, -1)
    A, B = 'F C Dm Bb F Gm C F', 'Dm Am Bb F Gm Dm C C'
    up = 'F4:1 G4:1 A4:1 Bb4:1 | C5:2 G4:2 | A4:1 Bb4:1 C5:1 D5:1 | D5:2 Bb4:2 | C5:1 D5:1 E5:1 F5:1 | G5:1.5 F5:.5 D5:2 | E5:1 D5:1 C5:1 Bb4:1 | A4:3 r:1'
    down = 'F3:1 E3:1 D3:1 C3:1 | C3:2 E3:2 | F3:1 E3:1 D3:1 C3:1 | Bb2:2 D3:2 | A3:1 G3:1 F3:1 D3:1 | Bb2:2 G3:2 | C3:1 D3:1 E3:1 G3:1 | F3:3 r:1'
    ask = 'A4:1.5 C5:.5 F5:2 | E5:1.5 D5:.5 C5:2 | D5:1 E5:1 F5:1 A5:1 | G5:3 r:1'
    def light(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 40); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=55, art='.')
    # The soup is served: a spoon on the table, and two who have not started yet.
    s.say('hp', 0, 'p'); s.run(0, 'F C F C', 'hp', WAVE, low=45); s.say('cl', 0, 'mp'); s.line('cl', 0, 'r:2 F4:1 A4:1 | G4:3 r:1 | r:2 A4:1 C5:1 | Bb4:3 r:1')
    # The quarrel. One goes up, the other goes down, and it is the best hour of the day.
    s.say('cb va', 4, 'pizz.'); s.say('cb va', 4, 'mp'); light(4, A); s.say('ob vc', 4, 'mf'); s.line('ob', 4, up); s.line('vc', 4, down)
    # Louder, with the whole table: flute and violins up, bassoon and cellos down.
    s.say('va cb', 12, 'arco'); s.say(STRINGS + ' fl ob bn hn', 12, 'f'); s.line('v1', 12, up, 12); s.line('fl', 12, up, 12); s.line('vc', 12, down); s.line('bn', 12, down); light(12, A); s.pad(12, A, ('v2',), (65,)); s.pad(12, A, ('hn',), (55,))
    # Toujours. From here everybody agrees, on the same note.
    nod = 'C5:1 C5:1 C5:2 | C5:1 C5:1 C5:2 | C5:1 C5:1 C5:1 C5:1 | C5:3 r:1 | C5:1 C5:1 C5:2 | C5:1 C5:1 C5:2 | C5:1 C5:1 C5:1 C5:1 | C5:4'
    s.say(STRINGS + ' cl hn gl', 20, 'mf'); s.line('v1', 20, nod); s.line('v2', 20, nod); s.line('va', 20, nod); s.line('cl', 20, nod); s.line('vc', 20, nod, -24); s.line('cb', 20, nod, -36)
    s.line('gl', 20, 'C6:1 r:3 | r:4 | r:4 | C6:1 r:3 | C6:1 r:3 | r:4 | r:4 | C6:4')
    # Each in turn says what the one before said, a bar late.
    s.say('vc cb va', 28, 'pizz.'); s.say('vc cb va', 28, 'p'); s.bass(28, 'F C F C F C F C', ('cb',), [0], 40); s.run(28, 'F C F C F C F C', 'va', ['_', 1, '_', 2], step=1, low=55, art='.')
    bit = 'A4:.5 A4:.5 C5:1 A4:2'
    for k, (who, shift) in enumerate((('ob', 0), ('fl', 0), ('cl', 0), ('bn', -24), ('ob', 0), ('fl', 0), ('cl', 0), ('bn', -24))): s.say(who, 28 + k, 'mp'); s.line(who, 28 + k, bit, shift)
    # "Do you still love me?" A violin alone. The cello gives it back, note for note.
    s.say('v1 v2 va cb', 36, 'arco'); s.say('v2 va cb', 36, 'pp'); s.pad(36, 'F C Dm C', ('v2', 'va'), (65, 57)); s.bass(36, 'F C Dm C', ('cb',)); s.say('vs', 36, 'mp'); s.line('vs', 36, ask)
    s.say('cs', 40, 'pp'); s.line('cs', 40, ask, -24); s.pad(40, 'F C Dm C', ('v2', 'va'), (65, 57)); s.bass(40, 'F C Dm C', ('cb',))
    # Somebody puts a spoon down.
    s.say(STRINGS + ' ti', 44, 'p'); s.say(STRINGS + ' ti', 45, 'cresc'); s.say(STRINGS + ' ti', 47, 'f'); s.pad(44, 'Gm Gm C7 C7', ('v2', 'va', 'vc'), (65, 57, 50), 't'); s.bass(44, 'Gm Gm C7 C7', ('cb',)); s.drum(44, 4, 'x.x.x.x.', 'C3')
    # "No." They part again, and the whole orchestra takes sides.
    s.say(STRINGS + ' fl ob tp hn bn tb ti', 48, 'f'); s.line('v1', 48, up, 12); s.line('fl', 48, up, 12); s.line('tp', 48, up); s.line('vc', 48, down); s.line('bn', 48, down); s.line('tb', 48, down); light(48, A); s.pad(48, A, ('v2',), (69,)); s.pad(48, A, ('hn',), (55,)); s.drum(48, 7, 'X...x...', 'F2')
    # The other eight bars of the quarrel, about cherries this time.
    s.say('ob vc', 56, 'mf'); s.say('vc cb va', 56, 'pizz.'); s.say('cb va', 56, 'mf'); s.bass(56, B, ('cb',), [0, 2], 40); s.run(56, B, 'va', ['_', 2, '_', 3], step=1, low=53, art='.')
    s.line('ob', 56, 'D5:1 E5:1 F5:2 | E5:1 C5:1 A4:2 | Bb4:1 C5:1 D5:1 F5:1 | A5:2 F5:2 | G5:1 F5:1 D5:1 Bb4:1 | A4:2 D5:2 | E5:1.5 D5:.5 C5:1 E5:1 | G5:3 r:1')
    s.line('vc', 56, 'D3:1 C3:1 Bb2:2 | C3:1 E3:1 A3:2 | D3:1 C3:1 Bb2:1 A2:1 | F2:2 A2:2 | Bb2:1 C3:1 D3:1 G3:1 | F3:2 D3:2 | C3:1.5 D3:.5 E3:1 C3:1 | C3:3 r:1')
    s.say('hp', 62, 'p'); s.run(62, 'C C', 'hp', WAVE, low=43)
    return looped(s, harp=0.1)


def unbroken(looped):
    """A father's lullaby played on tiptoe. Every phrase stops one note short of home, so that nothing is finished and nothing breaks. The orchestra pushes harder and harder at it. Then everything holds its breath, one small bell cracks, and for the only time the tune comes home."""
    s = Score('Le Pays ou rien ne casse', 84, 3, 1)
    A, B = 'G Em C D G Bm C D', 'Em C G D Em C Am D'
    tune = 'B4:2 D5:1 | E5:2 B4:1 | C5:1 E5:1 G5:1 | F#5:2 r:1 | B4:1 D5:1 G5:1 | F#5:1.5 E5:.5 D5:1 | E5:1 D5:1 C5:1 | D5:2 r:1'
    song = 'G5:1.5 F#5:.5 E5:1 | C5:2 E5:1 | D5:1 G5:1 B5:1 | A5:3 | G5:1 F#5:1 E5:1 | G5:2 C5:1 | E5:1 C5:1 A4:1 | F#5:2 r:1'
    def tiptoe(bar, chords): s.bass(bar, chords, ('cb',), [0], 40); s.run(bar, chords, 'vc', [0, '_', '_'], step=1, low=43); s.run(bar, chords, 'va', ['_', 2, 2], step=1, low=52, art='.')
    # The house, very early. Do not wake anyone, do not knock anything over.
    s.say('vc cb va', 0, 'pizz.'); s.say('vc cb va gl hp', 0, 'pp'); tiptoe(0, 'G Em C D'); s.run(0, 'G Em C D', 'hp', FLOW[:6], low=43); s.line('gl', 0, 'r:3 | r:1 D6:1 r:1 | r:3 | r:1 A5:1 r:1')
    # The clarinet sings it, and stops before the end.
    s.say('cl', 4, 'mp'); s.line('cl', 4, tune); tiptoe(4, A); s.say('hp', 4, 'p'); s.run(4, A, 'hp', FLOW[:6], low=43)
    # A violin, then. It wants to know what it is like outside.
    s.say('vs', 12, 'mf'); s.line('vs', 12, song); tiptoe(12, B); s.run(12, B, 'hp', WAVE[:6], low=43)
    # It pushes. Nothing gives. A small bell, and nothing gives.
    s.say('v1 v2 va vc cb hn', 20, 'arco'); s.say('v1 v2 va vc cb hn', 20, 'mp'); s.say('v1 v2 va vc cb hn', 20, 'cresc'); s.pad(20, 'C D C', ('v1', 'v2', 'va', 'hn'), (77, 70, 62, 57)); s.bass(20, 'C D C'); s.say('ti', 22, 'p'); s.say('ti', 22, 'cresc'); s.drum(22, 1, 'xxxxxx', 'D3')
    s.say('gl', 23, 'p'); s.line('gl', 23, 'r:1 D7:1 r:1')
    # Harder, everybody.
    s.say('v1 v2 va vc cb fl vc hn hp ti', 24, 'f'); s.line('v1', 24, tune, 12); s.line('fl', 24, tune, 12); s.line('hn', 24, tune, -12); s.pad(24, A, ('v2', 'va'), (69, 62)); s.pad(24, A, ('vc',), (52,)); s.bass(24, A); s.run(24, A, 'hp', WAVE[:6], low=43); s.drum(24, 8, 'X..', 'G2')
    s.say('ob tp', 32, 'f'); s.line('v1', 32, song, 12); s.line('ob', 32, song); s.line('tp', 32, song); s.line('hn', 32, song, -12); s.pad(32, B, ('v2', 'va'), (69, 62)); s.pad(32, B, ('vc',), (52,)); s.bass(32, B); s.run(32, B, 'hp', WAVE[:6], low=43); s.drum(32, 7, 'X.x', 'D3'); s.say('v1 v2 va vc cb hn ob tp ti', 38, 'dim')
    # Silence. One crack.
    s.say('gl', 40, 'mf'); s.line('gl', 40, 'r:2 E7:.5 B6:.5')
    s.say('cs', 40, 'pp'); s.line('cs', 41, 'r:2 B2:1')
    # And now it comes home.
    s.say('cl vs', 42, 'mp'); s.line('cl', 42, 'B4:2 D5:1 | E5:2 B4:1 | C5:1 E5:1 A4:1 | G4:3'); s.line('vs', 42, 'r:3 | r:3 | E5:1 C5:1 F#5:1 | G5:3')
    s.say('v1 v2 va vc cb', 42, 'arco'); s.say('v1 v2 va vc cb hp', 42, 'pp'); s.pad(42, 'G Em Am,D G', ('v1', 'v2', 'va'), (71, 64, 57)); s.bass(42, 'G Em Am,D G', ('cb', 'vc'), None, 43); s.run(42, 'G Em Am,D G', 'hp', FLOW[:6], low=43)
    # The bits are picked up and kept.
    s.pad(46, 'C G C G', ('v1', 'v2', 'va'), (72, 64, 57)); s.bass(46, 'C G C G', ('cb', 'vc'), None, 43); s.run(46, 'C G C G', 'hp', FLOW[:6], low=43)
    s.say('gl', 46, 'p'); s.line('gl', 46, 'r:1 G6:1 E6:1 | r:1 D6:1 B5:1 | r:1 E6:1 C6:1 | G6:3')
    return looped(s, harp=0.08)


def threshold(looped):
    """A house with every window open. The tune is all daylight and never comes to rest: each phrase stops on the threshold. Then three knocks, and the only door that matters shuts, gently, behind somebody who has come in."""
    s = Score('Le Pays grand ouvert', 92, 4, 2)
    A, B = 'D Bm G A D F#m G A', 'Bm G D A Bm G Em A'
    tune = 'F#5:1.5 E5:.5 D5:1 A4:1 | B4:2 D5:1 F#5:1 | G5:1.5 F#5:.5 E5:1 D5:1 | E5:3 r:1 | F#5:1.5 E5:.5 D5:1 F#5:1 | A5:2 F#5:1 C#5:1 | D5:1 E5:1 G5:1 B5:1 | A5:3 r:1'
    song = 'B5:2 F#5:2 | G5:1 A5:1 B5:2 | A5:2 F#5:1 D5:1 | E5:4 | D5:1 F#5:1 B5:2 | D6:1.5 B5:.5 G5:2 | E5:1 G5:1 B5:1 G5:1 | A5:3 r:1'
    def air(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 40); s.run(bar, chords, 'vc', [0, '_', 2, '_'], step=1, low=43); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=52, art='.')
    # Morning, everything ajar. Curtains.
    s.say('vc cb va', 0, 'pizz.'); s.say('vc cb va gl hp', 0, 'p'); air(0, 'D G D A'); s.run(0, 'D G D A', 'hp', FLOW, low=43); s.line('gl', 0, 'r:4 | r:2 D6:1 r:1 | r:4 | r:2 A5:1 r:1')
    # The flute takes it out of doors.
    s.say('fl', 4, 'mp'); s.line('fl', 4, tune); air(4, A); s.say('hp', 4, 'p'); s.run(4, A, 'hp', FLOW, low=43)
    # A violin, further off, calling from the road.
    s.say('vs', 12, 'mf'); s.line('vs', 12, song); air(12, B); s.say('hn', 12, 'pp'); s.pad(12, B, ('hn',), (59,)); s.run(12, B, 'hp', WAVE, low=43)
    # The wind gets up.
    s.say('v1 v2 va vc cb hn', 20, 'arco'); s.say('v1 v2 va vc cb hn ti', 20, 'p'); s.say('v1 v2 va vc cb hn ti', 20, 'cresc'); s.pad(20, 'G Em C A', ('v2', 'va', 'hn'), (67, 60, 55)); s.bass(20, 'G Em C A', ('cb', 'vc'), None, 43); s.run(20, 'G Em C A', 'v1', [0, 1, 2, 3, 4, 3, 2, 1], low=64); s.drum(23, 1, 'xxxxxxxx', 'A2')
    # Every window at once.
    s.say('v1 v2 va vc cb fl vc hn hp ti', 24, 'f'); s.line('v1', 24, tune, 12); s.line('fl', 24, tune, 12); s.line('hn', 24, tune, -12); s.pad(24, A, ('v2', 'va'), (69, 62)); s.pad(24, A, ('vc',), (52,)); s.bass(24, A); s.run(24, A, 'hp', WAVE, low=43); s.drum(24, 8, 'X...x...', 'D3')
    s.say('ob tp', 32, 'f'); s.line('v1', 32, song); s.line('ob', 32, song); s.line('tp', 32, song, -12); s.line('hn', 32, song, -24); s.pad(32, B, ('v2', 'va'), (67, 62)); s.pad(32, B, ('vc',), (52,)); s.bass(32, B); s.run(32, B, 'hp', WAVE, low=43); s.drum(32, 7, 'X...x.x.', 'B2'); s.say('v1 v2 va vc cb hn ob tp ti', 38, 'dim')
    # Silence. Somebody knocks, three times.
    s.say('ti', 40, 'mp'); s.line('ti', 40, 'D3:.5 r:.5 D3:.5 r:.5 D3:.5 r:1.5')
    s.say('cs', 41, 'pp'); s.line('cs', 41, 'r:2 D3:2')
    # And is let in.
    s.say('cl vs', 42, 'mp'); s.line('cl', 42, 'F#5:1.5 E5:.5 D5:1 A4:1 | B4:2 D5:1 F#5:1'); s.line('vs', 42, 'r:4 | r:4 | G5:2 C#5:2 | D5:4')
    s.say('v1 v2 va vc cb', 42, 'arco'); s.say('v1 v2 va vc cb hp', 42, 'pp'); s.pad(42, 'D Bm G,A D', ('v1', 'v2', 'va'), (69, 62, 57)); s.bass(42, 'D Bm G,A D', ('cb', 'vc'), None, 43); s.run(42, 'D Bm G,A D', 'hp', FLOW, low=43)
    # The door stays shut, this once, and nobody minds.
    s.pad(46, 'G D G D', ('v1', 'v2', 'va'), (71, 66, 57)); s.bass(46, 'G D G D', ('cb', 'vc'), None, 43); s.run(46, 'G D G D', 'hp', FLOW, low=43)
    s.say('gl', 46, 'p'); s.line('gl', 46, 'r:2 B5:1 D6:1 | r:2 A5:1 F#5:1 | r:2 B5:1 G6:1 | D6:4')
    return looped(s, harp=0.08)


def chalk(looped):
    """A counting rhyme to which one instrument after another is added, and not one ever leaves: the orchestra cannot forget a part. Chalk taps all the way through. At the end it rains, they stop one by one, and the taps, for the first time, stop too."""
    s = Score('Le Pays ou rien ne s efface', 84, 4, 0)
    A, B = 'C Am F G C Am Dm G', 'Am Em F C Dm Am F G'
    tune = 'E5:1 G5:1 E5:1 C5:1 | E5:1.5 D5:.5 C5:2 | F5:1 A5:1 F5:1 C5:1 | D5:3 r:1 | E5:1 G5:1 E5:1 C5:1 | C6:1.5 B5:.5 A5:2 | F5:1 E5:1 D5:1 F5:1 | D5:3 r:1'
    song = 'A5:2 C6:1 B5:1 | G5:2 E5:2 | F5:1 G5:1 A5:2 | G5:3 r:1 | F5:2 A5:1 D6:1 | C6:2 E5:2 | F5:1 A5:1 C6:1 A5:1 | B5:3 r:1'
    def taps(bar, bars): s.line('gl', bar, ' | '.join(['E6:.5 r:1.5 G6:.5 r:1.5'] * bars))
    def floor(bar, chords): s.bass(bar, chords, ('cb',), [0, 2], 40); s.run(bar, chords, 'va', ['_', 2, '_', 3], step=1, low=52, art='.')
    # The chalk, alone.
    s.say('gl', 0, 'p'); taps(0, 40)
    # A clarinet with the rhyme.
    s.say('vc cb va', 4, 'pizz.'); s.say('vc cb va cl hp', 4, 'mp'); s.line('cl', 4, tune); floor(4, A); s.run(4, A, 'vc', [0, '_', 2, '_'], step=1, low=43)
    # A cello under it. The clarinet does not stop.
    s.say('cs', 12, 'mf'); s.line('cs', 12, tune, -24); s.line('cl', 12, tune, -12); floor(12, A); s.run(12, A, 'hp', FLOW, low=43)
    # Violins with a second air, over the first, which goes on.
    s.say('v1 v2 va vc cb', 20, 'arco'); s.say('v1 v2 va vc cb', 20, 'mp'); s.line('v1', 20, song); s.line('cl', 20, song, -12); s.line('cs', 20, song, -24); s.pad(20, B, ('v2', 'va'), (67, 60)); s.bass(20, B, ('cb', 'vc'), None, 43); s.run(20, B, 'hp', WAVE, low=43)
    # Flute and horn: everything at once, written over everything.
    s.say('v1 v2 va vc cb fl hn cl cs hp ti', 28, 'f'); s.line('v1', 28, tune); s.line('fl', 28, tune, 12); s.line('hn', 28, tune, -12); s.line('cl', 28, song, -12); s.line('cs', 28, song, -24); s.pad(28, A, ('v2', 'va'), (69, 62)); s.pad(28, A, ('vc',), (52,)); s.bass(28, A); s.run(28, A, 'hp', WAVE, low=43); s.drum(28, 8, 'X...x...', 'C3')
    s.say('ob tp', 36, 'f'); s.line('ob', 36, 'A5:2 C6:1 B5:1 | G5:2 E5:2 | F5:2 A5:2 | B5:3 r:1'); s.line('tp', 36, 'E5:4 | E5:4 | C5:4 | D5:3 r:1'); s.line('v1', 36, 'A5:2 C6:1 B5:1 | G5:2 E5:2 | F5:2 A5:2 | B5:3 r:1')
    s.pad(36, 'Am Em F G', ('v2', 'va', 'hn'), (67, 62, 55)); s.bass(36, 'Am Em F G', ('cb', 'vc'), None, 43); s.run(36, 'Am Em F G', 'hp', WAVE, low=43); s.drum(39, 1, 'xxxxxxxx', 'G2'); s.say('v1 v2 va vc cb hn ob tp ti', 38, 'dim')
    # Rain. One after another they are allowed to stop.
    s.say('hp v1 v2 va vc cb', 40, 'pp'); s.run(40, 'C F C F Am F G C', 'hp', FLOW, low=43)
    s.pad(40, 'C F', ('v1', 'v2', 'va'), (72, 67, 60)); s.pad(42, 'C F', ('v2', 'va'), (67, 60)); s.pad(44, 'Am F', ('va',), (60,)); s.bass(40, 'C F C F', ('cb', 'vc'), None, 43)
    s.say('gl', 40, 'pp'); taps(40, 4)
    # And somebody says a name, in three notes, and says it again.
    s.say('fl', 42, 'p'); s.line('fl', 42, 'r:4 | r:4 | G5:1.5 E5:.5 C5:2 | r:4 | G5:1.5 E5:.5 C5:2 | C5:4')
    return looped(s, harp=0.08)


REGIONS = dict(marsh=marsh, coast=coast, desert=desert, snow=snow, sylve=sylve, cinders=cinders, mists=mists, moor=moor, harvest=harvest, bones=bones, glow=glow, autumn=autumn, reef=reef, clock=clock, ink=ink, feast=feast, nearly=nearly, ball=ball, counting=counting, platform=platform, whisper=whisper, backwards=backwards, someday=someday, asking=asking, rematch=rematch, contrary=contrary, unbroken=unbroken, threshold=threshold, chalk=chalk)
