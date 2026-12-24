// ================= SKÖTSEL: Melvins dashboard =================
// Dashboarden är en privat sida på claude.ai. Den når bara servern genom Melvins Cloudflare-konto: den startar Workflowet
// "fiske-skotsel" (klassen Skotsel i index.js) med ett kommando och får tillbaka läget. Det finns ingen adress på nätet och inget lösenord,
// så den som inte är inloggad på kontot kan inte göra något. Spelarnas sparade spel ligger i deras egna telefoner. Härifrån går det att
// ge dem saker, ta bort saker och låta dem börja om från noll (gåvor, se register.js). Spelet gör det själv när det tar emot gåvan.
//
// Kommandon: { gor: 'lage' }                                         bara titta
//            { gor: 'bott', id, namn?, level?, bat?, gillar?, av?, hogst?, takt?, kast?, lugn?, paus?, langt? }
//                                                                    ändra en bott (bat: null = båten följer leveln, hogst = leveln där den
//                                                                    slutar utvecklas, null = aldrig)
//            { gor: 'nybott', id, namn, level, bat?, gillar? }       id väljs av sidan, så att samma kommando två gånger ger en bott
//            { gor: 'tabort' | 'aterstall', id }                     en bott
//            { gor: 'bottgrupp', ids, vad: 'pa' | 'av' | 'tabort' }  flera bottar
//            { gor: 'bottoriginal', id }                             tar bort alla ändringar, så att den blir som i koden
//            { gor: 'bottin' | 'bottut', id }                        loggar in eller ut en bott nu, någon annan byter plats med den
//            { gor: 'bottflytta', id, x, y }                         till närmaste fiskeställe
//            { gor: 'inne', antal } | { gor: 'pass', min, max } | { gor: 'dygn', timmar }
//                                                                    hur många bottar som är inne samtidigt, hur många minuter de är inne,
//                                                                    och hur mycket de spelar när ingen riktig spelare är inne
//            { gor: 'nyplats', id, typ, x, y, antal, minuter }       lägger ut en egen guld- eller diamantplats (typ: 'guld' | 'diamant') på
//                                                                    närmaste lediga strand. antal = fångster för varje spelare
//            { gor: 'tabortplats', id }                              tar bort en egen plats
//            { gor: 'nykust', id, sort, x, y, antal, minuter }       lägger ut ett eget kustområde (kuster.js) på den närmaste stranden
//            { gor: 'tabortkust', id }                               tar bort det
//            { gor: 'nyttevent', id, event: [{ event, procent, minuter, visa, start? }] }
//                                                                    startar liveevent för alla spelare (event() i register.js).
//                                                                    minuter: null = tills vidare, visa: false = märks inte i spelet.
//                                                                    En boss har också boss (vilken), niva (1–3) och ibland omrade (var)
//            { gor: 'andraevent', id, procent?, visa?, forlang? }    ett pågående eller planerat event (forlang = minuter till)
//            { gor: 'avslutaevent', id }                             id: '*' = alla
//            { gor: 'sparapaket', namn, event: [{ event, procent, minuter, visa }] } | { gor: 'tabortpaket', namn }
//                                                                    färdiga paket med event att välja bland på sidan
//            { gor: 'ge', nr: [nr], id, gava }                       ger spelare något (gava() i register.js). id väljs av sidan.
//                                                                    gavor: [gava] i stället för gava = flera på en gång
//                                                                    gava { typ: 'omladdning' } laddar om spelet vid nästa lugna läge
//            { gor: 'angragava', nr, id }                            tar tillbaka en gåva som inte har kommit fram
//            { gor: 'anteckna', nr, text }                           Melvins egen anteckning om en spelare
//            { gor: 'doljspelare', nr, pa }                          spelaren syns alltid som "Fiskare", vad hen än heter
//            { gor: 'stangspelare', nr, minuter } | { gor: 'slappspelare', nr }     koppla bort (minuter: null = tills vidare)
//            { gor: 'glom', nr }                                     tar bort det som är sparat om spelaren på servern
//            { gor: 'dolj' | 'visa', namn }                          alla som heter så syns som "Fiskare" för andra
//            { gor: 'stang', id, minuter } | { gor: 'slapp', id }    samma sak för den som har en äldre version av spelet (utan nr)
// Världarna (varldar.js): varje värld är ett eget objekt, men Workflowet frågar alltid Nordens, som skickar vidare. varld: 'afrika' i kommandot = den världen.
// Det gäller bottarna, guld- och diamantplatserna och kustområdena, och läget som kommer tillbaka visar dem därifrån. Utan varld är det Norden.
// inne, pass och dygn är samma för alla världar. event, nyttevent, ge: varld i eventet eller gåvan = bara där (se event() och gava() i register.js).
// Varje kommando kan ha visa: { lista: sökord } | { nr } | { logg: true } | { statistik: true }, och då följer det med i svaret.
// Svaret är alltid läget (se lage() längst ner), med { fel: text } om det inte gick.
import { rentNamn, RESERV } from './namn.js';
import { bottstil } from './bottstil.js';
import { NORDEN, VARLDAR, ALLA, finns, gavansVarld } from './varldar.js';
import { bottlista, levelVid, timVid, xpFor, xpVid, oppnaVid, Bottar, INNE, PASSTID, DYGN, LEVEL_MAX } from './bottar.js';
import { gava, event, bossdel, EVENT, ENSKILDA, MAX_GAVOR } from './register.js';
import { framme, kommande } from './bossar.js';
import { platserNu, narmasteStrand, tackta } from './platser.js';
import { kusterNu, kustmitt, narmasteKust, kustnamn } from './kuster.js';

const MAX_BOTTAR = 40, MAX_INNE = 20, MAX_DOLDA = 500, MAX_STANGDA = 200, MAX_MINUTER = 24 * 60, MAX_PLATSER = 30, MAX_KUSTER = 20, MAX_EVENT = 40, MAX_PAKET = 20, TILLS_VIDARE = 9e15;

