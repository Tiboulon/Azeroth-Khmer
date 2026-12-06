// Zone de départ facultative : apprendre à lire le khmer en partant de zéro.
// Chaque leçon présente d'abord les nouveaux éléments (cartes de découverte), puis les fait pratiquer.
// La translittération est toujours affichée dans cette zone, sauf sur les réponses qu'elle trahirait.
import { D } from './game.js';
import { shuffle, pick } from './core.js';

export const CHAPTERS = [
  { id: 'ch1', title: 'Consonnes de la série a', glyph: 'ក',
    intro: 'Le khmer compte 33 consonnes, réparties en deux séries. Les 15 consonnes de la série a portent un « â » qui sonne comme le « o » ouvert de « corps » : ក se dit « kâ », presque « ko ». Tu vas les découvrir 5 par 5, chacune avec un mot qui commence par elle.' },
  { id: 'ch2', title: 'Consonnes de la série o', glyph: 'គ',
    intro: 'Les 18 consonnes de la série o portent un « ô » fermé, comme le « o » de « côte » : គ se dit « kô ». Beaucoup ont une jumelle dans la série a : ក kâ et គ kô, ត tâ et ទ tô, ប bâ et ព pô. Retenir la série de chaque consonne est essentiel pour lire les voyelles.' },
  { id: 'ch3', title: 'Les voyelles', glyph: 'ា',
    intro: 'Une voyelle s\'écrit autour d\'une consonne : après (កា), au-dessus (កិ), en dessous (កុ) ou avant (កេ). Chaque voyelle a deux prononciations, selon la série de la consonne. Avec ក (série a), ◌ា se lit « a » : កា = ka. Avec គ (série o), elle se lit « ea » (proche de « ir » à l\'anglaise) : គា = kea.' },
  { id: 'ch4', title: 'Les signes', glyph: '់',
    intro: 'Trois petits signes changent la lecture. ◌់ raccourcit la voyelle. ◌៉ fait passer une consonne de la série o à la série a. ◌៊ fait l\'inverse.' },
  { id: 'ch5', title: 'Les consonnes souscrites', glyph: '្រ',
    intro: 'Quand deux consonnes se suivent sans voyelle entre elles, la seconde se glisse sous la première : c\'est un « pied » (ជើង). ស + ◌្រ + ◌ី donne ស្រី (srei, femme). La plupart des pieds ressemblent à une petite version de la lettre ; ◌្រ, lui, s\'écrit à gauche.' },
  { id: 'ch6', title: 'Les voyelles indépendantes', glyph: 'ឪ',
    intro: 'Quelques voyelles s\'écrivent seules, sans consonne. Elles sont rares, mais certaines apparaissent dans des mots de tous les jours : ឪពុក (ovpuk, père), ឥឡូវ (eilov, maintenant), ឬ (rue, ou bien).' },
  { id: 'ch7', title: 'Chiffres et ponctuation', glyph: '៧',
    intro: 'Les chiffres khmers sont partout : prix, dates, plaques. Le point khmer s\'écrit ។, et ៗ répète le mot précédent : យឺតៗ (yeut yeut, lentement). Les mots ne sont pas séparés par des espaces : un espace marque plutôt une pause.' }
];

// Leçons d'un chapitre : [{ id, title, set }]
export function lessonsOf(chId) {
  return D.script.lessons[chId].map(([id, set], i, all) => ({
    id, set,
    title: set ? `${all.length > 1 ? `Leçon ${i + 1} : ` : ''}${set.map(x => /^[ា-៓]/.test(x) ? '◌' + x : x).join(' ')}` : 'Leçon'
  }));
}

/* ---------- Outils ---------- */
const CONS = () => D.script.consonants;                       // [lettre, série, translit]
const trL = l => CONS().find(c => c[0] === l)?.[2] || '';
const serL = l => CONS().find(c => c[0] === l)?.[1];
const WORD = l => D.script.letterWord[l];                      // [mot, sens, emoji, translit]
const dot = v => /^[ា-៓]/.test(v) ? '◌' + v : v;
// Lettres déjà vues avant la leçon (pour les révisions et les distracteurs)
function learnedBefore(chId, lessonId) {
  const out = [];
  for (const ch of ['ch1', 'ch2']) for (const [id, set] of D.script.lessons[ch]) { if (id === lessonId) return out; out.push(...set); }
  return out;
}
const others = (pool, not, n) => shuffle(pool.filter(x => !not.includes(x))).slice(0, n);

