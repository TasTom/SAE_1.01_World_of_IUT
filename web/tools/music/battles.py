"""Un combat par grande region : le caractere du pays, pousse au galop.

Une forme commune (entree, air, tutti, second air, accalmie, tutti), mais a chacun sa mesure,
son moteur rythmique et ses solistes. `engine(s, bar, chords, full)` ecrit le moteur.
"""
import re
from score import Score, near, pitch

STRINGS = 'v1 v2 va vc cb'


def fight(looped, title, bpm, beats, sharps, *, A, tune, B, wide, engine, lead, tutti, sing, calm, over=None, form='iAABcAB', choir=False, brass=(57, 50), loud=-16.5, harp=0.06):
    s = Score(title, bpm, beats, sharps); seen = set()
    for text in (tune, wide):
        bars = text.split('|'); assert len(bars) == 8, (title, len(bars))
        for i, one in enumerate(bars):
            sizes = [float(re.fullmatch(r'[^:]+:(\d*(?:\.\d+)?)[!~^.-]*', token).group(1)) for token in one.split()]
            assert abs(sum(sizes) - beats) < 1e-6, (title, i + 1, one)
    def play(bar, text, who, how='f'):
        for part, shift in who: s.say(part, bar, how); s.line(part, bar, text, shift)
    bar = 0
    for part in form:
        again = part in seen; seen.add(part)
        if part == 'i':
            s.say(STRINGS + ' ti', bar, 'f'); engine(s, bar, ' '.join(A.split()[:1] * 3 + B.split()[-1:]), False); bar += 4
        elif part == 'A':
            engine(s, bar, A, again); play(bar, tune, tutti if again else lead)
            if again:
                if not any(p == 'tb' for p, _ in tutti): s.say('tb', bar, 'mf'); s.pad(bar, A, ('tb',), (brass[1],), '!')
                if over: s.say(over[0], bar, 'f'); s.line(over[0], bar, over[1])
            bar += 8
        elif part == 'B':
            engine(s, bar, B, again); play(bar, wide, sing + ([('tp', sing[0][1] - 12)] if again and not any(p == 'tp' for p, _ in sing) else []))
            s.say('hn', bar, 'mf')
            if not any(p == 'hn' for p, _ in sing): s.pad(bar, B, ('hn',), (brass[0],), '-')
            if choir: s.say('so al te ba', bar, 'f'); s.pad(bar, B, ('so', 'al', 'te', 'ba'), (75, 67, 58, 48))
            bar += 8
        else: calm(s, bar); s.say(STRINGS + ' ti', bar + 2, 'cresc'); s.say(STRINGS + ' ti', bar + 4, 'f'); bar += 4
    return looped(s, loud=loud, harp=harp)


def timpani(s, bar, chords, text, tonic):
    """The drums follow the harmony: tonic, else fifth, else the root of the chord."""
    home = pitch(tonic); fifth = home + 7 if home + 7 <= 57 else home - 5
    for at, _, root, tones in s.harmony(bar, chords):
        note = next((n for n in (home, fifth) if n % 12 in tones), near(root, 45))
        s.drum(round(at / s.beats), 1, text, note if note >= 38 else note + 12)


def gallop(s, bar, chords, low=38, vc=(0, 0, 2, 0, 1, 0, 2, 0), cb=(0, 1.5, 3), low_cb=38):
    """The motor of the low strings, in quavers."""
    s.run(bar, chords, 'vc', list(vc), low=low, art='.'); s.bass(bar, chords, ('cb',), list(cb), low_cb, '.')


def marsh(looped):
    def engine(s, bar, chords, full):
        gallop(s, bar, chords, 43, (0, 2, 1, 2, 0, 2), (0, 2)); s.say('bc', bar, 'f'); s.run(bar, chords, 'bc', [0, '_', 2, '_', 1, '_'], low=43, art='.')
        s.run(bar, chords, 'va', ['_', 2, 3, '_', 2, 3], low=52, art='.'); timpani(s, bar, chords, 'X...xx' if full else 'X.....', 'G2')
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4, 3, 2], low=57, art='.')
    def calm(s, bar):
        s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Gm Eb Cm D', ('v1', 'v2'), (74, 67), 't'); s.say('eh', bar, 'f'); s.line('eh', bar, 'G4:2~ Bb4:1 | Bb4:2~ G4:1 | Eb4:1~ G4:1~ C5:1 | A4:3'); gallop(s, bar, 'Gm Eb Cm D', 43, (0, '_', '_', 0, '_', 2), (0,)); s.say('ti', bar, 'mf'); s.drum(bar, 4, 'x...xx', 'D3')
    return fight(looped, 'Marches noyees, combat', 172, 3, -2, A='Gm Gm Eb D Gm Cm D Gm', B='Eb Bb F Gm Eb Cm D D', engine=engine, calm=calm, choir=True,
        tune='G4:1.5! Bb4:.5 D5:1 | C5:1 Bb4:1 G4:1 | G4:1.5! Bb4:.5 Eb5:1 | D5:2 A4:1 | G4:1.5! Bb4:.5 D5:1 | Eb5:1 D5:1 C5:1 | D5:1 C5:.5 A4:.5 F#4:1 | G4:3', wide='G5:2~ Bb5:1 | F5:2~ D5:1 | C5:1~ F5:1~ A5:1 | G5:3 | Bb5:2~ G5:1 | Eb5:1~ G5:1~ C6:1 | A5:2~ F#5:1 | A5:3',
        lead=[('eh', 0), ('cl', 0)], tutti=[('hn', 0), ('tp', 0), ('v1', 12)], sing=[('v1', 0), ('ob', 0)], over=('fl', 'r:1 D6:.5. G6:.5. D6:1. | r:3 | r:1 Bb5:.5. Eb6:.5. G6:1. | r:3 | r:1 D6:.5. G6:.5. D6:1. | r:3 | r:1 A5:.5. C6:.5. D6:1. | G6:1! r:2'), form='iAABcABAB')


def coast(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 2, '_'], low=43, art='.'); s.run(bar, chords, 'va', ['_', '_', 2, 3, 2, '_'], low=52, art='.'); s.run(bar, chords, 'v2', ['_', '_', 3, 4, 3, '_'], low=57, art='.'); timpani(s, bar, chords, 'X.x.x.' if full else 'X...x.', 'G2')
        s.say('tu', bar, 'mf'); s.bass(bar, chords, ('tu',), [0], 36, '.')
    def calm(s, bar):
        s.say('hn', bar, 'f'); s.line('hn', bar, 'G3:3~ | D4:3 | F4:2~ D4:1 | A3:3'); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'G G F D', ('v1', 'v2', 'va'), (79, 71, 62), 't'); s.run(bar, 'G G F D', 'vc', [0, 2, 3, 4, 3, 2], low=43); s.bass(bar, 'G G F D'); s.say('ti', bar, 'mf'); s.drum(bar, 4, 'x.....', 'G2')
    return fight(looped, 'Cote des lanternes, combat', 188, 3, 0, A='G G F G C G F G', B='Em D C G Em D F D', engine=engine, calm=calm,
        tune='G4:1! B4:.5. C5:.5. D5:1 | G5:1! D5:1 B4:1 | A4:1! C5:.5. D5:.5. F5:1 | D5:2 B4:1 | E5:1! E5:.5. D5:.5. C5:1 | D5:1! B4:1 G4:1 | A4:.5. B4:.5. C5:1 F4:1 | G4:2! r:1', wide='E5:2~ G5:1 | F#5:2~ D5:1 | E5:1~ G5:1~ C6:1 | B5:3 | G5:2~ B5:1 | A5:1.5~ F#5:.5~ D5:1 | C5:1~ F5:1~ A5:1 | A5:2 F#5:1',
        lead=[('vs', 0), ('pc', 24)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('hn', -12)], over=('pc', 'r:1 D6:.5. G6:.5. B6:1. | r:3 | r:1 C6:.5. F6:.5. A6:1. | r:1 G6:.5. B6:.5. D7:1. | r:1 E6:.5. G6:.5. C7:1. | r:3 | r:1 F6:.5. A6:.5. C7:1. | G6:1! r:2'), form='iAABAcABA')


def desert(looped):
    def engine(s, bar, chords, full):
        gallop(s, bar, chords, 38, (0, '_', 0, 2, 0, '_', 2, 0), (0, 1.5, 3)); timpani(s, bar, chords, 'X.xxX.x.' if full else 'x..xx.x.', 'D3'); s.run(bar, chords, 'va', [2, 3, 2, 3, 4, 3, 2, 3], low=50, art='.')
        if full: s.run(bar, chords, 'v2', [3, 3, 4, 3, 3, 4, 3, 4], low=57, art='.')
    def calm(s, bar):
        s.say('vs', bar, 'f'); s.line('vs', bar, 'A5:1.5~ Bb5:.5~ A5:.5~ G5:.5~ F#5:1 | G5:1~ F5:.5~ Eb5:.5~ D5:2 | Eb5:1.5~ G5:.5~ C6:1~ Bb5:1 | A5:4'); s.line('va', bar, 'D4:4 | D4:4 | Eb4:4 | D4:4', art='t'); s.say('vc cb', bar, 'mf'); gallop(s, bar, 'D5 D5 Eb D5', 38, (0, '_', '_', 2, 0, '_', '_', '_'), (0,)); s.drum(bar, 4, 'x..xx.x.', 'D3')
    return fight(looped, 'Sables de verre, combat', 138, 4, -2, A='D Eb D Cm D Gm Eb D', B='Gm Cm D Gm Eb Cm Eb D', engine=engine, calm=calm, brass=(58, 50),
        tune='D5:1! C5:.5. Bb4:.5. A4:1 F#4:1 | G4:1! Bb4:1 Eb5:1.5 D5:.5 | C5:.5. Bb4:.5. A4:.5. G4:.5. F#4:1 A4:1 | G4:3 r:1 | D5:1! C5:.5. Bb4:.5. A4:1 D5:1 | D5:.5. C5:.5. Bb4:1 G4:1 Bb4:1 | G4:.5. A4:.5. Bb4:.5. A4:.5. G4:.5. F4:.5. Eb4:1 | D4:2! r:2', wide='D5:2~ G5:1.5~ F5:.5 | Eb5:2~ C5:2 | F#5:1.5~ G5:.5~ A5:1~ F#5:1 | G5:3 r:1 | Bb5:1.5~ A5:.5~ G5:1~ Eb5:1 | C5:1~ Eb5:1~ G5:2 | Bb5:.5~ A5:.5~ G5:1~ F5:.5~ G5:.5~ Eb5:1 | D5:3 r:1',
        lead=[('ob', 0), ('cl', 0)], tutti=[('tp', 0), ('v1', 12), ('ob', 0)], sing=[('v1', 0), ('hn', -12)])


