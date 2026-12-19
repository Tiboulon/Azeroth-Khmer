// Simulation des combats (élites, donjons) : node tools/sim_combats.mjs paladin   (P=.8,.9 N=3000 pour changer la précision et le nombre de parties)
// Simulation Monte-Carlo des combats d'élite et de donjon, avec les formules du jeu (js/game.js)
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname;
const G = await import(R + 'js/game.js');
const j = p => JSON.parse(fs.readFileSync(R + p, 'utf8'));
Object.assign(G.D, { classes: j('data/wow/classes.json'), items: j('data/wow/items.json'), dungeons: j('data/wow/dungeons.json'), talents: j('data/wow/talents.json'), prof: j('data/wow/professions.json'), units: [] });
for (let i = 0; i <= 10; i++) { const u = j(`data/units/a1-${String(i).padStart(2, '0')}.json`); G.D.units.push(u); G.D.unitById[u.id] = u; }
const E = process.env, SL = +(E.SLOPE || .13), HA = +(E.HA || .05), HB = +(E.HB || .06), ET = +(E.ETIER || 1.15), EV = +(E.EEV || 3), GQ = +(E.GQ || 1);
if (E.CD) { G.STAT_FX.crit = m => m / +E.CD; G.STAT_FX.critMax = +(E.CM || .3); }
if (E.RG) G.STAT_FX.regen = spi => Math.round(spi * +E.RG);
const CRITA = +(E.CRITA ?? 1 / 6), CRITP = +(E.CRITP ?? .4), CRITU = +(E.CRITU ?? 1.25);   // assaut critique : fréquence, part des dégâts une fois paré, force s'il n'est pas paré
const PARRY = !!+(E.PARRY ?? 1), AK = +(E.AK || 2), DK = +(E.DK || .88), ERR = 23, dmgK0 = (lvl, tier) => (1 + .1 * Math.max(0, lvl - 1) + (SL - .1) * Math.max(0, lvl - 12)) * tier * DK;
const xpFor = L => { let x = 0; for (let l = 1; l < L; l++) x += G.xpToNext(l); return x; };

// Personnage type au moment de l'unité ui : niveau de fin d'unité, meilleur butin des donjons précédents
function hero(ui, cls, path, gearQ) {
  const u = G.D.units[ui], c = { cls, faction: 'A', xp: xpFor(u.levels[1] - 1), eq: {}, stars: {}, kills: {}, bag: {}, talents: [], exam: {} };
  if (E.DISH) c.prof = { cooking: { active: { id: E.DISH, left: 3 } } };   // plat de Cuisine (DISH=amok…)
  // unités précédentes terminées (points de talent)
  for (let k = 1; k < ui; k++) { const v = G.D.units[k]; v.quests.forEach(q => c.stars[`${v.id}.${q.id}`] = 3); c.kills[`${v.id}.elite`] = 1; const d = G.dungeonOf(c, v); if (d) G.D.dungeons[d].bosses.forEach(b => c.kills[`${d}.${b.id}`] = 1); }
  // équipement : meilleur objet par emplacement parmi les butins des donjons des unités précédentes
  const pool = [];
  for (let k = 1; k < ui; k++) { const d = G.dungeonOf(c, G.D.units[k]); if (d) G.D.dungeons[d].bosses.forEach(b => (b.loot || []).forEach(x => pool.push(typeof x === 'string' ? x : x.A || x))); }
  const by = {}; pool.forEach(k => { const it = G.item(k); if (!it) return; if (!by[it.slot] || G.ilvl(k) > G.ilvl(by[it.slot])) by[it.slot] = k; });
  Object.entries(by).forEach(([s, k], i) => { if (gearQ >= 1 || i % 2 === 0) c.eq[s] = k; });   // gearQ 0.5 : la moitié des emplacements
  if (path) { const tree = G.talentTree(c), b = tree.find(x => x.id === path[0]), f = b.forks.find(x => x.id === path[1]); const order = [...b.core, ...f.talents].map(t => t.id); const pts = G.talentPts(c); c.talents = order.slice(0, pts); }
  return c;
}

