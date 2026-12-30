// Métier principal : la Foire de Sombrelune (choix), l'atelier, et cinq jeux, un par compétence de langue.
// Données : data/wow/crafts.json. État : c.craft = { id, sk, book, day, week, weap, runes, shirt, cape, tmp… }
import { $in as $, $$in as $$, esc, shuffle, toast, modal, sfx, speak, voiceEnd, speakSeq, translit, trSyl, keepScroll, segHTML, headCard, skillHTML } from './core.js';
import { D, OWN, modeOf, wordUnits, saveLocal, levelOf, giveItem, item, isA1, craftTier, craftCap, craftSt, fxAt, craftFlat, craftSess, bLevel, money, giveTokens, maxHP, regenPV, critChance, dodgeChance, talentFx, featOpen, bastionOpen, profOpen, echoOf, echoKey, tmpLeft } from './game.js';
import { icon } from './icons.js';
import { judgeLetter, loadFont } from './write.js';
import { coach } from './path.js';
import { echoLine, echoWay, echoFair, echoUp, pocket } from './echo.js';

let UI = {};
export const setCraftUI = o => { UI = o; };
const CR = () => D.crafts, X = id => CR().crafts[id], bare = (n, color, size = 24) => icon(n, { frame: false, size, color });
const today = () => new Date().toDateString(), wait = ms => new Promise(r => setTimeout(r, ms));
export const weekId = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toDateString(); };
const pick = a => a[Math.random() * a.length | 0];
const say = (...L) => L.length > 1 ? speakSeq(L) : speak(L[0]);
const hardOf = c => modeOf(c) === 'hard' && (c.craft?.sk || 0) > 150;   // Hardcore : plus de sens en français passé 150
const page = (c, html) => { $('#app').innerHTML = UI.hudHTML(c) + html + UI.tabsHTML(); UI.wireTabs(); scrollTo(0, 0); };
export const recOf = (c, rid) => X(c.craft.id).rec.find(r => r.id === rid);
const starHTML = n => `<span class="cstars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
const starred = r => !['legend', 'weapon', 'shirt'].includes(r.kind), cost = (c, r) => { const st = craftSt(c, r.id); return Math.max(1, r.n - (st >= 1 ? 1 : 0) - (st >= 2 && r.kind === 'rune' && craftFlat(r) ? 1 : 0)); };   // ★, et ★★ pour une rune dont la qualité ne compte pas
const QN = ['Commun', 'Rare', 'Épique'], QCO = ['#e8e2d4', '#4aa0ff', '#c77dff'];

/* ============ La Foire de Sombrelune : cinq stands, un seul serment ============ */
let stand = null;
export function fairView(c, id) {
  const all = Object.entries(CR().crafts).map(([k, x]) => ({ k, ...x })); if (id || !stand) stand = id || all[0].k;
  const m = { k: stand, ...X(stand) }, no = c.ng?.no === stand;
  document.body.dataset.f = c.faction;
  $('#app').innerHTML = `<div class="fair" style="--c:${m.b}"><div class="fhero"><button class="btn ghost small" data-fback>← Métiers</button><p class="fone">Un seul métier pour toute la partie. Essaie-les, puis choisis.</p><div class="fbig">${bare(m.ic, m.b, 150)}</div>${Array.from({ length: 12 }, (_, i) => `<i style="--x:${(i * 37 + 8) % 96}%;--s:${6 + i % 4 * 2}px;--d:${3 + i % 5}s;--w:${-i * .7}s"></i>`).join('')}<div class="ft"><h1>${m.nm}</h1><p>${m.who}</p></div></div>
    <nav class="frail">${all.map(x => `<button style="--b:${x.b}" data-m="${x.k}" aria-pressed="${x.k === stand}">${bare(x.ic, 'currentColor', 28)}${x.short}</button>`).join('')}</nav>
    ${no ? `<p class="legn">${bare('crown', '#ffd24a', 20)}<span>${esc(c.ng.rival.name)} a mené ce métier jusqu'au bout, et t'a laissé un cadeau : <b>${esc(D.prof.legs[stand].name)}</b>. Ta main cherche déjà autre chose : choisis un autre métier.</span></p>` : ''}<p class="fq">${m.q}</p>${no ? '' : echoFair(c, stand)}
    <h2>Ce que tu feras à l'atelier</h2><div class="fbox"><ol>${m.jeu.map(x => `<li>${x}</li>`).join('')}</ol><div class="fneed">${m.need.map(([i, t]) => `<div>${bare(i, m.b, 22)}<span>${t}</span></div>`).join('')}</div></div>
    <h2>Ce que tu deviendras</h2>${ladder(m, 0)}<p class="flook"><b>Ça se voit :</b> ${m.look}</p>
    <h2>Est-ce pour toi ?</h2><div class="ffit"><div><b>Oui, si</b> ${m.oui}</div><div><b>Réfléchis, si</b> ${m.non}</div></div>
    <h2>Les cinq d'un coup d'œil</h2><div class="fcmp">${all.map(x => `<button style="--b:${x.b}" data-m="${x.k}">${bare(x.ic, x.b, 34)}<span><b>${x.nm} : ${x.role}</b><small>${x.skill}</small></span></button>`).join('')}</div>
    <div class="fbar"><button class="btn ghost" data-try>Essayer</button><button class="btn" data-pick ${no ? 'disabled' : ''}>${no ? 'Déjà maitrisé' : `Devenir ${m.nm.toLowerCase()}`}</button></div></div>`;
  $('[data-fback]').onclick = () => UI.prof();
  $$('[data-m]').forEach(b => b.onclick = () => { sfx('tap'); fairView(c, b.dataset.m); scrollTo(0, 0); });
  $('[data-try]').onclick = () => trial(c, stand); $('[data-pick]').onclick = () => oath(c, stand);
  scrollTo(0, 0);
}
const ladder = (m, sk) => `<div class="flad">${m.lad.map(([a, b], i) => `<div class="${sk >= 75 * (i + 1) ? 'on' : ''}"><span class="n">${75 * (i + 1)}</span><p><b>${a}</b>${b}</p></div>`).join('')}<div class="fin ${sk >= 300 ? 'on' : ''}"><span class="n">300</span><div class="fleg"><h3>${m.leg[0]}</h3><p>${m.leg[1]}</p></div></div></div>`;
async function trial(c, id) {
  const m = X(id), g = await GAMES[id](c, { id, band: 1, trial: true }); if (!g) return shut();
  const k = await endCard(m, g, { name: g.boom ? 'BOUM !' : { alch: 'Potion d\'essai', forge: 'Lame d\'essai', ench: 'Rune d\'essai', cout: 'Tenue d\'essai', inge: 'Grenade d\'essai' }[id], line: g.line || '', icon: m.ic, btns: [c.ng?.no === id ? 'Voir ce métier' : `Devenir ${m.nm.toLowerCase()}`, 'Refaire l\'essai', 'Voir les autres métiers'] });
  if (k === 0) return oath(c, id); if (k === 1) return trial(c, id); shut();
}
function oath(c, id) {
  const m = X(id); if (c.ng?.no === id) return;
  frame(m, 'Le serment', `<div class="oath"><h2>${m.nm}, pour toute la partie</h2><ul><li><b>À l'atelier :</b> ${m.oath}.</li><li><b>Ta voie :</b> ${m.lad.map(x => x[0].toLowerCase()).join(', puis ')}.</li><li><b>À 300 :</b> ${m.leg[0]}.</li><li><b>Les autres :</b> tu ne pourras pas les apprendre avec ce héros.${c.ng ? '' : ' Un nouveau héros, en Nouvelle Partie+, choisira le sien.'}</li>${!c.ng && D.prof?.legs?.[id] ? `<li><b>Plus tard :</b> à 300 avant la Nouvelle Partie+, ce métier laisse un cadeau à ton prochain héros : ${esc(D.prof.legs[id].name)}. Il devra en apprendre un autre.</li>` : ''}${c.ng ? `<li><b>Savoir d'artisan :</b> tu progresses une fois et demie plus vite${c.ng.craft?.id === id ? ', et tu gardes les étoiles de recettes de ton ancien héros' : ''}.</li>` : ''}</ul><button class="btn hold"><i></i><span>Maintiens pour prêter serment</span></button><button class="crlink" data-b>Je réfléchis encore</button></div>`);
  $('[data-b]').onclick = shut; const h = $('.hold'), bar = $('i', h); let a;
  const off = () => { a?.cancel(); a = null; }, on = e => {
    if (a) return; e.preventDefault?.(); a = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1600, fill: 'forwards' });
    a.onfinish = async () => {
      if (c.craft) return; const pack = levelOf(c.xp).level >= 38 ? 24 : 12;
      c.craft = { id, sk: 1, book: {}, n: 0, day: null, ...(c.ng?.craft?.id === id ? { st: { ...c.ng.craft.st } } : {}) }; c.bag.cr1 = (c.bag.cr1 || 0) + pack; c.known && (c.known.craft = 1); saveLocal(); sfx('epic');
      await endCard(m, { q: 2 }, { name: `Apprenti ${m.nm.toLowerCase()}`, icon: m.ic, col: m.b, sub: ' ', line: `${esc(m.master[c.faction][0])} (${esc(m.master[c.faction][1])}) te remet tes outils et <b>${pack} × ${esc(m.mat[0][0])}</b> pour commencer.`, btns: ['Entrer dans mon atelier'] });
      orders(c); c.craft.day.stock = 1; shut(); craftView(c); coach('.crrec', 'Ta première recette. Touche-la pour commencer.');
    };
  };
  h.onpointerdown = on; h.onpointerup = h.onpointerleave = h.onpointercancel = off; h.oncontextmenu = e => e.preventDefault(); h.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) on(e); }; h.onkeyup = off;
}

