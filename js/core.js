import { voxKeys, voxGet, voxPut, voxMove } from './voix.js';
import { audioCtx, sfxBus, voiceState, voiceVolume } from './audio.js';
import { tip } from './tip.js';
import { icon } from './icons.js';
// Outils partagés : DOM, khmer, audio, sauvegarde, hasard
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Un cadre plein écran (.cro : mine, ateliers, bâtiments) recouvre la page sans l'effacer. Ses modules cherchent d'abord dedans :
// sinon un bouton du même nom, resté sur la page du dessous, prend l'action à sa place (« Descendre » depuis la Stèle).
export const $in = (s, r) => r ? r.querySelector(s) : document.querySelector('.cro')?.querySelector(s) || document.querySelector(s);
export const $$in = (s, r) => { const L = r ? [] : [...document.querySelector('.cro')?.querySelectorAll(s) || []]; return L.length ? L : [...(r || document).querySelectorAll(s)]; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.random() * a.length | 0];
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const isKm = s => /[ក-៿]/.test(s);

/* ---------- Khmer ---------- */
// Normalise une réponse : espaces et espaces sans chasse supprimés, NFC, ponctuation finale ignorée,
// variantes orthographiques courantes unifiées.
export function normKm(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/[​-‍﻿\s]/g, '')
    .replace(/[?!.។៕,，、:;«»"']/g, '')
    .replace(/ឱ្យ/g, 'ឲ្យ')
    // ្ដ (da souscrit) et ្ត (ta souscrit) ont le même dessin : les claviers tapent l'un ou l'autre
    .replace(/្ដ/g, '្ត')
    // formes obsolètes
    .replace(/ឣ/g, 'អ').replace(/ឤ/g, 'អា')
    // ordre des signes après une consonne : les claviers ne les tapent pas toujours dans le même ordre
    .replace(/(?:្[ក-ឳ]|[ា-៑])+/g, canonMarks)
    .toLowerCase();
}
// Ordre canonique : souscrites (្រ en dernier), puis ៉ ៊, puis voyelle, puis signes finaux (ំ ះ ់ …).
// Et une seule forme pour les suites au dessin identique, que les claviers écrivent différemment :
// ស៊ី = សុី = ស៉ី, ប៉័ង = បុ័ង (sous une voyelle du haut, ៊ et ៉ prennent la forme de ុ), េា = ោ, េី = ើ.  Contrôle : work/jumeaux.py
function canonMarks(seq) {
  let parts = seq.match(/្[ក-ឳ]|[ា-៑]/g); const has = x => parts.includes(x), join = (b, r) => { if (has('េ') && has(b)) { parts[parts.indexOf(b)] = r; parts.splice(parts.indexOf('េ'), 1); } };
  join('ា', 'ោ'); join('ី', 'ើ');
  if (/[ិីឹឺើ័]/.test(seq) || has('ើ') || (has('ា') && has('ំ'))) parts = parts.map(p => /[ុ៉៊]/.test(p) ? '៊' : p);
  const rank = p => p[0] === '្' ? (p === '្រ' ? 1 : 0) : /[៉៊]/.test(p) ? 2 : /[ា-ៅ]/.test(p) ? 3 : 4;
  return parts.map((p, i) => [rank(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).join('');
}

// Comparaison tolérante pour les voyelles indépendantes, que les claviers composent de façons différentes
// (ex. ឪ tapé ឧ + signe) : on ramène chaque voyelle indépendante à sa forme de base et on ignore les signes.
const IND = { 'ឦ': 'ឥ', 'ឪ': 'ឧ', 'ឩ': 'ឧ', 'ឨ': 'ឧ', 'ឳ': 'ឱ', 'ឲ': 'ឱ', 'ឰ': 'ឯ', 'ឤ': 'អា', 'ឣ': 'អ' };
export function looseKm(s) {
  return normKm(expandRepeat(s)).replace(/[ឣ-ឳ]/g, c => IND[c] || c).replace(/[៉-៑]/g, '');
}

let TR = {};
let TR_KEYS = [], TR_MAX = 1;
export function setTranslit(map) { TR = map; TR_KEYS = Object.keys(map).sort((a, b) => b.length - a.length); TR_MAX = TR_KEYS[0]?.length || 1; TRC.clear(); }
// ៗ répète le mot précédent : ឆាប់ៗ se lit ឆាប់ឆាប់. Le mot est deviné par le plus long mot connu qui précède ;
// data/repeat.json corrige les cas ambigus (texte → mot répété pour chaque ៗ), même règle que tools/gen_audio.py.
let REP = {};
export function setRepeat(map) { REP = map || {}; }
export function expandRepeat(s) {
  s = String(s ?? '');
  if (!s.includes('ៗ')) return s;
  const fix = REP[cleanKm(s)] || [];
  let n = 0;
  return s.replace(/\s*ៗ/g, (m, i) => {
    const before = s.slice(0, i).replace(/[\s​]+$/, '');
    return fix[n++] || TR_KEYS.find(k => before.endsWith(k)) || (before.match(/[ក-៿]+$/) || [''])[0];
  });
}
// Correction des réponses : ៗ et sa forme développée se valent (តិចៗ = តិចតិច), dans les deux sens
export const ansKm = s => normKm(expandRepeat(s));
// Fautes d'une réponse tapée, syllabe écrite par syllabe écrite (consonne, pieds et signes ensemble), avec la même tolérance que la correction.
// Renvoie { t, a } : listes de [texte, faute ?], ou null si rien de comparable. Les espaces et la ponctuation ne comptent jamais.
export function typedDiff(typed, answers) {
  const cut = s => String(s).normalize('NFC').replace(/[​-‍﻿]/g, '').match(/[ក-ឳ](?:្[ក-ឳ]|[ា-៑៝])*|[\s\S]/g) || [];
  const one = ans => {
    const rep = typed.includes('ៗ') !== ans.includes('ៗ'), T = cut(rep ? expandRepeat(typed) : typed), A = cut(rep ? expandRepeat(ans) : ans), kt = T.map(normKm), ka = A.map(normKm), n = T.length, m = A.length;
    const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));   // plus longue suite commune
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = kt[i] && kt[i] === ka[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const bt = kt.map(k => !!k), ba = ka.map(k => !!k); let i = 0, j = 0;
    while (i < n && j < m) { if (kt[i] && kt[i] === ka[j]) { bt[i++] = false; ba[j++] = false; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const len = ka.filter(Boolean).length, grp = (X, b) => X.reduce((o, x, k) => { const q = o[o.length - 1]; q && q[1] === b[k] ? q[0] += x : o.push([x, b[k]]); return o; }, []);
    return { t: grp(T, bt), a: grp(A, ba), same: L[0][0] / (len || 1), bad: bt.filter(Boolean).length + ba.filter(Boolean).length };
  };
  const best = [].concat(answers).filter(isKm).map(one).sort((x, y) => x.bad - y.bad)[0];
  return best && best.bad && best.same >= .25 ? best : null;
}
// Translittération : la phrase est découpée en mots de data/translit.json, avec le moins de trous puis le moins de mots possible
// (à égalité, le mot le plus long d'abord). Un mot ne se coupe jamais au milieu d'une syllabe écrite : « គេចុះ » se lit គេ + ចុះ, pas គេច + ុះ.
// Un segment inconnu donne « … » : tools/check_data.py refuse la mise en ligne s'il en reste un.
const BASE = /[ក-ឳ]/, TRC = new Map();
export const LETTER = { 'ក': 'kâ', 'ខ': 'khâ', 'គ': 'kô', 'ឃ': 'khô', 'ង': 'ngô', 'ច': 'châ' };   // repères d'une liste (ក. ខ. គ. ឃ.) : on dit le nom de la lettre
export function translit(s) {
  if (!s || !isKm(s)) return '';
  if (TRC.has(s)) return TRC.get(s);
  const t = expandRepeat(s).replace(/\u200b/g, '').trim(), out = [];
  if (/^[ក-អ]$|^[ា-៓]+$|^\u17D2[ក-អ]$/.test(t) && t !== 'ស') return '';   // une lettre ou un signe seul (alphabet) : jamais de réponse soufflée
  for (const m of t.matchAll(/[០-៩]+|[។៖]|[ក-៓៝]+|\s+|[^ក-៝០-៩។៖\s]+/g)) {
    const x = m[0], ch = x[0];
    if (/\s/.test(ch)) continue;
    if (/[០-៩]/.test(ch)) out.push([...x].map(d => d.charCodeAt(0) - 0x17E0).join(''));   // ៨០០០ → 8000
    else if (ch === '។') out.push('.'); else if (ch === '៖') out.push(':');
    else if (LETTER[x] && /[.)]/.test(t[m.index + 1] || '')) out.push(LETTER[x]); else if (/[ក-៓]/.test(ch)) out.push(...cutKm(x)); else out.push(x);
  }
  const r = out.length === 1 && out[0] === '…' ? '' : out.join(' ').replace(/ ([?!.,:])/g, '$1'); if (TRC.size > 4000) TRC.clear(); TRC.set(s, r); return r;
}
// Mots repères d'une fiche de grammaire : បើ n'est pas dans បើក. Un repère compte s'il ne coupe ni une syllabe, ni un faux ami (data/grammar.json, « faux »), et s'il n'est pas à cheval sur deux autres mots.
let FAUX = {}; export const setFaux = o => { FAUX = o || {}; };
const COMBK = /[\u17b6-\u17d3\u17dd]/, freeAt = (s, w, i) => s[i - 1] !== '\u17d2' && !COMBK.test(s[i + w.length] || '');
function cutsOf(s) { const B = new Set(); for (const m of s.matchAll(/[ក-៓៝]+/g)) { let i = m.index; B.add(i); for (const p of cutKm(m[0], 1)) B.add(i += p); } return B; }
export function markFinder(s) {
  let B = null;
  return (w, i) => {
    if (!s.startsWith(w, i) || !freeAt(s, w, i)) return false; const e = i + w.length;
    for (const f of FAUX[w] || []) for (let j = Math.max(0, i - f.length + 1); j < e; j++) if (s.startsWith(f, j) && freeAt(s, f, j)) return false;
    B ||= cutsOf(s); if (B.has(i) || B.has(e) || !/[ក-៝]/.test(s[i - 1] || '') || !/[ក-៝]/.test(s[e] || '')) return true;
    for (let k = i + 1; k < e; k++) if (B.has(k)) return false; return true;
  };
}
export const hasMark = (s, w) => { const at = markFinder(s); for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) if (at(w, i)) return true; return false; };
function cutKm(x, len) {
  const n = x.length, ok = i => i === n || BASE.test(x[i]) && x[i - 1] !== '\u17D2', B = Array(n + 1); B[n] = { c: 0 };
  for (let i = n - 1; i >= 0; i--) {
    if (i && !ok(i)) continue; let b = null;
    for (let j = Math.min(n, i + TR_MAX); j > i; j--) if (B[j] && ok(j) && TR[x.slice(i, j)] != null) { const c = B[j].c + 1 + (j - i === 1 ? .4 : j - i === 2 ? .15 : 0); if (!b || c < b.c - 1e-9) b = { c, j, w: TR[x.slice(i, j)] }; }
    for (let j = i + 1; j <= n; j++) if (ok(j) && B[j]) { const c = B[j].c + 8; if (!b || c < b.c) b = { c, j, w: '…' }; break; }
    B[i] = b;
  }
  if (len) { const L = []; for (let i = 0; i < n; i = B[i].j) L.push(B[i].j - i); return L; }
  const o = []; for (let i = 0; i < n; i = B[i].j) if (B[i].w !== '…' || o[o.length - 1] !== '…') o.push(B[i].w); return o;
}

// Syllabes d'une prononciation : « bântech » → bân · tech. Chacune : attaque (on) et rime (ri). Pour les jeux des héros qui n'écrivent pas le khmer.
const TOK = /chh|ng|nh|kh|ch|th|ph|'|[bcdfghjklmnpqrstvwxyz]|[aeiouâôéèŏŭĕ]+/g, TV = /[aeiouâôéèŏŭĕ]/;
export function trSyl(t) {
  const out = [];
  String(t).toLowerCase().replace(/[.,:!?…]/g, '').split(/\s+/).filter(Boolean).forEach(w => {
    const K = w.match(TOK) || [], S = []; let on = '', cur = null;
    for (let i = 0; i < K.length; i++) {
      const k = K[i], v = TV.test(k), nv = K[i + 1] && TV.test(K[i + 1]);
      if (v) { cur = { on, ri: k }; S.push(cur); on = ''; continue; }
      if (!cur) { on += k; continue; }
      // après une voyelle : « y » reste avec elle, une consonne seule ouvre la syllabe suivante, d'un groupe la première ferme la syllabe
      let j = i; while (K[j] && !TV.test(K[j])) j++; const g = K.slice(i, j), last = j >= K.length;
      if (last) { cur.ri += g.join(''); break; }
      if (g.length > 1 || k === 'y' && !nv) { cur.ri += g[0]; on = g.slice(1).join(''); } else on = g[0]; i = j - 1;
    }
    if (on && !cur) S.push({ on, ri: '' }); S.forEach(x => out.push({ ...x, txt: x.on + x.ri }));
  });
  return out;
}

/* ---------- Audio ---------- */
let MANIFEST = null;
let CUSTOM = {};   // enregistrements faits sur l'appareil (studio) : texte → URL
export function setCustomAudio(map) { CUSTOM = map || {}; }
let player = null;
// Liste des voix : la copie du téléphone sert tout de suite, la liste à jour arrive derrière et prend sa place.
// Sans copie (première fois), trois essais ; si elle reste introuvable (réseau, mise à jour en cours), on réessaie en fond
// toutes les 20 s, sinon toutes les voix passeraient pour « pas encore générées » jusqu'au redémarrage de l'appli
let manRetry = null, manTag = '';
async function manFresh() {
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' }); if (!r.ok) return false;
    const tag = r.headers.get('etag') || ''; if (MANIFEST && tag && tag === manTag) return true;   // rien de nouveau
    const txt = await r.text(), m = JSON.parse(txt); if (!m || !Object.keys(m).length) return false; MANIFEST = m; manTag = tag; clearTimeout(manRetry); manRetry = null; voxPut([['__liste', { tag, txt }]]).catch(() => {}); return true;
  } catch { return false; }
}
export async function loadAudioManifest() {
  try { const r = await Promise.race([voxGet('__liste'), new Promise(ok => setTimeout(ok, 1500))]), m = r && JSON.parse(r.txt); if (m && Object.keys(m).length) { MANIFEST = m; manTag = r.tag; setTimeout(manFresh, 2500); return; } } catch { }
  for (let i = 0; i < 3; i++) { if (await manFresh()) return; await new Promise(r => setTimeout(r, 700 * (i + 1))); }
  if (!MANIFEST || !Object.keys(MANIFEST).length) { MANIFEST = MANIFEST || {}; clearTimeout(manRetry); manRetry = setTimeout(loadAudioManifest, 20000); }
}
// Même nettoyage que tools/gen_audio.py : seuls le khmer et les espaces comptent
const cleanKm = s => String(s ?? '').replace(/[^ក-៿​\s]/g, '').replace(/\s+/g, ' ').trim();
export function hasAudio(text, voice = 'f') { text = cleanKm(text); return !!CUSTOM[text] || !!(MANIFEST && (MANIFEST[voice + '|' + text] || MANIFEST['f|' + text] || MANIFEST['m|' + text])); }
// Joue un texte khmer. Renvoie false si aucun audio n'existe encore.
// Précharge des sons : chaque voix est rangée dans la base du téléphone (js/voix.js, lue aussi par le service worker),
// pour qu'elle joue ensuite hors ligne. Une seule file pour toute l'appli, deux téléchargements à la fois.
// Les sons d'une séance passent devant ; ceux chargés « en fond » (unités en cours, pêche, alphabet) attendent derrière.
const PREF = new Set(), QUEUE = [];
let qRun = 0;
const absAudio = f => new URL('audio/' + f, location.href).href;
// « no-store » : sans cela, Safari garde en plus une seconde copie de chaque voix
const pullVoice = async f => { const r = await fetch(absAudio(f), { cache: 'no-store' }); return r.status === 200 ? r.arrayBuffer() : null; };
async function grab(f) {
  const ks = await voxKeys(); if (ks.has(f)) return true;
  const b = await pullVoice(f); if (!b) return false;
  if (!ks.has(f)) await voxPut([[f, b]]);
  return true;
}
function pump() {
  while (qRun < 2 && QUEUE.length) {
    const f = QUEUE.shift(); qRun++;
    grab(f).then(ok => { if (!ok) PREF.delete(f); }, () => PREF.delete(f))   // raté (réseau coupé) : on pourra réessayer
      .finally(() => { qRun--; pump(); });
  }
}
// Tous les fichiers d'un texte : voix féminine et masculine (un dialogue peut demander l'une ou l'autre)
function filesOf(t) {
  t = cleanKm(t);
  if (!t || !MANIFEST) return [];
  return ['f', 'm'].map(v => MANIFEST[v + '|' + t]).filter(f => f && !(CUSTOM[t] && !f.startsWith('rec-')));
}
export function prefetchAudio(texts, { bg = false } = {}) {
  if (!MANIFEST || navigator.onLine === false) return;
  const add = [];
  texts.forEach(t => filesOf(t).forEach(f => { if (!PREF.has(f)) { PREF.add(f); add.push(f); } }));
  if (bg) QUEUE.push(...add); else QUEUE.unshift(...add);
  pump();
}
// Toutes les voix d'un coup (Options → Voix hors ligne)
const allAudioFiles = () => MANIFEST ? [...new Set(Object.values(MANIFEST))] : [];
export async function audioOfflineState() {
  const files = allAudioFiles(); if (!files.length) return { have: 0, total: 0 };
  const ks = await voxKeys().catch(() => new Set());
  return { have: files.filter(f => ks.has(f)).length, total: files.length };
}
export async function downloadAllAudio(onStep, stopped = () => false) {
  const files = allAudioFiles(); if (!files.length) return { have: 0, total: 0, fail: 0 };
  try { await navigator.storage?.persist?.(); } catch { }   // demande au téléphone de ne pas effacer ces voix
  const ks = await voxKeys(), todo = files.filter(f => !ks.has(f)); let have = files.length - todo.length, fail = 0, i = 0, box = [];
  onStep?.(have, files.length, fail);
  const flush = async () => { const L = box; box = []; try { await voxPut(L); have += L.length; } catch { fail += L.length; } onStep?.(have, files.length, fail); };   // vingt voix par écriture
  const worker = async () => {
    while (i < todo.length && !stopped()) {
      const f = todo[i++];
      try { const b = await pullVoice(f); if (b) { box.push([f, b]); if (box.length >= 20) await flush(); } else fail++; }
      catch { fail++; if (navigator.onLine === false) break; }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]); await flush();
  return { have, total: files.length, fail };
}
// Les voix téléchargées par les anciennes versions rejoignent la base (une seule fois, en fond)
export async function moveVoices(onStep) { for (let i = 0; i < 20 && !allAudioFiles().length; i++) await new Promise(r => setTimeout(r, 3000)); const want = new Set(allAudioFiles()); return want.size ? voxMove(want, onStep) : 0; }
// Un son qui ne se charge pas (hors ligne, jamais téléchargé) : on le dit, au lieu d'un bouton qui ne fait rien
let errAt = 0;
function voiceError() {
  if (!player || !player.getAttribute('src') || player.src.startsWith('blob:') || Date.now() - errAt < 4000) return;
  errAt = Date.now();
  toast(navigator.onLine === false
    ? 'Son pas encore téléchargé sur ce téléphone. Reconnecte-toi, ou télécharge toutes les voix dans les Options.'
    : 'Ce son n\'a pas pu être chargé. Réessaie dans un instant.', 4200);
}
// Lecture enchaînée (cartes de groupe, panneau de l'alphabet) : toute autre lecture l'interrompt
let seqTok = 0;
// Lecteur de la voix : la musique s'efface pendant qu'elle parle (audio.js)
function newPlayer() {
  player = new Audio();
  player.addEventListener('play', () => { player.volume = voiceVolume(); voiceState(true); });
  ['ended', 'pause', 'error'].forEach(e => player.addEventListener(e, () => voiceState(false)));
  player.addEventListener('error', voiceError);
}
// Attend la vraie fin de la voix en cours, quelle que soit sa durée (jamais de minuteur : une phrase de 7 secondes doit aller au bout).
// Garde-fou : si le son n'avance plus du tout pendant 10 secondes (réseau perdu, fichier abimé), on passe à la suite.
function afterVoice(cb) {
  const p = player, tok = seqTok, sys = () => 'speechSynthesis' in window && speechSynthesis.speaking; let done = false, last = -1, still = 0;
  const end = () => { if (done) return; done = true; clearInterval(t); ['ended', 'error'].forEach(e => p?.removeEventListener(e, end)); cb(); };
  ['ended', 'error'].forEach(e => p?.addEventListener(e, end));
  const t = setInterval(() => {
    if (tok !== seqTok) return end();   // une autre voix a pris la place
    if (sys()) { still = 0; return; }
    if (!p || p.ended) return end();
    if (p.currentTime !== last) { last = p.currentTime; still = 0; return; }
    still += 250; if (still === 1500 && p.paused) p.play().catch(() => {});   // lecture suspendue par le téléphone : on relance
    if (still >= 10000) end();
  }, 250);
}
// Pour enchaîner après une phrase dite par speak() ; min : délai minimum, en millisecondes
let spoke = false;
export const voiceEnd = (min = 0) => Promise.all([spoke ? new Promise(ok => afterVoice(ok)) : 0, new Promise(ok => setTimeout(ok, min))]);
// une voix parle-t-elle en ce moment ?
export const voiceOn = () => !!player && !player.paused && !player.ended || ('speechSynthesis' in window && speechSynthesis.speaking);
let seqEnd = null;
const cutSeq = () => { seqTok++; const f = seqEnd; seqEnd = null; f?.(); };
// Coupe une conversation en cours (question suivante, sortie de la leçon) ; une phrase seule va au bout
export function stopSeq() { if (!seqEnd) return; cutSeq(); player?.pause(); }
export function speakSeq(list, onStep, { slow = false } = {}) {
  cutSeq(); const tok = seqTok; let i = 0; seqEnd = () => onStep?.(-1);
  const next = () => {
    if (tok !== seqTok) return;
    if (i >= list.length) { seqEnd = null; onStep?.(-1); return; }
    const k = i++; onStep?.(k);
    const e = list[k], ok = Array.isArray(e) ? say1(e[0], { voice: e[1] || 'f', slow }) : say1(e, { slow });   // [texte, voix] pour une conversation
    window.__azkSeq?.(k, list.length);   // tests automatiques
    if (ok) afterVoice(() => { if (tok === seqTok) setTimeout(next, 380); }); else setTimeout(next, 500);
  };
  next();
  return () => { if (tok === seqTok && seqEnd) cutSeq(); };
}
export function speak(text, opts) { cutSeq(); window.__azkSay?.(text); return spoke = say1(text, opts); }   // __azkSay : tests automatiques
// Mots isolés dont la lecture diffère de l'écriture (lexique, paires) : ស « blanc » se dit សរ.
// La lettre ស seule (zone d'écriture, alphabet) garde son propre son.
export const WORD_SAY = { 'ស': 'សរ' };
export function sayWord(text, opts) { return speak(WORD_SAY[text] && hasAudio(WORD_SAY[text]) ? WORD_SAY[text] : text, opts); }
function say1(text, { voice = 'f', slow = false } = {}) {
  text = cleanKm(text);
  if (!text) return false;
  // une prise publiée dans le dépôt (rec-…) passe avant l'ancienne prise gardée sur l'appareil
  const pub = MANIFEST && (MANIFEST['f|' + text] || '').startsWith('rec-');
  if (CUSTOM[text] && !pub) {
    if (!player) newPlayer();
    player.pause(); player.src = CUSTOM[text]; player.playbackRate = slow ? 0.8 : 1;
    player.play().catch(() => {});
    return true;
  }
  const f = MANIFEST && (MANIFEST[voice + '|' + text] || MANIFEST['f|' + text] || MANIFEST['m|' + text]);
  if (f) {
    if (!player) newPlayer();
    player.pause();
    player.src = 'audio/' + f;
    player.playbackRate = slow ? 0.72 : 1;
    if ('preservesPitch' in player) player.preservesPitch = true;
    player.play().catch(() => {});
    return true;
  }
  // Repli : voix khmère du système, si elle existe
  if ('speechSynthesis' in window) {
    const v = speechSynthesis.getVoices().find(v => /^km/i.test(v.lang));
    if (v) { const u = new SpeechSynthesisUtterance(expandRepeat(text)); u.voice = v; u.lang = v.lang; u.rate = slow ? .6 : .9; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }
  }
  return false;
}

/* ---------- Effets sonores (synthétisés en direct, aucun fichier) ---------- */
// Chaque effet est une petite recette : notes (roneat, cloche, cor), bruit filtré (souffle, impact), glissando.
let NOISE = null;
function noiseBuf(A) { if (!NOISE) { NOISE = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; }
function tone(A, out, t, f, { type = 'triangle', dur = .25, vol = .12, att = .01, to = null, partials = null } = {}) {
  const g = A.createGain(); g.connect(out);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  (partials || [[1, 1]]).forEach(([r, a]) => {
    const o = A.createOscillator(), og = A.createGain(); o.type = type; og.gain.value = a;
    o.frequency.setValueAtTime(f * r, t); if (to) o.frequency.exponentialRampToValueAtTime(to * r, t + dur);
    o.connect(og).connect(g); o.start(t); o.stop(t + dur + .05);
  });
}
function hiss(A, out, t, { dur = .3, vol = .15, f = 1200, q = 1, type = 'bandpass', to = null } = {}) {
  const src = A.createBufferSource(); src.buffer = noiseBuf(A);
  const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(fl).connect(g).connect(out); src.start(t, Math.random() * .5); src.stop(t + dur + .05);
}
const RONEAT = [[1, 1], [3.93, .3], [9.1, .08]], BELL = [[1, 1], [2.76, .4], [5.4, .2]], STEEL = [[1, 1], [2.41, .6], [3.89, .4], [5.72, .25]];
const rnd = (a, b) => a + Math.random() * (b - a);
// ---- Bruitages de bataille faits de bruit filtré (plus naturels qu'une voix synthétique) ----
// Bruit en boucle à travers un filtre, avec une enveloppe et une légère houle du volume
function noiseLayer(A, out, t, { dur = 1, vol = .1, f = 800, q = 1, type = 'bandpass', att = .2, rel = .5, to = null, wob = 0, wobF = 6 } = {}) {
  const src = A.createBufferSource(); src.buffer = noiseBuf(A); src.loop = true;
  const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - rel)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let last = g;
  if (wob) { const l = A.createOscillator(), lg = A.createGain(), w = A.createGain(); l.frequency.value = wobF; lg.gain.value = wob; w.gain.value = 1; l.connect(lg).connect(w.gain); g.connect(w); last = w; l.start(t); l.stop(t + dur + .1); }
  src.connect(fl).connect(g); last.connect(out); src.start(t, Math.random()); src.stop(t + dur + .1);
}
// Foule : plusieurs bandes de bruit qui ondulent chacune à leur rythme (clameur, acclamation)
function crowd(A, out, t, { dur = 1.4, vol = .1, bands = [[320, .9], [650, 1], [1250, .6], [2400, .25]], att = .35, rel = .7, rise = 1.15 } = {}) {
  bands.forEach(([f, k]) => noiseLayer(A, out, t + rnd(0, .08), { dur, vol: vol * k * 2.2, f, to: f * rise, q: 1.6, att, rel, wob: .45, wobF: rnd(3, 9) }));
}
// Métal frappé : l'impact (bruit bref et brillant) puis des partiels inharmoniques qui sonnent, un peu différents à chaque coup
function metal(A, out, t, { base = 2000, vol = .5, dec = .35, parts = [1, 1.47, 2.09, 2.71, 3.62] } = {}) {
  hiss(A, out, t, { dur: .03, vol: vol * .5, f: base * 2, q: 3 });
  parts.forEach((r, i) => tone(A, out, t, base * r * rnd(.985, 1.015), { type: 'sine', dur: dec * (1 - i * .13) * rnd(.8, 1.2), vol: vol * .22 * (1 - i * .16) * rnd(.7, 1.1), att: .0015 }));
}
// Coup sourd : un corps qui tombe, un bouclier qui encaisse
function thud(A, out, t, { vol = .3, f = 110 } = {}) {
  tone(A, out, t, f, { type: 'sine', dur: .22, vol, att: .003, to: f * .45 });
  hiss(A, out, t, { dur: .12, vol: vol * .6, f: 500, type: 'lowpass' });
}
// Souffle « hah ! » : bruit passé dans des formants de voyelle, sans hauteur de voix (donc pas de son de robot)
function grunt(A, out, t, { vol = .14, dur = .32, form = [[620, 1], [1080, .7], [2500, .25]], fall = .8 } = {}) {
  form.forEach(([f, k]) => noiseLayer(A, out, t, { dur, vol: vol * k, f, to: f * fall, q: 9, att: .02, rel: dur * .8 }));
}
// Cor de guerre : cuivre filtré (le filtre s'ouvre à l'attaque), avec un léger vibrato et un souffle
function horn(A, out, t, f, dur, vol = .07) {
  const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t); o.frequency.exponentialRampToValueAtTime(f, t + .12);
  const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = 5; lg.gain.value = f * .008; l.connect(lg).connect(o.frequency);
  const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(f * 7, t + .18); lp.frequency.exponentialRampToValueAtTime(f * 4, t + dur);
  const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .15); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(lp).connect(g).connect(out); [o, l].forEach(x => { x.start(t); x.stop(t + dur + .05); });
  noiseLayer(A, out, t, { dur: dur * .8, vol: vol * .25, f: f * 6, q: 2, att: .05, rel: dur * .5 });
}
// Rot : un train d'impulsions grave et irrégulier (la glotte qui claque) passé dans trois formants de voyelle qui bougent
// (« beu-ÂÂ-eurp »), un peu d'air humide, puis tout est ramené au même niveau de crête. Un peu différent à chaque fois.
function burpBuf(A) {
  const sr = 22050, dur = rnd(.78, .95), n = Math.floor(sr * dur), b = A.createBuffer(1, n, sr), d = b.getChannelData(0), pit = rnd(.9, 1.12);
  const F = [[[430, 700, 520], .11, 1], [[900, 1180, 850], .13, .8], [[2300, 2500, 2100], .16, .3]].map(([f, w, g]) => ({ f, w, g, y1: 0, y2: 0 }));
  const curve = (v, x) => x < .35 ? v[0] + (v[1] - v[0]) * x / .35 : v[1] + (v[2] - v[1]) * (x - .35) / .65;
  let ph = 1, jit = 1, amp = 1, pulse = 0, air = 0, dc = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, f0 = pit * (x < .18 ? 62 + 250 * x : 107 - 58 * (x - .18) / .82);
    ph += f0 * jit / sr;
    if (ph >= 1) { ph -= 1; jit = rnd(.8, 1.25); amp = rnd(.55, 1) * (Math.random() < .12 ? .35 : 1); pulse = amp; }   // chaque claquement est un peu en avance ou en retard, plus fort ou plus faible
    pulse *= 1 - 520 / sr; air += ((Math.random() * 2 - 1) - air) * .45;
    const src = pulse * (.75 + .5 * air) + air * .05; dc += (src - dc) * .004; const e = src - dc;
    let y = 0;
    for (const q of F) {
      const w = 2 * Math.PI * curve(q.f, x) / sr, r = Math.exp(-Math.PI * curve(q.f, x) * q.w / sr);
      const v = (1 - r) * e + 2 * r * Math.cos(w) * q.y1 - r * r * q.y2; q.y2 = q.y1; q.y1 = v; y += v * q.g * 6;
    }
    const env = Math.min(1, x / .04) * (x > .72 ? Math.pow((1 - x) / .28, 1.4) : 1) * (.82 + .18 * Math.sin(2 * Math.PI * 9 * x * dur + 1));
    d[i] = Math.tanh(y * 2.2) * env; peak = Math.max(peak, Math.abs(d[i]));
  }
  if (peak) for (let i = 0; i < n; i++) d[i] /= peak;
  return b;
}
// Grognement d'ours : le même principe, plus grave, plus long, la gueule qui s'ouvre puis se referme
function growlBuf(A) {
  const sr = 22050, dur = .95, n = Math.floor(sr * dur), b = A.createBuffer(1, n, sr), d = b.getChannelData(0), F = [[210, .5, 1], [480, .45, .7], [1050, .5, .3]].map(([f, w, g]) => ({ f, w, g, y1: 0, y2: 0 }));
  let ph = 1, jit = 1, pulse = 0, air = 0, dc = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, open = Math.sin(Math.PI * Math.min(1, x * 1.15)), f0 = 40 + 34 * open;
    ph += f0 * jit / sr; if (ph >= 1) { ph -= 1; jit = rnd(.72, 1.35); pulse = rnd(.6, 1); }
    pulse *= 1 - 300 / sr; air += ((Math.random() * 2 - 1) - air) * .3;
    const src = pulse * (.6 + 1.1 * Math.abs(air)) + air * .25; dc += (src - dc) * .003; const e = src - dc; let y = 0;
    for (const q of F) { const f = q.f * (1 + .45 * open), w = 2 * Math.PI * f / sr, r = Math.exp(-Math.PI * f * q.w / sr), v = (1 - r) * e + 2 * r * Math.cos(w) * q.y1 - r * r * q.y2; q.y2 = q.y1; q.y1 = v; y += v * q.g * 6; }
    d[i] = Math.tanh(y * 1.8) * Math.min(1, x / .1) * (x > .6 ? Math.pow((1 - x) / .4, 1.3) : 1); peak = Math.max(peak, Math.abs(d[i]));
  }
  if (peak) for (let i = 0; i < n; i++) d[i] /= peak;
  return b;
}
// Tambour de guerre : le grave, et la peau qui claque dans les médiums (un haut-parleur de téléphone ne rend pas le grave)
const drum = (A, o, t, k = 1) => { tone(A, o, t, 92, { type: 'sine', dur: .3, vol: .24 * k, att: .004, to: 48 }); tone(A, o, t, 330, { type: 'triangle', dur: .16, vol: .13 * k, att: .003, to: 190, partials: [[1, 1], [1.59, .5], [2.3, .25]] }); noiseLayer(A, o, t, { dur: .1, vol: .2 * k, f: 750, q: .7, att: .003, rel: .07 }); };
const lower = (A, o, k) => { const g = A.createGain(); g.gain.value = k; g.connect(o); return g; };
const FX = {
  ok: (A, o, t) => { tone(A, o, t, 784, { partials: RONEAT, dur: .35 }); tone(A, o, t + .07, 1046, { partials: RONEAT, dur: .4, vol: .1 }); },
  rail: (A, o, t) => { noiseLayer(A, o, t, { dur: .95, vol: .12, f: 150, to: 260, q: .8, att: .12, rel: .3 }); [0, .09, .29, .38, .58, .67, .84].forEach((d, i) => { thud(A, o, t + d, { vol: .11, f: 120 }); metal(A, o, t + d, { base: 1500 + (i % 2) * 260, vol: .035, dec: .07 }); }); },
  // pêche : la gerbe, le bouchon qui se pose, le cliquet du moulinet
  // l'eau : un souffle grave et rond (plus de sifflement aigu), un corps sourd, puis quelques bulles
  splash: (A, o, t) => { noiseLayer(A, o, t, { dur: .55, vol: .075, f: 1100, to: 260, q: .5, type: 'lowpass', att: .03, rel: .4 }); tone(A, o, t, 150, { type: 'sine', dur: .24, vol: .08, to: 62, att: .012 }); [.12, .2, .31, .4].forEach(d => { const f = rnd(260, 520); tone(A, o, t + d + rnd(0, .03), f, { type: 'sine', dur: .1, vol: .035, to: f * 1.9, att: .012 }); }); },
  plop: (A, o, t) => { tone(A, o, t, 380, { type: 'sine', dur: .15, vol: .1, to: 820, att: .012 }); noiseLayer(A, o, t + .02, { dur: .22, vol: .045, f: 900, to: 350, q: .5, type: 'lowpass', att: .02, rel: .16 }); },
  reelc: (A, o, t) => { metal(A, o, t, { base: 3100, vol: .022, dec: .03 }); },
  // cuisine : grésillement, pilon, poêlée qui saute, cloche d'argent et sonnette du service, bouchée
  sizz: (A, o, t) => { noiseLayer(A, o, t, { dur: .6, vol: .12, f: 5200, to: 3600, q: .7, att: .02, rel: .45 }); },
  pound: (A, o, t) => { thud(A, o, t, { vol: .3, f: 118 }); noiseLayer(A, o, t, { dur: .07, vol: .12, f: 900, q: .8, att: .002, rel: .05 }); },
  clink: (A, o, t) => { metal(A, o, t, { base: 1250, vol: .12, dec: .12 }); },
  toss: (A, o, t) => { noiseLayer(A, o, t, { dur: .3, vol: .17, f: 700, to: 2600, q: 1.1, att: .08, rel: .16 }); },
  cloche: (A, o, t) => { metal(A, o, t + .28, { base: 1700, vol: .12, dec: .25 }); [.46, .56, .66, .76, .86].forEach((d, i) => metal(A, o, t + d, { base: 2100 + i * 60, vol: .04 + i * .01, dec: .05 })); },
  bell: (A, o, t) => { [0, .13].forEach(d => tone(A, o, t + d, 2349, { partials: BELL, dur: .9, vol: .07 })); noiseLayer(A, o, t, { dur: .4, vol: .07, f: 2400, to: 6000, q: .7, att: .02, rel: .3 }); },
  munch: (A, o, t) => { [0, .07].forEach(d => noiseLayer(A, o, t + d, { dur: .06, vol: .1, f: 1500 + d * 4000, q: 1.2, att: .004, rel: .04 })); },
  // secourisme : ciseaux, tissu qu'on déroule
  snip: (A, o, t) => { [0, .11].forEach(d => { metal(A, o, t + d, { base: 3400, vol: .03, dec: .04 }); noiseLayer(A, o, t + d, { dur: .05, vol: .05, f: 5200, q: 1, att: .003, rel: .03 }); }); },
  cloth: (A, o, t) => { noiseLayer(A, o, t, { dur: .34, vol: .09, f: 2200, to: 900, q: .6, att: .05, rel: .2 }); },
  creak: (A, o, t) => { tone(A, o, t, 95, { type: 'sawtooth', dur: .09, vol: .05, to: 70 }); hiss(A, o, t, { dur: .07, vol: .04, f: 1800 }); },
  ko: (A, o, t) => { tone(A, o, t, 220, { type: 'sawtooth', dur: .18, vol: .07, to: 150 }); hiss(A, o, t, { dur: .12, vol: .05, f: 400 }); },
  hit: (A, o, t) => { tone(A, o, t, 140, { type: 'sine', dur: .25, vol: .25, to: 55 }); hiss(A, o, t, { dur: .1, vol: .12, f: 900, type: 'lowpass' }); },
  crit: (A, o, t) => { FX.hit(A, o, t); tone(A, o, t + .02, 1568, { partials: BELL, dur: .5, vol: .09 }); hiss(A, o, t, { dur: .18, vol: .1, f: 3500, q: .7, to: 800 }); },
  assault: (A, o, t) => { [0, .16].forEach((d, i) => tone(A, o, t + d, i ? 165 : 147, { type: 'sawtooth', dur: .45, vol: .06, att: .06, partials: [[1, 1], [2, .35], [3, .15]] })); },
  shield: (A, o, t) => { [1046, 1318, 1568, 2093].forEach((f, i) => tone(A, o, t + i * .04, f, { partials: BELL, dur: .6, vol: .05 })); hiss(A, o, t, { dur: .5, vol: .04, f: 5000, q: 2 }); },
  heal: (A, o, t) => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(A, o, t + i * .07, f, { type: 'sine', dur: .6, vol: .07 })); },
  fire: (A, o, t) => { hiss(A, o, t, { dur: .7, vol: .2, f: 300, to: 2500, q: .6 }); tone(A, o, t, 90, { type: 'sine', dur: .6, vol: .15, to: 45 }); },
  burp: (A, o, t) => {
    const src = A.createBufferSource(), g = A.createGain(); src.buffer = burpBuf(A); g.gain.value = .15; src.connect(g).connect(o); src.start(t);
    const f = t + src.buffer.duration * .55;   // la flamme sort sur la fin du rot
    noiseLayer(A, o, f, { dur: .75, vol: .11, f: 500, to: 2200, q: .7, att: .12, rel: .5 }); tone(A, o, f, 95, { type: 'sine', dur: .5, vol: .07, to: 45, att: .05 });
  },
  frost: (A, o, t) => { [2093, 2637, 3136].forEach((f, i) => tone(A, o, t + i * .05, f, { partials: BELL, dur: .7, vol: .05 })); hiss(A, o, t, { dur: .6, vol: .06, f: 6000, q: 3 }); },
  shadow: (A, o, t) => { tone(A, o, t, 110, { type: 'sawtooth', dur: .8, vol: .06, to: 70, att: .1 }); hiss(A, o, t, { dur: .8, vol: .07, f: 600, to: 200, q: 4 }); },
  totem: (A, o, t) => { [0, .12].forEach(d => tone(A, o, t + d, 98, { type: 'sine', dur: .35, vol: .25, to: 60 })); tone(A, o, t + .25, 392, { partials: RONEAT, dur: .5, vol: .1 }); },
  spell: (A, o, t) => { [659, 880, 1175].forEach((f, i) => tone(A, o, t + i * .05, f, { partials: RONEAT, dur: .5, vol: .08 })); hiss(A, o, t, { dur: .4, vol: .05, f: 2500, to: 5000, q: 1.5 }); },
  gong: (A, o, t) => { tone(A, o, t, 98, { type: 'sine', dur: 2.6, vol: .11, att: .005, partials: [[1, 1], [1.47, .5], [2.09, .3], [2.56, .2]] }); },
  coin: (A, o, t) => { [1975, 2637].forEach((f, i) => tone(A, o, t + i * .08, f, { partials: BELL, dur: .3, vol: .06 })); },
  loot: (A, o, t) => { [784, 988, 1318].forEach((f, i) => tone(A, o, t + i * .08, f, { partials: RONEAT, dur: .4, vol: .1 })); },
  epic: (A, o, t) => { [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(A, o, t + i * .06, f, { partials: BELL, dur: .8, vol: .06 })); FX.gong(A, o, t + .4); },
  win: (A, o, t) => { [523, 659, 784, 1046].forEach((f, i) => tone(A, o, t + i * .09, f, { partials: RONEAT, dur: .45, vol: .11 })); },
  lvl: (A, o, t) => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(A, o, t + i * .09, f, { partials: RONEAT, dur: .5, vol: .11 })); tone(A, o, t + .45, 523, { type: 'sawtooth', dur: .9, vol: .04, att: .08, partials: [[1, 1], [1.5, .6], [2, .4]] }); },
  mail: (A, o, t) => { hiss(A, o, t, { dur: .25, vol: .08, f: 2000, to: 4000, q: .8 }); tone(A, o, t + .15, 1318, { partials: BELL, dur: .6, vol: .07 }); },
  chest: (A, o, t) => { tone(A, o, t, 180, { type: 'sine', dur: .2, vol: .2, to: 120 }); hiss(A, o, t, { dur: .15, vol: .08, f: 700 }); FX.epic(A, o, t + .15); },
  build: (A, o, t) => { [0, .22, .44].forEach(d => { tone(A, o, t + d, 220, { type: 'square', dur: .08, vol: .05, to: 140 }); hiss(A, o, t + d, { dur: .08, vol: .1, f: 1800 }); }); FX.win(A, o, t + .7); },
  tap: (A, o, t) => { tone(A, o, t, 1046, { partials: RONEAT, dur: .12, vol: .035 }); },
  // ---- champs de bataille ----
  clash: (A, o, t) => { metal(A, o, t, { base: rnd(1700, 2600), vol: .35, dec: rnd(.25, .45) }); hiss(A, o, t, { dur: .05, vol: .12, f: 4500, type: 'highpass' }); if (Math.random() < .5) metal(A, o, t + rnd(.06, .14), { base: rnd(1500, 2300), vol: .2, dec: .25 }); },
  dice: (A, o, t) => { for (let i = 0; i < 9; i++) hiss(A, o, t + i * .05 + rnd(0, .03), { dur: .03, vol: .1 + (i > 6 ? .08 : 0), f: rnd(1500, 3600), q: 3 }); [.5, .57, .66].forEach(d => thud(A, o, t + d, { vol: .16, f: 160 })); },
  whoosh: (A, o, t) => { noiseLayer(A, o, t, { dur: .34, vol: .45, f: 380, to: 2600, q: 1.8, att: .14, rel: .18 }); },
  bash: (A, o, t) => { thud(A, o, t, { vol: .38, f: 95 }); metal(A, o, t + .01, { base: 900, vol: .3, dec: .3 }); },
  cry: (A, o, t) => { grunt(A, o, t, { vol: .16, dur: .35, fall: .75 }); thud(A, o, t + .3, { vol: .3, f: 90 }); [.36, .44, .55].forEach(d => metal(A, o, t + d + rnd(0, .03), { base: rnd(2200, 3400), vol: .09, dec: .12 })); },
  roar: (A, o, t) => { crowd(A, o, t, { dur: 1.6, vol: .11, att: .45, rel: .8 }); [0, .18].forEach(d => grunt(A, o, t + d + rnd(0, .1), { vol: .07, dur: .5, fall: 1.1, form: [[560, 1], [950, .6]] })); },
  stamp: (A, o, t) => { thud(A, o, t, { vol: .34, f: 150 }); noiseLayer(A, o, t, { dur: .07, vol: .2, f: 1500, q: .8, att: .002, rel: .05 }); noiseLayer(A, o, t + .13, { dur: .16, vol: .045, f: 3400, q: 1.2, att: .05, rel: .08 }); },   // le tampon du postier
  cheer: (A, o, t) => { crowd(A, o, t, { dur: 1.9, vol: .1, bands: [[600, .8], [1300, 1], [2600, .6], [4200, .25]], att: .25, rel: 1, rise: 1.25 }); for (let i = 0; i < 16; i++) hiss(A, o, t + .25 + rnd(0, 1.3), { dur: .035, vol: rnd(.05, .11), f: rnd(1200, 2400), q: 2.5 }); FX.win(A, o, t + .15); },
  horn: (A, o, t) => { horn(A, o, t, 110, .75); horn(A, o, t + .66, 165, 1.15); },
  // le départ d'une bataille : le même cor, mais au loin et plus court. Il ne sonne qu'une fois par bataille
  hornfar: (A, o, t) => { const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(o); horn(A, lp, t, 110, .42, .05); horn(A, lp, t + .34, 165, .8, .05); },
  // le cri de ralliement : deux coups de tambour et des boucliers frappés, finis avant que la voix khmère commence
  drums: (A, o, t) => { [[0, 1], [.2, .75], [.4, 1.1]].forEach(([d, k]) => { drum(A, o, t + d, k); }); [.4, .425].forEach(d => metal(A, o, t + d, { base: rnd(1500, 1900), vol: .07, dec: .14 })); },
  // le moment clé : le temps se suspend, un cœur qui bat et un souffle qui se retient
  keytime: (A, o, t) => { [0, .17, .74, .91].forEach((d, i) => tone(A, o, t + d, i % 2 ? 58 : 66, { type: 'sine', dur: .24, vol: i % 2 ? .16 : .24, att: .012, to: 42, partials: [[1, 1], [2, .4], [5.2, .16]] })); noiseLayer(A, o, t, { dur: 1.2, vol: .09, f: 600, to: 1700, q: 1.4, att: .7, rel: .4 }); tone(A, o, t + .1, 880, { type: 'sine', dur: 1.2, vol: .026, att: .5, partials: [[1, 1], [1.5, .6]] }); },
  // l'ordre lancé à l'escouade : une voix brève, un coup de tambour, la course
  order: (A, o, t) => { grunt(A, o, t, { vol: .16, dur: .22, fall: .9 }); drum(A, o, t + .2, .9); for (let i = 0; i < 7; i++) thud(A, o, t + .3 + i * .075 + rnd(0, .02), { vol: .07 + i * .012, f: rnd(120, 160) }); FX.whoosh(A, lower(A, o, .4), t + .55); },
  drink: (A, o, t) => { tone(A, o, t, 420, { type: 'sine', dur: .06, vol: .14, to: 900, att: .003 }); [.16, .3, .43].forEach((d, i) => tone(A, o, t + d, 210 + i * 45, { type: 'sine', dur: .1, vol: .11, to: 360 + i * 60, att: .015 })); FX.heal(A, lower(A, o, .8), t + .5); },
  // les neuf sorts du moment clé : chacun sa matière
  k_warrior: (A, o, t) => { FX.whoosh(A, lower(A, o, .7), t); FX.bash(A, o, t + .26); tone(A, o, t + .27, 62, { type: 'sine', dur: .5, vol: .18, att: .004, to: 36 }); metal(A, o, t + .28, { base: 620, vol: .22, dec: .6 }); },
  k_rogue: (A, o, t) => { [0, .13].forEach(d => { noiseLayer(A, o, t + d, { dur: .12, vol: .22, f: 2600, to: 6800, q: 1.6, att: .02, rel: .07 }); metal(A, o, t + d + .05, { base: 3300, vol: .1, dec: .16 }); }); thud(A, o, t + .27, { vol: .3, f: 105 }); noiseLayer(A, o, t + .27, { dur: .16, vol: .12, f: 700, to: 260, q: .7, att: .004, rel: .12 }); },
  k_mage: (A, o, t) => { noiseLayer(A, o, t, { dur: 1.5, vol: .13, f: 900, to: 2200, q: 1.1, att: .3, rel: .8, wob: .5, wobF: 4 }); for (let i = 0; i < 9; i++) { const d = .12 + i * .13 + rnd(0, .05); tone(A, o, t + d, rnd(2000, 3700), { partials: BELL, dur: .28, vol: .035 }); hiss(A, o, t + d, { dur: .04, vol: .07, f: 5200, q: 2 }); } },
  k_warlock: (A, o, t) => { tone(A, o, t, 164, { type: 'sawtooth', dur: 1.1, vol: .075, to: 58, att: .12, partials: [[1, 1], [1.06, .8], [3, .3]] }); noiseLayer(A, o, t, { dur: 1.1, vol: .34, f: 1700, to: 320, q: 3, att: .15, rel: .6, wob: .5, wobF: 9 }); [.62, .74, .86].forEach((d, i) => tone(A, o, t + d, 330 + i * 90, { type: 'sine', dur: .5, vol: .075, att: .05 })); },
  k_paladin: (A, o, t) => { FX.whoosh(A, lower(A, o, .45), t); thud(A, o, t + .24, { vol: .36, f: 100 }); tone(A, o, t + .24, 392, { partials: BELL, dur: 1.5, vol: .095, att: .004 }); [784, 988, 1175].forEach((f, i) => tone(A, o, t + .3 + i * .05, f, { type: 'sine', dur: 1, vol: .045, att: .06 })); },
  k_priest: (A, o, t) => { [[0, [262, 330, 392, 523]], [.5, [294, 370, 440, 587]]].forEach(([d, L]) => L.forEach(f => tone(A, o, t + d, f, { type: 'sine', dur: 1.15, vol: .055, att: .28, partials: [[1, 1], [2, .3], [3, .1]] }))); [1318, 1568, 2093].forEach((f, i) => tone(A, o, t + .7 + i * .12, f, { partials: BELL, dur: .7, vol: .025 })); },
  k_shaman: (A, o, t) => { noiseLayer(A, o, t, { dur: 1, vol: .3, f: 190, to: 80, q: .7, type: 'lowpass', att: .06, rel: .7, wob: .5, wobF: 13 }); noiseLayer(A, o, t, { dur: .9, vol: .3, f: 620, to: 300, q: .9, att: .05, rel: .6, wob: .6, wobF: 17 }); [.05, .19, .27].forEach((d, i) => { thud(A, o, t + d, { vol: .28 - i * .06, f: 84 + i * 14 }); hiss(A, o, t + d, { dur: .09, vol: .3, f: 1100 + i * 400, q: .8 }); }); for (let i = 0; i < 7; i++) hiss(A, o, t + .35 + rnd(0, .5), { dur: .03, vol: rnd(.04, .08), f: rnd(900, 2400), q: 3 }); },
  k_hunter: (A, o, t) => { tone(A, o, t, 196, { type: 'triangle', dur: .22, vol: .2, att: .002, to: 150, partials: [[1, 1], [2.02, .5], [3.05, .25]] }); noiseLayer(A, o, t + .03, { dur: .24, vol: .24, f: 3200, to: 1300, q: 2, att: .03, rel: .18 }); thud(A, o, t + .27, { vol: .26, f: 130 }); [1175, 1760, 2349].forEach((f, i) => tone(A, o, t + .28 + i * .04, f, { partials: BELL, dur: .5, vol: .05 })); },
  k_druid: (A, o, t) => { const src = A.createBufferSource(), lp = A.createBiquadFilter(), g = A.createGain(); src.buffer = growlBuf(A); lp.type = 'lowpass'; lp.frequency.value = 1100; g.gain.value = .105; src.connect(lp).connect(g).connect(o); src.start(t); [.62, .7, .78].forEach(d => noiseLayer(A, o, t + d, { dur: .13, vol: .15, f: 2600, to: 900, q: 1.5, att: .01, rel: .1 })); thud(A, o, t + .7, { vol: .24, f: 100 }); },
  sheep: (A, o, t) => { FX.spell(A, o, t); noiseLayer(A, o, t + .08, { dur: .45, vol: .12, f: 900, to: 3800, q: 3, att: .03, rel: .35 }); [0, .07, .15].forEach(d => tone(A, o, t + .12 + d, 1300 + d * 3000, { type: 'sine', dur: .25, vol: .04 })); }
};
// test : rendu hors ligne d'un bruitage (OfflineAudioContext)
if (typeof window !== 'undefined') window.__azkFX = (A, out, t, k) => FX[k](A, out, t);
export function sfx(kind, delay = 0, pan = 0, vol = 1) {
  window.__azkSfx?.(kind);   // tests automatiques
  try {
    const A = audioCtx(); if (!A) return;
    let out = sfxBus(); if (vol !== 1) { const g = A.createGain(); g.gain.value = vol; g.connect(out); out = g; } if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; p.connect(out); out = p; }
    (FX[kind] || FX.ok)(A, out, A.currentTime + .005 + delay);
  } catch { }
}

