// Fåglarna på kartan (prototyp/liv.js): de rör sig mjukt dit de är vända, simmar aldrig på land, håller undan för båten och tar aldrig slut. De andra världarna har
// andra fåglar som rör sig på samma sätt (varldar/<id>/faglar.js): node test/liv.js provar alla, node test/liv.js norden bara Norden (snabbare)
const assert = require('assert'), fs = require('fs'), path = require('path'), rot = path.join(__dirname, '..', 'prototyp'), sharpt = f => fs.readFileSync(path.join(rot, f));
let fro = 1; Math.random = () => { fro = Math.imul(fro ^ fro >>> 15, 0x2c1b3c6d) + 0x12345 | 0; return ((fro ^ fro >>> 13) >>> 0) / 4294967296; };
global.window = global; let ritat = 0; const natt = { morker: 0, sol: [-.4, .8, -.4] }; window.DYGN = natt; window.VADER = { regn: 0 }; let lugn = false; global.matchMedia = () => ({ matches: lugn });
const tom = () => new Proxy({}, { get: (o, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k in o ? o[k] : (...a) => { for (const x of a) assert(typeof x !== 'number' || Number.isFinite(x), `${String(k)}(${a})`); if (k === 'drawImage') ritat++; }, set: (o, k, v) => { assert(typeof v !== 'number' || Number.isFinite(v), `${String(k)} = ${v}`); o[k] = v; return true; } });
global.document = { createElement: () => ({ getContext: tom }) }; global.Image = class { set src(x) { this.naturalWidth = 1536; this.naturalHeight = 1213; assert(fs.existsSync(path.join(rot, x))); this.onload(); } };
require('../prototyp/fagelark.js'); const NORDEN = window.FAGELARK; let ARK = NORDEN, bilden = 'img/faglar.webp'; const start = () => { delete require.cache[require.resolve('../prototyp/liv.js')]; require('../prototyp/liv.js'); window.LIV.alltid = true; return window.LIV; };
// varje bild ligger på arket, och ingen ligger ovanpå en annan
const arket = () => { const d = sharpt(bilden); const [B, H] = d.toString('latin1', 12, 16) === 'VP8X' ? [1 + d.readUIntLE(24, 3), 1 + d.readUIntLE(27, 3)] : [0, 0], R = []; for (const [n, A] of Object.entries(ARK)) if (n !== 'matt') for (const [w, h, , , a, b, c, e] of A.b) R.push([a, b, w, h, n], [c, e, w, h, n]);
  for (const [x, y, w, h, n] of R) assert(x >= 0 && y >= 0 && x + w <= B && y + h <= H, n); for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, b, w, h] = R[i], [c, d2, w2, h2] = R[j]; assert(a + w <= c || c + w2 <= a || b + h <= d2 || d2 + h2 <= b, `${R[i]} och ${R[j]} krockar`); } }; arket();
