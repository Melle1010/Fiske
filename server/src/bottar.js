// ================= BOTTARNA =================
// Femton båtar i varje värld som servern kör. Tio av dem är inne så länge minst en riktig spelare är inne i just den världen: när en loggar ut loggar
// en annan in. Är ingen riktig spelare där räknas ingenting och servern får sova.
// När någon kommer in igen räknas det ut hur långt de har kommit under tiden, som om de hade spelat i pass på ungefär
// 20 minuter, sammanlagt cirka 3 timmar per dygn. Level, båt och öppna områden följer av hur många timmar de har spelat.
// Fisket är bara en tidtabell som ser ut som fiske för andra. Rutterna är ritade i förväg (rutter.js), så ingen karta behövs här.
// Dyker det upp en guld- eller diamantplats i närheten åker de dit och fiskar upp den, precis som en spelare. Det tar inget från
// spelarna, som har sina egna fångster där (platser.js). Är en boss framme (bossar.js) åker de dit på samma sätt, var de än är.
// Bottarna reagerar aldrig på vad spelarna gör. Därför kan film.js räkna ut en minut i förväg, och därför har de en egen slump (fro) som sparas:
// samma början ger alltid samma minut.
import { NORDEN, perVarld } from './varldar.js';
import { BOTTAR } from './botterna.js';
import { platsFor } from './bossar.js';
import { bottstil, smaker } from './bottstil.js';

export const VISA_BOTT = false;          // true = namnrutan i spelet visar "Bott" före leveln. Ska inte visas (Melvin 2026-12-22).
const OMGANG = { norden: 2 };        // höj för att låta alla bottar i en värld börja om från start (1 för de andra världarna)
export const INNE = 10;           // så många är inne samtidigt, om Melvin inte har valt något annat i dashboarden (skotsel.js)
export const PASSTID = [12, 40];         // så här många minuter är en bott inne innan den loggar ut och en annan loggar in
export const LEVEL_MAX = 999;     // den högsta leveln som servern visar för någon (index.js)
export const KLART = NORDEN.KLART, BATTYPER = NORDEN.BATAR.map(b => b[0]);      // Nordens, för testerna

const PASS = 20 / 60;                                    // ett pass är 20 minuter
export const DYGN = 3;                                   // timmar per dygn, om Melvin inte har valt något annat i dashboarden
const ORK = 3;                    // är någon alltid inne går det långsammare framåt när en bott har spelat så här många timmar i sträck
const HEMMA = [8, 30];            // så många minuter håller den sig i samma område innan den kanske åker till ett annat
const KORT = 15 * 60e3;           // har ingen varit inne på kortare tid än så här fortsätter de där de var
const STEG = .1, VMAX = 190, SVANG = 2.6;                // samma fart och svängar som prototyp/bat.js
const FEL = 45, LIV = 4000;       // samma regler som prototyp/online.js för när de andra behöver ett nytt besked

// Bottarnas karta över en värld: P = fiskeställena och rutterna mellan dem, vag = 'x,y' för en guld- eller diamantplats -> numren på fiskeställena som det går
// att åka rakt dit från, har = områdena som har fiskeställen (bitar), nya = nya rutter: gamla sparade platser gäller inte längre
const karta = perVarld(V => {
  const P = V.PLATSER.split(' ').filter(Boolean).map(t => { const [x, y, omr] = t.split(',').map(Number); return { x: x * 5, y: y * 5, omr, till: [] }; });
  for (const r of V.RUTTER) {
    const [huvud, ...pts] = r.trim().split(' '), [a, b, omr] = huvud.split(',').map(Number), p = pts.map(t => t.split(',').map(n => n * 5));
    P[a].till.push({ nod: b, omr, p }); P[b].till.push({ nod: a, omr, p: [...p].reverse() });
  }
  const vag = new Map(V.ZONER.flatMap((z, i) => { const v = (V.VAGAR[i] || '').split(' '); return z.split(' ').map((q, j) => [q.split(',').slice(1, 3).join(), !v[j] || v[j] === '-' ? [] : v[j].split('/').map(Number)]); }));
  return { P, vag, har: P.reduce((s, p) => s | 1 << p.omr, 0), nya: V.PLATSER.length + '.' + V.RUTTER.join().length };
});
const SER = 3300, LANGST = 4500;  // så nära (rakt och längs rutten) ska platsen vara för att en bott ska åka dit, ungefär det som syns på en skärm
const BREDVID = [80, 140];         // så långt från mitten av platsen lägger den sig (verktyg/platser.mjs kollar att det finns rum)
const LUST = .85;                 // chansen att den bryr sig om en plats som den ser, eller ett område som den just har låst upp
const DELAR = { guld: 1, diamant: 2 };       // så många bottar får vara på samma plats, så att de inte samlas i klunga
const VID_BOSS = 3;                // så många bottar får vara vid bossen samtidigt
const BOSS_DROJ = 60, SAGA_DROJ = 4;         // de märker bossen vid olika tid, som mest så här många minuter efter att den har kommit eller de har loggat in. En sagofisk är bara kvar i 10 minuter
const KAMP = [35, 70], KAMP_NIVA = { 0: .5, 1: 1, 2: 1.5, 3: 2.2 }, FORSOK = [2, 4];         // sekunder den kämpar varje gång (gånger KAMP_NIVA för bossens nivå, 0 är en sagofisk), och hur många gånger innan den är uppe

