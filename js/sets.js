// Sets d'équipement : ce qui les rend visibles. Les règles sont ailleurs : bonus et comptage dans js/game.js (setBonuses, setBg), effets de bataille dans js/pvp.js,
// contenu dans data/wow/pvp.json (arsenal.sets) et data/wow/sets.json (raids). `who` : 'hero' ou une recrue.
import { $in as $, $$in as $$, esc, modal, sfx } from './core.js';
import { D, item, wearer, setCount, setsOn, setBonuses, rankOf } from './game.js';
import { icon } from './icons.js';

let UI = {};
export const setSetsUI = o => { UI = o; };
const ROLE = { off: ['honor', '#ffd24a'], tank: ['tank', '#8fc1ff'], dps: ['dps', '#ff9a5a'], heal: ['heal', '#8be59a'] };
const look = S => S.pvp ? ROLE[S.role] : ['s_robe', '#c07aff'];
const body = (c, who) => who === 'hero' ? c : who, pl = (n, s = 's') => n > 1 ? s : '';
const nmOf = S => S.name.split(' : ').pop(), base = k => k?.startsWith?.('n:') ? k.slice(2) : k;
export const shopSetId = (c, role, t) => `pvp${t}_${role}_${c.faction}`;

// Une barre d'une case par pièce, les paliers plus hauts que les autres
const bar = (S, n, to = n) => { const th = S.bonus.map(b => b[0]); return `<div class="sekb">${S.items.map((_, i) => `<i class="${i < Math.min(n, to) ? 'on' : i < to ? 'new' : i < n ? 'lost' : ''} ${th.includes(i + 1) ? 'th' : ''}"></i>`).join('')}</div>`; };
// Les bonus, comme sur une fiche d'objet de WoW : actifs en vert, à venir en gris. `to` : ce que deviendrait le compte
// `only` : 'near' = actifs et prochain ; 'diff' = ce qui change et prochain (les fiches courtes)
const rows = (S, n, to = n, only = '') => { const nx = S.bonus.find(b => b[0] > to)?.[0], L = S.bonus.filter(([k]) => !only || k === nx || (only === 'near' ? k <= to : (n >= k) !== (to >= k))); return `<ul class="sekl">${L.map(([k, , t]) => `<li class="${n >= k && to >= k ? 'on' : to >= k ? 'new' : n >= k ? 'lost' : k === nx ? 'nx' : ''}"><i>${k}</i><span>${esc(t)}${k === nx ? ` <em>encore ${k - to} pièce${pl(k - to)}</em>` : ''}</span></li>`).join('')}</ul>`; };
const head = (S, n, sub = '') => { const [ic, col] = look(S); return `<div class="sekh">${icon(ic, { frame: false, size: 26, color: col })}<span class="grow"><b>${esc(nmOf(S))}</b>${sub ? `<small>${sub}</small>` : ''}</span><strong>${n}<small>/${S.items.length}</small></strong></div>`; };
// pièces du set possédées mais portées par quelqu'un d'autre, ou au sac
const spare = (c, who, S) => { const eq = Object.values(body(c, who).eq || {}).map(base); return S.items.filter(k => !eq.includes(k) && ((c.inv || []).includes(k) || (c.inv || []).includes('n:' + k))).length; };

