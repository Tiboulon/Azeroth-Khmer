// Les Lettres perdues (auberge, niveau 3), à la place de la rumeur du jour : le sac du facteur est tombé à l'eau, les adresses sont effacées.
// Six clients, une lettre : on écoute des rumeurs en khmer, on écarte les visages, on remet la lettre. Se tromper de client brise un sceau.
// Chaque lettre livrée se lit, et donne un timbre. Trois tournées par jour (TOURS) ; le jeton et la pleine XP, à la première seulement.
// L'album : huit séries de douze timbres (D.mailbag.series), et une page de légende derrière chaque lettre (note). Une tournée sans sceau brisé fait venir le Postier Malown et ses lettres noires.
// Données : data/wow/courrier.json (D.mailbag). Dessins : js/postart.js. État : c.mail = { st: { id: 1 trouvé, 2 oblitéré }, pk, pb : paliers reçus, n : lettres livrées, vu : { id: numéro de la dernière lecture }, sr : { série : récompense reçue } }.
import { $in as $, $$in as $$, esc, shuffle, modal, sfx, speak, translit, voiceEnd, hasAudio } from './core.js';
import { D, saveLocal, levelOf, modeOf, money, copperMult, giveMats, xpf, bLevel, unitDone, giveTokens } from './game.js';
import { icon } from './icons.js';
import { frame, shut } from './craft.js';
import { portrait } from './portraits.js';
import { canonBtn, canonBox } from './canon.js';
import { guest, thingPic, envelope, seal, postman, stamp, SHIRT } from './postart.js';

let UI = {};
export const setMailUI = o => { UI = o; };
const X = () => D.mailbag, G = { b: '#f0c46a' }, GB = { b: '#8fb4c8' };
const bare = (n, color, size = 24) => icon(n, { frame: false, size, color });
const pick = a => a[Math.random() * a.length | 0], wait = ms => new Promise(r => setTimeout(r, ms));
const hard = c => modeOf(c) === 'hard', fac = (c, v) => v && typeof v === 'object' && (v.A || v.H) ? v[c.faction] || v.A : v;
const kml = (c, km) => `<span class="km">${esc(km)}</span>${c.opts?.translit && !hard(c) ? `<span class="tr">${esc(translit(km))}</span>` : ''}`;
const line = (c, l) => `${kml(c, l.km)}${hard(c) ? '' : `<small>${esc(l.fr.replace(/ ([!?])/g, '\u00a0$1'))}</small>`}`;
const agree = (t, f) => t.replace(/\{([^{}¦]*)¦([^{}¦]*)\}/g, (_, a, b) => f ? b : a);   // {Il¦Elle} suit la personne qui attendait la lettre
const s_ = n => n > 1 ? 's' : '';
const nWhite = () => X().letters.filter(l => !l.black), nBlack = () => X().letters.filter(l => l.black);
export const mailOf = c => c.mail = c.mail || { st: {}, pk: 0, pb: 0, n: 0 };
const got = (c, black) => (black ? nBlack() : nWhite()).filter(l => mailOf(c).st[l.id]).length;
export const TOURS = 3, SERIES_TK = 2;
const serie = id => X().series.find(z => z.id === id), ofS = id => nWhite().filter(l => l.s === id), gotS = (c, id) => ofS(id).filter(l => mailOf(c).st[l.id]).length;
const no = l => (l.black ? nBlack() : ofS(l.s)).indexOf(l) + 1;   // le numéro du timbre dans sa série
const old = l => !!serie(l.s)?.order, note = l => l.note ? canonBox(l.note.k, `<p>${esc(l.note.t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'))}</p>`) : '', dest = l => l.to ? `<em class="pstto">${esc(l.to)}</em>` : '';
export const mailCount = c => [got(c), nWhite().length, got(c, 1), nBlack().length];
export const mailOn = c => bLevel(c, 'inn') >= 3 && !!X();
export const mailTitles = c => X() && c.mail ? [...X().miles.slice(0, c.mail.pk || 0), ...X().mblack.slice(0, c.mail.pb || 0)].filter(m => m.title).map(m => m.title) : [];
const maxSeals = c => 3 + (X().miles.slice(0, mailOf(c).pk).some(m => m.seal) ? 1 : 0);

