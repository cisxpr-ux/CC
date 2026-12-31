# Le logo : chaque pièce de dessin.html, rendue seule, reçoit un trait noir puis un ourlet blanc, comme l'enseigne ; puis elles se rangent, séparées toutes du même AIR (Clément, 31/12/2026, 16 h 45).
#   python3 finir.py dossier ../logo.webp      dossier : 0.png à 6.png, dans l'ordre R U B I X ' Z ; l'apostrophe se pose à AIR du X et à AIR du Z
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as loin, label
NOIR, BLANC, AIR, M, LARGE = 17, 33, 26, 70, 4200

def ourler(chemin):
    a = np.asarray(Image.open(chemin).convert('RGBA')).astype(float) / 255
    a = np.pad(a, ((M + 200, M), (M, M), (0, 0))); d = loin(a[..., 3] < .5)
    rampe = lambda r: np.clip(r + .5 - d, 0, 1)[..., None]
    rgb = np.ones(a.shape[:2] + (3,)) * np.array([1, .99, .965]); al = rampe(BLANC); trous, n = label(al[..., 0] < .99)
    for t in range(1, n + 1):
        if (trous == t).sum() < 900: al[trous == t] = 1   # un œil de lettre presque refermé se referme
    rgb = rgb * (1 - rampe(NOIR)) + np.array([23, 16, 31]) / 255 * rampe(NOIR)
    k = a[..., 3:4]; o = np.dstack([rgb * (1 - k) + a[..., :3] * k, al])
    x = np.where(o[..., 3].any(0))[0]; return o[:, x[0]:x[-1] + 1]

def caler(plein, piece):
    """Le plus à gauche où la pièce reste à AIR de tout ce qui est posé."""
    if not plein.any(): return 40
    d = loin(~plein); m = piece[..., 3] > .5; y, x = np.where(m & (loin(m) < 1.6)); a, b = 0, LARGE - piece.shape[1] - 1
    x0 = np.where(plein.any(0))[0].max() - piece.shape[1] // 2; a = max(0, x0 - piece.shape[1])
    while b - a > 1:
        c = (a + b) // 2; libre = all(d[y, x + e].min() >= AIR for e in (c,))
        a, b = (a, c) if libre else (c, b)
    return b

P = [ourler(f'{sys.argv[1]}/{i}.png') for i in range(7)]; H = P[0].shape[0]; toile = np.zeros((H, LARGE, 4)); plein = np.zeros((H, LARGE), bool)
def poser(piece, x):
    z = toile[:, x:x + piece.shape[1]]; k = piece[..., 3:4]; z[..., :3] = z[..., :3] * (1 - k) + piece[..., :3] * k; z[..., 3:] = np.maximum(z[..., 3:], k); plein[:, x:x + piece.shape[1]] |= piece[..., 3] > .5
for i in range(5): poser(P[i], caler(plein, P[i]))
# L'apostrophe : la hauteur où elle est aussi près du X que du Z, le Z restant à AIR du X
z = caler(plein, P[6]); zed = np.zeros_like(plein); zed[:, z:z + P[6].shape[1]] = P[6][..., 3] > .5; dx, dz = loin(~plein), loin(~zed); choix = None
m = P[5][..., 3] > .5; y, x = np.where(m & (loin(m) < 1.6))
for dy in range(-int(y.min()), H // 2 - int(y.max()), 2):   # une apostrophe reste en haut
    for X in range(z - 260, z + 200, 2):
        a, b = dx[y + dy, x + X].min(), dz[y + dy, x + X].min()
        if min(a, b) >= AIR and (choix is None or max(a, b) < choix[2]): choix = (dy, X, max(a, b))
dy, X, _ = choix; ap = np.roll(P[5], dy, 0); poser(ap, X); poser(P[6], z)
o = Image.fromarray((toile * 255).round().astype('uint8'), 'RGBA'); o = o.crop(o.getbbox()); o = o.resize((1200, round(o.height * 1200 / o.width)), Image.LANCZOS); o.save(sys.argv[2], quality=90, method=6); print(o.size, choix)