// Un combat : renvoie { win, hp }
function fight(c, { lvl, tier, n, elite, hp0, hard }, p, fast, potions, st) {
  const TL = G.talentFx(c), ab = G.abilityOf(c), K = dmgK0(lvl, tier) * (hard ? (1 + HA * G.combatTalentPts(c) + (G.talentBranch(c) ? HB : 0)) : 1);
  const max = G.maxHP(c), crit = G.critChance(c), dodge = G.dodgeChance(c), regen = G.regenPV(c);
  let hp = Math.min(max, hp0 ?? max), boss = n + (hard ? Math.floor(G.combatTalentPts(c) / 2) : 0), errs = 0, okN = 0, atk = 0, fastRun = true;
  const WR = .35, LS = .3, QK = .35;   // part d'exercices à écrire, d'écoute, de réponses en moins de 3 s
  let lastOk = true, assN = 0, mad = 0, madReady = false, poisonT = 0, iceB = TL.iceBarrier ? 1 : 0, skipA = !!TL.prahok, inv = 0, judge = 0, demon = 0, wall = false, used = {};
  if (TL.totems) TL.dmgIn = (TL.dmgIn || 0) + .06 * (1 + (TL.totemK || 0)) * Math.min(2, TL.totems);
  let shield = TL.shieldStart ? 1 : 0, ign = !!TL.ignoreErr && !(TL.ignoreErr === 'dungeon' && st.ignUsed), heal25 = !!TL.heal25, cheat = !!TL.cheatDeath, opener = TL.opener || 0;
  let charges = (ab.charges || 0) + (ab.charges ? TL.extraCharge : 0), rage = TL.rage || 0, energy = TL.energy || 0, elimNext = 0, tElim = TL.elim || 0, skip = false, revived = false, pot = potions;
  const hurt = (d, soft, asl) => { if (inv > 0) return 'x'; if (asl && wall) return 'x'; if (shield && !soft) { shield--; if (TL.avenger) boss--; return 'x'; } if (Math.random() < dodge) return 'x'; hp -= Math.round(d * K * (1 - Math.min(.5, TL.dmgIn)) * (asl ? 1 - (TL.assaultIn || 0) : 1) * (demon > 0 && !soft ? 2 : 1)); };
  const ev = tier > 1 ? 3 : EV;
  let guard = 0;
  while (boss > 0 && guard++ < 200) {
    // pouvoirs : utilisés au bon moment (comme un joueur attentif)
    if (ab.kind === 'charges' && charges > 0) {
      if (ab.id === 'layhands' && !shield) { charges--; shield += ab.shield || 1; }
      else if (ab.id === 'flashheal' && hp < max * .5) { charges--; hp = Math.min(max, hp + Math.round(max * (ab.heal || .35))); }
      else if ((ab.id === 'imp' || ab.id === 'polymorph') && !elimNext) { charges--; elimNext = 1; if (ab.shield) shield += ab.shield; }
      else if (ab.id === 'spell' && (ab.dmg || hp < max * .5)) { charges--; boss -= ab.dmg || 0; if (ab.heal) hp = Math.min(max, hp + Math.round(max * ab.heal)); if (ab.stun) skip = true; if (ab.elim) elimNext = 1; }
    }
    if (ab.kind === 'rage' && rage >= (ab.cost || 100)) { rage -= ab.cost || 100; if (ab.id === 'spell') boss -= ab.dmg; else { elimNext = 1; if (ab.shield) shield += ab.shield; } }
    if (ab.kind === 'energy' && energy >= (ab.cost || 60)) { energy -= ab.cost || 60; if (ab.id === 'spell') { boss -= ab.dmg; if (ab.stun) skip = true; if (ab.elim) elimNext = 1; } else boss -= 3; }
    if (tElim > 0 && !elimNext) { tElim--; elimNext = 1; }
    // boutons de talents : utilisés tôt (dégâts) ou au besoin (défense)
    if (TL.judgeBtn && !used.j) { used.j = 1; judge = 3; }
    if (TL.demonBtn && !used.d) { used.d = 1; demon = 4; }
    if (TL.infuseBtn && !used.i) { used.i = 1; boss -= 2; }
    if (TL.conflagBtn && !used.c && hp > max * .6) { used.c = 1; hp -= Math.round(max * .3); boss -= 3; }
    if (TL.divineBtn && !st.div && hp < max * .5) { st.div = 1; inv = 3; }
    if (TL.wallBtn && !st.wall) { st.wall = 1; wall = true; }
    if (TL.hymnBtn && !used.h && hp < max * .3) { used.h = 1; hp = Math.min(max, hp + Math.round(max * .5)); boss = Math.min(n, boss + 2); }
    if (TL.healthstone && !st.hs && hp < max * .35) { st.hs = 1; hp = Math.min(max, hp + Math.round(max * .4)); }
    if (TL.tapBtn && !used.t && hp > max * .5) { used.t = 1; hp -= Math.round(max * .15); charges++; }
    if (boss <= 0) break;
    const pe = (1 - p) * (elimNext ? .5 : 1); elimNext = 0;
    const ok = Math.random() >= pe; lastOk = ok;
    if (ok) {
      okN++;
      const r = Math.random(), wr = r < WR, ls = !wr && r < WR + LS;
      const cr = Math.random() < crit * (wr ? 1 + (TL.critWrite || 0) : 1) * (ls ? 1 + (TL.critListen || 0) : 1) || opener > 0 || (TL.execute && boss <= (n / 4)) || (TL.quickCrit && Math.random() < QK);
      if (opener > 0) opener--;
      boss -= (cr && boss > 1 ? 2 : 1) + (TL.double && Math.random() < TL.double ? 1 : 0) + (TL.dot && okN % TL.dot === 0 ? 1 : 0)
        + (TL.burp && Math.random() < TL.burp ? 1 : 0) + (judge > 0 ? (judge--, 1) : 0) + (demon > 0 ? 1 : 0) + (madReady ? (madReady = false, 1 + (TL.madnessDmg || 0)) : 0) + (TL.seal && okN % TL.seal === 0 ? 1 : 0);
      if (cr) { if (TL.critRage) rage = Math.min(100, rage + TL.critRage); if (TL.critHeal) hp = Math.min(max, hp + Math.round(max * TL.critHeal)); if (TL.poison) poisonT = TL.poison; }
      if (TL.comboRage && okN % 3 === 0) rage = Math.min(100, rage + TL.comboRage);
      if (hp < max) hp = Math.min(max, hp + regen * (TL.lowRegen && hp < max / 2 ? 2 : 1) + (TL.healTotem ? 4 : 0));
      if (heal25 && hp < max / 2) { heal25 = false; hp = Math.min(max, hp + Math.round(max * .25)); }
      if (ab.kind === 'rage') rage = Math.min(100, rage + 25); if (ab.kind === 'energy') energy = Math.min(100, energy + 20);
    } else {
      errs++;
      let d = ERR; if (TL.firstErr && errs === 1) d /= 2; if (TL.dishFirstErr && errs === 1) d *= 1 - TL.dishFirstErr;
      if (TL.madness && ++mad >= TL.madness - (TL.madnessFast || 0)) { mad = 0; madReady = true; }
      if (ign) { ign = false; if (TL.ignoreErr === 'dungeon') st.ignUsed = true; } else hurt(d);
    }
    fastRun = fastRun && ok && Math.random() < fast;
    if (inv > 0) inv--; if (demon > 0) demon--;
    if (poisonT > 0 && --poisonT === 0) boss--;
    if (++atk % ev === 0) {
      if (skip || skipA) { skip = false; skipA = false; }
      else {
        // assaut critique (v0.78) : jamais le premier du combat ; paré, il blesse quand même (CRITP du coup) ; raté, il frappe plus fort (CRITU)
        const critA = assN++ > 0 && Math.random() < CRITA, base = (tier > 1.2 ? 18 : 14) * AK;
        if (PARRY ? lastOk : fastRun) { if (TL.assaultAvoidRage) rage = Math.min(100, rage + TL.assaultAvoidRage); if (TL.riposte) boss--; if (critA) hurt(base * CRITP, true, true); }
        else if (iceB > 0) iceB--;
        else { const before = hp; hurt(base * (critA ? CRITU : 1), true, true); if (hp < before) { if (TL.assaultRage) rage = Math.min(100, rage + TL.assaultRage); if (TL.frostArmor) skipA = true; } }
      }
      fastRun = true; }
    if (hp <= 0) {
      if (cheat) { cheat = false; hp = 1; continue; }
      if (TL.spirit && !st.spirit) { st.spirit = 1; hp = Math.round(max * .1) * 2; continue; }
      if (c.cls === 'shaman' && (ab.id === 'reincarnation' || TL.reincarn) && !revived && !st.rev) { revived = true; st.rev = 1; hp = Math.round(max * (ab.revive || .3)); continue; }
      if (pot > 0) { /* trop tard */ }
      return { win: false, hp: 0, errs };
    }
    if (pot > 0 && hp < max * .3) { pot--; hp = Math.min(max, hp + Math.round(max * .4 * (1 + TL.potion))); st.pots++; }
  }
  return { win: true, hp, errs, max };
}

