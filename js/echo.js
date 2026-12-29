// Réminiscences de métier (Nouvelle Partie+) : le métier principal que l'ancien héros a mené à 300 se mêle au nouveau.
// Deux effets : une caractéristique en plus sur tout ce qui est fabriqué, et une alliance propre au couple de métiers (20 couples).
// Règles et calcul : js/game.js (echoOf, echoPair, echoFx…). Textes et chiffres : data/wow/echo.json. Ici, seulement ce qui se lit.
import { D, echoOf, echoPair, echoLv, echoOn, echoPts, echoStats, budgetOf, levelOf, mainStat, saveLocal } from './game.js';
import { esc, modal, sfx } from './core.js';
import { icon } from './icons.js';

const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col }), E = () => D.echo, X = id => D.crafts.crafts[id];
const n1 = x => (Math.round(x * 10) / 10).toLocaleString('fr-FR'), low = s => s[0].toLowerCase() + s.slice(1);
const UNIT = { time: v => `${n1(v)}\u00a0s`, sess: v => `${v}\u00a0séance${v > 1 ? 's' : ''}`, potHit: v => `${v}\u00a0cran${v > 1 ? 's' : ''}`, recruitStats: v => `${v}`, pocket: v => `${v}\u00a0gadget${v > 1 ? 's' : ''}` };
export const pairOf = (old, neu) => E()?.pairs[`${old}>${neu}`];
export const pairEff = (P, lv) => P.effs ? P.effs[lv - 1] : P.eff.replace('{v}', (UNIT[P.fx] || (v => `${n1(v * 100)}\u00a0%`))(P.v[lv - 1]));
const de = w => /^[aeiouéèêh]/i.test(w) ? `d'${w}` : `de ${w}`;
const statN = (c, old) => { const O = E().old[old]; return O.s === 'main' ? D.classes.stats[mainStat(c)] : O.stat; };
const duo = (old, neu, size = 30) => `<span class="ecduo">${bare(X(old).ic, X(old).b, size)}<i>+</i>${bare(X(neu).ic, X(neu).b, size)}</span>`;
// ce que gagne une création de ce type, pour ce héros, aujourd'hui ; pts : les points réels de la pièce, du moins bon au meilleur résultat
export function echoLine(c, r, pts) {
  const old = echoOf(c); if (!old || !r || (r.kind === 'legend' && !['cout', 'forge'].includes(c.craft.id))) return '';
  const b = budgetOf(Math.min(60, levelOf(c.xp).level)), st = statN(c, old), t = r.kind === 'bag' ? 'une chance sur quatre d\'en obtenir un de plus'
    : r.kind === 'tmp' ? `+${echoPts(old, E().tmp, b)} ${st} tant que l'effet dure` : r.kind === 'rune' ? `+${echoPts(old, E().rune, b)} ${st} tant qu'elle est posée`
      : pts?.length ? `+${pts[0]}${pts.at(-1) > pts[0] ? ` à +${pts.at(-1)}` : ''} ${st} sur la pièce` : `un bonus ${de(st)} sur la pièce`;
  return `<p class="small center eclin">${bare('e_vortex', X(old).b, 17)} <span><b>Réminiscence ${esc(E().old[old].of)}</b> : ${esc(t)}</span></p>`;
}

