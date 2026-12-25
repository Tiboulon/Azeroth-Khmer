// Hors ligne : le moteur et les données sont mis en cache à l'installation,
// l'audio au fil de l'écoute. Changer VERSION à chaque mise en ligne.
// On n'efface que nos propres caches (azk-…) : les applis du Jardin partagent la même adresse.
const VERSION = 'azk-0.115.0';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/main.js', 'js/kmui.js', 'js/trnet.js', 'js/core.js', 'js/audio.js', 'js/game.js', 'js/ex.js', 'js/script.js', 'js/icons.js', 'js/studio.js', 'js/pvp.js', 'js/prof.js', 'js/path.js', 'js/pace.js', 'js/start.js', 'js/mem.js', 'js/mine.js', 'js/tunnel.js', 'js/pond.js', 'js/fishart.js', 'js/kitchen.js', 'js/foodart.js', 'js/create.js', 'js/ng.js', 'js/rival.js', 'js/rvart.js', 'js/letter.js', 'js/craft.js', 'js/bastion.js', 'js/write.js', 'js/portraits.js', 'js/bgart.js', 'js/fx.js',
  'data/wow/classes.json', 'data/wow/items.json', 'data/wow/dungeons.json', 'data/wow/relics.json', 'data/wow/pvp.json', 'data/wow/bastion.json', 'data/wow/bastion4.json', 'data/wow/mine.json', 'data/wow/souls.json', 'data/wow/recruits.json', 'data/wow/themes.json', 'data/changelog.json', 'data/grammar.json', 'data/script.json', 'data/translit.json', 'data/repeat.json', 'data/wow/talents.json', 'data/wow/professions.json', 'data/wow/npcs.json', 'data/tutorial.json',
  'data/ng/ng.json', 'data/ng/story.json', 'data/ng/a1-01.json', 'data/ng/a1-02.json', 'data/ng/a1-03.json', 'data/ng/a1-04.json', 'data/ng/a1-05.json', 'data/ng/a1-06.json', 'data/ng/a1-07.json', 'data/ng/a1-08.json', 'data/ng/a1-09.json', 'data/ng/a1-10.json', 'data/ng/a2-01.json', 'data/ng/a2-02.json', 'data/ng/a2-03.json', 'data/ng/a2-04.json', 'data/ng/a2-05.json', 'data/ng/a2-06.json', 'data/ng/a2-07.json', 'data/ng/a2-08.json', 'data/ng/a2-09.json', 'data/ng/a2-10.json', 'data/ng/a2-11.json', 'data/ng/a2-12.json', 'data/units/a1-00.json', 'data/units/a1-01.json', 'data/units/a1-02.json', 'data/units/a1-03.json', 'data/units/a1-04.json', 'data/units/a1-05.json', 'data/units/a1-06.json', 'data/units/a1-07.json', 'data/units/a1-08.json', 'data/units/a1-09.json', 'data/units/a1-10.json', 'data/units/a2-01.json', 'data/units/a2-02.json', 'data/units/a2-03.json', 'data/units/a2-04.json', 'data/units/a2-05.json', 'data/units/a2-06.json', 'data/units/a2-07.json', 'data/units/a2-08.json', 'data/units/a2-09.json', 'data/units/a2-10.json', 'data/units/a2-11.json', 'data/units/a2-12.json', 'data/a2.json', 'data/raids.json', 'data/heritage.json', 'data/path.json', 'data/wow/crafts.json', 'data/wow/runes.json', 'data/wow/sets.json', 'data/kmui.json', 'data/exam/a1.json', 'data/exam/a2.json', 'data/exam/preps.json', 'data/docs/a1.json', 'audio/manifest.json',
  'fonts/kantumruy-pro-khmer-500-normal.woff2', 'fonts/kantumruy-pro-khmer-600-normal.woff2',
  'fonts/kantumruy-pro-latin-500-normal.woff2', 'fonts/kantumruy-pro-latin-700-normal.woff2',
  'fonts/marcellus-sc-latin-400-normal.woff2', 'fonts/battambang-khmer-400-normal.woff2',
  'icons/logo-180.png', 'icons/logo-192.png', 'icons/logo-512.png', 'img/logo.webp', 'img/bg-n.webp', 'img/bg-a.webp', 'img/bg-h.webp', 'js/ride.js',
  'img/mounts/base-A.webp', 'img/mounts/base-H.webp', 'img/race/road.webp', 'img/race/grass.webp', 'img/race/jour.webp', 'img/race/soir.webp', 'img/race/nuit.webp', 'img/race/log.webp', 'img/race/arch.webp',
  'img/race/palm.webp', 'img/race/tree.webp', 'img/race/bush.webp', 'img/race/rock.webp', 'img/race/pillar.webp', 'img/race/prasat.webp', 'img/race/lantern.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('azk-') && k !== VERSION && k !== 'azk-audio').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Liste des voix : réseau d'abord, et une copie qui survit aux mises à jour (cache audio) si le réseau flanche
  if (url.pathname.endsWith('/audio/manifest.json')) {
    e.respondWith(caches.open('azk-audio').then(c => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put('audio/manifest.json', r.clone()); return r.ok ? r : c.match('audio/manifest.json').then(m => m || r); }).catch(() => c.match('audio/manifest.json'))));
    return;
  }
  if (url.pathname.includes('/audio/')) {
    // Cache d'abord (hors ligne). Une voix régénérée garde son nom de fichier mais reçoit « ?v=N » dans le manifeste
    // (tools/gen_audio.py) : nouvelle adresse, donc nouvelle copie, et l'ancienne version est retirée du cache.
    e.respondWith(caches.open('azk-audio').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => {
      if (r.status === 200) {
        c.put(e.request, r.clone()).catch(() => {});
        if (url.search) c.keys(e.request, { ignoreSearch: true }).then(ks => ks.forEach(k => { if (k.url !== e.request.url) c.delete(k); })).catch(() => {});
      }
      return r;
    })));
    return;
  }
  // Réseau d'abord pour avoir les mises à jour, cache en secours hors ligne
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
