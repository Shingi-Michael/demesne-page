"""Puts the drawn sort frames into the filmed run. python3 smooth.py TAPE FRAMES FIRST RELOAD_FROM RELOAD_TO

The app shows its browser at about 8 pictures a second in a container with no GPU. This redraws the moving bands from
the same page at 30, and holds the old page for the moment it takes to reload. The rest stays as it was filmed.
"""
import sys
from PIL import Image, ImageDraw

tape, frames = sys.argv[1:3]
first, reload_from, reload_to = map(int, sys.argv[3:6])
LEFT, TOP, RIGHT, BOTTOM = 1394, 176, 2540, 1580  # the page beside the chat, in a 2560 x 1600 frame
BANDS, ROUND, MOVES, HOLD = 430, 32, 34, 67  # where the bands start, the window's corner, frames of motion, frames replaced

name = lambda n: f"{tape}/{n:04d}.jpg"
before = Image.open(name(reload_from - 1)).crop((LEFT, TOP, 2560, 1600))
for n in range(reload_from, reload_to + 1):
    shot = Image.open(name(n))
    shot.paste(before, (LEFT, TOP))
    shot.save(name(n), quality=95, subsampling=0)

w, h = RIGHT - LEFT, BOTTOM - TOP - BANDS
big = Image.new("L", (w * 4, h * 4), 255)
draw, r = ImageDraw.Draw(big), ROUND * 4
draw.rectangle((big.width - r, big.height - r, big.width, big.height), fill=0)
draw.pieslice((big.width - 2 * r, big.height - 2 * r, big.width - 1, big.height - 1), 0, 90, fill=255)
mask = big.resize((w, h), Image.LANCZOS)
for n in range(first, first + HOLD):
    drawn = Image.open(f"{frames}/{min(MOVES, n - first + 1):03d}.png").convert("RGB").crop((0, BANDS, w, BANDS + h))
    shot = Image.open(name(n))
    shot.paste(drawn, (LEFT, TOP + BANDS), mask)
    shot.save(name(n), quality=95, subsampling=0)
