// Nouvelle Partie+ : le Bastion oublié et la Maison.
// L'ancien héros a oublié son Bastion : tous ses niveaux sont gardés (c.ng.dim), mais les lampes sont éteintes. Une unité finie rend une plaque lisible :
// on la complète en khmer, et le bâtiment revient au niveau qu'il avait, sans rien repayer. La Maison, elle, a brulé la première nuit : on la rebâtit pièce par pièce (c.home).
// Réglages : « signs » et « home » de data/ng/ng.json. Textes : scènes cachées sg_*, hm* et hn* de data/ng/story.json. Dessins : js/rvart.js.
import { $, $$, esc, shuffle, sfx, speak, voiceEnd, hasAudio, translit, trSyl } from './core.js';
import { D, saveLocal, levelOf, bLevel, fac, money, canAfford } from './game.js';
import { scenes } from './ng.js';
import { frame, shut, msg, shake } from './craft.js';
import { clusters } from './bastion.js';
import { kmHTML } from './ex.js';
import { icon } from './icons.js';
import { blockSVG, homeSVG } from './rvart.js';

let UI = {};
export const setOubliUI = o => { UI = o; };
const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), day = () => new Date().toDateString();
const hard = c => c.ng.mode === 'hard', SIGNS = () => D.ng?.signs || [], bld = id => D.bastion.buildings.find(b => b.id === id), gateOf = id => SIGNS().find(x => x[0] === id)?.[1];
const say = (c, b) => speak(b.km, { voice: b.w === 'R' ? c.ng.rival.sex || 'm' : c.sex }), heard = (c, b) => hasAudio(b.km, b.w === 'R' ? c.ng.rival.sex || 'm' : c.sex);
const gateTxt = a => a === 'duel' ? 'le premier duel' : `« ${D.unitById[a]?.title || a} »`;
const il = c => c.ng.rival.sex === 'f' ? 'elle' : 'il', Il = c => c.ng.rival.sex === 'f' ? 'Elle' : 'Il';
const title = (c, t) => { const L = c.ng.titles = c.ng.titles || []; if (!L.includes(t)) L.push(t); };

