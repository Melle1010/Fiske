// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs korallhavet. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 55200, H = 38400;      // världsenheter
export const OMR = ['lagunen', 'sandrevlan', 'mangroven', 'clownrevet', 'sjograsangen', 'atollen', 'koralltorget', 'vulkanon', 'skeppsvraket', 'yttrerevet', 'hajpasset', 'storabarriaren', 'blahalet', 'oppnahavet', 'djuphavsbranten', 'djuphavsgraven'];
export const XP = [[0, 0], [.5, 2300], [1, 5000], [2, 8600], [3, 12100], [5, 19600], [7, 26900], [9, 33900], [11, 41200], [13, 50300], [15, 58200], [17, 66800], [20, 78800], [23, 91500], [26, 104000], [29, 115700], [33, 134700], [37, 153200], [42, 176000], [47, 199700], [53, 227300], [60, 260000], [68, 298000], [77, 343100], [87, 395500], [98, 455100], [110, 528500], [125, 622600]];      // timmar, xp
export const XP_SEN = 6000;      // per timme när allt är klart
export const KLART = 140;      // efter så här många timmar är allt köpt
export const BATAR = [['ko_bat1', 0, 1, 1], ['ko_bat2', 8.75, 1.31, 1.25], ['ko_bat3', 14.7, 1.63, 1.5], ['ko_bat4', 25.8, 1.94, 1.75], ['ko_bat5', 44.15, 2.3, 2.05], ['ko_bat6', 72.35, 2.68, 2.36], ['ko_bat7', 84.35, 3.05, 2.67], ['ko_bat8', 107.9, 3.5, 3.02], ['ko_bat9', 132.4, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .6, 4.75, 11.2, 16.2, 22, 31.45, 42.2, 48.15, 68.1, 80.2, 94.55, 100.45, 114.95, 119.45, 135.25];      // timmar till varje område, i samma ordning som OMR
export const FORE = [1273900, 231];      // xp och timmar från världarna före
