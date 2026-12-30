// Règles de jeu : données, personnages, XP, statistiques, loot, persistance locale
import { pick, shuffle, normKm, isKm, hasAudio, toast, hasMark } from './core.js';
import { dimLate } from './oubli.js';
import { NG_IDS, SEA_IDS, ngInit, useCampaign, twins, wordUnits, isNg, letterDone, act2, baseExam , legsLate } from './ng.js';
export { useCampaign, twins, wordUnits, isNg };

export const D = { units: [], sea: [], unitById: {}, classes: null, items: null, dungeons: null, script: null };
export const UNIT_IDS = ['a1-00', 'a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a1-06', 'a1-07', 'a1-08', 'a1-09', 'a1-10', 'a2-01', 'a2-02', 'a2-03', 'a2-04', 'a2-05', 'a2-06', 'a2-07', 'a2-08', 'a2-09', 'a2-10', 'a2-11', 'a2-12'];

export async function loadData() {
  // en ligne, tout arrive dans un seul fichier (dist/data.json, demandé dès l'ouverture de la page) ; sinon, fichier par fichier
  const pack = await (window.AZ?.pack || Promise.resolve(null)).catch(() => null);
  const j = p => pack?.[p] !== undefined ? Promise.resolve(pack[p]) : fetch(p).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
  const opt = (p, dflt) => j(p).catch(() => dflt);
  const [classes, items, dungeons, script, translit, tutorial, pvp, bastion, recruits, themes, changelog, grammar, exam, docs, repeat, talents, prof, a2, kmui, npcs, raids, sets, exam2, heritage, preps, path, crafts, runes, ngd, ngs, relics, b4, mine, souls, effort, souv, canon, echo, voy, mailbag, pe, ...units] = await Promise.all([
    j('data/wow/classes.json'), j('data/wow/items.json'), j('data/wow/dungeons.json'), j('data/script.json'),
    opt('data/translit.json', {}), opt('data/tutorial.json', null), opt('data/wow/pvp.json', null), opt('data/wow/bastion.json', null),
    opt('data/wow/recruits.json', null), opt('data/wow/themes.json', null), opt('data/changelog.json', []), opt('data/grammar.json', { themes: [], points: [] }), opt('data/exam/a1.json', null), opt('data/docs/a1.json', {}), opt('data/repeat.json', {}), opt('data/wow/talents.json', null),
    opt('data/wow/professions.json', null), opt('data/a2.json', null), opt('data/kmui.json', null), opt('data/wow/npcs.json', { npcs: {} }),
    opt('data/raids.json', { raids: [], frags: [] }), opt('data/wow/sets.json', {}), opt('data/exam/a2.json', null), opt('data/heritage.json', null), opt('data/exam/preps.json', { preps: [] }), opt('data/path.json', []), opt('data/wow/crafts.json', null), opt('data/wow/runes.json', null),
    opt('data/ng/ng.json', null), opt('data/ng/story.json', { scenes: [] }), opt('data/wow/relics.json', {}), opt('data/wow/bastion4.json', null), opt('data/wow/mine.json', null), opt('data/wow/souls.json', null), opt('data/wow/effort.json', null), opt('data/wow/souvenirs.json', null), opt('data/wow/canon.json', null), opt('data/wow/echo.json', null), opt('data/voyage.json', null), opt('data/wow/courrier.json', null), opt('data/pe.json', {}),
    ...UNIT_IDS.map(id => j(`data/units/${id}.json`)), ...[...NG_IDS, ...SEA_IDS].map(id => opt(`data/ng/${id}.json`, null))
  ]);
  Object.assign(D, { pe, b4, mine, souls, effort, souv, canon, echo, voy, mailbag, relics, path, crafts, runes, classes, items, dungeons, script, units, translit, tutorial, pvp, bastion, recruits, themes, changelog, grammar, exam, repeat, talents, prof, a2, kmui, npcs: npcs?.npcs || {}, raids: raids.raids, frags: raids.frags, sets, exam2, heritage, preps: preps.preps });
  ngInit(ngd, ngs, units.splice(UNIT_IDS.length).filter(Boolean));   // Nouvelle Partie+ : unités, donjons héroïques, histoire du Rival
  units.forEach(u => D.unitById[u.id] = u); buildArsenal();
  if (prof?.cannes) { const T = s => s && s.replace(/\{canne:(\w+)\}/g, (_, id) => rodText(id)); prof.inn.rep.forEach(r => { r[2] = T(r[2]); }); prof.journal.forEach(x => { x.desc = T(x.desc); }); }
  // Raids : chacun se comporte comme une unité (quête d'accès, questions inédites, un donjon : le raid)
  D.raidUnits = [...raids.raids, raids.final].filter(Boolean).map(r => ({ id: 'r-' + r.id, raid: r, code: r.code, title: r.name, levels: [59, 60], zone: r.zone, dungeon: r.id, lexicon: [], quests: [r.quest || { id: 'acc', title: '', items: [], exam: [] }, { id: 'n', title: 'Questions du raid', items: [], exam: r.new }], elite: { name: r.name } }));
  // Compréhension écrite (ce) et orale (co) de chaque quête : un document, plusieurs questions, ajoutées à la fin de la leçon
  [...units, ...D.raidUnits].forEach(u => addDocs(u, docs));
  D.base = { units: D.units, byId: D.unitById, dungeons: D.dungeons };
}
// Compréhension écrite (ce) et orale (co) : un document, plusieurs questions, ajoutées à la fin de la leçon
export function addDocs(u, docs) {
  u.quests.forEach(q => {
    if (q._docs) return; q._docs = true;
    const dq = docs[u.id]?.[q.id]; if (dq) { q.ce = q.ce || dq.ce; q.co = q.co || dq.co; }
    // km : textes khmers des modes Hardcore (A2), la bonne réponse étant toujours la première
    const kmOf = (x, extra) => x.km ? { km: { q: x.km.q, opts: x.km.opts, a: x.km.opts[0], ...extra } } : {};
    const kn = n => String(n).replace(/\d/g, d => '០១២៣៤៥៦៧៨៩'[d]);   // chiffres khmers (en-têtes du Hardcore)
    if (q.ce) q.ce.qs.forEach((x, i) => q.items.push({ t: 'r', doc: q.ce.doc, q: x.q, opts: x.opts, a: x.opts[0], docTitle: `Compréhension écrite · question ${i + 1}/${q.ce.qs.length}`,
      ...kmOf(x, { docTitle: `ការអាន · សំណួរ ${kn(i + 1)}/${kn(q.ce.qs.length)}` }) }));
    if (q.co) q.co.qs.forEach((x, i) => q.items.push({ t: 'cv', title: q.co.title, lines: q.co.lines, q: x.q, opts: x.opts, a: x.opts[0], noAuto: i > 0, docTitle: `${q.co.title} · question ${i + 1}/${q.co.qs.length}`,
      ...kmOf(x, q.co.km?.title ? { title: q.co.km.title, docTitle: `${q.co.km.title} · សំណួរ ${kn(i + 1)}/${kn(q.co.qs.length)}` } : {}) }));
  });
}

/* ---------- Points de grammaire ---------- */
// Les fiches de la Nouvelle Partie+ (ng) n'existent que pour ses héros ; ils connaissent déjà celles des unités faites avant (c.ng.known)
export const gramPts = () => (D.grammar?.points || []).filter(p => !p.ng || isNg(me()));
export const gramOfQuest = (u, q) => gramPts().filter(p => !p.ng === !u.ng && p.unit === u.id && p.quest === q.id);
export const gramOfUnit = u => gramPts().filter(p => !p.ng === !u.ng && p.unit === u.id);
// débloquée en acceptant la quête (ou si la quête était déjà faite avant l'arrivée des fiches)
export const gramGot = (c, p) => c.ng && !p.ng ? c.ng.known.includes(p.unit) : !!c.gram?.[p.id] || !!c.stars?.[`${p.unit}.${p.quest}`];
export const gramTheme = id => (D.grammar?.themes || []).find(t => t[0] === id)?.[1] || '';
// Fiches débloquées sur lesquelles portent des quêtes (révision avant un élite ou un boss)
export const gramForPool = (c, u, pool) => gramPts().filter(p => !p.ng === !u.ng && p.unit === u.id && (pool || []).includes(p.quest) && gramGot(c, p));
// Fiche à rappeler après une erreur : la question doit contenir un de ses mots repères
export function gramForItem(c, it) {
  if (!it?.key) return null;
  const [uid, qid] = it.key.split('.');
  const txt = JSON.stringify([it.q, it.a, it.fix, it.words, it.say, it.line, it.opts]);
  const has = p => (p.marks || []).some(m => hasMark(txt, m));
  const ng = isNg(c), ok = gramPts().filter(p => gramGot(c, p) && (ng && !p.ng || p.unit <= uid) && has(p)), here = ok.filter(p => !p.ng === !ng);
  return here.find(p => p.unit === uid && p.quest === qid) || here.find(p => p.unit === uid) || ok[ok.length - 1] || null;
}

/* ---------- Stockage local ---------- */
const KEY = 'azk1';
export let S = { v: 1, chars: [], cur: null };
export function loadLocal() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.chars) S = s; } catch { } return S; }
let saveKo = false;
export function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveKo = false; }
  catch { if (!saveKo) { saveKo = true; toast('⚠️ La partie n\'a pas pu être enregistrée sur ce téléphone (mémoire pleine ?). Copie ton code de sauvegarde dans les Options.', 6500); } }
}
export const me = () => S.chars.find(c => c.id === S.cur) || null;

// Mise à niveau des anciennes sauvegardes : l'ancienne zone d'écriture comptait par chapitre,
// la nouvelle compte par leçon. Un chapitre validé valide toutes ses leçons.
// ---- Ton chemin : une mécanique est ouverte par son niveau (ou sa condition), et le reste pour toujours
export function featOpen(c, id) {
  if (c.open?.[id]) return true;
  const p = D.path?.find(x => x.id === id); return !p || pathMet(c, p, p.lvl);
}
function pathMet(c, p, lvl) {
  if (!p.when) return levelOf(c.xp).level >= lvl;
  if (p.when === 'talents') return !!D.talents && talentPts(c) > 0;
  if (p.when === 'a2') return !!(c.exam?.a1?.passed || c.a2?.mode);
  if (p.when === 'sea') return (!!c.a2?.mode || !!c.ng?.duel) && (c.prof?.fishing?.sk || 0) >= 150;
  if (p.when === 'aart' || p.when === 'kart') return (!!c.a2?.mode || !!c.ng?.duel) && (c.prof?.[p.when === 'aart' ? 'firstaid' : 'cooking']?.sk || 0) >= 150;
  if (p.when === 'legs') return !!c.a2?.mode && !c.ng;
  if (p.when === 'lake') return !!c.prof?.fishing?.artisan && (c.prof.fishing.sk || 0) >= 200;
  if (p.when === 'her') return (!!c.a2?.mode || !!c.ng) && !!D.heritage && herN(c) > 0;
  if (p.when === 'raids') return !!c.a2?.mode && levelOf(c.xp).level >= 60 && D.units.every(u => unitDone(c, u));
  return false;
}
// Héros créés avant ce calendrier : ils gardent tout ce qu'ils avaient, sans annonce pour ce qu'ils connaissent déjà
function pathInit(c) {
  if (c.open || !D.path?.length || !D.units?.length) return;
  c.open = {}; c.known = {};
  D.path.forEach(p => { if (pathMet(c, p, p.old)) { c.open[p.id] = 1; if (!p.fresh) c.known[p.id] = 1; } });
}
/* ---------- Peuples ----------
   c.race et c.sex ; les héros créés avant la v0.97 étaient tous humains ou orcs : ils gardent ce peuple s'il existe
   pour leur classe dans Classic, sinon le premier peuple possible du même camp, et peuvent en changer une fois (c.raceFree). */
export const raceOf = c => D.classes.races?.[c.race] || null;
export const raceName = c => { const r = raceOf(c); return r ? (c.sex === 'f' ? r.nameF : r.name) : D.classes.factions[c.faction].race; };
export const clsName = c => { const k = D.classes.classes[c.cls]; return c.sex === 'f' && k.nameF ? k.nameF : k.name; };
export const racesFor = c => D.classes.factions[c.faction].races.filter(r => D.classes.races[r].classes.includes(c.cls));
const gift = c => globalThis.__noRace ? null : c.race;   // __noRace : comparaisons « avec / sans don » (tests)
export const raceGift = gift;
function raceInit(c) {
  if (!D.classes?.races || !c.cls) return;
  if (!c.race) { const L = racesFor(c), d = c.faction === 'H' ? 'orc' : 'human'; c.race = L.includes(d) ? d : L[0]; if (c.xp || Object.keys(c.stars || {}).length) c.raceFree = 1; }
  c.sex = c.sex || 'm';
}
// Tauren : les mots solides de la Stèle donnent des points de vie (5 %, puis 1 % tous les 50 mots, jusqu'à 12 %)
const solidN = c => c.mem ? Object.values(c.mem).reduce((n, v) => n + (v[0] >= '3'), 0) : 0;
export const taurenHp = c => gift(c) === 'tauren' ? Math.min(.12, .05 + .01 * Math.floor(solidN(c) / 50)) : 0;
// Don de race dans les leçons : une part d'XP par bonne réponse du bon genre (premier essai), plafonnée
export const VOCAB = ['c', 'p', 'num', 's'], WRITE = ['t', 'd', 'o', 'w'], LISTEN = ['l', 'dlg', 'cv', 'd'], GRAM = ['g', 'e', 'o'];
export const RACE_XP = { human: { types: ['dlg'], per: .03 }, dwarf: { types: WRITE, per: .02 }, nightelf: { types: ['l', 'd', 'cv'], per: .02 }, gnome: { types: GRAM, per: .02 }, troll: { types: VOCAB, per: .02 }, undead: { fixed: 1, per: .02 } };
export const RACE_CAP = .06, ORC_DAY = .12, TAUREN_WORD = .01, TAUREN_CAP = .12;

