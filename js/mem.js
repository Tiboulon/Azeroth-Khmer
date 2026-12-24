// La Stèle : la mémoire à long terme. Chaque mot appris revient juste avant d'être oublié (1 jour, 3 jours,
// 1 semaine, 3 semaines, 2 mois), puis il est gravé. État : c.mem = { clé du mot: étape + jour du rappel (base 36) }.
import { D, twins, me, saveLocal, featOpen, unitDone, nearest, raceGift } from './game.js';
import { $, $$, esc, shuffle, sayWord, sfx, translit, headCard, hasAudio, keepScroll } from './core.js';
import { icon } from './icons.js';
import { zoneArt } from './bgart.js';

let UI = {};
export const setMemUI = o => { UI = o; };
const NEXT = [1, 3, 7, 21, 60, 180];           // jours avant le prochain rappel, selon l'étape atteinte
export const STG = [['à peine tracé', '#8d8270'], ['tracé', '#a39678'], ['creusé', '#bda36a'], ['solide', '#d6b04e'], ['profond', '#ecc548'], ['gravé', '#ffdc6e']];
const BAR = ['#4b443a', '#5d5444', '#74694f', '#cfa63f', '#ecc548', '#ffe48a'];   // barre : terne tant que le mot n'est pas solide
const SOLID = 3, SESSION = 12;
export const dayNum = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
const norm = s => String(s).replace(/[\s\u200b]/g, '');
// clé courte et stable d'un mot (4 signes) : la sauvegarde reste légère ; tools/check_data.py vérifie qu'il n'y a pas de doublon
export const memKey = km => { let h = 2166136261; for (const ch of norm(km)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h % 1679616).toString(36).padStart(4, '0'); };

/* ---------- Les mots du jeu, avec la quête qui les fait apprendre ---------- */
let WORDS = null, BY = null;
function words() {
  if (WORDS) return WORDS; WORDS = []; BY = new Map(); const all = [...D.base.units, ...D.ng.units];   // la Stèle réunit les deux parties
  all.forEach(u => {
    const txt = u.quests.map(q => [q.id, norm(JSON.stringify([...(q.items || []), q.co, q.ce].map(x => x && { ...x, km: 0 })))]);
    u.lexicon.forEach(([km, fr]) => {
      if (!/^[ក-៿\s\u200b]+$/.test(km) || [...km].length < 2) return; const k = memKey(km); if (BY.has(k)) return;
      const n = norm(km), w = { k, km, fr, u, qs: txt.filter(([, t]) => t.includes(n)).map(([id]) => id), cloze: [] };
      BY.set(k, w); WORDS.push(w);
    });
  });
  // phrases à trou où le mot est la réponse : le rappel se fait en contexte quand c'est possible
  all.forEach(u => u.quests.forEach(q => [...(q.items || []), ...(q.exam || [])].forEach(it => { if (it.t === 'g') BY.get(memKey(it.a))?.cloze.push(it); })));
  return WORDS;
}
const get = (c, k) => { const v = c.mem?.[k]; return v ? [+v[0], parseInt(v.slice(1), 36)] : null; };
const put = (c, k, s, d) => { c.memAt = Date.now(); c.mem[k] = s + Math.max(0, d).toString(36); };

