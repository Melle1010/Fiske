import sys, json, os
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; dest = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
ids = set(sys.argv[4:])
meta = json.load(open(f"{out}/fiskar.json"))
meta = [m for m in meta if os.path.exists(f"{out}/{m['png']}") and (not ids or m["id"] in ids)]
cw, ch = 400, 300
rows = (len(meta) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cw, rows * ch), "#e3ecf5")
font = ImageFont.truetype(os.path.expanduser("~/.fonts/Nunito.ttf"), 26)
try: font.set_variation_by_name("Bold")
except Exception: pass
d = ImageDraw.Draw(sheet)
for i, m in enumerate(meta):
    im = Image.open(f"{out}/{m['png']}").convert("RGBA")
    im.thumbnail((cw - 30, ch - 70))
    x = (i % cols) * cw; y = (i // cols) * ch
    d.rounded_rectangle((x + 8, y + 8, x + cw - 8, y + ch - 8), 22, fill="#ffffff")
    sheet.paste(im, (x + (cw - im.width) // 2, y + 20 + (ch - 70 - im.height) // 2), im)
    d.text((x + cw // 2, y + ch - 36), f"{m['nr']}. {m['namn']}", fill="#14243d", font=font, anchor="mm")
sheet.save(dest)
