// Letar upp ställena där björnarna kan stå vid Laxfloden (BJORNAR i prototyp/varldar/nordamerika/twist.js): fri strand utan träd ovanför, djupt vatten framför, och nära stimmets väg.
// Skriver ut x, y, vilket håll vattnet är åt och hur långt fram på vägen stället ligger. Behöver Playwright och spelet på en webbadress:  node twist/bjornplatser.js http://localhost:8111
const { chromium } = require('playwright');
(async () => {
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] }), s = await wb.newPage(); await s.routeWebSocket(/.*/, () => {}); await s.goto(process.argv[2] + '/?varld=nordamerika'); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.KartNatur && window.KartNatur.klar, null, { timeout: 60000 });
  console.log(await s.evaluate(() => {
    const U = .0255, X = Vaxter, A = VARLD.data.naturatlas.karta, S = __bat.strand, V = TWIST.VAGAR.laxfloden, n = V.length / 2, im = __bat.terrBild, c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, c.width, c.height).data;
    const terrang = (x, y) => { const i = (Math.min(c.height - 1, y / U / 40 | 0) * c.width + Math.min(c.width - 1, x / U / 40 | 0)) * 4; return [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]; }, sm = (x, y) => S(x / U, y / U) * U, ut = [];
    const tackt = (x, y) => { const gx = Math.floor(x * U / X.STEG), gy = Math.floor(y * U / X.STEG); let m = -9; for (let j = gy - 3; j <= gy + 3; j++) for (let i = gx - 3; i <= gx + 3; i++) { const t = X.trad(i, j, sm, terrang), k = t && A[t.sort]; if (k) m = Math.max(m, k[5] * t.sk - Math.hypot(t.x - x * U, t.y - y * U)); } return m; };      // så många meter ett träd täcker stället
    for (let i = 3; i < n - 3; i += .25) for (const sida of [1, -1]) {
      const j = Math.floor(i), f = i - j, x0 = (V[j * 2] * (1 - f) + V[j * 2 + 2] * f) * 10, y0 = (V[j * 2 + 1] * (1 - f) + V[j * 2 + 3] * f) * 10; let tx = V[j * 2 + 2] - V[j * 2 - 2], ty = V[j * 2 + 3] - V[j * 2 - 1]; const l = Math.hypot(tx, ty), nx = -ty / l * sida, ny = tx / l * sida; let d = 0; while (d < 1500 && S(x0 + nx * d, y0 + ny * d) > 26) d += 6; if (d > 1300 || d < 150) continue;
      const x = x0 + nx * d, y = y0 + ny * d; let gx = S(x + 40, y) - S(x - 40, y), gy = S(x, y + 40) - S(x, y - 40); const q = Math.hypot(gx, gy); if (q < 45) continue; gx /= q; gy /= q; if (S(x - gx * 160, y - gy * 160) > -90 || S(x + gx * 220, y + gy * 220) < 150 || omradeVid(x + gx * 100, y + gy * 100).id !== 'laxfloden') continue;
      ut.push({ x: Math.round(x), y: Math.round(y), h: +Math.atan2(gy, gx).toFixed(2), s: +(i / (n - 1)).toFixed(3), t: Math.max(tackt(x - gx * 130, y - gy * 130) - .8, tackt(x - gx * 70, y - gy * 70), tackt(x, y)) });
    }
    ut.sort((a, b) => a.t - b.t); const val = []; for (const q of ut) if (q.t < -.6 && val.every(p => Math.hypot(p.x - q.x, p.y - q.y) > 1300)) val.push(q); val.sort((a, b) => a.s - b.s); return `${ut.length} prövade, ${val.length} valda (träd över: ${val.map(q => q.t.toFixed(1))})\n[${val.map(q => `[${q.x}, ${q.y}, ${q.h}, ${q.s}]`).join(', ')}]`;
  })); await wb.close();
})();
