#!/usr/bin/env python3
"""Prépare la relecture du khmer (relecture.html) :  python tools/relecture.py
Écrit data/relecture.json : 15 sujets de la vie courante, chacun en pages d'une dizaine de textes.
Une carte = [khmer, sens en français, sens en anglais, d'où elle vient]. Les groupes par origine sont faits d'abord, puis rangés par sujets (fin du fichier).
La page renvoie les textes qui posent problème, avec une proposition : on les cherche tels quels dans data/."""
import glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(ROOT, 'data', p), encoding='utf-8'))
KM = re.compile('[ក-ឳ]')
seen, groups = set(), []


def group(key, km, fr, cards, size=15):
    L = []
    for t, f, c in cards:
        t = t.strip()
        if KM.search(t) and t not in seen:
            seen.add(t)
            L.append([t, f or '', c or ''])
    for i in range(0, len(L), size):
        groups.append({'g': key, 'km': km, 'fr': fr, 'n': i // size + 1, 'of': -(-len(L) // size), 'c': L[i:i + size]})


val = lambda v: v if isinstance(v, str) else (v.get('A') if isinstance(v, dict) else '') or ''
doc = lambda d: '\n'.join([x for x in [val(d.get('title', ''))] if KM.search(x)] + [val(l) for l in d.get('lines', [])])
def dialog(c):
    return '\n'.join(f"– {l['km']}" for l in c['lines']) if c.get('lines') and isinstance(c['lines'][0], dict) else c.get('say', '')



def qs(L, ctx=''):  # questions et réponses khmères (Hardcore)
    for q in L or []:
        k = q.get('km') or {}
        if k.get('q'):
            yield f"{k['q']}\n→ {k.get('a') or (k.get('opts') or [''])[0]}", f"{q.get('q', '')} → {q.get('a') or (q.get('opts') or [''])[0]}", ctx


def exam(name, label):
    E = J(name)
    for s in (E.get('sujets') or {}).values():
        for c in s.get('co', []) if isinstance(s.get('co'), list) else []:
            yield dialog(c), c.get('title', ''), label
            yield from qs(c.get('qs'), label)
        for c in s.get('ce', []) if isinstance(s.get('ce'), list) else []:
            yield doc(c.get('doc', {})), val(c.get('doc', {}).get('label', '')), label
            yield from qs(c.get('qs'), label)
        for m in s.get('pe', []) if isinstance(s.get('pe'), list) else []:
            if m.get('model'):
                yield m['model'], m.get('title', ''), label


def preps():
    P = J('exam/preps.json')
    for p in P if isinstance(P, list) else P['preps']:
        c = p['co']
        yield dialog(c), c.get('title', ''), f"Préparation {p['n']}"
        yield from qs(c.get('qs'), f"Préparation {p['n']}")
        yield doc(p['ce'].get('doc', {})), val(p['ce'].get('doc', {}).get('label', '')), f"Préparation {p['n']}"
        yield from qs(p['ce'].get('qs'), f"Préparation {p['n']}")
        yield p['msg'].get('model', ''), p['msg'].get('title', ''), f"Préparation {p['n']}"


# Nouvelle Partie+ : accords du Rival et du héros mis au masculin pour la relecture
def flat(o):
    s, p = json.dumps(o, ensure_ascii=False), None
    while p != s:
        p, s = s, re.sub(r'\{[rh]:([^{}¦]*)¦[^{}¦]*\}', r'\1', s)
    return json.loads(s)

NG = [flat(json.load(open(f, encoding='utf-8'))) for f in sorted(glob.glob(os.path.join(ROOT, 'data/ng/[ab]*.json')))]
UNITS = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(ROOT, 'data/units/*.json')))] + NG


def lots(key, km, fr, L):   # lots titrés (une lettre, une scène), relus dans l'ordre du récit : on garde les répétitions
    L = [(t, note, [[x.strip(), y or '', c or ''] for x, y, c in cards if x and KM.search(x)]) for t, note, cards in L]
    for i, (t, note, c) in enumerate(L):
        seen.update(x[0] for x in c)
        groups.append({'g': key, 'km': km, 'fr': fr, 'n': i + 1, 'of': len(L), 't': t, **({'note': note} if note else {}), 'c': c})


WHO = {'H': 'Le héros', 'R': 'Le Rival', 'M': 'Conseil au joueur'}
OUBLI = {7: ('គាត់លែងហៅខ្លួនឯងថា « បង » ហើយ គាត់ប្រើ « ខ្ញុំ »។ នេះធ្វើដោយចេតនា៖ គាត់កំពុងភ្លេច។', "Il ne dit plus « បង » mais « ខ្ញុំ ». C'est voulu : il oublie."),
         8: ('គាត់លែងហៅ « ប្អូន » ក្នុងអត្ថបទ គាត់ប្រើ « អ្នក »។ នេះធ្វើដោយចេតនា។', "Il ne dit plus « ប្អូន » dans la lettre mais « អ្នក ». C'est voulu."),
         12: ('ប្រយោគខ្លីៗ ដាច់ៗ។ នេះធ្វើដោយចេតនា៖ គាត់ស្ទើរតែភ្លេចអស់ហើយ។', "Des phrases courtes et coupées. C'est voulu : il a presque tout oublié.")}


def lettres():   # les 12 lettres du Rival, ligne par ligne, puis le souvenir à écouter
    for u in [u for u in NG if u.get('letter')]:
        n, q, full = int(u['id'][3:]), u['quests'][0], lambda t: re.sub(r'\[\[(.*?)\]\]', r'\1', t)
        yield ([u['km']['title'], u['title']], OUBLI.get(n if n in (7, 12) else 8 if 8 <= n else 0),
               [(q['km']['story'], q['story'], 'Avant la lettre'),
                *[(full(k), full(v), '') for k, v in zip(u['letter']['lines'], u['letter']['fr'])],
                (dialog(q['co']), ' · '.join(dict.fromkeys(l['who'] for l in q['co']['lines'])), f"Souvenir à écouter : {q['co'].get('title', '')}")])


