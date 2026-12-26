// Écriture manuscrite : tracer une lettre, une syllabe ou un mot khmer au doigt, avec une médaille.
// Moteur repris de la page de test (lab/ecriture.html) : la lettre est rendue en police manuscrite (Battambang),
// réduite à son squelette, puis comparée au tracé (couverture + précision, cartes de distance).
// Jamais bloquant : un bouton « Passer » partout, aucune perte de points de vie.
import { esc, speak } from './core.js';

const G = 72;
const FONT = '400 1px "Battambang"';
export const POOL = [...'កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ'];
// lettres que l'on confond souvent à la main (s'ajoutent aux rivales trouvées automatiquement)
const TWINS = { 'ក': 'គត', 'គ': 'កត', 'ត': 'កគ', 'ខ': 'ឃ', 'ឃ': 'ខយ', 'ច': 'ជឆ', 'ជ': 'ដឈ', 'ឈ': 'ជ', 'ឆ': 'ច', 'ដ': 'ជឌ', 'ឌ': 'ដ', 'ឋ': 'ឌ', 'ឍ': 'ធ', 'ទ': 'ធ', 'ធ': 'ទ', 'ប': 'ព', 'ព': 'ប', 'ម': 'យឃ', 'យ': 'ម', 'ស': 'ល', 'ល': 'ស', 'ផ': 'ឆ', 'ភ': 'ព', 'ន': 'ទ', 'ង': 'ដ' };

// Glyphes du Mage : consonne (Feu), syllabe (Givre), mot court (Arcane). La note est relative aux autres glyphes du niveau.
export const GLYPHS = {
  fire: { name: 'Feu', what: 'une consonne', icon: 'g_fire', color: '#ff7a3a', spell: 'Boule de feu', silver: 'le boss perd 2 crans', gold: 'le boss perd 3 crans',
    items: [['ក', 'ko'], ['ម', 'mô'], ['ស', 'so'], ['ដ', 'do'], ['ច', 'cho'], ['ន', 'nô']] },
  frost: { name: 'Givre', what: 'une syllabe', icon: 'g_frost', color: '#69ccf0', spell: 'Éclair de givre', silver: 'le boss perd 2 crans et ne fait pas d\'assaut au cycle suivant', gold: 'le boss perd 2 crans et reste gelé 2 cycles',
    items: [['កា', 'ka'], ['គី', 'ki'], ['ដូ', 'dou'], ['មេ', 'mé'], ['សោ', 'saô'], ['ទៅ', 'tov'], ['ជើ', 'cheu'], ['នំ', 'num']] },
  arcane: { name: 'Arcane', what: 'un mot court', icon: 'g_arcane', color: '#c89bff', spell: 'Projectiles des arcanes', silver: '2 projectiles : le boss perd 2 crans et une mauvaise réponse est effacée', gold: '3 projectiles : le boss perd 3 crans et une mauvaise réponse est effacée',
    items: [['ទឹក', 'teuk · eau'], ['មុខ', 'muk · visage'], ['ដៃ', 'dai · main'], ['ផ្ទះ', 'phteah · maison'], ['ត្រី', 'trei · poisson'], ['ឆ្កែ', 'chhkae · chien'], ['បាយ', 'bay · riz'], ['សៀវភៅ', 'siev phov · livre']] }
};
export const MEDALS = ['', 'Bronze', 'Argent', 'Or'];
const MCOL = ['#ff6a5a', '#d08a4a', '#d6dde6', '#ffd24a'];
const medalOf = p => p >= 80 ? 3 : p >= 64 ? 2 : p >= 48 ? 1 : 0;

