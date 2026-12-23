// ---------------- inloggningarna: spelarnas konton (server/src/konton.js) ----------------
// Ett konto är ett namn, ett lösenord och det sparade spelet. Lösenordet finns ingenstans, bara en kontrollsumma, så det går inte att visa. Har någon glömt sitt sätter
// Melvin ett nytt härifrån. Sidan räknar om det till en nyckel på samma sätt som spelet (prototyp/konto.js), så det nya lämnar inte heller sidan.
let kontona = null, kopiorna = null;      // kontona = { konton, historik }, kopiorna = { konto, rader } för kontot i rutan
const KONTOVARV = 600000, KONTOMINST = 4, kontot = nr => [...(kontona ? kontona.konton : []), ...[...detaljer.values()].map(d => d && d.konto)].find(k => k && k.nr === nr);
const enheten = n => n || 'okänd enhet', enhetsikon = n => /telefon|iPhone|iPad|platta/.test(n) ? 'telefon' : 'dator';
const HISTORIK = { ny: ['skapade ett konto', 'plus'], in: ['loggade in', 'in'], fel: ['skrev fel lösenord', 'varning'], ut: ['loggade ut', 'ut'], namn: ['har ett nytt namn att logga in med', 'penna'], losen: ['bytte lösenord', 'nyckel'], nytt: ['fick ett nytt lösenord härifrån', 'nyckel'], utalla: ['loggades ut överallt härifrån', 'ut'], kopia: ['fick tillbaka en äldre kopia av spelet', 'historik'] };
async function kontonyckeln(losen) {
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), enc = new TextEncoder(), salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  const k = await crypto.subtle.importKey('raw', enc.encode(losen.normalize('NFC')), 'PBKDF2', false, ['deriveBits']); return { salt, varv: KONTOVARV, nyckel: hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: KONTOVARV }, k, 256)) };
}
// ett lösenord som är lätt att läsa upp och skriva på en telefon: två fiskar och en siffra
const losenforslag = () => { const F = ['abborre', 'mört', 'lax', 'torsk', 'sik', 'lake', 'braxen', 'harr', 'makrill', 'karp', 'ruda', 'id', 'sutare', 'röding', 'öring', 'sill'], r = crypto.getRandomValues(new Uint32Array(3)); return F[r[0] % 16] + F[r[1] % 16] + (10 + r[2] % 90); };