// Fiche complète d'un set pour quelqu'un : boutique, raid
export function setCard(c, who, sid, { sub = '' } = {}) {
  const S = D.sets?.[sid]; if (!S) return ''; const n = setCount(body(c, who), sid), sp = spare(c, who, S);
  return `<button class="sekc" data-setid="${sid}" style="--sc:${look(S)[1]}">${head(S, n, sub || `Porté par ${esc(UI.nm(c, who))}${sp ? ` · ${sp} autre${pl(sp)} à toi` : ''}`)}${bar(S, n)}${rows(S, n)}</button>`;
}
// Sous la silhouette : les sets commencés, le plus avancé d'abord
export function setChips(c, who) {
  const on = Object.entries(setsOn(body(c, who))).sort((a, b) => b[1] - a[1]); if (!on.length) return '';
  return `<div class="sekg"><h4>Sets portés</h4>${on.map(([sid, n]) => { const S = D.sets[sid], [ic, col] = look(S), act = S.bonus.filter(b => n >= b[0]).length, nx = S.bonus.find(b => b[0] > n); return `<button class="sekt ${act ? 'on' : ''}" data-setid="${sid}" style="--sc:${col}">${icon(ic, { frame: false, size: 24, color: col })}<span class="grow"><b>${esc(nmOf(S))}</b>${bar(S, n)}<small>${act ? `${act} bonus actif${pl(act)}` : 'Aucun bonus encore'}${nx ? ` · ${nx[0] - n} pièce${pl(nx[0] - n)} avant le suivant` : ' · set complet'}</small></span><strong>${n}<small>/${S.items.length}</small></strong></button>`; }).join('')}</div>`;
}
// La pièce regardée appartient à un set : ce que son porteur y gagne ou y perd
export function setDelta(c, who, k, skip = false) {   // skip : le bloc du set est affiché juste en dessous
  const w = body(c, who), it = item(k); if (!it || w.eq?.[it.slot] === k) return '';
  const w2 = { eq: { ...w.eq, [it.slot]: k } }, a = setsOn(w), b = setsOn(w2), out = [];
  [...new Set([it.set, ...Object.keys(a), ...Object.keys(b)])].filter(s => D.sets?.[s] && (a[s] || 0) !== (b[s] || 0) && !(skip && s === it.set)).forEach(s => {
    const S = D.sets[s], x = a[s] || 0, y = b[s] || 0; out.push(`<span class="${y > x ? 'inf' : 'low'}">Set ${esc(nmOf(S))} : ${x} → ${y} pièce${pl(y)} sur ${S.items.length}</span>`);
    S.bonus.forEach(([need, , t]) => { if (x < need && y >= need) out.push(`<span class="up">Bonus gagné : ${esc(t)}</span>`); if (x >= need && y < need) out.push(`<span class="down">Bonus perdu : ${esc(t)}</span>`); });
  });
  return out.length ? `<div class="sekd small">${out.join('')}</div>` : '';
}
// Bloc de set dans une fiche d'objet
export function setBlock(c, who, k, only = 'near') {
  const S = D.sets?.[item(k)?.set], sid = item(k)?.set; if (!S) return '';
  const w = body(c, who), n = setCount(w, sid), to = setCount({ eq: { ...w.eq, [item(k).slot]: k } }, sid);
  return `<div class="sekc in" style="--sc:${look(S)[1]}">${head(S, to, to > n ? `Avec cette pièce pour ${esc(UI.nm(c, who))}` : `Porté par ${esc(UI.nm(c, who))}`)}${bar(S, n, to)}${rows(S, n, to, only)}</div>`;
}
// Toutes les pièces, une par une : portée, à toi, ou à trouver
export function setModal(c, who, sid) {
  const S = D.sets?.[sid]; if (!S) return; const w = body(c, who), n = setCount(w, sid), eq = Object.values(w.eq || {}), inv = c.inv || [], r = rankOf(c);
  const where = k0 => {
    const L = [k0, 'n:' + k0], k = L.find(x => eq.includes(x)) || L.find(x => inv.includes(x)) || k0, on = eq.includes(k), own = inv.includes(k), x = own && !on && wearer(c, k), g = S.pvp && D.pvp.gear.find(y => `${y.item}_${S.fac}` === k0);
    return [k, on ? 'on' : own ? 'own' : '', on ? 'portée' : x ? `sur ${esc(x === 'hero' ? c.name : c.recruits.find(y => y.id === x)?.name || '')}` : own ? 'dans ton sac' : g ? (r >= g.rank ? 'à acheter' : `rang ${g.rank}`) : 'en raid'];
  };
  return modal(`<div style="--sc:${look(S)[1]}">${head(S, n, `Porté par ${esc(UI.nm(c, who))}`)}${bar(S, n)}${rows(S, n)}<ul class="sekp">${S.items.map(k0 => { const [k, cl, t] = where(k0), it = item(k); return `<li class="${cl}">${icon(UI.ico(k), { frame: false, size: 22, color: cl ? UI.q[it.q] : '#6b5c48' })}<span class="grow">${esc(it.name)}</span><small>${t}</small></li>`; }).join('')}</ul>${S.pvp ? '<p class="small muted">Les caractéristiques comptent partout. Les autres bonus jouent en champ de bataille.</p>' : ''}</div>`, [{ t: 'Fermer' }]);
}
export const wireSets = (c, who, root) => $$('[data-setid]', root).forEach(b => b.onclick = () => setModal(c, who, b.dataset.setid));

