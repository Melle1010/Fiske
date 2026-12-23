// ================= DAGBOKEN: allt som har hänt för varje spelare =================
// Spelet skriver ner det som händer (prototyp/dagbok.js) och skickar det hit. Servern lägger själv till när spelaren kom in och gick.
// En rad: [tid, sort, uppgifter, pengar efteråt, fiskar i hinken, i akvariet, x, y], och sist världens id om det inte hände i Norden (varldar.js).
// Spelare 0 är bottarna, i alla världar.
// Gratisnivån räknar varje skriven rad i databasen (100 000 per dygn), så händelserna ligger många i samma rad: ett block per spelare
// fylls på tills det är fullt, och sedan börjar nästa. Kolumnen sorter säger vad som finns i blocket, så att en sökning kan hoppa över de andra.
import { rentNamn } from './namn.js';
import { finns } from './varldar.js';

const PER_BLOCK = 150, TECKEN = 40000;      // så stort blir ett block
const BLOCK = 400;                          // så många block sparas för varje spelare (ungefär 60 000 händelser)
const STORST = 2e9;                         // blir databasen större än så här (byte) tas de äldsta blocken bort. Gratisnivån har 5 GB
const LAS = 300;                            // så många block läses som mest för en fråga från dashboarden
const SPELARE = 80;                         // loggen för alla visar dem som var inne senast

const ord = x => typeof x === 'string' && /^[a-z0-9_-]{1,40}$/.test(x) ? x : '';
const tal = (x, max = 1e15) => Number.isFinite(x) ? Math.round(Math.max(-max, Math.min(max, x)) * 1000) / 1000 : 0;
// det som spelet har skrivit: bara tal, korta texter och listor, högst fyra nivåer
function ren(x, djup = 4) {
  if (typeof x === 'number') return tal(x);
  if (typeof x === 'string') return x.replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e]/g, ' ').slice(0, 160);
  if (typeof x === 'boolean') return x ? 1 : 0;
  if (!x || typeof x !== 'object' || !djup) return null;
  if (Array.isArray(x)) return x.slice(0, 130).map(y => ren(y, djup - 1));
  return Object.fromEntries(Object.entries(x).slice(0, 20).filter(([k]) => /^[a-zA-Z0-9]{1,20}$/.test(k)).map(([k, v]) => [k, ren(v, djup - 1)]));
}
function tolka(r, nu) {
  if (!Array.isArray(r) || !Number.isFinite(r[0]) || !ord(r[1]) || !Array.isArray(r[2])) return null;
  const t = Math.round(r[0]), data = ren(r[2]);
  return [t > 1.7e12 && t < nu + 864e5 ? t : nu, r[1], r[1] === 'namn' ? data.map(n => rentNamn(n)) : data, ...[3, 4, 5, 6, 7].map(i => Math.round(tal(r[i]))), ...(finns(r[8]) && r[8] !== 'norden' ? [r[8]] : [])];
}
const nyckel = r => r[0] + r[1];              // tiden och sorten: så känns en rad igen
const sorterna = rader => ',' + [...new Set(rader.map(r => r[1]))].join() + ',';