/* ---------- Consonnes ---------- */
function consonantLesson(chId, lessonId, set, withCards = true) {
  const before = learnedBefore(chId, lessonId);
  const pool = [...new Set([...set, ...before])];
  const cards = !withCards ? [] : set.map(l => {
    const w = WORD(l);
    return { t: 'card', big: l, bigTr: trL(l), say: l,
      title: `Consonne de la série ${serL(l)} · se lit « ${trL(l)} »`,
      lines: w ? [{ km: w[0], tr: w[3], fr: w[1], emo: w[2] }] : [],
      note: D.script.rare.includes(l) ? 'Lettre rare : on la rencontre surtout dans des mots savants d\'origine indienne.' : (w ? `${w[0]} commence par ${l}.` : '') };
  });
  const ex = [];
  set.forEach(l => {
    const kinds = shuffle(['word', 'ear', 'read', 'emoji']).filter(k => (k === 'word' || k === 'emoji') ? !!WORD(l) : true).slice(0, 2);
    kinds.forEach(k => ex.push(build(k, l)));
  });
  function build(kind, l) {
    const base = (pool.length >= 3 ? pool : CONS().map(c => c[0])).filter(x => trL(x) !== trL(l));
    const dist = others(base, [l], 2);
    if (kind === 'word') {
      const ws = [l, ...others(pool.filter(x => WORD(x) && x !== l && !WORD(x)[0].startsWith(l)), [l], 2)].map(x => WORD(x)).filter(Boolean);
      return { t: 'c', big: l, bigTr: trL(l), qsay: l, q: 'Quel mot commence par cette lettre ?', opts: shuffle(ws.map(w => w[0])), a: WORD(l)[0],
        tr: Object.fromEntries(ws.map(w => [w[0], w[3]])), label: Object.fromEntries(ws.map(w => [w[0], `${w[2]} ${w[1]}`])), optSay: true };
    }
    if (kind === 'ear') {
      const opts = shuffle([l, ...dist]);
      return { t: 'l', say: l, q: 'Écoute. Quelle lettre entends-tu ?', opts, a: l, hideOptTr: true, tr: Object.fromEntries(opts.map(x => [x, trL(x)])) };
    }
    if (kind === 'read') {
      const opts = shuffle([l, ...dist]);
      return { t: 'c', big: l, q: 'Comment se prononce cette lettre ?', opts: opts.map(trL), a: trL(l), optSay: Object.fromEntries(opts.map(x => [trL(x), x])) };
    }
    const w = WORD(l), opts = shuffle([l, ...dist]);
    return { t: 'c', q: `${w[2]} ${w[1]} se dit ${w[0]} (${w[3]}). Par quelle lettre commence ce mot ?`, qsay: w[0], opts, a: l, tr: Object.fromEntries(opts.map(x => [x, trL(x)])) };
  }
  const pairLetters = shuffle(set).slice(0, 4);
  ex.push({ t: 'p', pairs: pairLetters.map(l => [l, trL(l)]), hideOptTr: true });
  if (chId === 'ch2' || before.length) {
    const a = shuffle(pool.filter(x => serL(x) === 'a')).slice(0, 3), o = shuffle(pool.filter(x => serL(x) === 'o')).slice(0, 3);
    if (a.length >= 2 && o.length >= 2) ex.push({ t: 's', cats: ['Série a (« â »)', 'Série o (« ô »)'], items: shuffle([...a.map(x => [x, 0]), ...o.map(x => [x, 1])]), tr: Object.fromEntries([...a, ...o].map(x => [x, trL(x)])) });
  }
  // révision de 2 lettres déjà vues
  shuffle(before).slice(0, 2).forEach(l => ex.push(build(pick(['ear', 'read']), l)));
  return [...cards, ...shuffle(ex)];
}

