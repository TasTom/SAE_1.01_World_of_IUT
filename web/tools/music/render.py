"""Joue les partitions de pieces.py avec MuseScore et Muse Sounds, et pose les MP3 du jeu.

  python tools/music/render.py            toutes les pieces
  python tools/music/render.py title      une seule
  python tools/music/render.py --mix ...  refait le mixage sans rejouer la partition
MuseScore : variable KAVOK_MUSESCORE, ou les emplacements connus ci-dessous.
"""
import json, os, re, subprocess, sys, time, zipfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
from scipy.signal import fftconvolve
import pieces
from score import STEP, pitch

RATE = 44100
WEB = Path(__file__).resolve().parents[2]
WORK, OUT = WEB / 'artifacts' / 'music', WEB / 'assets' / 'music'
PLACES = [os.environ.get('KAVOK_MUSESCORE', ''), r'C:\Program Files\MuseScore 4\bin\MuseScore4.exe',
          str(WEB.parents[1] / 'Idle-Reparateurs-Realite/tools/musescore/MuseScore 4/bin/MuseScore4.exe')]


def wait(path, seconds):
    """MuseScore may write after it returns: wait for a file that no longer grows."""
    size = -1
    for _ in range(seconds):
        now = path.stat().st_size if path.exists() else -1
        if now > 0 and now == size: return
        size = now; time.sleep(1)
    raise SystemExit(f'MuseScore n\'a pas ecrit {path.name}')


def profile(path):
    """The sound bank is written in the score itself."""
    with zipfile.ZipFile(path) as z: items = [(i, z.read(i.filename)) for i in z.infolist()]
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for info, data in items:
            if info.filename == 'audiosettings.json': data = json.dumps({**json.loads(data), 'activeSoundProfile': 'Muse Sounds'}).encode()
            # A horn written in real sounds is taken for an alto horn, which has no recording.
            if info.filename.endswith('.mscx'): data = data.replace(b'id="bb-horn-alto"', b'id="horn"').replace(b'id="f-trumpet"', b'id="c-trumpet"')
            z.writestr(info, data)


HARPS = [os.environ.get('KAVOK_HARP', ''), str(WEB.parents[1] / 'Idle-Reparateurs-Realite/tools/music/samples/VSCO-2-CE/Strings/Harp')]
LEVELS = {'ppp': 0.2, 'pp': 0.28, 'p': 0.38, 'mp': 0.5, 'mf': 0.65, 'f': 0.85, 'ff': 1}


def strings_of(folder):
    """The recorded harp (VSCO 2 CE, public domain): {midi: sound}."""
    found = {}
    for path in sorted(Path(folder).glob('*.wav')):
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
        sound = np.frombuffer(raw, '<f4').reshape(-1, 2); level = np.abs(sound).max(1)
        found[pitch(re.search(r'_([A-G]\d)_', path.name).group(1))] = sound[max(0, np.argmax(level > level.max() * 0.04) - 80):] / level.max()
    return found


def harp(score, length, rng):
    """Plays the harp part; every string rings until it dies."""
    out = np.zeros((length + RATE * 8, 2), np.float32); beat = 60 / score.bpm
    sounds = strings_of(next(p for p in HARPS if p and Path(p).exists())); keys = np.array(sorted(sounds))
    marks = sorted((at, LEVELS[what]) for at, what in score.marks.get('hp', []) if what in LEVELS)
    for start, _, notes, art, _ in score.notes['hp']:
        level = next((v for at, v in reversed(marks) if at <= start), 0.5)
        for n in notes:
            near = keys[np.argmin(np.abs(keys - n))]; sound = sounds[near]; ratio = 2 ** ((n - near) / 12)
            size = min(int(len(sound) / ratio) - 2, RATE * 5); where = np.arange(size) * ratio; low = where.astype(int); part = (where - low)[:, None]
            played = (sound[low] * (1 - part) + sound[low + 1] * part) * level * rng.uniform(0.86, 1.0) * (1.15 if '!' in art else 1)
            played *= np.minimum(1, np.linspace(1, 0, size) * 5)[:, None] ** 0.8
            at = max(0, int((start / STEP * beat + 0.012 + rng.normal(0, 0.006)) * RATE)); out[at:at + size] += played[:len(out) - at].astype(np.float32)
    # The same kind of hall as the orchestra: two seconds, the highs dying first.
    long = int(RATE * 2.2); fall = np.linspace(0, 1, long); hall = np.stack([gaussian_filter1d(rng.normal(0, 1, long), 2.5) for _ in range(2)], 1) * np.exp(-6.5 * fall)[:, None]
    hall /= np.sqrt((hall ** 2).sum(0)); wet = np.stack([fftconvolve(out[:, c], hall[:, c])[:len(out)] for c in range(2)], 1)
    return (out + wet * 0.35) * np.array([0.8, 1.0])