export class Dagbok {
  constructor(sql) {
    this.sql = sql; this.sista = new Map();      // spelarens nr -> det senaste blocket { del, rader, tider }
    sql.exec('CREATE TABLE IF NOT EXISTS dagbok (nr INTEGER NOT NULL, del INTEGER NOT NULL, fran INTEGER NOT NULL, till INTEGER NOT NULL, sorter TEXT NOT NULL, rader TEXT NOT NULL, PRIMARY KEY (nr, del)) WITHOUT ROWID');
  }
  alla(fraga, ...v) { return this.sql.exec(fraga, ...v).toArray(); }
  block(nr) {
    let b = this.sista.get(nr); if (b) return b;
    const [a, forra] = this.alla('SELECT del, rader FROM dagbok WHERE nr = ? ORDER BY del DESC LIMIT 2', nr), rader = a ? JSON.parse(a.rader) : [];
    b = { del: a ? a.del : 0, finns: !!a, rader, tecken: a ? a.rader.length : 0, tider: new Set([...(forra ? JSON.parse(forra.rader) : []), ...rader].map(nyckel)) };
    if (this.sista.size > 300) this.sista.clear(); this.sista.set(nr, b); return b;
  }
  // Sparar rader. En rad som redan finns hoppas över (spelet skickar igen när svaret inte kom fram). Ger de nya raderna.
  spara(nr, rader, nu, aldst) {
    let b = this.block(nr); const nya = rader.filter(r => !b.tider.has(nyckel(r)) && b.tider.add(nyckel(r))); if (!nya.length) return nya;
    if (b.rader.length >= PER_BLOCK || b.tecken > TECKEN) {
      b = { del: b.del + 1, finns: false, rader: [], tecken: 0, tider: new Set([...b.rader, ...nya].map(nyckel)) }; this.sista.set(nr, b);
      this.sql.exec('DELETE FROM dagbok WHERE nr = ? AND (del <= ? OR till < ?)', nr, b.del - BLOCK, aldst);
      if (this.sql.databaseSize > STORST) this.sql.exec('DELETE FROM dagbok WHERE (nr, del) IN (SELECT nr, del FROM dagbok ORDER BY till LIMIT 200)');
    }
    b.rader.push(...nya); this.skriv(nr, b); return nya;
  }
  skriv(nr, b) {
    const t = b.rader.map(r => r[0]), text = JSON.stringify(b.rader), varden = [Math.min(...t), Math.max(...t), sorterna(b.rader), text]; b.tecken = text.length;
    if (b.finns) this.sql.exec('UPDATE dagbok SET fran = ?, till = ?, sorter = ?, rader = ? WHERE nr = ? AND del = ?', ...varden, nr, b.del);
    else this.sql.exec('INSERT INTO dagbok (fran, till, sorter, rader, nr, del) VALUES (?, ?, ?, ?, ?, ?)', ...varden, nr, b.del);
    b.finns = true;
  }
  // från spelet. Ger { sist: tiden på den sista raden (svaret till spelet), nya }
  taEmot(nr, lista, nu, aldst) {
    if (!Array.isArray(lista) || !lista.length) return null;
    const rader = lista.slice(0, 150).map(r => tolka(r, nu)).filter(Boolean), sista = lista.at(-1);
    return { sist: Array.isArray(sista) && Number.isFinite(sista[0]) ? sista[0] : 0, nya: rader.length ? this.spara(nr, rader, nu, aldst) : [] };
  }
  // nätet blinkade bara till: tar bort raden om att spelaren gick, om den är sist
  angraUt(nr) { const b = this.block(nr); if (b.rader.length > 1 && b.rader.at(-1)[1] === 'ut') { b.rader.pop(); this.skriv(nr, b); } }
  glom(nr) { this.sista.delete(nr); this.sql.exec('DELETE FROM dagbok WHERE nr = ?', nr); }

