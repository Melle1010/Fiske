// De andra världarna (prototyp/varld.js och prototyp/varldar/<id>/).
//   node test/varldar.js                 allt
//   node test/varldar.js data [id]       bara innehållet: arter, områden, utrustning, bossar och bilder (några sekunder, ingen webbläsare)
//   node test/varldar.js resa            bara resan fram och tillbaka och det sparade spelet (behöver Playwright)
// En fil som börjar med "// PLATSHÅLLARE" är inte klar än och hoppas över, men bara så länge världen har klar: false i varld.js.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8'), finns = f => fs.existsSync(path.join(rot, f));
const FILER = ['arter', 'karta', 'kustdata', 'utrustning', 'spon', 'batar', 'varianter', 'bossar', 'naturatlas', 'natur', 'faglar'], PREFIX = { nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_' };
const ANTAL = { nordamerika: { omr: 10, spon: 12, beten: 12, batar: 6 }, amazonas: { omr: 12, spon: 13, beten: 13, batar: 7 }, afrika: { omr: 14, spon: 14, beten: 14, batar: 8 }, korallhavet: { omr: 16, spon: 16, beten: 16, batar: 9 } };
const val = process.argv[2] || 'allt', bara = process.argv[3];

function starta(filer, varld) {      // kör spelets datafiler utan webbläsare, i Norden eller i en annan värld
  const window = {}, ctx = vm.createContext({ window, console, addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, Event: class {} }); window.dispatchEvent = () => {}; ctx.VARLD = null;
  vm.runInContext(las('varld.js').replace("const nu = hitta(", `const nu = ${JSON.stringify(varld || '')} ? hitta('${varld}') : hitta(`), ctx); ctx.VARLD = window.VARLD;
  if (varld) { for (const f of FILER) vm.runInContext(las(`varldar/${varld}/${f}.js`), ctx, { filename: f }); window.VARLD.klar(); }
  for (const f of filer) vm.runInContext(las(f), ctx, { filename: f });
  return window;
}

function data() {
  const N = starta(['data.js', 'utrustning.js', 'saga.js']), fel = [], koll = (ok, text) => { if (!ok) fel.push(text); }, sedda = new Map();
  const ny = (id, var_) => { koll(!sedda.has(id), `${var_}: ${id} finns redan (${sedda.get(id)})`); sedda.set(id, var_); };
  for (const x of [...N.ARTER, ...N.Saga.FISKAR, ...N.UTRUSTNING.spon, ...N.UTRUSTNING.beten, ...N.UTRUSTNING.batar]) ny(x.id, 'Norden');
  const latin = new Map(N.ARTER.map(a => [a.latin.toLowerCase(), 'Norden']));
  for (const v of N.VARLD.LISTA.slice(1)) {
    if (bara && v.id !== bara) continue; if (!finns(`varldar/${v.id}`)) { console.log(`${v.id}: inte här än`); koll(!v.klar, `${v.id} är klar i varld.js men finns inte`); continue; }
    const id = v.id, p = PREFIX[id], n = ANTAL[id], halv = new Set(FILER.filter(f => las(`varldar/${id}/${f}.js`).startsWith('// PLATSHÅLLARE')));
    if (halv.size) { koll(!v.klar, `${id} är klar i varld.js men har platshållare: ${[...halv]}`); console.log(`${id}: inte klart än: ${[...halv].join(', ')}`); }
    const W = starta(['data.js', 'karta.js', 'utrustning.js', 'saga.js', 'dygn.js'].filter(f => f !== 'karta.js'), id), D = W.VARLD.data, F = (ok, text) => koll(ok, `${id}: ${text}`), har = f => !halv.has(f), bild = f => F(finns(f), `bilden ${f} saknas`);
    const OM = D.omraden.map(o => o.id), ART = new Set(D.arter.map(a => a.id)), eget = `img/varldar/${id}/`;
    F(OM.length === n.omr, `${OM.length} områden i stället för ${n.omr}`);
    if (har('arter')) {
      F(D.arter.length === v.arter, `${D.arter.length} arter i stället för ${v.arter}`); F(D.saga.length === 10, 'ska ha tio sagofiskar');
      D.arter.forEach((a, i) => {
        ny(a.id, id); F(a.id.startsWith(p), `${a.id} ska börja på ${p}`); F(a.nr === i + 1, `${a.id} har nr ${a.nr}`); F('vosml'.includes(a.r) && a.r.length === 1, `${a.id} har r ${a.r}`);
        F(a.namn && a.latin && a.vatten && a.ar > .3 && a.min > 0 && a.max > a.min, `${a.id} saknar något`); F(a.namn[0] === a.namn[0].toUpperCase() && a.namn.length <= 26, `namnet ${a.namn}`);
        const l = a.latin.toLowerCase(); F(!latin.has(l), `${a.latin} finns redan i ${latin.get(l)}`); latin.set(l, id); bild(a.img); F(a.img.startsWith(eget), `${a.id}: bilden ligger fel`);
      });
      const namn = D.arter.map(a => a.namn.toLowerCase()); F(new Set(namn).size === namn.length, 'två arter heter likadant: ' + namn.filter((x, i) => namn.indexOf(x) !== i));
      for (const s of D.saga) { ny(s.id, id); F(s.id.startsWith(p) && s.min && s.max > s.min && s.langd && s.tjock && s.oga && s.img && s.bild, `sagofisken ${s.id} saknar något`); bild(s.img); bild(s.bild); }
      const nagonstans = new Set();
      for (const o of OM) { const T = D.fiskar[o]; F(T && Object.keys(T).length >= 10, `${o} har för få arter`); for (const a in T || {}) { F(ART.has(a), `${o}: ${a} finns inte`); F('vosml'.includes(T[a]) && T[a].length === 1, `${o}: ${a} är ${T[a]}`); nagonstans.add(a); } F(Object.values(T || {}).filter(r => r === 'v').length >= 3, `${o} har för få vanliga`); }
      for (const o in D.fiskar) F(OM.includes(o), `fiskar för ${o}, som inte finns`); for (const a of ART) F(nagonstans.has(a), `${a} finns inte i något område`);
      const tid = Object.values(D.tider).flatMap(t => t.split(' ').filter(Boolean)); F(Object.keys(D.tider).join() === 'natt,skymning,dag', 'tider ska ha natt, skymning och dag'); F(new Set(tid).size === tid.length && tid.length === ART.size && tid.every(a => ART.has(a)), 'tider ska ha varje art precis en gång');
    }
    if (har('karta')) {
      D.omraden.forEach((o, i) => {
        F(o.nr === i + 1 && o.namn && o.vatten && o.beskrivning && /^#[0-9a-f]{6}$/.test(o.nyans) && o.varde >= 1 && o.kuster >= 1, `området ${o.id} saknar något`);
        if (i) { const l = o.lasUpp || {}; F(OM.slice(0, i).includes(l.fran) && l.arter > 0 && l.kr > 0 && o.passage, `området ${o.id}: lasUpp`); if (l.bat && har('batar')) F(D.batar.some(b => b.id === l.bat), `${o.id}: båten ${l.bat} finns inte`); }
      });
      F(D.start && D.bryggor.length === 2 && D.bryggor.filter(b => b.sista).length === (id === 'korallhavet' ? 0 : 1), 'start eller bryggor'); for (const b of ['karta.png', 'terrang.png', 'vatten.png', 'nyans.png', 'omraden.png']) bild(eget + b);
    }
    if (har('kustdata')) for (const o of OM) { F((D.kustdata[o] || []).length >= 1, `${o} har inga stränder i kustdata`); F((D.gulddata[o] || []).length >= 1, `${o} har inga i gulddata`); F((D.bossplatser[o] || '').split(' ').length >= 5, `${o} har för få bossplatser`); }
    for (const [fil, typ] of [['utrustning', 'spon'], ['utrustning', 'beten'], ['batar', 'batar']]) if (har(fil)) {
      const L = D[typ]; F(L.length === n[typ], `${L.length} ${typ} i stället för ${n[typ]}`); F(L[0].pris === 0, `${typ}: den första ska vara gratis`);
      L.forEach((x, i) => { ny(x.id, id); F(x.id.startsWith(p) && x.namn && x.text, `${typ} ${x.id} saknar något`); if (i) F(x.pris > L[i - 1].pris && (typ === 'batar' ? x.fart > L[i - 1].fart : x.sallsynt > L[i - 1].sallsynt && x.storlek > L[i - 1].storlek && x.napp < L[i - 1].napp), `${typ} ${x.id} är inte bättre och dyrare än den före`);
        if (typ === 'spon') { bild(`${eget}spon/${x.id}.webp`); for (const k of ['siktar', 'kastar', 'vantar', 'drillar']) bild(`${eget}gubbe/spo/${x.id}-${k}.webp`); } else if (typ === 'beten') bild(`${eget}beten/${x.id}.webp`); else bild(x.bild); });
    }
    if (har('bossar')) {
      const B = Object.entries(D.bossar); F(B.length >= 3, 'för få bossar'); for (const [b, x] of B) { ny(b, id); F(b.startsWith(p) && ART.has(x.art) && x.en.length === 3 && ['eld', 'is', 'blixt'].includes(x.element) && [x.omrade, ...x.fler].every(o => OM.includes(o)), `bossen ${b}`); for (const k of ['', '-2', '-3']) bild(x.bild.replace('.webp', k + '.webp')); }
      F(OM.every(o => D.pokaler[o] && ART.has(D.pokaler[o][0]) && D.fiskar[o][D.pokaler[o][0]] && /^#[0-9a-f]{6}$/.test(D.pokaler[o][1])), 'varje område ska ha en pokal med en fisk som finns där');
    }
    if (har('varianter')) {
      const K = Object.values(D.varianter).flatMap(g => Object.keys(g)); F(D.varianter.look && D.varianter.look.norrsken, 'norrsken finns bara i Norden, byt ut det'); F(K.length >= 6, 'för få egna varianter');
      for (const g in D.varianter) for (const [k, x] of Object.entries(D.varianter[g])) F(x.n && x.klass, `varianten ${g} ${k} saknar namn eller klass`);
    }
    if (![...halv].length) { bild(eget + 'kort.webp'); for (const o of OM) { bild(`${eget}sjo/${o}.webp`); bild(`${eget}pokal/${o}.webp`); } }
  }
  assert(!fel.length, `${fel.length} fel:\n  ` + fel.slice(0, 40).join('\n  ')); console.log('✓ innehållet');
}

// Ett sparat spel från i dag ska vara exakt likadant efter en resa till en annan värld och tillbaka, och varje värld ska ha sina egna pengar och saker
async function resa() {
  const http = require('http'), { chromium } = require('playwright'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
  let trasig = null;      // filen som inte går att hämta
  const server = http.createServer((q, s) => { const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; let d; if (fil === trasig) { s.writeHead(503); s.end(); return; } try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } if (fil === 'varld.js') d = String(d).replace(/klar: false/g, 'klar: true'); s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); }); await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await wb.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 860 } }), s = await c.newPage(), sidfel = []; await require('./utan-slump.js')(s);
  s.on('pageerror', e => sidfel.push(e.stack)); await s.routeWebSocket(/.*/, () => {}); await s.route(/^https:/, r => r.abort());
  const start = async () => { await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.RESA && window.PROFIL && window.__bat && window.__bat.klar); }, sparat = () => s.evaluate(() => { SPEL.spara(); return JSON.parse(localStorage.getItem('fiske-prototyp-v1')); });
  try {
    await start();
    // Norden: sälj hinken, köp ett spö, lite av varje, och pengar till biljetten
    await s.evaluate(() => { const S = SPEL.S; Object.assign(S, { pengar: 1234567, totKg: 88, omraden: Object.fromEntries(OMRADEN.slice(1).map(o => [o.id, 1])), torka: 3, pokaler: { hemsjon: 5 }, handlare: { poang: 97.5, niva: 2, sedd: 2 } }); for (const a of ARTER.slice(0, 101)) S.idx[a.id] = { antal: 2, tyngst: 1, bast: 50, forst: 1, storlek: { normal: 2 }, look: { vanlig: 2 }, orig: { vanlig: 2 }, bastF: null }; S.hink.push({ uid: 7, sp: 'abborre', storlek: 'stor', look: 'mork', orig: 'vild', kg: 1.2, pris: 80, t: 1 }); utrustning.kop('glasfiber'); SPEL.spara(); location.reload(); });
    await s.waitForTimeout(500); await s.waitForFunction(() => window.RESA && window.__bat && window.__bat.klar); const fore = await sparat(), level = await s.evaluate(() => PROFIL.level);
    assert(fore.pengar === 1234567 - await s.evaluate(() => UTRUSTNING.spon[1].pris) && !fore.varldar && !fore.varld, 'i Norden ser det sparade spelet ut som förut');
    assert.strictEqual(await s.evaluate(() => { document.querySelector('#flikar [data-v=index]').click(); const d = getComputedStyle(document.getElementById('idxVarldar')).display; document.querySelector('#flikar [data-v=bat]').click(); return d; }), 'none', 'världarna tar ingen plats i indexet förrän man har varit i två');
    // köp biljetten på kortet
    await s.evaluate(() => { RESA.visa(); document.querySelector('.resa-kort [data-kop]').click(); }); await s.waitForFunction(() => window.VARLD && VARLD.id === 'nordamerika' && window.RESA && window.__bat && __bat.klar, null, { timeout: 20000 });
    let u = await s.evaluate(() => ({ kr: SPEL.S.pengar, hink: SPEL.S.hink.length, arter: Object.keys(SPEL.S.idx).length, spo: utrustning.spo().id, level: PROFIL.level, antal: ARTER.length, namn: SPEL.S.profil.namn }));
    assert(u.kr === 0 && u.hink === 0 && u.arter === 0 && u.spo.startsWith('na_'), 'en ny värld börjar från noll: ' + JSON.stringify(u)); assert(u.level === level, `leveln följer med (${level}, ${u.level})`); assert(u.namn === fore.profil.namn, 'namnet följer med');
    assert.deepStrictEqual(await s.evaluate(() => { const h = { ...Bytesregler.handlare(SPEL.S) }; SPEL.S.handlare = { poang: 31, niva: 1, sedd: 1 }; return h; }), { poang: 0, niva: 0, sedd: 0 }, 'fiskhandlaren börjar om i en ny värld');
    await s.evaluate(() => { SPEL.S.pengar = 777; SPEL.S.idx[ARTER[0].id] = { antal: 1, tyngst: 1, bast: 50, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null }; SPEL.spara(); });
    const borta = await sparat(); assert(borta.varld === 'nordamerika' && borta.pengar === fore.pengar - 1e6 && borta.idx.abborre && borta.varldar.nordamerika.pengar === 777 && borta.handlare.niva === 2 && borta.varldar.nordamerika.handlare.niva === 1, 'Norden ligger kvar överst i det sparade spelet');
    // en gammal version av spelet, som inte känner till världarna, ska kunna läsa samma sparade spel: allt från Norden ligger där det alltid har legat
    for (const k of Object.keys(fore)) if (!['pengar', 'profil', 'varldsinfo', 'biljetter', 'akvTid', 'akvKassa', 'akvTjanat', 'batPlats', 'batUpp', 'batMott'].includes(k)) assert.deepStrictEqual(borta[k], fore[k], `${k} ska vara orört`);
    await s.waitForSelector('.resa-fest button'); await s.click('.resa-fest button');
    // indexet visar båda världarna, sedan hem igen
    await s.click('#flikar [data-v=index]'); assert((await s.$$('#idxVarldar button')).length === 2, 'en knapp per värld i indexet'); await s.click('#flikar [data-v=bat]');
    await s.evaluate(() => { RESA.visa(); document.querySelector('.resa-kort [data-res=norden]').click(); }); await s.waitForFunction(() => window.VARLD && VARLD.id === 'norden' && window.RESA && window.__bat && __bat.klar, null, { timeout: 20000 });
    const hem = await sparat(); assert(!hem.varld || hem.varld === 'norden'); assert(hem.pengar === fore.pengar - 1e6 && hem.varldar.nordamerika.pengar === 777, 'pengarna i varje värld');
    for (const k of ['hink', 'idx', 'kombo', 'utr', 'omraden', 'pokaler', 'totKg', 'torka', 'uid', 'handlare']) assert.deepStrictEqual(hem[k], fore[k], `${k} efter resan`);
    u = await s.evaluate(() => ({ level: PROFIL.level, spo: utrustning.spo().id })); assert(u.spo === 'glasfiber' && u.level >= level, 'level och spö hemma igen');
    // dåligt nät: kommer en av världens filer inte fram åker man inte, och fattas den när spelet startar får det inte fortsätta med Nordens listor (alla pokaler på en gång)
    const framme = id => s.waitForFunction(id => window.VARLD && VARLD.id === id && window.RESA && window.__bat && __bat.klar, id, { timeout: 30000 }), eget = x => { const { akvTid, akvKassa, batPlats, ...r } = x.varldar.nordamerika; return r; };
    trasig = 'varldar/nordamerika/arter.js'; await s.evaluate(() => RESA.res('nordamerika')); assert.deepStrictEqual(await s.evaluate(() => [VARLD.id, SPARNING.last, !!document.querySelector('.resa-tacke')]), ['norden', false, false], 'man stannar kvar när nätet är borta');
    trasig = null; await s.evaluate(() => { RESA.res('nordamerika'); }); await framme('nordamerika'); const bra = await sparat(), lev = await s.evaluate(() => PROFIL.level);
    trasig = 'varldar/nordamerika/arter.js'; await s.reload(); assert(await s.evaluate(() => !window.SPEL && !!document.querySelector('.resa-tacke')), 'spelet startar inte utan världens filer');
    await framme('norden'); const nod = await sparat(); assert.deepStrictEqual(eget(nod), eget(bra), 'det i Nordamerika är orört'); for (const k of ['pengar', 'hink', 'idx', 'utr', 'omraden', 'pokaler']) assert.deepStrictEqual(nod[k], bra[k], `${k} när man kom hem utan nät`); assert.strictEqual(await s.evaluate(() => PROFIL.level), lev);
    trasig = null; await s.evaluate(() => { RESA.res('nordamerika'); }); await framme('nordamerika'); assert.deepStrictEqual(eget(await sparat()), eget(bra), 'och finns där när man åker tillbaka');
    // den andra världens sida i indexet när dess filer inte går att hämta: rätt antal ändå, och ett nytt tryck på namnet försöker igen
    await s.evaluate(() => { const V = SPEL.S.varldar, n = V.norden; V.norden = { ...n, idx: { ...n.idx, gadda: { ...n.idx.gadda, tyngst: 31 } } }; RESA.res('norden'); }); await framme('norden'); trasig = 'varldar/nordamerika/arter.js';
    const sidan = () => s.evaluate(() => [document.getElementById('idxTal').textContent, document.querySelectorAll('#idxGrid .ruta').length, /gick inte/.test(document.getElementById('idxGrid').textContent)]);
    await s.click('#flikar [data-v=index]'); await s.click('#idxVarldar [data-varld=nordamerika]'); await s.waitForFunction(() => /gick inte/.test(document.getElementById('idxGrid').textContent), null, { timeout: 5000 }); assert.deepStrictEqual(await sidan(), ['1 av 156 arter', 0, true]);
    trasig = null; await s.click('#idxVarldar [data-varld=nordamerika]'); await s.waitForFunction(() => document.querySelectorAll('#idxGrid .ruta').length === 156, null, { timeout: 5000 }); assert.deepStrictEqual(await sidan(), ['1 av 156 arter', 156, false]); await s.click('#flikar [data-v=bat]');
    // rekordfisken på båten är den tyngsta från alla världar, var man än är
    assert.strictEqual(await s.evaluate(() => BATSTIL.rekord()), 'gadda'); const tyngst = await s.evaluate(() => { const I = SPEL.S.varldar.nordamerika.idx, e = I[Object.keys(I)[0]], fore = e.tyngst; e.tyngst = 99; const id = BATSTIL.rekord(); e.tyngst = fore; return id; }); assert(tyngst.startsWith('na_'), tyngst);
    assert(await s.evaluate(async id => { const g = await BATSAKER.byggSak('rekord', id, UTRUSTNING.batar[0], BATSTIL.rena({})); return !!g && VARLD.LISTA.some(v => v.tecken === 'na') && (await VARLD.hamta('nordamerika')).arter.some(a => a.id === id); }, tyngst), 'och går att bygga i 3D');
    await s.evaluate(() => RESA.res('nordamerika')); await framme('nordamerika'); assert.strictEqual(await s.evaluate(() => BATSTIL.rekord()), 'gadda');
    // otursskyddet räknar kast, inte fiskar
    assert.deepStrictEqual(await s.evaluate(() => { const S = SPEL.S, a = ARTER[0].id; S.torka = 5; const ut = []; for (let i = 0; i < 3; i++) SPEL.geFisk({ sp: a, storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); ut.push(S.torka); SPEL.geFisk({ sp: ARTER[5].id, storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); ut.push(S.torka); return ut; }), [5, 0]);
    // en stor värld: 199 av 200 arter är inte 100 %
    await s.goto(`http://localhost:${server.address().port}/?varld=amazonas`); await framme('amazonas'); assert.deepStrictEqual(await s.evaluate(() => { const visar = n => { SPEL.S.idx = Object.fromEntries(ARTER.slice(0, n).map(a => [a.id, { antal: 1, tyngst: 1, bast: 5, forst: 1, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null }])); SPEL.ritaAllt(); return document.getElementById('idxPct').textContent; }; document.querySelector('#flikar [data-v=index]').click(); return [visar(0), visar(199), visar(200)]; }), ['0 %', '99 %', '100 %'], 'procenten i indexet');
    assert(!sidfel.length, 'fel på sidan:\n' + sidfel.join('\n')); console.log('✓ resan och det sparade spelet');
  } finally { await wb.close(); server.close(); }
}
(async () => { if (val !== 'resa') data(); if (val !== 'data') { if (['nordamerika', 'amazonas'].every(v => finns(`varldar/${v}`))) await resa(); else console.log('resan: provas när Nordamerika och Amazonas finns'); } })().catch(e => { console.error(e.message || e); process.exit(1); });
