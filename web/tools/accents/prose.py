"""Finds the French sentences written in a JavaScript file, comments and code left aside."""
import re

def literals(src):
    """Yield (start, end) of every piece of text inside a string or a template, without its quotes."""
    i, n, stack, last = 0, len(src), [], ''
    while i < n:
        c = src[i]
        if stack and stack[-1] == '`':  # inside a template
            start = i
            while src[i] != '`' and not src.startswith('${', i): i += 2 if src[i] == '\\' else 1
            if i > start: yield start, i
            if src[i] == '`': stack.pop(); i += 1; last = '"'
            else: stack.append('{'); i += 2; last = '{'
            continue
        if src.startswith('//', i): i = src.find('\n', i); i = n if i < 0 else i; continue
        if src.startswith('/*', i): i = src.find('*/', i) + 2; continue
        if c in '\'"':
            j = i + 1
            while src[j] != c: j += 2 if src[j] == '\\' else 1
            yield i + 1, j
            i = j + 1; last = '"'; continue
        if c == '`': stack.append('`'); i += 1; continue
        if c == '/' and (last in '(,=:[!&|?{};>+' or last == '' or re.search(r'\breturn\s*$', src[max(0, i - 12):i])):  # a pattern, not a division
            j, inside = i + 1, False
            while src[j] != '/' or inside:
                if src[j] == '\\': j += 1
                elif src[j] == '[': inside = True
                elif src[j] == ']': inside = False
                j += 1
            i = j + 1; last = '"'; continue
        if c == '{': stack.append('{')
        elif c == '}' and stack: stack.pop()
        if not c.isspace(): last = c
        i += 1

FIELDS = r"(?:name|label|title|subtitle|town|material|owner|home|relic|dungeon|chapter|says|who)"
def is_prose(src, a, b):
    text = src[a:b]
    if re.search(r'[a-zA-Z]', text) is None or re.search(r'^[\w.-]*[./#][\w./-]*$', text): return False
    if re.search(r'^[a-z-]+: |[{}]|(?<! );|;(?! |$)|https?:|rgba|\bpx\b|=>|querySelector', text): return False
    words = re.findall(r"[A-Za-z]+", text)
    if ' ' in text.strip(): return sum(len(w) > 1 and w.isalpha() for w in words) >= 1 and sum(ch.isalpha() or ch in " ',.:!?" for ch in text) > 0.7 * len(text)
    if src[a - 1] == '`' or src[a - 1] == '}': return True
    before = src[max(0, a - 30):a - 1]
    return bool(re.search(FIELDS + r"\s*:\s*$", before)) and text[:1].isupper()
