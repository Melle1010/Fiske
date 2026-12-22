// Båtarna i Amazonas. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js amazonas.
(() => {
const B = 'img/varldar/amazonas/bat/', STOCKLIST = [[6.8, 58.5], [6.5, 61.2], [4.6, 63], [2, 62.8], [.2, 61], [-.5, 58], [0, 55]];
VARLD.lagg('amazonas', { batar: [
  { id: 'am_bat1', namn: 'Stockbåt', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'am_bat1.webp', ror: B + 'am_bat1-ror.webp', lang: 510, mitt: 255,
    text: 'Huggen ur en enda stor stock. Tung men trygg.',
    bygg: { virke: 'virke/stock', grund: .16, plank: true, list: STOCKLIST, listFarg: 0xffffff, listTex: 'virke/stock', lack: { rough: .75, coat: 0 }, sida: 'slat', form: { smal: [.02, .42], bak: [.03, .16], fram: [.03, .2] },
      plats: { trofe: [[1.84, 0, .5], [-1.22, .15, .25], [-1.22, -.17, .25]], fyr: [-1.82, .02], fika: [-.62, -.12], hav: [.42, .18, 0, .13] },
      delar(D) {
        D.aror(() => D.paddel([-34, 47.5, -21], [118, 46, -13], D.mat('tra', 0x9a5a30), [20, 48]));
        // en kalebass att ösa med, och en rulle rep i fören
        D.svarv(56, 17, 12, [[0, 0], [6, 1], [9, 5], [8.6, 9], [7.8, 9], [8, 5.4], [5.4, 2], [0, 1.4]], D.mat('malat', 0xc08a3e));
        for (let i = 0; i < 3; i++) D.ring(148 - i * .5, 20 + i * 2.3, 2, 8 - i * .4, 1.2, D.mat('rep', 0xc4a878));
      } } },
] });
})();
