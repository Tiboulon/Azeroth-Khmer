// Filet de la translittération : quand elle est active, tout passage khmer affiché sans sa prononciation à côté la reçoit
// juste après lui, entre parenthèses. Un joueur qui ne lit pas le khmer ne tombe ainsi jamais sur un mot muet,
// où qu'il soit (fiche de grammaire, titre, consigne, bouton, message…). Les écrans qui ont leur propre translittération
// (kmHTML dans js/ex.js) ne changent pas : le filet ne complète que les manques.
import { translit } from './core.js';

const RUN = /[ក-៓៝០-៩\u200b][ក-៓៝០-៩\u200b ]*(?:[!?។៖,]+ ?[ក-៓៝០-៩\u200b][ក-៓៝០-៩\u200b ]*)*[!?។]?/g, HAS = /[ក-៓០-៩]/;
// jamais dans l'alphabet, l'écriture, un exercice qui demande de lire (data-notr) ou une prononciation déjà donnée
const SKIP = '.tr, .trq, script, style, svg, .syl, .abc:not(.grim):not(.sheet), .ab, .gl, .big-letter, .wover, [data-wpad], [data-notr], .crun';
const norm = s => s.toLowerCase().replace(/[()«»\s·.,:!?…]+/g, ' ').trim();
let on = false;

// La prononciation est-elle déjà là ? On regarde les textes .tr autour, en remontant de quelques blocs.
function given(p, head, all) {
  for (let i = 0, a = p; i < 4 && a && a !== document.body && a.id !== 'app' && a.id !== 'ex'; i++, a = a.parentElement) {
    const L = a.querySelectorAll('.tr, .trq, .ltr'); if (L.length > 40) return false;
    for (const x of L) if (` ${norm(x.textContent)} `.includes(` ${i > 2 ? all : head} `)) return true;   // mots entiers ; loin du mot, on exige toute la prononciation
    if (a.tagName === 'BUTTON') return false;   // un bouton porte sa propre prononciation
  }
  return false;
}
function fill(root) {
  if (!root || !on || !root.isConnected) return;
  if (root.closest?.(SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) if (HAS.test(n.nodeValue) && !n.parentElement?.closest(SKIP)) L.push(n);
  L.forEach(n => {
    const s = n.nodeValue, p = n.parentElement; if (!p) return;
    let out = null, at = 0;
    for (const m of s.matchAll(RUN)) {
      const raw = m[0].replace(/[ \u200b]+$/, ''); if (!HAS.test(raw)) continue;
      const t = translit(raw); if (!t || t.includes('…')) continue;
      const head = norm(t).split(' ').slice(0, 2).join(' ');
      if (/^\d/.test(head) && !/[ក-៓]/.test(raw) && norm(p.textContent.replace(/[ក-៿]+/g, ' ')).includes(head)) continue;
      if (given(p, head, norm(t))) continue;
      out = out || document.createDocumentFragment();
      const end = m.index + raw.length; out.append(s.slice(at, end));
      const e = document.createElement('span'); e.className = 'tr tri net'; e.textContent = ` (${t})`; out.append(e); at = end;
    }
    if (out) { out.append(s.slice(at)); n.replaceWith(out); }
  });
}
const obs = new MutationObserver(ms => {
  const S = new Set(); ms.forEach(m => m.addedNodes.forEach(n => { const e = n.nodeType === 1 ? n : n.parentElement; if (e && !e.classList?.contains('net')) S.add(e); }));
  S.forEach(e => { for (let a = e.parentElement; a; a = a.parentElement) if (S.has(a)) return; fill(e); });
  obs.takeRecords();
});
export function setTrNet(v) {
  if (!!v === on) return;
  on = !!v; obs.disconnect();
  if (on) { obs.observe(document.body, { childList: true, subtree: true }); fill(document.body); obs.takeRecords(); }
}
