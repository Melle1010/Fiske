// Norden, den första världen. Kartans filer ligger direkt i src/, som de alltid har gjort. De andra världarna har sina i var sin mapp här bredvid.
export * from '../rutter.js';
export * from '../platsvagar.js';
export * from '../platsdata.js';
export * from '../kustdata.js';
export * from '../bossdata.js';

export const B = 32000, H = 22000;      // kartans storlek i världsenheter
export const OMR = ['hemsjon', 'skogstjarnen', 'storsjon', 'myrtjarnen', 'langsjon', 'fjallsjon', 'skargarden', 'havet'];
// Så många gånger oftare guld- och diamantplatserna dyker upp i varje område, så att man stöter på dem ungefär lika ofta var man än fiskar
// (Melvin 2026-12-22), och 15 % mer sällan sedan kustområdena kom. Samma ordning som OMR.
export const TAKT = [.76, .73, .72, .73, .83, .76, .94, 1.72];

// Hur långt en vanlig spelare har kommit efter så här många timmar, från balans/simulera.js. I de andra världarna räknar verktyg/takt.mjs fram samma sak
// ur världens egna filer. Här står det för hand, och ska stå kvar: de första fem timmarna är från en äldre körning, och ändras de kan bottar som redan
// har kommit dit tappa en level eller en båt. (botttest.mjs kollar att båtarna är lika fort som i spelet.)
export const XP = [[0, 0], [.5, 2900], [1, 5500], [2, 10400], [3, 15000], [5, 24900], [7, 33400], [9, 44300], [11, 57300], [13, 68600], [15, 79300], [17, 89900], [20, 109800], [23, 132000], [26, 154100], [29, 175500]];
export const XP_SEN = 7100;              // per timme när allt är klart
export const KLART = 29;                 // efter så här många timmar har en vanlig spelare köpt allt i världen
export const BATAR = [['traeka', 0, 1, 1], ['plast', 1.3, 1.5, 1.4], ['alu', 3.3, 2, 1.8], ['snabb', 8.5, 2.6, 2.3], ['fiskebat', 13.6, 3.2, 2.8], ['lyx', 25.4, 4, 3.4]];   // id, timmar, fart, broms (utrustning.js)
export const OPPNA = [0, .1, .75, 1.6, 2.95, 7.8, 10.2, 18.9];   // timmar till fiskekortet för varje område
export const FORE = [0, 0];              // xp och timmar som man redan har med sig när man kommer hit (de andra världarna)
