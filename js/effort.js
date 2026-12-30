// L'Effort de guerre : chaque lundi, l'intendant du Fort cénarien commande trois caisses de plats et de bandages, en khmer.
// Trois temps par caisse : comprendre la commande (on note, rien ne sort du garde-manger), remplir la caisse article par article, livrer.
// 30 caisses livrées ouvrent le Gong du Scarabée, et le Char d'assaut qiraji noir. Textes et paliers : data/wow/effort.json.
// Sauvegarde : c.we = { wk, L: [{ k: 'lu'|'ou'|'dv', w: [[clé du sac, n]…], y, z, q, sh, err, ok, in: { clé: déjà déposé }, done }], box, back: rendu le lundi, n: caisses livrées, got: paliers reçus, gong }
import { D, me, saveLocal, featOpen, modeOf, copperMult, curUnit, giveMats, giveTokens, dishById, profOf } from './game.js';
import { $, $$, esc, shuffle, sfx, speakSeq, stopSeq, hasAudio, translit, modal } from './core.js';
import { icon } from './icons.js';
import { frame, shut, weekId } from './craft.js';
import { known, dimg, bimg, have, dishRar, openDish } from './prof.js';
import { openReward, G as LG, coin } from './loot.js';

let UI = {}, CR = null;
export const setEffortUI = o => { UI = o; };
const E = () => D.effort, bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), wait = ms => new Promise(r => setTimeout(r, ms));
const hard = c => modeOf(c) === 'hard', trl = c => !!c.opts?.translit && !hard(c), calm = () => me()?.opts?.fx === false || matchMedia('(prefers-reduced-motion:reduce)').matches;
const FR = { b: '#e0a04a' }, KIND = { lu: ['Commande écrite', 'quest'], ou: ['Commande criée', 'speaker'], dv: ['La devinette', 'w_light_bulb'] };
const pick = a => a[Math.random() * a.length | 0], s = n => n > 1 ? 's' : '';