/* ============ Le Bastion oublié ============ */
// Niveau que la plaque rend (0 : rien à lire ici), et si elle est déjà lisible
export const signLv = (c, id) => { const d = c.ng?.dim?.[id] || 0; return d > bLevel(c, id) ? d : 0; };
export const signReady = (c, id) => !!signLv(c, id) && UI.after(c, gateOf(id));
export const signsDue = c => c.ng ? SIGNS().map(x => x[0]).filter(id => signReady(c, id)) : [];
export const lamps = c => [c.ng?.lit || 0, c.ng?.lamps || 0];
export const signWait = (c, id) => signLv(c, id) ? signReady(c, id) ? 'Sa plaque se relit : tout son niveau revient, sans rien payer.' : `Sa plaque sera lisible après ${gateTxt(gateOf(id))}.` : '';
// Le Bastion de l'ancien héros passe au nouveau : rien d'allumé, rien de perdu
export function dimAll(c, B) {
  const L = Object.entries(B); c.ng.dim = Object.fromEntries(L.filter(([id]) => gateOf(id))); c.ng.lamps = Object.keys(c.ng.dim).length; c.ng.lit = 0;
  L.filter(([id]) => !gateOf(id)).forEach(([id, v]) => { c.bastion[id] = Math.max(c.bastion[id] || 0, v); });   // la statue n'a pas de lampe : elle suit telle quelle
}
// Héros partis avant la v0.141 : ils gardent leurs bâtiments allumés, et chaque plaque rend les niveaux qui manquaient
export function dimLate(c, o) {
  const B = Object.fromEntries(Object.entries(o?.bastion || {}).filter(([id, v]) => bld(id) && v > (c.bastion[id] || 0))); dimAll(c, B);
}
function relight(c, id) {
  const from = bLevel(c, id), to = signLv(c, id); if (!to) return null; c.bastion[id] = to; delete c.ng.dim[id]; c.ng.lit = (c.ng.lit || 0) + 1;
  c.open['b_' + id] = 1; c.known['b_' + id] = 1; if (id === 'barracks' && !c.recruits?.length) c.freeRec = 1;
  const all = !SIGNS().some(x => signLv(c, x[0])); if (all) title(c, D.ng.home.lamp); saveLocal(); return { from, to, all };
}
export const oubliHTML = c => { const [n, m] = lamps(c); return !m ? '' : `<div class="oubl"><div class="row"><span class="lmps">${Array.from({ length: m }, (_, i) => bare(i < n ? 'g_lantern_flame' : 'lantern', i < n ? '#ffcf6a' : '#5d5a6b', 20)).join('')}</span><b class="grow">${n < m ? `${n} lampe${n > 1 ? 's' : ''} sur ${m}` : 'Toutes les lampes brulent'}</b></div>${n < m ? `<p class="small">${esc(c.ng.rival.name)} a oublié à quoi servait chaque bâtiment. Relis ses plaques : la lampe se rallume, et le niveau revient.</p>` : ''}</div>`; };
export const oubliInfo = c => `<h2>Le Bastion oublié</h2><p>C'était celui de ${esc(c.ng.rival.name)}. Quand ses mots sont partis, ${il(c)} a cloué une plaque devant chaque porte, pour se rappeler à quoi servait l'endroit. Puis les plaques aussi se sont effacées, et les lampes se sont éteintes.</p><p>${c.faction === 'A' ? 'L\'Alliance' : 'La Horde'} a repris les murs et les a refaits à sa façon. Mais personne ne sait plus lire les plaques. Sauf toi.</p>`;
// La page d'un bâtiment éteint
export function dimHTML(c, id) {
  const b = bld(id), lv = signLv(c, id), ok = signReady(c, id);
  return `<div class="hmart">${blockSVG(id, c.faction, 0)}<span class="sgic">${bare(fac(c, b.icon), '#6c6a80', 54)}</span></div><div class="panel"><p>${esc(c.ng.rival.name)} en avait fait un bâtiment de <b>niveau ${lv}</b>. ${Il(c)} ne sait plus à quoi il servait.</p>${ok ? '<button class="btn block" data-sign>Lire la plaque</button>' : `<p class="small" style="color:var(--gold)">La plaque est trop effacée pour l'instant. Elle sera lisible après ${esc(gateTxt(gateOf(id)))}.</p>`}</div>`;
}
export const signCard = (c, id) => signReady(c, id) ? `<button class="crybar" data-sign>${bare('lantern', '#ffcf6a', 34)}<span class="grow"><span class="small muted">Une plaque à relire</span><b>Niveau ${signLv(c, id)}, comme avant</b></span><i class="chev">›</i></button>` : '';

