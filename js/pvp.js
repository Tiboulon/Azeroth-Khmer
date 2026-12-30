// Champs de bataille : combats automatiques, honneur et rangs.
// Rien ici ne donne d'XP. Une bataille coûte un jeton, et les jetons ne s'obtiennent qu'en apprenant.
import { D, stats, maxHP, levelOf, rankOf, recruitInfo, recruitStats, recruitTalents, rollCandidate, STAT_FX, talentFx, mainStat, budgetOf, setBg } from './game.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// équilibrage entre classes en champ de bataille (mesuré par simulation, esquive et régénération comprises ; le prêtre soigne la plupart du temps)
const CLASS_POW = globalThis.__classPow ?? { warrior: .898, paladin: 1.063, mage: .845, priest: 1.93, shaman: .997, warlock: .988, rogue: .937, hunter: .84, druid: 1.12 };

/* ---------- Combattants ---------- */
// Héros : ses vraies stats. En champ de bataille, tout le monde a +15 % de critique de base.
export function heroUnit(c, { elixir = false, whet = false } = {}) {
  const s = stats(c), L = levelOf(c.xp).level, set = setBg(c);
  const hp = Math.round(maxHP(c) * (elixir ? 1.15 : 1));
  return {
    id: 'hero', name: c.name, side: 0, role: c.cls === 'priest' ? 'heal' : 'dps', hero: true, cls: c.cls,
    max: hp, hp, atk: (6 + s[mainStat(c)] * .9 + L * .8) * (CLASS_POW[c.cls] || 1) * (1 + talentFx(c).bgOut),
    crit: Math.min(.6, .15 + STAT_FX.crit(s[mainStat(c)]) + (c.cls === 'rogue' ? .1 : 0) + (whet ? .05 : 0) + (set?.crit || 0)), res: s.res || 0,
    dodge: STAT_FX.dodge(s.agi || 0), regen: STAT_FX.regen(s.spi || 0), set
  };
}
// PNJ : calibrés sur le niveau ; les ennemis se renforcent un peu avec le rang (comme un appariement)
function npc(name, role, side, L, mult, res) {
  const hp = Math.round((95 + L * 11) * (role === 'tank' ? 1.35 : role === 'heal' ? .9 : 1) * mult * 1.06); // +6 % : les alliés par défaut ne doivent pas tomber dès le premier tour
  return { id: 'n' + Math.random().toString(36).slice(2, 9), name, role, side, max: hp, hp, atk: (6 + L * 1.45) * (role === 'tank' ? .75 : role === 'heal' ? .55 : 1) * mult, crit: .2, res };
}

// Recrue de la Caserne : niveau du héros, qualité, rôle, et l'équipement qu'on lui a donné
// l'Agilité d'une recrue plafonne : sinon, bien équipés, voleurs et chasseurs écraseraient les autres
const REC_AGI = globalThis.__rAgi ?? .15, REC_DODGE = globalThis.__rDod ?? .12;
const ROLE_HP = { tank: 1.3, heal: .85, dps: .9, control: .9, support: .95 }, ROLE_ATK = { tank: .65, heal: .5, dps: .9, control: .95, support: .75 };
// équilibrage par spécialisation (mesuré par simulation)
const SPEC_POW = {"warrior.prot":0.98,"warrior.arms":1.07,"rogue.combat":1.1,"rogue.assa":1.07,"mage.fire":1.14,"mage.frost":1.01,"warlock.destro":1.06,"warlock.affli":0.92,"hunter.mm":1.1,"hunter.bm":1.07,"shaman.totems":1.04,"shaman.ele":1.02,"shaman.resto":1.07,"paladin.bless":1.05,"paladin.holy":1.08,"paladin.prot":1.06,"paladin.ret":1.07,"priest.holy":1.08,"priest.shadow":1.05,"druid.cat":1.07,"druid.bear":1.02,"druid.moon":1.04,"druid.tree":0.94};
export function recruitUnit(c, r) {
  const L = levelOf(c.xp).level, { K, S } = recruitInfo(r), st = recruitStats(c, r), q = D.recruits.quality[r.q].mult;
  const pw = SPEC_POW[`${r.cls}.${r.spec}`] || 1;
  const hp = Math.round(((95 + L * 11) * ROLE_HP[S.role] * q + st.sta * 2) * Math.sqrt(pw));
  const fx = S.fx, set = setBg(r), tal = recruitTalents(r).filter(t => t.on).map(t => t.fx);
  return { id: r.id, name: r.name, cls: r.cls, side: 0, role: S.role === 'heal' ? 'heal' : S.role, fx, tal, recruit: true,
    max: Math.round(hp * (1 + (talentFx(c).recruitHp || 0))), hp: Math.round(hp * (1 + (talentFx(c).recruitHp || 0))), atk: (1 + (talentFx(c).recruitAtk || 0)) * ((6 + L * 1.45) * ROLE_ATK[S.role] * q + (st[K.main] || 0) * .25) * (fx.includes('burst') ? 1.12 : 1) * pw,
    crit: .2 + Math.min(REC_AGI, (st.agi || 0) / 200) + (fx.includes('daggers') ? .1 : 0) + (fx.includes('sharp') ? .08 : 0) + (tal.includes('crit') ? .05 : 0) + (set?.crit || 0), res: st.res || 0,
    dodge: Math.min(REC_DODGE, STAT_FX.dodge(st.agi || 0)), regen: STAT_FX.regen(st.spi || 0), set };
}

