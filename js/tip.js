// Les bulles du jeu : un seul modèle et une seule règle de place, pour les messages, les gains et les explications.
// Une bulle se pose au-dessus de ce qu'on vient de toucher (au-dessous s'il manque de place), jamais sous la barre du haut,
// jamais sous les onglets, et jamais sur une autre bulle : la nouvelle pousse les anciennes, trois au plus restent à l'écran.
import { icon } from './icons.js';

const KIND = {   // couleur de l'accent (variables de css/app.css) et médaillon quand le texte n'a pas d'icône à lui
  gain: ['--or-vif', 'e_sparkles'], coin: ['--gold', 'coins'], ok: ['--ok', 'heart'], no: ['--braise', 'lock'], info: ['--azur', 'scroll'], epic: ['--violet', 'crown']
};
const NO = /^(?:Pas |Il faut |Il te manque|Termine d'abord|Ouvre d'abord|Lis d'abord|Tes points de vie sont déjà|Rien à |Rien |Audio pas|Voix pas|Réseau|Copie impossible|Micro|Garde-manger plein|Cette recrue est|Cette unité|Un croquis par jour|Ton comptoir rouvre|Plat abandonné|Fabrication abandonnée|Commande abandonnée|Réussis |La partie n'a pas|Medivh ne voit|Ton diablotin ne|Les poissons sont muets|Mode Hardcore : la)/;
const EMO = /^((?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u;
export const kindOf = txt => NO.test(txt) ? 'no' : /^Vendu|pièces? d'(?:or|argent)|La solde/.test(txt) ? 'coin' : /légendaire|Nouveau titre|^Niveau \d|Talent appris/i.test(txt) ? 'epic' : /\+\s?\d|reçu|à toi|apprise?|Dans ton sac|Ajouté|achetée|porte :|Rassasié|clients fidèles|mots !|joker|rejoint/i.test(txt) ? 'gain' : 'info';

const live = [];   // de la plus ancienne à la plus récente
let last = { t: 0 };
// le dernier appui : sa place est notée tout de suite, car l'écran est souvent redessiné avant que la bulle n'arrive
if (typeof addEventListener === 'function') addEventListener('pointerdown', e => {
  const now = performance.now(); [...live].forEach(o => { if (!o.el.classList.contains('stay') && now - o.t0 > (o.kind === 'epic' ? 2200 : 900)) drop(o); });   // un nouvel appui range les bulles déjà lues
  const el = e.target.closest?.('button,a,label,input,.card,.item,[data-i],[data-tip]') || e.target, r = el.getBoundingClientRect?.();
  last = { el, t: Date.now(), x: e.clientX, y: e.clientY, r: r && r.height < 170 ? { left: r.left, top: r.top, bottom: r.bottom, width: r.width } : null };
}, true);

// La bande libre : sous la barre du haut (ou l'encoche), au-dessus des onglets ou du bouton du bas
let probe;
function band() {
  if (!probe?.isConnected) { probe = document.createElement('i'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.append(probe); }
  const st = getComputedStyle(probe), H = innerHeight, over = document.querySelector('.modal-bg,.cro,.rv,.abc-bg,.wp-bg,.glyphpick'), box = s => { const r = over ? null : document.querySelector(s)?.getBoundingClientRect(); return r?.height ? r : null; };
  const hud = box('.hud'), low = box('.foot') || box('.tabs'), up = over?.classList.contains('cro') ? over.querySelector('.crtop')?.getBoundingClientRect() : null;
  return [Math.max((parseFloat(st.paddingTop) || 0) + 10, hud && hud.top <= 4 ? hud.bottom + 8 : 0, up && up.top >= 0 && up.top < 40 ? up.bottom + 4 : 0), Math.min(H - (parseFloat(st.paddingBottom) || 0) - 10, low ? low.top - 8 : H)];
}
const drop = (o, fast) => { const i = live.indexOf(o); if (i < 0) return; live.splice(i, 1); clearTimeout(o.t); o.el.classList.add('out'); setTimeout(() => o.el.remove(), fast ? 120 : 260); };
export const clearTips = () => [...live].forEach(o => drop(o, true));

// Pose toutes les bulles : la plus récente garde sa place, les autres montent d'un cran (ou descendent si le haut est plein)
function place() {
  const [lo, hi] = band(), W = innerWidth, m = 10; let done = [];
  [...live].reverse().forEach((o, i) => {
    const w = o.el.offsetWidth, h = o.el.offsetHeight, x = Math.max(m, Math.min(W - w - m, o.x - w / 2)), fits = y => y >= lo - .5 && y + h <= hi + .5 && !done.some(d => y < d.y + d.h + 8 && y + h + 8 > d.y);
    let y = o.y1 - h - 12, up = true; const below = (o.y2 ?? o.y1) + 12;
    if (!fits(y)) { if (!i && fits(below)) { y = below; up = false; } else { const tops = done.map(d => d.y - h - 8), bots = done.map(d => d.y + d.h + 8), near = (a, b) => Math.abs(a - y) - Math.abs(b - y), c = [[Math.max(lo, Math.min(hi - h, y))], tops.sort(near), bots.sort(near)].flat().find(fits); if (c == null) { if (i) return drop(o, true); y = Math.max(lo, Math.min(hi - h, y)); } else y = c; up = null; } }
    const tail = i === 0 && up !== null && o.anchor && (o.at?.isConnected ? Math.abs(o.at.getBoundingClientRect().top - o.ry) < 6 : false);
    o.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; o.el.classList.toggle('tail', !!tail); o.el.classList.toggle('dn', up === false); o.el.style.setProperty('--ax', Math.max(22, Math.min(w - 22, o.x - x)) + 'px');
    done.push({ y, h });
  });
}
/* tip(html, { at, kind, ms, hold }) : at = l'élément visé (sinon le dernier appui, sinon le milieu de l'écran) ;
   hold = reste jusqu'au prochain appui (explications) */
export function tip(html, { at = null, kind = '', ms = 0, hold = false } = {}) {
  const txt0 = Object.assign(document.createElement('div'), { innerHTML: html }).textContent.trim(), em = txt0.match(EMO), txt = em ? txt0.slice(em[0].length) : txt0, k = KIND[kind] ? kind : kindOf(txt);
  const same = live.find(o => o.key === html); if (same) { same.arm(); same.el.classList.remove('bump'); void same.el.offsetWidth; same.el.classList.add('bump'); return same.el; }
  const el = document.createElement('div'); el.className = `tbub${hold ? ' stay' : ''}`; el.setAttribute('role', 'status'); el.style.setProperty('--tk', `var(${KIND[k][0]})`);
  el.innerHTML = `<div class="tipb"><span class="tipm">${em ? em[1] : icon(KIND[k][1], { frame: false, size: 20, color: 'currentColor' })}</span><div class="tipx">${em ? html.replace(em[1], '') : html}</div>${hold ? '' : '<i class="tipf"></i>'}</div>`;
  const dur = hold ? 0 : Math.min(7500, Math.max(ms, 1700 + txt.length * 46, 2200)); el.style.setProperty('--d', dur + 'ms');
  document.body.append(el);
  const recent = Date.now() - last.t < 3000, a = at?.isConnected ? at.getBoundingClientRect() : recent ? last.r : null, who = at?.isConnected ? at : recent ? last.el : null;
  const o = { el, key: html, kind: k, t0: performance.now(), at: who, anchor: !!a, ry: a?.top, x: a ? a.left + a.width / 2 : recent ? last.x : innerWidth / 2, y1: a ? a.top : recent ? last.y - 6 : innerHeight * .42, y2: a ? (a.bottom ?? a.top + a.height) : null };
  o.arm = () => { clearTimeout(o.t); if (dur) { o.t = setTimeout(() => drop(o), dur); const f = el.querySelector('.tipf'); if (f) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } } };
  live.push(o); while (live.length > 3) drop(live[0], true);
  place(); o.arm(); requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('set'); place(); }));   // l'écran a pu être redessiné entre-temps
  return el;
}
// L'écran défile ou change : la pointe ne vise plus rien ; une explication ouverte se ferme
if (typeof addEventListener === 'function') {
  addEventListener('scroll', () => { live.forEach(o => { o.el.classList.remove('tail'); o.anchor = false; if (o.el.classList.contains('stay')) drop(o, true); }); }, { passive: true, capture: true });
  addEventListener('resize', () => live.length && place());
  document.addEventListener('click', e => {
    live.filter(o => o.el.classList.contains('stay')).forEach(o => drop(o, true));
    const b = e.target.closest?.('[data-tip]'); if (b?.dataset.tip) tip(b.dataset.tip.replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x])), { at: b, kind: b.dataset.tipk || 'info', hold: true });   // petite explication au toucher
  });
}
