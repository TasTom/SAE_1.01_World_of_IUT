"""Ce qui se repete dans tous les pays : refuges, souterrains, gardiens. Trois morceaux de plus pour chacun."""
from lands import FLOW, new

STRINGS = 'v1 v2 va vc cb'


def hearth(looped):
    """An inn: an upright that has seen a lot, brushes, a clarinet who knows everybody."""
    s = new('Chez l aubergiste', 104, 4, -1); A = 'F D7 Gm C7 F D7 G9 C7'; A2 = 'F D7 Gm C7 F/A Bdim7 F/C,C7 F'; B = 'Bb Bbm6 F/A D7 Gm7 G9 C7 C7'
    tune = 'r:.5 C5:.5 D5:.5 F5:.5 A5:1~ G5:.5 F5:.5 | F#5:1.5~ E5:.5 D5:2 | r:.5 D5:.5 F5:.5 A5:.5 Bb5:1~ A5:.5 G5:.5 | E5:3 r:1 | r:.5 C5:.5 D5:.5 F5:.5 A5:1~ C6:1 | C6:1~ A5:.5 F#5:.5 D5:2 | B4:.5 D5:.5 F5:.5 A5:.5 G5:1~ F5:1 | E5:2 r:2'
    home = 'r:.5 C5:.5 D5:.5 F5:.5 A5:1~ G5:.5 F5:.5 | F#5:1.5~ E5:.5 D5:2 | r:.5 D5:.5 F5:.5 A5:.5 Bb5:1~ A5:.5 G5:.5 | E5:3 r:1 | A5:1.5~ C6:.5 F5:1 A5:1 | Ab5:1.5~ F5:.5 D5:2 | C5:.5 D5:.5 F5:.5 A5:.5 G5:1~ E5:1 | F5:3 r:1'
    song = 'D5:2~ F5:1~ Bb5:1 | Db5:2~ F5:1~ G5:1 | C6:1.5~ A5:.5~ F5:2 | D5:1~ E5:1~ F#5:1~ A5:1 | Bb5:1.5~ A5:.5~ G5:1~ F5:1 | B4:1~ D5:1~ A5:2 | G5:1~ E5:1~ Bb4:1~ D5:1 | C5:3 r:1'
    def room(bar, ch, bass=True, loud=0.35):
        n = len(ch.split()); s.comp(bar, ch, 'b_c_f_c_', art='.'); s.hit('st', bar, n, 'x.xoX.xo', loud)
        if bass: s.bass(bar, ch, ('cb',), [0, 2], 40)
    s.say('cb', 0, 'pizz.'); s.say('cb pl', 0, 'mp'); s.comp(0, 'F D7 Gm C7', 'b_c_f_c_', art='.')
    s.say('cl', 4, 'mf'); s.line('cl', 4, tune); room(4, A); s.line('cl', 12, home); room(12, A2)
    s.say('vs', 20, 'mf'); s.line('vs', 20, song); room(20, B); s.say('cl', 20, 'mp'); s.line('cl', 21, 'r:3 G4:.5 Bb4:.5 | A4:3 r:1 | r:4 | r:2 Bb4:.5 D5:.5 G5:1 | F5:3 r:1 | r:2 G4:.5 Bb4:.5 C5:.5 E5:.5')
    s.say('pn', 28, 'mf'); s.line('pn', 28, tune, 0); room(28, A); s.say('bn', 28, 'mp'); s.line('bn', 28, 'A3:4 | F#3:4 | Bb3:4 | Bb3:2 G3:2 | A3:4 | C4:4 | B3:2 F3:2 | E3:1 G3:1 Bb3:2'); s.voices(36, home, ('cl', 0), ('vs', 12)); room(36, A2, loud=0.45); s.hit('tm', 36, 8, '..x...x.', 0.3)
    s.line('vs', 44, song); s.line('cl', 44, 'Bb4:4 | Bb4:4 | A4:4 | F#4:4 | G4:4 | F4:4 | E4:4 | E4:3 r:1'); room(44, B); s.line('pn', 52, home, 12); s.line('cl', 52, home); room(52, A2, loud=0.4)
    return looped(s, piano=2.2, kit=8)


