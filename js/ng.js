// Nouvelle Partie+ : une seconde campagne, jouée par un nouveau héros (c.ng) avec les textes de data/ng/.
// Ses unités gardent les mêmes identifiants (a1-01…) que celles de la première partie : décors, zones et récompenses suivent.
// D.units, D.unitById et D.dungeons désignent toujours la campagne du héros joué : useCampaign(c) fait la bascule.
// c.ng = { from, mode, trial, rival: { name, race, sex, cls, faction, level }, known, titles, mounts, craft, story, seal, tr }
import { dimAll } from './oubli.js';
import { D, S, addDocs, newChar, xpAt, levelOf, titleOptions, mountOwned, questDone, unitDone, raidDone, giveItem, saveLocal, profOf, herSync, leg, herHas, herTomes } from './game.js';

const ids = (a, n) => Array.from({ length: n }, (_, i) => `${a}-${String(i + 1).padStart(2, '0')}`);
export const NG_IDS = [...ids('a1', 10), ...ids('a2', 12)];   // acte 1 : dix unités ; acte 2 : douze lettres du Rival (une quête, un donjon, la lettre à compléter)
export const SEA_IDS = ['b1-01', 'b1-02'];   // acte 3 (B1) : une unité par escale, rangée à part dans D.sea
let RAW = null; const COPY = {};
export function ngInit(d, story, all) {
  const units = all.filter(u => !u.sea), sea = all.filter(u => u.sea);
  RAW = { units, sea, dungeons: d?.dungeons || {}, plan: d?.plan || [], duel: d?.duel, duel2: d?.duel2, ally: d?.cthun, story: story?.scenes || [] };
  D.ng = { units, sea, plan: RAW.plan, signs: d?.signs || [], home: d?.home };
  if (d?.grammar && D.grammar) D.grammar.points.push(...d.grammar, ...sea.flatMap(u => u.grammar || []));
}
export const isNg = c => !!c?.ng;
// Accords : {r:il¦elle} suit la voix du Rival, {h:seul¦seule} celle du nouveau héros
// (l'un peut contenir l'autre : {r:{h:frères¦frère et sœur}¦…}, on remplace donc de l'intérieur vers l'extérieur)
export const agree = (s, r, h) => { for (let p; p !== s;) { p = s; s = s.replace(/\{([rh]):([^{}¦]*)¦([^{}¦]*)\}/g, (_, k, m, f) => ((k === 'r' ? r : h) === 'f' ? f : m)); } return s; };
function campaign(sex, hs) {
  const id = sex + hs; if (COPY[id]) return COPY[id];
  const o = JSON.parse(agree(JSON.stringify({ u: RAW.units, s: RAW.sea, d: Object.assign({}, RAW.dungeons, ...RAW.sea.map(u => u.dungeons)) }), sex, hs));
  [...o.u, ...o.s].forEach(u => {
    u.quests.forEach(q => q.co?.lines.forEach(l => { if (l.v === 'R' || l.v === 'H') { l.v = l.v === 'R' ? sex : hs; if (l.v === 'f') l.km = l.km.replace(/បាទ/g, 'ចាស'); } }));
    addDocs(u, {});
  });
  return COPY[id] = { units: o.u, sea: o.s, byId: Object.fromEntries([...o.u, ...o.s].map(u => [u.id, u])), dungeons: { ...D.base.dungeons, ...o.d } };
}
// Les métiers aussi : les six poissons, les trois mots et le cahier de la Nouvelle Partie+ (« ng ») n'existent que pour ses héros
let PR = null;
function profFor(c) {
  if (!D.prof) return; const A = D.profAll = D.profAll || D.prof, no = L => L.filter(x => !x.ng);
  PR = PR || { ...A, fish: no(A.fish), sea: no(A.sea || []), lake: no(A.lake || []), dishes: no(A.dishes), carnets: no(A.carnets), pantry: Object.fromEntries(Object.entries(A.pantry).filter(([, v]) => v[2] !== 2)) };
  D.prof = c?.ng ? A : PR;
}
export function useCampaign(c) {
  profFor(c); if (!D.base) return;
  const n = c?.ng && RAW?.units.length ? campaign(c.ng.rival.sex, c.sex === 'f' ? 'f' : 'm') : D.base; if (D.units === n.units) return;
  D.units = n.units; D.sea = n.sea || []; D.unitById = n.byId; D.dungeons = n.dungeons;
}
// Unités dont le héros connait les mots (jeux des métiers, bibliothèque, auberge) ; en NG+, celles de la première partie comptent aussi
export const wordUnits = c => {
  const got = [...D.units, ...(D.sea || [])].filter(u => u.quests.some(q => c.stars[`${u.id}.${q.id}`]));
  return c.ng ? [...D.base.units.filter(u => c.ng.known.includes(u.id)), ...got] : got;
};
// L'ancien héros et le nouveau : ils partagent la Stèle, le courrier du jour et le coffre de la semaine
export const twins = c => { const root = c.ng?.from || c.id; return S.chars.filter(x => x !== c && (x.ng?.from || x.id) === root); };
export const ngReady = c => !!RAW?.units.length && !c.ng && !!c.exam?.a2?.passed && raidDone(c, 'aq40');
export const ngChild = c => S.chars.find(x => x.ng?.from === c.id && !x.ng.trial);
export const scenes = (c, id) => { const s = RAW.story.find(x => x.id === id); return s && JSON.parse(agree(JSON.stringify(s), c.ng.rival.sex, c.sex)); };
export const sceneAfter = u => RAW.story.find(s => s.after === u)?.id;
// deux fins : on ne voit que la sienne, puis l'autre s'ouvre dans le journal (« Et si… ») une fois l'histoire finie
export const sceneList = c => RAW.story.filter(s => !s.hidden && (s.if == null || c && (c.ng.story.pick?.fin === s.if || c.ng.end)));
// Le duel : le combat (la première phase suit la classe de l'ancien héros) et les répliques du Rival
export function duelMech(c) {
  const d = RAW.duel, p1 = { ...(d.cls[c.ng.rival.cls] || d.cls.warrior) }; delete p1.from;
  return { n: d.n, tier: d.tier, mem: d.mem, mechanic: JSON.parse(agree(JSON.stringify({ id: 'phases', name: p1.name, desc: p1.desc, km: p1.km, list: [p1, d.p2, d.p3] }), c.ng.rival.sex, c.sex)) };
}
export const duelLines = (c, id = 'duel') => Object.fromEntries((scenes(c, id)?.beats || []).map(b => [b.k, b]));
// Le dernier duel (chapitre 5) et l'aide du Rival contre C'Thun
export function duel2Mech(c) {
  const d = RAW.duel2, L = JSON.parse(agree(JSON.stringify(d.list), c.ng.rival.sex, c.sex));
  return { n: d.n, tier: d.tier, mem: d.mem, mechanic: { id: 'phases', name: L[0].name, desc: L[0].desc, km: L[0].km, list: L } };
}
export const allyOf = c => RAW.ally && JSON.parse(agree(JSON.stringify(RAW.ally), c.ng.rival.sex, c.sex));
/* ---------- Acte 2 ---------- */
export const letterDone = (c, u) => !!c.ng?.letters?.[u.id];
export const act2 = u => !!u?.ng && u.act === 2;
// Questions d'examen de la même unité dans la première partie : les donjons et les raids de l'acte 2 y puisent aussi
export const baseExam = u => (D.base?.byId[u.id]?.quests || []).flatMap(q => (q.exam || []).map((it, i) => ({ ...it, key: `${u.id}.${q.id}.x${i}` })));

