// ================= REGISTRET: spelarna i Melvins dashboard =================
// Spelet berättar hur långt spelaren har kommit (prototyp/gavor.js), och det senaste sparas här så att dashboarden kan visa alla spelare,
// även de som inte är inne. Spelaren känns igen på ett slumpat nummer som spelet har hittat på. Det är hemligt och visas aldrig, inte
// ens i dashboarden: där heter spelarna nr 1, 2, 3 … IP-adressen sparas inte här. Den som inte har spelat på ett halvår tas bort.
// Integritetspolicyn (prototyp/integritetspolicy.html) säger vad som sparas: ändra den om det blir mer.
//
// Gåvor ({ id, typ, … }) väntar här tills spelet har svarat att de har kommit fram. Se gava() för vad som går.
//
// Registret är ett enda för alla världar (varldar.js) och ligger i Nordens objekt. Det mesta som en spelare har är eget för varje värld: då är det alltid
// världen hen är i som står i kort och stor, och kort.varld säger vilken (saknas = Norden). Det från de andra världarna ligger i tabellen varldar så länge.
import { rentNamn, RESERV } from './namn.js';
import { ALLA, VARLDAR, finns, omradetsVarld, varldFor, gavansVarld } from './varldar.js';
import { arSaga } from './bossar.js';
import { Dagbok, SPELARE } from './dagbok.js';

export const GLOM = 180 * 864e5;            // så länge sparas en spelare som inte har varit inne
const MAX_SPELARE = 5000, NYA_PER_NAT = 15; // nya spelare per nätadress och timme
const SPARA = 55e3;                         // det senaste skrivs högst så här ofta medan någon spelar (gratisnivån: 100 000 rader per dygn)
// Liveeventen i spelet (TYPER i prototyp/live.js, test/live.js kollar att de är lika) och högsta procent för varje
export const EVENT = {
  extratur: 500, arttur: 500, nyaarter: 1000, storfisk: 500, varianter: 500, stjarnfall: 10000, sagofiske: 10000, napp: 500, flerfisk: 300, guldrush: 500, autofiske: 500, hajfri: 500,
  fiskpris: 500, lyckopris: 500, akvarium: 1000, batrea: 90, sporea: 90, betesrea: 90, kortrea: 90, allrea: 90, merxp: 1000, regn: 500, medvind: 100, boss: 500,
  otur: 95, vanligaarter: 95, sammaarter: 95, smafisk: 95, graafiskar: 95, trogt: 500, snabbfisk: 70, enfisk: 500, grumligt: 500, hajvarning: 5000,
  lagtpris: 90, akvarietrott: 100, langsamlevel: 100, motvind: 80, dyrabatar: 500, dyraspon: 500, dyrabeten: 500, dyrakort: 500, alltdyrare: 500,
};
export const NEGATIVA = ['otur', 'vanligaarter', 'sammaarter', 'smafisk', 'graafiskar', 'trogt', 'snabbfisk', 'enfisk', 'grumligt', 'hajvarning', 'lagtpris', 'akvarietrott', 'langsamlevel', 'motvind', 'dyrabatar', 'dyraspon', 'dyrabeten', 'dyrakort', 'alltdyrare'];      // spel från före KAN 8 känner inte till dem
export const ENSKILDA = ['autofiske'];      // går bara att ge till valda spelare, inte att starta för alla
const NYA_EVENT = { regn: 13, sagofiske: 14, guldrush: 17, lyckopris: 17, autofiske: 19 };      // event som har kommit efter det
// gåvor som äldre versioner av spelet inte förstår: de väntar tills spelet har laddat om (KAN i prototyp/gavor.js)
const NYARE = { event: 2, avsluta: 2, nasta: 2, haj: 3, ta: 3, lamna: 3, ater: 5, satt: 5, xp: 5, rensa: 5, saga: 9, batsak: 10, nollstall: 11, aterta: 11, handlare: 15, biljett: 16 };
// det i kort som är eget för varje värld (EGET i prototyp/sparning.js). Resten följer med överallt: namn, level, speltid och båtens utseende
const VARLDENS = ['pengar', 'fiskar', 'arter', 'spo', 'bete', 'bat', 'omr', 'kg', 'kombo', 'kassa', 'tjanat', 'hinkN', 'hinkV', 'haj', 'sagaNasta', 'handlare', 'x', 'y'];
const DAGAR = 30, FANGSTER = 40, GAVOR = 50, FATT = 40, LOGG = 5000, BESOK = 60, PAUS = 180e3 /* är man borta kortare än så är det samma besök */, LISTA = 200, STATISTIK = 500;

export const STIL = /^[a-z0-9_,/-]{0,240}$/;      // så ser texten för båtens utseende ut (kod() i prototyp/batstil.js). Vad orden betyder vet bara spelet, som hoppar över det som det inte känner igen
const ord = x => typeof x === 'string' && /^[a-z0-9_-]{1,40}$/.test(x) ? x : '';
const tal = (x, max = 1e15) => Number.isFinite(x) ? Math.max(0, Math.min(max, x)) : 0;
const hel = (x, max) => Math.round(tal(x, max));
const lista = (x, max, fn) => (Array.isArray(x) ? x.slice(0, max) : []).map(fn).filter(Boolean);
const fisk = f => Array.isArray(f) && ord(f[0]) ? [ord(f[0]), ord(f[1]), ord(f[2]), ord(f[3]), tal(f[4], 1e9), hel(f[5])] : null;
const dag = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm' });