/* ============ L'atelier ============ */
let ctab = 'rec', rkind = '';
export function craftCardLine(c) { const d = orders(c).filter(o => !o.done); return d.length ? `Commande du jour : ${recOf(c, d[0].r).name}` : canMake(c).length ? `${canMake(c).length} recette${canMake(c).length > 1 ? 's' : ''} à ta portée` : 'Il te faut des matériaux'; }
export const craftBadge = c => !!c.craft && orders(c).some(o => !o.done) && canMake(c).length > 0;
const matK = r => r.lvl > 150 ? 'cr2' : 'cr1', chefDue = c => c.craft.sk >= 75 && c.craft.week !== weekId();
// Le second matériau, plus noble, remplace le premier quand il manque : passé 120 points dans l'acte 2, presque plus rien ne donne le premier
const haveK = (c, r) => (c.bag[matK(r)] || 0) + (matK(r) === 'cr1' ? c.bag.cr2 || 0 : 0);
const pay = (c, r, n) => { const k = matK(r), a = Math.min(n, c.bag[k] || 0); c.bag[k] = (c.bag[k] || 0) - a; if (n > a) c.bag.cr2 = Math.max(0, (c.bag.cr2 || 0) - (n - a)); };
const recs = c => X(c.craft.id).rec.filter(r => r.lvl <= c.craft.sk && !(r.kind === 'legend' && (c.craft.legend || (c.craft.id === 'forge' && (c.craft.weap?.words.length || 0) < 3))) && !(r.kind === 'weapon' && (c.craft.weap?.words.length || 0) >= Math.min(3, craftTier(c)) && c.craft.weap.q >= 2));
// Grande maitrise : toutes les recettes à trois étoiles. Un titre, et une fabrication offerte chaque jour.
export const CGRAND = { alch: ', Souffle des alambics', forge: ', Marteau d\'Azeroth', ench: ', Main arcanique', cout: ', Aiguille d\'or', inge: ', Génie sans sourcils' };
export const cgrandN = c => { const L = X(c.craft.id).rec.filter(starred); return [L.filter(r => craftSt(c, r.id) >= 3).length, L.length]; };
const offered = (c, r) => !!c.craft.gold && c.craft.free !== today() && starred(r), canPay = (c, r) => offered(c, r) || haveK(c, r) >= cost(c, r);
async function cgrand(c) {
  const k = c.craft; if (k.gold) return; const [a, b] = cgrandN(c); if (a < b) return; const m = X(k.id), T = CGRAND[k.id]; k.gold = 1; k.titles = [...new Set([...(k.titles || []), T])]; saveLocal(); sfx('epic');
  await modal(`<div class="center">${icon(m.ic, { size: 80, color: m.b, bg: '#1c1712' })}</div><h2 class="center">Grande maitrise</h2><p class="center">Les ${b} recettes de ton métier ont leurs trois étoiles. Personne ne t'apprendra plus rien.</p><div class="grandm">${bare('crown', '#ffd24a', 40)}<div><small>Titre</small><b>${esc(T.slice(2))}</b><span>Une fabrication offerte chaque jour : aucun matériau.</span></div></div>`, [{ t: 'Magnifique' }]);
}
export const canMake = c => recs(c).filter(r => canPay(c, r));
// Commandes du jour : une recette connue tirée au sort (deux avec l'Atelier niv. 3)
export function orders(c) {
  const k = c.craft, n = bLevel(c, 'forge') >= 3 ? 2 : 1;
  if (k.day?.d !== today()) { const L = X(k.id).rec.filter(r => r.lvl <= k.sk && !['legend', 'weapon', 'shirt'].includes(r.kind)).slice(-5); k.day = { d: today(), o: shuffle(L).slice(0, n).map(r => ({ r: r.id })), stock: 0 }; }
  return k.day.o;
}
const rcol = (sk, r) => { const d = sk - r.lvl; return d < 25 ? 0 : d < 50 ? 1 : d < 75 ? 2 : 3; }, RC = [['orange', '#ff8a3a', 4], ['jaune', '#ffd24a', 3], ['vert', '#5fd068', 1], ['gris', '#9a9a9a', 0]];
export function craftView(c, tb) {
  if (!c.craft) return fairView(c);
  if (tb) ctab = tb; const k = c.craft, m = X(k.id), cap = craftCap(c), tier = craftTier(c), nx = [75, 150, 225, 300].find(x => k.sk < x) || 300; orders(c);
  const B = bLevel(c, 'forge'); if (B && !k.day.stock) { k.day.stock = 1; const n = B >= 3 ? 3 : 2, key = modeOf(c) && k.sk >= 120 ? 'cr2' : 'cr1'; c.bag[key] = (c.bag[key] || 0) + n; saveLocal(); setTimeout(() => toast(`Atelier : ${n} × ${esc(m.mat[key === 'cr2' ? 1 : 0][0])}`), 300); }
  cgrand(c).then(() => 0); const pk = pocket(c); if (pk) setTimeout(() => toast(pk, 3600), 900);
  const extra = { alch: [['book', 'Carnet']], forge: [['own', 'Arme'], ['book', 'Recueil']], ench: [['own', 'Runes'], ['book', 'Codex']], cout: [['own', 'Tenue'], ['book', 'Clients']], inge: [['own', 'Gadgets'], ['book', 'Machines']] }[k.id];
  const body = ctab === 'way' ? wayHTML(c, m) : ctab === 'own' || ctab === 'book' ? ownHTML(c, m) : recHTML(c, m);
  page(c, `<div class="cratelier" style="--c:${m.b}"><button class="btn ghost small" data-pback>← Métiers</button>
    ${headCard(icon(m.ic, { size: 46, color: m.b, bg: '#1c1712' }), m.nm, `${['Apprenti', 'Compagnon', 'Expert', 'Artisan', 'Maître'][tier]} · ${k.sk} / ${nx}`, { bar: k.sk / nx * 100, col: m.b, help: 'data-chelp' })}
    ${matsHTML(c, m)}
    ${k.sk >= cap && cap < 300 ? '<p class="small center muted">Palier atteint : l\'acte 2 te mènera jusqu\'à 300.</p>' : ''}
    ${segHTML('data-crt', ctab === 'book' ? 'book' : ctab, [['rec', 'Recettes'], ...extra, ['way', k.id === 'inge' ? 'Voie' : 'Ma voie']])}${body}</div>`);
  $('[data-pback]').onclick = () => UI.prof(); $('[data-chelp]')?.addEventListener('click', () => modal(`<h2>${m.nm}</h2><ul class="how small">${m.jeu.map(x => `<li>${x}</li>`).join('')}<li>Moins tu fais d'erreurs, meilleure est la qualité : commun, rare ou épique.</li><li>Une réussite épique donne une étoile à la recette, et la suivante devient plus dure : sa fiche dit ce qui t'attend. Chaque étoile apporte aussi un avantage : un matériau de moins, puis jamais moins que Rare, puis la maitrise (effet plus fort, plus long, ou pièce toujours épique).</li><li>Les matériaux partent dès que tu commences : abandonner ne les rend pas.</li><li>Orange : 4 points · jaune : 3 · vert : 1 · gris : plus de points. +3 la première fois, +1 pour un épique.</li></ul>${UI.legNote?.(c, k.id) || ''}`, [{ t: 'Compris' }]));
  $$('[data-crt]').forEach(b => b.onclick = () => { ctab = b.dataset.crt; keepScroll(() => craftView(c)); });
  $$('[data-crk]').forEach(b => b.onclick = () => { rkind = b.dataset.crk; sfx('tap'); keepScroll(() => craftView(c)); });
  $$('[data-rec]').forEach(b => b.onclick = () => recSheet(c, recOf(c, b.dataset.rec)));
  $('[data-msrc]').onclick = () => matsView(c); $('[data-chef]')?.addEventListener('click', () => make(c, null, true));
  wireOwn(c, m);
}
function recHTML(c, m) {
  const k = c.craft, L = recs(c), nxt = m.rec.find(r => r.lvl > k.sk), O = orders(c), ord = O.filter(o => !o.done).map(o => recOf(c, o.r));
  const tile = (r, o) => { const [cn, col] = RC[rcol(k.sk, r)], ok = haveK(c, r) >= cost(c, r), mt = m.mat[matK(r) === 'cr2' ? 1 : 0]; return `<button class="crrec ${ok ? '' : 'low'} ${r.kind === 'legend' ? 'leg' : ''}" data-rec="${r.id}">${icon(r.icon, { size: 46, color: r.col || m.b, bg: '#1c1712' })}<span class="grow"><b>${esc(r.name)}</b><small>${esc(effAt(c, r, already(c, r)?.q ?? 1))}</small><small class="crc">${starred(r) ? starHTML(craftSt(c, r.id)) : ''} ${bare(mt[1], mt[2], 15)} ${cost(c, r)} <i style="color:${col}">● ${cn}</i>${k.made?.[r.id] ? '' : ' <em>nouvelle</em>'}${already(c, r) ? ` <em>${r.kind === 'rune' ? 'posée' : 'active'}</em>` : ''}</small></span>${o ? '<span class="crord">Commande</span>' : ''}</button>`; };
  const KG = [['tmp', k.id === 'ench' ? 'Huiles' : 'À boire'], ['bag', 'Réserve'], ['gear', 'Pièces'], ['rune', 'Runes']].filter(([x]) => L.some(r => r.kind === x)), chips = L.length > 6 && KG.length > 1; if (rkind !== 'star' && !KG.some(x => x[0] === rkind)) rkind = '';
  const mine = [...L].reverse().filter(r => !ord.includes(r) && (!chips || !rkind || (rkind === 'star' ? starred(r) && craftSt(c, r.id) < 3 : r.kind === rkind)));
  return `${tmpHTML(c)}${ord.length ? `<h3>${ord.length > 1 ? 'Commandes' : 'Commande'} du jour <small class="muted">+4 points et une prime</small></h3><div class="crlist">${ord.map(r => tile(r, 1)).join('')}</div>` : '<p class="small center muted">Commande du jour livrée. À demain !</p>'}
    ${k.sk >= 75 ? `<button class="crchef ${chefDue(c) ? '' : 'done'}" data-chef ${chefDue(c) ? '' : 'disabled'}>${bare('podium', '#ffd24a', 34)}<span class="grow"><b>Chef-d'œuvre de la semaine</b><small>${chefDue(c) ? 'Plus long, plus dur, sans matériaux. +10 points et de quoi remplir ta réserve.' : 'Réussi. Le prochain arrive lundi.'}</small></span></button>` : ''}
    ${L.length > ord.length ? `<h3>Mes recettes <small class="muted">${L.filter(r => craftSt(c, r.id) >= 3).length} maitrisée${L.filter(r => craftSt(c, r.id) >= 3).length > 1 ? 's' : ''} sur ${X(k.id).rec.filter(starred).length}</small></h3>${chips ? `<div class="crchips">${[['', 'Toutes'], ...KG, ['star', 'À maitriser']].map(([a, b]) => `<button data-crk="${a}" class="${rkind === a ? 'on' : ''}">${b}</button>`).join('')}</div>` : ''}<div class="crlist">${mine.map(r => tile(r)).join('') || '<p class="small center muted">Rien ici pour l\'instant.</p>'}</div>` : ''}${nxt ? `<p class="small center muted">Prochaine recette à ${nxt.lvl} : ${esc(nxt.name)}.</p>` : ''}`;
}
const wayHTML = (c, m) => `${echoWay(c)}${ladder(m, c.craft.sk)}<p class="flook"><b>Ça se voit :</b> ${m.look}</p>`;
// Où trouver ses matériaux : [icône, couleur, source, précision, quantité]. Seulement ce que le héros connaît déjà.
const noble = c => !!modeOf(c) && c.craft.sk >= 120;   // l'acte 2 donne alors le second matériau
export function matSources(c) {
  const k = c.craft, B = bLevel(c, 'forge'), P = id => D.pvp?.bgs.find(b => b.id === id), art = id => P(id)?.chest?.pick.find(x => x.cr)?.cr, chests = ['ab', 'angkor'].filter(id => art(id) && featOpen(c, 'bg_' + id));
  return [
    ['quest', '#ffd24a', 'Quête terminée', 'Nouvelle ou rejouée', '1 ou 2'],
    ['elite', '#ff9a4a', 'Élite vaincu', 'Même déjà battu', 2],
    ['boss', '#ff6a5a', 'Boss vaincu', `${modeOf(c) ? 'Donjon ou raid' : 'Donjon'}, même déjà battu`, 3],
    Object.keys(c.flawless || {}).length > 0 && ['g_battle_axe', '#ffcf5a', 'Gantelet réussi', 'Même déjà gagné', '3 par boss'],
    D.mine && profOpen(c) && Object.keys(c.mem || {}).length >= 12 && ['lantern', '#ffb35a', 'Mine aux erreurs', 'À chaque descente', 1],
    featOpen(c, 'mem') && ['sp_glyph', '#e8c36a', 'Séance à la Stèle', 'Avec 5 mots réussis', 1],
    bastionOpen(c) && ['anvil', X(k.id).b, 'Atelier du Bastion', B ? `Chaque jour, en entrant ici${B < 3 ? '. 3 au niveau 3' : ''}` : 'Bâtiment à construire', B >= 3 ? 3 : 2],
    ['podium', '#c77dff', 'Chef-d\'œuvre', k.sk >= 75 ? 'Une fois par semaine' : 'Chaque semaine, à partir de 75 points', 8],
    k.id === 'ench' && k.sk >= 75 && ['e_sparkles', '#d9c4ff', 'Briser un objet', 'Onglet Runes, selon sa rareté', '1, 2 ou 3'],
    chests.length && ['g_locked_chest', '#e0b070', chests.length > 1 ? 'Coffres du Bassin et d\'Angkor' : P(chests[0]).chest.name, 'Lot « Matériel d\'artisan »', chests.map(art).join(' ou ')],
    bLevel(c, 'post') >= 4 && ['g_envelope', '#7fb8ff', 'La Correspondance', 'Première lettre à chaque ami', '1, 2 ou 3'],
  ].filter(Boolean);
}
// Quel matériau vient d'où, quand le métier en a deux
export function matNote(c) {
  const [a, b] = X(c.craft.id).mat.map(x => x[0]); if (!modeOf(c)) return '';
  return !noble(c) ? `${b} : avec le chef-d'œuvre, puis partout dès 120 points.` : c.ng ? `Tu reçois maintenant : ${b}. Utilisable aussi à la place de : ${a}.` : `Acte 1 : ${a}. Partout ailleurs : ${b}. S'il te manque le premier, le second le remplace.`;
}
function matsHTML(c, m) {
  const O = orders(c).filter(o => !o.done).map(o => recOf(c, o.r)), need = k => O.filter(r => matK(r) === k).reduce((a, r) => a + cost(c, r), 0), n2 = m.mat[1][0], free2 = Math.max(0, (c.bag.cr2 || 0) - need('cr2'));
  return `<div class="panel crstock"><div class="need crneed">${m.mat.map(([n, i, col], j) => {
    if (j && !modeOf(c)) return ''; const key = 'cr' + (j + 1), h = c.bag[key] || 0, v = need(key), swap = j ? 0 : Math.min(free2, Math.max(0, v - h)), miss = Math.max(0, v - h - swap);
    const how = swap && !miss && !c.ng ? `Complété par : ${n2}` : j ? (!noble(c) ? 'Chef-d\'œuvre, puis partout dès 120 points' : c.ng ? 'Quêtes, élites, boss' : 'Quêtes, élites, boss de l\'acte 2') : !noble(c) ? 'Quêtes, élites, boss' : c.ng ? `Remplacé par : ${n2}` : 'Quêtes, élites, boss de l\'acte 1';
    return `<div class="${v ? (miss ? 'ko' : 'ok') : ''}">${bare(i, col, 22)}<span>${esc(n)}${miss ? `<small>Il te manque ${miss} pour ${O.length > 1 ? 'tes commandes' : 'ta commande'}</small>` : ''}<small class="how">${esc(how)}</small></span><span class="nh"><b>${h}</b>${v ? ` / ${v}` : ''}</span></div>`;
  }).join('')}</div><button class="crlink crsrc" data-msrc>Où en trouver ?</button></div>`;
}
const matsView = c => modal(`<h2>Où trouver tes matériaux</h2>${matNote(c) ? `<p class="small muted">${esc(matNote(c))}</p>` : ''}<div class="need crneed src">${matSources(c).map(([i, col, n, d, q]) => `<div>${bare(i, col, 24)}<span>${esc(n)}<small class="how">${esc(d)}</small></span><span class="nh"><b>${q}</b></span></div>`).join('')}</div>`, [{ t: 'Compris' }]);
async function recSheet(c, r) {
  const m = X(c.craft.id), key = matK(r), mt = m.mat[key === 'cr2' ? 1 : 0], have = c.bag[key] || 0, n = cost(c, r), fr = offered(c, r), ok = fr || haveK(c, r) >= n, swap = ok && !fr ? Math.max(0, n - have) : 0, st = craftSt(c, r.id), old = r.kind === 'rune' && c.craft.runes?.[r.slot], own = r.bag ? c.bag[r.bag] || 0 : 0, act = r.kind === 'tmp' && tmpOn(c);
  const small = (t, k = 'muted') => `<p class="small center ${k}">${t}</p>`;
  const head = `<div class="crtop">${icon(r.icon, { size: 60, color: r.col || m.b, bg: '#1c1712' })}<div><h2>${esc(r.name)}</h2>${starred(r) ? starHTML(st) : ''}${r.fam ? `<small style="color:${m.b}">Grammaire : ${esc(D.runes.fam[r.fam])}</small>` : ''}</div></div>`;
  const note = [act && (act.r.id === r.id ? `Déjà en cours : ${act.t.left > 0 ? 'encore ' : ''}${act.n}` : `L'effet commence tout de suite et remplace : ${esc(act.r.name)}, ${act.t.left > 0 ? 'encore ' : ''}${act.n}`), old && old.id !== r.id && `Remplace : ${esc(recOf(c, old.id)?.name || '')}`, own && `Déjà en réserve : ${own}`].filter(Boolean).join(' · ');
  const i = await modal(`${head}<p class="center creff">${esc(starred(r) ? effAt(c, r, minQ(r, st), st, 2) : effAt(c, r, 1)).replace(/(\d) (?=%|à \d)/g, '$1\u00a0').replace(/\u00a0à (?=\d)/g, '\u00a0à\u00a0')}</p>${qualHTML(c, r)}${echoLine(c, r, r.kind === 'gear' ? [minQ(r, st), 2].map(q => item(gearKey(c, r, q)).echoN) : null)}${nowFx(c, r)}${note ? small(note + '.') : ''}${perksHTML(c, r)}${lvHTML(c, r)}${small(fr ? '<span class="ok">Offerte aujourd\'hui, grâce à ta grande maitrise.</span>' : `Coût : ${n} × ${esc(mt[0])} <span class="${ok ? 'ok' : 'ko'}">(tu en as ${have})</span>${swap ? `<br>${swap} × ${esc(m.mat[1][0])} complète${swap > 1 ? 'nt' : ''} le reste.` : ''}${ok ? '' : `<br><span class="ko">Il t'en manque ${n - haveK(c, r)}.</span>`}`, '')}`, ok ? [{ t: 'Au travail !' }, { t: 'Plus tard', c: 'ghost' }] : [{ t: 'Où en trouver ?' }, { t: 'Plus tard', c: 'ghost' }]);
  if (i === 0) ok ? make(c, r) : matsView(c);
}
// Ce que l'effet change aujourd'hui pour ce héros, en chiffres
function nowFx(c, r) {
  const F = r.fx || {}, k = c.craft, f = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 }), V = [['okHeal', () => regenPV(c) + maxHP(c) * (talentFx(c).okHeal || 0), 'PV rendus par bonne réponse', x => f(Math.round(x))], ['hp', () => maxHP(c), 'points de vie', f], ['crit', () => critChance(c), 'de coups critiques', x => f(x * 100) + ' %'], ['dodge', () => dodgeChance(c), 'd\'esquive', x => f(x * 100) + ' %']].filter(v => F[v[0]]);
  if (!['tmp', 'rune'].includes(r.kind)) return ''; const t = k.tmp, o = k.runes, a = V.map(v => v[1]()), was = already(c, r);
  // du moins bon au meilleur résultat : refaire la même rune ou la même huile ne peut pas l'affaiblir (voir reward)
  const at = q => { if (r.kind === 'tmp') k.tmp = { id: r.id, q, left: 1 }; else k.runes = { ...(o || {}), [r.slot]: { id: r.id, q } }; const b = V.map(v => v[3](v[1]())); if (t) k.tmp = t; else delete k.tmp; if (o) k.runes = o; else delete k.runes; return b; };
  const lo = at(Math.max(was ? was.q : 0, minQ(r, craftSt(c, r.id)))), hi = at(2), sure = Object.values(F).every(Number.isInteger), nm = r.kind === 'rune' ? 'posée' : 'active';
  const head = !was ? '' : `<p class="small center crnow">Déjà ${nm}${sure ? '' : `, en ${QN[was.q].toLowerCase()}`}. ${sure || was.q === 2 ? `La refaire ne change pas sa force${starred(r) && craftSt(c, r.id) < 3 ? ', mais fait avancer ses étoiles' : ''}.` : 'La refaire ne peut pas l\'affaiblir.'}</p>`;
  if (was && (sure || was.q === 2)) return head;
  return head + (V.length ? `<p class="small center crnow">${V.map((v, i) => `${i ? '<br>' : ''}${i ? '' : 'Pour toi : '}${v[3](a[i])} → <b>${lo[i] === hi[i] ? hi[i] : `${lo[i].replace(/ %$/, '')} à ${hi[i]}`}</b> ${v[2]}`).join('')}</p>` : '');
}
// la même rune déjà posée, ou la même huile encore active
const already = (c, r) => { const x = r.kind === 'rune' ? c.craft.runes?.[r.slot] : r.kind === 'tmp' && tmpLeft(c) > 0 ? c.craft.tmp : null; return x?.id === r.id ? x : null; };
// ce qui agit en ce moment : huile, élixir, retouche… Un seul à la fois, et rien ne se met en réserve
const tmpOn = c => { const t = c.craft?.tmp, n = tmpLeft(c), r = n > 0 && X(c.craft.id).rec.find(x => x.id === t.id); return r ? { r, t, n: n === Infinity ? 'jusqu\'à la fin du donjon' : `${n} séance${n > 1 ? 's' : ''}` } : null; };
const tmpHTML = c => { const x = tmpOn(c); return !x ? '' : `<div class="crtmp">${icon(x.r.icon, { size: 40, color: x.r.col || X(c.craft.id).b, bg: '#1c1712' })}<span class="grow"><small>Actif en ce moment</small><b>${esc(x.r.name)}</b><small>${esc(effAt(c, x.r, x.t.q).replace(/,? pendant \d+ séances/, ''))}</small></span>${x.t.left > 0 ? `<span class="crleft"><b>${x.t.left}</b><small>séance${x.t.left > 1 ? 's' : ''}</small></span>` : '<small class="muted">jusqu\'à la fin du donjon</small>'}</div>`; };
// L'effet écrit avec sa vraie force : « +3 % » devient « +3,6 % » pour une rune épique, « 4 séances » devient « 6 séances » pour une huile maitrisée
const f1 = x => (Math.round(x * 10) / 10).toLocaleString('fr-FR'), fxV = (k, v) => k === 'time' ? `${f1(v)}\u00a0s` : `${f1(v * 100)}\u00a0%`;
// q2 : jusqu'à cette qualité ; l'effet s'écrit alors en fourchette, « 20 à 30 % »
const effAt = (c, r, q, st, q2 = q) => { const b = r.fx || {}, n = fxAt(c, r, q, st), h = fxAt(c, r, q2, st), rg = (x, y) => x === y ? `${x}` : `${x} à ${y}`; let e = r.eff;
  Object.keys(b).forEach(k => { if (k === 'elim') { if (n.elim > 1) e = e.replace('une fois par combat', 'deux fois par combat').replace('Une fois par combat', 'Deux fois par combat'); } else if (n[k] !== b[k] || h[k] !== b[k]) e = e.replace(new RegExp(`(^|[^\\d,])${k === 'time' ? b[k] : Math.round(b[k] * 1000) / 10}(?= ${k === 'time' ? 's' : '%'})`), (_, p) => p + rg(...[n, h].map(z => f1(k === 'time' ? z[k] : z[k] * 100)))); });
  return r.kind === 'tmp' ? e.replace('4 séances', `${rg(craftSess(c, r, q, st), craftSess(c, r, q2, st))} séances`) : e; };
const vals = (c, r, q, st) => Object.entries(fxAt(c, r, q, st)).filter(([k]) => !['elim', 'shieldStart'].includes(k)).map(([k, v]) => fxV(k, v)).join(' et ');
const bagN = (c, r, q, st = craftSt(c, r.id)) => [1, 2, 3][q] + (c.craft.silver && q === 2 ? 1 : 0) + (st >= 3 ? 1 : 0);
const minQ = (r, st) => st >= 3 && r.kind === 'gear' ? 2 : st >= 2 && !(r.kind === 'rune' && craftFlat(r)) ? 1 : 0;
// Ce que donne chaque qualité, en chiffres
function qualHTML(c, r) {
  if (!starred(r) || (r.kind === 'rune' && craftFlat(r))) return ''; const st = craftSt(c, r.id);
  const v = q => r.kind === 'gear' ? `${sum(item(gearKey(c, r, q)).stats)} points` : r.kind === 'bag' ? `${bagN(c, r, q)} objet${bagN(c, r, q) > 1 ? 's' : ''}` : craftFlat(r) ? `${craftSess(c, r, q)} séances` : vals(c, r, q);
  return `<p class="small center muted crqh">Selon la qualité de ton travail</p><div class="crqual">${QN.map((n, q) => q < minQ(r, st) ? '' : `<span style="--q:${QCO[q]}"><b>${n}</b>${v(q)}</span>`).join('')}</div>`;
}
// Les avantages des trois étoiles, chacun avec son chiffre
export function perks(c, r) {
  const n = r.n, flat = r.kind === 'rune' && craftFlat(r);
  return [n > 1 ? `${n - 1} matéria${n > 2 ? 'ux' : 'u'} au lieu de ${n}` : 'Matériau gardé une fois sur deux',
    flat ? `${Math.max(1, n - 2)} matéria${n > 3 ? 'ux' : 'u'} au lieu de ${n - 1}` : 'Jamais moins que Rare',
    r.kind === 'rune' ? (flat ? 'Deux fois par combat' : `Plus forte : ${vals(c, r, 2, 3)} au lieu de ${vals(c, r, 2, 2)}`)
      : r.kind === 'tmp' ? `${craftSess(c, r, 1, 3)} séances au lieu de ${craftSess(c, r, 1, 2)}` : r.kind === 'bag' ? 'Un exemplaire de plus' : 'Toujours Épique'];
}
const perksHTML = (c, r) => { const st = craftSt(c, r.id); return !starred(r) ? '' : `<div class="crperk"><h3>${st >= 3 ? 'Recette maitrisée' : 'Une étoile par réussite épique'}</h3>${perks(c, r).map((t, i) => `<p class="${i < st ? 'on' : i === st ? 'nx' : ''}"><b>${'★'.repeat(i + 1)}</b><span>${esc(t)}</span><i>${i < st ? '✓' : i === st ? 'à gagner' : ''}</i></p>`).join('')}</div>`; };
const sum = s => Object.values(s || {}).reduce((a, v) => a + v, 0);
const gearKey = (c, r, q) => `cr:${c.craft.id}:${r.id}:${Math.min(levelOf(c.xp).level, r.lvl <= 75 ? 32 : r.lvl <= 130 ? 38 : 60)}:${q}:b${echoKey(c)}`;
const bandOf = lv => lv < 75 ? 1 : lv < 150 ? 2 : lv < 225 ? 3 : 4;

