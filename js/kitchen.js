// La cuisine et l'infirmerie animées : gril, mortier, wok, marmite, garde-manger, auberge, tente du docteur, sur un seul canvas gardé d'un écran à l'autre.
// prof.js décide de tout (règles, fautes, chronos) ; ici on ne fait que dessiner.
import { ingSVG, dishSVG, grillSVG, bandSVG, COOKED } from './foodart.js';
import { bust } from './portraits.js';
import { sfx } from './core.js';

const TAU = 6.283, K = '#1d130d', lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), out3 = t => 1 - (1 - t) ** 3, back = (t, s = 1.9) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
let seed = 7; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rb = (a, b) => a + rr() * (b - a);   // hasard du décor, à part de celui du jeu
let cv = null, x = null, W = 0, H = 0, q = 1, el = null, L = null, O = {}, mode = '', key = '', run = false, last = 0, T = 0, fx = true;
let ps = [], tw = [], tasks = [], fin = null;
const st = { shake: 0, flash: 0, heat: .55, heatT: .55, surge: 0, soot: 0, talk: 0, talkT: 0, cheer: 0, no: 0, nod: 0, look: 0, lookT: 0 };
const hand = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } }; let food = null, mort = null, wok = null, pot = null, meal = null, trays = null, ward = null, wrapd = null;

/* ---- images ---- */
const IMG = {};
function img(k, w, h, z, make, edge = 0) {
  if (IMG[k]) return IMG[k]; const o = IMG[k] = { ok: false, w, h }, im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = w * z; c.height = h * z; const g = c.getContext('2d'); if (edge) { const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const sg = s.getContext('2d'); sg.drawImage(im, 0, 0, c.width, c.height); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = K; sg.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 12; i++) g.drawImage(s, Math.cos(i * TAU / 12) * edge * z, Math.sin(i * TAU / 12) * edge * z); } g.drawImage(im, 0, 0, c.width, c.height); o.c = c; o.ok = true; };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(make().replace('<svg ', `<svg width="${w * z}" height="${h * z}" `)); return o;
}
const isF = k => k.startsWith('fish_');
const spr = k => img('i' + k, isF(k) ? 200 : 100, isF(k) ? 120 : 100, isF(k) ? 1.6 : 2, () => ingSVG(k));
const dish = id => img('d' + id, 200, 150, 3, () => id === '!' ? COOKED.calcined : dishSVG(id));
const roll = id => img('b' + id, 100, 100, 3, () => bandSVG(id));
const face = (who, extra) => img('f' + JSON.stringify([who, extra]), 120, 120, 2.4, () => bust(who, who.name, extra).svg, 1.5);
function put(o, X, Y, w, { r = 0, a = 1, sx = 1, sy = 1 } = {}) { if (!o?.ok || a <= 0) return; const h = w * o.h / o.w; x.save(); x.translate(X, Y); if (r) x.rotate(r); if (sx !== 1 || sy !== 1) x.scale(sx, sy); x.globalAlpha *= a; x.drawImage(o.c, -w / 2, -h / 2, w, h); x.restore(); }

/* ---- petits outils de dessin ---- */
const P2 = (f, w = 2.2) => { x.fillStyle = f; x.fill(); if (w) { x.strokeStyle = K; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
const poly = (...p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); };
const oval = (X, Y, a, b, s = 0, e = TAU) => { x.beginPath(); x.ellipse(X, Y, a, b, 0, s, e); };
const rrect = (X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); };
const halo = (X, Y, r, c, a = 1) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= a; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.restore(); };
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
function tongue(X, Y, h, w, p) { const s = Math.sin(T * 9 + p) * w * .3, s2 = Math.sin(T * 14 + p * 2.1) * w * .2; x.moveTo(X - w / 2, Y); x.bezierCurveTo(X - w * .62, Y - h * .42, X - w * .15 + s, Y - h * .5, X + s + s2, Y - h); x.bezierCurveTo(X + w * .2 + s, Y - h * .55, X + w * .62, Y - h * .42, X + w / 2, Y); }
function fire(X, Y, w, h, n) { if (h < 3) return; [[1, '#d93a12', 1], [.74, '#ff8a1e', .8], [.44, '#ffe066', .5]].forEach(([k, c, wk]) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5, m = 1 - Math.abs(u - .5) * .8, v = .72 + .28 * Math.sin(T * 6.5 + i * 2.7); tongue(X + (u - .5) * w * .84, Y, h * k * v * m, w / n * 1.75 * wk, i * 1.9); } x.fill(); }); }

/* ---- particules : fumée, étincelles, grains, gouttes ---- */
const add = o => { ps.push({ t: 0, l: 1, d: 1, vx: 0, vy: 0, g: 0, r: 3, a: 1, ...o }); if (ps.length > 260) ps.splice(0, ps.length - 260); };
const smoke = (X, Y, n, c = '#ffffff', s = 1) => { const z = n > 4 ? 2.6 : 1; for (let i = 0; i < n; i++) add({ k: 's', t: -i * .022, x: X + rb(-10, 10) * s * z, y: Y + rb(-5, 5) * z, vx: rb(-14, 14) * s * z, vy: -rb(26, 60) * (z > 1 ? 1.5 : 1), r: rb(z > 1 ? 3.5 : 5, 9) * s, d: rb(.8, 1.7), c, a: c === '#ffffff' ? .34 : .75 }); };
const sparks = (X, Y, n, c = '#ffd24a', v = 1) => { if (!fx) return; for (let i = 0; i < n; i++) { const a = rb(-2.7, -.44), s = rb(70, 220) * v; add({ k: 'e', x: X + rb(-10, 10), y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 320, r: rb(1.2, 2.8), d: rb(.45, .95), c }); } };
const drops = (X, Y, n, c, v = 1) => { for (let i = 0; i < n; i++) { const a = rb(-2.6, -.54), s = rb(60, 170) * v; add({ k: 'g', x: X + rb(-8, 8), y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 620, r: rb(1.6, 3.6), d: 1.1, c, fl: Y + 14 }); } };
function parts(dt) {
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.t += dt; if (p.t < 0) continue; const u = p.t / p.d; if (u >= 1 || (p.fl && p.vy > 0 && p.y > p.fl)) { if (p.hit) p.hit(p); ps.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 's') { p.vx *= 1 - dt * .8; x.globalAlpha = p.a * (1 - u) * Math.min(1, u * 6); x.fillStyle = p.c; oval(p.x + Math.sin(T * 2 + i) * 2, p.y, p.r * (1 + u * 1.7), p.r * (1 + u * 1.7)); x.fill(); }
    else if (p.k === 'e') { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - u; x.strokeStyle = p.c; x.lineWidth = p.r; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); x.stroke(); x.globalCompositeOperation = 'source-over'; }
    else if (p.k === 'i') put(p.o, p.x, p.y, p.r, { r: p.rot0 + p.t * p.vr, a: Math.min(1, (1 - u) * 3) });
    else if (p.k === 'h') { x.globalAlpha = 1 - u; heart(p.x, p.y, p.r * .1); P2('#ff6a6a', 1.4); }
    else if (p.k === '*') { const s = p.r * (.6 + .4 * Math.sin(T * 12 + i)) * (1 - u * .4); x.globalAlpha = 1 - u; x.fillStyle = p.c; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8, r = j % 2 ? s * .32 : s; x.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } x.fill(); }
    else { x.globalAlpha = Math.min(1, (1 - u) * 4); x.fillStyle = p.c; oval(p.x, p.y, p.r, p.r); x.fill(); if (p.r > 2.2) { x.strokeStyle = K; x.lineWidth = 1; x.stroke(); } }
    x.globalAlpha = 1;
  }
}
const jolt = k => { if (fx) st.shake = Math.max(st.shake, k); };
const later = (ms, f) => tasks.push({ at: T + ms / 1000, f });
const tween = (d, f, end) => { tw.push({ t0: T, d: fx ? d : Math.min(d, .12), f, end }); };

/* ---- décor fixe ---- */
const SKY = { day: ['#5fa8d0', '#cfe8ec', '#6f9a7a'], dusk: ['#5a3a72', '#ff9d5a', '#4a3048'], night: ['#0a1530', '#2c4470', '#14233c'] };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w * q); c.height = Math.max(1, h * q); const g = c.getContext('2d'); g.scale(q, q); return [c, g]; };
function build() {
  seed = 91 + mode.length * 131; L = {}; if (mode === 'wrap') return; if (mode === 'aid') return tent(); const [c, g] = cvs(W, H), keep = x; x = g; const nt = O.time === 'night' ? .72 : O.time === 'dusk' ? .88 : 1, dk = h => mix('#140c08', h, nt);
  const w = g.createLinearGradient(0, 0, 0, H); w.addColorStop(0, dk('#6a4630')); w.addColorStop(.75, dk('#3c2618')); w.addColorStop(1, dk('#24160d')); g.fillStyle = w; g.fillRect(0, 0, W, H);
  // moellons
  for (let y = 14, j = 0; y < H; y += 21, j++) for (let X = -rb(0, 20); X < W;) { const bw = rb(28, 56); g.fillStyle = rr() < .5 ? '#ffffff0b' : '#0000001c'; rrect(X + 1, y + 1, bw - 2, 19, 5); g.fill(); g.strokeStyle = '#1a0f0840'; g.lineWidth = 1.4; g.stroke(); X += bw; }
  const win = (X, Y, w, h) => { const [a, b, d] = SKY[O.time] || SKY.day; x.save(); rrect(X, Y, w, h, [w / 2, w / 2, 3, 3]); x.clip(); const s = x.createLinearGradient(0, Y, 0, Y + h); s.addColorStop(0, a); s.addColorStop(1, b); x.fillStyle = s; x.fillRect(X, Y, w, h); if (O.time === 'night') { x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) x.fillRect(X + rr() * w, Y + rr() * h * .6, 1.4, 1.4); x.fillStyle = '#f4f0d8'; oval(X + w * .66, Y + h * .3, 5, 5); x.fill(); } x.fillStyle = d; x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X, Y + h * .72); x.lineTo(X + w * .3, Y + h * .5); x.lineTo(X + w * .55, Y + h * .74); x.lineTo(X + w * .8, Y + h * .56); x.lineTo(X + w, Y + h * .76); x.lineTo(X + w, Y + h); x.fill(); x.restore(); rrect(X, Y, w, h, [w / 2, w / 2, 3, 3]); x.strokeStyle = K; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#7a5230'; x.lineWidth = 4; x.stroke(); x.strokeStyle = '#5a3a20'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X + w / 2, Y); x.lineTo(X + w / 2, Y + h); x.moveTo(X, Y + h * .5); x.lineTo(X + w, Y + h * .5); x.stroke(); rrect(X - 5, Y + h - 1, w + 10, 6, 2); P2('#8a5e36', 1.8); };
  const plank = (X, Y, w) => { rrect(X, Y, w, 6, 1.5); P2('#8a5a30', 1.8); x.fillStyle = '#b57f48'; x.fillRect(X + 1.500, Y + 1, w - 3, 1.8); poly([X + 6, Y + 6], [X + 13, Y + 6], [X + 6, Y + 14]); P2('#5f3c1e', 1.500); poly([X + w - 6, Y + 6], [X + w - 13, Y + 6], [X + w - 6, Y + 14]); P2('#5f3c1e', 1.500); };
  const jars = (X, Y, w) => { const C = ['#c8502e', '#5f8a3a', '#e0a83a', '#7a4a8a', '#3a7a9a', '#d8c8a0', '#a86a34']; for (let a = X + 7; a < X + w - 10;) { const jw = rb(10, 16), jh = rb(13, 23), t = rr(); if (t < .72) { rrect(a, Y - jh, jw, jh, 3); P2(C[Math.floor(rr() * C.length)], 1.6); x.fillStyle = '#ffffff44'; x.fillRect(a + 2, Y - jh + 4, 2, jh - 8); rrect(a - 1, Y - jh - 3, jw + 2, 4, 1); P2('#d8b070', 1.4); } else { oval(a + jw / 2, Y - 6, jw / 2 + 1, 6); P2(C[Math.floor(rr() * C.length)], 1.6); } a += jw + rb(4, 8); } };
  const cord = (X, l) => { x.strokeStyle = '#1a0f08'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(X, 8); x.lineTo(X, l); x.stroke(); };
  const HANG = {
    pan: X => { cord(X, 18); x.strokeStyle = K; x.lineWidth = 6; x.beginPath(); x.moveTo(X, 16); x.lineTo(X, 34); x.stroke(); x.strokeStyle = '#5a4a40'; x.lineWidth = 3; x.stroke(); oval(X, 46, 13, 13); P2('#c8703a'); oval(X, 46, 9, 9); x.fillStyle = '#e8965a'; x.fill(); x.strokeStyle = '#ffd2a0'; x.lineWidth = 2; x.beginPath(); x.arc(X, 46, 6.5, 3.4, 4.6); x.stroke(); },
    garlic: X => { cord(X, 50); for (let i = 0; i < 5; i++) { oval(X + (i % 2 ? 4.500 : -4.500), 18 + i * 7.500, 6, 5.500); P2('#f2e8d8', 1.6); } },
    chili: X => { cord(X, 46); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, y = 16 + i * 3.600; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + s * 9, y + 1, X + s * 9, y + 13); x.quadraticCurveTo(X + s * 3, y + 8, X, y + 4); P2(i % 3 ? '#d8321e' : '#ff5a2a', 1.3); } },
    ham: X => { cord(X, 16); x.beginPath(); x.moveTo(X - 3, 15); x.quadraticCurveTo(X - 14, 34, X - 11, 48); x.quadraticCurveTo(X, 58, X + 11, 48); x.quadraticCurveTo(X + 14, 34, X + 3, 15); P2('#b0563a'); oval(X, 49, 8, 4); P2('#f0c0a0', 1.6); x.strokeStyle = '#ffffff44'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(X - 7, 40); x.quadraticCurveTo(X - 7, 31, X - 3, 25); x.stroke(); },
    herbs: X => { cord(X, 20); for (let i = -3; i <= 3; i++) { x.strokeStyle = i % 2 ? '#5f8a3a' : '#7aa84a'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, 20); x.quadraticCurveTo(X + i * 2, 34, X + i * 4, 44 - Math.abs(i) * 2); x.stroke(); } rrect(X - 4, 18, 8, 5, 1); P2('#c8a060', 1.3); },
  };
  const f = O.fac === 'H' ? ['#a8301e', '#5a160e'] : ['#2f62b0', '#16305e'], drape = (X, w, h) => { poly([X - w / 2, 9], [X + w / 2, 9], [X + w / 2, h], [X, h - 9], [X - w / 2, h]); P2(f[0]); x.strokeStyle = '#ffd24a'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(X - w / 2 + 3, h - 6); x.lineTo(X, h - 14); x.lineTo(X + w / 2 - 3, h - 6); x.stroke(); };
  const tall = H > 200, wy = Math.max(46, H * .3);
  if (mode === 'grill') { win(W * .845, wy, 34, 44); [['garlic', .4], ['pan', .78]].forEach(([k, X]) => HANG[k](W * X)); drape(W * .935, 18, 40); }
  else if (mode === 'mortar') { win(W * .07, wy, 38, 48); plank(W * .74, wy + 30, W * .235); jars(W * .74, wy + 30, W * .235); if (tall) { plank(W * .74, wy + 66, W * .235); jars(W * .74, wy + 66, W * .235); } [['herbs', .3], ['garlic', .245], ['chili', .7]].forEach(([k, X]) => HANG[k](W * X)); }
  else if (mode === 'wok') { win(W * .83, wy, 38, 48); plank(W * .03, wy + 28, W * .24); jars(W * .03, wy + 28, W * .24); if (tall) { plank(W * .03, wy + 64, W * .24); jars(W * .03, wy + 64, W * .24); } [['chili', .31], ['ham', .69], ['pan', .77]].forEach(([k, X]) => HANG[k](W * X)); }
  else if (mode === 'pot') { HANG.herbs(W * .9 + 8); }
  else if (mode === 'home') { win(W * .05, 34, 30, 38); HANG.garlic(W * .215); HANG.pan(W * .3); drape(W * .545, 18, 44); for (const y of [.42, .72]) plank(W * .61, H * y, W * .365); }
  else if (mode === 'inn') { win(W * .865, 28, 32, 40); plank(W * .02, H * .4, W * .2); jars(W * .02, H * .4, W * .2); drape(W * .3, 18, 42); HANG.ham(W * .8); }
  const bm = g.createLinearGradient(0, 0, 0, 13); bm.addColorStop(0, '#5a3a20'); bm.addColorStop(1, '#3a2414'); g.fillStyle = bm; g.fillRect(-2, -2, W + 4, 13); g.fillStyle = K; g.fillRect(0, 11, W, 2.2); g.fillStyle = '#ffffff14'; g.fillRect(0, 1, W, 2);
  const vg = g.createRadialGradient(W / 2, H * .5, H * .4, W / 2, H * .5, W * .75); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#0008'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  L.bg = c; x = keep;
}

