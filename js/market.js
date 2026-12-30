// L'Hôtel des ventes du Bastion : du troc entre bois, pierre, fer et parchemins, jamais contre des pièces.
// Taux (simulation des gains et des dépenses du jeu) : le bois manque, il coute trois ressources ; les autres s'échangent à deux pour une.
// Chaque jour, la commissaire-priseuse cherche une ressource et le dit en khmer : bien compris, cette ressource vaut plus jusqu'à minuit.
// Aucun aller-retour ne rapporte : au mieux, on retombe sur ce qu'on avait.
import { $in as $, $$in as $$, esc, toast, sfx, speak, translit } from './core.js';
import { D, saveLocal, bLevel, modeOf } from './game.js';
import { icon } from './icons.js';
import { portrait } from './portraits.js';
import { frame, shut } from './craft.js';

const K = ['wood', 'stone', 'iron', 'scroll'], M = () => D.b4.market, today = () => new Date().toDateString();
const bare = (n, color, size = 24) => icon(n, { frame: false, size, color }), mat = k => D.bastion.materials[k], pic = (k, s) => bare(mat(k).icon, mat(k).color, s);
const kmLine = (c, km) => `<span class="km">${esc(km)}</span>${c.opts?.translit && modeOf(c) !== 'hard' ? `<span class="tr">${esc(translit(km))}</span>` : ''}`;
const UN = { wood: ['bois', 'bois'], stone: ['pierre', 'pierres'], iron: ['fer', 'fers'], scroll: ['parchemin', 'parchemins'] }, THE = { wood: 'le bois', stone: 'la pierre', iron: 'le fer', scroll: 'les parchemins' };
export const matN = (k, n) => `${n} ${UN[k][n > 1 ? 1 : 0]}`;
export const marketOn = c => !!D.b4?.market && bLevel(c, 'hall') >= 2;
// [donné, reçu] pour un lot ; want : la ressource recherchée du jour, si on l'a comprise
export const rate = (a, b, want) => want === a ? (b === 'wood' ? [2, 1] : a === 'wood' ? [1, 3] : [1, 1]) : b === 'wood' ? [3, 1] : a === 'wood' ? [1, 2] : [2, 1];
const dayOf = c => { if (c.mkt?.d !== today()) { const o = K.filter(k => k !== c.mkt?.w), w = o[Math.random() * o.length | 0]; c.mkt = { d: today(), w, i: Math.random() * M().want[w].length | 0, n: c.mkt?.n || 0 }; saveLocal(); } return c.mkt; };
const wantOf = c => c.mkt?.d === today() && c.mkt.ok ? c.mkt.w : null;
export const marketCard = c => {
  if (!marketOn(c)) return ''; const w = wantOf(c), asked = c.mkt?.d === today() && c.mkt.ok != null;
  return `<button class="crybar mkcard" data-market="">${bare('g_scales', 'var(--gold)', 34)}<span class="grow"><b>Hôtel des ventes</b><span class="small muted">${w ? `${THE[w][0].toUpperCase() + THE[w].slice(1)} : recherché${{ stone: 'e', scroll: 's' }[w] || ''} aujourd'hui` : asked ? 'Échange tes ressources entre elles' : 'Elle cherche une ressource : tends l\'oreille'}</span></span><i class="chev">›</i></button>`;
};
// manque-t-il une ressource pour ce prix ? Le lien vers l'échange s'affiche sous la liste
export const marketLink = (c, cost, from) => marketOn(c) && K.some(k => (cost[k] || 0) > (c.mats[k] || 0)) ? `<button class="btn ghost block small" data-market="${from}">${bare('g_scales', 'var(--gold)', 18)} Échanger des ressources</button>` : '';

export function marketView(c, back = () => { }) {
  const X = M(), day = dayOf(c), inf = D.npcs[X.who], voice = X.v, have = k => c.mats[k] || 0;
  let to = 'wood', from = K.filter(k => k !== 'wood').sort((a, b) => have(b) - have(a))[0], lot = 1;
  frame({ b: '#e0b34a' }, 'Hôtel des ventes', `<div class="hagtop">${portrait(inf, X.who, { size: 58 })}<div><b>${esc(X.who)}</b><div class="hagbub mkbub"></div></div></div><div data-ask></div><div class="mkt"></div>`, () => { shut(); back(); });
  const bub = (x, hide) => { $('.mkbub').innerHTML = `<p class="hagsay">${hide ? '<button class="dishow">Voir le texte</button>' : `${kmLine(c, x.km)}${x.fr ? `<small>${esc(x.fr)}</small>` : ''}`}</p><button class="hagear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 24)}</button>`; $('.hagear').onclick = () => speak(x.km, { voice }); if (hide) $('.dishow').onclick = () => bub({ km: x.km }); };
  const say = (x, hide) => { bub(x, hide); speak(x.km, { voice }); };
  // la demande du jour, à l'oreille
  const ask = () => {
    const B = $('[data-ask]'), W = X.want[day.w][day.i];
    if (day.ok != null) { B.innerHTML = ''; return; }
    B.innerHTML = `<div class="panel mkask"><b>Que cherche-t-elle aujourd'hui ?</b><p class="small muted">Trouve, et cette ressource vaudra plus cher jusqu'à minuit. Un seul essai.</p><div class="vytiles">${K.map(k => `<button data-w="${k}">${pic(k, 34)}<span class="small">${esc(mat(k).name)}</span></button>`).join('')}</div></div>`;
    window.__azkMkt = () => day.w;
    $$('[data-w]').forEach(b => b.onclick = () => {
      const ok = b.dataset.w === day.w; $$('[data-w]').forEach(z => { z.disabled = true; z.classList.toggle('ok', z.dataset.w === day.w); }); if (!ok) b.classList.add('ko');
      day.ok = ok; saveLocal(); sfx(ok ? 'coin' : 'ko'); bub(W); if (ok) from = have(day.w) ? day.w : from; if (from === to) to = K.find(k => k !== from && k !== 'wood') || 'stone';
      $('.mkask p').innerHTML = ok ? `Oui : <b>${THE[day.w]}</b>. Le bon prix t'est réservé jusqu'à minuit.` : `Non : elle voulait <b>${THE[day.w]}</b>. Prix normaux aujourd'hui.`; $('.mkask b').textContent = ok ? 'Bien entendu !' : 'Pas tout à fait…'; $('.mkask').classList.add(ok ? 'ok' : 'ko');
      draw();
    });
  };
  const draw = () => {
    const w = wantOf(c), [g, r] = rate(from, to, w), L = X.lots, can = l => have(from) >= g * l; if (!can(lot)) lot = [...L].reverse().find(can) || 1;
    const side = (attr, cur, t) => `<div class="mkside"><span class="small muted">${t}</span><div class="mkrow">${K.map(k => `<button data-${attr}="${k}" class="${k === cur ? 'on' : ''}" aria-label="${esc(mat(k).name)}">${pic(k, 30)}<b>${have(k)}</b>${k === w && attr === 'from' ? '<em>recherché</em>' : ''}</button>`).join('')}</div></div>`;
    $('.mkt').innerHTML = `${side('from', from, 'Tu donnes')}${side('to', to, 'Tu reçois')}
      <div class="mkrate ${from === w ? 'hot' : ''}"><b>${g}</b>${pic(from, 28)}<i>contre</i><b>${r}</b>${pic(to, 28)}</div>
      <div class="mklots">${L.map(l => `<button data-l="${l}" class="${l === lot ? 'on' : ''}" ${can(l) ? '' : 'disabled'}><b>${g * l}</b> → <b>${r * l}</b></button>`).join('')}</div>
      <button class="btn block" data-do ${can(lot) ? '' : 'disabled'}>${can(lot) ? `Échanger ${matN(from, g * lot)} contre ${matN(to, r * lot)}` : `Il te faut au moins ${matN(from, g)}`}</button>
      <p class="small muted center">Du troc, jamais de pièces. Le bois est rare : il coute plus cher.</p>`;
    $$('[data-from]').forEach(b => b.onclick = () => { const k = b.dataset.from; if (k === to) to = from; from = k; sfx('tap'); draw(); });
    $$('[data-to]').forEach(b => b.onclick = () => { const k = b.dataset.to; if (k === from) from = to; to = k; sfx('tap'); draw(); });
    $$('[data-l]').forEach(b => b.onclick = () => { lot = +b.dataset.l; sfx('tap'); draw(); });
    $('[data-do]').onclick = () => {
      const a = g * lot, z = r * lot; if (have(from) < a) return;
      c.mats[from] -= a; c.mats[to] = have(to) + z; day.n = (day.n || 0) + 1; saveLocal(); sfx('coin');
      say({ km: X.say[`${from}>${to}`][`${a}>${z}`], fr: `${matN(from, a)} contre ${matN(to, z)} !` }); draw(); const t = $(`[data-to="${to}"]`); t?.classList.add('got'); toast(`<b>+${matN(to, z)}</b><br>−${matN(from, a)}`, 0, 'gain');
    };
  };
  ask(); draw(); if (day.ok == null) say(X.want[day.w][day.i], true); else say(X.hello);
}