// Det som är ändrat från dashboarden. Sparas i objektets lagring (nyckeln "skotsel").
// bottar = ändringar per bott, egna = nya bottar, dolda = namn som inte visas,
// egnaPlatser = guld- och diamantplatser som Melvin har lagt ut, som i platser.js. Deras id börjar på m, det känner spelet igen dem på.
// egnaKuster = kustområden som Melvin har lagt ut, som i kuster.js. Deras id börjar också på m.
// event = liveevent för alla: { id, typ, procent, visa, start, slut, boss?, niva?, omrade? } (slut: null = tills vidare), paket = { namn, event: [{ event, procent, minuter, visa }] }
// stangda = [{ id, nat, namn, till }], nat = spelarens nätadress. Den tas bort när tiden är slut (alarm i index.js) och visas aldrig.
// Det här är valt för varje värld för sig, och sparas i världens eget objekt. Resten är gemensamt, sparas i Nordens och skickas ut till de andra (gemensamt).
export const EGET = ['bottar', 'egna', 'egnaPlatser', 'egnaKuster'];
export const gemensamt = ({ inne, pass, dygn, dolda, stangda, event }) => ({ inne, pass, dygn, dolda, stangda, event });
// eventen som gäller i världen V
export const eventI = (val, V) => val.event.filter(e => !e.varld || e.varld === V.id);
// sorter som har tagits bort ur spelet (guldfiske och diamantfiske 2026-12-23) försvinner ur det som redan är sparat, annars går ett gammalt paket inte att starta
export function utanBorttagna(val) {
  const finns = typ => Object.hasOwn(EVENT, typ);
  return { ...val, event: val.event.filter(e => finns(e.typ)), paket: val.paket.map(p => ({ ...p, event: p.event.filter(e => finns(e.event)) })).filter(p => p.event.length) };
}
// eventen som kommer av sig själva: det som är framme nu och de närmaste (schema.js). Tomma halvtimmar står inte med
function automatiska(nu, antal) {
  const { event, EVENT: { pass } } = globalThis.SCHEMA, L = [];
  for (let t = nu; L.length < antal; t += pass * 6e4) { const p = event(t); if (p.event.length && p.slut > nu) L.push({ start: p.start, slut: p.slut, paket: p.paket, event: p.event.map(e => [e.typ, e.procent]) }); }
  return L;
}
export const tomt = () => ({ bottar: {}, egna: [], inne: INNE, dolda: [], stangda: [], pass: PASSTID, dygn: DYGN, egnaPlatser: [], egnaKuster: [], event: [], paket: [] });

const nyckel = namn => namn.toLowerCase();
export const visatNamn = (val, namn, dold = false) => namn && (dold || val.dolda.some(d => nyckel(d) === nyckel(namn))) ? RESERV : namn;

// samma hem har samma IPv4-adress, eller samma första hälft av IPv6-adressen
export function natet(ip) {
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.toLowerCase().split('::'), fore = a ? a.split(':') : [], efter = b ? b.split(':') : [];
  const alla = b === undefined ? fore : [...fore, ...new Array(Math.max(0, 8 - fore.length - efter.length)).fill('0'), ...efter];
  return alla.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':');
}
export const arStangd = (val, ip, nu) => val.stangda.some(s => s.till > nu && s.nat === natet(ip));
export const stada = (val, nu) => { const fore = val.stangda.length; val.stangda = val.stangda.filter(s => s.till > nu); return val.stangda.length !== fore; };

class Fel extends Error {}
const krav = (ok, text) => { if (!ok) throw new Fel(text); };

function bottensNamn(val, namn, id, V) {
  krav(typeof namn === 'string' && namn.trim().length > 1, 'Skriv ett namn med minst två tecken.');
  const rent = rentNamn(namn);
  krav(rent !== RESERV, 'Det namnet går inte att använda.');
  krav(!bottlista(val, V).some(B => B.id !== id && nyckel(B.namn) === nyckel(rent)), 'Det finns redan en bott som heter så.');
  return rent;
}
function egenskaper(val, k, id, V) {
  const ut = {}, B = bottlista(val, V).find(b => b.id === id), OMRADEN = V.OMR.length; let fore = B ? B.fore : V.FORE[0];
  if (k.namn !== undefined) ut.namn = bottensNamn(val, k.namn, id, V);
  if (k.level !== undefined) {
    krav(Number.isInteger(k.level) && k.level >= 1 && k.level <= LEVEL_MAX, `Välj en level mellan 1 och ${LEVEL_MAX}.`);
    if (k.level < levelVid(0, V, fore)) ut.fore = fore = xpFor(k.level);      // lägre än den kom till världen med
    ut.start = timVid(k.level, V, fore);
  }
  if (k.bat !== undefined) { krav(k.bat === null || V.BATAR.some(b => b[0] === k.bat), 'Den båten finns inte.'); ut.bat = k.bat; }
  if (k.gillar !== undefined) {
    krav(Array.isArray(k.gillar) && k.gillar.length && k.gillar.every(o => Number.isInteger(o) && o >= 0 && o < OMRADEN), 'Välj minst ett område.');
    ut.gillar = [...new Set(k.gillar)];
  }
  if (k.av !== undefined) ut.av = !!k.av;
  // vanorna, se BOTTAR i bottar.js
  const mellan = (x, a, b, text) => { krav(Number.isFinite(x) && x >= a && x <= b, text); return Math.round(x * 1000) / 1000; };
  if (k.hogst !== undefined) { krav(k.hogst === null || (Number.isInteger(k.hogst) && k.hogst >= 1 && k.hogst <= LEVEL_MAX), `Lämna tomt eller välj en level mellan 1 och ${LEVEL_MAX}.`); ut.hogst = k.hogst; }
  if (k.takt !== undefined) ut.takt = mellan(k.takt, 0, 5, 'Utvecklingen ska vara mellan 0 och 500 %.');
  if (k.kast !== undefined) { krav(Array.isArray(k.kast) && k.kast.length === 2 && k.kast.every(Number.isInteger) && k.kast[0] >= 1 && k.kast[0] <= k.kast[1] && k.kast[1] <= 50, 'Skriv antal kast från 1 till 50, det minsta först.'); ut.kast = k.kast; }
  if (k.lugn !== undefined) ut.lugn = mellan(k.lugn, .2, 5, 'Pauserna ska vara mellan 20 och 500 %.');
  if (k.paus !== undefined) ut.paus = mellan(k.paus, 0, 1, 'Chansen till en lång paus ska vara mellan 0 och 100 %.');
  if (k.langt !== undefined) ut.langt = mellan(k.langt, 0, 1, 'Chansen att åka långt ska vara mellan 0 och 100 %.');
  return ut;
}

