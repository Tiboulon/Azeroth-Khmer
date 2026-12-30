// Activités des bâtiments : mots mêlés de la Bibliothèque, cris de ralliement de la Caserne, page et Marchandage de l'Atelier.
// Données : data/wow/bastion4.json (D.b4). Les écrans de jeu utilisent le cadre plein écran des métiers (frame, dans craft.js).
import { $in as $, $$in as $$, esc, shuffle, toast, modal, sfx, speak, translit, trSyl, hasAudio, voiceEnd, loadFx, playFx } from './core.js';
import { atStable, xpf, D, saveLocal, levelOf, giveItem, item, modeOf, craftTier, craftCap, bLevel, money, dailyOf, mission, TOKEN_CP } from './game.js';
import { icon } from './icons.js';
import { openReward, G as LG } from './loot.js';
import { portrait } from './portraits.js';
import { frame, shut, endCard, msg, shake, orders, recOf, canMake } from './craft.js';
import { memWeak, memAnswer } from './mem.js';
import { ride, mountPic } from './ride.js';

let UI = {};
export const setBastionUI = o => { UI = o; };
const bare = (n, color, size = 24) => icon(n, { frame: false, size, color });
const pick = a => a[Math.random() * a.length | 0], wait = ms => new Promise(r => setTimeout(r, ms));
const today = () => new Date().toDateString();
const hard = c => modeOf(c) === 'hard';
// Phrase khmère, avec sa translittération si l'option est active
const kmLine = (c, km) => `<span class="km">${esc(km)}</span>${c.opts?.translit && !hard(c) ? `<span class="tr">${esc(translit(km))}</span>` : ''}`;
const starsOf = err => err <= 1 ? 3 : err <= 3 ? 2 : 1;

/* ============ Bibliothèque : les mots mêlés du jour ============ */
// Un mot se découpe en syllabes écrites : une consonne avec ses pieds et ses voyelles
const CL = /[\u1780-\u17B3](?:[\u17C9\u17CA]?\u17D2[\u1780-\u17B3])*[\u17B4-\u17D1\u17DD]*(?:\u17D2[\u1780-\u17B3][\u17B4-\u17D1\u17DD]*)*/g;
export const clusters = w => { const L = w.replace(/\u200b/g, '').match(CL) || []; return L.join('') === w.replace(/\u200b/g, '') ? L : null; };
const GW = 6, GH = 7, NW = 6;
// lat : héros qui ne lit pas le khmer, la grille porte les syllabes de la prononciation
export function wordGrid(cands, n = NW, lat = false) {
  const ok = cands.map(w => ({ ...w, cl: lat ? trSyl(translit(w.km)).map(x => x.txt) : clusters(w.km) })).filter(w => w.cl && w.cl.length >= 2 && w.cl.length <= 5), noise = [...new Set(ok.flatMap(w => w.cl))];
  if (ok.length < n) return null;
  for (let t = 0; t < 200; t++) {
    const G = Array(GW * GH).fill(''), out = [], L = ok.slice(0, n + (t / 8 | 0));
    for (const w of shuffle(L.slice()).sort((a, b) => b.cl.length - a.cl.length)) {
      if (out.length >= n || out.some(x => x.fr === w.fr || x.km.includes(w.km) || w.km.includes(x.km))) continue;
      const spots = [];
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const cs = w.cl.map((_, i) => [x + dx * i, y + dy * i]); if (cs.at(-1)[0] >= GW || cs.at(-1)[1] >= GH) continue;
        if (cs.every(([a, b], i) => !G[b * GW + a] || G[b * GW + a] === w.cl[i])) spots.push(cs.map(([a, b]) => b * GW + a));
      }
      if (!spots.length) continue; const s = pick(spots); s.forEach((k, i) => { G[k] = w.cl[i]; }); out.push({ ...w, at: s });
    }
    if (out.length < n) continue;
    const F = G.map(x => x || pick(noise)), txt = [];
    for (let y = 0; y < GH; y++) txt.push(F.slice(y * GW, y * GW + GW)); for (let x = 0; x < GW; x++) txt.push(Array.from({ length: GH }, (_, y) => F[y * GW + x]));
    const count = cl => txt.reduce((a, r) => { for (let i = 0; i + cl.length <= r.length; i++) if (cl.every((v, j) => r[i + j] === v)) a++; return a; }, 0);
    if (out.every(w => count(w.cl) === 1)) return { G: F, words: shuffle(out) };
  }
  return null;
}
export function wordHunt(c, words, done) {
  const lat = !!c.opts?.translit && !!c.scriptSkip && !hard(c), g = wordGrid(words, NW, lat); if (!g) return false;
  const W = g.words.map((w, i) => ({ ...w, ear: i % 3 === 2 && hasAudio(w.km), help: 0, got: 0 })), m = { b: '#e8c36a' }; let err = 0, a = null, busy = false, left = W.length;
  frame(m, 'Mots du jour', `<p class="crask"><span data-ui>Retrouve les six mots cachés. Touche la <b>première</b> puis la <b>dernière</b> case, ou glisse.</span></p><div class="mmg" style="--n:${GW}">${g.G.map((x, i) => `<button class="${lat ? 'lat' : 'km'}" data-c="${i}">${x}</button>`).join('')}</div><p class="crmsg"></p><div class="mml"></div>`, () => { shut(); UI.building('library'); });
  const cell = i => $(`[data-c="${i}"]`), line = (p, q) => { const x = p % GW, y = p / GW | 0, X = q % GW, Y = q / GW | 0; if (x !== X && y !== Y) return null; const n = Math.max(Math.abs(X - x), Math.abs(Y - y)), out = []; for (let i = 0; i <= n; i++) out.push((y + Math.sign(Y - y) * i) * GW + x + Math.sign(X - x) * i); return out; };
  const draw = () => {
    $('.mml').innerHTML = W.map((w, i) => `<button class="${w.got ? 'ok' : ''}" data-w="${i}">${w.got ? `<b class="km">${w.km}</b><span>${esc(w.fr)}</span>` : `<span class="grow">${w.ear ? '<i>À écouter</i>' : esc(w.fr)}</span>${bare(w.ear || !w.help ? 'speaker' : 'e_target', w.help ? '#ffb27a' : 'var(--gold)', 20)}`}</button>`).join('');
    $$('[data-w]').forEach(b => b.onclick = () => {
      const w = W[+b.dataset.w]; speak(w.km); if (w.got) return;
      if (w.ear && !w.heard) { w.heard = 1; return msg('Écoute bien, puis cherche ces syllabes.'); }
      if (!w.help) { w.help = 1; err += w.ear ? .5 : .5; draw(); return msg(w.ear ? `Un indice : « ${esc(w.fr)} ».` : 'Un indice : voilà comment il se prononce. Touche encore pour voir où il commence.'); }
      err += w.help < 2 ? 1 : 0; w.help = 2; const e = cell(w.at[0]); e.classList.remove('mmhint'); void e.offsetWidth; e.classList.add('mmhint'); msg('Il commence ici.');
    });
  };
  const mark = L => $$('.mmg button').forEach((b, i) => b.classList.toggle('sel', !!L?.includes(i)));
  const check = async (p, q) => {
    const L = line(p, q); a = null; if (!L) { mark(); return msg('Un mot s\'écrit en ligne droite.'); }
    const key = L.join(), w = W.find(x => !x.got && (x.at.join() === key || [...x.at].reverse().join() === key)); mark(L);
    if (!w) { err++; sfx('ko'); shake('.mmg'); setTimeout(() => mark(), 260); return msg(W.some(x => !x.got && x.at.includes(p) && x.at.includes(q)) ? 'Presque : ce mot est plus long.' : 'Ce n\'est pas un mot de la liste.', 'ko'); }
    w.got = 1; left--; mark(); w.at.forEach(i => cell(i).classList.add('ok')); sfx('ok'); memAnswer(c, w.k, w.help < 2); speak(w.km); msg(`<b class="km">${w.km}</b> : ${esc(w.fr)}`, 'ok'); draw();
    if (!left && !busy) { busy = true; saveLocal(); await wait(700); await voiceEnd(400); shut(); done({ stars: starsOf(err) }); }
  };
  let down = null, over = null;
  const grid = $('.mmg'), at = e => { const x = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-c]'); return x ? +x.dataset.c : null; };
  grid.onpointerdown = e => { down = over = at(e); if (down != null) { e.preventDefault(); grid.setPointerCapture?.(e.pointerId); if (a == null) mark([down]); } };
  grid.onpointermove = e => { if (down == null) return; const x = at(e); if (x == null || x === over) return; over = x; mark(line(down, x) || [down]); };
  grid.onpointerup = () => { if (down == null) return; const p = down; down = null; if (over !== p) return check(p, over); if (a == null) { a = p; mark([p]); } else if (a === p) { a = null; mark(); } else check(a, p); };
  grid.onpointercancel = () => { down = null; mark(a == null ? null : [a]); };
  $$('.mmg button').forEach((b, i) => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (a == null) { a = i; mark([i]); } else check(a, i); } });
  window.__azkHunt = () => W.map(w => ({ at: w.at, got: w.got, km: w.km })); draw(); return true;
}
export const huntWords = c => c.mem && Object.keys(c.mem).length >= 12 ? memWeak(c).filter(w => !/\s/.test(w.km)) : [];

/* ============ Caserne : le cri de ralliement ============ */
const CRIES = () => D.b4?.cries.list || [];
export const criesOn = c => bLevel(c, 'barracks') >= 3 && CRIES().length > 0;
const cryOpen = (c, x) => (c.pvp?.won || 0) >= x.win;
export const cryOf = c => { if (!criesOn(c)) return null; const x = CRIES().find(y => y.id === c.cry); return x && cryOpen(c, x) ? x : CRIES()[0]; };
export const cryCard = c => { const x = cryOf(c); return x ? `<button class="crybar" data-cry>${bare('g_hunting_horn', '#ffb35a', 34)}<span class="grow"><span class="small muted">Ton cri de ralliement</span><b class="km">${x.km}</b><span class="small muted">${esc(x.eff)}</span></span><i class="chev">›</i></button>` : ''; };
export function cryView(c, back = () => UI.building('barracks')) {
  const m = { b: '#ff9a4a' }, won = c.pvp?.won || 0; loadFx(CRIES().filter(x => cryOpen(c, x)).map(x => 'cri-' + x.id));
  frame(m, 'Cri de ralliement', `<p class="small muted">Tu le lances au début de la bataille, et ton escouade le reprend. Son effet dure toute la bataille. Touche un cri pour l'écouter et le choisir.</p><div class="crylist">${CRIES().map(x => { const ok = cryOpen(c, x), on = cryOf(c).id === x.id; return `<button class="${on ? 'on' : ''}" ${ok ? `data-y="${x.id}"` : 'disabled'}>${bare(ok ? x.icon : 'lock', ok ? '#ffb35a' : '#8d8371', 30)}<span class="grow">${ok ? `${kmLine(c, x.km)}<span class="small">${esc(x.fr)}</span><span class="small cryfx">${esc(x.eff)}</span>` : `<b>Cri inconnu</b><span class="small muted">${x.win} victoires en champ de bataille (tu en as ${won})</span>`}</span>${on ? '<em>✓</em>' : ''}</button>`; }).join('')}</div>`, () => { shut(); back(); });
  $$('[data-y]').forEach(b => b.onclick = () => { const x = CRIES().find(y => y.id === b.dataset.y); c.cry = x.id; saveLocal(); speak(x.km, { voice: c.sex === 'f' ? 'f' : 'm' }); wait(1000 * x.s[c.sex === 'f' ? 1 : 0] + 220).then(() => { if (c.cry === x.id && b.isConnected) playFx('cri-' + x.id, .36); }); $$('.crylist button').forEach(z => { z.classList.toggle('on', z === b); $('em', z)?.remove(); }); b.insertAdjacentHTML('beforeend', '<em>✓</em>'); });
}
// Le cri lui-même, avant une scène : le héros, puis toute l'escouade
export const loadCry = c => { const x = cryOf(c); if (x) loadFx(['tambours-' + (c.faction === 'H' ? 'H' : 'A'), 'cri-' + x.id]); };
export async function shoutCry(c, names) {
  const x = cryOf(c); if (!x) return; const d = document.createElement('div'); d.className = 'cryshout';
  d.innerHTML = `<div><span class="small">${esc(c.name)}</span><b class="km">${x.km}</b>${c.opts?.translit && !hard(c) ? `<span class="tr">${esc(translit(x.km))}</span>` : ''}<span class="small cryall">${names.map(esc).join(' et ')} ${names.length > 1 ? 'reprennent' : 'reprend'} ton cri · ${esc(x.eff)}</span></div>`;
  // les tambours montent, le héros lance son cri, puis toute la troupe le reprend d'une seule voix (sons préparés par tools/cris.py)
  document.body.append(d); let end; const over = new Promise(r => { end = r; }), roll = playFx('tambours-' + (c.faction === 'H' ? 'H' : 'A')); if (!roll) sfx('drums'); d.onclick = () => end();
  (async () => {
    await wait(roll ? 1280 : 560); if (!d.isConnected) return; d.classList.add('go'); speak(x.km, { voice: c.sex === 'f' ? 'f' : 'm' }); await (roll ? wait(1000 * x.s[c.sex === 'f' ? 1 : 0] + 220) : voiceEnd(900)); if (!d.isConnected) return;   // les voix finissent par un silence : on n'attend que les mots
    d.classList.add('all'); const all = playFx('cri-' + x.id, .36); if (all) { await wait(all * 1000 - 350); return end(); }
    sfx('cheer'); speak(x.km, { voice: c.sex === 'f' ? 'm' : 'f' }); await voiceEnd(900); end();
  })();
  await Promise.race([over, wait(6400)]); d.remove();
}
export function cryMods(c, mods, team) {
  const f = cryOf(c)?.fx; if (!f) return;
  if (f.out) mods.out = (mods.out || 1) * (1 + f.out); if (f.inn) mods.inn = (mods.inn || 1) * (1 - f.inn); if (f.scare && Math.random() < f.scare) mods.scare = 1;
  if (f.hp) team.forEach(u => { u.max = u.hp = Math.round(u.max * (1 + f.hp)); }); if (f.crit) team.forEach(u => { u.crit = (u.crit || 0) + f.crit; });
}
export const cryGold = c => cryOf(c)?.fx.gold || 0;

