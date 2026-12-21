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
  goblin:   { skin: ['#9cc44e', '#86b043', '#a8c868'], hair: ['#1d1a16', '#3a3a3a'], fac: 'N' },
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
  quillboar: { rx: 20, ry: 20, cy: 48 },
};

function ears(r, skin, dk, H) {
  const { rx, cy } = H, L = 50 - rx, R = 50 + rx;
  const pair = d => `<path d="${d}" fill="${skin}" stroke="${dk}" stroke-width="1"/><path d="${d}" fill="${skin}" stroke="${dk}" stroke-width="1" transform="translate(100 0) scale(-1 1)"/>`;
  switch (r) {
    case 'nightelf': return pair(`M${L + 2} ${cy - 2} L${L - 22} ${cy - 20} L${L + 1} ${cy + 6} Z`);
    case 'troll': return pair(`M${L + 2} ${cy - 3} L${L - 17} ${cy - 8} L${L + 1} ${cy + 7} Z`);
    case 'goblin': return pair(`M${L + 3} ${cy - 4} L${L - 20} ${cy - 12} L${L - 8} ${cy + 2} L${L + 2} ${cy + 6} Z`);
    case 'orc': return pair(`M${L + 2} ${cy - 2} L${L - 7} ${cy - 7} L${L + 1} ${cy + 6} Z`);
    case 'gnome': return `<ellipse cx="${L}" cy="${cy}" rx="6" ry="8" fill="${skin}" stroke="${dk}"/><ellipse cx="${R}" cy="${cy}" rx="6" ry="8" fill="${skin}" stroke="${dk}"/>`;
    case 'tauren': return pair(`M${L + 3} ${cy - 6} Q${L - 14} ${cy - 10} ${L - 16} ${cy - 2} Q${L - 8} ${cy + 2} ${L + 2} ${cy}`);
    case 'undead': return `<ellipse cx="${L + 1}" cy="${cy + 1}" rx="3.5" ry="5.5" fill="${skin}" stroke="${dk}"/><ellipse cx="${R - 1}" cy="${cy + 1}" rx="3.5" ry="5.5" fill="${skin}" stroke="${dk}"/>`;
    default: return `<ellipse cx="${L + 1}" cy="${cy + 1}" rx="4" ry="6" fill="${skin}" stroke="${dk}"/><ellipse cx="${R - 1}" cy="${cy + 1}" rx="4" ry="6" fill="${skin}" stroke="${dk}"/>`;
  }
}