/* ---------- Voyelles ---------- */
function vowelLesson(set, withCards = true) {
  const V = D.script.vowelInfo;
  const all = Object.keys(V);
  const cards = !withCards ? [] : set.map(v => {
    const [ta, to, sa, so, w, fr, emo, wtr] = V[v];
    return { t: 'card', big: dot(v), bigTr: `${ta} · ${to}`, title: 'Voyelle : série a · série o',
      lines: [{ km: sa, tr: 'k' + ta, fr: 'avec ក (série a)' }, { km: so, tr: 'k' + to, fr: 'avec គ (série o)' }, { km: w, tr: wtr, fr, emo }],
      note: `Avec une consonne de la série a, ${dot(v)} se lit « ${ta} » ; avec une consonne de la série o, « ${to} ».` };
  });
  const ex = [];
  set.forEach(v => {
    const [ta, to, sa, so, w, fr, emo, wtr] = V[v];
    // distracteurs qui ne se lisent pareil dans aucune des deux séries (ex. ◌ិះ et ◌េះ : « ih » toutes deux en série o)
    const near = others(all.filter(x => V[x][0] !== ta && V[x][1] !== to), [v], 2);
    const kinds = shuffle(['ear', 'read', 'word', 'series']).slice(0, 2);
    kinds.forEach(k => {
      if (k === 'ear') { const syl = pick([sa, so]); const opts = shuffle([syl, ...near.map(x => syl === sa ? V[x][2] : V[x][3])]); ex.push({ t: 'l', say: syl, q: 'Écoute. Quelle syllabe entends-tu ?', opts, a: syl, hideOptTr: true, tr: Object.fromEntries(opts.map(o => [o, sylTr(o)])) }); }
      if (k === 'read') { const syl = pick([sa, so]); const good = sylTr(syl); const opts = [...new Set([good, ...near.map(x => syl === sa ? 'k' + V[x][0] : 'k' + V[x][1]), syl === sa ? 'k' + to : 'k' + ta])].slice(0, 3); ex.push({ t: 'c', big: syl, q: 'Comment se lit cette syllabe ?', opts: shuffle(opts), a: good }); }
      if (k === 'word') { const ws = [[w, fr, emo, wtr], ...shuffle(all.filter(x => x !== v && !V[x][4].includes(v))).slice(0, 2).map(x => V[x].slice(4))]; const uniq = ws.filter((x, i) => ws.findIndex(y => y[0] === x[0]) === i); ex.push({ t: 'c', q: `Quel mot contient la voyelle ${dot(v)} ?`, opts: shuffle(uniq.map(x => x[0])), a: w, tr: Object.fromEntries(uniq.map(x => [x[0], x[3]])), label: Object.fromEntries(uniq.map(x => [x[0], `${x[2]} ${x[1]}`])), optSay: true }); }
      if (k === 'series') { if (ta !== to) ex.push({ t: 'c', big: dot(v), q: `Après une consonne de la série o (comme គ), cette voyelle se lit…`, opts: shuffle([`« ${to} »`, `« ${ta} »`, `« ${V[near[0]][1]} »`].filter((x, i, a) => a.indexOf(x) === i)), a: `« ${to} »` }); else ex.push({ t: 'c', big: dot(v), q: 'Cette voyelle se lit…', opts: shuffle([`« ${ta} »`, `« ${V[near[0]][0]} »`, `« ${V[near[1]][0]} »`].filter((x, i, a) => a.indexOf(x) === i)), a: `« ${ta} »` }); }
    });
  });
  const ps = shuffle(set).slice(0, 4).map(v => [V[v][2], 'k' + V[v][0]]);
  ex.push({ t: 'p', pairs: ps, hideOptTr: true });
  return [...cards, ...shuffle(ex)];
}
function sylTr(s) {
  const V = D.script.vowelInfo;
  for (const [v, x] of Object.entries(V)) { if (x[2] === s) return 'k' + x[0]; if (x[3] === s) return 'k' + x[1]; }
  return '';
}

/* ---------- Signes ---------- */
function markLesson(withCards = true) {
  const M = D.script.marks;
  const cards = !withCards ? [] : M.map(([m, name, role, w1, f1, e1, t1, w2, f2, e2, t2]) => ({ t: 'card', big: dot(m), bigTr: name, title: role,
    lines: [{ km: w1, tr: t1, fr: f1, emo: e1 }, { km: w2, tr: t2, fr: f2, emo: e2 }], note: '' }));
  const words = M.flatMap(x => [[x[3], x[4], x[5], x[6], x[0]], [x[7], x[8], x[9], x[10], x[0]], ...(D.script.markWords?.[x[0]] || []).map(w => [...w, x[0]])]);
  const ex = [];
  M.forEach(([m, name, role]) => {
    const good = pick(words.filter(w => w[4] === m)), bad = others(words.filter(w => w[4] !== m), [], 2);
    const opts = [good, ...bad];
    ex.push({ t: 'c', q: `Quel mot porte le signe ${dot(m)} ?`, opts: shuffle(opts.map(w => w[0])), a: good[0], tr: Object.fromEntries(opts.map(w => [w[0], w[3]])), label: Object.fromEntries(opts.map(w => [w[0], `${w[2]} ${w[1]}`])), optSay: true });
    ex.push({ t: 'c', big: dot(m), q: 'À quoi sert ce signe ?', opts: shuffle(M.map(x => x[2])), a: role });
  });
  shuffle(words).slice(0, 3).forEach(w => { const opts = shuffle([w, ...others(words, [w], 2)]); ex.push({ t: 'l', say: w[0], q: 'Écoute. Quel mot entends-tu ?', opts: opts.map(x => x[0]), a: w[0], hideOptTr: true, tr: Object.fromEntries(opts.map(x => [x[0], x[3]])) }); });
  ex.push({ t: 'p', pairs: shuffle(words).slice(0, 4).map(w => [w[0], `${w[2]} ${w[1]}`]), tr: Object.fromEntries(words.map(w => [w[0], w[3]])) });
  return [...cards, ...shuffle(ex)];
}