/* ---------- Moteur ---------- */
let fontReady = null;
export const loadFont = () => (fontReady = fontReady || document.fonts.load('400 40px "Battambang"', POOL.join('') + 'ាីុូេើោៅៃំះ្ឹៀវ').catch(() => {}));
const refCache = {};
function layout(text) {
  const g = document.createElement('canvas').getContext('2d'); g.font = FONT.replace('1px', '100px');
  const w = g.measureText(text).width / 100, size = Math.min(G * .62, G * .86 / Math.max(w, .01));
  return { size, x0: G / 2 - w * size / 2 };
}
function glyphMask(ch, lay) {
  const key = ch + (lay ? '@' + lay.size.toFixed(2) + ',' + lay.x0.toFixed(2) : '');
  if (refCache[key]) return refCache[key];
  lay = lay || layout(ch);
  const c = document.createElement('canvas'); c.width = c.height = G; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = FONT.replace('1px', lay.size + 'px');
  g.fillText(ch, lay.x0, G * .6);
  const d = g.getImageData(0, 0, G, G).data, mask = new Uint8Array(G * G);
  for (let i = 0; i < G * G; i++) mask[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  return (refCache[key] = { mask, skel: thin(mask) });
}
function thin(src) {
  const m = src.slice(), at = (x, y) => (x < 0 || y < 0 || x >= G || y >= G) ? 0 : m[y * G + x];
  let changed = true;
  while (changed) {
    changed = false;
    for (const step of [0, 1]) {
      const del = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        if (!m[y * G + x]) continue;
        const p = [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];
        const B = p.reduce((a, b) => a + b, 0); if (B < 2 || B > 6) continue;
        let A = 0; for (let i = 0; i < 8; i++) if (!p[i] && p[(i + 1) % 8]) A++; if (A !== 1) continue;
        if (step === 0 && (p[0] * p[2] * p[4] || p[2] * p[4] * p[6])) continue;
        if (step === 1 && (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue;
        del.push(y * G + x);
      }
      if (del.length) { changed = true; del.forEach(i => m[i] = 0); }
    }
  }
  return m;
}
function distMap(mask) {
  const D = new Float32Array(G * G), INF = 1e9;
  for (let i = 0; i < G * G; i++) D[i] = mask[i] ? 0 : INF;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x; let v = D[i];
    if (x > 0) v = Math.min(v, D[i - 1] + 3); if (y > 0) { v = Math.min(v, D[i - G] + 3); if (x > 0) v = Math.min(v, D[i - G - 1] + 4); if (x < G - 1) v = Math.min(v, D[i - G + 1] + 4); } D[i] = v; }
  for (let y = G - 1; y >= 0; y--) for (let x = G - 1; x >= 0; x--) { const i = y * G + x; let v = D[i];
    if (x < G - 1) v = Math.min(v, D[i + 1] + 3); if (y < G - 1) { v = Math.min(v, D[i + G] + 3); if (x < G - 1) v = Math.min(v, D[i + G + 1] + 4); if (x > 0) v = Math.min(v, D[i + G - 1] + 4); } D[i] = v; }
  for (let i = 0; i < G * G; i++) D[i] /= 3;
  return D;
}
const bbox = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; pts.forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); return { x0: a, y0: b, x1: c, y1: d, w: Math.max(1e-6, c - a), h: Math.max(1e-6, d - b) }; };
const maskPts = m => { const p = []; for (let i = 0; i < G * G; i++) if (m[i]) p.push([i % G, (i / G) | 0]); return p; };
const at = (D, x, y) => { const xi = Math.round(x), yi = Math.round(y); return (xi >= 0 && yi >= 0 && xi < G && yi < G) ? D[yi * G + xi] : 30; };
function align(pts, skel, dS) {
  if (pts.length < 2) return pts;
  const u = bbox(pts), r = bbox(skel), k0 = Math.sqrt((r.w / u.w) * (r.h / u.h));
  const ucx = (u.x0 + u.x1) / 2, ucy = (u.y0 + u.y1) / 2, rcx = (r.x0 + r.x1) / 2, rcy = (r.y0 + r.y1) / 2;
  const sample = pts.filter((_, i) => i % 2 === 0);
  let bestT = null, bestE = 1e9;
  for (const ks of [.7, .78, .86, .94, 1, 1.06, 1.14, 1.22, 1.3]) for (const ar of [.88, 1, 1.12]) for (let dx = -6; dx <= 6; dx += 1.5) for (let dy = -6; dy <= 6; dy += 1.5) {
    const sx = k0 * ks * ar, sy = k0 * ks / ar; let e = 0;
    for (const [x, y] of sample) e += Math.min(6, at(dS, rcx + dx + (x - ucx) * sx, rcy + dy + (y - ucy) * sy));
    if (e < bestE) { bestE = e; bestT = [sx, sy, dx, dy]; }
  }
  const [sx, sy, dx, dy] = bestT;
  return pts.map(([x, y]) => [rcx + dx + (x - ucx) * sx, rcy + dy + (y - ucy) * sy]);
}
let SIG = 1.6, NEAR = 2, GAP = 2.5;
const tol = (norm, strict) => { if (strict) { SIG = norm ? 2.4 : 1.6; NEAR = norm ? 2.8 : 2; GAP = norm ? 4.2 : 3.4; } else { SIG = norm ? 3 : 2.2; NEAR = norm ? 3.3 : 2.6; GAP = norm ? 3.6 : 2.9; } };
const refOf = ch => { const r = glyphMask(ch); if (!r.sk) { r.sk = maskPts(r.skel); r.dS = distMap(r.skel); } return r; };
function scoreAgainst(ch, raw, norm, strict) {
  tol(norm, strict);
  const ref = refOf(ch), pts = norm ? align(raw, ref.sk, ref.dS) : raw;
  if (pts.length < 4) return { s: 0, cov: 0, prec: 0, pts, ref };
  const um = new Uint8Array(G * G); pts.forEach(([x, y]) => { const xi = Math.round(x), yi = Math.round(y); if (xi >= 0 && yi >= 0 && xi < G && yi < G) um[yi * G + xi] = 1; });
  const dU = distMap(um), dR = ref.dS;
  let cov = 0; ref.sk.forEach(([x, y]) => cov += Math.exp(-((dU[y * G + x] / SIG) ** 2))); cov /= ref.sk.length;
  let prec = 0; pts.forEach(([x, y]) => prec += Math.exp(-((at(dR, x, y) / SIG) ** 2))); prec /= pts.length;
  return { s: 2 * cov * prec / Math.max(1e-6, cov + prec), cov, prec, pts, ref, dU, dR, near: NEAR };
}
const uniqCache = {};
function uniq(T, Wn) {
  const key = T + Wn + GAP; if (uniqCache[key]) return uniqCache[key];
  const t = refOf(T), w = refOf(Wn), wp = w.sk;
  const wm = new Uint8Array(G * G); wp.forEach(([x, y]) => { const xi = Math.round(x), yi = Math.round(y); if (xi >= 0 && yi >= 0 && xi < G && yi < G) wm[yi * G + xi] = 1; });
  const dW = distMap(wm);
  return (uniqCache[key] = { onlyT: t.sk.filter(([x, y]) => dW[y * G + x] > GAP), onlyW: wp.filter(([x, y]) => at(t.dS, x, y) > GAP) });
}
function twinMargin(r, T, Wn) {
  const u = uniq(T, Wn), near = ([x, y]) => at(r.dU, x, y) <= NEAR;
  const a = u.onlyT.length >= 5 ? u.onlyT.filter(near).length / u.onlyT.length : 1, b = u.onlyW.length >= 5 ? u.onlyW.filter(near).length / u.onlyW.length : 0;
  return { m: a - b, a, b };
}
const bigKm = t => `<b class="wp-km">${esc(t)}</b>`;

