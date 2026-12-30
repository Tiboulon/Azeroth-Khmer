// Les Hauts faits (onglet Héros) : tout ce que ce héros peut obtenir, en un pourcentage et onze chapitres.
// Rien n'est compté à part : chaque case lit l'état du jeu (quêtes, boss, métiers, Bastion…). Ce qui n'est pas encore
// découvert reste « ??? ». Seule mémoire propre : c.hf = { b: cases obtenues à la dernière visite, une suite de 0 et de 1 par série ; g: pièces déjà possédées (même vendues) }.
// Une case : { n: nom, ic, col, tx (texte à la place de l'icône), got, p: avancement 0..1, at: [fait, à faire], how, see: connue même sans l'avoir, pts }
import { D, me, saveLocal, levelOf, unitDone, unitUnlocked, questDone, eliteDone, bossDone, raidDone, dungeonOf, isA1, bLevel, bName, fac, item, mountOwned, titleOptions, rankOf, rankName, modeOf, featOpen, profOf, craftSt, craftTier, gramPts, gramGot, herHas, herOwn, herT, herN, herL, herRank, herLine, herOpen, herFull, talentsOf, talentBranch, VET_CHESTS } from './game.js';
import { $, $$, esc, sfx, modal, speak, hasAudio, translit } from './core.js';
import { souvCount } from './souvenirs.js';
import { peCount, peAll } from './pe.js';
import { mailCount } from './facteur.js';
import { icon } from './icons.js';
import { frame, shut, CGRAND, cgrandN } from './craft.js';
import { TIERS, memSolid, memCount } from './mem.js';
import { CHAPTERS, lessonsOf } from './script.js';
import { letterDone, sceneList } from './ng.js';
import { signLv } from './oubli.js';
import { postOn, warOn, revOn, diceOn, raceOn, booksOn } from './bastion.js';
import { foot, nav } from './regles.js';
import { repAt, repName, GRAND, grandN } from './prof.js';

let UI = {};
export const setFeatsUI = o => { UI = o; };
const KM = () => D.b4?.feats?.km || '', GOLD = '#ffd24a';
const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col });
const nb = n => n.toLocaleString('fr-FR'), sum = L => L.reduce((a, b) => a + b, 0), len = o => Object.keys(o || {}).length;
const pct = v => `${(v >= 1 ? 100 : Math.min(99.9, Math.floor(v * 1000) / 10)).toLocaleString('fr-FR')} %`;
const ttl = t => t.replace(/^, /, '').replace(/^./, x => x.toUpperCase());

/* ---------- Fabriquer une case ---------- */
const one = (n, ic, col, got, o = {}) => ({ n, ic, col, got: !!got, p: got ? 1 : 0, pts: 5, ...o });
const part = (n, ic, col, a, b, o = {}) => ({ n, ic, col, got: a >= b, p: b ? Math.min(1, a / b) : 0, at: [Math.min(a, b), b], pts: 5, ...o });
// un groupe : cases, ou une seule grande barre (bar) quand il y en a trop pour les montrer
const G = (n, it, o = {}) => ({ n, it: it.filter(Boolean), ...o });

