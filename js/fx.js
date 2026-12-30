// Effets d'ambiance des donjons et des élites : particules dessinées sur un canevas, derrière la page et dans l'affiche.
// Chaque donjon a sa recette (R), chaque élite prend celle de son type (« fx » dans data/wow/themes.json).
// Économe : 30 images par seconde au plus, en pause quand l'app est cachée, image fixe si l'iPhone demande moins d'animations.
const TAU = Math.PI * 2, rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// halo doux, préparé une fois par couleur
const glows = {};
function glow(col) {
  if (glows[col]) return glows[col];
  const s = document.createElement('canvas'); s.width = s.height = 64;
  const g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const h = col.length === 4 ? [...col.slice(1)].map(x => x + x).join('') : col.slice(1), c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join();
  [[0, 1], [.12, .82], [.3, .46], [.5, .2], [.72, .06], [1, 0]].forEach(([k, a]) => r.addColorStop(k, `rgba(${c},${a})`));
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return glows[col] = s;
}
const puff = (g, col, x, y, r, a) => { g.globalAlpha = Math.max(0, a); g.drawImage(glow(col), x - r, y - r, r * 2, r * 2); };
// une couche = n particules ; new(p, W, H, début) la place, run(p, dt, t, W, H) l'avance et dit si elle est finie, draw la peint
const layer = (n, make, run, draw, o = {}) => ({ n, make, run, draw, ...o });

/* ---- briques ---- */
// montent : braises, bulles, spores
const rise = (n, cols, { size = [1.2, 2.8], v = [26, 60], wob = 14, kind = 'ember' } = {}) => layer(n,
  (p, W, H, init) => { p.x = rnd(W); p.y = init ? rnd(H) : H + 10; p.r = rnd(...size); p.v = rnd(...v); p.w = rnd(TAU); p.f = rnd(1, 3); p.c = pick(cols); p.top = rnd(-20, H * .35); },
  (p, dt, t) => { p.y -= p.v * dt; p.w += dt * p.f; return p.y < p.top; },
  (g, p, t, W, H) => {
    const x = p.x + Math.sin(p.w) * wob, a = Math.min(1, (p.y - p.top) / 60);
    if (kind === 'bubble') { g.globalAlpha = a * .75; g.strokeStyle = p.c; g.lineWidth = 1.2; g.beginPath(); g.arc(x, p.y, p.r * 2.2, 0, TAU); g.stroke(); g.globalAlpha = a * .9; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - p.r * .8, p.y - p.r * .8, p.r * .45, 0, TAU); g.fill(); return; }
    const k = kind === 'ember' ? .65 + .35 * Math.sin(t * 9 + p.w * 5) : .7;
    puff(g, p.c, x, p.y, p.r * 6.5, a * k * .8); g.globalAlpha = a * k; g.fillStyle = kind === 'ember' ? '#fff3c8' : p.c; g.beginPath(); g.arc(x, p.y, p.r * .7, 0, TAU); g.fill();
  });
// tombent : neige, feuilles, poussière, gouttes, gravats
const fall = (n, cols, { size = [1, 2.4], v = [18, 50], wind = 0, kind = 'dot', a = .8 } = {}) => layer(n,
  (p, W, H, init) => { p.x = rnd(-Math.max(0, wind) * 4, W - Math.min(0, wind) * 4); p.y = init ? rnd(H) : -12; p.r = rnd(...size); p.v = rnd(...v); p.w = rnd(TAU); p.f = rnd(.6, 2.2); p.c = pick(cols); },
  (p, dt, t, W, H) => { p.y += p.v * dt; p.x += (wind + (kind === 'leaf' ? Math.sin(p.w) * 26 : Math.sin(p.w) * 7)) * dt; p.w += p.f * dt; return p.y > H + 14; },
  (g, p) => {
    g.globalAlpha = a; g.fillStyle = p.c;
    if (kind === 'drop') { g.globalAlpha = a * .7; g.fillRect(p.x, p.y, 1.2, p.r * 7); }
    else if (kind === 'leaf') { g.save(); g.translate(p.x, p.y); g.rotate(p.w); g.scale(1, .35 + .65 * Math.abs(Math.sin(p.w * 1.4))); g.beginPath(); g.moveTo(-p.r * 2.6, 0); g.quadraticCurveTo(0, -p.r * 2, p.r * 2.6, 0); g.quadraticCurveTo(0, p.r * 2, -p.r * 2.6, 0); g.fill(); g.restore(); }
    else if (kind === 'flake') { puff(g, p.c, p.x, p.y, p.r * 2.6, a * .5); g.globalAlpha = a; g.beginPath(); g.arc(p.x, p.y, p.r * .8, 0, TAU); g.fill(); }
    else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
  });