/* ---------- Une salle et ses rumeurs ---------- */
const CAST = { A: [['human', 'm'], ['human', 'f'], ['dwarf', 'm'], ['dwarf', 'f'], ['gnome', 'f'], ['nightelf', 'f'], ['goblin', 'm']], H: [['orc', 'm'], ['orc', 'f'], ['troll', 'm'], ['troll', 'f'], ['tauren', 'm'], ['tauren', 'f'], ['undead', 'm'], ['undead', 'f'], ['goblin', 'm']] };
const some = (L, n) => shuffle(L).slice(0, n);
function crowd(c) {
  const V = Object.fromEntries(['drink', 'thing', 'place'].map(k => [k, some(X().words[k].map(w => w.id), k === 'thing' ? 5 : 4)])), H = some(Object.keys(SHIRT), 4), who = shuffle([...CAST[c.faction], ...CAST[c.faction]]).slice(0, 6);
  const spread = L => shuffle([...L, ...some(L, 6)].slice(0, 6)), D1 = spread(V.drink), T1 = spread(V.thing), P1 = spread(V.place), S1 = spread(H), A1 = shuffle(['hat', 'hat', 'glasses', 'glasses', '', '']);
  return who.map(([race, sex], i) => {
    const st = (Math.random() * 512 | 0) & ~(race === 'human' ? 48 : race === 'orc' ? 260 : race === 'tauren' ? 4 : 0) | (race === 'human' && sex === 'm' && Math.random() < .5 ? 16 : 0);   // barbe : jamais d'à-peu-près, on la voit ou elle n'y est pas
    const body = [race === 'dwarf' && sex === 'm' || race === 'human' && sex === 'm' && st & 16 ? 'beard' : '', race === 'tauren' ? 'horns' : '', ['nightelf', 'troll', 'goblin'].includes(race) ? 'ears' : '', ['orc', 'goblin'].includes(race) ? 'green' : ''].filter(Boolean);
    return { i, sex, info: { race, sex, look: { st, cloth: SHIRT[S1[i]], acc: A1[i] ? [A1[i]] : [] } }, name: `client${Math.random() * 1e6 | 0}`, drink: D1[i], thing: T1[i], place: P1[i], shirt: S1[i], head: A1[i], body };
  });
}
export const truth = (cl, p) => { const v = cl.c === 'body' ? p.body : [p[cl.c]], hit = v.some(x => (cl.is || cl.no).includes(x)); return cl.no ? !hit : hit; };
// Difficulté : 1 (acte 1), 2 (fin de l'acte 1, début de l'acte 2), 3 (ensuite) ; la dernière lettre de la tournée monte d'un cran
export const mailLevel = c => { const n = D.units.filter(u => unitDone(c, u)).length; return c.ng || n >= 14 ? 3 : n >= 9 ? 2 : 1; };
const WEIGHT = { 1: [1, .3, 0], 2: [.45, 1, .55], 3: [.18, .7, 1] };
// Tire une salle et une suite de rumeurs qui désigne une seule personne ; need : le nombre de rumeurs qu'il faut vraiment
window.__tr = (q, p) => truth(q, p);   // tests automatiques
export function puzzle(c, lv, lo = 3, hi = 4, extra = 2) {
  const W = WEIGHT[lv]; let best = null;
  for (let t = 0; t < 500; t++) {
    const P = crowd(c), who = P[Math.random() * 6 | 0], pool = shuffle(X().clues.filter(q => truth(q, who) && Math.random() < W[q.lv - 1])), L = [], cats = new Set(); let left = P;
    for (const q of pool) {
      if (left.length < 2) break; if (cats.has(q.c)) continue; const n = left.filter(p => truth(q, p)); if (n.length === left.length) continue;
      if (n.length === 1 && L.length < lo - 1) continue;   // pas de rumeur qui dit tout d'un coup
      L.push(q); cats.add(q.c); left = n;
    }
    if (left.length !== 1 || L.length < lo || L.length > hi) continue;
    const more = shuffle(X().clues.filter(q => truth(q, who) && !L.includes(q) && q.lv <= Math.max(1, lv - 1) && !P.every(p => truth(q, p)))).filter((q, i, A) => A.findIndex(z => z.c === q.c) === i).slice(0, extra);
    best = { P, who, L: [...L, ...more], need: L.length }; if (more.length === extra) return best;
  }
  return best;
}