  // ---------------- till dashboarden ----------------
  // De senaste händelserna före tiden fore, nyast först: { rader: [[nr, ...rad]], fore }. fore = därifrån nästa fråga fortsätter, null = det finns inget mer.
  // nr = spelarna. sorter = bara de sorterna, orden = bara rader där något av orden finns med (arter, båtar …)
  las(nr, { fore = Infinity, efter = 0, sorter = null, orden = null, antal = 100 }) {
    const vill = sorter && new Set(sorter), ut = []; let last = 0, slut = null;
    const citat = orden && new Set(orden.map(o => `"${o}"`)), har = text => (text.match(/"(?:[^"\\]|\\.)*"/g) || []).some(x => citat.has(x));      // orden kan vara över tusen: en bokstav passar på många arter i fem världar
    const villkor = sorter ? ' AND (' + sorter.map(() => 'instr(sorter, ?) > 0').join(' OR ') + ')' : '';
    const nasta = (n, del) => this.alla('SELECT * FROM dagbok WHERE nr = ? AND del < ? AND fran < ? AND till >= ?' + villkor + ' ORDER BY del DESC LIMIT 1', n, del, Math.min(fore, 9e15), efter, ...(sorter || []).map(s => `,${s},`))[0];
    let koer = nr.map(n => nasta(n, 1e9)).filter(Boolean);      // nästa block för varje spelare, det nyaste läses först
    while (koer.length) {
      const b = koer.reduce((m, x) => x.till > m.till ? x : m);
      if (ut.length >= antal) { ut.sort((x, y) => y[1] - x[1]); if (ut[antal - 1][1] > b.till) break; }
      if (++last > LAS) { slut = Math.min(fore, b.till + 1); break; }
      if (!citat || har(b.rader))
        for (const r of JSON.parse(b.rader)) if (r[0] < fore && r[0] >= efter && (!vill || vill.has(r[1])) && (!citat || har(JSON.stringify(r[2])))) ut.push([b.nr, ...r]);
      const n = nasta(b.nr, b.del); koer = koer.filter(x => x !== b); if (n) koer.push(n);
    }
    ut.sort((x, y) => y[1] - x[1]);
    // slut är satt när det blev för mycket att läsa: då är bara det som är nyare än slut säkert komplett
    const klara = slut === null ? ut : ut.filter(r => r[1] >= slut), rader = klara.slice(0, antal);
    return { rader: rader.map(r => r[2] === 'lager' ? [...r.slice(0, 3), [], ...r.slice(4)] : r), fore: klara.length > antal ? rader.at(-1)[1] : slut !== null ? slut : koer.length ? rader.at(-1)[1] : null };
  }
  // Hur hinken, akvariet och utrustningen såg ut vid tiden t: från det senaste som skrevs ner i sin helhet, och det som har hänt efter det
  vid(nr, t) {
    let rader = [], start = null;
    for (const b of this.alla('SELECT rader FROM dagbok WHERE nr = ? AND fran <= ? ORDER BY del DESC LIMIT 12', nr, t)) {
      rader = [...JSON.parse(b.rader).filter(r => r[0] <= t), ...rader]; const i = rader.findLastIndex(r => r[1] === 'lager'); if (i >= 0) { start = rader[i][2][0]; rader = rader.slice(i); break; }
    }
    if (!start) return null;
    const hink = new Map(start.hink.map(f => [f[6], f])), akv = new Map(start.akv.map(f => [f[6], f])), utr = [...start.utr], omr = new Set(start.omr); let fler = start.fler, level = start.level, sist = rader[0];
    for (const r of rader.slice(1)) {
      const [, sort, d] = r, f = d[0]; sist = r;
      if (sort === 'behall' || sort === 'fick') hink.set(f[6], f);
      else if (sort === 'salj') hink.delete(f[6]);
      else if (sort === 'byte') { for (const x of d[4] || []) hink.delete(x[6]); hink.set(f[6], f); }      // fiskhandlaren tog d[4] och gav f
      else if (sort === 'saljalla') { hink.clear(); fler = [0, 0]; }
      else if (sort === 'tillakv') { hink.delete(f[6]); akv.set(f[6], f); }
      else if (sort === 'franakv') { akv.delete(f[6]); hink.set(f[6], f); }
      else if (sort === 'haj' && d[1]) akv.delete(d[1][6]);
      else if (sort === 'kop') utr.push(f); else if (sort === 'kort') omr.add(f); else if (sort === 'level') level = d[1];
    }
    return { nr, t, sist: sist[0], pengar: sist[3], hinkN: sist[4], hink: [...hink.values()], fler, akv: [...akv.values()], utr, omr: [...omr], level };
  }
}
export { SPELARE };