// Note d'une lettre : repasser (forme seule), recopier (une autre lettre nette plafonne), de mémoire (jumelles comprises)
export function judgeLetter(mode, target, raw) {
  const norm = mode !== 'trace';
  let note = '', dbg = '';
  if (mode !== 'trace' && POOL.includes(target)) {
    const rs = scoreAgainst(target, raw, norm, true);
    const others = POOL.filter(t => t !== target).map(t => ({ t, s: scoreAgainst(t, raw, norm, true).s }));
    const rival = others.reduce((a, b) => b.s > a.s ? b : a);
    scoreAgainst(target, raw, norm, true);
    const suspects = [...new Set([...(TWINS[target] || ''), ...others.filter(o => o.s > rs.s - .06).map(o => o.t)])];
    const tw = suspects.map(t => ({ t, ...twinMargin(rs, target, t) }));
    const worst = tw.reduce((a, b) => b.m < a.m ? b : a, { m: 1 });
    var cap = 100;
    if (rival.s > rs.s + .03) { cap = 35; note = `Ton tracé ressemble plutôt à ${bigKm(rival.t)}.`; }
    else if (mode === 'memory' && worst.m < -.15) { cap = 35; note = `Ton tracé ressemble plutôt à ${bigKm(worst.t)}.`; }
    else if (mode === 'memory' && worst.m < .2) { cap = 50; note = `Ton tracé ressemble aussi à ${bigKm(worst.t)} : soigne le détail qui les distingue.`; }
    dbg = `reconnaissance ${(rs.s * 100).toFixed(0)} · autre ${rival.t} ${(rival.s * 100).toFixed(0)}`;
  }
  const r = scoreAgainst(target, raw, norm, false);
  const pct = Math.min(cap ?? 100, Math.round(Math.min(1, r.s / .8) * 100));
  return { pct, m: medalOf(pct), note, r, dbg: `forme ${(r.s * 100).toFixed(0)} · ${dbg}` };
}
// Glyphe éclair : note relative aux autres glyphes du même niveau (un gribouillis ressemble un peu à tout)
function judgeGlyph(tier, target, raw) {
  const T = GLYPHS[tier], others = T.items.map(i => i[0]).filter(o => o !== target).map(o => scoreAgainst(o, raw, true, false).s).sort((x, y) => y - x);
  const r = scoreAgainst(target, raw, true, false), base = others.reduce((x, y) => x + y, 0) / others.length, rel = (r.s - base) / (1 - base);
  let pct = Math.round(Math.min(1, Math.max(0, rel) / .65) * 100), note = '';
  if (others[0] > r.s) { pct = Math.min(pct, 35); note = 'Ce tracé ressemble plus à un autre glyphe.'; }
  if (tier === 'frost') { const cs = scoreAgainst([...target][0], raw, true, false).s; if (cs >= r.s - .03 && pct > 35) { pct = 35; note = 'Voyelle oubliée : on dirait la consonne seule.'; } }
  const parts = [], near = ([x, y]) => at(r.dU, x, y) <= 3.3;
  if (tier === 'frost') {
    const lay = layout(target), dC = distMap(glyphMask([...target][0], lay).skel), vowel = r.ref.sk.filter(([x, y]) => dC[y * G + x] > 3.5);
    if (vowel.length >= 4) parts.push(['voyelle', vowel.filter(near).length / vowel.length]);
  }
  if (tier === 'arcane') {
    const b = bbox(r.ref.sk), third = b.w / 3;
    for (let i = 0; i < 3; i++) { const part = r.ref.sk.filter(([x]) => x >= b.x0 + i * third - .01 && x <= b.x0 + (i + 1) * third + .01); if (part.length) parts.push([['gauche', 'milieu', 'droite'][i], part.filter(near).length / part.length]); }
  }
  const miss = parts.filter(([n, c]) => c < (n === 'voyelle' ? .5 : .4));
  if (miss.length && pct > 50) { pct = 50; note = tier === 'frost' ? 'Voyelle oubliée ou trop éloignée.' : `Une partie du mot manque (${miss.map(m => m[0]).join(', ')}).`; }
  return { pct, m: medalOf(pct), note, r, dbg: `forme ${(r.s * 100).toFixed(0)} · fond ${(base * 100).toFixed(0)} · ${parts.map(([n, c]) => `${n} ${(c * 100).toFixed(0)}`).join(' · ')}` };
}

