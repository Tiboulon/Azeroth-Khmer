// Mises à jour : l'appli s'ouvre depuis le téléphone (sw.js) ; quand une nouvelle version est prête, on la propose,
// et elle s'installe toute seule dès que l'appli passe en arrière-plan sur un menu. Jamais au milieu d'une leçon ou d'un combat.
import { sfx } from './core.js';
// ver : version affichée ; free() : vrai quand recharger ne fait rien perdre
export function watchUpdates(ver, free) {
  const sw = navigator.serviceWorker; if (!sw || window.AZ?.dev !== false) return;
  let next = null, asked = false, seen = 0;
  sw.addEventListener('controllerchange', () => { if (!asked) return; asked = false; try { sessionStorage.azkUp = Date.now(); } catch { } location.reload(); });
  const go = () => { if (!next || asked) return; asked = true; next.postMessage('go'); };
  const ask = w => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = e => r(e.data); w.postMessage('version', [m.port2]); setTimeout(() => r(null), 4000); });
  const ready = async w => {
    if (!sw.controller || w.state !== 'installed') return;
    const v = await ask(w); if (v?.build === window.AZ.build) return w.postMessage('go');   // la page est déjà à jour (toute première copie) : rien à recharger
    next = w; if (document.hidden && free()) return go();
    document.querySelector('.upbar')?.remove(); const b = document.createElement('div'); b.className = 'upbar'; b.setAttribute('role', 'status');
    b.innerHTML = `<span class="grow">Nouvelle version${v?.v && v.v !== ver ? ` ${v.v}` : ''} prête</span><button class="btn small" data-up>Installer</button><button class="upx" aria-label="Plus tard">✕</button>`;
    b.querySelector('[data-up]').onclick = () => { sfx('tap'); b.textContent = 'Installation…'; go(); }; b.querySelector('.upx').onclick = () => b.remove(); document.body.append(b);
  };
  const follow = w => { if (!w) return; if (w.state === 'installed') return ready(w); w.addEventListener('statechange', () => ready(w)); };
  sw.register('sw.js', { updateViaCache: 'none' }).then(r => {
    follow(r.waiting); follow(r.installing); r.addEventListener('updatefound', () => follow(r.installing)); seen = Date.now();
    // Ménage : le code de l'ancienne version, si le téléphone a coupé l'installation avant de l'effacer
    setTimeout(async () => { if (r.waiting || r.installing || !sw.controller || (await ask(sw.controller))?.build !== window.AZ.build) return; for (const k of await caches.keys()) if (/^azk-\d/.test(k) && !k.endsWith(window.AZ.build)) await caches.delete(k); }, 12000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (next && free()) go(); } else if (Date.now() - seen > 20 * 60000) { seen = Date.now(); r.update().catch(() => {}); } });
  }).catch(() => {});
}
