#!/usr/bin/env python3
"""Compose et « joue » les musiques et ambiances d'Azeroth Khmer (synthèse, aucun échantillon extérieur).

Mélange WoW et sonorités khmères : roneat (xylophone, trémolo), gongs, tambours skor, flûte khloy,
cordes et cuivres synthétisés, gammes pentatoniques. Chaque musique est une boucle sans couture.

  python3 tools/compose_music.py            # tout recomposer dans audio/music/
  python3 tools/compose_music.py boss sea   # seulement certains morceaux

Dépendances : numpy, scipy, ffmpeg (encodage MP3).
"""
import os, sys, subprocess, numpy as np
from scipy.signal import fftconvolve, lfilter

SR = 32000
OUT = os.path.join(os.path.dirname(__file__), '..', 'audio', 'music')
rng = np.random.default_rng(7)

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n):
    """'A4' → 440 Hz ; accepte les dièses ('F#3')."""
    name, octv = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octv + 1) - 69) / 12)

def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))

def adsr(n, a=.01, r=.1):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)

def noise(n):
    return rng.standard_normal(n)

# ---------- instruments (renvoient un signal mono) ----------
def roneat(f, dur=.6, vel=.5, trem=False):
    """Xylophone khmer : partiels inharmoniques, attaque de mailloche ; trémolo = frappes répétées."""
    n = int((dur + .5) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    hits = np.arange(0, dur, 1 / 11) if trem else [0]
    for k, h0 in enumerate(hits):
        i0 = int(h0 * SR); m = n - i0; tt = t[:m]
        v = vel * (1 if k == 0 else .55 + .1 * rng.random())
        s = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / .45) + .32 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / .09)
             + .1 * np.sin(2 * np.pi * f * 9.1 * tt) * np.exp(-tt / .03))
        click = noise(m) * np.exp(-tt / .004) * .25
        y[i0:] += v * (s + lowpass(click, 3000))
    return y

def gong(f=98, dur=4.0, vel=.6):
    n = int(dur * SR); t = np.arange(n) / SR
    bend = 1 - .015 * np.exp(-t / .4)
    y = sum(a * np.sin(2 * np.pi * f * r * np.cumsum(bend) / SR) * np.exp(-t / d)
            for r, a, d in [(1, 1, 3.2), (1.47, .5, 2.2), (2.09, .35, 1.6), (2.56, .25, 1.1), (3.2, .15, .7)])
    return vel * y * adsr(n, .004, .3)

def skor(kind='dong', vel=.7):
    """Tambour : 'dong' grave et ouvert, 'slap' court et clair, 'big' tambour de guerre."""
    f0, f1, d, nz = {'dong': (130, 62, .32, .15), 'slap': (260, 180, .08, .5), 'big': (90, 42, .6, .25)}[kind]
    n = int((d * 3) * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d) + nz * lowpass(noise(n), 2500) * np.exp(-t / .03)
    return vel * y

def khloy(f, dur, vel=.35):
    """Flûte khloy : sinus, souffle, vibrato qui arrive doucement."""
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .5)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    y = np.sin(ph) + .18 * np.sin(2 * ph) + .05 * np.sin(3 * ph) + .06 * lowpass(noise(n), 2200)
    return vel * y * adsr(n, .07, min(.25, dur / 2))

def additive(f, dur, harm, att=.3, rel=.6, vel=.3, bright=None):
    """Cordes et cuivres : somme d'harmoniques, légèrement désaccordées (chorus)."""
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-.004, 0, .005):
        for k in range(1, harm + 1):
            if f * k > SR / 2.3: break
            a = 1 / k ** 1.15
            if bright is not None: a *= np.exp(-k / (2 + bright * np.exp(-t / .25) * 10))
            y += a * np.sin(2 * np.pi * f * (1 + det) * k * t + rng.random() * 6)
    return vel / 3 * y * adsr(n, att, rel)