def pages():   # productions écrites (data/pe.json) : la consigne, puis le texte entier, phrase par phrase
    full = lambda t: re.sub(r'\[\[(.*?)\]\]', r'\1', t)
    for k, e in flat(J('pe.json')).items():
        yield ([e.get('tk', ''), e['t']], None, [*([(e['ck'], 'Consigne : ' + val(e['c']), 'Consigne')] if e.get('ck') else []), *[(full(a), full(b), '') for p in e['p'] for a, b in p]])


def mer():   # acte 3 : les textes de la mer (data/voyage.json), activité par activité
    D, B = J('voyage.json'), 'Bonne réponse'
    X = 'Mauvaise réponse, voulue'
    rep = lambda o: [(k, f, X if i else B) for i, (k, f) in enumerate(o)]
    def quiz(x, c=''):   # un texte, sa question, ses réponses
        return [(*x['s'], c or 'Texte'), (*x['q'], 'Question'), *rep(x['o'])]
    trou = lambda x, c: [(x['f'], x['s'][1], c), *[(w, 'dans la même phrase', X) for w in x['x']]]
    V = [('អ្នកបើកសំពៅ', 'Les ordres pendant la tempête', [(*x['s'], 'Ordre crié') for x in D['grain']] + [(m[1], m[2], 'Geste') for m in D['moves'].values()]),
         ('ព័ត៌មានពេលព្រឹក', 'Le bulletin du matin, première partie', sum((quiz(x) for x in D['ecoute'][:5]), [])),
         ('ព័ត៌មានពេលព្រឹក', 'Le bulletin du matin, seconde partie', sum((quiz(x) for x in D['ecoute'][5:10]), [])),
         ('ព័ត៌មានពេលព្រឹក', 'Le bulletin du matin, deuxième traversée', sum((quiz(x) for x in D['ecoute'][10:]), [])),
         ("ជីវិតលើសំពៅ", "La vie de l'équipage", sum((trou(x, 'Phrase entière') for x in D['equipage']), []))]
    V += [(j['ti'][0], f"Journal de bord : {j['ti'][1]}", sum((trou(x, 'Phrase entière') for x in j['l']), [])) for j in D['journal']]
    V += [('ពាក្យសមុទ្រ', f'Les mots de la mer ({n + 1} sur 3)', sum(([(*x['q'], 'Définition'), *rep(x['o'])] for x in D['voile'][n * 9:n * 9 + 9]), [])) for n in (0, 1, 2)]
    V += [('ដូរទំនិញ', 'Le troc et le marchand', [(*x['s'], 'Client') for x in D['troc']] + [(g[1], g[2], 'Marchandise') for g in D['goods'].values()] + sum((rep(x['o']) for x in D['bargain']), []))]
    V += [(I['name'][0], f"Une île : {I['name'][1]}", sum(([(*x['n'], 'Lieu'), *quiz(x)] for x in I['sp']), [])) for I in D['isles']]
    V += [('សំបុត្រ និង ផ្លូវ', 'La lettre, le chemin et les croquis', quiz(D['ask'], "Quelqu'un explique le chemin") + [(*D['letter']['s'], 'Lettre de la maison'), *rep(D['letter']['o'])] + [(k, f, f'Croquis : {n}') for _, k, f, n in D['sketch']])]
    V += [('សំបុត្រ', f"Une lettre de la maison, {l['code'].lower()}", [(*l['letter'][k], 'Lettre de la maison') for k in ('s', 'sok', 'sko') if k in l['letter']] + rep(l['letter']['o'])) for l in D['legs'] if l.get('letter')]
    V += [('ឈ្មោះ', 'Les noms : navire, pièces, rangs, jours', [(*n, 'Nom de navire au choix') for n in D['names']] + [(p['km'], p['name'], 'Pièce du navire') for p in D['pieces']] + [(r['km'], r['name'], 'Rang de marin') for r in D['ranks']] + [(d['km'], d['name'], 'Titre du jour') for d in D['days'].values()] + [(l['foe']['km'], l['foe']['name'], 'Ennemis') for l in D['legs']])]
    for km, fr, c in V:
        yield [km, fr], None, c


def scenes():   # l'histoire du Rival, scène par scène, dans l'ordre
    for s in flat(J('ng/story.json'))['scenes']:
        c, who = [], lambda b: b.get('n') or WHO.get(b.get('w'), '')
        for b in s['beats']:
            if b.get('km'):
                c.append((b['km'], b.get('fr', ''), 'Question' if b.get('ask') else who(b)))
            for i, o in enumerate(b.get('opts', [])):
                c.append((o['km'], o.get('fr', ''), ('Bonne réponse' if not i else 'Mauvaise réponse, voulue') if b.get('ask') else 'Réplique au choix'))
                if o.get('re'):
                    c.append((o['re']['km'], o['re'].get('fr', ''), who(o['re'])))
            for k in ('ok', 'ko'):
                if b.get(k):
                    c.append((b[k]['km'], b[k].get('fr', ''), who(b[k])))
        yield [s['km'], s['title']], None, c


def camps(km, fr, ctx):   # un texte par camp quand les deux diffèrent
    if not isinstance(km, dict) and not isinstance(fr, dict):
        yield km, fr, ctx
        return
    g = lambda v, f: v.get(f, '') if isinstance(v, dict) else v
    yield g(km, 'A'), g(fr, 'A'), ctx
    if isinstance(km, dict):
        yield g(km, 'H'), g(fr, 'H'), ctx


def rival():   # le reste de la Nouvelle Partie+ et l'acte 3 : récits des quêtes et des donjons
    for u in NG:
        if u.get('sea'):
            yield from camps(u['km']['intro'], u['intro'], u['code'])
        for q in u['quests']:
            yield from camps(q['km']['story'], q['story'], u['code'])
    for d in [*flat(J('ng/ng.json'))['dungeons'].values(), *(d for u in NG for d in u.get('dungeons', {}).values())]:
        yield d['km']['story'], d['story'], d['name']
        for b in d['bosses']:
            yield b['km']['story'], b['story'], b['name']