// nappes de brume
const fog = (n, col, { a = .16, low = true, r = [90, 170], v = [6, 16] } = {}) => layer(n,
  (p, W, H, init) => { p.r = rnd(...r) * Math.min(1, W / 390 + .15); p.d = Math.random() < .5 ? -1 : 1; p.x = init ? rnd(W) : p.d > 0 ? -p.r : W + p.r; p.y = low ? H * rnd(.62, 1.02) : H * rnd(.1, 1); p.v = rnd(...v) * p.d; p.w = rnd(TAU); },
  (p, dt, t, W) => { p.x += p.v * dt; p.w += dt * .4; return p.x < -p.r - 4 || p.x > W + p.r + 4; },
  (g, p) => puff(g, col, p.x, p.y, p.r * 1.25, a * 1.7 * (.75 + .25 * Math.sin(p.w))), { fix: 1 });
// scintillent sur place
const twinkle = (n, cols, { size = [1.4, 3.4] } = {}) => layer(n,
  (p, W, H, init) => { p.x = rnd(W); p.y = rnd(H); p.r = rnd(...size); p.l = rnd(1.2, 3.2); p.t = init ? rnd(p.l) : 0; p.c = pick(cols); },
  (p, dt) => (p.t += dt) > p.l,
  (g, p) => { const a = Math.sin(p.t / p.l * Math.PI), r = p.r * a * 2.4; puff(g, p.c, p.x, p.y, r * 2.2, a * .5); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(p.x, p.y - r); g.quadraticCurveTo(p.x, p.y, p.x + r, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y + r); g.quadraticCurveTo(p.x, p.y, p.x - r, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y - r); g.fill(); });
// des yeux s'ouvrent dans le noir, clignent, puis disparaissent
const eyes = (n, col, slit) => layer(n,
  (p, W, H, init) => { p.x = Math.random() < .5 ? rnd(12, W * .28) : rnd(W * .72, W - 12); p.y = rnd(H * .2, H * .92); p.s = rnd(2.4, 4.2); p.l = rnd(3.5, 6.5); p.t = init ? -rnd(5) : -rnd(1, 7); p.b = rnd(1.4, 3); },
  (p, dt) => (p.t += dt) > p.l,
  (g, p) => { if (p.t < 0) return; const a = Math.min(1, p.t * 2, (p.l - p.t) * 2), b = Math.abs(p.t - p.b) < .1 ? .12 : 1; for (const d of [-1, 1]) { const x = p.x + d * p.s * 1.9; puff(g, col, x, p.y, p.s * 3, a * .45); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, p.y, p.s, p.s * .62 * b, d * .28, 0, TAU); g.fill(); if (slit) { g.fillStyle = '#060404'; g.beginPath(); g.ellipse(x, p.y, p.s * .22, p.s * .55 * b, 0, 0, TAU); g.fill(); } } }, { fix: 1 });
// traversent l'écran : chauves-souris, poissons
const bats = (n, col = '#07050a') => layer(n,
  (p, W, H, init) => { p.d = Math.random() < .5 ? 1 : -1; p.x = init ? rnd(W) : p.d > 0 ? -20 : W + 20; p.y0 = rnd(H * .05, H * .75); p.s = rnd(7, 14); p.v = rnd(55, 105); p.w = rnd(TAU); if (!init) p.x -= p.d * rnd(20, 220); },
  (p, dt, t, W) => { p.x += p.v * p.d * dt; p.w += dt * 13; return p.d > 0 ? p.x > W + 24 : p.x < -24; },
  (g, p) => { const y = p.y0 + Math.sin(p.x / 34) * 14, f = Math.sin(p.w) * p.s * .9, s = p.s; g.globalAlpha = .92; g.fillStyle = col; g.beginPath(); g.moveTo(p.x, y + s * .5); for (const k of [-1, 1]) { g.moveTo(p.x, y - s * .3); g.quadraticCurveTo(p.x + k * s * .9, y - f - s * .5, p.x + k * s * 2, y - f); g.quadraticCurveTo(p.x + k * s * 1.4, y - f * .3 + s * .1, p.x + k * s * .9, y + s * .35); g.quadraticCurveTo(p.x + k * s * .5, y + s * .1, p.x, y + s * .6); } g.fill(); });
const fish = (n, cols) => layer(n,
  (p, W, H, init) => { p.d = Math.random() < .5 ? 1 : -1; p.x = init ? rnd(W) : (p.d > 0 ? -20 : W + 20) - p.d * rnd(160); p.y0 = rnd(H * .1, H * .95); p.s = rnd(4, 8); p.v = rnd(18, 42); p.c = pick(cols); },
  (p, dt, t, W) => { p.x += p.v * p.d * dt; return p.d > 0 ? p.x > W + 24 : p.x < -24; },
  (g, p, t) => { const y = p.y0 + Math.sin(p.x / 40) * 8, s = p.s, k = p.d, q = Math.sin(t * 9 + p.y0) * s * .35; g.globalAlpha = .6; g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, y, s * 1.5, s * .62, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(p.x - k * s * 1.2, y); g.lineTo(p.x - k * s * 2.3, y - s * .7 + q); g.lineTo(p.x - k * s * 2.3, y + s * .7 + q); g.fill(); });