/* ---------- Règles ---------- */
const cooks = c => D.prof.dishes.filter(d => d.km && !d.bg && known(c, d)), bands = c => featOpen(c, 'aid') ? D.prof.bandages.filter(b => profOf(c).firstaid.rec?.includes(b.id)) : [];
export const effortOn = c => !!E() && featOpen(c, 'effort');
const shard = (c, k) => { const m = E().miles.find(x => x.shard === k); return (c.we?.n || 0) >= m.n; };
// ce que paie une caisse : à peu près une quête neuve à trois étoiles, en pièces d'argent entières dès que la somme le permet
const wage = (c, k = 1) => { const u = curUnit(c), i = u ? D.units.findIndex(x => x.id === u.id) : -1, v = 120 * (i < 0 ? D.units.length : i + 1) * UI.goldK * copperMult(c) * (shard(c, 'b') ? 1.25 : 1) * k; return Math.round(v / 100) * 100; };
export const effortPay = c => coin(wage(c));
const nb = t => t.replace(/ ([:;!?»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const MATS = { lu: { wood: 4 }, ou: { stone: 4 }, dv: { iron: 2 } };
const stock = (c, k) => c.bag[k] || 0;
// Ce qui est déjà dans la caisse, ce qui peut partir, et ce qu'on rend au garde-manger
const inBox = (o, k) => o.in?.[k] || 0, covered = (c, o) => !!o.ok && o.w.every(([k, n]) => stock(c, k) >= n - inBox(o, k));
const putIn = (c, o, k) => { const n = Math.min(stock(c, k), (o.w.find(x => x[0] === k)?.[1] || 0) - inBox(o, k)); if (n > 0) { c.bag[k] -= n; o.in = { ...o.in, [k]: inBox(o, k) + n }; saveLocal(); } return n; };
const takeOut = (c, o, keep = {}) => { const R = {}; Object.entries(o.in || {}).forEach(([k, n]) => { const r = n - Math.min(n, keep[k] || 0); if (r) { c.bag[k] = stock(c, k) + r; R[k] = r; o.in[k] = n - r; } }); return R; };
const ings = k => dishById(k.slice(5)).pantry;
const fits = (o, k) => k.startsWith('dish_') && ings(k).includes(o.y) && !ings(k).includes(o.z);

export function effort(c) {
  const w = c.we = c.we || { n: 0, got: [] }, wk = weekId();
  if (!w.wk || new Date(w.wk) < new Date(wk)) {   // la toute première commande, prise en fin de semaine, reste jusqu'au dimanche suivant
    const late = !w.wk && [5, 6, 0].includes(new Date().getDay()), d = new Date(wk); if (late) d.setDate(d.getDate() + 7);
    (w.L || []).forEach(o => { if (!o.done) Object.entries(takeOut(c, o)).forEach(([k, n]) => { w.back = w.back || {}; w.back[k] = (w.back[k] || 0) + n; }); });   // une caisse jamais partie rend ses plats
    w.wk = d.toDateString(); w.L = draw(c); w.box = false; saveLocal();
  }
  if (!w.L.length && cooks(c).length) { w.L = draw(c); saveLocal(); }   // première recette apprise en cours de semaine
  return w;
}
// Tirage : de préférence ce qui dort déjà au garde-manger, puis ce qui se cuisine sans attendre un poisson rare
function draw(c) {
  const R = cooks(c), B = bands(c); if (!R.length) return [];
  const val = d => .3 + Math.min(4, stock(c, 'dish_' + d.id)) * 2 + Math.min(3, have(c, d)) + (dishRar(d) > 1 ? 0 : 1), used = new Set();
  const one = L => { const P = L.filter(d => !used.has(d.id)), Q = P.length ? P : L; let r = Math.random() * Q.reduce((a, d) => a + val(d), 0); const d = Q.find(x => (r -= val(x)) < 0) || Q[0]; used.add(d.id); return d; };
  const cap = (d, n) => dishRar(d) > 1 ? Math.min(n, Math.max(1, stock(c, 'dish_' + d.id) + have(c, d))) : n;
  const shelf = keys => { const D1 = keys.filter(k => k.startsWith('dish_')), more = shuffle(R.map(d => 'dish_' + d.id).filter(k => !D1.includes(k))).sort((a, b) => (stock(c, b) > 0) - (stock(c, a) > 0)).slice(0, Math.max(0, 8 - D1.length)); return [...shuffle([...D1, ...more]), ...B.map(b => b.id)]; };
  const a = one(R), w1 = [['dish_' + a.id, cap(a, 2 + (Math.random() * 2 | 0))]]; if (B.length) w1.push([pick(B).id, 1 + (Math.random() * 2 | 0)]);
  const b = one(R), w2 = [['dish_' + b.id, cap(b, R.length > 1 ? 1 + (Math.random() * 2 | 0) : 2)]]; if (R.length > 1) { const e = one(R.filter(d => d !== b)); w2.push(['dish_' + e.id, cap(e, 3 - w2[0][1])]); }
  // devinette : un ingrédient obligatoire, un ingrédient interdit ; l'interdit doit écarter au moins un autre plat, si le livre le permet
  const t = one(R), Y = shuffle(t.pantry), all = [...new Set(R.flatMap(d => d.pantry))], cut = y => all.filter(z => !t.pantry.includes(z) && R.some(d => d.pantry.includes(y) && d.pantry.includes(z)));
  const y = Y.find(x => cut(x).length) || Y[0], z = pick(cut(y).length ? cut(y) : all.filter(x => !t.pantry.includes(x)).length ? all.filter(x => !t.pantry.includes(x)) : Object.keys(E().without).filter(x => D.prof.pantry[x] && !D.prof.pantry[x][2] && !t.pantry.includes(x)));
  return [{ k: 'lu', w: w1, sh: shelf(w1.map(x => x[0])), err: 0 }, { k: 'ou', w: w2, sh: shelf(w2.map(x => x[0])), err: 0 }, { k: 'dv', y, z, q: 2, w: [], sh: R.map(d => 'dish_' + d.id), err: 0 }];
}

const until = w => { const d = new Date(w.wk); d.setDate(d.getDate() + 7); return d - Date.now() > 6048e5 ? d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'lundi'; };

/* ---------- La commande, en khmer et en français ---------- */
const kmOf = k => k.startsWith('dish_') ? dishById(k.slice(5)) : D.prof.bandages.find(b => b.id === k);
const parts = o => o.k === 'dv' ? [E().any[o.q], E().with[o.y], E().without[o.z]] : [E().need, ...o.w.flatMap(([k, n], i) => [...(i && i === o.w.length - 1 ? [E().and] : []), E().qty[k][n - 1]])];
const text = o => o.k === 'dv' ? `${parts(o)[0]}។ ${parts(o)[1]} ${parts(o)[2]}។` : parts(o).join(' ') + '។';
const ingFr = k => D.prof.pantry[k][1];
const some = k => ({ oil: 'de l\'huile', salt: 'du sel', flour: 'de la farine', water: 'de l\'eau', ginger: 'du gingembre', lemongrass: 'de la citronnelle', pepper: 'du poivre', garlic: 'de l\'ail', potato: 'de la pomme de terre', carrot: 'de la carotte', egg: 'de l\'œuf', chili: 'du piment', shallot: 'de l\'échalote', banana: 'une feuille de bananier', lime: 'du citron vert', sugar: 'du sucre', coconut: 'du lait de coco', rice: 'du riz', fishsauce: 'de la sauce de poisson' }[k] || ingFr(k));
const french = o => o.k === 'dv' ? `Il nous faut ${o.q} plats. Avec ${some(o.y)}, mais sans ${ingFr(o.z)}.` : `Il nous faut ${o.w.map(([k, n]) => `${n}\u00a0×\u00a0${kmOf(k).gloss}`).join(o.w.length > 2 ? ', ' : ' et ')}.`;
const say = (L, on, slow) => speakSeq(L.map(x => [x, 'm']), on, { slow });
const voiced = o => parts(o).every(x => hasAudio(x, 'm'));
const tr = (c, km) => trl(c) ? `<span class="tr">${esc(translit(km))}</span>` : '';
const line = (c, l) => `<span class="km">${esc(l.k)}</span>${tr(c, l.k)}${hard(c) ? '' : `<small>${esc(l.fr.replace(/ ([!?])/g, '\u00a0$1'))}</small>`}`;
const art = (k, w) => k.startsWith('dish_') ? dimg(dishById(k.slice(5)), w) : bimg(k, Math.round(w * .82));

/* ---------- Dessins ---------- */
// la caisse : vide, commande comprise, ou scellée
let uid = 0;
export function crateSVG(st, w = 96) {
  const g = 'cr' + ++uid, bd = (x, y, W, H) => `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2.4" fill="url(#${g}w)" stroke="#1d0f05" stroke-width="2.4"/>`;
  const nail = (x, y) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#2a1606"/>`, lid = st === 2;
  return `<svg class="wcr s${st}" viewBox="0 0 120 104" width="${w}" aria-hidden="true"><defs><linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f4c"/><stop offset="1" stop-color="#8a5526"/></linearGradient><linearGradient id="${g}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0e06"/><stop offset="1" stop-color="#4a2c14"/></linearGradient></defs>
  <ellipse cx="60" cy="98" rx="52" ry="5" fill="#000" opacity=".35"/>
  ${lid ? '' : `<path d="M14 36L24 20H96L106 36Z" fill="url(#${g}i)" stroke="#1d0f05" stroke-width="2.4" stroke-linejoin="round"/>${st === 1 ? '<g><path d="M40 8L80 5L84 34H44Z" fill="#f5e6bf" stroke="#6b4a1c" stroke-width="2" stroke-linejoin="round"/><path d="M48 14L74 12M49 20L76 18M50 26L68 25" stroke="#8a6d3b" stroke-width="2.4" stroke-linecap="round"/></g>' : ''}`}
  ${bd(12, 36, 96, 19)}${bd(12, 55, 96, 19)}${bd(12, 74, 96, 19)}<path d="M20 40L34 38M50 45H76M22 64H50M70 60H98M30 83H64M78 86H100" stroke="#5e3514" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>
  ${bd(12, 36, 13, 57)}${bd(95, 36, 13, 57)}${nail(18.5, 42)}${nail(18.5, 87)}${nail(101.5, 42)}${nail(101.5, 87)}
  ${lid ? `<path d="M6 36L18 22H102L114 36Z" fill="url(#${g}w)" stroke="#1d0f05" stroke-width="2.6" stroke-linejoin="round"/><path d="M34 22L28 36M60 22V36M86 22L92 36" stroke="#1d0f05" stroke-width="2"/><path d="M52 22H68V93H52Z" fill="#a3232c" opacity=".92"/><path d="M52 22V93M68 22V93" stroke="#e8b23a" stroke-width="2"/>` : ''}
  <g transform="translate(60 65)">${st === 2 ? '<circle r="17" fill="#c22f2a" stroke="#4a0d0a" stroke-width="2.6"/>' : '<circle r="15" fill="none" stroke="#5e3514" stroke-width="2.4"/>'}<g fill="${st === 2 ? '#ffd98a' : '#5e3514'}"><ellipse cy="2" rx="6" ry="8"/><path d="M-3 -5Q0 -12 3 -5Z"/><path d="M-6 -1L-11 -5M6 -1L11 -5M-6 4L-11 6M6 4L11 6M-5 8L-8 12M5 8L8 12" stroke="${st === 2 ? '#ffd98a' : '#5e3514'}" stroke-width="1.8" stroke-linecap="round"/></g></g></svg>`;
}
const SHC = { r: ['#ff5a3a', '#7a1408'], b: ['#4a9bff', '#0d2c6a'], g: ['#4fd06a', '#0c4a1c'] };
const gem = (k, on, x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})">${on ? `<circle r="2.1" fill="${SHC[k][0]}" opacity=".28" class="wgl"/>` : ''}<path d="M0 -1.3L.8 -.35L.5 1.1L0 1.45L-.5 1.1L-.8 -.35Z" fill="${on ? SHC[k][0] : '#2b1d12'}" stroke="${on ? '#fff3bf' : '#5e4526'}" stroke-width=".16"/>${on ? '<path d="M0 -1.3L.1 1.3L-.8 -.35Z" fill="#fff" opacity=".45"/>' : ''}</g>`;
export const shardSVG = (k, w = 110) => `<svg viewBox="-3 -3 6 6" width="${w}" style="overflow:visible" aria-hidden="true">${gem(k, true, 0, 0, 1.5)}</svg>`;
// le scarabée gravé (dessin original) : disque du soleil, élytres rayés, ailes à trois rangs de plumes, six pattes, deux cornes
const relief = (c1, c2, w = 2.4) => { const wing = k => `<g transform="scale(${k} 1)"><path d="M15 -6C30 -24 52 -27 72 -21C70 -13 66 -9 61 -7C64 -5 65 -2 64 2C58 5 53 5 49 5C51 8 51 11 49 14C38 17 26 14 16 9Z"/><path d="M26 -11C40 -16 52 -14 61 -7M22 0C34 -3 42 0 49 5" fill="none"/><path d="M12 -16L25 -31L36 -30M17 14L33 23L33 34M11 27L21 38L17 47" fill="none" stroke="${c2}" stroke-width="${w * 2.6}"/><path d="M12 -16L25 -31L36 -30M17 14L33 23L33 34M11 27L21 38L17 47" fill="none" stroke="${c1}" stroke-width="${w * 1.1}"/></g>`;
  return `<g fill="${c1}" stroke="${c2}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${wing(1)}${wing(-1)}<path d="M0 -12C17 -12 21 2 18 18C16 30 8 39 0 42C-8 39 -16 30 -18 18C-21 2 -17 -12 0 -12Z"/><path d="M-19 -4C-18 -20 -9 -25 0 -25C9 -25 18 -20 19 -4C8 -9 -8 -9 -19 -4Z"/><path d="M-8 -24C-9 -31 -5 -35 0 -35C5 -35 9 -31 8 -24Z"/><path d="M-5 -34C-12 -38 -14 -45 -10 -50M5 -34C12 -38 14 -45 10 -50" fill="none"/><circle cy="-50" r="8.5"/><path d="M0 -10V41M-9 -9C-13 8 -11 24 -5 36M9 -9C13 8 11 24 5 36" fill="none"/></g>`; };
const gongSVG = (w = 150) => `<svg class="wgong" viewBox="0 0 160 170" width="${w}" aria-hidden="true"><defs><radialGradient id="wgg" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff0b0"/><stop offset=".35" stop-color="#e0a63a"/><stop offset=".8" stop-color="#8a5414"/><stop offset="1" stop-color="#4a2a08"/></radialGradient></defs>
  <path d="M14 166V22M146 166V22" stroke="#5a2a14" stroke-width="11" stroke-linecap="round"/><path d="M4 24Q80 2 156 24" stroke="#7a3a1a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M6 21Q80 0 154 21" stroke="#e8b23a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 166H28M132 166H156" stroke="#3a1a0a" stroke-width="9" stroke-linecap="round"/>
  <g class="wgd"><path d="M52 18L58 44M108 18L102 44" stroke="#c22f2a" stroke-width="5"/><circle cx="80" cy="92" r="55" fill="url(#wgg)" stroke="#3a1e06" stroke-width="4"/><circle cx="80" cy="92" r="44" fill="none" stroke="#6b3f0c" stroke-width="2.4" opacity=".7"/><g transform="translate(80 92) scale(.56)">${relief('#d9a23a', '#5a3408', 2.4)}</g></g></svg>`;
// Silithus au couchant : le mur, le gong, le camp, et les trois caisses de la semaine
function campSVG(c, w) {
  const n = w.n, k = Math.min(1, n / 30), on = q => shard(c, q), A = c.faction !== 'H', cr = (i, x, y, z) => { const o = w.L[i]; return `<svg x="${x}" y="${y}" width="${z}" height="${z * .87}" viewBox="0 0 120 104">${crateSVG(o?.done ? 2 : o?.ok ? 1 : 0).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`; };
  const spire = (x, h, b) => `<path d="M${x} 128C${x + b * .1} ${128 - h * .6} ${x + b * .5} ${128 - h * .7} ${x + b * .55} ${128 - h}C${x + b * .72} ${128 - h * .6} ${x + b * .9} ${128 - h * .5} ${x + b} 128Z" fill="#5a2436"/>`;
  return `<svg class="wcamp" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1440"/><stop offset=".5" stop-color="#8f3238"/><stop offset=".85" stop-color="#f08a3c"/><stop offset="1" stop-color="#ffd07a"/></linearGradient>
    <linearGradient id="wwl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d59a55"/><stop offset="1" stop-color="#7a4322"/></linearGradient><linearGradient id="wdr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e4a72"/><stop offset="1" stop-color="#2a1c3c"/></linearGradient>
    <linearGradient id="wsd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a45"/><stop offset="1" stop-color="#6b3418"/></linearGradient><radialGradient id="wsn"><stop offset="0" stop-color="#fff2c0"/><stop offset=".25" stop-color="#ffd07a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="220" fill="url(#wsky)"/>${[[30, 20], [92, 36], [150, 14], [214, 30], [330, 18], [372, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}<circle cx="70" cy="112" r="74" fill="url(#wsn)"/>
    ${spire(4, 62, 44)}${spire(36, 40, 30)}${spire(112, 48, 34)}
    <g class="wbug"><path d="M0 0q7 -9 14 0q7 -9 14 0q-7 -3 -14 2q-7 -5 -14 -2Z" fill="#2b1018"/></g><g class="wbug b"><path d="M0 0q5 -6 10 0q5 -6 10 0q-5 -2 -10 1.4q-5 -3.4 -10 -1.4Z" fill="#2b1018"/></g>
    <path d="M150 160V66L166 58L174 66V50L192 42L204 50H336L348 42L366 50V66L374 58L392 66H400V160Z" fill="url(#wwl)" stroke="#3a1c0c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M150 82H400M150 104H204M336 104H400M150 128H204M336 128H400" stroke="#3a1c0c" stroke-width="2" opacity=".45"/>${[[162, 92], [186, 116], [356, 92], [382, 116], [170, 142], [366, 142]].map(([x, y]) => `<path d="M${x} ${y}l6 -5l6 5l-6 5Z" fill="#3d2a5c" stroke="#e8b23a" stroke-width="1.4"/>`).join('')}
    <path d="M206 160V78Q206 52 270 52Q334 52 334 78V160Z" fill="#3a1c0c"/><path d="M212 160V80Q212 58 270 58Q328 58 328 80V160Z" fill="url(#wdr)" stroke="#e8b23a" stroke-width="2.6"/>
    <g transform="translate(270 112) scale(.8)">${relief('#caa04a', '#3a2408', 2)}</g>
    <path d="M270 58V160" stroke="#ffe9a0" stroke-width="${(1 + k * 4).toFixed(1)}" opacity="${(.12 + k * .8).toFixed(2)}" class="wcrack"/>${k ? `<path d="M270 58V160" stroke="#ffcf5a" stroke-width="${(4 + k * 16).toFixed(1)}" opacity="${(k * .3).toFixed(2)}"/>` : ''}
    ${gem('r', on('r'), 236, 69, 5)}${gem('b', on('b'), 270, 66, 5.6)}${gem('g', on('g'), 304, 69, 5)}
    <path d="M0 150Q60 132 130 146T280 150T400 144V220H0Z" fill="url(#wsd)"/><path d="M0 176Q90 158 190 174T400 168V220H0Z" fill="#8a4a24"/>
    <g><path d="M8 170L42 116L78 170Z" fill="${A ? '#2f5bb8' : '#a3232c'}" stroke="#1d0f05" stroke-width="2.6" stroke-linejoin="round"/><path d="M42 116L52 170H32Z" fill="#1d0f05"/><path d="M42 116L60 170H78Z" fill="#000" opacity=".2"/><path d="M42 116V98" stroke="#1d0f05" stroke-width="3"/><path class="wflag" d="M42 98q12 -6 24 0v13q-12 -6 -24 0Z" fill="${A ? '#e8b23a' : '#1d0f05'}" stroke="#1d0f05" stroke-width="2"/></g>
    <svg x="92" y="106" width="66" height="70" viewBox="0 0 160 170">${gongSVG().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
    ${[[196, 132], [344, 132]].map(([x, y]) => `<path d="M${x} ${y + 34}V${y}" stroke="#2a1606" stroke-width="5"/><g transform="translate(${x} ${y})"><circle r="17" fill="#ff9a2a" opacity=".22"/><path class="wfl" d="M0 4C-8 -2 -6 -10 0 -20C6 -10 8 -2 0 4Z" fill="#ff9a2a"/><path class="wfl" d="M0 3C-4 -1 -3 -6 0 -12C3 -6 4 -1 0 3Z" fill="#fff2b0"/></g>`).join('')}
    ${cr(0, 160, 158, 62)}${cr(1, 234, 162, 62)}${cr(2, 308, 157, 62)}</svg>`;
}

/* ---------- L'écran ---------- */
const home = () => { stopSeq(); shut(); UI.home(); };
const milePc = n => { const M = E().miles, i = M.findIndex(m => n < m.n); if (i < 0) return 100; const a = i ? M[i - 1].n : 0; return (n - a) / (M[i].n - a) * 100; };
// Une caisse, trois étapes affichées en haut de sa carte : comprendre, remplir, livrer. Une ligne par article, avec ce qui est dans la caisse, ce qu'on a, ce qui manque.
function rowHTML(c, o, i, k, n, full) {
  const put = inBox(o, k), left = n - put, has = Math.min(stock(c, k), left), miss = left - has, dish = k.startsWith('dish_');
  const st = !left ? 'Dans la caisse' : full ? 'Prêt à partir' : miss ? `${put ? `${put} dans la caisse, il` : has ? `Tu en as ${has}, il` : 'Il'} en manque ${miss}` : `Tu en as ${has}, à déposer`;
  const go = !left || full ? '' : has ? `<button class="btn small" data-wput="${i}" data-k="${k}">Déposer${left > 1 ? ` ${has}` : ''}</button>` : `<button class="btn ghost small" data-wcook="${i}" data-k="${k}">${dish ? 'Cuisiner' : 'Fabriquer'}</button>`;
  return `<div class="wrow ${!left ? 'in' : full ? 'rdy' : miss && !has ? 'ko' : ''}" data-row="${k}">${art(k, 46)}<span class="grow"><b>${esc(kmOf(k).name)}${n > 1 ? ` ×\u00a0${n}` : ''}</b><small>${st}</small></span>${!left ? '<i class="wtick" aria-hidden="true">✓</i>' : go}</div>`;
}
function orderHTML(c, o, i) {
  const [t, ic] = KIND[o.k], full = covered(c, o), tot = o.w.reduce((a, [, n]) => a + n, 0), put = o.w.reduce((a, [k]) => a + inBox(o, k), 0), at = o.done ? 3 : !o.ok ? 0 : full ? 2 : 1;
  const steps = `<ol class="wsteps">${['Comprendre', 'Remplir', 'Livrer'].map((x, j) => `<li class="${j < at ? 'ok' : j === at ? 'on' : ''}"><i>${j < at ? '✓' : j + 1}</i><span>${x}</span></li>`).join('')}</ol>`;
  const body = o.done ? `<p class="small muted">Livrée, scellée, en route pour Silithus.</p>`
    : o.ok ? `<button class="wmini" data-wsay="${i}" aria-label="Écouter la commande">${bare('speaker', '#e0a04a', 20)}<span class="grow"><span class="km">${esc(text(o))}</span>${tr(c, text(o))}</span></button>
      <p class="wcount ${put || full ? '' : 'nil'}" data-ui>${full ? (put === tot ? 'Tout est dans la caisse.' : put ? `${put} sur ${tot} dans la caisse, et tu as le reste.` : 'Tu as tout ce qu\'il faut.') : put ? `${put} sur ${tot} dans la caisse.` : 'Rien n\'est encore dans la caisse.'}</p>
      <div class="wrows">${o.w.map(([k, n]) => rowHTML(c, o, i, k, n, full)).join('')}</div>${full ? `<button class="btn block" data-wsend="${i}">Livrer la caisse</button>` : ''}${o.k === 'dv' ? `<button class="btn ghost small" data-wread="${i}">Choisir d'autres plats</button>` : ''}`
      : `<p class="small muted">${{ lu: 'L\'intendant a laissé un mot. Lis-le, puis remplis la caisse.', ou: 'L\'intendant crie sa commande. Écoute bien.', dv: 'Il décrit ce qu\'il veut, sans dire le nom du plat.' }[o.k]}</p><button class="btn block" data-wread="${i}">${o.k === 'ou' ? 'Écouter la commande' : 'Lire la commande'}</button>`;
  return `<div class="panel wcard ${o.done ? 'done' : o.ok ? 'ok' : ''}" data-crate="${i}"><div class="wch">${crateSVG(o.done ? 2 : o.ok ? 1 : 0, 76)}<div class="grow"><span class="small muted">Caisse ${i + 1}</span><b class="ctitle">${t}</b>${o.done ? '' : `<span class="small wpay"><span data-ui>Gain\u00a0:</span> ${bare('coins', '#ffd24a', 16)} ${coin(wage(c, o.err ? 1 : 1.2))}${Object.entries(MATS[o.k]).map(([k, n]) => { const M = D.bastion.materials[k]; return ` <span class="nw" data-tip="${esc(M.name)}">${bare(M.icon, M.color, 16)} ${n}</span>`; }).join('')}</span>`}</div>${bare(ic, o.done ? '#7fe08a' : '#e0a04a', 26)}</div>${o.done ? '' : steps}${body}</div>`;
}
export function effortView(c = me(), at = null) {
  CR = null; stopSeq(); const w = effort(c), bk = w.back; if (bk) { delete w.back; saveLocal(); }
  const nx = E().miles.find(m => w.n < m.n), left = w.L.filter(o => !o.done).length, ready = w.n >= 30 && !w.gong;
  frame(FR, 'L\'Effort de guerre', `<div class="wtop">${campSVG(c, w)}<div class="mbub wbub"><b class="small">${esc(E().keeper)}</b>${line(c, ready ? E().say.gong : w.L.length && !left ? E().say.week : E().say.hi)}</div></div>
    ${ready ? `<button class="btn block wbang" data-wgong>${bare('g_scarab_beetle', '#ffe9a0', 24)} Sonner le Gong du Scarabée</button>` : ''}
    <p class="center small" data-ui>${!w.L.length ? 'Apprends une première recette de cuisine : l\'intendant te passera commande.' : left ? `<b>${left}</b> caisse${s(left)} à livrer avant ${until(w)}. Il ne demande que ce que tu sais préparer.` : 'Les trois caisses sont parties. Prochaine commande lundi.'}</p>
    ${bk ? `<p class="center small wback" data-ui>Semaine finie : ${Object.entries(bk).map(([k, n]) => `${n} × ${esc(kmOf(k)?.name || '')}`).join(', ')} de retour chez toi.</p>` : ''}${w.L.map((o, i) => orderHTML(c, o, i)).join('')}
    <div class="panel wmile"><h3>Vers le Gong du Scarabée</h3><p class="small muted" style="margin:0 0 6px">${w.n} caisse${s(w.n)} livrée${s(w.n)} depuis le début</p>${nx ? `<div class="bar"><i style="width:${milePc(w.n)}%"></i></div><p class="small" style="margin:6px 0 10px" data-ui>À <b>${nx.n}</b> : ${esc(nb(nx.txt))}</p>` : ''}
      <div class="wml">${E().miles.map(m => { const got = m.gong ? w.gong : w.n >= m.n; return `<div class="${got ? 'got' : m === nx ? 'nx' : ''}${m.gong ? ' big' : ''}"><b>${m.n}</b>${m.shard ? shardSVG(m.shard, 26) : m.gong ? `<img class="wtk" src="img/mounts/tank-${c.faction === 'H' ? 'H' : 'A'}-p.webp" alt="" loading="lazy">` : bare('crown', '#ffd24a', 22)}<span data-ui>${esc(nb(m.txt))}</span><i>${got ? '✓' : ''}</i></div>`; }).join('')}</div></div>`, home);
  const o = $('.cro'); o.classList.add('war');
  $$('[data-wread]', o).forEach(b => b.onclick = () => { sfx('tap'); orderView(c, +b.dataset.wread); });
  $$('[data-wsend]', o).forEach(b => b.onclick = () => deliver(c, +b.dataset.wsend));
  $$('[data-wsay]', o).forEach(b => b.onclick = () => { b.classList.add('on'); say(parts(w.L[+b.dataset.wsay]), k => { if (k < 0) b.classList.remove('on'); }); });
  $$('[data-wput]', o).forEach(b => b.onclick = () => dropIn(c, +b.dataset.wput, b.dataset.k));
  $$('[data-wcook]', o).forEach(b => b.onclick = () => { sfx('tap'); CR = +b.dataset.wcook; stopSeq(); shut(); openDish(c, b.dataset.k); });
  if (at != null) $(`[data-crate="${at}"]`, o)?.scrollIntoView({ block: 'center' });
  $('[data-wgong]', o)?.addEventListener('click', () => gongView(c));
}

// Déposer : le plat saute dans la caisse, puis la carte se met à jour sans bouger
async function dropIn(c, i, k) {
  const row = $(`[data-crate="${i}"] [data-row="${k}"]`), box = $(`[data-crate="${i}"] .wcr`), a = row?.firstElementChild?.getBoundingClientRect(), y = $('.cro')?.scrollTop || 0; if (!putIn(c, effort(c).L[i], k)) return effortView(c, i);
  sfx('clink'); navigator.vibrate?.(20);
  if (a && box && !calm()) {
    const r = box.getBoundingClientRect(), g = row.firstElementChild.cloneNode(true), dx = r.left + r.width / 2 - a.left - a.width / 2, dy = r.top + r.height * .3 - a.top - a.height / 2;
    g.classList.add('wfly'); g.style.left = a.left + 'px'; g.style.top = a.top + 'px'; $('.cro').append(g); row.style.pointerEvents = 'none';
    await g.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy - 40}px) scale(1.15)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.45)`, opacity: .4 }], { duration: 420, easing: 'ease-in-out' }).finished.catch(() => {}); g.remove(); if (!row.isConnected) return;
  }
  effortView(c); const o = $('.cro'); if (o) o.scrollTop = y; const n = $(`[data-crate="${i}"] [data-row="${k}"]`); if (n && !calm()) n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 260 });
}

/* ---------- Aller cuisiner et revenir ---------- */
// CR : la caisse d'où l'on vient (js/prof.js affiche alors « Retour à la caisse »)
export const effortNeed = (c, k) => { if (!effortOn(c) || !c.we?.L) return null; const L = effort(c).L, i = L.findIndex(o => !o.done && o.ok && o.w.some(([x, n]) => x === k && n > inBox(o, k))); return i < 0 ? null : { i, n: L[i].w.find(x => x[0] === k)[1] - inBox(L[i], k) }; };
export const effortFrom = (c, k) => { const q = effortNeed(c, k); if (q && CR == null) CR = q.i; };
export const effortPut = (c, k, i) => { const o = effort(c).L[i]; if (o && !o.done && putIn(c, o, k)) sfx('clink'); UI.home(); effortView(c, i); };   // d'abord l'onglet Métiers dessous : le fourneau resterait par-dessus
export const effortForget = () => { CR = null; };
export function crateBar(c) {
  const o = CR == null ? null : effort(c).L[CR]; if (!o || o.done || !o.ok) return '';
  const miss = o.w.map(([k, n]) => [k, n - inBox(o, k) - stock(c, k)]).filter(x => x[1] > 0);
  return `<button class="crback" data-crback>${crateSVG(1, 40)}<span class="grow"><b>Retour à la caisse ${CR + 1}</b><small>${miss.length ? `Il manque : ${miss.map(([k, n]) => `${n} × ${esc(kmOf(k).name)}`).join(', ')}` : 'Tu as tout ce qu\'il faut.'}</small></span><span class="chev">›</span></button>`;
}
export const crateBack = c => { const i = CR; UI.home(); effortView(c, i); };

/* ---------- Comprendre la commande ---------- */
function orderView(c, i) {
  const o = effort(c).L[i], ch = {}, back = () => effortView(c, i); let ended = false, shown = o.k !== 'ou' || !voiced(o);
  const total = () => Object.values(ch).reduce((a, n) => a + n, 0);
  frame(FR, KIND[o.k][0], `<div class="wslip ${shown ? '' : 'ear'}"></div><p class="crmsg" aria-live="polite"><span data-ui>${o.k === 'dv' ? `Que veut-il ? Choisis ${o.ok ? o.q + ' ' : 'des '}plats qui conviennent.` : 'Que demande-t-il ? Note chaque article, autant de fois qu\'il en veut.'}</span></p>
    <div class="wnote"><b>Ton bon de commande</b><div class="wbin" data-bin></div></div>
    <div class="wshelf">${o.sh.map(k => `<button data-wk="${k}">${art(k, 58)}<b>${esc(kmOf(k).name)}</b>${o.k === 'dv' ? `<span class="wing">${ings(k).map(x => esc(ingFr(x))).join(', ')}</span>` : ''}<span class="wlab"></span>${o.k === 'dv' && stock(c, k) ? `<em>${stock(c, k)}</em>` : ''}</button>`).join('')}</div>
    <p class="small muted center" data-ui>${o.k === 'dv' ? 'Le chiffre d\'un plat : ce que tu as déjà. ' : ''}Tu notes seulement : rien ne quitte ton garde-manger.</p>
    <div class="wfoot"><button class="btn block" data-wclose disabled>Valider le bon</button></div>`, back);
  $('.cro').classList.add('war', 'wopen');
  const slip = () => { const box = $('.wslip'); if (!box) return; box.classList.toggle('ear', !shown);
    box.innerHTML = `<div class="wsay"><button class="rsay" data-say aria-label="Écouter">${bare('speaker', '#5a3410', 24)}</button>${o.k === 'ou' || shown ? `<button class="wslow" data-slow>Lent</button>` : ''}</div>${shown ? `<div class="grow"><span class="km">${esc(text(o))}</span>${tr(c, text(o))}${o.ok || o.err >= 2 ? `<small>${esc(french(o))}</small>` : ''}</div>` : `<div class="grow wwave">${'<i></i>'.repeat(18)}</div>`}`;
    $('[data-say]', box).onclick = () => play(); $('[data-slow]', box)?.addEventListener('click', () => play(true)); };
  const play = slow => { $('.wslip')?.classList.add('on'); say(parts(o), k => { if (k < 0) $('.wslip')?.classList.remove('on'); }, slow); };
  const labels = () => { if (o.err) $$('[data-wk]').forEach(b => { const x = kmOf(b.dataset.wk); $('.wlab', b).innerHTML = o.k === 'dv' ? '' : `<span class="km">${esc(x.km)}</span>${tr(c, x.km)}`; }); };
  const draw = () => { $('[data-bin]').innerHTML = Object.entries(ch).filter(([, n]) => n).map(([k, n]) => `<button data-wrm="${k}" aria-label="Retirer">${art(k, 48)}<em>${n}</em></button>`).join('') || '<span class="small">Rien de noté.</span>'; $('[data-wclose]').disabled = !total();
    $$('[data-wrm]').forEach(b => b.onclick = () => { ch[b.dataset.wrm]--; sfx('tap'); draw(); }); };
  $$('[data-wk]').forEach(b => b.onclick = () => { if (ended || total() >= 9) return; const k = b.dataset.wk; ch[k] = (ch[k] || 0) + 1; sfx('clink'); draw(); if (!calm()) $(`[data-wrm="${k}"]`)?.animate([{ transform: 'translateY(-46px) scale(1.2)' }, { transform: 'translateY(4px) scale(1.1,.86)', offset: .7 }, { transform: 'none' }], { duration: 260 }); });
  $('[data-wclose]').onclick = async () => {
    if (ended) return; const L = Object.entries(ch).filter(([, n]) => n), good = o.k === 'dv' ? total() === o.q && L.every(([k]) => fits(o, k)) : L.length === o.w.length && o.w.every(([k, n]) => ch[k] === n);
    if (good) {
      ended = true; stopSeq(); const first = !o.ok; if (o.k === 'dv') { takeOut(c, o, Object.fromEntries(L)); o.w = L; } o.ok = 1; saveLocal(); sfx('ok'); shown = true; slip(); const m = $('.crmsg'); m.className = 'crmsg ok'; m.innerHTML = `<span data-ui>${first && !o.err ? 'Compris du premier coup : +20 % de pièces !' : 'Commande comprise !'}</span>`;
      const b = $('[data-wclose]'), full = covered(c, o); b.textContent = full ? 'Livrer la caisse' : 'Remplir la caisse'; b.onclick = () => full ? deliver(c, i) : back(); $('.wshelf')?.classList.add('off'); return;
    }
    if (!o.ok) o.err++; saveLocal(); sfx('ko'); const l = E().say[shown ? 'no_lu' : 'no_ou'], wrong = o.k === 'dv' ? (total() !== o.q ? 'Ce n\'est pas le bon nombre de plats.' : 'Un de ces plats ne convient pas.') : L.some(([k]) => !o.w.some(x => x[0] === k)) || L.length !== o.w.length ? 'Ce ne sont pas les bons articles.' : 'Les articles sont bons, mais pas les quantités.';
    const m = $('.crmsg'); m.className = 'crmsg ko'; m.innerHTML = `<span data-ui>${wrong}${o.err === 1 && o.k !== 'dv' ? ' Les noms khmers sont maintenant sous les plats.' : o.err >= 2 ? ' La traduction est écrite sous la commande.' : ''}</span>`; if (o.err >= 2) shown = true; slip(); labels(); if (hasAudio(l.k, 'm')) say([l.k]);
    if (!calm()) $('.wnote')?.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 320 });
  };
  if (o.ok) o.w.forEach(([k, n]) => { ch[k] = n; });
  slip(); labels(); draw(); if (!shown) setTimeout(() => $('.wslip') && !$('.wslip.on') && play(), 500);
}

/* ---------- Livrer ---------- */
async function deliver(c, i) {
  const w = effort(c), o = w.L[i]; if (!o || o.done || !covered(c, o)) return effortView(c);
  o.w.forEach(([k, n]) => { c.bag[k] = stock(c, k) - (n - inBox(o, k)); }); delete o.in; o.done = 1; w.n++;
  const cp = wage(c, o.err ? 1 : 1.2), mats = MATS[o.k]; c.copper += cp; giveMats(c, mats);
  const news = E().miles.filter(m => w.n === m.n && !m.gong && !w.got.includes(m.n)); news.forEach(m => { w.got.push(m.n); if (m.shard === 'g') c.copper += 10000; });
  let box = null; if (w.L.every(x => x.done) && !w.box) { w.box = true; const bc = wage(c), tk = featOpen(c, 'bg_wsg') ? giveTokens(c, 1) : 0, m2 = { scroll: 3 }; c.copper += bc; giveMats(c, m2); c.bag.bait = (c.bag.bait || 0) + 1; box = { bc, tk, m2 }; }
  saveLocal();
  // les plats sautent dans la caisse, le couvercle tombe, le sceau claque
  const items = o.w.flatMap(([k, n]) => Array(n).fill(k)).slice(0, 7);
  frame(FR, `Caisse ${i + 1}`, `<div class="wship"><div class="wsb">${items.map((k, j) => `<span class="wit" style="--x:${(j - (items.length - 1) / 2) * 15}px">${art(k, 56)}</span>`).join('')}<span class="wbk">${crateSVG(0, 210)}</span><span class="wcl">${crateSVG(2, 210)}</span></div><div class="mbub wbub"><b class="small">${esc(E().keeper)}</b>${line(c, E().say.ok)}</div>
    <div class="wgain"><div>${bare('coins', '#ffd24a', 30)}<b>+${coin(cp)}</b><small>${o.err ? 'Pièces' : 'Compris du premier coup : +20 %'}</small></div>${Object.entries(mats).map(([k, n]) => { const M = D.bastion.materials[k]; return `<div>${bare(M.icon, M.color, 30)}<b>+${n}</b><small>${esc(M.name)}</small></div>`; }).join('')}<div>${bare('g_scarab_beetle', '#e0a04a', 30)}<b>${w.n}</b><small>caisse${s(w.n)} livrée${s(w.n)}</small></div></div>
    <button class="btn block" data-wok>${box || news.length ? 'Continuer' : 'Retour au camp'}</button></div>`, () => effortView(c));
  $('.cro').classList.add('war'); const go = $('[data-wok]'), box1 = $('.wship');
  go.onclick = async () => { go.disabled = true; for (const m of news) await mileModal(c, m); if (box) await chest(c, box); if ($('.cro .wship')) { effortView(c); if (w.n >= 30 && !w.gong) setTimeout(() => $('[data-wgong]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300); } };
  if (calm()) { box1.classList.add('shut', 'end'); sfx('coin'); } else {
    const E1 = $$('.wit', box1); for (let j = 0; j < E1.length; j++) { if (!box1.isConnected) return; E1[j].animate([{ transform: 'translate(calc(-50% + var(--x)),-190px) rotate(-30deg)', opacity: 1 }, { transform: 'translate(calc(-50% + var(--x)),10px) rotate(12deg)', opacity: 1, offset: .85 }, { transform: 'translate(calc(-50% + var(--x)),44px) scale(.8)', opacity: 0 }], { duration: 430, easing: 'cubic-bezier(.5,0,.9,.7)', fill: 'forwards' }); setTimeout(() => sfx('clink'), 330); await wait(170); }
    await wait(380); if (!box1.isConnected) return; box1.classList.add('shut'); sfx('bash'); navigator.vibrate?.([60]); await wait(520); if (!box1.isConnected) return; box1.classList.add('end'); sfx('loot');
  }
  if (hasAudio(E().say.ok.k, 'm')) say([E().say.ok.k]);
}
const mileModal = (c, m) => { sfx('epic'); return modal(m.shard ? `<div class="center wsh" style="--c:${m.col}">${shardSVG(m.shard, 150)}</div><h2 class="center">${esc(m.name)}</h2><p class="center">${esc(m.lore)}</p><p class="center"><b>${esc(nb(m.fx))}</b></p>` : `<div class="center">${icon('crown', { size: 72, color: '#ffd24a' })}</div><h2 class="center">Nouveau titre</h2><p class="center">Tu peux maintenant porter <b>«\u00a0${esc(m.title.slice(2))}\u00a0»</b>. Choisis-le sur la page de ton héros.</p>`, [{ t: m.shard ? 'Le prendre' : 'Merci !' }]); };
const chest = (c, b) => openReward({ done: 'Merci, intendant !', steps: [{ art: 'chest', pal: 'war', emblem: 'g_scarab_beetle', title: 'Le coffre du Fort cénarien', sub: 'Trois caisses livrées cette semaine', gains: [LG.cp(c, b.bc), ...LG.mats(c, b.m2), ...(b.tk ? [LG.tok(c, b.tk)] : []), LG.txt('bait', 'f_lure', '#ffd24a', '+1', 'Appât pour la pêche')] }] });

/* ---------- Le Gong du Scarabée ---------- */
// Trois ordres en khmer : « frappe le gong cinq fois ». On compte ses coups ; trop ou pas assez, l'ordre change.
function gongView(c) {
  const w = c.we, N = Object.keys(E().hit).map(Number); let step = 0, need = 0, hits = 0, t = 0, busy = true, last = 0;
  const ear = () => hasAudio(E().hit[need], 'm');
  frame(FR, 'Le Gong du Scarabée', `<div class="wgate"><div class="wlight"></div><img class="wtank" src="img/mounts/tank-grand.webp" alt=""><div class="wdoor l"><svg viewBox="0 0 200 420" preserveAspectRatio="none" aria-hidden="true">${door(0)}</svg></div><div class="wdoor r"><svg viewBox="0 0 200 420" preserveAspectRatio="none" aria-hidden="true">${door(1)}</svg></div><i class="wslit"></i><div class="wgems">${['r', 'b', 'g'].map(k => shardSVG(k, 46)).join('')}</div></div>
    <div class="wcmd" aria-live="polite"></div><button class="wbanger" data-hit aria-label="Frapper le gong">${gongSVG(176)}</button><div class="wpips"></div>`, () => { clearTimeout(t); stopSeq(); effortView(c); });
  const box = $('.cro'); box.classList.add('war', 'wgv'); const cmd = $('.wcmd'), gate = $('.wgate');
  const pips = () => { $('.wpips').innerHTML = '<i></i>'.repeat(hits); };
  const tell = () => { const k = E().hit[need], T = !ear() || step === 0; cmd.className = 'wcmd'; cmd.innerHTML = `<button class="rsay" data-say aria-label="Écouter">${bare('speaker', '#ffe9a0', 24)}</button><div>${T ? `<span class="km">${esc(k)}</span>${tr(c, k)}` : '<b>Écoute, puis frappe.</b>'}<small>Ordre ${step + 1} sur 3</small></div>`; $('[data-say]', cmd).onclick = () => { if (!busy) say([k]); }; };
  const next = async () => { hits = 0; pips(); need = pick(N.filter(n => n !== last)); last = need; tell(); busy = false; say([E().hit[need]]); };
  const check = async () => {
    busy = true; if (hits !== need) { sfx('ko'); cmd.className = 'wcmd bad'; cmd.innerHTML = `<div><b>${hits} coup${s(hits)}…</b><small>L'intendant en voulait ${need}. Écoute le nouvel ordre.</small></div>`; await wait(2100); if (box.isConnected && $('.wgate')) next(); return; }
    step++; gate.style.setProperty('--k', step / 3); cmd.className = 'wcmd good'; cmd.innerHTML = `<div><b>${['', 'Le mur tremble !', 'Le mur se fissure !', 'Le mur s\'ouvre !'][step]}</b><small>${need} coups, c'est exact.</small></div>`; sfx('bash'); navigator.vibrate?.([80, 40, 120]);
    if (!calm()) gate.animate(Array.from({ length: 13 }, (_, i) => ({ transform: i % 12 ? `translate(${(i % 2 ? 1 : -1) * (2 + step * 2)}px,${(i % 3 - 1) * step}px)` : 'none' })), { duration: 700 });
    await wait(1700); if (!$('.wgate')) return; if (step < 3) return next(); finale();
  };
  $('[data-hit]').onclick = () => { if (busy) return; hits++; pips(); sfx('gong'); sfx('bash', 0, 0, .35); navigator.vibrate?.(35); const d = $('.wbanger .wgd'); if (!calm()) { d.getAnimations().forEach(a => a.cancel()); d.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 620, easing: 'ease-out' }); } clearTimeout(t); t = setTimeout(check, 1900); };
  const finale = async () => {
    w.gong = 1; c.mount = 'tank'; const m = E().miles.find(x => x.gong); if (!w.got.includes(m.n)) w.got.push(m.n); saveLocal();
    box.classList.add('wopenw'); sfx('horn'); sfx('roar', .5); $('.wbanger')?.remove(); $('.wpips')?.remove(); cmd.className = 'wcmd'; cmd.innerHTML = `<div>${line(c, E().say.open)}</div>`; if (hasAudio(E().say.open.k, 'm')) say([E().say.open.k]);
    await wait(calm() ? 200 : 3400); if (!$('.wgate')) return; sfx('epic');
    $('.crtop h2').textContent = 'Le mur du Scarabée est ouvert'; $('.crtop [data-x]').onclick = () => effortView(c);
    cmd.innerHTML = `<div class="wfin"><span class="small muted">Nouvelle monture</span><h1>Char d'assaut qiraji noir</h1>${line(c, E().say.tank)}<p data-ui>Tu es déjà en selle : +10 % d'XP sur les quêtes. Et tu peux porter le titre <b>«\u00a0${esc(m.title.slice(2))}\u00a0»</b>.</p><button class="btn block" data-fin>Monter en selle</button></div>`;
    $('[data-fin]').onclick = () => effortView(c); if (hasAudio(E().say.tank.k, 'm')) setTimeout(() => $('.wfin') && say([E().say.tank.k]), 900);
  };
  setTimeout(() => $('.wgate') && next(), 700);
}
// une moitié de la porte (0 : gauche, 1 : droite), avec sa moitié de scarabée
const door = r => `<defs><linearGradient id="wdg${r}" x1="${r}" y1="0" x2="${1 - r}" y2="1"><stop offset="0" stop-color="#2e2146"/><stop offset=".5" stop-color="#55407a"/><stop offset="1" stop-color="#22183a"/></linearGradient></defs><rect width="200" height="420" fill="url(#wdg${r})"/><g transform="translate(${r ? 0 : 200} 210) scale(2.45)"><g>${relief('#c9963c', '#3a2408', 1.7)}</g></g><path d="M${r ? 186 : 14} 0V420M0 26H200M0 394H200" stroke="#e8b23a" stroke-width="6" opacity=".8"/>${[70, 130, 300, 356].map(y => `<path d="M${r ? 150 : 50} ${y}l14 -12l14 12l-14 12Z" transform="translate(-14 0)" fill="#7a4cc0" stroke="#e8b23a" stroke-width="3"/>`).join('')}`;

