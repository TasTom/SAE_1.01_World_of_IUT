"""Fabrique les bruitages du jeu a partir d'enregistrements du domaine public (voir README.md).

  python -P tools/sfx/build.py [dossier des sources]

Tous les bruitages courts tiennent dans un seul MP3 (`noises.mp3`) ; `src/noise-files.mjs` dit ou
commence chacun. Les ambiances sont des boucles, une par fichier (`air-*.mp3`).
"""
import json, os, re, subprocess, sys
from functools import lru_cache
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

RATE = 44100
WEB = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else WEB / 'artifacts' / 'sfx' / 'src'
OUT = WEB / 'assets' / 'sound'
RPG = 'rpg/x/RPG Sound Pack/'
PERCUSSION = Path(os.environ.get('KAVOK_PERCUSSION', WEB.parents[1] / 'Idle-Reparateurs-Realite/tools/music/samples/VSCO-2-CE/Percussion'))
PLACES = {
    'k': 'kenney/x/OGG/{}.ogg', 'o': 'cc0rpg/x/{}.ogg', 'c': 'creature/x/{}.ogg', 's': 'sword/x/sword - StarNinjas/sword.{}.ogg', 'd': 'clash/x/sword_clash.{}.ogg',
    'b': RPG + 'battle/{}.wav', 'i': RPG + 'inventory/{}.wav', 'g': RPG + 'NPC/gutteral beast/mnstr{}.wav', 'h': RPG + 'NPC/shade/shade{}.wav', 'z': RPG + 'NPC/slime/slime{}.wav',
    'G': RPG + 'NPC/giant/giant{}.wav', 'O': RPG + 'NPC/ogre/ogre{}.wav', 'B': RPG + 'NPC/beetle/bite-small{}.wav', 'w': RPG + 'world/{}.wav',
    'f': 'steps/x/Fantozzi-footsteps/flac/Fantozzi-{}.flac', 'n': 'snow/x/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_{}.flac', 't': 'clock/x/ticking clock - tick{}.wav',
}


def decode(path, channels=1):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, channels).astype(np.float64)


@lru_cache(None)
def sample(name):
    kind, which = name.split(':'); path = PERCUSSION / f'{which}.wav' if kind == 'p' else SRC / PLACES[kind].format(which)
    sound = decode(path)[:, 0]; level = np.abs(sound); first = np.argmax(level > level.max() * 0.08)
    return sound[max(0, first - 130):] / level.max()


def cut(sound, low=0, high=0):
    if high: sound = sosfilt(butter(2, high, 'highpass', fs=RATE, output='sos'), sound, axis=0)
    if low: sound = sosfilt(butter(2, low, 'lowpass', fs=RATE, output='sos'), sound, axis=0)
    return sound


def layer(name, gain=0, at=0, rate=1, long=0, low=0, high=0):
    """One recording in a noise: gain in decibels, `at` seconds late, `rate` lower than 1 is deeper."""
    sound = sample(name)
    if rate != 1: sound = np.interp(np.arange(int(len(sound) / rate)) * rate, np.arange(len(sound)), sound)
    sound = cut(sound, low, high)
    if long: sound = sound[:int(long * RATE)]
    fade = min(len(sound), int(RATE * (0.12 if long else 0.02))); sound = sound.copy(); sound[len(sound) - fade:] *= np.linspace(1, 0, fade)
    return np.concatenate([np.zeros(int(at * RATE)), sound * 10 ** (gain / 20)])


def mix(*layers):
    parts = [layer(one) if isinstance(one, str) else layer(one[0], **one[1]) for one in layers]
    out = np.zeros(max(map(len, parts)))
    for part in parts: out[:len(part)] += part
    return out


L = lambda name, gain=0, at=0, rate=1, **more: (name, dict(gain=gain, at=at, rate=rate, **more))
drum = lambda i, gain=-6, rate=1, at=0: L(f'p:BDrumNewhit_v{3 + i % 3}_rr{1 + i % 2}_Sum', gain, at, rate, long=0.5)
each = lambda names, make: [make(i, name) for i, name in enumerate(names)]
one = lambda kind, names: [(f'{kind}:{name}',) for name in names.split()]

