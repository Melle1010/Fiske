// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs afrika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 47200, H = 32800;      // världsenheter
export const OMR = ['savannsjon', 'papyruskarret', 'viktoriasjon', 'nilen', 'flodhastsjon', 'okavango', 'zambezi', 'victoriafallen', 'malawisjon', 'tanganyikasjon', 'kongofloden', 'rodahavet', 'zanzibar', 'godahoppsudden'];
export const XP = [[0, 0], [.5, 2700], [1, 4900], [2, 8900], [3, 12900], [5, 20600], [7, 28800], [9, 36700], [11, 45300], [13, 54400], [15, 63200], [17, 72700], [20, 86500], [23, 100900], [26, 114700], [29, 129300], [33, 148700], [37, 167900], [42, 192000], [47, 216500], [53, 245800]];      // timmar, xp
export const XP_SEN = 4900;      // per timme när allt är klart
export const KLART = 63;      // efter så här många timmar är allt köpt
export const BATAR = [['af_bat1', 0, 1, 1], ['af_bat2', 1.3, 1.36, 1.29], ['af_bat3', 2.8, 1.71, 1.57], ['af_bat4', 7.25, 2.09, 1.87], ['af_bat5', 12.8, 2.51, 2.23], ['af_bat6', 23.3, 2.94, 2.59], ['af_bat7', 31.2, 3.43, 2.97], ['af_bat8', 54.45, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .2, .8, 1.95, 3.15, 5.8, 8.2, 11.8, 16.65, 21.9, 27.55, 36.65, 42.4, 57.6];      // timmar till varje område, i samma ordning som OMR
export const FORE = [566800, 111];      // xp och timmar från världarna före
