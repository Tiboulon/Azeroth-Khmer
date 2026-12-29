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
// Éléments déjà vus avant la leçon, dans les chapitres donnés (pour les révisions et les distracteurs)
function learnedBefore(chs, lessonId) {
  const out = [];
  for (const ch of chs) for (const [id, set] of D.script.lessons[ch]) { if (id === lessonId) return out; out.push(...(set || [])); }
  return out;
}
const others = (pool, not, n) => shuffle(pool.filter(x => !not.includes(x))).slice(0, n);
const RWORD = l => WORD(l) || D.script.rareWord?.[l];               // mot exemple, même pour les lettres rares
// Règle de la zone : toute lettre proposée dans une question a été entendue et mise en situation au début de la leçon.
// Les cartes de groupe montrent tout le groupe d'un coup : chaque tuile se touche pour l'entendre.
const consTile = l => { const w = RWORD(l); return { k: l, tr: trL(l), say: l, cls: serL(l), sub: w ? `${w[2]} ${w[0]}` : '', subSay: w?.[0] || '', subTr: w?.[3] || '', subFr: w?.[1] || '' }; };
const vowTile = v => { const x = D.script.vowelInfo[v]; return { k: dot(v), tr: x[0] === x[1] ? x[0] : `${x[0]} · ${x[1]}`, say: x[2], chips: [x[2], x[3]], sub: x[4] ? `${x[6]} ${x[4]}` : '', subSay: x[4] || '', subTr: x[7] || '', subFr: x[5] || '' }; };
const groupCard = (tiles, title, note) => ({ t: 'card', group: tiles, title, note });

