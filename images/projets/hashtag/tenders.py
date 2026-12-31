"""La bande de tenders entre deux sections : de vrais tenders entiers, posés l'un sur l'autre, jamais tranchés.
   python3 images/projets/hashtag/tenders.py <sea>/outils/3DWEB/sites/hashtag-bangers/images   → m2.webp, à côté
Leur photo (photos/tenders.webp) : chacun est détouré dans son contour, puis reposé en désordre ; la bande se raccorde à elle-même, un morceau qui passe le bord revient de l'autre côté."""
import sys, pathlib
import cv2, numpy as np

ICI = pathlib.Path(__file__).parent
PHOTO = cv2.imread(f"{sys.argv[1]}/photos/tenders.webp")
# Le contour large de chaque tenders ; l'intérieur sûr est ce contour rentré
CONTOURS = {
    "haut": [(396, 72), (470, 85), (560, 125), (680, 165), (765, 225), (802, 290), (780, 332), (715, 312), (600, 292), (520, 262), (455, 225), (408, 208), (418, 186), (398, 160), (410, 132), (394, 104)],  # sans son bout, brûlé par la lumière de la photo
    "milieu": [(362, 400), (440, 385), (520, 372), (610, 358), (700, 388), (790, 410), (840, 470), (826, 516), (740, 530), (640, 540), (560, 548), (470, 525), (385, 490), (355, 440)],
    "bas": [(160, 540), (215, 492), (290, 488), (350, 535), (440, 545), (560, 562), (640, 600), (712, 655), (722, 700), (680, 742), (600, 738), (500, 736), (400, 722), (300, 695), (225, 650), (178, 600)],
}


def detourer(points):
    h, w = PHOTO.shape[:2]
    large = cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array(points)], 1)
    sur = cv2.erode(large, np.ones((45, 45)))
    m = np.where(sur > 0, cv2.GC_FGD, np.where(large > 0, cv2.GC_PR_FGD, cv2.GC_BGD)).astype(np.uint8)
    b, g, r = cv2.split(PHOTO.astype(int))
    m[(large > 0) & (sur == 0) & (b > g - 6)] = cv2.GC_BGD  # le rose et le blanc du fond : jamais du tenders, toujours plus jaune que bleu
    cv2.grabCut(PHOTO, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = np.isin(m, (1, 3)).astype(np.uint8) * large
    n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    a = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((7, 7)))
    a = cv2.erode(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((3, 3)))
    # la couleur du bord est reprise au dedans : aucun liseré rose
    dedans = cv2.erode(a, np.ones((9, 9)))
    _, ou = cv2.distanceTransformWithLabels(1 - dedans, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(dedans > 0)
    coul = np.zeros((ou.max() + 1, 3), np.uint8)
    coul[ou[ys, xs]] = PHOTO[ys, xs]
    im = np.where((dedans > 0)[..., None], PHOTO, cv2.addWeighted(coul[ou], 0.6, PHOTO, 0.4, 0))
    x, y, l, k = cv2.boundingRect(a)
    alpha = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.9)
    return np.dstack([im, (alpha * 255).astype(np.uint8)])[max(0, y - 3) : y + k + 3, max(0, x - 3) : x + l + 3]


def poser(toile, piece, cx, cy, angle, taille, miroir):
    if miroir:
        piece = piece[:, ::-1]
    h, w = piece.shape[:2]
    c = int(np.hypot(h, w) * taille) + 4
    M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, taille)
    M[:, 2] += c / 2 - np.array([w / 2, h / 2])
    pre = piece.astype(np.float32)
    pre[..., :3] *= pre[..., 3:] / 255
    t = cv2.warpAffine(pre, M, (c, c), flags=cv2.INTER_AREA if taille < 1 else cv2.INTER_CUBIC)
    L = toile.shape[1]
    y0 = int(cy - c / 2)
    cols = (np.arange(c) + int(cx - c / 2)) % L  # ce qui passe le bord revient de l'autre côté
    for y in range(c):
        if 0 <= y + y0 < toile.shape[0]:
            toile[y + y0, cols] = t[y] + toile[y + y0, cols] * (1 - t[y, :, 3:] / 255)


P = {n: detourer(c) for n, c in CONTOURS.items()}
L, H = 1800, 620
toile = np.zeros((H, L, 4), np.float32)
# (lequel, x, y, angle, taille, retourné) : trois rangs serrés, du fond vers nous, un peu plus sombres au fond ; jamais deux voisins pareils
RANGS = [(0.84, [("milieu", 930, 325, 4, 0.8, 1), ("bas", 1770, 245, 6, 0.8, 0), ("milieu", 1450, 245, 4, 0.8, 0), ("bas", 120, 215, 10, 0.8, 1), ("haut", 430, 205, 20, 0.8, 0), ("milieu", 740, 215, -4, 0.8, 1), ("bas", 1030, 212, 14, 0.8, 0), ("haut", 1340, 215, -14, 0.8, 1), ("milieu", 1640, 205, 14, 0.82, 0)]),
         (0.93, [("milieu", 270, 285, 8, 0.84, 0), ("bas", 590, 290, -8, 0.82, 1), ("haut", 890, 285, 12, 0.84, 0), ("milieu", 1190, 290, -10, 0.84, 1), ("bas", 1500, 285, 14, 0.82, 0), ("haut", 1780, 285, 4, 0.86, 1)]),
         (1.0, [("haut", 110, 350, 12, 0.88, 0), ("bas", 440, 360, 4, 0.86, 0), ("milieu", 760, 370, 0, 0.86, 0), ("bas", 1090, 362, 16, 0.86, 1), ("haut", 1400, 368, 12, 0.86, 0), ("milieu", 1660, 362, -12, 0.8, 1)])]
for clarte, rang in RANGS:
    for nom, *q in rang:
        poser(toile, P[nom] * np.array([clarte, clarte, clarte, 1], np.float32), *q)
ys = np.where((toile[..., 3] > 20).any(1))[0]
t = toile[ys[0] - 2 : ys[-1] + 3]
t[..., :3] /= np.maximum(t[..., 3:] / 255, 1e-3)
t = cv2.resize(t.clip(0, 255).astype(np.uint8), None, fx=1500 / L, fy=1500 / L, interpolation=cv2.INTER_AREA)
cv2.imwrite(str(ICI / "m2.webp"), t, [cv2.IMWRITE_WEBP_QUALITY, 88])
plein = (t[..., 3] > 250).mean(1)
print(t.shape, "lignes pleines", [round(i / t.shape[0], 3) for i in np.where(plein >= 1)[0][[0, -1]]] if (plein >= 1).any() else round(plein.max(), 3))
