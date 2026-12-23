// Nouvelle Partie+ : une seconde campagne, jouée par un nouveau héros (c.ng) avec les textes de data/ng/.
// Ses unités gardent les mêmes identifiants (a1-01…) que celles de la première partie : décors, zones et récompenses suivent.
// D.units, D.unitById et D.dungeons désignent toujours la campagne du héros joué : useCampaign(c) fait la bascule.
// c.ng = { from, mode, trial, rival: { name, race, sex, cls, faction, level }, known, titles, mounts, craft, story, seal, tr }
import { D, S, addDocs, newChar, xpAt, levelOf, titleOptions, mountOwned, questDone, unitDone, raidDone, giveItem, saveLocal } from './game.js';

export const NG_IDS = ['a1-01', 'a1-02', 'a1-03'];
let RAW = null; const COPY = {};
export function ngInit(d, story, units) {
  RAW = { units, dungeons: d?.dungeons || {}, plan: d?.plan || [], story: story?.scenes || [] };
  D.ng = { units, plan: RAW.plan };
  if (d?.grammar && D.grammar) D.grammar.points.push(...d.grammar);
}
export const isNg = c => !!c?.ng;
// Accords : {r:il¦elle} suit la voix du Rival, {h:seul¦seule} celle du nouveau héros
export const agree = (s, r, h) => s.replace(/\{([rh]):([^{}¦]*)¦([^{}]*)\}/g, (_, k, m, f) => ((k === 'r' ? r : h) === 'f' ? f : m));
function campaign(sex) {
  if (COPY[sex]) return COPY[sex];
  const o = JSON.parse(agree(JSON.stringify({ u: RAW.units, d: RAW.dungeons }), sex, 'm'));
  o.u.forEach(u => {
    u.quests.forEach(q => q.co?.lines.forEach(l => { if (l.v === 'R') { l.v = sex; if (sex === 'f') l.km = l.km.replace(/បាទ/g, 'ចាស'); } }));
    addDocs(u, {});
  });
  return COPY[sex] = { units: o.u, byId: Object.fromEntries(o.u.map(u => [u.id, u])), dungeons: { ...D.base.dungeons, ...o.d } };
}
export function useCampaign(c) {
  if (!D.base) return;
  const n = c?.ng && RAW?.units.length ? campaign(c.ng.rival.sex) : D.base; if (D.units === n.units) return;
  D.units = n.units; D.unitById = n.byId; D.dungeons = n.dungeons;
}
// Unités dont le héros connait les mots (jeux des métiers, bibliothèque, auberge) ; en NG+, celles de la première partie comptent aussi
export const wordUnits = c => {
  const got = D.units.filter(u => u.quests.some(q => c.stars[`${u.id}.${q.id}`]));
  return c.ng ? [...D.base.units.filter(u => c.ng.known.includes(u.id)), ...got] : got;
};
// L'ancien héros et le nouveau : ils partagent la Stèle, le courrier du jour et le coffre de la semaine
export const twins = c => { const root = c.ng?.from || c.id; return S.chars.filter(x => x !== c && (x.ng?.from || x.id) === root); };
export const ngReady = c => !!RAW?.units.length && !c.ng && !!c.exam?.a2?.passed && raidDone(c, 'aq40');
export const ngChild = c => S.chars.find(x => x.ng?.from === c.id && !x.ng.trial);
export const scenes = (c, id) => { const s = RAW.story.find(x => x.id === id); return s && JSON.parse(agree(JSON.stringify(s), c.ng.rival.sex, c.sex)); };
export const sceneAfter = u => RAW.story.find(s => s.after === u)?.id;
export const sceneList = () => RAW.story;

/* ---------- L'Héritage : ce que le nouveau héros reçoit, calculé une seule fois ---------- */
export function heritage(o) {
  const score = o.exam?.a2?.best ?? (o.exam?.a1?.best || 0) / 2, half = Object.fromEntries(Object.entries(o.bastion || {}).map(([k, v]) => [k, v >> 1]).filter(([, v]) => v));
  if (Object.keys(half).length) Object.entries(D.bastion?.free || {}).forEach(([k, v]) => { half[k] = Math.max(half[k] || 0, v); });
  return { copper: Math.round((2000 + 80 * score) / 100) * 100, honor: (o.pvp?.honor || 0) >> 1, bastion: half,
    titles: titleOptions(o), mounts: (D.bastion?.mounts || []).filter(m => mountOwned(o, m)).map(m => m.id), her: [...(o.her?.own || [])], tome: o.her?.tome,
    words: Object.keys(o.mem || {}).length, craft: o.craft ? { id: o.craft.id, st: { ...o.craft.st } } : null };
}
// L'arme de famille se calcule d'après le héros joué : on la remet une fois qu'il est devenu le héros en cours
export const ngArm = c => { giveItem(c, 'hw', true); c.fresh = []; };
export function ngChar(o, { name, race, cls, sex, mode }, trial) {
  const H = heritage(o), c = newChar(name, o.faction === 'A' ? 'H' : 'A', cls, race, sex), cp = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  c.ng = { from: o.id, mode, rival: { name: o.name, race: o.race, sex: o.sex || 'm', cls: o.cls, faction: o.faction, level: levelOf(o.xp).level },
    known: D.base.units.filter(u => u.quests.some(q => questDone(o, u, q))).map(u => u.id), titles: H.titles, mounts: H.mounts, craft: H.craft, story: {}, seal: {}, tr: {} };
  if (trial) c.ng.trial = 1;
  c.xp = xpAt(2); c.copper = H.copper; c.bastion = H.bastion; c.pvp.honor = H.honor; c.mats = { wood: 6, stone: 2, iron: 2, scroll: 2 };
  if (H.her.length) c.her = { own: H.her, tome: H.tome };
  // ce que TU sais reste : écriture, alphabet, Stèle, leçons de jeu, réglages
  c.script = cp(o.script) || {}; c.scriptSkip = !!o.scriptSkip; c.opts = { ...cp(o.opts), ...(mode === 'classic' ? {} : { translit: false }) }; c.tut = cp(o.tut); c.write = cp(o.write); c.abcSeen = cp(o.abcSeen);
  if (o.mem) { c.mem = cp(o.mem); c.memAt = o.memAt; c.memT = o.memT; }
  if (o.login) c.login = cp(o.login);
  // tout ce que tu connais déjà est ouvert, sans nouvelle présentation ; les champs de bataille, eux, attendent leur niveau
  (D.path || []).forEach(p => { if (!p.when && !p.id.startsWith('bg_') && !p.id.startsWith('b_')) c.open[p.id] = 1; if (!p.id.startsWith('bg_') && p.id !== 'raids') c.known[p.id] = 1; });
  (D.path || []).filter(p => p.id.startsWith('b_')).forEach(p => { if (c.bastion[p.id.slice(2)]) c.open[p.id] = 1; });
  if (Object.keys(c.bastion).length) c.freeRec = 1;   // de quoi rouvrir la Caserne : une première recrue offerte
  else { delete c.open.bastion; delete c.known.bastion; }
  c.insignia = 0; c.arrived = 1;
  return c;
}
