// ================= BOTTARNAS BÅTAR: UTSEENDET =================
// Alla bottar har gjort om sin båt, precis som spelarna kan (prototyp/batstil.js), och ingen båt ser ut som en annan (Melvin 2026-12-22). Utseendet följer av
// vilken bott det är och vilken båt den har, så det är likadant varje gång, och den har bara saker som en spelare hade hunnit låsa upp när den köpte den
// båten. Därför går det att räkna upp alla utseenden, och bilderna av dem är ritade i förväg (prototyp/img/batstil/fardiga/), så att telefonerna slipper rita dem.
// Ändras något här, eller båtarna och sakerna i spelet: kör node prototyp/verktyg/rita_bottbatar.js och lägg ut spelet före servern.

// vad botten helst vill ha: färg / mönster / flagga / tre troféer / prylar / fisken på rekordtavlan. a>b = b tills a är upplåst.
// Prylarna står i samma ordning som i PRYLAR i prototyp/batstil.js. x1 och framåt är till bottarna som är tillagda i dashboarden.
const VILL = {
  bott1: 'himmel/inget/sverige/,,/burk,fika',
  bott2: 'orange>himmel/rutor>vagor>dubbel/skane>sverige/gadda,,rekord/burk,krafta,fika,livboj,mas/abborre',
  bott3: 'himmel/vagor/sverige/pokal-storsjon,,/lykta,fotogen,slinga,blommor,fika',
  bott4: 'gron/fjall>dubbel/regnbage>ingen/haj,rekord,/burk,lanternor,hav/gadda',
  bott5: 'svart>vit>himmel/rutor>rand>dubbel/pirat>ingen/gadda,haj,/lykta,stralk,ankare',
  bott6: 'rosa>orange>vit/inget/sverige/pokal-skogstjarnen,,/burk,blommor',
  bott7: 'lila>himmel/vagor/finland>sverige/haj,,/lykta,slinga',
  bott8: 'original/vagor/sverige/,,/krafta,blommor,fika,livboj',
  bott9: 'vit/dubbel/norge>sverige/pokal-hemsjon,rekord,/lykta,fotogen,hav/karp',
  bott10: 'vit>himmel/rand>dubbel/finland>sverige/,,/lanternor',
  bott11: 'gul>gron/rand>dubbel/skane>sverige/pokal-myrtjarnen,pokal-hemsjon,rekord/lykta,slinga,blommor,mas/gadda',
  bott12: 'turkos>original/inget/regnbage>sverige/pokal-skogstjarnen,,/burk,fotogen,blommor,fika',
  bott13: 'rod>himmel/rutor>rand>dubbel/skane>sverige/stor,haj,rekord/burk,stralk,livboj,ankare/karp',
  bott14: 'turkos>gron>himmel/vagor/ingen/gadda>haj,,/burk,slinga,hav',
  bott15: 'svart>orange>original/dubbel/regnbage>sverige/haj,,/burk,vatten,livboj',
  x1: 'gron>original/dubbel/sverige/,,rekord/burk,krafta,blommor/id',
  x2: 'gul>vit>himmel/vagor>dubbel/skane>ingen/,,/burk,lanternor,blommor',
  x3: 'rod>orange>original/rand>dubbel/finland>ingen/haj,,/fotogen,stralk,fika',
  x4: 'original/fjall>rand>dubbel/norge>sverige/pokal-fjallsjon>pokal-skogstjarnen,,/lykta,fotogen,hav',
  x5: 'lila>turkos>himmel/dubbel/sverige/gadda>haj,,/burk,vatten,fika',
  x6: 'orange>himmel/vagor/regnbage>ingen/pokal-skogstjarnen,,/krafta,fika,livboj',
  x7: 'rosa>vit>original/rutor>rand>dubbel/ingen/pokal-storsjon>pokal-skogstjarnen,,/burk,krafta,blommor',
  x8: 'svart>gron>himmel/dubbel/pirat>sverige/haj,,rekord/lykta,stralk/gos',
  x9: 'vit>original/vagor/finland>sverige/,,/lykta,lanternor,livboj,mas',
  x10: 'turkos>himmel/rand>dubbel/skane>sverige/pokal-langsjon>pokal-skogstjarnen,haj,/burk,slinga,ankare',
};
// efter ungefär så här många timmar har en spelare låst upp saken (BATSAK=180 node balans/simulera.js 12), och när båtarna köps (BATAR i bottar.js).
// Med den första båten räknas det som har hunnit låsas upp en bit in
const TIM = {
  farg: { himmel: .1, vit: .8, gron: .9, orange: 2, turkos: 4.1, gul: 5.1, rod: 8.5, svart: 13.6, rosa: 16.2, lila: 17.3 }, monster: { dubbel: .4, vagor: 1.3, rand: 1.9, rutor: 11, fjall: 19.5 },
  flagga: { sverige: .1, skane: 3, regnbage: 6.3, norge: 7.5, finland: 12, pirat: 22 },
  trofe: { haj: .2, rekord: .8, gadda: 6, stor: 8, 'pokal-skogstjarnen': .6, 'pokal-hemsjon': 2.4, 'pokal-storsjon': 2.3, 'pokal-myrtjarnen': 2.6, 'pokal-fjallsjon': 8, 'pokal-langsjon': 8.1 },
  pryl: { blommor: .2, fika: .5, lykta: .6, livboj: .9, hav: 1.7, fotogen: 1.8, krafta: 4.8, lanternor: 8.4, stralk: 12.8, mas: 19, slinga: 19.8, ankare: 24.5, vatten: 25.4 },
};
const KOPT = { traeka: .6, plast: 1.3, alu: 3.3, snabb: 8.5, fiskebat: 13.6, lyx: 25.4 };

// bottens utseende på en båt, som text (kod() i prototyp/batstil.js). smak = en rad i VILL
export function bottstil(smak, bat) {
  const vill = VILL[smak]; if (!vill) return '';
  const h = KOPT[bat] ?? 0, har = (typ, x) => (TIM[typ][x] || 0) <= h, en = (typ, text, annars) => text.split('>').find(x => har(typ, x)) || annars;
  const [farg, monster, flagga, t, p, art = ''] = vill.split('/'), trofeer = t.split(',').map(x => x && en('trofe', x, '')), prylar = p.split(',').filter(x => x && har('pryl', x)).join();
  return [en('farg', farg, 'original'), en('monster', monster, 'inget'), en('flagga', flagga, 'ingen'), trofeer.join(), prylar, trofeer.includes('rekord') ? art : ''].join('/');
}
// smaken för de egna bottarna från dashboarden: { id: 'x3' }. Den följer av id:t, och är den upptagen av en äldre bott tas nästa lediga.
const EXTRA = Object.keys(VILL).filter(x => x[0] === 'x');
export function smaker(egna) {
  const ut = {}, tagna = new Set();
  for (const { id } of egna) { let i = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % EXTRA.length; for (let n = 0; n < EXTRA.length && tagna.has(i); n++) i = (i + 1) % EXTRA.length; tagna.add(i); ut[id] = EXTRA[i]; }
  return ut;
}
// alla utseenden som finns: [[båt, text, smak]]
export const allaStilar = () => Object.keys(KOPT).flatMap(b => Object.keys(VILL).map(smak => [b, bottstil(smak, b), smak]));
