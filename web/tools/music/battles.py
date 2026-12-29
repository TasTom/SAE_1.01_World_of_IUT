"""Un combat par grande region : le caractere du pays, pousse au galop.

A chacun sa mesure, ses percussions (GROOVES), son ordre (`form`), son moteur et ses solistes.
`engine(s, bar, chords, full)` ecrit le moteur. Les quinze pays de la Terre sans nom sont dans clashes.py.
"""
import re
from clashes import CLASHES
from score import Score, near, pitch, transposed

STRINGS = 'v1 v2 va vc cb'


GROOVES = dict(  # What each country strikes: first the usual bar, then what is added when everybody plays, then the drums alone.
    marsh=(['lo X..x..|x..x.x .55', 'gu ..x..x .4', 'cv .x..x. .3'], ['mi ..xx.x .5', 'bd X..... .6'], ['lo X..x.xx..x.x .6', 'mi ..x..x.x.xx. .55', 'gu x..x.. .5', 'rb x.....|......|......|...... .5']),
    coast=(['tm x..x.x .45', 'lo X..x.x .5'], ['bd X..x.. .6', 'sn ..x..x|..xx.x .4'], ['lo X.xx.xX..x.x .6', 'tm x.xx.x .5', 'hi ....x...x.xx .5']),
    desert=(['lo X..x..x. .6', 'hi .xx..x.xx.x..x.x .45', 'tm ..x...x. .4'], ['mi x.xx.x.xx.x.xx.x .5', 'bd X..x.... .55'], ['lo X..xX.x.X..x.xx. .65', 'mi ..x..x.x..xx..x. .6', 'hi .x..x..xx.x.xxxx .55', 'tm x.xxx.xx .45']),
    snow=(['sl x.x.x.x. .45', 'st x.x.x.xx .35'], ['bd X..x..x. .55', 'tk ..x...x. .5'], ['sl xxxxxxxx .5', 'bt x... .5', 'bd x..x..x. .5', 'tk x..x..x...x..x.. .5']),
    sylve=(['bd X..xX... .7', 'll x..x..xx .5'], ['lo X.xxX.x. .65', 'br ....x...|....x..x .4'], ['bd X..x.xX. .8', 'lo X.xxX.x.X.x.X.xx .7', 'll ..x...xx .6']),
    cinders=(['an x..x...... .4', 'br ..x..x..x. .4', 'bd X..x..x... .6'], ['sn ....x...xx .5', 'an x..x..x... .5'], ['an x..x..x.x. .55', 'br x.xx.xx.xx .5', 'bd X..x..X.x. .7', 'rt ..........|x......... .5']),
    mists=(['tk ..x.x..x .4', 'st x..x..x. .35'], ['bd X..x..x. .5', 'sb x.x.x.x. .35'], ['bw x... .5', 'tk x..x..x..x..x.x. .5', 'bd x.....x. .5']),
    moor=(['mi X.xxx. .5', 'st x.xxxx .35'], ['bd X..x.. .6', 'sn X.xxx.|X.xxxx .45'], ['sn X.xxx.X.xxxxX.xxxxxx .5', 'mi X..xx. .6', 'bd X..x.. .6']),
    harvest=(['tm ..x...x. .4', 'cw x.xx.x.x .3', 'lo X...x.x. .4'], ['bd X...X... .55', 'sn ..x...x.|..x..xx. .4'], ['cw X.xx.xX.xX.x.x.x .45', 'tm x.xxx.xx .5', 'lo X..x..x.X..xx.x. .55']),
    bones=(['cv x.xx.x .45', 'll X..x.. .45'], ['bd X..x.x .6', 'lh ..x..x .45'], ['cv x.xx.xxx.x.x .5', 'lh ..x..xx..x.. .55', 'll X..x..x..xx. .55', 'gg x..|...|...|... .4']),
    glow=(['cv x..x..x...x.x... .3', 'gu ..x...x. .35'], ['lo x..x..x. .55', 'hi ..x..x.xx.x..x.x .45'], ['lo X..x..x...x.X... .6', 'hi ..x..xx.x..x..xx .5', 'cv x..x..x...x.x... .45', 'gu x...x... .4']),
    autumn=(['st x.xx.x .4', 'tm ...x.. .4'], ['bd X..... .55', 'sn ..x.x. .35'], ['tm X.xx.x .5', 'st xxxxxx .45', 'bd x....x .5']),
    reef=(['bd X....x.. .6', 'sc x...|....|....|.... .4'], ['lo X..x..x.x..x..x. .55', 'gg x...|....|....|.... .4'], ['bd X....xx. .7', 'lo x..x..x...x..x.. .6', 'bw x...|.... .4']),
    clock=(['cv x.x.x.x. .35', 'rt ....|....|....|x... .4', 'st x.xxx.x. .3'], ['bd X...X... .55', 'an ..x...x. .3'], ['cv xxxxxxxx .45', 'lh ..x...x...x..xx. .5', 'll x...x... .5', 'rt x...|....|x...|.... .45']),
    ink=(['sb x.xxx.xx .35', 'st ..x...x. .35'], ['sn ....x..x.x..x... .35', 'bd X..x.x.. .5'], ['sn ..x..x.x..x.x.xx .4', 'sb x.xxx.xx .4', 'bd X..x..x. .5', 'gs x...|....|....|.... .5']),
    feast=(['tm x.x.x.x. .4', 'cw x...x.x. .3'], ['bd X...X... .6', 'cy x...|....|....|.... .5', 'sn ..x...xx .45'], ['cw X.x.X.xx .45', 'br x...x.xx .35', 'll X..xX.x. .6', 'tm xxxxxxxx .5']),
    summits=(['an x...x... .35', 'sn X.xxX.xx.x.xX.xx .45'], ['bd X..xX.x. .7', 'cy x...|....|....|.... .6'], ['sn X.xxX.xxX.xxXxxx .55', 'an x...x.x. .5', 'bd X..xX.xx .75']),
    scissors=(['cv x..x..x. .35', 'cw ..x...xx .3', 'st x.xxx.xx .3'], ['bd X..xX... .55', 'sn ..x...x. .4'], ['cw x.xx.xx.x.xx.xxx .4', 'gs x...|....|x...|.... .5', 'bd X..x..x. .5', 'tk ..x...x. .4']))


