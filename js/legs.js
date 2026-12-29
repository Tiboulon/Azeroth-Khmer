// Transmettre ses métiers : ce qu'un métier mené à 300 laisse au héros de la Nouvelle Partie+ (règles et calcul dans ng.js, textes dans « legs » de professions.json).
// Le joueur l'apprend dès le début de l'acte 2 (annonce, carte de l'onglet Métiers, aide de chaque métier, Livre des règles), et l'avertissement revient au moment de partir.
import { D, saveLocal, leg } from './game.js';
import { legRows, LEG_MAX, ngReady } from './ng.js';
import { $, esc, modal, sfx } from './core.js';
import { icon } from './icons.js';

let UI = {};
export const setLegsUI = o => { UI = o; };
const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), day = () => new Date().toDateString();
const cap = s => s[0].toUpperCase() + s.slice(1), first = c => !c.ng && !!c.a2?.mode;
const LEGS = () => D.prof.legs, left = x => LEG_MAX - x.sk;
export const legCount = c => legRows(c).filter(x => x.ok).length;

const rowHTML = x => `<li class="legr ${x.ok ? 'ok' : ''}">${bare(x.icon, x.col, 26)}<div><b>${esc(x.name)}</b><em>${x.k ? `${x.sk} / ${LEG_MAX}` : 'à choisir'}</em><span class="bar"><i style="width:${Math.min(100, x.sk / LEG_MAX * 100)}%;background:${x.col}"></i></span><small>${x.k ? `<b>${esc(x.leg.name)}</b> : ${esc(x.leg.eff)}.` : 'Choisis-le à la Foire de Sombrelune : chacun des cinq laisse son objet légendaire.'}</small></div>${x.ok ? '<strong>✓</strong>' : ''}</li>`;

