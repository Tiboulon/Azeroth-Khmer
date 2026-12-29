// L'Arbre d'Héritage : trois lignées, des choix scellés, et les trois gestes qui vont avec (préparer, lire, parier).
// Règles et calcul : js/game.js (herOwn, herPick…). Textes et chiffres : data/heritage.json. Ici : l'arbre, l'essai, les fiches, et ce qui se joue à la porte.
import { D, me, saveLocal, herLine, herT, herN, herL, herRank, herFork, herOwn, herHas, herV, herTodo, herPick, herOpen, herFull, herTomes, TOMES, heirPts, item, levelOf, mainStat, a2Mode, unitDone, isA1, giveTokens, money } from './game.js';
import { $, $$, esc, sfx, speak, shuffle, modal, toast, keepScroll, translit, hasAudio } from './core.js';
import { icon } from './icons.js';
import { zoneArt } from './bgart.js';
import { canonBtn } from './canon.js';

let UI = {};
export const setLineUI = o => { UI = o; };
const H = () => D.heritage, today = () => new Date().toDateString(), bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col });
const hard = c => a2Mode(c) === 'hard', allKm = c => hard(c) && c.opts?.kmAll;
const kml = (c, s) => `<span class="km">${esc(s)}</span>${c.opts?.translit && !hard(c) ? `<span class="tr">${esc(translit(s))}</span>` : ''}`;
const say = (s, v = 'm') => hasAudio(s) !== false && speak(s, { voice: v });
const cash = v => money(Math.round(v / 100) * 100).replace(/ <span class="copper-c">0 pc<\/span>/, '');   // en pièces d'argent rondes
const cap = s => s[0].toUpperCase() + s.slice(1);
const nm = (c, o) => allKm(c) && o.ku ? { ...o, ...o.ku } : o;
const val = (c, t, r) => (allKm(c) && t.vk || t.vt)[Math.max(0, r - 1)];
// le texte d'un talent à un rang donné, le chiffre en gras
export const herTxt = (c, t, r = t.r || 1) => esc(nm(c, t).desc).replace('{v}', `<b>${esc(val(c, t, r))}</b>`);
const unitOf = (at, r) => { const n = 3 * at + r; return `A2-${String(n).padStart(2, '0')}`; };   // l'unité qui ouvre ce rang
const nextUp = t => { if (t.r > 2) return ''; const g = t.at[0] === 'g', n = 3 * +t.at[1] + t.r + 1; return `Rang ${t.r + 1} avec ${g ? `la ${n}${n === 1 ? 're' : 'e'} lettre` : `l'unité ${unitOf(+t.at[1], t.r + 1)}`}.`; };
const pips = r => `<span class="hpips" aria-label="Rang ${r} sur 3">${[1, 2, 3].map(i => `<i class="${i <= r ? 'on' : ''}"></i>`).join('')}</span>`;
const lineC = id => herLine(id)?.c || '#e0b34a', stage = ['Racine', 'Tronc', 'Branche', 'Cime'];
const dayKey = (h, k) => (h[k]?.d === today() ? h[k] : (h[k] = { d: today() }));   // compteur du jour

/* ---------- L'arbre qui pousse ---------- */
const YS = [318, 214, 110];
const leaves = (x, y, r, col, s) => [0, 1, 2].map(j => { const a = (-46 + j * 46) * s, dx = s * (j - 1) * 17, dy = -Math.abs(j - 1) * -5; return `<path class="hlf ${j < r ? 'on' : ''}" style="--i:${j}" d="M0 0C-9 -7 -9 -20 0 -27C9 -20 9 -7 0 0Z" transform="translate(${x + dx} ${y + dy}) rotate(${a})" fill="${j < r ? col : 'none'}" stroke="${col}" stroke-opacity="${j < r ? 1 : .45}" stroke-width="1.4"/>`; }).join('');
function label(x, y, t, cls) {   // un nom long passe sur deux lignes
  const w = t.split(' '), two = t.length > 15 && w.length > 1; if (!two) return `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${esc(t)}</text>`;
  let a = '', b = ''; w.forEach(z => { if (!b && (a + ' ' + z).trim().length <= Math.ceil(t.length / 2) + 2) a = (a + ' ' + z).trim(); else b = (b + ' ' + z).trim(); });
  return `<text class="${cls}" x="${x}" y="${y - 15}" text-anchor="middle">${esc(a)}<tspan x="${x}" dy="15">${esc(b)}</tspan></text>`;
}
export function treeSVG(c) {
  const t = herT(c), n = herN(c), gl = herL(c), L = herLine(t.l), col = L.c, G = t.g && herLine(t.g), todo = herTodo(c), wait = (k, i) => todo.some(x => x.k === k && x.i === i);
  const r0 = herRank(n, 0), top = [1, 2, 3].reduce((y, i) => herRank(n, i) > 0 ? YS[i - 1] : y, 372), f = t.g && H().fruits[`${t.l}>${t.g}`], fr = f ? herRank(gl, 3) : 0;
  const limb = (y, s, thick, c2, cls = '') => `<path class="${cls}" d="M180 ${y + 8}C${180 + s * 30} ${y + 4} ${180 + s * 62} ${y - 4} ${180 + s * 84} ${y - 26}" fill="none" stroke="${c2}" stroke-width="${thick}" stroke-linecap="round"/>`;
  const side = (i, s, T, o) => { const y = YS[i - 1], x = 180 + s * 92, { r = 0, st, c2 = col, at } = o;
    return `<g class="lglimb ${st}" data-hlim="${at}" tabindex="0" role="button" aria-label="${esc(T ? nm(c, T).name : 'Un carrefour')}"><rect x="${s < 0 ? 4 : 190}" y="${y - 82}" width="166" height="98" fill="transparent"/>
      ${st === 'on' ? limb(y, s, 9, 'var(--ecorce)') + limb(y, s, 3, c2, 'hvein') + leaves(180 + s * 86, y - 30, r, c2, s) + label(x, y - 64, nm(c, T).name, 'hn on') : st === 'lost' ? `<path d="M${180 + s * 9} ${y + 6}L${180 + s * 26} ${y - 2}" stroke="var(--ecorce)" stroke-width="7" stroke-linecap="round"/><circle cx="${180 + s * 27}" cy="${y - 3}" r="3.4" fill="var(--aubier)"/>${label(x, y - 24, nm(c, T).name, 'hn lost')}` : `${limb(y, s, 3, 'var(--hoff)', 'hdot')}${T ? label(x, y - 42, nm(c, T).name, `hn ${st}`) : st === 'wait' ? `<circle class="hq" cx="${180 + s * 88}" cy="${y - 34}" r="14"/><text class="hqt" x="${180 + s * 88}" y="${y - 29}" text-anchor="middle">?</text>` : ''}`}</g>`; };
  let g = '';
  [1, 2, 3].forEach(i => {
    const k = t.k?.[i - 1], r = herRank(n, i), [a, b] = L.forks[i - 1];
    if (k) { const s = k === 'a' ? -1 : 1, T = k === 'a' ? a : b, O = k === 'a' ? b : a; g += side(i, s, T, { r, st: 'on', at: 'k' + i });
      // en Nouvelle Partie+, la greffe prend la place de la branche perdue
      const gk = t.gk?.[i - 1], GT = G && i < 3 ? G.forks[i - 1] : null;
      if (GT && gk) g += side(i, -s, gk === 'a' ? GT[0] : GT[1], { r: herRank(gl, i), st: 'on', c2: G.c, at: 'g' + i }); else if (GT) g += side(i, -s, null, { st: wait('gk', i) ? 'wait' : 'off', at: 'g' + i }); else g += side(i, -s, O, { st: 'lost', at: 'k' + i });
    } else g += side(i, -1, a, { st: wait('k', i) ? 'wait' : 'off', at: 'k' + i }) + side(i, 1, b, { st: wait('k', i) ? 'wait' : 'off', at: 'k' + i });
  });
  const root = (d, on) => `<path d="${d}" fill="none" stroke="${on ? 'var(--ecorce)' : 'var(--hoff)'}" stroke-width="${on ? 9 : 3}" stroke-linecap="round" ${on ? '' : 'stroke-dasharray="2 8"'}/>${on ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>` : ''}`;
  return `<svg class="htree" viewBox="0 0 360 470" style="--hc:${col}" role="group" aria-label="Ton arbre">
    <defs><radialGradient id="hglow"><stop offset="0" stop-color="${col}" stop-opacity=".34"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="180" cy="${top + 10}" rx="170" ry="130" fill="url(#hglow)"/>
    <path d="M14 390C90 378 270 378 346 390L346 394L14 394Z" fill="var(--hsol)"/>
    <g class="lglimb on" data-hlim="l0" tabindex="0" role="button" aria-label="${esc(nm(c, L.root).name)}"><rect x="70" y="384" width="220" height="82" fill="transparent"/>${root('M180 384C178 402 172 414 164 424', r0 > 0)}${root('M174 386C156 398 132 402 104 406', r0 > 1)}${root('M186 386C204 398 228 402 256 406', r0 > 2)}<text class="hn on" x="180" y="${450}" text-anchor="middle">${esc(nm(c, L.root).name)}</text></g>
    ${top > 110 ? `<path d="M180 384V118" stroke="var(--hoff)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` : ''}
    <path class="htk" d="M168 392C172 ${(392 + top) / 2 + 20} 174 ${(392 + top) / 2 - 20} 176 ${top}Q180 ${top - 6} 184 ${top}C186 ${(392 + top) / 2 - 20} 188 ${(392 + top) / 2 + 20} 192 392Z" fill="var(--ecorce)"/><path d="M180 390V${top + 4}" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
    ${g}
    ${G ? `<g class="lglimb on" data-hlim="g0" tabindex="0" role="button" aria-label="${esc(nm(c, G.root).name)}"><rect x="150" y="338" width="60" height="34" fill="transparent"/><path d="M167 350L194 356M168 358L193 364M168 366L193 360" stroke="${G.c}" stroke-width="4" stroke-linecap="round"/></g>` : ''}
    ${f ? `<g class="lglimb ${fr ? 'on' : 'off'}" data-hlim="g3" tabindex="0" role="button" aria-label="${esc(f.name)}"><rect x="120" y="6" width="120" height="96" fill="transparent"/><path d="M180 ${top}C176 88 184 74 180 62" fill="none" stroke="${fr ? 'var(--ecorce)' : 'var(--hoff)'}" stroke-width="${fr ? 6 : 3}" stroke-linecap="round" ${fr ? '' : 'stroke-dasharray="2 8"'}/>${fr ? `<circle class="hfruit" cx="180" cy="48" r="${11 + fr * 2}" fill="${G.c}" stroke="${col}" stroke-width="3"/><path d="M174 42Q177 38 182 38" stroke="var(--clair)" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : `<circle cx="180" cy="48" r="12" fill="none" stroke="var(--hoff)" stroke-width="2.5" stroke-dasharray="3 5"/>`}${label(180, 22, f.name, `hn ${fr ? 'on' : 'off'}`)}</g>` : ''}</svg>`;
}

