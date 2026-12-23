// Läser spelets kartbilder utan webbläsare, för verktyget som ritar bottarnas rutter och för testet av dem.
//
// Alla verktygen i den här mappen gäller Norden, om man inte skriver vilken värld: node verktyg/kuster.mjs --varld amazonas
// I en annan värld läses kartan ur prototyp/img/varldar/<id>/ och områdena ur prototyp/varldar/<id>/karta.js. Det som är till spelet skrivs i
// prototyp/varldar/<id>/kustdata.js, och det som är till servern i src/varldar/<id>/, med samma filnamn som Nordens. kuster.mjs och bossar.mjs gör båda
// delarna, men skriver bara serverns filer för en annan värld om man lägger till --server.
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
export const PROTOTYP = new URL('../../prototyp/', import.meta.url);
export const VE = 20, BARR = 800, KANT = 150;      // samma mått som i prototyp/bat.js
const val = process.argv.indexOf('--varld');
export const VARLD = val > 0 ? process.argv[val + 1] : 'norden', HEMMA = VARLD === 'norden', MED_SERVER = HEMMA || process.argv.includes('--server');
if (!HEMMA && !fs.existsSync(new URL(`varldar/${VARLD}/karta.js`, PROTOTYP))) throw new Error('det finns ingen värld som heter ' + VARLD);

// Allt som världens filer lägger in i spelet (VARLD.data i prototyp/varld.js), och det av VARLD som spelets andra filer frågar efter. null i Norden
export const VARLDEN = HEMMA ? null : {
  id: VARLD, hemma: false, data: {}, nyckel: n => n, bild: f => `img/varldar/${VARLD}/${f}`,
  lagg(id, d) { Object.assign(this.data, d); },
  byt(x, namn) { const ny = this.data[namn]; if (!ny) return x; if (Array.isArray(x)) x.splice(0, x.length, ...ny); else { for (const k in x) delete x[k]; Object.assign(x, ny); } return x; },
  get hem() { return this.data.omraden[0].id; },
};
if (!HEMMA) for (const f of ['arter', 'karta', 'kustdata', 'varianter', 'bossar']) { const fil = new URL(`varldar/${VARLD}/${f}.js`, PROTOTYP); if (fs.existsSync(fil)) vm.runInNewContext(fs.readFileSync(fil, 'utf8'), { VARLD: VARLDEN, window: { VARLD: VARLDEN }, console }); }
const OMRADEN = HEMMA ? null : VARLDEN.data.omraden;
export const OMR = HEMMA ? ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen', 'langsjon', 'fjallsjon', 'skargarden', 'havet'] : Array.from(OMRADEN, o => o.id);   // samma ordning som i prototyp/karta.js
export const START = HEMMA ? { x: 7000, y: 15600 } : VARLDEN.data.start;
export const serverfil = namn => { const mapp = new URL(HEMMA ? '../src/' : `../src/varldar/${VARLD}/`, import.meta.url); if (MED_SERVER) fs.mkdirSync(mapp, { recursive: true }); return new URL(namn, mapp); };
// Ett tal för varje område. I Norden den lista som har valts för hand, i de andra världarna räknas det ut ur hur många kustområden området har (kuster i karta.js, 1-3)
export const perOmrade = (norden, [ett, tva, tre]) => HEMMA ? norden : OMRADEN.map(o => [ett, tva, tre][(o.kuster || 1) - 1]);

// Testerna: finns världens karta än? Annars säger de det och slutar, för då finns inget att prova
export function kravKarta() { for (const f of ['karta', 'kustdata']) if (!HEMMA && fs.readFileSync(new URL(`varldar/${VARLD}/${f}.js`, PROTOTYP), 'utf8').startsWith('// PLATSHÅLLARE')) { console.log(`${VARLD}: ${f}.js är platshållare än, så det finns inget att prova.`); process.exit(); } }

// kör starta(x) för allt i listan, i högst så här många trådar åt gången. Ger svaren i samma ordning
export async function iTradar(lista, starta, antal = +process.env.TRADAR || 4) {
  const ut = []; let i = 0; await Promise.all(Array.from({ length: antal }, async () => { while (i < lista.length) { const k = i++; ut[k] = await new Promise((ja, nej) => starta(lista[k]).on('message', ja).on('error', nej)); } })); return ut;
}

