// Portraits des PNJ : dessinés à la volée (SVG), selon la race et le sexe du personnage (data/wow/npcs.json).
// Les détails (couleur des cheveux, coiffure, barbe, vêtement) varient selon le nom : deux humains ne se ressemblent pas.
const RACES = {
  human:    { skin: ['#f1c9a2', '#e0b088', '#c98f66'], hair: ['#5a3a22', '#2b1d14', '#c9a24c', '#8a4b26', '#9a9a9a'], fac: 'A' },
  dwarf:    { skin: ['#efbd98', '#e2a882'], hair: ['#9c3a1e', '#5a3a22', '#2b1d14', '#b0aaa0', '#c97a2a'], fac: 'A' },
  nightelf: { skin: ['#a48ad6', '#8f7cc8', '#b49be0'], hair: ['#3fb5a8', '#e8eef5', '#5b3f9e', '#2f6fa8'], fac: 'A' },
  gnome:    { skin: ['#f6d4b8', '#ecc3a2'], hair: ['#e8559a', '#4fc0e8', '#8ad04a', '#f0c040', '#ffffff'], fac: 'A' },
  orc:      { skin: ['#7fa35a', '#6b8f4a', '#8ea85e'], hair: ['#1d1a16', '#3a2a1a', '#4a1e14'], fac: 'H' },
  troll:    { skin: ['#5e9fb6', '#4f8fa6', '#6aa89a'], hair: ['#d8402a', '#3a7ad8', '#e8e8e0', '#2bb07a'], fac: 'H' },
  undead:   { skin: ['#a8b59a', '#9aa595', '#b5b0a0'], hair: ['#2a2a2a', '#6a6a6a', '#e6e2d6'], fac: 'H' },
  tauren:   { skin: ['#8a5a3a', '#6e4a30', '#a87a50', '#4a3a30'], hair: ['#2a1d14', '#5a3a22', '#e8e0d0'], fac: 'H' },
  goblin:   { skin: ['#9cc44e', '#6f9a3a', '#b8cc62', '#7fae5a', '#8aa83a', '#a6c47a'], hair: ['#1d1a16', '#8a3a1e', '#d8a83a', '#e8e4d8', '#5a5a62', '#b03a5a'], fac: 'N' },
  demon:    { skin: ['#8f86a8', '#7d7498'], hair: ['#241c2a'], fac: 'H' },
  broken:   { skin: ['#8a93b8', '#7c86a8'], hair: ['#4a4a62'], fac: 'N' },   // les exilés du marais : crête osseuse et longs barbillons
  quillboar:{ skin: ['#b07a6a', '#9a6a5a'], hair: ['#4a3020', '#2a1d14'], fac: 'H' },
};
const BG = { A: ['#1f3f7a', '#5a86d6'], H: ['#6e1c18', '#c8483a'], N: ['#4a3a1a', '#b08a3a'] };
const CLOTH = { A: ['#2d55a8', '#6a6f78', '#7a5a3a', '#e8e0c8', '#3a6a4a'], H: ['#9a2a22', '#6a4a2a', '#4a4a4a', '#8a6a2a', '#5a2a5a'], N: ['#8a5a2a', '#3a5a6a', '#6a3a2a'] };

