// Acte 3 : les règles de la mer. Aucun écran ici (voir js/port.js), aucun dessin (js/ship.js), aucun texte de leçon (data/voyage.json).
// c.voy = { name | own : nom du navire, mi : milles, legs : { '1': { st, n } }, way : voie, t : { 2: 'a' | 'b' }, seen : questions déjà posées, isl : lieux fouillés, run : traversée en cours, mail : escales dont la lettre est lue, re : { escale: 1 si la réponse était juste }, r : { palier: renforts }, comp, war, mis }
// Une traversée arrive toujours. Deux jauges, la coque (jours en mer) et les vivres (jours à bord), ne décident que des étoiles.
import { D, saveLocal, unitDone, bLevel, levelOf, featOpen, profOf, dishById, starMult, dayShare, MAX_LEVEL } from './game.js';

const V = () => D.voy, shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const HULL = [40, 55, 70, 85, 100], PROW = [20, 15, 10, 5, 0], PLACES = [2, 3, 4, 5, 6], MAIL = [null, { wood: 2, stone: 1 }, { wood: 3, stone: 2 }, { wood: 4, stone: 2, iron: 2 }, { wood: 5, stone: 3, iron: 3 }];
export const DAILY = 5, FOE = 4, REPAIR = 30, HIT = 20, POST = { e: 1, l: 2, g: 3, v: 4 };
export const voyReady = c => !!V() && !!c?.ng?.end;                    // la Nouvelle Partie+ est finie
export const voyOf = c => c.voy;
export const seaOpen = (c, u) => !!c?.voy?.legs?.[String(+u.id.slice(3))];   // une escale s'ouvre dès qu'on y a accosté
// Les escales, dans l'ordre : la dernière atteinte, et la suivante, ouverte quand la précédente est finie (quêtes, élite, donjon)
export const legN = c => Object.keys(c.voy?.legs || {}).length;
export const legHere = c => V().legs[Math.max(0, legN(c) - 1)];
const seaUnit = l => (D.sea || []).find(u => +u.id.slice(3) === +l.id);
export const legNext = c => { const n = legN(c), l = V().legs[n]; if (!l) return null; const u = n && seaUnit(V().legs[n - 1]); return !u || unitDone(c, u) ? l : null; };
export const seaLv = c => !!c?.voy && levelOf(c.xp).level >= MAX_LEVEL;  // l'XP devient des milles
const lv = (c, b) => Math.min(4, bLevel(c, b));
export const lvls = c => Object.fromEntries(V().pieces.map(p => [p.b, lv(c, p.b)]));
export const gilded = c => V().pieces.every(p => lv(c, p.b) >= 4);       // les huit bâtiments au maximum

/* ---------- Les rangs de marin ---------- */
// Palier 1 : la première arrivée. Ensuite, un palier tous les D.voy.pal milles. Deux paliers par escale ouverte.
export const palCap = () => V().legs.length * 2;
export const palOf = c => !Object.keys(c.voy?.legs || {}).length ? 0 : Math.min(palCap(), 1 + Math.floor((c.voy.mi || 0) / V().pal));
export const palNext = c => { const p = palOf(c); return !p ? null : p >= palCap() ? null : { at: p * V().pal, from: (p - 1) * V().pal }; };
export const seaRank = c => V().ranks.filter(r => palOf(c) >= r.p).at(-1);
export const wayOf = c => V().ways.find(w => w.id === c.voy?.way) || null;
export const tal = (c, w, k, p = 2) => c.voy?.way === w && c.voy.t?.[p] === k;
// Les renforts : quatorze paliers en donnent un, trois au plus par talent. On peut en garder un pour un talent à venir.
export const RENP = [3, 4, 5, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20], REN = 3;
const RE = { cor: { a: [0, 5, 10, 15], b: [10, 7, 4, 1] }, exp: { a: [1, 2, 3, 4], b: [150, 200, 250, 300] }, neg: { a: [15, 20, 25, 30], b: [20, 17, 14, 11] } };
export const ren = (c, p = 2) => c.voy?.r?.[p] || 0;
export const renV = (c, w, k) => RE[w][k][tal(c, w, k) ? ren(c) : 0];
export const renLeft = c => !c.voy ? 0 : RENP.filter(p => p <= palOf(c)).length - Object.values(c.voy.r || {}).reduce((a, b) => a + b, 0);
export const renCan = (c, p = 2) => renLeft(c) > 0 && !!c.voy.t?.[p] && ren(c, p) < REN;
export function setRen(c, p = 2) { if (!renCan(c, p)) return false; (c.voy.r ||= {})[p] = ren(c, p) + 1; saveLocal(); return true; }
export const holdRen = c => { c.voy.hold = palOf(c); saveLocal(); };   // gardé : on n'en reparle qu'au palier suivant
export const voyTodo = c => !c.voy ? [] : [palOf(c) >= 1 && !c.voy.way && 'way', palOf(c) >= 2 && c.voy.way && !c.voy.t?.[2] && 't2', renCan(c) && (c.voy.hold || 0) < palOf(c) && 'ren'].filter(Boolean);
export function setWay(c, id) { if (voyTodo(c).includes('way') && V().ways.some(w => w.id === id)) { c.voy.way = id; saveLocal(); return true; } return false; }
export function setTal(c, k) { if (voyTodo(c).includes('t2') && 'ab'.includes(k)) { (c.voy.t ||= {})[2] = k; saveLocal(); return true; } return false; }