/* ---------- L'écran ---------- */
const card = (c, t, act = '') => { const o = nm(c, t); return `<div class="lgcard" style="--hc:${lineC(t.at[0] === 'g' ? herT(c).g : herT(c).l)}"><span class="hcic">${bare(t.ic, 'currentColor', 30)}</span><div class="grow"><b>${esc(o.name)}</b>${pips(t.r)}<p>${herTxt(c, t)}</p>${t.r < 3 ? `<small>${nextUp(t)}</small>` : ''}${act}</div></div>`; };
function acts(c, t) {   // ce qu'on règle depuis l'arbre
  const h = c.her, B = (k, x) => `<button class="btn small ghost" data-hact="${k}">${x}</button>`;
  if (t.id === 'tome') return `<small>${herTomes(c)} tome${herTomes(c) > 1 ? 's' : ''} sur 12 · ${(h.tomes || []).slice(0, t.n[t.r - 1]).map(k => TOMES[k][2](herTomes(c))).join(', ') || 'aucune relique choisie'}</small>${B('tome', 'Choisir les reliques')}`;
  if (t.id === 'heir') { const k = h.heir && c.eq[h.heir.s], p = heirPts(c); return `<small>${k ? `${esc(item(k).name)}, gravée « <span class="km">${esc(h.heir.w)}</span> »${p ? ` : +${p} ${D.classes.stats[mainStat(c)]}, +${p} Endurance` : '. Son premier point viendra au prochain donjon fini.'}` : h.heir ? 'Rien n\'est porté à l\'emplacement gravé.' : 'Aucune pièce gravée.'}</small>${B('heir', h.heir ? 'Déplacer la gravure' : 'Graver une pièce')}`; }
  if (t.id === 'joker') { const j = h.jk || {}, d = j.d === today() ? j : {}; return `<small>${j.n || 0} joker${(j.n || 0) > 1 ? 's' : ''} en poche · aujourd'hui : ${d.g || 0}/${t.n[t.r - 1]} gagné${(d.g || 0) > 1 ? 's' : ''}${(d.g || 0) < t.n[t.r - 1] ? `, ${d.k || 0}/10 bonnes réponses` : ''}</small>`; }
  if (t.id === 'chron') { const q = h.chr || {}; return `<small>${q.r || 0} page${(q.r || 0) > 1 ? 's' : ''} lue${(q.r || 0) > 1 ? 's' : ''} sur ${q.n || 0} trouvée${(q.n || 0) > 1 ? 's' : ''}</small>${q.n ? B('chron', 'Ouvrir le carnet') : ''}`; }
  if (t.id === 'eye') return B('pond', 'Aller à l\'étang');
  return '';
}
function openRows(c) {
  const h = c.her || {}, O = H().open, u = n => `A2-${String(n).padStart(2, '0')}`, rn = Object.keys(h.rare || {}).length, on = Object.keys(h.opus || {}).length;
  const L = [['glyph', 'sp_glyph', 'Glyphe du jour', h.gl?.d === today() || h.gl === today() ? 'attrapé aujourd\'hui' : 'un mot flotte sur la carte'], ['stele', 'g_stone_tablet', 'Stèles', 'une par jour, à l\'entrée de chaque donjon'], ['rare', 'g_horned_skull', 'Créatures rares', `${rn}/12`], ['hero', 'g_battle_axe', 'Donjons héroïques', 'à la porte d\'un donjon déjà vaincu'], ['opus', 'g_flat_hammer', 'Grands œuvres', `${on}/3`]].filter(x => !(x[0] === 'hero' && c.ng));
  return `<h3 class="hsec">Ouvert à tous</h3><p class="small muted">Quelle que soit ta lignée, rien de tout cela ne se ferme.</p><div class="hopen">${L.map(([k, ic, n, s]) => { const ok = herOpen(c, k); return `<${k === 'opus' && ok ? 'button data-hopus' : 'div'} class="${ok ? '' : 'off'}">${bare(ok ? ic : 'lock', ok ? '#d9a441' : '#8d8371', 24)}<span><b>${n}</b><small>${ok ? s : `avec l'unité ${u(O[k])}`}</small></span></${k === 'opus' && ok ? 'button' : 'div'}>`; }).join('')}</div>`;
}
export function heritageView() {
  const c = me(), h = c.her = c.her || {}, t = herT(c), L = t.l && herLine(t.l), n = herN(c), todo = herTodo(c), g = herL(c); UI.enter();
  const chip = x => { const k = x.k === 'g' ? 'La greffe attend' : 'Un carrefour attend', d = x.k === 'g' ? 'Choisis ta seconde lignée.' : (x.k === 'k' ? L : herLine(t.g)).forks[x.i - 1].map(z => nm(c, z).name).join(' ou ') + ' ?'; return `<button class="hwait" data-hgo="${x.k}${x.i}" style="--hc:${x.k === 'gk' ? lineC(t.g) : L.c}">${bare('g_sprout', 'currentColor', 30)}<div><b>${k}</b><small>${esc(d)}</small></div><i>›</i></button>`; };
  document.querySelector('#app').innerHTML = UI.hudHTML(c) + `<div class="poster lone up sm htop">${zoneArt('Reflet-de-Lune', L ? { tint: { c: L.c, bg: '#141c14' } } : {})}<div class="pshade"></div><button class="pback" data-back>← Carte</button><div class="pbody"><h2>Arbre d'Héritage</h2><p class="pvs">${L ? `Lignée ${esc(L.of)}${t.g ? `, greffée ${esc(herLine(t.g).of)}` : ''} · ` : ''}${c.ng ? `${g}/12 lettres` : `${n}/12 unités`}</p></div></div>
    ${!L ? pickHTML(c, h) : `${todo.map(chip).join('')}<div class="hbox">${treeSVG(c)}</div><p class="small muted center">${c.ng ? (g < 12 ? 'Chaque lettre rendue nourrit ta greffe.' : 'Ton arbre a tout donné.') : n < 12 ? `L'unité ${`A2-${String(n + 1).padStart(2, '0')}`} fera ${n % 3 ? 'grandir ton dernier choix' : 'naitre un nouveau carrefour'}.` : 'Ton arbre est adulte.'} Touche une branche pour la lire.</p>
    <h3 class="hsec">Tes talents</h3>${herOwn(c).map(x => card(c, x, acts(c, x))).join('')}${herFull(c) ? `<p class="small center ok">Arbre adulte : titre « Héritier d'Azeroth », monture d'Héritage${c.ng ? ', et +5 % d\'XP' : ', et +5 % d\'XP en Nouvelle Partie+'}.</p>` : ''}`}
    ${n ? openRows(c) : ''}<p>${canonBtn('lineage', '', '', { label: 'Canon ou inventé ?' })}</p>` + UI.tabsHTML();
  UI.wireTabs(); $('[data-back]').onclick = UI.back; const again = () => keepScroll(heritageView);
  $$('[data-try]').forEach(b => b.onclick = async () => { await trial(c, b.dataset.try); again(); }); $$('[data-seal]').forEach(b => b.onclick = () => sealLine(c, b.dataset.seal).then(ok => ok && heritageView()));
  $$('[data-hgo]').forEach(b => b.onclick = () => openTodo(c, todo.find(x => x.k + x.i === b.dataset.hgo), again));
  $$('[data-hlim]').forEach(b => { const go = () => limbTap(c, b.dataset.hlim, again); b.onclick = go; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
  $$('[data-hact]').forEach(b => b.onclick = async () => { const k = b.dataset.hact; if (k === 'pond') return UI.pond(); await ({ tome: tomePick, heir: heirPick, chron: chronView }[k])(c); again(); });
  $('[data-hopus]')?.addEventListener('click', () => UI.opus());
}
// Le premier choix : trois lignées, un essai pour chacune, puis le sceau
function pickHTML(c, h) {
  const T = h.try || {}, n = herN(c), all = n > 0 && H().lines.every(l => T[l.id]);
  return `<div class="hintro">${c.ng ? `<p>Ton ancien héros te laisse un arbre qui attend encore sa lignée.</p>` : (h.own?.length ? '<p><b>L\'arbre a changé.</b> Il ne se remplit plus en entier : il se choisit. Tes titres, tes rares et tes plans restent à toi.</p>' : '')}<p>Une seule lignée, pour toute la vie de ce héros. Essaie chaque geste, puis choisis. <b>Rien ne pourra changer ce choix, même en payant.</b></p></div>
    ${H().lines.map(l => { const o = nm(c, l); return `<div class="hline" style="--hc:${l.c}"><header>${bare(l.ic, 'currentColor', 42)}<div><h3>${esc(o.name)}</h3><p>${esc(o.motto)} ${allKm(c) ? '' : esc(l.say)}</p></div></header><p class="hgest"><b>${esc(nm(c, l.root).name)}.</b> ${herTxt(c, l.root, 1)}</p>
      <details><summary>Ses carrefours</summary>${l.forks.map((f, i) => `<p><small>${stage[i + 1]}, ${unitOf(i + 1, 1)}</small><b>${esc(nm(c, f[0]).name)}</b> ou <b>${esc(nm(c, f[1]).name)}</b></p>`).join('')}</details>
      <div class="row"><button class="btn small ${T[l.id] ? 'ghost' : ''}" data-try="${l.id}">${T[l.id] ? 'Essayer encore' : 'Essayer son geste'}</button>${all ? `<button class="btn small" data-seal="${l.id}">Sceller</button>` : ''}</div></div>`; }).join('')}
    ${all ? '' : `<p class="small muted center">${n ? `Le sceau se pose après les trois essais (${Object.keys(T).length}/3).` : 'Le sceau se pose à la fin de l\'unité A2-01. En attendant, tu peux essayer les trois gestes.'}</p>`}`;
}
async function trial(c, id) {
  const l = herLine(id); let ok;
  if (id === 'art') ok = (await kitPick(c, 1, { trial: 1 })).length > 0; else if (id === 'eru') ok = await readFoe(c, { trial: 1 }); else ok = await pactSign(c, { ...shuffle(H().pacts)[0], p: Math.random() * 2 | 0 }, { trial: 1 });
  (c.her.try ||= {})[id] = 1; saveLocal(); if (ok == null) return;
  await modal(`<div class="center" style="color:${l.c}">${bare(l.ic, 'currentColor', 52)}</div><h2 class="center">${esc(nm(c, l.root).name)}</h2><p>${{ art: ok ? 'Bien trouvé. En vrai, cet objet t\'aurait suivi jusqu\'au dernier boss.' : 'Raté : cet objet serait resté au camp. On n\'a qu\'un essai par objet.', eru: ok ? 'Bien lu. En vrai, tu aurais pu faire taire la capacité du boss, au moment de ton choix.' : 'Mal lu. En vrai, le boss aurait gardé tous ses moyens, sans rien te couter de plus.', adv: ok ? 'Tu as compris avant de signer : le contrat aurait payé 10 % de plus.' : 'Tu aurais signé sans bien comprendre. Le contrat reste valable, mais il paie moins.' }[id]}</p><p class="small muted">Avec cette lignée, tu ferais ce geste devant chaque donjon et chaque raid.</p>`, [{ t: 'Compris' }]);
}
async function sealLine(c, id) {
  const l = herLine(id), o = H().lines.filter(x => x !== l).map(x => nm(c, x).name);
  if (await modal(`<div class="center" style="color:${l.c}">${bare(l.ic, 'currentColor', 64)}</div><h2 class="center">Lignée ${esc(l.of)}</h2><p>${esc(o[0])} et ${esc(o[1])} se ferment pour ce héros. <b>Le sceau ne se brise pas.</b></p><p class="small muted">En Nouvelle Partie+, ton nouveau héros recevra cet arbre, et pourra y greffer une seconde lignée.</p>`, [{ t: 'Encore réfléchir', c: 'ghost' }, { t: `Sceller : ${nm(c, l).name}` }]) !== 1) return false;
  if (!herPick(c, 'l', id)) return false; saveLocal(); sfx('epic'); navigator.vibrate?.([60, 40, 140]); return true;
}
// Un carrefour : deux fiches complètes, puis le sceau
function openTodo(c, x, again) {
  if (!x) return; const t = herT(c);
  if (x.k === 'g') return graftPick(c, again);
  const l = herLine(x.k === 'k' ? t.l : t.g), F = l.forks[x.i - 1]; forkSheet(c, l, F, x, again);
}
const ranks = (c, T) => `<div class="hrk">${[1, 2, 3].map(r => `<span><small>Rang ${r}</small><b>${esc(val(c, T, r))}</b></span>`).join('')}</div>`;
function forkSheet(c, l, F, x, again) {
  const bg = document.createElement('div'); bg.className = 'modal-bg'; let sel = null;
  bg.innerHTML = `<div class="modal panel gold hfork" style="--hc:${l.c}"><h2>${stage[x.i]} : un seul des deux</h2><p class="small muted">Celui que tu laisses est perdu pour ce héros. Le tien grandira avec les deux ${x.k === 'gk' ? 'lettres' : 'unités'} suivantes.</p>${F.map((T, i) => { const o = nm(c, T); return `<button class="hopt" data-opt="${'ab'[i]}"><header>${bare(T.ic, 'currentColor', 34)}<span><small>${esc(T.cat)}</small><b>${esc(o.name)}</b></span></header><p>${herTxt(c, T, 1)}</p>${ranks(c, T)}${T.title ? `<small class="htt">Titre « ${esc(T.title.slice(2))} »</small>` : ''}</button>`; }).join('')}<p class="hlose" aria-live="polite"></p><div class="row wrap" style="justify-content:flex-end"><button class="btn ghost" data-i="0">Plus tard</button><button class="btn" data-ok disabled>Choisis d'abord</button></div></div>`;
  document.body.append(bg); const ok = $('[data-ok]', bg);
  $$('[data-opt]', bg).forEach(b => b.onclick = () => { sel = b.dataset.opt; sfx('tap'); $$('[data-opt]', bg).forEach(y => { y.classList.toggle('on', y === b); y.classList.toggle('no', y !== b); }); const T = F[sel === 'a' ? 0 : 1], O = F[sel === 'a' ? 1 : 0]; ok.disabled = false; ok.textContent = `Sceller : ${nm(c, T).name}`; $('.hlose', bg).textContent = `${nm(c, O).name} sera perdu, sans retour.`; ok.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('[data-i]', bg).onclick = () => bg.remove();
  ok.onclick = async () => { if (!sel || !herPick(c, x.k, sel, x.i)) return; const T = herFork(l.id, x.i, sel); saveLocal(); bg.remove(); sfx('epic'); navigator.vibrate?.([50, 40, 120]); again(); if (T.title) toast(`Nouveau titre : « ${esc(T.title.slice(2))} » (onglet Héros).`); if (T.id === 'heir') { await heirPick(c); again(); } if (T.id === 'tome') { await tomePick(c); again(); } };
}
async function graftPick(c, again) {
  const t = herT(c), L = H().lines.filter(l => l.id !== t.l), me1 = herLine(t.l), r = await modal(`<h2>La greffe</h2><p>Les lettres rendues nourrissent une seconde lignée : sa racine, deux de ses carrefours, puis un fruit que seul ce mariage peut donner. <b>L'autre lignée se ferme pour toujours.</b></p>${L.map(l => { const f = H().fruits[`${t.l}>${l.id}`]; return `<div class="hline" style="--hc:${l.c}"><header>${bare(l.ic, 'currentColor', 36)}<div><h3>${esc(nm(c, l).name)}</h3><p>${esc(nm(c, l).motto)}</p></div></header><p class="hgest"><b>${esc(nm(c, l.root).name)}.</b> ${herTxt(c, l.root, 1)}</p><p class="hgest lgfr"><b>Le fruit : ${esc(nm(c, f).name)}.</b> ${herTxt(c, f, 1)}</p></div>`; }).join('')}`, [{ t: 'Plus tard', c: 'ghost' }, ...L.map(l => ({ t: `Greffer ${nm(c, l).name}` }))]);
  if (r < 1) return; const l = L[r - 1], o = L[2 - r];
  if (await modal(`<h2 class="center">${esc(nm(c, me1).name)}, greffé ${esc(l.of)}</h2><p>${esc(nm(c, o).name)} se ferme pour toujours. Le sceau ne se brise pas.</p>`, [{ t: 'Encore réfléchir', c: 'ghost' }, { t: 'Sceller la greffe' }]) !== 1) return;
  herPick(c, 'g', l.id); saveLocal(); sfx('epic'); again();
}
// Toucher une branche : ce qu'elle donne, ou le choix qui attend
function limbTap(c, at, again) {
  const t = herT(c), i = +at[1], g = at[0] === 'g', td = herTodo(c).find(x => (x.k === 'k' && at === 'k' + x.i) || (x.k === 'gk' && at === 'g' + x.i)); if (td) return openTodo(c, td, again);
  sfx('tap'); const own = herOwn(c).find(x => x.at === (at[0] === 'k' ? 'l' : at[0]) + i); const l = herLine(g ? t.g : t.l);
  const lost = !g && i && t.k?.[i - 1] && !(c.ng && t.g && i < 3) ? l.forks[i - 1][t.k[i - 1] === 'a' ? 1 : 0] : g && i && i < 3 && t.gk?.[i - 1] ? l.forks[i - 1][t.gk[i - 1] === 'a' ? 1 : 0] : null;
  if (own) return modal(`<div class="center" style="color:${l.c}">${bare(own.ic, 'currentColor', 48)}</div><h2 class="center">${esc(nm(c, own).name)}</h2><div class="center">${pips(own.r)}</div><p>${herTxt(c, own)}</p>${ranks(c, own)}${own.r < 3 ? `<p class="small muted">${nextUp(own)}</p>` : ''}${lost ? `<p class="small muted">Perdu pour ce héros : ${esc(nm(c, lost).name)}.</p>` : ''}`, [{ t: 'Fermer' }]);
  if (g && i === 3) { const f = H().fruits[`${t.l}>${t.g}`]; return modal(`<h2>${esc(nm(c, f).name)}</h2><p>${herTxt(c, f, 1)}</p>${ranks(c, f)}<p class="small muted">Le fruit murit de la 10e à la 12e lettre.</p>`, [{ t: 'Fermer' }]); }
  const F = l.forks[i - 1]; return modal(`<h2>${stage[i]}</h2><p>Ce carrefour s'ouvre avec ${g ? `la ${3 * i + 1}e lettre` : `l'unité ${unitOf(i, 1)}`}. Un seul des deux :</p>${F.map(T => `<div class="lgcard" style="--hc:${l.c}"><span class="hcic">${bare(T.ic, 'currentColor', 28)}</span><div class="grow"><b>${esc(nm(c, T).name)}</b><p>${herTxt(c, T, 1)}</p>${ranks(c, T)}</div></div>`).join('')}`, [{ t: 'Fermer' }]);
}

/* ---------- Réglages : reliques et pièce de lignée ---------- */
async function tomePick(c) {
  const n = herTomes(c), max = herV(c, 'tome'), ks = Object.keys(TOMES), h = c.her; let sel = (h.tomes || []).slice(0, max);
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  const draw = () => { bg.innerHTML = `<div class="modal panel gold"><h2>Bibliothèque vivante</h2><p>${n} tome${n > 1 ? 's' : ''} sur 12. Une unité de l'acte 2 à 15 étoiles en vaut un. Choisis <b>${max} relique${max > 1 ? 's' : ''}</b>, et change quand tu veux.</p><div class="hpick">${ks.map(k => `<button data-k="${k}" class="${sel.includes(k) ? 'on' : ''}"><b>${TOMES[k][0]}</b><small>${TOMES[k][2](n)}</small></button>`).join('')}</div><div class="row wrap" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-i="0">Valider</button></div></div>`; $$('[data-k]', bg).forEach(b => b.onclick = () => { const k = b.dataset.k; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k].slice(-max); sfx('tap'); draw(); }); $('[data-i]', bg).onclick = () => { h.tomes = sel; saveLocal(); sfx('loot'); bg.remove(); done(); }; };
  let done; const p = new Promise(r => { done = r; }); draw(); document.body.append(bg); return p;
}
async function heirPick(c) {
  const h = c.her, S = Object.entries(c.eq).filter(([, k]) => k && item(k)?.stats); if (!S.length) { await modal('<h2>Pièce de lignée</h2><p>Porte d\'abord une pièce d\'équipement, puis reviens la graver.</p>', [{ t: 'Compris' }]); return; }
  let s = h.heir?.s && c.eq[h.heir.s] ? h.heir.s : S[0][0], w = h.heir?.w || ''; const bg = document.createElement('div'); bg.className = 'modal-bg'; let done; const p = new Promise(r => { done = r; });
  const draw = () => { bg.innerHTML = `<div class="modal panel gold"><h2>Pièce de lignée</h2><p>Laquelle veux-tu voir grandir ? Tes points restent acquis si tu changes de pièce.</p><div class="hpick two">${S.map(([a, k]) => `<button data-s="${a}" class="${a === s ? 'on' : ''}"><small>${esc(a)}</small><b>${esc(item(k).name)}</b></button>`).join('')}</div><p style="margin-top:12px">Et quel mot ?</p><div class="hpick">${H().words.map(([k, fr]) => `<button data-w="${esc(k)}" class="${k === w ? 'on' : ''}"><b class="km">${esc(k)}</b>${hard(c) ? '' : `<small>${esc(fr)}</small>`}</button>`).join('')}</div><div class="row wrap" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-i="0">Plus tard</button><button class="btn" data-ok ${w ? '' : 'disabled'}>Graver</button></div></div>`;
    $$('[data-s]', bg).forEach(b => b.onclick = () => { s = b.dataset.s; sfx('tap'); const y = $('.modal', bg).scrollTop; draw(); $('.modal', bg).scrollTop = y; }); $$('[data-w]', bg).forEach(b => b.onclick = () => { w = b.dataset.w; say(w); const y = $('.modal', bg).scrollTop; draw(); $('.modal', bg).scrollTop = y; }); $('[data-i]', bg).onclick = () => { bg.remove(); done(); }; $('[data-ok]', bg).onclick = () => { h.heir = { s, w, n: h.heir?.n || 0 }; saveLocal(); sfx('clink'); bg.remove(); done(); }; };
  draw(); document.body.append(bg); return p;
}
export const heirTxt = (c, k) => { const h = c.her?.heir, p = h && c.eq[h.s] === k ? heirPts(c) : 0; return p ? ` · pièce de lignée « ${h.w} » : +${p} ${D.classes.stats[mainStat(c)]}, +${p} Endurance` : ''; };
export const sureTxt = k => { const s = item(k)?.sure; return s > 1 ? ` · Main sûre +${Math.round((s - 1) * 100)} %` : ''; };

/* ---------- Le geste de l'Artisan : la trousse ---------- */
const dfl = (c, did) => { if (!c.dflags || c.dflags.did !== did) c.dflags = { did }; return c.dflags; };
const kitMax = (c, did) => Math.min(6, herV(c, 'kit') + (herPactsOn(c, did).length ? herV(c, 'intend') : 0));
const herPactsOn = (c, did) => (c.dflags?.did === did && c.dflags.pact) || [];
// n demandes, l'une après l'autre : une phrase, six objets, un seul essai. Rend les objets trouvés
function kitPick(c, n, { trial: tr, have = [] } = {}) {
  const K = H().kit, L = shuffle(K.filter(x => !have.includes(x.id))).slice(0, n).map(x => ({ x, l: x.l[Math.random() * x.l.length | 0] })), got = []; let i = 0;
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'modal-bg'; document.body.append(bg);
    const draw = () => { const { x, l } = L[i]; bg.innerHTML = `<div class="modal panel gold hkit"><h2>${tr ? 'Essai : ' : ''}Prépare ta trousse</h2>${L.length > 1 ? `<p class="small muted">Objet ${i + 1} sur ${L.length}</p>` : ''}<div class="hask"><button class="say" data-say aria-label="Écouter">🔊</button><span>${kml(c, l[0])}</span></div><div class="hobj">${shuffle(K).map(o => `<button data-o="${o.id}" ${got.includes(o.id) || have.includes(o.id) ? 'disabled' : ''}>${bare(o.ic, o.col, 34)}<b>${hard(c) ? `<span class="km">${esc(o.km)}</span>` : esc(o.name)}</b></button>`).join('')}</div><p class="hres" aria-live="polite"></p></div>`; say(l[0]);
      $('[data-say]', bg).onclick = () => say(l[0]);
      $$('[data-o]', bg).forEach(b => b.onclick = () => { const ok = b.dataset.o === x.id; $$('[data-o]', bg).forEach(y => { y.disabled = true; if (y.dataset.o === x.id) y.classList.add('ok'); }); if (!ok) b.classList.add('ko'); sfx(ok ? 'ok' : 'ko'); if (ok) got.push(x.id);
        $('.hres', bg).innerHTML = `${ok ? '<b class="ok">Dans la trousse.</b>' : `<b class="kot">C'était : ${esc(x.name)}.</b>`} <span class="km">${esc(x.km)}</span>, ${esc(l[1])}.<br><small>${esc(x.name)} : ${esc(x.eff)}</small>`;
        $('.modal', bg).insertAdjacentHTML('beforeend', `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-i="0">${i + 1 < L.length ? 'Objet suivant' : 'Fermer la trousse'}</button></div>`); const nx = $('[data-i]', bg); nx.scrollIntoView({ block: 'nearest' }); nx.onclick = () => { if (++i < L.length) draw(); else { bg.remove(); res(got); } }; }); };
    draw();
  });
}
async function packKit(c, did, again) {
  const F = dfl(c, did), have = F.lk || [], n = kitMax(c, did) - (F.kn || 0); if (n <= 0) return;
  F.kn = (F.kn || 0) + n; saveLocal(); const got = await kitPick(c, n, { have }); F.lk = [...have, ...got];
  const V = herV(c, 'collec'), own = Object.keys(c.her.tro || {}); if (V && own.length) F.tro = own.length <= V ? own : await troPick(c, own, V);
  saveLocal(); sfx('loot'); again();
}
async function troPick(c, own, V) {
  let sel = (c.her.trs || own).filter(x => own.includes(x)).slice(0, V); const P = id => H().pacts.find(x => x.id === id).tro; let done; const p = new Promise(r => { done = r; }), bg = document.createElement('div'); bg.className = 'modal-bg';
  const draw = () => { bg.innerHTML = `<div class="modal panel gold"><h2>Tes trophées</h2><p>Ta trousse en emporte ${V}.</p><div class="hpick">${own.map(id => `<button data-k="${id}" class="${sel.includes(id) ? 'on' : ''}"><b>${esc(P(id).name)}</b><small>${esc(P(id).eff)}</small></button>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-i="0">Fermer la trousse</button></div></div>`; $$('[data-k]', bg).forEach(b => b.onclick = () => { const k = b.dataset.k; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k].slice(-V); sfx('tap'); draw(); }); $('[data-i]', bg).onclick = () => { c.her.trs = sel; bg.remove(); done(sel); }; };
  draw(); document.body.append(bg); return p;
}

/* ---------- Le geste de l'Érudit : lire l'ennemi ---------- */
// Une phrase sur sa faiblesse, trois sens possibles. Les 48 phrases passent toutes avant de revenir
export async function readFoe(c, { trial: tr, name = '' } = {}) {
  const h = c.her = c.her || {}, R = H().reads, seen = h.rq = (h.rq || []).filter(i => i < R.length); if (seen.length >= R.length - 6) seen.splice(0, seen.length - 6);
  const free = R.map((_, i) => i).filter(i => !seen.includes(i)), k = free[Math.random() * free.length | 0], x = R[k]; seen.push(k); if (!tr) saveLocal();
  const O = shuffle(x.o); setTimeout(() => say(x.km), 250);
  const bg = document.createElement('div'); bg.className = 'modal-bg'; document.body.append(bg);
  return new Promise(res => {
    bg.innerHTML = `<div class="modal panel gold hread"><div class="center">${bare('w_eye', '#8fb8ff', 46)}</div><h2 class="center">${tr ? 'Essai : lis l\'ennemi' : 'Un bruit court'}</h2>${name ? `<p class="small muted center">${esc(name)}</p>` : ''}<div class="hask"><button class="say" data-say aria-label="Écouter">🔊</button><span>${kml(c, x.km)}</span></div><div class="opts">${O.map((o, i) => `<button class="opt" data-o="${i}">${esc(cap(o))}</button>`).join('')}</div></div>`;
    $('[data-say]', bg).onclick = () => say(x.km);
    $$('[data-o]', bg).forEach(b => b.onclick = () => { const ok = O[+b.dataset.o] === x.o[0]; $$('[data-o]', bg).forEach(y => { y.disabled = true; if (O[+y.dataset.o] === x.o[0]) y.classList.add('ok'); }); if (!ok) b.classList.add('ko'); sfx(ok ? 'ok' : 'ko');
      $('.modal', bg).insertAdjacentHTML('beforeend', `<p class="hres">${ok ? '<b class="ok">Sa faiblesse est connue.</b>' : '<b class="kot">Mal lu : il garde son secret.</b>'}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-i="0">${tr ? 'Continuer' : 'Au combat'}</button></div>`); const n = $('[data-i]', bg); n.scrollIntoView({ block: 'nearest' }); n.onclick = () => { bg.remove(); res(ok); }; });
  });
}

/* ---------- Le geste de l'Aventurier : le contrat ---------- */
const seedN = s => { let h = 7; for (const x of s) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
// les mêmes contrats toute la journée pour un même donjon : on ne retire pas au sort jusqu'au plus facile
function offers(c, did) { let h = seedN(today() + did + c.id); const L = [...H().pacts], o = []; while (L.length && o.length < 3) { h = (h * 1103515245 + 12345) >>> 0; o.push({ ...L.splice((h >>> 8) % L.length, 1)[0], p: (h >>> 5) % 2 }); } return o.slice(0, herHas(c, 'pact') > 1 ? 3 : 1); }
// On signe ce qu'on a compris : le sens d'abord. Rend true (bien lu), false (mal lu) ou null (pas signé)
async function pactSign(c, P, { trial: tr } = {}) {
  const km = P.l[P.p || 0], O = shuffle([P.fr, ...shuffle(H().pacts.filter(x => x.id !== P.id)).slice(0, 2).map(x => x.fr)]); setTimeout(() => say(km), 250);
  const bg = document.createElement('div'); bg.className = 'modal-bg'; document.body.append(bg);
  return new Promise(res => {
    bg.innerHTML = `<div class="modal panel gold hpact"><h2>${tr ? 'Essai : le contrat' : 'Avant de signer'}</h2><div class="hparch"><button class="say" data-say aria-label="Écouter">🔊</button>${kml(c, km)}</div><p>Que dit ce contrat ?</p><div class="opts">${O.map((o, i) => `<button class="opt" data-o="${i}">${esc(o)}</button>`).join('')}</div></div>`;
    $('[data-say]', bg).onclick = () => say(km);
    $$('[data-o]', bg).forEach(b => b.onclick = () => { const ok = O[+b.dataset.o] === P.fr; $$('[data-o]', bg).forEach(y => { y.disabled = true; if (O[+y.dataset.o] === P.fr) y.classList.add('ok'); }); if (!ok) b.classList.add('ko'); sfx(ok ? 'ok' : 'ko');
      $('.modal', bg).insertAdjacentHTML('beforeend', `<p class="hres">${ok ? '<b class="ok">Bien lu : il paiera 10 % de plus.</b>' : '<b class="kot">Mal lu.</b>'} ${esc(P.name)} : ${esc(P.eff)}.</p><div class="row wrap" style="justify-content:flex-end">${tr ? '<button class="btn" data-i="0">Continuer</button>' : '<button class="btn ghost" data-i="1">Refuser</button><button class="btn" data-i="0">Signer</button>'}</div>`); $$('[data-i]', bg).forEach(n => { n.onclick = () => { bg.remove(); res(n.dataset.i === '1' ? null : ok); }; }); $('[data-i]', bg).scrollIntoView({ block: 'nearest' }); });
  });
}
async function pactDoor(c, did, again) {
  const F = dfl(c, did), V = herV(c, 'pact'), O = offers(c, did).filter(x => !(F.pact || []).includes(x.id) && !(F.no || []).includes(x.id)); if (!O.length || (F.pact || []).length >= V) return;
  const lv = levelOf(c.xp).level, pay = lv * H().pay.k, again1 = c.her.pd?.d === today() && c.her.pd[did];
  const r = await modal(`<h2>${O.length > 1 ? 'Les contrats du jour' : 'Un contrat'}</h2><p>Nixa Paraphe, notaire à Gadgetzan : « Signe seulement ce que tu comprends. »</p>${O.map((x, i) => `<button class="hparch pick" data-i="${i + 1}">${kml(c, x.l[x.p])}</button>`).join('')}<p class="small muted">Chaque contrat tenu jusqu'au dernier boss : ${cash(pay * (again1 ? H().pay.again : 1))}${again1 ? ', déjà payé en entier aujourd\'hui pour ce donjon' : ' et un objet en plus'}. Mourir annule tout.</p>`, [{ t: 'Pas cette fois', c: 'ghost' }]);
  if (r < 1) return; const P = O[r - 1], ok = await pactSign(c, P); if (ok == null) { (F.no ||= []).push(P.id); saveLocal(); return again(); }
  (F.pact ||= []).push(P.id); if (ok) F.pr = (F.pr || 0) + 1; F.pb = 0; F.pe = 0; saveLocal(); sfx('pound'); again();
}

/* ---------- À la porte d'un donjon ou d'un raid ---------- */
export function doorHTML(c, did, fresh) {   // fresh : aucun boss battu dans cette traversée
  const F = c.dflags?.did === did ? c.dflags : {}, o = [], X = id => H().kit.find(x => x.id === id), P = id => H().pacts.find(x => x.id === id), ln = (ic, col, b, s, k = '') => o.push(`<${k ? `button data-${k}` : 'div'} class="hdl" style="--hc:${col}">${bare(ic, 'currentColor', 26)}<div><b>${b}</b><small>${s}</small></div>${k ? '<i>›</i>' : ''}</${k ? 'button' : 'div'}>`);
  if (herHas(c, 'pact')) { const S = F.pact || []; if (S.length) ln('w_quill_ink', lineC('adv'), S.map(x => esc(P(x).name)).join(' et '), S.map(x => esc(P(x).eff)).join(' · ')); const left = herV(c, 'pact') - S.length, can = offers(c, did).filter(x => !S.includes(x.id) && !(F.no || []).includes(x.id)).length; if (fresh && left > 0 && can) ln('w_quill_ink', lineC('adv'), S.length ? 'Un second contrat' : can > 1 ? 'Trois contrats au choix'.replace('Trois', can === 2 ? 'Deux' : 'Trois') : 'Un contrat t\'attend', 'Une contrainte, un paiement. À signer avant le premier boss.', 'hpact'); }
  if (herHas(c, 'kit')) { const K = F.lk, n = kitMax(c, did) - (F.kn || 0); if (K) ln('g_school_bag', lineC('art'), 'Ta trousse', [...K.map(x => `${esc(X(x).name)} : ${esc(X(x).eff)}`), ...(F.tro || []).map(x => `${esc(P(x).tro.name)} : ${esc(P(x).tro.eff)}`)].join(' · ') || 'vide, cette fois'); if (n > 0) ln('g_school_bag', lineC('art'), K ? 'Compléter la trousse' : 'Préparer ma trousse', `${n} objet${n > 1 ? 's' : ''} à trouver`, 'hkit'); }
  if (F.ward > 0) ln('g_stone_tablet', lineC('eru'), 'La stèle te protège', `${F.ward} erreur${F.ward > 1 ? 's' : ''} sans dégâts`);
  return o.length ? `<div class="hdoorl">${o.join('')}</div>` : '';
}
export function wireDoor(c, did, again) {
  $('[data-hkit]')?.addEventListener('click', () => packKit(c, did, again)); $('[data-hpact]')?.addEventListener('click', () => pactDoor(c, did, again));
}

/* ---------- Pendant et après un combat ---------- */
// Une phrase comprise avant ce boss : l'objet du Relieur, la prime de l'Éclaireur
export function readDone(c, did) {
  const F = dfl(c, did), rel = herV(c, 'relieur');
  if (rel && (F.rel || 0) < rel) { const L = H().kit.filter(x => !(F.lk || []).includes(x.id)); if (L.length) { const x = L[Math.random() * L.length | 0]; F.rel = (F.rel || 0) + 1; F.lk = [...(F.lk || []), x.id]; toast(`Le Relieur : ${esc(x.name)} rejoint ta trousse (${esc(x.eff)}).`); } }
  if (herHas(c, 'eclair') && F.pact?.length) F.pe = (F.pe || 0) + herV(c, 'eclair'); saveLocal();
}
// Un boss tombe : le contrat avance, et se paie au dernier. À appeler avant d'effacer c.dflags
export function bossDown(c, did, { last, nb, loot }) {
  const F = c.dflags?.did === did ? c.dflags : null, h = c.her, out = { copper: 0, loot: [], msg: '' }; if (!h) return out;
  if (F?.pact?.length) {
    F.pb = (F.pb || 0) + 1;
    if (last) {
      const pd = dayKey(h, 'pd'), full = F.pb >= nb, k = F.pact.length, lv = levelOf(c.xp).level, seen = pd[did];
      out.copper = 100 * Math.round(.01 * lv * H().pay.k * (k + H().pay.read * (F.pr || 0)) * Math.min(1, F.pb / nb) * (1 + (F.pe || 0) / nb) * (seen ? H().pay.again : 1));
      if (full && !seen) { for (let i = 0; i < k; i++) out.loot.push(loot()); pd[did] = 1;
        if (herHas(c, 'collec')) { const n0 = Object.keys(h.tro ||= {}).length; F.pact.forEach(id => { h.tro[id] = 1; }); if (Object.keys(h.tro).length > n0) out.msg += `<p>${bare('trophy', '#e0a25a', 20)} Le Collectionneur : ${F.pact.map(id => `<b>${esc(H().pacts.find(x => x.id === id).tro.name)}</b>`).join(' et ')} pour ta trousse.</p>`; }
        if (herHas(c, 'chron')) { const q = h.chr ||= { n: 0, r: 0 }, m = herV(c, 'chron'); if (q.n < m) { q.n = Math.min(m, q.n + k); out.msg += `<p>${bare('w_quill_scroll', '#8fb8ff', 20)} Une page du carnet de Nixa t'attend dans l'Arbre d'Héritage (${q.n}/12).</p>`; } } }
      out.msg = `<div class="flawless">${bare('w_quill_ink', '#ff8a6a', 20)} <b>Contrat${k > 1 ? 's' : ''} tenu${k > 1 ? 's' : ''}.</b> ${F.pact.map(id => esc(H().pacts.find(x => x.id === id).name)).join(' et ')} : ${cash(out.copper)}${out.loot.length ? ` et ${out.loot.length} objet${out.loot.length > 1 ? 's' : ''} en plus` : ''}.</div>` + out.msg;
    }
  }
  if (last && herHas(c, 'heir') && h.heir) { const hd = dayKey(h, 'hd'); if (!hd[did]) { hd[did] = 1; const b = heirPts(c); h.heir.n = Math.min(12, (h.heir.n || 0) + 1); if (heirPts(c) > b) out.msg += `<p>${bare('g_laurel_crown', '#e0a25a', 20)} Ta pièce de lignée grandit : +${heirPts(c)} ${D.classes.stats[mainStat(c)]}, +${heirPts(c)} Endurance.</p>`; } }
  saveLocal(); return out;
}
// Mots en réserve : dix bonnes réponses en révision (Stèle, Mine, révision) donnent un joker
export function jokerTick(c) {
  const V = herV(c, 'joker'); if (!V) return; const j = c.her.jk = c.her.jk || { n: 0 }; if (j.d !== today()) { j.d = today(); j.k = 0; j.g = 0; } if (j.g >= V || (j.n || 0) >= 6) return;
  if (++j.k >= 10) { j.k = 0; j.g++; j.n = Math.min(6, (j.n || 0) + 1); setTimeout(() => toast(`🃏 Dix mots révisés : un joker de plus (${j.n} en poche).`), 700); }
}

