// Premiers pas d'un nouvel arrivant (v0.107) : installer l'app au bon moment, garder une copie de son héros, signaler un problème.
// À savoir : sur iPhone, l'app posée sur l'écran d'accueil a sa propre mémoire, séparée de Safari. Il faut donc l'installer AVANT de créer son héros.
// Dans Safari, un héros peut être effacé après sept jours sans visite. Sur Android, l'app et le navigateur partagent la même mémoire.
import { D, me, levelOf, saveLocal } from './game.js';
import { icon } from './icons.js';
import { $, $$, esc, modal, toast, sfx, encodeHearth } from './core.js';
let UI = {}; export const setStartUI = u => { UI = u; };

/* ---------- Où tourne l'app ? ---------- */
export function env(ua = navigator.userAgent) {
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const app = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  // navigateur intégré à une autre app (Messenger, Instagram, TikTok…) : sa mémoire n'est ni celle de Safari ni celle de Chrome
  const inside = !app && (/FBAN|FBAV|FB_IAB|Instagram|Messenger|\bLine\/|MicroMessenger|Snapchat|musical_ly|BytedanceWebview|TikTok|LinkedInApp|Twitter/i.test(ua) || (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua)));
  return { ios, android, app, inside };
}
let askInstall = null;   // Android : la vraie fenêtre d'installation du navigateur
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; });
const KEY = 'azk-start', seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, mark = k => { try { localStorage.setItem(KEY, JSON.stringify({ ...seen(), [k]: 1 })); } catch { } };
const steps = L => `<ol class="inst">${L.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`;
const share = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>`;
const IOS = [`Touche <b>Partager</b> ${share}. S'il n'est pas visible, touche d'abord <b>•••</b>.`, 'Choisis <b>Sur l\'écran d\'accueil</b> (descends dans la liste si besoin), puis <b>Ajouter</b>.'];
const ANDROID = ['Touche le menu <b>⋮</b> du navigateur.', 'Choisis <b>Installer l\'application</b> ou <b>Ajouter à l\'écran d\'accueil</b>.'];
const LINK = () => location.origin + location.pathname;
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch { return false; } }

/* ---------- Écran des personnages : avant de créer un héros ---------- */
export function startCard(n, e = env()) {
  if (e.app) return '';
  if (e.inside) return `<div class="panel stcard inapp"><h3>⚠️ Ouvre d'abord ${e.ios ? 'Safari' : 'ton navigateur'}</h3><p class="small">Cette page est ouverte à l'intérieur d'une autre app. Un héros créé ici y resterait enfermé.</p>${steps([e.ios ? 'Touche <b>•••</b> ou la boussole, puis <b>Ouvrir dans Safari</b>.' : 'Touche <b>⋮</b>, puis <b>Ouvrir dans Chrome</b> ou <b>Ouvrir dans le navigateur</b>.'])}<button class="btn ghost block small" data-stlink>Copier le lien</button></div>`;
  if (e.ios && !n) return `<div class="panel stcard"><h3>${icon('w_orb', { frame: false, size: 22, color: '#9fd0ff' })} Commence par installer l'app</h3>${steps([...IOS, 'Ouvre l\'icône Azeroth, et crée ton héros là-bas.'])}<p class="small muted">Sur iPhone, c'est le moyen de garder ton héros : Safari peut l'effacer après une semaine sans jouer.</p></div>`;
  return '';
}
export const wireStart = () => $('[data-stlink]')?.addEventListener('click', async () => { if (!await copy(LINK(), 'Lien copié.')) modal(`<h2>Le lien</h2><textarea class="code" readonly>${esc(LINK())}</textarea>`, [{ t: 'Fermer' }]); });