/* ============ Atelier : sa page dans le Bastion ============ */
export function workshopHTML(c, L, perks) {
  const C = D.crafts.crafts, k = c.craft;
  if (!k) return `<div class="atl" style="--c:#ffb35a"><div class="atlh">${Object.values(C).map(x => bare(x.ic, x.b, 40)).join('')}</div><h3>Cinq établis, un seul à toi</h3><p>L'Atelier travaille pour ton métier. Choisis-le à la Foire de Sombrelune : il te suivra toute la partie.</p><button class="btn block" data-gocraft>Aller à la foire</button></div>`;
  const m = C[k.id], tier = craftTier(c), nx = [75, 150, 225, 300].find(x => k.sk < x) || 300, prev = tier * 75, O = orders(c), key = modeOf(c) && k.sk >= 120 ? 1 : 0, n = L >= 3 ? 3 : 2, stock = k.day.stock, M = m.mat[key], h = L >= 4 ? haggle(c) : null, left = h ? h.g.filter(x => !x.done).length : 0;
  const st = (on, ic, t, s, attr = '') => `<${attr ? 'button' : 'div'} class="atls ${on ? '' : 'off'}" ${attr}>${bare(ic, on ? m.b : '#7a6f60', 30)}<span class="grow"><b>${t}</b><small>${s}</small></span>${attr ? '<i class="chev">›</i>' : ''}</${attr ? 'button' : 'div'}>`;
  return `<div class="atl" style="--c:${m.b}"><div class="atlh one"><span class="atlglow">${bare(m.ic, m.b, 92)}</span></div><h3>L'établi ${{ alch: 'de l\'alchimiste', forge: 'du forgeron', ench: 'de l\'enchanteur', cout: 'du tailleur', inge: 'de l\'ingénieur' }[k.id]}</h3>
    <p class="small muted">${esc(m.short)} ${k.sk} sur ${craftCap(c)}${k.sk < 300 ? ` · prochain palier à ${nx} : ${esc((nx >= 300 ? m.leg : m.lad[nx / 75 - 1])[0].toLowerCase())}` : ''}</p><div class="bar"><i style="width:${Math.min(100, (k.sk - prev) / (nx - prev || 1) * 100)}%"></i></div>
    <button class="btn block" data-gocraft>${stock ? 'Entrer dans l\'atelier' : `Entrer et prendre ${n} × ${esc(M[0].toLowerCase())}`}</button></div>
    <h3 class="atlt">Ce que l'Atelier t'apporte</h3><div class="atll">
    ${st(1, M[1], stock ? 'Réserve du jour : reçue' : `Réserve du jour : ${n} matériaux`, stock ? `${c.bag.cr1 || 0} × ${esc(m.mat[0][0].toLowerCase())}${c.bag.cr2 ? `, ${c.bag.cr2} × ${esc(m.mat[1][0].toLowerCase())}` : ''} dans ton sac` : 'Ils t\'attendent sur l\'établi')}
    ${st(1, 'scroll', O.length > 1 ? 'Deux commandes par jour' : 'Commande du jour', O.map(o => `${o.done ? '✓ ' : ''}${esc(recOf(c, o.r)?.name || '')}`).join(' · ') || 'Aucune aujourd\'hui')}
    ${st(L >= 2, 'e_sparkles', L >= 2 ? '10 % de chances de fabriquer en double' : 'Fabriquer en double', L >= 2 ? 'Sur chaque recette que tu réussis' : 'Au niveau 2 de l\'Atelier')}
    ${L < 3 ? st(0, 'scroll', 'Une deuxième commande chaque jour', 'Et trois matériaux au lieu de deux, au niveau 3') : ''}
    ${L >= 4 ? st(1, 'coins', 'Le Marchandage', left ? `${esc(h.who)} a ${left} article${left > 1 ? 's' : ''} pour toi` : `${esc(h.who)} remballe : reviens demain`, 'data-hag') : st(0, 'coins', 'Le Marchandage', 'Au niveau 4 : négocie en khmer le travail des autres métiers')}</div>`;
}