def talks():
    for u in reversed(UNITS):
        for q in u['quests']:
            for k in ('co', 'ce'):
                x = q.get(k)
                if not x:
                    continue
                if k == 'co':
                    yield dialog(x), x.get('title', ''), u['code']
                if k == 'ce' and not u.get('letter') and x.get('doc'):
                    yield doc(x['doc']), val(x['doc'].get('label', '')), u['code']


def docsA1():
    D = J('docs/a1.json')
    for u, L in D.items():
        if u[0] == '_':
            continue
        for x in (L if isinstance(L, list) else L.values()):
            for k in ('ce', 'co'):
                d = x.get(k)
                if d:
                    yield (dialog(d), d.get('title', ''), u.upper()) if k == 'co' else (doc(d.get('doc', d)), val(d.get('doc', d).get('label', '')), u.upper())


def crafts():
    C = J('wow/crafts.json')
    for w in C['words']:
        yield w['km'], w['fr'], 'Alchimie'
    n = {}   # patrons : deux exemples par rune suffisent, le reste ne change que l'action ou le nom
    for r in J('wow/runes.json')['runes']:
        k = (r.get('tpl'), *[a[0] for a in r['add']]); n[k] = n.get(k, 0) + 1
        if r.get('tpl') in ('action', 'modal', 'adjectif') and n[k] > 2:
            continue
        yield r['km'], re.sub('<[^>]+>', '', r['to']), 'Enchantement'
    for x in C['clients']:
        yield f"{x['km']}\n{x['say']}", f"{x['fr']} : {x['sfr']}", 'Couture'
    for s in C['say']:
        if s.get('tpl') and any(v in ('vert', 'jaune', 'noir', 'blanc', 'gris', 'rose', 'rouge') for v in {**s.get('set', {}), **s.get('tw', {})}.values()):
            continue   # même phrase, autre couleur
        yield s['km'], s['fr'], 'Couture'
    for n in C.get('noble', []):
        yield n[0], n[1], 'Forge'
    for km, fr in (('បើភ្លើងក្រហម កុំកាត់ខ្សែខៀវ កាត់ខ្សែលឿង។', 'Si la lumière est rouge, ne coupe pas le fil bleu, coupe le jaune.'),
                   ('បើលេខម៉ាស៊ីនធំជាងប្រាំ កាត់ខ្សែក្រហម។', 'Si le numéro de la machine est plus grand que cinq, coupe le fil rouge.'),
                   ('បើភ្លើងមិនមែនពណ៌បៃតងទេ កាត់ខ្សែខៀវ។', "Si la lumière n'est pas verte, coupe le fil bleu."),
                   ('បង្វិលទៅលេខប្រាំពីរ។', "Tourne jusqu'au numéro sept."), ('ចុចប៊ូតុងបីដង។', 'Appuie trois fois sur le bouton.'),
                   ('ដាក់នាឡិកាម៉ោងប្រាំបីកន្លះ។', "Mets l'horloge à huit heures et demie."),
                   ('មុនកាត់ខ្សែ ត្រូវចុចប៊ូតុងសិន។', "Avant de couper le fil, il faut d'abord appuyer sur le bouton.")):
        yield km, fr, 'Ingénierie'


def sentences(u):
    for q in u['quests']:
        for it in [*q.get('items', []), *q.get('exam', [])]:
            t = it.get('t')
            if t == 'g':
                yield it['q'].replace('___', it['a']), it.get('fr', ''), u['code']
            elif t == 'dlg':
                yield f"– {it['line']}\n– {it['a']}", it.get('fr', ''), u['code']
            elif t == 'e':
                yield it['fix'], it.get('ctx', '').strip('« »'), u['code']
            elif t == 'o':
                yield ''.join(it['words']), it.get('fr', ''), u['code']


def stories():   # récits du mode Hardcore : unités, quêtes, boss, avec leur texte français
    def walk(x, code):
        if isinstance(x, list):
            for v in x:
                yield from walk(v, code)
        elif isinstance(x, dict):
            k = x.get('km')
            if isinstance(k, dict):
                for f in ('story', 'intro', 'lore', 'desc', 'text'):
                    a, b = k.get(f), x.get(f)
                    for v in (['A', 'H'] if isinstance(a, dict) else [None]):
                        t = a.get(v, '') if v else a
                        fr = (b.get(v) or '' if isinstance(b, dict) else b) or ''
                        if isinstance(t, str) and len(t) > 25:
                            yield re.sub('<[^>]+>', '', t), re.sub('<[^>]+>', '', fr) if isinstance(fr, str) else '', code
            for a, v in x.items():
                if a not in ('items', 'exam', 'co', 'ce', 'qs'):
                    yield from walk(v, code)
    for u in UNITS:
        yield from walk(u, u['code'])
    for f in ('wow/a2.json', 'raids.json', 'a2.json', 'heritage.json'):
        if os.path.exists(os.path.join(ROOT, 'data', f)):
            yield from walk(J(f), 'Récit')


def hardcore():
    K = J('kmui.json')
    for a, b in K['ui'].items():
        yield re.sub('<[^>]+>', '', b), a, 'Menus'
    for a, b in K['rx']:
        yield re.sub('<[^>]+>', '', b), plain(a), 'Menus'


def plain(r):   # un motif de recherche rendu lisible : « (\d+) bonnes? réponses? » → « … bonnes réponses »
    r = re.sub(r'<[^>]+>', '', r).strip('^$')
    r = re.sub(r'\(\?:([^()]*)\)\??', lambda m: m[1].split('|')[0], r)
    r = re.sub(r'\((?!\?)([^()]*)\)\??', lambda m: '…' if re.search(r'[\\.+*\[]', m[1]) else m[1].replace('|', ' / '), r)
    r = re.sub(r'\\[dwsS][+*]?|\[[^\]]*\][+*]?|\.[+*]\??', lambda m: ' ' if m[0].startswith('\\s') else '…', r)
    return re.sub(r'\\(.)', r'\1', re.sub(r'(?<=[a-zé])\?| \?(?=%)', lambda m: ' ' if m[0][0] == ' ' else '', r)).strip()