/* ---------- Une scène : combat court, lisible, avec un moment clé ---------- */
// Le combat se joue par tours. Après le 2e tour, le joueur choisit une action (sort de classe, potion,
// viser le soigneur). Les dégâts sont accélérés (PACE) pour qu'une scène dure ~6 tours.
export const RES_FREE = 25, RES_K = globalThis.__resK ?? .002, RES_MAX = globalThis.__resMax ?? .15;
export const MAXR = 7, KEY_ROUND = 2;
const PACE = globalThis.__pace ?? 2, HPACE = globalThis.__hpace ?? 1.4;
// Actions du moment clé, une par scène (la potion : une par match)
export const KEY_SPELLS = {
  warrior: { name: 'Frappe mortelle', icon: 'warrior', desc: 'Un coup énorme sur l\'ennemi le plus affaibli.' },
  rogue: { name: 'Éviscération', icon: 'rogue', desc: 'Un coup critique assuré, très puissant.' },
  mage: { name: 'Blizzard', icon: 'frost', desc: 'La glace frappe tous les ennemis.' },
  warlock: { name: 'Voile mortel', icon: 'warlock', desc: 'Draine la vie d\'un ennemi pour te soigner.' },
  paladin: { name: 'Marteau de la justice', icon: 'paladin', desc: 'Étourdit le soigneur ennemi pendant 2 tours.' },
  priest: { name: 'Prière de soins', icon: 'heal', desc: 'Soigne fortement toute ton escouade.' },
  shaman: { name: 'Horion de terre', icon: 'storm', desc: 'Frappe le soigneur ennemi et l\'étourdit.' },
  hunter: { name: 'Tir des arcanes', icon: 'hunter', desc: 'Une flèche très puissante, puis ton familier bondit sur le même ennemi.' },
  druid: { name: 'Forme d\'ours enragé', icon: 'druid', desc: 'Tu récupères 30 % de ta vie et tu griffes l\'ennemi le plus fort.' }
};
export function createBattle({ hero, allies, foes, mods = {}, spell, potion = false }) {
  const units = [hero, ...allies, ...foes].map(u => ({ fx: [], tal: [], ...u, hp: u.max, stun: 0, shield: 0, acts: 0, dots: [] }));
  const H = units[0];
  const log = [];
  let round = 0;
  const side = s => units.filter(u => u.side === s && u.hp > 0);
  const mod = { 0: { out: mods.out || 1, inn: mods.inn || 1 }, 1: { out: mods.foeOut || 1, inn: 1 } };
  const st = { potion, bop: false, revived: false, layhands: false, focus: false, spellUsed: false };
  const say = (t, k, extra = {}) => log.push({ t, k, r: round, ...extra });
  if (mods.foeHp) units.filter(u => u.side === 1).forEach(u => { u.max = Math.round(u.max * mods.foeHp); u.hp = u.max; });
  if (spell === 'earthbind') mod[1].out *= .9;
  units.forEach(u => { const k = u.tal.includes('aura+') ? 1.5 : 1; if (u.fx.includes('aura_dmg')) mod[u.side].out *= 1 + .1 * k; if (u.fx.includes('aura_def')) mod[u.side].inn *= 1 - .1 * k; });
  [0, 1].forEach(sd => { if (units.some(u => u.side === sd && u.tal.includes('rally'))) units.filter(u => u.side === sd).forEach(u => { u.max = Math.round(u.max * 1.05); u.hp = u.max; }); });

  // Ouverture : sorts JcJ, contrôles des recrues, et ce que permet le choix de la scène
  const strongest = () => side(1).sort((a, b) => b.atk - a.atk)[0];
  const healer = () => side(1).find(u => u.role === 'heal');
  if (mods.scare) { const f = strongest(); f.stun = 1; say(`Ton cri fait hésiter ${f.name}.`, 'spell'); }
  if (spell === 'nova') { side(1).forEach(f => f.stun = 1); say('Nova de givre ! Les ennemis sont gelés.', 'spell'); }
  if (spell === 'charge') { const f = strongest(); f.stun = 1; say(`Charge ! ${f.name} est sonné.`, 'spell'); }
  if (spell === 'cheap') { const f = strongest(); f.stun = 2; say(`Coup bas : ${f.name} est étourdi.`, 'spell'); }
  if (spell === 'fear') { const f = strongest(); f.stun = 1; say(`Peur : ${f.name} s'enfuit.`, 'spell'); }
  if (spell === 'pws') { H.shield = Math.round(H.max * .25); say('Mot de pouvoir : Bouclier.', 'spell'); }
  units.filter(u => u.fx.includes('freeze') || u.fx.includes('fear')).forEach(u => {
    const targets = side(1 - u.side).filter(x => !x.stun).sort((a, b) => b.atk - a.atk);
    const f = targets[0]; if (!f) return;
    f.stun = u.tal.includes('cc2') ? 2 : 1; say(u.fx.includes('freeze') ? `${u.name} gèle ${f.name}.` : `${u.name} fait fuir ${f.name}.`, 'spell', { side: u.side });
    if (u.tal.includes('cc_all') && targets[1]) targets[1].stun = 1;
  });
  if (spell === 'mark') { const f = strongest(); f.stun = Math.max(f.stun, 1); f.mark = 1.25; say(`Piège givrant : ${f.name} est pris dans la glace, à découvert.`, 'spell'); }
  if (spell === 'bark') { const f = strongest(); f.stun = Math.max(f.stun, 1); say(`Sarments : ${f.name} est retenu par des racines.`, 'spell'); }
  if (H.cls === 'mage') { const f = strongest(); f.stun = Math.max(f.stun, 2); say(`Métamorphose : ${f.name} devient un mouton.`, 'spell'); }
  if (mods.stun) { const f = mods.stun === 'heal' ? (healer() || strongest()) : mods.stun === 'all' ? null : strongest(); (f ? [f] : side(1)).forEach(x => x.stun = Math.max(x.stun, 1)); }
  if (mods.shield) side(0).forEach(u => u.shield += Math.round(u.max * mods.shield));
  // Talents de champ de bataille du héros
  const T = mods.tal || {};
  if (T.bgResist) side(0).forEach(u => u.res = (u.res || 0) + T.bgResist);
  if (T.bgAmbush) H.fx = [...H.fx, 'first'];
  if (T.bgTaunt) H.fx = [...H.fx, 'taunt'];
  if (T.bgSacri) { H.shield += Math.round(H.max * T.bgSacri); say('Sacrifice démoniaque : un bouclier d\'ombre t\'entoure.', 'spell'); }
  if (T.bgNova) say('Nova de givre : les ennemis sont ralentis par la glace.', 'spell');
  if (T.bgConsec) { side(1).forEach(f => f.hp = Math.max(1, f.hp - Math.round(f.max * T.bgConsec))); say('Consécration : le sol sacré brûle les ennemis.', 'spell'); }
  if (T.bgSunder) { const f = side(1).sort((a, b) => b.max - a.max)[0]; if (f) { f.hp = Math.max(1, f.hp - Math.round(f.max * .15)); say(`Fracasser armure : ${f.name} vacille.`, 'spell'); } }
  if (T.bgWeak) { const f = strongest(); if (f) { f.atk *= 1 - T.bgWeak; say(`Malédiction de faiblesse sur ${f.name}.`, 'spell'); } }
  if (T.bgMC && mods.scene === 0) { const f = side(1).filter(u => u.role !== 'heal').sort((a, b) => b.atk - a.atk)[0]; if (f && side(1).length > 1) { f.side = 0; f.mc = 1; say(`Contrôle mental : ${f.name} se bat pour toi !`, 'spell'); } }

  // Sets d'équipement (js/game.js, setBg) : `who` fait briller celui qui porte le set
  const SW = units.filter(u => u.set), sx = (sd, k) => SW.filter(u => u.side === sd && u.set[k] && !u.mc), say2 = (u, k, t) => say(`${u.set.by[k]} : ${t}`, 'set', { side: u.side, who: u.id });
  [0, 1].forEach(sd => {
    const o = sx(sd, 'out'), sh = sx(sd, 'shield'); if (o.length) mod[sd].out *= 1 + o.reduce((n, u) => n + u.set.out, 0);
    if (sh.length) { const k = sh.reduce((n, u) => n + u.set.shield, 0); side(sd).forEach(u => u.shield += Math.round(u.max * k)); say2(sh[0], 'shield', sd ? 'un bouclier protège l\'escouade d\'en face.' : 'un bouclier protège toute ton escouade.'); }
    sx(sd, 'stun').forEach(u => { if (Math.random() >= u.set.stun) return; const f = side(1 - sd).filter(x => !x.stun).sort((a, b) => b.atk - a.atk)[0]; if (f) { f.stun = 1; say2(u, 'stun', `${f.name} est étourdi.`); } });
  });
  // Quelqu'un tombe : un set peut le relever, ou mettre les autres en colère
  function fell(d, by) {
    const r = !d.mc && sx(d.side, 'raise').find(u => !u.raised && (u.hp > 0 || u === d));
    if (r) { r.raised = 1; d.hp = Math.round(d.max * r.set.raise); d.dots = []; say2(r, 'raise', d === H ? 'tu te relèves !' : `${d.name} se relève !`); return; }
    say(`${d.name} tombe !`, 'down', { side: by, who: d.id });
    const w = d.mc ? null : sx(d.side, 'rage').find(u => u.hp > 0 && !u.raged); if (w && side(d.side).length) { w.raged = 1; mod[d.side].out *= 1 + w.set.rage; say2(w, 'rage', 'vengeance ! Les coups pleuvent plus fort.'); }
  }

  function hit(a, d, mult = 1, forceCrit = false) {
    if (H === d && st.bop > 0) return 0;
    if (H === d && T.bgCamo && (st.camo ?? 1) > 0) { st.camo = (st.camo ?? 1) - 1; say(`Camouflage : ${a.name} perd ta trace.`, 'dodge', { side: 0 }); return 0; }
    // Agilité : esquive
    if (d.dodge && Math.random() < d.dodge) { if (d.hero) say(`${d.name} esquive le coup de ${a.name} (Agilité).`, 'dodge', { side: d.side }); return 0; }
    const critP = Math.max(.02, a.crit - d.res * .01);
    const crit = forceCrit || Math.random() < critP;
    const critMult = Math.max(1.5, 2 - d.res * .02), tough = 1 - Math.min(RES_MAX, Math.max(0, d.res - RES_FREE) * RES_K);   // au-delà de 25, la Résilience réduit aussi tous les coups
    const focus = st.focus && a.side === 0 && d.role === 'heal' ? 1.3 : 1;
    let dmg = Math.round(a.atk * PACE * rnd(.8, 1.2) * mult * focus * mod[a.side].out * mod[d.side].inn * (crit ? critMult : 1) * tough * (1 - (d.set?.inn || 0)) * (a.set?.exec && d.hp < d.max / 3 ? 1 + a.set.exec : 1)
      * (d.tal?.includes('wall') ? .9 : 1) * (d.mark || 1) * (spell === 'bark' && d === H && round <= 2 ? .7 : 1) * (T.bgNova && round <= 2 && a.side === 1 ? .88 : 1) * (d === H && T.bgTaunt ? .95 : 1) * (a.tal?.includes('execute') && d.hp < d.max * .3 ? 1.3 : 1));
    if (d.shield) { const ab = Math.min(d.shield, dmg); d.shield -= ab; dmg -= ab; }
    d.hp = Math.max(0, d.hp - dmg);
    if (crit && (a.hero || d.hero || dmg > d.max * .25)) say(`${a.name} : coup critique sur ${d.name} !`, 'crit', { side: a.side, n: dmg });
    if (d === H && H.hp > 0 && H.hp < H.max * .3 && spell === 'bop' && !st.bopUsed) { st.bopUsed = true; st.bop = 2; say('Bénédiction de protection !', 'spell'); }
    if (d === H && H.hp > 0 && H.hp < H.max * .25 && H.cls === 'paladin' && !st.layhands) { st.layhands = true; H.hp = H.max; say('Imposition des mains : tu es entièrement soigné !', 'heal', { side: 0 }); }
    if (d === H && H.hp <= 0 && H.cls === 'shaman' && !st.revived) { st.revived = true; H.hp = Math.round(H.max * .4); say('Réincarnation ! Tu reviens au combat.', 'heal', { side: 0 }); }
    if (d.hp > 0 && d.hp < d.max * .25 && d.tal?.includes('laststand') && !d.ls) { d.ls = 1; d.hp = Math.min(d.max, d.hp + Math.round(d.max * .2)); say(`${d.name} : dernier rempart !`, 'heal', { side: d.side }); }
    if (d.hp > 0 && d.hp < d.max * .25 && d.set?.last && !d.lastUsed) { d.lastUsed = 1; d.hp = Math.min(d.max, d.hp + Math.round(d.max * d.set.last)); say2(d, 'last', d === H ? 'tu tiens bon !' : `${d.name} tient bon !`); }
    if (d.hp > 0 && a === H && T.bgBurn) d.dots.push({ n: d.max * T.bgBurn / PACE, t: 3, side: a.side });   // Brûlure
    if (d.hp > 0 && a.fx) {
      if (a.fx.includes('bleed')) d.dots.push({ n: a.atk * .08, t: 3, side: a.side });
      if (a.fx.includes('poison') || a.fx.includes('dot')) d.dots.push({ n: a.atk * .09, t: 3, side: a.side });
      if (a.fx.includes('ignite') && crit) d.dots.push({ n: a.atk * .2, t: 2, side: a.side });
    }
    if (d.hp <= 0) fell(d, a.side);
    return dmg;
  }
  function heal(h, mates, pct) {
    const t = mates.filter(u => u.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (!t || t.hp / t.max > .6) return false;
    const n = Math.round(t.max * pct * HPACE); t.hp = Math.min(t.max, t.hp + n);
    if (pct >= .2 && t.hp / t.max < .9) say(`${h.name} soigne ${t.name}.`, 'heal', { side: h.side, n });
    return true;
  }
  const snap = () => log.push({ k: 'round', r: round, hp: Object.fromEntries(units.map(u => [u.id, u.hp])) });
  snap();

  function doRound() {
    round++;
    units.forEach(u => {
      if (u.hp <= 0) return;
      u.dots = u.dots.filter(o => o.t > 0);
      u.dots.forEach(o => { o.t--; const n = Math.round(o.n * PACE * mod[o.side].out * mod[u.side].inn * (1 - (u.set?.inn || 0))); u.hp = Math.max(0, u.hp - n); if (u.hp <= 0) fell(u, o.side); });
      if (u.fx.includes('hot')) side(u.side).forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * .025 * HPACE)); });
    });
    if (mods.hot) side(0).forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * mods.hot)); });
    units.forEach(u => { if (u.mc && --u.mc === 0 && u.hp > 0) { u.side = 1; u.stun = Math.max(u.stun, 1); say(`${u.name} reprend ses esprits, étourdi, et revient contre toi.`, 'spell'); } });
    [0, 1].forEach(sd => {
      const h = sx(sd, 'hot').filter(u => u.hp > 0), w = round === 3 ? sx(sd, 'wave').filter(u => u.hp > 0) : [], k = h.reduce((n, u) => n + u.set.hot, 0) + w.reduce((n, u) => n + u.set.wave, 0);
      if (k) side(sd).forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * k)); }); if (w.length) say2(w[0], 'wave', sd ? 'l\'escouade d\'en face reprend des forces.' : 'toute ton escouade reprend des forces.');
    });
    if (T.bgPrayer && round === 3) { side(0).forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * T.bgPrayer)); }); say('Prière de soins : ton escouade se relève.', 'heal', { side: 0 }); }
    // Esprit : régénération à chaque tour
    units.forEach(u => { if (u.hp > 0 && u.regen && u.hp < u.max) u.hp = Math.min(u.max, u.hp + Math.round(u.regen * HPACE)); });
    if (side(0).length && side(1).length) {
      const order = [...units].sort(() => Math.random() - .5).sort((a, b) => (b.fx.includes('first') || (round === 1 && mods.first && b.side === 0)) - (a.fx.includes('first') || (round === 1 && mods.first && a.side === 0)));
      for (const u of order) {
        if (u.hp <= 0 || !side(0).length || !side(1).length) continue;
        if (u === H && st.bop > 0) st.bop--;
        if (u.stun > 0) { u.stun--; continue; }
        u.acts++;
        const mates = side(u.side), enemies = side(1 - u.side);
        if (u.tal.includes('groupheal') && u.acts % 3 === 0) mates.forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * .06 * HPACE)); });
        if (u.role === 'heal' && !u.hero && heal(u, mates, u.tal.includes('bigheal') ? .26 : .22)) continue;
        const smite = u.hero && u.cls === 'priest' && heal(u, mates, .27) ? .45 : 1;   // Prêtre : il soigne, puis lance un petit Châtiment
        const taunter = enemies.filter(e => e.fx.includes('taunt'));
        const foeHeal = enemies.find(e => e.role === 'heal');
        const pool = enemies;
        const tgt = (taunter.length && Math.random() < (taunter[0] === H && T.bgTaunt ? .55 : .4) ? taunter[0] : null) || (u.side === 1 ? (pool.includes(foeHeal) ? foeHeal : null) : st.focus ? foeHeal : null) || pool.sort((a, b) => a.hp - b.hp)[0];
        if (u === H && T.bgDragon && !st.dragon) { st.dragon = true; tgt.stun = Math.max(tgt.stun, 1); say(`Souffle du dragon : ${tgt.name} est étourdi.`, 'spell'); }
        if (u === H && T.bgWind && round === 1) hit(u, tgt, .5);   // Fureur des vents : un coup de plus au premier tour
        const op = !!u.set?.open && !u.opened, thp = tgt.hp;   // set : le premier coup de la scène est critique
        const n = u.hero && u.cls === 'warrior' && u.acts % 3 === 0 ? hit(u, tgt, 1.6, op) : u.hero && u.cls === 'rogue' && u.acts % 3 === 0 ? hit(u, tgt, 1.2, true) : hit(u, tgt, smite, op);
        if (op && (n || tgt.hp < thp)) { u.opened = 1; say2(u, 'open', u === H ? 'tu ouvres par un coup critique.' : `${u.name} ouvre par un coup critique.`); }
        if (u.fx.includes('chain')) { const e2 = side(1 - u.side).find(e => e !== tgt); if (e2) hit({ ...u, fx: [], hero: false, name: u.name, atk: u.atk * .4 }, e2); }
        if (u.fx.includes('pet') && side(1 - u.side).length) hit({ ...u, fx: [], hero: false, name: `Le familier de ${u.name}`, atk: u.atk * .3, crit: .1 }, side(1 - u.side)[0]);
        if (u.hero && u.cls === 'hunter' && side(1 - u.side).length) hit({ ...u, hero: false, name: 'Ton familier', atk: u.atk * .3, crit: .1 }, tgt.hp > 0 ? tgt : side(1 - u.side)[0]);
        if (u.hero && u.cls === 'druid' && u.acts % 3 === 0 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + Math.round(u.max * .06 * HPACE));
        if (u.hero && u.cls === 'warlock' && side(1 - u.side).length) { const e = side(1 - u.side); hit({ ...u, hero: false, name: 'Ton diablotin', atk: u.atk * .25, crit: .1 }, e[Math.floor(Math.random() * e.length)]); }
      }
    }
    snap();
  }
  const over = () => !side(0).length || !side(1).length || round >= MAXR;
  // actions possibles au moment clé
  function actions() {
    const a = [];
    if (H.hp > 0 && !st.spellUsed && KEY_SPELLS[H.cls]) a.push({ id: 'spell', ...KEY_SPELLS[H.cls] });
    if (H.hp > 0 && st.potion) a.push({ id: 'potion', name: 'Boire une potion', icon: 'potion', desc: 'Tu récupères 50 % de ta vie.' });
    if (healer() && !st.focus) a.push({ id: 'focus', name: 'Abattre le soigneur', icon: 'heal', desc: `Ton escouade interrompt ${healer().name} et ne frappe plus que lui.` });
    return a;
  }
  function act(id) {
    if (id === 'potion' && st.potion && H.hp > 0) { st.potion = false; st.potionUsed = true; const n = Math.round(H.max * .5); H.hp = Math.min(H.max, H.hp + n); say('Tu bois ta potion : +50 % de vie !', 'key', { side: 0 }); }
    if (id === 'focus' && healer()) { st.focus = true; healer().stun = Math.max(healer().stun, 1); say(`« Sur ${healer().name} ! » Ton escouade se jette sur le soigneur.`, 'key', { side: 0 }); }
    if (id === 'spell' && H.hp > 0 && !st.spellUsed) {
      st.spellUsed = true;
      const low = () => side(1).sort((a, b) => a.hp - b.hp)[0];
      const name = KEY_SPELLS[H.cls].name;
      say(`${name} !`, 'key', { side: 0 });
      if (H.cls === 'warrior') hit(H, low(), 1.9);
      if (H.cls === 'rogue') hit(H, low(), 1.2, true);
      if (H.cls === 'hunter') { const f = low(); hit(H, f, 1.4); const g = f.hp > 0 ? f : low(); if (g) hit({ ...H, hero: false, name: 'Ton familier', atk: H.atk * .5 }, g); }
      if (H.cls === 'druid') { H.hp = Math.min(H.max, H.hp + Math.round(H.max * .3)); hit(H, strongest(), 1.1); }
      if (H.cls === 'mage') side(1).forEach(f => hit({ ...H, hero: false, name: 'Blizzard' }, f, .6));
      if (H.cls === 'warlock') { const n = hit(H, strongest(), 1.5); H.hp = Math.min(H.max, H.hp + Math.round(n * .8)); }
      if (H.cls === 'paladin') { const f = healer() || strongest(); f.stun = 2; }
      if (H.cls === 'priest') side(0).forEach(m => { m.hp = Math.min(m.max, m.hp + Math.round(m.max * .25)); });
      if (H.cls === 'shaman') { const f = healer() || strongest(); hit(H, f, 1.2); if (f.hp > 0) f.stun = Math.max(f.stun, 1); }
    }
    snap();
  }
  function run(n) { for (let i = 0; i < n && !over(); i++) doRound(); }
  function result() {
    const pct = s => units.filter(u => u.side === s).reduce((a, u) => a + u.hp / u.max, 0);
    const win = side(1).length === 0 || (side(0).length > 0 && pct(0) >= pct(1));
    return { win, log, units, potionUsed: !!st.potionUsed, rounds: round };
  }
  return { units, log, run, act, actions, over, result, get round() { return round; } };
}
// Combat complet d'un coup (simulations) : action automatique au moment clé
export function fight(o) {
  const b = createBattle(o);
  b.run(KEY_ROUND);
  if (!b.over()) { const a = b.actions(); const pick = o.action === 'auto' ? a[0] : a.find(x => x.id === o.action); if (pick) b.act(pick.id); }
  b.run(MAXR);
  return b.result();
}