def fight(looped, title, bpm, beats, sharps, *, A, tune, B, wide, engine, lead, tutti, sing, calm, groove, over=None, form='iAABcAB', alone=None, up=2, pluck=False, choir=False, brass=(57, 50), loud=-16.5, harp=0.06, **mix):
    """i entry, I the drums enter alone, A tune, B second tune, c calm, d drums alone, s the tune over drums and a drone, u the tune again, `up` semitones higher."""
    s = Score(title, bpm, beats, sharps); seen = set(); s.grooved = True; usual, more, solo = GROOVES[groove]
    for text in (tune, wide):
        bars = text.split('|'); assert len(bars) == 8, (title, len(bars))
        for i, one in enumerate(bars):
            sizes = [float(re.fullmatch(r'[^:]+:(\d*(?:\.\d+)?)[!~^.-]*', token).group(1)) for token in one.split()]
            assert abs(sum(sizes) - beats) < 1e-6, (title, i + 1, one)
    def play(bar, text, who, how='f', shift=0):
        for part, own in who: s.say(part, bar, how); s.line(part, bar, text, own + shift)
    def strike(bar, bars, what, level=1):
        for one in what: name, pattern, loud = one.split(' '); s.hit(name, bar, bars, pattern, float(loud) * level)
    bar = 0
    for part in form:
        again = part in seen or part == 'u'; seen.add(part)
        plucked = pluck and not again and part in 'iAs'; s.say('v2 va vc cb', bar, 'pizz.' if plucked else 'arco')
        if part == 'i':
            s.say(STRINGS + ' ti', bar, 'f'); engine(s, bar, ' '.join(A.split()[:1] * 3 + B.split()[-1:]), False); strike(bar, 4, usual, 0.8); bar += 4
        elif part == 'I':
            s.say(STRINGS + ' ti', bar, 'f'); strike(bar, 4, usual); s.bass(bar + 2, ' '.join([A.split()[0], B.split()[-1]]), ('cb', 'vc'), [0], 40, '!'); bar += 4
        elif part == 'd':
            strike(bar, 4, solo); s.bass(bar, ' '.join([A.split()[0]] * 3 + [B.split()[-1]]), ('cb',), [0], 38, '!'); s.swell(bar + 4, 0.7, 'mid'); bar += 4
        elif part == 's':
            part_, own = alone; s.say(part_, bar, 'f'); s.line(part_, bar, tune, own); strike(bar, 8, usual); s.bass(bar, A, ('cb',), [0], 38, '.'); bar += 8
        elif part in 'Au':
            chords, shift = (transposed(A, up), up) if part == 'u' else (A, 0)
            engine(s, bar, chords, again); play(bar, tune, tutti if again else lead, shift=shift); strike(bar, 8, usual + (more if again else []))
            if again:
                s.hit('cy', bar, 1, 'x', 0.6)
                if not any(p == 'tb' for p, _ in tutti): s.say('tb', bar, 'mf'); s.pad(bar, chords, ('tb',), (brass[1],), '!')
                if over and part == 'A': s.say(over[0], bar, 'f'); s.line(over[0], bar, over[1])
            bar += 8
        elif part == 'B':
            engine(s, bar, B, again); strike(bar, 8, usual + (more if again else []), 0.9); play(bar, wide, sing + ([('tp', sing[0][1] - 12)] if again and not any(p == 'tp' for p, _ in sing) else []))
            s.say('hn', bar, 'mf')
            if not any(p == 'hn' for p, _ in sing): s.pad(bar, B, ('hn',), (brass[0],), '-')
            if choir: s.say('so al te ba', bar, 'f'); s.pad(bar, B, ('so', 'al', 'te', 'ba'), (75, 67, 58, 48))
            bar += 8
        else: calm(s, bar); strike(bar, 4, usual[:1], 0.5); s.say(STRINGS + ' ti', bar + 2, 'cresc'); s.say(STRINGS + ' ti', bar + 4, 'f'); bar += 4
    return looped(s, loud=loud, harp=harp, **mix)


def timpani(s, bar, chords, text, tonic):
    """The drums follow the harmony: tonic, else fifth, else the root of the chord."""
    if getattr(s, 'grooved', False): text = re.sub(r'(?<=.)x', '.', text)  # The country has its own drums: the kettledrums only underline.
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
        s.run(bar, chords, 'va', ['_', '_', 2, '_', 3, '_'], low=52, art='.'); timpani(s, bar, chords, 'X...xx' if full else 'X.....', 'G2')
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4, 3, 2], low=57, art='.')
    def calm(s, bar):
        s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Gm Eb Cm D', ('v1', 'v2'), (74, 67), 't'); s.say('eh', bar, 'f'); s.line('eh', bar, 'G4:2~ Bb4:1 | Bb4:2~ G4:1 | Eb4:1~ G4:1~ C5:1 | A4:3'); gallop(s, bar, 'Gm Eb Cm D', 43, (0, '_', '_', 0, '_', 2), (0,)); s.say('ti', bar, 'mf'); s.drum(bar, 4, 'x...xx', 'D3')
    return fight(looped, 'Marches noyees, combat', 172, 3, -2, A='Gm Gm Eb D Gm Cm D Gm', B='Eb Bb F Gm Eb Cm D D', engine=engine, calm=calm, groove='marsh', form='iAsBdABcu', alone=('bc', -12), up=1, pluck=True, choir=True,
        tune='G4:1.5! Bb4:.5 D5:1 | C5:1 Bb4:1 G4:1 | G4:1.5! Bb4:.5 Eb5:1 | D5:2 A4:1 | G4:1.5! Bb4:.5 D5:1 | Eb5:1 D5:1 C5:1 | D5:1 C5:.5 A4:.5 F#4:1 | G4:3', wide='G5:2~ Bb5:1 | F5:2~ D5:1 | C5:1~ F5:1~ A5:1 | G5:3 | Bb5:2~ G5:1 | Eb5:1~ G5:1~ C6:1 | A5:2~ F#5:1 | A5:3',
        lead=[('eh', 0), ('cl', 0)], tutti=[('hn', 0), ('tp', 0), ('v1', 12)], sing=[('v1', 0), ('ob', 0)], over=('fl', 'r:1 D6:.5. G6:.5. D6:1. | r:3 | r:1 Bb5:.5. Eb6:.5. G6:1. | r:3 | r:1 D6:.5. G6:.5. D6:1. | r:3 | r:1 A5:.5. C6:.5. D6:1. | G6:1! r:2'))


