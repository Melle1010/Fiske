// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs korallhavet. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 55200, H = 38400;      // världsenheter
export const OMR = ['lagunen', 'sandrevlan', 'mangroven', 'clownrevet', 'sjograsangen', 'atollen', 'koralltorget', 'vulkanon', 'skeppsvraket', 'yttrerevet', 'hajpasset', 'storabarriaren', 'blahalet', 'oppnahavet', 'djuphavsbranten', 'djuphavsgraven'];
export const XP = [[0, 0], [.5, 2400], [1, 5000], [2, 8700], [3, 12100], [5, 20000], [7, 27400], [9, 34300], [11, 41800], [13, 50500], [15, 58400], [17, 66500], [20, 78300], [23, 90100], [26, 102300], [29, 114800], [33, 131200], [37, 151100], [42, 173800], [47, 197600], [53, 225800], [60, 259700], [68, 299300], [77, 346200], [87, 398900], [98, 459500], [110, 532600], [125, 622800]];      // timmar, xp
export const XP_SEN = 5900;      // per timme när allt är klart
export const KLART = 134;      // efter så här många timmar är allt köpt
export const BATAR = [['ko_bat1', 0, 1, 1], ['ko_bat2', 8.85, 1.31, 1.25], ['ko_bat3', 14.8, 1.63, 1.5], ['ko_bat4', 28.8, 1.94, 1.75], ['ko_bat5', 48.75, 2.3, 2.05], ['ko_bat6', 68.1, 2.68, 2.36], ['ko_bat7', 75.75, 3.05, 2.67], ['ko_bat8', 98.35, 3.5, 3.02], ['ko_bat9', 127, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .55, 4.3, 11.55, 16.5, 24, 33.5, 45.5, 49.75, 65.25, 73.35, 85.9, 92.5, 109.4, 114.85, 130.55];      // timmar till varje område, i samma ordning som OMR
export const FORE = [1272300, 230];      // xp och timmar från världarna före