const hash = s => { let h = 2166136261; for (const ch of s || '') { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (a, h, k) => a[((h >>> (k * 3)) % a.length + a.length) % a.length];
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0')}`; };

// Visage : géométrie par race
const HEAD = {
  human:     { rx: 18, ry: 22, cy: 47 }, dwarf: { rx: 20, ry: 20, cy: 47 }, nightelf: { rx: 16.5, ry: 23, cy: 46 },
  gnome:     { rx: 21, ry: 19.5, cy: 50 }, orc: { rx: 21, ry: 21, cy: 48 }, troll: { rx: 17, ry: 24, cy: 46 },
  undead:    { rx: 16.5, ry: 21.5, cy: 47 }, tauren: { rx: 19, ry: 22, cy: 44 }, goblin: { rx: 18, ry: 17, cy: 51 },
  quillboar: { rx: 20, ry: 20, cy: 48 }, demon: { rx: 17, ry: 23, cy: 49 }, broken: { rx: 17.5, ry: 22, cy: 46 },
};

function ears(r, skin, dk, H) {
  const { rx, cy } = H, L = 50 - rx, R = 50 + rx;
  const pair = d => `<path d="${d}" fill="${skin}" stroke="${dk}" stroke-width="1"/><path d="${d}" fill="${skin}" stroke="${dk}" stroke-width="1" transform="translate(100 0) scale(-1 1)"/>`;
  switch (r) {
    case 'nightelf': return pair(`M${L + 2} ${cy - 2} L${L - 22} ${cy - 20} L${L + 1} ${cy + 6} Z`);
    case 'troll': return pair(`M${L + 2} ${cy - 3} L${L - 17} ${cy - 8} L${L + 1} ${cy + 7} Z`);
    case 'goblin': return pair(`M${L + 3} ${cy - 4} L${L - 20} ${cy - 12} L${L - 8} ${cy + 2} L${L + 2} ${cy + 6} Z`);
    case 'demon': return pair(`M${L + 2} ${cy - 2} L${L - 12} ${cy - 12} L${L + 1} ${cy + 6} Z`);
    case 'broken': return pair(`M${L + 3} ${cy - 3} Q${L - 12} ${cy + 2} ${L - 9} ${cy + 17} Q${L - 3} ${cy + 10} ${L + 3} ${cy + 7} Z`);
    case 'orc': return pair(`M${L + 2} ${cy - 2} L${L - 7} ${cy - 7} L${L + 1} ${cy + 6} Z`);
    case 'gnome': return `<ellipse cx="${L}" cy="${cy}" rx="6" ry="8" fill="${skin}" stroke="${dk}"/><ellipse cx="${R}" cy="${cy}" rx="6" ry="8" fill="${skin}" stroke="${dk}"/>`;
    case 'tauren': return pair(`M${L + 3} ${cy - 6} Q${L - 14} ${cy - 10} ${L - 16} ${cy - 2} Q${L - 8} ${cy + 2} ${L + 2} ${cy}`);
    case 'undead': return `<ellipse cx="${L + 1}" cy="${cy + 1}" rx="3.5" ry="5.5" fill="${skin}" stroke="${dk}"/><ellipse cx="${R - 1}" cy="${cy + 1}" rx="3.5" ry="5.5" fill="${skin}" stroke="${dk}"/>`;
    default: return `<ellipse cx="${L + 1}" cy="${cy + 1}" rx="4" ry="6" fill="${skin}" stroke="${dk}"/><ellipse cx="${R - 1}" cy="${cy + 1}" rx="4" ry="6" fill="${skin}" stroke="${dk}"/>`;
  }
}

function hairBack(r, sex, hair, H, h) {
  if (r === 'demon') return `<path d="M50 74Q30 40 4 14Q10 34 2 44Q12 48 8 62Q20 62 22 78ZM50 74Q70 40 96 14Q90 34 98 44Q88 48 92 62Q80 62 78 78Z" fill="#3a2a48" stroke="#1a1222"/>`;   // ailes
  if (sex !== 'f' || r === 'quillboar') return '';
  if (r === 'tauren') {   // taurènes : deux longues tresses perlées
    const { rx: X, cy: Y } = H, dk = shade(hair, .6);
    const braid = x => `<path d="M${x} ${Y - 6} Q${x + (x < 50 ? -4 : 4)} ${Y + 14} ${x} ${Y + 36}" fill="none" stroke="${hair}" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${Y - 6} Q${x + (x < 50 ? -4 : 4)} ${Y + 14} ${x} ${Y + 36}" fill="none" stroke="${dk}" stroke-width="6" stroke-dasharray="1.5 4"/><circle cx="${x}" cy="${Y + 37}" r="2.6" fill="#e8c050"/>`;
    return braid(50 - X - 1) + braid(50 + X + 1);
  }
  const { rx, cy, ry } = H, top = cy - ry - 3;
  const len = r === 'dwarf' ? 0 : r === 'undead' ? 78 : 92;
  if (r === 'dwarf') return `<path d="M${50 - rx - 4} ${cy - 4} Q${50 - rx - 8} ${cy + 26} ${50 - rx + 2} ${cy + 34} L${50 - rx + 8} ${cy + 30} Q${50 - rx + 2} ${cy + 12} ${50 - rx + 4} ${cy - 4} Z M${50 + rx + 4} ${cy - 4} Q${50 + rx + 8} ${cy + 26} ${50 + rx - 2} ${cy + 34} L${50 + rx - 8} ${cy + 30} Q${50 + rx - 2} ${cy + 12} ${50 + rx - 4} ${cy - 4} Z" fill="${hair}" stroke="${shade(hair, .6)}"/>`;
  if (r === 'troll' || (h & 4)) {   // queue de cheval haute (trolles) ou longs cheveux attachés
    return `<path d="M${50 - rx - 3} ${cy} Q${50 - rx - 6} ${top} 50 ${top - 2} Q${50 + rx + 6} ${top} ${50 + rx + 3} ${cy} L${50 + rx + 5} ${len - 6} Q50 ${len} ${50 - rx - 5} ${len - 6} Z" fill="${hair}" stroke="${shade(hair, .6)}"/>`;
  }
  return `<path d="M${50 - rx - 4} ${cy - 2} Q${50 - rx - 6} ${top - 2} 50 ${top - 3} Q${50 + rx + 6} ${top - 2} ${50 + rx + 4} ${cy - 2} Q${50 + rx + 9} ${len - 14} ${50 + rx + 7} ${len} L${50 - rx - 7} ${len} Q${50 - rx - 9} ${len - 14} ${50 - rx - 4} ${cy - 2} Z" fill="${hair}" stroke="${shade(hair, .6)}"/>`;
}

function hairFront(r, sex, hair, H, h) {
  const { rx, ry, cy } = H, top = cy - ry, dk = shade(hair, .6), s = `fill="${hair}" stroke="${dk}" stroke-width="1"`;
  if (r === 'demon') return [1, -1].map(k => `<path d="M${50 + k * 7} ${top + 7}Q${50 + k * 12} ${top - 10} ${50 + k * 27} ${top - 6}Q${50 + k * 34} ${top - 14} ${50 + k * 30} ${top - 24}Q${50 + k * 28} ${top - 14} ${50 + k * 18} ${top - 17}Q${50 + k * 4} ${top - 14} ${50 + k * 1} ${top + 3}Z" fill="#c8b890" stroke="#5a4a34"/>`).join('');
  if (r === 'broken') return [-9, 0, 9].map(x => `<path d="M${50 + x - 4} ${top + 5 + Math.abs(x) * .35}Q${50 + x} ${top - 7 + Math.abs(x) * .4} ${50 + x + 4} ${top + 5 + Math.abs(x) * .35}Q${50 + x} ${top + 13} ${50 + x - 4} ${top + 5 + Math.abs(x) * .35}Z" fill="#a9b1d0" stroke="#4c5270"/>`).join('');
  if (r === 'goblin' && sex === 'm') {   // cinq coiffures : crâne nu, crête, touffes, catogan, mèche
    const st = (h >>> 5) % 5;
    if (st === 1) return `<path d="M44 ${top + 4}L42 ${top - 9}L47 ${top - 2}L50 ${top - 14}L53 ${top - 2}L58 ${top - 9}L56 ${top + 4}Q50 ${top} 44 ${top + 4}Z" ${s}/>`;
    if (st === 2) return [1, -1].map(k => `<path d="M${50 + k * (rx - 2)} ${cy - 5}l${k * 9} -8l${k * -2} -1l${k * 5} -7l${k * -9} 3l${k * -6} 5Z" ${s}/>`).join('');
    if (st === 3) return `<path d="M42 ${top + 3}Q50 ${top - 7} 58 ${top + 3}Q50 ${top - 1} 42 ${top + 3}Z" ${s}/><path d="M50 ${top - 2}Q46 ${top - 15} 58 ${top - 16}Q54 ${top - 9} 53 ${top - 2}Z" ${s}/>`;
    if (st === 4) return `<path d="M${50 - rx + 2} ${cy - 7}Q${50 - 10} ${top - 9} ${50 + rx - 1} ${top + 2}Q${50 + 6} ${top + 3} ${50 + 2} ${top + 7}Q${50 - 6} ${top + 2} ${50 - rx + 2} ${cy - 7}Z" ${s}/>`;
    return '';
  }
  if (r === 'tauren') return `<path d="M${50 - 9} ${top + 1} Q50 ${top - 8} ${50 + 9} ${top + 1} Q50 ${top + 7} ${50 - 9} ${top + 1} Z" ${s}/>`;
  if (r === 'quillboar') return `<path d="M${50 - rx} ${top + 8} L${50 - rx + 2} ${top - 8} L${50 - 8} ${top + 2} L${50 - 4} ${top - 12} L50 ${top + 1} L${50 + 4} ${top - 12} L${50 + 8} ${top + 2} L${50 + rx - 2} ${top - 8} L${50 + rx} ${top + 8} Z" ${s}/>`;
  if (r === 'troll') return sex === 'm'
    ? `<path d="M${50 - 5} ${top + 4} Q${50 - 8} ${top - 16} 50 ${top - 20} Q${50 + 8} ${top - 16} ${50 + 5} ${top + 4} Z" ${s}/>`   // crête
    : `<path d="M${50 - rx - 2} ${cy - 6} Q50 ${top - 10} ${50 + rx + 2} ${cy - 6} Q${50 + rx - 4} ${top + 4} 50 ${top + 5} Q${50 - rx + 4} ${top + 4} ${50 - rx - 2} ${cy - 6} Z" ${s}/>`;
  if (r === 'orc' && sex === 'm') return h & 2 ? `<path d="M${50 - 3} ${top + 2} Q50 ${top - 14} ${50 + 3} ${top + 2} Z" ${s}/><path d="M50 ${top - 10} Q${50 + 10} ${top - 4} ${50 + 7} ${top + 12}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>` : '';   // crâne rasé ou chignon
  if (r === 'undead' && sex === 'm') return `<path d="M${50 - rx + 3} ${top + 6} Q${50 - 6} ${top - 3} ${50 - 2} ${top + 3} M${50 + 3} ${top + 2} Q${50 + 9} ${top - 2} ${50 + rx - 2} ${top + 8}" fill="none" stroke="${hair}" stroke-width="2.5" stroke-linecap="round"/>`;
  if (r === 'goblin') return sex === 'f' ? `<path d="M${50 - rx} ${cy - 3} Q50 ${top - 12} ${50 + rx} ${cy - 3} Q50 ${top + 3} ${50 - rx} ${cy - 3} Z" ${s}/><circle cx="50" cy="${top - 7}" r="6" ${s}/>` : '';
  if (r === 'gnome') return sex === 'f'
    ? `<path d="M${50 - rx - 2} ${cy - 2} Q50 ${top - 12} ${50 + rx + 2} ${cy - 2} Q${50 + 6} ${top + 3} ${50 - rx - 2} ${cy - 2} Z" ${s}/><circle cx="${50 - rx - 4}" cy="${cy - 6}" r="6" ${s}/><circle cx="${50 + rx + 4}" cy="${cy - 6}" r="6" ${s}/>`
    : `<path d="M${50 - rx - 3} ${cy - 2} Q${50 - rx - 6} ${top - 4} ${50 - 8} ${top + 2} M${50 + rx + 3} ${cy - 2} Q${50 + rx + 6} ${top - 4} ${50 + 8} ${top + 2}" fill="none" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>`;
  // humains, nains, elfes, orques femmes, réprouvées : frange / raie
  const bald = r === 'dwarf' && sex === 'm' && (h & 8);
  if (bald) return '';
  return (h & 1)
    ? `<path d="M${50 - rx - 1} ${cy - 3} Q${50 - rx} ${top - 6} 50 ${top - 5} Q${50 + rx} ${top - 6} ${50 + rx + 1} ${cy - 3} Q${50 + rx - 3} ${top + 6} ${50 + 4} ${top + 4} Q${50 - 6} ${top + 9} ${50 - rx - 1} ${cy - 3} Z" ${s}/>`
    : `<path d="M${50 - rx - 1} ${cy - 2} Q${50 - rx - 1} ${top - 6} 50 ${top - 5} Q${50 + rx + 1} ${top - 6} ${50 + rx + 1} ${cy - 2} Q${50 + rx - 6} ${top + 7} ${50 - 2} ${top + 3} Q${50 - 3} ${top + 9} ${50 - rx - 1} ${cy - 2} Z" ${s}/>`;
}

function face(r, sex, skin, dk, hair, H, h) {
  const { cy, rx, ry } = H, ey = cy - 2;
  const glow = r === 'demon' ? '#9aff5a' : r === 'broken' ? '#d8f0ff' : r === 'nightelf' ? '#e8fbff' : r === 'undead' ? '#ffd23a' : null;
  const dx = r === 'gnome' ? 8 : r === 'goblin' ? 7.5 : 7;
  const eye = x => glow
    ? `<path d="M${x - 4.5} ${ey} Q${x} ${ey - 3} ${x + 4.5} ${ey} Q${x} ${ey + 2} ${x - 4.5} ${ey} Z" fill="${glow}"/>`
    : `<ellipse cx="${x}" cy="${ey}" rx="${r === 'gnome' ? 3 : 2.4}" ry="${r === 'gnome' ? 3.4 : 2.6}" fill="#fff"/><circle cx="${x}" cy="${ey + .4}" r="${r === 'gnome' ? 1.9 : 1.5}" fill="#1d1612"/>`
      + (sex === 'f' ? `<path d="M${x - 3} ${ey - 2.2} Q${x} ${ey - 4} ${x + 3} ${ey - 2.2} M${x + (x < 50 ? -3 : 3)} ${ey - 2.2} l${x < 50 ? -1.8 : 1.8} -1.6" fill="none" stroke="#1d1612" stroke-width="1.1" stroke-linecap="round"/>` : '');
  const brow = sex === 'f'
    ? `<path d="M${50 - dx - 4} ${ey - 5} Q${50 - dx} ${ey - 7} ${50 - dx + 4} ${ey - 5.5} M${50 + dx - 4} ${ey - 5.5} Q${50 + dx} ${ey - 7} ${50 + dx + 4} ${ey - 5}" fill="none" stroke="${shade(hair, .8)}" stroke-width="1.2" stroke-linecap="round"/>`
    : `<path d="M${50 - dx - 5} ${ey - 6} L${50 - dx + 4} ${ey - 4.5} M${50 + dx - 4} ${ey - 4.5} L${50 + dx + 5} ${ey - 6}" stroke="${r === 'tauren' ? dk : shade(hair, .8)}" stroke-width="${r === 'orc' || r === 'dwarf' ? 2.6 : 2}" stroke-linecap="round"/>`;
  let nose = '', mouth = '', extra = '';
  const my = cy + ry * .55;
  if (r === 'tauren') {
    nose = `<ellipse cx="50" cy="${cy + 13}" rx="11" ry="8.5" fill="${shade(skin, 1.25)}" stroke="${dk}"/><ellipse cx="46" cy="${cy + 13}" rx="1.8" ry="2.3" fill="${dk}"/><ellipse cx="54" cy="${cy + 13}" rx="1.8" ry="2.3" fill="${dk}"/>`
      + (h & 2 ? `<path d="M46.5 ${cy + 16} Q50 ${cy + 22} 53.5 ${cy + 16}" fill="none" stroke="#e8c050" stroke-width="1.6"/>` : '');
    extra = `<path d="M${50 - rx + 3} ${cy - ry + 8} Q${50 - rx - 10} ${cy - ry + 4} ${50 - rx - 12} ${cy - ry - 12} Q${50 - rx - 4} ${cy - ry - 4} ${50 - rx + 7} ${cy - ry + 3} Z" fill="#efe4c8" stroke="#8a7a5a"/>`
      + `<path d="M${50 + rx - 3} ${cy - ry + 8} Q${50 + rx + 10} ${cy - ry + 4} ${50 + rx + 12} ${cy - ry - 12} Q${50 + rx + 4} ${cy - ry - 4} ${50 + rx - 7} ${cy - ry + 3} Z" fill="#efe4c8" stroke="#8a7a5a"/>`;
  } else if (r === 'quillboar') {
    nose = `<ellipse cx="50" cy="${cy + 8}" rx="7" ry="5" fill="${shade(skin, 1.2)}" stroke="${dk}"/><circle cx="47.5" cy="${cy + 8}" r="1.4" fill="${dk}"/><circle cx="52.5" cy="${cy + 8}" r="1.4" fill="${dk}"/>`;
    extra = `<path d="M43 ${cy + 13} L41 ${cy + 5} L45.5 ${cy + 12} Z M57 ${cy + 13} L59 ${cy + 5} L54.5 ${cy + 12} Z" fill="#f4ecd8"/>`;
  } else {
    const nl = r === 'goblin' ? 6 + (h >>> 9) % 6 : r === 'troll' ? 8 : r === 'gnome' ? 3 : 5;
    nose = r === 'goblin' || r === 'troll'
      ? `<path d="M50 ${ey} L${50 + 3.5} ${ey + nl + 3} Q50 ${ey + nl + 5} ${50 - 3.5} ${ey + nl + 3} Z" fill="${shade(skin, .9)}" stroke="${dk}" stroke-width=".9"/>`
      : r === 'undead' ? `<path d="M48.5 ${ey + 5} L50 ${ey + 3} L51.5 ${ey + 5}" fill="none" stroke="${dk}" stroke-width="1.2"/>`
      : `<path d="M50 ${ey + 1} Q${50 + 2.5} ${ey + nl} 50 ${ey + nl + 1.5}" fill="none" stroke="${dk}" stroke-width="1.1" stroke-linecap="round"/>`;
    mouth = r === 'undead'
      ? `<path d="M44 ${my - 1} L56 ${my - 1} L55 ${my + 3} L45 ${my + 3} Z" fill="#3a2a2a"/><path d="M45.5 ${my - 1} V${my + 3} M48 ${my - 1} V${my + 3} M50.5 ${my - 1} V${my + 3} M53 ${my - 1} V${my + 3}" stroke="#e8e2d0" stroke-width="1"/>`
      : sex === 'f' ? `<path d="M46 ${my} Q50 ${my + 3} 54 ${my}" fill="none" stroke="#b0464a" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M45.5 ${my} Q50 ${my + (r === 'orc' ? -1 : 1.5)} 54.5 ${my}" fill="none" stroke="${dk}" stroke-width="1.5" stroke-linecap="round"/>`;
    if (r === 'demon') extra = `<path d="M46 ${my + .5} L47.3 ${my + 6} L48.6 ${my + .5} Z M54 ${my + .5} L52.7 ${my + 6} L51.4 ${my + .5} Z" fill="#fff"/><path d="M46.5 ${cy + ry - 3} Q50 ${cy + ry + 13} 53.5 ${cy + ry - 3} Z" fill="${hair}"/><path d="M${50 - 12} ${ey + 5} l4 10 M${50 + 12} ${ey + 5} l-4 10" stroke="${dk}" stroke-width="1.4"/>`;
    if (r === 'orc') extra = `<path d="M44.5 ${my + 1} L43.5 ${my - 6} L46.8 ${my + .5} Z M55.5 ${my + 1} L56.5 ${my - 6} L53.2 ${my + .5} Z" fill="#f4ecd8" stroke="#a89a7a" stroke-width=".6"/>`;
    if (r === 'troll') extra = `<path d="M42.5 ${my + 1.5} Q36 ${my - 8} 38 ${my - 16} Q43 ${my - 7} 47 ${my + .5} Z M57.5 ${my + 1.5} Q64 ${my - 8} 62 ${my - 16} Q57 ${my - 7} 53 ${my + .5} Z" fill="#f4ecd8" stroke="#a89a7a" stroke-width=".6"/>`;
    if (r === 'nightelf' && sex === 'f') extra = `<path d="M${50 - dx - 6} ${ey + 2} Q${50 - dx} ${ey + 8} ${50 - dx + 4} ${ey + 3}" fill="none" stroke="#5a3f9e" stroke-width="1.6"/><path d="M${50 + dx + 6} ${ey + 2} Q${50 + dx} ${ey + 8} ${50 + dx - 4} ${ey + 3}" fill="none" stroke="#5a3f9e" stroke-width="1.6"/>`;
    if (r === 'nightelf' && sex === 'm') extra = `<path d="M${50 - 9} ${cy + ry - 9} Q50 ${cy + ry + 4} ${50 + 9} ${cy + ry - 9}" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (sex === 'f' && r !== 'undead') extra += `<ellipse cx="${50 - dx - 2}" cy="${ey + 7}" rx="3" ry="1.8" fill="#e06a7a" opacity=".28"/><ellipse cx="${50 + dx + 2}" cy="${ey + 7}" rx="3" ry="1.8" fill="#e06a7a" opacity=".28"/>`;
  }
  return brow + eye(50 - dx) + eye(50 + dx) + nose + mouth + extra;
}

// Barbe et moustache
function beard(r, sex, hair, H, h) {
  if (r === 'broken') { const y = H.cy + H.ry - 6; return [[-9, -14, 15], [-3.5, -5, 24], [3.5, 5, 24], [9, 14, 15]].map(([a, b, l]) => `<path d="M${50 + a} ${y}Q${50 + b * 1.2} ${y + l * .6} ${50 + b * .8} ${y + l}" fill="none" stroke="#4c5270" stroke-width="6" stroke-linecap="round"/><path d="M${50 + a} ${y}Q${50 + b * 1.2} ${y + l * .6} ${50 + b * .8} ${y + l}" fill="none" stroke="#8f98bc" stroke-width="3.8" stroke-linecap="round"/>`).join(''); }
  if (sex !== 'm') return '';
  const { cy, ry, rx } = H, my = cy + ry * .55, dk = shade(hair, .6), s = `fill="${hair}" stroke="${dk}" stroke-width="1"`;
  if (r === 'dwarf') return `<path d="M${50 - rx} ${cy + 2} Q${50 - rx - 2} ${cy + ry + 14} 50 ${cy + ry + 24} Q${50 + rx + 2} ${cy + ry + 14} ${50 + rx} ${cy + 2} Q${50 + 8} ${my - 2} 50 ${my - 4} Q${50 - 8} ${my - 2} ${50 - rx} ${cy + 2} Z" ${s}/>`
    + `<path d="M${44} ${my - 1} Q50 ${my - 6} ${56} ${my - 1}" fill="none" stroke="#3a2a22" stroke-width="1.4"/>`
    + (h & 2 ? `<path d="M50 ${cy + ry + 10} V${cy + ry + 22}" stroke="${dk}" stroke-width="1"/><circle cx="50" cy="${cy + ry + 17}" r="2.2" fill="#d8b050"/>` : '');
  if (r === 'gnome') return `<path d="M42 ${my - 2} Q46 ${my - 6} 50 ${my - 3} Q54 ${my - 6} 58 ${my - 2} Q54 ${my + 1} 50 ${my - 1} Q46 ${my + 1} 42 ${my - 2} Z" ${s}/>`;
  if (r === 'human' && (h & 16)) return `<path d="M${50 - rx + 1} ${cy + 4} Q${50 - rx + 2} ${cy + ry + 6} 50 ${cy + ry + 8} Q${50 + rx - 2} ${cy + ry + 6} ${50 + rx - 1} ${cy + 4} Q${50 + 8} ${my + 4} 50 ${my + 4} Q${50 - 8} ${my + 4} ${50 - rx + 1} ${cy + 4} Z" ${s}/><path d="M45 ${my - 1.5} Q50 ${my - 4} 55 ${my - 1.5}" fill="none" stroke="${hair}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (r === 'human' && (h & 32)) return `<path d="M44.5 ${my - 2} Q50 ${my - 5} 55.5 ${my - 2}" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (r === 'tauren' && (h & 4)) return `<path d="M45 ${cy + ry - 2} Q50 ${cy + ry + 12} 55 ${cy + ry - 2} Z" ${s}/>`;
  if (r === 'orc' && (h & 256)) return `<path d="M${50 - rx + 3} ${cy + 7} Q${50 - 12} ${my + 6} 50 ${my + 4} Q${50 + 12} ${my + 6} ${50 + rx - 3} ${cy + 7} Q${50 + 13} ${cy + ry + 8} 50 ${cy + ry + 22} Q${50 - 13} ${cy + ry + 8} ${50 - rx + 3} ${cy + 7} Z" ${s}/><path d="M46 ${cy + ry + 4} l8 3 M47 ${cy + ry + 10} l6 3" stroke="${dk}" stroke-width="1.3"/>`;
  if (r === 'orc' && (h & 4)) return `<path d="M45 ${my + 3} Q50 ${my + 12} 55 ${my + 3} Z" ${s}/>`;
  return '';
}

// Corps : épaules et vêtement (plus massif pour les orcs, les taurens et les nains)
function body(r, cloth, skin, dk) {
  const w = r === 'tauren' || r === 'orc' ? 46 : r === 'dwarf' ? 42 : r === 'gnome' || r === 'goblin' ? 30 : 36;
  const top = r === 'gnome' || r === 'goblin' ? 80 : 77;
  return `<rect x="45" y="${top - 12}" width="10" height="14" fill="${skin}" stroke="${dk}"/>`
    + `<path d="M${50 - w} 104 Q${50 - w + 2} ${top} 50 ${top - 1} Q${50 + w - 2} ${top} ${50 + w} 104 Z" fill="${cloth}" stroke="${shade(cloth, .6)}" stroke-width="1.2"/>`
    + `<path d="M${50 - 7} ${top - 1} L50 ${top + 7} L${50 + 7} ${top - 1}" fill="none" stroke="${shade(cloth, .55)}" stroke-width="1.5"/>`;
}

// Accessoires : dessinés par-dessus la tête. Ceux de COVER cachent les cheveux.
const COVER = ['helm', 'helmH', 'hood', 'hat', 'straw', 'tophat', 'bicorne', 'cap', 'bandana', 'hard', 'toque'];
const ACC = {
  // métiers : la toque du chef, le miroir du docteur, le bandage du blessé
  toque: ({ T, X }) => `<path d="M${51 - X} ${T + 9}L${49 - X} ${T - 7}Q${39 - X} ${T - 13} ${46 - X} ${T - 22}Q${50 - X + 3} ${T - 32} 44 ${T - 27}Q50 ${T - 35} 57 ${T - 27}Q${49 + X - 1} ${T - 32} ${54 + X} ${T - 21}Q${61 + X} ${T - 13} ${51 + X} ${T - 7}L${49 + X} ${T + 9}Q50 ${T + 4} ${51 - X} ${T + 9}Z" fill="#fffdf6" stroke="#5a544a" stroke-width="1.6"/><path d="M${49 - X} ${T - 6}Q50 ${T - 11} ${51 + X} ${T - 6}M43 ${T - 12}Q41 ${T - 18} 43 ${T - 23}M57 ${T - 12}Q59 ${T - 18} 57 ${T - 23}" fill="none" stroke="#b8b0a0" stroke-width="1.6" stroke-linecap="round"/>`,
  mirror: ({ T, X }) => `<path d="M${50 - X} ${T + 11}Q50 ${T + 5} ${50 + X} ${T + 11}" fill="none" stroke="#2a2430" stroke-width="3.4"/><circle cx="55" cy="${T + 5}" r="7.5" fill="#e6eef4" stroke="#2a2430" stroke-width="1.6"/><circle cx="55" cy="${T + 5}" r="2" fill="#2a2430"/><path d="M50.500 ${T + 2}q2 -3 5 -3" stroke="#fff" stroke-width="1.6" fill="none"/>`,
  plaster: ({ T, X, Y }) => `<path d="M${50 - X - 2} ${T + 13}Q50 ${T + 3} ${50 + X + 2} ${T + 9}L${50 + X + 1} ${T + 1}Q50 ${T - 7} ${50 - X - 1} ${T + 4}Z" fill="#fbf4e2" stroke="#5a544a" stroke-width="1.5"/><path d="M${50 - X} ${T + 9}Q50 ${T - 1} ${50 + X + 1} ${T + 5}" fill="none" stroke="#c9bc9c" stroke-width="1.3"/><path d="M${50 + X - 7} ${Y + 8}l9 5m-1 -7l-7 9" stroke="#e8b98a" stroke-width="3" stroke-linecap="round"/>`,
  goggles: ({ T, X }, c = '#8a5a2a') => `<path d="M${50 - X} ${T + 9}Q50 ${T + 3} ${50 + X} ${T + 9}" fill="none" stroke="${c}" stroke-width="4"/>${[-8, 8].map(d => `<circle cx="${50 + d}" cy="${T + 6}" r="6.500" fill="#8fd8f0" stroke="#d8a83a" stroke-width="2.6"/><path d="M${47 + d} ${T + 4}l3 -2" stroke="#fff" stroke-width="1.5"/>`).join('')}`,
  glasses: ({ Y, dx }) => [-dx, dx].map(d => `<circle cx="${50 + d}" cy="${Y}" r="5.600" fill="#fff" fill-opacity=".18" stroke="#d8b050" stroke-width="1.5"/>`).join('') + `<path d="M${50 - dx + 5.6} ${Y}h${dx * 2 - 11.2}" stroke="#d8b050" stroke-width="1.5"/>`,
  monocle: ({ Y, dx }) => `<circle cx="${50 + dx}" cy="${Y}" r="5.600" fill="#fff" fill-opacity=".2" stroke="#e8c050" stroke-width="1.7"/><path d="M${50 + dx + 4} ${Y + 4}q4 14 2 26" fill="none" stroke="#e8c050" stroke-width="1"/>`,
  patch: ({ Y, dx, X, T }) => `<path d="M${50 - X} ${Y + 1}L${50 + X - 3} ${T + 7}" stroke="#16110d" stroke-width="2"/><ellipse cx="${50 - dx}" cy="${Y}" rx="5.500" ry="5" fill="#16110d"/>`,
  earring: ({ X, Y }) => `<circle cx="${50 - X - 2}" cy="${Y + 11}" r="3.400" fill="none" stroke="#f0c040" stroke-width="1.8"/>`,
  pipe: ({ M }) => `<path d="M54 ${M}l12 5v-5h6v8q-3 4 -7 2l-12 -7Z" fill="#6a3f20" stroke="#3a2110"/>`,
  moon: ({ T, X }) => `<path d="M${50 - X} ${T + 11}Q50 ${T + 5} ${50 + X} ${T + 11}" fill="none" stroke="#e8f0ff" stroke-width="2"/><path d="M45 ${T + 3}a6 6 0 1 0 10 0a5 5 0 0 1 -10 0Z" fill="#f4f8ff" stroke="#8fa8d8" stroke-width=".7"/>`,
  crown: ({ T, X }) => `<path d="M${50 - X + 3} ${T + 5}l-2 -11l7 5l${X - 8} -8l${X - 8} 8l7 -5l-2 11Q50 ${T} ${50 - X + 3} ${T + 5}Z" fill="#f0c040" stroke="#8a6414"/><circle cx="50" cy="${T - 1}" r="2" fill="#4a8ae8"/>`,
  feather: ({ T, X }, c = '#e8e0c8') => `<path d="M${50 - X} ${T + 9}Q50 ${T + 3} ${50 + X} ${T + 9}" fill="none" stroke="#a83a24" stroke-width="3.500"/><path d="M${50 + X - 6} ${T + 8}Q${50 + X - 2} ${T - 14} ${50 + X + 8} ${T - 18}Q${50 + X + 7} ${T - 2} ${50 + X - 3} ${T + 9}Z" fill="${c}" stroke="#5a4a34"/><path d="M${50 + X - 5} ${T + 8}L${50 + X + 6} ${T - 14}" stroke="#5a4a34" stroke-width="1"/>`,
  helm: ({ T, X, C }, c = '#9aa6b4') => `<path d="M${50 - X - 3} ${C + 8}V${C - 6}Q${50 - X - 3} ${T - 9} 50 ${T - 10}Q${50 + X + 3} ${T - 9} ${50 + X + 3} ${C - 6}V${C + 8}L${50 + X - 3} ${C + 4}V${C - 7}Q50 ${C - 13} ${50 - X + 3} ${C - 7}V${C + 4}Z" fill="${c}" stroke="#4a525c" stroke-width="1.3"/><path d="M48 ${T - 10}h4v${C - T + 6}h-4Z" fill="#e0b84a" stroke="#7a5a1a" stroke-width=".7"/>`,
  helmH: ({ T, X, C }) => `<path d="M${50 - X - 3} ${C - 3}Q${50 - X - 2} ${T - 8} 50 ${T - 9}Q${50 + X + 2} ${T - 8} ${50 + X + 3} ${C - 3}Q50 ${C - 14} ${50 - X - 3} ${C - 3}Z" fill="#5a4a42" stroke="#241a16" stroke-width="1.3"/>${[1, -1].map(k => `<path d="M${50 + k * (X - 2)} ${T + 4}Q${50 + k * (X + 13)} ${T + 2} ${50 + k * (X + 13)} ${T - 15}Q${50 + k * (X + 5)} ${T - 6} ${50 + k * (X - 7)} ${T - 5}Z" fill="#e8dcb8" stroke="#6a5a3a"/>`).join('')}<circle cx="50" cy="${T - 1}" r="3" fill="#c8382a"/>`,
  hood: ({ T, X, C }, c = '#4a3a5a') => `<path d="M${50 - X - 7} ${C + 27}Q${50 - X - 11} ${T - 6} 50 ${T - 13}Q${50 + X + 11} ${T - 6} ${50 + X + 7} ${C + 27}L${50 + X + 1} ${C + 18}Q${50 + X + 3} ${T + 4} 50 ${T + 2}Q${50 - X - 3} ${T + 4} ${50 - X - 1} ${C + 18}Z" fill="${c}" stroke="${shade(c, .55)}" stroke-width="1.3"/>`,
  hat: ({ T, X }, c = '#8a6a3e') => `<path d="M${50 - X + 3} ${T + 5}Q${50 - X + 4} ${T - 14} 44 ${T - 14}Q50 ${T - 10} 56 ${T - 14}Q${50 + X - 4} ${T - 14} ${50 + X - 3} ${T + 5}Z" fill="${c}" stroke="${shade(c, .55)}"/><path d="M${50 - X + 3} ${T + 1}Q50 ${T + 6} ${50 + X - 3} ${T + 1}v5Q50 ${T + 11} ${50 - X + 3} ${T + 6}Z" fill="#3a2a1a"/><path d="M${50 - X - 14} ${T + 4}Q50 ${T + 14} ${50 + X + 14} ${T + 4}Q${50 + X + 4} ${T + 13} 50 ${T + 12}Q${50 - X - 4} ${T + 13} ${50 - X - 14} ${T + 4}Z" fill="${c}" stroke="${shade(c, .55)}"/>`,
  straw: ({ T, X }) => `<path d="M${50 - X - 15} ${T + 9}L50 ${T - 14}L${50 + X + 15} ${T + 9}Q50 ${T + 15} ${50 - X - 15} ${T + 9}Z" fill="#e0c070" stroke="#8a6a2a"/><path d="M50 ${T - 14}L38 ${T + 11}M50 ${T - 14}L62 ${T + 11}M50 ${T - 14}V${T + 12}" stroke="#a8843a" stroke-width="1"/>`,
  tophat: ({ T, X }, c = '#2a2430') => `<path d="M${50 - X + 4} ${T + 3}L${50 - X + 2} ${T - 22}Q50 ${T - 26} ${50 + X - 2} ${T - 22}L${50 + X - 4} ${T + 3}Z" fill="${c}" stroke="#0e0b10"/><path d="M${50 - X + 4} ${T - 3}h${X * 2 - 8}v5h-${X * 2 - 8}Z" fill="#b8342a"/><path d="M${50 - X - 5} ${T + 3}Q50 ${T + 9} ${50 + X + 5} ${T + 3}Q50 ${T - 1} ${50 - X - 5} ${T + 3}Z" fill="${c}" stroke="#0e0b10"/>`,
  bicorne: ({ T, X }, c = '#2a2a3e') => `<path d="M${50 - X - 11} ${T + 8}Q${50 - X + 2} ${T - 12} 50 ${T - 14}Q${50 + X - 2} ${T - 12} ${50 + X + 11} ${T + 8}Q50 ${T - 1} ${50 - X - 11} ${T + 8}Z" fill="${c}" stroke="#e0b84a" stroke-width="1.6"/><path d="M46 ${T - 9}h8M50 ${T - 11}v7" stroke="#f0ead8" stroke-width="2"/>`,
  cap: ({ T, X, C }, c = '#7a4a26') => `<path d="M${50 - X - 2} ${C}Q${50 - X - 3} ${T - 7} 50 ${T - 7}Q${50 + X + 3} ${T - 7} ${50 + X + 2} ${C}L${50 + X - 4} ${T + 9}Q50 ${T + 4} ${50 - X + 4} ${T + 9}Z" fill="${c}" stroke="${shade(c, .5)}" stroke-width="1.3"/>`,
  bandana: ({ T, X }, c = '#b8342a') => `<path d="M${50 - X - 1} ${T + 11}Q${50 - X} ${T - 5} 50 ${T - 5}Q${50 + X} ${T - 5} ${50 + X + 1} ${T + 11}Q50 ${T + 5} ${50 - X - 1} ${T + 11}Z" fill="${c}" stroke="${shade(c, .55)}"/><path d="M${50 + X} ${T + 9}l11 3l-4 3l6 6l-12 -5Z" fill="${c}" stroke="${shade(c, .55)}"/><g fill="#fff" opacity=".8"><circle cx="42" cy="${T}" r="1.500"/><circle cx="51" cy="${T - 2}" r="1.500"/><circle cx="60" cy="${T + 1}" r="1.500"/></g>`,
  hard: ({ T, X }) => `<path d="M${50 - X} ${T + 6}Q${50 - X} ${T - 10} 50 ${T - 11}Q${50 + X} ${T - 10} ${50 + X} ${T + 6}Z" fill="#f0c030" stroke="#8a6414"/><path d="M${50 - X - 6} ${T + 5}Q50 ${T + 12} ${50 + X + 6} ${T + 5}Q50 ${T + 2} ${50 - X - 6} ${T + 5}Z" fill="#f0c030" stroke="#8a6414"/><path d="M47 ${T - 11}h6v14h-6Z" fill="#fff3b0"/>`,
};

// Informations d'un PNJ : { race, sex, look } (registre), ou devinées du sexe de la voix.
// look (facultatif) : hair, skin, cloth (couleurs) ; st (coiffure et barbe, bits de h) ; acc (accessoires, « nom » ou « nom:couleur »).
export function portrait(info, name, { size = 56 } = {}) {
  const r = RACES[info?.race] ? info.race : 'human', sex = info?.sex === 'f' ? 'f' : 'm', L = info?.look || {};
  const R = RACES[r], h0 = hash(name || r), h = L.st ?? h0, H = HEAD[r];
  const skin = L.skin || pick(R.skin, h0, 0), hair = L.hair || pick(R.hair, h0, 1), dk = shade(skin, .62);
  const fac = info?.fac || R.fac, [bg, ring] = BG[fac] || BG.N, cloth = L.cloth || pick(CLOTH[fac] || CLOTH.N, h0, 2);
  const id = 'pc' + h0.toString(36), acc = (L.acc || []).map(a => a.split(':')), at = { X: H.rx, T: H.cy - H.ry, C: H.cy, Y: H.cy - 2, M: H.cy + H.ry * .55, dx: r === 'gnome' ? 8 : r === 'goblin' ? 7.5 : 7 };
  const cover = acc.some(([a]) => COVER.includes(a));
  return `<svg class="npcpic" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${r} ${sex}"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="47"/></clipPath><radialGradient id="${id}g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(bg, 1.5)}"/><stop offset="1" stop-color="${shade(bg, .7)}"/></radialGradient></defs>`
    + `<g clip-path="url(#${id})"><rect width="100" height="100" fill="url(#${id}g)"/>`
    + hairBack(r, sex, hair, H, h) + body(r, cloth, skin, dk) + ears(r, skin, dk, H)
    + `<ellipse cx="50" cy="${H.cy}" rx="${H.rx}" ry="${H.ry}" fill="${skin}" stroke="${dk}" stroke-width="1.2"/>`
    + face(r, sex, skin, dk, hair, H, h) + beard(r, sex, hair, H, h) + (cover && r !== 'tauren' ? '' : hairFront(r, sex, hair, H, h))
    + acc.map(([a, c]) => ACC[a] ? ACC[a](at, c) : '').join('')
    + `</g><circle cx="50" cy="50" r="47" fill="none" stroke="${ring}" stroke-width="3"/></svg>`;
}
// Le buste nu (tête, épaules, accessoires), sans cadre ni fond : à poser dans une scène (js/postart.js). Repère 0 à 100, tête vers (50, 47).
export function figure(info, name) {
  const r = RACES[info?.race] ? info.race : 'human', sex = info?.sex === 'f' ? 'f' : 'm', L = info?.look || {}, R = RACES[r], h0 = hash(name || r), h = L.st ?? h0, H = HEAD[r];
  const skin = L.skin || pick(R.skin, h0, 0), hair = L.hair || pick(R.hair, h0, 1), dk = shade(skin, .62), cloth = L.cloth || pick(CLOTH[info?.fac || R.fac] || CLOTH.N, h0, 2), acc = (L.acc || []).map(a => a.split(':')), cover = acc.some(([a]) => COVER.includes(a));
  const at = { X: H.rx, T: H.cy - H.ry, C: H.cy, Y: H.cy - 2, M: H.cy + H.ry * .55, dx: r === 'gnome' ? 8 : r === 'goblin' ? 7.5 : 7 };
  return hairBack(r, sex, hair, H, h) + body(r, cloth, skin, dk) + ears(r, skin, dk, H) + `<ellipse cx="50" cy="${H.cy}" rx="${H.rx}" ry="${H.ry}" fill="${skin}" stroke="${dk}" stroke-width="1.2"/>` + face(r, sex, skin, dk, hair, H, h) + beard(r, sex, hair, H, h) + (cover && r !== 'tauren' ? '' : hairFront(r, sex, hair, H, h)) + acc.map(([a, c]) => ACC[a] ? ACC[a](at, c) : '').join('');
}
// La tête seule (sans rond ni épaules), pour les scènes animées de la cuisine et de l'infirmerie. Le centre du visage est à (60, 73) dans un cadre 120 × 120.
export function bust(info, name, extra = []) {
  const r = RACES[info?.race] ? info.race : 'human', sex = info?.sex === 'f' ? 'f' : 'm', L = info?.look || {}, R = RACES[r], h0 = hash(name || r), h = L.st ?? h0, H = HEAD[r];
  const skin = L.skin || pick(R.skin, h0, 0), hair = L.hair || pick(R.hair, h0, 1), dk = shade(skin, .62), acc = [...(L.acc || []), ...extra].map(a => a.split(':')), cover = acc.some(([a]) => COVER.includes(a));
  const at = { X: H.rx, T: H.cy - H.ry, C: H.cy, Y: H.cy - 2, M: H.cy + H.ry * .55, dx: r === 'gnome' ? 8 : r === 'goblin' ? 7.5 : 7 };
  return { skin, dk, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -26 120 120">${hairBack(r, sex, hair, H, h)}<rect x="45" y="65" width="10" height="16" fill="${skin}" stroke="${dk}"/>${ears(r, skin, dk, H)}<ellipse cx="50" cy="${H.cy}" rx="${H.rx}" ry="${H.ry}" fill="${skin}" stroke="${dk}" stroke-width="1.2"/>${face(r, sex, skin, dk, hair, H, h)}${beard(r, sex, hair, H, h)}${cover && r !== 'tauren' ? '' : hairFront(r, sex, hair, H, h)}${acc.map(([a, c]) => ACC[a] ? ACC[a](at, c) : '').join('')}</svg>` };
}