export class Register {
  constructor(sql, nu = Date.now()) {
    this.sql = sql; this.inne = new Map(); this.nya = new Map();      // inne: nr -> raden, för dem som spelar just nu
    sql.exec(`CREATE TABLE IF NOT EXISTS spelare (nr INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, namn TEXT NOT NULL, forst INTEGER NOT NULL, senast INTEGER NOT NULL, kort TEXT NOT NULL, stor TEXT NOT NULL, admin TEXT NOT NULL)`);
    sql.exec('CREATE INDEX IF NOT EXISTS spelare_senast ON spelare (senast)');
    sql.exec('CREATE TABLE IF NOT EXISTS logg (nr INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, spelare INTEGER, text TEXT NOT NULL)');
    sql.exec('CREATE TABLE IF NOT EXISTS varldar (nr INTEGER NOT NULL, varld TEXT NOT NULL, t INTEGER NOT NULL, kort TEXT NOT NULL, stor TEXT NOT NULL, PRIMARY KEY (nr, varld)) WITHOUT ROWID');
    this.dagbok = new Dagbok(sql);
    this.stada(nu);
  }
  alla(fraga, ...v) { return this.sql.exec(fraga, ...v).toArray(); }
  // tar bort dem som inte har spelat på länge. Ger tiden då det är dags nästa gång, eller null.
  stada(nu) {
    for (const { nr } of this.alla('SELECT nr FROM spelare WHERE senast < ?', nu - GLOM)) this.glom(nr);
    const [r] = this.alla('SELECT senast FROM spelare ORDER BY senast LIMIT 1'); return r ? r.senast + GLOM : null;
  }
  tolka(r) { return r ? { nr: r.nr, namn: r.namn, forst: r.forst, senast: r.senast, kort: JSON.parse(r.kort), stor: JSON.parse(r.stor), admin: { gavor: [], fatt: [], ...JSON.parse(r.admin) }, sparadT: r.senast } : null; }
  hamta(nr) {
    const har = this.inne.get(nr) || (this.vantar && this.vantar.last.get(nr)); if (har) return har;
    const p = this.tolka(this.alla('SELECT * FROM spelare WHERE nr = ?', nr)[0]); if (p && this.vantar) this.vantar.last.set(nr, p); return p;
  }
  spara(p, nu) {
    if (this.vantar) { this.vantar.spara.add(p); return; } p.sparadT = nu;
    this.sql.exec('UPDATE spelare SET namn = ?, senast = ?, kort = ?, stor = ?, admin = ? WHERE nr = ?', p.namn, p.senast, JSON.stringify(p.kort), JSON.stringify(p.stor), JSON.stringify(p.admin), p.nr);
  }
  // gör flera saker med en spelare men skriver raden bara en gång, efteråt. Efteråt är inget kvar bara i minnet: objektet kan somna när som helst
  samlat(fn, nu) {
    this.vantar = { last: new Map(), spara: new Set() }; try { return fn(); } finally { const { spara } = this.vantar; this.vantar = null; for (const p of spara) this.spara(p, nu); }
  }
  logga(text, spelare, nu) {
    this.sql.exec('INSERT INTO logg (t, spelare, text) VALUES (?, ?, ?)', nu, spelare, text);
    this.sql.exec('DELETE FROM logg WHERE nr <= (SELECT MAX(nr) FROM logg) - ?', LOGG);
  }
  // spelarens hemliga nummer, och tvärtom. Bara till kontona (konton.js), det får aldrig följa med till dashboarden
  hemligt(nr) { const [r] = this.alla('SELECT id FROM spelare WHERE nr = ?', nr); return r ? r.id : null; }
  nrFor(id) { const [r] = id ? this.alla('SELECT nr FROM spelare WHERE id = ?', id) : []; return r ? r.nr : 0; }
  glom(nr) { this.inne.delete(nr); this.dagbok.glom(nr); this.sql.exec('DELETE FROM logg WHERE spelare = ?', nr); this.sql.exec('DELETE FROM varldar WHERE nr = ?', nr); this.sql.exec('DELETE FROM spelare WHERE nr = ?', nr); }

  // Spelaren har åkt till en annan värld: det från den gamla läggs undan, och det som låg undan från den nya blir det som nya siffror jämförs med.
  bytVarld(p, till, nu) {
    const fran = p.kort.varld || 'norden', { hink = [], akv = [], idx = [], saga = [] } = p.stor, eget = k => p.kort[k];
    if (p.kort.tid !== undefined) this.laggUndan(p.nr, { varld: fran, t: nu, kort: Object.fromEntries(VARLDENS.map(k => [k, eget(k)])), stor: { hink, akv, idx, saga } });
    const undan = this.undan(p.nr), nytt = undan.find(v => v.varld === till), andra = undan.filter(v => v.varld !== till);
    Object.assign(p.kort, { fiskar: 0, x: 0, y: 0 }, nytt && nytt.kort, { varld: till, andra: andra.length ? [andra.reduce((n, v) => n + (v.kort.fiskar || 0), 0), andra.reduce((n, v) => n + (v.kort.arter || 0), 0)] : undefined });
    if (nytt) this.sql.exec('DELETE FROM varldar WHERE nr = ? AND varld = ?', p.nr, till);
  }
  // det som är undanlagt från världarna som spelaren inte är i: [{ varld, t, kort, stor }]
  undan(nr) { return this.alla('SELECT varld, t, kort, stor FROM varldar WHERE nr = ?', nr).map(v => ({ varld: v.varld, t: v.t, kort: JSON.parse(v.kort), stor: JSON.parse(v.stor) })); }

