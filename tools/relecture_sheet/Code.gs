/**
 * Relecture du khmer : reçoit les remarques de la page et les range dans ce tableau.
 * Ce script ne peut toucher que ce tableau, et rien d'autre dans le Drive.
 * @OnlyCurrentDoc
 */
const MAX = 5000;   // au-delà, on n'ajoute plus de lignes
const TABS = {
  'Problèmes': ['Reçu le', 'Relecteur', 'Langue', 'Sujet et page', 'Texte khmer', 'Sens voulu', 'Problème', 'Proposition', 'Statut', 'Texte corrigé', 'Note', 'Code'],
  'Lectures': ['Dernier envoi', 'Relecteur', 'Langue', 'Phrases lues', 'Problèmes cochés', 'Code']
};

// Rend l'onglet, et le crée avec ses titres la première fois
function tab(file, name) {
  let s = file.getSheetByName(name);
  if (!s) {
    s = file.insertSheet(name);
    s.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold').setBackground('#e3eeda');
    s.setFrozenRows(1);
    if (name === 'Problèmes') { s.setColumnWidths(5, 2, 300); s.setColumnWidth(8, 300); s.setColumnWidth(10, 300); }
  }
  return s;
}

function doGet() {
  return ContentService.createTextOutput('Relecture du khmer : prêt');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const x = JSON.parse(e.postData.contents);
    const file = SpreadsheetApp.getActiveSpreadsheet();
    const P = tab(file, 'Problèmes'), R = tab(file, 'Lectures');
    // du texte seulement, jamais une formule
    const t = (v, n) => { v = String(v == null ? '' : v).slice(0, n); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; };
    const who = t(x.name, 30) || 'Sans prénom', lang = x.lang === 'en' ? 'Anglais' : 'Français', id = t(x.id, 12), now = new Date();
    if (!/^[a-z0-9]{6,12}$/.test(id)) throw new Error('id');
    const codes = P.getRange(1, 12, P.getLastRow(), 1).getValues().map(r => String(r[0]));
    let n = 0;
    (x.items || []).slice(0, 60).forEach(i => {
      const code = id + '-' + t(i.h, 12), at = codes.indexOf(code) + 1;
      if (i.del) {   // case décochée après l'envoi
        if (at) P.getRange(at, 9).setValue('Annulé');
        n++; return;
      }
      const row = [now, who, lang, t(i.w, 120), t(i.a, 3000), t(i.fr, 3000), t(i.r, 120), t(i.b, 3000), 'À traiter'];
      if (at) P.getRange(at, 1, 1, 9).setValues([row]);   // remarque modifiée : même ligne
      else {
        if (codes.length > MAX) return;
        if (codes.length >= P.getMaxRows()) P.insertRowsAfter(P.getMaxRows(), 500);
        P.getRange(codes.length + 1, 1, 1, 12).setValues([[...row, '', '', code]]);
        codes.push(code);
      }
      n++;
    });
    const ids = R.getRange(1, 6, R.getLastRow(), 1).getValues().map(r => String(r[0])), k = ids.indexOf(id) + 1 || ids.length + 1;
    if (k <= 500) R.getRange(k, 1, 1, 6).setValues([[now, who, lang, Number(x.read) || 0, Number(x.bad) || 0, id]]);
    return answer({ ok: true, n });
  } catch (err) {
    return answer({ ok: false, why: String(err).slice(0, 80) });
  } finally {
    lock.releaseLock();
  }
}

function answer(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