// Ajoute les mots des quêtes terminées. Héros d'avant la Stèle : leurs mots reviennent peu à peu, les plus anciens d'abord.
export function memSync(c) {
  const t = dayNum(), old = !c.mem; if (old) c.mem = {}; const add = [];
  words().forEach(w => { if (c.mem[w.k] || !w.u.ng !== !c.ng) return; if (w.qs.some(q => c.stars[`${w.u.id}.${q}`]) || (!w.qs.length && unitDone(c, w.u))) add.push(w); });
  if (old && add.length > 30) add.forEach((w, i) => put(c, w.k, 2, t + Math.floor(i / 7)));
  else add.forEach(w => put(c, w.k, 0, t + 1));
  if (add.length || old) saveLocal(); return add.length;
}
const known = c => words().filter(w => c.mem?.[w.k]);
// Héros liés : une seule Stèle. Celui qu'on ouvre reprend l'état le plus récent, sans jamais perdre un mot.
export function memShare(c) {
  const o = twins(c).filter(x => x.mem).sort((a, b) => (b.memAt || 0) - (a.memAt || 0))[0]; if (!o) return;
  c.mem = (o.memAt || 0) > (c.memAt || 0) ? { ...c.mem, ...o.mem } : { ...o.mem, ...c.mem }; c.memAt = Math.max(c.memAt || 0, o.memAt || 0); c.memT = Math.max(c.memT || 0, o.memT || 0);
}
// Les mots que le joueur oublie le plus, avec une phrase où ils manquent : ce sont ceux que le Rival a perdus
export function memLost(c, n) {
  memSync(c); const t = dayNum(), L = known(c).filter(w => w.cloze.length && w.k !== memKey('ផ្ទះ'));
  return shuffle(L).sort((a, b) => { const [s, d] = get(c, a.k), [s2, d2] = get(c, b.k); return s - s2 || Math.min(d - t, 0) - Math.min(d2 - t, 0); }).slice(0, n).map(w => ({ w, it: w.cloze[Math.random() * w.cloze.length | 0] }));
}
export const memDue = c => { const t = dayNum(); return known(c).filter(w => get(c, w.k)[1] <= t); };
// Les mots connus, du plus fragile au plus solide : ceux qui s'effacent d'abord
export const memWeak = c => { memSync(c); const t = dayNum(); return shuffle(known(c)).map(w => { const [s, d] = get(c, w.k); return { k: w.k, km: w.km, fr: w.fr, p: d <= t ? d - t - 10 : s }; }).sort((a, b) => a.p - b.p); };
export const memSolid = c => known(c).filter(w => get(c, w.k)[0] >= SOLID).length;
export const memOpen = c => featOpen(c, 'mem');

// Réponse à un mot : rappel réussi, il tient plus longtemps ; raté, il revient demain
export function memAnswer(c, k, ok) {
  const e = get(c, k); if (!e) return 0; const t = dayNum(), [s, d] = e;
  if (ok) { if (d > t) return 0; const n = Math.min(5, s + 1); put(c, k, n, t + NEXT[n]); return 1; }
  put(c, k, Math.max(0, s - (raceGift(c) === 'tauren' ? 1 : 2)), t + 1); return -1;   // Tauren : un rang au lieu de deux
}
// Dans une quête ou un combat, un mot retrouvé seul compte aussi (la réponse est exactement ce mot)
export function memTouch(c, it, ok) {
  if (it.mem) return memAnswer(c, it.mem, ok); if (!c.mem) return 0;
  const a = it.t === 't' ? it.a?.[0] : it.t === 'd' ? it.say : it.t === 'g' ? it.a : it.t === 'c' ? (/[ក-៿]/.test(it.a) ? it.a : null) : null;
  if (!a) return 0; words(); const k = memKey(a), w = BY.get(k); return w && norm(w.km) === norm(a) && c.mem[k] ? memAnswer(c, k, ok) : 0;
}

// Le mot du lexique sur lequel porte une question (sa réponse, ou le mot à traduire) ; rien si c'est une phrase
export function memWord(it) {
  const a = it.t === 't' ? it.a?.[0] : it.t === 'd' || it.t === 'l' ? it.say : it.t === 'c' ? (/[ក-៿]/.test(it.a) ? it.a : it.q) : null; if (!a || typeof a !== 'string') return null;
  words(); const w = BY.get(memKey(a)); return w && norm(w.km) === norm(a) ? { k: w.k, km: w.km, fr: w.fr } : null;
}

