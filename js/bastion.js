// Activités des bâtiments : mots mêlés de la Bibliothèque, cris de ralliement de la Caserne, page et Marchandage de l'Atelier.
// Données : data/wow/bastion4.json (D.b4). Les écrans de jeu utilisent le cadre plein écran des métiers (frame, dans craft.js).
import { $, $$, esc, shuffle, toast, modal, sfx, speak, translit, hasAudio, voiceEnd } from './core.js';
import { D, saveLocal, levelOf, giveItem, item, modeOf, craftTier, craftCap, bLevel, money, dailyOf, mission } from './game.js';
import { icon } from './icons.js';
import { portrait } from './portraits.js';
import { frame, shut, endCard, msg, shake, orders, recOf, canMake } from './craft.js';
import { memWeak, memAnswer } from './mem.js';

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
export function wordGrid(cands, n = NW) {
  const ok = cands.map(w => ({ ...w, cl: clusters(w.km) })).filter(w => w.cl && w.cl.length >= 2 && w.cl.length <= 5), noise = [...new Set(ok.flatMap(w => w.cl))];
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
  const g = wordGrid(words); if (!g) return false;
  const W = g.words.map((w, i) => ({ ...w, ear: i % 3 === 2 && hasAudio(w.km), help: 0, got: 0 })), m = { b: '#e8c36a' }; let err = 0, a = null, busy = false, left = W.length;
  frame(m, 'Mots du jour', `<p class="crask"><span data-ui>Retrouve les six mots cachés. Touche la <b>première</b> puis la <b>dernière</b> case, ou glisse.</span></p><div class="mmg" style="--n:${GW}">${g.G.map((x, i) => `<button class="km" data-c="${i}">${x}</button>`).join('')}</div><p class="crmsg"></p><div class="mml"></div>`, () => { shut(); UI.building('library'); });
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
export function cryView(c) {
  const m = { b: '#ff9a4a' }, won = c.pvp?.won || 0;
  frame(m, 'Cri de ralliement', `<p class="small muted">Tu le lances au début de la bataille, et ton escouade le reprend. Son effet dure toute la bataille. Touche un cri pour l'écouter et le choisir.</p><div class="crylist">${CRIES().map(x => { const ok = cryOpen(c, x), on = cryOf(c).id === x.id; return `<button class="${on ? 'on' : ''}" ${ok ? `data-y="${x.id}"` : 'disabled'}>${bare(ok ? x.icon : 'lock', ok ? '#ffb35a' : '#8d8371', 30)}<span class="grow">${ok ? `${kmLine(c, x.km)}<span class="small">${esc(x.fr)}</span><span class="small cryfx">${esc(x.eff)}</span>` : `<b>Cri inconnu</b><span class="small muted">${x.win} victoires en champ de bataille (tu en as ${won})</span>`}</span>${on ? '<em>✓</em>' : ''}</button>`; }).join('')}</div>`, () => { shut(); UI.building('barracks'); });
  $$('[data-y]').forEach(b => b.onclick = () => { const x = CRIES().find(y => y.id === b.dataset.y); c.cry = x.id; saveLocal(); speak(x.km, { voice: c.sex === 'f' ? 'f' : 'm' }); $$('.crylist button').forEach(z => { z.classList.toggle('on', z === b); $('em', z)?.remove(); }); b.insertAdjacentHTML('beforeend', '<em>✓</em>'); });
}
// Le cri lui-même, avant une scène : le héros, puis toute l'escouade
export async function shoutCry(c, names) {
  const x = cryOf(c); if (!x) return; const d = document.createElement('div'); d.className = 'cryshout';
  d.innerHTML = `<div><span class="small">${esc(c.name)}</span><b class="km">${x.km}</b>${c.opts?.translit && !hard(c) ? `<span class="tr">${esc(translit(x.km))}</span>` : ''}<span class="small cryall">${names.map(esc).join(' et ')} ${names.length > 1 ? 'reprennent' : 'reprend'} ton cri · ${esc(x.eff)}</span></div>`;
  document.body.append(d); sfx('horn'); let end; const over = new Promise(r => { end = r; }); d.onclick = () => end();
  (async () => { speak(x.km, { voice: c.sex === 'f' ? 'f' : 'm' }); await voiceEnd(900); if (!d.isConnected) return; d.classList.add('all'); sfx('cheer'); speak(x.km, { voice: c.sex === 'f' ? 'm' : 'f' }); await voiceEnd(900); end(); })();
  await Promise.race([over, wait(5200)]); d.remove();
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
    const xp = UI.xp(c, Math.round(lv.need * .03 * (1 + n) / 2)); if (xp) ic(0, `${xp} XP`); mission(c, 'review'); c.exp = null; c.expok = (c.expok || 0) + (n === 3); saveLocal();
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
  frame({ b: '#ff9d5a' }, 'Les Dés menteurs', `<div class="hagtop">${portrait(inf, who, { size: 58 })}<div class="hagbub"></div></div><div class="disc"></div><div class="didice" data-his></div><p class="crmsg"></p><div class="didice" data-my></div><div class="dictl"></div>`, () => { alive = false; shut(); diceView(c); });
  const bub = (km, fr = '', hide) => { $('.hagbub').innerHTML = `<p class="hagsay">${hide ? '<button class="dishow">Voir le texte</button>' : kmLine(c, km)}${fr ? `<small>${esc(fr)}</small>` : ''}</p><button class="hagear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 24)}</button>`; $('.hagear').onclick = () => speak(km, { voice }); if (hide) $('.dishow').onclick = () => { $('.hagsay').innerHTML = kmLine(c, km); }; };
  const talk = async (km, fr, hide) => { bub(km, fr, hide); speak(km, { voice }); await voiceEnd(500); };
  const score = () => { $('.disc').innerHTML = `<span>Toi ${[1, 2, 3].map(i => `<i class="${i <= me ? 'on' : ''}"></i>`).join('')}</span><span>${esc(who.split(' ').at(-1))} ${[1, 2, 3].map(i => `<i class="${i <= him ? 'on' : ''}"></i>`).join('')}</span>`; };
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
  mission(c, 'review'); saveLocal(); speak((win ? X.say.lost : X.say.won).km, { voice });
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
  frame({ b: '#8fd06a' }, 'La Course', `<div class="center">${bare('g_mountain_road', '#8fd06a', 84)}</div><p>Ton guide crie la route en khmer. Plus tu réponds vite, plus ta monture fonce. Une erreur, et elle trébuche : trois secondes de perdues.</p><p class="small muted">Les quatre ordres de base, à écouter avant de partir :</p>
    <div class="rcmd">${X.go.map((g, i) => `<button data-c="${i}">${bare(RIC[g.a][0], '#ffe9b0', 28)}<span class="km">${g.km}</span><small>${esc(g.fr)}</small></button>`).join('')}</div>
    <p class="center">${MED.map(m => `<span class="rmed" style="--c:${m[1]}">${bare('e_medal', m[1], 20)} ${m[2] < 900 ? `moins de ${m[2]} s` : 'à l\'arrivée'}</span>`).join('')}</p><p class="small muted center">${S.best ? `Ton record : ${sec(S.best)} · ` : ''}${S.gold} médaille${S.gold > 1 ? 's' : ''} d'or${S.gold < 5 ? ' sur 5 pour gagner une monture' : ''}</p><button class="btn block" data-go>${S.d === today() ? 'Courir pour le record' : 'Partir : matériaux à gagner aujourd\'hui'}</button>`, back);
  $$('[data-c]').forEach(b => b.onclick = () => speak(X.go[+b.dataset.c].km, { voice: 'm' })); $('[data-go]').onclick = () => raceRun(c);
}
const RIC = { l: ['g_turn_l', 'Gauche'], s: ['g_turn_s', 'Tout droit'], r: ['g_turn_r', 'Droite'], j: ['g_jump_across', 'Sauter'] };
const steps = X => { // d'abord des ordres simples, puis des lieux, des refus, et deux ordres d'un coup
  const L = [], land = Object.keys(X.land), sg = (to, no) => { const o = shuffle(land.filter(k => k !== to && k !== no)).slice(0, no ? 1 : 2); return shuffle([to, ...(no ? [no] : []), ...o]); };
  const push = s => L.push(s), T = shuffle(X.to), M = shuffle(X.mid), O = shuffle(X.not), W = shuffle(X.two), B = shuffle([...X.go, pick(X.go)]);
  B.slice(0, 3).forEach(g => push({ ...g, k: 'go' })); T.slice(0, 2).forEach(g => push({ ...g, k: 'to', sg: sg(g.to) })); M.slice(0, 2).forEach(g => push({ ...g, k: 'go' })); push({ ...O[0], k: 'to', sg: sg(O[0].to, O[0].no) }); push({ ...T[2], k: 'to', sg: sg(T[2].to) }); push({ ...W[0], k: 'two' }); push({ ...M[2], k: 'go' }); push({ ...O[1], k: 'to', sg: sg(O[1].to, O[1].no) }); push({ ...W[1], k: 'two' }); push({ ...O[2], k: 'to', sg: sg(O[2].to, O[2].no) }); return L.slice(0, NR);
};
async function raceRun(c) {
  const X = D.b4.race, S = c.race4, L = steps(X), v = Math.random() < .5 ? 'm' : 'f', mt = D.bastion.mounts.find(m => m.id === c.mount), ic = mt ? (mt.icon[c.faction] || mt.icon.A) : c.faction === 'H' ? 'wolf' : 'stable'; let alive = true, t0 = 0, pen = 0, err = 0, i = 0, speed = 1, raf = 0, resolve = null, off = 0, last = 0; const miss = [];
  frame({ b: '#8fd06a' }, 'La Course', `<div class="rcbar"><b class="rct">0,0 s</b><span class="rcp"><i></i>${bare(ic, '#ffe9b0', 24)}</span><b class="rcn">1/${L.length}</b></div><div class="rcw"><div class="rcsky"></div><div class="rcroad"><i></i></div><div class="rcside"></div><div class="rcsg"></div><div class="rcm">${bare(ic, '#fff3d6', 96)}</div><div class="rcord"></div></div><div class="rcb">${['l', 's', 'r', 'j'].map(a => `<button data-m="${a}" aria-label="${RIC[a][1]}">${bare(RIC[a][0], '#fff3d6', 34)}<small>${RIC[a][1]}</small></button>`).join('')}</div>`, () => { alive = false; cancelAnimationFrame(raf); resolve?.(null); shut(); raceView(c); });
  const T = () => (performance.now() - t0) / 1000 + pen, side = $('.rcside'); side.innerHTML = Array.from({ length: 8 }, (_, k) => `<span data-k="${k}">${bare(k % 3 ? 'g_forest' : 'g_mountains', k % 3 ? '#3f7a44' : '#5b6b7a', 60)}</span>`).join(''); const trees = $$('span', side), roadH = $('.rcroad').clientHeight * .9;
  const loop = n => { if (!alive) return; const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; off += dt * speed; $('.rcroad i').style.backgroundPositionY = `${off * 260 % 200}px`; trees.forEach((e, k) => { const p = (off * .55 + k / 8) % 1, z = p * p; e.style.transform = `translate(${(k % 2 ? 1 : -1) * (46 + z * 330)}px,${z * roadH - 30}px) scale(${.18 + z * 1.7})`; e.style.opacity = Math.min(1, p * 4); }); if (t0) $('.rct').textContent = sec(T()); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop); const ord = $('.rcord'), prog = () => { $('.rcp').style.setProperty('--p', i / L.length); $('.rcn').textContent = `${Math.min(i + 1, L.length)}/${L.length}`; };
  const go = a => { const r = resolve; resolve = null; r?.(a); }; $$('[data-m]').forEach(b => b.onpointerdown = e => { e.preventDefault(); go(b.dataset.m); }); $$('[data-m]').forEach(b => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(b.dataset.m); } });
  for (const n of ['បី', 'ពីរ', 'មួយ', 'ទៅ!']) { ord.innerHTML = `<b class="km rcbig">${n}</b>`; if (n === 'ទៅ!') sfx('horn'); else { sfx('tap'); speak(n); } await wait(n === 'ទៅ!' ? 500 : 750); if (!alive) return; } t0 = performance.now(); speed = 1.6;
  const press = () => new Promise(r => { resolve = r; });
  for (; i < L.length; i++) {
    const s = L[i]; prog(); ord.innerHTML = `<button class="rcear" aria-label="Réécouter">${bare('speaker', '#ffd24a', 30)}</button>`; let ears = 0; $('.rcear').onclick = e => { speak(s.km, { voice: v }); if (++ears === 2) e.currentTarget.insertAdjacentHTML('afterend', `<div class="rcfix"><span class="km">${s.km}</span></div>`); }; $('.rcsg').innerHTML = s.sg ? s.sg.map((k, j) => `<span data-j="${j}">${bare(X.land[k].icon, '#ffe9b0', 34)}</span>`).join('') : ''; $('[data-m="j"]').hidden = !!s.sg; speak(s.km, { voice: v });
    const want = s.sg ? 'lsr'[s.sg.indexOf(s.to)] : s.a; window.__azkRace = () => want; let good = true;
    for (const w of want) { const a = await press(); if (!alive) return; const bt = $(`[data-m="${a}"]`); if (a !== w) { good = false; pen += 3; err++; speed = .5; bt.classList.add('ko'); $(`[data-m="${w}"]`).classList.add('ok'); sfx('ko'); shake('.rcm'); ord.innerHTML = `<div class="rcfix"><span class="km">${s.km}</span><small>${esc(s.fr)}</small><b>+3 s</b></div>`; miss.push(s); const q = performance.now(); await wait(1500); t0 += performance.now() - q; if (!alive) return; $$('[data-m]').forEach(z => z.classList.remove('ok', 'ko')); break; } bt.classList.remove('hit'); void bt.offsetWidth; bt.classList.add('hit'); $('.rcm').dataset.go = a; sfx(a === 'j' ? 'whoosh' : 'tap'); }
    if (good) speed = Math.min(3, speed + .25); else speed = 1.2; await wait(good ? 180 : 60); $('.rcm').dataset.go = '';
  }
  window.__azkRace = null; const t = Math.round(T() * 10) / 10, m = medal(t), rec = !S.best || t < S.best, day = S.d !== today(); alive = false; cancelAnimationFrame(raf); S.n++; if (rec) S.best = t; if (!m) S.gold++; const G = []; sfx('cheer');
  if (day) { S.d = today(); const g = UI.mats(c, [{ wood: 5, stone: 3, iron: 3 }, { wood: 4, stone: 2, iron: 2 }, { wood: 3, stone: 1, iron: 1 }][m]); G.push(Object.entries(g).map(([k, x]) => `${x} × ${D.bastion.materials[k].name.toLowerCase()}`).join(', ')); } const cp = [300, 200, 100][m]; c.copper += cp; G.push(money(cp));
  const won = S.gold === 5 && !m; if (won) { const r = D.bastion.mounts.find(x => x.id === 'racer'); G.push(`<b>Nouvelle monture : ${esc(r.name[c.faction])}</b>, +${r.xp} % d'XP sur les quêtes`); } mission(c, 'review'); saveLocal();
  const F = miss.filter((x, k, a) => a.indexOf(x) === k).slice(0, 3);
  await endCard({ b: '#8fd06a' }, { q: 2 - m }, { name: sec(t), icon: 'e_medal', col: MED[m][1], leg: 1, sub: `Médaille ${m === 0 ? 'd\'or' : m === 1 ? 'd\'argent' : 'de bronze'}${rec ? ' · nouveau record !' : ''}`, line: `${G.join('<br>')}${m === 0 && S.gold < 5 ? `<br>${S.gold} médaille${S.gold > 1 ? 's' : ''} d'or sur 5` : ''}${F.length ? `<br><span class="small muted">À retenir :</span>${F.map(x => `<br><span class="km">${x.km}</span> <span class="small muted">${esc(x.fr)}</span>`).join('')}` : ''}`, btns: ['Retour à l\'Écurie', 'Recommencer'] }) ? raceRun(c) : (shut(), UI.building('stable'));
}
