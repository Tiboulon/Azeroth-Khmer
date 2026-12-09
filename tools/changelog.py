"""Journal des mises à jour : une seule source, data/changelog.json.

À chaque mise en ligne :
  1. ajouter l'entrée de la nouvelle version EN TÊTE de data/changelog.json
     (v, date AAAA-MM-JJ, title, items) ;
  2. lancer  python tools/changelog.py

Le script régénère CHANGELOG.md et met la VERSION du service worker (sw.js)
au numéro de la nouvelle version, pour que les téléphones la récupèrent.
"""
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
        'septembre', 'octobre', 'novembre', 'décembre']


def fr(d):
    y, m, j = map(int, d.split('-'))
    return f"{1 if j == 1 else j}{'er' if j == 1 else ''} {MOIS[m - 1]} {y}"


def main():
    log = json.loads((ROOT / 'data/changelog.json').read_text(encoding='utf-8'))
    for e in log:
        assert {'v', 'date', 'title', 'items'} <= e.keys(), e
        date.fromisoformat(e['date'])
    out = ['# Journal des mises à jour', '',
           "Azeroth Khmer — apprendre le khmer (écriture, lecture, action) dans le monde de Warcraft.",
           "Source : `data/changelog.json` (affiché aussi dans l'app : Options → Nouveautés). "
           "Ce fichier est généré par `python tools/changelog.py`.", '']
    for e in log:
        out += [f"## {e['v']} — {e['title']}", f"*{fr(e['date'])}*", '']
        out += [f"- {x}" for x in e['items']] + ['']
    (ROOT / 'CHANGELOG.md').write_text('\n'.join(out), encoding='utf-8')

    v = log[0]['v']
    sw = ROOT / 'sw.js'
    s = sw.read_text(encoding='utf-8')
    s2 = re.sub(r"const VERSION = 'azk-[^']*';", f"const VERSION = 'azk-{v}';", s, count=1)
    if s2 != s:
        sw.write_text(s2, encoding='utf-8')
    print(f"CHANGELOG.md : {len(log)} versions · sw.js : azk-{v}")


if __name__ == '__main__':
    main()
