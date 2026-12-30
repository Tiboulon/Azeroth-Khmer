// Acte 3 : les écrans de la mer. Le port et le navire, la fenêtre de départ, la traversée jour par jour, l'arrivée, les îles, la voie de marin.
// Règles : js/voyage.js. Dessins : js/ship.js. Textes : data/voyage.json, et les scènes cachées vy_* de data/ng/story.json.
import { $in as $, $$in as $$, esc, shuffle, sfx, speak, hasAudio, voiceEnd, toast, modal, lvlPips, headCard } from './core.js';
import { D, saveLocal, bLevel, fac, money, giveMats, xpf, dishById, questDone, eliteDone, unitDone, dungeonOf } from './game.js';
import { zoneArt } from './bgart.js';
import { frame, shut, shake } from './craft.js';
import { kmHTML } from './ex.js';
import { icon } from './icons.js';
import { openReward, G as LG } from './loot.js';
import { fishSVG } from './fishart.js';
import { canonBtn } from './canon.js';
import { shipG, shipScene, sea, waves, SAILS } from './ship.js';
import * as Y from './voyage.js';

let UI = {};
export const setPortUI = o => { UI = o; };
const V = () => D.voy, M = { b: '#3f9fc0' }, bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), s_ = n => n > 1 ? 's' : '', wait = ms => new Promise(r => setTimeout(r, ms));
const mode = c => c.ng.mode, hard = c => mode(c) === 'hard', ctx = c => ({ translit: !!c.opts.translit && !hard(c) }), km = (c, t) => kmHTML(t, ctx(c)), fr = (c, t, cls = '') => hard(c) || !t ? '' : `<small class="vyfr ${cls}" data-trtxt>${esc(t)}</small>`;
const place = (c, l = Y.legHere(c)) => fac(c, l.place), finB = c => c.ng.story.pick?.fin === 1, gone = c => Y.legN(c) > 0, miles = n => `${xpf(Math.floor(n))} mille${Math.floor(n) > 1 ? 's' : ''}`;
const sayBtn = (big, on = 'data-say') => `<button class="say ${big ? 'big' : 'sm'}" ${on} aria-label="Écouter">${bare('speaker', '#ffd24a', big ? 34 : 20)}</button>`;

/* ---------- Le navire de ce héros ---------- */
export const shipName = c => c.voy?.own ? c.voy.own : V().names[c.voy?.name || 0][0];
const shipFr = c => c.voy?.own ? '' : V().names[c.voy?.name || 0][1];
const sails = c => Y.gilded(c) && c.voy?.gold ? SAILS.gold : c.voy?.way ? SAILS[c.voy.way] : null;
const look = c => ({ f: c.faction, lv: Y.lvls(c), sail: sails(c) });
export const shipPic = (c, o = {}) => shipScene({ ...look(c), quay: true, ...o });
const nameTag = (c, k = '') => `<span class="vyname ${k}">${kmHTML(shipName(c), ctx(c))}${shipFr(c) && !hard(c) ? `<small>${esc(shipFr(c))}</small>` : ''}</span>`;

