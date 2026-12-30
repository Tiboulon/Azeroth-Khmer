#!/usr/bin/env python3
"""Collisions de styles : une classe qui est un bloc à elle seule (.nom{position…}) et qui sert ailleurs de simple nuance (class="autre nom").

C'est ainsi que la bulle de message (.tip, position:fixed) a envoyé en haut de l'écran l'encadré « Astuce » des fiches de
grammaire (class="gnote tip"). Un nouveau bloc prend donc un nom que personne n'utilise. Les nuances voulues sont dans OK.
Utilisation : python3 tools/check_css.py ; tools/check_data.py l'appelle avant chaque publication.
"""
import glob, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LAY = re.compile(r'(?:^|;)\s*(position|display|inset|width|height|min-height|transform|float|pointer-events|overflow)\s*:')
OK = {'hidden': 'cache tout, partout', 'row': 'ligne', 'opts': 'liste de réponses', 'card': 'carte', 'btiles': 'grille de tuiles', 'dishon': 'plat en cours, sur un panneau', 'cnl': 'bouton large sous un texte', 'hold': 'bouton à maintenir'}

def rules(css):
    css = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m[0]), css, flags=re.S); stack = []
    for m in re.finditer(r'([^{}]*)([{}])', css):
        if m[2] == '{': stack.append((m[1].strip(), m.end()))
        elif stack:
            sel, b = stack.pop()
            if not sel.startswith('@') and not any(s[0].startswith('@') for s in stack): yield sel, css[b:m.start(2)], css.count('\n', 0, b) + 1

def collisions():
    blocks, use = {}, {}
    for sel, body, line in rules(open(os.path.join(ROOT, 'css/app.css'), encoding='utf-8').read()):
        if LAY.search(body):
            for s in sel.split(','):
                m = re.fullmatch(r'\.([\w-]+)', s.strip())
                if m: blocks.setdefault(m[1], line)
    for f in sorted(glob.glob(os.path.join(ROOT, 'js/*.js'))):
        src, name = open(f, encoding='utf-8').read(), os.path.basename(f)
        if name == 'icons.js': continue
        for m in re.finditer(r'class(?:Name)?\s*=\s*(["\'`])((?:(?!\1)[^\\]|\\.){0,240})\1', src):
            lits = [x for l in re.findall(r"'([\w -]+)'", m[2]) for x in l.split()]; st = re.sub(r'\$\{[^}]*\}?', ' ', m[2]).split()
            first = st[0] if re.match(r'[a-zA-Z][\w-]*$', (m[2].split() or ['?'])[0]) and st else '?'
            for t in set(st) | set(lits): use.setdefault(t, set()).add(('=' if t == first else first, name))
        for m in re.finditer(r'classList\.(?:add|toggle|replace)\(([^)]*)', src):
            for t in re.findall(r"'([\w-]+)'", m[1]): use.setdefault(t, set()).add(('+', name))
    return [f"css/app.css ligne {blocks[k]} : « .{k} » est un bloc, et sert aussi de nuance ({', '.join(sorted(f'{a} dans {f}' for a, f in use[k] if a != '='))})"
            for k in sorted(blocks) if k in use and k not in OK and any(a == '=' for a, _ in use[k]) and any(a not in ('=', '?', 'center') for a, _ in use[k])]

if __name__ == '__main__':
    L = collisions(); print('\n'.join(L) or 'Styles : aucune collision.')
