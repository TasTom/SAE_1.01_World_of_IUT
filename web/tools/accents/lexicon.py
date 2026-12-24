"""Every inflected French form of a hunspell dictionary, grouped by its unaccented spelling."""
import re, unicodedata, collections, pickle, sys, pathlib

def bare(w):
    w = w.replace('œ', 'oe').replace('Œ', 'Oe').replace('æ', 'ae')
    return ''.join(c for c in unicodedata.normalize('NFD', w) if not unicodedata.combining(c))

def forms(folder):
    aff = pathlib.Path(folder, 'fr.aff').read_text(encoding='utf8').splitlines()
    rules, cross, i = collections.defaultdict(list), {}, 0
    alias = []
    for line in aff:
        p = line.split()
        if len(p) >= 2 and p[0] == 'AF' and not (len(p) == 2 and p[1].isdigit() and not alias): alias.append(p[1])
        if len(p) == 4 and p[0] in ('SFX', 'PFX') and p[2] in 'YN': cross[p[1]] = p[2] == 'Y'
        elif len(p) >= 5 and p[0] in ('SFX', 'PFX'):
            add, _, more = p[3].partition('/')
            cond = p[4]
            rules[(p[0], p[1])].append(('' if p[2] == '0' else p[2], '' if add == '0' else add, re.compile((cond + '$') if p[0] == 'SFX' else ('^' + cond))))
    out = collections.defaultdict(set)
    for line in pathlib.Path(folder, 'fr.dic').read_text(encoding='utf8').splitlines()[1:]:
        entry = line.split()[0] if line.split() else ''
        word, _, flags = entry.partition('/')
        if not word: continue
        if flags.isdigit() and alias: flags = alias[int(flags) - 1]
        flags = [flags[k:k + 2] for k in range(0, len(flags), 2)]
        for form in {word} | {word[:len(word) - len(s)] + a for f in flags for s, a, c in rules.get(('SFX', f), ()) if word.endswith(s) and c.search(word)}:
            out[bare(form)].add(form)
    return out

if __name__ == '__main__':
    lex = forms(sys.argv[1]); pickle.dump(dict(lex), open(sys.argv[2], 'wb')); print(len(lex))
    for w in ['tombee', 'a', 'ou', 'passe', 'foret', 'garde', 'reste', 'cote', 'braise', 'epee', 'sur', 'coeur', 'marche', 'etait', 'ete', 'donne']: print(w, lex.get(w))