/* ---------- Consonnes ---------- */
function consonantLesson(chId, lessonId, set, withCards = true) {
  const before = learnedBefore(['ch1', 'ch2'], lessonId);
  const mine = new Set(D.script.lessons[chId].flatMap(x => x[1]));
  // lettres déjà vues qui reviennent dans la leçon : 2 en révision ; en série o, quelques lettres de la série a pour le tri.
  // Pendant l'épreuve du chapitre, on reste dans les lettres du chapitre.
  const prev = withCards ? before : before.filter(x => mine.has(x));
  let extra = shuffle(prev).slice(0, 2);
  if (chId === 'ch2' && withCards) extra = [...new Set([...shuffle(prev.filter(x => serL(x) === 'a')).slice(0, 3), ...shuffle(prev.filter(x => serL(x) === 'o')).slice(0, 1)])];
  const shown = [...set, ...extra];
  const cards = !withCards ? [] : [
    groupCard(set.map(consTile), `Les ${set.length} lettres de cette leçon`, 'Touche chaque lettre pour l\'entendre, puis découvre-les une par une.'),
    ...set.map(l => {
      const w = WORD(l), rw = !w && RWORD(l);
      return [{ t: 'card', big: l, bigTr: trL(l), say: l,
        title: `Consonne de la série ${serL(l)} · se lit « ${trL(l)} »`,
        lines: w ? [{ km: w[0], tr: w[3], fr: w[1], emo: w[2] }] : rw ? [{ km: rw[0], tr: rw[3], fr: rw[1], emo: rw[2] }] : [],
        note: D.script.rare.includes(l) ? `Lettre rare : on la rencontre surtout dans des mots savants d'origine indienne${rw ? (rw[0].startsWith(l) ? `, comme ${rw[0]}` : `. Elle se cache par exemple dans ${rw[0]}`) : ''}.` : (w ? `${w[0]} commence par ${l}.` : '') },
        // juste après sa carte : on repasse la lettre au doigt (facultatif, jamais noté)
        { t: 'wr', mode: 'trace', target: l, label: trL(l) }];
    }).flat(),
    ...(extra.length ? [groupCard(extra.map(consTile), 'Rappel : lettres déjà vues', 'Elles reviennent dans les exercices de cette leçon. Touche-les pour les réentendre.')] : [])
  ];
  const ex = [];
  set.forEach(l => {
    const kinds = shuffle(['word', 'ear', 'read', 'emoji']).filter(k => (k === 'word' || k === 'emoji') ? !!WORD(l) : true).slice(0, 2);
    kinds.forEach(k => ex.push(build(k, l)));
  });
  function build(kind, l) {
    // les distracteurs viennent du groupe de la lettre (ou de toutes les lettres présentées), jamais d'ailleurs
    const src = set.includes(l) ? set : shown;
    let base = src.filter(x => x !== l && trL(x) !== trL(l));
    if (base.length < 2) base = shown.filter(x => x !== l && trL(x) !== trL(l));
    const dist = others(base, [l], 2);
    if (kind === 'word') {
      const ws = [l, ...others(shown.filter(x => WORD(x) && x !== l && !WORD(x)[0].startsWith(l) && (src.includes(x) || src === shown)), [l], 2)].map(x => WORD(x)).filter(Boolean);
      return { t: 'c', big: l, bigTr: trL(l), qsay: l, q: 'Quel mot commence par cette lettre ?', opts: shuffle(ws.map(w => w[0])), a: WORD(l)[0],
        tr: Object.fromEntries(ws.map(w => [w[0], w[3]])), label: Object.fromEntries(ws.map(w => [w[0], `${w[2]} ${w[1]}`])), optSay: true };
    }
    if (kind === 'ear') {
      const opts = shuffle([l, ...dist]);
      return { t: 'l', say: l, q: 'Écoute. Quelle lettre entends-tu ?', opts, gl: 1, a: l, hideOptTr: true, tr: Object.fromEntries(opts.map(x => [x, trL(x)])) };
    }
    if (kind === 'read') {
      const opts = shuffle([l, ...dist]);
      return { t: 'c', big: l, q: 'Comment se prononce cette lettre ?', opts: opts.map(trL), a: trL(l), optSay: Object.fromEntries(opts.map(x => [trL(x), x])) };
    }
    // « Par quelle lettre commence ce mot ? » : on écoute chaque lettre proposée, sans translittération qui trahirait la réponse
    const w = WORD(l), opts = shuffle([l, ...dist]);
    return { t: 'c', q: `${w[2]} ${w[1]} se dit ${w[0]} (${w[3]}). Par quelle lettre commence ce mot\u00a0? Écoute chaque lettre.`, qsay: w[0], opts, gl: 1, a: l, hideOptTr: true, optSay: Object.fromEntries(opts.map(x => [x, x])) };
  }
  const pairLetters = shuffle(set).slice(0, 4);
  ex.push({ t: 'p', pairs: pairLetters.map(l => [l, trL(l)]), hideOptTr: true });
  if (chId === 'ch2') {
    const a = shown.filter(x => serL(x) === 'a').slice(0, 3), o = shuffle(shown.filter(x => serL(x) === 'o')).slice(0, 3);
    if (a.length >= 2 && o.length >= 2) ex.push({ t: 's', cats: ['Série a (« â »)', 'Série o (« ô »)'], items: shuffle([...a.map(x => [x, 0]), ...o.map(x => [x, 1])]), tr: Object.fromEntries([...a, ...o].map(x => [x, trL(x)])) });
  }
  // révision de 2 lettres déjà vues (présentées dans la carte de rappel)
  shuffle(extra).slice(0, 2).forEach(l => ex.push(build(pick(['ear', 'read']), l)));
  return [...cards, ...shuffle(ex)];
}

