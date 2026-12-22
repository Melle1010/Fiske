// ================= FILMEN: bottarna några minuter i förväg =================
// Bottarna (bottar.js) reagerar aldrig på vad spelarna gör. Därför behöver servern inte vara vaken och räkna medan de åker: den räknar ut flera minuter på
// en gång, skickar den till spelen som en film, och somnar till strax innan den är slut. Spelen visar varje besked när dess tid kommer (prototyp/online.js).
// Det är det som gör att flera världar får plats på gratisnivån, se "Vad det kostar" i LASMIG.md.
//
// Samma början ger alltid samma film (bottarnas slump är sparad i läget), så om objektet har tappat sitt minne medan det sov räknar det ut samma film igen.
// Det tar ungefär 10 ms att räkna ut en minut. Längre film = färre larm och skrivna rader, men mer att räkna om när något ändras i dashboarden.
// En äldre version av spelet, som inte kan visa filmer, får samma båtar ur samma film, men då måste servern vara vaken och skicka varje besked i tid (Visning).
import { platserNu } from './platser.js';
import { bossarna } from './bossar.js';
import { Bottar, VISA_BOTT } from './bottar.js';

export const LANGD = 180e3;       // så lång är en film
export const FORE = 20e3;         // nästa film skickas så här långt innan den förra är slut
export const TICK = 250;          // så ofta räknas bottarna fram (ms)

// Guld- och diamantplatserna vid tiden t: hamta(t) räknar bara om dem när en ny dyker upp
export const platsval = (val, V) => { let p = null; return t => { if (!p || t >= p.nasta) p = platserNu(t, val.egnaPlatser, val.egnaKuster, V); return p; }; };

// Filmar bottarna i B i LANGD ms från där de är nu. forr = Map: bott -> [level, båt] för dem som var inne nyss, null = världen har just vaknat.
// Ger { fran, till, start (läget som filmen börjar med), borjan (en rad per bott som är inne då), rader, nya (guld och diamant som dyker upp), hant (till dagboken) }.
// En rad: [tid, id, x, y, h, v, f, båt] och namn, level och utseende när de är nya. Bara [tid, id] = botten loggar ut.
export function filma(B, val, V, forr) {
  const fran = B.t, till = fran + LANGD, start = structuredClone(B.spara()), rader = [], nya = [], hant = [], plats = platsval(val, V);
  const rad = (t, b, namn) => [t, b.id, b.nx, b.ny, b.h, b.v, b.f, b.bat, ...(namn ? [b.namn, b.level, b.stil || ''] : [])], inne = B.lista.filter(b => b.inne), borjan = inne.map(b => rad(fran, b, true));
  let sedda = forr, guld = null; const skriv = (t, sort, ...data) => hant.push([t, sort, data, 0, 0, 0, 0, 0, ...(V.id === 'norden' ? [] : [V.id])]);
  // vilka som kommer och går, nya levlar och båtar
  const jamfor = (t, inne) => {
    const nu = new Map(inne.map(b => [b.id, [b.level, b.sim.bat]]));
    if (!sedda) skriv(t, 'bottvakna', nu.size);
    else {
      for (const [id, [level, bat]] of nu) { const f = sedda.get(id); if (!f) skriv(t, 'bottin', id, level); else { if (level > f[0]) skriv(t, 'bottlevel', id, level); if (bat !== f[1]) skriv(t, 'bottbat', id, bat); } }
      for (const id of sedda.keys()) if (!nu.has(id)) { skriv(t, 'bottut', id); if (t > fran) rader.push([t, id]); }
    }
    sedda = nu;
  };
  jamfor(fran, inne); for (const b of inne) b.andrad = b.nyttNamn = false;
  for (let t = fran + TICK; t <= till; t += TICK) {
    const g = plats(t); if (g !== guld) { for (const p of g.finns) if (p.fran > fran && p.fran <= till && !nya.includes(p) && !nya.some(q => q.id === p.id)) nya.push(p); guld = g; }
    const lista = B.stega(t, g.finns, bossarna(t, val.event, V)); jamfor(t, lista);
    for (const b of lista) { if (b.andrad || b.nyttNamn) rader.push(rad(t, b, b.nyttNamn)); b.andrad = b.nyttNamn = false; }
  }
  return { fran, till, start, borjan, rader, nya, hant, sedda };
}

// Filmen till ett spel som ansluter eller redan tittar: per bott [id, [k, x, y, h, v, f, …], [[k, båt, namn, level, utseende], …], [k, …]]. k = tiden i TICK från fran,
// och den sista listan är när botten loggar ut. Får spelet den mitt i börjar den med hur det ser ut nu.
export function packa(borjan, rader, fran) {
  const M = new Map(), k = t => Math.round((t - fran) / TICK);
  for (const [t, id, x, y, h, v, f, bat, namn, level, stil] of [...borjan, ...rader]) {
    let m = M.get(id); if (!m) M.set(id, m = [id, [], [], []]);
    if (x === undefined) { m[3].push(k(t)); continue; }
    m[1].push(k(t), x, y, h, v, f); const s = m[2].at(-1); if (namn || !s || s[1] !== bat) m[2].push(namn ? [k(t), bat, namn, level, stil] : [k(t), bat]);
  }
  return [...M.values()];
}

