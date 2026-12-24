// La Mine aux erreurs : la révision. Les kobolds ont volé les questions ratées ; chacune brûle au bout d'une bougie.
// On descend étage par étage : une bonne réponse reprend la bougie (l'erreur est soignée), une mauvaise souffle une des siennes.
// À chaque palier, on remonte avec le butin ou on descend plus bas, où il vaut plus. Données : data/wow/mine.json (D.mine).
// État : c.mine = { n: bougies reprises, deep: étage le plus profond, day: { d, n }, pk: paliers du Lustre reçus }.
import { $, $$, esc, shuffle, modal, sfx, speak, sayWord, translit, voiceEnd, hasAudio, isKm } from './core.js';
import { D, saveLocal, levelOf, modeOf, money, copperMult, giveMats, talentFx, mission } from './game.js';
import { icon } from './icons.js';
import { renderItem, kmHTML, sayOf, answerText } from './ex.js';
import { frame, shut } from './craft.js';
import { memWeak, memAnswer, memTouch, memWord } from './mem.js';

let UI = {};
export const setMineUI = o => { UI = o; };
const bare = (n, color, size = 24) => icon(n, { frame: false, size, color });
const pick = a => a[Math.random() * a.length | 0], wait = ms => new Promise(r => setTimeout(r, ms));
const today = () => new Date().toDateString(), hard = c => modeOf(c) === 'hard', trl = c => !!c.opts?.translit && !hard(c);
const floorOf = n => D.mine.floors[Math.min(n, D.mine.floors.length) - 1];
const multOf = n => D.mine.mult[Math.min(n, D.mine.mult.length) - 1];
const mineOf = c => c.mine = c.mine || { n: 0, deep: 0, day: null, pk: 0 };
const has = (c, k) => D.mine.miles.slice(0, mineOf(c).pk).some(m => m[k]);
const RICH = 3;   // descentes du jour avec tout le butin ; ensuite, le filon est maigre
export const mineTitles = c => D.mine ? D.mine.miles.slice(0, c.mine?.pk || 0).filter(m => m.title).map(m => m.title) : [];

/* ---------- Dessins ---------- */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const flame = (x, y, k = 1, cls = '') => `<g class="mfl ${cls}" transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-6 -5 -5 -12 0 -20C5 -12 6 -5 0 0Z" fill="#ff9a2a"/><path d="M0 -1C-3 -4 -3 -8 0 -13C3 -8 3 -4 0 -1Z" fill="#fff2b0"/></g>`;
const candle = on => `<svg class="mcan ${on ? '' : 'off'}" viewBox="0 0 24 40" width="20" height="34" aria-hidden="true"><path d="M7 18h10v18q-5 3 -10 0Z" fill="${on ? '#f3e6c4' : '#6b6152'}"/><path d="M7 20q-2 6 0 8v-8Zm10 0q2 4 0 6Z" fill="${on ? '#fff8e4' : '#7a6f5e'}"/><path d="M12 18v-4" stroke="#2a1c10" stroke-width="1.6"/>${on ? flame(12, 15, .72) : '<path class="msm" d="M12 12q-3 -3 0 -6t0 -6" stroke="#b9ad9a" stroke-width="1.3" fill="none"/>'}</svg>`;
// Le kobold : une silhouette de mineur aux yeux brillants, une bougie sur la tête et un sac plein de bougies volées
const kobold = (col = '#ffd24a', boss = false) => `<svg class="mkob ${boss ? 'boss' : ''}" viewBox="-70 -86 140 150" aria-hidden="true"><defs><radialGradient id="kg" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#7a5232"/><stop offset=".5" stop-color="#3a2516"/><stop offset="1" stop-color="#160d07"/></radialGradient></defs>
  <path d="M30 52C64 50 66 10 46 2C34 -4 24 8 26 30Z" fill="#4a3a26"/><path d="M36 6l10 -12m2 10l4 -13" stroke="#f3e6c4" stroke-width="5" stroke-linecap="round"/>
  <path d="M-36 60C-46 22 -34 -2 -16 -10C-26 -22 -18 -38 0 -38C18 -38 26 -22 16 -10C34 -2 46 22 36 60Z" fill="url(#kg)"/><path d="M-15 -28l-21 -13l7 22ZM15 -28l21 -13l-7 22Z" fill="#3a2516"/>
  <ellipse cx="0" cy="-13" rx="9" ry="6.5" fill="#8a6444"/><ellipse cx="0" cy="-16" rx="3.4" ry="2.4" fill="#1a0f08"/>${boss ? '<path d="M-7 -8q7 7 14 0" stroke="#1a0f08" stroke-width="2" fill="none"/><rect x="1" y="-6.5" width="4.4" height="6" rx="1" fill="#ffd24a"/>' : ''}
  <g class="meye"><circle cx="-8" cy="-23" r="4.2" fill="${col}"/><circle cx="8" cy="-23" r="4.2" fill="${col}"/><circle cx="-7.4" cy="-23" r="1.6" fill="#1a0f08"/><circle cx="8.6" cy="-23" r="1.6" fill="#1a0f08"/></g>
  ${(boss ? [[-13, -36], [0, -40], [13, -36]] : [[0, -40]]).map(([x, y]) => `<rect x="${x - 4}" y="${y - 14}" width="8" height="16" rx="1.5" fill="#f3e6c4"/>${flame(x, y - 13, .95)}`).join('')}
  <path d="M-34 34L-58 -8" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/><path d="M-72 2Q-60 -20 -38 -16Q-56 -10 -72 2Z" fill="#aab2ba"/></svg>`;
