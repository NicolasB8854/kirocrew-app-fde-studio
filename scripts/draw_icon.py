"""Draw assets/icon.png (512x512): a compass on AWS squid-ink, FDE orange accents.

Run: uv run --python 3.12 --with pillow==11.0.0 python scripts/draw_icon.py
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

S = 4
W = 512 * S
OUT = Path(__file__).resolve().parent.parent / "assets" / "icon.png"

img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle([0, 0, W - 1, W - 1], radius=112 * S, fill=(35, 47, 62, 255))

c = W / 2
r = 168 * S
w = 20 * S
d.ellipse([c - r, c - r, c + r, c + r], outline=(70, 82, 98, 255), width=w)
for k in range(3):
    a0 = -90 + k * 120
    d.arc([c - r, c - r, c + r, c + r], a0, a0 + 80, fill=(255, 153, 0, 255), width=w)


def rot(p, deg):
    t = math.radians(deg)
    x, y = p[0] - c, p[1] - c
    return (c + x * math.cos(t) - y * math.sin(t), c + x * math.sin(t) + y * math.cos(t))


top = [(c, 120 * S), (c + 40 * S, c), (c - 40 * S, c)]
bottom = [(c, 392 * S), (c + 40 * S, c), (c - 40 * S, c)]
d.polygon([rot(p, 40) for p in top], fill=(255, 153, 0, 255))
d.polygon([rot(p, 40) for p in bottom], fill=(240, 240, 240, 255))
d.ellipse([c - 22 * S, c - 22 * S, c + 22 * S, c + 22 * S], fill=(35, 47, 62, 255), outline=(255, 255, 255, 255), width=8 * S)

img.resize((512, 512), Image.LANCZOS).save(OUT)
print(f"wrote {OUT}")
