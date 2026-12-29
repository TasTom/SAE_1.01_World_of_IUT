"""Les instruments que MuseScore ne joue pas ici : harpe, piano droit et percussions de VSCO 2 CE (domaine public).

Chaque percussion est un groupe d'enregistrements, du plus doux au plus fort. `gain` est la crete d'un
coup accentue, comptee par rapport aux pages fortes de l'orchestre.
"""
import functools, os, re, subprocess
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import fftconvolve
from score import STEP, pitch

RATE = 44100
WEB = Path(__file__).resolve().parents[2]
_HARP = os.environ.get('KAVOK_HARP', '')
PLACES = [os.environ.get('KAVOK_SAMPLES', ''), str(Path(_HARP).parents[1]) if _HARP else '', str(WEB.parents[1] / 'Idle-Reparateurs-Realite/tools/music/samples/VSCO-2-CE')]
LEVELS = {'ppp': 0.2, 'pp': 0.28, 'p': 0.38, 'mp': 0.5, 'mf': 0.65, 'f': 0.85, 'ff': 1}
# name: (files, softest first; gain; left -1 .. right 1; seconds kept)
KIT = {
    'bd': ([f'BDrumNewhit_v{v}' for v in range(1, 8)], 2.6, 0, 3), 'sn': ([f'Snare2-HitSN_v{v}' for v in (1, 3, 5, 7, 9)], 1.5, 0.15, 1.2), 'sd': ([f'Snare2-HitNS_v{v}' for v in (1, 3, 5, 6)], 1.5, 0.1, 1.2),
    'st': ([f'Snare2-taps_v{v}' for v in (1, 2, 3, 4)], 0.8, 0.15, 0.8), 'lo': ([f'Tumba-HitN_v{v}' for v in (1, 2, 3)], 1.9, -0.25, 0.8), 'mi': ([f'Conga-HitN_v{v}' for v in (1, 2, 3)], 1.6, -0.1, 0.8), 'hi': ([f'Quinto-HitN_v{v}' for v in (1, 2, 3)], 1.4, 0.1, 0.8),
    'll': ([f'LogDrumLo_MedM_v{v}' for v in (1, 2, 3)], 1.5, -0.3, 1.2), 'lh': ([f'LogDrumHi_MedM_v{v}' for v in (1, 2, 3)], 1.4, 0.3, 1.2), 'cv': ([f'Claves1_Hit_v{v}' for v in (1, 2, 3)], 0.8, 0.35, 0.7), 'cw': ([f'Cowbell1_Hit_v{v}' for v in (1, 2, 3, 4)], 0.7, -0.35, 1.2),
    'tm': (['Tamb1-Hit_v1', 'Tamb1-Hit_v2'], 0.8, 0.4, 1), 'ts': (['Tamb1-Shake_v1'], 0.5, 0.4, 0.8), 'tr': (['Triangle3-Hit_v1', 'Triangle3-Hit_v2'], 0.45, 0.45, 4), 'tk': (['Triangle6-HitM_v1', 'Triangle6-HitM_v2'], 0.4, 0.45, 1),
    'sl': (['Sleighbells_Hit_v1'], 0.5, -0.4, 1.5), 'gu': (['Guiro-Hit_v1'], 0.5, 0.3, 0.8), 'gs': (['Guiro-Slow_v1'], 0.5, 0.3, 2), 'rt': (['Ratchet1-Crank_v1'], 0.6, 0.3, 1.5), 'an': ([f'Anvil_Hit1_v{v}' for v in (1, 2, 3)], 1.0, 0.25, 2), 'br': ([f'BrakeDrum1_Hammer_v{v}' for v in (1, 2, 3)], 0.8, -0.25, 1.5),
    'cy': ([f'cymbal-crash1_{v}' for v in ('pp', 'mp', 'mf', 'ff')], 1.4, -0.1, 7), 'sc': ([f'susCymb1-hit_{v}' for v in ('pp', 'mp', 'f', 'fff')], 1.0, 0.2, 6), 'sb': ([f'susCymb1-hitstick_{v}' for v in ('pp', 'mp', 'f', 'fff')], 0.45, 0.25, 1.5), 'be': ([f'susCymb1-hit-bell_{v}' for v in ('pp', 'mf', 'fff')], 0.6, 0.2, 4),
    'gg': ([f'gongHit_{v}' for v in ('p', 'mf', 'f', 'fff')], 1.8, 0, 14), 'bt': (['BellTree_Stroke2_v1'], 0.5, 0.35, 5), 'bw': (['susCymb1-bow-1', 'susCymb1-bow-2'], 0.6, -0.3, 10), 'rb': (['bassdrum_rub1_v1', 'bassdrum_rub2_v1'], 0.8, 0, 4.5),
}
SWELL = {'long': 'susCymb1-cresc-Long_v1', 'mid': 'susCymb1-cresc-Median_v1', 'short': 'susCymb1-cresc-Short_v1'}


def home():
    return next(Path(p) for p in PLACES if p and Path(p).exists())


@functools.lru_cache(None)
def read(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2)


def onset(sound):
    """From just before the attack, at a peak of one."""
    level = np.abs(sound).max(1); return sound[max(0, np.argmax(level > level.max() * 0.04) - 80):] / level.max()


@functools.lru_cache(None)
def keys_of(folder, mark):
    """{midi: sound} of a folder of recorded notes; `mark` picks one layer."""
    found = {}
    for path in sorted((home() / folder).glob('*.wav')):
        if not re.search(mark, path.name): continue
        found.setdefault(pitch(re.search(r'_([A-G]\d)_', path.name).group(1)), onset(read(path)))
    return found