lots('mer', 'ដំណើរតាមសមុទ្រ', "L'acte 3 : la mer", mer())
lots('lettres', 'សំបុត្រទាំង ១២', 'Les 12 lettres', lettres())
lots('scenes', 'សាច់រឿង', 'Les scènes', scenes())


# Arbre d'Héritage (data/heritage.json) : les phrases sur les ennemis, la trousse, les contrats, les pistes, le carnet de Nixa
def heritage():
    X = J('heritage.json')
    C = lambda s: s[0].upper() + s[1:]
    for i in range(0, len(X['reads']), 16):
        yield f'Faiblesses des ennemis {i // 16 + 1}', 'Une phrase, puis trois sens au choix. La bonne réponse est celle de la fiche.', [(r['km'], C(r['o'][0]), 'Un bruit court') for r in X['reads'][i:i + 16]]
    yield 'La trousse', "On décrit un objet sans le nommer. Le joueur doit le reconnaitre.", [(k['km'], k['name'], 'Objet') for k in X['kit']] + [(l[0], C(l[1]), k['name']) for k in X['kit'] for l in k['l']]
    yield 'Les contrats', 'Des clauses courtes, signées avant un donjon.', [(l, k['fr'], k['name']) for k in X['pacts'] for l in k['l']]
    yield 'Les pistes', 'Un indice sur une créature rare.', [(v['km'], v['fr'], X['rares'][k][0]) for k, v in X['clue'].items()] + [(w[0], C(w[1]), 'Mot à graver') for w in X['words']] + [(v['km'], v['fr'], 'Le Rival, en duel') for v in X['rival'].values()]
    yield 'Le carnet de Nixa', "Une notaire raconte sa vie, en douze pages.", [(' '.join(p['km']), p['fr'], f'Page {i + 1}') for i, p in enumerate(X['chron']['pages'])]


lots('heritage', 'កេរដំណែល', "L'Arbre d'Héritage", heritage())
lots('pe', 'សំណេរ', 'Productions écrites', pages())


# Questions de combat ajoutées le 29 décembre 2026 (« nv » dans data/units) : la phrase juste et son sens, puis les énoncés khmers du mode Hardcore
def donjons():
    main, ask = [], []
    for u in sorted(UNITS, key=lambda x: x['id']):
        for q in u['quests']:
            for x in (y for y in q.get('exam', []) if y.get('nv')):
                w, t, k = f"{u['code']} · {q['title']}", x['t'], x.get('km') or {}
                if t == 'c':
                    main.append((x['a'], x['q'], w)); ask.append((f"{k['q']}\n→ {x['a']}", x['q'], w))
                elif t == 'l':
                    main.append((x['say'], f"{x['q']} → {x['a']}", w)); ask.append((f"{k['q']}\n→ {k['a']}", f"{x['q']} → {x['a']}", w))
                elif t == 'g':
                    main.append((x['q'].replace('___', x['a']), x['fr'], w))
                elif t == 'dlg':
                    main.append((f"– {x['line']}\n– {x['a']}", x['fr'], w))
                elif t == 'o':
                    main.append((' '.join(x['words']), x['fr'], w)); ask.append((f"{k['fr']}\n→ {' '.join(x['words'])}", x['fr'], w))
                elif t == 'e':
                    main.append((x['fix'], x['ctx'], w)); ask.append((f"{k['ctx']}\n→ {x['fix']}", x['ctx'], w))
                elif t == 'd':
                    main.append((x['say'], '', w))
    return main, ask


DJ = donjons()
group('donjon', 'សំណួរប្រយុទ្ធថ្មី', 'Nouvelles questions de donjon', DJ[0])
group('exam', 'ប្រឡង DELK', 'Examens', [*exam('exam/a2.json', 'DELK A2'), *exam('exam/a1.json', 'DELK A1'), *preps()])
def peuples():
    for r in J('wow/classes.json')['races'].values():
        yield r['km'], r['fr'], f"Devise : {r['name']}"
        yield '\n'.join(km for km, _ in r['scene']['lines']), ' / '.join(f for _, f in r['scene']['lines']), f"Arrivée : {r['scene']['who']}"


group('phrase', 'វេយ្យាករណ៍', 'Exemples de grammaire', [(x[0], x[1], g['unit'].upper()) for g in [*J('grammar.json')['points'], *(g for u in NG for g in u.get('grammar', []))] for x in g.get('ex', [])])
group('rival', 'គូប្រជែង', 'Nouvelle Partie+ : quêtes et donjons', rival())
group('relics', 'វត្ថុពិសេស', 'Reliques des donjons', [(t, f, n) for r in J('wow/relics.json').values() for n in [r['name']] for t, f in ((r['km'], r['name']), (r['line'], r['fr']))])
group('race', 'ពូជសាសន៍', 'Peuples et arrivée', peuples())
group('talk', 'ការសន្ទនា និងអត្ថបទ', 'Conversations et documents', [*talks(), *docsA1()], 10)
def bastion():
    out, B = [], J('wow/bastion4.json')
    def walk(o, ctx):
        if isinstance(o, dict):
            k = o.get('km') or o.get('k') if isinstance(o.get('fr'), str) else None
            if k and re.search('[ក-ឳ]', k): out.append((k, o['fr'], ctx))
            for x in o.values(): walk(x, ctx)
        elif isinstance(o, list):
            for x in o: walk(x, ctx)
    for key, ctx in (('rules', 'Livre des règles'), ('reward', 'Récompenses du jour et de la semaine'), ('post', 'Lettres'), ('books', 'Livres interdits'), ('exped', 'Expéditions'), ('haggle', 'Marchandage'), ('cries', 'Cris de ralliement'), ('war', 'Table de guerre'), ('dice', 'Dés menteurs'), ('race', 'Course'), ('rev', 'Revanche')): walk(B[key], ctx)
    out += [(B['dice']['bid']['3x4'], 'Annonce aux dés : trois dés montrent un 4', 'Dés menteurs'), (B['haggle']['price']['65'], 'Je demande 65 pièces d\'argent.', 'Marchandage')]
    K = B['market']   # Hôtel des ventes : les phrases de la vendeuse, et un exemple d'échange par ressource (les autres ne changent que de nombre)
    walk({k: K[k] for k in ('hello', 'yes', 'no', 'want')}, 'Hôtel des ventes')
    out += [(K['say'][p][q], f, 'Hôtel des ventes') for p, q, f in (('stone>wood', '15>5', '15 pierres contre 5 bois !'), ('iron>stone', '20>10', '20 fers contre 10 pierres !'), ('scroll>wood', '3>1', '3 parchemins contre 1 bois !'), ('wood>scroll', '10>20', '10 bois contre 20 parchemins !'))]
    M = J('wow/mine.json')
    out += [(x['k'], x['fr'], 'Mine aux erreurs : kobolds') for L in M['say'].values() if isinstance(L, list) for x in L] + [(x['km'], x['fr'], 'Mine aux erreurs') for x in M['floors'] + M['finds']]
    S = J('wow/souls.json')
    out += [(S['ask']['km'], S['ask']['fr'], 'Gantelet : les âmes')] + [(x['km'], x['name'], 'Gantelet : les âmes') for x in S['fam'].values()]
    return list({x[0]: x for x in out}.values())
