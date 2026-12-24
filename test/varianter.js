// Fiskarnas varianter i de andra världarna (prototyp/varldar/<id>/varianter.js och stil.css): samma som i Norden, men några har ett eget namn och utseende.
// Kör: node test/varianter.js [data]   (data = utan webbläsare, under en sekund. Hela behöver Playwright och tar ungefär en halv minut.)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), http = require('http');
const rot = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8');
const TECKEN = { nordamerika: 'na-', amazonas: 'am-', afrika: 'af-', korallhavet: 'ko-', urtiden: 'ur-' }, GRUPPER = { storlek: 'STORLEK', look: 'UTSEENDE', orig: 'URSPRUNG' };
for (const id in TECKEN) if (!fs.existsSync(path.join(rot, 'varldar', id))) delete TECKEN[id];
const FALT = ['n', 'klass', 'bak', 'fram', 'gnistor', 'ikoner', 'ton', 'mork', 'fisk'], KUSTFALT = ['namn', 'farg', 'lyser', 'hem', 'vatten', 'hjalp', 'land', 'ritas', 'blixt'];
const app = las('app.js'), NORDEN = Object.fromEntries(Object.entries(GRUPPER).map(([g, namn]) => [g, vm.runInNewContext(new RegExp(`const ${namn} = (\\[[\\s\\S]*?\\n\\]);`).exec(app)[1], { NASTAN_ALDRIG: 1 })]));

