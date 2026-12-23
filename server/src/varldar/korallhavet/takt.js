// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs korallhavet. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 55200, H = 38400;      // världsenheter
export const OMR = ['lagunen', 'sandrevlan', 'mangroven', 'clownrevet', 'sjograsangen', 'atollen', 'koralltorget', 'vulkanon', 'skeppsvraket', 'yttrerevet', 'hajpasset', 'storabarriaren', 'blahalet', 'oppnahavet', 'djuphavsbranten', 'djuphavsgraven'];
export const XP = [[0, 0], [.5, 2600], [1, 4700], [2, 8300], [3, 12400], [5, 19900], [7, 27900], [9, 35400], [11, 43100], [13, 51800], [15, 59500], [17, 68800], [20, 82000], [23, 95900], [26, 109300], [29, 123400], [33, 142200], [37, 161100], [42, 184800], [47, 207900], [53, 236800], [60, 269400], [68, 308900]];      // timmar, xp
export const XP_SEN = 4800;      // per timme när allt är klart
export const KLART = 87;      // efter så här många timmar är allt köpt
export const BATAR = [['ko_bat1', 0, 1, 1], ['ko_bat2', 1.85, 1.31, 1.25], ['ko_bat3', 3, 1.63, 1.5], ['ko_bat4', 7.5, 1.94, 1.75], ['ko_bat5', 14.1, 2.3, 2.05], ['ko_bat6', 22.3, 2.68, 2.36], ['ko_bat7', 29.4, 3.05, 2.67], ['ko_bat8', 44.05, 3.5, 3.02], ['ko_bat9', 70.75, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .2, .85, 2.15, 3.55, 5.45, 8.7, 12.15, 15.9, 20.95, 24.9, 32.65, 42.2, 53.8, 59.35, 74.8];      // timmar till varje område, i samma ordning som OMR
export const FORE = [861600, 174];      // xp och timmar från världarna före
