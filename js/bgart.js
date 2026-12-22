// Affiches des champs de bataille : décors dessinés en SVG (aucune image à charger), un par champ.
// Trois plans de silhouettes, un ciel, une lumière ; les bannières des deux camps sont posées par-dessus par main.js.
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const W = 400, H = 230;
// crêtes : une ligne brisée plus ou moins pointue
function ridge(r, y, amp, step, sharp = 1) {
  let d = `M0 ${H}L0 ${y}`; for (let x = 0; x <= W + step; x += step) d += `L${x} ${(y - r() * amp * (Math.round(x / step) % 2 ? 1 : 1 - sharp)).toFixed(1)}`; return d + `L${W} ${H}Z`;
}
// grands arbres d'Orneval : troncs évasés et feuillage en nappes
const trunk = (x, w, h) => `M${x - w * 1.7} ${H}Q${x - w * .6} ${H - 26} ${x - w * .5} ${H - h}L${x + w * .5} ${H - h}Q${x + w * .6} ${H - 26} ${x + w * 1.7} ${H}Z`;
const leaf = (x, y, s) => `M${x - s} ${y}q${s * .1} ${-s * .62} ${s * .62} ${-s * .5}q${s * .4} ${-s * .55} ${s * .85} ${s * .02}q${s * .62} ${-s * .06} ${s * .55} ${s * .5}q${-s} ${s * .28} ${-s * 2.02} ${-s * .02}Z`;
const pine = (x, y, s) => `M${x} ${y - s}l${s * .24} ${s * .36}h${-s * .1}l${s * .2} ${s * .3}h${-s * .1}l${s * .18} ${s * .34}h${-s * .84}l${s * .18} ${-s * .34}h${-s * .1}l${s * .2} ${-s * .3}h${-s * .1}Z`;
// tour en bouton de lotus d'Angkor
const lotus = (x, y, w, h) => `M${x - w} ${y}L${x - w * .92} ${y - h * .3}Q${x - w * .95} ${y - h * .72} ${x} ${y - h}Q${x + w * .95} ${y - h * .72} ${x + w * .92} ${y - h * .3}L${x + w} ${y}Z`;
const keep = (x, y, w, h) => `M${x} ${y}v${-h}h${w * .2}v${h * .12}h${w * .2}v${-h * .12}h${w * .2}v${h * .12}h${w * .2}v${-h * .12}h${w * .2}v${h}Z`;
const S = {
  wsg: { sky: ['#1a1440', '#4a2f7a', '#c0568a'], sun: [292, 78, 26, '#ffe9c8'], draw: () => { const r = rng(7);
    return `<path d="${ridge(r, 150, 40, 40, .5)}" fill="#3a2a66"/>${[40, 96, 150, 214, 262, 330, 372].map(x => `<path d="${trunk(x, 9, 190)}${leaf(x, 62 + r() * 18, 44)}" fill="#241c48"/>`).join('')}
      <path d="M0 205q100 -22 200 -6t200 -8V230H0Z" fill="#17122e"/>${[8, 124, 394].map(x => `<path d="${trunk(x, 17, 230)}${leaf(x, 40, 74)}" fill="#0f0b20"/>`).join('')}
      <g fill="#ffb04a"><circle cx="300" cy="196" r="2.4"/><circle cx="312" cy="190" r="1.8"/><circle cx="322" cy="198" r="2.6"/><circle cx="288" cy="188" r="1.4"/></g>`; } },
  ab: { sky: ['#3a2a4a', '#c0603a', '#ffc865'], sun: [118, 118, 30, '#fff2c0'], draw: () => { const r = rng(19);
    return `<path d="${ridge(r, 140, 46, 34, .7)}" fill="#8a4a3a"/><path d="${ridge(r, 168, 26, 50, .4)}" fill="#5a3026"/>
      <path d="${keep(296, 172, 34, 62)}${keep(270, 176, 20, 34)}" fill="#3a1f1a"/><g transform="translate(74 158)" fill="#3a1f1a"><path d="M-9 22L-5 -14H5L9 22Z"/><g stroke="#3a1f1a" stroke-width="3.2"><path d="M0 -14L22 -32M0 -14L-20 -34M0 -14L20 6M0 -14L-22 4"/></g></g>
      <path d="M0 186q90 -16 190 0t210 -8V230H0Z" fill="#2a1712"/><path d="M150 230q30 -26 74 -30t60 -14l14 2q-22 14 -52 20t-46 22Z" fill="#ffb865" opacity=".5"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${8 + i * 18.4} ${214 - r() * 6}v18" stroke="#120a08" stroke-width="3"/>`).join('')}<path d="M0 220H400" stroke="#120a08" stroke-width="3"/>`; } },
  angkor: { sky: ['#12283a', '#2f7f86', '#ffd08a'], sun: [200, 128, 34, '#fff0c8'], draw: () => { const r = rng(31), t = (y, k, f) => `<path d="${lotus(200, y, 21 * k, 98 * k)}${lotus(146, y, 16 * k, 70 * k)}${lotus(254, y, 16 * k, 70 * k)}${lotus(96, y, 13 * k, 50 * k)}${lotus(304, y, 13 * k, 50 * k)}M60 ${y}v-20h280v20Z" fill="${f}"/>`;
    return `<path d="${ridge(r, 150, 16, 30, .3)}" fill="#1f5a5e"/>${t(178, 1, '#0f2f38')}<g transform="matrix(1 0 0 -.42 0 254)" opacity=".5">${t(178, 1, '#0a232b')}</g><path d="M0 178H400V181H0Z" fill="#0a1f26"/>
      ${[18, 44, 366, 388].map((x, i) => `<path d="M${x} 230q${i % 2 ? -4 : 4} -60 0 -104" stroke="#07161b" stroke-width="5" fill="none"/><path d="M${x} 128q-22 -14 -34 2q18 -4 34 -2q-14 -26 -28 -22q18 4 28 22q-2 -28 8 -32q-2 14 -8 32q14 -22 28 -20q-18 6 -28 20q20 -8 32 6q-18 -8 -32 -6" fill="#07161b"/>`).join('')}`; } },
  av: { sky: ['#0f1c33', '#3f6f9f', '#dcecf6'], sun: [318, 66, 18, '#ffffff'], draw: () => { const r = rng(43);
    return `<path d="${ridge(r, 128, 84, 46, .9)}" fill="#86a9c4"/><path d="${ridge(r, 158, 54, 38, .8)}" fill="#4f7694"/><path d="${keep(176, 180, 46, 60)}${keep(150, 182, 22, 36)}${keep(226, 182, 22, 36)}" fill="#1f3448"/><g fill="#ffcf6a"><rect x="194" y="142" width="5" height="9"/><rect x="204" y="142" width="5" height="9"/></g>
      <path d="M0 184q110 -18 210 -2t190 -10V230H0Z" fill="#e6f1f8"/>${[16, 44, 74, 322, 352, 386].map((x, i) => `<path d="${pine(x, 214 + (i % 3) * 5, 58 + r() * 18)}" fill="#16283a"/>`).join('')}<g fill="#fff">${Array.from({ length: 34 }, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(.7 + r() * 1.5).toFixed(1)}" opacity=".8"/>`).join('')}</g>`; } }
};
export function bgArt(id) {
  const s = S[id] || S.wsg, [x, y, R, col] = s.sun;
  return `<svg class="bgart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk-${id}" x1="0" y1="0" x2="0" y2="1">${s.sky.map((c, i) => `<stop offset="${[0, .5, .86][i]}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="su-${id}"><stop offset="0" stop-color="${col}" stop-opacity=".75"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sk-${id})"/><circle cx="${x}" cy="${y}" r="${R * 3.4}" fill="url(#su-${id})"/><circle cx="${x}" cy="${y}" r="${R}" fill="${col}"/>${s.draw()}</svg>`;
}
