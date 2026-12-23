// Spelets server i en egen process, för test.cjs: hela servern körs i node (../server/verktyg/lokalt.mjs) med samma tid som på riktigt, och tar emot spel och kommandon
// från dashboarden genom processens meddelanden. Inget läggs ut och inget nät behövs.
//   in:  { nr, vad: 'dashboard', k } | { nr, vad: 'konto', k } | { nr, vad: 'anslut', varld?, v?, ip } | { nr, vad: 'sag', text } | { nr, vad: 'stang' }      nr = frågan, eller spelets anslutning
//   ut:  { klar: true } | { nr, svar } | { nr, hort: text } | { nr, stangd: true }
const { server } = await import(new URL('../server/verktyg/lokalt.mjs', import.meta.url)), tid = Date.now, igen = setInterval;
const S = await server({ start: tid(), tyst: true }), spel = new Map(), version = JSON.parse(process.argv[2] || 'null');
globalThis.fetch = async () => ({ json: async () => version });
let ko = Promise.resolve(); const ut = m => process.send(m);
// allt görs i tur och ordning, och före varje sak får tiden gå fram till nu
const gor = fn => (ko = ko.then(async () => { await S.ga(Math.max(0, tid() - S.nu)); if (fn) await fn(); for (const [nr, s] of spel) if (!s.oppen) { spel.delete(nr); ut({ nr, stangd: true }); } }).catch(e => { console.error(e); process.exit(1); }));
igen(() => gor(), 150);
process.on('message', m => gor(async () => {
  const s = spel.get(m.nr);
  if (m.vad === 'dashboard') ut({ nr: m.nr, svar: await S.dashboard(m.k) });
  else if (m.vad === 'konto') ut({ nr: m.nr, svar: await S.konto(m.k) });
  else if (m.vad === 'anslut') { const s = await S.anslut({ varld: m.varld, v: m.v, ip: m.ip }); if (s.status !== 101) return ut({ nr: m.nr, stangd: true }); s.ws.vidText = h => ut({ nr: m.nr, hort: JSON.stringify(h) }); spel.set(m.nr, s); ut({ nr: m.nr, svar: true }); for (const h of s.ws.hort) ut({ nr: m.nr, hort: JSON.stringify(h) }); }
  else if (s && m.vad === 'sag') await s.sag(m.text); else if (s) { await s.stang(); }
}));
process.on('disconnect', () => process.exit());
ut({ klar: true });