// en påhittad värld: runda sjöar med en ö i mitten av varje, och land emellan
const strand = (x, y) => { const X = ((x % 7000) + 7000) % 7000 - 3500, Y = ((y % 7000) + 7000) % 7000 - 3500, r = Math.hypot(X, Y); return Math.min(3000 - r, r - 500); };
const ctx = tom(), b = { bat: { x: 24500, y: 26000, h: 0, v: 0 }, kam: {}, W: 390, H: 844, CY: 380, skala: .117, zoom: 1, strand };
function kor(L, sek, bat, koll = () => {}, FPS = 60) {
  let t = 100, sedd = { lyft: 0, uppe: 0, landat: 0, akt: new Set(), folj: 0, plog: 0, max: 0 }, fore = new Map();
  for (let i = 0; i < sek * FPS; i++) {
    t += 1 / FPS; bat(b.bat, i / FPS, 1 / FPS); b.kam.x = b.bat.x; b.kam.y = b.bat.y; L.under(ctx, t, b); L.over(ctx, t, b); const S = L.lage, nu = new Map(), alla = [...S.grupper.flatMap(g => (g.F || []).map(f => [f, g])), ...S.masar.map(f => [f]), ...(S.plogen ? S.plogen.F.map(f => [f]) : [])]; assert(S.ringar <= 60 && S.stank <= 140 && S.masar.length < 30);
    for (const [f, g] of alla) {
      const o = fore.get(f), D = 1 / FPS; nu.set(f, { x: f.x, y: f.y, h: f.h, z: f.z, lage: f.lage }); assert([f.x, f.y, f.h, f.v, f.z, f.a].every(Number.isFinite)); if (f.bild) assert(ARK[f.bild[0]].b[f.bild[1]], `bild ${f.bild}`); if (f.akt) sedd.akt.add(f.akt.typ); if (f.typ === 'folj') sedd.folj++; if (f.lage === 'uppe') sedd.uppe++;
      if (o) { const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy), v = Math.abs(((f.h - o.h + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); assert(d < (f.v + 330) * D + 1, `hopp ${d} ${f.v} ${f.lage}`); assert(v < 4 * D + .001, `tvär sväng ${v / D}`); sedd.max = Math.max(sedd.max, d / D); assert(Math.abs(f.z - o.z) < 2.4 * D, `höjden hoppar ${o.z} ${f.z} ${o.lage} ${f.lage} ${f.typ}`); if (o.lage === 'vanta' && f.lage === 'springer') sedd.lyft++; if (o.lage === 'ner' && f.lage === 'klar') sedd.landat++; }
      if (g && !g.flyger) assert(strand(f.x, f.y) > 25, `på land ${strand(f.x, f.y)}`); koll(f, g, i / FPS);
    }
    fore = nu;
  }
  return sedd;
}
// ligger still: de gör allt de kan, och en familj har alltid ungar
let L = start(); { let fam = null; for (const f of [false, true]) assert((fam = L.familj(b, b.bat.x, b.bat.y, f)) && fam.flock === f); const g = L.familj(b, b.bat.x, b.bat.y, false); let s = kor(L, 240, B => { B.x = g.x0 + 1500; B.y = g.y0; B.v = 0; }); for (const a of ['titta', 'dopp', 'putsa', 'flaxa', 'utitta', 'udopp']) assert(s.akt.has(a), a); assert.strictEqual(s.lyft, 0); assert(g.F.filter(f => f.unge).length >= 3); }
// båten kör rakt på en flock: alla lyfter, och alla landar igen
{ L = start(); const g = L.familj(b, b.bat.x, b.bat.y, true); let s = kor(L, 45, (B, t, d) => { if (t < 2) { B.x = g.x0 + 900; B.y = g.y0; B.v = 0; } else if (t < 4) { B.v = 260; B.x -= 260 * d; B.h = Math.PI; } else B.v = 0; }); assert(s.lyft >= 4, `lyft ${s.lyft}`); assert(s.uppe > 100); assert(s.landat === s.lyft || !g.F, `landat ${s.landat} av ${s.lyft}`); }
// åker runt fort i tio minuter: inget fastnar eller blir fler och fler, och måsarna följer efter
{ L = start(); b.bat.x = 24500; b.bat.y = 26000; const s = kor(L, 600, (B, t, d) => { B.v = t % 60 < 50 ? 700 : 0; B.h = Math.sin(t * .05) * 3; B.x += Math.cos(B.h) * B.v * d; B.y += Math.sin(B.h) * B.v * d; }, undefined, 30); assert(s.folj > 100); assert(L.lage.grupper.length < 12); }
// de är sällsynta: bara några av platserna har fåglar, det byts med tiden, och oftast syns ingen alls när man åker runt
{ L = start(); L.alltid = false; const nu = Date.now, T0 = 1.8e12; let T = 0; Date.now = () => T0 + T * 1000; const syns = f => Math.abs(f.x - b.kam.x) < b.W / 2 / b.skala && Math.abs(f.y - b.kam.y) < b.H / 2 / b.skala; let bilder = 0, med = 0, svan = new Set();
  for (let v = 0; v < 36; v++) { T = v * 3600; const X = 24500 + 7000 * (v % 6), Y = 26000 + 7000 * (v >> 2); let nagon = false, i = 0; kor(L, 40, (B, t, d) => { if (i++) { bilder++; med += nagon; } nagon = false; B.v = 300; B.h = t * .3; B.x = X + Math.sin(t * .3) * 1000; B.y = Y - Math.cos(t * .3) * 1000; }, (f, g) => { if (syns(f)) nagon = true; if (g) svan.add(g); }, 15); }
  Date.now = nu; assert(svan.size > 1, 'svanarna finns ändå'); assert(med / bilder < .2, `fåglar i bild ${(med / bilder * 100).toFixed(0)} % av tiden`); console.log(`Fåglar i bild ${(med / bilder * 100).toFixed(0)} % av tiden i provet`); }
// natten: svanarna sover och ingen lyfter. Långsam telefon, 12 bilder i sekunden
{ L = start(); natt.morker = 1; const g = L.familj(b, 24500, 26000, true); const s = kor(L, 60, (B, t, d) => { B.x = g.x0 + 1500 - (t > 40 ? 900 : 0); B.y = g.y0; B.v = t > 40 && t < 44 ? 260 : 0; }, undefined, 12); assert(s.akt.has('sova')); assert.strictEqual(s.lyft + s.folj, 0); assert.strictEqual(L.lage.masar.length, 0); natt.morker = 0; }
// den som vill ha lugna rörelser i telefonen slipper allt som flyger
{ lugn = true; L = start(); const g = L.familj(b, 24500, 26000, true); const s = kor(L, 60, (B, t) => { B.x = g.x0 + 500; B.y = g.y0; B.v = 300; }, undefined, 30); assert.strictEqual(s.lyft + s.folj + L.lage.masar.length, 0); assert(!L.lage.plogen); assert(!s.akt.has('flaxa')); }
assert(ritat > 1e4); lugn = false;
// de andra världarna: egna ark. Finns inga som simmar syns inga familjer, och finns ingen som ligger på vattnet ligger ingen där
for (const id of process.argv[2] === 'norden' ? [] : ['nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden'].filter(id => fs.existsSync(`${__dirname}/../prototyp/varldar/${id}`))) {
  const D = {}; global.VARLD = window.VARLD = { data: D, lagg: (_, x) => Object.assign(D, x), bild: f => `img/varldar/${id}/${f}` }; require(`../prototyp/varldar/${id}/faglar.js`); ARK = D.fagelark; bilden = VARLD.bild('faglar.webp'); arket(); assert(fs.statSync(path.join(rot, bilden)).size < 3e5, id);
  for (const n in ARK) if (n !== 'matt' && NORDEN[n]) assert.strictEqual(ARK[n].b.length, NORDEN[n].b.length, `${id} ${n}`); assert(ARK.mflyga && ARK.mglida && ARK.matt.mas);
  L = start(); b.bat.x = 24500; b.bat.y = 26000; const g = L.familj(b, b.bat.x, b.bat.y); assert.strictEqual(!!g, !!ARK.simma, id); assert.strictEqual(!!L.vilor(b, b.bat.x, b.bat.y), !!ARK.msitta, id); if (g) kor(L, 60, B => { B.x = g.x0 + 1500; B.y = g.y0; B.v = 0; });
  b.bat.x = 24500; b.bat.y = 26000; const s = kor(L, 200, (B, t, d) => { B.v = t % 60 < 50 ? 700 : 0; B.h = Math.sin(t * .05) * 3; B.x += Math.cos(B.h) * B.v * d; B.y += Math.sin(B.h) * B.v * d; if (t === 20 || t === 90) L.nu(); }, undefined, 30); assert(s.folj + s.plog > 0, `${id} ${s.folj}`);
}
console.log('Fåglarna fungerar.');