/* ---------- Souscrites ---------- */
function clusterLesson(set, withCards = true) {
  const C = D.script.clusters, S = D.script.subs;
  const mine = C.filter(c => set.includes(c[1][1]));
  const cards = !withCards ? [] : set.map(sb => {
    const ex = C.filter(c => c[1][1] === sb).slice(0, 2);
    return { t: 'card', big: dot(sb), bigTr: `${S[sb][0]} souscrit`, title: `Pied de ${sb.slice(1)} · s'écrit ${S[sb][1]}`,
      lines: ex.map(c => ({ km: c[0], tr: c[4], fr: `${c[1].map(dot).join(' + ')} · ${c[2]}`, emo: c[3] })), note: '' };
  });
  const labelOf = p => { if (S[p]) return S[p][0]; const v = D.script.vowelInfo[p]; if (v) return v[0] === v[1] ? v[0] : `${v[0]}/${v[1]}`; return trL(p); };
  const ex = [];
  shuffle(mine).slice(0, 5).forEach(([target, parts, fr, emo, tr]) => {
    const extra = [pick(Object.keys(S).filter(s => !parts.includes(s))), pick(Object.keys(D.script.vowelInfo).filter(v => v.length === 1 && !parts.includes(v)))];
    ex.push({ t: 'sy', fr: `Écris « ${fr} » : ${tr}`, emoji: emo, say: target, target, parts, extra, labels: Object.fromEntries([...parts, ...extra].map(p => [p, labelOf(p)])) });
  });
  shuffle(mine).slice(0, 2).forEach(([target, parts, fr, emo, tr]) => {
    const opts = shuffle([parts[1], ...others(Object.keys(S), [parts[1]], 2)]).map(dot);
    ex.push({ t: 'c', big: target, bigTr: tr, qsay: target, q: `${emo} ${fr} : quelle consonne est souscrite ?`, opts, a: dot(parts[1]), tr: Object.fromEntries(opts.map(o => [o, S[o.slice(1)]?.[0] || ''])) });
  });
  shuffle(mine).slice(0, 2).forEach(c => { const opts = shuffle([c, ...others(C, [c], 2)]); ex.push({ t: 'l', say: c[0], q: 'Écoute. Quel mot entends-tu ?', opts: opts.map(x => x[0]), a: c[0], hideOptTr: true, tr: Object.fromEntries(opts.map(x => [x[0], x[4]])) }); });
  ex.push({ t: 'p', pairs: shuffle(mine).slice(0, 4).map(c => [c[0], `${c[3]} ${c[2]}`]), tr: Object.fromEntries(mine.map(c => [c[0], c[4]])) });
  return [...cards, ...shuffle(ex)];
}

/* ---------- Voyelles indépendantes ---------- */
function indepLesson(withCards = true) {
  const I = D.script.independent;   // mot, sens, emoji, translit, voyelle
  const cards = !withCards ? [] : I.map(([w, fr, emo, tr, v]) => ({ t: 'card', big: v, bigTr: '', title: 'Voyelle indépendante', lines: [{ km: w, tr, fr, emo }], note: `${w} commence par la voyelle indépendante ${v}.` }));
  const trm = Object.fromEntries(I.map(x => [x[0], x[3]]));
  const ex = [];
  shuffle(I).slice(0, 4).forEach(x => { const opts = shuffle([x, ...others(I, [x], 2)]); ex.push({ t: 'c', q: `Quel mot signifie « ${x[1]} » ${x[2]} ?`, opts: opts.map(o => o[0]), a: x[0], tr: trm, optSay: true }); });
  shuffle(I).slice(0, 3).forEach(x => { const opts = shuffle([x, ...others(I, [x], 2)]); ex.push({ t: 'l', say: x[0], q: 'Écoute. Quel mot entends-tu ?', opts: opts.map(o => o[0]), a: x[0], hideOptTr: true, tr: trm }); });
  ex.push({ t: 'p', pairs: shuffle(I).slice(0, 5).map(x => [x[0], `${x[2]} ${x[1]}`]), tr: trm });
  ex.push({ t: 't', q: 'Écris « père » en khmer : ovpuk', a: ['ឪពុក'] });
  return [...cards, ...shuffle(ex)];
}