def coast(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 2, '_'], low=43, art='.'); s.run(bar, chords, 'va', ['_', '_', 2, 3, 2, '_'], low=52, art='.'); s.run(bar, chords, 'v2', ['_', '_', 3, 4, 3, '_'], low=57, art='.'); timpani(s, bar, chords, 'X.x.x.' if full else 'X...x.', 'G2')
        s.say('tu', bar, 'mf'); s.bass(bar, chords, ('tu',), [0], 36, '.')
    def calm(s, bar):
        s.say('hn', bar, 'f'); s.line('hn', bar, 'G3:3~ | D4:3 | F4:2~ D4:1 | A3:3'); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'G G F D', ('v1', 'v2', 'va'), (79, 71, 62), 't'); s.run(bar, 'G G F D', 'vc', [0, 2, 3, 4, 3, 2], low=43); s.bass(bar, 'G G F D'); s.say('ti', bar, 'mf'); s.drum(bar, 4, 'x.....', 'G2')
    return fight(looped, 'Cote des lanternes, combat', 188, 3, 0, A='G G F G C G F G', B='Em D C G Em D F D', engine=engine, calm=calm, groove='coast', form='IAAsBcBAu', alone=('pc', 12), up=2,
        tune='G4:1! B4:.5. C5:.5. D5:1 | G5:1! D5:1 B4:1 | A4:1! C5:.5. D5:.5. F5:1 | D5:2 B4:1 | E5:1! E5:.5. D5:.5. C5:1 | D5:1! B4:1 G4:1 | A4:.5. B4:.5. C5:1 F4:1 | G4:2! r:1', wide='E5:2~ G5:1 | F#5:2~ D5:1 | E5:1~ G5:1~ C6:1 | B5:3 | G5:2~ B5:1 | A5:1.5~ F#5:.5~ D5:1 | C5:1~ F5:1~ A5:1 | A5:2 F#5:1',
        lead=[('vs', 0), ('pc', 24)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('hn', -12)], over=('pc', 'r:1 D6:.5. G6:.5. B6:1. | r:3 | r:1 C6:.5. F6:.5. A6:1. | r:1 G6:.5. B6:.5. D7:1. | r:1 E6:.5. G6:.5. C7:1. | r:3 | r:1 F6:.5. A6:.5. C7:1. | G6:1! r:2'))


def desert(looped):
    def engine(s, bar, chords, full):
        s.say('hp', bar, 'f'); s.run(bar, chords, 'hp', [0, 2, 3, 0, 4, 3, 2, 3], low=50); gallop(s, bar, chords, 38, (0, '_', '_', 2, '_', '_', 0, '_'), (0, 1.5, 3)); timpani(s, bar, chords, 'X.xxX.x.' if full else 'x..xx.x.', 'D3')
        if full: s.run(bar, chords, 'va', [2, 3, 2, 3, 4, 3, 2, 3], low=50, art='.'); s.run(bar, chords, 'v2', [3, 3, 4, 3, 3, 4, 3, 4], low=57, art='.')
    def calm(s, bar):
        s.say('vs', bar, 'f'); s.line('vs', bar, 'A5:1.5~ Bb5:.5~ A5:.5~ G5:.5~ F#5:1 | G5:1~ F5:.5~ Eb5:.5~ D5:2 | Eb5:1.5~ G5:.5~ C6:1~ Bb5:1 | A5:4'); s.line('va', bar, 'D4:4 | D4:4 | Eb4:4 | D4:4', art='t'); s.say('vc cb', bar, 'mf'); gallop(s, bar, 'D5 D5 Eb D5', 38, (0, '_', '_', 2, 0, '_', '_', '_'), (0,)); s.drum(bar, 4, 'x..xx.x.', 'D3')
    return fight(looped, 'Sables de verre, combat', 138, 4, -2, A='D Eb D Cm D Gm Eb D', B='Gm Cm D Gm Eb Cm Eb D', engine=engine, calm=calm, groove='desert', form='IsABAdcuB', alone=('eh', 0), up=2, brass=(58, 50),
        tune='D5:1! C5:.5. Bb4:.5. A4:1 F#4:1 | G4:1! Bb4:1 Eb5:1.5 D5:.5 | C5:.5. Bb4:.5. A4:.5. G4:.5. F#4:1 A4:1 | G4:3 r:1 | D5:1! C5:.5. Bb4:.5. A4:1 D5:1 | D5:.5. C5:.5. Bb4:1 G4:1 Bb4:1 | G4:.5. A4:.5. Bb4:.5. A4:.5. G4:.5. F4:.5. Eb4:1 | D4:2! r:2', wide='D5:2~ G5:1.5~ F5:.5 | Eb5:2~ C5:2 | F#5:1.5~ G5:.5~ A5:1~ F#5:1 | G5:3 r:1 | Bb5:1.5~ A5:.5~ G5:1~ Eb5:1 | C5:1~ Eb5:1~ G5:2 | Bb5:.5~ A5:.5~ G5:1~ F5:.5~ G5:.5~ Eb5:1 | D5:3 r:1',
        lead=[('ob', 0), ('cl', 0)], tutti=[('tp', 0), ('v1', 12), ('ob', 0)], sing=[('v1', 0), ('hn', -12)])


def snow(looped):
    def engine(s, bar, chords, full):
        gallop(s, bar, chords, 40, (0, 0, 2, 0, 0, 2, 0, 1), (0, 1.5, 2.5), 40); s.say('gl', bar, 'f' if full else 'mf'); s.run(bar, chords, 'gl', [4, '_', 3, '_', 5, '_', 3, '_'], low=79)
        s.run(bar, chords, 'v2', [0, 1, 2, 1], step=0.25, low=60) if full else s.pad(bar, chords, ('v2',), (71,), 't'); s.say('hp', bar, 'f'); s.run(bar, chords, 'hp', [0, 2, 3, 4, 5, 4, 3, 2], low=52); timpani(s, bar, chords, 'X.....x.' if not full else 'X..x..x.', 'E3')
    def calm(s, bar):
        s.say('so al te ba', bar, 'mp'); s.pad(bar, 'Em C Am B', ('so', 'al', 'te', 'ba'), (76, 67, 59, 47)); s.say('vb gl', bar, 'f'); s.run(bar, 'Em C Am B', 'vb', [4, 3, 2, 3], step=1, low=64); s.pad(bar, 'Em C Am B', ('v1', 'v2'), (83, 76), 't'); s.bass(bar, 'Em C Am B'); s.drum(bar, 4, 'x.......', 'E3')
    return fight(looped, 'Couronne de givre, combat', 140, 4, 1, A='Em C G D Am Em C B', B='Am D G C Am Em C B', engine=engine, calm=calm, groove='snow', form='iABcsAdBA', alone=('vb', 0), up=2, choir=True, brass=(59, 52),
        tune='E4:1.5! B4:1.5 E5:1 | G5:1.5 F#5:.5 E5:1 C5:1 | D5:1.5! B4:1.5 G4:1 | A4:3 r:1 | C5:1.5! E5:1.5 A4:1 | B4:1 E5:1 G5:2 | F#5:1 E5:1 C5:1 E5:1 | Eb5:3 r:1', wide='C6:2~ A5:1~ E5:1 | F#5:2~ A5:2 | B5:2~ G5:1~ D5:1 | E5:3 r:1 | A5:1.5~ B5:.5~ C6:2 | B5:2~ G5:2 | E5:1~ G5:1~ C6:1~ E6:1 | Eb6:3 r:1',
        lead=[('vs', 12), ('hn', -12)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)], loud=-17)


