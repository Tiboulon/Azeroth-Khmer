// Interface en khmer des modes Hardcore de la partie A2 (document de conception, onglet « Programme A2 »).
// Vocabulaire fermé : chaque libellé français connu de l'interface est remplacé à l'affichage par son khmer.
// Hardcore assisté : le bouton « ប្រែ » (traduire) montre le français entre parenthèses ; Hardcore : aucune traduction.
// Les textes sont dans data/kmui.json (une ligne par libellé, à faire relire par un natif).

let UI = {}, GLOSS = {}, mode = null, onTr = null, btn = null;
// jamais dans le contenu des exercices : réponses, tuiles, documents, khmer déjà affiché, traductions
const SKIP = '.opt, .tile, .doc, .km, .tr, .frg, .lexi, .kmtr, textarea, [data-trtxt]';

export function setKmTable(t) { UI = t?.ui || {}; }

function apply(root) {
  if (!mode || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.trim();
    if (!t || n.parentElement?.closest(SKIP)) continue;
    if (UI[t]) hits.push([n, t]);
    // texte du jeu déjà en khmer (quêtes, histoires, questions) : en assisté, son français à côté
    else if (mode === 'assist' && GLOSS[t] && !n.nextSibling?.classList?.contains('frg')) { const s = document.createElement('span'); s.className = 'frg'; s.textContent = ` (${GLOSS[t]})`; n.after(s); }
  }
  hits.forEach(([n, t]) => {
    n.nodeValue = n.nodeValue.replace(t, UI[t]);
    if (mode === 'assist') { const s = document.createElement('span'); s.className = 'frg'; s.textContent = ` (${t})`; n.after(s); }
  });
  (root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder]')] : []).forEach(i => { const k = i.getAttribute?.('placeholder'); if (k && UI[k]) i.setAttribute('placeholder', UI[k]); });
}

const obs = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => apply(n.nodeType === 1 ? n : n.parentElement))));

function trButton() {
  btn?.remove(); btn = null; document.body.classList.remove('showfr');
  if (mode !== 'assist') return;
  btn = document.createElement('button'); btn.className = 'kmtr'; btn.textContent = 'ប្រែ'; btn.setAttribute('aria-label', 'Traduire');
  btn.onclick = () => { const on = document.body.classList.toggle('showfr'); btn.classList.toggle('on', on); if (on) onTr?.(); };
  document.body.append(btn);
}

// m : mode A2 du personnage (classic, assist, hard) ; cb : appelé quand le joueur fait traduire
// gloss : khmer des données du jeu → français, pour le bouton « ប្រែ »
export function setKmUI(m, cb, gloss) {
  onTr = cb; GLOSS = gloss || {};
  const next = m === 'assist' || m === 'hard' ? m : null;
  if (next === mode) return;
  mode = next;
  document.body.classList.toggle('km-assist', mode === 'assist');
  document.body.classList.toggle('km-hard', mode === 'hard');
  obs.disconnect();
  if (mode) { obs.observe(document.body, { childList: true, subtree: true }); apply(document.body); }
  trButton();
}
// traduction propre au dialogue (lien « Traduire » sous la réplique) : compte comme une aide
document.addEventListener('click', e => { if (mode === 'assist' && e.target.closest?.('.bubble [data-tr]')) onTr?.(); }, true);