// bottarnas egen slump. fro = talet som den har kommit till. Varje Bottar tar över den medan den räknar (med)
let fro = 1;
const slump = () => { fro = fro + 0x6d2b79f5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// måste båten vända tvärt i (x, y) om den kommer från a och ska mot (mx, my)?
const arTvart = (a, x, y, mx, my) => (x - a[0]) * (mx - x) + (y - a[1]) * (my - y) <= .2 * Math.hypot(x - a[0], y - a[1]) * Math.hypot(mx - x, my - y);
const mellan = (a, b) => a + slump() * (b - a);
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
// Hur långt man har kommit i världen V efter h timmar där. fore = xp som botten redan hade med sig dit från de andra världarna: leveln följer med
export const xpVid = (h, V = NORDEN, fore = 0) => { const { XP } = V; for (let i = 1; i < XP.length; i++) if (h < XP[i][0]) { const [a, x] = XP[i - 1], [b, y] = XP[i]; return fore + x + (y - x) * (h - a) / (b - a); } return fore + XP[XP.length - 1][1] + (h - XP[XP.length - 1][0]) * V.XP_SEN; };
const niva = xp => Math.floor((1 + Math.sqrt(1 + xp * 4 / 25)) / 2);   // samma formel som prototyp/profil.js
export const xpFor = level => 25 * level * (level - 1);
export const levelVid = (h, V, fore) => niva(xpVid(h, V, fore));
export const timVid = (level, V, fore) => { let a = 0, b = 5000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (levelVid(m, V, fore) >= level) b = m; else a = m; } return level > levelVid(0, V, fore) ? b : 0; };
export const oppnaVid = (h, V = NORDEN) => V.OPPNA.reduce((s, t, i) => h >= t ? s | 1 << i : s, 0);
const nyast = ok => 31 - Math.clz32(ok);              // området som låstes upp senast
// timmarna efter h timmars spel till
export const framat = (B, tim, h, V) => Math.max(tim, Math.min(tim + h * B.takt, B.hogst ? timVid(B.hogst + 1, V, B.fore) - 1e-6 : Infinity));
const vila = (ork, ms, dygn) => Math.min(ORK, ork + ms / 36e5 * dygn / 24);
const batVid = (h, V) => V.BATAR.filter(b => h >= b[1]).pop();
const batFor = (b, V) => b.B.bat || batVid(b.tim, V)[0];
const fartFor = (id, V) => V.BATAR.find(b => b[0] === id) || V.BATAR[0];      // [id, timmar, fart, broms]
// Alla bottar i världen, med ändringarna från dashboarden: bottar = { id: det som är ändrat }, egna = nya bottar
// smak = hur botten vill ha sin båt (bottstil.js)
export const bottlista = ({ bottar = {}, egna = [] } = {}, V = NORDEN) => { const smak = smaker(egna); return [...BOTTAR[V.id], ...egna].map(B => ({ ...B, ...bottar[B.id], smak: smak[B.id] || B.id })).map(B => ({ fore: Math.round(V.FORE[0] * (B.mer || 1)), ...B })).filter(B => !B.borta); };
function valj(lista, vikt) {
  const v = lista.map(vikt); let r = slump() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) if ((r -= v[i]) <= 0) return lista[i];
  return lista[lista.length - 1];
}

