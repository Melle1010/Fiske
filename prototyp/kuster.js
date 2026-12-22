// ================= KUSTOMRÅDEN: ställen längs stränderna där en viss sorts fisk är vanligare =================
// Då och då växer det fram ett område längs en strand. Formen följer stranden och rör sig hela tiden, och utseendet visar vad man kan
// få där: is = frusna fiskar, tång = vilda, mjölkvitt vatten = albino, en djup håla med jätteskuggor = stora fiskar, och så vidare.
// Inget står i text. Kasta-knappen får områdets färger när båten ligger där (kuster.css).
//
// Så fungerar det:
// - Fångsten lottas precis som vanligt. Med chansen andel får fisken sedan områdets egenskap, men bara om den är finare än den som
//   lottades (lyft i app.js). Ett kustområde kan alltså aldrig göra en fisk sämre.
// - Var, när och vilken sort räknas ut ur klockan, som bossarna (boss.js). Alla spelare ser samma, och servern behövs inte.
//   Servern räknar likadant (server/src/kuster.js), för att kunna visa dem i dashboarden.
// - Melvin kan lägga ut egna från dashboarden. De kommer från servern (online.js), har id som börjar på m och går före de andra.
// - Ett område räcker till FANGSTER fångster för varje spelare och drar ihop sig runt båten för varje fångst. Sedan är det borta.
// - Guld- och diamantplatserna (platser.js) ligger också längs stränderna och ritas härifrån, men de har egna sträckor och egna regler. Där
//   en sådan ligger kommer inget kustområde. Hamnar man ändå i båda samtidigt gäller båda.
// Sträckorna står i kustdata.js (skapad av server/verktyg/kuster.mjs). Vattnets utseende ritas av kustfarg.js, det som rör sig ovanpå ritas här.
(() => {
// grupp + ger = vad fisken kan få (id i app.js). andel = chansen per fisk. vikt = hur ofta sorten kommer, hem = områden där den är tre gånger så vanlig.
// Ju mer egenskapen är värd, desto lägre andel och desto ovanligare sort. Guldig och diamant har redan egna platser, och de nästan omöjliga
// varianterna (Galaktisk, Norrsken, Gudomlig) ska vara nästan omöjliga. farg = vattnet i 3D-vyn (pov3d.js). lyser = syns lika bra på natten (dygn.js).
const SORTER = {
  jatte:     { namn: 'Jättehålan',     grupp: 'storlek', ger: ['stor', 'gigantisk', 'kolossal', 'astronomisk'], andel: .6, vikt: 10, hem: ['storsjon', 'havet'], farg: [.01, .1, .24] },
  vild:      { namn: 'Tångskogen',     grupp: 'orig', ger: ['vild'],      andel: .6,  vikt: 10, hem: ['hemsjon', 'skogstjarnen', 'myrtjarnen'], farg: [.1, .38, .12] },
  mork:      { namn: 'Bläckviken',     grupp: 'look', ger: ['mork'],      andel: .6,  vikt: 8, hem: ['myrtjarnen'], farg: [.05, .03, .1] },
  albino:    { namn: 'Vita viken',     grupp: 'look', ger: ['albino'],    andel: .55, vikt: 8, hem: ['hemsjon'], farg: [.98, .86, .9] },
  silvrig:   { namn: 'Silverstimmet',  grupp: 'look', ger: ['silvrig'],   andel: .5,  vikt: 8, hem: ['skargarden'], farg: [.72, .8, .87] },
  flackig:   { namn: 'Prickviken',     grupp: 'look', ger: ['flackig'],   andel: .5,  vikt: 8, hem: ['skogstjarnen'], farg: [.85, .55, .2] },
  glittrig:  { namn: 'Glitterviken',   grupp: 'look', ger: ['glittrig'],  andel: .4,  vikt: 7, hem: ['langsjon'], farg: [.66, .32, .78], lyser: true },
  djuphavs:  { namn: 'Djupet',         grupp: 'orig', ger: ['djuphavs'],  andel: .4,  vikt: 7, hem: ['havet'], farg: [0, .03, .1], lyser: true },
  kristall:  { namn: 'Kristallkusten', grupp: 'look', ger: ['kristall'],  andel: .35, vikt: 6, hem: ['fjallsjon'], farg: [.62, .8, .97] },
  frusen:    { namn: 'Isviken',        grupp: 'orig', ger: ['frusen'],    andel: .35, vikt: 6, hem: ['fjallsjon', 'langsjon'], farg: [.84, .94, 1] },
  glodande:  { namn: 'Mareldsviken',   grupp: 'look', ger: ['glodande'],  andel: .25, vikt: 5, hem: ['skargarden'], farg: [.05, .72, .58], lyser: true },
  spoklik:   { namn: 'Spökdimman',     grupp: 'orig', ger: ['spoklik'],   andel: .25, vikt: 5, hem: ['myrtjarnen', 'skogstjarnen'], farg: [.52, .46, .74], lyser: true },
  regnbage:  { namn: 'Regnbågsviken',  grupp: 'look', ger: ['regnbage'],  andel: .18, vikt: 4, hem: ['storsjon'], farg: [.35, .62, 1], lyser: true },
  uraldrig:  { namn: 'Runviken',       grupp: 'orig', ger: ['uraldrig'],  andel: .15, vikt: 4, hem: ['langsjon'], farg: [.6, .46, .24], lyser: true },
  manfisk:   { namn: 'Månviken',       grupp: 'orig', ger: ['manfisk'],   andel: .13, vikt: 3, hem: ['fjallsjon'], farg: [.03, .08, .25], lyser: true },
  stormfodd: { namn: 'Stormviken',     grupp: 'orig', ger: ['stormfodd'], andel: .13, vikt: 3, hem: ['havet', 'skargarden'], farg: [.2, .27, .36], lyser: true },
  mytisk:    { namn: 'Trollvirveln',   grupp: 'orig', ger: ['mytisk'],    andel: .07, vikt: 2, hem: [], farg: [.46, .16, .8], lyser: true },
  kunglig:   { namn: 'Kungsviken',     grupp: 'orig', ger: ['kunglig'],   andel: .05, vikt: 1, hem: [], farg: [.66, .05, .1], lyser: true },
};
for (const id in SORTER) SORTER[id].ljus = SORTER[id].lyser ? .75 : .25;      // hur mycket av nattens mörker som inte tar
// guld- och diamantplatserna (platser.js) lyser starkast av allt på kartan
const SKATTER = { guld: { lyser: true, ljus: .92, farg: [.98, .6, .06] }, diamant: { lyser: true, ljus: .92, farg: [.42, .84, 1] } }, UT = { ...SORTER, ...SKATTER };
const BRED = 520;              // så långt ut från stranden når ett område (båten kommer som närmast 150)
const STEG = 100, EXTRA = 6;   // avståndet mellan punkterna i kustdata.js, och så många i varje ände som bara visar hur stranden fortsätter
const FANGSTER = [3, 6];       // så många fångster räcker ett område till
const PASS = 1060;             // ungefär var artonde minut kommer ett nytt på varje ställe i SAMTIDIGT, vid en slumpad tid
const LIV = [360, 540];        // så länge ligger det kvar (s)
const SAMTIDIGT = { hemsjon: 1, skogstjarnen: 1, storsjon: 2, myrtjarnen: 1, langsjon: 2, fjallsjon: 1, skargarden: 1, havet: 2 };   // hur många som kan finnas samtidigt i området
const FULL = .5;               // med en fångst kvar är området så här stor del av hela sträckan

const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// slumptal 0–1 som alltid blir samma för samma tal
function slump(...tal) {
  let h = 0x9e3779b9; for (const n of tal) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; }
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296;
}

// ---------------- var, när och vilken sort ----------------
const OMR = Object.keys(SAMTIDIGT), PLATSER = OMR.flatMap((o, i) => Array.from({ length: SAMTIDIGT[o] }, (_, n) => ({ o, nr: i * 10 + n + 1 })));
function valjSort(o, r) {
  const v = Object.entries(SORTER).map(([id, x]) => [id, x.vikt * (x.hem.includes(o) ? 3 : 1)]); r *= v.reduce((s, x) => s + x[1], 0);
  for (const [id, n] of v) if ((r -= n) <= 0) return id; return v[0][0];
}
// området i omgång omg på en av platserna: { id, sort, o, str, antal, fran, till } (tider i ms)
function omgang(p, omg) {
  const s = k => slump(p.nr, omg, k), liv = LIV[0] + s(1) * (LIV[1] - LIV[0]), fran = (omg + slump(p.nr, 0, 9) + s(2) * (1 - liv / PASS)) * PASS, D = window.KUSTDATA[p.o], n = SAMTIDIGT[p.o], i = p.nr % 10 - 1;
  const egna = D.map((_, k) => k).filter(k => k % n === i);      // platserna delar på sträckorna, så att två områden aldrig hamnar på samma
  return { id: p.nr + '-' + omg, sort: valjSort(p.o, s(3)), o: p.o, str: egna[Math.floor(s(4) * egna.length)], antal: FANGSTER[0] + Math.floor(s(5) * (FANGSTER[1] - FANGSTER[0] + 1)), fran: fran * 1000, till: (fran + liv) * 1000 };
}
function finnsNu(t) {            // alla områden på hela kartan vid tiden t (ms)
  const ut = []; for (const p of PLATSER) { const o = Math.floor(t / 1000 / PASS - slump(p.nr, 0, 9)), x = omgang(p, o); if (x.fran <= t && x.till > t) ut.push(x); } return ut;
}

// ---------------- sträckorna ----------------
const strackor = {};
function stracka(o, i, guld) {      // guld = en av guld- och diamantplatsernas sträckor
  const id = (guld ? 'guld-' : '') + o + i; if (strackor[id]) return strackor[id];
  const p = window[guld ? 'GULDDATA' : 'KUSTDATA'][o][i].split(' ').map(q => q.split(',').map(n => n * 10)), n = p.length, s = [0]; for (let k = 1; k < n; k++) s[k] = s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
  const nor = p.map((_, k) => { const a = p[Math.max(0, k - 2)], b = p[Math.min(n - 1, k + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), M = BRED + 200;
  return (strackor[id] = { id, p, s, nor, L: s[n - 1], mitt: (s[EXTRA] + s[n - 1 - EXTRA]) / 2, halv: (s[n - 1 - EXTRA] - s[EXTRA]) / 2, x0: Math.min(...xs) - M, x1: Math.max(...xs) + M, y0: Math.min(...ys) - M, y1: Math.max(...ys) + M });
}
// skulle två områden på de här sträckorna hamna på varandra?
const krock = {};
function krockar(A, B) {
  const id = A.id + ' ' + B.id; if (id in krock) return krock[id];
  const n = S => S.p.slice(EXTRA, -EXTRA), b = n(B); return (krock[id] = A.x0 < B.x1 && B.x0 < A.x1 && A.y0 < B.y1 && B.y0 < A.y1 && n(A).some(p => b.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 850)));
}
// närmaste punkten på linjen: [hur långt längs stranden, avståndet]
function narmast(S, x, y) {
  let bast = 1e18, bs = 0;
  for (let i = 1; i < S.p.length; i++) {
    const a = S.p[i - 1], b = S.p[i], dx = b[0] - a[0], dy = b[1] - a[1], u = klamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = (x - a[0] - dx * u) ** 2 + (y - a[1] - dy * u) ** 2;
    if (d < bast) { bast = d; bs = S.s[i - 1] + (S.s[i] - S.s[i - 1]) * u; }
  }
  return [bs, Math.sqrt(bast)];
}
// en punkt i världen: s = längs stranden, d = ut från stranden. Ger [x, y, åt vilket håll stranden går]
function punkt(S, s, d) {
  s = klamp(s, 0, S.L - .01); let i = Math.min(S.p.length - 2, Math.floor(s / STEG)); while (i > 0 && S.s[i] > s) i--; while (i < S.p.length - 2 && S.s[i + 1] < s) i++;
  const f = (s - S.s[i]) / (S.s[i + 1] - S.s[i] || 1), a = S.p[i], b = S.p[i + 1], n = S.nor[i], m = S.nor[i + 1], nx = n[0] + (m[0] - n[0]) * f, ny = n[1] + (m[1] - n[1]) * f, l = Math.hypot(nx, ny) || 1;
  return [a[0] + (b[0] - a[0]) * f + nx / l * d, a[1] + (b[1] - a[1]) * f + ny / l * d, Math.atan2(nx, -ny)];
}
// Kanten buktar in och ut längs stranden, långsamt. Samma tal som i kustfarg.js
const bukt = (q, s, t) => .24 * (Math.sin(s * .0034 + q.fro + t * .13) * .6 + Math.sin(s * .0071 - q.fro * 1.7 - t * .19) * .4), klocka = () => performance.now() / 1000 % 1000;
// så långt innanför kanten är en punkt (minus = utanför). Där kanten buktar inåt räknas man ändå som inne, så att området aldrig glider ifrån båten
function innanfor(q, x, y) {
  const S = q.S; if (x < S.x0 || x > S.x1 || y < S.y0 || y > S.y1) return -1e4;
  const [s, d] = narmast(S, x, y), h = halva(q), u = klamp((s - q.c) / (h + 1), -1, 1);
  return BRED * (1 - .3 * u * u + Math.max(0, bukt(q, s, klocka()))) - Math.hypot(d, Math.max(0, Math.abs(s - q.c) - h));
}
const halva = q => q.S.halv * q.del;

// ---------------- områdena som finns just nu ----------------
const nu = [];                   // { id, sort, S, kvar, max, till, t, syn (0–1), del (hur stor del av sträckan), c (mitten), borta }
const NYCKEL = 'fiske-kuster';   // det spelaren har fiskat upp ligger för sig, inte i det sparade spelet
let tagna = {}; try { const m = JSON.parse(localStorage.getItem(NYCKEL)); if (m && typeof m === 'object' && !Array.isArray(m)) for (const id in m) if (Array.isArray(m[id])) tagna[id] = m[id]; } catch (e) {}
const last = o => o !== 'hemsjon' && !!window.UPPLASNING && !window.UPPLASNING.upplast(o);
const storlek = q => FULL + (1 - FULL) * (q.kvar - 1) / (q.max - 1 || 1);
let koll = 0, lagda = [];        // lagda = Melvins egna, utlagda från dashboarden
const egen = x => String(x.id)[0] === 'm', samma = (a, b) => a.o === b.o && a.str === b.str;
function egna(lista) {           // [id, sort, sjö, sträcka, fångster, sekunder kvar]. Servern skickar alltid hela listan
  const t = Date.now(); lagda = lista.filter(x => Array.isArray(x) && SORTER[x[1]] && window.KUSTDATA[x[2]] && window.KUSTDATA[x[2]][x[3]] && x[4] > 0 && x[5] > 0).map(([id, sort, o, str, antal, s]) => ({ id, sort, o, str, antal, fran: t, till: t + s * 1000 }));
  for (const q of nu) if (egen(q)) { const l = lagda.find(x => x.id === q.id); q.till = l ? l.till : 0; } koll = 0;
}
const mitten = (q, mot, del) => { const ryms = q.S.halv * (1 - del); return klamp(mot, q.S.mitt - ryms, q.S.mitt + ryms); };      // så nära mot som området får plats på sträckan
function laggTill(x) {
  const t = tagna[x.id]; if (t && !(t[0] > 0) || last(x.o) || !SORTER[x.sort] || nu.some(q => q.id === x.id || samma(q, x))) return null;
  const S = stracka(x.o, x.str), q = { ...x, S, max: x.antal, kvar: t ? Math.min(t[0], x.antal) : x.antal, c: S.mitt, fro: slump(...String(x.id).split('-'), 8) * 6.28, t: 0, syn: 0, borta: false }; q.del = storlek(q);
  if (t && Number.isFinite(t[2])) q.c = mitten(q, q.mot = t[2], q.del); nu.push(q); return q;      // drog ihop sig hit innan spelet startades om
}
function uppdatera(dt, B) {      // anropas av bat.js varje bild
  if (!B || !B.redo || !window.KUSTDATA) return;
  const t = Date.now();
  if (Math.abs(t - koll) > 1000) { koll = t; if (!Kuster.fast) {
    const mina = lagda.filter(x => x.till > t), guld = window.Platser ? window.Platser.synliga().filter(g => !g.borta) : [], paGuld = x => { const S = x.S || stracka(x.o, x.str); return guld.some(g => krockar(S, g.S)); };      // guld och diamant går före
    const upptagen = x => mina.some(y => samma(x, y)) || paGuld(x); for (const q of nu) if (egen(q) ? paGuld(q) : upptagen(q)) q.till = 0;
    for (const x of [...mina.filter(x => !paGuld(x)), ...finnsNu(t).filter(x => !upptagen(x))]) laggTill(x);
  } }
  for (let i = nu.length - 1; i >= 0; i--) {
    const q = nu[i], inne = innanfor(q, B.bat.x, B.bat.y) > 0, fiskar = B.fiske && B.fiske.plats && B.fiske.plats.kust && B.fiske.plats.kust.id === q.id && B.fiske.fas !== 'ror' && B.fiske.fas !== 'sitter';
    if (!q.borta && (q.kvar <= 0 || t > q.till && !inne) && !fiskar) q.borta = true;      // aldrig medan båten ligger där
    q.t += dt; q.syn = klamp(q.syn + dt / (q.borta ? -1.6 : 2.4), 0, 1); if (q.borta && !q.syn) { nu.splice(i, 1); continue; }
    // området drar ihop sig när det tar slut, mot båten så att den alltid ligger kvar i det
    const del = storlek({ ...q, kvar: Math.max(1, q.kvar) }), mal = mitten(q, q.mot ?? q.c, del), f = 1 - Math.exp(-dt * 1.6);
    q.del += (del - q.del) * f; q.c += (mal - q.c) * f;
  }
}
// området där båten ligger: { kust: { id, grupp, ger, andel }, niva } att lägga ihop med platsen i platser.js, annars null
function vid(x, y) {
  let bast = null, bk = 0; for (const q of nu) if (!q.borta && q.kvar > 0) { const k = innanfor(q, x, y); if (k > bk) { bk = k; bast = q; } }
  if (!bast) return null; const S = SORTER[bast.sort]; return { niva: bast.sort, namn: S.namn, kust: { id: bast.id, sort: bast.sort, grupp: S.grupp, ger: S.ger, andel: S.andel } };
}
function fangat(plats) {         // en fångst i området (bat.js)
  const q = plats && plats.kust && nu.find(q => q.id === plats.kust.id); if (!q || q.borta) return;
  if (!--q.kvar && window.Dagbok) window.Dagbok.skriv('platsslut', q.sort);
  q.mot = narmast(q.S, window.__bat.bat.x, window.__bat.bat.y)[0];
  const t = Date.now(); for (const id in tagna) if (!(tagna[id][1] > t - 60e3)) delete tagna[id];
  tagna[q.id] = [q.kvar, q.till, Math.round(q.mot)]; try { localStorage.setItem(NYCKEL, JSON.stringify(tagna)); } catch (e) {}
}

// ---------------- vattnet (kustfarg.js) ----------------
// Rutnätet som shadern ritar i: x, y, längs stranden, från stranden. Bara rutor som området kan nå. Räknas ut en gång per sträcka
const NAT = 50;
function nat(gl, S) {
  if (S.nat && S.nat.gl === gl) return S.nat;
  const nx = Math.ceil((S.x1 - S.x0) / NAT), ny = Math.ceil((S.y1 - S.y0) / NAT), H = [], ut = [], B = window.__bat;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = S.x0 + i * NAT, y = S.y0 + j * NAT; H.push([x, y, ...narmast(S, x, y), B.strand(x, y)]); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, h = [H[a], H[a + 1], H[a + nx + 1], H[a + nx + 2]];
    if (!h.some(q => q[3] < BRED + 190) || !h.some(q => q[4] > -230)) continue;
    for (const k of [0, 1, 2, 1, 3, 2]) ut.push(...h[k].slice(0, 4));
  }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ut), gl.STATIC_DRAW);
  return (S.nat = { gl, buf, n: ut.length / 4 });
}
const synligt = (q, B, m = 0) => { const w = B.W / 2 / B.skala + m, h = B.H / B.skala / 2 + 200 / B.skala + m; return q.syn > 0 && q.S.x1 > B.kam.x - w && q.S.x0 < B.kam.x + w && q.S.y1 > B.kam.y - h && q.S.y0 < B.kam.y + h; };
const mjuk = q => sstep(0, 1, q.syn), allaSyns = () => window.Platser ? [...nu, ...window.Platser.synliga()] : nu;      // guld och diamant sist, så att de hamnar överst
const blixten = t => { const n = Math.floor(t / 3.1), u = t - n * 3.1 - slump(n, 7) * 1.6; return u > 0 && u < .5 ? { kraft: Math.max(0, 1 - u * 2.4) * (.55 + .45 * Math.sin(u * 60)), n } : null; };      // en blixt ungefär var tredje sekund
// ritas direkt efter vattnet i bat.js. Säger om något ritades, så att bat.js kan ställa tillbaka det som ändrades
function ritaVatten(gl, v) {
  const B = window.__bat; let ritat = false; if (!window.KustFarg) return false;
  for (const q of allaSyns()) {
    if (!synligt(q, B)) continue;
    if (!ritat) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); ritat = true; }
    const vaxt = mjuk(q), bl = q.sort === 'stormfodd' && blixten(v.t);
    window.KustFarg.rita(gl, v, { sort: q.sort, ljus: UT[q.sort].ljus, nat: nat(gl, q.S), fro: q.fro, mitt: punkt(q.S, q.c - halva(q) * .52, BRED * .5).slice(0, 2), bred: (q.bred || BRED) * (.35 + .65 * vaxt), halva: halva(q) * (.3 + .7 * vaxt), c: q.c, syn: vaxt, blixt: q.mangd ?? (bl ? bl.kraft : 0) });
  }
  if (ritat) gl.disable(gl.BLEND);
  return ritat;
}
// telefonen kastade ut grafikminnet: allt byggs igen
function glom() { for (const id in strackor) strackor[id].nat = null; if (window.KustFarg) window.KustFarg.glom(); }