// âmes errantes du cimetière
const wisps = (n, col) => layer(n,
  (p, W, H, init) => { p.x = rnd(W); p.y = init ? rnd(H) : H + 40; p.r = rnd(9, 17); p.v = rnd(12, 24); p.w = rnd(TAU); },
  (p, dt) => { p.y -= p.v * dt; p.w += dt * .9; return p.y < -60; },
  (g, p) => { for (let i = 0; i < 7; i++) puff(g, col, p.x + Math.sin(p.w - i * .32) * 22, p.y + i * p.r * .75, p.r * (2.1 - i * .2), .42 - i * .045); const x = p.x + Math.sin(p.w) * 22; g.globalAlpha = .8; g.fillStyle = '#1a0a10'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * p.r * .3, p.y, p.r * .13, p.r * .2, 0, 0, TAU); g.fill(); } });
// rayons de lumière obliques
const beams = (n, col, { a = .13, sun } = {}) => layer(n,
  (p, W, H) => { p.x = rnd(W * 1.1); p.w = rnd(TAU); p.b = rnd(26, 62) * Math.min(1.2, W / 390); p.f = rnd(.2, .5); },
  (p, dt) => { p.w += dt * p.f; },
  (g, p, t, W, H) => { const x = p.x + Math.sin(p.w) * 26, k = sun ? .5 : -.32, q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, col); q.addColorStop(1, 'transparent'); g.globalAlpha = a * (.55 + .45 * Math.sin(p.w * 2.1)); g.fillStyle = q; g.beginPath(); g.moveTo(x - p.b * .3, 0); g.lineTo(x + p.b * .3, 0); g.lineTo(x + p.b + H * k, H); g.lineTo(x - p.b + H * k, H); g.fill(); }, { fix: 1 });
