// Les tunnels de la Mine : l'entrée des galeries (dessin) et le trajet en wagonnet (canvas, vue à la première personne).
import { sfx } from './core.js';

/* ---------- Une entrée de galerie, en perspective ---------- */
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.max(0, Math.min(255, v))))},${a})`;
const INK = [5, 3, 2], WOOD = '#7a5230', WOOD2 = '#4a2f18';
let uid = 0;
const arch = (x, y, w, h) => `M${(x - w / 2).toFixed(1)} ${y.toFixed(1)}V${(y - h * .5).toFixed(1)}C${(x - w / 2).toFixed(1)} ${(y - h * .84).toFixed(1)} ${(x - w * .28).toFixed(1)} ${(y - h).toFixed(1)} ${x.toFixed(1)} ${(y - h).toFixed(1)}S${(x + w / 2).toFixed(1)} ${(y - h * .84).toFixed(1)} ${(x + w / 2).toFixed(1)} ${(y - h * .5).toFixed(1)}V${y.toFixed(1)}Z`;
// x, y : milieu du seuil ; bend : de quel côté la galerie tourne ; lamp : une lanterne pend à la poutre
export function mouth(x, y, w, h, F, { bend = 0, lamp = true } = {}) {
  const c2 = rgb(F.c2), c = rgb(F.c), id = 'tm' + (++uid), vx = x + bend * w * .2, vy = y - h * .4, N = 6, at = k => { const s = .74 ** k; return [vx + (x - vx) * s, vy + (y - vy) * s, w * s, h * s, s]; };
  let g = `<radialGradient id="${id}"><stop offset="0" stop-color="${F.c}" stop-opacity=".95"/><stop offset=".4" stop-color="${F.c}" stop-opacity=".35"/><stop offset="1" stop-color="${F.c}" stop-opacity="0"/></radialGradient>`, b = '';
  for (let k = 0; k < N; k++) { const [X, Y, W, H, s] = at(k); b += `<path d="${arch(X, Y, W, H)}" fill="${css(mixc(mixc(c2, c, .16), INK, Math.min(1, .12 + k * .19)))}"${k && k % 2 === 0 ? ` stroke="${css(mixc(rgb(WOOD), INK, k * .14))}" stroke-width="${(w * .055 * s).toFixed(1)}"` : ''}/>`; }
  for (let k = 0; k < 9; k++) { const s = .8 ** k * .97, X = vx + (x - vx) * s, Y = vy + (y - vy) * s; b += `<path d="M${(X - w * .26 * s).toFixed(1)} ${Y.toFixed(1)}h${(w * .52 * s).toFixed(1)}" stroke="${css(mixc(rgb(WOOD), INK, k * .09))}" stroke-width="${(h * .035 * s).toFixed(1)}"/>`; }
  const r = d => `<path d="M${x + d * w * .17} ${y}L${vx} ${vy}" stroke="#cbbfae" stroke-width="${(w * .03).toFixed(1)}" stroke-linecap="round" opacity=".9"/>`;
  b += `<g clip-path="url(#${id}c)">${r(-1)}${r(1)}</g><circle class="mtl" cx="${vx}" cy="${vy}" r="${(w * .3).toFixed(1)}" fill="url(#${id})"/>`;
  g += `<clipPath id="${id}c"><path d="M${x - w} ${y}V${(vy + (y - vy) * .13).toFixed(1)}H${x + w}V${y}Z"/></clipPath>`;
  const p = w * .105, post = d => `<path d="M${(x + d * w * .5 - p / 2).toFixed(1)} ${y + 3}l${(-d * w * .015).toFixed(1)} ${(-h * .86).toFixed(1)}h${p.toFixed(1)}l${(d * w * .015).toFixed(1)} ${(h * .86).toFixed(1)}Z" fill="${WOOD}" stroke="#1d120a" stroke-width="1.4"/><path d="M${(x + d * w * .5 + p * .16).toFixed(1)} ${y + 2}v${(-h * .84).toFixed(1)}" stroke="${WOOD2}" stroke-width="${(p * .3).toFixed(1)}"/>`;
  const beam = `<path d="M${(x - w * .66).toFixed(1)} ${(y - h * .82).toFixed(1)}l${(w * 1.32).toFixed(1)} ${(-h * .025).toFixed(1)}v${(-h * .125).toFixed(1)}l${(-w * 1.32).toFixed(1)} ${(h * .025).toFixed(1)}Z" fill="#8a5f38" stroke="#1d120a" stroke-width="1.4"/><path d="M${(x - w * .62).toFixed(1)} ${(y - h * .85).toFixed(1)}h${(w * 1.24).toFixed(1)}" stroke="${WOOD2}" stroke-width="1.8"/>${[-.5, .5].map(d => `<circle cx="${x + d * w}" cy="${(y - h * .885).toFixed(1)}" r="${(w * .022).toFixed(1)}" fill="#cbbfae"/>`).join('')}`;
  const l = w * .075, ly = y - h * .7, lx = x + w * .3, lan = lamp ? `<circle cx="${lx}" cy="${ly + l * 1.2}" r="${l * 4.4}" fill="url(#${id}l)"/><path d="M${lx} ${(y - h * .83).toFixed(1)}V${ly}" stroke="#cbbfae" stroke-width="1.2"/><path d="M${lx - l} ${ly}h${2 * l}l${l * .2} ${l * 2.2}h${-2.4 * l}Z" fill="#ffd98a" stroke="#1d120a" stroke-width="1.2"/>` : '';
  if (lamp) g += `<radialGradient id="${id}l"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>`;
  return `<defs>${g}</defs><path d="${arch(x, y, w * 1.02, h)}" fill="#0a0604"/>${b}${post(-1)}${post(1)}${beam}${lan}`;
}
// une voie, du bas de l'image jusqu'au seuil : traverses puis rails
export function track(x0, y0, x1, y1, g0, g1) {
  const P = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - (1 - t) ** 1.7, e = u * u * (3 - 2 * u); P.push([x0 + (x1 - x0) * e, y0 + (y1 - y0) * u, g0 + (g1 - g0) * u]); }
  const f = v => v.toFixed(1), side = d => 'M' + P.map(p => `${f(p[0] + d * p[2])} ${f(p[1])}`).join('L');
  return `${P.slice(0, -1).map(p => `<path d="M${f(p[0] - p[2] * 1.5)} ${f(p[1])}h${f(p[2] * 3)}" stroke="#5a3c20" stroke-width="${f(p[2] * .24)}"/>`).join('')}<path d="${side(-1)}${side(1)}" fill="none" stroke="#1d120a" stroke-width="4.4"/><path d="${side(-1)}${side(1)}" fill="none" stroke="#b9ad9c" stroke-width="2.4"/>`;
}
// l'entrée seule, pour les réponses d'un carrefour
export const tunSVG = (F, bend = 0) => `<svg class="mtun" viewBox="0 0 120 118" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="120" height="118" fill="${css(mixc(rgb(F.c2), INK, .55))}"/><path d="M0 0H120V34L104 12L82 20L60 6L36 18L18 10L0 36Z" fill="#0d0805"/>${mouth(60, 118, 84, 100, F, { bend })}</svg>`;

/* ---------- Le trajet ---------- */
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PROF = (() => { const a = [[-1, .55], [-1.02, .28]]; for (let j = 0; j <= 10; j++) { const t = Math.PI * (1 - j / 10); a.push([Math.cos(t), -Math.sin(t) * .82]); } a.push([1.02, .28], [1, .55]); return a; })();
const glowOf = col => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, css(col, .95)); g.addColorStop(.35, css(col, .35)); g.addColorStop(1, css(col, 0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return k; };
// F : l'étage (couleurs, décor) ; dir : -1 à gauche, 1 à droite, 0 tout droit ; dive : on plonge ; can : bougies allumées ;
// sign : ce que rappelle le panneau ; until : une promesse à attendre (la voix) ; toucher l'écran abrège le trajet
export function ride(F, { dir = 0, dive = false, can = 3, sign = '', until = null, ms = 1150, still = false } = {}) {
  const end0 = Promise.all([until || 0, new Promise(r => setTimeout(r, ms))]);
  if (still || matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.race([end0, new Promise(r => setTimeout(r, 7000))]);
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'mride'; box.style.setProperty('--c', F.c); box.innerHTML = `<canvas></canvas>${sign ? `<div class="rsign">${sign}</div>` : ''}`; document.body.append(box);
    const cv = box.firstChild, q = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = cv.getContext('2d'); cv.width = W * q; cv.height = H * q; x.scale(q, q);
    const c = rgb(F.c), c2 = rgb(F.c2), rock = mixc(c2, c, .2), wood = rgb('#8a5f38'), lampG = glowOf([255, 206, 120]), ore = glowOf(c), f = Math.max(W, 300) * .8, vs = Math.min(1.45, Math.max(1.1, H / W * .68)), D = .85, seed = Math.random() * 900 | 0, SP = [];
    let t0 = performance.now(), last = t0, pos = 0, fin = 0, stop = false, clack = 0, step = 0, gone = false; end0.then(() => { stop = true; }); setTimeout(() => { stop = true; }, 8000); box.onpointerdown = () => { stop = true; };
    const beat = () => { if (gone || fin) return; sfx('rail'); setTimeout(beat, 860); }; beat(); if (dive) sfx('whoosh');
    const leave = () => { if (gone) return; gone = true; res(); box.classList.add('out'); setTimeout(() => box.remove(), 300); };
    const draw = now => {
      if (gone) return; const dt = Math.min(.05, (now - last) / 1000), T = (now - t0) / 1000; last = now; if (stop && !fin) fin = now;
      const out = fin ? Math.min(1, (now - fin) / 330) : 0, go = Math.min(1, T / .4), v = (2.5 + 10 * go * go) * (dive ? 1.45 : 1); pos += v * dt;
      if ((pos / 1.7 | 0) !== step) { step = pos / 1.7 | 0; clack = 1; } clack *= .84;
      const sway = Math.sin(T * 1.7 + seed) * .35, tn = Math.min(1, T / .7), bend = dir ? dir * Math.sin(Math.min(1, T / 1.5) * Math.PI) * 1.25 + sway * .6 : sway, dip = dive ? Math.sin(Math.min(1, T / 1.3) * Math.PI) * 1.5 : Math.sin(T * 2.3) * .22;
      const hy = H * (.44 - (dive ? .05 * tn : 0)), X = z => bend * z * z * .028, Y = z => dip * z * z * .024, px = (a, z) => W / 2 + (a + X(z)) * f / z, py = (b, z) => hy + (b * vs + Y(z)) * f / z;
      const flick = .93 + .07 * Math.sin(T * 31) + .05 * Math.sin(T * 17.3), lit = z => Math.min(1.15, 1.5 / (1 + z * .3) ** 1.55) * flick * (.6 + .4 * Math.min(1, can / 3));
      x.save(); x.fillStyle = '#050302'; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2); x.rotate(-bend * .05 + Math.sin(T * 23) * .003); x.translate(-W / 2 + Math.sin(T * 41) * 1.2, -H / 2 + clack * 4);
      const i0 = Math.floor(pos / D), pt = (i, j, z) => { const p = PROF[j], n = 1 + (rnd(i * 17 + j * 3.7 + seed) - .3) * .2; return [px(p[0] * n, z), py(j < 1 || j > PROF.length - 2 ? p[1] : p[1] * n, z)]; };
      for (let k = 20; k >= 0; k--) {
        const i = i0 + k, za = Math.max(.24, i * D - pos), zb = (i + 1) * D - pos; if (zb < .3) continue; const L = lit((za + zb) / 2);
        const A = PROF.map((_, j) => pt(i, j, za)), B = PROF.map((_, j) => pt(i + 1, j, zb));
        const quad = (a, b, c3, d, col) => { x.fillStyle = x.strokeStyle = col; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c3); x.lineTo(...d); x.closePath(); x.fill(); x.stroke(); }; x.lineWidth = 1;
        for (let j = 0; j < PROF.length - 1; j++) quad(A[j], A[j + 1], B[j + 1], B[j], css(mixc(INK, rock, L * (.62 + .6 * rnd(i * 5.3 + j * 11.9 + seed)))));
        quad(A[0], A[A.length - 1], B[B.length - 1], B[0], css(mixc(INK, F.deco === 'fire' ? [120, 40, 14] : F.deco === 'lake' ? [44, 54, 110] : [74, 50, 32], L * .9)));
        // traverses et rails
        for (let s = 0; s < 2; s++) { const zs = za + (zb - za) * (s * .5 + .1), zt = zs + .16; if (zs > .3) quad([px(-.52, zs), py(.54, zs)], [px(.52, zs), py(.54, zs)], [px(.52, zt), py(.54, zt)], [px(-.52, zt), py(.54, zt)], css(mixc(INK, wood, lit(zs) * .85))); }
        for (const d of [-1, 1]) quad([px(d * .33 - .022, za), py(.52, za)], [px(d * .33 + .022, za), py(.52, za)], [px(d * .33 + .022, zb), py(.52, zb)], [px(d * .33 - .022, zb), py(.52, zb)], css(mixc(INK, [226, 216, 200], L * 1.05)));
        // le décor de l'étage, dans la roche
        if (F.deco !== 'wood' || i % 3 === 0) for (const d of [0, 1]) { const r1 = rnd(i * 9.1 + d * 5 + seed); if (r1 < .42) continue; const a = (d ? 0.12 + r1 * .16 : .88 - r1 * .16) * Math.PI, ox = px(Math.cos(a) * .97, zb), oy = py(-Math.sin(a) * .74 + r1 * .3, zb), S = f / zb * (.05 + .05 * rnd(i + d)); x.fillStyle = css(mixc(INK, F.deco === 'wood' ? [150, 116, 78] : c, L * 1.25)); x.beginPath(); for (let m = 0; m < 6; m++) { const w2 = m / 6 * 6.283 + r1 * 3, R2 = S * (F.deco === 'gem' ? (m % 2 ? .5 : 1.3) : .8 + .4 * rnd(m + i)); x[m ? 'lineTo' : 'moveTo'](ox + Math.cos(w2) * R2, oy + Math.sin(w2) * R2); } x.fill(); if (F.deco !== 'wood' && F.deco !== 'ore') { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(.8, L); x.drawImage(ore, ox - S * 4, oy - S * 4, S * 8, S * 8); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } }
        // des yeux dans le noir
        if (i % 9 === 4 && zb < 9) { const d = rnd(i + seed) > .5 ? 1 : -1, r0 = Math.max(1.4, f / zb * .022), ex = px(d * .74, zb), ey = py(.12, zb); if (Math.sin(T * 5 + i) > -.86) { x.fillStyle = '#ffd24a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(ex + s * r0 * 1.9, ey, r0, 0, 7); x.fill(); } } }
        // un étai toutes les quatre longueurs, une lanterne un étai sur deux
        if (i % 4 === 0 && za > .3) {
          const w1 = css(mixc(INK, wood, L * 1.15)), w2 = css(mixc(INK, wood, L * .6)), box3 = (l, t, r, b, col) => quad([px(l, za), py(t, za)], [px(r, za), py(t, za)], [px(r, za), py(b, za)], [px(l, za), py(b, za)], col), zd = za + .2;
          for (const d of [-1, 1]) { const a = d * .8; quad([px(a, za), py(-.5, za)], [px(a, zd), py(-.5, zd)], [px(a, zd), py(.55, zd)], [px(a, za), py(.55, za)], w2); box3(Math.min(a, a + d * .15), -.5, Math.max(a, a + d * .15), .55, w1); }
          quad([px(-1, za), py(-.46, za)], [px(1, za), py(-.46, za)], [px(1, zd), py(-.46, zd)], [px(-1, zd), py(-.46, zd)], w2); box3(-1.02, -.62, 1.02, -.46, w1);
          if (i % 8 === 0) { const lx = px(.42, za), ly = py(-.34, za), s = f / za * .05; x.strokeStyle = '#cbbfae'; x.lineWidth = Math.max(1, s * .16); x.beginPath(); x.moveTo(lx, py(-.46, za)); x.lineTo(lx, ly); x.stroke(); x.fillStyle = '#ffe2a0'; x.fillRect(lx - s * .6, ly, s * 1.2, s * 1.7); x.globalCompositeOperation = 'lighter'; x.drawImage(lampG, lx - s * 9, ly - s * 8, s * 18, s * 18); x.globalCompositeOperation = 'source-over'; }
        }
      }
      // la lumière au bout, quand on arrive
      const g0 = .16 + out * 1.3, gx = px(0, 16), gy = py(-.1, 16), gr = f * g0; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + out * .5; x.drawImage(ore, gx - gr, gy - gr, gr * 2, gr * 2); if (out) x.drawImage(lampG, gx - gr * 1.4, gy - gr * 1.4, gr * 2.8, gr * 2.8); x.globalAlpha = 1;
      // étincelles des roues
      if (go > .5 && SP.length < 90) for (let n = 0; n < (Math.abs(bend) > .7 || dive ? 3 : 1); n++) { const d = Math.random() < .5 ? -1 : 1; SP.push({ x: W / 2 + d * W * .37, y: H * .87, vx: d * (60 + Math.random() * 260), vy: -120 - Math.random() * 360, l: 1 }); }
      x.lineCap = 'round'; for (let n = SP.length - 1; n >= 0; n--) { const s = SP[n]; s.l -= dt * 2.3; if (s.l <= 0) { SP.splice(n, 1); continue; } s.vy += 900 * dt; const ax = s.x, ay = s.y; s.x += s.vx * dt; s.y += s.vy * dt; x.strokeStyle = `rgba(255,${150 + 90 * s.l | 0},${80 * s.l | 0},${s.l})`; x.lineWidth = 2.4 * s.l + .4; x.beginPath(); x.moveTo(ax, ay); x.lineTo(s.x, s.y); x.stroke(); }
      x.globalCompositeOperation = 'source-over'; x.restore();
      // l'avant du wagonnet, avec tes bougies
      const cy = H * .885 + clack * 3 + (1 - go) * 26, cx = W / 2 + bend * 7; x.fillStyle = '#1a120c'; x.beginPath(); x.moveTo(cx - W * .43, cy); x.lineTo(cx + W * .43, cy); x.lineTo(cx + W * .54, H + 40); x.lineTo(cx - W * .54, H + 40); x.fill();
      x.fillStyle = '#4b4f55'; x.fillRect(cx - W * .45, cy - 7, W * .9, 15); x.fillStyle = '#8b9299'; x.fillRect(cx - W * .45, cy - 7, W * .9, 3.4); x.fillStyle = '#c9cfd4'; for (let n = 0; n < 7; n++) { x.beginPath(); x.arc(cx + (n - 3) * W * .135, cy + 2, 2.4, 0, 7); x.fill(); }
      for (let n = 0; n < can; n++) { const bx = cx + (n - (can - 1) / 2) * 42, fl = Math.sin(T * 19 + n * 2) * 2; x.fillStyle = '#f3e6c4'; x.fillRect(bx - 5.5, cy - 27, 11, 21); x.fillStyle = '#ff9a2a'; x.beginPath(); x.moveTo(bx - 5, cy - 29); x.quadraticCurveTo(bx - 7 + fl, cy - 40, bx + fl * 1.6, cy - 52); x.quadraticCurveTo(bx + 7 + fl, cy - 40, bx + 5, cy - 29); x.fill(); x.fillStyle = '#fff2b0'; x.beginPath(); x.moveTo(bx - 2.6, cy - 29); x.quadraticCurveTo(bx - 3 + fl, cy - 36, bx + fl, cy - 43); x.quadraticCurveTo(bx + 3.4 + fl, cy - 36, bx + 2.6, cy - 29); x.fill(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(lampG, bx - 46, cy - 84, 92, 92); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
      if (out) { x.fillStyle = css(mixc(c, [255, 236, 190], .55), out * out * .92); x.fillRect(0, 0, W, H); }
      if (out >= 1) return leave(); requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw); setTimeout(leave, 9500);   // garde-fou : onglet en arrière-plan
  });
}