def market(looped):
    """A square in the sun: a marimba, hands on skins, a small flute that sells everything."""
    s = new('Jour de marche', 124, 4, 1); A = 'G F C G G F Am D'; B = 'Em D C G Em D Am7 D'
    tune = 'D5:.5. G5:.5. r:.5 B5:.5. A5:.5. G5:.5. D5:1 | C5:.5. F5:.5. r:.5 A5:.5. G5:.5. F5:.5. C5:1 | E5:.5. G5:.5. C6:1 B5:.5. A5:.5. G5:.5. E5:.5. | D5:1.5 B4:.5 G4:1 r:1 | D5:.5. G5:.5. r:.5 B5:.5. D6:.5. B5:.5. G5:1 | A5:.5. C6:.5. r:.5 A5:.5. F5:.5. A5:.5. C6:1 | B5:.5. A5:.5. G5:.5. E5:.5. C5:.5. E5:.5. A5:1 | F#5:1.5 E5:.5 D5:1 r:1'
    song = 'G5:1.5~ F#5:.5~ E5:1~ B4:1 | F#5:1.5~ G5:.5~ A5:2 | G5:1.5~ E5:.5~ C5:1~ E5:1 | D5:3 r:1 | B5:1.5~ A5:.5~ G5:1~ E5:1 | A5:1~ F#5:1~ D5:2 | C5:1~ E5:1~ G5:1.5~ E5:.5 | F#5:3 r:1'
    def crowd(bar, ch, full=False):
        n = len(ch.split()); s.run(bar, ch, 'mb', [0, 2, 3, 2, 4, 2, 3, 2], low=48, art='.'); s.hit('lo', bar, n, 'x..x..x.', 0.45); s.hit('hi', bar, n, '..x..x.xx.x..x.x', 0.35); s.bass(bar, ch, ('cb',), [0, 1.5, 3], 40)
        if full: s.hit('tm', bar, n, 'x.xxx.xx', 0.35); s.run(bar, ch, 'v2', ['_', 3, '_', 4], low=55, art='.'); s.run(bar, ch, 'va', ['_', 2, '_', 3], low=52, art='.')
    s.say('cb v2 va', 0, 'pizz.'); s.say('mb cb v2 va', 0, 'mf'); crowd(0, 'G G G D'); s.say('pc', 4, 'mf'); s.line('pc', 4, tune, 12); crowd(4, A); s.say('ob', 12, 'mf'); s.line('ob', 12, tune); crowd(12, A, True); s.line('pc', 13, 'r:3 C7:.5. A6:.5. | r:4 | r:2 D7:.5. B6:.5. G6:1 | r:4 | r:3 C7:.5. A6:.5. | r:4 | r:2 F#6:.5. A6:.5. D7:1')
    s.say('vs cs', 20, 'mf'); s.line('vs', 20, song); s.line('cs', 20, 'E3:4~ | F#3:4 | E3:4~ | G3:4 | G3:4~ | F#3:4 | E3:4~ | A3:4'); crowd(20, B); s.hit('gu', 20, 8, '..x...x.', 0.4)
    s.hit('lo', 28, 4, 'X..x..x.x.x.X.x.', 0.5); s.hit('mi', 28, 4, '..x.x..x..x.x.xx', 0.45); s.hit('hi', 28, 4, '....X..x....X.xx', 0.45); s.hit('cw', 28, 4, 'x.x.x.x.', 0.3); s.hit('cv', 28, 4, 'x..x..x...x.x...', 0.4)
    s.voices(32, tune, ('pc', 12), ('ob', 0), ('mb', 0)); s.bass(32, A, ('cb',), [0, 1.5, 3], 40); s.hit('lo', 32, 8, 'x..x..x.', 0.5); s.hit('hi', 32, 8, '..x..x.xx.x..x.x', 0.4); s.hit('tm', 32, 8, 'x.xxx.xx', 0.4); s.run(32, A, 'v2', ['_', 3, '_', 4], low=55, art='.'); s.run(32, A, 'va', ['_', 2, '_', 3], low=52, art='.')
    s.voices(40, song, ('vs', 0), ('cl', -12)); s.say('cl', 40, 'mf'); crowd(40, B, True); s.line('pc', 41, 'r:2 F#6:.5. A6:.5. D7:1 | r:4 | r:2 D6:.5. G6:.5. B6:1 | r:4 | r:2 F#6:.5. A6:.5. D7:1 | r:4 | r:2 D7:2*')
    return looped(s, kit=1.3)


