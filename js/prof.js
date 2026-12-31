// Azeroth Khmer — métiers secondaires : Secourisme, Pêche (ponton de Nat Pagle), Cuisine (fourneau)
import { $, $$, esc, shuffle, toast, modal, optBtns, sfx, speak, voiceEnd, speakSeq, stopSeq, hasAudio, translit, keepScroll, prefetchAudio, segHTML, headCard, ringHTML, skillHTML } from './core.js';
import { tip } from './tip.js';
import { dishFx, dishEff, fineN, fineLonger, giveMats, herV, herHas, CLOTH, rareChance, regionLoot, lootSeen, lootWhere, rodOf, reelOf, bName, atStable, XPK, xpf, wordUnits, modeOf, costume, craftMats, featOpen, D, me, saveLocal, profOf, profOpen, skillUp, tierOf, dishById, activeDish, dishLen, leg, herSync, unitDone, addXP, bLevel, levelOf } from './game.js';
import { icon } from './icons.js';
import { openReward, rewardSoon, G as LG } from './loot.js';
import { fishSVG } from './fishart.js';
import { pond as scene } from './pond.js';
import { kitchen } from './kitchen.js';
import { portrait } from './portraits.js';
import { dishSVG, ingSVG, actSVG, bandSVG, bandCol, hasIng, hasDish } from './foodart.js';

let UI = {};   // fourni par main.js : hudHTML, tabsHTML, hub, review, wireTabs
export const setProfUI = o => { UI = o; };
const P = () => D.prof;
const ico = (n, color, size = 40) => icon(n, { size, color, bg: '#1c1712' });
const bare = (n, color, size = 22) => icon(n, { frame: false, size, color });
// Dessins : un plat, un ingrédient, un bandage (repli sur l'ancienne icône)
export const dimg = (d, w, cls = '') => hasDish(d.id) ? `<span class="dimg ${cls}" style="width:${w}px">${dishSVG(d.id)}</span>` : bare(d.icon, '#ffb03a', Math.round(w * .6));
const iimg = (k, w, cls = '') => `<span class="dimg ${cls}" style="width:${w}px">${ingSVG(k)}</span>`;
export const bimg = (id, w, cls = '') => `<span class="dimg ${cls}" style="width:${w}px">${bandSVG(id)}</span>`;
// Version brillante : dégradé irisé animé, halo de rayons et étincelles
const dayKey = () => new Date().toDateString();
const sunday = () => new Date().getDay() === 0;
const fac = c => c.faction === 'H' ? 'H' : 'A';
const bar = (v, max, color) => `<div class="bar pbar"><i style="width:${Math.min(100, v / max * 100)}%;background:${color}"></i></div>`;
const tierNext = sk => P().tiers.find(([lv]) => sk < lv);
// Partie A2 ouverte : les formations d'Artisan (Pêche, Cuisine, Secourisme) mènent de 150 à 300
const actTwo = c => !!(c.a2?.mode || c.ng?.duel);
// Prochain palier, borné au maximum du moment
const topOf = (c, k) => { const p = profOf(c)[k]; return p.sk >= P().cap && !p.artisan ? P().cap : tierNext(p.sk)?.[0] || P().capArt; };
const page = (c, html) => { const cb = html.includes('panel stove') ? '' : UI.crateBar?.(c) || ''; $('#app').innerHTML = UI.hudHTML(c) + cb + html + UI.tabsHTML(); UI.wireTabs(); if (cb) $('[data-crback]').onclick = () => UI.crateBack(c); scrollTo(0, 0); };
const backBtn = '<button class="btn ghost small" data-pback>← Métiers</button>';
// Redessine la page sans remonter en haut
const keepY = keepScroll;
// Bulle posée sur le bouton touché (vente, repas, bandage)
const popAt = (el, html, cls = '') => tip(html, { at: el, kind: { coin: 'coin', eat: 'ok' }[cls] || 'gain', ms: 2400 });
// Résultat d'une recette ou d'une commande : un encadré en bas du fourneau, à la place d'une fenêtre (repli : fenêtre)
function stoveResult(html, buttons) {
  const st = $('.panel.stove');
  if (!st) return modal(html, buttons);
  return new Promise(res => {
    $('.stove .stoveres')?.remove();
    st.insertAdjacentHTML('beforeend', `<div class="stoveres">${html}<div class="row wrap" style="margin-top:12px;justify-content:flex-end;gap:8px">${buttons.map((b, i) => `<button class="btn ${b.cls === 'primary' ? '' : 'ghost'}" data-sri="${i}">${esc(b.t)}</button>`).join('')}</div></div>`);
    const box = $('.stove .stoveres'); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    st.classList.add('served'); box.querySelectorAll('[data-sri]').forEach(b => b.onclick = () => res(+b.dataset.sri));
  });
}
const wireBack = () => $('[data-pback]')?.addEventListener('click', () => UI.hub());

/* ---------- Ce qui attend dans l'onglet : une ligne par métier, comptée par la pastille ---------- */
export function profAttente(c) {
  if (!profOpen(c)) return []; const L = [], k = c.known || {}, n = k.fish ? castsLeft(c) : 0, d = k.cook ? cookable(c).filter(x => useful(c, x)) : [], s = x => x > 1 ? 's' : '';
  if (k.craft && !c.craft) L.push({ ic: 'j_tent', col: '#ffb35a', t: 'Ton métier principal à choisir', s: 'À la Foire de Sombrelune, essaie les cinq et garde le tien.', b: 'La Foire', go: () => UI.fairView(me()) });
  else if (UI.craftBadge?.(c)) { const K = D.crafts?.crafts[c.craft.id]; L.push({ ic: K.ic, col: K.b, t: `${K.nm} : une commande à fabriquer`, s: `${UI.craftCardLine(c)}. Tu as des matériaux.`, b: 'L\'atelier', go: () => UI.craftView(me(), 'rec') }); }
  if (n > 0) L.push({ ic: P().profs.fishing.icon, col: P().profs.fishing.color, t: `Pêche : ${n} lancer${s(n)} ce matin`, s: 'Ils reviennent chaque jour, et ne s\'ajoutent pas.', b: 'Le ponton', go: () => fishingView(me()) });
  if (d.length) L.push({ ic: P().profs.cooking.icon, col: P().profs.cooking.color, t: `Cuisine : ${d.length} plat${s(d.length)} à faire progresser`, s: `Une étoile ou un point à gagner : ${d.slice(0, 3).map(x => x.name).join(', ')}${d.length > 3 ? '…' : '.'}`, b: 'Cuisiner', go: () => { KV = { tab: 'home', carnet: null }; cookingView(me()); } });
  return L;
}

