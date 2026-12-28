// Världarnas egna påhitt i Nordamerika (vandringarna) och Amazonas (översvämmade skogen och fruktträden), prototyp/varldar/<id>/twist.js: att två spelare med olika klockor i sina telefoner
// ser precis samma sak, att det aldrig blir sämre av dem, att det går att träffa på dem ofta, och att spelet går att starta och rita med dem.
//   node test/twist.js            allt (cirka en minut, behöver Playwright)
//   node test/twist.js data       bara räkningen, ingen webbläsare
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8'), VARLDAR = ['nordamerika', 'amazonas'];

// en spelare: telefonens klocka går fel med så här många millisekunder, men servern (dygn.js) vet vad klockan är på dygnet
let klockan = 1.8e12;
function spelare(id, fel) {
  const data = {}, window = { VARLD: { data, lagg: (_, d) => Object.assign(data, d), bild: f => f }, DYGN: { MINUTER: 36, SOLUPP: 5.5, prova: null, tid: 0, minuterTill: () => klockan / 6e4 % 36 } };
  const c = vm.createContext({ window, VARLD: window.VARLD, console, Date: Object.assign(function () {}, { now: () => klockan + fel }) }); for (const f of ['arter', 'karta', 'utrustning', 'twist']) vm.runInContext(las(`varldar/${id}/${f}.js`), c, { filename: `${id}/${f}.js` }); return { data, T: window.TWIST };
}
const lika = (a, b, t) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), t);