def sylve(looped):
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 0, 0, 2, 0, 0, 1, 2], low=43, art='.'); s.say('tu', bar, 'f'); s.bass(bar, chords, ('cb', 'tu'), [0, 2, 3], 38, '!'); timpani(s, bar, chords, 'X..xX.xx' if full else 'X...X.x.', 'A2'); s.run(bar, chords, 'va', [2, '_', 3, 2, '_', 3, 2, 3], low=52, art='.')
        if full: s.pad(bar, chords, ('v2',), (69,), 't')
    def calm(s, bar):
        s.say('ti', bar, 'f'); s.drum(bar, 4, 'X..xx.x.', 'A2'); s.say('te ba', bar, 'f'); s.line('ba', bar, 'A2:2! E3:2! | G2:2! D3:2! | A2:2! E3:2! | E3:3! r:1'); s.line('te', bar, 'A3:2! C4:2! | B3:2! D4:2! | C4:2! E4:2! | B3:3! r:1'); s.say('fl', bar, 'f'); s.line('fl', bar, 'r:2 E6:.25 D6:.25 E6:.5 A6:1 | r:4 | r:2 E6:.25 G6:.25 A6:.5 E6:1 | r:4'); s.bass(bar, 'Am G Am E', ('cb',), [0, 2], 38); s.pad(bar, 'Am G Am E', ('v1', 'v2'), (76, 69), 't')
    return fight(looped, 'Sylve des geants, combat', 116, 4, 0, A='Am D Am G Am D F E', B='F C G Am F C Dm E', engine=engine, calm=calm, groove='sylve', form='IAdABcAu', alone=('ba', 0), up=3, choir=True, brass=(57, 52), loud=-16,
        tune='A3:1! C4:.5. D4:.5. E4:1.5! D4:.5 | F#4:1.5! E4:.5 D4:1 A3:1 | C4:1! D4:.5. E4:.5. A4:1.5! G4:.5 | G4:1 D4:1 B3:2 | A3:1! C4:.5. D4:.5. E4:1.5! A4:.5 | A4:1.5! F#4:.5 D4:1 F#4:1 | F4:1! A4:1 C5:1 A4:1 | B4:3! r:1', wide='C5:2~ F5:1.5~ A5:.5 | G5:3~ E5:1 | D5:2~ G5:1~ B5:1 | A5:3 r:1 | C6:2~ A5:1~ F5:1 | G5:2~ E5:2 | F5:1~ A5:1~ D6:2 | B5:3 r:1',
        lead=[('hn', 0), ('bn', -12)], tutti=[('hn', 0), ('tp', 0), ('tb', -12), ('v1', 12)], sing=[('v1', 0), ('cl', 0)])


def cinders(looped):
    def engine(s, bar, chords, full):
        s.run(bar, chords, 'vc', [0, 0, 2, 0, 0, 2, 0, 2, 0, 1], low=36, art='.'); s.bass(bar, chords, ('cb',), [0, 1.5, 3, 4], 36, '.'); timpani(s, bar, chords, 'X..X..X.X.' if full else 'X..x..X.x.', 'F2'); s.say('pl', bar, 'f'); s.run(bar, chords, 'pl', [0, 0, 2, 0, 0, 2, 0, 2, 0, 1], low=36, art='.')
        s.say('xy', bar, 'f' if full else 'mf'); s.run(bar, chords, 'xy', ['_', '_', '_', '_', '_', '_', 3, 3, 4, '_'], low=72)
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4, 3, 2, 3, 2, 4, 3], low=57, art='.')
    def calm(s, bar):
        s.say('tb', bar, 'mf'); s.line('tb', bar, 'F3:5~ | Gb3:5 | F3:5~ | E3:5'); s.pad(bar, 'Fm Gb Fm C', ('v1', 'v2', 'va'), (77, 70, 60), 't'); s.drum(bar, 4, 'X..x..x.x.', 'F2'); s.bass(bar, 'Fm Gb Fm C'); s.say('bn bc', bar, 'f'); s.run(bar, 'Fm Gb Fm C', 'bc', [0, '_', 1, 2, '_', 1, 0, '_', 2, '_'], low=41, art='.')
    return fight(looped, 'Terres de scories, combat', 164, 5, -4, A='Fm Fm Db C Fm Fm Bbm C', B='Db Ab Bbm C Db Ab Gb C', engine=engine, calm=calm, groove='cinders', form='IAsABdAcB', alone=('bn', 0), up=1, brass=(60, 48), loud=-16,
        tune='F3:1.5! C4:1.5! Bb3:1 Ab3:1 | F3:1.5! Ab3:1.5 C4:2 | Db4:1.5! F4:1.5! Eb4:1 Db4:1 | C4:1.5! G3:1.5 E3:2 | F3:1.5! C4:1.5! Db4:1 C4:1 | F4:1.5! C4:1.5 Ab3:2 | Bb3:1.5! Db4:1.5! F4:1 Db4:1 | C4:3! r:2', wide='F5:2~ Ab5:2~ F5:1 | Eb5:3~ C5:2 | Db5:2~ F5:2~ Bb5:1 | G5:4 r:1 | Ab5:2~ F5:2~ Db5:1 | C5:2~ Eb5:2~ Ab5:1 | Gb5:2~ Bb5:2~ Db6:1 | C6:4 r:1',
        lead=[('tb', 0), ('bn', 0)], tutti=[('tb', 0), ('hn', 12), ('tp', 12), ('v1', 24)], sing=[('v1', 0), ('hn', -12)])


def mists(looped):
    def engine(s, bar, chords, full):
        s.say('vb', bar, 'f'); s.run(bar, chords, 'vb', [0, 2, 3, 4, 3, 2, 3, 2], low=57); gallop(s, bar, chords, 41, (0, '_', 0, 2, '_', 0, 2, '_'), (0, 1.5), 39); s.say('pn', bar, 'f'); s.run(bar, chords, 'pn', [2, 4, 3, 5, 4, 3], low=67, art='.'); timpani(s, bar, chords, 'X..x..x.' if full else 'X.......', 'C3')
        if full: s.run(bar, chords, 'v2', [1, 2, 3, 2], step=0.25, low=60)
    def calm(s, bar):
        s.say('so', bar, 'mf'); s.line('so', bar, 'Eb5:3~ D5:1 | C5:4 | D5:2~ F5:2 | D5:4'); s.say('al te', bar, 'mp'); s.pad(bar, 'Cm Ab Bb G', ('al', 'te'), (63, 56)); s.pad(bar, 'Cm Ab Bb G', ('v1', 'v2'), (79, 72), 't'); s.bass(bar, 'Cm Ab Bb G'); s.run(bar, 'Cm Ab Bb G', 'vb', [4, 3, 2, 3], step=1, low=60); s.drum(bar, 4, 'x.......', 'C3')
    return fight(looped, 'Hautes brumes, combat', 134, 4, -3, A='Cm Ab Eb Bb Cm Ab Fm G', B='Ab Bb Eb Cm Ab Bb F G', engine=engine, calm=calm, groove='mists', form='isABcABu', alone=('vb', 0), up=3, choir=True, brass=(60, 51), loud=-17,
        tune='G4:1.5! C5:1.5 Eb5:1 | Eb5:1 D5:1 C5:2 | Bb4:1.5! Eb5:1.5 G5:1 | F5:3 r:1 | G5:1.5! Eb5:1.5 C5:1 | Eb5:1 C5:1 Ab4:2 | C5:1.5! Ab4:.5 F4:1 Ab4:1 | B4:3 r:1', wide='C5:1~ Eb5:1~ Ab5:2 | F5:2~ D5:2 | G5:1~ Bb5:1~ Eb6:2 | D6:1~ C6:3 | Ab5:1~ C6:1~ Eb6:2 | D6:2~ Bb5:2 | A5:1~ C6:1~ F6:2 | D6:3 r:1',
        lead=[('cl', 0), ('vs', 12)], tutti=[('v1', 12), ('tp', 0), ('cl', 0)], sing=[('v1', 0), ('fl', 0)])