// Sätter ett nytt lösenord. Efteråt står det kvar i rutan, så att Melvin kan skicka det till spelaren
function nyttLosenord(k) {
  oppna({ titel: 'Nytt lösenord för ' + k.namn, ikon: 'nyckel', klass: 'smalruta' }, r => {
    const f = el('input', { type: 'text', id: 'kLosen', value: losenforslag(), maxLength: 100, autocomplete: 'off', spellcheck: false, autocapitalize: 'none' }), slump = knapp('', () => { f.value = losenforslag(); }, { ikon: 'ladda', stil: 'mjuk', titel: 'Föreslå ett annat' });
    const satt = knapp('Sätt lösenordet', async () => {
      const losen = f.value; if ([...losen].length < KONTOMINST) return status(`Lösenordet måste ha minst ${KONTOMINST} tecken.`, true);
      satt.disabled = f.disabled = slump.disabled = true; satt.classList.add('vantar'); const ok = await gor({ gor: 'kontolosen', konto: k.nr, ...await kontonyckeln(losen) }, null); satt.disabled = f.disabled = slump.disabled = false; satt.classList.remove('vantar'); if (!ok) return;
      const kop = knapp('Kopiera', async () => { try { await navigator.clipboard.writeText(losen); status('Lösenordet är kopierat.'); } catch (e) { status('Markera lösenordet och kopiera det.', true); } }, { stil: 'mjuk', ikon: 'kopiera' });
      r.kropp.replaceChildren(el('p', {}, `Klart. ${k.namn} loggar in med det här lösenordet:`), el('div', { class: 'losenord' }, el('b', { id: 'kNytt' }, losen), kop), gra('Skriv upp det eller skicka det till spelaren nu. När rutan är stängd går det inte att se igen.')); r.fot.replaceChildren(knapp('Klar', () => r.stang(), { stil: 'prim' }));
    }, { stil: 'prim' });
    r.kropp.append(falt('Lösenord', 'kLosen', f, slump, { hjalp: 'Det gamla slutar gälla. Den som redan är inloggad fortsätter att vara det.' })); r.fot.hidden = false; r.fot.append(knapp('Avbryt', () => r.stang(), { stil: 'mjuk' }), satt);
  });
}
// allt om ett konto
function kontoruta(nr) {
  const k0 = kontot(nr); if (!k0) return; if (kopiorna && kopiorna.konto !== nr) kopiorna = null;
  oppna({ titel: k0.namn, ikon: 'nyckel' }, r => {
    const u = uppgifter(), K = () => kontot(nr) || k0, bort = knapp('Ta bort kontot', async () => { if (await saker({ titel: `Ta bort kontot ${K().namn}?`, text: 'Det går inte att logga in med det längre, och spelet och kopiorna på servern försvinner. Spelet på spelarens egen telefon är kvar.', knapp: 'Ta bort kontot' }) && await gor({ gor: 'kontobort', konto: nr }, 'Kontot är borttaget.')) r.stang(); }, { stil: 'fara', ikon: 'bort' });
    const enheter = lista(e => el('div', { class: 'sakrad' }, el('span', { class: 'rund' }, ik(enhetsikon(e.namn))), el('span', { class: 'vad' }, el('b', {}, enheten(e.namn)), el('small', {}, `Använd ${sedan(e.senast)}, inloggad sedan ${datum(e.skapad)}`)), e.aktiv && marke('Senast här', 'gron')), { nyckel: e => e.nr, tom: 'Ingen är inloggad på kontot just nu.' });
    const kopior = lista(c => el('div', { class: 'sakrad' }, el('span', { class: 'vad' }, el('b', {}, `Level ${c.meta.level}, ${kr(c.meta.pengar)}`), el('small', {}, `${versal(tiden(c.t))} · ${fiskar(c.meta.fiskar)} · ${c.sort === 'dag' ? 'dagens kopia' : c.varfor}`)), gorknapp('Lägg tillbaka', { gor: 'kontokopia', konto: nr, kopia: c.nr }, 'Kopian är tillbaka. Spelaren får den nästa gång spelet hämtar.', () => { hamtat.kopior = 0; uppdatera(); }, { stil: 'mjuk liten', ikon: 'tillbaka', fraga: { titel: 'Lägga tillbaka den här kopian?', text: `${K().namn} får spelet som det var ${tiden(c.t)}: level ${c.meta.level} och ${kr(c.meta.pengar)}. Det som finns nu blir en egen kopia, så att det går att ångra.`, knapp: 'Lägg tillbaka', farlig: false } })), { nyckel: c => c.nr, tom: 'Inga kopior än. Den första görs när spelaren har spelat en dag till.' });
    const utK = gorknapp('Logga ut överallt', { gor: 'kontout', konto: nr }, 'Kontot är utloggat överallt.', null, { stil: 'mjuk', ikon: 'ut', fraga: () => ({ titel: `Logga ut ${K().namn} överallt?`, text: 'Alla telefoner och datorer måste logga in igen med lösenordet. Inget i spelet försvinner.', knapp: 'Logga ut', farlig: false }) }), vantar_ = gra('Hämtar …');
    r.konto = nr; r.kropp.append(u.el, el('div', { class: 'knapprad' }, knapp('Nytt lösenord', () => nyttLosenord(K()), { stil: 'prim', ikon: 'nyckel', id: 'kNyttLosen' }), utK), el('h4', {}, 'Inloggad på'), enheter.el, el('h4', {}, 'Säkerhetskopior av spelet'), vantar_, kopior.el, el('div', { class: 'knapprad' }, bort));
    r.rita = () => {
      const k = K(), m = k.meta || {}; r.rubrik.textContent = k.namn; u.rita({ Spelare: k.spelare ? el('a', { href: '#spelare-' + k.spelare, onclick: () => stangRutor() }, `${m.namn || k.namn} (nr ${k.spelare})`) : 'Inte i registret än', Lösenord: 'Sparas så att ingen kan läsa det', Spelet: k.meta ? `Level ${m.level}, ${kr(m.pengar)}, ${fiskar(m.fiskar)}` : '', 'Sparat på servern': k.t ? versal(sedan(k.t)) : '', 'Kontot skapat': nar(k.skapad), 'Fel lösenord': k.fel ? `${k.fel} i rad${k.fel >= 10 ? '. Får vänta innan nästa försök' : ''}` : '' });
      enheter.rita(k.enheter); utK.disabled = !k.enheter.length; const c = kopiorna && kopiorna.konto === nr ? kopiorna.rader : null; vantar_.hidden = !!c; kopior.el.hidden = !c; if (c) kopior.rita(c);
    }; r.rita(); setTimeout(uppdatera);
  });
}
VYER.konton = ut => {
  const under = el('p', { class: 'under' }, 'Hämtar …'), sokf = el('input', { type: 'search', id: 'kSok', placeholder: 'Namn', 'aria-label': 'Sök konto', maxLength: 40, autocomplete: 'off', oninput: () => rita() });
  const t = tabell([['Namn', k => el('button', { type: 'button', class: 'vem', onclick: () => kontoruta(k.nr) }, el('span', { class: 'rund' }, ik('nyckel')), el('b', {}, k.namn), k.fel >= 10 && marke('Spärrat en stund', 'rod')), { sort: k => k.namn }], ['Inloggad på', k => k.enheter.map(e => enheten(e.namn).split(',')[0]).join(', ') || 'Ingen enhet', { sort: k => k.enheter.length }], ['Level', k => k.meta ? k.meta.level : '', { tal: 1, sort: k => k.meta && k.meta.level }], ['Pengar', k => k.meta ? kr(k.meta.pengar) : '', { tal: 1, sort: k => k.meta && k.meta.pengar }], ['Skapat', k => datum(k.skapad), { tal: 1, sort: k => k.skapad }], ['Senast', k => sedan(k.senast), { tal: 1, sort: k => k.senast }], ['', k => knapp('Nytt lösenord', () => nyttLosenord(k), { stil: 'mjuk liten' }), { klass: 'dragen' }]], { nyckel: k => k.nr, tom: tomt('nyckel', 'Inga konton än', 'När en spelare väljer namn och lösenord i spelet syns kontot här.'), sort: [5, -1] });
  const hist = lista(h => { const [text, ikon] = HISTORIK[h.sort] || [h.sort, 'info'], finns = kontot(h.konto); return el('div', { class: 'loggrad' + (h.sort === 'fel' ? ' rod' : '') }, el('span', { class: 'loggik' }, ik(ikon)), el('div', { class: 'vad' }, el('div', { class: 'text' }, finns ? el('button', { type: 'button', class: 'vem', onclick: () => kontoruta(h.konto) }, h.namn) : h.namn, ' ' + text), el('small', {}, [new Date(h.t).toLocaleTimeString('sv-SE'), h.enhet].filter(Boolean).join(' · ')))); }, { nyckel: h => h.t + '|' + h.konto + h.sort, grupp: h => dagen(h.t), klass: 'logg', tom: 'Ingen har loggat in än.' });
  ut.append(sidhuvud('Inloggningar', { under }), el('div', { class: 'sokrad' }, el('span', { class: 'sokfalt' }, ik('sok'), sokf)), panel('Konton', { ikon: 'nyckel', klass: 'tata kontolista' }, t.el), panel('Senaste inloggningarna', { ikon: 'historik' }, hist.el));
  function rita() {
    if (!kontona) return; const s = sokf.value.trim().toLowerCase(), da = Date.now(), L = kontona.konton; t.rita(L.filter(k => !s || k.namn.toLowerCase().includes(s))); hist.rita(kontona.historik.filter(h => !s || h.namn.toLowerCase().includes(s)));
    under.textContent = L.length ? `${tal(L.length)} ${L.length === 1 ? 'konto' : 'konton'} · ${L.filter(k => da - k.senast < 864e5).length} använda det senaste dygnet · ${L.filter(k => k.enheter.length > 1).length} på flera enheter. Lösenorden sparas så att ingen kan läsa dem, men du kan sätta ett nytt.` : 'Spelarnas namn och lösenord, som de loggar in med på telefonen och datorn.';
  }
  return { rita };
};
