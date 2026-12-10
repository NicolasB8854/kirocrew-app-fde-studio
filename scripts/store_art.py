"""Build App Store art from the icon and page screenshots.

Inputs:  assets/icon.png and screenshots passed as arguments (PNG, 1440 wide).
Outputs: assets/icon.png made opaque, assets/screenshots/*.png (1200 wide),
         assets/hero.png (1200x675, 16:9), assets/hero-detail.png (1200x288, 25:6).

Run: uv run --python 3.12 --with pillow==11.0.0 python scripts/store_art.py \
       new.png detail.png questions.png
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
INK = (35, 47, 62)
DEEP = (15, 17, 21)
ORANGE = (255, 153, 0)
WHITE = (243, 245, 249)
MUTED = (160, 168, 186)


def font(size, bold=False):
    for p in [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def opaque_icon():
    src = Image.open(ASSETS / "icon.png").convert("RGBA")
    bg = Image.new("RGBA", src.size, INK + (255,))
    bg.alpha_composite(src)
    bg.convert("RGB").save(ASSETS / "icon.png")
    return bg.convert("RGB")


def screenshots(paths):
    out = ASSETS / "screenshots"
    out.mkdir(exist_ok=True)
    names = ["new-engagement.png", "engagement-detail.png", "waiting-on-you.png"]
    saved = []
    for src, name in zip(paths, names):
        im = Image.open(src).convert("RGB")
        im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(out / name, optimize=True)
        saved.append(out / name)
    return saved


def gradient(w, h):
    im = Image.new("RGB", (w, h), DEEP)
    d = ImageDraw.Draw(im)
    for x in range(w):
        t = x / w
        c = tuple(round(DEEP[i] * (1 - t) + INK[i] * t) for i in range(3))
        d.line([(x, 0), (x, h)], fill=c)
    return im


def shot_card(shot, width):
    s = shot.resize((width, round(shot.height * width / shot.width)), Image.LANCZOS)
    mask = Image.new("L", s.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, s.width - 1, s.height - 1], radius=14, fill=255)
    return s, mask


def hero(icon, shot):
    w, h = 1200, 675
    im = gradient(w, h)
    d = ImageDraw.Draw(im)
    im.paste(icon.resize((96, 96), Image.LANCZOS), (64, 72))
    d.text((64, 196), "FDE Studio", font=font(64, True), fill=WHITE)
    d.text((64, 276), "One sentence in,", font=font(26), fill=MUTED)
    d.text((64, 310), "a governed FDE harness out.", font=font(26), fill=MUTED)
    y = 384
    for line in ["9 programs · 6 industry lenses", "AI-DLC questions in place", "Any project folder"]:
        d.ellipse([64, y + 8, 76, y + 20], fill=ORANGE)
        d.text((90, y), line, font=font(22), fill=WHITE)
        y += 42
    s, mask = shot_card(shot.crop((0, 0, shot.width, min(shot.height, round(shot.width * 0.82)) - 60)), 560)
    x, y0 = 584, (h - s.height) // 2
    d.rounded_rectangle([x - 2, y0 - 2, x + s.width + 1, y0 + s.height + 1], radius=16, outline=(70, 82, 98), width=2)
    im.paste(s, (x, y0), mask)
    d.rectangle([0, h - 6, w, h], fill=ORANGE)
    im.save(ASSETS / "hero.png", optimize=True)


def hero_detail(icon):
    w, h = 1200, 288
    im = gradient(w, h)
    d = ImageDraw.Draw(im)
    im.paste(icon.resize((128, 128), Image.LANCZOS), (64, 80))
    d.text((224, 88), "FDE Studio", font=font(56, True), fill=WHITE)
    d.text((226, 160), "AWS FDE Delivery Kit + AI-DLC, visual and repeatable, for every project", font=font(26), fill=MUTED)
    d.rectangle([0, h - 6, w, h], fill=ORANGE)
    im.save(ASSETS / "hero-detail.png", optimize=True)


if __name__ == "__main__":
    shots = sys.argv[1:]
    if len(shots) < 3:
        sys.exit("usage: store_art.py new.png detail.png questions.png")
    icon = opaque_icon()
    saved = screenshots(shots)
    hero(icon, Image.open(saved[0]).convert("RGB"))
    hero_detail(icon)
    print("wrote", ", ".join(str(p.relative_to(ROOT)) for p in [ASSETS / "icon.png", *saved, ASSETS / "hero.png", ASSETS / "hero-detail.png"]))