// Spelar upp filmerna: var bottarna är vid tiden nu, i samma form som spelarnas båtar i index.js
export class Visning {
  constructor(film) { this.M = new Map(); this.film = film; this.i = 0; for (const r of film.borjan) this.ta(r); }
  ta([t, id, x, y, h, v, f, bat, namn, level, stil]) {
    if (x === undefined) { this.M.delete(id); return; }
    let b = this.M.get(id); if (!b) this.M.set(id, b = { id, bott: VISA_BOTT, namn: '', level: 0, stil: '' });
    Object.assign(b, { t, x, y, h, v, f, bat, andrad: true }); if (namn) Object.assign(b, { namn, level, stil, nyttNamn: true });
  }
  vid(nu) {
    for (;;) {
      const { rader, till, nasta } = this.film; while (this.i < rader.length && rader[this.i][0] <= nu) this.ta(rader[this.i++]);
      if (nu < till || !nasta) break; this.film = nasta; this.i = 0;
    }
    const ut = [...this.M.values()]; for (const b of ut) { const s = Math.max(0, Math.min(6, (nu - b.t) / 1000)) * b.v; b.nx = Math.round(b.x + Math.cos(b.h) * s); b.ny = Math.round(b.y + Math.sin(b.h) * s); } return ut;
  }
}

// Bottarna i en värld medan någon är inne: filmen som visas nu och den som kommer sedan, och det som behövs för att börja om där de är
export class Filmare {
  // sparat = det som spara() eller sista() gav, eller null första gången
  constructor(sparat, nu, val, V) {
    const f = sparat && sparat.film; Object.assign(this, { val, V, filmer: [], rader: f ? f.rader : [], radT: f ? f.radT : nu, folj: null, visning: null });
    // Objektet har tappat minnet mitt i en film: samma film en gång till. Annars har ingen varit inne, och bottarna har kommit en bit under tiden
    this.mitt = !!f && nu >= sparat.t && nu - sparat.t < 3 * LANGD;
    this.B = new Bottar(structuredClone(sparat), this.mitt ? sparat.t : nu, val, null, null, V); this.nyss = this.mitt && f.nyss ? new Map(f.nyss) : null;
    if (!this.mitt && nu > this.B.t) this.B.stega(nu, platsval(val, V)(nu).finns, bossarna(nu, val.event, V));
    this.fortsatt(nu);
  }
  get slut() { return this.filmer.at(-1).till; }
  // ser till att det finns film en stund framåt. Ger de nya filmerna
  fortsatt(nu) {
    const nya = [];
    while (!this.filmer.length || this.slut - nu <= FORE + 500) { const forr = this.nyss, f = filma(this.B, this.val, this.V, forr); f.forr = forr; this.nyss = f.sedda; if (this.filmer.length) this.filmer.at(-1).nasta = f; this.filmer.push(f); nya.push(f); }
    while (this.filmer.length > 1 && this.filmer[0].till <= nu) this.rader.push(...this.filmer.shift().hant);
    return nya;
  }
  // till lagringen: läget som filmen som visas nu började med. Ur det går allt att räkna fram igen. till = slutet på den sista som är skickad
  spara() { const [f] = this.filmer; return { ...f.start, film: { till: this.slut, nyss: f.forr ? [...f.forr] : null, rader: this.rader, radT: this.radT } }; }
  // Bottarna precis som de är vid tiden nu, till dashboarden
  vid(nu) {
    if (!this.folj || this.folj.B.t > nu) { const [f] = this.filmer; this.folj = { B: new Bottar(structuredClone(f.start), f.fran, this.val, null, null, this.V), plats: platsval(this.val, this.V) }; }
    const { B, plats } = this.folj; for (let t = B.t + TICK; t <= nu; t += TICK) B.stega(t, plats(t).finns, bossarna(t, this.val.event, this.V)); return B;
  }
  // något är ändrat i dashboarden: filmen klipps av, och en ny börjar här och nu. sparade = bottarna som de ska vara (utan: som de är)
  andra(sparade, nu, val, forst, sist) {
    const B = this.vid(nu), nyss = new Map(B.lista.filter(b => b.inne).map(b => [b.id, [b.level, b.sim.bat]])), s = structuredClone(sparade || B.spara());
    this.rader.push(...this.filmer.flatMap(f => f.hant).filter(r => r[0] <= nu)); Object.assign(this, { val, filmer: [], folj: null, visning: null, nyss, B: new Bottar(s, nu, val, forst, sist, this.V) });
    this.fortsatt(nu);
  }
  visa(nu) { this.visning ||= new Visning(this.filmer[0]); return this.visning.vid(nu); }
  // Till ett spel som ansluter: hur det ser ut nu, och resten av filmerna. Ger { fran, borjan, rader, nya }
  resten(nu) {
    const [f] = this.filmer, t = f.fran + Math.floor((nu - f.fran) / TICK) * TICK, sen = r => r[0] > t;
    return { fran: f.fran, borjan: new Visning(f).vid(t).map(b => [t, b.id, b.nx, b.ny, b.h, b.v, b.f, b.bat, b.namn, b.level, b.stil]), rader: this.filmer.flatMap(f => f.rader).filter(sen), nya: this.filmer.flatMap(f => f.nya).filter(p => p.fran > nu) };
  }
  // det som har hänt till och med nu och inte är nedskrivet i dagboken än. Töms när det hämtas
  hamtaRader(nu) { const ut = this.rader; this.rader = []; this.radT = nu; return ut; }
  // den sista har gått. Ger { sparat, rader }
  sista(nu) {
    const sparat = structuredClone(this.vid(nu).spara()), rader = [...this.hamtaRader(nu), ...this.filmer.flatMap(f => f.hant).filter(r => r[0] <= nu)];
    return { sparat, rader: [...rader, [nu, 'bottsomna', [], 0, 0, 0, 0, 0, ...(this.V.id === 'norden' ? [] : [this.V.id])]] };
  }
}
