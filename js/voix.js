// Les voix gardées sur le téléphone : une seule base (IndexedDB) au lieu d'un fichier par voix.
// Avant, chacune était rangée dans le « Cache Storage » : à chaque ouverture, Safari les relisait toutes une par une
// (plus de dix secondes d'écran noir avec quelques milliers de voix). La base, elle, s'ouvre d'un coup, quel que soit son poids.
// sw.js lit la même base (mêmes noms) pour jouer les voix, en ligne ou non.
const DB = 'azk-voix', OLD = 'azk-audio'; let dbp = null, KEYS = null;
const open = () => dbp ||= new Promise((ok, ko) => {
  const r = indexedDB.open(DB, 1), t = setTimeout(() => ko(new Error('base muette')), 8000); r.onupgradeneeded = () => r.result.createObjectStore('v');
  r.onsuccess = () => { clearTimeout(t); const d = r.result; d.onversionchange = () => d.close(); d.onclose = () => { dbp = null; }; ok(d); }; r.onerror = () => { clearTimeout(t); ko(r.error); };
}).catch(e => { dbp = null; throw e; });
// L'iPhone ferme parfois la base quand l'appli passe en arrière-plan : on la rouvre et on recommence, une fois
const run = (mode, f) => once(mode, f).catch(() => { dbp = null; return once(mode, f); });
const once = async (mode, f) => { const d = await open(); return new Promise((ok, ko) => { const t = d.transaction('v', mode, mode === 'readwrite' ? { durability: 'relaxed' } : undefined), q = f(t.objectStore('v')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => ko(t.error || new Error('écriture refusée')); }); };
// Noms des voix présentes, lus une fois puis tenus à jour
export const voxKeys = async () => KEYS ||= new Set(await run('readonly', s => s.getAllKeys()));
export const voxGet = k => run('readonly', s => s.get(k));
const bare = f => f.split('?')[0];
// L : [[nom, contenu], …] en une seule écriture ; l'ancienne version d'une voix régénérée (« ?v=N ») est retirée
export async function voxPut(L) {
  if (!L.length) return; const ks = await voxKeys(), gone = []; const names = new Map(L.filter(([f]) => f.includes('?')).map(([f]) => [bare(f), f]));
  if (names.size) ks.forEach(k => { const n = names.get(bare(k)); if (n && n !== k) gone.push(k); });
  await run('readwrite', s => { L.forEach(([k, v]) => s.put(v, k)); gone.forEach(k => s.delete(k)); }); L.forEach(([k]) => ks.add(k)); gone.forEach(k => ks.delete(k));
}
// Déménagement des voix déjà téléchargées, par petits paquets : on peut fermer l'appli au milieu, il reprend la fois suivante.
export async function voxMove(want, onStep) {
  if (!('caches' in window) || !(await caches.has(OLD))) return 0;
  const c = await caches.open(OLD), all = await c.keys(), ks = await voxKeys(); let i = 0, n = 0, bad = 0;
  const name = r => { const u = new URL(r.url); return u.pathname.split('/audio/')[1] + u.search; };
  while (i < all.length) {
    try { await step(all.slice(i, i + 40)); i += 40; bad = 0; } catch (e) { if (++bad > 8) throw e; await new Promise(r => setTimeout(r, 1500)); continue; }   // coupé par le téléphone : on reprend ce paquet
    onStep?.(Math.min(i, all.length), all.length);
    if (document.hidden) await new Promise(r => setTimeout(r, 60));
  }
  await caches.delete(OLD); return n;
  async function step(L) {
    const got = await Promise.all(L.map(async r => { const f = name(r); if (ks.has(f) || !(want.has(f) || f.includes('/'))) return null;   // « / » : les musiques
      const m = await c.match(r); return m?.status === 200 ? [f, await m.arrayBuffer()] : null; }));
    const ok = got.filter(Boolean); await voxPut(ok); n += ok.length; await Promise.all(L.map(r => c.delete(r)));
  }
}
