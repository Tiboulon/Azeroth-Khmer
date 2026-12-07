// Champs de bataille : combats automatiques, honneur et rangs.
// Rien ici ne donne d'XP. Une bataille coûte un jeton, et les jetons ne s'obtiennent qu'en apprenant.
import { D, stats, maxHP, levelOf, rankOf } from './game.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// équilibrage entre classes (mesuré par simulation)
const CLASS_POW = { warrior: 1.05, paladin: 1.2, mage: 1.12, priest: .82, shaman: 1.2, warlock: 1.08, rogue: 1.05 };

/* ---------- Combattants ---------- */
// Héros : ses vraies stats. En champ de bataille, tout le monde a +15 % de critique de base.
export function heroUnit(c, { elixir = false, whet = false } = {}) {
  const s = stats(c), L = levelOf(c.xp).level, cls = D.classes.classes[c.cls];
  const hp = Math.round(maxHP(c) * (elixir ? 1.15 : 1));
  return {
    id: 'hero', name: c.name, side: 0, role: c.cls === 'priest' ? 'heal' : 'dps', hero: true, cls: c.cls,
    max: hp, hp, atk: (6 + s[cls.main] * .9 + L * .8) * (CLASS_POW[c.cls] || 1),
    crit: Math.min(.6, .15 + s[cls.main] / 150 + (c.cls === 'rogue' ? .1 : 0) + (whet ? .05 : 0)), res: s.res || 0
  };
}
// PNJ : calibrés sur le niveau ; les ennemis se renforcent un peu avec le rang (comme un appariement)
function npc(name, role, side, L, mult, res) {
  const hp = Math.round((95 + L * 11) * (role === 'tank' ? 1.35 : role === 'heal' ? .9 : 1) * mult);
  return { id: 'n' + Math.random().toString(36).slice(2, 9), name, role, side, max: hp, hp, atk: (6 + L * 1.45) * (role === 'tank' ? .75 : role === 'heal' ? .55 : 1) * mult, crit: .2, res };
}