export function migrate(c) {
  useCampaign(c); try { return migrate0(c); } finally { useCampaign(me()); }
}
// v0.98.3 : le Hardcore assisté n'a plus de bouton de traduction. Une unité finie sans jamais traduire comptait comme Hardcore : elle le garde.
function sealInit(c) { [c?.a2, c?.ng].forEach(o => { if (!o || o.sv) return; o.sv = 1; Object.keys(o.seal || {}).forEach(id => { const u = D.unitById[id]; if (o.seal[id] === 1 && !o.tr?.[id] && u && unitDone(c, u)) o.seal[id] = 2; }); delete o.tr; }); }
function migrate0(c) {
  c.her = c.her || {};
  [['wi7h', '6fl3'], ['btn7', '109l']].forEach(([x, y]) => { if (c.mem?.[x]) { c.mem[y] = c.mem[y] || c.mem[x]; delete c.mem[x]; } });   // « pain » : នំបុ័ង corrigé en នំប៉័ង, le mot garde sa place dans la Stèle
  if (c && c.xk !== XPK) { const k = XPK / (c.xk || 1), up = v => Math.round((v || 0) * k); c.xp = up(c.xp); if (c.rested) c.rested = up(c.rested); if (c.newsXp != null) c.newsXp = up(c.newsXp); if (c.due?.xp) c.due.xp = up(c.due.xp); c.xk = XPK; }   // nouvelle échelle : même niveau, même barre
  if (c) sealInit(c);
  if (c) pathInit(c);
  if (c) raceInit(c);
  if (c?.ng && !c.ng.legs && D.prof) legsLate(c);
  if (c?.ng && c.craft && D.echo) echoLate(c);
  if (c?.ng && !c.ng.dim && D.ng?.signs?.length && c.bastion) dimLate(c, S.chars.find(x => x.id === c.ng.from));
  if (c && D.units?.length && D.talents) { talentsCheck(c); if (c.recruits) syncVoidwalker(c); }
  // v0.105 : les unités demandent un niveau d'entrée. Un ancien héros en retard sur son unité y est amené d'office.
  if (c && c.xpv !== 2 && D.units?.length) { c.xpv = 2; const u = Object.keys(c.stars || {}).length && curUnit(c); if (u && (isA1(u) || c.a2?.mode)) c.xp = Math.max(c.xp, xpAt(u.levels[0])); if (c.a2) delete c.a2.capCp; delete c.capCp; }
  if (c && !Number.isFinite(c.copper)) c.copper = 0;   // réparation : une vente à prix « NaN » (v0.53.0 et avant) rendait la bourse illisible
  if (!c || !c.script || !D.script?.lessons) return c;
  for (const [ch, lessons] of Object.entries(D.script.lessons)) {
    const st = c.script[ch];
    if (typeof st === 'number' && st > 0) { lessons.forEach(([id]) => { c.script[id] = Math.max(c.script[id] || 0, st); }); delete c.script[ch]; }
  }
  c.tips = c.tips || {};
  c.pvp = c.pvp || { honor: 0, tokens: 5, wins: {}, played: 0, won: 0 }; // cadeau de bienvenue pour les personnages déjà avancés
  if (D.pvp) c.pvp.tokens = Math.min(c.pvp.tokens, D.pvp.tokenCap); // plafond passé de 10 à 3
  c.bag = c.bag || {};
  // Bastion : les anciens personnages reçoivent les matériaux de ce qu'ils ont déjà accompli
  if (!c.mats) {
    const n = pre => Object.keys(c.kills || {}).filter(k => pre(k)).length;
    c.mats = { wood: 3 * Object.values(c.stars || {}).filter(v => v > 0).length, stone: 4 * n(k => k.endsWith('.elite')),
      iron: 2 * n(k => !k.endsWith('.elite')), scroll: 2 * Object.values(c.script || {}).filter(v => v > 0).length };
  }
  c.bastion = c.bastion || {};
  grantFree(c);
  c.recruits = c.recruits || []; c.party = c.party || []; c.board = c.board || null;
  // insignes de vaillance : les anciens personnages reçoivent ceux de leurs exploits passés
  // examen final : Karazhan (v0.34.0) est devenu le Repaire de la Voile sanglante, ses récompenses ont changé de nom
  const REN = { kara_tabard: 'bb_tabard', kara_ring: 'admiral_ring', atiesh: 'preah_khan' };
  c.inv = (c.inv || []).map(k => REN[k] || k); c.fresh = (c.fresh || []).map(k => REN[k] || k);
  Object.keys(c.eq || {}).forEach(sl => { if (REN[c.eq[sl]]) c.eq[sl] = REN[c.eq[sl]]; });
  if (c.mount === 'midnight') c.mount = 'tiger';
  // réparation (v0.80.1) : l'app fermée sur le relevé de notes de l'examen marquait le palier sans donner son objet ; rendu une seule fois
  const X1 = c.exam?.a1;
  if (X1 && !X1.itemsOk && D.exam?.tiers) {
    if (!c.due) D.exam.tiers.forEach(t => { if (t.item && (X1.tiers || []).includes(t.id) && !c.inv.includes(t.item)) giveItem(c, t.item); });
    X1.itemsOk = 1;
  }
  if (c.insignia == null) c.insignia = Object.keys(c.kills || {}).length + Object.values(c.stars || {}).filter(v => v >= 3).length;
  return c;
}

export function newChar(name, faction, cls, race, sex) {
  const c = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, faction, cls, race, sex: sex || 'm', xp: 0, xpv: 2, xk: XPK, copper: 0, created: new Date().toISOString().slice(0, 10),
    stars: {}, kills: {}, inv: [], eq: {}, errors: {}, script: {}, scriptSkip: false,
    opts: { translit: false }, dungeonsDone: 0, lastBackup: null,
    pvp: { honor: 0, tokens: 0, wins: {}, played: 0, won: 0 }, bag: {},
    mats: { wood: 0, stone: 0, iron: 0, scroll: 0 }, bastion: {}, mount: null, insignia: 0, open: {}, known: {}, recruits: [], party: [], board: null, tips: {}, her: {}
  };
  D.classes.classes[cls].start.forEach(k => giveItem(c, k, true));
  c.fresh = []; raceInit(c);
  return c;
}

/* ---------- Niveaux et XP ---------- */
export const MAX_LEVEL = 60;
// v0.123 : toute l'XP compte quinze fois plus (besoins et gains), pour de plus beaux nombres. La vitesse ne change pas.
// c.xk garde l'échelle de la sauvegarde : si elle diffère, migrate convertit une fois pour toutes (héros existants, anciens codes).
export const XPK = 15;
export const xpToNext = L => XPK * (100 + (L - 1) * 40);
export const xpf = n => Math.round(n || 0).toLocaleString('fr-FR');   // « 12 480 »
export function levelOf(xp) { let L = 1; while (L < MAX_LEVEL && xp >= xpToNext(L)) { xp -= xpToNext(L); L++; } return { level: L, into: xp, need: xpToNext(L) }; }
export function xpBudget(u) { let t = 0; for (let L = u.levels[0]; L < u.levels[1]; L++) t += xpToNext(L); return t; }
// Part de XP : 60 % pour les quêtes, 15 % pour l'élite, 25 % pour le donjon
export const dungeonOf = (c, u) => fac(c, u.dungeon) || null;
export function rewardXP(u, kind, c) {
  const b = u.sea ? D.voy.xpUnit : xpBudget(u), nb = D.dungeons[c ? dungeonOf(c, u) : '']?.bosses.length;
  if (kind === 'text') return Math.round(b * .06);   // production écrite : un petit plus, hors du compte de l'unité
  if (u.sea) return kind === 'quest' ? Math.round(b * .45 / u.quests.length) : kind === 'elite' ? Math.round(b * .1) : kind === 'boss' ? Math.round(b * .3 / (nb || 3)) : 10 * XPK;   // acte 3 : la traversée a déjà donné 15 %
  if (act2(u)) return kind === 'quest' ? Math.round(b * .35) : kind === 'letter' ? Math.round(b * .1) : kind === 'boss' ? Math.round(b * .55 / (nb || 3)) : kind === 'elite' ? Math.round(b * .15) : 10 * XPK;   // acte 2 de la NP+ : une quête, un donjon, une lettre
  if (kind === 'quest') return Math.round(b * .60 / u.quests.length);
  if (kind === 'elite') return Math.round(b * (u.dungeon ? .15 : .40));
  if (kind === 'boss') return Math.round(b * .25 / (D.dungeons[c ? dungeonOf(c, u) : '']?.bosses.length || 4));
  return 10 * XPK;
}
// v0.105 : le chemin principal suffit avec 2 étoiles en moyenne, sans aucun bonus. Seule une série de quêtes à 1 étoile peut laisser un manque.
export const starMult = st => [0, .6, 1.05, 1.15][st] || 0;
export const fightMult = st => [0, .8, 1, 1.05][st] || 1;                       // élites et boss

/* Rythme (v0.105). L'unité en cours fixe deux niveaux : celui de l'entrée et celui de la sortie.
   En retard (l'unité suivante attend un niveau que le héros n'a pas) : toute l'XP compte double, c'est l'issue de secours.
   En avance (le niveau de sortie est déjà atteint) : l'XP baisse par paliers, comme dans WoW, et le reste devient de l'or. Jamais de plafond. */
export const xpAt = L => { let t = 0; for (let i = 1; i < L; i++) t += xpToNext(i); return t; };
export const unitStarted = (c, u) => !!u?.quests?.some(q => (c.stars[`${u.id}.${q.id}`] || 0) > 0);
export function curUnit(c) {
  const un = p => { const u = D.unitById[p.id]; return !(u && unitDone(c, u)); };
  if (c.ng) return (D.ng?.plan || []).find(un) || null;
  return D.units.filter(isA1).find(un) || (c.a2?.mode ? a2Cur(c) : D.a2?.units?.[0]) || null;
}
// unité fermée faute de niveau : la précédente est finie, aucune quête n'est commencée, et le niveau d'entrée manque
export const lvlShort = (c, u) => !u || unitStarted(c, u) ? 0 : Math.max(0, xpAt(u.levels[0]) - c.xp);
export function xpPace(c) {
  const u = curUnit(c), L = levelOf(c.xp).level; if (!u || L >= MAX_LEVEL) return { k: 1, u };
  if (lvlLocked(c, D.units.findIndex(x => x.id === u.id))) return { k: 2, u };
  const d = L - u.levels[1]; return { k: d < 0 ? 1 : d === 0 ? .5 : d === 1 ? .25 : .1, u };
}
// part du jour d'une activité annexe : entière la première fois, puis la moitié, puis un quart
export const dayShare = (c, id, use = true) => { const d = new Date().toDateString(), o = c.xpd?.d === d ? c.xpd : { d }, n = o[id] || 0; if (use) c.xpd = { ...o, [id]: n + 1 }; return [1, .5][n] || .25; };
export const sideXP = (c, id, share, min, use) => Math.round(Math.max(min * XPK, levelOf(c.xp).need * share) * dayShare(c, id, use));   // min : en XP d'avant l'échelle

// Détail d'un gain d'XP : Intelligence, trophées (Salle des trophées niv. 2), talents, mode, puis rythme et repos (Auberge niv. 2)
export function xpGain(c, n) {
  const P = xpPace(c), low = Math.min(1, P.k), r = v => Math.round(n * v * low);
  const int = r(intBonus(c)), trophy = r(trophyXp(c)), tal = r(talentFx(c).xp + (c.her?.glx === new Date().toDateString() ? .05 : 0)), mode = r(a2Xp(c)), base = Math.round(n * low) + int + trophy + tal + mode;
  const cp = P.k < 1 ? Math.round((base / P.k - base) * CAP_CP / XPK) : 0, help = P.k > 1 ? base : 0;
  // la réserve de repos se remplit à l'Auberge (niv. 2) et avec le courrier du jour ; elle double l'XP, sauf quand le héros est en avance : elle attend
  const rest = P.k < 1 ? 0 : Math.min(base, Math.round(c.rested || 0));
  return { n, int, trophy, tal, mode, rest, help, cp, k: P.k, u: P.u, total: base + rest + help };
}
export function addXP(c, n) {
  const before = levelOf(c.xp).level, g = xpGain(c, n), add = g.total;
  c.copper += c.capCp = g.cp;
  c.xp += add; if (c.voy && before >= MAX_LEVEL) c.voy.mi = (c.voy.mi || 0) + add / XPK;   // acte 3 : au niveau 60, 15 XP font un mille
  if (g.rest) c.rested = Math.max(0, (c.rested || 0) - g.rest);
  const after = levelOf(c.xp).level;
  return after > before ? after : 0;
}

/* ---------- Partie A2 : modes et plafond de niveau ---------- */
// Toutes les unités du héros joué : la campagne, puis les escales de l'acte 3
export const allUnits = () => [...D.units, ...(D.sea || [])];
export const isA1 = u => u.id.startsWith('a1');
export const A2_RANK = { classic: 0, assist: 1, hard: 2 };
// Les modes Hardcore n'existent QUE dans la partie A2. Le jeu sait à tout moment dans quelle partie se trouve le joueur :
//   'a1' : la carte, les unités A1, la zone d'écriture, l'examen A1, la révision ;
//   'a2' : la zone A2 et tout ce qu'on y lance (unité, quête, élite, donjon, résultats).
// Les écrans communs (Héros, Sac, Bastion, Métiers, Options) gardent la partie d'où l'on vient.
// c.a2.mode est le mode CHOISI ; a2Mode(c) est le mode EFFECTIF, toujours nul hors de la partie A2 : c'est lui qu'il faut lire.
let PART = 'a1', A2RUN = false;
export const part = () => PART;
export const setPart = p => { PART = p === 'a2' ? 'a2' : 'a1'; };
// Une unité « à modes » : la partie A2, et toute la Nouvelle Partie+ (dont le mode est c.ng.mode)
export const moded = u => !!u && (!isA1(u) || !!u.ng);
export const modeOf = c => c?.ng ? c.ng.mode : c?.a2?.mode;
export const partOfUnit = u => (moded(u) ? 'a2' : 'a1');
export const a2Mode = c => (PART === 'a2' && modeOf(c)) || null;
// Bonus du mode (XP et pièces) : seulement pour ce que rapporte une séance d'une unité A2 (quête, élite, donjon)
export const setA2Run = on => { A2RUN = !!on; };
export const a2Bonus = c => (A2RUN && { assist: .10, hard: .25 }[modeOf(c)]) || 0;     // Hardcore assisté +10 %, Hardcore +25 %
export const a2Xp = c => a2Bonus(c) * .4;                                        // +4 % et +10 % d'XP ; l'or garde le bonus entier
export const CAP_CP = 2;                                                           // en avance : 15 XP retirées (XPK) = 2 pc
// unité A2 en cours : la première du plan qui n'est pas terminée (une unité pas encore écrite compte comme en cours)
export const a2Cur = c => (D.a2?.units || []).find(p => !(D.unitById[p.id] && unitDone(c, D.unitById[p.id]))) || null;

/* ---------- Monnaie ---------- */
export function money(cp) {
  const g = Math.floor(cp / 10000), s = Math.floor(cp % 10000 / 100), c = cp % 100;
  return [g && `<span class="gold-c">${g} po</span>`, (s || g && c) && `<span class="silver-c">${s} pa</span>`, (c || !g && !s) && `<span class="copper-c">${c} pc</span>`].filter(Boolean).join(' ');   // « 10 po », pas « 10 po 0 pa 0 pc »
}

/* ---------- Équipement et statistiques ---------- */
// butin héroïque (« h:objet ») : le même objet, épique et plus fort d'un cinquième
const heroIt = {};
// ---- Métier principal (js/craft.js) : paliers, effets, objets fabriqués
export const craftCap = c => modeOf(c) ? 300 : 150, craftTier = c => Math.floor((c.craft?.sk || 0) / 75);
// total de points d'un objet de donjon de ce niveau (mesuré sur les tables de butin)
export const budgetOf = lv => Math.round(lv <= 32 ? 3 + lv * .35 : 14 + (lv - 32) * .79);
const splitPts = (n, v) => { const [a, b, s] = { m: [.75, .25, 0], s: [.25, .75, 0], p: [.4, .3, .3] }[v] || [.5, .5, 0], o = { main: Math.round(n * a), sta: Math.round(n * b) }; if (s) o.spi = Math.round(n * s); return o; };
const NOUN = { mage: 'Bâton', priest: 'Bâton', warlock: 'Bâton', rogue: 'Dague', shaman: 'Masse', hunter: 'Arc', druid: 'Bâton' };
/* ---------- Réminiscences de métier (Nouvelle Partie+, data/wow/echo.json, textes dans js/echo.js) ----------
   Le métier principal que l'ancien héros a mené à 300 se mêle au nouveau : une caractéristique en plus sur chaque création, et une alliance propre au couple. */
