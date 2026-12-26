// L'ouverture d'une récompense du jour ou de la semaine : l'objet tombe, on le touche, il éclate,
// et chaque gain vient se ranger dans la liste, qui reste à l'écran jusqu'au bout.
// openReward({ steps: [{ art, title, sub, km, pal, emblem, gains }], foot, done, quick })
// gain : { k, ico, col, n, fmt, label, sub, now, part } ; même k dans deux étapes : les montants s'ajoutent.
import { D, me, levelOf, restMax, money as money0 } from './game.js';
import { $, esc, moul, sfx, speak, hasAudio } from './core.js';
import { icon } from './icons.js';

const bare = (n, col, size = 24) => icon(n, { frame: false, size, color: col });
export const coin = v => money0(Math.round(v)).replace(/ <span class="copper-c">0 pc<\/span>/, '').replace(/ <span class="silver-c">0 pa<\/span>$/, '');
const num = n => Math.round(n).toLocaleString('fr-FR');
const still = () => me()?.opts?.fx === false || matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Les gains les plus courants, avec ce que le héros possède maintenant ---------- */
const purse = v => coin(v >= 10000 ? v - v % 100 : v).replace(/> </g, '>&nbsp;<');   // au-delà d'une pièce d'or, le cuivre ne compte plus
const own = (t, v) => `<small>${t}</small>${v}`;
const pips = c => `<span class="tpips">${Array.from({ length: D.pvp.tokenCap }, (_, i) => `<i class="${i < c.pvp.tokens ? 'on' : ''}"></i>`).join('')}</span>`;
export const G = {
  cp: (c, n, now = true) => ({ k: 'cp', ico: 'coins', col: '#ffd24a', n, fmt: coin, label: 'Pièces', now: now ? own('Tu as', purse(c.copper)) : null }),
  rest: (c, n, now = true) => ({ k: 'rest', ico: 'inn', col: '#7ab8ff', n, label: 'XP de repos', sub: 'Elle double l\'XP que tu gagnes', sfx: 'heal', now: now ? `<span class="rwbar"><i style="width:${Math.min(100, (c.rested || 0) / (levelOf(c.xp).need * restMax(c)) * 100)}%"></i></span><small>${Math.round((c.rested || 0) / (levelOf(c.xp).need * restMax(c)) * 100)} % de la réserve</small>` : null }),
  full: () => ({ k: 'full', ico: 'inn', col: '#7ab8ff', html: 'Repos déjà plein', label: 'Apprends un peu : il double ton XP', dim: 1, sfx: 'tap' }),
  tok: (c, n) => ({ k: 'tok', ico: 'token', col: '#ffc83a', n, label: `Jeton${n > 1 ? 's' : ''} de bataille`, now: pips(c), sfx: 'clink' }),
  over: n => ({ k: 'over', ico: 'token', col: '#b9a27a', n, fmt: coin, label: 'Réserve de jetons pleine : des pièces à la place', dim: 1 }),
  ins: (c, n) => ({ k: 'ins', ico: 'honor', col: '#c97bff', n, label: `Insigne${n > 1 ? 's' : ''} de vaillance`, now: own('Tu en as', c.insignia), sfx: 'clink' }),
  xp: n => ({ k: 'xp', ico: 'crown', col: '#b98cff', n, label: 'XP', sfx: 'spell' }),
  mats: (c, m) => Object.entries(m).filter(([, v]) => v).map(([k, n]) => { const M = D.bastion.materials[k]; return { k: 'm_' + k, ico: M.icon, col: M.color, n, label: M.name, now: own('Tu en as', num(c.mats[k] || 0)), sfx: 'clink' }; }),
  txt: (k, ico, col, html, label, sub = '') => ({ k, ico, col, html, label, sub, sfx: 'loot' })
};

