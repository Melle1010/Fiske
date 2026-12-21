// ================= FISKEPLATSER: hur bra det är att kasta just här =================
// Världen är indelad i rutor. Varje ruta har en nivå 1–5 som byts ungefär var 10:e minut,
// men varje ruta har sin egen takt och sin egen starttid, så att platserna inte byts samtidigt.
// Det enda sättet att se nivån är Kasta-knappen, som har ett eget utseende per nivå (bat.css).
// Nivån påverkar fångsten: sällsynta fiskar (tur), stora fiskar (storlek) och hur fort det nappar (napp).
(() => {
const RUTA = 1400;                 // rutans storlek i världsenheter (båten är 200 lång)
const NIVAER = [
  null,
  { niva: 1, namn: 'Dålig plats',      p: 22, tur: .6,  storlek: .75, napp: .7 },
  { niva: 2, namn: 'Vanlig plats',     p: 42, tur: 1,   storlek: 1,   napp: 1 },
  { niva: 3, namn: 'Bra plats',        p: 22, tur: 1.8, storlek: 1.35, napp: 1.3 },
  { niva: 4, namn: 'Mycket bra plats', p: 10, tur: 3.5, storlek: 1.8, napp: 1.6 },
  { niva: 5, namn: 'Toppenplats',      p: 4,  tur: 8,   storlek: 2.6, napp: 2 },
];
const SUMMA = NIVAER.reduce((s, x) => s + (x ? x.p : 0), 0);
// stabil slump (samma ruta och tid ger samma svar)
function hash(a, b, c) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vid(x, y, nuMs) {
  if (Platser.tvinga) return NIVAER[Platser.tvinga];
  const cx = Math.floor(x / RUTA), cy = Math.floor(y / RUTA);
  const period = 480 + hash(cx, cy, 1) * 240;          // 8–12 minuter per ruta
  const fas = hash(cx, cy, 2) * period;                 // rutorna byter vid olika tider
  const t = (nuMs || Date.now()) / 1000;
  const epok = Math.floor((t + fas) / period);
  let r = hash(cx, cy, 1000 + epok) * SUMMA;
  for (let i = 1; i < NIVAER.length; i++) { r -= NIVAER[i].p; if (r <= 0) return NIVAER[i]; }
  return NIVAER[2];
}
window.Platser = { vid, NIVAER, RUTA, tvinga: 0 };
})();
