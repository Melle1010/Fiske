// Kontrollerar att Behåll och Sälj på fångstkortet inte syns eller går att trycka på förrän hela värdet är framme (prototyp/valknappar.js), att kortet
// inte har ett tomt rum för dem innan dess utan växer när de kommer, och att den som trycker fort för att snabba på uppräkningen aldrig råkar sälja eller behålla fisken.
// Kör: node test/valknappar.js (behöver Playwright, drygt 1 min), eller en del i taget: node test/valknappar.js snabbt (delar: vantar, snabbt, skarmar, vrids, lugnt, fel).
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [], wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(o = {}, trasig) {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o })).newPage(); await require('./utan-slump.js')(s); if (!trasig) s.on('pageerror', e => fel.push(e.stack));
    await s.addInitScript(() => { Element.prototype.requestFullscreen = async () => {}; });      // annars går spelet till helskärm vid första trycket (helskarm.js)
    await s.route('**/pov3d.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));      // kortet är detsamma utan 3D-vyn, men går mycket fortare här
    await s.goto(`http://localhost:${server.address().port}/`); await s.waitForFunction(() => window.Valknappar && window.__bat && window.__bat.redo, null, { timeout: 30000 }); await s.click('#flikar [data-v=hinken]');      // kartan ritas inte i den här fliken, så proven går fortare
    await s.evaluate(() => {
      for (const a of window.ARTER) SPEL.S.idx[a.id] = { antal: 1, tyngst: 1e6, bast: 1, forst: 1, storlek: {}, look: {}, orig: {} };
      VADER.prova = { regn: 0 }; window.q = x => document.querySelector(x); window.bild = () => new Promise(requestAnimationFrame);
      Fiske.procentFran = 0; window.sparat = () => { const d = JSON.parse(localStorage['fiske-prototyp-v1']); return [d.hink.map(f => f.pris).join(), d.pengar]; };
      window.knappar = () => [...document.querySelectorAll('.fangst .knappar .knapp')].map(k => getComputedStyle(k)), window.syns = () => knappar().some(k => k.visibility !== 'hidden'), window.oppna = () => knappar().every(k => k.visibility !== 'hidden' && k.pointerEvents !== 'none');
      // kortet: överkanten, höjden, och luften mellan rutorna Vikt och Värd och kortets nederkant
      window.kortet = () => { const k = q('.fangst').getBoundingClientRect(), f = q('.fakta').getBoundingClientRect(); return { x: k.left, b: k.width, topp: k.top, h: k.height, luft: k.bottom - f.bottom }; };
      window.visa = (pris, regn, mer) => { const f = { uid: Date.now(), sp: 'mort', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 3.4, t: 1, pris, ...mer }; if (regn) { f.regn = f.pris; f.pris = Math.round(f.pris * 1.2); } SPEL.S.hink.length = 0; SPEL.S.pengar = 0; SPEL.spara(); window.klar = false; Fiske.visaFangst(f).then(() => { window.klar = true; }); return f.pris; };
    });
    return s;
  }
  const landat = s => s.waitForFunction(() => q('#lager [data-a=behall]')?.onclick, null, { timeout: 20000, polling: 'raf' }), oppet = s => s.waitForFunction(() => oppna(), null, { timeout: 20000, polling: 'raf' });
  const mitten = (s, knapp) => s.evaluate(k => { const r = q(`#lager [data-a=${k}]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, knapp);
  const val = (s, vad, ratt) => s.waitForFunction(() => klar, null, { timeout: 5000 }).then(() => s.evaluate(() => sparat())).then(r => assert.deepStrictEqual(r, ratt, vad));

  async function vantar() {      // knapparna syns inte förrän hela priset är framme, och kortet slutar direkt under rutorna tills dess. Sedan växer det neråt, så att knapparna alltid har kortet bakom sig
    await Promise.all([[[46], [2300, false, { look: 'diamant' }]], [[340], [1000, true]]].map(async fall => {
      const s = await oppna(); for (const [i, f] of fall.entries()) {
        const r = await s.evaluate(async f => {
          const pris = visa(...f); while (!q('.fangst')) await bild(); const kort = q('.fangst'), matt = () => [kort.offsetTop, kort.offsetHeight, q('.fakta').offsetTop, q('.fakta').offsetHeight].join(), forst = matt(), tal = q('.vtal'), blir = kort.offsetHeight + +kort.dataset.vaxer; let tidigt = 0, n = 0, framme = 0, andrat = '', fore, flyttat = 0, sticker = 0, storst = 0;
          const vaxer = () => { const r = kortet(); storst = Math.max(storst, r.h - fore.h); if (Math.abs(r.topp - fore.topp) > .6) flyttat++; for (const k of document.querySelectorAll('.fangst .knappar .knapp')) if (k.getBoundingClientRect().bottom > r.topp + r.h) sticker++; };
          while (!syns()) { fore = kortet(); await bild(); n++; if (!syns() && matt() !== forst) andrat = matt(); if (syns() && +tal.dataset.varde < pris) tidigt++; if (!framme && +tal.dataset.varde >= pris) framme = performance.now(); q('.fangst [data-a=salj]').focus(); if (document.activeElement.dataset.a && !syns()) tidigt++; }
          const kom = performance.now() - framme; let last = 0; while (!oppna()) { vaxer(); await bild(); last++; } const gungar = q('.vk-svep') !== null, traff = k => { const b = k.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return k.contains(e); }; let missar = 0; const t1 = performance.now(); while (performance.now() - t1 < 1100) { missar += [...document.querySelectorAll('.fangst .knappar .knapp')].filter(k => !traff(k)).length; vaxer(); await bild(); }      // när de tar emot tryck går de att träffa hela tiden, även medan de gungar bakåt
          return { pris, tidigt, n, kom, last, andrat, luft: fore.luft, flyttat, sticker, vuxit: kort.offsetHeight - fore.h, storst, ratt: kort.offsetHeight === Math.round(blir) && !('vaxer' in kort.dataset) && ![...kort.style].some(k => !k.startsWith('--')), gungar, missar, efter: [...document.querySelectorAll('[class*=vk-]')].length, still: knappar().map(k => k.transform), sparat: sparat(), klar };
        }, f), vad = `${f[0]} kr: ${JSON.stringify(r)}`;
        assert.deepStrictEqual([r.tidigt, r.missar, r.andrat, r.flyttat, r.sticker, r.ratt, r.gungar, r.efter, r.still, r.sparat, r.klar], [0, 0, '', 0, 0, true, true, 0, ['none', 'none'], ['', 0], false], vad); assert(r.luft > 14 && r.luft < 30 && r.vuxit > 60 && r.storst > r.vuxit && r.storst < r.vuxit * 1.15, vad); assert(r.n > 20 && r.last > 1 && r.kom > 150 && r.kom < 700, vad);
        const knapp = i ? 'salj' : 'behall'; await s.tap(`#lager [data-a=${knapp}]`); await val(s, vad, i ? ['', r.pris] : [String(r.pris), 0]);
      } await s.context().close();
    }));
  }
  async function snabbt() {      // man trycker om och om igen precis där knapparna kommer: det snabbar på uppräkningen men väljer inget. Efter en liten paus väljer man som vanligt
    await Promise.all(['salj', 'behall'].map(async knapp => {
      const s = await oppna(), forsta = await s.evaluate(() => visa(2300, true)); await landat(s); await s.touchscreen.tap(6, 6); await oppet(s); await s.waitForTimeout(900); const p = await mitten(s, knapp); await s.tap('#lager [data-a=behall]'); await val(s, 'första kortet', [String(forsta), 0]);      // där kommer knappen att vara
      for (const paus of [40, 110, 180]) {
        const pris = await s.evaluate(() => visa(2300, true)), vad = `${knapp}, ${paus} ms mellan trycken`; await landat(s); await s.waitForTimeout(200);
        const tryck = await s.evaluate(async ([[x, y], paus]) => {      // trycken görs inne i sidan, så att de kommer precis så tätt som de ska
          let sett = 0, n = 0; while (!sett || performance.now() - sett < 1100) { const e = document.elementFromPoint(x, y); for (const typ of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(typ, { bubbles: true, clientX: x, clientY: y })); e.click(); n++; await new Promise(r => setTimeout(r, paus)); if (!sett && syns()) sett = performance.now(); } return n;
        }, [p, paus]); assert.deepStrictEqual(await s.evaluate(() => [klar, sparat()]), [false, ['', 0]], `${vad}: inget är valt efter ${tryck} tryck`); assert(tryck > 5, vad);      // man trycker mer än en sekund efter att de har kommit fram
        await oppet(s); await s.touchscreen.tap(...p); await val(s, vad, knapp === 'salj' ? ['', pris] : [String(pris), 0]);
      }
      // ett finger som sattes ner innan knappen fanns och lyfts när den har kommit väljer inte heller
      const pris = await s.evaluate(() => visa(340)), c = await s.context().newCDPSession(s); await landat(s); const [x, y] = p; await s.touchscreen.tap(6, 6); await s.waitForTimeout(250); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await s.waitForFunction(() => syns(), null, { polling: 'raf' }); await s.waitForTimeout(420); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await s.waitForTimeout(80); assert.deepStrictEqual(await s.evaluate(() => [klar, sparat()]), [false, ['', 0]], 'fingret låg redan där'); await oppet(s); await s.touchscreen.tap(x, y); await val(s, 'sedan', knapp === 'salj' ? ['', pris] : [String(pris), 0]); await s.context().close();
    }));
  }
  async function skarmar() {     // inget tomt rum innan de kommer. Sedan ligger knapparna under sina rutor, innanför kortet, och kortets överkant och bredd är desamma
    const alla = [[320, 568], [360, 640], [390, 844], [667, 330], [844, 390], [820, 1180], [1280, 650], [1440, 900]]; await Promise.all([0, 1].map(async del => { for (const [i, [width, height]] of alla.entries()) if (i % 2 === del) {
      const s = await oppna({ viewport: { width, height } }); await s.evaluate(() => { visa(12345678, false, { sp: ARTER.find(a => /svartmunnad/i.test(a.namn)).id }); }); await landat(s); const fore = await s.evaluate(() => ({ ...kortet(), vaxer: +q('.fangst').dataset.vaxer })), vad = `${width}x${height}: ${JSON.stringify(fore)}`; assert(fore.luft < 45, 'tomt rum ' + vad); await s.touchscreen.tap(6, 6); await oppet(s); await s.waitForTimeout(900);
      const r = await s.evaluate(() => { const R = x => q(x).getBoundingClientRect(), k = R('.fangst'); return ['behall', 'salj'].map((a, i) => { const b = R(`#lager [data-a=${a}]`), f = R(`.fakta > div:nth-child(${i + 1})`); return Math.abs(b.left - f.left) < 2 && Math.abs(b.right - f.right) < 2 && b.top >= f.bottom && b.bottom < k.bottom && b.bottom <= innerHeight; }); }), e = await s.evaluate(() => kortet());
      assert.deepStrictEqual([r, [e.x - fore.x, e.b - fore.b, e.topp - fore.topp, e.h - fore.h - fore.vaxer].map(v => Math.abs(v) < 1)], [[true, true], [true, true, true, true]], `${vad} ${JSON.stringify(e)}`); await s.context().close();
    } }));
  }
  async function vrids() {       // telefonen vrids medan man väntar, eller precis när kortet växer: det blir ändå som om man hade hållit den så från början
    const s = await oppna(), staende = { width: 390, height: 760 }, liggande = { width: 844, height: 390 }, runt = o => Object.values(o).map(Math.round), visad = () => s.evaluate(() => visa(2300)).then(() => landat(s)), sist = async () => { await oppet(s); await s.waitForTimeout(900); const r = await s.evaluate(() => kortet()); await s.tap('#lager [data-a=behall]'); await s.waitForFunction(() => klar); return runt(r); };
    for (const [fran, till] of [[staende, liggande], [liggande, staende]]) {
      await s.setViewportSize(till); await visad(); const vantar = runt(await s.evaluate(() => kortet())), klart = await sist();
      await s.setViewportSize(fran); await visad(); await s.setViewportSize(till); await s.waitForTimeout(100); assert.deepStrictEqual(runt(await s.evaluate(() => kortet())), vantar, 'vrids medan man väntar'); assert.deepStrictEqual(await sist(), klart, 'och när knapparna har kommit');
      await s.setViewportSize(fran); await visad(); await s.waitForFunction(() => syns(), null, { polling: 'raf' }); await s.setViewportSize(till); assert.deepStrictEqual(await sist(), klart, 'vrids medan det växer');
    } await s.context().close();
  }
  async function lugnt() {       // mindre rörelse i telefonens inställningar: kortet får sin nya storlek direkt, och de tonas fram utan att gunga
    const s = await oppna({ reducedMotion: 'reduce' }), pris = await s.evaluate(() => visa(2300, true)); await landat(s); await s.waitForFunction(() => syns(), null, { timeout: 3000, polling: 'raf' }); assert.deepStrictEqual(await s.evaluate(() => [q('.vk-svep'), q('.vk-faller'), q('.fangst .knappar .knapp').getAnimations().length, q('.fangst').getAnimations().length, q('.fangst.vk-trang')]), [null, null, 0, 0, null]); await s.tap('#lager [data-a=salj]'); await val(s, 'mindre rörelse', ['', pris]); await s.context().close();
  }
  async function trasigt() {     // går en bonus sönder, eller blir den aldrig klar, kommer knapparna ändå fram, så att ingen fastnar på kortet
    const s = await oppna({}, true); await s.evaluate(() => { window.riktig = Regnbonus.folj; }); for (const hur of ['går sönder', 'blir aldrig klar']) {
      const pris = await s.evaluate(hur => { Regnbonus.folj = (...a) => { const b = riktig(...a); return b && { ...b, droppe: () => { if (hur === 'går sönder') throw new Error('trasig'); return new Promise(() => {}); } }; }; Valknappar.SENAST = hur === 'går sönder' ? 6e4 : 5000; return visa(2300, true); }, hur);
      await landat(s); await s.tap('#lager [data-a=behall]', { timeout: 9000 }); await val(s, 'en bonus ' + hur, [String(pris), 0]);
    } await s.context().close();
  }

  const vilka = process.argv[2], delar = { vantar, snabbt, skarmar, vrids, lugnt, fel: trasigt }; assert(!vilka || delar[vilka], 'delarna heter ' + Object.keys(delar)); for (const d of [['vantar'], ['snabbt'], ['skarmar', 'vrids'], ['lugnt', 'fel']]) await Promise.all(d.filter(n => !vilka || vilka === n).map(n => delar[n]()));
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Behåll och Sälj kommer fram när värdet är klart: alla prov går igenom');
})().catch(e => { console.error(e); process.exit(1); });
