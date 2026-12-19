#!/usr/bin/env python3
"""Égalise et normalise tous les enregistrements (audio/rec-*) du dépôt.

    python tools/normaliser_audio.py        (ffmpeg et numpy requis)

Pour chaque prise : filtre des graves parasites (< 80 Hz), silences recoupés de la même façon
(80 ms avant, 120 ms après), volume perçu aligné sur la voix de synthèse (mesure pondérée à la
façon de la norme EBU R128), crêtes tenues sous -1 dB par un limiteur doux, puis export MP3 mono 24 kHz.
Chaque fichier reçoit un nom neuf (les téléphones ne gardent pas l'ancien en cache) et le
manifeste est mis à jour.
"""
import hashlib, json, os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
SR = 24000

def decode(path, filt=None):
    cmd = ["ffmpeg", "-loglevel", "error", "-i", path] + (["-af", filt] if filt else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()

def frames(x, W=240):
    n = len(x) // W
    return np.sqrt((x[:n * W].reshape(n, W) ** 2).mean(1)) if n else np.zeros(1)

def loud(x):
    """Niveau perçu : RMS des passages parlés, signal pondéré (graves atténués, aigus accentués)."""
    r = frames(x); thr = max(r.max() * 0.1, 1e-4); act = r[r > thr]
    return float(np.sqrt((act ** 2).mean())) if len(act) else 0.0

KW = "highpass=f=100,treble=g=4:f=1500"

def target_level(manifest):
    tts = sorted({v.split("?")[0] for k, v in manifest.items() if k.startswith("f|") and not v.startswith("rec-") and len(k) <= 8})[:80]
    vals = [loud(decode(os.path.join(AUDIO, f), KW)) for f in tts if os.path.exists(os.path.join(AUDIO, f))]
    return float(np.median(vals))

def process(path, target):
    x = decode(path, "highpass=f=80")
    x -= x.mean()
    r = frames(x); thr = max(r.max() * 0.08, 0.004)
    on = np.where(r > thr)[0]
    if not len(on):
        return None
    s0 = max(0, (on[0] - 8) * 240); s1 = min(len(x), (on[-1] + 14) * 240)
    seg = x[s0:s1]
    kw = decode_array(seg)
    g = target / max(loud(kw), 1e-6)
    g = min(g, 4.0)
    seg = limit(seg * g)
    f = int(SR * 0.01); ramp = np.linspace(0, 1, f, dtype=np.float32)
    seg[:f] *= ramp; seg[-f:] *= ramp[::-1]
    return np.concatenate([np.zeros(int(SR * 0.08), np.float32), seg, np.zeros(int(SR * 0.12), np.float32)]), g

def decode_array(a):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", KW, "-f", "f32le", "-"],
                       input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)

def limit(a):
    """Limiteur doux : les crêtes isolées sont tenues sous -1 dB sans baisser tout le reste."""
    if np.abs(a).max() <= 0.89:
        return a
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", "alimiter=limit=0.85:attack=3:release=60:level=false", "-f", "f32le", "-"],
                       input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()

def encode(a, out):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-b:a", "48k", out], input=a.astype(np.float32).tobytes(), check=True)

def main():
    mpath = os.path.join(AUDIO, "manifest.json")
    m = json.load(open(mpath, encoding="utf-8"))
    target = target_level(m)
    print(f"Niveau cible (médiane de la voix de synthèse) : {target:.4f}")
    files = sorted({v for v in m.values() if v.startswith("rec-")})
    rename = {}
    for f in files:
        src = os.path.join(AUDIO, f)
        if not os.path.exists(src):
            print("  absent :", f); continue
        res = process(src, target)
        if res is None:
            print("  silencieux, laissé tel quel :", f); continue
        a, g = res
        code = f[4:].rsplit(".", 1)[0].rsplit("-", 1)[0] if len(f[4:].rsplit(".", 1)[0].rsplit("-", 1)[-1]) == 6 else f[4:].rsplit(".", 1)[0]
        tag = hashlib.sha1(a.tobytes()).hexdigest()[:6]
        new = f"rec-{code}-{tag}.mp3"
        encode(a, os.path.join(AUDIO, new))
        rename[f] = new
        print(f"  {f}  →  {new}  (gain ×{g:.2f})")
    for k, v in m.items():
        if v in rename:
            m[k] = rename[v]
    json.dump(m, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    for old, new in rename.items():
        if old != new and os.path.exists(os.path.join(AUDIO, old)):
            os.remove(os.path.join(AUDIO, old))
    print(f"{len(rename)} prise(s) normalisée(s).")

if __name__ == "__main__":
    main()
