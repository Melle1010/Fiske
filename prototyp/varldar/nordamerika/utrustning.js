// Nordamerikas spön och beten. Fälten är desamma som i Nordens utrustning.js. Talen kommer ur varldar/stege.json: node varldar/satt-priser.mjs nordamerika
// Spönas 3D-modeller finns i spon.js och betenas i butik/beten-nordamerika.js. En rad per sak, i den ordning man köper dem.
VARLD.lagg('nordamerika', {
  spon: [
    { id: 'na_spo1', namn: 'Hickorykäppen', pris: 0, storlek: 1, sallsynt: 1, napp: 1, farg: '#8a7255', text: 'En stadig käpp av hickory, täljd framför lägerelden.' },
    { id: 'na_spo2', namn: 'Bäverspöet', pris: 400, storlek: 1.14, sallsynt: 1.09, napp: .93, farg: '#eccb92', text: 'Bävern har gnagt det alldeles slätt. Svansen är bara av trä.' },
    { id: 'na_spo3', namn: 'Bergsflugspö', pris: 1300, storlek: 1.27, sallsynt: 1.22, napp: .87, farg: '#c98a3a', text: 'Kluven bambu från Klippiga bergen. Lägger flugan mjukt på ytan.' },
    { id: 'na_spo4', namn: 'Bassfiskespö', pris: 4100, storlek: 1.41, sallsynt: 1.36, napp: .82, farg: '#62d21c', text: 'Byggt för stora öringabborrar i vassen. Snabbt och lätt.' },
    { id: 'na_spo5', namn: 'Laxspöet', pris: 12000, storlek: 1.55, sallsynt: 1.53, napp: .77, farg: '#c81f22', text: 'Långt spö för två händer. Rött som laxen när den vandrar uppför floden.' },
    { id: 'na_spo6', namn: 'Träskspöet', pris: 31000, storlek: 1.74, sallsynt: 1.71, napp: .74, farg: '#4c5a34', text: 'Handtaget ser ut som en alligator, men det är bara målat.' },
    { id: 'na_spo7', namn: 'Storfiskspöet', pris: 64000, storlek: 1.94, sallsynt: 1.94, napp: .7, fler: { max: 2, chans: .08 }, farg: '#1a55b0', text: 'Grovt nog för en marlin. Någon gång får du två fiskar på en gång.' },
    { id: 'na_spo8', namn: 'Kanjonspöet', pris: 130000, storlek: 2.14, sallsynt: 2.25, napp: .67, fler: { max: 2, chans: .11 }, farg: '#c8662c', text: 'Lager på lager av röd sten, med floden längst ner.' },
    { id: 'na_spo9', namn: 'Guldgrävarspöet', pris: 270000, storlek: 2.38, sallsynt: 2.64, napp: .63, fler: { max: 3, chans: .14 }, farg: '#e5a910', text: 'Guldådror i mörk sten, och rullen är en gammal vaskpanna.' },
    { id: 'na_spo10', namn: 'Örnspöet', pris: 580000, storlek: 2.65, sallsynt: 3.11, napp: .59, fler: { max: 3, chans: .18 }, farg: '#5b3c26', text: 'Ser fisken på långt håll och släpper den aldrig. Ibland flera på en gång.' },
    { id: 'na_spo11', namn: 'Turkosspöet', pris: 1100000, storlek: 2.93, sallsynt: 3.66, napp: .56, fler: { max: 4, chans: .21 }, farg: '#1fb5ad', text: 'Blå stenar infattade i silver. Drar till sig de sällsynta fiskarna.' },
    { id: 'na_spo12', namn: 'Åskfågelspöet', pris: 2400000, storlek: 3.2, sallsynt: 4.3, napp: .52, fler: { max: 5, chans: .26 }, farg: '#3a2f8c', text: 'När vingarna slår mullrar det över vattnet. Med tur får du fem fiskar på en gång!' },
  ],
  beten: [
    { id: 'na_bete1', namn: 'Gräshoppa', pris: 0, sallsynt: 1, storlek: 1, napp: 1, farg: '#7f9a34', text: 'Plockad på ängen bredvid sjön. Fungerar på det mesta.' },
    { id: 'na_bete2', namn: 'Marshmallows', pris: 150, sallsynt: 1.04, storlek: 1.03, napp: .97, farg: '#ffc3d2', text: 'Blev över från lägerelden. Fiskarna tycker också om dem.' },
    { id: 'na_bete3', namn: 'Laxrom', pris: 600, sallsynt: 1.08, storlek: 1.06, napp: .95, farg: '#ff6a1f', text: 'Små orange ägg som fiskarna letar efter på botten.' },
    { id: 'na_bete4', namn: 'Kräfta', pris: 2100, sallsynt: 1.12, storlek: 1.1, napp: .93, farg: '#b23a1c', text: 'Kryper bland stenarna. Lockar större fiskar.' },
    { id: 'na_bete5', namn: 'Torrfluga', pris: 6600, sallsynt: 1.17, storlek: 1.13, napp: .91, farg: '#8c9a42', text: 'Bunden av älghår, så att den flyter lätt på ytan.' },
    { id: 'na_bete6', namn: 'Gummimask', pris: 14000, sallsynt: 1.22, storlek: 1.17, napp: .89, farg: '#5b2a9e', text: 'Lila och glittrig. Slingrar sig fram genom vassen.' },
    { id: 'na_bete7', namn: 'Popper', pris: 24000, sallsynt: 1.28, storlek: 1.2, napp: .87, fler: .02, farg: '#d3160e', text: 'Säger plopp i ytan. Ibland nappar två fiskar samtidigt.' },
    { id: 'na_bete8', namn: 'Kräftwobbler', pris: 60000, sallsynt: 1.34, storlek: 1.24, napp: .85, fler: .03, farg: '#cf4c1a', text: 'Dyker djupt och krafsar mot stenarna.' },
    { id: 'na_bete9', namn: 'Vassgroda', pris: 100000, sallsynt: 1.4, storlek: 1.28, napp: .83, fler: .04, farg: '#5f9a2c', text: 'Hoppar mellan näckrosbladen utan att fastna.' },
    { id: 'na_bete10', namn: 'Dubbelsked', pris: 240000, sallsynt: 1.47, storlek: 1.32, napp: .81, fler: .05, farg: '#ffc94a', text: 'Två blad som snurrar och blänker, även i grumligt vatten.' },
    { id: 'na_bete11', namn: 'Ledad forell', pris: 530000, sallsynt: 1.55, storlek: 1.36, napp: .79, fler: .06, farg: '#e65a78', text: 'Slingrar sig som en riktig fisk. Lockar de riktigt stora.' },
    { id: 'na_bete12', namn: 'Åskflugan', pris: 1300000, sallsynt: 1.65, storlek: 1.4, napp: .76, fler: .08, farg: '#4aa8ff', text: 'Gnistrar av blått ljus. Det bästa betet i Nordamerika.' },
  ],
});