export class Bottar {
  // sparat = det som spara() gav förra gången, eller null första gången. val = det som är valt i dashboarden (skotsel.js),
  // forst = id på en bott som ska vara inne direkt, sist = id på en som inte ska det
  constructor(sparat, nu, val = {}, forst = null, sist = null, V = NORDEN) {
    this.V = V; this.k = karta(V); this.fro = sparat && nu - sparat.t < KORT && sparat.fro || Math.random() * 2 ** 32 | 0; this.lista = [];
    this.med(() => this.borja(sparat, nu, val, forst, sist));
  }
  // kör fn med bottarnas egen slump, som fortsätter där den var
  med(fn) { fro = this.fro; try { return fn(); } finally { this.fro = fro; } }
  borja(sparat, nu, val, forst, sist) {
    const { V } = this, { P } = this.k;
    this.pass = val.pass || PASSTID; const dygn = this.dygn = val.dygn ?? DYGN;
    if (sparat && sparat.omgang !== (OMGANG[V.id] || 1)) sparat = null;
    const fore = sparat ? Math.max(0, nu - sparat.t) : 0, samma = sparat && sparat.version === this.k.nya && fore < KORT;
    this.t = samma ? sparat.t : nu;
    this.lista = bottlista(val, V).map(B => {
      const s = sparat && sparat.b[B.id];
      let tim = s ? s.tim : B.start;
      if (s && fore >= KORT) {                     // passen den hade hunnit med medan ingen riktig spelare var inne
        const pass = Math.floor(fore / 864e5 * dygn / PASS * mellan(.75, 1.25) + slump() * (dygn > 0));
        tim = framat(B, tim, pass * PASS, V);
      }
      const b = { B, id: B.id, bott: VISA_BOTT, namn: B.namn, tim, ork: s ? vila(s.ork, fore, dygn) : ORK, level: levelVid(tim, V, B.fore), nyttNamn: true, andrad: true, t: 0 };
      b.sim = samma && s && s.sim ? s.sim : null;
      b.inne = !!(b.sim && s.inne && !B.av); b.ut = b.sim ? s.ut : 0;      // ut = när den loggar ut, eller när den loggade ut
      if (b.sim && [b.sim.nod, b.sim.fran].some(n => !(oppnaVid(tim, V) >> P[n].omr & 1))) b.sim = null;      // området är inte öppet längre (lägre level): börja någon annanstans
      return b;
    });
    for (const b of this.lista) if (!b.sim) b.sim = this.nystart(b);
    for (const b of this.lista) {
      if (b.sim.lage !== 'aker' || b.B.bat) b.sim.bat = batFor(b, this.V);
      b.bat = b.sim.bat; this.beskriv(b, nu);
    }
    // vilka som är inne från början. De har varit inne olika länge redan, så att de inte byts samtidigt.
    this.bytT = samma && sparat.bytT || nu + mellan(20, 90) * 1000;
    const kan = this.lista.filter(b => !b.B.av), antal = Math.min(val.inne ?? INNE, kan.length);
    const f = kan.find(b => b.id === forst); if (f && antal && !f.inne) { f.inne = true; f.ut = nu + mellan(...this.pass) * 60e3; }
    for (let inne = kan.filter(b => b.inne && b !== f); inne.length + (f && f.inne ? 1 : 0) > antal;) { const b = inne.pop(); b.inne = false; b.ut = nu; }
    for (let ute = kan.filter(b => !b.inne); kan.length - ute.length < antal;) { const b = valj(ute, b => b.id === sist && ute.length > 1 ? 0 : 1); ute.splice(ute.indexOf(b), 1); b.inne = true; b.ut = nu + mellan(1, this.pass[1]) * 60e3; }
  }
  spara() { return { omgang: OMGANG[this.V.id] || 1, version: this.k.nya, t: this.t, fro: this.fro, bytT: this.bytT, b: Object.fromEntries(this.lista.map(b => [b.id, { tim: b.tim, ork: b.ork, inne: b.inne, ut: b.ut, sim: b.sim }])) }; }