  laggUndan(nr, v) { this.sql.exec('INSERT OR REPLACE INTO varldar (nr, varld, t, kort, stor) VALUES (?, ?, ?, ?, ?)', nr, v.varld, v.t, JSON.stringify(v.kort), JSON.stringify(v.stor)); }
  // Spelaren har börjat om från noll, eller fått tillbaka spelet som var innan. Det sammanräknade, fångsterna och det från alla världar byts mot det andra spelets.
  // Skillnaden mot förra rapporten räknas inte som något hen har gjort i dag.
  borjadeOm(p, start, varld, nu) {
    const { rakn, fangster, undan } = p.stor, gamla = undan && undan.start === start ? undan : {}, forra = p.kort.start;
    if (this.undan(p.nr).length || p.kort.varld) this.bytVarld(p, 'ingen', nu);      // då ligger allt i tabellen, även det från världen hen var i
    const varldar = this.undan(p.nr).slice(0, 8); this.sql.exec('DELETE FROM varldar WHERE nr = ?', p.nr);
    for (const v of gamla.varldar || []) if (v.varld !== varld) this.laggUndan(p.nr, v);
    const andra = this.undan(p.nr); p.kort.andra = andra.length ? [andra.reduce((n, v) => n + (v.kort.fiskar || 0), 0), andra.reduce((n, v) => n + (v.kort.arter || 0), 0)] : undefined;
    p.stor = { ...p.stor, rakn: gamla.rakn || { fran: nu }, fangster: gamla.fangster || [], undan: { start: forra, rakn, fangster, ...(varldar.length && { varldar }) } };
  }

