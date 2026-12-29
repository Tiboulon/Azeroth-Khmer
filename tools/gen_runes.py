#!/usr/bin/env python3
"""Phrases du cercle de runes (Enchanteur) :  python tools/gen_runes.py  →  data/wow/runes.json
Des patrons (sujet + action, nom + adjectif, deux propositions) reçoivent chacun plusieurs runes : la même phrase
change de sens selon la rune, ce qui donne des paires minimales pour les gestes « lire » et « transmuter ».
Champs : band 1-4, fam (temps, refus, envie, degre, lien), w (morceaux), from, to, add [[rune, place, (autres places admises)]],
km (phrase entière), tpl (patron ; les phrases écrites à la main n'en ont pas), no (faux sens proposés à la lecture)."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data/wow/runes.json')
VO = 'aeiouyhéèêàâîôûœ'
R = []

FAM = {'temps': "le temps", 'refus': "le refus et l'interdit", 'envie': "l'envie et le savoir-faire", 'degre': "le degré et la comparaison", 'lien': "les liens entre les idées"}
GL = {'កំពុង': 'en train de', 'ពេក': 'trop', 'មិន': 'ne…', 'ទេ': '…pas', 'នឹង': 'futur', 'ណាស់': 'très', 'ចង់': 'vouloir', 'ចេះ': 'savoir faire',
      'ហើយ': "déjà, c'est fait", 'ធ្លាប់': 'avoir déjà vécu', 'កុំ': 'ne… pas ! (ordre)', 'ត្រូវ': 'devoir', 'អាច': 'pouvoir', 'បាន': 'réussir à',
      'ជាង': 'plus que', 'ទើបតែ': 'venir de', 'មិនទាន់': 'pas encore', 'តោះ': 'allons-y !', 'រាល់ថ្ងៃ': 'tous les jours', 'ដូច': 'comme',
      'ជាងគេ': 'le plus de tous', 'តែងតែ': 'toujours', 'កាន់តែ': 'de plus en plus', 'លែង': 'ne… plus', 'បើ': 'si', 'ប្រហែលជា': 'peut-être', 'ថា': 'que',
      'ទោះបី': 'même si', 'ក៏': 'quand même', 'មិនបាច់': 'pas besoin de', 'ព្រោះ': 'parce que', 'ដូច្នេះ': 'donc', 'ពេល': 'quand', 'មុន': 'avant',
      'ដើម្បី': 'pour', 'គ្នា': "l'un l'autre", 'គង់តែ': 'finir bien par', 'ហាម': 'interdire',
      'ចូលចិត្ត': 'aimer', 'ដែរ': 'aussi', 'មែនទេ': "n'est-ce pas ?", 'បន្តិច': 'un peu', 'មិនសូវ': 'pas très', 'ជាងមុន': "plus qu'avant",
      'មិនធ្លាប់': 'jamais', 'ហើយឬនៅ': 'déjà ? (question)', 'ម្នាក់ឯង': 'tout seul', 'ជាមួយគ្នា': 'ensemble', 'ម្ដងទៀត': 'encore une fois',
      'ប៉ុន្តែ': 'mais', 'រាល់ពេល': 'chaque fois que', 'សូម': "s'il vous plaît", 'ឈប់': 'arrêter de'}
FAMOF = {'temps': 'កំពុង នឹង ហើយ ធ្លាប់ ទើបតែ មិនទាន់ មិនធ្លាប់ ហើយឬនៅ រាល់ថ្ងៃ តែងតែ ម្ដងទៀត ពេល មុន រាល់ពេល',
         'refus': 'មិន ទេ កុំ លែង មិនបាច់ ហាម ឈប់', 'envie': 'ចង់ ចេះ ចូលចិត្ត ត្រូវ អាច បាន តោះ សូម',
         'degre': 'ណាស់ ពេក ជាង ជាងគេ ដូច កាន់តែ បន្តិច មិនសូវ ជាងមុន',
         'lien': 'ដែរ មែនទេ បើ ព្រោះ ដូច្នេះ ដើម្បី ថា ទោះបី ក៏ ប៉ុន្តែ គ្នា ជាមួយគ្នា ម្នាក់ឯង ប្រហែលជា គង់តែ'}
famof = lambda add: next(f for a in sorted(add, key=lambda a: a[0] == 'ទេ') for f, L in FAMOF.items() if a[0] in L.split())


# Entre deux propositions, le khmer met une espace : devant ព្រោះ, ដូច្នេះ, ប៉ុន្តែ ; après la première proposition avec បើ, ពេល, រាល់ពេល, ទោះបី
CUT = {'ព្រោះ': 1, 'ដូច្នេះ': 1, 'ប៉ុន្តែ': 1, 'បើ': 0, 'ពេល': 0, 'រាល់ពេល': 0, 'ទោះបី': 0}


def put(band, w, frm, to, add, tpl=None, no=None, km=None):
    s = [[] for _ in range(len(w) + 1)]
    for a in add:
        s[a[1]].append(a[0])
    k = ''.join(''.join(s[i]) + (w[i] if i < len(w) else '') for i in range(len(w) + 1))
    assert km is None or km.replace(' ', '') == k, (km, k)
    c = next((a for a in add if a[0] in CUT), None)
    if c:   # au milieu : espace devant le mot de liaison ; en tête : espace après la première proposition
        i = c[1]
        k = ''.join((' ' if (i and j == i) or (not i and j == 1) else '') + ''.join(s[j]) + (w[j] if j < len(w) else '') for j in range(len(w) + 1))
    assert all(len(x) < 2 for x in s), k
    assert all(a[0] in GL for a in add), add
    x = {'band': band, 'fam': famof(add), 'w': w, 'from': frm, 'to': to, 'add': add, 'km': k}
    if tpl:
        x['tpl'] = tpl
    if no:
        x['no'] = no
    if not any(y['km'] == k for y in R):
        R.append(x)


# ---------- 1. Les phrases écrites à la main (depuis la première version) ----------
OLD = json.load(open(OUT if os.path.exists(OUT) else os.path.join(ROOT, 'data/wow/crafts.json'), encoding='utf-8'))
ALT = {'ប្រហែលជា': [0], 'រាល់ថ្ងៃ': [0]}
for x in OLD['runes']:
    if not x.get('tpl'):
        put(x['band'], x['w'], x['from'], x['to'], [[a[0], a[1]] + ([ALT[a[0]]] if a[0] in ALT else []) for a in x['add']], km=x['km'])

# ---------- 2. Sujet + action ----------
el = lambda s: s[0].lower() in VO
de = lambda i: ("d'" if el(i) else 'de ') + i
PER = {'je': ('ខ្ញុំ', 0), 'tu': ('បង', 1), 'il': ('គាត់', 2), 'nous': ('យើង', 3), 'ils': ('ពួកគេ', 4)}
AUX = {'a': 'ai as a avons ont'.split(), 'e': 'suis es est sommes sont'.split()}
V = {'aller': 'vais vas va allons vont'.split(), 'vouloir': 'veux veux veut voulons veulent'.split(), 'devoir': 'dois dois doit devons doivent'.split(),
     'savoir': 'sais sais sait savons savent'.split(), 'pouvoir': 'peux peux peut pouvons peuvent'.split(), 'venir': 'viens viens vient venons viennent'.split(),
     'aimer': 'aime aimes aime aimons aiment'.split(), 'avoir': AUX['a'], 'etre': AUX['e']}


def subj(p, v):
    s = {'je': 'Je', 'tu': 'Tu', 'il': 'Il', 'nous': 'Nous', 'ils': 'Ils'}[p]
    return "J'" + v if p == 'je' and el(v) else f'{s} {v}'


bold = lambda s: f'<b>{s}</b>'


def sb(p, v, rest):   # sujet + verbe en gras + suite
    return ("J'" + bold(v) if p == 'je' and el(v) else f"{'Je' if p == 'je' else p.capitalize()} {bold(v)}") + ' ' + rest


def ne(p, v, pas, rest=''):
    return f"{'Je' if p == 'je' else p.capitalize()} " + (bold("n'") + v if el(v) else bold('ne') + ' ' + v) + f' {bold(pas)}' + (' ' + rest if rest else '')


er = lambda s: ([s + e for e in ('e', 'es', 'e', 'ons', 'ent')], s + 'er', s + 'é')
# km, formes, infinitif, participe, suite, suite négative, personne, étiquettes : s savoir-faire, t action finie, h habitude, c corvée, x expérience, m mouvement
A = [('មើលទូរទស្សន៍', *er('regard'), 'la télé', None, 'il', 'h'), ('ស្ដាប់ចម្រៀង', *er('écout'), 'des chansons', 'de chansons', 'je', 'h'),
     ('ធ្វើការ', *er('travaill'), '', None, 'ils', 'hc'), ('ធ្វើម្ហូប', *er('cuisin'), '', None, 'nous', 'hsc'), ('លេងបាល់', *er('jou'), 'au foot', None, 'il', 'hsx'),
     ('រៀនភាសាខ្មែរ', 'apprends apprends apprend apprenons apprennent'.split(), 'apprendre', 'appris', 'le khmer', None, 'je', 'h'),
     ('អានសៀវភៅ', 'lis lis lit lisons lisent'.split(), 'lire', 'lu', 'un livre', 'de livre', 'il', 'h'), ('គេង', 'dors dors dort dormons dorment'.split(), 'dormir', 'dormi', '', None, 'ils', ''),
     ('ទៅផ្សារ', V['aller'], 'aller', 'allé', 'au marché', None, 'nous', 'mthc'), ('ងូតទឹក', 'prends prends prend prenons prennent'.split(), 'prendre', 'pris', 'une douche', 'de douche', 'je', 't'),
     ('បោកខោអាវ', *er('lav'), 'le linge', None, 'il', 'tc'), ('លាងចាន', *er('lav'), 'la vaisselle', None, 'je', 'tc'),
     ('បើកឡាន', 'conduis conduis conduit conduisons conduisent'.split(), 'conduire', 'conduit', '', None, 'il', 'sx'), ('ជិះកង់', 'fais fais fait faisons font'.split(), 'faire', 'fait', 'du vélo', 'de vélo', 'ils', 'shx'),
     ('ហែលទឹក', 'nage nages nage nageons nagent'.split(), 'nager', 'nagé', '', None, 'je', 'shx'), ('ច្រៀង', *er('chant'), '', None, 'nous', 'shx'), ('រាំ', *er('dans'), '', None, 'ils', 'shx'),
     ('និយាយភាសាខ្មែរ', *er('parl'), 'khmer', None, 'tu', 'sh'), ('ជួសជុលកង់', *er('répar'), 'le vélo', None, 'je', 'st'),
     ('ទិញបន្លែ', 'achète achètes achète achetons achètent'.split(), 'acheter', 'acheté', 'des légumes', 'de légumes', 'il', 'tc'),
     ('ជួបមិត្តភក្ដិ', 'vois vois voit voyons voient'.split(), 'voir', 'vu', 'des amis', "d'amis", 'nous', 'th'), ('ជិះម៉ូតូ', 'fais fais fait faisons font'.split(), 'faire', 'fait', 'de la moto', 'de moto', 'tu', 'shx'),
     ('ទៅមន្ទីរពេទ្យ', V['aller'], 'aller', 'allé', "à l'hôpital", None, 'ils', 'mcx'), ('ទៅលេងសមុទ្រ', V['aller'], 'aller', 'allé', 'à la mer', None, 'je', 'mxh'),
     ('ញ៉ាំបាយ', 'mange manges mange mangeons mangent'.split(), 'manger', 'mangé', '', None, 'tu', 't'), ('ផឹកកាហ្វេ', 'bois bois boit buvons boivent'.split(), 'boire', 'bu', 'du café', 'de café', 'ils', 'h'),
     ('ជក់បារី', *er('fum'), '', None, 'il', 'hx'), ('សរសេរសំបុត្រ', 'écris écris écrit écrivons écrivent'.split(), 'écrire', 'écrit', 'une lettre', 'de lettre', 'je', 'tx'),
     ('សម្អាតផ្ទះ', 'nettoie nettoies nettoie nettoyons nettoient'.split(), 'nettoyer', 'nettoyé', 'la maison', None, 'nous', 'tc'), ('ស្រោចទឹកផ្កា', *er('arros'), 'les fleurs', None, 'il', 'tc'),
     ('ដាំបន្លែ', *er('plant'), 'des légumes', 'de légumes', 'ils', 'sx'), ('ថតរូប', 'prends prends prend prenons prennent'.split(), 'prendre', 'pris', 'des photos', 'de photos', 'nous', 'sh')]
IMP = {'ធ្វើការ': 'travaille', 'គេង': 'dors', 'លាងចាន': 'lave|la vaisselle', 'ជួសជុលកង់': 'répare|le vélo', 'ទៅផ្សារ': 'va|au marché', 'មើលទូរទស្សន៍': 'regarde|la télé', 'ផឹកកាហ្វេ': 'bois|de café', 'ថតរូប': 'prends|de photos',
       'ជិះម៉ូតូ': 'fais|de moto'}


def action(km, F, inf, pp, tail, neg, p, tag, only=None):
    s, i = PER[p]; f = F[i]; neg = tail if neg is None else neg; w = [s, km]
    J = lambda *x: ' '.join(y for y in x if y)
    e = 'e' if inf == 'aller' else 'a'; pp2 = pp + ('s' if e == 'e' and i > 2 else ''); aux = AUX[e][i]; I = J(inf, tail)
    frm = J(subj(p, f), tail) + '.'
    def g(band, to, add):
        if only is None or add[0][0] in only:
            put(band, w, frm, to, add, 'action')
    if 'm' not in tag:
        g(1, f"{subj(p, V['etre'][i])} {bold('en train ' + ('d' + chr(39) if el(inf) else 'de'))}{'' if el(inf) else ' '}{I}.", [['កំពុង', 1]])
    g(1, ne(p, f, 'pas', neg) + '.', [['មិន', 1], ['ទេ', 2]])
    g(1, sb(p, V['vouloir'][i], I) + '.', [['ចង់', 1]])
    g(1, sb(p, V['aller'][i], I) + '.', [['នឹង', 1]])
    if 's' in tag:
        g(1, sb(p, V['savoir'][i], I) + '.', [['ចេះ', 1]])
    if 'h' in tag and km not in ('ជក់បារី',):
        g(1, sb(p, V['aimer'][i], I) + '.', [['ចូលចិត្ត', 1]])
        g(2, J(subj(p, f), tail, bold('tous les jours')) + '.', [['រាល់ថ្ងៃ', 2, [0]]])
    g(1, J(subj(p, f), tail, bold('aussi')) + '.', [['ដែរ', 2]])
    if p in ('tu', 'il'):
        g(1, J(subj(p, f), tail) + ', ' + bold("n'est-ce pas") + ' ?', [['មែនទេ', 2]])
    if 't' in tag:
        g(2, J(subj(p, aux), bold('déjà'), pp2, tail) + '.', [['ហើយ', 2]])
        g(2, sb(p, V['venir'][i], bold('de') + ' ' + I if not el(inf) else bold("d'") + I) + '.', [['ទើបតែ', 1]])
        g(2, ne(p, aux, 'pas encore', J(pp2, neg)) + '.', [['មិនទាន់', 1], ['ទេ', 2]])
        if p == 'tu':
            g(2, f"Est-ce que tu {aux} {bold('déjà')} {J(pp2, tail)} ?", [['ហើយឬនៅ', 2]])
    if 'x' in tag:
        g(2, J(subj(p, V['avoir'][i]), bold("déjà eu l'occasion"), de(I)) + '.', [['ធ្លាប់', 1]])
        g(3, ne(p, aux, 'jamais', J(pp2, neg)) + '.', [['មិនធ្លាប់', 1], ['ទេ', 2]])
    g(2, sb(p, V['devoir'][i], I) + '.', [['ត្រូវ', 1]])
    if km not in ('គេង', 'ងូតទឹក'):
        g(2, sb(p, V['pouvoir'][i], I) + '.', [['អាច', 1], ['បាន', 2]])
    if 'c' in tag:
        g(3, ne(p, V['avoir'][i], 'pas besoin', de(I)) + '.', [['មិនបាច់', 1], ['ទេ', 2]])
    if 'h' in tag:
        g(3, ne(p, f, 'plus', neg) + '.', [['លែង', 1], ['ហើយ', 2]])
        g(3, J(subj(p, f), bold('toujours'), tail) + '.', [['តែងតែ', 1]])
    if p in ('il', 'ils'):
        g(3, J(subj(p, f), bold('peut-être'), tail) + '.', [['ប្រហែលជា', 1, [0]]])
    if p in ('je', 'il') and km not in ('លេងបាល់', 'ងូតទឹក', 'ជួបមិត្តភក្ដិ'):
        g(2, J(subj(p, f), tail, bold('tout seul')) + '.', [['ម្នាក់ឯង', 2]])
    if p in ('nous', 'ils') and km not in ('គេង',):
        g(2, J(subj(p, f), tail, bold('ensemble')) + '.', [['ជាមួយគ្នា', 2]])
    if km in ('ទៅផ្សារ', 'ទៅលេងសមុទ្រ', 'សរសេរសំបុត្រ', 'ថតរូប', 'មើលទូរទស្សន៍', 'ច្រៀង', 'រាំ', 'ជួបមិត្តភក្ដិ'):
        g(3, J(subj(p, f), tail, bold('encore une fois')) + '.', [['ម្ដងទៀត', 2]])
    if p == 'tu' and km in IMP:
        v, t = (IMP[km] + '|').split('|')[:2]
        g(2, f"{bold('Ne')} {v} {bold('pas')}{' ' + t if t else ''} !", [['កុំ', 1]])


for a in A:
    action(*a)
for km in ('ធ្វើការ', 'គេង', 'លាងចាន', 'ជួសជុលកង់', 'ទៅផ្សារ', 'មើលទូរទស្សន៍', 'ផឹកកាហ្វេ', 'ថតរូប'):   # la même action, dite à quelqu'un
    a = next(x for x in A if x[0] == km)
    action(*a[:6], 'tu', a[7], {'កុំ', 'ត្រូវ', 'មិនបាច់', 'អាច', 'មិន', 'ហើយឬនៅ', 'មែនទេ'})
# Deux verbes : on nie le premier
for km, md, mv, band in (('ចង់', 'vouloir', 1, 2), ('ចេះ', 'savoir', 1, 2), ('ត្រូវ', 'devoir', 1, 3)):
    for a in A:
        if (km == 'ចេះ' and 's' not in a[7]) or (km == 'ចង់' and a[0] in ('ជួសជុលកង់', 'រាំ')) or (km == 'ត្រូវ' and 'c' not in a[7]):
            continue
        s, i = PER[a[6]]; I = (a[2] + ' ' + a[4]).strip(); v = V[md][i]
        put(band, [s, km, a[0]], f'{subj(a[6], v)} {I}.', (ne(a[6], v, 'pas', I) + '.'), [['មិន', 1], ['ទេ', 3]], 'modal') if km != 'ត្រូវ' else None
        if km == 'ចង់':
            put(3, [s, km, a[0]], f'{subj(a[6], v)} {I}.', ne(a[6], v, 'plus', I) + '.', [['លែង', 1], ['ហើយ', 3]], 'modal')

# ---------- 3. Nom + adjectif ----------
ADJ = {'ធំ': 'grand grande', 'តូច': 'petit petite', 'ស្អាត': 'beau belle', 'ថ្លៃ': 'cher chère', 'ខ្ពស់': 'haut haute', 'ហឹរ': 'épicé épicée', 'ផ្អែម': 'sucré sucrée', 'ប្រៃ': 'salé salée', 'ក្ដៅ': 'chaud chaude',
       'ត្រជាក់': 'froid froide', 'វែង': 'long longue', 'ធ្ងន់': 'lourd lourde', 'ពិបាក': 'difficile difficile', 'ចាស់': 'vieux vieille', 'ស្ងាត់': 'calme calme', 'កខ្វក់': 'sale sale', 'លឿន': 'rapide rapide'}
for n, fr, g, L in (('ផ្ទះ', 'maison', 'f', 'ធំ ចាស់'), ('អាវ', 'chemise', 'f', 'ថ្លៃ តូច'), ('ឡាន', 'voiture', 'f', 'លឿន ថ្លៃ'), ('ភ្នំ', 'montagne', 'f', 'ខ្ពស់'), ('ម្ហូប', 'plat', 'm', 'ហឹរ ប្រៃ'),
                    ('បន្ទប់', 'chambre', 'f', 'ស្ងាត់ តូច'), ('ផ្លូវ', 'route', 'f', 'វែង កខ្វក់'), ('កាបូប', 'sac', 'm', 'ធ្ងន់ ស្អាត'), ('ឆ្កែ', 'chien', 'm', 'ធំ'), ('ផ្កា', 'fleur', 'f', 'ស្អាត'),
                    ('ស្វាយ', 'mangue', 'f', 'ផ្អែម'), ('ភាសា', 'langue', 'f', 'ពិបាក'), ('ទឹក', 'eau', 'f', 'ត្រជាក់ ក្ដៅ'), ('ទូរស័ព្ទ', 'téléphone', 'm', 'ថ្លៃ ចាស់')):
    for k in L.split():
        a = ADJ[k].split()[g == 'f']; S = ('Cette ' if g == 'f' else 'Ce ') + fr; w = [n + 'នេះ', k]; f = f'{S} est {a}.'
        P = lambda band, to, add: put(band, w, f, to, add, 'adjectif')
        P(1, f"{S} est {bold('très')} {a}.", [['ណាស់', 2]])
        P(1, f"{S} {bold('n' + chr(39))}est {bold('pas')} {a}.", [['មិន', 1], ['ទេ', 2]])
        P(1, f"{S} est {a} {bold('aussi')}.", [['ដែរ', 2]])
        if k != 'ស្អាត':
            P(1, f"{S} est {bold('trop')} {a}.", [['ពេក', 2]])
            P(2, f"{S} est {bold('un peu')} {a}.", [['បន្តិច', 2]])
        P(2, f"{S} {bold('n' + chr(39))}est {bold('pas très')} {a}.", [['មិនសូវ', 1], ['ទេ', 2]])
        P(2, f"{S} est {bold('plus')} {a} {bold('qu' + chr(39) + 'avant')}.", [['ជាងមុន', 2]])
        P(3, f"{S} est {bold(('la' if g == 'f' else 'le') + ' plus')} {a} {bold('de ' + ('toutes' if g == 'f' else 'tous'))}.", [['ជាងគេ', 2]])
        if k not in ('វែង', 'ហឹរ', 'ប្រៃ', 'លឿន', 'ពិបាក', 'ផ្អែម', 'ធ្ងន់', 'ខ្ពស់'):
            P(3, f"{S} devient {bold('de plus en plus')} {a}.", [['កាន់តែ', 1]])

# ---------- 4. Comparer ----------
for a, k, b, fa, ad, fb in (('ឡាន', 'ថ្លៃ', 'ម៉ូតូ', 'La voiture', 'chère', 'la moto'), ('សៀមរាប', 'ស្ងាត់', 'ភ្នំពេញ', 'Siem Reap', 'calme', 'Phnom Penh'), ('ស្វាយ', 'ផ្អែម', 'ក្រូច', 'La mangue', 'sucrée', "l'orange"),
                            ('ខែមេសា', 'ក្ដៅ', 'ខែធ្នូ', 'Avril', 'chaud', 'décembre'), ('ភាសាខ្មែរ', 'ពិបាក', 'ភាសាអង់គ្លេស', 'Le khmer', 'difficile', "l'anglais"), ('បងស្រី', 'ខ្ពស់', 'ប្អូនស្រី', 'La grande sœur', 'grande', 'la petite sœur'),
                            ('ផ្ទះខ្ញុំ', 'ធំ', 'ផ្ទះគាត់', 'Ma maison', 'grande', 'la sienne'), ('ម៉ូតូ', 'លឿន', 'កង់', 'La moto', 'rapide', 'le vélo')):
    w = [a, k, b]; f = f'{fa}, {ad}, {fb}.'; q = "qu'" if el(fb) and fb[0] != 'h' else 'que '
    T = {'p': f"{fa} est {bold('plus')} {ad} {bold(q.strip())}{'' if q[-1] == chr(39) else ' '}{fb}."}
    T['a'] = T['p'].replace('plus', 'aussi'); T['n'] = f"{fa} {bold('n' + chr(39))}est {bold('pas aussi')} {ad} {bold(q.strip())}{'' if q[-1] == chr(39) else ' '}{fb}."; T['m'] = T['p'].replace('plus', 'trop').replace(bold(q.strip()), 'pour')
    put(2, w, f, T['p'], [['ជាង', 2]], 'comparer', [T['a'], T['n'], T['p'].replace('plus', 'moins')])
    put(3, w, f, T['a'], [['ដូច', 2]], 'comparer', [T['p'], T['n'], T['p'].replace('plus', 'moins')])
    put(3, w, f, T['n'], [['មិន', 1], ['ដូច', 2], ['ទេ', 3]], 'comparer', [T['p'], T['a'], f"{fa} {bold('n' + chr(39))}est {bold('jamais')} {ad}."])

# ---------- 5. Relier deux idées ----------
cap = lambda s: s[0].upper() + s[1:]
si = lambda a: "s'" + a if a.startswith('il ') else 'si ' + a
que = lambda c, a: c[:-1] + "'" + a if el(a) else c + ' ' + a
for A_, s, vp, fa, fb, ok in (
        ('ភ្លៀង', 'ខ្ញុំ', 'នៅផ្ទះ', 'il pleut', 'je reste à la maison', 'បើ ពេល ដូច្នេះ រាល់ពេល'), ('ភ្លៀង', 'គាត់', 'ទៅធ្វើការ', 'il pleut', 'il va travailler', 'ប៉ុន្តែ ទោះបី'),
        ('ខ្ញុំឈឺ', 'ខ្ញុំ', 'ទៅរកគ្រូពេទ្យ', 'je suis malade', 'je vais chez le médecin', 'បើ ពេល ដូច្នេះ រាល់ពេល'), ('គាត់ហត់', 'គាត់', 'ធ្វើការទៀត', 'il est fatigué', 'il continue à travailler', 'ប៉ុន្តែ ទោះបី'),
        ('ខ្ញុំមានលុយ', 'ខ្ញុំ', 'ទៅលេងសមុទ្រ', "j'ai de l'argent", 'je vais à la mer', 'បើ ពេល ដូច្នេះ រាល់ពេល'), ('ខ្ញុំគ្មានលុយ', 'ខ្ញុំ', 'សប្បាយចិត្ត', "je n'ai pas d'argent", 'je suis content', 'ប៉ុន្តែ ទោះបី'),
        ('អាកាសធាតុក្ដៅ', 'យើង', 'ហែលទឹក', 'il fait chaud', 'nous nageons', 'បើ ពេល ដូច្នេះ រាល់ពេល'), ('ម្ហូបហឹរ', 'គាត់', 'ញ៉ាំអស់', 'le plat est épicé', 'il mange tout', 'ប៉ុន្តែ ទោះបី'),
        ('ឡានខូច', 'យើង', 'ជិះកង់', 'la voiture est en panne', 'nous prenons le vélo', 'បើ ពេល ដូច្នេះ'), ('ខ្ញុំឃ្លាន', 'ខ្ញុំ', 'ធ្វើម្ហូប', "j'ai faim", 'je cuisine', 'បើ ពេល ដូច្នេះ រាល់ពេល'),
        ('ផ្ទះតូច', 'យើង', 'រស់នៅសប្បាយ', 'la maison est petite', 'nous vivons heureux', 'ប៉ុន្តែ ទោះបី'), ('ភាសាខ្មែរពិបាក', 'ខ្ញុំ', 'រៀនរាល់ថ្ងៃ', 'le khmer est difficile', "j'étudie tous les jours", 'ប៉ុន្តែ ទោះបី'),
        ('ផ្លូវស្ទះ', 'គាត់', 'ជិះម៉ូតូ', 'la route est bouchée', 'il prend la moto', 'បើ ពេល ដូច្នេះ រាល់ពេល')):
    B = bold
    T = {'បើ': f"{B(si('X')[:2] if not fa.startswith('il ') else 's' + chr(39))}{'' if fa.startswith('il ') else ' '}{fa}, {fb}.", 'ពេល': f"{B('quand')} {fa}, {fb}.", 'ដូច្នេះ': f"{fa}, {B('donc')} {fb}.", 'ប៉ុន្តែ': f"{fa}, {B('mais')} {fb}.",
         'រាល់ពេល': f"{B(que('chaque fois que', 'X')[:-2] if not el(fa) else 'chaque fois qu' + chr(39))}{'' if el(fa) else ' '}{fa}, {fb}.", 'ទោះបី': f"{B('même s' + chr(39) if fa.startswith('il ') else 'même si')}{'' if fa.startswith('il ') else ' '}{fa}, {fb} {B('quand même')}."}
    T = {k: (v[:3] + v[3].upper() + v[4:] if v.startswith('<b>') else cap(v)) for k, v in T.items()}
    for k in ok.split():
        add = [['ទោះបី', 0], ['ក៏', 2]] if k == 'ទោះបី' else [[k, 1 if k in ('ដូច្នេះ', 'ប៉ុន្តែ') else 0]]
        lure = [T[x] for x in ('ទោះបី', 'ដូច្នេះ', 'បើ', 'ប៉ុន្តែ', 'ពេល') if x != k and not ({x, k} <= {'ទោះបី', 'ប៉ុន្តែ'})][:3]
        put({'បើ': 3, 'ពេល': 3, 'ប៉ុន្តែ': 2, 'ដូច្នេះ': 4}.get(k, 4), [A_, s, vp], f'{cap(fa)}. {cap(fb)}.', T[k], add, 'lien', lure)
for a, b, fa, fb in (('ខ្ញុំនៅផ្ទះ', 'ភ្លៀង', 'je reste à la maison', 'il pleut'), ('ខ្ញុំទៅរកគ្រូពេទ្យ', 'ខ្ញុំឈឺ', 'je vais chez le médecin', 'je suis malade'), ('គាត់សប្បាយចិត្ត', 'គាត់មានការងារថ្មី', 'il est content', 'il a un nouveau travail'),
                     ('យើងជិះកង់', 'ឡានខូច', 'nous prenons le vélo', 'la voiture est en panne'), ('ខ្ញុំញ៉ាំអស់', 'ម្ហូបឆ្ងាញ់', 'je mange tout', 'le plat est bon'), ('គាត់មិនមកទេ', 'គាត់រវល់', 'il ne vient pas', 'il est occupé')):
    put(3, [a, b], f'{cap(fa)}. {cap(fb)}.', f"{cap(fa)} {bold('parce qu' + chr(39) if el(fb) else 'parce que')}{'' if el(fb) else ' '}{fb}.", [['ព្រោះ', 1]], 'lien',
        [f"{cap(fa)}, {bold('mais')} {fb}.", f"{cap(fa)}, {bold('donc')} {fb}.", f"{cap(fa)} {bold('même s' + chr(39) if fb.startswith('il ') else 'même si')}{'' if fb.startswith('il ') else ' '}{fb}."])
for a, b, fa, fb in (('ខ្ញុំសន្សំលុយ', 'ទិញផ្ទះ', "J'économise", 'acheter une maison'), ('គាត់រត់រាល់ថ្ងៃ', 'មានសុខភាពល្អ', 'Il court tous les jours', 'être en bonne santé'), ('យើងទៅសៀមរាប', 'មើលអង្គរវត្ត', 'Nous allons à Siem Reap', 'voir Angkor Vat'),
                     ('ខ្ញុំរៀន', 'ប្រឡងជាប់', "J'étudie", "réussir l'examen"), ('គាត់ទៅផ្សារ', 'ទិញត្រី', 'Il va au marché', 'acheter du poisson'), ('ខ្ញុំក្រោកពីព្រលឹម', 'ស្រោចទឹកផ្កា', 'Je me lève à l\'aube', 'arroser les fleurs')):
    put(3, [a, b], f'{fa}, {fb}.', f"{fa} {bold('pour')} {fb}.", [['ដើម្បី', 1]], 'lien', [f"{fa} {bold('sans')} {fb}.", f"{fa} {bold('au lieu ' + ('d' + chr(39) if el(fb) else 'de'))}{'' if el(fb) else ' '}{fb}.", f"{fa} {bold('avant ' + ('d' + chr(39) if el(fb) else 'de'))}{'' if el(fb) else ' '}{fb}."])
for a, b, fa, fb in (('ខ្ញុំគិត', 'គាត់និយាយត្រូវ', 'je pense', 'il a raison'), ('ខ្ញុំដឹង', 'គាត់មក', 'je sais', 'il vient'), ('គាត់ប្រាប់', 'គាត់រវល់', 'il dit', 'il est occupé'), ('ខ្ញុំជឿ', 'បងធ្វើបាន', 'je crois', 'tu peux le faire'), ('គាត់ដឹង', 'ខ្ញុំឈឺ', 'il sait', 'je suis malade')):
    put(2, [a, b], f'{cap(fa)}. {cap(fb)}.', f"{cap(fa)} {bold('qu' + chr(39) if el(fb) else 'que')}{'' if el(fb) else ' '}{fb}.", [['ថា', 1]], 'lien', [f"{cap(fa)}, {bold('donc')} {fb}.", f"{cap(fa)} {bold('quand')} {fb}.", f"{cap(fa)}, {bold('mais')} {fb}."])

# ---------- 6. Demander, interdire, proposer ----------
for w, f, po, no, let in (('អង្គុយ', "S'asseoir.", 'Asseyez-vous', "t'assieds", 'Asseyons-nous'), ('បិទទ្វារ', 'Fermer la porte.', 'Fermez la porte', 'ferme|la porte', None), ('រង់ចាំនៅទីនេះ', 'Attendre ici.', 'Attendez ici', 'attends|ici', None),
                          ('ចូលមកក្នុង', 'Entrer.', 'Entrez', 'entre|', None), ('ជួយគាត់', "L'aider.", 'Aidez-le', "l'aide|", 'Aidons-le'), ('បើកបង្អួច', 'Ouvrir la fenêtre.', 'Ouvrez la fenêtre', 'ouvre|la fenêtre', None), ('ទៅលេងសួនច្បារ', 'Aller au jardin.', 'Allez au jardin', 'va|au jardin', 'Allons au jardin')):
    v, t = (no + '|').split('|')[:2]; a = f"{po}, {bold(chr(115) + chr(39) + 'il vous plaît')}."; b = (bold("N'") if el(v) else bold('Ne') + ' ') + f"{v} {bold('pas')}{' ' + t if t else ''} !"; c = f"On {bold('va')} {f[0].lower() + f[1:]}"
    q = f"On {bold('aime')} {f[0].lower() + f[1:]}"
    put(1, [w], f, a, [['សូម', 0]], 'ordre', [b, c, q]); put(2, [w], f, b, [['កុំ', 0]], 'ordre', [a, c, q])
    if let:
        put(2, [w], f, bold(let) + ' !', [['តោះ', 0]], 'ordre', [a, b, c])
for w, inf in (('ជក់បារីនៅទីនេះ', 'fumer ici'), ('ចតឡាននៅទីនេះ', 'se garer ici'), ('ថតរូបក្នុងប្រាសាទ', 'prendre des photos dans le temple'), ('ហែលទឹកពេលយប់', 'nager la nuit')):
    f = cap(inf) + '.'; a = f"{bold('Interdit')} {de(inf)}."; b = f"{bold('Défense provisoire')} {de(inf)}."
    put(3, [w], f, a, [['ហាម', 0]], 'ordre', [f"{bold('Il faut')} {inf}.", f"On {bold('peut')} {inf}.", f"On {bold('aime')} {inf}."])

used = {a[0] for x in R for a in x['add']}
json.dump({'_note': "Généré par tools/gen_runes.py : ne pas modifier à la main, sauf les phrases sans « tpl ».", 'fam': FAM, 'rune': {k: v for k, v in GL.items() if k in used}, 'famof': {k: [x for x in v.split() if x in used] for k, v in FAMOF.items()}, 'runes': R},
          open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__':
    import collections
    print(len(R), 'phrases,', len(used), 'runes ·', dict(collections.Counter(x['band'] for x in R)), dict(collections.Counter(x['fam'] for x in R)))
    print(collections.Counter((x['band'], x['fam']) for x in R))
