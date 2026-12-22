// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs afrika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, karta, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 32000, H = 22000;      // världsenheter
export const OMR = ['savannsjon', 'papyruskarret', 'viktoriasjon', 'nilen', 'flodhastsjon', 'okavango', 'zambezi', 'victoriafallen', 'malawisjon', 'tanganyikasjon', 'kongofloden', 'rodahavet', 'zanzibar', 'godahoppsudden'];
export const XP = [[0, 0], [.5, 2500], [1, 4700], [2, 8400], [3, 12600], [5, 20600], [7, 28900], [9, 36900], [11, 44900], [13, 53900], [15, 62400], [17, 71100], [20, 84500], [23, 98500], [26, 112300], [29, 126500], [33, 146000], [37, 165700], [42, 189800], [47, 213700], [53, 243600], [60, 278800], [68, 319400], [77, 364900], [87, 416600], [98, 473100]];      // timmar, xp
export const XP_SEN = 5100;      // per timme när allt är klart
export const KLART = 105;      // efter så här många timmar är allt köpt
export const BATAR = [['af_bat1', 0, 1, 1], ['af_bat2', 1.8, 1.36, 1.29], ['af_bat3', 2.8, 1.71, 1.57], ['af_bat4', 7, 2.09, 1.87], ['af_bat5', 12.65, 2.51, 2.23], ['af_bat6', 24.2, 2.94, 2.59], ['af_bat7', 33.7, 3.43, 2.97], ['af_bat8', 60.45, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .4, .85, 1.4, 3.25, 6.45, 11.35, 21.75, 38.5, 68.25, 95.1, 98.1, 101.1, 104.1];      // timmar till varje område, i samma ordning som OMR
export const FORE = [900100, 176];      // xp och timmar från världarna före
