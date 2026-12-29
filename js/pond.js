// La scène de pêche, vue en coupe : le ponton et le héros en haut, l'eau et les poissons en bas. Un seul canvas, gardé d'un lancer à l'autre.
// prof.js décide de tout (règles, tirages, jauge) ; ici on ne fait que dessiner, et chaque geste rend une promesse tenue quand l'animation est finie.
import { fishSVG, JUNK } from './fishart.js';
import { sfx } from './core.js';

const TAU = 6.283, K = '#14100d', lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), out3 = t => 1 - (1 - t) ** 3;
let seed = 7; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // hasard du décor, à part de celui du jeu
const back = (t, s = 1.7) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const LOOK = {
  day: { sky: ['#4f9fcb', '#a9dbe6', '#ffe6b0'], sun: '#fff3c4', sunY: 44, hill: ['#7fae9a', '#4f8468', '#2f5f4a'], sea: ['#8fb8c4', '#5f94a0', '#3f6f6a'], water: ['#4fb4bd', '#1c7390', '#0b3a56'], wsea: ['#46cbbb', '#13869c', '#083e59'], shaft: '#fff6c8', line: '#ffffff', dim: 0 },
  dusk: { sky: ['#3b2a62', '#c5576a', '#ffb765'], sun: '#ffd08a', sunY: 22, hill: ['#8a4a62', '#5a3352', '#38223e'], sea: ['#8a4a62', '#5a3352', '#38223e'], water: ['#b0606a', '#553768', '#1c1436'], wsea: ['#c0686a', '#5a3a70', '#1a1438'], shaft: '#ffb765', line: '#ffe2c0', dim: .1 },
  night: { sky: ['#050a1c', '#14234a', '#2c4470'], sun: '#e8f0ff', sunY: 86, hill: ['#1d2f50', '#12203a', '#0a1426'], sea: ['#1d2f50', '#12203a', '#0a1426'], water: ['#27507c', '#0f2547', '#050c1c'], wsea: ['#23587c', '#0c2a47', '#040d1c'], shaft: '#a8c8ff', line: '#c8dcff', dim: .2 },
};
// Le lac Elune'ara (Reflet-de-Lune) : la nuit ne s'y lève jamais, seule la lune change de hauteur
const MOON = (sky, sunY, water, dim) => ({ sky, sun: '#fff8dc', sunY, hill: ['#3a4f86', '#23356a', '#121c40'], sea: [], water, wsea: water, shaft: '#c8d8ff', line: '#dce8ff', dim, stars: 1 });
const LAKE = { day: MOON(['#101a48', '#2c4a8a', '#7a8fd0'], 92, ['#3f6ab0', '#1c3a7c', '#0a1438'], .04), dusk: MOON(['#160f3a', '#4a2f78', '#c07ab0'], 62, ['#6a5ab0', '#33286e', '#100c30'], .1), night: MOON(['#060a22', '#142352', '#34498a'], 40, ['#28487e', '#10204c', '#050a20'], .2) };
let cv = null, x = null, W = 0, H = 0, q = 1, el = null, L = null, look = LOOK.day, sea = false, lake = false, key = '', run = false, last = 0, T = 0, fx = true, tint = '#b8552e';
const st = { mode: 'idle', surf: .43, surfT: .43, shake: 0, flash: 0, dark: 0, lit: false, frenzy: false };
const rod = { a: .95, va: 0, aT: .95, b: .08, vb: 0, bT: .08, turn: 0 };
let lure = { on: false, x: 0, y: 0, gold: false, dip: 0, vd: 0 }, fish = [], hk = null, fi = null, leap = null, item = null, thief = null, loose = null, word = null, moveBtn = null;
let sndAt = -9, drops = [], bubs = [], rings = [], rip = [], motes = [], wand = [], weeds = [], tasks = [];

/* ---- images ---- */
const IMG = {};
function img(id, shiny = false) {
  const k = id + (shiny ? '*' : ''); if (IMG[k]) return IMG[k]; const o = IMG[k] = { ok: false, w: 200, h: 120 };
  const im = new Image(), svg = JUNK[id] || fishSVG(id, { shiny }); if (JUNK[id]) o.w = o.h = 100;
  im.onload = () => { const c = document.createElement('canvas'); c.width = o.w * 2; c.height = o.h * 2; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); o.col = c; o.ok = true; };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${o.w * 2}" height="${o.h * 2}" `)); return o;
}
// un poisson nage : l'image est découpée en tranches qui ondulent, la queue plus que la tête. Tout se compose à part (pal), puis se pose d'un bloc : pas de rayures
let pal = null, pg = null;
function swim(o, X, Y, w, { dir = 1, ph = 0, amp = 1, rot = 0, sil = 0, a = 1, glow = 0 } = {}) {
  if (!o.ok || a <= 0) return; const h = w * o.h / o.w, n = w > 120 ? 48 : 18, sw = o.w * 2 / n, pw = w * 1.04, phh = h * 1.3, k = Math.min(q, 480 / pw);
  if (!pal) { pal = document.createElement('canvas'); pal.width = pal.height = 512; pg = pal.getContext('2d'); }
  const make = ink => { pg.setTransform(k, 0, 0, k, 0, 0); pg.globalCompositeOperation = 'source-over'; pg.globalAlpha = 1; pg.clearRect(0, 0, pw + 4, phh + 4); const dw = w / n; for (let i = 0; i < n; i++) { const u = i / (n - 1); pg.drawImage(o.col, i * sw, 0, sw, o.h * 2, i * dw, (phh - h) / 2 + Math.sin(ph - u * 3.1) * amp * (1 - u) ** 1.25 * w * .085, dw + .7, h); } if (ink) { pg.globalCompositeOperation = 'source-atop'; pg.globalAlpha = ink[1]; pg.fillStyle = ink[0]; pg.fillRect(0, 0, pw + 4, phh + 4); } };
  const put = (al, z = 1) => { x.globalAlpha = al; x.drawImage(pal, 0, 0, pw * k, phh * k, -w / 2 * z, -phh / 2 * z, pw * z, phh * z); };
  x.save(); x.translate(X, Y); x.rotate(rot * dir); x.scale(dir, 1);
  if (glow > .02) { make(['#ffd24a', 1]); put(glow * .5 * a, 1.13); put(glow * .75 * a, 1.06); }
  make(sil > 0 ? ['#05141f', sil * .88] : null); put(a); x.restore(); x.globalAlpha = 1;
}