// lueur vacillante posée à un endroit (torche, lanterne, four) ; swing : elle se balance
const lamp = (col, fx, fy, r, { a = .3, swing = 0 } = {}) => layer(1, p => { p.w = rnd(TAU); }, (p, dt) => { p.w += dt; }, (g, p, t, W, H) => puff(g, col, W * fx + Math.sin(p.w * 1.3) * swing * W, H * fy, r * Math.min(1.1, W / 390 + .1), a * 1.7 * (.8 + .12 * Math.sin(p.w * 11) + .08 * Math.sin(p.w * 23))), { fix: 1 });
// un évènement de temps en temps
const every = (gap, dur, draw) => layer(1, (p, W, H, init) => { p.t = -rnd(init ? 1.5 : gap[0], init ? gap[0] : gap[1]); p.s = Math.random(); p.x = rnd(W); p.y = rnd(H); p.k = null; }, (p, dt) => (p.t += dt) > dur, (g, p, t, W, H) => { if (p.t >= 0) draw(g, p, p.t / dur, W, H); }, { fix: 1 });
const flash = col => every([8, 15], .5, (g, p, k, W, H) => { g.globalAlpha = .16 * (k < .2 || (k > .32 && k < .5) ? 1 : .15) * (1 - k); g.fillStyle = col; g.fillRect(0, 0, W, H); });
const bolt = col => every([2.2, 6], .42, (g, p, k, W, H) => { if (!p.k) { p.k = []; let x = p.x, y = p.y * .8; const a = rnd(TAU); for (let i = 0; i < 8; i++) { p.k.push([x, y]); x += Math.cos(a) * 15 + rnd(-11, 11); y += Math.sin(a) * 15 + rnd(-11, 11); } } g.lineJoin = 'round'; for (const [w, c, a] of [[5, col, .35], [1.5, '#fff', 1]]) { g.globalAlpha = a * (1 - k) * (Math.sin(k * 40) > -.3 ? 1 : .3); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.k.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } });
// gerbe : gravats qui tombent du plafond, ou lave qui jaillit
const burst = (cols, { up, gap = [4, 9] } = {}) => every(gap, 1.7, (g, p, k, W, H) => { if (!p.k) p.k = Array.from({ length: 16 }, () => ({ vx: rnd(-46, 46), vy: up ? -rnd(170, 330) : rnd(0, 60), r: rnd(1.3, 3.4), c: pick(cols) })); const s = k * 1.7; for (const q of p.k) { const x = p.x + q.vx * s, y = (up ? H + 4 : -6) + q.vy * s + (up ? 210 : 260) * s * s; if (up) puff(g, q.c, x, y, q.r * 4, .5 * (1 - k)); g.globalAlpha = 1 - k * .6; g.fillStyle = up ? '#ffe9a0' : q.c; g.beginPath(); g.arc(x, y, q.r, 0, TAU); g.fill(); } });
// grande ombre de dragon qui passe
const dragon = every([7, 13], 6, (g, p, k, W, H) => { const d = p.s < .5 ? 1 : -1, s = Math.min(W, 420) * .26, x = d > 0 ? -s * 2 + k * (W + s * 4) : W + s * 2 - k * (W + s * 4), y = H * (.18 + p.s * .5) + Math.sin(k * 9) * 8, f = Math.sin(k * 26) * s * .28; g.save(); g.translate(x, y); g.scale(d, 1); g.globalAlpha = .34; g.fillStyle = '#04120a'; g.beginPath(); g.moveTo(s * 1.25, -s * .06); g.lineTo(s * .8, -s * .14); g.quadraticCurveTo(s * .4, -s * .16, s * .25, -s * .1); g.quadraticCurveTo(s * .1, -s * .8 - f, -s * .55, -s * .85 - f); g.quadraticCurveTo(-s * .25, -s * .5 - f * .5, -s * .42, -s * .3); g.quadraticCurveTo(-s * .2, -s * .2, -s * .3, -s * .02); g.quadraticCurveTo(-s, s * .06, -s * 1.5, -s * .12); g.quadraticCurveTo(-s, s * .22, -s * .2, s * .16); g.quadraticCurveTo(s * .4, s * .16, s * .8, 0); g.closePath(); g.fill(); g.restore(); });
// roues dentées dans les coins
const cogs = col => layer(3, (p, W, H, init, i) => { p.i = i; }, () => { }, (g, p, t, W, H) => { const [fx, fy, r, n, v] = [[0, .3, 62, 12, .22], [1, .62, 84, 16, -.165], [.06, .95, 48, 10, .27]][p.i], R = r * Math.min(1, W / 390 + .1); g.save(); g.translate(W * fx, H * fy); g.rotate(t * v); g.globalAlpha = .3; g.fillStyle = col; g.beginPath(); for (let k = 0; k < n * 4; k++) { const a = k / (n * 4) * TAU, q = k % 4 < 2 ? R : R * .82; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.moveTo(R * .4, 0); g.arc(0, 0, R * .4, 0, TAU, true); g.fill(); g.restore(); }, { fix: 1 });
// ronces qui remuent sur les bords
const briars = col => layer(6, (p, W, H, init, i) => { p.i = i; p.w = rnd(TAU); p.L = rnd(85, 145); }, (p, dt) => { p.w += dt * .7; }, (g, p, t, W, H) => { const k = p.i % 2 ? -1 : 1, x0 = k > 0 ? -6 : W + 6, y0 = H * (.22 + .3 * (p.i >> 1)), L = p.L * Math.min(1, W / 390 + .1), s = Math.sin(p.w) * 7; g.globalAlpha = .8; g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; const at = u => [x0 + k * L * (1 - (1 - u) * (1 - u)), y0 - Math.sin(u * 2.6) * L * .62 + s * u]; let q = at(0); for (let i = 1; i <= 9; i++) { const n = at(i / 9); g.lineWidth = 13 * (1 - i / 10.5); g.beginPath(); g.moveTo(...q); g.lineTo(...n); g.stroke(); if (i % 2) { g.beginPath(); g.moveTo(n[0] - 3, n[1]); g.lineTo(n[0] + k * 2, n[1] - 13 * (1 - i / 13)); g.lineTo(n[0] + 4, n[1]); g.fill(); } q = n; } }, { fix: 1 });
// ombre des barreaux qui glisse avec la torche
const grid = col => layer(1, p => { p.w = 0; }, (p, dt) => { p.w += dt * .5; }, (g, p, t, W, H) => { const o = Math.sin(p.w) * 16; g.globalAlpha = .34; g.fillStyle = '#000'; for (let x = -40; x < W + 60; x += 62) { g.beginPath(); g.moveTo(x + o, 0); g.lineTo(x + o + 9, 0); g.lineTo(x + o * 2.4 + 15, H); g.lineTo(x + o * 2.4, H); g.fill(); } g.globalAlpha = .14; g.fillStyle = col; for (let x = -40; x < W + 60; x += 62) g.fillRect(x + o + 9, 0, 1, H); }, { fix: 1 });
// sable porté par le vent
const sand = (n, cols) => layer(n, (p, W, H, init) => { p.x = init ? rnd(W) : -30; p.y = rnd(H); p.v = rnd(120, 300); p.l = rnd(8, 26); p.c = pick(cols); p.w = rnd(TAU); }, (p, dt, t, W) => { p.x += p.v * dt * (.75 + .25 * Math.sin(t * .8)); p.y += Math.sin(t * 2 + p.w) * 8 * dt; return p.x > W + 30; }, (g, p) => { g.globalAlpha = .5; g.fillStyle = p.c; g.fillRect(p.x, p.y, p.l, 1.2); });
// chutes d'eau sur les côtés
const cascade = col => layer(34, (p, W, H, init) => { const s = Math.random() < .5; p.x = s ? rnd(W * .13) : W - rnd(W * .13); p.y = init ? rnd(H) : -60; p.v = rnd(260, 430); p.l = rnd(26, 70); p.w = rnd(1, 3); }, (p, dt, t, W, H) => { p.y += p.v * dt; return p.y > H; }, (g, p) => { g.globalAlpha = .4; g.fillStyle = p.w > 2.2 ? '#fff' : col; g.fillRect(p.x, p.y, p.w, p.l); });
// runes des titans : des lettres khmères qui s'allument
const runes = (n, col) => layer(n, (p, W, H, init) => { p.ch = pick([...'កខគឃងចឆជញដតថទធនបផពភមយរលវសហឡអ']); p.x = rnd(16, W - 16); p.y = rnd(20, H - 10); p.s = rnd(17, 32) * Math.min(1, W / 390 + .15); p.l = rnd(3, 6); p.t = init ? rnd(p.l) : -rnd(2); }, (p, dt) => { p.t += dt; p.y -= dt * 5; return p.t > p.l; }, (g, p) => { if (p.t < 0) return; const a = Math.sin(p.t / p.l * Math.PI); puff(g, col, p.x, p.y - p.s * .3, p.s * 1.1, a * .28); g.globalAlpha = a * .85; g.fillStyle = col; g.font = `${p.s}px "Noto Sans Khmer","Khmer OS",sans-serif`; g.textAlign = 'center'; g.fillText(p.ch, p.x, p.y); });
// tourbillon de lucioles (Rêve d'émeraude)
const swirl = (n, cols) => layer(n, (p, W, H) => { p.a = rnd(TAU); p.d = rnd(.1, .62); p.v = rnd(.1, .32); p.r = rnd(1.2, 2.8); p.c = pick(cols); p.w = rnd(TAU); }, (p, dt) => { p.a += p.v * dt; p.w += dt * 2; }, (g, p, t, W, H) => { const x = W / 2 + Math.cos(p.a) * W * p.d, y = H / 2 + Math.sin(p.a * 1.3 + p.d * 6) * H * p.d, k = .55 + .45 * Math.sin(p.w); puff(g, p.c, x, y, p.r * 7, k * .75); g.globalAlpha = k; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, p.r * .6, 0, TAU); g.fill(); });

