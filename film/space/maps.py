"""Saturn for the film's last shot, from two Cassini photographs: PIA11142 (the rings, inside to outside) and PIA12513 (half the globe, seen side on).
python3 maps.py FOLDER OUT"""
import sys
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1:3]
# The rings: distance from the middle in planet radii, against pixels of the scan, at edges with known places.
px = [1190, 8090, 10600, 11040, 11625]; km = [74658, 117580, 133589, 136775, 140180]
scan = np.asarray(Image.open(f"{src}/PIA11142.jpg").convert("RGB"), float)[700:740].mean(0) / 255
R0, R1, N = 1.22, 2.34, 8192
r = np.linspace(R0, R1, N); x = np.interp(r * 60268, km, px, left=0, right=12000)
w = 12126 / N * 1.0
k = np.ones(3) / 3; scan = np.stack([np.convolve(scan[:, c], k, "same") for c in range(3)], 1)
col = np.stack([np.interp(x, np.arange(len(scan)), scan[:, c]) for c in range(3)], 1)
lum = col.max(1); a = np.clip((lum / 0.78) ** 0.85, 0, 1) * 0.985
lin = np.where(lum[:, None] > 0.004, col / np.maximum(a[:, None], 0.02), 0).clip(0, 1)
Image.fromarray((np.dstack([np.repeat(lin[None], 4, 0), np.repeat(a[None, :, None], 4, 0)]) * 255).astype("uint8"), "RGBA").save(f"{out}/ring.png")
# The globe: take the light off the lit half, then wrap it round.
im = np.asarray(Image.open(f"{src}/PIA12513.jpg").convert("RGB").filter(ImageFilter.GaussianBlur(0.8)), float) / 255
top, bottom, left = 89, 1534, 23
cy, ry = (top + bottom) / 2, (bottom - top) / 2; rx = ry / 0.902; cx = left + rx
H, W = 1024, 2048
lat = np.linspace(np.pi / 2, -np.pi / 2, H)[:, None]
span = np.deg2rad(52)
lon = np.linspace(-np.deg2rad(66), -np.deg2rad(66) + span, W // 4)[None]
X = cx + rx * np.cos(lat) * np.sin(lon); Y = cy - ry * np.sin(lat) * np.ones_like(lon)
xi, yi = X.clip(0, 999).astype(int), Y.clip(0, 1627).astype(int); tile = im[yi, xi] ** 2.2
# Its own light: smooth along each belt is light, what is left is cloud.
light = tile.mean(2); fit = np.stack([np.polyval(np.polyfit(np.linspace(-1, 1, W // 4), row, 3), np.linspace(-1, 1, W // 4)) for row in light])
detail = (tile / np.maximum(fit[..., None], 0.01)).clip(0.5, 1.6)
belt = tile.mean(1); 
# The rings cross the middle as a black line, and the light falls off toward the poles: put both right.
L = np.linspace(90, -90, H); lb = belt.mean(1)
good = (abs(L) > 6) & (abs(L) < 78)
for c in range(3): belt[:, c] = np.interp(-L, -L[good], belt[good, c])
lb = belt.mean(1); wide = np.polyval(np.polyfit(L[good], lb[good], 4), np.clip(L, -72, 72))
belt = belt / np.maximum(wide, 0.02)[:, None] * 0.62
detail[abs(L) < 8] = 1; detail[abs(L) > 74] = 1
fade = np.interp(abs(L), [8, 14, 60, 74], [0, 1, 1, 0])[:, None, None]
detail = 1 + (detail - 1) * fade * 1.0
n = W // 4; ramp = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 60)[None, :, None]
tex = np.zeros((H, W, 3))
for i in range(4):
    d = detail if i % 2 == 0 else detail[:, ::-1]
    tex[:, i * n:(i + 1) * n] = d
tex *= belt[:, None]
# The camera's filters make the photograph yellower than the planet; take some of that out, and carry the last belts over the poles.
grey = tex.mean(2, keepdims=True); tex = grey + (tex - grey) * np.array([0.62, 0.55, 0.50])
i0, i1 = np.argmin(abs(L - 68)), np.argmin(abs(L + 68)); tex[:i0] = tex[i0:i0 + 1].mean(1, keepdims=True) * np.linspace(0.8, 1, i0)[:, None, None]; tex[i1:] = tex[i1:i1 + 1].mean(1, keepdims=True) * np.linspace(1, 0.8, H - i1)[:, None, None]
Image.fromarray((tex.clip(0, 1) ** (1 / 2.2) * 255).astype("uint8")).save(f"{out}/clouds.jpg", quality=94)
