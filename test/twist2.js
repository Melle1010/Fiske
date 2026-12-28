// Kontrollerar Afrikas, Korallhavets och Urtidens egna påhitt (prototyp/varldar/<id>/twist.js) i webbläsaren: att alla spelare ser samma sak, att ingenting blir sämre av dem,
// att båten aldrig fastnar bland flodhästarna, och att spelet startar och ritar utan fel. Kör: node test/twist2.js [afrika | korallhavet | urtiden] (behöver Playwright, cirka en minut)
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', bin: 'application/octet-stream' }, bara = process.argv[2];
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1) || 'index.html'; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'text/plain' }); s.end(d); });
const NU = 1.79e12;      // provets klocka hos servern

(async () => {
  await new Promise(r => server.listen(0, r)); const fel = [];
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND, MAP *.gstatic.com ~NOTFOUND, MAP *.workers.dev ~NOTFOUND', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // snett = så mycket telefonens klocka går fel (ms). Spelet har fått veta det av servern och sparat det (fiske-klocka)
  const spela = async (varld, snett = 0, lugnt = false) => {
    const k = await wb.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block', reducedMotion: lugnt ? 'reduce' : 'no-preference' }), s = await k.newPage(); await require('./utan-slump.js')(s);
    s.on('pageerror', e => fel.push(varld + ': ' + e.stack)); s.on('console', m => { if (m.type() === 'error' && !/ERR_NAME|Failed to load|WebSocket|navigator.vibrate/.test(m.text())) fel.push(varld + ': ' + m.text()); });
    await s.routeWebSocket(/.*/, () => {}); await s.route(/^https:/, r => r.abort());
    await s.addInitScript(({ snett, NU }) => { Element.prototype.requestFullscreen = async () => {}; localStorage.setItem('fiske-klocka', String(-snett)); const D0 = Date.now, t0 = D0(); window.__fryst = null; Date.now = () => NU + snett + (window.__fryst === null ? D0() - t0 : window.__fryst); }, { snett, NU });
    await s.goto(`http://localhost:${server.address().port}/?varld=${varld}`); await s.waitForFunction(() => window.__bat && window.__bat.redo && window.UPPLASNING && window.UPPLASNING.sparrar.length && window.TWIST && window.TWIST.klocka, null, { timeout: 60000 });
    await s.evaluate(() => { const S = SPEL.S; S.omraden = S.omraden || {}; for (const o of UPPLASNING.lista) S.omraden[o.id] = 1; UPPLASNING.byggOm(); }); return s;
  };
  // vad som ska vara lika hos alla: var djuren är vid några olika tider
  const lika = (s, varld) => s.evaluate(varld => {
    const ut = [], rund = x => Math.round(x * 10) / 10; for (const T of [0, 61e3, 7 * 6e4, 26 * 6e4, 5 * 36e5 + 1234]) {
      window.__fryst = T; DYGN.tid; const t = TWIST.klocka(), q = [rund(t)];
      if (varld === 'afrika') { for (const r of TWIST.MOTT) { const f = TWIST.flyger(r, t); q.push(rund(f.x), rund(f.y), f.bild.join()); } for (const g of TWIST.grupper) for (let i = 0; i < g.n; i++) { const e = TWIST.enligt(g, i, t); q.push(rund(e.x), rund(e.y), rund(e.niva)); } }
      else if (varld === 'urtiden') { for (const r of TWIST.REVIR) for (const g of TWIST.glodande(r, t)) q.push(g.n, rund(g.x), rund(g.y)); for (const f of TWIST.FLOCKAR) for (const d of f.D) { const p = TWIST.dinon(f, d, t); q.push(rund(p.x), rund(p.y)); } }
      else for (let x = 0; x < 45; x++) for (let y = 0; y < 30; y++) for (let k = 0; k < 3; k++) { const d = TWIST.djuret(x, y, k, t); if (d) { const p = TWIST.plats2(d, t); q.push(d.sort.n + (d.sort.bild || ''), rund(p[0]), rund(p[1])); } }
      ut.push(q);
    } window.__fryst = null; return ut;
  }, varld);

  for (const varld of ['afrika', 'korallhavet', 'urtiden']) {
    if (bara && bara !== varld) continue;
    const s = await spela(varld), s2 = await spela(varld, -7.3 * 36e5), a = await lika(s, varld), b = await lika(s2, varld); await s2.context().close();      // den andra telefonens klocka går över sju timmar fel
    assert(a.every(q => q.length > 100), 'det finns djur'); for (let i = 0; i < a.length; i++) { assert.strictEqual(a[i].length, b[i].length, `${varld}: lika många djur`); a[i].forEach((x, k) => assert(typeof x === 'number' ? Math.abs(x - b[i][k]) < 1.5 : x === b[i][k], `${varld}: tid ${i}, tal ${k}: ${x} hos den ena och ${b[i][k]} hos den andra`)); }
    const omr = await s.evaluate(() => { const ut = {}, [W, H] = __bat.varld; for (let x = 200; x < W; x += 400) for (let y = 200; y < H; y += 400) if (__bat.strand(x, y) > 60) { const o = omradeVid(x, y); if (o && o.lista) ut[o.id] = o.lista.map(x => x.art.id); } return ut; });

    // platsens tal: aldrig under det som var, och aldrig under 1. Guldplatser och kustområden behåller sitt
    const tal = await s.evaluate(varld => {
      const L = varld === 'afrika' ? TWIST.MOTT.map(r => { const t = TWIST.klocka(); for (let k = 0; k < 60; k++) for (const q of TWIST.stimmet(r, t)) if (q.a > .9) return [q.x, q.y]; return null; }).filter(Boolean) : varld === 'urtiden' ? TWIST.REVIR.map(r => { const g = TWIST.glodande(r, TWIST.klocka()).pop(); return [g.x, g.y]; }) : Object.keys(TWIST.DJUPT).map(id => TWIST.prova(id)).filter(Boolean), ut = [];
      for (const [x, y] of L) for (const p of [null, { niva: 'vanlig', namn: 'Vanlig plats', tur: 1, storlek: 1, napp: 1 }, { niva: 'guld', namn: 'Guldplats', tur: 3, storlek: 2, napp: 1.5, kust: { grupp: 'look' } }]) ut.push([p, TWIST.plats(p, x, y), omradeVid(x, y).id]);
      const b = __bat; return { ut, start: TWIST.plats({ niva: 'vanlig', tur: 1, storlek: 1, napp: 1 }, b.start ? b.start.x : b.bat.x, b.start ? b.start.y : b.bat.y) };
    }, varld);
    assert(tal.ut.length >= (varld === 'afrika' ? 30 : 45), `twisten finns i alla områden (${tal.ut.length})`);
    for (const [p, q, id] of tal.ut) { assert(q && q.niva && q.namn, 'platsen har en nivå'); for (const k of ['tur', 'storlek', 'napp']) assert((q[k] || 1) >= 1 && (q[k] || 1) >= (p && p[k] || 1), `${id}: ${k} blev sämre`); assert(q.napp > (p && p.napp || 1), `${id}: det nappar snabbare`); if (p) { assert.strictEqual(q.niva, p.niva); assert.deepStrictEqual(q.kust, p.kust); } }

    // vikterna: aldrig under 1, och ingen sällsynthet får en mindre andel än förut (utom de vanliga arterna)
    const vikt = await s.evaluate(varld => {
      const ut = [], om = {}, [W, H] = __bat.varld; for (let x = 200; x < W; x += 400) for (let y = 200; y < H; y += 400) if (__bat.strand(x, y) > 60) { const o = omradeVid(x, y); if (o && o.lista) om[o.id] = o; }
      for (const o of Object.values(om)) for (const pl of varld === 'afrika' ? [{ orn: true }] : varld === 'urtiden' ? [{ meteor: true }] : [{ djup: .3 }, { djup: 1 }]) for (const h of [1, 7, 13, 20]) for (const spo of [1, 8, 16]) {
        DYGN.prova = h; DYGN.tid; if (varld === 'korallhavet') TWIST.spo = spo; const f = TWIST.vikt(o, pl), d = DYGN.vikt(o.lista), B = (Fiske.BETEN[Fiske.utrustning().bete] || {}).arter || {}, A = {}, N = {}; let a = 0, n = 0, minst = 9; for (const x of o.lista) { const p = x.vikt * d(x.art.id) * (B[x.art.id] || 1), q = p * f(x.art.id); minst = Math.min(minst, f(x.art.id)); a += p; n += q; A[x.r] = (A[x.r] || 0) + p; N[x.r] = (N[x.r] || 0) + q; }
        ut.push([o.id, h, spo, minst, Object.fromEntries(Object.keys(A).filter(r => r !== 'v').map(r => [r, N[r] / n / (A[r] / a)]))]);
      } DYGN.prova = null; if (varld === 'korallhavet') TWIST.spo = 0; return { ut, utan: TWIST.vikt(null, null)('x'), vanlig: TWIST.vikt(Object.values(om)[0], { niva: 'vanlig' })('x') };
    }, varld);
    assert.strictEqual(vikt.utan, 1); assert.strictEqual(vikt.vanlig, 1); for (const [id, h, spo, minst, r] of vikt.ut) { assert(minst >= 1, `${id}: vikten ${minst} är under 1`); for (const k in r) assert(r[k] > .999, `${id} klockan ${h}, spö ${spo}: sällsyntheten ${k} blev ovanligare (${r[k]})`); }

    if (varld === 'korallhavet') {
      const D = await s.evaluate(() => TWIST.DJUPT); assert.deepStrictEqual(Object.keys(D).sort(), Object.keys(omr).sort(), 'alla områden är med'); for (const id in D) for (const a of D[id].arter) assert(omr[id].includes(a), `${a} finns inte i ${id}`);
      const djup = await s.evaluate(() => Object.keys(TWIST.DJUPT).filter(id => !TWIST.prova(id))); assert.deepStrictEqual(djup, [], 'alla områden har djupt vatten');
      const sett = await s.evaluate(() => { const n = new Set(); for (let T = 0; T < 4000; T += 200) for (let x = 0; x < 45; x++) for (let y = 0; y < 30; y++) for (let k = 0; k < 3; k++) { const d = TWIST.djuret(x, y, k, T); if (d) n.add(TWIST.SORT.indexOf(d.sort)); } return n.size === TWIST.SORT.length; }); assert(sett, 'alla djur dyker upp någon gång');
    } else if (varld === 'urtiden') {
      const M = await s.evaluate(() => TWIST.REVIR.map(r => [r.o, r.L.map(([x, y]) => [omradeVid(x, y).id, __bat.strand(x, y)])])); assert.deepStrictEqual([...new Set(M.map(r => r[0]))].sort(), Object.keys(omr).sort(), 'meteorerna faller i alla områden');
      for (const [id, L] of M) { assert(L.length >= 5, `${id}: ${L.length} ställen`); for (const [o, d] of L) assert(o === id && d > 170, `en meteor i ${id} faller fel (${o}, ${d | 0} från land)`); }
      const D = await s.evaluate(() => {      // dinosaurierna håller sig på land, rör sig jämnt och står ofta vid vattnet
        let torr = -1e9, fart = 0, steg = 0; for (const f of TWIST.FLOCKAR) TWIST.motVattnet(f, __bat); for (const f of TWIST.FLOCKAR) for (const d of f.D) { let q = null; for (let T = 5000; T < 5000 + f.halva * 2; T += .5) { const p = TWIST.dinon(f, d, T); torr = Math.max(torr, __bat.strand(p.x, p.y)); if (q) { fart = Math.max(fart, Math.hypot(p.x - q.x, p.y - q.y) / .5 / f.S.fart); steg = Math.max(steg, Math.abs(Math.atan2(Math.sin(p.h - q.h), Math.cos(p.h - q.h)))); } q = p; } }
        return { torr, fart, steg, sorter: new Set(TWIST.FLOCKAR.map(f => f.sort)).size, n: TWIST.FLOCKAR.length }; });
      assert(D.torr < 0, `en dinosaurie går ut i vattnet (${D.torr | 0})`); assert(D.fart < 1.6, `en dinosaurie hoppar till (${D.fart})`); assert(D.steg < .7, `en dinosaurie vänder för tvärt (${D.steg})`); assert.strictEqual(D.sorter, 5); console.log(`  ${D.n} flockar av fem sorter, alla på land`);
      // en meteor som skulle falla på båten faller bredvid. Sekunden före nedslaget ligger båten precis där
      const slag = await s.evaluate(async () => { const b = __bat, ut = []; for (let i = 0; i < 6; i++) { TWIST.prova('nedslag'); const T = TWIST.klocka(); let m = null; for (const r of TWIST.REVIR) { const [n, sek] = TWIST.lagetNu(r, T), p = TWIST.platsen(r, n + 1), d = Math.hypot(p[0] - b.bat.x, p[1] - b.bat.y); if (!m || d < m.d) m = { r, n: n + 1, p, d, kvar: TWIST.PASS - sek }; } b.bat.x = b.kam.x = m.p[0]; b.bat.y = b.kam.y = m.p[1]; b.bat.v = 0; const slut = performance.now() + m.kvar * 1000 + 300; while (performance.now() < slut) await new Promise(r => setTimeout(r, 50)); const q = TWIST.platsen(m.r, m.n); ut.push([Math.hypot(q[0] - b.bat.x, q[1] - b.bat.y), b.strand(...q)]); if (i > 1) break; } return ut; });
      for (const [d, vatten] of slag) assert(d > 240 && vatten > 60, `en meteor föll ${d | 0} från båten`);
    } else {
      for (const [id, L] of await s.evaluate(() => TWIST.ORNAR)) { assert(omr[id], `örnens område ${id} finns`); assert(L.length >= 6); for (const [x, y] of L) assert.strictEqual(await s.evaluate(([x, y]) => omradeVid(x, y).id, [x, y]), id, 'örnens platser ligger i dess område'); }
      const hopp = await s.evaluate(() => {      // örnen flyger jämnt, även när den byter plats, och flodhästarna flyttar sig aldrig ovanför vattnet
        let orn = 0, hast = 0; for (const r of TWIST.MOTT) { let f = null; for (let T = 5000; T < 5700; T += .1) { const q = TWIST.flyger(r, T); if (f) orn = Math.max(orn, Math.hypot(q.x - f.x, q.y - f.y) / .1); f = q; } }
        for (const g of TWIST.grupper) for (let i = 0; i < g.n; i++) { let f = null; for (let T = 5000; T < 5900; T += .1) { const q = TWIST.enligt(g, i, T); if (f && q.niva < 5) hast = Math.max(hast, Math.hypot(q.x - f.x, q.y - f.y) / .1); f = q; } } return [orn, hast];
      }); assert(hopp[0] < 1100, `örnens fart ${hopp[0] | 0}`); assert(hopp[1] < 60, `flodhästens fart ovanför vattnet ${hopp[1] | 0}`);
      // vägen runt grupperna går alltid i vatten, även när bågen runt en grupp inte får plats
      const vagar = await s.evaluate(() => {
        const b = __bat, G = TWIST.grupper; let x = 77; const R = () => (x = (x * 48271) % 2147483647) / 2147483647, P = g => { for (let i = 0; i < 900; i++) { const a = R() * 7, d = g.r + 250 + R() * 3200, p = [g.x + Math.cos(a) * d, g.y + Math.sin(a) * d]; if (b.strand(...p) > 170) return p; } }, resor = [[[12047, 24322], [10310, 21029]], [[25689, 23377], [19721, 23965]]]; for (let i = 0; i < 300; i++) resor.push([P(G[i % G.length]), P(G[i % G.length])]);
        return resor.map(([p, q]) => { Object.assign(b.bat, { x: p[0], y: p[1], v: 0, h: R() * 6 }); b.akTill(...q); const v = b.vag; if (!v) return null; let m = 1e9; for (let i = 1; i < v.n; i++) for (let k = 1, n = Math.max(1, Math.ceil((v.s[i] - v.s[i - 1]) / 15)); k <= n; k++) { const X = v.x[i - 1] + (v.x[i] - v.x[i - 1]) * k / n, Y = v.y[i - 1] + (v.y[i] - v.y[i - 1]) * k / n; if (Math.hypot(X - v.x[0], Y - v.y[0]) > 260) m = Math.min(m, b.strand(X, Y)); } return m; }).filter(m => m !== null);
      }); assert(vagar.length > 280, `${vagar.length} vägar`); assert(Math.min(...vagar) > 100, `båtens väg går på land eller för nära (${Math.min(...vagar) | 0})`);
      // båtresor bland flodhästarna: med första och snabbaste båten, runt grupperna och rakt in i dem, med en annan spelares båt i vägen
      let langst = 0, narmast = 1e9; for (const bat of ['af_bat1', 'af_bat8']) for (let del = 0; del < 6; del++) {
        const r = await s.evaluate(([bat, del]) => {
          const b = __bat, G = TWIST.grupper, S = SPEL.S; { utrustning.bat = () => UTRUSTNING.batar.find(q => q.id === bat); } let x = del * 7919 + 13; const R = () => (x = (x * 48271) % 2147483647) / 2147483647, ut = []; window.__fryst = 1e7 * (del + 1); let nu = performance.now();
          const annan = { x: 0, y: 0, h: 0, v: 0, plats: { x: 0, y: 0, h: 0 }, borta: false }; if (window.Online) window.Online.andra.set('prov', annan);
          for (let n = 0; n < 17; n++) {
            const g = G[(n + del * 3) % G.length], P = f => { for (let i = 0; i < 500; i++) { const a = R() * 7, d = f(), p = { x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d }; if (b.strand(p.x, p.y) > 170) return p; } return { x: g.x, y: g.y }; }, start = P(() => g.r + 250 + R() * 900), mal = R() < .3 ? P(() => R() * g.r) : P(() => g.r + 250 + R() * 900);
            Object.assign(b.bat, { x: start.x, y: start.y, v: 0, h: R() * 6 }); g.F = null; const v = R() * 7; let u = -900; const steg = () => { __fryst += 50; nu += 50; u += 9; annan.h = v; annan.v = 180; annan.plats = { x: annan.x = g.x + Math.cos(v) * u, y: annan.y = g.y + Math.sin(v) * u, h: v }; b.steg(.05, nu / 1000); const T = TWIST.klocka(), B = TWIST.batar(b); for (const q of G) if (Math.hypot(q.x - b.bat.x, q.y - b.bat.y) < q.r + 2500) TWIST.uppdateraGrupp(q, T, .05, b, B); else q.F = null; };
            steg(); steg(); b.akTill(mal.x, mal.y); let t = 0, minst = 1e9; const vag = b.vag ? b.vag.langd : 0; while (b.mal && t < 60) { steg(); t += .05; if (t > 1) for (const f of g.F || []) { const q = f.plats; if (q.niva < 4) for (const o of [b.bat, annan]) for (const k of [100, 0, -100]) minst = Math.min(minst, Math.hypot(q.x + Math.cos(q.h) * k - o.x, q.y + Math.sin(q.h) * k - o.y)); } }
            ut.push([G.indexOf(g), t, Math.hypot(b.bat.x - mal.x, b.bat.y - mal.y), minst, b.batNu().id]);
          } if (window.Online) window.Online.andra.delete('prov'); window.__fryst = null; return ut;
        }, [bat, del]);
        for (const [g, t, kvar, minst, id] of r) { assert.strictEqual(id, bat, 'båten byttes'); assert(kvar < 60, `båten kom inte fram förbi grupp ${g} (${kvar | 0} kvar efter ${t.toFixed(1)} s)`); assert(minst > 85, `en flodhäst ovanför vattnet ${minst | 0} från en båt (grupp ${g})`); langst = Math.max(langst, t); narmast = Math.min(narmast, minst); }
      }
      console.log(`  204 båtresor bland flodhästarna: alla kom fram, den längsta på ${langst.toFixed(0)} s, och ingen flodhäst ovanför vattnet kom närmare än ${narmast | 0}`);
      assert(await s.evaluate(() => { const g = TWIST.grupper[0]; return window.batHinder(g.x, g.y) > 1e5 || window.batHinder(g.x, g.y) > 300; }), 'flodhästarna är inget hinder när ingen väg räknas ut');
    }
    // ritar: dag, skymning och natt vid djuren, och i lugnt läge
    for (const lugnt of [false, true]) { const q = lugnt ? await spela(varld, 0, true) : s; for (const h of [13, 19.8, 0]) { await q.evaluate(([h, varld]) => { DYGN.prova = h; if (varld === 'afrika') { TWIST.prova(h > 15 ? 'flodhast' : 'orn'); } else if (varld === 'urtiden') TWIST.prova(h === 0 ? 'meteor' : h > 15 ? 'langhals' : 'nedslag'); else TWIST.prova(h === 0 ? 'djuphavsgraven' : 'grund', h === 0 ? 16 : 2); }, [h, varld]); await q.waitForTimeout(700); } if (lugnt) await q.context().close(); }
    await s.context().close(); assert.deepStrictEqual(fel, []); console.log(`${varld}: allt stämmer`);
  }
  await wb.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