export const echoOf = c => { const o = c?.ng && c.craft && D.echo ? c.ng.legs?.find(k => D.echo.old[k]) : ''; return o && o !== c.craft.id ? o : ''; };
export const echoPair = c => { const o = echoOf(c); return o ? D.echo.pairs[`${o}>${c.craft.id}`] : null; };
export const echoLv = c => D.echo.at.filter(n => (c.craft?.sk || 0) >= n).length;   // 0 : endormie, 1 : à 75, 2 : à 225
export const echoPts = (old, share, base) => Math.max(1, Math.round(base * share * D.echo.old[old].k));
const echoed = (it, old) => { const O = old && D.echo?.old[old]; if (!O) return it; const n = echoPts(old, D.echo.gear, itemSum(it)); return { ...it, echo: old, echoN: n, stats: { ...it.stats, [O.s]: (it.stats[O.s] || 0) + n } }; };
const tmpLive = c => !!c.craft?.tmp && c.craft.tmp.left >= 0, runeN = c => c.craft?.id === 'ench' ? Object.keys(c.craft.runes || {}).length : 0;
// une création du métier est portée ou active
export const echoOn = c => tmpLive(c) || runeN(c) > 0 || Object.values(c.eq || {}).some(k => k === 'cw' || k === 'cs' || (k === 'cc' && c.craft.id === 'cout' && c.craft.legend) || String(k).startsWith(`cr:${c.craft.id}:`));
// huile, élixir ou retouche en cours, et runes posées : la caractéristique s'ajoute au héros
export function echoStats(c) {
  const o = echoOf(c); if (!o) return null; const b = budgetOf(Math.min(60, levelOf(c.xp).level)), n = (tmpLive(c) ? echoPts(o, D.echo.tmp, b) : 0) + runeN(c) * echoPts(o, D.echo.rune, b);
  return n ? [D.echo.old[o].s, n] : null;
}
function echoFx(c) {
  const P = echoPair(c), lv = P ? echoLv(c) : 0; if (!lv) return null; const v = P.v[lv - 1];
  if (P.on === 'rune') { const n = runeN(c); return n ? { [P.fx]: v * n } : null; }
  return P.on === 'use' || (P.on === 'tmp' && tmpLive(c)) || (P.on === 'any' && echoOn(c)) ? { [P.fx]: v } : null;
}
// fin de la clé d'une pièce fabriquée en Nouvelle Partie+ : le métier dont elle garde le souvenir, ou « n » s'il n'y en a pas
export const echoKey = c => c.ng ? `:${echoOf(c) || 'n'}` : '';
// pièces faites par ce héros avant la v0.144 : elles les reçoivent aussi
export function echoLate(c) {
  const p = `cr:${c.craft.id}:`, up = k => typeof k === 'string' && k.startsWith(p) && k.split(':').length === 6 ? k + echoKey(c) : k;
  if (![...(c.inv || []), ...Object.values(c.eq || {}), ...(c.recruits || []).flatMap(r => Object.values(r.eq || {}))].some(k => up(k) !== k)) return;
  c.inv = c.inv.map(up); [c.eq, c.craft.look, ...(c.recruits || []).map(r => r.eq)].forEach(e => e && Object.keys(e).forEach(s => { e[s] = up(e[s]); }));
}
const itemSum = it => Object.values(it?.stats || {}).reduce((a, v) => a + v, 0);
const NGK = 1.3;   // pièces fabriquées en Nouvelle Partie+ : un tiers de force en plus, comme son butin (ngStats)
const sured = (it, K) => K > 1 && it ? { ...it, sure: K, stats: Object.fromEntries(Object.entries(it.stats).map(([a, v]) => [a, Math.round(v * K)])), ...(it.echoN ? { echoN: Math.round(it.echoN * K) } : {}) } : it;   // Main sûre : tout ce que fabrique le métier principal
function craftedItem(k) { const c = me(), K = k !== 'hw' && !(k === 'cc' && c && leg(c, 'cout')) && c?.craft ? sureK(c) : 1; return sured(crafted0(k), K); }
function crafted0(k) {
  if (k.startsWith('cr:')) {
    const [, id, rid, lv, q, v, old] = k.split(':'), r = D.crafts?.crafts[id]?.rec.find(x => x.id === rid); if (!r) return undefined;
    return heroIt[k] = heroIt[k] || echoed({ name: r.name, slot: r.slot, q: 2 + +q, craft: 1, stats: splitPts(budgetOf(+lv) * [.85, 1, 1.12][+q] * (old ? NGK : 1), v) }, old);
  }
  const c = me(), w = c?.craft?.weap, sh = c?.craft?.shirt, L = c ? levelOf(c.xp).level : 1, K = c?.ng ? NGK : 1;
  if (k === 'cw') {
    if (!w) return undefined; const n = w.words.length, fz = w.fuse && w.fuse !== 'cw' ? itemSum(item(w.fuse)) : 0, T = n >= 4 ? Math.max(59 * K, fz) : budgetOf(L) * [1.05, 1.05, 1.13, 1.2][n] * [.94, 1, 1.05][w.q] * K, st = splitPts(T, w.v);
    if (w.spec === 'armor') st.sta += Math.round(T * .15);
    return echoed({ name: `${NOUN[c.cls] || 'Lame'} ${n >= 4 ? 'd\'arcanite ' : ''}de ${c.name}`, slot: 'arme', q: n >= 4 ? 5 : 2 + Math.max(1, w.q), craft: 1, stats: st }, echoOf(c));
  }
  // Arme de famille (Nouvelle Partie+) : elle grandit avec le héros, au niveau d'un bon objet bleu
  if (k === 'hw') { const f = c && leg(c, 'forge'); return c?.ng ? { name: `${NOUN[c.cls] || 'Lame'} ${f ? 'd\'arcanite ' : ''}de la maison perdue`, slot: 'arme', q: f ? 4 : 3, craft: 1, stats: splitPts(Math.round(budgetOf(Math.min(f ? 60 : 58, L)) * (f ? 1.15 : 1)), 'b') } : undefined; }
  if (k === 'cs') return sh ? echoed({ name: 'Chemise du tailleur', slot: 'chemise', q: 2 + sh.q, craft: 1, stats: splitPts(budgetOf(L) * [.5, .6, .7, .8, .9][craftTier(c)] * [.9, 1, 1.1][sh.q] * K, 'b') }, echoOf(c)) : undefined;
  if (k === 'cc' && c && leg(c, 'cout')) return { name: 'Cape d\'étoffe lunaire', slot: 'dos', q: 4, craft: 1, stats: splitPts(Math.round(budgetOf(Math.min(60, L)) * .75), 'b') };
  if (k === 'cc') return echoed({ name: 'Cape d\'étoffe lunaire', slot: 'dos', q: 5, craft: 1, stats: { main: Math.round(26 * K), sta: Math.round(24 * K) } }, c?.craft?.id === 'cout' ? echoOf(c) : '');
}
// Étoiles d'une recette : une par réussite épique, trois au plus. Chacune donne un avantage (voir perks dans craft.js) :
// ★ un matériau de moins, ★★ jamais moins que Rare, ★★★ rune 25 % plus forte, 2 séances de plus, un exemplaire de plus ou pièce toujours épique
export const craftSt = (c, id) => c.craft?.st?.[id] || 0;
// Force d'une rune, d'une huile ou d'une potion : sa qualité (commun 80 %, rare 100 %, épique 120 %), puis la rune maitrisée ou l'alchimiste confirmé
export const fxK = (c, r, q, st = craftSt(c, r.id)) => sureK(c) * [.8, 1, 1.2][q] * (r.kind === 'rune' && st >= 3 ? 1.25 : 1) * (r.kind === 'tmp' && c.craft.id === 'alch' && craftTier(c) >= 2 ? 1.25 : 1);
const FLAT = { shieldStart: 1, elim: 1 };   // tout ou rien : la qualité n'y change rien
export const craftFlat = r => Object.keys(r.fx || {}).every(k => FLAT[k]);
export const fxAt = (c, r, q, st = craftSt(c, r.id)) => Object.fromEntries(Object.entries(r.fx || {}).map(([k, v]) => [k, k === 'elim' ? (r.kind === 'rune' && st >= 3 ? 2 * v : v) : FLAT[k] ? v : k === 'time' ? Math.round(v * fxK(c, r, q, st) * 10) / 10 : v * fxK(c, r, q, st)]));
// Séances d'une huile, d'un élixir… : 4, une de plus ou de moins selon la qualité quand l'effet est tout ou rien, 2 de plus maitrisée, 1 de plus avec « Huile longue »
export const craftSess = (c, r, q, st = craftSt(c, r.id)) => 4 + (craftFlat(r) ? q - 1 : 0) + (st >= 3 ? 2 : 0) + (c.craft.long ? 1 : 0) + (r.kind === 'tmp' && echoPair(c)?.on === 'sess' && echoLv(c) ? echoPair(c).v[echoLv(c) - 1] : 0);
// Effets du métier : potion ou huile en cours, runes, spécialité, paliers. Fusionnés avec les talents (talentFx).
// l'effet de l'huile, de l'élixir ou de la retouche en cours
export const craftTmp = c => { const k = c.craft, r = k?.tmp && k.tmp.left >= 0 && D.crafts?.crafts[k.id]?.rec.find(x => x.id === k.tmp.id); return r?.fx ? fxAt(c, r, k.tmp.q) : null; };
export function craftFx(c) {
  const k = c.craft, m = k && D.crafts?.crafts[k.id], from = leg(c, 'alch') ? [{ phoenix: 1 }] : leg(c, 'ench') ? [{ crusRune: 1 }] : leg(c, 'cout') ? [{ sellK: .5 }] : []; if (!m) return from;
  const o = [...from], rec = id => m.rec.find(r => r.id === id), t = craftTier(c), b = c.bag || {};
  if (k.tmp && k.tmp.left >= 0 && rec(k.tmp.id)?.fx) o.push(fxAt(c, rec(k.tmp.id), k.tmp.q));
  ['c_antid', 'c_gren', 'c_decoy', 'c_sheep'].forEach(x => b[x] > 0 && o.push({ [x]: 1 }));   // fabriqués, ou achetés au marchand de l'Atelier
  if (k.id === 'alch') { if (t >= 2) o.push({ potion: .25 }); if (k.legend) o.push({ phoenix: 1 }); }
  if (k.id === 'forge') { o.push({ sparks: 1 }); if (k.weap?.spec === 'weapon' && c.eq?.arme === 'cw') o.push({ crit: .03 }); }
  if (k.id === 'ench') { Object.values(k.runes || {}).forEach(r => rec(r.id)?.fx && o.push(fxAt(c, rec(r.id), r.q))); if (t >= 3) o.push({ recruitStats: Object.values(k.runes || {}).reduce((n, r) => n + (r.q === 2 ? 2 : 1), 0) }); if (k.legend) o.push({ crusRune: 1 }); }
  if (k.id === 'cout') { if (t >= 3) o.push({ recruitHp: .06, recruitStats: 3 }); if (k.legend) o.push({ sellK: .5 }); }
  if (k.id === 'inge') { if (t >= 3) o.push({ elim: 1 }); if (k.school) o.push({ school: k.school }); }
  const ec = echoFx(c); if (ec) o.push(ec);   // réminiscence de l'ancien métier
  return o;
}
// Une séance de moins pour l'élixir ou l'huile ; à 225 d'Alchimie, un élixir bu à l'entrée tient tout le donjon, même le dernier (c.dflags.el : bu pour cette traversée)
const elixOn = c => !!c.craft?.tmp && c.dflags?.el === c.craft.tmp.id;
export function consumeCraft(c, did) {
  const t = c.craft?.tmp, long = did && c.craft?.id === 'alch' && craftTier(c) >= 3; if (!t) return;
  if (long && c.dflags?.did === did && elixOn(c)) return;
  if (t.left <= 0) { delete c.craft.tmp; return; }
  if (long) { if (c.dflags?.did !== did) c.dflags = { did }; c.dflags.el = t.id; }
  t.left--;
}
// Séances restantes : 0 quand rien n'agit, Infinity pour un élixir qui tient jusqu'au bout du donjon
export const tmpLeft = c => { const t = c.craft?.tmp; return !t ? 0 : t.left > 0 ? t.left : elixOn(c) ? Infinity : 0; };
// Entre deux séances : ce qui a fait sa dernière séance n'agit plus, et ne s'affiche donc plus sur le héros
export function spent(c) {
  if (c.craft?.tmp && !tmpLeft(c)) delete c.craft.tmp;
  const a = c.prof?.cooking?.active; if (a && a.left <= 0) delete c.prof.cooking.active;
}
// Matériaux du métier : gagnés en apprenant, plus rares avec le contenu A2
export function craftMats(c, n, a2) {
  if (!c.craft || n <= 0) return ''; const key = a2 && c.craft.sk >= 120 ? 'cr2' : 'cr1', m = D.crafts?.crafts[c.craft.id]; if (!m) return '';
  c.bag[key] = (c.bag[key] || 0) + n; return `<p class="small">${m.nm} : ${n} × ${m.mat[key === 'cr2' ? 1 : 0][0]}.</p>`;
}
// un tiers de force en plus ; les pièces sans Endurance (butin des lanceurs de sorts) en reçoivent, sinon ces héros restent de verre face aux boss héroïques
const ngStats = st => { const o = Object.fromEntries(Object.entries(st).map(([s, v]) => [s, Math.round(v * 1.3) + 1])); if (!o.sta && (o.int || o.spi)) o.sta = Math.round(((o.int || 0) + (o.spi || 0)) * .35); return o; };
export const OWN = ['cw', 'cs', 'cc', 'hw'];   // objets liés au héros : ni vendus, ni brisés
export function item(k) {
  if (typeof k === 'string' && (k.startsWith('cr:') || OWN.includes(k))) return craftedItem(k);
  if (typeof k === 'string' && k.startsWith('n:')) {   // butin de la Nouvelle Partie+ : une qualité de plus, un tiers de force en plus
    const b = D.items[k.slice(2)]; if (!b) return undefined;
    return heroIt[k] = heroIt[k] || { ...b, name: `${b.name} (héroïque)`, q: Math.min(4, Math.max(2, b.q + 1)), stats: ngStats(b.stats || {}) };
  }
  if (typeof k !== 'string' || !k.startsWith('h:')) return D.items[k];
  const b = D.items[k.slice(2)]; if (!b) return undefined;
  return heroIt[k] = heroIt[k] || { ...b, name: `${b.name} (héroïque)`, q: Math.max(4, b.q), stats: Object.fromEntries(Object.entries(b.stats || {}).map(([s, v]) => [s, Math.round(v * 1.2) + 4])) };
}
// Après un changement de caractéristique principale (choix ou réinitialisation de la spécialisation) :
// chaque emplacement reprend la meilleure pièce du sac, sans retirer celles que portent les recrues. Renvoie le nombre de changements.
export function regear(c) {
  const worn = new Set((c.recruits || []).flatMap(r => Object.values(r.eq || {})));
  let n = 0;
  Object.keys(c.eq).forEach(sl => {
    const cur = c.eq[sl];
    const best = [...new Set(c.inv)].filter(k => item(k)?.slot === sl && !worn.has(k)).sort((a, b) => score(c, b) - score(c, a))[0];
    if (best && best !== cur && score(c, best) + setGain(c, c, best) > score(c, cur)) { c.eq[sl] = best; n++; }
  });
  return n;
}
export function giveItem(c, k, equip = false, noEquip = false) {
  const it = item(k); if (!it) return;
  c.fresh = c.fresh || []; if (!c.fresh.includes(k)) c.fresh.push(k); // tout butin reçu (même équipé d'office ou déjà possédé) : pastille sur le Sac
  c.inv.push(k);
  if (noEquip) return;
  const cur = c.eq[it.slot];
  if (equip || !cur || score(c, k) + setGain(c, c, k) > score(c, cur)) c.eq[it.slot] = k;   // jamais au prix d'un bonus de set qui vaut plus
}
// Stats d'un objet pour ce personnage : « main » = la caractéristique principale de sa classe (objets JcJ)
export function itemStats(c, k, mainOverride) {
  const it = item(k), main = mainOverride || mainStat(c), out = {};
  Object.entries(it?.stats || {}).forEach(([s, v]) => { const key = s === 'main' ? main : s; out[key] = (out[key] || 0) + v; });
  return out;
}
// Niveau d'objet propre à l'app : calculé sur le budget de caractéristiques (la Résilience compte moitié) et la qualité
export function ilvl(k) {
  const it = item(k); if (!it) return 0;
  const b = Object.entries(it.stats || {}).reduce((a, [s, v]) => a + (s === 'res' ? v / 2 : v), 0);
  return Math.max(1, Math.round(b * 2.5 + it.q * 2));
}
export const statW = (s, main) => s === main ? 2 : s === 'res' ? .3 : s === 'str' ? .2 : 1;
export function score(c, k) {
  const it = item(k); if (!it) return 0;
  const main = mainStat(c);
  // la Résilience ne sert qu'en champ de bataille : elle pèse peu dans le choix automatique
  // poids selon ce que la caractéristique fait vraiment pour cette classe (la Force ne sert qu'au guerrier et au paladin)
  // la stat principale compte double ; Endurance, Intelligence, Esprit et Agilité servent à toutes les classes et comptent pareil
  // au niveau 60, l'XP ne sert plus : l'Intelligence ne pèse plus que pour ceux dont c'est la stat principale
  const top = main !== 'int' && levelOf(c.xp).level >= 60;
  return Object.entries(itemStats(c, k)).reduce((a, [s, v]) => a + v * (top && s === 'int' ? .3 : statW(s, main)), 0) + it.q;
}
// Sets d'équipement (raids : data/wow/sets.json ; champs de bataille : buildArsenal). Porter plusieurs pièces du même set ajoute des bonus.
// `w` : le héros ou une recrue, tout ce qui a un équipement (`eq`). Un bonus : [pièces, effets, texte]. Effets : caractéristiques, fx (talents), bg (champ de bataille)
export const setCount = (w, id) => new Set(Object.values(w.eq || {}).filter(k => item(k)?.set === id)).size;
export const setsOn = w => { const n = {}; Object.values(w.eq || {}).forEach(k => { const s = item(k)?.set; if (s && D.sets?.[s]) n[s] = (n[s] || 0) + 1; }); return n; };
export function setBonuses(w) {
  const n = setsOn(w), out = [];
  for (const s in n) D.sets[s].bonus.forEach(([need, b, txt]) => { if (n[s] >= need) out.push([b, txt, s]); });
  return out;
}
// caractéristiques données par les sets (`main` devient la caractéristique principale du porteur)
export function setStats(w, main) { const o = {}; setBonuses(w).forEach(([b]) => Object.entries(b).forEach(([s, v]) => { if (s !== 'fx' && s !== 'bg') { const k = s === 'main' ? main : s; o[k] = (o[k] || 0) + v; } })); return o; }
// effets de champ de bataille : un nombre par effet, et le nom du set qui le donne (journal de la scène)
export function setBg(w) {
  const o = {}, by = {}; setBonuses(w).forEach(([b, , s]) => { const f = { ...b.bg }; if (b.fx?.dmgIn) f.inn = (f.inn || 0) + b.fx.dmgIn; Object.entries(f).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; by[k] = D.sets[s].short || D.sets[s].name; }); });
  return Object.keys(o).length ? { ...o, by } : null;
}
// Ce que valent les bonus de set, en points d'équipement : sert à choisir entre deux pièces, jamais à calculer un effet
const SET_PT = { dmgIn: 250, time: 4, inn: 250, shield: 160, last: 40, crit: 220, open: 12, exec: 40, hot: 700, wave: 120, raise: 50, out: 350, stun: 30, rage: 60 };
const setVal = (w, main) => setBonuses(w).reduce((a, [b]) => a + Object.entries(b).reduce((n, [k, v]) => n + (k === 'fx' || k === 'bg' ? Object.entries(v).reduce((m, [x, y]) => m + y * (SET_PT[x] || 0), 0) : v * statW(k === 'main' ? main : k, main)), 0), 0);
export const setGain = (c, w, k) => { const it = item(k); if (!it) return 0; const main = w === c ? mainStat(c) : recruitInfo(w).K.main; return setVal({ eq: { ...w.eq, [it.slot]: k } }, main) - setVal(w, main); };
export function stats(c) {
  const t = { sta: 0, int: 0, str: 0, agi: 0, spi: 0, res: 0 };
  const SK = (c.talents?.length && D.talents) ? talentFx(c).slot || {} : {};   // talents qui renforcent un emplacement (arme, bouclier, distance)
  Object.values(c.eq).forEach(k => { const m = SK[item(k)?.slot]; Object.entries(itemStats(c, k)).forEach(([s, v]) => { const f = typeof m === 'number' ? m : (m?.[s] || 0); t[s] = (t[s] || 0) + Math.round(v * (1 + f)); }); });
  Object.entries(setStats(c, mainStat(c))).forEach(([s, v]) => { t[s] = (t[s] || 0) + v; });   // sets d'équipement
  const ec = echoStats(c); if (ec) t[ec[0] === 'main' ? mainStat(c) : ec[0]] += ec[1];   // réminiscence : huile en cours et runes posées
  const hp = heirPts(c); if (hp) { t[mainStat(c)] += hp; t.sta += hp; }   // pièce de lignée (Héritage)
  const L = levelOf(c.xp).level;
  t.sta += 2 + L; t[mainStat(c)] += 2 + L; t.spi += 1 + Math.floor(L / 5);
  return t;
}
/* ---------- Effets des caractéristiques ----------
   Une caractéristique = un effet, le même partout (quêtes, élites, boss, champs de bataille), calqué sur WoW Classic :
   Endurance → points de vie · stat principale de la classe → critique · Agilité → esquive
   Intelligence → bonus d'XP · Esprit → PV rendus à chaque bonne réponse · Résilience → champs de bataille seulement */