def hall(out, rng, share, seconds=2.2):
    """The same kind of hall as the orchestra: the highs dying first."""
    long = int(RATE * seconds); fall = np.linspace(0, 1, long); room = np.stack([gaussian_filter1d(rng.normal(0, 1, long), 2.5) for _ in range(2)], 1) * np.exp(-6.5 * fall)[:, None]
    room /= np.sqrt((room ** 2).sum(0)); return out + share * np.stack([fftconvolve(out[:, c], room[:, c])[:len(out)] for c in range(2)], 1)


def marks_of(score, part):
    marks = sorted((at, LEVELS[what]) for at, what in score.marks.get(part, []) if what in LEVELS)
    return lambda start: next((v for at, v in reversed(marks) if at <= start), 0.5)


def bend(sound, ratio, size):
    where = np.arange(size) * ratio; low = where.astype(int); part = (where - low)[:, None]
    return sound[low] * (1 - part) + sound[low + 1] * part


def harp(score, length, rng):
    """Every string rings until it dies."""
    out = np.zeros((length + RATE * 8, 2), np.float32); beat = 60 / score.bpm; sounds = keys_of('Strings/Harp', '.'); keys = np.array(sorted(sounds)); level_at = marks_of(score, 'hp')
    for start, _, notes, art, _ in score.notes['hp']:
        level = level_at(start)
        for n in notes:
            near = keys[np.argmin(np.abs(keys - n))]; sound = sounds[near]; ratio = 2 ** ((n - near) / 12)
            size = min(int(len(sound) / ratio) - 2, RATE * 5)
            played = bend(sound, ratio, size) * level * rng.uniform(0.86, 1.0) * (1.15 if '!' in art else 1)
            played *= np.minimum(1, np.linspace(1, 0, size) * 5)[:, None] ** 0.8
            at = max(0, int((start / STEP * beat + 0.012 + rng.normal(0, 0.006)) * RATE)); out[at:at + size] += played[:len(out) - at].astype(np.float32)
    return hall(out, rng, 0.35) * np.array([0.8, 1.0])


def piano(score, length, rng):
    """An upright: three layers; the damper falls at the end of the note, unless '~' keeps the pedal down."""
    out = np.zeros((length + RATE * 8, 2), np.float32); beat = 60 / score.bpm; layers = [(0.42, 'pp'), (0.75, 'mf'), (9, '_f_')]; levels = {p: marks_of(score, p) for p in ('pn', 'pl')}
    for start, long, notes, art, slur, hand in [(*one, p) for p in ('pn', 'pl') for one in score.notes.get(p, [])]:
        level = levels[hand](start) * (1.2 if '!' in art else 1) * rng.uniform(0.9, 1.0); sounds = keys_of('Keys/Upright Nr1', next(name for top, name in layers if level < top)); keys = np.array(sorted(sounds))
        held = long / STEP * beat * (0.45 if '.' in art else 1) + (1.6 if slur else 0.12)
        for n in notes:
            near = keys[np.argmin(np.abs(keys - n))]; sound = sounds[near]; ratio = 2 ** ((n - near) / 12); size = min(int(len(sound) / ratio) - 2, int((held + 0.3) * RATE))
            played = bend(sound, ratio, size) * level; tail = min(size, int(0.3 * RATE)); played[size - tail:] *= np.linspace(1, 0, tail)[:, None] ** 2
            side = np.clip((n - 60) / 60, -0.4, 0.4); at = max(0, int((start / STEP * beat + 0.01 + rng.normal(0, 0.005)) * RATE))
            out[at:at + size] += (played * [1 - side, 1 + side])[:len(out) - at].astype(np.float32)
    return hall(out, rng, 0.3)


def kit(score, length, rng):
    """The drums and all that is struck, shaken or scraped."""
    out = np.zeros((length + RATE * 15, 2), np.float32); beat = 60 / score.bpm; turn = {}; folder = home() / 'Percussion'
    for start, name, level in sorted(score.hits):
        if name in SWELL:
            # A swell is placed by its summit.
            sound = read(folder / (SWELL[name] + '.wav')); power = gaussian_filter1d(np.abs(sound).max(1), 2000); top = int(np.argmax(power)); sound = sound / np.abs(sound).max()
            at = int(start * beat * RATE) - top; cut = max(0, -at); sound = sound[cut:top + RATE * 3] * level * 1.1; at += cut
            sound = sound * np.minimum(1, np.linspace(1, 0, len(sound)) * (len(sound) / RATE / 2.5))[:, None]
        else:
            files, gain, side, long = KIT[name]; layer = files[min(len(files) - 1, int(level * len(files)))]
            takes = sorted(folder.glob(layer + '*.wav')); assert takes, layer; turn[name] = turn.get(name, -1) + 1
            sound = onset(read(takes[turn[name] % len(takes)]))[:int(long * RATE)]; tail = min(len(sound), RATE // 5)
            sound = sound * gain * level ** 1.4 * rng.uniform(0.88, 1.0) * np.array([1 - max(0, side), 1 + min(0, side)]); sound[-tail:] *= np.linspace(1, 0, tail)[:, None]
            at = max(0, int((start * beat + 0.008 + rng.normal(0, 0.004)) * RATE))
        out[at:at + len(sound)] += sound[:max(0, len(out) - at)].astype(np.float32)
    return hall(out, rng, 0.22, 1.8)