// Un donjon complet (sans l'élite), PV portés d'un boss à l'autre ; 1 potion au départ
function dungeon(c, ui, p, fast, hard) {
  const u = G.D.units[ui], did = G.dungeonOf(c, u), bs = G.D.dungeons[did].bosses, max = G.maxHP(c);
  const TL0 = G.talentFx(c), st = { ignUsed: false, pots: 0 }, between = Math.min(1, .15 + .01 * (G.stats(c).spi || 0) + G.talentFx(c).between);
  let hp = max, pot = 1, out = [];
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i], tier = i === bs.length - 1 ? 1.3 : 1.15;
    const before = st.pots;
    const r = fight(c, { lvl: u.levels[1], tier, n: b.n + (b.mechanic?.extra || 0), hp0: hp, hard }, p, fast, pot, st);
    pot -= st.pots - before;
    out.push(r);
    if (!r.win) return { clear: false, at: i, out };
    hp = Math.min(max, r.hp + Math.round(max * between) + (TL0.drainSoul ? Math.round(max * TL0.drainSoul) : 0));
  }
  return { clear: true, out, endHP: out[out.length - 1].hp / max };
}
function elite(c, ui, p, fast, hard) { const u = G.D.units[ui]; return fight(c, { lvl: u.levels[1], tier: ET, n: u.elite?.n || 10, elite: true, hard }, p, fast, 0, { ignUsed: false, pots: 0 }); }

