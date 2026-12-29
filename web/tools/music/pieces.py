"""La musique de Kavok World : partitions originales, ecrites pour le jeu.

Un seul air traverse tout, re la sol si re, « tiens, c'est pour toi ». Le chemin le chante en
majeur, les terres sombres au violoncelle ; a la Cour et contre Kovak il est joue a l'envers.
"""
from battles import BATTLES
from feasts import FEASTS
from lands import LANDS
from orders import ORDERS
from places import PLACES
from regions import REGIONS
from score import Score, STEP

STRINGS, WINDS = 'v1 v2 va vc cb', 'fl ob cl bn'
AIR = 'D5:2~ A5:1.5~ G5:.5 | B5:2~ D6:2 | C6:1.5~ B5:.5~ A5:1~ G5:1 | A5:3 r:1 | D5:2~ A5:1.5~ G5:.5 | B5:1~ D6:1~ E6:2 | F6:1.5~ E6:.5~ D6:1~ C6:1 | D6:3 r:1'
AIR_LOW = 'D4:2 A4:1.5 G4:.5 | B4:2 D5:2 | C5:1.5 B4:.5 A4:1 G4:1 | A4:3 r:1 | D4:2 A4:1.5 G4:.5 | B4:1 D5:1 E5:2 | F5:1.5 E5:.5 D5:1 C5:1 | D5:3 r:1'
AIR_CHORDS = 'Dm G/D C/E Am Dm G F,C Dm'
FLOW, WAVE = [0, 2, 3, 4, 5, 4, 3, 2], [0, 2, 4, 5, 6, 5, 4, 2]


def looped(s, extra=2, **more):
    """The first bars are written once more after the end: the loop is cut inside the music, never on a silence."""
    size, end = s.size, s.bars
    for part, notes in s.notes.items():
        s.notes[part] = notes + [(a + end * size, min(n, extra * size - a), p, art, False) for a, n, p, art, _ in notes if a < extra * size]
    for part, marks in s.marks.items(): s.marks[part] = marks + [(a + end * size, w) for a, w in marks if a < extra * size and w not in ('cresc', 'dim')]
    s.hits += [(at + end * s.beats, name, level) for at, name, level in s.hits if at < extra * s.beats]
    s.bars = end + extra
    return {'score': s, 'loop': (extra, end + extra), **more}


def title():
    s = Score('Kavok World', 76)
    s.say('hp hn', 0, 'mp'); s.say('vc va v2 cb', 0, 'p')
    s.run(0, 'Dm Dm G/D Dm', 'hp', FLOW, low=50); s.pad(0, 'Dm Dm G/D Dm'); s.bass(0, 'D5 D5 D5 D5'); s.line('hn', 2, 'D4:2~ A4:1.5~ G4:.5 | B4:4')
    s.say('ob', 4, 'mf'); s.line('ob', 4, AIR); s.run(4, AIR_CHORDS, 'hp', FLOW, low=48); s.pad(4, AIR_CHORDS); s.bass(8, 'Dm G F,C Dm')
    answer = 'F Bb Gm/Bb F/A F Gm C A'
    s.say('v1', 12, 'mf'); s.say('v2 va vc cb', 12, 'mp'); s.say('hp', 12, 'mf'); s.pad(12, answer); s.bass(12, answer); s.run(12, answer, 'hp', WAVE, low=48)
    s.line('v1', 12, 'A5:1.5~ G5:.5~ F5:1~ C5:1 | D5:2~ F5:2 | G5:1.5~ A5:.5~ Bb5:1~ G5:1 | A5:3 r:1 | C6:1.5~ Bb5:.5~ A5:1~ F5:1 | G5:2~ D5:2 | E5:1~ F5:1~ G5:1~ A5:1 | A5:3 r:1')
    s.line('hn', 12, 'C4:4 | D4:4 | D4:2 G4:2 | F4:4 | A4:4 | G4:4 | G4:2 C5:2 | A4:4')
    s.say('fl cl', 16, 'mp'); s.line('fl', 16, 'r:2 F6:1~ C6:1 | D6:3 r:1 | r:2 E6:1~ G6:1 | E6:3 r:1'); s.line('cl', 16, 'F4:4 | Bb4:4 | C5:4 | C#5:4')
    s.say(STRINGS + ' hn', 18, 'cresc'); s.say('ti', 19, 'p'); s.note('ti', 76, 4, 'A2', 't'); s.say('ti', 19.25, 'cresc')
    s.say(STRINGS + ' hn ti hp tp tb tu so al te ba fl ob', 20, 'f')
    s.line('v1', 20, AIR); s.line('v2', 20, AIR, -12); s.line('hn', 20, AIR_LOW); s.line('fl', 20, AIR); s.line('ob', 20, AIR)
    s.pad(20, AIR_CHORDS, ('so', 'al', 'te', 'ba'), (74, 67, 62, 50)); s.pad(20, AIR_CHORDS, ('tp', 'tb'), (69, 57), '-'); s.bass(20, AIR_CHORDS, ('cb', 'tu'), around=38)
    s.run(20, AIR_CHORDS, 'vc', [0, 2, 3, 2], low=38, art='.'); s.run(20, AIR_CHORDS, 'va', [2, 3, 4, 3], low=50, art='.'); s.run(20, AIR_CHORDS, 'hp', [0, 2, 4, 6, 7, 6, 4, 2], low=44)
    s.drum(20, 4, 'X..x....', 'D3'); s.drum(24, 3, 'X..x..x.', 'D3'); s.note('ti', 108, 2, 'D3', '!')
    s.say('hp cl', 28, 'mp'); s.say('v2 va vc cb gl', 28, 'p'); s.run(28, 'Bb C Dm Dm', 'hp', FLOW, low=46); s.pad(28, 'Bb C Dm Dm'); s.bass(28, 'Bb C D5 D5')
    s.line('cl', 28, 'D5:2~ C5:1~ Bb4:1 | G4:2~ C5:2 | A4:4'); s.line('gl', 30, 'D6:1 A6:1 G6:1 B6:1 | D7:4')
    return looped(s)


