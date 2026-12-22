// ================= BOTTARNAS BÅTAR: UTSEENDET =================
// De flesta bottar har gjort om sin båt, precis som spelarna kan (prototyp/batstil.js). Utseendet följer av vilken bott det är och vilken båt den har,
// och den har bara saker som en spelare hade hunnit låsa upp när den köpte den båten. Därför går det att räkna upp alla utseenden, och bilderna av dem är
// ritade i förväg (prototyp/img/batstil/fardiga/), så att telefonerna slipper rita dem.
// Ändras något här, eller båtarna och sakerna i spelet: kör node prototyp/verktyg/rita_bottbatar.js och lägg ut spelet före servern.

// vad botten helst vill ha: färg / mönster / flagga / tre troféer / prylar / fisken på rekordtavlan. a>b = b tills a är upplåst. '' = båten är som den är.
const VILL = {
  bott1: '', bott6: 'rosa>vit/inget/sverige/,,/blommor', bott8: 'original/inget/sverige/,,/fika,livboj', bott12: '', bott15: '',
  bott2: 'orange>himmel/rutor>vagor/skane>sverige/gadda,,rekord/fika,livboj,mas/abborre',
  bott3: 'himmel/vagor/sverige/pokal-storsjon,,/blommor,lykta,fika',
  bott4: 'gron/fjall>dubbel/ingen/,rekord,/hav/gadda',
  bott5: 'svart>vit/rutor>rand>dubbel/pirat>ingen/gadda,haj,/lykta,ankare',
  bott7: 'lila>himmel/vagor/finland>sverige/haj,,/slinga',
  bott9: 'vit/dubbel/norge/pokal-hemsjon,rekord,/lykta,hav/karp',
  bott10: 'vit/rand>dubbel/finland/,,/',
  bott11: 'gul>gron/rand/skane/pokal-myrtjarnen,pokal-hemsjon,rekord/lykta,mas,slinga/gadda',
  bott13: 'rod/rutor>rand/skane/stor,,rekord/livboj,ankare/karp',
  bott14: 'turkos>gron/vagor/ingen/gadda,,/hav,slinga',
};
// efter ungefär så här många timmar har en spelare låst upp saken (BATSAK=180 node balans/simulera.js 12), och när båtarna köps (BATAR i bottar.js).
// Med den första båten räknas det som har hunnit låsas upp en bit in
const TIM = {
  farg: { himmel: .1, vit: .8, gron: .9, orange: 2, gul: 5.1, rod: 8.5, svart: 13.7, turkos: 15.8, rosa: 16.2, lila: 17.3 }, monster: { dubbel: .4, vagor: 1.3, rand: 1.9, rutor: 11, fjall: 19.5 },
  flagga: { sverige: .1, skane: 3, norge: 7.5, finland: 12, pirat: 25 },
  trofe: { haj: .3, rekord: .7, gadda: 6, stor: 5, 'pokal-hemsjon': 2.4, 'pokal-storsjon': 2.8, 'pokal-myrtjarnen': 2.4 }, pryl: { blommor: .2, lykta: .4, fika: .5, livboj: .9, hav: 1.8, mas: 19, slinga: 19.6, ankare: 23.8 },
};
const KOPT = { traeka: .6, plast: 1.3, alu: 3.3, snabb: 8.5, fiskebat: 13.6, lyx: 25.4 };

// bottens utseende på en båt, som text (kod() i prototyp/batstil.js). '' = den vanliga båten. Nya bottar från dashboarden lånar någon av de andras smak.
export function bottstil(id, bat) {
  const namn = Object.keys(VILL), vill = VILL[id] ?? VILL[namn[[...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % namn.length]]; if (!vill) return '';
  const h = KOPT[bat] ?? 0, har = (typ, x) => (TIM[typ][x] || 0) <= h, en = (typ, text, annars) => text.split('>').find(x => har(typ, x)) || annars;
  const [farg, monster, flagga, t, p, art = ''] = vill.split('/'), trofeer = t.split(',').map(x => x && har('trofe', x) ? x : ''), prylar = p.split(',').filter(x => x && har('pryl', x)).join();
  const f = en('farg', farg, 'original'), m = en('monster', monster, 'inget'), fl = en('flagga', flagga, 'ingen');
  if (f === 'original' && m === 'inget' && fl === 'ingen' && !prylar && !trofeer.some(Boolean)) return '';
  return [f, m, fl, trofeer.join(), prylar, trofeer.includes('rekord') ? art : ''].join('/');
}
// alla utseenden som finns: [[båt, text]]
export const allaStilar = () => [...new Set(Object.keys(VILL).flatMap(id => Object.keys(KOPT).map(b => [b, bottstil(id, b)]).filter(x => x[1]).map(x => x.join('|'))))].map(x => x.split('|'));
