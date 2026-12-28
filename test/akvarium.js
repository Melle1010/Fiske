// Akvariet: glaset, bänken och fiskarna i 3D. Kör: node test/akvarium.js [delar]   (behöver Playwright, cirka en halv minut)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const fisk = (uid, sp, look = 'vanlig', mer = {}) => ({ uid, sp, storlek: 'normal', look, orig: 'vanlig', kg: 2, pris: 1000 + uid, ...mer });
const SPAR = { pengar: 500, idx: {}, kombo: {}, uid: 50, hink: [fisk(9, 'abborre')], akvKassa: 120.5, akv: [fisk(1, 'gadda'), fisk(2, 'karp', 'guldig', { storlek: 'gigantisk' }), fisk(3, 'al'), fisk(4, 'knaggrocka', 'regnbage'), fisk(5, 'klumpfisk', 'diamant'), fisk(6, 'mal', 'vanlig', { boss: 'mal', bossNiva: 3 }), fisk(7, 'drakgaddan')], utr: { ager: ['bambu', 'mask', 'traeka'], spo: 'bambu', bete: 'mask', bat: 'traeka' } };
const fel = [];
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function oppna(w = 390, h = 844, fore = null, spar = SPAR) {
    const s = await (await wb.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(e.stack)); if (fore) await s.addInitScript(fore);
    await s.addInitScript(spar => { Element.prototype.requestFullscreen = async () => {}; if (!localStorage.getItem('fiske-prototyp-v1')) localStorage.setItem('fiske-prototyp-v1', JSON.stringify({ ...spar, akvTid: Date.now() })); }, spar);
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Akvarium && window.LIVE && window.DYGN && window.Boss, null, { timeout: 60000 });
    await s.evaluate(() => { Boss.auto = Boss.autoSaga = () => null; LIVE.uppdatera(); DYGN.prova = 13; }); await s.click('#flikar [data-v=akvarium]'); await s.waitForFunction(() => Akvarium.tank && Akvarium.tank.redo, null, { timeout: 30000 }); return s;
  }
  const kor = {
    // alla sorters fiskar får en kropp, simmar hit och dit, vänder, och håller sig innanför glaset
    async simmar() {
      const s = await oppna(); const m = await s.evaluate(() => { Akvarium.stilla = true; const T = Akvarium.tank, A = T.prov.akt, W = document.getElementById('akvTank').clientWidth, H = document.getElementById('akvTank').clientHeight, D = A.map(() => ({ x: [1e9, -1e9], y: [1e9, -1e9], z: [1e9, -1e9], hall: new Set() }));
        for (let i = 0; i < 1500; i++) { T.prov.hoppa(.04); A.forEach((q, j) => { for (const k of 'xyz') { D[j][k][0] = Math.min(D[j][k][0], q[k]); D[j][k][1] = Math.max(D[j][k][1], q[k]); } D[j].hall.add(Math.cos(q.v) > .5 ? 'h' : Math.cos(q.v) < -.5 ? 'v' : '-'); }); }
        T.rita(5, .02); return { W, H, fel: T.prov.gl.getError(), f: A.map((q, j) => ({ sp: q.f.sp, L: q.L, h: q.h, form: !!q.form, ...D[j], hall: [...D[j].hall].sort().join('') })) }; });
      assert.strictEqual(m.fel, 0); assert.strictEqual(m.f.length, 7);
      for (const q of m.f) { assert(q.form && [q.x, q.y, q.z].flat().every(Number.isFinite), q.sp); assert(q.x[0] >= q.L / 2 - 1 && q.x[1] <= m.W - q.L / 2 + 1 && q.y[0] - q.h / 2 > 0 && q.y[1] + q.h / 2 < m.H && q.z[1] < 0, `${q.sp} utanför glaset ${JSON.stringify(q)}`); assert(q.x[1] - q.x[0] > 60 && q.y[1] - q.y[0] > 15 && q.hall === '-hv', `${q.sp} simmar inte runt ${JSON.stringify(q)}`); }
    },
    // fiskarna väjer för varandra: det är sällan som en ligger mer än till hälften över en annan (nästan 80 % av tiden innan de väjde)
    async vajar() {
      const s = await oppna(390, 844, null, { ...SPAR, akv: ['gadda', 'abborre', 'lax', 'sutare', 'regnbage', 'karp', 'mort'].map((sp, i) => fisk(i + 1, sp)) }); const del = await s.evaluate(() => { Akvarium.stilla = true; const T = Akvarium.tank, A = T.prov.akt, over = (p, q, k, l) => Math.max(0, Math.min(p[k] + p[l] / 2, q[k] + q[l] / 2) - Math.max(p[k] - p[l] / 2, q[k] - q[l] / 2)); let n = 0; T.prov.hoppa(20);
        for (let i = 0; i < 1500; i++) { T.prov.hoppa(.2); if (A.some((p, a) => A.some((q, b) => b > a && over(p, q, 'x', 'L') * over(p, q, 'y', 'h') > .5 * Math.min(p.L * p.h, q.L * q.h)))) n++; } return n / 1500; }); assert(del < .25, `fiskarna ligger på varandra ${Math.round(del * 100)} % av tiden`);
    },
    // tryck på en fisk visar namnet, pengarna går att hämta, och fiskar kommer in från hinken och ut igen
    async tryck() {
      const s = await oppna(); await s.evaluate(() => { Akvarium.stilla = true; const q = Akvarium.tank.prov.akt[1]; q.z = -20; Akvarium.bild(3, 0); }); const [x, y] = await s.evaluate(() => { const p = Akvarium.tank.var(2), r = document.getElementById('akvTank').getBoundingClientRect(); return [r.left + p.x, r.top + p.y]; });
      await s.mouse.click(x, y); assert.match(await s.textContent('.akv-namn'), /karp/i); await s.waitForFunction(() => !document.querySelector('.akv-namn'));
      assert.match(await s.textContent('#akvHamta'), /Hämta 1\d\d kr/); await s.evaluate(() => document.getElementById('akvHamta').click()); await s.waitForFunction(() => SPEL.S.pengar >= 620); assert.match(await s.textContent('#akvHamta'), /Samlar pengar|Hämta \d kr/);
      await s.click('#flikar [data-v=hinken]'); await s.click('[data-akv="9"]'); await s.click('#flikar [data-v=akvarium]'); await s.waitForFunction(() => Akvarium.tank.prov.akt.length === 8 && Akvarium.tank.redo); assert.match(await s.textContent('#akvInfo'), /8 av 8/);
      await s.click('[data-hink="9"]'); await s.click('[data-hink="1"]'); assert.deepStrictEqual(await s.evaluate(() => Akvarium.tank.prov.akt.map(q => q.f.uid)), [2, 3, 4, 5, 6, 7]); assert.strictEqual(await s.evaluate(() => Akvarium.ta(3).uid), 3); assert.strictEqual(await s.evaluate(() => Akvarium.tank.prov.akt.length), 5);      // och hajen kan ta en
    },
    // inget ritas när man inte ser tanken, och grafiken kommer tillbaka om telefonen har slängt den
    async vilar() {
      const s = await oppna(); await s.evaluate(() => { const T = Akvarium.tank, g = T.rita; window.antal = 0; T.rita = (...a) => { window.antal++; return g(...a); }; }); await s.waitForFunction(() => window.antal > 2);
      await s.click('#flikar [data-v=index]'); const n = await s.evaluate(async () => { for (let i = 0, forra = -1; i < 40; i++) { if (window.antal === forra) return forra; forra = window.antal; await new Promise(r => setTimeout(r, 600)); } return -1; }); assert(n > 0, 'tanken ritas fast man är i en annan flik'); await s.click('#flikar [data-v=akvarium]'); await s.waitForFunction(n => window.antal > n + 1, n);
      const r = await s.evaluate(async () => { Akvarium.stilla = true; const T = Akvarium.tank, gl = T.prov.gl, e = gl.getExtension('WEBGL_lose_context'), vanta = async f => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 25)); return f(); }; gl.getError(); e.loseContext(); await vanta(() => !T.redo); const borta = T.rita(1, .02); e.restoreContext(); await vanta(() => T.redo); gl.getError(); return [borta, T.rita(2, .02), gl.getError()]; }); assert.deepStrictEqual(r, [false, true, 0]);
    },
    // medan man är borta tjänar fiskarna en femtedel av det vanliga, i högst 200 timmar
    async borta() {
      const s = await oppna(); for (const [timmar, raknas] of [[10, 10], [500, 200]]) {
        const [fick, full] = await s.evaluate(async t => { const S = SPEL.S; S.akvKassa = 0; S.akvTid = Date.now() - t * 3600e3; while (!S.akvKassa) await new Promise(r => setTimeout(r, 20)); return [S.akvKassa, S.akv.reduce((a, f) => a + f.pris, 0) * Akvarium.RANTA * 60]; }, timmar);
        assert(Math.abs(fick / (full * raknas * .2) - 1) < .001, `${timmar} timmar borta gav ${fick} kr, en timme inne ger ${full} kr`); }
    },
    // telefoner utan WebGL får en enklare tank
    async enkel() {
      const s = await oppna(390, 844, () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return this.id === 'akvDuk' && /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
      const m = await s.evaluate(() => { const T = Akvarium.tank, c = document.getElementById('akvDuk'); Akvarium.stilla = true; T.rita(1, .02); const p = c.getContext('2d').getImageData(c.width / 2, c.height * .97, 1, 1).data; return { gl: !!T.prov.gl, n: T.prov.akt.length, sand: p[0] > p[2] }; }); assert.deepStrictEqual(m, { gl: false, n: 7, sand: true });
    },
    // allt ryms på alla skärmar, bänken går från kant till kant, och pengarna går att hämta utan att man rullar
    async skarmar() {
      await Promise.all([[320, 568], [360, 640], [390, 844], [568, 260], [667, 375], [844, 390], [820, 1180], [1280, 650], [1440, 900]].map(async ([w, h]) => {
        const s = await oppna(w, h); await s.waitForFunction(() => !document.getElementById('vy-akvarium').getAnimations().length); const m = await s.evaluate(() => { const r = q => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }, f = r('#flikar'), b = getComputedStyle(document.querySelector('.akv-bank'), '::before'), k = document.querySelector('.akv-bank').getBoundingClientRect(); return { bred: document.documentElement.scrollWidth - innerWidth, kropp: document.body.scrollWidth - document.body.clientWidth, bank: [Math.round(k.left + parseFloat(b.left)), Math.round(k.right - parseFloat(b.right))], slut: Math.round(k.bottom - parseFloat(b.bottom)), hojd: Math.round(document.querySelector('#app').getBoundingClientRect().bottom), tank: r('#akvTank'), knapp: r('#akvHamta'), skylt: r('.akv-skylt'), under: f[2] - f[0] > f[3] - f[1] ? f[1] : innerHeight, text: [...document.querySelectorAll('.akv-skylt,.akv-hamta')].some(e => e.scrollWidth > e.clientWidth + 1) }; }), t = `${w}x${h} ${JSON.stringify(m)}`;
        assert(m.bred <= 0 && m.kropp <= 0 && !m.text, t); assert(m.bank[0] <= 0 && m.bank[1] >= w && Math.abs(m.slut - m.hojd) <= 1, 'bänken: ' + t); assert(m.tank[3] - m.tank[1] >= 150 && m.knapp[3] <= m.under && m.skylt[0] >= 0 && m.skylt[2] <= w, t); assert(m.knapp[3] <= m.skylt[1], 'Hämta ska vara ovanför skylten: ' + t); await s.context().close();
      }));
    },
    // på natten är det mörkt i rummet, och bara när man är i akvariet
    async natt() {
      const s = await oppna(); const las = () => s.evaluate(() => [getComputedStyle(document.documentElement, '::after').opacity, getComputedStyle(document.querySelector('.top h1')).color]); await s.addStyleTag({ content: '.top h1{transition:none!important}' }); assert.deepStrictEqual(await las(), ['0', 'rgb(20, 36, 61)']);
      await s.evaluate(() => { DYGN.prova = 0; }); await s.waitForFunction(() => document.documentElement.classList.contains('akv-kvall')); const n = await las(); assert(+n[0] > .7 && n[1] === 'rgb(255, 255, 255)', n.join()); await s.click('#flikar [data-v=hinken]'); assert.strictEqual((await las())[1], 'rgb(20, 36, 61)');
    },
  };
  const vilka = process.argv.slice(2); await Promise.all(Object.keys(kor).filter(k => !vilka.length || vilka.includes(k)).map(k => kor[k]().catch(e => { throw Object.assign(e, { message: k + ': ' + e.message }); })));
  await wb.close(); server.close(); assert.deepStrictEqual(fel, []); console.log('Akvariet fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
