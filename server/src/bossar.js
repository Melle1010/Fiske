// ================= BOSSEN: var den är just nu =================
// Bossarna kommer av sig själva ungefär en gång i timmen, och ibland två på en gång. När och var lottas i schema.js, som är en exakt kopia av
// spelets fil. Spelet räknar ut allt om dem själv ur klockan, så servern skickar inget. Här räknas samma sak ut så att bottarna hittar dit (bottar.js) och för att visas i dashboarden (skotsel.js). bosstest.mjs kollar att
// spelet och servern alltid är överens. Bossar som Melvin har lagt in i dashboarden är vanliga liveevent med sorten boss.
// En sagofisk (../prototyp/saga.js) är ibland boss i tio minuter. Den har ingen nivå, här är niva 0.
// Varje värld har sina egna bossar och ställen (varldar.js), och V är världen. Är ett område låst ligger bossen i det första området i stället.
import './schema.js';
import { NORDEN, ALLA, perVarld } from './varldar.js';

const { SCHEMA } = globalThis, { hash } = SCHEMA, { SAGA } = NORDEN;      // likadant i alla världar
const stallen = perVarld(V => Object.fromEntries(Object.entries(V.STALLEN).filter(([, rad]) => rad).map(([omr, rad]) => [omr, rad.split(' ').map(q => {
  const [xy, noder = ''] = q.split(':'), [x, y] = xy.split(',').map(n => n * 100); return { x, y, noder: noder ? noder.split('/').map(Number) : [] };
})])));

export const UTAN_NIVA = 2;                        // ett event som saknar nivå (lades in innan det fanns nivåer)
// bossarna som kommer av sig själva i passet som t ligger i: ingen, en eller två (auto i boss.js). par = den andra bossen, när det är två
export const pass = (t, V = NORDEN) => SCHEMA.bossar(t, V.BOSSAR);
// de av dem som är framme just nu
export const auto = (t, V = NORDEN) => pass(t, V).filter(b => b.start <= t && t < b.slut);
// sagofisken som har kommit av sig själv, eller null (autoSaga i boss.js). Varje hel timme är chansen 1 %
export const arSaga = id => ALLA.some(V => V.SAGOR.some(f => f.id === id));
export function autoSaga(t, V = NORDEN) {
  const { SAGOR, OMR } = V, pass = Math.floor(t / 36e5), start = pass * 36e5, slut = start + SAGA.minuter * 6e4; if (t >= slut || hash('saga' + pass) / 4294967296 >= SAGA.chans || !SAGOR.length) return null;
  const boss = SAGOR[hash('sagafisk' + pass) % SAGOR.length].id;
  return { boss, niva: 0, omrade: OMR[hash('sagaomrade' + pass) % OMR.length], start, slut, fro: boss + new Date(start).toISOString() };
}
// området för en boss som är inlagd utan område: där den brukar vara, och en slumpad sjö för en sagofisk (slumpOmrade i boss.js)
const brukar = (boss, fro, V) => arSaga(boss) ? V.OMR[hash(fro + 'sjo') % V.OMR.length] : V.BOSSAR.find(b => b.id === boss).omraden[0];
// finns bossen i den här världen? Ett event med en annan världs boss gäller bara där
export const finns = (id, V) => V.BOSSAR.some(b => b.id === id) || V.SAGOR.some(f => f.id === id);
// bossarna som är framme nu, i samma ordning som i spelet: en sagofisk går först, sedan de som är inlagda i dashboarden (event), sist de vanliga
export function bossarna(nu, event = [], V = NORDEN) {
  const lagda = event.filter(e => e.typ === 'boss' && (!e.varld || e.varld === V.id) && finns(e.boss, V) && e.start <= nu && (e.slut === null || e.slut > nu)).map(e => ({ boss: e.boss, niva: arSaga(e.boss) ? 0 : e.niva || UTAN_NIVA, omrade: V.OMR.includes(e.omrade) ? e.omrade : brukar(e.boss, e.id, V), start: e.start, slut: e.slut ?? Infinity, fro: e.id }));
  return [...lagda, autoSaga(nu, V), ...auto(nu, V)].filter(Boolean).sort((a, b) => !a.niva === !b.niva ? 0 : a.niva ? 1 : -1);
}
// de automatiska bossarna som är framme nu och de närmaste som kommer, sammanlagt minst antal stycken, och de närmaste sagofiskarna, alla i tidsordning
export function kommande(nu, antal, sagor = 2, V = NORDEN) {
  const S = []; for (let t = nu; S.length < sagor && V.SAGOR.length; t = (Math.floor(t / 36e5) + 1) * 36e5) { const s = autoSaga(t, V); if (s) S.push(s); }
  return [...vanliga(nu, antal, V), ...S].sort((a, b) => a.start - b.start).map(({ fro, par, ...b }) => ({ ...b, ...(par && { dubbel: true }) }));
}
function vanliga(nu, antal, V) { const L = []; if (V.BOSSAR.length) for (let t = nu; L.length < antal; t += SCHEMA.BOSS.pass * 6e4) L.push(...pass(t, V).filter(b => b.slut > nu)); return L; }
// Bossen där den ligger för den som har öppnat områdena i ok (bitar): { id, x, y, noder, slut }. Är bossens område låst ligger den i det första (Hemsjön).
// noder = bottarnas fiskeställen som det går att åka rakt från. Den andra av två bossar i samma sjö ligger så långt bort från den första som det går (platsFor i boss.js)
export function platsFor(b, ok, V = NORDEN) {
  const S = stallen(V), omradet = o => ok >> V.OMR.indexOf(o) & 1 && S[o] ? o : V.OMR[0], omr = omradet(b.omrade), L = S[omr], stalle = fro => L[hash(fro) % L.length]; let q = stalle(b.fro);
  if (b.par && omradet(b.par.omrade) === omr) { const p = stalle(b.par.fro), langt = q => Math.hypot(q.x - p.x, q.y - p.y); q = L.reduce((a, q) => langt(q) > langt(a) ? q : a); }
  return { id: 'boss' + b.fro + omr, slut: b.slut, ...q };
}
// Var bossarna ligger just nu, till kartan i dashboarden. hem = stället i Hemsjön, för den som inte har öppnat området. slut = null: tills vidare.
// egna = bossar som bara en spelare har fått: [{ nr, namn, id, boss, niva, omrade, fran, till }]
export function framme(nu, event = [], egna = [], V = NORDEN) {
  const HEM = V.OMR[0], sjalva = [...auto(nu, V), autoSaga(nu, V)].map(b => b && b.fro), stalle = (b, ok) => { const { x, y } = platsFor(b, ok, V); return { x, y }; };
  const rad = (b, mer) => ({ boss: b.boss, niva: b.niva, omrade: b.omrade, start: b.start, slut: Number.isFinite(b.slut) ? b.slut : null, ...stalle(b, -1), hem: b.omrade === HEM ? null : stalle(b, 0), ...mer });
  return [...bossarna(nu, event, V).map(b => rad(b, { lagd: !sjalva.includes(b.fro) })), ...egna.flatMap(({ nr, namn, id, fran, till, ...e }) => {
    const b = bossarna(nu, [{ ...e, id, typ: 'boss', start: fran, slut: till }], V)[0]; return b && b.fro === id ? [rad(b, { lagd: true, nr, namn })] : []; })];
}
