// Båtarna i Nordamerika. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js nordamerika.
(() => {
const B = 'img/varldar/nordamerika/bat/', TRALIST = [[3.6, 58.5], [3.4, 61.4], [2.2, 63], [.6, 62.6], [-.5, 60.6], [-.7, 57.4], [0, 55]];
VARLD.lagg('nordamerika', { batar: [
  { id: 'na_bat1', namn: 'Björkkanot', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'na_bat1.webp', ror: B + 'na_bat1-ror.webp', lang: 510, mitt: 255,
    text: 'Sydd av björknäver. Lätt och alldeles tyst.',
    bygg: { virke: 'virke/bark', grund: .7, plank: true, list: TRALIST, listFarg: 0x9a6a40, lack: { rough: .7, coat: .1 }, sida: 'slat', form: { smal: [.02, .34], bak: [.02, .09], fram: [.02, .09] },
      plats: { trofe: [[1.2, 0, .5], [-1.3, .1, .25], [-1.6, -.05, .1]], fyr: [-1.22, -.17], fika: [-.55, -.16], hav: [.3, .2, -.02, .14], burk: .72, livboj: .82, blommor: .67, ankare: .59 },
      delar(D) {
        D.aror(() => D.paddel([-84, 57.5, -22], [74, 57, -27], D.mat('tra', 0xc48a50), [15, 52]));
        // en ihoprullad filt och en flätad korg bakom sitsen
        const filt = D.mat('duk', 0xb03a2e); D.skiva(-128, 48, 0, 8, 40, filt, 'z'); for (const z of [-12, 12]) D.ring(-128, 48, z, 8.1, .9, D.mat('matt', 0x4a2f1c), 'z');
      } } },
] });
})();