// la tente du docteur : toile rayée, ouverture sur le camp, étagère de fioles, bannière au cœur
function tent() {
  const [c, g] = cvs(W, H), keep = x; x = g; const nt = O.time === 'night' ? .62 : O.time === 'dusk' ? .84 : 1, dk = h => mix('#1a120c', h, nt), n = Math.round(W / 26), ct = H * .8;
  x.fillStyle = dk(O.fac === 'H' ? '#7a3a30' : '#546c94'); x.fillRect(0, 0, W, H);
  for (let i = -1; i <= n; i++) { const a = i * W / n, b = (i + 1) * W / n, k = (v, y) => W / 2 + (v - W / 2) * y; x.beginPath(); x.moveTo(k(a, .5), 0); x.quadraticCurveTo(k(a, .88), H * .16, a, H * .34); x.lineTo(a, H); x.lineTo(b, H); x.lineTo(b, H * .34); x.quadraticCurveTo(k(b, .88), H * .16, k(b, .5), 0); x.closePath(); x.fillStyle = dk(i % 2 ? '#e2cfa4' : O.fac === 'H' ? '#b8584a' : '#7f9cc4'); x.fill(); x.strokeStyle = '#0000001f'; x.lineWidth = 1.6; x.stroke(); }
  x.fillStyle = dk('#5a3f24'); x.fillRect(0, 0, W * .02, H); const [a, b, d] = SKY[O.time] || SKY.day, X = W * .455, w = W * .115, y0 = H * .2; x.beginPath(); x.moveTo(X, y0); x.quadraticCurveTo(X - w * .55, H * .45, X - w, ct); x.lineTo(X + w, ct); x.quadraticCurveTo(X + w * .55, H * .45, X, y0); x.closePath(); const sk = x.createLinearGradient(0, y0, 0, ct); sk.addColorStop(0, a); sk.addColorStop(.75, b); sk.addColorStop(.76, d); sk.addColorStop(1, d); x.fillStyle = sk; x.fill(); x.save(); x.clip(); for (const [px, h] of [[X - w * .5, 22], [X + w * .42, 30]]) { poly([px - h * .7, ct - 6], [px, ct - 6 - h], [px + h * .7, ct - 6]); P2(O.fac === 'H' ? '#8a3a2a' : '#4a6a9a', 1.6); } x.restore(); x.strokeStyle = K; x.lineWidth = 2.6; x.stroke(); x.fillStyle = dk('#efe0bc'); x.strokeStyle = K; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X, y0); x.quadraticCurveTo(X + s * w * .55, H * .45, X + s * w, ct); x.lineTo(X + s * w * 1.35, ct); x.quadraticCurveTo(X + s * w * 1.05, H * .45, X, y0); x.closePath(); P2(dk('#efe0bc'), 2); }
  // le bord festonné
  x.beginPath(); x.moveTo(-4, -4); x.lineTo(W + 4, -4); x.lineTo(W + 4, 9); const m = 9; for (let i = m; i > 0; i--) x.quadraticCurveTo((i - .5) * W / m, 25, (i - 1) * W / m, 9); x.closePath(); P2(dk(O.fac === 'H' ? '#8a2a1e' : '#2f5a9a'), 2.2); x.strokeStyle = '#ffd24a'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(W, 5); for (let i = m; i > 0; i--) x.quadraticCurveTo((i - .5) * W / m, 20, (i - 1) * W / m, 5); x.stroke();
  // étagère de fioles, à droite
  const sx = W * .765, sw = W * .215, sy = H * .4; rrect(sx, sy, sw, 6, 1.5); P2('#8a5a30', 1.8); const C = ['#e0523a', '#5fbf70', '#6fb0ff', '#c86bff', '#ffd24a']; for (let q0 = sx + 7, i = 0; q0 < sx + sw - 9; q0 += rb(14, 19), i++) { if (i % 3 === 2) { oval(q0 + 3, sy - 6, 6, 6); P2(C[i % 5], 1.6); rrect(q0 + 1, sy - 17, 4, 7, 1); P2('#e8d8b0', 1.4); } else { rrect(q0 - 3, sy - 15, 10, 15, 3); P2(C[i % 5], 1.6); rrect(q0 - 1, sy - 21, 6, 6, 1); P2('#c8a060', 1.4); x.fillStyle = '#ffffff66'; x.fillRect(q0 - 1, sy - 12, 2, 8); } }
  // herbes qui sèchent, bannière au cœur
  for (const hx of [W * .7, W * .735]) { x.strokeStyle = '#3a2a18'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(hx, 18); x.lineTo(hx, 27); x.stroke(); for (let i = -3; i <= 3; i++) { x.strokeStyle = i % 2 ? '#5f8a3a' : '#8ab04a'; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(hx, 27); x.quadraticCurveTo(hx + i * 1.6, 38, hx + i * 3.2, 46 - Math.abs(i) * 2); x.stroke(); } }
  const bx = W * .27; poly([bx - 13, 17], [bx + 13, 17], [bx + 13, 52], [bx, 44], [bx - 13, 52]); P2('#fbf4e2', 2); heart(bx, 32, .82); P2('#e8463a', 2);
  const vg = g.createRadialGradient(W / 2, H * .5, H * .5, W / 2, H * .5, W * .8); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#0007'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const fl = g.createLinearGradient(0, ct, 0, H); fl.addColorStop(0, dk('#8a6a44')); fl.addColorStop(1, dk('#4e3a24')); g.fillStyle = fl; g.fillRect(0, ct, W, H); g.fillStyle = K; g.globalAlpha = .5; g.fillRect(0, ct - 1, W, 2); g.globalAlpha = 1;
  L.bg = c; x = keep;
}
const heart = (X, Y, k) => { x.beginPath(); x.moveTo(X, Y + 11 * k); x.bezierCurveTo(X - 20 * k, Y - 3 * k, X - 9 * k, Y - 17 * k, X, Y - 6 * k); x.bezierCurveTo(X + 9 * k, Y - 17 * k, X + 20 * k, Y - 3 * k, X, Y + 11 * k); x.closePath(); };

/* ---- le cuisinier ---- */
const U = () => cl(H / 212, .66, 1.35);
const heroFace = () => face(O.hero, O.hero?.mask || [O.toque ? 'toque' : 'bandana:' + (O.tint || '#b8342a')]);
function cookBody(X, Y, u, { f = heroFace(), tint = O.tint || '#8a4a2a', apron = O.apron, white = false, bob = 0, tilt = 0, soot = 0 } = {}) {
  x.save(); x.translate(X, Y); x.scale(u, u);
  x.beginPath(); x.moveTo(-34, 104); x.bezierCurveTo(-37, 44, -36, 12, -24, 5); x.bezierCurveTo(-15, 1, -9, 0, -8, -5); x.lineTo(8, -5); x.bezierCurveTo(9, 0, 15, 1, 24, 5); x.bezierCurveTo(36, 12, 37, 44, 34, 104); x.closePath(); P2(white ? '#f6f0e2' : tint, 2.6);
  x.fillStyle = '#0002'; x.beginPath(); x.moveTo(-34, 104); x.bezierCurveTo(-37, 44, -36, 12, -24, 5); x.bezierCurveTo(-26, 40, -24, 70, -22, 104); x.fill();
  if (white) { x.fillStyle = '#d8a83a'; for (const a of [-6, 6]) for (let i = 0; i < 3; i++) { oval(a, 22 + i * 13, 2.2, 2.2); x.fill(); } x.strokeStyle = '#b8ae9a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-13, 5); x.lineTo(0, 16); x.lineTo(13, 5); x.stroke(); }
  else if (apron) { x.beginPath(); x.moveTo(-15, 14); x.lineTo(15, 14); x.quadraticCurveTo(17, 40, 25, 46); x.lineTo(25, 104); x.lineTo(-25, 104); x.lineTo(-25, 46); x.quadraticCurveTo(-17, 40, -15, 14); x.closePath(); P2('#fbf6e8'); x.strokeStyle = '#fbf6e8'; x.lineWidth = 4; x.beginPath(); x.moveTo(-14, 15); x.lineTo(-10, 0); x.moveTo(14, 15); x.lineTo(10, 0); x.stroke(); x.strokeStyle = '#c8bda4'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-11, 54); x.lineTo(11, 54); x.stroke(); }
  else { x.fillStyle = '#0003'; x.fillRect(-34, 58, 68, 7); x.fillStyle = '#e8c050'; x.fillRect(-5, 57, 10, 9); }
  if (!white) { poly([-12, -1], [12, -1], [0, 14]); P2(O.fac === 'H' ? '#c23a22' : '#3a6fc0', 1.8); }
  x.translate(0, 1 + bob); x.rotate(tilt); if (f.ok) x.drawImage(f.c, -56.500, -97, 113, 113);
  if (soot > .02) { x.fillStyle = '#17110d'; for (const [a, b, r] of [[-9, -36, 7], [8, -24, 8], [-6, -20, 6], [10, -40, 5], [-1, -30, 6]]) { x.globalAlpha = Math.min(.72, soot * .8); oval(a, b, r, r * .8); x.fill(); } x.globalAlpha = 1; }
  x.restore();
}
function limb(a, b, bend, w, col, skin) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = [mx - dy / l * bend, my + dx / l * bend], line = (c, lw, p) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); p.forEach((k, i) => x[i ? 'lineTo' : 'moveTo'](...k)); x.stroke(); }, m = [lerp(e[0], b[0], .3), lerp(e[1], b[1], .3)];
  x.lineCap = x.lineJoin = 'round'; line(K, w + 4.600, [a, e, b]); line(skin, w - 1, [e, b]); line(col, w, [a, e, m]); oval(b[0], b[1], w * .62, w * .62); P2(skin, 1.8);
}
let skin = '#d9a477';
const handsTo = (dt, L0, R0, k = 15) => { for (const [h, t] of [[hand.L, L0], [hand.R, R0]]) { if (!h.x && !h.y) { h.x = t[0]; h.y = t[1]; } const r = 1 - Math.exp(-dt * k); h.x += (t[0] - h.x) * r; h.y += (t[1] - h.y) * r; } };
const heroBody = (X, Y, u) => { const ps0 = pose(); if (!fin) cookBody(X, Y, u, ps0); };   // pendant le final, il n'est plus à son poste : il est au comptoir (drawFin)
const fists = u => { for (const h of [hand.L, hand.R]) { oval(h.x, h.y, 6.500 * u, 6.500 * u); P2(skin, 1.8); } };
const arms = (X, Y, u, bl = 13, br = -13) => { if (fin) return; armsOf(X, Y, u, bl, br); };
const armsOf = (X, Y, u, bl, br) => { const c = O.tint || '#8a4a2a', w = 10.500 * u; limb([X - 28 * u, Y + 16 * u], [hand.L.x, hand.L.y], bl * u, w, c, skin); limb([X + 28 * u, Y + 16 * u], [hand.R.x, hand.R.y], br * u, w, c, skin); };
const pose = () => ({ bob: Math.sin(T * 2.2) * 1.1 - Math.abs(Math.sin(T * 9)) * st.cheer * 7 + st.nod * 5, tilt: Math.sin(T * 1.3) * .03 + Math.sin(T * 24) * st.no * .16 + st.look, soot: st.soot });