// Caractéristique principale : celle de la spécialisation quand elle diffère de la classe (comme dans WoW),
// la spécialisation étant la branche de talents choisie. Paladin Sacré : Intelligence ; Chaman Amélioration : Agilité.
export const mainStat = c => { const K = D.classes.classes[c.cls]; return (K.specMain && c.talents?.length && K.specMain[talentBranch(c)?.id]) || K.main; };
export const STAT_FX = {
  hp: sta => 100 + sta * 5,
  crit: main => main / 400, critMax: .30,   // v0.46 : la stat principale donnait presque 45 % de critique dès A1-9
  dodge: agi => Math.min(.2, agi / 250),
  xp: int => .15 * int / (int + 200),   // v0.105 : 100 → 5 %, 200 → 7,5 %, 400 → 10 % : monte toujours, sans plafond
  gold: int => .30 * int / (int + 200),   // et deux fois plus en pièces
  regen: spi => Math.round(spi * .6),   // réglé par simulation (v0.44) : l'Esprit soignait trop à haut niveau
  resCrit: res => res * .01, resCritDmg: res => res * .02
};
export function maxHP(c) { const s = stats(c); return Math.round((STAT_FX.hp(s.sta) + (D.classes.classes[c.cls]?.hpFlat || 0)) * (c.cls === 'warrior' ? 1.2 : 1) * (1 + talentFx(c).hp + taurenHp(c))); }   // hpFlat : Armure du mage et du démoniste, surtout utile en début de jeu
export function intBonus(c) { return STAT_FX.xp(stats(c).int); }
export const intGold = c => STAT_FX.gold(stats(c).int);
// Au-delà du plafond, la caractéristique compte encore un peu (12 % de l'excédent) ; les critiques du métier (runes, élixirs, spécialité) s'ajoutent toujours en entier.
export function critChance(c) { const s = stats(c), cr = craftFx(c).reduce((n, f) => n + (f.crit || 0), 0), raw = STAT_FX.crit(s[mainStat(c)]) + (c.cls === 'rogue' ? .10 : 0) + talentFx(c).crit - cr, m = STAT_FX.critMax; return (raw <= m ? raw : m + (raw - m) * .12) + cr; }
// Maitrise : le second effet de la caractéristique principale, propre à chaque classe. Il monte toujours, de moins en moins vite :
// au niveau 60, chaque point d'équipement compte donc encore. v : 0,2 à 100 points, 0,5 à 400.
export const MASTERY = {
  warrior: { name: 'Armure de guerre', fx: 'dmgIn', k: .2, unit: ' % de dégâts subis', sign: '−', what: 'les coups des boss te font moins mal' },
  paladin: { name: 'Lumière guide', fx: 'okHeal', k: .035, unit: ' % de points de vie par bonne réponse', sign: '+', what: 'chaque bonne réponse en combat te soigne un peu' },
  mage: { name: 'Embrasement', fx: 'critBig', k: .4, unit: ' % de critiques embrasés', sign: '', what: 'un coup critique a une chance de porter 3 coups au lieu de 2' },
  priest: { name: 'Grâce', fx: 'grace', k: .8, unit: ' % de soins reçus', sign: '+', what: 'tes potions et ton Esprit te rendent plus de vie' },
  shaman: { name: 'Écho des éléments', fx: 'echo', k: .12, unit: ' % de chances de frapper deux fois', sign: '', what: 'une bonne réponse peut frapper deux fois' },
  warlock: { name: 'Siphon de vie', fx: 'siphon', k: .12, unit: ' % de points de vie par critique', sign: '+', what: 'chaque coup critique te rend de la vie' },
  rogue: { name: 'Vif-argent', fx: 'dodge', k: .12, unit: ' % d\'esquive', sign: '+', what: 'tu esquives plus souvent les coups' },
  hunter: { name: 'Instinct de meute', fx: 'bite', k: .12, unit: ' % de chances de morsure', sign: '', what: 'ton familier peut mordre sur n\'importe quelle bonne réponse' },
  druid: { name: 'Harmonie', fx: 'form', k: 1, unit: ' % d\'effet des formes', sign: '+', what: 'tes trois formes sont plus puissantes' }
};
export function mastery(c) { const M = MASTERY[c.cls], m = stats(c)[mainStat(c)]; return M && !globalThis.__noMastery ? { ...M, v: M.k * m / (m + 400) } : { v: 0 }; }
export const masteryTxt = (M, v = M.v, sign = M.sign) => `${sign}${(Math.round(v * 1000) / 10).toString().replace('.', ',')}${M.unit}`;
export function dodgeChance(c) { return STAT_FX.dodge(stats(c).agi) + talentFx(c).dodge + (c.cls === 'rogue' ? mastery(c).v : 0); }
export function regenPV(c) { return Math.round(STAT_FX.regen(stats(c).spi) * (1 + talentFx(c).regen)); }
// Ce que vaut l'équipement porté, en effets (pour le Héros et les comparaisons du Sac)
export function statFx(c) {
  const s = stats(c);
  return { hp: maxHP(c), crit: critChance(c), dodge: dodgeChance(c), xp: intBonus(c), gold: intGold(c), regen: regenPV(c), res: s.res || 0, mv: mastery(c).v, s };
}
// Les mêmes effets si l'on portait l'objet k à la place de celui de son emplacement
export function statFxWith(c, k) {
  const it = item(k); if (!it) return statFx(c);
  const eq = c.eq; c.eq = { ...eq, [it.slot]: k };
  try { return statFx(c); } finally { c.eq = eq; }
}

/* ---------- Loot ---------- */
export function rollBossLoot(boss) { return pick(boss.loot); }

/* ---------- Pool d'items pour élites et boss ---------- */
export function poolItems(u, pool, n, prefer) { return poolAll(u, pool, prefer).slice(0, n); }
// Tout le stock d'un combat, mélangé : les n premières questions forment le lot, le reste sert de réserve
// (questions neuves qui remplacent les ratées tant que le boss tient debout).
export function poolAll(u, pool, prefer) {
  let all = [];
  // Évaluations : si la quête a une banque d'examen (mêmes objectifs, phrases nouvelles), on y puise.
  // Des leçons, on ne garde que les dictées (réécrire un mot déjà vu a du sens). Sans banque d'examen : les items de la leçon.
  if (pool.includes('+a2')) all.push(...baseExam(u));   // acte 2 de la NP+ : les questions de la première partie reviennent
  u.quests.filter(q => pool.includes(q.id)).forEach(q => {
    if (q.exam?.length) {
      q.exam.forEach((it, i) => all.push({ ...it, key: `${u.id}.${q.id}.x${i}` }));
      q.items.forEach((it, i) => it.t === 'd' && all.push({ ...it, key: `${u.id}.${q.id}.${i}` }));
    } else q.items.forEach((it, i) => all.push({ ...it, key: `${u.id}.${q.id}.${i}` }));
  });
  // pas de paires dans les combats : trop longues
  all = all.filter(it => it.t !== 'p');
  if (prefer) { const pref = all.filter(it => prefer.includes(it.t)); const rest = all.filter(it => !prefer.includes(it.t)); all = [...shuf(pref), ...shuf(rest)]; }
  else all = shuf(all);
  return all;
}
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Progression ---------- */
export const questDone = (c, u, q) => (c.stars[`${u.id}.${q.id}`] || 0) > 0;
export const unitQuestsDone = (c, u) => u.quests.every(q => questDone(c, u, q));
export const eliteDone = (c, u) => u.letter ? letterDone(c, u) : !!c.kills[`${u.id}.elite`];   // acte 2 de la NP+ : pas d'élite, une lettre à compléter
export const bossDone = (c, dId, b) => !!c.kills[`${dId}.${b.id}`];
export function unitDone(c, u) {
  if (!unitQuestsDone(c, u) || !eliteDone(c, u)) return false;
  const did = dungeonOf(c, u);
  if (!did) return true;
  return D.dungeons[did].bosses.every(b => bossDone(c, did, b));
}
export function unitUnlocked(c, idx) {
  if (idx === 0) return true;
  if (!isA1(D.units[idx]) && isA1(D.units[idx - 1])) return c.ng ? !!c.ng.duel && !lvlShort(c, D.units[idx]) : !!c.a2?.mode;   // A2 : ouvert par le choix du mode, après l'examen A1 (NP+ : après le premier duel)
  return unitDone(c, D.units[idx - 1]) && !lvlShort(c, D.units[idx]);
}
// unité ouverte par le chemin, mais encore fermée faute de niveau
export const lvlLocked = (c, idx) => idx > 0 && (isA1(D.units[idx]) || !isA1(D.units[idx - 1]) || !!c.ng?.duel) && unitDone(c, D.units[idx - 1]) && lvlShort(c, D.units[idx]) > 0;
/* ---------- Raids de niveau 60 ---------- */
export const raidById = id => (D.raids || []).find(r => r.id === id);
export const raidUnit = id => (D.raidUnits || []).find(u => u.raid.id === id);
export const raidDone = (c, id) => !!D.dungeons[id] && D.dungeons[id].bosses.every(b => bossDone(c, id, b));
export const raidReady = (c, id) => { const r = raidUnit(id).raid; if (c.ng) return id === 'aq40' ? !!c.ng.duel2 && !!c.ng.story.ch5b : raidOpen(c, r); return r.quest ? questDone(c, raidUnit(id), r.quest) : !!c.exam?.a2?.passed; };   // quête d'accès faite
export function raidOpen(c, r) { return r.need === 'a2-12' ? !!D.unitById['a2-12'] && unitDone(c, D.unitById['a2-12']) : r.need.split('+').every(id => raidDone(c, id)); }
export const fac = (c, v) => (v && typeof v === 'object' && !Array.isArray(v) && (v.A || v.H)) ? (v[c.faction] ?? v.A) : v;
// Nom d'un bâtiment du Bastion selon la faction : la Bibliothèque est la « Tente des anciens » côté Horde, l'Écurie le « Chenil »… Ne jamais l'écrire en dur.
export const bName = (c, id) => fac(c, D.bastion?.buildings.find(b => b.id === id)?.name) || '';
export const atStable = c => c?.faction === 'H' ? 'au Chenil' : 'à l\'Écurie';

/* ---------- Mode sans écriture ----------
   Quand la translittération est activée, les exercices qui obligent à taper du khmer
   deviennent des choix parmi des propositions affichées avec leur prononciation :
   « Écris X en khmer » → « Quel mot veut dire X ? » ; dictée → « Quelle phrase entends-tu ? ».
   La zone d'écriture garde ses exercices d'écriture. */
// phrase khmère seule : ni lettres latines, ni calcul (« ប្រាំ + ពីរ » s'entend comme ប្រាំពីរ), ni chiffres
const isPureKm = s => typeof s === 'string' && isKm(s) && !/[A-Za-zÀ-ÿ_0-9+\-−×÷=\u17e0-\u17e9]/.test(s);
// ce qu'on entend : seulement les lettres khmères (espaces et ponctuation ne s'entendent pas)
const soundKey = s => normKm(s).replace(/[^\u1780-\u17d3\u17d7]/g, '');
export function nearest(pool, ref, n) {
  const seen = new Set([soundKey(ref)]), uniq = [];
  pool.forEach(w => { const k = soundKey(w); if (k && !seen.has(k)) { seen.add(k); uniq.push(w); } });
  const L = normKm(ref).length;
  const ranked = shuffle(uniq).sort((a, b) => Math.abs(normKm(a).length - L) - Math.abs(normKm(b).length - L));
  return shuffle(ranked.slice(0, Math.max(n, 6))).slice(0, n);
}
function sentencesOf(u) {
  const out = [];
  u.quests.forEach(q => q.items.forEach(it => {
    [it.say, it.line].forEach(x => isPureKm(x) && out.push(x));
    if (['c', 'dlg'].includes(it.t)) (it.opts || []).forEach(o => isPureKm(o) && normKm(o).length >= 6 && out.push(o));
    if (it.t === 'o') out.push(it.words.join(''));
  }));
  return out;
}
// Héros « prononciation seule » (créé avec « Je ne lis pas ») : jamais de texte à taper, à tracer ou à lire sans aide
export const earOnly = c => !!(c?.opts?.translit && c.scriptSkip);
// was : le type d'origine, pour que les missions et les talents « à écrire » comptent aussi l'exercice devenu un choix
export function easyItem(it) {
  if ((it.t !== 't' && it.t !== 'd') || !it.key || it.key.startsWith('script.')) return it;
  const u = allUnits().find(x => it.key.startsWith(x.id + '.'));
  const units = u ? [u] : D.units;
  if (it.t === 't') {
    const a = it.a[0], bad = new Set(it.a.map(normKm));
    let pool = units.flatMap(x => x.lexicon.map(l => l[0])).filter(w => !bad.has(normKm(w)));
    if (pool.length < 2) pool = D.units.flatMap(x => x.lexicon.map(l => l[0])).filter(w => !bad.has(normKm(w)));
    const m = /«\s*(.+?)\s*»/.exec(it.q);
    return { ...it, t: 'c', q: m ? `Quel mot veut dire « ${m[1]} » ?` : it.q, opts: [a, ...nearest(pool, a, 2)], a, easy: 1, was: 't' };
  }
  // Dictée : sans audio, on garde l'exercice d'origine (il propose déjà de passer)
  if (!hasAudio(it.say, it.v || 'f')) return it;
  let pool = units.flatMap(sentencesOf);
  if (pool.length < 4) pool = D.units.flatMap(sentencesOf);
  const hn = (HERO[me()?.faction] || HERO.A).km; pool = pool.map(s => s.replace(/ធីបូ/g, hn));   // le prénom du héros, comme dans heroize
  return { ...it, t: 'l', q: 'Quelle phrase entends-tu ?', opts: [it.say, ...nearest(pool, it.say, 2)], a: it.say, easy: 1, was: 'd' };
}