async function make(c, r, chef) {
  const k = c.craft, m = X(k.id), band = chef ? Math.min(modeOf(c) ? 4 : 2, bandOf(k.sk)) : bandFor(c, r), hard = chef || r.kind === 'legend'; let word;
  if (k.id === 'forge' && ['weapon', 'legend'].includes(r?.kind)) { // un mot choisi pour toujours
    const had = (k.weap?.words || []).map(x => x[0]), W = shuffle(CR().noble.filter(x => !had.includes(x[0]))).slice(0, 3); W.length && say(W[0][0]);
    const i = await modal(`<h2>Quel mot graver ?</h2><p>Il restera sur ton arme pour toujours. Regarde-le bien : à l'enclume, tu l'écriras de mémoire.</p>`, [...W.map(x => ({ html: `<span class="km">${x[0]}</span>&ensp;${esc(x[1])}`, c: 'ghost' })), { t: 'Plus tard', c: 'ghost' }]); if (!W[i]) return; word = W[i];
  }
  // les matériaux partent au lancement : quitter en route ne les rend pas (sinon, recommencer jusqu'au sans-faute ne coutait rien)
  let took = null; if (!chef && r) { if (!canPay(c, r)) return craftView(c); const b1 = c.bag.cr1 || 0, b2 = c.bag.cr2 || 0, n = cost(c, r); if (offered(c, r)) { k.free = today(); took = { n: 0, c1: 0, c2: 0 }; } else { pay(c, r, n); took = { n, c1: b1 - (c.bag.cr1 || 0), c2: b2 - (c.bag.cr2 || 0) }; } saveLocal(); }
  const back = n => { for (let i = 0; i < n && took; i++) { const q = took.c1 > 0 ? 'c1' : took.c2 > 0 ? 'c2' : ''; if (!q) return; took[q]--; c.bag[q === 'c1' ? 'cr1' : 'cr2'] = (c.bag[q === 'c1' ? 'cr1' : 'cr2'] || 0) + 1; } };
  guard = !!took; const g = await GAMES[k.id](c, { id: k.id, band, cap: modeOf(c) ? 4 : 2, long: hard, r, word, title: chef ? 'Chef-d\'œuvre' : r.name });
  guard = false; if (!g) { shut(); craftView(c); if (took?.n) toast(`🔨 Fabrication abandonnée : ${took.n} × ${esc(m.mat[matK(r) === 'cr2' ? 1 : 0][0].toLowerCase())} en moins.`); return; }
  const t0 = craftTier(c), sk0 = k.sk, cap = craftCap(c), out = { name: chef ? 'Chef-d\'œuvre' : r.name, icon: chef ? 'podium' : r.icon, col: null, line: g.line || '' };
  const up = n => { k.sk = Math.min(cap, k.sk + (c.ng ? Math.ceil(n * 1.5) : n)); };   // Nouvelle Partie+ : savoir d'artisan
  k.n = (k.n || 0) + 1; const was = colN(c);
  if (g.words) { k.fw = k.fw || {}; g.words.forEach(([w, f]) => { k.fw[w] = f; }); }
  if (g.who) { k.seen = [...new Set([...(k.seen || []), g.who])]; k.cl = k.cl || {}; if (g.q >= 1) k.cl[g.who] = Math.min(FID, (k.cl[g.who] || 0) + 1); }
  if (g.words || g.who) collect(c, was);
  if (g.boom) { // l'atelier a sauté : la moitié des matériaux reste
    if (took) back(Math.floor(took.n / 2)); up(1); out.name = 'BOUM !'; out.line = 'Plus de sourcils, mais tu récupères la moitié des pièces, un peu roussies.';
  } else if (chef) {
    k.week = weekId(); up(10); const n = 8, key = modeOf(c) ? 'cr2' : 'cr1', cp = 2000 + levelOf(c.xp).level * 60; c.bag[key] = (c.bag[key] || 0) + n; c.copper += cp; k.chefs = (k.chefs || 0) + 1;
    out.line = `Ton maître reste sans voix. ${n} × ${esc(m.mat[key === 'cr2' ? 1 : 0][0])} et ${money(cp)}.`;
  } else {
    const st = craftSt(c, r.id), real = g.q; if (starred(r)) g.q = Math.max(minQ(r, st), real); const kept = st >= 1 && r.n === 1 && took.n > 0 && Math.random() < .5; if (kept) back(1); k.made = k.made || {}; const first = !k.made[r.id]; k.made[r.id] = (k.made[r.id] || 0) + 1;
    const dbl = bLevel(c, 'forge') >= 2 && Math.random() < .1, base = RC[rcol(k.sk, r)][2]; up(base + (first ? 3 : 0) + (g.q === 2 && base ? 1 : 0));
    out.line = [await reward(c, r, g, dbl), g.q > real && `<span class="crnow">Avantage ${st >= 3 && r.kind === 'gear' ? '★★★ : toujours Épique' : '★★ : jamais moins que Rare'}.</span>`, kept && '<span class="crnow">Avantage ★ : matériau gardé.</span>', g.line].filter(Boolean).join('<br>');
    if (real === 2 && starred(r) && st < 3) { k.st = k.st || {}; const n = k.st[r.id] = st + 1, p = perks(c, r)[n - 1]; out.line += `<br><span class="crstar">${starHTML(n)}</span> <b style="color:#ffd24a">${n === 3 ? 'Recette maitrisée !' : `Étoile ${n} sur 3 !`}</b><br><span class="crnow">Nouvel avantage : ${esc(p[0].toLowerCase() + p.slice(1))}.</span>${n === 3 ? '' : `<br>La prochaine fois, plus dur : ${esc(lvText(c, r)[0].toLowerCase() + lvText(c, r).slice(1))}`}`; }
    const o = orders(c).find(x => x.r === r.id && !x.done); if (o) { o.done = 1; up(4); const cp = Math.round((400 + levelOf(c.xp).level * 25) * (k.wom ? 1.5 : 1)); c.copper += cp; out.line += `<br><b style="color:#ffd24a">Commande livrée : +4 points et ${money(cp)}.</b>`; }
  }
  if (r?.kind === 'legend') { out.col = '#ff8000'; out.leg = 1; }
  saveLocal(); const gain = k.sk - sk0; out.sub = g.boom ? 'L\'atelier fume' : out.leg ? 'Légendaire' : QN[g.q]; out.gain = skillHTML({ ic: m.ic, col: m.b, name: m.nm, from: sk0, to: k.sk, top: cap, note: gain ? '' : k.sk >= cap ? cap < 300 ? 'Au maximum pour l\'instant : l\'acte 2 te mènera à 300' : 'Au maximum' : 'Recette grise : plus de points', tier: craftTier(c) > t0 ? 1 : '' });
  out.btns = !chef && r && !['legend', 'weapon', 'shirt'].includes(r.kind) && canPay(c, r) ? ['Retour à l\'atelier', 'En refaire'] : ['Retour à l\'atelier'];
  const i = await endCard(m, g, out); shut();
  if (craftTier(c) > t0) await tierUp(c, m, craftTier(c));
  await cgrand(c);
  craftView(c); if (i === 1) make(c, r);
}
async function reward(c, r, g, dbl) {
  const k = c.craft, q = g.q;
  if (r.kind === 'bag') { const ec = echoOf(c) && Math.random() < D.echo.bag ? 1 : 0, n = bagN(c, r, q) + (dbl ? [1, 2, 3][q] : 0) + ec; c.bag[r.bag] = (c.bag[r.bag] || 0) + n; return `${n} × ${esc(r.name)}${dbl ? ' (l\'Atelier double la mise)' : ''}${ec ? ' (dont un par réminiscence)' : ''}. ${['pvp', 'elixir', 'whet'].includes(r.bag) ? 'À utiliser avant une bataille.' : 'À utiliser en combat.'}`; }
  const was = already(c, r), Q = Math.max(q, was?.q ?? 0);   // refaire la même : elle garde sa meilleure qualité
  if (r.kind === 'tmp') { k.tmp = { id: r.id, q: Q, left: Math.max(was?.left || 0, craftSess(c, r, q) + (dbl ? 4 : 0)) }; const e = effAt(c, r, Q); return `Actif tout de suite${k.tmp.left > 4 ? `, pour ${k.tmp.left} séances` : ''} : ${esc((e[0].toLowerCase() + e.slice(1)).replace(/,? pendant \d+ séances/, '').replace('champ de bataille : ', 'en champ de bataille, '))}.`; }
  if (r.kind === 'gear') { const key = gearKey(c, r, q), it = item(key); if (c.inv.includes(key)) { c.bag.cr1 = (c.bag.cr1 || 0) + 1; return 'Tu avais déjà exactement la même pièce : un matériau de rendu.'; } giveItem(c, key); return `<b class="q${it.q}">${esc(it.name)}</b> · ${sum(it.stats)} points${c.eq[it.slot] === key ? ', déjà sur toi' : ', dans ton sac'}.`; }
  if (r.kind === 'rune') { k.runes = k.runes || {}; k.runes[r.slot] = { id: r.id, q: Q }; return `${Q > q ? 'La tienne était meilleure, elle reste' : 'Posée'} sur ${{ arme: 'ton arme', torse: 'ton torse', mains: 'tes mains', pieds: 'tes bottes', poignets: 'tes poignets', dos: 'ta cape' }[r.slot]} : ${esc(effAt(c, r, Q).replace(/^[^:]+: /, ''))}.`; }
  if (r.kind === 'weapon' || (r.kind === 'legend' && k.id === 'forge')) {
    const w = k.weap = k.weap || { words: [], q: 0, v: 'b' }, max = r.kind === 'legend' ? 4 : Math.min(3, craftTier(c)); if (w.words.length < max) w.words.push(g.word); w.q = Math.max(w.q, q); if (r.kind === 'legend') k.legend = 1;
    if (!c.inv.includes('cw')) giveItem(c, 'cw', true); else c.eq.arme = 'cw'; return `<b class="q${item('cw').q}">${esc(item('cw').name)}</b>, gravée <span class="km">${w.words.map(x => esc(x[0])).join(' · ')}</span>.`;
  }
  if (r.kind === 'shirt') { k.shirt = { a: 'rose', b: 'blanc', p: 'krama', ...(k.shirt || {}), q: Math.max(k.shirt?.q || 0, q) }; if (!c.inv.includes('cs')) giveItem(c, 'cs', true); return 'Un emplacement rien que pour toi : choisis ses couleurs dans « Ma tenue ».'; }
  if (r.kind === 'legend') { k.legend = 1; if (k.id === 'cout') giveItem(c, 'cc', true); return `<b style="color:#ff8000">${esc(r.name)}</b> est à toi, pour toujours.`; }
  return '';
}
async function tierUp(c, m, t) {
  sfx('epic'); const [a, b] = t >= 4 ? m.leg : m.lad[t - 1], T = m.titles[t];
  await modal(`<div class="center">${icon(m.ic, { size: 76, color: m.b, bg: '#1c1712' })}</div><h2 class="center">${m.nm} ${t * 75}</h2><p class="center"><b style="color:${m.b}">${a}</b><br>${t >= 4 ? `La recette t'attend à l'atelier : ${esc(a)}.` : b}</p>${T ? `<p class="small center">Nouveau titre : « ${esc(T.replace(/^, /, ''))} » (onglet Héros).</p>` : ''}${echoUp(c, t * 75)}`, [{ t: 'Magnifique' }]);
}