/* ---------- Avant de partir ---------- */
export const routesOf = c => V().routes.filter(r => lv(c, 'hall') >= r.lv);
export const dishesOf = c => Object.entries(c.bag || {}).filter(([k, n]) => k.startsWith('dish_') && n > 0 && dishById(k.slice(5))).map(([k, n]) => ({ k, n, d: dishById(k.slice(5)) }));
export const hullMax = c => HULL[lv(c, 'forge')], foodMax = c => DAILY + lv(c, 'inn');
// Cinq jours mélangés, un vent porteur (la première erreur du jour est offerte) et un vent contraire (elle compte double)
export function plan(route) { const D0 = shuf(route.days), [p, q] = shuf([0, 1, 2, 3, 4]); return D0.map((t, i) => ({ t, w: i === p ? 'p' : i === q ? 'c' : '' })); }
// Questions du jour : d'abord celles qu'on n'a pas encore vues
// et, parmi elles, celles de cette traversée (g : l'escale à partir de laquelle la question existe)
function draw(c, t, n, taken, leg) {
  const g = i => V()[t][i].g || 1, seen = c.voy.seen ||= {}, S = seen[t] ||= [], all = V()[t].map((_, i) => i).filter(i => !taken.includes(i) && g(i) <= leg), fresh = all.filter(i => !S.includes(i)), L = [...shuf(fresh.filter(i => g(i) === leg)), ...shuf(fresh.filter(i => g(i) !== leg)), ...S.filter(i => all.includes(i))].slice(0, n);
  taken.push(...L); seen[t] = [...S.filter(i => !L.includes(i)), ...L]; return shuf(L);
}
// prep : { wood: 0 à 2 (deux bois chacun), dish: [clés], buy: 1 si le marchand du quai a vendu, days: jours rangés par l'Explorateur }
export function depart(c, leg, routeId, prep = {}) {
  const war = routeId === 'war', r = war ? { days: ['voile', 'voile', 'voile'], k: 1 } : routesOf(c).find(x => x.id === routeId) || V().routes[0], taken = {}, days = war ? r.days.map(t => ({ t, w: '' })) : prep.days || plan(r), g = +leg || Math.max(1, legN(c)), w = Math.min(2, prep.wood || 0), L = (prep.dish || []).slice(0, 2);
  c.mats.wood = Math.max(0, (c.mats.wood || 0) - 2 * w); L.forEach(k => { c.bag[k]--; });
  const R = { leg, rt: war ? 'war' : r.id, k: r.k, D: days.map(d => ({ ...d, ids: d.t === 'journal' ? draw(c, 'journal', 1, taken.j ||= [], g) : draw(c, d.t, 5, taken[d.t] ||= [], g) })), d: 0, q: 0, hull: Math.min(hullMax(c), 100) + 20 * w + (prep.buy ? renV(c, 'neg', 'a') : 0), food: war ? 0 : foodMax(c) + L.length + (prep.buy ? 1 : 0), post: {}, err: 0, ok: 0, hits: 0, won: 0, foe: 0, chain: 0 };
  R.max = R.hull; R.fmax = R.food; R.D.forEach(d => { d.n = d.t === 'journal' ? 5 : d.ids.length; }); c.voy.run = R; dawn(c, R); saveLocal(); return R;
}