/* ---------- Interface : un cadre de tracé, réutilisable (leçons, atelier, combat) ---------- */
let medalHook = null;
export const onMedal = f => { medalHook = f; };
// opts : { mode: 'trace'|'copy'|'memory'|'glyph', target, label, tier, retry, intro, onDone({ m, pct, skipped }) }
export function writePad(el, opts) {
  const { mode, target, label = '', tier } = opts;
  const glyph = mode === 'glyph';
  const prompt = opts.intro || (mode === 'trace' ? `Repasse sur la lettre ${bigKm(target)}${label ? ` (${esc(label)})` : ''} avec ton doigt.`
    : mode === 'copy' ? `Recopie ${bigKm(target)} dans le cadre.`
    : mode === 'memory' ? `Écris de mémoire la lettre qui se lit <b>« ${esc(label)} »</b>.` : `Mémorise le glyphe : il disparaît dans 4 secondes.`);
  const model = mode === 'copy' ? `<div class="wp-model"><span class="km">${esc(target)}</span><small>${esc(label)}</small></div>`
    : mode === 'memory' ? `<div class="wp-model"><small>de mémoire</small><b>${esc(label)}</b><button class="say sm" data-wsay aria-label="Écouter">🔊</button></div>` : '';
  el.innerHTML = `<div class="wp"><p class="wp-prompt" data-wprompt>${prompt}</p>
    <div class="wp-stage">${model}<canvas class="wp-cv"></canvas></div>
    <div class="wp-btns" data-wbtns><button class="btn ghost" data-wclear>Effacer</button><button class="btn" data-wgo>Valider</button></div>
    <div class="wp-res hidden" data-wres></div>
    <div class="center" data-wskipbox><button class="btn ghost small" data-wskip>${esc(opts.skipLabel || 'Passer')}</button></div></div>`;
  const cv = el.querySelector('canvas'), cx = cv.getContext('2d'), Q = s => el.querySelector(s);
  let strokes = [], drawing = null, shown = null, phase = glyph ? 'show' : 'draw', timer = null, last = null, alive = true;
  const W = () => cv.getBoundingClientRect().width;
  const size = () => { const w = W(); if (!w) return; const d = devicePixelRatio || 1; cv.width = w * d; cv.height = w * d; cx.setTransform(d, 0, 0, d, 0, 0); redraw(); };
  const textOn = (t, col) => { const w = W(), L0 = layout(t); cx.save(); cx.fillStyle = col; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.font = FONT.replace('1px', (L0.size / G * w) + 'px'); cx.fillText(t, L0.x0 / G * w, w * .6); cx.restore(); };
  function redraw(overlay) {
    if (overlay === undefined) overlay = shown; else shown = overlay;
    const w = W(); cx.clearRect(0, 0, w, w);
    cx.strokeStyle = '#e4d6bd'; cx.lineWidth = 1; cx.setLineDash([4, 6]);
    [.25, .5, .75].forEach(f => { cx.beginPath(); cx.moveTo(0, w * f); cx.lineTo(w, w * f); cx.stroke(); }); cx.setLineDash([]);
    if (mode === 'trace' && !overlay) textOn(target, '#dccbaa');
    if (overlay) return drawOverlay(overlay);
    cx.strokeStyle = '#2a2118'; cx.lineWidth = Math.max(5, w * .022); cx.lineCap = cx.lineJoin = 'round';
    strokes.forEach(s => { cx.beginPath(); s.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); if (s.length === 1) cx.lineTo(s[0][0] + .1, s[0][1]); cx.stroke(); });
  }
  function drawOverlay(r) {
    const w = W(), cell = w / G;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (r.ref.mask[y * G + x]) { cx.fillStyle = '#e2d3b6'; cx.fillRect(x * cell, y * cell, cell + .5, cell + .5); }
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (r.ref.skel[y * G + x] && r.dU && r.dU[y * G + x] > r.near) { cx.fillStyle = '#5a5146'; cx.fillRect((x - .7) * cell, (y - .7) * cell, cell * 2.4, cell * 2.4); }
    r.pts.forEach(([x, y]) => { const ok = at(r.dR, x, y) <= r.near; cx.fillStyle = ok ? '#2fa24a' : '#e0412f'; cx.beginPath(); cx.arc(x * cell, y * cell, cell * 1.1, 0, 7); cx.fill(); });
  }
  const rawPts = () => {
    const w = W(), out = [];
    strokes.forEach(s => { for (let i = 0; i < s.length; i++) { const [x, y] = s[i]; if (i === 0) { out.push([x / w * G, y / w * G]); continue; }
      const [px, py] = s[i - 1], dx = x - px, dy = y - py, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / w * G * 2)); for (let j = 1; j <= n; j++) out.push([(px + dx * j / n) / w * G, (py + dy * j / n) / w * G]); } });
    return out;
  };
  function flash() {
    let left = 4; const tick = () => {
      if (!alive) return clearInterval(timer);
      redraw(); textOn(target, '#2a2118'); const w = W(); cx.fillStyle = '#7a2318'; cx.fillRect(0, w - 6, w * left / 4, 6);
      left -= .1;
      if (left <= 0) { clearInterval(timer); phase = 'draw'; redraw(); Q('[data-wprompt]').innerHTML = `Trace le glyphe de mémoire${label ? ` (<b>${esc(label)}</b>)` : ''}.`; }
    }; tick(); timer = setInterval(tick, 100);
  }
  function validate() {
    if (phase !== 'draw' || !strokes.length) return;
    const raw = rawPts(); if (raw.length < 4) return;
    const J = glyph ? judgeGlyph(tier, target, raw) : judgeLetter(mode, target, raw);
    last = J; phase = 'done'; redraw(J.r);
    medalHook?.(target, glyph ? 'glyph' : mode, J.m);
    const res = Q('[data-wres]'); res.classList.remove('hidden');
    res.innerHTML = `<div class="wp-medal" style="color:${MCOL[J.m]}">${J.m ? `🏅 ${MEDALS[J.m]}` : 'À refaire'} · ${J.pct}/100</div>
      ${J.note ? `<p class="small">${J.note}</p>` : ''}${opts.resultNote ? `<p class="small">${opts.resultNote(J.m)}</p>` : ''}
      <div class="wp-legend small"><span><i style="background:#2fa24a"></i>juste</span><span><i style="background:#e0412f"></i>à côté</span><span><i style="background:#5a5146"></i>oublié</span></div>
      ${opts.dbg ? `<div class="wp-dbg">${esc(J.dbg)}</div>` : ''}
      <div class="row" style="margin-top:10px">${opts.retry !== false ? '<button class="btn ghost grow" data-wretry>Réessayer</button>' : ''}<button class="btn grow" data-wnext>Continuer</button></div>`;
    Q('[data-wbtns]').classList.add('hidden'); Q('[data-wskipbox]').classList.add('hidden');
    Q('[data-wretry]')?.addEventListener('click', () => { strokes = []; shown = null; phase = 'draw'; res.classList.add('hidden'); Q('[data-wbtns]').classList.remove('hidden'); Q('[data-wskipbox]').classList.remove('hidden'); redraw(null); });
    Q('[data-wnext]').onclick = () => finish({ m: last.m, pct: last.pct });
  }
  function finish(r) { if (!alive) return; alive = false; clearInterval(timer); ro.disconnect(); opts.onDone?.(r); }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (phase !== 'draw') return; cv.setPointerCapture(e.pointerId); drawing = [pos(e)]; strokes.push(drawing); redraw(null); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; e.preventDefault(); (e.getCoalescedEvents?.() || [e]).forEach(ev => drawing.push(pos(ev))); redraw(null); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drawing = null; }));
  ['touchstart', 'touchmove', 'dblclick', 'contextmenu', 'selectstart'].forEach(t => cv.addEventListener(t, e => e.preventDefault(), { passive: false }));
  Q('[data-wclear]').onclick = () => { if (phase === 'draw') { strokes = []; redraw(null); } };
  Q('[data-wgo]').onclick = validate;
  Q('[data-wskip]').onclick = () => finish({ m: 0, pct: 0, skipped: true });
  Q('[data-wsay]')?.addEventListener('click', () => speak(opts.say || target));
  const ro = new ResizeObserver(size); ro.observe(cv);
  loadFont().then(() => { if (!alive) return; size(); if (glyph) flash(); });
  // test : poser un tracé (coordonnées de la grille 72 × 72) et valider
  el._wtest = { set: pts => { const w = W(); strokes = pts.map(s => s.map(([x, y]) => [x / G * w, y / G * w])); phase = 'draw'; }, validate, get last() { return last; }, mask: (t, sameLayoutAs) => maskPts(glyphMask(t, sameLayoutAs ? layout(sameLayoutAs) : null).skel) };
  return { stop: () => { alive = false; clearInterval(timer); ro.disconnect(); } };
}
// En plein écran, par-dessus le jeu (combat, atelier) : renvoie une promesse
export function writeOverlay(opts) {
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'wp-bg';
    bg.innerHTML = `<div class="wp-sheet panel gold">${opts.title ? `<h3 class="wp-title">${opts.title}</h3>` : ''}<div data-wpad></div></div>`;
    document.body.appendChild(bg);
    writePad(bg.querySelector('[data-wpad]'), { ...opts, onDone: r => { bg.remove(); res(r); } });
  });
}
