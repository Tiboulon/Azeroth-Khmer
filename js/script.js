// Zone de départ facultative : lecture et écriture. Les exercices sont générés à partir de data/script.json.
import { D } from './game.js';
import { shuffle, pick } from './core.js';

export const CHAPTERS = [
  { id: 'ch1', title: 'Consonnes de la série a', icon: 'ក',
    lesson: 'Les 33 consonnes khmères se répartissent en deux séries. Les 15 consonnes de la série a portent une voyelle inhérente proche de « â ». Cette série décide aussi de la prononciation des voyelles qui suivent.' },
  { id: 'ch2', title: 'Consonnes de la série o', icon: 'គ',
    lesson: 'Les 18 consonnes de la série o portent une voyelle inhérente proche de « ô ». Plusieurs paires se ressemblent à l\'oreille et ne se distinguent que par la série : ក (kâ) et គ (kô), ត (tâ) et ទ (tô).' },
  { id: 'ch3', title: 'Voyelles dépendantes', icon: 'ា',
    lesson: 'Une voyelle dépendante s\'écrit autour de la consonne : après (ា), au-dessus (ិ), en dessous (ុ) ou avant (េ). Sa prononciation change selon la série de la consonne : កា se lit « ka », mais គា se lit « kéa ».' },
  { id: 'ch4', title: 'Finales et signes', icon: '់',
    lesson: 'Quelques signes modifient la lecture. ◌់ (bantak) raccourcit la voyelle, comme dans មាន់. ◌៉ fait passer une consonne de la série o à la série a, comme dans ញ៉ាំ. ◌៊ fait l\'inverse.' },
  { id: 'ch5', title: 'Consonnes souscrites', icon: '្រ',
    lesson: 'Quand deux consonnes se suivent sans voyelle, la seconde passe sous la première : c\'est un ជើង (« pied »). ស + ្រ + ី donne ស្រី. La plupart ressemblent à une petite version de la lettre ; ្រ s\'écrit à gauche.' },
  { id: 'ch6', title: 'Voyelles indépendantes', icon: 'ឪ',
    lesson: 'Les ស្រៈពេញតួ (« voyelles complètes ») s\'écrivent seules, sans consonne. Elles sont rares, surtout dans des mots d\'origine indienne, mais certains sont très courants : ឪពុក (père), ឥឡូវ (maintenant), ឬ (ou).' },
  { id: 'ch7', title: 'Chiffres et ponctuation', icon: '៧',
    lesson: 'Les chiffres khmers s\'utilisent partout : prix, dates, plaques. Le point khmer est ។ et le signe ៗ redouble un mot (យឺតៗ = lentement). Les mots ne sont pas séparés par des espaces : un espace marque plutôt une pause.' }
];

const W = () => D.script.words.map(([km, fr, emo, tr]) => ({ km, fr, emo, tr }));
const first = km => km[0];
const L = s => D.script.consonants.find(c => c[0] === s);

function letterItems(series) {
  const cons = D.script.consonants.filter(c => c[1] === series).map(c => c[0]);
  const words = W().filter(w => cons.includes(first(w.km)));
  const out = [];
  // mot → première lettre
  shuffle(words).slice(0, 4).forEach(w => {
    const wrong = shuffle(cons.filter(c => c !== first(w.km))).slice(0, 2);
    out.push({ t: 'c', q: `${w.emo} ${w.fr} — par quelle lettre commence ce mot : ${w.km} ?`, opts: shuffle([first(w.km), ...wrong]), a: first(w.km), say: w.km });
  });
  // lettre → mot
  shuffle(words).slice(0, 3).forEach(w => {
    const others = shuffle(W().filter(x => first(x.km) !== first(w.km))).slice(0, 2);
    out.push({ t: 'c', q: `Quel mot commence par ${first(w.km)} ?`, opts: shuffle([w, ...others]).map(x => `${x.km} ${x.emo}`), a: `${w.km} ${w.emo}` });
  });
  // paires lettre ↔ mot
  const pw = shuffle(words.filter((w, i, a) => a.findIndex(x => first(x.km) === first(w.km)) === i)).slice(0, 4);
  out.push({ t: 'p', pairs: pw.map(w => [first(w.km), `${w.emo} ${w.fr}`]) });
  // écoute d'une lettre
  shuffle(cons).slice(0, 2).forEach(c => out.push({ t: 'l', say: c, q: 'Quelle consonne entends-tu ?', opts: shuffle([c, ...shuffle(cons.filter(x => x !== c)).slice(0, 2)]), a: c }));
  if (series === 'o') {
    const a = shuffle(D.script.consonants.filter(c => c[1] === 'a')).slice(0, 3), o = shuffle(D.script.consonants.filter(c => c[1] === 'o')).slice(0, 3);
    out.push({ t: 's', cats: ['Série a (« â »)', 'Série o (« ô »)'], items: shuffle([...a.map(c => [c[0], 0]), ...o.map(c => [c[0], 1])]) });
  }
  return shuffle(out).slice(0, 10);
}