// Gör ett kommando. v = världens objekt (index.js), v.V = världen. Ger { val, sparade, forst, sist, logg } när något ska sparas, annars null.
function gor(v, k, nu) {
  const V = v.V || NORDEN, val = structuredClone(v.val), sparade = v.bottar ? structuredClone(v.bottar.spara()) : structuredClone(v.bottarSparade);
  const B = bottlista(val, V).find(b => b.id === k.id), nuTim = B && (sparade && sparade.b[B.id] ? sparade.b[B.id].tim : B.start);
  let forst = null, sist = null, logg = null;      // en bott som ska synas direkt i stället för att vänta på sin tur, och en som inte ska det
  const pagar = () => val.event.filter(e => e.slut === null || e.slut > nu);
  const vaken = () => { krav(B, 'Den botten finns inte längre.'); krav(v.bottar, 'Ingen riktig spelare är inne, så bottarna vilar. Det här går bara när någon spelar.'); };
  switch (k.gor) {
    case 'lage': return null;
    case 'bott': {
      krav(B, 'Den botten finns inte längre.');
      const e = egenskaper(val, k, B.id, V);
      if (e.start !== undefined && levelVid(nuTim, V, B.fore) === k.level) { delete e.start; delete e.fore; }       // samma level: den behåller det den har spelat
      if (e.start !== undefined && sparade && sparade.b[B.id]) sparade.b[B.id].tim = e.start;
      val.bottar[B.id] = { ...val.bottar[B.id], ...e };
      if (e.av === false && B.av) forst = B.id;
      logg = `Ändrade botten ${e.namn && e.namn !== B.namn ? B.namn + ' till ' + e.namn : B.namn}` + (k.av === undefined ? '' : e.av ? ': avstängd' : ': på');
      break;
    }
    case 'nybott': {
      krav(typeof k.id === 'string' && /^bottx[a-z0-9]{6,12}$/.test(k.id), 'Fel id.');
      if (val.egna.some(b => b.id === k.id)) return null;
      krav(bottlista(val, V).length < MAX_BOTTAR, `Det går att ha högst ${MAX_BOTTAR} bottar.`);
      const e = egenskaper(val, { level: Math.max(1, levelVid(0, V, V.FORE[0])), gillar: [0], ...k }, k.id, V), r = (a, b) => Math.round((a + Math.random() * (b - a)) * 100) / 100, lugn = r(.7, 1.5);
      krav(e.namn, 'Skriv ett namn.');
      // vanorna slumpas, så att den inte spelar likadant som någon annan
      val.egna.push({ id: k.id, takt: r(.5, 1), kast: lugn > 1.1 ? [3, 6] : [1, 4], lugn, paus: r(.02, .08), langt: r(.25, .7), ...e }); forst = k.id; logg = 'Ny bott: ' + e.namn;
      break;
    }
    case 'tabort':
      krav(B, 'Den botten är redan borttagen.'); logg = 'Tog bort botten ' + B.namn;
      val.bottar[B.id] = { ...val.bottar[B.id], start: nuTim, borta: true };           // går att ångra, och då är den lika långt kommen
      for (const { id } of val.egna.filter(b => val.bottar[b.id]?.borta).slice(0, -10)) { delete val.bottar[id]; val.egna = val.egna.filter(b => b.id !== id); }      // de tio senaste egna går att ta tillbaka
      break;
    case 'aterstall': {
      const e = val.bottar[k.id]; krav(e && e.borta, 'Den botten finns redan.');
      krav(bottlista(val, V).length < MAX_BOTTAR, `Det går att ha högst ${MAX_BOTTAR} bottar.`);
      delete e.borta; forst = k.id;
      const namn = bottlista(val, V).find(b => b.id === k.id)?.namn; krav(namn, 'Den botten finns inte.');
      krav(bottlista(val, V).filter(b => nyckel(b.namn) === nyckel(namn)).length < 2, 'En annan bott heter så nu. Byt namn på den först.');
      logg = 'Tog tillbaka botten ' + namn;
      break;
    }
    case 'inne':
      krav(Number.isInteger(k.antal) && k.antal >= 0 && k.antal <= MAX_INNE, `Välj ett antal mellan 0 och ${MAX_INNE}.`);
      val.inne = k.antal; logg = `${k.antal} bottar inne samtidigt`; break;
    case 'pass':
      krav(Number.isInteger(k.min) && Number.isInteger(k.max) && k.min >= 1 && k.min <= k.max && k.max <= 600, 'Skriv minuter från 1 till 600, det minsta först.');
      val.pass = [k.min, k.max]; logg = `Bottarna är inne ${k.min} till ${k.max} minuter`; break;
    case 'dygn':
      krav(Number.isFinite(k.timmar) && k.timmar >= 0 && k.timmar <= 24, 'Skriv ett antal timmar mellan 0 och 24.');
      val.dygn = k.timmar; logg = `Bottarna spelar ${String(k.timmar).replace('.', ',')} timmar per dygn när ingen är inne`; break;
    case 'bottgrupp': {
      const ids = Array.isArray(k.ids) ? bottlista(val, V).filter(b => k.ids.includes(b.id)) : [];
      krav(ids.length, 'Markera minst en bott.'); krav(['pa', 'av', 'tabort'].includes(k.vad), 'Välj vad som ska göras.');
      if (k.vad === 'tabort') { let r; const spar = v.val; try { for (const { id } of ids) { r = gor(v, { gor: 'tabort', id }, nu); v.val = r.val; } } finally { v.val = spar; } return { ...r, logg: 'Tog bort ' + ids.map(b => b.namn).join(', ') }; }
      for (const { id } of ids) val.bottar[id] = { ...val.bottar[id], av: k.vad === 'av' };
      logg = (k.vad === 'av' ? 'Stängde av ' : 'Slog på ') + ids.map(b => b.namn).join(', '); break;
    }
    case 'bottoriginal':
      krav(B && !val.egna.some(b => b.id === B.id), 'Den botten har inget original.'); delete val.bottar[B.id];
      krav(bottlista(val, V).filter(b => nyckel(b.namn) === nyckel(bottlista(val, V).find(x => x.id === B.id).namn)).length < 2, 'En annan bott heter så nu. Byt namn på den först.');
      if (sparade && sparade.b[B.id]) sparade.b[B.id].tim = bottlista(val, V).find(b => b.id === B.id).start;
      logg = 'Återställde botten ' + B.namn; break;
    case 'bottin': vaken(); krav(!B.av, 'Den botten är avstängd. Slå på den först.'); krav(val.inne > 0, 'Inga bottar får vara inne just nu.'); forst = B.id; logg = 'Loggade in botten ' + B.namn; break;
    case 'bottut': vaken(); sparade.b[B.id].inne = false; sparade.b[B.id].ut = nu; sist = B.id; logg = 'Loggade ut botten ' + B.namn; break;
    case 'bottflytta': {
      vaken(); krav(Number.isFinite(k.x) && Number.isFinite(k.y), 'Välj en plats på kartan.');
      const w = new Bottar(sparade, nu, val, null, null, V); w.flytta(B.id, k.x, k.y);
      return { val, sparade: structuredClone(w.spara()), forst: null, sist: null, logg: 'Flyttade botten ' + B.namn };
    }
    case 'nyplats': {
      krav(typeof k.id === 'string' && /^m[a-z0-9]{6,14}$/.test(k.id), 'Fel id.');
      if (val.egnaPlatser.some(p => p.id === k.id)) return null;
      krav(['guld', 'diamant'].includes(k.typ), 'Välj guld eller diamant.'); krav(Number.isFinite(k.x) && Number.isFinite(k.y), 'Välj en plats på kartan.');
      krav(Number.isInteger(k.antal) && k.antal >= 1 && k.antal <= 50, 'Skriv ett antal fångster mellan 1 och 50.');
      krav(Number.isInteger(k.minuter) && k.minuter >= 1 && k.minuter <= 10080, 'Skriv en tid mellan 1 minut och 7 dygn.');
      val.egnaPlatser = val.egnaPlatser.filter(p => p.till > nu); krav(val.egnaPlatser.length < MAX_PLATSER, `Det går att ha högst ${MAX_PLATSER} egna platser samtidigt.`);
      const strand = narmasteStrand(k.x, k.y, platserNu(nu, val.egnaPlatser, val.egnaKuster, V).finns, val.egnaKuster.filter(p => p.till > nu), V); krav(strand, 'Den världen har inga stränder för det än.');
      val.egnaPlatser.push({ id: k.id, typ: k.typ, ...strand, antal: k.antal, fran: nu, till: nu + k.minuter * 60e3 });
      logg = `La ut en ${k.typ}plats: ${k.antal} fångster, ${k.minuter} minuter`; break;
    }
    case 'tabortplats': {
      const p = val.egnaPlatser.find(p => p.id === k.id && p.till > nu); krav(p, 'Den platsen har redan försvunnit.');
      val.egnaPlatser = val.egnaPlatser.filter(q => q !== p); logg = `Tog bort en ${p.typ}plats`; break;
    }
    case 'nykust': {
      krav(typeof k.id === 'string' && /^m[a-z0-9]{6,14}$/.test(k.id), 'Fel id.');
      if (val.egnaKuster.some(p => p.id === k.id)) return null;
      krav(kustnamn(k.sort, V), 'Välj vilken sorts kustområde det ska vara.'); krav(Number.isFinite(k.x) && Number.isFinite(k.y), 'Välj en plats på kartan.');
      krav(Number.isInteger(k.antal) && k.antal >= 1 && k.antal <= 50, 'Skriv ett antal fångster mellan 1 och 50.');
      krav(Number.isInteger(k.minuter) && k.minuter >= 1 && k.minuter <= 10080, 'Skriv en tid mellan 1 minut och 7 dygn.');
      val.egnaKuster = val.egnaKuster.filter(p => p.till > nu); krav(val.egnaKuster.length < MAX_KUSTER, `Det går att ha högst ${MAX_KUSTER} egna kustområden samtidigt.`);
      const dar = narmasteKust(k.x, k.y, V); krav(dar, 'Den världen har inga stränder för det än.'); krav(!val.egnaKuster.some(p => p.o === dar.o && p.str === dar.str), 'Det ligger redan ett eget område vid den stranden. Välj en annan eller ta bort det först.');
      krav(!tackta(platserNu(nu, val.egnaPlatser, [], V).finns.filter(p => p.id[0] === 'm'), V).has(dar.o + '.' + dar.str), 'Det ligger redan en egen guld- eller diamantplats vid den stranden. Välj en annan eller ta bort den först.');
      val.egnaKuster.push({ id: k.id, sort: k.sort, ...dar, antal: k.antal, fran: nu, till: nu + k.minuter * 60e3 });
      logg = `La ut kustområdet ${kustnamn(k.sort, V)}: ${k.antal} fångster, ${k.minuter} minuter`; break;
    }
    case 'tabortkust': {
      const p = val.egnaKuster.find(p => p.id === k.id && p.till > nu); krav(p, 'Det området har redan försvunnit.');
      val.egnaKuster = val.egnaKuster.filter(q => q !== p); logg = `Tog bort kustområdet ${kustnamn(p.sort, V)}`; break;
    }
    case 'nyttevent': {
      krav(typeof k.id === 'string' && /^e[a-z0-9]{6,14}$/.test(k.id), 'Fel id.'); krav(Array.isArray(k.event) && k.event.length && k.event.length <= 30, 'Kryssa i minst ett event.');
      krav(!k.event.some(x => x && ENSKILDA.includes(x.event)), 'Autofiske går bara att ge till valda spelare. Öppna spelaren och tryck på Ge.');
      if (val.event.some(e => e.id.startsWith(k.id))) return null;
      const nya = k.event.map((x, i) => { const vidare = x && x.minuter === null, e = event(vidare ? { ...x, minuter: 1 } : x, krav), start = Math.max(e.start || 0, nu); krav(!e.start || e.start + e.minuter * 60e3 > nu, 'Den tiden har redan varit.'); return { id: k.id + 'x' + i, typ: e.typ, procent: e.procent, visa: e.visa, ...bossdel(e), ...(e.varld && { varld: e.varld }), start: e.start || start, slut: vidare ? null : (e.start || start) + e.minuter * 60e3, vidare }; });
      val.event = [...pagar(), ...nya.map(({ vidare, ...e }) => e)]; krav(val.event.length <= MAX_EVENT, `Det går att ha högst ${MAX_EVENT} event samtidigt.`);
      logg = 'Startade för alla: ' + nya.map(e => eventtext(e, e.vidare ? null : Math.round((e.slut - e.start) / 60e3))).join(', '); break;
    }
    case 'andraevent': {
      val.event = pagar(); const e = val.event.find(e => e.id === k.id); krav(e, 'Det eventet är redan slut.');
      if (k.procent !== undefined) e.procent = event({ ...e, event: e.typ, procent: k.procent, minuter: 1 }, krav).procent;
      if (k.visa !== undefined) e.visa = !!k.visa;
      if (k.forlang !== undefined) { krav(e.slut !== null, 'Det eventet gäller redan tills vidare.'); krav(Number.isInteger(k.forlang) && k.forlang >= 1 && k.forlang <= 43200, 'Skriv en tid mellan 1 minut och 30 dygn.'); e.slut += k.forlang * 60e3; }
      logg = 'Ändrade för alla: ' + eventtext(e) + (k.forlang ? `, ${k.forlang} min längre` : '') + (k.visa === undefined ? '' : e.visa ? ', syns' : ', dolt'); break;
    }
    case 'avslutaevent': {
      val.event = pagar(); const bort = val.event.filter(e => k.id === '*' || e.id === k.id); krav(bort.length, 'Det eventet är redan slut.');
      val.event = val.event.filter(e => !bort.includes(e)); logg = 'Avslutade för alla: ' + bort.map(e => eventtext(e)).join(', '); break;
    }
    case 'sparapaket': {
      const namn = String(k.namn ?? '').replace(/\s+/g, ' ').trim().slice(0, 30); krav(namn, 'Skriv ett namn på paketet.'); krav(Array.isArray(k.event) && k.event.length && k.event.length <= 30, 'Kryssa i minst ett event.');
      const rader = k.event.map(x => { const vidare = x && x.minuter === null, e = event(vidare ? { ...x, minuter: 1, start: undefined } : { ...x, start: undefined }, krav); return { event: e.typ, procent: e.procent, minuter: vidare ? null : e.minuter, visa: e.visa, ...bossdel(e), ...(e.varld && { varld: e.varld }) }; });
      val.paket = [...val.paket.filter(p => nyckel(p.namn) !== nyckel(namn)), { namn, event: rader }]; krav(val.paket.length <= MAX_PAKET, `Det går att ha högst ${MAX_PAKET} paket.`); break;
    }
    case 'tabortpaket': val.paket = val.paket.filter(p => p.namn !== k.namn); break;
    case 'dolj': {
      const namn = rentNamn(k.namn); krav(namn !== RESERV, 'Det namnet visas redan som Fiskare.');
      if (visatNamn(val, namn) !== namn) return null;
      val.dolda.push(namn); if (val.dolda.length > MAX_DOLDA) val.dolda.shift();
      break;
    }
    case 'visa': val.dolda = val.dolda.filter(d => nyckel(d) !== nyckel(String(k.namn))); break;
    case 'stang': {
      const b = [...v.batar.values()].find(b => b.id === k.id); krav(b, 'Den spelaren är inte inne längre.');
      krav(Number.isInteger(k.minuter) && k.minuter >= 1 && k.minuter <= MAX_MINUTER, 'Välj en tid på högst ett dygn.');
      const nat = natet(b.ip); krav(nat, 'Det går inte att koppla bort den spelaren.');
      val.stangda = val.stangda.filter(s => s.nat !== nat);
      val.stangda.push({ id: b.id, nat, namn: b.eget || '', till: nu + k.minuter * 60e3 }); if (val.stangda.length > MAX_STANGDA) val.stangda.shift();
      break;
    }
    case 'slapp': val.stangda = val.stangda.filter(s => s.id !== k.id); break;
    default: krav(false, 'Okänt kommando.');
  }
  return { val, sparade, forst, sist, logg };
}