/* ---------- L'entrée : le facteur, l'album ---------- */
export function mailView(c) {
  const m = mailOf(c), d = UI.daily(c), W = X().man[c.faction], hello = UI.tours(c) >= TOURS ? X().say.done[0] : pick(X().say.hello), nw = got(c), all = nWhite().length, nb = got(c, 1), nx = X().miles[m.pk], t = UI.tours(c), empty = t >= TOURS, back = () => { shut(); UI.building(); };
  frame(G, 'Les lettres perdues', `<div class="pstin">${postman(W.info, W.name)}<button class="mbub" data-hi>${line(c, hello)}<i>${bare('speaker', '#7a5f36', 17)}</i></button></div>
    ${empty ? `<p data-ui>Trois tournées, c'est fini pour aujourd'hui. Le facteur revient demain avec un sac plein. En attendant, tes lettres se relisent dans l'album.</p>` : `<p data-ui>Trois lettres, trois inconnus. Écoute les rumeurs de la salle, écarte ceux qui ne correspondent pas, et remets chaque lettre à la bonne personne.</p>
    <button class="btn block" data-go>${d ? 'Partir en tournée' : 'Repartir en tournée'}</button>
    <p class="small muted center">Tournée ${t + 1} sur ${TOURS} aujourd'hui · un timbre par lettre${d ? ', et un jeton de bataille à ★★ ou plus.' : '. Le jeton et la pleine XP reviennent demain.'}</p>`}
    <button class="crybar" data-album>${bare('letter', '#f0c46a', 34)}<span class="grow"><b>L'album de timbres</b><span class="small muted">${nw} sur ${all}${nb ? ` · ${nb} lettre${s_(nb)} noire${s_(nb)}` : ''}${nx ? ` · à ${nx.n} : ${esc(nx.txt)}` : ''}</span></span><i class="chev">›</i></button>
    <details class="small mrules"><summary>Les règles</summary><ul class="how"><li>Chaque rumeur est vraie. Touche un visage pour l'écarter, touche-le encore pour le remettre.</li><li>Moins tu écoutes de rumeurs, plus la lettre rapporte d'étoiles. Mais tu peux toujours en demander une de plus.</li><li>Une lettre remise à la mauvaise personne brise un sceau. Tu en as ${maxSeals(c)} pour toute la tournée.</li><li>Trois lettres livrées sans briser un seul sceau : quelqu'un d'autre pourrait te confier une lettre…</li><li>Réussis la question de la lettre : son timbre est oblitéré d'or.</li><li>${TOURS} tournées par jour. Une série complète, soit douze timbres, rapporte ${SERIES_TK} jetons de bataille.</li></ul></details><p class="center">${canonBtn('mail', '', '', { label: 'Canon ou inventé ?' })}</p>`, back);
  const man = 'm'; $('[data-hi]').onclick = () => speak(hello.km, { voice: man }); setTimeout(() => $('[data-hi]') && speak(hello.km, { voice: man }), 350);
  if (!empty) $('[data-go]').onclick = () => tour(c); $('[data-album]').onclick = () => album(c, () => mailView(c));
}
const cells = (c, L) => `<div class="pstal">${L.map(l => { const st = mailOf(c).st[l.id], w = st ? esc(fac(c, l.from)) : ''; return `<button data-l="${l.id}" ${st ? '' : 'disabled'} aria-label="${w || 'Timbre pas encore trouvé'}">${stamp(l, no(l), st)}</button>`; }).join('')}</div>`;
const wireCells = c => $$('[data-l]').forEach(b => b.onclick = () => reread(c, X().letters.find(x => x.id === b.dataset.l)));
export function album(c, back) {
  const m = mailOf(c), nw = got(c), nb = got(c, 1), here = () => album(c, back), B = nBlack();
  const mile = (L, k, n) => `<ul class="pstmi">${L.map((x, i) => `<li class="${i < k ? 'on' : ''}"><b>${x.n}</b><span>${esc(x.txt)}</span>${i < k ? '<em>✓</em>' : n >= x.n ? '' : `<small>encore ${x.n - n}</small>`}</li>`).join('')}</ul>`;
  frame(G, 'L\'album de timbres', `<div class="pstsum"><b>${nw}</b><span>timbre${s_(nw)} sur ${nWhite().length}</span><i><u style="width:${nw / nWhite().length * 100}%"></u></i></div>
    ${X().series.map(z => { const n = gotS(c, z.id); return `<button class="pstsr ${n >= 12 ? 'full' : ''}" data-s="${z.id}">${bare(z.icon, n ? '#f0c46a' : '#8a7a64', 34)}<span class="grow"><b>${esc(z.t)}</b><i><u style="width:${n / 12 * 100}%"></u></i></span><em>${n >= 12 ? '✓' : `${n}/12`}</em></button>`; }).join('')}
    <button class="pstsr bk" data-s="str">${bare('mailbox', nb ? '#a9c4d4' : '#6a7a88', 34)}<span class="grow"><b>Les lettres noires</b><i><u style="width:${nb / B.length * 100}%"></u></i></span><em>${nb >= B.length ? '✓' : `${nb}/${B.length}`}</em></button>
    <h3 class="stt">Les cadeaux du facteur</h3>${mile(X().miles, m.pk, nw)}${nb ? `<h3 class="stt">Les cadeaux de Malown</h3>${mile(X().mblack, m.pb, nb)}` : ''}`, back);
  $$('[data-s]').forEach(b => b.onclick = () => page(c, b.dataset.s, here));
}
function page(c, id, back) {
  const z = serie(id), L = z ? ofS(id) : nBlack(), n = L.filter(l => mailOf(c).st[l.id]).length;
  frame(z ? G : GB, z ? z.t : 'Les lettres noires', `<p class="center">${esc(z ? z.sub : n ? 'Le courrier de Stratholme, que personne n\'attendait plus.' : 'Une tournée sans briser un seul sceau les fera apparaitre.')}</p>${cells(c, L)}
    <p class="small muted center">${n ? 'Touche un timbre pour relire sa lettre et sa légende. Une étoile d\'or : tu as réussi la question.' : ''}</p>${z ? `<p class="small muted center">${n >= 12 ? `Série complète : ${SERIES_TK} jetons de bataille reçus.` : `Série complète : ${SERIES_TK} jetons de bataille.`}</p>` : ''}`, back);
  wireCells(c);
}
const reread = (c, l) => { const p = modal(`<div class="pstlt ${l.black ? 'bk' : ''}"><b>${esc(fac(c, l.from))}</b>${dest(l)}${l.lines.map((x, i) => `<button class="pstln" data-ln="${i}">${line(c, x)}</button>`).join('')}</div><p class="small muted center">Touche une phrase pour l'écouter.</p>${note(l)}`, [{ t: 'Ranger' }]); document.querySelectorAll('.modal-bg [data-ln]').forEach(b => b.onclick = () => speak(l.lines[+b.dataset.ln].km, { voice: l.v })); return p; };

/* ---------- La tournée ---------- */
async function tour(c) {
  const m = mailOf(c), daily = UI.daily(c), lv = mailLevel(c), R = window.__azkMail = { seals: maxSeals(c), max: maxSeals(c), broke: 0, stars: [], won: [], out: false, daily, lv, i: 0 };
  const quit = async () => { const k = await modal('<h2>Rendre le sac ?</h2><p>La tournée s\'arrête là. Les lettres déjà livrées comptent.</p>', [{ t: 'Rendre le sac', c: 'ghost' }, { t: 'Continuer' }]); if (k === 0 && !R.out) { R.out = true; R.quit = 1; finish(); } };
  R.ask = quit;
  // trois séries différentes : une lettre jamais lue dans chacune (la suivante, quand la série raconte une histoire), à son niveau de khmer.
  // Tout est lu ? celles d'il y a le plus longtemps, avec une question ratée à revoir.
  const vu = l => m.vu?.[l.id] || 0, again = L => { const o = shuffle(L).filter(l => m.st[l.id]).sort((a, b) => vu(a) - vu(b)), ko = o.find(l => m.st[l.id] === 1); return ko ? [ko, ...o.filter(l => l !== ko)] : o; };
  const fresh = shuffle(X().series).map(z => { const L = ofS(z.id).filter(l => !m.st[l.id]); return z.order ? L[0] : shuffle(L.filter(l => l.lv <= lv))[0] || L[0]; }).filter(Boolean), rest = shuffle(nWhite().filter(l => !m.st[l.id] && !fresh.includes(l) && !old(l)));
  const B = [...fresh.filter(l => l.lv <= lv), ...rest.filter(l => l.lv <= lv), ...fresh.filter(l => l.lv > lv), ...rest.filter(l => l.lv > lv), ...again(nWhite())].slice(0, 3);
  for (R.i = 0; R.i < 3 && R.seals > 0; R.i++) { await round(c, R, B[R.i], R.i === 2 ? Math.min(3, lv + 1) : lv); if (R.out) return; }
  if (!R.broke && R.seals > 0 && R.won.length === 3) { const b = nBlack().find(l => !m.st[l.id]) || again(nBlack())[0]; if (await dark(c, R)) { R.black = true; R.seals = R.max = 2; await round(c, R, b, Math.min(3, lv + 1)); if (R.out) return; } }
  if (!R.out) { R.out = true; finish(); }

  // le fantôme n'apparait qu'aux tournées sans faute
  async function dark() {
    const W = X().ghost, l = X().say.dark[0]; sfx('shadow');
    const p = new Promise(r => { frame(GB, 'Une lettre noire', `<div class="pstin dk">${postman(W.info, W.name, true)}<button class="mbub" data-hi>${line(c, l)}<i>${bare('speaker', '#7a5f36', 17)}</i></button></div><p><b>${esc(W.name)}</b> portait le courrier de Stratholme. ${nBlack().length === 12 ? 'Douze' : nBlack().length} lettres ne sont jamais arrivées, et quelqu'un, dans cette salle, attend encore la sienne.</p><p class="small">Il n'aime pas qu'on aille trop vite : après chaque rumeur, il remet debout un visage que tu avais écarté. À toi de t'en souvenir. Deux sceaux seulement. Si tu échoues, tu ne perds rien.</p><button class="btn block" data-y>Prendre la lettre noire</button><button class="btn ghost block" data-n style="margin-top:8px">Rentrer se réchauffer</button>`, () => r(false)); $('[data-y]').onclick = () => r(true); $('[data-n]').onclick = () => r(false); $('[data-hi]').onclick = () => speak(l.km, { voice: 'm' }); });
    setTimeout(() => $('[data-y]') && speak(l.km, { voice: 'm' }), 500); return p;
  }
  function finish() {
    const n = R.stars.length ? R.stars.reduce((a, b) => a + b, 0) : 0, W = R.won.filter(l => !l.black).length, stars = !W ? 0 : n >= 8 ? 3 : n >= 5 ? 2 : 1, L = levelOf(c.xp).level, bl = R.won.find(l => l.black);
    const cp = Math.round((40 + L * 4) * W * (daily ? 1 : .4) * copperMult(c)) + (bl ? Math.round((80 + L * 6) * (daily ? 1 : .4) * copperMult(c)) : 0); c.copper += cp;
    const G2 = []; { const step = (list, k, have) => { while (m[k] < list.length && have >= list[m[k]].n) { const x = list[m[k]++]; if (x.mats) giveMats(c, x.mats); G2.push({ t: 'L\'album', txt: x.txt }); } }; step(X().miles, 'pk', got(c)); step(X().mblack, 'pb', got(c, 1)); X().series.forEach(z => { if (!m.sr?.[z.id] && gotS(c, z.id) >= 12) { (m.sr ||= {})[z.id] = 1; const k = giveTokens(c, SERIES_TK); G2.push({ t: 'Série complète', txt: `${z.t}${k ? ` · ${k} jeton${s_(k)} de bataille` : ''}` }); } }); }
    const out = UI.finish(c, { stars, daily, letters: R.won.length }); saveLocal(); const W2 = X().man[c.faction], l = X().say[stars ? 'done' : 'lost'][0]; sfx(stars > 1 ? 'win' : stars ? 'loot' : 'ko');
    frame(G, stars ? 'Fin de la tournée' : 'Les sceaux sont brisés', `<div class="pstin sm">${postman(W2.info, W2.name)}<button class="mbub" data-hi>${line(c, l)}<i>${bare('speaker', '#7a5f36', 17)}</i></button></div>
      <div class="bigstars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="--i:${i}">★</i>`).join('')}</div>
      <p class="center"><b>${R.won.length}</b> lettre${s_(R.won.length)} livrée${s_(R.won.length)}${R.broke ? ` · ${R.broke} sceau${R.broke > 1 ? 'x' : ''} brisé${s_(R.broke)}` : R.won.length ? ' · aucun sceau brisé' : ''}</p>
      ${R.won.length ? `<div class="pstal few">${R.won.map(w => stamp(w, no(w), m.st[w.id])).join('')}</div>` : ''}
      ${G2.map(x => `<div class="flawless mmile">${bare('letter', '#ffd24a', 24)} <b>${x.t} :</b> ${esc(x.txt)}</div>`).join('')}
      <div class="panel rgain"><div class="row"><b class="xpg">${out.gain}</b><span class="grow"></span><b>${money(cp)}</b></div>${out.html}</div>
      <button class="btn block" data-n>Continuer</button><button class="btn ghost block" data-a style="margin-top:8px">Voir l'album</button>`, () => { shut(); UI.building(); });
    $('[data-hi]').onclick = () => speak(l.km, { voice: 'm' }); setTimeout(() => $('[data-n]') && speak(l.km, { voice: 'm' }), 600); $('[data-n]').onclick = () => { shut(); UI.building(); }; $('[data-a]').onclick = () => album(c, () => { shut(); UI.building(); });
  }
}