/* ---------- Les onze chapitres ---------- */
function campagne(c, lv) {
  const U = D.units, code = u => u.code.replace(/^NP\+ ?/, ''), st = u => sum(u.quests.map(q => c.stars[`${u.id}.${q.id}`] || 0)), sees = U.map((u, i) => unitUnlocked(c, i)), a2 = !!c.ng || !!c.exam?.a1?.passed || !!c.a2?.mode;
  const units = (f, stars) => U.map((u, i) => f(u) && (stars
    ? part(u.title, 'quest', GOLD, st(u), 3 * u.quests.length, { tx: code(u), see: sees[i], pts: 10, how: 'Trois étoiles à chaque quête de l\'unité.' })
    : part(u.title, 'quest', '#8fd0ff', u.quests.filter(q => questDone(c, u, q)).length, u.quests.length, { tx: code(u), see: sees[i], pts: 10, how: 'Termine toutes les quêtes de l\'unité.' })));
  const exam = id => { const X = D[id === 'a1' ? 'exam' : 'exam2'], got = c.exam?.[id]?.tiers || [], see = !!c.exam?.[id]; return X.tiers.map(t => one(`Mention « ${t.mention} »`, 'e_medal', { pass: '#c98a4a', ab: '#c7c7cf', b: GOLD, tb: '#ff9a2a' }[t.id], got.includes(t.id), { see: see || got.length, pts: 15, tx: t.min, how: `${X.short} : ${t.min} points sur 100. Récompense : ${t.reward}.` })); };
  const act2 = u => !isA1(u), O = [G('Niveaux', [10, 20, 30, 40, 50, 60].map(n => part(`Niveau ${n}`, 'crown', '#b98cff', lv, n, { tx: n, see: true, pts: 10, how: 'Gagne de l\'expérience.' }))),
    G('Quêtes, acte 1', units(isA1)), G('Toutes les étoiles, acte 1', units(isA1, 1)), G('Quêtes, acte 2', units(act2), { hide: !a2 }), G('Toutes les étoiles, acte 2', units(act2, 1), { hide: !a2 })];
  if (c.ng) {
    const S = sceneList(c), seen = s => !!c.ng.story[s.id] || (s.if != null && !!c.ng.end), fin = S.filter(s => s.if == null);
    O.push(G('Lettres du Rival', U.filter(u => u.letter).map((u, i) => one(u.title, 'letter', '#d3a4ff', letterDone(c, u), { see: sees[U.indexOf(u)], tx: i + 1, pts: 10, how: 'Termine la quête de la lettre, puis rends-la à ton Rival.' })), { hide: !c.ng.duel }),
      G('Scènes de l\'histoire', [...fin.map(s => one(s.title, 'e_openbook', '#d3a4ff', seen(s), { how: 'Avance dans l\'histoire.' })), one('La fin de l\'histoire', 'e_openbook', GOLD, c.ng.end, { pts: 20 })]),
      G('Le Bastion oublié', (D.ng.signs || []).filter(([id]) => !c.ng.lamps || c.ng.dim?.[id] || bLevel(c, id)).map(([id]) => one(bName(c, id), 'lantern', '#ffcf6a', !signLv(c, id) && bLevel(c, id) > 0, { how: 'Relis sa plaque au Bastion.' })), { hide: !c.ng.lamps }),
      G('La Maison', [...D.ng.home.parts.map((p, i) => one(p.name, 'w_house', '#ffcf6a', (c.home?.n || 0) > i, { how: 'Bâtis la Maison, au Bastion.' })), one('La deuxième chambre', 'g_candle_light', GOLD, c.home?.end, { pts: 20, how: 'Finis la Maison, puis l\'histoire.' })]),
      G('Duels', [one('Le premier duel', 'pvp', '#d3a4ff', c.ng.duel, { pts: 20 }), one('Le dernier duel', 'pvp', GOLD, c.ng.duel2, { pts: 20 })]));
  } else {
    if (D.exam) O.push(G('DELK A1 · la Voile sanglante', exam('a1'), { hide: !UI.examOpen(c) && !c.exam?.a1 }));
    if (D.exam2) O.push(G('DELK A2 · Ahn\'Qiraj', exam('a2'), { hide: !c.exam?.a2 && !(D.raids || []).every(r => raidDone(c, r.id)) }));
  }
  return O;
}
function combats(c) {
  const U = D.units, open = U.map((u, i) => unitUnlocked(c, i)), seen = new Set(), dg = [];
  U.forEach((u, i) => { const did = dungeonOf(c, u); if (did && D.dungeons[did] && !seen.has(did)) { seen.add(did); dg.push([did, D.dungeons[did], open[i], u]); } });
  const boss = ([did, d, on]) => part(d.name, D.relics?.[did]?.bosses?.[d.bosses.at(-1).id] || 'dungeon', '#ff9a6a', d.bosses.filter(b => bossDone(c, did, b)).length, d.bosses.length, { see: on, pts: 10, how: 'Vaincs tous les boss du donjon.' });
  const rs = [...(D.raids || []).map(r => r.id), 'aq40'].filter(id => D.dungeons[id]), ro = UI.raidsOpen(c), H = c.ng ? 'héroïques' : '';
  return [G('Élites', U.filter(u => u.elite).map(u => one(fac(c, u.elite.name), 'elite', '#e0a25a', c.kills[`${u.id}.elite`], { tx: u.code.replace(/^NP\+ ?/, ''), how: `L'élite de l'unité ${u.code}.` }))),
    G(`Donjons ${H}`.trim(), dg.map(boss)),
    G('Sans mourir', dg.map(([did, d, on]) => one(d.name, 'e_shield', '#8fdc7a', c.flawless?.[did], { see: on && raidLike(c, did), pts: 10, how: 'Traverse le donjon d\'une traite, sans tomber une seule fois.' }))),
    G('Reliques du Gantelet', dg.map(([did, d]) => { const r = D.relics?.[did]; return r && one(r.name, r.icon, '#ffcf5a', c.relics?.[did], { see: !!c.flawless?.[did], pts: 10, how: `Le Gantelet de ${d.name} : tous ses boss dans un seul combat.` }); }), { hide: !len(c.flawless) && !len(c.relics) }),
    G(`Raids ${H}`.trim(), rs.map(id => { const d = D.dungeons[id]; return part(d.name, 'g_dragon_head', '#ff7a4a', d.bosses.filter(b => bossDone(c, id, b)).length, d.bosses.length, { see: ro, pts: 25, how: 'Vaincs tous les boss du raid.' }); }), { hide: !ro }),
    G('Raids sans mourir', rs.map(id => one(D.dungeons[id].name, 'e_shield', '#8fdc7a', c.flawless?.[id], { see: raidDone(c, id), pts: 15, how: 'Traverse le raid d\'une traite, sans tomber une seule fois.' })), { hide: !ro }),
    G('Revanches', [part('Cinq trophées en or', 'trophy', '#ff9a2a', len(c.gold), 5, { see: true, pts: 20, how: `Une Revanche par semaine : ${bName(c, 'trophies')}, niveau 4.` })], { hide: !revOn(c) && !len(c.gold) })];
}
const raidLike = (c, did) => D.dungeons[did].bosses.some(b => bossDone(c, did, b));
function savoir(c) {
  const best = c.write?.best || {}, known = new Set(CHAPTERS.flatMap(ch => lessonsOf(ch.id).filter(l => c.script?.[l.id] && l.set).flatMap(l => l.set))), P = gramPts().filter(p => !p.ng === !c.ng || c.ng && c.ng.known.includes(p.unit)), W = memCount(c), so = memSolid(c), tips = D.units.flatMap(u => u.quests.filter(q => q.race?.[c.faction]).map(q => `${u.id}.${q.id}`));
  return [G('Écriture', CHAPTERS.map(ch => { const L = lessonsOf(ch.id); return part(ch.title, 'e_openbook', '#8fd0ff', L.filter(l => c.script?.[l.id]).length, L.length, { tx: ch.glyph, km: 1, see: true, pts: 10, how: 'Les leçons du chapitre, dans « Écriture ».' }); })),
    G('Lettres d\'or', D.script.consonants.map(([l, , t]) => part(`La lettre ${l} (${t})`, 'sp_glyph', GOLD, best[`${l}|memory`] || 0, 3, { tx: l, km: 1, see: known.has(l) || !!best[`${l}|memory`], pts: 3, how: `Écris-la de mémoire, sans modèle, avec une médaille d'or. ${bName(c, 'library')} : Atelier du scribe.` }))),
    G('La Stèle', TIERS.map(([n, t], i) => part(t, 'g_stone_tablet', '#c9a0ff', so, n, { got: i < (c.memT || 0), see: i <= (c.memT || 0), pts: 10, how: `${n} mots solidement gravés sur la Stèle.` })), { hide: !featOpen(c, 'mem') }),
    G('Mots du lexique', [], { bar: [W[0], W[1]], pts: Math.round(W[1] / 10), col: '#7fb8ff', how: 'Les mots des quêtes terminées.' }),
    G('Fiches de grammaire', [], { bar: [P.filter(p => gramGot(c, p)).length, P.length], pts: P.length, col: '#c9a0ff', how: 'Une fiche s\'ouvre avec sa quête.' }),
    peAll() && G('Productions écrites', [], { bar: [peCount(c)[0], peAll()], pts: peAll() * 3, col: '#8fd9b2', how: 'Les quêtes d\'une unité finies, écris son texte. Il se range dans ton Carnet.' }),
    D.mailbag && G('Lettres perdues', [], { bar: mailCount(c).slice(0, 2), pts: mailCount(c)[1], col: '#f0c46a', how: 'Auberge ou taverne niveau 3 : livre une lettre perdue pour gagner son timbre.' }),
    D.souv && G('Souvenirs d\'Azeroth', [], { bar: souvCount(c), pts: souvCount(c)[1], col: '#9db8d0', how: 'Finis des quêtes : certains personnages se confient.' }),
    tips.length && G(c.faction === 'H' ? 'Carnet de la Horde' : 'Carnet de l\'Alliance', [], { bar: [tips.filter(k => c.tips?.[k]).length, tips.length], pts: tips.length, col: '#e8d3a0', how: 'Accepte les quêtes pour lire les encadrés de ton peuple.' })].filter(Boolean);
}
function metiers(c) {
  const P = D.prof, p = profOf(c), fi = p.fishing, ck = p.cooking, sea = !!fi.artisan, rk = k => { const sk = p[k].sk || 0, x = P.profs[k]; return G(x.name, P.tiers.map(([n, t], i) => part(`${x.name} : ${t}`, x.icon, x.color, sk, n, { tx: n, see: !i || sk >= P.tiers[i - 1][0], pts: 10, how: `${n} points de ${x.name}.` })), { hide: !featOpen(c, { firstaid: 'aid', fishing: 'fish', cooking: 'cook' }[k]) }); };
  const book = P.dishes, did = d => !!ck.book[d.id]?.n, star = d => { const b = ck.book[d.id]; return !b ? 0 : b.st ?? (b.star ? Math.min(3, Math.max(1, b.n || 1)) : 0); }, kn = d => did(d) || ck.rec.includes(d.id) || (d.cost === 0 && !d.drop && !d.gift && !d.secret && ck.sk >= d.lvl - 1);
  const fish = (L, J, sh) => L.map(f => one(sh ? `${f.name}, version shiny` : f.name, f.icon, f.color, sh ? J?.[f.id]?.shiny : J?.[f.id], { see: sh && !!J?.[f.id], pts: sh ? 10 : 5, how: sh ? 'Le même poisson, en version shiny : plus rare.' : '' }));
  const F = !featOpen(c, 'fish'), K = !featOpen(c, 'cook');
  const gr = (k, open) => { const [a, b] = grandN(c, k), g = GRAND[k]; return part(`${P.profs[k].name} : ${ttl(g.t)}`, P.profs[k].icon, GOLD, a, b, { got: !!p[k].gold, see: open, pts: 40, how: `${g.n}. Récompense : le titre, et un avantage pour toujours. ${g.gift}` }); };
  return [G('Grande maitrise', [gr('firstaid', featOpen(c, 'aid')), gr('fishing', !F), gr('cooking', !K)], { hide: !featOpen(c, 'aid') }), rk('firstaid'), G('Bandages', P.bandages.map(b => one(b.name, 'p_firstaid', '#ff7a6a', p.firstaid.rec?.includes(b.id), { see: (p.firstaid.sk || 0) >= b.lvl && (b.lvl < 150 || !!p.firstaid.artisan), how: `Apprends la recette : ${b.lvl} points de Secourisme.` })), { hide: !featOpen(c, 'aid') }),
    rk('fishing'), G('Journal de pêche', fish(P.fish, fi.journal), { hide: F }), G('Poissons shiny', fish(P.fish, fi.journal, 1), { hide: F }),
    G('Journal de mer', fish(P.sea, fi.jsea), { hide: !sea }), G('Poissons de mer shiny', fish(P.sea, fi.jsea, 1), { hide: !sea }),
    G('Journal du lac', fish(P.lake, fi.jlake), { hide: !sea }), G('Poissons du lac shiny', fish(P.lake, fi.jlake, 1), { hide: !sea }),
    rk('cooking'), G('Livre de cuisine', book.map(d => one(d.name, d.icon, '#ffb03a', did(d), { see: kn(d), how: 'Prépare ce plat au moins une fois.' })), { hide: K }),
    G('Plats maitrisés', book.map(d => part(d.name, d.icon, GOLD, star(d), 3, { see: did(d), how: 'Trois étoiles : trois fois sans faute.' })), { hide: K }),
    G('Carnets de recettes', P.carnets.filter(x => !x.soon).map(x => { const L = book.filter(d => d.carnet === x.id && !d.secret); return part(x.name, x.icon, '#ffb03a', L.filter(did).length, L.length, { got: !!ck.carn?.[x.id], see: !x.art || !!ck.artisan, pts: 10, how: `Prépare tous ses plats. Récompense : ${x.reward}.` }); }), { hide: K }),
    G('Effort de guerre', (D.effort?.miles || []).map((m, i, L) => part(m.shard ? m.name : m.gong ? 'Le Gong du Scarabée' : ttl(m.title), m.gong ? 'g_scarab_beetle' : m.shard ? 'gi_diamond' : 'crown', m.col || '#e0a04a', c.we?.n || 0, m.n, { tx: m.shard || m.gong ? null : m.n, got: m.gong ? !!c.we?.gong : (c.we?.n || 0) >= m.n, see: !i || (c.we?.n || 0) >= L[i - 1].n, pts: m.gong ? 25 : 10, how: `${m.n} caisses livrées à l'intendant du Fort cénarien. ${m.txt}.` })), { hide: !UI.effortOn?.(c) }),
    G('Réputation de l\'auberge', P.inn.rep.map(([n, t], i) => { const v = ck.inn?.rep || 0, r = repAt(v), a = r.v, b = n - v + r.v; return part(t, 'w_knife_fork', '#ffcf6a', v, n, { at: [a, b], pb: Math.min(1, a / b), lab: r.name, see: !i || v >= P.inn.rep[i - 1][0], how: `${repName(n)} à l'auberge : sers ses clients.` }); }), { hide: K })];
}
function artisan(c) {
  const k = c.craft, X = D.crafts.crafts[k?.id || 'alch'], sk = k?.sk || 0, rec = X.rec.filter(r => !['legend', 'weapon', 'shirt'].includes(r.kind));
  const M = { alch: ['Mélanges trouvés', D.crafts.book, () => len(k?.book), 'potion'], ench: ['Runes gravées', D.crafts.codex, () => Object.values(k?.cx || {}).filter(v => v >= 5).length, 'e_sparkles'], forge: ['Mots frappés', D.crafts.miles.forge, () => len(k?.fw), 'anvil'], cout: ['Clients fidèles', D.crafts.miles.cout, () => Object.values(k?.cl || {}).filter(v => v >= 2).length, 'w_shirt'], inge: ['Machines connues', D.crafts.miles.inge, () => Object.values(k?.cl || {}).filter(v => v >= 2).length, 'e_target'] }[k?.id || 'alch'], n = M[2]();
  const gn = k ? cgrandN(c) : [0, rec.length], gt = CGRAND[k?.id || 'alch'];
  return [G('Grande maitrise', [part(k ? ttl(gt) : 'Toutes les recettes', X.ic, GOLD, gn[0], gn[1], { got: !!k?.gold, see: !!k, pts: 40, how: `Trois étoiles à toutes les recettes de ton métier. Récompense : le titre, et une fabrication offerte chaque jour.` })]), G('Paliers', [...X.lad.map(([t, d], i) => part(t, X.ic, X.b, sk, 75 * (i + 1), { tx: 75 * (i + 1), see: !!k && (!i || sk >= 75 * i), pts: 10, how: d })), one(X.leg[0], X.ic, '#ff8000', k?.legend, { see: sk >= 225, pts: 25, how: X.leg[1] })]),
    G('Recettes maitrisées', rec.map(r => part(r.name, r.icon, r.col || X.b, k ? craftSt(c, r.id) : 0, 3, { see: !!k && r.lvl <= sk, how: 'Trois réussites parfaites donnent les trois étoiles.' }))),
    G(M[0], M[1].map(([m, t], i) => part(t[0] === ',' ? `Titre « ${ttl(t)} »` : t, M[3], X.b, n, m, { tx: m, see: !!k && (!i || n >= M[1][i - 1][0]), pts: 10 })))];
}
function bastion(c) {
  const B4 = D.b4, B = D.bastion.buildings, S = c.dice4 || {}, who = B4.dice.who[c.faction], done = c.post4?.done || {}, ch = c.bk?.ch || {}, M = D.mine.miles, m = c.mine || {}, off = !featOpen(c, 'bastion');
  return [G('Bâtiments', B.map(b => part(fac(c, b.name), fac(c, b.icon), '#e8c07a', bLevel(c, b.id), b.levels.length, { see: !!bLevel(c, b.id) || featOpen(c, 'b_' + b.id) && !b.closed && levelOf(c.xp).level >= (b.lvl || 0), pts: 5 * b.levels.length, how: `Construis-le jusqu'au niveau ${b.levels.length}.` })), { hide: off }),
    G('Le Lustre', M.map((x, i) => part(x.txt.replace(/^(Titre|Monture) /, '').replace(/[«»]/g, '').trim(), 'g_candles', GOLD, m.n || 0, x.n, { got: i < (m.pk || 0), tx: x.n, see: i <= (m.pk || 0), how: `${x.n} bougies reprises dans la Mine aux erreurs.` })), { hide: !UI.mineOn(c) }),
    G('Fond de la Mine', [part(`Étage ${D.mine.floors.length}`, 'g_hole_ladder', '#c9a57a', m.deep || 0, D.mine.floors.length, { see: true, pts: 10, how: 'Descends le plus bas possible sans remonter.' })], { hide: !UI.mineOn(c) }),
    G('Livres interdits', B4.books.map(x => part(x.name, x.icon, x.col, ch[x.id] || 0, x.ch.length, { see: true, pts: 10, how: 'Lis tous ses chapitres.' })), { hide: !booksOn(c) }),
    G('Correspondance', B4.post.pals.map(x => one(x.name, 'letter', x.col || '#ffd98a', done[x.id], { see: true, pts: 10, how: 'Réponds à ses trois lettres.' })), { hide: !postOn(c) }),
    G('Dés menteurs', who.map(w => part(w, 'g_perspective_dice_six_faces_random', '#ff9a6a', S.beat?.[w] || 0, 3, { see: true, how: 'Bats cet habitué trois fois.' })), { hide: !diceOn(c) }),
    G('La Course', [part('Cinq médailles d\'or', 'e_medal', GOLD, c.race4?.gold || 0, 5, { see: true, pts: 10, how: 'Arrive à temps pour l\'or, cinq fois.' })], { hide: !raceOn(c) }),
    G('Table de guerre', [part('Quatre campagnes gagnées', 'e_swords', '#e0584a', c.warn || 0, 4, { see: true, pts: 15, how: 'Une campagne par semaine.' })], { hide: !warOn(c) })];
}
function champs(c) {
  const r = rankOf(c), B = D.pvp.bgs;
  return [G('Rangs', D.pvp.ranks.map((R, i) => part(R[c.faction], 'rank', i < 5 ? '#c98a4a' : i < 9 ? '#c7c7cf' : GOLD, c.pvp.honor, R.honor, { got: i < r, tx: i + 1, see: i <= r, how: `${nb(R.honor)} points d'honneur, au niveau ${R.lvl || 10}.` }))),
    G('Victoires', B.map(b => one(b.name, b.icon, '#8fd0ff', c.pvp.wins[b.id], { see: featOpen(c, 'bg_' + b.id), pts: 10, how: 'Gagne une bataille sur ce champ.' }))),
    G('Vétéran', B.map(b => part(`Vétéran : ${b.name}`, b.icon, GOLD, c.pvp.chests?.[b.id] || 0, VET_CHESTS, { see: !!c.pvp.chests?.[b.id], pts: 10, how: `Ouvre ${VET_CHESTS} coffres de guerre de ce champ.` })), { hide: r < 1 })];
}
function arsenal(c, own) {
  const r = rankOf(c), ro = UI.raidsOpen(c), rb = [...(D.raids || []).map(x => x.id), 'aq40'].flatMap(id => (D.dungeons[id]?.bosses || []).map(b => ({ id, b, set: D.raids?.find(x => x.id === id)?.set })));
  const set = t => { const S = D.sets?.[`${t}_${c.cls}`]; return S && G(S.name, S.items.map(k => { const it = item(k), fell = rb.some(x => bossDone(c, x.id, x.b) && (x.set === t && x.b.set === it.slot || t === 't2' && x.b.set2 === it.slot)); return one(it.name, UI.ico(k), '#c97bff', own(k) || own('n:' + k) || fell, { see: false, how: 'Tombe à la première victoire sur un boss de raid.' }); }), { hide: !ro }); };
  const F = c.tf || { f: {} }, nf = len(F.f);
  return [...D.pvp.gearSets.map(S => G(`Tenue ${fac(c, S.name)}`, D.pvp.gear.filter(g => g.set === S.id && g.t === 1).map(g => { const k = `${g.item}_${c.faction}`, it = item(k); return one(it?.name || g.item, UI.ico(k), '#4aa3ff', own(k), { see: r >= g.rank, how: `Chez l'intendant, au rang ${g.rank}.` }); }), { hide: r < 1 })),
    G('Arsenal de l\'intendant', D.pvp.arsenal.tiers.map(T => part(`Une tenue complète « ${T.tab} »`, 'honor', T.t > 2 ? '#c97bff' : '#4aa3ff', Math.max(...D.pvp.gearSets.map(S => D.pvp.gear.filter(g => g.t === T.t && g.set === S.id && own(`${g.item}_${c.faction}`)).length)), 14, { pts: 20, how: 'Les quatorze pièces d\'une même tenue, chez l\'intendant.' })), { hide: r < 6 }),
    set('t1'), set('t2'), D.frags?.length && G('Arme de légende', [part('Lame-tonnerre', 'e_boom', '#ff8000', nf + (F.done ? 1 : 0), D.frags.length + 1, { see: !!nf, pts: 25, how: 'Réunis ses six fragments dans les raids, puis déchiffre ses inscriptions.' })], { hide: !ro })].filter(Boolean);
}
function montures(c, can) {
  const M = D.bastion.mounts, st = bLevel(c, 'stable') > 0;
  return [G('Montures', M.filter(m => mountOwned(c, m) || can(m)).map(m => one(fac(c, m.name), fac(c, m.icon), '#e8c07a', mountOwned(c, m), { see: st, pts: 10, how: `${fac(c, m.how)}. +${m.xp} % d'XP sur les quêtes.` })), { hide: !st && !M.some(m => mountOwned(c, m)) })];
}
// Tous les titres que ce héros peut porter : [titre, d'où il vient, connu d'avance]
function titleList(c) {
  const k = c.craft, X = k && D.crafts.crafts[k.id], ck = profOf(c).cooking, P = D.prof, W = titleOptions(c), ls = [], add = (t, how, see) => ls.push([t, how, !!see]), pick = (L, i) => i <= (c.memT || 0);
  if (!c.ng) { add(', Fléau des pirates', 'DELK A1 réussi', c.exam?.a1); add(', Gardien du trésor khmer', 'DELK A1, 90 points', c.exam?.a1); add(', Briseur du mur', 'DELK A2 réussi', c.exam?.a2); add(', Seigneur du Scarabée', 'DELK A2, 90 points', c.exam?.a2); }
  add(', Vainqueur de C\'Thun', 'C\'Thun vaincu'); const HT = herT(c), cime = HT.k?.[2] && herLine(HT.l).forks[2][HT.k[2] === 'b' ? 1 : 0]; add(cime ? cime.title : '?cime', cime ? `La cime de ton Arbre d'Héritage : ${cime.name}` : 'La cime de ton Arbre d\'Héritage', featOpen(c, 'her'));
  add(', Traqueur de rares', '6 créatures rares', herOpen(c, 'rare')); add(', Grand maître artisan', 'Les trois Grands œuvres', herOpen(c, 'opus')); add(', Héritier d\'Azeroth', 'Arbre d\'Héritage adulte', featOpen(c, 'her')); if (herHas(c, 'chron')) add(', le Chroniqueur', 'Les douze pages du carnet de Nixa', true);
  const br = talentBranch(c), tt = talentsOf(c).map(x => x.fx.title).filter(Boolean); add(tt[0] || '?spec', br ? `Le dernier talent de ta voie : ${br.name}` : 'Le dernier talent de ta voie', false);
  add(', l\'Intouchable', '3 donjons sans mourir', len(c.flawless)); add(', Gardien des reliques', '5 reliques du Gantelet', len(c.relics));
  add(', le Bluffeur', 'Les trois habitués battus trois fois aux Dés', diceOn(c)); add(', Plume du royaume', 'Les trois correspondances terminées', postOn(c)); add(', le Revanchard', '5 trophées en or', revOn(c)); add(', Stratège du Bastion', '4 campagnes gagnées', warOn(c));
  D.pvp.bgs.forEach(b => b.chest && add(b.chest.vet, `${VET_CHESTS} coffres de guerre : ${b.name}`, c.pvp.chests?.[b.id]));
  D.mine.miles.forEach((m, i) => m.title && add(m.title, `${m.n} bougies au Lustre`, i <= (c.mine?.pk || 0) && UI.mineOn(c)));
  (D.effort?.miles || []).forEach((m, i, L) => m.title && add(m.title, m.gong ? 'Effort de guerre : 30 caisses, puis le Gong du Scarabée' : `Effort de guerre : ${m.n} caisses livrées`, UI.effortOn?.(c) && (!i || (c.we?.n || 0) >= L[i - 1].n)));
  add(', le Scribe', '20 consonnes écrites de mémoire, en or', bLevel(c, 'library')); TIERS.forEach(([n, t], i) => add(`, ${t}`, `${n} mots gravés sur la Stèle`, pick(0, i) && featOpen(c, 'mem')));
  if (X) { for (let i = 1; i <= 4; i++) add(X.titles[i], `${75 * i} points : ${X.short}`, i <= craftTier(c) + 1); (k.id === 'alch' ? D.crafts.book : k.id === 'ench' ? D.crafts.codex : D.crafts.miles[k.id]).forEach(x => x[1][0] === ',' && add(x[1], `Collection de ton métier : ${x[0]}`, true)); }
  else for (let i = 0; i < 6; i++) add('?craft' + i, 'Ton métier principal', false);
  const fi = featOpen(c, 'fish'), co = featOpen(c, 'cook');
  Object.entries(GRAND).forEach(([id, g]) => add(g.t, `Grande maitrise : ${P.profs[id].name}`, featOpen(c, { firstaid: 'aid', fishing: 'fish', cooking: 'cook' }[id]))); if (k) add(CGRAND[k.id], `Grande maitrise : ${X.nm}`, true);
  add(', l\'Ami des poissons', 'Journal de pêche complet', fi); add(', Chevaucheur de tortue', 'Tous les poissons en version shiny', fi); add(', Maître pêcheur', 'Concours de pêche du dimanche', fi); add(', Loup de mer', 'Journal de mer complet', profOf(c).fishing.artisan); add(', Veilleur de lune', 'Journal du lac complet', profOf(c).fishing.artisan);
  P.book.forEach(x => x.title && add(x.title, x.n === 'stars' ? 'Une étoile à chaque plat des quatre premiers carnets' : `${x.n} plats au livre de cuisine`, co && (x.id !== 'apron2' || !!ck.artisan))); P.carnets.forEach(x => x.title && add(x.title, `Carnet « ${x.name} »`, co && (!x.art || !!ck.artisan)));
  P.inn.rep.forEach(([n, , , fx]) => fx.split('|').forEach(f => f.startsWith('title:') && add(f.slice(6), `${repName(n)} à l'auberge`, (ck.inn?.rep || 0) > 0)));
  Object.entries(P.profs).forEach(([id, x]) => { add(x.title, `150 points de ${x.name}`, featOpen(c, { firstaid: 'aid', fishing: 'fish', cooking: 'cook' }[id])); add(x.title2, `300 points de ${x.name}`, !!profOf(c)[id].artisan); });
  if (c.ng) { add(c.sex === 'f' ? ', Voleuse de mots' : ', Voleur de mots', 'Premier duel gagné'); add([', Jamais seule', ', Jamais seul', ', Mémoire de deux'].find(t => W.includes(t)) || '?fin', 'La fin de l\'histoire'); }
  const all = new Set(ls.map(x => x[0])); W.forEach(t => !all.has(t) && ls.push([t, c.ng ? 'Reçu de ton ancien héros' : 'Gagné dans l\'ancien Arbre d\'Héritage', true]));   // Nouvelle Partie+ : ce que l'ancien héros a transmis
  return ls.map(([t, how, see]) => one(t[0] === '?' ? '???' : ttl(t), 'rank', GOLD, W.includes(t), { see: see && t[0] !== '?', how, pts: 3 }));
}
const titres = c => [G('Titres', titleList(c), { rows: 1 })];
function heritage(c) {
  const H = c.her || {}, U = D.units.filter(u => !isA1(u)), R = D.heritage.rares;
  return [G('Ton arbre', ['l0', 'l1', 'l2', 'l3', ...(c.ng ? ['g0', 'g1', 'g2', 'g3'] : [])].map((at, i) => { const t = herOwn(c).find(x => x.at === at), g = at[0] === 'g'; return part(t ? t.name : ['La racine', 'Le tronc', 'La branche', 'La cime', 'La greffe', 'Son premier carrefour', 'Son deuxième carrefour', 'Le fruit'][i], t ? t.ic : 'g_sprout', '#8fdc7a', t ? t.r : 0, 3, { see: true, pts: 30, how: `${g ? 'Lettres' : 'Unités A2'} ${3 * +at[1] + 1} à ${3 * +at[1] + 3}. Le compte est le même pour toutes les lignées.` }); })),
    G('Rares d\'Azeroth', U.filter(u => R[u.id]).map(u => one(R[u.id][0], 'g_horned_skull', '#ff7a6a', H.rare?.[u.id], { tx: null, how: `Rôde près de l'unité ${u.code}.`, pts: 10 })), { hide: !herOpen(c, 'rare') }),
    G('Grands œuvres', D.heritage.opus.map(o => one(o.name, 'g_flat_hammer', GOLD, H.opus?.[o.id], { tx: o.ic, see: true, pts: 15, how: `Un plan ancien à déchiffrer : ${o.prof}.` })), { hide: !herOpen(c, 'opus') })];
}