def village():
    s = Score('Une lampe a la fenetre', 96, 3, 1)
    A, B = 'G D/F# Em C G/B Am D D G D/F# Em C G/D D7 G G', 'Em Bm C G Am Em D D Em Bm C G/B Am D G G'
    tune = 'D5:1~ G5:1.5~ F#5:.5 | A5:2~ D5:1 | B5:1~ A5:1~ G5:1 | E5:3 | D5:1~ G5:1~ B5:1 | C6:1.5~ B5:.5~ A5:1 | A5:3~ | F#5:2 r:1 | D5:1~ G5:1.5~ F#5:.5 | A5:2~ D6:1 | B5:1~ A5:1~ G5:1 | C6:2~ B5:.5~ A5:.5 | B5:1.5~ A5:.5~ G5:1 | A5:1~ F#5:1~ D5:1 | G5:3 | r:3'
    other = 'G5:1~ E5:1~ B5:1 | B5:1.5~ A5:.5~ F#5:1 | G5:1~ E5:1~ C5:1 | D5:3 | C5:1~ E5:1~ A5:1 | G5:1.5~ F#5:.5~ E5:1 | F#5:3~ | A5:2 r:1 | G5:1~ B5:1~ E6:1 | D6:1.5~ C6:.5~ B5:1 | C6:1~ G5:1~ E5:1 | D5:1~ G5:1~ B5:1 | C6:1~ A5:1~ E5:1 | D5:1~ F#5:1~ A5:1 | G5:3 | r:3'
    s.say('hp fl', 0, 'mf'); s.say('va vc', 0, 'p')
    for bar, chords in ((0, A), (16, A), (32, B), (48, A)): s.run(bar, chords, 'hp', [0, 2, 3, 4, 3, 2], low=43)
    s.line('fl', 0, tune); s.pad(8, 'G D/F# Em C G/D D7 G G', ('va', 'vc'), (59, 50))
    s.say('cl', 16, 'mf'); s.say('cb vc va v2', 16, 'mp'); s.say('cb vc', 16, 'pizz.'); s.line('cl', 16, tune, -12)
    s.bass(16, A, ('cb',), [0], 40); s.bass(16, A, ('vc',), [0], 50); s.pad(16, A, ('v2', 'va'), (67, 60))
    s.line('fl', 24, 'r:3 | r:1 F#5:1~ A5:1 | G5:3 | E5:3 | D5:3 | C5:3 | B4:3 | r:1 D5:1. B4:1.')
    s.say('v1', 32, 'mf'); s.say('v2 va hn', 32, 'mp'); s.say('vc', 32, 'arco'); s.line('v1', 32, other); s.pad(32, B); s.bass(32, B, ('cb',), [0], 40)
    s.line('hn', 40, 'B3:3~ | D4:3 | C4:3~ | D4:3 | E4:3~ | D4:3 | D4:3 | r:3'); s.say('ob', 38, 'mp'); s.line('ob', 38, 'r:1 D5:1~ E5:1 | F#5:2 r:1')
    s.say('ob fl', 48, 'mf'); s.say('v1', 48, 'mp'); s.line('ob', 48, tune); s.pad(48, A); s.bass(48, A, ('cb',), [0], 40)
    s.line('v1', 48, 'B5:3~ | A5:3 | G5:3~ | G5:3 | G5:3~ | E5:3 | F#5:3~ | A5:3 | B5:3~ | A5:3 | G5:3~ | E5:3 | D5:3~ | F#5:3 | G5:3'); s.line('fl', 56, 'B5:1~ D6:2 | D6:2~ F#6:1 | E6:3 | G6:2~ E6:1 | D6:3~ | C6:3 | B5:3')
    s.say('gl', 62, 'p'); s.line('gl', 62, 'G5:1 B5:1 D6:1 | G6:2')
    return looped(s, 4, harp=0.045)


def road():
    s = Score('Le grand chemin', 108, 4, 2)
    A, B, C = 'D C G/B D D C G A', 'Bm G D A Bm G Em A', 'G D/F# Em D G D/F# Em A'
    tune = 'D4:1 A4:2~ G4:1 | E4:1 G4:3 | B4:1.5~ A4:.5~ G4:1~ D4:1 | F#4:3 r:1 | D4:1 A4:2~ B4:1 | C5:2~ G4:1~ E4:1 | G4:1~ B4:1~ D5:1~ B4:1 | A4:3 r:1'
    wide = 'F#5:1.5~ E5:.5~ D5:1~ B4:1 | D5:2~ G5:2 | F#5:1.5~ G5:.5~ A5:1~ F#5:1 | E5:3 r:1 | F#5:1.5~ E5:.5~ D5:1~ F#5:1 | B5:2~ G5:2 | G5:1~ F#5:1~ E5:1~ B4:1 | C#5:2~ E5:1 r:1'
    air = 'D5:2~ A5:1.5~ G5:.5 | F#5:2~ A5:2 | G5:1.5~ F#5:.5~ E5:1~ B4:1 | D5:3 r:1 | D5:2~ A5:1.5~ G5:.5 | A5:1~ D6:1~ F#5:2 | G5:1~ B5:1~ G5:1~ E5:1 | E5:3 r:1'
    def walk(bar, chords):
        s.run(bar, chords, 'va', [0, 2, 1, 2], low=52, art='.'); s.run(bar, chords, 'v2', [2, 3, 2, 3], low=55, art='.'); s.bass(bar, chords, ('vc',), [0, 1.5, 2, 3], 45, '.'); s.bass(bar, chords, ('cb',), [0, 2], 38)
    s.say('v2 va vc cb', 0, 'mp'); walk(0, 'D5 D5 C/D D5'); s.say('fl', 2, 'mf'); s.line('fl', 2, 'r:2 E6:.5. G6:.5. E6:1 | D6:3 r:1')
    s.say('hn', 4, 'mf'); s.line('hn', 4, tune); walk(4, A)
    s.say('hn tp', 12, 'mf'); s.say('fl ob hp', 12, 'mf'); s.line('hn', 12, tune); s.line('tp', 12, tune); walk(12, A); s.line('fl', 13, 'r:2 E6:.5. D6:.5. C6:1 | r:4 | r:1 A5:.5. B5:.5. C#6:.5. D6:.5. E6:1 | r:4 | r:2 G6:.5. E6:.5. C6:1 | r:4 | r:1 C#6:.5. D6:.5. E6:2')
    s.say(STRINGS, 20, 'mf'); s.say('hp', 20, 'mf'); s.line('v1', 20, wide); s.pad(20, B); s.bass(20, B, ('cb',), [0, 2], 38); s.run(20, B, 'hp', WAVE, low=47); s.line('hn', 24, 'D4:4 | D4:4 | E4:2 G4:2 | E4:3 r:1')
    s.say('ob cl v2 va vc cb', 28, 'mp'); s.say('ob', 28, 'mf'); s.line('ob', 28, air); s.pad(28, C); s.bass(28, C); s.run(28, C, 'hp', FLOW, low=50); s.line('cl', 32, 'B4:4 | A4:4 | G4:2~ B4:2 | C#5:3 r:1'); s.say(STRINGS, 34, 'cresc'); s.line('v1', 34, 'B5:4~ | C#6:3 r:1'); s.say('ti', 35, 'mp'); s.note('ti', 140, 4, 'A2', 't')
    s.say(STRINGS + ' hn tp tb fl ti', 36, 'f'); s.line('v1', 36, tune, 12); s.line('hn', 36, tune); s.line('tp', 36, tune); s.line('fl', 36, tune, 24); walk(36, A); s.pad(36, A, ('tb',), (57,), '-'); s.drum(36, 8, 'X..xx...', 'D3')
    s.line('v1', 44, wide, 12); s.line('hn', 44, wide, -12); s.pad(44, B); s.pad(44, B, ('tb',), (57,)); s.bass(44, B, ('cb',), [0, 2], 38); s.run(44, B, 'hp', WAVE, low=47); s.drum(44, 7, 'X...x...', 'D3')
    s.say(STRINGS, 50, 'dim')
    return looped(s)


