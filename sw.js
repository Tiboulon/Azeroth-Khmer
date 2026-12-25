// L'appli s'ouvre depuis le téléphone, sans attendre le réseau. La nouvelle version se télécharge derrière (seulement les
// fichiers qui ont changé, vérifiés un par un), puis prend la place de l'ancienne d'un seul coup : jamais un mélange des deux.
// La page (js/update.js) choisit le bon moment. VERSION : tools/changelog.py. La liste entre les repères : tools/build.mjs.
// On n'efface que nos propres caches (azk-…) : les applis du Jardin partagent la même adresse.
const VERSION = 'azk-0.116.0';
/*<*/
const BUILD = '50e5436d1e7c';
const CORE = {
  'css/app.css': '03ee0d058a67',
  'dist/app.js': '37f3e4fb0563',
  'dist/data.json': '4a72fa3d5e0e',
  'data/changelog.json': 'c3a9f54aebf3',
  'manifest.webmanifest': 'ea57b5870162',
  'fonts/battambang-khmer-400-normal.woff2': 'f80dc2beba46',
  'fonts/kantumruy-pro-khmer-500-normal.woff2': '5dddb605758b',
  'fonts/kantumruy-pro-khmer-600-normal.woff2': 'fa0fec28bb0d',
  'fonts/kantumruy-pro-latin-500-normal.woff2': '56a30d8c8494',
  'fonts/kantumruy-pro-latin-700-normal.woff2': '5c80c9cd8445',
  'fonts/marcellus-sc-latin-400-normal.woff2': '4e13029ac01f',
  'icons/logo-180.png': '539f074aa946',
  'icons/logo-192.png': '8484242d6bdd',
  'img/logo.webp': '732fc4104f13',
  'img/bg-n.webp': 'f8b9d436d3e6',
  'img/bg-a.webp': 'c609eb3fd18e',
  'img/bg-h.webp': 'f474e4bfc876',
  'img/mounts/base-A.webp': '10afbc0d015e',
  'img/mounts/base-H.webp': '8e55efdc63fe',
  'img/race/arch.webp': '27a5feb08321',
  'img/race/bush.webp': '033263cd957a',
  'img/race/grass.webp': '262a9b5de29e',
  'img/race/jour.webp': '6401e0bcfa97',
  'img/race/lantern.webp': 'c3b4c53ad418',
  'img/race/log.webp': 'ea4ef2d8db0f',
  'img/race/nuit.webp': 'eeff3d791261',
  'img/race/palm.webp': '81a39c22633b',
  'img/race/pillar.webp': '80624263af75',
  'img/race/prasat.webp': '386071f4f2e7',
  'img/race/road.webp': '7f538348eaf8',
  'img/race/rock.webp': 'aacb74b4341e',
  'img/race/soir.webp': 'ba44100a4be3',
  'img/race/tree.webp': 'ac992f97d375',
  'index.html': 'd1be22675402'
};
const LAZY = {
  'img/mounts/angkor-A-p.webp': '7c18d6ad0546',
  'img/mounts/angkor-A.webp': '38836c2fbedd',
  'img/mounts/angkor-H-p.webp': '7c18d6ad0546',
  'img/mounts/angkor-H.webp': 'a75da511b2d8',
  'img/mounts/av-A-p.webp': '27e87ee126e7',
  'img/mounts/av-A.webp': '30c4f4ce72e9',
  'img/mounts/av-H-p.webp': 'af2a7f418599',
  'img/mounts/av-H.webp': 'a47e88d92c51',
  'img/mounts/base-A-p.webp': 'c8115d4827d1',
  'img/mounts/base-H-p.webp': '07dc9681602c',
  'img/mounts/ivory-A-p.webp': 'eee26d4e6aba',
  'img/mounts/ivory-A.webp': 'f99549b8c8b6',
  'img/mounts/ivory-H-p.webp': '9fc7009b0842',
  'img/mounts/ivory-H.webp': '066d03babb9a',
  'img/mounts/legacy-A-p.webp': 'cee1f9af035d',
  'img/mounts/legacy-A.webp': '631c8fbe837f',
  'img/mounts/legacy-H-p.webp': 'e37543799ba7',
  'img/mounts/legacy-H.webp': '5e76e8df7ae4',
  'img/mounts/mid-A-p.webp': '234c8d7f43d0',
  'img/mounts/mid-A.webp': '7ac30ece9c50',
  'img/mounts/mid-H-p.webp': '82324e241ddc',
  'img/mounts/mid-H.webp': '1f206173e101',
  'img/mounts/pinto-A-p.webp': 'ed9bdcad1a2e',
  'img/mounts/pinto-A.webp': '97b1e9ed13d3',
  'img/mounts/pinto-H-p.webp': 'c69a2332643d',
  'img/mounts/pinto-H.webp': 'd508fa37470c',
  'img/mounts/racer-A-p.webp': '03fe406e6c81',
  'img/mounts/racer-A.webp': 'd93ee8858717',
  'img/mounts/racer-H-p.webp': '49e18f024fbc',
  'img/mounts/racer-H.webp': 'e31e7e095d52',
  'img/mounts/rank-A-p.webp': 'd36c4f10729b',
  'img/mounts/rank-A.webp': '891c72e36f64',
  'img/mounts/rank-H-p.webp': 'd5a90e4d356d',
  'img/mounts/rank-H.webp': 'db969909bb36',
  'img/mounts/scarab-A-p.webp': 'c826552fc6ed',
  'img/mounts/scarab-A.webp': '91e3b97026fd',
  'img/mounts/scarab-H-p.webp': 'c826552fc6ed',
  'img/mounts/scarab-H.webp': '2ef7c2aad985',
  'img/mounts/tiger-A-p.webp': '48baab802501',
  'img/mounts/tiger-A.webp': 'b0a8f4db7d63',
  'img/mounts/tiger-H-p.webp': 'b6ed76212c8b',
  'img/mounts/tiger-H.webp': '802dba38fa25',
  'img/mounts/turtle-A-p.webp': '120699fd3de0',
  'img/mounts/turtle-A.webp': '571ba8847ed6',
  'img/mounts/turtle-H-p.webp': '120699fd3de0',
  'img/mounts/turtle-H.webp': '15c11616cc7f',
  'img/mounts/wagon-A-p.webp': '772009f7362a',
  'img/mounts/wagon-A.webp': '089f8ee937bb',
  'img/mounts/wagon-H-p.webp': '772009f7362a',
  'img/mounts/wagon-H.webp': '64d9438bd2fc',
  'img/mounts/warsteed-A-p.webp': '701fee339b2f',
  'img/mounts/warsteed-A.webp': '7199e60d5614',
  'img/mounts/warsteed-H-p.webp': '305902667101',
  'img/mounts/warsteed-H.webp': 'b3af4145ce44',
  'icons/logo-512.png': '390b4cd7287a',
  'icons/logo-masque-512.png': '8e59d137a038'
};
/*>*/
const NAME = `${VERSION}-${BUILD}`, AUDIO = 'azk-audio', LIST = '__liste', BASE = new URL('./', self.location).pathname, ALL = { ...CORE, ...LAZY };
const keep = k => k === NAME || k === AUDIO;
const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
// Un fichier n'est gardé que si son empreinte est la bonne : une copie en retard sur le serveur est redemandée, puis refusée
async function pull(p) {
  for (const cache of ['default', 'reload']) {
    const r = await fetch(p, { cache }); if (!r.ok) throw new Error(`${r.status} ${p}`);
    const b = await r.arrayBuffer(); if (await sha(b) === ALL[p]) return new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } });
  }
  throw new Error('pas encore à jour : ' + p);
}
// Ce que l'ancienne version avait déjà : liste de ses empreintes, et ses copies
async function before() {
  for (const k of (await caches.keys()).filter(k => k.startsWith('azk-') && !keep(k)).reverse()) { const c = await caches.open(k), l = await c.match(LIST); if (l) return { c, l: await l.json() }; }
  return { l: {} };
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), old = await before();
  const one = async (p, must) => { if (await c.match(p)) return; const had = old.l[p] === ALL[p] && await old.c.match(p); if (had) return c.put(p, had); if (must) await c.put(p, await pull(p)); };
  await Promise.all([...Object.keys(CORE).map(p => one(p, true)), ...Object.keys(LAZY).map(p => one(p, false))]);
  await c.put(LIST, new Response(JSON.stringify(ALL)));
  if (!self.registration.active) self.skipWaiting();   // première visite : rien à remplacer
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('azk-') && !keep(k)) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); if (e.data === 'version') e.ports[0]?.postMessage({ v: VERSION.slice(4), build: BUILD }); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  let p = decodeURI(url.pathname.slice(BASE.length)); if (e.request.mode === 'navigate' && p === '') p = 'index.html';
  // Liste des voix : la page garde sa propre copie (js/core.js) et ne demande ici que les nouveautés
  if (p === 'audio/manifest.json') {
    e.respondWith(caches.open(AUDIO).then(c => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put('audio/manifest.json', r.clone()); return r.ok ? r : c.match('audio/manifest.json').then(m => m || r); }).catch(() => c.match('audio/manifest.json'))));
    return;
  }
  if (p.startsWith('audio/')) {
    // Cache d'abord (hors ligne). Une voix régénérée garde son nom de fichier mais reçoit « ?v=N » dans le manifeste
    // (tools/gen_audio.py) : nouvelle adresse, donc nouvelle copie, et l'ancienne version est retirée du cache.
    e.respondWith(caches.open(AUDIO).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => {
      if (r.status === 200) {
        c.put(e.request, r.clone()).catch(() => {});
        if (url.search) c.keys(e.request, { ignoreSearch: true }).then(ks => ks.forEach(k => { if (k.url !== e.request.url) c.delete(k); })).catch(() => {});
      }
      return r;
    })));
    return;
  }
  // L'appli : la copie du téléphone d'abord ; ce qui manque se télécharge et se garde (?dev : les sources, sans copie)
  if (ALL[p] && !/[?&]dev/.test(url.search)) {
    e.respondWith(caches.open(NAME).then(async c => (await c.match(p)) || fetch(e.request).then(r => { if (r.status === 200) { const copy = r.clone(); copy.clone().arrayBuffer().then(sha).then(h => { if (h === ALL[p]) c.put(p, copy); }).catch(() => {}); } return r; })));
    return;
  }
  // Le reste (page de relecture, sources) : réseau d'abord, copie en secours hors ligne
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await caches.match('index.html')) || Response.error()));
});