def snow(looped):
    def engine(s, bar, chords, full):
        gallop(s, bar, chords, 40, (0, 0, 2, 0, 0, 2, 0, 1), (0, 1.5, 2.5), 40); s.say('gl', bar, 'f' if full else 'mf'); s.run(bar, chords, 'gl', [4, '_', 3, '_', 5, '_', 3, '_'], low=79)
        s.run(bar, chords, 'v2', [0, 1, 2, 1], step=0.25, low=60) if full else s.pad(bar, chords, ('v2',), (71,), 't'); s.run(bar, chords, 'va', [2, '_', 2, 3], low=52, art='.'); timpani(s, bar, chords, 'X.....x.' if not full else 'X..x..x.', 'E3')
    def calm(s, bar):
        s.say('so al te ba', bar, 'mp'); s.pad(bar, 'Em C Am B', ('so', 'al', 'te', 'ba'), (76, 67, 59, 47)); s.say('vb gl', bar, 'f'); s.run(bar, 'Em C Am B', 'vb', [4, 3, 2, 3], step=1, low=64); s.pad(bar, 'Em C Am B', ('v1', 'v2'), (83, 76), 't'); s.bass(bar, 'Em C Am B'); s.drum(bar, 4, 'x.......', 'E3')
    return fight(looped, 'Couronne de givre, combat', 140, 4, 1, A='Em C G D Am Em C B', B='Am D G C Am Em C B', engine=engine, calm=calm, choir=True, brass=(59, 52),
        tune='E4:1.5! B4:1.5 E5:1 | G5:1.5 F#5:.5 E5:1 C5:1 | D5:1.5! B4:1.5 G4:1 | A4:3 r:1 | C5:1.5! E5:1.5 A4:1 | B4:1 E5:1 G5:2 | F#5:1 E5:1 C5:1 E5:1 | Eb5:3 r:1', wide='C6:2~ A5:1~ E5:1 | F#5:2~ A5:2 | B5:2~ G5:1~ D5:1 | E5:3 r:1 | A5:1.5~ B5:.5~ C6:2 | B5:2~ G5:2 | E5:1~ G5:1~ C6:1~ E6:1 | Eb6:3 r:1',
        lead=[('vs', 12), ('hn', -12)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], loud=-17)


def sylve(looped):
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 0, 0, 2, 0, 0, 1, 2], low=43, art='.'); s.say('tu', bar, 'f'); s.bass(bar, chords, ('cb', 'tu'), [0, 2, 3], 38, '!'); timpani(s, bar, chords, 'X..xX.xx' if full else 'X...X.x.', 'A2'); s.run(bar, chords, 'va', [2, '_', 3, 2, '_', 3, 2, 3], low=52, art='.')
        if full: s.pad(bar, chords, ('v2',), (69,), 't')
    def calm(s, bar):
        s.say('ti', bar, 'f'); s.drum(bar, 4, 'X..xx.x.', 'A2'); s.say('te ba', bar, 'f'); s.line('ba', bar, 'A2:2! E3:2! | G2:2! D3:2! | A2:2! E3:2! | E3:3! r:1'); s.line('te', bar, 'A3:2! C4:2! | B3:2! D4:2! | C4:2! E4:2! | B3:3! r:1'); s.say('fl', bar, 'f'); s.line('fl', bar, 'r:2 E6:.25 D6:.25 E6:.5 A6:1 | r:4 | r:2 E6:.25 G6:.25 A6:.5 E6:1 | r:4'); s.bass(bar, 'Am G Am E', ('cb',), [0, 2], 38); s.pad(bar, 'Am G Am E', ('v1', 'v2'), (76, 69), 't')
    return fight(looped, 'Sylve des geants, combat', 116, 4, 0, A='Am D Am G Am D F E', B='F C G Am F C Dm E', engine=engine, calm=calm, choir=True, brass=(57, 52), loud=-16,
        tune='A3:1! C4:.5. D4:.5. E4:1.5! D4:.5 | F#4:1.5! E4:.5 D4:1 A3:1 | C4:1! D4:.5. E4:.5. A4:1.5! G4:.5 | G4:1 D4:1 B3:2 | A3:1! C4:.5. D4:.5. E4:1.5! A4:.5 | A4:1.5! F#4:.5 D4:1 F#4:1 | F4:1! A4:1 C5:1 A4:1 | B4:3! r:1', wide='C5:2~ F5:1.5~ A5:.5 | G5:3~ E5:1 | D5:2~ G5:1~ B5:1 | A5:3 r:1 | C6:2~ A5:1~ F5:1 | G5:2~ E5:2 | F5:1~ A5:1~ D6:2 | B5:3 r:1',
        lead=[('hn', 0), ('bn', -12)], tutti=[('hn', 0), ('tp', 0), ('tb', -12), ('v1', 12)], sing=[('v1', 0), ('cl', 0)], form='iAABcA')


def cinders(looped):
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 0, 2, 0, 0, 2, 0, 2, 0, 1], low=36, art='.'); s.bass(bar, chords, ('cb',), [0, 1.5, 3, 4], 36, '.'); timpani(s, bar, chords, 'X..X..X.X.' if full else 'X..x..X.x.', 'F2'); s.run(bar, chords, 'va', [2, '_', '_', 3, '_', '_', 2, '_', 3, '_'], low=52, art='!')
        s.say('xy', bar, 'f' if full else 'mf'); s.run(bar, chords, 'xy', ['_', '_', '_', '_', '_', '_', 3, 3, 4, '_'], low=72)
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4, 3, 2, 3, 2, 4, 3], low=57, art='.')
    def calm(s, bar):
        s.say('tb', bar, 'mf'); s.line('tb', bar, 'F3:5~ | Gb3:5 | F3:5~ | E3:5'); s.pad(bar, 'Fm Gb Fm C', ('v1', 'v2', 'va'), (77, 70, 60), 't'); s.drum(bar, 4, 'X..x..x.x.', 'F2'); s.bass(bar, 'Fm Gb Fm C'); s.say('bn bc', bar, 'f'); s.run(bar, 'Fm Gb Fm C', 'bc', [0, '_', 1, 2, '_', 1, 0, '_', 2, '_'], low=41, art='.')
    return fight(looped, 'Terres de scories, combat', 164, 5, -4, A='Fm Fm Db C Fm Fm Bbm C', B='Db Ab Bbm C Db Ab Gb C', engine=engine, calm=calm, brass=(60, 48), loud=-16,
        tune='F3:1.5! C4:1.5! Bb3:1 Ab3:1 | F3:1.5! Ab3:1.5 C4:2 | Db4:1.5! F4:1.5! Eb4:1 Db4:1 | C4:1.5! G3:1.5 E3:2 | F3:1.5! C4:1.5! Db4:1 C4:1 | F4:1.5! C4:1.5 Ab3:2 | Bb3:1.5! Db4:1.5! F4:1 Db4:1 | C4:3! r:2', wide='F5:2~ Ab5:2~ F5:1 | Eb5:3~ C5:2 | Db5:2~ F5:2~ Bb5:1 | G5:4 r:1 | Ab5:2~ F5:2~ Db5:1 | C5:2~ Eb5:2~ Ab5:1 | Gb5:2~ Bb5:2~ Db6:1 | C6:4 r:1',
        lead=[('tb', 0), ('bn', 0)], tutti=[('tb', 0), ('hn', 12), ('tp', 12), ('v1', 24)], sing=[('v1', 0), ('hn', -12)])


def mists(looped):
    def engine(s, bar, chords, full):
        s.say('vb', bar, 'f'); s.run(bar, chords, 'vb', [0, 2, 3, 4, 3, 2, 3, 2], low=57); gallop(s, bar, chords, 41, (0, '_', 0, 2, '_', 0, 2, '_'), (0, 1.5), 39); s.run(bar, chords, 'va', [2, 3, 2, 3], low=52, art='.'); timpani(s, bar, chords, 'X..x..x.' if full else 'X.......', 'C3')
        if full: s.run(bar, chords, 'v2', [1, 2, 3, 2], step=0.25, low=60)
    def calm(s, bar):
        s.say('so', bar, 'mf'); s.line('so', bar, 'Eb5:3~ D5:1 | C5:4 | D5:2~ F5:2 | D5:4'); s.say('al te', bar, 'mp'); s.pad(bar, 'Cm Ab Bb G', ('al', 'te'), (63, 56)); s.pad(bar, 'Cm Ab Bb G', ('v1', 'v2'), (79, 72), 't'); s.bass(bar, 'Cm Ab Bb G'); s.run(bar, 'Cm Ab Bb G', 'vb', [4, 3, 2, 3], step=1, low=60); s.drum(bar, 4, 'x.......', 'C3')
    return fight(looped, 'Hautes brumes, combat', 134, 4, -3, A='Cm Ab Eb Bb Cm Ab Fm G', B='Ab Bb Eb Cm Ab Bb F G', engine=engine, calm=calm, choir=True, brass=(60, 51), loud=-17,
        tune='G4:1.5! C5:1.5 Eb5:1 | Eb5:1 D5:1 C5:2 | Bb4:1.5! Eb5:1.5 G5:1 | F5:3 r:1 | G5:1.5! Eb5:1.5 C5:1 | Eb5:1 C5:1 Ab4:2 | C5:1.5! Ab4:.5 F4:1 Ab4:1 | B4:3 r:1', wide='C5:1~ Eb5:1~ Ab5:2 | F5:2~ D5:2 | G5:1~ Bb5:1~ Eb6:2 | D6:1~ C6:3 | Ab5:1~ C6:1~ Eb6:2 | D6:2~ Bb5:2 | A5:1~ C6:1~ F6:2 | D6:3 r:1',
        lead=[('cl', 0), ('vs', 12)], tutti=[('v1', 12), ('tp', 0), ('cl', 0)], sing=[('v1', 0), ('fl', 0)])