def evening(looped):
    """Snow against the shutters, or fog, or bones: a harp, a cello, somebody who mends by the fire."""
    s = new('Volets clos', 116, 3, 0); A = 'Am Am F F C C G G Am Am F Dm E E Am Am'; B = 'F F C C Dm Dm Am Am F F C C Bdim7 Bdim7 E E'
    tune = 'E4:2~ A4:1 | C5:2~ B4:1 | A4:3~ | F4:3 | E4:2~ G4:1 | C5:2~ D5:1 | B4:3~ | B4:2 r:1 | C5:2~ B4:1 | A4:2~ E5:1 | F5:2~ E5:1 | D5:2~ C5:1 | B4:2~ E5:1 | D5:1~ C5:1~ B4:1 | A4:3~ | A4:2 r:1'
    song = 'A5:3~ | F5:2~ C5:1 | G5:3~ | E5:2~ G5:1 | F5:3~ | D5:2~ F5:1 | E5:3~ | C5:3 | C5:2~ F5:1 | A5:2~ C6:1 | B5:2~ G5:1 | E5:3 | D5:2~ F5:1 | Ab5:2~ F5:1 | E5:3~ | G#5:2 r:1'
    s.say('hp', 0, 'mp'); s.run(0, 'Am Am F F', 'hp', FLOW[:6], low=45); s.say('cs', 4, 'mf'); s.line('cs', 4, tune, -12); s.run(4, A, 'hp', FLOW[:6], low=45)
    s.say('eh', 20, 'mf'); s.say('va vc', 20, 'p'); s.line('eh', 20, tune); s.run(20, A, 'hp', FLOW[:6], low=45); s.pad(20, A, ('va', 'vc'), (60, 50)); s.say('cs', 20, 'mp'); s.line('cs', 27, 'r:1 D3:1~ G3:1 | A3:3~ | C4:3 | A3:3~ | F3:3 | G#3:3~ | E3:3 | A3:3')
    s.say('vs fl', 36, 'mf'); s.line('vs', 36, song); s.run(36, B, 'hp', [0, 2, 4, 5, 4, 2], low=43); s.pad(36, B, ('v2', 'va', 'vc'), (67, 60, 50)); s.say('v2', 36, 'p'); s.hit('sl', 36, 16, 'o..', 0.25)
    s.say('v1 v2 va vc', 52, 'mp'); s.voices(52, tune, ('v1', 12), ('cs', -12)); s.pad(52, A, ('v2', 'va', 'vc'), (67, 60, 48)); s.bass(52, A); s.say('cb', 52, 'p'); s.run(52, A, 'hp', FLOW[:6], low=45); s.line('fl', 59, 'r:1 D6:1~ G6:1 | E6:3~ | C6:3 | A5:3~ | F6:3 | E6:3~ | D6:2~ G#5:1 | A5:3')
    return looped(s, 4, harp=0.09)


def crypt(looped):
    """Under a church: men's voices in bare fifths, a gong that has not finished ringing, a bow on the edge of a cymbal."""
    s = new('Ce qui dort dessous', 52, 4, -1)
    chant = 'D3:2~ E3:1~ D3:1 | F3:1.5~ E3:.5~ D3:2 | G3:1~ F3:1~ E3:1~ D3:1 | C3:2~ D3:2'; reply = 'F3:2~ G3:1~ F3:1 | A3:1.5~ G3:.5~ F3:2 | Eb3:2~ D3:2 | D3:4'
    s.hit('gg', 0, 1, 'x...', 0.4); s.say('cb', 0, 'p'); s.line('cb', 0, ' | '.join(['D2:4~'] * 11 + ['D2:4'])); s.hit('bw', 2, 1, 'x...', 0.4)
    s.say('ba te', 4, 'mp'); s.line('ba', 4, chant); s.line('te', 8, chant, 7); s.line('ba', 8, chant); s.hit('gg', 8, 1, 'o...', 0.4); s.hit('rb', 11, 1, '..x.', 0.5)
    s.say('bc cs', 12, 'mp'); s.line('cs', 12, 'A3:1.5~ Bb3:.5~ A3:2 | F3:1~ G3:1~ Eb3:2 | D3:1.5~ F3:.5~ A3:1~ C4:1 | Bb3:2~ A3:2 | A3:1.5~ Bb3:.5~ D4:2 | Eb4:1.5~ D4:.5~ C4:1~ A3:1 | G3:1~ Bb3:1~ C#4:2 | D4:4'); s.line('bc', 12, 'D3:4~ | Eb3:4 | D3:4~ | G2:4 | D3:4 | C3:4 | E3:4 | D3:4'); s.hit('bd', 12, 8, 'x.......|......o.', 0.3); s.say('vb', 13, 'p'); s.line('vb', 13, 'r:2 Bb4:.5 Eb5:.5 G5:1 | r:4 | r:4 | r:2 A4:.5 D5:.5 F5:1 | r:4 | r:4 | r:2 A4:.5 D5:.5 A5:1')
    s.say('ba te al hn', 20, 'mf'); s.line('ba', 20, reply); s.line('te', 20, reply, 7); s.line('ba', 24, chant); s.line('te', 24, chant, 7); s.line('al', 24, 'A4:4~ | A4:4 | Bb4:2~ A4:2 | G4:2~ A4:2'); s.say('cb va vc', 20, 'p'); s.bass(20, 'D5 F Eb D5 D5 Dm Gm Am', ('cb',)); s.pad(20, 'D5 F Eb D5 D5 Dm Gm Am', ('va', 'vc'), (57, 50), 't'); s.hit('gg', 24, 1, 'x...', 0.5); s.hit('bd', 20, 8, 'x...x...', 0.35); s.swell(24, 0.4, 'long')
    # Something walked. One waits for it to walk again.
    s.hit('ll', 29, 1, 'x...o...', 0.5); s.hit('lh', 31, 1, '..x.', 0.4); s.hit('bw', 30, 1, 'x...', 0.4); s.say('bn', 32, 'mp'); s.line('bn', 32, 'D3:1 r:.5 F3:.5 E3:1 r:1 | r:4 | D3:1 r:.5 G#3:.5 A3:1 r:1 | r:4'); s.line('cb', 32, 'D2:4~ | D2:4~ | D2:4~ | D2:4'); s.hit('ll', 33, 1, 'x.....o.', 0.4)
    return looped(s)


