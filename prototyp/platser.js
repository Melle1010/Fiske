// ================= FISKEPLATSER: vanligt vatten, guldplatser och diamantplatser =================
// Överallt är det vanligt vatten (grön Kasta-knapp). Här och där dyker det upp en GULDPLATS (diskret guldsken med glitter på
// vattnet) och mycket sällan en DIAMANTPLATS (vit-blått sken med glitter, ingen ring). De syns på kartan i båtvyn. Kastar man i
// skenet blir Kasta-knappen guldig eller diamantig och fångsten bättre. En plats räcker till 2–7 fångster (slumpat), sedan
// försvinner den. Skenet visar hur många som är kvar: få = litet och blekt, många = stort och färgstarkt.
// Platser som ingen fiskar på försvinner också efter en stund, och nya dyker upp.
//
// Alla spelare ser samma platser: servern (server/src/platser.js) bestämmer var de är på hela kartan, och online.js ger dem hit
// med Platser.delade(). Fångsterna räknas för varje spelare för sig, så en plats som någon annan har fiskat upp finns kvar för dig.
// Hörs inget från servern gör spelet egna platser nära båten i stället, lika många och utan att det märks.
// Kustområdena (kuster.js) är en egen sorts platser längs stränderna. vid() lägger ihop dem med guld och diamant.
// bat.js anropar Platser.uppdatera(dt, båt) varje bild, Platser.rita(ctx, t) i båtvyn och Platser.fangat(plats) vid fångst.
(() => {
const NIVAER = {
  vanlig:  { niva: 'vanlig',  namn: 'Vanlig plats',  tur: 1,  storlek: 1,   napp: 1 },
  // 15 % bättre än från början (Melvin 2026-12-22): turen var 3 och 10, storleken 1,6 och 2,6 och nappet 1,4 och 2
  guld:    { niva: 'guld',    namn: 'Guldplats',     tur: 3.45, storlek: 1.84, napp: 1.61 },
  diamant: { niva: 'diamant', namn: 'Diamantplats',  tur: 11.5, storlek: 2.99, napp: 2.3 },
};
const RADIE = 300;          // så nära mitten (världsenheter, båten är 200 lång) räknas båten alltid som på platsen, även när skenet är litet
const TYPER = {
  // max samtidigt, väntan innan en ny egen plats dyker upp (s), hur länge den ligger kvar om ingen fiskar där (s), vila (s, se fangat()).
  // Hälften så ofta som från början, sedan 10 % mer sällan och sedan 15 % till (Melvin 2026-12-22). Servern har sina egna tider i server/src/platser.js, och node server/platstest.mjs
  // visar att det blir lika ofta med och utan server.
  guld:    { max: 1, vanta: [470, 940], liv: [300, 480], vila: [180, 400] },
  diamant: { max: 1, vanta: [2080, 3810], liv: [200, 300], vila: [1000, 2000] },
};
const FANGSTER = [2, 7];    // så många fångster räcker en plats till (Melvin 2026-12-22, servern har samma i server/src/platser.js)
const NARA = [1000, 3800];  // nya platser dyker upp så här långt från båten (de flesta syns direkt på skärmen)
const BORT = 9000;          // egna platser långt bort från båten försvinner (så att det alltid finns några i närheten)
const slump = (a, b) => a + Math.random() * (b - a);
const ringar = [];          // { typ, x, y, kvar, liv, t, borta (0..1 när den tonar bort), syns (antalet som skenet visar, glider mot kvar), nar (så nära räknas) }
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
// Skenet efter antalet fångster som är kvar. Det största (radie 350, med den mjuka kanten 420) får plats i öppet vatten överallt.
const mangd = n => Math.max(0, Math.min(1, (n - 1) / (FANGSTER[1] - 1)));         // 0 = en kvar, 1 = sju eller fler
const sken = n => 165 + 185 * mangd(n);
// platser i områden som är låsta för spelaren syns inte (fritt räknar låsta områden som land)
const nabar = (q, B) => !q.delad || B.fritt(q.x, q.y) > RADIE / 2;
function uppdatera(dt, B) {
  if (!B || !B.redo) return;
  const nu = Date.now();
  if (delat && nu - hordes > TYST) { delat = false; for (const typ in nasta) nasta[typ] = slump(...TYPER[typ].vanta); }
  if (!delat) for (const typ of Object.keys(TYPER)) {
    const n = ringar.filter(q => q.typ === typ && !q.borta && Math.hypot(q.x - B.bat.x, q.y - B.bat.y) < BORT).length;
    if (n < TYPER[typ].max && (nasta[typ] -= dt) <= 0) nasta[typ] = skapa(typ, B) ? slump(...TYPER[typ].vanta) : 3;   // trångt här: försöker snart igen
  }
  for (let i = ringar.length - 1; i >= 0; i--) {
    const q = ringar[i]; q.t += dt;
    const avst = Math.hypot(q.x - B.bat.x, q.y - B.bat.y), n = kvar(q, nu), nar = Math.max(RADIE, sken(n));
    q.syns = q.syns === undefined ? n : q.syns + (n - q.syns) * Math.min(1, dt * 2);
    q.nar = avst < q.nar ? Math.max(q.nar, nar) : nar;                            // skenet krymper aldrig ifrån båten
    if (!q.borta && avst > q.nar && (q.delad ? nu > q.slut : q.t > q.liv || avst > BORT)) q.borta = .001;   // aldrig medan båten ligger där
    if (q.borta) { q.borta += dt / 1.2; if (q.borta >= 1) ringar.splice(i, 1); }
  }
}
const grumligt = () => !!window.LIVE && window.LIVE.har('grumligt');      // liveevent: guld- och diamantplatserna är borta
// platsen där båten ligger. Ligger den i ett kustområde (kuster.js) gäller det också (fältet kust). På guld och diamant har Kasta-knappen
// ändå guld- eller diamantplatsens utseende
function vid(x, y) {
  const p = ring(x, y), k = !Platser.tvinga && window.Kuster ? window.Kuster.vid(x, y) : null;
  return k ? { ...p, kust: k.kust, ...(p.niva === 'vanlig' && { niva: k.niva, namn: k.namn }) } : p;
}
// den bästa ringen båten är inne i, annars vanligt vatten
function ring(x, y) {
  if (Platser.tvinga) return NIVAER[Platser.tvinga] || NIVAER.vanlig;
  let bast = null;
  if (!grumligt()) for (const q of ringar) if (!q.borta && Math.hypot(q.x - x, q.y - y) < (q.nar || RADIE) && (!bast || q.typ === 'diamant')) bast = q;
  // liveevent: hela vattnet räknas som guld eller diamant. Ett dolt event ändrar inte Kasta-knappen.
  const L = window.LIVE, over = L && ['diamant', 'guld'].find(L.har);
  if (over && (!bast || (over === 'diamant' && bast.typ === 'guld'))) return { ...NIVAER[over], ...(bast && { ring: bast.id }), niva: L.syns(over) ? over : bast ? bast.typ : 'vanlig' };
  return bast ? Object.assign({ ring: bast.id }, NIVAER[bast.typ]) : NIVAER.vanlig;
}
// har spelaren nyss fiskat upp en likadan plats? (en tid längre fram än möjligt = klockan på telefonen har ändrats)
const vilar = (typ, nu) => minne.vila[typ] > nu && minne.vila[typ] <= nu + TYPER[typ].vila[1] * 1000;
const egen = q => String(q.id)[0] === 'm';                    // utlagd av Melvin från dashboarden: räcker till så många fångster som han har valt
// så många fångster platsen räcker till för spelaren just nu (en enda om man vilar, se fangat)
const kvar = (q, nu) => q.delad && !q.borjad && !egen(q) && vilar(q.typ, nu) ? 1 : q.kvar;
// en fisk fångades på platsen: räkna ned, och när den är slut tonar ringen bort.
// De delade platserna finns på hela kartan, så den som åker runt hittar fler än förr. För att guld och diamant ska vara lika sällsynt
// ändå räcker en plats till en enda fångst om man nyss har fiskat upp en likadan (vila).
function fangat(plats) {
  const q = plats && ringar.find(r => r.id === plats.ring);
  if (!q || q.borta) return;
  const nu = Date.now(); q.kvar = kvar(q, nu); q.borjad = true;
  if (--q.kvar <= 0) { q.borta = .001; if (window.Dagbok) window.Dagbok.skriv('platsslut', q.typ); }
  if (!q.delad) return;
  if (q.borta && !egen(q) && !vilar(q.typ, nu)) minne.vila[q.typ] = nu + slump(...TYPER[q.typ].vila) * 1000;
  for (const i of Object.keys(minne.tagna)) if (!(minne.tagna[i][1] > nu - 60e3)) delete minne.tagna[i];
  minne.tagna[q.id] = [q.kvar, q.slut];
  try { localStorage.setItem(NYCKEL, JSON.stringify(minne)); } catch (e) {}
}
// ritas på vattnet i båtvyn (världskoordinater): ett mjukt sken med glitter av små stjärnor som snurrar. Allt går från det första
// till det andra värdet när platsen går från en fångst kvar till sju: [r, g, b, a] i mitten, en bit ut och i kanten, antal stjärnor och hur stora
const UTSEENDE = {
  guld:    { mitt: [[255, 238, 170, .62], [255, 204, 30, .95]], ut: [[255, 224, 140, .30], [255, 172, 0, .62]], kant: [[255, 224, 140, 0], [255, 190, 40, 0]], antal: [5, 16], stor: [30, 56], fart: .3, farger: ['#ffd23c', '#fff6c8'] },
  diamant: { mitt: [[236, 248, 252, .52], [176, 252, 255, .95]], ut: [[208, 236, 248, .28], [40, 214, 255, .64]], kant: [[208, 236, 248, 0], [90, 224, 255, 0]], antal: [7, 22], stor: [34, 64], fart: .5, farger: ['#bff0ff', '#ffffff'] },
};
const mellan = ([a, b], m) => a + (b - a) * m;
const farg = ([a, b], m) => `rgba(${[0, 1, 2].map(i => Math.round(mellan([a[i], b[i]], m)))},${mellan([a[3], b[3]], m).toFixed(3)})`;
function rita(ctx, t) {
  if (grumligt()) return;
  const B = window.__bat, mx = B.W / 2 / B.skala + 430, my = B.H / B.skala + 430;
  for (const q of ringar) {
    if (Math.abs(q.x - B.kam.x) > mx || Math.abs(q.y - B.kam.y) > my || !nabar(q, B)) continue;   // syns inte
    const fram = Math.min(1, q.t / 1.2), a = fram * (1 - (q.borta || 0)), u = UTSEENDE[q.typ];
    if (a <= 0) continue;
    const m = mangd(q.syns || q.kvar), R = sken(q.syns || q.kvar), puls = 1 + Math.sin(t * 2.2 + q.x) * .04;
    ctx.save(); ctx.translate(q.x, q.y);
    const g = ctx.createRadialGradient(0, 0, R * .1, 0, 0, R * 1.15);
    g.addColorStop(0, farg(u.mitt, m)); g.addColorStop(.6, farg(u.ut, m)); g.addColorStop(1, farg(u.kant, m));
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.15 * puls, 0, 6.3); ctx.fill();
    for (let i = 0, n = mellan(u.antal, m); i < n; i++) {
      const v = i * 2.4 + t * u.fart, r = R * (.25 + .7 * ((i * 37 % 10) / 10)), bl = Math.max(0, Math.sin(t * 3 + i * 1.7));
      const sx = Math.cos(v) * r, sy = Math.sin(v) * r, s = mellan(u.stor, m) * bl * Math.min(1, n - i);
      if (s < 2) continue;
      ctx.fillStyle = u.farger[i % 2];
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
