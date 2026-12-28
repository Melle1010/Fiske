// Kontrollerar sagofiskarna (prototyp/saga.js) i det riktiga spelet: chansen, kampen med tre drag, att en påbörjad kamp aldrig försvinner,
// att bossen från eventet är orörd efteråt, och att arterna, kombinationerna och det sparade spelet är desamma som förut.
// Kör: node test/saga.js (behöver Playwright, tar ungefär en minut)
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp');
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/json' };
let event = [];                                    // det som står i live.json
const server = http.createServer((q, s) => {
  const fil = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html';
  if (fil === 'live.json') { s.writeHead(200, { 'content-type': MIME.json }); s.end(JSON.stringify({ event })); return; }
  fs.readFile(path.join(rot, fil), (e, d) => { s.writeHead(e || fil === 'sw.js' ? 404 : 200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(e ? '' : d); });
});
// Klockan går bara när provet säger till (__kor), och 3D-vyn räknas men ritas inte. Då går kampen fort även utan grafikkort.
function klocka() {
  let kö = [], T = performance.now(); window.requestAnimationFrame = f => { kö.push(f); return kö.length; };
  window.__bild = (ms = 33) => { const k = kö; kö = []; T += ms; for (const f of k) f(T); };
  window.__kor = async (klar, max = 60) => { for (let i = 0; i < max * 30; i++) { if (klar && klar()) return i / 30; window.__bild(); if (i % 15 === 0) await new Promise(r => setTimeout(r)); } if (klar) throw new Error('hände aldrig: ' + klar + ' fas ' + window.__bat.fiske.fas); };
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (typ, ...a) { const c = g.call(this, typ, ...a); if (c && /webgl/.test(typ) && !c.__tyst) { c.__tyst = 1; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = c[n]; if (o) c[n] = (...x) => { if (window.__rita) o.apply(c, x); }; } } return c; };
}
module.exports = { server, klocka, satt: e => { event = e; } };
if (require.main !== module) return;