/* ---------- Dans l'onglet Métiers ---------- */
export const effortLeft = c => effortOn(c) ? effort(c).L.filter(o => !o.done).length : 0;
export function effortCard(c) {
  if (!effortOn(c)) return ''; const w = effort(c), L = w.L, left = L.filter(o => !o.done).length, can = L.some(o => !o.done && covered(c, o)), nf = L.filter(o => !o.done && !o.ok).length, nr = left - nf;
  const [txt, todo] = w.n >= 30 && !w.gong ? ['Le Gong du Scarabée t\'attend !', 1] : !L.length ? ['Apprends une première recette', 0] : !left ? ['Les trois caisses sont parties', 0] : can ? ['Une caisse est prête à partir', 1] : nf ? [`${nf} commande${s(nf)} à comprendre${nr ? `, ${nr} caisse${s(nr)} à remplir` : ''}`, 1] : [`${nr} caisse${s(nr)} à remplir`, 0];
  return `<button class="pcard2" data-effort style="--pc:#e0a04a"><span class="wcic">${crateSVG(!L.length || left ? 0 : 2, 64)}</span><span class="grow"><b class="ctitle">L'Effort de guerre</b><span class="small muted">${w.n} caisse${s(w.n)} livrée${s(w.n)}${w.gong ? '' : ' / 30'}</span><span class="pline ${todo ? 'todo' : 'muted'}">${txt}</span></span><span class="chev">›</span></button>`;
}
