// Champs de bataille : combats automatiques, honneur et rangs.
// Rien ici ne donne d'XP. Une bataille coûte un jeton, et les jetons ne s'obtiennent qu'en apprenant.
import { D, stats, maxHP, levelOf, rankOf, recruitInfo, recruitStats, recruitTalents, rollCandidate } from './game.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// équilibrage entre classes (mesuré par simulation)
const CLASS_POW = { warrior: 1.05, paladin: 1.2, mage: 1.12, priest: 1.15, shaman: 1.2, warlock: 1, rogue: 1.05 };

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

// Recrue de la Caserne : niveau du héros, qualité, rôle, et l'équipement qu'on lui a donné
const ROLE_HP = { tank: 1.3, heal: .85, dps: .9, control: .9, support: .95 }, ROLE_ATK = { tank: .65, heal: .5, dps: .9, control: .95, support: .75 };
// équilibrage par spécialisation (mesuré par simulation)
const SPEC_POW = {"warrior.prot":0.98,"warrior.arms":1.07,"rogue.combat":1.1,"rogue.assa":1.07,"mage.fire":1.14,"mage.frost":1.01,"warlock.destro":1.06,"warlock.affli":0.92,"hunter.mm":1.1,"hunter.bm":1.07,"shaman.totems":1.04,"shaman.ele":1.02,"shaman.resto":1.07,"paladin.bless":1.05,"paladin.holy":1.08,"paladin.prot":1.06,"paladin.ret":1.07,"priest.holy":1.08,"priest.shadow":1.05,"druid.cat":1.07,"druid.bear":1.02,"druid.moon":1.04,"druid.tree":0.94};
export function recruitUnit(c, r) {
  const L = levelOf(c.xp).level, { K, S } = recruitInfo(r), st = recruitStats(c, r), q = D.recruits.quality[r.q].mult;
  const pw = SPEC_POW[`${r.cls}.${r.spec}`] || 1;
  const hp = Math.round(((95 + L * 11) * ROLE_HP[S.role] * q + st.sta * 2) * Math.sqrt(pw));
  const fx = S.fx, tal = recruitTalents(r).filter(t => t.on).map(t => t.fx);
  return { id: r.id, name: r.name, side: 0, role: S.role === 'heal' ? 'heal' : S.role, fx, tal, recruit: true,
    max: hp, hp, atk: ((6 + L * 1.45) * ROLE_ATK[S.role] * q + (st[K.main] || 0) * .25) * (fx.includes('burst') ? 1.12 : 1) * pw,
    crit: .2 + (st.agi || 0) / 200 + (fx.includes('daggers') ? .1 : 0) + (fx.includes('sharp') ? .08 : 0) + (tal.includes('crit') ? .05 : 0), res: st.res || 0 };
}