def strings(f, dur, vel=.25): return lowpass(additive(f, dur, 14, .6, .8, vel), 1800)
def brass(f, dur, vel=.3): return lowpass(additive(f, dur, 16, .05, .25, vel, bright=1), 3000)
def bass(f, dur, vel=.5):
    n = int(dur * SR); t = np.arange(n) / SR
    return vel * (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * adsr(n, .01, .15) * np.exp(-t / 1.6)

def choir(f, dur, vel=.18):
    """Chœur « ah » : harmoniques pondérées par deux formants (≈ 700 et 1150 Hz)."""
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-.005, .004):
        for k in range(1, 30):
            fk = f * k * (1 + det)
            if fk > 4000: break
            w = np.exp(-((fk - 700) / 220) ** 2) + .7 * np.exp(-((fk - 1150) / 260) ** 2) + .15
            y += w * np.sin(2 * np.pi * fk * t + rng.random() * 6)
    return vel * y / 6 * adsr(n, .8, .9)

# ---------- mixage ----------
class Mix:
    def __init__(self, seconds, tail=4.0):
        self.L = int(seconds * SR); self.T = int(tail * SR)
        self.buf = np.zeros((2, self.L + self.T)); self.dry = np.zeros((2, self.L + self.T))
    def add(self, sig, at, pan=0.0, wet=True):
        i = int(at * SR); sig = sig[: self.L + self.T - i]
        if len(sig) <= 0: return
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        tgt = self.buf if wet else self.dry
        tgt[0, i:i + len(sig)] += sig * l; tgt[1, i:i + len(sig)] += sig * r
    def render(self, room=2.2, wet=.28, loop=True):
        n = int(room * SR); t = np.arange(n) / SR
        ir = [noise(n) * np.exp(-t / (room / 6.5)) for _ in range(2)]
        ir = [x / np.sqrt((x ** 2).sum()) for x in ir]
        out = np.stack([self.buf[c] + wet * fftconvolve(self.buf[c], ir[c])[: self.buf.shape[1]] for c in range(2)]) + self.dry
        if loop:   # la queue de réverbération revient au début : la boucle n'a pas de couture
            out[:, : self.T] += out[:, self.L: self.L + self.T]; out = out[:, : self.L]
        out /= max(1e-9, np.abs(out).max()) / .89
        return out

def save(name, st, kbps=64, mono=False):
    os.makedirs(OUT, exist_ok=True)
    raw = os.path.join(OUT, name + '.f32')
    (st.mean(0, keepdims=True) if mono else st).T.astype(np.float32).tofile(raw)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1' if mono else '2', '-i', raw,
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(raw)
    print(f'{name}.mp3', f'{st.shape[1] / SR:.1f} s', f'{os.path.getsize(os.path.join(OUT, name + ".mp3")) // 1024} Ko')

# ---------- morceaux ----------
def melody_line(scale, beats, step, seed, rest=.25):
    """Ligne pentatonique : petits pas, notes longues de temps en temps (trémolo du roneat)."""
    r = np.random.default_rng(seed); i = len(scale) // 2; out = []; b = 0
    while b < beats:
        d = r.choice([step, step, step * 2, step * 4], p=[.45, .25, .2, .1])
        i = int(np.clip(i + r.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(scale) - 1))
        if r.random() > rest: out.append((b, scale[i], d))
        b += d
    return out