/* ---------- Dessins (originaux) ---------- */
let uid = 0;
const mailArt = (seal = '#b3261e') => { const g = 'rw' + ++uid; return `<svg viewBox="0 0 240 190" aria-hidden="true"><defs><linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d2"/><stop offset="1" stop-color="#dcbf86"/></linearGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a767"/><stop offset="1" stop-color="#a88344"/></linearGradient><radialGradient id="${g}c" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="color-mix(in srgb,${seal} 55%,#fff)"/><stop offset=".4" stop-color="${seal}"/><stop offset="1" stop-color="color-mix(in srgb,${seal} 55%,#000)"/></radialGradient></defs>
  <path d="M20 48H220V168Q220 178 210 178H30Q20 178 20 168Z" fill="url(#${g}b)" stroke="#4a3210" stroke-width="3" stroke-linejoin="round"/>
  <g class="fB"><path d="M20 49L112 -14Q120 -19 128 -14L220 49Z" fill="url(#${g}b)" stroke="#4a3210" stroke-width="3" stroke-linejoin="round"/></g>
  <g class="pap"><rect x="38" y="52" width="164" height="120" rx="4" fill="#fffaf0" stroke="#a88a55" stroke-width="2"/><path d="M56 72H146M56 86H150M56 100H184M56 114H176" stroke="#cbb283" stroke-width="4" stroke-linecap="round"/><path d="M168 60l5 8 9-1-5 8 4 9-9-3-7 6v-9l-8-5 9-3Z" fill="#e0a43a"/></g>
  <path d="M20 50L104 112Q120 124 136 112L220 50V168Q220 178 210 178H30Q20 178 20 168Z" fill="url(#${g}a)" stroke="#4a3210" stroke-width="3" stroke-linejoin="round"/><path d="M23 174L98 108M217 174L142 108" stroke="#b08b4c" stroke-width="2.4" stroke-linecap="round"/>
  <g class="fA"><path d="M20 49H220L130 122Q120 130 110 122Z" fill="url(#${g}a)" stroke="#4a3210" stroke-width="3" stroke-linejoin="round"/><path d="M30 53H210L128 119Q120 125 112 119Z" fill="none" stroke="#fff8e4" stroke-width="2" opacity=".7"/></g>
  <g class="seal"><path d="M120 86c8 0 9 5 15 7s12 4 13 11-4 9-3 15-3 13-11 14-9 6-16 5-9-6-15-7-12-7-10-14-4-9-1-15 9-6 12-11 8-5 16-5Z" fill="url(#${g}c)" stroke="#2a0b06" stroke-width="2.4"/><g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linejoin="round"><path d="M120 97q8 10 0 24q-8-14 0-24ZM107 105q11 3 12 17q-12-3-12-17ZM133 105q-11 3-12 17q12-3 12-17Z"/></g></g></svg>`; };
