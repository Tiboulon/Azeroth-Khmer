#!/usr/bin/env python3
"""Dessine le fond « carte d'explorateur » de l'app (img/bg-map.svg).
Croquis original au trait : côtes hachurées, montagnes, forêts, chemins, rose des vents.
Relancer après modification : python tools/make_bg.py"""
import math, os, random

random.seed(7)
W, H = 900, 1600
INK = "#d8b66a"
out = []


def P(pts, close=False):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return d + (" Z" if close else "")


def smooth(pts):
    """Chemin lissé (Catmull-Rom → Bézier)."""
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def island(cx, cy, rx, ry, n=46, rough=0.18):
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 1 + rough * (math.sin(a * 2 + cx) * .6 + math.sin(a * 5 + cy) * .35 + math.sin(a * 11 + cx) * .12 + random.uniform(-.12, .12))
        pts.append((cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)))
    pts.append(pts[0])
    return pts


def coast(pts, w=1.6):
    out.append(f'<path d="{smooth(pts)}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round"/>')
    # hachures vers la mer
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    for i in range(0, len(pts) - 1):
        x, y = pts[i]
        dx, dy = x - cx, y - cy; L = math.hypot(dx, dy) or 1
        for k in (1, 2):
            if random.random() < .75:
                a = 6 + k * 7
                out.append(f'<path d="M{x + dx / L * a:.1f},{y + dy / L * a:.1f} l{dx / L * (5 - k):.1f},{dy / L * (5 - k):.1f}" stroke="{INK}" stroke-width=".8" opacity=".7"/>')


def mountain(x, y, s=1.0):
    h, w = 22 * s, 16 * s
    out.append(f'<path d="M{x - w:.1f},{y:.1f} L{x:.1f},{y - h:.1f} L{x + w:.1f},{y:.1f}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-linejoin="round"/>')
    for k in range(3):
        out.append(f'<path d="M{x + 2 + k * 3:.1f},{y - h + 6 + k * 4:.1f} l{4:.1f},{6:.1f}" stroke="{INK}" stroke-width=".7"/>')


def tree(x, y, s=1.0):
    out.append(f'<path d="M{x:.1f},{y:.1f} v{-6 * s:.1f}" stroke="{INK}" stroke-width="1"/>')
    out.append(f'<circle cx="{x:.1f}" cy="{y - 10 * s:.1f}" r="{5 * s:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')


def tower(x, y):
    out.append(f'<path d="M{x - 7},{y} v-22 h3 v4 h3 v-4 h2 v4 h3 v-4 h3 v22 Z M{x - 2},{y} v-7 a2,2 0 0 1 4,0 v7" fill="none" stroke="{INK}" stroke-width="1.2"/>')
    out.append(f'<path d="M{x},{y - 26} v-12 l8,3 l-8,3" fill="none" stroke="{INK}" stroke-width="1"/>')


def waves(x, y, n=3):
    for i in range(n):
        out.append(f'<path d="M{x + i * 14},{y + (i % 2) * 6} q4,-4 8,0 q4,4 8,0" fill="none" stroke="{INK}" stroke-width=".9" opacity=".8"/>')


def compass(x, y, r):
    out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{INK}" stroke-width="1.2"/>')
    out.append(f'<circle cx="{x}" cy="{y}" r="{r * .82}" fill="none" stroke="{INK}" stroke-width=".6" stroke-dasharray="2 4"/>')
    for i in range(16):
        a = math.pi * 2 * i / 16; L = r * (1.25 if i % 4 == 0 else .9 if i % 2 == 0 else .6)
        w = math.pi / 16
        pts = [(x, y), (x + math.cos(a - w) * r * .18, y + math.sin(a - w) * r * .18), (x + math.cos(a) * L, y + math.sin(a) * L), (x + math.cos(a + w) * r * .18, y + math.sin(a + w) * r * .18)]
        out.append(f'<path d="{P(pts, True)}" fill="{INK if i % 4 == 0 else "none"}" fill-opacity=".35" stroke="{INK}" stroke-width=".8"/>')
    out.append(f'<text x="{x}" y="{y - r * 1.38}" text-anchor="middle" font-family="Georgia,serif" font-size="{r * .38:.0f}" fill="{INK}">N</text>')