(async () => {
  await new Promise(r => server.listen(0, r));
  const br = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const fel = [], c = await br.newContext({ viewport: { width: 390, height: 780 } }), s = await c.newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
  await s.addInitScript(klocka);
  const start = async () => { await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => { window.__bild(); return window.__bat && window.__bat.redo && window.POV3D && window.Boss && window.LIVE; }, null, { polling: 30, timeout: 60000 }); await s.evaluate(async auto => { if (!auto) { window.Boss.auto = window.Boss.autoSaga = () => null; window.LIVE.uppdatera(); } await window.__kor(() => auto || !window.Boss.nu); await window.__kor(null, 1); }, event.length > 0); };
  const S = () => s.evaluate(() => { const S = JSON.parse(JSON.stringify(window.SPEL.S)); delete S.akvTid; return S; });      // akvTid är bara klockan och går hela tiden
  const kasta = () => s.evaluate(async () => { const f = window.__bat.fiske, k = document.getElementById('batKasta'); await window.__kor(() => f.fas === 'sitter'); k.click(); await window.__kor(() => f.fas === 'napp'); return f.gast && f.gast.id; });
  const dra = antal => s.evaluate(async n => { const f = window.__bat.fiske, k = document.getElementById('batKasta'), B = window.Boss; for (let i = 0; i < n; i++) { await window.__kor(() => B.strid.lage === 'trott' && B.strid.t > .2); k.click(); } return B.nu.kraft; }, antal);
  const hugg = () => s.evaluate(() => { document.getElementById('batKasta').click(); const b = window.Boss.nu; return { fas: window.__bat.fiske.fas, gast: b.gast, namn: b.boss.namn, max: b.max, kraft: b.kraft }; });
  const kort = () => s.evaluate(async () => { await window.__kor(() => document.querySelector('.fangst')); const k = document.querySelector('.fangst'); while (!k.querySelector('[data-a=salj]').onclick) await new Promise(r => setTimeout(r, 50)); await window.__kor(null, 1); return { band: k.querySelector('.band').textContent, h3: k.querySelector('h3').textContent, text: k.innerText }; });
  const valj = a => s.evaluate(async a => { document.querySelector(`.fangst [data-a=${a}]`).click(); const f = window.__bat; await window.__kor(null, .5); for (let i = 0; i < 300 && (i < 12 || f.kortOppet); i++) { window.__bild(); await new Promise(r => setTimeout(r, 50)); } await window.__kor(() => !f.kortOppet); }, a);      // kortet går i riktig tid, och tar längre tid på sig i regn

  // 1. Ett gammalt sparat spel är orört: inget nytt fält förrän man har mött en sagofisk
  await start();
  await s.evaluate(() => { const L = window.SPEL; L.S.pengar = 777; L.geFisk({ sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild' }); L.spara(); });
  const fore = await S(); assert(!('saga' in fore) && !('sagaNu' in fore));
  assert.strictEqual(await s.evaluate(() => window.SPEL.geFisk({ sp: 'drakgaddan', storlek: 'normal', look: 'vanlig', orig: 'vanlig' })), false, 'går bara att få när man fiskar');
  assert.deepStrictEqual(await S(), fore);

  // 2. Chansen är 1 på 1000 per kast, och de man inte har kommer först
  await s.evaluate(() => { window.LIVE.uppdatera(); });
  const lott = await s.evaluate(() => { const S = window.SPEL.S, G = window.Saga, N = 400000; let n = 0; const alla = new Set(); for (let i = 0; i < N; i++) { const f = G.slump(); if (f) { n++; alla.add(f.id); } }
    S.saga = Object.fromEntries(G.FISKAR.slice(1).map(f => [f.id, { antal: 1 }])); const sista = new Set(); for (let i = 0; i < N / 4; i++) { const f = G.slump(); if (f) sista.add(f.id); } delete S.saga; return { p: n / N, alla: alla.size, sista: [...sista], forsta: G.FISKAR[0].id }; });
  assert(Math.abs(lott.p * 1000 - 1) < .25, 'chansen: ' + lott.p); assert.strictEqual(lott.alla, 10); assert.deepStrictEqual(lott.sista, [lott.forsta]);
  // eventet Sagofiske: 5 gånger så stor chans medan det pågår, och kortet säger det. En dold rad gäller också, och efteråt är allt som vanligt
  const under = rader => s.evaluate(rader => { window.LIVE.franServern(rader); const N = 200000; let n = 0; for (let i = 0; i < N; i++) if (window.Saga.slump()) n++; return n / N * 1000; }, rader);
  const fem = await under([['esaga', 'sagofiske', 400, 1, -60, 600]]); assert(Math.abs(fem - 5) < .8, 'chansen under eventet: ' + fem);
  await s.click('.live-ikon.live-saga'); const sagoblad = await s.evaluate(() => { const b = document.querySelector('.live-blad'), t = b.innerText; b.querySelector('.stang').click(); return t; }); assert(/5 gånger/.test(sagoblad) && /Sagofiske!/.test(sagoblad) && /Det är 5 gånger så stor chans att en sagofisk nappar\./.test(sagoblad) && !/undefined|NaN|×/.test(sagoblad), sagoblad);
  const dolt = await under([['esaga', 'sagofiske', 400, 0, -60, 600]]); assert(Math.abs(dolt - 5) < .8, 'dolt: ' + dolt); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('.live-ikon.live-saga').length), 0);
  const efter = await under([]); assert(Math.abs(efter - 1) < .35, 'efteråt: ' + efter); await s.evaluate(() => { delete window.SPEL.S.saga; });

  // 3. Kampen: tre plupparna, sluta mitt i och ladda om spelet, och fisken är kvar och lika trött
  await s.evaluate(() => { window.Saga.nasta = 'drakgaddan'; });
  assert.strictEqual(await kasta(), 'drakgaddan'); assert(!('sagaNu' in await S()), 'inget sparas förrän den har nappat');
  assert.deepStrictEqual(await hugg(), { fas: 'boss', gast: true, namn: 'Drakgäddan', max: 3, kraft: 3 });
  // entrén: den visar sig i ett språng innan mätaren och knappen kommer. Hela gången först, kort när man har dragit i den. Går att sluta mitt i
  const entre = () => s.evaluate(async () => { const B = window.Boss, k = B.strid, E = k.entre, U = window.SagaEffekter, knapp = document.getElementById('batKasta'), hant = []; let topp = -9, dolt = true, matt = 0;
    const t = await window.__kor(() => { topp = Math.max(topp, k.y); if (k.lage === 'entre') { dolt = dolt && !document.querySelector('.boss-matare.syns') && (E.t < .1 || knapp.classList.contains('dold')); if (k.y > 1.9) matt = Math.max(matt, Math.abs(k.s) + E.L / 2 - E.W); } return k.lage !== 'entre'; });
    await window.__kor(null, .1); return { hel: E.T === U.ENTRE, t, topp, dolt, matt, ute: Object.keys(E.gjort).filter(n => n === 'ut' || n === 'in'), nu: k.lage, pluppar: document.querySelectorAll('.boss-matare.syns i').length, kraft: B.nu.kraft }; });
  const E1 = await entre(); assert(E1.hel && E1.t > 3.5 && E1.t < 5 && E1.topp > 2, JSON.stringify(E1)); assert.deepStrictEqual([E1.dolt, E1.ute, E1.nu, E1.pluppar, E1.kraft], [true, ['ut', 'in'], 'rusar', 3, 3], JSON.stringify(E1));
  assert.strictEqual(await s.evaluate(() => document.querySelector('.boss-matare b').textContent), 'Drakgäddan');
  assert.strictEqual(await dra(1), 2); const fro = (await S()).sagaNu; assert.strictEqual(fro.kraft, 2);
  await s.evaluate(() => { window.__bat.slutaFiska(); }); await s.evaluate(() => window.__kor(null, .3)); assert.strictEqual(await s.evaluate(() => window.Boss.nu && window.Boss.nu.gast || null), null);
  await start(); assert.deepStrictEqual((await S()).sagaNu, fro);
  assert.strictEqual(await kasta(), 'drakgaddan'); assert.strictEqual((await hugg()).kraft, 2, 'lika trött som förut');
  const E2 = await entre(); assert(!E2.hel && E2.t < 2.6 && E2.topp > 2 && E2.kraft === 2 && E2.dolt, JSON.stringify(E2));
  assert.strictEqual(await dra(2), 0); let k = await kort();
  assert.strictEqual(k.band, 'SAGOFISK!'); assert.strictEqual(k.h3, 'Du fick Drakgäddan!'); assert(!/×|undefined|NaN|kombination/i.test(k.text), k.text);
  await valj('behall'); let e = await S();
  assert.strictEqual(e.hink[0].sp, 'drakgaddan'); assert(e.hink[0].kg >= 400 && e.hink[0].kg <= 900 && e.hink[0].pris > 0); assert.deepStrictEqual([e.saga.drakgaddan.antal, 'sagaNu' in e], [1, false]);
  assert.deepStrictEqual([e.idx, e.kombo, e.pengar], [fore.idx, fore.kombo, fore.pengar], 'arterna och kombinationerna är desamma');

  // Storlekarna: mindre än bossarna men ändå stora, och var och en har sin egen animation med egna bilder
  const M = await s.evaluate(() => { const E = window.SagaEffekter, D = E.delar; return { ids: window.Saga.FISKAR.map(f => f.id).sort(), langd: window.Saga.FISKAR.map(f => f.langd), boss: Math.min(...Object.values(window.Boss.BOSSAR).map(b => b.langd)), delar: Object.fromEntries(Object.entries(D).filter(([n]) => n !== 'ENTREBILDER').map(([n, d]) => [n, Object.keys(d).sort()])), olika: ['RORELSE', 'SHOW'].map(n => new Set(Object.values(D[n]).map(String)).size), langre: E.TID.visa > E.IGEN.visa && E.TID.forspel > E.IGEN.forspel }; });
  assert(M.langd.every(l => l < M.boss && l > 4), 'storlekarna: ' + M.langd); for (const n in M.delar) assert.deepStrictEqual(M.delar[n], M.ids, n + ' finns för alla tio'); assert.deepStrictEqual(M.olika, [10, 10]); assert(M.langre);

  // 4. Alla tio går att få, och kortet ryms. Den sista säljs
  const ids = await s.evaluate(() => window.Saga.FISKAR.map(f => f.id));
  await s.emulateMedia({ reducedMotion: 'reduce' });      // utan animationerna, så att det går fort
  for (const id of ids.slice(1)) {
    await s.evaluate(id => { window.Saga.nasta = id; }, id); assert.strictEqual(await kasta(), id); await hugg(); await dra(3);
    const R = await s.evaluate(async () => { const B = window.Boss; await window.__kor(() => B.strid.lage === 'slut'); const F = B.strid.saga, n = B.nu; await window.__kor(() => !B.strid); return { id: F.id, ute: F.upp === 1 && F.hem, r: n.ruta, klon: !!n.klon, W: innerWidth, H: innerHeight, matare: !!document.querySelector('.boss-matare.syns') }; });      // hela fisken syns när den flyger in i kortet
    assert.strictEqual(R.id, id); assert(R.ute > .9 && R.klon && !R.matare, JSON.stringify(R)); assert(R.r.b > R.W * .5 && R.r.x - R.r.b / 2 > -R.W * .06 && R.r.x + R.r.b / 2 < R.W * 1.06 && R.r.y > R.H * .15 && R.r.y < R.H * .6 && Math.abs(R.r.v) < .12, 'fisken syns: ' + JSON.stringify(R));
    k = await kort(); assert(k.h3.startsWith('Du fick '), k.h3);
    assert.strictEqual(await s.evaluate(() => { const k = document.querySelector('.fangst'); for (let e = k; e; e = e.parentElement) for (const a of e.getAnimations()) if (a.effect.getComputedTiming().endTime !== Infinity) a.finish();      // mät när det ligger stilla
      const r = k.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }), true, 'kortet ryms: ' + id);
    await valj(id === ids[9] ? 'salj' : 'behall');
  }
  await s.evaluate(() => window.__kor(null, 2)); e = await S(); assert.strictEqual(Object.keys(e.saga).length, 10); assert.strictEqual(e.hink.length, 10); assert(e.pengar > fore.pengar);
  assert.deepStrictEqual(e.idx, fore.idx);

  // 5. Indexet, hinken, akvariet och hajen klarar dem, även efter en omladdning
  await start(); assert.deepStrictEqual((await S()).saga, e.saga); assert.strictEqual((await S()).hink.length, 10); assert(!(await S()).undanlagda);
  await s.evaluate(() => document.querySelector('#flikar [data-v=index]').click());
  assert.strictEqual(await s.evaluate(() => document.getElementById('idxTal').textContent), '1 av 124 arter'); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#idxSaga .ruta:not(.okand)').length), 10);
  assert.deepStrictEqual(await s.evaluate(() => ['trofeer', 'fiskar'].map(f => { document.querySelector(`#idxFlikar [data-f=${f}]`).click(); return [...document.querySelectorAll('#idxSaga .ruta')].filter(x => x.offsetParent).length; })), [0, 10], 'sagofiskarna ligger bland fiskarna, inte bland troféerna');
  assert.strictEqual(await s.evaluate(() => { document.querySelector('#idxSaga [data-art=storsjoodjuret]').click(); const t = document.querySelector('.blad').innerText; document.querySelector('.blad .stang').click(); return /Storsjöodjuret/.test(t) && !/undefined|NaN/.test(t) && !document.querySelector('.blad'); }), true);
  await s.evaluate(() => document.querySelector('#flikar [data-v=hinken]').click()); assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#hinkLista .tema-saga').length), 9);
  await s.evaluate(() => { document.querySelector('#hinkLista .tema-saga [data-akv]').click(); document.querySelector('#flikar [data-v=akvarium]').click(); }); await s.evaluate(() => window.__kor(null, 1));
  assert.strictEqual((await S()).akv.length, 1); await s.evaluate(() => document.querySelector('#flikar [data-v=bat]').click());

  // 6. Mitt i ett boss-event: bossen står kvar och är orörd när sagofisken är uppe
  event = [{ typ: 'boss', boss: 'jattemal', niva: 3, omrade: 'hemsjon', start: new Date(Date.now() - 6e4).toISOString(), timmar: 1 }]; await start();
  await s.evaluate(() => window.__kor(() => window.Boss.nu, 20)); assert.strictEqual(await s.evaluate(() => { const B = window.Boss; B.borja(); const l = B.strid.lage, e = B.strid.entre; B.avsluta(false); return l + !!e; }), 'rusarfalse', 'de vanliga bossarna börjar som förut');
  const boss = await s.evaluate(() => { const b = window.Boss.nu; return { id: b.id, namn: b.boss.namn, niva: b.niva, x: b.x, y: b.y }; });
  await s.evaluate(() => { window.Saga.nasta = 'askhajen'; }); assert.strictEqual(await kasta(), 'askhajen'); assert.strictEqual((await hugg()).namn, 'Åskhajen'); await dra(3); await kort(); await valj('salj');
  assert.deepStrictEqual(await s.evaluate(() => { const b = window.Boss.nu; return { id: b.id, namn: b.boss.namn, niva: b.niva, x: b.x, y: b.y }; }), boss); assert.strictEqual(await s.evaluate(() => localStorage.getItem('fiske-boss')), null, 'bossen räknas inte som fångad');
  assert.strictEqual((await S()).saga.askhajen.antal, 2);

  // 7. Från dashboarden (gavor.js): fisken nappar på nästa kast, helst en som saknas, och går att ångra. Inget syns i förväg.
  event = []; const kommer = () => s.evaluate(() => window.Saga.kommande()), ge = g => s.evaluate(async g => { const id = 'g' + Math.random().toString(36).slice(2, 10), synligt = document.body.innerText; window.Gavor.taEmot([{ id, t: Date.now(), typ: 'saga', ...g }]);
    for (let i = 0; i < 60 && !(window.SPEL.S.fatt || []).includes(id); i++) await new Promise(r => setTimeout(r, 100)); return (window.SPEL.S.fatt || []).includes(id) && document.body.innerText === synligt && !document.querySelector('#lager > *'); }, g);
  await s.evaluate(() => { const S = window.SPEL.S; for (const id of ['mankarpen', 'trollmalen']) delete S.saga[id]; S.nasta = [{ sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild' }]; window.SPEL.spara(); });
  assert.strictEqual(await ge({ saga: 'slump', antal: 2 }), true, 'kommer fram, och inget syns'); assert.deepStrictEqual((await kommer()).sort(), ['mankarpen', 'trollmalen'], 'de som saknas'); assert.strictEqual(await ge({ saga: 'ingen' }), true);
  assert.deepStrictEqual([await kommer(), (await S()).nasta.map(n => n.sp)], [[], ['gadda']], 'bara sagofiskarna togs bort'); await ge({ saga: 'finnsinte' }); assert.deepStrictEqual(await kommer(), []); await ge({ saga: 'alla' }); assert.deepStrictEqual(await kommer(), ids); await ge({ saga: 'ingen' });
  await ge({ saga: 'fenixfisken' }); assert.strictEqual(await kasta(), 'fenixfisken', 'nappar på nästa kast'); await hugg(); await dra(3); await kort(); await valj('salj'); assert.deepStrictEqual([await kommer(), (await S()).nasta.map(n => n.sp), (await S()).saga.fenixfisken.antal], [[], ['gadda'], 2]);

  // 8. Som boss på kartan i tio minuter: samma kamp med tre pluppar, var och en fångar den en gång, och den som är kvar på kroken rörs inte
  await s.evaluate(() => { const S = window.SPEL.S; S.nasta = undefined; S.sagaNu = { id: 'mankarpen', kraft: 2, fro: 'prov' }; delete S.saga.sjokungen; window.SPEL.spara(); });
  event = [{ typ: 'boss', boss: 'urstor', omrade: 'hemsjon', start: new Date(Date.now() - 9e5).toISOString(), timmar: 2 }, { typ: 'boss', boss: 'sjokungen', omrade: 'hemsjon', start: new Date(Date.now() - 6e4).toISOString(), timmar: 1 / 6 }]; await start(); await s.evaluate(() => { window.Boss.auto = () => null; window.LIVE.uppdatera(); return window.__kor(() => window.Boss.framme.length === 2 && window.Boss.framme.some(b => b.saga), 20); });      // en boss från schemat kan vara framme när sidan laddas, och den ska hinna försvinna
  assert.deepStrictEqual(await s.evaluate(() => window.Boss.framme.map(b => b.boss.namn).sort()), ['Sjökungen', 'Urstören'], 'båda är framme samtidigt');
  await s.click('.live-ikon.boss-saga'); const blad = await s.evaluate(() => { const b = document.querySelector('.live-blad'); return { text: b.innerText, bild: b.querySelector('.live-topp img').getAttribute('src') }; }); assert(/Sjökungen/.test(blad.text) && /En sagofisk har kommit till Hemsjön/.test(blad.text) && !/Nivå|×|undefined/.test(blad.text), blad.text); assert.strictEqual(blad.bild, 'img/saga/sjokungen.webp');
  await s.click('.live-blad .knapp'); const hinner = await s.evaluate(async () => { const B = window.__bat, n = window.Boss.framme.find(b => b.saga), vid = () => window.Boss.nu === n && window.Boss.vid(B.bat.x, B.bat.y); const t = await window.__kor(() => vid() && !B.mal, 400); return { t, avst: Math.hypot(B.bat.x - n.x, B.bat.y - n.y) }; }); assert(hinner.avst < 520, JSON.stringify(hinner));
  assert.deepStrictEqual(await s.evaluate(() => { const b = window.Boss.nu; return { namn: b.boss.namn, saga: b.saga, gast: !!b.gast, klass: document.querySelector('.bat-scen').classList.contains('boss-saga') }; }), { namn: 'Sjökungen', saga: true, gast: false, klass: true });
  const hugget = async () => { assert.strictEqual(await kasta(), null, 'ingen från kroken när man ligger vid bossen'); return hugg(); }; assert.deepStrictEqual(await hugget(), { fas: 'boss', gast: undefined, namn: 'Sjökungen', max: 3, kraft: 3 });
  await s.evaluate(() => window.__kor(null, 1)); await s.evaluate(() => { window.__bat.slutaFiska(); }); assert.deepStrictEqual(await hugget(), { fas: 'boss', gast: undefined, namn: 'Sjökungen', max: 3, kraft: 3 }, 'slutar man mitt i entrén är den kvar, lika pigg');
  assert.strictEqual((await entre()).hel, false, 'den korta när man vill ha mindre rörelse'); await s.emulateMedia({ reducedMotion: 'no-preference' }); assert.deepStrictEqual(await s.evaluate(() => [document.querySelectorAll('.boss-matare.syns i').length, document.querySelector('.boss-matare b').textContent]), [3, 'Sjökungen']);
  await dra(1); await s.evaluate(() => { window.__bat.slutaFiska(); }); assert.strictEqual((await hugget()).kraft, 2, 'lika trött som förut'); assert.strictEqual(await dra(2), 0); k = await kort(); assert.deepStrictEqual([k.band, k.h3], ['SAGOFISK!', 'Du fick Sjökungen!']);
  await valj('behall'); e = await S(); assert.deepStrictEqual([e.saga.sjokungen.antal, e.hink[0].sp, e.hink[0].boss, e.sagaNu], [1, 'sjokungen', undefined, { id: 'mankarpen', kraft: 2, fro: 'prov' }]);
  await s.evaluate(() => window.__kor(null, 2)); assert.deepStrictEqual(await s.evaluate(() => [!!window.Boss.nu && window.Boss.nu.saga, window.LIVE.aktiva.filter(e => e.typ.boss && e.typ.boss.saga).length]), [false, 0], 'en gång var, och sedan kan den vanliga bossen komma tillbaka'); await start(); assert.strictEqual(await s.evaluate(() => window.LIVE.aktiva.filter(e => e.typ.boss && e.typ.boss.saga).length), 0, 'även efter en omladdning');

  assert.deepStrictEqual(fel, []);
  console.log('Sagofiskarna fungerar.'); await br.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
