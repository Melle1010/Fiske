#!/usr/bin/env python3
"""Bygger provsidan för svepet: spelet i prototyp/ plus prov.js, med bara de filer som behövs. Kör: python3 svep/prov/bygg.py <mapp> [fil med de bilder och moduler som behövs, en per rad]
Skripten och stilmallarna läggs ihop till en fil var, så att sidan har få filer. Utan listan kopieras alla bilder utom de andra världarnas."""
import re, shutil, sys
from pathlib import Path
HAR = Path(__file__).resolve().parent; SPEL = HAR.parents[1] / 'prototyp'; ut = Path(sys.argv[1]); shutil.rmtree(ut, ignore_errors=True); ut.mkdir(parents=True)
BORT = {'konto.js', 'online.js', 'uppdatering.js', 'hand.js', 'helskarm.js', 'autofiske.js', 'akvarievila.js'}
ARTER = ['abborre', 'gadda', 'gos', 'gars', 'mort', 'braxen', 'sutare', 'karp', 'ruda', 'id']
html = (SPEL / 'index.html').read_text()
css = re.findall(r'<link rel="stylesheet" href="([^":]+\.css)">\n', html); js = [f for f in re.findall(r'<script src="([^"]+)"></script>\n', html) if f not in BORT]
html = re.sub(r'<link rel="stylesheet" href="[^":]+\.css">\n', '', html); html = re.sub(r'<script src="[^"]+"></script>\n', '', html)
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|preload)".*\n', '', html); html = re.sub(r"<script>if \('serviceWorker'.*\n", '', html); html = re.sub(r'<meta name="(claude:search|version|apple-[^"]+|mobile-[^"]+)".*\n', '', html)
html = html.replace('<title>Fiske</title>\n', '<title>Svep fisken i båten</title>\n<meta name="claude:search" content="Prov av ett grepp i ett fiskespel: en fisk flyger upp ur sjön i 3D, och man tar tag i den med fingret och sveper ner den i båten. Nya fiskar kommer av sig själva. Inställningar för fisk, antal, slow motion och fångstkort.">\n')
html = html.replace('</head>', '<link rel="stylesheet" href="spel.css">\n<script src="fore.js"></script>\n</head>')
html = html.replace('<script>VARLD.laddaTwist()</script>', '<script src="spel.js"></script>\n<script>VARLD.laddaTwist()</script>').replace('</body>', '<script type="module" src="prov.js"></script>\n</body>')
(ut / 'index.html').write_text(html); shutil.copy(HAR / 'fore.js', ut); shutil.copy(HAR / 'prov.js', ut)
(ut / 'spel.css').write_text('\n'.join((SPEL / f).read_text() for f in css) + '\n' + (HAR / 'prov.css').read_text())
(ut / 'spel.js').write_text('\n;\n'.join(f'// ===== {f}\n' + (SPEL / f).read_text() for f in js) + '\n;window.PROV_ARTER = ' + repr(ARTER) + '.filter(a => window.Fiske.SP[a]);\n')
if len(sys.argv) > 2: lista = [r.strip() for r in open(sys.argv[2]) if r.strip()]
else: lista = [str(p.relative_to(SPEL)) for p in SPEL.rglob('*') if p.is_file() and (p.suffix == '.js' and p.name not in js or p.parts[len(SPEL.parts)] == 'img' and 'varldar' not in p.parts)]
for f in lista:
    if (ut / f).exists() or not (SPEL / f).is_file(): continue
    (ut / f).parent.mkdir(parents=True, exist_ok=True); shutil.copy(SPEL / f, ut / f)
(ut / 'live.json').write_text('{ "event": [] }\n')      # inga event på provsidan
alla = [p for p in ut.rglob('*') if p.is_file()]; print(len(alla), 'filer,', round(sum(p.stat().st_size for p in alla) / 1e6, 1), 'MB')