/* ---- cloche, plat et étoiles : le grand final ----
   Le héros sort de derrière le comptoir, pose la main sur le bouton de la cloche, la soulève à bout de bras, et le plat vient au premier plan. */
const BELL = .82, ZOOM = 1.16;   // la cloche se lève ; le plat s'avance pendant que le héros et le comptoir redescendent
function bell(X, Y, w, r) {   // X, Y : le bouton (c'est là que la main la tient)
  x.save(); x.translate(X, Y); x.rotate(r); x.translate(0, w * .5); x.beginPath(); x.moveTo(-w * .47, 0); x.bezierCurveTo(-w * .47, -w * .58, w * .47, -w * .58, w * .47, 0); x.closePath(); const g = x.createLinearGradient(-w * .47, 0, w * .47, 0); g.addColorStop(0, '#7f8b98'); g.addColorStop(.28, '#f6fbff'); g.addColorStop(.5, '#b9c4cf'); g.addColorStop(1, '#5f6b78'); P2(g, 2.6);
  x.strokeStyle = '#ffffffb0'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-w * .34, -w * .12); x.quadraticCurveTo(-w * .31, -w * .28, -w * .16, -w * .36); x.stroke(); rrect(-w * .5, -4, w, 7, 3.500); P2('#d8e0e8', 2); oval(0, -w * .47, 6, 6); P2('#e8c050', 2.2); x.restore();
}
function drawFin(dt) {
  const a = T - fin.t0, X = W / 2, Y = H * .56, dw = Math.min(W * .66, H * .92), ok = fin.ok, boom = a > BELL, c1 = fin.perfect ? '#ffd24a' : '#ff9d4a'; x.globalAlpha = cl(a * 4) * .66; x.fillStyle = '#0d0705'; x.fillRect(-12, -12, W + 24, H + 24); x.globalAlpha = 1;
  const tb = H * .8, hu = Math.min(1.15, (tb - 4) / (O.toque ? 194 : 180)), cw = 96 * hu, zm = ease(cl((a - ZOOM) / .34)), out = zm * zm, up0 = back(cl(a / .3), 1.1), lift = boom ? back(cl((a - BELL) / .2), 1.5) : 0;
  const ty = tb + (1 - ease(cl(a / .2))) * (H - tb + 30) + out * (H - tb + 40), hy = tb - 95 * hu + (1 - up0) * 200 * hu + out * 230 * hu, base = ty + 7;
  if (boom && ok) {
    const k = cl((a - BELL) * 4), R = Math.max(W, H) * .85; x.save(); x.translate(X, Y); x.rotate(T * .22); x.globalAlpha = .34 * k; x.fillStyle = c1; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * TAU / 14, i * TAU / 14 + .22); x.fill(); } x.restore(); x.globalAlpha = 1; halo(X, Y, dw * .85, c1 + 'aa', .8 * k);
  }
  const dx = X, dy = lerp(tb + 7 - cw * .2, Y, zm);
  if (boom && !fin.hit) {
    fin.hit = 1; jolt(ok ? 6 : 9); st.flash = fx ? (ok ? .4 : .2) : 0; if (ok) { sfx('bell'); sparks(dx, dy, 30, fin.perfect ? '#ffe27a' : '#ffb35a', 1.7); if (fx) O.keys?.forEach(k => { for (let j = 0; j < 2; j++) add({ k: 'i', o: spr(k), x: dx, y: dy - 10, vx: rb(-210, 210), vy: -rb(210, 370), g: 520, r: isF(k) ? 46 : 30, d: rb(1.3, 1.9), rot0: rr() * 6, vr: rb(-6, 6) }); }); }
    else { smoke(dx, dy, fx ? 34 : 8, '#26201d', 2.3); drops(dx, dy, 12, '#2a2422', 1.5); }
  }
  // le héros derrière son comptoir
  const on = out < 1, ant = boom ? 0 : cl((a - .46) / .36), jig = ant > 0 ? Math.sin(T * 58) * ant * 1.3 : 0, by = hy + (ant * 4 - lift * 5) * hu;
  if (on) {
    const ps = pose(); if (!boom) ps.bob = 0; cookBody(X, by, hu, ps);
    x.fillStyle = '#00000055'; x.fillRect(-12, ty - 3, W + 24, 4); const g = x.createLinearGradient(0, ty, 0, ty + 70); g.addColorStop(0, '#a8713c'); g.addColorStop(.22, '#8a5a30'); g.addColorStop(1, '#4e311a'); rrect(-14, ty, W + 28, H - tb + 60, 3); P2(g, 2.6); x.fillStyle = '#c98f52'; x.fillRect(-12, ty + 2, W + 24, 3); x.fillStyle = '#00000038'; x.fillRect(-12, ty + 17, W + 24, 3); for (let i = 1; i < 6; i++) x.fillRect(W * i / 6, ty + 20, 2, H);
  }
  // le plat : d'abord sur le comptoir, à sa vraie taille, puis au premier plan
  if (on) { oval(X, base, cw * .6, cw * .085); P2('#aeb8c2', 2.2); oval(X, base - 1.500, cw * .48, cw * .06); x.fillStyle = '#e4ebf2'; x.fill(); }
  const plat = () => {
    if (boom) {
      const w = lerp(cw * .92, dw, zm), wob = Math.sin(T * 2) * 2 * zm; x.globalAlpha = .45 * zm; x.fillStyle = '#000'; oval(X, Y + dw * .3, dw * .46, dw * .08); x.fill(); x.globalAlpha = 1; if (fin.eat) bites(X, Y + wob, dw); else put(dish(ok ? fin.id : '!'), dx, dy + wob, w, { r: Math.sin(T * 1.6) * .02 * zm });
      if (fx && rr() < dt * (ok ? 7 : 16)) smoke(dx + rb(-w * .25, w * .25), dy - w * .12, 1, ok ? '#ffffff' : '#26201d', 1.1); if (ok && fin.perfect && fx && rr() < dt * 9) add({ k: '*', x: X + rb(-dw * .6, dw * .6), y: Y + rb(-dw * .4, dw * .3), r: rb(4, 9), d: rb(.5, 1), c: '#fff2b0', vy: -10 });
    } else { dish(ok ? fin.id : '!'); if (a > .4) halo(X, base - 4, cw * .7, ok ? '#ffd24acc' : '#ff3a1acc', ant * .8); }
  };
  if (!zm) plat();
  // la cloche et les bras : une main la tient par le bouton, l'autre s'appuie sur le comptoir puis présente le plat
  if (on) {
    const kx = X, ky = base - 2 - cw * .5, reach = ease(cl((a - .24) / .2)), bx = lerp(kx, X + 66 * hu, lift) + jig, bY = lerp(ky, by - 40 * hu, lift); bell(bx, bY, cw, lift * .34 + jig * .008);
    const rest = [X + 52 * hu, by + 88 * hu]; hand.R.x = lerp(rest[0], bx, reach); hand.R.y = lerp(rest[1], bY - 2, reach) - Math.sin(reach * 3.14) * 12 * hu; const sw = Math.sin(T * 5) * 2; hand.L.x = lerp(X - 54 * hu, X - 62 * hu, lift); hand.L.y = lerp(by + 88 * hu, by + (ok ? 46 : 62) * hu + sw, lift); if (boom === false) hand.L.y = Math.min(hand.L.y, ty + 4);
    armsOf(X, by, hu, 12, lerp(-15, 12, lift)); if (!boom && ant > 0 && fx) { if (!ok && rr() < dt * 40) smoke(X + rb(-cw * .4, cw * .4), base - 4, 1, '#2a2320', .8); if (ok && rr() < dt * 34) sparks(X + rb(-cw * .4, cw * .4), base - 4, 1, '#ffd24a', .6); }
  }
  if (zm) plat();   // il passe devant tout le monde
  if (fin.stars) { const [n0, n1, t0] = fin.stars, z = 13; for (let i = 0; i < 3; i++) { const nw = i >= n0 && i < n1, u = cl((T - t0 - .3) / .26), sc = i < n0 ? 1 : nw ? lerp(3.6, 1, ease(u)) : 1, on = i < n0 || (nw && u > 0), sx = X + (i - 1) * 36, sy = 25 + (i === 1 ? -3 : 3); x.save(); x.translate(sx, sy); const star = r => { x.beginPath(); for (let j = 0; j < 10; j++) { const an = -Math.PI / 2 + j * TAU / 10, rr0 = j % 2 ? r * .46 : r; x.lineTo(Math.cos(an) * rr0, Math.sin(an) * rr0); } x.closePath(); }; star(z); P2('#2a1d14', 2.2); if (on) { x.globalAlpha = nw ? u : 1; x.scale(sc, sc); star(z); P2('#ffd24a', 2.2); x.fillStyle = '#fff6c8'; star(z * .45); x.fill(); } x.restore(); if (nw && u >= 1 && !fin.sHit) { fin.sHit = 1; jolt(6); sfx('coin'); sparks(sx, sy, 18, '#ffe27a', 1.2); } } }
}

// on croque dans le plat : cinq bouchées, et il n'en reste rien
let gob = null; const BITE = [[.82, .52, .17], [.18, .56, .17], [.6, .34, .2], [.36, .62, .2], [.5, .45, .9]];
function bites(X, Y, w) {
  const o = dish(fin.id), a = T - fin.eat.t0, n = Math.min(5, Math.floor(a / .2)); if (!o.ok) return; if (!gob) { gob = document.createElement('canvas'); gob.width = 600; gob.height = 450; }
  if (n !== fin.eat.n) { const g = gob.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 600, 450); g.drawImage(o.c, 0, 0, 600, 450); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { const [bx, by, r] = BITE[i]; g.beginPath(); for (let j = 0; j < 7; j++) { const an = j * TAU / 7; g.moveTo(bx * 600, by * 450); g.arc(bx * 600 + Math.cos(an) * r * 260, by * 450 + Math.sin(an) * r * 260, r * 240, 0, TAU); } g.fill(); } fin.eat.n = n; if (n) { const [bx, by] = BITE[n - 1]; sfx('munch'); jolt(5); drops(X + (bx - .5) * w, Y + (by - .5) * w * .75, 14, '#ffcf8a', 1.2); if (n === 5) { sfx('heal'); for (let i = 0; i < 18; i++) add({ k: i % 2 ? 'h' : '*', x: X + rb(-w * .4, w * .4), y: Y + rb(-w * .25, w * .25), vy: -rb(20, 70), r: rb(5, 10), d: rb(.6, 1.1), c: '#ffe27a' }); } } }
  if (n < 5) { const k = 1 + Math.sin(a * TAU / .2) * .05; x.drawImage(gob, -w * k / 2 + X, Y - w * .375 * k, w * k, w * .75 * k); }
}