/* ---------- Le registre complet, calculé à la demande ---------- */
export function feats(c) {
  const lv = levelOf(c.xp).level, hf = c.hf = c.hf || {}, inv = new Set([...c.inv, ...Object.values(c.eq)]); hf.g = hf.g || {};
  // les pièces d'une tenue comptent pour toujours, même revendues ou désenchantées
  const own = k => { if (inv.has(k)) hf.g[k] = 1; return !!hf.g[k]; }, can = m => !(c.ng && m.need.exam);
  const L = [
    ['camp', 'La Campagne', 'quest', '#ffd24a', () => campagne(c, lv), true],
    ['comb', 'Les Combats', 'elite', '#ff7a5a', () => combats(c), true],
    ['sav', 'Le Savoir', 'e_openbook', '#8fd0ff', () => savoir(c), true],
    ['met', 'Les Métiers', 'anvil', '#ffb03a', () => metiers(c), featOpen(c, 'aid')],
    ['art', 'Le Métier principal', 'g_flat_hammer', '#b98cff', () => artisan(c), !!c.craft || featOpen(c, 'craft')],
    ['bas', 'Le Bastion', 'bastion', '#e8c07a', () => bastion(c), featOpen(c, 'bastion') || UI.mineOn(c)],
    ['bg', 'Les Champs de bataille', 'pvp', '#7fb8ff', () => champs(c), featOpen(c, 'bg_wsg')],
    ['ars', 'L\'Arsenal', 'e_shield', '#c97bff', () => arsenal(c, own), rankOf(c) > 0 || UI.raidsOpen(c)],
    ['mont', 'Les Montures', fac(c, { A: 'stable', H: 'wolf' }), '#e8c07a', () => montures(c, can), bLevel(c, 'stable') > 0 || D.bastion.mounts.some(m => mountOwned(c, m))],
    ['tit', 'Les Titres', 'rank', '#ffcf5a', () => titres(c), true],
    ['her', 'L\'Héritage', 'w_oak', '#8fdc7a', () => heritage(c), featOpen(c, 'her') || !!c.her?.own?.length || !!c.her?.t]
  ].map(([id, n, ic, col, f, on]) => ({ id, n, ic, col, on: !!on, g: f() }));
  L.forEach(ch => { ch.g.forEach(g => {
    if (!ch.on) g.hide = true;
    if (g.bar) { g.k = g.bar[0]; g.of = g.bar[1]; g.tot = g.pts; g.pt = g.of ? Math.floor(g.pts * g.k / g.of) : 0; }
    else { g.it.forEach(x => { x.p = x.got ? 1 : Math.min(x.p, .999); }); g.k = g.it.filter(x => x.got).length; g.of = g.it.length; g.tot = sum(g.it.map(x => x.pts)); g.pt = sum(g.it.map(x => Math.floor(x.pts * x.p))); }
  }); ['k', 'of', 'tot', 'pt'].forEach(q => { ch[q] = sum(ch.g.map(g => g[q])); }); });
  const pt = sum(L.map(x => x.pt)), tot = sum(L.map(x => x.tot));
  return { L, pt, tot, p: pt / tot };
}
// Ce qui est nouveau depuis la dernière visite, case par case : c.hf.b garde, pour chaque série, une suite de 0 et de 1 (les barres n'ont pas de case)
const nouvelle = (c, ch, a, i) => { const b = c.hf.b; return !!b && !ch.g[a].bar && ch.g[a].it[i].got && (b[ch.id + a] || '')[i] !== '1'; };
const desNeuves = (c, R) => R.L.filter(ch => ch.on).flatMap(ch => ch.g.flatMap((g, a) => g.hide || g.bar ? [] : g.it.map((x, i) => ({ ch, g, x, n: nouvelle(c, ch, a, i) })).filter(e => e.n))).sort((p, q) => q.x.pts - p.x.pts);
const nouv = n => n > 1 ? `${n} nouveaux hauts faits` : 'Un nouveau haut fait';
// La ligne de la fiche du héros
export function featsCard(c) {
  const R = feats(c), nw = desNeuves(c, R).length;
  return `<button class="hfcard" data-feats>${ring(R.p, 46, 5, '')}<span class="grow"><b>Hauts faits</b><span class="small ${nw ? 'hfneuf' : 'muted'}">${nw ? nouv(nw) : `${nb(R.pt)} points sur ${nb(R.tot)}`}</span></span><strong>${pct(R.p)}</strong><i class="chev">›</i></button>`;
}
let uid = 0;
function ring(p, s, w, inner) {
  const r = (s - w) / 2, C = 2 * Math.PI * r, id = 'hf' + ++uid;
  return `<span class="hfring" style="width:${s}px;height:${s}px"><svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#b9781c"/></linearGradient></defs><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="#0d0805" stroke="#3a2a16" stroke-width="${w}"/>${p > 0 ? `<circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${Math.max(.01, p) * C} ${C}" transform="rotate(-90 ${s / 2} ${s / 2})"/>` : ''}</svg>${inner || bare('trophy', GOLD, s * .5)}</span>`;
}