# Each noise: how loud (decibels), then its variants; a variant is a pile of recordings.
NOISES = {
    # Steps.
    'step-grass': (-31, each('SandL1 SandR1 SandL2 SandR2 SandL3 SandR3'.split(), lambda i, n: (L('f:' + n, low=2600), L(f'k:cloth{1 + i % 4}', -16, rate=1.2)))),
    'step-sand': (-31, one('f', 'SandL1 SandR1 SandL2 SandR2 SandL3 SandR3')),
    'step-stone': (-30, one('f', 'StoneL1 StoneR1 StoneL2 StoneR2 StoneL3 StoneR3')),
    'step-snow': (-30, one('n', '04 and_ice_02 10 and_ice_04 12 and_ice_06 08 and_ice_21')),
    'step-wood': (-30, one('k', 'footstep00 footstep01 footstep02 footstep03 footstep07 footstep08')),
    'step-wet': (-31, each('1 2 4 5 6 9'.split(), lambda i, n: (L(f'f:Sand{"LR"[i % 2]}{1 + i % 3}', -6, low=1800), L('z:' + n, 0, 0.01, 0.8, low=3000)))),
    'step-water': (-30, each('bubble bubble2 bubble3 bubble'.split(), lambda i, n: (L('i:' + n, -4, rate=1.3 + i * 0.12, long=0.3), L(f'z:{5 + i}', -4, 0.02, 0.9)))),
    'step-cloth': (-33, one('k', 'cloth1 cloth2 cloth3 cloth4')),
    'step-paper': (-33, each('bookFlip3 bookOpen bookFlip2 bookPlace1'.split(), lambda i, n: (L('k:' + n, low=3500), L(f'k:footstep0{i}', -8)))),
    'step-metal': (-32, each('StoneL1 StoneR1 StoneL2 StoneR2'.split(), lambda i, n: ('f:' + n, L(f'i:metal-small{1 + i % 3}', -8, rate=0.7)))),
    # The arm of the traveller: the gesture, then what it meets.
    'swing': (-24, one('s', '1 2 3 5 6 9')),
    'hit-blade': (-18, each('1 2 3 1'.split(), lambda i, n: (L(f'o:blade_0{n}'), L(f'k:knifeSlice{"2" if i % 2 else ""}', -3, rate=0.9 + i * 0.06), drum(i, -5, 1.2)))),
    'hit-smash': (-17, each('1 2 3 4'.split(), lambda i, n: (drum(i, 0, 0.9 + i * 0.05), L('k:chop', -3, rate=0.8 + i * 0.07), L(f'o:wood_0{1 + i}', -8)))),
    'hit-thrust': (-18, each('1 2 3 4'.split(), lambda i, n: (L('k:chop', -1, rate=1.1 + i * 0.08), L(f'k:knifeSlice', -5, rate=1.15 + i * 0.05, long=0.3), drum(i, -9, 1.3)))),
    'bow': (-22, each('1 2 3'.split(), lambda i, n: (L('k:creak3', -12, rate=1.3 + i * 0.1), L('k:beltHandle1', -4, 0.12, 0.7 + i * 0.05), L('b:swing' + ('' if i == 0 else str(i + 1)), 0, 0.14, 1.3)))),
    'hit-arrow': (-19, each('1 3 5'.split(), lambda i, n: (L('o:wood_0' + n), L('k:chop', -4, rate=1.3)))),
    # The four elements, and what is neither.
    'feu': (-18, each('1 2 3 4 5'.split(), lambda i, n: (L('o:spell_fire_0' + n), L('o:spell_fire_07', -7, 0.02, 0.8), drum(i, -9, 0.8, 0.25)))),
    'eau': (-19, each('1 2 3'.split(), lambda i, n: (L('sea:' + n, 0, rate=1.5, long=1.1), L('i:bubble3', -5, 0.03, 0.8 + i * 0.1), L(f'c:burble_0{1 + i % 2}', -9, 0.1)))),
    'terre': (-17, each('1 2 3 4'.split(), lambda i, n: (L('o:stones_0' + n, rate=0.75), drum(i, -3, 0.7), L(f'o:item_stone_0{n}', -8, 0.12, 0.7)))),
    'air': (-20, each('1 2 3'.split(), lambda i, n: (L('wind:' + n, 0, long=1.0), L('s:' + '169'[i], -5, 0.12, 0.6)))),
    'braise': (-19, each('4 6 2'.split(), lambda i, n: (L('o:spell_fire_0' + n, rate=1.1), L('b:magic1', -9)))),
    'heal': (-22, each('1 2 3'.split(), lambda i, n: (L(f'p:BellTree_Stroke{n}_v1_Sum', 0, long=1.6), L('i:bubble2', -9, rate=1.2)))),
    'aura': (-22, each('1 2'.split(), lambda i, n: (L('p:susCymb1-cresc-Short_v1', 0, rate=1 + i * 0.12, long=1.8), L('p:gongHit_p', -9, 0.1, long=1.6)))),
    'shield': (-20, each('1 2 3'.split(), lambda i, n: (L('o:metal_0' + n, rate=0.85), L(f'i:chainmail{1 + i % 2}', -3), drum(i, -9, 1.3)))),
    'parry': (-18, one('d', '2 4 8 5 7 1')),
    'smoke': (-22, each('1 2'.split(), lambda i, n: (L('wind:' + n, 0, rate=1.3, long=0.9), L('c:breath', -3, rate=0.7)))),
    # What the traveller takes.
    'hurt': (-18, each('1 2 3 4'.split(), lambda i, n: (drum(i, 0, 1.0 + i * 0.05), L('i:cloth-heavy', -3, rate=0.9 + i * 0.06), L('i:armor-light', -8)))),
    # Voices of the creatures.
    'cry-beast': (-19, one('g', '1 5 7 9 11 14')), 'cry-small': (-23, [(L(f'g:{n}', rate=1.75),) for n in (2, 3, 12, 15)]), 'cry-bug': (-21, one('c', 'bug_01 bug_02 bug_03 bug_04')),
    'cry-bird': (-22, [(L('c:scream_02', rate=1.7 + 0.15 * i, long=0.42), L(f'k:cloth{1 + i}', -8, rate=1.5)) for i in range(3)]),
    'cry-shade': (-20, one('h', '6 8 10 12 13 9')), 'cry-giant': (-18, [(f'G:{n}', L(f'o:stones_0{1 + n % 4}', -7, 0.1, 0.7)) for n in (1, 2, 3, 4, 5)]), 'cry-man': (-21, one('O', '1 2 3 4 5')),
    'cry-slime': (-21, one('z', '1 3 6 8 9 10')), 'cry-fire': (-21, [(L('o:spell_fire_05', rate=0.8), L('c:roar_01', -4)), (L('o:spell_fire_07', rate=0.7), L('c:roar_02', -6))]),
    'cry-wood': (-21, [(L('k:creak1', rate=0.7), L('o:wood_04', -6, 0.2, 0.7)), (L('k:creak2', rate=0.6), L('o:wood_01', -6, 0.3, 0.7)), (L('w:door', 0, rate=0.7, long=0.9),)]),
    'cry-metal': (-20, [(L('k:metalPot1', rate=0.7), L('o:chain_03', -5)), (L('k:metalPot2', rate=0.65), L('o:chain_01', -5)), (L('k:metalPot3', rate=0.75), L('o:chain_02', -4))]),
    'cry-paper': (-21, [(f'o:book_0{n}', L(f'k:bookPlace{1 + n % 3}', -5, 0.3)) for n in (1, 2, 3, 4)]),
    'cry-cloth': (-22, [('k:clothBelt', L('i:metal-small3', -6, 0.2)), ('k:clothBelt2', L('k:metalClick', -6, 0.15))]),
    'cry-glass': (-22, [('i:beads', L(f'p:Triangle6-HitM_v{1 + i % 2}_rr1_Sum', -10, 0.02, 1 + i * 0.2, long=0.8), L('o:item_gem_04', -4)) for i in range(3)]),
    'cry-clock': (-21, [(L('t:1', rate=0.8), L('t:4', 0, 0.18, 0.8), L('p:TB_hit_C5_v4_rr1', -8, 0.36, long=1.4)), (L('t:1', rate=0.7), L('t:4', 0, 0.16, 0.7), L('k:metalPot2', -7, 0.3, 1.4))]),
    'cry-table': (-21, [('i:metal-small1', L('i:metal-small2', -2, 0.09), L('k:metalPot3', -6, 0.16, 1.3)), ('i:metal-ringing', L('i:metal-small3', -3, 0.1), L('i:bottle', -5, 0.05))]),
    # Daily life.
    'coin': (-23, one('i', 'coin coin2 coin3') + one('k', 'handleCoins')), 'find': (-24, [('k:handleSmallLeather', L('o:item_misc_01', -4, 0.1)), ('k:dropLeather', L('o:item_misc_03', -5, 0.1)), ('i:cloth', L('o:item_misc_02', -5, 0.1))]),
    'pluck': (-25, [(L(f'k:cloth{1 + i}', -3, rate=1.4), L('k:bookFlip2', -8, 0.02, 0.8), L(f'o:wood_0{1 + i}', -9, 0.1, 1.3)) for i in range(4)]),
    'dig': (-22, [(L('k:metalPot1', -4, rate=1.6, long=0.35), L(f'o:stones_0{n}', 0, 0.05), L(f'o:item_stone_0{n}', -3, 0.3)) for n in (1, 2, 4)]),
    'page': (-26, one('k', 'bookFlip2 bookFlip3') + one('o', 'book_01 book_02')), 'talk': (-31, one('k', 'cloth1 cloth2 cloth4')), 'flask': (-22, [('i:bottle', L('i:bubble', -4, 0.18), L('i:bubble2', -5, 0.36)), ('i:bottle', L('i:bubble3', -4, 0.16, 1.1))]),
    'door': (-22, [('k:doorOpen_1', L('k:doorClose_4', -5, 0.75)), ('k:doorOpen_2', L('k:doorClose_2', -5, 0.95)), ('w:door',)]),
    'road': (-27, [(L('k:clothBelt', 0, high=200), L('f:SandL2', -2, 0.15), L('f:SandR2', -3, 0.5), L('f:SandL3', -5, 0.85)), (L('k:clothBelt2', 0, high=200), L('f:SandR1', -2, 0.15), L('f:SandL1', -3, 0.5), L('f:SandR3', -5, 0.85))]),
    'wear-metal': (-22, one('i', 'chainmail1 chainmail2') + [('b:sword-unsheathe2',)]), 'wear-cloth': (-24, one('i', 'cloth-heavy cloth') + one('k', 'clothBelt2')), 'draw': (-22, one('b', 'sword-unsheathe sword-unsheathe3 sword-unsheathe4')), 'jewel': (-25, one('o', 'item_gem_02 item_gem_03 item_gem_01')),
    'anvil': (-19, [(L('p:Anvil_Hit1_v2_Sum', 0, long=1.0), L('p:Anvil_Hit1_v1_Sum', -4, 0.32, long=0.9), L('p:Anvil_Hit1_v3_Sum', 0, 0.62, long=1.3))]),
    'deed': (-23, [(L('p:BellTree_Stroke4_v1_Sum', 0, long=2.2), L('p:Triangle6-Hit_v2_rr1_Sum', -9, 0.05, long=1.2))]), 'meet': (-18, [(f'b:sword-unsheathe{n}', L('p:gongHit_mf', -5, rate=0.8, long=1.8), drum(3, -3, 0.8, 0.12)) for n in ('', '4', '5')]),
}
sea = [f'sea/wave_0{i}_cc0-18363__jasinski__alkaibeach.flac' for i in (1, 2, 3, 4)]
PLACES |= {'sea': 'sea/wave_0{}_cc0-18363__jasinski__alkaibeach.flac'}