function vowelItems() {
  const V = D.script.vowels, words = W(), out = [];
  shuffle(V).slice(0, 5).forEach(([v, w1, w2]) => {
    const others = shuffle(V.filter(x => x[0] !== v)).slice(0, 2).map(x => pick([x[1], x[2]]));
    out.push({ t: 'c', q: `Quel mot contient la voyelle ◌${v} ?`, opts: shuffle([pick([w1, w2]), ...others]), a: null, _v: v });
  });
  out.forEach(o => o.a = o.opts.find(w => V.find(x => x[0] === o._v).slice(1).includes(w)));
  const pw = shuffle(words).slice(0, 4);
  out.push({ t: 'p', pairs: pw.map(w => [w.km, `${w.emo} ${w.fr}`]) });
  shuffle(words).slice(0, 3).forEach(w => {
    const others = shuffle(words.filter(x => x.km !== w.km)).slice(0, 2);
    out.push({ t: 'l', say: w.km, q: 'Quel mot entends-tu ?', opts: shuffle([w.km, ...others.map(x => x.km)]), a: w.km });
  });
  out.push({ t: 'c', q: 'Avec une consonne de la série o, la voyelle ◌ា se lit plutôt…', opts: ['« éa »', '« a »', '« o »'], a: '« éa »' });
  return shuffle(out).slice(0, 10);
}

function markItems() {
  const M = D.script.marks, out = [];
  M.forEach(([m, desc, w1, w2]) => {
    const others = shuffle(D.script.words.map(w => w[0]).filter(w => !w.includes(m))).slice(0, 2);
    out.push({ t: 'c', q: `Quel mot porte le signe ◌${m} ?`, opts: shuffle([w1, ...others]), a: w1 });
    out.push({ t: 'c', q: `Que fait le signe ◌${m} ?`, opts: shuffle(M.map(x => x[1].split(' : ')[1])), a: desc.split(' : ')[1] });
  });
  out.push({ t: 'c', q: 'Dans ពស់ (serpent), le signe ◌់…', opts: ['raccourcit la voyelle', 'allonge la voyelle', 'change la série'], a: 'raccourcit la voyelle' });
  out.push({ t: 'p', pairs: [['មាន់', '🐔 poulet'], ['ពស់', '🐍 serpent'], ['ញ៉ាំ', '🍽️ manger'], ['វ៉ែនតា', '👓 lunettes']] });
  const LW = ['ផ្ទះ', 'សេះ', 'នំ', 'ដំរី'];
  shuffle(LW).slice(0, 2).forEach(w => out.push({ t: 'l', say: w, q: 'Quel mot entends-tu ?', opts: shuffle([w, ...shuffle(LW.filter(x => x !== w)).slice(0, 2)]), a: w }));
  return shuffle(out).slice(0, 10);
}