const eventtext = (e, minuter) => (e.boss ? 'bossen ' + (ALLA.flatMap(V => [...V.BOSSAR, ...V.SAGOR]).find(b => b.id === e.boss) || { namn: e.boss }).namn + (e.niva ? ` nivå ${e.niva}` : '') + (e.omrade ? ` (${e.omrade})` : '') : `${e.typ} ${e.procent} %`) + (e.varld ? ' i ' + VARLDAR[e.varld].namn : '') + (minuter === undefined ? '' : minuter === null ? ' tills vidare' : ` i ${minuter} min`);
const gavotext = g => ({ ater: () => `${g.fisk[0]} (${g.fisk[5]} kr) i ${g.till === 'akv' ? 'akvariet' : 'hinken'}`, satt: () => 'exakt ' + g.antal.toLocaleString('sv-SE') + ' kr', xp: () => g.level ? 'level ' + g.level : g.antal + ' xp', rensa: () => 'inga bestämda fångster', nollstall: () => 'allt från noll' + (g.namn ? '' : ', med ett nytt namn'), aterta: () => 'spelet som var före återställningen', handlare: () => 'fiskhandlaren på nivå ' + g.till, event: () => 'liveevent: ' + eventtext({ ...g, typ: g.event }, g.minuter) + (g.visa ? '' : ', dolt'), avsluta: () => 'slut på liveevent', nasta: () => 'nästa fångst: ' + g.sp + (g.pris ? ` (${g.pris} kr)` : ''), haj: () => ({ vit: 'vit haj på nästa kast', mork: 'mörk haj på nästa kast', guld: 'guldhaj på nästa kast', ingen: 'ingen haj på nästa kast' })[g.haj], saga: () => ({ ingen: 'inga sagofiskar på kroken', alla: 'alla sagofiskar på kroken', slump: 'slumpad sagofisk på kroken' }[g.saga] || 'sagofisk på kroken: ' + g.saga) + (g.antal ? ` (${g.antal} st)` : ''), lamna: () => 'tillbaka det som togs',
  ta: () => ({ pengar: () => g.antal === undefined ? 'alla pengar' : g.antal.toLocaleString('sv-SE') + ' kr', sak: () => 'utrustning: ' + g.sak, omrade: () => 'område: ' + g.omrade, hink: () => g.fisk ? 'en fisk i hinken: ' + g.fisk[0] : 'allt i hinken', akv: () => g.fisk ? 'en fisk i akvariet: ' + g.fisk[0] : 'allt i akvariet' })[g.vad](), pengar: () => g.antal.toLocaleString('sv-SE') + ' kr', sak: () => 'utrustning: ' + g.sak, omrade: () => 'område: ' + g.omrade, batsak: () => g.sak === '*' ? 'alla saker till båtens utseende' : 'till båtens utseende: ' + g.sak, fisk: () => 'en fisk: ' + g.sp, tur: () => `${g.procent} % extra tur i ${g.minuter} min`,
  rea: () => `${g.procent} % rabatt på båtar i ${g.minuter} min`, flytta: () => 'flyttad båt', namn: () => 'nytt namn', biljett: () => 'biljett till ' + VARLDAR[g.till].namn, omladdning: () => 'en omladdning av spelet' })[g.typ]();