async function data() {
  for (const id of VARLDAR) {
    const A = spelare(id, 0), B = spelare(id, 7 * 6e4 + 1234), T = A.T, D = A.data, ART = new Set(D.arter.map(a => a.id)), OM = D.omraden.map(o => o.id);
    for (const n of ['vikt', 'plats', 'under', 'bygg3D', 'prova', 'nu', 'tidNu']) assert.strictEqual(typeof T[n], 'function', `${id}: TWIST.${n} saknas`);
    for (let i = 0; i < 200; i++) { klockan = 1.8e12 + i * 377123; assert(Math.abs(A.T.tidNu() - B.T.tidNu()) < 2, `${id}: klockorna skiljer ${A.T.tidNu() - B.T.tidNu()} ms`); }      // olika fel i telefonen, samma tid i spelet
    if (T.VANDRINGAR) {
      lika(Object.keys(T.VANDRINGAR).sort(), [...OM].sort(), 'en vandring för varje område'); lika(T.HALVOR.flat().sort(), [...OM].sort());
      for (const [o, V] of Object.entries(T.VANDRINGAR)) { assert(V.napp >= 1 && Object.keys(V.arter).length); for (const [a, k] of Object.entries(V.arter)) { assert(D.fiskar[o][a], `${a} finns inte i ${o}`); assert(k >= 1, `${o} ${a} ${k}`); } assert(Math.abs(V.fisk.reduce((s, f) => s + f[1], 0) - 1) < 1e-9, o); }
      for (const h of T.HALVOR) assert.strictEqual(h.reduce((s, o) => s + T.VANDRINGAR[o].ofta, 0), T.VARV);
      const senast = {}; let langst = 0; for (let k = 0; k < 2; k++) for (let n = 1000; n < 1000 + T.VARV * 20; n++) {      // tjugo varv: samma för båda, aldrig två på samma gång i samma halva, och paus emellan
        const q = T.passet(n, k), r = B.T.passet(n, k), e = T.passet(n + 1, k); lika([q.n, q.o, q.t0, q.tid], [r.n, r.o, r.t0, r.tid]); assert(T.HALVOR[k].includes(q.o)); assert(q.tid > 6 * 60 && q.tid < 10 * 60); const paus = (e.t0 - q.t0) / 1000 - q.tid; assert(paus > 40 && paus < 240, `paus ${paus} s`); assert(q.stim > 3000, `${q.o}: stimmet är för kort`);
        if (n % T.VARV) assert.notStrictEqual(T.passet(n - 1, k).o, q.o, 'samma två gånger i rad'); if (q.o === 'lonnsjon' || q.o === 'laxfloden') { if (senast[q.o]) langst = Math.max(langst, q.t0 - senast[q.o]); senast[q.o] = q.t0; }
      } assert(langst < 45 * 6e4, `det tar ${langst / 6e4} minuter till nästa`);
      // mitt i vandringen: vikterna gäller där och bara där, och platsen blir aldrig sämre
      for (const o of OM) { T.prova(o, .5); const W = T.VAGAR[o], i = W.length / 4 | 0, x = W[i * 2] * 10, y = W[i * 2 + 1] * 10, p = T.plats({ napp: 1.3, guld: 1 }, x, y), v = T.vikt({ id: o }, p); assert(p.napp >= 1.3 && p.guld === 1 && p.vandring === o, o); for (const a of ART) assert(v(a) >= 1); assert(Object.keys(D.fiskar[o]).some(a => v(a) > 1)); const w = T.vikt({ id: OM.find(q => q !== o) }, p); for (const a of ART) assert.strictEqual(w(a), 1); assert.strictEqual(T.plats(p, 100, 100), p); } T.prova();
    }
    if (T.TRAD) {
      for (const a in T.FRUKTATARE) { assert(ART.has(a), `${a} finns inte`); assert(T.FRUKTATARE[a] >= 1); } for (const o in T.TRAD) { assert(OM.includes(o), o); assert(Object.keys(D.fiskar[o]).some(a => T.FRUKTATARE[a]), `ingen i ${o} äter frukt`); assert(T.TRAD[o].length % 3 === 0); }
      const trad = T.traden(), tradB = B.T.traden(); lika(trad.map(q => [q.x, q.y, q.tur, q.fas]), tradB.map(q => [q.x, q.y, q.tur, q.fas])); let frukt = 0, prov = 0;
      for (let i = 0; i < 300; i++) { klockan = 1.8e12 + i * 61e3; const t = T.tidNu(), per = {}; trad.forEach((q, j) => { const m = T.mognad(q, t); assert(m >= 0 && m <= 1); assert(Math.abs(m - B.T.mognad(tradB[j], t)) < 1e-9); if (m > .5) per[q.o] = (per[q.o] || 0) + 1; const k = Math.floor((t / 1000 - q.nr * .77) / 3.7); for (let z = k - 5; z < k + 2; z++) { const f = T.frukten(q, z, t); lika(f, B.T.frukten(tradB[j], z, t)); if (f) assert(z >= k - 4 && z <= k); frukt += !!f; } prov++; }); for (const o in T.TRAD) assert(per[o] >= 1, `ingen mogen frukt i ${o}`); }      // det finns alltid mogen frukt någonstans i området
      assert(frukt / prov > .8, 'frukten faller för sällan'); T.prova('frukt'); for (const q of trad) { const p = T.plats({ napp: 1.3, kust: 'x' }, q.fx, q.fy), v = T.vikt({ id: q.o }, p); assert(p.napp >= 1.3 && p.kust === 'x' && p.frukt); for (const a of ART) assert(v(a) >= 1); } const p = { napp: 1 }; assert.strictEqual(T.plats(p, -9e4, -9e4), p); T.prova('');
    }
  }
  // hur mycket man tjänar: aldrig mindre än utan, och den som använder det hela tiden tjänar lite mer (twist/balans.mjs)
  const { rakna } = await import('../twist/balans.mjs'); for (const id of VARLDAR) for (const r of rakna(id).ut) for (const n of ['samst', 'brukar', 'bast']) { for (const [a, [k, kast]] of Object.entries(r[n].arter)) assert(!'sml'.includes(k) || kast > .999, `${id} ${r.omrade} ${n}: ${a} kommer mer sällan (${kast.toFixed(2)})`); assert(r[n].kast >= 1 && r[n].minut > 1.03 && r[n].minut < 1.55, `${id} ${r.omrade} ${n}: ${r[n].kast.toFixed(3)} per kast, ${r[n].minut.toFixed(3)} per minut`); }
  console.log('Vandringarna och frukten är likadana för alla, och lönar sig alltid lite.');
}