/* ---- le gril ---- */
const gg = () => { const bw = Math.min(W * .6, 236), cx = W * .635; return { bw, cx, y: H - 40 - H * .09 }; };
function drawChef(dt) {
  const w = W * .27, X = 9 + w / 2, y0 = H * .2, y1 = H * .72, u = U() * .84; x.save(); rrect(X - w / 2, y0, w, y1 - y0, [w * .42, w * .42, 2, 2]); x.save(); x.clip(); const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#ffcf8a'); g.addColorStop(1, '#c8742e'); x.fillStyle = g; x.fillRect(X - w, y0, w * 2, y1); const tk = st.talk; cookBody(X, y1 - 47 * u + 4, u, { f: face(O.chef, ['toque']), white: true, bob: Math.sin(T * 2) * 1 - Math.abs(Math.sin(T * 11)) * tk * 3.4 - Math.abs(Math.sin(T * 9)) * st.cheer * 5, tilt: Math.sin(T * 5) * tk * .05 + Math.sin(T * 20) * st.no * .1 }); x.restore(); x.strokeStyle = K; x.lineWidth = 7.500; rrect(X - w / 2, y0, w, y1 - y0, [w * .42, w * .42, 2, 2]); x.stroke(); x.strokeStyle = '#8a5e36'; x.lineWidth = 4; x.stroke(); rrect(X - w / 2 - 5, y1 - 3, w + 10, 9, 2); P2('#a06c3c', 2.2); x.restore();
  // il parle : des ondes et une bulle, jamais le texte
  if (tk > .05) { const mx = X + w * .3, my = lerp(y0, y1, .44); x.strokeStyle = '#ffe9b0'; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const v = (T * 1.7 + i / 3) % 1; x.globalAlpha = tk * (1 - v); x.lineWidth = 2.6; x.beginPath(); x.arc(mx, my, 10 + v * 30, -.7, .7); x.stroke(); } x.globalAlpha = 1; }
}
function drawGrill(dt) {
  const { bw, cx, y } = gg(), u = U(), hx = cx + 4, hy = Math.max(y - 78 * u, 14 + (O.toque ? 92 : 74) * u), F = food, r = 26 * u, front = y + 15, hb = Math.max(20, H - y - 10); drawChef(dt); halo(cx, y, bw * .6, '#ff7a1eaa', .45 + st.heat * .55 + st.surge); heroBody(hx, hy, u);
  const fl = (st.heat * .55 + st.surge) * H * .34;
  // foyer : derrière, braises, grille, muret
  poly([cx - bw / 2, front], [cx - bw / 2 + 20, y - 15], [cx + bw / 2 - 20, y - 15], [cx + bw / 2, front]); P2('#170c08', 2.4);
  for (let i = 0; i < 26; i++) { const a = (i * .618) % 1, b = (i * .383) % 1, k = .5 + .5 * Math.sin(T * 2.4 + i * 1.7), X = lerp(cx - bw / 2 + 18, cx + bw / 2 - 18, a), Y = y - 9 + b * 20; x.fillStyle = mix('#5a1608', '#ffb03a', cl(k * .55 + st.heat * .5)); oval(X, Y, 8, 4.600); x.fill(); }
  fire(cx, y + 6, bw * .78, fl, 8);
  x.strokeStyle = K; x.lineCap = 'round'; for (let i = 0; i <= 11; i++) { const t = i / 11, a = lerp(cx - bw / 2 + 22, cx + bw / 2 - 22, t), b = lerp(cx - bw / 2 + 3, cx + bw / 2 - 3, t); x.lineWidth = 5; x.strokeStyle = K; x.beginPath(); x.moveTo(a, y - 15); x.lineTo(b, front); x.stroke(); x.lineWidth = 2.4; x.strokeStyle = mix('#8b949c', '#ff8a4a', st.heat * .55); x.stroke(); }
  // l'aliment
  const fw = Math.min(bw * .84, H * .84), J = F.j, fy = y - 9 - J * H * .4, sq = Math.cos(F.fl * Math.PI); const up = J > .02, meat = () => drawFood(cx, fy, fw * (1 - .14 * F.out), (Math.abs(sq) < .06 ? .06 : sq) * lerp(.82, 1, J), F.rot); if (!fin) { x.globalAlpha = .4 * (1 - J * .7) * (1 - F.out); x.fillStyle = '#000'; oval(cx, y + 3, fw * .42 * (1 - J * .3), 9); x.fill(); x.globalAlpha = 1; if (!up) meat(); }   // en l'air, il passe devant les bras (plus bas)
  if (fx && J < .02 && rr() < dt * (3 + st.heat * 7)) smoke(cx + rb(-fw * .35, fw * .35), y - 16, 1, F.burn > .4 ? '#3a302c' : '#ffffff', .8); if (fx && rr() < dt * (2 + st.heat * 9)) add({ k: 'e', x: cx + rb(-bw * .4, bw * .4), y: y - 4, vx: rb(-12, 12), vy: -rb(50, 130), r: rb(1, 2), d: rb(.5, 1.1), c: '#ffb04a' });
  rrect(cx - bw / 2 - 5, front - 2, bw + 10, 10, 3); P2('#a8988a', 2.4); rrect(cx - bw / 2, front + 7, bw, hb, 3); P2('#7a6a5e', 2.4); x.strokeStyle = '#00000040'; x.lineWidth = 1.8; x.beginPath(); for (let j = 0, Y = front + 8; Y < H; j++, Y += 13) { x.moveTo(cx - bw / 2 + 2, Y); x.lineTo(cx + bw / 2 - 2, Y); for (let X = cx - bw / 2 + (j % 2 ? 16 : 32); X < cx + bw / 2; X += 32) { x.moveTo(X, Y); x.lineTo(X, Y + 13); } } x.stroke();
  // bras et ustensiles
  const rest = Math.sin(T * 1.9) * 2, H0 = F.pose; handsTo(dt, H0?.L || [cx - bw * .38, y - 24 + rest], H0?.R || [cx + bw * .45, y - 30 - rest]); const ta = F.ta; if (!F.out) spatula(hand.R.x, hand.R.y, ta, u); arms(hx, hy, u); if (F.out && !fin) board(cx, fy + fw * .15, fw * .5, u); if (up && !fin) meat(); if (F.out && !fin) fists(u); if (F.ing && F.ingO) put(F.ingO, hand.L.x, hand.L.y - 16 * u, (isF(F.ing) ? 50 : 38) * u, { r: F.ingR || 0 });
}
// la planche sur laquelle le plat quitte le feu, tenue à deux mains
function board(X, Y, r, u) { oval(X, Y + 4 * u, r, 9 * u); P2('#6e4522', 2.6); oval(X, Y, r, 9 * u); P2('#c08a4e', 2.4); x.strokeStyle = '#00000030'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(X, Y, r * .72, 5.500 * u, 0, 0, TAU); x.stroke(); }
function spatula(X, Y, a, u) { if (fin) return; x.save(); x.translate(X, Y); x.rotate(a); x.scale(u, u); x.strokeStyle = K; x.lineCap = 'round'; x.lineWidth = 7; x.beginPath(); x.moveTo(14, 0); x.lineTo(-34, 0); x.stroke(); x.strokeStyle = '#a86a34'; x.lineWidth = 3.600; x.beginPath(); x.moveTo(14, 0); x.lineTo(-8, 0); x.stroke(); x.strokeStyle = '#c9d1d9'; x.beginPath(); x.moveTo(-8, 0); x.lineTo(-34, 0); x.stroke(); rrect(-64, -9, 32, 18, 4); P2('#d3dbe2', 2.2); x.strokeStyle = '#7a858f'; x.lineWidth = 2; x.beginPath(); for (const b of [-4, 0, 4]) { x.moveTo(-57, b); x.lineTo(-40, b); } x.stroke(); x.restore(); }
let pal = null, pg = null, palK = '';
function drawFood(X, Y, w, sy, rot) {
  const a = food.raw, b = food.cooked; if (!a.ok || !b.ok) return; const side = Math.cos(food.fl * Math.PI) > 0 ? 0 : 1, dn = cl(food.done * .9 + (food.marks ? .16 : 0)), mk = food.marks && (side ? food.marks & 1 : food.marks & 2), k = [food.id, dn.toFixed(2), mk, food.burn.toFixed(2)].join();
  if (!pal) { pal = document.createElement('canvas'); pal.width = 400; pal.height = 240; pg = pal.getContext('2d'); }
  if (k !== palK) { palK = k; pg.globalCompositeOperation = 'source-over'; pg.globalAlpha = 1; pg.clearRect(0, 0, 400, 240); pg.drawImage(a.c, 0, 0, 400, 240); pg.globalAlpha = dn; pg.drawImage(b.c, 0, 0, 400, 240); pg.globalCompositeOperation = 'source-atop'; if (mk) { pg.globalAlpha = .55; pg.strokeStyle = '#2a1206'; pg.lineWidth = 11; pg.lineCap = 'round'; pg.beginPath(); for (let i = 0; i < 6; i++) { pg.moveTo(96 + i * 38, 60); pg.lineTo(66 + i * 38, 180); } pg.stroke(); } if (food.burn > 0) { pg.globalAlpha = Math.min(.8, food.burn * .8); pg.fillStyle = '#140c08'; pg.fillRect(0, 0, 400, 240); } }
  x.save(); x.translate(X, Y); x.rotate(rot); x.scale(1, sy); x.drawImage(pal, -w / 2, -w * .3, w, w * .6); x.restore();
}

/* ---- le mortier ---- */
const mg = () => ({ cx: W * .5, y: H * .62, r: Math.min(H * .3, 74) });
function drawMortar(dt) {
  const { cx, y, r } = mg(), u = U() * .88, hy = Math.max(y - 72 * u, 14 + (O.toque ? 92 : 74) * u), M = mort, rx = r, ry = r * .27, ct = H * .885; heroBody(cx - 9 * u, hy, u);
  // le plan de travail et les bols
  const g = x.createLinearGradient(0, ct - 16, 0, H); g.addColorStop(0, '#b07a44'); g.addColorStop(1, '#6e4522'); x.fillStyle = g; x.fillRect(-4, ct - 16, W + 8, H); x.fillStyle = K; x.fillRect(-4, ct - 17, W + 8, 2.4); x.strokeStyle = '#00000026'; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(0, ct - 8 + i * 9); x.lineTo(W, ct - 9 + i * 9); } x.stroke();
  // mortier de pierre : l'arrière du bord, le contenu, puis l'avant
  x.globalAlpha = .4; x.fillStyle = '#000'; oval(cx, ct + 4, rx * .95, 9); x.fill(); x.globalAlpha = 1; const sh = M.sh * Math.sin(T * 60); x.save(); x.translate(sh, 0); oval(cx, y, rx, ry); P2('#8d877d', 2.6); oval(cx, y + 2, rx * .84, ry * .78); P2('#3b3631', 1.8);
  x.save(); x.beginPath(); x.rect(cx - rx * .84, y - H, rx * 1.68, H + 2); x.ellipse(cx, y + 2, rx * .84, ry * .78, 0, 0, Math.PI); x.clip(); if (M.lv > .02) { oval(cx, y + ry * (1.05 - M.lv * .75), rx * .8, ry * .72); P2(M.col, 1.6); x.fillStyle = '#ffffff30'; oval(cx - rx * .2, y + ry * (.95 - M.lv * .75), rx * .35, ry * .22); x.fill(); }
  if (M.o?.ok && M.sq < 1) { const w = (isF(M.k) ? 1.55 : 1.06) * rx * (1 + M.sq * .3); put(M.o, cx, y - rx * .34 * (1 - M.sq) + M.sq * 6 + M.dy, w, { sy: 1 - M.sq * .85, r: M.rot }); } x.restore();
  // le pilon passe devant le contenu, derrière le bord avant
  const pz = M.pz, pr = .5 + M.pa, len = 84 * u, px = cx + 4 * u + pz * 20 * u, tip = y + ry * .3 - pz * 38 * u, on = f => [px + Math.sin(pr) * len * f, tip - Math.cos(pr) * len * f]; x.save(); x.translate(px, tip); x.rotate(pr); x.lineCap = 'round'; x.beginPath(); x.moveTo(-9 * u, 0); x.quadraticCurveTo(-11 * u, -16 * u, -5.500 * u, -26 * u); x.lineTo(-5 * u, -len); x.quadraticCurveTo(0, -len - 7 * u, 5 * u, -len); x.lineTo(5.500 * u, -26 * u); x.quadraticCurveTo(11 * u, -16 * u, 9 * u, 0); x.quadraticCurveTo(0, 8 * u, -9 * u, 0); P2('#c08a4e', 2.4); x.strokeStyle = '#ffffff55'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-3 * u, -30 * u); x.lineTo(-2.500 * u, -len + 6); x.stroke(); x.restore();
  x.beginPath(); x.moveTo(cx - rx, y); x.bezierCurveTo(cx - rx * .98, y + r * .7, cx - rx * .62, ct, cx - rx * .5, ct + 5); x.lineTo(cx + rx * .5, ct + 5); x.bezierCurveTo(cx + rx * .62, ct, cx + rx * .98, y + r * .7, cx + rx, y); x.ellipse(cx, y, rx, ry, 0, 0, Math.PI); x.closePath(); const s = x.createLinearGradient(cx - rx, 0, cx + rx, 0); s.addColorStop(0, '#6b655c'); s.addColorStop(.3, '#c4bdb0'); s.addColorStop(.7, '#8d877d'); s.addColorStop(1, '#524c45'); P2(s, 2.6);
  x.strokeStyle = '#4d4740'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, y + r * .26, rx * .93, ry * .98, 0, .22, Math.PI - .22); x.stroke(); x.beginPath(); x.ellipse(cx, y + r * .38, rx * .87, ry * .95, 0, .22, Math.PI - .22); x.stroke(); for (let i = 0; i < 7; i++) { const a = lerp(.42, Math.PI - .42, i / 6), X = cx + Math.cos(a) * rx * .9, Y = y + r * .32 + Math.sin(a) * ry * .96; poly([X, Y - 4], [X + 4, Y], [X, Y + 4], [X - 4, Y]); x.fillStyle = '#5a544b'; x.fill(); } x.strokeStyle = '#ffffff38'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - rx * .72, y + r * .5); x.quadraticCurveTo(cx - rx * .62, y + r * .78, cx - rx * .5, y + r * .95); x.stroke(); x.restore();
  handsTo(dt, on(.5), on(.84), 40); arms(cx - 9 * u, hy, u, 15, -11);
  bowls(ct + 1);
}
const bowlAt = i => { const n = mort.bowls.length, half = Math.ceil(n / 2), l = i < half, m = mg(), a = l ? 8 : m.cx + m.r * .74, b = l ? m.cx - m.r * .74 : W - 8, c = l ? half : n - half, j = l ? i : i - half; return [lerp(a, b, (j + .5) / c), H * .885 + 1, Math.min((b - a) / c * .46, 21)]; };
function bowls(y) { mort.bowls.forEach((b, i) => { const [X, Y, r] = bowlAt(i), p = b.pop > 0 ? 1 + Math.sin(b.pop * 9) * .16 * b.pop : 1; b.pop = Math.max(0, b.pop - .016); x.save(); x.translate(X, Y); x.scale(p, 2 - p); x.globalAlpha = .35; x.fillStyle = '#000'; oval(0, r * .55, r, 4); x.fill(); x.globalAlpha = 1; if (b.full) { oval(0, -r * .36, r * .86, r * .5); P2(b.col, 1.8); } oval(0, -r * .3, r, r * .3); P2(b.full ? b.col : '#4a3a2c', 2); x.beginPath(); x.moveTo(-r, -r * .3); x.quadraticCurveTo(-r * .8, r * .6, 0, r * .62); x.quadraticCurveTo(r * .8, r * .6, r, -r * .3); x.ellipse(0, -r * .3, r, r * .3, 0, 0, Math.PI); P2(i === mort.i ? '#e8c890' : '#c9a57a', 2); x.restore(); const o = spr(b.k); if (b.full) put(o, X, Y - r * 1.15 - b.pop * 10, r * (isF(b.k) ? 1.9 : 1.35)); else put(o, X, Y - r * .42, r * (isF(b.k) ? 1.5 : 1), { a: i === mort.i ? .55 : .28 }); }); }

