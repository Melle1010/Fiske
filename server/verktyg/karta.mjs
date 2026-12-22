// Läser spelets kartbilder utan webbläsare, för verktyget som ritar bottarnas rutter och för testet av dem.
import fs from 'node:fs';
import zlib from 'node:zlib';
const PROTOTYP = new URL('../../prototyp/', import.meta.url);
export const VE = 20, BARR = 800, KANT = 150;      // samma mått som i prototyp/bat.js
export const OMR = ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen', 'langsjon', 'fjallsjon', 'skargarden', 'havet'];   // samma ordning som i prototyp/karta.js

// gråskalebilder med 1 eller 8 bitar per pixel -> { w, h, px }
export function las(namn) {
  const f = fs.readFileSync(new URL('img/' + namn, PROTOTYP)), idat = []; let w, h, bitar;
  for (let i = 8; i < f.length;) {
    const n = f.readUInt32BE(i), typ = f.toString('latin1', i + 4, i + 8), d = f.subarray(i + 8, i + 8 + n);
    if (typ === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bitar = d[8]; if (d[9] !== 0 || d[12] !== 0 || (bitar !== 1 && bitar !== 8)) throw new Error('okänt bildformat: ' + namn); }
    if (typ === 'IDAT') idat.push(d);
    i += n + 12;
  }
  const rad = Math.ceil(w * bitar / 8), r = zlib.inflateSync(Buffer.concat(idat)), px = new Uint8Array(w * h);
  let forra = new Uint8Array(rad);
  for (let y = 0; y < h; y++) {
    const filter = r[y * (rad + 1)], b = Uint8Array.from(r.subarray(y * (rad + 1) + 1, (y + 1) * (rad + 1)));
    for (let x = 0; x < rad; x++) {
      const a = x ? b[x - 1] : 0, u = forra[x], c = x ? forra[x - 1] : 0, p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c);
      b[x] += filter === 1 ? a : filter === 2 ? u : filter === 3 ? (a + u) >> 1 : filter === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? u : c) : 0;
    }
    for (let x = 0; x < w; x++) px[y * w + x] = bitar === 8 ? b[x] : (b[x >> 3] >> (7 - (x & 7)) & 1) * 255;
    forra = b;
  }
  return { w, h, px };
}

// avståndet till stranden i världsenheter (+ i vatten, - på land), som strand() i prototyp/bat.js
export function strandfalt() {
  const { w, h, px } = las('karta.png'), N = w * h, L = Math.max(w, h) + 1;
  const edt = mot => {                             // avstånd till närmaste pixel där mot(px) är sant
    const f = new Float64Array(N); for (let i = 0; i < N; i++) f[i] = mot(px[i]) ? 0 : 1e12;
    const v = new Int32Array(L), z = new Float64Array(L + 1), g = new Float64Array(L);
    const rad = (i0, steg, n) => {
      let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 0; q < n; q++) g[q] = f[i0 + q * steg];
      for (let q = 1; q < n; q++) {
        let s; while ((s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k--;
        v[++k] = q; z[k] = s; z[k + 1] = 1e20;
      }
      for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; f[i0 + q * steg] = (q - v[j]) ** 2 + g[v[j]]; }
    };
    for (let x = 0; x < w; x++) rad(x, w, h);
    for (let y = 0; y < h; y++) rad(y * w, 1, w);
    return f;
  };
  const land = edt(p => p < 128), vatten = edt(p => p >= 128), D = new Float32Array(N);
  for (let i = 0; i < N; i++) D[i] = (px[i] >= 128 ? Math.sqrt(land[i]) - .5 : .5 - Math.sqrt(vatten[i])) * VE;
  const strand = (x, y) => {
    const gx = Math.max(0, Math.min(w - 1.001, x / VE - .5)), gy = Math.max(0, Math.min(h - 1.001, y / VE - .5)), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * w + ix;
    return (D[i] * (1 - fx) + D[i + 1] * fx) * (1 - fy) + (D[i + w] * (1 - fx) + D[i + w + 1] * fx) * fy;
  };
  return { bredd: w * VE, hojd: h * VE, strand, fritt: (x, y) => Math.min(strand(x, y), x - BARR, w * VE - BARR - x, y - BARR, h * VE - BARR - y) };
}

// vilket område en plats ligger i: 0 = Hemsjön … 7 = Havet
export function omradesfalt() {
  const { w, h, px } = las('omraden.png');
  return (x, y) => px[Math.max(0, Math.min(h - 1, Math.floor(y / 40))) * w + Math.max(0, Math.min(w - 1, Math.floor(x / 40)))] / 30 - 1;
}

// Rutnät (rutor på R enheter) över vattnet i och på vägen till område o som går att åka till från starten i Hemsjön, bara genom
// områden som måste vara öppna. FRAN: området man kommer från (fran i prototyp/omraden.js)
export const FRAN = [0, 0, 0, 2, 2, 4, 2, 6];
export const oppnaFor = o => { const ok = new Set([0, o]); for (let k = o; k; k = FRAN[k]) ok.add(FRAN[k]); return ok; };
export function nabart(o, fritt, omrade, R = 50) {
  const { w, h } = las('karta.png'), GB = w * VE / R, GH = h * VE / R, ok = oppnaFor(o);
  const nar = new Uint8Array(GB * GH), ko = [Math.floor(15600 / R) * GB + Math.floor(7000 / R)]; nar[ko[0]] = 1;
  while (ko.length) {
    const i = ko.pop(), x = i % GB, y = (i / GB) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy, j = b * GB + a; if (a < 0 || b < 0 || a >= GB || b >= GH || nar[j]) continue;
      const wx = (a + .5) * R, wy = (b + .5) * R; if (fritt(wx, wy) < 60 || !ok.has(omrade(wx, wy))) continue;
      nar[j] = 1; ko.push(j);
    }
  }
  return nar;
}