// chaînes qui pendent du plafond et se balancent ; un trousseau de clés au bout de l'une d'elles
const chains = col => layer(4, (p, W, H, init, i) => { p.i = i; p.w = rnd(TAU); p.f = rnd(.5, .9); }, (p, dt) => { p.w += dt * p.f; }, (g, p, t, W, H) => {
  const s = Math.min(1.15, W / 390 + .1), x0 = W * [.05, .2, .82, .95][p.i], n = Math.round(Math.min(H * [.34, .16, .2, .3][p.i], [190, 90, 110, 170][p.i]) / (11 * s)), sw = Math.sin(p.w) * .11;
  g.lineWidth = 2.2 * s; let x = x0, y = -4;
  for (let i = 0; i < n; i++) { const a = sw * (.4 + i / n), L = 11 * s, x2 = x + Math.sin(a) * L, y2 = y + Math.cos(a) * L; g.save(); g.translate((x + x2) / 2, (y + y2) / 2); g.rotate(-a); g.globalAlpha = .75; g.strokeStyle = i % 2 ? '#0c0706' : '#2a1d17'; g.beginPath(); g.ellipse(0, 0, i % 2 ? 1.2 : 3.6 * s, 6.6 * s, 0, 0, TAU); g.stroke(); g.restore(); x = x2; y = y2; }
  if (p.i === 2) { g.globalAlpha = .85; g.strokeStyle = col; g.beginPath(); g.arc(x, y + 7 * s, 7 * s, 0, TAU); g.stroke(); for (const k of [-.35, .1, .5]) { const a = k + sw * 2, u = Math.sin(a), v = Math.cos(a), X = x + u * 13 * s, Y = y + 7 * s + v * 7 * s; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + u * 17 * s, Y + v * 17 * s); g.lineTo(X + u * 17 * s + v * 5 * s, Y + v * 17 * s - u * 5 * s); g.stroke(); } }
  else { g.globalAlpha = .75; g.strokeStyle = '#1c120e'; g.lineWidth = 3 * s; g.beginPath(); g.arc(x, y + 8 * s, 8 * s, 0, TAU); g.stroke(); }
}, { fix: 1 });

