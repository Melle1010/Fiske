// ================= SAGOFISKARNAS EGNA ANIMATIONER I 3D =================
// Varje sagofisk (saga.js) kommer upp på sitt eget sätt (Melvin 2026-12-22): vattnet och himlen förbereder sig, fisken reser sig, stannar i
// luften och gör något som bara den kan. Sedan flyger just den fisken in i fångstkortet (sagaInkomst i app.js), utan att något bara poppar fram.
//   Drakgäddan      en ring av eld, och den sprutar eld         Trollmalen      dimma, runor och lysmaskar
//   Enhörningslaxen ett språng som ritar en regnbåge            Näckrosfisken   näckrosor slår ut, den snurrar i en virvel av blad
//   Fenixfisken     brinner upp och föds igen med vingar        Åskhajen        blixten slår ner och skjuter upp den ur vattnet
//   Isdrottningen   sjön fryser, isen runt henne spricker       Sjökungen       två vattenpelare, guldstrålar och en treudd
//   Månkarpen       månen går upp, och den simmar framför       Storsjöodjuret  pucklar i dimman, sedan reser det sig
// Första gången man får en art är allt längre och större (TID), sedan går det fortare (IGEN).
//
// När kampen börjar kommer alla tio fram på samma sätt, i sina egna färger (Melvin 2026-12-23): entrén, längre ner.
//
// boss.js äger kampen och frågar härifrån hur fisken rör sig (borja, steg) och vad som ska synas (bygg, som bosseffekter.js).
// Lägg till en: en rad i TEMA, en i RORELSE och en i SHOW, och bilderna i BILDER.
(() => {
const { glodbild, nattduk, blixtband } = window.BossEffekter;
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, S = Math.random, spann = (a, b) => a + S() * (b - a), PI = Math.PI;
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mellan = (t, a, b) => klamp((t - a) / (b - a), 0, 1);
const studs = u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;             // 0 till 1, lite för långt och tillbaka
const fonster = (t, a, b, m = .25) => sstep(a, a + m, t) * (1 - sstep(b - m, b, t));
function tal(fro) { let n = fro; return () => { n = (n * 48271) % 2147483647; return n / 2147483647; }; }
const LJ = (n, ...a) => { const l = window.LJUD; if (l && l[n]) l[n](...a); };
const lugn = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------- tiderna och rörelsen ----------------
// dyk = den försvinner ner i djupet, forspel = vattnet och himlen förbereder sig, upp = den reser sig, visa = den gör sin grej i luften
const TID = { dyk: .55, forspel: 1.6, upp: 1.15, visa: 3 }, IGEN = { dyk: .5, forspel: .45, upp: .95, visa: 1.6 };
const HOJD = 2.15, NER = -1.95;                                               // så högt över vattnet stannar den, och så djupt dyker den
// k = kampen (strid i boss.js), b = fisken. Avståndet D blir så att hela fisken syns, på alla skärmar. B = ungefär halva fisken, W och H = halva
// skärmens bredd och höjd där fisken är
function borja(k, b, forsta) {
  const T = forsta && !lugn.matches ? TID : IGEN, a = innerWidth / innerHeight, th = Math.tan((a < 1 ? 34 : 26) * PI / 180), tw = th * a;
  const D = klamp(Math.max(b.langd / (2 * tw * .88), b.langd * .46 / (2 * th * .5)), 4.8, 10.5);
  k.saga = { id: b.id, T, forsta: T === TID, D, B: Math.min(tw * D, b.langd * .66), W: tw * D, H: th * D, for: 0, upp: 0, tv: 0, V: T.visa, hem: 0, gjort: {}, sida: k.sida };
  k.d = T.dyk + T.forspel + T.upp + T.visa;
}
// Hur var och en rör sig. P = { f, s, y, r, l, rull, boj, fart } som i boss.js (nosen åt höger = PI / 2), F = var i animationen vi är:
// for och upp går från 0 till 1, tv = sekunder i luften av V, hem = 1 när den ligger stilla för att bli bilden på kortet
const RORELSE = {
  drakgaddan(P, F) { const e = F.eld = fonster(F.tv, F.V * .12, F.V * .66, F.V * .12); P.s -= F.B * (F.W > F.H ? .25 : .4) * e; P.r += (F.W > F.H ? .75 : 1.12) * e; P.l += .1 * e - .3 * fonster(F.tv, 0, F.V * .2, .15); P.y += Math.sin(F.tv * 31) * .025 * e; P.boj = .2 + .1 * e; },
  enhorningslaxen(P, F) { if (F.upp < 1) { const u = F.upp, x = 1 - u; P.s = lerp(-F.B * 1.45, 0, 1 - x * x); P.y = lerp(NER, HOJD, u) + Math.sin(u * PI) * 2.1 * Math.min(1, F.H / 4.6); P.l = lerp(1.05, -.42, sstep(.1, .85, u)) * (1 - sstep(.86, 1, u)); P.f += 1.2 * x; } else P.y += Math.sin(F.tv * 3) * .1; },
  fenixfisken(P, F) { P.l = .55 * (1 - sstep(.3, 1, F.upp)); P.y += .3 * fonster(F.tv, F.V * .3, F.V * .7, .4); P.fart = 7; },
  isdrottningen(P, F) { const u = F.upp; P.y = lerp(NER, HOJD, u < 1 ? u * u * (3 - 2 * u) : 1); P.l = .12 * (1 - u); P.boj = F.fryst ? 0 : .22; P.fart = F.fryst ? 0 : 6; if (F.fryst && u >= 1) P.rull = Math.sin(F.tv * 70) * .03 * sstep(0, F.V * .2, F.tv); },
  mankarpen(P, F) { const u = F.upp; P.y = lerp(NER, HOJD, 1 - (1 - u) ** 2); P.s = lerp(-F.B * .55, 0, sstep(0, 1, u)); P.l = .5 * Math.sin(u * PI) + .12 * (1 - sstep(0, .8, F.tv)); P.fart = 3.4; P.boj = .3; },
  trollmalen(P, F) { const u = F.upp; P.y = lerp(NER, HOJD - .1, u * u * (3 - 2 * u)); P.rull = Math.sin((F.tv + u) * 2.2) * .2; P.r += Math.sin((F.tv + u) * 1.6) * .3; P.boj = .42; P.fart = 3.2; P.l = .2 * (1 - u); },
  nackrosfisken(P, F) { const u = F.upp, v = (1 - (1 - u) ** 2) * (F.forsta ? 2 : 1) * 2 * PI; P.r = PI / 2 + v; P.rull = Math.sin(v) * .18; P.y = lerp(NER, HOJD, studs(u)); P.boj = .3; },
  askhajen(P, F) { const u = F.upp; if (u < 1) { P.y = lerp(NER, HOJD, sstep(0, .42, u)) + Math.sin(mellan(u, .12, 1) * PI) * 1.9 * Math.min(1, F.H / 4.6); P.l = lerp(1.35, 0, sstep(.38, .95, u)); P.rull = Math.sin(u * 40) * .06; } P.fart = 14; P.boj = .3; },
  sjokungen(P, F) { const u = F.upp; P.y = lerp(NER, HOJD, 1 - (1 - u) ** 2.4); P.l = .3 * (1 - u) + .06 * fonster(F.tv, F.V * .2, F.V * .7, .3); P.boj = .16; P.fart = 3; },
  storsjoodjuret(P, F) {
    const u = F.upp, star = 1 - sstep(F.V * .55, F.V * .86, F.tv); P.boj = .3 + .5 * star; P.fart = 4.2;      // star = den står rakt upp, med stjärten kvar i vattnet
    if (F.for > 0 && u <= 0 && F.forsta) { P.f = F.D + .4; P.s = lerp(-F.B * 2, F.B * 1.7, F.for); P.y = -.3 + .5 * Math.sin(F.for * 13); P.l = Math.cos(F.for * 13) * .34; P.boj = 1; P.fart = 7; return; }      // först bara pucklar som rör sig i dimman
    P.y = lerp(NER - .6, lerp(HOJD, .95, star), studs(u)); P.l = lerp(0, 1.12, star) + Math.sin((F.tv + u) * 2.1) * .07 * star; P.s = Math.sin((F.tv + u) * 1.5) * F.B * .1 * star - .4 * star; P.r += (.5 + .3 * Math.sin((F.tv + u) * 1.3)) * star; P.rull = Math.sin((F.tv + u) * 1.8) * .1;
  },
};
// ett steg i uppstigningen. Sätter var fisken är (k.f, k.s, k.y, k.r, k.l, k.rull, k.boj, k.fart)
function steg(k, dt) {
  const F = k.saga, T = F.T, a = k.fran, t1 = T.dyk + T.forspel, t2 = t1 + T.upp;
  F.for = mellan(k.t, T.dyk, t1); F.upp = mellan(k.t, t1, t2); F.tv = Math.max(0, k.t - t2); F.hem = sstep(F.V - .55, F.V - .08, F.tv);
  const P = { f: F.D, s: 0, y: lerp(NER, HOJD, studs(F.upp)), r: PI / 2, l: .8 * (1 - sstep(.2, 1, F.upp)), rull: 0, boj: .2, fart: 5 };
  if (k.t < T.dyk) {                           // ner i djupet
    const e = sstep(0, T.dyk, k.t); k.f = lerp(a.f, F.D, e); k.s = lerp(a.s, a.s * .3, e); k.y = lerp(a.y, NER, e * e); k.l += (-.6 - k.l) * Math.min(1, dt * 9); k.rull *= .9; k.boj = .5; k.fart = 13; return;
  }
  const R = RORELSE[F.id]; if (F.upp <= 0) P.y = NER;
  if (R) R(P, F);
  if (F.upp >= 1) P.y += Math.sin(F.tv * 1.9) * .06;
  const h = F.hem; if (F.id === 'nackrosfisken') P.r = PI / 2 + ((P.r - PI / 2) % (2 * PI));
  k.f = lerp(P.f, F.D, h); k.s = lerp(P.s, 0, h); k.y = lerp(P.y, HOJD, h); k.r = lerp(P.r, PI / 2, h); k.l = lerp(P.l, 0, h); k.rull = lerp(P.rull, 0, h); k.boj = lerp(P.boj, .1, h); k.fart = P.fart;
}

// ---------------- entrén: när kampen börjar ----------------
// Samma för alla tio. Något som lyser simmar runt i djupet, fortare och fortare, och vattnet börjar virvla. Det blir stilla en kort stund. Sedan
// kommer fisken upp i ett språng, först bara som ljus, och högst upp rinner ljuset av den från nosen, så att man ser vem det är.
// cirklar = den simmar runt, stilla = virveln dras ihop, sprang = språnget, efter = den är nere igen innan den rusar
const ENTRE = { cirklar: 1.7, stilla: .38, sprang: 2, efter: .2, varv: 2.1 }, ENTRE_KORT = { cirklar: .4, stilla: .2, sprang: 1.4, efter: .15, varv: .5 };
const BOTTEN = -2.7, TOPP = HOJD + .3, DJUP = 1.45;                      // DJUP: ringen är längre bortåt än åt sidorna, annars ser man den bara från kanten
// hel = den riktiga entrén. Annars den korta: när man har dragit i fisken förut, eller vill ha mindre rörelse
function entre(k, b, hel) {
  const T = hel && !lugn.matches ? ENTRE : ENTRE_KORT, a = innerWidth / innerHeight, th = Math.tan((a < 1 ? 34 : 26) * PI / 180), tw = th * a;
  const D = klamp(b.langd / (2 * tw * .8), 7, 12), W = tw * D;
  k.entre = { T, t: 0, t1: T.cirklar, t2: T.cirklar + T.stilla, t3: T.cirklar + T.stilla + T.sprang, D, W, H: th * D, L: b.langd, R: klamp(W * .8, 1.7, 3), S: klamp(W * .5, 1.2, 3.4), sida: -k.sida, r0: Math.hypot((k.f - D) / DJUP, k.s), v0: Math.atan2(k.s, (k.f - D) / DJUP), gjort: {}, d: T.cirklar + T.stilla + T.sprang + T.efter };
}
// var fisken är t sekunder in i entrén: [f, s, y] som i boss.js
const hang = u => u + .62 * Math.sin(2 * PI * u) / (2 * PI);                  // språnget går långsammast högst upp
function vagen(E, t) {
  if (t < E.t2) { const q = mellan(t, 0, E.t1), r = lerp(E.r0, E.R, sstep(0, .3, q)) * (1 - sstep(.4, 1, q)), v = E.v0 + E.sida * E.T.varv * 2 * PI * (.4 * q + .6 * q * q); return [E.D + Math.cos(v) * r * DJUP, Math.sin(v) * r, -1.3]; }
  const p = hang(mellan(t, E.t2, E.t3)); return [E.D, lerp(-.25, 1.6, p) * E.S * E.sida, lerp(BOTTEN, TOPP, Math.sin(p * PI))];
}
// Ett steg. Ger 'ut' när den bryter ytan, 'in' när den landar, annars null
function entreSteg(k) {
  const E = k.entre, t = E.t, u = mellan(t, E.t2, E.t3), p = hang(u); [k.f, k.s, k.y] = vagen(E, t); let hant = null; const en = n => !E.gjort[n] && (E.gjort[n] = true);
  if (t < E.t2) { const [f, s] = vagen(E, t + .03); if (t < E.t1 && Math.hypot(f - k.f, s - k.s) > .01) k.r = Math.atan2(s - k.s, f - k.f); k.l = k.rull = 0; k.boj = .5; k.fart = 12; return null; }
  k.r = E.sida * PI / 2; k.l = 1.2 * Math.cos(p * PI); k.rull = E.sida * (E.T === ENTRE ? -2 * PI * (1 - sstep(.04, .5, p)) : 0) - E.sida * .3 * Math.sin(p * PI); k.boj = .3; k.fart = lerp(15, 5, Math.sin(p * PI));
  if (en('ut')) hant = 'ut'; else if (p > .5 && k.y - E.L * .4 * Math.sin(-k.l) < 0 && en('in')) hant = 'in';
  return hant;
}

// ---------------- hur de ser ut ----------------
// farger = kornen (och konfettin på kortet), form = kornens form, natt = vad himlen och vattnet mörknar till, kant = skenet längs kroppen
// klar = kornen täcker (1) eller lyser (0). ljud = klangen i ljud.js
const PRICK = 0, STJARNA = 1, FLINGA = 2, BLAD = 3, LAGA = 4, BUBBLA = 5, RUNA = 6;
const TEMA = {
  drakgaddan: { farger: [[1, .42, .06], [1, .78, .22], [.95, .16, .03]], form: LAGA, natt: [.36, .17, .13], kant: [1, .34, .05], g: -.8, ljud: 'eld' },
  enhorningslaxen: { farger: [[1, .62, .86], [.6, .86, 1], [1, .93, .55], [.76, .66, 1]], form: STJARNA, natt: [.5, .44, .68], kant: [1, .72, .95], g: .6, ljud: 'klang' },
  fenixfisken: { farger: [[1, .56, .08], [1, .86, .32], [1, .3, .06]], form: LAGA, natt: [.36, .2, .2], kant: [1, .6, .12], g: -1.1, ljud: 'eld' },
  isdrottningen: { farger: [[1, 1, 1], [.68, .9, 1], [.45, .78, 1]], form: FLINGA, natt: [.34, .48, .68], kant: [.55, .85, 1], g: 1.2, klar: .5, ljud: 'is' },
  mankarpen: { farger: [[1, .97, .82], [.72, .8, 1], [1, 1, 1]], form: STJARNA, natt: [.12, .14, .3], kant: [.72, .8, 1], g: .2, ljud: 'klang' },
  trollmalen: { farger: [[.45, 1, .42], [.8, 1, .45], [.2, .85, .5]], form: RUNA, natt: [.17, .3, .22], kant: [.35, 1, .4], g: -.5, ljud: 'dimma' },
  nackrosfisken: { farger: [[1, .72, .86], [1, .93, .96], [1, .5, .72]], form: BLAD, natt: [.46, .56, .52], kant: [1, .66, .84], g: .7, klar: .85, ljud: 'klang' },
  askhajen: { farger: [[.8, .92, 1], [.55, .55, 1], [1, 1, 1]], form: STJARNA, natt: [.2, .22, .36], kant: [.5, .62, 1], g: 5, ljud: 'blixt' },
  sjokungen: { farger: [[1, .85, .32], [1, .96, .66], [.4, .86, 1]], form: BUBBLA, natt: [.3, .4, .58], kant: [1, .8, .3], g: 3, ljud: 'klang' },
  storsjoodjuret: { farger: [[.75, .95, .9], [.5, .82, .78], [1, 1, 1]], form: BUBBLA, natt: [.3, .4, .42], kant: [.4, .85, .76], g: 3, ljud: 'dimma' },
};
// Entréns färger för sagofiskar i andra världar, som inte har någon egen animation. De som inte står här får Sjökungens guld
const VARLDSTEMA = {
  ur_tyrannofisken: { farger: [[1, .5, .2], [1, .82, .4], [.8, .24, .1]], form: PRICK, natt: [.4, .24, .18], kant: [1, .42, .14], g: 2.4, ljud: 'eld' },
  ur_trehornsfisken: { farger: [[.62, .9, .4], [1, .86, .42], [.9, 1, .7]], form: BLAD, natt: [.28, .4, .26], kant: [.72, .95, .36], g: .8, klar: .7, ljud: 'klang' },
  ur_stegofisken: { farger: [[1, .66, .28], [.5, .85, .5], [1, .9, .5]], form: BLAD, natt: [.34, .38, .24], kant: [1, .68, .26], g: .8, klar: .7, ljud: 'klang' },
  ur_mammutfisken: { farger: [[1, 1, 1], [.72, .9, 1], [.9, .8, .68]], form: FLINGA, natt: [.36, .46, .62], kant: [.66, .88, 1], g: 1.2, klar: .5, ljud: 'is' },
  ur_barnstensfisken: { farger: [[1, .7, .16], [1, .88, .45], [.95, .48, .06]], form: BUBBLA, natt: [.42, .3, .16], kant: [1, .68, .14], g: 1.4, ljud: 'klang' },
  ur_fossilkungen: { farger: [[.95, .88, .7], [.6, .9, 1], [.8, .7, .5]], form: PRICK, natt: [.36, .34, .32], kant: [.6, .9, 1], g: 2.6, klar: .4, ljud: 'dimma' },
  ur_ammonitdrottningen: { farger: [[1, .55, .85], [.45, 1, .85], [.65, .6, 1], [1, .85, .45]], form: BUBBLA, natt: [.36, .32, .56], kant: [.55, .95, 1], g: -.4, ljud: 'klang' },
  ur_magmaodlan: { farger: [[1, .42, .06], [1, .8, .3], [.7, .12, .03]], form: LAGA, natt: [.36, .15, .11], kant: [1, .3, .04], g: -.9, ljud: 'eld' },
  ur_tidsalen: { farger: [[.4, 1, .85], [.7, .65, 1], [1, .95, .7]], form: RUNA, natt: [.16, .24, .4], kant: [.35, 1, .85], g: -.5, ljud: 'dimma' },
  ur_meteorfisken: { farger: [[1, .5, .12], [1, .9, .55], [.62, .4, 1]], form: STJARNA, natt: [.2, .12, .26], kant: [1, .46, .1], g: 2, ljud: 'blixt' },
};
const temat = id => TEMA[id] || VARLDSTEMA[id] || TEMA.sjokungen;
const duk = (b, h, rita) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); x.translate(b / 2, h / 2); rita(x, b, h); return c; };
const rund = (x, r, stopp) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); stopp.forEach(([p, f]) => g.addColorStop(p, f)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
// en låga, spetsen uppåt, foten i (0, 0)
const laga = (x, b, h) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-b, -h * .1, -b * .7, -h * .45, -b * .1, -h * .6); x.quadraticCurveTo(b * .1, -h * .8, 0, -h); x.bezierCurveTo(b * .55, -h * .75, b * .95, -h * .3, 0, 0); x.fill(); };
const kronblad = (x, b, h) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-b, -h * .3, -b * .8, -h * .75, 0, -h); x.bezierCurveTo(b * .8, -h * .75, b, -h * .3, 0, 0); x.fill(); };
// kornens former i en rad: 0 prick, 1 stjärna, 2 snöflinga, 3 blad, 4 låga, 5 bubbla, 6 och 7 runor
function former() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  const F = [
    () => rund(x, 30, [[0, '#fff'], [.4, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]),
    () => { rund(x, 16, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); for (let i = 0; i < 4; i++) { x.rotate(PI / 2); x.beginPath(); x.moveTo(-3.4, 0); x.quadraticCurveTo(-1, -8, 0, -29); x.quadraticCurveTo(1, -8, 3.4, 0); x.fill(); } },
    () => { x.lineWidth = 3.4; for (let i = 0; i < 6; i++) { x.rotate(PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -27); x.moveTo(-7, -23); x.lineTo(0, -15); x.lineTo(7, -23); x.stroke(); } },
    () => { x.translate(0, 27); kronblad(x, 15, 54); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .25; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -4); x.lineTo(0, -42); x.stroke(); },
    () => { x.translate(0, 26); x.globalAlpha = .7; laga(x, 17, 54); x.globalAlpha = 1; laga(x, 10, 34); },
    () => { rund(x, 26, [[0, 'rgba(255,255,255,.1)'], [.7, 'rgba(255,255,255,.2)'], [.9, '#fff'], [1, 'rgba(255,255,255,0)']]); x.beginPath(); x.arc(-9, -9, 4, 0, 7); x.fill(); },
    () => { x.lineWidth = 5; x.beginPath(); x.moveTo(-5, 24); x.lineTo(-5, -24); x.lineTo(11, -10); x.moveTo(-5, -8); x.lineTo(11, 6); x.stroke(); },
    () => { x.lineWidth = 5; x.beginPath(); x.moveTo(0, 24); x.lineTo(0, -24); x.moveTo(-13, -10); x.lineTo(0, -24); x.lineTo(13, -10); x.moveTo(-10, 12); x.lineTo(10, -2); x.stroke(); },
  ];
  F.forEach((f, i) => { x.save(); x.translate(i * 64 + 32, 32); f(); x.restore(); }); return c;
}
// Bilderna runt var och en, ritade när just den har nappat. bak och bak2 = bakom fisken, vatten = ligger på ytan, runt = står i en ring runt den
const vattensken = (f1, f2) => () => duk(256, 256, x => { rund(x, 128, [[0, f1], [.45, f2], [1, 'rgba(0,0,0,0)']]); const s = tal(5); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { const a = s() * 7, r = s() * 120; x.globalAlpha = .12 + s() * .3; x.save(); x.rotate(a); x.translate(r, 0); x.scale(.35, 1.5); x.beginPath(); x.arc(0, 0, 4 + s() * 13, 0, 7); x.fill(); x.restore(); } });
const eldlaga = () => duk(128, 256, x => { x.translate(0, 124); for (const [b, h, f] of [[52, 236, 'rgba(255,70,8,.55)'], [40, 196, 'rgba(255,130,20,.8)'], [26, 140, 'rgba(255,205,70,.95)'], [13, 78, '#fffbe0']]) { x.fillStyle = f; laga(x, b, h); } });
const BILDER = {
  drakgaddan: {
    bak: () => duk(512, 512, x => { const s = tal(3); for (const [f, l, n] of [['rgba(255,60,5,.5)', 84, 34], ['rgba(255,140,24,.75)', 58, 40], ['rgba(255,226,120,.9)', 30, 46]]) for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * 2 * PI + s() * .2); x.translate(0, -152 - s() * 12); x.rotate(.7); x.fillStyle = f; laga(x, 13 + s() * 12, l * (.6 + s() * .8)); x.restore(); } }),
    vatten: vattensken('rgba(255,190,70,.95)', 'rgba(255,70,8,.6)'), runt: eldlaga,
  },
  enhorningslaxen: {
    bak: () => duk(512, 512, x => { ['#ff5f7a', '#ff9d4f', '#ffe35c', '#6fe58d', '#5cc6ff', '#7f86ff', '#d07cff'].forEach((f, i) => { x.strokeStyle = f; x.lineWidth = 13; x.globalAlpha = .8; x.beginPath(); x.arc(0, 60, 236 - i * 11.5, PI, 2 * PI); x.stroke(); }); x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; const g = x.createLinearGradient(0, -200, 0, 64); g.addColorStop(0, '#000'); g.addColorStop(.7, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-256, -256, 512, 512); }),
    bak2: () => duk(256, 256, x => { for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * PI / 6); const g = x.createLinearGradient(0, 0, 0, -124); g.addColorStop(0, 'rgba(255,240,255,.6)'); g.addColorStop(1, 'rgba(255,210,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-3, 0); x.lineTo(-(i % 2 ? 9 : 16), -124); x.lineTo(i % 2 ? 9 : 16, -124); x.lineTo(3, 0); x.fill(); x.restore(); } }),
    vatten: () => duk(256, 256, x => rund(x, 127, [[0, 'rgba(255,255,255,.7)'], [.2, 'rgba(255,170,215,.6)'], [.38, 'rgba(255,225,140,.5)'], [.56, 'rgba(140,240,190,.45)'], [.74, 'rgba(130,190,255,.45)'], [.9, 'rgba(190,150,255,.4)'], [1, 'rgba(190,150,255,0)']])),
  },
  fenixfisken: {       // två vingar av fjädrar
    bak: () => duk(512, 512, x => { x.translate(0, 60); for (const sid of [-1, 1]) for (const [n, L, B, f] of [[11, 262, 25, 'rgba(255,84,10,.62)'], [10, 208, 21, 'rgba(255,150,26,.72)'], [8, 142, 17, 'rgba(255,222,110,.88)']]) for (let i = 0; i < n; i++) { const q = i / (n - 1); x.save(); x.scale(sid, 1); x.translate(26 + q * 14, -q * 26); x.rotate(lerp(1.85, .16, q)); x.fillStyle = f; kronblad(x, B * (.8 + .4 * q), L * (.62 + .38 * Math.sin(q * 2.4 + .5))); x.restore(); } }),
    bak2: () => duk(256, 256, x => rund(x, 127, [[0, 'rgba(255,236,170,.95)'], [.3, 'rgba(255,150,36,.6)'], [1, 'rgba(255,60,0,0)']])),
    vatten: vattensken('rgba(255,214,110,.95)', 'rgba(255,110,12,.6)'),
  },
  isdrottningen: {     // en krans av iskristaller, isen på sjön, och kristallerna som växer upp ur den
    bak: () => duk(512, 512, x => { const s = tal(8); for (const [n, L, B, a] of [[26, 250, 17, .4], [22, 196, 15, .6], [18, 128, 13, .85]]) for (let i = 0; i < n; i++) { const l = L * (.62 + s() * .38), b = B * (.7 + s() * .5); x.save(); x.rotate((i + s() * .6) / n * 2 * PI); x.globalAlpha = a; for (const [sid, f] of [[-1, '#e8fbff'], [1, '#7fcdf6']]) { x.fillStyle = f; x.beginPath(); x.moveTo(0, -30); x.lineTo(sid * b, -l * .72); x.lineTo(0, -l); x.fill(); } x.restore(); } }),
    vatten: () => duk(512, 512, x => { const s = tal(12), P = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI, r = 206 + s() * 48; return [Math.cos(a) * r, Math.sin(a) * r]; }); x.beginPath(); P.forEach(p => x.lineTo(...p)); x.closePath(); const g = x.createRadialGradient(0, 0, 20, 0, 0, 250); g.addColorStop(0, '#f6fdff'); g.addColorStop(.6, '#bfe6fb'); g.addColorStop(1, '#8fcdf2'); x.fillStyle = g; x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.clip(); for (let i = 0; i < 15; i++) { let a = i / 15 * 2 * PI + s() * .3, px = 0, py = 0; x.lineWidth = 3; x.strokeStyle = i % 3 ? 'rgba(255,255,255,.95)' : 'rgba(50,130,195,.55)'; x.beginPath(); x.moveTo(0, 0); for (let k = 0; k < 9; k++) { a += (s() - .5) * .7; px += Math.cos(a) * 30; py += Math.sin(a) * 30; x.lineTo(px, py); } x.stroke(); } }),
    runt: () => duk(128, 256, x => { x.translate(0, 126); for (const [dx, b, h, v] of [[-26, 17, 130, -.24], [27, 16, 150, .22], [0, 25, 244, 0]]) { x.save(); x.translate(dx, 0); x.rotate(v); for (const [sid, f1, f2] of [[-1, '#f4fdff', '#9fdcfa'], [1, '#a9e0fb', '#4fa6dd']]) { const g = x.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, f1); g.addColorStop(1, f2); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(sid * b * .8, 0); x.lineTo(sid * b, -h * .68); x.lineTo(0, -h); x.fill(); } x.restore(); } }),
  },
  mankarpen: {
    bak: () => duk(512, 512, x => { rund(x, 254, [[0, 'rgba(255,248,215,.75)'], [.6, 'rgba(210,220,255,.34)'], [1, 'rgba(150,170,255,0)']]); x.save(); x.beginPath(); x.arc(0, 0, 170, 0, 7); x.clip(); x.translate(-40, -40); rund(x, 250, [[0, '#fffdf0'], [.55, '#fbf1cf'], [1, '#d3c79f']]); x.translate(40, 40); const s = tal(21); for (let i = 0; i < 24; i++) { const a = s() * 7, r = 158 * Math.sqrt(s()), q = 7 + s() * 26; x.fillStyle = 'rgba(176,164,128,.3)'; x.beginPath(); x.ellipse(Math.cos(a) * r, Math.sin(a) * r, q, q * .86, a, 0, 7); x.fill(); x.fillStyle = 'rgba(255,252,232,.4)'; x.beginPath(); x.ellipse(Math.cos(a) * r + 2.5, Math.sin(a) * r + 3, q * .82, q * .68, a, 0, 7); x.fill(); } x.restore(); }),
    vatten: () => duk(256, 256, x => { const s = tal(4); for (let i = 0; i < 150; i++) { const v = s() * 2 - 1, b = (1 - Math.abs(v)) * 60 * s() + 8; x.fillStyle = `rgba(255,248,214,${(.25 + s() * .6) * (1 - Math.abs(v) * .6)})`; x.beginPath(); x.ellipse(v * 122, (s() - .5) * 74, 2.4, b * .5, 0, 0, 7); x.fill(); } }),
  },
  trollmalen: {        // två ringar av runor som går åt varsitt håll
    bak: () => runring(16, 220, 34), bak2: () => runring(9, 206, 52),
    vatten: vattensken('rgba(170,255,120,.85)', 'rgba(30,160,70,.6)'),
    runt: () => duk(256, 256, x => rund(x, 126, [[0, 'rgba(150,230,170,.6)'], [.5, 'rgba(110,200,140,.3)'], [1, 'rgba(90,180,120,0)']])),
  },
  nackrosfisken: {     // en stor lotus bakom, näckrosblad på vattnet och blommor som slår ut
    bak: () => duk(512, 512, x => { for (const [n, L, B, f, f2] of [[16, 250, 40, '#e8739f', '#ffc4da'], [13, 200, 38, '#f492b8', '#ffe0ec'], [9, 140, 32, '#ffbad4', '#fff6fa']]) for (let i = 0; i < n; i++) { x.save(); x.rotate((i + (n % 2) / 2) / n * 2 * PI); const g = x.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, f2); g.addColorStop(1, f); x.fillStyle = g; x.globalAlpha = .82; kronblad(x, B, L); x.restore(); } rund(x, 52, [[0, '#fff3b0'], [.6, 'rgba(255,214,90,.9)'], [1, 'rgba(255,200,80,0)']]); }),
    vatten: () => duk(512, 512, x => { const s = tal(15); for (let i = 0; i < 17; i++) { const a = i * 2.4 + s() * .3, r = i ? 60 + 170 * Math.sqrt(i / 17) : 30, q = 26 + s() * 24; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(s() * 7); x.fillStyle = 'rgba(8,40,30,.4)'; x.beginPath(); x.arc(3, 4, q, .25, 6.05); x.lineTo(0, 0); x.fill(); const g = x.createRadialGradient(0, 0, 2, 0, 0, q); g.addColorStop(0, '#8fd07c'); g.addColorStop(1, '#2f8a55'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, q, .25, 6.05); x.lineTo(0, 0); x.fill(); x.strokeStyle = 'rgba(210,255,190,.5)'; x.lineWidth = 1.6; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(.25 + k * .72) * q * .9, Math.sin(.25 + k * .72) * q * .9); x.stroke(); } x.restore(); } }),
    runt: () => duk(256, 256, x => { x.translate(0, 96); x.fillStyle = '#2f8a55'; x.beginPath(); x.ellipse(0, 6, 96, 18, 0, 0, 7); x.fill(); for (const [n, L, B, V, f, f2] of [[7, 118, 25, 1.25, '#f07fa8', '#ffd3e2'], [6, 124, 27, .95, '#f7a2c1', '#ffe8f0'], [5, 116, 25, .55, '#ffcadd', '#ffffff']]) for (let i = 0; i < n; i++) { x.save(); x.rotate(lerp(-V, V, i / (n - 1))); const g = x.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, f); g.addColorStop(1, f2); x.fillStyle = g; kronblad(x, B, L * (.86 + .14 * Math.cos((i / (n - 1) - .5) * 3))); x.restore(); } x.translate(0, -30); rund(x, 26, [[0, '#fff0a0'], [.6, 'rgba(255,205,70,.8)'], [1, 'rgba(255,200,60,0)']]); }),
  },
  askhajen: {          // åskmoln
    bak: () => duk(512, 256, x => { const s = tal(6); for (let varv = 0; varv < 3; varv++) for (let i = 0; i < 34; i++) { const u = s() * 2 - 1, v = (s() - .5) * (1 - Math.abs(u) * .7), r = (24 + s() * 40) * (1 - Math.abs(u) * .45), l = [24, 40, 62][varv] + (v < 0 ? 26 : 0), X = u * 206, Y = v * 120 - varv * 9; x.save(); x.translate(X, Y); rund(x, r, [[0, `rgba(${l},${l + 4},${l + 26},.62)`], [.6, `rgba(${l},${l + 4},${l + 26},.4)`], [1, `rgba(${l},${l + 4},${l + 26},0)`]]); x.restore(); } }),
    bak2: () => duk(256, 256, x => rund(x, 127, [[0, 'rgba(225,235,255,.95)'], [.25, 'rgba(140,150,255,.55)'], [1, 'rgba(80,80,255,0)']])),
    vatten: () => duk(256, 256, x => { const s = tal(14); x.lineJoin = 'round'; for (let i = 0; i < 15; i++) { let a = i / 15 * 2 * PI, px = 0, py = 0; const P = [[0, 0]]; for (let k = 0; k < 8; k++) { a += (s() - .5) * .9; px += Math.cos(a) * 16; py += Math.sin(a) * 16; P.push([px, py]); } for (const [b, f] of [[7, 'rgba(110,120,255,.35)'], [2, '#fff']]) { x.lineWidth = b; x.strokeStyle = f; x.beginPath(); P.forEach(p => x.lineTo(...p)); x.stroke(); } } }),
  },
  sjokungen: {         // guldstrålar, en treudd, och vattenpelarna
    bak: () => duk(512, 512, x => { for (let i = 0; i < 20; i++) { x.save(); x.rotate(i * PI / 10); const g = x.createLinearGradient(0, 0, 0, -254); g.addColorStop(0, 'rgba(255,244,190,.85)'); g.addColorStop(.5, 'rgba(255,206,84,.42)'); g.addColorStop(1, 'rgba(255,180,40,0)'); x.fillStyle = g; const b = i % 2 ? 13 : 27; x.beginPath(); x.moveTo(-3, 0); x.lineTo(-b, -254); x.lineTo(b, -254); x.lineTo(3, 0); x.fill(); x.restore(); } }),
    bak2: () => duk(200, 512, x => { const g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#c98608'); g.addColorStop(.45, '#fff3b4'); g.addColorStop(.6, '#ffce45'); g.addColorStop(1, '#a86c06'); x.fillStyle = g; x.strokeStyle = '#7d5106'; x.lineWidth = 4; x.lineJoin = 'round'; const rita = f => { x.beginPath(); f(); x.closePath(); x.stroke(); x.fill(); }; rita(() => x.rect(-8, -110, 16, 364)); rita(() => { x.moveTo(-82, -196); x.quadraticCurveTo(-84, -96, 0, -92); x.quadraticCurveTo(84, -96, 82, -196); x.lineTo(62, -196); x.quadraticCurveTo(62, -124, 0, -122); x.quadraticCurveTo(-62, -124, -62, -196); }); for (const [a, h] of [[-72, -196], [0, -214], [72, -196]]) rita(() => { x.moveTo(a - 17, h + 14); x.lineTo(a, h - 38); x.lineTo(a + 17, h + 14); x.lineTo(a + 5, h + 6); x.lineTo(a + 5, h + 94 * (a ? 0 : 1)); x.lineTo(a - 5, h + 94 * (a ? 0 : 1)); x.lineTo(a - 5, h + 6); }); rita(() => x.ellipse(0, -98, 20, 14, 0, 0, 7)); }),
    vatten: vattensken('rgba(255,230,130,.9)', 'rgba(70,190,255,.55)'),
    runt: () => duk(128, 512, x => { const s = tal(17); for (let i = 0; i < 90; i++) { const v = s(), b = lerp(30, 14, v), X = (s() - .5) * 2 * b, L = 50 + s() * 120, y = 250 - v * 470, g = x.createLinearGradient(0, y - L / 2, 0, y + L / 2), f = s() < .4 ? '255,255,255' : '130,210,250'; g.addColorStop(0, `rgba(${f},0)`); g.addColorStop(.5, `rgba(${f},.55)`); g.addColorStop(1, `rgba(${f},0)`); x.fillStyle = g; x.fillRect(X - 3, y - L / 2, 3 + s() * 6, L); } for (let i = 0; i < 30; i++) { x.save(); x.translate((s() - .5) * 90, -225 + s() * 60); rund(x, 6 + s() * 16, [[0, 'rgba(255,255,255,.8)'], [1, 'rgba(210,240,255,0)']]); x.restore(); } }),
  },
  storsjoodjuret: {    // dimbankar
    bak: () => dimma(19), bak2: () => dimma(33), vatten: vattensken('rgba(4,24,28,.85)', 'rgba(6,34,40,.55)'),
  },
};
function runring(n, r, st) {
  return duk(512, 512, x => {
    x.strokeStyle = x.fillStyle = '#b8ff8a'; x.shadowColor = '#3dff6a'; x.shadowBlur = 14; x.lineCap = 'round'; x.lineWidth = 3.5;
    for (const q of [r + st * .62, r - st * .62]) { x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke(); }
    const s = tal(n * 7); x.lineWidth = 4.5;
    for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * 2 * PI); x.translate(0, -r); const h = st * .36; x.beginPath(); x.moveTo(-h * .4, h); x.lineTo(-h * .4, -h); const v = Math.floor(s() * 4); if (v < 2) { x.lineTo(h * .5, -h * .3); if (v) x.lineTo(-h * .4, h * .2); } else { x.moveTo(-h * .4, -h * .2); x.lineTo(h * .5, v === 2 ? -h : h * .5); } if (s() < .5) { x.moveTo(-h * .4, h * .1); x.lineTo(h * .5, h * .7); } x.stroke(); x.restore(); }
  });
}
const dimma = fro => duk(512, 256, x => { const s = tal(fro); for (let i = 0; i < 46; i++) { const u = s() * 2 - 1; x.save(); x.translate(u * 200, (s() - .5) * 110 * (1 - Math.abs(u) * .6)); x.scale(1.9, 1); const a = (.1 + s() * .16) * (1 - Math.abs(u) * .4); rund(x, 26 + s() * 38, [[0, `rgba(206,226,226,${a})`], [1, 'rgba(206,226,226,0)']]); x.restore(); } });