/* ============ Atelier niveau 4 : le Marchandage ============ */
// Trois articles par jour, tirés des métiers que le héros n'a pas choisis. Prix en pièces d'argent, de 5 à 95.
const HB = { potion: 5, elixir: 8, whet: 4, c_antid: 9, potion2: 14, c_gren: 10, c_decoy: 12, c_sheep: 14 };
export function haggle(c) {
  if (c.hag?.d === today()) return c.hag;
  const lv = levelOf(c.xp).level, R = Object.entries(D.crafts.crafts).filter(([id]) => id !== c.craft?.id).flatMap(([id, x]) => x.rec.map(r => ({ ...r, id0: r.id, craft: id }))), top = lv >= 50 ? 230 : 170;
  const bags = shuffle(R.filter(r => r.kind === 'bag' && HB[r.bag] && r.lvl <= top)).filter((r, i, a) => a.findIndex(x => x.bag === r.bag) === i).sort((a, b) => ['potion', 'whet'].includes(a.bag) - ['potion', 'whet'].includes(b.bag) || Math.random() - .5).slice(0, 2);
  const gear = R.filter(r => r.kind === 'gear' && r.lvl >= 100 && r.lvl <= top + 40).map(r => ({ r, k: `cr:${r.craft}:${r.id0}:${Math.min(lv, 60)}:1:b` })).filter(x => item(x.k) && !c.inv.includes(x.k)), good = shuffle(gear).sort((a, b) => UI.gain(c, b.k) - UI.gain(c, a.k))[0];
  const g = bags.map(r => ({ t: 'bag', k: r.bag, n: 3, craft: r.craft, name: r.name, icon: r.icon, col: r.col || '#ffd24a', v: HB[r.bag] * 3 }));
  if (good) g.push({ t: 'gear', k: good.k, n: 1, craft: good.r.craft, name: good.r.name, icon: good.r.icon, col: '#4aa0ff', v: 62 });
  else g.push({ t: 'mat', k: modeOf(c) && c.craft?.sk >= 120 ? 'cr2' : 'cr1', n: 5, craft: c.craft?.id, v: 30 });
  const W = D.b4.haggle.who; c.hag = { d: today(), who: W[new Date().getDate() % W.length], g, n: c.hag?.n || 0, best: c.hag?.best || 0 }; saveLocal(); return c.hag;
}
const askOf = g => Math.min(95, Math.max(10, Math.round(g.v * 1.5 / 5) * 5));
const nameOf = (c, g) => g.t === 'mat' ? D.crafts.crafts[c.craft.id].mat[g.k === 'cr2' ? 1 : 0][0] : g.name;
const pa = n => `${n.toLocaleString('fr-FR')} pa`;
export function haggleView(c) {
  const h = haggle(c), H = D.b4.haggle, inf = D.npcs[h.who], C = D.crafts.crafts;
  frame({ b: '#ffd24a' }, 'Le Marchandage', `<div class="hagtop">${portrait(inf, h.who, { size: 58 })}<div><b>${esc(h.who)}</b><p class="hagsay">${kmLine(c, H.hello.km)}</p></div></div><p class="small muted">Trois articles par jour, venus des métiers que tu n'as pas choisis. Son premier prix est toujours trop haut : négocie, en khmer.</p>
    <div class="hagl">${h.g.map((g, i) => { const it = g.t === 'gear' && item(g.k); return `<button data-g="${i}" ${g.done ? 'disabled' : ''}>${bare(g.t === 'mat' ? C[c.craft.id].mat[g.k === 'cr2' ? 1 : 0][1] : g.icon, g.col || '#ffd24a', 44)}<span class="grow"><b ${it ? `class="q${it.q}"` : ''}>${g.n > 1 ? g.n + ' × ' : ''}${esc(nameOf(c, g))}</b><small>${g.t === 'mat' ? 'Pour ton métier' : esc(C[g.craft].nm)}${it ? ` · ${esc(it.slot)}, ${Object.values(it.stats).reduce((a, v) => a + v, 0)} points` : ''}</small></span><em>${g.done === 1 ? `Acheté ${pa(g.paid)}` : g.done ? 'Plus à vendre' : 'Négocier'}</em></button>`; }).join('')}</div>
    <p class="small muted center">Ta bourse : ${money(c.copper)}${h.best ? ` · ta meilleure remise : ${h.best} %` : ''}</p>`, () => { shut(); UI.building('forge'); });
  speak(H.hello.km, { voice: inf?.sex || 'm' });
  $$('[data-g]').forEach(b => b.onclick = () => deal(c, h, h.g[+b.dataset.g]));
}
async function deal(c, h, g) {
  const H = D.b4.haggle, inf = D.npcs[h.who], voice = inf?.sex || 'm', mine = c.sex === 'f' ? 'f' : 'm', ask = askOf(g); let price = ask, pat = 3, alive = true, back = false;
  const seen = c.hagt || [], talk = [...shuffle(H.talk.map((_, i) => i).filter(i => !seen.includes(i))), ...shuffle(seen)].slice(0, 3);
  frame({ b: '#ffd24a' }, esc(nameOf(c, g)), `<div class="hagtop">${portrait(inf, h.who, { size: 58 })}<div class="hagbub"></div></div><div class="hagbar"><span>Son prix <b class="hagp">?</b></span><span class="hagh" aria-label="Patience"></span></div><p class="crmsg"></p><div class="hagr"></div>`, () => { alive = false; shut(); haggleView(c); });
  const hearts = () => { $('.hagh').innerHTML = `Patience ${[1, 2, 3].map(i => bare('heart', i <= pat ? '#ff6a5a' : '#4a4036', 20)).join('')}`; };
  const tag = v => { const e = $('.hagp'); if (e) { e.textContent = v == null ? '?' : pa(v); e.className = 'hagp ' + (v != null && v < ask ? 'low' : v > ask ? 'up' : ''); } };
  const bub = (km, fr) => { $('.hagbub').innerHTML = `<p class="hagsay">${km ? kmLine(c, km) : '<i>Écoute son prix…</i>'}${fr ? `<small>${esc(fr)}</small>` : ''}</p><button class="hagear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 24)}</button>`; };
  const hear = (km, hide) => { bub(hide ? '' : km); $('.hagear').onclick = () => speak(km, { voice }); speak(km, { voice }); };
  const ask1 = (L, cls = '') => new Promise(r => { $('.hagr').innerHTML = L.map((x, i) => `<button class="${cls} ${x.c || ''}" data-r="${i}">${x.h}</button>`).join(''); $$('[data-r]').forEach(b => b.onclick = () => { $$('[data-r]').forEach(z => { z.disabled = true; }); b.classList.add('chosen'); window.__azkHag = null; r([+b.dataset.r, b]); }); });
  const gone = async () => { g.done = 2; saveLocal(); sfx('ko'); hear(H.angry.km); bub(H.angry.km, H.angry.fr); msg('Il range l\'article. Tu en retrouveras d\'autres demain.', 'ko'); await ask1([{ h: 'Retour' }], 'plain'); if (alive) haggleView(c); };
  hearts(); tag(null); window.__azkHag = null;
  // 1. son prix, à l'oreille
  hear(H.price[ask], true); const near = shuffle([ask + 10, ask - 5, ask + 5, ask - 10, ask + 20].filter(x => x >= 5 && x <= 95 && x !== ask)).slice(0, 2), O = shuffle([ask, ...near]);
  msg('Combien demande-t-il ?'); window.__azkHag = () => O.indexOf(ask);
  let [i, b] = await ask1(O.map(x => ({ h: `<b>${pa(x)}</b>` })), 'num'); if (!alive) return;
  bub(H.price[ask]); $('.hagear').onclick = () => speak(H.price[ask], { voice }); tag(ask);
  if (O[i] === ask) { sfx('ok'); b.classList.add('ok'); msg(`Oui, ${pa(ask)}. À toi de faire baisser ce prix.`, 'ok'); } else { sfx('ko'); b.classList.add('ko'); pat--; hearts(); msg(`Non : il demande ${pa(ask)}. Il soupire un peu.`, 'ko'); }
  await ask1([{ h: 'Négocier' }], 'plain'); if (!alive) return;
  // 2. trois répliques : la bonne réponse fait baisser, le piège fait monter, l'insulte use sa patience
  for (const t of talk) {
    const T = H.talk[t]; c.hagt = [...(c.hagt || []).filter(x => x !== t), t].slice(-8); hear(T.km); msg('Que réponds-tu ?'); const A = shuffle(T.a); window.__azkHag = () => A.findIndex(x => x.k === 'good');
    [i, b] = await ask1([...A.map(x => ({ h: kmLine(c, x.km) }))], 'hsay'); if (!alive) return; const x = A[i], old = price;
    speak(x.km, { voice: mine }); if (x.k === 'good') price = Math.max(1, Math.round(price * .84)); else if (x.k === 'trap') price = Math.min(95, Math.round(price * 1.1)); else pat--;
    b.classList.add(x.k === 'good' ? 'ok' : 'ko'); sfx(x.k === 'good' ? 'coin' : 'ko'); hearts(); tag(price); if (price !== old) shake('.hagbar');
    bub(T.km, T.fr); $('.hagear').onclick = () => speak(T.km, { voice }); if (x.k !== 'good') $$('[data-r]')[A.findIndex(y => y.k === 'good')].classList.add('ok'); $$('[data-r]').forEach((z, j) => z.insertAdjacentHTML('beforeend', `<small>${esc(A[j].fr)}</small>`));
    msg({ good: `Bien joué : ${pa(old)} → <b>${pa(price)}</b>.`, trap: `Aïe : tu viens de lui donner raison. ${pa(old)} → <b>${pa(price)}</b>.`, rude: 'Tu l\'as vexé : il perd patience.' }[x.k], x.k === 'good' ? 'ok' : 'ko');
    $('.hagr').insertAdjacentHTML('beforeend', '<button class="plain" data-n>Continuer</button>'); await new Promise(r => { $('[data-n]').onclick = r; }); if (!alive) return;
    if (pat <= 0) return gone();
  }
  // 3. acheter, ou faire semblant de partir
  window.__azkHag = null;
  while (alive) {
    const poor = c.copper < price * 100; $('.hagbub').innerHTML = `<p class="hagsay"><i>${back ? 'C\'est son dernier prix.' : 'Il attend ta décision.'}</i></p>`; msg(poor ? 'Il te manque des pièces pour ce prix.' : `${g.n > 1 ? g.n + ' × ' : ''}${esc(nameOf(c, g))} pour <b>${pa(price)}</b>`);
    [i] = await ask1([{ h: `Acheter pour ${pa(price)}`, c: poor ? 'off' : 'buy' }, { h: back ? 'Laisser tomber' : 'Faire mine de partir' }], 'plain'); if (!alive) return;
    if (i === 0) { if (poor) { toast('Il te manque des pièces.'); continue; } break; }
    if (back || pat < 2) return gone();
    back = true; price = Math.max(1, Math.round(price * .9)); hear(H.call.km); bub(H.call.km, H.call.fr); tag(price); sfx('coin'); msg(`Il te rappelle ! <b>${pa(price)}</b>, et c'est son dernier mot.`, 'ok'); await ask1([{ h: 'Revenir vers lui' }], 'plain');
  }
  if (!alive) return; const off = Math.round((1 - price / ask) * 100);
  c.copper -= price * 100; g.done = 1; g.paid = price; h.n++; h.best = Math.max(h.best || 0, off); if (g.t === 'gear') giveItem(c, g.k); else c.bag[g.k] = (c.bag[g.k] || 0) + g.n; saveLocal(); speak(H.deal.km, { voice });
  await endCard({ b: '#ffd24a' }, { q: off >= 40 ? 2 : off >= 20 ? 1 : 0 }, { name: `${g.n > 1 ? g.n + ' × ' : ''}${esc(nameOf(c, g))}`, icon: g.t === 'mat' ? 'coins' : g.icon, leg: 1, sub: off > 0 ? `${off} % de remise` : 'Au prix fort', line: `<span class="km">${H.deal.km}</span><br><span class="small muted">${esc(H.deal.fr)}</span><br>Payé ${pa(price)} au lieu de ${pa(ask)}.${g.t === 'gear' ? (c.eq[item(g.k).slot] === g.k ? ' Tu le portes déjà.' : ' Rangé dans ton sac.') : ''}`, btns: ['Retour à l\'étal'] });
  haggleView(c);
}

