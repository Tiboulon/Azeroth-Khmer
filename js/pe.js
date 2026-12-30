// Productions écrites : un grand texte à trous par unité. Le héros choisit ses mots dans une réserve, les déplace, se relit, et ne rend son texte qu'à la fin.
// Rien n'est corrigé avant. Ensuite : une seule correction (aucune en Hardcore), puis le texte complet, à écouter et à relire dans le Carnet.
// Textes : data/pe.json { g : genre, t : titre, c : consigne (par camp), ck : consigne en khmer, p : paragraphes de [khmer, français], x : leurres, n : pourquoi ce mot } ; [[mot]] = un trou.
// c.pe = { 'a1-03' : { st : étoiles, n : textes rendus, d : brouillon { p : mots posés, s : 1 en correction, m : fautes de la première copie } } } ; « n: » devant l'unité en Nouvelle Partie+.
import { D, saveLocal, modeOf, fac, unitQuestsDone, eliteDone } from './game.js';
import { $, $$, esc, speak, voiceEnd, hasAudio, shuffle, sfx, stopSeq, translit } from './core.js';
import { kmHTML } from './ex.js';
import { icon } from './icons.js';
import { setScene } from './audio.js';
import { zoneArt } from './bgart.js';
import { canonBtn } from './canon.js';
import { memAnswer, memKey } from './mem.js';
import { agree } from './ng.js';
import { frame, shut } from './craft.js';

const cut = s => s.split(/\[\[(.*?)\]\]/), plain = s => s.replace(/\[\[(.*?)\]\]/g, '$1');
export const peKey = u => (u.ng && !u.sea ? 'n:' : '') + u.id;
export const peOf = u => D.pe?.[peKey(u)] || null;
export const peSt = (c, u) => c.pe?.[peKey(u)]?.st || 0;
export const peTitle = (c, u) => { const E = peOf(u); return modeOf(c) === 'hard' && E.tk || E.t; };   // en Hardcore, le titre aussi est en khmer
export const peDraft = (c, u) => !!c.pe?.[peKey(u)]?.d;
export const peWords = u => peOf(u).p.flat().flatMap(l => cut(l[0]).filter((_, i) => i % 2));
// Ouverte quand les quêtes sont faites ; à l'acte 2, après la lettre, puisqu'on y répond
export const peOpen = (c, u) => !!peOf(u) && (u.letter ? eliteDone(c, u) : unitQuestsDone(c, u));
export const peStars = (ok, n) => ok / n >= .9 ? 3 : ok / n >= .7 ? 2 : 1;
const kmS = p => p ? `<span class="km">${esc(p)}</span>` : '';
// un trou garde avec lui son guillemet ouvrant et sa ponctuation : ils ne passent jamais seuls à la ligne
const PRE = /«$/, SUF = /^[។!?៖»]+/;
const glue = (parts, hole) => parts.map((p, j) => j % 2 ? `<span class="pedn">${PRE.test(parts[j - 1]) ? kmS('«') : ''}${hole()}${kmS((SUF.exec(parts[j + 1]) || [''])[0])}</span>` : kmS((j ? p.replace(SUF, '') : p).replace(j + 1 < parts.length ? PRE : /$^/, ''))).join('');
const who = c => [c.ng?.rival?.sex || c.sex, c.sex], frOf = (c, t) => agree(t, ...who(c));
const quill = (s = 22, col = '#8fd9b2') => icon('w_quill_scroll', { frame: false, size: s, color: col }), spk = (s = 18) => icon('speaker', { frame: false, size: s });
export const PE_COL = '#8fd9b2';