/* ---------- Prénom du héros selon la faction ----------
   Les données écrivent ធីបូ / Thibault ; à l'affichage, on met un prénom de WoW selon la race. */
export const HERO = { A: { km: 'វ៉ារីយ៉ាន់', fr: 'Varian' }, H: { km: 'រេហ្គា', fr: 'Rehgar' } };
export function heroize(it, f, sex) {
  const h = HERO[f] || HERO.A;
  const out = JSON.parse(JSON.stringify(it).replace(/ធីបូ/g, h.km).replace(/Thibault/g, h.fr));
  // « oui » du héros : បាទ (il parle comme un homme) ou ចាស (elle parle comme une femme), seulement dans SES réponses
  if (out.t === 'dlg' && sex === 'f') { const w = s => typeof s === 'string' ? s.replace(/បាទ/g, 'ចាស') : s; out.a = w(out.a); out.opts = (out.opts || []).map(w); }
  if (out.t === 'dlg') out.hv = sex === 'm' ? 'm' : 'f';
  // Dialogue : le PNJ de la faction du joueur décide du portrait et de la voix (homme ou femme)
  if (out.t === 'dlg') { out._npc = npcInfo(out.npc, f, out.v); out.v = out._npc.sex; }
  return out;
}
// Race et sexe d'un PNJ (data/wow/npcs.json) ; inconnu : race par défaut de la faction, sexe de la voix prévue
export function npcInfo(npc, f, v) {
  const name = npc && typeof npc === 'object' ? (npc[f] || npc.A || npc.H) : npc;
  const n = D.npcs?.[name];
  return n ? { name, ...n } : { name, race: f === 'H' ? 'orc' : 'human', sex: v === 'm' ? 'm' : 'f', fac: f === 'H' ? 'H' : 'A' };
}

// Tous ceux qui parlent dans une unité, pour une faction
export const castOf = (u, f) => [...new Set((u?.quests || []).flatMap(q => [q.giver, ...[...(q.items || []), ...(q.exam || [])].filter(x => x.t === 'dlg').map(x => x.npc)]).map(n => n && typeof n === 'object' ? n[f] || n.A : n).filter(Boolean))];
const nameHash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
// Un dialogue qui revient ailleurs que dans son unité (donjon, révision, champ de bataille, mine) : quelqu'un du coin le reprend.
// Même sexe, donc même voix. here : l'unité où se passe la scène, sinon celle où en est le héros. own : réplique liée à son personnage, on n'y touche pas.
export function localNpc(c, it, here) {
  if (it?.t !== 'dlg' || it.own || !it.key) return it;
  const p = here || curUnit(c), u = p?.quests ? p : p && D.unitById[p.id] || D.units.at(-1);
  if (!u?.quests || it.key.startsWith(u.id + '.')) return it;
  const sex = npcInfo(it.npc, c.faction, it.v).sex, L = castOf(u, c.faction).filter(n => D.npcs?.[n]?.sex === sex);
  return L.length ? { ...it, npc: L[nameHash(it.key) % L.length] } : it;
}
// Déjà croisé ? La première unité, terminée ou commencée, où ce personnage a donné une quête à ce héros
export const metIn = (c, u, name) => c.ng ? null : D.units.slice(0, D.units.indexOf(u)).find(x => x.quests.some(q => fac(c, q.giver) === name && questDone(c, x, q))) || null;

/* ---------- L'arsenal de l'intendant, niveaux 40 à 60 ---------- */
// data/wow/pvp.json décrit les paliers ; chaque pièce devient un objet comme les autres (D.items) et une ligne du catalogue (D.pvp.gear).
export function buildArsenal() {
  const A = D.pvp?.arsenal; if (!A || D.pvp.gear.some(g => g.t > 1)) return;
  D.pvp.gear.forEach(g => { g.t = 1; g.lvl = 10; });
  A.tiers.forEach(T => Object.entries(A.nouns).forEach(([role, N]) => A.slots.forEach(([slot, key, w], i) => {
    const ep = T.q >= 4 || !!T.epic?.[slot], res = Math.max(1, Math.round(T.res * Math.min(1, w))), left = Math.round(T.pts * w * (ep && T.q < 4 ? T.epk : 1) - res / 2), stats = {}, M = Object.entries(A.mix[role]);
    M.forEach(([s, k]) => { stats[s] = Math.round(left * k); }); stats[M[0][0]] += left - M.reduce((a, [s]) => a + stats[s], 0); stats.res = res;
    const id = `pvp${T.t}_${role}_${key}`, arm = T.arm && ['arme', 'main gauche'].includes(slot) ? T.arm : T.of;
    ['A', 'H'].forEach(f => { D.items[`${id}_${f}`] = { name: `${N[i]} ${arm[f]}`, slot, q: ep ? 4 : 3, stats, pvp: true }; });
    D.pvp.gear.push({ item: id, t: T.t, lvl: ep && T.q < 4 ? T.eplvl : T.lvl, rank: T.rank[slot], price: Math.round(T.price[slot] * 10000), set: role });
  })));
  buildSets(A);
}
// Un set par rôle, par palier et par camp : ses paliers de pièces dépendent de sa taille (14, 8 ou 5 pièces)
function buildSets(A) {
  const X = A.sets, by = {}; if (!X) return; D.sets = D.sets || {};
  D.pvp.gear.forEach(g => { if (g.item !== 'pvp_tabard') (by[`pvp${g.t}_${g.set}`] ||= { t: g.t, role: g.set, L: [] }).L.push(g.item); });
  Object.entries(by).forEach(([id, { t, role, L }]) => ['A', 'H'].forEach(f => {
    const T = A.tiers.find(x => x.t === t), nm = [].concat(X.names[role])[t > 1 ? 1 : 0], n = typeof nm === 'string' ? nm : nm[f], sid = `${id}_${f}`, items = L.map(k => `${k}_${f}`);
    items.forEach(k => { D.items[k].set = sid; });
    D.sets[sid] = { name: T ? `${n} ${T.of[f]}` : n, short: D.pvp.gearSets.find(x => x.id === role).name[f], pvp: t, role, fac: f, items,
      bonus: X.need[L.length].map((need, i) => { const F = X.fx[role][i], v = F.v[t - 1], b = {}; F.k.forEach(s => { if (['sta', 'main', 'spi'].includes(s)) b[s] = v; else b.bg = { [s]: s === 'open' ? 1 : v / 100 }; }); return [need, b, F.t.replaceAll('{v}', String(v).replace('.', ','))]; }) };
  }));
}
export const gearOpen = (c, g) => rankOf(c) >= g.rank && levelOf(c.xp).level >= (g.lvl || 1);

/* ---------- Honneur et jetons de bataille ---------- */
// Les jetons ne viennent que de l'apprentissage ; une bataille en coûte un.
// Réserve pleine : un jeton qui ne se regagne pas (conv) devient des pièces, au lieu de se perdre sans rien dire.
export const TOKEN_CP = 150;
export function giveTokens(c, n, conv = true) {
  if (!D.pvp || n <= 0) return 0;
  // pas de jetons avant le niveau du premier champ de bataille : ils s'accumuleraient pour rien
  if (!D.pvp.bgs.some(b => featOpen(c, 'bg_' + b.id))) return 0;
  const before = c.pvp.tokens;
  c.pvp.tokens = Math.min(D.pvp.tokenCap, c.pvp.tokens + n);
  const got = c.pvp.tokens - before, over = n - got;
  if (conv && over > 0) { c.copper += over * TOKEN_CP; c.tokOver = (c.tokOver || 0) + over * TOKEN_CP; }
  return got;
}
// Pièces reçues à la place de jetons depuis le dernier message (0 = aucune) ; remis à zéro une fois lu
export const tokenOver = c => { const v = c.tokOver || 0; delete c.tokOver; return v; };
// Rang atteint : l'honneur cumulé, plafonné par le niveau (et toutes les batailles gagnées pour le rang 14)
export function rankOf(c) {
  if (!D.pvp) return 0;
  const L = levelOf(c.xp).level;
  let r = 0;
  D.pvp.ranks.forEach((R, i) => {
    if (c.pvp.honor >= R.honor && L >= R.lvl && (!R.allBg || D.pvp.bgs.every(b => c.pvp.wins[b.id]))) r = i + 1;
  });
  return r;
}
// Honneur en trop : quand le rang suivant est fermé par le niveau (ou qu'il n'y en a plus), l'honneur gagné reste compté
// pour les rangs à venir ET remplit le coffre de guerre du champ joué (c.pvp.fill), propre à ce champ.
export const VET_CHESTS = 5;   // coffres d'un même champ pour son titre de vétéran
const honorCap = c => { const n = D.pvp.ranks[rankOf(c)]; return n ? n.honor : 0; };
export const honorOver = c => !!D.pvp && c.pvp.honor >= honorCap(c) && rankOf(c) > 0;
export const ranksWaiting = c => { const r = rankOf(c); return D.pvp.ranks.slice(r).filter(R => c.pvp.honor >= R.honor).length; };
export const chestNeed = b => Math.round(280 * (b.honorK || 1));
export const chestFull = (c, b) => (c.pvp.fill?.[b.id] || 0) >= chestNeed(b);
export function chestFill(c, b, h) {
  const over = rankOf(c) ? Math.min(h, c.pvp.honor - honorCap(c)) : 0; if (over <= 0) return 0;
  const f = c.pvp.fill = c.pvp.fill || {}; f[b.id] = (f[b.id] || 0) + over; return over;
}
// L'honneur déjà gagné au-delà du rang fermé, avant les coffres : il remplit ceux des champs les plus joués (3 coffres au plus par champ)
export function chestCatchUp(c) {
  if (c.pvp.fill || !honorOver(c)) return;
  const S0 = c.pvp.honor - honorCap(c), L = D.pvp.bgs.filter(b => c.pvp.wins[b.id]), n = L.reduce((a, b) => a + c.pvp.wins[b.id], 0); c.pvp.fill = {};
  L.forEach(b => { c.pvp.fill[b.id] = Math.min(3 * chestNeed(b), Math.round(S0 * c.pvp.wins[b.id] / n)); });
}
export const rankName = (c, r = rankOf(c)) => r ? D.pvp.ranks[r - 1][c.faction] : '';
// titre gagné à l'examen final : « Fléau des pirates » (réussi), « Gardien du trésor khmer » (mention très bien)
const examTitle = c => { const t2 = c.exam?.a2?.tiers || []; if (t2.includes('tb')) return ', Seigneur du Scarabée'; if (t2.includes('pass')) return ', Briseur du mur'; const t = c.exam?.a1?.tiers || []; return t.includes('tb') ? ', Gardien du trésor khmer' : t.includes('pass') ? ', Fléau des pirates' : ''; };
// Titres gagnés (examen, talents ultimes) ; le joueur choisit celui qu'il porte (c.titleSel), sinon celui de l'examen
export function titleOptions(c) {
  const t = c.exam?.a1?.tiers || [], o = [];
  if (t.includes('pass')) o.push(', Fléau des pirates');
  if (t.includes('tb')) o.push(', Gardien du trésor khmer');
  const t2 = c.exam?.a2?.tiers || []; if (t2.includes('pass')) o.push(', Briseur du mur'); if (t2.includes('tb')) o.push(', Seigneur du Scarabée');
  if (c.kills?.['aq40.cthun']) o.push(', Vainqueur de C\'Thun');
  (D.heritage?.lines || []).forEach(l => l.forks[2].forEach(t => (herHas(c, t.id) || D.heritage.oldTitles[t.id] && c.her?.own?.includes(t.id)) && o.push(t.title)));
  if (Object.keys(c.her?.rare || {}).length >= 6) o.push(', Traqueur de rares'); if (Object.keys(c.her?.opus || {}).length >= 3) o.push(', Grand maître artisan'); if (herFull(c) && (c.her?.t?.l || (c.her?.own?.length || 0) >= 12)) o.push(', Héritier d\'Azeroth'); if ((c.her?.chr?.r || 0) >= 12) o.push(', le Chroniqueur');
  talentsOf(c).forEach(x => x.fx.title && o.push(x.fx.title));
  if (Object.keys(c.flawless || {}).length >= 3) o.push(", l'Intouchable");
  if (c.dice4?.all) o.push(', le Bluffeur'); if (D.b4?.post && D.b4.post.pals.every(p => c.post4?.done?.[p.id])) o.push(', Plume du royaume'); if (Object.keys(c.gold || {}).length >= 5) o.push(', le Revanchard'); if ((c.warn || 0) >= 4) o.push(', Stratège du Bastion');
  (D.pvp?.bgs || []).forEach(b => (c.pvp?.chests?.[b.id] || 0) >= VET_CHESTS && b.chest && o.push(b.chest.vet));   // cinq coffres de guerre du même champ
  (D.mine?.miles || []).slice(0, c.mine?.pk || 0).forEach(x => x.title && o.push(x.title));   // le Lustre (js/mine.js)
  [['miles', 'pk'], ['mblack', 'pb']].forEach(([k, n]) => (D.mailbag?.[k] || []).slice(0, c.mail?.[n] || 0).forEach(x => x.title && o.push(x.title)));   // l'album de timbres (js/facteur.js)
  (D.effort?.miles || []).forEach(m => m.title && (m.gong ? c.we?.gong : (c.we?.n || 0) >= m.n) && o.push(m.title));   // l'Effort de guerre (js/effort.js)
  if (Object.keys(c.relics || {}).length >= 5) o.push(', Gardien des reliques');
  if (Object.entries(c.write?.best || {}).filter(([k, v]) => k.endsWith('|memory') && v === 3).length >= 20) o.push(', le Scribe');   // Atelier du scribe
  if (c.craft && D.crafts) { const T = D.crafts.crafts[c.craft.id].titles; for (let i = 1; i <= craftTier(c); i++) o.push(T[i]); (c.craft.titles || []).forEach(x => o.push(x)); }   // métier principal
  [', Mémoire vive', ', Gardien des mots', ', Mémoire de pierre', ', Graveur d\'Angkor', ', Archiviste des Titans'].slice(0, c.memT || 0).forEach(x => o.push(x));   // la Stèle (js/mem.js)
  (c.prof?.titles || []).forEach(x => o.push(x));   // métiers : journal de pêche, livre de cuisine, concours
  if (D.prof) Object.entries(D.prof.profs).forEach(([k, x]) => { const n = c.prof?.[k]?.sk || 0; if (n >= 150) o.push(x.title); if (n >= 300) o.push(x.title2); });   // trois donjons traversés sans mourir
  (c.ng?.titles || []).forEach(x => !o.includes(x) && o.push(x));   // titres reçus de l'ancien héros
  return o;
}
export const examSuffix = c => c.titleSel != null && (c.titleSel === '' || titleOptions(c).includes(c.titleSel)) ? c.titleSel : examTitle(c) || talentsOf(c).map(x => x.fx.title).filter(Boolean).pop() || '';
export const titled = c => { const r = rankOf(c); return (r ? `${rankName(c, r)} ${c.name}` : c.name) + examSuffix(c); };