def moor(looped):
    def engine(s, bar, chords, full):
        s.line('vc', bar, ' | '.join(['D3+A3:1! D3+A3:.5. D3+A3:.5. D3+A3:1!'] * len(chords.split()))); s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); timpani(s, bar, chords, 'X.xxx.' if full else 'X..xx.', 'D3'); s.run(bar, chords, 'va', [2, 3, 2, 3, 4, 3], low=52, art='.')
        if full: s.pad(bar, chords, ('v2',), (69,), 't')
    def calm(s, bar):
        s.say('eh', bar, 'f'); s.line('eh', bar, 'D5:1.5~ C5:.5~ A4:1 | G4:1~ E4:2 | E4:1~ A4:.5~ G4:.5~ E4:1 | E4:3'); s.line('vc', bar, 'D3+A3:3 | C3+G3:3 | A2+E3:3 | A2+E3:3'); s.drum(bar, 4, 'x..xx.', 'D3'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'D C Am A', ('v1', 'v2'), (78, 69), 't')
    return fight(looped, 'Hautes-Landes, combat', 168, 3, 1, A='D C G D D C Am D', B='G D C G D C Am D', engine=engine, calm=calm, brass=(57, 50),
        tune='D4:1! F#4:.5. G4:.5. A4:1 | C5:1! B4:.5. G4:.5. E4:1 | D4:.5. G4:.5. B4:.5. D5:.5. B4:1 | A4:2 A4:1 | D5:1! C5:.5. A4:.5. F#4:1 | G4:1! E4:.5. G4:.5. C5:1 | E4:.5. A4:.5. G4:.5. E4:.5. E4:1 | D4:2! r:1', wide='B4:1~ D5:2 | A5:2~ F#5:1 | E5:1~ G5:1~ C6:1 | B5:3 | A5:1~ D6:1~ A5:1 | G5:2~ E5:1 | C5:1~ E5:1~ A5:1 | F#5:3',
        lead=[('vs', 12), ('fl', 12)], tutti=[('v1', 12), ('hn', 0), ('tp', 0), ('vs', 24)], sing=[('v1', 0), ('hn', -12)], form='iAABcABAB')


def harvest(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.run(bar, chords, 'vc', [0, 2], step=1, low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, 2], low=54, art='.'); s.run(bar, chords, 'v2', ['_', 3, 4, 3], low=57, art='.'); timpani(s, bar, chords, 'X.xxX.x.' if full else 'X...X.x.', 'D3')
        s.say('mb', bar, 'f'); s.run(bar, chords, 'mb', [0, 2, 3, 2, 4, 2, 3, 2], low=57)
    def calm(s, bar):
        s.say('cl bn', bar, 'f'); s.line('cl', bar, 'B4:.5. D5:.5. F#5:.5. D5:.5. B4:1 F#4:1 | G4:.5. B4:.5. E5:.5. B4:.5. G4:2 | F#4:.5. A#4:.5. C#5:.5. A#4:.5. F#5:1 C#5:1 | E5:3 r:1'); s.line('bn', bar, 'B2:2 F#3:2 | E3:2 B2:2 | F#3:2 C#3:2 | A2:3 r:1'); s.drum(bar, 4, 'X.x.X.xx', 'B2'); s.say('v2 va', bar, 'mp'); s.pad(bar, 'Bm Em F# A', ('v2', 'va'), (66, 59), 't')
    return fight(looped, 'Terrasses blondes, combat', 158, 4, 2, A='D D G A D G A D', B='Bm A G D Bm Em G A', engine=engine, calm=calm, brass=(59, 50),
        tune='D5:.5. F#5:.5. A5:.5. F#5:.5. D5:1 A4:1 | D5:.5. E5:.5. F#5:.5. G5:.5. A5:1 F#5:1 | B5:.5. A5:.5. G5:.5. F#5:.5. G5:1 B5:1 | A5:.5. G5:.5. F#5:.5. E5:.5. E5:2 | D5:.5. F#5:.5. A5:.5. F#5:.5. D6:1 A5:1 | B5:.5. D6:.5. B5:.5. G5:.5. B5:1 G5:1 | A5:.5. G5:.5. F#5:.5. E5:.5. C#5:1 E5:1 | D5:2! r:2', wide='F#5:1.5~ E5:.5~ D5:1~ B4:1 | C#5:2~ E5:2 | D5:1.5~ E5:.5~ G5:1~ B5:1 | A5:3 r:1 | D6:1.5~ C#6:.5~ B5:1~ F#5:1 | G5:2~ E5:2 | B4:1~ D5:1~ G5:1~ B5:1 | A5:3 r:1',
        lead=[('vs', 0)], tutti=[('v1', 0), ('pc', 12), ('tp', -12)], sing=[('v1', 0), ('hn', -12)], over=('fl', 'r:2 A5:.5. D6:.5. F#6:1. | r:4 | r:2 B5:.5. D6:.5. G6:1. | r:2 A5:.5. C#6:.5. E6:1. | r:2 A5:.5. D6:.5. F#6:1. | r:4 | r:2 A5:.5. C#6:.5. E6:1. | D6:1! r:3'))


def bones(looped):
    G = 'Cm G/B Bb F/A Ab Cm/G Fm G'
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 2, 1, 2, 0, 1], low=43, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 40, '!'); timpani(s, bar, chords, 'X.X.xx' if full else 'X...x.', 'C3'); s.run(bar, chords, 'va', [2, '_', 3, 2, '_', 3], low=52, art='.')
        if full: s.run(bar, chords, 'v2', [3, 2, 1, 2, 3, 4], low=57, art='.')
        s.say('bl', bar, 'f'); s.line('bl', bar, 'C5:3 | r:3 | r:3 | r:3'); s.say('tu', bar, 'f'); s.bass(bar, chords, ('tu',), [0], 36)
    def calm(s, bar):
        s.say('cs', bar, 'f'); s.line('cs', bar, 'Eb4:2~ C4:1 | D4:1.5~ C4:.5~ Bb3:1 | Ab3:1~ C4:1~ F4:1 | D4:3'); s.say('al te ba', bar, 'mp'); s.pad(bar, 'Cm Bb Fm G', ('al', 'te', 'ba'), (63, 55, 48)); s.bass(bar, 'Cm Bb Fm G'); s.drum(bar, 4, 'x.....', 'C3'); s.line('bl', bar, 'C5:3 | r:3 | r:3 | G4:3')
    return fight(looped, 'Grand Ossuaire, combat', 150, 3, -3, A=G, B='Ab Eb Fm Cm Ab Bb G G', engine=engine, calm=calm, choir=True, brass=(60, 48), loud=-16,
        tune='C4:1.5! D4:.5 Eb4:1 | D4:2 B3:1 | D4:1.5! Eb4:.5 F4:1 | C4:3 | Eb4:1.5! F4:.5 Ab4:1 | G4:2 Eb4:1 | F4:1! Ab4:1 C5:1 | B4:3!', wide='C6:2~ Ab5:1 | Bb5:2~ G5:1 | Ab5:1~ G5:1~ F5:1 | G5:3 | C6:1.5~ Bb5:.5~ Ab5:1 | D6:2~ Bb5:1 | B5:1~ D6:1~ F6:1 | D6:3',
        lead=[('hn', 0), ('cs', 0)], tutti=[('hn', 0), ('tb', -12), ('v1', 12), ('tp', 0)], sing=[('v1', 0), ('ob', -12)], form='iAABcABA')