async function webb() {
  const { chromium } = require('playwright'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
  const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); }); await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of VARLDAR) {
    const fel = [], s = await (await wb.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); await s.routeWebSocket(/.*/, () => {});
    s.on('pageerror', e => fel.push(e.stack)); s.on('console', m => { if (m.type() === 'error' && !/ERR_NAME|ERR_|Failed to load/.test(m.text())) fel.push(m.text()); }); await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });
    await s.goto(`http://localhost:${server.address().port}/?varld=${id}`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.KartNatur && window.KartNatur.klar && window.UPPLASNING && window.UPPLASNING.lista, null, { timeout: 60000 });
    const r = await s.evaluate(async id => {
      const b = __bat, T = TWIST, vanta = ms => new Promise(r => setTimeout(r, ms)), ut = { land: [], ritat: {} }; for (const o of UPPLASNING.lista) (Fiske.S.omraden ||= {})[o.id] = 1; const dit = (x, y) => { b.bat.x = b.kam.x = x; b.bat.y = b.kam.y = y; b.bat.v = 0; b.spar = []; };
      for (const n of ['under', 'rita', 'over']) if (T[n]) { const f = T[n]; T[n] = (ctx, ...a) => { const d = ctx.drawImage; let k = 0; ctx.drawImage = function (...q) { k++; return d.apply(this, q); }; try { f(ctx, ...a); } finally { delete ctx.drawImage; } ut.ritat[n] = Math.max(ut.ritat[n] || 0, k); }; }
      const andel = (o, arter, x, y) => { const om = omradeVid(x, y), mer = LIVE.mer; LIVE.mer = () => 1; let n = 0; if (om.id !== o) throw new Error(om.id); dit(x, y); for (let i = 0; i < 1500; i++) { const c = Fiske.rollCatch(om, UTRUSTNING.spon[0].id, UTRUSTNING.beten[0].id, T.plats({ niva: 'x', tur: 1, storlek: 1, napp: 1 }, x, y)); if (!c.sp) throw new Error(JSON.stringify(c)); const a = c.sp; if (arter[a]) n++; } LIVE.mer = mer; return n / 1500; };
      if (T.VANDRINGAR) {
        for (const o in T.VAGAR) { const W = T.VAGAR[o]; for (let i = 0; i < W.length; i += 2) { const x = W[i] * 10, y = W[i + 1] * 10; if (b.strand(x, y) < 60) ut.land.push([o, x, y]); if (omradeVid(x, y).id !== o && i > 4 && i < W.length - 6) ut.land.push(['fel område', o, x, y, omradeVid(x, y).id]); } }
        for (const q of T.BJORNAR) { const c = Math.cos(q.h), v = Math.sin(q.h), d = [0, -160, 200].map(l => b.strand(q.x + c * l, q.y + v * l)); if (d[0] < 0 || d[0] > 60 || d[1] > -60 || d[2] < 120) ut.land.push(['björn', q.x, q.y, ...d]); }      // björnarna står i vattenbrynet och kommer från land
        const W = T.VAGAR.laxfloden, i = W.length / 4 | 0, x = W[i * 2] * 10, y = W[i * 2 + 1] * 10, A = T.VANDRINGAR.laxfloden.arter; T.prova(); T.prova('laxfloden', .5); dit(x, y); await vanta(2500); ut.med = andel('laxfloden', A, x, y); T.prova('golfen', .5); ut.utan = andel('laxfloden', A, x, y);
      } else {
        for (const q of T.traden()) { if (b.strand(q.fx, q.fy) < 60) ut.land.push([q.o, q.fx, q.fy]); if (omradeVid(q.fx, q.fy).id !== q.o) ut.land.push(['fel område', q.o, q.fx, q.fy]); }
        const q = T.traden().find(q => q.o === 'skogen'); T.prova('frukt'); dit(q.fx, q.fy); await vanta(3000); ut.med = andel('skogen', T.FRUKTATARE, q.fx, q.fy); T.prova(''); let n = 0; for (let j = 15; j < 45; j++) for (let i = 64; i < 98; i++) { const k = T.krona(i, j); if (k) { n++; if (b.strand(k.x, k.y) < 100 || omradeVid(k.x, k.y).id !== 'skogen') ut.land.push(['krona', k.x, k.y]); } } ut.kronor = n; let v = 0; for (let y = 5000; y < 11000 && !v; y += 100) for (let x = 19000; x < 27000; x += 100) if (b.strand(x, y) > 300 && !T.fruktVid(x, y)) { v = [x, y]; break; } ut.utan = andel('skogen', T.FRUKTATARE, v[0], v[1]);
      } return ut;
    }, id);
    lika(r.land, [], `${id}: på land`); assert(r.ritat.under > 20, `${id}: inget ritades (${JSON.stringify(r.ritat)})`); if (id === 'amazonas') { assert(r.ritat.over > 3); assert(r.kronor > 60 && r.kronor < 700, `${r.kronor} träd i vattnet`); } assert(r.med > r.utan * 1.15, `${id}: ${r.med} mot ${r.utan}`); assert.deepStrictEqual(fel, []);
    console.log(`${id}: startar och ritas utan fel. De arterna är ${Math.round(r.utan * 100)} % av fångsten utan och ${Math.round(r.med * 100)} % med.${r.kronor ? ` ${r.kronor} träd står i vattnet.` : ''}`); await s.close();
  }
  await wb.close(); server.close();
}
(async () => { await data(); if (process.argv[2] !== 'data') await webb(); console.log('Världarnas egna påhitt fungerar.'); })().catch(e => { console.error(e); process.exit(1); });
