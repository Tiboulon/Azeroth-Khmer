// La Mine aux erreurs : la révision. Les kobolds ont volé les questions ratées ; chacune brûle au bout d'une bougie.
// On descend étage par étage : une bonne réponse reprend la bougie (l'erreur est soignée), une mauvaise souffle une des siennes.
// À chaque palier, on remonte avec le butin ou on descend plus bas, où il vaut plus. Données : data/wow/mine.json (D.mine).
// État : c.mine = { n: bougies reprises, deep: étage le plus profond, day: { d, n }, pk: paliers du Lustre reçus }.
import { $in as $, $$in as $$, esc, shuffle, modal, sfx, speak, sayWord, translit, voiceEnd, voiceOn, hasAudio, isKm } from './core.js';
import { xpf, D, saveLocal, levelOf, modeOf, money, copperMult, giveMats, talentFx, mission } from './game.js';
import { icon } from './icons.js';
import { renderItem, kmHTML, sayOf, answerText } from './ex.js';
import { frame, shut } from './craft.js';
import { memWeak, memAnswer, memTouch, memWord } from './mem.js';
import { mouth, track, tunSVG, ride } from './tunnel.js';

let UI = {};
export const setMineUI = o => { UI = o; };
const bare = (n, color, size = 24) => icon(n, { frame: false, size, color });
const pick = a => a[Math.random() * a.length | 0], wait = ms => new Promise(r => setTimeout(r, ms));
const today = () => new Date().toDateString(), hard = c => modeOf(c) === 'hard', trl = c => !!c.opts?.translit && !hard(c);
const floorOf = n => D.mine.floors[Math.min(n, D.mine.floors.length) - 1];
const multOf = n => D.mine.mult[Math.min(n, D.mine.mult.length) - 1];
const mineOf = c => c.mine = c.mine || { n: 0, deep: 0, day: null, pk: 0 };
const has = (c, k) => D.mine.miles.slice(0, mineOf(c).pk).some(m => m[k]);
const ORE = 10;   // la fonte : tant de minerais pour un fer du Bastion
const oreSum = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
// la fonte : le sac et la réserve passent au four ; le plus commun fond d'abord, le reste attend la prochaine descente
function smelt(m, finds) {
  const all = { ...(m.ore || {}) }; Object.entries(finds).forEach(([k, n]) => { if (n) all[k] = (all[k] || 0) + n; });
  const bars = Math.floor(oreSum(all) / ORE); let burn = bars * ORE;
  Object.keys(all).sort((a, b) => a - b).forEach(k => { const x = Math.min(all[k], burn); burn -= x; all[k] -= x; if (!all[k]) delete all[k]; });
  m.ore = all; return bars;
}
const RICH = 3;   // descentes du jour avec tout le butin ; ensuite, le filon est maigre
export const mineTitles = c => D.mine ? D.mine.miles.slice(0, c.mine?.pk || 0).filter(m => m.title).map(m => m.title) : [];