/* ---------- La fiche d'une alliance ---------- */
const gift = st => `un bonus ${esc(de(st))} sur tout ce que tu fabriques. Pour un objet de réserve : une chance sur quatre d'en obtenir un de plus.`;
// at : points du métier, pour montrer ce qui est ouvert ; null : à venir
const pairRows = (P, sk = null) => [0, 1].map(i => `<p class="${sk != null && sk >= E().at[i] ? 'on' : ''}"><b>${E().at[i]}</b><span>${esc(pairEff(P, i + 1))}.</span><i>${sk != null && sk >= E().at[i] ? '✓' : ''}</i></p>`).join('');
export function pairCard(c, old, neu, { sk = null, who = '', bare: short } = {}) {
  const P = pairOf(old, neu); if (!P) return ''; const O = E().old[old];
  return `<div class="ecard" style="--a:${X(old).b};--b:${X(neu).b}"><header>${duo(old, neu)}<div><small>Réminiscence</small><b>${esc(P.name)}</b></div></header>${who ? `<p class="ecq">${esc(O.say)}</p>` : ''}
    ${short ? '' : `<p class="ecs">${bare('sp_glyph', X(old).b, 20)}<span><b>Dès ta première création :</b> ${gift(statN(c, old))}</span></p>`}<div class="ecr">${pairRows(P, sk)}</div></div>`;
}
// Dans la voie du métier : ce qui agit en ce moment
export function echoWay(c) {
  const old = echoOf(c); if (!old) return ''; const S = echoStats(c), on = echoOn(c), P = echoPair(c), lv = echoLv(c);
  return pairCard(c, old, c.craft.id, { sk: c.craft.sk, who: 1 }) + `<p class="small center muted">${lv && (P.on === 'any' ? on : 1) ? '' : lv ? 'Porte ou active une création pour réveiller l\'alliance. ' : `L'alliance se réveille à ${E().at[0]} points. `}${S ? `En ce moment, tes ${c.craft.id === 'ench' ? 'runes et tes huiles' : 'effets actifs'} t'ajoutent ${S[1]} ${esc(statN(c, old))}.` : ''}</p>`;
}
// À la Foire et au serment, en Nouvelle Partie+ : chaque stand dit ce que le souvenir y change
export function echoFair(c, neu) {
  if (!c.ng) return ''; const old = c.ng.legs?.find(k => E()?.old[k]);
  if (!old) return `<p class="legn">${bare('lock', '#8d8371', 20)}<span>Pas de réminiscence : ${esc(c.ng.rival.name)} n'avait pas de métier principal à 300 au moment du départ.</span></p>`;
  return old === neu ? '' : `<h2>Ce que tes mains se rappellent</h2>${pairCard(c, old, neu, { who: 1 })}`;
}
// Premier héros : ce que son métier changera dans les quatre autres
export function echoSheet(c, old) {
  const L = Object.keys(D.crafts.crafts).filter(k => k !== old);
  return modal(`<div class="center">${bare(X(old).ic, X(old).b, 48)}</div><h2 class="center">Les réminiscences</h2><p>Si ton héros part en Nouvelle Partie+ avec ce métier à <b>300</b>, le suivant s'en souviendra. Dès sa première création, il aura ${gift(E().old[old].stat).replace('que tu fabriques', 'qu\'il fabrique')}</p><p>Puis vient l'<b>alliance</b>. Elle dépend du métier qu'il choisira :</p>${L.map(k => pairCard(c, old, k, { bare: 1 })).join('')}`, [{ t: 'Compris' }]);
}
export const echoBtn = old => D.echo && old ? `<button type="button" class="cnl ecbtn" data-echo="${old}">${bare('e_vortex', X(old).b, 20)}<span>Les quatre réminiscences</span></button>` : '';
export const wireEcho = (c, root = document) => root.querySelectorAll('[data-echo]').forEach(b => b.onclick = () => { sfx('tap'); echoSheet(c, b.dataset.echo); });
// Le palier franchi réveille l'alliance, puis la renforce
export const echoUp = (c, sk) => { const P = echoPair(c), i = E()?.at.indexOf(sk); return P && i >= 0 ? `<div class="ecup" style="--a:${X(echoOf(c)).b};--b:${X(c.craft.id).b}">${duo(echoOf(c), c.craft.id, 26)}<p><b>${esc(P.name)}</b> ${i ? 'devient plus forte' : 'se réveille'}<br>${esc(pairEff(P, i + 1))}.</p></div>` : ''; };
/* ---------- Poches à malice : un gadget par jour, dans l'atelier du tailleur ---------- */
export function pocket(c) {
  const P = echoPair(c), lv = echoLv(c), d = new Date().toDateString(); if (P?.on !== 'day' || !lv || c.craft.pock === d) return '';
  c.craft.pock = d; const G = [['c_gren', 'une grenade'], ['c_decoy', 'un leurre'], ['c_sheep', 'un mouton explosif'], ['c_antid', 'un antidote']], got = Array.from({ length: P.v[lv - 1] }, () => { const [k, n] = G[Math.random() * G.length | 0]; c.bag[k] = (c.bag[k] || 0) + 1; return n; });
  saveLocal(); return `Dans ta poche, ce matin : ${got.join(' et ')}.`;
}
// Livre des règles : les vingt couples
export const echoTable = c => { const me = echoPair(c); return Object.keys(E().old).map(o => `<h4>${bare(X(o).ic, X(o).b, 20)} Ancien métier : ${esc(X(o).nm)}</h4><p><small>Sur chaque création : ${esc(E().old[o].stat)}</small></p><div class="rgt">${Object.keys(E().old).filter(n => n !== o).map(n => { const P = pairOf(o, n); return `<div class="${P === me ? 'ok' : ''}"><span>${P === me ? '<i>✓</i> ' : ''}<b>${esc(X(n).nm)} · ${esc(P.name)}.</b> ${esc(pairEff(P, 1))}${P.effs ? ` ; à ${E().at[1]}, ${esc(P.more)}` : ` ; à ${E().at[1]} : ${esc(pairEff({ ...P, eff: '{v}' }, 2))}`}.</span></div>`; }).join('')}</div>`).join(''); };
