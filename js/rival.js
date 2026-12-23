// Le Rival (Nouvelle Partie+) : son histoire se joue en scènes, une réplique à la fois, en khmer et avec les voix.
// Textes : data/ng/story.json. Classique : le français est dessous ; Hardcore assisté : bouton « ប្រែ » ; Hardcore : khmer seul.
import { D, saveLocal } from './game.js';
import { scenes, sceneList } from './ng.js';
import { $, $$, esc, speak, hasAudio, shuffle, sfx } from './core.js';
import { kmHTML } from './ex.js';
import { icon } from './icons.js';
import { portrait } from './portraits.js';
import { memLost, memAnswer } from './mem.js';
import { setScene } from './audio.js';

// l'ancien héros, en armure noire : le visage que le joueur connait, le bas caché par le gorgerin, une fêlure violette sur le front
const ARM = '<svg class="rvarm" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="rvc"><circle cx="50" cy="50" r="47"/></clipPath></defs><g clip-path="url(#rvc)"><path d="M0 100V78Q12 66 29 68L33 60Q50 71 67 60L71 68Q88 66 100 78V100Z" fill="#15121c"/><path d="M30 49Q50 60 70 49L67 82Q50 91 33 82Z" fill="#221c2e"/><path d="M50 58V88M40 57L41 84M60 57L59 84M34 66Q50 74 66 66" stroke="#0b0910" stroke-width="1.6"/><path d="M4 80Q14 62 30 70L24 84ZM96 80Q86 62 70 70L76 84Z" fill="#2c2438"/><path d="M8 72L4 58L16 66ZM92 72L96 58L84 66Z" fill="#3a2f4a"/><path d="M30 49Q50 60 70 49" fill="none" stroke="#a45cff" stroke-width="1.3"/><path class="rvcr" d="M62 22L58 30L64 36L60 45M58 30L52 32M64 36L70 38" fill="none" stroke="#b46cff" stroke-width="1.5" stroke-linejoin="round"/></g></svg>';
export const rFace = (r, size) => `<span class="rvf" style="width:${size}px;height:${size}px">${portrait({ race: r.race, sex: r.sex || 'm', fac: r.faction }, `peuple-${r.race}-${r.sex || 'm'}`, { size })}${ARM}</span>`;
const hFace = (c, size) => portrait({ race: c.race, sex: c.sex, fac: c.faction }, `peuple-${c.race}-${c.sex}`, { size });