/* ---------- Sur la Carte : la découverte, puis l'acte 3 ---------- */
export const voyPoster = c => `<div class="poster lone jp vyp"><svg class="shipart dusk" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sea('dusk', { quay: true })}${waves('dusk')}${tarp()}</svg><div class="pshade" style="background:linear-gradient(#0000 24%,#0b0810e0 74%)"></div><div class="pbody"><h3>Une plaque oubliée</h3><p class="jnext">Derrière le Bastion, au bord de la mer, une toile cache quelque chose.</p><button class="btn block pgo" data-voy0>Soulever la toile</button></div></div>`;
const tarp = () => `<path d="M70 262 Q96 190 150 176 Q196 96 236 168 Q300 176 330 262 Z" fill="#8a7f6a"/><path d="M150 176 Q160 220 140 262 M236 168 Q232 220 256 262 M196 128 Q190 200 198 262" stroke="#5f5644" stroke-width="3" fill="none"/><path d="M70 262 H330" stroke="#3a3428" stroke-width="5"/><g transform="translate(30 214)"><path d="M8 48 V10 M34 48 V10" stroke="#3a2414" stroke-width="5"/><rect x="0" y="0" width="42" height="24" fill="#a9793f" stroke="#3a2414" stroke-width="3"/><path d="M8 9 H34 M8 16 H26" stroke="#3a2414" stroke-width="3"/></g>`;
export async function discover(c) {
  await UI.play(c, finB(c) ? 'vy0B' : 'vy0A'); if (!c.voy) { c.voy = { mi: 0, legs: {} }; saveLocal(); } nameView(c, () => portView());
}
function nameView(c, done) {
  const gold = Y.gilded(c), N = V().names, lat = !!c.opts.translit && !!c.scriptSkip && !hard(c); let cur = c.voy.name ?? null;
  frame(M, 'Le nom du navire', `<div class="vysc">${shipPic(c)}</div><p class="crask"><span data-ui>Il sera peint sur la coque. Tu pourras le changer au port.</span></p><div class="vyopts">${N.map((n, i) => `<button class="opt ${cur === i && !c.voy.own ? 'sel' : ''}" data-n="${i}">${km(c, n[0])}${fr(c, n[1])}</button>`).join('')}${gold ? `<label class="vyown"><span>Ou écris le tien${lat ? '' : ', en khmer'}</span><input class="km" maxlength="22" value="${esc(c.voy.own || '')}" data-own placeholder="${lat ? 'srey sâmot' : 'ឈ្មោះសំពៅ'}"></label>` : ''}</div><p class="crmsg"></p><button class="btn block" data-ok ${cur == null ? 'disabled' : ''}>Peindre ce nom</button>`, c.voy.name == null ? () => { c.voy.name = 0; saveLocal(); shut(); done(); } : () => { shut(); done(); });
  $$('[data-n]').forEach(b => b.onclick = () => { cur = +b.dataset.n; speak(N[cur][0], { voice: c.sex }); $$('[data-n]').forEach(x => x.classList.toggle('sel', x === b)); if ($('[data-own]')) $('[data-own]').value = ''; $('[data-ok]').disabled = false; });
  $('[data-own]')?.addEventListener('input', () => { $$('[data-n]').forEach(x => x.classList.remove('sel')); $('[data-ok]').disabled = !$('[data-own]').value.trim(); });
  $('[data-ok]').onclick = () => {
    const own = $('[data-own]')?.value.trim() || ''; if (own && !lat && !/^[\u1780-\u17d3\u17d7\s\u200b]+$/.test(own)) { sfx('ko'); $('.crmsg').innerHTML = '<span data-ui>Écris-le avec des lettres khmères.</span>'; return shake('.vyown'); }
    if (own) c.voy.own = own; else { delete c.voy.own; c.voy.name = cur ?? 0; } saveLocal(); sfx('build'); shut(); done();
  };
}
// La carte des douze croix. Les noms des lieux ne s'affichent qu'une fois atteints.
const CROSS = { A: [[70, 74], [131, 160], [146, 186], [250, 206], [262, 236], [282, 226], [150, 152], [128, 238], [276, 122], [262, 84], [140, 204], [238, 100]], H: [[146, 136], [131, 160], [146, 186], [250, 206], [262, 236], [282, 226], [150, 152], [128, 238], [276, 122], [262, 84], [70, 100], [238, 100]] }, HOME = { A: [268, 186], H: [128, 144] };
export function chart(c) {
  const P = CROSS[c.faction], [hx, hy] = HOME[c.faction], next = Y.legN(c), got = i => i < next, [ax, ay] = P[0], mx = (hx + ax) / 2, my = (hy + ay) / 2 + (c.faction === 'A' ? -34 : 14);
  // d'une croix à l'autre : une courbe, du côté de la mer
  const hop = i => { const [x1, y1] = P[i - 1], [x2, y2] = P[i], dx = x2 - x1, dy = y2 - y1, k = Math.hypot(dx, dy) < 60 ? .34 : .16; return `M${x1} ${y1} Q${(x1 + x2) / 2 - dy * k * (c.faction === 'A' ? -1 : 1) * (dy < 0 ? -1 : 1)} ${(y1 + y2) / 2 + dx * k} ${x2} ${y2}`; };
  const land = (d, f, st) => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="2"/>`;
  return `<svg class="vychart" viewBox="0 0 400 300" role="img" aria-label="La carte aux douze croix"><rect width="400" height="300" fill="#d9c396"/><rect x="6" y="6" width="388" height="288" fill="none" stroke="#8a6a3a" stroke-width="2"/><rect x="11" y="11" width="378" height="278" fill="none" stroke="#8a6a3a" stroke-width="1"/>
    ${land('M58 40 Q90 26 112 46 Q132 60 122 84 Q140 96 134 120 Q140 134 128 146 Q136 158 126 168 Q138 176 136 190 Q142 206 124 212 Q128 232 116 246 Q92 266 66 250 Q44 236 52 208 Q38 186 52 164 Q40 140 54 118 Q44 92 60 78 Q50 56 58 40 Z', '#c2a066', '#7a5a2c')}${land('M300 28 Q338 24 348 52 Q360 74 346 96 Q352 116 334 124 Q344 148 326 160 Q336 178 318 192 Q312 214 296 212 Q290 238 272 236 Q256 230 264 210 Q254 196 270 180 Q264 162 282 152 Q272 136 288 126 Q276 104 290 90 Q278 60 300 28 Z', '#c2a066', '#7a5a2c')}
    <g fill="none" stroke="#a98a55" stroke-width="1.6">${[[170, 60], [196, 92], [186, 206], [216, 248], [186, 140], [212, 166]].map(([x, y]) => `<path d="M${x} ${y}q6 -5 12 0t12 0"/>`).join('')}</g><g transform="translate(200 122)" fill="none" stroke="#8a6a3a"><path d="M0 0a4 4 0 0 1 8 4a9 9 0 0 1 -17 -2a14 14 0 0 1 26 -6" stroke-width="2.4"/></g>
    <path d="M${hx} ${hy} Q${mx} ${my} ${ax} ${ay}" fill="none" stroke="#9c2f1f" stroke-width="2.6" stroke-dasharray="6 6" stroke-linecap="round" ${got(0) ? '' : 'class="vydash"'}/>${P.slice(1, Math.min(next + 1, V().legs.length)).map((_, i) => `<path d="${hop(i + 1)}" fill="none" stroke="#9c2f1f" stroke-width="2.6" stroke-dasharray="6 6" stroke-linecap="round" ${got(i + 1) ? '' : 'class="vydash"'}/>`).join('')}<g transform="translate(${hx} ${hy})"><path d="M-8 6 V-2 L0 -9 L8 -2 V6 Z" fill="#6b3a1c"/><rect x="-2" y="0" width="4" height="6" fill="#ffd98a"/></g>
    ${P.map(([x, y], i) => `<g transform="translate(${x} ${y})" class="${i === next ? 'vynext' : ''}">${got(i) ? '<circle r="9" fill="#9c2f1f"/><path d="M-4 0 L-1 3.4 L4.4 -3" fill="none" stroke="#fff3d6" stroke-width="2.6" stroke-linecap="round"/>' : `<path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="${i === next ? '#9c2f1f' : '#7a4a30'}" stroke-width="${i === next ? 4 : 3}" stroke-linecap="round" opacity="${i === next ? 1 : .6}"/>`}</g>`).join('')}
    <g transform="translate(352 252)" stroke="#7a5a2c" stroke-width="1.6" fill="#7a5a2c"><path d="M0 -20 L4 0 L0 20 L-4 0 Z M-20 0 L0 -4 L20 0 L0 4 Z" fill-opacity=".5"/><path d="M0 -20 L4 0 L-4 0 Z"/></g></svg>`;
}
const rankBar = c => { const p = Y.palOf(c), n = Y.palNext(c), r = Y.seaRank(c), t = Y.voyTodo(c), w = Y.wayOf(c), pc = n ? Math.min(100, ((c.voy.mi || 0) - n.from) / (n.at - n.from) * 100) : 100; return `<button class="crybar vyrank ${t.length ? 'rdy' : ''}" data-vyrank>${bare(w ? w.icon : 'g_anchor', w ? w.col : '#e0b34a', 36)}<span class="grow"><b>${esc(r.name)}${w ? ` · ${esc(w.name)}` : ''}</b><span class="small muted">${t.length ? (t[0] === 'way' ? 'Choisis ta voie de marin' : t[0] === 't2' ? 'Un carrefour : un talent sur deux' : 'Un renfort pour ton talent') : !p ? 'Ta première arrivée ouvre le palier 1' : n ? `Palier ${p} · ${xpf(Math.floor(c.voy.mi))} / ${xpf(n.at)} milles` : `Palier ${p} · ${miles(c.voy.mi)}. La suite s'ouvrira avec la prochaine escale`}</span>${p ? `<span class="bar"><i style="width:${pc}%"></i></span>` : ''}</span>${t.length ? '<em class="bnew">!</em>' : '<i class="chev">›</i>'}</button>`; };
export function act3HTML(c) {
  const R = c.voy.run, l = Y.legHere(c), here = gone(c), nx = Y.legNext(c), off = nx && here;
  return `<div class="poster lone jp vyp">${shipPic(c, { mood: R ? V().days[R.D[R.d].t].mood : 'dusk', quay: !R })}<div class="pshade" style="background:linear-gradient(#0000 34%,#0b0810e6 78%)"></div>${nameTag(c, 'mini')}<div class="pbody"><h3>${R ? 'En pleine mer' : off ? `Cap sur la croix n° ${nx.id}` : here ? esc(place(c)) : esc(l.title)}</h3><p class="jnext">${R ? `Jour ${R.d + 1} sur ${R.D.length}. L'équipage t'attend.` : off ? 'La promesse est tenue. Quelqu\'un attend déjà, au prochain port.' : here ? 'Le navire est à quai, prêt à repartir.' : 'Douze croix sur une carte. La première est tout près.'}</p><button class="btn block pgo" data-sail>${R ? 'Reprendre la traversée' : here && !off ? 'Reprendre la mer' : 'Préparer le départ'}</button></div></div>
    ${rankBar(c)}<button class="crybar" data-port>${bare('g_ship_wheel', '#e0b34a', 36)}<span class="grow"><b>Le port et le navire</b><span class="small muted">Huit pièces, une par bâtiment</span></span><i class="chev">›</i></button>
    <div class="mhead"><h2>La carte aux douze croix</h2><span class="small muted">${Y.legN(c)}/12</span></div>${chart(c)}
    ${here ? stopHTML(c, l) : ''}`;
}
// L'escale : ce qu'on y trouve en attendant ses quêtes
const unitCard = (c, l) => {
  const u = (D.sea || []).find(x => Y.seaOpen(c, x) && +x.id.slice(3) === +l.id); if (!u) return ''; const nq = u.quests.filter(q => questDone(c, u, q)).length, dn = unitDone(c, u), did = dungeonOf(c, u);
  return `<button class="poster lone pc cur vyunit" data-seau="${u.id}">${zoneArt(fac(c, u.zone))}<div class="pshade"></div><div class="pbody"><h3>${esc(u.title)}</h3><p class="pvs">${esc(u.code)} · ${dn ? 'Escale terminée' : nq < u.quests.length ? `${nq}/${u.quests.length} quêtes` : !eliteDone(c, u) ? `Élite : ${esc(fac(c, u.elite.name))}` : `Donjon : ${esc(D.dungeons[did].name)}`}</p></div></button>`;
};
const stopHead = (c, l) => { const st = c.voy.legs[l.id].st; return `<div class="mhead"><h2>${esc(l.code)} · ${esc(place(c, l))}</h2><span class="vyst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span></div>${canonBtn(`leg${+l.id > 1 ? l.id : ''}${c.faction}`, '', '', { label: 'Canon ou inventé ?' })}${unitCard(c, l)}`; };
function stopHTML(c, l) {
  const I = Y.islesOf(c), row = (a, ic, col, t, sub, dot) => `<button class="crybar" ${a}>${bare(ic, col, 34)}<span class="grow"><b>${t}</b><span class="small muted">${sub}</span></span>${dot ? '<em class="bnew">!</em>' : '<i class="chev">›</i>'}</button>`, m = Y.misOpen(c) && Y.misOf(c);
  const old = V().legs.slice(0, Y.legN(c) - 1).reverse(), all = Y.legN(c) >= V().legs.length, wait = !all && !Y.legNext(c);
  return `${stopHead(c, l)}
    ${m ? `<div class="crybar vymis ${m.got ? 'dn' : ''}">${bare('scroll', '#e8d3a0', 34)}<span class="grow"><b>Mission de bord</b><span class="small muted">${esc(m.txt)}${m.got ? ' · reçue' : m.n > 1 ? ` · ${m.at}/${m.n}` : ''}</span></span>${m.got ? '<b class="vyok">✓</b>' : ''}</div>` : ''}
    ${Y.warReady(c) ? row('data-war', 'g_pirate_cannon', '#ff8a6a', 'Campagne maritime', Y.warDue(c) ? 'Trois combats d\'affilée, une fois par semaine' : 'Gagnée cette semaine. Tu peux la rejouer', Y.warDue(c)) : ''}
    ${Y.compOpen(c) ? row('data-comp', 'coins', '#ffd24a', 'Ton comptoir', Y.compDue(c) ? 'Trois clients attendent' : 'Fermé pour aujourd\'hui', Y.compDue(c)) : ''}${Y.drawOpen(c) ? row('data-skd', 'w_quill_scroll', '#8fd9b2', 'Carnet de croquis', Y.drawDue(c) ? `Un croquis à légender : ${Y.renV(c, 'exp', 'b')} milles` : 'Croquis du jour fait', Y.drawDue(c)) : ''}
    ${I.map(i => { Y.isleTick(c, i.id); const n = Y.isleLeft(c, i.id), s = Y.isleSt(c, i.id); return row(`data-isle="${i.id}"`, 'w_island', '#7fd0a0', esc(hard(c) ? i.name[0] : i.name[1]), s.got.length >= 6 ? 'Entièrement fouillée. Elle change chaque semaine' : n ? `${n} lieu${n > 1 ? 'x' : ''} à fouiller aujourd'hui` : 'Reviens demain pour la suite', n > 0); }).join('')}
    ${I.some(i => !i.way) ? '' : row('data-ask', 'e_speech', '#ffd98a', 'Demander son chemin', 'On parle d\'une île, tout près d\'ici', true)}
    ${wait ? '<p class="small muted center vysoon">La croix suivante s\'ouvre quand l\'escale est terminée : cinq quêtes, l\'élite et le donjon.</p>' : all ? `<p class="small muted center vysoon">La ${['', 'deuxième', 'troisième', 'quatrième'][V().legs.length]} croix arrive dans une prochaine mise à jour.</p>` : ''}
    ${old.map(o => stopHead(c, o)).join('')}`;
}
export function wireAct3(c, redraw) {
  const on = (s, f) => $(s)?.addEventListener('click', f);
  on('[data-sail]', () => c.voy.run ? sail(c) : departView(c)); on('[data-port]', () => portView()); on('[data-vyrank]', () => rankView(c, redraw)); on('[data-war]', () => { Y.depart(c, null, 'war'); sail(c); });
  on('[data-comp]', () => Y.compDue(c) ? comptoir(c, redraw) : toast('Ton comptoir rouvre demain.')); on('[data-skd]', () => Y.drawDue(c) ? sketch(c, redraw) : toast('Un croquis par jour : reviens demain.')); on('[data-ask]', () => askWay(c, redraw));
  $$('[data-isle]').forEach(b => b.onclick = () => isleView(c, b.dataset.isle, redraw)); $$('[data-seau]').forEach(b => b.onclick = () => { sfx('tap'); UI.unit(b.dataset.seau); });
}

/* ---------- Le port : le navire, ses huit pièces ---------- */
export const portCard = c => c.voy ? `<button class="hmt" data-port>${shipPic(c, { mood: 'night' })}<span class="pshade"></span><span class="hmtx"><b>Le port</b><small>${c.voy.run ? 'Ton navire est en mer' : 'Ton navire, une pièce par bâtiment'}</small></span></button>` : '';
export const boardLine = (c, id) => { const p = c.voy && V().pieces.find(x => x.b === id); if (!p) return ''; const n = Math.min(4, bLevel(c, id)); return `<div class="panel vyboard"><span class="small muted">${bare('g_anchor', '#7fc3d9', 16)} À bord : ${esc(p.name.toLowerCase())}</span><b>${esc(eff(p, n))}</b>${n < 4 ? `<span class="small muted">Au niveau ${n + 1} : ${esc(low(eff(p, n + 1)))}</span>` : '<span class="small" style="color:var(--gold)">Au maximum</span>'}</div>`; };
const low = t => t[0].toLowerCase() + t.slice(1), cap = t => t[0].toUpperCase() + t.slice(1), eff = (p, n) => cap(p.fx[n].replace(/^\+ /, ''));
export function portView() {
  const c = UI.me(), gold = Y.gilded(c); if (gold && !c.voy.gold) return prestige(c);
  UI.page(`<div class="btab"><button class="btn ghost small" data-back>← ${UI.from()}</button><div class="vyport">${shipPic(c, { mood: 'day' })}${nameTag(c, 'mini full')}</div><div class="row vybtns"><button class="btn ghost" data-ren>${bare('w_quill_scroll', '#ffd24a', 18)} Le nom</button><button class="btn grow" data-go>${c.voy.run ? 'Reprendre la traversée' : 'Préparer le départ'}</button></div>
    <h3>Les huit pièces</h3><p class="small muted">Chaque bâtiment du Bastion équipe le navire. Aucun n'est obligatoire : on part et on arrive toujours, mais un bon navire pardonne plus d'erreurs. Touche une pièce pour ouvrir son bâtiment.</p>
    <div class="vypcs">${V().pieces.map(p => { const n = Math.min(4, bLevel(c, p.b)); return `<button data-pc="${p.b}">${bare(p.icon, n ? '#e0b34a' : '#8d8371', 34)}<span class="grow"><span class="row"><b class="grow">${esc(p.name)}</b>${lvlPips(n, 4)}</span><small>${esc(fac(c, p.look[n]))}</small><em>${esc(eff(p, n))}</em></span><i class="chev">›</i></button>`; }).join('')}</div>${gold ? '<p class="small center" style="color:var(--gold)">Huit pièces au maximum : voiles dorées, et le titre « Maitre à bord ».</p>' : `<p class="small muted center">Huit bâtiments au niveau 4 : des voiles dorées, le titre « Maitre à bord », et le droit d'écrire toi-même le nom du navire.</p>`}${canonBtn('ship', '', '', { label: 'Canon ou inventé ?' })}</div>`);
  $('[data-back]').onclick = () => UI.back(); $('[data-ren]').onclick = () => nameView(c, () => portView()); $('[data-go]').onclick = () => c.voy.run ? sail(c) : departView(c); $$('[data-pc]').forEach(b => b.onclick = () => UI.building(b.dataset.pc));
}
async function prestige(c) {
  c.voy.gold = 1; const t = ', Maitre à bord'; if (!c.ng.titles.includes(t)) c.ng.titles.push(t); saveLocal(); sfx('epic');
  await modal(`<div class="vysc">${shipPic(c, { mood: 'dusk' })}</div><h2 class="center">Les voiles dorées</h2><p class="center">Les huit bâtiments du Bastion sont au niveau 4. Tout le port est venu voir hisser les voiles.</p><p class="center" style="color:var(--gold)">Nouveau titre : <b>« Maitre à bord »</b></p><p class="small muted center">Au port, tu peux maintenant écrire toi-même le nom du navire.</p>`, [{ t: 'Hisser haut' }]); portView();
}

/* ---------- Avant de larguer les amarres ---------- */
const dayName = t => V().days[t].name, WIND = { p: ['Vent porteur', 'La première erreur du jour est offerte.', '#8fd9b2'], c: ['Vent contraire', 'La première erreur du jour compte double.', '#ff9a7a'] };
const dayChips = (D0, know, wind, cur = -1) => `<div class="vydays">${D0.map((d, i) => `<span class="${i === cur ? 'cur' : i < cur ? 'past' : ''}" ${i === cur ? 'aria-current="step"' : ''}><b>${i + 1}</b>${know || i <= cur ? bare(V().days[d.t].icon, '#fff3d6', 20) : '<i>?</i>'}${(wind || i <= cur) && d.w ? `<em class="w${d.w}" data-tip="${esc(WIND[d.w][0])} : ${d.w === 'p' ? 'la première erreur du jour est offerte' : 'la première erreur du jour compte double'}">${bare('g_windy_stripes', WIND[d.w][2], 13)}</em>` : ''}</span>`).join('')}</div>`;
export function departView(c) {
  const lib = Math.min(4, bLevel(c, 'library')), pick = Y.tal(c, 'exp', 'a'), S = c.voy.prep?.d === new Date().toDateString() ? c.voy.prep : null; let rt = 'std', wood = 0, dish = [], buy = 0, days = S?.days || Y.plan(V().routes[0]); c.voy.prep = { d: new Date().toDateString(), days }; let sel = null;
  const quit = () => { shut(); UI.home(); }, nx = Y.legNext(c), seen = V().legs.slice(0, Y.legN(c)), dest = [...(nx ? [nx] : []), ...seen.reverse()]; let l = dest[0];
  const draw = keep => {
    const y = $('.cro')?.scrollTop || 0, RT = Y.routesOf(c), D1 = Y.dishesOf(c), hull = Y.hullMax(c) + 20 * wood + (buy ? Y.renV(c, 'neg', 'a') : 0), food = Y.foodMax(c) + dish.length + (buy ? 1 : 0), W = c.mats.wood || 0, used = k => dish.filter(x => x === k).length;
    frame(M, 'Avant de partir', `<div class="vysc">${shipPic(c, { mood: 'dusk' })}${nameTag(c, 'mini full')}</div>
      <div class="vygs">${gauge('hull', hull, hull)}${gauge('food', food, food)}</div>
      ${dest.length > 1 ? `<h3>La destination</h3><div class="vyrt">${dest.map(d => { const st = c.voy.legs[d.id]?.st; return `<button class="${d === l ? 'on' : ''}" data-to="${d.id}"><b>${st ? esc(place(c, d)) : `La croix n° ${d.id}`}</b><small>${st ? `Refaire cette traversée : ${'★'.repeat(st)}${'☆'.repeat(3 - st)}` : 'Une nouvelle escale'}</small></button>`; }).join('')}</div>` : ''}
      <h3>La route</h3><div class="vyrt">${V().routes.map(r => { const ok = RT.includes(r); return `<button class="${rt === r.id ? 'on' : ''}" data-rt="${r.id}" ${ok ? '' : 'disabled'}><b>${esc(r.name)}</b><small>${ok ? esc(r.desc) : `${esc(UI.bname(c, 'hall'))}, niveau ${r.lv}`}</small></button>`; }).join('')}</div>
      <h3>Les cinq jours</h3>${dayChips(days, pick || lib >= 4, pick || lib >= 3)}<p class="small muted">${pick ? 'Tu choisis l\'ordre : touche deux jours pour les échanger. Les vents, eux, ne bougent pas.' : lib >= 4 ? 'Ta carte des vents montre les cinq jours.' : lib >= 3 ? 'Ta carte montre les vents, mais pas ce qui t\'attend.' : `Personne ne sait ce qui vous attend. ${esc(UI.bname(c, 'library'))} : au niveau 3, les vents ; au niveau 4, les cinq jours.`}</p>
      <h3>Les préparatifs</h3><div class="vyprep"><button data-wood ${W >= 2 * (wood + 1) && wood < 2 || wood ? '' : 'disabled'}>${bare('wood', '#c08a4a', 30)}<span class="grow"><b>Renforcer la coque</b><small>2 bois : +20 de coque, deux fois au plus. Tu as ${W} bois.</small></span><em>${wood}/2</em></button>
      ${D1.length ? D1.slice(0, 6).map(x => `<button data-dish="${x.k}" ${(dish.length < 2 && x.n > used(x.k)) || used(x.k) ? '' : 'disabled'}>${bare(x.d.icon, '#ffcf8a', 30)}<span class="grow"><b>${esc(x.d.name)}</b><small>+1 ration · tu en as ${x.n}</small></span><em>${used(x.k)}</em></button>`).join('') : '<p class="small muted">Un plat du garde-manger vaut une ration, deux au plus. Ton garde-manger est vide.</p>'}
      ${Y.tal(c, 'neg', 'a') ? `<button data-hag ${buy || c.voy.hag === new Date().toDateString() ? 'disabled' : ''}>${bare('e_speech', '#ffb84a', 30)}<span class="grow"><b>Le marchand du quai</b><small>${buy ? 'Un tonneau et du bon bois : à bord' : c.voy.hag === new Date().toDateString() ? 'Il a remballé pour aujourd\'hui' : `+1 ration et +${Y.renV(c, 'neg', 'a')} de coque. Le prix dépend de toi`}</small></span></button>` : ''}</div>
      <p class="small center vyreass">Tu peux partir maintenant. Ce que tu amélioreras plus tard montera à bord à la prochaine traversée.</p><div class="vyfoot"><button class="btn ghost" data-stay>Rester à quai</button><button class="btn grow" data-cast>Larguer les amarres</button></div>`, quit);
    if (keep) $('.cro').scrollTop = y;
    $$('[data-rt]').forEach(b => b.onclick = () => { if (rt === b.dataset.rt) return; const r = V().routes.find(x => x.id === b.dataset.rt), old = V().routes.find(x => x.id === rt), from = old.days.filter(t => !r.days.includes(t) || old.days.filter(z => z === t).length > r.days.filter(z => z === t).length), to = r.days.filter(t => !old.days.includes(t) || r.days.filter(z => z === t).length > old.days.filter(z => z === t).length); rt = r.id; sfx('tap'); if (from.length === 1 && to.length === 1) days.find(d => d.t === from[0]).t = to[0]; else days = Y.plan(r); c.voy.prep.days = days; draw(1); });
    $$('[data-to]').forEach(b => b.onclick = () => { l = dest.find(d => d.id === b.dataset.to); sfx('tap'); draw(1); });
    $('[data-wood]').onclick = () => { wood = wood < 2 && W >= 2 * (wood + 1) ? wood + 1 : 0; sfx('tap'); draw(1); };
    $$('[data-dish]').forEach(b => b.onclick = () => { const k = b.dataset.dish, x = D1.find(z => z.k === k); if (dish.length < 2 && x.n > used(k)) dish.push(k); else dish = dish.filter(z => z !== k); sfx('tap'); draw(1); });
    if (pick) $$('.vydays>span').forEach((e, i) => { e.classList.add('mv'); if (sel === i) e.classList.add('sel'); e.onclick = () => { if (sel == null) sel = i; else { [days[sel].t, days[i].t] = [days[i].t, days[sel].t]; sel = null; sfx('tap'); } c.voy.prep.days = days; draw(1); }; });
    $('[data-hag]')?.addEventListener('click', async () => { const p = await bargain(c); if (p != null) { buy = 1; c.copper -= p; c.voy.hag = new Date().toDateString(); saveLocal(); } draw(1); });
    $('[data-stay]').onclick = quit; $('[data-cast]').onclick = () => { delete c.voy.prep; Y.depart(c, l.id, rt, { wood, dish, buy, days }); sfx('horn'); sail(c); };
  };
  draw();
}
const G0 = { hull: ['g_sailboat', 'Coque', '#7fc3d9'], food: ['g_barrel', 'Vivres', '#e0b34a'] };
const gauge = (k, v, max) => `<div class="vyg ${k} ${v <= 0 ? 'zero' : v <= max * .34 ? 'low' : ''}" data-g="${k}">${bare(G0[k][0], G0[k][2], 24)}<span class="grow"><small>${G0[k][1]}</small><span class="bar"><i style="width:${max ? Math.max(0, Math.min(100, v / max * 100)) : 0}%"></i></span></span><b>${v}</b></div>`;

/* ---------- La traversée ---------- */
const WHO = { e: 'La vigie a compris à ta place', l: 'Le timonier relit la page avec toi', g: 'Le maitre d\'équipage te souffle la réponse', v: 'Le coq connaissait ce mot' };
export function sail(c) {
  const R = c.voy.run; if (!R) return UI.home(); const war = R.rt === 'war', know = Y.tal(c, 'exp', 'a') || bLevel(c, 'library') >= 4, wd = know || bLevel(c, 'library') >= 3; let busy = false; const foe = V().legs.find(x => x.id === R.leg)?.foe;
  const quit = async () => { if (await modal('<h2>Quitter le pont ?</h2><p>Ton navire t\'attend là où tu l\'as laissé, au même jour et à la même question.</p>', [{ t: 'Rester', c: 'ghost' }, { t: 'Quitter' }]) === 1) { saveLocal(); shut(); UI.home(); } };
  const day = () => R.D[R.d], T = () => V().days[day().t], foeShip = () => day().t !== 'voile' ? '' : `<g class="vyfoe ${R.foe <= 0 ? 'sunk' : ''}"><g transform="translate(420 107) scale(-.56 .56)">${shipG({ f: 'A', lv: { forge: 1, barracks: 1 }, sail: war ? [SAILS.pir, SAILS.ghost, ['#7a2a2a', '#4a1414', '#b86a5a']][R.d % 3] : SAILS.pir, flag: ['#1d1a22', '#fff'] })}</g></g>`;
  const scene = () => { const f = day().t === 'voile'; return shipScene({ ...look(c), mood: war ? ['day', 'dusk', 'night'][R.d % 3] : T().mood, x: f ? -30 : 32, y: f ? 82 : 39, s: f ? .66 : .84, extra: foeShip(), view: '0 40 400 236' }); };
  const shell = () => { frame({ b: '#2f7f9f' }, war ? `Combat ${R.d + 1} sur ${R.D.length}` : `Jour ${R.d + 1} sur ${R.D.length}`, `<div class="vysc big" data-sc>${scene()}<div class="vyfx"></div></div><div class="vygs" data-gs></div>${war ? '' : dayChips(R.D, know, wd, R.d)}<div class="vybd"></div>`, quit); gauges(); };
  const gauges = () => { const g = $('[data-gs]'); if (!g) return; g.innerHTML = gauge('hull', R.hull, R.max) + (war ? '' : gauge('food', R.food, R.fmax)) + (day().t === 'voile' ? `<div class="vyg foe">${bare('pirateflag', '#ff9a7a', 24)}<span class="grow"><small>Ennemi</small><span class="vypips">${Array.from({ length: Y.FOE }, (_, i) => `<i class="${i < R.foe ? 'on' : ''}"></i>`).join('')}</span></span></div>` : ''); };
  const bd = h => { const e = $('.vybd'); e.classList.remove('done'); e.innerHTML = h; return e; };
  const pop = (k, t) => { const e = $(`[data-g="${k}"]`); if (!e) return; const p = document.createElement('i'); p.className = 'vypop'; p.textContent = t; e.append(p); setTimeout(() => p.remove(), 1300); };

  // le matin : ce que le jour apporte
  const morning = o => {
    shell(); const w = day().w && WIND[day().w];
    bd(`<div class="vycard"><h2>${esc(war ? 'Une voile à l\'horizon' : T().name)}</h2><p class="km">${T().km}</p>${w ? `<p class="vywind" style="--wc:${w[2]}">${bare('g_windy_stripes', w[2], 20)} <span><b>${w[0]}.</b> ${day().w === 'p' && Y.renV(c, 'exp', 'a') > 1 ? `Tes ${['', '', 'deux', 'trois', 'quatre'][Y.renV(c, 'exp', 'a')]} premières erreurs du jour sont offertes.` : w[1]}</span></p>` : ''}<p class="small muted" data-ui>${esc(T().ask)}${o?.zero === 'food' ? '' : war ? '' : ' Une ration vient d\'être mangée.'}</p>${o?.zero === 'food' ? '<p class="vyzero">Plus de vivres. On pêche à la ligne : vous arriverez, mais l\'étoile des vivres est perdue.</p>' : ''}${day().t === 'voile' ? `<p class="small">${foe && !hard(c) ? `Pavillon ennemi : <b>${esc(foe.name)}</b>. ` : ''}Il faut ${Y.FOE} coups au but en cinq questions pour le faire fuir.</p>` : ''}<button class="btn block" data-n>Commencer</button></div>`);
    $('[data-n]').onclick = () => ask();
  };
  // une question
  const ask = () => {
    busy = false; const d = day(), t = d.t, it = t === 'journal' ? V().journal[d.ids[0]].l[R.q] : V()[t][d.ids[R.q]], first = R.q === 0;
    if (!$('.vybd') || !it) return shell(), ask(); const canHelp = mode(c) === 'classic' && !d.help, v = it.v || 'f', n = d.n;
    const head = `<div class="vyqn">${Array.from({ length: n }, (_, i) => `<i class="${i < R.q ? 'dn' : i === R.q ? 'cur' : ''}"></i>`).join('')}</div>`, help = canHelp ? '<button class="btn ghost small vyhelp" data-help>Aide</button>' : '';
    const opts = L => `<div class="vyopts">${L.map((o, i) => `<button class="opt" data-o="${i}">${km(c, o.km)}</button>`).join('')}</div>`;
    let say = null, after = '', L = [], good, helpFn;
    if (t === 'ecoute') {
      const heard = hasAudio(it.s[0], v); L = shuffle(it.o.map(([a, b], i) => ({ km: a, fr: b, ok: !i }))); say = heard ? it.s[0] : null; after = `${km(c, it.s[0])}${fr(c, it.s[1])}`;
      bd(`${head}<div class="vysay">${heard ? sayBtn(1) : ''}<div data-txt>${heard ? '' : km(c, it.s[0])}</div></div><p class="vyq">${km(c, it.q[0])}</p>${opts(L)}${help}`); helpFn = () => { $('[data-txt]').innerHTML = km(c, it.s[0]); };
    } else if (t === 'equipage') {
      L = shuffle([it.a, ...it.x].map((a, i) => ({ km: a, ok: !i }))); after = `${km(c, it.f)}${fr(c, it.s[1])}`; good = it.f; bd(`${head}<p class="vyq big">${gap(c, it.s[0])}</p><div data-txt></div>${opts(L)}${help}`); helpFn = () => { $('[data-txt]').innerHTML = fr(c, it.s[1], 'on'); };
    } else if (t === 'voile') {
      L = shuffle(it.o.map(([a, b], i) => ({ km: a, fr: b, ok: !i }))); after = `${km(c, it.o[0][0])}${fr(c, `${it.o[0][1]} : ${low(it.q[1])}`)}`; good = it.o[0][0]; say = it.q[0]; bd(`${head}<div class="vysay row">${sayBtn(0)}<p class="vyq grow">${km(c, it.q[0])}</p></div><div data-txt></div>${opts(L)}${help}`); helpFn = () => { $('[data-txt]').innerHTML = fr(c, it.q[1], 'on'); };
    } else if (t === 'journal') {
      const J = V().journal[d.ids[0]]; L = shuffle([it.a, ...it.x].map((a, i) => ({ km: a, ok: !i }))); after = fr(c, it.s[1], 'on') || km(c, it.f); good = it.f;
      bd(`${head}<div class="vypage"><b>${km(c, J.ti[0])}</b>${J.l.slice(0, R.q + 1).map((x, i) => `<p class="${i === R.q ? 'cur' : ''}">${i < R.q ? km(c, x.f) : gap(c, x.s[0])}</p>`).join('')}</div><div data-txt></div>${opts(L)}${help}`); helpFn = () => { $('[data-txt]').innerHTML = fr(c, it.s[1], 'on'); };
    } else if (t === 'troc') { say = it.s[0]; after = `${km(c, V().goods[it.a][1])}${fr(c, V().goods[it.a][2])}`; goodsHTML(c, it, head, help); helpFn = () => { $('[data-txt]').innerHTML = fr(c, it.s[1], 'on'); }; }
    else { // le grain : des gestes, dans l'ordre
      const heard = hasAudio(it.s[0], v), P = shuffle([...it.a, ...it.x]); let k = 0; say = heard ? it.s[0] : null; after = `${km(c, it.s[0])}${fr(c, it.s[1])}`;
      bd(`${head}<div class="vysay">${heard ? sayBtn(1) : ''}<div data-txt>${heard ? '' : km(c, it.s[0])}</div></div><p class="small muted center" data-ui>${it.a.length > 1 ? `${it.a.length} gestes, dans l'ordre` : 'Un seul geste'}</p><div class="vytiles">${P.map(a => `<button data-mv="${a}" aria-label="${esc(V().moves[a][2])}">${mv(a)}<em></em></button>`).join('')}</div>${help}`); helpFn = () => { $('[data-txt]').innerHTML = km(c, it.s[0]); };
      $$('[data-mv]').forEach(b => b.onclick = () => {
        if (busy) return; const a = b.dataset.mv; if (a !== it.a[k]) { b.classList.add('ko'); it.a.forEach((x, i) => { const e = $(`[data-mv="${x}"]`); e.classList.add('ok'); $('em', e).innerHTML = `<b>${i + 1}</b>`; }); return settle(false); }
        k++; b.disabled = true; b.classList.add('ok'); $('em', b).innerHTML = `<b>${k}</b>`; sfx('tap'); if (k === it.a.length) settle(true);
      });
    }
    const talk = () => say && speak(say, { voice: v }); $('[data-say]')?.addEventListener('click', talk); if (say) setTimeout(() => $('.vybd') && !busy && talk(), first ? 350 : 200);
    $('[data-help]')?.addEventListener('click', e => { d.help = 1; e.currentTarget.remove(); helpFn(); saveLocal(); });
    $$('[data-o]').forEach(b => b.onclick = () => { if (busy) return; const o = L[+b.dataset.o]; b.classList.add(o.ok ? 'ok' : 'ko'); if (!o.ok) $$('[data-o]')[L.findIndex(x => x.ok)].classList.add('ok'); settle(o.ok); });
    $$('[data-gd]').forEach(b => b.onclick = () => { if (busy) return; const ok = b.dataset.gd === it.a; b.classList.add(ok ? 'ok' : 'ko'); if (!ok) $(`[data-gd="${it.a}"]`).classList.add('ok'); settle(ok); });
    const settle = ok => { busy = true; $$('.vybd button').forEach(b => { b.disabled = true; }); $('[data-help]')?.remove(); const o = Y.reply(c, R, ok); saveLocal(); result(ok, o, after, good || say, v, t); };
    window.__azkSea = () => ({ t, a: t === 'grain' ? it.a : t === 'troc' ? it.a : L.findIndex(x => x.ok), run: R });
  };
  const result = async (ok, o, after, said, v, t) => {
    const sc = $('[data-sc]'); let txt = '';
    if (ok) { sfx('ok'); if (t === 'voile') { shot(sc, true); txt = o.why === 'bordee' ? `Bordée ! L'ennemi perd ${o.foe} crans.${o.fix ? ` Coque +${o.fix}.` : ''}` : o.why === 'eperon' ? 'Éperon ! L\'ennemi perd 2 crans.' : 'Touché !'; if (o.won) txt = 'L\'ennemi baisse pavillon !'; } else txt = 'Bien vu.'; const m = t === 'ecoute' && Y.misStep(c, 'ear'); if (m) misGot(c, m); }
    else {
      sfx('ko'); if (t === 'voile' && o.hull) shot(sc, false); if (o.hull) { sc.classList.remove('hit'); void sc.offsetWidth; sc.classList.add('hit'); sfx('hit'); }
      txt = o.why === 'wind' ? 'Le vent te porte : cette erreur ne coute rien.' : o.why === 'post' ? `${WHO[o.dom]} : cette erreur ne coute rien.` : o.why === 'care' ? 'Le marin que tu as soigné rattrape ton erreur.' : o.prow && !o.hull ? 'Ta figure de proue fait hésiter l\'ennemi : il manque son tir.' : o.hull ? `−${o.hull} de coque.${o.dbl ? ' Le vent contraire double le choc.' : ''}${o.rep ? ` Le charpentier colmate : +${Y.REPAIR}.` : ''}` : `−${o.food} ration${s_(o.food)}.${o.dbl ? ' Le vent contraire double la perte.' : ''}`;
      if (o.zero) txt += o.zero === 'hull' ? ' La coque est percée ! L\'équipage écope : vous arriverez, mais l\'étoile de la coque est perdue.' : ' Plus de vivres ! On pêche à la ligne : vous arriverez, mais l\'étoile des vivres est perdue.';
    }
    if (o.hull) pop('hull', `−${o.hull}`); if (o.food) pop('food', `−${o.food}`); gauges();
    if (o.won) { const f = $('.vyfoe'); f?.classList.add('sunk'); sfx('epic'); }
    const e = $('.vybd'); e.classList.add('done'); e.insertAdjacentHTML('beforeend', `<div class="vyres ${ok ? 'ok' : 'ko'}"><p data-ui>${txt}</p>${after ? `<div class="vyaf">${said && hasAudio(said, v) ? sayBtn(0, 'data-re') : ''}<div class="grow">${after}</div></div>` : ''}<button class="btn block" data-n>${Y.dayOver(R) ? (Y.lastDay(R) ? 'Terre !' : war ? 'Combat suivant' : 'Le soir tombe') : 'Continuer'}</button></div>`);
    $('[data-re]')?.addEventListener('click', () => speak(said, { voice: v })); if (said && hasAudio(said, v)) setTimeout(() => $('[data-re]') && speak(said, { voice: v }), 350);
    const n = $('[data-n]'); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); n.onclick = async () => {
      if (!Y.dayOver(R)) return ask();
      const d = day(); if (d.t === 'grain' && !d.err) { const m = Y.misStep(c, 'dry'); if (m) misGot(c, m); } if (d.t === 'journal' && !d.err) { const m = Y.misStep(c, 'log'); if (m) misGot(c, m); } if (d.won) { const m = Y.misStep(c, 'win'); if (m) misGot(c, m); }
      if (d.won && c.voy.way === 'cor' && !war && !d.prize) await prize(d);
      if (Y.lastDay(R)) return land(c, R); if (war) { Y.nextDay(c, R); return morning(); } evening();
    };
  };
  const shot = (sc, mine) => { const f = $('.vyfx', sc); if (!f) return; const b = document.createElement('i'); b.className = 'vyball ' + (mine ? 'me' : 'foe'); f.append(b); setTimeout(() => b.remove(), 700); sfx('hit'); };
  // Corsaire : une caisse au choix dans les cales de l'ennemi
  const prize = d => new Promise(res => {
    d.prize = 1; const P = [['ឈើ', 'wood', { wood: 3 }], ['ថ្ម', 'stone', { stone: 2 }], ['ដែក', 'iron', { iron: 2 }]];
    bd(`<div class="vycard"><h2>Une prise !</h2><p data-ui>L'ennemi abandonne trois caisses. Tu n'as de place que pour une.</p><div class="vytiles three">${P.map((x, i) => `<button data-p="${i}">${bare(D.bastion.materials[x[1]].icon, D.bastion.materials[x[1]].color, 40)}<span>${km(c, x[0])}</span></button>`).join('')}</div></div>`);
    $$('[data-p]').forEach(b => b.onclick = async () => { const x = P[+b.dataset.p], g = giveMats(c, x[2]); speak(x[0]); saveLocal(); sfx('loot'); toast(`+${Object.values(x[2])[0]} ${D.bastion.materials[x[1]].name.toLowerCase()}`); $$('[data-p]').forEach(z => { z.disabled = true; }); await wait(700); res(g); });
  });
  // le soir : pêcher, soigner, écouter celui qui veille
  const evening = () => {
    const d = day(), vy = `vy${R.leg}${finB(c) ? 'B' : 'A'}`, watch = R.d === 2 && !c.ng.story[vy]; shell(); $('[data-sc]').innerHTML = shipScene({ ...look(c), mood: 'night', x: 32, y: 39, s: .84, view: '0 40 400 236' });
    bd(`<div class="vycard"><h2>Le soir</h2><p data-ui>${d.t === 'voile' ? (d.won ? 'L\'ennemi a fui. ' : 'L\'ennemi s\'est éloigné dans la brume. ') : ''}${!d.err ? 'Une journée sans une erreur.' : `${d.err} erreur${s_(d.err)} aujourd'hui.`} ${R.food ? `Il reste ${R.food} ration${s_(R.food)}.` : 'Il ne reste plus de vivres.'}</p><div class="vyprep">
      ${Y.canFish(c, R) ? `<button data-fish>${bare('p_fishing', '#7fc3d9', 30)}<span class="grow"><b>Jeter une ligne</b><small>Une prise vaut une ration, une fois par traversée</small></span></button>` : ''}${Y.canCare(c, R) ? `<button data-care>${bare('w_bandage_roll', '#e9e2d6', 30)}<span class="grow"><b>Soigner un marin</b><small>Un bandage : il rattrapera ta prochaine erreur</small></span></button>` : ''}
      ${watch ? `<button data-watch class="due">${bare('g_lantern_flame', '#ffcf6a', 30)}<span class="grow"><b>Quelqu'un veille sur le pont</b><small>Le quart de nuit</small></span></button>` : ''}</div><button class="btn block" data-n>Dormir</button></div>`);
    $('[data-fish]')?.addEventListener('click', () => lineFish(evening)); $('[data-care]')?.addEventListener('click', () => { const b = Y.care(c, R); if (b) { sfx('heal'); toast('Il te remercie : ta prochaine erreur est couverte.'); evening(); } });
    $('[data-watch]')?.addEventListener('click', async () => { await UI.play(c, vy); shell(); evening(); }); $('[data-n]').onclick = () => { const o = Y.nextDay(c, R); morning(o); };
  };
  const lineFish = back => {
    const F = shuffle((D.prof.fish || []).filter(f => f.km)).slice(0, 3), g = F[Math.random() * 3 | 0]; if (!g) return back();
    bd(`<div class="vycard"><h2>Une touche !</h2><div class="vyfish">${fishSVG(g.id)}</div><p data-ui>Comment s'appelle ta prise ?</p><div class="vyopts">${F.map((f, i) => `<button class="opt" data-fi="${i}">${km(c, f.km)}</button>`).join('')}</div></div>`);
    $$('[data-fi]').forEach(b => b.onclick = async () => { const ok = F[+b.dataset.fi] === g; $$('[data-fi]').forEach(x => { x.disabled = true; }); b.classList.add(ok ? 'ok' : 'ko'); if (!ok) $$('[data-fi]')[F.indexOf(g)].classList.add('ok'); sfx(ok ? 'ok' : 'ko'); speak(g.km); Y.fishGot(c, R, ok); gauges(); if (ok) pop('food', '+1'); await voiceEnd(1300); back(); });
  };
  if (Y.dayOver(R)) { if (Y.lastDay(R)) return land(c, R); if (war) { Y.nextDay(c, R); return morning(); } shell(); return evening(); }
  if (R.q === 0) morning(); else { shell(); ask(); }
}
const gap = (c, t) => t.split('___').map(x => x ? km(c, x) : '').join('<span class="vygap">…</span>');
// la voile hissée ou repliée : dessinées ici, l'icône de voile de la collection ressemble à une cloche
const mv = a => a === 'up' || a === 'down' ? `<svg class="vysl" viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M17 3V46" stroke="#fff3d6" stroke-width="3.4" stroke-linecap="round"/><path d="M4 8H30" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>${a === 'up' ? '<path d="M5 10H29Q36 22 31 35Q17 28 3 35Q9 22 5 10Z" fill="#fff3d6"/>' : '<path d="M4 9H30Q32 16 26 15Q23 19 19 15Q15 19 12 15Q5 17 4 9Z" fill="#fff3d6"/>'}<path d="${a === 'up' ? 'M41 40V16M35 23L41 15L47 23' : 'M41 14V38M35 31L41 39L47 31'}" stroke="#ffd24a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>` : bare(V().moves[a][0], '#fff3d6', 44);
const goodsHTML = (c, it, head, help = '') => { const e = $('.vybd'); e.innerHTML = `${head}<div class="vysay row">${sayBtn(0)}<p class="vyq grow">${km(c, it.s[0])}</p></div><div data-txt></div><div class="vytiles">${shuffle([it.a, ...it.x]).map(a => `<button data-gd="${a}" aria-label="${esc(V().goods[a][2])}">${bare(V().goods[a][0], '#ffe9b0', 44)}<em></em></button>`).join('')}</div>${help}`; };
const misGot = (c, m) => { giveMats(c, Y.MIS_PAY); saveLocal(); sfx('loot'); toast(`<b>Mission de bord remplie</b><br>${esc(m.txt)}<br>+3 bois, +2 pierres, +2 fers`, 3600); };

