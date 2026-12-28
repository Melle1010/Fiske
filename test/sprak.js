// Kontrollerar att all text i spelet finns på engelska (prototyp/sprak.js och prototyp/sprak/).
//   node test/sprak.js         läser spelets filer (en sekund, ingen webbläsare): varje TXT(...), namnen i listorna, arterna och index.html
//   node test/sprak.js spel    går dessutom igenom spelet på engelska i alla världar och letar efter svenska (en och en halv minut, behöver Playwright)
//   node test/sprak.js spel norden urtiden      bara några världar
// Med spel provas också att ett gammalt sparat spel är orört och fortsätter på svenska.
// Saknas en text: lägg in den i prototyp/sprak/en.js (det mesta), en-varldar.js (de andra världarna) eller en-arter.js (arterna, med sitt id).
const fs = require('fs'), path = require('path'), vm = require('vm');
const rot = path.join(__dirname, '..', 'prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8'), fel = [];
const ORD = {}, VARLDAR = ['nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden'];

// ett låtsasfönster på engelska, med spelets riktiga sprak.js. Det som slås upp och saknas hamnar i SPRAK.saknas
function starta(varld) {
  const window = {}, html = {}, ctx = vm.createContext({ window, console, URL, addEventListener() {}, Event: class {}, Image: class {}, navigator: { language: 'en-GB' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { documentElement: html, currentScript: { src: 'http://x/sprak.js' }, write() {} } });
  const kor = (...filer) => { for (const f of filer) vm.runInContext(las(f), ctx, { filename: f }); };
  window.dispatchEvent = window.addEventListener = () => {}; kor('sprak.js'); Object.assign(ctx, window); const lagg = window.SPRAK.lagg;
  window.SPRAK.lagg = o => { for (const k in o) { if (k in ORD && ORD[k] !== o[k]) fel.push(`"${k}" finns två gånger med olika engelska`); ORD[k] = o[k]; } lagg(o); };
  kor('sprak/en.js', 'sprak/en-varldar.js', 'sprak/en-arter.js'); window.SPRAK.saknas = new Set(); ctx.document = window.document = undefined;
  vm.runInContext(las('varld.js').replace('const nu = hitta(', `const nu = hitta('${varld || 'norden'}') || hitta(`), ctx); ctx.VARLD = window.VARLD;
  if (varld) { kor(...['arter', 'karta', 'kustdata', 'utrustning', 'spon', 'batar', 'varianter', 'bossar'].map(f => `varldar/${varld}/${f}.js`)); window.VARLD.klar(); }
  return { window, kor };
}

// texterna i TXT(...) och TXT`...` i en fil. I TXT(a ? 'x' : 'y') är det bara det som kan bli värdet som räknas, inte det som jämförs
function texter(kod) {
  const ut = [];
  const strang = i => { const q = kod[i]; let j = i + 1; while (kod[j] !== q) j += kod[j] === '\\' ? 2 : 1; return j; };      // var strängen som börjar här slutar
  const mall = i => { const bitar = ['']; let j = i + 1; for (; kod[j] !== '`'; j++) if (kod[j] === '\\') { bitar.push(bitar.pop() + kod[j] + kod[++j]); } else if (kod[j] === '$' && kod[j + 1] === '{') { j = slut(j + 1); bitar.push(''); } else bitar.push(bitar.pop() + kod[j]); return [bitar, j]; };
  const slut = i => { const till = kod[i] === '{' ? '}' : ')'; for (let j = i + 1; ; j++) { if (kod[j] === till) return j; if (kod[j] === '(' || kod[j] === '{') j = slut(j); else if (kod[j] === "'" || kod[j] === '"') j = strang(j); else if (kod[j] === '`') j = mall(j)[1]; } };
  const varde = s => vm.runInNewContext(s);
  for (const m of kod.matchAll(/\bTXT([(`])/g)) {
    const i = m.index + 3; if (m[1] === '`') { ut.push(mall(i)[0].map(b => varde('`' + b + '`')).join('{}')); continue; }
    for (let j = i + 1, n = slut(i); j < n; j++) if (kod[j] === "'" || kod[j] === '"') { const k = strang(j), fore = kod.slice(i, j).trimEnd().slice(-1), efter = kod.slice(k + 1).trimStart(); if (/[(?:|,[]/.test(fore) && !/^[=!]==/.test(efter)) ut.push(varde(kod.slice(j, k + 1))); j = k; } else if (kod[j] === '`') j = mall(j)[1];
  }
  return ut;
}

function filerna() {
  const N = starta(), saknas = new Map(), sag = (t, var_) => { if (!saknas.has(t)) saknas.set(t, var_); };
  let antal = 0;
  for (const f of fs.readdirSync(rot).filter(f => f.endsWith('.js') && !['tre.js', 'sprak.js'].includes(f))) for (const t of texter(las(f))) { antal++; if (!(t in ORD) && t[0] !== '$') sag(t, f); }
  // listorna, som de läses in i spelet: Norden och varje värld för sig
  for (const varld of [null, ...VARLDAR]) {
    const { window: w, kor } = varld ? starta(varld) : N; kor('data.js', 'karta.js', 'utrustning.js', 'saga.js', 'batvarldar.js', 'batstil.js', 'schema.js', 'live.js');
    for (const a of w.ARTER) if (a.vatten) w.TXT(a.vatten + ' vatten');
    for (const L of Object.values(w.BATSTIL.LISTOR)) for (const x of L) if (x.krav) w.BATSTIL.sakText(x);
    for (const n of [w.SCHEMA.EVENT.fest.namn, ...Object.keys(w.SCHEMA.EVENT.paket)]) w.TXT(n);
    const engelska = new Set(Object.values(ORD));      // det som redan är på engelska slås ibland upp en gång till
     for (const t of w.SPRAK.saknas) if (!engelska.has(t) && !/ trophy$|^Catch the /.test(t)) sag(t, varld || 'Norden');
  }
  // texten som står direkt i index.html
  const app = las('index.html').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ''), kropp = app.slice(app.indexOf('id="app"'));
  for (const t of [...[...kropp.matchAll(/>([^<>]+)</g)].map(m => m[1].trim()), ...[...kropp.matchAll(/aria-label="([^"]+)"/g)].map(m => m[1])]) if (/\p{L}{2}/u.test(t) && !['Fiske', 'kr'].includes(t) && !(t in ORD)) sag(t, 'index.html');
  // lika många luckor på båda språken
  for (const k in ORD) {
    const n = (k.match(/\{\}/g) || []).length, e = ORD[k], tomma = (e.match(/\{\}/g) || []).length, nr = [...e.matchAll(/\{(\d+)/g)].map(m => +m[1]);
    if (nr.length ? Math.max(...nr) >= n : tomma !== n) fel.push(`"${k}" har ${n} luckor, men inte "${e}"`); if (!e.trim()) fel.push(`"${k}" är tom på engelska`);
  }
  for (const [t, var_] of saknas) fel.push(`${var_}: "${t}" finns inte på engelska`);
  console.log(`${antal} texter i koden, ${Object.keys(ORD).length} i ordlistan`);
}

// "en gädda" men "ett nissöga", på svenska. Räknas ut av hur namnet slutar (ETT och BESTAMT i sprak.js), så en ny art med ett ovanligt slut kan behöva läggas till där
function enEllerEtt() {
  const window = {}; vm.runInNewContext(las('sprak.js'), { window, console, URL, addEventListener() {}, navigator: { language: 'sv' }, localStorage: { getItem: () => 'sv', setItem() {} }, document: { documentElement: {}, currentScript: { src: 'http://x/sprak.js' }, write() {} } });
  const S = window.SPRAK, ratt = { Gädda: 'en gädda', Braxen: 'en braxen', Faren: 'en faren', Ormsten: 'en ormsten', Nissöga: 'ett nissöga', Bäcknejonöga: 'ett bäcknejonöga', 'Johnstons lysöga': 'Johnstons lysöga', Guldöga: 'ett guldöga', Månöga: 'ett månöga', 'Månstjärtad storöga': 'en månstjärtad storöga',
    'Mörkt platthuvud': 'ett mörkt platthuvud', Algdrakhuvud: 'ett algdrakhuvud', 'Blödande hjärta': 'ett blödande hjärta', Rakhorn: 'ett rakhorn', Ärtdjur: 'ett ärtdjur', 'Spetsnosat pansar': 'ett spetsnosat pansar', Skarpfjäll: 'ett skarpfjäll', Gåtfisken: 'gåtfisken', Nålgapet: 'nålgapet',
    'Clarks clownfisk': 'Clarks clownfisk', 'Röda havets clownfisk': 'Röda havets clownfisk', 'Käkens urfader': 'käkens urfader', 'Kem Kem-löja': 'en Kem Kem-löja' };
  for (const n in ratt) if (S.en1(S.gemen(n)) !== ratt[n]) fel.push(`"Du fick ${S.en1(S.gemen(n))}!" ska vara "Du fick ${ratt[n]}!"`);
}

// Går igenom spelet på engelska. Varje text som visas, även det som ritas på kartan, ska vara engelska
async function spelet(varldar) {
  const http = require('http'), { chromium } = require('playwright'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
  const server = http.createServer((q, s) => { const fil = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html'; let d; if (fil === 'live.json') d = '{"event":[]}'; else try { d = fs.readFileSync(path.join(rot, fil)); } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': MIME[fil.split('.').pop()] || 'application/octet-stream' }); s.end(d); });
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const svenska = Object.keys(ORD).filter(k => !k.includes('{}') && !Object.values(ORD).includes(k)), ko = [...varldar];
  const ga = async varld => {
    const c = await wb.newContext({ viewport: { width: 360, height: 640 }, serviceWorkers: 'block', reducedMotion: 'reduce' }), s = await c.newPage(); await require('./utan-slump.js')(s, 'en'); s.on('pageerror', e => fel.push(`${varld}: ${e.stack}`));
    await s.addInitScript(svenska => {
      Element.prototype.requestFullscreen = async () => {}; const sv = new Set(svenska), sedda = window.__sedda = new Set(), ut = window.__svenska = new Set();
      const kolla = t => { t = String(t).replace(/\s+/g, ' ').trim(); if (!t || sedda.has(t)) return; sedda.add(t); if (t !== 'Svenska' && (sv.has(t) || /[åäö]| (och|av|är|en|ett|med|på|inte|som|till|för|du|här|kvar|gånger|fiskar|arter) /i.test(` ${t} `))) ut.add(t); };
      const ga = n => { if (n.nodeType === 3) { if (!/^(STYLE|SCRIPT)$/.test(n.parentNode && n.parentNode.nodeName)) kolla(n.data); } else if (n.nodeType === 1) { if (n.getAttribute('aria-label')) kolla(n.getAttribute('aria-label')); n.childNodes.forEach(ga); } };
      addEventListener('DOMContentLoaded', () => { ga(document.body); new MutationObserver(l => { for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(ga) : ga(m.target); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label'] }); });
      const rita = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { kolla(t); return rita.call(this, t, ...a); };
    }, svenska);
    await s.goto(`http://localhost:${server.address().port}/?varld=${varld}`); await s.waitForFunction(() => window.__bat && __bat.redo && window.UPPLASNING && UPPLASNING.sparrar.length && window.LIVE && window.Gavor && window.Byte, null, { timeout: 60000 });
    await s.evaluate(async () => {
      const S = SPEL.S, vanta = ms => new Promise(r => setTimeout(r, ms)), bort = () => document.querySelectorAll('#lager > *').forEach(e => e.remove()), flik = async (f, ms = 150) => { document.querySelector(`#flikar [data-v=${f}]`).click(); await vanta(ms); }, alla = L => Object.fromEntries(L.map(x => [x.id, 1]));
      const T = Fiske.tabeller, L = [T.STORLEK, T.UTSEENDE, T.URSPRUNG]; S.pengar = 5e6; S.omraden = alla(UPPLASNING.lista.slice(1)); SPRAK.saknas = new Set();
      for (let i = 0; i < 12; i++) SPEL.geFisk({ sp: ARTER[i].id, storlek: L[0][i % L[0].length].id, look: L[1][i % L[1].length].id, orig: L[2][i % L[2].length].id }); SPEL.ritaAllt();
      for (const f of ['butik', 'hinken', 'akvarium', 'index']) await flik(f);
      for (const a of ARTER) { SPEL.visaArt(a.id); bort(); } S.saga = Object.fromEntries(Saga.FISKAR.map(f => [f.id, { antal: 1, tyngst: 900, bast: 9, forst: 1e12 }]));
      for (const a of ARTER) S.idx[a.id] = S.idx[a.id] || { antal: 3, tyngst: 1.5, bast: 9, forst: 1e12, storlek: { normal: 1 }, look: { vanlig: 1 }, orig: { vanlig: 1 }, bastF: null }; SPEL.ritaAllt(); await vanta(50); for (const a of ARTER) { SPEL.visaArt(a.id); bort(); }
      for (const b of document.querySelectorAll('#idxSaga button')) { b.click(); bort(); } document.querySelector('#idxStatistik').click(); await vanta(50); bort(); document.querySelector('#idxProfil').click(); await vanta(50); bort();
      document.querySelector('#idxFlikar [data-f=trofeer]').click(); await vanta(150); for (const b of document.querySelectorAll('[data-sjo]')) { b.click(); await vanta(20); bort(); }
      await flik('butik'); for (const f of ['spo', 'bete', 'bat']) { document.querySelector(`#butikFlikar [data-f=${f}]`).click(); await vanta(150); for (let b; b = document.querySelector(`#butikLista [data-f=${f}] [data-kop]`);) { S.pengar = 1e12; b.click(); await vanta(40); } }
      await flik('bat'); let n = 0; for (const typ in LIVE.TYPER) for (const slut of [null, 90000]) { LIVE.franServern([[++n, typ, 50, 1, -10, slut, {}]]); await vanta(20); for (const b of document.querySelectorAll('#liveIkoner [data-live]')) { b.click(); await vanta(10); bort(); } } LIVE.franServern([]);
      S.omraden = {}; S.pengar = 10; for (const o of UPPLASNING.lista) { UPPLASNING.visaKort(o.id); await vanta(30); } S.idx = {}; for (const o of UPPLASNING.lista) { UPPLASNING.visaKort(o.id); await vanta(30); }
      RESA.visa(); await vanta(200); RESA.stang(); S.omraden = alla(UPPLASNING.lista.slice(1)); S.biljetter = alla(VARLD.LISTA.slice(1)); RESA.visa(); await vanta(200); RESA.stang();
      for (const b of RESA.BRYGGOR) { const B = __bat; B.bat.x = B.kam.x = b.sx + Math.cos(b.v) * 830; B.bat.y = B.kam.y = b.sy + Math.sin(b.v) * 830; await vanta(500); } RESA.valkommen(VARLD.nu.namn); await vanta(200); bort();
      for (const t of [...Byte.GER.flatMap(x => x[1]), ...Byte.TURTEXT, ...Byte.UPPTEXT]) if (t && TXT(t) === t) __svenska.add(t);      // det fiskhandlaren säger
      for (const f of [[ARTER[0].id, 'normal', 'vanlig', 'vanlig', 2, 900], [ARTER[1].id, ...L.map(l => l[l.length - 1].id), 9, 9e5]]) { Fiske.visaFangst(Object.assign(SPEL.likadanFisk(f), { omrade: UPPLASNING.lista[0].id })); await vanta(2500); bort(); }
      Samlingar.fest(UPPLASNING.lista[0].id); await vanta(1500);
    });
    const [ut, antal] = await s.evaluate(() => [[...__svenska], __sedda.size]); for (const t of ut) fel.push(`${varld}: "${t.slice(0, 200)}" visas på svenska`); console.log(`${varld}: ${antal} olika texter`); await c.close();
  };
  // Ett gammalt sparat spel fortsätter på svenska fast webbläsaren är på engelska, och är exakt likadant när man har bytt språk i profilen, fram och tillbaka
  const gammalt = async () => {
    const c = await wb.newContext({ viewport: { width: 360, height: 640 }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'en-US' }), s = await c.newPage(), url = `http://localhost:${server.address().port}/`, post = { antal: 2, tyngst: 1, bast: 9, forst: 1000, storlek: { normal: 1 }, look: { guldig: 1 }, orig: { vanlig: 1 }, bastF: null };
    const spel = { pengar: 777, hink: [{ uid: 4, sp: 'gadda', storlek: 'stor', look: 'guldig', orig: 'vild', kg: 3, pris: 120, t: 1 }], akv: [{ uid: 3, sp: 'abborre', storlek: 'normal', look: 'vanlig', orig: 'vanlig', kg: 1, pris: 9, t: 1 }], idx: { gadda: post, abborre: post }, kombo: { 'gadda|stor|guldig|vild': 1 }, uid: 5, omraden: { skogstjarnen: 1 }, utr: { ager: ['bambu', 'glasfiber', 'mask', 'traeka'], spo: 'glasfiber', bete: 'mask', bat: 'traeka' }, profil: { namn: 'Farmor Åsa', tid: 500, start: 1000 } };
    await s.addInitScript(spel => { Element.prototype.requestFullscreen = async () => {}; localStorage['fiske-prototyp-v1'] ||= spel; }, JSON.stringify(spel)); await s.route('**/live.js*', async r => r.fulfill({ contentType: 'text/javascript', body: las('live.js').replace('slump: true', 'slump: false') }));
    const klar = () => s.waitForFunction(() => window.PROFIL && window.Gavor && window.__bat && __bat.redo, null, { timeout: 60000 }), sparat = () => s.evaluate(() => { SPEL.spara(); const { profil: { tid, ...profil }, batPlats, akvKassa, akvTjanat, akvTid, dag, ...r } = JSON.parse(localStorage['fiske-prototyp-v1']); return JSON.stringify([document.documentElement.lang, document.querySelector('#flikar [data-v=hinken] .flik-text').textContent.replace(/\u00ad/g, ''), { ...r, profil }]); });
    const byt = async sprak => { await s.evaluate(() => document.getElementById('idxProfil').click()); await Promise.all([s.waitForNavigation(), s.click(`.profil .sprakval [lang=${sprak}]`)]); await klar(); return sparat(); };
    await s.goto(url); await klar(); const a = JSON.parse(await sparat()), b = JSON.parse(await byt('en')), d = JSON.parse(await byt('sv'));
    if (a[0] !== 'sv' || a[1] !== 'Hinken') fel.push(`ett gammalt spel ska fortsätta på svenska: ${a[0]} ${a[1]}`); if (b[0] !== 'en' || b[1] !== 'Bucket') fel.push(`bytet till engelska: ${b[0]} ${b[1]}`); if (d[0] !== 'sv') fel.push('bytet tillbaka till svenska');
    for (const x of [b, d]) if (JSON.stringify(x[2]) !== JSON.stringify(a[2])) fel.push(`det sparade spelet ändrades av språkbytet:\n${JSON.stringify(a[2])}\n${JSON.stringify(x[2])}`); if (a[2].pengar !== 777 || a[2].hink.length !== 1 || a[2].profil.namn !== 'Farmor Åsa') fel.push('det gamla spelet är inte kvar'); await c.close();
    // en ny spelare får svenska om webbläsaren är på svenska och man är i Sverige, annars engelska, och har kvar det nästa gång
    for (const [locale, timezoneId, sprak] of [['en-US', 'Europe/Stockholm', 'en'], ['de-DE', 'Europe/Berlin', 'en'], ['sv-SE', 'Europe/Stockholm', 'sv'], ['sv', 'Europe/Stockholm', 'sv'], ['sv-SE', 'Europe/Madrid', 'en'], ['sv-FI', 'Europe/Helsinki', 'en']]) { const c = await wb.newContext({ locale, timezoneId, serviceWorkers: 'block' }), s = await c.newPage(); for (let i = 0; i < 2; i++) { await s.goto(url); await s.waitForFunction(() => window.PROFIL); const nu = await s.evaluate(() => document.documentElement.lang); if (nu !== sprak) fel.push(`${locale} i ${timezoneId}: ny spelare fick ${nu}, gång ${i + 1}`); } await c.close(); }
    console.log('gammalt spel och ny spelare: provat');
  };
  await gammalt().catch(e => fel.push(`gammalt: ${e.message}`));
  await Promise.all([0, 1, 2].map(async () => { while (ko.length) { const v = ko.shift(); await ga(v).catch(e => fel.push(`${v}: ${e.message}`)); } })); await wb.close(); server.close();
}

(async () => {
  filerna(); enEllerEtt(); const alla = ['norden', ...VARLDAR], valda = process.argv.slice(3); for (const v of valda) if (!alla.includes(v)) throw new Error(`världen ${v} finns inte, välj bland ${alla.join(' ')}`);
  if (process.argv[2] === 'spel') await spelet(valda.length ? valda : alla);
  if (fel.length) { console.error([...new Set(fel)].join('\n')); process.exit(1); } console.log('✓ allt finns på engelska');
})();