def glow(looped):
    dance = [0, '_', 2, 3, '_', 4, 3, 2]
    def engine(s, bar, chords, full):
        s.say('mb', bar, 'f'); s.run(bar, chords, 'mb', dance, low=53); s.bass(bar, chords, ('cb',), [0, 1.5, 3], 40, '.'); s.run(bar, chords, 'vc', [0, '_', '_', 0, '_', '_', 2, '_'], low=41, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, '_', 2, 3, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X..x..x.' if full else 'x.....x.', 'F2')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2], low=60, art='.'); s.say('gl', bar, 'f'); s.run(bar, chords, 'gl', [5, '_', '_', 4, '_', '_', 3, '_'], low=79)
    def calm(s, bar):
        s.run(bar, 'Dm Bb F C', 'mb', dance, low=53); s.say('vb', bar, 'f'); s.run(bar, 'Dm Bb F C', 'vb', [4, 3, 2, 3], step=1, low=60); s.say('bc', bar, 'f'); s.bass(bar, 'Dm Bb F C', ('bc',), [0, 1.5, 3], 43, '.'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Dm Bb F C', ('v1', 'v2'), (77, 70), 't'); s.drum(bar, 4, 'x.......', 'F2')
    return fight(looped, 'Lueurs profondes, combat', 144, 4, 0, A='Dm G Dm C Dm G F Em', B='F G Am Em F G Bb C', engine=engine, calm=calm, brass=(57, 50), loud=-17,
        tune='D5:1.5! A4:1.5 F4:1 | G4:1 B4:1 D5:2 | F5:1.5! E5:1.5 D5:1 | C5:1 E5:1 G4:2 | D5:1.5! A4:1.5 D5:1 | G5:1 D5:1 B4:2 | A4:1.5! C5:1.5 F5:1 | E5:3 r:1', wide='A5:1.5~ B5:.5~ C6:2 | D6:2~ B5:2 | C6:1.5~ B5:.5~ A5:1~ E5:1 | G5:3 r:1 | F5:1.5~ A5:.5~ C6:2 | B5:1~ D6:1~ G5:2 | F5:1~ Bb5:1~ D6:2 | C6:3 r:1',
        lead=[('cl', 0), ('ob', 0)], tutti=[('v1', 12), ('tp', 0), ('cl', 0)], sing=[('v1', 0), ('fl', 0)])


def autumn(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0], 40, '!'); s.run(bar, chords, 'vc', [0, 1, 2, 3, 2, 1], low=43, art='.'); s.run(bar, chords, 'va', ['_', '_', 2, 3, 2, 3], low=54, art='.'); timpani(s, bar, chords, 'X...x.' if full else 'X.....', 'B2')
        if full: s.run(bar, chords, 'v2', ['_', '_', 3, 4, 3, 4], low=57, art='.'); s.say('fl', bar, 'f'); s.run(bar, chords, 'fl', [2, 3, 4, 5, 4, 3], low=74)
    def calm(s, bar):
        s.say('cs', bar, 'f'); s.line('cs', bar, 'B3:2~ D4:1 | G3:1~ B3:1~ E4:1 | C#4:2~ E4:1 | A#3:3'); s.say('hp', bar, 'f'); s.run(bar, 'Bm Em A F#', 'hp', [0, 2, 3, 4, 3, 2], low=45); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Bm Em A F#', ('v1', 'v2'), (78, 71), 't'); s.bass(bar, 'Bm Em A F#'); s.drum(bar, 4, 'x.....', 'B2')
    return fight(looped, 'Futaie rousse, combat', 184, 3, 2, A='Bm Bm G A D Em F# Bm', B='G A D Bm Em A D F#', engine=engine, calm=calm, brass=(59, 52), harp=0.08,
        tune='F#4:1! B4:1 D5:1 | C#5:1.5! B4:.5 F#4:1 | G4:1! B4:1 E5:1 | C#5:3 | A4:1! D5:1 F#5:1 | G5:1.5! F#5:.5 E5:1 | C#5:1! E5:1 A#4:1 | B4:3!', wide='D6:2~ B5:1 | C#6:2~ A5:1 | F#5:1~ A5:1~ D6:1 | B5:3 | G5:1~ B5:1~ E6:1 | C#6:2~ A5:1 | F#5:1~ A5:1~ D6:1 | C#6:3',
        lead=[('cl', 0), ('vs', 12)], tutti=[('v1', 12), ('hn', -12), ('tp', 0)], sing=[('v1', 0), ('ob', -12)], form='iAABcABAB')


def reef(looped):
    def engine(s, bar, chords, full):
        s.say('hp', bar, 'f'); s.run(bar, chords, 'hp', [0, 2, 3, 4, 5, 4, 3, 2], low=45); s.run(bar, chords, 'vc', [0, 1, 2, 3, 2, 1, 2, 1], low=41, art='.'); s.bass(bar, chords, ('cb',), [0, 2.5], 38, '!'); timpani(s, bar, chords, 'X....xx.' if full else 'X....x..', 'D3'); s.run(bar, chords, 'va', [2, 3, 4, 3], low=50, art='.')
        if full: s.run(bar, chords, 'v2', [0, 1, 2, 3, 4, 3, 2, 1], step=0.25, low=57)
    def calm(s, bar):
        s.say('eh', bar, 'f'); s.line('eh', bar, 'D5:3~ Bb4:1 | A4:4 | Bb4:1~ D5:1~ F5:2 | E5:4'); s.run(bar, 'Bb F Gm C', 'hp', [0, 2, 3, 5, 6, 5, 3, 2], low=41); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'Bb F Gm C', ('v1', 'v2', 'va'), (77, 70, 62), 't'); s.bass(bar, 'Bb F Gm C'); s.drum(bar, 4, 'x.......', 'F2')
    return fight(looped, 'Mer partie, combat', 126, 4, -1, A='Dm Bb F C Dm Bb Gm A', B='Bb C F Dm Gm Dm Eb A', engine=engine, calm=calm, choir=True, brass=(57, 50), harp=0.07,
        tune='A4:1! D5:1.5 E5:.5 F5:1 | F5:1.5 E5:.5 D5:1 Bb4:1 | C5:1! F5:1.5 G5:.5 A5:1 | G5:3 r:1 | A5:1.5! G5:.5 F5:1 D5:1 | F5:1.5 E5:.5 D5:1 Bb4:1 | G4:1! Bb4:1 D5:1 G5:1 | E5:3 r:1', wide='D5:2~ F5:1~ Bb5:1 | G5:2~ E5:2 | A5:2~ C6:1~ F6:1 | D6:3 r:1 | Bb5:1.5~ A5:.5~ G5:1~ D5:1 | F5:2~ A5:2 | G5:1~ Bb5:1~ Eb6:2 | C#6:3 r:1',
        lead=[('hn', -12), ('ob', 0)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], form='iAABcA')


def clock(looped):
    def engine(s, bar, chords, full):
        s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', [0, 3, 2, 3], low=72); s.bass(bar, chords, ('cb',), [0, 1, 2, 3], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 0, 0, 2, '_'], low=43, art='.'); s.run(bar, chords, 'va', ['_', 3, '_', 2], low=52, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X.x.X.x.', 'C3')
        if full: s.run(bar, chords, 'v2', [2, 3, 4, 3], step=0.25, low=57)
    def calm(s, bar):
        s.say('bl', bar, 'f'); s.line('bl', bar, 'C5:4 | C5:4 | C5:4 | G4:4'); s.run(bar, 'Cm Cm Ab G', 'xy', [0, '_', 3, '_'], low=72); s.say('bn', bar, 'f'); s.line('bn', bar, 'C3:.5. Eb3:.5. G3:.5. C4:.5. B3:1. G3:1. | C3:.5. Eb3:.5. G3:.5. Eb3:.5. C3:2 | Ab2:.5. C3:.5. Eb3:.5. Ab3:.5. G3:1. Eb3:1. | D3:.5. F3:.5. B3:.5. F3:.5. G3:2'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Cm Cm Ab G', ('v1', 'v2'), (79, 72), 't'); s.drum(bar, 4, 'x...x...', 'C3')
    return fight(looped, 'Ville arretee, combat', 162, 4, -3, A='Cm Cm Ab G Cm Fm G Cm', B='Eb Bb Cm Gm Ab Eb Fm G', engine=engine, calm=calm, brass=(60, 51),
        tune='C5:.5. Eb5:.5. G5:1! G5:1. F5:1. | Eb5:.5. D5:.5. C5:1! G4:2 | Ab4:.5. C5:.5. Eb5:1! Ab5:1. G5:1. | F5:.5. D5:.5. B4:1! G4:2 | C5:.5. Eb5:.5. G5:1! C6:1. G5:1. | Ab5:.5. G5:.5. F5:1! C5:2 | B4:.5. D5:.5. F5:.5. Ab5:.5. G5:1. D5:1. | C5:1! r:3', wide='G5:2~ Eb5:1~ Bb4:1 | D5:2~ F5:2 | Eb5:1.5~ D5:.5~ C5:1~ G5:1 | Bb5:3 r:1 | C6:2~ Ab5:1~ Eb5:1 | G5:2~ Bb5:2 | Ab5:1~ G5:1~ F5:1~ C5:1 | D5:3 r:1',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('ob', 0), ('tp', -12)], sing=[('v1', 0), ('hn', -12)], over=('gl', 'C7:1 r:3 | r:4 | Ab6:1 r:3 | r:4 | C7:1 r:3 | r:4 | D7:1 r:3 | C7:1 r:3'))