/* ---------- Une manche ---------- */
// stance : 'atk' (+15 % de dégâts, −10 % de défense) ou 'def' (−15 % de dégâts subis, −10 % de dégâts)
export function fight({ hero, allies, foes, stance, foeStance, spell, potion }) {
  const units = [hero, ...allies, ...foes].map(u => ({ ...u, hp: u.max, stun: 0, shield: 0, acts: 0 }));
  const H = units[0];
  const log = [];
  const side = s => units.filter(u => u.side === s && u.hp > 0);
  const mod = { 0: { out: stance === 'atk' ? 1.15 : .9, inn: stance === 'atk' ? 1.1 : .85 }, 1: { out: foeStance === 'atk' ? 1.15 : .9, inn: foeStance === 'atk' ? 1.1 : .85 } };
  const st = { potion, bop: false, revived: false, layhands: false, sheep: null };
  if (spell === 'earthbind') mod[1].out *= .9;

  // Ouverture : sorts JcJ et Métamorphose
  const foesAlive = () => side(1);
  const strongest = () => foesAlive().sort((a, b) => b.atk - a.atk)[0];
  if (spell === 'nova') { foesAlive().forEach(f => f.stun = 1); log.push({ t: 'Nova de givre ! Les ennemis sont gelés.', k: 'spell' }); }
  if (spell === 'charge') { const f = strongest(); f.stun = 1; log.push({ t: `Charge sur ${f.name} !`, k: 'spell' }); }
  if (spell === 'cheap') { const f = strongest(); f.stun = 2; log.push({ t: `Coup bas : ${f.name} est étourdi.`, k: 'spell' }); }
  if (spell === 'fear') { const f = strongest(); f.stun = 1; log.push({ t: `Peur : ${f.name} s'enfuit.`, k: 'spell' }); }
  if (spell === 'pws') { H.shield = Math.round(H.max * .25); log.push({ t: 'Mot de pouvoir : Bouclier.', k: 'spell' }); }
  if (H.cls === 'mage') { const f = strongest(); f.stun = Math.max(f.stun, 2); log.push({ t: `Métamorphose : ${f.name} est changé en mouton.`, k: 'spell' }); }

  function hit(a, d, mult = 1, forceCrit = false) {
    if (H === d && st.bop > 0) { log.push({ t: `${d.name} est protégé.`, k: 'spell' }); return; }
    const critP = Math.max(.02, a.crit - d.res * .01);
    const crit = forceCrit || Math.random() < critP;
    const critMult = Math.max(1.5, 2 - d.res * .02);
    let dmg = Math.round(a.atk * rnd(.75, 1.25) * mult * mod[a.side].out * mod[d.side].inn * (crit ? critMult : 1));
    if (d.shield) { const ab = Math.min(d.shield, dmg); d.shield -= ab; dmg -= ab; }
    d.hp = Math.max(0, d.hp - dmg);
    log.push({ t: `${a.name} ${crit ? 'inflige un coup critique à' : 'frappe'} ${d.name} : −${dmg}`, k: crit ? 'crit' : 'hit', side: a.side, tgt: d.id, hp: d.hp });
    // réactions du héros
    if (d === H && H.hp > 0 && H.hp < H.max * .3 && spell === 'bop' && !st.bopUsed) { st.bopUsed = true; st.bop = 2; log.push({ t: 'Bénédiction de protection !', k: 'spell' }); }
    if (d === H && H.hp > 0 && H.hp < H.max * .25 && H.cls === 'paladin' && !st.layhands) { st.layhands = true; H.hp = H.max; log.push({ t: 'Imposition des mains : vie entièrement rendue.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d === H && H.hp > 0 && H.hp < H.max * .35 && st.potion) { st.potion = false; st.potionUsed = true; H.hp = Math.min(H.max, H.hp + Math.round(H.max * .35)); log.push({ t: 'Tu bois une potion de soins.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d === H && H.hp <= 0 && H.cls === 'shaman' && !st.revived) { st.revived = true; H.hp = Math.round(H.max * .4); log.push({ t: 'Réincarnation ! Tu reviens au combat.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d.hp <= 0) log.push({ t: `${d.name} tombe.`, k: 'down', side: a.side });
  }
  function heal(h, mates, pct) {
    const t = mates.filter(u => u.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (!t || t.hp / t.max > .6) return false;
    const n = Math.round(t.max * pct); t.hp = Math.min(t.max, t.hp + n);
    log.push({ t: `${h.name} soigne ${t.name} : +${n}`, k: 'heal', side: h.side, tgt: t.id, hp: t.hp });
    return true;
  }

  for (let round = 1; round <= 14 && side(0).length && side(1).length; round++) {
    const order = [...units].sort(() => Math.random() - .5);
    for (const u of order) {
      if (u.hp <= 0 || !side(0).length || !side(1).length) continue;
      if (u === H && st.bop > 0) st.bop--;
      if (u.stun > 0) { u.stun--; continue; }
      u.acts++;
      const mates = side(u.side), enemies = side(1 - u.side);
      if (u.role === 'heal' && !u.hero && heal(u, mates, .22)) continue;
      if (u.hero && u.cls === 'priest' && u.acts % 3 === 0 && heal(u, mates, .22)) continue;
      // cible : le soigneur d'abord pour l'IA ennemie, sinon le plus faible
      const tgt = (u.side === 1 ? enemies.find(e => e.role === 'heal') : null) || enemies.sort((a, b) => a.hp - b.hp)[0];
      if (u.hero && u.cls === 'warrior' && u.acts % 3 === 0) { log.push({ t: 'Frappe héroïque !', k: 'spell' }); hit(u, tgt, 1.6); }
      else if (u.hero && u.cls === 'rogue' && u.acts % 3 === 0) { log.push({ t: 'Éviscération !', k: 'spell' }); hit(u, tgt, 1.2, true); }
      else hit(u, tgt);
      if (u.hero && u.cls === 'warlock' && side(1 - u.side).length) { const e = side(1 - u.side)[Math.floor(Math.random() * side(1 - u.side).length)]; hit({ ...u, name: 'Ton diablotin', atk: u.atk * .25, crit: .1 }, e); }
    }
  }
  const pct = s => units.filter(u => u.side === s).reduce((a, u) => a + u.hp / u.max, 0);
  const win = side(1).length === 0 || (side(0).length > 0 && pct(0) >= pct(1));
  return { win, log, units, potionUsed: !!st.potionUsed };
}

/* ---------- Un match du Goulet : première équipe à 3 captures ---------- */
export function squads(c, bg) {
  const L = levelOf(c.xp).level, r = rankOf(c);
  const tier = r <= 5 ? 0 : r <= 9 ? 1 : r <= 13 ? 2 : 3;
  const mult = 1.3 + tier * .05;
  const allies = bg.allies[c.faction].map(([n, role]) => npc(n, role, 0, L, 1, 0));
  const luck = .88 + Math.random() * .24; // chaque manche, l'escouade adverse est plus ou moins en forme
  const foes = bg.foes[c.faction].map(([n, role]) => npc(n, role, 1, L, mult * luck, tier * 3));
  return { allies, foes };
}
export const honorFor = (win, caps) => (win ? 40 : 15) + 5 * caps;