/* ---------- Chiffres ---------- */
function digitLesson(withCards = true) {
  const N = D.script.numbers;   // chiffre, mot, translit
  const toKm = n => String(n).replace(/\d/g, d => N[d][0]);
  const cards = !withCards ? [] : [N.slice(0, 5), N.slice(5)].map(g => ({ t: 'card', big: g.map(x => x[0]).join(' '), bigTr: '', title: 'Les chiffres khmers',
    lines: g.map(x => ({ km: x[1], tr: x[2], fr: `${N.indexOf(x)}`, emo: x[0] })), note: '6, 7, 8 et 9 se construisent sur 5 : ប្រាំមួយ (pram muoy) = 5 + 1.' }));
  const trm = Object.fromEntries(N.map(x => [x[1], x[2]]));
  const ex = [{ t: 'p', pairs: shuffle(N).slice(0, 5).map(x => [x[0], `${N.indexOf(x)}`]), hideOptTr: true }];
  shuffle(N).slice(0, 3).forEach(x => { const opts = shuffle([x, ...others(N, [x], 2)]); ex.push({ t: 'l', say: x[1], q: 'Écoute. Quel chiffre entends-tu ?', opts: opts.map(o => o[0]), a: x[0], hideOptTr: true }); });
  shuffle(N).slice(0, 2).forEach(x => { const opts = shuffle([x, ...others(N, [x], 2)]); ex.push({ t: 'c', big: x[0], q: 'Comment se dit ce chiffre ?', opts: opts.map(o => o[1]), a: x[1], tr: trm, optSay: true }); });
  for (let i = 0; i < 2; i++) { const n = 10 + Math.random() * 990 | 0; const opts = new Set([toKm(n)]); while (opts.size < 3) opts.add(toKm(10 + Math.random() * 990 | 0)); ex.push({ t: 'num', q: `Comment s'écrit ${n} en chiffres khmers ?`, opts: shuffle([...opts]), a: toKm(n), hideOptTr: true }); }
  ex.push({ t: 'num', q: 'Au marché, une étiquette indique ៥០០០ រៀល. Combien de riels ?', opts: ['5 000', '500', '50 000'], a: '5 000' });
  ex.push({ t: 'c', q: 'Quel signe marque la fin d\'une phrase ?', opts: ['។', 'ៗ', '៖'], a: '។', hideOptTr: true });
  return [...cards, ...shuffle(ex)];
}

/* ---------- API ---------- */
function build(chId, lessonId, set, withCards) {
  if (chId === 'ch1' || chId === 'ch2') return consonantLesson(chId, lessonId, set, withCards);
  if (chId === 'ch3') return vowelLesson(set, withCards);
  if (chId === 'ch4') return markLesson(withCards);
  if (chId === 'ch5') return clusterLesson(set, withCards);
  if (chId === 'ch6') return indepLesson(withCards);
  return digitLesson(withCards);
}
export function lessonItems(chId, lessonId) {
  const L = lessonsOf(chId).find(l => l.id === lessonId);
  return build(chId, lessonId, L.set, true).map((it, i) => ({ ...it, key: `script.${lessonId}.${i}` }));
}
// Épreuve du chapitre : sans cartes de découverte, pour valider d'un coup un chapitre déjà connu
export function chapterTest(chId) {
  const items = lessonsOf(chId).flatMap(L => build(chId, L.id, L.set, false));
  // une seule question par son ou par mot : deux questions sur la même lettre font doublon
  const seen = new Set();
  const uniq = shuffle(items.filter(i => i.t !== 'p' && i.t !== 's')).filter(it => {
    const k = String(it.say || it.a || it.big || it.q); if (seen.has(k)) return false; seen.add(k); return true;
  });
  return uniq.slice(0, 12).map((it, i) => ({ ...it, key: `script.${chId}.test.${i}` }));
}