def works(looped):
    """A mine, a mill, the inside of a clock: seven strokes to the bar, and nobody left to stop it."""
    s = new('La machine d en bas', 132, 3.5, -2); G = 'Gm Gm Gm Eb Gm Gm Cm D'; H = 'Gm Bb Eb F Gm Cm A7 D'
    tune = 'G3:1! Bb3:.5. A3:1 G3:.5. D3:.5. | F3:1! G3:.5. Bb3:1.5 r:.5 | G3:1! Bb3:.5. D4:1 C#4:.5. C4:.5. | Bb3:1! G3:.5. Eb3:1.5 r:.5 | G3:1! Bb3:.5. A3:1 G3:.5. D3:.5. | F3:1! G3:.5. D4:1.5 r:.5 | Eb4:1! C4:.5. G3:1 A3:.5. Bb3:.5. | A3:1.5! F#3:2'
    wide = 'D5:3.5~ | F5:2~ D5:1.5 | G5:3.5~ | A5:2~ F5:1.5 | Bb5:2~ G5:1.5 | Eb5:2~ G5:1.5 | C#5:2~ E5:1.5 | D5:3.5'
    def gears(bar, n, loud=0.4, more=0):
        s.hit('ll', bar, n, 'x..x.x.', loud); s.hit('br', bar, n, '..x....|..x..x.', loud * 0.6); s.hit('cv', bar, n, 'xxxxxxx', loud * 0.4)
        if more: s.hit('an', bar, n, '...x...', loud * 0.7); s.hit('bd', bar, n, 'x..x.x.', loud)
        if more > 1: s.hit('rt', bar, n, '.......|.......|.......|x......', loud); s.hit('lo', bar, n, 'x.xx.xx', loud)
    motor = [0, 0, 2, 0, 1, 0, 2]
    s.say('pl', 0, 'mf'); gears(0, 4, 0.35); s.run(2, 'Gm Gm', 'pl', motor, low=31, art='.'); s.say('bn', 4, 'mf'); s.line('bn', 4, tune); s.run(4, G, 'pl', motor, low=31, art='.'); gears(4, 8, 0.35)
    s.say('bc cs va', 12, 'mf'); s.line('bc', 12, tune); s.line('cs', 12, tune); s.run(12, G, 'pl', motor, low=31, art='.'); s.run(12, G, 'va', ['_', 2, '_', 3, '_', 2, '_'], low=52, art='.'); gears(12, 8, 0.4, 1); s.say('mb', 12, 'mp'); s.run(12, G, 'mb', [2, 3, 4, 2, 3, 4, 5], low=55, art='.')
    s.say('vs v2 vc cb', 20, 'mf'); s.line('vs', 20, wide); s.pad(20, H, ('v2', 'va'), (67, 60), 't'); s.bass(20, H, ('cb', 'vc'), [0, 1.5, 2.5], 40, '.'); s.run(20, H, 'mb', [2, 3, 4, 2, 3, 4, 5], low=55, art='.'); gears(20, 8, 0.35)
    # It stops. It was only thinking.
    s.hit('rt', 28, 1, 'x......', 0.6); s.hit('ll', 29, 1, 'x......', 0.4); s.hit('br', 30, 1, '..x....', 0.3); s.say('vb', 29, 'p'); s.line('vb', 29, 'r:1.5 D5:1 C#5:1 | r:3.5 | r:1.5 D5:1 G#5:1'); gears(32, 2, 0.35); s.run(33, 'Gm', 'pl', motor, low=31, art='.')
    s.say('tb tu hn', 34, 'f'); s.say('vs v1', 34, 'f'); s.line('tb', 34, tune); s.bass(34, G, ('tu', 'cb'), [0, 1.5, 2.5], 38, '.'); s.run(34, G, 'pl', motor, low=31, art='.'); s.run(34, G, 'v1', [2, 3, 4, 2, 3, 4, 5], low=67, art='.'); s.run(34, G, 'v2', [1, 2, 3, 1, 2, 3, 4], low=62, art='.'); s.pad(34, G, ('hn',), (60,), '-'); gears(34, 8, 0.5, 2)
    s.voices(42, wide, ('v1', 0), ('hn', -12)); s.pad(42, H, ('v2', 'va'), (67, 60), 't'); s.run(42, H, 'pl', motor, low=31, art='.'); s.bass(42, H, ('cb', 'vc'), [0, 1.5, 2.5], 40, '.'); gears(42, 8, 0.45, 1)
    return looped(s, piano=1.8, kit=1.3)


