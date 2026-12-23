"""The sky behind the film's last shot: the Milky Way as a crew member photographed it from the International Space Station
(NASA/JAXA, iss073e0516005, 23 August 2025). The station moved while the shutter was open, so every star is a short streak.
This takes the streaks out, keeps the glow and dust, and puts each star back as a point: same place, brightness and colour.
python3 milkyway.py iss073e0516005~orig.jpg OUT"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

W, H = 2880, 1620
TURN, MIDDLE, WIDE = 118, (3700, 2350), 3900  # turned so that the band crosses the frame; clear of the Earth and the solar panel
m = Image.open(sys.argv[1]).convert("RGB")
high = WIDE * H / W
r = int(np.hypot(WIDE, high) / 2) + 40
part = m.crop((MIDDLE[0] - r, MIDDLE[1] - r, MIDDLE[0] + r, MIDDLE[1] + r)).rotate(TURN, Image.BICUBIC)
part = part.crop((int(r - WIDE / 2), int(r - high / 2), int(r + WIDE / 2), int(r + high / 2))).resize((W, H), Image.LANCZOS)

small = part.resize((W // 2, H // 2), Image.BOX)
glow = small.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.8)).resize((W, H), Image.BICUBIC)
a, g = np.asarray(part, np.float32) / 255, np.asarray(glow, np.float32) / 255
over = ndimage.gaussian_filter((a - g).max(2), 1.1)
spots, n = ndimage.label(over > 0.07)
which = np.arange(1, n + 1)
size = ndimage.sum(np.ones_like(over), spots, which)
light = np.stack([ndimage.sum(np.clip(a[..., c] - g[..., c], 0, 1), spots, which) for c in range(3)], 1)
places = np.array(ndimage.center_of_mass(over, spots, which))
keep = size >= 5
light, places = light[keep], places[keep]
print(len(places), "stars")

out = np.clip(g - 0.045, 0, 1) ** 1.22 * 1.35
grain = np.random.default_rng(3).normal(0, 1, (H, W, 1))
out = out + ndimage.gaussian_filter(grain, (0.6, 0.6, 0)) * 0.006
for (y, x), c in zip(places, light):
    total = c.sum() / 3
    tint = c / max(c.max(), 1e-6) * 0.6 + 0.4
    s = 0.72 + min(total, 60) ** 0.5 * 0.075
    peak = min(1.0, 0.10 + total ** 0.62 * 0.085)
    q = int(s * 5) + 2
    x0, y0 = int(x) - q, int(y) - q
    if x0 < 0 or y0 < 0 or x0 + 2 * q >= W or y0 + 2 * q >= H:
        continue
    yy, xx = np.mgrid[y0:y0 + 2 * q + 1, x0:x0 + 2 * q + 1]
    d = ((xx - x) ** 2 + (yy - y) ** 2) / (s * s)
    out[y0:y0 + 2 * q + 1, x0:x0 + 2 * q + 1] += ((np.exp(-d / 2) + 0.05 / (1 + d)) * peak)[..., None] * tint
Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(sys.argv[2], quality=93)
