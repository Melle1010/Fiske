// ================= BOTTARNAS BÅTAR: UTSEENDET =================
// Alla bottar har gjort om sin båt, precis som spelarna kan (prototyp/batstil.js), och ingen båt ser ut som en annan (Melvin 2026-12-22). Utseendet följer av
// vilken bott det är och vilken båt den har, så det är likadant varje gång, och den har bara saker som en spelare hade hunnit låsa upp när den köpte den
// båten. Därför går det att räkna upp alla utseenden, och bilderna av dem är ritade i förväg (prototyp/img/batstil/fardiga/, och img/varldar/<id>/batstil/fardiga/ i de
// andra världarna), så att telefonerna slipper rita dem.
// Ändras något här, eller båtarna och sakerna i spelet: kör node prototyp/verktyg/rita_bottbatar.js och lägg ut spelet före servern.
import { BOTTAR } from './botterna.js';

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
// bottarna i de andra världarna. De har redan klarat Norden, så de kan ha allt därifrån på båten
const VARLDARNA = {
  bottna1: 'original/rand/regnbage/,pokal-hemsjon,pokal-fjallsjon/burk,livboj,ankare',
  bottna2: 'lila/fjall/norge/pokal-fjallsjon,pokal-skogstjarnen,/livboj,mas',
  bottna3: 'gul/dubbel/skane/stor,,pokal-myrtjarnen/krafta,stralk,slinga,blommor,ankare',
  bottna4: 'marin/inget/fiske/pokal-storsjon,stor,/krafta,slinga,fyr,livboj',
  bottna5: 'himmel/rand/skane/pokal-storsjon,,haj/burk,vatten,blommor,hav,ankare',
  bottna6: 'rosa/hajgap/skane/pokal-fjallsjon,,rekord/lykta,lanternor,slinga/gadda',
  bottna7: 'turkos/vagor/finland/,,pokal-skargarden/burk,lykta,fotogen,stralk,hav',
  bottna8: 'orange/blixt/regnbage/pokal-skargarden,,/burk,krafta,fika,mas,ankare',
  bottna9: 'vit/fjall/regnbage/pokal-havet,pokal-fjallsjon,pokal-skargarden/lykta,stralk,vatten,hav',
  bottna10: 'gron/fjall/norge/pokal-fjallsjon,,/fotogen,livboj',
  bottna11: 'himmel/dubbel/danmark/gadda,pokal-hemsjon,haj/lykta,lanternor,livboj,ankare',
  bottna12: 'vit/lagor/regnbage/pokal-havet,rekord,/fotogen,fika/karp',
  bottna13: 'svart/rutor/skane/pokal-fjallsjon,,gadda/stralk,livboj,hav,mas,ankare',
  bottna14: 'rod/lagor/finland/,,pokal-skogstjarnen/krafta,slinga,hav,mas',
  bottna15: 'original/lagor/norge/pokal-skargarden,,haj/lykta,krafta,mas',
  bottam1: 'original/fjall/sverige/gadda,,/stralk,fika,livboj',
  bottam2: 'rosa/rutor/norge/pokal-fjallsjon,,pokal-storsjon/burk,blommor,fika',
  bottam3: 'turkos/blixt/danmark/stor,,/krafta,lanternor,slinga,livboj,mas',
  bottam4: 'original/lagor/finland/pokal-myrtjarnen,pokal-skargarden,stor/lykta,blommor,fika,ankare',
  bottam5: 'himmel/rutor/norge/,haj,/lykta,hav,mas',
  bottam6: 'marin/blixt/regnbage/pokal-skogstjarnen,,/burk,fotogen,krafta,ankare',
  bottam7: 'vit/blixt/danmark/pokal-myrtjarnen,,/fotogen,stralk,vatten,livboj,ankare',
  bottam8: 'parlemor/fjall/ingen/pokal-skargarden,,haj/krafta,livboj,mas',
  bottam9: 'gron/rand/sverige/pokal-skargarden,pokal-myrtjarnen,pokal-langsjon/fika,hav',
  bottam10: 'vit/lagor/pirat/pokal-havet,,/stralk,slinga,blommor,mas',
  bottam11: 'rod/fjall/finland/pokal-langsjon,,pokal-storsjon/lanternor,fyr',
  bottam12: 'orange/hajgap/fiske/pokal-skargarden,pokal-storsjon,pokal-myrtjarnen/burk,lykta,vatten,blommor',
  bottam13: 'gul/dubbel/pirat/stor,pokal-langsjon,pokal-fjallsjon/lykta,blommor,mas',
  bottam14: 'himmel/vagor/ingen/pokal-skogstjarnen,,/stralk,vatten,blommor,ankare',
  bottam15: 'svart/fjall/ingen/pokal-storsjon,,/stralk,vatten,blommor,mas',
  bottaf1: 'original/blixt/fiske/pokal-hemsjon,pokal-skargarden,/fotogen,krafta,blommor,mas',
  bottaf2: 'norrsken/dubbel/fiske/pokal-hemsjon,,/fotogen,blommor,fika',
  bottaf3: 'svart/inget/fiske/stor,,rekord/burk,vatten,livboj/id',
  bottaf4: 'himmel/fjall/ingen/pokal-skogstjarnen,,pokal-storsjon/burk,lykta,fyr',
  bottaf5: 'marin/blixt/skane/pokal-skogstjarnen,pokal-storsjon,pokal-skargarden/fika,mas',
  bottaf6: 'turkos/vagor/skane/pokal-myrtjarnen,,pokal-langsjon/stralk,slinga,fyr,ankare',
  bottaf7: 'orange/lagor/sverige/rekord,pokal-hemsjon,pokal-storsjon/lykta,vatten/id',
  bottaf8: 'himmel/vagor/danmark/rekord,pokal-skogstjarnen,pokal-fjallsjon/lanternor,slinga,ankare/abborre',
  bottaf9: 'lila/hajgap/finland/pokal-myrtjarnen,pokal-langsjon,pokal-fjallsjon/stralk,vatten,hav',
  bottaf10: 'vit/lagor/sverige/pokal-storsjon,stor,pokal-myrtjarnen/burk,lykta,fotogen,fika,livboj',
  bottaf11: 'original/rand/pirat/pokal-skogstjarnen,,/stralk,fika',
  bottaf12: 'silver/rand/ingen/pokal-skargarden,gadda,/krafta,stralk',
  bottaf13: 'rod/rand/skane/pokal-fjallsjon,,/krafta,livboj',
  bottaf14: 'vit/hajgap/ingen/pokal-skogstjarnen,rekord,/krafta,lanternor,slinga,fika,ankare/karp',
  bottaf15: 'gul/vagor/ingen/pokal-hemsjon,pokal-skargarden,/fotogen,stralk',
  bottko1: 'gul/lagor/skane/pokal-myrtjarnen,pokal-skargarden,/slinga,blommor,fika,ankare',
  bottko2: 'orange/lagor/fiske/,,pokal-myrtjarnen/fotogen,krafta,vatten,livboj,hav',
  bottko3: 'original/rand/fiske/pokal-skogstjarnen,,/lanternor,vatten,ankare',
  bottko4: 'silver/lagor/norge/pokal-myrtjarnen,pokal-havet,stor/burk,slinga',
  bottko5: 'turkos/rand/pirat/rekord,,pokal-skargarden/lykta,krafta,lanternor,slinga,livboj/id',
  bottko6: 'vit/vagor/sverige/pokal-fjallsjon,,/fotogen,stralk',
  bottko7: 'svart/lagor/danmark/pokal-havet,pokal-skogstjarnen,pokal-fjallsjon/krafta,slinga,vatten,ankare',
  bottko8: 'gron/lagor/norge/pokal-havet,pokal-storsjon,pokal-hemsjon/burk,lykta,livboj,hav',
  bottko9: 'rod/vagor/skane/rekord,gadda,stor/krafta,livboj,hav/id',
  bottko10: 'original/rutor/norge/pokal-fjallsjon,,/lykta,fotogen,krafta,lanternor,ankare',
  bottko11: 'norrsken/rutor/pirat/pokal-hemsjon,pokal-fjallsjon,stor/stralk,hav',
  bottko12: 'parlemor/lagor/pirat/haj,rekord,/lykta,vatten,hav/id',
  bottko13: 'vit/blixt/fiske/gadda,pokal-storsjon,pokal-skargarden/blommor,fika,hav',
  bottko14: 'himmel/inget/norge/pokal-fjallsjon,pokal-langsjon,/lykta,stralk,blommor,hav,mas',
  bottko15: 'guld/lagor/ingen/,,pokal-havet/burk,krafta,livboj,mas,ankare',
  bottur1: 'turkos/dubbel/fiske/pokal-hemsjon,,haj/lykta,blommor,livboj',
  bottur2: 'gron/fjall/pirat/stor,,pokal-havet/burk,stralk,mas,ankare',
  bottur3: 'original/vagor/danmark/pokal-langsjon,,/fotogen,krafta,fika',
  bottur4: 'marin/rutor/sverige/gadda,pokal-myrtjarnen,/lanternor,vatten,hav',
  bottur5: 'rosa/blixt/ingen/pokal-storsjon,,pokal-skargarden/lykta,slinga,blommor',
  bottur6: 'svart/lagor/regnbage/haj,stor,pokal-havet/burk,stralk,fyr,ankare',
  bottur7: 'gul/rand/finland/pokal-fjallsjon,,/krafta,livboj,mas',
  bottur8: 'rod/hajgap/pirat/pokal-havet,haj,rekord/lykta,stralk,hav,ankare/gadda',
  bottur9: 'himmel/inget/fiske/pokal-skogstjarnen,pokal-langsjon,/fotogen,vatten,fika',
  bottur10: 'parlemor/vagor/norge/pokal-skargarden,,pokal-myrtjarnen/burk,lanternor,blommor,livboj',
  bottur11: 'orange/rutor/skane/pokal-hemsjon,gadda,/krafta,slinga,mas',
  bottur12: 'silver/dubbel/sverige/pokal-fjallsjon,,stor/fotogen,stralk,livboj,ankare',
  bottur13: 'lila/blixt/skane/rekord,,/burk,vatten,hav/abborre',
  bottur14: 'vit/fjall/pirat/pokal-storsjon,haj,/lykta,fyr,blommor,mas',
  bottur15: 'guld/hajgap/norge/pokal-myrtjarnen,pokal-havet,pokal-fjallsjon/lanternor,fika,livboj,hav',
};
// efter ungefär så här många timmar har en spelare låst upp saken (BATSAK=180 node balans/simulera.js 12), och när båtarna köps (BATAR i bottar.js).
// Med den första båten räknas det som har hunnit låsas upp en bit in. Den som har en båt från en annan värld (med _ i id) har låst upp allt i Norden
const TIM = {
  farg: { himmel: .1, vit: .8, gron: .9, orange: 2, turkos: 4.1, gul: 5.1, rod: 8.5, svart: 13.6, rosa: 16.2, lila: 17.3 }, monster: { dubbel: .4, vagor: 1.3, rand: 1.9, rutor: 11, fjall: 19.5 },
  flagga: { sverige: .1, skane: 3, regnbage: 6.3, norge: 7.5, finland: 12, pirat: 22 },
  trofe: { haj: .2, rekord: .8, gadda: 6, stor: 8, 'pokal-skogstjarnen': .6, 'pokal-hemsjon': 2.4, 'pokal-storsjon': 2.3, 'pokal-myrtjarnen': 2.6, 'pokal-fjallsjon': 8, 'pokal-langsjon': 8.1 },
  pryl: { blommor: .2, fika: .5, lykta: .6, livboj: .9, hav: 1.7, fotogen: 1.8, krafta: 4.8, lanternor: 8.4, stralk: 12.8, mas: 19, slinga: 19.8, ankare: 24.5, vatten: 25.4 },
};
const KOPT = { traeka: .6, plast: 1.3, alu: 3.3, snabb: 8.5, fiskebat: 13.6, lyx: 25.4 };

// bottens utseende på en båt, som text (kod() i prototyp/batstil.js). smak = en rad i VILL
export function bottstil(smak, bat) {
  const vill = VILL[smak] || VARLDARNA[smak]; if (!vill) return '';
  const h = bat.includes('_') ? Infinity : KOPT[bat] ?? 0, har = (typ, x) => (TIM[typ][x] || 0) <= h, en = (typ, text, annars) => text.split('>').find(x => har(typ, x)) || annars;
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
// Alla utseenden i en värld: [[båt, text, smak]]. V är världen (varldar.js), och utan V menas Norden. I de andra världarna är det bottarna som bor där, och de från
// dashboarden, på världens egna båtar
export function allaStilar(V) {
  const hemma = !V || V.id === 'norden', smak = hemma ? Object.keys(VILL) : [...BOTTAR[V.id].map(b => b.id), ...EXTRA];
  return (hemma ? Object.keys(KOPT) : V.BATAR.map(b => b[0])).flatMap(b => smak.map(s => [b, bottstil(s, b), s]));
}
