// Testar att varje värld är sin egen server (src/index.js). Utan argument körs hela servern här i node med en låtsasklocka (verktyg/lokalt.mjs), både när
// objekten är vakna och när de tappar minnet mellan varje händelse:  node varldtest.mjs
// Mot en riktig server på den egna datorn, startad med npx wrangler dev:  node varldtest.mjs ws://127.0.0.1:8787/v1
import assert from 'node:assert';
import fs from 'node:fs';
import { VARLDAR, ALLA } from './src/varldar.js';
import { BOTTAR } from './src/botterna.js';
import { oppnaVid, Bottar } from './src/bottar.js';
import { LANGD, TICK, FORE } from './src/film.js';
const ADRESS = process.argv[2], id = n => String(n).padStart(20, 'v');
const arBott = b => /^bott/.test(b[0]), vem = (...o) => o.flatMap(s => s.hort).filter(Array.isArray).flatMap(m => m[1]);
const jag = (n, nu, o = {}) => ({ id: id(n), namn: 'Fiskarn ' + n, level: 20 + n, xp: 700, start: 1000, pengar: 1000 * n, tid: 3600, spo: 'bambu', bete: 'mask', bat: 'traeka', omr: ['hemsjon'], kg: 12, kombo: 3, kassa: 4, tjanat: 5, hinkN: 1, hinkV: 80,
  hink: [['abborre', 'stor', 'mork', 'vild', 1.2, 80]], akv: [], idx: [['abborre', 7, 1.2, 80, 5000]], nya: [], event: [], kan: 13, ...o });
const filmen = s => s.hort.filter(m => m && m.film), bottarI = s => new Set([...filmen(s).flatMap(m => m.film.map(b => b[0])), ...vem(s).filter(arBott).map(b => b[0])]);
// en plats i vattnet där bottarna börjar i världen
const starter = {}, start = V => starter[V.id] ||= (s => [Math.round(s.x), Math.round(s.y)])(new Bottar(null, Date.now(), {}, null, null, V).lista[0].sim);
// ett spel i en värld: ansluter, säger vem det är och var båten är. varld undefined = ett gammalt spel
async function spel(S, n, varld, o = {}) {
  const V = VARLDAR[varld || 'norden'], ny = varld !== undefined || o.v2, s = await S.anslut({ varld, v: ny ? 2 : undefined, ip: '10.0.0.' + n }); if (s.status !== 101) return s;
  const [x, y] = o.plats || start(V); s.x = x; s.y = y;
  await s.sag(['Fiskarn ' + n, 20 + n]); await s.sag([x, y, 0, 0, 0, o.bat || 'traeka']); if (o.jag !== false) await s.sag({ jag: jag(n, S.nu, { kan: ny ? 13 : 10, ...o.jag }) }); return s;
}
// samma sak som taFilm och spela i prototyp/online.js: var bottarna är vid tiden nu, enligt det som spelet har fått. Ger Map: id -> [x, y, namn, båt]
function spelaUpp(s, nu) {
  let ko = []; const M = new Map();
  for (const m of filmen(s)) {
    const t0 = m.klocka + m.fran, visa = till => { ko.sort((a, b) => a[0] - b[0]); while (ko.length && ko[0][0] <= till) { const [t, id, x, y, h, v, , bat, namn] = ko.shift(); if (x === undefined) M.delete(id); else M.set(id, { t, x, y, h, v, bat, namn: namn || (M.get(id) || {}).namn }); } };
    visa(m.klocka); if (m.allt) { ko = []; M.clear(); }
    for (const [id, r, nytt, ut] of m.film) { let j = 0; for (let i = 0; i < r.length; i += 6) { if (nytt[j + 1] && nytt[j + 1][0] <= r[i]) j++; const [k, bat, namn] = nytt[j]; ko.push([t0 + r[i] * TICK, id, ...r.slice(i + 1, i + 6), bat, k === r[i] ? namn : undefined]); } for (const k of ut) ko.push([t0 + k * TICK, id]); }
    if (m === filmen(s).at(-1)) visa(nu);
  }
  return new Map([...M].map(([id, b]) => { const d = Math.min(6, (nu - b.t) / 1000) * b.v; return [id, [b.x + Math.cos(b.h) * d, b.y + Math.sin(b.h) * d, b.namn, b.bat]]; }));
}
const olika = (a, b) => assert.deepStrictEqual([...a].filter(x => b.has(x)), []);