function hairBack(r, sex, hair, H, h) {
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
  const glow = r === 'nightelf' ? '#e8fbff' : r === 'undead' ? '#ffd23a' : null;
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
    const nl = r === 'goblin' ? 9 : r === 'troll' ? 8 : r === 'gnome' ? 3 : 5;
    nose = r === 'goblin' || r === 'troll'
      ? `<path d="M50 ${ey} L${50 + 3.5} ${ey + nl + 3} Q50 ${ey + nl + 5} ${50 - 3.5} ${ey + nl + 3} Z" fill="${shade(skin, .9)}" stroke="${dk}" stroke-width=".9"/>`
      : r === 'undead' ? `<path d="M48.5 ${ey + 5} L50 ${ey + 3} L51.5 ${ey + 5}" fill="none" stroke="${dk}" stroke-width="1.2"/>`
      : `<path d="M50 ${ey + 1} Q${50 + 2.5} ${ey + nl} 50 ${ey + nl + 1.5}" fill="none" stroke="${dk}" stroke-width="1.1" stroke-linecap="round"/>`;
    mouth = r === 'undead'
      ? `<path d="M44 ${my - 1} L56 ${my - 1} L55 ${my + 3} L45 ${my + 3} Z" fill="#3a2a2a"/><path d="M45.5 ${my - 1} V${my + 3} M48 ${my - 1} V${my + 3} M50.5 ${my - 1} V${my + 3} M53 ${my - 1} V${my + 3}" stroke="#e8e2d0" stroke-width="1"/>`
      : sex === 'f' ? `<path d="M46 ${my} Q50 ${my + 3} 54 ${my}" fill="none" stroke="#b0464a" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M45.5 ${my} Q50 ${my + (r === 'orc' ? -1 : 1.5)} 54.5 ${my}" fill="none" stroke="${dk}" stroke-width="1.5" stroke-linecap="round"/>`;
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
  if (sex !== 'm') return '';
  const { cy, ry, rx } = H, my = cy + ry * .55, dk = shade(hair, .6), s = `fill="${hair}" stroke="${dk}" stroke-width="1"`;
  if (r === 'dwarf') return `<path d="M${50 - rx} ${cy + 2} Q${50 - rx - 2} ${cy + ry + 14} 50 ${cy + ry + 24} Q${50 + rx + 2} ${cy + ry + 14} ${50 + rx} ${cy + 2} Q${50 + 8} ${my - 2} 50 ${my - 4} Q${50 - 8} ${my - 2} ${50 - rx} ${cy + 2} Z" ${s}/>`
    + `<path d="M${44} ${my - 1} Q50 ${my - 6} ${56} ${my - 1}" fill="none" stroke="#3a2a22" stroke-width="1.4"/>`
    + (h & 2 ? `<path d="M50 ${cy + ry + 10} V${cy + ry + 22}" stroke="${dk}" stroke-width="1"/><circle cx="50" cy="${cy + ry + 17}" r="2.2" fill="#d8b050"/>` : '');
  if (r === 'gnome') return `<path d="M42 ${my - 2} Q46 ${my - 6} 50 ${my - 3} Q54 ${my - 6} 58 ${my - 2} Q54 ${my + 1} 50 ${my - 1} Q46 ${my + 1} 42 ${my - 2} Z" ${s}/>`;
  if (r === 'human' && (h & 16)) return `<path d="M${50 - rx + 1} ${cy + 4} Q${50 - rx + 2} ${cy + ry + 6} 50 ${cy + ry + 8} Q${50 + rx - 2} ${cy + ry + 6} ${50 + rx - 1} ${cy + 4} Q${50 + 8} ${my + 4} 50 ${my + 4} Q${50 - 8} ${my + 4} ${50 - rx + 1} ${cy + 4} Z" ${s}/><path d="M45 ${my - 1.5} Q50 ${my - 4} 55 ${my - 1.5}" fill="none" stroke="${hair}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (r === 'human' && (h & 32)) return `<path d="M44.5 ${my - 2} Q50 ${my - 5} 55.5 ${my - 2}" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (r === 'tauren' && (h & 4)) return `<path d="M45 ${cy + ry - 2} Q50 ${cy + ry + 12} 55 ${cy + ry - 2} Z" ${s}/>`;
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

// Informations d'un PNJ : { race, sex } (registre), ou devinées du sexe de la voix.
export function portrait(info, name, { size = 56 } = {}) {
  const r = RACES[info?.race] ? info.race : 'human', sex = info?.sex === 'f' ? 'f' : 'm';
  const R = RACES[r], h = hash(name || r), H = HEAD[r];
  const skin = pick(R.skin, h, 0), hair = pick(R.hair, h, 1), dk = shade(skin, .62);
  const fac = info?.fac || R.fac, [bg, ring] = BG[fac] || BG.N, cloth = pick(CLOTH[fac] || CLOTH.N, h, 2);
  const id = 'pc' + h.toString(36);
  return `<svg class="npcpic" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${r} ${sex}"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="47"/></clipPath><radialGradient id="${id}g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(bg, 1.5)}"/><stop offset="1" stop-color="${shade(bg, .7)}"/></radialGradient></defs>`
    + `<g clip-path="url(#${id})"><rect width="100" height="100" fill="url(#${id}g)"/>`
    + hairBack(r, sex, hair, H, h) + body(r, cloth, skin, dk) + ears(r, skin, dk, H)
    + `<ellipse cx="50" cy="${H.cy}" rx="${H.rx}" ry="${H.ry}" fill="${skin}" stroke="${dk}" stroke-width="1.2"/>`
    + face(r, sex, skin, dk, hair, H, h) + beard(r, sex, hair, H, h) + hairFront(r, sex, hair, H, h)
    + `</g><circle cx="50" cy="50" r="47" fill="none" stroke="${ring}" stroke-width="3"/></svg>`;
}
