// Mäter vad servern kostar på Cloudflares gratisnivå: kör hela servern i node (lokalt.mjs) med påhittade spelare som gör som spelet gör (prototyp/online.js,
// gavor.js och dagbok.js), en timme i taget: node verktyg/kostnad.mjs [minuter]. Siffrorna står i LASMIG.md under "Vad gratisnivån räcker till".
// Gränserna per dygn: 100 000 anrop (20 meddelanden från spelen = 1), 100 000 skrivna rader och 13 000 GB-s (128 MB medan objektet är vaket). Ett objekt som bara
// väntar och får somna räknas inte, men ett som har en klocka igång gör det (setTimeout, som för de äldre spelen).
import { server } from './lokalt.mjs';
import { VARLDAR } from '../src/varldar.js';
const MIN = +process.argv[2] || 60, GB = .125, GRANS = { anrop: 1e5, rader: 1e5, gbs: 13000 }, slump = (a, b) => a + Math.random() * (b - a);
const ARBETE = .03;      // så här länge är ett objekt vaket för varje händelse (s), utöver räknandet: vänta på lagringen och på svar från Nordens objekt. Tilltaget

// En spelare: fiskar några kast på varje ställe och åker sedan en bit. ny = spelet från och med KAN 13, annars ett äldre. nara = de andra är alltid i närheten
function spelare(S, n, varld, ny, nara) {
  const V = VARLDAR[varld], p = { x: 7000 + n * 400, y: 15000, h: 0, v: 0, f: 0, hort: 0 }; let s, rapport = 0, vantar = [], nasta = 0, lage = 'fiskar', kvar = 5, fiskar = 10, namn = 0;
  const plats = () => s.sag([Math.round(p.x), Math.round(p.y), Math.round(p.h * 100) / 100, Math.round(p.v), p.f, 'alu']), rad = (sort, ...d) => vantar.push([S.nu + vantar.length, sort, d, 1000, 5, 2, Math.round(p.x), Math.round(p.y), ...(varld === 'norden' ? [] : [varld])]);
  const jag = () => ({ id: String(n).padStart(20, 'k'), namn: 'Spelare ' + n, level: 30, xp: 9e3, start: 1, pengar: fiskar * 100, tid: S.nu / 1000, spo: 'bambu', bete: 'mask', bat: 'alu', omr: V.OMR.slice(0, 4), kg: 100, kombo: 40, kassa: 5, tjanat: 9, hinkN: 20, hinkV: 900, hink: Array.from({ length: 20 }, () => ['abborre', 'stor', 'mork', 'vild', 1.2, 80]), akv: [], idx: Array.from({ length: 80 }, (_, i) => ['art' + i, fiskar, 1, 80, 5000]), nya: [], event: [], kan: ny ? 13 : 10 });
  return {
    async borja() { s = await S.anslut({ varld: varld === 'norden' ? undefined : varld, v: ny ? 2 : undefined, ip: '10.1.0.' + n }); await s.sag(['Spelare ' + n, 30, '']); await plats(); await s.sag({ jag: jag() }); rapport = S.nu; nasta = S.nu + slump(3e3, 2e4); },
    // en sekund
    async steg() {
      if (S.nu >= nasta) {
        if (lage === 'fiskar') {      // ett kast tar ungefär en kvart minut: siktar, drar, släpper
          const f = p.f; p.f = f === 0 ? 1 : f === 1 ? 2 : 0; nasta = S.nu + [9e3, 4e3, 2e3][p.f === 1 ? 0 : p.f === 2 ? 1 : 2] * slump(.7, 1.3); if (!p.f) { fiskar++; rad('fangst', ['abborre', 'stor', 'mork', 'vild', 1.2, 80, fiskar], '', 3.1, .4, '', .5); if (--kvar < 0) { lage = 'aker'; kvar = Math.round(slump(6, 25)); } }
          if (nara || !ny) await plats();
        } else { p.h += slump(-.7, .7); p.v = 400; p.x = Math.max(3000, Math.min(V.B - 3000, p.x + Math.cos(p.h) * 400)); p.y = Math.max(3000, Math.min(V.H - 3000, p.y + Math.sin(p.h) * 400)); nasta = S.nu + 1000; if (--kvar < 0) { lage = 'fiskar'; p.v = 0; kvar = Math.round(slump(4, 12)); } if (nara || !ny) await plats(); }
      }
      const sedan = S.nu - rapport; if (ny ? sedan < 120e3 : sedan < 8e3) return; rapport = S.nu;
      const d = vantar.splice(0, 100); if (ny) { if (!nara) await plats(); await s.sag({ jag: jag(), ...(d.length && { dagbok: d }) }); } else { if (d.length && ++namn % 2) await s.sag({ dagbok: d }); else vantar.unshift(...d); await s.sag({ jag: jag() }); }
    },
  };
}
export async function mat(vilka, minuter = MIN) {
  const S = await server({ somna: true, start: Date.parse('2026-12-23T12:00:00Z') }), alla = []; let n = 0;
  for (const [varld, antal, ny = true, nara = false] of vilka) for (let i = 0; i < antal; i++) alla.push(spelare(S, ++n, varld, ny, nara));
  for (const p of alla) await p.borja(); await S.ga(5000); S.nolla();
  for (let t = 0; t < minuter * 60; t++) { await S.ga(1000); for (const p of alla) await p.steg(); }
  const k = Object.values(S.kostar()), sum = f => k.reduce((a, o) => a + f(o), 0) * 60 / minuter; S.slut();
  return { anrop: sum(o => o.anrop + o.meddelanden / 20), rader: sum(o => o.rader), gbs: sum(o => (o.klocka_s + o.ms / 1000 + ARBETE * (o.anrop + o.meddelanden)) * GB), kb: sum(o => o.tecken) / 1000, vaknar: sum(o => o.anrop + o.meddelanden) };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').at(-1))) {
  const FALL = {
    'en i Norden': [['norden', 1]], 'en i Afrika': [['afrika', 1]], 'en i var sin av två världar': [['norden', 1], ['afrika', 1]], 'en i var sin av fem världar': Object.keys(VARLDAR).map(id => [id, 1]),
    'två i Norden, nära varandra': [['norden', 2, true, true]], 'fem i Afrika, alla nära varandra': [['afrika', 5, true, true]], 'fem i Norden, långt ifrån varandra': [['norden', 5]], 'en i Norden med ett äldre spel': [['norden', 1, false]],
  };
  console.log('per timme'.padEnd(40), 'anrop'.padStart(8), 'rader'.padStart(8), 'GB-s'.padStart(8), 'kB ut'.padStart(8), '  så många speltimmar ryms per dygn (alla spelare tillsammans)');
  for (const [namn, vilka] of Object.entries(FALL)) {
    const r = await mat(vilka), antal = vilka.reduce((a, v) => a + v[1], 0), rym = Object.entries(GRANS).map(([k, g]) => [k, g / r[k] * antal]).sort((a, b) => a[1] - b[1]);
    console.log(namn.padEnd(40), r.anrop.toFixed(0).padStart(8), r.rader.toFixed(0).padStart(8), r.gbs.toFixed(1).padStart(8), r.kb.toFixed(0).padStart(8), '  ' + Math.round(rym[0][1]), `(${rym[0][0]} tar slut först; ${rym.slice(1).map(([k, t]) => k + ' ' + Math.round(t)).join(', ')})`);
  }
}