def wild():
    s = Score('Terres sans feu', 66, 4, -1)
    A, B = 'Dm Bb Gm A Dm F Eb Dm', 'Gm Dm Eb Bb Cm Gm A A'
    tune = 'D3:3~ E3:1 | F3:2~ D3:2 | Bb3:2~ A3:1~ G3:1 | A3:4 | D4:2~ A3:1.5~ G3:.5 | A3:1~ C4:1~ F4:2 | G4:1.5~ F4:.5~ Eb4:2 | D4:3 r:1'
    s.say('cb te ba', 0, 'mp'); s.say('va', 0, 'p'); s.bass(0, 'D5 D5 D5 D5', ('cb',)); s.line('ba', 1, 'D3:4~ | Eb3:4~ | D3:4'); s.line('te', 1, 'A3:4~ | G3:4~ | A3:4'); s.line('va', 0, 'D4:4 | D4:4 | Eb4:4 | D4:4', art='t'); s.say('hp', 0, 'mp'); s.line('hp', 0, 'D3:1 A3:1 D4:1 r:1 | r:4 | Eb3:1 Bb3:1 G4:1 r:1 | r:4')
    s.say('vc', 4, 'mf'); s.say('va v2', 4, 'p'); s.line('vc', 4, tune); s.pad(4, A, ('v2', 'va'), (65, 58)); s.bass(4, A)
    s.say('ob', 12, 'mf'); s.say('v2 va vc', 12, 'mp'); s.line('ob', 12, 'D5:2~ C5:1~ Bb4:1 | A4:3 r:1 | Bb4:1~ C5:1~ D5:1~ Eb5:1 | D5:3 r:1 | Eb5:1.5~ D5:.5~ C5:1~ G4:1 | Bb4:2~ D5:2 | C#5:2~ E5:1~ D5:1 | C#5:3 r:1')
    s.pad(12, B); s.bass(12, B); s.run(12, B, 'hp', [0, 2, 3, 4], step=1, low=43); s.line('hn', 16, 'G3:4 | D4:4 | E4:4~ | E4:4'); s.say('hn', 16, 'mp'); s.say(STRINGS + ' ti', 18, 'mp'); s.note('ti', 76, 4, 'A2', 't'); s.say('v2 va vc cb ti', 19, 'cresc')
    s.say(STRINGS + ' hn so al te ba tb ti', 20, 'mf'); s.line('v1', 20, tune, 24); s.line('hn', 20, tune); s.pad(20, A, ('so', 'al', 'te', 'ba'), (72, 65, 60, 48)); s.pad(20, A, ('v2', 'va', 'vc'), (65, 57, 50), 't'); s.bass(20, A, ('cb', 'tb'), around=43); s.drum(20, 8, 'x.......', 'D3')
    s.say('va cb te ba hp cl', 28, 'mp'); s.line('cl', 28, 'D5:2~ A4:1.5~ G4:.5 | Bb4:4 | A4:4~ | A4:3 r:1'); s.pad(28, 'Bb Gm A5 A5', ('va', 'te', 'ba'), (62, 57, 46)); s.bass(28, 'Bb Gm A5 A5'); s.run(28, 'Bb Gm A5 A5', 'hp', [0, 1, 2, '_'], step=1, low=45)
    return looped(s)


