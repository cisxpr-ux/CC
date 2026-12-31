# Le logo : l'image nue de dessin.html, puis un trait noir, puis un ourlet blanc, comme l'enseigne.   python3 finir.py nu.png ../logo.webp
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as loin
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(im).astype(float) / 255; M = 70
a = np.pad(a, ((M, M), (M, M), (0, 0))); d = loin(a[..., 3] < .5)
noir, blanc = 17, 33; rampe = lambda r: np.clip(r + .5 - d, 0, 1)[..., None]
rgb = np.ones(a.shape[:2] + (3,)) * np.array([1, .99, .965]); al = rampe(blanc)
rgb = rgb * (1 - rampe(noir)) + np.array([23, 16, 31]) / 255 * rampe(noir)
k = a[..., 3:4]; rgb = rgb * (1 - k) + a[..., :3] * k
o = Image.fromarray((np.dstack([rgb, al]) * 255).round().astype('uint8'), 'RGBA'); o = o.crop(o.getbbox()); o = o.resize((1200, round(o.height * 1200 / o.width)), Image.LANCZOS); o.save(sys.argv[2], quality=90, method=6); print(o.size)