/* ---------- Bastion ---------- */
// Matériaux : uniquement gagnés en apprenant ; pas de plafond (ils ne se perdent pas)
export function giveMats(c, m) {
  const out = {};
  Object.entries(m).forEach(([k, v]) => { if (v > 0) { c.mats[k] = (c.mats[k] || 0) + v; out[k] = v; } });
  return out;
}
export const bLevel = (c, id) => c.bastion[id] || 0;
// Butin d'une victoire en champ de bataille : une prime (pièces + la ressource propre à ce champ),
// plus ce que rapporte chaque scène gagnée. Chaque champ a sa ressource : bois au Goulet, fer à Arathi…
export function bgSpoils(c, b, scenes, res) {
  const lv = levelOf(c.xp).level, k = copperMult(c), sp = b.spoils?.[c.faction] || {};
  const prime = { copper: Math.round(lv * 20 * k), mats: b.res && b.winRes ? { [b.res]: b.winRes } : {} };
  const lines = [], mats = { ...prime.mats };
  let copper = prime.copper;
  scenes.slice(0, res.length).forEach((s, i) => {
    const g = res[i] && s && sp[s.id];
    if (!g) return;
    const cp = Math.round((g.copper || 0) * lv / 2 * k), m = Object.fromEntries(Object.entries(g).filter(([x]) => x !== 'copper').map(([x, v]) => [x, v * (talentFx(c).resDouble && (x === 'wood' || x === 'stone') ? 2 : 1)]));
    copper += cp; Object.entries(m).forEach(([x, v]) => mats[x] = (mats[x] || 0) + v);
    lines.push({ title: s.title, copper: cp, mats: m });
  });
  return { copper, mats, prime, lines };
}
export const bgHonor = (b, base) => Math.round(base * (b.honorK || 1));

/* ---------- Effets des niveaux de bâtiments ---------- */
export const bossKills = c => Object.keys(c.kills || {}).filter(k => !k.endsWith('.elite')).length;
export const trophyXp = c => bLevel(c, 'trophies') >= 2 ? Math.min(bLevel(c, 'trophies') >= 4 ? .10 : .08, bossKills(c) * .001) : 0;  // +0,1 % par boss de donjon vaincu (élites exclues), 8 % au plus
export const copperMult = c => (1 + intGold(c)) * (bLevel(c, 'hall') >= 4 ? 1.15 : bLevel(c, 'hall') >= 2 ? 1.1 : 1) * (c.craft?.id === 'cout' && craftTier(c) >= 1 ? 1.15 : 1) * (1 + a2Bonus(c)) * (1 + .02 * (c.memT || 0)) * (1 + .02 * (c.bk?.bonus || []).filter(x => x === 'cp').length);                                       // Hôtel niv. 2 : +10 % de pièces
export const legendary = c => bLevel(c, 'trophies') >= 3;                                             // Bastion légendaire
export const recruitDiscount = c => legendary(c) ? .75 : 1;                                           // recrues et promotions −25 %
// Voyageur : la monture choisie (si elle est possédée) accélère les quêtes, +2 à +8 % d'XP
export const mountXp = c => { const m = c.mount && D.bastion?.mounts.find(x => x.id === c.mount); return m && mountOwned(c, m) ? (m.xp || 0) / 100 : 0; };
// Repos (Auberge niv. 2) : 3 % d'un niveau toutes les 8 h d'absence, 1,5 niveau au plus
export const restMax = c => bLevel(c, 'inn') >= 4 ? 2 : 1.5;
// au niveau 60, le repos ne sert plus à rien, sauf en mer : il double les milles (acte 3)
export const topped = c => levelOf(c.xp).level >= MAX_LEVEL && !c.voy;
export function restTick(c) {
  const now = Date.now(), last = c.lastSeen || now; c.lastSeen = now;
  if (bLevel(c, 'inn') < 2) return 0;
  const lv = levelOf(c.xp); if (topped(c)) return 0;
  const cap = Math.round(lv.need * restMax(c)), before = c.rested || 0;
  c.rested = Math.min(cap, before + Math.max(0, (now - last) / 3.6e6 / 8 * .03 * lv.need * (1 + talentFx(c).restK)));
  return Math.round(c.rested - before);
}
// Missions du jour (Hôtel niv. 3) : trois par jour, tirées d'après la date
export const MISSIONS = [
  { id: 'listen', txt: "Réussir 10 questions d'écoute", n: 10, ev: 'ok', types: ['l', 'dlg'], gift: { scroll: 2 } },
  { id: 'write', txt: 'Réussir 6 questions à écrire ou à remettre en ordre', n: 6, ev: 'ok', types: ['d', 't', 'o', 'w'], gift: { iron: 2 } },
  { id: 'many', txt: 'Donner 30 bonnes réponses', n: 30, ev: 'ok', gift: { wood: 4 } },
  { id: 'quests', txt: 'Terminer 2 quêtes', n: 2, ev: 'quest', gift: { wood: 3, scroll: 1 } },
  { id: 'fight', txt: 'Vaincre un élite ou un boss', n: 1, ev: 'kill', gift: { stone: 2, iron: 1 } },
  { id: 'review', txt: 'Descendre dans la Mine aux erreurs, ou raviver la Stèle', n: 1, ev: 'review', gift: { scroll: 2 } },
  { id: 'combo', txt: 'Enchaîner 8 bonnes réponses', n: 8, ev: 'combo', gift: { stone: 3 } },
  { id: 'gram', txt: 'Réussir 2 vérifications de grammaire', n: 2, ev: 'gram', gift: { scroll: 1, stone: 1 } },
];
// Récompense d'une mission du jour : matériaux et pièces
export const MISSION_CP = 150;
export function claimMission(c, id) {
  const d = c.daily, m = MISSIONS.find(x => x.id === id);
  if (!d || !m || d.claimed[id] || (d.prog[id] || 0) < m.n) return null;
  d.claimed[id] = 1; giveMats(c, m.gift); c.copper += MISSION_CP;
  return m;
}
// Changement de jour : ce qui était réussi est versé d'office, et annoncé dans le courrier (c.late)
function collectMissions(c) {
  (c.daily?.picks || []).forEach(id => {
    const m = claimMission(c, id); if (!m) return;
    const L = c.late = c.late || { n: 0, copper: 0, mats: {} };
    L.n++; L.copper += MISSION_CP; Object.entries(m.gift).forEach(([k, v]) => L.mats[k] = (L.mats[k] || 0) + v);
  });
}
export function dailyOf(c) {
  const day = new Date().toDateString();
  if (!c.daily || c.daily.day !== day) {
    collectMissions(c);   // les missions réussies hier mais pas réclamées ne sont pas perdues
    // tirage déterministe (même missions toute la journée) ; Math.imul évite la perte de précision des grands produits
    let h = 2166136261; for (const ch of day + c.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const ids = MISSIONS.map(m => m.id), picks = [];
    for (let i = 0; picks.length < 3 && i < 200; i++) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0; const id = ids[h % ids.length]; if (!picks.includes(id)) picks.push(id); }
    ids.forEach(id => { if (picks.length < 3 && !picks.includes(id)) picks.push(id); });
    c.daily = { day, picks, prog: {}, claimed: {}, words: 0, rumor: 0 };
  }
  return c.daily;
}
export function mission(c, ev, info = {}) {
  // Livres interdits : chaque révision libère une page. Table de guerre : la campagne de la semaine avance avec tout ce que fait le héros.
  if (ev === 'review' && bLevel(c, 'library') >= 4) { const b = c.bk = c.bk || { pages: 2, ch: {}, bonus: [] }; b.pages = Math.min(8, b.pages + 1); }
  if (c.war && !c.war.done && c.war.w === weekNum(dayNum(Date.now()))) { const x = D.b4?.war.camp.find(y => y.id === c.war.id); if (x && (x.ev === ev || (x.ev === 'review' && ev === 'bast')) && (!x.types || x.types.includes(info.t))) c.war.n = Math.min(x.n, c.war.n + 1); }
  if (bLevel(c, 'hall') < 3) return;
  const d = dailyOf(c);
  d.picks.forEach(id => {
    const m = MISSIONS.find(x => x.id === id); if (m.ev !== ev || (m.types && !m.types.includes(info.t))) return;
    d.prog[id] = ev === 'combo' ? Math.max(d.prog[id] || 0, info.combo || 0) : (d.prog[id] || 0) + 1;
  });
}
export const missionsReady = c => bLevel(c, 'hall') >= 3 && dailyOf(c).picks.some(id => !c.daily.claimed[id] && (c.daily.prog[id] || 0) >= MISSIONS.find(m => m.id === id).n);
export const bastionLevel = c => Object.values(c.bastion).reduce((a, v) => a + v, 0);
export function bastionTitle(c) { const L = bastionLevel(c); let t = ''; D.bastion.ranksTitle.forEach(([n, name]) => { if (L >= n) t = name; }); return legendary(c) ? `${t} légendaire` : t; }
// S'ouvre au niveau 11 ; un Bastion déjà commencé reste ouvert
export const bastionOpen = c => !!D.bastion && (levelOf(c.xp).level >= D.bastion.unlockLevel || bastionLevel(c) > 0 || !!c.ng?.lamps);
// Bâtiment disponible à la construction : son niveau est atteint (un bâtiment déjà construit reste toujours accessible)
export const bUnlocked = (c, b) => !b.closed && (!b.lvl || (D.path?.some(p => p.id === 'b_' + b.id) ? featOpen(c, 'b_' + b.id) : levelOf(c.xp).level >= b.lvl) || bLevel(c, b.id) > 0);
// L'Hôtel et la Caserne sont offerts à l'ouverture du Bastion, pour recruter son escouade avant le premier Goulet
export function grantFree(c) {
  if (!D.bastion?.free || levelOf(c.xp).level < D.bastion.unlockLevel) return false;
  let ch = false;
  Object.entries(D.bastion.free).forEach(([id, l]) => { if (bLevel(c, id) < l && !c.ng?.dim?.[id]) { c.bastion[id] = l; ch = true; } });
  return ch;
}
// Ce qui s'ouvre entre deux niveaux (pour la fenêtre de montée de niveau)
export function unlocksBetween(c, from, to) {
  const out = [], hit = l => l > from && l <= to;
  if (D.path?.length) return D.path.filter(p => !p.when && hit(p.lvl) && !c.known?.[p.id]).map(p => ({ kind: 'path', name: fac(c, p.name), icon: p.icon, color: p.color }));
  (D.pvp?.bgs || []).forEach(bg => { if (!bg.soon && hit(bg.lvl)) out.push({ kind: 'bg', name: bg.name, icon: bg.icon }); });
  if (D.bastion) {
    if (hit(D.bastion.unlockLevel)) out.push({ kind: 'bastion', name: fac(c, D.bastion.name), free: Object.keys(D.bastion.free || {}).map(id => fac(c, D.bastion.buildings.find(b => b.id === id).name)) });
    D.bastion.buildings.forEach(b => { if (b.lvl && b.lvl !== D.bastion.unlockLevel && hit(b.lvl)) out.push({ kind: 'building', name: fac(c, b.name), icon: fac(c, b.icon) }); });
  }
  return out;
}
/* ---------- Courrier du jour et coffre de la semaine ---------- */
// À la première ouverture de chaque jour : du repos (il double l'XP gagnée en apprenant) et des pièces, qui grandissent sur une série de 7 jours.
// À la première ouverture de chaque semaine (à partir du lundi) : un coffre. Le Bureau de poste les rend plus généreux.
export const LOGIN_DAYS = [3, 3, 4, 4, 5, 5, 8];   // repos, en % d'un niveau, du 1er au 7e jour de la série
const dayNum = d => Math.floor((d - new Date(d).getTimezoneOffset() * 6e4) / 864e5);  // numéro du jour local
const weekNum = n => Math.floor((n + 3) / 7);                                          // semaines du lundi au dimanche
export const postMult = c => [1, 1.5, 1.5, 2, 2][bLevel(c, 'post')] || 1;
export function loginCheck(c, now = Date.now()) {
  const today = dayNum(now), L = c.login = c.login || { day: null, streak: 0, best: 0, week: null };
  if (L.day === today || L.day - today === 1) return null;   // un jour de moins : on a voyagé vers l'ouest, la série continue
  // deux héros liés (Nouvelle Partie+) : un seul courrier et un seul coffre pour les deux, et la même série
  const tw = twins(c).find(x => x.login?.day === today); if (tw) { c.login = { ...tw.login }; return null; }
  const last = twins(c).map(x => x.login).filter(x => x && x.day > (L.day ?? -1)).sort((a, b) => b.day - a.day)[0]; if (last) Object.assign(L, last);
  const gap = L.day == null ? 99 : today - L.day;
  const spare = 1 + (bLevel(c, 'post') >= 2 ? 1 : 0) + (gift(c) === 'orc' ? 1 : 0);   // jours tolérés : Bureau de poste (niv. 2), don des Orcs
  L.streak = gap >= 1 && gap <= spare ? L.streak + 1 : 1;
  L.best = Math.max(L.best || 0, L.streak); L.day = today;
  if (bLevel(c, 'hall') >= 3) dailyOf(c);   // verse les missions d'hier restées en attente
  const late = c.late || null; delete c.late;
  const full = r => !maxed && !r;           // réserve de repos déjà pleine : on le dira
  const lv = levelOf(c.xp), k = postMult(c), slot = (L.streak - 1) % 7, maxed = lv.level >= MAX_LEVEL;
  const cap = Math.round(lv.need * restMax(c));
  const TF = talentFx(c), mk = 1 + TF.mailK;   // Crochetage : courrier et coffre plus riches ; Bénédiction de lumière : repos plus rapide
  const addRest = pct => { if (maxed) return 0; const before = c.rested || 0; c.rested = Math.min(cap, before + lv.need * pct / 100 * k * (1 + TF.restK)); return Math.round(c.rested - before); };
  const day = { slot, streak: L.streak, rest: addRest(LOGIN_DAYS[slot]), copper: Math.round(lv.level * (4 + slot) * (slot === 6 ? 2 : 1) * k * (maxed ? 3 : 1) * mk), tokens: 0 };
  day.full = full(day.rest); tokenOver(c);
  if (slot === 6 && bLevel(c, 'post') >= 3) { day.tokens = giveTokens(c, bLevel(c, 'post') >= 4 ? 2 : 1); day.over = tokenOver(c); }
  let week = null;
  if (L.week !== weekNum(today)) {
    L.week = weekNum(today);
    week = { rest: addRest(25), copper: Math.round(lv.level * 40 * k * (maxed ? 3 : 1) * mk), tokens: giveTokens(c, 1) };
    week.full = full(week.rest); week.over = tokenOver(c);
  }
  c.copper += day.copper + (week ? week.copper : 0);
  return { day, week, mult: k, late };
}
export function canAfford(c, cost) { return Object.entries(cost).every(([k, v]) => k === 'copper' ? c.copper >= v : (c.mats[k] || 0) >= v); }
export function mountOwned(c, m) {
  const n = m.need; if (c.ng?.mounts?.includes(m.id)) return true;
  if (n.prof) return !!c.prof?.fishing?.turtle;   // journal de pêche complet, tout en brillant
  if (n.building) return bLevel(c, n.building) >= n.level;
  if (n.race) return (c.race4?.gold || 0) >= n.race;
  if (n.mine) return (c.mine?.n || 0) >= n.mine;
  if (n.effort) return !!c.we?.gong;   // Effort de guerre : 30 caisses, puis le gong
  if (n.rank) return rankOf(c) >= n.rank;
  if (n.win) return !!c.pvp.wins[n.win];
  if (n.her) return n.her === 'all' ? herFull(c) && (!!c.her?.t?.l || (c.her?.own?.length || 0) >= 12) : Object.keys(c.her?.rare || {}).length >= 12;
  if (n.exam) return (c.exam?.[n.exam]?.tiers || []).includes(n.tier);
  return false;
}

