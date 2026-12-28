// Fiskhandlaren och knappen Byte: värdet stämmer i snitt men är ibland sämre, knappen går alltid att trycka på, bytet är sparat direkt, animationerna går att hoppa över och allt ryms på alla skärmar. Kör: node test/byte.js   (behöver Playwright, ca 3 min)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const SPAR = { pengar: 7480, hink: [], idx: {}, kombo: {}, uid: 5, omraden: { skogstjarnen: 1, storsjon: 1 }, utr: { ager: ['bambu', 'glasfiber', 'mask', 'traeka'], spo: 'glasfiber', bete: 'mask', bat: 'traeka' } };
const ARTER = ['gadda', 'abborre', 'mort', 'gos', 'braxen', 'id', 'lake', 'sik', 'nors', 'gars', 'sutare', 'ruda'], fel = [];
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(antal, w = 390, h = 844, spar = SPAR) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify(spar)); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.LIVE && window.UPPLASNING && window.UPPLASNING.sparrar.length && window.Byte, null, { timeout: 60000 });
    await s.evaluate(([antal, ARTER]) => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; for (let i = 0; i < antal; i++) SPEL.geFisk({ sp: ARTER[i % 12], storlek: 'normal', look: i % 5 ? 'vanlig' : 'silvrig', orig: 'vanlig' }); }, [antal, ARTER]);
    await s.click('#flikar [data-v=hinken]'); return s;
  }
  const hinken = s => s.evaluate(() => SPEL.S.hink.map(f => ({ uid: f.uid, pris: f.pris, byte: f.byte })));
  const kortet = (s, o) => s.waitForSelector('#lager .knappar', { timeout: 30000, ...o });
  const kor = {
    // tusentals byten: rätt värde i snitt men ibland sämre, det går alltid med två fiskar, och ingen kedja uppåt
    async regler() {
      const s = await oppna(0), m = await s.evaluate(() => {
        const F = Fiske, S = SPEL.S, T = F.tabeller, R = Bytesregler, alla = Object.keys(SPEL.SP), fel = [], v = a => a[Math.random() * a.length | 0], infall = {}, humor = {}, vila = [0, 0, 0], nivaer = [0, 0, 0, 0, 0, 0, 0], tur = { fynd: [0, 0, 0], skatt: [0, 0, 0] }, legend = [0, 0, 0, 0, 0, 0, 0]; let gjorda = 0, samre = 0, egna = 0, nyaArter = 0;
        const spara = localStorage.setItem; Storage.prototype.setItem = () => {};      // sparandet provas i sparat()
        const fisk = () => { const vanlig = Math.random() < .7; return F.skapaFisk(v(alla.filter(id => !SPEL.SP[id].saga)), vanlig ? 'normal' : v(T.STORLEK).id, vanlig ? 'vanlig' : v(T.UTSEENDE).id, vanlig ? 'vanlig' : v(T.URSPRUNG).id); };
        for (let k = 0; k < 1500; k++) {
          S.omraden = {}; for (const o of OMRADEN) if (Math.random() < k / 1500) S.omraden[o.id] = 1;
          const oppna = new Set(OMRADEN.filter(o => UPPLASNING.upplast(o.id)).flatMap(o => Object.keys(o.arter)));
          S.hink = Array.from({ length: 1 + Math.random() * 40 | 0 }, () => { const f = fisk(); if (Math.random() < .2) f.byte = 1; if (Math.random() < .03) f.boss = 1; return f; }); S.bytesTid = 0; S.handlare = { poang: 0, niva: k % 5, sedd: k % 5 };
          const fore = S.hink.slice(), far = fore.filter(f => !f.boss), level = PROFIL.level, pokalerFore = Samlingar.bonusar().length, byte = Byte.gor();
          if (!byte) { if (far.length >= 2 || S.hink.length !== fore.length) fel.push('inget byte'); continue; }
          const { tagna, ny, kvot, tur: t } = byte, summa = tagna.reduce((a, f) => a + f.pris, 0), kvar = new Set(S.hink.map(f => f.uid)), n = F.niva(ny), fina = tagna.filter(f => F.niva(f) >= 5).length; gjorda++; if (ny.pris < summa) samre++; if (tagna.some(f => f.byte)) egna++; nivaer[n]++; if (t) { const q = tur[t]; q[0]++; q[1] += n > Math.max(...tagna.map(F.niva)); q[2] += n; if (kvot < 1.5) fel.push('ett fynd som inte är något fynd'); }
          infall[byte.infall] = (infall[byte.infall] || 0) + 1; humor[byte.humor.id] = (humor[byte.humor.id] || 0) + 1;
          // priset är detsamma med och utan pokaler och köpt utrustning, och bara en ny art gör fisken mer värd (och lite till när den smälter ihop med dem)
          const { pokal, utrustning, forsta, ihop } = byte.bonusar; let ska = Math.max(1, Math.round(summa * kvot)); if (pokal) ska = Math.max(ska, pokal.utan + 1); if (utrustning) ska = Math.max(ska, utrustning.utan + 1); if (forsta) ska *= 2; if (ihop) ska = Math.max(ska + 1, Math.round(ska + pokal.utan * .03));
          if (ny.pris !== ska || kvot < .25 || kvot > 10 || !!forsta !== byte.nya.art || !!ihop !== !!(pokal && forsta) || !!pokal !== pokalerFore > 0 || !utrustning || 'pokal' in ny || 'utrustning' in ny || 'forsta' in ny || 'ihop' in ny || ny.handlarpris !== (forsta ? forsta.utan : undefined)) fel.push(`värd ${ny.pris} mot ${summa}: ${JSON.stringify(byte.bonusar)}`); if (forsta) nyaArter++;
          if (tagna.length < 2 || tagna.length > R.MAX || new Set(tagna).size !== tagna.length || tagna.some(f => f.boss || !fore.includes(f))) fel.push('tog fel fisk');
          if (fina > 1 && far.filter(f => F.niva(f) < 5).length) fel.push('mer än en legendarisk');
          const lang = R.vila(summa, F.PER_MINUT(level)); if (S.bytesVila !== lang || lang < 20e3 || lang > 120e3) fel.push('vilan: ' + S.bytesVila); vila[lang <= 20e3 ? 0 : lang < 120e3 ? 1 : 2]++;
          if (tagna.some(f => kvar.has(f.uid)) || S.hink.length !== fore.length - tagna.length + 1 || S.hink[0] !== ny || fore.some(f => !tagna.includes(f) && !kvar.has(f.uid))) fel.push('fel i hinken');
          if (!oppna.has(ny.sp) || SPEL.SP[ny.sp].saga || [[T.STORLEK, ny.storlek], [T.UTSEENDE, ny.look], [T.URSPRUNG, ny.orig]].some(([l, id]) => l.find(x => x.id === id).chans)) fel.push('fel art eller variant: ' + JSON.stringify(ny));
          if (!(ny.kg > 0) || !ny.byte || !R.tar(ny, Byte.hjalp) || Byte.gor()) fel.push('byter direkt igen eller vill inte ha sin egen fisk');
        }
        // snittet: lika mycket med två fiskar, 10 % mer med åtta och 20 % mer med en full hink. Oftast tar han många
        const snitt = {}, andel = [], utan = n => { const l = []; while (l.length < n) { const f = fisk(); if (F.niva(f) < 5) l.push(f); } return l; };
        for (const n of [2, 8, 24, 60]) { let sum = 0; for (let i = 0; i < 240; i++) { const l = utan(n); for (let j = 0; j < 50; j++) { const x = R.valj(l, Byte.hjalp); sum += x.kvot / 12000; if (n === 24) andel.push(x.tagna.length / n); } } snitt[n] = sum; }
        // nivåerna: varje nivå ger lite mer i snitt och färre dåliga byten, men med två fiskar är det nästan jämnt
        const niva = R.NIVAER.map((_, n) => { const ut = []; for (const antal of [2, 24]) { let sum = 0, daligt = 0; for (let i = 0; i < 40000; i++) { const x = R.utfall(R.HUMOR[i % R.HUMOR.length].utfall, antal, n).kvot; sum += x / 40000; if (x < .9) daligt++; } ut.push(sum, daligt / 40000); } return [...ut, R.paslag(24, n)]; });
        // en legendarisk och lite småfisk: oftast en legendarisk tillbaka, någon gång ännu finare
        const allt = R.utbud(OMRADEN, SPEL.SP, T, F.niva), stor = () => { for (;;) { const f = fisk(); if (F.niva(f) === 5) return f; } };
        for (let i = 0; i < 900; i++) { const l = [stor(), ...utan(4)], x = R.fisk(l, R.utfall(R.VARSAMT, 8), allt, Byte.hjalp); legend[F.niva(x)]++; }
        // kedjan: byter man samma fina fisk om och om igen med lite småfisk blir den inte dyrare, och inte finare heller
        const mort = () => F.skapaFisk('mort', 'normal', 'vanlig', 'vanlig'), kedja = { slut: 0, finare: 0, lika: 0 };
        for (let i = 0; i < 200; i++) { const f = stor(); f.byte = 1; f.pris = 10000; let l = [f], pris = 0; for (let j = 0; j < 20; j++) { l.push(mort(), mort()); const x = R.valj(l, Byte.hjalp, 4); if (!x.tagna.includes(l.find(q => q.byte))) continue; const ny = R.fisk(x.tagna, x, allt, Byte.hjalp, 1.6); if (F.niva(ny) > Math.max(...x.tagna.map(F.niva))) kedja.finare++; else kedja.lika++; l = [...l.filter(q => !x.tagna.includes(q)), Object.assign(F.skapaFisk(ny.sp, ny.storlek, ny.look, ny.orig), { pris: ny.pris, byte: 1 })]; pris = ny.pris; } kedja.slut += (pris || 10000) / 200; }
        // med alla pokaler: hans egen fisk byts om och om igen med lite småfisk. Lades pokalerna på en gång till varje gång skulle den bli 1,4 gånger dyrare per byte
        for (const a of ARTER) S.idx[a.id] ||= { antal: 1, tyngst: 1e6, bast: 1e12, forst: 1, storlek: {}, look: {}, orig: {} }; S.pokaler = Object.fromEntries(Samlingar.SJOAR.map((o, i) => [o.id, i + 1])); for (const o of OMRADEN) S.omraden[o.id] = 1;
        let stegring = 0; for (let i = 0; i < 60; i++) { let f = Object.assign(mort(), { pris: 10000 }); for (let j = 0; j < 12; j++) { S.hink = [f, mort()]; S.bytesTid = 0; S.handlare = { poang: 300, niva: 4, sedd: 4 }; f = Byte.gor().ny; } stegring += Math.log(f.pris / 10000) / 12 / 60; } stegring = Math.exp(stegring);
        // och när varje ny fisk är en ny art: den är värd dubbelt, men räknades det med när han tar tillbaka den skulle kedjan bli nästan dubbelt så dyr per byte
        let nyKedja = 0, saknas = 0; for (let i = 0; i < 60; i++) { let f = Object.assign(mort(), { pris: 10000 }); for (let j = 0; j < 12; j++) { S.idx = {}; S.hink = [f, mort()]; S.bytesTid = 0; S.handlare = { poang: 300, niva: 4, sedd: 4 }; f = Byte.gor().ny; if (!f.handlarpris) saknas++; } nyKedja += Math.log(f.handlarpris / 10000) / 12 / 60; } nyKedja = Math.exp(nyKedja);
        const egen = [0, .5, 1].map(ny => { let sum = 0; for (let i = 0; i < 40000; i++) sum += R.utfall(R.HUMOR[i % 7].utfall, 24, 0, ny).kvot / 40000; return sum; });
        // turen, efter hur många fiskar man har, hur nya de är och hur högt han har kommit: ungefär vart tionde byte ett fynd och vart hundrade en skatt
        const ofta = (antal, niva, ny) => { const m = { fynd: 0, skatt: 0 }; for (let i = 0; i < 120000; i++) { let k = i % 100; const x = R.utfall(R.HUMOR.find(h => (k -= h.vikt) < 0).utfall, antal, niva, ny); if (x.tur) m[x.tur] += 100 / 120000; } return [m.fynd, m.skatt]; };
        const turen = { full: ofta(10, 0, 1), tva: ofta(2, 0, 1), egna: ofta(10, 0, 0), kung: ofta(10, 4, 1) };
        // en vanlig hink: ett fynd är minst sällsynt, och en skatt är legendarisk om värdet räcker till det
        const hink = Array.from({ length: 12 }, () => F.skapaFisk('gadda', 'normal', 'vanlig', 'vanlig')), far = { fynd: [0, 0, 0, 0, 0, 0, 0], skatt: [0, 0, 0, 0, 0, 0, 0] }; for (const t in far) for (let i = 0; i < 300; i++) far[t][F.niva(R.fisk(hink, { kvot: t === 'fynd' ? 2.1 : 7, tur: t }, allt, Byte.hjalp))]++;
        andel.sort((a, b) => a - b); return { tur, turen, far, egna, kedja, egen,  fel: [...new Set(fel)].slice(0, 5), nyaArter, stegring, nyKedja, saknas, gjorda, samre: samre / gjorda, snitt, niva, paslag: [2, 8, 24, 60].map(n => R.paslag(n)), median: andel[andel.length >> 1], infall, humor, vila, nivaer, legend, vill: [R.INFALL.length, R.HUMOR.length] };
      });
      assert.deepStrictEqual(m.fel, []); assert(m.nyaArter > 50 && m.stegring < 1, 'med pokaler: ' + JSON.stringify([m.nyaArter, m.stegring])); assert(m.nyKedja < 1 && !m.saknas, 'nya arter i kedja: ' + JSON.stringify([m.nyKedja, m.saknas])); assert(m.gjorda > 1200 && m.samre > .2 && m.samre < .5, JSON.stringify(m)); assert.deepStrictEqual(m.paslag.map(x => +x.toFixed(3)), [.04, .13, .22, .22]); Object.values(m.snitt).forEach((x, i) => assert(Math.abs(x - 1 - m.paslag[i]) < .04, 'snittet: ' + JSON.stringify(m.snitt)));
      m.niva.forEach(([tva, , full, daligt, mal], n) => assert(tva > .99 && tva < 1.09 && Math.abs(full - 1 - mal) < .025 && (!n || full > m.niva[n - 1][2] && daligt < m.niva[n - 1][3]) && full < 1.4, `nivå ${n}: ${m.niva[n]}`));
      assert(m.egna > 500 && m.kedja.slut < 10000 && m.kedja.finare < m.kedja.lika * .02 && [.9, 1.06, 1.22].every((x, i) => Math.abs(m.egen[i] - x) < .025), 'kedjan: ' + JSON.stringify([m.egna, m.kedja, m.egen]));
      const nara = ([a, b], x, y) => Math.abs(a - x) < x * .12 + .01 && Math.abs(b - y) < y * .25 + .01; assert(nara(m.turen.full, 10, 1) && nara(m.turen.tva, 5, .5) && nara(m.turen.egna, 0, 0) && nara(m.turen.kung, 14, 1.4), 'turen: ' + JSON.stringify(m.turen));
      assert(m.tur.fynd[0] > 80 && m.tur.fynd[1] > m.tur.fynd[0] * .4 && m.far.fynd[0] + m.far.fynd[1] === 0 && m.far.skatt[5] + m.far.skatt[6] > 295, 'fynden: ' + JSON.stringify([m.tur, m.far]));
      assert(m.median > .5, 'oftast många: ' + m.median); assert(Object.keys(m.infall).length === m.vill[0] && Object.keys(m.humor).length === m.vill[1], 'alla sätt används: ' + JSON.stringify([m.infall, m.humor])); assert(m.legend[5] > m.legend.reduce((a, b) => a + b, 0) * .75 && m.legend[6] > 5, 'legendarisk mot legendarisk: ' + m.legend); console.log('  byten:', JSON.stringify(m));
    },
    // knappen är grå bara medan han vilar, och då räknar den ner. Går det inte att byta av något annat skäl säger han varför, och då ändras ingenting
    async knappen() {
      const s = await oppna(0), ge = f => s.evaluate(f => { SPEL.geFisk({ sp: 'abborre', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); Object.assign(SPEL.S.hink[0], f); SPEL.ritaHink(); }, f || {});
      const nej = async (sort, passar) => {
        const fore = await s.evaluate(() => JSON.stringify([SPEL.S.hink, SPEL.S.pengar, SPEL.S.bytesTid, SPEL.S.idx])), svar = await s.evaluate(() => Bytesregler.nej(SPEL.S, Byte.hjalp)); assert.strictEqual(svar && svar.sort, sort); assert(!await s.evaluate(() => document.getElementById('byteKnapp').disabled), 'knappen är inte grå');
        await s.click('#byteKnapp'); await s.waitForFunction(() => document.querySelector('.bs-bubbla span')?.textContent); const text = await s.evaluate(() => document.querySelector('.bs-bubbla span').textContent); assert(passar.test(text), `${sort}: ${text}`);
        await s.waitForTimeout(100); await s.mouse.click(200, 500); await s.waitForTimeout(300); assert(await s.locator('.byte-scen').count(), 'det går inte att råka trycka bort texten direkt'); await s.waitForTimeout(700); assert(await s.evaluate(() => Fiske.upptagen)); await s.mouse.click(200, 500);
        await s.waitForSelector('.byte-scen', { state: 'detached', timeout: 3000 }); await s.waitForFunction(() => !Fiske.upptagen); assert.strictEqual(await s.locator('#lager .knappar').count(), 0); assert.strictEqual(await s.evaluate(() => JSON.stringify([SPEL.S.hink, SPEL.S.pengar, SPEL.S.bytesTid, SPEL.S.idx])), fore, 'inget har ändrats');
      };
      await nej('tom', /tom|Inga/); await ge(); await nej('en', /minst två|en till/); await ge({ boss: 'x' }); await nej('enkvar', /en till/); await s.evaluate(() => { SPEL.S.hink = SPEL.S.hink.filter(f => f.boss); }); await nej('fina', /fin/); await s.evaluate(() => { SPEL.S.hink = []; }); await ge({ byte: 1 }); await ge({ byte: 1 });
      assert.strictEqual(await s.evaluate(() => Bytesregler.nej(SPEL.S, Byte.hjalp)), null, 'han tar sina egna fiskar'); await s.evaluate(() => { SPEL.S.hink = []; SPEL.ritaHink(); });
      // gör man inget försvinner han av sig själv
      const t0 = Date.now(); await s.click('#byteKnapp'); await s.waitForSelector('.byte-scen'); await s.waitForSelector('.byte-scen', { state: 'detached', timeout: 15000 }); assert(Date.now() - t0 > 5000, 'man hinner läsa'); await s.waitForFunction(() => !Fiske.upptagen);
      // vilan: 20 sekunder för ett litet byte jämfört med vad spelaren brukar fånga, högst två minuter
      const vila = (kr, level) => s.evaluate(([kr, level]) => Bytesregler.vila(kr, Fiske.PER_MINUT(level)) / 1000, [kr, level]); assert.deepStrictEqual([await vila(1, 1), await vila(1e6, 1), await vila(1e6, 90)], [22, 120, 120]); assert(await vila(30, 60) < 23 && await vila(30, 10) > 35 && await vila(30, 1) > 80, 'samma fiskar är ett litet byte för den som är stark');
      // grå knapp med en timer, och sedan går den att trycka på igen av sig själv
      const laget = t => s.evaluate(t => { if (t !== undefined) { SPEL.S.bytesTid = Date.now() + t; SPEL.ritaHink(); } const b = document.getElementById('byteKnapp'); return [b.disabled, b.textContent]; }, t); await ge(); await ge();
      assert.deepStrictEqual(await laget(0), [true, 'Byte 2:00']); assert.deepStrictEqual(await laget(-60e3), [true, 'Byte 1:00']); assert.deepStrictEqual(await laget(-115.5e3), [true, 'Byte 0:05']); await s.waitForTimeout(1700); assert((await laget())[1] < 'Byte 0:05', 'den räknar ner');
      assert.strictEqual(await s.evaluate(() => { const n = SPEL.S.hink.length; Byte.oppna(); return Byte.gor() === null && SPEL.S.hink.length === n && !document.querySelector('.byte-scen') && !Byte.igang; }), true); await s.waitForFunction(() => !document.getElementById('byteKnapp').disabled, null, { timeout: 6000 }); assert.deepStrictEqual(await laget(), [false, 'Byte']);
      await s.evaluate(() => { SPEL.S.bytesVila = 35e3; }); assert.deepStrictEqual(await laget(0), [true, 'Byte 0:35']); assert.deepStrictEqual(await laget(-36e3), [false, 'Byte']);
      assert.deepStrictEqual(await laget(3600e3), [false, 'Byte'], 'en klocka som har ställts tillbaka låser inte'); await laget(-3600e3); await s.click('#byteKnapp'); await s.waitForSelector('.byte-scen'); assert.deepStrictEqual((await laget())[0], true, 'grå direkt efter bytet');
    },
    // allt han kan säga ryms i pratbubblan och på skärmen
    async repliker() {
      const s = await oppna(12); await s.waitForTimeout(500);
      const rakna = async (skarm, nej) => {
        await s.setViewportSize({ width: skarm[0], height: skarm[1] }); await s.evaluate(nej => { SPEL.S.bytesTid = 0; SPEL.S.hink = []; Byte.prova = { in: 'upp', hej: 'Hej!' }; for (let i = 0; i < (nej ? 1 : 12); i++) SPEL.geFisk({ sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); }, nej); await s.evaluate(() => { Byte.oppna(); }); await s.waitForFunction(() => window.Byte.scen);
        return s.evaluate(async nej => {
          const R = Bytesregler, namn = Object.values(SPEL.SP).filter(x => !x.saga).map(x => x.namn.split(' / ')[0]).sort((a, b) => b.length - a.length).slice(0, 6), S = l => ({ hink: l }), H = Byte.hjalp, f = x => ({ sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', ...x }), texter = new Set();
          if (nej) for (let i = 0; i < 60; i++) for (const l of [S([]), S([f()]), S([f(), f({ boss: 'x' })]), S([f({ boss: 'x' })])]) texter.add((R.nej(l, H) || { text: 'Hej!' }).text);
          else { for (const h of R.HUMOR) h.hej.forEach(t => texter.add(t)); for (const i of R.INFALL) for (const n of typeof i.text === 'function' ? namn : ['']) (n ? i.text([0], { namn: () => n }) : i.text).forEach(t => texter.add(t)); for (const g of Byte.GER) g[1].forEach(t => texter.add(t)); for (const n of R.NIVAER) n.hej.forEach(t => texter.add(t)); Byte.UPPTEXT.forEach(t => texter.add(t)); Byte.TURTEXT.forEach(t => texter.add(t)); for (const t of ['Oj, vad mycket fisk!', 'Är du också vaken?', 'Nej, inte den!', 'Vänta, den med!', 'Den där också!', 'Nej, men titta!', 'Oj! Vänta!']) texter.add(t); }
          const ut = [], M = Byte.scen.M; const flera = []; await document.fonts.ready;
          for (const t of texter) { Byte.scen.bubbla.getAnimations().forEach(a => a.cancel()); Byte.scen.skriv(t); const e = Byte.scen.bubbla.firstChild, r = e.getBoundingClientRect(), k = getComputedStyle(e), rader = Math.round((r.height - parseFloat(k.paddingTop) - parseFloat(k.paddingBottom)) / parseFloat(k.lineHeight)); if (r.left < 4 || r.right > innerWidth - 4 || r.top < 4 || e.scrollWidth > e.clientWidth + 1 || r.bottom > M.disk) ut.push([t, r.left | 0, r.top | 0, r.right | 0, r.bottom | 0]); if (rader > (nej && M.ligg ? 4 : nej || M.ligg ? 3 : 2)) flera.push([t, rader]); }
          return { antal: texter.size, ut, flera };
        }, nej);
      };
      for (const skarm of [[320, 568], [360, 640], [390, 844], [667, 330], [844, 390], [820, 1180], [1180, 820]]) for (const nej of [true, false]) {
        await s.evaluate(n => { SPEL.S.handlare = { poang: 0, niva: n, sedd: n }; }, nej || skarm[0] % 20 ? 0 : 4);      // kungens krona är högre, så då sitter bubblan högre upp
        const m = await rakna(skarm, nej); assert.deepStrictEqual(m.ut, [], `${skarm} ${nej}: utanför`); assert(m.antal > (nej ? 6 : 60)); assert.deepStrictEqual(m.flera, [], `${skarm} ${nej}: för många rader`);
        for (let i = 0; i < 60 && await s.evaluate(() => Fiske.upptagen); i++) { await s.evaluate(() => { const k = [...document.querySelectorAll('#lager .knappar .knapp')].find(x => /Behåll/.test(x.textContent)); if (k) k.click(); else dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }); await s.waitForTimeout(130); } assert(!await s.evaluate(() => Fiske.upptagen));
      }
    },
    // gör man inget spelas allt i rad, och sist kommer kortet. Bytet är sparat från första stund, och Behåll ändrar inget
    async sjalv() {
      const s = await oppna(9), fore = await hinken(s); await s.waitForTimeout(500); const t0 = Date.now(); await s.click('#byteKnapp'); const efter = await hinken(s); assert(efter.length < fore.length && efter[0].byte);
      const sparat = await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')).hink.map(f => f.uid)); assert.deepStrictEqual(sparat, efter.map(f => f.uid), 'sparat direkt');
      // skuggan av den nya fisken: börjar liten, växer mjukt och blir aldrig större än mellan händerna (den hoppade en gång till jättestor)
      await s.evaluate(() => { window.SKUGGA = []; const kolla = () => { const e = document.querySelector('.bs-ny'), l = document.querySelector('.bs-lada'); if (e && getComputedStyle(e).visibility !== 'hidden') SKUGGA.push([performance.now(), e.getBoundingClientRect().width / l.offsetWidth, +getComputedStyle(e).opacity]); requestAnimationFrame(kolla); }; kolla(); });
      await s.waitForSelector('.byte-scen'); assert(await s.evaluate(() => Fiske.upptagen)); await kortet(s);
      const sk = (await s.evaluate(() => SKUGGA)).filter(x => x[2] > .02), hopp = sk.filter((x, i) => i && (x[1] - sk[i - 1][1]) / Math.max(16, x[0] - sk[i - 1][0]) > .004); assert(sk.length > 9 && sk[0][1] < .5 && Math.max(...sk.map(x => x[1])) < 1 && !hopp.length, 'skuggan hoppar: ' + JSON.stringify([sk.length, sk[0], Math.max(...sk.map(x => x[1])), hopp])); const tid = Date.now() - t0; assert(tid > 9000 && tid < 30000, `${tid} ms`); await s.waitForSelector('.byte-scen', { state: 'detached' });
      await s.waitForTimeout(800); const pengar = await s.evaluate(() => SPEL.S.pengar);
      await s.locator('#lager .knappar .knapp', { hasText: 'Behåll' }).click(); await s.waitForFunction(() => !Fiske.upptagen); assert.deepStrictEqual((await hinken(s)).map(f => f.uid), efter.map(f => f.uid)); assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), pengar);
      assert.strictEqual(await s.evaluate(() => document.querySelectorAll('#hinkLista [data-uid]').length), efter.length, 'hinken är omritad');
      const rad = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'byte')); assert(rad.length === 1 && rad[0][2][0][6] === efter[0].uid && rad[0][2][1] === fore.length - efter.length + 1 && rad[0][2][4].length === rad[0][2][1], JSON.stringify(rad));
    },
    // trycker man snabbt kommer man fort till fisken, och trycken råkar inte sälja den. Sälj ger exakt vad den är värd
    async snabbt() {
      const s = await oppna(12); await s.waitForTimeout(500); await s.click('#byteKnapp'); const ny = (await hinken(s))[0]; await s.waitForSelector('.byte-scen'); const t0 = Date.now();
      while (!await s.locator('#lager .knappar').count() && Date.now() - t0 < 15000) { await s.mouse.click(290, 700); await s.waitForTimeout(110); } const tid = Date.now() - t0;
      for (let i = 0; i < 4; i++) { await s.mouse.click(290, 700); await s.mouse.click(100, 700); await s.waitForTimeout(60); } assert.strictEqual(await s.locator('#lager .knappar').count(), 1, 'kortet är kvar'); assert(tid < 8000, `${tid} ms`);
      const pengar = await s.evaluate(() => SPEL.S.pengar), n = (await hinken(s)).length; await s.waitForTimeout(900); await s.locator('#lager .knappar .knapp', { hasText: 'Sälj' }).click(); await s.waitForFunction(() => !Fiske.upptagen, null, { timeout: 20000 });
      assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), pengar + ny.pris); const h = await hinken(s); assert(h.length === n - 1 && !h.some(f => f.uid === ny.uid));
    },
    // pokalerna, utrustningen och en ny art syns på kortet som på en fångad fisk, men aldrig regn eller Lyckopriser. Inget extra sparas, och Sälj ger exakt vad kortet visar
    async bonusar() {
      await Promise.all([[3, true, true, ['pb-lapp', 'ub-lapp', 'ab-lapp', 'su-lapp']], [3, false, true, ['pb-lapp', 'ub-lapp']], [0, true, false, ['ab-lapp']], [0, false, true, ['ub-lapp']], [0, false, false, []]].map(async ([pokaler, ny, kopt, ska]) => {
        const s = await oppna(10), vad = `${pokaler} pokaler, ${ny ? 'ny' : 'gammal'} art, ${kopt ? 'glasfiberspöet' : 'inget'} köpt`;
        await s.evaluate(([pokaler, ny, kopt]) => {
          Fiske.procentFran = 0; const S = SPEL.S; Samlingar.kolla = () => {}; VADER.prova = { regn: 1 }; const mer = LIVE.mer, har = LIVE.har; LIVE.mer = t => t === 'pris' ? 2 : mer(t); LIVE.har = t => t === 'lyckopris' || har(t);
          for (const a of ARTER) S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} }; S.pokaler = Object.fromEntries(Samlingar.SJOAR.slice(0, pokaler).map((o, i) => [o.id, i + 1]));
          if (!kopt) S.utr.ager = ['bambu', 'mask', 'traeka'];
          const fisk = Bytesregler.fisk; Bytesregler.fisk = (...a) => { const x = fisk(...a); if (ny) delete S.idx[x.sp]; window.UTAN = x.pris; return x; };
          window.SETT = new Set(); const kolla = () => { for (const e of document.querySelectorAll('.rb-pa')) SETT.add([...e.classList].find(k => /^(?!rb)..-lapp$/.test(k)) || 'regn'); requestAnimationFrame(kolla); }; kolla();
        }, [pokaler, ny, kopt]);
        await s.click('#byteKnapp'); const lage = () => s.evaluate(() => [SPEL.S.hink[0].pris, UTAN, /"(pokal|utrustning|forsta|ihop|regn|lycka|vatten)":/.test(JSON.stringify(SPEL.S.hink) + JSON.stringify(JSON.parse(localStorage['fiske-prototyp-v1']).hink))]), [pris, utan, extra] = await lage(); assert(!extra, vad + ': sparat med något extra');
        const dubbelt = utan * 2; assert(ny ? pokaler ? pris > dubbelt && pris <= dubbelt + Math.max(1, Math.ceil(utan * .03)) : pris === dubbelt : pris === utan, `${vad}: ${pris} mot ${utan}`);
        for (const t0 = Date.now(); !await s.locator('#lager .knappar').count() && Date.now() - t0 < 40000;) { await s.evaluate(() => { const n = document.querySelector('.nyart.avslojd'); if (n) n.parentElement.click(); else dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }); await s.waitForTimeout(120); }
        await s.waitForFunction(([p, n]) => +document.querySelector('.vtal')?.dataset.varde === p && SETT.size >= n && !document.querySelector('.vtal').style.transform, [pris, ska.length], { timeout: 40000 }); assert.deepStrictEqual((await s.evaluate(() => [...SETT])).sort(), [...ska].sort(), vad);
        const pengar = await s.evaluate(() => SPEL.S.pengar); assert(!(await lage())[2], vad); await s.locator('#lager .knappar .knapp', { hasText: 'Sälj' }).click(); await s.waitForFunction(() => !Fiske.upptagen, null, { timeout: 20000 }); assert.strictEqual(await s.evaluate(() => SPEL.S.pengar), pengar + pris, vad); await s.context().close();
      }));
    },
    // stängs spelet mitt i animationen är fisken kvar när man kommer tillbaka
    async sparat() {
      const s = await oppna(10); await s.waitForTimeout(500); await s.click('#byteKnapp'); await s.waitForTimeout(1500); const h = await hinken(s); await s.reload(); await s.waitForFunction(() => window.Byte && window.UPPLASNING); const e = await hinken(s); assert.deepStrictEqual(e, h); assert(e[0].byte && e[0].pris > 0);
    },
    // efter många byten går han upp i nivå: animationen kommer en enda gång, missas aldrig, och ingenting berättar om nivåerna
    async niva() {
      const s = await oppna(12), H = () => s.evaluate(() => [SPEL.S.handlare, JSON.parse(localStorage.getItem('fiske-prototyp-v1')).handlare]), satt = (poang, niva, sedd = niva) => s.evaluate(h => { SPEL.S.handlare = h; SPEL.S.bytesTid = 0; SPEL.S.hink = []; for (let i = 0; i < 12; i++) SPEL.geFisk({ sp: 'gadda', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); SPEL.ritaHink(); }, { poang, niva, sedd });
      const fran = await s.evaluate(() => Bytesregler.NIVAER.map(x => x.fran)), hamtat = new Set(), hamtaKlader = async () => { await s.click('#flikar [data-v=hinken]'); await s.waitForLoadState('networkidle'); await s.waitForTimeout(400); }; s.on('request', r => { const m = r.url().match(/byte\/(n\d)\//); if (m) hamtat.add(m[1]); });
      // spela ett byte, fort eller hela vägen. Ger texterna han sa, om animationen kom och hur lång tid det tog
      const spela = async fort => {
        await s.evaluate(() => { window.SAGT = new Set(); window.UPP = 0; const kolla = () => { const b = document.querySelector('.bs-bubbla span'); if (b) SAGT.add(b.textContent); if (document.querySelector('.bs-natt')) UPP = 1; if (!window.KLART) requestAnimationFrame(kolla); }; window.KLART = 0; kolla(); }); const t0 = Date.now(); await s.click('#byteKnapp'); await s.waitForSelector('.byte-scen');
        while (!await s.locator('#lager .knappar').count() && Date.now() - t0 < 45000) { if (fort) await s.mouse.click(290, 700); await s.waitForTimeout(110); } const tid = Date.now() - t0; await s.waitForTimeout(1100); await s.locator('#lager .knappar .knapp', { hasText: 'Behåll' }).click(); await s.waitForFunction(() => !Fiske.upptagen);
        return { tid, ...await s.evaluate(() => { KLART = 1; return { sagt: [...SAGT], upp: UPP }; }) };
      };
      const tyst = m => assert(!m.sagt.some(t => /nivå|level|poäng|%|\d/i.test(t.replace(/^Jag tar \d+!$/, ''))), 'han berättar om nivåerna: ' + m.sagt);
      // precis under gränsen händer ingenting, men poängen räknas, som mest ett per byte. Kläderna till nästa nivå hämtas inte i onödan
      await hamtaKlader(); await satt(fran[1] - 1.5, 0); let m = await spela(true), [h] = await H(); assert(!m.upp && !h.niva && h.poang > fran[1] - 1.5 + .15 && h.poang <= fran[1] - .5 + 1e-9, JSON.stringify([m, h])); assert.strictEqual(hamtat.size, 0);
      // över gränsen: nivån sparas direkt och gäller redan det bytet. Stängs spelet innan avslöjandet kommer animationen nästa gång
      await satt(fran[1], 0); await hamtaKlader(); assert.deepStrictEqual([...hamtat], ['n1']); await s.click('#byteKnapp'); await s.waitForSelector('.bs-natt', { state: 'attached' }); let [, sparat] = await H(); assert(sparat.niva === 1 && sparat.sedd === 0, JSON.stringify(sparat));
      await s.reload(); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.UPPLASNING && window.UPPLASNING.sparrar.length && window.Byte); await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); SPEL.S.bytesTid = 0; for (let i = 0; i < 9; i++) SPEL.geFisk({ sp: 'gos', storlek: 'normal', look: 'vanlig', orig: 'vanlig' }); SPEL.ritaHink(); }); await hamtaKlader();
      m = await spela(false); [h, sparat] = await H(); assert(m.upp && h.niva === 1 && h.sedd === 1 && sparat.sedd === 1 && m.tid > 17000, JSON.stringify([m, h])); tyst(m); assert(m.sagt.some(t => /kläder|fin jag/.test(t)), 'han visar kläderna: ' + m.sagt);
      const rad = await s.evaluate(() => Dagbok.ko.filter(r => r[1] === 'handlare').map(r => r[2])); assert.deepStrictEqual(rad, [[1]], 'en rad i loggen, från när nivån kom');
      // en gång räcker, och han har kvar kläderna. Trycker man fort missar man ändå inte avslöjandet
      await satt(fran[1] + 5, 1); m = await spela(true); assert(!m.upp && m.tid < 9000, JSON.stringify(m)); await satt(fran[4], 3); await hamtaKlader(); assert(hamtat.has('n3') && hamtat.has('n4') && !hamtat.has('n2'), [...hamtat].join()); m = await spela(true); [h] = await H(); assert(m.upp && h.sedd === 4 && m.sagt.some(t => /kung|krona/.test(t)) && m.tid < 14000, JSON.stringify([m, h])); tyst(m);
      await satt(99999, 4); m = await spela(true); assert(!m.upp && (await H())[0].niva === 4, 'fyra är den sista');
      // säger han nej kommer den inte då, och går kläderna inte att hämta väntar den till nästa gång
      await s.route('**/byte/n2/stolt.webp', r => r.abort()); await satt(fran[2], 1, 1); await s.evaluate(() => { SPEL.S.hink = []; SPEL.ritaHink(); }); await s.click('#byteKnapp'); await s.waitForSelector('.byte-scen.nej'); assert.strictEqual(await s.locator('.bs-natt').count(), 0); await s.waitForTimeout(900); await s.keyboard.press('Enter'); await s.waitForTimeout(300); await s.keyboard.press('Enter'); await s.waitForFunction(() => !Fiske.upptagen); assert.strictEqual((await H())[0].niva, 1);
      await satt(fran[2], 1); const antal = fel.length; m = await spela(true); [h] = await H(); assert(!m.upp && h.niva === 2 && h.sedd === 1 && fel.length === antal, JSON.stringify([m, h]));
      // från dashboarden: höjs den kommer animationen, sänks den byter han bara om
      assert.deepStrictEqual(await s.evaluate(() => [3, 0, 9].map(n => { Bytesregler.satt(SPEL.S, n); return { ...SPEL.S.handlare }; })), [{ poang: fran[3], niva: 3, sedd: 1 }, { poang: 0, niva: 0, sedd: 0 }, { poang: fran[4], niva: 4, sedd: 0 }]);
      // trasiga värden i ett sparat spel stoppar ingenting
      for (const handlare of ['x', null, [1], { poang: 'a', niva: 99, sedd: -4 }, { poang: -5, niva: 1.5, sedd: 3 }]) { const q = await s.evaluate(h => { const S = JSON.parse(localStorage.getItem('fiske-prototyp-v1')); S.handlare = h; return Bytesregler.handlare(SPARNING.reparera(S, () => true) || S); }, handlare); assert(q.niva >= 0 && q.niva <= 4 && Number.isInteger(q.niva) && q.sedd <= q.niva && q.poang >= 0, JSON.stringify([handlare, q])); }
    },
    // ett fynd och en skatt har egna animationer som ryms på alla skärmar, går att trycka förbi och aldrig säger något om chanser. Kommer han upp i nivå samtidigt spelas båda
    async tur() {
      const prova = async (tur, w, h, handlare, fort) => {
        const s = await oppna(10, w, h, { ...SPAR, handlare }), vad = `${tur} ${w}x${h} ${fort ? 'fort' : ''}`; await s.waitForLoadState('networkidle'); await s.waitForTimeout(400);
        await s.evaluate(tur => {
          const valj = Bytesregler.valj; Bytesregler.valj = (...a) => { for (;;) { const x = valj(...a); if (x.tagna.length > 4) return { ...x, tur, kvot: tur === 'skatt' ? 8 : 2.2 }; } };
          window.SAGT = {}; window.SYNS = {}; const kolla = () => {
            const b = document.querySelector('.bs-bubbla span'); if (b && b.textContent) { const r = b.getBoundingClientRect(), o = SAGT[b.textContent] ||= [1e9, 1e9, -1e9, -1e9]; if (+getComputedStyle(b.parentElement).opacity > .9 && !b.parentElement.getAnimations({ subtree: true }).some(x => x.playState === 'running')) SAGT[b.textContent] = [Math.min(o[0], r.left), Math.min(o[1], r.top), Math.max(o[2], r.right), Math.max(o[3], r.bottom)]; }
            for (const k of ['natt', 'blixt', 'ring']) { const e = document.querySelector('.bs-' + k); if (e && +getComputedStyle(e).opacity > .2 && e.getAnimations().length) SYNS[k] = 1; } requestAnimationFrame(kolla);
          }; kolla();
        }, tur);
        const t0 = Date.now(); await s.click('#byteKnapp'); const h0 = await hinken(s); while (!await s.locator('#lager .knappar').count() && Date.now() - t0 < 60000) { if (fort) await s.mouse.click(w * .75, h * .8); await s.waitForTimeout(110); }
        const m = { tid: Date.now() - t0, ...await s.evaluate(() => ({ sagt: SAGT, syns: SYNS, rad: Dagbok.ko.filter(r => r[1] === 'byte').map(r => r[2][5]), n: Fiske.niva(SPEL.S.hink[0]), sedd: Bytesregler.handlare(SPEL.S).sedd })) }, texter = Object.keys(m.sagt), info = vad + ' ' + JSON.stringify(m);
        assert.deepStrictEqual(m.rad, [tur], info); assert(h0[0].byte && !texter.some(t => /chans|%|procent/i.test(t)), info); if (tur === 'skatt') assert(m.n >= 4, info);
        for (const t of texter) if (m.sagt[t][2] > 0) assert(m.sagt[t][0] >= 4 && m.sagt[t][1] >= 4 && m.sagt[t][2] <= w - 4 && m.sagt[t][3] <= h - 4, `${t}: ${info}`);
        if (fort) assert(m.tid < 14000, info); else assert(m.syns.ring && !!m.syns.natt === (tur === 'skatt') && texter.some(t => SAGER[tur].includes(t)), info);
        await s.waitForTimeout(1100); await s.locator('#lager .knappar .knapp', { hasText: 'Behåll' }).click(); await s.waitForFunction(() => !Fiske.upptagen); assert(!await s.locator('.byte-scen').count(), info); await s.context().close(); return m;
      };
      const SAGER = { skatt: ['Oj oj oj! En skatt!', 'Jag tror inte mina ögon!', 'Den har jag aldrig sett!', 'Hurra! Hurra! Hurra!'], fynd: ['Oj! Vilket fynd!', 'Dagens finaste fisk!', 'Den hade jag gömt!', 'Vilken tur du har!', 'Titta vad jag hittade!'] }, ny = { poang: 0, niva: 0, sedd: 0 }, kung = { poang: 300, niva: 4, sedd: 4 };
      for (const par of [[['skatt', 390, 844, ny], ['fynd', 390, 844, ny]], [['skatt', 320, 568, kung], ['fynd', 320, 568, kung]], [['skatt', 667, 330, ny], ['fynd', 844, 390, kung]], [['skatt', 820, 1180, kung], ['skatt', 1180, 820, ny]], [['skatt', 390, 844, ny, true], ['fynd', 844, 390, ny, true]]]) await Promise.all(par.map(x => prova(...x)));
      const m = await prova('skatt', 390, 844, { poang: 300, niva: 3, sedd: 3 }); assert.strictEqual(m.sedd, 4, 'båda två: ' + JSON.stringify(m));
    },
    // kungens krona och bubblan får plats på alla skärmar, även när han svävar
    async kronan() {
      for (const [w, h] of [[390, 844], [320, 568], [667, 330], [844, 390], [820, 1180], [1180, 820]]) {
        const s = await oppna(8, w, h, { ...SPAR, handlare: { poang: 300, niva: 3, sedd: 3 } }); await s.waitForLoadState('networkidle'); await s.waitForTimeout(500); await s.click('#byteKnapp'); await s.waitForSelector('.bs-natt', { state: 'attached' });
        await s.evaluate(() => { window.TOPP = []; const kolla = () => { const q = ['.bs-gubbe', '.bs-vit'].map(k => document.querySelector(k)).filter(e => e && getComputedStyle(e).visibility !== 'hidden').map(e => e.getBoundingClientRect()), b = document.querySelector('.bs-bubbla'); for (const r of q) TOPP.push(r.top + r.height * .035); window.BUBBLA = b && +getComputedStyle(b).opacity > .9 && SPEL.S.handlare.sedd === 4 ? [b.firstChild.getBoundingClientRect().toJSON(), q[0].top + q[0].height * .035, q[0].left + q[0].width * .7] : window.BUBBLA; if (document.querySelector('.bs-natt')) requestAnimationFrame(kolla); }; kolla(); });
        await s.waitForFunction(() => window.BUBBLA, null, { timeout: 30000 }); await s.waitForTimeout(500); const { topp, b, gy, gx } = await s.evaluate(() => ({ topp: Math.min(...TOPP), b: BUBBLA[0], gy: BUBBLA[1], gx: BUBBLA[2] }));
        assert(topp > -2, `${w}x${h}: kronan är ${topp} px från kanten`); assert(b.left >= 4 && b.right <= w - 4 && b.top >= 4 && (w > h ? b.left > gx - 14 : b.bottom < gy + 2), `${w}x${h}: bubblan ${JSON.stringify([b, gy, gx])}`); await s.context().close();
      }
    },
    // hinken med knapparna, och hela scenen, på alla skärmar
    async skarmar() {
      for (const [w, h] of [[390, 844], [320, 568], [360, 640], [568, 260], [667, 330], [844, 390], [820, 1180], [1180, 820]]) {
        const s = await oppna(24, w, h, { ...SPAR, pengar: 12345678 }); await s.waitForTimeout(400);
        await s.evaluate(() => { SPEL.S.bytesTid = Date.now(); SPEL.ritaHink(); }); assert(await s.evaluate(() => { const b = document.getElementById('byteKnapp'), t = b.firstElementChild.getBoundingClientRect(), r = b.getBoundingClientRect(); window.BREDD = r.width; return b.disabled && t.left >= r.left + 4 && t.right <= r.right - 4 && Math.abs(t.left + t.right - r.left - r.right) < 3 && t.height < 40; }), `${w}x${h}: tiden ryms`); await s.evaluate(() => { SPEL.S.bytesTid = 0; SPEL.ritaHink(); }); assert(await s.evaluate(() => Math.abs(document.getElementById('byteKnapp').getBoundingClientRect().width - BREDD) < 1), 'lika bred utan tiden');
        const k = await s.evaluate(() => { const kort = document.querySelector('.hink-topp'), r = kort.getBoundingClientRect(), b = document.getElementById('byteKnapp').getBoundingClientRect(), a = document.getElementById('saljAlla').getBoundingClientRect(), t = kort.querySelector('div').getBoundingClientRect(); return { ut: [...kort.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + 1 || q.left < r.left - 1); }).map(e => e.className || e.tagName), bredvid: Math.abs(a.top - b.top) < 1 && b.right <= a.left && Math.abs(a.height - b.height) < 1, over: t.right > b.left + 1 && t.bottom > b.top + 1, hog: b.height }; });
        assert(!k.ut.length && k.bredvid && !k.over && k.hog >= 44, `${w}x${h}: ${JSON.stringify(k)}`);
        await s.evaluate(() => { Byte.prova = { in: 'upp', angrar: '' }; }); await s.click('#byteKnapp'); await s.waitForFunction(() => document.querySelector('.bs-bubbla span')?.textContent); await s.waitForTimeout(450); const inne = q => s.evaluate(q => [...document.querySelectorAll(q)].filter(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(e => e.className + JSON.stringify(e.getBoundingClientRect())), q);
        assert.deepStrictEqual(await inne('.bs-bubbla span,.bs-delar'), [], `${w}x${h}`); await s.mouse.click(w / 2, h / 2); await s.waitForFunction(() => getComputedStyle(document.querySelector('.bs-lada')).visibility === 'visible'); await s.waitForTimeout(1150);
        assert.deepStrictEqual(await inne('.bs-fisk,.bs-lada'), [], `${w}x${h}`); await s.waitForTimeout(500); assert.deepStrictEqual(await inne('.bs-bubbla span'), [], `${w}x${h}`);
        for (let i = 0; i < 40 && !await s.locator('#lager .knappar').count(); i++) { await s.mouse.click(w / 2, h / 2); await s.waitForTimeout(150); } await kortet(s); await s.waitForTimeout(700); assert.deepStrictEqual(await inne('#lager .knappar .knapp'), [], `${w}x${h}`); await s.context().close();
      }
    },
  };
  const vilka = process.argv.slice(2); await Promise.all(Object.keys(kor).filter(k => !vilka.length || vilka.includes(k)).map(k => kor[k]().then(() => console.log('  ok', k), e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Fiskhandlaren fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