/* ============ Caserne niveau 4 : les Expéditions ============ */
// La réserve part quelques heures. Au retour, un rapport en khmer (à lire ou à écouter) : mieux compris, plus de butin.
export const expedOn = c => bLevel(c, 'barracks') >= 4 && !!D.b4?.exped;
export const expedAway = (c, id) => !!c.exp && c.exp.team.includes(id);
export const expedBack = c => !!c.exp && Date.now() >= c.exp.end;
const DEST = id => D.b4.exped.dest.find(d => d.id === id);
const roleOf = r => UI.role(r), RN = { tank: 'tank', heal: 'soigneur', dps: 'dégâts', control: 'contrôle', support: 'soutien' };
const fits = (d, team) => { const L = [...d.roles]; return team.reduce((n, r) => { const i = L.indexOf(roleOf(r)); if (i < 0) return n; L.splice(i, 1); return n + 1; }, 0); };
const left = t => { const m = Math.max(1, Math.ceil((t - Date.now()) / 6e4)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`; };
const dayDest = () => { const L = D.b4.exped.dest, n = Math.floor(Date.now() / 864e5); return [0, 1, 2].map(i => L[(n * 2 + i * (i > 1 ? 2 : 1)) % L.length]).filter((x, i, a) => a.indexOf(x) === i); };
const reserve = c => c.recruits.filter(r => !c.party.includes(r.id));
export function expedCard(c) {
  if (!expedOn(c)) return ''; const e = c.exp, d = e && DEST(e.d);
  return `<button class="crybar exb ${e && expedBack(c) ? 'rdy' : ''}" data-exp style="--c:${d?.col || '#7fb8ff'}">${bare(d?.icon || 'g_compass', d?.col || '#7fb8ff', 38)}<span class="grow"><span class="small muted">Expédition</span><b>${!e ? 'Envoyer ta réserve au loin' : expedBack(c) ? 'Ils sont revenus !' : esc(d.name)}</b><span class="small muted">${!e ? 'Quelques heures d\'absence, un rapport en khmer au retour' : expedBack(c) ? 'Lis leur rapport pour ouvrir le butin' : `De retour dans ${left(e.end)}`}</span></span><i class="chev">›</i></button>`;
}
const EXM = { b: '#7fb8ff' }, home = () => { shut(); UI.building('barracks'); };
export function expedView(c) {
  if (c.exp) return expedBack(c) ? report(c) : awayView(c);
  const R = reserve(c), L = dayDest(); let cur = L[0], team = [];
  const best = () => { const T = []; cur.roles.forEach(x => { const r = R.find(y => !T.includes(y) && roleOf(y) === x); if (r) T.push(r); }); R.forEach(r => { if (T.length < 3 && !T.includes(r)) T.push(r); }); return T.slice(0, 3); };
  if (!R.length) { frame(EXM, 'Expéditions', `<div class="center">${bare('g_compass', '#7fb8ff', 90)}</div><p class="center">Ton escouade reste avec toi. Pour une expédition, il te faut au moins une recrue de plus.</p><button class="btn block" data-gor>Recruter</button>`, home); $('[data-gor]').onclick = () => { shut(); UI.recruit(); }; return; }
  team = best();
  const draw = () => {
    const n = fits(cur, team);
    frame(EXM, 'Expéditions', `<div class="exdest">${L.map(d => `<button data-d="${d.id}" class="${d === cur ? 'on' : ''}" style="--c:${d.col}">${bare(d.icon, d.col, 40)}<b>${esc(d.name)}</b><small>${d.h} h</small></button>`).join('')}</div>
      <p class="center exgain">Butin : <b>${esc(cur.gain)}</b></p><h3 class="stt">Rôles demandés</h3><div class="exroles">${(() => { const T = team.map(roleOf); return cur.roles.map(x => { const i = T.indexOf(x); if (i >= 0) T.splice(i, 1); return `<span class="${i >= 0 ? 'on' : ''}">${bare(x, i >= 0 ? '#8be59a' : '#8d8371', 22)} ${RN[x]}${i >= 0 ? ' ✓' : ''}</span>`; }).join(''); })()}</div>
      <h3 class="stt">Qui part ? <small class="muted">${team.length}/3</small></h3><div class="trhs">${R.map(r => `<button class="trh ${team.includes(r) ? 'full on' : 'none'}" data-r="${r.id}">${UI.roleIco(r, 34)}<b>${esc(r.name)}</b><span class="small">${RN[roleOf(r)]}</span></button>`).join('')}</div>
      <p class="small muted center">${n === 3 ? 'Équipe idéale : 30 % de butin en plus.' : n ? `${n} rôle${n > 1 ? 's' : ''} sur 3 : ${n * 10} % de butin en plus.` : 'Aucun rôle demandé : le butin sera plus maigre.'}</p><button class="btn block" data-go ${team.length ? '' : 'disabled'}>Partir pour ${cur.h} heures</button>`, home);
    $$('[data-d]').forEach(b => b.onclick = () => { cur = DEST(b.dataset.d); team = best(); sfx('tap'); draw(); });
    $$('.cro [data-r]').forEach(b => b.onclick = () => { const r = R.find(x => x.id === b.dataset.r); if (team.includes(r)) team = team.filter(x => x !== r); else { if (team.length > 2) team.shift(); team.push(r); } sfx('tap'); const y = $('.cro').scrollTop; draw(); $('.cro').scrollTop = y; });
    $('[data-go]').onclick = () => {
      const seen = c.exseen || [], N = D.b4.exped.ev.length, ids = [...shuffle([...Array(N).keys()].filter(i => !seen.includes(i))), ...shuffle(seen)].slice(0, 3); c.exseen = [...seen.filter(i => !ids.includes(i)), ...ids].slice(-15);
      c.exp = { d: cur.id, team: team.map(r => r.id), names: team.map(r => r.name), fit: fits(cur, team), end: Date.now() + cur.h * 36e5, ev: ids, ear: (c.expn || 0) % 2 === 1, v: Math.random() < .5 ? 'm' : 'f' }; c.expn = (c.expn || 0) + 1; c.expd = today(); saveLocal(); sfx('horn'); awayView(c);
    };
  };
  draw();
}
function awayView(c) {
  const e = c.exp, d = DEST(e.d); frame({ b: d.col }, 'En chemin', `<div class="center exway">${bare(d.icon, d.col, 120)}<h2>${esc(d.name)}</h2><p>${e.names.map(esc).join(', ')}</p><p class="exclock">${left(e.end)}</p><p class="small muted">Continue l'aventure : leur rapport t'attendra à la Caserne.</p></div><button class="btn block" data-b>Retour à la Caserne</button>`, home); $('[data-b]').onclick = home;
}
const kmFirst = c => hard(c);
function report(c) {
  const e = c.exp, d = DEST(e.d), B = D.b4.exped, T = [d.open, ...e.ev.map(i => B.ev[i]), d.end], hk = kmFirst(c); let heard = 0, val = false; const Q = e.ev.map(i => { const x = B.ev[i]; return { x, o: shuffle(x.o.map((o, j) => ({ ...o, ok: !j }))), pick: null }; });
  frame({ b: d.col }, 'Le rapport', `<div class="exrep"><div class="exseal">${bare(d.icon, d.col, 34)}<b>${esc(d.name)}</b></div>${e.ear ? '<p class="small muted" data-hide>Ils te racontent leur voyage de vive voix. Écoute autant que tu veux.</p>' : ''}<div class="exlet ${e.ear ? 'mute' : ''}">${T.map(t => `<p>${kmLine(c, t.km)}<small hidden>${esc(t.fr)}</small></p>`).join('')}</div><div class="center"><button class="btn small ghost" data-play>${bare('speaker', '#7a4a12', 20)} Écouter le rapport</button></div></div>
    <div class="exqs">${Q.map((q, i) => `<div class="exq" data-q="${i}"><p>${i + 1}. ${hk ? `<span class="km">${esc(q.x.q.k)}</span>` : esc(q.x.q.fr)}</p><div>${q.o.map((o, j) => `<button data-a="${j}">${hk ? `<span class="km">${esc(o.k)}</span>` : esc(o.fr)}</button>`).join('')}</div></div>`).join('')}</div><button class="btn block" data-val disabled>Ouvrir le butin</button>`, home);
  const play = () => { heard++; UI.seq(T.map(t => [t.km, e.v]), k => $$('.exlet p').forEach((p, i) => p.classList.toggle('on', i === k))); }; $('[data-play]').onclick = play; if (e.ear) setTimeout(play, 500);
  $$('[data-a]').forEach(b => b.onclick = () => { if (val) return; const i = +b.closest('[data-q]').dataset.q; Q[i].pick = +b.dataset.a; $$('[data-a]', b.closest('[data-q]')).forEach(z => z.classList.toggle('sel', z === b)); sfx('tap'); $('[data-val]').disabled = Q.some(q => q.pick == null); });
  window.__azkRep = () => Q.map(q => q.o.findIndex(o => o.ok));
  $('[data-val]').onclick = async () => {
    if (!val) { // correction : texte et traduction visibles, puis le butin
      val = true; UI.stopSeq(); $('.exlet').classList.remove('mute'); $('[data-hide]')?.remove(); $$('.exlet small').forEach(s => { s.hidden = false; }); Q.forEach((q, i) => $$(`[data-q="${i}"] [data-a]`).forEach((z, j) => { z.classList.toggle('ok', q.o[j].ok); z.classList.toggle('ko', q.pick === j && !q.o[j].ok); }));
      const n = Q.filter(q => q.o[q.pick].ok).length; sfx(n === 3 ? 'win' : n ? 'ok' : 'ko'); $('[data-val]').textContent = n === 3 ? 'Tout compris : ouvrir le butin' : `${n} bonne${n > 1 ? 's' : ''} réponse${n > 1 ? 's' : ''} sur 3 : ouvrir le butin`; $('[data-val]').scrollIntoView({ block: 'nearest' }); return;
    }
    const n = Q.filter(q => q.o[q.pick].ok).length, k = [.4, .6, .8, 1][n] * (1 + .1 * e.fit) * (e.team.length / 3 * .4 + .6), L = [], ic = (a, t) => L.push(t), mats = m => { const g = UI.mats(c, m); Object.entries(g).forEach(([x, v]) => ic(0, `${v} × ${D.bastion.materials[x].name.toLowerCase()}`)); }, lv = levelOf(c.xp); let icn = d.icon;
    if (d.id === 'mine') mats({ iron: Math.max(1, Math.round(4 * k)), stone: Math.max(1, Math.round(4 * k)) }); if (d.id === 'wood') mats({ wood: Math.round(9 * k), iron: 1 }); if (d.id === 'books') mats({ scroll: Math.max(1, Math.round(5 * k)) });
    if (d.id === 'front') { const v = Math.max(1, Math.round(5 * k)); c.insignia += v; ic(0, `${v} insigne${v > 1 ? 's' : ''} de vaillance`); }
    if (d.id === 'bay') { const cp = Math.round((1500 + lv.level * 60) * k); c.copper += cp; ic(0, money(cp)); if (n >= 2) { const t = UI.tokens(c, 1); if (t) ic(0, '1 jeton de bataille'); } }
    if (d.id === 'ruins') { const g = n >= 2 && UI.findGear(c); if (g) { giveItem(c, g); ic(0, `<b class="q${item(g).q}">${esc(item(g).name)}</b>${c.eq[item(g).slot] === g ? ', porté tout de suite' : ', rangé dans ton sac'}`); } mats({ stone: Math.max(1, Math.round(3 * k)) }); }
    const xp = UI.xp(c, Math.round(lv.need * .03 * (1 + n) / 2)); if (xp) ic(0, `${xpf(xp)} XP`); mission(c, 'bast'); c.exp = null; c.expok = (c.expok || 0) + (n === 3); saveLocal();
    await endCard({ b: d.col }, { q: n === 3 ? 2 : n === 2 ? 1 : 0 }, { name: esc(d.name), icon: icn, leg: 1, sub: `${n} sur 3 compris${e.fit ? ` · +${e.fit * 10} % pour les rôles` : ''}`, line: `${L.join('<br>')}${n < 3 ? '<br><span class="small muted">Un rapport entièrement compris rapporte tout le butin.</span>' : ''}`, btns: ['Retour à la Caserne', 'Nouvelle expédition'] }) ? expedView(c) : home();
  };
}

/* ============ Auberge niveau 4 : les Dés menteurs ============ */
export const diceOn = c => bLevel(c, 'inn') >= 4 && !!D.b4?.dice;
// Caractères : combien il croit, combien il bluffe
const NERVE = [{ t: 'Elle ne ment presque jamais.', tm: 'Il ne ment presque jamais.', bluff: .1, trust: .3 }, { t: 'Difficile de savoir.', tm: 'Difficile de savoir.', bluff: .3, trust: .36 }, { t: 'Un vrai pirate : il bluffe sans arrêt.', tm: 'Un vrai pirate : il bluffe sans arrêt.', bluff: .55, trust: .42 }];
const FN = ['one', 'two', 'three', 'four', 'five', 'six'], die = (n, col = '#fff3d6', s = 40) => bare(`g_dice_six_faces_${FN[n - 1]}`, col, s);
const choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, atLeast = (n, k) => { if (k <= 0) return 1; let s = 0; for (let i = k; i <= n; i++) s += choose(n, i) * (1 / 6) ** i * (5 / 6) ** (n - i); return s; };
const higher = (a, b) => !b || a.q > b.q || (a.q === b.q && a.f > b.f);
export function diceBid(mine, cur, N, a) { // sa réponse : null = « menteur ! »
  const cnt = f => mine.filter(x => x === f).length, p = b => atLeast(N - mine.length, b.q - cnt(b.f)); if (cur && (p(cur) < a.trust * (.8 + Math.random() * .4) || cur.q >= N)) return null;
  const O = []; for (let q = cur?.q || 1; q <= Math.min(N, (cur?.q || 1) + 2); q++) for (let f = 1; f <= 6; f++) { const b = { q, f }; if (higher(b, cur)) O.push({ ...b, p: p(b) }); }
  if (!O.length) return null; const sure = O.filter(b => b.p >= .55), bold = O.filter(b => b.p >= .12 && b.p < .55);
  if (sure.length && !(bold.length && Math.random() < a.bluff)) return pick(sure.sort((x, y) => y.q - x.q || y.p - x.p).slice(0, 3)); if (bold.length) return pick(bold.sort((x, y) => y.p - x.p).slice(0, 3)); return cur ? null : O.sort((x, y) => y.p - x.p)[0];
}
export function diceView(c) {
  const X = D.b4.dice, W = X.who[c.faction], S = c.dice4 = c.dice4 || { w: 0, n: 0, beat: {} }, back = () => { shut(); UI.building('inn'); };
  frame({ b: '#ff9d5a' }, 'Les Dés menteurs', `<div class="dirow">${[3, 5, 2, 6, 5].map(n => die(n, '#ffcf9a', 44)).join('')}</div><p data-ui>Chacun lance cinq dés et cache les siens. À tour de rôle, on annonce ce qu'il y aurait <b>sur toute la table</b>, toujours plus haut. Si tu n'y crois pas, crie <span class="km">កុហក!</span></p><p class="small muted">Leurs annonces se disent en khmer : d'abord le numéro du dé, puis combien de dés le montrent. Trois manches gagnantes.</p>
    <div class="hagl">${W.map((w, i) => { const f = D.npcs[w]?.sex === 'f'; return `<button data-w="${i}">${portrait(D.npcs[w], w, { size: 54 })}<span class="grow"><b>${esc(w)}</b><small>${i === 1 ? NERVE[1].t : f ? NERVE[i].t : NERVE[i].tm}</small></span><em>${S.beat[w] ? `${S.beat[w]} victoire${S.beat[w] > 1 ? 's' : ''}` : 'Jamais battu' + (f ? 'e' : '')}</em></button>`; }).join('')}</div><p class="small muted center">${S.d === today() ? 'Récompense du jour déjà gagnée. Les autres victoires rapportent quelques pièces.' : 'Première victoire du jour : un jeton de bataille et un bon repas (repos).'}</p>`, back);
  $$('[data-w]').forEach(b => b.onclick = () => dicePlay(c, W[+b.dataset.w], NERVE[+b.dataset.w]));
}
async function dicePlay(c, who, nerve) {
  const X = D.b4.dice, inf = D.npcs[who], voice = inf?.sex || 'm', mine = c.sex === 'f' ? 'f' : 'm', S = c.dice4, P = voice === 'f' ? 'Elle' : 'Il'; let alive = true, me = 0, him = 0, start = Math.random() < .5;
  frame({ b: '#ff9d5a' }, 'Les Dés menteurs', `<div class="hagtop">${portrait(inf, who, { size: 58 })}<div class="hagbub"></div></div><div class="dscore"></div><div class="didice" data-his></div><p class="crmsg"></p><div class="didice" data-my></div><div class="dictl"></div>`, () => { alive = false; shut(); diceView(c); });
  const bub = (km, fr = '', hide) => { $('.hagbub').innerHTML = `<p class="hagsay">${hide ? '<button class="dishow">Voir le texte</button>' : kmLine(c, km)}${fr ? `<small>${esc(fr)}</small>` : ''}</p><button class="hagear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 24)}</button>`; $('.hagear').onclick = () => speak(km, { voice }); if (hide) $('.dishow').onclick = () => { $('.hagsay').innerHTML = kmLine(c, km); }; };
  const talk = async (km, fr, hide) => { bub(km, fr, hide); speak(km, { voice }); await voiceEnd(500); };
  const score = () => { $('.dscore').innerHTML = `<span>Toi ${[1, 2, 3].map(i => `<i class="${i <= me ? 'on' : ''}"></i>`).join('')}</span><span>${esc(who.split(' ').at(-1))} ${[1, 2, 3].map(i => `<i class="${i <= him ? 'on' : ''}"></i>`).join('')}</span>`; };
  const roll = () => Array.from({ length: 5 }, () => 1 + Math.random() * 6 | 0).sort((a, b) => a - b), N = 10;
  const show = (sel, L, f, hid) => { $(sel).innerHTML = L.map((n, i) => `<span style="--i:${i}" class="${hid ? 'hid' : f === n ? 'hit' : ''}">${hid ? bare('g_perspective_dice_six_faces_random', '#7a5a3a', 40) : die(n, f === n ? '#8be59a' : f ? '#8d8371' : '#fff3d6', 40)}</span>`).join(''); };
  score(); await talk(X.say.hello.km, X.say.hello.fr); if (!alive) return;
  while (alive && me < 3 && him < 3) {
    const A = roll(), B = roll(); let cur = null, turn = start ? 'me' : 'him', by = null, caller = null; start = !start; sfx('dice'); show('[data-his]', B, 0, true); show('[data-my]', A);
    while (alive && !caller) {
      if (turn === 'him') {
        $('.dictl').innerHTML = ''; msg(cur ? `${P} réfléchit…` : `${P} commence.`); await wait(650); if (!alive) return; const b = diceBid(B, cur, N, nerve);
        if (!b) { caller = 'him'; break; } cur = { q: b.q, f: b.f }; by = 'him'; msg('Écoute son annonce, puis réponds.'); talk(X.bid[`${b.q}x${b.f}`], '', true); turn = 'me';
      } else {
        const b = await ask(cur); if (!alive) return; if (!b) { caller = 'me'; break; } cur = b; by = 'me'; bub(X.bid[`${b.q}x${b.f}`]); speak(X.bid[`${b.q}x${b.f}`], { voice: mine }); await voiceEnd(500); turn = 'him';
      }
    }
    if (!alive) return; const n = [...A, ...B].filter(x => x === cur.f).length, truth = n >= cur.q, iWin = caller === 'me' ? !truth : truth; $('.dictl').innerHTML = '';
    if (caller === 'him') await talk(X.say.liar.km, X.say.liar.fr); else { speak(X.say.liar.km, { voice: mine }); await voiceEnd(400); } if (!alive) return;
    show('[data-his]', B, cur.f); show('[data-my]', A, cur.f); sfx(iWin ? 'ok' : 'ko'); if (iWin) me++; else him++; score(); bub(X.bid[`${cur.q}x${cur.f}`], `${cur.q} dé${cur.q > 1 ? 's' : ''} marqué${cur.q > 1 ? 's' : ''} ${cur.f}`); saveLocal();
    msg(`${by === 'me' ? 'Tu as' : `${P} a`} annoncé <b>${cur.q} × ${cur.f}</b>. Il y en a <b>${n}</b> : ${truth ? 'l\'annonce était bonne' : 'c\'était un mensonge'}. ${iWin ? 'Manche pour toi !' : 'Manche perdue.'}`, iWin ? 'ok' : 'ko');
    $('.dictl').innerHTML = `<button class="btn block" data-n>${me > 2 || him > 2 ? 'Continuer' : 'Manche suivante'}</button>`; await new Promise(r => { $('[data-n]').onclick = r; });
  }
  if (!alive) return; const win = me > 2; S.n++; let line = '';
  if (win) {
    S.w++; S.beat[who] = (S.beat[who] || 0) + 1; const lv = levelOf(c.xp);
    if (S.d !== today()) { S.d = today(); const t = UI.tokens(c, 1), r = UI.rest(c, .12); line = `${t ? '1 jeton de bataille' : 'Ta réserve de jetons est pleine : quelques pièces à la place'}${r ? `<br>${r} XP de repos` : ''}<br>`; }
    const cp = 120 + lv.level * 6; c.copper += cp; line += money(cp); const all = X.who[c.faction].every(w => S.beat[w] >= 3); if (all && !S.all) { S.all = 1; c.mats.scroll = (c.mats.scroll || 0) + 6; line += '<br>Les trois habitués battus trois fois : <b>6 parchemins</b> et le titre « , le Bluffeur ».'; }
  } else line = 'Tu paies ta tournée, et tu écoutes mieux la prochaine fois.';
  mission(c, 'bast'); saveLocal(); speak((win ? X.say.lost : X.say.won).km, { voice });
  await endCard({ b: '#ff9d5a' }, { q: win ? 2 : 0 }, { name: win ? 'Tu gagnes la partie' : 'La partie est perdue', icon: 'g_dice_six_faces_six', leg: 1, col: win ? '#ffcf5a' : '#b9a68c', sub: `${me} à ${him}`, line: `<span class="km">${(win ? X.say.lost : X.say.won).km}</span><br><span class="small muted">${esc((win ? X.say.lost : X.say.won).fr)}</span><br>${line}`, btns: ['Retour à la table', 'Revanche'] }) ? dicePlay(c, who, nerve) : diceView(c);

  // mon tour : le numéro et le nombre se choisissent en khmer
  function ask(cur) {
    return new Promise(r => {
      let f = cur?.f || 1, q = cur ? cur.q + (cur.f === 6 ? 1 : 0) : 1; if (cur && cur.f < 6) f = cur.f + 1; else if (cur) f = 1; if (q > N) { q = N; f = 6; } const min = cur;
      const lo = Math.max(1, Math.min(4, cur?.q || 1)), Q = Array.from({ length: 7 }, (_, i) => lo + i), row = (L, v, a) => `<div class="dipk">${L.map(n => `<button data-${a}="${n}" class="km ${v === n ? 'on' : ''}">${X.n[n - 1]}</button>`).join('')}</div>`;
      const draw = () => {
        const ok = higher({ q, f }, min); $('.dictl').innerHTML = `<div class="dilb"><span class="km">លេខ</span> <small class="muted">le numéro</small></div>${row([1, 2, 3, 4, 5, 6], f, 'f')}<div class="dilb"><span class="km">មាន … គ្រាប់</span> <small class="muted">combien, toi et lui réunis</small></div>${row(Q, q, 'q')}<div class="dibt"><button class="btn" data-say ${ok ? '' : 'disabled'}>${ok ? 'Annoncer' : 'Annonce plus haut'}</button>${min ? `<button class="btn ghost" data-liar><span class="km">កុហក!</span></button>` : ''}</div>`;
        $$('.dictl [data-f]').forEach(b => b.onclick = () => { f = +b.dataset.f; draw(); }); $$('.dictl [data-q]').forEach(b => b.onclick = () => { q = +b.dataset.q; draw(); }); $('[data-say]').onclick = () => r({ q, f }); $('[data-liar]')?.addEventListener('click', () => r(null));
      };
      if (!min) msg('À toi : annonce ce qu\'il y a sur la table.'); draw(); window.__azkDice = () => ({ A: [...$$('[data-my] span')].length, cur });
    });
  }
}

/* ============ Écurie niveau 4 : la Course ============ */
export const raceOn = c => bLevel(c, 'stable') >= 4 && !!D.b4?.race;
const MED = [['or', '#ffd24a', 40], ['argent', '#dfe6ee', 52], ['bronze', '#d08a4a', 999]], NR = 14;
const sec = t => t.toFixed(1).replace('.', ',') + ' s';
const medal = t => MED.findIndex(m => t <= m[2]);
export function raceView(c) {
  const X = D.b4.race, S = c.race4 = c.race4 || { n: 0, gold: 0 }, back = () => { shut(); UI.building('stable'); };
  frame({ b: '#8fd06a' }, 'La Course', `<div class="center rcst">${mountPic(rideId(c), c.faction, 168)}</div><p>Ton guide crie la route en khmer. Plus tu réponds vite, plus ta monture fonce. Une erreur, et elle trébuche : trois secondes de perdues.</p><p class="small muted">Les quatre ordres de base, à écouter avant de partir :</p>
    <div class="rcmd">${X.go.map((g, i) => `<button data-c="${i}">${bare(RIC[g.a][0], '#ffe9b0', 28)}<span class="km">${g.km}</span><small>${esc(g.fr)}</small></button>`).join('')}</div>
    <p class="center">${MED.map(m => `<span class="rmed" style="--c:${m[1]}">${bare('e_medal', m[1], 20)} ${m[2] < 900 ? `moins de ${m[2]} s` : 'à l\'arrivée'}</span>`).join('')}</p><p class="small muted center">${S.best ? `Ton record : ${sec(S.best)} · ` : ''}${S.gold} médaille${S.gold > 1 ? 's' : ''} d'or${S.gold < 5 ? ' sur 5 pour gagner une monture' : ''}</p><button class="btn block" data-go>${S.d === today() ? 'Courir pour le record' : 'Partir : matériaux à gagner aujourd\'hui'}</button>`, back);
  $$('[data-c]').forEach(b => b.onclick = () => speak(X.go[+b.dataset.c].km, { voice: 'm' })); $('[data-go]').onclick = () => raceRun(c);
}
const rideId = c => D.bastion.mounts.some(m => m.id === c.mount) ? c.mount : 'base';   // à pied : la monture de base est prêtée
const RIC = { l: ['g_turn_l', 'Gauche'], s: ['g_turn_s', 'Tout droit'], r: ['g_turn_r', 'Droite'], j: ['g_jump_across', 'Sauter'] };
const steps = X => { // d'abord des ordres simples, puis des lieux, des refus, et deux ordres d'un coup
  const L = [], land = Object.keys(X.land), sg = (to, no) => { const o = shuffle(land.filter(k => k !== to && k !== no)).slice(0, no ? 1 : 2); return shuffle([to, ...(no ? [no] : []), ...o]); };
  const push = s => L.push(s), T = shuffle(X.to), M = shuffle(X.mid), O = shuffle(X.not), W = shuffle(X.two), B = shuffle([...X.go, pick(X.go)]);
  B.slice(0, 3).forEach(g => push({ ...g, k: 'go' })); T.slice(0, 2).forEach(g => push({ ...g, k: 'to', sg: sg(g.to) })); M.slice(0, 2).forEach(g => push({ ...g, k: 'go' })); push({ ...O[0], k: 'to', sg: sg(O[0].to, O[0].no) }); push({ ...T[2], k: 'to', sg: sg(T[2].to) }); push({ ...W[0], k: 'two' }); push({ ...M[2], k: 'go' }); push({ ...O[1], k: 'to', sg: sg(O[1].to, O[1].no) }); push({ ...W[1], k: 'two' }); push({ ...O[2], k: 'to', sg: sg(O[2].to, O[2].no) }); return L.slice(0, NR);
};
async function raceRun(c) {
  const X = D.b4.race, S = c.race4, L = steps(X), v = Math.random() < .5 ? 'm' : 'f', id = rideId(c); let alive = true, t0 = 0, pen = 0, err = 0, i = 0, speed = 1, raf = 0, resolve = null, R = null; const miss = [];
  frame({ b: '#8fd06a' }, 'La Course', `<div class="rcbar"><b class="rct">0,0 s</b><span class="rcp"><i></i>${mountPic(id, c.faction, 34)}</span><b class="rcn">1/${L.length}</b></div><div class="rcw"><canvas class="rcv" aria-hidden="true"></canvas><div class="rcsg"></div><div class="rcord"></div></div><div class="rcb">${['l', 's', 'r', 'j'].map(a => `<button data-m="${a}" aria-label="${RIC[a][1]}">${bare(RIC[a][0], '#fff3d6', 34)}<small>${RIC[a][1]}</small></button>`).join('')}</div>`, () => { alive = false; R?.stop(); cancelAnimationFrame(raf); resolve?.(null); shut(); raceView(c); });
  const T = () => (performance.now() - t0) / 1000 + pen, loop = () => { if (!alive) return; if (t0) $('.rct').textContent = sec(T()); raf = requestAnimationFrame(loop); }, go4 = x => { speed = x; R?.speed(x); };
  ride($('.rcv'), { id, f: c.faction }).then(r => { if (alive) { R = r; R.speed(speed); } else r.stop(); });
  raf = requestAnimationFrame(loop); const ord = $('.rcord'), prog = () => { $('.rcp').style.setProperty('--p', i / L.length); $('.rcn').textContent = `${Math.min(i + 1, L.length)}/${L.length}`; };
  const go = a => { const r = resolve; resolve = null; r?.(a); }; $$('[data-m]').forEach(b => b.onpointerdown = e => { e.preventDefault(); go(b.dataset.m); }); $$('[data-m]').forEach(b => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(b.dataset.m); } });
  for (const n of ['បី', 'ពីរ', 'មួយ', 'ទៅ!']) { ord.innerHTML = `<b class="km rcbig">${n}</b>`; if (n === 'ទៅ!') sfx('horn'); else { sfx('tap'); speak(n); } await wait(n === 'ទៅ!' ? 500 : 750); if (!alive) return; } t0 = performance.now(); go4(1.6);
  const press = () => new Promise(r => { resolve = r; });
  for (; i < L.length; i++) {
    const s = L[i]; prog(); ord.innerHTML = `<button class="rcear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 30)}</button>`; let ears = 0; $('.rcear').onclick = e => { speak(s.km, { voice: v }); if (++ears === 2) e.currentTarget.insertAdjacentHTML('afterend', `<div class="rcfix"><span class="km">${s.km}</span></div>`); }; $('.rcsg').innerHTML = s.sg ? s.sg.map((k, j) => `<span data-j="${j}">${bare(X.land[k].icon, '#ffe9b0', 34)}</span>`).join('') : ''; $('[data-m="j"]').hidden = !!s.sg; speak(s.km, { voice: v });
    const want = s.sg ? 'lsr'[s.sg.indexOf(s.to)] : s.a; window.__azkRace = () => want; let good = true;
    for (const w of want) { const a = await press(); if (!alive) return; const bt = $(`[data-m="${a}"]`); if (a !== w) { good = false; pen += 3; err++; go4(.5); R?.fall(); bt.classList.add('ko'); $(`[data-m="${w}"]`).classList.add('ok'); sfx('ko'); ord.innerHTML = `<div class="rcfix"><span class="km">${s.km}</span><small>${esc(s.fr)}</small><b>+3 s</b></div>`; miss.push(s); const q = performance.now(); await wait(1500); t0 += performance.now() - q; if (!alive) return; $$('[data-m]').forEach(z => z.classList.remove('ok', 'ko')); break; } bt.classList.remove('hit'); void bt.offsetWidth; bt.classList.add('hit'); R?.go(a); sfx(a === 'j' ? 'whoosh' : 'tap'); }
    go4(good ? Math.min(3, speed + .25) : 1.2); await wait(good ? 180 : 60);
  }
  window.__azkRace = null; const t = Math.round(T() * 10) / 10, m = medal(t), rec = !S.best || t < S.best, day = S.d !== today(); alive = false; cancelAnimationFrame(raf); prog(); $('.rct').textContent = sec(t); ord.innerHTML = ''; $('.rcsg').innerHTML = ''; R?.finish(); S.n++; if (rec) S.best = t; if (!m) S.gold++; const G = []; sfx('cheer');
  if (day) { S.d = today(); const g = UI.mats(c, [{ wood: 5, stone: 3, iron: 3 }, { wood: 4, stone: 2, iron: 2 }, { wood: 3, stone: 1, iron: 1 }][m]); G.push(Object.entries(g).map(([k, x]) => `${x} × ${D.bastion.materials[k].name.toLowerCase()}`).join(', ')); } const cp = [300, 200, 100][m]; c.copper += cp; G.push(money(cp));
  const won = S.gold === 5 && !m; if (won) { const r = D.bastion.mounts.find(x => x.id === 'racer'); G.push(`<b>Nouvelle monture : ${esc(r.name[c.faction])}</b>, +${r.xp} % d'XP sur les quêtes`); } mission(c, 'bast'); saveLocal();
  const F = miss.filter((x, k, a) => a.indexOf(x) === k).slice(0, 3); await wait(1100); R?.stop();
  await endCard({ b: '#8fd06a' }, { q: 2 - m }, { name: sec(t), icon: 'e_medal', col: MED[m][1], leg: 1, sub: `Médaille ${m === 0 ? 'd\'or' : m === 1 ? 'd\'argent' : 'de bronze'}${rec ? ' · nouveau record !' : ''}`, line: `${G.join('<br>')}${m === 0 && S.gold < 5 ? `<br>${S.gold} médaille${S.gold > 1 ? 's' : ''} d'or sur 5` : ''}${F.length ? `<br><span class="small muted">À retenir :</span>${F.map(x => `<br><span class="km">${x.km}</span> <span class="small muted">${esc(x.fr)}</span>`).join('')}` : ''}`, btns: [`Retour ${atStable(c)}`, 'Recommencer'] }) ? raceRun(c) : (shut(), UI.building('stable'));
}

/* ============ Bureau de poste niveau 4 : la Correspondance ============ */
// Trois correspondants, trois lettres chacun, une par jour. La réponse se compose en khmer ; sa dernière phrase change la lettre suivante.
export const postOn = c => bLevel(c, 'post') >= 4 && !!D.b4?.post;
const PAL = id => D.b4.post.pals.find(p => p.id === id), PW = { b: '#ffb35a' };
export const postNew = c => { const p = c.post4; return !p?.cur ? D.b4.post.pals.some(x => !p?.done?.[x.id]) && p?.sent !== today() : p.sent !== today(); };
export const postCard = c => { if (!postOn(c)) return ''; const p = c.post4 || {}, cur = p.cur && PAL(p.cur), nw = postNew(c), all = D.b4.post.pals.every(x => p.done?.[x.id]); return `<button class="crybar exb ${nw ? 'rdy' : ''}" data-post4 style="--c:#ffb35a">${bare('g_envelope', '#ffb35a', 38)}<span class="grow"><span class="small muted">Correspondance</span><b>${all ? 'Relire tes lettres' : cur ? (nw ? `${esc(cur.name)} t'a répondu` : `Ta lettre voyage vers ${esc(cur.name)}`) : nw ? 'Trois inconnus t\'écrivent' : 'Une autre lettre demain'}</b><span class="small muted">${all ? 'Trois correspondances terminées' : 'Une lettre par jour, et un colis avec chaque réponse'}</span></span><i class="chev">›</i></button>`; };
export function postView(c) {
  const p = c.post4 = c.post4 || { done: {} }, back = () => { shut(); UI.building('post'); };
  if (p.cur && postNew(c)) return letterView(c);
  const cur = p.cur && PAL(p.cur);
  frame(PW, 'Correspondance', `<p>Chaque lettre arrive en khmer. Tu composes ta réponse, et la suite en dépend.</p>${cur ? `<p class="small muted">Ta réponse voyage vers ${esc(cur.name)}. Sa lettre arrivera demain.</p>` : ''}<div class="hagl">${D.b4.post.pals.map(x => { const d = p.done[x.id], on = p.cur === x.id, ok = d || on || (!p.cur && p.sent !== today()); return `<button data-p="${x.id}" ${ok && !on ? '' : 'disabled'}>${portrait(x.info, x.name, { size: 54 })}<span class="grow"><b>${esc(x.name)}</b><small>${esc(x.what)}</small></span><em>${d ? 'Relire' : on ? `Lettre ${p.l + 1} sur 3` : ok ? 'Ouvrir' : 'Plus tard'}</em></button>`; }).join('')}</div>`, back);
  $$('[data-p]').forEach(b => b.onclick = () => { const x = PAL(b.dataset.p); if (p.done[x.id]) return reread(c, x); p.cur = x.id; p.l = 0; p.ch = []; saveLocal(); letterView(c); });
}
const linesOf = (x, l, ch) => { const L = x.letters[l]; return [...(L.in ? [L.in[ch[l - 1] || 0]] : []), ...L.p]; };
const paper = (c, T, sign, tr) => `<div class="exrep lettre"><div class="exlet">${T.map(t => `<p>${kmLine(c, t.km)}<small ${tr ? '' : 'hidden'}>${esc(t.fr)}</small></p>`).join('')}</div><p class="sign">${esc(sign)}</p></div>`;
function reread(c, x) {
  const ch = c.post4.done[x.id]; frame({ b: x.col }, esc(x.name), x.letters.map((_, l) => paper(c, linesOf(x, l, ch), x.name, true) + `<div class="lrep"><span class="small muted">Ta réponse</span>${kmLine(c, x.letters[l].end[ch[l] || 0].km)}</div>`).join(''), () => { shut(); postView(c); });
}
function letterView(c) {
  const p = c.post4, x = PAL(p.cur), l = p.l, L = x.letters[l], T = linesOf(x, l, p.ch), R = [...L.r.map(shuffle), L.end], sel = [null, null, null]; let sent = false;
  frame({ b: x.col }, `Lettre ${l + 1} sur 3`, `<div class="row lhead">${portrait(x.info, x.name, { size: 58 })}<div><b>${esc(x.name)}</b><span class="small muted">${esc(x.what)}</span></div></div>${paper(c, T, x.name)}<div class="center"><button class="btn small ghost" data-play>${bare('speaker', '#ffd24a', 20)} Écouter la lettre</button></div>
    <h3 class="stt">Ta réponse</h3><div class="lmine" data-mine></div><div class="lrs">${R.map((A, i) => `<div class="exq" data-i="${i}"><p class="small muted">${['Réponds à sa première question', 'Puis à la deuxième', 'Termine ta lettre : ce choix change la suite'][i]}</p><div>${A.map((o, j) => `<button data-o="${j}">${kmLine(c, o.km)}</button>`).join('')}</div></div>`).join('')}</div><button class="btn block" data-send disabled>Envoyer la lettre</button>`, () => { shut(); UI.building('post'); });
  $('[data-play]').onclick = () => UI.seq(T.map(t => [t.km, x.v]), k => $$('.exlet p').forEach((e, i) => e.classList.toggle('on', i === k)));
  const mine = () => { $('[data-mine]').innerHTML = sel.map((s, i) => s == null ? '<p class="void"></p>' : `<p class="km">${R[i][s].km}</p>`).join(''); }; mine();
  $$('[data-i] [data-o]').forEach(b => b.onclick = () => { if (sent) return; const i = +b.closest('[data-i]').dataset.i; sel[i] = +b.dataset.o; $$('[data-o]', b.closest('[data-i]')).forEach(z => z.classList.toggle('sel', z === b)); speak(R[i][sel[i]].km, { voice: c.sex === 'f' ? 'f' : 'm' }); mine(); $('[data-send]').disabled = sel.some(s => s == null); });
  window.__azkPost = () => [R[0].findIndex(o => o.ok), R[1].findIndex(o => o.ok)];
  $('[data-send]').onclick = async () => {
    const n = [0, 1].filter(i => R[i][sel[i]].ok).length;
    if (!sent) { sent = true; UI.stopSeq(); $$('.exlet small').forEach(s => { s.hidden = false; }); R.forEach((A, i) => $$(`[data-i="${i}"] [data-o]`).forEach((z, j) => { z.insertAdjacentHTML('beforeend', `<small>${esc(A[j].fr)}</small>`); if (i < 2) { z.classList.toggle('ok', !!A[j].ok); z.classList.toggle('ko', sel[i] === j && !A[j].ok); } })); sfx(n === 2 ? 'mail' : 'ko'); $('[data-send]').textContent = n === 2 ? 'Belle lettre : ouvrir son colis' : 'Ouvrir son colis quand même'; return; }
    const G = [], last = l === 2, key = modeOf(c) && c.craft?.sk >= 120 ? 'cr2' : 'cr1', add = (k, v, t) => { c.bag[k] = (c.bag[k] || 0) + v; G.push(`${v} × ${t}`); }; p.ch[l] = sel[2]; p.sent = today();
    if (l === 0) { add('potion', 1 + n, 'potion de soins'); if (c.craft) add(key, 1 + n, esc(D.crafts.crafts[c.craft.id].mat[key === 'cr2' ? 1 : 0][0].toLowerCase())); }
    if (l === 1) { const cp = 1200 * (1 + n); c.copper += cp; G.push(money(cp)); if (n === 2) { const t = UI.tokens(c, 1); if (t) G.push('1 jeton de bataille'); } }
    if (last) { const g = UI.findGear(c); if (g) { giveItem(c, g); G.push(`<b class="q${item(g).q}">${esc(item(g).name)}</b>`); } const m = UI.mats(c, { scroll: 2 + n * 2 }); G.push(`${m.scroll} × parchemin`); p.done[x.id] = [...p.ch]; delete p.cur; if (D.b4.post.pals.every(y => p.done[y.id])) G.push('Trois correspondances menées au bout : le titre <b>« , Plume du royaume »</b>'); } else p.l++;
    const xp = UI.xp(c, Math.round(levelOf(c.xp).need * .02 * (1 + n))); if (xp) G.push(`${xpf(xp)} XP`); mission(c, 'bast'); saveLocal();
    await endCard({ b: x.col }, { q: n }, { name: last ? 'Dernière lettre' : 'Lettre envoyée', icon: 'g_envelope', leg: 1, sub: `${n} réponse${n > 1 ? 's' : ''} juste${n > 1 ? 's' : ''} sur 2`, line: `${G.join('<br>')}<br><span class="small muted">${last ? `${esc(x.name)} n'oubliera pas tes lettres.` : 'Sa réponse arrivera demain.'}</span>`, btns: [c.faction === 'H' ? 'Retour au relais postal' : 'Retour au bureau de poste'] }); shut(); UI.building('post');
  };
}

/* ============ Bibliothèque niveau 4 : les Livres interdits ============ */
// Une révision (Stèle ou erreurs) ou une grille de mots rapporte une page ; deux pages ouvrent un chapitre.
export const booksOn = c => bLevel(c, 'library') >= 4 && !!D.b4?.books;
const BONUS = [['xp', 'e_star', '+2 % d\'XP, partout'], ['cp', 'coins', '+2 % de pièces, partout'], ['insp', 'e_sparkles', '+3 % d\'Inspiration dans tous les métiers']], PAGES = 2;
const bk = c => c.bk = c.bk || { pages: 2, ch: {}, bonus: [] };
export const booksCard = c => { if (!booksOn(c)) return ''; const b = bk(c), n = Object.values(b.ch).reduce((a, v) => a + v, 0), ok = n < 12 && b.pages >= PAGES; return `<button class="crybar exb ${ok ? 'rdy' : ''}" data-books style="--c:#c97bff">${bare('g_secret_book', '#c97bff', 38)}<span class="grow"><b>Livres interdits</b><span class="small muted">${n >= 12 ? 'Les trois livres sont lus' : `${b.pages} page${b.pages > 1 ? 's' : ''} · ${n} chapitre${n > 1 ? 's' : ''} lu${n > 1 ? 's' : ''} sur 12`}</span></span><i class="chev">›</i></button>`; };
export function booksView(c) {
  const b = bk(c); frame({ b: '#c97bff' }, 'Livres interdits', `<p data-ui>Trois livres enchaînés, rapportés de Scholomance. Leurs pages sont scellées : <b>chaque révision en libère une</b>, et il en faut deux par chapitre.</p><p class="bkpg">${bare('scroll', '#e8d3a0', 26)} <b>${b.pages}</b> page${b.pages > 1 ? 's' : ''} libérée${b.pages > 1 ? 's' : ''}</p>
    <div class="bks">${D.b4.books.map(x => { const n = b.ch[x.id] || 0; return `<button data-bk="${x.id}" style="--c:${x.col}">${bare(x.icon, x.col, 52)}<span class="grow"><b>${esc(x.name)}</b><span class="km">${x.km}</span><small>${esc(x.what)}</small><span class="tdots">${x.ch.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></span></button>`; }).join('')}</div>${b.bonus.length ? `<p class="small muted center">Tes savoirs : ${b.bonus.map(k => BONUS.find(z => z[0] === k)[2]).join(' · ')}</p>` : ''}`, () => { shut(); UI.building('library'); });
  $$('[data-bk]').forEach(z => z.onclick = () => bookView(c, D.b4.books.find(x => x.id === z.dataset.bk)));
}
function bookView(c, x) {
  const b = bk(c), n = b.ch[x.id] || 0;
  frame({ b: x.col }, esc(x.name), `<div class="center bkcov">${bare(x.icon, x.col, 96)}<p class="km">${x.km}</p></div><div class="hagl">${x.ch.map((h, i) => { const st = i < n ? 'Relire' : i === n ? (b.pages >= PAGES ? 'Ouvrir · 2 pages' : `Il manque ${PAGES - b.pages} page${PAGES - b.pages > 1 ? 's' : ''}`) : 'Scellé'; return `<button data-h="${i}" ${i < n || (i === n && b.pages >= PAGES) ? '' : 'disabled'}><span class="grow"><small>Chapitre ${i + 1}</small><b>${i <= n ? esc(h.t) : '…'}</b></span><em>${st}</em></button>`; }).join('')}</div>${n < 4 && b.pages < PAGES ? '<p class="small muted center">Fais une révision à la Stèle, ou la grille de mots du jour, pour libérer une page.</p>' : ''}`, () => { shut(); booksView(c); });
  $$('[data-h]').forEach(z => z.onclick = () => chapter(c, x, +z.dataset.h));
}
function chapter(c, x, i) {
  const b = bk(c), old = i < (b.ch[x.id] || 0), H = x.ch[i], hk = kmFirst(c), Q = H.q.map(q => ({ q, o: shuffle(q.o.map((o, j) => ({ ...o, ok: !j }))), pick: null })); let done = old;
  frame({ b: x.col }, esc(H.t), `<div class="exrep lettre book"><div class="exlet">${H.p.map((t, k) => `<p data-l="${k}">${kmLine(c, t.km)}<small ${old ? '' : 'hidden'}>${esc(t.fr)}</small></p>`).join('')}</div></div><div class="center"><button class="btn small ghost" data-play>${bare('speaker', '#ffd24a', 20)} Écouter le chapitre</button></div>${old ? '' : `<div class="exqs">${Q.map((q, k) => `<div class="exq" data-q="${k}"><p>${hk ? `<span class="km">${esc(q.q.k)}</span>` : esc(q.q.fr)}</p><div>${q.o.map((o, j) => `<button data-a="${j}">${hk ? `<span class="km">${esc(o.k)}</span>` : esc(o.fr)}</button>`).join('')}</div></div>`).join('')}</div>`}<button class="btn block" data-ok ${old ? '' : 'disabled'}>${old ? 'Fermer le livre' : 'Tourner la page'}</button>`, () => { shut(); bookView(c, x); });
  $('[data-play]').onclick = () => UI.seq(H.p.map(t => [t.km, x.v]), k => $$('.exlet p').forEach((e, j) => e.classList.toggle('on', j === k))); $$('[data-l]').forEach(e => e.onclick = () => speak(H.p[+e.dataset.l].km, { voice: x.v }));
  $$('.exq [data-a]').forEach(z => z.onclick = () => { if (done) return; const k = +z.closest('[data-q]').dataset.q; Q[k].pick = +z.dataset.a; $$('[data-a]', z.closest('[data-q]')).forEach(y => y.classList.toggle('sel', y === z)); sfx('tap'); $('[data-ok]').disabled = Q.some(q => q.pick == null); });
  window.__azkRep = () => Q.map(q => q.o.findIndex(o => o.ok));
  $('[data-ok]').onclick = async () => {
    if (old) { shut(); return bookView(c, x); }
    if (!done) { done = true; UI.stopSeq(); $$('.exlet small').forEach(s => { s.hidden = false; }); Q.forEach((q, k) => $$(`[data-q="${k}"] [data-a]`).forEach((z, j) => { z.classList.toggle('ok', q.o[j].ok); z.classList.toggle('ko', q.pick === j && !q.o[j].ok); })); sfx(Q.every(q => q.o[q.pick].ok) ? 'win' : 'ok'); $('[data-ok]').textContent = 'Refermer le chapitre'; return; }
    const n = Q.filter(q => q.o[q.pick].ok).length, G = []; b.pages -= PAGES; b.ch[x.id] = i + 1; const m = UI.mats(c, { scroll: 1 + n }); G.push(`${m.scroll} × parchemin`); const xp = UI.xp(c, Math.round(levelOf(c.xp).need * .025 * (1 + n))); if (xp) G.push(`${xpf(xp)} XP`); mission(c, 'bast'); saveLocal();
    await endCard({ b: x.col }, { q: n }, { name: esc(H.t), icon: x.icon, leg: 1, sub: `Chapitre ${i + 1} sur 4`, line: G.join('<br>') + (i < 3 ? '<br><span class="small muted">La page suivante est scellée.</span>' : ''), btns: ['Continuer'] });
    if (i === 3) { const k = await modal(`<h2>${esc(x.name)}</h2><p>Tu as lu ce livre jusqu'au bout. Il te laisse un savoir, pour toujours :</p>`, BONUS.map(z => ({ html: `${bare(z[1], '#c97bff', 20)} ${z[2]}`, c: 'ghost' }))); b.bonus.push(BONUS[k]?.[0] || 'xp'); saveLocal(); sfx('epic'); }
    shut(); bookView(c, x);
  };
}

