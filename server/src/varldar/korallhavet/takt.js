// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs korallhavet. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, karta, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 32000, H = 22000;      // världsenheter
export const OMR = ['lagunen', 'sandrevlan', 'mangroven', 'clownrevet', 'sjograsangen', 'atollen', 'koralltorget', 'vulkanon', 'skeppsvraket', 'yttrerevet', 'hajpasset', 'storabarriaren', 'blahalet', 'oppnahavet', 'djuphavsbranten', 'djuphavsgraven'];
export const XP = [[0, 0], [.5, 2600], [1, 4800], [2, 8600], [3, 12500], [5, 20200], [7, 28400], [9, 36000], [11, 43700], [13, 52000], [15, 59900], [17, 68100], [20, 80700], [23, 93600], [26, 106800], [29, 120500], [33, 139300], [37, 158000], [42, 181700], [47, 205500]];      // timmar, xp
export const XP_SEN = 4700;      // per timme när allt är klart
export const KLART = 53;      // efter så här många timmar är allt köpt
export const BATAR = [['ko_bat1', 0, 1, 1], ['ko_bat2', 1.8, 1.31, 1.25], ['ko_bat3', 2.75, 1.63, 1.5], ['ko_bat4', 6.35, 1.94, 1.75], ['ko_bat5', 12.85, 2.3, 2.05], ['ko_bat6', 22.95, 2.68, 2.36], ['ko_bat7', 30.05, 3.05, 2.67], ['ko_bat8', 46.4, 3.5, 3.02], ['ko_bat9', 80.25, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .4, .9, 1.55, 3.2, 6.95, 14.3, 24.75, 40.4, 71.4, 100.25, 100.25, 100.25, 100.25, 100.25, 100.25];      // timmar till varje område, i samma ordning som OMR
export const FORE = [933100, 189];      // xp och timmar från världarna före