/* ---------- Après une quête : une fenêtre au plus, et une seule fois ---------- */
const calm = () => !document.querySelector('.modal-bg,.clash,.gaunt,.rv') && !document.body.classList.contains('in-run');
export async function startHints(c, e = env()) {
  if (!c || !calm()) return; const s = seen(), lv = levelOf(c.xp).level;
  navigator.storage?.persist?.().catch(() => { });
  if (!e.app && (e.ios || e.android) && !s.inst) { mark('inst'); return e.ios ? iosKeep(c) : androidKeep(); }
  // une copie du héros : au niveau 5, puis tous les dix niveaux
  if (lv >= 5 && lv >= (c.bkLv ? c.bkLv + 10 : 5)) {
    c.bkLv = lv; saveLocal();
    const r = await modal(`<div class="center">${icon('w_orb', { size: 68, color: '#9fd0ff' })}</div><h2 class="center">Une copie de ton héros</h2><p>${esc(c.name)} n'existe que sur cet appareil. Sa pierre de foyer est un code qui le contient tout entier : garde-le dans tes notes, il te le rendra si tu changes de téléphone.</p>`, [{ t: 'Plus tard', c: 'ghost' }, { t: 'Copier mon code' }]);
    if (r === 1) await giveCode(c);
  }
}
export async function giveCode(c) {
  const code = await encodeHearth(c); c.lastBackup = new Date().toLocaleDateString('fr-FR'); c.bkLv = levelOf(c.xp).level; saveLocal();
  if (await copy(code, 'Code copié. Colle-le dans tes notes.')) return true;
  await modal(`<h2>Pierre de foyer</h2><p class="small">Sélectionne tout le code et copie-le.</p><textarea class="code" readonly onfocus="this.select()">${esc(code)}</textarea>`, [{ t: 'Fermer' }]); return true;
}
async function iosKeep(c) {
  const r = await modal(`<div class="center">${icon('w_orb', { size: 68, color: '#9fd0ff' })}</div><h2 class="center">Garde ton héros</h2><p>Tu joues dans le navigateur, qui peut effacer ${esc(c.name)} après une semaine sans visite. Installée sur ton écran d'accueil, l'app le garde bien mieux.</p>${steps(['Copie ton code avec le bouton ci-dessous.', ...IOS, 'Ouvre l\'icône Azeroth, touche <b>Restaurer avec un code</b> et colle.'])}`, [{ t: 'Plus tard', c: 'ghost' }, { t: 'Copier mon code' }]);
  if (r === 1) await giveCode(c);
}
async function androidKeep() {
  const r = await modal(`<div class="center"><img src="icons/logo-192.png" width="76" height="76" alt="" style="border-radius:18px"></div><h2 class="center">Installe l'app</h2><p>Elle s'ouvre alors en plein écran, comme un vrai jeu, et ton héros est mieux protégé. Tu retrouveras ta partie telle quelle.</p>${askInstall ? '' : steps(ANDROID)}`, askInstall ? [{ t: 'Plus tard', c: 'ghost' }, { t: 'Installer' }] : [{ t: 'Compris' }]);
  if (r === 1 && askInstall) { const p = askInstall; askInstall = null; try { await p.prompt(); } catch { } }
}

/* ---------- Signaler un problème ---------- */
const errs = []; const keep = m => { errs.push(String(m).slice(0, 160)); if (errs.length > 3) errs.shift(); };
addEventListener('error', e => e.message && keep(e.message)); addEventListener('unhandledrejection', e => keep(e.reason?.message || e.reason));
const device = () => { const u = navigator.userAgent, e = env(); return `${(u.match(/iPhone OS [\d_]+|CPU OS [\d_]+|Android [\d.]+|Windows NT [\d.]+|Mac OS X [\d_]+/) || ['?'])[0].replace(/_/g, '.')} · ${(u.match(/CriOS\/\d+|FxiOS\/\d+|EdgA?\/\d+|SamsungBrowser\/\d+|Firefox\/\d+|Chrome\/\d+|Version\/[\d.]+/) || ['?'])[0]}${e.app ? ' · app installée' : ''} · ${innerWidth}×${innerHeight}`; };
// La question à l'écran (ou la dernière jouée) : sa clé, son texte et la réponse attendue
function lastQ() { const it = globalThis.__azkItem; if (!it) return ''; const t = [it.q, it.say, it.line, it.fr].filter(x => typeof x === 'string').slice(0, 2).join(' / ') || JSON.stringify(it.pairs || it.words || '').slice(0, 160); return `${it.key || '?'} (${it.t}) ${t}${it.a ? ` → ${it.a}` : ''}`.slice(0, 260); }
export async function reportView(where) {
  const c = me(), h = where || $('.modal h2')?.textContent || $('#app h2')?.textContent || 'accueil';
  const info = [`Azeroth Khmer ${D.changelog?.[0]?.v || ''}`, `Écran : ${h.trim()}`, c && `Héros : ${UI.hero(c)}, niveau ${levelOf(c.xp).level}, prononciation ${c.opts.translit ? 'affichée' : 'cachée'}`, lastQ() && `Question : ${lastQ()}`, `Appareil : ${device()}`, errs.length && `Erreurs : ${errs.join(' | ')}`].filter(Boolean).join('\n');
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal panel gold"><h2>Signaler un problème</h2><p class="small">Un mot khmer qui sonne faux, une réponse refusée à tort, un écran bloqué ? Raconte en une phrase.</p><textarea class="inp rpt" rows="3" placeholder="Que s'est-il passé ?" aria-label="Que s'est-il passé ?"></textarea>
      <details class="small"><summary>Ce qui part avec ton message</summary><pre class="rinfo" data-notr>${esc(info)}</pre></details><p class="small muted">Envoie-le à la personne qui t'a fait connaître l'app. Une capture d'écran aide beaucoup.</p>
      <div class="row wrap" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" data-x>Annuler</button><button class="btn" data-ok>${navigator.share ? 'Envoyer' : 'Copier le message'}</button></div></div>`;
    const end = v => { bg.remove(); res(v); }; $('[data-x]', bg).onclick = () => end(0);
    $('[data-ok]', bg).onclick = async () => {
      const text = `${$('.rpt', bg).value.trim() || '(sans description)'}\n\n${info}`; sfx('tap');
      if (navigator.share) { try { await navigator.share({ title: 'Azeroth Khmer', text }); return end(1); } catch (e) { if (e.name === 'AbortError') return; } }
      if (await copy(text, 'Message copié : colle-le dans une conversation.')) return end(1);
      const p = $('.rinfo', bg); p.textContent = text; $('details', bg).open = true; toast('Sélectionne le texte et copie-le.');
    };
    document.body.append(bg);
  });
}
