"""Découpage et translittération d'un texte khmer : même règle que translit() dans js/core.js."""
import re

BASE = re.compile('[ក-ឳ]')
# lettres, signes et débuts de mots cités seuls (alphabet, fiches de grammaire) : pas de translittération
FRAG = set('ប្រ បំ បរិ ហ៊ ធ្នើ ស្ទើ ព័ត៌'.split())


def cut(x, tr, mx):
    """Mots d'une suite de lettres khmères ; None marque un trou."""
    n = len(x)
    ok = lambda i: i == n or (BASE.match(x[i]) and x[i - 1] != '\u17d2')
    b = [None] * n + [(0, n, None)]
    for i in range(n - 1, -1, -1):
        if i and not ok(i):
            continue
        for j in range(min(n, i + mx), i, -1):
            if b[j] and ok(j) and x[i:j] in tr:
                c = b[j][0] + 1 + (.4 if j - i == 1 else .15 if j - i == 2 else 0)
                if not b[i] or c < b[i][0] - 1e-9:
                    b[i] = (c, j, x[i:j])
        for j in range(i + 1, n + 1):
            if ok(j) and b[j]:
                if not b[i] or b[j][0] + 8 < b[i][0]:
                    b[i] = (b[j][0] + 8, j, None)
                break
    o, i = [], 0
    while i < n:
        o.append((b[i][2], x[i:b[i][1]]))
        i = b[i][1]
    return o


def holes(text, tr, mx):
    """Morceaux inconnus d'un texte."""
    out = []
    for r in re.findall('[ក-៓៝]+', text.replace('\u200b', '')):
        if r in FRAG or re.fullmatch('[ក-ឳ]|[ា-៓]+|\u17d2[ក-អ]', r):
            continue
        for w, part in cut(r, tr, mx):
            if w is None:
                if out and out[-1][1] is r:
                    out[-1][0] += part
                else:
                    out.append([part, r])
    return out
