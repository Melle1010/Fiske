// ================= VAR TRÄDEN STÅR =================
// Samma skog syns uppifrån i båtvyn (kartnatur.js) och från båten i 3D-vyn (natur.js): båda frågar här. Världen är delad i rutor på 3,2 meter,
// och varje ruta har kanske ett träd. Slumpen är alltid densamma för samma ruta.
//   trad(gx, gy, strand, terrang)  trädet i rutan, eller null: { sort, x, y (meter), sk = storlek, djup = hur långt in i skogen (0-1), r, g, b = nyans }
//                                  strand(x, y) = meter till stranden (minus på land), terrang(x, y) = [skog, berg, myr] 0-1
(() => {
const STEG = 3.2;
const lerp = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function brus(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), ux), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux), uy);
}
const GRANAR = ['gran1', 'gran2', 'gran3'], TALLAR = ['tall1', 'tall2'], BJORKAR = ['bjork1', 'bjork2', 'bjork3'], ALAR = ['al1', 'al2'];
const ur = (lista, k) => lista[Math.min(lista.length - 1, Math.floor(k * lista.length))];
const plats = (gx, gy) => [(gx + .1 + .8 * hash(gx, gy)) * STEG, (gy + .1 + .8 * hash(gy, gx + 7)) * STEG];

function trad(gx, gy, strand, terrang) {
  const [x, y] = plats(gx, gy), land = -strand(x, y); if (land <= 2.2) return null;
  const T = terrang(x, y), tat = T[0] * (1 - sstep(.7, .8, T[1])) * 1.1 + .035 * (1 - T[1]);
  if (hash(gx * 3 + 1, gy * 5 + 2) > tat) return null;
  const a = hash(gx, gy + 31), v = .86 + .24 * hash(gx + 9, gy + 3), t = brus(x * .035 + 4, y * .035), torr = sstep(.12, .4, T[1]) + sstep(.3, .7, T[2]) * .8;      // tallar på berg och myr
  // vid stranden och i glest land växer björk och al, längre in gran och tall
  const lovtrad = lerp(.62, .10, sstep(3, 22, land)) * (1 - .7 * sstep(.2, .5, T[1])) + (t - .5) * .5, djup = sstep(5, 16, land) * sstep(.25, .7, T[0]) * .9;
  let sort, sk = .62 + .36 * hash(gx + 11, gy) + .12 * T[0];
  if (a < lovtrad) { const al = land < 12 && hash(gx + 17, gy) < .38; sort = al ? ur(ALAR, hash(gy, gx + 23)) : ur(BJORKAR, hash(gy, gx + 23)); sk *= .95; }
  else if (hash(gx + 41, gy + 2) < .26 + .5 * torr - .1 * T[0]) sort = ur(TALLAR, hash(gy + 5, gx));
  else { sort = hash(gx + 3, gy + 71) < .16 ? 'gran4' : ur(GRANAR, hash(gy + 5, gx)); }
  if (T[2] > .45) sk *= .6;                               // små träd på myren
  const gul = hash(gx, gy + 1), bj = sort[0] === 'b' ? .86 : 1;      // björkarna lite lugnare i färgen
  return { sort, x, y, sk: sk * (sort === 'gran4' ? 1.25 : 1), djup, r: v * lerp(.92, 1.10, gul) * bj, g: v * bj, b: v * lerp(1.04, .9, gul) * (bj < 1 ? 1.12 : 1) };
}
window.Vaxter = { STEG, hash, brus, plats, trad };
})();