/* ---------- Recrues de la Caserne ---------- */
// Tirage au hasard : plus le héros monte de niveau (et la Caserne), plus il y a de candidats et de vétérans
const RND = a => a[Math.floor(Math.random() * a.length)];
export function boardSize(c) { const L = levelOf(c.xp).level; let n = 2; D.recruits.candidates.forEach(([lv, k]) => { if (L >= lv) n = k; }); return n; }
export const rosterMax = c => D.recruits.roster[Math.max(0, bLevel(c, 'barracks') - 1)] || 0;
export function rollCandidate(c) {
  const R = D.recruits, L = levelOf(c.xp).level, cb = bLevel(c, 'barracks');
  const okCls = Object.entries(R.classes).filter(([, k]) => k.races.some(r => R.races[r].fac === c.faction));
  const [cls, K] = RND(okCls);
  const spec = RND(K.specs);
  const race = RND(K.races.filter(r => R.races[r].fac === c.faction));
  const sex = Math.random() < .5 ? 'm' : 'f', RA = R.races[race];
  const epic = Math.max(0, (L - 20) * .006 + (cb - 1) * .02), rare = .1 + L * .008 + (cb - 1) * .05;
  const x = Math.random(), q = x < epic ? 4 : x < epic + rare ? 3 : 2;
  return { id: 'r' + Math.random().toString(36).slice(2, 9), name: RND(RA[sex]), sex, race, cls, spec: spec.id, q, origin: RND(RA.origin), eq: {} };
}
export function newBoard(c) {
  const taken = new Set(c.recruits.map(r => r.name)), items = [];
  for (let i = 0, tries = 0; i < boardSize(c) && tries < 50; tries++) { const r = rollCandidate(c); if (taken.has(r.name)) continue; taken.add(r.name); items.push(r); i++; }
  c.board = { items, lvl: levelOf(c.xp).level }; return c.board;
}
// la caractéristique principale peut dépendre de la spécialisation (druide Félin : Agilité, paladin Sacré : Intelligence…)
export const recruitInfo = r => { const K0 = D.recruits.classes[r.cls], S = K0.specs.find(s => s.id === r.spec), K = S?.main ? { ...K0, main: S.main } : K0; return { K, S, RA: D.recruits.races[r.race] }; };
// Objet porté par qui ? (héros ou une recrue) — un objet ne peut être porté qu'une fois
export function wearer(c, k) {
  if (Object.values(c.eq).includes(k)) return 'hero';
  const r = c.recruits.find(r => Object.values(r.eq).includes(k)); return r ? r.id : null;
}
export function recruitStats(c, r) {
  const t = { sta: 0, int: 0, str: 0, agi: 0, spi: 0, res: 0 }, main = recruitInfo(r).K.main;
  Object.values(r.eq).forEach(k => Object.entries(itemStats(c, k, main)).forEach(([s, v]) => t[s] = (t[s] || 0) + v));
  Object.entries(setStats(r, main)).forEach(([s, v]) => { t[s] = (t[s] || 0) + v; });   // sets d'équipement
  const kb = talentFx(c).recruitStats || 0; if (kb) Object.keys(t).forEach(s => { if (s !== 'res') t[s] += kb; });   // Bénédiction des rois
  return t;
}

// Talents d'une recrue : le 1er au palier bleu (Vétéran), le 2e au palier violet (Champion)
export function recruitTalents(r) {
  const { S } = recruitInfo(r), fx = D.recruits.talentFx[S.role];
  return S.talents.map(([name, desc], i) => ({ name, desc, fx: fx[i], on: r.q >= 3 + i }));
}
// Le Marcheur du Vide se promeut avec des fragments d'âme (Démoniste)
const VOID_COST = { 3: 10, 4: 25, 5: 60 };
export function promoteCost(c, r) {
  if (r.cls === 'voidwalker') return VOID_COST[r.q + 1] ? { insignia: 0, copper: 0, shards: VOID_COST[r.q + 1] } : null;
  const p = D.recruits.promote[r.q + 1]; return p ? { ...p, copper: Math.round(p.copper * recruitDiscount(c)) } : null;
}
export function canPromote(c, r) {
  const p = promoteCost(c, r); if (!p) return false;
  return c.insignia >= p.insignia && c.copper >= p.copper && (c.shards || 0) >= (p.shards || 0) && (!p.lvl || levelOf(c.xp).level >= p.lvl);
}
export function promote(c, r) {
  if (!canPromote(c, r)) return false;
  const p = promoteCost(c, r); c.insignia -= p.insignia; c.copper -= p.copper; c.shards = (c.shards || 0) - (p.shards || 0); r.q++; return true;
}

/* ---------- Talents de classe ----------
   1 point toutes les 2 unités de l'A1 (A1-2, 4, 6, 8, 10) : 5 points. Le premier talent choisit la branche
   (Protection ou Sacré pour le Paladin) ; ses 3 talents de base se prennent dans l'ordre, puis une
   spécialisation (a ou b) : son talent, puis son ultime. Les talents se réinitialisent contre des pièces. */
export const talentTree = c => D.talents?.classes?.[c.cls] || [];
const branchTalents = b => [...b.core, ...b.forks.flatMap(f => f.talents)];
export const talentPts = c => Math.floor(D.units.filter(u => /^a1-(0[1-9]|10)$/.test(u.id) && unitDone(c, u)).length / 2);
export const talentsOf = c => { const on = new Set(c.talents || []); return talentTree(c).flatMap(branchTalents).filter(t => on.has(t.id)); };
export const talentFree = c => Math.max(0, talentPts(c) - (c.talents || []).length);
export const talentBranch = c => talentTree(c).find(b => branchTalents(b).some(t => (c.talents || []).includes(t.id))) || null;
export function talentState(c, id) {
  const on = new Set(c.talents || []);
  if (on.has(id)) return 'on';
  const b = talentTree(c).find(x => branchTalents(x).some(t => t.id === id)); if (!b) return 'none';
  const mine = talentBranch(c);
  if (mine && mine !== b) return 'other';
  const ci = b.core.findIndex(t => t.id === id);
  if (ci >= 0) { if (b.core.slice(0, ci).some(t => !on.has(t.id))) return 'locked'; }
  else {
    if (b.core.some(t => !on.has(t.id))) return 'locked';
    const f = b.forks.find(x => x.talents.some(t => t.id === id)), chosen = b.forks.find(x => x.talents.some(t => on.has(t.id)));
    if (chosen && chosen !== f) return 'other';
    if (f.talents[1].id === id && !on.has(f.talents[0].id)) return 'locked';
  }
  return talentFree(c) > 0 ? 'open' : 'nopts';
}
export function learnTalent(c, id) { if (talentState(c, id) !== 'open') return false; (c.talents ||= []).push(id); return true; }
// Talents gardés d'une ancienne version des arbres qui ne respectent plus les règles : on rend les points
export function talentsCheck(c) {
  const ids = c.talents || []; if (!ids.length) return true;
  const keep = c.talents; c.talents = []; let ok = ids.length <= talentPts(c);
  for (const id of ids) { const st = talentState({ ...c, talents: c.talents }, id); if (st !== 'open' && st !== 'nopts') { ok = false; break; } c.talents.push(id); }
  if (!ok) c.talents = []; else c.talents = keep;
  return ok;
}
export const respecCost = c => Math.min(5, 1 + (c.respec || 0)) * 10000;   // 1 pièce d'or, puis une de plus à chaque fois, 5 au plus
export function resetTalents(c) { const cost = respecCost(c); if (!(c.talents || []).length || c.copper < cost) return false; c.copper -= cost; c.respec = (c.respec || 0) + 1; c.talents = []; if (c.titleSel && !titleOptions(c).includes(c.titleSel)) delete c.titleSel; return true; }
const TFX0 = { restK: 0, mailK: 0, sellK: 0, slot: null, hp: 0, crit: 0, dodge: 0, regen: 0, okHeal: 0, xp: 0, between: 0, potion: 0, dmgIn: 0, time: 0, elim: 0, extraCharge: 0, rage: 0, energy: 0, bgIn: 0, bgOut: 0, firstErr: 0, firstCut: 0, shieldStart: 0, heal25: 0, healLow: 0, cheatDeath: 0, opener: 0, execute: 0, double: 0, dot: 0, ignoreErr: '' };
/* ---------- Arbre d'Héritage (data/heritage.json, écrans dans js/lineage.js) ----------
   Une lignée, puis un talent sur deux à trois carrefours : rien ne se rend, et le reste est perdu pour ce héros.
   Une unité sur trois ouvre un choix, les deux suivantes le font grandir (rangs 1 à 3). En Nouvelle Partie+, l'arbre est adulte
   et chaque lettre nourrit une greffe : une seconde lignée, sans sa cime, puis un fruit propre au mariage des deux.
   c.her.t = { l: lignée, k: ['a' ou 'b' à chaque carrefour], g: greffe, gk: [ses deux carrefours] } ; c.her.own : talents de l'arbre d'avant la v0.145 (titres). */
export const herLine = id => (D.heritage?.lines || []).find(l => l.id === id) || null;
export const herT = c => c?.her?.t || {};
const a2Done = c => D.units.filter(u => !isA1(u) && unitDone(c, u)).length;
export const herN = c => !D.heritage ? 0 : c.ng ? 12 : Math.min(12, a2Done(c));       // unités de l'acte 2 qui nourrissent l'arbre
export const herL = c => c.ng && D.heritage ? Math.min(12, a2Done(c)) : 0;             // lettres qui nourrissent la greffe
export const herRank = (n, i) => Math.max(0, Math.min(3, n - 3 * i));                  // rang de l'étage i (0 : racine… 3 : cime)
export const herFork = (l, i, k) => herLine(l)?.forks[i - 1]?.[k === 'b' ? 1 : 0] || null;
// Les talents du héros, avec leur rang. Calculé souvent (talentFx) : gardé tant que rien n'a changé
let HC = null;
export function herOwn(c) {
  const t = herT(c); if (!t.l || !D.heritage) return [];
  const key = [c.id, D.units === D.base?.units, Object.keys(c.stars || {}).length, Object.keys(c.kills || {}).length, Object.keys(c.ng?.letters || {}).length, t.l, t.k, t.g, t.gk].join('|'); if (HC?.key === key) return HC.L;
  const n = herN(c), g = herL(c), L = [], put = (T, r, at) => T && r > 0 && L.push({ ...T, r, at });
  put(herLine(t.l).root, herRank(n, 0), 'l0'); [1, 2, 3].forEach(i => t.k?.[i - 1] && put(herFork(t.l, i, t.k[i - 1]), herRank(n, i), 'l' + i));
  if (t.g) { put(herLine(t.g).root, herRank(g, 0), 'g0'); [1, 2].forEach(i => t.gk?.[i - 1] && put(herFork(t.g, i, t.gk[i - 1]), herRank(g, i), 'g' + i)); put(D.heritage.fruits[`${t.l}>${t.g}`], herRank(g, 3), 'g3'); }
  HC = { key, L }; return L;
}
export const herHas = (c, id) => herOwn(c).find(t => t.id === id)?.r || 0;             // rang du talent, 0 s'il n'est pas à ce héros
export const herV = (c, id) => { const t = herOwn(c).find(x => x.id === id); return t ? t.n[t.r - 1] : 0; };
// Les choix qui attendent : la lignée, un carrefour, la greffe et ses deux carrefours
export function herTodo(c) {
  const t = herT(c), n = herN(c), g = herL(c), o = []; if (!n) return o;
  if (!t.l) return [{ k: 'l', i: 0 }];
  for (let i = 1; i < 4; i++) if (herRank(n, i) > 0 && !t.k?.[i - 1]) { o.push({ k: 'k', i }); break; }   // dans l'ordre
  if (g && !t.g) o.push({ k: 'g', i: 0 });
  if (t.g) for (let i = 1; i < 3; i++) if (herRank(g, i) > 0 && !t.gk?.[i - 1]) { o.push({ k: 'gk', i }); break; }
  return o;
}
export function herPick(c, k, v, i = 0) {   // un choix est définitif
  if (!herTodo(c).some(x => x.k === k && x.i === i)) return false; const h = c.her = c.her || {}, t = h.t = h.t || {};
  if (k === 'l') t.l = v; else if (k === 'g') { if (v === t.l) return false; t.g = v; } else { const a = t[k] = t[k] || []; a[i - 1] = v; }
  if (k === 'l' && c.ng && !c.ng.rival.lin) c.ng.rival.lin = v;
  if (herHas(c, 'tome') && !h.tomes?.length) h.tomes = [h.tome || 'xp'];
  return true;
}
// Les activités : ouvertes à tous, unité après unité
export const herOpen = (c, k) => (!!c.ng || !!c.a2?.mode) && herN(c) >= (D.heritage?.open[k] || 99);
export const herFull = c => herN(c) >= 12;
// tomes de la Bibliothèque vivante : unités A2 à 15 étoiles sur 15
// En Nouvelle Partie+, ceux de l'ancien héros suivent : comptés au départ (c.ng.tomes), ou chez lui s'il était déjà parti
const tomesIn = (c, L) => L.filter(u => !isA1(u) && u.quests.every(q => (c.stars[`${u.id}.${q.id}`] || 0) >= 3)).length;
export const herTomes = c => !c.ng ? tomesIn(c, D.base?.units || D.units) : c.ng.tomes ?? (o => o ? tomesIn(o, D.base?.units || D.units) : 0)(S.chars.find(x => x.id === c.ng.from));
export const TOMES = { xp: ['XP', n => ({ xp: .005 * n }), n => `+${(n / 2).toLocaleString('fr-FR')} % d'XP`], crit: ['Critique', n => ({ crit: .0025 * n }), n => `+${(n / 4).toLocaleString('fr-FR')} % de coups critiques`], hp: ['Endurance', n => ({ hp: .0075 * n }), n => `+${(n * .75).toLocaleString('fr-FR')} % de points de vie`], regen: ['Second souffle', n => ({ regen: .02 * n }), n => `+${n * 2} % de points de vie rendus par bonne réponse`] };
// Pièce de lignée : la gravure tient à un emplacement, et ne dépasse jamais un point tous les cinq niveaux
export const heirPts = c => { const h = c.her?.heir; return h && h.s && c.eq?.[h.s] ? Math.min(h.n || 0, herV(c, 'heir'), Math.ceil(levelOf(c.xp).level / 5)) : 0; };
const sureK = c => 1 + (c?.her?.t ? herV(c, 'sure') : 0);   // Main sûre
// Ce qui ne vaut que pendant une traversée (c.dflags) : objets de la trousse et trophées
export const herKit = (c, did) => { const f = c.dflags; return f && f.did === did && f.lk ? [...f.lk.map(id => D.heritage.kit.find(x => x.id === id)?.fx), ...(f.tro || []).map(id => D.heritage.pacts.find(x => x.id === id)?.tro.fx)].filter(Boolean) : []; };
export const herPacts = (c, did) => (c.dflags?.did === did && c.dflags.pact) || [];
function herFx(c) {
  if (!D.heritage || !c.her) return []; const out = [], own = herOwn(c), v = t => t.n[t.r - 1];
  own.forEach(t => { const x = { brash: { brash: v(t) }, vet: { hp: v(t) }, sage: { sageBtn: v(t) }, redeem: { redeemBtn: v(t) }, call: { heroCall: v(t) }, last: { lastBreath: v(t) }, camp: { recruitHp: v(t), recruitAtk: v(t) }, joker: { jokerBtn: 1 } }[t.id]; if (x) out.push(x);
    if (t.id === 'tome') { const n = herTomes(c); (c.her.tomes || []).slice(0, v(t)).forEach(k => TOMES[k] && out.push(TOMES[k][1](n))); } });
  if (c.ng && herFull(c)) out.push({ xp: .05 });   // arbre adulte : promis pour la Nouvelle Partie+
  if (c.her.swift === new Date().toDateString()) out.push({ time: 2 });   // parchemin de rapidité (Sac de l'aventurier)
  return out;
}
export function talentFx(c) {
  const o = { ...TFX0 };
  const add = fx => Object.entries(fx).forEach(([k, v]) => { if (k === 'title') return; if (typeof v === 'number') o[k] = (o[k] || 0) + v; else if (v && typeof v === 'object') o[k] = { ...(o[k] || {}), ...v }; else o[k] = v; });
  const br = talentBranch(c); if (br?.bonus) add(br.bonus.fx);          // bonus de spécialisation, dès le choix de la branche
  talentsOf(c).forEach(t => add(t.fx));
  setBonuses(c).forEach(([b]) => b.fx && add(b.fx));   // sets de raid
  herFx(c).forEach(add);                                // arbre d'Héritage
  craftFx(c).forEach(add);                              // métier principal
  if (c.relics) Object.keys(c.relics).forEach(k => D.relics?.[k] && add(D.relics[k].fx));   // reliques du Gantelet
  if (c.bk?.bonus?.length) add({ xp: .02 * c.bk.bonus.filter(x => x === 'xp').length });   // savoirs des Livres interdits
  if (c.memT) add({ xp: .02 * c.memT });                 // paliers de la Stèle
  const ad = activeDish(c); if (ad) add(dishFx(ad));   // plat de Cuisine en cours (3 séances)
  return o;
}

