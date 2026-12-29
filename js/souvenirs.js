// Les Souvenirs d'Azeroth : une fois sa quête réussie, un personnage confie ce qu'il a vécu pendant les guerres d'avant.
// data/wow/souvenirs.json : ev = les pages de l'histoire, dans l'ordre du temps ; mem = les voix (u, q : la quête ; f : faction, N = les deux ; ctx : ce qu'il faut savoir avant de lire ; nw : mots nouveaux de l'acte 1).
// Rien à gagner, tout se déduit des quêtes finies. Une voix de l'autre camp s'ouvre quand toutes les quêtes de son unité sont finies.
// Sauvegarde : c.sv = { id de la voix : 1 } une fois lue.
import { D, saveLocal, npcInfo, questDone, modeOf } from './game.js';
import { $, $$, esc, sfx, speak, hasAudio } from './core.js';
import { icon } from './icons.js';
import { kmHTML } from './ex.js';
import { portrait } from './portraits.js';
import { frame, shut } from './craft.js';
import { foot, nav } from './regles.js';
import { mark, canonBox, canonSrc, isOwn } from './canon.js';

const COL = '#9db8d0', bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), s = n => n > 1 ? 's' : '', other = c => c.faction === 'H' ? 'Alliance' : 'Horde';
const nb = t => esc(t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'));
const all = () => D.souv?.mem || [], evs = () => D.souv?.ev || [], idOf = m => `${m.u}.${m.q}.${m.f}`, mine = (c, m) => m.f === 'N' || m.f === c.faction, unit = m => D.base.byId[m.u];
const isOpen = (c, m) => { const u = unit(m); return !!c.ng || !!u && (mine(c, m) ? questDone(c, u, { id: m.q }) : u.quests.every(q => questDone(c, u, q))); };
const hard = c => modeOf(c) === 'hard';
export const souvCount = c => [all().filter(m => isOpen(c, m)).length, all().length];
export const souvNew = c => all().filter(m => isOpen(c, m) && !c.sv?.[idOf(m)]);
const seen = (c, L) => { c.sv = c.sv || {}; L.forEach(m => { c.sv[idOf(m)] = 1; }); saveLocal(); };

// Une voix : le portrait, le nom, la réplique et sa traduction (en Hardcore, il faut la demander)
function voice(c, m, sub) {
  const inf = npcInfo(m.n, m.f === 'N' ? c.faction : m.f), k = m.f === 'N' ? '' : m.f;
  return `<div class="svv ${k}"><p class="svmk"><span>${mark('o', 18)} Témoignage inventé</span>${isOwn(m.n) ? '' : `<span>${mark('c', 18)} Personnage canon</span>`}</p><div class="svh"><span>${portrait(inf, m.n, { size: 54 })}</span><div><b>${esc(m.n)}${sub ? ' te confie un souvenir' : ''}</b><small>${sub || esc([m.f === 'N' ? '' : m.f === 'A' ? 'Côté Alliance' : 'Côté Horde', unit(m)?.code].filter(Boolean).join(' · '))}</small></div></div>
    <p class="svctx" ${hard(c) ? 'hidden' : ''}>${nb(m.ctx)}</p><div class="gsay">${kmHTML(m.km, { translit: c.opts.translit && !hard(c) })}${hasAudio(m.km, m.v) ? `<button type="button" class="say sm" data-svs="${idOf(m)}" aria-label="Écouter">${icon('speaker', { frame: false, size: 18 })}</button>` : ''}${hard(c) ? '<button type="button" class="svt" data-svt>Voir la traduction</button>' : ''}<span class="gfr" ${hard(c) ? 'hidden' : ''}>${nb(m.fr)}</span></div>${m.nw ? `<p class="svnw"><span>Nouveau :</span> ${m.nw.map(({ km: k, fr: f }) => `<button type="button" data-svw="${k}"><b class="km">${k}</b> ${esc(f)}</button>`).join('')}</p>` : ''}</div>`;
}
const wire = root => {
  $$('[data-svw]', root).forEach(b => b.onclick = () => speak(b.dataset.svw, { voice: 'f' }));
  $$('[data-svs]', root).forEach(b => b.onclick = () => { const m = all().find(x => idOf(x) === b.dataset.svs); speak(m.km, { voice: m.v }); });
  $$('[data-svt]', root).forEach(b => b.onclick = () => { b.nextElementSibling.hidden = false; $('.svctx', b.closest('.svv')).hidden = false; b.remove(); });
};

/* ---------- Fin de quête : le personnage se confie ---------- */
export function souvBox(c, u, q) {
  if (c.ng || !D.souv) return '';
  const m = all().find(x => x.u === u.id && x.q === q.id && mine(c, x)), full = u.quests.every(x => questDone(c, u, x)), n = full ? all().filter(x => x.u === u.id && !mine(c, x)).length : 0;
  const more = n ? `<p class="small svo">${bare('g_hourglass', COL, 18)} <span>L'unité est finie : ${n > 1 ? `${n} voix de l'autre camp s'ouvrent` : 'une voix de l\'autre camp s\'ouvre'} aussi (${other(c)}).</span></p>` : '';
  if (!m) return more && `<div class="panel svbox">${more}<button class="btn ghost small" data-svall>Les Souvenirs d'Azeroth</button></div>`;
  const e = evs().find(x => x.id === m.ev); seen(c, [m]);
  return `<div class="panel svbox">${voice(c, m, `${esc(e.title)} · ${esc(e.when.replace(/^./, x => x.toLowerCase()))}`)}${more}<button class="btn ghost small" data-svall="${e.id}">Lire cette page d'histoire</button></div>`;
}
export function wireSouv(c) { const b = $('.svbox'); if (!b) return; wire(b); $('[data-svall]', b).onclick = () => { sfx('tap'); const e = $('[data-svall]', b).dataset.svall; e ? page(c, evs().findIndex(x => x.id === e), shut) : souvView(c, shut); }; }

/* ---------- La Bibliothèque ---------- */
export function souvCard(c) {
  if (!D.souv) return ''; const [n, t] = souvCount(c), k = souvNew(c).length;
  return `<button class="crybar svcard" data-souv style="--c:${COL}">${bare('g_hourglass', COL, 38)}<span class="grow"><b>Souvenirs d'Azeroth</b><span class="small muted">${n ? `${n} voix sur ${t}, d'avant ton arrivée` : 'Finis des quêtes : certains se confieront'}</span></span>${k ? `<em class="bnew">${k}</em>` : '<i class="chev">›</i>'}</button>`;
}
export function souvView(c, quit) {
  const [n, t] = souvCount(c), nw = souvNew(c);
  frame({ b: COL }, 'Souvenirs d\'Azeroth', `<div class="svtop"><button class="km" data-svkm>${esc(D.souv.km)}</button><p>Ce que les gens d'ici ont vécu avant ton arrivée, dans l'ordre du temps. Chaque voix s'ouvre avec sa quête, et celles de l'autre camp quand l'unité est finie.</p><p class="svleg"><span>${mark('c', 20)} L'histoire est celle de Warcraft.</span><span>${mark('o', 20)} Les voix sont à nous.</span></p><span class="small muted">${n} voix ouverte${s(n)} sur ${t}</span><span class="bar"><i style="width:${n / t * 100}%"></i></span></div>
    <div class="svl">${evs().map((e, i) => { const L = all().filter(m => m.ev === e.id), on = L.filter(m => isOpen(c, m)).length, x = nw.filter(m => m.ev === e.id).length; return `<button data-ev="${i}" class="${on ? '' : 'seal'}">${bare(on ? e.ic : 'lock', on ? COL : '#8d8371', 30)}<span class="grow"><small>${esc(e.when)}</small><b>${esc(e.title)}</b></span>${x ? `<em>${x}</em>` : `<u>${on}/${L.length}</u>`}</button>`; }).join('')}</div>`, quit);
  $('.cro').classList.add('rgb'); $('.cro [data-svkm]').onclick = () => speak(D.souv.km, { voice: 'f' });
  $$('.cro [data-ev]').forEach(b => b.onclick = () => { sfx('tap'); page(c, +b.dataset.ev, quit); });
}
function page(c, i, quit) {
  const e = evs()[i], L = all().filter(m => m.ev === e.id), on = L.filter(m => isOpen(c, m)), off = L.filter(m => !isOpen(c, m)); seen(c, on);
  const wait = off.map(m => `<p class="svw">${bare('lock', '#8d8371', 16)} <span>${mine(c, m) ? `Une voix à entendre dans l'unité <span class="nw">${esc(unit(m).code)}</span>` : `Une voix côté ${other(c)} : finis l'unité <span class="nw">${esc(unit(m).code)}</span>`}</span></p>`).join('');
  frame({ b: COL }, `<small>${esc(e.when)}</small>`, `<div class="svp"><header>${bare(on.length ? e.ic : 'lock', on.length ? COL : '#8d8371', 46)}<div><h3>${nb(e.title)}</h3><button class="km" data-svkm>${esc(e.km)}</button></div></header>${on.length ? canonBox('c', `<p>${nb(e.d)}</p>`, `Raconté dans ${canonSrc(e.id)}`) : '<p class="muted">Personne ne t\'en a encore parlé.</p>'}${on.map(m => voice(c, m)).join('')}${wait}</div><div class="grow"></div>${foot(i > 0 ? 'Avant' : '', 'Chronologie', i < evs().length - 1 ? 'Après' : '')}`, quit);
  const o = $('.cro'); o.classList.add('rgb'); $('[data-svkm]', o).onclick = () => speak(e.km, { voice: 'f' }); wire(o);
  nav(() => i > 0 && (sfx('tap'), page(c, i - 1, quit)), () => souvView(c, quit), () => i < evs().length - 1 && (sfx('tap'), page(c, i + 1, quit)));
}
window.__azkSouv = { open: (c, i) => i == null ? souvView(c, shut) : page(c, i, shut), list: () => all(), box: souvBox };
