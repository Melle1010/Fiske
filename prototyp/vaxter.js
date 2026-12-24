// ================= VAR TRÄDEN STÅR =================
// Samma skog syns uppifrån i båtvyn (kartnatur.js) och från båten i 3D-vyn (natur.js): båda frågar här. Världen är delad i rutor på 3,2 meter,
// och varje ruta har kanske ett träd. Slumpen är alltid densamma för samma ruta.
//   trad(gx, gy, strand, terrang)  trädet i rutan, eller null: { sort, x, y (meter), sk = storlek, djup = hur långt in i skogen (0-1), r, g, b = nyans }
//                                  strand(x, y) = meter till stranden (minus på land), terrang(x, y) = [skog, berg, myr] 0-1
// I de andra världarna växer det andra saker, och marken och vattnet har andra färger. Det står i varldar/<id>/natur.js, som läses längst ner här.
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

// ================= DE ANDRA VÄRLDARNA =================
// En värld har högst fyra miljöer (till exempel regnskog, sumpskog, höga berg och kust), och varje område hör till en av dem. På land gäller det närmaste
// området. Gränserna suddas till breda, mjuka övergångar: där blandas träden, och markens färger glider över i varandra.
//   miljoVid(x, y, slump)  miljön i en punkt (meter). Vid en gräns väljer slumpen (0-1), så att den ena blandas ut i den andra
//   vikterVid(x, y)        hur mycket av varje miljö det är där, och sist hur klart vattnet är (0-1)
//   val(lista, k, x, y)    en sak ur en lista [[sort, vikt, minsta, största, färgton], ...]. Samma sort växer i dungar, så som i naturen
const N = window.VARLD && window.VARLD.data.naturatlas && window.VARLD.data.natur || null, MJUK = 8;      // MJUK: miljökartan har en punkt per 8 x 8 i områdeskartan (320 världsenheter)
let KARTA = null;                                  // { w, h, px: fem tal per punkt, nr: området i varje punkt, egna: miljöerna i de områden som har egna växter }
const U = .0255, noll = [1, 0, 0, 0, .5];
function vikterVid(x, y, ut = []) {
  if (!KARTA) return noll; const { w, h, px } = KARTA, gx = Math.max(0, Math.min(w - 1.001, x / U / 40 / MJUK - .5)), gy = Math.max(0, Math.min(h - 1.001, y / U / 40 / MJUK - .5)), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = (iy * w + ix) * 5, j = i + w * 5;
  for (let k = 0; k < 5; k++) ut[k] = lerp(lerp(px[i + k], px[i + 5 + k], fx), lerp(px[j + k], px[j + 5 + k], fx), fy);
  return ut;
}
const vikt = [];
function miljoVid(x, y, slump) {
  const v = vikterVid(x, y, vikt); let k = slump, i = 0; while (i < N.miljoer.length - 1 && (k -= v[i]) >= 0) i++; if (!KARTA) return N.miljoer[i];
  // några områden har egna växter. Punkten flyttas lite på måfå, så att gränsen mellan två områden inte syns som en linje
  const M = U * 40 * MJUK, s = slump * 97 % 1, t = slump * 1013 % 1, e = KARTA.egna[KARTA.nr[Math.max(0, Math.min(KARTA.h - 1, y / M + (s - .5) * 3 | 0)) * KARTA.w + Math.max(0, Math.min(KARTA.w - 1, x / M + (t - .5) * 3 | 0))]];
  return e && e[i] || N.miljoer[i];
}
function val(lista, k, x, y) {
  if (lista.length === 1) return lista[0];
  let sum = 0; const v = lista.map((s, i) => { const q = s[1] * (.12 + 1.7 * sstep(.25, .75, brus(x * .045 + i * 17.3, y * .045 + i * 5.1))); sum += q; return q; });
  k *= sum; for (let i = 0; i < lista.length; i++) if ((k -= v[i]) < 0) return lista[i];
  return lista[0];
}
const KRATER = N && window.VARLD.data.vulkan, TON = [1, 1, 1], VT = N && N.ton || TON;      // VT = hela världens färgton på växterna
const kratern = (x, y) => !!KRATER && Math.hypot(x / U - KRATER.x, y / U - KRATER.y) < KRATER.r * 1.12;      // (meter) här växer inget och ligger inga stenar: vulkanens krater (varldar/vrak.js)
// där ett vattenfall rinner över land (fall i världens karta.js, ritas av varldar/fall.js) står inga träd och inget gräs
const FALL = N && window.VARLD.data.fall || [], iFallet = (x, y) => FALL.some(({ fran: [ax, ay], till: [bx, by], bredd }) => { const l = Math.hypot(bx - ax, by - ay), c = (bx - ax) / l, s = (by - ay) / l, p = (x / U - ax) * c + (y / U - ay) * s, q = (y / U - ay) * c - (x / U - ax) * s; return p > -150 && p < l + 150 && Math.abs(q) < bredd / 2 + 130; });
// stigar som djur går på (stigar i världens natur.js: [x1, y1, x2, y2, halva bredden], ritas av twist.js): där står inga träd
const STIGAR = N && window.VARLD.data.stigar || [], paStigen = (x, y) => STIGAR.some(([ax, ay, bx, by, r]) => { const X = x / U, Y = y / U, dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(X - ax - dx * t, Y - ay - dy * t) < r; });
function tradV(gx, gy, strand, terrang) {
  const [x, y] = plats(gx, gy), land = -strand(x, y), m = miljoVid(x, y, hash(gx + 61, gy * 3 + 13)); if (land <= 2.2 && !(m.ivatten && land > -(m.ut || 2.6))) return null;
  if (kratern(x, y) || iFallet(x, y) || paStigen(x, y)) return null;
  const T = terrang(x, y), vat = land <= 2.2, tat = vat ? T[0] * (m.vattentat || .5) : T[0] * (1 - sstep(.7, .8, T[1])) * m.tat + m.glesa * (1 - sstep(.3, .6, T[1]) * .8) * (1 - .75 * oknen(T));
  if (hash(gx * 3 + 1, gy * 5 + 2) > tat) return null;
  const a = hash(gx, gy + 31), v = .88 + .22 * hash(gx + 9, gy + 3), djup = sstep(5, 16, land) * sstep(.25, .7, T[0]) * .9;
  const lista = vat ? m.ivatten : a < sstep(.15, .45, T[1]) && m.berg ? m.berg : a < sstep(.25, .6, T[2]) && m.myr ? m.myr : m.strand && a < 1 - sstep(4, 15, land) ? m.strand : m.glest && a > sstep(.15, .5, T[0]) ? m.glest : m.skog;
  if (!lista.length) return null; const [sort, , s0, s1, ton = TON] = val(lista, hash(gx + 41, gy + 2), x, y), gul = hash(gx, gy + 1);
  return { sort, x, y, sk: lerp(s0, s1, hash(gx + 11, gy)), djup, r: v * lerp(.94, 1.08, gul) * ton[0] * VT[0], g: v * ton[1] * VT[1], b: v * lerp(1.04, .92, gul) * ton[2] * VT[2] };
}
// Öken: den del av kartan där terrängen är lite berg (grönt runt 50 av 255), om världen har färgerna OKEN1 och OKEN2. Där är marken sand, och nästan inget växer
const oknen = T => N && N.farg.OKEN1 ? sstep(.07, .16, T[1]) * (1 - sstep(.24, .36, T[1])) : 0;
// Färgerna till shadern i båtvyn (land.js och bat.js). Varje färg finns i alla miljöer, och miljo(p) blandar dem efter vad det är för miljö i punkten p
const FARGER = ['GRAS1', 'GRAS2', 'TORRT', 'SKOG', 'SAND1', 'SAND2', 'STEN', 'MOSSA1', 'MOSSA2', 'SNO1', 'SNO2', 'MYR1', 'MYR2', 'GOL', ...N && N.farg.OKEN1 ? ['OKEN1', 'OKEN2'] : []], VATTEN = ['GRUNT', 'BOTTEN', 'GENOM', 'DY', 'KORALL1', 'KORALL2'], TAL = ['SANDIG', 'SNOGRANS', 'REV'];
function fargkod() {
  const f = x => (Math.round(x * 1e4) / 1e4).toFixed(4), M = N.miljoer, varde = (m, n) => n in m.farg ? m.farg[n] : N.farg[n] ?? 0, vek = v => Array.isArray(v) ? `vec3(${v.map(f)})` : f(v);
  const rad = n => { const a = M.map(m => vek(varde(m, n))); return `${n}=${a.every(x => x === a[0]) ? a[0] : a.map((x, i) => x + '*gM.' + 'xyzw'[i]).join('+')};`; };
  return `${N.farg.OKEN1 ? '#define OKNEN\n' : ''}uniform sampler2D uMiljo;vec4 gM;float gKlar;vec3 ${[...FARGER, ...VATTEN]};float ${TAL};
void miljo(vec2 p){vec4 t=texture2D(uMiljo,p/uKS);gM=vec4(1.-t.r-t.g-t.b,t.rgb);gKlar=t.a;}
void landMiljo(){${FARGER.map(rad).join('')}${rad('SANDIG')}${rad('SNOGRANS')}}
void vattenMiljo(){${VATTEN.map(rad).join('')}${rad('REV')}REV*=smoothstep(.45,.85,gKlar);}`;
}
// miljökartan ur områdeskartan: den görs liten, och suddas i flera steg
let pixlar = null; const vantar = [];
function byggKarta(im) {
  const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'), w = Math.ceil(W / MJUK), h = Math.ceil(H / MJUK), x = (c.width = W, c.height = H, c.getContext('2d', { willReadFrequently: true })); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, id = {}, egna = {}, nr = new Uint8Array(w * h); for (const o of window.VARLD.data.omraden || []) { const e = id[o.nr] = N.omraden[o.id]; if (e && e[4]) egna[o.nr] = { [e[0]]: { ...N.miljoer[e[0]], ...e[4] } }; }
  let a = new Float32Array(w * h * 5), b = new Float32Array(a.length);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = nr[j * w + i] = Math.round(d[(Math.min(H - 1, j * MJUK + MJUK / 2) * W + Math.min(W - 1, i * MJUK + MJUK / 2)) * 4] / 15), [m, klar, m2 = 0, del = 0] = id[n] || [0, .5], o = (j * w + i) * 5; a[o + m] += 1 - del; a[o + m2] += del; a[o + 4] = klar;
    if (N.soder) { const [y0, y1, till, fran] = N.soder, k = sstep(y0, y1, j / h); for (const q of fran) { a[o + till] += a[o + q] * k; a[o + q] *= 1 - k; } }      // samma landområde kan gå från norr till söder
  }
  for (let n = 0; n < 6; n++) { const lod = n & 1, st = lod ? w : 1, L = lod ? h : w; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = lod ? j : i, o = j * w + i; for (let k = 0; k < 5; k++) { let s = 0; for (let q = -2; q <= 2; q++) s += a[(o + (Math.max(0, Math.min(L - 1, p + q)) - p) * st) * 5 + k]; b[o * 5 + k] = s / 5; } } [a, b] = [b, a]; }
  KARTA = { w, h, px: a, nr, egna }; pixlar = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) pixlar[i * 4 + k] = a[i * 5 + k + 1] * 255 + .5; pixlar[i * 4 + 3] = a[i * 5 + 4] * 255 + .5; }
}
if (N) { const im = new Image(); im.onload = () => { byggKarta(im); for (const f of vantar) f(); vantar.length = 0; }; im.src = window.VARLD.bild('omraden.png'); }

window.Vaxter = {
  STEG, hash, brus, plats, trad: N ? tradV : trad,
  natur: N, ton: VT, kratern, iFallet, vikterVid, miljoVid, oknen, val, fargkod: N ? fargkod() : '',      // natur = null i Norden
  get redo() { return !N || !!KARTA; },
  // miljökartan som bild till grafikkortet, när den är klar
  bild(f) { const g = () => f(pixlar, KARTA.w, KARTA.h); if (KARTA) g(); else vantar.push(g); },
};
})();