/* ---------- Voyelles ---------- */
// Une syllabe de démonstration se lit « attaque de sa consonne + voyelle » : កា → ka, ចេះ → chéh.
// La plupart des voyelles se montrent avec ក (série a) et គ (série o) ; ◌េះ, qui ne s'écrit pas avec elles, avec ច et ជ.
const onsetOf = s => trL(s[0]).replace(/[âô]$/, '');
export function sylRead(s) {
  for (const x of Object.values(D.script.vowelInfo)) { if (x[2] === s) return onsetOf(s) + x[0]; if (x[3] === s) return onsetOf(s) + x[1]; }
  return '';
}
const SIMPLE = /^[\u1780-\u17a2][\u17b6-\u17c8]+$/;
// Syllabes simples déjà présentées (syllabes de démonstration et mots d'une syllabe), avec leur lecture
function sylPool(vs) {
  const V = D.script.vowelInfo, out = new Map();
  vs.forEach(x => { const X = V[x]; out.set(X[2], sylRead(X[2])); out.set(X[3], sylRead(X[3])); if (X[4] && SIMPLE.test(X[4]) && !out.has(X[4])) out.set(X[4], X[7]); });
  return out;
}
// Deux syllabes à confondre avec `syl` : même consonne d'attaque (sinon la réponse se devine), lectures toutes différentes
function earChoices(syl, ser, near, vs) {
  const V = D.script.vowelInfo, on = onsetOf(syl), reads = new Set([sylRead(syl)]), got = [];
  const add = (x, r) => { if (got.length < 2 && x !== syl && onsetOf(x) === on && !reads.has(r)) { got.push([x, r]); reads.add(r); } };
  near.forEach(v => add(V[v][ser], sylRead(V[v][ser])));
  shuffle([...sylPool(vs)]).forEach(([x, r]) => add(x, r));
  return got.length === 2 ? got : null;
}
function vowelLesson(lessonId, set, withCards = true) {
  const V = D.script.vowelInfo;
  const extra = shuffle(learnedBefore(['ch3'], lessonId)).slice(0, 2);
  const all = [...set, ...extra];                     // seules les voyelles présentées servent de distracteurs
  const alt = set.filter(v => V[v][2][0] !== 'ក');
  const cards = !withCards ? [] : [groupCard(set.map(vowTile), `Les ${set.length} voyelles de cette leçon`, `Touche chaque voyelle pour l'entendre avec ក (série a) et avec គ (série o)${alt.length ? ` ; ${alt.map(dot).join(', ')} avec ${V[alt[0]][2][0]} et ${V[alt[0]][3][0]}` : ''}.`), ...set.map(v => {
    const [ta, to, sa, so, w, fr, emo, wtr, w2] = V[v];
    // un mot d'exemple par série quand la voyelle se lit différemment (w2 = [mot, sens, emoji, translit, série])
    const wl = w && w !== sa && w !== so ? { km: w, tr: wtr, fr: w2 ? `${fr} · série ${w2[4] === 'a' ? 'o' : 'a'}` : fr, emo } : null;
    const wl2 = w2 && ta !== to ? { km: w2[0], tr: w2[3], fr: `${w2[1]} · série ${w2[4]}`, emo: w2[2] } : null;
    const words = [wl, wl2].filter(Boolean).sort((x, y) => (x.fr.endsWith('série o') ? 1 : 0) - (y.fr.endsWith('série o') ? 1 : 0));
    return { t: 'card', big: dot(v), bigTr: `${ta} · ${to}`, say: sa, title: 'Voyelle : série a · série o',
      lines: [{ km: sa, tr: sylRead(sa), fr: `avec ${sa[0]} (série a)` }, { km: so, tr: sylRead(so), fr: `avec ${so[0]} (série o)` }, ...words],
      note: (ta === to ? `${dot(v)} se lit « ${ta} » dans les deux séries.` : `Avec une consonne de la série a, ${dot(v)} se lit « ${ta} » ; avec une consonne de la série o, « ${to} ».`)
        + (w && (w === sa || w === so) ? ` ${w} veut d'ailleurs dire « ${fr} » ${emo}.` : '')
        + (sa[0] !== 'ក' ? ` Elle ne s'écrit pas avec ក ni គ : on la montre avec ${sa[0]} et ${so[0]}.` : '') };
  }), ...(extra.length ? [groupCard(extra.map(vowTile), 'Rappel : voyelles déjà vues', 'Elles reviennent dans les exercices de cette leçon. Touche-les pour les réentendre.')] : [])];
  const ex = [];
  const earItem = (syl, ch) => { const opts = shuffle([syl, ...ch.map(c => c[0])]); return { t: 'l', say: syl, q: 'Écoute. Quelle syllabe entends-tu ?', opts, gl: 1, a: syl, hideOptTr: true, tr: Object.fromEntries([[syl, sylRead(syl)], ...ch]) }; };
  set.forEach(v => {
    const [ta, to, sa, so, w, fr, emo, wtr] = V[v];
    // distracteurs qui ne se lisent pareil dans aucune des deux séries (ex. ◌ិះ et ◌េះ : « ih » toutes deux en série o)
    let cand = set.filter(x => x !== v && V[x][0] !== ta && V[x][1] !== to);
    if (cand.length < 2) cand = all.filter(x => x !== v && V[x][0] !== ta && V[x][1] !== to);
    if (cand.length < 2) cand = Object.keys(V).filter(x => x !== v && V[x][0] !== ta && V[x][1] !== to);
    const near = others(cand, [v], 2);
    const ser = Math.random() < 0.5 ? 2 : 3, syl = V[v][ser], ear = earChoices(syl, ser, near, all);
    const kinds = shuffle(['ear', 'read', 'word', 'series'].filter(k => (k !== 'word' || w) && (k !== 'ear' || ear))).slice(0, 2);
    kinds.forEach(k => {
      if (k === 'ear') ex.push(earItem(syl, ear));
      if (k === 'read') { const on = onsetOf(syl), good = sylRead(syl); const opts = [...new Set([good, ...near.map(x => on + (ser === 2 ? V[x][0] : V[x][1])), on + (ser === 2 ? to : ta)])].slice(0, 3); ex.push({ t: 'c', big: syl, q: 'Comment se lit cette syllabe ?', opts: shuffle(opts), a: good }); }
      if (k === 'word') { const ws = [[w, fr, emo, wtr], ...shuffle(all.filter(x => x !== v && V[x][4] && !V[x][4].includes(v))).slice(0, 2).map(x => V[x].slice(4))]; const uniq = ws.filter((x, i) => ws.findIndex(y => y[0] === x[0]) === i); ex.push({ t: 'c', q: `Quel mot contient la voyelle ${dot(v)} ?`, opts: shuffle(uniq.map(x => x[0])), a: w, tr: Object.fromEntries(uniq.map(x => [x[0], x[3]])), label: Object.fromEntries(uniq.map(x => [x[0], `${x[2]} ${x[1]}`])), optSay: true }); }
      if (k === 'series') { if (ta !== to) ex.push({ t: 'c', big: dot(v), q: `Après une consonne de la série o (comme ${so[0]}), cette voyelle se lit…`, opts: shuffle([`« ${to} »`, `« ${ta} »`, `« ${V[near[0]][1]} »`].filter((x, i, a) => a.indexOf(x) === i)), a: `« ${to} »` }); else ex.push({ t: 'c', big: dot(v), q: 'Cette voyelle se lit…', opts: shuffle([`« ${ta} »`, `« ${V[near[0]][0]} »`, `« ${V[near[1]][0]} »`].filter((x, i, a) => a.indexOf(x) === i)), a: `« ${ta} »` }); }
    });
  });
  const ps = shuffle(set).slice(0, 4).map(v => [V[v][2], sylRead(V[v][2])]);
  ex.push({ t: 'p', pairs: ps, hideOptTr: true });
  // révision des voyelles du rappel
  extra.forEach(v => { const x = V[v], ser = Math.random() < 0.5 ? 2 : 3, near = others(set.filter(y => V[y][0] !== x[0] && V[y][1] !== x[1]), [v], 2), ch = earChoices(x[ser], ser, near, all); if (ch) ex.push(earItem(x[ser], ch)); });
  return [...cards, ...shuffle(ex)];
}

