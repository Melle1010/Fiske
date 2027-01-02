// ---------------- liveevent ----------------
// [id, namn, förklaring, styrka från början (saknas = eventet har ingen styrka), { tid i minuter, visa, alla = tiden när man startar det för alla } från början om de inte är 60 och ja]. Samma event som i prototyp/live.js, test/live.js kollar det.
const EVENT = [
  ['Autofiske'],
  ['autofiske', 'Autofiske', 'Spelaren trycker på Kasta en gång, och sedan fiskar spelet av sig självt och lägger allt i hinken. Skärmen måste vara tänd', undefined, { alla: 5 }],
  ['Väder'],
  ['regn', 'Regn', 'Alla fiskar är värda 20 % mer medan det regnar. Regnet syns alltid, även om eventet är dolt', undefined, { tid: 6, visa: false }],
  ['Boss'],
  ['boss', 'Boss', 'En jättefisk på kartan. Nivå 1 är värd minst, nivå 3 orkar längst och är värd mest. En sagofisk har ingen nivå. Den som inte har öppnat området hittar den i Hemsjön'],
  ['Fiske'],
  ['extratur', 'Extra tur', 'Sällsynta fiskar och utseenden', 50], ['arttur', 'Ovanliga arter', 'Bara arten, inte utseendet', 100], ['nyaarter', 'Nya arter', 'Arter som spelaren inte har fångat än', 200], ['storfisk', 'Större fiskar', '', 100],
  ['varianter', 'Vackra fiskar', 'Ovanliga utseenden och ursprung', 100], ['stjarnfall', 'Nästan omöjliga', 'Galaktisk, Norrsken och Gudomlig', 1000], ['sagofiske', 'Fler sagofiskar', '400 % är fem gånger så stor chans på varje kast. Gäller inte dem på kartan', 400], ['napp', 'Snabbare napp', '', 50], ['flerfisk', 'Flera fiskar per kast', '100 % är alltid en fisk till', 100],
  ['guldrush', 'Guldrush', 'Guld- och diamantplatser längs stränderna i alla sjöar'], ['hajfri', 'Ingen haj', 'Hajen kommer inte'],
  ['Pengar och butik'],
  ['fiskpris', 'Fisken är mer värd', 'Fiskar som fångas under tiden', 50], ['lyckopris', 'Lyckopriser', 'Varje fisk får sin egen bonus: oftast liten, någon gång stor. Styrkan är hur mycket det blir i snitt', 20], ['akvarium', 'Akvariet tjänar mer', '', 100], ['batrea', 'Rabatt på båtar', '', 20], ['sporea', 'Rabatt på spön', '', 20], ['betesrea', 'Rabatt på beten', '', 20],
  ['kortrea', 'Rabatt på fiskekort', 'Nya områden', 20], ['allrea', 'Rabatt på allt', 'Båtar, spön, beten och fiskekort', 20],
  ['Annat'],
  ['medvind', 'Snabbare båt', '', 50],
  ['Negativa event: fiske'],
  ['otur', 'Otur', 'Färre sällsynta fiskar och utseenden', 50], ['vanligaarter', 'Bara vanliga arter', 'Ovanliga arter kommer mer sällan', 50], ['sammaarter', 'Samma arter igen', 'Nya arter kommer mer sällan', 50], ['smafisk', 'Mindre fiskar', '', 50],
  ['graafiskar', 'Grå fiskar', 'Ovanliga utseenden och ursprung kommer mer sällan', 50], ['trogt', 'Långsammare napp', '100 % är dubbelt så lång väntan', 50], ['snabbfisk', 'Fisken släpper fort', 'Kortare tid att trycka när det nappar', 40], ['enfisk', 'Högst en fisk per kast', ''],
  ['grumligt', 'Inga guld- och diamantplatser', 'De syns inte och går inte att använda'], ['hajvarning', 'Fler hajar', '1000 % är elva gånger så ofta. De tar det de brukar ta', 1000],
  ['Negativa event: pengar och butik'],
  ['lagtpris', 'Fisken är mindre värd', 'Fiskar som fångas under tiden', 30], ['akvarietrott', 'Akvariet tjänar mindre', '100 % är ingenting', 50], ['dyrabatar', 'Dyrare båtar', '', 20], ['dyraspon', 'Dyrare spön', '', 20], ['dyrabeten', 'Dyrare beten', '', 20],
  ['dyrakort', 'Dyrare fiskekort', 'Nya områden', 20], ['alltdyrare', 'Dyrare allt', 'Båtar, spön, beten och fiskekort', 20],
  ['Negativa event: annat'],
  ['langsamlevel', 'Mindre xp', 'Leveln går upp långsammare, men aldrig ner', 50], ['motvind', 'Långsammare båt', '', 30],
];
const eventV = e => e.boss ? W[varldFor(e.boss)].namn : e.varld ? W[e.varld].namn : 'Alla';
const SORTER = EVENT.filter(e => e.length > 1), BORTTAGNA = { guldfiske: 'Guldvatten överallt', diamantfiske: 'Diamantvatten överallt', merxp: 'Mer xp' }, eventet = id => SORTER.find(e => e[0] === id) || (BORTTAGNA[id] ? [id, BORTTAGNA[id], ''] : [id, id, '', 0]);      // de borttagna står kvar i gamla loggar
const eventtext = (id, procent, mer) => { const e = eventet(id); if (mer && mer.boss) return 'Boss: ' + bossen(mer.boss, mer.niva) + (mer.omrade ? `, ${namnet('omr', mer.omrade)}` : ''); return e[1] + (e[3] === undefined ? '' : ` ${tal(procent)} %`); };
const PAKET = Object.entries({
  Fiskefest: { extratur: 50, napp: 50, flerfisk: 50, guldrush: 100, lyckopris: 20 }, Skattjakt: { guldrush: 100, fiskpris: 50 }, Rekordjakt: { storfisk: 200, arttur: 100 }, Stjärnnatt: { stjarnfall: 1000, varianter: 200 }, Handelsdag: { allrea: 20, fiskpris: 50 }, 'Hjälp i början': { nyaarter: 200, napp: 50, kortrea: 50 },
  Otursdag: { otur: 50, trogt: 50, smafisk: 50 }, Hajattack: { hajvarning: 2000 }, Dyrtid: { alltdyrare: 50, lagtpris: 30 }, Oväder: { motvind: 40, trogt: 100, grumligt: 100 },
}).map(([namn, e]) => ({ namn, fast: true, event: Object.entries(e).map(([event, procent]) => ({ event, procent, minuter: 60, visa: true })) }));
const ENHET = [[1, 'min'], [60, 'timmar'], [1440, 'dygn']];
// bossarna i en eller flera världar. En slumpad sagofisk heter slump i Norden och slump:afrika i Afrika
const bossar = varldar => varldar.flatMap(v => { const dar = varldar.length > 1 ? iV(v) : ''; return [el('optgroup', { label: 'Bossar' + dar }, alternativ(W[v].boss)), el('optgroup', { label: 'Sagofiskar' + dar }, alternativ([['slump' + (v === 'norden' ? '' : ':' + v), 'Slumpad sagofisk'], ...W[v].saga]))]; });
const slumpad = b => b.startsWith('slump'), bossVarld = b => slumpad(b) ? b.split(':')[1] || 'norden' : varldFor(b), arSaga = b => slumpad(b) || W[bossVarld(b)].saga.some(f => f[0] === b), enSaga = b => { const l = W[bossVarld(b)].saga; return slumpad(b) ? l[Math.floor(Math.random() * l.length)][0] : b; };
// ---------------- gåvor ----------------
const HAJ = { vit: 'Vit haj', mork: 'Mörk haj', guld: 'Guldhaj' };
const sagotext = g => ({ ingen: 'Inga sagofiskar på kroken', alla: 'Alla tio sagofiskarna, en på varje kast', slump: g.antal ? `Slumpade sagofiskar på de ${g.antal} nästa kasten` : 'Slumpad sagofisk på nästa kast' })[g.saga] || namnet('saga', g.saga) + (g.antal ? ` på de ${g.antal} nästa kasten` : ' på nästa kast');
const tatext = g => ({ pengar: () => g.antal === undefined ? 'alla pengar' : kr(g.antal), sak: () => saken(g.sak), omrade: () => 'området ' + namnet('omr', g.omrade), hink: () => g.fisk ? fisknamn(g.fisk) + ' i hinken' : 'allt i hinken', akv: () => g.fisk ? fisknamn(g.fisk) + ' i akvariet' : 'allt i akvariet' })[g.vad]();
// båtens utseende (texten från kod() i prototyp/batstil.js) i ord, och namnet på en sak som går att låsa upp ('flagga-pirat')
const DELAR = { farg: 'färg', monster: 'mönster', flagga: 'flagga', trofe: 'trofé', pryl: 'pryl', flote: 'flöte' }, stilnamn = (typ, id) => (SPEL.batstil[typ].find(x => x[0] === id) || [])[1] || id;
function stiltext(kod) {
  if (!kod) return 'Som den är från början';
  const [farg, monster, flagga, t = '', p = '', art] = kod.split('/'), n = (typ, l) => l.split(',').filter(Boolean).map(x => stilnamn(typ, x) + (x === 'rekord' && art ? ` (${namnet('arter', art)})` : '')).join(', '), ut = [];
  ut.push(stilnamn('farg', farg) + (monster !== 'inget' ? ', mönster ' + stilnamn('monster', monster) : '') + (flagga !== 'ingen' ? ', flagga ' + stilnamn('flagga', flagga) : ''));
  if (n('trofe', t)) ut.push('Troféer: ' + n('trofe', t)); if (n('pryl', p)) ut.push('Prylar: ' + n('pryl', p)); return ut.join('. ');
}
const LASTA = Object.entries(SPEL.batstil).flatMap(([typ, l]) => l.filter(x => x[2]).map(x => [typ + '-' + x[0], `${x[1]} (${DELAR[typ]})`, x[3] || 'norden'])), batsaken = id => id === '*' ? 'allt' : (LASTA.find(x => x[0] === id) || [])[1] || id;
// "2 av 64 saker upplåsta". Varje ny värld har egna saker, och de räknas när spelaren har varit där, precis som i spelet (synlig() i batstil.js)
const batsakerna = d => { const har = d.batupp || [], i = varitI(d); return `${har.length} av ${LASTA.filter(x => i.includes(x[2]) || x[2] === 'norden' || har.includes(x[0])).length} saker upplåsta`; };
const handlaren = n => `nivå ${n} (${(SPEL.handlare[n] || ['?'])[0]})`;
// världen som gåvan hör till: den som är vald, annars den som saken, området, fisken eller bossen finns i. '' = var spelaren än är. Samma regler som gavansVarld i server/src/varldar.js
const gavansVarld = g => g.varld || (g.sak && g.typ !== 'batsak' ? varldFor(g.sak) : g.omrade && g.typ !== 'event' ? omrVarld(g.omrade) : g.sp || g.fisk || g.boss ? varldFor(g.sp || (g.fisk || [g.boss])[0]) : g.saga && !['slump', 'alla', 'ingen'].includes(g.saga) ? varldFor(g.saga) : '');
const gavotext = g => { const v = gavansVarld(g); return gavan(g) + (v && (v !== 'norden' || flera()) ? ',' + iV(v) : ''); };
const gavan = g => ({ batsak: () => 'Upplåst till båtens utseende: ' + batsaken(g.sak), ater: () => `${g.boss ? bossen(g.boss, g.niva) : fisknamn(g.fisk)}, ${kr(g.fisk[5])}, i ${g.till === 'akv' ? 'akvariet' : 'hinken'}`, satt: () => 'Pengarna sätts till ' + kr(g.antal), xp: () => g.level ? `Upp till level ${g.level}` : tal(g.antal) + ' xp', rensa: () => 'Inga bestämda fångster', nollstall: () => 'Börjar om från noll' + (g.namn ? '' : ', med ett nytt namn'), aterta: () => 'Det gamla spelet tillbaka', handlare: () => 'Fiskhandlaren på ' + handlaren(g.till), ta: () => 'Bort: ' + tatext(g), lamna: () => 'Tillbaka det som togs bort', haj: () => g.haj === 'ingen' ? 'Ingen haj på nästa kast' : HAJ[g.haj] + ' på nästa kast', saga: () => sagotext(g), pengar: () => kr(g.antal), sak: () => saken(g.sak), omrade: () => 'Området ' + namnet('omr', g.omrade), fisk: () => (g.antal ? g.antal + ' st ' : '') + fisknamn([g.sp, g.storlek, g.look, g.orig]), nasta: () => (g.antal ? `Nästa ${g.antal} fångster: ` : 'Nästa fångst: ') + fisknamn([g.sp, g.storlek, g.look, g.orig]) + (g.pris ? `, ${vikt(g.kg)}, ${kr(g.pris)}` : ''),
  event: () => `${eventtext(g.event, g.procent, g)}, ${g.start ? nar(g.start) + ', ' : ''}${mintext(g.minuter)}${g.visa ? '' : ', dolt'}`, biljett: () => 'Skeppsbiljett till ' + W[g.till].namn, avsluta: () => g.event === '*' ? 'Avsluta alla event' : 'Avsluta ett event',
  tur: () => `Extra tur ${g.procent} %, ${lang(g.minuter * 60)}`, rea: () => `Båtrabatt ${g.procent} %, ${lang(g.minuter * 60)}`, flytta: () => 'Båten flyttas till ' + (omrade(g.x, g.y, dV(g)) || 'kartan'), namn: () => 'Nytt namn: ' + g.namn, omladdning: () => 'Omladdning av spelet' })[g.typ]();