def ink(looped):
    def engine(s, bar, chords, full):
        s.say('bc', bar, 'f'); s.run(bar, chords, 'bc', [0, '_', 0, 1, '_', 2, '_', 1], low=40, art='.'); s.bass(bar, chords, ('cb',), [0, 1.5, 2.5], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', '_', 3, '_', 2], low=45, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3, 4, '_', 3, '_'], low=52, art='.'); timpani(s, bar, chords, 'X..x.x..' if full else 'X....x..', 'A2')
        if full: s.run(bar, chords, 'v2', [4, 3, 2, 3, 4, 3, 2, 1], step=0.25, low=57)
    def calm(s, bar):
        s.say('fl vs', bar, 'f'); s.line('vs', bar, 'E5:1.5~ D5:.5~ C5:1~ A4:1 | A4:1~ D5:1~ F5:2 | Eb5:1.5~ F#5:.5~ B4:2 | E5:4'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Am Dm B E', ('v1', 'v2'), (76, 69), 't'); s.run(bar, 'Am Dm B E', 'bc', [0, '_', '_', 2, '_', 1, '_', '_'], low=40, art='.'); s.bass(bar, 'Am Dm B E'); s.drum(bar, 4, 'x.......', 'A2')
    return fight(looped, 'Delta d\'Encre, combat', 140, 4, 0, A='Am E Am F Dm Am B E', B='F Dm Am E F Dm E Am', engine=engine, calm=calm, brass=(57, 52), loud=-17,
        tune='A4:1! C5:.5. B4:.5. A4:1 E5:1 | Ab4:1! B4:.5. A4:.5. Ab4:1 E4:1 | A4:1! C5:.5. D5:.5. E5:1.5 A5:.5 | A5:1 F5:1 C5:2 | F5:1! E5:.5. D5:.5. A4:1 D5:1 | E5:1! C5:.5. B4:.5. A4:2 | Eb5:1! F#5:.5. Eb5:.5. B4:1 A4:1 | Ab4:3! r:1', wide='A5:1.5~ G5:.5~ F5:1~ C5:1 | D5:1~ F5:1~ A5:2 | E5:1.5~ D5:.5~ C5:1~ A4:1 | B4:3 r:1 | C5:1~ F5:1~ A5:1~ C6:1 | A5:1~ D6:1~ F5:2 | E5:1~ Ab5:1~ B5:1~ D6:1 | C6:3 r:1',
        lead=[('vs', 0), ('cl', 0)], tutti=[('v1', 0), ('hn', -12), ('tp', 0)], sing=[('v1', 0), ('fl', 0)])


def feast(looped):
    def engine(s, bar, chords, full):
        s.say('tu', bar, 'f'); s.run(bar, chords, 'tu', [0, '_', 2, '_'], low=36, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.run(bar, chords, 'va', ['_', 3, '_', 4], low=50, art='.'); s.run(bar, chords, 'vc', [0, '_', 2, 2], low=41, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X...X.x.', 'F2'); s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', [0, '_', 3, 3, 2, '_', 3, '_'], low=72)
        if full: s.run(bar, chords, 'v2', ['_', 3, 4, 3], low=57, art='.')
    def calm(s, bar):
        s.say('bn pc', bar, 'f'); s.line('bn', bar, 'D3:1.5 F3:.5 A3:1 D4:1 | C#4:1. A3:1. E3:1 A3:1. | D3:1.5 F3:.5 A3:1 F3:1 | G3:2! C3:1. r:1'); s.line('pc', bar, 'r:3 D6:.25 E6:.25 F6:.5 | r:4 | r:3 A6:.25 G6:.25 F6:.5 | r:4'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Dm A Dm C', ('v1', 'v2'), (77, 69), 't'); s.bass(bar, 'Dm A Dm C'); s.drum(bar, 4, 'x...x...', 'D3')
    return fight(looped, 'Table des Geants, combat', 154, 4, -1, A='F F C C F Bb C F', B='Dm A Dm C Bb F Gm C', engine=engine, calm=calm, brass=(57, 50),
        tune='C5:.5. C5:.5. F5:1! A5:1. G5:.5. F5:.5. | A5:1! F5:1. C5:2 | Bb5:.5. A5:.5. G5:1! E5:1. C5:1. | G5:2! E5:1. r:1 | C5:.5. C5:.5. F5:1! A5:1. C6:1. | D6:1! Bb5:.5. G5:.5. F5:1. D5:1. | C5:.5. E5:.5. G5:.5. Bb5:.5. A5:1. G5:1. | F5:1! C5:1. A4:1! r:1', wide='D5:1.5 F5:.5 A5:1 D6:1 | C#6:1. A5:1. E5:1 A5:1. | F5:1.5 E5:.5 D5:1 F5:1 | G5:2! E5:1. r:1 | F5:1.5 G5:.5 Bb5:1 D6:1 | C6:1. A5:1. F5:1 A5:1. | G5:1 Bb5:1. D6:1 Bb5:1. | C6:2! G5:1. r:1',
        lead=[('ob', 0), ('cl', 0)], tutti=[('v1', 0), ('pc', 12), ('tp', -12)], sing=[('v1', 0), ('tb', -24)])


def summits(looped):
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 0, 0, 0, 2, 0, 1, 0], low=40, art='.'); s.bass(bar, chords, ('cb',), [0, 2, 3], 40, '!'); timpani(s, bar, chords, 'X.xxX.xx' if full else 'X..xX...', 'A2'); s.run(bar, chords, 'va', [2, 2, 3, 2, 2, 3, 2, 3], low=52, art='.')
        s.say('gl', bar, 'ff'); s.run(bar, chords, 'gl', ['_', '_', 4, '_', '_', '_', 4, '_'], low=79)
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4], low=57, art='.')
    def calm(s, bar):
        s.say('hn tb', bar, 'f'); s.line('hn', bar, 'A3:2~ E4:2 | D4:3 B3:1 | C4:2~ F4:2 | E4:4'); s.line('tb', bar, 'A2:4 | G2:4 | F2:4 | E2:4'); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'Am G F E', ('v1', 'v2', 'va'), (76, 69, 60), 't'); s.drum(bar, 4, 'X...x...', 'A2')
    return fight(looped, 'Monts de Fer, combat', 146, 4, 0, A='Am G F E Am C Dm E', B='F G Am C F G Dm E', engine=engine, calm=calm, choir=True, brass=(60, 52), loud=-16,
        tune='A4:1! A4:.5. B4:.5. C5:1 E5:1 | D5:1.5! B4:.5 G4:2 | A4:1! C5:.5. D5:.5. F5:1 A4:1 | Ab4:3! r:1 | A4:1! A4:.5. B4:.5. C5:1 E5:1 | G5:1.5! E5:.5 C5:2 | D5:1! F5:1 A5:1 F5:1 | E5:3! r:1', wide='C5:1~ F5:1~ A5:2 | B5:3~ G5:1 | C6:2~ B5:1~ A5:1 | G5:3 r:1 | A5:1~ C6:1~ F6:2 | D6:2~ B5:2 | A5:1~ D6:1~ F6:1~ D6:1 | B5:3 r:1',
        lead=[('tp', 0), ('hn', -12)], tutti=[('tp', 0), ('hn', -12), ('v1', 12)], sing=[('v1', 0), ('hn', -12)], form='iAABcA')


def scissors(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 0, 2, 0, '_'], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X..xX.x.' if full else 'X...x.x.', 'G2'); s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', ['_', 4, 3, '_', '_', 4, 3, 4], low=72)
        if full: s.run(bar, chords, 'v2', [2, 3, 4, 3], step=0.25, low=57)
        else: s.run(bar, chords, 'v2', ['_', 3, '_', 4], low=55, art='.')
    def calm(s, bar):
        s.say('va vc cb', bar, 'mf'); s.run(bar, 'Gm Eb Cm D', 'va', ['_', 2, 3, '_'], low=52, art='.'); s.bass(bar, 'Gm Eb Cm D', ('vc', 'cb'), [0, 2.5], 43, '.'); s.say('gl', bar, 'ff'); s.line('gl', bar, 'G6:.5 A6:.5 Bb6:.5 D7:.5 G6:2 | Bb6:.5 G6:.5 Eb6:1 r:2 | C7:.5 Bb6:.5 G6:.5 Eb6:.5 C7:2 | F#6:1 A6:1 D7:2'); s.say('v1', bar, 'mp'); s.pad(bar, 'Gm Eb Cm D', ('v1',), (74,), 't'); s.drum(bar, 4, 'x.......', 'G2')
    return fight(looped, 'Pays Cousu, combat', 148, 4, -2, A='Gm D7/F# Gm Cm Gm D7/F# Gm D7', B='Bb F/A Gm Eb Bb F Eb D7', engine=engine, calm=calm, brass=(58, 50), loud=-17,
        tune='G4:.5. A4:.5. Bb4:.5. D5:.5. G5:1! F#5:1. | A5:.5. F#5:.5. D5:1! C5:.5. A4:.5. D4:1. | G4:.5. Bb4:.5. D5:.5. Bb4:.5. G5:1.5! D5:.5. | Eb5:.5. D5:.5. C5:1! G4:2 | Bb4:1. D5:.5. G5:.5. Bb5:1! A5:1. | F#5:.5. A5:.5. C6:1! A5:1. F#5:1. | G5:.5. F#5:.5. G5:.5. D5:.5. Bb4:1. G4:1. | D5:1! r:3', wide='F5:1 D5:.5. F5:.5. Bb5:2 | A5:1 F5:.5. A5:.5. C6:2 | Bb5:1 G5:.5. A5:.5. Bb5:1 D6:1 | G5:3 r:1 | F5:1 D5:.5. F5:.5. Bb5:1 D6:1 | C6:1.5~ Bb5:.5~ A5:1~ F5:1 | G5:1~ Bb5:1~ A5:1~ G5:1 | F#5:2~ A5:1 r:1',
        lead=[('cl', 0), ('ob', 0)], tutti=[('v1', 0), ('fl', 12), ('cl', 0)], sing=[('v1', 0), ('ob', 0)])


def nearly(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 1.5, 3], 38, '.'); s.run(bar, chords, 'vc', [0, 0, 2, 0, 0, 2, 0, 2], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, 2], low=52, art='.'); timpani(s, bar, chords, 'X..xX.x.' if full else 'X...x.x.', 'C3')
        s.say('xy mb', bar, 'f'); s.run(bar, chords, 'xy', ['_', '_', '_', '_', '_', '_', 3, 3], low=72); s.run(bar, chords, 'mb', [2, 2, '_', '_', '_', '_', '_', '_'], low=60)
        if full: s.run(bar, chords, 'v2', [3, 2, 4, 2], low=57, art='.')
    def calm(s, bar):
        s.say('cl bn', bar, 'mf'); s.line('cl', bar, 'C5:.5. Eb5:.5. G5:1 r:2 | r:4 | Eb5:.5. G5:.5. Bb5:1 r:2 | r:4'); s.line('bn', bar, 'r:2 C4:.5. Eb4:.5. F#4:1 | r:4 | r:2 Eb4:.5. G4:.5. A4:1 | G4:1! r:3', -12); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Cm F Eb G', ('v1', 'v2'), (75, 67), 't'); s.bass(bar, 'Cm F Eb G'); s.drum(bar, 4, 'x...x...', 'C3')
    return fight(looped, 'A-Peu-Pres, combat', 150, 4, -3, A='Cm F/C Cm G Cm F Ab G', B='Eb F Eb Bb Ab Eb F G', engine=engine, calm=calm, brass=(58, 51), loud=-16.5,
        tune='C5:.5. Eb5:.5. G5:1! F5:.5. Eb5:.5. C5:1. | A4:.5. C5:.5. F5:1! Eb5:.5. C5:.5. A4:1. | C5:.5. Eb5:.5. G5:1! G5:.5. F5:.5. Eb5:1. | D5:1! B4:1. G4:1! r:1 | G5:.5. F5:.5. Eb5:1! C5:.5. Eb5:.5. G5:1. | A5:.5. G5:.5. F5:1! C5:.5. F5:.5. A5:1. | Ab5:1! G5:.5. F5:.5. Eb5:1. C5:1. | D5:1! G5:1! r:2', wide='G5:1.5 Bb5:.5 Eb6:2 | C6:1 A5:.5. C6:.5. F5:2 | G5:1.5 Bb5:.5 D6:1 Eb6:1 | D6:3 r:1 | C6:1.5~ Bb5:.5~ Ab5:1~ Eb5:1 | G5:1~ Bb5:1~ Eb6:2 | C6:1 A5:1 F5:1 A5:1 | B5:2~ D6:1 r:1',
        lead=[('cl', 0), ('vs', 0)], tutti=[('v1', 0), ('fl', 12), ('hn', -12)], sing=[('v1', 0), ('ob', 0)])


