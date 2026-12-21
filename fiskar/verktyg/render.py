"""Renderar arter till SVG + transparent PNG med headless Chrome.
Användning: python3 render.py UTMAPP [id ...]"""
import sys, os, subprocess, json, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from fishgen import svg_for
from arter2 import ARTER

out = sys.argv[1]
only = set(sys.argv[2:])
os.makedirs(f"{out}/svg", exist_ok=True)
os.makedirs(f"{out}/png", exist_ok=True)
meta = []
for i, a in enumerate(ARTER, 1):
    fname = f"{i:02d}_{a['id']}"
    meta.append({"nr": i, "id": a["id"], "namn": a["namn"], "latin": a["latin"], "vatten": a["vatten"],
                 "svg": f"svg/{fname}.svg", "png": f"png/{fname}.png"})
    if only and a["id"] not in only:
        continue
    svg, (w, h) = svg_for(a)
    sp = f"{out}/svg/{fname}.svg"
    open(sp, "w").write(svg)
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000", f"--window-size={w},{h}",
                    f"--screenshot={out}/png/{fname}.png", f"file://{sp}"],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print("ok", fname, w, h)
json.dump(meta, open(f"{out}/fiskar.json", "w"), ensure_ascii=False, indent=1)