// Bryggorna och skeppen i en annan värld, som spelet räknar dem (batHinder i prototyp/resa.js). SKEPPEN: strecken på kartan där inget annat får ligga
const BRYGGOR = HEMMA ? [] : VARLDEN.data.bryggor.map(b => ({ ...b, sx: b.x + Math.cos(b.v) * 605, sy: b.y + Math.sin(b.v) * 605, c: Math.cos(b.v), s: Math.sin(b.v) }));
export const SKEPPEN = BRYGGOR.flatMap(b => [[b.x, b.y, b.sx, b.sy], [b.sx - b.s * 625, b.sy + b.c * 625, b.sx + b.s * 625, b.sy - b.c * 625]]);
const skepp = (x, y) => { let m = 1e9; for (const b of BRYGGOR) { const dx = x - b.sx, dy = y - b.sy; m = Math.min(m, Math.hypot(Math.max(0, Math.abs(dx * b.s - dy * b.c) - 505), dx * b.c + dy * b.s) - 165); } return m; };

// gråskalebilder med 1 eller 8 bitar per pixel -> { w, h, px }
export function las(namn) {
  const f = fs.readFileSync(new URL((HEMMA ? 'img/' : `img/varldar/${VARLD}/`) + namn, PROTOTYP)), idat = []; let w, h, bitar;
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
  return { bredd: w * VE, hojd: h * VE, strand, fritt: (x, y) => Math.min(strand(x, y), x - BARR, w * VE - BARR - x, y - BARR, h * VE - BARR - y, HEMMA ? 1e9 : skepp(x, y)) };
}

// vilket område en plats ligger i: 0 = Hemsjön … 7 = Havet
export function omradesfalt() {
  const { w, h, px } = las('omraden.png'), NRSTEG = HEMMA ? 30 : 15;
  return (x, y) => px[Math.max(0, Math.min(h - 1, Math.floor(y / 40))) * w + Math.max(0, Math.min(w - 1, Math.floor(x / 40)))] / NRSTEG - 1;
}

// Rutnät (rutor på R enheter) över vattnet i och på vägen till område o som går att åka till från starten i Hemsjön, bara genom
// områden som måste vara öppna. FRAN: området man kommer från (fran i prototyp/omraden.js)
export const FRAN = HEMMA ? [0, 0, 0, 2, 2, 4, 2, 6] : OMRADEN.map(o => o.lasUpp ? OMR.indexOf(o.lasUpp.fran) : 0);
export const oppnaFor = o => { const ok = new Set([0, o]); for (let k = o; k; k = FRAN[k]) ok.add(FRAN[k]); return ok; };
export function nabart(o, fritt, omrade, R = 50) {
  const { w, h } = las('karta.png'), GB = w * VE / R, GH = h * VE / R, ok = oppnaFor(o);
  const nar = new Uint8Array(GB * GH), ko = [Math.floor(START.y / R) * GB + Math.floor(START.x / R)]; nar[ko[0]] = 1;
  while (ko.length) {
    const i = ko.pop(), x = i % GB, y = (i / GB) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy, j = b * GB + a; if (a < 0 || b < 0 || a >= GB || b >= GH || nar[j]) continue;
      const wx = (a + .5) * R, wy = (b + .5) * R; if (fritt(wx, wy) < (HEMMA ? 60 : KANT) || !ok.has(omrade(wx, wy))) continue;
      nar[j] = 1; ko.push(j);
    }
  }
  return nar;
}