// Pouvoir de combat, selon la spécialisation : renforcé (buff) ou remplacé par un sort de la branche
export function abilityOf(c) {
  const base = D.classes.classes[c.cls].ability, a0 = talentBranch(c)?.ability, a = a0?.descEar && earOnly(c) ? { ...a0, desc: a0.descEar } : a0;
  if (!a) return base;
  const T = talentFx(c), cost = T.abCost ? { cost: T.abCost } : {};
  if (a.mode === 'buff') return { ...base, ...a.set, ...cost, name: a.name, short: a.short, desc: a.desc, spec: 'buff', baseName: base.name };
  const { mode, ...rest } = a; return { ...rest, ...cost, spec: 'replace', baseName: base.name };
}

// Vente au marchand : un quart de la valeur de l'objet (niveau et rareté), +50 % avec Receleur
export const sellPrice = (c, k) => { const it = item(k); if (!it || OWN.includes(k)) return 0; return Math.max(1, Math.round(ilvl(k) * (1 + it.q) * 2.5 * (1 + (talentFx(c).sellK || 0)))); };
export const itemWorn = (c, k) => Object.values(c.eq).includes(k) || (c.recruits || []).some(r => Object.values(r.eq || {}).includes(k));
export function sellItem(c, k) { if (itemWorn(c, k) || OWN.includes(k)) return 0; const i = c.inv.indexOf(k); if (i < 0) return 0; const p = sellPrice(c, k); if (!Number.isFinite(p)) return 0; c.inv.splice(i, 1); c.copper += p; return p; }

// Talents qui comptent pour l'adaptation des ennemis : ceux qui servent en combat (pas le butin, l'XP, le Bastion…)
export const combatTalentPts = c => globalThis.__talPts ?? talentsOf(c).filter(t => !t.oc).length;

// Marcheur du Vide : présent dans la caserne tant que le talent est appris
export function syncVoidwalker(c) {
  const has = c.cls === 'warlock' && talentsOf(c).some(t => t.fx.voidwalker), v = (c.recruits || []).find(r => r.cls === 'voidwalker');
  if (has && !v) c.recruits.push({ id: 'void', name: 'Marcheur du Vide', sex: 'm', race: 'void', cls: 'voidwalker', spec: 'void', q: c.voidQ || 2, origin: 'Le Néant distordu', eq: {} });
  if (!has && v) { c.voidQ = v.q; Object.keys(v.eq).forEach(s => delete v.eq[s]); c.recruits = c.recruits.filter(r => r !== v); c.party = (c.party || []).filter(id => id !== 'void'); }
}

/* ---------- Cannes à pêche (« cannes » et « moulinet » dans professions.json) ---------- */
// La tension monte moins vite avec chaque canne : la baisse s'étale de la première à la dernière. Ajouter une canne à la liste redistribue tout.
const rodTens = i => { const { tension: [a, b], list } = D.prof.cannes; return Math.round(a + (b - a) * i / Math.max(1, list.length - 1)); };
export const rodList = c => D.prof.cannes.list.map((x, i) => ({ ...x, tens: rodTens(i), own: !!profOf(c).fishing[x.id] }));
const rodBits = x => [x.prise && `la prise monte ${x.prise} % plus vite`, x.trait && `l'aiguille va ${x.trait} % plus vite`, `la tension monte ${x.tens} % moins vite`].filter(Boolean);
export const rodShort = x => [x.prise && `prise +${x.prise} %`, x.trait && `aiguille +${x.trait} %`, `tension −${x.tens} %`].filter(Boolean).join(', ');
function rodText(id) { const i = D.prof.cannes.list.findIndex(x => x.id === id), B = rodBits({ ...D.prof.cannes.list[i], tens: rodTens(i) }); return B.length > 1 ? `${B.slice(0, -1).join(', ')} et ${B.at(-1)}` : B[0]; }
// Ce que donnent les cannes du héros : le meilleur de chacune
export const rodOf = c => rodList(c).filter(x => x.own).reduce((a, x) => ({ name: x.name, prise: Math.max(a.prise, x.prise || 0), trait: Math.max(a.trait, x.trait || 0), tens: Math.max(a.tens, x.tens) }), { name: '', prise: 0, trait: 0, tens: 0 });
// Le combat contre un poisson : selon sa rareté, et ses propres réglages s'il en a (« mou »)
export const reelOf = f => ({ ...(D.prof.moulinet[f.rar] || D.prof.moulinet.at(-1)), ...f.mou });

/* ============ Métiers (secondaires : Secourisme, Pêche, Cuisine) ============ */
// métiers secondaires : ouverts tôt (niveau 3), pour farmer dès les premiers donjons ; les principaux viendront avec le Bastion
export const profOpen = c => !!D.prof && featOpen(c, 'aid');
export function profOf(c) {
  c.prof = c.prof || {};
  ['firstaid', 'fishing', 'cooking'].forEach(k => c.prof[k] = c.prof[k] || { sk: 0, rec: [] });
  c.prof.fishing.journal = c.prof.fishing.journal || {}; c.prof.cooking.book = c.prof.cooking.book || {};
  c.prof.titles = c.prof.titles || [];
  return c.prof;
}
export const tierOf = sk => { let n = 'Débutant'; for (const [lv, name] of D.prof.tiers) if (sk >= lv) n = name; return n; };
// points de métier : plafonnés à 150, puis à 300 une fois Artisan (formation dans l'acte 2) ; un palier franchi est signalé (titres à 150 et 300)
export function skillUp(c, k, n) {
  const p = profOf(c)[k], before = p.sk; p.sk = Math.min(p.artisan ? D.prof.capArt : D.prof.cap, p.sk + Math.max(0, Math.round(n)));
  const tier = tierOf(p.sk) !== tierOf(before) ? tierOf(p.sk) : null, mem = p.her?.length ? herSync(c) : [];
  if (mem.length) setTimeout(() => toast(mem.length > 1 ? `📜 ${mem.length} recettes de ton ancien héros te reviennent : ${mem.slice(0, 2).join(', ')}${mem.length > 2 ? '…' : '.'}` : `📜 Une recette de ton ancien héros te revient : ${mem[0]}.`, 4200), 700);
  return { gain: p.sk - before, tier, sk: p.sk };
}
// Ce que l'ancien héros a transmis (Nouvelle Partie+, « legs » dans professions.json)
export const leg = (c, k) => !!c.ng?.legs?.includes(k);
// Ses recettes reviennent d'elles-mêmes au nouveau héros, dès que le niveau est là : cooking.her, firstaid.her
export function herSync(c) {
  const p = profOf(c), out = [];
  [['cooking', D.prof.dishes], ['firstaid', D.prof.bandages]].forEach(([k, L]) => {
    const x = p[k]; if (!x.her?.length) return;
    x.her = x.her.filter(id => { const r = L.find(y => y.id === id); if (!r || x.rec.includes(id)) return false; if (r.lvl > x.sk || (r.art || k === 'firstaid' && r.lvl >= 150) && !x.artisan) return true; x.rec.push(id); out.push(r.name); return false; });
  });
  return out;
}
// un plat dure 4 séances : une de plus avec la Marmite du chef, une de plus avec la Gourde du nomade
export const dishLen = c => 4 + (leg(c, 'cooking') ? 1 : 0) + (profOf(c).cooking.pot ? 1 : 0) + (profOf(c).cooking.gourd ? 1 : 0);
/* Plat mitonné : maitrisé, puis cuisiné quand même à la main. Son effet grandit d'un cinquième (arrondi au-dessus), d'un point quand il
   se compte en secondes ou en questions ; un effet sans chiffre dure une séance de plus. c.prof.cooking.fin = { plat: combien au garde-manger } */
const FCOUNT = new Set(['time', 'elim', 'opener']), FFLAT = new Set(['parryGold', 'bossGold']), UPK = (k, v) => FCOUNT.has(k) ? v + 1 : FFLAT.has(k) ? Math.round(v * 1.2) : v < 1 ? Math.ceil(v * 120 - 1e-6) / 100 : v;
export const finePlus = d => Object.fromEntries(Object.entries(d.fx).map(([k, v]) => [k, UPK(k, v)])), fineLonger = d => Object.entries(d.fx).every(([k, v]) => UPK(k, v) === v);
export const dishFx = a => { const d = dishById(a.id); return !d ? {} : a.fin ? finePlus(d) : d.fx; };
// l'effet écrit, avec les chiffres du plat mitonné
export function dishEff(d, fin) {
  if (!fin) return d.eff; if (fineLonger(d)) return d.bg ? d.eff : `${d.eff}. Mitonné : une séance de plus`; let t = d.eff;
  Object.entries(d.fx).forEach(([k, v]) => { const n = UPK(k, v); if (k === 'dishFirstErr') { t = t.replace('la moitié des points de vie', `${Math.round((1 - n) * 100)} % des points de vie`); return; } const [a, b] = v < 1 ? [Math.round(v * 100), Math.round(n * 100)] : [v, n]; t = t.replace(new RegExp(`(^|[^\\d§])${a}(?=\\D|$)`), `$1§${b}`); });
  return t.replace(/§/g, '');
}
export const fineN = (c, d) => Math.min(c.prof?.cooking?.fin?.[d.id] || 0, c.bag['dish_' + d.id] || 0);
export const dishById = id => D.prof?.dishes.find(d => d.id === id);
// Délice de déviant : pirate ou ninja, tant que le plat dure
const MASK = { pirate: ['bicorne', 'patch'], ninja: ['hood:#1b1a26', 'bandana:#2a2836'] };
export const costume = c => { const a = activeDish(c); return a?.co && dishById(a.id)?.fx.costume ? MASK[a.co] : null; };
export function activeDish(c) { const a = c.prof?.cooking?.active; return a && a.left >= 0 && dishById(a.id) ? a : null; }
// au début de chaque séance : le plat sert encore pour celle-ci, puis s'épuise
// un plat = 4 séances (5 avec la Marmite du chef) : chaque leçon, révision ou combat (boss compris) en coûte une
export function consumeDish(c, cost = 1) { const a = c.prof?.cooking?.active; if (!a) return; if (a.left <= 0) delete c.prof.cooking.active; else a.left = Math.max(0, a.left - cost); }
// Composants de chaque région : t = étoffes, v = viandes (la première tombe plus souvent), r = trouvailles rares, chez les élites et les boss
export const CLOTH = ['linen', 'wool', 'silk', 'mageweave', 'runecloth'], RARE_P = 1 / 3, RECIPE_P = .04;
// La chance monte à chaque essai manqué (p, puis 2p, 3p…) et repart de zéro quand ça tombe : une trouvaille rare arrive au plus tard au 3e combat
const luckAt = (c, id, p) => Math.min(1, p * ((profOf(c).luck?.[id] || 0) + 1));
function luck(c, id, p) { const L = profOf(c).luck = profOf(c).luck || {}, ok = Math.random() < luckAt(c, id, p); if (ok) delete L[id]; else L[id] = (L[id] || 0) + 1; return ok; }
export const rareChance = (c, k) => luckAt(c, k, RARE_P);
export function regionLoot(c, u) { const b = D.prof?.butin?.[u.id], x = b?.[c.faction] || b?.A; return { t: b?.t || ['linen'], v: x?.v || [], r: x?.r || [] }; }
const lootUnits = c => { const a2 = c.a2?.mode || c.ng?.duel; return [...allUnits(), ...(a2 ? D.raidUnits || [] : [])].filter(u => a2 || u.id.startsWith('a1')); };
// Carnet de récolte : { composant: [régions où on l'a trouvé] }. Au premier passage, on y note les régions déjà finies.
export function lootSeen(c) {
  const p = profOf(c); if (p.src && p.srcV === 3) return p.src; p.srcV = 3; const S = p.src = p.src || {}, put = (k, id) => { const L = S[k] = S[k] || []; if (!L.includes(id)) L.push(id); }, cook = featOpen(c, 'cook');
  lootUnits(c).forEach(u => { const R = regionLoot(c, u), did = fac(c, u.dungeon), B = D.dungeons[did]?.bosses || [], all = B.length > 0 && B.every(b => c.kills[`${did}.${b.id}`]); if (u.raid ? !all : !u.quests.every(q => c.stars[`${u.id}.${q.id}`])) return; R.t.forEach(k => put(k, u.id)); if (cook) { R.v.forEach(k => put(k, u.id)); if (all) R.r.forEach(k => put(k, u.id)); } });
  return S;
}
// Où trouver ce composant : les régions notées, et combien d'autres restent à découvrir. how : v = souvent, w = parfois, r = élites et boss
export function lootWhere(c, k) {
  const S = lootSeen(c)[k] || [], L = lootUnits(c).map(u => { const R = regionLoot(c, u), i = R.v.indexOf(k); return { u, how: R.r.includes(k) ? 'r' : R.t.includes(k) ? (R.t.length > 1 ? 'w' : 'v') : i === 0 ? 'v' : i > 0 ? 'w' : '' }; }).filter(x => x.how);
  const known = L.filter(x => S.includes(x.u.id)); return { known, left: L.length - known.length };
}
// Butin de métier : tissu et ingrédients des quêtes et des combats (seulement une fois les métiers ouverts)
export function profLoot(c, kind, u, mul = 1) {
  const craft = craftMats(c, ({ quest: 1 + (Math.random() < .5), elite: 2, boss: 3 }[kind] || 0) * mul, moded(u));   // matériaux du métier principal
  if (!profOpen(c)) return { got: {}, recipe: null, craft };
  const cookOn = featOpen(c, 'cook');   // pas d'ingrédients tant que la Cuisine n'est pas ouverte
  // chaque région a ses composants (« butin » dans professions.json) ; un composant trouvé est noté au carnet de récolte
  const R = regionLoot(c, u), S = lootSeen(c), neu = [], got = {}, add = (k, n = 1) => { if (!k || (!cookOn && !CLOTH.includes(k))) return; got[k] = (got[k] || 0) + n; c.bag[k] = (c.bag[k] || 0) + n; const L = S[k] = S[k] || []; if (!L.includes(u.id)) { L.push(u.id); neu.push(k); } };
  const cloth = () => R.t[Math.floor(Math.random() * R.t.length)];
  const meat = () => R.v[R.v.length > 1 && luck(c, 'v:' + R.v[1], .2) ? 1 : 0], hunt = p => cookOn && R.v.length && luck(c, 'v', p * (profOf(c).cooking.hooks ? 1.5 : 1)) && add(meat()), rare = () => cookOn && R.r.forEach(k => luck(c, k, RARE_P) && add(k));
  if (kind === 'quest') { if (Math.random() < .55) add(cloth()); hunt(.2); }
  if (kind === 'elite') { add(cloth(), 1 + (Math.random() < .5)); hunt(.45); rare(); }
  let recipe = null;
  if (kind === 'boss') {
    add(cloth(), 2); hunt(.4); rare();
    const cook = profOf(c).cooking, hidden = D.prof.dishes.filter(d => d.drop && (d.in ? cook.artisan && d.in.includes(u.id) : 1) && !cook.rec.includes(d.id));
    if (cookOn && hidden.length && luck(c, 'recipe', RECIPE_P)) { recipe = hidden[Math.floor(Math.random() * hidden.length)]; cook.rec.push(recipe.id); }
  }
  return { got, recipe, craft, neu, zone: fac(c, u.zone) };
}
// Un Gantelet rapporte les composants de tous ses boss
export function profLootAll(c, u, n) {
  const L = Array.from({ length: n }, (_, i) => profLoot(c, 'boss', u, i ? 0 : n)), rec = L.map(x => x.recipe).filter(Boolean), got = {}; L.forEach(x => Object.entries(x.got).forEach(([k, v]) => { got[k] = (got[k] || 0) + v; }));
  return { ...L[0], got, neu: L.flatMap(x => x.neu || []), recipe: rec.length ? { name: rec.map(x => x.name).join(', ') } : null };
}
export const profLootText = L => {
  const parts = Object.entries(L.got).map(([k, n]) => `${n > 1 ? n + ' × ' : ''}${D.prof.mats[k]?.name || k}`);
  return (L.craft || '') + (parts.length ? `<p class="small">🧺 Métiers : ${parts.join(', ')}.</p>` : '') + (L.neu?.length ? `<p class="small" style="color:#ffd24a">Carnet de récolte : ${L.neu.map(k => D.prof.mats[k].name).join(', ')}, ${L.zone}.</p>` : '') + (L.recipe ? `<p class="small" style="color:#ffb03a">📜 Recette trouvée : <b>${L.recipe.name}</b> (Cuisine) !</p>` : '');
};