def courrier():
    C, H = J('wow/courrier.json'), 'Les lettres perdues'
    il = lambda t: re.sub(r'\{([^{}¦]*)¦[^{}¦]*\}', r'\1', t)
    out = [(x['km'], il(x['fr']), H + ' : une rumeur') for x in C['clues']] + [(x['km'], x['fr'], H) for L in C['say'].values() for x in L]
    for l in C['letters']:
        w = l['from'] if isinstance(l['from'], str) else l['from']['A']
        out += [(x['km'], x['fr'], f'{H} : lettre de « {w} »') for x in l['lines']] + [(l['ku']['q'], l['q'], H + ' : question')] + [(k, f, H + ' : réponse') for k, f in zip(l['ku']['opts'], l['opts'])]
    return list({x[0]: x for x in out}.values())
group('mail', 'សំបុត្របាត់ម្ចាស់', 'Les lettres perdues', courrier())
group('bastion', 'បន្ទាយ', 'Bâtiments du Bastion', bastion())
def effort():
    E, P, H = J('wow/effort.json'), J('wow/professions.json'), 'Effort de guerre'
    nm = {**{'dish_' + d['id']: (d['name'], d.get('gloss')) for d in P['dishes']}, **{b['id']: (b['name'], b.get('gloss')) for b in P['bandages']}}
    out = [(d['km'], d['gloss'], f"Nom du plat : {d['name']}") for d in P['dishes'] if d.get('km')] + [(b['km'], b['gloss'], f"Nom du bandage : {b['name']}") for b in P['bandages']]
    out += [(x['k'], x['fr'], H) for x in E['say'].values()]
    out += [(f"{E['need']} {E['qty']['dish_goujons'][2]} {E['and']} {E['qty']['b1'][1]}។", 'Il nous faut trois assiettes de petits poissons frits et deux bandages de tissu.', H), (f"{E['any']['2']}។ {E['with']['chili']} {E['without']['coconut']}។", 'Il nous faut deux plats. Avec du piment, mais sans lait de coco.', H), (E['hit']['5'], 'Frappe le gong cinq fois.', H)]
    return out
group('war', 'ជំនួយកងទ័ព', 'Effort de guerre et noms des plats', effort())
def artisans():
    P, H = J('wow/professions.json'), 'Cuisine : consigne à remettre dans l\'ordre'
    out = [(' '.join(s[0].split('|')).replace(' ', ''), s[1], f"{d['name']} · {H}") for d in P['dishes'] if d.get('art') or d.get('ng') for s in d.get('steps', [])]
    out += [(x['km'], x['gloss'], f"Poisson du lac : {x['name']}") for x in P['lake']] + [(x['km'], x['gloss'], f"Ingrédient : {x['name']}") for k, x in P['mats'].items() if k not in ('linen', 'wool', 'boar', 'murloc', 'kodo', 'dragonegg', 'prahok')]
    out += [(x[0], x[1], 'Épicerie') for x in P['pantry'].values() if len(x) > 2] + [(x['km'], x['fr'], 'Un blessé parle au docteur') for g in '321' for x in P['triage'][g]] + [(P['triage']['say']['km'], P['triage']['say']['fr'], 'Le docteur')]
    out += [(d['turn'][0], d['turn'][1], 'Ordre du chef') for d in P['dishes'] if d.get('turn')] + [(P['grill']['no'][k], f"N'ajoute pas : {P['pantry'][k][1]}", 'Ordre du chef') for k in ('garlic', 'honey', 'soy', 'onion', 'tomato')]
    out += [(x['km'], x['gloss'], f"Poisson de la Nouvelle Partie+ : {x['name']}") for k in ('fish', 'sea') for x in P[k] if x.get('ng')] + [(d['km'], d['gloss'], f"Plat : {d['name']}") for d in P['dishes'] if d.get('ng')]
    out += [(P['grill']['no'][k], f"N'ajoute pas : {P['pantry'][k][1]}", 'Ordre du chef') for k in ('peanut', 'coconut', 'tamarind', 'fishsauce')]
    return out
group('art', 'សិប្បកម្ម', 'Métiers d\'Artisan : plats, poissons, blessés', artisans())
group('craft', 'មុខរបរ', 'Métiers', crafts())
def says():   # les répliques des personnages qui donnent les quêtes
    for u in reversed(UNITS):
        for q in u['quests']:
            for F in dict.fromkeys(q.get('say', {})):
                s = q['say'][F]
                if F == 'H' and s['km'] == q['say']['A']['km']:
                    continue
                yield s['km'], s['fr'], f"{u['code']} · {q['giver'][F]}"


