// Le rythme des niveaux (v0.105) : la ligne discrète de l'unité et la fenêtre de secours quand il manque de l'XP.
// Règle : le chemin principal suffit. Rien d'autre n'est demandé, sauf après trop de quêtes à 1 étoile.
import { bName, D, me, levelOf, xpAt, xpGain, rewardXP, starMult, fightMult, curUnit, xpPace, lvlShort, lvlLocked, unitDone, questDone, eliteDone, bossDone, dungeonOf, isA1, bLevel, dailyOf, dayShare, sideXP, MAX_LEVEL } from './game.js';
import { icon } from './icons.js';
import { esc, sfx } from './core.js';
let UI = {}; export const setPaceUI = u => { UI = u; };
const nf = n => Math.round(n).toLocaleString('fr-FR');

// L'unité qui suivra celle en cours, dans la même partie (le passage d'A1 à A2 se fait par l'examen, sans niveau demandé)
export function nextUnit(c, u) {
  const i = D.units.indexOf(D.unitById[u.id]), n = i >= 0 && D.units[i + 1]; if (n && (isA1(n) === isA1(u) || c.ng)) return n;
  return null;
}
// Ce que le reste de l'unité rapporte encore, à 2 étoiles, bonus du héros compris (sans le repos)
export function restXP(c, u) {
  const did = dungeonOf(c, u), one = n => { const g = xpGain(c, n); return (g.total - g.rest - g.help) / (g.k < 1 ? g.k : 1); }; let t = 0;
  u.quests.forEach(q => { if (!questDone(c, u, q)) t += rewardXP(u, 'quest') * starMult(2); });
  if (!eliteDone(c, u)) t += rewardXP(u, u.letter ? 'letter' : 'elite') * fightMult(2);
  (D.dungeons[did]?.bosses || []).forEach(b => { if (!bossDone(c, did, b)) t += rewardXP(u, 'boss', c) * fightMult(2); });
  return Math.round(one(t));
}
// État du héros : { u, lock, miss (XP qui manque pour le niveau demandé), short (ce que le reste de l'unité ne couvrira pas), lv }
export function paceOf(c) {
  const u = curUnit(c), L = levelOf(c.xp).level; if (!u || L >= MAX_LEVEL || !D.unitById[u.id]) return null;
  if (lvlLocked(c, D.units.findIndex(x => x.id === u.id))) { const m = lvlShort(c, u); return { u, lock: 1, miss: m, short: m, lv: u.levels[0], code: u.code }; }
  const n = nextUnit(c, u); if (!n) return null;
  const miss = Math.max(0, xpAt(n.levels[0]) - c.xp);
  return { u, n, miss, short: Math.max(0, miss - restXP(c, D.unitById[u.id])), lv: n.levels[0], code: n.code };
}
// Une ligne sous l'en-tête de l'unité en cours. Rien à toucher quand tout va bien.
export function paceLine(c, u) {
  const p = paceOf(c); if (!p || p.lock || p.u.id !== u.id) return '';
  const ic = (n, col) => icon(n, { frame: false, size: 16, color: col });
  if (!p.miss) return `<p class="paceln small">${ic('e_star', '#7fe08a')} <span>Niveau ${p.lv} atteint : ${esc(p.code)} s'ouvrira dès la fin de cette unité.</span></p>`;
  if (!p.short) return `<p class="paceln small">${ic('e_star', '#c9b48a')} <span>${esc(p.code)} s'ouvre au niveau ${p.lv}. Cette unité suffit pour y arriver.</span></p>`;
  return `<button class="paceln small warn" data-pace>${ic('e_star', '#ffb03a')} <span>${esc(p.code)} s'ouvre au niveau ${p.lv}. Il pourrait manquer ${nf(p.short)} XP.</span><i>Rattraper</i></button>`;
}
// Les issues de secours : d'abord les quêtes à rejouer (elles rendent ce que les étoiles ont fait perdre), puis les activités du jour
export function rescues(c) {
  const out = [], gain = n => xpGain(c, n).total, part = curUnit(c), a1 = !c.ng && part && isA1(part);
  D.units.forEach((u, i) => { if (!c.ng && isA1(u) !== a1) return; u.quests.forEach(q => { const st = c.stars[`${u.id}.${q.id}`] || 0; if (st < 1 || st > 2) return;
    out.push({ kind: 'q', s: st, i, xp: gain(rewardXP(u, 'quest') * (starMult(3) - starMult(st))), name: q.title, sub: `${u.code} · ${'★'.repeat(st)}${'☆'.repeat(3 - st)}`, ic: 'quest', col: '#ffd24a', go: () => UI.quest(u, q) }); }); });
  out.sort((a, b) => a.s - b.s || b.i - a.i || b.xp - a.xp);
  const lv = levelOf(c.xp), d = dailyOf(c), S = [], add = (on, kind, ic, col, name, sub, xp, go) => on && S.push({ kind, ic, col, name, sub, xp: gain(xp), go });
  add(UI.mineOn(c), 'mine', 'g_mine_wagon', '#ffb03a', 'La Mine aux erreurs', 'Tes erreurs deviennent du minerai', sideXP(c, 'mine', .06, 14, false), UI.mine);
  add(UI.memDue(c), 'mem', 'sp_glyph', '#c9a0ff', 'La Stèle', 'Les mots qui s\'effacent', sideXP(c, 'mem', .05, 12, false), UI.mem);
  add(bLevel(c, 'library') >= 2 && !d.words, 'words', 'wordsearch', '#8fd0ff', 'Mots mêlés du jour', bName(c, 'library'), lv.need * .04, UI.words);
  add(bLevel(c, 'inn') >= 3 && !d.rumor, 'rumor', 'g_envelope', '#f0c46a', 'Les lettres perdues', bName(c, 'inn'), sideXP(c, 'rumor', .04, 45, false), UI.rumor);
  S.sort((a, b) => b.xp - a.xp);
  const Q = out.slice(0, S.length ? 2 : 3); return [...Q, ...S.slice(0, Math.max(1, 3 - Q.length))].filter(x => x.xp > 0);
}
export function rescueView(c) {
  const p = paceOf(c); if (!p || !p.miss) return; const L = rescues(c), need = p.lock ? p.miss : p.short, lv = levelOf(c.xp), a = xpAt(lv.level), pc = p.lock ? Math.min(100, (c.xp - a) / (xpAt(p.lv) - a) * 100) : 0;
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal panel gold"><h2>${p.lock ? `Il te manque ${nf(need)} XP` : `Un peu juste : ${nf(need)} XP`}</h2>
    ${p.lock ? `<div class="bar xpbar"><i style="width:${pc}%"></i></div><p>${esc(p.code)} s'ouvre au niveau ${p.lv}. En attendant, <b>toute ton XP compte double</b>.</p>` : `<p>Tu peux finir l'unité d'abord : avec de belles étoiles, tu n'auras peut-être rien à rattraper.</p>`}
    <div class="rzl">${L.map((x, i) => `<button class="brank" data-rz="${i}">${icon(x.ic, { frame: false, size: 28, color: x.col })}<span class="grow"><b>${esc(x.name)}</b><span class="small muted">${esc(x.sub)}</span></span><b class="rzx">+${nf(x.xp)} XP</b></button>`).join('')}</div>
    ${L.some(x => x.kind === 'q') ? '<p class="small muted">Une quête rejouée à 3 étoiles rend l\'XP que les étoiles avaient fait perdre.</p>' : ''}
    <div class="row wrap" style="margin-top:14px;justify-content:flex-end"><button class="btn ghost" data-no>Plus tard</button></div></div>`;
  bg.addEventListener('click', e => { const b = e.target.closest('[data-rz]'); if (b) { bg.remove(); sfx('tap'); L[+b.dataset.rz].go(); } else if (e.target.closest('[data-no]')) bg.remove(); });
  document.body.append(bg);
}
export const wirePace = c => document.querySelectorAll('[data-pace]').forEach(b => b.onclick = () => rescueView(c));