/* ---- décor fixe ---- */
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w * q); c.height = Math.max(1, h * q); const g = c.getContext('2d'); g.scale(q, q); return [c, g]; };
function build() {
  seed = lake ? 6151 : sea ? 4211 : 977; L = {}; const hs = Math.ceil(H * .56), [c, g] = cvs(W, hs);
  const sk = g.createLinearGradient(0, 0, 0, hs); look.sky.forEach((k, i) => sk.addColorStop(i / 2, k)); g.fillStyle = sk; g.fillRect(0, 0, W, hs);
  if (look === LOOK.night || look.stars) for (let i = 0; i < 60; i++) { g.globalAlpha = .3 + rr() * .7; g.fillStyle = '#fff'; g.fillRect(rr() * W, rr() * hs * .75, 1 + rr(), 1 + rr()); } g.globalAlpha = 1;
  const sx = W * .76, sy = hs - look.sunY, gl = g.createRadialGradient(sx, sy, 0, sx, sy, 90); gl.addColorStop(0, look.sun); gl.addColorStop(.16, look.sun); gl.addColorStop(.2, look.sun + '88'); gl.addColorStop(1, look.sun + '00'); g.fillStyle = gl; g.fillRect(sx - 90, sy - 90, 180, 180);
  g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const X = rr() * W, Y = 16 + rr() * hs * .42, w = 34 + rr() * 50; g.globalAlpha = look === LOOK.night || lake ? .06 : .34; g.beginPath(); for (let j = 0; j < 4; j++) { const cx = X + j * w * .24, cy = Y - (j % 3 ? 4 : 0), a = w * .24; g.moveTo(cx + a, cy); g.ellipse(cx, cy, a, 6 + rr() * 5, 0, 0, TAU); } g.fill(); } g.globalAlpha = 1;
  const ridge = (y, a, n, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-5, hs); for (let i = 0; i <= n; i++) g.lineTo(i * W / n, hs - y - rr() * a * (i % 2 ? 1 : .4)); g.lineTo(W + 5, hs); g.fill(); };
  if (lake) {
    // la pleine lune et ses mers, les montagnes, les grands arbres d'argent, un kiosque elfique
    g.fillStyle = look.sun; g.beginPath(); g.arc(sx, sy, 27, 0, TAU); g.fill(); g.fillStyle = '#d8d2b0'; g.globalAlpha = .6; [[-9, -7, 6], [7, 3, 8], [-4, 11, 4], [12, -12, 3]].forEach(([a, b, d]) => { g.beginPath(); g.arc(sx + a, sy + b, d, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    ridge(30, 44, 8, look.hill[0]); ridge(14, 18, 13, look.hill[1]);
    const tree = (X, h, k) => { g.fillStyle = look.hill[2]; g.beginPath(); g.moveTo(X - 7 * k, hs); g.quadraticCurveTo(X - 3 * k, hs - h * .5, X - 5 * k, hs - h); g.lineTo(X + 5 * k, hs - h); g.quadraticCurveTo(X + 3 * k, hs - h * .5, X + 9 * k, hs); g.fill(); [[0, -h, 30, 17], [-20, -h + 10, 22, 12], [21, -h + 8, 23, 13], [2, -h - 12, 20, 12]].forEach(([a, b, c1, d]) => { g.beginPath(); g.ellipse(X + a * k, hs + b, c1 * k, d * k, 0, 0, TAU); g.fill(); }); g.strokeStyle = '#8fa8f0'; g.globalAlpha = .35; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X, hs - h - 2, 28 * k, 14 * k, 0, 3.5, 5.6); g.stroke(); g.globalAlpha = 1; };
    tree(W * .05, 96, 1.1); tree(W * .97, 88, 1.05); tree(W * .3, 50, .6); tree(W * .42, 42, .5);
    const kx = W * .56, ky = hs - 6; g.fillStyle = look.hill[2]; [-15, 0, 15].forEach(a => g.fillRect(kx + a - 1.5, ky - 22, 3, 22)); g.fillRect(kx - 22, ky - 2, 44, 6); g.beginPath(); g.moveTo(kx - 26, ky - 20); g.quadraticCurveTo(kx - 6, ky - 26, kx, ky - 42); g.quadraticCurveTo(kx + 6, ky - 26, kx + 26, ky - 20); g.fill(); g.fillStyle = '#bfe0ff'; g.globalAlpha = .9; [-7.5, 7.5].forEach(a => { g.beginPath(); g.arc(kx + a, ky - 12, 2.6, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    g.fillStyle = look.hill[2]; g.fillRect(0, hs - 6, W, 6);
  } else if (!sea) {
    ridge(34, 34, 9, look.hill[0]); ridge(18, 18, 12, look.hill[1]);
    g.fillStyle = look.hill[2]; for (let i = 0; i < 26; i++) { const X = W * .3 + rr() * W * .75, h = 13 + rr() * 20; g.beginPath(); g.moveTo(X - h * .28, hs); g.lineTo(X, hs - h); g.lineTo(X + h * .28, hs); g.fill(); } g.fillRect(0, hs - 7, W, 7);
  } else {
    ridge(16, 26, 7, look.sea[0]); g.fillStyle = look.sea[1]; g.beginPath(); g.moveTo(W, hs); g.lineTo(W, hs - 74); g.quadraticCurveTo(W * .93, hs - 72, W * .9, hs - 44); g.quadraticCurveTo(W * .84, hs - 34, W * .8, hs); g.fill();
    // un voilier au loin
    g.fillStyle = look.sea[2]; const bx = W * .53, by = hs - 5; g.beginPath(); g.moveTo(bx - 17, by - 5); g.lineTo(bx + 17, by - 5); g.lineTo(bx + 11, by + 2); g.lineTo(bx - 11, by + 2); g.fill(); g.fillRect(bx - 1, by - 32, 2, 28); g.fillStyle = look.line; g.globalAlpha = .85; g.beginPath(); g.moveTo(bx + 2, by - 31); g.quadraticCurveTo(bx + 18, by - 20, bx + 14, by - 8); g.lineTo(bx + 2, by - 8); g.fill(); g.beginPath(); g.moveTo(bx - 2, by - 28); g.quadraticCurveTo(bx - 13, by - 18, bx - 12, by - 8); g.lineTo(bx - 2, by - 8); g.fill(); g.globalAlpha = 1;
    // des palmiers sur la falaise
    [[W * .955, hs - 72, 34], [W * .91, hs - 46, 26]].forEach(([px, py, h]) => { g.strokeStyle = look.sea[2]; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px - 7, py - h * .5, px - 3, py - h); g.stroke(); for (let i = 0; i < 6; i++) { const a = -2.9 + i * .55; g.lineWidth = 2.6; g.beginPath(); g.moveTo(px - 3, py - h); g.quadraticCurveTo(px - 3 + Math.cos(a) * 11, py - h + Math.sin(a) * 11 - 3, px - 3 + Math.cos(a) * 19, py - h + Math.sin(a) * 9 + 7); g.stroke(); } });
  }
  L.sky = c; L.skyH = hs;
  const [w, wg] = cvs(4, H), wc = sea ? look.wsea : look.water, gr = wg.createLinearGradient(0, 0, 0, H * .72); gr.addColorStop(0, wc[0]); gr.addColorStop(.42, wc[1]); gr.addColorStop(1, wc[2]); wg.fillStyle = gr; wg.fillRect(0, 0, 4, H); L.water = w;
  const bh = 74, [b, bg] = cvs(W, bh), sand = sea ? (look === LOOK.day ? ['#c9a878', '#5a4a44'] : ['#6a4f5a', '#2a2036']) : (look === LOOK.day ? ['#6f6a4a', '#2c2f2a'] : ['#4a3a4a', '#1a1626']), sg = bg.createLinearGradient(0, 0, 0, bh); sg.addColorStop(.35, sand[0]); sg.addColorStop(1, sand[1]);
  const rocks = (n, y, s, col) => { for (let i = 0; i < n; i++) { const X = rr() * W, r = s * (.5 + rr()); bg.fillStyle = col; bg.beginPath(); bg.moveTo(X - r, y); bg.lineTo(X - r * .8, y - r * .7); bg.lineTo(X - r * .1, y - r); bg.lineTo(X + r * .7, y - r * .75); bg.lineTo(X + r, y); bg.fill(); bg.fillStyle = '#ffffff18'; bg.beginPath(); bg.moveTo(X - r * .8, y - r * .7); bg.lineTo(X - r * .1, y - r); bg.lineTo(X, y - r * .55); bg.fill(); } };
  rocks(5, 46, 20, sand[1]); bg.fillStyle = sg; bg.beginPath(); bg.moveTo(0, bh); bg.lineTo(0, 44); for (let X = 0; X <= W; X += 12) bg.lineTo(X, 42 + Math.sin(X * .023 + 1) * 7 + Math.sin(X * .07) * 2); bg.lineTo(W, bh); bg.fill();
  rocks(3, 60, 11, sand[1]); bg.fillStyle = '#ffffff30'; for (let i = 0; i < 40; i++) bg.fillRect(rr() * W, 50 + rr() * 22, 1.6, 1.2);
  if (sea) { const cor = (X, col) => { bg.strokeStyle = col; bg.lineCap = 'round'; const br = (px, py, a, l, d) => { const nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l; bg.lineWidth = d * 1.7; bg.beginPath(); bg.moveTo(px, py); bg.lineTo(nx, ny); bg.stroke(); if (d > 1) { br(nx, ny, a - .5, l * .75, d - 1); br(nx, ny, a + .45, l * .75, d - 1); } }; br(X, 54, -1.57, 13, 4); }; cor(W * .2, '#ff7a6a'); cor(W * .62, '#ffb04a'); cor(W * .88, '#e06ab0'); bg.fillStyle = '#ff9a4a'; const SX = W * .43; bg.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - .3, r = i % 2 ? 3.4 : 8.5; bg[i ? 'lineTo' : 'moveTo'](SX + Math.cos(a) * r, 58 + Math.sin(a) * r * .6); } bg.fill(); }
  L.bed = b; L.bedH = bh; L.lan = lake ? Array.from({ length: 7 }, (_, i) => ({ x: W * (i + .3) / 7 + rr() * 20, v: 3 + rr() * 4, p: rr() * 6, s: .75 + rr() * .5, c: ['#ffb04a', '#ff8a6a', '#ffd86a'][i % 3] })) : [];
  weeds = Array.from({ length: Math.round(W / (sea ? 44 : 27)) }, () => ({ x: rr() * W, h: 22 + rr() * (sea ? 34 : 58), p: rr() * 6, w: 3 + rr() * 3.5, c: rr() }));
  motes = Array.from({ length: 26 }, () => ({ x: rr() * W, y: rr(), s: .6 + rr() * 1.3, p: rr() * 6 }));
  wand = Array.from({ length: 5 }, () => ({ x: rr() * W, y: .3 + rr() * .5, v: (8 + rr() * 14) * (rr() < .5 ? -1 : 1), s: 16 + rr() * 14, p: rr() * 6 }));
}

/* ---- petits effets ---- */
const later = (ms, f) => tasks.push({ at: T + ms / 1000, f });
const wait = ms => new Promise(r => later(fx ? ms : Math.min(ms, 160), r));
const S = () => st.surf * H;
const sy = X => { let y = S() + Math.sin(X * .035 + T * 1.5) * 2 + Math.sin(X * .085 - T * 2.2) * 1.1; for (const r of rip) { const a = T - r.t, d = Math.abs(X - r.x); y += r.a * Math.exp(-2.1 * a) * Math.cos(d * .1 - a * 11) * Math.exp(-d / (26 + a * 130)); } return y; };
function splash(X, k = 1, snd = true) {
  const n = Math.round(16 * k), y = sy(X); rip.push({ x: X, t: T, a: Math.min(15, 6 * k) }); if (rip.length > 7) rip.shift(); rings.push({ x: X, t: T, k }, { x: X, t: T + .12, k: k * .7 });
  if (fx) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rr() - .5) * 1.7, v = (90 + rr() * 190) * Math.sqrt(k); drops.push({ x: X + (rr() - .5) * 18 * k, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + rr() * 2.6 * Math.sqrt(k), l: 1 }); }
  bubbles(X, y + 10, Math.round(8 * k)); if (drops.length > 170) drops.splice(0, drops.length - 170); if (snd && (T - sndAt > .32 || T < sndAt)) { sndAt = T; sfx(k > 1.4 ? 'splash' : 'plop', 0, 0, cl(.45 + k * .28, .5, 1)); }
}
const bubbles = (X, Y, n, sp = 22) => { for (let i = 0; i < n; i++) bubs.push({ x: X + (rr() - .5) * sp, y: Y + rr() * sp, r: 1 + rr() * 3.2, p: rr() * 6, v: 26 + rr() * 34 }); if (bubs.length > 90) bubs.splice(0, bubs.length - 90); };
const jolt = k => { if (fx) st.shake = Math.max(st.shake, k); };
const say = (t, col, X, Y, s = 26) => { word = { t, col, x: X, y: Y, t0: T, s }; };