/* ---- le wok ---- */
const wg = () => ({ cx: W * .5, y: H * .6, r: Math.min(W * .29, H * .5) });
function drawWok(dt) {
  const { cx, y, r } = wg(), u = U(), hy = Math.max(y - 72 * u, 14 + (O.toque ? 92 : 74) * u), Wk = wok, ry = r * .2; Wk.tv += ((Wk.tT - Wk.t) * 160 - Wk.tv * 15) * dt; Wk.t += Wk.tv * dt; Wk.yv += (-Wk.dy * 190 - Wk.yv * 14) * dt; Wk.dy += Wk.yv * dt; heroBody(cx, hy, u); const wy = y + Wk.dy, fl = (.18 + st.heat * .7 + st.surge * 1.5) * H * .4;
  // le fourneau de terre cuite
  const ct = H * .94, f0 = y + r * .3; halo(cx, y + r * .3, r * 1.3, '#ff7a1eaa', .5 + st.surge); fire(cx, f0 + 12, r * 1.75, fl, 9); poly([cx - r * .74, f0], [cx + r * .74, f0], [cx + r * .56, ct + 14], [cx - r * .56, ct + 14]); const g = x.createLinearGradient(cx - r * .7, 0, cx + r * .7, 0); g.addColorStop(0, '#8a4222'); g.addColorStop(.35, '#d07a48'); g.addColorStop(1, '#75371c'); P2(g, 2.6); rrect(cx - r * .8, f0 - 4, r * 1.6, 9, 3); P2('#c8703e', 2.4); x.beginPath(); x.moveTo(cx - r * .27, ct + 14); x.lineTo(cx - r * .27, f0 + r * .32); x.quadraticCurveTo(cx, f0 + r * .1, cx + r * .27, f0 + r * .32); x.lineTo(cx + r * .27, ct + 14); x.closePath(); P2('#1a0c06', 2.2); x.save(); x.clip(); fire(cx, ct + 14, r * .5, H * .17 * (.7 + st.heat * .5), 4); x.restore(); x.strokeStyle = '#6a2f18'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx - r * .68, f0 + 13); x.lineTo(cx + r * .68, f0 + 13); x.stroke();
  x.save(); x.translate(cx, wy); x.rotate(Wk.t); // manche, fond, contenu, avant
  x.strokeStyle = K; x.lineCap = 'round'; x.lineWidth = 11; x.beginPath(); x.moveTo(r * .96, 0); x.lineTo(r * 1.3, -10); x.stroke(); x.strokeStyle = '#a86a34'; x.lineWidth = 6.500; x.stroke(); x.beginPath(); x.arc(-r - 5, -1, 8, 0, TAU); x.strokeStyle = K; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#7f858c'; x.lineWidth = 3; x.stroke();
  oval(0, 0, r, ry); P2('#5b6068', 2.6); oval(0, 2, r * .92, ry * .84); const ig = x.createRadialGradient(0, ry * .5, 2, 0, 0, r); ig.addColorStop(0, mix('#3a3d42', '#ff7a1e', st.surge * .6 + .12)); ig.addColorStop(1, '#26282c'); P2(ig, 0); if (Wk.oil > .02) { x.globalAlpha = .55 * Wk.oil; x.fillStyle = '#e8a83a'; oval(0, ry * .3, r * .62, ry * .5); x.fill(); x.globalAlpha = 1; }
  if (st.surge > .25) fire(0, ry * .6, r * 1.5, (st.surge - .2) * H * .42, 7);   // flambé
  const L1 = Wk.p.filter(p => !p.air).sort((a, b) => a.z - b.z); for (const p of L1) put(p.o, p.x, p.z * ry * .62 - p.w * .2, p.w, { r: p.rot });
  x.beginPath(); x.moveTo(-r, 0); x.bezierCurveTo(-r * .86, r * .42, -r * .4, r * .56, 0, r * .56); x.bezierCurveTo(r * .4, r * .56, r * .86, r * .42, r, 0); x.ellipse(0, 0, r, ry, 0, 0, Math.PI); x.closePath(); const s = x.createLinearGradient(-r, 0, r, 0); s.addColorStop(0, '#2c2f33'); s.addColorStop(.32, '#8a919a'); s.addColorStop(.6, '#4a4f55'); s.addColorStop(1, '#1f2124'); P2(s, 2.6); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 + st.surge * .4; x.strokeStyle = '#ff6a1e'; x.lineWidth = 5; x.beginPath(); x.moveTo(-r * .62, r * .46); x.quadraticCurveTo(0, r * .64, r * .62, r * .46); x.stroke(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.restore();
  // les morceaux en l'air
  for (const p of Wk.p) if (p.air) { p.vy += 760 * dt; p.x += p.vx * dt; p.h -= p.vy * dt; p.rot += p.vr * dt; if (p.vy > 0 && p.h <= 0) { p.air = false; p.h = 0; if (fx && rr() < .5) sparks(cx + p.x, wy, 2, '#ffd98a', .6); if (!Wk.snd || T - Wk.snd > .3) { Wk.snd = T; sfx('sizz'); } } else put(p.o, cx + p.x, wy + p.z * ry * .5 - p.h - p.w * .2, p.w, { r: p.rot }); }
  if (fx && rr() < dt * 6 && Wk.p.length) smoke(cx + rb(-r * .5, r * .5), wy - 6, 1, '#ffffff', .85); if (fx && rr() < dt * 9) add({ k: 'e', x: cx + rb(-r * .7, r * .7), y: f0, vx: rb(-20, 20), vy: -rb(60, 150), r: rb(1, 2), d: rb(.5, 1), c: '#ffb04a' });
  // bras : une main sur le manche, l'autre à la spatule
  const c = Math.cos(Wk.t), s1 = Math.sin(Wk.t), hR = [cx + r * 1.2 * c + 7 * s1, wy + r * 1.2 * s1 - 8 * c], st0 = Math.sin(T * 3.2) * r * .22; handsTo(dt, [cx - r * .56 + st0 * .5, wy - 24 * u], hR, 40); spatula(hand.L.x, hand.L.y, Math.PI * .5 + 1.9 + Math.sin(T * 3.2) * .14, u * .9); arms(cx, hy, u);
}

/* ---- la marmite ---- */
function drawPot(dt) {
  const p = pot, R = O.pot?.() || { x: W - 124, y: 0, w: 118, h: H }, cx = R.x + R.w / 2, r = Math.min(R.w * .46, 62), u = cl(R.h / 218, .62, 1.05), y = R.y + R.h - r * 1.62, ry = r * .27, hy = y - 62 * u; p.cx = cx; p.y = y; p.r = r; heroBody(cx, hy, u); const by = y + r * 1.4;
  halo(cx, by, r * 1.7, '#ff7a1eaa', .55 + st.heat * .4 + st.surge); fire(cx, by + 8, r * 1.9, (st.heat * .8 + .25 + st.surge) * r * .95, 7); x.strokeStyle = K; x.lineCap = 'round'; for (const [a, b] of [[-1, 1], [1, -1]]) { x.lineWidth = 12; x.strokeStyle = K; x.beginPath(); x.moveTo(cx + a * r * .85, by + 13); x.lineTo(cx + b * r * .35, by + 5); x.stroke(); x.strokeStyle = '#6e4522'; x.lineWidth = 7.500; x.stroke(); }
  x.save(); x.translate(cx + p.sh * Math.sin(T * 58), y); x.strokeStyle = K; x.lineWidth = 9; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * (r + 3), 10, 8, s > 0 ? -1.4 : 1.7, s > 0 ? 1.4 : 4.5); x.strokeStyle = K; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#8a9199'; x.lineWidth = 4.500; x.stroke(); }
  oval(0, 0, r, ry); P2('#6b7178', 2.6); oval(0, 2, r * .9, ry * .82); P2(p.col, 1.6); x.save(); oval(0, 2, r * .9, ry * .82); x.clip(); x.strokeStyle = '#ffffff2e'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 3, r * .55, ry * .42, 0, T * 1.5, T * 1.5 + 2.4); x.stroke(); x.restore();
  for (const f of p.fl) { const a = f.a + T * .7, X = Math.cos(a) * r * .56 * f.d, Y = Math.sin(a) * ry * .5 * f.d; f.in = Math.min(1, f.in + dt * 4); put(f.o, X, Y - f.w * .16 + Math.sin(T * 3 + f.a) * 1.4, f.w * back(f.in), { r: Math.sin(T * 1.8 + f.a) * .2 }); }
  for (const b of p.b) { b.t += dt * (1 + st.heat); const v = b.t % 1; x.globalAlpha = 1 - v; x.strokeStyle = '#ffffffcc'; x.lineWidth = 1.8; oval(b.x * r * .7, 2 + b.y * ry * .5, 2 + v * 5, 1.4 + v * 3); x.stroke(); } x.globalAlpha = 1;
  x.beginPath(); x.moveTo(-r, 0); x.bezierCurveTo(-r * 1.12, r * .9, -r * .7, r * 1.32, 0, r * 1.32); x.bezierCurveTo(r * .7, r * 1.32, r * 1.12, r * .9, r, 0); x.ellipse(0, 0, r, ry, 0, 0, Math.PI); x.closePath(); const s = x.createLinearGradient(-r, 0, r, 0); s.addColorStop(0, '#2b2e33'); s.addColorStop(.3, '#737a83'); s.addColorStop(.62, '#474c53'); s.addColorStop(1, '#1e2023'); P2(s, 2.6); x.strokeStyle = '#ffffff30'; x.lineWidth = 6; x.beginPath(); x.moveTo(-r * .74, r * .42); x.quadraticCurveTo(-r * .72, r * .82, -r * .42, r * 1.06); x.stroke(); x.restore();
  if (fx && rr() < dt * (3 + st.heat * 7)) smoke(cx + rb(-r * .5, r * .5), y - 6, 1, st.soot > .4 ? '#3a302c' : '#ffffff', .8);
  // la louche tourne dans la marmite
  const a = T * (1.5 + st.surge * 2), lx = cx + Math.cos(a) * r * .5, ly = y + Math.sin(a) * ry * .4; handsTo(dt, [cx - r * 1.02, y + 2], [cx + 13 * u + Math.cos(a) * 9, hy + 31 * u + Math.sin(a) * 2], 20); if (fin) return; x.strokeStyle = K; x.lineCap = 'round'; x.lineWidth = 7.500; x.beginPath(); x.moveTo(hand.R.x + 3, hand.R.y - 9); x.lineTo(lx, ly); x.stroke(); x.strokeStyle = '#c08a4e'; x.lineWidth = 4; x.stroke(); arms(cx, hy, u, 14, -15);
}

