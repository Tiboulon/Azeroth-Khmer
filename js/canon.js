// Canon ou inventé : deux marques disent d'où vient chaque récit.
// Le livre à fermoir, cadre doré : l'histoire officielle (Warcraft I à III, WoW Classic). La plume, cadre vert en pointillés : ce qui est à nous.
// Textes : data/wow/canon.json. Un bouton canonBtn(genre, id, nom) suffit : le toucher ouvre la fiche, partout dans l'app.
import { D, me } from './game.js';
import { esc, sfx, modal } from './core.js';

const BOOK = '<rect x="5" y="4" width="25" height="28" rx="3" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.4"/><path d="M10.5 4v28" stroke="currentColor" stroke-width="2.4"/><path d="M20 11l4 5-4 5-4-5Z" fill="currentColor"/><path d="M27 15h6v6h-6" fill="none" stroke="currentColor" stroke-width="2.4"/>';
const QUILL = '<path d="M33 2C24 3 16 7 12 14l4 1-7 4c-1 3-1 6 0 9 4 1 8 0 11-2l-1-5 4 2C29 18 32 11 33 2Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M26 10C18 16 10 24 3 34" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
export const mark = (k, size = 22) => `<svg class="cnm ${k}" viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true">${k === 'c' ? BOOK : QUILL}</svg>`;
const C = () => D.canon, nb = t => esc(t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'));
const bareName = n => n.split(',')[0], bold = n => `<b>${esc(bareName(n))}</b>`;
export const isOwn = n => !!C()?.own.includes(n), isReal = n => !!C()?.real.includes(n);
const from = n => C().w3.includes(n) ? 'vient de Warcraft III et de WoW Classic.' : 'vient de WoW Classic.';

/* ---------- Les cadres ---------- */
export const canonBox = (k, html, src = '') => `<section class="cnb ${k}"><h4>${mark(k, 30)}<span>${k === 'c' ? 'Canon Warcraft' : 'Propre à Azeroth Khmer'}</span></h4>${html}${src ? `<small>${esc(src)}</small>` : ''}</section>`;
// kinds : les marques montrées sur le bouton ; label : bouton large, sous un texte ; sinon une pastille
export const canonBtn = (what, id = '', name = '', { kinds = 'co', label = '', cls = '' } = {}) => !C() ? '' : `<button type="button" class="${label ? 'cnl' : 'cnp'} ${cls}" data-canon="${esc([what, id, name].join('|'))}" aria-label="${label ? '' : 'Canon ou inventé ?'}">${[...kinds].map(k => mark(k, label ? 20 : 19)).join('')}${label ? `<span>${label}</span>` : ''}</button>`;

// Le signe posé là où on en a besoin : près d'un nom (le personnage), dans une bulle (la réplique), devant un récit. txt vide : le signe seul
export const canonTag = (k, what, id, name = '', txt = '', cls = '') => !C() ? '' : `<button type="button" class="cntag ${k} ${cls}" data-canon="${esc([what, id, name].join('|'))}" ${txt ? '' : `aria-label="${k === 'c' ? 'Canon Warcraft' : 'Propre à Azeroth Khmer'}"`}>${mark(k, txt ? 16 : 17)}${txt ? `<span>${txt}</span>` : ''}</button>`;
export const whoMark = n => isOwn(n) ? 'o' : 'c';

/* ---------- Les fiches ---------- */
const at = (id, f) => { const u = C().unit[id]; return id.startsWith('r-') ? C().dung[id.slice(2)] || '' : u ? u[f] || u['*'] || '' : ''; };
const away = (n, id) => { const a = C().away[n]; return !a ? '' : typeof a === 'string' ? a : a[id] || ''; };
function sheet(what, id, name) {
  const c = me(), f = c?.faction || 'A', ng = !!c?.ng, L = [], P = t => `<p>${t}</p>`;
  let t = '', cn = '', own = '', src = 'WoW Classic';
  if (what === 'unit' || what === 'quest' || what === 'elite') {
    const mine = name && isOwn(name), w = name && away(name, id), o = C().unit[id]?.o;
    t = name ? bareName(name) : D.base.byId[id] ? (z => typeof z === 'string' ? z : z[f] || z.A)(D.base.byId[id].zone) : '';
    cn = (name && !mine ? P(`${bold(name)} ${from(name)}`) : '') + P(nb(at(id, f)));
    own = (mine ? P(what === 'elite' ? `${bold(name)} : un adversaire inventé.` : `${bold(name)} : un personnage inventé.`) : '') + (w ? P(nb(w)) : '')
      + P(what === 'elite' ? 'Ses pouvoirs et ses questions en khmer.' : what === 'quest' ? 'Cette quête, ses dialogues et ses questions en khmer.' : 'Les cinq quêtes, leurs dialogues et leurs questions en khmer.') + (o ? P(nb(o)) : '');
    if (/Warcraft III/.test(at(id, f)) || name && C().w3.includes(name)) src = 'Warcraft III et WoW Classic';
  } else if (what === 'dung') {
    t = D.base.dungeons[id]?.name || D.dungeons[id]?.name || ''; cn = P(nb(C().dung[id] || '')); own = P('Les pouvoirs des boss, leurs répliques et leurs questions en khmer.') + (C().dungOwn[id] ? P(nb(C().dungOwn[id])) : '');
  } else {
    const x = C().x[what]; if (!x) return; t = name ? bareName(name) : x.t; src = what === 'rival' ? 'Warcraft III et WoW Classic' : 'WoW Classic';
    cn = (name ? P(`${bold(name)} ${from(name)}`) : '') + (x.c ? P(nb(x.c)) : ''); own = P(nb(x.o)); x.more?.forEach(([sc, k, tx]) => { if (c?.ng?.story?.[sc]) k === 'c' ? cn += P(nb(tx)) : own += P(nb(tx)); });   // rien de révélé avant la scène qui le raconte
    if (name && C().w3.includes(name)) src = 'Warcraft III et WoW Classic';
  }
  if (ng && (what === 'unit' || what === 'quest' || what === 'dung' || what === 'elite')) own += P('Son retour en Nouvelle Partie+, avec le Rival, est à nous aussi.');
  sfx('tap'); return modal(`<div class="cns"><h2>${esc(t)}</h2>${cn ? canonBox('c', cn, `Vu dans ${src}`) : ''}${canonBox('o', own, 'Inventé pour ce jeu')}</div>`, [{ t: 'Fermer' }]);
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-canon]'); if (!b || !C()) return; e.preventDefault(); e.stopPropagation(); sheet(...b.dataset.canon.split('|')); }, true);
export const canonSrc = ev => C()?.src[ev] || '';