// Det som bara är rätt i den världen spelaren är i just nu: exakt så mycket pengar, det som ska tas bort, en viss fisk och en plats på kartan. Åker hen
// till en annan värld innan det har kommit fram väntar det tills hen är tillbaka. Spel från före KAN 13 har bara Norden.
const bunden = (g, p) => {
  if (!['satt', 'ta', 'flytta', 'lamna'].includes(g.typ) || g.varld || (p.kort.kan || 0) < 13) return g;      // ett spö eller område hör redan till sin värld
  const togs = g.typ === 'lamna' && [...p.admin.fatt, ...p.admin.gavor].find(x => x.id === g.av); return { ...g, varld: togs ? togs.varld || 'norden' : gavansVarld(g) || p.kort.varld || 'norden' };      // det som togs ska tillbaka till samma värld
};
// spelarna i de andra världarna just nu (index.js)
const andras = v => [...(v.andra || new Map()).values()].flatMap(a => a.spelare || []);
// Kommandona för en eller flera spelare i registret. Ger false om kommandot är ett annat.
function spelarna(v, k, nu) {
  if (!['ge', 'angragava', 'anteckna', 'doljspelare', 'stangspelare', 'slappspelare', 'glom', 'rensadagbok'].includes(k.gor)) return false;
  const R = v.reg; krav(R, 'Servern kunde inte läsa registret. Försök igen om en stund.');
  const klar = (p, text) => { R.spara(p, nu); if (text) R.logga(text, p.nr, nu); v.spelarenAndrad(p.nr, p, nu); };
  if (k.gor === 'ge') {
    const nr = [...new Set(Array.isArray(k.nr) ? k.nr : [])]; krav(nr.length && nr.length <= 200, 'Markera minst en spelare.');
    krav(typeof k.id === 'string' && /^g[a-z0-9]{6,16}$/.test(k.id), 'Fel id.');
    krav(k.gavor === undefined || (Array.isArray(k.gavor) && k.gavor.length && k.gavor.length <= 30), 'Kryssa i minst ett event.');
    const lista = (k.gavor || [k.gava]).map((g, i) => ({ id: k.id + (i ? 'x' + i : ''), t: nu, ...gava(g, krav) })), g = lista[0], alla = nr.map(n => R.hamta(n)).filter(Boolean); krav(alla.length, 'Spelaren finns inte längre.');
    krav(!lista.some(x => x.typ === 'ta') || (nr.length === 1 && lista.every(x => x.typ === 'ta')), 'Det går bara att ta bort från en spelare i taget.');
    krav(!lista.some(x => x.typ === 'nollstall' || x.typ === 'aterta') || (nr.length === 1 && lista.length === 1), 'Det går bara att återställa en spelare i taget.');
    krav(alla.every(p => p.admin.gavor.length + lista.length <= MAX_GAVOR), `En spelare har redan ${MAX_GAVOR} gåvor som väntar.`);
    if (g.typ === 'omladdning') krav(alla.every(p => [...v.batar.values(), ...andras(v)].some(b => b.nr === p.nr)), 'Spelaren är inte inne. Den senaste versionen kommer ändå nästa gång spelet öppnas.');
    for (const p of alla) { if ([...p.admin.gavor, ...p.admin.fatt].some(x => x.id === k.id)) continue; p.admin.gavor.push(...lista.map(g => bunden(g, p))); klar(p, ({ ta: 'Tog bort ', nollstall: 'Återställde ', aterta: 'Tog tillbaka ' }[g.typ] || 'Gav ') + lista.map(gavotext).join(', ') + (gavansVarld(g) && gavansVarld(g) !== 'norden' && !(g.typ === 'event' && g.varld) ? ' i ' + VARLDAR[gavansVarld(g)].namn : '')); }
    return true;
  }
  const p = R.hamta(k.nr); krav(p, 'Spelaren finns inte längre.');
  const a = p.admin;
  switch (k.gor) {
    case 'rensadagbok': v.reg.dagbok.glom(p.nr); klar(p, 'Tömde loggen'); break;
    case 'angragava': { if (k.id === '*') { krav(a.gavor.length, 'Inget väntar.'); const antal = a.gavor.length; a.gavor = []; klar(p, `Ångrade allt som väntade (${antal} st)`); break; } const g = a.gavor.find(g => g.id === k.id); krav(g, 'Gåvan har redan kommit fram.'); a.gavor = a.gavor.filter(x => x !== g); klar(p, 'Tog tillbaka ' + gavotext(g)); break; }
    case 'anteckna': krav(typeof k.text === 'string', 'Skriv en text.'); a.anteckning = k.text.trim().slice(0, 300); klar(p); break;
    case 'doljspelare': a.dold = !!k.pa; klar(p, k.pa ? 'Dolde namnet' : 'Visar namnet igen'); break;
    case 'stangspelare':
      krav(k.minuter === null || (Number.isInteger(k.minuter) && k.minuter >= 1 && k.minuter <= 525600), 'Välj en tid på högst ett år.');
      a.stangd = k.minuter === null ? TILLS_VIDARE : nu + k.minuter * 60e3; klar(p, 'Kopplade bort' + (k.minuter === null ? ' tills vidare' : ` i ${k.minuter} minuter`)); break;
    case 'slappspelare': a.stangd = 0; klar(p, 'Släppte in igen'); break;
    case 'glom': R.glom(p.nr); R.antal = null; v.spelarenAndrad(p.nr, null, nu); R.logga(`Tog bort spelare nr ${p.nr} ur registret`, null, nu); break;
  }
  return true;
}

