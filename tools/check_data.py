#!/usr/bin/env python3
"""Contrôles rapides des données avant une mise en ligne :  python tools/check_data.py
- classements (« Classe les mots ») : 7 mots, répartis 4-3 ou 5-2, jamais 3-3 ;
- signe de répétition ៗ : le mot répété doit être connu (data/translit.json) ou corrigé dans data/repeat.json ;
- textes khmers des modes Hardcore : chaque champ « km » remplace un champ français qui existe.
"""
import glob, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = sorted(json.load(open(os.path.join(ROOT, 'data/translit.json'), encoding='utf-8')), key=len, reverse=True)
REP = json.load(open(os.path.join(ROOT, 'data/repeat.json'), encoding='utf-8'))
bad = []


def walk(o, f, path=''):
    if isinstance(o, dict):
        if o.get('t') == 's' and 'items' in o:
            sizes = sorted(Counter(x[1] for x in o['items']).values(), reverse=True)
            if sizes not in ([4, 3], [5, 2]):
                bad.append(f"{f}{path} : classement réparti {'-'.join(map(str, sizes))} (attendu 4-3 ou 5-2)")
        if isinstance(o.get('km'), dict):
            for k in o['km']:
                if k not in o:
                    bad.append(f"{f}{path} : champ km.{k} sans champ français « {k} »")
        for k, v in o.items():
            walk(v, f, f'{path}/{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, f, f'{path}[{i}]')
    elif isinstance(o, str) and 'ៗ' in o and not re.search(r'[A-Za-zÀ-ÿ]', o):
        t = re.sub(r'\s+', ' ', re.sub(r'[^ក-៿​\s]', '', o)).strip()
        for n, m in enumerate(re.finditer(r'\s*ៗ', t)):
            before = t[:m.start()].rstrip()
            if not before:
                continue  # le signe présenté seul (fiche de grammaire)
            if not (len(REP.get(t, [])) > n and REP[t][n]) and not any(before.endswith(k) for k in TR):
                bad.append(f"{f}{path} : mot répété par ៗ inconnu dans « {t} » (ajoute-le à data/repeat.json)")


for f in sorted(glob.glob(os.path.join(ROOT, 'data/**/*.json'), recursive=True)):
    name = os.path.relpath(f, ROOT)
    if name.endswith(('changelog.json', 'translit.json', 'repeat.json', 'kmui.json')):
        continue
    walk(json.load(open(f, encoding='utf-8')), name)
print('\n'.join(bad) if bad else 'Données : rien à signaler.')
sys.exit(1 if bad else 0)
