#!/usr/bin/env python3
"""
Génère l'audio khmer de l'app avec les voix neuronales d'Azure.

Deux moteurs, avec les mêmes voix khmères (Sreymom et Piseth) :

1. Sans compte, par défaut : le service de lecture à voix haute de Microsoft Edge.
       pip install edge-tts
       python tools/gen_audio.py

2. Avec une clé Azure Speech, si tu en as une :
       set AZURE_SPEECH_KEY=ta_cle          (Windows)   ou   export AZURE_SPEECH_KEY=ta_cle
       set AZURE_SPEECH_REGION=southeastasia
       python tools/gen_audio.py --azure

- Parcourt tous les fichiers JSON de data/ et repère chaque texte khmer.
- Crée audio/<empreinte>.mp3 pour chaque texte absent, puis met à jour audio/manifest.json.
- Les fichiers déjà générés sont conservés : on peut relancer le script après chaque nouvelle unité.
- Options : --dry-run (compte sans générer), --force "texte" (régénère un texte mal prononcé),
  --repeat (revoit les textes qui contiennent ៗ et le mot que la voix répète).
- ៗ répète le mot précédent (ឆាប់ៗ se dit ឆាប់ឆាប់). Le mot est deviné avec le lexique de data/translit.json ;
  les corrections vont dans data/repeat.json (texte → mot répété pour chaque ៗ), lu aussi par l'app.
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


# Prononciation : certains mots ne se lisent pas comme ils s'écrivent.
# ស « blanc » se prononce សរ : seul, ou après ពណ៌ (sans voyelle ni pied après lui).
_K = "[\u1780-\u17ff]"
# ខ្ទឹមស « ail » (mot à mot : oignon blanc) : même ស, lu « khtim s » au lieu de « khtim sâ ».
_WHITE = re.compile(r"(?<!" + _K + r")ស(?!" + _K + r")|(?<=ពណ៌)ស(?![\u17b6-\u17d3])|(?<=ខ្ទឹម)ស(?![\u17b6-\u17d3])")
# ក « gorge, cou » après ឈឺ : la voix le lisait comme la consonne finale de ឈឺ (« chhek ») ; ករ se dit pareil que le mot ក.
_NECK = re.compile(r"(?<=ឈឺ)ក(?![\u1780-\u17d3])")  # ។ peut suivre
# Mots d'emprunt que la voix lit de travers : ស្ត្រេស « stressé » sortait « stré » au lieu de « strèh ».
# En phrase, ស្ត្រែស donne la voyelle ouverte et le souffle final ; le mot seul sort mieux avec ស្ត្រេះ (voir SPOKEN_FIX).
# Première syllabe avalée : deux fois la même nasale de suite (ញញ, ងង) sortait en une seule syllabe (« nyeum » pour « nyo-nyeum »).
# ញ៉ូ et ង៉ូ la font entendre ; mesuré sur les deux voix, seul et en phrase (ញរ, ញោ, ញ៉ et l'espace sonnaient moins juste).
LOAN = {"ស្ត្រេស": "ស្ត្រែស", "ញញឹម": "ញ៉ូញឹម", "ញញួរ": "ញ៉ូញួរ", "ងងឹត": "ង៉ូងឹត", "ងងុយ": "ង៉ូងុយ"}


def _loan(t):
    for a, b in LOAN.items():
        t = t.replace(a, b)
    return t


WORD_SAY = {"ស": "សរ"}  # mêmes valeurs que WORD_SAY dans js/core.js (mots isolés du lexique)


def _load(name, dflt):
    f = os.path.join(DATA, name)
    return json.load(open(f, encoding="utf-8")) if os.path.exists(f) else dflt


_TR_KEYS = sorted(_load("translit.json", {}), key=len, reverse=True)
REPEAT = _load("repeat.json", {})


def repeat_words(t):
    """Mot répété par chaque ៗ du texte : correction de data/repeat.json, sinon plus long mot connu qui précède."""
    fix, out = REPEAT.get(t, []), []
    for n, m in enumerate(re.finditer(r"\s*ៗ", t)):
        before = t[:m.start()].rstrip()
        guess = next((k for k in _TR_KEYS if before.endswith(k)), None) or (re.search(r"[ក-៿]+$", before) or [""])[0]
        out.append(fix[n] if n < len(fix) and fix[n] else guess)
    return out


def expand_repeat(t):
    words = iter(repeat_words(t))
    return re.sub(r"\s*ៗ", lambda m: next(words), t)


# Mots isolés que la voix lit de travers : texte envoyé à la place (le son garde sa clé, il est seulement régénéré).
# នៅ seul était lu « ae na » : le point final khmer le fait lire comme un mot (« nŏv »).
# ឲ seule : la voix ne renvoie rien ; on lui donne son autre graphie ឱ្យ, qui se prononce pareil (« aoy »).
SPOKEN_FIX = {"នៅ": "នៅ។", "ឲ": "ឱ្យ", "ស្ត្រេស": "ស្ត្រេះ"}


def spoken(t):
    """Texte envoyé à la voix : l'écriture, corrigée là où la prononciation diffère, ៗ développé."""
    return SPOKEN_FIX.get(t) or _NECK.sub("ករ", _WHITE.sub("សរ", _loan(expand_repeat(t))))