// ---------------- kontona (konton.js) ----------------
//            { gor: 'kontolosen', konto, salt, varv, nyckel, losenord }        nytt lösenord. Sidan räknar om det till en nyckel, som spelet gör
//            { gor: 'kontout' | 'kontobort', konto }                 loggar ut överallt, eller tar bort kontot med sitt sparade spel
//            { gor: 'kontokopia', konto, kopia }                     lägger tillbaka en säkerhetskopia av spelet
const KONTON = ['kontolosen', 'kontout', 'kontobort', 'kontokopia'], konton = v => v.env && v.env.KONTON ? v.env.KONTON.getByName('alla', { locationHint: 'weur' }) : null;
// Ger Melvin en spelare ett nytt namn loggar spelaren in med det sedan. Då får ingen annan ha det. Ger alltid true, eller ett fel
async function namnetLedigt(v, k) {
  const g = k.gor === 'ge' && [k.gava, ...(Array.isArray(k.gavor) ? k.gavor : [])].find(g => g && g.typ === 'namn' && typeof g.namn === 'string'), K = g && konton(v); if (!K || !v.reg) return true;
  for (const nr of Array.isArray(k.nr) ? k.nr.slice(0, 200) : []) krav(await K.ledigt(g.namn, v.reg.hemligt(nr)), 'En annan spelare har redan det namnet.');
  return true;
}

