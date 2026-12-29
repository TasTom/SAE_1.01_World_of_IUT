"""Ecrit une partition d'orchestre en MusicXML : nuances, soufflets, liaisons, articulations.

MuseScore la joue avec Muse Sounds. Les hauteurs sont en sons reels, les durees en noires ;
la plus petite valeur est la double croche. Une partie joue une voix (accords permis).
"""
import re
from xml.sax.saxutils import escape

STEP = 4  # subdivisions of a quarter
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
KINDS = {'': (0, 4, 7), 'm': (0, 3, 7), 'dim': (0, 3, 6), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), '5': (0, 7, 12), 'aug': (0, 4, 8),
         # Rich chords: the notes that colour them come first, for a pad of three voices takes only three.
         '6': (4, 9, 7, 0), 'm6': (3, 9, 7, 0), 'add9': (4, 2, 7, 0), 'madd9': (3, 2, 7, 0), '9': (4, 10, 2, 7, 0), 'm9': (3, 10, 7, 2, 0), 'maj9': (4, 11, 2, 7, 0), 'dim7': (3, 6, 9, 0), 'm7b5': (3, 10, 6, 0), '7b9': (4, 10, 1, 7, 0), '7#5': (4, 10, 8, 0), 'q': (0, 5, 10), 'lyd': (4, 6, 11, 0), 'mM7': (3, 11, 7, 0)}
# name: (label, MusicXML sound, clef, midi program, low, high)
RECORDED = ('hp', 'pn', 'pl')  # Played by recorded.py, not by MuseScore.
PARTS = {
    'fl': ('Flute', 'wind.flutes.flute', 'G', 74, 60, 98), 'ob': ('Oboe', 'wind.reed.oboe', 'G', 69, 58, 89),
    'cl': ('Clarinet', 'wind.reed.clarinet.bflat', 'G', 72, 50, 91), 'bn': ('Bassoon', 'wind.reed.bassoon', 'F', 71, 34, 72),
    'hn': ('Horn', 'brass.french-horn', 'G', 61, 41, 77), 'tp': ('Trumpet', 'brass.trumpet', 'G', 57, 54, 84),
    'tb': ('Trombone', 'brass.trombone', 'F', 58, 40, 70), 'tu': ('Tuba', 'brass.tuba', 'F', 59, 26, 58),
    'ti': ('Timpani', 'drum.timpani', 'F', 48, 38, 57), 'gl': ('Glockenspiel', 'pitched-percussion.glockenspiel', 'G', 10, 67, 108),
    'pc': ('Piccolo', 'wind.flutes.flute.piccolo', 'G', 73, 74, 105), 'eh': ('English Horn', 'wind.reed.english-horn', 'G', 70, 52, 81), 'bc': ('Bass Clarinet', 'wind.reed.clarinet.bass', 'F', 72, 38, 74),
    'mb': ('Marimba', 'pitched-percussion.marimba', 'G', 13, 45, 96), 'xy': ('Xylophone', 'pitched-percussion.xylophone', 'G', 14, 65, 108), 'vb': ('Vibraphone', 'pitched-percussion.vibraphone', 'G', 12, 53, 89), 'bl': ('Tubular Bells', 'pitched-percussion.tubular-bells', 'G', 15, 60, 77),
    'vs': ('Violin', 'strings.violin', 'G', 41, 55, 98), 'cs': ('Violoncello', 'strings.cello', 'F', 43, 36, 76),
    'pn': ('Piano', 'keyboard.piano', 'G', 0, 24, 105), 'pl': ('Piano, left hand', 'keyboard.piano', 'F', 0, 24, 105),
    'hp': ('Harp', 'pluck.harp', 'G', 47, 24, 103),
    'so': ('Soprano', 'voice.soprano', 'G', 53, 60, 84), 'al': ('Alto', 'voice.alto', 'G', 53, 55, 74),
    'te': ('Tenor', 'voice.tenor', 'G', 53, 48, 69), 'ba': ('Bass', 'voice.bass', 'F', 53, 40, 64),
    'v1': ('Violins 1', 'strings.violin', 'G', 49, 55, 100), 'v2': ('Violins 2', 'strings.violin', 'G', 49, 55, 93),
    'va': ('Violas', 'strings.viola', 'C', 49, 48, 84), 'vc': ('Violoncellos', 'strings.cello', 'F', 49, 36, 76),
    'cb': ('Contrabasses', 'strings.contrabass', 'F', 49, 28, 58),
}


def pitch(name):
    step, sign, octave = re.fullmatch(r'([A-G])([#b]?)(-?\d)', name).groups()
    return 12 * (int(octave) + 1) + PC[step] + {'#': 1, 'b': -1, '': 0}[sign]