/* ---------- Les escouades d'une scène ---------- */
// Compositions adverses : tirées à chaque scène et affichées avant le choix
export const COMPS = [['tank', 'dps', 'heal'], ['tank', 'dps', 'heal'], ['dps', 'dps', 'heal'], ['tank', 'dps', 'dps'], ['dps', 'control', 'heal'], ['tank', 'control', 'dps'], ['dps', 'dps', 'control']];
// équilibrage par simulation : chaque composition, jouée au hasard, est aussi difficile que tank/dps/soigneur
export const COMP_K = globalThis.__compK ?? { 'dps,dps,heal': 1.03, 'tank,dps,dps': .985, 'dps,control,heal': 1.025, 'tank,control,dps': .965, 'dps,dps,control': .955 };
export const pickComp = () => COMPS[Math.floor(Math.random() * COMPS.length)];
export function squads(c, bg, comp = pickComp()) {
  const L = levelOf(c.xp).level, r = rankOf(c);
  const tier = r <= 5 ? 0 : r <= 9 ? 1 : r <= 13 ? 2 : 3;
  const mult = 1 + tier * .05;
  const party = (c.party || []).map(id => c.recruits.find(r => r.id === id)).filter(Boolean).slice(0, 2);
  // un héros prêtre soigne déjà : ses alliés par défaut sont alors deux combattants
  const def = bg.allies[c.faction].map(([n, role]) => c.cls === 'priest' && role === 'heal' ? npc(bg.allies[c.faction][0][0], 'dps', 0, L, 1, 0) : npc(n, role, 0, L, 1, 0));
  const allies = [...party.map(r => recruitUnit(c, r)), ...def].slice(0, 2);
  // appariement sur l'équipement : plus ton héros est équipé, plus l'escouade d'en face l'est aussi (en partie seulement)
  const st = stats(c), gear = st.sta + st[mainStat(c)] + (st.res || 0) * RES_W - 2 * (2 + L);
  // au-dessus de l'équipement normal de son niveau, elle suit de moins près : une belle pièce doit toujours aider
  const flat = x => x > 100 ? 100 + (x - 100) * GEAR_HI : x, gx = Math.max(0, gear - 20), g0 = Math.max(100, 10.7 * budgetOf(Math.max(4, L - 3)) - 20);
  const gearK = 1 + GEAR_K * (gx <= g0 ? flat(gx) : flat(g0) + (gx - g0) * GEAR_OVER);
  const luck = .82 + Math.random() * .36; // chaque manche, l'escouade adverse est plus ou moins en forme
  // Escouade adverse : 3 combattants de l'autre faction, tirés comme des recrues.
  // Elle se renforce avec ton rang et avec la qualité de tes propres recrues (appariement).
  const other = { faction: c.faction === 'A' ? 'H' : 'A', xp: c.xp, recruits: [], bastion: {} };
  const ours = party.reduce((a, r) => a + (r.q - 2), 0);
  const foeQ = Math.min(5, 2 + tier);
  const foes = comp.map(role => {
    let r; for (let i = 0; i < 60; i++) { r = rollCandidate(other); if (recruitInfo(r).S.role === role) break; }
    r.q = foeQ; r.id = 'f' + Math.random().toString(36).slice(2, 9);
    const u = recruitUnit(c, r); const k = FOE_BASE * mult * (TIER_K[tier] ?? 1) * gearK * luck * (1 + ours * .015) * (COMP_K[comp.join()] ?? 1);
    return { ...u, side: 1, name: `${r.name} (${recruitInfo(r).K.name})`, max: Math.round(u.max * k), hp: Math.round(u.max * k), atk: u.atk * k, res: tier * 3 };
  });
  return { allies, foes };
}
// calibré par simulation : ~45 % de victoires avec les alliés par défaut, ~60 % avec deux recrues vertes, ~70 % en violet
// rangs 6 et plus : les escouades d'en face sont de meilleure qualité, ce facteur garde le même taux de victoires qu'aux premiers rangs
const TIER_K = globalThis.__tierK ?? [1, .83, .69, .61];
// au-delà de 100 points d'équipement : pente réglée sur des parties jouées jusqu'au bout (55 à 75 % de manches gagnées, du niveau 35 aux raids)
const GEAR_HI = globalThis.__gearHi ?? .8;
const GEAR_OVER = globalThis.__gearOv ?? .55, RES_W = globalThis.__resW ?? .5;   // l'équipement des recrues, lui, ne renforce jamais l'escouade d'en face : les équiper aide toujours
const FOE_BASE = globalThis.__foeBase ?? 1.4, GEAR_K = globalThis.__gearK ?? .0025;
// une victoire ~160 d'honneur ; chaque scène gagnée compte, même dans la défaite
export const honorFor = (win, scenes) => (win ? 120 : 30) + 20 * scenes;

