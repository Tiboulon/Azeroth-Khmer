// Le temps laissé pour répondre en combat, réglé sur ce qu'il y a à lire, à écouter et à écrire.
// Un chrono plus court que la lecture pousse à répondre au hasard : aucun ne descend plus sous calm(it).
const KM = /[\u1780-\u17ff]/g;
// nombre de lettres khmères de base (les souscrites et les voyelles ne comptent pas à part), et de caractères latins
const aks = s => (String(s).replace(/\u17d2./g, '').match(/[\u1780-\u17b3\u17e0-\u17e9]/g) || []).length;
const lat = s => (String(s).replace(KM, '').match(/\S/g) || []).length;
const read = s => s ? aks(s) / 2.2 + lat(s) / 14 : 0;          // lire : une lettre khmère toutes les 0,45 s, le français bien plus vite
const hear = s => 2 * (aks(s) / 3.5 + .5);                     // écouter deux fois
const type = s => (String(s).match(KM) || []).length * 1.1;    // taper au clavier khmer
const deep = x => typeof x === 'string' ? read(x) : Array.isArray(x) ? x.reduce((n, y) => n + deep(y), 0) : x && typeof x === 'object' ? deep(Object.values(x)) : 0;
const all = (L, f = read) => (L || []).reduce((n, x) => n + f(x), 0);

// la question seule (ce qui s'efface dans les mécaniques de mémoire)
export function ask(it) {
  const t = it.t;
  if (t === 'o') return read(it.fr);
  if (t === 'e') return read(it.ctx) + read(it.fr);
  if (t === 'l') return hear(it.say) + read(it.q);
  if (t === 'd') return hear(it.say);
  if (t === 'dlg') return read(it.line) + read(it.fr);
  return read(it.ctx) + read(it.q) + read(it.fr);
}
// tout lire (ou écouter) une fois, tranquillement, et poser sa réponse : en secondes
export function need(it) {
  const t = it.t;
  if (t === 's') return 2 + all(it.items, x => read(x[0]) + 3);
  if (t === 'p') return 2 + all(it.pairs, x => read(x[0]) + read(x[1]) + 2.5);
  if (t === 'o') return ask(it) + all(it.words, w => read(w) + 1.6);
  if (t === 'e') return ask(it) + all(it.toks);
  if (t === 'd') return ask(it) + type(it.say);
  if (t === 't') return ask(it) + 3 + type(it.a?.[0] || '');
  if (t === 'f') return all(it.fields, f => read(f.label) + type(f.a?.[0] || '') + 2);
  if (t === 'sy') return ask(it) + 8 + aks(it.target || '') * 3;
  if (t === 'r') return deep(it.doc) + read(it.q) + all(it.opts);
  if (t === 'cv') return all(it.lines, l => aks(l.km) / 3.5 + .8) + read(it.q) + all(it.opts);
  return ask(it) + all(it.opts) + (it.optSay ? all(it.opts, o => aks(o) / 3.5 + .5) : 0);
}
// le minimum : lire une fois, plus cinq secondes pour décider
export const calm = it => Math.ceil(need(it)) + 5;
// au moins : 30 s pour choisir, 40 s pour ranger ou corriger des mots, 45 s pour écrire
const floor = it => ['d', 't', 'f'].includes(it.t) ? 45 : ['o', 'w', 'e', 'sy', 's', 'p'].includes(it.t) ? 40 : 30;
// chrono complet : relire une seconde fois à moitié et réfléchir ; k < 1 pour un chrono plus serré, jamais sous le minimum
export function clock(it, k = 1) {
  const full = Math.max(floor(it), Math.ceil((need(it) * 1.5 + 8) / 5) * 5);
  return Math.min(180, k === 1 ? full : Math.max(calm(it), Math.round(full * k)));
}
// temps avant que la question s'efface
export const fadeIn = (it, min = 0) => Math.max(min, Math.ceil(ask(it) * 1.3) + 3);
// dégâts par seconde : ralentis quand il y a beaucoup à lire (1 = douze secondes de lecture)
export const paceK = (it, k = 1) => Math.max(k, calm(it) / 12);