def hollow(looped):
    """A cave in a country that makes no sense: drops, bells, a clarinet that turns round because it has heard itself."""
    s = new('Les dessous du monde', 72, 3, 0); A = 'Caug Caug Daug Daug Em7 Em7 Ebmaj9 Ebmaj9'; B = 'Abmaj9 Gb Abmaj9 Gb Dm7b5 Dm7b5 G7b9 G7b9'
    tune = 'r:1 E5:.5~ F#5:.5~ G#5:1~ | G#5:1~ C5:2 | r:1 F#5:.5~ G#5:.5~ A#5:1~ | A#5:1~ D5:2 | r:1 G5:.5~ B5:.5~ D6:1~ | D6:1~ E5:2 | r:1 G5:.5~ Bb5:.5~ F6:1~ | F6:1~ D5:2'
    drops = 'C6:.5 r:1.5 E6:1 | r:1 G#5:.5 r:1.5 | r:.5 D6:.5 r:1 F#6:1 | r:2 A#5:1'
    s.say('vb', 0, 'mp'); s.say('gl', 0, 'p'); s.line('vb', 0, 'C4:3 | E4:3 | D4:3 | F#4:3'); s.line('gl', 0, drops, 12); s.hit('bw', 0, 1, 'x..', 0.35)
    s.say('cl', 4, 'mp'); s.line('cl', 4, tune); s.say('pl', 4, 'p'); s.comp(4, A, 'b.c...', art='~'); s.line('vb', 5, 'r:2 E5:1 | r:3 | r:2 F#5:1 | r:3 | r:2 B4:1 | r:3 | r:2 Bb4:1')
    s.say('v1 v2 va', 12, 'pizz.'); s.say('v1 v2 va', 12, 'p'); s.say('fl', 12, 'mp'); s.line('fl', 12, tune); s.line('cl', 12, 'C4:3~ | E4:3 | D4:3~ | F#4:3 | B4:3~ | G4:3 | Bb4:3~ | G4:3'); s.run(12, A, 'va', [0, '_', 2, '_', 1, '_'], low=52); s.run(12, A, 'v2', ['_', 2, '_', 3, '_', '_'], low=60); s.hit('tk', 12, 8, 'x.....|..x...', 0.3)
    s.say('v1 v2 va cs', 20, 'arco'); s.say('v1 v2 va', 20, 'pp'); s.say('cs', 20, 'mf'); s.pad(20, B, ('v1', 'v2', 'va'), (79, 72, 65), 't'); s.line('cs', 20, 'C4:2~ Eb4:1 | Db4:3 | G4:2~ Eb4:1 | Bb3:3 | F4:2~ D4:1 | C4:1~ Ab3:2 | B3:2~ D4:1 | F4:3'); s.comp(20, B, 'b.c...', art='~'); s.line('gl', 21, 'r:2 F#6:1 | r:3 | r:2 Bb6:1 | r:3 | r:2 F6:1 | r:3 | r:2 Ab6:1'); s.hit('bt', 27, 1, '..x', 0.4)
    s.say('bc pn', 28, 'mp'); s.line('bc', 28, tune, -24); s.line('pn', 28, 'r:3 | r:2 C6:.5 G#5:.5 | r:3 | r:2 D6:.5 A#5:.5 | r:3 | r:2 E6:.5 B5:.5 | r:3 | r:2 F6:.5 Bb5:.5'); s.comp(28, A, 'b.....', art='~'); s.hit('ll', 28, 8, 'o.....|......', 0.35); s.hit('gg', 32, 1, 'o..', 0.3)
    s.line('gl', 36, drops, 12); s.line('vb', 36, 'C4:3 | E4:3 | D4:3 | F#4:3'); s.line('cl', 37, 'r:1 E4:.5~ F#4:.5~ G#4:1 | r:3 | r:1 E4:.5~ F#4:.5~ G#4:1')
    return looped(s, piano=1.8)