/* ---------- Une lettre : écouter, écarter, remettre ---------- */
async function round(c, R, letter, lv) {
  const Z = puzzle(c, lv, 3, lv > 1 ? 4 : 3, 2) || puzzle(c, 1, 2, 5, 1), F = ['m', 'f'], tell = Z.L.map(q => { const [race] = pick(CAST[c.faction].filter(x => x[1] === q.v)) || ['human']; return { race, sex: q.v, look: { st: Math.random() * 64 | 0 } }; });
  let heard = 0, wrong = 0, busy = false, ghost = false, give = false; const off = new Set(), cut = {}, m = mailOf(c), W = Z.who, txt = new Set(); Object.assign(R, { who: W.i, need: Z.need, clues: Z.L, P: Z.P });
  frame(R.black ? GB : G, R.black ? 'La lettre noire' : `Lettre ${R.i + 1} sur 3`, `<div class="psttop"><span class="pstsl"></span><span class="grow"></span><button class="btn ghost small" data-lex>Les mots</button></div>
    <div class="pstru"></div><div class="pstgd">${Z.P.map(p => `<button data-p="${p.i}" aria-pressed="false" aria-label="Client ${p.i + 1}">${guest(p)}</button>`).join('')}</div><p class="crmsg"></p>
    <div class="pstft"><button class="btn ghost" data-more>Une autre rumeur</button><button class="btn" data-give>${envelope(R.black)}<span>Remettre la lettre</span></button></div>`, () => R.ask());
  $('.cro').classList.add('pst'); if (R.black) $('.cro').classList.add('dk');
  const seals = () => { const e = $('.pstsl'); if (e) { e.innerHTML = Array.from({ length: R.max }, (_, i) => seal(i < R.seals)).join(''); e.setAttribute('aria-label', `${R.seals} sceau${R.seals > 1 ? 'x' : ''} sur ${R.max}`); } };
  const say = (t, k = '') => { const e = $('.crmsg'); if (e) { e.className = 'crmsg ' + k; e.innerHTML = `<span data-ui>${t}</span>`; } };
  const play = i => speak(Z.L[i].km, { voice: Z.L[i].v });
  // la rumeur en cours : à l'oreille d'abord, le texte si on le demande ; les précédentes restent à portée de doigt
  const rum = () => {
    const i = heard - 1, q = Z.L[i], open = txt.has(i) || !hasAudio(q.km, q.v);
    $('.pstru').innerHTML = `<div class="pstbb">${portrait(tell[i], 'voix' + i, { size: 52 })}<button class="hagear" data-ear aria-label="Réécouter">${bare('speaker', '#ffd24a', 30)}</button><span class="grow">${open ? `<span class="psttx">${kml(c, q.km)}</span>` : '<button class="btn ghost small" data-txt>Voir le texte</button>'}</span></div>${heard > 1 ? `<div class="pstold">${Z.L.slice(0, i).map((_, j) => `<button data-old="${j}">${bare('speaker', '#cdb98f', 15)} ${j + 1}</button>`).join('')}<small class="muted">rumeurs déjà entendues</small></div>` : ''}`;
    $('[data-ear]').onclick = () => play(i); $('[data-txt]')?.addEventListener('click', () => { txt.add(i); rum(); }); $$('[data-old]').forEach(b => b.onclick = () => { const j = +b.dataset.old; play(j); $$('[data-old]').forEach(x => x.classList.toggle('on', x === b)); if (txt.has(j)) say(kml(c, Z.L[j].km)); });
  };
  const left = () => Z.P.filter(p => !off.has(p.i));
  const cards = () => { $$('[data-p]').forEach(b => { const x = off.has(+b.dataset.p); b.classList.toggle('off', x); b.setAttribute('aria-pressed', x); }); $('.pstgd')?.classList.toggle('give', give); $('[data-give]')?.classList.toggle('hot', left().length === 1); const mo = $('[data-more]'); if (mo) { mo.disabled = ghost || heard >= Z.L.length; mo.textContent = heard >= Z.L.length ? 'Plus de rumeur' : 'Une autre rumeur'; } };
  const more = async () => {
    if (heard >= Z.L.length || busy || ghost) return; heard++; cut[heard - 1] = []; rum(); sfx('tap'); cards(); say(heard === 1 ? 'Écarte ceux qui ne correspondent pas.' : ''); setTimeout(() => play(heard - 1), 260);
    if (R.black && heard > 1 && off.size) { const j = pick([...off].filter(x => x !== W.i).length ? [...off].filter(x => x !== W.i) : [...off]); ghost = true; cards(); await wait(900); await voiceEnd(500); ghost = false; if (R.out || !$('.pstgd')) return; if (busy || !off.has(j)) return cards(); off.delete(j); cards(); sfx('shadow'); const b = $(`[data-p="${j}"]`); b?.classList.add('back'); setTimeout(() => b?.classList.remove('back'), 900); say('Malown remet un visage debout. Lequel ?'); }
  };
  seals(); cards();
  const res = await new Promise(done => {
    R.stop = () => done(null);
    const hand = async p => {
      if (busy) return; busy = true; give = false; cards(); const b = $(`[data-p="${p.i}"]`), e = $('[data-give] .pstenv'), r0 = e?.getBoundingClientRect(), r1 = b.getBoundingClientRect(), ok = p === W, l = pick(X().say[ok ? 'yes' : 'no']);
      if (r0 && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const f = document.createElement('div'); f.className = 'pstfl'; f.innerHTML = envelope(R.black); f.style.left = r0.left + 'px'; f.style.top = r0.top + 'px'; f.style.width = r0.width + 'px'; f.style.setProperty('--dx', r1.left + r1.width / 2 - r0.left - r0.width / 2 + 'px'); f.style.setProperty('--dy', r1.top + r1.height * .55 - r0.top - r0.height / 2 + 'px'); $('.cro').append(f); sfx('whoosh'); await wait(520); f.remove(); }
      if (R.out) return; b.classList.remove('off'); b.classList.add(ok ? 'yes' : 'no'); say(line(c, l), ok ? 'ok' : 'ko'); speak(l.km, { voice: p.sex });
      if (ok) { sfx('ok'); m.n = (m.n || 0) + 1; await wait(900); await voiceEnd(300); return done(true); }
      wrong++; R.broke++; R.seals--; sfx('ko'); seals(); $('.pstsl')?.classList.remove('hit'); void $('.pstsl')?.offsetWidth; $('.pstsl')?.classList.add('hit'); await wait(900); await voiceEnd(300); if (R.out) return; b.classList.remove('no'); off.add(p.i); (cut[heard - 1] ||= []).push(p.i); busy = false; cards();
      if (R.seals <= 0) return done(false); say(R.seals === 1 ? 'Un sceau de brisé. Il ne t\'en reste qu\'un.' : 'Un sceau de brisé. Réécoute les rumeurs.', 'ko');
    };
    $$('[data-p]').forEach(b => b.onclick = () => {
      if (busy) return; const p = Z.P[+b.dataset.p]; if (give) return hand(p); sfx('tap');
      if (off.has(p.i)) { off.delete(p.i); Object.values(cut).forEach(L => { const k = L.indexOf(p.i); if (k >= 0) L.splice(k, 1); }); } else { off.add(p.i); (cut[heard - 1] ||= []).push(p.i); } cards();
      if (left().length === 1) say('Il ne reste qu\'un visage.');
    });
    $('[data-more]').onclick = more; $('[data-lex]').onclick = () => words(c);
    $('[data-give]').onclick = () => { if (busy) return; const L = left(); if (L.length === 1) return hand(L[0]); give = !give; cards(); say(give ? 'À qui ? Touche la bonne personne.' : ''); };
    more();
  });
  if (res === null || R.out) return; const st = !res ? 0 : Math.max(1, (heard <= Z.need ? 3 : heard === Z.need + 1 ? 2 : 1) - wrong);
  // où l'oreille s'est trompée : la rumeur après laquelle la bonne personne a été écartée
  const slip = Object.entries(cut).find(([, L]) => L.includes(W.i))?.[0];
  const recap = `<details class="pstrc" ${!res || slip != null ? 'open' : ''}><summary>Les rumeurs sur cette personne</summary>${Z.L.slice(0, heard).map((q, i) => `<button class="pstrw ${+slip === i ? 'slip' : ''}" data-rc="${i}">${bare('speaker', '#ffd24a', 18)}<span>${kml(c, q.km)}${hard(c) ? '' : `<small>${esc(agree(q.fr, W.sex === 'f'))}</small>`}${+slip === i ? '<em>C\'est ici que tu l\'as écartée.</em>' : ''}</span></button>`).join('')}</details>`;
  const wireRc = () => $$('[data-rc]').forEach(b => b.onclick = () => play(+b.dataset.rc));
  if (!res) {   // plus de sceau : on montre à qui était la lettre
    await new Promise(r => { frame(R.black ? GB : G, 'Lettre non livrée', `<div class="pstwho"><span class="pstcd">${guest(W)}</span><p>Elle était pour cette personne. Le facteur la reprend, elle reviendra un autre jour.</p></div>${recap}<button class="btn block" data-n>Continuer</button>`, r); wireRc(); $('[data-n]').onclick = r; }); return;
  }
  R.stars.push(st); R.won.push(letter); R.had = m.st[letter.id] || 0; m.st[letter.id] = Math.max(1, R.had); (m.vu ||= {})[letter.id] = m.n; saveLocal();   // le timbre est gardé dès la remise, même si on s'arrête avant la question
  await read(c, R, letter, W, st, recap, wireRc);
}

