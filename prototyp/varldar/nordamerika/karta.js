// Områdena, startplatsen och bryggorna i Nordamerika (varldar/LASMIG.md). Kartan ritas av karta/varldar/nordamerika.py, och vattnets färg (nyans) läses härifrån.
// passage = en punkt mitt i passagen från området i lasUpp.fran. Där ligger bommen, eller bojlinjen om boj är true.
VARLD.lagg('nordamerika', {
// Hur ovanliga arterna är (de som saknas är som i Norden, karta.js), och skyddet mot otur: efter så här många kast utan en ny art stiger chansen för de som fattas, och så många kast till för varje gång den blir en gång större (otur i app.js)
vikt: { m: .12, l: .03 }, torka: [440, 5],
svara: '',
omraden: [
  { nr: 1, id: 'lonnsjon', varde: 1, nyans: '#12506a', namn: 'Lönnsjön', vatten: 'söt', kuster: 2,
    beskrivning: 'Klar skogssjö med uddar, vikar och öar. Runt om växer lönnar som är röda på hösten. Här börjar man.' },
  { nr: 2, id: 'baverdammen', varde: 1.05, nyans: '#3b2a13', namn: 'Bäverdammen', vatten: 'söt', kuster: 1,
    beskrivning: 'Bruna, grunda dammar som bävrarna har byggt. Fullt av tuvor, vass och gamla stockar.',
    passage: [11200, 13700], lasUpp: { fran: 'lonnsjon', arter: 5, kr: 180 } },
  { nr: 3, id: 'storasjoarna', varde: 1.15, nyans: '#0b3d88', namn: 'Stora sjöarna', vatten: 'söt', kuster: 3,
    beskrivning: 'Fyra enorma sjöar som hänger ihop. Djupt, blått och öppet som ett hav.',
    passage: [18250, 8400], lasUpp: { fran: 'lonnsjon', arter: 10, kr: 1000 } },
  { nr: 4, id: 'fallen', varde: 1.35, nyans: '#0a665c', namn: 'Fallen', vatten: 'söt', kuster: 1,
    beskrivning: 'Grönt, strömt vatten nedanför det stora vattenfallet, och en sjö med hundratals små öar.',
    passage: [33150, 11450], lasUpp: { fran: 'storasjoarna', arter: 17, kr: 7600 } },
  { nr: 5, id: 'klippigabergen', varde: 1.55, nyans: '#0e8496', namn: 'Klippiga bergen', vatten: 'söt', kuster: 2,
    beskrivning: 'Turkos, iskall sjö mellan branta berg med snö på topparna.',
    passage: [10000, 10650], lasUpp: { fran: 'lonnsjon', arter: 25, kr: 19000, bat: 'na_bat2' } },
  { nr: 6, id: 'laxfloden', varde: 1.8, nyans: '#28585a', namn: 'Laxfloden', vatten: 'söt', kuster: 2,
    beskrivning: 'Forsande flod med biflöden, från bergen ner till en vik av Stilla havet. Hit vandrar laxen.',
    passage: [5950, 12000], lasUpp: { fran: 'klippigabergen', arter: 35, kr: 54000, bat: 'na_bat2' } },
  { nr: 7, id: 'mississippi', varde: 2.1, nyans: '#5b4526', namn: 'Mississippi', vatten: 'söt', kuster: 2,
    beskrivning: 'Bred, brun flod som slingrar sig söderut. Sandbankar, djupa ytterkurvor och stora biflöden.',
    passage: [23850, 12750], lasUpp: { fran: 'storasjoarna', arter: 46, kr: 150000, bat: 'na_bat3' } },
  { nr: 8, id: 'trasket', varde: 2.4, nyans: '#2e3818', namn: 'Träsket', vatten: 'söt', kuster: 2,
    beskrivning: 'Varm sumpskog där man åker mellan öar av cypresser. Grunt, grönt och stilla.',
    passage: [22800, 17150], lasUpp: { fran: 'mississippi', arter: 58, kr: 240000, bat: 'na_bat3' } },
  { nr: 9, id: 'floridakusten', varde: 2.8, nyans: '#0d7c94', namn: 'Floridakusten', vatten: 'bräckt', kuster: 3,
    beskrivning: 'Varmt, turkost vatten över vit sand. Mangrove, laguner och en rad små öar längst i söder.',
    passage: [26000, 19700], lasUpp: { fran: 'trasket', arter: 72, kr: 570000, bat: 'na_bat4' } },
  { nr: 10, id: 'golfen', varde: 3.2, nyans: '#092a62', namn: 'Golfen', vatten: 'salt', kuster: 3,
    beskrivning: 'Öppet, djupt och varmt hav. Här simmar de största fiskarna i Nordamerika.',
    passage: [24950, 23250], lasUpp: { fran: 'floridakusten', arter: 88, kr: 1000000, bat: 'na_bat4', boj: true } },
],
start: { x: 14400, y: 11300 },
// (x, y) = där bryggan möter land, v = åt vilket håll den går ut. Vid den med sista ligger skeppet till nästa värld
bryggor: [{ x: 13470, y: 13410, v: -1.36 }, { x: 11870, y: 18450, v: 1.08, sista: true }],
// Vattenfallet: från kanten ovanför till vattnet nedanför. Bara utseende, det är land där och båten tar kanalen bredvid
fall: [{ fran: [31500, 10450], till: [31620, 10070], bredd: 520 }],
});