/* ---------- En route ---------- */
const eat = (R, n, o) => { for (let i = 0; i < n; i++) if (R.food > 0) R.food--; else if (!R.f0) { R.f0 = 1; o.zero = 'food'; } o.food = (o.food || 0) + n; return o; };
function damage(c, R, n, o) {
  o.hull = n; if (!n) return o; R.hits++; R.hull -= n;
  if (R.hull <= 0 && lv(c, 'forge') >= 4 && !R.rep) { R.rep = 1; R.hull += REPAIR; o.rep = 1; }
  if (R.hull <= 0) { R.hull = 0; if (!R.h0) { R.h0 = 1; o.zero = 'hull'; } } return o;
}
// Un nouveau jour : on mange, et un navire ennemi arrive les jours de combat
export function dawn(c, R) { const d = R.D[R.d]; R.q = 0; R.chain = 0; R.foe = d.t === 'voile' ? FOE : 0; delete R.first; return R.rt === 'war' ? {} : eat(R, 1, {}); }
export const ripple = (c, R) => ({ hull: R.hull, food: R.food });
// Une réponse : ce qu'elle change, et pourquoi. Une étape du journal ou d'un ordre compte comme une question.
export function reply(c, R, ok) {
  const d = R.D[R.d], T = V().days[d.t], o = {}; R.q++;
  if (ok) {
    R.ok++; R.chain++; if (d.t !== 'voile') return o;
    let n = 1; if (tal(c, 'cor', 'b') && !R.first) { R.first = 1; n = 2; o.why = 'eperon'; } if (tal(c, 'cor', 'a') && R.chain === 3) { n += 2; R.chain = 0; o.why = 'bordee'; const f = Math.min(renV(c, 'cor', 'a'), R.max - R.hull); if (f > 0) { R.hull += f; o.fix = f; } }
    o.foe = Math.min(n, R.foe); R.foe -= o.foe; if (R.foe <= 0) { d.won = 1; R.won++; o.won = 1; } return o;
  }
  R.err++; d.err = (d.err || 0) + 1; R.chain = 0; o.ko = 1;
  if (d.w === 'p' && (d.free || 0) < renV(c, 'exp', 'a')) { d.free = (d.free || 0) + 1; o.why = 'wind'; return o; }
  if (lv(c, 'barracks') >= POST[T.dom] && !R.post[T.dom]) { R.post[T.dom] = 1; o.why = 'post'; o.dom = T.dom; return o; }
  if (R.care) { R.care = 0; o.why = 'care'; return o; }
  const x = d.w === 'c' && !d.dbl ? (d.dbl = 1, o.dbl = 1, 2) : 1;
  if (T.at !== 'mer') return eat(R, x, o);
  let n = HIT; if (d.t === 'voile' && !R.prow) { R.prow = 1; n = PROW[lv(c, 'trophies')]; o.prow = 1; }
  return damage(c, R, n * x + (d.t === 'voile' && tal(c, 'cor', 'b') ? renV(c, 'cor', 'b') : 0), o);
}
export const dayOver = R => { const d = R.D[R.d]; return R.q >= d.n || (d.t === 'voile' && R.foe <= 0); };
export const lastDay = R => R.d >= R.D.length - 1;
export const nextDay = (c, R) => { R.d++; const o = dawn(c, R); saveLocal(); return o; };
// Le soir : une prise de pêche (1 ration, une fois), un marin soigné (la prochaine erreur est effacée, une fois)
export const canFish = (c, R) => R.rt !== 'war' && !R.fish && featOpen(c, 'fish');
export const bandageOf = c => (D.prof?.bandages || []).map(b => b.id).filter(id => (c.bag[id] || 0) > 0)[0] || null;
export const canCare = (c, R) => !R.cared && featOpen(c, 'aid') && !!bandageOf(c);
export function fishGot(c, R, ok) { R.fish = 1; if (ok) { R.food++; R.fmax = Math.max(R.fmax, R.food); } saveLocal(); }
export function care(c, R) { const b = bandageOf(c); if (!b || R.cared) return null; c.bag[b]--; R.cared = 1; R.care = 1; saveLocal(); return b; }