/* ---- accueil : le garde-manger, et l'auberge ---- */
function drawHome(dt) {
  const u = cl(H / 178, .66, 1.1), hx = W * .425, ct = H * .8, hy = ct - 62 * u, cx = W * .155, r = Math.min(W * .1, 38), cy = ct - r * .2; const ps0 = pose(); cookBody(hx, hy, u, ps0);
  // la marmite du coin, au feu
  halo(cx, ct, r * 2.4, '#ff7a1eaa', .8); fire(cx, ct + 14, r * 1.7, r * .9, 5); x.save(); x.translate(cx, cy - r * .7); oval(0, 0, r, r * .27); P2('#6b7178', 2.4); oval(0, 1.500, r * .88, r * .2); P2('#c8702a', 1.4); for (let i = 0; i < 4; i++) { const v = (T * .9 + i * .27) % 1; x.globalAlpha = 1 - v; x.strokeStyle = '#ffe9c0'; x.lineWidth = 1.6; oval((i - 1.500) * r * .36, 1, 2 + v * 4, 1.200 + v * 2); x.stroke(); } x.globalAlpha = 1; x.beginPath(); x.moveTo(-r, 0); x.bezierCurveTo(-r * 1.1, r * .8, -r * .6, r * 1.1, 0, r * 1.1); x.bezierCurveTo(r * .6, r * 1.1, r * 1.1, r * .8, r, 0); x.ellipse(0, 0, r, r * .27, 0, 0, Math.PI); P2('#474c53', 2.4); x.strokeStyle = '#ffffff30'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-r * .7, r * .34); x.quadraticCurveTo(-r * .66, r * .7, -r * .34, r * .86); x.stroke(); x.restore(); if (fx && rr() < dt * 4) smoke(cx + rb(-9, 9), cy - r * .8, 1, '#ffffff', .8);
  // les plats prêts, sur l'étagère
  const S = O.stock || [], per = 3, sw = W * .365 / per; if (!S.length) { x.globalAlpha = .3; for (let i = 0; i < 6; i++) { oval(W * .61 + sw * (i % 3 + .5), H * (i < 3 ? .42 : .72) - 4, sw * .34, 4.500); P2('#d8c8a8', 1.500); } x.globalAlpha = 1; } S.slice(0, 6).forEach((id, i) => { const X = W * .61 + sw * (i % per + .5), Y = H * (i < per ? .42 : .72), b = trays?.id === id ? Math.max(0, 1 - (T - trays.t0) * 1.300) : 0; put(dish(id), X, Y - sw * .345 - Math.abs(Math.sin(b * 9)) * b * 14, sw * .98); });
  const g = x.createLinearGradient(0, ct, 0, H); g.addColorStop(0, '#b07a44'); g.addColorStop(1, '#6e4522'); x.fillStyle = g; x.fillRect(W * .285, ct, W, H); x.fillStyle = K; x.fillRect(W * .285, ct - 1.500, W, 2.600); x.fillRect(W * .285, ct, 2.400, H);
  if (meal) { const a = T - meal.t0, n = Math.min(5, Math.floor(a / .3)); if (a > 2) { meal = null; st.cheer = 0; } else { if (n > meal.n) { meal.n = n; st.nod = 1; sfx('munch'); drops(hx, ct - 12, 5, '#ffcf8a', .7); if (n === 5) { st.cheer = 1; for (let i = 0; i < 9; i++) add({ k: '*', x: hx + rb(-44, 44), y: hy - rb(0, 60) * u, r: rb(5, 9), d: rb(.6, 1.1), c: '#ffe27a', vy: -22 }); } } const w = 92 * u, o = dish(meal.id); if (o.ok && n < 5) { x.save(); x.beginPath(); x.rect(hx - w, ct - w, w * (1.5 - n * .2), w * 1.4); x.clip(); put(o, hx, ct - w * .3, w); x.restore(); } handsTo(dt, [hx - 24 * u, ct - 10], [hx + 13 * u, n < 5 ? lerp(ct - 14, hy - 12 * u, .5 + .5 * Math.sin(a * TAU / .3)) : ct - 12], 26); arms(hx, hy, u); return; } }
  // il émince une carotte, par petites rafales
  const cyc = (T * .28) % 1, chop = cyc < .55 ? Math.abs(Math.sin(T * 11)) : 0, kx = hx + 14 * u - (cyc < .55 ? cyc * 40 * u : 0); rrect(hx - 44 * u, ct - 4, 88 * u, 7, 3); P2('#dcb27a', 2); put(spr('carrot'), hx - 12 * u, ct - 12 * u, 40 * u, { r: .8 }); for (let i = 0; i < 4; i++) { oval(hx + (20 + i * 6) * u, ct - 6 - (i % 2) * 2, 4.600 * u, 3 * u); P2('#ff8a2a', 1.500); } handsTo(dt, [hx - 28 * u, ct - 11 * u], [kx + 15 * u, ct - (15 + chop * 11) * u], 40);
  x.save(); x.translate(hand.R.x, hand.R.y); x.rotate(.08 - chop * .1); poly([-3 * u, 1], [-34 * u, 3 * u], [-32 * u, 13 * u], [-3 * u, 9 * u]); P2('#dfe6ec', 2); x.restore(); arms(hx, hy, u); if (chop > .96 && fx && rr() < .3) add({ k: 'g', x: kx - 6, y: ct - 8, vx: rb(10, 50), vy: -rb(40, 90), g: 420, r: 2, d: .7, c: '#ff8a2a', fl: ct - 2 });
}
function drawInn(dt) {
  const C = O.guests || [], n = C.length, u = cl(H / 190, .6, .95) * (n > 4 ? .86 : 1), bt = H * .74, y = bt - 38 * u, kx = W * .115; cookBody(kx, bt - 46 * u, u, { f: face(O.keeper, []), tint: '#7a4a2a', apron: true, bob: Math.sin(T * 2) * 1 });
  C.forEach((o, i) => { const X = lerp(W * .235, W * .985, (i + .5) / n), hop = o.done === 2 ? -Math.abs(Math.sin(T * 5 + i)) * 4 : 0, sad = o.done === 1; cookBody(X, y + (sad ? 6 * u : 0), u * .92, { f: face(o.who, []), tint: o.tint, bob: hop + Math.sin(T * 1.7 + i) * 1, tilt: sad ? .12 : Math.sin(T * 1.1 + i * 2) * .04 }); });
  const g = x.createLinearGradient(0, bt, 0, H); g.addColorStop(0, '#a86f3c'); g.addColorStop(.2, '#7a4c26'); g.addColorStop(1, '#4a2c14'); x.fillStyle = g; x.fillRect(-4, bt, W + 8, H); x.fillStyle = K; x.fillRect(-4, bt - 1.500, W + 8, 2.600); x.fillRect(-4, bt + 9, W + 8, 2); x.fillStyle = '#c99256'; x.fillRect(-4, bt + 1.500, W + 8, 3); x.strokeStyle = '#0000003a'; x.lineWidth = 2; x.beginPath(); for (let X = 18; X < W; X += 34) { x.moveTo(X, bt + 12); x.lineTo(X, H); } x.stroke();
  C.forEach((o, i) => { const X = lerp(W * .235, W * .985, (i + .5) / n), w = Math.min(W * .74 / n * .86, 74), D = dish(o.d); if (o.done === 2) { put(D, X, bt - w * .24, w); if (fx && rr() < dt * 2) smoke(X, bt - w * .5, 1, '#ffffff', .6); const v = (T * .6 + i * .3) % 1; x.save(); x.translate(X + 17 * u, y - 62 * u - v * 14); x.globalAlpha = 1 - v; x.scale(.8, .8); x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-16, -2, -8, -13, 0, -5); x.bezierCurveTo(8, -13, 16, -2, 0, 9); P2('#ff5a4a', 2); x.restore(); }
    else if (o.done === 1) { oval(X, bt - 3, w * .34, 5); P2('#d8c8a8', 1.8); const cy = y - 76 * u + Math.sin(T * 2 + i) * 2; x.fillStyle = '#4a4650'; for (const [a, b, r] of [[-9, 2, 7], [0, -2, 9], [10, 2, 7]]) { oval(X + a, cy + b, r, r * .8); x.fill(); } x.strokeStyle = '#8fc0e8'; x.lineWidth = 1.8; x.beginPath(); for (let j = -1; j < 2; j++) { const v = (T * 1.6 + j * .4 + 1) % 1; x.moveTo(X + j * 7, cy + 9 + v * 8); x.lineTo(X + j * 7 - 2, cy + 14 + v * 8); } x.stroke(); }
    else { rrect(X - 7, bt - 15, 13, 15, 2); P2('#c89a5a', 1.8); x.fillStyle = '#fff6e0'; oval(X - .5, bt - 15, 7, 3.4); P2('#fff6e0', 1.6); const bx = X, by = Math.max(27, y - 77 * u) + Math.sin(T * 2.2 + i * 1.7) * 1.8, bw = Math.min(46, w * .86); rrect(bx - bw / 2, by - 14, bw, 27, 9); P2('#fffaf0', 2); poly([bx - 4, by + 12], [bx + 5, by + 12], [bx, by + 20]); P2('#fffaf0', 0); x.strokeStyle = K; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 4, by + 13); x.lineTo(bx, by + 20); x.lineTo(bx + 5, by + 13); x.stroke(); put(D, bx, by - 1, Math.min(34, bw * .8)); } });
}
/* ---- l'infirmerie ---- */
const PATS = { A: [['human', 'm', 'Blessé A1'], ['dwarf', 'm', 'Blessé A2'], ['nightelf', 'f', 'Blessé A3'], ['gnome', 'f', 'Blessé A4'], ['human', 'f', 'Blessé A5']], H: [['orc', 'm', 'Blessé H1'], ['tauren', 'm', 'Blessé H2'], ['troll', 'f', 'Blessé H3'], ['undead', 'm', 'Blessé H4'], ['orc', 'f', 'Blessé H5']] };
const PTINT = ['#8a5a3a', '#4a6a8a', '#6a7a3a', '#7a3a5a', '#5a5a6a'];
function drawAid(dt) {
  const u = cl(H / 206, .72, 1.05), ct = H * .82, w = ward, lx = W * .61, ly = 27; // lanterne
  x.strokeStyle = '#2a1d12'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(lx, 12); x.lineTo(lx, ly); x.stroke(); halo(lx, ly + 8, 74, '#ffcf7acc', (O.time === 'day' ? .4 : .85) + Math.sin(T * 8) * .04); rrect(lx - 5, ly, 10, 14, 2); P2('#ffe2a0', 1.8); x.fillStyle = '#4a4f55'; x.fillRect(lx - 7, ly - 3, 14, 3.600); x.fillRect(lx - 7, ly + 13, 14, 3);
  // deux lits, un blessé par erreur à soigner
  w.beds.forEach((b, i) => {
    const X = W * (.335 + i * .235), y = ct - 6 + i * 2, bu = u * .74, bw = 62 * u, up = b.k === 'well'; if (up && T - b.t0 > 3.2) { b.k = b.next; b.t0 = T; }
    rrect(X - bw * .5, y - 46 * u, bw, 40 * u, [7, 7, 0, 0]); P2('#7a5230', 2.2); x.strokeStyle = '#4e3018'; x.lineWidth = 1.8; x.beginPath(); for (const a of [-.25, 0, .25]) { x.moveTo(X + bw * a, y - 45 * u); x.lineTo(X + bw * a, y - 20 * u); } x.stroke();
    rrect(X - bw * .36, y - 36 * u, bw * .72, 17 * u, 7); P2('#fffaf0', 2);
    if (b.k !== 'empty') { const a = T - b.t0, hop = up ? -Math.abs(Math.sin(a * 7)) * 9 * Math.max(0, 1 - a / 3) : 0, hurt = b.k === 'hurt'; if (up && !b.fx && a > .1) { b.fx = 1; sfx('heal'); for (let j = 0; j < (fx ? 16 : 4); j++) add({ k: j % 3 ? '*' : 'h', x: X + rb(-26, 26) * u, y: y - rb(20, 66) * u, vy: -rb(16, 46), r: rb(4, 8), d: rb(.7, 1.4), c: j % 2 ? '#a8ffb8' : '#ffe27a' }); } if (up) halo(X, y - 40 * u, 60 * u, '#7fffa0aa', cl(1.4 - a) * .9);
      x.save(); x.beginPath(); x.rect(X - bw * 2, -20, bw * 4, y + 20); x.clip(); cookBody(X, y - 27 * u + hop + (up ? -9 * u : 0), bu, { f: face(b.who, hurt || (up && a < .25) ? ['plaster'] : []), tint: b.tint, bob: Math.sin(T * (hurt ? 1.5 : 3) + i) * 1.4, tilt: hurt ? .1 * (i ? 1 : -1) + Math.sin(T * 1.2 + i) * .03 : 0 }); x.restore();
      if (hurt && fx) { const v = (T * .5 + i * .45) % 1; if (v < .45) { const s = Math.sin(v / .45 * Math.PI), hx = X + (i ? -23 : 23) * u, hy = y - 78 * u; x.strokeStyle = '#ff5a46'; x.lineWidth = 2.6; x.lineCap = 'round'; x.globalAlpha = s; x.beginPath(); for (const an of [-.9, -.2, .5]) { const q1 = i ? Math.PI - an : an; x.moveTo(hx + Math.cos(q1) * 4, hy + Math.sin(q1) * 4); x.lineTo(hx + Math.cos(q1) * (7 + s * 6), hy + Math.sin(q1) * (7 + s * 6)); } x.stroke(); x.globalAlpha = 1; } } }
    x.beginPath(); x.moveTo(X - bw * .5, y + 6 * u); x.lineTo(X - bw * .5, y - 13 * u); x.quadraticCurveTo(X, y - (b.k === 'empty' ? 17 : 24) * u, X + bw * .5, y - 13 * u); x.lineTo(X + bw * .5, y + 6 * u); x.closePath(); P2(O.fac === 'H' ? '#a83a2a' : '#3a6fb0', 2.4); x.beginPath(); x.moveTo(X - bw * .5, y - 13 * u); x.quadraticCurveTo(X, y - (b.k === 'empty' ? 17 : 24) * u, X + bw * .5, y - 13 * u); x.lineTo(X + bw * .5, y - 6 * u); x.quadraticCurveTo(X, y - (b.k === 'empty' ? 10 : 16) * u, X - bw * .5, y - 6 * u); x.closePath(); P2('#fffaf0', 2); x.fillStyle = '#5a3a20'; x.fillRect(X - bw * .5, y + 6 * u, 5, 10 * u); x.fillRect(X + bw * .5 - 5, y + 6 * u, 5, 10 * u);
  });
  // le docteur ; quand tout le monde va bien, il boit son thé
  const dx = W * .115, dy = ct - 46 * u + 12, calm = w.beds.every(b => b.k === 'empty'), sip = calm ? cl(Math.sin(T * .9) * 2 - .6) : 0; cookBody(dx, dy, u * .98, { f: face(O.doc, ['mirror']), white: true, bob: Math.sin(T * 1.9), tilt: calm ? -sip * .08 : .05 + Math.sin(T * .8) * .05 });
  const hx = dx + 20 * u, hy = lerp(dy + 36 * u, dy - 8 * u, sip); if (calm) { limb([dx + 27 * u, dy + 16 * u], [hx, hy + 5 * u], -13 * u, 10 * u, '#f6f0e2', w.dskin); rrect(hx - 7 * u, hy - 8 * u, 13 * u, 11 * u, 3); P2('#6fa8c8', 2); if (fx && rr() < dt * 3) smoke(hx, hy - 10 * u, 1, '#ffffff', .5); }
  else { limb([dx + 27 * u, dy + 16 * u], [dx + 41 * u, dy + 30 * u + Math.sin(T * 2.4) * 3], -8 * u, 10 * u, '#f6f0e2', w.dskin); const kx = dx + 43 * u, ky = dy + 24 * u + Math.sin(T * 2.4) * 3; x.save(); x.translate(kx, ky); x.rotate(.7); rrect(-4, -17, 8, 20, 2); P2('#7fe0a0', 1.8); rrect(-6, 2, 12, 4, 1); P2('#dfe6ec', 1.6); x.fillStyle = '#dfe6ec'; x.fillRect(-1, -25, 2, 9); x.restore(); }
  // la table et le héros
  const tx0 = W * .665, hx0 = W * .855, hy0 = ct - 57 * u; const ps0 = pose(); cookBody(hx0, hy0, u, { ...ps0, f: face(O.hero, []), apron: true }); const tg = x.createLinearGradient(0, ct, 0, H); tg.addColorStop(0, '#b98350'); tg.addColorStop(1, '#6e4522'); x.fillStyle = tg; x.fillRect(tx0, ct, W, H); x.fillStyle = K; x.fillRect(tx0, ct - 1.500, W, 2.600); x.fillRect(tx0, ct, 2.400, H); x.fillStyle = '#ffffff26'; x.fillRect(tx0 + 2, ct + 2, W, 2.400);
  drawBandage(hx0, hy0, ct, u, dt);
}
// Un bandage se fabrique : on déroule l'étoffe, on la coupe, on la roule, et le rouleau saute au milieu de la tente
function drawBandage(hx, hy, ct, u, dt) {
  const j = ward.job, a = j ? T - j.t0 : 0, c = j?.col?.[0] || '#f6eedb', d = j?.col?.[1] || '#cfc0a0', w = 78 * u, x0 = hx - w * .62, y = ct - 2, W1 = 8 * u; let L0 = [hx - 25 * u, ct - 10 * u], R0 = [hx + 22 * u, ct - 10 * u];
  const strip = (l, r) => { poly([l, y - W1], [r, y - W1], [r + 5, y + 3], [l - 5, y + 3]); P2(c, 2); x.strokeStyle = d; x.lineWidth = 1.4; x.beginPath(); x.moveTo(l + 3, y - W1 * .35); x.lineTo(r, y - W1 * .35); x.stroke(); }, wheel = (X, r, rot) => { oval(X, y - r + 2, r, r); P2(c, 2.2); x.strokeStyle = d; x.lineWidth = 1.8; x.beginPath(); for (let i = 0; i < 26; i++) { const an = rot + i * .5, q1 = r * .85 * i / 26; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(an) * q1, y - r + 2 + Math.sin(an) * q1); } x.stroke(); };
  if (!j || a > 1.95) { const t = Math.sin(T * 2.2); strip(x0 + 10, hx + 6 * u); wheel(hx + 10 * u, 9.500 * u, T * 1.4); L0 = [hx - 26 * u, ct - 9 * u]; R0 = [hx + 14 * u + t * 3, ct - 19 * u - Math.abs(t) * 2]; }
  else if (a < .34) { const v = ease(a / .34); strip(x0, lerp(x0 + 8, x0 + w, v)); L0 = [x0 + 4, ct - 9 * u]; R0 = [lerp(x0 + 8, x0 + w, v), ct - 11 * u - Math.sin(v * 3.14) * 12]; }
  else if (a < .78) { const v = (a - .34) / .44, sx = lerp(x0, x0 + w, v), op = Math.abs(Math.sin(a * 24)) * .5; strip(x0, x0 + w); x.strokeStyle = K; x.lineWidth = 2; x.setLineDash([5, 3]); x.beginPath(); x.moveTo(x0, y - 3); x.lineTo(sx, y - 3); x.stroke(); x.setLineDash([]); if (j.s < 2 && v > j.s * .5) { j.s++; sfx('snip'); } L0 = [x0 + 2, ct - 9 * u]; R0 = [sx + 19 * u, ct - 15 * u]; x.save(); x.translate(sx + 8 * u, y - 7 * u); for (const s of [-1, 1]) { x.save(); x.rotate(s * op * .6); poly([-17 * u, s * 1.4], [3 * u, -s * 2.4], [3 * u, s * 2.4]); P2('#dfe6ec', 1.6); x.restore(); } x.restore(); }
  else if (a < 1.14) { const v = ease((a - .78) / .36), X = lerp(x0 + w, x0 + w * .34, v); if (v < .94) strip(x0, X); wheel(X, lerp(3, 14, v) * u, -v * 14); L0 = [x0 + 3 - v * 8, ct - 9 * u]; R0 = [X + 8 * u, ct - 22 * u * (.6 + v * .4)]; if (!j.r) { j.r = 1; sfx('cloth'); } }
  if (ward.cheer > 0) { ward.cheer -= dt; R0 = [hx + 32 * u, hy - 28 * u + Math.sin(T * 13) * 3]; }
  handsTo(dt, L0, R0, 34); arms(hx, hy, u);
  if (j && a >= 1.14 && a < 2.05) {
    const v = a - 1.14, X = W * .47, Y = H * .48, s = back(cl(v / .3)), out = cl((v - .66) / .25), z = H * .5; if (!j.hit) { j.hit = 1; ward.cheer = .8; st.flash = fx ? .28 : 0; jolt(4); sparks(X, Y, j.n > 1 ? 34 : 20, j.n > 1 ? '#d8a8ff' : '#ffe27a', 1.4); }
    const c1 = j.n > 1 ? '#c9a0ff' : '#ffd24a'; x.save(); x.globalAlpha = .5 * (1 - out) * cl(v * 6); x.fillStyle = '#0d0705'; x.fillRect(-10, -10, W + 20, H + 20); x.translate(X, Y); x.rotate(T * .4); x.globalAlpha = .4 * (1 - out) * cl(v * 5); x.fillStyle = c1; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, W, i * TAU / 12, i * TAU / 12 + .25); x.fill(); } x.restore(); halo(X, Y, z, c1 + 'cc', (1 - out) * .9);
    for (let i = 0; i < j.n; i++) put(roll(j.id), X + (j.n > 1 ? (i ? 1 : -1) * z * .46 : 0), Y + out * out * H * .8 + Math.sin(T * 3 + i) * 2, z * s * (1 - out * .4), { r: (1 - s) * 2 + Math.sin(T * 2.4 + i) * .07, a: 1 - out * .6 });
  }
  if (j && a > 2.1) ward.job = null;
}
/* ---- entre deux boss : le bandage s'enroule autour du héros ---- */
function drawWrap(dt) {
  const w = wrapd, a = T - w.t0, X = W / 2, u = 1.3, Y = H * .56, k = ['#fbf4e2', '#d8c9a4']; x.globalAlpha = cl(a * 6) * cl((1.75 - a) * 5); const gl = cl((a - .95) * 4); halo(X, Y - 20, 130, '#6fff9acc', gl * (1 - cl((a - 1.3) * 2.2)) + .12);
  if (a > .95 && !w.hit) { w.hit = 1; for (let i = 0; i < 26; i++) add({ k: i % 3 ? '*' : 'h', x: X + rb(-70, 70), y: Y + rb(-90, 40), vy: -rb(24, 80), r: rb(5, 10), d: rb(.6, 1.1), c: i % 2 ? '#a8ffb8' : '#ffe27a' }); }
  const hop = a > .95 ? -Math.abs(Math.sin((a - .95) * 8)) * 9 * Math.max(0, 1 - (a - .95) * 1.6) : 0; cookBody(X, Y + hop, u, { f: face(O.hero, []), apron: false, bob: 0, tilt: a < .95 ? Math.sin(T * 17) * .035 : 0 });
  const S1 = [[[-23, -52], [2, -62], [24, -47]], [[24, -41], [0, -51], [-23, -43]], [[-34, 26], [0, 44], [33, 12]], [[34, 26], [0, 50], [-33, 34]], [[-34, 44], [0, 62], [34, 40]]]; x.save(); x.translate(X, Y + hop); x.scale(u, u); x.lineCap = 'butt'; S1.forEach((s, i) => { const v = cl((a - .06 - i * .17) / .2); if (v <= 0) return; const l = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) + Math.hypot(s[2][0] - s[1][0], s[2][1] - s[1][1]); for (const [c, lw] of [[K, 12.500], [k[0], 9], [k[1], 1.4]]) { x.strokeStyle = c; x.lineWidth = lw; x.setLineDash([l * v, 999]); x.beginPath(); x.moveTo(...s[0]); x.quadraticCurveTo(s[1][0], s[1][1] + (i < 2 ? -3 : 3), ...s[2]); x.stroke(); } if (v < 1 && i !== w.i) { w.i = i; if (i % 2 === 0) sfx('cloth'); } if (v < 1) { x.setLineDash([]); const px = lerp(s[0][0], s[2][0], v), py = lerp(lerp(s[0][1], s[1][1], v), lerp(s[1][1], s[2][1], v), v); put(roll(w.id), px, py, 34, { r: v * 6 }); } }); x.setLineDash([]); x.restore();
  if (gl > 0) { x.save(); x.translate(X + 17 * u, Y - 54 * u + hop); const s = back(gl); x.scale(s, s); heart(0, 0, .78); P2('#e8463a', 2); x.restore(); } x.globalAlpha = 1;
}
const SC = { grill: drawGrill, mortar: drawMortar, wok: drawWok, pot: drawPot, home: drawHome, inn: drawInn, aid: drawAid, wrap: drawWrap };