// Kommandona som gäller en världs egna bottar och platser. De görs i världens eget objekt.
const VARLDENS = ['bott', 'nybott', 'tabort', 'aterstall', 'bottgrupp', 'bottoriginal', 'bottin', 'bottut', 'bottflytta', 'nyplats', 'tabortplats', 'nykust', 'tabortkust'];
// I objektet för en annan värld än Norden: gör kommandot där och berättar hur det blev { fel?, logg?, lage }. k = null: bara titta
export async function iVarlden(v, k) {
  const nu = Date.now(), ut = {};
  try {
    if (k && VARLDENS.includes(k.gor)) { krav(!v.utanVal, 'Servern kunde inte läsa inställningarna. Försök igen om en stund.'); const nytt = gor(v, k, nu); if (nytt) { await v.taIBruk(nytt, null, nu); ut.logg = nytt.logg; } }
  } catch (e) { if (!(e instanceof Fel)) throw e; ut.fel = e.message; }
  return { ...ut, lage: varldsdel(v, nu) };
}
export async function skotsel(v, k) {
  if (v.hamtaApp) await v.hamtaApp();
  const varld = k && typeof k === 'object' && k.varld && k.varld !== 'norden' ? k.varld : null, dar = finns(varld) && v.fragaVarldarna;      // en annan värld än Norden är vald
  if (v.fragaVarldarna) await v.fragaVarldarna(dar ? varld : null, dar && VARLDENS.includes(k.gor) ? k : null);
  const nu = Date.now(), svar = dar && v.andra.get(varld); let fel = svar && svar.fel || null;
  try {
    krav(k && typeof k === 'object', 'Okänt kommando.');
    krav(!v.utanVal || k.gor === 'lage', 'Servern kunde inte läsa inställningarna. Försök igen om en stund.');
    krav(!varld || dar, 'Välj en värld.');
    if (KONTON.includes(k.gor)) { const K = konton(v), r = K ? await K.skotsel(k) : { fel: 'Kontona svarar inte just nu. Försök igen om en stund.' }; krav(!r.fel, r.fel); if (v.reg) v.reg.logga(r.logg, v.reg.nrFor(r.id) || null, nu); }
    else if (dar && VARLDENS.includes(k.gor)) { krav(svar, 'Den världen svarar inte just nu. Försök igen om en stund.'); if (svar.logg && v.reg) v.reg.logga(`${VARLDAR[varld].namn}: ${svar.logg}`, null, nu); }
    else if (!(await namnetLedigt(v, k)) || !spelarna(v, k, nu)) {
      const nytt = gor(v, k, nu);
      if (nytt) { await v.taIBruk(nytt, k.gor === 'stang' ? k.id : null, nu); if (nytt.logg && v.reg) v.reg.logga(nytt.logg, null, nu); }
    }
  } catch (e) { if (!(e instanceof Fel)) throw e; fel = e.message; }
  if (v.hunnit) await v.hunnit();
  const ut = { ...lage(v, nu, dar ? varld : null), ...(fel && { fel }) }, vad = k && k.visa;
  if (v.reg && vad) {
    if (vad.lista !== undefined) ut.register = v.reg.lista(vad.lista, nu);
    if (vad.nr) ut.spelaren = v.reg.detalj(vad.nr);
    if (vad.handelser) ut.handelser = v.reg.handelserna(vad.handelser);
    if (vad.lager) ut.lager = v.reg.dagbok.vid(vad.lager.nr, vad.lager.t) || { nr: vad.lager.nr, t: vad.lager.t, saknas: true };
    if (vad.logg) ut.logg = v.reg.logg();
    // kontona (konton.js): alla med de senaste inloggningarna, säkerhetskopiorna av ett, och kontot för spelaren som visas
    const K = vad.konton || vad.kopior || vad.losen || ut.spelaren ? konton(v) : null, utan = l => l.map(({ meta, ...a }) => { const { id, ...m } = meta || {}; return { ...a, meta: meta ? m : null, spelare: v.reg.nrFor(id) }; });
    if (K) try {
      if (vad.konton) { const o = await K.oversikt(); ut.konton = { konton: utan(o.konton), historik: o.historik }; }
      if (vad.kopior) ut.kopior = { konto: vad.kopior, rader: utan(await K.kopiorna(vad.kopior)) };
      if (vad.losen) ut.losen = await K.losenorden(vad.losen === true ? null : vad.losen);      // lösenorden, bara när Melvin har tryckt på Visa: true = alla, annars kontots nr
      if (ut.spelaren) ut.spelaren.konto = utan((await K.oversikt(v.reg.hemligt(vad.nr))).konton)[0] || null;
    } catch (e) { console.error(e); }
    if (vad.statistik) ut.statistik = v.reg.statistik();
  }
  return ut;
}