// Bommarna och bojlinjerna, som spelet räknar ut dem (byggSparrar i prototyp/omraden.js): { o, boj, bitar: [[ax, ay, bx, by], ...], punkter }
export function sparrar(strand, omrade) {
  const { w, h } = las('omraden.png'), C = 40, omr = new Uint8Array(w * h), vat = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { omr[y * w + x] = omrade((x + .5) * C, (y + .5) * C); vat[y * w + x] = strand((x + .5) * C, (y + .5) * C) > 0 ? 1 : 0; }
  return OMR.map((_, o) => o).slice(1).map(o => {
    const g = [], boj = HEMMA ? o === 7 : !!OMRADEN[o].lasUpp.boj;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (omr[i] !== o || !vat[i]) continue;
      for (const j of [i - 1, i + 1, i - w, i + w]) if (omr[j] === FRAN[o] && vat[j]) { g.push([((x + .5) * C + (j % w + .5) * C) / 2, ((y + .5) * C + ((j / w | 0) + .5) * C) / 2]); break; }
    }
    if (!g.length) return { o, boj, bitar: [], punkter: g };
    if (boj) return { o, boj, bitar: g.map(([x, y]) => [x, y, x + 1, y + 1]), punkter: g };
    let mx = 0, my = 0, sxx = 0, syy = 0, sxy = 0; for (const [x, y] of g) { mx += x / g.length; my += y / g.length; } for (const [x, y] of g) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
    const v = .5 * Math.atan2(2 * sxy, sxx - syy), c = Math.cos(v), s = Math.sin(v), t = g.map(([x, y]) => (x - mx) * c + (y - my) * s), lo = Math.min(...t, 0) - 130, hi = Math.max(...t, 0) + 130;
    return { o, boj, bitar: [[mx + c * lo, my + s * lo, mx + c * hi, my + s * hi]], punkter: g };
  });
}

// Spelets kuster.js med de här sträckorna, för stracka(), punkt() och krockar()
export function spelKuster(egna) {
  const window = {}, c = { window, performance: { now: () => 0 }, localStorage: { getItem: () => null, setItem() {} } }; if (!HEMMA) { window.VARLD = VARLDEN; Object.assign(VARLDEN.data, egna); }
  vm.createContext(c); for (const f of ['kustdata.js', 'kuster.js']) vm.runInContext(fs.readFileSync(new URL(f, PROTOTYP), 'utf8'), c);
  return { K: c.window.Kuster, KUSTDATA: c.window.KUSTDATA, GULDDATA: c.window.GULDDATA };
}

// Världens kustdata.js: kuster.mjs skriver kustdata och gulddata, bossar.mjs bossplatser och kusttakt.mjs samtidigt. Det de andra har skrivit får ligga kvar
const SAMTIDIGT = HEMMA ? null : VARLDEN.data.samtidigt;      // som det stod i filen: spelets kuster.js lägger in ett eget om det saknas
export function skrivKustdata(nytt) {
  const fil = new URL(`varldar/${VARLD}/kustdata.js`, PROTOTYP), tom = fs.readFileSync(fil, 'utf8').startsWith('// PLATSHÅLLARE'), d = { ...(tom ? {} : VARLDEN.data), samtidigt: SAMTIDIGT, ...nytt };
  const lista = l => OMR.map(n => `  ${n}: [\n${((l || {})[n] || []).map(v => `    '${v}',`).join('\n')}\n  ],`).join('\n');
  fs.writeFileSync(fil, `// Skapad av server/verktyg/kuster.mjs, kusttakt.mjs och bossar.mjs (--varld ${VARLD}), ändra inte för hand.
// kustdata och gulddata: sträckor längs stränderna där kustområdena (kuster.js) och guld- och diamantplatserna (platser.js) kan dyka upp, som i ../../kustdata.js.
// bossplatser: var bossarna kan vara i varje område (boss.js), x,y i hundratal världsenheter.${d.samtidigt ? '\n// samtidigt: så många kustområden kan finnas på en gång i varje område, så att man hittar dem ungefär lika ofta överallt (kuster.js).' : ''}
VARLD.lagg('${VARLD}', {
kustdata: {
${lista(d.kustdata)}
},
gulddata: {
${lista(d.gulddata)}
},
bossplatser: {
${OMR.map(n => `  ${n}: '${(d.bossplatser || {})[n] || ''}',`).join('\n')}
},${d.samtidigt ? `\nsamtidigt: { ${OMR.map(n => `${n}: ${d.samtidigt[n] || 1}`).join(', ')} },` : ''}
});
`);
  Object.assign(VARLDEN.data, nytt);
}