/* ---------- Scènes narratives ---------- */
// Un match = 3 scènes au plus (une par étape), tirées parmi celles du champ de bataille. Victoire : 2 scènes ; à 2-0, le match s'arrête.
// `recent` : scènes jouées récemment, évitées tant qu'il en reste d'autres à cette étape
export function pickScenes(bg, f, recent = []) {
  const all = bg.scenes?.[f] || [];
  return [1, 2, 3].map(s => { const l = all.filter(x => x.stage === s), fresh = l.filter(x => !recent.includes(x.id)), p = fresh.length ? fresh : l; return p[Math.floor(Math.random() * p.length)]; }).filter(Boolean);
}
// Rôle tenu par le héros ou un allié (pour les bonus de choix)
const roleOf = u => u.hero ? (u.cls === 'priest' ? 'heal' : 'dps') : u.role;
export function roleHolder(units, role) { return units.find(u => !u.hero && roleOf(u) === role) || units.find(u => u.hero && roleOf(u) === role) || null; }
// Fusionne les effets d'un choix : multiplicateurs multipliés, soins et boucliers additionnés
export function mergeMods(...ms) {
  const o = {};
  ms.filter(Boolean).forEach(m => Object.entries(m).forEach(([k, v]) => {
    if (['out', 'inn', 'foeOut', 'foeHp'].includes(k)) o[k] = (o[k] || 1) * v;
    else if (['hot', 'shield'].includes(k)) o[k] = (o[k] || 0) + v;
    else if (k === 'stun') o[k] = o[k] === 'all' || v === 'all' ? 'all' : v;
    else o[k] = v;
  }));
  return o;
}
// Effets d'un choix pour cette escouade (bonus si quelqu'un tient le rôle)
// Lecture de la composition adverse : un choix adapté à ce qu'il y a en face donne un bonus
export const READS = {
  noheal: 'Personne pour les soigner : ta pression paie.',
  heal: 'Leur soigneur neutralisé d\'entrée : ils s\'effondrent plus vite.',
  burst: 'Face à tant d\'attaquants, rester groupé limite les dégâts.',
  control: 'Tu frappes avant que leur contrôleur ne réagisse.'
};
export function readComp(choice, foes) {
  if (!foes) return [];
  const m = choice.mods || {}, roles = foes.map(f => f.role), has = r => roles.includes(r);
  const atk = roles.filter(r => r === 'dps' || r === 'control').length;
  const out = [];
  if (!has('heal') && ((m.out || 1) >= 1.1 || m.foeHp)) out.push(['noheal', { out: 1.15 }]);
  if (has('heal') && m.stun === 'heal') out.push(['heal', { out: 1.12 }]);
  if (atk >= 2 && ((m.inn || 1) < 1 || m.hot || m.shield)) out.push(['burst', { inn: .85 }]);
  if (has('control') && m.first) out.push(['control', { inn: .88, out: 1.05 }]);
  return out;
}
export function choiceMods(choice, team, momentum = 0, foes = null) {
  const who = choice.role ? roleHolder(team, choice.role) : null, reads = readComp(choice, foes);
  return { mods: mergeMods(choice.mods, who ? choice.bonus : null, momentum ? { out: 1 + .05 * momentum } : null, ...reads.map(r => r[1])), who, reads: reads.map(r => READS[r[0]]) };
}