// La plaque : son nom morceau par morceau, puis le mot effacé de la phrase
export function signView(c, id) {
  const S = scenes(c, 'sg_' + id + (id === 'stable' && c.faction === 'H' ? 'H' : '')), [nm, memo] = S.beats, b = bld(id), lat = !!c.opts?.translit && !!c.scriptSkip && !hard(c), ctx = { translit: !!c.opts.translit && !hard(c) }, back = () => { shut(); UI.building(id); };
  const cut = t => lat ? trSyl(translit(t)).map(x => x.txt) : clusters(t) || [...t], cl = cut(nm.km), hide = shuffle(cl.map((_, i) => i)).slice(0, Math.max(2, Math.ceil(cl.length / 2))).sort((a, z) => a - z);
  const noise = shuffle([...new Set(SIGNS().filter(x => x[0] !== id).flatMap(x => cut(scenes(c, 'sg_' + x[0]).beats[0].km)))].filter(x => !cl.includes(x))).slice(0, 3), tiles = shuffle([...hide.map(i => cl[i]), ...noise]); let k = 0, miss = 0, busy = false;
  frame({ b: '#ffb04a' }, 'Une plaque effacée', `<div class="hmart sgbig">${blockSVG(id, c.faction, 0, 's')}<span class="sgic">${bare(fac(c, b.icon), '#6c6a80', 54)}</span></div><div class="sgst"></div><p class="crmsg"></p>`, back);
  const slots = () => cl.map((x, i) => `<span class="${lat ? '' : 'km'} ${hide.includes(i) && hide.indexOf(i) >= k ? 'no' : hide.includes(i) ? 'got' : ''}">${hide.includes(i) && hide.indexOf(i) >= k ? '' : esc(x)}</span>`).join('');
  const step1 = () => {
    $('.sgst').innerHTML = `<p class="crask"><span data-ui>${hard(c) ? 'Écoute, puis complète le nom.' : `Complète : <b>${esc(nm.fr)}</b>`}</span></p><div class="sgpl"><button class="say sm" data-say aria-label="Écouter">${bare('speaker', '#ffd24a', 22)}</button><div class="sgnm">${slots()}</div></div><div class="mtiles">${tiles.map((x, i) => `<button class="mt ${lat ? '' : 'km'}" data-mt="${i}">${esc(x)}</button>`).join('')}</div>`;
    $('[data-say]').onclick = () => say(c, nm);
    $$('[data-mt]').forEach(x => x.onclick = async () => {
      if (busy) return; const v = tiles[+x.dataset.mt];
      if (v !== cl[hide[k]]) { sfx('ko'); x.classList.remove('gko'); void x.offsetWidth; x.classList.add('gko'); if (++miss >= 3) $$('[data-mt]').find(y => !y.disabled && tiles[+y.dataset.mt] === cl[hide[k]])?.classList.add('tip'); return msg('Pas ce morceau-là.', 'ko'); }
      miss = 0; x.disabled = true; $$('.mt.tip').forEach(y => y.classList.remove('tip')); k++; sfx('tap'); $('.sgnm').innerHTML = slots(); msg('');
      if (k < hide.length) return; busy = true; sfx('ok'); $('.sgnm').classList.add('ok'); say(c, nm); await voiceEnd(900); setTimeout(() => { busy = false; if ($('.sgst')) step2(); }, 400);
    });
    if (heard(c, nm)) setTimeout(() => $('.sgnm') && say(c, nm), 500);
  };
  const step2 = () => {
    const [good, ...bad] = memo.g, opts = shuffle([good, ...bad]), gap = memo.km.replace(good, '…………');
    $('.sgst').innerHTML = `<p class="crask"><span data-ui>En dessous, ${il(c)} avait noté une phrase. Un mot est parti : lequel ?</span></p><div class="sgpl col"><div class="sgmm">${kmHTML(gap, ctx)}</div>${hard(c) ? '' : `<p data-trtxt>${esc(memo.fr)}</p>`}</div><div class="rvopts">${opts.map((o, i) => `<button class="opt" data-o="${i}">${kmHTML(o, ctx)}</button>`).join('')}</div>`; msg('');
    $$('[data-o]').forEach(x => x.onclick = async () => {
      if (busy) return; if (opts[+x.dataset.o] !== good) { sfx('ko'); x.classList.add('ko'); x.disabled = true; shake('.sgpl'); return msg('Ce mot-là ne va pas dans la phrase.', 'ko'); }
      busy = true; x.classList.add('ok'); sfx('ok'); $('.sgmm').innerHTML = kmHTML(memo.km, ctx); msg(''); say(c, memo); await voiceEnd(1200); setTimeout(() => $('.sgst') && done(), 500);
    });
  };
  const done = () => {
    const r = relight(c, id); if (!r) return back(); const [n, m] = lamps(c); sfx('epic');
    $('.sgbig').innerHTML = `${blockSVG(id, c.faction, 1, 't')}<span class="sgic lit">${bare(fac(c, b.icon), '#ffe09a', 54)}</span>`; $('.sgbig').classList.add('lit'); $('.crmsg').remove();
    $('.sgst').innerHTML = `<h2 class="center">${esc(fac(c, b.name))} · niveau ${r.to}</h2><p class="center">${r.all ? `C'était la dernière lampe. De l'autre côté du fleuve, quelqu'un les a comptées, une par une.` : `La lampe se rallume. ${n} sur ${m}.`}</p>${r.all ? `<p class="center" style="color:var(--gold)">Nouveau titre : <b>« ${esc(D.ng.home.lamp.replace(/^, /, ''))} »</b></p>` : ''}<h3>Ce qui revient</h3><ul class="how small">${b.perks.slice(r.from, r.to).map(p => `<li>${esc(p)}</li>`).join('')}${id === 'barracks' && c.freeRec ? '<li>Ta première recrue est offerte.</li>' : ''}${id === 'stable' ? '<li>Tes montures t\'y attendent.</li>' : ''}</ul><button class="btn block" data-in>Entrer</button>`;
    $('[data-x]').onclick = $('[data-in]').onclick = back;
  };
  step1(); window.__azkSign = () => ({ need: hide.slice(k).map(i => tiles.indexOf(cl[i])), good: memo.g[0] });
}

/* ============ La Maison ============ */
const H = () => D.ng?.home, PARTS = () => H()?.parts || [];
export const homeOf = c => c.home = c.home || { n: 0 };
export const homeOn = c => !!c.ng && !!H() && UI.after(c, H().open);
const fin = c => !c.ng.end ? '' : c.ng.story.pick?.fin === 1 ? 'B' : 'A', done = c => homeOf(c).n >= PARTS().length;
const artFin = c => homeOf(c).end ? fin(c) : '';
const nextPart = c => PARTS()[homeOf(c).n];
export const partReady = c => { const p = homeOn(c) && nextPart(c); return !!p && UI.after(c, p.after) && canAfford(c, p.cost); };
export const guestReady = c => homeOn(c) && done(c) && !!fin(c) && !homeOf(c).end;   // la maison est finie, l'histoire aussi : la deuxième chambre a quelqu'un
export const nightReady = c => homeOn(c) && homeOf(c).n > 0 && homeOf(c).d !== day();
const nightTxt = c => levelOf(c.xp).level >= 60 ? money(homeOf(c).n * H().cp) : `${homeOf(c).n * H().rest} % d'un niveau en repos`;
export function homeTile(c) {
  if (!c.ng || !H()) return ''; const h = homeOf(c), N = PARTS().length, on = homeOn(c);
  return `<button class="hmt ${on ? '' : 'off'}" data-bld="home">${homeSVG(on ? h.n : 0, artFin(c), 'm')}<span class="pshade"></span><span class="hmtx"><b>La Maison</b><small>${!on ? `Un terrain t'attend après ${esc(gateTxt(H().open))}` : guestReady(c) ? 'Quelqu\'un est à la porte' : partReady(c) ? `À bâtir : ${esc(nextPart(c).name.toLowerCase())}` : done(c) ? (nightReady(c) ? 'Finie. Tu peux y dormir' : 'Finie') : `${h.n} pièce${h.n > 1 ? 's' : ''} sur ${N}`}</small></span>${partReady(c) || guestReady(c) ? '<em class="bnew upn">▲</em>' : ''}</button>`;
}
export function homeHTML(c) {
  const h = homeOf(c), on = homeOn(c), p = nextPart(c), open = p && UI.after(c, p.after), N = PARTS().length;
  return `<div class="hmart hmbig">${homeSVG(on ? h.n : 0, artFin(c), 'g')}</div><div class="hmhd"><h2>La Maison</h2><span class="small muted">${h.n} / ${N}</span></div>
    ${!on ? `<div class="panel"><p>Elle a brulé la première nuit. Pour la rebâtir, il te faut un terrain : tu l'auras après ${esc(gateTxt(H().open))}.</p></div>` : `
    ${h.n ? '' : `<div class="panel"><p>Elle a brulé la première nuit. Tu la rebâtis ici, une pièce après l'autre, comme avant : sept marches, deux chambres. La deuxième est déjà debout. Tu n'y as pas touché.</p></div>`}
    ${guestReady(c) ? `<button class="crybar" data-guest>${bare('g_candle_light', '#ffcf6a', 34)}<span class="grow"><span class="small muted">La deuxième chambre</span><b>Quelqu'un est à la porte</b></span><i class="chev">›</i></button>` : ''}
    ${p ? `<div class="panel upcard"><div class="grow"><span class="small muted">Pièce ${h.n + 1} sur ${N}</span><br><b>${esc(p.name)}</b> <span class="km">${p.km}</span></div>${UI.need(c, p.cost)}<button class="btn block" data-hpart ${open && canAfford(c, p.cost) ? '' : 'disabled'}>Bâtir</button>${open ? '' : `<p class="small" style="color:var(--gold);margin:8px 0 0">Après ${esc(gateTxt(p.after))}.</p>`}</div>` : ''}
    ${h.n ? `<button class="crybar ${nightReady(c) ? '' : 'dn'}" data-night ${nightReady(c) ? '' : 'disabled'}>${bare('w_moon', '#b9c8ff', 34)}<span class="grow"><b>${nightReady(c) ? 'Passer la nuit' : 'Tu y as dormi aujourd\'hui'}</b><span class="small muted">${nightReady(c) ? `+${nightTxt(c)}` : 'Reviens demain'}</span></span></button>` : ''}
    ${h.n ? `<h3>Ce que tu as bâti</h3><div class="hmls">${PARTS().slice(0, h.n).map((x, i) => `<button data-hm="${i + 1}"><b>${esc(x.name)}</b><span class="km">${x.km}</span><i class="chev">›</i></button>`).join('')}${h.end ? `<button data-hm="${fin(c)}"><b>La deuxième chambre</b><span class="km">បន្ទប់ទីពីរ</span><i class="chev">›</i></button>` : ''}</div><p class="small muted center">Touche une pièce pour revivre le jour où tu l'as bâtie. Chaque pièce ajoute ${levelOf(c.xp).level >= 60 ? money(H().cp) : `${H().rest} % d'un niveau`} à tes nuits ici.</p>` : ''}`}`;
}
export function wireHome(c, redraw) {
  const h = homeOf(c);
  $('[data-hpart]')?.addEventListener('click', async () => {
    const p = nextPart(c); if (!partReady(c)) return; Object.entries(p.cost).forEach(([k, v]) => { c.mats[k] -= v; }); h.n++; const all = done(c); if (all) title(c, H().title); saveLocal(); sfx('build');
    await UI.play(c, 'hm' + h.n); redraw(); if (all) UI.modal(`<div class="hmart">${homeSVG(h.n, '', 'f')}</div><h2 class="center">La Maison est debout</h2><p>Sept marches, une porte sans clé, et une bougie dans la deuxième chambre.</p><p class="center" style="color:var(--gold)">Nouveau titre : <b>« ${esc(H().title.replace(/^, /, ''))} »</b></p>`, [{ t: 'Fermer' }]);
  });
  $('[data-guest]')?.addEventListener('click', async () => { h.end = 1; saveLocal(); await UI.play(c, 'hm' + fin(c)); redraw(); });
  $$('[data-hm]').forEach(b => b.onclick = async () => { await UI.play(c, 'hm' + b.dataset.hm); redraw(); });
  $('[data-night]')?.addEventListener('click', () => {
    if (!nightReady(c)) return; const L = scenes(c, 'hn' + (artFin(c) || '0')).beats; let i = Math.random() * L.length | 0; if (i === h.ln) i = (i + 1) % L.length; const b = L[i], top = levelOf(c.xp).level >= 60; h.ln = i; h.d = day();
    let got; if (top) { const cu = h.n * H().cp; c.copper += cu; got = `+${money(cu)}`; } else { const r = UI.rest(c, h.n * H().rest / 100); got = r ? `+${r.toLocaleString('fr-FR')} XP de repos` : 'Ta réserve de repos est déjà pleine'; } saveLocal(); sfx('epic');
    frame({ b: '#ffb04a' }, 'Au matin', `<div class="hmart hmbig">${homeSVG(h.n, artFin(c), 'n')}</div><div class="sgpl col dark"><div class="sgmm">${heard(c, b) ? `<button class="say sm" data-say aria-label="Réécouter">${bare('speaker', '#ffd24a', 22)}</button>` : ''}${kmHTML(b.km, { translit: !!c.opts.translit && !hard(c) })}</div>${hard(c) ? '' : `<p data-trtxt>${esc(b.fr)}</p>`}</div><p class="center" style="color:var(--gold)"><b>${got}</b></p><button class="btn block" data-in>Se lever</button>`, () => { shut(); redraw(); });
    $('[data-in]').onclick = () => { shut(); redraw(); }; $('[data-say]')?.addEventListener('click', () => say(c, b)); setTimeout(() => $('[data-in]') && say(c, b), 500);
  });
}
// Sur la Carte : ce qui vient de se débloquer au Bastion
export function oubliCard(c) {
  const L = signsDue(c), id = L[0], x = (a, ic, t, s, n) => `<button class="crybar" data-oub="${a}">${bare(ic, '#ffcf6a', 34)}<span class="grow"><span class="small muted">${t}</span><b>${s}</b></span>${n > 1 ? `<em class="bnew">${n}</em>` : '<i class="chev">›</i>'}</button>`;
  if (id) return x(id, 'lantern', 'Au Bastion, une plaque à relire', esc(fac(c, bld(id).name)), L.length);
  if (guestReady(c)) return x('home', 'g_candle_light', 'À la Maison', 'Quelqu\'un est à la porte');
  if (partReady(c)) return x('home', 'w_house', homeOf(c).n ? 'À la Maison, une pièce à bâtir' : 'Un terrain à toi, au Bastion', esc(nextPart(c).name));
  return '';
}
