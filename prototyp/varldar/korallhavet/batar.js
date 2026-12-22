// Båtarna i Korallhavet. Det som ligger nere i båten (durk, toftar, däck) är ritat i bat/varldsbatar.py. Skrovet och relingen byggs i bat3d.js av fälten i bygg,
// och delar(D) bygger allt som sticker upp, med verktygen i varldar/batdelar.js. Bilderna tas sedan av verktyg/rita_batar.js korallhavet.
(() => {
const B = 'img/varldar/korallhavet/bat/', LIST = [[4.4, 58.5], [4.1, 61.4], [2.6, 63], [.8, 62.6], [-.6, 60.6], [-.8, 57.4], [0, 55]], STAM = [[2.4, 62.6], [1, 60], [.4, 57]];
VARLD.lagg('korallhavet', { batar: [
  { id: 'ko_bat1', namn: 'Utriggarkanot', pris: 0, fart: 1, broms: 1, motor: false, paddel: true, bild: B + 'ko_bat1.webp', ror: B + 'ko_bat1-ror.webp', lang: 520, mitt: 260, bred: 250,
    text: 'Flottören på sidan håller den stadig i vågorna.',
    bygg: { virke: 'virke/sotrod', plank: true, babord: true, list: LIST, listFarg: 0xd8ac74, lack: { rough: .4, coat: .6 }, sida: 'slat', form: { smal: [.02, .3], bak: [.02, .1], fram: [.02, .1] }, fler: { list: STAM, form: { smal: [.05, .5], bak: [.04, .1], fram: [.04, .1] } },
      plats: { trofe: [[1.04, 0, .5], [-1.18, .13, .25], [-1.18, -.15, .25]], fyr: [-1.62, 0], fika: [-.42, -.08], hav: [.36, .2, 0, .12] },
      delar(D) {
        D.aror(() => D.paddel([-36, 47.5, 19], [112, 47, 13], D.mat('tra', 0xc88a4c), [17, 46]));
        // de två armarna ut till flottören, surrade med kokosrep i båda ändar
        const arm = D.mat('tra', 0xd2a468), rep = D.mat('rep', 0xe6dcc2);
        for (const x of [-68, 62]) {
          D.slang([[x, 64, 42], [x, 65.5, 20], [x, 66.5, -10], [x, 66.5, -40], [x, 62, -66], [x, 50, -86], [x, 36, -98], [x, 29, -103]], 3.5, arm, 44);
          for (const z of [-34, 34]) for (let k = -2; k <= 2; k++) D.ring(x, z < 0 ? 65.6 : 64.4, z + k * 2.1, 4.2, .9, rep, 'z');
          for (let k = -2; k <= 2; k++) D.ring(x + k * 2, 21, -98, 15.5, .8, rep, 'x');
        }
      } } },
] });
})();
