// Acte 3 : le navire, dessiné pièce par pièce. Chaque bâtiment du Bastion a sa couche, à cinq états (0 : pièce de fortune, 4 : au maximum).
// shipG({ f, lv, sail, fig }) rend le navire seul (proue à droite, ligne de flottaison à y = 240) ; shipScene() l'entoure d'une mer, d'un quai ou d'une nuit.
// Couleurs par camp : trois-mâts à voiles bleues pour l'Alliance, jonque rouge à proue cornue pour la Horde.
const S = {
  A: { sail: ['#4f86d9', '#2f5ba8', '#8fb8f2'], wood: '#8a5a34', dark: '#4a2d1a', trim: '#e6c35a' },
  H: { sail: ['#c8452f', '#8c2418', '#ee8a63'], wood: '#7a4a2c', dark: '#3d2214', trim: '#d9d0b8' }
};
export const SAILS = { cor: ['#3b3a4c', '#1e1d2a', '#6d6a86'], exp: ['#3f9a72', '#226349', '#8fd9b2'], neg: ['#d98b3a', '#9c5a1c', '#ffc988'], gold: ['#f2c94c', '#b8861c', '#fff0b0'], pir: ['#2b2630', '#141118', '#5a5060'], ghost: ['#7fb8b0', '#4b7f7a', '#c9efe8'] };
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, ln = (d, s, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const r = (x, y, w, h, f, rx = 0, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${rx ? `rx="${rx}"` : ''} ${k}/>`, o = (x, y, a, f, k = '') => `<circle cx="${x}" cy="${y}" r="${a}" fill="${f}" ${k}/>`;
// Un marin : bottes, corps, tête ; chapeau selon le poste
const man = (x, y, col, skin, hat = '', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-5 0 L-4 -9 L4 -9 L5 0 L1.5 0 L0 -5 L-1.5 0 Z', '#2a2420')}${p('M-5.5 -8 Q-6 -20 0 -20 Q6 -20 5.5 -8 Z', col)}${o(0, -24.5, 4.8, skin)}${hat}</g>`;
const HAT = { old: p('M-6 -26 Q0 -34 6 -26 Z', '#5d6470') + p('M-4 -22 Q0 -13 4 -22 Q0 -19 -4 -22 Z', '#e8e4da'), look: p('M-5.5 -26 Q0 -32 5.5 -26 Z', '#c8452f') + ln('M4 -24 L12 -25', '#d9b45a', 2.4), helm: p('M-7 -26.5 L7 -26.5 L4 -31 L-4 -31 Z', '#26324e'), boss: p('M-9 -26 Q0 -30 9 -26 Q0 -37 -9 -26 Z', '#1d1a22') + ln('M-8 -26.6 Q0 -30 8 -26.6', '#e6c35a', 1.2), cook: r(-4.5, -34, 9, 7, '#fff', 2.5) + o(-3, -34, 3, '#fff') + o(3, -34, 3, '#fff') + o(0, -35.5, 3.2, '#fff'), band: p('M-5 -27 Q0 -32 5 -27 Z', '#e0a04a') };
const skins = f => f === 'H' ? ['#7fa35a', '#5f8f7f', '#8f6f4f', '#6fa08f'] : ['#f0c8a0', '#d9a27a', '#f3d3b4', '#b9805a'];

// 1. La coque (Atelier)
function hull(f, n, k) {
  const c = S[f], d = f === 'H' ? 'M74 168 L134 172 L140 194 L286 194 L338 166 Q330 212 292 246 L122 246 Q84 230 74 168 Z' : 'M80 166 L134 166 L139 194 L284 194 L332 174 Q320 214 286 246 L126 246 Q90 234 80 166 Z', id = `hl${k}`;
  let h = `<clipPath id="${id}">${p(d, '#fff')}</clipPath><g clip-path="url(#${id})">${r(60, 150, 300, 110, n ? c.wood : '#6f5138')}`;
  if (!n) h += [[70, 176, 74, 11, '#8a6a48'], [146, 194, 60, 12, '#5d432e'], [206, 194, 86, 12, '#947454'], [84, 200, 66, 12, '#7d6047'], [250, 206, 60, 13, '#6a4a30'], [150, 220, 88, 12, '#8d6b4a'], [104, 226, 52, 13, '#5a4029'], [240, 230, 60, 12, '#7f6146']].map(([x, y, w, a, q]) => r(x, y, w, a, q)).join('') + `<g transform="rotate(-14 196 214)">${r(174, 206, 46, 12, '#a98a62')}${o(178, 212, 1.4, '#2a1c10')}${o(216, 212, 1.4, '#2a1c10')}</g><g transform="rotate(18 270 214)">${r(254, 208, 34, 11, '#b09068')}${o(258, 213, 1.4, '#2a1c10')}${o(284, 213, 1.4, '#2a1c10')}</g>`;
  else h += [182, 194, 206, 218, 230].map(y => ln(`M60 ${y} H350`, '#0003', 1.6)).join('') + r(60, 150, 300, 30, '#ffffff14');
  if (n >= 1) h += r(60, n === 1 ? 216 : 228, 300, 40, n === 1 ? '#1c1512' : '#2b1b12');
  if (n >= 3) h += [112, 154, 196, 238, 280].map(x => r(x, 160, 7, 90, '#6d7480') + r(x, 160, 2.4, 90, '#a7afba') + o(x + 3.5, 202, 1.7, '#dfe4ea') + o(x + 3.5, 222, 1.7, '#dfe4ea')).join('');
  if (n >= 4) h += r(60, 212, 300, 40, '#59616d') + [90, 130, 170, 210, 250, 290].map(x => ln(`M${x} 212 V250`, '#39404a', 1.6) + o(x + 6, 217, 1.5, '#c9d1da') + o(x + 34, 217, 1.5, '#c9d1da')).join('') + r(60, 209, 300, 4, c.trim);
  h += p('M60 234 H360 V260 H60 Z', '#0003') + '</g>';
  h += ln(f === 'H' ? 'M75 168 L134 172 L140 194 L286 194 L338 166' : 'M81 166 L134 166 L139 194 L284 194 L332 174', n >= 2 ? c.trim : c.dark, n >= 2 ? 3.4 : 3);
  if (f === 'H' && n >= 1) h += [[318, 178, 1], [304, 186, .8]].map(([x, y, s]) => p(`M${x} ${y} q${10 * s} ${-3 * s} ${15 * s} ${-16 * s} q${2 * s} ${14 * s} ${-9 * s} ${22 * s} z`, '#e8dfc8')).join('');
  if (n === 0) h += `<g>${p('M150 193 L152 182 L164 182 L166 193 Z', '#8f97a3')}${ln('M152 182 Q158 172 164 182', '#5d6470', 1.6)}</g>`;
  if (n >= 4) h += `<g>${r(150, 184, 22, 4, '#a9683a')}${r(152, 188, 3, 6, '#6b4120')}${r(167, 188, 3, 6, '#6b4120')}${p('M156 184 L158 178 L170 178 Q166 181 166 184 Z', '#59616d')}</g>`;
  return h;
}
// Les mâts et les voiles ; rapiécées tant que l'Atelier est en ruine
function rig(f, n, sail) {
  const c = S[f], [a, b, l] = sail || c.sail, mast = (x, y, w = 5) => r(x - w / 2, y, w, 196 - y, c.dark) + r(x - w / 2, y, 1.8, 196 - y, '#ffffff22'); let h = '';
  const patch = n ? '' : 1;
  if (f === 'H') {   // voiles de jonque, à lattes
    const junk = (x, y, w, t) => { const d = `M${x - w * .3} ${y} Q${x + w * .5} ${y + t * .02} ${x + w * .72} ${y + t * .4} Q${x + w * .8} ${y + t * .75} ${x + w * .66} ${y + t} L${x - w * .36} ${y + t} Z`; return p(d, a) + p(`M${x - w * .3} ${y} L${x} ${y} L${x} ${y + t} L${x - w * .36} ${y + t} Z`, b) + [.2, .4, .6, .8].map(q => ln(`M${x - w * .34} ${y + t * q} Q${x + w * .3} ${y + t * (q - .05)} ${x + w * (.6 + .2 * Math.sin(q * 3))} ${y + t * q}`, '#1f0f0a88', 2)).join('') + ln(`M${x + w * .1} ${y + t * .06} Q${x + w * .5} ${y + t * .1} ${x + w * .66} ${y + t * .42}`, l, 2, 'opacity=".5"') + (patch ? `<g transform="rotate(8 ${x} ${y})">${r(x + w * .14, y + t * .44, w * .22, t * .16, '#d9b98a')}</g>` + r(x - w * .24, y + t * .7, w * .16, t * .14, '#a88a66') : ''); };
    h += mast(150, 74) + mast(228, 48, 6) + junk(150, 84, 58, 92) + junk(228, 58, 74, 116) + ln('M228 52 L330 172', '#1f140ecc', 1.4) + ln('M150 78 L86 168', '#1f140ecc', 1.4);
  } else {
    const sq = (x, y, w, t) => { const d = `M${x - w / 2} ${y} H${x + w / 2} Q${x + w / 2 + 9} ${y + t * .55} ${x + w / 2 + 3} ${y + t} Q${x} ${y + t - 9} ${x - w / 2 - 3} ${y + t} Q${x - w / 2 + 7} ${y + t * .5} ${x - w / 2} ${y} Z`; return p(d, a) + p(`M${x - w / 2} ${y} H${x - w * .12} Q${x - w * .02} ${y + t * .5} ${x - w * .14} ${y + t - 8} Q${x - w * .36} ${y + t - 5} ${x - w / 2 - 3} ${y + t} Q${x - w / 2 + 7} ${y + t * .5} ${x - w / 2} ${y} Z`, b) + ln(`M${x + w * .3} ${y + 5} Q${x + w * .4} ${y + t * .5} ${x + w * .36} ${y + t - 8}`, l, 2.4, 'opacity=".55"') + r(x - w / 2 - 4, y - 3, w + 8, 4, c.dark, 2) + (patch ? `<g transform="rotate(-7 ${x} ${y + t / 2})">${r(x + 3, y + t * .38, w * .24, t * .3, '#d9cbb0')}</g>` : ''); };
    h += mast(130, 78) + mast(196, 42, 6) + mast(260, 74) + sq(130, 92, 46, 34) + sq(130, 132, 54, 30) + sq(196, 60, 54, 44) + sq(196, 110, 66, 44) + sq(260, 88, 48, 36) + sq(260, 130, 56, 32) + p('M264 82 L330 166 L276 160 Z', a, 'opacity=".9"') + ln('M264 80 L332 172', '#1f140ecc', 1.4) + ln('M130 82 L84 166', '#1f140ecc', 1.4) + ln('M196 46 L132 80 M196 46 L260 76', '#1f140e88', 1.2);
  }
  return h;
}
// 2. La cambuse (Auberge)
function galley(f, n) {
  const x = f === 'H' ? 182 : 160; let h = '';
  if (!n) return p(`M${x} 194 q-3 -9 0 -17 h13 q3 8 0 17 z`, '#8a5a34') + ln(`M${x - 1.4} 182 h16 M${x - 1.4} 189 h16`, '#3a2a1c', 1.6);
  h += p(`M${x - 2} 194 q-3 -8 0 -15 h11 q3 7 0 15 z`, '#8a5a34') + ln(`M${x - 3} 184 h13 M${x - 3} 190 h13`, '#3a2a1c', 1.4);
  if (n >= 2) h += r(x + 12, 172, 26, 22, '#6b4427') + p(`M${x + 9} 173 L${x + 25} 163 L${x + 41} 173 Z`, S[f].dark) + r(x + 18, 180, 8, 14, '#2a1a10') + r(x + 30, 177, 5, 6, '#ffd27a') + r(x + 31, 156, 5, 12, '#3a3f49') + `<g class="shsmk">${o(x + 34, 150, 4, '#ffffff44')}${o(x + 38, 142, 5.4, '#ffffff33')}${o(x + 44, 133, 6.6, '#ffffff22')}</g>`;
  else h += ln(`M${x + 14} 178 Q${x + 25} 190 ${x + 36} 178`, '#e8dcc0', 4) + ln(`M${x + 14} 178 V194 M${x + 36} 178 V194`, '#4a2d1a', 2);
  if (n >= 3) h += [124, 176, 217, 259].map(a => o(a, 204, 4.6, '#2a1a10') + o(a, 204, 3.2, '#ffd27a', 'class="shlit"')).join('');
  return h;
}
const party = (f, n) => n < 4 ? '' : ln(f === 'H' ? 'M150 80 Q190 108 228 56' : 'M130 86 Q164 100 196 52 Q228 100 260 82', '#3a2a1c', 1.3) + (f === 'H' ? [[163, 90], [180, 95], [197, 91], [213, 78]] : [[144, 92], [161, 92], [178, 80], [213, 80], [230, 91], [246, 90]]).map(([x, y], i) => o(x, y + 3, 6.5, ['#ffb84d33', '#ff7f5033', '#7fd4ff33'][i % 3]) + o(x, y + 3, 3, ['#ffcf6a', '#ff9a6a', '#9fe0ff'][i % 3], 'class="shlit"')).join('');
// 3. L'équipage (Caserne)
function crew(f, n) {
  const k = skins(f), top = f === 'H' ? [228, 58] : [196, 54]; let h = '';
  h += `<g>${o(114, f === 'H' ? 158 : 154, 8, 'none', 'stroke="#c99a5a" stroke-width="2.4"')}${ln(`M106 ${f === 'H' ? 158 : 154} h16 M114 ${f === 'H' ? 150 : 146} v16`, '#c99a5a', 1.6)}</g>`;
  h += n >= 2 ? man(102, f === 'H' ? 170 : 166, S[f].sail[1], k[1], HAT.helm) : man(102, f === 'H' ? 170 : 166, '#5d6470', k[0], HAT.old);
  if (n >= 2) h += man(288, 193, '#5d6470', k[0], HAT.old, .92);
  if (n >= 1) h += man(top[0] + 2, top[1], '#d9c9a0', k[2], HAT.look, .78) + p(`M${top[0] - 11} ${top[1] - 6} h26 l-4 9 h-18 z`, S[f].dark);
  if (n >= 3) h += man(f === 'H' ? 262 : 222, 194, '#7a2f3f', k[3], HAT.boss, 1.06);
  if (n >= 4) h += man(f === 'H' ? 206 : 184, 194, '#f2ede0', k[1], HAT.cook, .96);
  return h;
}
// 4. La table des cartes (Bibliothèque)
function charts(f, n) {
  const x = f === 'H' ? 272 : 238; let h = n ? r(x, 183, 24, 3.4, '#a9683a') + r(x + 2, 186, 2.6, 8, '#5e3318') + r(x + 19, 186, 2.6, 8, '#5e3318') : r(x + 3, 182, 17, 12, '#7d6047') + ln(`M${x + 3} 188 h17`, '#0004', 1.4);
  h += p(`M${x + 2} ${n ? 183 : 182} l3 -4 h15 l-2 4 z`, '#f3e7c9') + (n ? ln(`M${x + 7} 181.6 q3 -2 5 0 t4 -.6`, '#a0522d', 1.1) : '');
  if (n >= 2) h += [[x + 27, 170, -8], [x + 27, 178, 6]].map(([a, b, t]) => `<g transform="rotate(${t} ${a} ${b})">${r(a, b, 7, 6.6, '#ffe9a8')}${ln(`M${a + 1.4} ${b + 2.2} h4 M${a + 1.4} ${b + 4.2} h3`, '#7a6030', .8)}</g>`).join('') + r(x + 29.6, 168, 1.8, 26, S[f].dark);
  if (n >= 3) h += o(x + 6, 174, 5.4, '#4aa3c9') + p(`M${x + 2.6} 172 q3 -3 5 0 q-1 3 -3 3 z`, '#6fbf73') + ln(`M${x + 6} 179.4 v3 M${x + 2.6} 182.6 h7`, '#c99a5a', 1.6) + o(x + 6, 174, 7, 'none', 'stroke="#c99a5a" stroke-width="1.1"');
  if (n >= 4) { const [a, b] = f === 'H' ? [150, 70] : [260, 70]; h += `<g>${ln(`M${a} ${b + 5} v-15`, '#e6c35a', 1.6)}${ln(`M${a - 8} ${b - 6} h16`, '#e6c35a', 1.6)}${p(`M${a + 8} ${b - 6} l-5 -3.4 v6.8 z`, '#e6c35a')}${o(a, b - 12, 1.8, '#fff3c0')}</g>`; }
  return h;
}
// 5. Le courrier (Bureau de poste)
function mail(f, n) {
  if (!n) return `<g class="shbob" transform="translate(66 252) rotate(-24)">${r(-9, -4, 15, 8, '#8fd6b5', 3, 'opacity=".9"')}${r(6, -2, 6, 4, '#8fd6b5')}${r(11.6, -2.4, 3, 4.8, '#a9683a')}${r(-6, -2.2, 9, 4.4, '#fff6dc')}</g>`;
  let h = p('M136 196 q-3 10 -1 15 q7 4 13 0 q2 -6 -1 -15 z', '#c9a36a') + ln('M137 197 q5 3 10 0', '#6b4a22', 1.6) + r(138.4, 202, 7, 5, '#fff6dc') + ln('M138.4 202 l3.5 2.6 3.5 -2.6', '#a0522d', .9);
  if (n === 2 || n === 3) h += `<g class="shgull">${ln('M300 62 Q309 52 318 61 Q327 51 337 60', '#f4f6f8', 4)}${r(315, 62, 6, 4, '#ffe9a8')}</g>`;
  if (n >= 3) h += `<g transform="translate(${f === 'H' ? 312 : 306} 172)">${p('M0 8 Q-5 -2 0 -7 Q6 -9 7 -2 Q7 5 3 9 L1 17 Z', '#3fae5a')}${p('M0 0 Q5 1 4 9 L0 8 Z', '#2f6fd9')}${o(3.4, -4, 1.1, '#111')}${p('M7 -4 q4 1 2.4 4 l-3 -1.6 z', '#ffb84d')}${ln('M1 9 h5', '#a9683a', 1.6)}</g>`;
  if (n >= 4) h += f === 'H'
    ? `<g class="shgull" transform="translate(318 44)">${p('M-4 6 Q-26 -16 -36 -2 Q-24 0 -12 12 Z', '#8c3a4a')}${p('M4 4 Q18 -22 34 -14 Q22 -4 12 10 Z', '#a8485a')}${p('M-10 10 Q0 0 14 6 Q22 6 26 1 L30 6 Q24 13 14 14 Q0 18 -10 10 Z', '#5f7fa8')}${ln('M-10 10 Q-22 16 -28 10 l-4 -4', '#5f7fa8', 3)}${r(-2, 13, 8, 6, '#c9a36a', 1.6)}</g>`
    : `<g class="shgull" transform="translate(322 42)">${p('M-2 6 Q-22 -20 -36 -8 Q-24 -2 -12 12 Z', '#e8dcc0')}${p('M4 4 Q14 -24 32 -18 Q20 -6 12 9 Z', '#fff6dc')}${p('M-14 11 Q0 1 12 5 Q20 2 23 5 Q26 8 22 10 Q14 15 0 16 Z', '#c9964a')}${p('M12 4 Q20 -2 25 5 l4 3 -6 1 Q16 12 12 4 Z', '#fffdf2')}${p('M25 6 l5 2 -5 1.6 z', '#f2b23a')}${ln('M-14 11 q-10 2 -12 -4', '#c9964a', 2.6)}${r(-3, 14, 8, 6, '#a97a3a', 1.6)}</g>`;
  return h;
}
// 6. La cale aux montures (Écurie)
function stable(f, n) {
  const beast = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${f === 'H' ? p('M-7 6 L-6 -4 L-9 -11 L-3 -7 L3 -9 L4 -3 L12 1 L10 5 L3 6 Z', '#6d6a72') + o(2.4, -3, 1.2, '#ffd24a') : p('M-7 7 Q-6 -6 1 -10 L2 -14 L5 -10 L12 -2 L10 2 L4 0 Q3 5 4 7 Z', '#8a5a34') + p('M-7 6 Q-8 -6 0 -11 L-2 -4 Z', '#3a2414') + o(5, -6, 1.2, '#111')}</g>`;
  if (!n) return `<g class="shbob" transform="translate(28 244)">${p('M-18 -5 H20 Q14 7 6 8 H-8 Q-16 6 -18 -5 Z', '#7d5a38')}${ln('M-16 -5 H18', '#c99a5a', 2)}${ln('M2 -6 L16 -18', '#a9683a', 2.2)}</g>${ln('M48 239 Q66 246 86 218', '#cbb58a', 1.4)}`;
  let h = ''; const x = f === 'H' ? 106 : 110;
  h += r(x, 206, 42, 27, '#1c120c', 3) + ln(`M${x} 214 h42 M${x} 223 h42`, '#6b4427', 2.6) + beast(x + 20, 217, .95);
  if (n >= 2) h += p(`M${x + 2} 233 L${x + 40} 233 L${x + 26} 254 L${x - 12} 254 Z`, '#8a6240') + [0, 1, 2].map(i => ln(`M${x - 1 - i * 4} ${238 + i * 5} h38`, '#5e3318', 1.4)).join('');
  if (n >= 3) h += r(x + 46, 183, 13, 11, '#e0b84a', 2) + ln(`M${x + 50} 183 v11 M${x + 55} 183 v11`, '#a97f1c', 1.4);
  if (n >= 4) h += `<g class="shbob" transform="translate(30 236)">${p('M-28 2 H26 L20 14 H-22 Z', '#6b4427')}${r(-22, -18, 42, 20, '#8a5a34')}${p('M-27 -17 L-1 -31 L25 -17 Z', S[f].sail[1])}${r(-15, -12, 13, 14, '#1c120c')}${r(3, -12, 13, 14, '#1c120c')}${beast(-8, -3, .72)}${beast(10, -3, .72)}</g>${ln('M56 236 Q70 242 84 214', '#cbb58a', 1.4)}`;
  return h;
}
// 7. La figure de proue (Salle des trophées)
function prow(f, n) {
  const [x, y] = f === 'H' ? [338, 166] : [332, 174], q = ['#9a7850', '#b07a44', '#c08a3a', '#e6b84a', '#e6b84a'][n], d = ['#5a4029', '#6b4120', '#7a5520', '#96701c', '#96701c'][n];
  if (!n) return `<g transform="translate(${x} ${y}) rotate(-24)">${r(-4, -6, 24, 11, q, 1.5)}${o(9, -1.6, 1.3, '#2a1c10')}${o(15, -2.4, 1.3, '#2a1c10')}${ln('M8 2 q4 2 8 -1', '#2a1c10', 1.4)}</g>`;
  return `<g transform="translate(${x} ${y})">${p('M-10 10 Q-4 -2 4 -8 Q6 -20 18 -20 L30 -14 L34 -8 L24 -7 L31 -3 Q22 2 15 0 Q8 8 -4 18 Z', q)}${p('M-10 10 Q-3 1 5 -5 Q8 4 -4 18 Z', d)}${p('M6 -16 L0 -30 L12 -20 Z', d)}${n >= 2 ? p('M14 -20 L14 -33 L20 -20 Z', d) : ''}${n >= 3 ? p('M-2 0 L-11 -8 L3 -7 Z', d) + ln('M24 -7 l2 4 2 -4', '#fff6dc', 1.6) : ''}${n >= 4 ? o(20, -13, 7, '#ff4a2a55', 'class="shlit"') + o(20, -13, 2.6, '#ff6a3a', 'class="shlit"') : o(20, -13, 2, '#1c120c')}</g>`;
}
// 8. Le cap (Hôtel de garnison) : la boussole près de la barre, et les pavillons en haut du grand mât
function heading(f, n, flag) {
  const [x, y] = f === 'H' ? [228, n ? 14 : 48] : [196, n ? 10 : 42], [a, b] = flag || S[f].sail, wave = (w, t, dy, c1) => `<g class="shflag" style="transform-origin:${x}px ${y + dy}px">${p(`M${x} ${y + dy} q${w * .25} -5 ${w * .5} 0 t${w * .5} 0 v${t} q${-w * .25} 5 ${-w * .5} 0 t${-w * .5} 0 z`, c1)}</g>`;
  let h = `<g transform="translate(${f === 'H' ? 126 : 125} ${f === 'H' ? 171 : 165})">${r(-3, -9, 6, 9, '#6b4427')}${o(0, -12, 5, '#c99a5a')}${o(0, -12, 3.6, '#fff6dc')}${ln('M-1.6 -10.4 L1.8 -13.8', '#c0392b', 1.4)}${n ? '' : ln('M-3 -14 L1 -11 L-1 -9', '#2a1c10', .9)}</g>`;
  if (!n) return h + p(`M${x} ${y} l13 3 -5 3 6 4 -14 1 z`, '#b9a98a');
  h += r(x - 1.6, y - 2, 3.2, 40, S[f].dark); h += wave(n >= 3 ? 30 : 20, n >= 3 ? 17 : 11, 0, a); if (n >= 3) h += o(x + 14, y + 8.4, 4.6, b) + o(x + 14, y + 8.4, 2.2, '#fff3c0');
  if (n >= 2) h += wave(16, 8, n >= 3 ? 22 : 15, '#f2c94c');
  if (n >= 4) h += ln(`M${x} ${y - 1} q-16 -7 -30 2 t-30 -1`, '#ffcf6a', 3) + o(x, y - 3, 3.2, '#ffe08a');
  return h;
}
export const PIECES = ['forge', 'inn', 'barracks', 'library', 'post', 'stable', 'trophies', 'hall'];
let uid = 0;
export function shipG({ f = 'A', lv = {}, sail = null, flag = null } = {}) {
  const n = id => Math.max(0, Math.min(4, lv[id] || 0)), k = ++uid;
  return `<g class="ship">${rig(f, n('forge'), sail)}${party(f, n('inn'))}${heading(f, n('hall'), flag)}${prow(f, n('trophies'))}${hull(f, n('forge'), k)}${galley(f, n('inn'))}${charts(f, n('library'))}${stable(f, n('stable'))}${mail(f, n('post'))}${crew(f, n('barracks'))}</g>`;
}
// Le décor : la mer (jour, nuit, tempête) ou le quai du port d'attache
const SKY = { day: ['#3f86b8', '#a9d9dc', '#2f8a99', '#1d5f70'], dusk: ['#3b2f5c', '#e08a5a', '#4a5a86', '#2a3560'], night: ['#0c1430', '#28406e', '#1a3558', '#0f2038'], storm: ['#1c222e', '#4a5666', '#2c4652', '#172a34'], fog: ['#7f9099', '#c4ced0', '#6f8a92', '#4c666e'] };
export function sea(mood = 'day', { quay = false, k = ++uid } = {}) {
  const [a, b, c, d] = SKY[mood] || SKY.day, hi = mood === 'storm' ? '#9fb8c2' : '#d9f4f2';
  return `<defs><linearGradient id="sk${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="se${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#sk${k})"/>${mood === 'night' ? [[24, 90], [100, 74], [150, 30], [262, 24], [344, 96], [372, 40], [300, 60]].map(([x, y]) => o(x, y, 1.3, '#fff9')).join('') + o(60, 52, 17, '#f4f1dc') + o(53, 48, 15, a) : mood === 'storm' ? p('M0 0 H400 V46 Q350 70 300 48 Q250 78 196 50 Q140 76 90 48 Q40 72 0 44 Z', '#0f141d') + p('M306 50 L292 86 L302 84 L288 122 L316 78 L305 80 L318 50 Z', '#ffe98a', 'class="shbolt"') : mood === 'fog' ? [70, 110, 150].map((y, i) => r(-20 + i * 30, y, 260, 16, '#ffffff33', 8) + r(220 - i * 40, y + 22, 220, 12, '#ffffff2a', 6)).join('') : o(mood === 'dusk' ? 330 : 60, mood === 'dusk' ? 176 : 58, mood === 'dusk' ? 30 : 20, mood === 'dusk' ? '#ffd08a' : '#fff6cf') + o(mood === 'dusk' ? 330 : 60, mood === 'dusk' ? 176 : 58, 46, '#fff6cf22')}
    ${quay ? p('M0 214 Q60 176 128 196 Q210 172 286 200 Q350 182 400 204 V230 H0 Z', '#00000026') : ''}<rect y="208" width="400" height="92" fill="url(#se${k})"/>${[[30, 222], [130, 216], [250, 220], [340, 226]].map(([x, y]) => ln(`M${x} ${y} h36`, hi, 1.6, 'opacity=".35"')).join('')}`;
}
// Les vagues passent devant la coque
export const waves = (mood = 'day') => { const d = (SKY[mood] || SKY.day)[3], c = (SKY[mood] || SKY.day)[2], a = mood === 'storm' ? 9 : 4, y = 243, path = (y, a, o0) => `M-40 ${y} ${Array.from({ length: 12 }, (_, i) => `q20 ${i % 2 ? a : -a} 40 0`).join(' ')} V300 H-40 Z`; return `<g class="shwv">${p(path(y, a), c, 'opacity=".72"')}</g><g class="shwv b">${p(path(y + 14, a), d, 'opacity=".9"')}</g><g class="shwv c">${p(path(y + 32, a), d)}</g>`; };
const quayArt = f => `${r(-4, 262, 408, 12, '#7a5a3c')}${ln('M-4 268 H404', '#0003', 1.6)}${[14, 104, 296, 386].map(x => r(x - 5, 256, 10, 44, '#4a3524') + r(x - 6.5, 252, 13, 6, '#8a6a48', 2)).join('')}${r(-4, 274, 408, 30, '#1d1712')}<g>${r(352, 240, 22, 22, '#8a6240')}${ln('M352 251 h22 M363 240 v22', '#5e3318', 1.8)}${r(372, 247, 16, 15, '#9a7248')}${ln('M372 254 h16', '#5e3318', 1.6)}</g><g>${r(20, 206, 3.4, 56, '#2a1f18')}${r(14, 196, 15, 17, '#1c140f', 3)}${r(17, 199, 9, 11, '#ffd98a', 2, 'class="shlit"')}${o(21.6, 204, 22, '#ffc85a22')}</g>${f === 'H' ? p('M340 262 L346 226 L350 262 Z', '#e8dfc8') : r(340, 232, 3, 30, '#2a1f18') + p('M343 232 h18 l-5 5 5 5 h-18 z', '#4f86d9')}`;
export const shipScene = ({ mood = 'day', quay = false, view = '0 0 400 300', cls = '', x = 0, y = 0, s = 1, extra = '', ...o0 } = {}) => `<svg class="shipart ${mood} ${cls}" viewBox="${view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sea(mood, { quay })}<g transform="translate(${x} ${y}) scale(${s})"><g class="shrock">${shipG(o0)}</g></g>${extra}${waves(mood)}${quay ? quayArt(o0.f || 'A') : ''}</svg>`;