def moor(looped):
    def engine(s, bar, chords, full):
        s.line('vc', bar, ' | '.join(['D3+A3:1! D3+A3:.5. D3+A3:.5. D3+A3:1!'] * len(chords.split()))); s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); timpani(s, bar, chords, 'X.xxx.' if full else 'X..xx.', 'D3'); s.run(bar, chords, 'va', [2, 3, 2, 3, 4, 3], low=52, art='.')
        if full: s.pad(bar, chords, ('v2',), (69,), 't')
    def calm(s, bar):
        s.say('eh', bar, 'f'); s.line('eh', bar, 'D5:1.5~ C5:.5~ A4:1 | G4:1~ E4:2 | E4:1~ A4:.5~ G4:.5~ E4:1 | E4:3'); s.line('vc', bar, 'D3+A3:3 | C3+G3:3 | A2+E3:3 | A2+E3:3'); s.drum(bar, 4, 'x..xx.', 'D3'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'D C Am A', ('v1', 'v2'), (78, 69), 't')
    return fight(looped, 'Hautes-Landes, combat', 168, 3, 1, A='D C G D D C Am D', B='G D C G D C Am D', engine=engine, calm=calm, groove='moor', form='IsAABdABcu', alone=('pc', 12), up=2, brass=(57, 50),
        tune='D4:1! F#4:.5. G4:.5. A4:1 | C5:1! B4:.5. G4:.5. E4:1 | D4:.5. G4:.5. B4:.5. D5:.5. B4:1 | A4:2 A4:1 | D5:1! C5:.5. A4:.5. F#4:1 | G4:1! E4:.5. G4:.5. C5:1 | E4:.5. A4:.5. G4:.5. E4:.5. E4:1 | D4:2! r:1', wide='B4:1~ D5:2 | A5:2~ F#5:1 | E5:1~ G5:1~ C6:1 | B5:3 | A5:1~ D6:1~ A5:1 | G5:2~ E5:1 | C5:1~ E5:1~ A5:1 | F#5:3',
        lead=[('vs', 12), ('fl', 12)], tutti=[('v1', 12), ('hn', 0), ('tp', 0), ('vs', 12)], sing=[('v1', 0), ('hn', -12)])


