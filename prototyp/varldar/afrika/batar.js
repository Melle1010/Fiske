// Båtarna i Afrika. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js afrika.
(() => {
const B = 'img/varldar/afrika/bat/', TUNN = [[3.8, 58.5], [3.5, 61.6], [2.2, 63], [.6, 62.4], [-.4, 60.4], [-.4, 57.4], [0, 55]];
VARLD.lagg('afrika', { batar: [
  { id: 'af_bat1', namn: 'Mokoro', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'af_bat1.webp', ror: B + 'af_bat1-ror.webp', lang: 524, mitt: 262,
    text: 'Lång och smal. Glider fram mellan näckrosorna.',
    bygg: { virke: 'virke/mokoro', grund: .3, plank: true, list: TUNN, listFarg: 0xf2ece4, listTex: 'virke/mokoro', lack: { rough: .8, coat: 0 }, sida: 'slat', form: { smal: [.02, .3], bak: [.02, .12], fram: [.02, .14] },
      plats: { trofe: [[1.22, 0, .5], [-1.4, .1, .25], [-1.42, -.13, .25]], fyr: [-1.84, 0], fika: [-.6, -.08], hav: [.4, .19, 0, .12] },
      delar(D) {
        D.aror(() => D.paddel([-30, 47, -19], [116, 46.5, -11], D.mat('tra', 0x8a6a48), [14, 44]));
        // staken ligger längs med båten
        D.ror([-172, 47, 12], [182, 49, 1], 2, 1.7, D.mat('tra', 0xb89a70), 10);
        // en hoprullad vassmatta
        D.skiva(-100, 24, 0, 6.5, 40, D.mat('bambu', 0xc8b070), 'z'); for (const z of [-13, 13]) D.ring(-100, 24, z, 6.6, .7, D.mat('matt', 0x4a3420), 'z');
      } } },
] });
})();