def heights():
    s = Score('Plus haut que les oiseaux', 72, 4, 0)
    A, B = 'F G/F Am Em F G C G', 'Dm Am Bb F Dm Am G G'
    tune = 'C5:1~ F5:1~ A5:2 | B5:3~ G5:1 | C6:2~ B5:1~ A5:1 | B5:3 r:1 | A5:1~ C6:1~ F6:2 | D6:2~ B5:2 | G5:1~ C6:1~ E6:2 | D6:3 r:1'
    s.say('hp gl', 0, 'mf'); s.say('v1 v2 va', 0, 'p'); s.run(0, 'F G/F F G/F', 'hp', WAVE, low=53); s.pad(0, 'F G/F F G/F', ('v1', 'v2', 'va'), (81, 72, 65)); s.line('gl', 0, 'r:2 C7:1 F6:1 | r:2 B6:2 | r:2 A6:1 C7:1 | r:2 B6:2')
    s.say('fl', 4, 'mf'); s.say('vc cb', 4, 'p'); s.line('fl', 4, tune); s.run(4, A, 'hp', WAVE, low=48); s.pad(4, A); s.bass(8, 'F G C G')
    s.say('v1 so', 12, 'mf'); s.say('al te v2 va vc cb', 12, 'mp'); s.line('v1', 12, tune); s.pad(12, A, ('so', 'al', 'te'), (76, 67, 60)); s.run(12, A, 'hp', WAVE, low=48); s.pad(12, A); s.bass(12, A); s.line('fl', 13, 'r:2 D6:.5~ E6:.5~ D6:1 | r:4 | r:2 E6:.5~ G6:.5~ E6:1 | r:4 | r:2 G6:.5~ F6:.5~ D6:1 | r:4 | r:2 G6:2')
    s.say('ob', 20, 'mf'); s.say('hn', 20, 'mp'); s.line('ob', 20, 'F5:1.5~ E5:.5~ D5:1~ A5:1 | C6:3~ B5:1 | Bb5:1.5~ A5:.5~ F5:1~ D5:1 | C5:1~ F5:1~ A5:2 | D6:1.5~ C6:.5~ A5:1~ F5:1 | E5:2~ C5:2 | D5:1~ G5:1~ B5:1~ D6:1 | D6:3 r:1'); s.pad(20, B); s.bass(20, B); s.run(20, B, 'hp', [0, 2, 3, 4, 5, 4, 3, 2], low=45); s.line('hn', 20, 'A3:4 | C4:4 | D4:4 | C4:4 | A3:2~ F4:2 | E4:4 | D4:4~ | G4:4')
    s.say(STRINGS + ' hn', 26, 'cresc'); s.line('v1', 26, 'B5:4 | D6:4', art='t'); s.say('ti', 27, 'p'); s.note('ti', 108, 4, 'G2', 't'); s.say('ti', 27.25, 'cresc')
    s.say(STRINGS + ' hn tp tb ti so al te ba hp fl', 28, 'f'); s.line('v1', 28, tune); s.line('v2', 28, tune, -12); s.line('fl', 28, tune); s.line('hn', 28, tune, -12); s.pad(28, A, ('so', 'al', 'te', 'ba'), (76, 67, 60, 48)); s.pad(28, A, ('va', 'vc'), (60, 52)); s.bass(28, A, ('cb', 'tb'), around=41); s.run(28, A, 'hp', WAVE, low=48); s.drum(28, 7, 'X.......', 'G2'); s.say(STRINGS + ' hn so al te ba', 34, 'dim')
    return looped(s)


def odd():
    s = Score('Le pays a l\'envers', 116, 4, -2)
    A, B = 'Gm D7/F# Gm Cm Gm D7/F# Gm D7', 'Bb F/A Gm Eb Bb F Eb D7'
    tune = 'G4:.5. A4:.5. Bb4:.5. D5:.5. G5:1- F#5:1. | A5:.5. F#5:.5. D5:1 C5:.5. A4:.5. D4:1. | G4:.5. Bb4:.5. D5:.5. Bb4:.5. G5:1.5 D5:.5. | Eb5:.5. D5:.5. C5:1 G4:1. r:1 | Bb4:1. D5:.5. G5:.5. Bb5:1 A5:1. | F#5:.5. A5:.5. C6:1 A5:1. F#5:1. | G5:.5. F#5:.5. G5:.5. D5:.5. Bb4:1. G4:1. | D5:1! r:3'
    song = 'F5:1 D5:.5. F5:.5. Bb5:2 | A5:1 F5:.5. A5:.5. C6:2 | Bb5:1 G5:.5. A5:.5. Bb5:1 D6:1 | G5:3 r:1 | F5:1 D5:.5. F5:.5. Bb5:1 D6:1 | C6:1.5~ Bb5:.5~ A5:1~ F5:1 | G5:1~ Bb5:1~ A5:1~ G5:1 | F#5:2~ A5:1 r:1'
    def step(bar, chords):
        s.bass(bar, chords, ('cb',), [0, 2], 38); s.bass(bar, chords, ('vc',), [0, 2], 50); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52); s.run(bar, chords, 'v2', ['_', 3, '_', 4], low=55)
    s.say('v1 v2 va vc cb', 0, 'pizz.'); s.say('v2 va', 0, 'mp'); s.say('vc cb', 0, 'mf'); step(0, 'Gm Gm')
    s.say('cl', 2, 'mf'); s.line('cl', 2, tune); step(2, A)
    s.say('bn fl', 10, 'mf'); s.line('bn', 10, tune, -12); step(10, A); s.line('fl', 11, 'r:2 D6:.5. F#6:.5. A6:1. | r:4 | r:2 C6:.5. Eb6:.5. G6:1. | r:4 | r:2 A6:.5. F#6:.5. D6:1. | r:4 | r:1 D6:.5. Eb6:.5. F#6:.5. A6:.5. D6:1.'); s.say('gl', 10, 'mp'); s.line('gl', 10, 'G6:1 r:3 | r:4 | G6:1 r:3 | r:4 | Bb6:1 r:3 | r:4 | G6:1 r:3')
    s.say('ob hn hp', 18, 'mf'); s.line('ob', 18, song); step(18, B); s.run(18, B, 'hp', FLOW, low=46); s.line('hn', 18, 'D4:4 | C4:4 | D4:4 | Eb4:4 | D4:4 | C4:4 | Bb3:4 | A3:3 r:1')
    s.say('v1', 26, 'mf'); s.line('v1', 26, tune); s.line('cl', 26, tune); step(26, A); s.line('bn', 26, 'G2:1. r:1 D3:1. r:1 | F#2:1. r:1 D3:1. r:1 | G2:1. r:1 D3:1. r:1 | C3:1. r:1 G2:1. r:1 | G2:1. r:1 D3:1. r:1 | F#2:1. r:1 D3:1. r:1 | G2:1. r:1 D3:1. r:1 | D3:1! r:3')
    s.say('v1', 34, 'arco'); s.line('v1', 34, song); s.line('fl', 34, song, 12); step(34, B); s.pad(34, B, ('hn',), (60,)); s.run(34, B, 'hp', FLOW, low=46)
    s.say('tp', 42, 'mp'); s.line('cl', 42, tune); s.line('ob', 42, tune); s.line('fl', 42, tune, 12); step(42, A); s.line('tp', 43, 'r:3 A4:.5. A4:.5. | Bb4:1. r:3 | r:3 G4:.5. G4:.5. | D5:1. r:3 | r:3 A4:.5. A4:.5. | G4:1. r:3 | D5:1! r:3'); s.line('gl', 42, 'G6:1 r:3 | D7:1 r:3 | G6:1 r:3 | C7:1 r:3 | Bb6:1 r:3 | D7:1 r:3 | G6:1 r:3 | D7:1')
    return looped(s)


