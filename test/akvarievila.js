// Akvariet i helskärm när man vilar (akvarievila.js). Kör: node test/akvarievila.js [delar]   (behöver Playwright, cirka två minuter)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const fisk = (uid, sp, look = 'vanlig', mer = {}) => ({ uid, sp, storlek: 'normal', look, orig: 'vanlig', kg: 2, pris: 1000 + uid, ...mer });
const SPAR = { pengar: 500, idx: {}, kombo: {}, uid: 50, hink: [fisk(9, 'abborre')], akvKassa: 120.5, akv: [fisk(1, 'gadda'), fisk(2, 'karp', 'guldig', { storlek: 'gigantisk' }), fisk(3, 'al'), fisk(4, 'mort'), fisk(5, 'lax')], utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
const fel = [], stang = s => s.context().close();
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna({ w = 390, h = 844, spar = SPAR, fore = null, lugn = false, flik = 'akvarium' } = {}) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1000, serviceWorkers: 'block', reducedMotion: lugn ? 'reduce' : 'no-preference' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); if (fore) await s.addInitScript(fore);
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; window.las = []; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { const l = { slappt: false, release: async () => { l.slappt = true; } }; window.las.push(l); return l; } } });
      if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify({ ...spar, akvTid: Date.now() })); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.AkvarieVila && window.LIVE && window.DYGN && window.Boss, null, { timeout: 60000 });
    await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; }); assert.strictEqual(await s.evaluate(() => AkvarieVila.efter), 15000, 'femton sekunder'); await s.click(`#flikar [data-v=${flik}]`);
    if (flik === 'akvarium' && spar.akv.length) await s.waitForFunction(() => Akvarium.tank && Akvarium.tank.redo, null, { timeout: 30000 });
    await s.evaluate(() => { Akvarium.stilla = true; window.tid = 1; window.klick = []; document.addEventListener('click', e => klick.push(e.target.className || e.target.id), true); window.ga = (n, dt = .04) => { for (let i = 0; i < n; i++) Akvarium.bild(tid += dt, dt); }; }); return s;      // ga = spela n bilder
  }
  const lage = s => s.evaluate(() => AkvarieVila.lage), vantaIn = async s => { await s.evaluate(() => { AkvarieVila.efter = 200; }); await s.waitForFunction(() => AkvarieVila.lage === 'in', null, { timeout: 30000 }); await s.evaluate(() => { AkvarieVila.efter = 1e9; }); };
  const helt = async s => { await vantaIn(s); await s.evaluate(() => ga(60)); assert.strictEqual(await lage(s), 'hel'); };
  // allt är som innan: duken i tanken, i rätt storlek, knapparna syns och inget ligger kvar över skärmen
  const hemma = async s => { await s.evaluate(() => ga(30)); const m = await s.evaluate(() => { const c = document.getElementById('akvDuk'), t = document.getElementById('akvTank'); return { lage: AkvarieVila.lage, hem: c.parentNode === t && t.firstElementChild === c, b: c.width - Math.round(t.clientWidth * devicePixelRatio), h: c.height - Math.round(t.clientHeight * devicePixelRatio), el: !!document.getElementById('akvVila'), klass: document.documentElement.className.match(/akv-(vila|lanad|ute)/), gl: Akvarium.tank.prov.gl ? Akvarium.tank.prov.gl.getError() : 0 }; }); assert.deepStrictEqual(m, { lage: '', hem: true, b: 0, h: 0, el: false, klass: null, gl: 0 }); };
  const kor = {
    // växer mjukt till hela skärmen, fiskarna följer med utan att hoppa, och ett tryck tar en tillbaka utan att trycka på det som ligger under
    async inochut() {
      for (const [w, h] of [[390, 844], [844, 390], [1440, 900]]) {
        const s = await oppna({ w, h }), innan = await s.evaluate(() => localStorage.getItem('fiske-prototyp-v1').length); await vantaIn(s);
        const mat = n => s.evaluate(n => { const R = [], ut = document.getElementsByClassName('av-ruta'); for (let i = 0; i < n; i++) { ga(1); const c = ut[0] && ut[0].style.clipPath, q = c && c.match(/[\d.e-]+(?=px)/g), m = q && [q[0], q[1] ?? q[0], q[2] ?? q[0], q[3] ?? q[1] ?? q[0]]; R.push([m ? m.map(Number) : [0, 0, 0, 0], Akvarium.tank.prov.akt.map(q => { const v = Akvarium.tank.var(q.f.uid), t = document.getElementById('akvTank').getBoundingClientRect(), [x, y] = m ? [+m[3], +m[0]] : ut[0] ? [0, 0] : [t.left, t.top]; return [x + v.x, y + v.y, q.x > 0 && q.y > 0]; }), !!ut[0]]); } return R; }, n);
        const lugnt = (R, max, t) => { for (let i = 1; i < R.length; i++) { for (let j = 0; j < 4; j++) assert(!R[i][2] || Math.abs(R[i][0][j] - R[i - 1][0][j]) < max, `${t}: kanten hoppar ${R[i - 1][0]} -> ${R[i][0]}`); R[i][1].forEach((f, j) => assert(f[2] && Math.hypot(f[0] - R[i - 1][1][j][0], f[1] - R[i - 1][1][j][1]) < max, `${t}: fisken hoppar ${R[i - 1][1][j]} -> ${f}`)); } };
        const I = await mat(60); assert.strictEqual(await lage(s), 'hel'); lugnt(I, Math.max(w, h) * .055, `in ${w}x${h}`); assert(I[0][0].some(v => v > 5), 'börjar i rummet'); assert.deepStrictEqual(I.at(-1)[0], [0, 0, 0, 0]);
        const m = await s.evaluate(() => { const c = document.getElementById('akvDuk'), r = c.getBoundingClientRect(), g = getComputedStyle(document.querySelector('.flikar')).opacity; return [r.left, r.top, r.width, r.height, c.width / c.height, g, las.length, AkvarieVila.tand]; }); assert.deepStrictEqual(m.slice(0, 4), [0, 0, w, h]); assert(Math.abs(m[4] - w / h) < .01); assert.strictEqual(m[6], 1); assert(m[7], 'skärmen hålls tänd');
        const f = await s.evaluate(() => { const r = document.querySelector('#flikar [data-v=hinken]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        if (w < 1000) await s.touchscreen.tap(...f); else await s.mouse.click(...f); assert.strictEqual(await lage(s), 'ut'); assert.strictEqual(await s.evaluate(() => las[0].slappt), true);
        lugnt(await mat(30), Math.max(w, h) * .16, `ut ${w}x${h}`); await hemma(s); assert.deepStrictEqual(await s.evaluate(() => [klick, document.querySelector('.vy.aktiv').id]), [[], 'vy-akvarium'], 'det första trycket ska bara väcka');
        await s.click('#flikar [data-v=hinken]'); assert.strictEqual(await s.evaluate(() => document.querySelector('.vy.aktiv').id), 'vy-hinken', 'sedan fungerar knapparna som vanligt');
        assert.deepStrictEqual(await s.evaluate(() => { const S = JSON.parse(localStorage.getItem('fiske-prototyp-v1')); return [S.akv.length, S.hink.length, S.pengar]; }), [5, 1, 500]); assert(innan > 0); await stang(s);
      }
    },
    // det som väcker: klick, tangent, rullning. Att bara röra musen gör det inte, varken medan de 15 sekunderna räknas, på vägen in eller i helskärm
    async vacker() {
      const s = await oppna({ w: 1280, h: 720 }), snurra = async n => { for (let i = 0; i < n; i++) { await s.mouse.move(640 + 500 * Math.cos(i), 360 + 300 * Math.sin(i)); await s.waitForTimeout(50); } }, pekare = () => s.evaluate(() => getComputedStyle(document.getElementById('akvVila')).cursor);
      await s.evaluate(() => { AkvarieVila.efter = 1500; }); for (let i = 0; i < 200 && await lage(s) !== 'in'; i++) await snurra(1); assert.strictEqual(await lage(s), 'in', 'de 15 sekunderna räknas fast musen rör sig'); await s.evaluate(() => { AkvarieVila.efter = 1e9; });
      await s.evaluate(() => ga(24)); await snurra(10); assert.strictEqual(await lage(s), 'in', 'musen avbryter inte vägen in'); await s.evaluate(() => ga(40)); assert.strictEqual(await pekare(), 'none'); await snurra(20); assert.deepStrictEqual([await lage(s), await pekare()], ['hel', 'auto'], 'musen väcker inte, men pekaren syns');
      await s.waitForFunction(() => getComputedStyle(document.getElementById('akvVila')).cursor === 'none', null, { timeout: 8000 }); assert.strictEqual(await lage(s), 'hel'); await s.mouse.click(640, 330); assert.strictEqual(await lage(s), 'ut', 'ett klick väcker'); await hemma(s);
      await helt(s); await s.keyboard.press('Space'); assert.strictEqual(await lage(s), 'ut'); await hemma(s); await helt(s); await s.mouse.wheel(0, 200); await s.waitForFunction(() => AkvarieVila.lage === 'ut'); await hemma(s);
      assert.deepStrictEqual(await s.evaluate(() => klick), []); await s.click('.akv-hamta', { force: true }); assert.strictEqual(await s.evaluate(() => klick.length), 1, 'efter en rullning eller tangent räknas nästa klick'); await stang(s);
    },
    // händer inte i en annan flik, med tomt akvarium, medan ett kort är öppet eller medan man håller fingret kvar
    async inte() {
      const nej = async (s, t) => { await s.evaluate(() => { AkvarieVila.efter = 1; }); await s.waitForTimeout(1300); assert.strictEqual(await lage(s), '', t); };
      await Promise.all([oppna({ flik: 'hinken' }).then(s => nej(s, 'annan flik').then(() => stang(s))), oppna({ spar: { ...SPAR, akv: [] } }).then(s => nej(s, 'tomt akvarium').then(() => stang(s))), oppna().then(async s => { await s.evaluate(() => { const d = document.createElement('div'); d.className = 'skym'; document.getElementById('lager').appendChild(d); }); await nej(s, 'öppet kort'); await stang(s); }),
        oppna().then(async s => { await s.mouse.move(200, 300); await s.mouse.down(); await nej(s, 'finger på skärmen'); await s.mouse.up(); await vantaIn(s); await stang(s); })]);
    },
    // avbryter man mitt i vänder det där det är. Kommer ett kort upp, eller byter spelet flik, går akvariet hem av sig självt
    async avbryt() {
      const s = await oppna(); await vantaIn(s); const kant = () => s.evaluate(() => +document.querySelector('.av-ruta').style.clipPath.match(/[\d.]+(?=px)/g)[2]); await s.evaluate(() => ga(24)); const a = await kant(); await s.touchscreen.tap(200, 400); await s.evaluate(() => ga(1)); const b = await kant(); assert(a > 5 && b > a && b - a < 90, `${a} -> ${b}`); await hemma(s);
      await helt(s); await s.evaluate(() => { const d = document.createElement('div'); d.className = 'skym'; document.getElementById('lager').appendChild(d); }); await s.waitForFunction(() => AkvarieVila.lage === 'ut'); await s.evaluate(() => document.querySelector('.skym').remove()); await hemma(s);
      await helt(s); await s.evaluate(() => document.querySelector('#flikar [data-v=bat]').click()); await s.evaluate(() => ga(1)); assert.deepStrictEqual(await s.evaluate(() => [AkvarieVila.lage, !!document.getElementById('akvVila')]), ['', false]); await stang(s);
    },
    // vrider man telefonen fyller det ändå skärmen, och har man rullat ner till korten växer det in uppifrån. (vrid väntar in resize, som kommer en stund efter att innerWidth har ändrats)
    async vrida() {
      const s = await oppna(), vrid = async (w, h) => { await s.evaluate(() => { window.vriden = false; addEventListener('resize', () => { window.vriden = true; }, { once: true }); }); await s.setViewportSize({ width: w, height: h }); await s.waitForFunction(w => vriden && innerWidth === w, w); }; await s.evaluate(() => { document.body.scrollTop = 1e4; }); await s.waitForTimeout(300); assert(await s.evaluate(() => document.getElementById('akvTank').getBoundingClientRect().bottom < 0), 'tanken är utanför bild'); await helt(s);
      await vrid(844, 390); await s.evaluate(() => ga(3)); const m = await s.evaluate(() => { const c = document.getElementById('akvDuk'); return [c.width, c.height, Akvarium.tank.prov.akt.every(q => q.x < 844 && q.y < 390)]; }); assert.deepStrictEqual(m, [844, 390, true]); await vrid(390, 844); await s.evaluate(() => ga(3)); await s.touchscreen.tap(200, 400); await hemma(s); await stang(s);
    },
    // telefoner utan WebGL, och den som har valt mindre rörelse
    async andra() {
      const utan = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return this.id === 'akvDuk' && /webgl/.test(t) ? null : g.call(this, t, ...a); }; };
      for (const val of [{ fore: utan }, { lugn: true }]) { const s = await oppna(val); await helt(s); assert.deepStrictEqual(await s.evaluate(() => { const c = document.getElementById('akvDuk'); return [c.width, c.height]; }), [390, 844]); await s.touchscreen.tap(200, 400); await s.evaluate(() => ga(30)); assert.deepStrictEqual(await s.evaluate(() => [AkvarieVila.lage, document.getElementById('akvDuk').parentNode.id]), ['', 'akvTank']); await stang(s); }
    },
  };
  const vilka = process.argv.slice(2), ko = Object.keys(kor).filter(k => !vilka.length || vilka.includes(k));
  await Promise.all([0, 1].map(async () => { for (let k; (k = ko.shift());) await kor[k]().catch(e => { throw Object.assign(e, { message: k + ': ' + e.message }); }); }));      // två åt gången, annars räcker inte datorn till
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Akvariet i helskärm fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
