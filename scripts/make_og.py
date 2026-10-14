"""Renders web/og-bill.png (1200x630) in the tool's palette. Run: python scripts/make_og.py
Fonts are the Windows system ones (Arial Bold, Consolas Bold); the page itself uses Archivo and JetBrains Mono."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG, PAPER, INK, MUTED, LINE, RED, HI = "#efece4", "#fbfaf5", "#16171a", "#666256", "#d8d3c4", "#c2362b", "#ffe46b"
FONTS = Path("C:/Windows/Fonts")
bold = lambda n: ImageFont.truetype(str(FONTS / "arialbd.ttf"), n)
mono = lambda n: ImageFont.truetype(str(FONTS / "consolab.ttf"), n)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# receipt card on the right, zigzag bottom edge, a few ruled lines
cx0, cy0, cx1, cy1 = 860, 70, 1140, 540
d.rectangle([cx0, cy0, cx1, cy1], fill=PAPER, outline=LINE, width=2)
for x in range(cx0, cx1, 20):
    d.polygon([(x, cy1), (x + 20, cy1), (x + 10, cy1 + 16)], fill=PAPER)
for i, y in enumerate(range(cy0 + 50, cy1 - 40, 46)):
    w = [200, 150, 230, 120, 180, 210, 140, 190][i % 8]
    d.rounded_rectangle([cx0 + 28, y, cx0 + 28 + w, y + 12], radius=6, fill=LINE)
    d.rounded_rectangle([cx1 - 70, y, cx1 - 28, y + 12], radius=6, fill=LINE)
d.line([cx0 + 28, cy1 - 70, cx1 - 28, cy1 - 70], fill=INK, width=3)
d.rounded_rectangle([cx1 - 150, cy1 - 52, cx1 - 28, cy1 - 36], radius=8, fill=RED)

# tag line
d.text((70, 62), "BEFORE YOU PAY  \u00b7  FREE  \u00b7  NO SIGNUP", font=mono(26), fill=MUTED)

# headline with a highlighter under the last three words
f = bold(82)
lines = [[("Before you pay", False)], [("a medical bill,", False)], [("check your rights", True)]]
y = 150
for line in lines:
    x = 70
    for word, hi in line:
        w = d.textlength(word, font=f)
        if hi:
            d.rectangle([x - 8, y + 58, x + w + 8, y + 94], fill=HI)
        d.text((x, y), word, font=f, fill=INK)
        x += w
    y += 108

# url and note
d.text((70, 522), "mitchloveswords.com/bill", font=mono(40), fill=INK)
d.text((70, 576), "Self-help information, not legal advice", font=mono(22), fill=MUTED)

out = Path(__file__).resolve().parent.parent / "web" / "og-bill.png"
img.save(out, optimize=True)
print(out, out.stat().st_size)
