#!/usr/bin/env python3
"""Banc d'écoute : génère les versions Gemini TTS des extraits de lab/bench/samples.json.

    GEMINI_API_KEY=... python3 tools/bench_tts.py           (ffmpeg conseillé, pour des MP3)
    python3 tools/bench_tts.py --force                       (tout regénérer)

Sorties : lab/bench/audio/<id>_<n>.mp3 (ou .wav sans ffmpeg) et lab/bench/generated.json, lus par lab/bench/index.html.
Se lance aussi sur GitHub : Actions → « Banc d'écoute (Gemini) » → Run workflow (clé rangée dans les Secrets du dépôt).
Rien ici ne touche à l'audio de l'appli.
"""
import base64, json, os, shutil, struct, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BENCH = os.path.join(ROOT, "lab", "bench")
OUT = os.path.join(BENCH, "audio")
GEN = os.path.join(BENCH, "generated.json")
MODELS = [m for m in [os.environ.get("GEMINI_TTS_MODEL")] if m] + ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"]
API = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"
BUDGET = 15 * 60   # au-delà, on s'arrête et on publie ce qui est prêt ; la suite au prochain lancement
T0 = time.time()


class QuotaDone(Exception):
    pass


def body(text, voice, style, schema):
    if schema == "new":   # Gemini 3.8 : direction de jeu à part, dans speech_metadata
        part = {"text": text}
        if style:
            part["speech_metadata"] = {"style": style}
        return {"contents": [{"role": "user", "parts": [part]}],
                "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"voice": voice}}}}
    # anciens modèles : la consigne se met devant le texte
    prompt = f"{style}\nSay exactly this Khmer text, nothing else:\n{text}" if style else text
    return {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}


def call(model, payload, key):
    req = urllib.request.Request(API.format(model), data=json.dumps(payload).encode("utf-8"),
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    return base64.b64decode(part["data"]), part.get("mimeType", "")


def to_wav(raw, mime):
    if raw[:4] == b"RIFF":
        return raw
    rate = 24000   # PCM brut 16 bits mono (anciens modèles : « audio/L16;rate=24000 »)
    if "rate=" in mime:
        try:
            rate = int(mime.split("rate=")[1].split(";")[0])
        except ValueError:
            pass
    head = b"RIFF" + struct.pack("<I", 36 + len(raw)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, rate, rate * 2, 2, 16) + b"data" + struct.pack("<I", len(raw))
    return head + raw


def save(wav, base):
    if shutil.which("ffmpeg"):
        tmp = base + ".wav"
        open(tmp, "wb").write(wav)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-ac", "1", "-ar", "24000", "-b:a", "64k", base + ".mp3"], check=True)
        os.remove(tmp)
        return os.path.basename(base) + ".mp3"
    open(base + ".wav", "wb").write(wav)
    return os.path.basename(base) + ".wav"


def synth(text, voice, style, key, state):
    """Essaie les modèles puis les deux formats de requête ; retient ce qui marche pour les extraits suivants."""
    last = ""
    combos = ([state["ok"]] if state.get("ok") else []) + [(m, s) for m in MODELS for s in ("new", "old")]
    for model, schema in combos:
        if (model, schema) in state["dead"]:
            continue
        for wait in (0, 20, 45):
            if wait:
                print(f"    limite de débit : pause {wait} s")
                time.sleep(wait)
            try:
                raw, mime = call(model, body(text, voice, style, schema), key)
                state["ok"] = (model, schema)
                return to_wav(raw, mime), model
            except urllib.error.HTTPError as e:
                msg = e.read()[:3000].decode("utf-8", "replace")
                last = f"{model}/{schema} : HTTP {e.code} {msg}"
                if e.code == 429:
                    print("    429 : " + " ".join(msg.split())[:200], flush=True)
                    if "PerDay" in msg or "per day" in msg.lower() or "daily" in msg.lower() or "exceeded your current quota" in msg:
                        # quota du jour de ce modèle : on passe au modèle suivant (quota à part)
                        state["dead"].update({(model, "new"), (model, "old")})
                        if (state.get("ok") or (None,))[0] == model:
                            state["ok"] = None
                        break
                    continue
                if e.code >= 500:
                    continue
                if e.code in (400, 404):   # modèle inconnu ou format refusé : combinaison suivante
                    # tant que rien n'a marché, on écarte la combinaison ; ensuite, un refus ne vise que cet extrait
                    if e.code == 404 or not state.get("ok"):
                        state["dead"].add((model, schema))
                    break
                if e.code in (401, 403):
                    sys.exit(f"Clé refusée ({e.code}) : vérifie GEMINI_API_KEY. {msg}")
                break
            except (KeyError, IndexError) as e:
                last = f"{model}/{schema} : réponse sans audio ({e})"
                break
            except Exception as e:   # coupure réseau
                last = f"{model}/{schema} : {type(e).__name__} {e}"
                continue
    if all((m, sc) in state["dead"] for m in MODELS for sc in ("new", "old")):
        raise QuotaDone("quota du jour épuisé pour tous les modèles")
    raise RuntimeError(last)


def main():
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        sys.exit("Définis GEMINI_API_KEY (Google AI Studio → Get API key).")
    force = "--force" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    samples = json.load(open(os.path.join(BENCH, "samples.json"), encoding="utf-8"))["samples"]
    gen = {} if force or not os.path.exists(GEN) else json.load(open(GEN, encoding="utf-8"))
    state, ok, bad = {"dead": set()}, 0, 0
    for s in samples:
        done = gen.get(s["id"], [])
        res = []
        for n, g in enumerate(s["gemini"]):
            prev = next((x for x in done if x.get("voice") == g["voice"] and x.get("style") == g["style"] and x.get("file")), None)
            if prev and os.path.exists(os.path.join(OUT, prev["file"])):
                res.append(prev); ok += 1
                continue
            if time.time() - T0 > BUDGET or state.get("stop"):
                res.append({**g, "error": state.get("stop") or "temps écoulé : relancer pour la suite"}); bad += 1
                continue
            print(f"{s['id']} · {g['voice']} : {s['km']}", flush=True)
            try:
                wav, model = synth(s["km"], g["voice"], g["style"], key, state)
                f = save(wav, os.path.join(OUT, f"{s['id']}_{n}"))
                dur = (len(wav) - 44) / 48000   # 24 kHz, 16 bits, mono
                # garde-fou : un extrait bien plus long que prévu = la voix a ajouté des paroles
                long = dur > 1.5 + len(s["km"]) * 0.25
                if long:
                    print(f"  ⚠ {dur:.1f} s : beaucoup trop long pour ce texte (paroles ajoutées ?)", flush=True)
                res.append({**g, "file": f, "model": model, "dur": round(dur, 2), **({"warn": "trop long"} if long else {})}); ok += 1
            except QuotaDone as e:
                state["stop"] = f"{e} : relancer demain pour la suite"
                print(f"  ✗ {state['stop']}", flush=True)
                res.append({**g, "error": state["stop"]}); bad += 1
                continue
            except RuntimeError as e:
                print(f"  ✗ {e}", flush=True)
                res.append({**g, "error": str(e)[:300]}); bad += 1
            time.sleep(4)
        gen[s["id"]] = res
        json.dump(gen, open(GEN, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"\n{ok} version(s) Gemini prête(s), {bad} échec(s).")
    if bad and not ok:
        sys.exit(1)


if __name__ == "__main__":
    main()