def giant(looped):
    """Something very large: five slow steps to the bar, skins, low brass, and voices that only know one word."""
    s = new('Plus grand que la porte', 118, 5, -2); A = 'Gm Gm Eb D Gm Bb Cm D'; B = 'Eb F Gm Gm Cm Eb Am7b5 D'; STEP = 'X.....x.X.'
    tune = 'G3:2! D4:1 Bb3:2 | A3:1! G3:1 D3:3 | G3:2! Bb3:1 Eb4:2 | D4:3! F#3:2 | G3:2! D4:1 F4:2 | D4:1! C4:1 Bb3:3 | Eb4:2! C4:1 G3:2 | A3:3! D3:2'
    wide = 'G4:3~ Bb4:2 | A4:3~ C5:2 | D5:5~ | Bb4:3 G4:2 | Eb5:3~ D5:2 | G5:3~ Eb5:2 | C5:3~ Eb5:2 | D5:5'
    def feet(bar, ch, loud=0.6, full=False):
        n = len(ch.split()); s.hit('bd', bar, n, STEP, loud); s.hit('lo', bar, n, 'x...x.x.xx', loud * 0.8); s.bass(bar, ch, ('cb', 'vc'), [0, 3, 4], 38, '!')
        if full: s.hit('mi', bar, n, '..x.x..x.x', loud * 0.7); s.hit('sn', bar, n, '......X...|......X.xx', loud * 0.6); s.say('ti', bar, 'f'); [s.line('ti', bar + k, 'G2:1! r:2 G2:1! D3:1!') for k in range(n) if ch.split()[k].startswith('Gm')]
    s.say('cb vc', 0, 'f'); feet(0, 'Gm Gm Gm D', 0.5); s.hit('gg', 0, 1, 'x....', 0.5); s.say('tb tu', 4, 'f'); s.line('tb', 4, tune); s.line('tu', 4, tune, -12); feet(4, A)
    s.say('va v2 v1 hn', 12, 'f'); s.voices(12, tune, ('tb', 0), ('hn', 0)); s.bass(12, A, ('tu',), [0, 3], 36, '!'); feet(12, A, 0.65, True); s.run(12, A, 'va', [2, 3, 2, 1], step=0.25, low=52, art='.'); s.run(12, A, 'v2', [3, 4, 3, 2], step=0.25, low=57, art='.'); s.line('v1', 12, 'r:3 G5:1! D5:1! | r:5 | r:3 G5:1! Bb5:1! | r:3 F#5:1! A5:1! | r:3 G5:1! D5:1! | r:5 | r:3 G5:1! C6:1! | r:3 F#5:1! D5:1!')
    s.say('so al te ba', 20, 'f'); s.line('so', 20, wide); s.pad(20, B, ('al', 'te', 'ba'), (66, 58, 46)); s.pad(20, B, ('v2', 'va'), (67, 60), 't'); feet(20, B, 0.6); s.say('tp', 24, 'f'); s.line('tp', 24, 'r:3 G4:1! C5:1! | r:3 G4:1! Bb4:1! | r:3 A4:1! C5:1! | D5:5')
    # It bends down to look.
    s.hit('rb', 28, 1, 'x....', 0.7); s.hit('bd', 28, 4, 'x.........', 0.5); s.say('bc cb', 28, 'mp'); s.line('bc', 28, 'G2:3~ Ab2:2 | G2:5 | G2:3~ Bb2:2 | A2:5'); s.say('pc', 29, 'p'); s.line('pc', 29, 'r:3 D6:.5 Eb6:.5 D6:1 | r:5 | r:3 D6:.5 F#6:.5 A6:1'); s.swell(32, 0.9, 'long')
    s.say('tb tu hn tp so al te ba ' + STRINGS, 32, 'ff'); s.voices(32, tune, ('tb', 0), ('hn', 12), ('v1', 24), ('tu', -12)); feet(32, A, 0.8, True); s.pad(32, A, ('so', 'al', 'te', 'ba'), (74, 67, 58, 46)); s.run(32, A, 'va', [2, 3, 2, 1], step=0.25, low=52, art='.'); s.run(32, A, 'v2', [3, 4, 3, 2], step=0.25, low=57, art='.'); s.hit('cy', 32, 8, 'x....|.....', 0.7); s.hit('gg', 32, 1, 'X....', 0.6)
    s.voices(40, wide, ('v1', 12), ('tp', 0), ('so', 0)); s.pad(40, B, ('al', 'te', 'ba'), (66, 58, 46)); s.pad(40, B, ('tb', 'hn'), (55, 60)); s.run(40, B, 'va', [2, 3, 2, 1], step=0.25, low=52, art='.'); s.run(40, B, 'v2', [3, 4, 3, 2], step=0.25, low=57, art='.'); s.bass(40, B, ('tu',), [0, 3], 36, '!'); feet(40, B, 0.8, True); s.hit('cy', 40, 1, 'X....', 0.7)
    return looped(s, kit=1, loud=-16)


