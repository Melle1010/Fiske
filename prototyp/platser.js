// ================= FISKEPLATSER: vanligt vatten, guldplatser och diamantplatser =================
// Överallt är det vanligt vatten (grön Kasta-knapp). Här och där dyker det upp en GULDPLATS (diskret guldsken med glitter på
// vattnet) och mycket sällan en DIAMANTPLATS (vit-blått sken med glitter, ingen ring). De syns på kartan i båtvyn. Kastar man i
// skenet blir Kasta-knappen guldig eller diamantig och fångsten bättre. En plats räcker till 3–6 fångster (slumpat,
// syns inte), sedan försvinner den. Platser som ingen fiskar på försvinner också efter en stund, och nya dyker upp.
//
// Alla spelare ser samma platser: servern (server/src/platser.js) bestämmer var de är på hela kartan, och online.js ger dem hit
// med Platser.delade(). Fångsterna räknas för varje spelare för sig, så en plats som någon annan har fiskat upp finns kvar för dig.
// Hörs inget från servern gör spelet egna platser nära båten i stället, lika många och utan att det märks.
// bat.js anropar Platser.uppdatera(dt, båt) varje bild, Platser.rita(ctx, t) i båtvyn och Platser.fangat(plats) vid fångst.
(() => {
const NIVAER = {
  vanlig:  { niva: 'vanlig',  namn: 'Vanlig plats',  tur: 1,  storlek: 1,   napp: 1 },
  // 15 % bättre än från början (Melvin 2026-12-22): turen var 3 och 10, storleken 1,6 och 2,6 och nappet 1,4 och 2
  guld:    { niva: 'guld',    namn: 'Guldplats',     tur: 3.45, storlek: 1.84, napp: 1.61 },
  diamant: { niva: 'diamant', namn: 'Diamantplats',  tur: 11.5, storlek: 2.99, napp: 2.3 },
};
const RADIE = 300;          // ringens radie i världsenheter (båten är 200 lång)
const TYPER = {
  // max samtidigt, väntan innan en ny egen plats dyker upp (s), hur länge den ligger kvar om ingen fiskar där (s), vila (s, se fangat()).
  // Hälften så ofta som förut (Melvin 2026-12-22). Servern har sina egna tider i server/src/platser.js, och node server/platstest.mjs
  // visar att det blir lika ofta med och utan server.
  guld:    { max: 1, vanta: [300, 660], liv: [300, 480], vila: [180, 400] },
  diamant: { max: 1, vanta: [1400, 2700], liv: [200, 300], vila: [1000, 2000] },
};
const FANGSTER = [3, 6];    // så många fångster räcker en plats till (Melvin 2026-12-22, servern har samma i server/src/platser.js)
const NARA = [1000, 3800];  // nya platser dyker upp så här långt från båten (de flesta syns direkt på skärmen)
const BORT = 9000;          // egna platser långt bort från båten försvinner (så att det alltid finns några i närheten)
const slump = (a, b) => a + Math.random() * (b - a);
const ringar = [];          // { typ, x, y, kvar, liv, t, borta (0..1 när den tonar bort) }
const nasta = { guld: slump(10, 40), diamant: slump(...TYPER.diamant.vanta) };
let id = 1;
const TYST = 300e3;         // servern berättar om nya platser oftare än så här (ms). Annars är den borta och spelet gör egna.
let delat = false, hordes = 0;
// Det spelaren har fiskat på de delade platserna. Ligger för sig, inte i det sparade spelet, så att en uppfiskad plats inte kommer
// tillbaka när spelet startas om. tagna: id -> [fångster kvar, när platsen är slut]. vila: typ -> tid, se fangat().
const NYCKEL = 'fiske-platser';
const minne = { tagna: {}, vila: {} };
try { const m = JSON.parse(localStorage.getItem(NYCKEL)); for (const k of ['tagna', 'vila']) if (m && m[k] && typeof m[k] === 'object') minne[k] = m[k]; } catch (e) {}

function skapa(typ, B) {
  for (let f = 0; f < 40; f++) {
    const a = Math.random() * 6.283, r = slump(...NARA), x = B.bat.x + Math.cos(a) * r, y = B.bat.y + Math.sin(a) * r;
    if (B.fritt(x, y) < RADIE + 120) continue;                                    // bara i öppet vatten, inte i låsta områden
    if (ringar.some(q => Math.hypot(q.x - x, q.y - y) < RADIE * 4)) continue;
    ringar.push({ id: id++, typ, x, y, kvar: Math.floor(slump(FANGSTER[0], FANGSTER[1] + 1)), liv: slump(...TYPER[typ].liv), t: 0, borta: 0 });
    return true;
  }
  return false;
}
// Platserna från servern: [id, typ, x, y, antal, sekunder kvar]. allt = det här är alla som finns, annars bara de nya.
function delade(lista, allt) {
  const nu = Date.now(), finns = new Set();
  delat = true; hordes = nu;
  for (const [id, typ, x, y, antal, kvar] of lista) {
    if (!TYPER[typ]) continue;                                                    // en ny sorts plats som den här versionen inte känner till
    finns.add(id);
    const q = ringar.find(r => r.id === id), slut = nu + kvar * 1000, tagen = minne.tagna[id];
    if (q) q.slut = slut;
    else if (!tagen || tagen[0] > 0) ringar.push({ id, typ, x, y, kvar: tagen ? tagen[0] : antal, borjad: !!tagen, delad: true, slut, t: 0, borta: 0 });
  }
  if (allt) for (const q of ringar) if (q.delad && !finns.has(q.id)) q.slut = 0;
}
// platser i områden som är låsta för spelaren syns inte (fritt räknar låsta områden som land)
const nabar = (q, B) => !q.delad || B.fritt(q.x, q.y) > RADIE / 2;
function uppdatera(dt, B) {
  if (!B || !B.redo) return;
  const nu = Date.now();
  if (delat && nu - hordes > TYST) { delat = false; for (const typ in nasta) nasta[typ] = slump(...TYPER[typ].vanta); }
  if (!delat) for (const typ of Object.keys(TYPER)) {
    const n = ringar.filter(q => q.typ === typ && !q.borta && Math.hypot(q.x - B.bat.x, q.y - B.bat.y) < BORT).length;
    if (n < TYPER[typ].max && (nasta[typ] -= dt) <= 0) { skapa(typ, B); nasta[typ] = slump(...TYPER[typ].vanta); }
  }
  for (let i = ringar.length - 1; i >= 0; i--) {
    const q = ringar[i]; q.t += dt;
    const avst = Math.hypot(q.x - B.bat.x, q.y - B.bat.y);
    if (!q.borta && avst > RADIE && (q.delad ? nu > q.slut : q.t > q.liv || avst > BORT)) q.borta = .001;   // aldrig medan båten ligger där
    if (q.borta) { q.borta += dt / 1.2; if (q.borta >= 1) ringar.splice(i, 1); }
  }
}
// platsen där båten ligger: den bästa ringen båten är inne i, annars vanligt vatten
function vid(x, y) {
  if (Platser.tvinga) return NIVAER[Platser.tvinga] || NIVAER.vanlig;
  let bast = null;
  for (const q of ringar) if (!q.borta && Math.hypot(q.x - x, q.y - y) < RADIE && (!bast || q.typ === 'diamant')) bast = q;
  // liveevent: hela vattnet räknas som guld eller diamant. Ett dolt event ändrar inte Kasta-knappen.
  const L = window.LIVE, over = L && ['diamant', 'guld'].find(L.har);
  if (over && (!bast || (over === 'diamant' && bast.typ === 'guld'))) return { ...NIVAER[over], ...(bast && { ring: bast.id }), niva: L.syns(over) ? over : bast ? bast.typ : 'vanlig' };
  return bast ? Object.assign({ ring: bast.id }, NIVAER[bast.typ]) : NIVAER.vanlig;
}
// har spelaren nyss fiskat upp en likadan plats? (en tid längre fram än möjligt = klockan på telefonen har ändrats)
const vilar = (typ, nu) => minne.vila[typ] > nu && minne.vila[typ] <= nu + TYPER[typ].vila[1] * 1000;
// en fisk fångades på platsen: räkna ned, och när den är slut tonar ringen bort.
// De delade platserna finns på hela kartan, så den som åker runt hittar fler än förr. För att guld och diamant ska vara lika sällsynt
// ändå räcker en plats till en enda fångst om man nyss har fiskat upp en likadan (vila).
function fangat(plats) {
  const q = plats && ringar.find(r => r.id === plats.ring);
  if (!q || q.borta) return;
  const nu = Date.now(), egen = String(q.id)[0] === 'm';       // utlagd av Melvin från dashboarden: räcker till så många fångster som han har valt
  if (q.delad && !q.borjad) { q.borjad = true; if (!egen && vilar(q.typ, nu)) q.kvar = 1; }
  if (--q.kvar <= 0) q.borta = .001;
  if (!q.delad) return;
  if (q.borta && !egen && !vilar(q.typ, nu)) minne.vila[q.typ] = nu + slump(...TYPER[q.typ].vila) * 1000;
  for (const i of Object.keys(minne.tagna)) if (!(minne.tagna[i][1] > nu - 60e3)) delete minne.tagna[i];
  minne.tagna[q.id] = [q.kvar, q.slut];
  try { localStorage.setItem(NYCKEL, JSON.stringify(minne)); } catch (e) {}
}
// ritas på vattnet i båtvyn (världskoordinater). Glittret är gjort av små stjärnor som snurrar runt ringen.
function rita(ctx, t) {
  const B = window.__bat, mx = B.W / 2 / B.skala + RADIE * 1.3, my = B.H / B.skala + RADIE * 1.3;
  for (const q of ringar) {
    if (Math.abs(q.x - B.kam.x) > mx || Math.abs(q.y - B.kam.y) > my || !nabar(q, B)) continue;   // syns inte
    const fram = Math.min(1, q.t / 1.2), a = fram * (1 - (q.borta || 0)), dia = q.typ === 'diamant';
    if (a <= 0) continue;
    const puls = 1 + Math.sin(t * 2.2 + q.x) * .04;
    ctx.save(); ctx.translate(q.x, q.y);
    // mjukt sken på vattnet
    const g = ctx.createRadialGradient(0, 0, RADIE * .1, 0, 0, RADIE * 1.15);
    g.addColorStop(0, dia ? 'rgba(200,245,255,.42)' : 'rgba(255,214,90,.40)');
    g.addColorStop(.7, dia ? 'rgba(140,220,255,.18)' : 'rgba(255,190,40,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, RADIE * 1.15 * puls, 0, 6.3); ctx.fill();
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
const Platser = { vid, uppdatera, rita, fangat, delade, NIVAER, RADIE, ringar, tvinga: '', get delat() { return delat; } };
window.Platser = Platser;
})();