const N = +(E.N || 3000), cls = process.argv[2] || 'paladin';
const tree = G.D.talents.classes[cls];
const profiles = [['Sans talent ni adaptation', null, false], ['Sans talent dépensé', null, true], ...tree.flatMap(b => b.forks.map(f => [`${b.name} · ${f.name}`, [b.id, f.id], true]))];
// abilityOf lit les talents : les pouvoirs à rage du Guerrier, à énergie du Voleur et à charges sont modélisés ci-dessus
const UNITS = [3, 6, 9, 10];
console.log(`Classe : ${cls}. ${N} parties par case. Rapidité : 60 % des bonnes réponses assez rapides contre l'assaut. Mécaniques de boss non simulées (le vrai jeu est plus dur).`);
for (const p of (E.P || '.8,.9').split(',').map(Number)) {
  console.log(`\n=== Précision ${p * 100} % ===`);
  console.log('profil'.padEnd(30) + UNITS.map(ui => `A1-${ui}: donjon fini / PV fin / élite`.padEnd(36)).join(''));
  for (const [name, path, hard] of profiles) {
    let row = name.padEnd(30);
    for (const ui of UNITS) {
      const c = hero(ui, cls, path, GQ);
      let clear = 0, endHP = 0, el = 0;
      for (let k = 0; k < N; k++) { const d = dungeon(c, ui, p, .6, hard); if (d.clear) { clear++; endHP += d.endHP; } if (elite(c, ui, p, .6, hard).win) el++; }
      row += `${String(Math.round(clear / N * 100)).padStart(3)} %  / ${String(clear ? Math.round(endHP / clear * 100) : 0).padStart(3)} % / ${String(Math.round(el / N * 100)).padStart(3)} %`.padEnd(36);
    }
    console.log(row);
  }
}