const DECO = {
  wood: r => '', ore: (r, F) => Array.from({ length: 9 }, () => `<path d="M${(r() * 400) | 0} ${(40 + r() * 80) | 0}l${6 + r() * 6} -5l7 6l-3 8l-9 2Z" fill="${F.c}" opacity=".8"/>`).join(''),
  gold: (r, F) => `<path d="M-10 170Q60 128 130 150T280 142T420 170Z" fill="#8a5f14"/>${Array.from({ length: 34 }, () => `<circle cx="${(r() * 400) | 0}" cy="${(146 + r() * 22) | 0}" r="3.6" fill="${F.c}" opacity="${(.55 + r() * .45).toFixed(2)}"/>`).join('')}`,
  gem: (r, F) => Array.from({ length: 8 }, (_, i) => { const x = 14 + i * 52 + r() * 16, h = 22 + r() * 34; return `<path d="M${x} 170l-9 ${-h * .7}l9 ${-h * .3}l9 ${h * .3}l-2 ${h * .7}Z" fill="${F.c}" opacity=".75"/><path d="M${x} 170l0 ${-h}l9 ${h * .3}l-2 ${h * .7}Z" fill="#fff" opacity=".25"/>`; }).join(''),
  lake: (r, F) => `<path d="M-10 142Q100 132 200 142T420 140V180H-10Z" fill="${F.c}" opacity=".35"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${20 + i * 56} ${150 + (i % 3) * 7}h${20 + r() * 22}" stroke="#dfe8ff" stroke-width="1.6" opacity=".45"/>`).join('')}`,
  fire: (r, F) => `<path d="M-10 156Q60 142 140 154T300 150T420 156V180H-10Z" fill="${F.c}"/><path d="M-10 164Q90 154 190 162T420 164V180H-10Z" fill="#ffd24a" opacity=".8"/>${Array.from({ length: 14 }, () => `<circle class="mspk" style="--d:${(r() * 3).toFixed(1)}s" cx="${(r() * 400) | 0}" cy="150" r="1.8" fill="#ffd9a0"/>`).join('')}` };
export function caveArt(F, seed = 1, cls = '') {
  const r = rng(seed * 7919 + 13), jag = (y, a, n, up) => { let d = `M-10 ${up ? -10 : 180}`; for (let i = 0; i <= n; i++) d += `L${-10 + i * 420 / n} ${(y + (r() - .5) * a * (i % 2 ? 2 : 1)).toFixed(0)}`; return d + `L410 ${up ? -10 : 180}Z`; };
  const post = x => `<path d="M${x} 176V38h13V176Z" fill="#5a3c20"/><path d="M${x + 9} 176V38h4V176Z" fill="#3a2614"/>`;
  return `<svg class="mcave ${cls}" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="mg${seed}" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="${F.c}"/><stop offset=".45" stop-color="${F.c2}"/><stop offset="1" stop-color="#090604"/></radialGradient></defs><rect width="400" height="170" fill="url(#mg${seed})"/>
    <path d="${jag(66, 34, 13, true)}" fill="${F.c2}"/><path d="${jag(134, 14, 11, false)}" fill="${F.c2}"/><path d="${jag(40, 34, 10, true)}" fill="#120b06"/><path d="${jag(154, 12, 9, false)}" fill="#120b06"/>${DECO[F.deco](r, F)}
    ${post(26)}${post(362)}<path d="M8 34h384v14H8Z" fill="#6b4726"/><path d="M8 43h384v5H8Z" fill="#3a2614"/><path d="M130 170L176 146M270 170L224 146" stroke="#8d8478" stroke-width="3"/><path d="M146 164h108M160 156h80M170 150h60" stroke="#5a3c20" stroke-width="4"/>
    <path d="M70 48v12" stroke="#8d8478" stroke-width="2"/><path d="M62 60h16v18q-8 5 -16 0Z" fill="#c08a3a"/>${flame(70, 76, .7)}</svg>`;
}
// Le Lustre : une bougie rallumée pour chaque douzième du palier en cours
function lustre(k) {
  const n = 12, pos = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + .26; return [150 + Math.cos(a) * 116, 92 + Math.sin(a) * 26, Math.sin(a)]; }).map((p, i) => [...p, i]).sort((a, b) => a[2] - b[2]);
  return `<svg class="mlus" viewBox="0 0 300 146" aria-hidden="true"><path d="M150 0V30M150 30L40 92M150 30L260 92M150 30L110 114M150 30L190 114" stroke="#a87c34" stroke-width="3" fill="none"/><ellipse cx="150" cy="92" rx="116" ry="26" fill="none" stroke="#c9973f" stroke-width="7"/><ellipse cx="150" cy="92" rx="116" ry="26" fill="none" stroke="#ffe09a" stroke-width="1.6"/><circle cx="150" cy="30" r="8" fill="#c9973f"/>
    ${pos.map(([x, y, , i]) => { const on = i < k; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M-6 2h12l-2 5h-8Z" fill="#c9973f"/><rect x="-3.6" y="-12" width="7.2" height="14" fill="${on ? '#fff2d2' : '#5d5344'}"/>${on ? flame(0, -11, .85) : ''}</g>`; }).join('')}</svg>`;
}
const lusK = c => { const m = mineOf(c), nx = D.mine.miles[m.pk], pv = m.pk ? D.mine.miles[m.pk - 1].n : 0; return nx ? Math.floor((m.n - pv) / (nx.n - pv) * 12) : 12; };

/* ---------- Entrée ---------- */
export function mineBanner(c, errs) {
  if (!D.mine) return '';
  const m = c.mine || { n: 0 }, tok = UI.token?.(c);
  return `<button class="wban mban" data-review style="--wc:#ffb84a">${caveArt(D.mine.floors[0], 3, 'bgart')}<span class="pshade"></span><span class="mpeek">${kobold()}</span><span class="grow"><b class="ut">La Mine aux erreurs</b><span class="small">${errs ? `Les kobolds t'ont volé <b>${errs} bougie${errs > 1 ? 's' : ''}</b>` : 'Plus rien à toi en bas… sauf leur or'}</span>${tok ? `<span class="small mtok">${bare('token', '#ffd24a', 15)} 3 étages remontés = +1 jeton</span>` : m.deep ? `<span class="small mtok">Record : étage ${m.deep}</span>` : ''}</span><i>›</i></button>`;
}
const G = { b: '#ffb84a' };
export function mineView(only) {
  const c = UI.enter(), m = mineOf(c), errs = Object.keys(c.errors).length, nx = D.mine.miles[m.pk], pv = m.pk ? D.mine.miles[m.pk - 1].n : 0, rich = m.day?.d === today() ? Math.max(0, RICH - m.day.n) : RICH;
  UI.scene('map');
  frame(G, 'La Mine aux erreurs', `<div class="mnart big">${caveArt(D.mine.floors[0], 5)}<div class="mnk">${kobold()}</div><div class="mbub">${line(c, D.mine.say.thief[0])}</div></div>
    <p class="center mnin">${errs ? `Chaque question que tu as ratée, un kobold l'a emportée au bout d'une bougie. <b>${errs}</b> brûle${errs > 1 ? 'nt' : ''} encore en bas.` : 'Tu as repris toutes tes bougies. En bas, il reste leur or, et des mots à entretenir.'}</p>
    <button class="btn block mgo" data-go>${bare('g_hole_ladder', '#ffe9c4', 24)} Descendre</button>
    <p class="small muted center">${rich ? `Filon riche : encore ${rich} descente${rich > 1 ? 's' : ''} aujourd'hui` : 'Filon maigre jusqu\'à demain : moins de butin, mais chaque erreur soignée compte'}</p>
    <div class="panel mlbox">${lustre(lusK(c))}<p class="center"><b>Le Lustre du Bastion</b><br><span class="small muted">${m.n} bougie${m.n > 1 ? 's' : ''} reprise${m.n > 1 ? 's' : ''}${m.deep ? ` · étage ${m.deep} atteint` : ''}</span></p>${nx ? `<div class="bar"><i style="width:${(m.n - pv) / (nx.n - pv) * 100}%"></i></div><p class="small center" style="margin:6px 0 0">À <b>${nx.n}</b> : ${esc(nx.txt)}</p>` : '<p class="small center">Toutes les bougies brillent.</p>'}</div>
    <details class="small mrules"><summary>Les règles de la mine</summary><ul class="how"><li>Une bonne réponse reprend la bougie : l'erreur est soignée.</li><li>Une erreur souffle une de tes bougies. Sans lumière, tu perds la moitié du butin, jamais les erreurs soignées.</li><li>À chaque palier : remonter, ou descendre plus bas, où le butin vaut plus.</li><li>Un étage sans erreur rallume une bougie.</li><li>Tous les trois étages, Dent-d'Or garde son trésor.</li></ul></details>`, () => { shut(); UI.home(); });
  $('.cro').classList.add('mine'); $('[data-go]').onclick = () => { sfx('creak'); descend(c, only); };
}
const line = (c, l) => `<span class="km">${esc(l.k)}</span>${trl(c) ? `<span class="tr">${esc(translit(l.k))}</span>` : ''}${hard(c) ? '' : `<small>${esc(l.fr.replace(/ ([!?])/g, '\u00a0$1'))}</small>`}`;

/* ---------- La descente ---------- */
const isFork = it => ['c', 'g', 'l', 'dlg', 'num'].includes(it.t) && it.opts?.length > 1 && it.opts.length <= 4 && !it.img && !it.big;
function supply(c, only) {
  const E = shuffle(UI.errItems(c)), first = x => (only && x.key.startsWith(only + '.') ? 0 : 1); if (only) E.sort((a, b) => first(a) - first(b));
  const W = [], seen = new Set(), rest = [];
  E.forEach(it => { const w = memWord(it); if (w && W.length < 60 && !seen.has(w.km) && w.km.length < 15 && w.fr.length < 26 && (W.length < 4 || Math.random() < .45)) { seen.add(w.km); W.push({ ...w, key: it.key }); } else rest.push(it); });
  const weak = memWeak(c).filter(w => !seen.has(w.km) && w.km.length < 15 && w.fr.length < 26);
  return { E: rest, W, weak, old: null };
}
function descend(c, only) {
  const m = mineOf(c), S = supply(c, only), max = 3 + (has(c, 'candle') ? 1 : 0), used = new Set();
  if (m.day?.d !== today()) m.day = { d: today(), n: 0 }; const rich = m.day.n < RICH; m.day.n++; saveLocal();
  const R = window.__azkMine = { floor: 1, can: max, max, pot: 0, healed: 0, ok: 0, ko: 0, mats: {}, err: 0, room: 0, rooms: [], done: 0, wind: has(c, 'relight') ? 1 : 0, rev: [], types: [], out: false };
  c._healed = 0; c._rev = []; const L = levelOf(c.xp).level;
  document.body.classList.add('in-run'); UI.scene('dungeon');
  /* ---- réserve de questions : les erreurs d'abord, puis d'anciennes questions ---- */
  const takeItem = ok => {
    let i = S.E.findIndex(x => !used.has(x.key) && ok(x)); let it = i >= 0 ? S.E.splice(i, 1)[0] : null;
    if (!it) { S.old = S.old || shuffle(UI.oldItems(c)); i = S.old.findIndex(x => !used.has(x.key) && ok(x)); it = i >= 0 ? S.old.splice(i, 1)[0] : null; }
    if (it) used.add(it.key); return it && UI.prep(it);
  };
  const takeWords = n => { const out = S.W.splice(0, n); while (out.length < n && S.weak.length) { const w = S.weak.shift(); if (!out.some(x => x.km === w.km || x.fr === w.fr)) out.push(w); } return out; };
  /* ---- comptes ---- */
  const right = (key, it) => {
    R.ok++; let v = Math.round((8 + L * .5) * (rich ? 1 : .4));
    if (key && c.errors[key]) {
      delete c.errors[key]; R.healed++; m.n++; R.rev.push(key); v *= 2;
      if (c.cls === 'warlock') c.shards = (c.shards || 0) + 1 + (talentFx(c).shardK || 0);
    }
    if (it && !it.key?.startsWith('script.')) memTouch(c, it, true);
    R.pot += v; saveLocal(); const f = D.mine.finds[Math.min(5, (Math.random() * 3 | 0) + (R.floor >> 1))]; pop(`<b class="km">${f.km}</b> ${esc(f.fr)}`, f.c); hud();
  };
  const wrong = (key, it) => { R.ko++; R.err++; if (key && !key.startsWith('script.')) c.errors[key] = 2; if (it) memTouch(c, it, false); saveLocal(); };
  const blow = () => {
    if (R.wind) { R.wind = 0; pop('Le paravent protège ta bougie', '#ffe09a'); return; }
    R.can = Math.max(0, R.can - 1); sfx('whoosh'); hud(); const b = $('.cro'); b?.classList.remove('mblow'); void b?.offsetWidth; b?.classList.add('mblow');
  };
  /* ---- écran d'une salle ---- */
  const hud = () => {
    const e = $('.mntop'); if (!e) return; const F = floorOf(R.floor);
    e.innerHTML = `<span class="mncan" aria-label="${R.can} bougie${R.can > 1 ? 's' : ''} sur ${R.max}">${Array.from({ length: R.max }, (_, i) => candle(i < R.can)).join('')}</span><span class="mndots">${R.rooms.map((_, i) => `<i class="${i < R.room ? 'ok' : i === R.room ? 'on' : ''}"></i>`).join('')}</span><span class="mnsack">${bare('g_gold_nuggets', '#ffd24a', 20)} ${money(R.pot)}</span>`;
    $('.cro')?.style.setProperty('--lit', [.25, .5, .75, 1][Math.min(3, R.can)]); $('.cro')?.style.setProperty('--c', F.c);
  };
  const pop = (h, col) => { const a = $('.mnart'); if (!a) return; const d = document.createElement('div'); d.className = 'mpop'; d.style.color = col; d.innerHTML = h; a.append(d); setTimeout(() => d.remove(), 1500); };
  const room = (who, say, title) => {
    const F = floorOf(R.floor);
    frame({ b: F.c }, `<span class="mfl2">Étage ${R.floor}</span> ${hard(c) ? `<span class="km">${F.km}</span>` : esc(F.fr)}`, `<div class="mntop"></div><div class="mnart">${caveArt(F, R.floor * 9 + R.room)}<div class="mdark"></div>${who ? `<div class="mnk in">${kobold(who === 'boss' ? '#ff6a4a' : '#ffd24a', who === 'boss')}</div>` : ''}${say ? `<div class="mbub">${line(c, say)}</div>` : ''}</div>${title ? `<p class="center mttl"><b>${title}</b></p>` : ''}<div id="ex"></div><div class="mnfoot"></div>`, quit);
    $('.cro').classList.add('mine'); $('.mfl2').parentElement.title = F.fr; hud(); if (say) setTimeout(() => speak(say.k, { voice: 'm' }), 200);
  };
  const quit = async () => { if (R.out) return; const k = await modal('<h2>Remonter maintenant ?</h2><p>Tu lâches la moitié du butin pour courir plus vite. Les erreurs soignées restent soignées.</p>', [{ t: 'Remonter', c: 'ghost' }, { t: 'Continuer' }]); if (k === 0) finish('quit'); };
  const next = (label = 'Continuer') => new Promise(ok => { const f = $('.mnfoot'); f.querySelector('[data-n]')?.remove(); f.insertAdjacentHTML('beforeend', `<button class="btn block" data-n>${label}</button>`); const b = $('[data-n]', f); b.onclick = ok; b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  // une question : le rendu habituel des exercices, dans la salle
  const ask = (it, fork) => new Promise(res => {
    const ex = $('#ex'); ex.className = fork ? 'mfork' : ''; window.__azkItem = it; let over = false;
    if (fork) { const n = Math.max(...it.opts.map(o => { const s = it.label?.[o] || o; return Math.max([...s].length * (isKm(s) ? .8 : 1), trl(c) && isKm(o) ? translit(o).length : 0); })); ex.classList.add(it.opts.length <= 3 && n <= 13 && !it.optSay ? 'arch' : 'low'); }
    const done = (ok, info = {}) => {
      if (over) return; over = true; R.types.push(it.t); if (info.silent) return res(true);
      const good = ok || !!info.skipped; sfx(good ? 'ok' : 'ko'); good ? right(info.skipped ? null : it.key, it) : wrong(it.key, it);
      const say = sayOf(it), v = { voice: it.t === 'dlg' ? it.hv || 'f' : it.v || 'f' }; if (say && it.t !== 'cv') speak(say, v);
      if (good) { $('.mfork .opt.ok')?.classList.add('go'); return res(true); }
      const a = answerText(it); if (a) $('.mnfoot').innerHTML = `<div class="mans">Réponse : ${kmHTML(a, UI.ctx(c), it)}${it.t === 'dlg' && it.fr && !hard(c) ? `<small>${esc(it.fr)}</small>` : ''}</div>`;
      res(false);
    };
    window.__azkAnswer = ok => done(ok, {});
    renderItem(ex, it, { ...UI.ctx(c), peek: () => [it], done, onMiss: () => sfx('hit') });
  });
  /* ---- les salles ---- */
  const ROOMS = {
    // Carrefour : choisir une galerie, c'est répondre
    async fork() {
      const it = takeItem(isFork); if (!it) return ROOMS.thief();
      room(null, null, it.t === 'l' ? 'Une voix monte d\'une galerie. Laquelle prends-tu ?' : 'Le chemin se sépare. Quelle galerie prends-tu ?');
      if (await ask(it, true)) { sfx('tap'); $('.cro').classList.add('mwalk'); return Promise.race([voiceEnd(850), wait(2600)]); }
      $('.mnart').classList.add('mfall'); sfx('bash'); blow(); return next(R.can ? 'Faire demi-tour' : 'Il fait noir…');
    },
    // Kobold voleur : il pose une question, n'importe laquelle
    async thief() {
      const it = takeItem(x => !isFork(x)) || takeItem(() => true); if (!it) return;
      room('thief', pick(D.mine.say.thief)); const ok = await ask(it), L2 = pick(ok ? D.mine.say.win : D.mine.say.lose), b = $('.mbub'), k = $('.mnk');
      if (b) b.innerHTML = line(c, L2); k?.classList.add(ok ? 'flee' : 'laugh'); if (ok) sfx('loot'); else blow();
      setTimeout(() => { if ($('.mnfoot [data-n]')) speak(L2.k, { voice: 'm' }); }, ok ? 1500 : 1900); $('.mnart').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return next(ok ? 'Reprendre la bougie' : R.can ? 'Avancer quand même' : 'Il fait noir…');
    },
    // Éboulement : trois étais à poser, vrai ou faux
    async rocks() {
      const W = takeWords(3), pool = [...W, ...S.weak, ...S.W]; if (W.length < 3 || pool.length < 6) return ROOMS.fork(); let bad = 0; const st = [];
      room(null, null, 'Le plafond craque ! Pose trois étais : vrai ou faux ?');
      for (let i = 0; i < 3; i++) {
        const w = W[i], t = Math.random() < .5, o = t ? w : pick(pool.filter(x => x.fr !== w.fr && x.km !== w.km && !same(x.fr, w.fr)).slice(0, 12)), ear = i === 2 && hasAudio(w.km);
        $('#ex').innerHTML = `<div class="mbeams">${[0, 1, 2].map(j => `<i class="${st[j] === undefined ? '' : st[j] ? 'ok' : 'ko'}"></i>`).join('')}</div><div class="mtf">${ear ? `<button class="say big" data-w>${bare('speaker', 'currentColor', 30)}</button>` : `<button class="mword" data-w>${wd(c, w.km)}</button>`}<span class="meq">=</span><b>${esc(o.fr)}</b></div><div class="mvf"><button class="btn" data-v="1">Vrai</button><button class="btn ghost" data-v="0">Faux</button></div><p class="crmsg"></p>`;
        window.__azkMineOk = t ? 1 : 0; sayWord(w.km); $('[data-w]').onclick = () => sayWord(w.km);
        const v = await new Promise(r => $$('[data-v]').forEach(b => b.onclick = () => r(+b.dataset.v))), ok = !!v === t; st.push(ok); $$('[data-v]').forEach(b => { b.disabled = true; });
        sfx(ok ? 'ok' : 'ko'); word(w, ok); if (!ok) bad++; $(`.mbeams i:nth-child(${i + 1})`).className = ok ? 'ok' : 'ko';
        $('.crmsg').innerHTML = ok ? '<span>L\'étai tient bon.</span>' : `<span>${wd(c, w.km)} = <b>${esc(w.fr)}</b></span>`; $('.crmsg').className = 'crmsg ' + (ok ? 'ok' : 'ko'); if (!ok) sayWord(w.km); await wait(ok ? 750 : 2100);
      }
      if (bad > 1) { $('.mnart').classList.add('mfall'); sfx('bash'); blow(); return next(R.can ? 'Se dégager' : 'Il fait noir…'); }
    },
    // Filon : frapper le mot demandé dans la roche
    async vein() {
      const W = takeWords(6); if (W.length < 6) return ROOMS.thief(); const Q = shuffle(W).slice(0, 3), grid = shuffle(W); let bad = 0;
      room(null, null, 'Un filon ! Frappe le bon mot dans la roche.');
      $('#ex').innerHTML = `<p class="center mask"></p><div class="mwall">${grid.map((w, i) => `<button data-i="${i}">${wd(c, w.km)}</button>`).join('')}</div>`;
      for (let i = 0; i < 3; i++) {
        const w = Q[i], ear = i === 1 && hasAudio(w.km) && !trl(c); $('.mask').innerHTML = ear ? `<button class="say big" data-w>${bare('speaker', 'currentColor', 30)}</button>` : `<span>« <b>${esc(w.fr)}</b> »</span>`; if (ear) { sayWord(w.km); $('[data-w]').onclick = () => sayWord(w.km); }
        window.__azkMineOk = grid.indexOf(w); let miss = false;
        await new Promise(r => $$('.mwall button').forEach(b => b.onclick = () => {
          const g = grid[+b.dataset.i]; if (g === w) { sfx('hit'); b.classList.add('gone'); b.style.setProperty('--gc', pick(D.mine.finds).c); sayWord(w.km); if (miss) wrongWord(w); else word(w, true); return r(); }
          if (!miss) bad++; miss = true; sfx('ko'); b.classList.remove('crshake'); void b.offsetWidth; b.classList.add('crshake'); if (bad > 1) { const t = $(`.mwall [data-i="${grid.indexOf(w)}"]`); t.classList.add('hint'); }
        })); await wait(700);
      }
      if (bad > 1) { sfx('bash'); blow(); $('.mask').innerHTML = 'Ton pic a ricoché : une bougie tombe.'; return next(R.can ? 'Continuer' : 'Il fait noir…'); } W.filter(w => !Q.includes(w)).forEach(w => w.key ? S.W.push(w) : 0); await wait(300);
    },
    // Coffre verrouillé : quatre paires à remettre ensemble
    async chest() {
      const W = takeWords(4); if (W.length < 4) return ROOMS.thief(); room(null, null, 'Un coffre oublié. Remets les paires ensemble pour l\'ouvrir.');
      const n = await new Promise(r => { let miss = 0; window.__azkItem = { t: 'p', pairs: W.map(w => [w.km, w.fr]) }; window.__azkAnswer = ok => r(ok ? 0 : 3); renderItem($('#ex'), window.__azkItem, { ...UI.ctx(c), done: () => r(miss), onMiss: () => { miss++; sfx('hit'); } }); });
      if (n < 2) { sfx('loot'); W.forEach(w => word(w, true)); $('#ex').innerHTML = `<div class="center mchest">${icon('g_open_treasure_chest', { size: 110, color: '#ffd24a' })}</div>`; return wait(1100); }
      W.slice(2).forEach(w => word(w, true)); W.slice(0, 2).forEach(wrongWord); blow(); return next(R.can ? 'La serrure cède quand même' : 'Il fait noir…');
    },
    // Dent-d'Or : quatre coups, avec toutes sortes de questions
    async boss() {
      const say = pick(D.mine.say.boss); let hp = 4; UI.scene('boss');
      while (hp > 0 && R.can > 0) {
        const it = takeItem(() => true); if (!it) break; room('boss', hp === 4 ? say : null, `Dent-d'Or ${'●'.repeat(hp)}${'○'.repeat(4 - hp)}`);
        if (await ask(it)) { hp--; sfx('hit'); $('.mnk').classList.add('ouch'); if (hp) await wait(1100); } else { blow(); await next(R.can ? 'Encore !' : 'Il fait noir…'); }
      }
      UI.scene('dungeon'); if (!R.can) return; const l = D.mine.say.bosslose[0]; $('.mbub')?.remove(); $('.mnart').insertAdjacentHTML('beforeend', `<div class="mbub">${line(c, l)}</div>`); $('.mnk')?.classList.add('flee'); speak(l.k, { voice: 'm' }); sfx('epic');
      const v = Math.round((60 + L * 5) * (rich ? 1 : .4)); R.pot += v; hud(); return next('Prendre son trésor');
    } };
  const same = (a, b) => a.split(/[,(]/)[0].trim() === b.split(/[,(]/)[0].trim();
  const word = (w, ok) => { if (ok) right(w.key, null); else wrong(w.key, null); if (w.k) memAnswer(c, w.k, ok); }, wrongWord = w => { wrong(w.key, null); if (w.k) memAnswer(c, w.k, false); };
  const plan = f => { const P = ['fork', 'thief', pick(['rocks', 'vein']), pick(['fork', 'thief', 'chest'])]; const o = shuffle(P); return f % 3 === 0 ? [...o, 'boss'] : o; };
  async function run() {
    while (R.can > 0) {
      R.rooms = plan(R.floor); R.err = 0;
      for (R.room = 0; R.room < R.rooms.length && R.can > 0; R.room++) { if (R.out) return; await ROOMS[R.rooms[R.room]](); if (R.out) return; }
      if (R.can <= 0) break; R.done = R.floor; const x = await landing(); if (R.out) return; if (!x) return finish('up'); R.floor++;
    }
    finish('dark');
  }
  /* ---- palier : remonter, ou plus bas ---- */
  const landing = () => new Promise(res => {
    const f = R.floor, F = floorOf(f), N = floorOf(f + 1), relight = !R.err && R.can < R.max; if (relight) R.can++;
    const mt = rich ? { [f % 3 === 0 ? 'scroll' : f % 2 ? 'iron' : 'stone']: f % 3 === 0 ? 2 : 1 } : {}; Object.entries(mt).forEach(([k, v]) => { R.mats[k] = (R.mats[k] || 0) + v; }); if (f > m.deep) { m.deep = f; saveLocal(); }
    sfx(R.err ? 'loot' : 'epic'); const now = Math.round(R.pot * multOf(f)), then = Math.round(R.pot * multOf(f + 1));
    frame({ b: F.c }, `Palier ${f}`, `<div class="mntop"></div><div class="mnart shaft">${caveArt(N, f * 31)}<div class="mdark"></div><div class="mlift">${bare('g_hole_ladder', '#ffe09a', 96)}</div></div>
      <p class="center">${R.err ? `${R.err} erreur${R.err > 1 ? 's' : ''} à cet étage.` : relight ? '<b style="color:#ffe09a">Étage sans erreur : une bougie se rallume !</b>' : '<b style="color:#ffe09a">Étage sans erreur !</b>'} <span class="muted">${R.healed} bougie${R.healed > 1 ? 's' : ''} reprise${R.healed > 1 ? 's' : ''}.</span></p>
      <button class="mchoice up" data-up>${bare('g_mine_wagon', '#8be59a', 40)}<span><b>Remonter</b><small>avec ${money(now)}${matTxt(R.mats)}</small></span></button>
      <button class="mchoice down" data-down style="--nc:${N.c}">${bare('g_hole_ladder', N.c, 40)}<span><b>Étage ${f + 1} : ${hard(c) ? `<span class="km">${N.km}</span>` : esc(N.fr)}</b><small>ton sac vaudrait ${money(then)}${(f + 1) % 3 === 0 ? ' · Dent-d\'Or t\'y attend' : ''}</small></span></button>
      <p class="small muted center">${R.can === 1 ? 'Il ne te reste qu\'une bougie. Si elle s\'éteint, tu perds la moitié du sac.' : `Encore ${R.can} bougies pour voir clair.`}</p>`, quit);
    $('.cro').classList.add('mine'); R.rooms = []; hud(); $('[data-up]').onclick = () => res(false); $('[data-down]').onclick = () => { sfx('creak'); res(true); };
  });
  const matTxt = o => Object.entries(o).map(([k, v]) => `, ${v} ${D.bastion.materials[k].name.toLowerCase()}`).join('');
  /* ---- retour à l'air libre ---- */
  async function finish(how) {
    if (R.out) return; R.out = true; const deep = Math.max(1, R.done), keep = how === 'up' ? multOf(deep) : .5, cp = Math.round(R.pot * keep), G2 = [];
    if (how === 'dark') { const l = D.mine.say.dark[0]; frame({ b: '#3a2a1a' }, 'Plus de lumière', `<div class="mnart night"><div class="meyes">${Array.from({ length: 7 }, (_, i) => `<i style="left:${8 + i * 13}%;top:${20 + (i * 37) % 55}%;--d:${i * .4}s"></i>`).join('')}</div><div class="mbub">${line(c, l)}</div></div><p class="center">Tu remontes à tâtons. La moitié du sac est restée en bas, mais tes erreurs soignées restent soignées.</p><button class="btn block" data-n>Remonter à l'air libre</button>`, () => $('[data-n]').click()); $('.cro').classList.add('mine'); sfx('roar'); speak(l.k, { voice: 'm' }); await new Promise(r => { $('[data-n]').onclick = r; }); }
    if (how !== 'up') Object.keys(R.mats).forEach(k => { R.mats[k] = Math.floor(R.mats[k] / 2); });
    c.copper += cp; const mats = giveMats(c, R.mats); c._healed = R.healed; c._rev = R.rev;
    const out = UI.finish(c, { healed: R.healed, ok: R.ok, ko: R.ko, floors: how === 'up' ? R.done : how === 'quit' ? 0 : Math.max(0, R.done - 1), types: R.types });
    const pk0 = m.pk; while (m.pk < D.mine.miles.length && m.n >= D.mine.miles[m.pk].n) { const x = D.mine.miles[m.pk++]; if (x.cp) c.copper += Math.round(x.cp * L * copperMult(c)); if (x.mats) giveMats(c, x.mats); G2.push(x); }
    saveLocal(); sfx(how === 'up' ? 'win' : 'loot'); const nx = D.mine.miles[m.pk], left = Object.keys(c.errors).length;
    frame(G, how === 'up' ? (R.done >= 3 ? 'Belle remontée !' : 'De retour à l\'air libre') : 'De retour à l\'air libre', `<div class="mlbox win">${lustre(m.pk > pk0 ? 12 : lusK(c))}</div>
      <p class="center mbig"><b>${R.healed}</b> bougie${R.healed > 1 ? 's' : ''} reprise${R.healed > 1 ? 's' : ''}<br><small class="muted">${left ? `il en reste ${left} en bas` : 'il n\'en reste plus une seule !'}</small></p>
      ${G2.map(x => `<div class="flawless mmile">${bare('g_candles', '#ffd24a', 26)} <b>Le Lustre, ${x.n} bougies :</b> ${esc(x.txt)}</div>`).join('')}
      <div class="panel rgain"><div class="row"><b class="xpg">+${out.xp} XP</b><span class="grow"></span><b>${money(cp)}</b></div>${Object.entries(mats).map(([k, v]) => `<p class="small">${bare(D.bastion.materials[k].icon, D.bastion.materials[k].color, 18)} +${v} ${esc(D.bastion.materials[k].name.toLowerCase())}</p>`).join('')}${out.html}</div>
      ${nx && !G2.length ? `<p class="small muted center">Encore ${nx.n - m.n} pour : ${esc(nx.txt)}</p>` : ''}
      <button class="btn block" data-n>Continuer</button>${left ? '<button class="btn ghost block" data-again style="margin-top:8px">Redescendre</button>' : ''}`, () => { shut(); UI.home(); });
    $('.cro').classList.add('mine'); $('[data-n]').onclick = () => { shut(); UI.home(); }; $('[data-again]')?.addEventListener('click', () => mineView(only));
  }
  run();
}
const wd = (c, km) => `<span class="km">${esc(km)}</span>${trl(c) ? `<span class="tr">${esc(translit(km))}</span>` : ''}`;
