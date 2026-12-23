// ---------------- prata med servern ----------------
let mcp = null, lage = null, ko = Promise.resolve(), klocka = 0, pagar = 0;
const kod = k => `async () => {
  const bas = '/accounts/' + accountId + '/workflows/${FLODE}/instances', vanta = ms => new Promise(r => setTimeout(r, ms));
  for (let forsok = 0; ; forsok++) {
    const { result: { id } } = await cloudflare.request({ method: 'POST', path: bas, body: { params: ${JSON.stringify(JSON.stringify(k))}, instance_retention: { success_retention: '5 minutes', error_retention: '1 day' } } });
    let r; const slut = Date.now() + 20000;
    do { await vanta(250); r = (await cloudflare.request({ method: 'GET', path: bas + '/' + id, query: { simple: true } })).result; } while (!['complete', 'errored', 'terminated'].includes(r.status) && Date.now() < slut);
    if (r.status === 'complete') return r.output;
    const text = r.error && r.error.message || r.status;
    if (forsok < 2 && /not found/i.test(text)) { await vanta(700); continue; }     // servern håller på att läggas ut
    return { trasig: text };
  }
}`;
function fraga(k) {                                   // en i taget
  const nu = ko.then(async () => {
    mcp ||= await (window.claude ? claude.use('mcp') : null);
    if (!mcp) throw { code: 'saknas' };
    const r = await mcp.callTool(KOPPLING, 'execute', { code: kod(k), truncate: false }, { cache: false });
    let p = r.payload; if (typeof p === 'string') try { p = JSON.parse(p); } catch (e) {}
    if (!p || !Array.isArray(p.bottar)) throw { code: 'svar', message: p && p.trasig || 'Oväntat svar' };
    return p;
  });
  ko = nu.catch(() => {}); return nu;
}
const FELEN = {
  saknas: 'Sidan kan bara hämta uppgifter när du är inloggad på claude.ai.',
  needs_reauth: 'Inloggningen till Cloudflare har gått ut. Koppla Cloudflare igen i inställningarna på claude.ai, under Connectors.',
  server_not_connected: 'Cloudflare är inte kopplat till ditt konto på claude.ai. Koppla det i inställningarna, under Connectors.',
  selection_required: 'Du har flera Cloudflare-kopplingar. Välj en av dem när claude.ai frågar.',
  approval_required: 'Sidan behöver ditt ja för att använda Cloudflare. Tryck på knappen och välj att tillåta.',
  not_in_manifest: 'Du har sagt nej till att sidan använder Cloudflare. Ändra det i sidans behörigheter.',
  consent_required: 'Sidan behöver ditt ja för att använda Cloudflare. Tryck på knappen och välj att tillåta.',
  blocked_by_policy: 'Verktyget "execute" i Cloudflare-kopplingen är avstängt för den här sidan. Kolla det i inställningarna på claude.ai, under Connectors.',
  server_unavailable: 'Cloudflare svarar inte just nu. Försök igen om en stund.',
  tool_error: 'Cloudflare svarade med ett fel. Försök igen om en stund.',
  svar: 'Spelets server svarade med ett fel. Försök igen om en stund.',
};
const STOPP = ['saknas', 'needs_reauth', 'server_not_connected', 'selection_required', 'approval_required', 'not_in_manifest', 'consent_required', 'blocked_by_policy', 'held_export', 'not_granted', 'capability_disabled'];
function visaFel(e) {
  const k = e && e.code;
  $('felText').textContent = k === 'held_export' && e.message ? e.message : FELEN[k] || 'Det gick inte att nå servern. Försök igen om en stund.';
  $('fel').hidden = false; document.body.classList.add('utanKontakt'); if (!lage) $('vy').replaceChildren(tomt('unplug', 'Inget att visa än', 'Sidan har inte fått något svar från spelets server.'));
  console.error('dashboard', k, e && e.message);
}
// Det som sidan har hämtat: register = listan över spelare (sok = det som är sökt på), allaSpelare = den senaste listan utan sökning, detaljer = en spelare i taget.
let register = null, allaSpelare = [], statistiken = null, hamtat = {}, sok = ''; const detaljer = new Map();
const hamtaRegister = () => { hamtat.register = 0; };
// Registret, spelaren, loggen och statistiken kommer bara med när något som syns behöver dem
function behov() {
  const [typ, id] = vag(), gammal = (n, s) => Date.now() - (hamtat[n] || 0) > s * 1000, ut = {}, nr = rutan && rutan.nr || (typ === 'spelaren' ? +id : 0), vill = typ === 'spelare' ? sok : '';
  if (nr) ut.nr = nr;
  if ((['oversikt', 'spelare', 'event', 'logg'].includes(typ) || rutan && rutan.register) && (gammal('register', 60) || !register || register.sok !== vill.toLowerCase())) ut.lista = vill;
  if (aktivLogg) ut.handelser = aktivLogg.fraga();
  if (typ === 'spelaren' && lagerval && lagerval.nr === +id && !lagerval.svar) ut.lager = { nr: +id, t: lagerval.t };
  if (typ === 'konton' && gammal('konton', 15)) ut.konton = true;
  if (rutan && rutan.konto && (gammal('kopior', 30) || !kopiorna)) { ut.kopior = rutan.konto; ut.konton = true; }
  if (ut.konton && visarLosen) ut.losen = visarLosen;
  if (typ === 'statistik' && gammal('statistik', 60)) ut.statistik = true;
  return Object.keys(ut).length ? ut : undefined;
}
async function uppdatera() {
  clearTimeout(klocka); document.body.classList.add('hamtar');
  try { taEmot(await fraga({ gor: 'lage', visa: behov(), ...medVarld(valdVarld) })); }
  catch (e) { visaFel(e); angraVal(); if (STOPP.includes(e && e.code)) return; }
  finally { document.body.classList.remove('hamtar'); }
  planera();
}
function planera() {                                  // ofta när någon spelar, annars sällan så att servern får vila
  clearTimeout(klocka);
  if ($('live').checked && !document.hidden) klocka = setTimeout(uppdatera, !$('fel').hidden ? 30000 : lage && lage.spelare.length ? 5000 : 20000);
}
function taEmot(l) {
  const fragade = l.spelaren !== undefined && (l.spelaren ? l.spelaren.nr : rutan && rutan.nr || +vag()[1]);
  lage = l; if (Math.abs(l.nu - Date.now()) > 5000) DYGN.synka(l.nu); $('fel').hidden = true; document.body.classList.remove('utanKontakt'); $('tid').textContent = new Date().toLocaleTimeString('sv-SE');
  if (l.register) { register = l.register; hamtat.register = Date.now(); if (!l.register.sok) allaSpelare = l.register.rader; }
  if (l.handelser && aktivLogg) aktivLogg.taEmot(l.handelser);
  if (l.lager && lagerval && l.lager.nr === lagerval.nr && l.lager.t === lagerval.t) lagerval.svar = l.lager;
  if (l.losen && visarLosen) losenorden = new Map(l.losen);
  if (l.konton) { kontona = l.konton; hamtat.konton = Date.now(); } if (l.kopior) { kopiorna = l.kopior; hamtat.kopior = Date.now(); }
  if (l.statistik) { statistiken = l.statistik; hamtat.statistik = Date.now(); }
  if (fragade) detaljer.set(fragade, l.spelaren);      // null = servern har svarat att spelaren inte finns
  rita(); if (aktivLogg && !aktivLogg.fragad || byterVarld() || saknasNagot()) setTimeout(uppdatera);      // sidan behöver något som inte kom med: hämta det nu
}
// det som visas behöver en spelare eller lista som inte är hämtad än, till exempel när en ruta precis har öppnats
const saknasNagot = () => { const b = behov() || {}; return !!(b.nr && !detaljer.has(b.nr)) || b.lista !== undefined && !register; };
// Väljer en annan värld. Tills den är hämtad går det inte att trycka på något på sidan, så att inget hamnar i fel värld.
const byterVarld = () => !!lage && valdVarld !== nuV(), angraVal = () => { if (byterVarld() && vyNamn) { valdVarld = nuV(); $('vy').inert = false; } };
function valjVarld(v) { valtSjalv = true; if (v === valdVarld) return; valdVarld = v; $('vy').inert = true; uppdatera(); }

