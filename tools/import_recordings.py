#!/usr/bin/env python3
"""Ajoute au dépôt les enregistrements exportés depuis le studio de l'app.

Usage : python tools/import_recordings.py enregistrements-lettres-AAAA-MM-JJ.zip
- Convertit chaque fichier en MP3 (ffmpeg requis), coupe les silences au début et à la fin, harmonise le volume.
- Les range dans audio/rec-<code>.mp3 et met à jour audio/manifest.json pour les deux voix :
  ces enregistrements remplacent alors la voix de synthèse pour ces textes.
"""
import json, os, subprocess, sys, tempfile, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    z = zipfile.ZipFile(sys.argv[1])
    listing = dict(line.split("\t", 1) for line in z.read("liste.txt").decode("utf-8").splitlines() if "\t" in line)
    mpath = os.path.join(AUDIO, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {}
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in listing.items():
            src = os.path.join(tmp, name)
            open(src, "wb").write(z.read(name))
            out = f"rec-{name.rsplit('.', 1)[0]}.mp3"
            filt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
                    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,"
                    "loudnorm=I=-18:TP=-2:LRA=7,adelay=80,apad=pad_dur=0.12")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", filt, "-ac", "1", "-ar", "24000",
                            "-b:a", "48k", os.path.join(AUDIO, out)], check=True)
            for v in ("f", "m"):
                manifest[f"{v}|{text}"] = out
            print(f"  {text}  →  {out}")
    json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    print(f"{len(listing)} enregistrement(s) ajouté(s).")

if __name__ == "__main__":
    main()