if (ADRESS) await motServern(); else for (const somna of [false, true]) await iNode(somna);
console.log('Världarna fungerar.');

// ---------------- hela servern i node ----------------
async function iNode(somna) {
  const { server } = await import('./verktyg/lokalt.mjs'); let S = await server({ somna });
  const tyst = id => { const o = S.varld(id); return o.larm == null && !o.uttag.size && (!o.jag || (!o.jag.film && !o.jag.klocka)); };
  assert.strictEqual((await S.anslut({ varld: 'mars' })).status, 404, 'okänd värld nekas'); assert.strictEqual((await S.anslut({ varld: '__proto__' })).status, 404); assert.strictEqual((await S.anslut({ varld: '' })).status, 404); assert.strictEqual((await S.anslut({ origin: 'https://annan.example' })).status, 403); assert.strictEqual(S.objekt.size, 0, 'ingen värld har startat');

  // en gammal version i Norden, och två nya i Afrika
  const a = await spel(S, 1), b = await spel(S, 2, 'afrika'), c = await spel(S, 3, 'afrika'); await S.ga(2.5 * LANGD);
  assert.deepStrictEqual([...S.objekt.keys()].sort(), ['varld-1', 'varld-afrika'], 'bara världarna där någon är har startat');
  const riktiga = s => new Set(vem(s).filter(r => !arBott(r)).map(r => r[0]));
  assert.strictEqual(riktiga(a).size, 0, 'den i Norden ser ingen i Afrika'); assert.deepStrictEqual([...riktiga(b)], [c.id]); assert.deepStrictEqual([...riktiga(c)], [b.id]);
  assert.deepStrictEqual(vem(b).filter(r => r.length > 7).at(-1).slice(7), ['Fiskarn 3', 23, 0, ''], 'namn och level');
  // bottarna: tio i varje, med egna namn, bara i världarna där någon är
  for (const [s, V] of [[a, 'norden'], [b, 'afrika'], [c, 'afrika']]) { const l = bottarI(s); assert(V === 'norden' ? l.size >= 1 : l.size >= 10 && l.size <= 15, `${l.size} bottar i ${V}`); assert([...l].every(x => BOTTAR[V].some(B => B.id === x))); }
  olika(bottarI(a), bottarI(b)); assert.strictEqual(filmen(a).length, 0, 'ett gammalt spel får inga filmer'); assert.deepStrictEqual(filmen(b).slice(1), filmen(c).slice(1), 'alla i världen får samma film');
  // filmerna hänger ihop: den första börjar nu, och var och en börjar där den förra slutade
  { const f = filmen(b); assert(f[0].allt === 1 && f[0].fran <= 0 && f.slice(1).every(m => m.allt === 0 && m.fran > 0)); assert(f.length >= 3); const t = f.map(m => m.klocka + m.fran); for (let i = 2; i < t.length; i++) assert.strictEqual(t[i] - t[i - 1], LANGD);
    for (const m of f) for (const [, rader, namn, ut] of m.film) { assert.strictEqual(rader.length % 6, 0); for (let i = 0; i < rader.length; i += 6) { assert(rader[i] >= 0 && rader[i] <= 2 * LANGD / TICK && (!i || rader[i] >= rader[i - 6])); assert(rader[i + 1] > 0 && rader[i + 1] < VARLDAR.afrika.B); } assert((rader.length ? namn : ut).length); } }

  // dashboarden: alla spelare, i vilken värld de är, och hur många bottar varje värld har
  let l = await S.dashboard({ gor: 'lage', visa: { lista: '' } }); assert(!l.fel, l.fel);
  assert.deepStrictEqual(l.spelare.map(s => [s.namn, s.varld]).sort(), [['Fiskarn 1', 'norden'], ['Fiskarn 2', 'afrika'], ['Fiskarn 3', 'afrika']]); assert(l.spelare.every(s => s.nr > 0));
  assert.deepStrictEqual(l.register.rader.map(r => [r.namn, r.varld]).sort(), [['Fiskarn 1', 'norden'], ['Fiskarn 2', 'afrika'], ['Fiskarn 3', 'afrika']]);
  assert.deepStrictEqual(l.varldar.map(v => [v.id, v.spelare, v.vaken, v.bottar.antal, v.bottar.inne]), ALLA.map(V => [V.id, { norden: 1, afrika: 2 }[V.id] || 0, ['norden', 'afrika'].includes(V.id), 15, ['norden', 'afrika'].includes(V.id) ? 10 : 0]));
  assert(l.varld === 'norden' && l.bottar.length === 15 && l.bottar.every(b => b.varld === 'norden')); l = await S.dashboard({ gor: 'lage', varld: 'afrika' }); assert(l.varld === 'afrika' && l.bottar.every(b => b.varld === 'afrika') && l.bottar.filter(b => b.inne).length === 10, 'bottarna i en annan värld'); assert.strictEqual(l.granser.omraden, VARLDAR.afrika.OMR.length);
  // filmen visar bottarna precis där servern har dem (dashboarden), och vet vilka som är inne
  for (let i = 0; i < 12; i++) { await S.ga(41e3); const u = spelaUpp(b, S.nu), inne = (await S.dashboard({ gor: 'lage', varld: 'afrika' })).bottar.filter(b => b.inne); assert.deepStrictEqual([...u.keys()].sort(), inne.map(b => b.id).sort()); for (const B of inne) { const [x, y, namn, bat] = u.get(B.id); assert(Math.hypot(x - B.x, y - B.y) < 90, `${B.id} är ${Math.round(Math.hypot(x - B.x, y - B.y))} fel`); assert.deepStrictEqual([namn, bat], [B.namn, B.bat]); } }
  b.hort.length = c.hort.length = 0; await S.ga(60e3); l = await S.dashboard({ gor: 'lage', varld: 'afrika' });
  assert.deepStrictEqual(b.hort.filter(m => m && m.ofta), [{ ofta: 90 }], 'spelen berättar oftare när någon tittar'); assert.strictEqual(S.objekt.size, 2, 'att titta väcker inga andra världar');
  // bottarna i Afrika styrs därifrån, och Norden märker inget
  l = await S.dashboard({ gor: 'bott', varld: 'afrika', id: 'bottaf4', namn: 'Sigges Savann', level: 230 }); assert(!l.fel, l.fel); assert.deepStrictEqual(l.bottar.filter(b => b.id === 'bottaf4').map(b => [b.namn, b.level]), [['Sigges Savann', 230]]); assert((await S.dashboard({ gor: 'bott', id: 'bottaf4', namn: 'X' })).fel, 'den botten finns inte i Norden'); assert((await S.dashboard({ gor: 'lage', varld: 'mars' })).fel);
  { const ut = l.bottar.find(b => !b.inne).id, n = b.hort.length; l = await S.dashboard({ gor: 'bottin', varld: 'afrika', id: ut }); assert(l.bottar.find(b => b.id === ut).inne, l.fel); const m = b.hort.slice(n).find(m => m.film); assert(m.allt === 1 && m.film.some(b => b[0] === ut), 'spelen får en ny film direkt'); }
  // hur många som är inne är samma för alla världar
  l = await S.dashboard({ gor: 'inne', antal: 4 }); assert(!l.fel, l.fel); assert.strictEqual(l.bottar.filter(b => b.inne).length, 4); assert.deepStrictEqual(l.varldar.filter(v => v.vaken).map(v => v.bottar.inne), [4, 4]); l = await S.dashboard({ gor: 'lage', varld: 'afrika' }); assert.strictEqual(l.bottar.filter(b => b.inne).length, 4); await S.dashboard({ gor: 'inne', antal: 10 });
  // liveevent: för alla, och bara i en värld
  { const n = [a, b].map(s => s.hort.length); l = await S.dashboard({ gor: 'nyttevent', id: 'eabc1234', event: [{ event: 'extratur', procent: 20, minuter: 60, visa: true }] }); assert(!l.fel, l.fel); l = await S.dashboard({ gor: 'nyttevent', id: 'eabc1235', event: [{ event: 'extratur', procent: 30, minuter: 60, visa: true, varld: 'afrika' }] }); assert(!l.fel, l.fel); await S.ga(1e3);
    const e = (s, i) => s.hort.slice(n[i]).filter(m => m.event).at(-1).event.map(e => e[2]); assert.deepStrictEqual([e(a, 0), e(b, 1)], [[20], [20, 30]]); await S.dashboard({ gor: 'avslutaevent', id: '*' }); }

  // något ändras i dashboarden medan världen sover men Norden är vaken: larmet för nästa film finns kvar, annars stannar bottarna för alla i världen
  { await S.ga(20e3); const n = filmen(b).length; await S.dashboard({ gor: 'dolj', namn: 'Ingen Alls' }); await S.ga(2 * LANGD); assert(filmen(b).length >= n + 2, `${filmen(b).length - n} nya filmer efter ändringen`); await S.dashboard({ gor: 'visa', namn: 'Ingen Alls' }); }

  // gåvor: pengar direkt, ett område i Nordamerika först när spelaren är där
  const gavor = s => s.hort.filter(m => m && m.gava).flatMap(m => m.gava), nr = l.spelare.find(s => s.namn === 'Fiskarn 2').nr;
  l = await S.dashboard({ gor: 'ge', nr: [nr], id: 'gpengar01', gava: { typ: 'pengar', antal: 500 } }); assert(!l.fel, l.fel); assert.deepStrictEqual(gavor(b).map(g => g.id), ['gpengar01'], 'gåvan når spelaren i Afrika'); assert.strictEqual(gavor(c).length, 0); await b.sag({ fatt: ['gpengar01'], jag: jag(2, S.nu) });
  l = await S.dashboard({ gor: 'ge', nr: [nr], id: 'gomrade01', gava: { typ: 'omrade', omrade: VARLDAR.nordamerika.OMR[2] } }); assert(!l.fel, l.fel); await b.sag({ jag: jag(2, S.nu) }); assert.deepStrictEqual(gavor(b).map(g => g.id), ['gpengar01'], 'området väntar');
  l = await S.dashboard({ gor: 'lage', visa: { nr } }); assert.deepStrictEqual([l.spelaren.gavor.map(g => g.id), l.spelaren.fatt.map(g => g.id)], [['gomrade01'], ['gpengar01']]);
  // spelaren åker till Nordamerika: samma rad i registret, och det från Afrika finns kvar
  await b.stang(); assert(c.hort.some(m => Array.isArray(m) && m[2].length === 1 && m[1].length === 0), 'c ser att b har gått');
  const b2 = await spel(S, 2, 'nordamerika', { jag: { idx: [['abborre', 2, 1, 80, 5000]], pengar: 77 } }); assert.deepStrictEqual(gavor(b2).map(g => g.id), ['gomrade01'], 'nu kommer området');
  l = await S.dashboard({ gor: 'lage', visa: { nr } }); assert.deepStrictEqual([l.spelaren.varld, l.spelaren.pengar, l.spelaren.fiskar, l.spelaren.allaFiskar, l.spelaren.andraVarldar.map(v => [v.varld, v.pengar])], ['nordamerika', 77, 2, 9, [['afrika', 2000]]]);
  // stängs av från dashboarden, i vilken värld spelaren än är
  l = await S.dashboard({ gor: 'stangspelare', nr, minuter: 5 }); assert(!l.fel, l.fel); assert(!b2.oppen && b2.kod === 1008); { const b3 = await spel(S, 2, 'korallhavet'); assert(!b3.oppen, 'och kommer inte in i en annan heller'); } await S.dashboard({ gor: 'slappspelare', nr });
  // ett dolt namn syns aldrig, inte ens i början
  { const n3 = l.spelare.find(s => s.namn === 'Fiskarn 3').nr; await S.dashboard({ gor: 'doljspelare', nr: n3, pa: true }); await c.stang(); const d = await spel(S, 4, 'afrika'), c2 = await spel(S, 3, 'afrika'); await S.ga(1000); const namn = new Set(vem(d).filter(r => r[0] === c2.id && r[7]).map(r => r[7])); assert.deepStrictEqual([...namn], ['Fiskare']); await d.stang(); await c2.stang(); }

  // den sista har gått i Afrika: då finns inget igång där, och ett dygn kostar ingenting
  await S.ga(1000); assert(tyst('afrika') && tyst('nordamerika') && tyst('korallhavet')); l = await S.dashboard({ gor: 'lage' }); assert(l.varldar.every(v => v.vaken === (v.id === 'norden'))); assert(l.varldar.find(v => v.id === 'afrika').senast > 0);
  const tim = l => l.bottar.reduce((n, b) => n + b.tim, 0), innan = tim(await S.dashboard({ gor: 'lage', varld: 'afrika' })); await a.stang(); await S.ga(5000); assert(tyst('norden') || S.varld('norden').larm > S.nu + 864e5 * 20, 'Norden vaknar bara för att städa');
  S.nolla(); await S.ga(2 * 864e5); for (const [o, k] of Object.entries(S.kostar())) assert.deepStrictEqual([k.anrop, k.rader, k.klocka_s, k.vaknat], [0, 0, 0, 0], o + ' kostar ingenting');
  // två dygn senare har bottarna kommit en bit, och det räknas fram när någon kommer
  const e = await spel(S, 5, 'afrika'); await S.ga(2000); l = await S.dashboard({ gor: 'lage', varld: 'afrika' }); const sen = tim(l); assert(sen > innan + 15 * 1 && sen < innan + 15 * 12, `bottarna spelade ${Math.round((sen - innan) / 15 * 10) / 10} h var på två dygn`); assert(l.bottar.every(b => (b.oppna >> VARLDAR.afrika.OMR.length) === 0 && [-.01, 0, .01].some(x => b.oppna === oppnaVid(b.tim + x, VARLDAR.afrika))));
  l = await S.dashboard({ gor: 'lage', visa: { handelser: { antal: 300 } } }); assert(l.handelser.rader.some(r => r[1 + 1] === 'bottsomna')); await e.stang();

  // det som händer räknas en gång fast objekten sover mellan rapporterna, och bottarnas rader i loggen skrivs en gång var
  const f = await spel(S, 6, 'nordamerika'), rad = i => [S.nu + i, 'fangst', [['abborre', 'stor', 'mork', 'vild', 1.2, 80, i], '', 3, .4, '', .5], 1, 1, 0, 5000, 5000, 'nordamerika']; for (let i = 0; i < 20; i++) { await S.ga(120e3); await f.sag({ jag: jag(6, S.nu, { idx: [['abborre', 7 + i, 1.2, 80, 5000]] }), dagbok: [rad(0), rad(1), rad(2)] }); } const n6 = (await S.dashboard({ gor: 'lage' })).spelare.find(s => s.namn === 'Fiskarn 6').nr;
  l = await S.dashboard({ gor: 'lage', visa: { nr: n6, handelser: { antal: 300, sorter: ['bottin', 'bottut', 'bottlevel', 'bottbat', 'bottvakna', 'bottsomna'] } } }); assert.deepStrictEqual([l.spelaren.rakn.fangst, l.spelaren.fiskar, l.spelaren.besok, l.spelaren.dagar.at(-1)[2]], [60, 26, 1, 19]); { const r = l.handelser.rader.filter(r => r[1] > S.nu - 40 * 60e3 && r.at(-1) === 'nordamerika'), text = r.map(r => JSON.stringify(r)); assert(r.length > 10 && new Set(text).size === r.length, `${r.length} rader om bottarna, ${new Set(text).size} olika`); const ute = r.filter(r => r[2] === 'bottut').length, inn = r.filter(r => r[2] === 'bottin').length; assert(Math.abs(ute - inn) < 2 && inn > 5, 'de byts en i taget'); } await f.stang();

  // trångt: då får var och en bara de närmaste, i klump
  const trangt = []; for (let i = 0; i < 45; i++) trangt.push(await spel(S, 20 + i, 'amazonas', { jag: false })); await S.ga(3000); const sist = trangt.at(-1), ser = new Set(); for (const m of sist.hort.filter(Array.isArray)) { if (m[0]) ser.clear(); for (const r of m[1]) ser.add(r[0]); for (const x of m[2]) ser.delete(x); } assert.strictEqual(ser.size, 30); assert.deepStrictEqual(sist.hort.filter(m => m.tatt !== undefined).at(-1), { tatt: 1 });
  while (trangt.length > 38) await trangt.pop().stang(); await S.ga(3000); { const o = S.varld('amazonas'); assert(!o.jag || !o.jag.klocka, 'inte trångt längre: världen får sova'); } assert.deepStrictEqual(trangt[0].hort.filter(m => m.tatt !== undefined).at(-1), { tatt: 0 }); for (const s of trangt) await s.stang(); assert(tyst('amazonas'));
  // många som ansluter på en gång: alla får veta att det är trångt, hur de än kommer
  { const alla = []; for (let i = 0; i < 43; i++) alla.push(await S.anslut({ varld: 'amazonas', v: 2, ip: '10.0.1.' + i })); const [x, y] = start(VARLDAR.amazonas), tatta = () => alla.filter(s => s.oppen).map(s => (s.hort.filter(m => m.tatt !== undefined).at(-1) || {}).tatt); for (const s of alla) await s.sag([x, y, 0, 0, 0, 'traeka']);
    assert.deepStrictEqual([...new Set(tatta())], [1], 'alla vet att det är trångt'); await Promise.all(alla.slice(38).map(s => s.stang())); await S.ga(1000); assert.deepStrictEqual([...new Set(tatta())], [0], 'och att det inte är det längre'); for (const s of alla) await s.stang(); }

  // den sista går medan en ny är på väg in: Norden vet ändå att någon är där
  { const x = await spel(S, 30, 'korallhavet'), y = await S.anslut({ varld: 'korallhavet', v: 2, ip: '10.0.0.31' }); await x.stang(); await y.sag([...start(VARLDAR.korallhavet), 0, 0, 0, 'traeka']); await y.sag({ jag: jag(31, S.nu) }); await S.ga(1000); l = await S.dashboard({ gor: 'lage' });
    assert.deepStrictEqual([l.varldar.find(v => v.id === 'korallhavet').vaken, l.spelare.filter(s => s.varld === 'korallhavet').length], [true, 1]); await y.stang(); await S.ga(1000); assert(tyst('korallhavet')); }
  // tittar man på en värld som sover medan något ändras gäller det när den vaknar, också om objektet har somnat emellan
  { await S.dashboard({ gor: 'inne', antal: 6 }); await S.dashboard({ gor: 'lage', varld: 'korallhavet' }); assert.strictEqual(S.varld('korallhavet').kv.get('gemensamt').inne, 6, 'sparat'); await S.dashboard({ gor: 'inne', antal: 10 }); }
  // tappade nätet och kom tillbaka: den gamla båten försvinner direkt för alla, och kommer tillbaka om den ändå lever
  { const x = await spel(S, 32, 'afrika'), y = await spel(S, 33, 'afrika'); y.hort.length = 0; const x2 = await spel(S, 32, 'afrika'), syns = () => { const M = new Set([x.id]); for (const m of y.hort.filter(Array.isArray)) { if (m[0]) M.clear(); for (const r of m[1]) M.add(r[0]); for (const i of m[2]) M.delete(i); } return [...M].filter(i => [x.id, x2.id].includes(i)); };
    assert.deepStrictEqual(syns(), [x2.id]); l = await S.dashboard({ gor: 'lage' }); assert.strictEqual(l.spelare.filter(s => s.namn === 'Fiskarn 32').length, 1); y.hort.length = 0; await x.sag([...start(VARLDAR.afrika), 1, 0, 0, 'traeka']); assert(y.hort.some(m => Array.isArray(m) && m[1].some(r => r[0] === x.id && r[7] === 'Fiskarn 32')));
    // det som tas bort hör till den värld det kommer från, var spelaren än är
    const n = l.spelare.find(s => s.namn === 'Fiskarn 33').nr; for (const [id, sak, varld] of [['gtaspo001', 'na_spo3', 'nordamerika'], ['gtaspo002', 'af_spo3', 'afrika']]) { l = await S.dashboard({ gor: 'ge', nr: [n], id, gava: { typ: 'ta', vad: 'sak', sak }, visa: { nr: n } }); assert(!l.fel, l.fel); assert.strictEqual(l.spelaren.gavor.find(g => g.id === id).varld, varld); }
    for (const s of [x, x2, y]) await s.stang(); await S.ga(1000); }
  assert.deepStrictEqual(S.fel, []); S.slut();

  // Det som var sparat av servern innan världarna fanns (gammalt-lage.json, sparat med den versionen): allt finns kvar, och ett gammalt spel hamnar där
  const g = JSON.parse(fs.readFileSync(new URL('gammalt-lage.json', import.meta.url))); S = await server({ somna, start: g.nu + 36e5, lage: g.lage }); const forr = g.lage['varld-1'];
  const h = await spel(S, 9, undefined, { jag: { id: String(2).padStart(20, 'a'), namn: 'Spelare 2' } }); await S.ga(2000); assert.deepStrictEqual([...S.objekt.keys()], ['varld-1']); assert.deepStrictEqual(h.hort.filter(m => m.gava).flatMap(m => m.gava).map(g => [g.id, g.antal]), [['gammalgava1', 500]], 'gåvan som väntade');
  l = await S.dashboard({ gor: 'lage', visa: { lista: '' } }); assert.strictEqual(l.inne, 12); assert.strictEqual(l.bottar.filter(b => b.inne).length, 12); assert.deepStrictEqual(l.bottar.filter(b => b.id === 'bott3').map(b => [b.namn, b.level >= 40]), [['Melvins bott', true]]); assert.deepStrictEqual(l.register.rader.map(r => [r.nr, r.namn, r.varld]).sort(), [[1, 'Spelare 1', 'norden'], [2, 'Spelare 2', 'norden']]);
  for (const b of l.bottar) { const f = forr.kv.bottar.b[b.id]; assert(b.tim >= f.tim - .01 && b.tim < f.tim + 1, `${b.id} fortsätter där den var`); } await h.stang(); await S.ga(1000); assert.deepStrictEqual(S.fel, []); S.slut();
  console.log(somna ? 'Samma sak när objekten somnar mellan varje händelse.' : 'Allt i node med vakna objekt.');
}