SV = J('wow/souvenirs.json')
group('souv', 'អនុស្សាវរីយ៍', 'Souvenirs des personnages', [(m['km'], m['fr'], f"{m['n']} · {next(e['title'] for e in SV['ev'] if e['id'] == m['ev'])}") for m in SV['mem']] + [(e['km'], e['title'], 'Titre de page') for e in SV['ev']], 12)
group('says', 'សម្ដីតួអង្គ', 'Répliques des personnages', says(), 12)
group('phrase', 'ឃ្លា', "Phrases d'exercices", [x for u in reversed(UNITS) for x in sentences(u)])
group('donjonH', 'សំណួរប្រយុទ្ធថ្មី (Hardcore)', 'Questions de donjon du mode Hardcore', DJ[1])
group('story', 'រឿង (Hardcore)', 'Récits du mode Hardcore', stories(), 12)
group('menu', 'ម៉ឺនុយ (Hardcore)', 'Menus du mode Hardcore', hardcore(), 20)


# ---------- Rangement par sujets de la vie courante : la page est lue par des gens qui ne connaissent pas le jeu ----------
EN = json.load(open(os.path.join(ROOT, 'tools/relecture_en.json'), encoding='utf-8'))   # sens français → anglais
PARTS = [['La vie de tous les jours', 'Everyday life', 'ជីវិតប្រចាំថ្ងៃ'], ['Des histoires', 'Stories', 'រឿង'], ['Le reste', 'Everything else', 'ផ្សេងទៀត']]
TOPICS = [   # identifiant, dessin, partie, titres, explication
    ('me', '👋', 0, 'Se présenter, la famille', 'Introductions and family', 'ណែនាំខ្លួន និងគ្រួសារ', 'Le nom, l\'âge, le pays, les parents, les enfants, le caractère.', 'Name, age, country, parents, children, personality.'),
    ('food', '🍲', 0, 'Manger, cuisiner, le marché', 'Food, cooking, the market', 'ម្ហូប និងផ្សារ', 'Commander, faire une recette, acheter, discuter un prix.', 'Ordering, following a recipe, shopping, bargaining.'),
    ('city', '🛵', 0, 'Se déplacer, voyager', 'Getting around and travel', 'ធ្វើដំណើរ', 'Demander son chemin, prendre le bus, partir en vacances.', 'Asking the way, taking the bus, going on holiday.'),
    ('clothes', '☔', 0, 'Vêtements, temps, nature', 'Clothes, weather, nature', 'សម្លៀកបំពាក់ និងធម្មជាតិ', 'S\'habiller, parler du temps, des animaux et des plantes.', 'Getting dressed, talking about weather, animals and plants.'),
    ('day', '⏰', 0, 'La journée, la maison', 'Daily life and home', 'មួយថ្ងៃៗ និងផ្ទះ', 'L\'heure, les habitudes, les pièces, les travaux.', 'Time, habits, rooms, repairs.'),
    ('health', '🩺', 0, 'La santé', 'Health', 'សុខភាព', 'Dire où on a mal, voir un médecin, se soigner.', 'Saying where it hurts, seeing a doctor, getting better.'),
    ('work', '💼', 0, 'Études, travail, projets', 'Studies, work, plans', 'ការសិក្សា និងការងារ', 'L\'école, le métier, les collègues, l\'avenir.', 'School, jobs, colleagues, the future.'),
    ('news', '📰', 0, 'Souvenirs et nouvelles', 'Memories and news', 'អនុស្សាវរីយ៍ និងព័ត៌មាន', 'Raconter son enfance, parler du journal, donner son avis.', 'Childhood memories, newspapers, opinions.'),
    ('mail', '✉️', 1, 'Lettres et petites histoires', 'Letters and short stories', 'សំបុត្រ និងរឿងខ្លី', 'Des lettres drôles, des rumeurs, des histoires courtes suivies d\'une question. Ceux qui écrivent sont des personnages imaginaires.', 'Funny letters, rumours, and short stories followed by a question. The people writing are imaginary characters.'),
    ('bros', '🕯️', 1, 'L\'histoire des deux frères', 'The story of the two brothers', 'រឿងបងប្អូនពីរនាក់', 'La grande histoire du jeu, à lire dans l\'ordre. Une nuit, un village brule. Le plus jeune des deux frères a oublié qu\'il a un grand frère. Le grand frère, lui, perd ses mots un par un. Il a écrit douze lettres. (Selon le joueur, ce sont aussi des sœurs.)', 'The main story of the game, to be read in order. One night, a village burns. The younger brother has forgotten that he has a big brother. The big brother is losing his words one by one. He wrote twelve letters. (Depending on the player, they can also be sisters.)'),
    ('sea', '⛵', 1, 'La vie en mer', 'Life at sea', 'ជីវិតលើសមុទ្រ', 'Un équipage traverse la mer : les ordres, la météo, les îles, le troc.', 'A crew crosses the sea: orders, weather, islands, trading.'),
    ('tales', '🐉', 1, 'Récits d\'aventure', 'Adventure tales', 'រឿងផ្សងព្រេង', 'Des guerriers, des monstres, des légendes. Ici, il y a beaucoup de noms inventés : regarde seulement si les phrases sont naturelles.', 'Warriors, monsters, legends. There are many invented names here: just check that the sentences sound natural.'),
    ('games', '🎲', 2, 'Mots et phrases des mini-jeux', 'Words and sentences from mini-games', 'ពាក្យក្នុងល្បែង', 'Des mots seuls, des devinettes, des consignes, des petites répliques.', 'Single words, riddles, instructions, short lines.'),
    ('exam', '📝', 2, 'Examens de khmer', 'Khmer exams', 'ប្រឡងភាសាខ្មែរ', 'Des dialogues et des documents, avec leurs questions.', 'Dialogues and documents, with their questions.'),
    ('menu', '📱', 2, 'Boutons et menus', 'Buttons and menus', 'ប៊ូតុង និងម៉ឺនុយ', 'Les petits textes de l\'application. « #1 » ou « … » est un nombre ou un nom ajouté par le jeu.', 'Short texts from the app. "#1" or "…" is a number or a name added by the game.')]