// Renvoie { st, ok, n, miss } quand le texte est rendu, ou null si on le laisse (le brouillon est gardé). read : seulement relire.
export function peView(c, u, { read = false } = {}) {
  const E = peOf(u), hard = modeOf(c) === 'hard', tr = !!c.opts.translit && !hard, ctx = { translit: tr }, S = E.p.flat(), W = peWords(u), sex = c.sex, key = peKey(u), own = (c.pe ||= {})[key] ||= { st: 0, n: 0 };
  const bank = shuffle([...W, ...E.x]).map((w, i) => ({ w, i })), put = W.map(() => null), lock = W.map(() => read), miss = new Map(), frOn = new Set();
  let stage = read ? 3 : 0, fr = false, sel = 0, done = false, reading = false, run = 0, res, out = null;   // 0 : écrire, 1 : la copie corrigée, 2 : corriger, 3 : le texte complet
  const P = new Promise(ok => { res = ok; }), ok1 = () => W.length - miss.size;
  const take = (w, k) => { const b = bank.find(b => b.w === w && !put.includes(b.i)); if (b) put[k] = b.i; };
  if (!read && own.d) { (own.d.m || []).forEach(([k, w]) => miss.set(k, w)); if (own.d.s) { stage = 2; W.forEach((w, k) => { if (!miss.has(k)) { take(w, k); lock[k] = true; } }); } own.d.p.forEach((w, k) => { if (w && !lock[k]) take(w, k); }); }
  setScene('study'); const el = document.createElement('div'); el.className = 'rv ltr ped'; el.setAttribute('role', 'dialog'); document.body.append(el); document.body.classList.add('in-run', 'in-rv'); document.documentElement.style.overflow = 'hidden';
  el.innerHTML = `<div class="rvbg">${zoneArt(fac(c, u.zone))}</div><div class="ltshade"></div>
    <div class="lttop"><span class="ltwho">${quill(30)}<b data-trtxt>${esc(u.title)}</b></span><button class="rvskip st" data-quit>${read ? 'Fermer' : 'Plus tard'}</button></div>
    <div class="ltscroll"><div class="ltpaper pedp"></div></div><div class="ltfoot pedf"></div>`;
  const $e = s => $(s, el), $a = s => $$(s, el), mo = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const close = v => { if (done) return; done = true; run++; stopSeq(); el.classList.add('out'); setTimeout(() => { el.remove(); document.body.classList.remove('in-run', 'in-rv'); document.documentElement.style.overflow = ''; res(v); }, 300); };
  const keep = () => { if (stage === 0 || stage === 2) { own.d = { p: put.map((i, k) => i == null || lock[k] ? null : bank[i].w), ...(stage ? { s: 1, m: [...miss] } : {}) }; saveLocal(); } };
  const hole = k => {
    const w = lock[k] ? W[k] : put[k] != null ? bank[put[k]].w : '', bad = stage === 1 && !lock[k], k1 = lock[k] ? miss.has(k) && !read ? 'ok fix' : 'ok' : bad ? 'bad' : `${w ? 'in' : ''} ${sel === k ? 'on' : ''}`;
    return `<button class="lth ${k1}" data-h="${k}" ${lock[k] || stage === 1 ? 'disabled data-notr' : ''} aria-label="${w ? '' : 'Mot à choisir'}">${w ? `<span class="km">${esc(w)}</span>` : '<i></i>'}</button>`;
  };
  function paper() {
    let k = 0, i = 0; const wide = tr || fr;
    const line = ([kmt, frt]) => {
      const n = i++, parts = cut(kmt), k0 = k, body = glue(parts, () => hole(k++)), show = !hard && (fr || frOn.has(n)); let h = k0;
      const t = tr ? parts.map((p, j) => j % 2 ? (lock[h++] ? translit(p) : ' ___ ') : translit(p)).join(' ').replace(/\s+/g, ' ').replace(/ ([.:!?»])/g, '$1').trim() : '', f = show ? esc(frOf(c, frt)).replace(/\[\[(.*?)\]\]/g, (_, x) => parts.length > 1 && !lock[k0] ? '<u class="pedq">…</u>' : `<b>${x}</b>`) : '';
      return `<span class="ltl peds" data-s="${n}">${body}${t ? `<span class="tr">${esc(t)}</span>` : ''}${f ? `<span class="ltfr" data-trtxt>${f}</span>` : ''}</span>`;
    };
    const L = [...miss].filter(([j]) => lock[j]), lex = new Map(u.lexicon.map(([a, b]) => [a, b]));
    $e('.ltpaper').innerHTML = `<div class="ltnum pedg"><span data-ui>${hard ? 'Production écrite' : esc(E.g)}</span>${canonBtn('pe', '', '', { kinds: 'o' })}</div><h3 class="pedt" data-trtxt>${esc(peTitle(c, u))}</h3>
      ${stage < 3 ? `<p class="pedc" data-trtxt>${hard && E.ck ? `<span class="km">${esc(E.ck)}</span>` : esc(frOf(c, fac(c, E.c)))}</p>${hard ? '' : '<p class="pedh">Touche une phrase pour la voir en français.</p>'}` : ''}
      ${E.p.map(p => `<div class="pedl ${wide ? 'wide' : ''}">${p.map(line).join('')}</div>`).join('')}
      ${stage === 3 && !read && L.length ? `<div class="pedr"><b class="pedrt" data-ui>À retenir</b>${L.map(([j, w]) => `<div class="pedx"><span><s class="km">${esc(w)}</s> → <b class="km">${esc(W[j])}</b>${lex.get(W[j]) && !hard ? ` <em>${esc(lex.get(W[j]))}</em>` : ''}</span>${E.n?.[W[j]] && !hard ? `<small>${esc(E.n[W[j]])}</small>` : ''}</div>`).join('')}</div>` : ''}`;
    $a('[data-h]').forEach(b => b.onclick = e => { e.stopPropagation(); const j = +b.dataset.h; if (put[j] != null) { put[j] = null; sfx('tap'); } sel = j; keep(); draw(); });
    $a('.peds').forEach(b => b.onclick = () => { if (reading) return; const n = +b.dataset.s; if (stage === 3) say(n); if (hard) return; frOn.has(n) ? frOn.delete(n) : frOn.add(n); draw(); });
  }
  const say = n => { const t = plain(S[n][0]); return hasAudio(t, sex) && speak(t, { voice: sex }); };
  const free = (from = 0) => { for (let j = 0; j < W.length; j++) { const k = (from + j) % W.length; if (!lock[k] && put[k] == null) return k; } return -1; };
  function foot() {
    const left = W.filter((_, k) => !lock[k] && put[k] == null).length, fb = hard ? '' : `<button class="btn ghost ${fr ? 'on' : ''}" data-fr aria-pressed="${fr}">Français</button>`, L = [...miss.keys()].filter(k => !lock[k]);
    if (stage === 3) $e('.ltfoot').innerHTML = `${read ? '' : `<p class="lthint small" data-ui>${miss.size ? 'Voici ton texte, corrigé.' : 'Pas une faute !'}</p>`}<div class="rvgo">${read ? `<button class="btn ghost" data-again>Réécrire</button>` : fb}<button class="btn ghost ${reading ? 'on' : ''}" data-play aria-label="${reading ? 'Arrêter' : 'Écouter'}">${spk(20)}</button><button class="btn grow" data-end>${read ? 'Fermer' : 'Continuer'}</button></div>`;
    else if (stage === 1) $e('.ltfoot').innerHTML = `<div class="pedv"><b>${W.length - L.length} / ${W.length}</b><span class="vyst">${'★'.repeat(peStars(ok1(), W.length))}<i>${'★'.repeat(3 - peStars(ok1(), W.length))}</i></span></div><p class="lthint small" data-ui>${L.length > 1 ? `${L.length} mots ne vont pas à leur place.` : 'Un mot ne va pas à sa place.'}</p><div class="rvgo"><button class="btn grow" data-fix>${hard ? 'Voir la correction' : 'Corriger'}</button></div>`;
    else $e('.ltfoot').innerHTML = `<p class="lthint small" data-ui>${left > 1 ? `Il reste ${left} mots à placer.` : left ? 'Il reste un mot à placer.' : stage ? 'Relis-toi : c\'est ta dernière correction.' : 'Tout est placé. Relis-toi, puis rends ton texte.'}</p><div class="ltbank pedb ${left ? '' : 'hidden'}">${bank.filter(b => !put.includes(b.i)).map(b => `<button class="opt ltw" data-w="${b.i}">${kmHTML(b.w, ctx)}</button>`).join('')}</div><div class="rvgo">${fb}<button class="btn grow" data-give ${left ? 'disabled' : ''}>Rendre<span class="pedw"> mon texte</span></button></div>`;
    $a('[data-w]').forEach(b => b.onclick = () => { const k = !lock[sel] && put[sel] == null ? sel : free(); if (k < 0) return; const i = +b.dataset.w; put[k] = i; speak(bank[i].w, { voice: sex }); const nx = free(k + 1); sel = nx < 0 ? k : nx; keep(); draw(); $e(`[data-h="${sel}"]`)?.scrollIntoView({ block: 'center', behavior: mo }); });
    $e('[data-fr]')?.addEventListener('click', () => { fr = !fr; frOn.clear(); draw(); }); $e('[data-give]')?.addEventListener('click', give); $e('[data-fix]')?.addEventListener('click', fix);
    $e('[data-end]')?.addEventListener('click', () => close(read ? null : out)); $e('[data-play]')?.addEventListener('click', () => reading ? stop() : play()); $e('[data-again]')?.addEventListener('click', () => close('again'));
  }
  const draw = () => { const y = $e('.ltscroll').scrollTop, x = $e('.ltbank')?.scrollTop || 0; paper(); foot(); $e('.ltscroll').scrollTop = y; if ($e('.ltbank')) $e('.ltbank').scrollTop = x; };
  function give() {
    const first = stage === 0; W.forEach((w, k) => { if (lock[k]) return; const good = bank[put[k]].w === w; if (good) lock[k] = true; else if (first) miss.set(k, bank[put[k]].w); if (first) memAnswer(c, memKey(w), good); });
    if (first) out = { st: peStars(ok1(), W.length), ok: ok1(), n: W.length };
    if (lock.every(Boolean)) return end();
    if (!first) { W.forEach((_, k) => { lock[k] = true; }); return end(1); }
    stage = 1; own.d = { p: W.map(() => null), s: 1, m: [...miss] }; saveLocal(); draw(); sfx('ko'); navigator.vibrate?.(60); $e('.lth.bad')?.scrollIntoView({ block: 'center', behavior: mo });
  }
  function fix() { if (hard) { W.forEach((_, k) => { lock[k] = true; }); return end(1); } W.forEach((_, k) => { if (!lock[k]) put[k] = null; }); stage = 2; sel = free(); keep(); draw(); $e(`[data-h="${sel}"]`)?.scrollIntoView({ block: 'center', behavior: mo }); }
  function end(quiet) { out ||= { st: peStars(ok1(), W.length), ok: ok1(), n: W.length }; delete own.d; stage = 3; saveLocal(); sfx(quiet ? 'tap' : 'epic'); el.classList.add('whole'); draw(); $e('.ltscroll').scrollTo({ top: 0, behavior: mo }); }
  function stop() { run++; reading = false; stopSeq(); $a('.peds').forEach(x => x.classList.remove('now')); foot(); }
  async function play() {
    const id = ++run; reading = true; foot();
    for (let i = 0; i < S.length; i++) {
      if (done || id !== run) return; const row = $a('.peds')[i]; $a('.peds').forEach(x => x.classList.toggle('now', x === row)); row.scrollIntoView({ block: 'center', behavior: mo });
      await voiceEnd(say(i) ? 500 : 900); await new Promise(ok => setTimeout(ok, 240));
    }
    if (!done && id === run) stop();
  }
  $e('[data-quit]').onclick = () => close(stage === 3 && !read ? out : null);
  sel = Math.max(0, free()); draw();
  window.__azkPE = { words: W, bank, set: L => { W.forEach((w, k) => { if (!lock[k]) put[k] = null; }); [false, true].forEach(z => W.forEach((w, k) => { if (!lock[k] && L.includes(k) === z) put[k] = bank.find(b => !put.includes(b.i) && (z ? b.w !== w : b.w === w)).i; })); keep(); draw(); }, click: s => $e(s)?.click(), stage: () => stage };   // tests automatiques
  return P;
}