/* ---------- L'arrivée ---------- */
async function land(c, R) {
  const P = Y.voyPay(c, R), l = V().legs.find(x => x.id === R.leg), war = R.rt === 'war', neg = Y.tal(c, 'neg', 'b') && !war, before = Y.palOf(c); Y.arrive(c, R, P); shut();
  const li = (ok, t) => `<div class="vyli ${ok ? 'ok' : ''}">${ok ? '★' : '☆'} ${t}</div>`;
  await UI.results({ title: war ? 'Campagne maritime' : place(c, l), art: shipPic(c, { mood: 'dusk', cls: 'bgart' }), stars: P.st, xp: P.xp, copper: P.copper, msg: `${li(1, war ? 'La campagne est finie.' : 'Tu es arrivé à bon port.')}${li(!R.h0, R.h0 ? 'La coque a été percée.' : `La coque a tenu : ${R.hull} points.`)}${war ? li(R.won >= R.D.length, `${R.won} combat${s_(R.won)} gagné${s_(R.won)} sur ${R.D.length}.`) : li(!R.f0, R.f0 ? 'Les vivres ont manqué.' : `Les vivres ont suffi : ${R.food ? `${R.food} ration${s_(R.food)} de reste` : 'pile assez'}.`)}${neg ? `<div class="vyli">Cargaison fragile : prime × ${(2 * Math.max(0, 1 - Y.renV(c, 'neg', 'b') / 100 * R.hits)).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</div>` : ''}${P.first || P.up || war ? '' : '<div class="small muted">Déjà fait : la prime d\'une traversée rejouée est plus petite, et baisse au fil de la journée.</div>'}` });
  if (P.first) { await UI.play(c, `vy${l.id}z${c.faction}`); await parcel(c, l); }
  if (Y.palOf(c) > before && Y.voyTodo(c).length) return rankView(c, () => UI.home());
  UI.home();
}
// Le courrier du port d'attache : le colis, puis la lettre
async function parcel(c, l) {
  const got0 = Array.isArray(c.voy.mail) ? c.voy.mail : c.voy.mail ? ['1'] : []; if (got0.includes(l.id)) return; c.voy.mail = [...got0, l.id]; const n = Math.min(4, bLevel(c, 'post')), g = Y.MAIL[n]; saveLocal();
  if (g) { const got = giveMats(c, g); saveLocal(); await openReward({ done: 'Merci !', steps: [{ art: 'chest', pal: 'sea', emblem: 'mailbox', title: 'Un colis du port d\'attache', sub: esc(fac(c, V().letter.who)), col: '#7fc3d9', gains: LG.mats(c, got) }] }); }
  const T0 = l.letter || V().letter, pr = c.voy.re?.[+l.id - 1], T = { ...T0, s: pr === 1 ? T0.sok || T0.s : pr === 0 ? T0.sko || T0.s : T0.s }, who = fac(c, V().letter.who), ans = n >= 4, L = shuffle(T.o.map(([a, b], i) => ({ km: a, fr: b, ok: !i })));
  await new Promise(done => {
    frame({ b: '#c9a36a' }, 'Une lettre de la maison', `<div class="vypage letter"><div class="row">${hasAudio(T.s[0], 'm') ? sayBtn(0) : ''}<b class="grow">${esc(who)}</b></div>${T.s[0].split('។').filter(x => x.trim()).map(x => `<p>${km(c, x.trim() + '។')}</p>`).join('')}${fr(c, T.s[1], 'on')}</div>${ans ? `<p class="crask"><span data-ui>Que lui réponds-tu ?</span></p><div class="vyopts">${L.map((o, i) => `<button class="opt" data-o="${i}">${km(c, o.km)}</button>`).join('')}</div><p class="crmsg"></p>` : '<button class="btn block" data-n>Ranger la lettre</button>'}`, () => { shut(); done(); });
    $('[data-say]')?.addEventListener('click', () => speak(T.s[0], { voice: 'm' })); $('[data-n]')?.addEventListener('click', () => { shut(); done(); });
    $$('[data-o]').forEach(b => b.onclick = async () => { const o = L[+b.dataset.o]; $$('[data-o]').forEach(x => { x.disabled = true; }); b.classList.add(o.ok ? 'ok' : 'ko'); if (!o.ok) $$('[data-o]')[L.findIndex(x => x.ok)].classList.add('ok'); sfx(o.ok ? 'ok' : 'ko'); speak(T.o[0][0], { voice: c.sex }); (c.voy.re ||= {})[l.id] = o.ok ? 1 : 0; if (o.ok) giveMats(c, { scroll: 2 }); saveLocal(); $('.crmsg').innerHTML = `<span data-ui>${o.ok ? 'Ta réponse est partie : +2 parchemins.' : 'Ta réponse est partie, un peu bizarre.'}</span>${fr(c, T.o[0][1])}`; await voiceEnd(2200); shut(); done(); });
  });
}

/* ---------- Les rangs, la voie et les carrefours ---------- */
export function rankView(c, back) {
  const p = Y.palOf(c), todo = Y.voyTodo(c), w = Y.wayOf(c), quit = () => { shut(); back(); }, L = V().ranks;
  if (todo[0] === 'way') return wayView(c, back); if (todo[0] === 't2') return forkView(c, back); if (todo[0] === 'ren') return renView(c, back);
  const t = w && c.voy.t?.[2] && w.t2.find(x => x.k === c.voy.t[2]);
  frame({ b: w?.col || M.b }, 'Rang de marin', `<div class="vysc">${shipPic(c, { mood: 'dusk' })}${nameTag(c, 'mini full')}</div><div class="vyrk">${L.map(r => `<span class="${p >= r.p ? 'on' : ''}"><b>${esc(r.name)}</b><small>${r.p ? `palier ${r.p}` : 'départ'}</small></span>`).join('')}</div>
    <p>Au niveau 60, toute ton XP devient des <b>milles</b> : 15 XP font 1 mille. Tu en as <b>${xpf(Math.floor(c.voy.mi || 0))}</b>.</p><p class="small muted">Le palier 1 s'ouvre à ta première arrivée, puis un palier tous les ${xpf(V().pal)} milles. Chaque escale ouvre deux paliers : pour l'instant, on s'arrête au palier ${Y.palCap()}, et les milles gagnés en plus sont gardés.</p>
    ${w ? `<div class="panel vyw" style="--wc:${w.col}"><div class="row">${bare(w.icon, w.col, 40)}<div class="grow"><b>${esc(w.name)}</b><small>${esc(w.base)}</small></div></div></div>${t ? `<div class="panel vyw" style="--wc:${w.col}"><div class="row">${bare(t.icon, w.col, 34)}<div class="grow"><b>${esc(t.name)}</b><small>${esc(t.txt)}</small>${renPips(c)}${Y.ren(c) ? `<small class="vyup">${esc(t.up[Y.ren(c) - 1])}</small>` : ''}</div></div></div>` : ''}` : ''}${Y.renCan(c) ? `<button class="btn block" data-re>Placer un renfort</button><button class="btn ghost block" data-n>Fermer</button>` : '<button class="btn block" data-n>Fermer</button>'}`, quit); $('[data-n]').onclick = quit; $('[data-re]')?.addEventListener('click', () => renView(c, back));
}
const renPips = c => `<span class="vypips ren" role="img" aria-label="${Y.ren(c)} renfort${s_(Y.ren(c))} sur ${Y.REN}">${Array.from({ length: Y.REN }, (_, i) => `<i class="${i < Y.ren(c) ? 'on' : ''}"></i>`).join('')}</span>`;
// Un renfort : le poser sur un talent, ou le garder pour un talent des prochains carrefours
function renView(c, back) {
  const w = Y.wayOf(c), t = w.t2.find(x => x.k === c.voy.t[2]), n = Y.ren(c), left = Y.renLeft(c), quit = () => { shut(); back(); };
  frame({ b: w.col }, `Palier ${Y.palOf(c)} : un renfort`, `<p class="crask"><span data-ui>${left > 1 ? `Tu as <b>${left} renforts</b> à placer.` : 'Tu as <b>un renfort</b> à placer.'} Trois au plus par talent, et tu n'en auras que quatorze pour tes cinq talents.</span></p><div class="panel vyw" style="--wc:${w.col}"><div class="row">${bare(t.icon, w.col, 44)}<div class="grow"><b>${esc(t.name)}</b><small>${esc(t.txt)}</small>${renPips(c)}${n ? `<small class="vyup">Aujourd'hui : ${esc(low(t.up[n - 1]))}</small>` : ''}</div></div></div><p class="center">Avec ce renfort : <b>${esc(low(t.up[n]))}</b></p><button class="btn block" data-y>Renforcer ${esc(t.name)}</button><button class="btn ghost block" data-k>Le garder pour plus tard</button><p class="small muted center">Un renfort gardé reste à toi. Un talent t'attend au palier 6.</p>`, quit);
  $('[data-y]').onclick = () => { if (!Y.setRen(c)) return; sfx('epic'); toast(`<b>${esc(t.name)}</b><br>${esc(t.up[n])}`); shut(); Y.renCan(c) ? renView(c, back) : back(); };
  $('[data-k]').onclick = () => { Y.holdRen(c); sfx('tap'); quit(); };
}
function wayView(c, back) {
  const W = V().ways; frame(M, 'Palier 1 : ta voie', `<p class="crask"><span data-ui>Trois façons de prendre la mer. Une seule sera la tienne, <b>pour tout le voyage</b>.</span></p><div class="vyways">${W.map(w => `<button data-w="${w.id}" style="--wc:${w.col}"><span class="vysc">${shipScene({ ...look(c), sail: SAILS[w.id], mood: 'day', view: '40 20 330 230' })}</span><span class="vywt"><b>${bare(w.icon, w.col, 24)} ${esc(w.name)}</b><small>${esc(w.desc)}</small></span></button>`).join('')}</div><button class="btn ghost block" data-n>Y réfléchir encore</button>`, () => { shut(); back(); });
  $('[data-n]').onclick = () => { shut(); back(); };
  $$('[data-w]').forEach(b => b.onclick = async () => {
    const w = W.find(x => x.id === b.dataset.w); sfx('tap');
    if (await modal(`<div class="vysc">${shipScene({ ...look(c), sail: SAILS[w.id], mood: 'dusk' })}</div><h2>${esc(w.name)}</h2><p>${esc(w.base)}</p><p class="small muted">${esc(w.ship)} Au palier 2, tu choisiras entre :</p><ul class="how small">${w.t2.map(t => `<li><b>${esc(t.name)}</b> : ${esc(t.txt)}</li>`).join('')}</ul><p class="small" style="color:var(--gold)">Ce choix est définitif.</p>`, [{ t: 'Revoir les trois', c: 'ghost' }, { t: `Devenir ${low(w.name)}` }]) !== 1) return;
    if (!Y.setWay(c, w.id)) return; sfx('epic'); frame({ b: w.col }, '', `<div class="crres" style="--q:${w.col}"><div class="ic">${bare(w.icon, w.col, 80)}</div><p class="q">${esc(w.name)}</p><p>${esc(w.base)}</p><div class="vysc">${shipPic(c, { mood: 'dusk' })}</div><div class="act"><button class="btn" data-n>Hisser ces voiles</button></div></div>`, () => { shut(); back(); }); $('[data-n]').onclick = () => { shut(); back(); };
  });
}
function forkView(c, back) {
  const w = Y.wayOf(c); frame({ b: w.col }, 'Palier 2 : un carrefour', `<p class="crask"><span data-ui>Un talent sur deux. L'autre est <b>perdu</b> pour ce voyage.</span></p><div class="vyforks">${w.t2.map(t => `<button data-k="${t.k}" style="--wc:${w.col}">${bare(t.icon, w.col, 48)}<b>${esc(t.name)}</b><small>${esc(t.txt)}</small></button>`).join('')}</div><button class="btn ghost block" data-n>Y réfléchir encore</button>`, () => { shut(); back(); });
  $('[data-n]').onclick = () => { shut(); back(); };
  $$('[data-k]').forEach(b => b.onclick = async () => { const t = w.t2.find(x => x.k === b.dataset.k); if (await modal(`<h2>${esc(t.name)}</h2><p>${esc(t.txt)}</p><p class="small" style="color:var(--gold)">Ce choix est définitif.</p>`, [{ t: 'Revoir', c: 'ghost' }, { t: 'Choisir ce talent' }]) !== 1) return; if (Y.setTal(c, t.k)) { sfx('epic'); toast(`<b>${esc(t.name)}</b> est à toi.`); } shut(); back(); });
}

/* ---------- Les îles ---------- */
const PIN = { phare: [[70, 212], [132, 150], [206, 128], [262, 214], [318, 96], [340, 170]], nulle: [[96, 142], [160, 190], [214, 150], [70, 216], [288, 132], [330, 184]] };
function isleArt(id) {
  const a = id === 'nulle', P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-3 0 Q2 -22 -2 -44 L4 -44 Q8 -22 5 0 Z', '#6b4427')}${[-160, -130, -50, -20, -90].map(r => `<ellipse cx="17" cy="0" rx="18" ry="4.4" fill="#2f8f5a" transform="translate(1 -45) rotate(${r})"/>`).join('')}<circle cx="0" cy="-41" r="3.4" fill="#7a4a24"/><circle cx="6" cy="-41" r="3.4" fill="#8a5a30"/></g>`;
  return `<svg class="shipart" viewBox="0 40 400 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sea(a ? 'dusk' : 'day')}${P('M20 236 Q60 176 130 170 Q200 120 270 166 Q350 168 384 236 Z', '#d9bf86')}${P('M74 206 Q120 150 200 134 Q270 128 340 200 Q280 214 200 208 Q130 220 74 206 Z', a ? '#3f8a5a' : '#6aa060')}${a ? P('M250 176 L286 96 L324 176 Z', '#6d6a72') + P('M280 110 L286 96 L292 110 L289 170 L282 170 Z', '#bfe6ee') + [[206, 168], [222, 162], [238, 168], [214, 178], [232, 178]].map(([x, y]) => P(`M${x} ${y} l3 -12 l6 0 l2 12 z`, '#8f8a94')).join('') : P('M170 172 L206 102 L246 172 Z', '#7c776f') + P('M194 172 Q196 146 208 146 Q220 146 222 172 Z', '#1c1a20') + P('M306 178 L311 104 H327 L332 178 Z', '#cfc7b8') + P('M306 104 L319 88 L332 104 Z', '#8a3a2e') + P('M311 120 h16 v7 h-16 z M309 146 h20 v7 h-20 z', '#a4483a')}${a ? palm(126, 178) + palm(150, 186, .8) + P('M90 184 q-22 -44 14 -46 q30 0 18 46 z', '#2a6b48') : palm(118, 186, 1.1) + palm(140, 192, .8)}${a ? '' : P('M240 226 H292 Q284 240 268 240 H252 Q244 238 240 226 Z', '#7d5a38') + `<ellipse cx="346" cy="196" rx="16" ry="5" fill="#8fdcff"/>`}${waves(a ? 'dusk' : 'day')}</svg>`;
}
export function isleView(c, id, back) {
  const I = V().isles.find(i => i.id === id), rich = bLevel(c, 'library') >= 2, st = Y.isleTick(c, id), quit = () => { shut(); back(); }, F = f => Object.entries(f).map(([k, v]) => k === 'cp' ? money(v) : k === 'mi' ? `${v} milles` : `${v} ${D.bastion.materials[k].name.toLowerCase()}`).join(', ');
  const draw = () => {
    const n = Y.isleLeft(c, id); frame({ b: '#4f9f7a' }, esc(hard(c) ? I.name[0] : I.name[1]), `<div class="vysc isle">${isleArt(id)}${I.sp.map((x, i) => `<button class="vypin ${st.got.includes(i) ? 'dn' : ''}" data-i="${i}" style="left:${PIN[id][i][0] / 4}%;top:${(PIN[id][i][1] - 40) / 2.36}%" ${st.got.includes(i) || !n ? 'disabled' : ''} aria-label="${esc(x.n[1])}">${st.got.includes(i) ? '✓' : i + 1}</button>`).join('')}</div>
      <p class="center">${st.got.length >= 6 ? 'Tu as tout fouillé. La mer y déposera autre chose la semaine prochaine.' : n ? `Encore <b>${n}</b> lieu${n > 1 ? 'x' : ''} aujourd'hui.` : 'Ta monture est fatiguée : reviens demain.'}</p><div class="vyisl">${I.sp.map((x, i) => `<button data-i="${i}" ${st.got.includes(i) || !n ? 'disabled' : ''}><b>${i + 1}</b><span class="grow">${km(c, x.n[0])}${fr(c, x.n[1])}</span>${st.got.includes(i) ? '<em>✓</em>' : rich ? `<em>${F(Y.findOf(id, i))}</em>` : '<i class="chev">›</i>'}</button>`).join('')}</div>`, quit);
    $$('[data-i]').forEach(b => b.onclick = () => dig(+b.dataset.i));
  };
  const dig = i => {
    const x = I.sp[i], L = shuffle(x.o.map(([a, b], k) => ({ km: a, fr: b, ok: !k }))); frame({ b: '#4f9f7a' }, esc(hard(c) ? x.n[0] : x.n[1][0].toUpperCase() + x.n[1].slice(1)), `<div class="vypage"><div class="row">${sayBtn(0)}<p class="grow">${km(c, x.s[0])}</p></div></div><p class="vyq">${km(c, x.q[0])}</p><div class="vyopts">${L.map((o, k) => `<button class="opt" data-o="${k}">${km(c, o.km)}</button>`).join('')}</div><div data-res></div>`, draw);
    $('[data-say]').onclick = () => speak(x.s[0]); setTimeout(() => $('[data-say]') && speak(x.s[0]), 300);
    $$('[data-o]').forEach(b => b.onclick = () => {
      const o = L[+b.dataset.o]; $$('[data-o]').forEach(z => { z.disabled = true; }); b.classList.add(o.ok ? 'ok' : 'ko'); if (!o.ok) $$('[data-o]')[L.findIndex(z => z.ok)].classList.add('ok'); let t;
      if (o.ok) { const g = Y.dig(c, id, i); if (g) { const { cp, mi, ...m } = g; if (cp) c.copper += cp; if (mi) c.voy.mi += mi; giveMats(c, m); t = `Trouvé : <b>${F(g)}</b>.`; } sfx('loot'); const ms = Y.misStep(c, 'isle'); if (ms) misGot(c, ms); } else { const s = Y.isleSt(c, id); if (s.d !== new Date().toDateString()) { s.d = new Date().toDateString(); s.n = 0; } s.n++; sfx('ko'); t = 'Tu repars les mains vides. Ce lieu attendra ton retour.'; }
      saveLocal(); $('[data-res]').innerHTML = `<div class="vyres ${o.ok ? 'ok' : 'ko'}"><p data-ui>${t}</p>${hard(c) ? '' : `<div class="vyaf"><div class="grow">${fr(c, x.s[1], 'on')}</div></div>`}<button class="btn block" data-n>Continuer</button></div>`; $('[data-n]').onclick = draw; $('[data-n]').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    window.__azkIsle = () => L.findIndex(o => o.ok);
  };
  draw();
}
// Sans carte : on écoute les gens du port
function askWay(c, back) {
  const T = V().ask, L = shuffle(T.o.map(([a, b], i) => ({ km: a, ok: !i }))), heard = hasAudio(T.s[0], T.v); frame(M, 'Demander son chemin', `<p class="crask"><span data-ui>Une marchande connait l'endroit. Écoute-la bien.</span></p><div class="vysay">${heard ? sayBtn(1) : ''}<div data-txt>${heard ? '' : km(c, T.s[0])}</div></div><p class="vyq">${km(c, T.q[0])}</p><div class="vyopts">${L.map((o, i) => `<button class="opt" data-o="${i}">${km(c, o.km)}</button>`).join('')}</div><p class="crmsg"></p>`, () => { shut(); back(); });
  const say = () => speak(T.s[0], { voice: T.v }); $('[data-say]')?.addEventListener('click', say); setTimeout(() => $('[data-say]') && say(), 350);
  $$('[data-o]').forEach((b, i) => b.onclick = async () => { if (!L[i].ok) { sfx('ko'); b.classList.add('ko'); b.disabled = true; return void ($('.crmsg').innerHTML = '<span data-ui>Elle secoue la tête, et recommence. Réécoute-la.</span>'); } b.classList.add('ok'); sfx('epic'); c.voy.ask = 1; saveLocal(); $('[data-txt]').innerHTML = km(c, T.s[0]) + fr(c, T.s[1], 'on'); $('.crmsg').innerHTML = '<span data-ui>L\'île est sur ta carte.</span>'; $$('[data-o]').forEach(x => { x.disabled = true; }); await wait(2600); if ($('.crmsg')) { shut(); back(); } });
}

/* ---------- Le comptoir, le carnet, le marchand ---------- */
function comptoir(c, back) {
  const T = shuffle(V().troc).slice(0, 3); let k = 0, ok = 0; const quit = () => { shut(); back(); };
  const next = () => {
    if (k === 3) { const cp = ok * 1500; c.copper += cp; Y.stamp(c, 'comp'); sfx(ok ? 'loot' : 'tap'); frame({ b: '#e0a04a' }, '', `<div class="crres" style="--q:#e0a04a"><div class="ic">${bare('coins', '#ffd24a', 80)}</div><p class="q">${ok} client${s_(ok)} content${s_(ok)}</p><p>${cp ? `Recette du jour : ${money(cp)}` : 'Personne n\'a rien acheté. Demain sera meilleur.'}</p><div class="act"><button class="btn" data-n>Fermer la boutique</button></div></div>`, quit); $('[data-n]').onclick = quit; return; }
    const it = T[k]; frame({ b: '#e0a04a' }, 'Ton comptoir', '<div class="vybd"></div>', quit); goodsHTML(c, it, `<div class="vyqn">${[0, 1, 2].map(i => `<i class="${i < k ? 'dn' : i === k ? 'cur' : ''}"></i>`).join('')}</div>`); const say = () => speak(it.s[0], { voice: it.v }); $('[data-say]').onclick = say; setTimeout(() => $('[data-say]') && say(), 300);
    $$('[data-gd]').forEach(b => b.onclick = () => { const y = b.dataset.gd === it.a; $$('[data-gd]').forEach(x => { x.disabled = true; }); b.classList.add(y ? 'ok' : 'ko'); if (!y) $(`[data-gd="${it.a}"]`).classList.add('ok'); ok += y; sfx(y ? 'ok' : 'ko'); speak(V().goods[it.a][1]); $('.vybd').insertAdjacentHTML('beforeend', `<div class="vyres ${y ? 'ok' : 'ko'}"><p data-ui>${y ? 'Exactement ce qu\'il fallait.' : 'Ce n\'est pas ce qu\'on te demandait.'}</p><div class="vyaf"><div class="grow">${km(c, V().goods[it.a][1])}${fr(c, `${V().goods[it.a][2]}. ${it.s[1]}`)}</div></div><button class="btn block" data-n>Continuer</button></div>`); k++; $('[data-n]').onclick = next; $('[data-n]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    window.__azkComp = () => it.a;
  }; next();
}
function sketch(c, back) {
  const S = V().sketch, n = (c.voy.skn || 0) % S.length, g = S[n], L = shuffle([g, ...shuffle(S.filter(x => x !== g)).slice(0, 2)]), quit = () => { shut(); back(); };
  frame({ b: '#5fbf8a' }, 'Carnet de croquis', `<div class="vyskt">${bare(g[0], '#3a2a18', 130)}</div><p class="crask"><span data-ui>Quelle légende écris-tu sous ce croquis ?</span></p><div class="vyopts">${L.map((x, i) => `<button class="opt" data-o="${i}">${km(c, x[1])}</button>`).join('')}</div><div data-res></div>`, quit);
  $$('[data-o]').forEach(b => b.onclick = () => { const y = L[+b.dataset.o] === g; $$('[data-o]').forEach(x => { x.disabled = true; }); b.classList.add(y ? 'ok' : 'ko'); if (!y) $$('[data-o]')[L.indexOf(g)].classList.add('ok'); sfx(y ? 'loot' : 'ko'); speak(g[1]); c.voy.skn = n + 1; const mk = Y.renV(c, 'exp', 'b'); if (y) c.voy.mi += mk; Y.stamp(c, 'skd'); $('[data-res]').innerHTML = `<div class="vyres ${y ? 'ok' : 'ko'}"><p data-ui>${y ? `<b>+${mk} milles.</b>` : 'La page est à refaire : demain, un autre croquis.'}</p><div class="vyaf"><div class="grow">${fr(c, `${g[3]} : ${g[2]}`, 'on')}</div></div><button class="btn block" data-n>Refermer le carnet</button></div>`; $('[data-n]').onclick = quit; $('[data-n]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  window.__azkSkt = () => L.indexOf(g);
}
// Rend le prix payé, ou null si l'affaire ne se fait pas
function bargain(c) {
  const B = V().bargain; let k = 0, p = 9000; const old = p;
  return new Promise(res => {
    const next = () => {
      if (k === 3) { const can = c.copper >= p; frame({ b: '#e0a04a' }, 'Le marchand du quai', `<div class="crres" style="--q:#e0a04a"><div class="ic">${bare('g_barrel', '#e0a04a', 80)}</div><p class="q">${money(p)}</p><p>${p < old ? `Il en demandait ${money(old)}.` : 'Il n\'a rien voulu baisser.'} +1 ration et +15 de coque.</p>${can ? '' : '<p class="small">Tu n\'as pas assez de pièces.</p>'}<div class="act"><button class="btn" data-y ${can ? '' : 'disabled'}>Acheter</button><button class="btn ghost" data-x2>Laisser</button></div></div>`, () => res(null)); $('[data-y]').onclick = () => { sfx('clink'); res(p); }; $('[data-x2]').onclick = () => res(null); return; }
      const L = shuffle(B[k].o.map(([a, b], i) => ({ km: a, fr: b, ok: !i }))); frame({ b: '#e0a04a' }, 'Le marchand du quai', `<div class="vyqn">${[0, 1, 2].map(i => `<i class="${i < k ? 'dn' : i === k ? 'cur' : ''}"></i>`).join('')}</div><div class="vyprice"><small>Son prix</small><b>${money(p)}</b></div><p class="crask"><span data-ui>Trouve le bon argument.</span></p><div class="vyopts">${L.map((o, i) => `<button class="opt" data-o="${i}">${km(c, o.km)}</button>`).join('')}</div><div data-res></div>`, () => res(null));
      $$('[data-o]').forEach(b => b.onclick = () => { const o = L[+b.dataset.o]; $$('[data-o]').forEach(x => { x.disabled = true; }); b.classList.add(o.ok ? 'ok' : 'ko'); if (!o.ok) $$('[data-o]')[L.findIndex(x => x.ok)].classList.add('ok'); if (o.ok) p -= 2700; sfx(o.ok ? 'clink' : 'ko'); speak(L.find(x => x.ok).km, { voice: c.sex }); $('.vyprice b').innerHTML = money(p); $('[data-res]').innerHTML = `<div class="vyres ${o.ok ? 'ok' : 'ko'}"><p data-ui>${o.ok ? 'Il soupire, et baisse son prix.' : 'Il croise les bras.'}</p><div class="vyaf"><div class="grow">${fr(c, L.find(x => x.ok).fr, 'on')}</div></div><button class="btn block" data-n>Continuer</button></div>`; k++; $('[data-n]').onclick = next; });
      window.__azkBar = () => L.findIndex(x => x.ok);
    }; next();
  });
}
// Ce qui attend sur la Carte (pastille rouge)
export const voyDue = c => !c.voy ? (Y.voyReady(c) ? ['Une toile à soulever'] : []) : [Y.voyTodo(c).length && 'Un choix de marin', gone(c) && Y.warDue(c) && 'La campagne maritime', Y.compDue(c) && 'Ton comptoir'].filter(Boolean);