UNIT = {'B1-01': 'me', 'B1-02': 'me', 'A1-0': 'me', 'A1-1': 'me', 'A1-2': 'me', 'A1-3': 'food', 'A1-4': 'city', 'A1-5': 'clothes', 'A1-6': 'day', 'A1-7': 'day', 'A1-8': 'health', 'A1-9': 'city', 'A1-10': 'work',
        **{f'{p}-{n:02d}': t for p in ('A2', 'L') for n, t in enumerate(('work', 'news', 'day', 'me', 'work', 'food', 'health', 'news', 'food', 'city', 'work', 'clothes'), 1)},
        **{f'NG-{n:02d}': t for n, t in enumerate(('me', 'me', 'food', 'city', 'clothes', 'day', 'day', 'health', 'city', 'work'), 1)}}
SEC = {'phr': ('Phrases', 'Sentences'), 'dlg': ('Dialogues', 'Dialogues'), 'txt': ('Petits textes', 'Short texts'), 'ask': ('Phrases à comprendre', 'Sentences to understand'), 'ans': ('Questions et réponses', 'Questions and answers'),
       'say': ('Des personnages parlent', 'Characters speaking'), 'dish': ('Noms de plats et d\'ingrédients', 'Names of dishes and ingredients'), 'cook': ('Recettes, étape par étape', 'Recipes, step by step'), 'shop': ('Discuter un prix', 'Bargaining'),
       'army': ('Des soldats ont faim', 'Hungry soldiers'), 'cure': ('Chez le docteur', 'At the doctor\'s'), 'tail': ('Chez le couturier', 'At the tailor\'s'), 'way': ('Donner le chemin', 'Giving directions'), 'trip': ('Récits de voyage', 'Travel stories'),
       'lost': ('Lettres perdues', 'Lost letters'), 'pen': ('Correspondance', 'Exchanging letters'), 'book': ('Histoires et questions', 'Stories and questions'), 'mem': ('Ils racontent leur passé', 'They talk about their past'),
       'tale': ('Récits', 'Tales'), 'obj': ('Objets anciens', 'Old objects'), 'gram': ('Phrases à transformer', 'Sentences to change'), 'word': ('Mots seuls', 'Single words'), 'line': ('Répliques et consignes', 'Short lines and instructions'), 'ui': ('Boutons et menus', 'Buttons and menus')}
CTX = {   # d'où vient la phrase, en mots simples
    '': ('', ''), 'x': ('Fausse réponse d\'un quiz, faite exprès : vérifie seulement la langue', 'Wrong quiz answer, on purpose: only check the language'), 'a': ('Réponse d\'un quiz', 'Quiz answer'), 'q': ('Question d\'un quiz', 'Quiz question'),
    'ask': ('Phrase, puis la question posée dessus', 'Sentence, then the question about it'), 'ans': ('Une question, puis sa réponse', 'A question, then its answer'), 'doc': ('Document', 'Document'), 'dlg': ('Dialogue', 'Dialogue'), 'say': ('Un personnage parle', 'A character is speaking'),
    'step': ('Étape d\'une recette', 'A step in a recipe'), 'dish': ('Nom d\'un plat', 'Name of a dish'), 'food': ('Aliment', 'Food'), 'band': ('Pansement', 'Bandage'), 'sick': ('Un malade parle', 'A patient is speaking'), 'rum': ('Une rumeur', 'A rumour'), 'let': ('Lettre', 'Letter'),
    'big': ('Le grand frère', 'The big brother'), 'you': ('Le plus jeune, qui raconte l\'histoire', 'The younger brother, who tells the story'), 'opt': ('Phrase que le joueur peut choisir', 'A line the player can choose'), 'tip': ('Conseil au joueur', 'Advice to the player'), 'nar': ('Avant la lettre', 'Before the letter'),
    'bigl': ('Lettre du grand frère', 'Letter from the big brother'), 'mem': ('Un souvenir, en dialogue', 'A memory, as a dialogue'), 'word': ('Mot', 'Word'), 'def': ('Définition d\'un mot de la mer', 'Definition of a sea word'), 'ord': ('Ordre crié sur le bateau', 'Order shouted on the ship'), 'mot': ('Titre', 'Title'),
    'cli': ('Un client parle', 'A customer is speaking'), 'gue': ('Devinette', 'Riddle'), 'cla': ('Règle d\'un défi', 'Rule of a challenge'), 'pag': ('Page d\'un journal intime', 'Page of a diary'), 'oth': ('Un autre personnage parle', 'Another character is speaking'), 'mono': ('Devise', 'Motto')}
SCENE = {'Le héros': 'you', 'Le Rival': 'big', 'Conseil au joueur': 'tip', 'Réplique au choix': 'opt', 'Question': 'q', 'Bonne réponse': 'a', 'Mauvaise réponse, voulue': 'x', 'Toi, à huit ans': 'you'}
MER = {'Mauvaise réponse, voulue': 'x', 'Bonne réponse': 'a', 'Question': 'q', 'Définition': 'def', 'Ordre crié': 'ord', 'Client': 'cli', 'Titre du jour': 'mot', 'Texte': '', 'Phrase entière': '', 'Lettre de la maison': 'let'}
BAS = {'Lettres': ('mail', 'pen', ''), 'Livres interdits': ('mail', 'book', ''), 'Expéditions': ('city', 'trip', ''), 'Marchandage': ('food', 'shop', 'say'), 'Hôtel des ventes': ('food', 'shop', 'say'), 'Course': ('city', 'way', '')}