def chord(name):
    """'Dm/F' -> (pitch class of the bass, pitch classes)."""
    top, _, bass = name.partition('/')
    root, kind = re.fullmatch(r'([A-G][#b]?)(.*)', top).groups()
    root = pitch(root + '0') % 12
    return (pitch(bass + '0') % 12 if bass else root), [(root + i) % 12 for i in KINDS[kind]]


def near(pc, around):
    """The note of this class closest to a height."""
    low = around - (around - pc) % 12
    return low if around - low <= 6 else low + 12


class Score:
    def __init__(self, title, bpm, beats=4, sharps=0, strict=False):
        """`beats` counts quarters: 3.5 is a bar of 7/8. `strict` checks the length of every bar written."""
        self.title, self.bpm, self.beats, self.sharps, self.strict = title, bpm, beats, sharps, strict
        self.notes, self.marks, self.hits, self.bars = {}, {}, [], 0
        self.size = round(beats * STEP); assert self.size == beats * STEP

    def note(self, part, at, long, notes, art='', slur=False):
        notes = [pitch(n) if isinstance(n, str) else n for n in ([notes] if isinstance(notes, (str, int)) else notes)]
        low, high = PARTS[part][4:]
        for n in notes:
            assert low <= n <= high, f'{self.title}: {part} {FLAT[n % 12]}{n // 12 - 1} at bar {at / self.beats + 1:.2f}'
        start, size = round(at * STEP), round(long * STEP)
        assert abs(at * STEP - start) < 1e-6 and size > 0, (part, at, long)
        self.notes.setdefault(part, []).append((start, size, sorted(set(notes)), art, slur))
        self.bars = max(self.bars, -(-(start + size) // self.size))

    def line(self, part, bar, text, shift=0, art=''):
        """'D5:2 A5:1.5 r:1 | B5:1! E5:.5.' ; '!' accent, '.' staccato, '~' slurred to the next."""
        at = bar * self.beats
        if self.strict:
            for i, one in enumerate(text.split('|')):
                size = sum(float(re.match(r'[^:]+:(\d*(?:\.\d+)?)', token).group(1)) for token in one.split()); assert abs(size - self.beats) < 1e-6, f'{self.title}: {part}, bar {i + 1} of the line lasts {size}: {one}'
        for token in text.replace('|', ' ').split():
            name, long, sign = re.fullmatch(r'([^:]+):(\d*(?:\.\d+)?)([!~^.*-]*)', token).groups()
            long = float(long)
            if name != 'r':
                self.note(part, at, long, [pitch(n) + shift for n in name.split('+')], art + sign, '~' in sign)
            at += long
        return at / self.beats

    def say(self, part, bar, what):
        """A dynamic ('mp'), 'cresc'/'dim' (a wedge up to the next mark) or words ('pizz.')."""
        for one in part.split():
            self.marks.setdefault(one, []).append((round(bar * self.beats * STEP), what))

    # -- output --
    def xml(self):
        order = [p for p in PARTS if p in self.notes and p not in RECORDED]
        out = ['<?xml version="1.0" encoding="UTF-8"?>', '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">',
               f'<score-partwise version="4.0"><work><work-title>{escape(self.title)}</work-title></work><part-list>']
        for i, p in enumerate(order, 1):
            label, sound, _, program = PARTS[p][:4]
            ensemble = '<ensemble/>' if p in ('v1', 'v2', 'va', 'vc', 'cb', 'so', 'al', 'te', 'ba') else '<solo/>'
            out.append(f'<score-part id="P{i}"><part-name>{label}</part-name><score-instrument id="P{i}-I1"><instrument-name>{label}</instrument-name><instrument-sound>{sound}</instrument-sound>{ensemble}</score-instrument><midi-instrument id="P{i}-I1"><midi-channel>{(i - 1) % 9 + 1}</midi-channel><midi-program>{program}</midi-program></midi-instrument></score-part>')
        out.append('</part-list>')
        for i, p in enumerate(order, 1):
            out.append(f'<part id="P{i}">'); out += self._part(p, i == 1); out.append('</part>')
        out.append('</score-partwise>')
        return '\n'.join(out)

    def _part(self, p, first):
        size, clef = self.size, PARTS[p][2]
        events = sorted(self.notes[p]); marks = sorted(self.marks.get(p, []), key=lambda m: (m[0], m[1] not in ('cresc', 'dim')))
        for a, b in zip(events, events[1:]):
            assert a[0] + a[1] <= b[0], f'{self.title}: {p} overlaps at bar {b[0] / size + 1:.2f}'
        # Rests fill the holes; then everything is cut at the bar lines.
        line, at = [], 0
        for start, long, notes, art, slur in events:
            if start > at: line.append((at, start - at, None, '', False))
            line.append((start, long, notes, art, slur)); at = start + long
        if at < self.bars * size: line.append((at, self.bars * size - at, None, '', False))
        bars = [[] for _ in range(self.bars)]; slurred = False
        for start, long, notes, art, slur in line:
            opens, closes = slur and not slurred, slurred and not slur
            pieces, at, end = [], start, start + long
            while at < end:
                room = min(end, (at // size + 1) * size) - at
                part = next(v for v in (16, 12, 8, 6, 4, 3, 2, 1) if v <= room)
                pieces.append((at, part)); at += part
            for k, (at, part) in enumerate(pieces):
                bars[at // size].append((at, part, notes, art if not k else '', k > 0, k < len(pieces) - 1, opens and not k, closes and k == len(pieces) - 1))
            slurred = slur if notes else False
        out, wedge = [], False
        for b, content in enumerate(bars):
            out.append(f'<measure number="{b + 1}">')
            if b == 0:
                sign, row = {'G': ('G', 2), 'F': ('F', 4), 'C': ('C', 3)}[clef]
                out.append(f'<attributes><divisions>{STEP}</divisions><key><fifths>{self.sharps}</fifths></key><time><beats>{self.beats if self.beats == int(self.beats) else self.size // 2}</beats><beat-type>{4 if self.beats == int(self.beats) else 8}</beat-type></time><clef><sign>{sign}</sign><line>{row}</line></clef></attributes>')
                if first: out.append(f'<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>{self.bpm}</per-minute></metronome></direction-type><sound tempo="{self.bpm}"/></direction>')
            for at, long, notes, art, tied, ties, opens, closes in content:
                while marks and marks[0][0] <= at:
                    what = marks.pop(0)[1]
                    if wedge: out.append('<direction><direction-type><wedge type="stop"/></direction-type></direction>'); wedge = False
                    if what in ('cresc', 'dim'): out.append(f'<direction placement="below"><direction-type><wedge type="{"crescendo" if what == "cresc" else "diminuendo"}"/></direction-type></direction>'); wedge = True
                    elif re.fullmatch(r'p{1,3}|f{1,3}|mp|mf|sfz|fp', what): out.append(f'<direction placement="below"><direction-type><dynamics><{what}/></dynamics></direction-type></direction>')
                    else: out.append(f'<direction placement="above"><direction-type><words>{what}</words></direction-type></direction>')
                kind, dots = {16: ('whole', 0), 12: ('half', 1), 8: ('half', 0), 6: ('quarter', 1), 4: ('quarter', 0), 3: ('eighth', 1), 2: ('eighth', 0), 1: ('16th', 0)}[long]
                if notes is None:
                    out.append(f'<note><rest/><duration>{long}</duration><voice>1</voice><type>{kind}</type>{"<dot/>" * dots}</note>'); continue
                for k, n in enumerate(notes):
                    name = FLAT[n % 12]; alter = {'b': -1, '#': 1}.get(name[1:], 0)
                    ties_xml = ('<tie type="stop"/>' if tied else '') + ('<tie type="start"/>' if ties else '')
                    arts = ''.join(x for c, x in (('.', '<staccato/>'), ('!', '<accent/>'), ('^', '<strong-accent/>'), ('-', '<tenuto/>')) if c in art)
                    marked = ('<tied type="stop"/>' if tied else '') + ('<tied type="start"/>' if ties else '')
                    if not k: marked += ('<slur type="stop" number="1"/>' if closes else '') + ('<slur type="start" number="1"/>' if opens else '') + (f'<articulations>{arts}</articulations>' if arts else '')
                    if '*' in art and not k: marked += '<ornaments><trill-mark/></ornaments>'
                    if 't' in art and not k: marked += '<ornaments><tremolo type="single">3</tremolo></ornaments>'
                    out.append(f'<note>{"<chord/>" if k else ""}<pitch><step>{name[0]}</step>{f"<alter>{alter}</alter>" if alter else ""}<octave>{n // 12 - 1}</octave></pitch><duration>{long}</duration>{ties_xml}<voice>1</voice><type>{kind}</type>{"<dot/>" * dots}{f"<notations>{marked}</notations>" if marked else ""}</note>')
            if b == self.bars - 1 and wedge: out.append('<direction><direction-type><wedge type="stop"/></direction-type></direction>')
            out.append('</measure>')
        return out

    # -- textures: what an orchestra does under a tune. `chords` is 'Dm G C Am', one per bar ('Dm,G' two in a bar). --
    def harmony(self, bar, chords):
        for i, cell in enumerate(chords.split()):
            names = cell.split(',')
            for k, name in enumerate(names):
                yield (bar + i) * self.beats + k * self.beats / len(names), self.beats / len(names), *chord(name)

    def pad(self, bar, chords, parts=('v2', 'va', 'vc'), around=(67, 60, 50), art='', cut=0):
        """Held chords, each voice moving as little as it can."""
        last = list(around)
        for at, long, _, tones in self.harmony(bar, chords):
            free = list(tones[:3]) if len(parts) <= 3 else list(tones)
            for k, part in enumerate(parts):
                pool = free or list(tones); note = min((near(pc, last[k]) for pc in pool), key=lambda n: (abs(n - last[k]), abs(n - around[k])))
                if abs(note - around[k]) > 7: note = near(note % 12, around[k])
                if note % 12 in free: free.remove(note % 12)
                low, high = PARTS[part][4:]
                while note < low: note += 12
                while note > high: note -= 12
                self.note(part, at, long - cut, note, art); last[k] = note

    def bass(self, bar, chords, parts=('cb',), beats=None, around=40, art=''):
        """The bass: held, or on the beats given ('0 2.5')."""
        for at, long, root, _ in self.harmony(bar, chords):
            for part in parts:
                note = near(root, around); low, high = PARTS[part][4:]
                while note < low: note += 12
                while note > high: note -= 12
                if beats is None: self.note(part, at, long, note, art)
                else:
                    hits = [b for b in beats if b < long]
                    for h, end in zip(hits, hits[1:] + [long]): self.note(part, at + h, min(end - h, 1), note, art)

    def run(self, bar, chords, part, pattern, step=0.5, low=50, art=''):
        """An ostinato or an arpeggio: `pattern` counts chord tones upward from `low`; '_' is a rest."""
        for at, long, root, tones in self.harmony(bar, chords):
            ladder = sorted(n for n in range(low, low + 40) if n % 12 in tones)
            for k in range(round(long / step)):
                sign = pattern[k % len(pattern)]
                if sign != '_': self.note(part, at + k * step, step, ladder[sign], art)

    def comp(self, bar, chords, pattern, part='pl', bass=40, around=57, size=3, art=''):
        """A left hand: 'b.c.c.' over one bar; 'b' the bass, 'f' its fifth, 'c' the chord, '.' goes on, '_' a rest."""
        cells = [(at, at + long, root, tones) for at, long, root, tones in self.harmony(bar, chords)]; step = self.beats / len(pattern)
        for b in range(len(chords.split())):
            for k, sign in enumerate(pattern):
                if sign in '._': continue
                end = next((j for j in range(k + 1, len(pattern)) if pattern[j] != '.'), len(pattern)); at = (bar + b) * self.beats + k * step
                root, tones = next((r, t) for a, z, r, t in cells if a <= at < z)
                if sign == 'c':
                    pool = [t for t in tones if t != root][:size] if len(tones) > size else list(tones)
                    self.note(part, at, (end - k) * step, [near(t, around) for t in pool], art, '~' in art)
                else:
                    low = near(root if sign == 'b' else (root + 7 if (root + 7) % 12 in tones else tones[-1]) % 12, bass); self.note(part, at, (end - k) * step, low, art, '~' in art)

    def drum(self, bar, bars, text, note, part='ti', art=''):
        """'x..x' over one bar, repeated; 'X' accented."""
        step = self.beats / len(text)
        for b in range(bar, bar + bars):
            for k, sign in enumerate(text):
                if sign != '.': self.note(part, b * self.beats + k * step, min(step, 1), note, art + ('!' if sign == 'X' else ''))

    def hit(self, name, bar, bars, text, level=0.6):
        """A percussion of recorded.py: 'X.x.|x.xo' is a cycle of bars; 'X' strong, 'x' plain, 'o' soft."""
        cycle = text.replace(' ', '').split('|')
        for b in range(bars):
            one = cycle[b % len(cycle)]; step = self.beats / len(one)
            for k, sign in enumerate(one):
                if sign != '.': self.hits.append(((bar + b) * self.beats + k * step, name, min(1, level * {'X': 1.4, 'x': 1, 'o': 0.55}[sign])))

    def swell(self, bar, level=0.6, kind='mid'):
        """A cymbal that rises and breaks on this bar."""
        self.hits.append((bar * self.beats, kind, level))

    def voices(self, bar, text, *parts):
        """The same line in several parts: voices(8, tune, ('v1', 12), ('hn', -12))."""
        for part, shift in parts: self.line(part, bar, text, shift)


def transposed(chords, up):
    """The same chords, `up` semitones higher."""
    def move(name): root = re.match(r'[A-G][#b]?', name).group(); at = (PC[root[0]] + {'#': 1, 'b': -1}.get(root[1:], 0) + up) % 12; return FLAT[at] + name[len(root):]
    return ' '.join(','.join('/'.join(move(x) for x in one.split('/')) for one in cell.split(',')) for cell in chords.split())
