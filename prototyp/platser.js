// ================= FISKEPLATSER: vanligt vatten, guldplatser och diamantplatser =================
// Överallt är det vanligt vatten (grön Kasta-knapp). Här och där dyker det upp en GULDPLATS (guldglittrande ring på
// vattnet) och mycket sällan en DIAMANTPLATS (glittrande vit-blå ring). De syns på kartan i båtvyn. Kastar man inne i
// ringen blir Kasta-knappen guldig eller diamantig och fångsten bättre. En plats räcker till 1–5 fångster (slumpat,
// syns inte), sedan försvinner den. Platser som ingen fiskar på försvinner också efter en stund, och nya dyker upp.
// bat.js anropar Platser.uppdatera(dt, båt) varje bild, Platser.rita(ctx, t) i båtvyn och Platser.fangat(plats) vid fångst.
(() => {
const NIVAER = {
  vanlig:  { niva: 'vanlig',  namn: 'Vanlig plats',  tur: 1,  storlek: 1,   napp: 1 },
  guld:    { niva: 'guld',    namn: 'Guldplats',     tur: 3,  storlek: 1.6, napp: 1.4 },
  diamant: { niva: 'diamant', namn: 'Diamantplats',  tur: 10, storlek: 2.6, napp: 2 },
};
const RADIE = 300;          // ringens radie i världsenheter (båten är 200 lång)
const TYPER = {
  //            max samtidigt, väntan innan en ny dyker upp (s), hur länge den ligger kvar om ingen fiskar där (s)
  guld:    { max: 1, vanta: [90, 240], liv: [300, 480] },
  diamant: { max: 1, vanta: [600, 1200], liv: [200, 300] },
};
const NARA = [1000, 3800];  // nya platser dyker upp så här långt från båten (de flesta syns direkt på skärmen)
const BORT = 9000;          // platser långt bort från båten försvinner (så att det alltid finns några i närheten)
const slump = (a, b) => a + Math.random() * (b - a);
const ringar = [];          // { typ, x, y, kvar, liv, t, borta (0..1 när den tonar bort) }
const nasta = { guld: slump(5, 20), diamant: slump(...TYPER.diamant.vanta) };
let id = 1;

function skapa(typ, B) {
  for (let f = 0; f < 40; f++) {
    const a = Math.random() * 6.283, r = slump(...NARA), x = B.bat.x + Math.cos(a) * r, y = B.bat.y + Math.sin(a) * r;
    if (B.fritt(x, y) < RADIE + 120) continue;                                    // bara i öppet vatten, inte i låsta områden
    if (ringar.some(q => Math.hypot(q.x - x, q.y - y) < RADIE * 4)) continue;
    ringar.push({ id: id++, typ, x, y, kvar: 1 + Math.floor(Math.random() * 5), liv: slump(...TYPER[typ].liv), t: 0, borta: 0 });
    return true;
  }
  return false;
}
function uppdatera(dt, B) {
  if (!B || !B.redo) return;
  for (const typ of Object.keys(TYPER)) {
    const n = ringar.filter(q => q.typ === typ && !q.borta).length;
    if (n < TYPER[typ].max && (nasta[typ] -= dt) <= 0) { skapa(typ, B); nasta[typ] = slump(...TYPER[typ].vanta); }
  }
  for (let i = ringar.length - 1; i >= 0; i--) {
    const q = ringar[i]; q.t += dt;
    const har = Math.hypot(q.x - B.bat.x, q.y - B.bat.y) < RADIE;
    if (!q.borta && !har && (q.t > q.liv || Math.hypot(q.x - B.bat.x, q.y - B.bat.y) > BORT)) q.borta = .001;
    if (q.borta) { q.borta += dt / 1.2; if (q.borta >= 1) ringar.splice(i, 1); }
  }
}
// platsen där båten ligger: den bästa ringen båten är inne i, annars vanligt vatten
function vid(x, y) {
  if (Platser.tvinga) return NIVAER[Platser.tvinga] || NIVAER.vanlig;
  let bast = null;
  for (const q of ringar) if (!q.borta && Math.hypot(q.x - x, q.y - y) < RADIE && (!bast || q.typ === 'diamant')) bast = q;
  return bast ? Object.assign({ ring: bast.id }, NIVAER[bast.typ]) : NIVAER.vanlig;
}
// en fisk fångades på platsen: räkna ned, och när den är slut tonar ringen bort
function fangat(plats) {
  const q = plats && ringar.find(r => r.id === plats.ring);
  if (!q || q.borta) return;
  if (--q.kvar <= 0) q.borta = .001;
}
// ritas på vattnet i båtvyn (världskoordinater). Glittret är gjort av små stjärnor som snurrar runt ringen.
function rita(ctx, t) {
  for (const q of ringar) {
    const fram = Math.min(1, q.t / 1.2), a = fram * (1 - (q.borta || 0)), dia = q.typ === 'diamant';
    if (a <= 0) continue;
    const puls = 1 + Math.sin(t * 2.2 + q.id) * .04;
    ctx.save(); ctx.translate(q.x, q.y);
    // mjukt sken på vattnet
    const g = ctx.createRadialGradient(0, 0, RADIE * .1, 0, 0, RADIE * 1.15);
    g.addColorStop(0, dia ? 'rgba(200,245,255,.42)' : 'rgba(255,214,90,.40)');
    g.addColorStop(.7, dia ? 'rgba(140,220,255,.18)' : 'rgba(255,190,40,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, RADIE * 1.15 * puls, 0, 6.3); ctx.fill();
    // ringen
    ctx.lineWidth = dia ? 24 : 22;
    ctx.strokeStyle = dia ? 'rgba(235,252,255,.9)' : 'rgba(255,205,60,.92)';
    ctx.setLineDash([60, 34]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath(); ctx.arc(0, 0, RADIE * puls, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 8; ctx.strokeStyle = dia ? 'rgba(120,210,255,.8)' : 'rgba(200,130,10,.7)';
    ctx.beginPath(); ctx.arc(0, 0, RADIE * puls - 14, 0, 6.3); ctx.stroke();
    // glitter
    const n = dia ? 14 : 9;
    for (let i = 0; i < n; i++) {
      const v = i / n * 6.283 + t * (dia ? .5 : .3), r = RADIE * (.25 + .7 * ((i * 37 % 10) / 10)), bl = Math.max(0, Math.sin(t * 3 + i * 1.7));
      const sx = Math.cos(v) * r, sy = Math.sin(v) * r, s = (dia ? 48 : 38) * bl;
      if (s < 2) continue;
      ctx.fillStyle = dia ? (i % 2 ? '#ffffff' : '#bff0ff') : (i % 2 ? '#fff6c8' : '#ffd23c');
      ctx.beginPath();
      ctx.moveTo(sx, sy - s); ctx.lineTo(sx + s * .22, sy - s * .22); ctx.lineTo(sx + s, sy); ctx.lineTo(sx + s * .22, sy + s * .22);
      ctx.lineTo(sx, sy + s); ctx.lineTo(sx - s * .22, sy + s * .22); ctx.lineTo(sx - s, sy); ctx.lineTo(sx - s * .22, sy - s * .22); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}
const Platser = { vid, uppdatera, rita, fangat, NIVAER, RADIE, ringar, tvinga: '' };
window.Platser = Platser;
})();