  oppna(b) { return oppnaVid(b.tim, this.V) & this.k.har; }      // områdena som botten har öppnat och kan åka till, som bitar
  fart(b) { return VMAX * fartFor(batFor(b, this.V), this.V)[2]; }
  // en slumpad punkt inom r från fiskestället, så att de inte alltid åker och stannar exakt likadant
  runt(nod, r) { const p = this.k.P[nod], a = mellan(0, 6.283), d = r * Math.sqrt(slump()); return [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d]; }

  // andra bottar som är på eller på väg till platsen
  upptagen(nod, b) { return this.lista.some(a => a !== b && a.inne && a.sim && (a.sim.nod === nod || a.sim.fran === nod)); }
  nystart(b, vid = null) {
    const { P } = this.k, hem = vid === null ? this.valjHem(b) : P[vid].omr, har = P.map((_, i) => i).filter(i => P[i].omr === hem), fria = har.filter(i => !this.lista.some(a => a.sim && a.sim.nod === i));
    const nod = vid ?? valj(fria.length ? fria : har, () => 1);
    const [x, y] = this.runt(nod, 150);
    return { hem, hemTill: this.t + mellan(...HEMMA) * 60e3, nyast: nyast(this.oppna(b)), nod, fran: nod, forra: [], x, y, h: mellan(-3.1, 3.1), v: 0, f: 0, bat: batFor(b, this.V), lage: 'vila', kvar: mellan(0, 20), kast: this.kast(b), sida: 1, p: null, i: 0 };
  }
  // flyttar en bott till stället närmast (x, y) i områdena den har öppnat
  flytta(id, x, y) { this.med(() => this.stall(this.lista.find(b => b.id === id), x, y)); }
  stall(b, x, y) {
    const { P } = this.k, ok = this.oppna(b); let nod = -1, bast = 1e12;
    P.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (ok >> p.omr & 1 && d < bast) { bast = d; nod = i; } });
    b.sim = this.nystart(b, nod); b.bat = b.sim.bat; this.beskriv(b, this.t);
  }
  kast(b) { return Math.round(mellan(...b.B.kast)); }
  // Området den ska hålla till i ett tag: helst ett den gillar eller det som den låste upp senast, där fiskarna är värda mest.
  // Är det redan flera bottar där lockar det mindre, mest i de små sjöarna.
  valjHem(b) {
    const { P } = this.k, ok = this.oppna(b), ny = nyast(ok);
    return valj(this.V.OPPNA.map((_, o) => o).filter(o => ok & 1 << o), o => (1 + 3 * b.B.gillar.includes(o) + (o === ny ? b.tim < this.V.KLART ? 5 : 2 : 0)) / (1 + 3 * this.lista.filter(a => a !== b && a.inne && a.sim && a.sim.hem === o).length / P.filter(p => p.omr === o).length));
  }

  // Finns det en guld- eller diamantplats i närheten åker den dit (sant). Den bestämmer sig en gång för varje plats (sett).
  tillPlats(b) {
    const { P, vag } = this.k, s = b.sim, ok = this.oppna(b), sett = s.sett || [];
    let bast = null;
    for (const g of this.platser) {
      if (g.till < this.t || Math.hypot(g.x - s.x, g.y - s.y) > SER || sett.includes(g.id) || (bast && bast.g.typ === 'diamant' && g.typ !== 'diamant')) continue;
      if (this.lista.filter(a => a !== b && a.inne && a.sim.plats && a.sim.plats.id === g.id).length >= DELAR[g.typ]) continue;
      // kortaste vägen: rakt dit från stället den är på, eller förbi ett eller två andra ställen
      const leta = (nod, p, langd, hopp) => {
        const { x, y } = P[nod], fri = !hopp && !s.plats, tvart = (mx, my) => !fri && arTvart(p[p.length - 1], x, y, mx, my);
        if (vag.get(g.x + ',' + g.y)?.includes(nod) && !tvart(g.x, g.y)) {
          const l = langd + Math.hypot(g.x - x, g.y - y);
          if (l < LANGST && (!bast || g.typ !== bast.g.typ || l < bast.l)) bast = { g, nod, l, p: fri ? [...p] : [...p, this.runt(nod, 50)] };
        }
        if (hopp < 2) for (const r of P[nod].till) {
          const m = r.p[0] || [P[r.nod].x, P[r.nod].y]; if (r.omr & ~ok || tvart(...m)) continue;
          let l = langd, a = [x, y]; for (const q of [...r.p, [P[r.nod].x, P[r.nod].y]]) { l += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; }
          if (l < LANGST) leta(r.nod, [...p, ...(fri ? [] : [this.runt(nod, 50)]), ...r.p], l, hopp + 1);
        }
      };
      if (s.plats) leta(s.nod, [[s.x, s.y]], Math.hypot(P[s.nod].x - s.x, P[s.nod].y - s.y), 0); else leta(s.nod, [[P[s.nod].x, P[s.nod].y]], 0, 0);
    }
    if (!bast) return false;
    const { g, nod, l, p } = bast, fart = this.fart(b);
    s.sett = [...sett, g.id].slice(-8);
    if (slump() > LUST || this.t + (l / fart / .75 + 8) * 1000 > g.till) return false;       // hinner den inte fram bryr den sig inte
    // den lägger sig en bit från mitten åt något håll längs stranden. Är en annan bott redan där blir det på andra sidan
    const a = this.lista.find(a => a !== b && a.inne && a.sim.plats && a.sim.plats.id === g.id), u = [Math.cos(g.v), Math.sin(g.v)];
    const d = mellan(...BREDVID) * (a ? (a.sim.plats.mx - g.x) * u[0] + (a.sim.plats.my - g.y) * u[1] > 0 ? -1 : 1 : slump() < .5 ? -1 : 1), mal = [g.x + u[0] * d, g.y + u[1] * d];
    this.ivag(b, nod, p, [g.x, g.y], mal, { id: g.id, antal: g.antal, mx: mal[0], my: mal[1] });
    return true;
  }
  // Är en boss framme åker den dit (sant), var den än är. Den fångar varje boss högst en gång, precis som en spelare.
  tillBoss(b) {
    const { P } = this.k, s = b.sim, klara = s.klara || [], boss = this.bossar.find(q => q.slut > this.t && !klara.includes(q.fro)); if (!boss) return false;
    const klar = () => { s.klara = [...klara, boss.fro].slice(-6); s.boss = null; return false; };      // den bryr sig inte om den bossen (längre)
    if (!s.boss || s.boss.fro !== boss.fro) { if (slump() > LUST) return klar(); s.boss = { fro: boss.fro, nar: this.t + mellan(0, boss.niva ? BOSS_DROJ : SAGA_DROJ) * 60e3 }; }
    if (this.t < s.boss.nar) return false;
    const g = platsFor(boss, this.oppna(b), this.V), dar = this.lista.filter(a => a !== b && a.inne && a.sim.plats && a.sim.plats.id === g.id).map(a => a.sim.plats);
    if (dar.length >= VID_BOSS) return false;                            // den kommer när någon av de andra har åkt
    const v = this.vagTill(b, g), antal = Math.round(mellan(...FORSOK));
    if (!v || this.t + (v.l / this.fart(b) / .75 + antal * (KAMP[1] * KAMP_NIVA[boss.niva] + 20)) * 1000 > g.slut) return klar();       // hinner den inte bryr den sig inte
    if (v.stopp) { this.ivag(b, v.stopp.nod, v.stopp.p, [P[v.stopp.nod].x, P[v.stopp.nod].y], this.runt(v.stopp.nod, 150)); return true; }
    // en bit från bossen, åt det håll där det är längst till de andra
    let mal = null, bast = -1;
    for (let i = 0; i < 12; i++) {
      const a = mellan(-3.1, 3.1), d = mellan(270, 330), m = [g.x + Math.cos(a) * d, g.y + Math.sin(a) * d], fri = Math.min(1e9, ...dar.map(q => Math.hypot(q.mx - m[0], q.my - m[1])));
      if (fri > bast) { bast = fri; mal = m; }
    }
    this.ivag(b, v.nod, v.p, [g.x, g.y], mal, { id: g.id, antal, mx: mal[0], my: mal[1], boss: true, ork: KAMP_NIVA[boss.niva] });
    klar(); return true;
  }
  // Kortaste vägen genom öppna områden till ett ställe som det går att åka rakt till g från: { nod, p, l, stopp } eller null.
  // Är g numret på ett ställe går vägen dit i stället.
  // stopp = det första stället där den måste vända tvärt. Dit åker den först och stannar, och sedan letar den igen.
  vagTill(b, g) {
    const { P } = this.k, s = b.sim, ok = this.oppna(b), klara = new Set(), borjan = [s.plats ? [s.x, s.y] : [P[s.nod].x, P[s.nod].y]];
    const ko = [{ nod: s.nod, l: s.plats ? Math.hypot(P[s.nod].x - s.x, P[s.nod].y - s.y) : 0, a: s.plats ? borjan[0] : null, p: borjan }];      // a = punkten den kommer ifrån
    while (ko.length) {
      const v = ko.splice(ko.reduce((m, k, i) => k.l < ko[m].l ? i : m, 0), 1)[0]; if (v.framme) return v;
      if (v.nod === g) return v;
      const id = v.nod + ' ' + v.fran, { x, y } = P[v.nod], p = v.a ? [...v.p, this.runt(v.nod, 50)] : v.p; if (klara.has(id)) continue; klara.add(id);
      const till = (q, l, mer) => { const tvart = v.a && arTvart(v.a, x, y, ...q); ko.push({ ...mer, l: v.l + l + (tvart ? 1200 : 0), stopp: v.stopp || (tvart ? { nod: v.nod, p: v.p } : null) }); };
      if (g.noder && g.noder.includes(v.nod)) till([g.x, g.y], Math.hypot(g.x - x, g.y - y), { framme: true, nod: v.nod, p });
      for (const r of P[v.nod].till) {
        if (r.omr & ~ok) continue; const q = [...r.p, [P[r.nod].x, P[r.nod].y]];
        let l = 0, a = [x, y]; for (const n of q) { l += Math.hypot(n[0] - a[0], n[1] - a[1]); a = n; }
        till(q[0], l, { nod: r.nod, fran: v.nod, a: r.p[r.p.length - 1] || [x, y], p: [...p, ...r.p] });
      }
    }
    return null;
  }
  // startar resan längs p till stället vid q. Den följer rutten ända tills det är en liten bit kvar och stannar vid mal.
  ivag(b, nod, p, q, mal, plats = null) {
    const s = b.sim, a = p[p.length - 1], d = Math.hypot(q[0] - a[0], q[1] - a[1]), k = 1 - Math.min(.5, 400 / d);
    p.push([a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k], mal);
    Object.assign(s, { fran: s.nod, nod, forra: [...s.forra, s.nod].slice(-5), p, i: 0, fram: 0, lage: 'aker', f: 0, bat: batFor(b, this.V), tid: 0, plats });
  }

  // nästa ställe att fiska på: i området den håller till i, inte ett den nyss var på, och inte där en annan bott är
  nyResa(b) {
    const { P } = this.k, s = b.sim, ok = this.oppna(b), p = [s.plats ? [s.x, s.y] : [P[s.nod].x, P[s.nod].y]]; let nod = s.nod;     // från en guldplats: först till stället bredvid
    // dags att byta område? Har den just låst upp ett nytt åker den oftast dit direkt.
    const ny = nyast(ok), upplast = ny > s.nyast && slump() < LUST;
    if (upplast || !(ok >> s.hem & 1) || !(this.t < s.hemTill)) Object.assign(s, { hem: upplast ? ny : this.valjHem(b), hemTill: this.t + mellan(...HEMMA) * 60e3 });
    s.nyast = ny;
    if (P[nod].omr !== s.hem && this.tillHem(b)) return;
    const forra = [...s.forra, nod].slice(-5), hopp = 1 + (slump() < b.B.langt) + (slump() < b.B.langt * .6);
    for (let k = 0; k < hopp; k++) {
      const { x, y } = P[nod], fri = !k && !s.plats;
      const val = P[nod].till.filter(r => !(r.omr & ~ok) && (fri || r.nod !== s.nod && !arTvart(p[p.length - 1], x, y, ...(r.p[0] || [P[r.nod].x, P[r.nod].y]))));
      if (!val.length) break;
      const r = valj(val, r => (P[r.nod].omr === s.hem ? 1 : .1) * (forra.includes(r.nod) ? .12 : 1) * (this.upptagen(r.nod, b) ? .02 : 1));
      if (!fri) p.push(this.runt(nod, 50));
      p.push(...r.p); nod = r.nod;
    }
    if (nod === s.nod && !s.plats) { s.kvar = mellan(5, 20); return; }
    this.ivag(b, nod, p, [P[nod].x, P[nod].y], this.runt(nod, 150));       // den stannar inte exakt på platsen varje gång
  }

  // åker hela vägen till ett ledigt ställe i området den ska hålla till i (sant), hur många sjöar bort det än är
  tillHem(b) {
    const { P } = this.k, s = b.sim, nod = valj(P.map((_, i) => i).filter(i => P[i].omr === s.hem), i => this.upptagen(i, b) ? .02 : 1), v = this.vagTill(b, nod); if (!v) return false;
    const m = v.stopp || v; this.ivag(b, m.nod, m.p, [P[m.nod].x, P[m.nod].y], this.runt(m.nod, 150)); return true;
  }

  // en i taget: någon som har varit inne länge nog loggar ut när den står still, och någon av de andra loggar in där den var sist
  bytAv(nu) {
    if (nu < this.bytT) return;
    const gar = this.lista.find(b => b.inne && nu > b.ut && b.sim.lage === 'vila' && !b.sim.plats); if (!gar) return;      // aldrig mitt på en guldplats eller vid en boss
    const ute = this.lista.filter(b => !b.inne && !b.B.av); if (!ute.length) return;
    const fria = ute.filter(b => !this.upptagen(b.sim.nod, b));      // helst någon vars plats ingen annan har tagit
    const b = valj(fria.length ? fria : ute, b => 1 + Math.max(0, nu - b.ut) / 60e3), s = b.sim;
    gar.inne = false; gar.ut = nu; b.ork = vila(b.ork, nu - b.ut, this.dygn);
    b.inne = true; b.ut = nu + mellan(...this.pass) * 60e3; b.nyttNamn = true;
    if (s.lage !== 'aker') Object.assign(s, { lage: 'vila', f: 0, kvar: mellan(2, 12) });
    this.beskriv(b, nu); this.bytT = nu + mellan(20, 90) * 1000;
  }

  // kör fram allt till tiden nu och markerar vad de andra behöver få veta. Ger bottarna som är inne.
  // platser = guld- och diamantplatserna som finns nu (finns från platser.js), bossar = bossarna som är framme (bossar.js)
  stega(nu, platser = [], bossar = []) { return this.med(() => this.framTill(nu, platser, bossar)); }
  framTill(nu, platser, bossar) {
    this.platser = platser; this.bossar = bossar;
    const dt = Math.max(0, Math.min(KORT, nu - this.t)) / 1000; this.t = nu;
    this.bytAv(nu);
    const inne = this.lista.filter(b => b.inne);
    for (const b of inne) {
      for (let kvar = dt; kvar > 0;) kvar -= this.steg(b, kvar);
      b.ork = vila(b.ork, dt * 1000, this.dygn); const h = Math.min(b.ork, dt / 3600);
      b.ork -= h; b.tim = framat(b.B, b.tim, h, this.V);
      const l = levelVid(b.tim, this.V, b.B.fore); if (l !== b.level) { b.level = l; b.nyttNamn = true; }
      const s = b.sim, ms = nu - b.t, fel = Math.hypot(s.x - b.x - Math.cos(b.h) * b.v * ms / 1000, s.y - b.y - Math.sin(b.h) * b.v * ms / 1000);
      if (s.f !== b.f || s.bat !== b.bat || !(s.v > 8) !== !b.v || fel > FEL || Math.abs(vinkel(s.h - b.h)) > .25 || (b.v && ms > LIV)) this.beskriv(b, nu);
      b.nx = Math.round(s.x); b.ny = Math.round(s.y);
    }
    return inne;
  }
  beskriv(b, nu) {
    const s = b.sim;
    Object.assign(b, { x: s.x, y: s.y, nx: Math.round(s.x), ny: Math.round(s.y), h: Math.round(vinkel(s.h) * 100) / 100, v: s.v > 8 ? Math.round(s.v) : 0, f: s.f, bat: s.bat, t: nu, andrad: true });
    const stil = bottstil(b.B.smak, s.bat); if (stil !== b.stil) { b.stil = stil; b.nyttNamn = true; }      // en ny båt kan se annorlunda ut
  }
  // ett steg på högst kvar sekunder, ger tillbaka hur långt det blev
  steg(b, kvar) {
    const s = b.sim, l = b.B.lugn;
    if (s.lage !== 'aker') {
      const d = Math.min(kvar, s.kvar); s.kvar -= d; if (s.kvar > 0) return d;
      if (s.lage === 'vila') {
        if (!(s.plats && s.kast > 0) && (this.tillBoss(b) || this.tillPlats(b))) return d + 1e-6;
        if (s.kast > 0) { if (slump() < .25) s.sida *= -1; s.lage = 'vantar'; s.f = s.sida; s.kvar = 1.25 + mellan(2.5, 7) + mellan(.4, 1.6) * l; }
        else this.nyResa(b);
      } else if (s.lage === 'vantar') { s.lage = 'drillar'; s.f = 2 * s.sida; s.kvar = s.plats && s.plats.boss ? mellan(...KAMP) * (s.plats.ork || 1) : mellan(3.3, 4.8); }
      else { s.lage = 'vila'; s.f = 0; s.kast--; s.kvar = (slump() < b.B.paus ? mellan(15, 80) : mellan(2.6, 7)) * l; }
      return d + 1e-6;
    }
    const dt = Math.min(kvar, STEG), [, , fart, broms] = fartFor(s.bat, this.V), vmax = VMAX * fart, sista = s.p.length - 2;
    // båten styr mot en punkt som glider längs rutten en bit framför den (på sträcka i, fram = hur långt in på den)
    const L = 80 + s.v * .2; let mx, my, nara, lang;
    for (;;) {
      const [ax, ay] = s.p[s.i], [bx, by] = s.p[s.i + 1]; lang = Math.hypot(bx - ax, by - ay) || 1;
      const k = Math.min(1, s.fram / lang); mx = ax + (bx - ax) * k - s.x; my = ay + (by - ay) * k - s.y; nara = Math.hypot(mx, my);
      if (s.fram >= lang) { if (s.i === sista) break; s.i++; s.fram = 0; continue; }
      if (nara >= L) break;
      s.fram += 15;
    }
    let rest = nara + Math.max(0, lang - s.fram);
    for (let k = s.i + 1; k <= sista && rest < 900; k++) rest += Math.hypot(s.p[k + 1][0] - s.p[k][0], s.p[k + 1][1] - s.p[k][1]);
    const diff = vinkel(Math.atan2(my, mx) - s.h), w = Math.min(SVANG, (s.v + 60) / (90 + s.v * .16)) * dt;
    s.tid += dt;
    if (s.i === sista && rest < 160 && (nara < 25 || Math.abs(diff) > 1.4) || s.tid > 400) {   // framme
      if (s.v < 9 || s.tid > 400) { Object.assign(s, { v: 0, p: null, i: 0, lage: 'vila', kvar: mellan(.8, 5) * l, kast: s.plats ? s.plats.antal : this.kast(b) }); return dt; }
      s.v += (0 - s.v) * Math.min(1, dt * 2.6 * broms);
    } else {
      s.h = vinkel(s.h + Math.max(-w, Math.min(w, diff)));
      const mal = Math.min(vmax, rest * 1.5 + 12) * Math.max(.09, Math.max(0, Math.cos(diff)) ** 5);
      s.v += (mal - s.v) * Math.min(1, dt * (mal > s.v ? 1.8 : 2.6 * broms));
    }
    s.x += Math.cos(s.h) * s.v * dt; s.y += Math.sin(s.h) * s.v * dt;
    return dt;
  }
}