def depths():
    """Going down with a lantern: plucked basses that feel for the next step, drops, wood that knocks somewhere below. A bassoon says it is not afraid. Twice something falls, and everybody listens."""
    s = Score('Sous les pierres', 96, 4, -1); A, B = 'Dm Dm Eb Dm Gm Dm Eb A', 'Bb Gm Eb Dm Bb Cm A A'
    tune = 'D3:1.5 F3:.5 A3:1 G#3:1 | A3:3 r:1 | G3:1.5 Eb3:.5 Bb3:1 A3:1 | F3:3 r:1 | Bb3:1.5 A3:.5 G3:1 D3:1 | F3:1.5 E3:.5 D3:2 | Eb3:1 G3:1 Bb3:1 Db4:1 | C#4:2.5 r:1.5'
    song = 'D4:2~ F4:1~ Bb4:1 | A4:1.5~ G4:.5~ D4:2 | G4:2~ Bb4:1~ Eb5:1 | D5:4 | F5:1.5~ D5:.5~ Bb4:2 | Eb5:1.5~ C5:.5~ G4:2 | E4:1~ G4:1~ C#5:2 | E5:3 r:1'
    def feel(bar, chords, loud=0.35, knock=True):
        n = len(chords.split()); s.run(bar, chords, 'vc', [0, '_', '_', 2, '_', '_', 1, '_'], low=43, art='.'); s.bass(bar, chords, ('cb',), [0, 3], 38, '.'); s.hit('tk', bar, n, '......x.|....|...x....|....', loud * 0.6)
        if knock: s.hit('ll', bar, n, 'x..x....|x.....x.', loud); s.hit('lh', bar, n, '........|..x..x..', loud * 0.7)
    s.say('vc cb', 0, 'pizz.'); s.say('vc cb', 0, 'mf'); feel(0, 'Dm Dm Eb Dm', knock=False); s.say('bn', 4, 'mf'); s.line('bn', 4, tune); feel(4, A)
    s.say('cl', 12, 'mf'); s.say('va', 12, 'p'); s.line('cl', 12, song); feel(12, B); s.pad(12, B, ('va',), (62,), 't'); s.say('hp', 13, 'mp'); s.line('hp', 13, 'r:3 G5:.5 D5:.5 | r:4 | r:3 A5:.5 F5:.5 | r:4 | r:3 G5:.5 Eb5:.5')
    s.hit('rb', 20, 1, 'x...', 0.6); s.hit('ll', 21, 1, '..x.o...', 0.3); s.say('vb', 20, 'mp'); s.line('vb', 21, 'r:2 Bb4:.5 A4:1.5'); s.say('cb', 22, 'p'); s.bass(22, 'D5 D5', ('cb',), [0], 38)
    s.say('bc eh', 24, 'mf'); s.voices(24, tune, ('bc', 0), ('eh', 12)); feel(24, A, 0.45); s.say('v1 v2', 24, 'p'); s.pad(24, A, ('v1', 'v2'), (77, 69), 't'); s.hit('bd', 24, 8, 'x.......', 0.3); s.say('tb', 28, 'mp'); s.pad(28, 'Gm Dm Eb A', ('tb',), (50,)); s.swell(32, 0.4, 'long')
    s.hit('rb', 32, 1, 'x...', 0.7); s.hit('lh', 33, 1, '..x.x.o.', 0.4); s.say('cb vc', 33, 'mf'); s.say('fl', 33, 'mp'); s.line('fl', 33, 'r:2 F5:.5 E5:1.5'); feel(34, 'Dm Eb', 0.3)
    return looped(s, kit=4)


def drive(s, bar, chords, low=38):
    """The engine of a fight: spiccato strings, never two beats the same."""
    s.run(bar, chords, 'vc', [0, 0, 2, 0, 0, 2, 0, 1], low=low, art='.'); s.run(bar, chords, 'va', [0, 2, 1, 2, 0, 2, 1, 2], low=low + 14, art='.'); s.bass(bar, chords, ('cb',), [0, 1.5, 3], 38, '.')


