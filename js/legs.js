// Transmettre ses métiers : ce qu'un métier mené à 300 laisse au héros de la Nouvelle Partie+ (règles et calcul dans ng.js, textes dans « legs » de professions.json).
// Le joueur l'apprend dès le début de l'acte 2 (annonce, carte de l'onglet Métiers, aide de chaque métier, Livre des règles), et l'avertissement revient au moment de partir.
import { D, saveLocal, leg, profOf } from './game.js';
import { legRows, LEG_MAX, ngReady } from './ng.js';
import { $, esc, modal, sfx } from './core.js';
import { icon } from './icons.js';
import { fishSVG } from './fishart.js';
import { echoBtn, echoWay, wireEcho } from './echo.js';

let UI = {};
export const setLegsUI = o => { UI = o; };
const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), day = () => new Date().toDateString();
const cap = s => s[0].toUpperCase() + s.slice(1), first = c => !c.ng && !!c.a2?.mode;
const LEGS = () => D.prof.legs, left = x => LEG_MAX - x.sk;
export const legCount = c => legRows(c).filter(x => x.ok).length;

const rowHTML = x => `<li class="legr ${x.ok ? 'ok' : ''}">${bare(x.icon, x.col, 26)}<div><b>${esc(x.name)}</b><em>${x.k ? `${x.sk} / ${LEG_MAX}` : 'à choisir'}</em><span class="bar"><i style="width:${Math.min(100, x.sk / LEG_MAX * 100)}%;background:${x.col}"></i></span><small>${x.k ? `<b>${esc(x.leg.name)}</b> : ${esc(x.leg.eff)}.` : 'Choisis-le à la Foire de Sombrelune : chacun des cinq laisse son objet légendaire.'}</small></div>${x.ok ? '<strong>✓</strong>' : ''}</li>`;