// Sons enregistrés (audio/fx/, fabriqués par tools/cris.py) : chargés à l'avance, puis joués comme un bruitage.
// playFx rend la durée en secondes, ou 0 si le son n'est pas là (hors ligne la première fois) : l'appelant garde alors son bruitage.
const FILES = {};
export const loadFx = names => names.forEach(n => { FILES[n] = FILES[n] || (async () => { const A = audioCtx(), r = await fetch(`audio/fx/${n}.mp3`); if (!A || !r.ok) throw new Error(n); return FILES[n] = await A.decodeAudioData(await r.arrayBuffer()); })().catch(() => { delete FILES[n]; }); });
export function playFx(name, vol = .32) {
  const A = audioCtx(), b = FILES[name]; if (!A || !b?.duration) return 0; window.__azkSfx?.('fx:' + name);
  try { const g = A.createGain(), s = A.createBufferSource(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(sfxBus()); s.start(A.currentTime + .005); return b.duration; } catch { return 0; }
}

/* ---------- Sauvegarde par code de pierre de foyer ---------- */
const b64u = {
  enc: bytes => { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: str => { str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; const s = atob(str); return Uint8Array.from(s, c => c.charCodeAt(0)); }
};
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).padStart(7, '0').slice(-6); }
async function deflate(bytes, mode) {
  if (!('CompressionStream' in window)) return null;
  const cs = mode === 'c' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw');
  const out = await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer();
  return new Uint8Array(out);
}
export async function encodeHearth(obj) {
  const json = JSON.stringify(obj);
  const raw = new TextEncoder().encode(json);
  const z = await deflate(raw, 'c');
  const body = z ? 'z' + b64u.enc(z) : 'j' + b64u.enc(raw);
  return 'FOYER1-' + fnv(body) + '-' + body;
}
export async function decodeHearth(code) {
  const c = String(code).replace(/\s+/g, '');
  const m = c.match(/^FOYER1-([0-9a-z]{6})-([zj][A-Za-z0-9_-]+)$/);
  if (!m) throw new Error('Ce code ne ressemble pas à un code de pierre de foyer.');
  if (fnv(m[2]) !== m[1]) throw new Error('Le code est incomplet ou abîmé (vérification échouée).');
  let bytes = b64u.dec(m[2].slice(1));
  if (m[2][0] === 'z') { bytes = await deflate(bytes, 'd'); if (!bytes) throw new Error('Cet appareil ne sait pas décompresser le code.'); }
  return JSON.parse(new TextDecoder().decode(bytes));
}

