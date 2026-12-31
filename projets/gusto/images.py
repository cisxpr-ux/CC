#!/usr/bin/env python3
"""Les images de la direction artistique de Gusto, tirées des planches et des photos du vrai site ; rien n'est dessiné à la main.
   python3 images.py <SEA>/outils/3DWEB/sites/gusto <Site-Gusto>/i   → images/projets/gusto/da/"""
import glob, sys, os
import numpy as np, cv2
from PIL import Image

ATELIER, SITE = sys.argv[1] + '/planches/', sys.argv[2] + '/'
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../images/projets/gusto/da/')
site = lambda n: Image.open(glob.glob(f'{SITE}{n}.*.webp')[0]).convert('RGBA')
tab = lambda im: np.asarray(im).astype(np.float32) / 255
def poser(a, nom, q=86, large=None):
    im = a if isinstance(a, Image.Image) else Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    if large: im = im.resize((large, round(im.height * large / im.width)), Image.LANCZOS)
    im.save(f'{SORTIE}{nom}.webp', quality=q, method=6); print(nom, im.size, os.path.getsize(f'{SORTIE}{nom}.webp') // 1024, 'Ko')
def rogner(im, air=2):
    x, y, X, Y = im.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox(); return im.crop((max(0, x - air), max(0, y - air), X + air, Y + air))
def detourer(chemin, zone=None):
    """Le fond bleu des planches s'en va, et le bleu resté dans les bords avec lui"""
    a = tab(Image.open(chemin).convert('RGB')); a = a if zone is None else a[zone[1]:zone[3], zone[0]:zone[2]]
    r, v, b = a[..., 0], a[..., 1], a[..., 2]; alpha = 1 - np.clip((b - np.maximum(r, v) - .02) / .3, 0, 1); alpha = np.clip((alpha - .35) / .6, 0, 1)
    b = np.minimum(b, np.maximum(r, v)); return rogner(Image.fromarray((np.dstack([r, v, b, alpha]) * 255).astype(np.uint8)))
def bruit(t, pas, graine):
    g = np.random.default_rng(graine).random((t // pas + 2, t // pas + 2)).astype(np.float32); return cv2.resize(g, (t, t), interpolation=cv2.INTER_CUBIC)
def polaire(t):
    y, x = np.mgrid[0:t, 0:t].astype(np.float32); x = (x + .5) / t * 2 - 1; y = (y + .5) / t * 2 - 1; return np.hypot(x, y), np.arctan2(y, x)
def meler(bas, haut, m): return bas * (1 - m[..., None]) + haut * m[..., None]

# La pizza entière : leur croûte dorée, leur sauce, puis le fromage fondu de leur Margherita
T = 1000; r, a = polaire(T); taille = lambda n: tab(site(n).resize((T, T), Image.LANCZOS))
flou = (bruit(T, 40, 3) - .5) * .09 + (bruit(T, 14, 5) - .5) * .05
doree, sauce = taille('etape-doree'), taille('etape-sauce'); petit = round(T * .84); fromage = np.zeros((T, T, 4), np.float32); c = (T - petit) // 2; fromage[c:c + petit, c:c + petit] = tab(site('g-margherita').resize((petit, petit), Image.LANCZOS))   # réduite : ses olives restent entières
bas = meler(doree, sauce, np.clip((.775 + flou * .5 - r) / .03, 0, 1) * np.clip((sauce[..., 0] - sauce[..., 1] - .12) / .2, 0, 1)); entiere = meler(bas, fromage, np.clip((.72 + flou - r) / .035, 0, 1)); entiere[..., 3] = doree[..., 3]
poser(entiere, 'pizza', 84)

# La croûte grillée : un vrai morceau du bord, celui qui a le plus cuit
arc = np.radians(23); centre = max(np.radians(np.arange(-180, 180, 5)), key=lambda c: -doree[..., :3].mean(2)[(np.abs(np.angle(np.exp(1j * (a - c)))) < arc) & (r > .84) & (r < .97)].mean())
ecart = np.abs(np.angle(np.exp(1j * (a - centre)))); m = np.clip((.735 + flou * .5 - r) / -.012, 0, 1) * np.clip((arc + flou * .8 - ecart) / .014, 0, 1)
grille = doree.copy(); lum = grille[..., :3].mean(2, keepdims=True); grille[..., :3] = grille[..., :3] ** 1.55 * (.42 + .55 * lum); grille[..., 3] *= m
im = Image.fromarray((np.clip(grille, 0, 1) * 255).astype(np.uint8)).rotate(np.degrees(centre) + 90, Image.BICUBIC); poser(rogner(im), 'croute')

# Les ingrédients
for n, s in dict(tomate='i-demi', basilic='i-basilic', farine='i-farine').items(): poser(rogner(site(s)), n)
fondu = detourer(ATELIER + 'planche-dinde-raclette.jpg', (460, 60, 985, 500)); poser(fondu, 'fromage', 88)
poser(rogner(site('i-cheddar')), 'cheddar')

# La planche ronde, en chêne, vue de trois quarts : le dessus, puis la tranche
L, H, ep = 1500, 560, 46; bois = tab(site('bois'))[..., :3]; ax, ay = L / 2 - 4, (H - ep) / 2 - 4; cx, cy = L / 2, ay + 4
y, x = np.mgrid[0:H, 0:L].astype(np.float32); u, v = (x - cx) / ax, (y - cy) / ay; dessus = np.hypot(u, v); fuite = 1 - v * .16
tex = lambda s, t: cv2.remap(bois, np.clip((s * .42 + .5) * 1399, 0, 1399).astype(np.float32), np.clip((t * .42 + .5) * 1399, 0, 1399).astype(np.float32), cv2.INTER_LINEAR)
haut = tex(u * fuite, v * fuite); chanfrein = np.clip((dessus - .972) / .02, 0, 1)[..., None]; haut = haut * (1 + .10 * chanfrein)
bord = np.sqrt(np.clip(1 - u * u, 0, 1)); prof = (y - cy - ay * bord) / ep; tranche = tex(np.arcsin(np.clip(u, -1, 1)) / 1.571, np.clip(prof, 0, 1) * .12 + .7) * (.50 + .16 * (1 - np.clip(prof, 0, 1)))[..., None] * (1 - .3 * u * u)[..., None]
dedans = np.clip((1 - dessus) * ay + .5, 0, 1); cote = np.clip((1 - np.abs(u)) * ax, 0, 1) * np.clip((1 - prof) * ep + .5, 0, 1) * (y > cy)
poser(np.dstack([meler(tranche, haut, dedans), np.maximum(dedans, cote)]), 'planche', 84)

# Les matières : le disque de pâte, la sauce étalée, le chêne rond, la farine en nappe
for n in ('pate', 'sauce'): poser(detourer(f'{ATELIER}etape-{n}.jpg').resize((900, 900), Image.LANCZOS), n, 86)
F = 640; brut = tab(site('s-farine')); bande = brut[150:250]; hasard = np.random.default_rng(7); somme, poids = np.zeros((F, F, 3), np.float32), np.zeros((F, F, 1), np.float32) + 1e-4; fen = np.outer(np.hanning(100), np.hanning(100))[..., None].astype(np.float32) ** .6
for i in range(900):
    s = hasard.integers(0, bande.shape[1] - 100); X, Y = hasard.integers(-50, F - 50, 2); g = bande[:, s:s + 100]; g = np.rot90(g, hasard.integers(4)); ex, ey = max(0, -X), max(0, -Y); fx, fy = min(100, F - X), min(100, F - Y); k = fen[ey:fy, ex:fx] ** 5 * g[ey:fy, ex:fx, 3:]
    somme[Y + ey:Y + fy, X + ex:X + fx] += g[ey:fy, ex:fx, :3] * k; poids[Y + ey:Y + fy, X + ex:X + fx] += k
nappe = somme / poids; nappe = (nappe - nappe.mean()) * .7 + [.955, .945, .925]; poser(nappe, 'farine-nappe', 80)
poser(site('bois').crop((0, 0, 1000, 1000)), 'chene', 80, 900); poser(site('nappe'), 'nappe', 84)

# Huit parts, huit pizzas de leur carte : la roue
for i, n in enumerate(['margherita', 'chorizo', 'boisee', 'reine', '4_fromages', 'vegetarienne', 'royale', 'saumon']):
    p = tab(site('g-' + n).rotate([20, 0, 0, 40, 150, 0, 0, 0][i], Image.BICUBIC)); t = p.shape[0]; R, A = polaire(t); e = np.abs(np.angle(np.exp(1j * (A + np.pi / 2)))); f = (bruit(t, 26, i) - .5) * .014
    p[..., 3] *= np.clip((np.pi / 8 - e) * R * t / 2 - 2.5 + f * t / 2, 0, 1); large = int(t / 2 * np.sin(np.pi / 8)) + 3; poser(p[:t // 2, t // 2 - large:t // 2 + large], f'part{i}', 82)

# Les pièces : leur four, leurs tiramisus, leur téléphone, leur boîte
poser(detourer(ATELIER + 'commande/four.webp'), 'four', 84, 760); poser(detourer(ATELIER + 'commande/telephone.webp'), 'telephone', 86, 620)
for n in ('speculoos', 'oreo', 'cookies'): poser(detourer(f'{ATELIER}tiramisus/{n}.webp'), n, 84, 520)
for n in ('carton-dessus', 'carton-nu', 'carton-cote'): poser(site(n), n, 80, 640)
for n in ('roulette', 'i-rouleau', 'boule-pate'): poser(rogner(site(n)), n.replace('i-', '').replace('-pate', ''), 88)
poser(site('g-margherita'), 'cuite', 82, 560); poser(site('etape-crue'), 'crue', 82, 560)