/* ---------- L'arrivée ---------- */
export const starsOf = R => 1 + (R.h0 ? 0 : 1) + (R.rt === 'war' ? (R.won >= R.D.length ? 1 : 0) : R.f0 ? 0 : 1);
export const primeK = (c, R) => R.k * (tal(c, 'neg', 'b') ? 2 * Math.max(0, 1 - renV(c, 'neg', 'b') / 100 * R.hits) : 1);
// L'XP d'une traversée : 15 % d'une unité la première fois, la différence quand une étoile de plus est gagnée, puis la part du jour
export function voyPay(c, R) {
  const st = starsOf(R), base = V().xpUnit * .15, k = primeK(c, R), old = R.rt === 'war' ? null : c.voy.legs[R.leg], up = old && st > old.st;
  if (R.rt === 'war') return { st, xp: Math.round(base * .5 * starMult(st)), copper: 600, first: false, up: false };
  const xp = !old ? base * starMult(st) : up ? base * (starMult(st) - starMult(old.st)) : base * .25 * dayShare(c, 'voy');
  return { st, xp: Math.round(xp * k), copper: Math.round((old ? 180 : 900) * k), first: !old, up };
}
export function arrive(c, R, P) {
  if (R.rt === 'war') c.voy.war = { w: weekOf(), st: P.st }; else { const o = c.voy.legs[R.leg] ||= { st: 0, n: 0 }; o.st = Math.max(o.st, P.st); o.n++; c.voy.n = (c.voy.n || 0) + 1; }
  delete c.voy.run; saveLocal();
}
export const weekOf = () => { const d = new Date(); return Math.floor((Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3) / 7); };
export const warReady = c => lv(c, 'hall') >= 4 && !!Object.keys(c.voy?.legs || {}).length, warDue = c => warReady(c) && c.voy.war?.w !== weekOf();

/* ---------- Les îles ---------- */
const day = () => new Date().toDateString();
export const isleOpen = c => !!Object.keys(c.voy?.legs || {}).length;   // on y accoste une fois la première traversée faite
export const islesOf = c => V().isles.filter(i => i.way ? c.voy.way === i.way : lv(c, 'library') >= 1 || c.voy.ask);
export const isleSt = (c, id) => (c.voy.isl ||= {})[id] ||= { got: [], d: '', n: 0 };
export const isleLeft = (c, id) => { const s = isleSt(c, id); return Math.min(6 - s.got.length, s.d === day() ? Math.max(0, PLACES[lv(c, 'stable')] - s.n) : PLACES[lv(c, 'stable')]); };
// Ce que cache chaque lieu ; une fois l'île vidée, elle se remplit à nouveau la semaine suivante
const FIND = [{ wood: 3 }, { stone: 2 }, { iron: 2 }, { cp: 400 }, { mi: 120 }, { scroll: 2, cp: 200 }];
export const findOf = (id, i) => FIND[(i + (id === 'nulle' ? 3 : 0)) % 6];
export function isleTick(c, id) { const s = isleSt(c, id); if (s.got.length >= 6 && s.w !== weekOf()) { s.got = []; s.n = 0; s.d = ''; saveLocal(); } return s; }
export function dig(c, id, i) { const s = isleSt(c, id); if (s.got.includes(i) || !isleLeft(c, id)) return null; if (s.d !== day()) { s.d = day(); s.n = 0; } s.n++; s.got.push(i); if (s.got.length >= 6) s.w = weekOf(); return findOf(id, i); }

/* ---------- Une fois par jour ---------- */
export const compOpen = c => c.voy?.way === 'neg', compDue = c => compOpen(c) && c.voy.comp?.d !== day();
export const drawOpen = c => tal(c, 'exp', 'b'), drawDue = c => drawOpen(c) && c.voy.skd !== day();
export const stamp = (c, k) => { if (k === 'comp') c.voy.comp = { d: day(), n: (c.voy.comp?.n || 0) + 1 }; else c.voy.skd = day(); saveLocal(); };
// La mission de bord (Hôtel de garnison, niveau 3) : une par jour, comptée pendant les traversées et sur les îles
export const misOpen = c => lv(c, 'hall') >= 3 && isleOpen(c);
export function misOf(c) { const L = V().missions, m = L[Math.floor(Date.now() / 864e5) % L.length]; if (c.voy.mis?.d !== day()) c.voy.mis = { d: day(), id: m.id, n: 0 }; return { ...L.find(x => x.id === c.voy.mis.id), at: c.voy.mis.n, got: !!c.voy.mis.got }; }
// Rend la mission si elle vient d'être finie
export function misStep(c, id, n = 1) { if (!misOpen(c)) return null; const m = misOf(c); if (m.id !== id || m.got) return null; c.voy.mis.n = Math.min(m.n, m.at + n); if (c.voy.mis.n < m.n) return null; c.voy.mis.got = 1; return m; }
export const MIS_PAY = { wood: 3, stone: 2, iron: 2 };