/* ---- recettes ---- */
const R = {
  // donjons
  rfc: c => [lamp('#ff5a1a', .5, 1.02, 330, { a: .4 }), rise(40, [c, '#ffb04a', '#ff7a2a']), burst(['#ff8a2a', '#ffc04a'], { up: 1, gap: [3, 6] }), fall(10, ['#6a3a2a'], { v: [12, 26], a: .7 })],
  stockade: c => [lamp('#ffa04a', .02, .3, 190, { a: .34 }), lamp('#ffa04a', .98, .55, 190, { a: .34 }), grid(c), eyes(2, '#ff6a4a'), fall(16, [c], { size: [.7, 1.5], v: [6, 18], a: .6 })],
  wc: c => [fog(6, c, { a: .2 }), rise(18, [c, '#d8ff9a'], { v: [8, 22], kind: 'spore', wob: 20 }), eyes(3, '#e8ff5a', 1), fall(7, ['#bfffe0'], { v: [230, 340], kind: 'drop' })],
  dm: c => [lamp('#ffb84a', .5, .06, 260, { a: .4, swing: .16 }), fall(34, [c, '#8a7050'], { size: [.7, 1.7], v: [9, 26], a: .7 }), burst(['#8a6a44', '#5f4a34', '#b08a54'])],
  rfk: c => [briars('#14160a'), rise(16, [c, '#fff0a0'], { v: [7, 18], kind: 'spore' }), eyes(3, '#ffb03a'), fog(3, c, { a: .13 })],
  smgy: c => [fog(6, '#c89aa0', { a: .17 }), wisps(4, '#ffc8d0'), bats(3), lamp(c, .5, .1, 220, { a: .2 })],
  gnomer: c => [cogs('#0c1f06'), fog(4, c, { a: .16 }), rise(20, [c], { kind: 'bubble', v: [18, 44] }), bolt(c), bolt('#d8ffb0'), twinkle(8, [c, '#fff8b0'])],
  bfd: c => [beams(4, '#bfeaff'), fish(7, ['#0a2438', '#17506e', '#2f86a8']), rise(28, [c, '#d8f4ff'], { kind: 'bubble', v: [20, 58], size: [1, 3] })],
  sfk: c => [flash('#d8d0ff'), fog(4, c, { a: .15 }), fall(46, ['#b8b0e8'], { v: [330, 520], wind: -40, kind: 'drop', a: .5 }), bats(6)],
  rfd: c => [briars('#0a1a26'), fog(5, '#d8f0ff', { a: .16 }), fall(56, ['#ffffff', c], { kind: 'flake', v: [18, 52], wind: 10, size: [1, 3] }), twinkle(6, ['#e8f8ff'])],
  smcath: c => [beams(6, c, { a: .2 }), twinkle(8, [c]), rise(20, [c, '#fff0b8'], { v: [6, 18], kind: 'spore', wob: 10 }), lamp('#ff5a3a', .5, 1.03, 260, { a: .2 })],
  ulda: c => [runes(9, '#8fe8ff'), fall(22, [c], { size: [.7, 1.6], v: [6, 18], a: .6 }), lamp('#8fe8ff', .5, .1, 200, { a: .14 })],
  zf: c => [beams(4, c, { a: .16, sun: 1 }), sand(52, [c, '#ffe0a0', '#b8843a']), lamp('#fff0b0', .5, -.02, 260, { a: .3 })],
  mara1: c => [fog(4, '#8ae04a', { a: .12 }), twinkle(18, [c, '#e8d8ff', '#c8a8ff']), rise(16, [c, '#b0f070'], { v: [7, 20], kind: 'spore' })],
  mara2: c => [cascade(c), fog(6, '#d8f8ff', { a: .2 }), rise(14, ['#d8f8ff', c], { kind: 'bubble', v: [14, 34] }), fall(9, ['#7fd88a'], { kind: 'leaf', v: [18, 34], size: [1.6, 2.8] })],
  st1: c => [fog(5, c, { a: .16 }), eyes(3, '#7fffa8', 1), rise(22, [c, '#c8ffe0'], { kind: 'bubble', v: [14, 40] }), fall(7, ['#a8ffd8'], { v: [220, 330], kind: 'drop' })],
  st2: c => [fog(5, c, { a: .16, low: false }), dragon, swirl(26, [c, '#e8ffb0', '#7fffb0']), fall(8, [c, '#4f9a3a'], { kind: 'leaf', v: [14, 30], size: [1.6, 3] })],
  brd1: c => [lamp('#ff5a1a', .5, 1.03, 320, { a: .36 }), grid(c), rise(30, [c, '#ffd27a', '#ff6a2a']), burst(['#ff8a2a', '#ffd070'], { up: 1, gap: [4, 8] }), eyes(2, '#ffb84a'), chains('#e0b860')],
  brd2: c => [lamp('#ff6a1a', .5, 1.03, 320, { a: .32 }), beams(4, c, { a: .14 }), rise(30, [c, '#ffd27a', '#ff6a2a']), twinkle(8, ['#ffd76a', '#fff0b0']), burst(['#ff8a2a', '#ffd070'], { up: 1, gap: [4, 8] })],
  dme: c => [beams(4, c, { a: .16 }), briars('#140a16'), rise(20, [c, '#ff9ad0', '#fff0a0'], { v: [7, 20], kind: 'spore', wob: 18 }), fall(10, [c, '#e87ab0'], { kind: 'leaf', v: [16, 32], size: [1.4, 2.6] }), eyes(2, '#d8ff6a')],
  dmn: c => [lamp('#ffb04a', .5, .08, 240, { a: .34, swing: .12 }), fall(26, [c, '#b09a70'], { size: [.8, 1.8], v: [9, 26], a: .7 }), rise(14, ['#ffe08a', '#fff6d0'], { kind: 'bubble', v: [16, 36], size: [1, 2.6] }), burst(['#8a6a44', '#b08a54'], { gap: [4, 8] })],
  dmw: c => [fog(4, c, { a: .16 }), swirl(24, [c, '#e8c8ff', '#a86ae0']), bolt(c), twinkle(12, [c, '#f0e0ff']), eyes(2, '#e08aff')],
  lbrs: c => [lamp('#ff5a2a', .5, 1.03, 300, { a: .3 }), rise(22, [c, '#ffb04a']), fall(20, ['#6a5a50', '#8a7060'], { size: [.8, 1.8], v: [12, 30], a: .7 }), eyes(3, '#ff8a4a'), chains('#b09a78')],
  ubrs: c => [lamp('#ff4a1a', .5, 1.02, 340, { a: .4 }), dragon, rise(34, [c, '#ffd27a', '#ff8a2a'], { v: [34, 80] }), fall(24, ['#3a3030', '#6a5a58'], { kind: 'flake', v: [14, 34], wind: 16, size: [1, 2.2] }), flash('#ffb08a')],
  scholo: c => [fog(5, c, { a: .18 }), wisps(4, '#c8ffe0'), runes(8, '#9fe8c0'), lamp(c, .5, .1, 220, { a: .2, swing: .1 }), bats(3)],
  strat: c => [lamp('#ff5a1a', .5, 1.02, 340, { a: .44 }), rise(38, [c, '#ffb04a', '#ff7a2a'], { v: [34, 84] }), fall(34, ['#c8c0b8', '#8a8480'], { kind: 'flake', v: [14, 36], wind: 14, size: [1, 2.4], a: .6 }), burst(['#ff8a2a', '#ffd070'], { up: 1, gap: [3, 6] })],
  ameth: c => [fog(6, '#d8e8ff', { a: .2 }), wisps(6, '#e8f4ff'), beams(3, c, { a: .12 }), rise(14, [c, '#ffffff'], { v: [7, 20], kind: 'spore', wob: 16 })],
  echo: c => [lamp(c, .5, 1.02, 300, { a: .32 }), fog(3, c, { a: .12 }), rise(26, [c, '#d8ff9a']), eyes(3, '#ffb03a'), fall(8, ['#c8d86a'], { kind: 'leaf', v: [18, 34], size: [1.6, 2.8] })],
  fange: c => [fog(6, '#6a5a2a', { a: .2 }), rise(24, ['#2a2412', c, '#5a4a1e'], { kind: 'bubble', v: [14, 40], size: [1.4, 3.4] }), lamp('#ff9a3a', .5, .02, 200, { a: .3 }), fall(12, ['#1a160c'], { v: [30, 70], a: .7 })],
  aq20: c => [beams(4, c, { a: .18, sun: 1 }), sand(56, [c, '#ffe6a8', '#c08a3a']), twinkle(8, ['#8ad8ff', '#e0f6ff']), lamp('#fff0b0', .72, .02, 240, { a: .3 })],
  mc: c => [lamp('#ff4a0a', .5, 1.02, 380, { a: .5 }), rise(48, [c, '#ffd04a', '#ff7a1a'], { v: [30, 84] }), burst(['#ff6a1a', '#ffd04a'], { up: 1, gap: [2, 5] }), fall(12, ['#4a2a20'], { v: [16, 40], size: [1.4, 3], a: .8 }), flash('#ff9a5a')],
  ony: c => [fog(4, c, { a: .16 }), dragon, rise(26, [c, '#ffb04a']), eyes(3, '#ffb03a', 1), fall(14, ['#6a5048'], { v: [14, 34], size: [1, 2.4], a: .7 }), flash('#ff8a4a')],
  zg: c => [fog(5, c, { a: .16 }), fall(14, [c, '#6ab04a', '#c89a3a'], { kind: 'leaf', v: [18, 38], size: [1.8, 3.2] }), rise(18, ['#ff4a4a', '#c8202a'], { v: [8, 22], kind: 'spore' }), eyes(3, '#ff5a4a', 1), beams(3, '#d8ffb0', { a: .1 })],
  bwl: c => [lamp('#ff3a2a', .5, .06, 280, { a: .3 }), dragon, swirl(20, ['#ff5a4a', '#5ad87a', '#5a9aff', '#ffd05a', '#c87aff']), rise(22, [c, '#ff9a6a']), chains('#a08a90')],
  aq40: c => [fog(5, c, { a: .18, low: false }), runes(12, c), sand(18, ['#d8b060', c]), eyes(4, c, 1), twinkle(10, [c, '#f0ffd0'])],
  // élites et examen : par type
  embers: c => [lamp(c, .5, 1.04, 280, { a: .3 }), rise(34, [c, '#ffd27a'])],
  fel: c => [lamp(c, .5, 1.04, 280, { a: .26 }), rise(30, [c, '#d8ff8a']), fog(3, c, { a: .12 })],
  bubbles: c => [beams(2, c, { a: .1 }), rise(26, [c, '#e0f6ff'], { kind: 'bubble', v: [18, 50] })],
  snow: c => [fall(50, ['#fff', c], { kind: 'flake', wind: 8 })],
  dust: c => [beams(2, c, { a: .1, sun: 1 }), fall(30, [c, '#ffe6b0'], { size: [.8, 1.8], v: [8, 22], wind: 9, a: .75 })],
  leaves: c => [fall(20, [c, '#c08a3a'], { kind: 'leaf', v: [22, 48], wind: 12, size: [2, 3.6] }), beams(2, c, { a: .09 })],
  sparks: c => [bolt(c), twinkle(16, [c, '#fff']), rise(10, [c])],
  mist: c => [fog(8, c, { a: .2 }), bats(2)],
  thorns: c => [briars('#17180a'), rise(14, [c], { v: [7, 18], kind: 'spore' })],
  bars: c => [grid(c), lamp('#ffa04a', .02, .4, 190)],
  rays: c => [beams(6, c, { a: .17 }), twinkle(10, [c])],
};

