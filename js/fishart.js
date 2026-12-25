// Les poissons de Nat Pagle, dessinés un par un (dessins originaux). Tous regardent à droite, dans un cadre 200 × 120.
const K = '#14100d', O = `stroke="${K}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
let uid = 0;
// top, mid, low : dos, flanc, ventre ; fin : nageoires ; H : hauteur ; tail / dorsal / pat : formes ; extra : détails propres à l'espèce
const S = {
  goujon: { H: 34, top: '#7fa6c4', mid: '#dcecf7', low: '#ffffff', fin: '#a9c6da', tail: 'fork', dorsal: 'low', pat: 'line', patc: '#ffd98a' },
  chat: { H: 46, top: '#5b4a2c', mid: '#9a8350', low: '#e3d3a4', fin: '#6d5832', tail: 'round', dorsal: 'low', pat: 'mud', patc: '#4a3b22', whisk: 1, flat: 1, mouth: 'big' },
  truite: { H: 42, top: '#4d7f8c', mid: '#8fc0c2', low: '#f1ead2', fin: '#5f97a0', tail: 'fork', dorsal: 'mid', pat: 'dots', patc: '#2c4f5a', helm: ['#eef6ff', '#8fa6bd'] },
  jaune: { H: 50, top: '#3f6f8f', mid: '#8fb7cc', low: '#eef4ea', fin: '#ffc93a', tail: 'fork', dorsal: 'spike', pat: 'dots', patc: '#27485e' },
  saumon: { H: 48, top: '#b8452c', mid: '#ff9a5a', low: '#ffe3b0', fin: '#d8622e', tail: 'fork', dorsal: 'mid', pat: 'scale', patc: '#ffd24a', mouth: 'hook' },
  lutjan: { H: 60, top: '#8a1420', mid: '#f2452c', low: '#ffb84a', fin: '#ff8a1e', tail: 'flame', dorsal: 'flame', pat: 'bars', patc: '#7a0f18', mouth: 'big' },
  perche: { H: 66, top: '#2f6b3a', mid: '#e8c24a', low: '#fff1b8', fin: '#c8782a', tail: 'fan', dorsal: 'angkor', pat: 'bars', patc: '#2f6b3a', gold: 1 },
  noirbouche: { H: 38, top: '#262f3d', mid: '#5f7186', low: '#b9c6cf', fin: '#39465a', tail: 'fork', dorsal: 'low', pat: 'oil', patc: '#a06cff', mouth: 'black' },
  morue: { H: 48, top: '#6a5636', mid: '#b39a68', low: '#f2e7c8', fin: '#7d683f', tail: 'fan', dorsal: 'twin', pat: 'mud', patc: '#54432a', chin: 1, mouth: 'big' },
  thon: { H: 56, top: '#16365e', mid: '#5f8fbe', low: '#f0f6fb', fin: '#ffd23a', tail: 'moon', dorsal: 'blade', pat: 'line', patc: '#0f2745', finlets: 1 },
  savoureux: { H: 60, top: '#7a3a8a', mid: '#e07ac0', low: '#ffe0ea', fin: '#a04ab0', tail: 'fan', dorsal: 'spike', pat: 'dots', patc: '#fff2a8', mouth: 'small' },
  keefer: { H: 84, top: '#3a5fc0', mid: '#f7f3e0', low: '#ffffff', fin: '#ffcf5a', tail: 'fan', dorsal: 'angel', pat: 'angel', patc: '#2f4fa8', short: 1, gold: 1 },
};
const SHINY = { top: '#c98a12', mid: '#ffe07a', low: '#fffbe0', fin: '#ffb52e' };
const TAIL = {
  fork: 'M50 60C36 44 26 32 10 26C18 42 22 52 23 60C22 68 18 78 10 94C26 88 36 76 50 60Z',
  round: 'M52 60C40 44 20 38 14 46C9 53 9 67 14 74C20 82 40 76 52 60Z',
  fan: 'M52 60C40 40 22 28 8 30C14 40 11 48 15 60C11 72 14 80 8 90C22 92 40 80 52 60Z',
  moon: 'M52 60C40 50 30 34 6 14C16 40 20 52 21 60C20 68 16 80 6 106C30 86 40 70 52 60Z',
  flame: 'M54 60C42 44 34 40 26 22C24 36 16 38 4 34C14 46 10 52 18 60C10 68 14 74 4 86C16 82 24 84 26 98C34 80 42 76 54 60Z',
};
const back = (H, x) => 60 - H * .55 * (1 - ((x - 100) / 74) ** 2 * .45);
const DORSAL = {
  low: H => `M78 ${back(H, 78) + 3}C84 ${back(H, 84) - 13} 102 ${back(H, 100) - 12} 112 ${back(H, 112) + 3}Z`,
  mid: H => `M74 ${back(H, 74) + 3}C82 ${back(H, 82) - 20} 98 ${back(H, 98) - 18} 116 ${back(H, 116) + 3}Z`,
  spike: H => { let d = `M66 ${back(H, 66) + 4}`; for (let i = 0; i < 6; i++) d += `L${70 + i * 10} ${back(H, 80) - 16 + i * 1.5}L${76 + i * 10} ${back(H, 90) - 5}`; return d + `L130 ${back(H, 126) + 4}Z`; },
  flame: H => `M62 ${back(H, 62) + 4}C60 ${back(H, 70) - 14} 70 ${back(H, 80) - 10} 70 ${back(H, 80) - 24}C80 ${back(H, 80) - 8} 84 ${back(H, 90) - 12} 88 ${back(H, 90) - 24}C94 ${back(H, 90) - 8} 100 ${back(H, 100) - 8} 108 ${back(H, 100) - 18}C110 ${back(H, 110) - 4} 122 ${back(H, 118) - 6} 130 ${back(H, 128) + 4}Z`,
  twin: H => `M62 ${back(H, 62) + 4}C66 ${back(H, 70) - 12} 80 ${back(H, 80) - 10} 86 ${back(H, 86) + 3}ZM90 ${back(H, 90) + 3}C96 ${back(H, 96) - 16} 112 ${back(H, 112) - 12} 120 ${back(H, 120) + 4}Z`,
  blade: H => `M70 ${back(H, 74) + 3}C72 ${back(H, 74) - 10} 66 ${back(H, 74) - 20} 60 ${back(H, 74) - 26}C78 ${back(H, 74) - 22} 90 ${back(H, 90) - 8} 96 ${back(H, 96) + 3}ZM98 ${back(H, 98) + 3}C102 ${back(H, 100) - 14} 114 ${back(H, 112) - 14} 122 ${back(H, 120) + 4}Z`,
  // cinq tours sur le dos : la silhouette d'un temple
  angkor: H => { const t = (x, h, w) => `M${x - w} ${back(H, x) + 5}L${x - w * .8} ${back(H, x) - h * .45}C${x - w * .8} ${back(H, x) - h * .8} ${x - w * .2} ${back(H, x) - h * .9} ${x} ${back(H, x) - h}C${x + w * .2} ${back(H, x) - h * .9} ${x + w * .8} ${back(H, x) - h * .8} ${x + w * .8} ${back(H, x) - h * .45}L${x + w} ${back(H, x) + 5}Z`; return t(68, 12, 7) + t(83, 17, 7.5) + t(114, 17, 7.5) + t(128, 11, 6.5) + t(98, 23, 9); },
  angel: H => `M74 ${back(H, 84) + 8}C70 14 58 8 44 4C70 2 98 6 124 ${back(H, 120) + 6}Z`,
};
const body = (H, s) => s.short ? `M156 62C150 ${60 - H * .3} 128 ${60 - H * .56} 102 ${60 - H * .52}C76 ${60 - H * .46} 62 52 50 53V67C62 68 76 ${60 + H * .46} 102 ${60 + H * .52}C128 ${60 + H * .54} 150 ${60 + H * .3} 156 62Z`
  : `M${s.flat ? 170 : 166} ${s.flat ? 64 : 61}C${s.flat ? 168 : 156} ${60 - H * .4} 126 ${60 - H * .62} 98 ${60 - H * .55}C74 ${60 - H * .47} 60 54 46 54V66C60 66 74 ${60 + H * .42} 98 ${60 + H * .5}C126 ${60 + H * .56} ${s.flat ? 168 : 154} ${60 + H * .44} ${s.flat ? 170 : 166} ${s.flat ? 64 : 61}Z`;
const rnd = n => { const x = Math.sin(n * 91.7) * 9301.3; return x - Math.floor(x); };
const PAT = {
  line: (H, c) => `<path d="M50 60C84 ${56 - H * .04} 120 ${56 - H * .04} 140 58" fill="none" stroke="${c}" stroke-width="4.5" opacity=".8"/>`,
  mud: (H, c) => Array.from({ length: 13 }, (_, i) => `<ellipse cx="${56 + rnd(i) * 78}" cy="${60 - H * .4 + rnd(i + 40) * H * .5}" rx="${4 + rnd(i + 9) * 6}" ry="${2.5 + rnd(i + 5) * 3}" fill="${c}" opacity=".45"/>`).join(''),
  dots: (H, c) => Array.from({ length: 20 }, (_, i) => `<circle cx="${54 + rnd(i + 3) * 80}" cy="${60 - H * .45 + rnd(i + 70) * H * .62}" r="${1.8 + rnd(i + 20) * 2.4}" fill="${c}" opacity=".75"/>`).join(''),
  scale: (H, c) => { let o = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) o += `<path d="M${54 + x * 10 + (y % 2) * 5} ${60 - H * .42 + y * H * .19}q5 6 10 0" fill="none" stroke="${c}" stroke-width="1.8" opacity=".7"/>`; return o; },
  bars: (H, c) => [60, 76, 93, 110].map((x, i) => `<path d="M${x} ${60 - H * .6}C${x + 9} ${60 - H * .2} ${x + 7} ${60 + H * .1} ${x + 1} ${60 + H * .32}L${x - 5} ${60 + H * .2}C${x - 1} 60 ${x - 3} ${60 - H * .3} ${x - 8} ${60 - H * .6}Z" fill="${c}" opacity="${.62 - i * .04}"/>`).join(''),
  oil: (H, c) => `<path d="M50 56C70 44 100 40 130 46C108 50 80 54 56 66Z" fill="${c}" opacity=".4"/><path d="M60 62C84 56 110 56 134 58C112 64 84 66 62 70Z" fill="#3ad0c0" opacity=".35"/>`,
  angel: (H, c) => `<path d="M124 14C134 40 134 80 122 108H136C146 80 146 40 138 14Z" fill="${c}" opacity=".85"/><path d="M90 8C102 40 102 82 88 114H98C112 82 112 40 102 8Z" fill="${c}" opacity=".7"/><path d="M58 30C68 48 68 74 56 92H64C76 74 76 48 68 30Z" fill="${c}" opacity=".55"/>`,
};
const eye = (x, y, r, c = '#ffe9a0') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="2"/><circle cx="${x + r * .18}" cy="${y}" r="${r * .52}" fill="${K}"/><circle cx="${x + r * .34}" cy="${y - r * .32}" r="${r * .2}" fill="#fff"/>`;
function finned(s, id) {
  const H = s.H, b = body(H, s), ex = s.short ? 137 : s.flat ? 148 : 143, ey = 60 - H * (s.short ? .08 : .12), f = `url(#${id}f)`;
  const mouth = { small: `<path d="M158 64q-6 3 -11 1" />`, big: `<path d="M${s.flat ? 168 : 164} 66C156 72 146 73 138 70" />`, hook: '<path d="M166 58q6 6 1 12q-8 4 -20 0" />', black: `<path d="M166 61C160 72 148 74 140 68C150 66 158 63 166 61Z" fill="${K}"/>` }[s.mouth || 'small'];
  return `<g class="ftail"><path d="${TAIL[s.tail]}" fill="${f}" ${O}/><path d="M44 60L18 40M42 60L20 60M44 60L18 80" stroke="${K}" stroke-width="1.4" opacity=".35"/></g>
    <path d="${DORSAL[s.dorsal](H)}" fill="${f}" ${O}/>${s.finlets ? [56, 64, 72].map(x => `<path d="M${x} ${62 + (x - 50) * .5}l-7 8l10 -3Z" fill="${s.fin}" ${O}/>`).join('') : ''}
    <path d="${s.short ? 'M78 100C74 112 62 118 46 118C70 122 100 116 122 98Z' : `M76 ${60 + H * .38}C74 ${60 + H * .62} 66 ${60 + H * .7} 60 ${60 + H * .74}C76 ${60 + H * .8} 90 ${60 + H * .62} 94 ${60 + H * .44}ZM106 ${60 + H * .46}C104 ${60 + H * .7} 98 ${60 + H * .8} 92 ${60 + H * .86}C110 ${60 + H * .86} 120 ${60 + H * .66} 124 ${60 + H * .42}Z`}" fill="${f}" ${O}/>
    <path d="${b}" fill="url(#${id}b)"/><g clip-path="url(#${id}c)">${PAT[s.pat](H, s.patc)}${s.helm ? `<path d="M128 20C122 44 122 78 130 104H176V20Z" fill="url(#${id}h)"/><path d="M128 34C123 50 123 72 129 90" stroke="${K}" stroke-width="2" fill="none"/><path d="M140 40L156 48" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>` : ''}<path d="M56 ${60 - H * .24}C84 ${60 - H * .52} 126 ${60 - H * .52} 154 ${60 - H * .18}" fill="none" stroke="#fff" stroke-width="${(H * .09).toFixed(1)}" stroke-linecap="round" opacity=".38"/></g>
    <path d="${b}" fill="none" ${O}/>${s.helm ? '' : `<path d="M${s.short ? 124 : 127} ${60 - H * .28}C${s.short ? 117 : 119} ${60 - H * .08} ${s.short ? 117 : 119} ${60 + H * .16} ${s.short ? 125 : 128} ${60 + H * .32}" fill="none" stroke="${K}" stroke-width="2.2" opacity=".6"/>`}
    <path class="fpec" d="M${s.short ? 112 : 116} 66C104 ${68 + H * .06} 96 ${72 + H * .16} 92 ${76 + H * .24}C106 ${78 + H * .2} 116 ${74 + H * .1} 120 70Z" fill="${f}" ${O}/>
    <g fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round">${mouth}</g>
    ${s.whisk ? `<g fill="none" stroke="#e3d3a4" stroke-width="2.6" stroke-linecap="round"><path d="M160 58C172 44 184 42 196 46M162 70C172 84 184 90 196 88M156 72C160 88 168 98 178 102"/></g>` : ''}${s.chin ? `<path d="M152 74q3 10 -3 15" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>` : ''}
    ${eye(ex, ey, s.short ? 7 : 6.6, s.gold ? '#fff3b0' : undefined)}`;
}
const claw = (x, y, r, c, f = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${f} 1)"><path d="M-12 8C-16 -8 -6 -22 8 -24C4 -16 4 -12 8 -8C12 -14 18 -14 22 -10C22 4 10 16 -4 14Z" fill="${c}" ${O}/></g>`;
const SPECIAL = {
  crabe: (P, id) => `${[0, 1, 2].map(i => `<path d="M${62 - i * 3} ${68 + i * 8}L${38 - i * 2} ${66 + i * 12}L${28 + i * 3} ${84 + i * 10}M${138 + i * 3} ${68 + i * 8}L${162 + i * 2} ${66 + i * 12}L${172 - i * 3} ${84 + i * 10}" fill="none" stroke="${K}" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${62 - i * 3} ${68 + i * 8}L${38 - i * 2} ${66 + i * 12}L${28 + i * 3} ${84 + i * 10}M${138 + i * 3} ${68 + i * 8}L${162 + i * 2} ${66 + i * 12}L${172 - i * 3} ${84 + i * 10}" fill="none" stroke="${P[1]}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
    <path d="M66 58L42 40M134 58L158 40" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M66 58L42 40M134 58L158 40" stroke="${P[1]}" stroke-width="8" stroke-linecap="round"/>${claw(36, 30, -18, P[1], -1)}${claw(164, 30, 18, P[1])}
    <path d="M52 70C54 46 76 38 100 38S146 46 148 70C146 92 124 100 100 100S54 92 52 70Z" fill="url(#${id}b)" ${O}/><path d="M66 60C78 48 122 48 134 60" stroke="#fff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>${[[78, 74], [100, 80], [122, 74], [90, 64], [110, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${P[3]}" opacity=".8"/>`).join('')}
    <path d="M86 40V26M114 40V26" stroke="${K}" stroke-width="5"/>${eye(86, 24, 7)}${eye(114, 24, 7)}<path d="M88 90q12 6 24 0" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`,
  homard: (P, id) => `<path d="M34 60L8 40C6 54 4 66 8 80Z" fill="${P[3]}" ${O}/>${[0, 1, 2, 3].map(i => `<path d="M${104 + i * 9} 74L${98 + i * 10} 100" stroke="${K}" stroke-width="6.4" stroke-linecap="round"/><path d="M${104 + i * 9} 74L${98 + i * 10} 100" stroke="${P[1]}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <path d="M152 52C172 30 186 18 198 10M152 56C174 44 188 42 198 44" fill="none" stroke="${P[0]}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M30 60C32 46 44 42 54 42L92 40V82L54 78C44 78 32 74 30 60Z" fill="url(#${id}b)" ${O}/>${[44, 56, 68, 80].map(x => `<path d="M${x} 43C${x + 6} 54 ${x + 6} 68 ${x} 78" fill="none" stroke="${K}" stroke-width="2.2"/>`).join('')}
    <path d="M90 38C116 30 146 38 158 58C146 78 116 88 90 84C96 68 96 54 90 38Z" fill="url(#${id}b)" ${O}/><path d="M102 46C118 40 136 44 146 54" stroke="#fff" stroke-width="4.4" fill="none" opacity=".4" stroke-linecap="round"/>
    <path d="M132 74L152 88" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M132 74L152 88" stroke="${P[1]}" stroke-width="7" stroke-linecap="round"/><g transform="translate(150 86) scale(1.18)">${claw(6, 8, 62, P[2])}</g>${eye(146, 50, 6)}`,
  calmar: (P, id) => `${[-3, -2, -1, 0, 1, 2, 3].map(i => `<path d="M120 ${60 + i * 5}C146 ${60 + i * 9} 158 ${60 + i * 5 + (i % 2 ? 8 : -6)} ${184 - Math.abs(i) * 5} ${60 + i * 11}" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M120 ${60 + i * 5}C146 ${60 + i * 9} 158 ${60 + i * 5 + (i % 2 ? 8 : -6)} ${184 - Math.abs(i) * 5} ${60 + i * 11}" fill="none" stroke="${i % 2 ? P[0] : P[1]}" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <path d="M44 60C36 44 26 32 8 26C20 42 14 52 14 60S20 78 8 94C26 88 36 76 44 60Z" fill="${P[3]}" ${O}/><path d="M12 60C30 42 60 34 92 36C116 36 130 46 130 60S116 84 92 84C60 86 30 78 12 60Z" fill="url(#${id}b)" ${O}/><path d="M36 52C56 42 84 42 104 46" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>${[[44, 62], [60, 70], [70, 56], [84, 68], [56, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${P[3]}" opacity=".7"/>`).join('')}${eye(114, 58, 9, '#dff6ff')}`,
  anguille: (P, id) => { const d = 'M10 78C28 40 52 40 70 62S108 90 128 62S160 40 178 48'; return `<g transform="translate(14 4) scale(.92)"><path d="M26 44C44 28 60 38 76 58S112 78 126 50" fill="none" stroke="${P[3]}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${K}" stroke-width="27" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${P[1]}" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${P[0]}" stroke-width="22" stroke-linecap="butt" stroke-dasharray="5 11" opacity=".6"/><path d="M12 72C30 36 52 36 70 56S108 82 126 56S158 36 172 42" fill="none" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/><path d="M190 52C182 58 174 58 166 55" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>${eye(174, 44, 5.6)}</g>`; },
};
const PAL = { crabe: ['#2a5fb8', '#5fa8ff', '#d6ecff', '#1d448c'], homard: ['#8a2418', '#e0523a', '#ffb08a', '#a83222'], calmar: ['#8a6ab8', '#d8c0f0', '#f6eeff', '#a584d0'], anguille: ['#4a5a44', '#9aae7a', '#d8e0b8', '#5f7452'] };
// cook : le même poisson, cuit (teintes dorées, grillées ou rouges)
const COOK = { fry: { top: '#a85a18', mid: '#f0b04a', low: '#ffe09a', fin: '#c97a22', patc: '#8a4512' }, grill: { top: '#7a3f1a', mid: '#cf8a48', low: '#f2d09a', fin: '#8f5324', patc: '#5a2a10' }, mithril: { top: '#6f8aa5', mid: '#bccddd', low: '#f4f8fb', fin: '#8fa6bd', patc: '#7f98b0' }, red: { top: '#a02414', mid: '#ee5a2c', low: '#ffc07a', fin: '#c23a1c', patc: '#7a1a0c' } };
export function fishSVG(id0, { shiny = false, cls = '', cook = null } = {}) {
  const id = 'fa' + (++uid), s0 = S[id0], sp = SPECIAL[id0]; if (!s0 && !sp) return '';
  const CK = COOK[cook], P = sp ? (CK ? [CK.top, CK.mid, CK.low, CK.fin] : shiny ? [SHINY.top, SHINY.mid, SHINY.low, SHINY.fin] : PAL[id0]) : null, s = s0 && (CK ? { ...s0, ...CK } : shiny ? { ...s0, ...SHINY, patc: '#fff6c0' } : s0), [t, m, l] = P || [s.top, s.mid, s.low];
  return `<svg class="fishart ${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stop-color="${t}"/><stop offset=".5" stop-color="${m}"/><stop offset=".95" stop-color="${l}"/></linearGradient>${s ? `<linearGradient id="${id}f" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${s.top}"/><stop offset=".55" stop-color="${s.fin}"/><stop offset="1" stop-color="${s.fin}"/></linearGradient><clipPath id="${id}c"><path d="${body(s.H, s)}"/></clipPath>${s.helm ? `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${s.helm[0]}"/><stop offset="1" stop-color="${s.helm[1]}"/></linearGradient>` : ''}` : ''}</defs>${sp ? sp(P, id) : finned(s, id)}</svg>`;
}
export const hasArt = id => !!(S[id] || SPECIAL[id]);
// ce qui remonte parfois à la place d'un poisson
export const JUNK = {
  boot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M26 10H60V50C62 60 90 58 92 74V84H26Z" fill="#7a5636" ${O}/><path d="M22 6H64V20H22Z" fill="#9a7048" ${O}/><path d="M22 82H94V92H22Z" fill="#3a2a1c" ${O}/><path d="M50 30L62 34M48 40L60 44" stroke="#e8d3a0" stroke-width="3" stroke-linecap="round"/><path d="M28 24C20 40 34 50 26 70" stroke="#4f9a4a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  bottle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M40 8H60V30C74 38 78 46 78 56V90H22V56C22 46 26 38 40 30Z" fill="#8fdcc8" fill-opacity=".75" ${O}/><path d="M38 4H62V16H38Z" fill="#b8824a" ${O}/><path d="M34 52H66V80H34Z" fill="#f3e6c4" ${O}/><path d="M40 60H60M40 67H60M40 74H52" stroke="#8a6a3a" stroke-width="2.6"/><path d="M30 50V80" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/></svg>`,
  chest: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 46C10 24 28 16 50 16S90 24 90 46Z" fill="#8a5a30" ${O}/><path d="M10 46H90V86H10Z" fill="#a06c3a" ${O}/><path d="M10 42H90V52H10Z" fill="#ffd24a" ${O}/><path d="M24 20V86M76 20V86" stroke="#ffd24a" stroke-width="7"/><path d="M42 42H58V62H42Z" fill="#ffe28a" ${O}/><circle cx="50" cy="51" r="3.4" fill="${K}"/></svg>`,
};