// bakgrunderna bakom fiskarna (fiskbakgrund.js)
const BAKGRUND = {}; vm.runInNewContext(las('fiskbakgrund.js'), { window: BAKGRUND, navigator: {} }); const SCENER = BAKGRUND.Fiskbakgrund.SCENER;
function bakgrunder() {
  const mappar = new Set(), finns = (mapp, del) => assert(fs.existsSync(path.join(rot, 'img', 'bakgrund', mapp, del + '.webp')), `bilden ${mapp}/${del}.webp finns inte`);
  for (const [klass, [mapp, farger, bakom, framfor, stor]] of Object.entries(SCENER)) {
    assert(/^(#[0-9a-f]{6},){2}#[0-9a-f]{6}$/.test(farger), `${klass}: färgerna ${farger}`); assert(!mappar.has(mapp), `${mapp} används två gånger`); mappar.add(mapp);
    for (const d of ['bak', 'mini', ...[...bakom, ...(framfor || [])].filter(d => typeof d === 'string'), ...(stor ? [stor, stor + 'mini'] : [])]) finns(mapp, d);
  }
  assert.deepStrictEqual(fs.readdirSync(path.join(rot, 'img', 'bakgrund')).sort(), [...mappar].sort(), 'mapparna i img/bakgrund');
  for (const x of NORDEN.orig) if (x.id !== 'vanlig') assert(SCENER[x.id], `${x.id} saknar bakgrund`);
  for (const mini of [true, false]) for (const [orig, storlek] of [['vild', 'normal'], ['vanlig', 'galaktisk'], ['frusen', 'galaktisk'], ['kunglig', 'am-anakonda'], ['vanlig', 'af-elefant']]) {
    const [stil, html] = BAKGRUND.Fiskbakgrund.bak(orig, storlek, mini); assert(/^background:url\(img\/bakgrund\/[\w-]+\/\w+\.webp\)/.test(stil) && !/undefined|NaN/.test(stil + html), `${orig} ${storlek}: ${stil}`);
    for (const [, u] of (stil + html).matchAll(/url\(([^)]+)\)/g)) assert(fs.existsSync(path.join(rot, u)), `${orig} ${storlek}: ${u} finns inte`);
    if (!mini || orig !== 'vanlig' || storlek === 'galaktisk') assert.strictEqual(/bg-djur|bg-galax/.test(html), storlek !== 'normal', `${orig} ${storlek}: djuret eller galaxen`);
  }
  assert.deepStrictEqual([...BAKGRUND.Fiskbakgrund.bak('vanlig', 'normal', false)], ['', ''], 'en vanlig fisk har ingen bakgrund'); console.log('✓ alla bakgrunder finns');
}

// kortens yta i hinken och akvariet (kortyta.css): varje ursprung har en stående och en liggande bild och en färg som syns tills bilden har hämtats
function kortytor() {
  const css = las('kortyta.css'), { kort, yta } = BAKGRUND.Fiskbakgrund, klasser = ['vanlig', ...Object.keys(SCENER)].filter(k => kort(k).length);
  for (const k of klasser) {
    for (const u of kort(k)) assert(fs.existsSync(path.join(rot, u)), `${u} finns inte: python bakgrunder/kort.py ${k}`);
    assert(new RegExp(`\\n\\.tema-${k}\\{--bild:url\\(img/kort/${k}-hog\\.webp\\);--farg:#[0-9a-f]{6},#[0-9a-f]{6}\\}`).test(css), `.tema-${k} saknar bild eller färg i kortyta.css`);
    assert.strictEqual(yta(k), `--stor:url(img/kort/${k}-stor.webp);--lang:url(img/kort/${k}-lang.webp)`, `fångstkortet till ${k} saknar yta`);
    assert(css.includes(`\n#hinkLista .tema-${k}{--bild:url(img/kort/${k}-bred.webp)}`), `.tema-${k} saknar den liggande bilden i kortyta.css`);
  }
  assert.deepStrictEqual(fs.readdirSync(path.join(rot, 'img', 'kort')).sort(), klasser.flatMap(k => ['bred', 'hog', 'lang', 'stor'].map(d => `${k}-${d}.webp`)).sort(), 'filerna i img/kort');
  for (const x of NORDEN.orig) assert(klasser.includes(x.id), `kortet till ${x.id} saknar yta`); console.log(`✓ alla ${klasser.length} kort har en egen yta`);
}

// Nordens kustområden, ur kuster.js
const SORTER = vm.runInNewContext('(' + /const SORTER = (\{[\s\S]*?\n\});/.exec(las('kuster.js'))[1] + ')');
function varld(id) {      // det som varianter.js och karta.js lägger in
  const D = {}, V = { lagg: (v, d) => { assert.strictEqual(v, id); Object.assign(D, d); } }; for (const f of ['karta', 'varianter']) vm.runInNewContext(las(`varldar/${id}/${f}.js`), { VARLD: V, window: { VARLD: V } }, { filename: `${id}/${f}.js` }); return D;
}

function data() {
  for (const [id, tecken] of Object.entries(TECKEN)) {
    const { varianter, kuster, omraden } = varld(id), css = las(`varldar/${id}/stil.css`).replace(/\/\*[\s\S]*?\*\//g, ''), alla = [], egna = [], fel = (ok, text) => assert(ok, `${id}: ${text}`);
    fel(!/PLATSHÅLLARE/.test(las(`varldar/${id}/varianter.js`)), 'varianter.js är en platshållare');
    for (const g in varianter) {
      fel(NORDEN[g], `gruppen ${g} finns inte`);
      for (const v in varianter[g]) {
        const x = varianter[g][v]; fel(NORDEN[g].some(n => n.id === v), `${g} ${v} finns inte i Norden`); egna.push(v);
        for (const k in x) fel(FALT.includes(k), `${v}: ${k} får inte ändras (id, sällsynthet och värde är alltid Nordens)`);
        fel(typeof x.n === 'string' && x.n.length <= 15 && x.n[0] === x.n[0].toUpperCase(), `${v}: namnet ${x.n}`); fel(x.klass && x.klass.startsWith(tecken), `${v}: klassen ${x.klass} ska börja på ${tecken}`);
        for (const mini of [true, false]) for (const k of ['bak', 'fram']) if (x[k]) for (const [, u] of x[k](mini, (a, b) => (a + b) / 2).matchAll(/url\(([^)]+)\)/g)) fel(fs.existsSync(path.join(rot, u)), `${v}: bilden ${u} finns inte`);
        if (g === 'look') fel(css.includes('.look-' + x.klass), `${v}: ${x.klass} finns inte i stil.css`); else fel(SCENER[x.klass] || x.bak, `${v}: ${x.klass} saknar bakgrund (fiskbakgrund.js)`); if (g === 'orig') { fel(css.includes('.tema-' + x.klass), `${v}: kortet i hinken saknar färger (.tema-${x.klass})`); fel(BAKGRUND.Fiskbakgrund.kort(x.klass).length, `${v}: kortet saknar yta (img/kort/${x.klass}-hog.webp)`); }
      }
      for (const n of NORDEN[g]) if (!(varianter[g][n.id])) alla.push(n.n);
    }
    for (const g in NORDEN) { if (!varianter[g]) alla.push(...NORDEN[g].map(n => n.n)); else alla.push(...Object.values(varianter[g]).map(x => x.n)); }
    fel(egna.length >= 7 && egna.length <= 9, `${egna.length} egna varianter`); fel(alla.length === Object.values(NORDEN).flat().length, 'lika många som i Norden');
    const namn = alla.map(n => n.toLowerCase()).filter(n => n !== 'vanlig'); fel(new Set(namn).size === namn.length, 'två varianter heter likadant: ' + namn.filter((n, i) => namn.indexOf(n) !== i)); fel(!namn.some(n => /norrsken/.test(n)), 'norrsken finns bara i Norden');
    // allt i en världs stil.css ska hålla sig till den världen
    for (const s of css.replace(/@keyframes [^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, k => { fel(k.startsWith('@keyframes ' + tecken), k.slice(0, 40)); return ''; }).match(/[^{}]+(?=\{)/g)) for (const del of s.split(/,(?![^(]*\))/)) fel(del.includes('-' + tecken) || del.includes('.' + tecken) || del.trim().startsWith(`[data-varld=${id}] `), `stil.css ändrar något utanför världen: ${del.trim()}`);
    fel(!/url\((?!"data:image\/svg|%23)/.test(css), 'bara små svg-bilder i stil.css'); fel(css.length < 120e3, `stil.css är ${css.length} tecken`);
    // kustområdena
    const OM = omraden.map(o => o.id), hemma = new Set(); fel(Object.keys(SORTER).every(s => kuster[s] && Array.isArray(kuster[s].hem)), 'hem saknas för ' + Object.keys(SORTER).filter(s => !(kuster[s] || {}).hem)); const kustnamn = Object.entries(SORTER).map(([s, x]) => kuster[s].namn || x.namn); fel(new Set(kustnamn).size === kustnamn.length, 'två kustområden heter likadant');
    for (const s in kuster) {
      const x = kuster[s]; fel(SORTER[s], `kustområdet ${s} finns inte`); for (const k in x) fel(KUSTFALT.includes(k), `kustområdet ${s}: ${k} är alltid Nordens`); for (const o of x.hem) { fel(OM.includes(o), `${s}: området ${o} finns inte`); hemma.add(o); } fel(x.hem.length || !SORTER[s].hem.length, `${s} har inget område`);
      if (egna.includes(s)) { fel(x.namn && x.farg && x.farg.length === 3 && x.vatten && x.ritas, `kustområdet ${s} har bytt variant men saknar eget utseende`); fel(css.includes(`[data-varld=${id}] .plats-${s}{`), `Kasta-knappen för ${s}`); } else fel(!x.vatten, `${s} har Nordens variant men eget vatten`);
    }
    fel(OM.every(o => hemma.has(o)), 'inget är vanligare i ' + OM.filter(o => !hemma.has(o)));
  }
  console.log('✓ namn, klasser och kustområden');
}

async function webblasare() {
  const { chromium } = require('playwright'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
  const server = http.createServer((q, s) => { const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; let d; try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); }); await new Promise(r => server.listen(0, r));
  const wb = await chromium.launch({ args: ['--no-proxy-server', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), fel = [];
  // sidan utan kartan, 3D-vyn och nätet: de behövs inte här och tar lång tid att starta
  const oppna = async id => {
    const s = await (await wb.newContext({ viewport: { width: 420, height: 800 }, serviceWorkers: 'block' })).newPage(); await require('./utan-slump.js')(s); s.on('pageerror', e => fel.push(`${id}: ${e.message}`)); s.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_/.test(m.text())) fel.push(`${id}: ${m.text()}`); });
    await s.routeWebSocket(/.*/, () => {}); await s.route(u => u.hostname !== 'localhost' || /^\/(pov3d|pokal3d|bat3d|batsaker|batscen|batvy|tre|bat|natur|haj|boss|liv|resa|live|butik|omraden|film|gyro|uppdatering|kartnatur|online|hand|gavor)\.js/.test(u.pathname), r => r.abort());
    await s.goto(`http://localhost:${server.address().port}/?varld=${id}`); await s.waitForFunction(() => window.SPEL && window.Kuster && window.KustFarg); return s;
  };
  for (const id of Object.keys(TECKEN)) {
    const s = await oppna(id), css = las(`varldar/${id}/stil.css`), egna = varld(id).varianter;
    const r = await s.evaluate(async ({ N, urlar }) => {
      const V = VARLD.data.varianter, vanlig = { storlek: 'normal', look: 'vanlig', orig: 'vanlig' }, L = document.createElement('div'), ut = [], S = SPEL.S; L.className = 'hink-lista'; document.body.appendChild(L); const sp = ARTER[1].id;
      for (const g in N) for (const n of N[g]) {      // varje variant stort, litet och som kort i hinken
        const f = { sp, ...vanlig, [g]: n.id, kg: 2, pris: 100, uid: 1 }, e = (V[g] || {})[n.id]; L.innerHTML = `<div style="width:300px">${SPEL.fiskbild(f)}</div><div class="post ${SPEL.postKlass(f)}">${SPEL.fiskbild(f, { mini: true })}<div class="chips">${SPEL.chips(f)}</div></div>`;
        const [stor, liten] = L.querySelectorAll('.fv'), bg = (el, vad, p) => getComputedStyle(el.querySelector(vad), p).backgroundImage, b = {}; if (/undefined|NaN|\[object/.test(L.innerHTML)) b.trasig = 1;
        if (e) for (const el of [stor, liten]) { const klass = { look: 'look-', orig: 'orig-', storlek: 'storlek-' }[g] + e.klass; if (!el.classList.contains(klass)) b.klass = klass; if (g === 'look' ? ['.fv-ov', '.fv-ov2'].every(q => [null, '::before', '::after'].every(p => bg(el, q, p) === 'none')) : bg(el, '.fv-back') === 'none') b.syns = 0; }
        ut.push([g, n.id, L.querySelector('.chips').textContent, b, document.getAnimations().length]);
      }
      const trasiga = []; await Promise.all(urlar.map(u => new Promise(ok => { const i = new Image(); i.onload = ok; i.onerror = () => { trasiga.push(u.slice(0, 200)); ok(); }; i.src = u; })));
      // kustområdena: varje eget vatten går att bygga, och det som rör sig i dem går att rita, dag och natt
      window.KUSTDATA = { prov: [Array.from({ length: 34 }, (_, i) => `${i * 10},${Math.round(Math.sin(i / 5) * 8)}`).join(' ')] }; window.__bat = { W: 1600, H: 1600, skala: .4, kam: { x: 1650, y: 200 } }; Kuster.fast = true;
      const c = document.createElement('canvas'), gl = document.createElement('canvas').getContext('webgl'), x = c.getContext('2d'), buf = gl.createBuffer(); c.width = c.height = 1200; x.scale(.35, .35); x.translate(0, 900); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, 90, 0, 0, 0, 0, 90, 0, 0]), gl.STATIC_DRAW);
      const kust = []; for (const sort in Kuster.SORTER) {
        const K = Kuster.SORTER[sort]; if (!K.vatten && !K.ritas) continue; const v = { res: [300, 150], ctr: [0, 0], cam: [0, 0], s: .1, t: 1, varld: [100, 100], bat: [0, 0], natt: 0, ton: [1, 1, 1], lyft: [0, 0, 0] };
        if (K.vatten) for (let i = 0; i < 100 && !KustFarg.klar(sort); i++) { KustFarg.rita(gl, v, { sort, ljus: 0, nat: { buf, n: 3 }, fro: 1, mitt: [0, 0], bred: 520, halva: 900, c: 1000, syn: 1, blixt: 0 }); if (!KustFarg.klar(sort)) await new Promise(r => setTimeout(r, 30)); }
        Kuster.nu.length = 0; const q = Kuster.laggTill({ id: '5-1', sort, o: 'prov', str: 0, antal: 4, fran: 0, till: 9e15 }); q.syn = 1; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1200, 1200); x.restore(); for (const t of [3, 40.7, 333]) for (const lyser of [true, false]) Kuster.rita(x, t, lyser);
        const d = x.getImageData(0, 0, 1200, 1200).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i]) n++; kust.push([sort, !K.vatten || KustFarg.klar(sort), n, x.globalAlpha === 1 && x.globalCompositeOperation === 'source-over']);
      }
      return { ut, trasiga, kust, gl: gl.getError() };
    }, { N: Object.fromEntries(Object.entries(NORDEN).map(([g, l]) => [g, l.map(x => ({ id: x.id }))])), urlar: [...new Set([...css.matchAll(/url\("([^"]+)"\)/g)].map(m => m[1]))] });
    for (const [g, v, text, b] of r.ut) { const n = NORDEN[g].find(x => x.id === v), e = (egna[g] || {})[v]; assert.deepStrictEqual(b, {}, `${id} ${v}: ${JSON.stringify(b)}`); if (n.r) assert.strictEqual(text, e ? e.n : n.n, `${id} ${v}`); assert(!/norrsken/i.test(text), `${id} visar norrsken`); }
    assert.deepStrictEqual(r.trasiga, [], `${id}: bilder i stil.css`); assert.strictEqual(r.gl, 0, `${id}: webgl`); for (const [sort, byggd, n, stadat] of r.kust) assert(byggd && n > 20 && stadat, `${id}: kustområdet ${sort} ${JSON.stringify([byggd, n, stadat])}`);
    // det som avgör vad en fisk är värd och hur ovanlig den är ska vara Nordens, också i det riktiga spelet
    const lag = await s.evaluate(N => { const S = SPEL.S, ut = []; for (const [g, id] of N) ut.push(SPEL.postKlass({ sp: ARTER[1].id, storlek: 'normal', look: 'vanlig', orig: 'vanlig', [g]: id, kg: 1, pris: 1 }).match(/\bn\d\b/)); return ut.map(String); }, Object.entries(NORDEN).flatMap(([g, l]) => l.map(x => [g, x.id]))); global.lag = global.lag || lag; assert.deepStrictEqual(lag, global.lag, `${id}: sällsyntheten`);
    // den som vill ha mindre rörelse får stillbilder
    await s.emulateMedia({ reducedMotion: 'reduce' }); const ror = await s.evaluate(async g => { document.querySelector('.hink-lista').innerHTML = g.map(([k, v]) => SPEL.fiskbild({ sp: ARTER[1].id, storlek: 'normal', look: 'vanlig', orig: 'vanlig', [k]: v })).join(''); await new Promise(r => setTimeout(r, 250)); return document.getAnimations().filter(a => a.playState === 'running' && a.effect.target.closest('.fv')).length; }, Object.entries(egna).flatMap(([g, l]) => Object.keys(l).map(v => [g, v]))); assert.strictEqual(ror, 0, `${id}: rör sig fast telefonen vill ha mindre rörelse`);
    await s.context().close();
  }
  console.log('✓ alla utseenden och kustområden går att rita');
  assert.deepStrictEqual(fel, []); await wb.close(); server.close();
}
(async () => { bakgrunder(); kortytor(); data(); if (process.argv[2] !== 'data') await webblasare(); console.log('Varianterna fungerar.'); })().catch(e => { console.error(e); process.exit(1); });
