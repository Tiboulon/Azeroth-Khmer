#!/usr/bin/env python3
"""
Enregistreur des lettres, sur ordinateur.

    python tools/enregistreur.py

- Ouvre une page dans le navigateur (Chrome ou Edge) : choisis ton micro, enregistre chaque lettre
  ou importe un fichier audio (MP3, M4A, WAV, OGG…), écoute, garde.
- Chaque prise gardée est nettoyée (silences coupés, volume harmonisé), puis rangée directement
  dans audio/ et dans audio/manifest.json : elle remplace la voix de synthèse pour ce texte.
- Avec ffmpeg installé, les prises sont enregistrées en MP3 ; sinon en WAV (plus lourd, lu partout).
- Quand tu as fini : Ctrl+C dans cette fenêtre, puis Push du dépôt. Pas besoin de changer sw.js :
  chaque nouvelle prise a un nom de fichier neuf, les téléphones la récupèrent d'eux-mêmes.
Aucune dépendance : seulement la bibliothèque standard de Python 3.
"""
import hashlib, http.server, json, os, shutil, subprocess, sys, tempfile, threading, urllib.parse, webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
MPATH = os.path.join(AUDIO, "manifest.json")
FFMPEG = shutil.which("ffmpeg")
LOCK = threading.Lock()
SAVED = []


def load():
    return json.load(open(MPATH, encoding="utf-8")) if os.path.exists(MPATH) else {}


def dump(m):
    with open(MPATH, "w", encoding="utf-8") as fh:
        json.dump(m, fh, ensure_ascii=False, indent=0, sort_keys=True)


def is_km(t):
    return any("ក" <= ch <= "៿" for ch in t)


def drop_unused(m, name):
    """Supprime un ancien enregistrement que plus rien n'utilise (il reste dans l'historique git)."""
    if name and name.startswith("rec-") and name not in m.values():
        p = os.path.join(AUDIO, name)
        if os.path.exists(p):
            os.remove(p)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/api/info"):
            return self.reply(200, {"ffmpeg": bool(FFMPEG), "saved": len(SAVED)})
        if self.path in ("/", "/index.html"):
            self.send_response(302)
            self.send_header("Location", "/tools/enregistreur.html")
            self.end_headers()
            return
        return super().do_GET()

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        text = urllib.parse.unquote(self.headers.get("X-Text", "")).strip()
        size = int(self.headers.get("Content-Length") or 0)
        data = self.rfile.read(size) if size else b""
        if not text or not is_km(text):
            return self.reply(400, {"error": "Texte khmer manquant."})
        try:
            with LOCK:
                if path == "/api/save":
                    return self.reply(200, save(text, data))
                if path == "/api/restore":
                    return self.reply(200, restore(text))
        except Exception as e:  # erreur ffmpeg, disque…
            return self.reply(500, {"error": str(e)})
        self.reply(404, {"error": "inconnu"})


def save(text, wav):
    if not wav.startswith(b"RIFF"):
        raise ValueError("La page doit envoyer un WAV.")
    code = "-".join(f"{ord(ch):x}" for ch in text)
    tag = hashlib.sha1(wav).hexdigest()[:6]
    if FFMPEG:
        name = f"rec-{code}-{tag}.mp3"
        with tempfile.TemporaryDirectory() as tmp:
            src = os.path.join(tmp, "prise.wav")
            open(src, "wb").write(wav)
            subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "24000",
                            "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(AUDIO, name)], check=True)
    else:
        name = f"rec-{code}-{tag}.wav"
        open(os.path.join(AUDIO, name), "wb").write(wav)
    m = load()
    old = {m.get(f"{v}|{text}") for v in ("f", "m")}
    for v in ("f", "m"):
        m[f"{v}|{text}"] = name
    dump(m)
    for o in old - {name}:
        drop_unused(m, o)
    SAVED.append(text)
    print(f"  ✓ {text}  →  {name}")
    return {"file": name, "manifest": {f"f|{text}": name, f"m|{text}": name}}


def restore(text):
    """Revient à la voix de synthèse (si son fichier existe encore ; sinon gen_audio.py la recréera)."""
    m = load()
    old = {m.get(f"{v}|{text}") for v in ("f", "m")}
    out = {}
    for v in ("f", "m"):
        tts = hashlib.sha1(f"{v}|{text}".encode("utf-8")).hexdigest()[:12] + ".mp3"
        if os.path.exists(os.path.join(AUDIO, tts)):
            m[f"{v}|{text}"] = out[f"{v}|{text}"] = tts
        else:
            m.pop(f"{v}|{text}", None)
            out[f"{v}|{text}"] = None
    dump(m)
    for o in old:
        drop_unused(m, o)
    print(f"  ↩ {text}  →  voix de synthèse")
    return {"manifest": out}


def main():
    port = 8770
    while True:
        try:
            srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
            break
        except OSError:
            port += 1
            if port > 8790:
                sys.exit("Aucun port libre entre 8770 et 8790.")
    url = f"http://localhost:{port}/tools/enregistreur.html"
    print(f"Enregistreur ouvert sur {url}")
    print("MP3 avec ffmpeg." if FFMPEG else "ffmpeg introuvable : les prises seront gardées en WAV. "
          "Pour du MP3 : winget install Gyan.FFmpeg, puis relance.")
    print("Ctrl+C pour arrêter.\n")
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    print(f"\n{len(SAVED)} prise(s) gardée(s). Il ne reste qu'à faire Push du dépôt.")


if __name__ == "__main__":
    main()