// Entréns bilder är vita och färgas av fisken. De är samma för alla och ritas en gång
const ENTREBILDER = {
  virvel: () => duk(512, 512, x => {
    const s = tal(27); x.lineCap = 'round'; x.strokeStyle = '#fff';
    for (let i = 0; i < 26; i++) {             // skummet dras inåt i långa bågar
      const v0 = i * 2.4 + s() * .5, r0 = 246 * (.45 + .55 * s()), langd = 1.1 + s() * 1.5, b = 2 + s() * 6;
      for (let k = 0; k < 30; k++) { const q = k / 30, R = u => r0 * Math.exp(-u * langd * .62), P = u => [Math.cos(v0 + u * langd) * R(u), Math.sin(v0 + u * langd) * R(u)]; x.globalAlpha = Math.sin(q * PI) * (.25 + .5 * (i % 3 ? .4 : 1)); x.lineWidth = b * (.4 + .6 * R(q) / 246) * Math.sin(q * PI) + .6; x.beginPath(); x.moveTo(...P(q)); x.lineTo(...P(q + 1 / 28)); x.stroke(); }
    }
    x.globalAlpha = 1; rund(x, 250, [[0, 'rgba(255,255,255,.5)'], [.16, 'rgba(255,255,255,.24)'], [.6, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
    x.globalCompositeOperation = 'destination-in'; rund(x, 256, [[0, '#000'], [.7, 'rgba(0,0,0,.95)'], [1, 'rgba(0,0,0,0)']]);
  }),
  ring: () => duk(256, 256, x => { const s = tal(41); rund(x, 128, [[0, 'rgba(255,255,255,0)'], [.62, 'rgba(255,255,255,.05)'], [.86, 'rgba(255,255,255,.85)'], [.93, '#fff'], [1, 'rgba(255,255,255,0)']]); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { x.save(); x.rotate(s() * 7); x.translate(0, -84 - s() * 36); x.scale(1.8, 1); rund(x, 4 + s() * 9, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]); x.restore(); } }),
  pelare: () => duk(128, 512, (x, b, h) => {
    const s = tal(9), g = x.createLinearGradient(-60, 0, 60, 0); [[0, 0], [.3, .22], [.44, .75], [.5, 1], [.56, .75], [.7, .22], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(-64, -h / 2, b, h);
    for (let i = 0; i < 26; i++) { const X = (s() - .5) * 84, L = 90 + s() * 260, y = (s() - .5) * h, v = x.createLinearGradient(0, y - L / 2, 0, y + L / 2); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.5, `rgba(255,255,255,${.5 - Math.abs(X) / 110})`); v.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = v; x.fillRect(X, y - L / 2, 1 + s() * 3, L); }
    x.globalCompositeOperation = 'destination-in'; const n = x.createLinearGradient(0, -h / 2, 0, h / 2); n.addColorStop(0, 'rgba(0,0,0,0)'); n.addColorStop(.45, 'rgba(0,0,0,.6)'); n.addColorStop(1, '#000'); x.fillStyle = n; x.fillRect(-64, -h / 2, b, h);
  }),
  svans: () => duk(256, 64, (x, b, h) => {
    for (const [d, a] of [[1, .28], [.55, .4], [.2, 1]]) { x.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 16; i++) { const q = (1 - i / 16) * d; x.globalAlpha = .16; x.beginPath(); x.moveTo(-b / 2, 0); x.quadraticCurveTo(b * .1, -h / 2 * q, b / 2, -h / 2 * q); x.lineTo(b / 2, h / 2 * q); x.quadraticCurveTo(b * .1, h / 2 * q, -b / 2, 0); x.fill(); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(b * .3, 0, b / 2, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-b / 2, -h / 2, b, h);      // mjuk längst fram
  }),
};

// ---------------- vad som händer runt var och en ----------------
// F = som i RORELSE, o = var fisken är (från boss.js), v = verktygen från bygg(). sida = sekunder sedan förra bilden
const SHOW = {
  drakgaddan(F, o, dt, v) {
    const { upp: u, tv } = F, i = sstep(0, .8, F.for);
    v.vatten(i, 7.5, { k: .95, snurr: .25 }); v.runt(9, i * (1 - .6 * F.hem), .75, 1.7, { fladdrar: .3, hoppar: .5 });
    v.bak(0, sstep(0, .75, u), F.B * 2.3, F.B * 2.3, { snurr: -1.1, k: .95 * (1 - .75 * F.hem) });
    v.strom('g', 40, dt, () => v.ur(F.B * .9, LAGA, { upp: [1.2, 3.2], s: [.08, .22], liv: [.7, 1.5] }));
    if (F.eld > .05) {                        // eldsflamman ut ur munnen
      const n = v.nos(), r = o.r + .1, c = Math.cos(r), s = Math.sin(r);
      if (v.en('eld')) { LJ('bossEffekt', 'eld', 1); LJ('sagaLjud', 'dan', F.forsta ? 1 : .7); }
      v.strom('e', 210 * F.eld, dt, () => { const q = spann(5, 8.5), w = spann(-.15, .15); v.korn(n.x, n.y, n.z, (c - s * w) * q, q * spann(-.24, -.02), (s + c * w) * q, S() < .4 ? [1, .93, .6] : [1, .74, .24], spann(.14, .3), spann(.45, .95), { form: S() < .6 ? LAGA : PRICK, vax: spann(.9, 1.9), g: -1, mot: 1.3, klar: .45, alfa: .6, svalnar: 2.6, snurr: 3 }); });
      v.ljusare = .35 * F.eld;
    }
  },
  enhorningslaxen(F, o, dt, v) {
    const { upp: u, tv, V } = F;
    v.vatten(sstep(0, .9, F.for), 9, { k: .6 });
    if (F.for > 0 && F.for < 1) v.strom('v', 30, dt, () => v.ur(F.B, STJARNA, { upp: [.5, 1.8], s: [.12, .34], liv: [.8, 1.8] }));
    v.bak(0, u * 1.02, F.B * 2.7, F.B * 2.7, { y: HOJD - .1, bort: 2.4, vinkel: u, k: .92, klar: .8 });          // regnbågen växer fram bakom språnget
    v.bak(1, sstep(.1, .5, tv / V), F.B * 1.5, F.B * 1.5, { snurr: .3, k: .3 * (1 - F.hem) });
    if (u > 0 && u < 1) v.strom('s', 90, dt, () => v.kropp(p => v.korn(p.x, p.y, p.z, spann(-.6, .6), spann(-.4, .6), spann(-.6, .6), v.valj(), spann(.18, .46), spann(.6, 1.5), { form: STJARNA, g: .7, klar: .2, snurr: 2 })));
    if (u >= 1) v.strom('r', F.forsta ? 42 : 26, dt, () => v.korn(...v.plats(F.D + spann(-2, 1.5), spann(-1, 1) * F.W, HOJD + F.H * spann(.4, .9)), spann(-.2, .2), spann(-1.5, -.7), 0, v.valj(), spann(.18, .44), spann(1.4, 2.4), { form: STJARNA, klar: .2, snurr: 1.4 }));
    // hornet blixtrar till
    const g = fonster(tv, V * .12, V * .5, V * .14), n = v.horn(); v.gnista(n, g * 2.6, tv * .9, [1, .95, 1]); if (tv > V * .14 && v.en('horn')) { LJ('sagaLjud', 'glitter', 1); for (let i = 0; i < 50; i++) v.korn(n.x, n.y, n.z, spann(-3, 3), spann(-2, 3.4), spann(-3, 3), v.valj(), spann(.1, .26), spann(.5, 1.2), { form: STJARNA, g: 2, mot: 1.6, klar: .2, snurr: 3 }); }
  },
  fenixfisken(F, o, dt, v) {
    const { upp: u, tv, V, forsta } = F, a = tv / V;
    v.vatten(sstep(0, .8, F.for), 7, { k: .95, snurr: .3 });
    v.strom('p', 70 * sstep(.2, 1, F.for) * (1 - F.hem * .8), dt, () => v.ur(F.B * .55, LAGA, { upp: [1.8, 4.6], s: [.08, .24], liv: [.7, 1.6] }));
    // först brinner den upp till aska, sedan föds den igen
    const upp_ = forsta ? sstep(.05, .27, a) : u > 0 ? 1 : 0, fods = forsta ? sstep(.36, .66, a) : sstep(.02, .5, a);
    v.kropp.ask = klamp(upp_ - fods, 0, 1); v.kropp.farg = forsta && fods <= 0 ? [.09, .04, .03, .86] : [0, 0, 0, 0]; v.kropp.kant = 1 + 1.2 * (1 - fods) + (forsta && fods <= 0 ? .8 : 0);
    if (forsta && upp_ > 0 && upp_ < 1) v.strom('a', 170, dt, () => v.kropp(p => v.korn(p.x, p.y, p.z, spann(-.8, .8), spann(.6, 2.6), spann(-.8, .8), v.valj(), spann(.06, .2), spann(.6, 1.5), { form: LAGA, g: -.8, mot: .6, klar: .2, snurr: 2 })));
    const vid = forsta ? .34 : .02; if (a > vid && v.en('fods')) { v.blixtra(.8); LJ('bossEffekt', 'eld', 1); LJ('sagaLjud', 'glitter', forsta ? 1 : .6); v.small(90, 6, { form: LAGA }); }
    const oppna = studs(sstep(vid, vid + .26, a)) * (a > vid ? 1 : 0), slag = 1 + .05 * Math.sin(tv * 6);
    v.bak(0, oppna, F.B * 2.55 * slag, F.B * 2.55 * (2 - slag), { y: HOJD + .5, k: .92 * (1 - .55 * F.hem) });
    v.bak(1, Math.max(u * (1 - fods), .55 * fods), F.B * 2.4, F.B * 2, { k: .9 * (1 - .6 * F.hem) });
    if (a > vid) v.strom('f', 16, dt, () => v.korn(...v.plats(F.D + spann(-1, 1.5), spann(-1, 1) * F.W, HOJD + F.H * spann(.2, .6)), spann(-.4, .4), spann(-1, -.4), 0, v.valj(), spann(.18, .34), spann(1.2, 2.2), { form: BLAD, klar: .3, snurr: 1.6 }));
  },
  isdrottningen(F, o, dt, v) {
    const { tv, V } = F, spricker = V * .2, hel = tv < spricker; F.fryst = hel;
    v.vatten(sstep(0, 1, F.for), 10, { k: .96, klar: 1 }); v.runt(10, sstep(.25, 1, F.for), 1.05, 2.3, { klar: 1 });
    if (F.for > .05 && v.en('fryser')) LJ('bossEffekt', 'is', 1);
    v.kropp.farg = [.72, .91, 1, hel ? .74 : lerp(.74, .2, sstep(spricker, spricker + .25, tv)) * (1 - .6 * F.hem)]; v.kropp.kant = 1.7;
    if (!hel && v.en('spricker')) { LJ('bossEffekt', 'is', 1.4); LJ('sagaLjud', 'glitter', .8); v.blixtra(.55); for (let i = 0; i < 110; i++) v.kropp(p => v.korn(p.x, p.y, p.z, spann(-4, 4), spann(-1.5, 4.5), spann(-4, 4), v.valj(), spann(.1, .34), spann(.6, 1.4), { form: S() < .4 ? FLINGA : BLAD, g: 6, klar: .75, snurr: 6 })); }
    v.bak(0, hel ? 0 : studs(sstep(spricker, spricker + V * .2, tv)), F.B * 2.4, F.B * 2.4, { snurr: .12, k: .95 * (1 - .55 * F.hem) });
    v.strom('s', 46, dt, () => v.korn(...v.plats(spann(2.5, F.D + 2), spann(-1, 1) * F.W, spann(2.5, HOJD + F.H * .9)), spann(-.5, .3), spann(-1.5, -.7), 0, [1, 1, 1], spann(.07, .2), 2.6, { form: FLINGA, klar: .8, snurr: .8 }));
  },
  mankarpen(F, o, dt, v) {
    const { tv, V } = F, m = F.T === TID ? sstep(0, 1, F.for * .75 + F.upp * .4) : sstep(0, 1, F.for * .5 + F.upp * .6), lyser = sstep(V * .12, V * .42, tv);
    v.bak(0, 1, F.B * 2.5, F.B * 2.5, { y: lerp(-F.B * 1.4, HOJD + .1, m), bort: 3, k: 1 - .35 * F.hem, klar: .8 });       // månen går upp ur vattnet
    v.vatten(sstep(0, 1, m), 11, { k: .85, smal: .5, mot: true });
    v.kropp.farg = [.03, .04, .12, .95 * (1 - lyser)]; v.kropp.kant = .5 + 1.3 * lyser;                                        // först bara en svart skugga framför månen
    v.strom('s', 22, dt, () => v.korn(...v.plats(F.D + spann(0, 2), spann(-1, 1) * F.W, spann(1, HOJD + F.H * .85)), 0, spann(-.05, .1), 0, v.valj(), spann(.1, .32), spann(.8, 1.7), { form: STJARNA, klar: .3, snurr: .5 }));
    if (lyser > .05 && v.en('lyser')) { LJ('sagaLjud', 'glitter', .9); v.small(60, 3.4, { form: STJARNA, g: .3 }); }
  },
  trollmalen(F, o, dt, v) {
    const { upp: u, tv } = F, i = sstep(0, .7, F.for);
    v.vatten(i, 8.5, { k: .85, snurr: .5 }); v.runt(10, i, 3.4, 2.4, { driver: .35, k: .9 });
    v.kropp.farg = [.03, .12, .06, .92 * (1 - sstep(.5, 1, u))]; v.kropp.kant = .8 + .6 * u;
    // ögonen lyser i mörkret innan man ser den
    v.ogon(sstep(.35, .9, F.for) * (1 - .6 * sstep(0, 1, tv)), .9);
    v.bak(0, studs(sstep(.2, 1, u)), F.B * 2.3, F.B * 2.3, { snurr: .5, k: .95 * (1 - .6 * F.hem) }); v.bak(1, studs(sstep(.4, 1, u + tv)), F.B * 1.45, F.B * 1.45, { snurr: -.8, k: .8 * (1 - .8 * F.hem) });
    v.strom('l', 26 * i, dt, () => { const a = spann(0, 7), r = spann(1.2, F.B * 1.1); v.korn(o.x + Math.cos(a) * r, spann(.3, HOJD + 1.8), o.z + Math.sin(a) * r * .7, 0, spann(-.1, .3), 0, v.valj(), spann(.1, .26), spann(1.6, 3), { form: PRICK, virvel: spann(.5, 1.3), blink: 7 }); });
    v.strom('u', 5 * u, dt, () => v.ur(F.B * .8, RUNA + (S() < .5 ? 0 : 1), { upp: [.8, 1.8], s: [.24, .42], liv: [1.4, 2.4] }));
  },
  nackrosfisken(F, o, dt, v) {
    const { upp: u, tv, V } = F;
    v.vatten(sstep(0, 1, F.for), 10.5, { k: 1, klar: 1 }); v.runt(9, sstep(.15, 1, F.for), 1.35, 1.35, { klar: 1, sprid: 1.25 });
    if (F.for > .1 && v.en('slarut')) LJ('sagaLjud', 'glitter', .5);
    v.bak(0, studs(sstep(.35, 1, u)), F.B * 2.35, F.B * 2.35, { snurr: .16, k: .9 * (1 - .45 * F.hem), klar: .8 });
    const n = u > 0 ? lerp(120, 26, sstep(0, V * .5, tv)) : 26 * F.for;      // bladen virvlar runt den, först tätt och sedan lugnt
    v.strom('b', n, dt, () => { const a = spann(0, 7), r = spann(.9, F.B * .95); v.korn(o.x + Math.cos(a) * r, spann(.05, 1.2), o.z + Math.sin(a) * r * .8, 0, spann(.8, 2.4), 0, v.valj(), spann(.14, .32), spann(1.2, 2.4), { form: BLAD, virvel: 3.4 - r * .5, g: .5, klar: .9, snurr: 4 }); });
  },
  askhajen(F, o, dt, v) {
    const { upp: u, tv, V } = F, i = sstep(0, .6, F.for);
    v.bak(0, 1, F.B * 4.6, Math.max(F.B * 2, F.H), { y: HOJD + F.H * .66 + (1 - i) * 3, bort: 2.6, k: i * (1 - .4 * F.hem), klar: 1, vaggar: .3 });
    v.vatten(u > 0 ? 1 : i * .5, 8, { k: (.5 + .5 * Math.sin(tv * 33 + u * 40)) * (u > 0 ? 1 : .6), snurr: .1 });
    const slag = (namn, villkor, s = 0) => { if (villkor && v.en(namn)) { v.blixtned(s); v.blixtra(.9); LJ('bossEffekt', 'blixt', 1); LJ('aska', .8); } };
    if (F.forsta) { slag('a', F.for > .3, -F.B * .7); slag('b', F.for > .62, F.B * .75); }
    slag('c', F.for >= .97); slag('d', tv > V * .22); if (F.forsta) slag('e', tv > V * .48, -F.B * .5);
    v.bak(1, u > 0 ? .5 + .5 * v.blixtrar : 0, F.B * 2.6, F.B * 2, { k: (.45 + .55 * v.blixtrar) * (1 - .7 * F.hem) });
    v.strommar(u > 0 ? 1 - .7 * F.hem : 0);
    if (u > 0) v.strom('g', 46, dt, () => v.kropp(p => v.korn(p.x, p.y, p.z, spann(-2.6, 2.6), spann(-.5, 3), spann(-2.6, 2.6), v.valj(), spann(.05, .14), spann(.2, .55), { form: STJARNA, g: 7, klar: .3 })));
  },
  sjokungen(F, o, dt, v) {
    const { upp: u, tv, V } = F, i = sstep(0, .75, F.for);
    v.vatten(i, 8.5, { k: .8, snurr: .9 });
    v.pelare(i * (1 - sstep(V * .72, V * .95, tv)), F.B * .8, .75, 4.6);
    if (F.for > .05 && v.en('stiger')) LJ('hajHopp');
    v.strom('v', 60 * i * (1 - F.hem), dt, () => { const s = S() < .5 ? -1 : 1, [x, y, z] = v.plats(F.D + .3, s * F.B * .8, 4.2 * i); v.korn(x, y, z, spann(-1.6, 1.6), spann(.4, 2.4), spann(-1.2, 1.2), [.8, .94, 1], spann(.07, .2), spann(.6, 1.2), { g: 7, klar: .7 }); });
    v.bak(0, sstep(.1, .9, u), F.B * 3, F.B * 3, { snurr: .22, k: .85 * (1 - .5 * F.hem) });
    v.bak(1, 1, F.B * .74, F.B * 1.9, { y: lerp(-F.B, HOJD + F.B * .34, studs(sstep(.25, 1, u))), bort: 1.1, k: u > .1 ? 1 - .75 * F.hem : 0, klar: 1 });      // treudden reser sig bakom den
    // kronan den har på huvudet blixtrar till
    const g = fonster(tv, V * .12, V * .5, V * .14), n = v.huvud(); n.y += .25; v.gnista(n, g * 2.4, tv * .8, [1, .93, .6]);
    if (tv > V * .14 && v.en('kront')) { LJ('sagaLjud', 'dan', F.forsta ? 1 : .7); LJ('sagaLjud', 'glitter', .8); v.blixtra(.4); for (let k = 0; k < 70; k++) v.korn(n.x, n.y, n.z, spann(-3, 3), spann(-1, 4), spann(-3, 3), v.valj(), spann(.12, .34), spann(.6, 1.4), { form: STJARNA, g: 3.5, klar: .3, snurr: 3 }); }
    if (u > 0) v.strom('b', 20, dt, () => v.ur(F.B * .9, BUBBLA, { upp: [.8, 2.2], s: [.1, .26], liv: [1.2, 2.2] }));
  },
  storsjoodjuret(F, o, dt, v) {
    const { upp: u, tv } = F, i = sstep(0, .6, F.for);
    v.vatten(i, 9, { k: .9, klar: 1 });
    v.bak(0, 1, F.B * 3.4, F.B * 1.5, { y: .9, bort: 3.4, k: i, klar: 1, vaggar: .7, mjuk: .8 }); v.bak(1, 1, F.B * 3, F.B * 1, { y: .45, bort: -1.3, k: i * (.35 + .55 * u - .3 * F.hem), klar: 1, vaggar: -.9, mjuk: .9 });      // dimma bakom och framför
    if (u <= 0 && o.y > -.9) v.strom('p', 60, dt, () => v.kropp(p => v.korn(p.x, .08, p.z, spann(-.6, .6), spann(.4, 1.6), spann(-.6, .6), [1, 1, 1], spann(.08, .2), spann(.4, .9), { g: 5, klar: .85 })));
    v.kropp.farg = [.02, .09, .1, .85 * (1 - sstep(.5, 1, u))]; v.kropp.kant = .7 + .9 * sstep(.4, 1, u);
    v.ogon(u > 0 ? sstep(.2, .6, u) * (1 - .7 * F.hem) : 0, .55);
    if (u > 0 && u < 1) v.strom('v', 130, dt, () => v.kropp(p => v.korn(p.x, p.y, p.z, spann(-1, 1), spann(-.6, .8), spann(-1, 1), [.85, .96, 1], spann(.06, .18), spann(.5, 1.1), { g: 8, klar: .8 })));      // vattnet forsar av den
    if (u > .1 && v.en('vral')) { LJ('sagaLjud', 'vral', F.forsta ? 1 : .7); LJ('hajHopp'); F.gungar = 1; }
    if (u >= 1) v.strom('d', 12, dt, () => v.ur(F.B, BUBBLA, { upp: [.5, 1.5], s: [.1, .22], liv: [1, 2] }));
  },
};

// ---------------- allt tillsammans ----------------
const PLAN_V = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// uFram = hur mycket som är framme (1 = allt): uSatt 0 = allt på en gång, 1 = runt som en visare från vänster till höger, 2 = från mitten och ut
const PLAN_F = `uniform sampler2D map;uniform vec3 uTon;uniform float uK,uKlar,uFram,uSatt,uMjuk;varying vec2 vUv;varying vec3 vW;
void main(){vec4 t=texture2D(map,vUv);vec2 p=vUv-.5;float a=t.a*uK;
 if(uSatt>1.5)a*=1.-smoothstep(uFram-.12,uFram,length(p)*1.9+(t.r-.5)*.12);
 else if(uSatt>.5)a*=1.-smoothstep(uFram-.06,uFram,atan(p.y+.117,-p.x)/3.1416*.98+.01);
 a*=smoothstep(-.02,uMjuk,vW.y+uSatt);gl_FragColor=vec4(t.rgb*uTon*a,a*uKlar);}`;
// h och u = samma som till bosseffekter.js. boss = gruppen som kroppen sitter i
function bygg(THREE, h, u, boss) {
  const lagg = (o, ordning, var_ = h.scene) => { o.renderOrder = ordning; o.visible = false; o.frustumCulled = false; var_.add(o); return o; };
  const sken = glodbild(THREE), ogonen = [];
  const sprite = (karta, ordning, var_) => lagg(new THREE.Sprite(new THREE.SpriteMaterial({ map: karta, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), ordning, var_);
  let morker = 0, blixtrar = 0, ljusare = 0; const { mesh: duken, uN } = nattduk(THREE, () => morker * (1 - .85 * blixtrar) * (1 - ljusare)), natt = lagg(duken, -10);
  const plan = new THREE.PlaneGeometry(1, 1), platt = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), fot = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
  const mat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide, vertexShader: PLAN_V, fragmentShader: PLAN_F, uniforms: { map: { value: h.prick }, uTon: { value: [1, 1, 1] }, uK: { value: 0 }, uKlar: { value: 0 }, uFram: { value: 1 }, uSatt: { value: 0 }, uMjuk: { value: .12 } } });
  const bak = [lagg(new THREE.Mesh(plan, mat()), -8), lagg(new THREE.Mesh(plan, mat()), -7)], yta = lagg(new THREE.Mesh(platt, mat()), -9), rMat = mat(), RUNT = 10, runt = Array.from({ length: RUNT }, () => lagg(new THREE.Mesh(fot, rMat), -6));
  const aura = sprite(sken, -7), ljus = lagg(new THREE.Mesh(platt, new THREE.MeshBasicMaterial({ map: sken, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), -8), gnistan = sprite(new THREE.CanvasTexture(duk(128, 128, x => { rund(x, 40, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { x.rotate(PI / 4); const L = i % 2 ? 34 : 63; x.beginPath(); x.moveTo(-3.5, 0); x.quadraticCurveTo(-1, -12, 0, -L); x.quadraticCurveTo(1, -12, 3.5, 0); x.fill(); } })), 5);
  ogonen.push(sprite(sken, 4), sprite(sken, 4));
  const BLIXT = 7, band = blixtband(THREE, h, u.uF1, BLIXT), blixtar = lagg(band.mesh, 4), bl = Array.from({ length: BLIXT }, () => ({ liv: 0, ny: 0, vanta: S(), a: new THREE.Vector3(), b: new THREE.Vector3(), bred: .1 }));

  // entrén: virveln, ringarna och svansen på vattnet, och ljuspelaren där den kommer upp
  const nyMat = () => { const m = mat(); m.uniforms.uMjuk.value = .01; return m; }, virvel = lagg(new THREE.Mesh(platt, nyMat()), -9), ringar = [0, 1].map(() => lagg(new THREE.Mesh(platt, nyMat()), -8)), pelare = lagg(new THREE.Mesh(fot, nyMat()), -7);
  const LED = 40, sP = new Float32Array(LED * 6), sG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sP, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: LED * 2 }, (_, i) => [1 - (i >> 1) / (LED - 1), i % 2]).flat(), 2)), svans = lagg(new THREE.Mesh(sG, nyMat()), -6);
  sG.setIndex(Array.from({ length: LED - 1 }, (_, i) => [0, 1, 2, 1, 3, 2].map(k => i * 2 + k)).flat());
  const ENTREMESH = [virvel, ...ringar, pelare, svans], ENTREKARTA = { virvel: [virvel], ring: ringar, pelare: [pelare], svans: [svans] };

  // kornen: som i bosseffekter.js, men med egna former som snurrar, och de kan gå runt fisken (virvel)
  const N = 380, P = new Float32Array(N * 3), C = new Float32Array(N * 4), D = new Float32Array(N * 4), V = new Float32Array(N * 3), L = new Float32Array(N), O = Array.from({ length: N }, () => ({})), mitt = { x: 0, z: 0 };
  const kG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)).setAttribute('aF', new THREE.BufferAttribute(C, 4)).setAttribute('aD', new THREE.BufferAttribute(D, 4)), uH = { value: 800 };
  const korn = lagg(new THREE.Points(kG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { map: { value: new THREE.CanvasTexture(former()) }, uH },
    vertexShader: 'attribute vec4 aF,aD;uniform float uH;varying vec4 vF;varying vec3 vD;void main(){vF=aF;vD=aD.yzw;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aF.a>.003?min(aD.x*projectionMatrix[1][1]*uH*.5/max(.1,-m.z),uH*.26):0.;}',
    fragmentShader: 'uniform sampler2D map;varying vec4 vF;varying vec3 vD;void main(){vec2 p=gl_PointCoord-.5;float s=sin(vD.z),c=cos(vD.z);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);if(max(abs(p.x),abs(p.y))>.49)discard;float a=texture2D(map,vec2((p.x+.5+vD.y)/8.,.5-p.y)).a*vF.a;gl_FragColor=vec4(vF.rgb*a,a*vD.x);}' })), 3);
  const storlek = new THREE.Vector2(); korn.onBeforeRender = r => { const m = r.getRenderTarget(); uH.value = m ? m.height : r.getDrawingBufferSize(storlek).y; };
  let ki = 0;
  function nytt(x, y, z, vx, vy, vz, farg, s, liv, o = {}) {
    const i = ki++ % N; P.set([x, y, z], i * 3); V.set([vx, vy, vz], i * 3); C.set([...farg, 0], i * 4); D.set([s, o.klar || 0, o.form || 0, o.form === LAGA || o.form >= RUNA ? spann(-.4, .4) : spann(0, 6)], i * 4); L[i] = liv;
    Object.assign(O[i], { max: liv, alfa: o.alfa ?? 1, g: o.g || 0, mot: o.mot || 0, vax: o.vax || 0, snurr: (o.snurr || 0) * (S() < .5 ? -1 : 1), virvel: o.virvel || 0, svalnar: o.svalnar ?? (o.form === LAGA ? .7 : 0), blink: o.blink || 0 }); korn.visible = true;
  }
  function flyg(dt, t) {
    let lever = false;
    for (let i = 0; i < N; i++) {
      if (L[i] <= 0) continue; const o = O[i], j = i * 3, q4 = i * 4; L[i] -= dt; if (L[i] <= 0 || P[j + 1] < -.1) { L[i] = 0; C[q4 + 3] = 0; continue; } lever = true;
      const b = Math.exp(-o.mot * dt); V[j] = V[j] * b + Math.sin(t * 2.3 + i) * dt * .5; V[j + 1] = V[j + 1] * b - o.g * dt; V[j + 2] = V[j + 2] * b + Math.cos(t * 1.9 + i * 2) * dt * .5;
      for (let k = 0; k < 3; k++) P[j + k] += V[j + k] * dt;
      if (o.virvel) { const a = o.virvel * dt, c = Math.cos(a), s = Math.sin(a), x = P[j] - mitt.x, z = P[j + 2] - mitt.z; P[j] = mitt.x + c * x - s * z; P[j + 2] = mitt.z + s * x + c * z; }
      if (o.svalnar) { C[q4 + 1] *= Math.exp(-o.svalnar * dt); C[q4 + 2] *= Math.exp(-o.svalnar * 2.2 * dt); }
      D[q4] += o.vax * dt; D[q4 + 3] += o.snurr * dt; const q = L[i] / o.max; C[q4 + 3] = o.alfa * Math.min(1, q * 2.5, (1 - q) * 9 + .15) * (o.blink ? .55 + .45 * Math.sin(t * o.blink + i) : 1);
    }
    for (const n of ['position', 'aF', 'aD']) kG.attributes[n].needsUpdate = true; korn.visible = lever;
  }

  let T = null, id = '', modell = null, langd = 1, rest = {}, bilder = {}, o = null, F = null, tid = 0, svepet = 2, yaw = 0, ritad = '', kvar = [], delade = Object.entries(ENTREBILDER), E = null, eK = 0;
  const KARTOR = { bak: bak[0].material.uniforms.map, bak2: bak[1].material.uniforms.map, vatten: yta.material.uniforms.map, runt: rMat.uniforms.map };
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const pa = (i, dy, ut) => { const R = modell.rygg, [x, y, hh] = R[klamp(Math.round(i), 0, R.length - 1)], a = klamp(.5 - x / langd, 0, 1); return ut.set(x, y + hh * dy, u.uBoj.value * a * a * Math.sin(u.uFas.value - a * 2.6)).applyMatrix4(boss.matrixWorld); };
  const antal = (vad, n, dt) => { const s = (rest[vad] || 0) + n * dt, h_ = Math.floor(s); rest[vad] = s - h_; return h_; };
  // verktygen som SHOW använder
  const v = {
    korn: nytt, ljusare: 0, get blixtrar() { return blixtrar; },
    en: namn => F && !F.gjort[namn] && (F.gjort[namn] = true),                 // sant bara en gång per fisk
    valj: () => T.farger[Math.floor(S() * T.farger.length)],
    strom(namn, n, dt, f) { for (let i = Math.min(14, antal(namn, n, dt)); i--;) f(); },      // n i sekunden
    plats: (f, s, y) => { const c = Math.cos(o.stod.a), n = Math.sin(o.stod.a); return [o.stod.x + c * f - n * s, y, o.stod.y + n * f + c * s]; },
    ur(r, form, { upp, s, liv }) { const a = spann(0, 7), q = Math.sqrt(S()) * r; nytt(o.x + Math.cos(a) * q, .06, o.z + Math.sin(a) * q * .7, spann(-.3, .3), spann(...upp), spann(-.3, .3), v.valj(), spann(...s), spann(...liv), { form, g: form === LAGA ? -.6 : 0, klar: T.klar ?? .2, snurr: form === LAGA || form >= RUNA ? .4 : 2 }); },
    small(n, kraft, m = {}) { for (let i = 0; i < n; i++) { const a = spann(0, 7), b = spann(-.6, 1.2), q = kraft * (.35 + .65 * S()); nytt(o.x, Math.max(.1, o.y), o.z, Math.cos(a) * Math.cos(b) * q, Math.sin(b) * q + .8, Math.sin(a) * Math.cos(b) * q, v.valj(), spann(.12, .32), spann(.7, 1.5), { form: T.form, g: T.g, mot: 1, klar: T.klar ?? .2, snurr: 3, ...m }); } },
    nos: () => v1.set(modell.nos[0], modell.nos[1], 0).applyMatrix4(boss.matrixWorld), huvud: () => pa(modell.rygg.length * .8, 1, v1), horn: () => { pa(modell.rygg.length * .86, 1.5, v1); return v1; },
    blixtra(k) { if (!lugn.matches) blixtrar = Math.max(blixtrar, k); },
    vatten(fram, st, { k = 1, klar = 0, snurr = 0, smal = 1, mot = false } = {}) { yta.visible = fram > .01; if (!yta.visible) return; const m = yta.material.uniforms; m.uK.value = k * v.ton; m.uKlar.value = klar; m.uFram.value = fram * 1.15; m.uSatt.value = 2; const [x, , z] = v.plats(F.D, 0, 0); yta.position.set(x, .026, z); yta.rotation.y = mot ? -o.stod.a : tid * snurr; yta.scale.set(st, 1, st * smal); },
    bak(i, fram, b, hojd, { y = HOJD, bort = 1.7, snurr = 0, k = 1, klar = 0, vinkel, vaggar = 0, mjuk = .12 } = {}) { const m = bak[i], q = m.material.uniforms; m.visible = fram > .01 && k > .01; if (!m.visible) return; q.uK.value = k * v.ton * (vinkel === undefined ? Math.min(1, fram * 1.6) : 1); q.uKlar.value = klar; q.uSatt.value = vinkel === undefined ? 0 : 1; q.uFram.value = vinkel ?? 1; q.uMjuk.value = mjuk; m.position.set(...v.plats(F.D + bort, Math.sin(tid * .5 + i) * vaggar, y)); m.rotation.set(0, yaw, tid * snurr); const s = vinkel === undefined ? fram : 1; m.scale.set(b * s, hojd * s, 1); m.renderOrder = bort < 0 ? 2 : i - 8; },
    // n stycken i en ring på vattnet. De växer upp en i taget
    runt(n, fram, b, hojd, { fladdrar = 0, hoppar = 0, driver = 0, klar = 0, k = 1, sprid = 1 } = {}) {
      rMat.uniforms.uK.value = k * v.ton; rMat.uniforms.uKlar.value = klar;
      runt.forEach((m, i) => { const q = i < n ? studs(mellan(fram * 1.6 - i * .6 / n, 0, 1)) : 0; m.visible = q > .02; if (!m.visible) return; const a = i / n * 2 * PI + .3 + tid * driver, r = F.B * .86 * sprid * (.86 + .14 * Math.sin(i * 5)), [x, y, z] = v.plats(F.D + Math.sin(a) * 1.9, Math.cos(a) * r, driver ? -hojd * .42 : 0); m.position.set(x, y, z); m.rotation.y = yaw; const s = q * (.72 + .28 * Math.sin(i * 2.7)), f = 1 + fladdrar * Math.sin(tid * 13 + i * 2) * .5; m.scale.set(b * s * (2 - f) * (i % 2 ? 1 : -1), hojd * s * f * (1 + hoppar * .3 * Math.sin(tid * 5 + i)), 1); m.renderOrder = Math.sin(a) > -.05 ? -6 : 2; });
    },
    pelare(fram, sid, b, hojd) { rMat.uniforms.uK.value = v.ton; rMat.uniforms.uKlar.value = .55; runt.forEach((m, i) => { m.visible = i < 4 && fram > .02; if (!m.visible) return; const [x, y, z] = v.plats(F.D + .3, (i % 2 ? 1 : -1) * sid, 0); m.position.set(x, y, z); m.rotation.y = yaw; m.scale.set(b * (i < 2 ? 1.15 : -.8) * (1 + .08 * Math.sin(tid * 17 + i * 2)), hojd * fram * (.94 + .06 * Math.sin(tid * 9 + i * 1.7)), 1); m.renderOrder = -6; }); },
    gnista(p, st, rot, farg) { gnistan.visible = st > .02; if (!gnistan.visible) return; gnistan.position.copy(p); gnistan.scale.setScalar(st); gnistan.material.rotation = rot; gnistan.material.color.setRGB(...farg); },
    ogon(k, st) { ogonen.forEach((m, i) => { m.visible = k > .02 && (i === 0 || o.y < -.6); if (!m.visible) return; if (o.y > -.6) { m.position.set(modell.oga[0], modell.oga[1], modell.oga[2] + .1).applyMatrix4(boss.matrixWorld); if (m.position.y < .05) m.position.y = .05; } else m.position.set(...v.plats(F.D - .4, (i ? 1 : -1) * .55, .12)); m.scale.setScalar(st * (.92 + .08 * Math.sin(tid * 8))); m.material.color.setRGB(...T.farger[1]); m.material.opacity = k; }); },
    blixtned(s) { for (let i = 0; i < 2; i++) { const b = bl[i], [x, , z] = v.plats(F.D + .2, s, 0); b.b.set(x, .02, z); b.a.set(x + spann(-1.5, 1.5), 10, z + 1.5); b.liv = .34; b.ny = 0; b.bred = i ? .13 : .22; b.tagg = .12; } for (let i = 0; i < 34; i++) { const [x, , z] = v.plats(F.D, s, 0), a = spann(0, 7), q = spann(1, 4); nytt(x, .08, z, Math.cos(a) * q, spann(1.5, 5), Math.sin(a) * q, v.valj(), spann(.06, .18), spann(.4, .9), { form: STJARNA, g: 8, klar: .4 }); } h.plaska(...v.plats(F.D, s, 0), 24, 1.4); },
    strommar(k) { for (let i = 2; i < BLIXT; i++) { const b = bl[i]; if (b.liv > 0 || S() > k * .2) continue; const n = modell.rygg.length, p = spann(3, n - 4); pa(p, S() < .5 ? 1 : -.6, b.a); pa(p + (S() < .5 ? -1 : 1) * spann(8, 20), S() < .5 ? 1 : -.5, b.b); b.liv = spann(.08, .2); b.ny = 0; b.bred = .1; b.tagg = .2; } },
    ton: 1,
  };
  v.kropp = f => { pa(spann(3, modell.rygg.length - 4), spann(-.7, 1.1), v2); f(v2); }; Object.assign(v.kropp, { ask: 0, farg: [0, 0, 0, 0], kant: .4 });

  function slack() {
    L.fill(0); for (let i = 0; i < N; i++) C[i * 4 + 3] = 0; bl.forEach((b, i) => { b.liv = 0; band.slack(i); });
    for (const m of [korn, blixtar, aura, ljus, natt, yta, gnistan, ...bak, ...runt, ...ogonen, ...ENTREMESH]) m.visible = false;
    morker = blixtrar = ljusare = 0; v.ton = 1; F = E = null; u.uAsk.value = 0; u.uSvep.value = 2; u.uSkugga.value = [0, 0, 0, 0]; u.uKant.value = [0, 0, 0];
  }
  // bilderna till just den här fisken ritas medan man väntar på att den ska hugga
  function stall(b, n, m) {
    slack(); T = temat(b.id); id = b.id; modell = m; langd = b.langd; rest = {}; uN.uFarg.value.set(...T.natt); u.uF1.value.set(...T.kant); aura.material.color.setRGB(...T.kant); ljus.material.color.setRGB(...T.kant);
    if (ritad === b.id) return; ritad = b.id;
    for (const k in KARTOR) KARTOR[k].value = h.prick; for (const k in bilder) bilder[k].dispose(); bilder = {}; kvar = Object.entries(BILDER[b.id] || {});
  }
  function forbered() {
    if (delade.length) { const [k, rita] = delade.pop(), b = new THREE.CanvasTexture(rita()); b.anisotropy = 4; for (const m of ENTREKARTA[k]) m.material.uniforms.map.value = b; h.skicka(b); return; }      // entréns bilder först, den kommer före allt annat
    if (!kvar.length) return; const [k, rita] = kvar.pop(); bilder[k] = KARTOR[k].value = new THREE.CanvasTexture(rita()); bilder[k].anisotropy = 4; h.skicka(bilder[k]);      // en bild åt gången, så att det inte hackar
  }
  // Entrén, i fiskens egna färger och med dess korn. Den går av sig själv på E.t, så att det som är kvar tonar ut medan fisken redan rusar
  const farg = (vitt, i = -1) => (i < 0 ? T.kant : T.farger[i]).map(x => lerp(x, 1, vitt)), visa = (m, k, ton) => { m.visible = k > .01; m.material.uniforms.uK.value = k; m.material.uniforms.uTon.value = ton; };
  function entren(dt) {
    const { t, t1, t2, t3, D, sida } = E, hel = E.T === ENTRE, q = mellan(t, 0, t1), still = mellan(t, t1, t2), u = mellan(t, t2, t3), p = hang(u), cirklar = t < t1, luft = t >= t2 && t < t3, en = n => !E.gjort['e' + n] && (E.gjort['e' + n] = true);
    const [mx, , mz] = v.plats(D, 0, 0); if (t < t2) { mitt.x = mx; mitt.z = mz; }
    // virveln växer, snurrar fortare och dras ihop till en punkt
    E.vrid = (E.vrid || 0) + dt * (1.4 + 7 * q * q + 15 * still) * sida; visa(virvel, eK * sstep(0, .5, q) * (1 - mellan(t, t2, t2 + .25)) * (hel ? 1 : .7), farg(.35));
    virvel.position.set(mx, .024, mz); virvel.rotation.y = -E.vrid; virvel.scale.set(1, 1, 1).multiplyScalar(E.R * lerp(1.6, 3.3, sstep(0, .9, q)) * (1 - .88 * still * still)); virvel.material.uniforms.uKlar.value = .25;
    // två ringar breder ut sig när den kommer upp, och två när den landar
    const [us, ls] = [0, 1.45 * E.S * sida], landat = E.tIn === undefined ? -1 : t - E.tIn;
    ringar.forEach((m, i) => { const ner = landat >= 0, a = mellan((ner ? landat : t - t2) - i * .16, 0, 1.15), [x, , z] = v.plats(D, ner ? ls : us, 0), st = 1 + (ner ? 11 : 13) * (1 - (1 - a) ** 2.4) * (1 - i * .25); visa(m, eK * (a > 0 ? (1 - a) ** 1.4 : 0), farg(.45)); m.position.set(x, .03 + i * .002, z); m.rotation.y = i * 2 + E.vrid * .05; m.scale.set(st, 1, st); });
    // ljuspelaren: en smal strimma medan det är stilla, som slår ut när den kommer
    const a = t - t2, pk = a < 0 ? still * still * .8 : Math.exp(-a * 2.6) * (hel ? 1 : .8), [px, , pz] = v.plats(D + .5, us, 0); visa(pelare, eK * pk, farg(.4)); pelare.position.set(px, 0, pz); pelare.rotation.y = yaw; pelare.scale.set(a < 0 ? .12 + .3 * still : lerp(4.6, 1.2, sstep(0, .8, a)), a < 0 ? 5 * still : 13, 1);
    if (still > 0 && a < .15) { v2.set(px, .15, pz); v.gnista(v2, (a < 0 ? still * 1.6 : 3.4) * eK, t * 3, farg(.6)); }
    // svansen av ljus efter den, på vattnet och i luften
    const fran = cirklar ? 0 : t2, bred = cirklar ? .5 * sstep(0, .3, q) + .25 : .95, steg = (cirklar ? .7 : .55) / LED, sk = cirklar ? sstep(.05, .35, q) * (1 - sstep(.86, 1, q)) : luft ? 1 - sstep(.55, .95, p) : 0; visa(svans, eK * sk, farg(.3)); svans.renderOrder = cirklar ? 2 : -6;      // skuggan i vattnet ritas som nummer 1
    if (svans.visible) {
      let fx = 0, fy = 0, fz = 0; for (let i = 0; i < LED; i++) {
        const tt = Math.max(fran, t + (cirklar ? .1 : 0) - i * steg), P0 = vagen(E, tt), P1 = vagen(E, tt + .02), A = v.plats(P0[0] + (luft ? .15 : 0), P0[1], cirklar ? .035 : P0[2]), B = v.plats(P1[0], P1[1], cirklar ? .035 : P1[2]), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2];
        if (cirklar) { fx = -dz; fy = 0; fz = dx; } else { v1.set(A[0], A[1], A[2]).sub(h.kamera.position); fx = dy * v1.z - dz * v1.y; fy = dz * v1.x - dx * v1.z; fz = dx * v1.y - dy * v1.x; }
        const l = bred * (1 - .75 * i / LED) / (Math.hypot(fx, fy, fz) || 1), j = i * 6; sP[j] = A[0] + fx * l; sP[j + 1] = A[1] + fy * l; sP[j + 2] = A[2] + fz * l; sP[j + 3] = A[0] - fx * l; sP[j + 4] = A[1] - fy * l; sP[j + 5] = A[2] - fz * l;
      }
      sG.attributes.position.needsUpdate = true;
    }
    // kornen: stänk och gnistor där den simmar, allt sugs in i virveln, och de regnar av den i luften
    const m = { form: T.form, klar: T.klar ?? .2, snurr: 2 };
    if (cirklar) {
      v.strom('ea', 70 * sstep(0, .3, q), dt, () => nytt(o.x + spann(-.3, .3), .08, o.z + spann(-.3, .3), spann(-.7, .7), spann(.7, 2.8), spann(-.7, .7), v.valj(), spann(.1, .3), spann(.6, 1.3), { ...m, g: Math.max(.6, T.g) }));
      v.strom('eb', 46 * q, dt, () => { const b = spann(0, 7), r = E.R * spann(.4, 1.3); nytt(mx + Math.cos(b) * r, .06, mz + Math.sin(b) * r, 0, spann(.3, 1.6 + 2 * q), 0, v.valj(), spann(.09, .24), spann(.7, 1.4), { ...m, virvel: -sida * (2 + 4 * q) }); });
      v.strom('ec', 16 * q, dt, () => h.plaska(o.x, .03, o.z, 2, .8));
    }
    if (a >= 0 && en('upp')) { v.blixtra(hel ? .75 : .4); LJ('sagaLjud', 'dan', 1); if (/^(eld|is|blixt)$/.test(T.ljud)) LJ('bossEffekt', T.ljud, .7); for (let i = 0; i < (hel ? 110 : 50); i++) { const b = spann(0, 7), r = spann(.4, 3.2); nytt(px, .1, pz, Math.cos(b) * r, spann(2.5, 9.5), Math.sin(b) * r, v.valj(), spann(.12, .34), spann(.8, 1.7), { ...m, g: Math.max(5, T.g), snurr: 4 }); } }
    // först är den bara ljus. Högst upp rinner ljuset av den, från nosen till stjärten
    const svep = sstep(.36, .62, p);
    if (t < t3) {
      v.kropp.farg = [...farg(.36), .94]; svepet = 1.12 - svep * 1.3; v.kropp.kant = lerp(1.7, .5, svep);
      if (luft && svep < 1) v.strom('ed', svep > 0 ? 190 : 80, dt, () => v.kropp(P => nytt(P.x, P.y, P.z, spann(-1, 1), spann(-.8, 1.2), spann(-1, 1), v.valj(), spann(.1, .32), spann(.6, 1.5), { ...m, g: Math.max(1.2, T.g), snurr: 3 })));
      if (svep > .02 && en('svep')) LJ('sagaLjud', 'glitter', 1);
      if (svep > 0 && luft) { const n = v.nos(), g = fonster(p, .38, .66, .1); v.gnista(n, g * 2.8 * eK, t * 1.4, farg(.7)); }
    }
  }
  // o_ = som i bosseffekter.js, saga = uppstigningen (F) och entre = entrén (E) när de har börjat
  function uppdatera(dt, t, o_) {
    o = o_; tid = t; if (!T || !modell) return; forbered();
    const slut = !o.kamp; if (o.saga) F = o.saga; if (o.entre && o.entre !== E) { E = o.entre; eK = 1; } if (E && !(o.entre && o.kamp)) eK *= Math.exp(-dt * 5);      // man slutade fiska: det som är framme tonar bort
    svepet = 2; const kommer = !!E && o.kamp && E.t < E.t3 && !o.saga, djup = kommer ? sstep(E.t1, E.t2, E.t) : 0; mitt.x = o.x; mitt.z = o.z; yaw = Math.atan2(-Math.cos(o.stod.a), -Math.sin(o.stod.a));
    const uppe = o.kamp && o.y > -1.3, visar = F && !slut, hl = langd / 2, puls = .86 + .14 * Math.sin(t * 3.1);
    morker += ((slut ? 0 : visar && F.for > 0 || kommer ? 1 : .34) - morker) * (1 - Math.exp(-dt * (slut ? 1.1 : 2.6))); natt.visible = morker > .01; blixtrar = Math.max(0, blixtrar - dt * 2.4);
    if (slut) v.ton *= Math.exp(-dt * 2.2);      // fisken är inne i kortet: allt runt om tonar bort
    v.ljusare = 0; Object.assign(v.kropp, { ask: 0, farg: [0, 0, 0, 0], kant: .45 }); gnistan.visible = false; for (const m of ogonen) m.visible = false;
    if (visar) { SHOW[id] && SHOW[id](F, o, dt, v); if (E) for (const m of ENTREMESH) m.visible = false; }
    else if (E && E.t < E.t3 + 2) entren(dt);
    if (slut) { for (const m of [bak[0], bak[1], yta, runt[0]]) m.material.uniforms.uK.value *= Math.exp(-dt * 2.2); if (v.ton < .02) for (const m of [...bak, yta, ...runt]) m.visible = false; }
    ljusare += (v.ljusare - ljusare) * Math.min(1, dt * 8);
    u.uAsk.value = v.kropp.ask; u.uSvep.value = svepet; u.uSkugga.value = v.kropp.farg; u.uKant.value = T.kant.map(x => x * v.kropp.kant * (visar ? 1 - .7 * F.hem : 1));
    aura.visible = uppe && v.kropp.ask < .9; if (aura.visible) { v1.set(o.x, o.y, o.z).sub(h.kamera.position).normalize(); aura.position.set(o.x, o.y + .2, o.z).addScaledVector(v1, .9); aura.scale.set(hl * 4, hl * 2.4, 1); aura.material.opacity = (visar && F.upp > 0 ? .5 : kommer ? .8 : .24) * puls * (visar ? 1 - .8 * F.hem : 1); }
    ljus.visible = o.syns > 0 && !visar; if (ljus.visible) { ljus.position.set(o.x, .02, o.z); ljus.rotation.y = -o.r; ljus.scale.set(hl * 3.6, 1, hl * 2); ljus.material.opacity = o.syns * puls * (kommer ? 1 - djup : o.kamp ? .55 : .4); }
    if (uppe && !visar && !kommer) v.strom('k', 15, dt, () => v.kropp(p => nytt(p.x, Math.max(.05, p.y), p.z, spann(-.5, .5), spann(.3, 1.6), spann(-.5, .5), v.valj(), spann(.09, .24), spann(.7, 1.5), { form: T.form, g: T.g * .6, klar: T.klar ?? .2, snurr: 2 })));      // under kampen: bara lite av det som kommer sedan
    let nagon = false; bl.forEach((b, i) => { if (b.liv <= 0) return; b.liv -= dt; nagon = true; if (b.liv <= 0) return band.slack(i); if (t > b.ny) { b.ny = t + .055; band.rita(i, b.a, b.b, b.bred, b.tagg, 1, 0); } }); if (nagon) band.klar(); blixtar.visible = nagon;
    flyg(dt, t);
  }
  // 'ut' (hoppar upp ur vattnet), 'in' (landar) eller 'drag' (man drog den närmare)
  function handelse(vad, x, z) {
    if (!T || !modell) return; const n = vad === 'in' ? 44 : vad === 'ut' ? 34 : 20, k = vad === 'drag' ? .7 : 1.1;
    for (let i = 0; i < n; i++) { const a = spann(0, 7), r = Math.sqrt(S()) * 3 * k; nytt(x + Math.cos(a) * .7, .12, z + Math.sin(a) * .7, Math.cos(a) * r, spann(1.6, 5) * k, Math.sin(a) * r, v.valj(), spann(.12, .32), spann(.7, 1.5), { form: T.form, g: Math.max(2.2, T.g + 2), klar: T.klar ?? .2, snurr: 3 }); }
  }
  return { stall, forbered, uppdatera, handelse, gom: slack, slapp: slack };
}
const css = f => `rgb(${f.map(x => Math.round(x * 255)).join(',')})`;
window.SagaEffekter = { borja, steg, entre, entreSteg, bygg, TID, IGEN, ENTRE, ENTRE_KORT, delar: { TEMA, RORELSE, SHOW, BILDER, ENTREBILDER }, farger: id => temat(id).farger.map(css) };
})();