/* ---------- Le Carnet : tous les textes, à écrire ou à relire ---------- */
export const peUnits = c => [...D.units, ...(c.ng ? D.sea || [] : [])].filter(u => peOf(u) && (peOpen(c, u) || peSt(c, u)));
export const peCount = c => { const L = peUnits(c); return [L.filter(u => peSt(c, u)).length, L.length]; };
export const peAll = () => [...D.units, ...(D.base?.units === D.units ? [] : D.sea || [])].filter(peOf).length;
export function peBook(c, open, back) {
  const L = peUnits(c).reverse(), [n, t] = peCount(c), quit = () => { shut(); back(); };
  frame({ b: '#4f9f7f' }, 'Le Carnet', `<p class="crask"><span data-ui>${n < t ? `${n} texte${n > 1 ? 's' : ''} sur ${t}. Chaque unité dont les quêtes sont finies t'en ouvre un.` : 'Tous tes textes sont écrits. Relis-les, écoute-les, ou réécris-les pour de meilleures étoiles.'}</span></p>
    <div class="pedbk">${L.map(u => { const st = peSt(c, u); return `<button class="crybar" data-pe="${u.id}">${quill(32, st ? '#e8d3a0' : PE_COL)}<span class="grow"><b data-trtxt>${esc(peTitle(c, u))}</b><span class="small muted">${esc(u.code)} · ${esc(peOf(u).g)}${peDraft(c, u) ? ' · brouillon' : ''}</span></span>${st ? `<span class="vyst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span>` : '<em class="bnew">!</em>'}</button>`; }).join('') || '<p class="small muted center">Termine les quêtes d\'une unité pour écrire ta première page.</p>'}</div>`, quit);
  $$('[data-pe]').forEach(b => b.onclick = () => { shut(); open(D.unitById[b.dataset.pe] || D.sea.find(u => u.id === b.dataset.pe)); });
}
