#!/usr/bin/env python3
"""
Génère l'audio khmer de l'app avec les voix neuronales d'Azure.

Usage (sur ton ordinateur, dans le dossier du dépôt) :
    set AZURE_SPEECH_KEY=ta_cle          (Windows)   ou   export AZURE_SPEECH_KEY=ta_cle
    set AZURE_SPEECH_REGION=southeastasia             ou   export AZURE_SPEECH_REGION=southeastasia
    python tools/gen_audio.py

- Parcourt tous les fichiers JSON de data/ et repère chaque texte khmer.
- Crée audio/<empreinte>.mp3 pour chaque texte absent, puis met à jour audio/manifest.json.
- Les fichiers déjà générés sont conservés : on peut relancer le script après chaque nouvelle unité.
- Options : --dry-run (compte sans générer), --force "texte" (régénère un texte mal prononcé).
Aucune dépendance : seulement la bibliothèque standard de Python 3.
"""
import hashlib, json, os, re, sys, time, urllib.request, urllib.error
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA, AUDIO = os.path.join(ROOT, "data"), os.path.join(ROOT, "audio")
VOICES = {"f": "km-KH-SreymomNeural", "m": "km-KH-PisethNeural"}
KM = re.compile(r"[ក-៿]")
LATIN = re.compile(r"[A-Za-zÀ-ÿ«»]")


def clean(s):
    """Même nettoyage que speak() dans js/core.js : on ne garde que le khmer et les espaces."""
    return re.sub(r"\s+", " ", re.sub(r"[^ក-៿​\s]", "", s)).strip()


def collect():
    texts = {}  # texte -> voix

    def add(s, v="f"):
        if isinstance(s, str) and KM.search(s) and not LATIN.search(s):
            t = clean(s)
            if t and not re.match(r"[\u17B6-\u17D3]", t):
                texts.setdefault(t, set()).add(v)

    def walk(o, v="f"):
        if isinstance(o, dict):
            v = o.get("v", v) if o.get("t") == "dlg" else v
            if o.get("t") == "o" and "words" in o:
                add("".join(o["words"]))
            if o.get("t") == "g" and "___" in o.get("q", ""):
                add(o["q"].replace("___", o.get("a", "")))
            if o.get("t") == "dlg":
                add(o.get("line", ""), o.get("v", "f"))
            for k, x in o.items():
                if k == "line":
                    continue
                walk(x, v if k != "opts" else "f")
        elif isinstance(o, list):
            for x in o:
                walk(x, v)
        else:
            add(o, v)

    for dp, _, fs in os.walk(DATA):
        for f in fs:
            if f.endswith(".json") and f != "translit.json":
                with open(os.path.join(dp, f), encoding="utf-8") as fh:
                    walk(json.load(fh))
    return texts


def synth(text, voice, key, region):
    ssml = (f"<speak version='1.0' xml:lang='km-KH'><voice name='{VOICES[voice]}'>"
            f"<prosody rate='-8%'>{escape(text)}</prosody></voice></speak>")
    req = urllib.request.Request(
        f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
        data=ssml.encode("utf-8"),
        headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
                 "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "azeroth-khmer"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def main():
    dry = "--dry-run" in sys.argv
    force = sys.argv[sys.argv.index("--force") + 1] if "--force" in sys.argv else None
    key, region = os.environ.get("AZURE_SPEECH_KEY"), os.environ.get("AZURE_SPEECH_REGION", "southeastasia")
    os.makedirs(AUDIO, exist_ok=True)
    mpath = os.path.join(AUDIO, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {}
    texts = collect()
    todo = [(t, v) for t, vs in texts.items() for v in vs if f"{v}|{t}" not in manifest or (force and clean(force) == t)]
    print(f"{len(texts)} textes khmers, {len(todo)} fichiers à générer.")
    if dry or not todo:
        return
    if not key:
        sys.exit("Définis AZURE_SPEECH_KEY (et AZURE_SPEECH_REGION) avant de lancer le script.")
    for n, (t, v) in enumerate(todo, 1):
        name = hashlib.sha1(f"{v}|{t}".encode("utf-8")).hexdigest()[:12] + ".mp3"
        for attempt in range(4):
            try:
                audio = synth(t, v, key, region)
                break
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    time.sleep(2 + attempt * 3)
                    continue
                sys.exit(f"Erreur Azure {e.code} sur « {t} » : {e.read()[:200]!r}")
        else:
            sys.exit("Trop de requêtes refusées : relance le script un peu plus tard.")
        with open(os.path.join(AUDIO, name), "wb") as fh:
            fh.write(audio)
        manifest[f"{v}|{t}"] = name
        if n % 25 == 0 or n == len(todo):
            json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
            print(f"  {n}/{len(todo)}")
        time.sleep(0.12)
    print("Terminé. Pense à changer VERSION dans sw.js avant de publier.")


if __name__ == "__main__":
    main()
