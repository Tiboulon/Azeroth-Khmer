// « Ton chemin » : une nouveauté à la fois. Chaque mécanique s'annonce par un écran, puis se teste tout de suite.
// Données : data/path.json. c.open = ce qui est ouvert pour de bon, c.known = ce qui a déjà été présenté.
import { D, me, saveLocal, levelOf, xpToNext, featOpen, profOf, giveTokens } from './game.js';
import { $, esc, sfx, modal } from './core.js';
import { icon } from './icons.js';
import { zoneArt, bgArt } from './bgart.js';

let UI = {};
export const setPathUI = o => { UI = o; };
const fac = (c, v) => v && typeof v === 'object' && !Array.isArray(v) && ('A' in v || 'H' in v) ? v[c.faction] ?? v.A : v;
const artOf = (c, p) => { const a = fac(c, p.art); return a.startsWith('bg:') && a !== 'bg:sea' ? bgArt(a.slice(3)) : zoneArt(a === 'bg:sea' ? 'Baie-du-Butin' : a); };
const condOf = (c, p) => p.cond;   // Nouvelle Partie+ : elle a des actes
const nameOf = (c, p) => fac(c, p.name);
const list = () => (D.path || []).filter(p => !me()?.ng || !(me().ng.duel ? ['a2', 'her', 'raids', 'legs'] : ['a2', 'sea', 'aart', 'kart', 'lake', 'her', 'raids', 'legs']).includes(p.when));   // Nouvelle Partie+ : l'arbre est hérité, et l'histoire annonce les raids
const lvlOf = c => levelOf(c.xp).level;
// Prochaine nouveauté : la première, dans l'ordre du chemin, qui n'est pas encore ouverte
const nextOf = c => list().find(p => !featOpen(c, p.id) && (p.lvl >= lvlOf(c) || p.when));
const xpTo = lv => { let t = 0; for (let l = 1; l < lv; l++) t += xpToNext(l); return t; };

export function pathBarHTML(c) {
  const p = nextOf(c); if (!p) return '';
  const lv = lvlOf(c), prev = [...list()].reverse().find(x => x.lvl < p.lvl && featOpen(c, x.id)), a = xpTo(prev ? Math.min(prev.lvl, lv) : 1), b = xpTo(p.lvl), pc = Math.max(3, Math.min(100, (c.xp - a) / Math.max(1, b - a) * 100));
  return `<button class="pathbar" data-path style="--pc:${p.color}">${icon(p.icon, { frame: false, size: 30, color: p.color })}<span class="grow"><span class="small muted">Prochaine nouveauté · ${p.cond ? esc(condOf(c, p)) : `niveau ${p.lvl}`}</span><b>${esc(nameOf(c, p))}</b><span class="bar"><i style="width:${pc}%"></i></span></span><i class="chev">›</i></button>`;
}
export function wirePathBar(c) { $('[data-path]')?.addEventListener('click', () => pathView(c)); }

// Tout le chemin : ce qui est ouvert, ce qui vient ensuite, ce qui attend plus loin
export async function pathView(c) {
  const nx = nextOf(c), L = list();
  const row = p => { const on = featOpen(c, p.id), cur = p === nx; return `<button class="prow ${on ? 'on' : cur ? 'cur' : ''}" data-pw="${p.id}" style="--pc:${p.color}"><span class="plv">${on ? '✓' : p.lvl}</span>${icon(on || cur ? p.icon : 'lock', { frame: false, size: 24, color: on || cur ? p.color : '#8d8371' })}<span class="grow"><b>${esc(nameOf(c, p))}</b>${on ? '' : `<span class="small muted">${p.cond ? esc(condOf(c, p)) : `niveau ${p.lvl}`}</span>`}</span></button>`; };
  const done = modal(`<h2>Ton chemin</h2><p class="small muted">Une nouveauté à la fois. Touche une ligne pour savoir ce qu'elle apporte.</p><div class="plist">${L.map(row).join('')}</div>`, [{ t: 'Fermer' }]);
  document.querySelector('.prow.cur')?.scrollIntoView({ block: 'center' });
  document.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => { const p = L.find(x => x.id === b.dataset.pw); modal(`<div class="center">${icon(p.icon, { size: 60, color: p.color })}</div><h2 class="center">${esc(nameOf(c, p))}</h2><p>${esc(p.what)}</p><ul class="how small">${p.gain.map(g => `<li>${esc(g)}</li>`).join('')}</ul><p class="small muted">Où : ${esc(p.where)}.</p>`, [{ t: 'Fermer' }]); });
  return done;
}