/* ---------- Les métiers menés à 300 : ce que l'ancien héros transmet, au départ seulement ---------- */
export const LEG_MAX = 300;
// Une ligne par métier : [clé du legs, nom, points, au maximum]. Le métier principal d'abord.
export function legRows(o) {
  const m = o.craft && D.crafts?.crafts[o.craft.id], p = profOf(o), A = D.prof, row = (k, name, sk, icon, col) => ({ k, name, sk, icon, col, ok: sk >= LEG_MAX, leg: A.legs[k] });
  return [m ? { ...row(o.craft.id, m.nm, o.craft.sk, m.ic, m.b), main: 1 } : { k: null, main: 1, name: 'Métier principal', sk: 0, icon: 'j_tent', col: '#ffb35a', ok: false }, ...['firstaid', 'fishing', 'cooking'].map(k => row(k, A.profs[k].name, p[k].sk, A.profs[k].icon, A.profs[k].color))];
}
// Les carnets passent d'un héros à l'autre : journaux, livre de cuisine, étoiles et leurs récompenses. Les points, eux, repartent de zéro.
function passBooks(c, o) {
  const P = profOf(o), p = profOf(c), cp = x => JSON.parse(JSON.stringify(x)), join = (a, b) => { Object.entries(b || {}).forEach(([k, v]) => { if (!a[k]) a[k] = cp(v); }); return a; }, take = (k, L) => L.forEach(x => { if (P[k][x] && !p[k][x]) p[k][x] = cp(P[k][x]); });
  p.titles = [...new Set([...(p.titles || []), ...(P.titles || [])])];   // récompenses déjà reçues : pas annoncées deux fois
  ['journal', 'jsea', 'jlake'].forEach(j => { p.fishing[j] = join(p.fishing[j] || {}, P.fishing[j]); });
  take('fishing', ['rod', 'turtle', 'sea4', 'lake4', 'contest', 'luna']);
  p.cooking.book = join(p.cooking.book || {}, P.cooking.book); p.cooking.carn = join(p.cooking.carn || {}, P.cooking.carn);
  take('cooking', ['apron', 'pot', 'toque', 'knife', ...(D.prof.carnets || []).map(x => x.fx)]);
  ['fishing', 'cooking', 'firstaid'].forEach(k => { if (P[k].artisan) p[k].vet = 1; });   // formation d'Artisan déjà suivie : offerte au suivant
  p.cooking.her = [...new Set([...(P.cooking.rec || []), ...Object.keys(P.cooking.book || {})])].filter(x => x !== 'banquet'); p.firstaid.her = [...(P.firstaid.rec || [])];
  herSync(c);
}
export function passLegs(c, o) {
  const R = legRows(o).filter(x => x.ok); c.ng.legs = R.map(x => x.k); const m = R.find(x => x.main); if (m && !c.craft) c.ng.no = m.k;
  passBooks(c, o); if (o.mail && !c.mail) c.mail = JSON.parse(JSON.stringify(o.mail));   // l'album de timbres passe aussi d'un héros à l'autre
}
// Héros de la Nouvelle Partie+ partis avant la v0.140 : ils reçoivent leur part une fois, d'après l'ancien héros d'aujourd'hui
export function legsLate(c) {
  const o = !c.ng.trial && S.chars.find(x => x.id === c.ng.from); c.ng.legs = []; if (!o) return;
  passLegs(c, o); if (leg(c, 'cout') && !c.inv.includes('cc')) c.ng.cc = 1;
}
// la Cape se calcule d'après le héros joué, comme l'arme : on la remet à son retour
export const lateCape = c => { if (c.ng?.cc) { delete c.ng.cc; giveItem(c, 'cc', true); saveLocal(); } };