// ---------------- det som rör sig i vattnet ----------------
// en fisksiluett uppifrån som slår med stjärten. L = längden, färg = kroppen
function fisk(ctx, x, y, h, L, t, farg, oga) {
  const v = Math.sin(t * 5.2) * .16, w = Math.sin(t * 5.2 - .9) * .30;
  ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = farg; ctx.beginPath();
  ctx.moveTo(.5 * L, 0); ctx.bezierCurveTo(.42 * L, -.13 * L, .10 * L, -.17 * L, -.16 * L, -.075 * L + v * .12 * L); ctx.lineTo(-.30 * L, -.025 * L + v * .3 * L);
  ctx.lineTo(-.5 * L, -.14 * L + w * L * .5); ctx.lineTo(-.43 * L, w * L * .42); ctx.lineTo(-.5 * L, .14 * L + w * L * .5); ctx.lineTo(-.30 * L, .025 * L + v * .3 * L); ctx.lineTo(-.16 * L, .075 * L + v * .12 * L);
  ctx.bezierCurveTo(.10 * L, .17 * L, .42 * L, .13 * L, .5 * L, 0); ctx.closePath();
  ctx.moveTo(.16 * L, -.11 * L); ctx.lineTo(-.02 * L, -.25 * L); ctx.lineTo(.0, -.10 * L); ctx.closePath(); ctx.moveTo(.16 * L, .11 * L); ctx.lineTo(-.02 * L, .25 * L); ctx.lineTo(.0, .10 * L); ctx.closePath(); ctx.fill();
  if (oga) { ctx.fillStyle = oga; ctx.beginPath(); const r = Math.min(7, .036 * L); ctx.arc(.34 * L, -.07 * L, r, 0, 6.3); ctx.arc(.34 * L, .07 * L, r, 0, 6.3); ctx.fill(); }
  ctx.restore();
}
// något som simmar fram och tillbaka längs stranden inne i området. Ger [x, y, riktning]
function simmar(q, i, t, fart, d0, d1) {
  const h = halva(q) * .86, r = k => slump(i, k, 77), w = fart / Math.max(h, 200), f = a => { const u = Math.sin(a), s = q.c + u * h; return [s, (d0 + (d1 - d0) * (.5 + .45 * Math.sin(a * 1.7 + r(1) * 6.3))) * (1 - .3 * u * u + bukt(q, s, t))]; }, a = t * w * (.8 + .4 * r(2)) + r(3) * 6.3;
  const [x, y] = punkt(q.S, ...f(a)), [x2, y2] = punkt(q.S, ...f(a + .03)); return [x, y, Math.atan2(y2 - y, x2 - x)];
}
// något som dyker upp på ett slumpat ställe, lever en stund och försvinner. Ger null eller { x, y, u (0–1), n }
function stund(q, i, t, tid, d0, d1) {
  const a = t / tid + slump(i, 5), n = Math.floor(a) * 31 + i, u = a - Math.floor(a), h = halva(q) * .88, s = q.c + (slump(n, 1) * 2 - 1) * h, [x, y] = punkt(q.S, s, (d0 + (d1 - d0) * slump(n, 2)) * (1 - .3 * ((s - q.c) / h) ** 2 + bukt(q, s, t))); return { x, y, u, n };
}
const sken = (ctx, x, y, r, farg, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${farg},${a})`); g.addColorStop(.35, `rgba(${farg},${a * .42})`); g.addColorStop(1, `rgba(${farg},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); };
const stjarna = (ctx, x, y, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, l = i % 2 ? r * .26 : r; ctx.lineTo(x + Math.sin(v) * l, y - Math.cos(v) * l); } ctx.closePath(); ctx.fill(); };
const RUNOR = [[0, -1, 0, 1, 0, -1, .7, -.4, 0, .1, .7, -.4], [-.5, -1, -.5, 1, -.5, -1, .5, -.3, .5, -.3, .5, 1], [0, -1, 0, 1, 0, -.6, .6, 0, .6, 0, 0, .6], [-.5, -1, -.5, 1, .5, -1, .5, 1, -.5, -.3, .5, .3], [0, -1, 0, 1, 0, -1, .6, -.5, 0, -.3, .6, .2], [0, -1, 0, 1, -.6, -.4, 0, -1, .6, -.4, 0, -1]];
const RITA = {
  jatte(ctx, q, t) {                                   // tre jättar som glider fram långt ner
    for (let i = 0; i < 3; i++) { const [x, y, h] = simmar(q, i + 3, t, 95, 190, 390), L = 430 - i * 70; ctx.globalAlpha *= .5; fisk(ctx, x + 14, y + 20, h, L * 1.06, t * .42 + i, 'rgba(0,4,20,.7)'); ctx.globalAlpha *= 2; fisk(ctx, x, y, h, L, t * .42 + i, ['#2f6f9f', '#39789f', '#2a6592'][i], '#dff3ff'); }
  },
  vild(ctx, q, t) {                                    // snabba fiskar mellan bladen, och plask när de hoppar
    for (let i = 0; i < 5; i++) { const [x, y, h] = simmar(q, i + 11, t, 230, 170, 430); fisk(ctx, x, y, h, 120 - i * 7, t * 2.3 + i, i % 2 ? '#d8c25a' : '#1f3d1c'); }
    ctx.strokeStyle = '#fff'; for (let i = 0; i < 3; i++) { const p = stund(q, i + 20, t, 1.9, 220, 450); ctx.lineWidth = 9 * (1 - p.u); const a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - p.u) * .9; ctx.beginPath(); ctx.arc(p.x, p.y, 14 + p.u * 72, 0, 6.3); ctx.stroke(); ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { const v = k * 1.05 + p.n, r = 18 + p.u * 82; ctx.beginPath(); ctx.arc(p.x + Math.cos(v) * r, p.y + Math.sin(v) * r - Math.sin(p.u * 3.14) * 24, 9 * (1 - p.u), 0, 6.3); ctx.fill(); } ctx.globalAlpha = a; }
  },
  mork(ctx, q, t) { for (let i = 0; i < 4; i++) { const [x, y, h] = simmar(q, i + 31, t, 90, 150, 410); fisk(ctx, x, y, h, 175 - i * 14, t * .9 + i * 2, 'rgba(118,104,176,.55)', '#cfd4ff'); } },
  albino(ctx, q, t) {                                  // ett stim vita fiskar med röda ögon
    for (let i = 0; i < 7; i++) { const [x, y, h] = simmar(q, i + 41, t, 105, 160, 420), L = 165 - i * 9; fisk(ctx, x + 9, y + 13, h, L, t + i * 1.3, 'rgba(150,90,120,.38)'); fisk(ctx, x, y, h, L, t + i * 1.3, '#fffafb', '#e0244f'); }
  },
  silvrig(ctx, q, t) {                                 // blänk som löper genom stimmet, och några fiskar som bryter ytan
    for (let i = 0; i < 8; i++) { const [x, y, h] = simmar(q, i + 51, t, 190, 150, 430), L = 118 - i * 4; fisk(ctx, x + 7, y + 10, h, L, t * 2 + i, 'rgba(20,40,60,.45)'); fisk(ctx, x, y, h, L, t * 2 + i, i % 3 ? '#eef4f8' : '#a9bccb', '#22384a'); }
    ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const p = stund(q, i + 60, t, 1.3, 110, 450); stjarna(ctx, p.x, p.y, 56 * Math.sin(p.u * 3.14)); }
  },
  flackig(ctx, q, t) {
    for (let i = 0; i < 4; i++) { const [x, y, h] = simmar(q, i + 71, t, 110, 170, 420), L = 190 - i * 14; fisk(ctx, x + 8, y + 12, h, L, t + i, 'rgba(60,30,8,.4)'); fisk(ctx, x, y, h, L, t + i, '#fff1cf'); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = '#3a1f0c'; for (const [a, b, r] of [[.30, -.05, .045], [.17, .06, .055], [.05, -.07, .05], [-.05, .04, .045], [-.16, -.01, .035]]) { ctx.beginPath(); ctx.arc(a * L, b * L, r * L, 0, 6.3); ctx.fill(); } ctx.restore(); }
  },
  glittrig(ctx, q, t) { for (let i = 0; i < 9; i++) { const p = stund(q, i + 80, t, 1.5 + i % 3 * .5, 80, 470), r = 92 * Math.sin(p.u * 3.14); sken(ctx, p.x, p.y, r * 1.1, '255,170,240', .5); ctx.fillStyle = i % 3 ? '#fff' : '#ffe27a'; stjarna(ctx, p.x, p.y, r); } },
  kristall(ctx, q, t) {                                // spetsar som växer ut från stranden
    const h = halva(q) * .88, n = Math.round(h * 2 / 210);
    for (let i = 0; i <= n; i++) {
      const s = q.c - h + i * 210 + slump(i, 91) * 90 - 45; if (Math.abs(s - q.c) > h) continue;
      for (let k = 0; k < 3; k++) {
        const L = (150 + 150 * slump(i, k, 92)) * (k ? .72 : 1), [x, y, a] = punkt(q.S, s + (k - 1) * 46, 34), v = a - Math.PI / 2 + (k - 1) * .5 + (slump(i, k, 93) - .5) * .3, b = L * .19;
        ctx.save(); ctx.translate(x, y); ctx.rotate(v);
        const form = (y0, y1, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(0, y0 * b); ctx.lineTo(L * .72, y0 * b); ctx.lineTo(L, 0); ctx.lineTo(L * .72, y1 * b); ctx.lineTo(0, y1 * b); ctx.closePath(); ctx.fill(); };
        ctx.save(); ctx.translate(10, 14); form(-1, 1, 'rgba(10,40,90,.35)'); ctx.restore();
        form(-1, -.25, '#f3fdff'); form(-.25, .4, k % 2 ? '#a9dcff' : '#c9b8ff'); form(.4, 1, k % 2 ? '#5fa8e6' : '#8c74e0'); ctx.restore();
        const gl = Math.max(0, Math.sin(t * 1.5 + i * 2.1 + k)) ** 8; if (gl > .1) { const [gx, gy] = [x + Math.cos(v) * L * .8, y + Math.sin(v) * L * .8]; ctx.fillStyle = '#fff'; stjarna(ctx, gx, gy, 64 * gl); }
      }
    }
  },
  glodande(ctx, q, t) {                                // fiskar som lyser upp vattnet där de simmar
    for (let i = 0; i < 5; i++) { const [x, y, h] = simmar(q, i + 101, t, 135, 150, 420); ctx.globalCompositeOperation = 'lighter'; sken(ctx, x, y, 150, '40,255,190', .6 + .2 * Math.sin(t * 3 + i)); ctx.globalCompositeOperation = 'source-over'; fisk(ctx, x, y, h, 130 - i * 8, t * 1.4 + i, '#d9fff0'); }
  },
  regnbage(ctx, q, t) { ctx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const p = stund(q, i + 110, t, 1.7, 80, 450); stjarna(ctx, p.x, p.y, 70 * Math.sin(p.u * 3.14)); } },
  djuphavs(ctx, q, t) {                                // lyktor i mörkret, och bubblor som stiger
    for (let i = 0; i < 4; i++) {
      const [x, y, h] = simmar(q, i + 121, t, 62, 180, 390), L = 205 - i * 16, bl = .75 + .25 * Math.sin(t * 2.3 + i * 2), fx = x + Math.cos(h) * L * .72, fy = y + Math.sin(h) * L * .72;
      ctx.globalCompositeOperation = 'lighter'; sken(ctx, fx, fy, 175, '60,190,255', .75 * bl); ctx.globalCompositeOperation = 'source-over';
      fisk(ctx, x, y, h, L, t * .7 + i, 'rgba(26,74,120,.95)', '#e8f6ff'); ctx.strokeStyle = '#5fb4e8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(h) * L * .3, y + Math.sin(h) * L * .3); ctx.quadraticCurveTo(x + Math.cos(h - .35) * L * .6, y + Math.sin(h - .35) * L * .6, fx, fy); ctx.stroke();
      ctx.fillStyle = '#f2fcff'; ctx.beginPath(); ctx.arc(fx, fy, 15 * bl + 3, 0, 6.3); ctx.fill();
    }
    for (let i = 0; i < 16; i++) { const p = stund(q, i + 130, t, 2.6 + i % 4 * .5, 110, 470), r = (8 + 16 * slump(p.n, 3)) * (.5 + p.u * .8), a = ctx.globalAlpha; ctx.globalAlpha = a * Math.sin(p.u * 3.14) * .85; ctx.strokeStyle = '#a8dcff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.u * 9 + i) * 12, p.y - p.u * 60, r, 0, 6.3); ctx.stroke(); ctx.globalAlpha = a; }
  },
  frusen(ctx, q, t) {                                  // snö som faller
    ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const p = stund(q, i + 150, t, 3.6 + i % 5 * .5, 40, 560), r = 17 + 17 * slump(p.n, 3), a = ctx.globalAlpha, x = p.x + p.u * 90 - 45, y = p.y + p.u * 130 - 65; ctx.globalAlpha = a * Math.sin(p.u * 3.14); ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k < 3; k++) { const v = k * 1.047 + p.u * 1.6; ctx.moveTo(x - Math.cos(v) * r, y - Math.sin(v) * r); ctx.lineTo(x + Math.cos(v) * r, y + Math.sin(v) * r); } ctx.strokeStyle = 'rgba(60,120,170,.55)'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = a; }
  },
  spoklik(ctx, q, t) {                                 // genomskinliga fiskar som tonar fram och bort, och små irrbloss
    for (let i = 0; i < 4; i++) { const [x, y, h] = simmar(q, i + 171, t, 70, 170, 420), a = ctx.globalAlpha; ctx.globalAlpha = a * Math.max(0, Math.sin(t * .8 + i * 1.7)) * .9; sken(ctx, x, y, 170, '120,80,220', .55); fisk(ctx, x, y, h, 215 - i * 14, t * .7 + i, 'rgba(255,255,255,.92)', '#3a1f7a'); ctx.globalAlpha = a; }
    for (let i = 0; i < 6; i++) { const p = stund(q, i + 180, t, 4, 60, 480), a = Math.sin(p.u * 3.14); ctx.globalCompositeOperation = 'lighter'; sken(ctx, p.x + Math.sin(t + i) * 40, p.y - p.u * 60, 74, '150,255,225', .85 * a); ctx.globalCompositeOperation = 'source-over'; }
  },
  uraldrig(ctx, q, t) {                                // stora stenar med glödande runor, i en rad längs stranden
    const h = halva(q) * .74, n = Math.max(1, Math.round(h / 250));      // ingen mitt i området, för där ligger ofta båten
    for (let i = -n; i <= n; i++) {
      if (!i) continue; const [x, y] = punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 270 + 70 * Math.sin(i * 2.3)), gl = .55 + .45 * Math.sin(t * 1.6 - i * .9), R = 88; ctx.save(); ctx.translate(x, y); ctx.rotate(i * .37);
      const form = r => { ctx.beginPath(); for (let k = 0; k < 7; k++) { const v = k * .8976, l = r * (.86 + .2 * slump(i + 50, k)); ctx.lineTo(Math.cos(v) * l, Math.sin(v) * l); } ctx.closePath(); };
      ctx.save(); ctx.translate(10, 14); form(R * 1.04); ctx.fillStyle = 'rgba(30,18,4,.5)'; ctx.fill(); ctx.restore(); form(R); ctx.fillStyle = '#6d5a3c'; ctx.fill(); form(R * .86); ctx.fillStyle = '#8b7550'; ctx.fill(); if (window.DYGN && window.DYGN.morker) { form(R * 1.02); ctx.fillStyle = `rgba(8,14,58,${.5 * window.DYGN.morker})`; ctx.fill(); }      // bara runorna lyser på natten
      const r = RUNOR[(i + 60) % RUNOR.length]; ctx.lineCap = 'round'; for (const [b, f] of [[34, `rgba(255,150,20,${.35 * gl})`], [17, `rgba(255,176,40,${.55 + .45 * gl})`], [7, `rgba(255,246,205,${.5 + .5 * gl})`]]) { ctx.strokeStyle = f; ctx.lineWidth = b; ctx.beginPath(); for (let k = 0; k < r.length; k += 4) { ctx.moveTo(r[k] * R * .5, r[k + 1] * R * .5); ctx.lineTo(r[k + 2] * R * .5, r[k + 3] * R * .5); } ctx.stroke(); }
      ctx.restore();
    }
  },
  manfisk(ctx, q, t) { for (let i = 0; i < 4; i++) { const [x, y, h] = simmar(q, i + 191, t, 80, 150, 420); fisk(ctx, x, y, h, 165 - i * 12, t * .9 + i, i % 2 ? '#c9d6ff' : '#f3e9b0'); } ctx.fillStyle = '#fffbe0'; for (let i = 0; i < 5; i++) { const p = stund(q, i + 200, t, 2.2, 60, 470); stjarna(ctx, p.x, p.y, 58 * Math.sin(p.u * 3.14)); } },
  stormfodd(ctx, q, t) {
    const b = blixten(t); if (!b || b.kraft < .05) return; const s = k => slump(b.n, k, 211), [x0, y0, a] = punkt(q.S, q.c + (s(1) * 2 - 1) * halva(q) * .6, 470), v = a + Math.PI / 2 + (s(2) - .5) * .7; let x = x0, y = y0;
    ctx.beginPath(); ctx.moveTo(x, y); for (let k = 1; k < 8; k++) { x += Math.cos(v) * 66 + (s(k * 3) - .5) * 120; y += Math.sin(v) * 66 + (s(k * 5) - .5) * 120; ctx.lineTo(x, y); if (k === 3 || k === 5) { const gx = x + (s(k * 7) - .5) * 260, gy = y + (s(k * 11) - .5) * 260; ctx.lineTo(gx, gy); ctx.moveTo(x, y); } }
    ctx.lineJoin = ctx.lineCap = 'round'; const g = ctx.globalAlpha; ctx.globalAlpha = g * b.kraft * .45; ctx.strokeStyle = '#b9c8ff'; ctx.lineWidth = 62; ctx.stroke(); ctx.globalAlpha = g * b.kraft; ctx.strokeStyle = '#ffef8a'; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.stroke(); ctx.globalAlpha = g;
  },
  mytisk(ctx, q, t) {                                  // stjärnor, månar och ringar som stiger ur virvlarna
    for (let i = 0; i < 10; i++) { const p = stund(q, i + 220, t, 3 + i % 3 * .6, 80, 470), a = ctx.globalAlpha, y = p.y - p.u * 110, r = 34 + 18 * slump(p.n, 4); ctx.globalAlpha = a * Math.sin(p.u * 3.14); sken(ctx, p.x, y, r * 1.9, '255,120,240', .7); ctx.fillStyle = ctx.strokeStyle = '#ffe3ff';
      if (i % 3 === 0) stjarna(ctx, p.x, y, r * 1.25); else if (i % 3 === 1) { ctx.beginPath(); ctx.arc(p.x, y, r * .72, .7, 5.58); ctx.arc(p.x + r * .38, y, r * .56, 5.0, 1.28, true); ctx.closePath(); ctx.fill(); } else { ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(p.x, y, r * .62, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, y, r * .18, 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = a; }
  },
  kunglig(ctx, q, t) {                                 // guldkronor som guppar
    const h = halva(q) * .74, n = Math.max(1, Math.round(h / 300));
    for (let i = -n; i <= n; i++) {
      if (!i) continue; const [x, y] = punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 275 + 60 * Math.sin(i * 2.1)), g = Math.sin(t * 1.5 + i * 1.3), k = i % 2 ? 1.6 : 1.3; sken(ctx, x, y, 150 * k, '255,205,80', .5); ctx.save(); ctx.translate(x, y + g * 9); ctx.rotate(g * .07); ctx.scale(k, k);
      const form = () => { ctx.beginPath(); ctx.moveTo(-54, 34); ctx.lineTo(-64, -20); ctx.lineTo(-32, 4); ctx.lineTo(0, -44); ctx.lineTo(32, 4); ctx.lineTo(64, -20); ctx.lineTo(54, 34); ctx.closePath(); };
      ctx.save(); ctx.translate(7, 11); form(); ctx.fillStyle = 'rgba(50,0,8,.55)'; ctx.fill(); ctx.restore(); form(); ctx.fillStyle = '#f7c948'; ctx.fill(); ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = '#8a5d00'; ctx.stroke(); ctx.fillStyle = '#e39f0d'; ctx.fillRect(-52, 20, 104, 13);
      for (const [a, b, f] of [[0, 2, '#d3202c'], [-30, 14, '#2f6fd0'], [30, 14, '#2a9f58'], [-64, -20, '#fff0b0'], [0, -44, '#fff0b0'], [64, -20, '#fff0b0']]) { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(a, b, 8, 0, 6.3); ctx.fill(); }
      const gl = Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5; ctx.fillStyle = '#fff'; stjarna(ctx, -22, -12, 40 * gl); ctx.restore();
    }
  },
};
// ---------------- guld och diamant: det som ligger och simmar i dem ----------------
// Lika många mynt eller diamanter som det är fångster kvar. Ger platsen för nummer i, och hur stor den är (0–1, den sista krymper bort)
function skatt(q, i, t) {
  const n = q.syns, f = (i + .5) / Math.max(1, n) * 2 - 1, s = q.c + f * (halva(q) + 150), d = (i % 2 ? 330 : 205) * q.bred / BRED, [x, y] = punkt(q.S, s, d * (1 - .25 * f * f + bukt(q, s, t)));
  return { x, y, stor: klamp(n - i, 0, 1), fas: slump(i, 301) * 6.28 };
}
// ett guldmynt som snurrar. v = hur långt det har snurrat
function mynt(ctx, x, y, r, v) {
  const b = Math.cos(v), w = Math.max(.12, Math.abs(b)), tj = r * .2 * Math.sin(v), blank = Math.max(0, Math.cos(v * 2 - .7)) ** 6;
  ctx.save(); ctx.translate(x + r * .22, y + r * .32); ctx.scale(w, 1); ctx.fillStyle = 'rgba(50,20,0,.5)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.06, 0, 6.3); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#6d3b00'; ctx.beginPath(); ctx.ellipse(0, 0, r * w + Math.abs(tj) + r * .1, r * 1.1, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#a8660a'; for (const k of [-1, -.5, 0, .5]) { ctx.beginPath(); ctx.ellipse(tj * k, 0, r * w, r, 0, 0, 6.3); ctx.fill(); }      // kanten på myntet
  ctx.translate(tj, 0); ctx.scale(w, 1); const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff3b4'); g.addColorStop(.38, '#ffcf3a'); g.addColorStop(1, '#e8950c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#b8720a'; ctx.lineWidth = r * .1; ctx.beginPath(); ctx.arc(0, 0, r * .76, 0, 6.3); ctx.stroke();
  ctx.fillStyle = '#b8720a'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283, l = r * (k % 2 ? .22 : .52); ctx.lineTo(Math.sin(a) * l, -Math.cos(a) * l); } ctx.closePath(); ctx.fill();
  if (blank > .02) { ctx.fillStyle = `rgba(255,255,255,${.75 * blank})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); } ctx.restore(); return blank;
}
// en slipad diamant från sidan. Varje facett blänker till för sig, ibland i regnbågens färger. b = bredden
const FACETTER = [[-.3, -.4, -.12, -.4, -.24, -.14], [-.12, -.4, .12, -.4, 0, -.14], [.12, -.4, .3, -.4, .24, -.14], [-.3, -.4, -.24, -.14, -.5, -.14], [-.12, -.4, 0, -.14, -.24, -.14], [.12, -.4, .24, -.14, 0, -.14], [.3, -.4, .5, -.14, .24, -.14], [-.5, -.14, -.24, -.14, 0, .5], [-.24, -.14, 0, -.14, 0, .5], [0, -.14, .24, -.14, 0, .5], [.24, -.14, .5, -.14, 0, .5]];
const BLA = [[24, 96, 190], [74, 168, 240], [150, 222, 255], [224, 248, 255], [255, 255, 255]];
function briljant(ctx, x, y, b, t, fas) {
  const kontur = () => { ctx.beginPath(); for (const [u, v] of [[-.3, -.4], [.3, -.4], [.5, -.14], [0, .5], [-.5, -.14]]) ctx.lineTo(u * b, v * b); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * .9 + fas) * .16); ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(b * .09, b * .14); kontur(); ctx.fillStyle = 'rgba(0,30,80,.45)'; ctx.fill(); ctx.restore(); kontur(); ctx.strokeStyle = '#0b4a93'; ctx.lineWidth = b * .13; ctx.stroke();
  FACETTER.forEach((f, i) => {
    const u = .5 + .5 * Math.sin(t * (1.1 + slump(i, 311)) + slump(i, 312) * 6.3 + fas * 2), k = u * 3.99, j = Math.floor(k), m = k - j; let c = [0, 1, 2].map(r => BLA[j][r] + (BLA[j + 1][r] - BLA[j][r]) * m);
    const reg = Math.max(0, Math.sin(t * .8 + i * 2.1 + fas)) ** 3 * .55, ton = [0, 2.09, 4.19].map(r => 150 + 105 * Math.sin(i * 1.7 + t * .5 + r)); c = c.map((v, r) => Math.round(v + (ton[r] - v) * reg));
    ctx.fillStyle = ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = b * .012; ctx.beginPath(); ctx.moveTo(f[0] * b, f[1] * b); ctx.lineTo(f[2] * b, f[3] * b); ctx.lineTo(f[4] * b, f[5] * b); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  kontur(); ctx.strokeStyle = '#fff'; ctx.lineWidth = b * .045; ctx.stroke(); ctx.restore();
}
RITA.guld = (ctx, q, t) => {
  const D = q.bred / BRED;
  for (let i = 0; i < 3 + 2 * q.mangd; i++) {          // guldfiskar
    const [x, y, h] = simmar(q, i + 231, t, 135, 150 * D, 430 * D), L = 165 - i * 9; ctx.globalCompositeOperation = 'lighter'; sken(ctx, x, y, L, '255,170,40', .5); ctx.globalCompositeOperation = 'source-over';
    fisk(ctx, x + 10, y + 16, h, L * 1.08, t * 1.3 + i, 'rgba(70,26,0,.6)'); fisk(ctx, x, y, h, L * 1.1, t * 1.3 + i, '#8a4400'); fisk(ctx, x, y, h, L, t * 1.3 + i, '#ffc93a'); fisk(ctx, x, y, h, L * .72, t * 1.3 + i, '#fffbe2');
  }
  for (let i = 0; i < Math.ceil(q.syns); i++) {
    const m = skatt(q, i, t), r = 62 * m.stor, v = t * 1.5 + m.fas; if (r < 2) continue; sken(ctx, m.x, m.y, r * 2.4, '255,225,120', .55); const bl = mynt(ctx, m.x, m.y + Math.sin(t * 1.4 + m.fas) * 7, r, v); if (bl > .3) { ctx.fillStyle = '#fff'; stjarna(ctx, m.x - r * .3, m.y - r * .4, 74 * bl * m.stor); }
  }
  for (let i = 0; i < 4 + 6 * q.mangd; i++) { const p = stund(q, i + 240, t, 1.5 + i % 3 * .4, 60 * D, 470 * D), r = (56 + 26 * (i % 3)) * Math.sin(p.u * 3.14); ctx.fillStyle = i % 3 ? '#fffbe0' : '#ffe27a'; stjarna(ctx, p.x, p.y, r); }
};
RITA.diamant = (ctx, q, t) => {
  const D = q.bred / BRED;
  for (let i = 0; i < 2 + 2 * q.mangd; i++) {          // glasklara fiskar
    const [x, y, h] = simmar(q, i + 261, t, 120, 150 * D, 430 * D), L = 160 - i * 9; fisk(ctx, x + 9, y + 14, h, L, t * 1.2 + i, 'rgba(0,40,110,.5)'); fisk(ctx, x, y, h, L, t * 1.2 + i, '#e9fbff'); fisk(ctx, x, y, h, L * .7, t * 1.2 + i, '#8fdcff');
  }
  for (let i = 0; i < Math.ceil(q.syns); i++) {
    const m = skatt(q, i, t), b = 172 * m.stor; if (b < 4) continue; const y = m.y + Math.sin(t * 1.2 + m.fas) * 9; sken(ctx, m.x, y, b * 1.25, '225,250,255', .8); briljant(ctx, m.x, y, b, t, m.fas);
    const bl = Math.max(0, Math.sin(t * 1.9 + m.fas * 3)) ** 5; if (bl > .1) { ctx.fillStyle = '#fff'; stjarna(ctx, m.x - b * .2, y - b * .28, 92 * bl * m.stor); }
  }
  for (let i = 0; i < 5 + 8 * q.mangd; i++) { const p = stund(q, i + 270, t, 1.2 + i % 4 * .35, 60 * D, 480 * D), r = (56 + 30 * (i % 3)) * Math.sin(p.u * 3.14); ctx.fillStyle = ['#ffffff', '#ffffff', '#ffe9ff', '#fff8d0'][i % 4]; stjarna(ctx, p.x, p.y, r); }
};
// ritas på vattnet i båtvyn, före båtarna (bat.js): först de som mörknar på natten, sedan de som lyser
function rita(ctx, t, lyser) {
  const B = window.__bat; for (const q of allaSyns()) { if (!!UT[q.sort].lyser !== lyser || !synligt(q, B)) continue; ctx.save(); ctx.globalAlpha = mjuk(q) ** 2; RITA[q.sort](ctx, q, t); ctx.restore(); }
}
// i webbläsarens konsol: Kuster.prova('frusen') lägger ett område på den närmaste stranden, helt nytt varje gång
function prova(sort, antal = 6) {
  const { x, y } = window.__bat.bat, [, o, str] = Object.entries(window.KUSTDATA).filter(([o]) => !last(o)).flatMap(([o, l]) => l.map((_, i) => { const S = stracka(o, i), p = punkt(S, S.mitt, 280); return [Math.hypot(p[0] - x, p[1] - y), o, i]; })).sort((a, b) => a[0] - b[0])[0];
  const i = nu.findIndex(q => samma(q, { o, str })); if (i >= 0) nu.splice(i, 1); return !!laggTill({ id: 'prov' + Date.now(), sort, o, str, antal, fran: 0, till: Date.now() + 36e5 });
}
const Kuster = { SORTER, SKATTER, TIDER: { PASS, LIV, FANGSTER, SAMTIDIGT }, egna, prova, BRED, nu, vid, fangat, uppdatera, rita, ritaVatten, glom, finnsNu, laggTill, stracka, krockar, punkt, narmast, mitten, halva, innanfor, last, fast: false };      // fast = inget kommer av sig självt (prov och skärmbilder)
window.Kuster = Kuster;
})();