/* ---------- Annonce ---------- */
let busy = false;
const calm = () => !document.querySelector('.modal-bg,.clash') && !document.body.classList.contains('in-run');
// Au retour sur un écran d'accueil : une seule annonce, et la suivante seulement après avoir joué entre-temps
export async function pathNews(c, force) {
  if (busy || !c.known) return;
  const p = list().find(x => featOpen(c, x.id) && !c.known[x.id]), bk = !p && UI.rulesDue?.(c);   // le Livre des règles, pour une Bibliothèque déjà construite
  if (!bk && (!p || (!force && c.newsXp === c.xp))) return;
  busy = true;
  try {
    for (let i = 0; i < 40 && !calm(); i++) await new Promise(r => setTimeout(r, 400));   // courrier du jour, butin : chacun son tour
    if (!calm() || me() !== c) return;
    if (bk) return await UI.rules(c);
    c.known[p.id] = 1; c.open[p.id] = 1; c.newsXp = c.xp; gift(c, p); saveLocal(); sfx('lvl');
    const go = await show(c, p);
    if (document.body.classList.contains('in-run')) return; UI.refresh?.(); if (go) launch(c, p);
  } finally { busy = false; }
}
const nb = s => esc(s).replace(/ ([:;!?»])/g, '\u00a0$1');   // jamais un signe seul au début d'une ligne
function show(c, p) {
  return new Promise(ok => {
    const d = document.createElement('div'); d.className = 'modal-bg news'; d.style.setProperty('--pc', p.color);
    d.innerHTML = `<div class="newsp"><div class="newsart">${artOf(c, p)}<div class="pshade"></div><div class="newsic">${icon(p.icon, { frame: false, size: 84, color: p.color })}</div></div>
      <div class="newsb"><p class="newsk">Nouveau</p>${p.km && document.body.classList.contains('km-all') ? `<h1 class="km">${esc(p.km)}</h1>` : `<h1>${esc(nameOf(c, p))}</h1>${p.km ? `<p class="km">${esc(p.km)}</p>` : ''}`}<p>${nb(p.what)}</p><ul>${p.gain.map(g => `<li>${nb(g)}</li>`).join('')}</ul><p class="small muted">Tu le retrouveras ici : ${esc(p.where)}.</p>
      ${UI.rulesNote?.(c) || ''}${p.gift ? `<p class="newsg">${icon('chest', { frame: false, size: 22, color: '#ffd24a' })} Pour essayer : ${esc(p.gift)}.</p>` : ''}
      <button class="btn block" data-i="0">${esc(p.try)}</button><button class="btn ghost block" data-i="1">Plus tard</button></div></div>`;
    d.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) { d.remove(); ok(b.dataset.i === '0'); } });
    document.body.append(d);
  });
}
function gift(c, p) {
  const add = (k, n) => c.bag[k] = (c.bag[k] || 0) + n;
  if (p.id === 'aid') add('linen', 2);
  if (p.id === 'fish') add('bait', 1);
  if (p.id === 'cook') add('fish_goujon', 3);
  if (p.id === 'bastion' && !c.recruits?.length) c.freeRec = 1;
  if (p.id.startsWith('bg_')) giveTokens(c, 1);
  if (p.id === 'fish' || p.id === 'cook') profOf(c);
}
const launch = (c, p) => { if (p.id.startsWith('b_')) UI.go.building(p.id.slice(2)); else if (p.id.startsWith('bg_')) UI.go.bg(p.id.slice(3)); else UI.go[p.id]?.(); };

/* ---------- Le doigt posé sur le bon bouton ---------- */
export async function coach(sel, text) {
  let el; for (let i = 0; i < 20 && !(el = document.querySelector(sel)); i++) await new Promise(r => setTimeout(r, 100));
  document.querySelector('.coach')?.remove(); if (!el) return;
  el.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 120)); if (!el.isConnected) return;
  const d = document.createElement('div'), r = el.getBoundingClientRect(), up = r.top > innerHeight * .55;
  d.className = 'coach' + (up ? ' up' : ''); d.innerHTML = `<b>${text}</b>`; document.body.append(d); el.classList.add('coached');
  const w = Math.min(280, innerWidth - 24); d.style.width = w + 'px'; const x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  d.style.left = x + 'px'; d.style.top = (up ? r.top - d.offsetHeight - 14 : r.bottom + 14) + 'px'; d.style.setProperty('--ax', Math.max(16, Math.min(w - 16, r.left + r.width / 2 - x)) + 'px');
  const off = () => { d.remove(); el.classList.remove('coached'); document.removeEventListener('pointerdown', off, true); removeEventListener('scroll', off, true); };
  setTimeout(() => { document.addEventListener('pointerdown', off, true); addEventListener('scroll', off, true); }, 350);
}
