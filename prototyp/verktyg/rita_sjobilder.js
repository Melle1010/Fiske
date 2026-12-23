// Ritar bilderna av sjöarna (img/sjo/<sjö>.webp, i de andra världarna img/varldar/<värld>/sjo/<område>.webp) som syns på fiskekortet och i Index, ur spelets
// egen karta. Kör om när kartan ritas om eller en sjö läggs till: node prototyp/verktyg/rita_sjobilder.js [värld] [sjö ...]   (behöver Playwright)
const fs = require('fs'), path = require('path');
// mitten och bredden av varje bild på kartan (bilden är 23:15). Nordens är utvalda för hand
const SJO = { hemsjon: [7100, 15700, 5200], skogstjarnen: [4200, 9400, 4200], storsjon: [14500, 12600, 9000], myrtjarnen: [15100, 18800, 4600], langsjon: [13200, 5200, 10500], fjallsjon: [5900, 3100, 5600], skargarden: [25800, 10800, 5200], havet: [29700, 9200, 4600] };
// I de andra världarna räknas utsnittet ut av områdets form (utsnitt() nedan). De här är valda för hand: antingen
// syns områdets form bättre (atollens ring, hela det blå hålet), eller så ligger det något där som twist.js ritar (vattenfallen, vraken, vulkanen, flodhästarna)
const EGNA = {
  nordamerika: { baverdammen: [9000, 15300, 6800], fallen: [32300, 9500, 5200] },
  amazonas: { flodbyn: [17400, 17500, 8200], forsarna: [5300, 10900, 4600] },
  afrika: { savannsjon: [20300, 13500, 6400], flodhastsjon: [20600, 17800, 6800], victoriafallen: [27900, 23400, 5600], malawisjon: [35260, 18000, 5600], tanganyikasjon: [30580, 20000, 5800] },
  korallhavet: { atollen: [21220, 13000, 11600], vulkanon: [27000, 30100, 8200], skeppsvraket: [4500, 6300, 7000], blahalet: [46150, 19000, 7600] },
};
// Det utsnitt som visar mest av området: vattnet ska vara områdets eget och fylla ungefär hälften, resten är stränder och öar, och mitten räknas mest
// (på fiskekortet är bilden låg och bred). Körs i webbläsaren. Ger { område: [x, y, bredd] }
async function utsnitt() {
  const las = async fil => { const i = new Image(); i.src = VARLD.bild(fil); await i.decode(); return i; }, O = await las('omraden.png'), K = await las('karta.png'), w = O.naturalWidth, h = O.naturalHeight, M = 40, ut = {};
  const data = i => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = i !== O; x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, o = data(O), k = data(K);
  const summa = f => { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += f(x, y); S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + r; } } return (x0, y0, x1, y1) => { x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0)); x1 = Math.min(w, Math.round(x1)); y1 = Math.min(h, Math.round(y1)); return (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); }; };
  const vatten = (x, y) => k[(y * w + x) * 4] > 127, strand = summa((x, y) => x && y && (vatten(x, y) !== vatten(x - 1, y) || vatten(x, y) !== vatten(x, y - 1)) ? 1 : 0), land = summa((x, y) => vatten(x, y) ? 0 : 1);
  for (const omr of VARLD.data.omraden) {
    const nr = omr.nr * 15, eget = (x, y) => vatten(x, y) && Math.abs(o[(y * w + x) * 4] - nr) < 8, egna = summa((x, y) => eget(x, y) ? 1 : 0); let antal = 0, bast = -1e9;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (eget(x, y)) antal++;
    const hel = Math.sqrt(antal * 1.9 * 23 / 15) * M;      // så bred skulle bilden vara om hela området fick plats i den
    for (const b of [4600, 5600, 6800, 8200, 9800, 11600]) { const bb = b / M, bh = bb * 15 / 23; for (let y = bh / 2 + 20; y < h - bh / 2 - 20; y += 3) for (let x = bb / 2 + 20; x < w - bb / 2 - 20; x += 3) {
      const ruta = (f, kx, ky) => f(x - bb * kx / 2, y - bh * ky / 2, x + bb * kx / 2, y + bh * ky / 2), e = ruta(egna, 1, 1); if (e < .2) continue;
      const l = ruta(land, 1, 1), l2 = ruta(land, .8, .56), e2 = ruta(egna, .8, .56), andra = 1 - e - l, andra2 = 1 - e2 - l2, s = Math.min(1, (ruta(strand, 1, 1) * bb + ruta(strand, .8, .56) * bb) / 9);
      const p = 1.1 * s - 1.5 * Math.abs(l - .36) - 1.3 * Math.abs(l2 - .3) - 2.6 * andra - 2.2 * andra2 - .55 * Math.abs(Math.log(b / Math.max(4600, Math.min(11600, hel))));
      if (p > bast) { bast = p; ut[omr.id] = [Math.round(x * M), Math.round(y * M), b]; }
    } }
  }
  return ut;
}
(async () => {
  const VARLD = process.argv[2] && fs.existsSync(path.join(__dirname, '..', 'varldar', process.argv[2])) ? process.argv[2] : '', bara = process.argv.slice(VARLD ? 3 : 2);
  const { s, rot, stang } = await require('./kartvy.js')(VARLD), ut = path.join(rot, 'img', ...(VARLD ? ['varldar', VARLD] : []), 'sjo'); fs.mkdirSync(ut, { recursive: true });
  const alla = VARLD ? { ...await s.evaluate(utsnitt), ...EGNA[VARLD] } : SJO;
  for (const [id, [x, y, b]] of Object.entries(alla)) {
    if (bara.length && !bara.includes(id)) continue;
    const url = await s.evaluate(o => { const c = document.createElement('canvas'); c.width = 460; c.height = 300; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(window.__ta(o), 0, 0, 460, 300); return c.toDataURL('image/webp', .82); }, { x, y, b, B: 920, H: 600, ovan: true });
    fs.writeFileSync(path.join(ut, id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id, [x, y, b].join(', '), Math.round(url.length * .75 / 1024) + ' kB');
  }
  await stang();
})().catch(e => { console.error(e); process.exit(1); });