/* ---------- La lettre ouverte : la lire, répondre, le timbre ---------- */
async function read(c, R, l, W, st, recap, wireRc) {
  const H = hard(c), q = H ? l.ku.q : l.q, all = H ? l.ku.opts : l.opts, O = shuffle(all), m = mailOf(c), n = no(l);
  frame(l.black ? GB : G, l.black ? 'La lettre noire' : 'La lettre', `<div class="pstwho sm"><span class="pstcd">${guest(W)}</span><p><span class="pstxs">${[1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}">★</i>`).join('')}</span><br><span data-ui>${l.black || old(l) ? '« Cette lettre a dormi des années dans le sac. Lis-la-moi ! »' : '« Lis-la-moi, s\'il te plait ! »'}</span></p></div>
    <div class="pstlt ${l.black ? 'bk' : ''}">${dest(l)}${l.lines.map((x, i) => `<button class="pstln" data-ln="${i}">${kml(c, x.km)}<small hidden></small></button>`).join('')}<b class="sig">${esc(fac(c, l.from))}</b></div>
    <p class="pstq ${H ? 'km' : ''}">${esc(q)}</p><div class="pstop">${O.map((o, i) => `<button class="opt ${H ? 'km' : ''}" data-o="${i}">${esc(o)}</button>`).join('')}</div><div class="pstend"></div>`, () => R.ask());
  $('.cro').classList.add('pst'); if (l.black) $('.cro').classList.add('dk'); R.ans = O.indexOf(all[0]); let tok = 0;
  const say = async () => { const t = ++tok; for (let i = 0; i < l.lines.length; i++) { if (t !== tok || !$('.pstlt')) return; $$('.pstln').forEach((e, j) => e.classList.toggle('on', j === i)); speak(l.lines[i].km, { voice: l.v }); await voiceEnd(500); await wait(180); } $$('.pstln').forEach(e => e.classList.remove('on')); };
  $$('[data-ln]').forEach(b => b.onclick = () => { tok++; $$('.pstln').forEach(e => e.classList.toggle('on', e === b)); speak(l.lines[+b.dataset.ln].km, { voice: l.v }); }); setTimeout(say, 350);
  const ok = await new Promise(r => $$('[data-o]').forEach(b => b.onclick = () => { const y = O[+b.dataset.o] === all[0]; $$('[data-o]').forEach(x => { x.disabled = true; }); b.classList.add(y ? 'ok' : 'ko'); if (!y) $$('[data-o]')[R.ans].classList.add('ok'); sfx(y ? 'ok' : 'ko'); r(y); })); if (R.out) return;
  if (!H) $$('.pstln small').forEach((e, i) => { e.hidden = false; e.textContent = l.lines[i].fr.replace(/ ([!?])/g, '\u00a0$1'); });
  const had = R.had, nw = m.st[l.id] = Math.max(had, ok ? 2 : 1); saveLocal();
  $('.pstend').innerHTML = `${`<div class="pstgot"><span class="slam">${stamp(l, n, nw)}</span><p><b>${!had ? 'Un nouveau timbre\u00a0!' : nw > had ? 'Ton timbre est oblitéré d\'or\u00a0!' : 'Tu avais déjà ce timbre.'}</b><br><span class="small muted">${ok ? 'Question réussie : une étoile d\'or.' : 'La question te vaudra une étoile d\'or une prochaine fois.'}</span></p></div>`}${note(l)}${recap}<button class="btn block" data-n>${R.black || R.i >= 2 || R.seals < 1 ? 'Continuer' : 'Lettre suivante'}</button>`;
  setTimeout(() => sfx('stamp'), 260); wireRc(); $('.pstend').scrollIntoView({ block: 'end', behavior: 'smooth' });
  await new Promise(r => { $('[data-n]').onclick = r; }); tok++; R.tok = tok;
}
// La fiche des mots : tout ce qu'on peut voir sur les tables, à écouter. Jamais de français : l'image suffit.
function words(c) {
  const T = [['drink', 'Ce qu\'ils boivent'], ['thing', 'Ce qu\'ils ont'], ['place', 'Où ils sont assis'], ['shirt', 'Leurs habits'], ['head', 'Sur la tête'], ['body', 'Leur visage']];
  modal(`<h2>Les mots de la salle</h2>${T.map(([k, t]) => `<p class="small muted" style="margin:8px 0 4px">${t}</p><div class="pstwd">${X().words[k].map((w, i) => `<button data-wd="${k}.${i}">${thingPic(k, w.id)}${kml(c, w.km)}</button>`).join('')}</div>`).join('')}`, [{ t: 'Fermer' }]);
  document.querySelectorAll('.modal-bg [data-wd]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.wd.split('.'); speak(X().words[k][i].km); });
}
