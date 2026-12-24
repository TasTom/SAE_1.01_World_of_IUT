"""Applies the corrections written by hand in fixes.txt (wrong|right), after accent.py has guessed."""
import glob, pathlib, re, sys
here = pathlib.Path(__file__).parent
pairs = [l.split('|') for l in (here / 'fixes.txt').read_text('utf8').splitlines() if '|' in l]
used = set()
for f in glob.glob('src/**/*.mjs', recursive=True):
    if pathlib.Path(f).stat().st_size > 400000 or '/gfx/' in f.replace('\\', '/'): continue
    s = open(f, encoding='utf8', newline='').read(); o = s
    for a, b in pairs:
        for x, y in ((a, b), (a.replace("'", "\\'"), b.replace("'", "\\'"))):
            if x in s: used.add(a); s = re.sub(re.escape(x) + r'(?![A-Za-zÀ-ÿ])', lambda m: y, s)
    s = re.sub(r"\b([Cc]elui|[Cc]elle|[Cc]eux|[Cc]elles)-la\b", r'\1-là', s)
    s = re.sub(r"\b([Cc]e|[Cc]et|[Cc]ette|[Cc]es) ([A-Za-zÀ-ÿ]+)-la\b", r'\1 \2-là', s)
    s = re.sub(r"\b([Ll])a-(bas|haut|dessus|dessous|dedans)\b", r'\1à-\2', s)
    s = re.sub(r"\b([lL])a où\b", r'\1à où', s)
    s = re.sub(r"\bdû (?!(me|y|se|te|en|le|la|les|lui|\w+(?:er|ir|re)|commencer)\b)", 'du ', s)
    if s != o: open(f, 'w', encoding='utf8', newline='').write(s)
print('inutilisées :', [a for a, _ in pairs if a not in used])
