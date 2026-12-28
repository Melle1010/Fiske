// Kontrollerar båtens utseende (prototyp/batstil.js, batvy.js och batsaker.js) i det riktiga spelet: vyn i butiken, att det sparas och låses upp,
// att 3D-vyn fungerar med det egna utseendet och när andra båtar är i närheten, och att en båt utan eget utseende är orörd.
// Sist provas båtarna i de andra världarna (varldar/<värld>/batar.js): att alla filer finns, att formen håller sig till måtten, och att utseendet följer med mellan världarna.
// Kör: node test/batstil.js (behöver Playwright, tar ett par minuter), eller node test/batstil.js varldar för bara båtarna i de andra världarna och
// node test/batstil.js saker för bara världarnas egna saker (batvarldar.js). Ingen riktig server används.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/json' };
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
const spel = (o = {}) => ({ pengar: 41250, hink: [], idx: {}, kombo: {}, ljud: false, uid: 1, utr: { ager: ['bambu', 'mask', 'traeka', 'plast'], spo: 'bambu', bete: 'mask', bat: 'plast' }, ...o });

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND'] });
  async function oppna(save, varld = '') {
    const s = await (await wb.newContext({ viewport: { width: 390, height: 760 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(String(e.stack)));
    await s.routeWebSocket(/.*/, () => {});
    // klockan stegas för hand, så att testet inte beror på hur snabb datorn är
    await s.addInitScript(save => { if (!sessionStorage.getItem('igang')) { sessionStorage.setItem('igang', 1); localStorage.setItem('fiske-prototyp-v1', JSON.stringify(save)); } let ko = [], id = 0, t = performance.now(); window.requestAnimationFrame = f => { ko.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { ko = ko.filter(x => x[0] !== i); }; performance.now = () => t; window.__steg = ms => { t += ms; const k = ko; ko = []; for (const [, f] of k) f(t); }; }, save);
    const till = async varld => { await s.goto(`http://localhost:${server.address().port}/${varld && '?varld=' + varld}`); await s.waitForFunction(() => window.BATVY && window.Pokal3D && window.__bat && window.POV3D && window.Online && window.Samlingar); }; await till(varld);
    const steg = (n, ms = 33) => s.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) window.__steg(ms); }, [n, ms]);
    const tills = async (fn, vad) => { for (let i = 0; i < 400; i++) { await steg(1); if (await s.evaluate(fn)) return; await s.waitForTimeout(40); } throw new Error('Väntade förgäves på: ' + vad); };
    return { s, steg, tills, till };
  }
  const andra = (s, [a, c] = ['plast', 'snabb'], fler = []) => s.evaluate(([typA, typB, fler]) => { const b = __bat.bat, a = b.h - __bat.fiskPos.r, q = (d, v) => [Math.round(b.x + Math.cos(a) * d - Math.sin(a) * v), Math.round(b.y + Math.sin(a) * d + Math.cos(a) * v)]; Online.taEmot([1, [['a1', ...q(420, -150), a + 1.2, 0, 0, typA, 'Kalle', 12], ['b2', ...q(480, 130), a + 1.9, 0, 1, typB, 'Bo', 40, 1, 'guld/lagor/pirat/gadda,,/slinga,vatten,mas/'], ...fler.map(([id, typ]) => [id, ...q(640, 10), a + 1, 0, 0, typ, 'Nils', 3])], []]); }, [a, c, fler]);
  const fiska = async ({ s, steg }) => { await s.evaluate(() => __bat.kasta()); await steg(20, 50); await steg(30, 60); const l = await s.evaluate(() => POV3D.lage()); assert.strictEqual(l.lage, 'inne', '3D-vyn ska vara igång'); assert(l.trianglar > 5e4, 'och rita något'); };

  // ---------- båtarna i de andra världarna ----------
  const FILER = ['', '-skrov', '-farg', '-yta', '-norm'].map(x => x + '.webp').concat('-hojd.png');
  async function varldarna() {
    const kod = 'guld/rand/sverige/gadda,pokal-hemsjon,rekord/slinga,vatten,fyr,livboj,mas/'; let t = null; const { allaStilar } = await import('../server/src/bottstil.js'), { VARLDAR } = await import('../server/src/varldar.js'), bottar = Object.fromEntries(Object.values(VARLDAR).map(v => [v.id, allaStilar(v)]));
    for (const [varld, bat, andras] of [['nordamerika', 'na_bat6', ['na_bat1', 'na_bat4']], ['amazonas', 'am_bat4', ['am_bat3', 'am_bat7']], ['afrika', 'af_bat3', ['af_bat8', 'af_bat5']], ['korallhavet', 'ko_bat3', ['ko_bat1', 'ko_bat9']], ['urtiden', 'ur_bat3', ['ur_bat1', 'ur_bat10']]]) {
      if (t) await t.till(varld); else t = await oppna(spel({ batstil: { farg: 'guld', monster: 'rand', flagga: 'sverige', trofeer: ['gadda', 'pokal-hemsjon', 'rekord'], prylar: ['slinga', 'vatten', 'fyr', 'livboj', 'mas'] } }), varld);
      const { s, tills } = t; assert.strictEqual(await s.evaluate(() => BATSTIL.kod), kod, `${varld}: utseendet följer med mellan världarna`);
      // varje båt: bilderna finns, och formen är inte mycket bredare än mahognybåten (kollisionen på kartan är densamma för alla) och aldrig längre än bilden
      const batar = await s.evaluate(() => VARLD.data.batar.map(b => ({ id: b.id, paddel: !!b.paddel, motor: !!b.motor, lang: b.lang, mitt: b.mitt, bild: b.bild }))), mapp = path.join(rot, 'img', 'varldar', varld, 'bat'), form = JSON.parse(fs.readFileSync(path.join(mapp, 'form.json'), 'utf8'));
      for (const [i, b] of batar.entries()) {
        for (const f of [...FILER, ...(b.paddel ? ['-ror.webp'] : [])]) assert(fs.existsSync(path.join(mapp, b.id + f)), `${b.id}${f} saknas`);
        assert(b.bild.startsWith(`img/varldar/${varld}/bat/`), `${b.id}: bilden ligger i fel mapp`); assert.strictEqual(b.motor, i > 0, `${b.id}: bara den första är utan motor`); assert.deepStrictEqual([form[b.id].w, -form[b.id].x0], [b.lang, b.mitt], `${b.id}: lang och mitt stämmer inte med form.json`);
      }
      const matt = await s.evaluate(async () => { const { Box3 } = await import('./tre.js'), ut = {}; for (const b of VARLD.data.batar) { const g = await BAT3D.delar(b.id, { fin: .3 }), l = new Box3().setFromObject(g), f = await BAT3D.matt(b.id), k = Math.max(...f.form.kontur.map(p => Math.abs(p[1]))) / 100; ut[b.id] = [g.children.length, l.min.x, l.max.x, Math.max(k, -l.min.z, l.max.z), l.max.y, f.yta(-.09, 0), Object.entries(f.plats).flatMap(([id, p]) => id === 'trofe' ? p.map(q => [id, ...q]) : id !== 'hav' && p.length ? [[id, ...p]] : []).filter(([, x, z]) => !(f.yta(x, z) > .02)).map(p => p[0])]; } return ut; });
      for (const [id, [n, x0, x1, bredd, hojd, sits, utanfor]] of Object.entries(matt)) { const { lang, mitt } = batar.find(b => b.id === id); assert(n > 0 && [x0, x1, bredd, hojd].every(Number.isFinite), `${id}: delarna`); assert(x0 * 100 >= -mitt - 3 && x1 * 100 <= lang - mitt + 3, `${id}: något sticker utanför bilden (${x0.toFixed(2)} till ${x1.toFixed(2)})`); assert(bredd <= (id === 'ko_bat1' ? 1.2 : 1), `${id}: för bred (${bredd.toFixed(2)})`); assert(sits > .26 && sits < .42, `${id}: gubbens plats är på fel höjd (${sits.toFixed(2)})`); assert.deepStrictEqual(utanfor, [], `${id}: står utanför båten`); }
      // en av dem med färg, mönster, flagga, troféer, prylar och lampor. Varje värld är sin egen server (online.js), så bara båtar härifrån kommer hit
      await s.evaluate(b => { SPEL.S.utr.ager.push(b); SPEL.S.utr.bat = b; BATSTIL.satt(BATSTIL.tolka(BATSTIL.kod)); }, bat); await tills(() => BATSTIL.min() && BATSTIL.min().kod === BATSTIL.kod, `bilden av ${bat}`); assert(await s.evaluate(() => !!BATSTIL.min().skrov), `${bat}: bilden till 3D-vyn`);
      await andra(s, andras); await tills(() => [...Online.andra.values()].every(o => !o.stil || o.utseende), 'de andras båtar');
      // bottarnas båtar är ritade i förväg, med Nordens pokaler på, och ligger i världens egen mapp
      await s.evaluate(b => { window.__bott = b.slice(0, 2); }, bottar[varld].find(([b, k]) => b === andras[0] && k.includes('pokal-'))); await tills(() => { const b = BATSTIL.bilden(...__bott); return b && b.bild; }, 'en botts båt');
      assert((await s.evaluate(() => BATSTIL.bilden(...__bott).bild.src)).includes(`/img/varldar/${varld}/batstil/fardiga/`), `${varld}: bottens båt ska vara ritad i förväg`);
      if (varld === 'korallhavet') { await tills(() => POV3D.lage().varm === 3, '3D-vyn'); await fiska(t); }
      assert.deepStrictEqual(fel, [], varld);
    }
    await t.s.context().close();
  }
  if (process.argv[2] === 'varldar') { await varldarna(); await wb.close(); server.close(); console.log('Båtarna i de andra världarna fungerar.'); return; }

  // ---------- världarnas egna saker: syns när man har varit där, och räknas bara där ----------
  async function sakerna() {
    // ett spel från före de här sakerna, som redan är i Amazonas och har mycket gjort i Norden. Där är allt i Amazonas på noll
    const fisk = (n, o = {}) => ({ antal: n, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: {}, bastF: null, ...o }), forr = { batUpp: { 'farg-rod': 1, 'flagga-pirat': 1 }, batMott: { natt: 500, haj: 30 }, batstil: { farg: 'rod', monster: 'inget', flagga: 'pirat', trofeer: [null, null, null], prylar: ['fika', 'burk'] } };
    const t = await oppna(spel({ ...forr, idx: { gadda: fisk(400), abborre: fisk(300) }, biljetter: { nordamerika: 1, amazonas: 1 } }), 'amazonas'), { s, steg, tills } = t;
    await s.evaluate(() => { window.__sak = n => { const [typ, ...id] = n.split('-'), x = BATSTIL.LISTOR[typ].find(x => x.id === id.join('-')), k = BATSTIL.krav(typ, x); return [BATSTIL.synlig(typ, x), k.klar, k.nu, k.mal, k.text]; }; });
    const sak = n => s.evaluate(n => __sak(n), n);
    assert.deepStrictEqual(await sak('farg-am_arabla'), [true, false, 0, 50, 'Fånga 50 fiskar i Amazonas'], '700 fiskar i Norden räknas inte här'); assert.deepStrictEqual(await sak('pryl-am_fluga'), [true, false, 0, 100, 'Fånga 100 fiskar på natten i Amazonas']);
    assert.strictEqual((await sak('farg-na_lonn'))[0], true, 'biljetten till Nordamerika räcker för att se sakerna'); assert.strictEqual((await sak('farg-ko_korall'))[0], false, 'Korallhavet är inte upptäckt än');
    assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.batUpp['flagga-pirat'], BATSTIL.kod]), [1, 'rod/inget/pirat/,,/burk,fika/'], 'det man hade är orört');
    // det man gör räknas här och i allt, men inte i en annan värld
    await s.evaluate(() => { const S = SPEL.S; DYGN.prova = 23; for (let i = 0; i < 3; i++) registrera(skapaFisk(ARTER[i].id, 'normal', 'vanlig', 'vanlig')); BATSTIL.mott('haj'); });
    assert.deepStrictEqual([(await sak('farg-am_arabla'))[2], (await sak('pryl-am_fluga'))[2], (await sak('farg-na_lonn'))[2], (await sak('pryl-na_pumpa'))[2]], [3, 3, 0, 0]); assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.batMott.natt, SPEL.S.batMott.am_natt, SPEL.S.batMott.haj, SPEL.S.batMott.am_haj]), [503, 3, 31, 1]);
    await s.evaluate(() => { SPEL.S.idx[ARTER[0].id].antal = 60; (SPEL.S.omraden ||= {}).svartafloden = 1; BATSTIL.kolla(); }); assert.deepStrictEqual(await s.evaluate(() => ['farg-am_arabla', 'flagga-am_brasilien', 'farg-na_lonn', 'flagga-am_peru'].map(k => SPEL.S.batUpp[k])), [0, 0, undefined, undefined], 'nya, inte sedda än');
    await s.evaluate(() => { const S = SPEL.S; for (const a of Samlingar.SJOAR[0].arter) S.idx[a.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: {}, orig: {}, bastF: null }; Samlingar.kolla(); BATSTIL.mott('am_urelal'); }); assert.deepStrictEqual([(await sak('trofe-pokal-flodbyn'))[1], (await sak('trofe-am_urelal'))[1], (await sak('trofe-pokal-hemsjon'))[1]], [true, true, false], 'områdets pokal och bossen');
    // köp: bara i sin egen värld
    assert.deepStrictEqual(await s.evaluate(() => { const S = SPEL.S; S.pengar = 5000; return [BATSTIL.kop('pryl', 'na_tina'), BATSTIL.kop('pryl', 'am_frukt'), S.pengar]; }), [false, true, 3200]); assert.strictEqual((await sak('pryl-na_tina'))[4], 'Går att köpa när du är i Nordamerika');
    // vyn: sakerna ligger under sin värld, den man är i först. Två prylar på samma plats byter med varandra
    await s.click('#flikar [data-v=butik]'); await s.click('#butikFlikar [data-f=bat]'); await s.click('[data-utseende]'); await tills(() => BATVY.redo, 'vyn'); await steg(30); assert.match(await s.textContent('.bd-samlat'), /^\d+ av 126 upplåsta$/);      // 64 + 30 + 32
    await s.click('.bd-flikar [data-f=pryl]'); await steg(5); assert.deepStrictEqual((await s.locator('.bd-rutor .bd-varld').allTextContents()).map(t => t.replace(/\d.*/, '').trim()), ['Amazonas', 'Norden', 'Nordamerika']); assert.strictEqual(await s.locator('.bd-rutor [data-id^=ko_]').count(), 0);
    assert.strictEqual(await s.locator('.bd-rutor [data-id=fika].vald').count(), 1); await s.click('.bd-rutor [data-id=am_frukt]'); await steg(5); assert.deepStrictEqual(await s.evaluate(() => [...BATVY._test.stil.prylar]), ['burk', 'am_frukt'], 'fruktkorgen står där fikat stod'); await s.click('.bd-rutor [data-id=fika]'); await steg(5); assert.deepStrictEqual(await s.evaluate(() => [...BATVY._test.stil.prylar]), ['burk', 'fika']);
    await s.click('.bd-rutor [data-id=am_frukt]'); await s.click('.bd-flikar [data-f=farg]'); await s.click('.bd-rutor [data-id=am_arabla]'); await steg(20); await s.click('.bd-klar'); await tills(() => BATSTIL.min() && BATSTIL.min().kod === BATSTIL.kod, 'bilden av båten'); assert.strictEqual(await s.evaluate(() => BATSTIL.kod), 'am_arabla/inget/pirat/,,/burk,am_frukt/');
    // allt från dashboarden = världarna man har varit i. En enda sak går att ge ändå, och syns då
    await s.evaluate(() => BATSTIL.lasUpp('*')); assert.deepStrictEqual(await s.evaluate(() => { const l = Object.entries(BATSTIL.LISTOR).flatMap(([typ, l]) => l.filter(x => x.krav).map(x => [x.varld || 'norden', BATSTIL.krav(typ, x).klar])); return ['norden', 'nordamerika', 'amazonas', 'afrika', 'korallhavet'].map(v => new Set(l.filter(x => x[0] === v).map(x => x[1])).size === 1 && l.find(x => x[0] === v)[1]); }), [true, true, true, false, false]);
    await s.evaluate(() => BATSTIL.lasUpp('pryl-ko_hjalm')); assert.deepStrictEqual((await sak('pryl-ko_hjalm')).slice(0, 2), [true, true]);
    // hemma igen syns båten likadan, och det som är kvar att göra i Amazonas räknas från det som är sparat
    await s.evaluate(() => { delete SPEL.S.batUpp['farg-am_arabla']; delete SPEL.S.batUpp['trofe-varld-amazonas']; SPEL.spara(); }); await t.till(''); await s.evaluate(() => { window.__k = (typ, id) => { const k = BATSTIL.krav(typ, BATSTIL.LISTOR[typ].find(x => x.id === id)); return [k.klar, k.nu, k.mal]; }; });
    if (await s.evaluate(() => VARLD.hemma)) { const k = await s.evaluate(() => [__k('farg', 'am_arabla'), __k('trofe', 'varld-amazonas')]); assert.deepStrictEqual(k[0].slice(0, 1), [true]); assert(k[1][1] > 0 && k[1][2] > 100, 'arterna i Amazonas: ' + k[1]); }
    assert.deepStrictEqual(fel, []); await s.context().close();
  }
  if (process.argv[2] === 'saker') { await sakerna(); await wb.close(); server.close(); console.log('Världarnas egna saker fungerar.'); return; }

  // ---------- en båt utan eget utseende, med andra båtar i närheten ----------
  {
    const t = await oppna(spel()), { s, tills } = t; assert.strictEqual(await s.evaluate(() => BATSTIL.kod), ''); await andra(s);
    await tills(() => POV3D.lage().varm === 3 && [...Online.andra.values()].every(o => !o.stil || o.utseende), '3D-vyn och de andra båtarna'); await fiska(t);
    assert.deepStrictEqual(await s.evaluate(() => [...Online.andra.values()].map(o => [o.stil, !!o.utseende])), [['', false], ['guld/lagor/pirat/gadda,,/slinga,vatten,mas/', true]]);
    assert.strictEqual(await s.evaluate(() => BATSTIL.min()), null); assert(!('batstil' in await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')))), 'inget sparas om utseendet förrän man har ändrat det');
    await s.context().close();
  }
  // ---------- vyn i butiken ----------
  const t = await oppna(spel({ batUpp: { 'farg-rod': 1, 'flagga-regnbage': 1 }, idx: { karp: { antal: 3, tyngst: 32.4, bast: 300, forst: 1, storlek: { stor: 1 }, look: { guldig: 1 }, orig: { vild: 1 }, bastF: null } } })), { s, steg, tills } = t;
  await s.click('#flikar [data-v=butik]'); await s.click('#butikFlikar [data-f=bat]'); await s.click('[data-utseende]'); await tills(() => BATVY.redo, 'vyn'); await steg(30);
  assert(!await s.evaluate(() => Uppdatering.lugnt && Uppdatering.lugnt()), 'spelet laddar inte om medan vyn är öppen');
  assert.match(await s.textContent('.bd-samlat'), /^3 av 64 upplåsta$/); assert(!await s.isVisible('.bd-slump'), 'inget att slumpa än');      // rod och regnbage (sparade) och rekord (32 kg)
  // köp: en som man har råd med, en som är för dyr och en som är till för den som har köpt allt annat
  await s.click('.bd-rutor [data-id=rod]'); await s.click('.bd-rutor [data-id=vit]'); await s.click('.bd-kop'); await steg(5); assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.pengar, SPEL.S.batUpp['farg-vit'], BATSTIL.kop('farg', 'vit'), SPEL.S.pengar]), [40750, 1, false, 40750], 'köpt en gång, och bara en gång');
  assert(await s.evaluate(() => document.querySelector('.bd-rutor [data-id=vit]').classList.contains('vald')), 'det man köper sätts på båten');
  await s.click('.bd-rutor [data-id=svart]'); await steg(2); assert.match((await s.textContent('.bd-info')).replace(/\s/g, ' '), /Kostar 60 000 kr, du har 40 750 kr/); assert(!await s.$('.bd-kop'));
  assert.deepStrictEqual(await s.evaluate(() => { SPEL.S.pengar = 9e6; const ut = [BATSTIL.kop('farg', 'guld')]; SPEL.S.pengar = 40750; return [...ut, SPEL.S.pengar]; }), [false, 40750], 'guld går inte att köpa förrän allt annat är köpt');
  await s.click('.bd-rutor [data-id=gron]'); await steg(2); assert.match(await s.textContent('.bd-info'), /Fånga 15 gäddor 0 av 15/); assert.strictEqual(await s.evaluate(() => SPEL.S.batUpp['farg-gron']), undefined);
  // den som hade regnbågsflaggan har Norrlandsflaggan nu. En lampa är gratis, och en billig köps
  await s.click('.bd-flikar [data-f=flagga]'); assert.strictEqual(await s.textContent('.bd-rutor [data-id=regnbage] .bd-namn'), 'Norrland'); await s.click('.bd-rutor [data-id=regnbage]'); await steg(5); assert(await s.evaluate(() => document.querySelector('.bd-rutor [data-id=regnbage]').classList.contains('vald')));
  await s.click('.bd-flikar [data-f=pryl]'); await s.click('.bd-rutor [data-id=burk]'); await s.click('.bd-rutor [data-id=fotogen]'); await s.click('.bd-kop'); await steg(10); assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.pengar, BATVY._test.stil.prylar]), [39550, ['burk', 'fotogen']]);
  await s.click('.bd-flikar [data-f=trofe]'); await steg(10); await s.click('.bd-rutor [data-id=pokal-hemsjon]'); await s.click('.bd-rutor [data-id=rekord]'); await steg(40); await s.click('.bd-klar');      // sjöns pokal är låst: inget händer med båten
  await tills(() => BATSTIL.min() && BATSTIL.min().kod === BATSTIL.kod, 'bilden av båten');
  const sparat = await s.evaluate(() => JSON.parse(localStorage.getItem('fiske-prototyp-v1')));
  assert.deepStrictEqual(sparat.batstil, { farg: 'vit', monster: 'inget', flagga: 'regnbage', flote: 'rodvit', trofeer: ['rekord', null, null], prylar: ['burk', 'fotogen'] }); assert.strictEqual(sparat.pengar, 39550);
  assert(await s.evaluate(() => document.querySelector('.sak-bat[src^=blob]')), 'butiken visar den egna båten');
  // alla krav har en text och går att räkna, och fångster, nätter, hajar, sjöar och sagofiskar räknas
  assert.deepStrictEqual(await s.evaluate(() => Object.entries(BATSTIL.LISTOR).flatMap(([typ, l]) => l.filter(x => x.krav).map(x => [typ + '-' + x.id, BATSTIL.krav(typ, x)])).filter(([, k]) => !k.klar && (!k.text || /undefined|NaN/.test(JSON.stringify(k)) || !k.pris && !(k.nu >= 0))).map(x => x[0])), []);
  await s.evaluate(() => { window.__k = (typ, id) => { const k = BATSTIL.krav(typ, BATSTIL.LISTOR[typ].find(x => x.id === id)); return k.klar || k.nu; }; DYGN.prova = 12; registrera(skapaFisk('gadda', 'normal', 'vanlig', 'vanlig')); DYGN.prova = 23; registrera(skapaFisk('gadda', 'normal', 'vanlig', 'vanlig')); });
  assert.deepStrictEqual(await s.evaluate(() => [__k('farg', 'gron'), __k('pryl', 'lykta'), __k('flagga', 'sverige')]), [2, 1, true], 'två gäddor, en av dem på natten, och fem fiskar i allt'); assert(await s.evaluate(() => BATSTIL.nagotNytt()));
  await s.evaluate(() => { for (const x of Samlingar.SJOAR[0].arter) SPEL.S.idx[x.id] = { antal: 1, tyngst: 1, bast: 1, forst: 1, storlek: {}, look: { glodande: 1 }, orig: {}, bastF: null }; Samlingar.kolla(); BATSTIL.kolla(); });
  assert.deepStrictEqual(await s.evaluate(() => [__k('trofe', 'pokal-' + Samlingar.SJOAR[0].id), __k('monster', 'lagor') > 5]), [true, true], 'alla arter i en sjö ger pokalen');
  // hajen och gåvor från dashboarden låser upp
  await s.evaluate(() => { BATSTIL.mott('haj'); for (let i = 0; i < 4; i++) BATSTIL.mott('haj', 'mork'); }); assert.deepStrictEqual(await s.evaluate(() => [SPEL.S.batUpp['trofe-haj'], SPEL.S.batUpp['flagga-pirat'], __k('monster', 'hajgap'), __k('trofe', 'svartkaft')]), [0, 0, 5, 4], 'nya, inte sedda än');
  // Guldkäften kommer vid 16 guldhajar, och den som redan har en sak behåller den även om räknaren är lägre
  assert.deepStrictEqual(await s.evaluate(() => { const S = SPEL.S, har = () => 'trofe-guldkaft' in S.batUpp, ut = []; S.batMott.guldhaj = 14; BATSTIL.mott('haj', 'guldhaj'); ut.push(har()); BATSTIL.mott('haj', 'guldhaj'); ut.push(har()); S.batMott.guldhaj = 3; BATSTIL.kolla(); ut.push(har(), __k('trofe', 'guldkaft')); return ut; }), [false, true, true, true]);
  await s.evaluate(() => BATSTIL.lasUpp('*')); assert(await s.evaluate(() => Object.entries(BATSTIL.LISTOR).every(([typ, l]) => l.every(x => BATSTIL.krav(typ, x).klar === !x.varld))), 'de andra världarnas saker är inte upptäckta än');
  // ---------- 3D-vyn med det egna utseendet, dag och natt ----------
  await s.evaluate(() => BATSTIL.satt({ ...SPEL.S.batstil, prylar: BATSTIL.PRYLAR.filter(p => !p.varld).map(p => p.id) })); await tills(() => BATSTIL.min() && BATSTIL.min().kod === BATSTIL.kod, 'bilden av båten med alla prylar');
  await s.click('#flikar [data-v=bat]'); await andra(s); await s.evaluate(() => { DYGN.prova = 0; }); await tills(() => POV3D.lage().varm === 3 && [...Online.andra.values()].every(o => !o.stil || o.utseende), '3D-vyn'); await fiska(t);
  await s.evaluate(() => { DYGN.prova = 12; }); await steg(3);
  await s.context().close(); await sakerna(); await varldarna();
  assert.deepStrictEqual(fel, []); await wb.close(); server.close(); console.log('Båtens utseende fungerar.');
})().catch(e => { console.error(e); process.exit(1); });