/* ============ Hôtel de garnison niveau 4 : la Table de guerre ============ */
export const warOn = c => bLevel(c, 'hall') >= 4 && !!D.b4?.war;
export const weekN = () => { const d = new Date(); return Math.floor((Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3) / 7); };   // change le lundi
const CAMP = id => D.b4.war.camp.find(x => x.id === id);
// Lundi : une campagne gagnée ou une solde atteinte mais jamais réclamées sont versées d'office, et annoncées dans le courrier (c.late)
const war = c => { if (c.war && c.war.w !== weekN()) { const w = c.war; delete c.war; warLate(c, w); } return c.war; };
const warStep = (w, x) => Math.min(2, Math.floor(Math.min(1, w.n / x.n) * 3 + 1e-9)), warSolde = (c, k) => k * (600 + levelOf(c.xp).level * 25);
function warLate(c, w) {
  const x = CAMP(w.id); if (!x || w.done) return; const won = w.n >= x.n, k = Math.max(0, warStep(w, x) - (w.step || 0)), L = [];
  if (k) { const cp = warSolde(c, k); c.copper += cp; L.push(money(cp)); }
  if (won) L.push(...warPay(c, x)); if (!L.length) return;
  const late = c.late = c.late || { n: 0, copper: 0, mats: {} }; late.war = { name: x.name, won: won ? 1 : 0, L }; saveLocal();
}
export const warSettle = c => { if (warOn(c)) war(c); };
// g : les mêmes gains, pour l'ouverture animée (js/loot.js)
function warPay(c, x, G = []) {
  const g = x.gift, L = []; if (g.tok) { const t = UI.tokens(c, g.tok); if (t) G.push(LG.tok(c, t)); if (t < g.tok && c.pvp.tokens >= D.pvp.tokenCap) G.push(LG.over((g.tok - t) * TOKEN_CP)); L.push(`${g.tok} jeton${g.tok > 1 ? 's' : ''} de bataille`); } if (g.ins) { c.insignia += g.ins; G.push(LG.ins(c, g.ins)); L.push(`${g.ins} insignes de vaillance`); } if (g.copper) { c.copper += g.copper; G.push(LG.cp(c, g.copper)); L.push(money(g.copper)); }
  const m = UI.mats(c, Object.fromEntries(['wood', 'stone', 'iron', 'scroll'].filter(k => g[k]).map(k => [k, g[k]]))); G.push(...LG.mats(c, m)); Object.entries(m).forEach(([k, v]) => L.push(`${v} × ${D.bastion.materials[k].name.toLowerCase()}`));
  if (g.gear) { const k = UI.findGear(c); if (k) { giveItem(c, k); const on = c.eq[item(k).slot] === k; G.push(LG.txt('gear', 's_chest', ['', '', '#4fd06a', '#4aa0ff', '#c77dff', '#ff9a3a'][item(k).q] || '#ffd24a', `<b class="q${item(k).q}">${esc(item(k).name)}</b>`, on ? 'Porté tout de suite' : 'Rangé dans ton sac')); L.push(`<b class="q${item(k).q}">${esc(item(k).name)}</b>${on ? ', porté tout de suite' : ', rangé dans ton sac'}`); } else { c.copper += 5000; G.push(LG.cp(c, 5000)); L.push(money(5000)); } }
  c.warn = (c.warn || 0) + 1; const xp = UI.xp(c, Math.round(levelOf(c.xp).need * .12)); if (xp) { G.push(LG.xp(xp)); L.push(`${xpf(xp)} XP`); } return L;
}
const giftTxt = g => [g.tok && `${g.tok} jeton${g.tok > 1 ? 's' : ''}`, g.ins && `${g.ins} insignes`, g.gear && 'une pièce d\'équipement', ...['wood', 'stone', 'iron', 'scroll'].map(k => g[k] && `${g[k]} × ${D.bastion.materials[k].name.toLowerCase()}`), g.copper && money(g.copper)].filter(Boolean).join(', ');
export const warReady = c => { if (!warOn(c)) return ''; const w = war(c); return !w ? 'Choisir la campagne' : !w.done && w.n >= CAMP(w.id).n ? 'Campagne gagnée' : ''; };
export const warCard = c => { if (!warOn(c)) return ''; const w = war(c), x = w && CAMP(w.id); return `<button class="crybar exb ${warReady(c) ? 'rdy' : ''}" data-war style="--c:${x?.col || '#ffd24a'}">${bare(x?.icon || 'g_battle_axe', x?.col || '#ffd24a', 38)}<span class="grow"><span class="small muted">Table de guerre</span><b>${x ? esc(x.name) : 'Choisis la campagne de la semaine'}</b>${x ? `<span class="bar warb"><i style="width:${Math.min(100, w.n / x.n * 100)}%"></i></span>` : ''}<span class="small muted">${!x ? 'Trois plans, trois récompenses' : w.done ? 'Gagnée : nouvelle campagne lundi' : w.n >= x.n ? 'Objectif atteint : viens chercher ta récompense' : `${esc(x.txt)} · ${w.n}/${x.n}`}</span></span><i class="chev">›</i></button>`; };
export function warView(c) {
  const w = war(c), back = () => { shut(); UI.building('hall'); }, W = D.b4.war;
  if (!w) {
    const L = W.camp.filter(x => x.id !== 'bg' || UI.bgOpen(c)), k = weekN(), T = [0, 1, 2].map(i => L[(k * 3 + i) % L.length]);
    frame({ b: '#ffd24a' }, 'Table de guerre', `<p>Trois plans sur la table, un seul pour la semaine. Lis les messages du front, puis choisis. Tu connais déjà la récompense.</p><div class="warl">${T.map(x => `<article style="--c:${x.col}"><div class="row">${bare(x.icon, x.col, 40)}<b class="grow">${esc(x.name)}</b><button class="hagear" data-s="${x.id}" aria-label="Écouter">${bare('speaker', '#ffd24a', 22)}</button></div><p class="hagsay">${kmLine(c, x.km)}<button class="dishow" data-t="${x.id}">Traduction</button></p><p class="small">${esc(x.txt)}</p><p class="small wgift">${bare('chest', '#ffd24a', 20)} ${giftTxt(x.gift)}</p><button class="btn block small" data-c="${x.id}">Choisir ce plan</button></article>`).join('')}</div>`, back);
    $$('[data-s]').forEach(b => b.onclick = () => speak(CAMP(b.dataset.s).km, { voice: 'm' })); $$('[data-t]').forEach(b => b.onclick = () => { b.outerHTML = `<small>${esc(CAMP(b.dataset.t).fr)}</small>`; });
    $$('[data-c]').forEach(b => b.onclick = () => { c.war = { w: weekN(), id: b.dataset.c, n: 0, step: 0 }; saveLocal(); sfx('horn'); warView(c); }); return;
  }
  const x = CAMP(w.id), won = w.n >= x.n, p = Math.min(1, w.n / x.n), st = warStep(w, x);
  frame({ b: x.col }, 'Table de guerre', `<div class="warmap" style="--p:${p}"><svg viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M20 96C70 20 110 110 150 60S230 100 280 24" pathLength="100"/><path class="w" d="M20 96C70 20 110 110 150 60S230 100 280 24" pathLength="100" style="stroke-dasharray:${p * 100} 100"/></svg>${[[7, 80], [35, 62], [64, 66], [93, 20]].map(([a, b], i) => `<span style="left:${a}%;top:${b}%" class="${p >= i / 3 - 1e-9 ? 'on' : ''}">${bare(['bastion', 'g_camping_tent', 'g_camping_tent', x.icon][i], p >= i / 3 - 1e-9 ? '#ffd24a' : '#8d8371', i % 3 ? 26 : 34)}</span>`).join('')}</div>
    <h2 class="center">${esc(x.name)}</h2><p class="hagsay">${kmLine(c, won ? W.win.km : x.km)}<small>${esc(won ? W.win.fr : x.fr)}</small></p><p class="center warn"><b>${Math.min(w.n, x.n)}</b> / ${x.n}<br><span class="small muted">${esc(x.txt)}</span></p><p class="small wgift center">${bare('chest', '#ffd24a', 20)} ${giftTxt(x.gift)}</p>${w.done ? '<p class="center">Campagne gagnée. La table se remplit à nouveau lundi.</p>' : won ? '<button class="btn block" data-win>Recevoir la récompense</button>' : st > w.step ? `<button class="btn block" data-step>Étape atteinte : prendre la solde</button>` : '<p class="small muted center">Une solde t\'attend à chaque étape de la carte.</p>'}`, back);
  speak((won ? W.win : x).km, { voice: 'm' });
  $('[data-step]')?.addEventListener('click', () => { const cp = warSolde(c, st - w.step); w.step = st; c.copper += cp; saveLocal(); sfx('coin'); toast(`La solde : ${money(cp)}`); warView(c); });
  $('[data-win]')?.addEventListener('click', async () => {
    w.done = 1; const G = []; warPay(c, x, G); saveLocal();
    await openReward({ done: c.faction === 'H' ? 'Retour à la hutte' : 'Retour à la garnison', steps: [{ art: 'chest', pal: 'war', emblem: x.icon, title: 'Campagne gagnée', sub: esc(x.name), col: x.col, km: { ...W.win, v: 'm' }, gains: G }] }); back();
  });
}