def battle():
    s = Score('Aux armes', 144, 4, -1)
    A, B = 'Dm Dm Bb C Dm Dm Gm A', 'F C Gm A Bb F Gm A'
    tune = 'D4:1.5! A4:1.5 G4:1 | F4:1 E4:1 D4:2 | D4:1.5! F4:1.5 Bb4:1 | C5:1.5 Bb4:.5 G4:1 E4:1 | D4:1.5! A4:1.5 D5:1 | F5:1 E5:1 D5:1 A4:1 | Bb4:1.5! A4:.5 G4:1 D5:1 | C#5:3 r:1'
    wide = 'A5:1.5~ G5:.5~ F5:1~ C5:1 | G5:1.5~ F5:.5~ E5:1~ C5:1 | D5:1~ G5:1~ Bb5:1~ D6:1 | C#6:3 r:1 | D6:1.5~ C6:.5~ Bb5:1~ F5:1 | C6:1.5~ Bb5:.5~ A5:1~ F5:1 | Bb5:1~ A5:1~ G5:1~ Bb5:1 | A5:3 r:1'
    s.say(STRINGS + ' ti', 0, 'f'); drive(s, 0, 'Dm Dm Dm A'); s.drum(0, 4, 'X..x..x.', 'D3'); s.say('hn', 2, 'mf'); s.line('hn', 2, 'D4:4 | E4:3 r:1'); s.run(2, 'Dm A', 'v2', [2, 3, 2, 3], low=57, art='.')
    for bar, more in ((4, 0), (12, 1), (36, 1)):
        s.say('hn tb', bar, 'f'); s.line('hn', bar, tune); drive(s, bar, A); s.run(bar, A, 'v2', [2, 3, 2, 4], low=57, art='.'); s.drum(bar, 8, 'X..xx.x.' if more else 'X..x....', 'D3')
        if more: s.say('tp tu', bar, 'f'); s.line('tp', bar, tune); s.pad(bar, A, ('tb',), (57,), '!'); s.bass(bar, A, ('tu',), [0, 3], 38, '!'); s.line('v1', bar, 'r:3 D6:.5. E6:.5. | F6:1! D6:1. A5:2 | r:3 F6:.5. D6:.5. | E6:1! C6:1. G5:2 | r:3 D6:.5. E6:.5. | F6:1! D6:1. A5:2 | r:3 Bb5:.5. D6:.5. | C#6:1! E6:1. A6:1! r:1')
    for bar in (20, 44):
        s.line('v1', bar, wide); s.line('v2', bar, wide, -12); drive(s, bar, B); s.pad(bar, B, ('hn', 'tb'), (62, 55), '-'); s.drum(bar, 8, 'X...x.x.', 'D3')
        if bar == 44: s.say('so al te ba', bar, 'f'); s.pad(bar, B, ('so', 'al', 'te', 'ba'), (77, 69, 62, 50)); s.line('tp', bar + 6, 'r:2 D5:1! D5:1! | C#5:2! E5:1! r:1')
    # The ground drops, then comes back.
    C = 'Dm Dm Eb Eb Gm Gm A A'
    s.say('v1 v2', 28, 'p'); s.say('va vc cb ti', 28, 'mp'); s.pad(28, C, ('v1', 'v2'), (77, 69), 't'); drive(s, 28, C); s.drum(28, 6, 'x.......', 'D3'); s.say('bn', 28, 'f'); s.line('bn', 28, 'D3:1.5 A3:1.5 G3:1 | F3:2 D3:2 | Eb3:1.5 Bb3:1.5 A3:1 | G3:2 Eb3:2 | G3:1.5 D4:1.5 C4:1 | Bb3:2 G3:2 | A3:4~ | A3:4'); s.say(STRINGS + ' ti', 32, 'cresc'); s.note('ti', 34 * 4, 8, 'A2', 't')
    s.say(STRINGS + ' ti', 36, 'f')
    s.hit('sn', 0, 28, 'X.xxX.x.X.xxX.xx', 0.32); s.hit('bd', 4, 24, 'X..xx...', 0.5); s.hit('cy', 12, 8, 'x...|....|....|....', 0.6)
    s.hit('lo', 28, 6, 'x..x..x.x...x.x.', 0.5); s.hit('st', 28, 6, '..x...xx', 0.35); s.swell(36, 0.9, 'long')
    s.hit('sn', 36, 16, 'X.xxX.xxX.x.X.xx', 0.45); s.hit('bd', 36, 16, 'X..xx.x.', 0.65); s.hit('cy', 36, 16, 'x...|....|....|....', 0.7)
    return looped(s, loud=-16.5)


def boss():
    s = Score('Celui qui garde', 132, 4, -3)
    A, B = 'Cm Ab Fm G Cm Db Cm G', 'Fm Cm Db Ab Fm Cm D7 G'
    tune = 'C4:2! G3:1 Ab3:1 | Eb4:2 C4:2 | F3:1.5 G3:.5 Ab3:1 C4:1 | B3:3 r:1 | C4:2! G4:1 F4:1 | F4:2 Db4:2 | Eb4:1 D4:1 C4:1 G3:1 | B3:3 r:1'
    high = 'G5:2~ Eb5:2 | C5:2~ Eb5:2 | F5:2~ Ab5:2 | G5:3 r:1 | G5:2~ C6:2 | Ab5:2~ F5:2 | G5:1~ F5:1~ Eb5:1~ C5:1 | D5:3 r:1'
    wide = 'C6:1.5~ Bb5:.5~ Ab5:1~ F5:1 | G5:2~ Eb5:2 | F5:1.5~ Ab5:.5~ Db6:2 | C6:3 r:1 | C6:1.5~ Bb5:.5~ Ab5:1~ C6:1 | Eb6:2~ C6:2 | D6:1~ C6:1~ A5:1~ F#5:1 | G5:3 r:1'
    s.say(STRINGS + ' ti ba te', 0, 'f'); drive(s, 0, 'Cm Cm Cm G', 36); s.drum(0, 4, 'X.....xx', 'C3'); s.line('ba', 0, 'C3:4! | Db3:4! | C3:4! | B2:3! r:1'); s.line('te', 0, 'G3:4! | F3:4! | G3:4! | G3:3! r:1')
    for bar in (4, 12, 36):
        s.say('tb hn', bar, 'f'); s.line('tb', bar, tune); s.line('hn', bar, tune); drive(s, bar, A, 36); s.run(bar, A, 'v2', [2, 3, 4, 3], low=55, art='.'); s.drum(bar, 8, 'X..x..xx', 'C3')
        if bar > 4: s.say('so al te ba tu tp', bar, 'f'); s.line('so', bar, high); s.pad(bar, A, ('al', 'te', 'ba'), (65, 58, 48)); s.line('v1', bar, high, 12); s.bass(bar, A, ('tu',), [0, 3], 36, '!')
        if bar == 36: s.line('tp', bar, high.replace('C6', 'C5'))
    for bar in (20, 44):
        s.say('v1', bar, 'f'); s.line('v1', bar, wide); s.line('v2', bar, wide, -12); drive(s, bar, B, 36); s.pad(bar, B, ('hn', 'tb'), (62, 53), '-'); s.drum(bar, 8, 'X...X...', 'C3'); s.say('so al te ba', bar, 'mf' if bar == 20 else 'f'); s.pad(bar, B, ('so', 'al', 'te', 'ba'), (75, 67, 60, 48))
    # Alone with it: choir and drum.
    C = 'Cm Db Cm G Ab Db G G'
    s.say('so al te ba', 28, 'mp'); s.say('ti vc va cb', 28, 'mf'); s.pad(28, C, ('so', 'al', 'te', 'ba'), (72, 65, 58, 48)); s.drum(28, 6, 'x...x.xx', 'C3'); s.run(28, C, 'vc', [0, '_', '_', 0], low=36, art='.'); s.bass(28, C); s.say('hn', 30, 'mf'); s.line('hn', 30, 'G4:1.5 Eb4:.5 C4:2 | D4:4 | C4:1 Eb4:1 Ab4:2 | F4:4 | D4:4~ | G4:4'); s.say('so al te ba ti cb', 32, 'cresc'); s.note('ti', 136, 8, 'G2', 't'); s.run(34, 'G G', 'va', [0, 1, 2, 1], low=50, art='.'); s.say('ti vc va cb', 36, 'f')
    s.hit('gg', 0, 1, 'x...', 0.6); s.hit('bd', 0, 28, 'X..x..x.', 0.6); s.hit('an', 4, 24, '....x...|....x.x.', 0.3); s.hit('ll', 12, 16, 'x.xx..x.', 0.45)
    s.hit('bd', 28, 6, 'X...x...', 0.6); s.hit('gg', 28, 6, 'o...|....', 0.4); s.hit('bw', 30, 1, 'x...', 0.5); s.swell(36, 0.9, 'long')
    s.hit('bd', 36, 16, 'X..xX.x.', 0.75); s.hit('sn', 36, 16, '....X.......X.xx', 0.55); s.hit('an', 36, 16, '....x...|....x.x.', 0.4); s.hit('cy', 36, 16, 'x...|....|....|....', 0.7)
    return looped(s, kit=1.1, loud=-16)


