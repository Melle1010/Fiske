// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs nordamerika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 36800, H = 25200;      // världsenheter
export const OMR = ['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen', 'laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen'];
export const XP = [[0, 0], [.5, 2700], [1, 4800], [2, 8700], [3, 13000], [5, 21000], [7, 29600], [9, 38400], [11, 47400], [13, 57200], [15, 66800], [17, 77500], [20, 92000], [23, 106900], [26, 122200]];      // timmar, xp
export const XP_SEN = 5000;      // per timme när allt är klart
export const KLART = 33;      // efter så här många timmar är allt köpt
export const BATAR = [['na_bat1', 0, 1, 1], ['na_bat2', 1.3, 1.5, 1.4], ['na_bat3', 4.15, 2, 1.8], ['na_bat4', 8, 2.6, 2.3], ['na_bat5', 15.15, 3.2, 2.8], ['na_bat6', 29.05, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .15, .65, 1.95, 3.3, 5.5, 9.95, 12.05, 16.8, 22.3];      // timmar till varje område, i samma ordning som OMR
export const FORE = [175500, 29];      // xp och timmar från världarna före