/* ---- une image ---- */
function frame(now) {
  if (!cv?.isConnected) { run = false; return; } requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt; if (el.clientWidth !== W || el.clientHeight !== H) size(); if (!W || !H) return;
  for (let i = tasks.length - 1; i >= 0; i--) if (T >= tasks[i].at) { const f = tasks[i].f; tasks.splice(i, 1); f(); }
  for (let i = tw.length - 1; i >= 0; i--) { const w = tw[i], u = cl((T - w.t0) / w.d); w.f(u); if (u >= 1) { tw.splice(tw.indexOf(w), 1); w.end?.(); } }
  st.heat += (st.heatT - st.heat) * Math.min(1, dt * 4); st.shake *= Math.exp(-dt * 9); st.flash *= Math.exp(-dt * 6); st.surge *= Math.exp(-dt * 3.2); st.no *= Math.exp(-dt * 4); st.nod *= Math.exp(-dt * 11); st.talk += (st.talkT - st.talk) * Math.min(1, dt * 12); st.look += (st.lookT - st.look) * Math.min(1, dt * 10); if (!fin && !meal) st.cheer *= Math.exp(-dt * 2.2); if (mort) mort.sh *= Math.exp(-dt * 12); if (pot) pot.sh *= Math.exp(-dt * 9);
  x.setTransform(q, 0, 0, q, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.save(); if (st.shake > .2) x.translate(Math.sin(T * 71) * st.shake, Math.cos(T * 59) * st.shake * .7);
  if (L.bg) x.drawImage(L.bg, -6, -4, W + 12, H + 8); else x.clearRect(-20, -20, W + 40, H + 40); if (!(fin && T - fin.t0 > ZOOM + .34)) SC[mode]?.(dt); else { x.fillStyle = '#0006'; x.fillRect(0, 0, W, H); }
  if (fin) drawFin(dt); parts(dt); x.restore();
  if (st.flash > .02) { x.globalAlpha = Math.min(1, st.flash); x.fillStyle = fin && !fin.ok ? '#ff5a2a' : '#fff6dc'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
}
function size() { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; hand.L.x = hand.L.y = hand.R.x = hand.R.y = 0; build(); }

/* ---- ce que prof.js appelle ---- */
export const kitchen = {
  // o : mode, héros (race, sexe, camp, couleur, tablier, toque), chef, plat, ingrédients, heure du jour…
  mount(node, o) {
    if (!node) return; el = node; O = o; mode = o.mode; fx = !o.still && !matchMedia('(prefers-reduced-motion:reduce)').matches; skin = bust(o.hero, o.hero.name).skin; tasks = []; tw = []; ps = []; fin = null; meal = null; trays = null; ward = wrapd = null; Object.assign(st, { shake: 0, flash: 0, heat: .5, heatT: .5, surge: 0, soot: 0, talk: 0, talkT: 0, cheer: 0, no: 0, nod: 0, look: 0, lookT: 0 });
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'kitcv'; cv.setAttribute('aria-hidden', 'true'); x = cv.getContext('2d'); } node.prepend(cv);
    food = mort = wok = pot = null; o.keys?.forEach(spr); if (o.dish) dish(o.dish.id);
    if (mode === 'grill') food = { id: o.dish.id, raw: img('g0' + o.dish.id, 200, 120, 2, () => grillSVG(o.dish, 0)), cooked: img('g1' + o.dish.id, 200, 120, 2, () => grillSVG(o.dish, 1)), done: 0, marks: 0, burn: 0, j: 0, fl: 0, rot: 0, ta: .16, out: 0, pose: null };
    if (mode === 'mortar') mort = { i: -1, k: '', o: null, sq: 0, lv: 0, dy: 0, rot: 0, pz: 1, pa: 0, sh: 0, col: '#ddc8a0', bowls: o.words.map(w => ({ k: w.k, col: w.col, full: false, pop: 0 })) };
    if (mode === 'wok') { wok = { p: [], t: 0, tv: 0, tT: 0, dy: 0, yv: 0, oil: 0, snd: 0 }; }
    if (mode === 'pot') pot = { col: '#8a5a2e', n: 0, fl: [], b: Array.from({ length: 7 }, () => ({ x: rb(-1, 1), y: rb(-1, 1), t: rr() })), sh: 0 };
    if (mode === 'aid') { const L0 = PATS[o.fac] || PATS.A, off = (o.errs + o.healed) % 5, mk = i => ({ who: { race: L0[(off + i) % 5][0], sex: L0[(off + i) % 5][1], name: L0[(off + i) % 5][2] }, tint: PTINT[(off + i) % 5], t0: T + i * .4 }); roll('b1'); ward = { job: null, cheer: 0, dskin: bust(o.doc, o.doc.name).skin, beds: [0, 1].map(i => { const next = o.errs > i ? 'hurt' : 'empty'; return { ...mk(i), k: o.healed > i ? 'well' : next, next }; }) }; }
    if (mode === 'wrap') { wrapd = { t0: T, id: o.band, i: -1 }; roll(o.band); }
    W = H = 0; size(); if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } window.__azkKitchen = { get fin() { return !!fin; }, get mode() { return mode; } };
  },
  // même décor après un redessin de la page : on garde la scène en cours (un bandage qu'on roule, un blessé qui se lève)
  keep(node, m) { if (!cv || mode !== m || !run || !el || !node || node === el || el.isConnected || performance.now() - last > 400) return false; el = node; node.prepend(cv); return true; },
  talk(v) { st.talkT = v ? 1 : 0; },
  heat(v) { st.heatT = v; },
  // gril : le bon geste
  act(a) {
    const F = food; if (!F) return; const { bw, cx, y } = gg(), u = U(), fw = Math.min(bw * .84, H * .84); F.done = cl(F.done + .125); st.nod = .8;
    if (a === 'turn') {
      const f0 = F.fl, m = F.marks; F.pose = { L: [cx - bw * .42, y - 46], R: [cx + fw * .42, y + 2] }; tween(.14, v => { F.ta = lerp(.16, -.06, v); }, () => { F.pose = { L: [cx - bw * .46, y - 62], R: [cx + fw * .46, y - 58 * u] }; F.marks = m | (f0 % 2 ? 2 : 1); sfx('toss'); sparks(cx, y - 4, 14, '#ffb04a', 1); tween(.14, v => { F.ta = lerp(-.06, .6, v); }); tween(.72, v => { F.j = Math.sin(v * Math.PI); F.fl = f0 + ease(v); F.rot = Math.sin(v * Math.PI) * -.16; }, () => { F.j = 0; F.rot = 0; F.fl = f0 + 1; F.pose = null; F.ta = .16; sfx('sizz'); jolt(4); st.surge = Math.max(st.surge, .35); smoke(cx, y - 14, fx ? 12 : 3, '#ffffff', 1.3); sparks(cx, y, 18); }); });
    } else if (a === 'up') { st.heatT = 1; st.surge = 1.15; sfx('fire'); jolt(5); sparks(cx, y, 30, '#ffb04a', 1.6); F.pose = { L: [cx - bw * .5, y - 74 * u], R: [cx + bw * .52, y - 80 * u] }; later(620, () => { F.pose = null; }); }
    else if (a === 'down') { st.heatT = .12; smoke(cx, y, fx ? 18 : 4, '#ffffff', 1.7); sfx('sizz'); F.pose = { L: [cx - bw * .3, y - 34], R: [cx + bw * .3, y - 34] }; later(620, () => { F.pose = null; }); }
    else if (a === 'wait') { F.pose = { L: [cx + 13 * u, y - 48 * u], R: [cx - 11 * u, y - 42 * u] }; later(980, () => { F.pose = null; }); if (fx) for (let i = 0; i < 6; i++) later(i * 130, () => smoke(cx + rb(-fw * .3, fw * .3), y - 18, 1, '#ffffff', 1)); }
    else if (a.startsWith('add:')) { const k = a.slice(4), o = spr(k), c = O.col?.(k) || '#ffffff'; F.ing = k; F.ingO = o; F.ingR = 0; F.pose = { L: [cx - fw * .1, y - 74 * u], R: [cx + bw * .46, y - 34] }; for (let i = 0; i < 4; i++) later(170 + i * 150, () => { F.ingR = 2.1 + (i % 2 ? .34 : -.2); for (let j = 0; j < (fx ? 8 : 3); j++) add({ k: 'g', x: hand.L.x + rb(-9, 9), y: hand.L.y - 8, vx: rb(-34, 60), vy: rb(-10, 30), g: 560, r: rb(1.5, 3.4), d: 1.2, c, fl: y - 10 + rb(-6, 6) }); if (i % 2) sfx('sizz'); }); later(860, () => { F.ing = null; F.pose = null; }); }
    else if (a === 'out') { const at = v => { F.j = v * .2; const Y = y - 9 - F.j * H * .4 + fw * .15; F.pose = { L: [cx - fw * .49, Y], R: [cx + fw * .49, Y] }; }; at(0); F.out = 0; tween(.22, v => { F.out = Math.max(.01, v); }, () => tween(.42, v => at(ease(v)))); smoke(cx, y - 14, fx ? 10 : 2, '#ffffff', 1.3); st.cheer = .55; }
  },
  // une faute : gerbe de flammes et suie ; late = on a trop attendu
  oops(late) {
    st.no = 1; st.soot = Math.min(1, st.soot + .28); jolt(6);
    if (mode === 'grill') { const { cx, y } = gg(); food.burn = Math.min(1, food.burn + (late ? .3 : .16)); st.surge = late ? 1.1 : .7; smoke(cx, y - 14, fx ? (late ? 20 : 12) : 3, '#2a2320', 1.5); }
    if (mode === 'mortar') { const { cx, y, r } = mg(); mort.sh = 5; sfx('clink'); smoke(cx + r * .5, y - 8, fx ? 7 : 2, '#6a625a', 1); sparks(cx + r * .7, y, 10, '#ffe9b0'); tween(.24, v => { mort.pa = Math.sin(v * Math.PI) * .5; }); }
    if (mode === 'wok') { const { cx, y } = wg(), p = wok.p.filter(k => !k.air).pop(); st.surge = .8; smoke(cx, y, fx ? 14 : 3, '#2a2320', 1.5); wok.tv -= 3; if (p && fx) add({ k: 'i', o: p.o, x: cx + p.x, y: y - 10, vx: rb(110, 190) * (rr() < .5 ? -1 : 1), vy: -240, g: 760, r: p.w, d: 1.1, rot0: 0, vr: 9 }); }
  },
  // mortier : l'ingrédient tombe dans le bol de pierre, chaque syllabe est un coup de pilon
  word(i) { const M = mort; if (!M) return; const b = M.bowls[i]; M.i = i; M.k = b.k; M.o = spr(b.k); M.sq = 0; M.lv = 0; M.col = b.col; M.rot = rb(-.2, .2); M.dy = -H * .6; tween(.42, v => { M.dy = -H * .6 * (1 - v * v); }, () => { M.dy = 0; M.sh = 3; sfx('plop'); drops(mg().cx, mg().y, 5, b.col, .7); }); },
  pound(j, n) { const M = mort; if (!M) return; const s0 = M.sq, { cx, y } = mg(); tween(.075, v => { M.pz = 1 - v * v; }, () => { sfx('pound'); M.sq = Math.max(s0, j / n * .96); M.lv = j / n; M.sh = 3.4; jolt(2.6); drops(cx, y - 4, fx ? 9 : 3, M.col, 1.05); st.nod = 1; tween(.26, v => { M.pz = back(v, 2.6); }); }); },
  ground() { const M = mort; if (!M?.bowls[M.i]) return; const i = M.i, b = M.bowls[i], { cx, y } = mg(); later(200, () => { M.sq = 1; st.cheer = .7; smoke(cx, y - 10, fx ? 10 : 3, M.col, 1.3); sparks(cx, y - 6, 16, '#ffe27a'); const [bx, by] = bowlAt(i); if (fx) for (let j = 0; j < 14; j++) { const d = .5, t = j * .02; add({ k: 'g', t: -t, x: cx, y: y - 8, vx: (bx - cx) / d + rb(-10, 10), vy: (by - y) / d - 420 * d + rb(-14, 14), g: 840, r: rb(3, 5.500), d: d + .05, c: M.col }); } tween(.5, v => { M.lv = 1 - v; }, () => { b.full = true; b.pop = 1; M.i = -1; sfx('plop'); }); }); },
  // wok : chaque consigne apporte des ingrédients, chaque mot juste fait sauter le tout
  feed(i) { const Wk = wok; if (!Wk) return; const ks = O.keys, m = ks[0], LIQ = ['oil', 'fishsauce', 'water'], { r } = wg(), g = i === 0 ? [m, m] : i === 1 ? [ks[1], m, ks[1]] : i === 2 ? [ks[2], ks[2], m] : [ks[3] || ks[1], ks[3] || ks[2], m]; g.forEach((k, j) => { if (!k) return; if (LIQ.includes(k)) { tween(.6, v => { Wk.oil = Math.max(Wk.oil, v); }); return; } const w = r * (k === m ? (isF(k) ? .56 : .36) : .27); Wk.p.push({ o: spr(k), w, x: rb(-r * .5, r * .5), z: rb(-.7, .9), h: H * .7 + j * 34, vy: 60, vx: 0, vr: rb(-4, 4), rot: rr() * 6, air: true }); }); },
  toss(k = 1) { const Wk = wok; if (!Wk) return; const { r, cx, y } = wg(); Wk.tv += 3.4 * k; Wk.yv -= 210 * k; sfx('toss'); Wk.p.forEach(p => { if (p.air) return; const tx = rb(-r * .55, r * .55), v = rb(210, 330) * Math.sqrt(k); p.air = true; p.h = 0; p.vy = -v; p.vx = (tx - p.x) / (2 * v / 760); p.vr = rb(-9, 9); p.z = rb(-.7, .9); }); st.surge = Math.max(st.surge, .3 * k); if (k > 1.4) { st.surge = 1.35; sfx('fire'); jolt(7); sparks(cx, y, 34, '#ffb04a', 1.8); st.cheer = .8; } },
  // marmite
  drop(k) { const p = pot; if (!p) return; p.n++; const c = O.col?.(k) || '#ffffff', isL = ['oil', 'water', 'fishsauce', 'salt', 'sugar', 'pepper', 'flour'].includes(k); p.col = mix(p.col, c, .2); p.sh = 2.4; sfx('plop'); drops(p.cx, p.y, fx ? 16 : 4, c, 1.15); drops(p.cx, p.y, fx ? 8 : 2, p.col, 1); smoke(p.cx, p.y - 6, fx ? 5 : 1, '#ffffff', 1.1); st.nod = .7; if (!isL) { p.fl.push({ o: spr(k), a: rr() * 6, d: rb(.5, 1), w: p.r * (isF(k) ? .8 : .5), in: 0 }); if (p.fl.length > 9) p.fl.shift(); } },
  // la cloche se lève : id du plat, réussi ou non, sans faute ou non
  serve(id, ok, perfect) { fin = { t0: fx ? T : T - 9, id, ok, perfect }; dish(ok ? id : '!'); st.talkT = 0; st.cheer = ok ? 1 : 0; if (!ok) { st.soot = 1; st.no = 1; } if (fx) sfx('cloche'); return fx ? 1850 : 500; },
  stars(n0, n1) { if (fin) fin.stars = [n0, n1, T + (fx ? 0 : -9)]; },
  devour() { if (!fx || !fin?.ok || !cv?.isConnected) return 0; fin.eat = { t0: T, n: -1 }; return 1350; },
  eat(id) { dish(id); meal = { id, t0: T, n: 0 }; },
  trays(id) { trays = { id, t0: T }; },
  // infirmerie : un bandage fabriqué (n = 2 quand il est inspiré)
  craft(id, n, col) { if (!ward) return; roll(id); ward.job = { id, n, col, t0: fx ? (ward.job && T - ward.job.t0 < 1.14 ? T - .78 : T) : T - 1.14, s: 0, r: 0 }; if (fx) sfx('cloth'); }
};