/* ---------- L'Héritage : ce que le nouveau héros reçoit, calculé une seule fois ---------- */
export function heritage(o) {
  const score = o.exam?.a2?.best ?? (o.exam?.a1?.best || 0) / 2, B = Object.fromEntries((D.bastion?.buildings || []).map(b => [b.id, o.bastion?.[b.id] || 0]).filter(([, v]) => v));
  return { copper: Math.round((2000 + 80 * score) / 100) * 100, honor: (o.pvp?.honor || 0) >> 1, bastion: B,
    titles: titleOptions(o), mounts: (D.bastion?.mounts || []).filter(m => mountOwned(o, m)).map(m => m.id), her: o.her?.t?.l ? { t: JSON.parse(JSON.stringify(o.her.t)), tomes: o.her.tomes, heir: herHas(o, 'heir') ? o.her.heir : undefined } : null, herOld: [...(o.her?.own || [])], tomes: herTomes(o),
    words: Object.keys(o.mem || {}).length, craft: o.craft ? { id: o.craft.id, st: { ...o.craft.st } } : null };
}
// L'arme de famille se calcule d'après le héros joué : on la remet une fois qu'il est devenu le héros en cours
export const ngArm = c => { giveItem(c, 'hw', true); if (leg(c, 'cout')) giveItem(c, 'cc', true); c.fresh = []; };
export function ngChar(o, { name, race, cls, sex, mode }, trial) {
  const H = heritage(o), c = newChar(name, o.faction === 'A' ? 'H' : 'A', cls, race, sex), cp = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  c.ng = { from: o.id, mode, rival: { name: o.name, race: o.race, sex: o.sex || 'm', cls: o.cls, faction: o.faction, level: levelOf(o.xp).level },
    known: D.base.units.filter(u => u.quests.some(q => questDone(o, u, q))).map(u => u.id), titles: H.titles, mounts: H.mounts, craft: H.craft, story: {}, seal: {}, sv: 1 };
  if (trial) c.ng.trial = 1; passLegs(c, o);
  c.xp = xpAt(2); c.copper = H.copper; c.bastion = {}; dimAll(c, H.bastion); c.pvp.honor = H.honor; c.mats = { wood: 6, stone: 2, iron: 2, scroll: 2 };
  c.ng.tomes = H.tomes; c.her = { ...(H.her ? JSON.parse(JSON.stringify(H.her)) : {}), own: H.herOld }; if (H.her) c.ng.rival.lin = H.her.t.l;
  // ce que TU sais reste : écriture, alphabet, Stèle, leçons de jeu, réglages
  c.script = cp(o.script) || {}; c.scriptSkip = !!o.scriptSkip; c.opts = { ...cp(o.opts), ...(mode === 'hard' ? { translit: false } : {}) }; c.tut = cp(o.tut); c.write = cp(o.write); c.abcSeen = cp(o.abcSeen); c.rules = cp(o.rules);
  if (o.mem) { c.mem = cp(o.mem); c.memAt = o.memAt; c.memT = o.memT; }
  if (o.login) c.login = cp(o.login);
  // tout ce que tu connais déjà est ouvert, sans nouvelle présentation ; les champs de bataille, eux, attendent leur niveau
  (D.path || []).forEach(p => { if (!p.when && !p.id.startsWith('bg_') && !p.id.startsWith('b_')) c.open[p.id] = 1; if (!p.id.startsWith('bg_') && p.id !== 'raids') c.known[p.id] = 1; });
  if (!c.ng.lamps) { delete c.open.bastion; delete c.known.bastion; }   // l'ancien Bastion, éteint, se rallume plaque après plaque (js/oubli.js)
  c.insignia = 0; c.arrived = 1;
  return c;
}