def spell(looped):
    """Somebody who does not strike but says things: voices, bells, seven quavers, and chords from the wrong side of the scale."""
    s = new('Celui qui parle bas', 166, 3.5, 0); A = 'Am Eb/A Am Eb/A F Bdim7 Bb E'; B = 'Am C#m F Abm Am C#m Bb E'
    spoken = 'A4:1.5. A4:1. A4:1. | Bb4:1.5! G4:2 | A4:1.5. A4:1. A4:1. | Eb5:1.5! Bb4:2 | C5:1.5. C5:1. C5:1. | D5:1.5! B4:2 | D5:1.5. D5:1. F5:1. | E5:3.5!'
    wide = 'E5:3.5~ | G#5:3.5 | A5:3.5~ | Ab5:3.5 | C6:3.5~ | G#5:2~ C#6:1.5 | D6:2~ Bb5:1.5 | B5:3.5'
    def spin(bar, ch, full=False, loud=0.45):
        n = len(ch.split()); s.run(bar, ch, 'pn', [0, 3, 1, 4, 2, 5, 3], low=57, art='.'); s.run(bar, ch, 'vc', [0, '_', '_', 2, '_', 1, '_'], low=40, art='.'); s.bass(bar, ch, ('cb',), [0], 38); s.hit('st', bar, n, 'x..x.x.', loud); s.hit('sb', bar, n, 'x.x.xx.', loud * 0.6)
        if full: s.run(bar, ch, 'v2', [3, 1, 4, 2, 5, 3, 4], low=60, art='.'); s.run(bar, ch, 'va', [1, 2, 3, 1, 2, 3, 2], low=52, art='.'); s.hit('bd', bar, n, 'X..x.x.', loud * 1.3); s.hit('sn', bar, n, '..x..x.', loud)
    s.say('pn vc cb', 0, 'f'); s.say('bl', 0, 'mf'); spin(0, 'Am Eb/A Am Eb/A'); s.line('bl', 0, 'A4:3.5 | r:3.5 | Eb5:3.5 | r:3.5')
    s.say('te ba', 4, 'f'); s.line('te', 4, spoken, -12); s.pad(4, A, ('ba',), (46,)); spin(4, A); s.say('so al', 12, 'f'); s.line('so', 12, spoken); s.pad(12, A, ('al',), (64,)); s.line('te', 12, spoken, -12); spin(12, A, True)
    s.say('hn v1', 20, 'f'); s.line('v1', 20, wide); s.pad(20, B, ('hn', 'tb'), (60, 52)); s.say('tb', 20, 'mf'); spin(20, B, True); s.line('bl', 20, 'E5:3.5 | r:3.5 | C5:3.5 | r:3.5 | E5:3.5 | r:3.5 | D5:3.5 | B4:3.5')
    # A sentence said backwards, almost too low to hear.
    s.say('so al te ba', 28, 'p'); s.pad(28, 'Am Eb/A Bdim7 E', ('so', 'al', 'te', 'ba'), (69, 63, 57, 45), '.', cut=2); s.hit('bw', 28, 1, 'x......', 0.4); s.hit('bd', 28, 4, 'x......', 0.4); s.say('cl', 28, 'mf'); s.line('cl', 28, 'r:1.5 E5:.5 D#5:.5 A4:1 | r:3.5 | r:1.5 F5:.5 D5:.5 G#4:1 | r:3.5'); s.swell(32, 0.8, 'mid')
    s.say('so al te ba v1 v2 va vc cb hn tb tu tp', 32, 'ff'); s.voices(32, spoken, ('so', 0), ('te', -12), ('tp', 0), ('v1', 12)); s.pad(32, A, ('al', 'ba'), (64, 46)); s.pad(32, A, ('tb', 'hn'), (54, 60), '-'); s.bass(32, A, ('tu',), [0, 1.5, 2.5], 36, '.'); spin(32, A, True, 0.6); s.hit('cy', 32, 8, 'x......|.......', 0.6)
    s.voices(40, wide, ('v1', 0), ('fl', 0)); s.say('fl', 40, 'ff'); s.pad(40, B, ('so', 'al', 'te', 'ba'), (74, 66, 58, 46)); s.pad(40, B, ('tp', 'hn', 'tb'), (69, 61, 54), '-'); s.bass(40, B, ('tu',), [0, 1.5, 2.5], 36, '.'); spin(40, B, True, 0.6); s.line('bl', 40, 'E5:3.5 | r:3.5 | C5:3.5 | r:3.5 | E5:3.5 | r:3.5 | D5:3.5 | B4:3.5')
    up = 'Bbm E/Bb Bbm E/Bb Gb Cdim7 B F'; s.voices(48, spoken, ('so', 1), ('te', -11), ('tp', 1), ('v1', 13)); s.pad(48, up, ('al', 'ba'), (64, 46)); s.pad(48, up, ('tb', 'hn'), (54, 60), '-'); s.bass(48, up, ('tu',), [0, 1.5, 2.5], 36, '.'); spin(48, up, True, 0.65); s.hit('cy', 48, 8, 'x......|.......', 0.7); s.hit('gg', 56, 1, 'x......', 0.5); s.pad(56, 'E7 E7', ('v1', 'v2', 'va', 'vc'), (76, 71, 62, 52), 't')
    return looped(s, 4, piano=1.1, kit=1, loud=-16)