def harvest(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.run(bar, chords, 'vc', [0, 2], step=1, low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, 3, 2], low=54, art='.'); s.run(bar, chords, 'v2', ['_', 3, 4, 3], low=57, art='.'); timpani(s, bar, chords, 'X.xxX.x.' if full else 'X...X.x.', 'D3')
        s.say('mb', bar, 'f'); s.run(bar, chords, 'mb', [0, 2, 3, 2, 4, 2, 3, 2], low=57)
    def calm(s, bar):
        s.say('cl bn', bar, 'f'); s.line('cl', bar, 'B4:.5. D5:.5. F#5:.5. D5:.5. B4:1 F#4:1 | G4:.5. B4:.5. E5:.5. B4:.5. G4:2 | F#4:.5. A#4:.5. C#5:.5. A#4:.5. F#5:1 C#5:1 | E5:3 r:1'); s.line('bn', bar, 'B2:2 F#3:2 | E3:2 B2:2 | F#3:2 C#3:2 | A2:3 r:1'); s.drum(bar, 4, 'X.x.X.xx', 'B2'); s.say('v2 va', bar, 'mp'); s.pad(bar, 'Bm Em F# A', ('v2', 'va'), (66, 59), 't')
    return fight(looped, 'Terrasses blondes, combat', 158, 4, 2, A='D D G A D G A D', B='Bm A G D Bm Em G A', engine=engine, calm=calm, groove='harvest', form='iAsABcdAB', alone=('cl', 0), up=2, brass=(59, 50),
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
    return fight(looped, 'Grand Ossuaire, combat', 150, 3, -3, A=G, B='Ab Eb Fm Cm Ab Bb G G', engine=engine, calm=calm, groove='bones', form='isAdBcABu', alone=('xy', 12), up=1, choir=True, brass=(60, 48), loud=-16,
        tune='C4:1.5! D4:.5 Eb4:1 | D4:2 B3:1 | D4:1.5! Eb4:.5 F4:1 | C4:3 | Eb4:1.5! F4:.5 Ab4:1 | G4:2 Eb4:1 | F4:1! Ab4:1 C5:1 | B4:3!', wide='C6:2~ Ab5:1 | Bb5:2~ G5:1 | Ab5:1~ G5:1~ F5:1 | G5:3 | C6:1.5~ Bb5:.5~ Ab5:1 | D6:2~ Bb5:1 | B5:1~ D6:1~ F6:1 | D6:3',
        lead=[('hn', 0), ('cs', 0)], tutti=[('hn', 0), ('tb', -12), ('v1', 12), ('tp', 0)], sing=[('v1', 0), ('ob', -12)])


def glow(looped):
    dance = [0, '_', 2, 3, '_', 4, 3, 2]
    def engine(s, bar, chords, full):
        s.say('mb', bar, 'f'); s.run(bar, chords, 'mb', dance, low=53); s.bass(bar, chords, ('cb',), [0, 1.5, 3], 40, '.'); s.run(bar, chords, 'vc', [0, '_', '_', 0, '_', '_', 2, '_'], low=41, art='.'); s.say('pl', bar, 'f'); s.comp(bar, chords, 'b..c..c.', art='.'); timpani(s, bar, chords, 'X..x..x.' if full else 'x.....x.', 'F2')
        if full: s.run(bar, chords, 'v2', [3, 4, 3, 2], low=60, art='.'); s.say('gl', bar, 'f'); s.run(bar, chords, 'gl', [5, '_', '_', 4, '_', '_', 3, '_'], low=79)
    def calm(s, bar):
        s.run(bar, 'Dm Bb F C', 'mb', dance, low=53); s.say('vb', bar, 'f'); s.run(bar, 'Dm Bb F C', 'vb', [4, 3, 2, 3], step=1, low=60); s.say('bc', bar, 'f'); s.bass(bar, 'Dm Bb F C', ('bc',), [0, 1.5, 3], 43, '.'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Dm Bb F C', ('v1', 'v2'), (77, 70), 't'); s.drum(bar, 4, 'x.......', 'F2')
    return fight(looped, 'Lueurs profondes, combat', 144, 4, 0, A='Dm G Dm C Dm G F Em', B='F G Am Em F G Bb C', engine=engine, calm=calm, groove='glow', form='IsABdAcBu', alone=('mb', 0), up=2, brass=(57, 50), loud=-17,
        tune='D5:1.5! A4:1.5 F4:1 | G4:1 B4:1 D5:2 | F5:1.5! E5:1.5 D5:1 | C5:1 E5:1 G4:2 | D5:1.5! A4:1.5 D5:1 | G5:1 D5:1 B4:2 | A4:1.5! C5:1.5 F5:1 | E5:3 r:1', wide='A5:1.5~ B5:.5~ C6:2 | D6:2~ B5:2 | C6:1.5~ B5:.5~ A5:1~ E5:1 | G5:3 r:1 | F5:1.5~ A5:.5~ C6:2 | B5:1~ D6:1~ G5:2 | F5:1~ Bb5:1~ D6:2 | C6:3 r:1',
        lead=[('cl', 0), ('ob', 0)], tutti=[('v1', 12), ('tp', 0), ('cl', 0)], sing=[('v1', 0), ('fl', 0)])


def autumn(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0], 40, '!'); s.run(bar, chords, 'vc', [0, 1, 2, 3, 2, 1], low=43, art='.'); s.say('hp', bar, 'f'); s.run(bar, chords, 'hp', [0, 2, 3, 4, 3, 2], low=52); timpani(s, bar, chords, 'X...x.' if full else 'X.....', 'B2')
        if full: s.run(bar, chords, 'v2', ['_', '_', 3, 4, 3, 4], low=57, art='.'); s.say('fl', bar, 'f'); s.run(bar, chords, 'fl', [2, 3, 4, 5, 4, 3], low=74)
    def calm(s, bar):
        s.say('cs', bar, 'f'); s.line('cs', bar, 'B3:2~ D4:1 | G3:1~ B3:1~ E4:1 | C#4:2~ E4:1 | A#3:3'); s.say('hp', bar, 'f'); s.run(bar, 'Bm Em A F#', 'hp', [0, 2, 3, 4, 3, 2], low=45); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Bm Em A F#', ('v1', 'v2'), (78, 71), 't'); s.bass(bar, 'Bm Em A F#'); s.drum(bar, 4, 'x.....', 'B2')
    return fight(looped, 'Futaie rousse, combat', 184, 3, 2, A='Bm Bm G A D Em F# Bm', B='G A D Bm Em A D F#', engine=engine, calm=calm, groove='autumn', form='iABsAcBuB', alone=('vs', 12), up=3, brass=(59, 52), harp=0.08,
        tune='F#4:1! B4:1 D5:1 | C#5:1.5! B4:.5 F#4:1 | G4:1! B4:1 E5:1 | C#5:3 | A4:1! D5:1 F#5:1 | G5:1.5! F#5:.5 E5:1 | C#5:1! E5:1 A#4:1 | B4:3!', wide='D6:2~ B5:1 | C#6:2~ A5:1 | F#5:1~ A5:1~ D6:1 | B5:3 | G5:1~ B5:1~ E6:1 | C#6:2~ A5:1 | F#5:1~ A5:1~ D6:1 | C#6:3',
        lead=[('cl', 0), ('vs', 12)], tutti=[('v1', 12), ('hn', -12), ('tp', 0)], sing=[('v1', 0), ('ob', -12)])


def reef(looped):
    def engine(s, bar, chords, full):
        s.say('hp', bar, 'f'); s.run(bar, chords, 'hp', [0, 2, 3, 4, 5, 4, 3, 2], low=45); s.run(bar, chords, 'vc', [0, 1, 2, 3, 2, 1, 2, 1], low=41, art='.'); s.bass(bar, chords, ('cb',), [0, 2.5], 38, '!'); timpani(s, bar, chords, 'X....xx.' if full else 'X....x..', 'D3'); s.run(bar, chords, 'va', [2, 3, 4, 3], low=50, art='.')
        if full: s.run(bar, chords, 'v2', [0, 1, 2, 3, 4, 3, 2, 1], step=0.25, low=57)
    def calm(s, bar):
        s.say('eh', bar, 'f'); s.line('eh', bar, 'D5:3~ Bb4:1 | A4:4 | Bb4:1~ D5:1~ F5:2 | E5:4'); s.run(bar, 'Bb F Gm C', 'hp', [0, 2, 3, 5, 6, 5, 3, 2], low=41); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'Bb F Gm C', ('v1', 'v2', 'va'), (77, 70, 62), 't'); s.bass(bar, 'Bb F Gm C'); s.drum(bar, 4, 'x.......', 'F2')
    return fight(looped, 'Mer partie, combat', 126, 4, -1, A='Dm Bb F C Dm Bb Gm A', B='Bb C F Dm Gm Dm Eb A', engine=engine, calm=calm, groove='reef', form='cAdABsAB', alone=('eh', 0), up=2, choir=True, brass=(57, 50), harp=0.07,
        tune='A4:1! D5:1.5 E5:.5 F5:1 | F5:1.5 E5:.5 D5:1 Bb4:1 | C5:1! F5:1.5 G5:.5 A5:1 | G5:3 r:1 | A5:1.5! G5:.5 F5:1 D5:1 | F5:1.5 E5:.5 D5:1 Bb4:1 | G4:1! Bb4:1 D5:1 G5:1 | E5:3 r:1', wide='D5:2~ F5:1~ Bb5:1 | G5:2~ E5:2 | A5:2~ C6:1~ F6:1 | D6:3 r:1 | Bb5:1.5~ A5:.5~ G5:1~ D5:1 | F5:2~ A5:2 | G5:1~ Bb5:1~ Eb6:2 | C#6:3 r:1',
        lead=[('hn', -12), ('ob', 0)], tutti=[('v1', 12), ('tp', 0), ('hn', -12)], sing=[('v1', 0), ('fl', 0)])