// Världens egna del av läget: bottarna, guld- och diamantplatserna och kustområdena. v = världens objekt
export function varldsdel(v, nu) {
  const V = v.V || NORDEN, val = v.val, platser = platserNu(nu, val.egnaPlatser, val.egnaKuster, V).finns, under = tackta(platser, V);      // under en guldplats syns inget kustområde
  const igang = v.bottar, vaken = !!igang, sparade = v.bottarSparade;
  const bottar = bottlista(val, V).map(B => {
    const b = vaken ? igang.lista.find(b => b.id === B.id) : null, s = b || (sparade && sparade.b[B.id]) || null, tim = s ? s.tim : B.start, sim = s && s.sim, bat = B.bat || (sim ? sim.bat : null);
    return { id: B.id, varld: V.id, namn: B.namn, level: levelVid(tim, V, B.fore), bat, egenBat: !!B.bat, stil: bottstil(B.smak, bat || ''), gillar: B.gillar, av: !!B.av, inne: !!(b && b.inne),
      tim: Math.round(tim * 100) / 100, xp: Math.round(xpVid(tim, V, B.fore)), oppna: oppnaVid(tim, V), klart: Math.min(1, Math.round(tim / V.KLART * 100) / 100), hogst: B.hogst ?? null, takt: B.takt, kast: B.kast, lugn: B.lugn, paus: B.paus, langt: B.langt,
      egen: val.egna.some(e => e.id === B.id), andrad: !!val.bottar[B.id], ut: b && b.inne ? Math.round((b.ut - nu) / 1000) : null,
      ...(sim && { x: Math.round(sim.x), y: Math.round(sim.y), h: Math.round(sim.h * 100) / 100, v: sim.v > 8 ? Math.round(sim.v) : 0, f: sim.f }) };
  });
  const alla = bottlista({ egna: val.egna, bottar: Object.fromEntries(Object.entries(val.bottar).map(([id, e]) => [id, { ...e, borta: false }])) }, V);
  return {
    vaken, bottar, borttagna: alla.filter(B => val.bottar[B.id] && val.bottar[B.id].borta).map(B => ({ id: B.id, namn: B.namn, level: levelVid(B.start, V, B.fore) })),
    platser: platser.map(p => ({ id: p.id, typ: p.typ, x: p.x, y: p.y, antal: p.antal, fran: Math.round(p.fran), till: Math.round(p.till), egen: p.id[0] === 'm' })),
    kuster: kusterNu(nu, val.egnaKuster, V).filter(p => !under.has(p.o + '.' + p.str)).map(p => { const [x, y] = kustmitt(p, V); return { id: p.id, sort: p.sort, x, y, antal: p.antal, fran: Math.round(p.fran), till: Math.round(p.till), egen: p.id[0] === 'm' }; }),
  };
}
// Spelarna som är inne i världen just nu, och var deras båtar är
export function spelarnaNu(v, nu) {
  const val = v.val, gissa = (b, s) => [Math.round(b.x + Math.cos(b.h) * b.v * s), Math.round(b.y + Math.sin(b.h) * b.v * s)], ut = [];
  for (const b of v.batar.values()) {
    if (!b.t) continue;                            // spelet har inte berättat var båten är än
    const [x, y] = gissa(b, Math.min(6, (nu - b.t) / 1000));
    ut.push({ id: b.id, nr: b.nr || 0, varld: (v.V || NORDEN).id, namn: b.eget || '', dold: visatNamn(val, b.eget, b.dold) !== b.eget, level: b.level, bat: b.bat, x, y, h: b.h, v: b.v, f: b.f, inne: Math.round((nu - b.sedan) / 1000) });
  }
  return ut;
}

// Läget till dashboarden. varld = en annan värld än Norden, om en sådan är vald: då är bottar, platser, kuster, bossar och framme därifrån
function lage(v, nu, varld) {
  const val = v.val, andra = v.andra || new Map(), V = varld ? VARLDAR[varld] : NORDEN, hemma = varldsdel(v, nu), del = varld ? (andra.get(varld) || {}).lage || { vaken: false, bottar: [], borttagna: [], platser: [], kuster: [] } : hemma;
  const spelare = [...spelarnaNu(v, nu), ...andras(v)].map(b => ({ ...b, p: v.reg && b.nr ? v.reg.hamta(b.nr) : null })), i = (V, l) => l.filter(b => b.varld === V.id), undan = v.varldarna || {};
  return {
    nu, app: v.app && v.app.v ? { v: v.app.v, nr: v.app.nr, t: v.app.t } : null,      // den senaste versionen av spelet
    varld: V.id, varldar: ALLA.map(W => {
      const a = andra.get(W.id), s = undan[W.id] || {}, l = W === NORDEN ? hemma : a && a.lage, inne = W === NORDEN ? hemma.bottar.filter(b => b.inne).length : a && a.vaken ? Math.min(a.pa, val.inne) : 0;
      return { id: W.id, namn: W.namn, klar: W.klar, b: W.B, h: W.H, omraden: W.OMR, spelare: i(W, spelare).length, vaken: W === NORDEN ? hemma.vaken : !!(a && a.vaken), bottar: { antal: l ? l.bottar.length : a ? a.antal : s.antal ?? bottlista({}, W).length, inne }, senast: s.senast || null };
    }),
    vaken: del.vaken, spelare: spelare.map(({ p, ...b }) => ({ ...b, version: p ? p.kort.version || null : null })), bottar: del.bottar, inne: val.inne, pass: val.pass, dygn: val.dygn,
    borttagna: del.borttagna,
    event: val.event.filter(e => e.slut === null || e.slut > nu), paket: val.paket, automatiska: automatiska(nu, 8), bossar: kommande(nu, 6, 2, V),
    framme: framme(nu, val.event, i(V, spelare).flatMap(({ p }) => p ? (p.kort.event || []).filter(e => e.typ === 'boss' && e.boss && e.fran <= nu).map(e => ({ ...e, nr: p.nr, namn: p.namn })) : []), V),
    platser: del.platser, kuster: del.kuster,
    dolda: val.dolda, stangda: val.stangda.filter(s => s.till > nu).map(({ id, namn, till }) => ({ id, namn, till })),
    granser: { level: LEVEL_MAX, bottar: MAX_BOTTAR, inne: MAX_INNE, omraden: V.OMR.length, batar: V.BATAR.map(b => b[0]), event: EVENT },
  };
}
