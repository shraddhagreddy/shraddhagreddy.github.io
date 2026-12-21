"""Draws the link-preview image (assets/og.png, 1200x630) shown when the site is shared.

Run from the repo root:  python3 tools/make_og_image.py
Needs Pillow and the Inter font (set INTER_DIR if it isn't in the default place).
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
FONT_DIR = os.environ.get("INTER_DIR", "/usr/share/fonts/opentype/inter")
font = lambda weight, size: ImageFont.truetype(os.path.join(FONT_DIR, f"Inter-{weight}.otf"), size)

INK, MUTED, PAGE, ACCENT = (10, 10, 10), (115, 115, 115), (250, 250, 250), (224, 69, 123)

img = Image.new("RGB", (W, H), PAGE)

# Soft pink and purple glow on the right, matching the blobs behind the avatar on the site.
# Each blob is blurred on its own layer whose transparent pixels share its colour,
# so the blur fades to clear rather than to grey.
img = img.convert("RGBA")
for box, colour in [
    ((760, 40, 1180, 420), (249, 168, 212)),
    ((880, 200, 1260, 600), (196, 181, 253)),
    ((700, 300, 1020, 640), (253, 164, 175)),
]:
    layer = Image.new("RGBA", (W, H), colour + (0,))
    ImageDraw.Draw(layer).ellipse(box, fill=colour + (190,))
    img = Image.alpha_composite(img, layer.filter(ImageFilter.GaussianBlur(70)))
img = img.convert("RGB")

d = ImageDraw.Draw(img)

# "SR" mark, as in the site's top bar.
d.rounded_rectangle((80, 80, 152, 152), radius=18, fill=INK)
d.text((116, 116), "SR", font=font("Bold", 30), fill="white", anchor="mm")

d.text((80, 200), "Shraddha Girish Reddy", font=font("Bold", 72), fill=INK)
d.text((82, 296), "AI Engineer  ·  Master of IT (AI), UNSW Sydney", font=font("Medium", 32), fill=ACCENT)
d.text((82, 370), "I build machine learning systems", font=font("Regular", 38), fill=INK)
d.text((82, 420), "people can actually use.", font=font("Regular", 38), fill=INK)

d.text((82, 540), "shraddhagreddy.github.io", font=font("SemiBold", 28), fill=MUTED)

out = os.path.join(os.path.dirname(__file__), "..", "assets", "og.png")
img.save(out, optimize=True)
print("wrote", os.path.normpath(out))