// en boss som är framme eller kommer: { boss, niva }
const bossnamn = b => namnet('boss', b.boss) + (b.niva ? ' nivå ' + b.niva : '');

// ---------------- loggen ----------------
// Vad som står i loggen. Spelet skriver ner det (prototyp/dagbok.js) och servern sparar det (server/src/dagbok.js).
const klocktid = t => new Date(t).toLocaleString('sv-SE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const sekunder = s => s < 60 ? Math.round(s) + ' s' : lang(s), sek = x => (+x || 0).toLocaleString('sv-SE') + ' s';
const versal = o => o[0].toUpperCase() + o.slice(1);
const saken = id => ['bat', 'spo', 'bete'].map(t => NAMN[t].get(id)).find(Boolean) || String(id);
const bossen = (id, niva) => namnet('boss', id && id.id || id) + (niva ? ' nivå ' + niva : ''), fisken = f => (f[7] ? bossen(f[7], f[8]) : fisknamn(f)), hela = f => `${fisken(f)}, ${vikt(f[4])}, ${kr(f[5])}`, botten = id => (lage.bottar.find(b => b.id === id) || {}).namn || SPEL.bottar[id] || id;
const FLIK = { bat: 'Båt', butik: 'Butik', hinken: 'Hinken', akvarium: 'Akvarium', index: 'Index' }, PLATS = { guld: ' på en guldplats', diamant: ' på en diamantplats', event: ' under ett event' }, platsen = (id, v) => PLATS[id] || (W[v].kust.some(x => x[0] === id) ? ' i kustområdet ' + namnet('kust', id, v) : '');
// servern skriver spelets egna id i det som är gjort här: byt dem mot namnen
const ORDEN = Object.fromEntries([...SORTER.map(e => [e[0], e[1]]), ...['omr', 'arter', 'bat', 'spo', 'bete'].flatMap(k => [...NAMN[k]])]), medNamn = text => String(text).replace(/(?<![\wåäö])[a-z][a-z0-9_]{2,}(?![\wåäö])/g, o => Object.hasOwn(ORDEN, o) ? ORDEN[o] : o);
// d = uppgifterna, v = världen det hände i
const HAND = {
  in: () => 'Kom in i spelet', ut: d => d[0] ? `Gick ut efter ${sekunder(d[0])}` : 'Gick ut', start: d => 'Öppnade spelet' + (d[0] ? `, version ${d[0]}` : '') + (d[1] ? `. Förra händelsen var för ${sekunder(d[1])} sedan` : ''),
  borta: () => 'Bytte app eller släckte skärmen', tillbaka: d => `Kom tillbaka efter ${sekunder(d[0])}`, laddarom: () => 'Spelet laddade om till en ny version', flik: d => 'Öppnade ' + (FLIK[d[0]] || d[0]),
  fangst: (d, v) => `Fångade ${hela(d[0])}${d[1] === 'boss' && NAMN.saga.has(d[0][0]) ? ', som var boss på kartan' : platsen(d[1], v)}.${d[4] === 'art' ? ' Ny art.' : d[4] === 'kombo' ? ' Ny kombination.' : ''}` + (d[2] ? ` Väntade ${sek(d[2])}, tryckte efter ${sek(d[3])}.` : '') + (d[5] >= 0 && d[5] !== '' ? ` ${versal(dygnet(d[5]))} i spelet, ${klockslag(d[5])}.` : '') + (d[6] ? ' Det regnade, så den är värd 20 % mer.' : '') + (d[7] ? ` Lyckopriser gav ${tal(d[7])} % mer.` : ''), fick: d => `Fick ${hela(d[0])}`,
  behall: d => `La ${fisken(d[0])} i hinken`, salj: d => `Sålde ${fisken(d[0])} för ${kr(d[0][5])}${d[1] === 'kort' ? ' direkt' : d[1] === 'byte' ? ' direkt efter bytet' : ' ur hinken'}`,
  byte: d => el('details', {}, el('summary', {}, `Bytte ${fiskar(d[1])}, värda ${kr(d[2])}, mot ${hela(d[0])}.${d[3] === 'art' ? ' Ny art.' : d[3] === 'kombo' ? ' Ny kombination.' : ''}${{ fynd: ' Ett fynd.', skatt: ' En skatt!' }[d[5]] || ''}`), 'Fiskhandlaren tog: ' + (d[4] || []).filter(Boolean).map(hela).join(' · ')),
  handlare: d => `Fiskhandlaren gick upp till ${handlaren(d[0])}`,
  saljalla: d => el('details', {}, el('summary', {}, `Sålde allt i hinken: ${fiskar(d[0])} för ${kr(d[1])}`), (d[2] || []).filter(Boolean).map(hela).join(' · ') + (d[0] > (d[2] || []).length ? ' och fler' : '')),
  angra: d => el('details', {}, el('summary', {}, `Ångrade och fick tillbaka ${fiskar(d[0])} för ${kr(d[1])}`), (d[2] || []).filter(Boolean).map(hela).join(' · ') + (d[0] > (d[2] || []).length ? ' och fler' : '')),
  auto: d => d[0] ? 'Autofisket började' : `Autofisket slutade efter ${sekunder(d[1])}, ${fiskar(d[2])}. ${{ knapp: 'Spelaren tryckte på Sluta autofiska', tid: 'Eventet var slut', full: 'Hinken var full', akte: 'Båten åkte iväg', annan: 'Spelet öppnades på en annan enhet' }[d[3]] || ''}`,
  miss: () => 'Hann inte trycka, fisken slapp', avbrot: d => d[0] === 'akte' ? 'Åkte iväg mitt i kastet' : 'Slutade fiska innan det nappade', platsslut: (d, v) => `Fiskade upp ${d[0] === 'guld' ? 'guldplatsen' : d[0] === 'diamant' ? 'diamantplatsen' : 'kustområdet ' + kusten(d[0], v)}`,
  haj: d => `${HAJ[d[0]] || 'Haj'} ${d[1] ? 'åt ' + hela(d[1]) + ', ur akvariet' : d[3] > 0 ? 'tog ' + kr(d[3]) : d[0] === 'guld' ? 'bet, men tog inga pengar' : 'bet, men tog ingen fisk'}${d[2] ? ' (utlagd härifrån)' : ''}`,
  tillakv: d => `Flyttade ${fisken(d[0])} till akvariet`, franakv: d => `Flyttade ${fisken(d[0])} från akvariet till hinken`, fullt: d => `Ville flytta ${d[0] ? fisken(d[0]) : 'en fisk'} till akvariet, men det var fullt`, hamta: d => `Hämtade ${kr(d[0])} från akvariet`, akvborta: d => `Akvariet tjänade ${kr(d[0])} medan spelet var stängt i ${sekunder(d[1])}`, akvhelt: d => `Hade akvariet i helskärm i ${sekunder(d[0])}`, mata: () => 'Matade fiskarna i akvariet',
  kop: d => `Köpte ${saken(d[0])} för ${kr(d[1])}` + (d[2] > d[1] ? ` (vanligt pris ${kr(d[2])})` : ''), kort: d => `Köpte fiskekort till ${namnet('omr', d[0])} för ${kr(d[1])}`, level: d => `Gick från level ${d[0]} till ${d[1]}`, utseende: d => 'Ändrade båtens utseende: ' + stiltext(d[0]), flote: d => 'Valde flöte: ' + stilnamn('flote', d[0]).toLowerCase(), batsak: d => d[1] ? `Köpte till båtens utseende: ${batsaken(d[0])}, för ${kr(d[1])}` : 'Låste upp till båtens utseende: ' + batsaken(d[0]), pokal: d => `Fick pokalen för alla arter i ${namnet('omr', d[0])}`, omrade: d => `Åkte in i ${namnet('omr', d[0])}`,
  varld: (d, v) => `Åkte från ${W[v].namn} till ${W[d[0]].namn}`, biljett: d => `Köpte skeppsbiljetten till ${W[d[0]].namn} för ${kr(d[1])}`, varldspokal: d => `Fick världspokalen för alla arter${iV(d[0])}`,
  grafik: d => d[1] === 'karta' ? `Kartan gick i ${d[2]} bilder i sekunden ${d[6] ? 'i appen' : 'i webbläsaren'} (en tiondel av bilderna tog ${tal(d[4])} ms eller mer)` : d[1] === 'delar' ? `Kartans delar mättes, för att se vad som laggar (hela kartan tog ${tal(d[2][9][1])} ms)` : d[1] === 'start' ? `De första ${d[2].length} sekunderna på kartan${d[5] ? ' i appen (version ' + d[5] + ')' : ''}: ${Math.round(d[2].reduce((a, b) => a + b, 0) / d[2].length)} bilder i sekunden, som lägst ${Math.min(...d[2])}, och längsta stoppet ${tal(Math.max(...d[3]))} ms (${d[6]}, ${d[7]})` : d[1] === 'klarar' ? 'Telefonen är provad för filmgrafiken: ' + (d[2] ? 'lägre skärpa (steg ' + d[2] + ' av 4)' : 'full skärpa') : d[1] === 'latt' ? 'Fick lättare bilder i filmgrafiken: ' + (d[2] === 'krasch' ? 'spelet kraschade' : 'grafiken i telefonen klarade inte de skarpa') : d[0] ? 'Valde filmgrafik' : d[1] ? 'Fick vanlig grafik: ' + ({ prov: 'telefonen var för långsam för filmgrafiken', langsam: 'telefonen blev för långsam medan man fiskade', krasch: 'spelet kraschade', grafik: 'grafiken i telefonen klarade inte filmgrafiken' }[d[1]] || d[1]) : 'Valde vanlig grafik',
  bosskamp: d => `Började kämpa mot ${bossen(d[0], d[2])}, ${tal(d[1])} drag kvar`, bossavbrot: d => `Slutade kämpa mot ${bossen(d[0], d[2])}, ${tal(d[1])} drag kvar`,
  event: d => `${d[0] ? 'Event började' : 'Event slutade'}: ${eventtext(d[1], d[2], d[4] && { boss: d[4], niva: d[5] })}${d[3] ? '' : ', dolt'}${d[6] ? ', lämnat av en boss' : ''}`, gava: d => { try { return 'Kom fram: ' + gavotext(d[0]); } catch (e) { return 'Kom fram: ' + (d[0] && d[0].typ); } },
  namn: d => `Bytte namn från ${d[0]} till ${d[1]}`, fel: d => `Fel i spelet: ${d[0]}${d[1] ? ` (${d[1]})` : ''}`, lucka: d => `${tal(d[0])} äldre händelser saknas, spelet var utan nät för länge`, lager: () => 'Skrev ner allt i hinken och akvariet', admin: d => medNamn(d[0]),
  konto: d => d[0] === 'ihop' ? 'Hade spelat på två enheter' + (d[1] ? ' (den andra: ' + d[1] + ')' : '') + ', och spelen slogs ihop' : ({ ny: 'Skapade ett konto', in: 'Loggade in', ut: 'Loggade ut', losen: 'Bytte lösenord', bort: 'Tog bort sitt konto' }[d[0]] || d[0]) + (d[1] ? ' på ' + d[1] : ''),
  bottvakna: d => `Bottarna började spela, ${tal(d[0])} inne`, bottsomna: () => 'Bottarna slutade spela, ingen riktig spelare är inne', bottin: d => `${botten(d[0])} loggade in, level ${d[1]}`, bottut: d => `${botten(d[0])} loggade ut`, bottlevel: d => `${botten(d[0])} gick upp till level ${d[1]}`, bottbat: d => `${botten(d[0])} har nu ${saken(d[1])}`,
};
const radV = r => W[r[9]] ? r[9] : 'norden', handtext = r => { try { return HAND[r[2]] ? HAND[r[2]](r[3], radV(r)) : r[2]; } catch (e) { return r[2]; } };
// [id, namn, sorterna, från början avstängd]
const GRUPPER = [['fangst', 'Fångster', ['fangst', 'behall', 'fick', 'platsslut']], ['miss', 'Missade napp', ['miss', 'avbrot']], ['haj', 'Hajar', ['haj']], ['salt', 'Sålt', ['salj', 'saljalla', 'angra']], ['byte', 'Byten', ['byte', 'handlare']], ['kop', 'Köp', ['kop', 'kort']], ['akv', 'Akvariet', ['tillakv', 'franakv', 'fullt', 'hamta', 'akvborta', 'mata']],
  ['boss', 'Bosskamper', ['bosskamp', 'bossavbrot']], ['level', 'Level', ['level']], ['pokal', 'Pokaler', ['pokal']], ['stil', 'Båtens utseende', ['utseende', 'batsak', 'flote']], ['omr', 'Områden', ['omrade']], ['varld', 'Världar', ['varld', 'biljett', 'varldspokal']], ['tid', 'Kom och gick', ['in', 'ut', 'start', 'borta', 'tillbaka', 'laddarom', 'namn', 'grafik']], ['konto', 'Inloggningar', ['konto']], ['event', 'Event', ['event', 'auto']], ['gava', 'Gåvor', ['gava']], ['fel', 'Fel', ['fel', 'lucka']], ['admin', 'Gjort här', ['admin']], ['flik', 'Flikar', ['flik', 'akvhelt', 'lager'], true], ['bott', 'Bottar', ['bottvakna', 'bottsomna', 'bottin', 'bottut', 'bottlevel', 'bottbat'], true]];
const VIKTIGT = ['haj', 'kop', 'boss', 'level', 'pokal', 'varld', 'gava', 'fel', 'admin'], loggvalen = {}, tillbakagivna = new Set();
let aktivLogg = null, lagerval = null;       // loggen på sidan som visas, och tiden som hinken och akvariet visas för: { nr, t, svar }
const aterfisk = (nr, f, till) => ({ gor: 'ge', nr: [nr], id: slumpid('g'), gava: { typ: 'ater', fisk: f.slice(0, 6), till, ...(f[7] && { boss: f[7], ...(f[8] && { niva: f[8] }) }) } });      // en fisk hör till sin egen värld, så den hamnar rätt av sig själv
const tidsfalt = (id, namn, egen = {}) => el('input', { type: 'datetime-local', id, step: 1, 'aria-label': namn, ...egen }), lokaltid = t => new Date(t - new Date(t).getTimezoneOffset() * 60e3).toISOString().slice(0, 19), lasTid = f => f.value ? new Date(f.value).getTime() : 0;
// ---------------- spelarna och bottarna ----------------
const valSpelare = Object.assign(new Set(), { andrad() {} }), valBottar = Object.assign(new Set(), { andrad() {} });
const inneNu = nr => lage.spelare.find(s => s.nr === nr);
const BATNR = VARLDSID.flatMap(v => W[v].bat.map(b => b[0]));      // båtarna i ordning, för att sortera
// leveln som spelaren har nått i en värld, räknad på samma sätt som i spelet (varldsXp i prototyp/profil.js). d = det spelaren har där. I Norden är det allt som inte kommer från de andra
const XP = { fisk: { v: 10, o: 15, s: 25, m: 50, l: 120 }, art: 40, kombo: 8, omrade: 150 }, levelVid = x => Math.floor((1 + Math.sqrt(1 + Math.max(0, x) * 4 / 25)) / 2);
const varldsXp = d => [...d.idx, ...(d.saga || [])].reduce((n, [id, antal]) => n + XP.art + antal * (XP.fisk[(ARTEN.get(id) || ' l')[1]] || XP.fisk.v), 0) + d.kombo * XP.kombo + Math.max(0, d.omr.length - 1) * XP.omrade;
const lageText = (d, s) => d.stangd > Date.now() ? 'Bortkopplad' : s ? syssla(s) : 'Utloggad';