def gust(which, start=[0, 21, 48, 77]):
    return storm()[int(start[which] * RATE):][:RATE * 2].mean(1)


@lru_cache(None)
def storm(): return cut(decode(SRC / 'storm/storm_arwen_2022.flac', 2), high=70)


def level(sound):
    """The loudest twentieth of a second, in decibels, the way an ear weighs it (little bass)."""
    heard = cut(sound, high=90); power = np.convolve(heard ** 2, np.ones(2205) / 2205, 'same'); return 10 * np.log10(power.max() + 1e-12)


def squeeze(sound, top=0.84):
    """A soft knee instead of a hard edge, for the sharpest attacks."""
    knee = top * 0.7; size = np.abs(sound); over = size > knee
    return np.where(over, np.sign(sound) * (knee + (top - knee) * np.tanh((size - knee) / (top - knee))), sound)


def loudness(path):
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])


def mp3(sound, name, quality):
    data = sound.astype('<f4'); channels = 1 if sound.ndim == 1 else 2
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-i', '-', '-c:a', 'libmp3lame', '-q:a', str(quality), str(OUT / name)], input=data.tobytes(), check=True)


def looped(sound, seconds, edge=0.8):
    """[edge][the loop][edge], where both edges are the same moment: the jump falls inside the sound."""
    n, size = int(edge * RATE), int(seconds * RATE); k = np.linspace(0, 1, n)[:, None]
    body = sound[n:n + size].copy(); body[-n:] = body[-n:] * np.sqrt(1 - k) + sound[:n] * np.sqrt(k)
    return np.concatenate([body[-n:], body, body[:n]]), n / RATE, (n + size) / RATE