/* ---------- Les décors : un village sur pilotis, dessiné une fois, puis éclairé selon l'heure ---------- */
const house = (x, y, s, f) => `<path d="M${x} ${y}v${-s * .5}h${s}v${s * .5}h${-s * .07}v${-s * .42}h${-s * .86}v${s * .42}ZM${x} ${y - s * .5}v${-s * .42}h${s}v${s * .42}ZM${x - s * .16} ${y - s * .88}L${x + s * .5} ${y - s * 1.55}L${x + s * 1.16} ${y - s * .88}Z" fill="${f}"/>`;
const ruin = (x, y, s, f) => `<path d="M${x} ${y}v${-s * .7}h${s * .08}v${s * .5}l${s * .3} ${-s * .32}l${s * .1} ${s * .1}l${s * .34} ${-s * .2}v${-s * .6}h${s * .08}v${s * 1.22}Z" fill="${f}"/>`;
const palmT = (x, y, s, f) => `<path d="M${x - s * .02} ${y}q${s * .06} ${-s * .5} 0 ${-s}h${s * .05}q${s * .05} ${s * .5} 0 ${s}Z" fill="${f}"/><g fill="${f}">${[-150, -115, -65, -30, 5, 175].map(a => `<ellipse cx="${x + s * .24}" cy="${y - s}" rx="${s * .24}" ry="${s * .04}" transform="rotate(${a} ${x} ${y - s})"/>`).join('')}</g>`;
const flame = (x, y, s, d) => `<g class="rvfl" style="--d:${d}s;transform-origin:${x}px ${y}px"><path d="M${x - s * .3} ${y}q${-s * .12} ${-s * .5} ${s * .12} ${-s * .8}q0 ${s * .2} ${s * .12} ${s * .24}q0 ${-s * .4} ${s * .16} ${-s * .7}q${s * .04} ${s * .4} ${s * .16} ${s * .5}q${s * .1} ${-s * .06} ${s * .06} ${-s * .24}q${s * .2} ${s * .4} ${-s * .02} ${s}Z" fill="#ff7a1f"/><path d="M${x - s * .14} ${y}q${-s * .06} ${-s * .26} ${s * .08} ${-s * .46}q${s * .04} ${s * .16} ${s * .12} ${s * .16}q${s * .02} ${-s * .1} ${s * .02} ${-s * .18}q${s * .14} ${s * .24} ${s * .06} ${s * .48}Z" fill="#ffd06a"/></g>`;
const SKY = { night: ['#070b1c', '#1a2550', '#3c4a80'], fire: ['#16070a', '#6a1a12', '#ff7a2a'], ash: ['#4a4c54', '#80807f', '#b9ae9d'], dawn: ['#24305a', '#a05a6a', '#ffcf9a'], dark: ['#050508', '#0c0a16', '#1a1428'], rain: ['#0a1018', '#1c2b38', '#33485a'], camp: ['#05070e', '#101526', '#2a1d18'] };
function sceneSVG(art) {
  const s = SKY[art] || SKY.night, ink = art === 'ash' ? '#2c2b2d' : art === 'dawn' ? '#1c1626' : '#07060c', far = { ash: '#6a6866', dawn: '#5a3a55', fire: '#3a0f10', rain: '#13202b' }[art] || '#0f1430', village = ['night', 'fire', 'ash', 'dawn'].includes(art), burnt = art === 'ash' || art === 'dawn', L = [[34, 300, 50], [112, 290, 42], [170, 303, 54], [246, 294, 44], [318, 302, 56]];
  return `<svg class="rvart" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="rvs" x1="0" y1="0" x2="0" y2="1">${s.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="rvg"><stop offset="0" stop-color="#ffb04a" stop-opacity=".75"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="420" fill="url(#rvs)"/>${art === 'night' || art === 'camp' ? `${art === 'night' ? '<circle cx="252" cy="92" r="20" fill="#e8ecff" opacity=".9"/>' : ''}<g fill="#fff">${[60, 112, 134, 168, 205, 282, 330].map((x, i) => `<circle cx="${x}" cy="${26 + (i * 47) % 110}" r="${1 + i % 2 * .6}" opacity=".7"/>`).join('')}</g>` : art === 'dawn' ? '<circle cx="200" cy="250" r="34" fill="#ffe9c4" opacity=".85"/>' : ''}
    <path d="M0 258q70 -44 140 -20t130 -14t130 10V420H0Z" fill="${far}"/>${art === 'dark' ? '' : [20, 100, 216, 290, 372].map((x, i) => palmT(x, 300, 92 + (i % 3) * 22, village ? far : ink)).join('')}
    ${village ? L.map(([x, y, z]) => (burnt ? ruin : house)(x, y, z, ink)).join('') : ''}${art === 'fire' ? `<ellipse cx="200" cy="290" rx="260" ry="120" fill="url(#rvg)"/>${L.map(([x, y, z], i) => flame(x + z * .3, y - z * .8, z * 1.2, i * .17) + flame(x + z * .75, y - z * .5, z * .9, i * .23 + .1)).join('')}` : ''}
    <path d="M0 300q100 -14 200 0t200 -4V420H0Z" fill="${ink}"/>${art === 'night' ? L.map(([x, y, z]) => `<rect x="${x + z * .4}" y="${y - z * .76}" width="${z * .18}" height="${z * .18}" fill="#ffcf6a"/>`).join('') : ''}
    ${art === 'camp' ? `<ellipse cx="200" cy="312" rx="150" ry="70" fill="url(#rvg)"/>${flame(200, 322, 60, 0)}<path d="M168 326l64 -10M170 316l62 12" stroke="#2a1408" stroke-width="7"/><path d="M96 330q-4 -52 22 -56q-8 -20 8 -22q16 2 8 22q24 8 20 56ZM304 330q4 -58 -24 -62q8 -22 -10 -24q-16 2 -8 24q-24 8 -20 62Z" fill="#030306"/>` : ''}
    ${burnt ? [132, 198, 268].map((x, i) => `<path class="rvsm" style="--d:${i * 1.3}s" d="M${x} 262q-14 -40 4 -74t-6 -80" stroke="#c8c4bc" stroke-width="12" stroke-linecap="round" fill="none" opacity=".2"/>`).join('') : ''}</svg>${art === 'rain' ? '<div class="rvrain"></div>' : art === 'fire' ? `<div class="rvemb">${Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * .43 % 3.4).toFixed(2)}s;--x:${(i % 5 - 2) * 14}px"></i>`).join('')}</div>` : ''}`;
}
/* ---------- Ce qui se montre au centre ---------- */
const stone = `<svg viewBox="0 0 160 190" class="rvstone"><defs><linearGradient id="rst" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d8577"/><stop offset="1" stop-color="#4b453c"/></linearGradient></defs><path d="M34 178L30 40Q32 16 62 12L104 10L92 44L112 70L94 98L114 126L98 150L108 178Z" fill="url(#rst)" stroke="#2a251e" stroke-width="3"/><path class="crk" d="M104 10L92 44L112 70L94 98L114 126L98 150L108 178" fill="none" stroke="#ffd24a" stroke-width="4" stroke-linejoin="round"/><g fill="#ffe7a8" font-family="Battambang,Kantumruy" font-size="19" text-anchor="middle"><text x="64" y="62">សម្រាប់</text><text x="64" y="92">ប្អូន</text><text x="66" y="122">កុំភ្លេច</text></g></svg>`;
const eye = `<svg viewBox="0 0 220 150" class="rveye"><path d="M6 78Q110 -34 214 78Q110 176 6 78Z" fill="#2a0f2e" stroke="#7a3a8a" stroke-width="5"/><circle cx="110" cy="74" r="44" fill="#d8a01f"/><circle cx="110" cy="74" r="44" fill="none" stroke="#6a2a10" stroke-width="7"/><ellipse class="pup" cx="110" cy="74" rx="11" ry="36" fill="#12040f"/><circle cx="96" cy="56" r="6" fill="#fff6d8" opacity=".8"/></svg>`;
const wall = n => `<div class="rvwall" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<b style="--r:${(i % 2 ? -1 : 1) * i * .8}deg;--o:${1 - i * .055};--s:${i * .9}deg;letter-spacing:${i * i * .035}px">${esc(i > 8 ? n.slice(0, Math.max(1, n.length - (i - 8) * 2)) : n)}</b>`).join('')}</div>`;
const figure = (r, dark) => `<div class="rvfig ${dark ? 'dark' : ''}"><i class="aura"></i>${rFace(r, 168)}</div>`;

/* ---------- Le lecteur ---------- */
export function playScene(c, id) {
  const S = scenes(c, id); if (!S) return Promise.resolve(false);
  const r = c.ng.rival, mode = c.ng.mode, ctx = { translit: !!c.opts.translit && mode !== 'hard' }, Q = [...S.beats], first = !c.ng.story[id];
  setScene('raidlore'); const el = document.createElement('div'); el.className = 'rv'; el.setAttribute('role', 'dialog'); document.body.append(el); document.body.classList.add('in-run', 'in-rv'); document.documentElement.style.overflow = 'hidden';
  el.innerHTML = `<div class="rvbg"></div><div class="rvshade"></div><button class="rvskip" data-ui>Passer</button><div class="rvmid"></div><div class="rvbox" aria-live="polite"></div>`;
  let art = '', show = null, fr = mode === 'classic', busy = false, done; const ch = S.ch, $e = s => $(s, el);
  const setArt = a => { if (a === art) return; art = a; $e('.rvbg').innerHTML = sceneSVG(a); };
  const setShow = s => { if (s === show) return; show = s; $e('.rvmid').innerHTML = !s || s === '-' ? '' : s === 'R' ? figure(r, ch === 1) : s === 'stone' ? stone : s === 'eye' ? eye : s === 'names' ? wall(r.name) : s === 'word' ? '<div class="rvword km">ផ្ទះ</div>' : ''; };
  const fx = f => { if (!f) return; if (f === 'glow') sfx('epic'); if (f === 'slash') sfx('hit'); if (f === 'shake') sfx('gong'); el.classList.remove('fx-' + f); void el.offsetWidth; el.classList.add('fx-' + f); setTimeout(() => el.classList.remove('fx-' + f), 900); };
  const voice = b => b.w === 'R' ? r.sex : b.w === 'V' ? b.v : b.w === 'M' ? 'm' : c.sex, say = b => hasAudio(b.km, voice(b)) && speak(b.km, { voice: voice(b) });
  const who = b => b.w === 'R' ? `<span class="rvwho r">${rFace(r, 40)}<b>${ch || S.after === 'a1-02' ? '???' : esc(r.name)}</b></span>` : b.w === 'M' ? '<span class="rvwho"><b class="km">Medivh</b></span>' : b.w === 'V' ? `<span class="rvwho"><b data-trtxt>${esc(mode === 'hard' ? b.nk : b.n)}</b></span>` : `<span class="rvwho">${hFace(c, 40)}<b>${esc(c.name)}</b></span>`;
  const frHTML = t => mode === 'hard' || !t ? '' : fr ? `<p class="rvfr" data-trtxt>${esc(t)}</p>` : '';
  const trBtn = b => mode === 'assist' ? `<button class="btn ghost small" data-tr>ប្រែ</button>` : '';
  const line = (b, btns) => {
    $e('.rvbox').innerHTML = `${b.w ? who(b) : ''}<div class="rvln">${hasAudio(b.km, voice(b)) ? `<button class="say sm" data-say aria-label="Réécouter">${icon('speaker', { frame: false, size: 20 })}</button>` : ''}<div class="grow">${kmHTML(b.km, ctx)}${frHTML(b.fr)}</div></div>${btns}`;
    $e('[data-say]')?.addEventListener('click', e => { e.stopPropagation(); say(b); });
    $e('[data-tr]')?.addEventListener('click', e => { e.stopPropagation(); fr = true; line(b, btns); wireOpts?.(); fr = false; });
  };
  let wireOpts = null;
  const optHTML = (o, i) => `<button class="opt rvopt" data-o="${i}">${kmHTML(o.km, ctx)}${mode === 'classic' && o.fr ? `<small data-trtxt>${esc(o.fr)}</small>` : fr && o.fr ? `<small data-trtxt>${esc(o.fr)}</small>` : ''}</button>`;
  function end(skipped) {
    if (done === true) return; done = true; if (first) { c.ng.story[id] = 1; saveLocal(); }
    el.classList.add('out'); setTimeout(() => { el.remove(); document.body.classList.remove('in-run', 'in-rv'); document.documentElement.style.overflow = ''; res(!skipped); }, 350);
  }
  let res; const P = new Promise(ok => { res = ok; });
  const next = () => {
    if (busy || done) return; wireOpts = null; const b = Q.shift(); if (!b) return end();
    if (b.art) setArt(b.art); if (b.show) setShow(b.show); fx(b.fx);
    if (b.pick) return choice(b);
    if (b.ask) return ask(b, b.opts[0], b.ok, b.ko);
    if (b.lost) { Q.unshift(...memLost(c, b.lost).map(x => ({ gap: x }))); return next(); }
    if (b.gap) return gap(b.gap);
    line(b, `<div class="rvgo">${trBtn(b)}<button class="btn grow" data-n>Continuer</button></div>`); wireOpts = () => { $e('[data-n]').onclick = next; }; wireOpts(); say(b);
  };
  // un choix du héros : il change la réplique suivante, et le journal s'en souvient
  function choice(b) {
    $e('.rvbox').innerHTML = `<span class="rvwho">${hFace(c, 40)}<b>${esc(c.name)}</b></span><div class="rvopts">${b.opts.map(optHTML).join('')}</div>${mode === 'assist' && !fr ? '<div class="rvgo"><button class="btn ghost small" data-tr>ប្រែ</button></div>' : ''}`;
    $e('[data-tr]')?.addEventListener('click', () => { fr = true; choice(b); fr = false; });
    $$('[data-o]', el).forEach(x => x.onclick = () => { const o = b.opts[+x.dataset.o]; if (first) (c.ng.story.pick ||= {})[b.pick] = +x.dataset.o; busy = true; x.classList.add('sel'); const v = speak(o.km, { voice: c.sex }); setTimeout(() => { busy = false; Q.unshift(o.re); next(); }, v ? 1500 : 350); });
  }
  // une question : bonne ou mauvaise réponse, l'histoire continue
  function quiz(b, opts, good, after) {
    line(b, `<div class="rvopts">${opts.map(optHTML).join('')}</div>${mode === 'assist' ? '<div class="rvgo"><button class="btn ghost small" data-tr>ប្រែ</button></div>' : ''}`);
    wireOpts = () => $$('[data-o]', el).forEach(x => x.onclick = () => {
      if (busy) return; const o = opts[+x.dataset.o], ok = o === good; busy = true; x.classList.add(ok ? 'good' : 'bad'); if (!ok) $$('[data-o]', el)[opts.indexOf(good)].classList.add('good'); sfx(ok ? 'ok' : 'ko');
      setTimeout(() => { speak(good.km, { voice: c.sex }); }, 250); setTimeout(() => { busy = false; after(ok); }, ok ? 1500 : 2300);
    }); wireOpts();
    $e('[data-tr]')?.addEventListener('click', () => { fr = true; quiz(b, opts, good, after); fr = false; });
  }
  const ask = (b, good, ok, ko) => { quiz({ ...b, w: 'H' }, shuffle(b.opts), good, y => { Q.unshift(y ? ok : ko); next(); }); say({ ...b, w: 'H' }); };
  // un mot qu'il a perdu : ceux que le joueur, lui aussi, oublie le plus (la Stèle les connait)
  function gap({ w, it }) {
    const good = { km: it.a }, opts = shuffle(it.opts.map(o => o === it.a ? good : { km: o }));
    quiz({ w: 'R', km: it.q.replace('___', ' … '), fr: it.fr }, opts, good, y => {
      memAnswer(c, w.k, y); if (y && first) { const L = c.ng.story.words ||= []; if (!L.includes(w.km)) L.push(w.km); } if (y) fx('glow'); saveLocal(); next();
    });
  }
  setArt(S.art); $e('.rvskip').onclick = () => end(true);
  if (ch) {
    $e('.rvmid').innerHTML = `<div class="rvtitle"><small>${mode === 'classic' ? `Chapitre ${ch}` : `ជំពូក ${'០១២៣៤៥៦៧៨៩'[ch]}`}</small><h1 class="km">${S.km}</h1>${mode === 'hard' ? '' : `<p data-trtxt>${esc(r.sex === 'f' && S.titleF || S.title)}</p>`}</div>`;
    $e('.rvbox').innerHTML = '<div class="rvgo"><button class="btn grow" data-n>Commencer</button></div>'; $e('[data-n]').onclick = () => { setShow('-'); next(); };
  } else { setShow('-'); next(); }
  return P;
}

/* ---------- Le Journal du Rival : ce qu'on a vécu, à revoir quand on veut ---------- */
export function journalHTML(c) {
  const L = sceneList().filter(s => c.ng.story[s.id]); if (!L.length) return '';
  const n = L.filter(s => s.ch).length, w = c.ng.story.words?.length || 0;
  return `<button class="pathbar rvbar" data-rival style="--pc:#b06cff"><span class="rvmini">${rFace(c.ng.rival, 44)}</span><span class="grow"><span class="small muted">Journal du Rival</span><b>${n} chapitre${n > 1 ? 's' : ''} sur 5</b>${w ? `<span class="small muted">${w} mot${w > 1 ? 's' : ''} rendu${w > 1 ? 's' : ''}</span>` : ''}</span><i class="chev">›</i></button>`;
}
export async function journalView(c, modal) {
  const L = sceneList(), hard = c.ng.mode === 'hard', nm = s => hard ? s.km : c.ng.rival.sex === 'f' && s.titleF || s.title, w = c.ng.story.words || [];
  const p = modal(`<div class="center rvmini big">${figure(c.ng.rival)}</div><h2 class="center">Journal du Rival</h2>${w.length ? `<p class="center small muted">Mots rendus</p><p class="center km">${w.map(esc).join(' · ')}</p>` : ''}
    <div class="plist">${L.map(s => { const on = c.ng.story[s.id]; return `<button class="prow ${on ? 'on' : ''}" ${on ? `data-rs="${s.id}"` : 'disabled'} style="--pc:#b06cff"><span class="plv">${s.ch || '·'}</span>${icon(on ? 'w_book' : 'lock', { frame: false, size: 22, color: on ? '#c79aff' : '#8d8371' })}<span class="grow"><b class="${hard && on ? 'km' : ''}">${on ? esc(nm(s)) : '???'}</b><span class="small muted">${on ? 'Revoir la scène' : 'à vivre'}</span></span></button>`; }).join('')}</div>`, [{ t: 'Fermer' }]);
  $$('[data-rs]').forEach(b => b.onclick = () => { b.closest('.modal-bg').remove(); playScene(c, b.dataset.rs).then(() => journalView(c, modal)); });
  return p;
}