/* ---------- Premier héros : tout savoir avant de partir ---------- */
export function legSheet(c) {
  const R = legRows(c), n = R.filter(x => x.ok).length;
  return modal(`<div class="center">${bare('crown', '#ffd24a', 48)}</div><h2 class="center">Transmettre ses métiers</h2>
    <p>Une fois l'acte 2 et ses raids terminés, tu pourras lancer la <b>Nouvelle Partie+</b> : un nouveau héros prend la suite. Chaque métier mené à <b>${LEG_MAX}</b> avant ce départ lui laisse un cadeau.</p>
    <ul class="legl">${R.map(rowHTML).join('')}</ul><p class="center small"><b>${n} / ${R.length}</b> à transmettre</p>
    <ul class="how small"><li>Les cadeaux sont pour le nouveau héros : il les reçoit au départ, pas avant.</li><li>Le départ ne se fait qu'une fois. Un métier fini après ne compte plus.</li><li>Si ton métier principal est à ${LEG_MAX}, ton nouveau héros devra en choisir un autre. Sinon, il pourra reprendre le même.</li><li>Ses points repartent de zéro, mais il garde ton journal de pêche, ton livre de cuisine, tes étoiles et leurs récompenses. De nouveaux poissons et de nouvelles recettes l'attendent.</li></ul>`, [{ t: 'Compris' }]);
}
// Dans l'aide de chaque métier et au serment du métier principal
export const legNote = (c, k) => { const L = LEGS()?.[k]; return !L || c.ng ? '' : `<div class="legn">${bare('crown', '#ffd24a', 20)}<span><b>Nouvelle Partie+</b> : à ${LEG_MAX} avant ton départ, ton prochain héros reçoit un cadeau : <b>${esc(L.name)}</b>. ${esc(cap(L.eff))}.</span></div>`; };
export function legCard(c) {
  if (first(c)) { const R = legRows(c), n = R.filter(x => x.ok).length; return `<button class="crybar legc" data-legs>${bare('crown', '#ffd24a', 34)}<span class="grow"><span class="small muted">Pour la Nouvelle Partie+</span><b>Transmettre ses métiers</b></span><em>${n} / ${R.length}</em></button>`; }
  if (!c.ng?.legs?.length) return '';
  const tp = leg(c, 'inge') && c.ng.tpx?.tp !== day();
  return `${tp ? `<button class="crybar legc" data-tpleg>${bare('e_vortex', '#ff8a3a', 34)}<span class="grow"><span class="small muted">Une destination surprise par jour</span><b>Téléporteur de Gadgetzan</b></span><em>Prêt</em></button>` : ''}<button class="crybar legc" data-legs>${bare('crown', '#ffd24a', 34)}<span class="grow"><span class="small muted">Laissé par ${esc(c.ng.rival.name)}</span><b>Ce qu'on t'a transmis</b></span><em>${c.ng.legs.length}</em></button>`;
}
export function wireLegs(c) {
  $('[data-legs]')?.addEventListener('click', () => { sfx('tap'); c.ng ? gotSheet(c) : legSheet(c); });
  $('[data-tpleg]')?.addEventListener('click', () => UI.teleport(c));
}
/* ---------- Nouveau héros : ce qu'il a reçu ---------- */
const gotSheet = c => modal(`<div class="center">${bare('crown', '#ffd24a', 48)}</div><h2 class="center">Ce qu'on t'a transmis</h2><p>${esc(c.ng.rival.name)} a laissé ça derrière ${c.ng.rival.sex === 'f' ? 'elle' : 'lui'}. Tu ne sais pas encore pour qui.</p><ul class="legl">${c.ng.legs.map(k => { const L = LEGS()[k]; return `<li class="legr ok">${bare(L.icon, L.col, 26)}<div><b>${esc(L.name)}</b><small>${esc(cap(L.eff))}.</small></div></li>`; }).join('')}</ul>`, [{ t: 'Fermer' }]);
// La première page de la création : ce qui suit, et ce qui manque
export function legLines(o, li) {
  const R = legRows(o), miss = R.filter(x => !x.ok);
  return [...R.filter(x => x.ok).map(x => li(x.leg.icon, x.leg.col, esc(x.leg.name), `${esc(x.name)} à ${LEG_MAX} : ${esc(x.leg.eff)}`)), li('j_book', '#ffb03a', 'Tes carnets de pêche et de cuisine', 'espèces, plats et étoiles. Six poissons et dix recettes de plus à découvrir'), miss.length ? li('lock', '#8d8371', 'Rien de plus', `${miss.map(x => x.k ? `${esc(x.name)} (${x.sk} / ${LEG_MAX})` : 'pas de métier principal').join(', ')}`) : ''].filter(Boolean);
}
/* ---------- Au moment de partir ---------- */
export async function legWarn(o) {
  const R = legRows(o), miss = R.filter(x => !x.ok); if (!miss.length) return true;
  const r = await modal(`<div class="center">${bare('g_hourglass', '#ff9a4a', 48)}</div><h2 class="center">Attends : ${miss.length > 1 ? `${miss.length} métiers ne sont` : 'un métier n\'est'} pas à ${LEG_MAX}</h2>
    <p>Chaque métier mené à ${LEG_MAX} <b>avant le départ</b> laisse un cadeau à ton nouveau héros. Si tu pars maintenant, il ne recevra pas :</p>
    <ul class="legl">${miss.map(x => `<li class="legr">${bare(x.icon, x.col, 26)}<div><b>${x.k ? esc(x.leg.name) : 'L\'objet légendaire d\'un métier principal'}</b><small>${x.k ? `${esc(cap(x.leg.eff))}. Il manque <b>${left(x)} point${left(x) > 1 ? 's' : ''}</b> en ${esc(x.main ? `métier principal (${x.name.toLowerCase()})` : x.name)}.` : 'Tu n\'en as pas encore choisi.'}</small></div></li>`).join('')}</ul>
    <p class="small" style="color:var(--ambre)">Ce départ ne se fait qu'une fois. ${esc(o.name)} restera jouable, mais finir un métier plus tard ne donnera plus rien au nouveau héros.</p>`, [{ t: 'Rester et finir' }, { t: 'Partir quand même', c: 'ghost' }]);
  return r === 1;
}