  // Spelets rapport. nat = nätadressen (bara för att räkna nya spelare, sparas inte), plats = [x, y], varld = där spelaren är, ses = anslutningen.
  // Ger spelaren, eller null om rapporten är fel.
  rapport(r, nat, plats, nu, varld = 'norden', ses = undefined) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !/^[a-z0-9]{20}$/.test(r.id)) return null;
    let [{ nr } = {}] = this.alla('SELECT nr FROM spelare WHERE id = ?', r.id), p = nr && this.hamta(nr);
    if (!p) {
      const [antal, sedan] = this.nya.get(nat) || [0, nu], samma = nu - sedan < 36e5;
      if (samma && antal >= NYA_PER_NAT) return null;
      if (this.nya.size > 1000) this.nya.clear(); this.nya.set(nat, samma ? [antal + 1, sedan] : [1, nu]);
      this.antal ??= this.alla('SELECT COUNT(*) AS n FROM spelare')[0].n;
      if (++this.antal > MAX_SPELARE) { const [g] = this.alla('SELECT nr FROM spelare ORDER BY senast LIMIT 1'); this.glom(g.nr); this.antal--; }
      nr = this.alla('INSERT INTO spelare (id, namn, forst, senast, kort, stor, admin) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING nr', r.id, '', nu, nu, '{}', '{}', '{}')[0].nr;
      p = this.hamta(nr); this.logga('Ny spelare', nr, nu);
    }
    const indexrad = f => Array.isArray(f) && ord(f[0]) ? [ord(f[0]), hel(f[1]), tal(f[2], 1e9), hel(f[3]), hel(f[4])] : null, ny = !this.inne.has(nr);
    // Har spelaren börjat om från noll (eller fått tillbaka det gamla spelet) är tiden då spelet började en annan. Då gäller det alla världar på en gång (borjadeOm)
    const start = hel(r.start), omstart = !!(p.kort.start && start && start !== p.kort.start), bytte = !omstart && (p.kort.varld || 'norden') !== varld;
    if (omstart) this.borjadeOm(p, start, varld, nu); else if (bytte) this.bytVarld(p, varld, nu);
    const forr = p.kort, fiskar = lista(r.idx, 300, indexrad);
    const antal = fiskar.reduce((a, f) => a + f[1], 0), tid = hel(r.tid), namn = rentNamn(r.namn);
    const dagar = p.stor.dagar || [], d = dag(nu);
    if (!dagar.length || dagar[dagar.length - 1][0] !== d) dagar.push([d, 0, 0, 0]);
    const i = dagar[dagar.length - 1]; if (forr.tid !== undefined && !omstart) { i[1] += Math.max(0, tid - forr.tid); i[2] += Math.max(0, antal - forr.fiskar); } i[3] = hel(r.level, 999);
    p.kort = {
      level: hel(r.level, 999), xp: hel(r.xp), pengar: hel(r.pengar), tid, start, fiskar: antal, arter: fiskar.length, spo: ord(r.spo), bete: ord(r.bete), bat: ord(r.bat), omr: lista(r.omr, 20, ord),
      kg: hel(r.kg), kombo: hel(r.kombo), kassa: hel(r.kassa), tjanat: hel(r.tjanat), hinkN: hel(r.hinkN), hinkV: hel(r.hinkV), stoppat: namn === RESERV && r.namn !== RESERV,
      stil: typeof r.stil === 'string' && STIL.test(r.stil) ? r.stil : '', batupp: lista(r.batupp, 400, ord),      // båtens utseende, och vad som är upplåst till den
      kan: hel(r.kan, 99), fore: Array.isArray(r.fore) && hel(r.fore[0]) ? [hel(r.fore[0]), hel(r.fore[1], 999)] : null, haj: ord(r.haj), handlare: Array.isArray(r.handlare) ? r.handlare.slice(0, 3).map(x => hel(x, 1e6)) : null, sagaNasta: lista(r.sagaNasta, 50, ord), version: Array.isArray(r.version) && ord(r.version[0]) ? { v: ord(r.version[0]), nr: hel(r.version[1], 1e6), t: hel(r.version[2], 1e11) } : null, ...(varld !== 'norden' && { varld }), ...(forr.andra && { andra: forr.andra }), besok: (forr.besok || 0) + (ny && (!forr.besok || nu - p.senast > 6e5) ? 1 : 0), x: plats[0] || forr.x || 0, y: plats[1] || forr.y || 0,
      event: lista(r.event, 40, e => { const fran = e && ord(e.typ) ? Date.parse(e.start) : NaN; return Number.isFinite(fran) ? { id: ord(e.id) || ord(e.typ) + fran, typ: ord(e.typ), procent: hel(e.procent, 1e4), fran, till: fran + tal(e.timmar, 1e4) * 36e5, visa: e.visa !== false, ...bossdel(e) } : null; }),
    };
    // besöken: [från, till, fiskar, pengar och level när det började, och samma tre nu, hajar]
    const besok = p.stor.besoken || [], lage = [antal, p.kort.pengar, p.kort.level]; if (!besok.length || omstart || bytte || nu - besok.at(-1)[1] > PAUS) besok.push([nu, nu, ...lage, ...lage, 0]); besok.at(-1).splice(1, 1, nu); besok.at(-1).splice(5, 3, ...lage);
    const sedda = new Set((p.stor.fangster || []).map(f => f[6]));
    p.stor = {
      hink: lista(r.hink, 40, fisk), akv: lista(r.akv, 20, fisk), idx: fiskar, saga: lista(r.saga, 50, indexrad), dagar: dagar.slice(-DAGAR), besoken: besok.slice(-BESOK), rakn: p.stor.rakn, undan: p.stor.undan, ...(ses && { ses }),
      fangster: [...(p.stor.fangster || []), ...lista(r.nya, 20, f => { const g = fisk(f), t = hel(f && f[6], nu + 864e5); return g && t && !sedda.has(t) ? [...g, t] : null; })].sort((a, b) => a[6] - b[6]).slice(-FANGSTER),
    };
    p.namn = namn; p.senast = nu; this.inne.set(nr, p);
    if (ny || nu - p.sparadT > SPARA) this.spara(p, nu);
    return p;
  }
  // gåvorna som väntar, som spelarens version av spelet förstår och som inte hör till en annan värld än den hen är i
  attGe(p) { return p.admin.gavor.filter(g => [null, p.kort.varld || 'norden'].includes(gavansVarld(g)) && !(Math.max(arSaga(g.boss) ? 10 : g.niva ? 6 : g.boss ? 4 : 0, g.haj === 'guld' ? 7 : 0, g.typ === 'nasta' && g.pris ? 18 : 0, NEGATIVA.includes(g.event) ? 8 : NYA_EVENT[g.event] || 0, NYARE[g.typ] || (g.antal && g.typ === 'fisk' ? 2 : 0)) > (p.kort.kan || 0))); }
  // spelet har tagit emot gåvor
  fatt(nr, ids, nu) {
    const p = this.hamta(nr); if (!p || !Array.isArray(ids)) return;
    const kom = p.admin.gavor.filter(g => ids.includes(g.id)); if (!kom.length) return;
    p.admin.gavor = p.admin.gavor.filter(g => !ids.includes(g.id)); p.admin.fatt = [...p.admin.fatt, ...kom.map(g => ({ ...g, fram: nu }))].slice(-FATT);
    this.spara(p, nu);
  }
  // spelaren har kopplat ner. ses = anslutningen: har hen redan anslutit igen, kanske till en annan värld, gäller den nya
  gick(nr, plats, nu, ses = undefined) {
    const p = this.hamta(nr); if (!p || (ses && p.stor.ses && p.stor.ses !== ses)) return; if (plats[0]) { p.kort.x = plats[0]; p.kort.y = plats[1]; }
    const b = (p.stor.besoken || []).at(-1); if (b) b[1] = nu;
    p.senast = nu; this.spara(p, nu); this.handelse(p, 'ut', [b ? Math.round((nu - b[0]) / 1000) : 0], nu); this.inne.delete(nr);
  }

  // ---------------- det som har hänt (dagbok.js) ----------------
  // något som servern själv skriver ner om en spelare
  handelse(p, sort, data, nu) {
    const { kort: k, stor: s } = p;
    this.dagbok.spara(p.nr, [[nu, sort, data, k.pengar || 0, k.hinkN || 0, (s.akv || []).length, k.x || 0, k.y || 0, ...(k.varld ? [k.varld] : [])]], nu, nu - GLOM);
  }
  // spelaren har anslutit. Var hen borta bara en kort stund fortsätter besöket.
  kom(p, nu) { const sist = this.dagbok.block(p.nr).rader.at(-1); if (sist && sist[1] === 'ut' && nu - sist[0] < PAUS) this.dagbok.angraUt(p.nr); else this.handelse(p, 'in', [], nu); }
  // spelet berättar vad som har hänt. Räknar också ihop det. Ger svaret till spelet: tiden på den sista raden
  handelser(nr, lista, nu) {
    const p = this.hamta(nr), svar = p && this.dagbok.taEmot(nr, lista, nu, nu - GLOM); if (!svar) return 0;
    if (svar.nya.length) {
      const r = p.stor.rakn ||= { fran: nu }, dagar = p.stor.dagar ||= [], d = dag(nu); if (!dagar.length || dagar.at(-1)[0] !== d) dagar.push([d, 0, 0, p.kort.level || 0]);
      const i = dagar.at(-1), plus = (k, n = 1) => { r[k] = (r[k] || 0) + n; }, pengar = (k, n, kol) => { n = hel(n); plus(k, n); i[kol] = (i[kol] || 0) + n; }, b = (p.stor.besoken || []).at(-1);
      for (const [, sort, x] of svar.nya) {
        plus(sort);
        if (sort === 'fangst' && ord(x[1])) plus('plats_' + x[1]);
        else if (sort === 'salj') pengar('salt', x[0] && x[0][5], 4); else if (sort === 'saljalla') { plus('salj', hel(x[0], 1e5)); pengar('salt', x[1], 4); }
        else if (sort === 'byte') plus('bytta', hel(x[1], 100));
        else if (sort === 'hamta') pengar('hamtat', x[0], 4); else if (sort === 'kop' || sort === 'kort') pengar('kopt', x[1], 5); else if (sort === 'biljett') pengar('kopt', x[1], 5);
        else if (sort === 'haj') { plus(x[0] === 'mork' ? 'hajmork' : x[0] === 'guld' ? 'hajguld' : 'hajvit'); if (x[0] === 'guld') plus('hajpengar', hel(x[3])); i[6] = (i[6] || 0) + 1; if (b) b[8]++; if (x[1]) { plus('hajfisk'); plus('hajvarde', hel(x[1][5])); } }
      }
      if (!this.inne.has(nr)) this.spara(p, nu);
    }
    return svar.sist;
  }
  // till dashboarden: händelserna, och det som är gjort där. f = { nr?, fore?, efter?, sorter?, orden?, antal? }, se Dagbok.las
  handelserna(f) {
    const heltal = (x, annars) => Number.isFinite(x) ? Math.round(x) : annars, nr = heltal(f.nr, 0), antal = Math.max(1, Math.min(300, heltal(f.antal, 100))), fore = heltal(f.fore, 9e15), efter = heltal(f.efter, 0);
    const sorter = Array.isArray(f.sorter) ? f.sorter.filter(ord).slice(0, 60) : null, orden = Array.isArray(f.orden) ? f.orden.filter(ord).slice(0, 2000) : null, vill = s => !sorter || sorter.includes(s);
    const senast = nr ? [this.hamta(nr)].filter(Boolean) : this.alla('SELECT nr, namn FROM spelare ORDER BY senast DESC LIMIT ?', SPELARE), vilka = senast.map(p => p.nr); if (!nr && (!sorter || sorter.some(s => s.startsWith('bott')))) vilka.push(0);
    const ut = sorter && !sorter.some(s => s !== 'admin') ? { rader: [], fore: null } : this.dagbok.las(vilka, { fore, efter, sorter, orden, antal });
    const egna = vill('admin') && !orden ? this.alla('SELECT t, spelare, text FROM logg WHERE t < ? AND t >= ?' + (nr ? ' AND spelare = ' + nr : '') + ' ORDER BY logg.nr DESC LIMIT ?', fore, efter, antal) : [];
    const grans = Math.max(ut.fore || 0, egna.length === antal ? egna.at(-1).t : 0);      // äldre än så här är inte allt med
    const alla = [...ut.rader, ...egna.map(l => [l.spelare || 0, l.t, 'admin', [l.text]])].filter(r => r[1] >= grans).sort((a, b) => b[1] - a[1]), rader = alla.slice(0, antal), har = new Set(rader.map(r => r[0]));
    return { nr, nyckel: heltal(f.nyckel, 0), rader, fore: alla.length > antal ? rader.at(-1)[1] : grans || null, namn: Object.fromEntries(senast.filter(p => har.has(p.nr)).map(p => [p.nr, p.namn])) };
  }

  // ---------------- till dashboarden ----------------
  rad(p) {
    const { kort: k, admin: a } = p;
    return { nr: p.nr, namn: p.namn, stoppat: !!k.stoppat, forst: p.forst, senast: p.senast, level: k.level, pengar: k.pengar, tid: k.tid, fiskar: k.fiskar, arter: k.arter, spo: k.spo, bat: k.bat, x: k.x, y: k.y,
      anteckning: a.anteckning || '', dold: !!a.dold, stangd: a.stangd || 0, vantar: a.gavor.length, version: k.version || null, varld: k.varld || 'norden', allaFiskar: (k.fiskar || 0) + (k.andra ? k.andra[0] : 0), allaArter: (k.arter || 0) + (k.andra ? k.andra[1] : 0), event: (k.event || []).filter(e => e.till > Date.now()) };
  }
  lista(sok, nu) {
    const s = String(sok || '').trim().toLowerCase().slice(0, 40), vad = 'SELECT nr, namn, forst, senast, kort, \'{}\' AS stor, admin FROM spelare ';
    // SQLite kan inte göra om Å, Ä och Ö till små bokstäver, så sökningen görs här
    const rader = (s ? this.alla(vad + 'ORDER BY senast DESC').filter(r => String(r.nr) === s || (r.namn + '\n' + (JSON.parse(r.admin).anteckning || '')).toLowerCase().includes(s)).slice(0, LISTA) : this.alla(vad + 'ORDER BY senast DESC LIMIT ?', LISTA));
    const antal = sedan => this.alla('SELECT COUNT(*) AS n FROM spelare WHERE senast >= ?', sedan)[0].n, idag = nu - ((nu + zon(nu)) % 864e5);
    return { sok: s, rader: rader.map(r => this.rad(this.inne.get(r.nr) || this.tolka(r))), idag: antal(idag), vecka: antal(nu - 7 * 864e5), alla: antal(0) };
  }
  detalj(nr) {
    const p = this.hamta(nr); if (!p) return null;
    const { gavor, fatt } = p.admin, { undan, ses, ...stor } = p.stor;
    return { ...p.kort, ...stor, ...this.rad(p), andraVarldar: this.undan(nr).map(({ varld, t, kort, stor }) => ({ varld, t, ...kort, ...stor })), gavor, fatt, logg: this.alla('SELECT t, text FROM logg WHERE spelare = ? ORDER BY nr DESC LIMIT 40', nr) };
  }
  // sammanställningen på sidan Statistik, av dem som har varit inne senast
  statistik() {
    const alla = this.alla('SELECT * FROM spelare ORDER BY senast DESC LIMIT ?', STATISTIK).map(r => this.inne.get(r.nr) || this.tolka(r)).filter(p => p.kort.level), vem = p => [p.nr, p.namn];
    const topp = (fn, extra = () => []) => alla.map(p => [...vem(p), fn(p), ...extra(p)]).filter(r => r[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 10), storst = (p, i) => (p.stor.idx || []).reduce((m, f) => f[i] > m[i] ? f : m, ['', 0, 0, 0]);
    const undan = this.alla('SELECT nr, varld, t, kort, stor FROM varldar ORDER BY nr DESC LIMIT ?', STATISTIK).map(v => [v.nr, JSON.parse(v.stor).idx || []]), inne = new Set(alla.map(p => p.nr));      // det från världarna som spelarna inte är i just nu
    const rakna = fn => { const m = {}; for (const p of alla) for (const x of [fn(p)].flat()) if (x) m[x] = (m[x] || 0) + 1; return m; }, dagar = {}, arter = {};
    for (const p of alla) {
      for (const [d, tid, fiskar] of p.stor.dagar || []) { const r = dagar[d] ||= [d, 0, 0, 0]; r[1]++; r[2] += tid; r[3] += fiskar; }
      for (const [id, antal] of p.stor.idx || []) { const r = arter[id] ||= [id, 0, 0]; r[1] += antal; r[2]++; }
    }
    for (const [nr, idx] of undan) if (inne.has(nr)) for (const [id, antal] of idx) { const r = arter[id] ||= [id, 0, 0]; r[1] += antal; r[2]++; }
    return {
      antal: alla.length, summa: Object.fromEntries(['tid', 'fiskar', 'pengar'].map(k => [k, alla.reduce((a, p) => a + (p.kort[k] || 0) + (k === 'fiskar' && p.kort.andra ? p.kort.andra[0] : 0), 0)])),
      topp: { level: topp(p => p.kort.level), pengar: topp(p => p.kort.pengar), fiskar: topp(p => p.kort.fiskar + (p.kort.andra ? p.kort.andra[0] : 0)), arter: topp(p => p.kort.arter + (p.kort.andra ? p.kort.andra[1] : 0)), tid: topp(p => p.kort.tid), hajar: topp(p => (p.stor.rakn || {}).hajvarde || 0), dyrast: topp(p => storst(p, 3)[3], p => [storst(p, 3)[0]]), tyngst: topp(p => storst(p, 2)[2], p => [storst(p, 2)[0]]) },
      dagar: Object.values(dagar).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 14), arter: Object.values(arter).sort((a, b) => b[1] - a[1]),
      bat: rakna(p => p.kort.bat), spo: rakna(p => p.kort.spo), bete: rakna(p => p.kort.bete), omr: rakna(p => p.kort.omr || []), varld: rakna(p => p.kort.varld || 'norden'), level: rakna(p => 'l' + Math.floor(p.kort.level / 10)),
      version: rakna(p => p.kort.version ? p.kort.version.v + ' ' + p.kort.version.nr : '-'),
      fangster: alla.slice(0, 50).flatMap(p => (p.stor.fangster || []).map(f => [...vem(p), f])).sort((a, b) => b[2][6] - a[2][6]).slice(0, 40),
    };
  }
  logg() { return this.alla('SELECT t, spelare, text FROM logg ORDER BY nr DESC LIMIT 200'); }
}
// hur långt före UTC klockan är i Sverige (ms)
function zon(t) {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(t).map(x => [x.type, +x.value]));
  return Date.UTC(d.year, d.month - 1, d.day, d.hour, d.minute, d.second) - Math.floor(t / 1000) * 1000;
}