// ---------------- en riktig server på den egna datorn ----------------
async function motServern() {
  const vanta = ms => new Promise(r => setTimeout(r, ms)), S = { get nu() { return Date.now(); }, anslut: ({ varld, v } = {}) => new Promise(ok => {
    const ws = new WebSocket(ADRESS + '?' + new URLSearchParams({ ...(varld !== undefined && { varld }), ...(v && { v }) }), { headers: { origin: 'https://melle1010.github.io' } }), s = { status: 0, hort: [], oppen: true, sag: async m => { ws.send(JSON.stringify(m)); await vanta(60); }, stang: () => { ws.close(1000); return vanta(400); } };
    ws.onopen = () => { s.status = 101; ok(s); const liv = setInterval(() => ws.readyState === 1 ? ws.send('p') : clearInterval(liv), 20e3); }; ws.onmessage = e => { if (e.data !== 'o') s.hort.push(JSON.parse(e.data)); }; ws.onclose = e => { s.oppen = false; s.kod = e.code; ok(s); }; ws.onerror = () => ok(s);
  }) };
  assert.strictEqual((await S.anslut({ varld: 'mars' })).status, 0, 'okänd värld nekas');
  const a = await spel(S, 1), b = await spel(S, 2, 'afrika'), c = await spel(S, 3, 'afrika'), d = await spel(S, 4, undefined, { v2: true }); await vanta(3000);
  const riktiga = s => new Map(vem(s).filter(r => !arBott(r) && r[7]).map(r => [r[0], r[7]])).values(); assert.deepStrictEqual([[...riktiga(a)], [...riktiga(b)], [...riktiga(c)], [...riktiga(d)]], [['Fiskarn 4'], ['Fiskarn 3'], ['Fiskarn 2'], ['Fiskarn 1']], 'man ser bara dem i samma värld'); 
  for (const [s, V] of [[b, 'afrika'], [d, 'norden']]) { const l = bottarI(s); assert.strictEqual(filmen(s).length, 1); assert(l.size >= 10 && l.size <= 15 && [...l].every(x => BOTTAR[V].some(B => B.id === x)), `${[...l]} i ${V}`); console.log(`${V}: ${filmen(s)[0].film.map(b => b[2][0][2]).join(', ')}`); }
  const n = filmen(b).length; console.log('väntar på nästa film…'); await vanta(LANGD - FORE + 5e3); assert(filmen(b).length > n, 'larmet gör nästa film'); assert(filmen(b).slice(1).every(m => m.allt === 0));
  assert(b.oppen && c.oppen); await b.stang(); assert(c.hort.at(-1)[2].length === 1, 'c ser att b har gått'); await c.stang(); await a.stang(); await d.stang();
  // kommer någon tillbaka är bottarna där de var
  const e = await spel(S, 2, 'afrika'); await vanta(500); const f = filmen(c).at(-1), sist = new Map(f.film.map(([x, r]) => [x, r])); assert(filmen(e)[0].film.filter(([x]) => sist.has(x)).length >= 8, 'samma bottar som nyss'); await e.stang();
}
