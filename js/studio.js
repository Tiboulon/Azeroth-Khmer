// Studio d'enregistrement : remplacer la voix de synthèse des lettres isolées par une vraie voix.
// Les enregistrements sont gardés sur l'appareil (IndexedDB), utilisés tout de suite par l'app,
// et peuvent être exportés en un fichier .zip pour être ajoutés au dépôt.
import { esc, toast } from './core.js';

const DB = 'azk-rec', STORE = 'clips';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const s = t.objectStore(STORE); const out = fn(s); t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error); });
}
export const putClip = (text, blob) => tx('readwrite', s => s.put({ blob, type: blob.type, date: Date.now() }, text));
export const delClip = text => tx('readwrite', s => s.delete(text));
export async function allClips() {
  const d = await db();
  return new Promise((res, rej) => {
    const out = {}; const t = d.transaction(STORE, 'readonly'); const c = t.objectStore(STORE).openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); };
    c.onerror = () => rej(c.error);
  });
}

/* ---------- Enregistrement ---------- */
let rec = null, chunks = [], stream = null;
const pickType = () => ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t)) || '';
export async function startRec() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('Cet appareil ne permet pas d\'enregistrer depuis le navigateur.');
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const type = pickType();
  rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.start();
}
export function stopRec() {
  return new Promise(res => {
    if (!rec) return res(null);
    rec.onstop = () => { const blob = new Blob(chunks, { type: rec.mimeType || 'audio/mp4' }); stream.getTracks().forEach(t => t.stop()); rec = null; res(blob); };
    rec.stop();
  });
}

/* ---------- Export .zip (sans compression) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export async function makeZip(files) {   // files : [{ name, data: Uint8Array }]
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + sz;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
const extOf = type => /mp4|aac|m4a/.test(type) ? 'm4a' : /webm/.test(type) ? 'webm' : /ogg/.test(type) ? 'ogg' : 'audio';
export async function exportZip() {
  const clips = await allClips(), keys = Object.keys(clips);
  if (!keys.length) throw new Error('Aucun enregistrement à exporter.');
  const files = [], list = [];
  for (const k of keys) {
    const name = [...k].map(ch => ch.codePointAt(0).toString(16)).join('-') + '.' + extOf(clips[k].type);
    files.push({ name, data: new Uint8Array(await clips[k].blob.arrayBuffer()) });
    list.push(`${name}\t${k}`);
  }
  files.push({ name: 'liste.txt', data: new TextEncoder().encode(list.join('\n') + '\n') });
  return new File([await makeZip(files)], `enregistrements-lettres-${new Date().toISOString().slice(0, 10)}.zip`, { type: 'application/zip' });
}
export async function shareOrDownload(file) {
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: file.name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove();
  toast(`Fichier ${esc(file.name)} téléchargé.`);
}
