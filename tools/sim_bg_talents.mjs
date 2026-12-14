// Effet des talents de champ de bataille : taux de victoire d'une scène, avec et sans chaque talent
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname;   // node tools/sim_bg_talents.mjs (M=.8 C=paladin)
const G = await import(R + 'js/game.js'); const P = await import(R + 'js/pvp.js');
const j = p => JSON.parse(fs.readFileSync(R + p, 'utf8'));
Object.assign(G.D, { classes: j('data/wow/classes.json'), items: j('data/wow/items.json'), dungeons: j('data/wow/dungeons.json'), talents: j('data/wow/talents.json'), recruits: j('data/wow/recruits.json'), pvp: j('data/wow/pvp.json'), units: [] });
const xpFor = L => { let x = 0; for (let l = 1; l < L; l++) x += G.xpToNext(l); return x; };
const L = 25, N = 3000;
function team(cls) { const c = { cls, faction: 'A', xp: xpFor(L), eq: {}, stars: {}, kills: {}, bag: {}, talents: [], recruits: [] }; return c; }
function scene(c, tal, extra = {}) {
  const hero = P.heroUnit(c), mk = (n, r) => ({ id: n, name: n, role: r, side: 0, max: 95 + L * 11, hp: 95 + L * 11, atk: (6 + L * 1.45) * (r === 'heal' ? .55 : 1), crit: .2, res: 0 });
  const allies = [mk('a1', 'tank'), mk('a2', 'heal')], foes = (process.env.F || 'tank,dps,heal,dps').split(',').map((r, i) => ({ ...mk('f' + i, r), side: 1, atk: (6 + L * 1.45) * (r === 'heal' ? .55 : r === 'tank' ? .75 : 1) * +(process.env.M || 1) }));
  return P.fight({ hero, allies, foes, mods: { tal, scene: 0, ...extra }, action: 'auto' }).win;
}
const TALS = { bgSunder: 1, bgTaunt: 1, bgConsec: .05, bgBurn: .04, bgDragon: 1, bgNova: 1, bgWind: 1, bgResist: 4, bgWeak: .15, bgSacri: .3, bgMC: 1, bgPrayer: .15, bgAmbush: 1, bgCamo: 1 };
const c = team(process.env.C || 'paladin'); let base = 0; for (let i = 0; i < N; i++) base += scene(c, {});
console.log('sans talent', (base / N * 100).toFixed(1) + ' %');
for (const [k, v] of Object.entries(TALS)) { let w = 0; for (let i = 0; i < N; i++) w += scene(c, { [k]: v }); console.log(k.padEnd(10), ((w / N - base / N) * 100).toFixed(1).padStart(6), 'points'); }
