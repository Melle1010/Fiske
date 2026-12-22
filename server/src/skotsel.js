// ================= SKÖTSEL: Melvins dashboard =================
// Dashboarden är en privat sida på claude.ai. Den når bara servern genom Melvins Cloudflare-konto: den startar Workflowet
// "fiske-skotsel" (klassen Skotsel i index.js) med ett kommando och får tillbaka läget. Det finns ingen adress på nätet och inget lösenord,
// så den som inte är inloggad på kontot kan inte göra något. Spelarnas sparade spel ligger i deras egna telefoner och nås inte härifrån.
//
// Kommandon: { gor: 'lage' }                                         bara titta
//            { gor: 'bott', id, namn?, level?, bat?, gillar?, av? }  ändra en bott (bat: null = båten följer leveln)
//            { gor: 'nybott', id, namn, level, bat?, gillar? }       id väljs av sidan, så att samma kommando två gånger ger en bott
//            { gor: 'tabort' | 'aterstall', id }                     en bott
//            { gor: 'inne', antal }                                  hur många bottar som är inne samtidigt
//            { gor: 'dolj' | 'visa', namn }                          alla som heter så syns som "Fiskare" för andra
//            { gor: 'stang', id, minuter } | { gor: 'slapp', id }    koppla bort en spelare en stund, och släppa in den igen
// Svaret är alltid läget (se lage() längst ner), med { fel: text } om det inte gick.
import { rentNamn, RESERV } from './namn.js';
import { bottlista, levelVid, timVid, BATTYPER, INNE, LEVEL_MAX, OPPET_MAX, TAK_MAX } from './bottar.js';

const MAX_BOTTAR = 40, MAX_INNE = 20, MAX_DOLDA = 500, MAX_STANGDA = 200, MAX_MINUTER = 24 * 60;

// Det som är ändrat från dashboarden. Sparas i objektets lagring (nyckeln "skotsel").
// bottar = ändringar per bott, egna = nya bottar, dolda = namn som inte visas,
// stangda = [{ id, nat, namn, till }], nat = spelarens nätadress. Den tas bort när tiden är slut (alarm i index.js) och visas aldrig.
export const tomt = () => ({ bottar: {}, egna: [], inne: INNE, dolda: [], stangda: [] });

const nyckel = namn => namn.toLowerCase();
export const visatNamn = (val, namn) => namn && val.dolda.some(d => nyckel(d) === nyckel(namn)) ? RESERV : namn;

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

function bottensNamn(val, namn, id) {
  krav(typeof namn === 'string' && namn.trim().length > 1, 'Skriv ett namn med minst två tecken.');
  const rent = rentNamn(namn);
  krav(rent !== RESERV, 'Det namnet går inte att använda.');
  krav(!bottlista(val).some(B => B.id !== id && nyckel(B.namn) === nyckel(rent)), 'Det finns redan en bott som heter så.');
  return rent;
}
function egenskaper(val, k, id) {
  const ut = {};
  if (k.namn !== undefined) ut.namn = bottensNamn(val, k.namn, id);
  if (k.level !== undefined) {
    krav(Number.isInteger(k.level) && k.level >= 1 && k.level <= LEVEL_MAX, `Välj en level mellan 1 och ${LEVEL_MAX}.`);
    ut.start = timVid(k.level);
  }
  if (k.bat !== undefined) { krav(k.bat === null || BATTYPER.includes(k.bat), 'Den båten finns inte.'); ut.bat = k.bat; }
  if (k.gillar !== undefined) {
    krav(Array.isArray(k.gillar) && k.gillar.length && k.gillar.every(o => Number.isInteger(o) && o >= 0 && o < OPPET_MAX), 'Välj minst ett område.');
    ut.gillar = [...new Set(k.gillar)];
  }
  if (k.av !== undefined) ut.av = !!k.av;
  return ut;
}