// Kommandon som går att ångra direkt, och hur: listan med kommandon som tar tillbaka det
const ANGRA = {
  ge: k => k.nr.flatMap(nr => (k.gavor || [k.gava]).map((g, i) => ({ gor: 'angragava', nr, id: k.id + (i ? 'x' + i : '') }))), nyttevent: k => k.event.map((e, i) => ({ gor: 'avslutaevent', id: k.id + 'x' + i })),
  tabort: k => [{ gor: 'aterstall', id: k.id }], nyplats: k => [{ gor: 'tabortplats', id: k.id }], nykust: k => [{ gor: 'tabortkust', id: k.id }], doljspelare: k => [{ ...k, pa: !k.pa }], stangspelare: k => [{ gor: 'slappspelare', nr: k.nr }], dolj: k => [{ gor: 'visa', namn: k.namn }],
};
// Gör något på servern och säger hur det gick i en liten ruta längst ner, med Ångra när det går. Ger true om det gick.
async function gor(k, klar, varld = nuV()) {
  clearTimeout(klocka); pagar++; document.body.classList.add('hamtar'); let ok = false; hamtaRegister(); hamtat.konton = 0; if (/^konto/.test(k.gor)) hamtat.kopior = 0;
  try {
    // andraevent har ett eget visa, och då får inte sidans läggas ovanpå
    const l = await fraga({ visa: behov(), ...k, ...medVarld(varld) }), bak = !l.fel && Object.hasOwn(ANGRA, k.gor) ? ANGRA[k.gor](k) : []; ok = !l.fel;
    if (l.fel || klar) status(l.fel || klar, l.fel, bak.length && bak.length < 13 ? async () => { let gick = true; for (const b of bak) gick = await gor(b, null, varld) && gick; if (gick) status('Ångrat.'); } : null); taEmot(l);
  } catch (e) { visaFel(e); angraVal(); status($('felText').textContent, true); }
  if (!--pagar) document.body.classList.remove('hamtar');
  planera(); return ok;
}
// En knapp som gör något: avstängd och med en snurra medan den väntar. k = kommandot, eller en funktion som ger det (null = gör inget). egen.fraga = fråga först
// { titel, text, knapp }, eller en funktion som ger det. Då händer inget förrän Melvin har tryckt på ja.
const gorknapp = (text, k, klar, efter, { fraga: forst, ...egen } = {}) => knapp(text, async e => {
  const b = e.currentTarget, kommando = typeof k === 'function' ? k() : k; if (!kommando) return;
  if (forst && !await saker({ farlig: /fara/.test(egen.stil || ''), ...(typeof forst === 'function' ? forst() : forst) })) return;
  b.disabled = true; b.classList.add('vantar'); const ok = await gor(kommando, typeof klar === 'function' ? klar() : klar); b.disabled = false; b.classList.remove('vantar'); if (ok && efter) efter();
}, egen);