/* ============ Salle des trophées niveau 4 : la Revanche ============ */
// Chaque semaine, un boss déjà vaincu revient avec le pouvoir d'un autre et une contrainte de plus. Le combat est lancé par main.js.
export const revOn = c => bLevel(c, 'trophies') >= 4 && !!D.b4?.rev;
// [donjon, boss, « le pouvoir … », description sans le nom de son premier porteur]
const POW = [['stockade', 'kam', 'de Kam Furie-du-fond'], ['lbrs', 'smolderweb', 'de la Matriarche Couveuse'], ['smgy', 'azshir', 'd\'Azshir le Sans-sommeil'], ['bfd', 'ghamoo', 'de Ghamoo-ra', 'Toutes les 4 questions, une carapace le protège : une bonne réponse ne le blesse pas, une erreur te coûte quand même.'], ['ulda', 'ironaya', 'd\'Ironaya', 'Tant qu\'il a plus des deux tiers de sa vie, seules les réponses données avant la fin du chrono l\'entament. Trop lent, ta réponse juste rebondit.'], ['rfd', 'glutton', 'du Glouton'], ['smcath', 'doan', 'de l\'Arcaniste Doan', 'À mi-vie, il s\'enferme dans une bulle : il faut 2 bonnes réponses d\'affilée pour la crever, et elles ne le blessent pas. Une erreur répare la bulle.'], ['smcath', 'herod', 'd\'Herod', 'Une question sur deux, il tourbillonne : les réponses tournent d\'une place toutes les 2 secondes, toujours dans le même sens.'], ['st2', 'hazzas', 'd\'Hazzas et Morphaz'], ['st2', 'eranikus', 'de l\'Ombre d\'Eranikus'], ['brd2', 'angerforge', 'du Général Forgehargne', 'Aux deux tiers puis au tiers de sa vie, il appelle 2 soldats. Tant qu\'ils sont là, chacun te coûte 3 PV par question et le protège : une bonne réponse en abat un.'], ['smcath', 'loksey', 'du Maître-chien Loksey'], ['dme', 'pusillin', 'de Pusillin', 'Il ajoute 2 fausses réponses, volées à d\'autres questions, à chaque question à choix.'], ['smgy', 'ironspine', 'd\'Échine-de-fer'], ['gnomer', 'electro', 'de l\'Électrocuteur 6000'], ['sfk', 'fenrus', 'de Fenrus le Dévoreur']];
export const powOf = r => POW.find(p => p[0] === r.pow[0] && p[1] === r.pow[1]) || r.pow;
export const TWIST = { ears: ['Tout à l\'oreille', 'Seulement des questions d\'écoute.', 'e_mic'], half: ['Blessure ancienne', 'Tu commences avec 60 % de tes points de vie.', 'heart'], giant: ['Colosse', 'Il lui faut quatre coups de plus.', 'boss'], fury: ['Rancune', 'Ses coups font 25 % de dégâts en plus.', 'e_boom'], dry: ['À sec', 'Aucune potion pendant ce combat.', 'potion'], quick: ['Vite !', 'Quinze secondes par question, trente pour écrire.', 'e_boom'] };
export function revOf(c) {
  const w = weekN(); if (c.rev?.w === w) return c.rev; const S = Object.keys(c.kills || {}).filter(k => !k.endsWith('.elite')).map(k => k.split('.')).filter(([d, b]) => D.dungeons[d]?.bosses.some(x => x.id === b) && UI.unitOf(c, d)); if (!S.length) return null;
  const rnd = (n => () => (n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 | 0, (n >>> 0) / 4294967296))(w * 7919 + [...String(c.id)].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7)); for (let i = 0; i < 5; i++) rnd();
  const hi = S.filter(([d]) => UI.unitOf(c, d).levels[1] > 36), P0 = hi.length > 5 ? hi : S, gold = c.gold || {}, fresh = P0.filter(([d, b]) => !gold[`${d}.${b}`]), L = fresh.length ? fresh : P0, [did, bid] = L[Math.floor(rnd() * L.length)], P = POW.filter(([d, b]) => !(d === did && b === bid)), pow = P[Math.floor(rnd() * P.length)], K = Object.keys(TWIST).filter(k => k !== 'quick'), tw = K[Math.floor(rnd() * K.length)];
  c.rev = { w, did, bid, pow, tw, n: 0 }; saveLocal(); return c.rev;
}
export const revCard = c => { if (!revOn(c)) return ''; const r = revOf(c); if (!r) return ''; const b = D.dungeons[r.did].bosses.find(x => x.id === r.bid); return `<button class="crybar exb ${r.done ? '' : 'rdy'}" data-rev style="--c:#ffcf5a">${bare(UI.bossIcon(r.did, b), '#ffcf5a', 40)}<span class="grow"><span class="small muted">La Revanche</span><b>${esc(b.name)}</b><span class="small muted">${r.done ? 'Battu : trophée en or gagné, un autre reviendra lundi' : 'Il est revenu, avec deux règles surprises'}</span></span><i class="chev">›</i></button>`; };
