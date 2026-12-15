import { audioCtx, sfxBus, voiceState, voiceVolume } from './audio.js';
// Outils partagés : DOM, khmer, audio, sauvegarde, hasard
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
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
// Ordre canonique : souscrites (្រ en dernier), puis ៉ ៊, puis voyelle, puis signes finaux (ំ ះ ់ …)
function canonMarks(seq) {
  const parts = seq.match(/្[ក-ឳ]|[ា-៑]/g);
  const rank = p => p[0] === '្' ? (p === '្រ' ? 1 : 0) : /[៉៊]/.test(p) ? 2 : /[ា-ៅ]/.test(p) ? 3 : 4;
  return parts.map((p, i) => [rank(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).join('');
}

// Comparaison tolérante pour les voyelles indépendantes, que les claviers composent de façons différentes
// (ex. ឪ tapé ឧ + signe) : on ramène chaque voyelle indépendante à sa forme de base et on ignore les signes.
const IND = { 'ឦ': 'ឥ', 'ឪ': 'ឧ', 'ឩ': 'ឧ', 'ឨ': 'ឧ', 'ឳ': 'ឱ', 'ឲ': 'ឱ', 'ឰ': 'ឯ', 'ឤ': 'អា', 'ឣ': 'អ' };
export function looseKm(s) {
  return normKm(s).replace(/[ឣ-ឳ]/g, c => IND[c] || c).replace(/[៉-៑]/g, '');
}

let TR = {};
let TR_KEYS = [];
export function setTranslit(map) { TR = map; TR_KEYS = Object.keys(map).sort((a, b) => b.length - a.length); }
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
// Translittération par plus long mot connu ; les segments inconnus restent tels quels.
export function translit(s) {
  if (!s || !isKm(s)) return '';
  let out = [], i = 0, unk = '';
  const t = expandRepeat(s).replace(/[​\s]/g, '');
  while (i < t.length) {
    // Chiffres khmers : ៨០០០ → 8000
    if (/[០-៩]/.test(t[i])) { if (unk) { out.push('…'); unk = ''; } let n = ''; while (i < t.length && /[០-៩]/.test(t[i])) n += t.charCodeAt(i++) - 0x17E0; out.push(n); continue; }
    const k = TR_KEYS.find(k => t.startsWith(k, i));
    if (k) { if (unk) { out.push('…'); unk = ''; } out.push(TR[k]); i += k.length; }
    else {
      const ch = t[i];
      // ponctuation khmère : ។ point, ៖ deux-points (ៗ est déjà développé par expandRepeat)
      if (ch === '។' || ch === '៖') { if (unk) { out.push('…'); unk = ''; } out.push(ch === '។' ? '.' : ':'); }
      else if (/[ក-៿]/.test(ch)) unk += ch; else { if (unk) { out.push('…'); unk = ''; } if (ch.trim()) out.push(ch); }
      i++;
    }
  }
  if (unk) out.push('…');
  return out.join(' ').replace(/ ([?!.,:])/g, '$1');
}

/* ---------- Audio ---------- */
let MANIFEST = null;
let CUSTOM = {};   // enregistrements faits sur l'appareil (studio) : texte → URL
export function setCustomAudio(map) { CUSTOM = map || {}; }
let player = null;
// Liste des voix : trois essais ; si elle reste introuvable (réseau, mise à jour en cours), on réessaie en fond
// toutes les 20 s, sinon toutes les voix passeraient pour « pas encore générées » jusqu'au redémarrage de l'appli
let manRetry = null;
export async function loadAudioManifest() {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch('audio/manifest.json', { cache: 'no-cache' }); if (r.ok) { const m = await r.json(); if (m && Object.keys(m).length) { MANIFEST = m; clearTimeout(manRetry); manRetry = null; return; } } } catch { }
    await new Promise(r => setTimeout(r, 700 * (i + 1)));
  }
  if (!MANIFEST || !Object.keys(MANIFEST).length) { MANIFEST = MANIFEST || {}; clearTimeout(manRetry); manRetry = setTimeout(loadAudioManifest, 20000); }
}
// Même nettoyage que tools/gen_audio.py : seuls le khmer et les espaces comptent
const cleanKm = s => String(s ?? '').replace(/[^ក-៿​\s]/g, '').replace(/\s+/g, ' ').trim();
export function hasAudio(text, voice = 'f') { text = cleanKm(text); return !!CUSTOM[text] || !!(MANIFEST && (MANIFEST[voice + '|' + text] || MANIFEST['f|' + text] || MANIFEST['m|' + text])); }
// Joue un texte khmer. Renvoie false si aucun audio n'existe encore.
// Précharge les sons d'une session : le service worker les met en cache, la lecture devient instantanée
const PREF = new Set();
export function prefetchAudio(texts) {
  if (!MANIFEST) return;
  const urls = [];
  texts.forEach(t => { t = cleanKm(t); if (!t || (CUSTOM[t] && !(MANIFEST['f|' + t] || '').startsWith('rec-'))) return; const f = MANIFEST['f|' + t] || MANIFEST['m|' + t]; if (f && !PREF.has(f)) { PREF.add(f); urls.push('audio/' + f); } });
  let i = 0; const next = () => { if (i >= urls.length) return; fetch(urls[i++]).catch(() => {}).finally(next); };
  next(); next(); // deux à la fois, pour ne pas encombrer le réseau
}
// Lecture enchaînée (cartes de groupe, panneau de l'alphabet) : toute autre lecture l'interrompt
let seqTok = 0;
// Lecteur de la voix : la musique s'efface pendant qu'elle parle (audio.js)
function newPlayer() {
  player = new Audio();
  player.addEventListener('play', () => { player.volume = voiceVolume(); voiceState(true); });
  ['ended', 'pause', 'error'].forEach(e => player.addEventListener(e, () => voiceState(false)));
}
export function speakSeq(list, onStep, { slow = false } = {}) {
  const tok = ++seqTok; let i = 0;
  const next = () => {
    if (tok !== seqTok) { onStep?.(-1); return; }
    if (i >= list.length) { onStep?.(-1); return; }
    const k = i++; onStep?.(k);
    const e = list[k], ok = Array.isArray(e) ? say1(e[0], { voice: e[1] || 'f', slow }) : say1(e, { slow });   // [texte, voix] pour une conversation
    let fired = false;
    const go = () => { if (fired) return; fired = true; player?.removeEventListener('ended', go); setTimeout(next, 380); };
    if (ok && player && !player.paused) player.addEventListener('ended', go);
    setTimeout(go, ok ? 2600 : 500);
  };
  next();
  return () => { if (tok === seqTok) { seqTok++; onStep?.(-1); } };
}
export function speak(text, opts) { seqTok++; return say1(text, opts); }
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
// Voix synthétique : une dent de scie passée dans des formants (« ah », « o »…), pour les cris de bataille
function voice(A, out, t, f, { dur = .5, vol = .06, to = null, form = [[700, 1], [1150, .6], [2600, .2]], vib = 5.5, depth = .03, att = .04 } = {}) {
  const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = vib; lg.gain.value = f * depth; l.connect(lg).connect(o.frequency);
  const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(out);
  form.forEach(([ff, a]) => { const bp = A.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 7; const fg = A.createGain(); fg.gain.value = a * 4; o.connect(bp).connect(fg).connect(g); });
  [o, l].forEach(x => { x.start(t); x.stop(t + dur + .05); });
}
const rnd = (a, b) => a + Math.random() * (b - a);
const FX = {
  ok: (A, o, t) => { tone(A, o, t, 784, { partials: RONEAT, dur: .35 }); tone(A, o, t + .07, 1046, { partials: RONEAT, dur: .4, vol: .1 }); },
  ko: (A, o, t) => { tone(A, o, t, 220, { type: 'sawtooth', dur: .18, vol: .07, to: 150 }); hiss(A, o, t, { dur: .12, vol: .05, f: 400 }); },
  hit: (A, o, t) => { tone(A, o, t, 140, { type: 'sine', dur: .25, vol: .25, to: 55 }); hiss(A, o, t, { dur: .1, vol: .12, f: 900, type: 'lowpass' }); },
  crit: (A, o, t) => { FX.hit(A, o, t); tone(A, o, t + .02, 1568, { partials: BELL, dur: .5, vol: .09 }); hiss(A, o, t, { dur: .18, vol: .1, f: 3500, q: .7, to: 800 }); },
  assault: (A, o, t) => { [0, .16].forEach((d, i) => tone(A, o, t + d, i ? 165 : 147, { type: 'sawtooth', dur: .45, vol: .06, att: .06, partials: [[1, 1], [2, .35], [3, .15]] })); },
  shield: (A, o, t) => { [1046, 1318, 1568, 2093].forEach((f, i) => tone(A, o, t + i * .04, f, { partials: BELL, dur: .6, vol: .05 })); hiss(A, o, t, { dur: .5, vol: .04, f: 5000, q: 2 }); },
  heal: (A, o, t) => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(A, o, t + i * .07, f, { type: 'sine', dur: .6, vol: .07 })); },
  fire: (A, o, t) => { hiss(A, o, t, { dur: .7, vol: .2, f: 300, to: 2500, q: .6 }); tone(A, o, t, 90, { type: 'sine', dur: .6, vol: .15, to: 45 }); },
  frost: (A, o, t) => { [2093, 2637, 3136].forEach((f, i) => tone(A, o, t + i * .05, f, { partials: BELL, dur: .7, vol: .05 })); hiss(A, o, t, { dur: .6, vol: .06, f: 6000, q: 3 }); },
  shadow: (A, o, t) => { tone(A, o, t, 110, { type: 'sawtooth', dur: .8, vol: .06, to: 70, att: .1 }); hiss(A, o, t, { dur: .8, vol: .07, f: 600, to: 200, q: 4 }); },
  totem: (A, o, t) => { [0, .12].forEach(d => tone(A, o, t + d, 98, { type: 'sine', dur: .35, vol: .25, to: 60 })); tone(A, o, t + .25, 392, { partials: RONEAT, dur: .5, vol: .1 }); },
  spell: (A, o, t) => { [659, 880, 1175].forEach((f, i) => tone(A, o, t + i * .05, f, { partials: RONEAT, dur: .5, vol: .08 })); hiss(A, o, t, { dur: .4, vol: .05, f: 2500, to: 5000, q: 1.5 }); },
  gong: (A, o, t) => { tone(A, o, t, 98, { type: 'sine', dur: 2.6, vol: .25, att: .005, partials: [[1, 1], [1.47, .5], [2.09, .3], [2.56, .2]] }); },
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
  clash: (A, o, t) => { tone(A, o, t, rnd(950, 1500), { type: 'sine', partials: STEEL, dur: rnd(.25, .4), vol: .05, att: .002 }); hiss(A, o, t, { dur: .07, vol: .09, f: 5000, type: 'highpass' }); tone(A, o, t, 170, { type: 'sine', dur: .1, vol: .08, to: 90 }); },
  whoosh: (A, o, t) => { hiss(A, o, t, { dur: .32, vol: .12, f: 350, to: 3200, q: 1.4 }); },
  bash: (A, o, t) => { tone(A, o, t, 95, { type: 'sine', dur: .35, vol: .3, to: 40 }); hiss(A, o, t, { dur: .15, vol: .14, f: 700, type: 'lowpass' }); FX.clash(A, o, t + .01); },
  cry: (A, o, t) => { const f = rnd(190, 290); voice(A, o, t, f, { dur: .7, vol: .05, to: f * .55, form: [[650, 1], [1100, .6], [2500, .2]] }); FX.hit(A, o, t + .55); },
  roar: (A, o, t) => { [118, 139, 157, 176, 205].forEach((f, i) => voice(A, o, t + rnd(0, .14), f * rnd(.97, 1.03), { dur: 1.1, vol: .028, to: f * 1.12, form: i % 2 ? [[620, 1], [1000, .5], [2400, .15]] : [[720, 1], [1200, .6], [2600, .2]], vib: rnd(4, 6.5) })); hiss(A, o, t, { dur: 1.1, vol: .06, f: 900, q: .7 }); },
  cheer: (A, o, t) => { [165, 196, 220, 247].forEach(f => voice(A, o, t + rnd(0, .1), f, { dur: .55, vol: .028, to: f * 1.25, form: [[800, 1], [1300, .6], [2700, .2]] })); [0, .6].forEach(d => [165, 196, 220, 247].forEach(f => voice(A, o, t + d + .5 + rnd(0, .08), f * 1.1, { dur: .45, vol: .022, form: [[800, 1], [1300, .6], [2700, .2]] }))); FX.win(A, o, t + .2); },
  horn: (A, o, t) => { [[0, 110, .7], [.62, 165, 1.1]].forEach(([d, f, du]) => tone(A, o, t + d, f, { type: 'sawtooth', dur: du, vol: .05, att: .12, partials: [[1, 1], [2, .35], [3, .12]] })); },
  sheep: (A, o, t) => { voice(A, o, t, 420, { dur: .6, vol: .05, to: 360, vib: 24, depth: .09, form: [[900, 1], [1400, .7], [2800, .2]] }); FX.spell(A, o, t); }
};
export function sfx(kind, delay = 0, pan = 0) {
  try {
    const A = audioCtx(); if (!A) return;
    let out = sfxBus(); if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; p.connect(out); out = p; }
    (FX[kind] || FX.ok)(A, out, A.currentTime + .005 + delay);
  } catch { }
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
export function toast(html, ms = 2600) {
  const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html;
  $('#toasts').append(d); setTimeout(() => d.remove(), ms);
}
export function floatText(txt, kind) { const d = document.createElement('div'); d.className = 'float' + (kind ? ' ' + kind : ''); d.textContent = txt; document.body.append(d); setTimeout(() => d.remove(), 1000); }
export function modal(html, buttons = [{ t: 'OK' }]) {
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal panel gold">${html}<div class="row wrap" style="margin-top:14px;justify-content:flex-end">${buttons.map((b, i) => `<button class="btn ${b.c || ''}" data-i="${i}">${esc(b.t)}</button>`).join('')}</div></div>`;
    bg.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { bg.remove(); res(+b.dataset.i); } });
    document.body.append(bg);
  });
}
