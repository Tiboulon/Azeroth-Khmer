#!/usr/bin/env python3
"""Vérifie que chaque talent agit en combat : le même combat (même tirage, même sauvegarde) avec la spécialisation complète,
puis sans ce talent. ✗ = aucune différence. Normal pour les talents hors combat (champ de bataille, butin, XP, or) et pour
ceux qui attendent une situation absente du combat testé (dictée, arme à distance…).

    python3 tools/test_talents.py            # les 28 variantes (une vingtaine de minutes)
    python3 tools/test_talents.py rogue mage # seulement ces classes
Les talents de champ de bataille se vérifient avec : node tools/sim_bg_talents.mjs
"""
import asyncio, sys, json
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from testkit import browser, hero, SPECS, dismiss, TAL
SEED = """(() => { let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();"""
SNAP = "(()=>{const R=window.__azkR;if(!R)return null;return [R.i,R.hp,R.bossHP,Math.round(R.rage||0),Math.round(R.energy||0),R.charges||0,R.shield?1:0,R.combo||0].join(',')})()"
async def run(pg, start, talents):
    await pg.evaluate("async(t)=>{const G=await import('./js/game.js');const c=G.me();if(!window.__snap)window.__snap=JSON.stringify(c);for(const k of Object.keys(c))delete c[k];Object.assign(c,JSON.parse(window.__snap));c.talents=t;c.errors={};delete c.dhp;delete c.dflags;c.bag.potion=0;G.saveLocal();}", talents)
    await pg.evaluate("async(t)=>{const G=await import('./js/game.js');if(JSON.stringify(G.me().talents)!==JSON.stringify(t))throw new Error('talents perdus');}", talents)
    await pg.evaluate(SEED)
    await pg.evaluate(start); await pg.wait_for_timeout(250)
    await pg.click('.modal-bg [data-i="1"]'); await pg.wait_for_timeout(300)
    for _ in range(3):
        if await pg.query_selector('.modal-bg'): await pg.click('.modal-bg [data-i="0"]'); await pg.wait_for_timeout(250)
    trace = []
    for i in range(26):
        if not await pg.query_selector('#ex'): break
        if i == 1:
            for tb in await pg.query_selector_all('[data-tb]:not([disabled])'):
                try: await tb.click(timeout=600); await pg.wait_for_timeout(100)
                except Exception: pass
        ab = await pg.query_selector('[data-ab]:not([disabled])')
        if ab and i % 2 == 0:
            try: await ab.click(timeout=600); await pg.wait_for_timeout(100)
            except Exception: pass
        if not await pg.query_selector('#ex'): break
        trace.append(await pg.evaluate(SNAP))
        ok = 'false' if i in (4, 8, 13) else 'true'
        try: await pg.evaluate(f'window.__azkAnswer({ok})')
        except Exception: pass
        await pg.wait_for_timeout(650)
        await dismiss(pg, 2)
        nx = await pg.query_selector('[data-next]')
        if nx:
            try: await nx.click(timeout=600); await pg.wait_for_timeout(150)
            except Exception: pass
    await pg.wait_for_timeout(600)
    end = await pg.evaluate("document.querySelector('#app')?.innerText.replace(/\\s+/g,' ').slice(0,160)")
    return trace, end
async def one(b, cls, br, fk, out):
    pg, errs = await hero(b, cls, br, fk)
    full = await pg.evaluate("async()=>{const G=await import('./js/game.js');return G.talentsOf(G.me()).map(t=>[t.id,t.name,!!t.fx.oc])}")
    ids = [t[0] for t in full]
    for start in ["window.__azkBoss('a1-06', 1)", "window.__azkElite('a1-07')"]:
        base = await run(pg, start, ids)
        for tid, name, oc in full:
            alt = await run(pg, start, [x for x in ids if x != tid])
            key = f'{cls}/{br}/{fk}'
            out.setdefault(key, {}).setdefault(name, []).append(base[0] != alt[0])
    out[f'{cls}/{br}/{fk}']['_err'] = errs
    await pg.context.close()
async def main():
    specs = [s for s in SPECS if not sys.argv[1:] or s[0] in sys.argv[1:]]
    out = {}
    async with browser() as b:
        sem = asyncio.Semaphore(2)
        async def go(s):
            async with sem: await one(b, *s, out); print('fait', s, flush=True)
        await asyncio.gather(*[go(s) for s in specs])
    pass
    for k, v in out.items():
        print(k, '|', ' · '.join(f"{n}{'' if any(r) else ' ✗'}" for n, r in v.items() if n != '_err'), v['_err'] or '')
if __name__ == "__main__": asyncio.run(main())