/* ---------- L'écran ---------- */
let quit = shut;
export function featsView(c, back) { quit = () => { const b = {}; feats(c).L.forEach(x => x.g.forEach((g, a) => { if (!g.bar) b[x.id + a] = g.it.map(y => +y.got).join(''); })); c.hf.b = b; delete c.hf.v; saveLocal(); shut(); back?.(); }; sfx('tap'); home(c); }
const near = R => R.L.filter(ch => ch.on).flatMap(ch => ch.g.filter(g => !g.hide && !g.bar).flatMap(g => g.it.filter(x => !x.got && x.see && adv(x) >= .5).map(x => ({ x, g, ch })))).sort((a, b) => adv(b.x) - adv(a.x));
const adv = x => x.pb ?? x.p;   // la barre montrée : celle du rang en cours pour la réputation (x.p reste le total, pour le score)
const prog = x => x.at ? `${x.lab ? x.lab + ' ' : ''}${nb(x.at[0])} / ${nb(x.at[1])}` : '';
const face = (x, size) => x.tx != null ? `<b class="${x.km ? 'km' : ''}">${esc(String(x.tx))}</b>` : bare(x.ic, x.got ? x.col : '#8a7a60', size) || bare('trophy', x.got ? x.col : '#8a7a60', size);
function home(c) {
  const R = feats(c), nv = desNeuves(c, R), nc = ch => nv.filter(e => e.ch === ch).length, N = near(R), one3 = []; N.forEach(e => { if (one3.length < 3 && !one3.some(y => y.g === e.g)) one3.push(e); });
  frame({ b: '#ffd24a' }, 'Hauts faits', `<div class="hftop">${ring(R.p, 128, 11, `<strong>${pct(R.p)}</strong>`)}<div>${KM() ? `<button class="km" data-km>${esc(KM())}</button>` : ''}${UI.tr(c) && KM() ? `<span class="tr">${esc(translit(KM()))}</span>` : ''}<b>${nb(R.pt)} points</b><span class="small muted">sur ${nb(R.tot)} pour ce héros</span></div></div>
    ${nv.length ? `<h3 class="hfh">Depuis ta dernière visite</h3><div class="hfl">${nv.slice(0, 3).map((e, i) => `<button class="hfr" data-nv="${i}" style="--k:${e.ch.col}"><span class="hft on">${face(e.x, 26)}</span><span class="grow"><b>${esc(e.x.n)}</b><small>${esc(e.g.n)}</small></span><span class="hfnv">Nouveau</span></button>`).join('')}</div>${nv.length > 3 ? `<p class="small muted center">Et ${nv.length - 3} autre${nv.length > 4 ? 's' : ''}, marqué${nv.length > 4 ? 's' : ''} « Nouveau » dans les chapitres.</p>` : ''}` : ''}
    ${one3.length ? `<h3 class="hfh">À portée de main</h3><div class="hfl">${one3.map((e, i) => `<button class="hfr" data-near="${i}" style="--k:${e.ch.col}"><span class="hft on">${face({ ...e.x, got: 1 }, 26)}</span><span class="grow"><b>${esc(e.x.n)}</b><small>${esc(e.g.n)}</small><span class="bar"><i style="width:${adv(e.x) * 100}%"></i></span></span><em>${prog(e.x)}</em></button>`).join('')}</div>` : ''}${nv.length || one3.length ? '<h3 class="hfh">Chapitres</h3>' : ''}
    <div class="hfl">${R.L.map(ch => ch.on ? `<button class="hfr ch ${ch.pt >= ch.tot ? 'full' : ''}" data-ch="${ch.id}" style="--k:${ch.col}">${bare(ch.ic, ch.col, 34)}<span class="grow"><b>${esc(ch.n)}</b>${nc(ch) ? `<small class="hfneuf">${nouv(nc(ch))}</small>` : ''}<span class="bar"><i style="width:${ch.pt / ch.tot * 100}%"></i></span></span><em>${pct(ch.pt / ch.tot)}</em></button>`
    : `<div class="hfr ch no">${bare('lock', '#6a5c48', 30)}<span class="grow"><b>???</b><small>Un chapitre à découvrir en jouant</small></span></div>`).join('')}</div>`, quit);
  $('.cro').classList.add('hfb'); $('.cro [data-km]')?.addEventListener('click', () => speak(KM(), { voice: 'f' }));
  $$('.cro [data-ch]').forEach(b => b.onclick = () => { sfx('tap'); chapter(c, b.dataset.ch); }); $$('.cro [data-nv]').forEach(b => b.onclick = () => { const e = nv[+b.dataset.nv]; card(e.g, e.x); }); $$('.cro [data-near]').forEach(b => b.onclick = () => { const e = one3[+b.dataset.near]; sfx('tap'); chapter(c, e.ch.id, e.x.n); });
}
function chapter(c, id, focus) {
  const R = feats(c), A = R.L.filter(x => x.on), i = A.findIndex(x => x.id === id), ch = A[i], gs = ch.g.filter(g => !g.hide && g.of), hid = ch.g.filter(g => g.hide && g.of).length, go = k => A[k] && (sfx('tap'), chapter(c, A[k].id));
  const neuf = (g, b) => nouvelle(c, ch, ch.g.indexOf(g), b), tile = (x, a, b) => { const kn = x.got || x.see; return `<button class="hft ${x.got ? 'on' : kn ? 'kn' : 'no'}" data-hx="${a}.${b}" style="--k:${x.col || ch.col}" aria-label="${esc(kn ? x.n : 'Inconnu')}">${kn ? face(x, 28) : '<b>?</b>'}${!x.got && kn && adv(x) > 0 ? `<i style="width:${adv(x) * 100}%"></i>` : ''}${neuf(gs[a], b) ? '<span class="hfnv">Nouveau</span>' : ''}</button>`; };
  const body = (g, a) => {
    if (g.bar) return `<p class="small muted">${esc(g.how)}</p>`;
    if (!g.rows) return `<div class="hfg">${g.it.map((x, b) => tile(x, a, b)).join('')}</div>`;
    const L = g.it.map((x, b) => [x, b]).filter(([x]) => x.got || x.see).sort((p, q) => q[0].got - p[0].got), un = g.it.length - L.length;
    return `<div class="hfl">${L.map(([x, b]) => `<button class="hfr ti ${x.got ? 'on' : ''}" data-hx="${a}.${b}">${bare(x.got ? x.ic : 'lock', x.got ? GOLD : '#6a5c48', 20)}<span class="grow"><b>${esc(x.n)}</b><small>${esc(x.how)}</small></span>${neuf(g, b) ? '<span class="hfnv">Nouveau</span>' : ''}</button>`).join('')}</div>${un ? `<p class="small muted center">… et ${un} que tu ne connais pas encore.</p>` : ''}`;
  };
  frame({ b: ch.col }, esc(ch.n), `<div class="hfsum">${ring(ch.pt / ch.tot, 64, 6, bare(ch.ic, ch.col, 30))}<div class="grow"><strong>${pct(ch.pt / ch.tot)}</strong><span class="small muted">${nb(ch.pt)} points sur ${nb(ch.tot)}</span></div></div>
    ${gs.map((g, a) => `<section class="hfs ${g.k >= g.of ? 'full' : ''}"><h3>${esc(g.n)}<em>${nb(g.k)} / ${nb(g.of)}</em></h3><div class="bar"><i style="width:${g.pt / g.tot * 100}%;${g.col ? `background:${g.col}` : ''}"></i></div>${body(g, a)}</section>`).join('')}
    ${hid ? `<div class="hfr ch no">${bare('lock', '#6a5c48', 28)}<span class="grow"><b>???</b><small>${hid > 1 ? `${hid} séries que tu n'as pas encore découvertes` : 'Une série que tu n\'as pas encore découverte'}</small></span></div>` : ''}<div class="grow"></div>${foot(i > 0 ? 'Chapitre d\'avant' : '', 'Sommaire', i < A.length - 1 ? 'Chapitre d\'après' : '')}`, quit);
  const o = $('.cro'); o.classList.add('hfb'); nav(() => go(i - 1), () => home(c), () => go(i + 1));
  $$('.cro [data-hx]').forEach(b => b.onclick = () => { const [a, k] = b.dataset.hx.split('.').map(Number), g = gs[a]; card(g, g.it[k]); });
  if (focus) { const a = gs.findIndex(g => g.it.some(x => x.n === focus && !x.got)), b = gs[a]?.it.findIndex(x => x.n === focus && !x.got), e = $(`.cro [data-hx="${a}.${b}"]`); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('hfpop'); } }
}
// La fiche d'une case
function card(g, x) {
  const kn = x.got || x.see; sfx('tap');
  modal(`<div class="center hfcd"><span class="hft big ${x.got ? 'on' : kn ? 'kn' : 'no'}" style="--k:${x.col || GOLD}">${kn ? face(x, 46) : '<b>?</b>'}</span><h2>${kn ? esc(x.n) : '???'}</h2><p class="small muted">${esc(g.n)}</p>${kn ? `${x.how ? `<p>${esc(x.how)}</p>` : ''}${!x.got && x.at ? `<div class="bar"><i style="width:${adv(x) * 100}%"></i></div><p class="small">${prog(x)}</p>` : ''}` : '<p>Tu ne l\'as pas encore découvert. Continue ton aventure.</p>'}<p class="small ${x.got ? 'ok' : 'muted'}">${x.got ? `✓ Obtenu · ${x.pts} points` : `${x.pts} points`}</p></div>`, [{ t: 'Fermer' }]);
}
window.__azkFeats = { feats: () => feats(me()), home: () => home(me()), chapter: id => chapter(me(), id) };
