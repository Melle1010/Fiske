// ================= SÄLLSYNTHET: hur ovanliga de fina fiskarna är, från början till slut =================
// I början av spelet är nästan alla fiskar vanliga, så att en Stor, en Guldig eller en Uråldrig känns speciell. Varje bättre spö och bete
// gör dem vanligare, och med det bästa spöet och det bästa betet är chanserna precis de som står i tabellerna i app.js.
//   BORJAN = så mycket ovanligare är de med startutrustningen (0,12 = ungefär var åttonde gång mot tabellen).
//            Varianter: ovanlig, sallsynt, msallsynt, episk, legend. Arter: o, s, m, l. Det som saknas här ändras inte.
// Steget mellan början och slutet räknas ut från världens egna spön och beten, så en ny värld med egna listor får samma kurva.
//
// GAMLA SPARADE SPEL: den som redan hade fångat något när det här kom behåller chanserna som de var (S.balans saknas). Bara nya spel har
// S.balans = 2. Ta inte bort det, då blir det plötsligt svårare för dem som redan spelar.
// Otur: har det gått OTUR.fran fiskar utan en "Sällsynt fångst!" eller bättre ökar turen lite för varje fisk, tills det kommer en (S.otur).
(() => {
const BORJAN = { ovanlig: .25, sallsynt: .12, msallsynt: .06, episk: .035, legend: .025, o: .8, s: .5, m: .3, l: .25 };
const OTUR = { fran: 30, steg: 10, max: 6 };

const hogst = lista => lista.reduce((m, x) => Math.max(m, x.sallsynt || 1), 1);
// 0 = startutrustningen, 1 = det bästa spöet och det bästa betet
function framsteg(tur, U = window.UTRUSTNING) {
  const max = U ? hogst(U.spon) * hogst(U.beten) : 1;
  return max > 1 ? Math.max(0, Math.min(1, Math.log(Math.max(1, tur)) / Math.log(max))) : 1;
}
// ger en funktion: hur mycket ovanligare något med sällsyntheten r är just nu (1 = som i tabellen)
function chans(tur, gammal, U) {
  if (gammal) return () => 1;
  const kvar = 1 - framsteg(tur, U);
  return r => r in BORJAN ? BORJAN[r] ** kvar : 1;
}
const otur = n => Math.min(OTUR.max, 1 + Math.max(0, (n || 0) - OTUR.fran) / OTUR.steg);
// ett spel där man inte har fångat något än är nytt
function start(S) { if (!S.balans && !Object.keys(S.idx).length) S.balans = 2; }

// En världs eget påhitt (varldar/<id>/twist.js) gör några arter vanligare en stund. Då blir de andra ovanligare, men de sällsynta (s, m och l) ska ha lika stor
// chans som annars: ingen ska behöva vänta längre på dem för att hen fiskar där det händer något. lista = [{ r, p = vikten annars, f = påhittets faktor }].
// Ger den minsta faktorn som en sällsynt art får ha
function skydd(lista) {
  let d = 1; for (let i = 0; i < 12; i++) { let p = 0, q = 0; for (const x of lista) if (!'sml'.includes(x.r) || x.f > d) { p += x.p; q += x.p * x.f; } const ny = p ? q / p : 1; if (Math.abs(ny - d) < 1e-9) break; d = ny; } return Math.max(1, d);
}

window.Sallsynt = { BORJAN, OTUR, framsteg, chans, otur, start, skydd, gammal: S => !S.balans };
})();