function clusterItems() {
  const C = D.script.clusters, words = W(), out = [];
  const coengs = [...new Set(C.map(c => c[1][1]))], vowels = D.script.vowels.map(v => v[0]).filter(v => v.length === 1);
  shuffle(C).slice(0, 6).forEach(([target, parts, fr]) => {
    const w = words.find(x => x.km === target);
    const extra = [pick(coengs.filter(c => !parts.includes(c))), pick(vowels.filter(v => !parts.includes(v)))];
    out.push({ t: 'sy', fr: `Écris « ${fr} »`, emoji: w?.emo || '', target, parts, extra });
  });
  shuffle(C).slice(0, 2).forEach(([target, parts, fr]) => {
    const wrong = shuffle(C.filter(c => c[0] !== target)).slice(0, 2).map(c => c[1][1]);
    out.push({ t: 'c', q: `Dans ${target} (${fr}), quelle consonne est souscrite ?`, opts: shuffle([parts[1], ...wrong].filter((x, i, a) => a.indexOf(x) === i)).map(x => '◌' + x), a: '◌' + parts[1], say: target });
  });
  out.push({ t: 'p', pairs: shuffle(C).slice(0, 4).map(c => [c[0], c[2]]) });
  out.push({ t: 'c', q: 'Où s\'écrit la souscrite ◌្រ ?', opts: ['à gauche de la consonne', 'au-dessus', 'à droite'], a: 'à gauche de la consonne' });
  return shuffle(out).slice(0, 10);
}

function indepItems() {
  const I = D.script.independent, out = [];
  out.push({ t: 'p', pairs: shuffle(I).slice(0, 5) });
  shuffle(I).slice(0, 4).forEach(([km, fr]) => out.push({ t: 'c', q: `Quel mot signifie « ${fr} » ?`, opts: shuffle([km, ...shuffle(I.filter(x => x[0] !== km)).slice(0, 2).map(x => x[0])]), a: km, say: km }));
  shuffle(I).slice(0, 3).forEach(([km]) => out.push({ t: 'l', say: km, q: 'Quel mot entends-tu ?', opts: shuffle([km, ...shuffle(I.filter(x => x[0] !== km)).slice(0, 2).map(x => x[0])]), a: km }));
  out.push({ t: 'c', q: 'Les voyelles indépendantes s\'appellent…', opts: ['ស្រៈពេញតួ', 'ជើង', 'ព្យញ្ជនៈ'], a: 'ស្រៈពេញតួ' });
  out.push({ t: 't', q: 'Écris « père » en khmer.', a: ['ឪពុក'] });
  return shuffle(out).slice(0, 10);
}

function digitItems() {
  const G = D.script.digits, toKm = n => String(n).replace(/\d/g, d => G[d]);
  const out = [{ t: 'p', pairs: shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).map(n => [G[n], String(n)]) }];
  for (let i = 0; i < 4; i++) { const n = 10 + Math.random() * 990 | 0; const opts = new Set([toKm(n)]); while (opts.size < 3) opts.add(toKm(10 + Math.random() * 990 | 0)); out.push({ t: 'num', q: `Comment s'écrit ${n} en chiffres khmers ?`, opts: shuffle([...opts]), a: toKm(n) }); }
  for (let i = 0; i < 2; i++) { const n = 100 + Math.random() * 900 | 0; out.push({ t: 'num', q: `Quel nombre est ${toKm(n)} ?`, opts: shuffle([String(n), String(n + 10), String(n - 1)]), a: String(n) }); }
  out.push({ t: 'num', q: 'Prix au marché : ៥០០០ រៀល. Combien de riels ?', opts: ['5 000', '500', '50 000'], a: '5 000' });
  out.push({ t: 'c', q: 'Quel signe marque la fin d\'une phrase ?', opts: ['។', 'ៗ', '៖'], a: '។' });
  out.push({ t: 'c', q: 'Dans យឺតៗ, le signe ៗ…', opts: ['redouble le mot', 'termine la phrase', 'marque une question'], a: 'redouble le mot' });
  return shuffle(out).slice(0, 10);
}

export function chapterItems(id) {
  const gen = { ch1: () => letterItems('a'), ch2: () => letterItems('o'), ch3: vowelItems, ch4: markItems, ch5: clusterItems, ch6: indepItems, ch7: digitItems }[id];
  return gen().map((it, i) => ({ ...it, key: `script.${id}.${i}` }));
}