/* ---------- Interface : toasts et fenêtres ---------- */
// Redessiner un écran sans remonter en haut de la page : la position est reposée tout de suite, puis une fois la page
// recalculée (sur iPhone, remplacer le contenu peut ramener la page en haut un instant plus tard).
export function keepScroll(fn) {
  const y = scrollY; fn(); scrollTo(0, y);
  requestAnimationFrame(() => { if (Math.abs(scrollY - y) > 2) scrollTo(0, y); });
}
// Messages : une bulle au-dessus de ce qu'on vient de toucher (js/tip.js : allure, place, empilement)
export const toast = (html, ms = 0, kind = '') => tip(html, { ms, kind });
// Textes de combat. Un simple chiffre (−1, −12…) s'envole au milieu ; tout message à lire va dans une petite pile
// au-dessus du bas de l'écran : le temps de le lire (selon sa longueur), sans jamais en recouvrir un autre.
const SHORT = /^[\s\p{Extended_Pictographic}\uFE0F\u200D]*[−+]?\d+[\s\p{Extended_Pictographic}\uFE0F]*$/u;
export function floatText(txt, kind) {
  txt = String(txt);
  if (SHORT.test(txt)) {
    const d = document.createElement('div'); d.className = 'float' + (kind ? ' ' + kind : ''); d.textContent = txt;
    const n = document.querySelectorAll('.float').length; if (n) d.style.marginLeft = `${(n % 2 ? 1 : -1) * Math.ceil(n / 2) * 84}px`;   // deux chiffres en même temps : côte à côte
    document.body.append(d); setTimeout(() => d.remove(), 1500); return;
  }
  let box = document.getElementById('fstack');
  if (!box) { box = document.createElement('div'); box.id = 'fstack'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  // sous la réponse : grande pile au-dessus de « Continuer » ; question suivante : petite ligne tout en bas, pour ne pas couvrir les réponses
  const lift = () => { const f = document.querySelector('.foot'); box.classList.toggle('mini', !f); box.style.bottom = `${f ? f.offsetHeight + 12 : 6}px`; };
  const ms = Math.min(5200, 1700 + txt.length * 55);
  const same = [...box.children].find(x => x.dataset.t === txt && !x.classList.contains('out'));
  const d = same || document.createElement('div');
  if (same) { d.dataset.n = +(d.dataset.n || 1) + 1; d.textContent = `${txt} ×${d.dataset.n}`; clearTimeout(d._t); }
  else { d.className = 'fmsg' + (kind ? ' ' + kind : ''); d.dataset.t = txt; d.textContent = txt; box.append(d); }
  while (box.children.length > 4) box.firstElementChild.remove();
  lift(); requestAnimationFrame(lift);
  if (!box._w) box._w = setInterval(() => { if (box.children.length) lift(); else { clearInterval(box._w); box._w = 0; } }, 100);
  d._t = setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 350); }, ms);
}
// réponses d'un petit QCM posé dans une fenêtre : la même allure que dans les exercices (classe « opt »)
export const optBtns = L => L.map(s => ({ html: s.split(/([ក-៿][ក-៿ ]*[ក-៿]|[ក-៿])/).map((p, k) => k % 2 ? `<span class="km${/[A-Za-z]/.test(s) ? ' mx' : ''}">${esc(p)}</span>` : esc(p)).join(''), c: 'opt' }));
export function modal(html, buttons = [{ t: 'OK' }]) {
  const quiz = buttons[0]?.c === 'opt';
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal panel gold">${html}<div class="${quiz ? 'opts' : buttons.length >= 3 ? 'mbtns' : 'row wrap'}" style="margin-top:14px;justify-content:flex-end">${buttons.map((b, i) => `<button class="${quiz ? '' : 'btn '}${b.c || ''}${!quiz && buttons.length >= 3 && buttons.length % 2 && i === buttons.length - 1 ? ' wide' : ''}" data-i="${i}">${b.html ?? esc(b.t)}</button>`).join('')}</div></div>`;
    bg.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { bg.remove(); res(+b.dataset.i); } });
    document.body.append(bg);
  });
}