/* ---------- Signes ---------- */
function markLesson(withCards = true) {
  const M = D.script.marks;
  const cards = !withCards ? [] : M.map(([m, name, role, w1, f1, e1, t1, w2, f2, e2, t2]) => ({ t: 'card', big: dot(m), bigTr: name, title: role,
    lines: [{ km: w1, tr: t1, fr: f1, emo: e1 }, { km: w2, tr: t2, fr: f2, emo: e2 }, ...(D.script.markWords?.[m] || []).map(w => ({ km: w[0], tr: w[3], fr: w[1], emo: w[2] }))], note: '' }));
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
function clusterLesson(lessonId, set, withCards = true) {
  const C = D.script.clusters, S = D.script.subs;
  const mine = C.filter(c => set.includes(c[1][1]));
  const seenSubs = [...set, ...learnedBefore(['ch5'], lessonId)].filter(x => S[x]);
  const cards = !withCards ? [] : [groupCard(set.map(sb => { const c = C.find(x => x[1][1] === sb); return { k: dot(sb), tr: S[sb][0], say: c?.[0] || '', sub: c ? `${c[3]} ${c[0]}` : '', subSay: c?.[0] || '', subFr: c?.[2] || '' }; }),
    `Les ${set.length} pieds de cette leçon`, 'Touche chaque pied pour entendre un mot qui l\'utilise.'), ...set.map(sb => {
    const ex = C.filter(c => c[1][1] === sb).slice(0, 2);
    return { t: 'card', big: dot(sb), bigTr: `${S[sb][0]} souscrit`, title: `Pied de ${sb.slice(1)} · s'écrit ${S[sb][1]}`,
      lines: ex.map(c => ({ km: c[0], tr: c[4], fr: `${c[1].map(dot).join(' + ')} · ${c[2]}`, emo: c[3] })), note: '' };
  })];
  const labelOf = p => { if (S[p]) return S[p][0]; const v = D.script.vowelInfo[p]; if (v) return v[0] === v[1] ? v[0] : `${v[0]}/${v[1]}`; return trL(p); };
  const ex = [];
  shuffle(mine).slice(0, 5).forEach(([target, parts, fr, emo, tr]) => {
    const extra = [pick(seenSubs.filter(s => !parts.includes(s))), pick(Object.keys(D.script.vowelInfo).filter(v => v.length === 1 && !parts.includes(v)))].filter(Boolean);
    ex.push({ t: 'sy', fr: `Écris « ${fr} » : ${tr}`, emoji: emo, say: target, target, parts, extra, labels: Object.fromEntries([...parts, ...extra].map(p => [p, labelOf(p)])) });
  });
  shuffle(mine).slice(0, 2).forEach(([target, parts, fr, emo, tr]) => {
    const opts = shuffle([parts[1], ...others(set.length > 2 ? set : seenSubs, [parts[1]], 2)]).map(dot);
    ex.push({ t: 'c', big: target, bigTr: tr, qsay: target, q: `${emo} ${fr} : quelle consonne est souscrite ?`, opts, gl: 1, a: dot(parts[1]), tr: Object.fromEntries(opts.map(o => [o, S[o.slice(1)]?.[0] || ''])) });
  });
  const heard = C.filter(c => seenSubs.includes(c[1][1]));
  shuffle(mine).slice(0, 2).forEach(c => { const opts = shuffle([c, ...others(heard, [c], 2)]); ex.push({ t: 'l', say: c[0], q: 'Écoute. Quel mot entends-tu ?', opts: opts.map(x => x[0]), a: c[0], hideOptTr: true, tr: Object.fromEntries(opts.map(x => [x[0], x[4]])) }); });
  ex.push({ t: 'p', pairs: shuffle(mine).slice(0, 4).map(c => [c[0], `${c[3]} ${c[2]}`]), tr: Object.fromEntries(mine.map(c => [c[0], c[4]])) });
  return [...cards, ...shuffle(ex)];
}

/* ---------- Voyelles indépendantes ---------- */
// Certaines (ឲ) ne se lisent pas seules : on fait entendre leur mot
export const solo = (v, w) => D.script.noSolo?.includes(v) ? w : v;
function indepLesson(withCards = true) {
  const I = D.script.independent;   // mot, sens, emoji, translit, voyelle
  const cards = !withCards ? [] : [groupCard(I.map(([w, fr, emo, tr, v, vt]) => ({ k: v, tr: vt || '', say: solo(v, w), sub: `${emo} ${w}`, subSay: w, subTr: tr, subFr: fr })), `Les ${I.length} voyelles indépendantes`, 'Touche chaque voyelle pour l\'entendre, puis le mot qui l\'utilise.'),
    ...I.map(([w, fr, emo, tr, v, vt]) => ({ t: 'card', big: v, bigTr: vt || '', say: solo(v, w), title: 'Voyelle indépendante', lines: [{ km: w, tr, fr, emo }], note: `${w} commence par la voyelle indépendante ${v}.${D.script.noSolo?.includes(v) ? ' Elle ne se lit pas seule : on l\'entend dans son mot.' : ''}` }))];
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
  ex.push({ t: 'c', q: 'Quel signe marque la fin d\'une phrase ?', opts: ['។', 'ៗ', '៖'], gl: 1, a: '។', hideOptTr: true });
  return [...cards, ...shuffle(ex)];
}

/* ---------- API ---------- */
function build(chId, lessonId, set, withCards) {
  if (chId === 'ch1' || chId === 'ch2') return consonantLesson(chId, lessonId, set, withCards);
  if (chId === 'ch3') return vowelLesson(lessonId, set, withCards);
  if (chId === 'ch4') return markLesson(withCards);
  if (chId === 'ch5') return clusterLesson(lessonId, set, withCards);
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
  const out = uniq.slice(0, 12);
  // consonnes : 2 lettres à écrire de mémoire, glissées dans l'épreuve (facultatives, jamais notées)
  if (chId === 'ch1' || chId === 'ch2') shuffle(lessonsOf(chId).flatMap(L => L.set)).slice(0, 2).forEach((l, k) => out.splice(4 + k * 5, 0, { t: 'wr', mode: 'memory', target: l, label: trL(l) }));
  return out.map((it, i) => ({ ...it, key: `script.${chId}.test.${i}` }));
}
// Avant l'épreuve d'un chapitre : tout ce qu'elle va demander, à entendre d'abord (cartes de groupe)
export function chapterRecap(chId) {
  const Ls = lessonsOf(chId), S = D.script;
  const out = [];
  if (chId === 'ch1' || chId === 'ch2') Ls.forEach(L => out.push(groupCard(L.set.map(consTile), `Avant l'épreuve · ${L.title}`, 'Touche chaque lettre pour l\'entendre.')));
  if (chId === 'ch3') Ls.forEach(L => out.push(groupCard(L.set.map(vowTile), `Avant l'épreuve · ${L.title}`, 'Touche chaque voyelle pour l\'entendre.')));
  if (chId === 'ch5') Ls.forEach(L => out.push(groupCard(L.set.map(sb => { const c = S.clusters.find(x => x[1][1] === sb); return { k: dot(sb), tr: S.subs[sb][0], say: c?.[0] || sb, sub: c ? `${c[3]} ${c[0]}` : '', subSay: c?.[0] || '', subFr: c?.[2] || '' }; }), `Avant l'épreuve · ${L.title}`, 'Touche chaque pied pour entendre un mot qui l\'utilise.')));
  return out.map((it, i) => ({ ...it, key: `script.${chId}.recap.${i}` }));
}
// Panneau de l'alphabet : où chaque lettre se découvre, et ce qu'on en montre
export const CONS_ROWS = [['ក', 'ខ', 'គ', 'ឃ', 'ង'], ['ច', 'ឆ', 'ជ', 'ឈ', 'ញ'], ['ដ', 'ឋ', 'ឌ', 'ឍ', 'ណ'], ['ត', 'ថ', 'ទ', 'ធ', 'ន'], ['ប', 'ផ', 'ព', 'ភ', 'ម'], ['យ', 'រ', 'ល', 'វ'], ['ស', 'ហ', 'ឡ', 'អ']];
export function letterLesson() {
  const at = {};
  for (const ch of ['ch1', 'ch2', 'ch3']) for (const [id, set] of D.script.lessons[ch]) (set || []).forEach(x => { at[x] = id; });
  D.script.independent.forEach(x => { at[x[4]] = 'ch6a'; });
  return at;
}
export const consInfo = l => ({ tr: trL(l), ser: serL(l), word: RWORD(l), initial: !!RWORD(l)?.[0].startsWith(l) });
export const vowInfo = v => D.script.vowelInfo[v];
export { dot as dotted };