/* ---------- Premier héros : tout savoir avant de partir ---------- */
export function legSheet(c) {
  const R = legRows(c), n = R.filter(x => x.ok).length, mn = R.find(x => x.main);
  const p = modal(`<div class="center">${bare('crown', '#ffd24a', 48)}</div><h2 class="center">Transmettre ses métiers</h2>
    <p>Une fois l'acte 2 et ses raids terminés, tu pourras lancer la <b>Nouvelle Partie+</b> : un nouveau héros prend la suite. Chaque métier mené à <b>${LEG_MAX}</b> avant ce départ lui laisse un cadeau.</p>
    <ul class="legl">${R.map(rowHTML).join('')}</ul><p class="center small"><b>${n} / ${R.length}</b> à transmettre</p>
    <ul class="how small"><li>Les cadeaux sont pour le nouveau héros : il les reçoit au départ, pas avant.</li><li>Le départ ne se fait qu'une fois. Un métier fini après ne compte plus.</li><li>Si ton métier principal est à ${LEG_MAX}, ton nouveau héros devra en choisir un autre. Sinon, il pourra reprendre le même.</li><li>Ses points repartent de zéro, mais il garde ton journal de pêche, ton livre de cuisine, tes étoiles et leurs récompenses. </li><li><b>Pour les collectionneurs :</b> ${collect(c).ngFish.length} poissons et ${collect(c).ngDish.length} plats n'existent qu'en Nouvelle Partie+. Tous les autres se trouvent dans les deux parties.</li><li><b>Réminiscence :</b> ton métier principal à ${LEG_MAX} renforcera aussi tout ce que ton nouveau héros fabriquera. L'effet dépend du couple de métiers : il y en a vingt.</li></ul>${mn?.k ? `<div class="center">${echoBtn(mn.k)}</div>` : ''}`, [{ t: 'Compris' }]);
  wireEcho(c); return p;
}
// Dans l'aide de chaque métier et au serment du métier principal
export const legNote = (c, k) => { const L = LEGS()?.[k]; return !L || c.ng ? '' : `<div class="legn">${bare('crown', '#ffd24a', 20)}<span><b>Nouvelle Partie+</b> : à ${LEG_MAX} avant ton départ, ton prochain héros reçoit un cadeau : <b>${esc(L.name)}</b>. ${esc(cap(L.eff))}.${D.crafts?.crafts[k] ? ' Et tout ce qu\'il fabriquera en gardera une réminiscence.' : ''}</span></div>`; };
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
const gotSheet = c => modal(`<div class="center">${bare('crown', '#ffd24a', 48)}</div><h2 class="center">Ce qu'on t'a transmis</h2><p>${esc(c.ng.rival.name)} a laissé ça derrière ${c.ng.rival.sex === 'f' ? 'elle' : 'lui'}. Tu ne sais pas encore pour qui.</p><ul class="legl">${c.ng.legs.map(k => { const L = LEGS()[k]; return `<li class="legr ok">${bare(L.icon, L.col, 26)}<div><b>${esc(L.name)}</b><small>${esc(cap(L.eff))}.</small></div></li>`; }).join('')}</ul>${echoWay(c)}`, [{ t: 'Fermer' }]);
// La première page de la création : ce qui suit, et ce qui manque
export function legLines(o, li) {
  const R = legRows(o), miss = R.filter(x => !x.ok);
  return [...R.filter(x => x.ok).map(x => li(x.leg.icon, x.leg.col, esc(x.leg.name), `${esc(x.name)} à ${LEG_MAX} : ${esc(x.leg.eff)}`)), li('j_book', '#ffb03a', 'Tes carnets de pêche et de cuisine', 'recopiés en entier. Six poissons et dix plats n\'existent que dans cette partie'), miss.length ? li('lock', '#8d8371', 'Rien de plus', `${miss.map(x => x.k ? `${esc(x.name)} (${x.sk} / ${LEG_MAX})` : 'pas de métier principal').join(', ')}`) : ''].filter(Boolean);
}
/* ---------- La collection : ce qui se finit ici, et ce qui n'existe qu'en Nouvelle Partie+ ---------- */
const FJ = { fish: 'journal', sea: 'jsea', lake: 'jlake' }, ALL = () => D.profAll || D.prof;
export function collect(c) {
  const p = profOf(c), F = Object.entries(FJ).flatMap(([k, j]) => ALL()[k].filter(x => !x.ng).map(x => p.fishing[j]?.[x.id])), B = ALL().dishes.filter(d => !d.secret && !d.ng).map(d => p.cooking.book?.[d.id]);
  return { fish: F.filter(Boolean).length, fishN: F.length, shiny: F.filter(x => x?.shiny).length, dish: B.filter(x => x?.n).length, dishN: B.length, star: B.reduce((a, x) => a + (x?.st || 0), 0), ngFish: Object.keys(FJ).flatMap(k => ALL()[k].filter(x => x.ng)), ngDish: ALL().dishes.filter(d => d.ng) };
}
const collRow = (ic, col, t, n, N, s) => `<li class="legr ${n >= N ? 'ok' : ''}">${bare(ic, col, 26)}<div><b>${t}</b><em>${n} / ${N}</em><span class="bar"><i style="width:${n / N * 100}%;background:${col}"></i></span><small>${s}</small></div>${n >= N ? '<strong>✓</strong>' : ''}</li>`;
export const collHTML = c => { const K = collect(c); return `<ul class="legl">${collRow('p_fishing', '#5fb3ff', 'Poissons', K.fish, K.fishN, `${K.shiny} en shiny sur ${K.fishN}`)}${collRow('p_cooking', '#ffb03a', 'Plats', K.dish, K.dishN, `${K.star} étoiles sur ${K.dishN * 3}`)}</ul>`; };
// Premier héros, dans son journal et son livre : ce qui manque ici n'est pas à chercher ici
export function ngFishHTML(c) {
  if (!first(c)) return ''; const K = collect(c);
  return `<h3 style="margin:14px 0 6px">✦ Seulement en Nouvelle Partie+ · ${K.ngFish.length}</h3><p class="small muted" style="margin:0 0 8px">Ces ${K.ngFish.length} espèces ne mordent pas ici : ton nouveau héros les pêchera. Ta collection à toi est complète avec ${K.fishN} espèces.</p><div class="dex">${K.ngFish.map(x => `<div class="dexc unk ngx"><span class="dexf">${fishSVG(x.id)}</span><b>??? <span style="color:var(--lilas)">✦</span></b><span class="small muted">Nouvelle Partie+</span></div>`).join('')}</div>`;
}
export const ngBookHTML = c => { if (!first(c)) return ''; const x = ALL().carnets.find(y => y.ng), n = collect(c).ngDish.length; return `<button class="carnet soon" data-ngbook>${bare('lock', '#6a5f50', 26)}<b>${esc(x.name)} <span style="color:var(--lilas)">✦</span></b><span class="small muted">${n} plats, seulement en Nouvelle Partie+</span></button>`; };
export function wireNgBook(c) {
  $('[data-ngbook]')?.addEventListener('click', () => { const K = collect(c); sfx('tap'); modal(`<div class="center">${bare('j_book', '#ffb03a', 56)}</div><h2 class="center">Le cahier brûlé</h2><p>Ces <b>${K.ngDish.length} plats</b> n'existent qu'en Nouvelle Partie+. Ne les cherche pas ici : ton livre à toi est complet avec ${K.dishN} plats.</p><p>Au départ, ton livre, tes étoiles et ton journal de pêche sont recopiés chez le nouveau héros. Rien ne se perd, et tout ce qui te manque se trouve aussi là-bas.</p>`, [{ t: 'Compris' }]); });
}