/* ---------- Le Traqueur : trois indices, une créature ---------- */
export const tracksLeft = c => { const V = herV(c, 'track'); return V ? Math.max(0, V - (c.her.tk?.d === today() ? c.her.tk.n || 0 : 0)) : 0; };
export async function trackPick(c) {
  const U = D.units.filter(u => !isA1(u) && unitDone(c, u) && H().rares[u.id]), P0 = U.length >= 3 ? U : (D.base?.units || []).filter(u => H().rares[u.id]), R = c.her.rare || {}, L = [...shuffle(P0.filter(u => !R[u.id])), ...shuffle(P0.filter(u => R[u.id]))].slice(0, 3);
  const r = await modal(`<h2>Trois pistes fraiches</h2><p>Lis les indices, et choisis la créature que tu veux suivre.</p>${shuffle(L).map(u => `<button class="hparch pick" data-i="${L.indexOf(u) + 1}">${bare('gi_track', '#8a5a2a', 22)} ${kml(c, H().clue[u.id].km)}</button>`).join('')}`, [{ t: 'Plus tard', c: 'ghost' }]);
  if (r < 1) return null; const u = L[r - 1], k = dayKey(c.her, 'tk'); k.n = (k.n || 0) + 1; saveLocal(); say(H().clue[u.id].km); return u;
}

