// Amazonas spön och beten. Fälten är desamma som i Nordens utrustning.js. Talen kommer ur varldar/stege.json: node varldar/satt-priser.mjs amazonas
// Spönas 3D-modeller finns i spon.js och betenas i butik/beten-amazonas.js. En rad per sak, i den ordning man köper dem.
VARLD.lagg('amazonas', {
  spon: [
    { id: 'am_spo1', namn: 'Grön bambukäpp', pris: 0, storlek: 1, sallsynt: 1, napp: 1, farg: '#7fae45', text: 'Nyss avskuren vid stranden, med några blad kvar.' },
    { id: 'am_spo2', namn: 'Lianspö', pris: 420, storlek: 1.13, sallsynt: 1.08, napp: .93, farg: '#6b7f3a', text: 'Två lianer som har vuxit fast runt en gren. Segt och starkt.' },
    { id: 'am_spo3', namn: 'Blåsröret', pris: 1300, storlek: 1.25, sallsynt: 1.2, napp: .88, farg: '#6a3a22', text: 'Ett långt rör av mörkt palmträ. Pilarna hänger kvar i sitt koger.' },
    { id: 'am_spo4', namn: 'Rottingspö', pris: 4800, storlek: 1.38, sallsynt: 1.32, napp: .83, farg: '#d99a45', text: 'Flätat handtag och en rulle av trä. Nu når du längre ut.' },
    { id: 'am_spo5', namn: 'Pirayaspöet', pris: 16000, storlek: 1.5, sallsynt: 1.47, napp: .79, farg: '#8fa1aa', text: 'Silverblankt med röd buk. Hugger till snabbt.' },
    { id: 'am_spo6', namn: 'Araspöet', pris: 59000, storlek: 1.64, sallsynt: 1.63, napp: .75, farg: '#d61f1c', text: 'Rött, gult och blått som papegojorna i trädtopparna.' },
    { id: 'am_spo7', namn: 'Jaguarspöet', pris: 130000, storlek: 1.85, sallsynt: 1.8, napp: .72, fler: { max: 2, chans: .06 }, farg: '#e9a53c', text: 'Smyger sig på även de skyggaste fiskarna. Någon gång får du två på en gång.' },
    { id: 'am_spo8', namn: 'Morfospöet', pris: 230000, storlek: 2.02, sallsynt: 2.05, napp: .69, fler: { max: 2, chans: .09 }, farg: '#1a7ff0', text: 'Skimrar som den blåaste fjärilen i skogen. Lockar ovanliga fiskar.' },
    { id: 'am_spo9', namn: 'Orkidéspöet', pris: 550000, storlek: 2.22, sallsynt: 2.37, napp: .65, fler: { max: 3, chans: .12 }, farg: '#e04a9a', text: 'Det blommar längs hela spöet. Ibland nappar flera fiskar samtidigt.' },
    { id: 'am_spo10', namn: 'Anakondaspöet', pris: 940000, storlek: 2.45, sallsynt: 2.75, napp: .62, fler: { max: 3, chans: .15 }, farg: '#73803a', text: 'Ormen håller hårt i spöet, och spöet håller hårt i fisken.' },
    { id: 'am_spo11', namn: 'Eldflugespöet', pris: 1500000, storlek: 2.7, sallsynt: 3.2, napp: .59, fler: { max: 3, chans: .18 }, farg: '#b9d63a', text: 'Små ljus som tänds och släcks. Fiskarna simmar närmare för att titta.' },
    { id: 'am_spo12', namn: 'Smaragdspöet', pris: 1900000, storlek: 2.95, sallsynt: 3.72, napp: .55, fler: { max: 4, chans: .22 }, farg: '#0fa862', text: 'Slipat ur gröna ädelstenar. De sällsynta fiskarna kan inte låta bli.' },
    { id: 'am_spo13', namn: 'El Dorado', pris: 2900000, storlek: 3.2, sallsynt: 4.3, napp: .52, fler: { max: 5, chans: .26 }, farg: '#e5a910', text: 'Guldstadens eget spö, som alla har letat efter. Med tur får du fem fiskar på en gång!' },
  ],
  beten: [
    { id: 'am_bete1', namn: 'Röda bär', pris: 0, sallsynt: 1, storlek: 1, napp: 1, farg: '#b31338', text: 'Ramlar ner från träden. Fiskarna väntar under grenarna.' },
    { id: 'am_bete2', namn: 'Bladskärarmyror', pris: 67, sallsynt: 1.04, storlek: 1.03, napp: .97, farg: '#a8431d', text: 'Trillar ofta i vattnet med sina blad. Lite bättre än bär.' },
    { id: 'am_bete3', namn: 'Palmlarver', pris: 820, sallsynt: 1.07, storlek: 1.05, napp: .95, farg: '#f1d79a', text: 'Stora och feta. De flesta fiskar tycker om dem.' },
    { id: 'am_bete4', namn: 'Trollslända', pris: 2000, sallsynt: 1.11, storlek: 1.09, napp: .94, farg: '#12a0b8', text: 'Fladdrar nära ytan och får fiskarna att titta upp.' },
    { id: 'am_bete5', namn: 'Neontetror', pris: 9300, sallsynt: 1.15, storlek: 1.12, napp: .92, farg: '#27c2ee', text: 'Små fiskar som lyser i det mörka vattnet.' },
    { id: 'am_bete6', namn: 'Cikada', pris: 21000, sallsynt: 1.2, storlek: 1.15, napp: .9, farg: '#3f7a34', text: 'Surrar när den landar på vattnet. Lockar större fiskar.' },
    { id: 'am_bete7', namn: 'Flodräka', pris: 46000, sallsynt: 1.25, storlek: 1.19, napp: .88, farg: '#1f6fb8', text: 'Långa blå klor och gott kött. Rovfiskarna älskar den.' },
    { id: 'am_bete8', namn: 'Propellerbete', pris: 90000, sallsynt: 1.31, storlek: 1.22, napp: .86, fler: .02, farg: '#e0c92c', text: 'Plaskar och virvlar i ytan. Ibland nappar två fiskar samtidigt.' },
    { id: 'am_bete9', namn: 'Pirayawobbler', pris: 160000, sallsynt: 1.36, storlek: 1.25, napp: .84, fler: .03, farg: '#e0281a', text: 'Ser arg ut och gör andra fiskar nyfikna.' },
    { id: 'am_bete10', namn: 'Arafjädrar', pris: 450000, sallsynt: 1.42, storlek: 1.29, napp: .82, fler: .04, farg: '#e8402a', text: 'Fjädrar som papegojorna har tappat. De vajar fint i strömmen.' },
    { id: 'am_bete11', namn: 'Morfodrag', pris: 790000, sallsynt: 1.48, storlek: 1.33, napp: .81, fler: .05, farg: '#1c8cff', text: 'Blänker blått långt ner i vattnet.' },
    { id: 'am_bete12', namn: 'Pilgiftsgroda', pris: 1700000, sallsynt: 1.56, storlek: 1.36, napp: .79, fler: .06, farg: '#1546d8', text: 'Den är av gummi och inte alls farlig. Färgerna syns långt.' },
    { id: 'am_bete13', namn: 'Eldfluga', pris: 2400000, sallsynt: 1.65, storlek: 1.4, napp: .76, fler: .08, farg: '#d6ff46', text: 'Lyser i den mörkaste skogen. Det bästa betet i Amazonas.' },
  ],
});