/* ---- moteur ---- */
const live = new Map();   // canevas → état
let raf = 0, last = 0, time = 0, tick = 0;
function setup(cv) {
  const b = cv.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height); if (!W || !H) return null;
  const q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q;
  const small = cv.dataset.fx && H < 320, L = (R[cv.dataset.k] || R[cv.dataset.t] || R.dust)(cv.dataset.c || '#e0b34a');
  const S = { W, H, q, g: cv.getContext('2d'), L: L.map(l => { const n = l.fix || l.n < 4 ? l.n : Math.max(3, Math.round(l.n * (small ? .4 : 1))); return { ...l, P: Array.from({ length: n }, (_, i) => { const p = {}; l.make(p, W, H, true, i); return p; }) }; }) };
  live.set(cv, S); return S;
}
function paint(S, dt) {
  const { g, W, H, q } = S;
  g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H);
  for (const l of S.L) for (let i = 0; i < l.P.length; i++) { const p = l.P[i]; if (l.run(p, dt, time, W, H)) l.make(p, W, H, false, i); l.draw(g, p, time, W, H); }
  g.globalAlpha = 1;
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  if (now - last < 31) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  if (tick++ % 8 === 0) {
    const all = [...document.querySelectorAll('canvas[data-k]')];
    for (const cv of live.keys()) if (!cv.isConnected) live.delete(cv);
    for (const cv of all) { const S = live.get(cv); if (!S || (tick % 40 === 1 && Math.abs(cv.clientHeight - S.H) > 2)) setup(cv); }
    if (!all.length) return stop();
  }
  // une panne d'effet ne doit jamais gêner la leçon : on l'éteint
  try { for (const S of live.values()) paint(S, dt); } catch (e) { console.error('fx', e); setFx(false); }
}
function stop() { cancelAnimationFrame(raf); raf = 0; live.clear(); }
// une seule image quand les animations sont réduites
function once() { setTimeout(() => document.querySelectorAll('canvas[data-k]').forEach(cv => { if (live.has(cv)) return; const S = setup(cv); if (S) for (let i = 0; i < 2; i++) paint(S, .03); }), 60); }
let off = false;
export const setFx = on => { off = !on; if (off) { stop(); document.querySelectorAll('canvas[data-k]').forEach(x => x.remove()); } };
export function runFx() { if (off || raf) return; if (still()) return once(); last = performance.now(); tick = 0; raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (document.querySelector('canvas[data-k]')) runFx(); });
// k : donjon ou rien ; t : type de l'ambiance
export const fxCanvas = (k, t = {}, cls = 'artfx') => off ? '' : `<canvas class="${cls}" data-fx="1" data-k="${k || t.fx || 'dust'}" data-t="${t.fx || 'dust'}" data-c="${t.c || '#e0b34a'}" aria-hidden="true"></canvas>`;
