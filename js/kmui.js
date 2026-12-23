// Interface en khmer des modes Hardcore de la partie A2 (document de conception, onglet « Programme A2 »).
// Ces modes n'existent que dans la partie A2 : main.js n'active ce module que là (goPart, a2Mode dans game.js).
// Vocabulaire fermé : chaque libellé français connu de l'interface est remplacé à l'affichage par son khmer.
// Par défaut, seuls les textes des leçons, examens, révisions et récits passent en khmer (listes lecon, leconRx, pres) ;
// sorts, talents, stats et menus restent en français, sauf avec l'option « Tout en khmer » (c.opts.kmAll).
// Hardcore assisté : le bouton « ប្រែ » (traduire) montre le français entre parenthèses ; Hardcore : aucune traduction.
// Les textes sont dans data/kmui.json, à faire relire par un natif :
//   ui : libellé français exact → khmer ;
//   rx : [modèle, khmer] pour les libellés à nombres ou à noms. Dans le khmer : $1 = le texte capturé tel quel,
//        #1 = le nombre capturé en chiffres khmers, @1 = le mot capturé traduit par la table ui.
// Une consigne coupée par du gras ou par un nom (« Touche le mot <u>FAUX</u>… ») se traduit d'un bloc :
// son élément porte l'attribut data-ui, et c'est son texte entier qui est cherché dans ui puis rx.

let UI = {}, RX = [], LEC = new Set(), LRX = new Set(), NEAR = new Set(), ALL = false, GLOSS = {}, mode = null, onTr = null, btn = null;
// jamais dans le contenu des exercices : réponses, tuiles, documents, khmer déjà affiché, traductions
// dans un document, seul son contenu reste tel quel (lignes, titre, étiquette) : « De : » se traduit
const SKIP = '.opt, .tile, .doc p, .doct, .doclabel, .km, .tr, .frg, .lexi, .kmtr, textarea, [data-trtxt]';
const KD = '០១២៣៤៥៦៧៨៩';
const kmNum = s => String(s).replace(/\d/g, d => KD[d]);
const escH = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// les émojis sont déjà devenus des icônes (ou vont le devenir) : on compare le texte sans eux
const bare = s => s.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim().replace(/^· /, '');
// « +6 Endurance, +4 Agilité » ou « dont +88 monture · +98 Intelligence » : une liste de gains, traduite mot à mot
const LIST = /^(dont )?[+−]\d+ [^,·+−]+(?:(?:, | · )[+−]\d+ [^,·+−]+)*$/;
const listKm = t => { let ok = 0; const r = t.replace(/^dont /, 'ក្នុងនោះ ').replace(/([+−]\d+) ([^,·+−]+?)(?=, | · |$)/g, (m, n, w) => { if (UI[w]) ok++; return `${n} ${UI[w] || w}`; }); return ok ? r : null; };

export function setKmTable(t) {
  UI = t?.ui || {}; LEC = new Set(t?.lecon); LRX = new Set(t?.leconRx); NEAR = new Set(t?.pres);
  RX = (t?.rx || []).map(([re, out]) => { try { return [new RegExp(re, 'u'), out, LRX.has(re)]; } catch { return null; } }).filter(Boolean);
}