/* ---------- Accueil de l'onglet ---------- */
let profTab = 'prof';
export function profView(c) {
  UI.effortForget?.();
  const pr = profOf(c), ad = activeDish(c), d = ad && dishById(ad.id), nErr = Object.keys(c.errors || {}).length, m = aidMission(c), cast = castsLeft(c), eL = eveLeft(c), nCook = cookable(c).filter(x => useful(c, x)).length, orders = innOrders(c).list.filter(o => !o.done).length;
  const st = stock(c), nSt = st.reduce((a, g) => a + g.L.length, 0);
  const LK = { fishing: 'fish', cooking: 'cook' }, card = (k, line, todo) => { const x = P().profs[k]; if (LK[k] && !featOpen(c, LK[k])) { const p = D.path.find(y => y.id === LK[k]); return `<div class="pcard2 shut">${ringHTML(0, bare('lock', '#8d8371', 28), '#5a5044', 72)}<span class="grow"><b class="ctitle">${x.name}</b><span class="small muted">S'ouvre au niveau ${p.lvl}</span></span></div>`; } const sk = pr[k].sk, top = topOf(c, k); return `<button class="pcard2" data-prof="${k}" style="--pc:${x.color}">${ringHTML(sk / top, bare(x.icon, x.color, 34), x.color, 72)}<span class="grow"><b class="ctitle">${x.name}</b><span class="small muted">${tierOf(sk)} · ${sk} / ${top}</span><span class="pline ${todo ? 'todo' : 'muted'}">${line}</span></span><span class="chev">›</span></button>`; };
  const K = c.craft && D.crafts?.crafts[c.craft.id], fair = featOpen(c, 'craft'), main = !D.crafts ? '' : c.craft ? `<button class="pcard2 pmain" data-craftgo style="--pc:${K.b}">${ringHTML(c.craft.sk / (tierNext(c.craft.sk)?.[0] || 300), bare(K.ic, K.b, 34), K.b, 72)}<span class="grow"><b class="ctitle">${K.nm}</b><span class="small muted">Métier principal · ${c.craft.sk} / ${tierNext(c.craft.sk)?.[0] || 300}</span><span class="pline ${UI.craftBadge(c) ? 'todo' : 'muted'}">${esc(UI.craftCardLine(c))}</span></span><span class="chev">›</span></button>` : fair ? `<button class="pcard2 pmain fairb" data-fair style="--pc:#ffb35a"><span class="ftent">${bare('j_tent', '#ffb35a', 44)}</span><span class="grow"><b class="ctitle">Foire de Sombrelune</b><span class="small muted">Essaie cinq métiers, choisis le tien</span></span><span class="chev">›</span></button>` : `<div class="pcard2 shut">${ringHTML(0, bare('lock', '#8d8371', 28), '#5a5044', 72)}<span class="grow"><b class="ctitle">Métier principal</b><span class="small muted">La Foire de Sombrelune arrive au niveau 23</span></span></div>`;
  const body = profTab === 'stock' ? stockHTML(st, c) : `${d ? `<div class="dishon" style="margin:0 0 10px">${dimg(d, 58)}<div><b>${esc(d.name)}</b>${ad.fin ? FIN : ''} <span class="small muted">· encore ${ad.left} séance${ad.left > 1 ? 's' : ''}</span><div class="small">${esc(dishEff(d, ad.fin))}</div></div></div>` : ''}
    ${main}<div class="list">${card('firstaid', m && !m.done ? esc(aidText(m)) : nErr ? `${nErr} erreur${nErr > 1 ? 's' : ''} à soigner` : 'Tout le monde va bien', m && !m.done)}${card('fishing', cast ? `${cast} lancer${cast > 1 ? 's' : ''} ce matin${sunday() ? ' · concours !' : ''}` : eL ? `${eL} lancers du soir` : 'Le ponton dort jusqu\'à demain', cast > 0)}${card('cooking', orders ? `${orders} commande${orders > 1 ? 's' : ''} à l'auberge${nCook ? ` · ${nCook} plat${nCook > 1 ? 's' : ''} à faire progresser` : ''}` : nCook ? `${nCook} plat${nCook > 1 ? 's' : ''} à faire progresser` : cookable(c).length ? 'Rien de nouveau à apprendre avec tes réserves' : 'Il te manque des ingrédients', orders > 0 || nCook > 0)}${UI.effortCard?.(c) || ''}</div>${UI.legCard?.(c) || ''}
`;
  return `${UI.faire(c)}${segHTML('data-ptab', profTab, [['prof', 'Métiers'], ['stock', 'Réserve', nSt]])}${profTab === 'stock' && !pickS ? harvestCard(c) : ''}${body}`;
}
// Réserve : tout ce que les métiers utilisent, rangé par famille ; toucher un objet donne son nom khmer et ce qu'il sert à faire
function stock(c) {
  const p = P(), has = k => (c.bag[k] || 0) > 0, mats = Object.entries(p.mats).map(([k, x]) => ({ k, name: x.name, ic: x.icon, col: x.color, km: x, kind: CLOTH.includes(k) ? 'cloth' : 'mat' })).filter(x => has(x.k));
  return [
    { t: 'Poissons', L: allFish().filter(f => has('fish_' + f.id)).map(f => ({ k: 'fish_' + f.id, name: f.name, ic: f.icon, col: f.color, km: f, kind: 'fish' })) },
    { t: 'Ingrédients', L: mats.filter(x => x.kind === 'mat') }, { t: 'Étoffes', L: mats.filter(x => x.kind === 'cloth') },
    { t: 'Plats prêts', L: p.dishes.filter(d => has('dish_' + d.id)).map(d => ({ k: 'dish_' + d.id, name: d.name, ic: d.icon, col: '#ffb03a', eff: d.eff, kind: 'dish' })) },
    { t: 'Bandages et appâts', L: [...p.bandages.filter(b => has(b.id)).map(b => ({ k: b.id, name: b.name, ic: 'p_firstaid', col: '#ff7a6a', eff: `+${Math.round(bHeal(c, b) * 100)} % des points de vie entre deux boss`, kind: 'band' })), ...(has('bait') ? [{ k: 'bait', name: 'Appât', ic: 'f_lure', col: '#ffd24a', eff: 'plus de chances de sortir un poisson rare', kind: 'bait' }] : [])] }
  ].filter(g => g.L.length).map(g => ({ ...g, L: g.L.map(x => ({ ...x, n: c.bag[x.k] })) }));
}
/* ---------- Vendre ses réserves : poissons, ingrédients, étoffes ---------- */
// Prix d'un ingrédient brut (pc) : toujours sous celui du plat ou du bandage qu'on en tire
const RAWK = [1, 1.5, 2, 3, 5], usesOf = k => P().dishes.filter(d => mainKey(d) === k), bandsOf = k => P().bandages.filter(b => b.mat[0] === k);
const rawLvl = k => k.startsWith('fish_') ? allFish().find(f => 'fish_' + f.id === k)?.lvl || 1 : Math.min(300, ...[...usesOf(k), ...bandsOf(k)].map(x => x.lvl));
export const rawPrice = k => Math.round((3 + rawLvl(k) / 12) * RAWK[k.startsWith('fish_') ? allFish().find(f => 'fish_' + f.id === k)?.rar || 0 : 0]);
const RAW = ['fish', 'mat', 'cloth'];
// plus rien à en tirer : tous ses plats sont maitrisés et gris, tous ses bandages gris, et aucune caisse ne l'attend
const spare = (c, k) => { const sk = profOf(c); return usesOf(k).filter(d => !d.secret && (!d.ng || c.ng)).every(d => known(c, d) && !useful(c, d)) && bandsOf(k).every(b => sk.firstaid.rec.includes(b.id) && fishCol(sk.firstaid.sk, b) === 3 && !UI.effortNeed?.(c, b.id)); };
let pickS = null;   // null, ou les réserves cochées pendant la vente
function sellRaw(c, L) { let n = 0, cu = 0; L.forEach(([k, q]) => { const x = Math.min(q, c.bag[k] || 0); n += x; cu += x * rawPrice(k); c.bag[k] -= x; if (!c.bag[k]) delete c.bag[k]; }); c.copper += cu; saveLocal(); sfx('coin'); return [n, cu]; }
const stockArt = (k, w) => k.startsWith('dish_') ? dimg(dishById(k.slice(5)), w) : k.startsWith('fish_') || hasIng(k) ? iimg(k, w) : P().bandages.some(b => b.id === k) ? bimg(k, w) : '';
/* ---------- Carnet de récolte : où l'on a trouvé chaque composant ---------- */
const HOW = { v: 'souvent', w: 'parfois', r: 'élite et boss' }, compName = k => P().mats[k].name;
const zoneOf = (c, u) => (typeof u.zone === 'string' ? u.zone : u.zone[fac(c)]).replace(/ \(.*/, '');
// les meilleures régions d'abord, les plus récentes en tête ; les autres se déplient
const placeHTML = (c, k, max = 4) => { const { known, left } = lootWhere(c, k), rk = { v: 0, r: 0, w: 1 }, L = [...known].reverse().sort((a, b) => rk[a.how] - rk[b.how]), more = L.length > max + 1; return `<div class="wregs">${L.map(({ u, how }, i) => `<button class="wreg" data-goto="${u.id}" ${more && i >= max ? 'hidden' : ''}><b>${esc(zoneOf(c, u))}</b><small>${esc(u.raid ? u.title : u.code)} · ${u.raid && how === 'r' ? 'chez les boss' : HOW[how]}</small></button>`).join('')}${more ? `<button class="wreg more" data-more><b>+ ${L.length - max}</b><small>autres régions</small></button>` : ''}${left ? `<span class="wreg none"><b>?</b><small>${known.length ? `encore ${left} région${left > 1 ? 's' : ''} à découvrir` : `${left} région${left > 1 ? 's' : ''} à découvrir`}</small></span>` : ''}</div>`; };
const wireGoto = done => { $$('[data-more]').forEach(b => b.onclick = e => { e.stopPropagation(); $$('.wreg', b.parentElement).forEach(x => { x.hidden = false; }); b.remove(); }); $$('[data-goto]').forEach(b => b.onclick = e => { e.stopPropagation(); const id = b.dataset.goto; $$('.modal-bg').forEach(x => x.remove()); done?.(); sfx('tap'); UI.unit(id); }); };
const isRare = k => Object.values(P().butin).some(b => ['A', 'H'].some(f => b[f].r.includes(k))), rareTxt = p => p > .99 ? 'c\'est sûr' : p > .5 ? 'deux chances sur trois' : 'une chance sur trois';
export function whereSheet(c, k) { const m = P().mats[k], p = modal(`<div class="center">${iimg(k, 84)}</div><h2 class="center" style="margin-bottom:2px">${esc(m.name)}</h2><div class="center">${kmName(c, m)}</div><p class="small muted center">${isRare(k) ? `Trouvaille rare, chez les élites et les boss. Prochain combat : <b>${rareTxt(rareChance(c, k))}</b>. Au plus tard, elle tombe au troisième.` : 'En quête et en combat.'} Touche une région pour y aller.</p>${placeHTML(c, k, 8)}`, [{ t: 'Fermer' }]); wireGoto(); return p; }
// Une ligne courte : la première région notée, et combien d'autres
export const whereLine = (c, k) => { const L = [...lootWhere(c, k).known].reverse().sort((a, b) => (a.how === 'w') - (b.how === 'w')).map(x => zoneOf(c, x.u)), U = [...new Set(L)]; return !U.length ? 'région à découvrir' : `${U[0]}${U.length > 1 ? ` et ${U.length - 1} autre${U.length > 2 ? 's' : ''}` : ''}`; };
// Sur la page d'une région : ce qu'on y a déjà trouvé, et ce qui reste à découvrir
export function regionHTML(c, u) {
  if (!profOpen(c)) return ''; const R = regionLoot(c, u), S = lootSeen(c), cook = featOpen(c, 'cook'), L = [...R.t, ...(cook ? [...R.v, ...R.r] : [])]; if (!L.length) return '';
  return `<div class="regl"><span>À récolter ici</span>${L.map(k => S[k]?.includes(u.id) ? `<button data-where="${k}" aria-label="${esc(compName(k))}">${iimg(k, 30)}</button>` : '<i>?</i>').join('')}</div>`;
}
export const wireRegion = c => $$('[data-where]').forEach(b => b.onclick = e => { e.stopPropagation(); whereSheet(c, b.dataset.where); });
const harvestN = c => Object.keys(P().mats).reduce((a, k) => { const w = lootWhere(c, k); return [a[0] + w.known.length, a[1] + w.known.length + w.left]; }, [0, 0]);
function harvestView(c) {
  const cook = featOpen(c, 'cook'), [n, t] = harvestN(c), K = Object.keys(P().mats).filter(k => cook || CLOTH.includes(k));
  page(c, `<button class="btn ghost small" data-hback>← Métiers</button>${headCard(ico('scroll', '#ffd98a', 46), 'Carnet de récolte', `${n} découverte${n > 1 ? 's' : ''} sur ${t}`, { bar: n / t * 100, col: '#ffd98a' })}
    <p class="small muted center">Chaque région a ses composants. Ce que tu y trouves se note ici. Touche une région pour y aller.</p>
    ${K.map(k => { const m = P().mats[k], w = lootWhere(c, k), on = w.known.length || c.bag[k]; return `<div class="panel hvst"><div class="row">${on ? iimg(k, 48) : `<span class="hvq">?</span>`}<span class="grow"><b>${on ? esc(m.name) : 'Composant inconnu'}</b>${on ? `<small class="muted">En réserve : ${c.bag[k] || 0}</small>` : ''}</span>${on ? `<button class="hagear" data-kmsay="${esc(m.km)}" aria-label="Écouter">${bare('speaker', '#ffd24a', 22)}</button>` : ''}</div>${placeHTML(c, k)}</div>`; }).join('')}`);
  $('[data-hback]').onclick = () => UI.hub(); wireGoto();
}
const harvestCard = c => { const [n, t] = harvestN(c); return `<button class="crybar" data-harvest>${bare('scroll', '#ffd98a', 34)}<span class="grow"><span class="small muted">Où trouver quoi</span><b>Carnet de récolte</b></span><em>${n} / ${t}</em></button>`; };
const stockHTML = (st, c) => {
  if (!st.length) return '<div class="panel"><p class="muted center">Rien en réserve : pêche un peu, ou gagne des ingrédients en quête et en combat.</p></div>';
  const raw = st.flatMap(g => g.L).filter(x => RAW.includes(x.kind)), sp = raw.filter(x => spare(c, x.k)), on = pickS && raw.filter(x => pickS.has(x.k)), cell = x => { const r = RAW.includes(x.kind), sel = pickS?.has(x.k); return `<button class="pcell ${pickS ? r ? sel ? 'sel' : '' : 'dim' : ''}" data-stk="${x.k}" aria-label="${esc(x.name)}" ${pickS && !r ? 'disabled' : ''}>${stockArt(x.k, x.k.includes('ish_') ? 58 : 42) || bare(x.ic, x.col, 36)}<em>${x.n}</em>${sel ? '<i class="pck">✓</i>' : ''}</button>`; };
  return `${raw.length ? pickS ? `<div class="sellbar top"><b>Que veux-tu vendre ?</b><div class="row wrap">${sp.length ? `<button class="chip" data-sspare>Ce qui ne sert plus (${sp.length})</button>` : ''}<button class="chip" data-sall>${on.length === raw.length ? 'Rien' : 'Tout'}</button></div><small>« Ce qui ne sert plus » : les ingrédients dont tous les plats sont maitrisés et gris.</small></div>` : `<button class="crybar" data-sellgo>${bare('coins', '#ffd24a', 34)}<span class="grow"><b>Vendre au marchand</b><span class="small muted">${sp.length ? `${sp.length} réserve${sp.length > 1 ? 's' : ''} ne ${sp.length > 1 ? 'servent' : 'sert'} plus à rien` : 'Poissons, ingrédients et étoffes'}</span></span><i class="chev">›</i></button>` : ''}
    ${st.map(g => `<div class="panel"><h3>${g.t}</h3><div class="pgrid">${g.L.map(cell).join('')}</div></div>`).join('')}
    ${pickS ? (([n, cu]) => `<div class="sellbar low"><button class="btn ghost" data-sellno>Annuler</button><button class="btn grow" data-sellok ${n ? '' : 'disabled'}>${n ? `Vendre ${n} objet${n > 1 ? 's' : ''} · ${money(cu)}` : 'Touche ce que tu veux vendre'}</button></div>`)(on.reduce((a, x) => [a[0] + x.n, a[1] + x.n * rawPrice(x.k)], [0, 0])) : ''}`;
};
function stockSheet(c, k) {
  const x = stock(c).flatMap(g => g.L).find(y => y.k === k); if (!x) return;
  const uses = P().dishes.filter(d => mainKey(d) === k && (known(c, d) || learnable(c, d))), bands = P().bandages.filter(b => b.mat[0] === k);
  modal(`<div class="center">${stockArt(x.k, x.k.includes('ish_') ? 150 : 96) || ico(x.ic, x.col, 72)}</div><h2 class="center" style="margin-bottom:2px">${esc(x.name)} <span class="small muted">× ${x.n}</span></h2>${x.km ? `<div class="center">${kmName(c, x.km)}</div>` : ''}${x.eff ? `<p>${esc(x.eff)}</p>` : ''}
    ${uses.length ? `<p class="small"><b>En cuisine :</b> ${uses.map(d => esc(d.name)).join(', ')}</p>` : ''}${bands.length ? `<p class="small"><b>En secourisme :</b> ${bands.map(b => esc(b.name)).join(', ')}</p>` : ''}${['mat', 'cloth'].includes(x.kind) ? `<h3>Où en trouver</h3>${placeHTML(c, x.k)}` : ''}<p class="small muted">${x.kind === 'fish' ? `Se pêche ${waterName(x.km)}.` : { dish: 'Se mange depuis la Cuisine.', band: 'Se fabrique en Secourisme.', bait: 'S\'achète au ponton.' }[x.kind] || ''}</p>`, RAW.includes(x.kind) ? [{ t: `Vendre 1 (${money(rawPrice(k))})`, c: 'ghost' }, ...(x.n > 1 ? [{ t: `Vendre les ${x.n} (${money(x.n * rawPrice(k))})`, c: 'ghost' }] : []), { t: 'Fermer' }] : [{ t: 'Fermer' }]).then(i => { const n = !RAW.includes(x.kind) ? 0 : i === 0 ? 1 : i === 1 && x.n > 1 ? x.n : 0; if (!n) return; const [q, cu] = sellRaw(c, [[k, n]]); keepY(() => UI.hub()); popAt($(`[data-stk="${k}"]`), `<b>${q} × ${esc(x.name)}</b><br>+${money(cu)}`, 'coin'); if (c.bag[k]) stockSheet(c, k); }); wireGoto();
}
export function wireProf(c) {
  UI.wireLegs?.(c); $('[data-craftgo]')?.addEventListener('click', () => UI.craftView(me(), 'rec')); $('[data-fair]')?.addEventListener('click', () => UI.fairView(me())); $('[data-effort]')?.addEventListener('click', () => UI.effortView(me()));
  $$('[data-prof]').forEach(b => b.onclick = () => ({ firstaid: firstAidView, fishing: fishingView, cooking: c => { KV = { tab: 'home', carnet: null }; cookingView(c); } })[b.dataset.prof](me()));
  $$('[data-ptab]').forEach(b => b.onclick = () => { profTab = b.dataset.ptab; pickS = null; UI.hub(); });
  const re = () => keepY(() => UI.hub()), raws = () => stock(c).flatMap(g => g.L).filter(x => RAW.includes(x.kind));
  $$('[data-stk]').forEach(b => b.onclick = () => { if (!pickS) return stockSheet(c, b.dataset.stk); const k = b.dataset.stk; pickS.has(k) ? pickS.delete(k) : pickS.add(k); sfx('tap'); re(); });
  const on = (s, f) => $(s)?.addEventListener('click', f); on('[data-sellgo]', () => { pickS = new Set(); re(); }); on('[data-sellno]', () => { pickS = null; re(); }); on('[data-sspare]', () => { raws().filter(x => spare(c, x.k)).forEach(x => pickS.add(x.k)); sfx('tap'); re(); });
  on('[data-sall]', () => { const L = raws(); pickS = L.every(x => pickS.has(x.k)) ? new Set() : new Set(L.map(x => x.k)); sfx('tap'); re(); });
  on('[data-sellok]', () => { const L = raws().filter(x => pickS.has(x.k)).map(x => [x.k, x.n]), [n, cu] = sellRaw(c, L); pickS = null; re(); popAt($('[data-sellgo]') || $('[data-ptab="stock"]'), `<b>${n} objet${n > 1 ? 's' : ''} vendu${n > 1 ? 's' : ''}</b><br>+${money(cu)}`, 'coin'); }); $('[data-harvest]')?.addEventListener('click', () => harvestView(c));
}
const masterHTML = (k, c) => { const x = P().profs[k], [n, w] = x.master[fac(c)]; return `<div class="master"><b>${esc(n)}</b> <span class="small muted">· ${esc(w)}</span><div class="small"><i>${esc(x.masterLine[fac(c)])}</i></div></div>`; };
// Inspiration : chance de critique de métier. Les outils s'activent dès qu'on les obtient (pas d'équipement à changer).
const INSPI_CAP = 25;
function inspiSrc(c, k) {
  const P_ = profOf(c), lib = bLevel(c, 'library') >= 3;
  const L = { cooking: [['Tablier de cuisinier', 5, !!P_.cooking.apron, 'livre de cuisine : 5 plats'], ['Toque de chef', 10, !!P_.cooking.toque, 'toutes les étoiles du livre'], ["Louche de l'aubergiste", 5, !!P_.cooking.ladle, repHow('ladle')]],
    fishing: [['Canne à pêche solide', 5, !!P_.fishing.rod, 'journal : 4 espèces'], ['Chapeau de Nat Pagle', 5, !!P_.fishing.contest, 'concours du dimanche'],
      ['Grande canne à pêche en fer', 5, !!P_.fishing.rod2, repHow('rod2')], ['Canne à pêche en arcanite', 5, !!P_.fishing.rod3, repHow('rod3')]],
    firstaid: [['Trousse de médecin', 5, P_.firstaid.sk >= 75, 'Secourisme 75']] }[k] || [];
  const nb = (c.bk?.bonus || []).filter(x => x === 'insp').length; if (nb) L.push(['Livres interdits', 3 * nb, true, `${bName(c, 'library')} niv. 4`]);
  return [...L, [`${bName(c, 'library')} niv. 3`, 5, lib, `Bastion : ${bName(c, 'library')} niv. 3`], ...(c.a2?.mode || c.ng?.duel ? [['Archives de Scholomance', 5, bLevel(c, 'library') >= 4, `Bastion : ${bName(c, 'library')} niv. 4`]] : []), ...(herHas(c, 'spark') ? [['Étincelle', herV(c, 'spark'), true, 'arbre d\'Héritage']] : [])];
}
export const inspi = (c, k) => Math.min(INSPI_CAP + (herV(c, 'spark')), inspiSrc(c, k).reduce((a, x) => a + (x[2] ? x[1] : 0), 0));
// Table ouverte (Héritage) : les premiers plats sans faute et les premiers bandages du jour comptent double
function tableTick(c, k) { const V = herV(c, 'table'); if (!V) return false; const d = new Date().toDateString(), t = c.her.tb = c.her.tb?.d === d ? c.her.tb : { d }; if ((t[k] || 0) >= V) return false; t[k] = (t[k] || 0) + 1; return true; }
const inspiRoll = (c, k) => { const ok = Math.random() * 100 < inspi(c, k); if (ok && herHas(c, 'spark')) { c.copper += 500; setTimeout(() => toast('✨ Étincelle : +5 pièces d\'argent'), 900); } return ok; };
// Petite bulle d'aide sur l'Inspiration (en-tête des métiers et au-dessus des mini-jeux)
const INSPI_TIP = {
  cooking: 'Chaque plat réussi a cette chance d\'être inspiré : un 2e plat identique et +1 point de Cuisine.',
  fishing: 'Chaque prise a cette chance d\'être inspirée : un 2e poisson de la même espèce mord à l\'hameçon.',
  firstaid: 'Chaque bandage fabriqué a cette chance d\'être inspiré : tu en obtiens 2 au lieu d\'1.'
};
const inspiChip = (k, c) => `<button class="inspichip" data-inspi="${k}">✨ Inspiration ${inspi(c, k)} %</button>`;
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-inspi]'); if (!b) return; const k = b.dataset.inspi;
  tip(`<b>✨ Inspiration : ${inspi(me(), k)} %</b><p>${esc(INSPI_TIP[k] || '')}</p><p class="muted">Elle monte avec les outils de métier (tablier, toque, canne, chapeau, trousse) et la ${esc(bName(me(), 'library'))} niv. 3. Maximum ${INSPI_CAP + herV(me(), 'spark')} %.</p>`, { at: b, kind: 'epic', hold: true });
});
const inspiHTML = (k, c) => `<div class="inspi"><span class="small">${inspiChip(k, c)} <span class="muted">(max ${INSPI_CAP + herV(c, 'spark')} %)</span></span><div class="tools">${inspiSrc(c, k).map(([n, v, on, how]) => `<span class="tool ${on ? 'on' : ''}" title="${esc(how)}">${on ? '✓' : '🔒'} ${esc(n)} <b>+${v} %</b>${on ? '' : `<i>${esc(how)}</i>`}</span>`).join('')}</div></div>`;
const headHTML = (k, c) => { const x = P().profs[k], sk = profOf(c)[k].sk, top = topOf(c, k); return headCard(ico(x.icon, x.color, 44), x.name, `${tierOf(sk)} · ${sk} / ${top}`, { bar: sk / top * 100, col: x.color, help: 'data-chelp' }) + (k === 'firstaid' ? aidHTML(c) : ''); };
const wireHead = (k, c) => $('[data-chelp]')?.addEventListener('click', () => { const x = P().profs[k]; modal(`<h2>${x.name}</h2><ul class="how small">${[].concat(x.how).map(l => `<li>${esc(l)}</li>`).join('')}</ul>${inspiHTML(k, c)}${UI.legNote?.(c, k) || ''}${masterHTML(k, c)}`, [{ t: 'Compris' }]); });
function learnCost(c, cost) { if (!cost) return true; if (c.copper < cost) { toast('Pas assez de pièces.'); return false; } c.copper -= cost; return true; }
// une somme en toutes lettres : « 2 po », « 3 po 40 pa », « 60 pc » ; cent pièces d'argent font une pièce d'or
const money = n => [[Math.floor(n / 10000), 'po'], [Math.floor(n % 10000 / 100), 'pa'], [n % 100, 'pc']].filter(x => x[0]).map(x => x.join(' ')).join(' ') || '0 pc';
const gainOf = (c, k, from, note = '') => { const x = P().profs[k], to = profOf(c)[k].sk, up = tierOf(to) !== tierOf(from) && P().tiers.some(([n]) => from < n && to >= n); return skillHTML({ ic: x.icon, col: x.color, name: x.name, from, to, top: topOf(c, k), note: up ? tierMsg(k, { tier: tierOf(to), sk: to }).replace(/^ · /, '') : note, tier: up ? 1 : '' }); };
const tierMsg = (k, r) => r.tier ? ` · <b style="color:var(--gold)">Nouveau palier : ${r.tier} !</b>${{ 150: 1, 300: 2 }[P().tiers.find(t => t[1] === r.tier)?.[0]] ? ` Titre « ${P().profs[k][r.sk >= 300 ? 'title2' : 'title'].replace(/^, /, '')} » débloqué.` : ''}` : '';

/* ---------- La grande maitrise : tout savoir faire dans un métier ---------- */
// Une fois par héros : un titre et un petit avantage pour toujours. Affichée aussi dans les Hauts faits.
export const GRAND = {
  firstaid: { t: ', Main d\'or', n: 'Tous les bandages, dix fois chacun', gift: 'Tes bandages rendent 5 % de points de vie en plus.', L: () => P().bandages, ok: (c, b) => (profOf(c).firstaid.made?.[b.id] || 0) >= 10 },
  fishing: { t: ', Mémoire des eaux', n: 'Toutes les espèces des trois eaux', gift: 'Un lancer du matin de plus, chaque jour.', L: c => allFish().filter(f => !f.ng || c.ng), ok: (c, f) => !!profOf(c).fishing[JOF(f)]?.[f.id] },
  cooking: { t: ', Légende des fourneaux', n: 'Trois étoiles à tous les plats', gift: 'Un plat de chaque fournée est mitonné.', L: c => BOOK().filter(d => !d.ng || c.ng), ok: (c, d) => stars(c, d) >= 3 }
};
export const grandN = (c, k) => { const G = GRAND[k], L = G.L(c); return [L.filter(x => G.ok(c, x)).length, L.length]; };
function grandCheck(c) {
  return Object.entries(GRAND).filter(([k]) => { const p = profOf(c)[k], [a, b] = p.gold ? [0, 1] : grandN(c, k); return a >= b; }).map(([k, G]) => { profOf(c)[k].gold = 1; const T = profOf(c).titles; if (!T.includes(G.t)) T.push(G.t); saveLocal(); setTimeout(() => sfx('epic'), 300);
    return `<div class="grandm">${bare(P().profs[k].icon, '#ffd24a', 40)}<div><small>Grande maitrise</small><b>${esc(P().profs[k].name)} : ${esc(G.t.slice(2))}</b><span>${esc(G.gift)}</span></div></div>`; });
}
export const bHeal = (c, b) => b.heal + (profOf(c).firstaid.gold ? .05 : 0);

/* ============ Secourisme ============ */
const DOC = { A: { race: 'human', sex: 'm', name: 'Docteur Gustaf VanHowzen', look: { hair: '#b8b4aa', st: 2 } }, H: { race: 'undead', sex: 'm', name: 'Docteur Gregory Victor' } };
let healedNow = 0;   // erreurs soignées depuis la dernière visite : ces blessés-là se lèvent de leur lit
function firstAidView(c) {
  const fa = profOf(c).firstaid, sk = fa.sk;
  if (!fa.rec.includes('b1')) fa.rec.push('b1');
  const nErr = Object.keys(c.errors || {}).length;
  const tile = b => {
      const known = fa.rec.includes(b.id), mat = P().mats[b.mat[0]], have = c.bag[b.mat[0]] || 0, learn = !known && sk >= b.lvl;
      return `<div class="btl bnd ${known ? '' : learn ? '' : 'none'}">${(c.bag[b.id] || 0) ? `<em class="bnew cnt2">${c.bag[b.id]}</em>` : ''}${bimg(b.id, 74, known || learn ? '' : 'unk')}<b>${esc(b.name)}</b>${known || learn ? `<button class="bkm" data-kmsay="${esc(b.km)}" aria-label="Écouter">${icon('speaker', { frame: false, size: 15 })} ${kmLine(c, b.km)}</button><span class="small muted">« ${esc(b.gloss)} »</span>` : ''}<span class="small">+${Math.round(bHeal(c, b) * 100)} % des points de vie</span>${known ? `<span class="small ${(fa.made?.[b.id] || 0) >= 10 ? 'okc' : 'muted'}">${(fa.made?.[b.id] || 0) >= 10 ? '✓ maitrisé' : `maitrise ${fa.made?.[b.id] || 0} / 10`}</span>` : ''}<span class="small ${known && have < b.mat[1] ? 'miss' : 'muted'}">${b.mat[1]} × ${iimg(b.mat[0], 24)} (${have})</span>${known ? `<button class="btn small" data-craft="${b.id}" ${have >= b.mat[1] ? '' : 'disabled'}>Fabriquer <i class="cdot" style="background:${FCOL[fishCol(sk, b)][1]}"></i></button>` : learn ? `<button class="btn small" data-learn="${b.id}">Apprendre · ${money(b.cost)}</button>` : `<span class="small muted">niveau ${b.lvl}</span>`}</div>`;
    }, B = P().bandages, art = !!fa.artisan, old = art ? B.filter(b => b.lvl < 150 && fishCol(sk, b) === 3) : [], show = B.filter(b => (art || b.lvl < 150) && !old.includes(b)).sort((a, b) => art ? (fa.rec.includes(b.id) - fa.rec.includes(a.id)) || (fa.rec.includes(a.id) ? b.lvl - a.lvl : a.lvl - b.lvl) : 0);
  page(c, `${backBtn}${headHTML('firstaid', c)}
    <div class="kstage aid" data-kit></div>${triageHTML(c)}
    ${nErr ? `<button class="btn block" data-rev style="margin:0 0 10px">${bare('g_candle_light', '#ffb84a', 22)} Mine aux erreurs · +2 par bougie reprise</button>` : ''}
    <div class="btiles">${show.map(tile).join('')}</div>${old.length ? `<details class="atouts small" ${c._oldb ? 'open' : ''} data-oldb><summary>Bandages d'apprenti (${old.length})</summary><div class="btiles">${old.map(tile).join('')}</div></details>` : ''}<p class="small muted center">Ils rendent des points de vie sur l'écran d'un donjon, entre deux boss.</p>
    <div class="regl mid"><span>Où trouver les étoffes ?</span>${[...new Set(show.map(b => b.mat[0]))].filter(k => lootSeen(c)[k]?.length || c.bag[k]).map(k => `<button data-where="${k}" aria-label="${esc(compName(k))}">${iimg(k, 30)}</button>`).join('') || '<i>?</i>'}</div>`); wireRegion(c);
  if (!kitchen.keep($('[data-kit]'), 'aid')) kit(c, 'aid', { doc: DOC[fac(c)], errs: nErr, healed: healedNow }); healedNow = 0;
  wireBack(); wireHead('firstaid', c); $('[data-triage]')?.addEventListener('click', () => triage(c)); $('[data-oldb]')?.addEventListener('toggle', e => { c._oldb = e.target.open; });
  $('[data-rev]')?.addEventListener('click', () => UI.review());
  $('[data-aidgo]')?.addEventListener('click', () => { const m = aidMission(c); UI.review(m?.id === 'theme' ? m.u : null); });
  $$('[data-learn]').forEach(b => b.onclick = () => { const x = P().bandages.find(y => y.id === b.dataset.learn); if (!learnCost(c, x.cost)) return; fa.rec.push(x.id); saveLocal(); sfx('coin'); toast(`📜 Recette apprise : ${esc(x.name)}`); keepY(() => firstAidView(c)); });
  $$('[data-craft]').forEach(b => b.onclick = () => { const x = P().bandages.find(y => y.id === b.dataset.craft); if ((c.bag[x.mat[0]] || 0) < x.mat[1]) return; c.bag[x.mat[0]] -= x.mat[1]; const crit = inspiRoll(c, 'firstaid'), fa = profOf(c).firstaid; fa.made = fa.made || {}; const fresh = !fa.made[x.id]; fa.made[x.id] = (fa.made[x.id] || 0) + 1;
    const g = craftGain(fa.sk, x) + (fresh ? 3 : 0), rr = g ? skillUp(c, 'firstaid', g) : { gain: 0 };
    const tw = tableTick(c, 'band'), nb = (crit ? 2 : 1) + (tw ? 1 : 0); c.bag[x.id] = (c.bag[x.id] || 0) + nb; const mm = aidTick(c, 'craft', crit ? 2 : 1); saveLocal(); if (mm) setTimeout(() => modal(`<h2>${bare('p_firstaid', '#ff7a6a', 24)} Secourisme</h2>${mm}`, [{ t: 'Merci, docteur' }]).then(openPrize), c.opts?.fx === false ? 1000 : 2100); sfx(crit ? 'loot' : 'tap'); UI.effortFrom?.(c, x.id); const br = `${tw ? '🍲' : crit ? '✨' : '🩹'} <b>${esc(x.name)} × ${nb}</b>${gainOf(c, 'firstaid', fa.sk - (rr.gain || 0), rr.gain ? (fresh ? 'première fois : +3' : '') : fa.sk >= topOf(c, 'firstaid') ? 'Au maximum pour l\'instant' : fishCol(fa.sk, x) === 3 ? 'Recette grise : plus de points' : 'Recette verte : pas de point cette fois')}`, more = grandCheck(c); keepY(() => firstAidView(c)); popAt($(`[data-craft="${x.id}"]`) || b, br, crit ? '' : 'eat'); if (more.length) setTimeout(() => modal(`<h2>Secourisme</h2>${more.join('')}`, [{ t: 'Merci, docteur' }]), 1200); kitchen.craft(x.id, crit ? 2 : 1, bandCol(x.id)); });
}
/* ---------- L'épreuve du triage : la formation d'Artisan du Secourisme ---------- */
// Trois blessés parlent, on soigne le plus grave d'abord. Six vagues, cinq justes : le Secourisme monte jusqu'à 300.
const TRI_N = 6, TRI_OK = 5;
function triageHTML(c) {
  const fa = profOf(c).firstaid; if (fa.artisan || !actTwo(c) || !P().triage) return '';
  const [n] = P().profs.firstaid.master[fac(c)];
  return `<div class="panel small seap">${bare('p_firstaid', '#ff7a6a', 20)} <b>Le triage</b> : ${fa.sk >= 150 ? `le ${esc(n.replace('Docteur', 'docteur'))} t'attend. Écoute les blessés, soigne le plus grave d'abord : ton Secourisme pourra monter jusqu'à 300, avec six bandages de plus.<button class="btn block small" data-triage style="margin-top:8px">Passer l'épreuve</button>` : `le ${esc(n.replace('Docteur', 'docteur'))} t'attend à Secourisme 150 (tu es à ${fa.sk}) : six bandages de plus, et un Secourisme jusqu'à 300.`}</div>`;
}
const PATIENT = { A: [['human', 'f'], ['dwarf', 'm'], ['nightelf', 'f'], ['gnome', 'm'], ['human', 'm'], ['dwarf', 'f']], H: [['orc', 'f'], ['tauren', 'm'], ['troll', 'f'], ['undead', 'm'], ['orc', 'm'], ['tauren', 'f']] };
async function triage(c) {
  if (profOf(c).firstaid.vet) { profOf(c).firstaid.artisan = 1; herSync(c); saveLocal(); sfx('lvl'); await modal(`<div class="center">${portrait(DOC[fac(c)], P().profs.firstaid.master[fac(c)][0], { size: 104 })}</div><h2 class="center">Artisan secouriste</h2><p>« Ces mains-là ont déjà trié trente blessés en une nuit. Je ne sais pas d'où tu les tiens, et je ne pose pas la question. » Pas d'épreuve : ton Secourisme peut monter jusqu'à 300.</p>`, [{ t: 'Merci, docteur' }]); return firstAidView(c); }
  const X = P().triage, fa = profOf(c).firstaid, [n] = P().profs.firstaid.master[fac(c)];
  if (await modal(`<div class="center">${portrait(DOC[fac(c)], n, { size: 104 })}</div><h2 class="center">Le triage</h2><p><i>${esc(P().profs.firstaid.art.say[fac(c)])}</i></p><p class="small">${TRI_N} vagues de trois blessés. Touche un blessé pour l'écouter, puis soigne celui qui ne peut pas attendre. Pas de chrono : prends ton temps.</p>`, [{ t: 'J\'écoute' }, { t: 'Plus tard', c: 'ghost' }]) !== 0) return;
  const L = [3, 2, 1].map(g => shuffle(X[g])), W = shuffle([...Array(TRI_N).keys()]).map(i => shuffle([0, 1, 2].map(j => ({ ...L[j][i % L[j].length], g: 3 - j }))));
  let i = 0, good = 0, pick = -1;
  const step = () => {
    const w = W[i], ps = shuffle(PATIENT[fac(c)]); pick = -1; const heard = new Set();
    const face = w.map(x => { const k = ps.findIndex(p => p[1] === x.v); const [race, sex] = ps.splice(k < 0 ? 0 : k, 1)[0]; return portrait({ race, sex }, `${race}${sex}${x.km}`, { size: 62 }); });
    page(c, `<div class="panel stove tri"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Le triage</h3><span class="row" style="gap:8px"><span class="small muted">${i + 1} / ${TRI_N}</span><button class="btn ghost small" data-quit aria-label="Quitter">✕</button></span></div>
      <div class="tridots">${W.map((_, k) => `<i class="${k < i ? (W[k].ok ? 'ok' : 'ko') : k === i ? 'on' : ''}"></i>`).join('')}</div>
      <p class="center small">${kmLine(c, X.say.km)} <span class="muted">Lequel soignes-tu en premier ?</span></p>
      <div class="trib">${w.map((x, k) => `<button class="tribed" data-tri="${k}"><span class="trif">${face[k]}</span><span class="grow"><span class="km">${esc(x.km)}</span>${trLine(c, x.km)}<small data-trf></small></span>${bare('speaker', '#ffd24a', 20)}</button>`).join('')}</div>
      <button class="btn block" data-trgo disabled>Écoute-les, puis choisis</button></div>`);
    $('[data-quit]').onclick = () => { stopSeq(); firstAidView(c); };
    $$('[data-tri]').forEach(b => b.onclick = () => { if (w.ok != null) { speak(w[+b.dataset.tri].km); return; } pick = +b.dataset.tri; heard.add(pick); speak(w[pick].km); $$('[data-tri]').forEach(y => y.classList.toggle('sel', y === b)); const go = $('[data-trgo]'); go.disabled = heard.size < 3; go.textContent = heard.size < 3 ? `Écoute encore ${3 - heard.size} blessé${heard.size < 2 ? 's' : ''}` : 'Soigner celui-ci d\'abord'; });
    $('[data-trgo]').onclick = () => {
      if (w.ok != null) { i++; stopSeq(); return i < TRI_N ? step() : done(); }
      w.ok = w[pick].g === 3; if (w.ok) good++; sfx(w.ok ? 'heal' : 'ko');
      $$('[data-tri]').forEach((b, k) => { b.classList.remove('sel'); b.classList.add('g' + w[k].g); if (k === pick && !w.ok) b.classList.add('ko'); b.querySelector('[data-trf]').textContent = w[k].fr; });
      const go = $('[data-trgo]'); go.disabled = false; go.textContent = i + 1 < TRI_N ? 'Vague suivante' : 'Voir le résultat'; $('.tridots i.on').className = w.ok ? 'ok' : 'ko';
    };
  };
  const done = async () => {
    const ok = good >= TRI_OK; if (ok) { fa.artisan = 1; herSync(c); saveLocal(); sfx('lvl'); } else sfx('ko');
    await modal(`<div class="center">${ico('p_firstaid', '#ff7a6a', 64)}</div><h2 class="center">${ok ? 'Artisan secouriste' : `${good} sur ${TRI_N}`}</h2><p>${ok ? `${good} vagues justes sur ${TRI_N}. « Ils dorment tous, dit le ${esc(n.replace('Docteur', 'docteur'))}. C'est le plus beau bruit du monde. » Six nouveaux bandages t'attendent, et ton Secourisme peut monter jusqu'à 300.` : `Il en faut ${TRI_OK}. « Personne n'y arrive la première nuit, dit le ${esc(n.replace('Docteur', 'docteur'))}. Bois un peu d'eau, et reviens. » Les blessés changent à chaque essai.`}</p>`, [{ t: ok ? 'Merci, docteur' : 'Je reviendrai' }]);
    firstAidView(c);
  };
  prefetchAudio([1, 2, 3].flatMap(g => X[g].map(x => x.km))); step();
}
// Mission du docteur : une par jour, sur une seule ligne, validée toute seule. Cinq dans la semaine : une trousse garnie.
const AID = {
  theme: { t: (m, u) => `Revois 5 erreurs de « ${u?.title || 'la leçon'} »`, goal: 5, go: 1 },
  right: { t: () => 'Réponds juste à 6 de tes erreurs', goal: 6, go: 1 },
  heal: { t: () => 'Soigne complètement 2 erreurs', goal: 2, go: 1 },
  craft: { t: () => 'Fabrique 2 bandages', goal: 2 },
  band: { t: () => 'Utilise un bandage entre deux boss', goal: 1 }
};
const unitOf = k => [...D.units, ...(D.sea || [])].find(u => k.startsWith(u.id + '.'));
const bestBand = c => [...P().bandages].reverse().find(b => profOf(c).firstaid.rec.includes(b.id)) || P().bandages[0];
// keep : on règle la mission en cours, même si la révision vient de soigner la toute dernière erreur (sinon une autre était tirée et le progrès perdu)
export function aidMission(c, keep) {
  if (!profOpen(c)) return null;
  const fa = profOf(c).firstaid, day = dayKey(), wk = weekKey();
  if (!fa.mw || fa.mw.week !== wk) fa.mw = { week: wk, n: 0 };
  const m = fa.ms, keys = Object.keys(c.errors || {});
  if (m?.day === day && (keep || m.done || !AID[m.id]?.go || keys.length)) return m;   // plus d'erreur à revoir : une autre mission est tirée
  const per = {}; keys.forEach(k => { const u = unitOf(k); if (u) per[u.id] = (per[u.id] || 0) + 1; });
  const themes = Object.keys(per).filter(id => per[id] >= 5), L = [], ok = P().bandages.some(b => fa.rec.includes(b.id) && (c.bag[b.mat[0]] || 0) >= 2 * b.mat[1]);
  if (themes.length) L.push('theme', 'theme'); if (keys.length >= 6) L.push('right'); if (keys.length >= 3) L.push('heal'); if (ok) L.push('craft'); if (UI.nextBoss?.(c, true) && P().bandages.some(b => c.bag[b.id] > 0)) L.push('band');
  const pool = L.filter(x => x !== fa.ms?.id);
  const id = shuffle(pool.length ? pool : L)[0];
  if (!id) return null;   // aucun blessé, aucun tissu : le docteur n'a rien à demander
  fa.ms = { day, id, p: 0, done: false }; if (id === 'theme') fa.ms.u = shuffle(themes)[0];
  return fa.ms;
}
const aidText = m => AID[m.id].t(m, [...D.units, ...(D.sea || [])].find(u => u.id === m.u));
// Coffre de Nat ou trousse du docteur : gagné au milieu d'une activité, ouvert dès que l'écran est libre
let prize = null;
const openPrize = async () => { const p = prize; prize = null; if (p) await openReward(p); };
function aidTick(c, id, n) {
  const m = aidMission(c, true); if (!m || m.done || m.id !== id || !n) return '';
  m.p = Math.min(AID[id].goal, m.p + n); if (m.p < AID[id].goal) return '';
  const fa = profOf(c).firstaid, b = bestBand(c); m.done = true; fa.mw.n++; c.bag[b.id] = (c.bag[b.id] || 0) + 1;
  const r = skillUp(c, 'firstaid', 4), kit = fa.mw.n === 5; if (kit) { c.bag[b.id] += 3; c.copper += 1000; prize = { done: 'Merci, docteur', steps: [{ art: 'chest', pal: 'aid', emblem: 'p_firstaid', title: 'La trousse du docteur', sub: 'Cinq missions cette semaine', col: '#ff8a7a', km: D.b4?.reward?.week, gains: [{ k: 'band', ico: 'w_bandage_roll', col: '#f0d9b0', n: 3, label: b.name, sub: `+${Math.round(bHeal(c, b) * 100)} % de tes points de vie entre deux boss`, now: `<small>Tu en as</small>${c.bag[b.id]}`, sfx: 'cloth' }, LG.cp(c, 1000)] }] }; }
  return `<p>🩺 <b>Mission du docteur accomplie !</b> ${r.gain ? `Secourisme +${r.gain}${tierMsg('firstaid', r)}, ` : ''}1 × ${esc(b.name)}.</p>${kit ? `<p style="color:#ffd24a">🎁 <b>Cinq missions cette semaine : une trousse garnie !</b> 3 × ${esc(b.name)} et 10 pa.</p>` : ''}`;
}
function aidHTML(c) {
  const [n, w] = P().profs.firstaid.master[fac(c)], m = aidMission(c), wk = profOf(c).firstaid.mw?.n || 0;
  if (!m) return masterHTML('firstaid', c);
  const G = AID[m.id].goal;
  return `<div class="master aidm ${m.done ? 'done' : ''}"><div class="row" style="justify-content:space-between;gap:8px"><span class="grow"><span class="small muted">${esc(n)}, aujourd'hui</span><br><b>${m.done ? '✓ ' : ''}${esc(aidText(m))}</b></span>${m.done ? '<span class="small" style="color:#7fe08a">Fait</span>' : AID[m.id].go ? `<button class="btn small" data-aidgo>Réviser</button>` : `<b class="small">${m.p}/${G}</b>`}</div><div class="small muted">${m.done ? 'Nouvelle mission demain' : AID[m.id].go ? `${m.p}/${G}` : '4 points et un bandage'} · trousse garnie : ${Math.min(5, wk)}/5 cette semaine</div></div>`;
}
// Révision : points de Secourisme pour les erreurs soignées
export function firstAidReview(c, healed) {
  if (!profOpen(c)) return '';
  healedNow = Math.min(2, healedNow + healed);
  const rev = c._rev || [], m = aidMission(c, true);
  const mm = m ? aidTick(c, 'heal', healed) + aidTick(c, 'right', rev.length) + aidTick(c, 'theme', rev.filter(k => unitOf(k)?.id === m.u).length) : '';
  if (prize) { const p = prize; prize = null; rewardSoon(p, 2600); }   // sur l'écran de fin de la Mine : après la fonte
  const r = skillUp(c, 'firstaid', 2 * healed + 5); saveLocal();
  return mm + craftMats(c, 1, !!modeOf(c)) + (r.gain ? `<p class="small">🩹 Secourisme +${r.gain}${tierMsg('firstaid', r)}</p>` : '');
}
// Écran du donjon : se bander entre deux boss
export function bandageHTML(c, did, max) {
  if (!profOpen(c) || !c.dhp || c.dhp.did !== did || c.dhp.hp >= max) return '';
  const own = P().bandages.filter(b => c.bag[b.id] > 0), kitOn = leg(c, 'firstaid') && !(c.dflags?.did === did && c.dflags.kit);
  return `<div class="panel bandage"><p class="small">❤️ PV portés : <b>${c.dhp.hp}</b> / ${max}</p>${kitOn ? `<button class="btn small block" data-oldkit="${did}" style="margin-bottom:8px">${bare('p_firstaid', '#ffd98a', 22)} Trousse du vieux docteur (+50 %), une fois par donjon</button>` : ''}${own.length ? `<div class="row" style="gap:8px;flex-wrap:wrap">${own.map(b => `<button class="btn small" data-band="${b.id}">${bimg(b.id, 28)} ${esc(b.name)} (+${Math.round(bHeal(c, b) * 100)} %) × ${c.bag[b.id]}</button>`).join('')}</div>` : '<p class="small muted">Pas de bandage : le Secourisme en fabrique (onglet Métiers).</p>'}</div>`;
}
// Le bandage s'enroule autour du héros, par-dessus l'écran du donjon (on peut continuer à jouer dessous)
function wrapFx(c, x, gain) {
  document.querySelector('.wrapfx')?.remove(); const o = document.createElement('div'); o.className = 'wrapfx'; o.innerHTML = `<div class="wrapcv" data-wrapcv></div><b>+${gain} PV</b>`; document.body.append(o);
  kitchen.mount(o.firstChild, { mode: 'wrap', hero: heroWho(c), fac: fac(c), tint: D.classes.classes[c.cls]?.color, band: x.id }); setTimeout(() => o.remove(), 1850);
}
export function wireBandage(c, max, again) {
  $('[data-oldkit]')?.addEventListener('click', e => { const did = e.currentTarget.dataset.oldkit; if (c.dflags?.did !== did) c.dflags = { did }; if (c.dflags.kit) return; c.dflags.kit = 1; const b0 = c.dhp.hp; c.dhp.hp = Math.min(max, b0 + Math.round(max * .5)); saveLocal(); sfx('heal'); toast(`🩹 Trousse du vieux docteur : +${c.dhp.hp - b0} PV`); again(); });
  $$('[data-band]').forEach(b => b.onclick = () => {
    const x = P().bandages.find(y => y.id === b.dataset.band); if (!(c.bag[x.id] > 0)) return;
    c.bag[x.id]--; const before = c.dhp.hp; c.dhp.hp = Math.min(max, c.dhp.hp + Math.round(max * bHeal(c, x))); const mm = aidTick(c, 'band', 1); saveLocal(); sfx('heal'); if (mm) setTimeout(() => modal(`<h2>${bare('p_firstaid', '#ff7a6a', 24)} Secourisme</h2>${mm}`, [{ t: 'Merci, docteur' }]).then(openPrize), c.opts?.fx === false ? 1000 : 1950);
    if (c.opts?.fx === false || matchMedia('(prefers-reduced-motion:reduce)').matches) toast(`🩹 ${esc(x.name)} : +${c.dhp.hp - before} PV`); else wrapFx(c, x, c.dhp.hp - before); again();
  });
}

/* ============ Pêche : le ponton de Nat Pagle ============ */
// Matin : 5 lancers en eau calme (tirage complet, brillants, filet de sécurité). Soir : pêche illimitée en eau trouble
// (communs, rare 1 %), avec série, frénésie, appâts et défis de Nat.
export const mornMax = c => 5 + (profOf(c).fishing.rod ? 1 : 0) + (profOf(c).cooking.sampan ? 1 : 0) + (leg(c, 'fishing') ? 1 : 0) + (profOf(c).fishing.gold ? 1 : 0);   // canne solide, Sampan du Grand Lac, Chapeau porte-bonheur transmis
export function castsLeft(c) {
  const f = profOf(c).fishing;
  if (f.day !== dayKey()) { f.day = dayKey(); f.casts = 0; f.eve = 0; f.catches = 0; }
  return Math.max(0, mornMax(c) - (f.casts || 0));
}
const EVE_MAX = 10, eveMax = c => EVE_MAX + (profOf(c).cooking.lantern ? 5 : 0);   // Lanterne de la jetée
const eveLeft = c => (castsLeft(c), Math.max(0, eveMax(c) - (profOf(c).fishing.eve || 0)));
const BAIT_COST = 60;
// Ce que disent les poissons : mots et phrases des unités déjà travaillées, qui ont leur voix
function talkPool(c) {
  let units = wordUnits(c);
  if ((atSea(c) || onLake(c)) && units.some(u => u.id.startsWith('a2'))) units = units.filter(u => u.id.startsWith('a2'));   // en mer, on parle A2
  const out = { word: [], expr: [], phrase: [], question: [], long: [] }, seen = new Set();
  const put = (k, km, fr, err) => { if (!km || !fr || seen.has(km) || !hasAudio(km)) return; seen.add(km); out[k].push({ km, fr, err, miss: !!err }); };
  units.forEach(u => {
    (u.lexicon || []).forEach(([km, fr]) => put(km.length <= 6 ? 'word' : 'expr', km, fr, null));
    u.quests.forEach(q => q.items.forEach((it, i) => {
      if (it.t !== 'o' || !it.words) return;
      const km = it.words.join(''), n = it.words.length, fr = it.fr, key = c.ng && !u.ng ? null : `${u.id}.${q.id}.${i}`;
      put(/\?\s*$/.test(fr) ? 'question' : n >= 6 ? 'long' : n >= 4 ? 'phrase' : 'expr', km, fr, c.errors?.[key] ? key : null);
    }));
  });
  return out;
}
const KIND_FALL = { long: ['long', 'phrase', 'expr', 'word'], question: ['question', 'phrase', 'expr', 'word'], phrase: ['phrase', 'expr', 'word'], expr: ['expr', 'word'], word: ['word', 'expr'] };
// Côte de Strangleronce (partie A2) : huit poissons de mer, Pêche 150 à 300, journal à part
const atSea = c => profOf(c).fishing.at === 'sea' && !!profOf(c).fishing.artisan;
// Lac Elune'ara (Reflet-de-Lune) : huit poissons d'eau douce, Pêche 200 à 300, journal à part lui aussi
const lakeOpen = c => !!profOf(c).fishing.artisan && profOf(c).fishing.sk >= 200 && !!P().lake;
const onLake = c => profOf(c).fishing.at === 'lake' && lakeOpen(c);
// Tout ce qui sort de l'eau sans être un poisson suit la Pêche : 0 débutant, 1 dès 75, 2 dès 150, 3 dès 225
export const fishTier = c => Math.min(3, Math.floor(profOf(c).fishing.sk / 75));
const PAY = [1, 1.5, 2.5, 4], chalPa = (c, x) => Math.round(x.pa * PAY[fishTier(c)]), CHEST_PA = c => 25 * PAY[fishTier(c)];
const WATER = c => onLake(c) ? P().lake : atSea(c) ? P().sea : P().fish;
const allFish = () => [...P().fish, ...(P().sea || []), ...(P().lake || [])];
const waterName = f => f.lake ? 'au lac Elune\'ara' : f.sea ? 'sur la côte de Strangleronce' : 'au ponton de Nat Pagle';
const JOF = f => f.lake ? 'jlake' : f.sea ? 'jsea' : 'journal';
function rollFish(c, evening, boost) {
  const F = profOf(c).fishing, sk = F.sk;
  if (!evening && F.golden) { F.golden--; const ok = WATER(c).filter(x => (x.lvl || 1) <= sk), best = Math.max(...ok.map(x => x.rar)), top = ok.filter(x => x.rar >= Math.min(2, best)); let q = Math.random() * top.reduce((a, x) => a + x.w, 0); for (const x of top) { q -= x.w; if (q <= 0) return x; } return top[0]; }
  if (!evening && F.lurk) { const id = F.lurk; delete F.lurk; if (Math.random() < .6) { const x = WATER(c).find(y => y.id === id); if (x) return Object.assign(Object.create(x), { lurked: true }); } }
  const L = WATER(c), sk0 = onLake(c) ? sk - 200 : atSea(c) ? sk - 150 : sk, w = L.map(f => {
    if ((f.lvl || 1) > sk) return 0;   // pas encore le niveau pour le pêcher
    if (evening && !boost) return f.nuit || (f.rar >= 3 ? 0 : f.rar === 2 ? .45 : f.w);   // soir : rare ≈ 1 %, ni épique ni légendaire
    let x = f.w * (f.rar >= 2 ? 1 + sk0 / 150 : 1);
    if (boost && f.rar >= 2) x *= 2.5;                                       // frénésie ou appât
    if (f.id === 'perche' && sunday() && !evening) x *= 5;
    return x;
  });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return L[i]; }
  return L[0];
}
// Défis de Nat Pagle : 3 par jour
// Quêtes hebdomadaires de Nat Pagle : 4 par semaine (lundi), réglées pour ~105 lancers (15 par jour)
const weekKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toDateString(); };
// d : jours qu'il faut encore dans la semaine ; sk : niveau de Pêche. Une quête impossible n'est plus tirée : elle fermait le coffre des quatre.
const daysLeft = () => 7 - (new Date().getDay() + 6) % 7;   // aujourd'hui compris
const missedLeft = c => Object.values(talkPool(c)).flat().reduce((n, x) => n + (x.err ? c.errors[x.err] || 0 : 0), 0);   // phrases ratées que les poissons peuvent dire
const CHAL = [
  { id: 'chat', pa: 6, t: 'Ramène-moi 12 poissons-chats moustachus', goal: 12, d: 3, pond: 1 },
  { id: 'goujon', pa: 5, t: 'Ramène-moi 12 goujons brillants', goal: 12, d: 3, pond: 1 },
  { id: 'unc', pa: 8, t: 'Pêche 6 poissons peu communs', goal: 6, d: 3, sk: 20 },
  { id: 'streak', pa: 12, t: 'Fais une série de 10 prises sans erreur', goal: 10 },
  { id: 'perfect', pa: 10, t: 'Réussis 6 ferrages parfaits', goal: 6, d: 2 },
  { id: 'many', pa: 8, t: 'Fais 40 prises cette semaine', goal: 40, d: 4 },
  { id: 'rare', pa: 12, t: 'Pêche 2 poissons rares ou mieux', goal: 2, d: 5, sk: 70 },
  { id: 'eve', pa: 7, t: 'Fais 25 prises au crépuscule', goal: 25, d: 4 },
  { id: 'days', pa: 6, t: 'Viens pêcher 4 jours différents', goal: 4, d: 4 },
  { id: 'species', pa: 9, t: 'Pêche 5 espèces différentes', goal: 5, d: 4, sk: 65 },
  { id: 'big', pa: 10, t: 'Pêche 3 poissons de plus de 50 cm', goal: 3, d: 3, sk: 10 },
  { id: 'miss', pa: 9, t: 'Ferre 3 mots ou phrases que tu avais ratés', goal: 3, need: (c, p = 0) => missedLeft(c) >= 3 - p }
];
// tirage : d'abord les quêtes faisables d'ici dimanche ; en fin de semaine, on complète avec les plus courtes
function chalPool(c) {
  const sk = profOf(c).fishing.sk, dl = daysLeft(), able = CHAL.filter(x => (x.sk || 0) <= sk && (!x.need || x.need(c)));
  return [...shuffle(able.filter(x => (x.d || 1) <= dl)), ...shuffle(able.filter(x => (x.d || 1) > dl)).sort((a, b) => a.d - b.d)];
}
// une quête devenue impossible (plus de phrase ratée à ferrer, niveau trop bas) est remplacée, pour que le coffre reste gagnable
function chalSwap(c) {
  const f = profOf(c).fishing, L = challenges(c); let pool = null, ch = false;
  L.forEach((q, i) => {
    const x = CHAL.find(y => y.id === q.id); if (q.done || x && !(x.need && !x.need(c, q.p)) && !(!q.p && (x.sk || 0) > f.sk)) return;
    pool = pool || chalPool(c).filter(y => !L.some(z => z.id === y.id)); const y = pool.shift(); if (y) { L[i] = { id: y.id, p: 0, done: false, seen: [] }; ch = true; }
  });
  if (ch) saveLocal();
}
function challenges(c) {
  const f = profOf(c).fishing;
  if (!f.wq || f.wq.week !== weekKey()) {
    const pool = chalPool(c);
    f.wq = { week: weekKey(), chest: false, list: pool.slice(0, 4).map(x => ({ id: x.id, p: 0, done: false, seen: [] })) };
  }
  return f.wq.list;
}
function chalTick(c, id, val, set = false) {
  const out = [], f = profOf(c).fishing;
  challenges(c).forEach(ch => {
    if (ch.done || ch.id !== id) return;
    const def = CHAL.find(x => x.id === ch.id); if (!def) return;
    if (id === 'days' || id === 'species') { ch.seen = ch.seen || []; if (!ch.seen.includes(val)) ch.seen.push(val); ch.p = ch.seen.length; }
    else ch.p = set ? Math.max(ch.p, val) : ch.p + val;
    if (ch.p >= def.goal) {
      ch.done = true; const cu = chalPa(c, def) * 100; c.copper += cu; c.bag.bait = (c.bag.bait || 0) + 1;
      const r = skillUp(c, 'fishing', 5);
      out.push(`<p>🎯 <b>Quête de Nat accomplie</b> : <i>${esc(def.t)}</i>. +${money(cu)}, 1 appât${r.gain ? `, Pêche +${r.gain}` : ''}.</p>`);
    }
  });
  if (!f.wq.chest && f.wq.list.every(x => x.done)) {
    f.wq.chest = true; c.bag.bait = (c.bag.bait || 0) + 3; const wk = Math.round(CHEST_PA(c) * 100); c.copper += wk; f.golden = (f.golden || 0) + 1;
    prize = { done: 'Merci, Nat !', steps: [{ art: 'chest', pal: 'sea', emblem: 'f_hook', title: 'Le coffre de Nat Pagle', sub: 'Quatre quêtes cette semaine', col: '#6fd8d0', km: D.b4?.reward?.week, gains: [LG.cp(c, wk), { k: 'bait', ico: 'f_lure', col: '#ff9a6a', n: 3, label: 'Appâts', sub: 'Ils attirent les poissons rares', now: `<small>Tu en as</small>${c.bag.bait}`, sfx: 'plop' }, LG.txt('lure', 'f_hook', '#ffd24a', 'Leurre doré', 'Ton prochain lancer du matin ramène un poisson rare ou mieux')] }] };
    out.push(`<p style="color:#ffd24a">🎁 <b>Coffre hebdomadaire de Nat Pagle !</b> 3 appâts, ${money(wk)} et un <b>Leurre doré</b> : ton prochain lancer du matin ramènera forcément un poisson rare ou mieux.</p>`);
  }
  return out;
}
// Tout ce que les poissons peuvent dire : à précharger pour pêcher hors ligne
export const fishSayTexts = c => Object.values(talkPool(c)).flat().map(x => x.km);
function fishingView(c) {
  chalSwap(c);
  prefetchAudio(fishSayTexts(c));
  const f = profOf(c).fishing, left = castsLeft(c), eL = eveLeft(c), J = f.journal, nSp = Object.keys(J).length, eve = left === 0, night = eve && !eL, ch = challenges(c);
  const far = atSea(c) || onLake(c), SELL = onLake(c) ? ['riel', 'bar'] : atSea(c) ? ['noirbouche', 'morue'] : ['goujon', 'chat'];
  const commons = SELL.reduce((a, k) => a + Math.max(0, (c.bag['fish_' + k] || 0) - 3), 0);
  page(c, `${backBtn}${headHTML('fishing', c)}
    ${sunday() ? '<div class="panel contest">🏆 <b>Concours de pêche de Strangleronce</b> : ce matin, la Perche d\'Angkor mord cinq fois plus. Ramènes-en une et le concours est à toi !' + ((P().fish.find(x => x.id === 'perche')?.lvl || 1) > f.sk ? ` <span class="small muted">(il faut Pêche ${P().fish.find(x => x.id === 'perche').lvl} pour qu'elle morde)</span>` : '') + '</div>' : ''}
    ${seaHTML(c)}<div class="panel"><div style="margin-bottom:6px">${inspiChip('fishing', c)}</div><div class="row" style="justify-content:space-between"><b>${night ? 'La nuit tombe' : eve ? 'Pêche du soir' : onLake(c) ? 'Le lac Elune\'ara' : atSea(c) ? 'La côte de Strangleronce' : 'Le ponton'}</b><span class="small">${night ? 'reviens demain matin' : eve ? `${eL}/${eveMax(c)} lancers du soir · sans points` : `${left} lancer${left > 1 ? 's' : ''} du matin`}</span></div>
      <div class="row small" style="justify-content:space-between;margin-top:4px"><span>Série : <b>×${f.streak || 0}</b>${f.frenzy ? ' · <b style="color:#ffd24a">Frénésie !</b>' : ''}</span><span>Appâts : <b>${c.bag.bait || 0}</b></span></div>
      <div class="pond ${atSea(c) ? 'sea' : ''} ${eve ? 'dusk' : ''} ${night ? 'night' : ''}" data-pond><div class="pui"><div class="natline small ${night ? 'low' : ''}">${night ? 'Nat Pagle range ses cannes : « Les poissons dorment. Reviens demain matin, et pense à mes quêtes de la semaine ! »' : eve ? (onLake(c) ? 'La lune descend. Les gros poissons dorment, mais le Lutjan nagenuit se réveille.' : 'Le soleil se couche. Les beaux poissons dorment, mais ça mord encore…') + ' Le soir, seules les quêtes de Nat font gagner des points de Pêche. Touche « Lancer ».' : `Touche « Lancer ».${f.golden ? ' <b style="color:#ffd24a">Leurre doré prêt !</b>' : ''}`}</div></div></div>
      ${c.bag.bait ? `<label class="small row" style="gap:6px;margin:4px 0"><input type="checkbox" data-usebait ${f.useBait ? 'checked' : ''}> Mettre un appât (plus de chances de rare)</label>` : ''}
      <button class="btn block" data-cast ${night ? 'disabled' : ''}>${bare('p_fishing', '#fff', 20)} ${night ? 'À demain' : 'Lancer'}</button>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn ghost small" data-buybait>Acheter un appât (${money(BAIT_COST)})</button>${commons ? `<button class="btn ghost small" data-sellfish>Vendre ${commons} poisson${commons > 1 ? 's' : ''} commun${commons > 1 ? 's' : ''} en trop</button>` : ''}</div></div>
    <div class="panel"><h3>${bare('f_hook', 'var(--gold)', 22)} Quêtes de la semaine</h3>${ch.map(x => { const d = CHAL.find(y => y.id === x.id); return d ? `<div class="rw ${x.done ? 'ok' : ''}">${x.done ? '✓' : `${Math.min(x.p, d.goal)}/${d.goal}`} ${esc(d.t)}${d.pond && !x.done && far ? ' <span class="small muted">(au ponton)</span>' : ''} <span class="small" style="color:var(--gold)">· ${money(chalPa(c, d) * 100)}</span></div>` : ''; }).join('')}<div class="qrw"><div><b>Chaque quête</b><span>${money(chalPa(c, { pa: 5 }) * 100)} à ${money(chalPa(c, { pa: 12 }) * 100)} · 1 appât · Pêche +5</span></div><div class="chest"><b>🎁 Les 4 quêtes</b><span>Coffre de Nat : ${money(Math.round(CHEST_PA(c) * 100))} · 3 appâts · Leurre doré</span></div></div><p class="small muted">Nouvelles quêtes chaque lundi. ${fishTier(c) < 3 ? `Les récompenses montent à ${75 * (fishTier(c) + 1)} de Pêche.` : 'Tes récompenses sont au plus haut.'}</p></div>
    <button class="card" data-journal><div class="ico">${ico('j_fish', '#5fb3ff', 44)}</div><div class="grow"><b>Journal de pêche</b><div class="small muted">${nSp}/${P().fish.length} espèces · ${Object.values(J).filter(x => x.shiny).length} shiny${f.artisan ? ` · mer ${Object.keys(f.jsea || {}).length}/${P().sea.length}` : ''}${lakeOpen(c) ? ` · lac ${Object.keys(f.jlake || {}).length}/${P().lake.length}` : ''}</div></div></button>`);
  wireBack(); wireHead('fishing', c);
  scene.mount($('[data-pond]'), { sea: atSea(c), lake: onLake(c), time: night ? 'night' : eve ? 'dusk' : 'day', tint: D.classes.classes[c.cls]?.color, frenzy: f.frenzy, golden: f.golden, still: c.opts?.fx === false, ids: WATER(c).filter(x => (x.lvl || 1) <= f.sk).map(x => x.id) });
  $('[data-journal]').onclick = () => journalView(c);
  $('[data-usebait]')?.addEventListener('change', e => { f.useBait = e.target.checked; saveLocal(); });
  wireSea(c);
  $('[data-buybait]').onclick = () => { if (!learnCost(c, BAIT_COST)) return; c.bag.bait = (c.bag.bait || 0) + 1; saveLocal(); sfx('coin'); popAt($('[data-buybait]'), `${bare('f_lure', '#ffd24a', 16)} +1 appât · ${c.bag.bait} en tout`, 'coin'); keepY(() => fishingView(c)); };
  $('[data-sellfish]')?.addEventListener('click', () => { let n = 0; let cu = 0; SELL.forEach(k => { const x = Math.max(0, (c.bag['fish_' + k] || 0) - 3); n += x; cu += x * rawPrice('fish_' + k); c.bag['fish_' + k] -= x; }); c.copper += cu; saveLocal(); sfx('coin'); popAt($('[data-sellfish]'), `💰 ${n} poisson${n > 1 ? 's' : ''} · +${money(cu)}`, 'coin'); keepY(() => fishingView(c)); });
  const go = () => castLine(c);
  $('[data-cast]').onclick = go;
}
// Formation d'Artisan : Nat Pagle ouvre la pêche en mer (Pêche 150, partie A2 commencée)
const SEA_COST = 20000;
function seaHTML(c) {
  const f = profOf(c).fishing; if (!P().sea || !actTwo(c)) return '';
  if (f.artisan) { const at = onLake(c) ? 'lake' : atSea(c) ? 'sea' : ''; return `<div class="row seasw">${[['', 'Ponton'], ['sea', 'Côte'], ...(lakeOpen(c) ? [['lake', 'Lac']] : [])].map(([k, t]) => `<button class="btn small ${at === k ? '' : 'ghost'}" data-water="${k}">${t}</button>`).join('')}</div>${!lakeOpen(c) ? `<p class="small muted center" style="margin:-4px 0 10px">À Pêche 200, Nat t'emmène au lac Elune'ara (tu es à ${f.sk}).</p>` : ''}`; }
  return `<div class="panel small seap">🌊 <b>Pêche en mer</b> : ${f.sk >= 150 ? `Nat Pagle peut t'emmener sur la côte de Strangleronce. Huit poissons de plus, et une Pêche jusqu'à 300.${f.vet ? ' Il a reconnu ta façon de tenir la canne : quelqu\'un d\'autre tenait la sienne comme ça.' : ''}<button class="btn block small" data-artisan style="margin-top:8px">Formation d'Artisan (${f.vet ? 'offerte' : money(SEA_COST)})</button>` : `Nat Pagle t'emmènera sur la côte de Strangleronce à Pêche 150 (tu es à ${f.sk}).`}</div>`;
}
function wireSea(c) {
  const f = profOf(c).fishing;
  $('[data-artisan]')?.addEventListener('click', () => { if (!f.vet && !learnCost(c, SEA_COST)) return; f.artisan = 1; herSync(c); f.at = 'sea'; saveLocal(); sfx('lvl'); modal(`<div class="center">${ico('f_squid', '#c8a8e8', 64)}</div><h2>Artisan pêcheur</h2><p>« La mer, c'est comme l'étang, dit Nat Pagle, sauf qu'elle répond avec des phrases plus longues. » Les poissons de Strangleronce parlent avec les mots de tes unités A2, et trois recettes de la côte t'attendent en Cuisine.</p>`, [{ t: 'Larguez les amarres !' }]).then(() => fishingView(c)); });
  $$('[data-water]').forEach(b => b.onclick = async () => { f.at = b.dataset.water; delete f.lurk; saveLocal(); keepY(() => fishingView(c));
    if (f.at === 'lake' && !f.luna) { f.luna = 1; saveLocal(); sfx('lvl'); await modal(`<div class="center"><span class="dimg" style="width:190px">${fishSVG('boramey')}</span></div><h2 class="center">Le lac Elune'ara</h2><p>« Ici, il fait toujours nuit, dit Nat Pagle. Une fois par an, les druides posent des lanternes sur l'eau. Au Cambodge, on fait pareil à la Fête des eaux, quand la lune est pleine et que la rivière change de sens. »</p><p>« Et il y a une raie, là-dessous. Si elle mord, on la mesure, on la remercie, et on la relâche. »</p>`, [{ t: 'Poser une lanterne' }]); } });
}
// Retour au ponton après un lancer (prise, fil cassé, murloc, surprise) : l'écran reste où il est
const pondBack = c => keepY(() => fishingView(c));
// le bassin et son bouton doivent se voir ensemble, au-dessus de la barre d'onglets
function fitPond(sel) { const p = $('[data-pond]')?.getBoundingClientRect(), b = $(sel)?.getBoundingClientRect(); if (!p || !b) return; const over = b.bottom - (innerHeight - ($('.tabs')?.offsetHeight || 66) - 8), top = p.top - ($('.hud')?.offsetHeight || 60) - 6; if (over > 0) scrollBy({ top: Math.min(over, Math.max(over * .5, top)), behavior: 'smooth' }); else if (top < 0) scrollBy({ top, behavior: 'smooth' }); }
async function castLine(c) {
  const f = profOf(c).fishing, evening = castsLeft(c) === 0;
  if (evening && !eveLeft(c)) return pondBack(c);
  if (!evening) f.casts = (f.casts || 0) + 1; else f.eve = (f.eve || 0) + 1;
  const bait = f.useBait && c.bag.bait > 0; if (bait) { c.bag.bait--; if (!c.bag.bait) f.useBait = false; }
  const boost = bait || !!f.frenzy; f.frenzy = false; saveLocal();
  $('[data-cast]').disabled = true; $$('[data-buybait],[data-sellfish],[data-water],[data-usebait]').forEach(b => { b.disabled = true; }); $('.pui .natline')?.classList.add('gone'); fitPond('[data-cast]');
  await scene.cast(boost);
  {
    let r = Math.random();
    for (const s of P().surprises) { const q = s.p[fishTier(c)]; if (window.__azkHaul ? window.__azkHaul === s.id : r < q) {   // __azkHaul : tests
      await scene.haul(s.id); return surprise(c, s); } r -= q; }
    const fish = rollFish(c, evening, boost), pool = talkPool(c);
    const kind = KIND_FALL[fish.says].find(k => pool[k].length >= 3) || KIND_FALL[fish.says].find(k => pool[k].length);
    if (!kind) { toast('Les poissons sont muets aujourd\'hui (pas encore de voix enregistrées).'); return pondBack(c); }
    const round = (skip) => makeTrio(pool[kind], fish, skip);
    const r1 = round();
    pondRound(c, fish, r1.target, r1.trio, evening, fish.rar >= 3 ? () => round(r1.target) : null);
  }
}
// Couleur d'un poisson selon l'écart entre ta Pêche et son niveau (comme dans WoW) : orange, jaune, vert, gris
const FCOL = [['orange', '#ff8a3a', 4], ['jaune', '#ffd24a', 2], ['vert', '#5fd068', 1], ['gris', '#9a9a9a', 0]];
const fishCol = (sk, f) => { const d = sk - (f.lvl || 1); return d < 25 ? 0 : d < 50 ? 1 : d < 75 ? 2 : 3; };
const colChip = (sk, f) => { const [n, col] = FCOL[fishCol(sk, f)]; return `<span class="fcol" style="--fc:${col}">● ${n} · niv. ${f.lvl || 1}</span>`; };
// Fabrication (Cuisine, Secourisme) : même code couleur. Orange 2 points, jaune 1, vert 1 point une fois sur deux, gris 0
const craftGain = (sk, x) => [2, 1, Math.random() < .5 ? 1 : 0, 0][fishCol(sk, x)];
// Plus le poisson est rare, plus il y a de poissons qui parlent, et plus ils se ressemblent à l'oreille
const sim = (a, b) => { const A = new Set(a), B = new Set(b); let n = 0; A.forEach(x => B.has(x) && n++); return n / (A.size + B.size - n) - Math.abs(a.length - b.length) / 40; };
function makeTrio(list, fish, skip) {
  const n = [4, 5, 6, 6, 6][fish.rar] || 4;
  const cand = list.filter(x => x !== skip), pref = cand.filter(x => x.miss);
  const target = (pref.length && Math.random() < .5 ? shuffle(pref) : shuffle(cand))[0];
  let rest = cand.filter(x => x.fr !== target.fr);
  rest = rest.map(x => [x, sim(x.km, target.km) + Math.random() * [.25, .15, .1, .05, .05][fish.rar]]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, n + 2);   // sosies
  const trio = shuffle([target, ...shuffle(rest).slice(0, n - 1)]);
  window.__azkFish = target;   // test
  return { target, trio };
}
function pondRound(c, fish, target, trio, evening, again) {
  const pond = $('.pui'); if (!pond) return;   // écran quitté entre-temps
  const N = trio.length, size = Math.min([34, 40, 46, 52, 60][fish.rar], N >= 6 ? 40 : N >= 5 ? 44 : 50); window.__azkFishIdx = trio.indexOf(target);   // test
  const second = again === false;
  pond.innerHTML = `<div class="natline"><b>Nat Pagle</b> : ${second ? '<b style="color:#ffb03a">Il se débat !</b> Encore un : celui' : 'Ramène-moi celui'} qui dit « <b>${esc(target.fr.replace(/[.!]+$/, ''))}</b> » !${fish.rar >= 3 && !second ? ' <span class="small" style="color:#ffb03a">(gros poisson : deux mots à trouver)</span>' : ''}</div>
    ${trio.map((x, i) => `<button class="pfish" data-fi="${i}" aria-label="Poisson ${i + 1}"><span class="bub">${bare('speaker', '#14384a', 15)}</span></button>`).join('')}`;
  const B = $$('[data-fi]', pond); scene.school(fish.id, N, size * 1.75, fish.rar, (i, X, Y) => { if (B[i]) B[i].style.transform = `translate(${X - 36}px,${Y - 34}px)`; });
  $('[data-cast]').outerHTML = '<button class="btn block" data-hook disabled>Écoute les poissons, puis choisis-en un</button>';
  let pick = null;
  $$('[data-fi]', pond).forEach(b => b.onclick = () => {
    const x = trio[+b.dataset.fi]; speak(x.km); scene.talk(+b.dataset.fi); b.classList.add('heard', 'talk'); setTimeout(() => b.classList.remove('talk'), 900);
    $$('[data-fi]', pond).forEach(y => y.classList.toggle('sel', y === b)); pick = x;
    const h = $('[data-hook]'); h.disabled = false; h.textContent = '🎣 Ferrer celui-ci';
  });
  $('[data-hook]').onclick = () => {
    if (!pick) return;
    $('[data-hook]').disabled = true; B.forEach(b => { b.disabled = true; });
    if (pick !== target) return murloc(c, target);
    if (again) { const r2 = again(); sfx('ok'); scene.flee(); $('[data-hook]').outerHTML = '<button class="btn block" data-cast disabled>…</button>'; return pondRound(c, fish, r2.target, r2.trio, evening, false); }
    scene.bite(trio.indexOf(pick), fish.id, size * 1.75); reel(c, fish, target, evening);
  };
}
async function murloc(c, target) {
  sfx('ko'); const f = profOf(c).fishing, lost = f.streak || 0; f.streak = 0; saveLocal(); await scene.steal();
  await modal(`<div class="center">${ico('f_murloc', '#7fc48a', 64)}</div><h2>Mrglglgl !</h2><p>Un murloc chapardeur file avec ton appât${lost >= 2 ? `, et ta série de ${lost} s'arrête` : ''}. Le bon poisson disait : <b>${esc(target.fr)}</b>.</p><p class="small muted">Réécoute-le : <button class="btn ghost small" data-kmsay="${esc(target.km)}">🔊</button> <span class="km">${esc(target.km)}</span></p>`, [{ t: 'Zut !' }]);
  pondBack(c);
}
// Moulinet : garder la ligne dans la zone verte (appui = on enroule, relâché = la ligne file)
// Empêche toute sélection de texte / loupe iOS pendant un mini-jeu à appuis répétés
function noSelect(on) {
  const stop = e => e.preventDefault(), evs = ['selectstart', 'dblclick', 'contextmenu', 'gesturestart'];
  document.body.classList.toggle('noselect', on); window.getSelection?.().removeAllRanges();
  evs.forEach(k => document.addEventListener(k, stop, { passive: false }));
  return () => { document.body.classList.remove('noselect'); window.getSelection?.().removeAllRanges(); evs.forEach(k => document.removeEventListener(k, stop)); };
}
// Qualité du ferrage : le plus haut point atteint par la tension. Sortir un instant de la zone est permis (le poisson tire plus vite qu'un pouce).
// Mesuré avec une main simulée : parfait 1 fois sur 4 avec la première canne, plus d'1 fois sur 2 avec la troisième, à toutes les raretés.
const PERF = .2, BEAU = .4, GRADE = ['', 'Beau', 'Parfait'];
function reel(c, fish, target, evening) {
  const pond = $('.pui');
  pond.innerHTML = `<div class="natline"><b>Ferré !</b> Appuie sur « Enrouler » pour commencer. Garde l'aiguille dans la zone verte : appuie pour enrouler, relâche pour donner du mou. Tension avant le premier repère : <b>ferrage parfait</b>.</div>
    <div class="rpanel"><div class="reel"><div class="rzone"></div><div class="rneedle"></div></div><div class="rrow"><span>Prise</span><div class="rprog"><i></i></div></div><div class="rrow"><span>Tension</span><div class="rten rtmk"><i></i><u style="left:${PERF * 100}%"></u><u style="left:${BEAU * 100}%"></u></div><b class="rgrd" data-g="2">Parfait</b></div></div>`;
  $('[data-hook]').outerHTML = '<button class="btn block reelbtn" data-reel>🎣 Enrouler</button>';
  // le poisson (js/game.js, reelOf) : need = prise à remplir, zw = largeur de la zone, TUP = montée de la tension hors zone, SEG et VMAX = ses changements de cap et sa vitesse
  // la canne (rodOf) : prise et aiguille plus rapides, tension qui monte moins vite
  const { need, zone: zw, tens, cap: SEG, vit: VMAX, coup: AMP, tous: EVERY } = reelOf(fish), rod = rodOf(c), RSPD = 1 + rod.prise / 100, NSPD = 1 + rod.trait / 100, TUP = tens * (1 - rod.tens / 100);
  let zb = .5, zT = .5, zs = 0, nseg = .3, started = false;
  let dOff = 0, offT = 0, nd = EVERY, warn = null, top = 0, grade = 2;
  let pos = .5, vel = 0, hold = false, prog = 0, ten = 0, t0 = performance.now(), last = t0, zone = .5, done = false, creak = 0;
  const btn = $('[data-reel]'); $('[data-usebait]')?.closest('label').remove(); fitPond('[data-reel]');
  const unlock = noSelect(true);
  $$('[data-buybait],[data-sellfish]').forEach(x => x.style.visibility = 'hidden');   // pas de bouton piège à côté du moulinet
  const on = e => { e.preventDefault(); hold = true; if (!started) { started = true; t0 = last = performance.now(); btn.classList.remove('wait'); $('.reel')?.classList.remove('wait'); $('.pui .natline')?.classList.add('gone'); } }, off = () => { hold = false; };
  btn.classList.add('wait'); $('.reel').classList.add('wait');
  btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
  btn.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // ni double-tap zoom, ni loupe, ni sélection
  const end = () => { done = true; unlock(); };
  const step = now => {
    if (done) return;
    if (!started) { const z0 = $('.rzone'), n0 = $('.rneedle'); if (!z0) { end(); return; } z0.style.left = (.5 - zw / 2) * 100 + '%'; z0.style.width = zw * 100 + '%'; n0.style.left = '50%'; return requestAnimationFrame(step); }   // le ferrage ne démarre qu'au premier appui
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const tt = (now - t0) / 1000;
    // coup de queue : le bord de la zone clignote un tiers de seconde avant, du côté où le poisson va tirer
    if (warn === null && tt >= nd - .35) { warn = (Math.random() * 2 - 1) * AMP; if (Math.abs(warn - offT) > .08) $('.rzone')?.classList.add(warn > offT ? 'tird' : 'tirg'); }
    if (tt >= nd) { nd = tt + EVERY * (.7 + Math.random() * .6); offT = warn; warn = null; $('.rzone')?.classList.remove('tird', 'tirg'); if (Math.abs(offT) > .15) scene.yank(.6 + fish.rar * .15); }
    dOff += (offT - dOff) * Math.min(1, dt * 6);
    // nouveau cap : assez loin (jamais un « cap » sur place), arrêt net rare et bref ; cap atteint = on repart aussitôt
    const reached = zs > 0 && Math.abs(zT - zb) < .005;
    if (tt >= nseg || reached) {
      if (zs > 0 && !reached && Math.random() < .08) { zs = 0; nseg = tt + .25 + Math.random() * .3; }
      else { let n = 0; do zT = .18 + Math.random() * .64; while (Math.abs(zT - zb) < .2 && ++n < 8); zs = VMAX * (.45 + Math.random() * .55); nseg = tt + SEG * (.4 + Math.random() * .9); }
    }
    zb += Math.sign(zT - zb) * Math.min(Math.abs(zT - zb), zs * dt);
    const wob = .025 * Math.sin(tt * 2.7) + .015 * Math.sin(tt * 4.3 + 1);   // le poisson frétille toujours un peu
    zone = Math.max(.12, Math.min(.88, zb + dOff + wob));
    vel += (hold ? 1.6 : -1.3) * NSPD * dt; vel *= .92 ** (dt * 60); pos = Math.max(0, Math.min(1, pos + vel * dt * 2));
    const inZ = Math.abs(pos - zone) < zw / 2;
    prog = Math.max(0, Math.min(need, prog + (inZ ? dt * RSPD : -dt * .35)));
    if (tt > .4) { ten = Math.max(0, ten + (inZ ? -.45 : TUP) * dt); top = Math.max(top, ten); }
    const g = top <= PERF ? 2 : top <= BEAU ? 1 : 0; if (g !== grade) { grade = g; const b = $('.rgrd'); if (b) { b.dataset.g = g; b.textContent = GRADE[g]; } }
    const z = $('.rzone'), n = $('.rneedle'), p = $('.rprog i'), tg = $('.rten');
    if (!z) { end(); return; }
    tg.firstElementChild.style.width = ten * 100 + '%'; tg.classList.toggle('hot', ten > .7);
    if (ten > .7 && now - creak > 450) { creak = now; sfx('creak'); }
    if (ten >= 1) { end(); btn.disabled = true; $('.rpanel')?.classList.add('gone'); return snapLine(c, fish, target); }
    z.style.left = (zone - zw / 2) * 100 + '%'; z.style.width = zw * 100 + '%'; n.style.left = pos * 100 + '%'; n.classList.toggle('in', inZ); p.style.width = prog / need * 100 + '%';
    if (fish.rar >= 2 && Math.random() < dt * .5) scene.yank(.45);
    scene.fight({ zone, prog: prog / need, ten, inZ, hold });
    if (prog >= need) { end(); btn.disabled = true; $('.rpanel')?.classList.add('gone'); return landFish(c, fish, target, evening, grade); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// bonus révision : un mot raté bien entendu compte comme une bonne réponse (même si le fil casse ensuite)
function reviewBonus(c, target) {
  const extra = [];
  if (target.err && c.errors?.[target.err]) {
    c.errors[target.err]--;
    if (c.errors[target.err] <= 0) { delete c.errors[target.err]; extra.push('<p class="small">📖 Tu avais raté cette phrase en leçon. Bien reconnue : elle sort de ta liste d\'erreurs à revoir.</p>'); }
    else extra.push('<p class="small">📖 Tu avais raté cette phrase en leçon. Bien reconnue ! Reconnais-la encore une fois et elle sortira de ta liste d\'erreurs à revoir.</p>');
    extra.push(...chalTick(c, 'miss', 1));
  }
  return extra;
}
// Fil cassé : on perd le poisson (et l'appât / le lancer déjà consommés), mais pas la série ni le mot
async function snapLine(c, fish, target) {
  sfx('ko'); const f = profOf(c).fishing, extra = reviewBonus(c, target);
  if (fish.rar >= 3) f.lurk = fish.id;
  saveLocal(); await scene.snap();
  const rar = P().rarity[fish.rar];
  await modal(`<div class="catch gone">${fishSVG(fish.id)}</div><h2>Le fil casse !</h2><p>Un <b style="color:${rar[1]}">${esc(fish.name)}</b> t'échappe d'un coup de queue.</p>
    <p class="small">Le mot était juste : <span class="km">${esc(target.km)}</span> = ${esc(target.fr)}. Ta série ×${f.streak || 0} continue.</p>${fish.rar >= 3 ? '<p class="small" style="color:#ffd24a">Il rôde encore près du ponton… Il pourrait remordre à ton prochain lancer du matin.</p>' : ''}${extra.join('')}`, [{ t: 'Je l\'aurai !' }]);
  pondBack(c);
}
// la prise en grand, sur des rayons à la couleur de sa rareté
const fishBig = (f, shiny, col) => `<div class="catch ${shiny ? 'gold' : ''}" style="--rc:${shiny ? '#ffd24a' : col}"><i class="crays"></i>${fishSVG(f.id, { shiny })}</div>`;
async function landFish(c, fish, target, evening, grade) {
  const perfect = grade === 2;
  const f = profOf(c).fishing, J = f[JOF(fish)] = f[JOF(fish)] || {}, j = J[fish.id] = J[fish.id] || { n: 0, cm: 0, kg: 0, shiny: false, mn: 0 };
  const first = j.n === 0;
  const sk0 = f.sk; j.n++; if (!evening) j.mn = (j.mn || 0) + 1;
  // brillant : 4 % le matin (garanti à la 15e prise du matin), 1 % le soir ; deux fois plus avec le Chapeau porte-bonheur
  const hat = leg(c, 'fishing') ? 2 : 1, shiny = !j.shiny && (Math.random() < (evening ? .01 : .04) * hat || (!evening && j.mn >= 15 / hat));
  const lo = [0, .25, .5][grade] || 0, rnd = ([a, b]) => a + (lo + Math.random() * (1 - lo)) * (b - a), cm = Math.round(rnd(fish.cm)), kg = Math.round(rnd(fish.kg) * 100) / 100;
  const rec = cm > j.cm; if (rec) { j.cm = cm; j.kg = kg; }
  if (shiny) j.shiny = true;
  const twin = !fish.free && inspiRoll(c, 'fishing');
  if (!fish.free) c.bag['fish_' + fish.id] = (c.bag['fish_' + fish.id] || 0) + (twin ? 2 : 1);
  f.catches = (f.catches || 0) + 1;
  // points : moitié moins au-delà de 15 prises dans la journée
  // points : rien le soir (seuls les défis de Nat en donnent), moitié moins au-delà de 15 prises
  const col = fishCol(f.sk, fish), base = FCOL[col][2] + (first ? 2 : 0);
  if (!evening && base) skillUp(c, 'fishing', base);
  // série et frénésie
  f.streak = (f.streak || 0) + 1; const frenzy = f.streak % 5 === 0; if (frenzy) f.frenzy = true;
  const extra = [];
  if (frenzy) extra.push(`<p style="color:#ffd24a">🔥 <b>Frénésie !</b> ${f.streak} prises d'affilée : le prochain lancer a bien plus de chances de sortir un beau poisson.</p>`);
  if (twin) extra.push(`<p style="color:#c9a0ff">✨ <b>Inspiration !</b> Un deuxième ${esc(fish.name.toLowerCase())} mord à l'hameçon.</p>`);
  extra.push(...reviewBonus(c, target));
  if (perfect) { if (!evening && col < 3) skillUp(c, 'fishing', 2); extra.push(`<p style="color:#7fe08a">🎯 <b>Ferrage parfait !</b> La ligne est restée souple jusqu'au bout : tu sors un beau morceau.</p>`); }
  else if (grade === 1) extra.push('<p style="color:#9fd8ff">🎣 <b>Beau ferrage.</b> Pas de petit poisson au bout de cette ligne-là.</p>');
  if (fish.free) { const cu = (first ? 10000 : 2500) / (fish.rar >= 4 ? 1 : 2); c.copper += cu; extra.push(`<p style="color:#ffd24a">🌕 ${esc(fish.rel[1])} : <b>+${money(cu)}</b>.</p>`); }
  if (fish.id === 'keefer' && first) { c.copper += 10000; extra.push('<p style="color:#ffd24a">🏆 L\'<b>Ange de mer de Keefer</b> ! Tout Baie-du-Butin applaudit, et Keefer, très vieux, te glisse 1 pièce d\'or.</p>'); }
  if (fish.id === 'perche') {
    const cook = profOf(c).cooking; if (!cook.rec.includes('amok')) { cook.rec.push('amok'); extra.push('<p>📜 Nat Pagle, ému, te confie la recette de l\'<b>Amok royal d\'Angkor</b>.</p>'); }
    if (sunday() && !evening && !f.contest) { f.contest = true; profOf(c).titles.push(', Maître pêcheur'); extra.push('<p>🏆 <b>Tu remportes le Concours de pêche de Strangleronce !</b> Titre « Maître pêcheur » et le chapeau de Nat Pagle.</p>'); }
  }
  extra.push(...chalTick(c, fish.id, 1), ...chalTick(c, 'streak', f.streak, true), ...chalTick(c, 'many', 1), ...chalTick(c, 'days', dayKey()), ...chalTick(c, 'species', fish.id));
  if (fish.rar === 1) extra.push(...chalTick(c, 'unc', 1));
  if (evening) extra.push(...chalTick(c, 'eve', 1));
  if (perfect) extra.push(...chalTick(c, 'perfect', 1));
  if (cm > 50) extra.push(...chalTick(c, 'big', 1));
  if (fish.rar >= 2) extra.push(...chalTick(c, 'rare', 1));
  extra.push(...journalRewards(c), ...grandCheck(c));
  saveLocal();
  const rar = P().rarity[fish.rar];
  if (shiny || fish.rar >= 3) sfx('epic', .45);
  await scene.land(fish.id, { rar: fish.rar, col: rar[1], shiny, perfect });
  await modal(`${fishBig(fish, shiny, rar[1])}${shiny ? '<div class="shinyban">✦ SHINY ✦</div>' : ''}<h2 style="color:${rar[1]};margin-bottom:2px">${esc(fish.name)}${shiny ? ' <span class="shinytxt">shiny</span>' : ''}</h2><div class="center">${kmName(c, fish)}</div>
    <p class="small"><span style="color:${rar[1]}">${rar[0]}</span> ${colChip(sk0, fish)}</p><p><b>${cm} cm</b> · ${String(kg).replace('.', ',')} kg${rec && !first ? ' · <b style="color:var(--gold)">Nouveau record !</b>' : ''}${first ? ' · <b style="color:var(--gold)">Nouvelle espèce !</b>' : ''}</p>
    ${gainOf(c, 'fishing', sk0, evening && f.sk === sk0 ? 'Pêche du soir : pas de points' : f.sk > sk0 ? [first && 'nouvelle espèce : +2', perfect && !evening && col < 3 && 'ferrage parfait : +2'].filter(Boolean).join(' · ') : f.sk >= (f.artisan ? P().capArt : P().cap) ? `Au maximum${f.artisan ? '' : ' pour l\'instant'}` : 'Poisson gris : trop facile pour toi, plus de points')}<p class="small">🔥 Série ×${f.streak}</p>${extra.join('')}`, [{ t: fish.free ? fish.rel[0] : 'Au panier !' }]);
  await openPrize(); pondBack(c);
}
function journalRewards(c) {
  const f = profOf(c).fishing, J = f.journal, out = [], n = Object.keys(J).length, allShiny = P().fish.every(x => x.ng || J[x.id]?.shiny);
  const T = profOf(c).titles, ns = Object.keys(f.jsea || {}).length;
  if (ns >= 4 && !f.sea4) { f.sea4 = 1; c.bag.bait = (c.bag.bait || 0) + 5; f.golden = (f.golden || 0) + 1; out.push('<p>🎁 Quatre poissons de mer : <b>5 appâts et un Leurre doré</b>.</p>'); }
  if (ns >= P().sea.length && !T.includes(', Loup de mer')) { T.push(', Loup de mer'); out.push('<p>🎁 Toute la côte dans ton journal : titre <b>« Loup de mer »</b> !</p>'); }
  const nl = Object.keys(f.jlake || {}).length;
  if (nl >= 4 && !f.lake4) { f.lake4 = 1; c.bag.bait = (c.bag.bait || 0) + 5; f.golden = (f.golden || 0) + 1; out.push('<p>🎁 Quatre poissons du lac : <b>5 appâts et un Leurre doré</b>.</p>'); }
  if (nl >= P().lake.length && !T.includes(', Veilleur de lune')) { T.push(', Veilleur de lune'); out.push('<p>🎁 Tout le lac dans ton journal : titre <b>« Veilleur de lune »</b> !</p>'); }
  const nn = [...P().fish, ...P().sea, ...P().lake].filter(x => x.ng); if (nn.length && nn.every(x => f[JOF(x)]?.[x.id]) && !T.includes(', Pêcheur des deux mondes')) { T.push(', Pêcheur des deux mondes'); f.golden = (f.golden || 0) + 3; out.push('<p>🎁 Les six poissons que ton ancien héros n\'a jamais vus : titre <b>« Pêcheur des deux mondes »</b> et <b>trois Leurres dorés</b> !</p>'); }
  if (n >= 4 && !f.rod) { f.rod = true; out.push('<p>🎁 Journal : <b>Canne à pêche solide</b>, un lancer du matin de plus chaque jour.</p>'); }
  if (n >= 8 && !T.includes(", l'Ami des poissons")) { T.push(", l'Ami des poissons"); out.push('<p>🎁 Journal complet : titre <b>« l\'Ami des poissons »</b> !</p>'); }
  if (allShiny && !f.turtle) { f.turtle = true; T.push(', Chevaucheur de tortue'); out.push(`<p>🎁 Toutes les espèces en shiny : la <b>Canne de Nat Pagle</b> et la monture <b>Tortue de mer</b> (à choisir ${atStable(c)}) !</p>`); }
  return out;
}
// Coffres et épaves : des pièces et des matériaux de Bastion, de plus en plus beaux avec la Pêche
const LOT = { wood: [2, 3, 5, 7], stone: [1, 2, 3, 4], iron: [1, 2, 3, 4], scroll: [1, 1, 2, 3] };
async function haulLoot(c, s) {
  const t = fishTier(c), far = atSea(c) || onLake(c), chest = s.id === 'chest', bas = featOpen(c, 'bastion'), T = chest ? s.t[t] : s.t[far ? 1 : 0], G = [];
  if (chest) { const [a, b] = s.cp[t], n = Math.round((a + Math.random() * (b - a)) / 5) * 5; c.copper += n; G.push([bare('coins', '#ffd24a', 26), money(n)]); }
  if (bas) { let k = 'wood'; if (chest || far) { let r = Math.random(); for (const [m, p] of [['wood', .4], ['stone', .25], ['iron', .23], ['scroll', .12]]) { k = m; if (r < p) break; r -= p; } } const n = chest ? LOT[k][t] : Math.max(1, Math.ceil(LOT[k][t] / 2)), M = D.bastion.materials[k]; giveMats(c, { [k]: n }); G.push([bare(M.icon, M.color, 26), `${n} × ${M.name.toLowerCase()}`]); }
  else if (!chest) { const n = 20 + 20 * t; c.copper += n; G.push([bare('coins', '#ffd24a', 26), money(n)]); }
  if (chest && Math.random() < .25) { const n = 1 + (t > 1); c.bag.bait = (c.bag.bait || 0) + n; G.push([bare('f_lure', '#ff9a6a', 26), `${n} appât${n > 1 ? 's' : ''}`]); }
  saveLocal(); sfx(chest && t > 1 ? 'loot' : 'coin');
  await modal(`<div class="center">${ico(chest ? 'f_chest' : 'wood', chest ? ['#c9a57a', '#cfd3da', '#ffd24a', '#8fe0ff'][t] : '#c08a4a', 72)}</div><h2 class="center">${esc(T[0])}</h2><p class="center">${esc(T[1])}</p><div class="hlot">${G.map(([i, x]) => `<span>${i}<b>${x}</b></span>`).join('')}</div>`, [{ t: chest ? 'Superbe !' : 'Je prends' }]);
}
async function surprise(c, s) {
  if (s.id === 'boot') { sfx('ko'); await modal(`<div class="center">${ico('f_boot', '#9a8a70', 64)}</div><h2>${esc(s.name)}</h2><p>${esc(s.line)}</p>`, [{ t: 'Hmpf.' }]); }
  if (s.id === 'chest' || s.id === 'drift') { await haulLoot(c, s); }
  if (s.id === 'bottle') {
    const pool = talkPool(c), list = [...pool.phrase, ...pool.expr, ...pool.long]; if (list.length < 3) return surprise(c, P().surprises[0]);
    const m = shuffle(list)[0], opts = shuffle([m, ...shuffle(list.filter(x => x.fr !== m.fr)).slice(0, 2)]);
    const r = await modal(`<div class="center">${ico('f_bottle', '#8fdcff', 64)}</div><h2>${esc(s.name)}</h2><p>${esc(s.line)}</p><p class="km big">${esc(m.km)}</p>`, optBtns(opts.map(o => o.fr)));
    if (opts[r] === m) {
      const cu = [50, 200, 500, 1000][fishTier(c)]; c.copper += cu; const x0 = c.xp, m0 = c.voy?.mi || 0, L0 = levelOf(x0), lv0 = L0.level, up = addXP(c, Math.max(15 * XPK, Math.round((L0.need || 0) * .02))), cap = c.capCp || 0; c.capCp = 0; saveLocal(); sfx('ok');
      await modal(`<h2>Bien lu !</h2><p>Le message te rapporte <b>${money(cu + cap)}</b>${c.xp > x0 ? ` et <b>${xpf(c.xp - x0)} XP</b>` : (c.voy?.mi || 0) > m0 ? ` et <b>${Math.round(c.voy.mi - m0)} milles</b>` : ''}.</p>`, [{ t: 'Merci, inconnu !' }]);
      if (up) await UI.levelUp(c, lv0, up);
    }
    else { sfx('ko'); await modal(`<h2>Raté…</h2><p>Le message disait : <b>${esc(m.fr)}</b>.</p>`, [{ t: 'Dommage' }]); }
  }
  pondBack(c);
}
function journalView(c) {
  const J = profOf(c).fishing.journal, JS = profOf(c).fishing.artisan ? profOf(c).fishing.jsea || {} : null, JL = lakeOpen(c) ? profOf(c).fishing.jlake || {} : null, n = Object.keys(J).length, sh = P().fish.filter(x => !x.ng && J[x.id]?.shiny).length, F0 = P().fish.filter(x => !x.ng), NN = [...P().fish, ...P().sea, ...P().lake].filter(x => x.ng);
  const dex = (L, J) => L.map(f => { const j = J[f.id]; return `<button class="dexc ${j ? '' : 'unk'} ${j?.shiny ? 'shiny' : ''}" data-fish="${f.id}"><span class="dexf">${fishSVG(f.id, { shiny: j?.shiny })}</span><b>${j ? esc(f.name) : '???'}${f.ng ? ' <span style="color:var(--lilas)">✦</span>' : ''}</b>${j && f.km ? `<span class="km small">${esc(f.km)}</span>` : ''}<span class="small muted">${j ? `× ${j.n}` : P().rarity[f.rar][0]}</span>${(f.lvl || 1) > profOf(c).fishing.sk ? `<span class="fcol" style="--fc:#8a7a6a">🔒 Pêche ${f.lvl}</span>` : colChip(profOf(c).fishing.sk, f)}</button>`; }).join('');
  page(c, `<button class="btn ghost small" data-fback>← Ponton</button>
    ${headCard(ico('j_fish', '#5fb3ff', 48), 'Journal de pêche', `${n}/${P().fish.length} espèces · ${sh}/${F0.length} shiny`, { bar: n / P().fish.length * 100, col: '#5fb3ff' })}
    ${(nx => nx ? `<div class="todos jnx"><b>Prochaine récompense</b><span class="small">${nx.n === 'shiny' ? `${sh}/${F0.length} ✨` : `${n}/${nx.n}`} · ${esc(nx.name)}${nx.desc ? ` <span class="muted">(${esc(nx.desc)})</span>` : ''}</span></div>` : '')(P().journal.find(r => !(r.n === 'shiny' ? sh >= F0.length : n >= r.n)))}
    <details class="atouts small"><summary>🎁 Toutes les récompenses</summary><div class="rewards">${P().journal.map(r => { const ok = r.n === 'shiny' ? sh >= F0.length : n >= r.n; return `<div class="rw ${ok ? 'ok' : ''}">${ok ? '✓' : r.n === 'shiny' ? `${sh}/${F0.length} ✨` : `${n}/${r.n}`} ${esc(r.name)}${r.desc ? ` <span class="muted">(${esc(r.desc)})</span>` : ''}</div>`; }).join('')}${NN.length ? (k => `<div class="rw ${k >= NN.length ? 'ok' : ''}">${k >= NN.length ? '✓' : `${k}/${NN.length}`} Titre « Pêcheur des deux mondes » et trois Leurres dorés <span class="muted">(les six poissons marqués ✦)</span></div>`)(NN.filter(x => profOf(c).fishing[JOF(x)]?.[x.id]).length) : ''}</div></details>
    ${JL ? `<h3 style="margin:10px 0 6px">🌙 Lac Elune'ara · ${Object.keys(JL).length}/${P().lake.length}</h3><div class="dex">${dex(P().lake, JL)}</div>` : ''}${JS ? `<h3 style="margin:10px 0 6px">🌊 Côte de Strangleronce · ${Object.keys(JS).length}/${P().sea.length}</h3><div class="dex">${dex(P().sea, JS)}</div><h3 style="margin:14px 0 6px">Le ponton</h3>` : ''}
    <div class="dex">${dex(P().fish, J)}</div><p class="small muted">● orange : points bonus · jaune : points normaux · vert : moitié · gris : plus de points. Un poisson au-dessus de ta Pêche ne mord pas encore.</p>${UI.ngFish(c)}`);
  $('[data-fback]').onclick = () => fishingView(c);
  $$('[data-fish]').forEach(b => b.onclick = () => {
    const f = allFish().find(x => x.id === b.dataset.fish), j = (f.lake ? JL || {} : f.sea ? JS || {} : J)[f.id], rar = P().rarity[f.rar];
    if (!j) return modal(`<div class="catch unk">${fishSVG(f.id)}</div><h2>???</h2><p class="small" style="color:${rar[1]}">${rar[0]}</p><p class="muted">Pas encore pêché.</p>`, [{ t: 'OK' }]);
    const dishes = P().dishes.filter(d => d.main[0] === 'fish' && d.main[1] === f.id), known = [...profOf(c).cooking.rec, ...(profOf(c).cooking.her || [])];
    modal(`${fishBig(f, j.shiny, rar[1])}<h2 style="color:${rar[1]};margin-bottom:2px">${esc(f.name)}${j.shiny ? ' ✨' : ''}</h2><div class="center">${kmName(c, f)}</div><p class="small" style="color:${rar[1]}">${rar[0]}</p>
      <p>${esc(f.lore)}</p>${f.nuit ? '<p class="small" style="color:#b8c8ff">🌙 Il mord bien mieux le soir.</p>' : ''}<p class="small">Pris : <b>${j.n}</b> · record : <b>${j.cm} cm</b>, ${String(j.kg).replace('.', ',')} kg${j.shiny ? ' · version shiny obtenue' : ''}</p>
      <p class="small"><b>En cuisine :</b> ${f.free ? 'jamais : on le laisse repartir' : dishes.map(d => known.includes(d.id) || (profOf(c).cooking.sk >= d.lvl && !d.drop && !d.gift) ? esc(d.name) : '???').join(', ') || '—'}</p>`, [{ t: 'Fermer' }]);
  });
}

/* ============ Cuisine : le fourneau ============ */
// Entrée d'un donjon sans plat en cours : manger un plat prêt, ou aller cuisiner
export function dungeonFoodHTML(c) {
  if (!featOpen(c, 'cook')) return ''; const on = activeDish(c), cur = on && dishById(on.id);
  if (cur && on.left > 0) return `<div class="panel dishon">${dimg(cur, 46)}<div><b>${esc(cur.name)}</b>${on.fin ? FIN : ''} <span class="small muted">· encore ${on.left} séance${on.left > 1 ? 's' : ''}</span><div class="small">${esc(dishEff(cur, on.fin))}</div></div></div>`;
  const ready = P().dishes.filter(d => !d.bg && c.bag['dish_' + d.id] > 0), can = cookable(c).filter(d => !d.bg);
  if (!ready.length && !can.length) return '';
  return `<div class="panel dishon" style="display:block"><p class="small"><b>Pas rassasié.</b> Un plat tient ${dishLen(c)} séances : juste ce qu'il faut pour un donjon.</p><div class="row" style="gap:8px;flex-wrap:wrap">${ready.map(d => `<button class="qdish" data-qeat="${d.id}">${dimg(d, 40)}<span><b>${esc(d.name)}</b><small>${esc(dishEff(d, fineN(c, d)))}</small></span><em>${c.bag['dish_' + d.id]}</em></button>`).join('')}${can.length ? '<button class="btn ghost small" data-gocook>Aller cuisiner</button>' : ''}</div></div>`;
}
export function wireDungeonFood(c, again) {
  // toucher un plat rappelle son effet ; on ne mange qu'après avoir confirmé
  $$('[data-qeat]').forEach(b => b.onclick = async () => { const d = dishById(b.dataset.qeat), ck = profOf(c).cooking, n = c.bag['dish_' + d.id] || 0, ses = dishLen(c); if (!(n > 0)) return;
    if (await modal(`<div class="dishtop">${dishSVG(d.id)}</div><h2 class="center" style="margin-bottom:2px">${esc(d.name)}</h2>${d.km ? `<div class="center">${kmName(c, d)}</div>` : ''}${fineN(c, d) ? `<p class="center">${FIN}</p>` : ''}<p class="center dsheff">${esc(dishEff(d, fineN(c, d)))}</p><p class="small muted center">Pendant ${ses + (fineN(c, d) && fineLonger(d) ? 1 : 0)} séances. ${n > 1 ? `Il t'en reste ${n}.` : 'C\'est le dernier.'}</p>`, [{ t: 'Manger' }, { t: 'Pas maintenant', c: 'ghost' }]) !== 0) return;
    eatOne(c, d); saveLocal(); sfx('heal'); again(); popAt(b, `😋 <b>${esc(d.name)}</b><br>Rassasié pour ${ck.active.left} séances`, 'eat'); });
  $('[data-gocook]')?.addEventListener('click', () => { KV = { tab: 'home', carnet: null }; cookingView(c); });
}
const mainName = d => d.main[0] === 'fish' ? allFish().find(f => f.id === d.main[1]).name : P().mats[d.main[1]].name;
const mainKey = d => d.main[0] === 'fish' ? 'fish_' + d.main[1] : d.main[1];
const PANTRY_BASE = 10;   // garde-manger : 10 plats prêts au maximum (+2 avec la réputation de l'auberge)
const FIN = '<span class="finb">mitonné</span>';   // plat maitrisé, cuisiné à la main
// manger : les plats mitonnés d'abord ; vendre ou livrer prend les autres (le compte des mitonnés ne dépasse jamais le stock)
const eatOne = (c, d) => { const ck = profOf(c).cooking, f = fineN(c, d) > 0; if (f) ck.fin[d.id] = fineN(c, d) - 1; c.bag['dish_' + d.id]--; ck.active = { id: d.id, left: dishLen(c) + (f && fineLonger(d) ? 1 : 0), ...(f ? { fin: 1 } : {}), ...(d.fx.costume ? { co: Math.random() < .5 ? 'pirate' : 'ninja' } : {}) }; return f; };
const pantryMax = c => PANTRY_BASE + (profOf(c).cooking.pantryPlus || 0) + (profOf(c).cooking.icebox ? 2 : 0) + (D.effort?.miles.some(m => m.shard === 'r' && (c.we?.n || 0) >= m.n) ? 2 : 0);   // +2 avec le carnet « Marais et savanes »
const pantryN = c => P().dishes.reduce((n, d) => n + (c.bag['dish_' + d.id] || 0), 0);
const dishPrice = d => 25 + 5 * Math.floor(d.lvl / 5);   // revente au marchand (pc) : toujours sous le pourboire d'une commande sans faute (tipOf)
// rareté du poisson d'un plat (0 à 4) ; une viande ou une pâte compte 0
export const dishRar = d => d.main[0] === 'fish' ? allFish().find(f => f.id === d.main[1])?.rar || 0 : 0;
const BOOK = () => P().dishes.filter(d => !d.secret);   // le Banquet, recette secrète, n'entre pas dans le livre à remplir
const BOOK1 = () => BOOK().filter(d => !d.art && !d.ng);          // le premier livre, sans les carnets d'Artisan : celui de la Toque
const PAN = c => Object.keys(P().pantry).filter(k => P().pantry[k][2] !== 1 || profOf(c).cooking.artisan);   // l'épicerie d'Artisan n'arrive qu'avec la formation
export function known(c, d) { const ck = profOf(c).cooking; if (d.secret) return !!ck.toque && (!c.ng || ck.sk >= d.lvl); return ck.rec.includes(d.id) || (d.cost === 0 && !d.drop && !d.gift && ck.sk >= d.lvl - 1); }   // la recette de départ est offerte
function cookable(c) { return P().dishes.filter(d => known(c, d) && (c.bag[mainKey(d)] || 0) > 0); }
// Un plat « utile » : une étoile ou un point à gagner, ou une caisse de l'Effort de guerre qui l'attend. Lui seul allume la pastille.
const useful = (c, d) => stars(c, d) < 3 || !d.bg && fishCol(profOf(c).cooking.sk, d) < 3 && profOf(c).cooking.sk < topOf(c, 'cooking') || !!UI.effortNeed?.(c, 'dish_' + d.id);
/* ---------- Les fourneaux : ardoise du jour, carnets par région, fiche d'un plat ---------- */
// Étoiles : une par plat sans faute, trois au plus. À trois étoiles, le plat est maitrisé et se prépare en fournée.
const STYLES = { pot: ['Marmite', 'k_pot', 'lire et doser'], grill: ['Gril', 'k_fire', 'écouter et agir'], mortar: ['Mortier', 'k_mortar', 'écrire l\'ingrédient'], wok: ['Wok', 'k_wok', 'remettre dans l\'ordre'] };
const styleOf = d => STYLES[d.style] ? d.style : 'pot';
// Difficulté d'un plat selon ses étoiles : 0, 1 ou 2. Maitrisé, il reste au plus dur : c'est le prix d'un plat mitonné.
// Ces phrases sont affichées sur la fiche : elles décrivent les réglages des quatre gestes (contrôle : tests/t_etoiles.py)
const lvD = (c, d) => Math.min(2, stars(c, d));
const LVD = {
  pot: (s, n) => [`${n} ingrédients à doser, quantités en chiffres.`, `${n} ingrédients, quantités en lettres. Plus aucun compteur : à toi de retenir ce que tu as versé.`, 'Quantités en lettres, aucun compteur, et le chef laisse un mot : deux changements à appliquer à la recette.'][s],
  grill: s => ['8 ordres, un geste à la fois.', '7 ordres, dont 4 doubles : écoute jusqu\'au bout, puis fais les deux gestes de mémoire.', '6 ordres, dont 3 doubles et 2 triples à retenir en entier, avec moins de temps pour réagir.'][s],
  mortar: (s, n) => [`${n} mots à écrire, avec la voix et leur nom en français.`, `${n} mots donnés à l'oreille, sans leur nom en français, avec plus de pièges.`, `${n} mots à écrire de mémoire : juste leur nom en français, sans la voix, avec plus de pièges.`][s],
  wok: s => ['4 consignes à remettre dans l\'ordre.', '5 consignes, avec deux mots en trop dans chacune.', '6 consignes, avec trois mots en trop dans chacune.'][s]
};
export const lvTextD = (c, d, s = lvD(c, d)) => LVD[styleOf(d)](s, 1 + d.pantry.length);
const lvHTMLD = (c, d) => { const s = lvD(c, d); return `<p class="small center crlv"><b>Difficulté <span aria-label="${s + 1} sur 3">${[0, 1, 2].map(i => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</span></b>${esc(lvTextD(c, d))}</p>`; };
function stars(c, d) {
  const b = profOf(c).cooking.book[d.id]; if (!b) return 0;
  if (b.st == null) b.st = b.star ? Math.min(3, Math.max(1, b.n || 1)) : 0;   // anciennes sauvegardes : l'étoile obtenue et les plats déjà cuisinés comptent
  return b.st;
}
const starHTML = n => `<span class="cstars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
export const have = (c, d) => c.bag[mainKey(d)] || 0;
const room = c => pantryMax(c) - pantryN(c);
const learnable = (c, d) => !known(c, d) && !profOf(c).cooking.her?.includes(d.id) && !d.drop && !d.gift && !d.secret && profOf(c).cooking.sk >= d.lvl && (!d.art || !!profOf(c).cooking.artisan);
export const batchTop = c => profOf(c).cooking.knife ? 8 : profOf(c).cooking.oven ? 5 : 3;   // Couteau d'arcanite, Four nain
const batchMax = (c, d) => Math.max(0, Math.min(batchTop(c), have(c, d), room(c)));
const srcOf = (c, d) => { if (d.main[0] !== 'fish') return whereLine(c, d.main[1]); const f = allFish().find(x => x.id === d.main[1]); return `à la pêche, ${waterName(f)}` + (profOf(c).fishing.sk < f.lvl ? `, dès ${f.lvl} points` : ''); };
const carnetOf = id => P().carnets.find(x => x.id === id);
const inCarnet = (c, id) => P().dishes.filter(d => d.carnet === id && (!d.secret || known(c, d)));
// Récompense d'un carnet : tous ses plats cuisinés au moins une fois (la recette secrète ne compte pas)
function carnetRewards(c) {
  const ck = profOf(c).cooking, T = profOf(c).titles, out = [];
  ck.carn = ck.carn || {};
  P().carnets.filter(x => !x.soon && !ck.carn[x.id]).forEach(x => {
    if (!BOOK().filter(d => d.carnet === x.id).every(d => ck.book[d.id]?.n)) return;
    ck.carn[x.id] = 1; ck[x.fx] = true; if (x.title && !T.includes(x.title)) T.push(x.title); c.copper += 1000;
    out.push(`<p style="color:#ffd24a">📖 Carnet « ${esc(x.name)} » complet : <b>${esc(x.reward)}</b> (${esc(x.desc)}) et 10 pa.</p>`);
  });
  return out;
}
// Le plat le plus utile contre le prochain boss, selon sa mécanique
const VS = [
  [['nova', 'slowpain', 'sleep', 'sands', 'shuffle', 'hounds', 'fade', 'fireball', 'fog', 'heat', 'flames', 'livebomb', 'gaze', 'frog', 'edict', 'decoy', 'queue'], ['lutjan', 'nagenuit', 'kuyteav', 'samlor', 'banhchok', 'mangue', 'papillote'], 'contre le chrono'],
  [['weakness', 'crush', 'stackpoison', 'chain', 'devour', 'frenzy', 'static', 'zombies', 'shrink', 'ice', 'paralyze', 'root', 'taunt', 'deathword', 'cleaver', 'pack', 'bars', 'bleed', 'exam', 'phases', 'net', 'drunk'], ['cotelettes', 'moustachu', 'araignee', 'chakhnhei', 'mangue', 'papillote', 'truite'], 'pour adoucir les erreurs'],
  [['poison', 'gas', 'slick', 'surge', 'plague', 'thorns', 'totem', 'stoneskin', 'armor', 'shell', 'adds', 'pylons', 'crystal', 'adrenaline', 'bubble'], ['cotelettes', 'nagenuit', 'omelette', 'bobor', 'loup', 'amok', 'crabe', 'truite', 'ouest', 'chili'], 'pour tenir longtemps']
];
const ANYDISH = ['maman', 'boulettes', 'ansom', 'riviere', 'satay', 'khor', 'vapeur', 'courge', 'cotelettes', 'loup', 'omelette', 'tubercule', 'curry', 'nagenuit', 'chakdao', 'kuyteav', 'ailes', 'mangue', 'bobor', 'araignee', 'palourdes', 'porc', 'prahok', 'amok', 'truite', 'murloc', 'loklak', 'ouest', 'crabe', 'chili', 'lutjan', 'moustachu', 'papillote', 'samlor', 'banhchok', 'chakhnhei', 'saumon', 'goujons'];
function slate(c) {
  const ck = profOf(c).cooking, used = new Set(), out = [], put = (d, tag, why, col) => { if (d && !used.has(d.id)) { used.add(d.id); out.push({ d, tag, why, col }); return true; } return false; };
  const all = P().dishes.filter(d => !d.bg), can = all.filter(d => known(c, d) && have(c, d) > 0);
  // 1. progresser : la recette qui rapporte le plus de points
  const pts = d => [2, 1, .5, 0][fishCol(ck.sk, d)] + (ck.book[d.id]?.n ? 0 : 3);
  const up = [...can, ...all.filter(d => learnable(c, d))].filter(d => pts(d) > 0).sort((a, b) => pts(b) - pts(a) || b.lvl - a.lvl)[0];
  if (up) put(up, learnable(c, up) ? 'À apprendre' : 'Progresser', learnable(c, up) ? `Nouvelle recette · ${money(up.cost)}` : `Cuisine +${Math.max(1, Math.floor(pts(up)))}${ck.book[up.id]?.n ? '' : ' · première fois'}`, '#ff8a3a');
  // 2. le prochain boss
  const b = UI.nextBoss?.(c), v = b && VS.find(x => x[0].includes(b.mechanic?.id)), ready = d => (c.bag['dish_' + d.id] || 0) > 0;
  const best = [...(v ? v[1] : []), ...ANYDISH].map(dishById).find(d => d && known(c, d) && !used.has(d.id) && (ready(d) || have(c, d)));
  if (best) put(best, 'Prochain boss', b ? `${v && v[1].includes(best.id) ? v[2][0].toUpperCase() + v[2].slice(1) : 'Utile'} · ${b.name}` : 'Utile en donjon', '#5fb3ff');
  // 3. le défi : la prochaine étoile
  const ch = can.filter(d => stars(c, d) < 3 && !used.has(d.id)).sort((x, y) => stars(c, y) - stars(c, x) || y.lvl - x.lvl)[0];
  if (ch) { const m = 3 - stars(c, ch); put(ch, 'Défi', `Encore ${m} étoile${m > 1 ? 's' : ''} pour le maitriser`, '#ffd24a'); }
  // de quoi compléter : un plat à finir dont il manque l'ingrédient
  all.filter(d => known(c, d) && !have(c, d) && stars(c, d) < 3).sort((x, y) => stars(c, y) - stars(c, x) || x.lvl - y.lvl).forEach(d => { if (out.length < 3) put(d, 'À trouver', `${mainName(d)} : ${srcOf(c, d)}`, '#9a9a9a'); });
  return out;
}
const dot = (sk, d) => `<i class="cdot" style="background:${FCOL[fishCol(sk, d)][1]}"></i>`;
const slateHTML = (c, x) => `<button class="card slate" data-dsh="${x.d.id}" style="--sc:${x.col}">${dimg(x.d, 54)}<span class="grow"><b>${esc(x.d.name)}</b> ${starHTML(stars(c, x.d))}<span class="small muted">${esc(x.why)}</span></span><span class="stag">${esc(x.tag)}</span></button>`;
let KV = { tab: 'home', carnet: null };
// La scène animée : qui cuisine, avec quoi, à quelle heure. Les gestes du jeu la font bouger, elle ne décide de rien.
const CHEF = { A: { race: 'dwarf', sex: 'm', name: 'Daryl Riknussan' }, H: { race: 'troll', sex: 'f', name: 'Zamja' } }, KEEP = { A: { race: 'human', sex: 'f', name: 'Aubergiste Allison' }, H: { race: 'tauren', sex: 'f', name: 'Aubergiste Abeqwa' } };
const guest = (c, who) => ({ race: 'human', sex: 'm', ...(fac(c) === 'H' ? { race: /Gargal/.test(who) ? 'orc' : 'tauren', sex: /Kawnie/.test(who) ? 'f' : 'm' } : { sex: /Maybell|Mère/.test(who) ? 'f' : 'm' }), ...(D.npcs?.[who] || {}), name: who });
const GTINT = ['#5a7a9a', '#8a5a3a', '#6a7a3a', '#8a3a4a', '#5a4a7a', '#3a7a6a'];
export const heroWho = c => ({ race: c.race || 'human', sex: c.sex, name: `peuple-${c.race}-${c.sex}`, mask: costume(c) });
const dayTime = () => { const h = new Date().getHours(); return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; };
const ingCol = k => ING[k]?.[1] || mainOf(k)?.color || '#ffffff';
const kit = (c, mode, x = {}) => kitchen.mount($('[data-kit]'), { mode, hero: heroWho(c), fac: fac(c), tint: D.classes.classes[c.cls]?.color, apron: !!profOf(c).cooking.apron, toque: !!profOf(c).cooking.toque, chef: CHEF[fac(c)], keeper: KEEP[fac(c)], time: dayTime(), still: c.opts?.fx === false, col: ingCol, ...x });
const stampAt = (ok, perfect, ms) => setTimeout(() => $('[data-kit]')?.insertAdjacentHTML('beforeend', `<div class="stamp ${ok ? 'win' : 'fail'}">${ok ? (perfect ? 'Parfait !' : 'Servi !') : 'Raté…'}</div>`), ms);
const until = ms => new Promise(r => setTimeout(r, ms));
// Depuis une caisse de l'Effort de guerre : droit à la fiche du plat, ou au Secourisme pour un bandage
export function openDish(c, k) {
  if (!k.startsWith('dish_')) { firstAidView(c); $(`[data-craft="${k}"]`)?.closest('.btl')?.scrollIntoView({ block: 'end' }); return; }
  const d = dishById(k.slice(5)); KV = { tab: 'home', carnet: d.carnet }; cookingView(c); return dishSheet(c, d);
}
function mamaPot(c) {
  const ck = profOf(c).cooking; if (!c.ng) return '';
  if ((c.ng.story?.finA || c.ng.story?.finB) && !ck.rec.includes('maman')) { ck.rec.push('maman'); saveLocal(); return `<p>📜 La dernière page du cahier n'était pas perdue : quelqu'un la gardait. Recette retrouvée : <b>${esc(dishById('maman').name)}</b>.</p>`; }
  if (!ck.marmite || ck.mama === dayKey() || pantryN(c) >= pantryMax(c)) return '';
  const L = P().dishes.filter(d => d.ng && ck.book[d.id]?.n), d = shuffle(L)[0]; if (!d) return ''; ck.mama = dayKey(); c.bag['dish_' + d.id] = (c.bag['dish_' + d.id] || 0) + 1; saveLocal();
  return `<div class="dishtop">${dishSVG(d.id)}</div><p class="center">La marmite de maman était encore tiède ce matin : <b>${esc(d.name)}</b> t'attend au garde-manger.</p>`;
}
function cookingView(c) {
  const pot0 = mamaPot(c); if (pot0) setTimeout(() => modal(`<h2>Le cahier brûlé</h2>${pot0}`, [{ t: 'Merci' }]).then(() => { if ($('[data-ktab]')) keepY(() => cookingView(c)); }), 250);
  const late = [...carnetRewards(c), ...grandCheck(c)];
  if (late.length) { saveLocal(); setTimeout(() => modal(`<h2>Carnets de recettes</h2>${late.join('')}`, [{ t: 'Merci, chef !' }]), 200); }
  if (KV.carnet) return carnetView(c, KV.carnet);
  const inn = innOrders(c), left = inn.list.filter(o => !o.done).length;
  page(c, `${backBtn}${headHTML('cooking', c)}
    <div class="kstage strip" data-kit></div>
    <div class="seg" role="tablist" style="--fc:#8f4a14"><button class="${KV.tab === 'home' ? 'on' : ''}" data-ktab="home">Mes fourneaux</button><button class="${KV.tab === 'inn' ? 'on' : ''}" data-ktab="inn">L'auberge${left ? ` · ${left}` : ''}</button></div>
    ${KV.tab === 'inn' ? innHTML(c) || '<div class="panel"><p class="muted">Apprends une première recette : l\'auberge te confiera alors des commandes.</p></div>' : homeHTML(c)}`);
  if (KV.tab === 'inn') kit(c, 'inn', { guests: inn.list.map((o, i) => ({ who: guest(c, o.who), d: o.d, done: o.done, tint: GTINT[i % 6] })) });
  else kit(c, 'home', { stock: P().dishes.filter(d => c.bag['dish_' + d.id] > 0).map(d => d.id) });
  wireBack(); wireArt(c);
  wireHead('cooking', c);
  $$('[data-ktab]').forEach(b => b.onclick = () => { KV.tab = b.dataset.ktab; cookingView(c); });
  $$('[data-order]').forEach(b => b.onclick = () => { const o = innOrders(c).list[+b.dataset.order]; if (o && !o.done) stove(c, dishById(o.d), o); });
  $$('[data-carnet]').forEach(b => b.onclick = () => { KV.carnet = b.dataset.carnet; cookingView(c); });
  $('[data-book]')?.addEventListener('click', () => bookView(c)); UI.wireNgBook(c);
  wireDish(c);
}
function homeHTML(c) {
  const ck = profOf(c).cooking, ad = activeDish(c), cur = ad && dishById(ad.id), bagged = P().dishes.filter(d => c.bag['dish_' + d.id] > 0), full = room(c) <= 0, S = slate(c);
  return `${cur ? `<div class="dishon" style="margin:0 0 10px">${dimg(cur, 58)}<div><b>${esc(cur.name)}</b>${ad.fin ? FIN : ''} <span class="small muted">· encore ${ad.left} séance${ad.left > 1 ? 's' : ''}</span><div class="small">${esc(dishEff(cur, ad.fin))}</div></div></div>` : ''}
    <div class="panel"><h3>L'ardoise du jour</h3>${full ? '<p class="small" style="color:#ff8a6a">Garde-manger plein : mange ou vends un plat avant de cuisiner.</p>' : ''}<div class="list">${S.map(x => slateHTML(c, x)).join('') || '<p class="muted small">Il te manque des ingrédients : va pêcher, ou gagne-les en quête et en combat.</p>'}</div>
    ${bagged.length ? `<div class="larder"><span class="small muted">Garde-manger ${pantryN(c)}/${pantryMax(c)}</span><div class="chips">${bagged.map(d => `<button class="chip" data-dsh="${d.id}">${dimg(d, 32)} ${esc(d.name)} × ${c.bag['dish_' + d.id]}</button>`).join('')}</div></div>` : ''}</div>
    ${artHTML(c)}<div class="panel"><h3>Mes carnets de recettes</h3><div class="carnets">${P().carnets.filter(x => !x.art || ck.artisan).sort((a, b) => !!b.ng - !!a.ng).map(x => {
      if (x.soon) return `<div class="carnet soon">${bare(x.icon, '#6a5f50', 26)}<b>${esc(x.name)}</b><span class="small muted">${esc(x.soon)}</span></div>`;
      const L = BOOK().filter(d => d.carnet === x.id), n = L.filter(d => ck.book[d.id]?.n).length, st = L.reduce((a, d) => a + stars(c, d), 0), neu = L.filter(d => learnable(c, d)).length;
      return `<button class="carnet ${n === L.length ? 'full' : ''}" data-carnet="${x.id}">${bare(x.icon, n === L.length ? '#ffd24a' : '#c9a57a', 26)}<b>${esc(x.name)}</b><span class="small muted">${n}/${L.length} plats · ${st}/${L.length * 3} ★</span>${bar(n, L.length, '#ffb03a')}${neu ? `<em class="neu">${neu} à apprendre</em>` : ''}</button>`;
    }).join('')}${UI.ngBook(c)}</div><button class="btn ghost small block" data-book style="margin-top:10px">Récompenses de cuisine</button></div>`;
}
// La formation d'Artisan : un cuisinier de passage, trois carnets, neuf produits d'épicerie
const COOK_COST = 20000;
function artHTML(c) {
  const ck = profOf(c).cooking; if (ck.artisan || !actTwo(c)) return '';
  const A = P().profs.cooking.art, w = A.who[fac(c)];
  return `<div class="panel small seap">${bare('p_cooking', '#ffb03a', 20)} <b>La Cuisine d'Artisan</b> : ${ck.sk >= 150 ? `${esc(w)} est de passage, avec trois carnets neufs, tachés de sauce : quinze plats, neuf produits d'épicerie, et une Cuisine jusqu'à 300.<button class="btn block small" data-kart style="margin-top:8px">Formation d'Artisan (${ck.vet ? 'offerte' : money(COOK_COST)})</button>` : `${esc(w)} passera à Cuisine 150 (tu es à ${ck.sk}) : trois carnets de plus, et une Cuisine jusqu'à 300.`}</div>`;
}
const wireArt = c => $('[data-kart]')?.addEventListener('click', async () => {
  const A = P().profs.cooking.art, w = A.who[fac(c)], n = D.npcs?.[w] || {}; if (!profOf(c).cooking.vet && !learnCost(c, COOK_COST)) return; profOf(c).cooking.artisan = 1; herSync(c); saveLocal(); sfx('lvl');
  await modal(`<div class="center">${portrait(n, w, { size: 104 })}</div><h2 class="center">Artisan cuisinier</h2><p><b>${esc(w)}</b> : ${esc(A.say[fac(c)])}</p><p class="small">Trois nouveaux carnets, et une épicerie plus grande : ${Object.values(P().pantry).filter(x => x[2] === 1).map(x => `<span class="km">${esc(x[0])}</span> ${esc(x[1])}`).join(', ')}.</p>`, [{ t: 'À table !' }]); cookingView(c);
});
function carnetView(c, id) {
  const x = carnetOf(id), ck = profOf(c).cooking, done = !!ck.carn?.[id], L = inCarnet(c, id).sort((a, b) => a.lvl - b.lvl);
  page(c, `<button class="btn ghost small" data-cback>← Cuisine</button><div class="panel"><h3>${bare(x.icon, '#ffd24a', 24)} ${esc(x.name)}</h3>
    <p class="small ${done ? '' : 'muted'}">${done ? '✓ ' : 'Tous les plats cuisinés : '}<b>${esc(x.reward)}</b> <span class="muted">(${esc(x.desc)})</span></p>
    <div class="dishes">${L.map(d => { const k = known(c, d), hid = (d.drop || d.gift) && !k && !ck.her?.includes(d.id), S = STYLES[styleOf(d)];
      return `<button class="dtile ${k ? '' : 'unk'} ${stars(c, d) === 3 ? 'gold' : ''}" data-dsh="${d.id}">${k && !d.bg ? dot(ck.sk, d) : ''}${dimg(d, 92, k ? '' : 'unk')}<b>${hid ? '???' : esc(d.name)}</b>${k ? starHTML(stars(c, d)) : `<span class="small ${learnable(c, d) ? 'neu' : 'muted'}">${hid ? 'secrète' : learnable(c, d) ? 'à apprendre' : `Cuisine ${d.lvl}`}</span>`}<span class="small muted dst">${bare(S[1], '#a98c62', 15)} ${S[0]}${k ? ` · ${have(c, d)} en stock` : ''}</span></button>`; }).join('')}</div></div>`);
  $('[data-cback]').onclick = () => { KV.carnet = null; cookingView(c); };
  wireDish(c);
}
const wireDish = c => $$('[data-dsh]').forEach(b => b.onclick = () => dishSheet(c, dishById(b.dataset.dsh), b));
// Fiche d'un plat : tout ce qu'on peut en faire, au même endroit
async function dishSheet(c, d) {
  const ck = profOf(c).cooking, k = known(c, d), hid = (d.drop || d.gift) && !k && !ck.her?.includes(d.id), st = stars(c, d), n = c.bag['dish_' + d.id] || 0, S = STYLES[styleOf(d)], B = [], act = [];
  const add = (t, f, cl) => { B.push({ t, c: cl }); act.push(f); };
  if (hid) return modal(`<div class="center">${dimg(d, 150, 'unk')}</div><h2>???</h2><p class="muted"><i>${esc(d.hint)}</i></p>`, [{ t: 'Fermer' }]);
  const free = room(c) > 0, has = have(c, d) > 0, bm = batchMax(c, d), need = UI.effortNeed?.(c, 'dish_' + d.id);
  if (need && n) add(`Porter à la caisse ${need.i + 1}`, () => UI.effortPut(c, 'dish_' + d.id, need.i));
  if (k && has && free) {
    if (st >= 3) { add(bm > 1 ? `Fournée × ${bm}` : 'Préparer', () => batch(c, d, bm)); add('Mitonner à la main', () => cook(c, d), 'ghost'); }
    else add('Cuisiner', () => cook(c, d));
  }
  if (learnable(c, d)) add(`Apprendre (${money(d.cost)})`, () => { if (!learnCost(c, d.cost)) return; ck.rec.push(d.id); saveLocal(); sfx('coin'); keepY(() => cookingView(c)); return dishSheet(c, d); });
  if (n && !d.bg) add('Manger', () => eat(c, d), k && has && free ? 'ghost' : '');
  const sell = k => { c.bag['dish_' + d.id] -= k; c.copper = (c.copper || 0) + k * dishPrice(d); saveLocal(); sfx('coin'); keepY(() => cookingView(c)); if (c.bag['dish_' + d.id] > 0) return dishSheet(c, d); };
  if (n) add(`Vendre 1 (${money(dishPrice(d))})`, () => sell(1), 'ghost');
  if (n > 1) add(`Vendre les ${n} (${money(n * dishPrice(d))})`, () => sell(n), 'ghost');
  if (k && !has && d.main[0] === 'mat') add('Où en trouver ?', () => whereSheet(c, d.main[1]));
  add('Fermer', () => {}, 'ghost');
  const why = !k ? (learnable(c, d) ? '' : ck.her?.includes(d.id) ? `Une recette de ton ancien héros : elle te revient à Cuisine ${d.lvl}, gratuitement.` : `Il te faut ${d.lvl} en Cuisine pour l'apprendre.`) : !has ? `Il te manque : ${mainName(d)} (${srcOf(c, d)}).` : !free ? 'Garde-manger plein : mange ou vends un plat d\'abord.' : '';
  const r = await modal(`<div class="dishtop ${k ? '' : 'unk'}">${dishSVG(d.id)}</div><h2 style="margin-bottom:2px">${esc(d.name)}</h2>${d.km && k ? `<div class="center">${kmName(c, d)}</div>` : ''}<div class="center">${k ? starHTML(st) : ''} ${d.bg ? '' : colChip(ck.sk, d)}</div>
    ${need ? `<p class="small center" style="color:var(--ambre)">Effort de guerre : la caisse ${need.i + 1} en attend ${need.n}.</p>` : ''}<p>${esc(d.eff)}</p>${fineN(c, d) ? `<p class="small">${FIN} × ${fineN(c, d)} au garde-manger : tu les manges en premier.</p>` : ''}<p class="small"><b>${S[0]}</b> · ${S[2]}<br><b>Ingrédients :</b> ${esc(mainName(d))} (${have(c, d)}), ${d.pantry.map(p => `<span class="km">${esc(P().pantry[p][0])}</span> ${esc(P().pantry[p][1])}`).join(', ')}</p>
    ${st >= 3 ? `<div class="finx"><p><b>En fournée</b>D'un seul geste, sans points.</p><p><b>À la main ${FIN}</b>Difficulté 3 sur 3.${fishCol(ck.sk, d) < 3 ? ' Un point de plus.' : ''}${d.bg ? '' : ` ${esc(dishEff(d, 1))}.`}</p></div>` : k ? `<p class="small muted">Encore ${3 - st} plat${3 - st > 1 ? 's' : ''} sans faute pour le maitriser.${has && free ? ' L\'ingrédient principal part dès que tu commences.' : ''}</p>` : ''}
    ${k ? lvHTMLD(c, d) : ''}${why ? `<p class="small" style="color:#ffb27a">${esc(why)}</p>` : ''}${ck.book[d.id]?.n ? `<p class="small muted"><i>${esc(d.lore)}</i></p>` : ''}${n ? `<p class="small muted">${n} au garde-manger${d.bg ? ' · se sert au champ de bataille' : ''}</p>` : ''}`, B);
  return act[r]?.();
}
function batch(c, d, n) {
  const ck = profOf(c).cooking; n = Math.min(n, batchMax(c, d)); if (n < 1) return;
  c.bag[mainKey(d)] -= n; const f0 = fineN(c, d); c.bag['dish_' + d.id] = (c.bag['dish_' + d.id] || 0) + n; ck.book[d.id].n += n; const gold = ck.gold && !d.bg ? 1 : 0; if (gold) { ck.fin = ck.fin || {}; ck.fin[d.id] = f0 + 1; }
  saveLocal(); sfx('fire'); setTimeout(() => sfx('win'), 350); UI.effortFrom?.(c, 'dish_' + d.id);
  keepY(() => cookingView(c)); popAt($('[data-kit]') || $('.panel'), `🍲 <b>${esc(d.name)} × ${n}</b><br>${gold ? 'Au garde-manger, dont un mitonné' : 'Au garde-manger'}`, 'eat'); kitchen.trays(d.id);
}
// Lancer un plat prend tout de suite l'ingrédient principal : quitter en route ne le rend pas (sinon, recommencer jusqu'au sans-faute ne coûtait rien)
function cook(c, d) {
  if (room(c) <= 0) return toast(`Garde-manger plein (${pantryMax(c)} plats)`); if (have(c, d) < 1) return;
  c.bag[mainKey(d)]--; saveLocal(); return ({ grill: grillGame, mortar: mortarGame, wok: wokGame })[styleOf(d)]?.(c, d) ?? (styleOf(d) === 'pot' ? stove(c, d) : undefined);
}
// La croix, une fois le plat lancé : un second appui confirme (le jeu continue pendant ce temps). Rien ne revient : ni l'ingrédient,
// parti au lancement, ni la commande de l'auberge (order), que le client n'attendra pas une seconde fois.
function wireQuit(c, d, stop, order) {
  const b = $('[data-quit]'), sure = on => { b.textContent = on ? 'Abandonner ?' : '✕'; b.parentElement.classList.toggle('sure', on); }; let t = 0;
  b.onclick = () => {
    if (!t) { sure(true); t = setTimeout(() => { t = 0; sure(false); }, 3500); return; }
    clearTimeout(t); stop(); if (order) { order.done = 1; saveLocal(); KV = { tab: 'inn', carnet: null }; } cookingView(c);
    toast(order ? `🍲 Commande abandonnée : ${esc(order.who)} repart sans manger.` : `🍲 Plat abandonné : 1 × ${esc(mainName(d))} en moins.`);
  };
}

/* ---------- Cadre commun aux trois nouveaux gestes ---------- */
const MAXBAD = 4;   // quatre fautes : le plat est perdu
function gameFrame(c, d, body, hint) {
  const S = STYLES[styleOf(d)], pardon = profOf(c).cooking.mortar ? 1 : 0;
  page(c, `<div class="panel stove gst"><div class="row khead" style="justify-content:space-between"><h3 style="margin:0">${esc(d.name)}</h3><span class="row" style="gap:6px">${inspiChip('cooking', c)}<button class="btn ghost small" data-quit aria-label="Quitter">✕</button></span></div>
    <div class="kstage" data-kit><div class="row gbar"><span class="small">${bare(S[1], '#ffd98a', 15)} ${S[0]} · <span data-gn></span></span><span class="gerr" data-gerr aria-label="Fautes">${'<i></i>'.repeat(MAXBAD)}</span></div></div>${body}<p class="small muted center hint">${hint}</p></div>`);
  const G = { errs: 0, over: false, bad: [], tm: [], count: (i, n) => { $('[data-gn]').textContent = `${Math.min(i + 1, n)} / ${n}`; } };
  G.later = (f, ms) => { if (!G.over) G.tm.push(setTimeout(() => { if (!G.over && $('.gst')) f(); }, ms)); };   // partie quittée : plus rien ne revient toucher la suivante
  G.stop = () => { G.over = true; G.tm.forEach(clearTimeout); cancelAnimationFrame(G.raf); };
  // une faute : comptée, notée pour le bilan ; renvoie true quand le plat est perdu
  G.miss = (txt, late) => { G.errs++; kitchen.oops(late); if (txt && !G.bad.includes(txt)) G.bad.push(txt); $$('[data-gerr] i')[G.errs - 1]?.classList.add('lost'); sfx('ko'); if (G.errs >= MAXBAD) { G.end(false); return true; } return false; };
  G.end = ok => { if (G.over) return; G.stop(); $('.gst .hint')?.remove(); $('.gst').classList.add(ok ? 'gwin' : 'glost'); $('[data-quit]').remove(); finishCook(c, d, ok, G.read ? Math.max(1, G.errs) : Math.max(0, G.errs - pardon), G.bad, !!(ok && !G.read && pardon && G.errs === 1), G.read); };
  wireQuit(c, d, () => G.stop());
  return G;
}
const flash = (el, cls, ms = 450) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
const say = km => speak(km) !== false;
const trLine = (c, km) => c.opts?.translit ? `<span class="tr">${esc(translit(km))}</span>` : '';

/* ---------- Gril : le chef parle, on fait le bon geste avant que ça brûle ---------- */
function grillGame(c, d) {
  const Q = P().grill, pan = P().pantry, fish = d.main[0] === 'fish', turn = d.turn || (fish ? Q.turnFish : Q.turnMeat);
  const add = k => ({ a: 'add:' + k, km: 'ថែម' + pan[k][0], fr: `Ajoute : ${pan[k][1]}` }), no = k => ({ a: 'wait', km: Q.no[k], fr: `N'ajoute pas : ${pan[k][1]}. On laisse cuire` });
  const lv = lvD(c, d), T = { a: 'turn', km: turn[0], fr: turn[1] }, W = { a: 'wait', km: Q.wait[0], fr: Q.wait[1] }, [f1, f2] = shuffle([{ a: 'up', km: Q.up[0], fr: Q.up[1] }, { a: 'down', km: Q.down[0], fr: Q.down[1] }]);
  // un ingrédient sur trois n'est pas demandé (ou même refusé) ; on retourne deux fois, jamais de suite ; on finit par retirer du feu
  // chaque ordre est une liste de gestes : un seul, ou deux et trois à retenir d'un coup (dès une étoile)
  const ks = shuffle(d.pantry), one = x => [x], [k0, k1, k2] = [add(ks[0]), add(ks[1]), no(ks[2])], base = [k0, k1, f1, f2, Math.random() < .6 ? k2 : W];
  let seq;
  if (!lv) { seq = shuffle(base); seq.splice(1 + Math.floor(Math.random() * 2), 0, T); seq.splice(4 + Math.floor(Math.random() * 3), 0, T); seq = seq.map(one); }
  else { const all = lv > 1 ? [[f1, k0, T], [T, k2, f2], [k1, T], [W, f1], [k2, k0]] : [[k0, T], [f1, k1], [T, f2], [k2, f1], [W], [k0]]; for (let n = 0; n < 200; n++) { seq = shuffle(all.map(o => shuffle(o))); if (seq.every((o, i) => !i || seq[i - 1].at(-1).a !== o[0].a)) break; } }   // jamais deux fois le même geste de suite
  seq.push([{ a: 'out', km: Q.out[0], fr: Q.out[1] }]);
  const BTN = [['turn', 'Retourner'], ['up', 'Monter le feu'], ['down', 'Baisser le feu'], ['wait', 'Laisser cuire'], ...d.pantry.map(k => ['add:' + k, pan[k][1][0].toUpperCase() + pan[k][1].slice(1)]), ['out', 'Retirer du feu']];
  const LIM = () => lv ? (lv > 1 ? 3 : 4) + (lv > 1 ? 2.5 : 3) * (seq[i]?.length || 1) : 9;   // secondes pour réagir, une fois l'ordre entendu
  const G = gameFrame(c, d, `<div class="gtime"><i></i></div>
    <div class="gorder"><button class="rsay big" data-again aria-label="Réécouter l'ordre">${icon('speaker', { frame: false, size: 26 })}</button><div class="gsaid" aria-live="polite"></div><button class="btn ghost small" data-read>Lire</button></div>
    <div class="gbtns">${BTN.map(b => `<button class="gbtn" data-g="${b[0]}"><span class="dimg">${actSVG(b[0])}</span><span>${esc(b[1])}</span></button>`).join('')}</div>`, (lv ? 'Écoute l\'ordre jusqu\'au bout, puis fais les gestes de mémoire.' : 'Écoute le chef et fais le geste demandé.') + ' « Lire » montre l\'ordre, mais tu perds l\'étoile de ce plat.');
  let i = 0, p = 0, busy = false, t = 0, read = false, held = 0, still = false;   // p : gestes déjà faits dans un ordre double ; held : le chef parle, on n'agit pas ; still : le temps attend la fin de sa phrase
  kit(c, 'grill', { dish: d, keys: [mainKey(d), ...d.pantry] });
  // Dès une étoile, les boutons attendent que le chef ait tout dit : sinon il suffisait de faire chaque geste pendant qu'il parlait, sans rien retenir.
  // fresh : nouvel ordre ou faute, le temps attend aussi ; une réécoute demandée, elle, prend sur le temps.
  const said = $('.gsaid'), tb = $('.gtime i'), yours = () => { const n = seq[i]?.length || 0; if (lv && !read && !busy && !G.over) said.innerHTML = n > 1 ? `<span class="gmem">${seq[i].map((_, k) => `<i class="${k < p ? 'on' : ''}"></i>`).join('')}</span><span class="small">${p ? 'Et ensuite ?' : `À toi : ${n} gestes, dans l'ordre`}</span>` : '<span class="small">À toi !</span>'; };
  const free = id => { if (held !== id) return; clearTimeout(ht); held = 0; still = false; kitchen.talk(0); $('.gbtns')?.classList.remove('held'); yours(); };
  let ht = 0, hid = 0;
  const tell = (o, fresh) => {
    const L = o.slice(p).map(x => x.km), id = ++hid; if (L.length > 1 && !L.every(x => hasAudio(x))) return false;
    if (lv && !read) { held = id; still = !!fresh; $('.gbtns').classList.add('held'); clearTimeout(ht); ht = setTimeout(() => free(id), 1500 + 2600 * L.length); if (fresh) said.innerHTML = '<span class="muted small">Le chef parle…</span>'; }
    const end = () => { if (held) free(id); else if (id === hid) kitchen.talk(0); }; kitchen.talk(1);
    if (L.length > 1) { speakSeq(L, k => { if (k < 0) end(); }); return true; }
    const v = say(L[0]); if (v) voiceEnd(600).then(end); else { kitchen.talk(0); free(id); } return v;
  };
  const kmO = o => o.map(x => x.km).join(' '), frO = o => o.map((x, k) => k ? x.fr[0].toLowerCase() + x.fr.slice(1) : x.fr).join(', puis ');
  const show = o => { said.innerHTML = `<span class="km">${esc(kmO(o))}</span>${trLine(c, kmO(o))}`; };
  const next = () => {
    if (i >= seq.length) return G.end(true);
    const o = seq[i]; G.count(i, seq.length); busy = false; said.innerHTML = '<span class="muted small">Le chef parle…</span>'; p = 0; t = lv ? 0 : -1.6; if (!tell(o, true) || read) show(o);
  };
  $('[data-again]').onclick = () => { if (!G.over && !busy && !held) tell(seq[i]); };
  $('[data-read]').onclick = async e => { if (read || G.over) return; read = G.read = true; if (held) free(held); e.target.remove(); $('.gst .hint').textContent = 'Lecture activée : tu peux réussir le plat, mais sans étoile.'; if (!busy) show(seq[i]); };
  $$('[data-g]').forEach(b => b.onclick = () => {
    if (G.over || busy) return; const o = seq[i], g = b.dataset.g; if (held) { flash(b, 'gwait'); return; }
    if (g === o[p].a) {
      sfx('ok'); flash(b, 'gok'); kitchen.act(g);
      if (++p < o.length) { if (!read) yours(); return; }
      stopSeq(); busy = true; said.innerHTML = `<span class="km">${esc(kmO(o))}</span><span class="small muted">${esc(frO(o))}</span>`; i++; G.later(next, 1100);
    } else { flash(b, 'gko'); if (!G.miss(`« ${kmO(o)} » = ${frO(o)}`)) { t = Math.min(t, 0); tell(o, true); } }
  });
  let last = performance.now();
  const step = now => {
    if (G.over || !$('.gst')) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!busy && !(held && still) && !document.querySelector('.modal-bg')) t += dt;
    const lim = LIM(); tb.style.width = Math.max(0, 100 - Math.max(0, t) / lim * 100) + '%'; tb.classList.toggle('hot', t > lim * .65);
    if (t >= lim && !busy) { const o = seq[i]; if (G.miss(`« ${kmO(o)} » = ${frO(o)} (trop tard)`, true)) return; stopSeq(); busy = true; said.innerHTML = `<span class="km">${esc(kmO(o))}</span><span class="small muted">${esc(frO(o))}</span>`; i++; G.later(next, 1800); }
    G.raf = requestAnimationFrame(step);
  };
  window.__azkCook = () => ({ s: 'grill', n: seq.length, i, o: seq[i]?.map(x => x.a), p, busy, lim: LIM(), held: !!held, t });
  next(); G.raf = requestAnimationFrame(step);
}

/* ---------- Mortier : écrire l'ingrédient, syllabe après syllabe ---------- */
const KCL = /[\u1780-\u17b3](?:\u17d2[\u1780-\u17b3]|[\u17b6-\u17d1\u17d3\u17dd])*/g;
export const kmClusters = s => s.match(KCL) || [];
const TWIN = { 'ិ': 'ី', 'ី': 'ិ', 'ឹ': 'ឺ', 'ឺ': 'ឹ', 'ុ': 'ូ', 'ូ': 'ុ', 'េ': 'ែ', 'ែ': 'េ', 'ោ': 'ៅ', 'ៅ': 'ោ', 'ា': 'ោ', 'ួ': 'ូ', 'ើ': 'េ', 'ៃ': 'ែ' };
const CTWIN = { 'ក': 'ត', 'ត': 'ក', 'ខ': 'ឆ', 'ឆ': 'ខ', 'គ': 'ត', 'ង': 'ឯ', 'ច': 'ថ', 'ដ': 'ត', 'ន': 'ម', 'ម': 'ន', 'ប': 'ហ', 'ហ': 'ប', 'ព': 'ញ', 'រ': 'វ', 'វ': 'រ', 'ល': 'ស', 'ស': 'ល', 'អ': 'ឃ', 'ទ': 'ឋ', 'ផ': 'យ', 'យ': 'ផ', 'ញ': 'ព' };
const twinOf = x => { const v = [...x].find(ch => TWIN[ch]); if (v) return x.replace(v, TWIN[v]); return CTWIN[x[0]] ? CTWIN[x[0]] + x.slice(1) : null; };
function mortarGame(c, d) {
  const mk = mainKey(d), M = mainOf(mk), words = shuffle([{ k: mk, km: M.km, fr: M.gloss || M.fr, col: M.color }, ...d.pantry.map(k => ({ k, km: P().pantry[k][0], fr: P().pantry[k][1], col: ING[k][1] }))]);
  const pool = PAN(c).flatMap(k => kmClusters(P().pantry[k][0])), lv = lvD(c, d), mem = lv > 1;   // une étoile : à l'oreille, sans le français ; deux : de mémoire, sans la voix
  const G = gameFrame(c, d, `<div class="gorder"><button class="rsay big" data-again ${mem ? 'hidden' : ''} aria-label="Réécouter le mot">${icon('speaker', { frame: false, size: 26 })}</button><div class="gsaid mword"></div>${lv ? `<button class="btn ghost small" data-read>${mem ? 'Écouter' : 'Lire'}</button>` : ''}</div><div class="mslots" aria-live="polite"></div><div class="mtiles"></div>`, mem ? 'Écris le mot de mémoire. « Écouter » te donne la voix, mais tu perds l\'étoile de ce plat.' : lv ? 'Écoute le mot autant de fois que tu veux, puis écris-le. « Lire » donne son nom en français, mais tu perds l\'étoile de ce plat.' : 'Écoute le mot et écris-le, morceau par morceau. Attention aux pièges.');
  kit(c, 'mortar', { dish: d, keys: [mk, ...d.pantry], words });
  let i = 0, j = 0, miss = 0;
  const next = () => {
    if (i >= words.length) return G.end(true);
    const w = words[i], cl = kmClusters(w.km); j = 0; miss = 0; G.count(i, words.length); const heard = (!mem || G.read) && say(w.km); kitchen.word(i);
    const traps = [...new Set([...shuffle(cl).map(twinOf), ...shuffle(pool)])].filter(x => x && !cl.includes(x)).slice(0, (cl.length > 3 ? 2 : 3) + (lv ? 2 : 0));
    const name = `${iimg(w.k, w.k.startsWith('fish_') ? 58 : 42)} <b>${esc(w.fr)}</b>`; $('.mword').innerHTML = lv === 1 && heard && !G.read ? '<span class="muted">Quel mot entends-tu ?</span>' : name; $('.mslots').innerHTML = cl.map(() => '<span></span>').join('');
    $('.mtiles').innerHTML = shuffle([...cl, ...traps]).map(x => `<button class="mt km" data-mt="${esc(x)}">${esc(x)}</button>`).join('');
    $$('[data-mt]').forEach(b => b.onclick = () => {
      if (G.over || j >= cl.length || b.disabled) return;
      if (b.dataset.mt === cl[j]) {
        const s = $$('.mslots span')[j]; s.textContent = cl[j]; s.className = 'km on'; b.disabled = true; j++; miss = 0; $$('.mt.tip').forEach(x => x.classList.remove('tip')); kitchen.pound(j, cl.length);
        if (j === cl.length) { sfx('ok'); say(w.km); $('.mword').innerHTML = name; $('.mslots').classList.add('ok'); kitchen.ground(); i++; voiceEnd(900).then(() => G.later(() => { $('.mslots')?.classList.remove('ok'); next(); }, 300)); }
      } else { flash(b, 'gko'); if (G.miss(`${w.fr} = ${w.km}`)) return; if (++miss >= 2) $$('[data-mt]').find(x => !x.disabled && x.dataset.mt === cl[j])?.classList.add('tip'); }
    });
  };
  $('[data-again]').onclick = () => { if (!G.over && words[i]) say(words[i].km); };
  if ($('[data-read]')) $('[data-read]').onclick = e => { if (G.over) return; G.read = true; e.target.remove(); $('.gst .hint').textContent = `${mem ? 'Écoute' : 'Lecture'} activée : tu peux réussir le plat, mais sans étoile.`; const w = words[i]; if (mem) { $('[data-again]').hidden = false; if (w && j < kmClusters(w.km).length) say(w.km); } else if (w) $('.mword').innerHTML = `${iimg(w.k, w.k.startsWith('fish_') ? 58 : 42)} <b>${esc(w.fr)}</b>`; };
  window.__azkCook = () => ({ s: 'mortar', n: words.length, i, j, w: words[i] && kmClusters(words[i].km), voice: !$('[data-again]')?.hidden });
  next();
}

/* ---------- Wok : remettre la consigne dans l'ordre pour faire sauter le plat ---------- */
// Mots en trop : pris dans les autres consignes du plat, sans ceux qui donneraient une autre phrase juste (verbes, petits mots de liaison, mots de même sens)
const NOTRAP = ['ហើយ', 'រួច', 'ឲ្យ', 'ជា', 'ចូល', 'ឆា'], NOTIF = { 'លើ': /\bsur\b/, 'ស្ដើង': /\bfine/ };
export const trapsOf = (d, s) => { const S = d.steps.map(x => x[0].split('|')), verbs = S.map(w => w[0]), w = s[0].split('|'); return [...new Set(S.flatMap(x => x.slice(1)))].filter(x => !verbs.includes(x) && !NOTRAP.includes(x) && !NOTIF[x]?.test(s[1]) && !w.some(y => y.includes(x) || x.includes(y))); };
function wokGame(c, d) {
  const lv = lvD(c, d), all = d.steps.map((s, k) => ({ w: s[0].split('|'), fr: s[1], k, x: shuffle(trapsOf(d, s)).slice(0, lv && lv + 1) })), steps = shuffle(all).slice(0, 4 + lv).sort((a, b) => a.k - b.k);   // quatre, cinq ou six consignes parmi six, dans l'ordre de la recette
  const G = gameFrame(c, d, `<p class="wfr"></p><div class="wline km" aria-live="polite"></div><div class="mtiles wtiles"></div>`, lv ? `Touche les mots dans l'ordre. ${lv > 1 ? 'Trois' : 'Deux'} mots sont de trop.` : 'Touche les mots dans l\'ordre pour dire la consigne en khmer.');
  kit(c, 'wok', { dish: d, keys: [mainKey(d), ...d.pantry] });
  let i = 0, j = 0, miss = 0;
  const next = () => {
    if (i >= steps.length) return G.end(true);
    const s = steps[i]; j = 0; miss = 0; G.count(i, steps.length); kitchen.feed(i);
    let sh = shuffle([...s.w, ...s.x]); if (sh.join() === s.w.join()) sh = [...s.w.slice(1), s.w[0]];
    $('.wfr').textContent = s.fr; $('.wline').innerHTML = s.w.map(() => '<span></span>').join('');
    $('.wtiles').innerHTML = sh.map(x => `<button class="mt km" data-wt="${esc(x)}">${esc(x)}</button>`).join('');
    $$('[data-wt]').forEach(b => b.onclick = () => {
      if (G.over || b.disabled || j >= s.w.length) return;
      if (b.dataset.wt === s.w[j]) {
        const e = $$('.wline span')[j]; e.textContent = s.w[j]; e.className = 'on'; b.disabled = true; j++; miss = 0; $$('.mt.tip').forEach(x => x.classList.remove('tip')); sfx('tap'); kitchen.toss(j === s.w.length ? 1.7 : .75);
        if (j === s.w.length) { sfx('ok'); const km = s.w.join(''); say(km); $('.wline').classList.add('ok'); i++; voiceEnd(2100).then(() => G.later(() => { $('.wline')?.classList.remove('ok'); next(); }, 300)); }
      } else { flash(b, 'gko'); if (G.miss(`${s.fr} ${s.w.join('')}`)) return; if (++miss >= 2) $$('[data-wt]').find(x => !x.disabled && x.dataset.wt === s.w[j])?.classList.add('tip'); }
    });
  };
  window.__azkCook = () => ({ s: 'wok', n: steps.length, i, j, w: steps[i]?.w, x: steps[i]?.x });
  next();
}
async function eat(c, d, btn) {   // btn : bouton touché, s'il y en a un
  const ck = profOf(c).cooking, cur = activeDish(c);
  if (cur && cur.id !== d.id && await modal(`<h2>Remplacer ton plat ?</h2><p>Tu es encore rassasié par <b>${esc(dishById(cur.id).name)}</b>. Un seul plat à la fois.</p>`, [{ t: 'Manger quand même', cls: 'primary' }, { t: 'Garder' }]) !== 0) return keepY(() => cookingView(c));
  eatOne(c, d); saveLocal(); const ses = ck.active.left, big = !btn && $('.panel.stove') ? kitchen.devour() : 0; if (big) { $('.stove .stoveres')?.classList.add('gone'); $('.gst,.stove')?.scrollTo({ top: 0, behavior: 'smooth' }); $('.stamp')?.remove(); await until(big); } else sfx('heal');
  if (btn) { keepY(() => cookingView(c)); popAt($('.dishon') || btn, `😋 <b>${esc(d.name)}</b><br>Rassasié pour ${ses} séances`, 'eat'); kitchen.eat(d.id); $('[data-kit]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  else { KV.tab = 'home'; keepY(() => cookingView(c)); popAt($('.dishon') || $('.panel'), `😋 <b>${esc(d.name)}</b><br>Rassasié pour ${ses} séances`, 'eat'); if (!big) kitchen.eat(d.id); }
}
// Le fourneau : lire la recette en khmer et mettre les bons ingrédients dans la marmite
// Fourneau : la recette reste en khmer, on glisse les bons ingrédients (icône + nom français) dans la marmite
const ING = { oil: ['i_oil', '#e9b949'], salt: ['i_salt', '#e8e2d6'], flour: ['i_flour', '#f1e4c4'], water: ['i_water', '#6cc4ff'], ginger: ['i_ginger', '#d9a35b'], lemongrass: ['i_lemongrass', '#a6d65b'], pepper: ['i_pepper', '#8a7a6a'], garlic: ['i_garlic', '#f2ecdf'], potato: ['i_potato', '#c99a5b'], carrot: ['i_carrot', '#ff8c3a'], egg: ['i_egg', '#fff3d6'], chili: ['i_chili', '#ff4a3a'], shallot: ['i_garlic', '#c06cb0'], banana: ['i_banana', '#4fb35a'], lime: ['i_lime', '#9ee05a'], sugar: ['i_sugar', '#ffffff'], coconut: ['i_coconut', '#b98a5a'], rice: ['i_rice', '#f6f1e6'], fishsauce: ['i_fishsauce', '#c8782e'], noodles: ['i_rice', '#fffaf0'], onion: ['i_garlic', '#d89a4a'], tomato: ['i_lime', '#e8402c'], mango: ['i_lime', '#8fc23a'], honey: ['i_oil', '#f0a020'], peanut: ['i_potato', '#d8a860'], basil: ['i_banana', '#4f9a4a'], soy: ['i_fishsauce', '#5a2a18'], tamarind: ['i_ginger', '#8a5a34'], watermelon: ['i_lime', '#f2454a'], pumpkin: ['i_potato', '#e8852a'], coriander: ['i_banana', '#6fbe4a'] };
const kmLine = (c, km) => { const t = c.opts?.translit ? translit(km) : ''; return `<span class="km">${esc(km)}</span>${t ? `<span class="tr">${esc(t)}</span>` : ''}`; };
// Ingrédients du fourneau : épicerie (illimitée) + l'ingrédient principal pêché ou récolté (compté dans le sac)
const mainOf = (key) => { const [kind, id] = key.startsWith('fish_') ? ['fish', key.slice(5)] : ['mat', key]; const x = kind === 'fish' ? allFish().find(f => f.id === id) : P().mats[id]; return x && { km: x.km || 'ត្រី', fr: x.name, gloss: x.gloss, icon: x.icon, color: x.color }; };
// nom khmer d'un poisson / ingrédient, avec sa voix (bouton délégué, marche aussi dans les fenêtres)
const kmName = (c, x) => x?.km ? `<span class="kmname"><button class="rsay" data-kmsay="${esc(x.km)}" aria-label="Écouter">${icon('speaker', { frame: false, size: 16 })}</button>${kmLine(c, x.km)}${x.gloss ? `<span class="small muted"> · ${esc(x.gloss)}</span>` : ''}</span>` : '';
if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target.closest?.('[data-kmsay]'); if (!b) return; const parts = b.dataset.kmsay.split('|');
  if (parts.length > 1) { if (parts.every(x => hasAudio(x))) speakSeq(parts); else toast('Voix pas encore générée : relance la génération audio.'); }
  else if (speak(parts[0]) === false) toast('Voix pas encore générée pour ce mot.'); b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk'); });
// Quantités : chiffres khmers ; cuillères pour les liquides et poudres, à l'unité pour le reste
const KDIG = '០១២៣៤៥៦៧៨៩', KNUM = ['', 'muoy', 'pi', 'bei'], KWORD = ['', 'មួយ', 'ពីរ', 'បី'];
const SPOON = ['oil', 'water', 'fishsauce', 'salt', 'sugar', 'pepper', 'flour'];
const qtyKm = (k, q, words) => words ? `${KWORD[q]}${SPOON.includes(k) ? 'ស្លាបព្រា' : ''}` : `${KDIG[q]}${SPOON.includes(k) ? ' ស្លាបព្រា' : ''}`;
const qtyTr = (k, q) => `${KNUM[q]}${SPOON.includes(k) ? ' slap prea' : ''}`;
const qtyFr = (k, q) => SPOON.includes(k) ? `${q} cuillère${q > 1 ? 's' : ''}` : `× ${q}`;
// Commandes de l'auberge : 3 par jour (4 avec l'Auberge du Bastion niv. 2), ingrédients fournis par l'aubergiste.
// Le client laisse un mot en khmer qui modifie la recette : sans X, deux fois plus de X, ajoute X.
const MODS = {
  no: { km: k => `មិនដាក់${P().pantry[k][0]}ទេ`, tr: k => `min dak ${translit(P().pantry[k][0])} té`, fr: k => `sans ${P().pantry[k][1]}` },
  dbl: { km: k => `ដាក់${P().pantry[k][0]}ពីរដង`, tr: k => `dak ${translit(P().pantry[k][0])} pi dâng`, fr: k => `deux fois plus ${/^[aeiouéèhœ]/i.test(P().pantry[k][1]) ? "d'" : 'de '}${P().pantry[k][1]}` },
  add: { km: k => `ថែម${P().pantry[k][0]}`, tr: k => `thaem ${translit(P().pantry[k][0])}`, fr: k => `avec ${P().pantry[k][1]} en plus` }
};
const INN = () => P().inn;
// Le mot du chef : deux changements, un sur un ingrédient de la recette, l'autre n'importe où (mêmes phrases et mêmes voix que les commandes)
const CORE = ['noodles', 'rice', 'mango', 'watermelon', 'pumpkin'];   // un kuy teav sans nouilles, un bobor sans riz : jamais demandé
function chefMods(c, d) {
  const a = shuffle(d.pantry), k0 = Math.random() < .5 ? 'no' : 'dbl', k1 = CORE.includes(a[0]) ? 'dbl' : k0, out = PAN(c).filter(k => !d.pantry.includes(k));
  return shuffle([[k1, a[0]], Math.random() < .5 ? ['add', shuffle(out)[0]] : [k1 === 'no' || CORE.includes(a[1]) ? 'dbl' : 'no', a[1]]]);
}
function innOrders(c) {
  const ck = profOf(c).cooking, today = new Date().toDateString();
  if (!ck.inn || ck.inn.day !== today) {
    const can = P().dishes.filter(d => known(c, d) && !d.bg), n = 3 + (bLevel(c, 'inn') >= 2 ? 1 : 0) + (profOf(c).cooking.moreOrders ? 1 : 0) + (herHas(c, 'table') ? 1 : 0), cl = shuffle(INN().clients[fac(c)]);
    ck.inn = { day: today, rep: ck.inn?.rep || 0, got: ck.inn?.got || [], list: can.length ? Array.from({ length: n }, (_, i) => {
      const d = can[Math.floor(Math.random() * can.length)], nm = ck.sk >= 75 && Math.random() < .5 ? 2 : 1, mods = [], used = new Set();
      for (let j = 0; j < nm; j++) {
        const kind = shuffle(['no', 'dbl', 'add'])[0], pool = kind === 'add' ? PAN(c).filter(k => !d.pantry.includes(k)) : kind === 'no' ? d.pantry.filter(x => !CORE.includes(x)) : d.pantry;
        const k = shuffle(pool.filter(x => !used.has(x)))[0]; if (!k) continue; used.add(k); mods.push([kind, k]);
      }
      return { d: d.id, who: cl[i % cl.length], mods, done: 0 };
    }) : [] };
  }
  // rattrapage : réputation déjà acquise avant les nouveaux paliers (l'ancienne barre s'arrêtait à 25)
  INN().rep.forEach(([n, name, , fx]) => { if ((ck.inn.rep || 0) >= n && !(ck.inn.got || []).includes(n)) { ck.inn.got = [...(ck.inn.got || []), n]; const news = innReward(c, fx); if (news) setTimeout(() => toast(`🎁 Auberge, ${repName(n)} : <b>${esc(name)}</b> !`, 4000), 300); saveLocal(); } });
  return ck.inn;
}
const orderNote = o => `សូម ${o.mods.map(([m, k]) => MODS[m].km(k)).join(' ')}`;
// voix d'une commande : « សូម » puis chaque modification, enregistrées séparément (inn.phrases dans professions.json)
const orderSay = o => ['សូម', ...o.mods.map(([m, k]) => MODS[m].km(k))].join('|');
const orderTr = o => `soum ${o.mods.map(([m, k]) => MODS[m].tr(k)).join(' ')}`;
const orderFr = o => o.mods.map(([m, k]) => MODS[m].fr(k)).join(', ');
const tipOf = (d, perfect, c) => Math.round((20 + d.lvl / 2) * (perfect ? 2 : 1) * (1 + (c ? profOf(c).cooking.tipPlus || 0 : 0)));
// Barre de réputation de l'auberge, façon WoW : paliers, récompenses marquées sur la barre ; from = valeur avant le gain (animée)
const REP_ST = () => INN().standings || [[0, 'Neutre', '#c9b48a'], [10, 'Amical', '#5fd068'], [25, 'Honoré', '#4a9bff']];
// Une valeur totale dite comme à l'écran : le rang, puis les points faits dans ce rang (80 → « Honoré 40 », 110 → « Révéré »)
export const repAt = v => { const ST = REP_ST(), i = ST.reduce((a, x, j) => v >= x[0] ? j : a, 0), st = ST[i], nx = ST[i + 1]; return { name: st[1], col: st[2], v: v - st[0], of: nx ? nx[0] - st[0] : 0, next: nx?.[1] }; };
export const repName = n => { const r = repAt(n); return r.v ? `${r.name}\u00a0${r.v}` : r.name; };
const repB = n => `<b style="color:${repAt(n).col}">${esc(repName(n))}</b>`;
const repHow = fx => `auberge : ${repName(INN().rep.find(x => String(x[3]).split('|').includes(fx))[0])}`;   // d'où vient un objet de l'auberge
// Barre du rang en cours (comme dans WoW) : de son début au rang suivant, avec les récompenses de ce tronçon
function repBarHTML(rep, from = rep) {
  const ST = REP_ST(), T = INN().rep, si = ST.reduce((a, x, i) => rep >= x[0] ? i : a, 0), st = ST[si], nxs = ST[si + 1];
  const lo = st[0], hi = nxs ? nxs[0] : T[T.length - 1][0], span = Math.max(1, hi - lo);
  const pc = v => Math.max(0, Math.min(100, (v - lo) / span * 100)), nx = T.find(x => rep < x[0]);
  const marks = T.filter(([n]) => n > lo && n <= hi);
  return `<div class="repbar" style="--rc:${st[2]}"><div class="replab"><b style="color:${st[2]}">${st[1]}</b><span class="small muted">${nxs ? `${rep - lo} / ${span} · ensuite ${esc(nxs[1])}` : 'rang maximum'}</span></div>
    <div class="reptrack"><i class="repfill" data-to="${nxs ? pc(rep) : 100}" style="width:${nxs ? (from < lo ? 0 : pc(from)) : 100}%"></i>${marks.map(([n, name]) => `<span class="repmark ${rep >= n ? 'got' : ''}" style="left:${pc(n)}%" data-tip="${esc(repName(n))} : ${esc(name)}">${rep >= n ? '★' : '◆'}</span>`).join('')}</div>
    <div class="small ${nx ? 'muted' : ''}" style="margin-top:4px">${nx ? `Prochaine récompense à ${repB(nx[0])} : <b>${esc(nx[1])}</b> (${esc(nx[2] || '')}). Encore ${nx[0] - rep} point${nx[0] - rep > 1 ? 's' : ''}.` : '<span style="color:var(--gold)">Toutes les récompenses de l\'auberge sont à toi.</span>'}</div>
    <div class="small muted" style="margin-top:2px">Récompenses obtenues : ${T.filter(([n]) => rep >= n).length} / ${T.length}</div></div>`;
}
// Effets d'une récompense de l'auberge (4e colonne de inn.rep, séparés par |)
function innReward(c, fx) {   // vrai si la récompense est nouvelle : une récompense déjà reçue ne s'annonce plus
  const P_ = profOf(c), now = () => JSON.stringify([P_.titles, P_.cooking.ladle, P_.cooking.moreOrders, P_.cooking.tipPlus, P_.cooking.pantryPlus, P_.cooking.orderPts, P_.fishing.rod2, P_.fishing.rod3]), was = now();
  String(fx || '').split('|').forEach(f => {
    if (f.startsWith('title:')) { const t = f.slice(6); if (!P_.titles.includes(t)) P_.titles.push(t); }
    else ({ ladle: () => P_.cooking.ladle = true, orders: () => P_.cooking.moreOrders = true, tip: () => P_.cooking.tipPlus = Math.max(P_.cooking.tipPlus || 0, .25),
      tip2: () => P_.cooking.tipPlus = .5, rod2: () => P_.fishing.rod2 = true, rod3: () => P_.fishing.rod3 = true,
      pantry: () => P_.cooking.pantryPlus = 2, cookpts: () => P_.cooking.orderPts = true })[f]?.();
  });
  return now() !== was;
}
const animRep = () => setTimeout(() => document.querySelectorAll('.repfill[data-to]').forEach(f => { f.style.width = f.dataset.to + '%'; }), 80);
function innHTML(c) {
  const S = innOrders(c), [kn, kw] = INN().keeper[fac(c)], rep = S.rep || 0, nx = INN().rep.find(x => rep < x[0]);
  if (!S.list.length) return '';
  return `<div class="panel inn"><h3>${bare('k_pot', '#ffb03a', 22)} Commandes de l'auberge</h3><div class="master"><b>${esc(kn)}</b> <span class="small muted">· ${esc(kw)}</span><div class="small"><i>${esc(INN().keeperLine[fac(c)])}</i></div></div>
    <div class="list">${S.list.map((o, i) => { const d = dishById(o.d); return `<div class="item order ${o.done ? 'done' : ''}"><span class="grow"><b>${esc(o.who)}</b> <span class="small muted">· ${esc(d.name)}</span><div class="note"><button class="rsay" data-kmsay="${esc(orderSay(o))}" aria-label="Écouter">${icon('speaker', { frame: false, size: 16 })}</button><span class="km">« ${esc(orderNote(o))} »</span>${c.opts?.translit ? `<span class="tr">${esc(orderTr(o))}</span>` : ''}${o.done ? `<span class="small" style="color:${o.done === 2 ? '#7fe08a' : '#ff8a6a'}">${o.done === 2 ? '✓' : '✗'} ${esc(orderFr(o))}</span>` : ''}</div></span>${o.done ? '' : `<button class="btn small" data-order="${i}">Préparer</button>`}</div>`; }).join('')}</div>
    <p class="small muted">Ingrédients fournis par l'auberge : ton stock ne bouge pas${profOf(c).cooking.orderPts ? ', et chaque commande servie donne 1 point de Cuisine' : ', mais pas de points de Cuisine'}. Pourboire doublé pour une commande parfaite. Nouvelles commandes chaque jour.</p>
    <h3 style="margin-top:12px">Réputation de l'auberge</h3>${repBarHTML(rep)}</div>`;
}
async function finishOrder(c, d, o, ok, errs, bad = [], disorder = false) {
  const S = innOrders(c), perfect = ok && !errs, rep0 = S.rep || 0;
  o.done = ok ? 2 : 1; let msg = '';
  if (ok) {
    const tip = tipOf(d, perfect, c); c.copper += tip; S.rep = (S.rep || 0) + (perfect ? 2 : 1);
    INN().rep.forEach(([n, name, , fx]) => { if (S.rep >= n && !(S.got || []).includes(n)) { S.got = [...(S.got || []), n]; innReward(c, fx); msg += `<p style="color:#ffd24a">🎁 ${repB(n)} : <b>${esc(name)}</b> !</p>`; } });
    const up = REP_ST().find(x => rep0 < x[0] && S.rep >= x[0]); if (up) msg = `<p style="color:${up[2]}">⬆️ L'auberge te considère désormais comme <b>${esc(up[1])}</b>.</p>` + msg;
    if (profOf(c).cooking.orderPts) { const g = skillUp(c, 'cooking', 1); if (g.gain) msg += gainOf(c, 'cooking', g.sk - g.gain, 'Commis de cuisine'); }
    msg = `<p><b>${esc(o.who)}</b> se régale : « ${esc(orderFr(o))} », c'est exactement ça !</p>${disorder ? '<p class="small muted">Les bonnes quantités, mais pas tout à fait dans l\'ordre de la recette : pas de pourboire doublé.</p>' : ''}<p>Pourboire : ${money(tip)}${perfect ? ' (doublé : commande parfaite)' : ''} · réputation +${perfect ? 2 : 1}</p>` + msg;
  } else msg = `<p><b>${esc(o.who)}</b> repart déçu. Il voulait : <b>${esc(orderFr(o))}</b>.</p>${bad.length ? `<ul class="small">${bad.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  saveLocal(); await plated(d, ok, perfect); if (!$('.panel.stove')) return; sfx(ok ? 'loot' : 'ko');
  const pm = stoveResult(`<h2>${ok ? 'Commande servie !' : 'Commande ratée'}</h2>${msg}${ok ? repBarHTML(S.rep, rep0) : ''}`, [{ t: 'Retour à la cuisine', cls: 'primary' }]);
  if (ok) animRep(); await pm;
  KV = { tab: 'inn', carnet: null }; cookingView(c);
}
function stove(c, d, order) {
  const mk = mainKey(d), IG = {};
  Object.entries(P().pantry).forEach(([k, v]) => IG[k] = { km: v[0], fr: v[1], icon: ING[k]?.[0] || 'p_cooking', color: ING[k]?.[1] || '#ddd' });
  IG[mk] = { ...mainOf(mk), n: order ? null : (c.bag[mk] || 0) + 1 };   // celui du plat en cours, déjà sorti du sac, compris
  const others = [...P().fish.map(f => 'fish_' + f.id), ...Object.keys(P().mats).filter(k => !CLOTH.includes(k) && (c.bag[k] > 0 || lootSeen(c)[k]?.length))].filter(k => k !== mk && mainOf(k));
  const rival = shuffle(others.filter(k => (c.bag[k] || 0) > 0)).concat(shuffle(others))[0];   // un autre poisson ou une autre viande, pour piéger
  if (rival) IG[rival] = { ...mainOf(rival), n: order ? null : c.bag[rival] || 0 };
  // note : le mot du client (commande de l'auberge), ou celui du chef pour un plat à deux étoiles ; il change la recette affichée
  const lv = order ? 0 : lvD(c, d), note = order || (lv > 1 ? { who: 'Le chef', mods: chefMods(c, d) } : null);
  const adds = note ? note.mods.filter(m => m[0] === 'add').map(m => m[1]) : [];
  const need = [mk, ...d.pantry], extra = [...adds, ...shuffle(PAN(c).filter(k => !d.pantry.includes(k) && !adds.includes(k)))].slice(0, Math.max(1 + adds.length, 8 - 1 - d.pantry.length - (rival ? 1 : 0))), tiles = shuffle([...need, ...extra, ...(rival ? [rival] : [])]);
  // ordre imposé (mélangé à chaque fois) et quantités au hasard : il faut relire la recette à chaque plat
  const dblK = note ? note.mods.filter(m => m[0] === 'dbl').map(m => m[1]) : [];
  const seq = shuffle(need).map(k => ({ k, q: k === mk ? 1 : 1 + Math.floor(Math.random() * (dblK.includes(k) ? 2 : 3)), n: 0 }));
  // commande : la recette affichée reste celle de base, c'est au joueur d'appliquer le mot du client
  const exp = !note ? seq : (() => { let e = seq.map(x => ({ ...x, n: 0 })); note.mods.forEach(([m, k]) => { if (m === 'no') e = e.filter(x => x.k !== k); if (m === 'dbl') e.forEach(x => { if (x.k === k) x.q *= 2; }); if (m === 'add') e.push({ k, q: 1, n: 0, added: true }); }); return e; })();
  let over = false;
  const lineHTML = (x, i) => { const t = c.opts?.translit ? `${translit(IG[x.k].km)} ${qtyTr(x.k, x.q)}` : ''; return `<div class="rline" data-need="${x.k}"><span class="rnum" data-notr>${KDIG[i + 1]}</span><button class="rsay" data-rsay="${x.k}" aria-label="Écouter">${icon('speaker', { frame: false, size: 18 })}</button><span class="rtxt"><span class="km">${esc(IG[x.k].km)} <b class="rq" data-notr>${qtyKm(x.k, x.q, lv)}</b></span>${t ? `<span class="tr">${esc(t)}</span>` : ''}</span>${lv ? '' : '<span class="rcnt"></span>'}</div>`; };
  const unlock = noSelect(true);
  page(c, `<div class="panel stove"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(d.name)}</h3><span class="row" style="gap:6px">${inspiChip('cooking', c)}<button class="btn ghost small" data-quit>✕</button></span></div>
    ${note ? `<div class="ordnote"><b>${esc(note.who)}</b> : <button class="rsay" data-kmsay="${esc(orderSay(note))}" aria-label="Écouter">${icon('speaker', { frame: false, size: 16 })}</button><span class="km">« ${esc(orderNote(note))} »</span>${c.opts?.translit ? ` <span class="tr">${esc(orderTr(note))}</span>` : ''}</div>` : ''}
    <div class="cookrow" data-kit><div class="recipe"><div class="rhead">រូបមន្ត · <i>la recette${note ? ' de base' : ''}</i></div>${seq.map(lineHTML).join('')}</div>
    <div class="kitchen">
      <div class="potzone" data-pot></div></div></div>
    <button class="btn block" data-serve style="margin-top:8px">${order ? 'Servir la commande' : 'Valider le plat'}</button>
    <p class="small muted center hint">${order ? 'Applique la commande à la recette, dans l\'ordre (ajouts à la fin), puis sers quand tu penses avoir fini.' : note ? 'Applique le mot du chef à la recette, dans l\'ordre (ajouts à la fin), puis valide.' : 'Suis la recette dans l\'ordre, avec les bonnes quantités, puis valide quand tu penses avoir fini.'}</p>
    <div class="shelf">${tiles.map(k => `<div class="ing ${IG[k].n != null ? 'main' : ''}" data-ing="${k}">${iimg(k, k.startsWith('fish_') ? 60 : 44)}<span>${esc(IG[k].fr)}</span>${IG[k].gloss && IG[k].gloss !== IG[k].fr.toLowerCase() ? `<small class="gloss">${esc(IG[k].gloss)}</small>` : ''}${IG[k].n != null ? `<em class="cnt">× ${IG[k].n}</em>` : ''}</div>`).join('')}</div>
    <p class="small muted center" style="margin:4px 0 0">${order ? `Commande : l'auberge fournit tout. Applique le mot du client à la recette.` : `Après ce plat, il te restera ${IG[mk].n - 1} × ${esc(IG[mk].fr)}. L'épicerie fournit le reste.`}</p></div>`);
  wireQuit(c, d, unlock, order);
  $$('[data-rsay]').forEach(b => b.onclick = () => { const km = IG[b.dataset.rsay].km; if (speak(km) === false) toast('Voix pas encore générée pour ce mot.'); b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk'); });
  const pot = $('[data-pot]'), total = exp.reduce((a, x) => a + x.q, 0);
  kit(c, 'pot', { dish: d, keys: [mk, ...d.pantry], pot: () => { const a = $('[data-kit]')?.getBoundingClientRect(), b = pot.getBoundingClientRect(); return a && b.width ? { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height } : null; } });
  const put = [], inPot = {};
  window.__azkCook = () => ({ s: 'pot', exp: exp.map(x => [x.k, x.q]), mods: note?.mods, rcnt: $$('.rcnt').length, badge: $('.inpot')?.textContent, qty: $('.rq')?.textContent });
  const drop = (tile, k) => {
    if (over) return;
    put.push(k); inPot[k] = (inPot[k] || 0) + 1; sfx('ok'); kitchen.drop(k); kitchen.heat(.3 + .7 * Math.min(1, put.length / total));
    let b = tile.querySelector('.inpot'); if (!b) { tile.insertAdjacentHTML('beforeend', '<em class="inpot"></em>'); b = tile.querySelector('.inpot'); } b.textContent = lv ? '✓' : inPot[k];   // dès une étoile, à toi de compter
    const l = $(`[data-need="${k}"] .rcnt`); if (l) l.textContent = `${inPot[k]}`;
  };
  // glisser-déposer au doigt : un clone suit le doigt, lâché au-dessus de la marmite = dans la marmite
  $('[data-serve]')?.addEventListener('click', () => {
    if (over) return; over = true;
    // comparaison avec la commande : quantités exactes = servie ; quantités et ordre exacts = parfaite
    const want = {}; exp.forEach(x => want[x.k] = (want[x.k] || 0) + x.q);
    const keys = [...new Set([...Object.keys(want), ...Object.keys(inPot)])], bad = [];
    keys.forEach(k => { const w = want[k] || 0, g = inPot[k] || 0; if (w !== g) bad.push(w === 0 ? `${IG[k].fr} : ${order ? "le client n'en voulait pas" : note?.mods.some(m => m[1] === k) ? "le chef n'en voulait pas" : "pas dans la recette"}` : g === 0 ? `${IG[k].fr} : oublié (il en fallait ${w})` : `${IG[k].fr} : ${g} au lieu de ${w}`); });
    const flat = exp.flatMap(x => Array(x.q).fill(x.k)), inOrder = flat.length === put.length && flat.every((k, i) => put[i] === k);
    const ok = !bad.length;
    if (note && !order && bad.length) bad.unshift(`Le chef voulait : ${orderFr(note)}`);
    note?.mods.filter(m => m[0] === 'no').forEach(([, x]) => $(`[data-need="${x}"]`)?.classList.add('skip'));
    $('[data-serve]')?.remove();
    $('[data-quit]').remove(); unlock(); order ? finishOrder(c, d, order, ok, ok && inOrder ? 0 : 1, bad, ok && !inOrder) : finishCook(c, d, ok, ok && inOrder ? 0 : 1, bad);
  });
  $$('[data-ing]').forEach(tile => tile.addEventListener('pointerdown', e => {
    if (over || tile.classList.contains('used')) return;
    e.preventDefault(); tile.setPointerCapture?.(e.pointerId);
    const r = tile.getBoundingClientRect(), ghost = tile.cloneNode(true), ox = e.clientX - r.left, oy = e.clientY - r.top;
    ghost.className = 'ing ghost'; ghost.style.width = r.width + 'px'; document.body.appendChild(ghost); tile.classList.add('lift');
    const place = (x, y) => { ghost.style.transform = `translate(${x - ox}px,${y - oy}px) rotate(${Math.max(-12, Math.min(12, (x - e.clientX) / 8))}deg)`; };
    const overPot = (x, y) => { const p = pot.getBoundingClientRect(); return x > p.left - 10 && x < p.right + 10 && y > p.top - 20 && y < p.bottom + 10; };
    place(e.clientX, e.clientY); let moved = false;
    const mv = ev => { moved = true; place(ev.clientX, ev.clientY); pot.classList.toggle('aim', overPot(ev.clientX, ev.clientY)); };
    const up = ev => {
      tile.removeEventListener('pointermove', mv); tile.removeEventListener('pointerup', up); tile.removeEventListener('pointercancel', up);
      tile.classList.remove('lift'); pot.classList.remove('aim');
      if (overPot(ev.clientX, ev.clientY)) { const p = pot.getBoundingClientRect(); ghost.classList.add('sink'); ghost.style.transform = `translate(${p.left + p.width / 2 - r.width / 2}px,${p.top + p.height * .35}px) scale(.3)`; setTimeout(() => ghost.remove(), 260); drop(tile, tile.dataset.ing); }
      else { ghost.classList.add('back'); ghost.style.transform = `translate(${r.left}px,${r.top}px)`; setTimeout(() => ghost.remove(), 220); if (!moved) { const h = $('.stove .hint'); h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); } }
    };
    tile.addEventListener('pointermove', mv); tile.addEventListener('pointerup', up); tile.addEventListener('pointercancel', up);
  }));
}
// Le service : la cloche d'argent se lève sur le plat (tout est déjà compté et sauvegardé)
async function plated(d, ok, perfect) { $('.panel.stove')?.classList.add('serving'); const ms = kitchen.serve(d.id, ok, perfect); stampAt(ok, perfect, Math.min(ms, 1400)); await until(ms); }
async function finishCook(c, d, ok, errs, bad = [], pardon = false, read = false) {
  const ck = profOf(c).cooking;   // l'ingrédient est déjà parti au lancement (cook)
  const sk = ck.sk, fresh = ok && !ck.book[d.id]?.n, fine = ok && stars(c, d) >= 3, crit = ok && inspiRoll(c, 'cooking'), gray = fishCol(sk, d) === 3, gain = ok ? craftGain(sk, d) + (fresh ? 3 : 0) + ((crit || fine) && !gray ? (crit ? 1 : 0) + (fine ? 1 : 0) : 0) : 0, r = gain ? skillUp(c, 'cooking', gain) : { gain: 0 };   // points selon la couleur de la recette, +3 la première fois, +1 mitonné
  let star = 0, msg = ''; const pot = styleOf(d) === 'pot';
  if (ok) {
    const had = c.bag['dish_' + d.id] || 0; c.bag['dish_' + d.id] = had + 1;
    if (crit) { if (pantryN(c) < pantryMax(c)) { c.bag['dish_' + d.id]++; msg += `<p style="color:#c9a0ff">✨ <b>Inspiration !</b> Un deuxième plat identique${gray ? '' : ', et +1 point de Cuisine'}.</p>`; } else { c.copper += dishPrice(d); msg += `<p style="color:#c9a0ff">✨ <b>Inspiration !</b> +1 point de Cuisine. Garde-manger plein : le 2e plat est vendu (${money(dishPrice(d))}).</p>`; } }
    if (!errs && tableTick(c, 'dish')) { if (pantryN(c) < pantryMax(c)) c.bag['dish_' + d.id]++; else c.copper += dishPrice(d); msg += `<p style="color:#ffd24a">🍲 <b>Table ouverte !</b> Plat sans faute : il compte double (${c.her.tb.dish}/${herV(c, 'table')} aujourd'hui).</p>`; }
    if (fine && !d.bg) { const n0 = fineN(c, d); ck.fin = ck.fin || {}; ck.fin[d.id] = Math.min(c.bag['dish_' + d.id], n0 + (c.bag['dish_' + d.id] - had)); }
    const b = ck.book[d.id] = ck.book[d.id] || { n: 0, star: false }; b.n++;
    const s0 = stars(c, d); if (!errs && s0 < 3) { star = b.st = s0 + 1; b.star = true; }
    msg += [...bookRewards(c), ...carnetRewards(c), ...grandCheck(c)].join('');
  } else c.burnt = true;   // tête qui fume au prochain combat (cosmétique)
  saveLocal(); await plated(d, ok, ok && !errs); if (!$('.panel.stove')) return; sfx(ok ? 'win' : 'ko'); if (ok) kitchen.stars(stars(c, d) - (star ? 1 : 0), stars(c, d));
  const need = ok && !d.bg ? UI.effortNeed?.(c, 'dish_' + d.id) : null;   // une caisse de l'Effort de guerre l'attend
  const go = await stoveResult(ok
    ? `<h2>${esc(d.name)}</h2><div class="center rstar">${starHTML(stars(c, d))} ${colChip(sk, d)}</div>${star ? `<p style="color:var(--gold)"><b>${star === 3 ? 'Plat maitrisé !</b> Tu peux maintenant le préparer en fournée, d\'un seul geste. Cuisiné encore à la main, il sera mitonné : un effet plus fort.' : `Une étoile de plus !</b> ${pardon ? 'Une faute, pardonnée grâce au Mortier d\'Angkor.' : 'Aucune faute.'} La prochaine fois, plus dur : ${esc(lvTextD(c, d)[0].toLowerCase() + lvTextD(c, d).slice(1))}`}</p>` : errs ? `<p class="small muted">${pot ? 'Les bonnes quantités, mais pas tout à fait dans l\'ordre de la recette' : read ? 'Réussi, avec un coup de pouce' : 'Réussi, avec quelques fautes'} : pas d'étoile cette fois.</p>` : ''}${!pot && bad.length ? `<ul class="small">${bad.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${fine && !d.bg ? `<p>${FIN} Tu connais ce plat par cœur, et ça se sent.</p>` : ''}${gainOf(c, 'cooking', sk, r.gain ? [fresh && 'nouvelle recette : +3', fine && 'mitonné : +1', crit && !gray && 'inspiration : +1'].filter(Boolean).join(' · ') : ck.sk >= (ck.artisan ? P().capArt : P().cap) ? `Au maximum${ck.artisan ? '' : ' pour l\'instant'}` : gray ? 'Recette grise : trop facile pour toi, plus de points' : 'Recette verte : pas de point cette fois')}<p class="small">${esc(dishEff(d, fine))}${d.bg ? '' : ` · ${dishLen(c) + (fine && fineLonger(d) ? 1 : 0)} séances`}</p>${msg}`
    : `<h2>Plat calciné…</h2><p>Une épaisse fumée noire. Au prochain combat, ta tête fumera encore un peu.</p>${bad.length ? `<ul class="small">${bad.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="small muted">Pas de point de Cuisine pour un plat raté, et l'ingrédient est perdu.</p>`,
    need ? [{ t: `Porter à la caisse ${need.i + 1}`, cls: 'primary' }, { t: 'Manger maintenant' }, { t: 'Garder pour plus tard' }] : ok && !d.bg ? [{ t: 'Garder pour plus tard' }, { t: 'Manger maintenant', cls: 'primary' }] : [{ t: ok ? 'Au champ de bataille !' : 'Retour à la cuisine', cls: 'primary' }]);
  if (!$('.panel.stove')) return;
  if (d.bg) return cookingView(c);
  if (need && go === 0) return UI.effortPut(c, 'dish_' + d.id, need.i);
  if (ok && !d.bg && go === 1) return eat(c, d);
  cookingView(c);
}
function bookRewards(c) {
  const ck = profOf(c).cooking, T = profOf(c).titles, n = BOOK().filter(d => ck.book[d.id]).length, all = BOOK1().every(d => stars(c, d) > 0), out = [];
  if (n >= 5 && !ck.apron) { ck.apron = true; out.push('<p>🎁 Livre de cuisine : le <b>Tablier de cuisinier</b> !</p>'); }
  if (n >= 10 && !ck.pot) { ck.pot = true; T.push(', le Cordon-bleu'); out.push('<p>🎁 Titre <b>« le Cordon-bleu »</b> et la <b>Marmite du chef</b> : tes plats durent une séance de plus (5 séances).</p>'); }
  if (all && !ck.toque) { ck.toque = true; T.push(", Chef d'Azeroth"); out.push('<p>🎁 Toutes les étoiles du chef : la <b>Toque de chef</b>, le titre « Chef d\'Azeroth » et la recette secrète du <b>Banquet d\'Azeroth</b> !</p>'); }
  if (n >= 28 && !T.includes(', le Maître des fourneaux')) { T.push(', le Maître des fourneaux'); out.push('<p>🎁 Vingt-huit plats au livre : titre <b>« le Maître des fourneaux »</b> !</p>'); }
  if (ck.artisan && !ck.knife && BOOK().every(d => d.ng || stars(c, d) > 0)) { ck.knife = true; out.push('<p>🎁 Une étoile à chaque plat, Artisan compris : le <b>Couteau d\'arcanite</b> ! Tes fournées passent à 8 plats.</p>'); }
  return out;
}
function bookView(c) {
  const ck = profOf(c).cooking, A = !!ck.artisan, n = BOOK().filter(d => ck.book[d.id]?.n).length, st1 = BOOK1().filter(d => stars(c, d) > 0).length, B2 = BOOK().filter(d => !d.ng), st = B2.filter(d => stars(c, d) > 0).length, line = (ok, left, name, desc) => `<div class="rw ${ok ? 'ok' : ''}">${ok ? '✓' : left} ${esc(name)}${desc ? ` <span class="muted">(${esc(desc)})</span>` : ''}</div>`;
  modal(`<h2>${bare('j_book', '#ffb03a', 24)} Récompenses de cuisine</h2><div class="rewards">${P().book.filter(r => A || !['apron2', 'knife'].includes(r.id)).map(r => r.n === 'stars' ? line(!!ck.toque, `${st1}/${BOOK1().length} ★`, r.name, 'au moins une étoile à chaque plat des quatre premiers carnets') : r.n === 'all' ? line(!!ck.knife, `${st}/${B2.length} ★`, r.name, r.desc) : line(n >= r.n, `${n}/${r.n}`, r.name, r.desc)).join('')}
    ${P().carnets.filter(x => !x.soon && (A || !x.art)).map(x => { const L = BOOK().filter(d => d.carnet === x.id); return line(!!ck.carn?.[x.id], `${L.filter(d => ck.book[d.id]?.n).length}/${L.length}`, `${x.name} : ${x.reward}`, x.desc); }).join('')}</div>`, [{ t: 'Fermer' }]);
}