def bastion():
    bpm = 84; sb = 60 / bpm; bars = 16; m = Mix(bars * 4 * sb)
    chords = [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']]
    for bar in range(bars):
        ch = chords[(bar // 2) % 4]; t0 = bar * 4 * sb
        if bar % 2 == 0:
            for j, nn in enumerate(ch): m.add(strings(hz(nn), 8 * sb, .18), t0, pan=-.4 + .4 * j)
            m.add(bass(hz(ch[0]), 2 * sb, .45), t0, wet=False)
        if bar % 8 == 0: m.add(gong(98, 5, .35), t0, pan=.2)
    sc = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5']
    for b, nn, d in melody_line(sc, bars * 4 - 4, .5, 3):
        m.add(roneat(hz(nn), d * sb, .32, trem=d >= 2), b * sb, pan=.3)
    for b, nn, d in melody_line(['G4', 'A4', 'C5', 'D5', 'E5'], 24, 1, 11, rest=.1):
        m.add(khloy(hz(nn), d * sb * .95, .22), (32 + b) * sb, pan=-.3)
    return m.render(room=2.6, wet=.32)

def quest():
    bpm = 100; sb = 60 / bpm; bars = 16; m = Mix(bars * 4 * sb)
    chords = [['G2', 'D3', 'B3'], ['E2', 'B2', 'G3'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F#4']]
    for bar in range(bars):
        ch = chords[bar % 4]; t0 = bar * 4 * sb
        for j, nn in enumerate(ch): m.add(strings(hz(nn), 4 * sb, .12), t0, pan=-.3 + .3 * j)
        m.add(bass(hz(ch[0]), 1.5 * sb, .4), t0, wet=False); m.add(bass(hz(ch[0]), 1 * sb, .3), t0 + 2.5 * sb, wet=False)
        m.add(skor('dong', .35), t0); m.add(skor('slap', .2), t0 + 2 * sb); m.add(skor('slap', .14), t0 + 3.5 * sb)
        for k in range(4):   # arpège de roneat
            m.add(roneat(hz(ch[(k + bar) % 3].replace('2', '4').replace('3', '5')), .4, .16), t0 + k * sb + .5 * sb, pan=.4)
    for b, nn, d in melody_line(['G4', 'A4', 'B4', 'D5', 'E5', 'G5'], bars * 4 - 4, .5, 21):
        m.add(roneat(hz(nn), d * sb, .26, trem=d >= 2), b * sb, pan=-.2)
    return m.render(room=1.8, wet=.22)

def dungeon():
    bpm = 66; sb = 60 / bpm; bars = 14; m = Mix(bars * 4 * sb)
    for bar in range(0, bars, 2):
        t0 = bar * 4 * sb
        m.add(strings(hz('A1'), 8 * sb, .3), t0); m.add(strings(hz('E2'), 8 * sb, .18), t0, pan=.3)
        if bar % 4 == 2: m.add(strings(hz('A#2'), 4 * sb, .12), t0 + 4 * sb, pan=-.4)   # dissonance qui inquiète
        if bar % 4 == 0: m.add(gong(73.4, 6, .45), t0)
    for bar in range(bars):
        t0 = bar * 4 * sb
        m.add(skor('dong', .4), t0); m.add(skor('dong', .25), t0 + .45 * sb)   # battement de cœur
    for b, nn, d in melody_line(['A3', 'C4', 'D4', 'E4', 'G4', 'A4'], bars * 4 - 6, 1, 5, rest=.45):
        m.add(roneat(hz(nn), d * sb, .22, trem=d >= 2), b * sb, pan=.35)
    for b, nn, d in melody_line(['E4', 'G4', 'A4', 'C5'], 16, 2, 9, rest=.2):
        m.add(khloy(hz(nn), d * sb, .14), (24 + b) * sb, pan=-.4)
    return m.render(room=3.4, wet=.45)

def boss():
    bpm = 132; sb = 60 / bpm; bars = 24; m = Mix(bars * 4 * sb)
    prog = ['D', 'D', 'A#', 'C']
    for bar in range(bars):
        t0 = bar * 4 * sb; root = prog[(bar // 2) % 4]
        for k in range(8):
            m.add(skor('big' if k in (0, 3, 6) else 'slap', .55 if k in (0, 3, 6) else .2), t0 + k * sb / 2, pan=(-.2 if k % 2 else .2))
        if bar % 2 == 0:
            m.add(bass(hz(root + '2'), 2 * sb, .5), t0, wet=False); m.add(bass(hz(root + '2'), 2 * sb, .45), t0 + 2 * sb, wet=False)
            for j, iv in enumerate([0, 3 if root == 'D' else 4, 7]):
                m.add(brass(hz(root + '3') * 2 ** (iv / 12), 1.6 * sb, .2), t0 + j * .0 + (0 if j == 0 else 0), pan=-.3 + .3 * j)
            m.add(choir(hz(root + '3'), 8 * sb, .16), t0, pan=-.2); m.add(choir(hz(root + '4') * 2 ** (7 / 12) / 2, 8 * sb, .12), t0, pan=.2)
        if bar % 4 == 0: m.add(gong(87.3, 5, .5), t0)
    for b, nn, d in melody_line(['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5'], bars * 4 - 8, .5, 13, rest=.15):
        m.add(roneat(hz(nn), d * sb, .26, trem=d >= 1), (8 + b) * sb if b + 8 < bars * 4 else b * sb, pan=.35)
    return m.render(room=2.4, wet=.3)

def bg():
    bpm = 108; sb = 60 / bpm; bars = 20; m = Mix(bars * 4 * sb)
    for bar in range(bars):
        t0 = bar * 4 * sb
        for k, v in [(0, .7), (1, .35), (2, .6), (2.5, .3), (3, .5), (3.5, .35)]:
            m.add(skor('big', v), t0 + k * sb, pan=-.3); m.add(skor('dong', v * .5), t0 + k * sb + .02, pan=.3)
        if bar % 4 == 0:
            m.add(brass(hz('E3'), 2.5 * sb, .3), t0); m.add(brass(hz('B3'), 2.5 * sb, .25), t0, pan=.3)   # cor de guerre
            m.add(brass(hz('E3'), 1.5 * sb, .3), t0 + 3 * sb); m.add(brass(hz('G3'), 3 * sb, .28), t0 + 5 * sb)
        if bar % 2 == 0: m.add(strings(hz('E2'), 8 * sb, .2), t0); m.add(bass(hz('E2'), 3 * sb, .5), t0, wet=False)
        if bar % 8 == 4: m.add(gong(82.4, 5, .45), t0)
    for b, nn, d in melody_line(['E4', 'G4', 'A4', 'B4', 'D5', 'E5'], bars * 4 - 4, .5, 17, rest=.2):
        m.add(roneat(hz(nn), d * sb, .2, trem=True), b * sb, pan=.4)
    return m.render(room=2.0, wet=.24)

def raid():
    # 6/8 de marins : une « mesure » = 6 croches
    q = 60 / 92 / 2 * 1.0; bars = 24; m = Mix(bars * 6 * q * 1.5)
    e = q * 1.5 / 2 * 2 / 2   # durée d'une croche
    e = 60 / 92 / 3
    m = Mix(bars * 6 * e)
    prog = [('D', 'm'), ('D', 'm'), ('C', 'M'), ('A', 'm')]
    tune = ['D5', 'E5', 'F5', 'E5', 'D5', 'A4', 'C5', 'D5', 'E5', 'G5', 'F5', 'E5', 'D5', 'E5', 'C5', 'A4', 'G4', 'A4', 'C5', 'D5', 'E5', 'D5', 'C5', 'A4']
    for bar in range(bars):
        t0 = bar * 6 * e; root, kind = prog[bar % 4]
        m.add(skor('dong', .5), t0); m.add(skor('slap', .25), t0 + 3 * e); m.add(skor('slap', .15), t0 + 5 * e)
        m.add(bass(hz(root + '2'), 3 * e, .45), t0, wet=False); m.add(bass(hz(root + '2') * 1.5, 3 * e, .35), t0 + 3 * e, wet=False)
        third = 3 if kind == 'm' else 4
        for k in (1, 2, 4, 5):   # « accordéon » : accords sur les temps faibles
            for iv in (0, third, 7): m.add(brass(hz(root + '3') * 2 ** (iv / 12), e * .8, .08), t0 + k * e, pan=-.2)
        if bar >= 4:
            for k in range(6):
                nn = tune[((bar - 4) * 6 + k) % len(tune)]
                if k in (0, 2, 3, 5): m.add(khloy(hz(nn), e * (2 if k in (0, 3) else 1) * .95, .2), t0 + k * e, pan=.3)
        if bar % 8 == 0: m.add(gong(110, 4, .3), t0)
        if bar >= 12:
            for k in (0, 3): m.add(roneat(hz(tune[(bar * 2 + k) % len(tune)]), 2 * e, .2, trem=True), t0 + k * e, pan=-.4)
    return m.render(room=1.6, wet=.22)

def victory():
    m = Mix(4.2, tail=.01); sb = .11
    for k, nn in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6']): m.add(roneat(hz(nn), .3, .35), k * sb, pan=-.3 + .12 * k)
    for iv, nn in enumerate(['C4', 'E4', 'G4', 'C5']): m.add(brass(hz(nn), 2.4, .22), .7, pan=-.3 + .2 * iv)
    m.add(gong(130.8, 3.2, .35), .7); m.add(skor('big', .6), .7)
    return m.render(room=2.0, wet=.3, loop=False)

def defeat():
    m = Mix(4.0, tail=.01)
    for k, nn in enumerate(['A4', 'G4', 'E4', 'D4']): m.add(khloy(hz(nn), .7 if k < 3 else 1.6, .28), k * .55)
    m.add(gong(65.4, 3.5, .45), 1.6); m.add(strings(hz('A2'), 2.6, .2), 1.6)
    return m.render(room=2.6, wet=.4, loop=False)

# ---------- ambiances (mono, boucles de 20 s) ----------
def amb_sea(sec=20):
    n = int(sec * SR); t = np.arange(n) / SR
    w = .55 + .45 * np.sin(2 * np.pi * t / 6.67) ** 2   # vagues (périodes entières : boucle propre)
    y = lowpass(noise(n), 700) * w + .3 * lowpass(noise(n), 2500) * w ** 3
    return np.stack([y, np.roll(y, SR // 3)])

def amb_crypt(sec=20):
    n = int(sec * SR); t = np.arange(n) / SR
    y = lowpass(noise(n), 300) * (.6 + .4 * np.sin(2 * np.pi * t / 10))
    m = Mix(sec, tail=2)
    m.add(y * .6, 0, wet=False)
    for _ in range(9):   # gouttes d'eau
        f = 900 + 900 * rng.random(); dd = int(.12 * SR); tt = np.arange(dd) / SR
        m.add(.35 * np.sin(2 * np.pi * f * np.exp(-tt * 9) * tt * 1.6) * np.exp(-tt / .03), rng.random() * (sec - 1), pan=rng.uniform(-.7, .7))
    return m.render(room=3.5, wet=.6)

def amb_forest(sec=20):
    n = int(sec * SR); t = np.arange(n) / SR
    m = Mix(sec, tail=1)
    m.add(lowpass(noise(n), 500) * (.5 + .5 * np.sin(2 * np.pi * t / 5) ** 2) * .5, 0, wet=False)
    for _ in range(14):   # oiseaux
        f0 = 2400 + 1600 * rng.random(); dd = int(rng.uniform(.06, .16) * SR); tt = np.arange(dd) / SR
        chirp = np.sin(2 * np.pi * (f0 * tt + rng.uniform(-6000, 6000) * tt ** 2)) * np.sin(np.pi * tt / tt[-1]) * .25
        at = rng.random() * (sec - 1)
        for r in range(rng.integers(1, 4)): m.add(chirp, at + r * .14, pan=rng.uniform(-.8, .8))
    return m.render(room=1.5, wet=.2)

def amb_tavern(sec=20):
    n = int(sec * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for _ in range(12):   # brouhaha : des « voix » de bruit filtré, au rythme des syllabes
        fc = rng.uniform(250, 900); rate = rng.uniform(3, 6); ph = rng.random() * 6
        talk = np.clip(np.sin(2 * np.pi * rate * t + ph), 0, 1) * (np.sin(2 * np.pi * t / rng.uniform(3, 8) + ph) > -.2)
        y += lowpass(noise(n), fc) * lowpass(talk, 12) * .25
    m = Mix(sec, tail=1.5); m.add(y, 0)
    for _ in range(6):   # chopes qui s'entrechoquent
        at = rng.random() * (sec - 1); dd = int(.4 * SR); tt = np.arange(dd) / SR
        m.add(.2 * sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / .08) for f in (2100, 3470, 5200)), at, pan=rng.uniform(-.6, .6))
    return m.render(room=1.4, wet=.3)


# ---------- champs de bataille : un morceau par champ ----------
def anvil(vel=.4, f=1650):
    """Enclume / marteau de forge : partiels métalliques inharmoniques, très courts."""
    n = int(.9 * SR); tt = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, .35), (2.31, .6, .2), (3.87, .4, .12), (5.6, .25, .06)])
    return vel * (y + .5 * lowpass(noise(n), 6000) * np.exp(-tt / .008))

def saw_stroke(dur, vel=.25):
    """Scie de la scierie : bruit filtré au va-et-vient."""
    n = int(dur * SR); tt = np.arange(n) / SR
    y = noise(n) - lowpass(noise(n), 1500)
    return vel * lowpass(y, 5000) * np.sin(np.pi * tt / tt[-1]) ** 1.5

def ching(vel=.25, open_=True):
    """Petites cymbales khmères (ching) : « ching » ouvert, « chap » étouffé."""
    n = int((.8 if open_ else .12) * SR); tt = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * tt) for f, a in [(3150, 1), (4420, .7), (5930, .5), (7610, .3)])
    return vel * y * np.exp(-tt / (.28 if open_ else .03))

def kong(f, vel=.3):
    """Kong vong : petits gongs accordés en cercle."""
    n = int(1.6 * SR); tt = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, .7), (2.02, .35, .35), (2.95, .15, .2)])
    return vel * y * adsr(n, .002, .2)

def sralai(f, dur, vel=.25):
    """Sralai (hautbois khmer) : son nasal, vibrato large, ornements."""
    n = int(dur * SR); tt = np.arange(n) / SR
    vib = 1 + .012 * np.sin(2 * np.pi * 6.3 * tt) * np.minimum(1, tt / .2)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    y = sum(np.sin(k * ph) * w for k, w in [(1, .5), (2, .8), (3, 1), (4, .7), (5, .45), (6, .3), (7, .2), (8, .12)])
    return vel / 3 * lowpass(y, 3800) * adsr(n, .03, min(.12, dur / 3))

def bell(f, vel=.2, dur=3.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return vel * sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, 1.6), (2.76, .45, .8), (5.4, .2, .4), (.5, .3, 2.2)])