def review_repeat(texts):
    """--repeat : montre chaque texte avec ៗ et le mot deviné ; Entrée pour valider, ou tape le bon mot."""
    items = [t for t in texts if "ៗ" in t]
    print(f"{len(items)} textes contiennent ៗ. Entrée = garder, sinon tape le mot à répéter (ou les mots séparés par /).")
    changed = False
    for t in items:
        w = repeat_words(t)
        ans = input(f"  {t}\n    → {expand_repeat(t)}   [{' / '.join(w)}] : ").strip()
        if ans:
            REPEAT[t] = [x.strip() for x in ans.split("/")]
            changed = True
            print(f"    corrigé : {expand_repeat(t)}")
    if changed:
        json.dump(REPEAT, open(os.path.join(DATA, "repeat.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("data/repeat.json mis à jour : relance le script sans --repeat pour régénérer ces audios.")


def bump(old, name):
    """Un audio régénéré garde le même nom de fichier : on ajoute ?v=N dans le manifeste, sinon les téléphones
    qui ont déjà l'ancienne version en cache (le service worker garde l'audio pour le hors-ligne) ne la remplaceraient jamais."""
    if not old or old.split("?")[0] != name:
        return name
    m = re.search(r"\?v=(\d+)$", old)
    return f"{name}?v={int(m.group(1)) + 1 if m else 2}"


NPCS = _load("wow/npcs.json", {}).get("npcs", {})


def npc_voices(npc, v):
    names = list(npc.values()) if isinstance(npc, dict) else [npc]
    out = {NPCS[n]["sex"] for n in names if n in NPCS}
    # PNJ inconnu : la voix prévue dans la réplique
    if len(out) < len(names):
        out.add(v)
    return out


def collect():
    texts = {}  # texte -> voix

    def add(s, v="f"):
        # Nouvelle Partie+ : le Rival et le nouveau héros parlent comme un homme ou comme une femme (« oui » : បាទ ou ចាស)
        if v in ("R", "H"):
            add(s, "m")
            add(s.replace("បាទ", "ចាស") if isinstance(s, str) else s, "f")
            return
        # prénom du héros : une version Alliance et une version Horde (voir HERO dans js/game.js)
        if isinstance(s, str) and "ធីបូ" in s:
            for h in ("វ៉ារីយ៉ាន់", "រេហ្គា"):
                add(s.replace("ធីបូ", h), v)
            return
        if isinstance(s, str) and KM.search(s) and not LATIN.search(s) and "___" not in s and "▢" not in s and "[[" not in s:
            t = clean(s)
            if t and not re.match(r"[\u17B6-\u17D3]", t) and re.search(r"[ក-ឳ]", t):
                texts.setdefault(t, set()).add(v)

    for w in WORD_SAY.values():
        add(w)

    def walk(o, v="f"):
        if isinstance(o, dict):
            # « vv » : mêmes textes pour une voix d'homme et une voix de femme (data/wow/bastion4.json)
            if o.get("vv"):
                for x in o["vv"]:
                    walk({k: y for k, y in o.items() if k != "vv"}, x)
                return
            # dialogue, ou document d'écoute de l'examen final (data/exam) : la voix est celle du document
            v = o.get("v", v) if o.get("t") == "dlg" or ("v" in o and "t" not in o) else v
            if isinstance(o.get("w"), str) and o["w"] in "HRVM" and "km" in o:
                v = {"H": "R", "R": "R", "M": "m"}.get(o["w"], o.get("v", "f"))
            if o.get("pick") or o.get("ask"):
                v = "R"
            if o.get("t") == "o" and "words" in o:
                add("".join(o["words"]))
            if o.get("t") == "g" and "___" in o.get("q", ""):
                add(o["q"].replace("___", o.get("a", "")))
            # message d'examen : chaque phrase du modèle se touche et s'écoute dans la version sans clavier (msgBuild dans js/main.js)
            if o.get("t") == "msg" and o.get("model"):
                for x in re.findall(r"[^។!?]+[។!?]?", o["model"]):
                    add(x.strip())
            if o.get("t") == "dlg":
                # réponse du héros : lue par sa voix (homme ou femme), et « oui » se dit បាទ ou ចាស selon lui (heroize dans js/game.js)
                add(o.get("a", ""), "m")
                for x in [o.get("a", ""), *o.get("opts", [])]:
                    if "បាទ" in x:
                        add(x.replace("បាទ", "ចាស"), "f")
                # la voix suit le sexe du PNJ de chaque faction (data/wow/npcs.json) : Alliance et Horde peuvent différer
                for nv in npc_voices(o.get("npc"), o.get("v", "f")):
                    add(o.get("line", ""), nv)
            # lettres du Rival (Nouvelle Partie+, acte 2) : il lit chaque ligne une fois complétée ; [[mot]] = mot à rendre
            if isinstance(o.get("letter"), dict) and "lines" in o["letter"]:
                for x in o["letter"]["lines"]:
                    add(re.sub(r"\[\[(.*?)\]\]", r"\1", x), "R")
                    for w in re.findall(r"\[\[(.*?)\]\]", x):
                        add(w)
            for k, x in o.items():
                if k in ("line", "whok", "ku", "vk", "faux"):   # ku, vk : textes d'interface en khmer, jamais lus
                    continue
                walk(x, v if k != "opts" or "pick" in o or "ask" in o else "f")
        elif isinstance(o, list):
            for x in o:
                walk(x, v)
        else:
            add(o, v)

    # productions écrites : le héros relit son texte, avec sa voix ; chaque mot de la réserve s'écoute seul
    for e in _load("pe.json", {}).values():
        for a, _fr in [x for p in e["p"] for x in p]:
            for v in "mf":
                add(re.sub(r"\[\[(.*?)\]\]", r"\1", a), v)
                for w in re.findall(r"\[\[(.*?)\]\]", a):
                    add(w, v)
        for w in e["x"]:
            add(w, "m")
            add(w, "f")

    # peuples : la devise se dit avec la voix du héros, la scène d'arrivée avec celle du personnage qui accueille
    for r in _load("wow/classes.json", {}).get("races", {}).values():
        add(r["km"], "m")
        for km, _fr in r["scene"]["lines"]:
            add(km, r["scene"]["npc"]["sex"])

    for dp, _, fs in os.walk(DATA):
        for f in fs:
            if f.endswith(".json") and f not in ("translit.json", "kmui.json", "changelog.json", "relecture.json", "pe.json"):  # ni lexique de translittération, ni libellés d'interface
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


def synth_edge(text, voice):
    import asyncio
    try:
        import edge_tts
    except ImportError:
        sys.exit("Installe d'abord le module : pip install edge-tts")

    async def run():
        out = b""
        async for chunk in edge_tts.Communicate(text, VOICES[voice], rate="-8%").stream():
            if chunk["type"] == "audio":
                out += chunk["data"]
        return out
    return asyncio.run(run())


def main():
    dry = "--dry-run" in sys.argv
    use_azure = "--azure" in sys.argv
    force = sys.argv[sys.argv.index("--force") + 1] if "--force" in sys.argv else None
    key, region = os.environ.get("AZURE_SPEECH_KEY"), os.environ.get("AZURE_SPEECH_REGION", "southeastasia")
    os.makedirs(AUDIO, exist_ok=True)
    mpath = os.path.join(AUDIO, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {}
    texts = collect()
    if "--repeat" in sys.argv:
        return review_repeat(texts)
    # pron.json garde ce que la voix a réellement lu : si la règle de prononciation change, on régénère
    ppath = os.path.join(AUDIO, "pron.json")
    pron = json.load(open(ppath, encoding="utf-8")) if os.path.exists(ppath) else {}
    def stale(t, v):
        k = f"{v}|{t}"
        if manifest.get(k, "").startswith("rec-"):
            return False  # prise enregistrée à la main : on n'y touche pas
        return spoken(t) != pron.get(k, t)
    todo = [(t, v) for t, vs in texts.items() for v in vs if f"{v}|{t}" not in manifest or stale(t, v) or (force and clean(force) == t)]
    print(f"{len(texts)} textes khmers, {len(todo)} fichiers à générer.")
    if dry or not todo:
        return
    if "--limit" in sys.argv:   # par lots : l'Action publie les voix au fur et à mesure
        todo = todo[:int(sys.argv[sys.argv.index("--limit") + 1])]
    if use_azure and not key:
        sys.exit("Définis AZURE_SPEECH_KEY (et AZURE_SPEECH_REGION) avant de lancer le script.")
    failed = []

    def save():
        json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
        json.dump(pron, open(ppath, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)

    def attempt(text, voice):
        if use_azure:
            return synth(text, voice, key, region)
        return synth_edge(text, voice)

    for n, (t, v) in enumerate(todo, 1):
        name = hashlib.sha1(f"{v}|{t}".encode("utf-8")).hexdigest()[:12] + ".mp3"
        # Variante de secours : ្ដ et ្ត se ressemblent, certains moteurs n'acceptent que l'un des deux
        st = spoken(t)
        variants = [st] + ([st.replace("\u17d2\u178a", "\u17d2\u178f")] if "\u17d2\u178a" in st else [])
        audio = None
        for text in variants:
            for wait in (3, 8, 20):
                try:
                    audio = attempt(text, v)
                    if audio:
                        break
                except urllib.error.HTTPError as e:
                    if e.code not in (429, 500, 502, 503):
                        sys.exit(f"Erreur Azure {e.code} sur « {t} » : {e.read()[:200]!r}")
                except Exception as e:  # coupure réseau, limite de débit
                    print(f"  nouvel essai dans {wait} s ({type(e).__name__})")
                time.sleep(wait)
            if audio:
                break
        if not audio:
            print(f"  ✗ abandon pour « {t} », on continue")
            failed.append(t)
            continue
        with open(os.path.join(AUDIO, name), "wb") as fh:
            fh.write(audio)
        manifest[f"{v}|{t}"] = bump(manifest.get(f"{v}|{t}"), name)
        if st != t:
            pron[f"{v}|{t}"] = st
        else:
            pron.pop(f"{v}|{t}", None)
        if n % 10 == 0 or n == len(todo):
            save()
            print(f"  {n}/{len(todo)}")
        time.sleep(0.8)
    save()
    if failed:
        print(f"\n{len(failed)} texte(s) sans audio. Relance le script plus tard pour les reprendre :")
        for t in failed:
            print("   ", t)
        return
    print("Terminé. Les téléphones chargent la nouvelle liste des voix à la prochaine ouverture de l'appli.")


if __name__ == "__main__":
    main()