def clock(looped):
    def engine(s, bar, chords, full):
        s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', [0, 3, 2, 3], low=72); s.bass(bar, chords, ('cb',), [0, 1, 2, 3], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 0, 0, 2, '_'], low=43, art='.'); s.say('pl', bar, 'f'); s.run(bar, chords, 'pl', [0, 3, 2, 3], low=40, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X.x.X.x.', 'C3')
        if full: s.run(bar, chords, 'v2', [2, 3, 4, 3], step=0.25, low=57)
    def calm(s, bar):
        s.say('bl', bar, 'f'); s.line('bl', bar, 'C5:4 | C5:4 | C5:4 | G4:4'); s.run(bar, 'Cm Cm Ab G', 'xy', [0, '_', 3, '_'], low=72); s.say('bn', bar, 'f'); s.line('bn', bar, 'C3:.5. Eb3:.5. G3:.5. C4:.5. B3:1. G3:1. | C3:.5. Eb3:.5. G3:.5. Eb3:.5. C3:2 | Ab2:.5. C3:.5. Eb3:.5. Ab3:.5. G3:1. Eb3:1. | D3:.5. F3:.5. B3:.5. F3:.5. G3:2'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Cm Cm Ab G', ('v1', 'v2'), (79, 72), 't'); s.drum(bar, 4, 'x...x...', 'C3')
    return fight(looped, 'Ville arretee, combat', 162, 4, -3, A='Cm Cm Ab G Cm Fm G Cm', B='Eb Bb Cm Gm Ab Eb Fm G', engine=engine, calm=calm, groove='clock', form='IsABcAdBu', alone=('pn', 0), up=1, pluck=True, brass=(60, 51),
        tune='C5:.5. Eb5:.5. G5:1! G5:1. F5:1. | Eb5:.5. D5:.5. C5:1! G4:2 | Ab4:.5. C5:.5. Eb5:1! Ab5:1. G5:1. | F5:.5. D5:.5. B4:1! G4:2 | C5:.5. Eb5:.5. G5:1! C6:1. G5:1. | Ab5:.5. G5:.5. F5:1! C5:2 | B4:.5. D5:.5. F5:.5. Ab5:.5. G5:1. D5:1. | C5:1! r:3', wide='G5:2~ Eb5:1~ Bb4:1 | D5:2~ F5:2 | Eb5:1.5~ D5:.5~ C5:1~ G5:1 | Bb5:3 r:1 | C6:2~ Ab5:1~ Eb5:1 | G5:2~ Bb5:2 | Ab5:1~ G5:1~ F5:1~ C5:1 | D5:3 r:1',
        lead=[('cl', 0), ('bn', -24)], tutti=[('v1', 0), ('ob', 0), ('tp', -12)], sing=[('v1', 0), ('hn', -12)], over=('gl', 'C7:1 r:3 | r:4 | Ab6:1 r:3 | r:4 | C7:1 r:3 | r:4 | D7:1 r:3 | C7:1 r:3'))


def ink(looped):
    def engine(s, bar, chords, full):
        s.say('bc', bar, 'f'); s.run(bar, chords, 'bc', [0, '_', 0, 1, '_', 2, '_', 1], low=40, art='.'); s.bass(bar, chords, ('cb',), [0, 1.5, 2.5], 40, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', '_', 3, '_', 2], low=45, art='.'); s.say('pl', bar, 'f'); s.comp(bar, chords, '__c___c_', art='.'); timpani(s, bar, chords, 'X..x.x..' if full else 'X....x..', 'A2')
        if full: s.run(bar, chords, 'v2', [4, 3, 2, 3, 4, 3, 2, 1], step=0.25, low=57)
    def calm(s, bar):
        s.say('fl vs', bar, 'f'); s.line('vs', bar, 'E5:1.5~ D5:.5~ C5:1~ A4:1 | A4:1~ D5:1~ F5:2 | Eb5:1.5~ F#5:.5~ B4:2 | E5:4'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Am Dm B E', ('v1', 'v2'), (76, 69), 't'); s.run(bar, 'Am Dm B E', 'bc', [0, '_', '_', 2, '_', 1, '_', '_'], low=40, art='.'); s.bass(bar, 'Am Dm B E'); s.drum(bar, 4, 'x.......', 'A2')
    return fight(looped, 'Delta d\'Encre, combat', 140, 4, 0, A='Am E Am F Dm Am B E', B='F Dm Am E F Dm E Am', engine=engine, calm=calm, groove='ink', form='IsAdBAcuB', alone=('cl', 0), up=3, pluck=True, brass=(57, 52), loud=-17,
        tune='A4:1! C5:.5. B4:.5. A4:1 E5:1 | Ab4:1! B4:.5. A4:.5. Ab4:1 E4:1 | A4:1! C5:.5. D5:.5. E5:1.5 A5:.5 | A5:1 F5:1 C5:2 | F5:1! E5:.5. D5:.5. A4:1 D5:1 | E5:1! C5:.5. B4:.5. A4:2 | Eb5:1! F#5:.5. Eb5:.5. B4:1 A4:1 | Ab4:3! r:1', wide='A5:1.5~ G5:.5~ F5:1~ C5:1 | D5:1~ F5:1~ A5:2 | E5:1.5~ D5:.5~ C5:1~ A4:1 | B4:3 r:1 | C5:1~ F5:1~ A5:1~ C6:1 | A5:1~ D6:1~ F5:2 | E5:1~ Ab5:1~ B5:1~ D6:1 | C6:3 r:1',
        lead=[('vs', 0), ('cl', 0)], tutti=[('v1', 0), ('hn', -12), ('tp', 0)], sing=[('v1', 0), ('fl', 0)])


def feast(looped):
    def engine(s, bar, chords, full):
        s.say('tu', bar, 'f'); s.run(bar, chords, 'tu', [0, '_', 2, '_'], low=36, art='.'); s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.say('pl', bar, 'f'); s.comp(bar, chords, 'b_c_b_c_', art='.'); s.run(bar, chords, 'vc', [0, '_', 2, 2], low=41, art='.'); timpani(s, bar, chords, 'X.x.X.xx' if full else 'X...X.x.', 'F2'); s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', [0, '_', 3, 3, 2, '_', 3, '_'], low=72)
        if full: s.run(bar, chords, 'v2', ['_', 3, 4, 3], low=57, art='.')
    def calm(s, bar):
        s.say('bn pc', bar, 'f'); s.line('bn', bar, 'D3:1.5 F3:.5 A3:1 D4:1 | C#4:1. A3:1. E3:1 A3:1. | D3:1.5 F3:.5 A3:1 F3:1 | G3:2! C3:1. r:1'); s.line('pc', bar, 'r:3 D6:.25 E6:.25 F6:.5 | r:4 | r:3 A6:.25 G6:.25 F6:.5 | r:4'); s.say('v1 v2', bar, 'mp'); s.pad(bar, 'Dm A Dm C', ('v1', 'v2'), (77, 69), 't'); s.bass(bar, 'Dm A Dm C'); s.drum(bar, 4, 'x...x...', 'D3')
    return fight(looped, 'Table des Geants, combat', 154, 4, -1, A='F F C C F Bb C F', B='Dm A Dm C Bb F Gm C', engine=engine, calm=calm, groove='feast', form='isAAdBcAB', alone=('bn', -24), up=2, pluck=True, brass=(57, 50),
        tune='C5:.5. C5:.5. F5:1! A5:1. G5:.5. F5:.5. | A5:1! F5:1. C5:2 | Bb5:.5. A5:.5. G5:1! E5:1. C5:1. | G5:2! E5:1. r:1 | C5:.5. C5:.5. F5:1! A5:1. C6:1. | D6:1! Bb5:.5. G5:.5. F5:1. D5:1. | C5:.5. E5:.5. G5:.5. Bb5:.5. A5:1. G5:1. | F5:1! C5:1. A4:1! r:1', wide='D5:1.5 F5:.5 A5:1 D6:1 | C#6:1. A5:1. E5:1 A5:1. | F5:1.5 E5:.5 D5:1 F5:1 | G5:2! E5:1. r:1 | F5:1.5 G5:.5 Bb5:1 D6:1 | C6:1. A5:1. F5:1 A5:1. | G5:1 Bb5:1. D6:1 Bb5:1. | C6:2! G5:1. r:1',
        lead=[('ob', 0), ('cl', 0)], tutti=[('v1', 0), ('pc', 12), ('tp', -12)], sing=[('v1', 0), ('tb', -24)])


def summits(looped):
    def engine(s, bar, chords, full):
        s.say('pl', bar, 'f'); s.comp(bar, chords, 'b__fb___', art='.'); s.run(bar, chords, 'vc', [0, '_', '_', 0, 2, '_', '_', '_'], low=40, art='!'); s.bass(bar, chords, ('cb',), [0, 2, 3], 40, '!'); timpani(s, bar, chords, 'X.xxX.xx' if full else 'X..xX...', 'A2'); s.pad(bar, chords, ('va',), (60,), 't')
        s.say('gl', bar, 'ff'); s.run(bar, chords, 'gl', ['_', '_', 4, '_', '_', '_', 4, '_'], low=79)
        if full: s.run(bar, chords, 'v2', [3, 2, 3, 4], low=57, art='.')
    def calm(s, bar):
        s.say('hn tb', bar, 'f'); s.line('hn', bar, 'A3:2~ E4:2 | D4:3 B3:1 | C4:2~ F4:2 | E4:4'); s.line('tb', bar, 'A2:4 | G2:4 | F2:4 | E2:4'); s.say('v1 v2 va', bar, 'mp'); s.pad(bar, 'Am G F E', ('v1', 'v2', 'va'), (76, 69, 60), 't'); s.drum(bar, 4, 'X...x...', 'A2')
    return fight(looped, 'Monts de Fer, combat', 146, 4, 0, A='Am G F E Am C Dm E', B='F G Am C F G Dm E', engine=engine, calm=calm, groove='summits', form='IABdAcsAu', alone=('tp', 0), up=2, choir=True, brass=(60, 52), loud=-16,
        tune='A4:1! A4:.5. B4:.5. C5:1 E5:1 | D5:1.5! B4:.5 G4:2 | A4:1! C5:.5. D5:.5. F5:1 A4:1 | Ab4:3! r:1 | A4:1! A4:.5. B4:.5. C5:1 E5:1 | G5:1.5! E5:.5 C5:2 | D5:1! F5:1 A5:1 F5:1 | E5:3! r:1', wide='C5:1~ F5:1~ A5:2 | B5:3~ G5:1 | C6:2~ B5:1~ A5:1 | G5:3 r:1 | A5:1~ C6:1~ F6:2 | D6:2~ B5:2 | A5:1~ D6:1~ F6:1~ D6:1 | B5:3 r:1',
        lead=[('tp', 0), ('hn', -12)], tutti=[('tp', 0), ('hn', -12), ('v1', 12)], sing=[('v1', 0), ('hn', -12)])


def scissors(looped):
    def engine(s, bar, chords, full):
        s.bass(bar, chords, ('cb',), [0, 2], 38, '.'); s.run(bar, chords, 'vc', [0, '_', 2, '_', 0, 2, 0, '_'], low=43, art='.'); s.run(bar, chords, 'va', ['_', 2, '_', 3], low=52, art='.'); timpani(s, bar, chords, 'X..xX.x.' if full else 'X...x.x.', 'G2'); s.say('xy', bar, 'f'); s.run(bar, chords, 'xy', ['_', 4, 3, '_', '_', 4, 3, 4], low=72)
        if full: s.run(bar, chords, 'v2', [2, 3, 4, 3], step=0.25, low=57)
        else: s.run(bar, chords, 'v2', ['_', 3, '_', 4], low=55, art='.')
    def calm(s, bar):
        s.say('va vc cb', bar, 'mf'); s.run(bar, 'Gm Eb Cm D', 'va', ['_', 2, 3, '_'], low=52, art='.'); s.bass(bar, 'Gm Eb Cm D', ('vc', 'cb'), [0, 2.5], 43, '.'); s.say('gl', bar, 'ff'); s.line('gl', bar, 'G6:.5 A6:.5 Bb6:.5 D7:.5 G6:2 | Bb6:.5 G6:.5 Eb6:1 r:2 | C7:.5 Bb6:.5 G6:.5 Eb6:.5 C7:2 | F#6:1 A6:1 D7:2'); s.say('v1', bar, 'mp'); s.pad(bar, 'Gm Eb Cm D', ('v1',), (74,), 't'); s.drum(bar, 4, 'x.......', 'G2')
    return fight(looped, 'Pays Cousu, combat', 148, 4, -2, A='Gm D7/F# Gm Cm Gm D7/F# Gm D7', B='Bb F/A Gm Eb Bb F Eb D7', engine=engine, calm=calm, groove='scissors', form='isABdAcBu', alone=('pc', 12), up=1, pluck=True, brass=(58, 50), loud=-17,
        tune='G4:.5. A4:.5. Bb4:.5. D5:.5. G5:1! F#5:1. | A5:.5. F#5:.5. D5:1! C5:.5. A4:.5. D4:1. | G4:.5. Bb4:.5. D5:.5. Bb4:.5. G5:1.5! D5:.5. | Eb5:.5. D5:.5. C5:1! G4:2 | Bb4:1. D5:.5. G5:.5. Bb5:1! A5:1. | F#5:.5. A5:.5. C6:1! A5:1. F#5:1. | G5:.5. F#5:.5. G5:.5. D5:.5. Bb4:1. G4:1. | D5:1! r:3', wide='F5:1 D5:.5. F5:.5. Bb5:2 | A5:1 F5:.5. A5:.5. C6:2 | Bb5:1 G5:.5. A5:.5. Bb5:1 D6:1 | G5:3 r:1 | F5:1 D5:.5. F5:.5. Bb5:1 D6:1 | C6:1.5~ Bb5:.5~ A5:1~ F5:1 | G5:1~ Bb5:1~ A5:1~ G5:1 | F#5:2~ A5:1 r:1',
        lead=[('cl', 0), ('ob', 0)], tutti=[('v1', 0), ('fl', 12), ('cl', 0)], sing=[('v1', 0), ('ob', 0)])


BATTLES = {f'fight-{make.__name__}': make for make in (marsh, coast, desert, snow, sylve, cinders, mists, moor, harvest, bones, glow, autumn, reef, clock, ink, feast, summits, scissors)}
BATTLES |= {f'fight-{name}': make for name, make in CLASHES.items()}