/* ---------- Au moment de partir ---------- */
export async function legWarn(o) {
  const R = legRows(o), miss = R.filter(x => !x.ok), m = miss.length, K = collect(o), f = o.sex === 'f';
  const r = await modal(`<div class="center">${bare(m ? 'g_hourglass' : 'crown', m ? '#ff9a4a' : '#ffd24a', 48)}</div><h2 class="center">${m ? `Attends : ${m > 1 ? `${m} métiers ne sont` : 'un métier n\'est'} pas à ${LEG_MAX}` : 'Avant de partir'}</h2>
    ${m ? `<p>Chaque métier mené à ${LEG_MAX} <b>avant le départ</b> laisse un cadeau à ton nouveau héros. Si tu pars maintenant, il ne recevra pas :</p>
    <ul class="legl">${miss.map(x => `<li class="legr">${bare(x.icon, x.col, 26)}<div><b>${x.k ? esc(x.leg.name) : 'L\'objet légendaire d\'un métier principal'}</b><small>${x.k ? `${esc(cap(x.leg.eff))}${x.main ? ', et la réminiscence de ce métier' : ''}. Il manque <b>${left(x)} point${left(x) > 1 ? 's' : ''}</b> en ${esc(x.main ? `métier principal (${x.name.toLowerCase()})` : x.name)}.` : 'Tu n\'en as pas encore choisi.'}</small></div></li>`).join('')}</ul>` : `<p>Tes métiers sont tous à ${LEG_MAX} : ton nouveau héros recevra tous leurs cadeaux.</p>`}
    <h3>Ta collection</h3>${collHTML(o)}
    <ul class="how small"><li><b>Les poissons et les plats changent :</b> ${K.ngFish.length} poissons et ${K.ngDish.length} plats n'existent qu'en Nouvelle Partie+.</li><li>Rien ne se perd. Ton journal, ton livre et tes étoiles sont recopiés, et tout ce qui te manque se trouve aussi là-bas.</li><li>Après le départ, chacun sa collection : ce que ${esc(o.name)} pêche ou cuisine reste chez ${f ? 'elle' : 'lui'}.</li></ul>
    <p class="small" style="color:var(--ambre)">Ce départ ne se fait qu'une fois. ${esc(o.name)} restera jouable${m ? ', mais finir un métier plus tard ne donnera plus rien au nouveau héros' : ''}.</p>`, m ? [{ t: 'Rester et finir' }, { t: 'Partir quand même', c: 'ghost' }] : [{ t: 'Rester', c: 'ghost' }, { t: 'Partir' }]);
  return r === 1;
}
