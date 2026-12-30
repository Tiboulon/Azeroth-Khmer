#!/usr/bin/env python3
"""Contrôles rapides des données avant une mise en ligne :  python tools/check_data.py
- classements (« Classe les mots ») : 7 mots, répartis 4-3 ou 5-2, jamais 3-3 ;
- signe de répétition ៗ : le mot répété doit être connu (data/translit.json) ou corrigé dans data/repeat.json ;
- exercices à choix : la bonne réponse est dans les options, sans doublon ; mot fautif et phrase à trou bien formés ;
- répliques jouées à voix haute : que du khmer (un nom en lettres latines ou des guillemets « » empêchent la voix) ;
- mécanique « gelé sur place » : le nombre de coups est obligatoire ;
- translittération : aucun mot khmer inconnu de data/translit.json (sinon l'app affiche « … ») ;
- textes khmers des modes Hardcore : chaque champ « km » remplace un champ français qui existe ;
- canon ou inventé : chaque personnage, élite, région et donjon est classé dans data/wow/canon.json.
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
        if o.get('t') in ('c', 'g', 'l', 'num', 'dlg') and 'opts' in o:
            for lang, q in (('', o), (' (khmer)', {**o, **o['km']} if isinstance(o.get('km'), dict) else o)):
                if q['a'] not in q['opts'] or len(set(q['opts'])) != len(q['opts']):
                    bad.append(f"{f}{path}{lang} : réponse absente ou option en double {q['opts']}")
        if o.get('t') == 'g' and o['q'].count('___') != 1:
            bad.append(f"{f}{path} : il faut un seul trou ___")
        if o.get('t') == 'e' and not 0 <= o['bad'] < len(o['toks']):
            bad.append(f"{f}{path} : numéro du mot fautif hors de la phrase")
        voice = [l['km'] for l in o['lines'] if isinstance(l, dict) and 'v' in l and 'km' in l] if isinstance(o.get('lines'), list) else [o['line']] if o.get('t') == 'dlg' else []
        for v in voice:
            if re.search(r'[A-Za-zÀ-ÿ«»]', v):
                bad.append(f"{f}{path} : réplique sans voix possible « {v} »")
        if o.get('id') == 'ice' and 'desc' in o and not o.get('taps'):
            bad.append(f"{f}{path} : mécanique « ice » sans « taps »")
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
# clés des mots de la Stèle (js/mem.js, memKey) : 4 signes, sans doublon
seen = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'data/units/*.json')) + glob.glob(os.path.join(ROOT, 'data/ng/[ab]*.json'))):
    for w in json.load(open(f, encoding='utf-8'))['lexicon']:
        n, h = re.sub(r'[\s\u200b]', '', w[0]), 2166136261
        for ch in n:
            h = ((h ^ ord(ch)) * 16777619) & 0xffffffff
        if seen.setdefault(h % 1679616, n) != n:
            bad.append(f"Stèle : « {n} » et « {seen[h % 1679616]} » ont la même clé (memKey dans js/mem.js)")
# canon ou inventé (data/wow/canon.json) : chaque personnage qui donne une quête, chaque élite et chaque voix est classé, chaque région et chaque donjon a son texte
CN = json.load(open(os.path.join(ROOT, 'data/wow/canon.json'), encoding='utf-8'))
JS = lambda p: json.load(open(os.path.join(ROOT, 'data', p), encoding='utf-8'))
two = lambda x: [x] if isinstance(x, str) else [x[k] for k in ('A', 'H') if k in x] if isinstance(x, dict) else []
who = {n: 'une voix des Souvenirs' for n in (m['n'] for m in JS('wow/souvenirs.json')['mem'])}
for f in sorted(glob.glob(os.path.join(ROOT, 'data/units/*.json')) + glob.glob(os.path.join(ROOT, 'data/ng/[ab]*.json'))):
    u = json.load(open(f, encoding='utf-8'))
    for n in [x for q in u.get('quests', []) for x in two(q.get('giver'))] + two((u.get('elite') or {}).get('name')):
        who.setdefault(n, u['id'])
    t = CN['unit'].get(u['id'], {})
    if not all(t.get(k) or t.get('*') for k in 'AH'):
        bad.append(f"canon.json : la région de {u['id']} n'a pas de texte")
for n, w in who.items():
    if (n in CN['own']) == (n in CN['real']):
        bad.append(f"canon.json : « {n} » ({w}) doit être dans own (inventé) ou dans real (WoW Classic)")
for k in JS('wow/dungeons.json'):
    if not CN['dung'].get(k):
        bad.append(f"canon.json : le donjon {k} n'a pas de texte")
for e in JS('wow/souvenirs.json')['ev']:
    if not CN['src'].get(e['id']):
        bad.append(f"canon.json : la page « {e['title']} » n'a pas de source")
# réminiscences de métier (data/wow/echo.json) : les vingt couples, chacun avec un nom, un effet et un nom d'effet qui n'est à personne d'autre
EC, ids = JS('wow/echo.json'), list(JS('wow/crafts.json')['crafts'])
for a in ids:
    if a not in EC['old']:
        bad.append(f"echo.json : le métier {a} n'a pas de caractéristique")
    for b in ids:
        P = EC['pairs'].get(f'{a}>{b}')
        if a != b and not (P and P.get('name') and len(P['v']) == 2 and P['v'][0] < P['v'][1] and ('{v}' in P.get('eff', '') or len(P.get('effs', [])) == 2)):
            bad.append(f"echo.json : le couple {a}>{b} manque ou est incomplet")
if len({p['name'] for p in EC['pairs'].values()}) != len(ids) * (len(ids) - 1):
    bad.append('echo.json : deux couples portent le même nom')
# une bataille ne doit jamais se payer elle-même : les coffres de guerre ne donnent pas de jetons
bad += [f"data/wow/pvp.json : le coffre de {b['name']} donne des jetons de bataille" for b in json.load(open(os.path.join(ROOT, 'data/wow/pvp.json'), encoding='utf-8'))['bgs'] if any(x.get('tok') for x in b.get('chest', {}).get('pick', []))]

from check_css import collisions  # noqa: E402
bad += collisions()   # un nom de style, un seul usage

# translittération sans trou, avec le découpage de l'app (tools/translit.py)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from translit import cut, holes  # noqa: E402
D = json.load(open(os.path.join(ROOT, 'data/translit.json'), encoding='utf-8'))
MX, gaps = max(map(len, D)), {}


def texts(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, (list, dict)):
        for v in ([x for k, x in o.items() if k not in ('faux', '_faux')] if isinstance(o, dict) else o):
            yield from texts(v)


for f in sorted(glob.glob(os.path.join(ROOT, 'data/**/*.json'), recursive=True)):
    if not f.endswith(('changelog.json', 'translit.json', 'repeat.json', 'kmui.json', 'relecture.json', 'autres_voix.json')):
        for t in texts(json.load(open(f, encoding='utf-8'))):
            for part, run in holes(t, D, MX):
                gaps.setdefault(part, (run, os.path.relpath(f, ROOT)))
bad += [f"{f} : translittération manquante pour « {p} » (dans « {r} »), à ajouter à data/translit.json" for p, (r, f) in gaps.items()]
# fiches de grammaire : dans un exemple, un mot mis en or ne doit pas être le début d'un autre mot (បើ dans បើក). Un cas nouveau se range ici s'il est juste, ou dans « faux » (data/grammar.json) sinon
VRAIS = set("""មិនយល់ទេ អត់យល់ទេ ប្រាំមួយ ប្រាំបី ប្រាំបួន រាល់ថ្ងៃ ប្រាំរយ មួយលាន មួយនោះ ពេលល្ងាច ឈឺក្បាល មួយថ្ងៃបីដង ពីរដង មិនគួរ សប្បាយចិត្ត ជាងគេ តាំងពីពេលនោះមក ប្រែទៅជា សាកល្បង ត្រឡប់មកវិញ
និយាយម្ដងទៀត គឺជា មិនចាំបាច់ ជួយគ្នា""".split())
GR = json.load(open(os.path.join(ROOT, 'data/grammar.json'), encoding='utf-8'))
PTS = GR['points'] + [p for f in sorted(glob.glob(os.path.join(ROOT, 'data/ng/*.json'))) for d in [json.load(open(f, encoding='utf-8'))] if isinstance(d, dict) for k in ('grammar', 'points') if isinstance(d.get(k), list) for p in d[k] if 'ex' in p]
COMB = re.compile('[\u17b6-\u17d3\u17dd]')
for p in PTS:
    ms = sorted((p.get('marks') or []) + (p.get('gold') or []), key=len, reverse=True)
    for km, _ in p['ex']:
        gold = 0
        for r in re.findall('[ក-៓៝]+', km):
            W, i = [], 0
            for w, part in cut(r, D, MX):
                W.append((i, i + len(part), part))
                i += len(part)
            i = 0
            while i < len(r):
                m = next((m for m in ms if r.startswith(m, i) and r[i - 1:i] != '\u17d2' and not COMB.match(r[i + len(m):i + len(m) + 1] or 'x')), None)
                if not m:
                    i += 1
                    continue
                e, cov = i + len(m), ''.join(x for a, b, x in W if b > i and a < i + len(m))
                if any(f in cov for f in GR['faux'].get(m, [])):
                    i += 1
                    continue
                gold += 1
                if len(cov) > len(m) and cov not in VRAIS:
                    bad.append(f"fiche {p['id']} : « {m} » est mis en or dans « {cov} » ({km})")
                i = e
        if not gold and ms and re.search('[ក-៝]', km) and not any(m in km for m in ms):
            bad.append(f"fiche {p['id']} : aucun mot en or dans « {km} »")
# khmer : une seule écriture à l'écran, celle qu'on apprend à lire. Jamais de lettres de fronton (Moul et les autres polices de titre)
OKF = {'almendra', 'battambang', 'cinzel', 'kantumruy', 'signes'}
bad += [f'fonts/{f} : police non prévue (le khmer reste en Kantumruy ou Battambang)' for f in os.listdir(os.path.join(ROOT, 'fonts')) if f.endswith('.woff2') and f.split('-')[0] not in OKF]
for f in glob.glob(os.path.join(ROOT, 'js/*.js')) + [os.path.join(ROOT, 'css/app.css')]:
    if re.search(r'\b(Moul|Koulen|Bokor|Muol)\b', open(f, encoding='utf-8').read()):
        bad.append(f"{os.path.relpath(f, ROOT)} : police khmère de fronton, illisible pour l'apprenant")
# feuille de style : tailles, arrondis et couleurs portent un nom (:root en tête de css/app.css). Quelques couleurs d'ambiance restent écrites en clair
css = re.sub(r'/\*.*?\*/|@font-face\{[^}]*\}|url\([^)]*\)', '', open(os.path.join(ROOT, 'css/app.css'), encoding='utf-8').read(), flags=re.S)
corps = re.sub(r':root\{[^}]*\}', '', css)
for quoi, motif, maxi in (('taille(s) en rem', r'font-size:[\d.]+rem', 1), ('couleur(s)', r'#[0-9a-fA-F]{3,8}\b', 149), ('arrondi(s)', r'border-radius:\d+px', 1)):
    n = len(re.findall(motif, corps))
    if n > maxi:
        bad.append(f'css/app.css : {n} {quoi} écrites en clair pour {maxi} admises, utiliser un nom de la charte')
js = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(ROOT, 'js/*.js')))
posees = set(re.findall(r'(--[\w-]+)\s*:', css)) | set(re.findall(r'(--[\w-]+)', re.sub(r'var\(--[\w-]+', '', js)))
bad += [f'variable {v} utilisée mais jamais définie' for v in sorted(set(re.findall(r'var\((--[\w-]+)\)', css + js)) - posees)]
# Cri de ralliement : chaque cri a son fichier « repris par la troupe » et la durée de ses mots (tools/cris.py)
for c in json.load(open(os.path.join(ROOT, 'data/wow/bastion4.json'), encoding='utf-8'))['cries']['list']:
    if len(c.get('s', [])) != 2 or not os.path.exists(os.path.join(ROOT, f"audio/fx/cri-{c['id']}.mp3")):
        bad.append(f"cri « {c['id']} » : relance tools/cris.py et note la durée des mots dans « s »")
# ុ tapé à la place de ៉ ou ៊ sous une voyelle du haut (នំបុ័ង pour នំប៉័ង) : même dessin à l'écran, mais la voix lit « bo-ang »
for f in glob.glob(os.path.join(ROOT, 'data/**/*.json'), recursive=True):
    for m in set(re.findall('[\u1780-\u17d3]*\u17bb[\u17b7-\u17ba\u17be\u17d0][\u1780-\u17d3]*', open(f, encoding='utf-8').read())):
        bad.append(f'{os.path.relpath(f, ROOT)} : « {m} », écrire ៉ ou ៊ et non ុ')
# Un dessin par boss, jamais deux fois le même : champ icon pour les raids, data/wow/relics.json pour les donjons
_dg, _rl = (json.load(open(os.path.join(ROOT, f'data/wow/{x}.json'), encoding='utf-8')) for x in ('dungeons', 'relics'))
_ic, _vu = open(os.path.join(ROOT, 'js/icons.js'), encoding='utf-8').read(), {}
for did, d in _dg.items():
    for b in (d.get('bosses') or []) if isinstance(d, dict) else []:
        i = b.get('icon') or ((_rl.get(did) or {}).get('bosses') or {}).get(b['id'])
        if not i or f'"{i}"' not in _ic:
            bad.append(f"{did}, {b['name']} : boss sans dessin ({i})")
        elif i in _vu:
            bad.append(f"{did}, {b['name']} : même dessin que {_vu[i]} ({i})")
        _vu[i] = b['name']
# Chaque unité a sa production écrite : data/pe.json, « n: » devant pour la Nouvelle Partie+
_pe = json.load(open(os.path.join(ROOT, 'data/pe.json'), encoding='utf-8'))
for f in sorted(glob.glob(os.path.join(ROOT, 'data/**/*.json'), recursive=True)):
    n, b = os.path.basename(f)[:-5], os.path.basename(os.path.dirname(f))
    if re.fullmatch(r'(a1|a2|b1)-\d\d', n) and ('n:' if b.startswith('ng') and n[0] == 'a' else '') + n not in _pe:
        bad.append(f'{os.path.relpath(f, ROOT)} : pas de production écrite dans data/pe.json')
print('\n'.join(bad) if bad else 'Données : rien à signaler.')
sys.exit(1 if bad else 0)
