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
export async function loadAudioManifest() {
  try { const r = await fetch('audio/manifest.json', { cache: 'no-cache' }); MANIFEST = r.ok ? await r.json() : {}; }
  catch { MANIFEST = {}; }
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
export function speakSeq(list, onStep) {
  const tok = ++seqTok; let i = 0;
  const next = () => {
    if (tok !== seqTok) { onStep?.(-1); return; }
    if (i >= list.length) { onStep?.(-1); return; }
    const k = i++; onStep?.(k);
    const e = list[k], ok = Array.isArray(e) ? say1(e[0], { voice: e[1] || 'f' }) : say1(e);   // [texte, voix] pour une conversation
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
    if (!player) player = new Audio();
    player.pause(); player.src = CUSTOM[text]; player.playbackRate = slow ? 0.8 : 1;
    player.play().catch(() => {});
    return true;
  }
  const f = MANIFEST && (MANIFEST[voice + '|' + text] || MANIFEST['f|' + text] || MANIFEST['m|' + text]);
  if (f) {
    if (!player) player = new Audio();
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

/* ---------- Effets sonores (synthétisés, aucun fichier) ---------- */
let AC = null;
export function sfx(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { ok: [660, 880], ko: [220, 160], win: [523, 659, 784, 1046], loot: [784, 988, 1318], lvl: [392, 523, 659, 784, 1046], hit: [140] }[kind] || [440];
    const t0 = AC.currentTime;
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'ko' || kind === 'hit' ? 'sawtooth' : 'triangle';
      o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + i * .09);
      g.gain.exponentialRampToValueAtTime(.12, t0 + i * .09 + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + i * .09 + .22);
      o.connect(g).connect(AC.destination); o.start(t0 + i * .09); o.stop(t0 + i * .09 + .25);
    });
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
