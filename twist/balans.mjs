// Hur mycket tjänar man på världens eget påhitt? Räknar ut vad ett kast är värt i varje område, med och utan vandringen (Nordamerika) eller frukten (Amazonas).
// vikt flyttar bara chansen mellan arterna, så det som ändras är artens grundpris (ART_RAR i app.js). Allt annat (storlek, utseende, ursprung, områdets värde) är detsamma.
// Räknar för tre spelare i varje område: med sämsta spöet, med det man brukar ha där, och med det bästa. Kör:  node twist/balans.mjs [värld]
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const rot = path.join(path.dirname(fileURLToPath(import.meta.url)), '../prototyp'), las = f => fs.readFileSync(path.join(rot, f), 'utf8');
export function ladda(varld) {
  const data = {}, window = { VARLD: { data, lagg: (id, d) => Object.assign(data, d) } }, c = vm.createContext({ window, VARLD: window.VARLD, console }); for (const f of ['arter', 'karta', 'utrustning', 'twist']) vm.runInContext(las(`varldar/${varld}/${f}.js`), c, { filename: `${varld}/${f}.js` }); vm.runInContext(las('sallsynt.js'), c); return { data, TWIST: window.TWIST, Sallsynt: window.Sallsynt };
}
const PRIS = Object.fromEntries([...las('app.js').match(/const ART_RAR = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w): \{[^}]*?\bp: (\d+)/g)].map(m => [m[1], +m[2]])), VIKT = Function('return ' + las('karta.js').match(/const VIKT = (\{[^}]*\})/)[1])();      // världen kan ha egna: data.vikt
const KAST = napp => .7 + .55 + 4.75 / napp + .9 + 1.8 + 2 + 3.1;      // sekunder för ett kast, som kastTid i balans/simulera.js
export function rakna(varld) {
  const { data, TWIST, Sallsynt } = ladda(varld), art = Object.fromEntries(data.arter.map(a => [a.id, a])), S = data.utrustning ? data.utrustning.spon : data.spon, B = data.utrustning ? data.utrustning.beten : data.beten, W = { ...VIKT, ...data.vikt }, U = { spon: S, beten: B }, max = Math.max(...S.map(s => s.sallsynt)) * Math.max(...B.map(b => b.sallsynt)), ut = [];
  data.omraden.forEach((o, i) => {
    const V = TWIST.VANDRINGAR ? TWIST.VANDRINGAR[o.id] : TWIST.TRAD[o.id] && { arter: TWIST.FRUKTATARE, napp: TWIST.NAPP }; if (!V) return; const L = Object.entries(data.fiskar[o.id]), rad = { omrade: o.id, varde: o.varde, med: L.filter(([id]) => V.arter[id]).map(([id]) => id.slice(3)) };
    const E = (tur, twist) => { const ch = Sallsynt.chans(tur, false, U), X = L.map(([id, r]) => ({ id, r, p: W[r] * (r === 'v' ? 1 : tur * ch(r)), f: twist ? V.arter[id] || 1 : 1 })), d = twist ? Sallsynt.skydd(X) : 1, A = {}; let s = 0, n = 0, m = 0; for (const x of X) { const w = x.p * ('sml'.includes(x.r) ? Math.max(x.f, d) : x.f); A[x.id] = w; s += w; n += w * PRIS[art[x.id].r]; if (V.arter[x.id]) m += w; } for (const id in A) A[id] /= s; return [n / s, m / s, A]; };
    const brukar = max ** (i / (data.omraden.length - 1) * .85), napp = 1 / (1 - .55 * i / (data.omraden.length - 1));
    for (const [namn, tur] of [['samst', 1], ['brukar', brukar], ['bast', max]]) { const [a, fa, A] = E(tur, false), [b, fb, B] = E(tur, true), fort = KAST(napp) / KAST(napp * V.napp); rad[namn] = { kast: b / a, minut: b / a * fort, andel: [fa, fb], kr: a * o.varde, arter: Object.fromEntries(L.map(([id, r]) => [id, [r, B[id] / A[id], B[id] / A[id] * fort]])) }; } ut.push(rad);
  }); return { ut, TWIST, data };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const v of process.argv[2] ? [process.argv[2]] : ['nordamerika', 'amazonas']) {
  const { ut, TWIST } = rakna(v), pr = x => ((x - 1) * 100).toFixed(1).padStart(6) + ' %'; console.log(`\n${v}: så mycket mer är ett kast värt i ${v === 'nordamerika' ? 'vandringen' : 'frukten'} (sämsta utrustningen / den man brukar ha / bästa), per minut, och de arternas andel av fångsten`);
  for (const r of ut) console.log(r.omrade.padEnd(15), pr(r.samst.kast), pr(r.brukar.kast), pr(r.bast.kast), ' per minut', pr(r.brukar.minut), ' andel', r.brukar.andel.map(a => Math.round(a * 100) + ' %').join(' till '), ' ', r.med.join(' '));
  if (TWIST.VANDRINGAR) {      // spelar minut för minut genom tre varv: fiskar där det lönar sig mest just nu. Ser en ny vandring efter en minut i samma område och två och en halv annars, och det tar en och en halv minut att åka
    console.log('\ntotalt för den som har öppnat så här många områden och alltid åker till vandringen när det lönar sig, och hur stor del av tiden hen är i en vandring:'); const N = ut.length, P = TWIST.PASS / 6e4, S = 3 * TWIST.VARV * P, pass = []; for (let k = 0; k < 2; k++) for (let n = 0; n < 3 * TWIST.VARV; n++) { const q = TWIST.passet(n, k); pass.push([q.o, q.t0 / 6e4, q.t0 / 6e4 + q.tid / 60]); }
    for (let k = 0; k < N; k++) {
      const oppna = ut.slice(0, k + 1), hem = oppna.reduce((a, b) => b.brukar.kr > a.brukar.kr ? b : a), bas = hem.brukar.kr; let s = 0, i = 0, har = hem, res = 0; const dt = .1;
      for (let t = 5; t < S; t += dt) {
        if (res > 0) { res -= dt; continue; } const i1 = r => pass.find(q => q[0] === r.omrade && t > q[1] + (r === har ? 1 : 2.5) && t < q[2] - .5), v = r => r.brukar.kr / bas * (i1(r) ? r.brukar.minut : 1); let mal = hem, bast = v(har) + (har === hem ? 0 : -1e-9);
        if (har !== hem && v(har) <= 1) { har = hem; res = 1.5; continue; } for (const r of oppna) { const q = i1(r), kvar = q ? q[2] - t : 0; if (r !== har && q && (v(r) - v(har)) * (kvar - 1.5) > v(har) * 3) { mal = r; bast = v(r); } } if (mal !== hem && mal !== har) { har = mal; res = 1.5; continue; }
        s += v(har) * dt; if (i1(har)) i += dt;
      } console.log(String(k + 1).padStart(2), hem.omrade.padEnd(15), '+' + ((s / (S - 5) - 1) * 100).toFixed(1) + ' %', '  ' + Math.round(i / S * 100) + ' % av tiden');
    }
  } else for (const andel of [.4, .6, .8]) console.log(`ligger man under träden ${andel * 100} % av tiden blir det +${(ut.reduce((s, r) => s + (r.brukar.minut - 1), 0) / ut.length * andel * 100).toFixed(1)} % i snitt i de tio områdena som har fruktträd`);
}