/* ---------- La séance ---------- */
const syn = (a, b) => a === b || a.split(/[,(]/)[0].trim() === b.split(/[,(]/)[0].trim();
function distract(w, pool, by, n = 3) {   // mots de la même unité d'abord, jamais un synonyme ni un mot qui se prononce pareil
  const ok = pool.filter(x => x !== w && !syn(x.fr, w.fr) && translit(x.km) !== translit(w.km)), same = shuffle(ok.filter(x => x.u === w.u)), out = [], seen = new Set([w[by]]);
  for (const x of [...same, ...shuffle(ok)]) { if (out.length >= n) break; if (!seen.has(x[by])) { seen.add(x[by]); out.push(x[by]); } }
  return out;
}
export function memItems(c, n = SESSION, free = false) {
  const t = dayNum(), due = shuffle(memDue(c)).sort((a, b) => (t - get(c, b.k)[1]) / NEXT[get(c, b.k)[0]] - (t - get(c, a.k)[1]) / NEXT[get(c, a.k)[0]]);
  let L = due.slice(0, n); if (free && L.length < n) L = [...L, ...shuffle(known(c).filter(w => !L.includes(w))).sort((a, b) => get(c, a.k)[0] - get(c, b.k)[0]).slice(0, n - L.length)];
  const pool = words().filter(w => c.mem?.[w.k] || !w.u.ng && w.u.id <= 'a1-01'), easy = !!c.opts?.translit; let typed = 0;
  const near = w => { const bad = new Set(pool.filter(x => syn(x.fr, w.fr)).map(x => x.km)); return nearest(pool.map(x => x.km).filter(k => !bad.has(k) && k !== w.km), w.km, 3); };
  return shuffle(L).map(w => {
    const s = get(c, w.k)[0], base = { mem: w.k, key: `script.mem.${w.k}` };
    const listen = () => ({ ...base, t: 'l', say: w.km, q: 'Que veut dire ce mot ?', opts: shuffle([w.fr, ...distract(w, pool, 'fr')]), a: w.fr });
    const read = () => ({ ...base, t: 'c', q: w.km, opts: shuffle([w.fr, ...distract(w, pool, 'fr')]), a: w.fr });
    const find = () => ({ ...base, t: 'c', q: `« ${w.fr} »`, opts: shuffle([w.km, ...near(w)]), a: w.km });
    const gap = () => { const g = w.cloze[Math.random() * w.cloze.length | 0]; return { ...g, ...base }; };
    const write = () => ({ ...base, t: 't', q: `Écris « ${w.fr} » en khmer.`, a: [w.km, ...words().filter(x => x !== w && x.fr === w.fr).map(x => x.km)] });
    const dict = () => ({ ...base, t: 'd', say: w.km });
    if (s === 0) return hasAudio(w.km) ? listen() : read();
    if (s === 1) return read();
    if (s === 2) return w.cloze.length && Math.random() < .7 ? gap() : find();
    if (easy || typed >= 4) return w.cloze.length && Math.random() < .5 ? gap() : Math.random() < .5 && hasAudio(w.km) ? listen() : find();
    typed++; return s === 3 && hasAudio(w.km) ? dict() : write();
  });
}

/* ---------- Paliers : des titres, et un petit bonus qui reste ---------- */
export const TIERS = [[50, 'Mémoire vive'], [150, 'Gardien des mots'], [300, 'Mémoire de pierre'], [500, 'Graveur d\'Angkor'], [800, 'Archiviste des Titans']];
export function memTier(c) { const n = memSolid(c); let up = null; while ((c.memT || 0) < TIERS.length && n >= TIERS[c.memT || 0][0]) { up = TIERS[c.memT || 0]; c.memT = (c.memT || 0) + 1; } if (up) saveLocal(); return up; }

/* ---------- Écrans ---------- */
export function memBarHTML(c) {   // partie A2 : la carte n'a pas de tuiles d'outils
  if (!memOpen(c) || !c.mem) return ''; const n = memDue(c).length, none = !known(c).length; if (none) return '';
  return `<button class="pathbar" data-mem style="--pc:#e8c36a">${icon('sp_glyph', { frame: false, size: 30, color: '#e8c36a' })}<span class="grow"><span class="small muted">La Stèle</span><b>${n ? `${Math.min(n, SESSION)} mot${n > 1 ? 's' : ''} à raviver` : 'Tous tes mots tiennent'}</b></span><i class="chev">›</i></button>`;
}
let face = null, sel = null;
const when = d => { const n = d - dayNum(); return n <= 0 ? 'à raviver' : n === 1 ? 'revient demain' : n < 14 ? `revient dans ${n} jours` : n < 60 ? `revient dans ${Math.round(n / 7)} semaines` : `revient dans ${Math.round(n / 30)} mois`; };
export function memView(keep) {
  const c = me(); UI.enter(c); memSync(c); const K = known(c), due = memDue(c), t = dayNum(), errs = Object.keys(c.errors).length, solid = memSolid(c), nx = TIERS[c.memT || 0];
  const U = [...new Set(K.map(w => w.u))]; if (!keep || !U.includes(face)) { face = due[0]?.u || U[U.length - 1]; sel = null; }
  const by = STG.map((_, i) => K.filter(w => get(c, w.k)[0] === i).length), i = U.indexOf(face), F = K.filter(w => w.u === face);
  document.querySelector('#app').innerHTML = UI.hudHTML(c) + `<div class="poster lone up sm">${zoneArt('Marais des Chagrins', { tint: { c: '#e8c36a', bg: '#2a2414' } })}<div class="pshade"></div><button class="pback" data-back>← Carte</button><button class="pback r" data-mhelp aria-label="Explications">?</button><div class="pbody"><h2>La Stèle</h2><p class="pvs">Ce que tu apprends s'y grave. Ce que tu oublies s'efface.</p></div></div>
    ${K.length ? `<div class="mbar" role="img" aria-label="${solid} mots solides sur ${K.length}">${by.map((n, s) => n ? `<i style="flex:${n};background:${BAR[s]}"></i>` : '').join('')}</div>
    <p class="small center" style="margin:6px 0 12px"><b>${solid}</b> mot${solid > 1 ? 's' : ''} solide${solid > 1 ? 's' : ''} sur ${K.length}${nx ? ` <span class="muted">· palier à ${nx[0]} : « ${esc(nx[1])} »</span>` : ''}</p>
    ${due.length ? `<button class="btn block" data-go>Raviver ${Math.min(due.length, SESSION)} mot${due.length > 1 ? 's' : ''}</button>` : '<button class="btn ghost block" data-go>Tout tient. S\'entraîner quand même</button>'}
    ${errs ? `<button class="btn ghost block" data-err style="margin-top:8px">Mine aux erreurs · ${errs}</button>` : ''}
    <div class="stface"><button data-face="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Face précédente">‹</button><span><b>${esc(face.code)}</b> ${esc(face.title)}</span><button data-face="1" ${i >= U.length - 1 ? 'disabled' : ''} aria-label="Face suivante">›</button></div>
    <div class="stinfo" aria-live="polite">${info(c)}</div>
    <div class="stele"><div class="stw">${F.map(w => { const [s, d] = get(c, w.k); return `<button class="km ${d <= t ? 'fade' : ''} ${s >= 5 ? 'gold' : ''} ${sel === w.k ? 'on' : ''}" data-w="${w.k}" style="color:${STG[s][1]}">${esc(w.km)}</button>`; }).join('')}</div></div>` : `<div class="panel center"><p>La pierre est encore vierge. Termine une quête : ses mots viendront s'y graver.</p></div>${errs ? `<button class="btn ghost block" data-err>Mine aux erreurs · ${errs}</button>` : ''}`}` + UI.tabsHTML();
  UI.wireTabs(); $('[data-back]').onclick = () => UI.back(); $('[data-mhelp]').onclick = () => UI.modal(`<h2>La Stèle</h2><ul class="how small"><li>Un mot appris revient après 1 jour, puis 3 jours, 1 semaine, 3 semaines et 2 mois. Ensuite, il est gravé.</li><li>Réussi : il tient plus longtemps. Raté : il revient demain, un peu effacé.</li><li>Plus un mot est solide, plus l'exercice est exigeant : écouter, lire, retrouver, puis écrire.</li><li>Un mot retrouvé dans une quête ou un combat compte aussi.</li><li>Chaque palier donne un titre, et +2 % d'XP et de pièces pour toujours.</li></ul><p class="small">${STG.map(([n, col]) => `<span style="white-space:nowrap;margin-right:14px"><i style="color:${col};font-style:normal">●</i> ${n}</span>`).join(' ')}</p>`, [{ t: 'Compris' }]);
  $('[data-go]')?.addEventListener('click', () => UI.run(memItems(c, SESSION, !due.length))); $('[data-err]')?.addEventListener('click', () => UI.review());
  $$('[data-face]').forEach(b => b.onclick = () => { face = U[i + +b.dataset.face]; sel = null; sfx('tap'); keepScroll(() => memView(true)); });
  $$('[data-w]').forEach(b => b.onclick = () => { sel = b.dataset.w; $$('[data-w]').forEach(x => x.classList.toggle('on', x === b)); $('.stinfo').innerHTML = info(c); sayWord(BY.get(sel).km); });
  if (!keep) scrollTo(0, 0);
}
function info(c) {
  const w = sel && BY.get(sel); if (!w) return '<span class="muted small">Touche un mot pour l\'entendre.</span>'; const [s, d] = get(c, w.k), tr = c.opts?.translit ? translit(w.km) : '';
  return `<b class="km">${esc(w.km)}</b>${tr ? `<span class="tr">${esc(tr)}</span>` : ''}<span>${esc(w.fr)}</span><small style="color:${STG[s][1]}">${STG[s][0]} · ${when(d)}</small>`;
}