/* ---------- Le Chroniqueur : le carnet de Nixa Paraphe ---------- */
const GIFT = { 4: '3 jetons de bataille', 8: '5 insignes', 12: 'le titre «\u00a0le Chroniqueur\u00a0» et 3 jetons' };
async function chronView(c) {
  const q = c.her.chr, C = H().chron;
  for (;;) {
    const r = await modal(`<h2>Le carnet de Nixa</h2><p class="small muted">${esc(C.who)}, ${esc(C.job)}. Un contrat tenu ouvre une page.</p><p>${canonBtn('lineage', '', '', { label: 'Canon ou inventé ?' })}</p><div class="hpages">${C.pages.map((_, i) => `<button ${i < q.n ? `data-i="${i + 1}"` : 'disabled'} class="${i < q.r ? 'ok' : i < q.n ? 'new' : ''}">${i < q.n ? i + 1 : '·'}</button>`).join('')}</div><p class="small">${Object.entries(GIFT).map(([n, g]) => `${q.r >= n ? '✓' : `${n} pages :`} ${esc(g)}`).join('<br>')}</p>`, [{ t: 'Refermer' }]);
    if (!r) return; await page(c, r - 1);
  }
}
async function page(c, i) {
  const q = c.her.chr, x = H().chron.pages[i]; if (i > q.r) return toast('Lis d\'abord la page d\'avant.'); const fresh = i === q.r, O = shuffle(x.o);
  const txt = `<div class="hparch">${x.km.map((l, j) => `<p data-l="${j}">${kml(c, l)}</p>`).join('')}</div>`, bg = document.createElement('div'); bg.className = 'modal-bg'; let done; const p = new Promise(r => { done = r; });
  bg.innerHTML = `<div class="modal panel gold hpact"><h2>Page ${i + 1}</h2>${txt}<p class="small muted">Touche une ligne pour l'écouter.</p><p><b>${esc(x.q)}</b></p><div class="opts">${O.map((o, k) => `<button class="opt" data-o="${k}">${esc(cap(o))}</button>`).join('')}</div></div>`; document.body.append(bg); say(x.km[0], 'f');
  $$('[data-l]', bg).forEach(b => b.onclick = () => say(x.km[+b.dataset.l], 'f'));
  $$('[data-o]', bg).forEach(b => b.onclick = () => { const ok = O[+b.dataset.o] === x.o[0]; if (!ok) { b.classList.add('ko'); b.disabled = true; return sfx('ko'); } b.classList.add('ok'); $$('[data-o]', bg).forEach(y => { y.disabled = true; }); sfx('ok'); let g = '';
    if (fresh) { q.r++; if (q.r === 4) { giveTokens(c, 3); g = GIFT[4]; } if (q.r === 8) { c.insignia += 5; g = GIFT[8]; } if (q.r === 12) { giveTokens(c, 3); g = GIFT[12]; } saveLocal(); if (g) sfx('epic'); }
    $('.modal', bg).insertAdjacentHTML('beforeend', `<p class="hres">${hard(c) ? '' : `« ${esc(x.fr)} »`}${g ? `<br><b class="ok">Récompense : ${g}.</b>` : ''}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-i="0">Tourner la page</button></div>`); const n = $('[data-i]', bg); n.scrollIntoView({ block: 'nearest' }); n.onclick = () => { bg.remove(); done(); }; });
  return p;
}
// Une ligne pour les tuiles de la carte et l'onglet Héros
export const herSub = c => { const n = herTodo(c).length, t = herT(c); return n ? (!t.l ? 'choisis ta lignée' : 'un choix t\'attend') : t.l ? esc(nm(c, herLine(t.l)).name) + (t.g ? ` et ${esc(nm(c, herLine(t.g)).name)}` : '') : 'pas encore'; };