/* ---- Briques communes des écrans : en-tête compact, onglets, tuiles ---- */
export const segHTML = (attr, cur, list, cls = '') => `<div class="seg s${list.length} ${cls}" role="tablist">${list.map(([id, t, n]) => `<button class="${cur === id ? 'on' : ''}" ${attr}="${id}">${t}${n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;
export const headCard = (ic, title, sub, { bar: b = null, col = '', help = '', right = '' } = {}) => `<div class="panel cookhead"><div class="row" style="gap:12px">${ic}<div class="grow"><b class="ctitle">${title}</b><div class="small muted">${sub}</div>${b == null ? '' : `<div class="bar" style="margin-top:6px"><i style="width:${Math.max(0, Math.min(100, b))}%${col ? `;background:${col}` : ''}"></i></div>`}</div>${right}${help ? `<button class="btn ghost small" ${help} aria-label="Explications">?</button>` : ''}</div></div>`;
export const lvlPips = (n, max) => `<span class="lpips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
// anneau de progression (missions, repos, métiers)
export const ringHTML = (p, txt, col = 'var(--gold)', size = 52) => `<span class="ring" style="--p:${Math.round(Math.max(0, Math.min(1, p)) * 100)};--rc:${col};--rs:${size}px"><b>${txt}</b></span>`;
// Le point de métier gagné, en grand : la barre du palier avance sous les yeux. from, to : avant et après ; top : plafond du moment
export const skillHTML = ({ ic, col, name, from, to, top, note = '', tier = '' }) => {
  const lo = Math.min(Math.floor(from / 75) * 75, top - 75), hi = Math.min(lo + 75, top), pc = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)), g = to - from;
  return `<div class="skg ${g > 0 ? 'up' : ''} ${tier ? 'lead' : ''}" style="--sk:${col};--a:${pc(from)}%;--b:${pc(to)}%"><span class="ski">${icon(ic, { frame: false, size: 28, color: col })}</span><div class="grow"><div class="skt"><b>${esc(name)}</b><span>${to} / ${hi < to ? top : hi}</span></div><div class="skb"><i></i></div>${note ? `<small>${note}</small>` : ''}</div>${g > 0 ? `<strong>+${g}</strong>` : ''}</div>`;
};