def place(g, t, f, c):   # où ranger une carte : (sujet, partie du sujet, d'où elle vient)
    u = UNIT.get(re.sub(r'^A1-0(\d)$', r'A1-\1', re.sub(r'^A1-00$', 'A1-0', c.split(' ·')[0])), '')
    kind = ('dlg', 'dlg') if t.startswith('– ') else ('txt', 'doc')
    if g == 'phrase':
        return u, 'dlg' if t.startswith('– ') else 'phr', ''
    if g == 'talk':
        return (u, *kind)
    if g == 'says':
        return u, 'say', 'say'
    if g == 'donjon':
        return u, 'ask', 'ask' if ' → ' in f else ''
    if g == 'donjonH':
        return u, 'ans', 'ans'
    if g == 'exam':
        return ('exam', 'ans', 'ans') if '\n→ ' in t else ('exam', *kind)
    if g == 'mail':
        return 'mail', 'lost', next((v for k, v in (('question', 'q'), ('réponse', 'a'), ('rumeur', 'rum'), ('lettre de', 'let')) if k in c), 'say')
    if g == 'bastion':
        return BAS.get(c, ('games', 'line', ''))
    if g == 'war':
        return ('food', 'dish', 'dish') if c.startswith('Nom du plat') else ('health', 'cure', 'band') if c.startswith('Nom du bandage') else ('food', 'army', 'say')
    if g == 'art':
        return ('food', 'cook', 'step') if 'consigne' in c else ('health', 'cure', 'sick') if 'blessé' in c or 'docteur' in c else ('food', 'cook', '') if 'chef' in c else ('food', 'dish', 'dish' if c.startswith('Plat') else 'food')
    if g == 'craft':
        return {'Enchantement': ('games', 'gram', ''), 'Couture': ('clothes', 'tail', 'cli'), 'Ingénierie': ('games', 'line', '')}.get(c, ('games', 'word', 'word'))
    if g == 'menu':
        return 'menu', 'ui', ''
    return {'souv': ('tales', 'mem', 'mot' if c == 'Titre de page' else 'say'), 'relics': ('tales', 'obj', ''), 'race': ('tales', 'say', 'mono' if c.startswith('Devise') else 'say')}.get(g, ('tales', 'tale', ''))


LOTS, POOL = [], {}
for g in groups:
    k = g['g']
    if k in ('lettres', 'scenes', 'mer', 'heritage', 'pe'):   # ces lots ont un titre et un ordre : on les garde
        ti, note = g['t'] if isinstance(g['t'], list) else ['', g['t']], g.get('note')
        T, S, H = {'lettres': ('bros', 'Les douze lettres', 'The twelve letters'), 'scenes': ('bros', 'L\'histoire', 'The story'), 'mer': ('sea', 'La traversée', 'The crossing'), 'heritage': ('games', 'Devinettes et défis', 'Riddles and challenges'), 'pe': ('mail', 'Pages du carnet', 'Notebook pages')}[k]
        def why(c):
            if k == 'scenes':
                return SCENE.get(c, 'oth')
            if k == 'mer':
                return MER.get(c, 'word')
            if k == 'pe':
                return ''
            if k == 'lettres':
                return 'nar' if c == 'Avant la lettre' else 'mem' if c.startswith('Souvenir') else 'bigl'
            return 'rum' if c == 'Un bruit court' else 'word' if c in ('Objet', 'Mot à graver') else 'pag' if c.startswith('Page') else 'cla' if 'contrats' in g['t'] else 'gue'
        cs = [[t, f, EN.get(f, ''), why(c)] for t, f, c in g['c']]
        last = LOTS[-1] if LOTS else None
        if last and last['t'] == T and last.get('ti') and last['ti'][1] == ti[1]:   # deux versions d'une même scène, à la suite
            last['c'] += [x for x in cs if x not in last['c']]
            continue
        LOTS.append({'t': T, 's': [S, H], 'ti': [ti[0], ti[1], EN.get(ti[1], '')], 'o': k == 'lettres', **({'note': [note if isinstance(note, str) else note[1], EN.get(note if isinstance(note, str) else note[1], '')]} if note else {}), 'c': cs})
        continue
    for t, f, c in g['c']:
        T, S, w = place(k, t, f, c)
        POOL.setdefault((T or 'tales', S), []).append([t, f, EN.get(f, ''), w])
for T in TOPICS:
    for S in SEC:
        P = POOL.pop((T[0], S), [])
        for L in ([x for x in P if x[2]], [x for x in P if not x[2]]):   # les phrases déjà traduites en anglais d'abord
            cur, size = [], 0
            for x in L + [None]:
                if cur and (x is None or len(cur) >= 10 or size + len(x[0]) > 900):
                    LOTS.append({'t': T[0], 's': list(SEC[S]), 'c': cur}); cur, size = [], 0
                if x:
                    cur.append(x); size += len(x[0])
assert not POOL, list(POOL)
def pages(l):   # une page courte : on coupe un lot titré avant une nouvelle phrase, jamais entre une question et ses réponses
    cs, cur = [], []
    for i, x in enumerate(l['c']):
        if len(cur) >= 10 and x[3] not in ('a', 'x', 'q', 'opt') and len(l['c']) - i >= 4:
            cs.append(cur); cur = []
        cur.append(x)
    cs.append(cur)
    for i, c in enumerate(cs):
        yield {**{k: v for k, v in l.items() if k != 'o'}, **({'n': f'{i + 1}/{len(cs)}'} if len(cs) > 1 else {}), 'c': c}


rank = {T[0]: i for i, T in enumerate(TOPICS)}
LOTS.sort(key=lambda l: (rank[l['t']], l.get('o', False)))   # l'histoire des deux frères : les scènes, puis les lettres
LOTS = [q for l in LOTS for q in (pages(l) if l.get('ti') else [l])]
out = os.path.join(ROOT, 'data/relecture.json')
json.dump({'parts': PARTS, 'topics': [{'id': T[0], 'e': T[1], 'p': T[2], 'fr': T[3], 'en': T[4], 'km': T[5], 'dfr': T[6], 'den': T[7]} for T in TOPICS], 'ctx': CTX, 'lots': LOTS}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for T in TOPICS:
    L = [l for l in LOTS if l['t'] == T[0]]
    n = sum(len(l['c']) for l in L)
    print(f"{T[1]} {T[3]} : {n} textes, {len(L)} pages, {sum(bool(x[2]) for l in L for x in l['c'])} en anglais · " + ', '.join(f"{s} {sum(len(l['c']) for l in L if l['s'][0] == s)}" for s in dict.fromkeys(l['s'][0] for l in L)))
print(sum(len(l['c']) for l in LOTS), 'textes,', len(LOTS), 'pages')