export const PAL = { wood: ['#a9683a', '#5e3318', '#ffd76a', '#8a5f1c'], sea: ['#3f8f94', '#164a52', '#ffe08a', '#8a6a1c'], aid: ['#e9e2d6', '#a89b8a', '#e0584a', '#7a1f18'], war: ['#8c3030', '#3d1010', '#ffcf6a', '#8a5a1c'], duty: ['#4a6fae', '#1d3566', '#ffd98a', '#8a641c'] };
const chestArt = p => { const g = 'rw' + ++uid, [a, b, au, ad] = PAL[p] || PAL.wood, band = (x, y0, y1, c = 0) => `<path d="M${x} ${y0}${c ? `Q${x + 8} ${y0 - 5} ${x + 16} ${y0 - 7}` : `H${x + 16}`}V${y1}H${x}Z" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2"/>`; return `<svg viewBox="0 0 260 230" aria-hidden="true"><defs><linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${g}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".4" stop-color="${au}"/><stop offset="1" stop-color="${ad}"/></linearGradient><linearGradient id="${g}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170b04"/><stop offset="1" stop-color="#6b3a12"/></linearGradient><radialGradient id="${g}l" cx=".5" cy=".9" r=".8"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#c4761a" stop-opacity="0"/></radialGradient></defs>
  <g class="lB"><path d="M34 122L42 44Q46 14 130 14T218 44L226 122Z" fill="url(#${g}w)" stroke="#1d0f05" stroke-width="3.4" stroke-linejoin="round"/><path d="M48 118L55 52Q60 28 130 28T205 52L212 118Z" fill="url(#${g}i)" stroke="url(#${g}g)" stroke-width="6" stroke-linejoin="round"/><path d="M92 32L87 116M168 32L173 116" stroke="#0008" stroke-width="3"/><path d="M50 118L58 60Q80 96 130 96T202 60L210 118Z" fill="url(#${g}l)" opacity=".8"/></g>
  <g class="gold"><path d="M36 128C44 106 62 112 72 100C84 86 98 96 108 88C120 76 140 78 150 88C162 84 178 92 186 102C200 104 216 112 224 128Z" fill="url(#${g}g)" stroke="#6b4310" stroke-width="2.4"/>${[[62, 113, 12], [88, 102, 13], [116, 94, 13], [145, 95, 13], [172, 104, 13], [198, 115, 12], [102, 114, 13], [131, 111, 14], [160, 115, 13], [78, 120, 12], [184, 121, 11]].map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .62}" transform="rotate(${i * 37 % 50 - 25} ${x} ${y})" fill="${au}" stroke="#7a4e12" stroke-width="1.8"/><ellipse cx="${x - 1}" cy="${y - 1.4}" rx="${r * .6}" ry="${r * .32}" transform="rotate(${i * 37 % 50 - 25} ${x} ${y})" fill="#fff6cf" opacity=".65"/>`).join('')}</g>
  <path d="M28 122H232L226 206Q225 214 216 214H44Q35 214 34 206Z" fill="url(#${g}w)" stroke="#1d0f05" stroke-width="3.4" stroke-linejoin="round"/><path d="M31 152H229M33 182H227" stroke="#0006" stroke-width="3"/><path d="M31 155H229M33 185H227" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
  ${band(56, 122, 214)}${band(188, 122, 214)}<path d="M26 118H234V132H26Z" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2.4"/><path d="M34 214V194L50 212V214ZM226 214V194L210 212V214Z" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2"/>
  <g class="lA"><path d="M28 122V88C28 44 66 30 130 30S232 44 232 88V122Z" fill="url(#${g}w)" stroke="#1d0f05" stroke-width="3.4" stroke-linejoin="round"/><path d="M30 74Q130 48 230 74M29 98H231" stroke="#0005" stroke-width="3" fill="none"/><path d="M44 66Q78 42 130 40" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" fill="none"/>${band(56, 46, 122, 1)}${band(188, 40, 122)}<path d="M26 112H234V126H26Z" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2.4"/><rect x="118" y="100" width="24" height="34" rx="5" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2.4"/></g>
  <path class="lock" d="M106 124H154V158Q154 172 130 180Q106 172 106 158Z" fill="url(#${g}g)" stroke="#2a1606" stroke-width="2.8" stroke-linejoin="round"/></svg>`; };

/* ---------- Les particules : pièces, étincelles et lettres khmères ---------- */
function particles(cv) {
  const g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), L = []; let W = 0, H = 0, raf = 0, last = 0, on = true;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; size();
  const spr = (w, h, f) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); f(x); return c; };
  const COIN = Array.from({ length: 8 }, (_, i) => spr(26, 26, x => { const k = Math.max(.12, Math.abs(Math.cos(i / 8 * Math.PI))), q = x.createLinearGradient(13 - 11 * k, 2, 13 + 11 * k, 24); q.addColorStop(0, '#fff6c4'); q.addColorStop(.45, '#ffc93c'); q.addColorStop(1, '#a86a12'); x.fillStyle = '#6b4310'; x.beginPath(); x.ellipse(13, 13, 12 * k + .6, 12, 0, 0, 7); x.fill(); x.fillStyle = q; x.beginPath(); x.ellipse(13, 13, 11 * k, 11, 0, 0, 7); x.fill(); if (k > .4) { x.strokeStyle = '#8a5a12aa'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(13, 13, 7.4 * k, 7.4, 0, 0, 7); x.stroke(); } }));
  const GLY = ['ក', 'ខ', 'គ', 'ង', 'ច', 'ម', 'ស', 'អ'].map(t => spr(40, 48, x => { x.font = '600 26px Kantumruy, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffb020'; x.shadowBlur = 12; x.fillStyle = '#ffeaa8'; x.fillText(t, 20, 24); x.fillText(t, 20, 24); }));
  const tick = t => {
    if (!on) return; const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i]; p.t += dt; if (p.t < 0) continue; p.vy += p.g * dt; p.vx *= 1 - p.d * dt; p.vy *= 1 - p.d * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.l || p.y > H + 40) { L.splice(i, 1); continue; }
      const a = Math.min(1, (p.l - p.t) / (p.l * .35)); g.globalAlpha = a;
      if (p.k === 'c') { const s = p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.r + p.t * p.w); g.drawImage(COIN[Math.floor((p.t * p.f + p.r) * 8) & 7], -s / 2, -s / 2, s, s); g.restore(); }
      else if (p.k === 'g') { const s = p.s; g.drawImage(GLY[p.i], p.x - s / 2, p.y - s * .6, s, s * 1.2); }
      else { g.globalCompositeOperation = 'lighter'; g.fillStyle = p.c; const s = p.s * a; g.beginPath(); g.moveTo(p.x, p.y - s * 2); g.lineTo(p.x + s * .5, p.y - s * .5); g.lineTo(p.x + s * 2, p.y); g.lineTo(p.x + s * .5, p.y + s * .5); g.lineTo(p.x, p.y + s * 2); g.lineTo(p.x - s * .5, p.y + s * .5); g.lineTo(p.x - s * 2, p.y); g.lineTo(p.x - s * .5, p.y - s * .5); g.fill(); g.globalCompositeOperation = 'source-over'; }
    }
    g.globalAlpha = 1; raf = L.length ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(tick); } }, R = (a, b) => a + Math.random() * (b - a);
  addEventListener('resize', size);
  return {
    fountain(x, y, n, power = 1) { for (let i = 0; i < n; i++) { const a = R(-2.35, -.79), v = R(420, 980) * power; L.push({ k: 'c', x: x + R(-34, 34), y, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, g: 1500, d: .25, s: R(15, 27), r: R(0, 6), w: R(-5, 5), f: R(1.4, 3), t: -R(0, .5), l: 2.6 }); } go(); },
    sparks(x, y, n, v = 420, c = ['#fff3c0', '#ffd24a', '#ff9a3a']) { for (let i = 0; i < n; i++) { const a = R(0, 6.3), w = R(.25, 1) * v; L.push({ k: 's', x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 260, d: 2.2, s: R(1.4, 4.4), c: c[i % c.length], t: -R(0, .05), l: R(.4, 1.1) }); } go(); },
    glyphs(x, y, n) { for (let i = 0; i < n; i++) L.push({ k: 'g', x: x + R(-60, 60), y: y + R(-10, 20), vx: R(-90, 90), vy: R(-260, -130), g: -20, d: .7, s: R(26, 46), i: i % GLY.length, t: -R(0, .7), l: R(1.6, 2.6) }); go(); },
    dust(x, y, n) { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; L.push({ k: 's', x: x + d * R(20, 90), y, vx: d * R(60, 320), vy: R(-120, -10), g: 240, d: 3, s: R(1, 2.6), c: '#d9b06a', t: 0, l: R(.35, .8) }); } go(); },
    stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); }
  };
}

/* ---------- Le spectacle ---------- */
let busy = null;
export function openReward(o) { return busy = (busy || Promise.resolve()).then(() => show(o)).catch(e => { console.error('loot', e); $('.rwo')?.remove(); }); }
function show({ steps, foot = '', done = 'Merci !', quick = false }) {
  return new Promise(end => {
    const c = me(), calm = still(), total = {}, o = document.createElement('div'); let fast = false, ph = 'wait', wake = null, tFin = 0, i = 0;
    o.className = `modal-bg rwo${calm ? ' calm' : ''}${quick ? ' quick' : ''}`;
    o.innerHTML = `<div class="rwray"></div><div class="rwbeam"></div><div class="rwin"><div class="rwhead"></div><div class="rwst"><div class="rwob"></div><p class="rwkm"></p></div><div class="rwl" aria-live="polite"></div><div class="rwf" hidden>${foot}</div><button class="btn block" data-i="0">Ouvrir</button></div><canvas class="rwcv" aria-hidden="true"></canvas><i class="rwflash"></i>`;
    document.body.append(o); const q = s => $(s, o), ob = q('.rwob'), btn = q('[data-i]'), list = q('.rwl'), fx = calm ? null : particles(q('.rwcv'));
    const wait = ms => fast || calm ? Promise.resolve() : new Promise(r => { const t = setTimeout(() => { wake = null; r(); }, ms); wake = () => { clearTimeout(t); wake = null; r(); }; });
    const buzz = p => { if (!fast) navigator.vibrate?.(p); }, noise = (k, d, p, v) => { if (!fast) sfx(k, d, p, v); };
    // la bouche de l'objet, sans tenir compte de ses secousses ; les rayons partent de là
    const mouth = () => { const r = q('.rwst').getBoundingClientRect(), p = parseFloat(getComputedStyle(q('.rwst')).paddingBottom) || 0; return [r.left + r.width / 2, r.bottom - p - ob.offsetHeight * .54]; };
    const aim = () => o.style.setProperty('--my', mouth()[1] + 'px');
    const an = (e, k, t) => { if (!fast && !calm) e.animate(k, t); };
    const S = () => steps[i], drawCard = (g, n) => { const e = g.el, p = !g.html && g.parts.length > 1 ? g.parts.map(x => `${x.t} ${g.fmt(x.n)}`).join(' · ') : ''; $('.rwn', e).innerHTML = g.html || `+${g.fmt(n)}`; $('.rws', e).innerHTML = p || g.sub || ''; };
    const count = (g, a, b) => { if (g.html) return drawCard(g, b); if (fast || calm) return drawCard(g, b); const t0 = performance.now(), T = 620; const st = t => { if (!g.el.isConnected) return; const k = fast ? 1 : Math.min(1, (t - t0) / T); drawCard(g, a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(st); else drawCard(g, b); }; requestAnimationFrame(st); };

    function stage() {   // l'objet fermé tombe et rebondit
      const s = S(); ph = 'land'; o.style.setProperty('--rc', s.col || '#ffcf5a'); ob.className = `rwob ${s.art}`; ob.innerHTML = (s.art === 'mail' ? mailArt(s.seal) : chestArt(s.pal) + `<span class="rwem">${bare(s.emblem || 'w_lotus', '#4a2a0c', 34)}</span>`);
      q('.rwhead').innerHTML = `<p>${s.sub || ''}</p><h2>${esc(s.title)}</h2>`; q('.rwkm').innerHTML = ''; o.classList.remove('open', 'up'); btn.textContent = s.btn || (s.art === 'mail' ? 'Ouvrir la lettre' : 'Ouvrir le coffre');
      aim(); if (calm || fast) { ph = 'ready'; return calm ? open() : undefined; }
      noise('whoosh', .02); an(q('.rwhead'), [{ transform: 'translateY(-16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
      const H = s.art === 'mail' ? [{ transform: 'translate(-60vw,-40vh) rotate(-50deg) scale(.5)', opacity: 0 }, { transform: 'translate(6px,4px) rotate(7deg) scale(1.08)', opacity: 1, offset: .62 }, { transform: 'rotate(-4deg)', offset: .8 }, { transform: 'none' }] : [{ transform: 'translateY(-75vh) rotate(-7deg)' }, { transform: 'translateY(0) scale(1.14,.8)', offset: .5, easing: 'ease-out' }, { transform: 'translateY(-34px) scale(.95,1.07) rotate(2deg)', offset: .68, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.05,.94)', offset: .84 }, { transform: 'none' }];
      const D0 = s.art === 'mail' ? 620 : 700; an(ob, H, { duration: D0, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'backwards' });
      setTimeout(() => { if (ph !== 'land' || !o.isConnected) return; const [x, y] = mouth(), r = ob.getBoundingClientRect(); if (s.art === 'mail') { noise('mail'); buzz(20); fx.sparks(x, y, 10, 220); } else { noise('bash'); buzz([60]); fx.dust(x, r.bottom - 14, 34); an(q('.rwin'), [{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 240 }); } }, D0 * (s.art === 'mail' ? .6 : .5));
      setTimeout(() => { if (ph !== 'land') return; ph = 'ready'; ob.classList.add('idle'); if (quick) open(); }, D0 + (quick ? 60 : 0));
    }
    async function open() {   // il tremble, il éclate, puis les gains sortent un par un
      if (ph !== 'ready' && ph !== 'land') return; ph = 'open'; const s = S(); ob.classList.remove('idle'); btn.textContent = 'Passer';
      if (!calm) { noise(s.art === 'mail' ? 'cloth' : 'creak'); an(ob, Array.from({ length: 11 }, (_, k) => ({ transform: k === 0 || k === 10 ? 'none' : `translate(${(k % 2 ? 1 : -1) * k * .8}px,0) rotate(${(k % 2 ? 1 : -1) * k * .35}deg) scale(${1 + k * .008})` })), { duration: quick ? 200 : 420, easing: 'linear' }); await wait(quick ? 190 : 400); }
      ob.classList.add('on'); o.classList.add('open'); const [x, y] = mouth(), big = s.art !== 'mail';
      if (!calm && !fast) { an(q('.rwflash'), [{ opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: 0 }], { duration: 520 }); noise(quick ? 'loot' : big ? 'epic' : 'loot'); buzz(big && !quick ? [90, 40, 160] : [50]); fx.sparks(x, y, big ? 70 : 40, big ? 620 : 420); fx.fountain(x, y, quick ? 16 : big ? 62 : 24, big ? 1 : .8); if (!quick) fx.glyphs(x, y, big ? 12 : 7); }
      if (s.km) { q('.rwkm').classList.toggle('long', s.km.km.length > 16); q('.rwkm').innerHTML = `<span class="km">${moul(s.km.km)}</span><small>${esc(s.km.fr)}</small>`; an(q('.rwkm'), [{ transform: 'translate(-50%,30px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.18)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 480 }); if (!fast && hasAudio(s.km.km)) setTimeout(() => o.isConnected && speak(s.km.km, { voice: s.km.v || 'f' }), big ? 750 : 380); }
      await wait(quick ? 200 : 640); o.classList.add('up'); await wait(quick ? 220 : 340); aim();   // l'objet remonte, la liste prend sa place
      for (const g0 of s.gains) await gain(g0, s);
      await wait(200); if (i < steps.length - 1) return next();
      finish();
    }
    async function gain(g0, s) {
      let g = total[g0.k]; const from = mouth(), old = g?.n || 0, fresh = !g;
      if (fresh) { g = total[g0.k] = { ...g0, n: 0, parts: [], fmt: g0.fmt || num, el: document.createElement('div') }; g.el.className = `rwg${g0.dim ? ' dim' : ''}`; g.el.style.setProperty('--gc', g0.col || '#ffd24a'); g.el.innerHTML = `<span class="rwi">${bare(g0.ico, g0.col || '#ffd24a', 30)}</span><span class="grow"><b class="rwn"></b><span class="rwlb">${g0.label || ''}</span><small class="rws"></small></span><span class="rwnow"></span>`; list.append(g.el); }
      g.n += g0.n || 0; g.parts.push({ t: s.part || '', n: g0.n || 0 }); g.now = g0.now ?? g.now; if (g0.html) g.html = g0.html; g.el.scrollIntoView({ block: 'nearest' });
      const r = g.el.getBoundingClientRect(), dx = from[0] - r.left - r.width / 2, dy = from[1] - r.top - r.height / 2;
      if (fresh) { drawCard(g, 0); an(g.el, [{ transform: `translate(${dx}px,${dy}px) scale(.12) rotate(-14deg)`, opacity: 0 }, { transform: `translate(${dx * .5}px,${dy * .55 - 46}px) scale(.8) rotate(6deg)`, opacity: 1, offset: .45 }, { transform: 'scale(1.07)', offset: .82 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.1,.3,1)' }); await wait(360); }
      else { const f = document.createElement('b'); f.className = 'rwfly'; f.innerHTML = `+${g.fmt(g0.n)}`; f.style.left = from[0] + 'px'; f.style.top = from[1] + 'px'; o.append(f); an(f, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-120%) scale(1.3)', opacity: 1, offset: .4 }, { transform: `translate(calc(-50% + ${r.left + 74 - from[0]}px),calc(-50% + ${r.top + r.height / 2 - from[1]}px)) scale(.8)`, opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.5,0,.6,1)' }); await wait(540); f.remove(); an(g.el, [{ transform: 'none' }, { transform: 'scale(1.09)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
      const w = $('.rwi', g.el).getBoundingClientRect(); if (!fast) { fx?.sparks(w.left + w.width / 2, w.top + w.height / 2, 14, 240, ['#fff', g0.col || '#ffd24a']); noise(g0.sfx || 'coin'); buzz(18); }
      g.el.classList.add('in'); count(g, old, g.n); if (g.now) $('.rwnow', g.el).innerHTML = g.now; await wait(quick ? 200 : 380);
    }
    async function next() {   // la lettre s'en va, le coffre de la semaine arrive
      an(ob, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-70vw,40px) rotate(-30deg) scale(.6)', opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); await wait(420); fast = false; o.classList.add('two'); ob.getAnimations().forEach(a => a.cancel()); i++; stage();
    }
    function finish() { ph = 'end'; aim(); tFin = Date.now(); Object.values(total).forEach(g => drawCard(g, g.n)); const f = q('.rwf'); if (foot) { f.hidden = false; an(f, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300 }); } btn.textContent = done; an(btn, [{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 280 }); }
    // un toucher ouvre ; pendant l'animation, il la termine ; à la fin, seul le bouton ferme
    o.addEventListener('click', e => {
      const b = !!e.target.closest('[data-i]');
      if (ph === 'ready') { if (b || e.target.closest('.rwst')) open(); return; }
      if (ph === 'land') { ph = 'ready'; ob.getAnimations().forEach(a => a.finish()); ob.classList.add('idle'); if (b || quick) open(); return; }
      if (ph === 'open') { fast = true; o.getAnimations({ subtree: true }).forEach(a => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch { } }); wake?.(); return; }
      if (ph === 'end' && b && Date.now() - tFin > 220) { fx?.stop(); o.classList.add('out'); setTimeout(() => { o.remove(); end(); }, calm ? 0 : 170); ph = 'shut'; }
    });
    stage();
  });
}
window.__azkLoot = openReward;
// une récompense de la semaine gagnée au milieu d'une autre activité : elle s'ouvre dès que l'écran est libre
export async function rewardSoon(spec, ms = 900) { await new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 40 && $('.modal-bg'); k++) await new Promise(r => setTimeout(r, 300)); return openReward(spec); }
