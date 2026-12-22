// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs nordamerika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, karta, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 32000, H = 22000;      // världsenheter
export const OMR = ['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen', 'laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen'];
export const XP = [[0, 0], [.5, 2500], [1, 4800], [2, 8800], [3, 12900], [5, 21400], [7, 29700], [9, 38600], [11, 47500], [13, 56900], [15, 66100], [17, 75600], [20, 89600], [23, 104800], [26, 119200], [29, 134500], [33, 155200], [37, 176500], [42, 202500]];      // timmar, xp
export const XP_SEN = 5200;      // per timme när allt är klart
export const KLART = 54;      // efter så här många timmar är allt köpt
export const BATAR = [['na_bat1', 0, 1, 1], ['na_bat2', 1.6, 1.5, 1.4], ['na_bat3', 3.95, 2, 1.8], ['na_bat4', 7.6, 2.6, 2.3], ['na_bat5', 16.8, 3.2, 2.8], ['na_bat6', 37.75, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .45, .75, 1.35, 3.25, 5.15, 10.95, 19.85, 34.2, 53.45];      // timmar till varje område, i samma ordning som OMR
export const FORE = [175500, 29];      // xp och timmar från världarna före