/* ---------- Le troisième onglet : grimoire, arme, runes, tenue, gadgets ---------- */
const GLOW = ['#7fc8ff', '#ff7a5a', '#7fe08a', '#ffd24a', '#c77dff', '#ff86b0'];
export const tenueSVG = (s, w = 120) => { const C = CR().cols, a = C[s.a]?.[1] || '#e88aa8', b = C[s.b]?.[1] || '#eee7da', id = 'pt' + Math.random().toString(36).slice(2, 7);
  const P = { krama: `<rect width="16" height="16" fill="${a}"/><rect width="8" height="8" fill="${b}"/><rect x="8" y="8" width="8" height="8" fill="${b}"/><path d="M0 4H16M0 12H16M4 0V16M12 0V16" stroke="#0002"/>`, hol: `<rect width="16" height="16" fill="${a}"/><path d="M8 1L15 8 8 15 1 8z" fill="none" stroke="${b}" stroke-width="2"/><path d="M8 5l3 3-3 3-3-3z" fill="${b}"/>`, raies: `<rect width="16" height="16" fill="${a}"/><path d="M4 0V16M12 0V16" stroke="${b}" stroke-width="3"/>`, lotus: `<rect width="16" height="16" fill="${a}"/><path d="M8 3q4 4 0 9q-4-5 0-9zM2 7q5 0 6 5q-6 0-6-5zM14 7q-5 0-6 5q6 0 6-5z" fill="${b}"/>`, uni: `<rect width="16" height="16" fill="${a}"/>` }[s.p || 'uni'];
  return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" aria-hidden="true"><defs><pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">${P}</pattern></defs><path d="M38 14h12q10 12 20 0h12l28 22-14 22-12-8v56H36V50l-12 8L10 36z" fill="url(#${id})" stroke="#0008" stroke-width="2" stroke-linejoin="round"/><path d="M50 14q10 12 20 0M60 24v80" fill="none" stroke="#0007" stroke-width="2"/></svg>`; };
function ownHTML(c, m) {
  const k = c.craft, no = t => `<div class="panel center"><p class="muted">${t}</p></div>`;
  if (k.id === 'alch') {
    const W = CR().words, n = W.filter(w => k.book[w.km]).length;
    return `<p class="small center">${n} mélanges sur ${W.length} dans ton carnet. Les mots secrets se trouvent en essayant des couples au hasard.</p>${milesHTML(CR().book, n)}
      ${[1, 2, 3, 4].map(b => { const L = W.filter(w => w.band === b); return `<h3>${['', 'Premiers mélanges', 'Mélanges de compagnon', 'Mélanges d\'expert', 'Mélanges d\'artisan'][b]} <small class="muted">${L.filter(w => k.book[w.km]).length}/${L.length}</small></h3><div class="crbook">${L.map(w => k.book[w.km] ? `<button class="on" data-kmsay="${esc(w.km)}"><b class="km">${w.km}</b><small>${esc(w.fr)}</small><i>${w.a[1]} + ${w.b[1]}</i></button>` : '<div>?</div>').join('')}</div>`; }).join('')}`;
  }
  if (ctab === 'book' && k.id !== 'ench') return colHTML(c);
  if (k.id === 'forge') {
    const w = k.weap; if (!w) return no('Ton arme naîtra à 75 de Forge. En attendant, forge des pièces : elles te porteront jusque-là.');
    const it = item('cw'), fz = c.inv.filter(x => x !== 'cw' && item(x)?.slot === 'arme' && sum(item(x).stats) > 59 && !x.includes('thunderfury'));
    return `<div class="crown">${icon({ B: 'w_staff', D: 'w_dagger', M: 'w_scepter' }[it.name[0]] || 'w_sword', { size: 96, color: ['', '#ffd9a0', '#7fc0ff', '#c77dff', '#ff8000'][w.words.length], bg: '#1c1712' })}<h2 class="q${it.q}">${esc(it.name)}</h2><p class="km crgrav">${w.words.map(x => `<button data-kmsay="${esc(x[0])}">${esc(x[0])}<small>${esc(x[1])}</small></button>`).join('')}</p><p>${sum(it.stats)} points · ${Object.entries(it.stats).map(([s, v]) => `+${v} ${s === 'main' ? 'caractéristique principale' : D.classes.stats[s]}`).join(', ')}</p>${w.fuse ? `<p class="small muted">Elle a pris la puissance de : ${esc(item(w.fuse)?.name || '')}.</p>` : ''}</div>
      ${k.sk >= 150 ? segRow('Spécialité', 'spec', w.spec, [['armor', 'Armurier', '+15 % d\'Endurance en plus'], ['weapon', 'Fabricant d\'armes', '+3 % de critique']]) : lock(150, 'Spécialité')}
      ${k.sk >= 225 ? segRow('Reforger', 'v', w.v, [['b', 'Équilibrée', 'moitié-moitié'], ['m', 'Puissante', 'surtout ta caractéristique'], ['s', 'Robuste', 'surtout l\'Endurance'], ['p', 'Sage', 'avec de l\'Esprit']]) + reforgeHTML(c) : lock(225, 'Reforger')}
      ${k.legend ? `<h3>La Fonte</h3>${fz.length ? `<p class="small muted">Fonds une arme de raid plus forte dans la tienne. Elle disparaît, la tienne prend sa puissance et garde ton nom.</p><div class="crlist">${fz.map(x => `<button class="crrec" data-fuse="${x}"><span class="grow"><b class="q${item(x).q}">${esc(item(x).name)}</b><small>${sum(item(x).stats)} points</small></span></button>`).join('')}</div>` : '<p class="small muted">Rapporte une arme de raid plus forte que la tienne : tu pourras la fondre ici. Lame-tonnerre ne se fond pas.</p>'}` : lock(300, 'La Fonte')}`;
  }
  if (k.id === 'ench') {
    if (ctab === 'book') return codexHTML(c);
    const S = [['poignets', 'Poignets', 20], ['dos', 'Cape', 42], ['arme', 'Arme', 75], ['torse', 'Torse', 150], ['mains', 'Mains', 150], ['pieds', 'Bottes', 150]], junk = c.inv.filter(x => dustOk(c, x));
    return `<div class="crrunes">${S.map(([s, n, lv]) => { const x = k.runes?.[s], r = x && recOf(c, x.id); return `<div class="${r ? 'on' : ''}" style="--r:${r?.col || '#5a5044'}">${bare('sp_glyph', r ? r.col : '#5a5044', 40)}<b>${n}</b><small>${r ? `${esc(effAt(c, r, x.q).replace(/^[^:]+: /, ''))}<br><i style="color:${QCO[x.q]}">${QN[x.q].toLowerCase()}</i>${craftSt(c, x.id) ? ` ${'★'.repeat(craftSt(c, x.id))}` : ''}` : k.sk >= lv ? 'libre' : `à ${lv}`}</small></div>`; }).join('')}</div>
      <h3>Couleur de ta lueur</h3><p class="small muted">Pour le style, sans effet en combat : le halo autour de ton portrait, dans ton équipement.</p><div class="crsw">${GLOW.map(g => `<button data-glow="${g}" class="${(k.glow || GLOW[4]) === g ? 'on' : ''}" style="background:${g}" aria-label="Lueur"></button>`).join('')}</div>
      <h3>Désenchanter</h3>${k.sk < 75 ? lock(75, 'Désenchanter') : junk.length ? `<p class="small muted">Ce que personne ne porte. Un objet brisé ne revient pas.</p><div class="crlist">${junk.slice(0, 40).map(x => `<button class="crrec" data-dust="${esc(x)}"><span class="grow"><b class="q${item(x).q}">${esc(item(x).name)}</b><small>${esc(item(x).slot)}</small></span><span class="crord">+${dustN(x)}</span></button>`).join('')}</div>` : '<p class="small muted">Rien à briser : tout ce que tu as est porté.</p>'}`;
  }
  if (k.id === 'cout') {
    const s = k.shirt; if (!s) return no('Ta chemise se coud à 75 de Couture.');
    const cs = Object.entries(CR().cols), row = (key, t) => `<h3>${t}</h3><div class="crsw">${cs.map(([n, [, h]]) => `<button data-sh="${key}" data-v="${n}" class="${s[key] === n ? 'on' : ''}" style="background:${h}" aria-label="${n}"></button>`).join('')}</div>`;
    return `<div class="crown">${tenueSVG(s, 170)}<p>${sum(item('cs').stats)} points, dans un emplacement que toi seul possèdes.</p></div>${row('a', 'Couleur')}${row('b', 'Couleur du motif')}${segRow('Motif', 'p', s.p, [['krama', 'Krama', 'le damier de l\'écharpe khmère'], ['hol', 'Hol', 'les losanges de la soie'], ['lotus', 'Lotus', 'des fleurs'], ['raies', 'Rayures', ''], ['uni', 'Uni', '']])}
      ${k.sk >= 150 ? `<h3>Garde-robe</h3><p class="small muted">Change l'apparence d'une pièce, pas ses bonus.</p><div class="crlist">${Object.entries(c.eq).filter(([sl, x]) => item(x) && c.inv.filter(y => item(y)?.slot === sl).length > 1 && !['chemise', 'tabard'].includes(sl)).map(([sl, x]) => `<button class="crrec" data-look="${esc(sl)}"><span class="grow"><b>${esc(sl[0].toUpperCase() + sl.slice(1))}</b><small>${c.craft.look?.[sl] ? `ressemble à : ${esc(item(c.craft.look[sl])?.name || '')}` : 'son apparence d\'origine'}</small></span></button>`).join('')}</div>` : lock(150, 'Garde-robe')}`;
  }
  const own = X('inge').rec.filter(r => r.bag);
  return `<div class="crrunes">${own.map(r => `<div class="${c.bag[r.bag] ? 'on' : ''}" style="--r:${r.col}">${bare(r.icon, c.bag[r.bag] ? r.col : '#5a5044', 40)}<b>${esc(r.name)}</b><small>× ${c.bag[r.bag] || 0}</small></div>`).join('')}<div class="${k.sk >= 225 ? 'on' : ''}" style="--r:#ff8a3a">${bare('wolf', k.sk >= 225 ? '#ff8a3a' : '#5a5044', 40)}<b>Dragonnet</b><small>${k.sk >= 225 ? 'te suit' : 'à 225'}</small></div></div>
    ${k.sk >= 150 ? segRow('École', 'school', k.school, [['gnome', 'Gnome', 'la grenade écarte aussi une mauvaise réponse'], ['gobelin', 'Gobelin', 'grenade et mouton : un cran de plus']]) : lock(150, 'École')}
    ${k.legend ? `<h3>Téléporteur</h3><button class="btn block" data-tp ${k.tp === today() ? 'disabled' : ''}>${k.tp === today() ? 'Il refroidit jusqu\'à demain' : 'Entrer dans le téléporteur'}</button>` : lock(300, 'Téléporteur')}`;
}
const lock = (n, t) => `<p class="crlock">${bare('lock', '#8d8371', 16)} ${t} : à ${n}</p>`;
const segRow = (t, key, v, L) => `<h3>${t}</h3><div class="cropt">${L.map(([a, b, d]) => `<button data-opt="${key}" data-v="${a}" class="${v === a ? 'on' : ''}"><b>${b}</b>${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`;
const reforgeHTML = c => { const L = [...new Set(c.inv)].filter(x => x.startsWith('cr:')); return L.length ? `<p class="small muted">Tes pièces forgées : touche pour changer de répartition.</p><div class="crlist">${L.map(x => { const it = item(x); return `<button class="crrec" data-reforge="${esc(x)}"><span class="grow"><b class="q${it.q}">${esc(it.name)}</b><small>${Object.entries(it.stats).map(([s, v]) => `+${v} ${s === 'main' ? 'principale' : D.classes.stats[s]}`).join(', ')}</small></span></button>`; }).join('')}</div>` : ''; };
const worn = (c, x) => Object.values(c.eq).includes(x) || (c.recruits || []).some(r => Object.values(r.eq).includes(x));
const dustOk = (c, x) => { const it = item(x); return it && it.q >= 2 && it.q < 5 && !worn(c, x) && it.slot !== 'tabard' && !OWN.includes(x); };
const dustN = x => Math.max(1, item(x).q - 1);
function wireOwn(c, m) {
  const k = c.craft, re = () => { saveLocal(); keepScroll(() => craftView(c)); };
  $$('[data-opt]').forEach(b => b.onclick = () => { const o = b.dataset.opt, v = b.dataset.v; sfx('tap'); if (o === 'school') k.school = v; else if (o === 'p') k.shirt.p = v; else k.weap[o] = v; re(); });
  $$('[data-glow]').forEach(b => b.onclick = () => { k.glow = b.dataset.glow; re(); }); $$('[data-sh]').forEach(b => b.onclick = () => { k.shirt[b.dataset.sh] = b.dataset.v; re(); });
  $$('[data-dust]').forEach(b => b.onclick = async () => { const x = b.dataset.dust, n = dustN(x); if (!dustOk(c, x) || await modal(`<h2>Briser cet objet ?</h2><p><b class="q${item(x).q}">${esc(item(x).name)}</b> disparaîtra pour de bon et te donnera ${n} × poussière.</p>`, [{ t: 'Briser' }, { t: 'Garder', c: 'ghost' }]) !== 0) return; c.inv.splice(c.inv.indexOf(x), 1); const key = modeOf(c) && k.sk >= 120 ? 'cr2' : 'cr1'; c.bag[key] = (c.bag[key] || 0) + n; sfx('spell'); re(); });
  $$('[data-reforge]').forEach(b => b.onclick = () => { const x = b.dataset.reforge, p = x.split(':'), V = ['b', 'm', 's', 'p']; p[5] = V[(V.indexOf(p[5]) + 1) % 4]; const y = p.join(':'); c.inv = c.inv.map(z => z === x ? y : z); [c, ...(c.recruits || [])].forEach(h => Object.keys(h.eq).forEach(s => { if (h.eq[s] === x) h.eq[s] = y; })); sfx('hit'); re(); });
  $$('[data-fuse]').forEach(b => b.onclick = async () => { const x = b.dataset.fuse; if (await modal(`<h2>Fondre cette arme ?</h2><p><b class="q${item(x).q}">${esc(item(x).name)}</b> disparaîtra. Ton arme prendra sa puissance (${sum(item(x).stats)} points) et gardera ton nom et tes mots.</p>`, [{ t: 'Fondre' }, { t: 'Garder', c: 'ghost' }]) !== 0) return; c.inv.splice(c.inv.indexOf(x), 1); if (!c.inv.includes(x)) [c, ...(c.recruits || [])].forEach(h => Object.keys(h.eq).forEach(s => { if (h.eq[s] === x) { if (h === c) h.eq[s] = 'cw'; else delete h.eq[s]; } })); k.weap.fuse = x; sfx('epic'); re(); });
  $$('[data-look]').forEach(b => b.onclick = async () => { const sl = b.dataset.look, L = [...new Set(c.inv)].filter(x => item(x)?.slot === sl); const i = await modal(`<h2>Apparence</h2><p class="small muted">${esc(sl)} : à quoi doit-elle ressembler ?</p>`, [{ t: 'Son apparence d\'origine', c: 'ghost' }, ...L.map(x => ({ t: item(x).name, c: 'ghost' }))]); k.look = k.look || {}; if (i > 0) k.look[sl] = L[i - 1]; else delete k.look[sl]; re(); });
  $('[data-tp]')?.addEventListener('click', () => teleport(c));
}
export async function teleport(c, given) {   // given : le Téléporteur transmis par l'ancien héros, quel que soit le métier
  const k = given ? c.ng.tpx = c.ng.tpx || {} : c.craft, mk = c.craft && X(c.craft.id).mat[1][0]; if (k.tp === today()) return; k.tp = today(); sfx('spell'); const lv = levelOf(c.xp).level, add = (a, n) => c.bag[a] = (c.bag[a] || 0) + n;
  const R = [['Un coffre oublié', () => { c.copper += lv * 120; return `${money(lv * 120)} sous un cactus de Tanaris.`; }], ['La remise d\'un gobelin', () => { if (!c.craft) { c.mats.iron = (c.mats.iron || 0) + 3; return '3 fers pour ton Bastion. Il ne comptait pas dessus, de toute façon.'; } add('cr2', 4); return `4 × ${esc(mk.toLowerCase())}. Il ne comptait pas dessus, de toute façon.`; }], ['Le mauvais village', () => { add('c_gren', 2); return 'On te chasse à coups de grenades. Tu en ramasses deux.'; }], ['Un champ de bataille', () => { const n = giveTokens(c, 1); return n ? 'Tu reviens avec un jeton de bataille.' : 'Ta réserve de jetons était pleine : quelques pièces à la place.'; }], ['Poulet', () => { k.hen = Date.now() + 36e5; return 'Quelque chose a mal tourné. Tu es un poulet pendant une heure. Tu te bats toujours aussi bien, mais avec moins de dignité.'; }]];
  const [t, f] = pick(R), txt = f(); saveLocal(); await modal(`<div class="center">${bare('e_vortex', '#ff8a3a', 80)}</div><h2 class="center">${t}</h2><p class="center">${txt}</p>`, [{ t: 'Rentrer' }]); given ? UI.prof() : craftView(c);
}

/* ============ Le cadre des jeux ============ */
let stop = () => { }, quitG = null, guard = false;   // guard : des matériaux sont engagés, la croix demande confirmation
export function frame(m, title, body, quit) {
  stop(); stop = () => { }; let o = $('.cro'); if (!o) { o = document.createElement('div'); document.body.append(o); } o.className = 'cro'; o.style.setProperty('--c', m.b); document.body.classList.add('in-run'); document.documentElement.style.overflow = 'hidden';
  o.innerHTML = `<div class="crw"><div class="crtop"><h2>${title}</h2><button data-x aria-label="Fermer">✕</button></div>${body}</div>`; o.scrollTop = 0; quitG = quit || shut; const x = $('[data-x]', o); let t = 0; x.onclick = () => { if (guard && !t) { x.textContent = 'Abandonner ?'; x.classList.add('sure'); t = setTimeout(() => { t = 0; x.textContent = '✕'; x.classList.remove('sure'); }, 3500); return; } clearTimeout(t); stop(); stop = () => { }; quitG(); };
}
export function shut() { stop(); stop = () => { }; $('.cro')?.remove(); document.body.classList.remove('in-run'); document.documentElement.style.overflow = ''; }
export const msg = (t, k = '') => { const e = $('.crmsg'); if (e) { e.className = 'crmsg ' + k; e.innerHTML = `<span data-ui>${t}</span>`; } };
export const shake = s => { const e = $(s); if (!e) return; e.classList.remove('crshake'); void e.offsetWidth; e.classList.add('crshake'); };
export function endCard(m, g, o) {
  stop(); stop = () => { }; if (!$('.cro')) frame(m, '', ''); const col = o.col || (g.boom ? '#ff8a3a' : QCO[g.q]); if (!g.boom) sfx(g.q === 2 ? 'epic' : 'loot');
  $('.cro .crw').innerHTML = `<div class="crres" style="--q:${col}"><div class="ic">${bare(o.icon, col, 80)}</div><div><p class="q">${o.name}</p><p style="color:${col}">${o.sub || (g.boom ? '' : QN[g.q])}</p></div>${o.gain || ''}<p>${o.line || ''}</p>${!g.boom && g.q < 2 && o.sub !== ' ' && !o.leg ? '<p class="muted small">Moins d\'erreurs, et la même recette donne une meilleure qualité.</p>' : ''}<div class="act">${o.btns.map((t, i) => `<button class="btn ${i ? 'ghost' : ''}" data-e="${i}">${t}</button>`).join('')}</div></div>`;
  return new Promise(r => $$('.cro [data-e]').forEach(b => b.onclick = () => r(+b.dataset.e)));
}
// Toucher ou glisser : le même geste pour les fioles et les runes
function drag(el, zone, onTap, onDrop) {
  el.onpointerdown = e => {
    e.preventDefault(); const x0 = e.clientX, y0 = e.clientY; let g;
    const mv = v => { if (!g && Math.hypot(v.clientX - x0, v.clientY - y0) > 8) { g = el.cloneNode(true); g.classList.add('crghost'); $('.cro').append(g); } if (g) { g.style.left = v.clientX + 'px'; g.style.top = v.clientY + 'px'; } };
    const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!g) { if (v.type !== 'pointercancel') onTap(el); return; } g.remove(); if (v.type === 'pointercancel') return; const t = document.elementFromPoint(v.clientX, v.clientY)?.closest(zone); if (t) onDrop(el, t); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(el); } };
}
export const trl = (c, km) => c.opts?.translit && !hardOf(c) ? `<span class="tr">${esc(translit(km))}</span>` : '';
export const qOf = err => 2 - Math.min(2, Math.round(err));
const GAMES = { alch, forge, ench, cout, inge };

/* ---------- Alchimie : marier, goûter, trier ---------- */
// Exigence d'un travail selon les étoiles de la recette : 0, 1 ou 2. Une fois maitrisée, elle redescend d'un cran.
const stOf = (c, o) => { const s = o.r && starred(o.r) ? craftSt(c, o.r.id) : 0; return s >= 3 ? 1 : s; };
// Ce que chaque cran demande, montré sur la fiche de la recette : ces phrases décrivent les réglages des cinq jeux ci-dessous (mesure : work/diff)
const LV = {
  alch: s => ['3 épreuves, avec le sens écrit sous chaque mot.', '4 épreuves, dont une famille entière. Aux deux dernières, le sens des mots disparaît.', '5 épreuves, jusqu\'à 12 mots au choix, sans aucun sens écrit dessous.'][s],
  forge: s => ['1 mot à forger.', '1 mot, puis la trempe. Le métal refroidit plus vite.', '2 mots plus longs, plus de poinçons au choix, un métal encore plus froid. Les deux trempes viennent à la fin, de mémoire.'][s],
  ench: s => ['3 phrases, 6 runes au choix.', '4 phrases, 8 runes au choix, dont une phrase à deux runes et une rune à transmuter.', '5 phrases, 8 runes au choix, et deux phrases à reconnaître à l\'oreille, sans le français.'][s],
  cout: s => ['Une tenue à composer.', 'Un client à retrouver, puis une tenue avec un accessoire de plus.', 'Un client à retrouver, une tenue complète, et il change d\'avis deux fois. Tout à l\'oreille : chaque consigne se réécoute deux fois, pas plus.'][s],
  inge: (s, b) => `${ingeN(s, b)} commandes à trouver${s > 1 ? ', un chrono encore plus court, et une ligne du manuel qui ne concerne pas ta machine' : s ? ', et un chrono plus court' : ''}.`
};
const ingeN = (s, b, long) => Math.min(long || s ? 5 : 4, 3 + (b > 2) + (long ? 1 : 0) + s);
const bandFor = (c, r) => Math.min(modeOf(c) ? 4 : 2, bandOf(r.lvl)), lvText = (c, r) => { const s = stOf(c, { r }), b = bandFor(c, r); return LV[c.craft.id](s, Math.min(modeOf(c) ? 4 : 2, b + (s >= 2 ? 1 : 0))); };
const lvHTML = (c, r) => starred(r) ? `<p class="small center crlv"><b>Difficulté <span aria-label="${stOf(c, { r }) + 1} sur 3">${[0, 1, 2].map(i => `<i class="${i <= stOf(c, { r }) ? 'on' : ''}"></i>`).join('')}</span></b>${esc(lvText(c, r))}</p>` : '';
export const craftLevels = c => [0, 1, 2].map(s => LV[c.craft.id](s, 1));
const dotsHTML = (n, k) => `<i class="crdots">${Array.from({ length: n }, (_, i) => `<b class="${i < k ? 'ok' : i === k ? 'cur' : ''}"></b>`).join('')}</i>`;
function alch(c, o) {
  const W = CR().words, book = o.trial ? {} : c.craft.book, st = stOf(c, o), top = Math.min(o.cap || 2, o.band + (st >= 2 ? 1 : 0)), hard = !o.trial && hardOf(c);
  const want = o.trial ? ['mix', 'taste', 'mix'] : o.long ? ['mix', 'taste', 'fam', 'mix', 'mix'] : st >= 2 ? ['mix', 'fam', 'mix', 'taste', 'mix'] : st === 1 ? ['mix', 'fam', 'taste', 'mix'] : ['mix', 'taste', 'mix'];
  const inB = w => o.trial ? ['ទឹកភ្នែក', 'ទឹកឃ្មុំ', 'ឡានពេទ្យ'].includes(w.km) : w.band <= top, seen = c.craft?.rs || [];
  // d'abord les mélanges inconnus, puis ceux de la bande de la recette
  const L = shuffle(W.filter(inB)).sort((a, b) => (seen.includes(a.km) - seen.includes(b.km)) || (!!book[a.km] - !!book[b.km]) || (Math.abs(a.band - o.band) - Math.abs(b.band - o.band)));
  const gl = {}; W.forEach(w => { gl[w.a[0]] = gl[w.a[0]] || w.a[1]; gl[w.b[0]] = gl[w.b[0]] || w.b[1]; });
  const F = shuffle(CR().fams.map(([w, side, bad]) => ({ w, side, bad, good: shuffle(W.filter(x => x[side][0] === w && x.band <= Math.max(2, top))) })).filter(f => f.good.length >= 3)), S = want.map(t => t === 'fam' ? { t, f: F.shift() } : { t, w: L.shift() });
  if (!o.trial && c.craft) c.craft.rs = [...seen, ...S.filter(s => s.w).map(s => s.w.km)].slice(-24);
  let k = 0, pot = [], err = 0, busy = false, sec = 0, peek = false; const blind = () => !hard && !peek && !o.trial && (st >= 2 || (st === 1 && k >= S.length - 2));   // les étoiles effacent le sens écrit sous les mots
  return new Promise(done => {
    frame(X('alch'), o.title || 'L\'alambic', `<p class="crask"></p><div class="alc"><svg viewBox="0 0 250 230"><path d="M100 12h50v58l52 88a38 38 0 0 1-33 57H81a38 38 0 0 1-33-57l52-88z" fill="#ffffff14" stroke="#d9e8dc" stroke-width="4"/><path id="liq" d="M71 122h108l23 40a36 36 0 0 1-33 51H81a36 36 0 0 1-33-51z" fill="#3b7a56"/><rect x="92" y="4" width="66" height="14" rx="6" fill="#a8763f"/></svg><div class="in km"></div></div><p class="crmsg"></p><div class="crtiles" data-al></div><div class="crtiles"><button class="crlink" data-gls hidden>Voir le sens des mots</button></div>`, () => done(null));
    const liq = v => $('#liq') && ($('#liq').style.fill = v), inn = t => { $('.alc .in').innerHTML = t; }, ask = t => { $('.crask').innerHTML = `${dotsHTML(S.length, k)}<span>${t}</span>`; }, tile = (w, g, x = '') => `<button class="crtile km" data-w="${w}" ${x}>${w}${trl(c, w)}${hard || blind() ? '' : `<small>${esc(g)}</small>`}</button>`;
    const learn = w => { const fresh = !book[w.km]; book[w.km] = 1; if (!o.trial && fresh) milestone(c); return fresh; };
    const next = () => { if (!$('.alc')) return; if (++k === S.length) return done({ q: qOf(err), line: sec ? `${sec} mélange${sec > 1 ? 's' : ''} secret${sec > 1 ? 's' : ''} en plus dans ton carnet de mélanges.` : o.trial ? 'Il reste des mélanges secrets : essaie des mots au hasard.' : '' }); deal(); };
    const deal = () => { pot = []; busy = false; peek = false; liq('#3b7a56'); ({ mix, taste, fam })[S[k].t](S[k]); $('[data-gls]').hidden = !blind(); };
    $('[data-gls]').onclick = e => { if (busy) return; peek = true; err += .4; e.currentTarget.hidden = true; sfx('tap'); $$('.cro .crtile[data-w]').forEach(b => b.insertAdjacentHTML('beforeend', `<small>${esc(gl[b.dataset.w] || '')}</small>`)); const s = S[k]; if (s.t === 'taste') inn(`${s.w.km}<small>${esc(s.w.a[1])} + ${esc(s.w.b[1])}</small>`); msg('Un coup de pouce passe. Au deuxième, la qualité baisse.'); };
    function mix({ w }) {
      const T = new Map([[w.a[0], w.a[1]], [w.b[0], w.b[1]]]); shuffle(W.filter(x => o.trial ? ['ផ្ទះបាយ', 'ទឹកកក', 'ទឹកឃ្មុំ'].includes(x.km) : x.band <= top)).forEach(x => [x.a, x.b].forEach(p => { if (T.size < (st >= 2 ? 12 : o.long || st >= 1 ? 10 : 8)) T.set(p[0], p[1]); }));
      ask(`Marie deux mots pour obtenir : <b>${esc(w.fr)}</b>`); inn(''); msg('Le mot principal vient d\'abord. Touche les mots, ou fais-les glisser.');
      $('[data-al]').innerHTML = shuffle([...T]).map(([a, b]) => tile(a, b)).join('');
      const add = async el => {
        if (busy) return; pot.push(el.dataset.w); sfx('tap'); say(el.dataset.w); liq(pot.length === 1 ? '#4f9b6f' : '#7fd39a'); inn(pot.join(' + ')); if (pot.length < 2) return;
        busy = true; const km = pot.join(''), hit = W.find(x => x.km === km), known = hit && book[km]; await wait(700); if (!$('.alc')) return;
        if (hit) { learn(hit); inn(km); liq('#e0b34a'); say(km); }
        if (hit === w) { sfx('ok'); msg(`<span class="km">${km}</span> : ${esc(hit.fr)}. La potion prend !`, 'ok'); await wait(1500); return next(); }
        if (hit && !known) { sec++; sfx('loot'); msg(`Mélange secret ! <span class="km">${km}</span> : ${esc(hit.fr)}. Il entre dans ton carnet.`, 'ok'); await wait(1900); }
        else if (hit) { msg(`${esc(hit.fr)}, tu l'as déjà. On te demande autre chose.`); await wait(1200); }
        else { err++; sfx('ko'); liq('#3a3036'); shake('.alc'); msg(`Pouf ! De la suie plein le visage.${err === 1 ? ' En khmer, le mot principal vient d\'abord : « eau d\'œil ».' : ''}`, 'ko'); await wait(1300); }
        if (!$('.alc')) return; pot = []; busy = false; liq('#3b7a56'); inn('');
      };
      $$('.cro .crtile').forEach(t => drag(t, '.alc', add, add));
    }
    function taste({ w }) {
      const near = shuffle(W.filter(x => x !== w && x.fr !== w.fr && (x.a[0] === w.a[0] || x.b[0] === w.b[0]))), far = shuffle(W.filter(x => x !== w && x.band <= top)), opts = shuffle([w, ...[...new Set([...near.slice(0, 2), ...far])].filter(x => x.fr !== w.fr).slice(0, 3)]);
      ask('Goûte ce mélange. Que veut-il dire ?'); inn(`${w.km}${hard || blind() ? '' : `<small>${esc(w.a[1])} + ${esc(w.b[1])}</small>`}`); liq('#5a86c9'); msg(blind() ? 'Deux mots en font un : retrouve leur sens.' : 'Les deux mots donnent un indice.'); say(w.km);
      $('[data-al]').innerHTML = opts.map(x => `<button class="crtile crread" data-to="${esc(x.fr)}">${esc(x.fr)}</button>`).join('');
      $$('[data-to]').forEach(b => b.onclick = async () => { if (busy) return; if (b.dataset.to !== w.fr) { b.disabled = true; err++; sfx('ko'); shake('.alc'); return msg('Ce n\'est pas ce goût-là.', 'ko'); } busy = true; b.classList.add('on'); learn(w); liq('#e0b34a'); sfx('ok'); say(w.km); msg(`<span class="km">${w.km}</span> : ${esc(w.fr)}.`, 'ok'); await voiceEnd(1500); next(); });
    }
    function fam({ f }) {
      const o2 = f.side === 'a' ? 'b' : 'a', G = f.good.slice(0, 3 + (st >= 2 && f.good.length > 3 ? 1 : 0)), bad = shuffle(f.bad).slice(0, st >= 2 ? 4 : 3), left = new Set(G);
      const show = () => { ask(`Trouve les <b>${G.length} mots</b> qui se marient avec <b class="km">${f.w}</b> (${esc(gl[f.w])})`); inn(f.side === 'a' ? `${f.w} + …` : `… + ${f.w}`); }; show(); liq('#8a6ac0'); msg('Une famille entière tient dans une seule fiole.'); say(f.w);
      $('[data-al]').innerHTML = shuffle([...G.map(x => [x[o2][0], x[o2][1]]), ...bad.map(x => [x, gl[x]])]).map(([a, b]) => tile(a, b)).join('');
      const add = async el => {
        if (busy || el.disabled) return; const x = G.find(y => y[o2][0] === el.dataset.w); el.disabled = true;
        if (!x) { err++; sfx('ko'); shake('.alc'); return msg('Ces deux-là ne se marient pas.', 'ko'); }
        el.classList.add('on'); left.delete(x); learn(x); sfx('spell'); say(x.km); inn(x.km); msg(`<span class="km">${x.km}</span> : ${esc(x.fr)}.`, 'ok'); if (left.size) return; busy = true; liq('#e0b34a'); await voiceEnd(1600); next();
      };
      $$('.cro .crtile').forEach(t => drag(t, '.alc', add, add));
    }
    deal(); window.__azkCraft = () => S[k] && ({ id: 'alch', t: S[k].t, a: S[k].w?.a[0], b: S[k].w?.b[0], to: S[k].w?.fr, G: S[k].f?.good.slice(0, 3 + (st >= 2 && S[k].f.good.length > 3 ? 1 : 0)).map(x => x[S[k].f.side === 'a' ? 'b' : 'a'][0]) });
  });
}
function milestone(c) {
  const k = c.craft, n = Object.keys(k.book).length, B = CR().book, g = B.find(x => x[0] === n); if (!g) return;
  if (n === B[0][0]) c.bag.cr1 = (c.bag.cr1 || 0) + 5; if (g[1].startsWith(',') && !k.titles?.includes(g[1])) (k.titles = k.titles || []).push(g[1]); if (n === B[2][0]) k.silver = 1; if (n === B[3][0]) c.bag.potion2 = (c.bag.potion2 || 0) + 5;
  toast(`Carnet de mélanges : ${n} sur ${CR().words.length} ! ${esc(g[1].startsWith(',') ? `Titre « ${g[1].slice(2)} »` : g[1])}, ${esc(g[2])}.`, 4500);
}
// Collections de la Forge, de la Couture et de l'Ingénierie : mots frappés, clients fidèles, machines connues
const FID = 2, colN = c => c.craft.id === 'forge' ? Object.keys(c.craft.fw || {}).length : Object.values(c.craft.cl || {}).filter(v => v >= FID).length;
function collect(c, was) {
  const k = c.craft, n = colN(c), g = CR().miles[k.id]?.find(x => x[0] === n); if (!g || n === was) return; const [, t, d, e] = g;
  if (t[0] === ',' && !k.titles?.includes(t)) (k.titles = k.titles || []).push(t); if (e.flag) k[e.flag] = 1; ['cr1', 'cr2'].forEach(x => { if (e[x]) c.bag[x] = (c.bag[x] || 0) + e[x]; });
  toast(`${{ forge: `Recueil : ${n} mots`, cout: `${n} clients fidèles`, inge: `${n} machines connues` }[k.id]} ! ${esc(t[0] === ',' ? `Titre « ${t.slice(2)} »` : t)}, ${esc(d)}.`, 4500);
}
const milesHTML = (L, n) => `<div class="crmile">${L.map(([g, t, d]) => `<span class="${n >= g ? 'on' : ''}"><b>${g}</b> ${esc(t[0] === ',' ? `titre « ${t.slice(2)} »` : t)}<small>${esc(d)}</small></span>`).join('')}</div>`;
function colHTML(c) {
  const k = c.craft, n = colN(c), M = milesHTML(CR().miles[k.id], n);
  if (k.id === 'forge') { const L = Object.entries(k.fw || {}).reverse(); return `<p class="small center">${n} mot${n > 1 ? 's' : ''} frappé${n > 1 ? 's' : ''} de mémoire. Chaque mot nouveau entre dans ton recueil.</p>${M}${L.length ? `<div class="crbook" style="margin-top:10px">${L.map(([w, f]) => `<button class="on" data-kmsay="${esc(w)}"><b class="km">${w}</b><small>${esc(f)}</small></button>`).join('')}</div>` : '<div class="panel center"><p class="muted">Ton recueil est vide. Forge ta première pièce.</p></div>'}`; }
  const A = k.id === 'cout' ? CR().clients : CR().mach, met = x => k.cl?.[x.id] || 0;
  return `<p class="small center">${k.id === 'cout' ? `${n} client${n > 1 ? 's' : ''} fidèle${n > 1 ? 's' : ''} sur ${A.length}. Habille-le ${FID} fois avec une qualité rare ou épique.` : `${n} machine${n > 1 ? 's' : ''} connue${n > 1 ? 's' : ''} sur ${A.length}. Répare-la ${FID} fois avec une qualité rare ou épique.`}</p>${M}
    <div class="crbook crcx" style="margin-top:10px">${A.map(x => met(x) || k.seen?.includes(x.id) ? `<button class="${met(x) >= FID ? 'on' : ''}" data-kmsay="${esc(x.say || x.km)}" style="--v:${met(x) / FID * 100}%">${bare(x.ic, x.col || '#ffc46a', 26)}<b class="km">${x.km}</b><small>${esc(x.fr)}</small><i><u></u></i></button>` : '<div>?</div>').join('')}</div>`;
}

/* ---------- Forge : le mot sur le métal rouge ---------- */
const VOW = ['ា', 'ិ', 'ី', 'ុ', 'ូ', 'េ', 'ែ', 'ោ', 'ំ', 'ះ', '់', 'ួ', 'ើ', 'ៅ', 'ៃ', 'ឿ', 'ៀ', 'ឹ', 'ឺ'], CONS = [...'កខគឃងចឆជឈញដឋឌណតថទធនបផពភមយរលវសហឡអ'];
function steps(w) { const A = [...w], S = []; for (let i = 0; i < A.length; i++) { if (A[i] === '្') S.push({ t: 'p', ch: '្' + A[++i] }); else if (CONS.includes(A[i])) S.push({ t: 'c', ch: A[i] }); else S.push({ t: 'v', ch: A[i] }); } return S; }
// Héros « prononciation seule » : il n'écrit pas, il frappe les sons du mot dans l'ordre (attaque, puis rime de chaque syllabe)
const byEar = c => !!c.opts?.translit && !!c.scriptSkip && modeOf(c) !== 'hard';
const earSteps = w => trSyl(translit(w)).flatMap(x => [x.on && { t: 'on', ch: x.on }, x.ri && { t: 'ri', ch: x.ri }]).filter(Boolean);
const lev1 = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let q = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, q + (a[i - 1] === b[j - 1] ? 0 : 1)); q = t; } } return p[b.length]; };
let EAR = null; const earPool = c => EAR = EAR || (() => { const on = new Set(), ri = new Set(); wordUnits(c).flatMap(u => u.lexicon).forEach(([k]) => { if (!/^[ក-៓]+$/.test(k)) return; trSyl(translit(k)).forEach(x => { x.on && on.add(x.on); x.ri && ri.add(x.ri); }); }); return { on: [...on], ri: [...ri] }; })();
const earNear = (c, s, n) => shuffle(shuffle(earPool(c)[s.t].filter(x => x !== s.ch)).sort((a, b) => lev1(a, s.ch) - lev1(b, s.ch)).slice(0, n + 4)).slice(0, n);
function forgeWord(c, o) {
  if (o.word) return o.word;
  if (o.trial) return pick([['បង', 'grand frère, grande sœur, « tu »'], ['មក', 'venir']]);
  const max = [0, 4, 5, 7, 9][o.band] + (o.long || stOf(c, o) >= 2 ? 1 : 0), more = stOf(c, o) >= 2 ? 1 : 0, min = (o.band > 1 ? 3 : 2) + more, ear = byEar(c), L = wordUnits(c).filter(u => c.ng ? o.band > 2 || isA1(u) : o.band < 3 ? isA1(u) : !isA1(u)).flatMap(u => u.lexicon), used = new Set([...(c.craft.weap?.words || []).map(x => x[0]), ...(o.not || [])]), fresh = L => { const N = L.filter(x => !c.craft.fw?.[x[0]]); return N.length ? N : L; };
  const ok = L.filter(([k]) => /^[ក-៓]+$/.test(k) && !k.includes('ៗ') && !used.has(k)).filter(([k]) => { if (ear) { const n = earSteps(k).length; return n >= (o.band > 1 ? 3 : 2) + more && n <= [0, 4, 6, 8, 8][o.band] && !translit(k).includes('…'); } const s = steps(k), t = s.filter(x => x.t === 'c').length; return s.length >= min && s.length <= max && t && t <= (o.long ? 5 : 4) && s.every(x => x.t === 'c' || x.t === 'p' || VOW.includes(x.ch)); });
  return pick(ok.length ? fresh(ok) : [['បង', 'grand frère, grande sœur, « tu »'], ['ទឹក', 'eau'], ['ផ្ទះ', 'maison']]);
}
async function forge(c, o) {
  const st = stOf(c, o), solo = ['weapon', 'legend'].includes(o.r?.kind), N = !solo && (o.long || st >= 2) ? 2 : 1, words = []; let err = 0;
  for (let i = 0; i < N; i++) { const g = await forgeOne(c, { ...o, not: words.map(w => w[0]) }); if (!g) return null; err += g.err; words.push(g.word); if (st === 1 && !solo) { const e = await temper(c, o, g.word); if (e == null) return null; err += e; } }
  if (st >= 2 && !solo) for (const w of shuffle(words)) { const e = await temper(c, o, w, 4); if (e == null) return null; err += e; }   // à deux étoiles, les trempes attendent la fin : les mots ne sont plus sous les yeux
  const last = words[words.length - 1]; return { q: qOf(err / N), word: last, words, line: `${N > 1 ? 'Mots frappés' : 'Mot frappé'} : ${words.map(w => `<b class="km" style="font-size:1.4em">${w[0]}</b> (${esc(w[1])})`).join(', ')}.` };
}
// La trempe : reconnaître le mot juste parmi des copies où un signe a glissé
const TWIN = ['ិី', 'ុូ', 'េែ', 'ោៅ', 'ើឿ', 'ឹឺ', 'ួូ', 'ៃែ', 'កគ', 'ខឃ', 'ចជ', 'ឆឈ', 'តទ', 'ថធ', 'ផភ', 'ដឌ', 'នណ', 'លឡ', 'សឋ', 'បយ', 'ាៅ'];
function fakes(w, n = 3) {
  const out = new Set(), A = [...w]; A.forEach((ch, i) => TWIN.forEach(t => { const j = [...t].indexOf(ch); if (j < 0 || (A[i - 1] === '្')) return; const B = [...A]; B[i] = [...t][1 - j]; out.add(B.join('')); }));
  if (out.size < 3) A.forEach((ch, i) => { if (VOW.includes(ch) && ch !== '់') VOW.slice(0, 9).forEach(v => { if (v !== ch) { const B = [...A]; B[i] = v; out.add(B.join('')); } }); }); if (out.size < 3) ['ា', 'ិ', 'ុ', 'េ'].forEach(v => out.add(A[0] + v + A.slice(1).join(''))); out.delete(w); return shuffle([...out]).slice(0, n);
}
// copies où un son a glissé
function earFakes(c, w) {
  const S = trSyl(translit(w)), T = translit(w), out = new Set(); for (let g = 0; g < 30 && out.size < 3; g++) { const i = Math.random() * S.length | 0, x = S[i], k = x.on && Math.random() < .5 ? 'on' : x.ri ? 'ri' : 'on', z = earNear(c, { t: k, ch: x[k] }, 1)[0]; if (z) out.add(S.map((y, j) => j === i ? (k === 'on' ? z + y.ri : y.on + z) : y.txt).join('')); } out.delete(T.replace(/[ ']/g, '')); return [...out].slice(0, 3);
}
function temper(c, o, word0, n = 3) {
  const ear = byEar(c), word = ear ? [trSyl(translit(word0[0])).map(x => x.txt).join(''), word0[1]] : word0, fk = ear ? earFakes(c, word0[0]) : fakes(word0[0], n), say = () => speak(word0[0]);
  let err = 0, busy = false; return new Promise(done => {
    frame(X('forge'), 'La trempe', `<p class="crask"><span>La vapeur a brouillé le métal.<br>Laquelle de ces lames porte le <b>bon</b> mot ?</span></p><div class="crtiles tmp">${shuffle([word[0], ...fk]).map(w => `<button class="crtile ${ear ? 'ear' : 'km'}" data-tw="${w}">${w}</button>`).join('')}</div><p class="crmsg"><span>${ear ? 'Écoute bien, et lis chaque son.' : 'Écoute, et regarde chaque signe.'}</span></p><div class="crtiles"><button class="btn ghost" data-re>Réécouter</button></div>`, () => done(null)); say(word[0]);
    $('[data-re]').onclick = () => say(word[0]); window.__azkCraft = () => ({ id: 'forge', temper: word[0] });
    $$('[data-tw]').forEach(b => b.onclick = async () => { if (busy) return; if (b.dataset.tw !== word[0]) { err += .7; b.disabled = true; sfx('ko'); shake('.tmp'); return msg(ear ? 'Un son a glissé sur celle-ci.' : 'Un signe a glissé sur celle-ci.', 'ko'); } busy = true; b.classList.add('on'); sfx('water'); msg(`Psssh ! <span class="km">${word0[0]}</span> : ${esc(word[1])}.`, 'ok'); await wait(1300); if ($('.tmp')) done(err); });
  });
}
function forgeOne(c, o) {
  const word = forgeWord(c, o), ear = byEar(c), S = ear ? earSteps(word[0]) : steps(word[0]); let k = 0, heat = 1, lost = 0, ink = [], strokes = [], busy = false, live = true; const lv = o.trial ? 0 : stOf(c, o), alt = lv >= 2 ? 5 : 3, dur = (o.band < 3 ? 22000 : 17000) * (c.craft?.ember ? 1.2 : 1) * [1, .7, .6][lv];
  return new Promise(async done => {
    frame(X('forge'), o.title || 'L\'enclume', `<p class="crask"><span data-ui>${ear ? 'Écoute, puis frappe ses sons <b>dans l\'ordre</b>.' : 'Écoute, puis écris le mot <b>de mémoire</b>.'}</span></p><div class="crtime"><i></i></div><div class="blade"><canvas width="600" height="600"></canvas><div class="punch"></div></div><div class="eng"></div><p class="crmsg"></p><div class="crtiles tri"><button class="btn ghost" data-hot>Au feu</button><button class="btn ghost" data-era>Effacer</button><button class="btn" data-hit>Frapper</button></div><div class="crtiles"><button class="crlink" data-see>Voir le modèle</button></div>`, () => { live = false; done(null); });
    stop = () => { live = false; }; await loadFont(); if (!live) return; const cv = $('.blade canvas'), x = cv.getContext('2d');
    const eng = () => { const shown = S.slice(0, k).map(s => s.ch).join(''); $('.eng').innerHTML = `<b>${shown || '&nbsp;'}</b><span>${S.map((s, i) => `<i class="${i < k ? 'on' : i === k ? 'cur' : ''}"></i>`).join('')}</span>`; };
    const paint = () => { const h = Math.max(0, heat); x.fillStyle = `rgb(${60 + 195 * h | 0},${40 + 90 * h * h | 0},${36 + 6 * h | 0})`; x.fillRect(0, 0, 600, 600); x.strokeStyle = h > .25 ? '#fff3b8' : '#c9b8a4'; x.lineWidth = 30; x.lineCap = x.lineJoin = 'round'; strokes.forEach(s => { x.beginPath(); s.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); if (s.length === 1) x.lineTo(s[0][0] + 1, s[0][1]); x.stroke(); }); $('.crtime i').style.transform = `scaleX(${h})`; };
    const clear = () => { ink = []; strokes = []; $('.blade .mod')?.remove(); };
    const next = async t => { busy = true; k++; eng(); sfx('ok'); msg(t, 'ok'); await wait(700); if (!live) return; clear(); heat = 1; busy = false; if (k === S.length) { live = false; say(word[0]); return done({ err: lost, word }); } step(); };
    const step = () => {
      const s = S[k], tr = s.t === 'c'; $('.punch').hidden = tr; $('[data-hit]').hidden = !tr; $('[data-era]').hidden = !tr; $('[data-see]').hidden = !tr && !ear;
      if (ear) {
        $('.punch').innerHTML = shuffle([s.ch, ...earNear(c, s, alt)]).map(z => `<button class="ear" data-p="${esc(z)}">${esc(z)}</button>`).join(''); msg(s.t === 'on' ? (k ? 'La syllabe suivante : par quoi commence-t-elle ?' : 'Par quel son commence le mot ?') : 'Et ensuite ? Choisis la suite de la syllabe.');
        return wireP(s);
      }
      if (tr) return msg(k ? 'La suite se trace : une consonne.' : 'Trace la première consonne, puis frappe.');
      const pool = s.t === 'v' ? VOW : CONS.map(z => '្' + z), opts = shuffle([s.ch, ...shuffle(pool.filter(z => z !== s.ch)).slice(0, alt)]), base = S.slice(0, k).map(z => z.ch).join('').match(/[ក-អ](?:្[ក-អ])*[^ក-អ]*$/)?.[0] || 'ក';
      $('.punch').innerHTML = opts.map(z => `<button class="km" data-p="${z}">${base}${z}</button>`).join(''); msg(s.t === 'v' ? 'Un poinçon à choisir : quelle voyelle, quel signe ?' : 'Un poinçon à choisir : quel pied de consonne ?');
      wireP(s);
    };
    const wireP = s => {
      $$('.punch [data-p]').forEach(b => b.onclick = () => { if (busy) return; sfx('hit'); if (b.dataset.p === s.ch) next('Bien frappé !'); else { lost += .7; b.disabled = true; shake('.blade'); msg('Ce n\'est pas ce poinçon. Réécoute le mot dans ta tête.', 'ko'); } });
    };
    let t0 = performance.now(); const tick = t => { if (!live || !cv.isConnected) return; if (!busy) heat -= (t - t0) / dur; t0 = t; paint(); if (heat <= 0 && !busy) { busy = true; msg('Le métal est froid : remets-le au feu.', 'ko'); } requestAnimationFrame(tick); };
    cv.onpointerdown = e => { if (busy) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const r = cv.getBoundingClientRect(), at = v => [(v.clientX - r.left) * 600 / r.width, (v.clientY - r.top) * 600 / r.height], s = [at(e)]; strokes.push(s); ink.push(s[0]); $('.blade .mod')?.remove(); cv.onpointermove = v => { const p = at(v), q = s[s.length - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 7); if (!n) return; for (let i = 1; i <= n; i++) ink.push([q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n]); s.push(p); }; cv.onpointerup = cv.onpointercancel = () => cv.onpointermove = null; };
    $('[data-hot]').onclick = () => { lost += .7; heat = 1; busy = false; clear(); sfx('fire'); say(word[0]); msg('Le fer rougit. Tu réentends le mot, mais la qualité baisse.'); };
    $('[data-era]').onclick = clear; $('[data-see]').onclick = () => { if (busy) return; lost++; clear(); if (ear) { $$('.punch [data-p]').forEach(b => b.classList.toggle('hint', b.dataset.p === S[k].ch)); return msg('Voilà le bon poinçon. La qualité baisse un peu.'); } $('.blade').insertAdjacentHTML('beforeend', `<span class="mod">${S[k].ch}</span>`); msg('Regarde bien : le modèle s\'efface dès que tu traces.'); };
    $('[data-hit]').onclick = () => {
      if (busy) return; if (ink.length < 12) return msg('Trace d\'abord la consonne sur le métal.'); const V = judgeLetter('memory', S[k].ch, ink.map(p => [p[0] * .12, p[1] * .12])); shake('.blade'); sfx('hit');
      if (V.m < 1) { lost += .5; clear(); return msg((V.note || 'Le coup glisse : la lettre n\'est pas assez nette.') + ' Recommence.', 'ko'); } next(V.m === 3 ? 'Coup parfait !' : 'Bien frappé !');
    };
    window.__azkCraft = () => ({ id: 'forge', s: S[k], k }); eng(); step(); say(word[0]); requestAnimationFrame(t => { t0 = t; tick(t); });
  });
}

/* ---------- Enchantement : trois gestes sur une phrase (poser, lire, transmuter) ---------- */
// La recette fixe la grammaire travaillée (fam) ; ses étoiles, les gestes. On évite les phrases récentes et on favorise les runes encore fragiles du codex.
const CX = 5, cxOf = (c, w) => c.craft?.cx?.[w] || 0, runesOf = x => x.add.map(a => a[0]), sameBase = (a, b) => a.from === b.from && a.w.join() === b.w.join();
// want : le geste de chaque phrase ; duo : combien de phrases à deux runes. Le geste décide de la phrase (une rune ne se transmute que si la phrase a une sœur).
const sisters = (x, lim) => D.runes.runes.filter(y => y !== x && sameBase(x, y) && y.band <= lim), luresOf = (x, lim) => [...new Set([...(x.no || []), ...sisters(x, lim).map(y => y.to)])].filter(t => t !== x.to);
function pickRunes(c, o, want, duo = 0) {
  const seen = c.craft?.rs || [], st = stOf(c, o), top = Math.min(o.cap || 2, o.band + (st >= 2 ? 1 : 0)), fam = o.r?.fam;
  const L = D.runes.runes.filter(x => x.band <= top && x.band >= o.band - 1).map(x => [x, Math.random() + (x.band === top ? .5 : 0) - (seen.includes(x.km) ? 3 : 0) - Math.min(...runesOf(x).map(w => cxOf(c, w))) / CX * .7]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const out = [], n = want.length, lim = Math.max(2, top), take = (...F) => { const x = L.find(y => !out.includes(y) && !out.some(z => z.w.join() === y.w.join() || runesOf(z).join() === runesOf(y).join()) && F.every(f => f(y))); if (x) out.push(x); return x; };
  const two = x => x.add.length > 1, alone = !!fam && duo > 0 && !L.some(x => x.fam === fam && two(x));   // alone : cette famille n'a pas de phrase à deux runes, on en emprunte aux autres
  const loan = alone ? shuffle(want.map((t, i) => t === 'lire' ? -1 : i).filter(i => i >= 0)).slice(0, duo) : [], inFam = alone ? want.map((_, i) => !loan.includes(i)) : shuffle(want.map((_, i) => !!fam && i < Math.ceil(n * .7)));
  want.forEach((t, i) => {
    const fit = x => t === 'trans' ? sisters(x, lim).length > 0 : t === 'lire' ? luresOf(x, lim).length > 1 : true, mine = x => !inFam[i] || x.fam === fam;
    if (duo > 0 && t !== 'lire' && (!alone || loan.includes(i)) && (take(fit, mine, two) || take(fit, two))) return duo--;
    take(fit, mine) || take(fit) || take(() => true);
  }); return out;
}
function ench(c, o) {
  const R = D.runes.runes, st = stOf(c, o), lim = Math.max(2, Math.min(o.cap || 2, o.band + (st >= 2 ? 1 : 0))), nr = !o.trial && (o.long || st >= 1) ? 8 : 6;   // pas de sens français sur les runes : il se retrouve au codex
  // Gestes : poser et lire ; transmuter à partir d'une étoile ; écouter (la phrase se donne à l'oreille, sans le français) à partir de deux
  const want = o.trial ? ['pose', 'lire', 'pose'] : o.long ? ['pose', 'lire', 'trans', 'ouie', 'trans'] : st >= 2 ? ['trans', 'ouie', 'lire', 'trans', 'ouie'] : st === 1 ? ['pose', 'trans', 'lire', 'pose'] : ['pose', 'lire', 'pose'];
  const P = o.trial ? ['ខ្ញុំកំពុងញ៉ាំបាយ', 'ខោនេះធំពេក', 'ខ្ញុំមិនចង់ទិញផ្ទះទេ'].map(k => R.find(x => x.km === k)) : pickRunes(c, o, want, o.long ? 2 : st);
  const sib = x => shuffle(sisters(x, lim)), lures = x => shuffle(luresOf(x, lim)).slice(0, 3);
  const S = P.map((x, i) => { let t = want[i]; const ls = lures(x), y = sib(x)[0]; if (t === 'lire' && ls.length < 2) t = 'pose'; if (t === 'trans' && !y) t = st >= 2 ? 'ouie' : 'pose'; return { x, t, y, ls }; });
  let k = 0, err = 0, clean = true, put = [], old = [], sel = null, busy = false, grav = [];
  if (!o.trial && c.craft) c.craft.rs = [...(c.craft.rs || []), ...P.map(x => x.km)].slice(-40);
  return new Promise(done => {
    frame(X('ench'), o.title || 'Le cercle de runes', `<p class="crask"></p><div class="encring"><svg viewBox="0 0 340 340" fill="none" stroke="#b98cff" stroke-width="2"><circle cx="170" cy="170" r="162"/><circle cx="170" cy="170" r="140" stroke-dasharray="3 9"/><path d="M170 8 310 251 30 251zM170 332 30 89H310z" opacity=".28"/>${Array.from({ length: 12 }, (_, i) => `<text x="170" y="25" transform="rotate(${i * 30} 170 170)" font-family="Battambang" font-size="17" fill="#d9c4ff" stroke="none" text-anchor="middle">${'កខគឃងចឆជឈញដឋ'[i]}</text>`).join('')}</svg><div class="phr km"></div></div><p class="crmsg"></p><div class="crtiles" data-ru></div><div class="crtiles" data-ear hidden><button class="btn ghost small" data-re>Réécouter</button><button class="crlink" data-fr>Lire en français</button></div>`, () => done(null));
    const miss = t => { err++; clean = false; sfx('ko'); shake('.encring'); msg(t, 'ko'); };
    const deal = () => {
      const s = S[k], t = s.x; put = []; old = s.t === 'trans' ? s.y.add.map(a => [a[0], a[1]]) : []; sel = null; clean = true; busy = false;
      $('.encring').classList.toggle('sm', s.t === 'lire'); $('[data-ear]').hidden = s.t !== 'ouie'; $('[data-fr]').hidden = false;
      if (s.t === 'lire') {
        $('[data-ru]').innerHTML = shuffle([t.to, ...s.ls]).map(x => `<button class="crtile crread" data-to="${esc(x)}">${x}</button>`).join('');
        $$('[data-to]').forEach(b => b.onclick = () => { if (busy) return; if (b.dataset.to === t.to) { b.classList.add('on'); return win(); } b.disabled = true; miss('Ce n\'est pas ce que dit la phrase. Regarde la rune allumée.'); });
        msg('Lis la phrase : que veut-elle dire ?'); say(t.km);
      } else {
        const need = runesOf(t), pool = [...new Set(R.filter(x => x.band <= lim).flatMap(runesOf))].filter(x => !need.includes(x)), near = shuffle(sib(t).flatMap(runesOf)).filter(x => !need.includes(x));
        const RU = shuffle([...new Set([...need, ...[...new Set(near)].slice(0, nr - 3), ...shuffle(pool)])].slice(0, nr));
        $('[data-ru]').innerHTML = RU.map(a => `<button class="crtile km" data-w="${a}">${a}${trl(c, a)}</button>`).join('');
        $$('[data-ru] .crtile').forEach(b => drag(b, '[data-s]', el => { sel = sel === el.dataset.w ? null : el.dataset.w; say(el.dataset.w); draw(); }, (el, z) => set(el.dataset.w, +z.dataset.s)));
        if (s.t === 'ouie') say(t.km); msg(old.length ? 'Touche la rune allumée pour la dissiper, puis pose la nouvelle.' : s.t === 'ouie' ? 'Que manque-t-il à cette phrase ? Réécoute autant que tu veux.' : k ? 'Une autre phrase entre dans le cercle.' : 'Choisis une rune, puis un cercle. Ou fais-la glisser.');
      }
      draw();
    };
    const draw = () => {
      const s = S[k], t = s.x, on = s.t === 'lire' ? t.add : [...put, ...old], dots = dotsHTML(S.length, k);
      $('.crask').innerHTML = `${dots}<span>${s.t === 'lire' ? 'Que dit cette phrase ?' : s.t === 'ouie' ? (s.fr ? t.to : t.add.length > 1 ? '<span data-ui>Écoute, puis rends-lui ses <b>deux runes</b>.</span>' : '<span data-ui>Écoute, puis rends-lui <b>sa rune</b>.</span>') : `${s.t === 'trans' ? s.y.to : t.from}<br>À changer en : ${t.to}`}</span>`;
      $('.phr').innerHTML = Array.from({ length: t.w.length + 1 }, (_, i) => { const p = on.find(x => x[1] === i), lit = s.t === 'trans' && p && old.includes(p); return (p ? lit ? `<button class="lit" data-old>${p[0]}</button>` : `<em>${p[0]}</em>` : s.t === 'lire' ? '' : `<button data-s="${i}" class="${sel ? 'hot' : ''}" aria-label="Emplacement ${i + 1}"></button>`) + (t.w[i] ? `<span>${t.w[i]}</span>` : ''); }).join('');
      $$('[data-s]').forEach(b => b.onclick = () => sel ? set(sel, +b.dataset.s) : msg('Choisis d\'abord une rune.')); $$('[data-old]').forEach(b => b.onclick = () => { if (busy) return; old = []; sfx('spell'); draw(); msg('Dissipée. Pose maintenant la nouvelle rune.', 'ok'); });
      $$('[data-ru] [data-w]').forEach(x => x.classList.toggle('on', x.dataset.w === sel));
    };
    const set = (w, i) => {
      if (busy) return; if (old.length) return msg('Le cercle est plein : dissipe d\'abord la rune allumée.'); const t = S[k].x, hit = t.add.find(a => a[0] === w && !put.some(p => p[0] === w)), ear = S[k].t === 'ouie', good = hit && (hit[1] === i || (!ear && hit[2]?.includes(i))); sel = null;
      if (!good) { draw(); return miss(hit ? 'Bonne rune, mauvaise place.' : ear ? 'Ce n\'est pas ce que tu as entendu. Réécoute.' : 'Cette rune ne donne pas ce sens-là.'); }
      put.push([w, i]); sfx('spell'); draw(); if (put.length < t.add.length) return msg('La phrase tremble : il manque encore une rune.', 'ok'); win(put.some((p, j) => !t.add.some(a => a[0] === p[0] && a[1] === p[1])));
    };
    $('[data-re]').onclick = () => !busy && say(S[k].x.km); $('[data-fr]').onclick = e => { if (busy) return; S[k].fr = 1; err += .4; e.currentTarget.hidden = true; draw(); msg('Un coup de pouce passe. Au deuxième, la qualité baisse.'); };
    const win = async alt => {
      const t = S[k].x; busy = true; if (clean && !o.trial) grav.push(...codex(c, t)); $('.phr').textContent = t.km; sfx('ok'); say(t.km); msg(alt ? `Juste ! On dit plus souvent : <span class="km">${t.km}</span>` : t.to, 'ok'); await voiceEnd(2300); if (!$('.encring')) return;
      if (++k === S.length) return done({ q: qOf(err), line: grav.length ? `Au codex : <b class="km">${grav.join(' · ')}</b> ${grav.length > 1 ? 'sont gravées' : 'est gravée'}.` : '' }); deal();
    };
    deal(); window.__azkCraft = () => S[k] && ({ id: 'ench', t: S[k].t, to: S[k].x.to, add: S[k].x.add, old: old.length });
  });
}
// Codex : une rune bien posée cinq fois, sans erreur, est gravée
function codex(c, x) {
  const k = c.craft, B = CR().codex, out = [], done = () => Object.values(k.cx).filter(v => v >= CX).length; k.cx = k.cx || {};
  runesOf(x).forEach(w => {
    if (cxOf(c, w) >= CX) return; k.cx[w] = cxOf(c, w) + 1; if (k.cx[w] < CX) return; out.push(w); const n = done(), g = B.find(b => b[0] === n); if (!g) return;
    if (g[1][0] === ',') (k.titles = k.titles || []).push(g[1]); if (n === B[0][0]) c.bag.cr1 = (c.bag.cr1 || 0) + 5; if (n === B[2][0]) k.long = 1; if (n === B[3][0]) c.bag.cr2 = (c.bag.cr2 || 0) + 10;
    toast(`Codex : ${n} runes gravées ! ${esc(g[1][0] === ',' ? `Titre « ${g[1].slice(2)} »` : g[1])}, ${esc(g[2])}.`, 4500);
  });
  return out;
}
function codexHTML(c) {
  const N = D.runes, all = Object.keys(N.rune), n = all.filter(w => cxOf(c, w) >= CX).length, ex = w => N.runes.find(x => x.add[0][0] === w) || N.runes.find(x => runesOf(x).includes(w));
  return `<p class="small center">${n} rune${n > 1 ? 's' : ''} gravée${n > 1 ? 's' : ''} sur ${all.length}. Pose une rune cinq fois sans erreur pour la graver.</p>${milesHTML(CR().codex, n)}
    ${Object.entries(N.famof).map(([f, L]) => `<h3>${esc(N.fam[f][0].toUpperCase() + N.fam[f].slice(1))} <small class="muted">${L.filter(w => cxOf(c, w) >= CX).length}/${L.length}</small></h3><div class="crbook crcx">${L.map(w => { const v = cxOf(c, w); return `<button class="${v >= CX ? 'on' : ''}" data-kmsay="${esc(ex(w).km)}" style="--v:${v / CX * 100}%"><b class="km">${w}</b><small>${esc(N.rune[w])}</small><i><u></u></i></button>`; }).join('')}</div>`).join('')}<p class="small center muted">Touche une rune pour l'entendre dans une phrase.</p>`;
}

/* ---------- Couture : habiller le client ---------- */
const manSVG = s => { const hx = v => CR().cols[v]?.[1] || '#888', h = [.62, .82, 1.02, 1.3][s.t] || .82; return `<svg class="man" viewBox="0 0 150 300"><ellipse cx="75" cy="290" rx="46" ry="8" fill="#0007"/><path d="M54 262h16v18H48zM80 262h16l6 18H80z" fill="#5a3a22"/><path d="M52 172h20v92H52zM78 172h20v92H78z" fill="#d9a878"/><path d="${s.k === 'jupe' ? 'M48 160h54l12 92H36z' : s.k === 'long' ? 'M46 160h58l-2 100H79l-4-72-4 72H48z' : 'M46 160h58v52H78l-3-22-3 22H46z'}" fill="${s.k === 'jupe' ? '#7a3a5a' : '#2a2d38'}"/><path d="M26 96 44 84l8 14-6 62-18-2z M124 96 106 84l-8 14 6 62 18-2z" fill="#d9a878"/><path d="M50 78h50l28 26-14 26-10-8v48H46v-48l-10 8-14-26z" fill="${hx(s.a)}" stroke="#0004"/><path d="M62 78q13 16 26 0" fill="#d9a878"/><rect x="67" y="62" width="16" height="18" fill="#cc9a6a"/>${s.s ? `<path d="M52 74q23 20 46 0l4 10q-27 20-54 0z" fill="${hx(s.s)}" stroke="#0005"/><path d="M90 86l8 34h-14l-2-30z" fill="${hx(s.s)}" stroke="#0005"/>` : ''}<circle cx="75" cy="46" r="22" fill="#e3b487"/><path d="M66 48h1M83 48h1" stroke="#22150c" stroke-width="5" stroke-linecap="round"/>${s.v === 'oui' ? '<g fill="#1116" stroke="#111" stroke-width="2.4"><circle cx="66" cy="48" r="7"/><circle cx="84" cy="48" r="7"/><path d="M73 48h4"/></g>' : ''}<path d="M68 59q7 5 14 0" fill="none" stroke="#7a4326" stroke-width="2.4"/>${s.m ? `<g transform="translate(75 34) scale(${h})"><path d="M-34 2q34 14 68 0l-14-6Q18-28 0-30-18-28-20-4z" fill="${hx(s.m)}" stroke="#0005"/><path d="M-20-6q20 9 40 0" fill="none" stroke="#0006" stroke-width="4"/></g>` : '<path d="M53 44q2-24 22-24t22 24q-6-12-22-12t-22 12z" fill="#22150c"/>'}</svg>`; };
// Retrouver le client : une tenue sur le mannequin, trois clients qui parlent, un seul dit vrai
function whose(c, o, top, read) {
  const Y = CR().say.filter(x => x.set && x.band <= top && Object.keys(x.set).length === 1 && ['a', 'k', 'm'].includes(Object.keys(x.set)[0])), col = Object.keys(CR().cols), x = pick(Y.filter(y => y.band >= top - 1)), s = { a: pick(col), k: pick(['court', 'long', 'jupe']), m: pick(col), s: '', v: 'non', t: 2, ...x.set };
  const bad = shuffle(Y.filter(y => { const [a, v] = Object.entries(y.set)[0]; return s[a] !== v; })), L = shuffle([x, bad[0], bad.find(y => Object.keys(y.set)[0] !== Object.keys(bad[0].set)[0]) || bad[1]]), who = shuffle(CR().clients).slice(0, 3); let err = 0, busy = false;
  return new Promise(done => {
    frame(X('cout'), 'À qui est cette tenue ?', `<p class="crask"><span>Trois clients la réclament. Un seul l'a vraiment commandée.</span></p><div class="crwho">${manSVG(s)}<div>${L.map((y, i) => `<div class="crclaim"><button class="sp" data-o="${i}" aria-label="Écouter">${bare(who[i].ic, who[i].col, 30)}${bare('speaker', '#e8dcc0', 18)}</button><button class="ch" data-c="${i}">${read ? `<span class="km">${y.km}</span>` : `<span>C'est ${esc(who[i].fr)}</span>`}</button></div>`).join('')}</div></div><p class="crmsg"><span>${read ? 'Lis ce que chacun a écrit, puis choisis.' : 'Écoute chacun, puis touche son nom.'}</span></p>${read ? '' : '<div class="crtiles"><button class="btn ghost" data-tx>Lire les textes</button></div>'}`, () => done(null));
    $$('[data-o]').forEach(b => b.onclick = () => say(L[b.dataset.o].km)); if ($('[data-tx]')) $('[data-tx]').onclick = e => { err += .4; e.currentTarget.remove(); $$('[data-c]').forEach((b, i) => { b.innerHTML = `<span class="km">${L[i].km}</span>`; }); };
    $$('[data-c]').forEach(b => b.onclick = async () => { if (busy) return; const y = L[b.dataset.c]; if (y !== x) { err++; b.disabled = true; sfx('ko'); shake('.crwho'); return msg(`Cette tenue ne lui va pas : « ${esc(y.fr)} »`, 'ko'); } busy = true; b.classList.add('on'); sfx('ok'); say(y.km); msg(esc(y.fr), 'ok'); await voiceEnd(1800); if ($('.crwho')) done(err); });
    if (!read) setTimeout(() => $('.crwho') && say(...L.map(y => y.km)), 500); window.__azkCraft = () => ({ id: 'cout', who: L.indexOf(x) });
  });
}
async function cout(c, o) {
  const st = stOf(c, o), top = Math.min(o.cap || 2, o.band + (st >= 2 ? 1 : 0)), read = !o.trial && st < 2 && top > 1 && (c.craft?.n || 0) % 2 === 1; let e = 0;
  if (st >= 1 && !['shirt', 'legend'].includes(o.r?.kind)) { e = await whose(c, o, top, read); if (e == null) return null; }
  const g = await dress(c, { ...o, band: top, lv: o.trial ? 0 : st }, read, e); return g;
}
function dress(c, o, read, err) {
  const C = CR().cols, Y = CR().say, F = { a: 'Chemise', k: 'Bas', m: 'Chapeau', s: 'Krama', v: 'Lunettes' };
  const weather = o.band >= 3 ? pick(['pluie', 'soleil']) : null, nA = o.long ? 2 : Math.min(2, (o.band > 1 ? 1 : 0) + (o.lv || 0)), slots = ['a', 'k', 'm', ...shuffle(['s', 'v']).slice(0, nA)], uniq = [...new Set(slots)], ord = [];
  // une consigne par vêtement : la bande la plus haute disponible, sinon une phrase simple
  uniq.forEach(sl => { const one = x => (x.set && sl in x.set) || (weather && x.met && sl in x.met.pluie), hi = Y.filter(x => one(x) && x.band === o.band), lo = Y.filter(x => one(x) && x.band <= ('sv'.includes(sl) ? Math.max(2, o.band) : o.band)); ord.push(pick(hi.length && Math.random() < .75 ? hi : lo)); });
  const want = {}; ord.forEach(x => Object.assign(want, x.set || x.met[weather])); uniq.forEach(s => { if (!(s in want)) want[s] = s === 'v' ? 'non' : ''; });
  const col0 = Object.keys(C), s = { a: pick(col0.filter(x => x !== want.a)), k: want.k === 'long' ? 'court' : 'long', m: pick(col0.filter(x => x !== want.m)), s: uniq.includes('s') && want.s === '' ? 'rouge' : '', v: uniq.includes('v') && want.v === 'non' ? 'oui' : 'non', t: 2 };
  const twOk = Y.filter(x => x.tw && x.band <= o.band && Object.entries(x.tw).every(([a, v]) => a === 't' || (uniq.includes(a) && want[a] !== v)) && Object.entries(x.req || {}).every(([a, v]) => want[a] === v) && !(x.tw.t && !want.m)), tws = shuffle(twOk).slice(0, o.long || o.lv >= 2 ? 2 : 1);
  const P = o.trial ? CR().clients[0] : least(CR().clients, x => c.craft.cl?.[x.id] || 0); let phase = 0, seen = read, T = null;
  return new Promise(done => {
    frame(X('cout'), o.title || 'L\'atelier', `<button class="crmac crcli">${bare(P.ic, P.col, 34)}<span class="cm"></span>${bare('speaker', '#e8dcc0', 18)}</button><p class="crask"></p><div class="crsay"></div><div class="crshop"><div id="man"></div><div id="ctl"></div></div><p class="crmsg"></p><div class="crtiles">${hardOf(c) && !o.trial ? '' : '<button class="btn ghost" data-tx></button>'}<button class="btn" data-ok>Présenter</button></div>`, () => done(null));
    const cur = () => phase ? [T] : ord, sw = (k, L) => `<fieldset><legend>${F[k] || 'Taille du chapeau'}</legend><div class="crcho">${L.map(([v, l, cc]) => `<button data-k="${k}" data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}" ${cc ? `style="background:${cc}" aria-label="${l}"` : ''}>${cc ? '' : l}</button>`).join('')}</div></fieldset>`, cols = none => [...(none ? [['', '✕']] : []), ...Object.entries(C).map(([a, b]) => [a, a, b[1]])];
    let fr = false; const cap = o.lv >= 2 && !read ? 2 : 0; let left = {};   // à deux étoiles : deux réécoutes par consigne
    const more = i => left[i] ?? cap;
    const draw = () => {
      $('.crask').innerHTML = `<span>${phase ? 'Il a changé d\'avis.' : read ? 'Lis le mot du client, puis habille le mannequin.' : 'Écoute le client, puis habille le mannequin.'}${weather ? `<br>${weather === 'pluie' ? '🌧️ Dehors, il pleut.' : '☀️ Dehors, il fait chaud.'}` : ''}</span>`;
      $('.crsay').classList.toggle('two', !seen && cur().length > 3);
      $('.crsay').innerHTML = cur().map((t, i) => `<button data-o="${i}">${bare('speaker', '#221910', 20)}<span>${seen ? `<span class="km">${t.km}</span>${fr ? `<small>${esc(t.fr)}</small>` : ''}` : cap && !more(i) ? 'Plus de réécoute' : `Écouter${phase ? '' : ' ' + (i + 1)}${cap ? ` <i class="crdots">${'<b class="ok"></b>'.repeat(more(i))}</i>` : ''}`}</span></button>`).join('');
      $('#man').innerHTML = manSVG(s); if ($('.crcli')) $('.crcli .cm').innerHTML = `<b class="km">${P.km}</b><small>${seen ? `<span class="km">${P.say}</span>${fr ? `<br>${esc(P.sfr)}` : ''}` : esc(P.fr)}</small>`; $('#ctl').innerHTML = sw('a', cols()) + sw('k', [['court', 'Court'], ['long', 'Long'], ['jupe', 'Jupe']]) + sw('m', cols(o.band > 1)) + (phase && T.tw.t ? sw('t', [[1, 'S'], [2, 'M'], [3, 'L']]) : '') + (uniq.includes('s') ? sw('s', cols(true)) : '') + (uniq.includes('v') ? sw('v', [['oui', 'Avec'], ['non', 'Sans']]) : '');
      if ($('[data-tx]')) $('[data-tx]').textContent = seen ? (fr ? 'Cacher la traduction' : 'Traduire') : 'Lire le texte';
      $$('.cro [data-o]').forEach(b => { const i = +b.dataset.o; b.disabled = !!cap && !seen && !more(i); b.onclick = () => { if (cap && !seen) { if (!more(i)) return; left[i] = more(i) - 1; } say(cur()[i].km); if (cap && !seen) draw(); }; }); $$('.cro [data-k]').forEach(b => b.onclick = () => { s[b.dataset.k] = b.dataset.k === 't' ? +b.dataset.v : b.dataset.v; sfx('tap'); draw(); });
    };
    if ($('[data-tx]')) $('[data-tx]').onclick = () => { if (!seen) { seen = true; err += cap ? .6 : .4; } else { if (!fr) err += .7; fr = !fr; } draw(); };
    $('[data-ok]').onclick = async () => {
      const goal = { ...want }; const bad = uniq.filter(k => s[k] !== goal[k]).map(k => F[k].toLowerCase()); const t0 = phase && T.tw.t ? T.t0 : null;
      if (t0 && (T.tw.t === 'moins' ? s.t >= t0 : s.t <= t0)) bad.push('la taille du chapeau');
      if (bad.length) { err++; sfx('ko'); return msg(`Le client fronce les sourcils : ${bad.join(', ')}.`, 'ko'); }
      while (phase < tws.length && tws[phase].tw.t && !s.m) phase++;   // plus de chapeau, plus de taille
      if (phase < tws.length) { T = tws[phase++]; Object.entries(T.tw).forEach(([a, v]) => { if (a !== 't') want[a] = v; }); if (T.tw.t) { s.t = T.tw.t === 'moins' ? 3 : 1; T = { ...T, t0: s.t }; } seen = read; fr = false; left = {}; sfx('ok'); draw(); msg('Il se regarde dans le miroir… et reprend la parole.', 'ok'); await wait(600); if ($('.crshop') && !read) say(T.km); return; }
      done({ q: qOf(err), who: o.trial ? null : P.id, line: pick(['Le client paie double et parle de toi au marché.', 'Il sort en marchant plus droit.', 'Il en commande une autre pour son cousin.']) });
    };
    $('.crcli').onclick = () => say(P.say); draw(); msg(read ? 'Un mot griffonné, cette fois. Pas de voix avant de l\'avoir lu.' : 'Touche une bulle pour la réentendre.'); if (!read) setTimeout(() => $('.crshop') && !phase && say(P.say, ...ord.map(x => x.km)), 500);
    window.__azkCraft = () => ({ id: 'cout', want, uniq, t: phase && T?.tw.t, s, cap, phase, read });
  });
}

/* ---------- Ingénierie : douze machines, un manuel, un chrono ---------- */
const NUM = ['', 'មួយ', 'ពីរ', 'បី', 'បួន', 'ប្រាំ', 'ប្រាំមួយ', 'ប្រាំពីរ', 'ប្រាំបី', 'ប្រាំបួន', 'ដប់', 'ដប់មួយ', 'ដប់ពីរ'];
const HUE = { 'ក្រហម': ['rouge', '#e04436'], 'ខៀវ': ['bleu', '#3f7bea'], 'លឿង': ['jaune', '#f1cc3b'], 'បៃតង': ['vert', '#4bb35c'] };
const rnd = n => Math.random() * n | 0, least = (L, n) => shuffle(L).sort((a, b) => n(a) - n(b))[0];
// Chaque commande : ses lignes de manuel [khmer, français], son dessin et son réglage. ctx : { band, S, ok, miss, over, first }
const MODS = {
  w(X) { // fils : couper le bon, selon la lampe, le numéro de série ou une négation
    const K = HUE, cs = shuffle(Object.keys(K)), [w, x1, x2] = cs, lamp = pick(['ក្រហម', 'បៃតង']), other = lamp === 'ក្រហម' ? 'បៃតង' : 'ក្រហម', L = k => k === 'ក្រហម' ? 'rouge' : 'verte', f = k => `le fil ${K[k][0]}`;
    const serial = rnd(2) ? 6 + rnd(4) : 1 + rnd(4), big = serial > 5, rule = pick(X.band < 2 ? ['simple', 'lamp'] : X.band < 3 ? ['lamp', 'lamp', 'not'] : ['serial', 'neg', 'lamp', 'both']);
    const man = shuffle({
      simple: [[`កាត់ខ្សែ${w}។`, `Coupe ${f(w)}.`], [`កុំប៉ះខ្សែ${x1}។`, `Ne touche pas ${f(x1)}.`]],
      lamp: [[`បើភ្លើង${lamp} កុំកាត់ខ្សែ${x1} កាត់ខ្សែ${w}។`, `Si la lumière est ${L(lamp)}, ne coupe pas ${f(x1)}, coupe ${f(w)}.`], [`បើភ្លើង${other} កាត់ខ្សែ${x2}។`, `Si la lumière est ${L(other)}, coupe ${f(x2)}.`]],
      not: [[`កុំកាត់ខ្សែ${x1} ឬខ្សែ${x2}។`, `Ne coupe ni ${f(x1)}, ni ${f(x2)}.`], [`ខ្សែ${cs[3]}ក៏មិនបានដែរ។`, `${f(cs[3])[0].toUpperCase() + f(cs[3]).slice(1)} non plus.`]],
      serial: [[`បើលេខម៉ាស៊ីនធំជាងប្រាំ កាត់ខ្សែ${big ? w : x1}។`, `Si le numéro de la machine est plus grand que cinq, coupe ${f(big ? w : x1)}.`], [`បើលេខម៉ាស៊ីនតូចជាងប្រាំ កាត់ខ្សែ${big ? x1 : w}។`, `Si le numéro de la machine est plus petit que cinq, coupe ${f(big ? x1 : w)}.`]],
      neg: [[`បើភ្លើងមិនមែនពណ៌${other}ទេ កាត់ខ្សែ${w}។`, `Si la lumière n'est pas ${L(other)}, coupe ${f(w)}.`], [`បើភ្លើងពណ៌${other} កាត់ខ្សែ${x1}។`, `Si la lumière est ${L(other)}, coupe ${f(x1)}.`]],
      both: [[`បើភ្លើង${lamp} ហើយលេខម៉ាស៊ីន${big ? 'ធំ' : 'តូច'}ជាងប្រាំ កាត់ខ្សែ${w}។`, `Si la lumière est ${L(lamp)} et que le numéro est plus ${big ? 'grand' : 'petit'} que cinq, coupe ${f(w)}.`], [`បើមិនអញ្ចឹងទេ កាត់ខ្សែ${x2}។`, `Sinon, coupe ${f(x2)}.`]]
    }[rule]);
    if (rule === 'not' || rule === 'both') man.sort((a, b) => /^បើមិនអញ្ចឹង|^ខ្សែ/.test(a[0]) - /^បើមិនអញ្ចឹង|^ខ្សែ/.test(b[0]));
    return { man, cls: 'w', act: 'កាត់ខ្សែ', html: `<span class="sigs"><span class="lamp" style="--w:${K[lamp][1]}"></span><span class="serial">N° ${serial}</span></span>${shuffle(cs).map(k => `<button class="wire" style="--w:${K[k][1]}" data-c="${k}" aria-label="Fil ${K[k][0]}"></button>`).join('')}`, sol: w,
      on: (el, ok, miss) => $$('.wire', el).forEach(b => b.onclick = () => { if (b.dataset.c === w) { if (ok('Clac. Le bon fil !')) b.classList.add('cut'); } else miss('Mauvais fil !'); }) };
  },
  d(X) { // cadran
    const n = 2 + rnd(8), after = X.band > 2 && n > 2 && rnd(2); let v = 1;
    return { man: [after ? [`បង្វិលទៅលេខដែលនៅក្រោយលេខ${NUM[n - 1]}។`, `Tourne jusqu'au numéro qui vient après ${n - 1}.`] : [`បង្វិលទៅលេខ${NUM[n]}។`, `Tourne jusqu'au numéro ${n}.`]], act: 'បង្វិលលេខ', sol: n, html: `<span>Numéro</span><span class="dial"><button data-d="-1" aria-label="Moins">−</button><b>1</b><button data-d="1" aria-label="Plus">+</button></span><button class="btn ghost small" data-v>Valider</button>`,
      on: (el, ok, miss) => { $$('[data-d]', el).forEach(b => b.onclick = () => { v = (v + +b.dataset.d + 10) % 10; $('.dial b', el).textContent = v; sfx('tap'); }); $('[data-v]', el).onclick = () => v === n ? ok('Le cadran se verrouille.') : miss('Mauvais numéro.'); } };
  },
  p() { // bouton à presser n fois
    const n = 2 + rnd(3); let v = 0, pt;
    return { man: [[`ចុចប៊ូតុង${NUM[n]}ដង។`, `Appuie ${n} fois sur le bouton.`]], act: 'ចុចប៊ូតុង', sol: n, html: '<button class="push" data-push>0</button>',
      on: (el, ok, miss, dead) => { const b = $('[data-push]', el); b.onclick = () => { if (dead()) return; b.textContent = ++v; sfx('tap'); clearTimeout(pt); pt = setTimeout(() => { if (dead() || !b.isConnected) return; if (v === n) { if (ok('Le bouton s\'enclenche.')) return; } else miss('Mauvais nombre d\'appuis.'); v = 0; b.textContent = 0; }, 1300); }; } };
  },
  h() { // horloge
    const h = 1 + rnd(12), half = rnd(2); let t = 0;
    return { man: [[`ដាក់នាឡិកាម៉ោង${NUM[h]}${half ? 'កន្លះ' : ''}។`, `Mets l'horloge à ${h} h${half ? ' 30' : ''}.`]], act: 'ដាក់នាឡិកា', cls: 'w2', sol: h * 2 % 24 + half, html: `<span class="dial"><button data-h="-1" aria-label="Moins">−</button><b class="cl">12:00</b><button data-h="1" aria-label="Plus">+</button></span><button class="btn ghost small" data-v>Régler</button>`,
      on: (el, ok, miss) => { $$('[data-h]', el).forEach(b => b.onclick = () => { t = (t + +b.dataset.h + 24) % 24; $('.cl', el).textContent = `${t >> 1 || 12}:${t % 2 ? '30' : '00'}`; sfx('tap'); }); $('[data-v]', el).onclick = () => t === (h % 12) * 2 + half ? ok('L\'horloge repart.') : miss('Mauvaise heure.'); } };
  },
  l() { // poignée
    const D4 = [['ឡើងលើ', 'vers le haut', '↑'], ['ចុះក្រោម', 'vers le bas', '↓'], ['ទៅឆ្វេង', 'vers la gauche', '←'], ['ទៅស្ដាំ', 'vers la droite', '→']], g = pick(D4);
    return { man: [[`ទាញដៃចាប់${g[0]}។`, `Tire la poignée ${g[1]}.`]], act: 'ទាញដៃចាប់', sol: g[2], html: `<span>Poignée</span><span class="lev">${D4.map(x => `<button data-l="${x[2]}" aria-label="${x[1]}">${x[2]}</button>`).join('')}</span>`, on: (el, ok, miss) => $$('[data-l]', el).forEach(b => b.onclick = () => b.dataset.l === g[2] ? ok('La poignée cède.') : miss('Mauvais côté.')) };
  },
  s(X) { // séquence de couleurs
    const q = shuffle(Object.keys(HUE)).slice(0, 3), N = q.map(k => HUE[k][0]); let i = 0;
    return { man: X.band > 2 ? [[`ចុងក្រោយ ចុចពណ៌${q[2]}។ មុនគេ ចុចពណ៌${q[0]}។`, `En dernier, appuie sur le ${N[2]}. En premier, sur le ${N[0]}.`]] : [[`ចុចពណ៌${q[0]}មុន បន្ទាប់មកពណ៌${q[1]} ចុងក្រោយពណ៌${q[2]}។`, `Appuie d'abord sur le ${N[0]}, ensuite sur le ${N[1]}, enfin sur le ${N[2]}.`]], act: 'ចុចពណ៌', sol: q, html: `<span>Touches</span><span class="seq">${shuffle([...q]).map(k => `<button data-s="${k}" style="--w:${HUE[k][1]}" aria-label="${HUE[k][0]}"></button>`).join('')}</span>`,
      on: (el, ok, miss) => $$('[data-s]', el).forEach(b => b.onclick = () => { if (b.classList.contains('dn')) return; if (b.dataset.s !== q[i]) { i = 0; $$('[data-s]', el).forEach(x => x.classList.remove('dn')); return miss('Pas dans cet ordre.'); } if (i === 2 && !ok('La mélodie est juste.')) return; b.classList.add('dn'); sfx('tap'); i++; }) };
  },
  b(X) { // boulons à compter
    const n = 2 + rnd(5), rng = X.band > 2 && n > 2; let v = 0;
    return { man: [rng ? [`ដាក់ប៊ូឡុងច្រើនជាង${NUM[n - 1]} ប៉ុន្តែតិចជាង${NUM[n + 1]}។`, `Mets plus de ${n - 1} boulons, mais moins de ${n + 1}.`] : [`ដាក់ប៊ូឡុង${NUM[n]}គ្រាប់។`, `Mets ${n} boulons.`]], act: 'ដាក់ប៊ូឡុង', sol: n, html: `<span>Boulons</span><span class="nuts"><b>0</b></span><span class="dial"><button data-n="-1" aria-label="Enlever">−</button><button data-n="1" aria-label="Ajouter">+</button></span><button class="btn ghost small" data-v>Serrer</button>`,
      on: (el, ok, miss) => { $$('[data-n]', el).forEach(b => b.onclick = () => { v = Math.max(0, Math.min(9, v + +b.dataset.n)); $('.nuts b', el).textContent = v; sfx('tap'); }); $('[data-v]', el).onclick = () => v === n ? ok('Tout est bien serré.') : miss('Mauvais compte.'); } };
  }
};
function inge(c, o) {
  const st = stOf(c, o), hard = !o.trial && hardOf(c), band = Math.min(o.cap || 2, o.band + (st >= 2 ? 1 : 0)), M = o.trial ? CR().mach.find(x => x.id === 'frigo') : least(CR().mach, x => c.craft.cl?.[x.id] || 0);
  const nk = o.trial ? 3 : ingeN(st, band, o.long), ks = [...M.mods, ...shuffle(Object.keys(MODS).filter(k => !M.mods.includes(k)))].slice(0, nk), ctx = { band }, P = ks.map(k => ({ k, ...MODS[k](ctx) }));
  const lead = band > 2 || (st >= 2 && o.cap > 2) ? pick(P.filter(p => p.k !== 'w')) : null, xk = st >= 2 ? pick(Object.keys(MODS).filter(k => k !== 'w' && !ks.includes(k))) : null, man = [...shuffle(P).flatMap(p => p.man)]; if (xk) man.splice(rnd(man.length + 1), 0, MODS[xk](ctx).man[0]);   // une ligne en trop, pour une pièce que la machine n'a pas
  if (lead) man.unshift([`មុនកាត់ខ្សែ ត្រូវ${lead.act}សិន។`, `Avant de couper le fil, il faut d'abord ${{ d: 'régler le numéro', p: 'appuyer sur le bouton', h: 'régler l\'horloge', l: 'tirer la poignée', s: 'appuyer sur les couleurs', b: 'mettre les boulons' }[lead.k]}.`]);
  const total = (o.trial ? 80 : (45 + P.length * 12 - band * 3) * [1, .9, .8][st]) + (c.craft?.brow ? 10 : 0), S = {}; let t = total, err = 0, tr = false, over = false;
  return new Promise(done => {
    frame(X('inge'), o.title || 'La machine', `<div class="crmac">${bare(M.ic, '#ffc46a', 30)}<span class="cm"><b class="km">${M.km}</b><small>${esc(M.fr[0].toUpperCase() + M.fr.slice(1))} fait des siennes.</small></span></div><div class="crtime"><i></i></div><div class="bomb">${P.map(p => `<div class="${p.cls || ''}" data-m="${p.k}">${p.html}</div>`).join('')}</div><div class="manual"></div><p class="crmsg"><span>Lis le manuel, regarde la machine, et agis.${xk ? ' Une ligne parle d\'une pièce que tu n\'as pas.' : ''}</span></p>${hard ? '' : '<div class="crtiles"><button class="btn ghost" data-tr>Traduire le manuel</button></div>'}`, () => { clearInterval(id); done(null); });
    const draw = () => $('.manual').innerHTML = man.map(([a, b]) => `<p class="km">${a}${tr ? `<small>${b}</small>` : trl(c, a)}</p>`).join(''); draw();
    const id = setInterval(() => { if (document.hidden) return; t -= .1; const b = $('.crtime i'); if (!b) return clearInterval(id); b.style.transform = `scaleX(${Math.max(0, t / total)})`; if (t <= 0 && !over) { over = true; clearInterval(id); sfx('bash'); done({ boom: true, q: 0, who: M.id, line: 'Plus de sourcils, mais trois vis roussies dans ta poche. Elles serviront.' }); } }, 100); stop = () => clearInterval(id);
    P.forEach(p => {
      const el = $(`[data-m="${p.k}"]`), dead = () => S[p.k] || over, miss = m => { if (dead()) return; err++; t -= 12; sfx('ko'); shake('.bomb'); msg(m + ' Le chrono saute de 12 secondes.', 'ko'); };
      const ok = m => { if (dead()) return false; if (p.k === 'w' && lead && !S[lead.k]) { miss('Pas encore ! Relis la première ligne.'); return false; } S[p.k] = 1; el.classList.add('done'); $$('button', el).forEach(b => b.tabIndex = -1); sfx('ok'); msg(m, 'ok'); if (P.every(x => S[x.k])) { over = true; clearInterval(id); setTimeout(() => $('.bomb') && done({ q: qOf(err), who: o.trial ? null : M.id, line: `<b class="km">${M.km}</b> ronronne. Tes mains aussi, un peu.` }), 900); } return true; };
      p.on(el, ok, miss, dead); el.addEventListener('click', e => { if (dead()) e.stopImmediatePropagation(); }, true);
    });
    if ($('[data-tr]')) $('[data-tr]').onclick = () => { if (!tr) err += .7; tr = !tr; draw(); };
    window.__azkCraft = () => ({ id: 'inge', P: P.map(p => ({ k: p.k, sol: p.sol, done: !!S[p.k] })), lead: lead?.k, xk, total, lines: man.length });
  });
}