def wind(sec, vel=.12):
    n = int(sec * SR); tt = np.arange(n) / SR
    return vel * lowpass(noise(n), 900) * (.5 + .5 * np.sin(2 * np.pi * tt / (sec / 2)) ** 2)

def bg_wsg():
    """Goulet des Chanteguerres : bataille en forêt. La mineur dorien, flûte des bois, tambours, cors de guerre."""
    bpm = 112; sb = 60 / bpm; bars = 20; m = Mix(bars * 4 * sb)
    prog = ['A', 'A', 'G', 'D']
    for bar in range(bars):
        t0 = bar * 4 * sb; root = prog[(bar // 2) % 4]
        for k, v in [(0, .65), (1.5, .4), (2, .55), (3, .35), (3.5, .45)]:
            m.add(skor('big', v), t0 + k * sb, pan=-.25)
        for k in range(8): m.add(skor('slap', .12 + .06 * (k % 2 == 0)), t0 + k * sb / 2, pan=.35)
        if bar % 2 == 0:
            m.add(bass(hz(root + '2'), 4 * sb, .5), t0, wet=False)
            m.add(strings(hz(root + '3'), 8 * sb, .18), t0, pan=-.3); m.add(strings(hz(root + '3') * 1.5, 8 * sb, .13), t0, pan=.3)
        if bar % 4 == 2:
            m.add(brass(hz('A2'), 1.2 * sb, .28), t0); m.add(brass(hz('E3'), 2.5 * sb, .26), t0 + 1.5 * sb)
    tune = melody_line(['A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5', 'A5'], bars * 4 - 8, .5, 23, rest=.2)
    for b, nn, d in tune: m.add(khloy(hz(nn), d * sb * .95, .26), (8 + b) * sb, pan=.4)
    m.add(wind(bars * 4 * sb, .05), 0, wet=False)
    return m.render(room=2.0, wet=.26)

def bg_ab():
    """Bassin d'Arathi : forge, scierie, mine, écurie. Sol mineur, marteaux, scies, galop, fanfare."""
    bpm = 120; sb = 60 / bpm; bars = 20; m = Mix(bars * 4 * sb)
    prog = ['G', 'G', 'D#', 'F']
    for bar in range(bars):
        t0 = bar * 4 * sb; root = prog[(bar // 2) % 4]
        m.add(skor('big', .6), t0); m.add(skor('big', .5), t0 + 2 * sb)
        for k in range(4):   # galop des chevaux de l'écurie : ta-ta-tam
            for j, d in enumerate((0, .16, .33)): m.add(skor('slap', .14 + .06 * j), t0 + k * sb + d * sb, pan=.4)
        m.add(anvil(.22, 1650), t0 + 1 * sb, pan=-.45); m.add(anvil(.16, 1650 * 1.12), t0 + 3 * sb, pan=-.45)   # la forge
        if bar % 2 == 1: m.add(saw_stroke(1.4 * sb, .12), t0, pan=.55); m.add(saw_stroke(1.4 * sb, .1), t0 + 2 * sb, pan=.55)   # la scierie
        if bar % 2 == 0:
            m.add(bass(hz(root + '2'), 2 * sb, .5), t0, wet=False); m.add(bass(hz(root + '2'), 2 * sb, .45), t0 + 2 * sb, wet=False)
            m.add(strings(hz(root + '3'), 8 * sb, .15), t0)
        if bar % 4 == 0 and bar >= 4:   # fanfare : on prend la base
            for j, (nn, d) in enumerate([('G3', .75), ('G3', .25), ('D4', 1), ('C4', .5), ('A#3', .5), ('D4', 1)]):
                m.add(brass(hz(nn), d * sb * .95, .26), t0 + sum(x[1] for x in [('G3', .75), ('G3', .25), ('D4', 1), ('C4', .5), ('A#3', .5), ('D4', 1)][:j]) * sb, pan=-.1)
        if bar % 8 == 4: m.add(gong(98, 4, .35), t0)
    for b, nn, d in melody_line(['G4', 'A#4', 'C5', 'D5', 'F5', 'G5'], bars * 4 - 8, .5, 29, rest=.3):
        m.add(roneat(hz(nn), d * sb, .18, trem=d >= 1), (8 + b) * sb, pan=.3)
    return m.render(room=1.8, wet=.24)

def bg_angkor():
    """Bataille d'Angkor : un pinpeat en guerre. Roneat rapide, kong vong, sralai, skor thom, ching."""
    bpm = 138; sb = 60 / bpm; bars = 24; m = Mix(bars * 4 * sb)
    pent = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5']
    for bar in range(bars):
        t0 = bar * 4 * sb
        for k in range(4): m.add(ching(.16, open_=(k % 2 == 1)), t0 + k * sb + (sb / 2 if k % 2 == 0 else 0), pan=.5)   # ching / chap
        m.add(skor('big', .7), t0); m.add(skor('dong', .45), t0 + 1.5 * sb); m.add(skor('big', .55), t0 + 2.5 * sb); m.add(skor('slap', .3), t0 + 3 * sb)
        if bar % 2 == 0: m.add(bass(hz('C2'), 4 * sb, .45), t0, wet=False)
        else: m.add(bass(hz('G1'), 4 * sb, .42), t0, wet=False)
        for k in range(8):   # kong vong : un cercle de gongs qui tourne
            m.add(kong(hz(pent[(bar * 3 + k * 2) % 6]) / 2, .13), t0 + k * sb / 2, pan=-.4)
        if bar % 8 == 0: m.add(gong(98, 5, .5), t0)
    for b, nn, d in melody_line(pent, bars * 4, .25, 31, rest=.1):   # roneat ek, en doubles croches
        m.add(roneat(hz(nn), max(d, .25) * sb, .17, trem=d >= 1), b * sb, pan=.25)
    for b, nn, d in melody_line(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], bars * 4 - 16, 1, 37, rest=.3):
        m.add(sralai(hz(nn) / 2, d * sb * .95, .22), (16 + b) * sb, pan=-.1)
    return m.render(room=1.7, wet=.22)

def bg_av():
    """Vallée d'Alterac : la montagne. Ré mineur, lent et lourd, chœur grave, cloches, vent glacé."""
    bpm = 92; sb = 60 / bpm; bars = 16; m = Mix(bars * 4 * sb)
    prog = [('D', 0), ('D', 0), ('A#', 0), ('A#', 0), ('G', 0), ('G', 0), ('A', 1), ('A', 1)]
    for bar in range(bars):
        t0 = bar * 4 * sb; root, maj = prog[bar % 8]
        m.add(skor('big', .75), t0); m.add(skor('big', .5), t0 + 1.5 * sb); m.add(skor('big', .65), t0 + 2 * sb)
        m.add(skor('dong', .3), t0 + 3 * sb); m.add(skor('dong', .3), t0 + 3.5 * sb)
        m.add(bass(hz(root + '1') * 2, 4 * sb, .55), t0, wet=False)
        if bar % 2 == 0:
            m.add(choir(hz(root + '2') * 2, 8 * sb, .2), t0, pan=-.2); m.add(choir(hz(root + '3') * 2 ** ((4 if maj else 3) / 12), 8 * sb, .13), t0, pan=.2)
            m.add(strings(hz(root + '2') * 2, 8 * sb, .16), t0)
        if bar % 4 == 0: m.add(bell(hz('D5'), .12), t0, pan=.5); m.add(bell(hz('A5'), .08), t0 + 2 * sb, pan=-.5)
        if bar in (4, 12):
            for j, (nn, d) in enumerate([('D3', 1.5), ('F3', .5), ('A3', 2), ('G3', 1), ('F3', 1), ('E3', 2)]):
                m.add(brass(hz(nn), d * sb * .95, .3), t0 + sum(x for _, x in [('D3', 1.5), ('F3', .5), ('A3', 2), ('G3', 1), ('F3', 1), ('E3', 2)][:j]) * sb)
        if bar % 8 == 6: m.add(gong(73.4, 5, .45), t0)
    m.add(wind(bars * 4 * sb, .1), 0, wet=False)
    return m.render(room=2.8, wet=.32)

TRACKS = {'bastion': (bastion, 64, False), 'quest': (quest, 64, False), 'dungeon': (dungeon, 64, False), 'boss': (boss, 64, False),
          'bg': (bg, 64, False), 'bg-wsg': (bg_wsg, 64, False), 'bg-ab': (bg_ab, 64, False), 'bg-angkor': (bg_angkor, 64, False), 'bg-av': (bg_av, 64, False), 'raid': (raid, 64, False), 'victory': (victory, 64, False), 'defeat': (defeat, 64, False),
          'amb-sea': (amb_sea, 32, True), 'amb-crypt': (amb_crypt, 32, True), 'amb-forest': (amb_forest, 32, True), 'amb-tavern': (amb_tavern, 32, True)}

if __name__ == '__main__':
    want = sys.argv[1:] or list(TRACKS)
    for k in want:
        fn, kb, mono = TRACKS[k]
        st = fn(); st = st / max(1e-9, np.abs(st).max()) * .89
        save(k, st, kb, mono)