// Khmer d'un libellé : table exacte, puis modèles. html : le résultat peut garder ses balises (élément data-ui).
// el : l'élément qui porte le texte (« Continuer », « Passer »… ne passent en khmer que dans une leçon, une scène ou une fenêtre de quête)
const inLesson = el => !!el && (!!el.closest('.rv') || (document.body.classList.contains('in-run') && !!el.closest('#app,.foot') && !el.closest('.hud')) || !!el.closest('.modal-bg')?.querySelector('[data-lesson]'));
function kmOf(t, html, el) {
  let out = ALL || LEC.has(t) || (NEAR.has(t) && inLesson(el)) ? UI[t] : null;
  if (out == null && UI[t] == null) for (const [re, tpl, lec] of RX) {
    if (!ALL && !lec) continue;
    const m = t.match(re);
    if (m) { out = tpl.replace(/([$#@])(\d)/g, (_, k, i) => { const v = m[i] ?? ''; const s = k === '#' ? kmNum(v) : k === '@' ? (UI[v] || v) : v; return html ? escH(s) : s; }); break; }
  }
  if (out == null && ALL && LIST.test(t)) out = listKm(t);
  if (out == null) return null;
  return html ? out : out.replace(/<[^>]+>/g, '');
}

function apply(root) {
  if (!mode || !root) return;
  // consignes entières
  const wholes = root.matches?.('[data-ui]') ? [root] : [];
  root.querySelectorAll?.('[data-ui]').forEach(e => wholes.push(e));
  const up = root.closest?.('[data-ui]'); if (up && !wholes.includes(up)) wholes.push(up);
  wholes.forEach(el => {
    if (el.dataset.uiDone || el.closest(SKIP)) return;
    const fr = el.textContent.replace(/\s+/g, ' ').trim(), k = kmOf(bare(fr), true, el);
    if (!k) return;
    el.dataset.uiDone = '1'; el.innerHTML = k;
    if (mode === 'assist') {
      // le français de la consigne, noms et effets venus des données compris (ils sont déjà en khmer à l'écran)
      let g = bare(fr); for (const km in GLOSS) if (km.length > 3 && g.includes(km)) g = g.split(km).join(GLOSS[km]);
      const s = document.createElement('span'); s.className = 'frg'; s.textContent = ` (${g})`; el.append(s);
    }
  });
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.trim(), p = n.parentElement;
    if (!t || p?.closest(SKIP) || p?.closest('[data-ui]')) continue;
    // le libellé tel quel, sinon sans son émoji de tête (« ⚔️ Assaut dans 2 questions… »)
    let key = t, k = kmOf(t, false, p);
    if (k == null) { const b = bare(t); if (b && b !== t && n.nodeValue.includes(b)) { key = b; k = kmOf(b, false, p); } }
    if (k != null) hits.push([n, key, k]);
    // texte du jeu déjà en khmer (quêtes, histoires, questions) : en assisté, son français à côté
    else if (mode === 'assist' && GLOSS[t] && !n.nextSibling?.classList?.contains('frg')) { const s = document.createElement('span'); s.className = 'frg'; s.textContent = ` (${GLOSS[t]})`; n.after(s); }
  }
  hits.forEach(([n, t, k]) => {
    n.nodeValue = n.nodeValue.replace(t, k);
    if (mode === 'assist') { const s = document.createElement('span'); s.className = 'frg'; s.textContent = ` (${t})`; n.after(s); }
  });
  (root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder]')] : []).forEach(i => { const k = i.getAttribute?.('placeholder'); if (k && UI[k] && (ALL || LEC.has(k))) i.setAttribute('placeholder', UI[k]); });
}

const obs = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => apply(n.nodeType === 1 ? n : n.parentElement))));

function trButton() {
  btn?.remove(); btn = null; document.body.classList.remove('showfr');
  if (mode !== 'assist') return;
  btn = document.createElement('button'); btn.className = 'kmtr'; btn.textContent = 'ប្រែ'; btn.setAttribute('aria-label', 'Traduire');
  btn.onclick = () => { const on = document.body.classList.toggle('showfr'); btn.classList.toggle('on', on); if (on) onTr?.(); };
  document.body.append(btn);
}

// m : mode A2 EFFECTIF du personnage (classic, assist, hard ; nul hors de la partie A2) ; cb : appelé quand le joueur fait traduire
// gloss : khmer des données du jeu → français, pour le bouton « ប្រែ »
export function setKmUI(m, cb, gloss, all) {
  onTr = cb; GLOSS = gloss || {};
  const next = m === 'assist' || m === 'hard' ? m : null;
  if (next === mode && !!all === ALL) return;
  ALL = !!all; document.body.classList.toggle('km-all', !!next && ALL);
  mode = next;
  document.body.classList.toggle('km-assist', mode === 'assist');
  document.body.classList.toggle('km-hard', mode === 'hard');
  obs.disconnect();
  if (mode) { obs.observe(document.body, { childList: true, subtree: true }); apply(document.body); }
  trButton();
}
// traduction propre au dialogue (bouton « Traduire » sous la réplique) : compte comme une aide
document.addEventListener('click', e => { if (mode === 'assist' && e.target.closest?.('.bubble [data-tr]')) onTr?.(); }, true);
// Français d'un texte khmer calculé à l'affichage (description d'une mécanique mise à l'échelle du combat)
export function addGloss(km, fr) { if (km && fr && km !== fr) GLOSS[km] = fr; }