// Det som bara en boss har: vilken, nivån (1–3, inte för en sagofisk), och område om den inte ska vara där den brukar
export const bossdel = e => ({ ...(ord(e.boss) && { boss: ord(e.boss) }), ...([1, 2, 3].includes(e.niva) && !arSaga(e.boss) && { niva: e.niva }), ...(ord(e.omrade) && { omrade: ord(e.omrade) }) });
// En värld som är vald i dashboarden, eller inget alls
const varlden = (x, krav) => { krav(x === undefined || x === null || finns(x), 'Välj en värld.'); return x ? { varld: x } : {}; };
// Kontrollerar ett liveevent från dashboarden: { event (sorten), procent, minuter, visa, start?, boss?, niva?, omrade?, varld? }. start = när det börjar (ms), annars
// genast. varld = bara där, annars i alla världar. En boss hör alltid till sin egen värld.
export function event(g, krav, langst = 43200) {
  krav(g && typeof g.event === 'string' && Object.hasOwn(EVENT, g.event), 'Välj ett event.'); const hogst = EVENT[g.event];
  krav(Number.isInteger(g.procent) && g.procent >= 1 && g.procent <= hogst, `Skriv en styrka mellan 1 och ${hogst} %.`);
  krav(Number.isInteger(g.minuter) && g.minuter >= 1 && g.minuter <= langst, 'Skriv en tid mellan 1 minut och 30 dygn.');
  krav(g.start === undefined || (Number.isFinite(g.start) && g.start > 0 && g.start < 9e15), 'Välj när eventet ska börja.');
  const boss = g.event === 'boss'; krav(!boss || arSaga(g.boss) || ALLA.some(V => V.BOSSAR.some(b => b.id === g.boss)), 'Välj en boss.'); krav(!boss || !g.omrade || omradetsVarld(g.omrade), 'Välj ett område.');
  const { varld } = { ...varlden(g.varld, krav), ...(boss && varldFor(g.boss) !== 'norden' && { varld: varldFor(g.boss) }) }; krav(!boss || !g.varld || g.varld === varldFor(g.boss), 'Den bossen finns inte i den världen.'); krav(!boss || !g.omrade || omradetsVarld(g.omrade) === varldFor(g.boss), 'Bossen och området är i olika världar.'); krav(!boss || g.niva === undefined || [1, 2, 3].includes(g.niva), 'Välj en nivå.');
  return { typ: g.event, procent: g.procent, minuter: g.minuter, visa: g.visa !== false, ...(boss && bossdel(g)), ...(varld && { varld }), ...(g.start !== undefined && { start: Math.round(g.start) }) };
}