/* ---------- Dessins ---------- */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const flame = (x, y, k = 1, cls = '') => `<g class="mfl ${cls}" transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-6 -5 -5 -12 0 -20C5 -12 6 -5 0 0Z" fill="#ff9a2a"/><path d="M0 -1C-3 -4 -3 -8 0 -13C3 -8 3 -4 0 -1Z" fill="#fff2b0"/></g>`;
const nugSVG = (col, s) => `<svg class="nug" viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><path d="M6 24L11 10L24 5L35 14L34 28L22 36L10 33Z" fill="${col}" stroke="#1d120a" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 10L20 17L24 5M20 17L34 28M20 17L10 33" stroke="#0005" stroke-width="1.8" fill="none"/><path d="M13 12L22 8L20 15Z" fill="#fff" opacity=".6"/></svg>`;
const candle = on => `<svg class="mcan ${on ? '' : 'off'}" viewBox="0 0 24 40" width="20" height="34" aria-hidden="true"><path d="M7 18h10v18q-5 3 -10 0Z" fill="${on ? '#f3e6c4' : '#6b6152'}"/><path d="M7 20q-2 6 0 8v-8Zm10 0q2 4 0 6Z" fill="${on ? '#fff8e4' : '#7a6f5e'}"/><path d="M12 18v-4" stroke="#2a1c10" stroke-width="1.6"/>${on ? flame(12, 15, .72) : '<path class="msm" d="M12 12q-3 -3 0 -6t0 -6" stroke="#b9ad9a" stroke-width="1.3" fill="none"/>'}</svg>`;
// Le kobold, dessin original : un rongeur mineur au casque cabossé, une bougie collée dessus, une hotte pleine de bougies volées
let kid = 0;   // un identifiant de dégradés par dessin
const kobold = (col = '#ffd24a', boss = false) => {
  const g = 'kb' + (++kid), K = '#1d130d', S = `stroke="${K}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const can = (x, y, h, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-4.5 0V${-h}Q0 ${-h - 3} 4.5 ${-h}V0Z" fill="#f6ead0" ${S}/><path d="M-4.5 ${-h + 2}q-1.5 6 .5 9M4.5 ${-h + 1}q2 4 0 7" stroke="#fffaf0" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const wick = (x, y) => `<path d="M${x} ${y}v-4" stroke="${K}" stroke-width="1.8"/>`;
  const tops = boss ? [[-20, -70, 13], [-3, -75, 18], [14, -71, 13]] : [[-3, -74, 17]];
  return `<svg class="mkob ${boss ? 'boss' : ''}" viewBox="-88 -128 184 198" aria-hidden="true"><defs>
  <linearGradient id="${g}f" x1=".35" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${boss ? '#b98a6e' : '#bfa58e'}"/><stop offset=".5" stop-color="${boss ? '#84553f' : '#8a7060'}"/><stop offset="1" stop-color="${boss ? '#4c2c20' : '#4d3c33'}"/></linearGradient>
  <linearGradient id="${g}v" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${boss ? '#7d3b63' : '#5d7f8c'}"/><stop offset="1" stop-color="${boss ? '#35152a' : '#23353d'}"/></linearGradient>
  <linearGradient id="${g}i" x1=".3" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${boss ? '#ffe08a' : '#c3cad0'}"/><stop offset="1" stop-color="${boss ? '#a8741c' : '#5b646c'}"/></linearGradient>
  <radialGradient id="${g}g"><stop offset="0" stop-color="#ffcf70" stop-opacity=".55"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs>
  <circle cx="-3" cy="-88" r="34" fill="url(#${g}g)"/>
  <path d="M-26 66C-62 70 -84 44 -78 14C-75 -2 -60 -4 -60 8" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M-26 66C-62 70 -84 44 -78 14C-75 -2 -60 -4 -60 8" fill="none" stroke="#c48f7c" stroke-width="7.4" stroke-linecap="round"/><path d="M-26 66C-62 70 -84 44 -78 14C-75 -2 -60 -4 -60 8" fill="none" stroke="#8d5c4e" stroke-width="7.4" stroke-dasharray="1.8 6"/>
  ${can(-52, -4, 22, -20)}${can(-42, -8, 25, -4)}${can(-60, 4, 17, -34)}
  <path d="M-24 -10C-46 -16 -66 -6 -66 16C-66 44 -58 66 -44 71H-14Z" fill="#7a5630" ${S}/><path d="M-66 14C-52 4 -38 2 -22 6M-62 40C-50 32 -36 30 -22 33" stroke="#4e3419" stroke-width="3.4" fill="none"/><path d="M-60 24l6 4M-58 48l6 3" stroke="#c9a05e" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-36 71C-44 36 -38 2 -12 -10C12 -16 34 2 37 30C39 48 38 60 38 71Z" fill="url(#${g}f)" ${S}/>
  <path d="M2 -4C16 6 21 30 19 71H36C38 40 32 8 16 -5Z" fill="#ddc8b0" opacity=".55"/>
  <path d="M-33 71C-39 48 -36 28 -28 14L-20 -4L-9 -8L-6 20L1 27L7 21L13 28L22 22L23 -4L31 6L31 26C36 40 37 56 37 71Z" fill="url(#${g}v)" ${S}/><path d="M-30 71C-34 52 -33 36 -27 22C-28 40 -24 58 -18 71Z" fill="#0003"/><path d="M4 36L20 33L23 49L7 52Z" fill="#a4562f" ${S}/><path d="M2 39l5 .6M3 46l5 .4M10 32l1 5M17 31l1 5M22 38l4 -.6M23 44l4 -.6" stroke="#e6cfa0" stroke-width="1.5" stroke-linecap="round"/><path d="M-14 -5L-10 22" stroke="#0004" stroke-width="2"/>
  <path d="M46 71L60 4" stroke="${K}" stroke-width="8.6" stroke-linecap="round"/><path d="M46 71L60 4" stroke="#8a5c30" stroke-width="5" stroke-linecap="round"/><path d="M48 62L57 20" stroke="#c08a50" stroke-width="1.4" stroke-linecap="round"/><path d="M26 19C36 1 48 -5 62 -4C76 -2 86 8 91 24C81 13 72 9 60 8C48 7 38 10 26 19Z" fill="url(#${g}i)" ${S}/><path d="M36 7C44 0 52 -1.4 62 -1C72 0 79 5 84 12" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M54 -7L68 -4L65 13L52 11Z" fill="#6b4a2a" ${S}/>
  <path d="M28 12C40 14 46 24 50 36L58 33C64 34 64 46 57 48L46 50C34 46 26 36 24 28Z" fill="url(#${g}f)" ${S}/><path d="M50 36l9 1M49 41l10 1M48 46l8 1" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M-34 24C-42 40 -30 56 -8 57L34 62C42 63 46 58 44 53C42 49 36 49 30 49L-6 42C-14 38 -16 30 -14 22Z" fill="url(#${g}f)" ${S}/><path d="M33 50l10 3M32 55l12 2" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><path d="M-6 42C-8 47 -8 52 -7 57" stroke="#d9a441" stroke-width="5" fill="none"/>
  <path d="M-24 -20H24C32 -14 32 0 20 4H-22C-34 0 -32 -14 -24 -20Z" fill="#5d4a3e"/>
  <path d="M10 -62C10 -88 32 -96 38 -80C41 -68 30 -56 18 -53Z" fill="url(#${g}f)" ${S}/><path d="M17 -62C18 -78 29 -84 33 -76C35 -69 28 -62 20 -58Z" fill="#c98a78"/>
  <path d="M-34 -40C-37 -64 -16 -76 4 -72C22 -69 32 -52 48 -43C57 -38 57 -27 47 -23C34 -17 16 -10 0 -11C-20 -12 -33 -22 -34 -40Z" fill="url(#${g}f)" ${S}/>
  <path d="M-33 -42L-43 -36L-35 -33L-45 -25L-34 -25L-40 -14L-28 -18L-28 -7L-18 -14L-12 -3L-6 -12L2 -2L8 -12C-12 -14 -28 -24 -33 -42Z" fill="url(#${g}f)" ${S}/><path d="M-31 -36C-26 -22 -12 -14 6 -13C-8 -16 -22 -24 -31 -36Z" fill="#fff" opacity=".12"/>
  <path d="M6 -21C20 -24 36 -26 50 -35C54 -30 53 -26 47 -23C34 -17 16 -10 0 -11C-8 -11 -14 -13 -19 -16C-10 -17 -2 -19 6 -21Z" fill="#e2cfb8" opacity=".8"/>
  <path d="M29 -21L31 -6Q35 -4.6 37.4 -8L37.6 -22ZM38 -22L39.4 -10.5Q42.6 -9.6 44.4 -13L44 -24Z" fill="${boss ? '#ffd24a' : '#f1e2a8'}" stroke="${K}" stroke-width="1.7" stroke-linejoin="round"/><path d="M52 -27C44 -21 28 -19 12 -20Q7 -21 5 -25" stroke="${K}" stroke-width="2.3" fill="none" stroke-linecap="round"/>
  <path d="M46 -42C52 -46 60 -41 58 -35C56 -31 49 -32 47 -35Z" fill="#d57f74" ${S}/><path d="M50 -41q3 -1.4 5 .6" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M38 -30L70 -42M39 -28L74 -29M38 -26L68 -16" stroke="#f3e6d2" stroke-opacity=".85" stroke-width="1.3" stroke-linecap="round"/><g fill="${K}"><circle cx="37" cy="-30" r="1.1"/><circle cx="33" cy="-27" r="1.1"/><circle cx="39" cy="-26" r="1.1"/></g>
  <path d="M-22 -54C-34 -86 -72 -84 -72 -62L-61 -59L-69 -52C-64 -36 -42 -32 -24 -36Z" fill="url(#${g}f)" ${S}/><path d="M-28 -52C-36 -72 -58 -74 -63 -63L-52 -57L-60 -51C-54 -41 -40 -39 -29 -42Z" fill="#c98a78"/>
  <g class="meye"><path d="M-1.4 -50.5Q8 -53 16 -43.8C15.6 -37.6 11 -36.6 7 -36.8C1 -37.2 -2.4 -43 -1.4 -50.5Z" fill="${col}" ${S}/><path d="M23.2 -45.8Q28 -53 35 -52.4C36 -45 33.4 -40.6 29.2 -40.6C25.4 -40.8 22.8 -42.8 23.2 -45.8Z" fill="${col}" ${S}/><ellipse cx="10" cy="-43" rx="2.5" ry="4.6" fill="${K}"/><ellipse cx="30.4" cy="-46" rx="1.8" ry="4" fill="${K}"/><circle cx="5.6" cy="-46" r="1.7" fill="#fff"/><circle cx="27.6" cy="-47" r="1.2" fill="#fff"/></g>
  <path d="M-6 -53Q6 -56 17.4 -44M22 -46Q28 -54 37 -54" stroke="${K}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M-28 -57C-29 -80 -12 -87 4 -84C18 -82 25 -73 25 -62Q-2 -72 -28 -57Z" fill="url(#${g}i)" ${S}/><path d="M-32 -54Q-3 -72 29 -61" stroke="${K}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M-32 -54Q-3 -72 29 -61" stroke="${boss ? '#e8b440' : '#8d979f'}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-19 -72Q-13 -79 -5 -80" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M-15 -79C-17 -88 9 -90 10 -81C11 -75 7 -74 6 -78C4 -73 0 -72 -2 -77C-5 -72 -9 -72 -10 -76C-12 -73 -15 -74 -15 -79Z" fill="#f6ead0" ${S}/>
  ${tops.map(([x, y, h]) => can(x, y - 8, h) + wick(x, y - h - 9) + flame(x, y - h - 11, 1.15)).join('')}
  <path d="M-32 -20C-14 -4 14 -4 34 -14C38 -8 36 0 30 4C10 12 -18 8 -34 -4C-38 -10 -36 -17 -32 -20Z" fill="#d9a441" ${S}/><path d="M-26 -10C-10 0 12 0 30 -6" stroke="#8a5f1c" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-20 4C-24 14 -20 24 -24 32L-10 30C-8 22 -10 14 -8 7Z" fill="#d9a441" ${S}/>${boss ? '<circle cx="8" cy="14" r="9" fill="#ffd24a" stroke="#1d130d" stroke-width="2.4"/><circle cx="8" cy="14" r="4.6" fill="none" stroke="#a8741c" stroke-width="2"/>' : ''}</svg>`; };
const DECO = {
  wood: r => '', ore: (r, F) => Array.from({ length: 9 }, () => `<path d="M${(r() * 400) | 0} ${(40 + r() * 80) | 0}l${6 + r() * 6} -5l7 6l-3 8l-9 2Z" fill="${F.c}" opacity=".8"/>`).join(''),
  gold: (r, F) => `<path d="M-10 170Q60 128 130 150T280 142T420 170Z" fill="#8a5f14"/>${Array.from({ length: 34 }, () => `<circle cx="${(r() * 400) | 0}" cy="${(146 + r() * 22) | 0}" r="3.6" fill="${F.c}" opacity="${(.55 + r() * .45).toFixed(2)}"/>`).join('')}`,
  gem: (r, F) => Array.from({ length: 8 }, (_, i) => { const x = 14 + i * 52 + r() * 16, h = 22 + r() * 34; return `<path d="M${x} 170l-9 ${-h * .7}l9 ${-h * .3}l9 ${h * .3}l-2 ${h * .7}Z" fill="${F.c}" opacity=".75"/><path d="M${x} 170l0 ${-h}l9 ${h * .3}l-2 ${h * .7}Z" fill="#fff" opacity=".25"/>`; }).join(''),
  lake: (r, F) => `<path d="M-10 142Q100 132 200 142T420 140V180H-10Z" fill="${F.c}" opacity=".35"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${20 + i * 56} ${150 + (i % 3) * 7}h${20 + r() * 22}" stroke="#dfe8ff" stroke-width="1.6" opacity=".45"/>`).join('')}`,
  fire: (r, F) => `<path d="M-10 156Q60 142 140 154T300 150T420 156V180H-10Z" fill="${F.c}"/><path d="M-10 164Q90 154 190 162T420 164V180H-10Z" fill="#ffd24a" opacity=".8"/>${Array.from({ length: 14 }, () => `<circle class="mspk" style="--d:${(r() * 3).toFixed(1)}s" cx="${(r() * 400) | 0}" cy="150" r="1.8" fill="#ffd9a0"/>`).join('')}` };
// n entrées de galerie dans la paroi (une seule, ou une par réponse d'un carrefour), et la voie qui y mène ; side : l'entrée derrière le kobold
const SPOTS = { 0: [], 1: [[200, 148, 124, 116]], 2: [[104, 140, 112, 102], [296, 140, 112, 102]], 3: [[70, 138, 92, 90], [200, 134, 92, 92], [330, 138, 92, 90]], 4: [[52, 138, 74, 78], [150, 134, 74, 80], [250, 134, 74, 80], [348, 138, 74, 78]] };
export function caveArt(F, seed = 1, cls = '', n = 1, side = false) {
  const r = rng(seed * 7919 + 13), jag = (y, a, k, up) => { let d = `M-10 ${up ? -10 : 180}`; for (let i = 0; i <= k; i++) d += `L${(-10 + i * 420 / k).toFixed(0)} ${(y + (r() - .5) * a * (i % 2 ? 2 : 1)).toFixed(0)}`; return d + `L410 ${up ? -10 : 180}Z`; };
  const S = side ? [[84, 152, 142, 134]] : SPOTS[n], id = `mg${seed}${cls ? 'b' : ''}${n}`;
  const facet = Array.from({ length: 16 }, () => { const x = r() * 400, y = r() * 130, a = 18 + r() * 34; return `<path d="M${x | 0} ${y | 0}l${a | 0} ${(-a * .4) | 0}l${(a * .5) | 0} ${(a * .6) | 0}l${(-a * .9) | 0} ${(a * .5) | 0}Z" fill="${r() < .5 ? '#fff' : '#000'}" opacity="${(.03 + r() * .06).toFixed(3)}"/>`; }).join('');
  return `<svg class="mcave ${cls}" viewBox="0 0 400 170" preserveAspectRatio="${side ? 'xMinYMid' : 'xMidYMid'} slice" aria-hidden="true"><defs><radialGradient id="${id}" cx="${side ? .22 : .5}" cy=".6" r=".8"><stop offset="0" stop-color="${F.c}" stop-opacity=".62"/><stop offset=".45" stop-color="${F.c2}"/><stop offset="1" stop-color="#0b0705"/></radialGradient></defs><rect width="400" height="170" fill="#0b0705"/><rect width="400" height="170" fill="url(#${id})"/>${facet}
    <path d="M-10 180V146Q200 ${S.length ? 126 : 146} 410 146V180Z" fill="#241710"/><path d="${jag(158, 10, 12, false)}" fill="#1a100a"/>${DECO[F.deco](r, F)}<path d="${jag(26, 26, 12, true)}" fill="#0d0805"/>
    ${S.map(([x, y, w, h], i) => mouth(x, y, w, h, F, { bend: S.length < 2 ? 0 : i === 0 ? -1 : i === S.length - 1 ? 1 : 0, lamp: S.length < 4 })).join('')}
    ${S.map(([x, y, w]) => track(side ? 120 : 200, 178, x, y, 24, w * .17)).join('')}</svg>`;
}
// Le Lustre : une bougie rallumée pour chaque douzième du palier en cours
function lustre(k) {
  const n = 12, pos = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + .26; return [150 + Math.cos(a) * 116, 92 + Math.sin(a) * 26, Math.sin(a)]; }).map((p, i) => [...p, i]).sort((a, b) => a[2] - b[2]);
  return `<svg class="mlus" viewBox="0 0 300 146" aria-hidden="true"><path d="M150 0V30M150 30L40 92M150 30L260 92M150 30L110 114M150 30L190 114" stroke="#a87c34" stroke-width="3" fill="none"/><ellipse cx="150" cy="92" rx="116" ry="26" fill="none" stroke="#c9973f" stroke-width="7"/><ellipse cx="150" cy="92" rx="116" ry="26" fill="none" stroke="#ffe09a" stroke-width="1.6"/><circle cx="150" cy="30" r="8" fill="#c9973f"/>
    ${pos.map(([x, y, , i]) => { const on = i < k; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M-6 2h12l-2 5h-8Z" fill="#c9973f"/><rect x="-3.6" y="-12" width="7.2" height="14" fill="${on ? '#fff2d2' : '#5d5344'}"/>${on ? flame(0, -11, .85) : ''}</g>`; }).join('')}</svg>`;
}
const lusK = c => { const m = mineOf(c), nx = D.mine.miles[m.pk], pv = m.pk ? D.mine.miles[m.pk - 1].n : 0; return nx ? Math.floor((m.n - pv) / (nx.n - pv) * 12) : 12; };

/* ---------- Entrée ---------- */
// la tête du kobold, pour le raccourci de la Carte
export const koboldHead = () => `<span class="mqk">${kobold()}</span>`;
const G = { b: '#ffb84a' };
export function mineView(only) {
  const c = UI.enter(), m = mineOf(c), errs = Object.keys(c.errors).length, nx = D.mine.miles[m.pk], pv = m.pk ? D.mine.miles[m.pk - 1].n : 0, rich = m.day?.d === today() ? Math.max(0, RICH - m.day.n) : RICH;
  UI.scene('map');
  frame(G, 'La Mine aux erreurs', `<div class="mnart big">${caveArt(D.mine.floors[0], 5)}<div class="mnk">${kobold()}</div><div class="mbub">${line(c, D.mine.say.thief[0])}</div></div>
    <p class="center mnin">${errs ? `Chaque question que tu as ratée, un kobold l'a emportée au bout d'une bougie. <b>${errs}</b> brûle${errs > 1 ? 'nt' : ''} encore en bas.` : 'Tu as repris toutes tes bougies. En bas, il reste leur or, et des mots à entretenir.'}</p>
    <button class="btn block mgo" data-go>${bare('g_hole_ladder', '#ffe9c4', 24)} Descendre</button>
    <p class="small muted center">${rich ? `Filon riche : encore ${rich} descente${rich > 1 ? 's' : ''} aujourd'hui` : 'Filon maigre jusqu\'à demain : moins de butin et pas de minerai, mais chaque erreur soignée compte'}</p>
    <p class="small center mres">${nugSVG('#8fb3d9', 18)}<span>${ORE} minerais = 1 fer pour le Bastion${oreSum(m.ore) ? `<br><span class="muted">En réserve : <b>${oreSum(m.ore)}</b></span>` : ''}</span></p>
    <div class="panel mlbox">${lustre(lusK(c))}<p class="center"><b>Le Lustre du Bastion</b><br><span class="small muted">${m.n} bougie${m.n > 1 ? 's' : ''} reprise${m.n > 1 ? 's' : ''}${m.deep ? ` · étage ${m.deep} atteint` : ''}</span></p>${nx ? `<div class="bar"><i style="width:${(m.n - pv) / (nx.n - pv) * 100}%"></i></div><p class="small center" style="margin:6px 0 0">À <b>${nx.n}</b> : ${esc(nx.txt)}</p>` : '<p class="small center">Toutes les bougies brillent.</p>'}</div>
    <details class="small mrules"><summary>Les règles de la mine</summary><ul class="how"><li>Une bonne réponse reprend la bougie : l'erreur est soignée.</li><li>Une erreur souffle une de tes bougies. Sans lumière, tu perds la moitié du butin, jamais les erreurs soignées.</li><li>À chaque palier : remonter, ou descendre plus bas, où le butin vaut plus.</li><li>En remontant, tes minerais passent à la fonte : ${ORE} minerais donnent 1 fer pour le Bastion. Ceux qui restent t'attendent pour la prochaine descente.</li><li>Un étage sans erreur rallume une bougie.</li><li>Tous les trois étages, Dent-d'Or garde son trésor.</li></ul></details>`, () => { shut(); UI.home(); });
  $('.cro').classList.add('mine'); $('[data-go]').onclick = () => { sfx('creak'); descend(c, only); };
}
const line = (c, l) => `<span class="km">${esc(l.k)}</span>${trl(c) ? `<span class="tr">${esc(translit(l.k))}</span>` : ''}${hard(c) ? '' : `<small>${esc(l.fr.replace(/ ([!?])/g, '\u00a0$1'))}</small>`}`;

/* ---------- La fonte ---------- */
const oreList = o => Object.entries(o || {}).flatMap(([k, n]) => Array(n).fill(D.mine.finds[k].c));
const furnace = () => { const br = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const X = 14 + x * 19 - (y % 2) * 9, Y = 46 + y * 13; if (X > 4 && X < 116) br.push(`<path d="M${X} ${Y}h17v11h-17Z" fill="#fff" opacity="${((x * 7 + y * 5) % 4) * .022 + .02}"/>`); }
  return `<svg class="mfsvg" viewBox="0 0 132 132" aria-hidden="true"><defs><linearGradient id="fub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d5a45"/><stop offset="1" stop-color="#3c211a"/></linearGradient><radialGradient id="fug" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#fff2b0"/><stop offset=".35" stop-color="#ffb03a"/><stop offset=".75" stop-color="#d9441a"/><stop offset="1" stop-color="#4a120a"/></radialGradient><clipPath id="fuc"><path d="M14 124V74C14 50 34 40 66 40S118 50 118 74V124Z"/></clipPath></defs>
  <path d="M44 14H88L78 44H54Z" fill="#5b646c" stroke="#1d130d" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 10H92V17H40Z" fill="#8b9299" stroke="#1d130d" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M14 124V74C14 50 34 40 66 40S118 50 118 74V124Z" fill="url(#fub)" stroke="#1d130d" stroke-width="2.6"/><g clip-path="url(#fuc)">${br.join('')}</g>
  <path d="M36 124V92C36 76 48 68 66 68S96 76 96 92V124Z" fill="#1a0c07" stroke="#1d130d" stroke-width="2.4"/><path class="mfglow" d="M41 124V93C41 80 51 73 66 73S91 80 91 93V124Z" fill="url(#fug)"/>
  ${[[54, 122, 1.5], [66, 123, 2], [79, 122, 1.4]].map(([x, y, k]) => flame(x, y, k)).join('')}<path d="M8 122H124V130H8Z" fill="#4a4f55" stroke="#1d130d" stroke-width="2.4"/></svg>`; };
const ingot = () => '<svg class="ming" viewBox="0 0 60 34" aria-hidden="true"><path d="M12 6H48L57 28H3Z" fill="#8fb3d9" stroke="#1d130d" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 6H48L45 14H15Z" fill="#d6e6f7"/><path d="M20 19H40" stroke="#54708f" stroke-width="3" stroke-linecap="round"/></svg>';
function forgeHTML(c, had, finds, bars, left) {
  const n = oreSum(finds), fer = D.mine.finds[2], w = `<span class="km">${fer.km}</span>${trl(c) ? ` <i class="tr">${esc(translit(fer.km))}</i>` : ''}${hard(c) ? '' : ' fer'}`;
  return `<div class="panel mforge"><div class="mfur">${furnace()}</div><div class="grow"><b>La fonte</b><div class="oslots">${Array.from({ length: ORE }, () => '<i></i>').join('')}</div>${bars ? '<div class="mings"></div>' : ''}<p class="small">${bars ? `<b>+${bars}</b> ${w} pour le Bastion${left ? `<br><span class="muted">${left} minerai${left > 1 ? 's' : ''} en réserve</span>` : ''}` : `<span class="muted">${n} minerai${n > 1 ? 's' : ''} de plus en réserve. Encore ${ORE - left} pour un lingot de fer.</span>`}</p></div></div>`;
}
// les minerais tombent un à un dans la trémie ; toucher le four va droit au résultat
async function forgeRun(c, had, finds, bars) {
  const box = $('.mforge'); if (!box) return; const A = oreList(had), B = oreList(finds), slots = $$('.oslots i', box), rack = $('.mings', box), fur = $('.mfur', box); let n = 0, skip = c.opts.fx === false || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const put = col => { const s = slots[n % ORE]; s.style.setProperty('--c', col); s.className = 'on'; n++; if (n % ORE) return false; slots.forEach(x => { x.className = ''; }); rack?.insertAdjacentHTML('beforeend', ingot()); return true; };
  A.forEach(put); box.onclick = () => { skip = true; }; if (!skip) await wait(650);
  const pas = Math.max(45, Math.min(130, 1700 / B.length));
  for (const col of B) {
    if (!box.isConnected) return; const last = (n + 1) % ORE === 0;
    if (!skip) { fur.insertAdjacentHTML('beforeend', `<span class="mdrop">${nugSVG(col, 20)}</span>`); const d = fur.lastElementChild; setTimeout(() => d.remove(), 420); await wait(pas); }
    put(col); if (last && !skip) { sfx('bash'); fur.classList.remove('hit'); void fur.offsetWidth; fur.classList.add('hit'); await wait(260); }
  }
}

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
  const R = window.__azkMine = { floor: 1, can: max, max, pot: 0, healed: 0, ok: 0, ko: 0, mats: {}, err: 0, room: 0, rooms: [], done: 0, wind: has(c, 'relight') ? 1 : 0, rev: [], types: [], finds: {}, out: false };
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
    R.ok++; UI.good?.(c); let v = Math.round((8 + L * .5) * (rich ? 1 : .4));
    if (key && c.errors[key]) {
      delete c.errors[key]; R.healed++; m.n++; R.rev.push(key); v *= 2;
      if (c.cls === 'warlock') c.shards = (c.shards || 0) + 1 + (talentFx(c).shardK || 0);
    }
    if (it && !it.key?.startsWith('script.')) memTouch(c, it, true);
    R.pot += v; saveLocal(); const f = Math.min(5, (Math.random() * 3 | 0) + (R.floor >> 1)); if (rich) R.finds[f] = (R.finds[f] || 0) + 1; nugget(rich ? D.mine.finds[f].c : 0); hud();   // filon maigre : une pièce, pas de minerai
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
  // la trouvaille saute dans le sac : une pépite, jamais un mot (il passerait pour la réponse)
  const nugget = col => { const a = $('.mnart'), b = $('.cro'); if (!a || !b) return; const r = a.getBoundingClientRect(), d = document.createElement('div'); d.className = 'mnug'; d.innerHTML = col ? nugSVG(col, 34) : bare('coins', '#ffd24a', 34); const w0 = $('.mnk', a) ? .2 : .5; d.style.left = r.left + r.width * w0 + 'px'; d.style.top = r.top + r.height * .6 + 'px'; const s = $('.mnsack')?.getBoundingClientRect(); if (s) { d.style.setProperty('--dx', s.left + 12 - r.left - r.width * w0 + 'px'); d.style.setProperty('--dy', s.top + 12 - r.top - r.height * .6 + 'px'); } b.append(d); setTimeout(() => { d.remove(); const k = $('.mnsack'); k?.classList.remove('hit'); void k?.offsetWidth; k?.classList.add('hit'); }, 760); };
  // Les kobolds ne coupent jamais une phrase à apprendre : ils attendent la fin de la voix, et se taisent si on est déjà passé à la suite
  let turn = 0, kv = false; const ksay = l => { kv = true; speak(l.k, { voice: 'm' }); };   // kv : c'est un kobold qui parle
  const kob = async (l, late = 0) => { const t = ++turn; await wait(late); await voiceEnd(0); if (late) await wait(250); if (t === turn && !R.out && $('.cro .mbub')) ksay(l); };
  const bub = l => `<div class="mbub" role="button">${line(c, l)}<i>${bare('speaker', '#7a5f36', 17)}</i></div>`, wireBub = l => { const b = $('.mbub'); if (b) b.onclick = () => { turn++; ksay(l); }; };
  // la voix va au bout, sans jamais bloquer la descente
  const heard = (min, max = 8000) => Promise.race([voiceEnd(min), wait(max)]);
  const go = o => ride(floorOf(o?.dive ? R.floor + (o.next || 0) : R.floor), { can: R.can, still: c.opts.fx === false, ...o });
  const good = it => { const a = answerText(it); return a ? `<b>✓</b> <span>${kmHTML(a, UI.ctx(c), it)}${!hard(c) && isKm(a) && it.fr && ['g', 'o', 'd'].includes(it.t) ? `<small>${esc(it.fr)}</small>` : ''}</span>` : ''; };
  const room = (who, say, title, n = 1) => {
    const F = floorOf(R.floor);
    frame({ b: F.c }, `<span class="mfl2">Étage ${R.floor}</span> ${hard(c) ? `<span class="km">${F.km}</span>` : esc(F.fr)}`, `<div class="mntop"></div><div class="mnart">${caveArt(F, R.floor * 9 + R.room, '', n, !!who)}<div class="mdark"></div>${who ? `<div class="mnk in">${kobold(who === 'boss' ? '#ff6a4a' : '#ffd24a', who === 'boss')}</div>` : ''}${say ? bub(say) : ''}</div>${title ? `<p class="center mttl"><b>${title}</b></p>` : ''}<div id="ex"></div><div class="mnfoot"></div>`, quit);
    $('.cro').classList.add('mine'); $('.mfl2').parentElement.title = F.fr; hud(); turn++; kv = false; if (say) { wireBub(say); const t = turn; setTimeout(() => { if (t === turn && !voiceOn()) ksay(say); }, 480); }   // une question à écouter passe d'abord : le kobold se tait, sa bulle reste
  };
  const quit = async () => { if (R.out) return; const k = await modal('<h2>Remonter maintenant ?</h2><p>Tu lâches la moitié du butin pour courir plus vite. Les erreurs soignées restent soignées.</p>', [{ t: 'Remonter', c: 'ghost' }, { t: 'Continuer' }]); if (k === 0) finish('quit'); };
  const next = (label = 'Continuer') => new Promise(ok => { const f = $('.mnfoot'); f.querySelector('[data-n]')?.remove(); f.insertAdjacentHTML('beforeend', `<button class="btn block" data-n>${label}</button>`); const b = $('[data-n]', f); b.onclick = ok; b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  // une question : le rendu habituel des exercices, dans la salle
  const ask = (it, fork) => new Promise(res => {
    const ex = $('#ex'); ex.className = fork ? 'mfork' : ''; window.__azkItem = it; let over = false;
    if (fork) { const n = Math.max(...it.opts.map(o => { const s = it.label?.[o] || o; return Math.max([...s].length * (isKm(s) ? .8 : 1), trl(c) && isKm(o) ? translit(o).length : 0); })); ex.classList.add(it.opts.length <= 3 && n <= 13 && !it.optSay ? 'arch' : 'low'); }
    const done = (ok, info = {}) => {
      if (over) return; over = true; turn++; kv = false; R.types.push(it.t); if (info.silent) return res(true);
      const yes = ok || !!info.skipped; sfx(yes ? 'ok' : 'ko'); yes ? right(info.skipped ? null : it.key, it) : wrong(it.key, it);
      const say = sayOf(it), v = { voice: it.t === 'dlg' ? it.hv || 'f' : it.v || 'f' }; if (say && it.t !== 'cv') speak(say, v);
      if (yes) { const g = good(it); if (!fork && g && !info.skipped) $('.mnfoot').innerHTML = `<div class="mans good">${g}</div>`; return res(true); }
      const a = answerText(it); if (a) $('.mnfoot').innerHTML = `<div class="mans">Réponse : ${kmHTML(a, UI.ctx(c), it)}${it.t === 'dlg' && it.fr && !hard(c) ? `<small>On te disait : « ${esc(it.fr)} »</small>` : ''}</div>`;
      res(false);
    };
    window.__azkAnswer = ok => done(ok, {});
    renderItem(ex, it, { ...UI.ctx(c), peek: () => [it], done, onMiss: () => sfx('hit') });
    if (fork) { const O = $$('.opt', ex), F = floorOf(R.floor), arch = ex.classList.contains('arch'); O.forEach((o, i) => o.insertAdjacentHTML('afterbegin', tunSVG(F, arch && O.length > 1 ? (i === 0 ? -1 : i === O.length - 1 ? 1 : 0) : 0))); }
  });
  /* ---- les salles ---- */
  const ROOMS = {
    // Carrefour : choisir une galerie, c'est répondre
    async fork() {
      const it = takeItem(isFork); if (!it) return ROOMS.thief();
      room(null, null, it.t === 'l' ? 'Une voix monte d\'un tunnel. Lequel prends-tu ?' : 'La voie se sépare. Quel tunnel prends-tu ?', Math.min(4, it.opts.length));
      if (await ask(it, true)) {
        const O = $$('.mfork .opt'), i = Math.max(0, O.findIndex(o => o.classList.contains('ok'))), n = O.length, dir = n < 2 ? 0 : i === 0 ? -1 : i === n - 1 ? 1 : 0, sp = SPOTS[Math.min(4, n)][i];
        O[i]?.classList.add('go'); if (sp) $('.mcave').style.transformOrigin = `${sp[0] / 4}% ${(sp[1] - sp[3] * .4) / 1.7}%`; $('.cro').classList.add('mwalk'); sfx('creak'); await wait(520);
        R.rode = true; return go({ dir, sign: good(it), until: heard(1200), ms: 1500 });
      }
      $('.mnart').classList.add('mfall'); sfx('bash'); blow(); return next(R.can ? 'Faire demi-tour' : 'Il fait noir…');
    },
    // Kobold voleur : il pose une question, n'importe laquelle
    async thief() {
      const it = takeItem(x => !isFork(x)) || takeItem(() => true); if (!it) return;
      room('thief', pick(D.mine.say.thief)); const ok = await ask(it), L2 = pick(ok ? D.mine.say.win : D.mine.say.lose), b = $('.mbub'), k = $('.mnk');
      if (b) { b.outerHTML = bub(L2); wireBub(L2); } k?.classList.add(ok ? 'flee' : 'laugh'); if (ok) sfx('loot'); else blow(); kob(L2, 500); $('.mnart').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return next(ok ? 'Reprendre la bougie' : R.can ? 'Avancer quand même' : 'Il fait noir…');
    },
    // Éboulement : trois étais à poser, vrai ou faux
    async rocks() {
      const W = takeWords(3), pool = [...W, ...S.weak, ...S.W]; if (W.length < 3 || pool.length < 6) return ROOMS.fork(); let bad = 0; const st = [];
      room(null, null, 'Le plafond craque ! Pose trois étais : vrai ou faux ?');
      for (let i = 0; i < 3; i++) {
        const w = W[i], t = Math.random() < .5, o = t ? w : pick(pool.filter(x => x.fr !== w.fr && x.km !== w.km && !same(x.fr, w.fr)).slice(0, 12)), ear = i === 2 && hasAudio(w.km);
        $('#ex').innerHTML = `<div class="mbeams">${[0, 1, 2].map(j => `<i class="${st[j] === undefined ? '' : st[j] ? 'ok' : 'ko'}"></i>`).join('')}</div><div class="mtf">${ear ? `<button class="say big" data-w>${bare('speaker', 'currentColor', 30)}</button>` : `<button class="mnword" data-w>${wd(c, w.km)}</button>`}<span class="meq">=</span><b>${esc(o.fr)}</b></div><div class="mvf"><button class="btn" data-v="1">Vrai</button><button class="btn ghost" data-v="0">Faux</button></div><p class="crmsg"></p>`;
        window.__azkMineOk = t ? 1 : 0; sayWord(w.km); $('[data-w]').onclick = () => sayWord(w.km);
        const v = await new Promise(r => $$('[data-v]').forEach(b => b.onclick = () => r(+b.dataset.v))), ok = !!v === t; st.push(ok); $$('[data-v]').forEach(b => { b.disabled = true; });
        sfx(ok ? 'ok' : 'ko'); word(w, ok); if (!ok) bad++; $(`.mbeams i:nth-child(${i + 1})`).className = ok ? 'ok' : 'ko';
        $('.crmsg').innerHTML = ok ? '<span>L\'étai tient bon.</span>' : `<span>${wd(c, w.km)} = <b>${esc(w.fr)}</b></span>`; $('.crmsg').className = 'crmsg ' + (ok ? 'ok' : 'ko'); if (!ok) sayWord(w.km); await heard(ok ? 750 : 2100, 4000);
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
        })); await heard(700, 4000);
      }
      if (bad > 1) { sfx('bash'); blow(); $('.mask').innerHTML = 'Ton pic a ricoché : une bougie tombe.'; return next(R.can ? 'Continuer' : 'Il fait noir…'); } W.filter(w => !Q.includes(w)).forEach(w => w.key ? S.W.push(w) : 0); await wait(300);
    },
    // Coffre verrouillé : quatre paires à remettre ensemble
    async chest() {
      const W = takeWords(4); if (W.length < 4) return ROOMS.thief(); room(null, null, 'Un coffre oublié. Remets les paires ensemble pour l\'ouvrir.');
      const n = await new Promise(r => { let miss = 0; window.__azkItem = { t: 'p', pairs: W.map(w => [w.km, w.fr]) }; window.__azkAnswer = ok => r(ok ? 0 : 3); renderItem($('#ex'), window.__azkItem, { ...UI.ctx(c), done: () => r(miss), onMiss: () => { miss++; sfx('hit'); } }); });
      if (n < 2) { sfx('loot'); W.forEach(w => word(w, true)); $('#ex').innerHTML = `<div class="center mchest">${icon('g_open_treasure_chest', { size: 110, color: '#ffd24a' })}</div>`; return heard(1100, 4000); }
      W.slice(2).forEach(w => word(w, true)); W.slice(0, 2).forEach(wrongWord); blow(); return next(R.can ? 'La serrure cède quand même' : 'Il fait noir…');
    },
    // Dent-d'Or : quatre coups, avec toutes sortes de questions
    async boss() {
      const say = pick(D.mine.say.boss); let hp = 4; UI.scene('boss');
      while (hp > 0 && R.can > 0) {
        const it = takeItem(() => true); if (!it) break; room('boss', hp === 4 ? say : null, `Dent-d'Or ${'●'.repeat(hp)}${'○'.repeat(4 - hp)}`);
        if (await ask(it)) { hp--; sfx('hit'); $('.mnk').classList.add('ouch'); if (hp) await heard(1200); } else { blow(); await next(R.can ? 'Encore !' : 'Il fait noir…'); }
      }
      UI.scene('dungeon'); if (!R.can) return; const l = D.mine.say.bosslose[0]; $('.mbub')?.remove(); $('.mnart').insertAdjacentHTML('beforeend', bub(l)); wireBub(l); $('.mnk')?.classList.add('flee'); kob(l, 500); sfx('epic');
      const v = Math.round((60 + L * 5) * (rich ? 1 : .4)); R.pot += v; hud(); return next('Prendre son trésor');
    } };
  const same = (a, b) => a.split(/[,(]/)[0].trim() === b.split(/[,(]/)[0].trim();
  const word = (w, ok) => { if (ok) right(w.key, null); else wrong(w.key, null); if (w.k) memAnswer(c, w.k, ok); }, wrongWord = w => { wrong(w.key, null); if (w.k) memAnswer(c, w.k, false); };
  const plan = f => { const P = ['fork', 'thief', pick(['rocks', 'vein']), pick(['fork', 'thief', 'chest'])]; const o = shuffle(P); return f % 3 === 0 ? [...o, 'boss'] : o; };
  async function run() {
    await go({ dive: true, ms: 1700 }); if (R.out) return;
    while (R.can > 0) {
      R.rooms = plan(R.floor); R.err = 0;
      for (R.room = 0; R.room < R.rooms.length && R.can > 0; R.room++) { if (R.out) return; R.rode = false; await ROOMS[R.rooms[R.room]](); if (R.out) return; turn++; if (!R.rode && R.can > 0 && R.room < R.rooms.length - 1) await go({ until: kv ? null : heard(0, 3500) }); if (R.out) return; }   // la phrase en cours se termine dans le tunnel
      if (R.can <= 0) break; R.done = R.floor; const x = await landing(); if (R.out) return; if (!x) return finish('up'); R.floor++; await go({ dive: true, ms: 1700 }); if (R.out) return;
    }
    finish('dark');
  }
  /* ---- palier : remonter, ou plus bas ---- */
  const landing = () => new Promise(res => {
    const f = R.floor, F = floorOf(f), N = floorOf(f + 1), relight = !R.err && R.can < R.max; if (relight) R.can++;
    const mt = rich ? { [f % 3 === 0 ? 'scroll' : f % 2 ? 'iron' : 'stone']: f % 3 === 0 ? 2 : 1 } : {}; Object.entries(mt).forEach(([k, v]) => { R.mats[k] = (R.mats[k] || 0) + v; }); if (f > m.deep) { m.deep = f; saveLocal(); }
    sfx(R.err ? 'loot' : 'epic'); const oreR = oreSum(m.ore), oreN = oreR + oreSum(R.finds), bars = Math.floor(oreN / ORE), now = Math.round(R.pot * multOf(f)), then = Math.round(R.pot * multOf(f + 1));
    frame({ b: F.c }, `Palier ${f}`, `<div class="mntop"></div><div class="mnart shaft">${caveArt(N, f * 31, '', 0)}<div class="mdark"></div><div class="mlift">${bare('g_hole_ladder', '#ffe09a', 96)}</div></div>
      <p class="center">${R.err ? `${R.err} erreur${R.err > 1 ? 's' : ''} à cet étage.` : relight ? '<b style="color:#ffe09a">Étage sans erreur : une bougie se rallume !</b>' : '<b style="color:#ffe09a">Étage sans erreur !</b>'} <span class="muted">${R.healed} bougie${R.healed > 1 ? 's' : ''} reprise${R.healed > 1 ? 's' : ''}.</span></p>
      ${Object.keys(R.finds).length ? `<div class="mfinds"><small>Dans ton sac</small>${Object.entries(R.finds).map(([k, n]) => { const o = D.mine.finds[k]; return `<span>${nugSVG(o.c, 20)}<b>${n}</b> <span class="km">${o.km}</span>${trl(c) ? ` <i class="tr">${esc(translit(o.km))}</i>` : ''}${hard(c) ? '' : ` ${esc(o.fr)}`}</span>`; }).join('')}<small>${oreN} minerai${oreN > 1 ? 's' : ''}${oreR ? ` avec ta réserve` : ''} : ${bars ? `${bars} lingot${bars > 1 ? 's' : ''} de fer à la fonte` : `encore ${ORE - oreN} pour un lingot de fer`}</small></div>` : ''}
      <button class="mchoice up" data-up>${bare('g_mine_wagon', '#8be59a', 40)}<span><b>Remonter</b><small>avec ${money(now)}${matTxt(bars ? { ...R.mats, iron: (R.mats.iron || 0) + bars } : R.mats)}</small></span></button>
      <button class="mchoice down" data-down style="--nc:${N.c}">${bare('g_hole_ladder', N.c, 40)}<span><b>Étage ${f + 1} : ${hard(c) ? `<span class="km">${N.km}</span>` : esc(N.fr)}</b><small>ton sac vaudrait ${money(then)}${(f + 1) % 3 === 0 ? ' · Dent-d\'Or t\'y attend' : ''}</small></span></button>
      <p class="small muted center">${R.can === 1 ? 'Il ne te reste qu\'une bougie. Si elle s\'éteint, tu perds la moitié du sac.' : `Encore ${R.can} bougies pour voir clair.`}</p>`, quit);
    $('.cro').classList.add('mine'); R.rooms = []; hud(); $('[data-up]').onclick = () => res(false); $('[data-down]').onclick = () => { sfx('creak'); res(true); };
  });
  const matTxt = o => Object.entries(o).map(([k, v]) => `, ${v} ${D.bastion.materials[k].name.toLowerCase()}`).join('');
  /* ---- retour à l'air libre ---- */
  async function finish(how) {
    if (R.out) return; R.out = true; const deep = Math.max(1, R.done), keep = how === 'up' ? multOf(deep) : .5, cp = Math.round(R.pot * keep), G2 = [];
    if (how === 'dark') { const l = D.mine.say.dark[0]; frame({ b: '#3a2a1a' }, 'Plus de lumière', `<div class="mnart night"><div class="meyes">${Array.from({ length: 7 }, (_, i) => `<i style="left:${8 + i * 13}%;top:${20 + (i * 37) % 55}%;--d:${i * .4}s"></i>`).join('')}</div><div class="mbub">${line(c, l)}</div></div><p class="center">Tu remontes à tâtons. La moitié du sac est restée en bas, mais tes erreurs soignées restent soignées.</p><button class="btn block" data-n>Remonter à l'air libre</button>`, () => $('[data-n]').click()); $('.cro').classList.add('mine'); sfx('roar'); kob(l, 300); await new Promise(r => { $('[data-n]').onclick = r; }); }
    if (how !== 'up') Object.keys(R.mats).forEach(k => { R.mats[k] = Math.floor(R.mats[k] / 2); });
    // la moitié du sac reste en bas, minerais compris
    if (how !== 'up') { let drop = Math.ceil(oreSum(R.finds) / 2); Object.keys(R.finds).forEach(k => { const x = Math.min(R.finds[k], drop); drop -= x; R.finds[k] -= x; }); }
    const had = { ...(m.ore || {}) }, bars = smelt(m, R.finds); if (bars) R.mats.iron = (R.mats.iron || 0) + bars;
    c.copper += cp; const mats = giveMats(c, R.mats); c._healed = R.healed; c._rev = R.rev;
    const out = UI.finish(c, { healed: R.healed, ok: R.ok, ko: R.ko, floors: how === 'up' ? R.done : how === 'quit' ? 0 : Math.max(0, R.done - 1), types: R.types });
    const pk0 = m.pk; while (m.pk < D.mine.miles.length && m.n >= D.mine.miles[m.pk].n) { const x = D.mine.miles[m.pk++]; if (x.cp) c.copper += Math.round(x.cp * L * copperMult(c)); if (x.mats) giveMats(c, x.mats); G2.push(x); }
    saveLocal(); sfx(how === 'up' ? 'win' : 'loot'); const nx = D.mine.miles[m.pk], left = Object.keys(c.errors).length;
    frame(G, how === 'up' ? (R.done >= 3 ? 'Belle remontée !' : 'De retour à l\'air libre') : 'De retour à l\'air libre', `<div class="mlbox win">${lustre(m.pk > pk0 ? 12 : lusK(c))}</div>
      <p class="center mbig"><b>${R.healed}</b> bougie${R.healed > 1 ? 's' : ''} reprise${R.healed > 1 ? 's' : ''}<br><small class="muted">${left ? `il en reste ${left} en bas` : 'il n\'en reste plus une seule !'}</small></p>
      ${G2.map(x => `<div class="flawless mmile">${bare('g_candles', '#ffd24a', 26)} <b>Le Lustre, ${x.n} bougies :</b> ${esc(x.txt)}</div>`).join('')}
      ${oreSum(R.finds) ? forgeHTML(c, had, R.finds, bars, oreSum(m.ore)) : ''}
      <div class="panel rgain"><div class="row"><b class="xpg">+${xpf(out.xp)} XP</b><span class="grow"></span><b>${money(cp)}</b></div>${Object.entries(mats).map(([k, v]) => `<p class="small">${bare(D.bastion.materials[k].icon, D.bastion.materials[k].color, 18)} +${v} ${esc(D.bastion.materials[k].name.toLowerCase())}</p>`).join('')}${out.html}</div>
      ${nx && !G2.length ? `<p class="small muted center">Encore ${nx.n - m.n} pour : ${esc(nx.txt)}</p>` : ''}
      <button class="btn block" data-n>Continuer</button>${left ? '<button class="btn ghost block" data-again style="margin-top:8px">Redescendre</button>' : ''}`, () => { shut(); UI.home(); });
    $('.cro').classList.add('mine'); forgeRun(c, had, R.finds, bars); $('[data-n]').onclick = () => { shut(); UI.home(); }; $('[data-again]')?.addEventListener('click', () => mineView(only));
  }
  run();
}
const wd = (c, km) => `<span class="km">${esc(km)}</span>${trl(c) ? `<span class="tr">${esc(translit(km))}</span>` : ''}`;
