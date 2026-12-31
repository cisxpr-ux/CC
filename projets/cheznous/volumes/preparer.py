"""Prépare les volumes de la fiche Chez Nous depuis l'atelier du vrai site (SEA, outils/3DWEB/sites/chez-nous). python3 preparer.py <atelier>
Les images vont dans images/projets/cheznous/ ; formes.json : le bord exact de chaque objet, relevé dans son image, autour de son milieu (1 = la moitié de sa largeur). On corrige l'image là-bas, puis on relance."""
import json, os, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image
A = sys.argv[1]; ICI = os.path.dirname(os.path.abspath(__file__)); OU = f"{ICI}/../../../images/projets/cheznous"; F = {}

def bords(im, fin, pas=None):
    """Le tour de l'objet et ses trous, en points ; `pas` : un seul tour, en autant de points égaux."""
    a = np.pad(np.asarray(im)[..., 3], 4); g = 3; a = cv2.GaussianBlur(cv2.resize(a, None, fx=g, fy=g, interpolation=cv2.INTER_CUBIC), (0, 0), 3); C, H = cv2.findContours((a > 128).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    met = lambda c: [[round(float((x / g - 4) / im.width * 2 - 1), 4), round(float(-((y / g - 4) - im.height / 2) / im.width * 2), 4)] for x, y in c]
    gros = max(range(len(C)), key=lambda k: cv2.contourArea(C[k])); c = C[gros][:, 0]
    if pas: l = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[c, c[:1]], axis=0).T))]; t = np.linspace(0, l[-1], pas, endpoint=False); return met(np.c_[np.interp(t, l, np.r_[c[:, 0], c[0, 0]]), np.interp(t, l, np.r_[c[:, 1], c[0, 1]])])
    simple = lambda c: met(cv2.approxPolyDP(c, fin * g, True)[:, 0])
    return dict(tour=simple(C[gros]), trous=[simple(C[k]) for k in range(len(C)) if H[0][k][3] == gros and cv2.contourArea(C[k]) > 160 * g * g])
def garde(nom, source, large=None, **k):
    im = Image.open(f"{A}/{source}").convert("RGBA"); im = im.crop(im.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())
    if large and im.width > large: im = im.resize((large, round(im.height * large / im.width)), Image.LANCZOS)
    im.save(f"{OU}/{nom}.webp", quality=90, method=6)
    if k: F[nom] = dict(haut=round(im.height / im.width, 4), bord=bords(im, **k))

# les six matières de « Plus qu'un restaurant, une famille » ; le kilim est un tissu, son image suffit
for n in "iznik cuivre inox ebru".split(): garde(n, f"plaques/{n}.webp", fin=0, pas=300)
garde("kilim", "plaques/kilim.webp"); F["kilim"] = dict(haut=.6856)
# la plaque d'inox perd ses vis dessinées, de vraies vis les remplacent ; le store se démonte : sa toile sans le blanc entre ses festons, et son comptoir
v = np.asarray(Image.open(f"{OU}/inox.webp").convert("RGBA"), np.float32).copy()
for x, y in ((76, 76), (684, 76), (76, 484), (684, 484)): k = np.linspace(0, 1, 46)[None, :, None]; c = np.s_[y - 23:y + 23, x - 23:x + 23]; v[c] = v[c][:, :1] * (1 - k) + v[c][:, -1:] * k
Image.fromarray(v.astype(np.uint8)).save(f"{OU}/inox.webp", quality=90, method=6)
v = np.asarray(Image.open(f"{A}/plaques/store.webp").convert("RGBA")).copy(); Image.fromarray(v[368:410, 28:888]).save(f"{OU}/comptoir.webp", quality=90, method=6)
v = v[:134]; v[84:][v[84:, :, :3].min(2) > 150] = 0; Image.fromarray(v).save(f"{OU}/toile.webp", quality=90, method=6)
# les pièces : le livreur, sa table, la montgolfière, la carte, les deux boutons
for n, s, l in (("roule", "livreur/roule.webp", None), ("mange", "livreur/mange.webp", None), ("emporte", "livreur/emporte.webp", None), ("ballon", "scene/ballon.webp", None), ("tacos", "detoures/tacos-pose.webp", 520), ("menu", "objets/menu.webp", None)): garde(n, s, l, fin=.55)
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, "outils/enseignes.py", t], cwd=A, check=True)
    for n in ("commander", "panier"): garde(n, os.path.relpath(f"{t}/{n}.webp", A), fin=0, pas=360)
    Image.open(f"{t}/visiter.webp").save(f"{OU}/../../boutons/visiter-cheznous.webp", quality=92, method=6)
Image.open(f"{A}/scene/turquie.webp").save(f"{OU}/nuit.webp", quality=82, method=6)
# la broche : le milieu de son dessin, déroulé, ses bouts fondus l'un dans l'autre : il se répète trois fois autour d'elle, et son profil
im = np.asarray(Image.open(f"{A}/planches/nuit-broche.png").convert("RGB"), np.float32); X0, Y0, MILIEU = 60, 170, 186
P = np.array([[111, 40, 14], [117, 58, 58], [130, 98, 98], [150, 114, 112], [170, 121, 121], [200, 111, 114], [250, 104, 107], [300, 97, 100], [350, 88, 92], [400, 80, 84], [450, 72, 78], [500, 64, 70], [550, 56, 63], [600, 45, 53], [616, 34, 42]], np.float32)
y = np.linspace(P[0, 0], P[-1, 0], 1024); g, d = np.interp(y, P[:, 0], P[:, 1]) - 5, np.interp(y, P[:, 0], P[:, 2]) - 5; a = np.linspace(-1.12, 1.12, 640); s = np.sin(a)
x = MILIEU + np.where(s < 0, s * g[:, None], s * d[:, None]); m = cv2.remap(im, (x + X0).astype(np.float32), (np.repeat(y[:, None], 640, 1) + Y0).astype(np.float32), cv2.INTER_CUBIC)
k = np.linspace(0, 1, 128)[None, :, None]; m = np.hstack([m[:, 512:] * (1 - k) + m[:, :128] * k, m[:, 128:512]])
Image.fromarray(m.clip(0, 255).astype(np.uint8)).save(f"{OU}/broche.webp", quality=88, method=6)
F["broche"] = [[round(float(r), 4), round(float(1 - 2 * k / 23), 4)] for k, r in enumerate(np.interp(np.linspace(P[0, 0], P[-1, 0], 24), P[:, 0], P[:, 1:].mean(1)) * 2 / (P[-1, 0] - P[0, 0]))]
json.dump(F, open(f"{ICI}/formes.json", "w"), separators=(",", ":")); print({k: len(json.dumps(v)) for k, v in F.items()})