// Kontrollerar en gåva från dashboarden. fel(villkor, text) kastar felet. varld = världen den hör till: då väntar den tills spelaren är där. Utan den kommer
// en sak, ett område eller en fisk fram i den värld där de finns, och pengar i den värld där spelaren är.
export function gava(g, krav) {
  krav(g && typeof g === 'object', 'Välj vad du vill ge.'); if (g.typ === 'event') return gavan(g, krav);
  const ut = { ...gavan(g, krav), ...varlden(g.varld, krav) }, dess = gavansVarld({ ...ut, varld: undefined }); krav(!ut.varld || !dess || ut.varld === dess, 'Det finns inte i den världen.');
  krav(ut.typ !== 'omrade' && ut.vad !== 'omrade' || omradetsVarld(ut.omrade), 'Välj ett område.');
  return ut;
}
function gavan(g, krav) {
  const n = (x, a, b, text) => { krav(Number.isInteger(x) && x >= a && x <= b, text); return x; };
  switch (g.typ) {
    case 'pengar': return { typ: 'pengar', antal: n(g.antal, 1, 1e9, 'Skriv ett belopp mellan 1 och 1 000 000 000 kronor.') };
    case 'sak': krav(ord(g.sak), 'Välj en sak.'); return { typ: 'sak', sak: g.sak };
    case 'batsak': krav(g.sak === '*' || ord(g.sak), 'Välj en sak.'); return { typ: 'batsak', sak: g.sak };      // något till båtens utseende (prototyp/batstil.js), '*' = allt
    case 'omrade': krav(ord(g.omrade), 'Välj ett område.'); return { typ: 'omrade', omrade: g.omrade };
    case 'fisk': case 'nasta': {
      krav(ord(g.sp) && ord(g.storlek) && ord(g.look) && ord(g.orig), 'Välj en fisk.'); const antal = g.antal === undefined ? 1 : n(g.antal, 1, 50, 'Skriv ett antal mellan 1 och 50.');
      const exakt = g.typ === 'nasta' && (g.kg !== undefined || g.pris !== undefined); krav(!exakt || [g.kg, g.pris].every(x => Number.isFinite(x) && x > 0), 'Skriv både vikt och värde.');      // exakt den fisken på kroken, annars slumpas vikten och värdet
      return { typ: g.typ, sp: g.sp, storlek: g.storlek, look: g.look, orig: g.orig, ...(exakt && { kg: tal(g.kg, 1e9), pris: Math.max(1, hel(g.pris, 1e12)) }), ...(antal > 1 && { antal }) };
    }
    case 'event': { const { typ, ...e } = event(g, krav); return { typ: 'event', event: typ, ...e }; }
    case 'haj': krav(['vit', 'mork', 'guld', 'ingen'].includes(g.haj), 'Välj en haj.'); return { typ: 'haj', haj: g.haj };      // nästa kast blir en haj (prototyp/haj.js). ingen = ångra
    case 'handlare': return { typ: 'handlare', till: n(g.till, 0, 4, 'Välj en nivå.') };      // fiskhandlarens nivå (prototyp/bytesregler.js)
    // nästa kast blir en sagofisk (prototyp/saga.js): en viss, slump = helst en som saknas, alla = en av varje, ingen = ångra
    case 'saga': { krav(ord(g.saga), 'Välj en sagofisk.'); const antal = g.antal === undefined ? 1 : n(g.antal, 1, 20, 'Skriv ett antal mellan 1 och 20.'); return { typ: 'saga', saga: g.saga, ...(antal > 1 && { antal }) }; }
    // tar bort något från spelaren. Utan antal eller fisk = allt. Spelet minns vad som togs, så att lamna kan ge tillbaka exakt det.
    case 'ta': {
      const ut = { typ: 'ta', vad: g.vad };
      if (g.vad === 'pengar') { if (g.antal !== undefined) ut.antal = n(g.antal, 1, 1e15, 'Skriv hur många kronor som ska tas bort.'); }
      else if (g.vad === 'sak') { krav(ord(g.sak), 'Välj en sak.'); ut.sak = g.sak; }
      else if (g.vad === 'omrade') { krav(ord(g.omrade), 'Välj ett område.'); ut.omrade = g.omrade; }
      else { krav(g.vad === 'hink' || g.vad === 'akv', 'Välj vad du vill ta bort.'); const f = g.fisk; if (f !== undefined) { krav(Array.isArray(f) && f.length === 6 && f.slice(0, 4).every(ord) && f.slice(4).every(Number.isFinite), 'Välj en fisk.'); ut.fisk = f; } }
      return ut;
    }
    // exakt en viss fisk, till exempel den som hajen tog. till = 'akv' eller 'hink'
    case 'ater': {
      const f = g.fisk; krav(Array.isArray(f) && f.length >= 6 && f.slice(0, 4).every(ord) && f.slice(4, 6).every(x => Number.isFinite(x) && x > 0), 'Välj en fisk.');
      return { typ: 'ater', fisk: [...f.slice(0, 4), tal(f[4], 1e9), hel(f[5], 1e12)], till: g.till === 'akv' ? 'akv' : 'hink', ...(ord(g.boss) && { boss: g.boss, ...([2, 3].includes(g.niva) && { niva: g.niva }) }) };
    }
    case 'satt': return { typ: 'satt', antal: n(g.antal, 0, 1e12, 'Skriv ett belopp mellan 0 och 1 000 000 000 000 kronor.') };
    case 'xp': return g.level !== undefined ? { typ: 'xp', level: n(g.level, 2, 200, 'Skriv en level mellan 2 och 200.') } : { typ: 'xp', antal: n(g.antal, 1, 1e7, 'Skriv ett antal mellan 1 och 10 000 000.') };
    case 'nollstall': return { typ: 'nollstall', namn: g.namn !== false };      // allt börjar om från noll (prototyp/sparning.js). namn: false = också ett nytt namn
    case 'aterta': return { typ: 'aterta' };      // spelet som las undan då kommer tillbaka
    case 'rensa': return { typ: 'rensa' };
    case 'lamna': krav(ord(g.av), 'Välj vad du vill ge tillbaka.'); return { typ: 'lamna', av: g.av };
    case 'avsluta': krav(g.event === '*' || ord(g.event), 'Välj ett event.'); return { typ: 'avsluta', event: g.event };
    case 'tur': case 'rea': return { typ: g.typ, procent: n(g.procent, 1, g.typ === 'rea' ? 90 : 500, g.typ === 'rea' ? 'Skriv en rabatt mellan 1 och 90 %.' : 'Skriv mellan 1 och 500 % extra tur.'), minuter: n(g.minuter, 1, 10080, 'Skriv en tid mellan 1 minut och 7 dygn.') };
    case 'flytta': { const { B, H } = VARLDAR[finns(g.varld) ? g.varld : 'norden']; return { typ: 'flytta', x: n(g.x, 0, B, 'Välj en plats på kartan.'), y: n(g.y, 0, H, 'Välj en plats på kartan.') }; }
    // skeppsbiljetten till en annan värld (prototyp/resa.js). Spelaren kan åka dit från vilken brygga som helst
    case 'biljett': krav(finns(g.till) && g.till !== 'norden', 'Välj en värld.'); return { typ: 'biljett', till: g.till };
    case 'omladdning': return { typ: 'omladdning' };
    case 'namn': { const namn = rentNamn(g.namn); krav(namn !== RESERV, 'Det namnet går inte att använda.'); return { typ: 'namn', namn }; }
  }
  krav(false, 'Den gåvan finns inte.');
}
export const MAX_GAVOR = GAVOR;