def ball(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0], 38, '!'); s.run(bar, chords, 'vc', [0, '_', 2, 2, 0, 2], low=43, art='.'); s.run(bar, chords, 'va', ['_', '_', 2, 3, 2, 3], low=52, art='.'); timpani(s, bar, chords, 'X.x.xx' if full else 'X...x.', 'B2')
        s.say('gl', bar, 'f'); s.run(bar, chords, 'gl', [4, '_', '_', '_', 3, '_'], low=79)
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4], low=57, art='.')
    def calm(s, bar):
        s.say('cl vs', bar, 'mf'); s.line('vs', bar, 'F#5:1.5~ G5:.5~ A5:1 | D6:2~ B5:1 | C#6:1.5~ B5:.5~ G5:1 | F#5:3'); s.line('cl', bar, 'D4:3~ | G4:3 | E4:3~ | C#4:3'); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'Bm G Em F#', ('v1', 'v2', 'va'), (74, 66, 59), 't'); s.bass(bar, 'Bm G Em F#'); s.drum(bar, 4, 'x.....', 'B2')
    return fight(looped, 'Ciel par terre, combat', 184, 3, 2, A='Bm Bm G F# Bm Em F# Bm', B='D A Bm F#m G D Em F#', engine=engine, calm=calm, brass=(59, 50),
        tune='F#4:1! B4:.5. C#5:.5. D5:1 | F#5:1! E5:1. D5:1. | B4:1! D5:.5. E5:.5. G5:1 | F#5:2! C#5:1. | D5:1! F#5:.5. G5:.5. B5:1 | G5:1! E5:1. B4:1. | C#5:.5. E5:.5. F#5:1 A#4:1' .replace('A#4', 'Bb4') + ' | B4:2! r:1', wide='A5:2~ F#5:1 | E5:1.5~ C#5:.5~ A4:1 | B4:1~ D5:1~ F#5:1 | C#5:3 | B5:2~ G5:1 | F#5:1.5~ A5:.5~ D6:1 | G5:1~ B5:1~ E6:1 | C#6:2 r:1',
        lead=[('cl', 0), ('hn', -12)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], over=('pc', 'r:1 F#6:.5. B6:.5. D7:1. | r:3 | r:1 G6:.5. B6:.5. D7:1. | r:3 | r:1 F#6:.5. B6:.5. D7:1. | r:3 | r:1 C#7:.5. E7:.5. F#7:1. | D7:1! r:2'), form='iAABAcABA')


def counting(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 2, 3], 38, '.'); s.run(bar, chords, 'vc', [0, 0, 2, 0, 3, 0, 2, 0], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3, '_', 2, 3, 2], low=52, art='.'); timpani(s, bar, chords, 'X.X.X.xx' if full else 'X.x.x...', 'D3')
        s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', [2, '_', 2, '_', 2, '_', '_', '_'], low=72)
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2], low=57, art='.')
    def calm(s, bar):
        # It hides. One bar of steps, one bar of nothing at all.
        s.say('xy gl', bar, 'mp'); s.line('xy', bar, 'D5:1. D5:1. D5:1. r:1 | r:4 | D5:1. D5:1. D5:1. r:1 | r:4'); s.line('gl', bar, 'r:4 | r:2 A6:.5. F6:.5. r:1 | r:4 | r:2 D7:.5. A6:.5. r:1'); s.say('v1 v2 va', bar, 'p'); s.pad(bar, 'Dm Bb Gm A', ('v1', 'v2', 'va'), (74, 65, 57), 't'); s.bass(bar, 'Dm Bb Gm A'); s.drum(bar, 4, 'x.......', 'D3')
    return fight(looped, 'Cache-cache, combat', 156, 4, -1, A='Dm Dm Gm A Dm Bb Gm A', B='F C Dm Bb F C Gm A', engine=engine, calm=calm, brass=(57, 50),
        tune='F5:1! D5:.5. F5:.5. G5:.5. F5:.5. D5:1. | A5:1! F5:1. D5:1! r:1 | G5:1! D5:.5. G5:.5. Bb5:.5. G5:.5. D5:1. | E5:1! C#5:1. A4:1! r:1 | F5:1! D5:.5. F5:.5. G5:.5. F5:.5. D5:1. | Bb5:1! F5:1. D5:1! F5:1. | G5:.5. A5:.5. Bb5:1! G5:.5. A5:.5. Bb5:1. | A5:1! E5:1! r:2', wide='A5:2~ F5:2 | G5:2~ E5:1 C5:1 | F5:2~ D5:2 | D5:1 F5:1 Bb5:2 | C6:2~ A5:2 | G5:1.5 A5:.5 G5:1 E5:1 | D5:1 G5:1 Bb5:1 D6:1 | C#6:3 r:1',
        lead=[('ob', 0), ('vs', 0)], tutti=[('v1', 0), ('fl', 12), ('hn', -12)], sing=[('v1', 0), ('cl', 0)], over=('pc', 'r:4 | r:2 A6:.5. F6:.5. D6:1. | r:4 | r:2 C#7:.5. A6:.5. E6:1. | r:4 | r:2 Bb6:.5. F6:.5. D6:1. | r:4 | r:2 A6:.5. C#7:.5. E7:1.'))


def platform(looped):
    def engine(s, bar, chords, full):
        # At last, some speed.
        s.bass(bar, chords, ('cb',), [0, 1, 2, 3], 38, '.'); s.run(bar, chords, 'vc', [0, 0, 1, 0, 2, 0, 1, 0], low=40, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, 2, '_', 2, 3, 2], low=52, art='.'); timpani(s, bar, chords, 'XxxxXxxx' if full else 'X.xxX.xx', 'B2')
        if full: s.run(bar, chords, 'v2', [4, 3, 2, 3], low=57, art='.')
    def calm(s, bar):
        # Out of breath: the pistons alone, and the whistle that somebody nearly blew.
        s.say('va vc cb', bar, 'p'); s.bass(bar, 'Bm G Em F#', ('cb',), [0, 2], 38); s.run(bar, 'Bm G Em F#', 'vc', [0, '_', 0, 0, 2, '_', 0, 0], low=40, art='.'); s.pad(bar, 'Bm G Em F#', ('v2', 'va'), (66, 57), 't'); s.say('cl', bar, 'mp'); s.line('cl', bar, 'F#4:1~ B4:1~ D5:2 | D5:2~ B4:2 | E5:2~ B4:2 | C#5:4'); s.say('pc fl', bar, 'mp'); s.line('fl', bar, 'r:4 | r:4 | r:4 | r:2 F#6:2'); s.line('pc', bar, 'r:4 | r:4 | r:4 | r:2 C#7:2')
    return fight(looped, 'Le Long Au revoir, combat', 152, 4, 2, A='Bm G Em F# Bm D Em F#', B='D A Bm F#m G D Em F#', engine=engine, calm=calm, brass=(59, 52),
        tune='B4:1! D5:.5. F#5:.5. B5:1.5! A5:.5. | G5:1! F#5:.5. E5:.5. D5:1! B4:1. | E5:1! G5:.5. B5:.5. E5:1! D5:1. | C#5:2! F#5:1. r:1 | B4:1! D5:.5. F#5:.5. B5:1.5! A5:.5. | A5:1! F#5:.5. D5:.5. A5:1! F#5:1. | G5:.5. F#5:.5. E5:1! G5:.5. F#5:.5. E5:1. | F#5:2! C#5:1! r:1', wide='F#5:1~ A5:1~ D6:1.5~ C#6:.5 | E6:2~ C#6:1 A5:1 | D6:1~ C#6:1~ B5:1.5~ A5:.5 | C#6:3 A5:1 | B5:1~ D6:1~ G6:1.5~ F#6:.5 | F#6:2~ D6:1 A5:1 | G5:1~ B5:1~ E6:1~ D6:1 | C#6:3 r:1',
        lead=[('cl', 0), ('ob', 0)], tutti=[('v1', 0), ('fl', 12), ('hn', -12)], sing=[('v1', 0), ('cl', 0)], over=('pc', 'r:4 | r:2 D7:.5. B6:.5. D7:1. | r:4 | r:2 C#7:.5. A#6:.5. F#6:1. | r:4 | r:2 D7:.5. A6:.5. F#6:1. | r:4 | r:2 C#7:.5. E7:.5. F#7:1.'))