/* ---- Un palier franchi se fête ---- */
const act = w => setBonuses(w).map(([, t, s]) => [s, t]);
// Exécute `fn` (qui change l'équipement de `who`), puis fête les bonus gagnés. Renvoie true si l'annonce s'est affichée
export function withSets(c, who, fn) {
  const a = act(body(c, who)).map(x => x.join('|')); fn();
  const won = act(body(c, who)).filter(x => !a.includes(x.join('|'))); if (!won.length) return false;
  cheer(c, who, won); return true;
}
function cheer(c, who, won) {
  const S = D.sets[won[0][0]], n = setCount(body(c, who), won[0][0]), [ic, col] = look(S), d = document.createElement('div'); d.className = 'sekw'; d.style.setProperty('--sc', col); d.setAttribute('role', 'status');
  d.innerHTML = `<div><span class="sekwi">${icon(ic, { frame: false, size: 58, color: col })}</span><small>${esc(UI.nm(c, who))} · ${n} pièce${pl(n)} sur ${S.items.length}</small><b>${esc(nmOf(S))}</b>${bar(S, n)}${won.map(([, t]) => `<p>${esc(t)}</p>`).join('')}</div>`;
  $$('.sekw').forEach(x => x.remove()); document.body.append(d); setTimeout(() => sfx('epic'), 120); navigator.vibrate?.([40, 30, 80]);
  let t = 0; const end = () => { clearTimeout(t); d.classList.add('out'); setTimeout(() => d.remove(), 260); }; d.onclick = end; t = setTimeout(end, 3600 + 900 * (won.length - 1));
}

/* ---- Champ de bataille : les bonus actifs de l'escouade ---- */
export const setTag = (c, who) => { const b = setBonuses(body(c, who)); if (!b.length) return ''; const n = setsOn(body(c, who)), sid = Object.keys(n).filter(s => b.some(x => x[2] === s)).sort((x, y) => n[y] - n[x])[0], S = D.sets[sid], [ic, col] = look(S); return `<span class="sekm" style="--sc:${col}">${icon(ic, { frame: false, size: 13, color: col })}${n[sid]}/${S.items.length}</span>`; };
export function squadSets(c, team) {
  const L = team.map(w => [w, setBonuses(body(c, w))]).filter(x => x[1].length), n = L.reduce((a, x) => a + x[1].length, 0);
  return n ? `<button class="sekq" data-squadsets>${icon('honor', { frame: false, size: 20, color: '#ffd24a' })}<b>${n} bonus de set actif${pl(n)}</b><i>›</i></button>` : '';
}
export const squadModal = (c, team) => modal(`<h2>Bonus de set</h2>${team.map(w => { const L = setBonuses(body(c, w)); if (!L.length) return ''; const by = {}; L.forEach(([, t, s]) => (by[s] ||= []).push(t)); return `<h4>${esc(UI.nm(c, w))}</h4>` + Object.entries(by).map(([s, T]) => `<p class="small muted" style="margin:0">${esc(nmOf(D.sets[s]))} · ${setCount(body(c, w), s)} / ${D.sets[s].items.length}</p><ul class="sekl">${T.map((t, i) => `<li class="on"><i>${D.sets[s].bonus[i][0]}</i><span>${esc(t)}</span></li>`).join('')}</ul>`).join(''); }).join('')}`, [{ t: 'Compris' }]);
