// ================= BOTTARNAS BÅTAR: UTSEENDET =================
// De flesta bottar har gjort om sin båt, precis som spelarna kan (prototyp/batstil.js). Utseendet följer av vilken bott det är och vilken båt den har,
// och den har bara saker som en spelare hade hunnit låsa upp när den köpte den båten. Därför går det att räkna upp alla utseenden, och bilderna av dem är
// ritade i förväg (prototyp/img/batstil/fardiga/), så att telefonerna slipper rita dem.
// Ändras något här, eller båtarna och sakerna i spelet: kör node prototyp/verktyg/rita_bottbatar.js och lägg ut spelet före servern.

// vad botten helst vill ha: färg / mönster / flagga / tre troféer / prylar / fisken på rekordtavlan. a>b = b tills a är upplåst. '' = båten är som den är.
const VILL = {
  bott1: '', bott6: 'rosa/inget/sverige/,,/blommor', bott8: 'original/inget/sverige/,,/livboj,fika', bott12: '', bott15: '',
  bott2: 'orange/blixt>rand/fiske/gadda,,rekord/livboj,mas/abborre',
  bott3: 'himmel/vagor/sverige/pokal-storsjon,,/fika,blommor,lykta',
  bott4: 'gron/fjall>dubbel/ingen/,rekord,/hav/gadda',
  bott5: 'svart/hajgap>rand/pirat>ingen/gadda,haj,/lykta,ankare',
  bott7: 'lila/lagor>vagor/pirat>fiske/haj,,/slinga',
  bott9: 'marin/dubbel/norge/pokal-hemsjon,rekord,/lykta,hav/karp',
  bott10: 'silver>vit/blixt>rand/finland/,,/',
  bott11: 'guld>gul/rand/guld>fiske/pokal-myrtjarnen,pokal-hemsjon,rekord/lykta,slinga,mas/gadda',
  bott13: 'rod/rutor/skane/stor,,rekord/livboj,ankare/karp',
  bott14: 'turkos/lagor>vagor/mal>ingen/gadda,,/hav,slinga',
};
// efter ungefär så här många timmar har en spelare låst upp saken (resten går att välja från början), och när båtarna köps (BATAR i bottar.js)
const TIM = {
  farg: { silver: 2, guld: 6 }, monster: { fjall: 1.5, blixt: 4, lagor: 8, hajgap: 3 }, flagga: { mal: 2.5, pirat: 2, guld: 20 },
  trofe: { haj: 2, gadda: 5, stor: 15, 'pokal-hemsjon': 1, 'pokal-storsjon': 5, 'pokal-myrtjarnen': 5 }, pryl: { blommor: .1, lykta: .75, hav: 1.6, slinga: 2.95, ankare: 10.2, mas: 18.9 },
};
const KOPT = { traeka: 0, plast: 1.3, alu: 3.3, snabb: 8.5, fiskebat: 13.6, lyx: 25.4 };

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
