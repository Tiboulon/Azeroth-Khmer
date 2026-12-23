#!/usr/bin/env python3
"""Personnages de test « accès à tout » pour Azeroth Khmer (Playwright + Chrome).

Crée un héros d'une classe et d'une spécialisation données, puis débloque tout le contenu :
- unités A1 terminées (3 étoiles partout, élites et boss vaincus), XP du niveau de fin d'A1 ;
- 5 points de talent dépensés dans la branche et la bifurcation choisies ;
- écriture khmère apprise (alphabet complet), Bastion construit au maximum, matériaux et or ;
- 4 recrues (2 dans l'escouade), jetons de bataille, honneur, potions, élixir, pierre à aiguiser.

Utilisation dans un script :
    from testkit import browser, hero, SPECS
    async with browser() as b:
        pg, errs = await hero(b, 'mage', spec='fire', fork='a')      # spec/fork : voir SPECS
        await pg.evaluate("window.__azkBoss('a1-09', 1)")

En ligne de commande :
    python3 tools/testkit.py              # un héros par spécialisation (14) : état, et erreurs JS éventuelles
    python3 tools/testkit.py mage fire a  # un seul, avec une capture d'écran du Bastion

Le serveur local est lancé au besoin sur le port 8766. Crochets de test du jeu : __azkBoss(uid, i), __azkElite(uid),
__azkUnit(uid), __azkBG(id), __azkExam(force), __azkItem (question en cours), __azkAnswer(ok), __azkAudio (état du son).
"""
import asyncio, json, os, subprocess, sys, contextlib, urllib.request
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
URL = 'http://localhost:8766/'
TAL = json.load(open(os.path.join(ROOT, 'data/wow/talents.json')))
FAC = {k: v['classes'] for k, v in json.load(open(os.path.join(ROOT, 'data/wow/classes.json')))['factions'].items()}
RACES = json.load(open(os.path.join(ROOT, 'data/wow/classes.json')))['races']
# (classe, branche, bifurcation) pour chaque spécialisation
SPECS = [(cls, br['id'], fk['id']) for cls, tree in TAL['classes'].items() for br in tree for fk in br['forks']]

def serve():
    try: urllib.request.urlopen(URL, timeout=1); return
    except Exception: pass
    subprocess.Popen([sys.executable, '-m', 'http.server', '8766'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    import time
    for _ in range(30):
        try: urllib.request.urlopen(URL, timeout=1); return
        except Exception: time.sleep(.2)

@contextlib.asynccontextmanager
async def browser():
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        try: yield b
        finally: await b.close()

async def dismiss(pg, n=12):
    for _ in range(n):
        if not await pg.query_selector('.modal-bg'): return
        btn = await pg.query_selector('.modal-bg [data-i]:last-child') or await pg.query_selector('.modal-bg button')
        try: await btn.click(timeout=1500)
        except Exception: return
        await pg.wait_for_timeout(200)

GOD = """async ([spec, fork, upto]) => {
  const G = await import('./js/game.js'), S = await import('./js/script.js'), D = G.D, c = G.me();
  const units = upto ? D.units.slice(0, D.units.findIndex(u => u.id === upto) + 1) : D.units.filter(u => u.id.startsWith('a1'));
  units.forEach(u => {
    u.quests.forEach(q => c.stars[`${u.id}.${q.id}`] = 3);
    c.kills[`${u.id}.elite`] = 1;
    const did = G.dungeonOf(c, u); if (did) D.dungeons[did].bosses.forEach(b => c.kills[`${did}.${b.id}`] = 1);
  });
  c.dungeonsDone = units.filter(u => G.dungeonOf(c, u)).length;
  const L = Math.max(...units.map(u => u.levels[1])); let xp = 0; for (let l = 1; l < L; l++) xp += G.xpToNext(l); c.xp = xp;
  S.CHAPTERS.forEach(ch => S.lessonsOf(ch.id).forEach(l => c.script[l.id] = 3));
  D.bastion.buildings.forEach(b => c.bastion[b.id] = b.levels.length);
  c.mats = { wood: 999, stone: 999, iron: 999, scroll: 999 }; c.copper = 99999; c.profSeen = true;
  c.bag = { ...c.bag, potion: 5, elixir: 3, whet: 3 };
  c.pvp = { ...c.pvp, tokens: 3, honor: 99999 }; D.pvp.bgs.forEach(b => c.pvp.wins[b.id] = c.pvp.wins[b.id] || 1);
  if (!c.recruits?.length) { c.recruits = []; for (let i = 0; i < 4; i++) c.recruits.push(G.rollCandidate(c)); c.party = c.recruits.slice(0, 2).map(r => r.id); }
  if (spec) { const br = G.talentTree(c).find(b => b.id === spec), f = br.forks.find(x => x.id === fork) || br.forks[0]; c.talents = [...br.core, ...f.talents].map(t => t.id); }
  c.known = c.known || {}; (D.path || []).forEach(p => c.known[p.id] = 1);   // pas d'annonce de nouveauté pendant les tests
  G.saveLocal();
  return { lvl: G.levelOf(c.xp).level, pts: G.talentPts(c), talents: c.talents.length, ability: G.abilityOf(c).name, rank: G.rankOf(c) };
}"""

async def hero(b, cls, spec=None, fork='a', fac=None, upto=None, race=None, sex='m'):
    """Nouveau héros « accès à tout ». upto='a1-05' : s'arrête après cette unité. race/sex : peuple (sinon le premier qui convient)."""
    fac = fac or (RACES[race]['fac'] if race else 'H' if cls in FAC['H'] and cls not in FAC['A'] else 'A')
    race = race or next(r for r, R in RACES.items() if R['fac'] == fac and cls in R['classes'])
    pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_selector('[data-new]')
    await pg.evaluate("""async ([f, cls, race, sex]) => { const G = await import('./js/game.js'), c = G.newChar('Testeur', f, cls, race, sex); c.scriptSkip = true; c.arrived = 1; G.S.chars.push(c); G.S.cur = c.id; G.saveLocal(); }""", [fac, cls, race, sex])
    await pg.reload(); await pg.wait_for_selector('.tabs'); await dismiss(pg)
    st = await pg.evaluate(GOD, [spec, fork, upto])
    await pg.reload(); await pg.wait_for_selector('.tabs'); await dismiss(pg)
    pg.info = st
    return pg, errs

async def _main(args):
    async with browser() as b:
        todo = [tuple(args[:3]) + (('a',) if len(args) == 2 else ())] if args else [s for s in SPECS if s[2] == 'a']
        for cls, spec, fork in todo:
            pg, errs = await hero(b, cls, spec, fork)
            print(f'{cls:8} {spec:7} {fork}', pg.info, 'ERREURS' if errs else '', errs or '')
            if args:
                await pg.click('[data-tab="bastion"]'); await pg.wait_for_timeout(400)
                await pg.screenshot(path='/tmp/testkit.png'); print('capture : /tmp/testkit.png')
            await pg.context.close()

if __name__ == '__main__':
    asyncio.run(_main(sys.argv[1:]))