HOLLOW, HOLLOW_B = 'G/D Dm Bb A G/D Dm Eb A', 'Dm Gm C F Bb Eb A Dm'
BACK = 'D6:1~ B5:1~ G5:1 | A5:2~ D5:1 | F5:1~ D5:1~ Bb4:1 | C#5:3 | D6:1~ B5:1~ G5:1 | A5:1~ F5:1~ D5:1 | G5:1~ Eb5:1~ Bb4:1 | A4:3'
BACK_B = 'A5:2~ F5:1 | D5:2~ G5:1 | E5:2~ C5:1 | F5:3 | D5:1~ F5:1~ Bb5:1 | G5:2~ Eb5:1 | E5:1~ C#5:1~ A4:1 | D5:3'


def court():
    s = Score('La Cour de Kovak', 84, 3, -1)
    def waltz(bar, chords): s.bass(bar, chords, ('cb',), [0], 38); s.run(bar, chords, 'vc', [0, '_', '_'], step=1, low=45); s.run(bar, chords, 'va', ['_', 1, 1], step=1, low=53); s.run(bar, chords, 'v2', ['_', 2, 2], step=1, low=55)
    s.say('hp', 0, 'mf'); s.say('gl', 0, 'ff'); s.line('gl', 0, BACK, 12); s.run(0, HOLLOW, 'hp', [0, 2, 3], step=1, low=50)
    s.say('cl', 8, 'mf'); s.say('vc va v2 cb', 8, 'pizz.'); s.say('vc va v2 cb', 8, 'mp'); s.line('cl', 8, BACK); waltz(8, HOLLOW); s.run(8, HOLLOW, 'hp', [0, 2, 3], step=1, low=50)
    s.say('v1', 16, 'mf'); s.line('v1', 16, BACK_B); waltz(16, HOLLOW_B); s.say('hn', 16, 'mp'); s.pad(16, HOLLOW_B, ('hn',), (60,)); s.run(16, HOLLOW_B, 'hp', FLOW[:6], low=45)
    s.say('so al te ba', 24, 'mp'); s.line('gl', 24, BACK, 12); s.line('fl', 24, BACK); s.say('fl', 24, 'mp'); s.pad(24, HOLLOW, ('so', 'al', 'te', 'ba'), (74, 65, 57, 46)); waltz(24, HOLLOW)
    s.say(STRINGS, 32, 'mf'); s.say('v2 va', 32, 'arco'); s.line('v1', 32, BACK_B, 12); s.line('ob', 32, BACK_B); s.say('ob', 32, 'mf'); s.pad(32, HOLLOW_B, ('v2', 'va', 'hn'), (69, 60, 57)); s.bass(32, HOLLOW_B, ('cb',), [0], 38); s.run(32, HOLLOW_B, 'vc', [0, 2, 1], step=1, low=43); s.run(32, HOLLOW_B, 'hp', FLOW[:6], low=45); s.pad(32, HOLLOW_B, ('so', 'al', 'te', 'ba'), (74, 65, 57, 46))
    s.say('cl bn', 40, 'mp'); s.line('cl', 40, BACK); s.line('bn', 40, 'G3:3~ | F3:3 | D3:3~ | E3:3 | G3:3~ | F3:3 | Eb3:3~ | C#3:3'); s.run(40, HOLLOW, 'hp', [0, 2, 3], step=1, low=50)
    return looped(s, 4, harp=0.03)


