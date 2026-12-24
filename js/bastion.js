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
