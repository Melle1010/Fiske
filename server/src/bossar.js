// ================= BOSSEN: var den är just nu =================
// En boss kommer av sig själv var tredje timme, se ../prototyp/boss.js. Spelet räknar ut allt om den själv ur klockan, så servern skickar
// inget. Här räknas samma sak ut så att bottarna hittar dit (bottar.js) och för att visas i dashboarden (skotsel.js). bosstest.mjs kollar att
// spelet och servern alltid är överens. Bossar som Melvin har lagt in i dashboarden är vanliga liveevent med sorten boss.
// En sagofisk (../prototyp/saga.js) är ibland boss i tio minuter. Den har ingen nivå, här är niva 0.
// Varje värld har sina egna bossar och ställen (varldar.js), och V är världen. Är ett område låst ligger bossen i det första området i stället.
import { NORDEN, ALLA, perVarld } from './varldar.js';

const VAR = NORDEN.AUTO.var * 36e5, TIM = NORDEN.AUTO.timmar * 36e5, { SAGA } = NORDEN;      // likadant i alla världar
const stallen = perVarld(V => Object.fromEntries(Object.entries(V.STALLEN).filter(([, rad]) => rad).map(([omr, rad]) => [omr, rad.split(' ').map(q => {
  const [xy, noder = ''] = q.split(':'), [x, y] = xy.split(',').map(n => n * 100); return { x, y, noder: noder ? noder.split('/').map(Number) : [] };
})])));

const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; };
// nivå 1, 2 eller 3: nivå 3 en gång per dygn, de andra varannan gång (autoNiva i boss.js)
const autoNiva = pass => { const dag = Math.floor(pass / 8), i = pass % 8; return i === 3 + hash('niva' + dag) % 4 ? 3 : 1 + (i + dag) % 2; };
export const UTAN_NIVA = 2;                        // ett event som saknar nivå (lades in innan det fanns nivåer)
// bossen som kommer av sig själv i passet som t ligger i, eller null när ingen är framme (auto i boss.js)
export function auto(t, V = NORDEN) {
  const { BOSSAR } = V, pass = Math.floor(t / VAR), start = pass * VAR, slut = start + TIM; if (t >= slut || !BOSSAR.length) return null;
  const b = BOSSAR[(8 % BOSSAR.length ? pass : pass + Math.floor(pass / 8)) % BOSSAR.length], omrade = b.omraden[Math.floor(pass / BOSSAR.length) % b.omraden.length];
  return { boss: b.id, niva: autoNiva(pass), omrade, start, slut, fro: b.id + new Date(start).toISOString() };
}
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
// bossarna som är framme nu, i samma ordning som i spelet: en sagofisk går först, sedan de som är inlagda i dashboarden (event), sist den vanliga
export function bossarna(nu, event = [], V = NORDEN) {
  const lagda = event.filter(e => e.typ === 'boss' && (!e.varld || e.varld === V.id) && finns(e.boss, V) && e.start <= nu && (e.slut === null || e.slut > nu)).map(e => ({ boss: e.boss, niva: arSaga(e.boss) ? 0 : e.niva || UTAN_NIVA, omrade: V.OMR.includes(e.omrade) ? e.omrade : brukar(e.boss, e.id, V), start: e.start, slut: e.slut ?? Infinity, fro: e.id }));
  return [...lagda, autoSaga(nu, V), auto(nu, V)].filter(Boolean).sort((a, b) => !a.niva === !b.niva ? 0 : a.niva ? 1 : -1);
}
// den automatiska bossen som är framme nu och de närmaste som kommer, sammanlagt antal stycken, och de närmaste sagofiskarna, alla i tidsordning
export function kommande(nu, antal, sagor = 2, V = NORDEN) {
  const S = []; for (let t = nu; S.length < sagor && V.SAGOR.length; t = (Math.floor(t / 36e5) + 1) * 36e5) { const s = autoSaga(t, V); if (s) S.push(s); }
  return [...vanliga(nu, antal, V), ...S].sort((a, b) => a.start - b.start).map(({ fro, ...b }) => b);
}
const vanliga = (nu, antal, V) => Array.from({ length: antal + 1 }, (_, i) => auto(i ? (Math.floor(nu / VAR) + i) * VAR : nu, V)).filter(Boolean).slice(0, antal);
// Bossen där den ligger för den som har öppnat områdena i ok (bitar): { id, x, y, noder, slut }. Är bossens område låst ligger den i det första (Hemsjön).
// noder = bottarnas fiskeställen som det går att åka rakt från (platsFor i boss.js)
export function platsFor(b, ok, V = NORDEN) {
  const S = stallen(V), omr = ok >> V.OMR.indexOf(b.omrade) & 1 && S[b.omrade] ? b.omrade : V.OMR[0];
  return { id: 'boss' + b.fro + omr, slut: b.slut, ...S[omr][hash(b.fro) % S[omr].length] };
}
// Var bossarna ligger just nu, till kartan i dashboarden. hem = stället i Hemsjön, för den som inte har öppnat området. slut = null: tills vidare.
// egna = bossar som bara en spelare har fått: [{ nr, namn, id, boss, niva, omrade, fran, till }]
export function framme(nu, event = [], egna = [], V = NORDEN) {
  const HEM = V.OMR[0], sjalva = [auto(nu, V), autoSaga(nu, V)].map(b => b && b.fro), stalle = (b, ok) => { const { x, y } = platsFor(b, ok, V); return { x, y }; };
  const rad = (b, mer) => ({ boss: b.boss, niva: b.niva, omrade: b.omrade, start: b.start, slut: Number.isFinite(b.slut) ? b.slut : null, ...stalle(b, -1), hem: b.omrade === HEM ? null : stalle(b, 0), ...mer });
  return [...bossarna(nu, event, V).map(b => rad(b, { lagd: !sjalva.includes(b.fro) })), ...egna.flatMap(({ nr, namn, id, fran, till, ...e }) => {
    const b = bossarna(nu, [{ ...e, id, typ: 'boss', start: fran, slut: till }], V)[0]; return b && b.fro === id ? [rad(b, { lagd: true, nr, namn })] : []; })];
}