def airs():
    rng = np.random.default_rng(5)
    beach = np.zeros((RATE * 40, 2)); waves = [decode(SRC / p, 1)[:, 0] for p in sea]; at = 0.0; i = 0
    while at < 33:
        wave = waves[i % 4]; rate = rng.uniform(0.62, 0.85); wave = np.interp(np.arange(int(len(wave) / rate)) * rate, np.arange(len(wave)), wave)
        wave = wave * np.minimum(1, np.minimum(np.arange(len(wave)) / (RATE * 0.7), (len(wave) - np.arange(len(wave))) / (RATE * 1.6))) * rng.uniform(0.6, 1); side = rng.uniform(0.3, 0.7); s = int(at * RATE)
        beach[s:s + len(wave)] += np.stack([wave * (1 - side), wave * side], 1)[:len(beach) - s]; at += rng.uniform(1.5, 2.6); i += 1
    clock = np.zeros((RATE * 20, 2)); ticks = [sample('t:1'), sample('t:4')]
    for n in range(19):
        s = int((n + 0.3) * RATE); tick = ticks[n % 2]; clock[s:s + len(tick)] += tick[:, None] * [0.9, 0.5]
        for late, back in ((0.09, 0.22), (0.21, 0.13), (0.37, 0.07)): e = s + int(late * RATE); soft = cut(tick, low=1800) * back; clock[e:e + len(soft)] += (soft[:, None] * [0.5, 0.9])[:len(clock) - e]
    return {
        'wind': (storm()[RATE * 6:], 34), 'sea': (beach[RATE * 3:], 28), 'rain': (decode(SRC / 'rain/x/1.ogg', 2), 24), 'fire': (cut(decode(SRC / 'fire/fire.wav', 2), high=140), 26),
        'cave': (decode(SRC / 'cave/atmosbasement.mp3_.flac', 2), 17), 'night': (cut(decode(SRC / 'night/crickets_1.mp3', 2), high=900), 9.5), 'clock': (clock, 16),
    }


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); band, index, at = [], {}, 0.0
    for i in range(4): SAMPLE = gust(i); globals().setdefault('GUSTS', []).append(SAMPLE / np.abs(SAMPLE).max())
    plain = sample
    def sample(name, plain=plain): return GUSTS[int(name[5:])] if name.startswith('wind:') else plain(name)
    for name, (loud, variants) in NOISES.items():
        index[name] = []
        for variant in variants:
            sound = mix(*variant); sound = squeeze(sound * 10 ** ((loud - level(sound)) / 20))
            quiet = np.abs(sound) > 0.002; sound = sound[:min(len(sound), len(sound) - np.argmax(quiet[::-1]) + 400)]; fade = min(400, len(sound)); sound[-fade:] *= np.linspace(1, 0, fade)
            band += [np.zeros(int(0.08 * RATE)), sound]; at += int(0.08 * RATE) / RATE
            index[name].append([round(at, 4), round(len(sound) / RATE, 3)]); at += len(sound) / RATE
    whole = np.concatenate([*band, np.zeros(RATE // 5)]); mp3(whole, 'noises.mp3', 4); beds = {}
    for name, (sound, seconds) in airs().items():
        sound, start, end = looped(sound, seconds); mp3(sound * 0.5 / np.abs(sound).max(), f'air-{name}.mp3', 5)
        gain = min(-26 - loudness(OUT / f'air-{name}.mp3'), 20 * np.log10(0.8 / 0.5)); mp3(squeeze(sound * 0.5 / np.abs(sound).max() * 10 ** (gain / 20)), f'air-{name}.mp3', 5)
        beds[name] = {'file': f'air-{name}.mp3', 'from': round(start, 5), 'to': round(end, 5)}
    lines = ',\n'.join(f"  '{name}': {json.dumps(places)}" for name, places in index.items())
    (WEB / 'src' / 'noise-files.mjs').write_text('// Ecrit par tools/sfx/build.py : ou se trouve chaque bruitage dans noises.mp3 ([debut, duree] en secondes), et les boucles d\'ambiance.\n'
        f'export const NOISES = {{\n{lines},\n}};\nexport const AIRS = {json.dumps(beds, indent=1)};\n', 'utf-8', newline='\n')
    print(f'{sum(map(len, index.values()))} bruitages, {len(index)} gestes, {len(whole) / RATE:.0f} s ;', ', '.join(f'{p.name} {p.stat().st_size // 1024} Ko' for p in sorted(OUT.glob('*.mp3'))))