def kovak():
    s = Score('Kovak', 168, 3, -1)
    def whirl(bar, chords): s.run(bar, chords, 'vc', [0, 2, 1, 2, 0, 2], low=38, art='.'); s.run(bar, chords, 'va', [2, 1, 2, 0, 2, 1], low=52, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 38, '.')
    low = BACK.replace('~', '')
    s.say(STRINGS + ' ti', 0, 'f'); whirl(0, 'Dm Dm Eb Eb Dm Dm A A'); s.drum(0, 8, 'X.xxX.', 'D3'); s.say('gl', 0, 'f'); s.line('gl', 0, 'D7:1 B6:1 G6:1 | A6:3 | r:3 | r:3 | D7:1 B6:1 G6:1 | A6:3')
    for bar in (8, 16, 48, 56):
        s.say('tp hn tb', bar, 'f'); s.line('hn', bar, low, -12)
        whirl(bar, HOLLOW); s.run(bar, HOLLOW, 'v2', [3, 4, 3, 2, 3, 4], low=57, art='.'); s.drum(bar, 8, 'X...x.', 'D3'); s.pad(bar, HOLLOW, ('tb',), (55,), '!')
        if bar != 8: s.say('so al te ba tu', bar, 'f'); s.line('v1', bar, BACK, 12); s.pad(bar, HOLLOW, ('so', 'al', 'te', 'ba'), (74, 65, 57, 46)); s.bass(bar, HOLLOW, ('tu',), [0], 38, '!')
        if bar >= 48: s.pad(bar, HOLLOW, ('tp',), (69,), '!') if bar == 48 else s.line('tp', bar, low, -12)
    for bar in (24, 40):
        s.say('v1 v2', bar, 'f'); s.line('v1', bar, BACK_B, 12); s.line('v2', bar, BACK_B); whirl(bar, HOLLOW_B); s.pad(bar, HOLLOW_B, ('hn', 'tb'), (62, 53)); s.drum(bar, 8, 'X..X..', 'D3'); s.pad(bar, HOLLOW_B, ('so', 'al', 'te', 'ba'), (74, 65, 57, 46)); s.say('so al te ba', bar, 'mf' if bar == 24 else 'f')
    # The music box, alone, in the middle of it.
    s.say('hp', 32, 'mf'); s.say('gl', 32, 'ff'); s.line('gl', 32, BACK, 12); s.run(32, HOLLOW, 'hp', [0, 2, 3], step=1, low=50); s.say('v1 v2', 36, 'p'); s.pad(36, 'G/D Dm Eb A', ('v1', 'v2'), (74, 67), 't'); s.say('v1 v2', 37, 'cresc'); s.say('ti', 38, 'mp'); s.note('ti', 114, 6, 'A2', 't'); s.say('ti', 38.5, 'cresc'); s.say('ti vc va cb', 40, 'f')
    # A circus that has lost its public: whip, snare, cymbals.
    s.hit('sn', 0, 32, 'X.xxx.|X.xxxx', 0.35); s.hit('bd', 8, 24, 'X.....|X..x..', 0.55); s.hit('cw', 16, 8, '..x..x', 0.4); s.hit('cy', 16, 8, 'x..|...|...|...', 0.6); s.hit('cv', 32, 8, 'x.x.x.', 0.35); s.swell(40, 0.9, 'long')
    s.hit('sn', 40, 24, 'X.xxx.|X.xxxx', 0.45); s.hit('bd', 40, 24, 'X..x..', 0.65); s.hit('cw', 48, 16, '..x..x', 0.45); s.hit('cy', 40, 24, 'x..|...|...|...', 0.65); s.hit('gg', 56, 1, 'x..', 0.5)
    return looped(s, 4, loud=-16, harp=0.03, kit=1.1)


def victory():
    s = Score('Victoire', 112, 4, 2)
    s.say('tp hn tb tu ti v1 v2 va vc cb gl', 0, 'f'); s.line('tp', 0, 'D5:.5! D5:.5. A5:1! G5:.5 B5:.5 A5:1 | D5+F#5:3!'); s.line('hn', 0, 'D4:.5! D4:.5. A4:1! G4:.5 B4:.5 D5:1 | A4:3!'); s.line('tb', 0, 'F#3:1! A3:1! B3:1 C4:1 | D4:3!'); s.line('tu', 0, 'D2:2! G2:1 A2:1 | D2:3!'); s.line('v1', 0, 'r:1 D6:.5. E6:.5. F#6:.5. G6:.5. A6:1 | D6:3!'); s.line('v2', 0, 'r:2 B5:1 C#6:1 | F#5:3!'); s.line('cb', 0, 'D2:2 G2:1 A2:1 | D2:3'); s.note('ti', 3, 1, 'A2', 't'); s.note('ti', 4, 1, 'D3', '!'); s.line('gl', 1, 'D7:1 A6:1 D7:1')
    return {'score': s, 'loud': -15}


def fall():
    s = Score('La chute', 60, 4, -1)
    s.say('vc va v2 cb hn', 0, 'mf'); s.line('vc', 0, 'D4:1.5~ B3:.5~ G3:1~ A3:1 | D3:4'); s.line('hn', 0, 'A3:2~ E4:2 | D4:4'); s.pad(0, 'Gm,A Dm', ('v2', 'va'), (65, 58)); s.bass(0, 'Gm,A Dm'); s.say('ti', 1, 'p'); s.note('ti', 4, 3, 'D3', 't'); s.say('v2 va vc cb hn', 1.25, 'dim')
    return {'score': s, 'loud': -18}


def level():
    s = Score('Un pas de plus', 100, 4, 2)
    s.say('hp', 0, 'f'); s.say('hn v1 v2 va vc gl fl', 0, 'mf'); s.line('hp', 0, 'D3:.25 A3:.25 D4:.25 F#4:.25 A4:.25 D5:.25 F#5:.25 A5:.25 D6:.25 F#6:.25 A6:1.5 | D6:2'); s.line('hn', 0, 'D4:1 A4:.75 G4:.25 B4:1 D5:1 | D5:2'); s.pad(0, 'D5,G D', ('v2', 'va', 'vc'), (66, 62, 50)); s.line('fl', 0, 'r:2 G5:.5~ B5:.5~ D6:.5~ E6:.5 | F#6:2'); s.line('gl', 0, 'r:3 B6:.5 E7:.5 | F#7:2')
    return {'score': s, 'loud': -16}


PIECES = dict(title=title, village=village, road=road, wild=wild, heights=heights, odd=odd, depths=depths, battle=battle, boss=boss, court=court, kovak=kovak, victory=victory, fall=fall, level=level)
PIECES |= {name: (lambda make=make: make(looped)) for name, make in {**PLACES, **REGIONS, **LANDS, **BATTLES, **FEASTS, **ORDERS}.items()}