def route(pts):
    out.append(f'<path d="{smooth(pts)}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-dasharray="6 6" opacity=".9"/>')
    x, y = pts[-1]
    out.append(f'<path d="M{x - 6},{y - 6} l12,12 M{x + 6},{y - 6} l-12,12" stroke="{INK}" stroke-width="2"/>')


def ship(x, y):
    out.append(f'<path d="M{x - 16},{y} q16,10 32,0 Z M{x},{y} v-26 M{x},{y - 24} q12,8 0,18 M{x},{y - 22} q-10,7 0,14" fill="none" stroke="{INK}" stroke-width="1.1"/>')


def serpent(x, y):
    out.append(f'<path d="M{x},{y} q10,-18 20,0 q10,18 20,0 q10,-18 20,0" fill="none" stroke="{INK}" stroke-width="1.4"/>')
    out.append(f'<path d="M{x + 60},{y} q8,-10 14,-4 l-6,6" fill="none" stroke="{INK}" stroke-width="1.2"/>')


# grille de latitudes et longitudes
for gx in range(0, W + 1, 150):
    out.append(f'<path d="M{gx},0 V{H}" stroke="{INK}" stroke-width=".5" stroke-dasharray="1 7" opacity=".6"/>')
for gy in range(0, H + 1, 150):
    out.append(f'<path d="M0,{gy} H{W}" stroke="{INK}" stroke-width=".5" stroke-dasharray="1 7" opacity=".6"/>')

# continents et îles
west = island(180, 520, 210, 380, 60, .22)
east = island(700, 980, 230, 420, 60, .2)
coast(west); coast(east)
for cx, cy, rx, ry in [(560, 230, 70, 45), (420, 1380, 60, 40), (90, 1150, 45, 70), (820, 330, 40, 30)]:
    coast(island(cx, cy, rx, ry, 28, .25), 1.2)

# reliefs, forêts, villes
for i in range(9):
    mountain(130 + (i % 3) * 34 + random.uniform(-6, 6), 380 + (i // 3) * 26 + random.uniform(-4, 4), random.uniform(.8, 1.2))
for i in range(8):
    mountain(650 + (i % 4) * 30 + random.uniform(-5, 5), 760 + (i // 4) * 28, random.uniform(.8, 1.3))
for i in range(14):
    tree(170 + random.uniform(-50, 60), 680 + random.uniform(-40, 50), random.uniform(.8, 1.2))
for i in range(12):
    tree(760 + random.uniform(-60, 50), 1170 + random.uniform(-40, 40), random.uniform(.8, 1.1))
tower(240, 300); tower(650, 1080); tower(780, 1320)

# rivières
out.append(f'<path d="{smooth([(150, 420), (190, 520), (160, 600), (210, 700), (250, 820)])}" fill="none" stroke="{INK}" stroke-width="1"/>')
out.append(f'<path d="{smooth([(690, 800), (720, 900), (690, 990), (740, 1100)])}" fill="none" stroke="{INK}" stroke-width="1"/>')

# chemins et mer
route([(240, 300), (300, 520), (420, 700), (520, 860), (650, 1080)])
route([(650, 1080), (720, 1220), (780, 1320)])
for x, y in [(430, 420), (480, 600), (330, 1000), (520, 1250), (110, 1350), (790, 600), (380, 160)]:
    waves(x, y)
ship(460, 520); ship(300, 1220)
serpent(500, 1470)
compass(760, 160, 70)

# cartouche
out.append(f'<path d="M40,1520 h320 M40,1528 h320" stroke="{INK}" stroke-width="1"/>')
out.append(f'<text x="200" y="1508" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="{INK}">Carte d\'Azeroth</text>')

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">'
       + "".join(out) + "</svg>")
os.makedirs("img", exist_ok=True)
open("img/bg-map.svg", "w", encoding="utf-8").write(svg)
print(f"img/bg-map.svg : {len(svg) // 1024} Ko")