/* ---------- Une manche ---------- */
// stance : 'atk' (+15 % de dégâts, −10 % de défense) ou 'def' (−15 % de dégâts subis, −10 % de dégâts)
export function fight({ hero, allies, foes, stance, foeStance, spell, potion }) {
  const units = [hero, ...allies, ...foes].map(u => ({ fx: [], tal: [], ...u, hp: u.max, stun: 0, shield: 0, acts: 0, dots: [] }));
  const H = units[0];
  const log = [];
  const side = s => units.filter(u => u.side === s && u.hp > 0);
  const mod = { 0: { out: stance === 'atk' ? 1.15 : .9, inn: stance === 'atk' ? 1.1 : .85 }, 1: { out: foeStance === 'atk' ? 1.15 : .9, inn: foeStance === 'atk' ? 1.1 : .85 } };
  const st = { potion, bop: false, revived: false, layhands: false, sheep: null };
  if (spell === 'earthbind') mod[1].out *= .9;
  // auras des recrues de soutien
  units.forEach(u => { const k = u.tal.includes('aura+') ? 1.5 : 1; if (u.fx.includes('aura_dmg')) mod[u.side].out *= 1 + .1 * k; if (u.fx.includes('aura_def')) mod[u.side].inn *= 1 - .1 * k; });
  // Bénédiction des rois / Totem de grâce aérienne : +10 % de vie pour l'escouade
  [0, 1].forEach(sd => { if (units.some(u => u.side === sd && u.tal.includes('rally'))) units.filter(u => u.side === sd).forEach(u => { u.max = Math.round(u.max * 1.05); u.hp = u.max; }); });

  // Ouverture : sorts JcJ et Métamorphose
  const foesAlive = () => side(1);
  const strongest = () => foesAlive().sort((a, b) => b.atk - a.atk)[0];
  if (spell === 'nova') { foesAlive().forEach(f => f.stun = 1); log.push({ t: 'Nova de givre ! Les ennemis sont gelés.', k: 'spell' }); }
  if (spell === 'charge') { const f = strongest(); f.stun = 1; log.push({ t: `Charge sur ${f.name} !`, k: 'spell' }); }
  if (spell === 'cheap') { const f = strongest(); f.stun = 2; log.push({ t: `Coup bas : ${f.name} est étourdi.`, k: 'spell' }); }
  if (spell === 'fear') { const f = strongest(); f.stun = 1; log.push({ t: `Peur : ${f.name} s'enfuit.`, k: 'spell' }); }
  if (spell === 'pws') { H.shield = Math.round(H.max * .25); log.push({ t: 'Mot de pouvoir : Bouclier.', k: 'spell' }); }
  units.filter(u => u.fx.includes('freeze') || u.fx.includes('fear')).forEach(u => {
    const targets = side(1 - u.side).filter(x => !x.stun).sort((a, b) => b.atk - a.atk);
    const f = targets[0]; if (!f) return;
    f.stun = u.tal.includes('cc2') ? 2 : 1; log.push({ t: u.fx.includes('freeze') ? `${u.name} gèle ${f.name}.` : `${u.name} fait fuir ${f.name}.`, k: 'spell' });
    if (u.tal.includes('cc_all') && targets[1]) { targets[1].stun = 1; log.push({ t: `${u.name} contrôle aussi ${targets[1].name}.`, k: 'spell' }); }
  });
  if (H.cls === 'mage') { const f = strongest(); f.stun = Math.max(f.stun, 2); log.push({ t: `Métamorphose : ${f.name} est changé en mouton.`, k: 'spell' }); }

  function hit(a, d, mult = 1, forceCrit = false) {
    if (H === d && st.bop > 0) { log.push({ t: `${d.name} est protégé.`, k: 'spell' }); return; }
    const critP = Math.max(.02, a.crit - d.res * .01);
    const crit = forceCrit || Math.random() < critP;
    const critMult = Math.max(1.5, 2 - d.res * .02);
    let dmg = Math.round(a.atk * rnd(.75, 1.25) * mult * mod[a.side].out * mod[d.side].inn * (crit ? critMult : 1)
      * (d.tal?.includes('wall') ? .9 : 1) * (a.tal?.includes('execute') && d.hp < d.max * .3 ? 1.3 : 1));
    if (d.shield) { const ab = Math.min(d.shield, dmg); d.shield -= ab; dmg -= ab; }
    d.hp = Math.max(0, d.hp - dmg);
    log.push({ t: `${a.name} ${crit ? 'inflige un coup critique à' : 'frappe'} ${d.name} : −${dmg}`, k: crit ? 'crit' : 'hit', side: a.side, tgt: d.id, hp: d.hp });
    // réactions du héros
    if (d === H && H.hp > 0 && H.hp < H.max * .3 && spell === 'bop' && !st.bopUsed) { st.bopUsed = true; st.bop = 2; log.push({ t: 'Bénédiction de protection !', k: 'spell' }); }
    if (d === H && H.hp > 0 && H.hp < H.max * .25 && H.cls === 'paladin' && !st.layhands) { st.layhands = true; H.hp = H.max; log.push({ t: 'Imposition des mains : vie entièrement rendue.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d === H && H.hp > 0 && H.hp < H.max * .35 && st.potion) { st.potion = false; st.potionUsed = true; H.hp = Math.min(H.max, H.hp + Math.round(H.max * .35)); log.push({ t: 'Tu bois une potion de soins.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d === H && H.hp <= 0 && H.cls === 'shaman' && !st.revived) { st.revived = true; H.hp = Math.round(H.max * .4); log.push({ t: 'Réincarnation ! Tu reviens au combat.', k: 'heal', tgt: H.id, hp: H.hp }); }
    if (d.hp > 0 && d.hp < d.max * .25 && d.tal?.includes('laststand') && !d.ls) { d.ls = 1; d.hp = Math.min(d.max, d.hp + Math.round(d.max * .2)); log.push({ t: `${d.name} : dernier rempart !`, k: 'heal', tgt: d.id, hp: d.hp }); }
    if (d.hp > 0 && a.fx) {
      if (a.fx.includes('bleed')) d.dots.push({ n: a.atk * .08, t: 3, from: a.name, kind: 'saignement', side: a.side });
      if (a.fx.includes('poison') || a.fx.includes('dot')) d.dots.push({ n: a.atk * .09, t: 3, from: a.name, kind: a.fx.includes('poison') ? 'poison' : 'ombre', side: a.side });
      if (a.fx.includes('ignite') && crit) d.dots.push({ n: a.atk * .2, t: 2, from: a.name, kind: 'brûlure', side: a.side });
    }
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
    // dégâts sur la durée (saignements, poisons, ombre) et soins sur la durée (tréant)
    units.forEach(u => {
      if (u.hp <= 0) return;
      u.dots = u.dots.filter(o => o.t > 0);
      u.dots.forEach(o => { o.t--; const n = Math.round(o.n * mod[o.side].out * mod[u.side].inn); u.hp = Math.max(0, u.hp - n); log.push({ t: `${u.name} subit ${n} (${o.kind})`, k: 'hit', side: o.side, tgt: u.id, hp: u.hp }); if (u.hp <= 0) log.push({ t: `${u.name} tombe.`, k: 'down', side: o.side }); });
      if (u.fx.includes('hot')) side(u.side).forEach(m => { const n = Math.round(m.max * .025); m.hp = Math.min(m.max, m.hp + n); });
    });
    if (!side(0).length || !side(1).length) break;
    const order = [...units].sort(() => Math.random() - .5).sort((a, b) => b.fx.includes('first') - a.fx.includes('first'));
    for (const u of order) {
      if (u.hp <= 0 || !side(0).length || !side(1).length) continue;
      if (u === H && st.bop > 0) st.bop--;
      if (u.stun > 0) { u.stun--; continue; }
      u.acts++;
      const mates = side(u.side), enemies = side(1 - u.side);
      if (u.tal.includes('groupheal') && u.acts % 3 === 0) { mates.forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * .06)); log.push({ t: `${u.name} soigne ${m.name}`, k: 'heal', side: u.side, tgt: m.id, hp: m.hp }); }); } // en plus de son action
      if (u.role === 'heal' && !u.hero && heal(u, mates, u.tal.includes('bigheal') ? .26 : .22)) continue;
      if (u.hero && u.cls === 'priest' && heal(u, mates, .2)) continue;
      // cible : le soigneur d'abord pour l'IA ennemie, sinon le plus faible
      const taunter = enemies.filter(e => e.fx.includes('taunt'));
      const tgt = (taunter.length && Math.random() < .4 ? taunter[0] : null) || (u.side === 1 ? enemies.find(e => e.role === 'heal') : null) || enemies.sort((a, b) => a.hp - b.hp)[0];
      if (u.hero && u.cls === 'warrior' && u.acts % 3 === 0) { log.push({ t: 'Frappe héroïque !', k: 'spell' }); hit(u, tgt, 1.6); }
      else if (u.hero && u.cls === 'rogue' && u.acts % 3 === 0) { log.push({ t: 'Éviscération !', k: 'spell' }); hit(u, tgt, 1.2, true); }
      else hit(u, tgt);
      if (u.fx.includes('chain')) { const e2 = side(1 - u.side).find(e => e !== tgt); if (e2) hit({ ...u, fx: [], name: u.name + ' (rebond)', atk: u.atk * .4 }, e2); }
      if (u.fx.includes('pet') && side(1 - u.side).length) { const e = side(1 - u.side)[0]; hit({ ...u, fx: [], name: `Familier de ${u.name}`, atk: u.atk * .3, crit: .1 }, e); }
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
  const mult = 1 + tier * .05;
  const party = (c.party || []).map(id => c.recruits.find(r => r.id === id)).filter(Boolean).slice(0, 2);
  // un héros prêtre soigne déjà : ses alliés par défaut sont alors deux combattants
  const def = bg.allies[c.faction].map(([n, role]) => c.cls === 'priest' && role === 'heal' ? npc(bg.allies[c.faction][0][0], 'dps', 0, L, 1, 0) : npc(n, role, 0, L, 1, 0));
  const allies = [...party.map(r => recruitUnit(c, r)), ...def].slice(0, 2);
  const luck = .88 + Math.random() * .24; // chaque manche, l'escouade adverse est plus ou moins en forme
  // Escouade adverse : 3 combattants de l'autre faction, tirés comme des recrues.
  // Elle se renforce avec ton rang et avec la qualité de tes propres recrues (appariement).
  const other = { faction: c.faction === 'A' ? 'H' : 'A', xp: c.xp, recruits: [], bastion: {} };
  const ours = party.reduce((a, r) => a + (r.q - 2), 0);
  const foeQ = Math.min(5, 2 + tier);
  const roles = ['tank', 'dps', 'heal'];
  const foes = roles.map(role => {
    let r; for (let i = 0; i < 40; i++) { r = rollCandidate(other); if (recruitInfo(r).S.role === role || (role === 'dps' && recruitInfo(r).S.role === 'control')) break; }
    r.q = foeQ; r.id = 'f' + Math.random().toString(36).slice(2, 9);
    const u = recruitUnit(c, r); const k = FOE_BASE * mult * luck * (1 + ours * .035);
    return { ...u, side: 1, name: `${r.name} (${recruitInfo(r).K.name})`, max: Math.round(u.max * k), hp: Math.round(u.max * k), atk: u.atk * k, res: tier * 3 };
  });
  return { allies, foes };
}
// calibré par simulation : ~55 % de victoires au niveau 10 avec les alliés par défaut
const FOE_BASE = globalThis.__foeBase ?? 1.17;
export const honorFor = (win, caps) => (win ? 40 : 15) + 5 * caps;