def ride(sound, share=0.45):
    """A slow hand on the fader: soft pages stay soft, but are heard over a fan. No pumping."""
    hop = RATE // 10; power = np.add.reduceat((sound ** 2).mean(1), np.arange(0, len(sound), hop)) / hop
    level = 10 * np.log10(gaussian_filter1d(power, 18, mode='nearest') + 1e-9); top = np.percentile(level, 92)
    lift = np.clip((top - level) * share, -3, 12)
    return sound * 10 ** (np.interp(np.arange(len(sound)) / hop, np.arange(len(lift)) + 0.5, lift) / 20)[:, None]


def loudness(path):
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])


def render(name, musescore, again=True):
    WORK.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    piece = pieces.PIECES[name](); score = piece['score']
    xml, mscz, wav, mp3 = (WORK / f'{name}.{e}' for e in ('musicxml', 'mscz', 'wav', 'mp3'))
    if again or not wav.exists():
        xml.write_text(score.xml(), encoding='utf-8')
        for old in (mscz, wav): old.unlink(missing_ok=True)
        subprocess.run([musescore, '-o', str(mscz), str(xml)], capture_output=True, timeout=180); wait(mscz, 60); profile(mscz)
        subprocess.run([musescore, '-o', str(wav), str(mscz)], capture_output=True, timeout=900); wait(wav, 120)
    rate, sound = wavfile.read(wav); assert rate == RATE; bar = score.beats * 60 / score.bpm
    if 'hp' in score.notes:
        plucked = harp(score, len(sound), np.random.default_rng(7)); plucked *= piece.get('harp', 0.06)
        sound = np.pad(sound, ((0, max(0, len(plucked) - len(sound))), (0, 0))); sound[:len(plucked)] += plucked
    sound = ride(sound[:int((score.bars * bar + 4) * RATE)])
    if 'loop' in piece:
        # The two ends play the same bars: one melts into the other, so that the jump is exact.
        a, b = (int(at * bar * RATE) for at in piece['loop']); n = RATE; k = np.linspace(0, 1, n)[:, None]
        sound = sound[:b + RATE]; sound[b - n:b] = sound[b - n:b] * (1 - k) + sound[a - n:a] * k; sound[b:b + RATE] = sound[a:a + RATE]
    mixed = WORK / f'{name}-mix.wav'; wavfile.write(mixed, RATE, sound.astype(np.float32)); loud = loudness(mixed); gain = piece.get('loud', -18) - loud
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(mixed), '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '44100', '-c:a', 'libmp3lame', '-q:a', '3', str(OUT / mp3.name)], check=True)
    told = {'file': mp3.name}
    if 'loop' in piece: told |= {k: round(int(at * bar * RATE) / RATE, 7) for k, at in zip(('from', 'to'), piece['loop'])}
    print(f'{name}: {score.bars * bar:.0f} s, {loud:.1f} LUFS avant, gain {gain:+.1f}, {(OUT / mp3.name).stat().st_size // 1024} Ko', flush=True)
    return told


if __name__ == '__main__':
    musescore = next((p for p in PLACES if p and Path(p).exists()), None) or sys.exit('MuseScore 4 introuvable : donnez KAVOK_MUSESCORE.')
    index = WEB / 'src' / 'music-files.mjs'; 
    asked = [a for a in sys.argv[1:] if a != '--mix']
    for name in asked or pieces.PIECES:
        told = render(name, musescore, '--mix' not in sys.argv); known = json.loads(index.read_text('utf-8').split('=', 1)[1].rstrip().rstrip(';')) if index.exists() else {}
        known[name] = told; index.write_text('// Ecrit par tools/music/render.py : ou commence et finit la boucle de chaque piece, en secondes.\nexport const PIECES = ' + json.dumps({n: known[n] for n in pieces.PIECES if n in known}, indent=1) + ';\n', 'utf-8', newline='\n')