// Gör ett kommando. v = världen (index.js). Ger { val, sparade } när något ska sparas, annars null.
function gor(v, k, nu) {
  const val = structuredClone(v.val), sparade = v.bottar ? structuredClone(v.bottar.spara()) : structuredClone(v.bottarSparade);
  const B = bottlista(val).find(b => b.id === k.id), nuTim = B && (sparade && sparade.b[B.id] ? sparade.b[B.id].tim : B.start);
  let forst = null;                                // en bott som ska synas direkt, i stället för att vänta på sin tur
  switch (k.gor) {
    case 'lage': return null;
    case 'bott': {
      krav(B, 'Den botten finns inte längre.');
      const e = egenskaper(val, k, B.id);
      if (e.start !== undefined && levelVid(nuTim) === k.level) delete e.start;       // samma level: den behåller det den har spelat
      if (e.start !== undefined) {
        e.tak = Math.min(TAK_MAX, Math.max(B.tak, e.start * 1.2 + .5));                // så att den kommer lite längre än så
        if (sparade && sparade.b[B.id]) sparade.b[B.id].tim = e.start;
      }
      val.bottar[B.id] = { ...val.bottar[B.id], ...e };
      if (e.av === false && B.av) forst = B.id;
      break;
    }
    case 'nybott': {
      krav(typeof k.id === 'string' && /^bottx[a-z0-9]{6,12}$/.test(k.id), 'Fel id.');
      if (val.egna.some(b => b.id === k.id)) return null;
      krav(bottlista(val).length < MAX_BOTTAR, `Det går att ha högst ${MAX_BOTTAR} bottar.`);
      const e = egenskaper(val, { level: 1, gillar: [0], ...k }, k.id), r = (a, b) => Math.round((a + Math.random() * (b - a)) * 100) / 100, lugn = r(.7, 1.5);
      krav(e.namn, 'Skriv ett namn.');
      // vanorna slumpas, så att den inte spelar likadant som någon annan
      val.egna.push({ id: k.id, tak: Math.min(TAK_MAX, e.start * 1.2 + 1), takt: r(.15, .3), kast: lugn > 1.1 ? [3, 6] : [1, 4], lugn, paus: r(.02, .08), langt: r(.25, .7), ...e }); forst = k.id;
      break;
    }
    case 'tabort':
      krav(B, 'Den botten är redan borttagen.');
      val.bottar[B.id] = { ...val.bottar[B.id], start: nuTim, borta: true };           // går att ångra, och då är den lika långt kommen
      for (const { id } of val.egna.filter(b => val.bottar[b.id]?.borta).slice(0, -10)) { delete val.bottar[id]; val.egna = val.egna.filter(b => b.id !== id); }      // de tio senaste egna går att ta tillbaka
      break;
    case 'aterstall': {
      const e = val.bottar[k.id]; krav(e && e.borta, 'Den botten finns redan.');
      krav(bottlista(val).length < MAX_BOTTAR, `Det går att ha högst ${MAX_BOTTAR} bottar.`);
      delete e.borta; forst = k.id;
      const namn = bottlista(val).find(b => b.id === k.id)?.namn; krav(namn, 'Den botten finns inte.');
      krav(bottlista(val).filter(b => nyckel(b.namn) === nyckel(namn)).length < 2, 'En annan bott heter så nu. Byt namn på den först.');
      break;
    }
    case 'inne':
      krav(Number.isInteger(k.antal) && k.antal >= 0 && k.antal <= MAX_INNE, `Välj ett antal mellan 0 och ${MAX_INNE}.`);
      val.inne = k.antal; break;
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
  return { val, sparade, forst };
}

export async function skotsel(v, k) {
  const nu = Date.now(); let fel = null;
  try {
    krav(k && typeof k === 'object', 'Okänt kommando.');
    krav(!v.utanVal || k.gor === 'lage', 'Servern kunde inte läsa inställningarna. Försök igen om en stund.');
    const nytt = gor(v, k, nu);
    if (nytt) await v.taIBruk(nytt, k.gor === 'stang' ? k.id : null, nu);
  } catch (e) { if (!(e instanceof Fel)) throw e; fel = e.message; }
  return { ...lage(v, nu), ...(fel && { fel }) };
}

function lage(v, nu) {
  const val = v.val, spelare = [], gissa = (b, s) => [Math.round(b.x + Math.cos(b.h) * b.v * s), Math.round(b.y + Math.sin(b.h) * b.v * s)];
  for (const b of v.batar.values()) {
    if (!b.t) continue;                            // spelet har inte berättat var båten är än
    const [x, y] = gissa(b, Math.min(6, (nu - b.t) / 1000));
    spelare.push({ id: b.id, namn: b.eget || '', dold: visatNamn(val, b.eget) !== b.eget, level: b.level, bat: b.bat, x, y, h: b.h, v: b.v, f: b.f, inne: Math.round((nu - b.sedan) / 1000) });
  }
  const vaken = !!v.bottar, sparade = v.bottarSparade;
  const bottar = bottlista(val).map(B => {
    const b = vaken ? v.bottar.lista.find(b => b.id === B.id) : null, s = b || (sparade && sparade.b[B.id]) || null, tim = s ? s.tim : B.start, sim = s && s.sim;
    return { id: B.id, namn: B.namn, level: levelVid(tim), bat: B.bat || (sim ? sim.bat : null), egenBat: !!B.bat, gillar: B.gillar, av: !!B.av, inne: !!(b && b.inne),
      ...(sim && { x: Math.round(sim.x), y: Math.round(sim.y), h: Math.round(sim.h * 100) / 100, v: sim.v > 8 ? Math.round(sim.v) : 0, f: sim.f }) };
  });
  const alla = bottlista({ egna: val.egna, bottar: Object.fromEntries(Object.entries(val.bottar).map(([id, e]) => [id, { ...e, borta: false }])) });
  return {
    nu, vaken, spelare, bottar, inne: val.inne,
    borttagna: alla.filter(B => val.bottar[B.id] && val.bottar[B.id].borta).map(B => ({ id: B.id, namn: B.namn, level: levelVid(B.start) })),
    dolda: val.dolda, stangda: val.stangda.filter(s => s.till > nu).map(({ id, namn, till }) => ({ id, namn, till })),
    granser: { level: LEVEL_MAX, bottar: MAX_BOTTAR, inne: MAX_INNE, omraden: OPPET_MAX, batar: BATTYPER },
  };
}