def toccata(looped):
    """A keeper who is quicker than anybody: a piano that never breathes, and over it a hymn that is in no hurry at all."""
    s = new('Sans reprendre haleine', 200, 3, -3); A = 'Cm Cm Ab Ab Fm Fm G7 G7'; B = 'Eb Eb Bb Bb Cm Cm Ab G'; C = 'Fm Fm Cm Cm D7 D7 G G'
    fire = [0, 2, 3, 4, 3, 2]; hymn = 'G4:3~ | C5:3 | Eb5:3~ | D5:1~ C5:2 | F5:3~ | Eb5:1~ D5:1~ C5:1 | B4:3~ | D5:3'; song = 'Eb5:3~ | G5:3 | F5:3~ | D5:3 | Eb5:3~ | C5:3 | Ab5:3 | G5:3'; last = 'Ab5:3~ | C6:3 | G5:3~ | Eb5:3 | F#5:3~ | A5:3 | G5:3~ | B5:3'
    def run(bar, ch, loud=0.45, full=False):
        n = len(ch.split()); s.run(bar, ch, 'pn', fire, step=0.5, low=60, art='.'); s.comp(bar, ch, 'b_fb_f', art='.')
        if full: s.run(bar, ch, 'vc', [0, 2, 1, 2, 0, 2], low=38, art='.'); s.bass(bar, ch, ('cb',), [0, 1.5], 38, '.'); s.hit('bd', bar, n, 'X..x..', loud * 1.3); s.hit('sn', bar, n, 'x.xx.x|x.xxxx', loud * 0.7)
    s.say('pn pl', 0, 'f'); run(0, 'Cm Cm Cm Cm'); s.say('hn cs', 4, 'f'); s.line('cs', 4, hymn, -12); run(4, A); s.voices(12, hymn, ('cs', -12), ('hn', 0)); s.say(STRINGS, 12, 'f'); run(12, A, 0.45, True); s.run(12, A, 'va', ['_', 2, 3, '_', 2, 3], low=52, art='.')
    s.voices(20, song, ('v1', 0), ('cl', -12)); s.say('cl', 20, 'f'); run(20, B, 0.5, True); s.pad(20, B, ('v2', 'va'), (67, 60), 't'); s.voices(28, last, ('v1', 0), ('ob', 0)); s.say('ob tb', 28, 'f'); run(28, C, 0.55, True); s.pad(28, C, ('v2', 'va'), (67, 60), 't'); s.pad(28, C, ('tb',), (53,), '-')
    # The hands alone.
    s.line('pn', 36, 'C6:.5. B5:.5. C6:.5. G5:.5. Eb5:.5. C5:.5. | F#5:.5. G5:.5. Ab5:.5. G5:.5. D5:.5. B4:.5. | C6:.5. D6:.5. Eb6:.5. C6:.5. G5:.5. Eb5:.5. | F6:.5. Eb6:.5. D6:.5. C6:.5. B5:.5. Ab5:.5. | G5:.5. Ab5:.5. B5:.5. C6:.5. D6:.5. Eb6:.5. | F6:.5. D6:.5. B5:.5. Ab5:.5. F5:.5. D5:.5. | B4:.5. D5:.5. F5:.5. G5:.5. B5:.5. D6:.5. | F6:1! D6:1! B5:1!'); s.line('pl', 36, 'C3:1. r:2 | G2:1. r:2 | C3:1. r:2 | Ab2:1. r:2 | G2:1. r:2 | G2:1. r:2 | G2:1. r:2 | G2:1! G2:1! G2:1!'); s.hit('tk', 36, 8, 'x.....', 0.4); s.swell(44, 0.9, 'mid')
    s.say(STRINGS + ' tp hn tb tu ti', 44, 'ff'); s.voices(44, hymn, ('tp', 0), ('hn', 0), ('tb', -12)); s.run(44, A, 'v1', [2, 4, 5, 6, 5, 4], low=67, art='.'); s.run(44, A, 'v2', [1, 3, 4, 5, 4, 3], low=60, art='.'); s.bass(44, A, ('tu',), None, 36); run(44, A, 0.7, True); s.hit('cy', 44, 8, 'x..|...|...|...', 0.7)
    s.voices(52, song, ('v1', 12), ('tp', 0), ('hn', -12)); s.pad(52, B, ('v2', 'va', 'tb'), (70, 62, 55), 't'); s.bass(52, B, ('tu',), None, 36); run(52, B, 0.7, True); s.voices(60, last, ('v1', 12), ('tp', 0), ('hn', -12)); s.pad(60, C, ('v2', 'va', 'tb'), (70, 62, 55), 't'); s.bass(60, C, ('tu',), None, 36); run(60, C, 0.75, True); s.hit('cy', 60, 8, 'x..|...|...|...', 0.7)
    s.line('ti', 68, 'C3:.5! C3:.5 G2:.5. C3:1! G2:.5. | C3:.5! C3:.5 G2:.5. C3:1! G2:.5.'); run(68, 'Cm Cm', 0.5)
    return looped(s, 4, piano=1.2, kit=0.9, loud=-16)


PLACES = dict(hearth=hearth, market=market, evening=evening, crypt=crypt, works=works, hollow=hollow, giant=giant, spell=spell, toccata=toccata)