/* ---- le héros, sa canne et le fil ---- */
const heroX = () => Math.min(W * .115, 46), deckY = () => S() - 17, rodLen = () => Math.min(W * .3, 112);
function rodPts() { const px = heroX() + 13, py = deckY() - 21, l = rodLen(), a = rod.a, e = a - rod.b * 1.15; return { p: [px, py], m: [px + Math.cos(a) * l * .55, py - Math.sin(a) * l * .55], t: [px + Math.cos(a) * l * .45 + Math.cos(e) * l * .55, py - Math.sin(a) * l * .45 - Math.sin(e) * l * .55] }; }
function drawPier(under) {
  const y = deckY(), e = W * .27; x.lineJoin = 'round';
  if (under) { for (const X of [W * .05, W * .235]) { x.fillStyle = '#2b2018'; x.fillRect(X - 5, y, 10, H - y - 26); x.fillStyle = '#ffffff12'; x.fillRect(X - 5, y, 3, H - y - 26); x.fillStyle = '#3d7a4a99'; x.fillRect(X - 5, S() + 3, 10, 9 + Math.sin(X) * 4); } return; }
  for (const X of [W * .05, W * .235]) { x.fillStyle = '#6b4726'; x.fillRect(X - 5, y - (X > 40 ? 17 : 0), 10, 36); x.fillStyle = '#ffffff1c'; x.fillRect(X - 5, y - (X > 40 ? 17 : 0), 3, 36); }
  x.fillStyle = '#4a2f18'; x.fillRect(-4, y + 5, e + 4, 5); x.fillStyle = '#9a6d40'; x.strokeStyle = K; x.lineWidth = 1.6; x.beginPath(); x.rect(-4, y - 2, e + 4, 8); x.fill(); x.stroke(); x.fillStyle = '#c0915a'; x.fillRect(-4, y - 1.4, e + 3, 2.4); x.lineWidth = 1; for (let X = 14; X < e; X += 17) { x.beginPath(); x.moveTo(X, y - 2); x.lineTo(X, y + 6); x.stroke(); }
  // la lanterne, au bout
  const lx = W * .235, ly = y - 30, dk = look !== LOOK.day; if (dk) { const g = x.createRadialGradient(lx, ly + 6, 0, lx, ly + 6, 62); g.addColorStop(0, '#ffd98acc'); g.addColorStop(1, '#ffb84a00'); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75 + Math.sin(T * 9) * .06; x.fillStyle = g; x.fillRect(lx - 62, ly - 56, 124, 124); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  x.fillStyle = dk ? '#ffe2a0' : '#e8d8a8'; x.strokeStyle = K; x.lineWidth = 1.5; x.beginPath(); x.rect(lx - 4.5, ly, 9, 12); x.fill(); x.stroke(); x.fillStyle = '#4a4f55'; x.fillRect(lx - 6, ly - 3, 12, 3.4); x.fillRect(lx - 6, ly + 11.4, 12, 2.4);
}
function drawHero(r) {
  const X = heroX(), y = deckY() - 2, br = Math.sin(T * 2) * .6, O = () => { x.strokeStyle = K; x.lineWidth = 1.7; x.lineJoin = 'round'; x.stroke(); }, lean = cl((rod.a - .9) * -7 + rod.b * -9, -9, 7);
  // jambes dans le vide
  x.lineCap = 'round'; for (const [d, p] of [[5, 0], [11, .8]]) { const f = Math.sin(T * 1.6 + p) * 2.4; x.strokeStyle = K; x.lineWidth = 8.4; x.beginPath(); x.moveTo(X, y - 5); x.lineTo(X + d + 3, y - 4); x.lineTo(X + d + 5 + f, y + 14); x.stroke(); x.strokeStyle = '#5a4632'; x.lineWidth = 5; x.stroke(); }
  // cape à la couleur de la classe
  x.fillStyle = tint; x.beginPath(); x.moveTo(X - 13, y); x.quadraticCurveTo(X - 14 + lean * .4, y - 20, X - 5 + lean, y - 29 + br); x.lineTo(X + 7 + lean, y - 28 + br); x.quadraticCurveTo(X + 13 + lean * .5, y - 14, X + 10, y); x.closePath(); x.fill(); O(); x.fillStyle = '#0003'; x.beginPath(); x.moveTo(X - 13, y); x.quadraticCurveTo(X - 14 + lean * .4, y - 20, X - 5 + lean, y - 29 + br); x.quadraticCurveTo(X - 6 + lean * .5, y - 12, X - 4, y); x.fill();
  const hx = X + 2 + lean * 1.15, hy = y - 35 + br; x.fillStyle = '#d9a477'; x.beginPath(); x.arc(hx, hy, 7.4, 0, TAU); x.fill(); O(); x.fillStyle = K; x.beginPath(); x.arc(hx + 4, hy - .4, 1.2, 0, TAU); x.fill();
  // chapeau de paille
  x.fillStyle = '#e0bd6a'; x.beginPath(); x.ellipse(hx, hy - 4, 14, 3.6, -.08, 0, TAU); x.fill(); O(); x.beginPath(); x.moveTo(hx - 8, hy - 5); x.quadraticCurveTo(hx - 5, hy - 15, hx + 1, hy - 15); x.quadraticCurveTo(hx + 7, hy - 14, hx + 8, hy - 5.6); x.closePath(); x.fill(); O(); x.strokeStyle = '#a8402a'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(hx - 7.4, hy - 6.6); x.lineTo(hx + 7.4, hy - 7); x.stroke();
  // bras
  const a = [X + 3 + lean, y - 23], b = [lerp(r.p[0], r.m[0], .16), lerp(r.p[1], r.m[1], .16)]; x.strokeStyle = K; x.lineWidth = 8; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.strokeStyle = tint; x.lineWidth = 4.8; x.stroke(); x.fillStyle = '#d9a477'; x.beginPath(); x.arc(...b, 3.4, 0, TAU); x.fill(); O();
}
function drawRod(r) {
  const seg = (w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(r.p[0] - Math.cos(rod.a) * 13, r.p[1] + Math.sin(rod.a) * 13); x.lineTo(...r.p); x.quadraticCurveTo(...r.m, ...r.t); x.stroke(); }; seg(5, K); seg(2.6, st.lit ? '#ffd98a' : '#c08a50');
  const h = [lerp(r.p[0], r.m[0], .2), lerp(r.p[1], r.m[1], .2) + 6]; x.fillStyle = '#8b9299'; x.strokeStyle = K; x.lineWidth = 1.5; x.beginPath(); x.arc(...h, 5.2, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(...h); x.lineTo(h[0] + Math.cos(rod.turn) * 7.5, h[1] + Math.sin(rod.turn) * 7.5); x.stroke(); x.fillStyle = '#e04a3a'; x.beginPath(); x.arc(h[0] + Math.cos(rod.turn) * 7.5, h[1] + Math.sin(rod.turn) * 7.5, 2.2, 0, TAU); x.fill();
}
function thread(a, b, sag, ten = 0) { const mx = (a[0] + b[0]) / 2 + (ten > .5 ? Math.sin(T * 90) * ten * 2.4 : 0), my = (a[1] + b[1]) / 2 + sag; x.strokeStyle = ten ? `rgb(255,${Math.round(255 - ten * 170)},${Math.round(255 - ten * 200)})` : '#ffffffcc'; x.lineWidth = 1.2 + ten * 1.1; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(mx, my, ...b); x.stroke(); }
function drawLure(X, Y, s = 1) { if (lure.gold) { const g = x.createRadialGradient(X, Y, 0, X, Y, 24); g.addColorStop(0, '#ffd24a99'); g.addColorStop(1, '#ffd24a00'); x.fillStyle = g; x.fillRect(X - 24, Y - 24, 48, 48); } x.strokeStyle = K; x.lineWidth = 1.6; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 6.4 * s, 0, TAU); x.fill(); x.fillStyle = lure.gold ? '#ffc42a' : '#ff4a36'; x.beginPath(); x.arc(X, Y, 6.4 * s, Math.PI, TAU); x.fill(); x.beginPath(); x.arc(X, Y, 6.4 * s, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(X, Y - 6.4 * s); x.lineTo(X, Y - 11.5 * s); x.stroke(); x.fillStyle = '#ffffffcc'; x.beginPath(); x.arc(X - 2.2 * s, Y - 2.4 * s, 1.5 * s, 0, TAU); x.fill(); }

/* ---- une image ---- */
function frame(now) {
  if (!cv?.isConnected) { run = false; return; } requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt; if (el.clientWidth !== W || el.clientHeight !== H) size();
  for (let i = tasks.length - 1; i >= 0; i--) if (T >= tasks[i].at) { const f = tasks[i].f; tasks.splice(i, 1); f(); }
  st.surf += (st.surfT - st.surf) * Math.min(1, dt * 5); st.shake *= Math.exp(-dt * 9); st.flash *= Math.exp(-dt * 7);
  rod.va += ((rod.aT - rod.a) * 170 - rod.va * 17) * dt; rod.a += rod.va * dt; rod.vb += ((rod.bT - rod.b) * 210 - rod.vb * 13) * dt; rod.b += rod.vb * dt;
  const s = S(), r = rodPts(); x.setTransform(q, 0, 0, q, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  x.save(); if (st.shake > .2) x.translate(Math.sin(T * 71) * st.shake, Math.cos(T * 59) * st.shake * .7);
  x.drawImage(L.sky, 0, s + 5 - L.skyH, W, L.skyH); if (s + 5 - L.skyH > 0) { x.fillStyle = look.sky[0]; x.fillRect(-8, -8, W + 16, s + 14 - L.skyH); }
  /* l'eau */
  x.save(); x.beginPath(); x.moveTo(-10, H + 10); x.lineTo(-10, sy(0)); for (let X = 0; X <= W + 8; X += 7) x.lineTo(X, sy(X)); x.lineTo(W + 10, H + 10); x.closePath(); x.clip();
  x.drawImage(L.water, 0, 0, L.water.width, L.water.height, -10, s - 12, W + 20, H); x.fillStyle = (sea ? look.wsea : look.water)[2]; x.fillRect(-10, s - 13 + H, W + 20, H);
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const X = W * (.12 + i * .21) + Math.sin(T * .3 + i * 2) * 14, a = (.055 + .04 * Math.sin(T * .7 + i * 1.9)) * (look === LOOK.day ? 1.25 : .7); const g = x.createLinearGradient(0, s, 0, s + H * .55); g.addColorStop(0, look.shaft); g.addColorStop(1, look.shaft + '00'); x.globalAlpha = Math.max(0, a); x.fillStyle = g; x.beginPath(); x.moveTo(X, s - 5); x.lineTo(X + 24 + i * 5, s - 5); x.lineTo(X - 18 + i * 3, s + H * .55); x.lineTo(X - 70, s + H * .55); x.fill(); }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  for (const f of wand) { f.x += f.v * dt * (st.mode === 'idle' ? 1 : 1.5); if (f.x < -40) f.x = W + 40; if (f.x > W + 40) f.x = -40; const Y = lerp(s + 20, H - 40, f.y) + Math.sin(T + f.p) * 5; swim(img(lake ? 'riel' : sea ? 'noirbouche' : 'goujon'), f.x, Y, f.s * 1.5, { dir: Math.sign(f.v), ph: T * 9 + f.p, sil: 1, a: st.mode === 'fight' ? .18 : .32 }); }
  x.drawImage(L.bed, 0, H - L.bedH, W, L.bedH);
  for (const w of weeds) { const b = H - 26, k = Math.sin(T * 1.1 + w.p) * 9 + Math.sin(T * .5 + w.p * 2) * 5, h = w.h * (H / 330); x.strokeStyle = lake ? (w.c > .5 ? '#3f6ab0' : '#5a4fa0') : sea ? (w.c > .5 ? '#2f8f6a' : '#7a4a8a') : (w.c > .5 ? '#3f8a4a' : '#2c6b46'); x.globalAlpha = look === LOOK.day ? .9 : .55; x.lineCap = 'round'; x.lineWidth = w.w; x.beginPath(); x.moveTo(w.x, b + 8); x.quadraticCurveTo(w.x - k * .4, b - h * .5, w.x + k, b - h); x.stroke(); } x.globalAlpha = 1;
  drawPier(true);
  x.fillStyle = '#fff'; for (const m of motes) { m.y -= dt * .008 * m.s; if (m.y < 0) m.y = 1; x.globalAlpha = .16 + .12 * Math.sin(T * 1.4 + m.p); x.beginPath(); x.arc(m.x + Math.sin(T * .5 + m.p) * 9, lerp(s + 8, H - 20, m.y), m.s, 0, TAU); x.fill(); } x.globalAlpha = 1;
  if (st.frenzy) { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const X = (i * 97.3 + T * 13) % W, Y = lerp(s + 12, H - 24, (i * .377 + T * .05) % 1), a = .5 + .5 * Math.sin(T * 6 + i * 1.7); x.globalAlpha = a * .8; x.strokeStyle = '#ffd24a'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(X - 4 * a, Y); x.lineTo(X + 4 * a, Y); x.moveTo(X, Y - 4 * a); x.lineTo(X, Y + 4 * a); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  /* les poissons qui parlent */
  for (let i = fish.length - 1; i >= 0; i--) {
    const f = fish[i], age = T - f.t0; if (age < 0) continue; const px = f.x, k = 1 - Math.exp(-dt * (f.gone ? 3.2 : 2.6));
    f.y0 = f.lane * (H - 34 - (s + 36)) + s + 36; const tx = f.gone ? f.gone * (W + 160) : f.hx + Math.sin(age * f.w + f.p) * f.r, ty = f.y0 + Math.cos(age * f.w * 1.3 + f.p) * 7; f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
    const v = (f.x - px) / dt; if (Math.abs(v) > 5) f.dir += (Math.sign(v) - f.dir) * Math.min(1, dt * 9); f.talk = Math.max(0, f.talk - dt * 1.05); f.g += ((f.sel ? 1 : 0) - f.g) * Math.min(1, dt * 10); if (f.gone && (f.x < -90 || f.x > W + 90)) { fish.splice(i, 1); continue; }
    const d = f.dir >= 0 ? Math.max(.25, f.dir) : Math.min(-.25, f.dir), sz = f.size * (1 + f.g * .16 + Math.sin(f.talk * 22) * f.talk * .05);
    if (f.rare && fx && rr() < dt * 5) motesUp(f);
    swim(f.o, f.x, f.y, sz, { dir: d, ph: T * (f.gone ? 20 : 7) + f.p, amp: f.gone ? 1.7 : 1, rot: cl((ty - f.y) * .004, -.25, .25), sil: f.sel ? .28 : f.heard ? .62 : .9, glow: f.g * (.75 + .25 * Math.sin(T * 6)) });
    if (f.talk > 0) { const mx = f.x + d * sz * .46; x.strokeStyle = '#ffffff'; x.lineCap = 'round'; for (let j = 0; j < 3; j++) { const u = (1 - f.talk) * 2.2 - j * .28; if (u < 0 || u > 1) continue; x.globalAlpha = (1 - u) * .95; x.lineWidth = 2.4; x.beginPath(); const a0 = d > 0 ? -.75 : Math.PI - .75; x.arc(mx, f.y, 6 + u * 30, a0, a0 + 1.5); x.stroke(); } x.globalAlpha = 1; }
    if (moveBtn && f.i >= 0 && !f.gone) moveBtn(f.i, f.x, f.y);
  }
  /* le poisson ferré */
  if (hk) {
    const px = hk.x, py = hk.y;
    if (fi) { const tx = W * (.36 + .52 * fi.zone), ty = lerp(H - 118, s + 24, fi.prog), k = 1 - Math.exp(-dt * 7); hk.x += (tx - hk.x) * k; hk.y += (ty - hk.y) * k; const v = (hk.x - px) / dt; hk.v = lerp(hk.v || 0, v, .2); if (Math.abs(hk.v) > 14) hk.dir += (Math.sign(hk.v) - hk.dir) * Math.min(1, dt * 11); if (fx && rr() < dt * (fi.inZ ? 5 : 16)) bubbles(hk.x, hk.y, 1, hk.size * .6); }
    else if (hk.to) { const u = cl((T - hk.t0) / hk.d); hk.x = lerp(hk.sx, hk.to[0], hk.esc ? u * u : ease(u)); hk.y = lerp(hk.sy, hk.to[1], hk.esc ? u : ease(u)); if (hk.esc && fx && rr() < dt * 40) bubbles(hk.x, hk.y, 1, 20); }
    const d = hk.dir >= 0 ? Math.max(.3, hk.dir) : Math.min(-.3, hk.dir), rot = cl(-(hk.y - py) / dt * .0035 - (fi ? .22 : 0), -.6, .6), hy = hk.y + Math.sin(T * 13) * (fi && !fi.inZ ? 2.4 : .8); hk.m = [hk.x + d * Math.cos(rot) * hk.size * .42, hy + Math.sin(rot) * hk.size * .42]; swim(hk.o, hk.x, hy, hk.size, { dir: d, ph: T * (fi && !fi.inZ ? 26 : 15), amp: fi && !fi.inZ ? 1.9 : 1.2, rot, sil: fi ? .8 * (1 - fi.prog) : hk.esc ? .75 : .75, glow: fi?.inZ ? .3 + .15 * Math.sin(T * 8) : 0 });
  }
  if (thief) { const u = (T - thief.t0) / .85, X = u < .5 ? lerp(W + 60, lure.x + 12, ease(u * 2)) : lerp(lure.x + 12, -80, ease(u * 2 - 1)), Y = s + 40 + Math.sin(T * 14) * 4; if (u > .5 && !thief.hit) { thief.hit = 1; lure.on = false; splash(lure.x, 1.1); jolt(5); rod.bT = .7; later(180, () => { rod.bT = .05; }); } x.fillStyle = '#0a1c26f0'; x.beginPath(); x.ellipse(X, Y, 34, 19, .1, 0, TAU); x.fill(); x.beginPath(); x.moveTo(X + 24, Y); x.lineTo(X + 56, Y - 17 + Math.sin(T * 22) * 9); x.lineTo(X + 50, Y + 15 + Math.sin(T * 22) * 9); x.fill(); x.beginPath(); x.moveTo(X - 6, Y - 17); x.lineTo(X + 6, Y - 32); x.lineTo(X + 20, Y - 13); x.fill(); for (const d of [-22, -8]) { x.fillStyle = '#d6ff5a'; x.beginPath(); x.arc(X + d, Y - 7, 6.2, 0, TAU); x.fill(); x.fillStyle = K; x.beginPath(); x.arc(X + d - 1.8, Y - 7, 2.7, 0, TAU); x.fill(); } x.strokeStyle = '#e8ffd0'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 6; i++) x[i ? 'lineTo' : 'moveTo'](X - 28 + i * 4.6, Y + 6 + (i % 2) * 5); x.stroke(); if (u > 1) thief = null; if (fx && rr() < dt * 40) bubbles(X + 20, Y, 1); }
  // l'hameçon sous le bouchon
  if (lure.on && !hk && !item) { const by = lure.y + 6; x.strokeStyle = '#ffffff66'; x.lineWidth = 1; x.beginPath(); x.moveTo(lure.x, by); x.lineTo(lure.x + Math.sin(T * 1.2) * 3, by + 34); x.stroke(); x.strokeStyle = '#dfe6ee'; x.lineWidth = 1.8; x.beginPath(); x.arc(lure.x + Math.sin(T * 1.2) * 3 - 3.4, by + 35, 3.6, 0, Math.PI); x.stroke(); }
  x.strokeStyle = '#ffffffaa'; x.lineWidth = 1.2; for (let i = bubs.length - 1; i >= 0; i--) { const b = bubs[i]; b.y -= b.v * dt; b.x += Math.sin(T * 4 + b.p) * dt * 11; if (b.y < sy(b.x) + 3) { bubs.splice(i, 1); continue; } x.globalAlpha = .75; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.stroke(); } x.globalAlpha = 1;
  x.restore();
  /* la surface */
  x.lineCap = 'round'; x.beginPath(); for (let X = -8; X <= W + 8; X += 7) x[X < 0 ? 'moveTo' : 'lineTo'](X, sy(X)); x.strokeStyle = look.line; x.globalAlpha = .85; x.lineWidth = 2.2; x.stroke(); x.globalAlpha = .22; x.lineWidth = 7; x.stroke(); x.globalAlpha = 1;
  x.strokeStyle = look.sun; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const X = W * .76 + Math.sin(i * 2.4 + T * .8) * (12 + i * 5), Y = s + 7 + i * 4.4; x.globalAlpha = .4 * (1 - i / 9) * (.6 + .4 * Math.sin(T * 3 + i)); x.beginPath(); x.moveTo(X - 9 + i * .5, Y); x.lineTo(X + 9 - i * .5, Y); x.stroke(); } x.globalAlpha = 1;
  for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i], a = T - g.t; if (a > 1) { rings.splice(i, 1); continue; } if (a < 0) continue; x.strokeStyle = '#fff'; x.globalAlpha = (1 - a) * .8; x.lineWidth = 2.4 * (1 - a) + .4; x.beginPath(); x.ellipse(g.x, s + 1, 8 + a * 62 * g.k, 2 + a * 8 * g.k, 0, 0, TAU); x.stroke(); } x.globalAlpha = 1;
  lanterns(dt); drawPier(false);
  /* canne, fil, bouchon */
  lure.vd += ((lure.dipT || 0) - lure.dip) * 130 * dt - lure.vd * 8 * dt; lure.dip += lure.vd * dt;
  if (lure.fly) { const u = cl((T - lure.fly.t0) / lure.fly.d), a = lure.fly.a, X = lerp(a[0], lure.x, u), Y = lerp(a[1], sy(lure.x), u) - Math.sin(u * Math.PI) * 46; thread(r.t, [X, Y], 6); drawRod(r); drawHero(r); for (let i = 1; i < 5; i++) { const v = Math.max(0, u - i * .04); x.globalAlpha = .28 - i * .05; x.fillStyle = '#fff'; x.beginPath(); x.arc(lerp(a[0], lure.x, v), lerp(a[1], sy(lure.x), v) - Math.sin(v * Math.PI) * 46, 5 - i * .7, 0, TAU); x.fill(); } x.globalAlpha = 1; drawLure(X, Y); if (u >= 1) { lure.fly = null; lure.on = true; lure.vd = 90; splash(lure.x, .75); } }
  else {
    lure.y = sy(lure.x) - 2 + lure.dip;
    if (loose) { const u = T - loose.t0; x.strokeStyle = '#ffffffcc'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...r.t); for (let i = 1; i < 16; i++) x.lineTo(r.t[0] + Math.sin(i * .9 + u * 9) * (4 + i * .7) * Math.exp(-u * .7) - i * u * 1.2, r.t[1] + i * (5 - u * 1.1)); x.stroke(); }
    else if (hk && !hk.esc) { const m = hk.m || [hk.x, hk.y]; thread(r.t, m, fi ? (fi.hold ? 0 : 16) * (1 - fi.ten) : 6, fi ? fi.ten : 0); }
    else if (item) { const u = cl((T - item.t0) / item.d), Y = lerp(H - 40, s - 34, out3(u)); thread(r.t, [item.x, Y - 20], 0); if (item.o.ok) { x.save(); x.translate(item.x, Y); x.rotate(Math.sin(T * 5) * .16); x.globalAlpha = 1; x.drawImage(item.o.col, -24, -24, 48, 48); x.restore(); } if (!item.hit && Y < s) { item.hit = 1; splash(item.x, 1.3); jolt(4); } if (fx && Y < s && rr() < dt * 26) drops.push({ x: item.x + (rr() - .5) * 26, y: Y + 22, vx: 0, vy: 20, r: 1.8, l: 1 }); }
    else if (lure.on) { thread(r.t, [lure.x, lure.y - 11], 20); drawLure(lure.x, lure.y); }
    else if (!leap) { const sw = Math.sin(T * 1.9) * 4 - rod.va * 1.2, e = [r.t[0] + sw, Math.min(s - 7, r.t[1] + 25)]; thread(r.t, e, 0); drawLure(e[0], e[1] + 6, .72); }
    drawRod(r); drawHero(r);
  }
  /* le grand saut */
  if (leap) drawLeap(s);
  x.fillStyle = '#eaf8ff'; for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.l -= dt * .75; if (d.l <= 0 || (d.vy > 0 && d.y > sy(d.x) + 2)) { drops.splice(i, 1); continue; } x.globalAlpha = Math.min(1, d.l * 1.6); const n = Math.hypot(d.vx, d.vy) * .012; x.beginPath(); x.ellipse(d.x, d.y, d.r, d.r + n * .8, Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, TAU); x.fill(); } x.globalAlpha = 1;
  if (fi && fi.ten > .55) { const a = cl((fi.ten - .55) * 1.5) * (.6 + .4 * Math.sin(T * 14)), g = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .72); g.addColorStop(0, '#ff2a1000'); g.addColorStop(1, '#ff2a10'); x.globalAlpha = a * .7; x.fillStyle = g; x.fillRect(-8, -8, W + 16, H + 16); x.globalAlpha = 1; }
  if (st.flash > .02) { x.globalAlpha = st.flash; x.fillStyle = '#fff'; x.fillRect(-8, -8, W + 16, H + 16); x.globalAlpha = 1; }
  if (word) { const a = T - word.t0; if (a > 1.1) word = null; else { x.save(); x.translate(word.x, word.y - a * 14); const k = a < .22 ? back(a / .22) : 1; x.scale(k, k); x.rotate(-.06); x.globalAlpha = a > .8 ? (1.1 - a) / .3 : 1; x.font = `800 ${word.s}px "Work Sans",system-ui,sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = K; x.lineWidth = 7; x.strokeText(word.t, 0, 0); x.fillStyle = word.col; x.fillText(word.t, 0, 0); x.restore(); x.globalAlpha = 1; } }
  x.restore();
}
const motesUp = f => bubs.push({ x: f.x + (rr() - .5) * f.size * .7, y: f.y, r: .9, p: rr() * 6, v: 14 });
function drawLeap(s) {
  const u = cl((T - leap.t0) / leap.d), up = cl(u / .5), e = out3(up), X = lerp(leap.x, W * .54, e), Y = lerp(s + 8, H * .42, e) + (u > .5 ? Math.sin((u - .5) * 9) * 3 : 0), z = lerp(leap.size, leap.big, back(cl(u / .58), 1.2)), turn = leap.rar >= 3 ? lerp(-TAU - .9, -.08, out3(cl(u / .62))) : lerp(-1.15, -.08, out3(cl(u / .55)));
  x.fillStyle = '#04101a'; x.globalAlpha = .55 * cl(u * 3); x.fillRect(-8, -8, W + 16, H + 16);
  const ra = cl((u - .22) * 3.4); if (ra > 0) { x.save(); x.translate(X, Y); x.globalCompositeOperation = 'lighter'; const n = 14, R = W * .95; x.rotate(T * .5); const g = x.createRadialGradient(0, 0, 8, 0, 0, R * .7); g.addColorStop(0, leap.col); g.addColorStop(1, leap.col + '00'); x.fillStyle = g; x.globalAlpha = ra * (leap.rar >= 2 || leap.shiny ? .75 : .42); for (let i = 0; i < n; i++) { const a = i * TAU / n; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a, a + TAU / n * .46); x.fill(); } const h = x.createRadialGradient(0, 0, 0, 0, 0, z * .75); h.addColorStop(0, '#ffffffaa'); h.addColorStop(1, '#ffffff00'); x.fillStyle = h; x.beginPath(); x.arc(0, 0, z * .75, 0, TAU); x.fill(); x.restore(); }
  x.globalAlpha = 1; swim(leap.o, X, Y, z, { dir: 1, ph: T * 13, amp: .75 * (1 - u * .5), rot: turn, sil: .7 * (1 - cl(u * 3)) });
  if (fx && u < .55 && rr() < .9) drops.push({ x: X + (rr() - .5) * z * .5, y: Y + 10, vx: (rr() - .5) * 90, vy: 30, r: 1 + rr() * 2, l: 1 });
  if ((leap.shiny || leap.rar >= 3) && u > .3) { x.globalCompositeOperation = 'lighter'; x.strokeStyle = leap.shiny ? '#fff2b0' : leap.col; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = i * 2.4 + T * .7, R = z * (.42 + .2 * Math.sin(i * 3 + T)), k = 6 * Math.abs(Math.sin(T * 5 + i * 1.3)), px = X + Math.cos(a) * R, py = Y + Math.sin(a) * R * .7; x.beginPath(); x.moveTo(px - k, py); x.lineTo(px + k, py); x.moveTo(px, py - k); x.lineTo(px, py + k); x.stroke(); } x.globalCompositeOperation = 'source-over'; }
  if (!leap.f && u > .34) { leap.f = 1; if (fx) st.flash = leap.rar >= 3 || leap.shiny ? .8 : .35; }
}
// Lanternes de la Fête des eaux : une fleur de feuilles, une bougie, et leur lueur sur l'eau
function lanterns(dt) {
  for (const l of L.lan || []) {
    l.x += l.v * dt; if (l.x > W + 24) l.x = -24; const Y = sy(l.x) - 3, k = l.s, a = .75 + .25 * Math.sin(T * 7 + l.p) * Math.sin(T * 3.1 + l.p), g = x.createRadialGradient(l.x, Y - 6 * k, 0, l.x, Y - 6 * k, 30 * k);
    g.addColorStop(0, l.c + 'cc'); g.addColorStop(1, l.c + '00'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 * a; x.fillStyle = g; x.fillRect(l.x - 32 * k, Y - 38 * k, 64 * k, 64 * k); x.globalAlpha = .28 * a; x.fillStyle = l.c; x.fillRect(l.x - 1.6 * k, Y + 5, 3.2 * k, 30 * k); x.restore();
    x.save(); x.translate(l.x, Y); x.rotate(Math.sin(T * 1.6 + l.p) * .08); x.scale(k, k); x.strokeStyle = '#141a30'; x.lineWidth = 1.4;
    x.fillStyle = '#3f9a5a'; for (const s1 of [-1, 1]) { x.beginPath(); x.moveTo(0, 5); x.quadraticCurveTo(s1 * 13, 5, s1 * 15, -5); x.quadraticCurveTo(s1 * 6, -4, 0, 5); x.fill(); x.stroke(); } x.fillStyle = '#ff9ac0'; for (const s1 of [-1, 1]) { x.beginPath(); x.moveTo(0, 4); x.quadraticCurveTo(s1 * 8, 2, s1 * 8, -8); x.quadraticCurveTo(s1 * 2, -5, 0, 4); x.fill(); x.stroke(); }
    x.fillStyle = '#fff6e0'; x.fillRect(-1.8, -10, 3.6, 10); x.strokeRect(-1.8, -10, 3.6, 10); x.fillStyle = '#ffd24a'; x.globalAlpha = a; x.beginPath(); x.ellipse(0, -14, 2, 4.2, 0, 0, TAU); x.fill(); x.restore();
  }
}
function size() { W = el.clientWidth || 340; H = el.clientHeight || 320; q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; key = ''; ready(); }
let opt = null;
function ready() { const k = [lake ? 'lac' : sea, opt?.time, W, H].join(); if (k !== key) { key = k; build(); } }
const clear = () => { fish = []; hk = fi = leap = item = thief = loose = null; moveBtn = null; lure = { on: false, x: W * .6, y: 0, gold: false, dip: 0, vd: 0 }; rod.aT = .95; rod.bT = .08; st.mode = 'idle'; st.surfT = .43; };

export const pond = {
  // el : la zone [data-pond] ; time : day, dusk, night ; tint : couleur de la classe ; still : sans secousses ni gerbes
  mount(node, o) {
    opt = o; el = node; sea = !!o.sea; lake = !!o.lake; look = lake ? LAKE[o.time] || LAKE.day : LOOK[o.time] || LOOK.day; tint = o.tint || tint; fx = !o.still && !matchMedia('(prefers-reduced-motion:reduce)').matches; st.frenzy = !!o.frenzy; st.lit = !!o.golden;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'pondcv'; cv.setAttribute('aria-hidden', 'true'); x = cv.getContext('2d'); }
    el.prepend(cv); tasks = [];   // écran quitté puis rouvert : l'ancien lancer s'arrête là, sa promesse n'est jamais tenue
    size(); clear(); word = null; (o.ids || []).forEach(i => img(i)); if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); }
  },
  async cast(gold) {
    lure.gold = !!gold; lure.x = W * (.56 + rr() * .1); sfx('whoosh'); if (!fx) { lure.on = true; splash(lure.x, .6); return wait(160); }
    rod.aT = 2.5; await wait(230); rod.aT = .3; rod.va = -19; await wait(60); lure.fly = { t0: T, d: .36, a: [...rodPts().t] }; await wait(330); rod.aT = .72; rod.bT = .12; await wait(300);
  },
  // list : [{ id, size }] ; move(i, x, y) place les boutons tactiles sur les poissons
  school(id, n, wd, rar, move) {
    st.mode = 'round'; st.surfT = .39; const o = img(id), g = fish.filter(f => f.gone); fish = g; moveBtn = move; hk = null;
    const w = Math.min(wd, W / (n * .6)); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5, hx = lerp(w * .55 + 4, W - w * .55 - 4, u), left = u < .5; fish.push({ i, o, size: w, hx, lane: [.12, .72, .2, .8, .1, .74][i % 6], x: left ? -60 - i * 8 : W + 60 + i * 8, y: H * .7, t0: T + i * .05, w: .55 + rr() * .5, p: rr() * 6, r: 9 + rr() * 7, dir: left ? 1 : -1, talk: 0, g: 0, rare: rar >= 3 }); }
  },
  talk(i) { fish.forEach(f => { f.sel = f.i === i; if (f.sel) { f.talk = 1; f.heard = true; } }); },
  flee(but = -1) { fish.forEach(f => { if (f.i !== but && !f.gone) { f.gone = f.x < W / 2 ? -1 : 1; if (f.gone < 0) f.gone = -.6; } }); moveBtn = null; },
  // le bon poisson mord : il fonce sur l'hameçon, le bouchon plonge, les autres filent
  async bite(i, id, size) {
    const f = fish.find(k => k.i === i && !k.gone); this.flee(i); fish = fish.filter(k => k !== f); const o = img(id); hk = { o, x: f ? f.x : W * .7, y: f ? f.y : H * .7, size: f ? f.size : size, dir: 0, t0: T, d: .22 }; hk.sx = hk.x; hk.sy = hk.y; hk.to = [lure.x, S() + 44]; hk.dir = hk.sx < lure.x ? 1 : -1; st.mode = 'fight'; st.surfT = .34;
    await wait(210); lure.vd = 260; lure.dipT = 60; splash(lure.x, 1.5); jolt(8); say('!', '#ffd24a', lure.x + 4, S() - 26, 46); rod.bT = .75; rod.vb = 9; navigator.vibrate?.(35); await wait(240); lure.on = false; lure.dipT = 0; if (hk) hk.to = null; rod.aT = .85; rod.bT = .5;
  },
  // appelé à chaque image du moulinet : zone et progression de 0 à 1, tension de 0 à 1
  fight(o) { if (!hk) return; if (hk.to) hk.to = null; fi = o; lure.on = false; rod.aT = o.hold ? .98 : .72; rod.bT = .4 + (o.hold ? .3 : 0) + o.ten * .45; if (o.hold) { rod.turn += .42; if (T - (rod.tk || 0) > .1) { rod.tk = T; sfx('reelc'); } } },
  yank(k = 1) { if (!hk) return; rod.vb += 7 * k; jolt(3.5 * k); splash(hk.x, .5 + .45 * k * (fi ? fi.prog : .5), k > .7); bubbles(hk.x, hk.y, 7, hk.size * .7); },
  async land(id, { rar = 0, col = '#ffffff', shiny = false, perfect = false } = {}) {
    const X = hk ? hk.x : W * .6, z = hk ? hk.size : 70; fi = null; hk = null; lure.on = false; img(id, shiny); if (!fx) { splash(X, 1); return wait(160); }
    const big = Math.min(W * .62, H * .74, 250) * (rar >= 3 ? 1.08 : 1); splash(X, rar >= 3 ? 2.8 : 2.1); jolt(rar >= 3 ? 11 : 7); rod.vb = -8; rod.bT = 0; rod.aT = 1.5; leap = { o: img(id, shiny), x: X, size: z, big, t0: T, d: rar >= 3 || shiny ? 1.75 : 1.3, rar, col: shiny ? '#ffd24a' : col, shiny };
    if (perfect) later(430, () => say('Parfait !', '#9df5a8', W * .54, H * .2, 27)); await wait(330); sfx('loot'); await wait(rar >= 3 || shiny ? 1250 : 850);
  },
  async snap() { loose = { t0: T }; if (hk) { hk.esc = 1; hk.sx = hk.x; hk.sy = hk.y; hk.to = [W + 90, H - 60]; hk.t0 = T; hk.d = .6; hk.dir = 1; splash(hk.x, 1.2); } fi = null; rod.bT = 0; rod.vb = -22; rod.aT = 1.1; jolt(9); say('Crac !', '#ff8a6a', W * .42, S() - 34, 30); await wait(820); },
  async steal() { this.flee(); thief = { t0: T }; await wait(880); },
  async haul(id) { if (!JUNK[id]) return; lure.vd = 220; lure.dipT = 40; splash(lure.x, .9); rod.bT = .6; await wait(230); lure.on = false; item = { o: img(id), x: lure.x, t0: T, d: .62 }; await wait(900); rod.bT = .3; },
};
