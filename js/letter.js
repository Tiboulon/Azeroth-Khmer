// Les lettres du Rival (Nouvelle Partie+, acte 2) : des mots se sont effacés, on les lui rend, puis il lit la lettre à voix haute.
// Textes : data/ng/a2-XX.json, champ letter { lines, fr, decoys } ; [[mot]] = un mot effacé.
import { D, saveLocal } from './game.js';
import { $, $$, esc, speak, voiceEnd, hasAudio, shuffle, sfx, stopSeq, translit } from './core.js';
import { kmHTML } from './ex.js';
import { icon } from './icons.js';
import { setScene } from './audio.js';
import { rvArt } from './rvart.js';
import { rFace } from './rival.js';
import { canonBtn } from './canon.js';
import { memAnswer, memKey } from './mem.js';

const RE = /\[\[(.*?)\]\]/, cut = s => s.split(/\[\[(.*?)\]\]/), plain = s => s.replace(/\[\[(.*?)\]\]/g, '$1');
export const letterWords = u => u.letter.lines.flatMap(l => cut(l).filter((_, i) => i % 2));
const ART = ['port', 'room', 'room', 'room', 'desert', 'street', 'room', 'street', 'street', 'desert', 'arena', 'desert'];

// read : seulement relire (déjà complétée). Renvoie { errs } une fois la lettre finie, ou null si on la quitte.
export function letterView(c, u, { read = false } = {}) {
  const r = c.ng.rival, mode = c.ng.mode, hard = mode === 'hard', tr = !!c.opts.translit && !hard, ctx = { translit: tr }, L = u.letter, W = letterWords(u), n = +u.id.slice(-2);
  const put = W.map(() => null), lock = W.map(() => read), bank = shuffle([...W, ...L.decoys]).map((w, i) => ({ w, i })), missed = new Set();
  let fr = mode === 'classic', errs = 0, sel = 0, done = false, reading = false, res;
  const P = new Promise(ok => { res = ok; });
  setScene('raidlore'); const el = document.createElement('div'); el.className = 'rv ltr'; el.setAttribute('role', 'dialog'); document.body.append(el); document.body.classList.add('in-run', 'in-rv'); document.documentElement.style.overflow = 'hidden';
  el.innerHTML = `<div class="rvbg"><svg class="rvart" viewBox="0 -60 400 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${rvArt(ART[n - 1] || 'room', 'l')}</svg></div><div class="ltshade"></div>
    <div class="lttop"><span class="ltwho">${rFace(r, 34)}<b data-trtxt>${esc(u.title)}</b></span><button class="rvskip st" data-quit>${read ? 'Fermer' : 'Plus tard'}</button></div>
    <div class="ltscroll"><div class="ltpaper"></div></div><div class="ltfoot"></div>`;
  const $e = s => $(s, el), $a = s => $$(s, el);
  const close = v => { if (done) return; done = true; stopSeq(); el.classList.add('out'); setTimeout(() => { el.remove(); document.body.classList.remove('in-run', 'in-rv'); document.documentElement.style.overflow = ''; res(v); }, 300); };
  const hole = k => { const p = put[k], w = lock[k] ? W[k] : p != null ? bank[p].w : ''; return `<button class="lth ${lock[k] ? 'ok' : w ? 'in' : ''} ${!lock[k] && sel === k ? 'on' : ''}" data-h="${k}" ${lock[k] ? 'disabled data-notr' : ''} aria-label="${w ? '' : 'Mot effacé'}">${w ? `<span class="km">${esc(w)}</span>` : '<i></i>'}</button>`; };
  function paper() {
    let k = 0;
    $e('.ltpaper').innerHTML = `<div class="ltnum">${hard ? `សំបុត្រទី ${String(n).replace(/\d/g, d => '០១២៣៤៥៦៧៨៩'[d])}` : `Lettre ${n} sur 12`}${canonBtn('rival', '', '', { kinds: 'o' })}</div>` + L.lines.map((l, i) => {
      const parts = cut(l), k0 = k, km = parts.map((p, j) => j % 2 ? hole(k++) : `<span class="km">${esc(p)}</span>`).join(''), full = parts.every((p, j) => j % 2 === 0 || lock[k0 + (j >> 1)]);
      let h = k0; const t = tr ? parts.map((p, j) => j % 2 ? (lock[h++] ? translit(p) : ' ___ ') : translit(p)).join(' ').replace(/\s+/g, ' ').trim() : '';
      return `<div class="ltl" data-l="${i}"><div class="ltk">${km}${full && read && hasAudio(plain(l), r.sex) ? `<button class="say sm" data-say="${i}" aria-label="Écouter">${icon('speaker', { frame: false, size: 18 })}</button>` : ''}</div>${t ? `<div class="tr">${esc(t)}</div>` : ''}${fr && !hard ? `<p class="ltfr" data-trtxt>${esc(L.fr[i]).replace(/\[\[(.*?)\]\]/g, '<b>$1</b>')}</p>` : ''}</div>`;
    }).join('') + `<div class="ltsig">${rFace(r, 44)}</div>`;
    $a('[data-h]').forEach(b => b.onclick = () => { const k = +b.dataset.h; if (put[k] != null) { put[k] = null; sfx('tap'); } sel = k; draw(); });
    $a('[data-say]').forEach(b => b.onclick = () => speak(plain(L.lines[+b.dataset.say]), { voice: r.sex }));
  }
  const free = () => W.findIndex((_, k) => !lock[k] && put[k] == null);
  function foot() {
    const left = lock.filter(x => !x).length, all = left && free() < 0, fb = mode === 'assist' ? `<button class="btn ghost small" data-fr>${fr ? 'Cacher' : 'Voir'} le français</button>` : '';
    $e('.ltfoot').innerHTML = left ? `<p class="lthint small" data-ui>${left > 1 ? `Il manque ${left} mots : touche les siens.` : 'Il manque un mot : touche le sien.'}</p><div class="ltbank">${bank.map(b => `<button class="opt ltw ${put.includes(b.i) || b.ok ? 'used' : ''}" data-w="${b.i}" ${put.includes(b.i) || b.ok ? 'disabled' : ''}>${kmHTML(b.w, ctx)}</button>`).join('')}</div><div class="rvgo">${fb}<button class="btn grow" data-give ${all ? '' : 'disabled'}>Lui rendre ${left > 1 ? 'ses mots' : 'ce mot'}</button></div>`
      : `<div class="rvgo">${fb}<button class="btn ghost" data-play>${icon('speaker', { frame: false, size: 18 })} ${reading ? 'Arrêter' : 'Écouter'}</button><button class="btn grow" data-end>${read ? 'Fermer' : 'Continuer'}</button></div>`;
    $a('[data-w]').forEach(b => b.onclick = () => { let k = !lock[sel] && put[sel] == null ? sel : free(); if (k < 0) return; const i = +b.dataset.w; put[k] = i; speak(bank[i].w, { voice: r.sex }); sel = free(); draw(); $e(`[data-h="${k}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    $e('[data-fr]')?.addEventListener('click', () => { fr = !fr; draw(); });
    $e('[data-give]')?.addEventListener('click', give); $e('[data-end]')?.addEventListener('click', () => close({ errs, words: W })); $e('[data-play]')?.addEventListener('click', () => reading ? stop() : play());
  }
  const draw = () => { const y = $e('.ltscroll').scrollTop; paper(); foot(); $e('.ltscroll').scrollTop = y; };
  function give() {
    let bad = 0;
    W.forEach((w, k) => { if (lock[k]) return; const b = bank[put[k]]; if (b.w === w) { lock[k] = true; b.ok = 1; if (!missed.has(k)) memAnswer(c, memKey(w), true); } else { bad++; if (!missed.has(k)) memAnswer(c, memKey(w), false); missed.add(k); } });
    errs += bad; const wrong = W.map((_, k) => !lock[k]); draw(); $a('.lth').forEach(b => { if (wrong[+b.dataset.h]) b.classList.add('bad'); });
    if (bad) { sfx('ko'); navigator.vibrate?.(60); return setTimeout(() => { put.forEach((_, k) => { if (!lock[k]) put[k] = null; }); sel = free(); draw(); }, 900); }
    // les mots reviennent : l'encre se rallume, puis il lit sa lettre
    sfx('epic'); el.classList.add('whole'); saveLocal(); setTimeout(() => { if (!done) play(); }, 900);
  }
  let run = 0;
  function stop() { run++; reading = false; stopSeq(); $a('.ltl').forEach(x => x.classList.remove('now')); foot(); }
  async function play() {
    const id = ++run; reading = true; foot();
    for (let i = 0; i < L.lines.length; i++) {
      if (done || id !== run) return; const row = $a('.ltl')[i]; $a('.ltl').forEach(x => x.classList.toggle('now', x === row)); row.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const t = plain(L.lines[i]), v = hasAudio(t, r.sex) && speak(t, { voice: r.sex }); await voiceEnd(v ? 500 : 900); await new Promise(ok => setTimeout(ok, 260));
    }
    if (!done && id === run) stop();
  }
  $e('[data-quit]').onclick = () => close(null);
  sel = free(); draw(); if (read) setTimeout(() => { if (!done) play(); }, 500);
  window.__azkLetter = { words: W, bank, give: () => { W.forEach((w, k) => { if (!lock[k]) put[k] = bank.find(b => b.w === w && !b.ok).i; }); draw(); $e('[data-give]')?.click(); }, end: () => $e('[data-end]')?.click() };   // tests automatiques
  return P;
}