def whisper(looped):
    def engine(s, bar, chords, full):
        # Twelve years of slippers, taken off.
        s.bass(bar, chords, ('cb',), [0, 2], 38, '!'); s.run(bar, chords, 'vc', [0, 2, 1, 2, 0, 2], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X.xXx.' if full else 'X...x.', 'D3')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4], low=57, art='.')
    def calm(s, bar):
        # The music box again. It goes on turning in the middle of the noise.
        s.say('gl', bar, 'mf'); s.line('gl', bar, 'A5:2 F5:1 | D6:1.5 C6:.5 Bb5:1 | G5:1 A5:1 Bb5:1 | A5:2 r:1'); s.say('v1 v2 va vc cb', bar, 'p'); s.pad(bar, 'Dm Bb Gm A', ('v1', 'v2', 'va'), (74, 65, 57), 't'); s.bass(bar, 'Dm Bb Gm A'); s.say('bn', bar, 'mp'); s.line('bn', bar, 'D3:3~ | F3:3 | G3:3~ | E3:3')
    return fight(looped, 'Pays a voix basse, combat', 178, 3, -1, A='Dm Dm Gm A Dm Bb Gm A', B='F C Dm Bb F Gm Bb C', engine=engine, calm=calm, brass=(58, 50),
        tune='D5:1! F5:.5. E5:.5. D5:1 | A5:1! F5:1. D5:1. | Bb4:1! D5:.5. G5:.5. F5:1 | E5:2! C#5:1. | D5:1! F5:.5. G5:.5. A5:1 | Bb5:1! F5:1. D5:1. | G5:.5. Bb5:.5. A5:1! G5:1. | E5:2! r:1', wide='C6:2~ A5:1 | G5:2~ C6:1 | A5:1.5~ Bb5:.5~ A5:1 | F5:3 | C6:2~ F6:1 | D6:1.5~ C6:.5~ Bb5:1 | D5:1~ F5:1~ Bb5:1 | G5:2 r:1',
        lead=[('cl', 0), ('bn', -12)], tutti=[('v1', 0), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], over=('pc', 'r:1 D7:.5. A6:.5. F6:1. | r:3 | r:1 G6:.5. Bb6:.5. D7:1. | r:3 | r:1 D7:.5. A6:.5. F6:1. | r:3 | r:1 Bb6:.5. D7:.5. G6:1. | A6:1! r:2'), form='iAABAcABA')


def backwards(looped):
    def engine(s, bar, chords, full):
        # The kneading, three times as fast.
        s.bass(bar, chords, ('cb',), [0, 1.5, 3], 38, '!'); s.run(bar, chords, 'vc', [0, 2, 0, 1, 0, 2, 0, 3], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3, '_', 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X..x..X.' if full else 'X...x...', 'D3')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4, 3, 2], low=57, art='.')
    def calm(s, bar):
        # The clarinet asks, the bassoon answers with the same notes turned round.
        s.say('cl bn', bar, 'mf'); s.line('cl', bar, 'D5:1 G5:1 B5:1.5 A5:.5 | r:4 | G5:1 F#5:.5 E5:.5 B4:2 | r:4'); s.line('bn', bar, 'r:4 | A3:.5 B3:1.5 G3:1 D3:1 | r:4 | B2:2 E3:.5 F#3:.5 G3:1'); s.say('v1 v2 va vc cb', bar, 'p'); s.pad(bar, 'G G Em Em', ('v1', 'v2', 'va'), (71, 64, 55), 't'); s.bass(bar, 'G G Em Em')
    return fight(looped, 'Pays a reculons, combat', 168, 4, 1, A='Em Em Am B Em C Am B', B='C D Em B C Am B Em', engine=engine, calm=calm,
        tune='E5:1! G5:.5. F#5:.5. E5:1. B4:1. | E5:.5. F#5:.5. G5:1! B5:2! | A5:1! C6:.5. B5:.5. A5:1. E5:1. | F#5:1! D#5:1. B4:2! | E5:1! G5:.5. A5:.5. B5:1. E6:1. | C6:1! G5:1. E5:1. G5:1. | A5:.5. B5:.5. C6:1! B5:1. A5:1. | B5:2! r:2',
        wide='E6:3~ C6:1 | D6:3~ A5:1 | B5:2~ G5:1~ E5:1 | D#6:4 | E6:2~ G6:2 | C6:2~ E6:2 | B5:1~ D#6:1~ F#6:2 | E6:3 r:1',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('tp', -12), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def someday(looped):
    def engine(s, bar, chords, full):
        # The waltz, far too fast, and nobody dares to stop.
        s.bass(bar, chords, ('cb',), [0], 38, '!'); s.run(bar, chords, 'vc', [0, 2, 1, 2, 0, 2], low=43, art='.'); s.run(bar, chords, 'va', ['_', '_', 2, 3, 2, 3], low=52, art='.'); timpani(s, bar, chords, 'X..x..' if full else 'X.....', 'F2')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4], low=57, art='.')
    def calm(s, bar):
        # The music box starts a phrase, a clarinet leaves it unfinished.
        s.say('cl gl', bar, 'mf'); s.line('gl', bar, 'C6:1 F6:1 A6:1 | r:3 | G6:1 E6:1 C6:1 | r:3'); s.line('cl', bar, 'r:3 | E4:1 G4:1 Bb4:1 | r:3 | A4:2 G4:1'); s.say('v1 v2 va vc cb', bar, 'p'); s.pad(bar, 'F C7 C7 F', ('v1', 'v2', 'va'), (69, 62, 55), 't'); s.bass(bar, 'F C7 C7 F')
    return fight(looped, 'Pays pour plus tard, combat', 180, 3, -1, A='F F C7 C7 Gm C7 F F', B='Dm Dm A7 A7 Dm Gm C7 C7', engine=engine, calm=calm,
        tune='C5:1! F5:1. A5:1. | G5:1.5! F5:.5. E5:1. | E5:1! G5:1. Bb5:1. | A5:2! G5:1. | D5:1! G5:.5. Bb5:.5. D6:1. | C6:1! Bb5:1. G5:1. | A5:.5. Bb5:.5. C6:1! F6:1. | F5:2! r:1',
        wide='D6:2~ F6:1 | A5:3 | C#6:2~ E6:1 | A5:3 | D6:1~ F6:1~ A6:1 | Bb5:2~ D6:1 | E6:1.5~ D6:.5~ C6:1 | Bb5:2 r:1',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('tp', -12), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def asking(looped):
    def engine(s, bar, chords, full):
        # Everything was announced: each beat falls where it was said it would.
        gallop(s, bar, chords, 43, (0, 0, 2, 0, 1, 0, 2, 0), (0, 1, 2, 3)); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X..x..x.' if full else 'X.......', 'G2')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4, 5, 4], low=57, art='.'); s.say('bn', bar, 'f'); s.run(bar, chords, 'bn', [0, '_', 2, '_'], step=1, low=43, art='.')
    def calm(s, bar):
        # An oboe asks; the bells answer before it has finished.
        s.say('ob gl', bar, 'mf'); s.line('ob', bar, 'D5:1 G5:1 A5:1 B5:1 | G5:2 r:2 | E5:1 G5:1 C6:1 B5:1 | F#5:2 r:2'); s.line('gl', bar, 'r:3 B5:.5 D6:.5 | G6:2 r:2 | r:3 C6:.5 E6:.5 | D6:2 r:2'); s.say('v1 v2 va vc cb', bar, 'p'); s.pad(bar, 'G Em C D7', ('v1', 'v2', 'va'), (69, 62, 55), 't'); s.bass(bar, 'G Em C D7')
    return fight(looped, 'Pays qui sait tout, combat', 150, 4, 1, A='G Em C D7 G C D7 D7', B='Em Em Am B7 Em C B7 B7', engine=engine, calm=calm,
        tune='D5:.5. G5:.5. A5:.5. B5:.5. D6:1! B5:1. | G5:.5. B5:.5. E6:1! B5:1. G5:1. | E5:.5. G5:.5. C6:1! B5:1. G5:1. | F#5:1! A5:1. D6:2 | B5:.5. D6:.5. G6:1! D6:1. B5:1. | E6:1! D6:.5 C6:.5 A5:1. C6:1. | A5:.5. C6:.5. D6:1! F#5:1. A5:1. | D6:3! r:1',
        wide='E5:2~ G5:2 | B5:3 r:1 | C6:2~ A5:2 | F#5:3 r:1 | G5:2~ B5:2 | C6:2~ E6:2 | D#6:3 r:1 | B5:4',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def rematch(looped):
    def engine(s, bar, chords, full):
        # A race run by people who all intend to be first.
        gallop(s, bar, chords, 43, (0, 2, 0, 2, 1, 2, 0, 2), (0, 2)); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X.......', 'D2')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2, 3, 4, 5, 4], low=57, art='.'); s.say('bn', bar, 'f'); s.run(bar, chords, 'bn', [0, '_', 2, '_'], step=1, low=45, art='.')
    def calm(s, bar):
        # What there was before, alone, and it does not arrive.
        s.say('cl', bar, 'mf'); s.line('cl', bar, 'B4:2 D5:1 F#5:1 | E5:2 C#5:2 | D5:1.5 E5:.5 D5:1 B4:1 | C#5:3 r:1'); s.say('v1 v2 va vc cb', bar, 'p'); s.pad(bar, 'Bm F#m G A', ('v1', 'v2'), (74, 67), 't'); gallop(s, bar, 'Bm F#m G A', 43, (0, '_', '_', 0, '_', '_', 0, '_'), (0,))
    return fight(looped, 'Pays ou tout le monde gagne, combat', 156, 4, 2, A='D D G A D G A D', B='Bm F#m G D Em Bm G A7', engine=engine, calm=calm,
        tune='D5:.5. D5:.5. F#5:.5. A5:.5. D6:1! A5:1. | D6:.5. C#6:.5. D6:1! F#6:2 | B5:.5. B5:.5. D6:.5. G6:.5. D6:1! B5:1. | C#6:.5. B5:.5. C#6:1! E6:2 | F#6:1! D6:1. A5:1. D6:1. | G6:1! F#6:.5 E6:.5 D6:1. B5:1. | E6:.5. C#6:.5. A5:1! C#6:1. E6:1. | D6:3! r:1',
        wide='B5:2~ D6:2 | C#6:3 r:1 | D6:2~ B5:2 | A5:3 r:1 | G5:2~ B5:2 | D6:2~ F#6:2 | E6:2~ D6:2 | C#6:4',
        lead=[('ob', -12), ('cl', -12)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def contrary(looped):
    def engine(s, bar, chords, full):
        # Two who walk in opposite directions at the same pace.
        gallop(s, bar, chords, 41, (0, 1, 2, 1, 0, 1, 2, 3), (0, 2)); s.run(bar, chords, 'va', [3, '_', 2, '_', 1, '_', 0, '_'], low=55, art='.'); timpani(s, bar, chords, 'X..xX.x.' if full else 'X...x...', 'F2')
        if full: s.run(bar, chords, 'v2', [0, 1, 2, 3, 4, 3, 2, 1], low=57, art='.'); s.say('bn', bar, 'f'); s.run(bar, chords, 'bn', [3, '_', 0, '_'], step=1, low=45, art='.')
    def calm(s, bar):
        # Everybody agrees for four bars, and it is very uncomfortable.
        same = 'C5:1 C5:1 C5:2 | C5:1 C5:1 C5:2 | C5:1 C5:1 C5:1 C5:1 | C5:3 r:1'
        s.say('v1 v2 va cl vc', bar, 'p'); s.line('v1', bar, same); s.line('v2', bar, same); s.line('va', bar, same); s.line('cl', bar, same); s.line('vc', bar, same, -24)
    return fight(looped, 'Pays ou tout le monde est d accord, combat', 148, 4, -1, A='F C Dm Bb F Gm C F', B='Dm A Bb F Gm Dm Bb C7', engine=engine, calm=calm,
        tune='F5:1! G5:1. A5:1. Bb5:1. | C6:2! G5:2 | A5:.5. A5:.5. Bb5:1. C6:1. D6:1! | D6:2 Bb5:2 | C6:1! D6:1. E6:1. F6:1! | F6:1.5 E6:.5 D6:2 | E6:.5. E6:.5. D6:1. C6:1. Bb5:1. | A5:3! r:1',
        wide='D6:2~ F6:2 | E6:3 r:1 | D6:2~ Bb5:2 | C6:3 r:1 | Bb5:2~ G5:2 | A5:2~ D6:2 | F6:2~ E6:2 | E6:4',
        lead=[('ob', 0), ('cl', -12)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def unbroken(looped):
    def engine(s, bar, chords, full):
        # Something that bounces and will not be put down.
        gallop(s, bar, chords, 40, (0, 2, 0, 3, 0, 2, 0, 4), (0, 2)); s.run(bar, chords, 'va', [2, '_', 3, '_', 2, '_', 1, '_'], low=55, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X...x...', 'E2')
        if full: s.run(bar, chords, 'v2', [0, 3, 1, 4, 2, 5, 3, 1], low=55, art='.'); s.say('bn', bar, 'f'); s.run(bar, chords, 'bn', [0, '_', 2, '_'], step=1, low=40, art='.')
    def calm(s, bar):
        # Walking on eggs for four bars.
        s.say('v1 v2 va vc', bar, 'pizz.'); s.say('v1 v2 va vc gl', bar, 'p')
        s.line('v1', bar, 'B4:1. r:1 E5:1. r:1 | r:1 G5:1. r:1 E5:1. | A4:1. r:1 C5:1. r:1 | r:1 B4:1. D#5:1. F#5:1.')
        s.line('v2', bar, 'r:1 G4:1. r:1 B4:1. | E4:1. r:1 G4:1. r:1 | r:1 E4:1. r:1 A4:1. | F#4:1. r:3'); s.line('va', bar, 'E4:1. r:3 | r:4 | C4:1. r:3 | r:4'); s.line('vc', bar, 'E3:1. r:3 | r:4 | A2:1. r:3 | B2:1. r:3')
        s.line('gl', bar, 'r:4 | r:3 E6:1. | r:4 | r:3 B6:1.'); s.say('v1 v2 va vc', bar + 4, 'arco')
    return fight(looped, 'Pays ou rien ne casse, combat', 152, 4, 1, A='Em C D Em Em C D B7', B='C D Em Em C D B7 B7', engine=engine, calm=calm,
        tune='E5:.5. E5:.5. G5:1. B5:2! | C6:1. B5:1. G5:2 | A5:.5. A5:.5. D6:1. C6:1. A5:1. | B5:3! r:1 | E5:.5. E5:.5. G5:1. B5:2! | C6:1. D6:1. E6:2! | D6:1. C6:1. A5:1. F#5:1. | B5:3! r:1',
        wide='E5:2~ G5:2 | F#5:3 r:1 | G5:2~ B5:2 | E5:3 r:1 | E5:2~ G5:2 | A5:2~ D6:2 | D#6:2~ B5:2 | B5:4',
        lead=[('ob', 0), ('cl', -12)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def threshold(looped):
    def engine(s, bar, chords, full):
        # A wind with nothing to stop it, and a door that bangs on the first beat.
        gallop(s, bar, chords, 40, (0, 2, 1, 3, 2, 4, 1, 3), (0, 2.5)); s.run(bar, chords, 'va', [0, 1, 2, 3, 4, 3, 2, 1], low=55, art='.'); timpani(s, bar, chords, 'X..x..X.' if full else 'X.......', 'B2')
        if full: s.run(bar, chords, 'v2', ['_', 3, '_', 4, '_', 5, '_', 4], low=55, art='.'); s.say('bn', bar, 'f'); s.run(bar, chords, 'bn', [0, '_', 2, '_'], step=1, low=40, art='.')
    def calm(s, bar):
        # Knocking, very politely, in the middle of all that.
        s.say('v1 v2 va vc', bar, 'pizz.'); s.say('v1 v2 va vc ti gl', bar, 'p')
        s.line('ti', bar, 'B2:.5 r:.5 B2:.5 r:2.5 | r:4 | F#3:.5 r:.5 F#3:.5 r:2.5 | r:4')
        s.line('v1', bar, 'r:2 F#5:1. D5:1. | B4:1. D5:1. F#5:1. r:1 | r:2 E5:1. C#5:1. | A#4:1. C#5:1. F#5:1. r:1')
        s.line('va', bar, 'r:4 | D4:1. r:3 | r:4 | C#4:1. r:3'); s.line('vc', bar, 'r:4 | B2:1. r:3 | r:4 | F#2:1. r:3')
        s.line('gl', bar, 'r:4 | r:3 B5:1. | r:4 | r:3 F#6:1.'); s.say('v1 v2 va vc', bar + 4, 'arco')
    return fight(looped, 'Pays grand ouvert, combat', 150, 4, 2, A='Bm G A Bm Bm G A F#7', B='G A Bm Bm G A F#7 F#7', engine=engine, calm=calm,
        tune='B4:.5. B4:.5. D5:1. F#5:2! | G5:1. F#5:1. D5:2 | E5:.5. E5:.5. A5:1. G5:1. E5:1. | F#5:3! r:1 | B4:.5. B4:.5. D5:1. F#5:2! | G5:1. A5:1. B5:2! | A5:1. G5:1. E5:1. C#5:1. | F#5:3! r:1',
        wide='B4:2~ D5:2 | C#5:3 r:1 | D5:2~ F#5:2 | B4:3 r:1 | B4:2~ D5:2 | E5:2~ A5:2 | A#5:2~ F#5:2 | F#5:4',
        lead=[('ob', 0), ('cl', -12)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('fl', 0)], form='iAABcABAB')


def chalk(looped):
    def engine(s, bar, chords, full):
        # The same figure, again and again, and more of them saying it each time round.
        gallop(s, bar, chords, 40, (0, 0, 2, 0, 1, 0, 2, 0), (0, 2)); s.run(bar, chords, 'va', [0, 2, 1, 2, 0, 2, 1, 2], low=55, art='.'); timpani(s, bar, chords, 'X...x.x.' if full else 'X...x...', 'A2')
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4, 3, 2, 3, 4], low=55, art='.'); s.say('bn gl', bar, 'f'); s.run(bar, chords, 'bn', [0, '_', 0, '_'], step=1, low=40, art='.'); s.line('gl', bar, ' | '.join(['E6:.5 r:1.5 A6:.5 r:1.5'] * 8))
    def calm(s, bar):
        # Somebody says sorry, twice, very small.
        s.say('v1 v2 va vc', bar, 'pizz.'); s.say('v1 v2 va vc cl gl', bar, 'p')
        s.line('cl', bar, 'E5:2 C5:2 | r:4 | E5:2 C5:2 | r:4')
        s.line('v1', bar, 'r:2 A5:1. E5:1. | A4:1. C5:1. E5:1. r:1 | r:2 G5:1. E5:1. | B4:1. E5:1. G#5:1. r:1')
        s.line('va', bar, 'r:4 | C4:1. r:3 | r:4 | B3:1. r:3'); s.line('vc', bar, 'r:4 | A2:1. r:3 | r:4 | E2:1. r:3')
        s.line('gl', bar, 'r:4 | r:3 A6:1. | r:4 | r:3 E6:1.'); s.say('v1 v2 va vc', bar + 4, 'arco')
    return fight(looped, 'Pays ou rien ne s efface, combat', 144, 4, 0, A='Am Am F E Am Am Dm E', B='F G Am Am F G E E', engine=engine, calm=calm,
        tune='A4:.5. C5:.5. E5:1. D5:1! C5:1. | A4:.5. C5:.5. E5:1. D5:1! C5:1. | A4:.5. C5:.5. F5:1. E5:1! C5:1. | B4:3! r:1 | A4:.5. C5:.5. E5:1. D5:1! C5:1. | A4:.5. C5:.5. E5:1. A5:2! | G5:1. F5:1. E5:1. D5:1. | E5:3! r:1',
        wide='A4:2~ C5:2 | D5:3 r:1 | E5:2~ A5:2 | E5:3 r:1 | F5:2~ C5:2 | D5:2~ G5:2 | G#5:2~ E5:2 | E5:4',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('tp', -12), ('hn', -24)], sing=[('v1', 0), ('ob', 0)], form='iAABcABAB')


BATTLES = {f'fight-{make.__name__}': make for make in (marsh, coast, desert, snow, sylve, cinders, mists, moor, harvest, bones, glow, autumn, reef, clock, ink, feast, nearly, ball, counting, platform, whisper, backwards, someday, asking, rematch, contrary, unbroken, threshold, chalk, summits, scissors)}
