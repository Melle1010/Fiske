// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs afrika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 47200, H = 32800;      // världsenheter
export const OMR = ['savannsjon', 'papyruskarret', 'viktoriasjon', 'nilen', 'flodhastsjon', 'okavango', 'zambezi', 'victoriafallen', 'malawisjon', 'tanganyikasjon', 'kongofloden', 'rodahavet', 'zanzibar', 'godahoppsudden'];
export const XP = [[0, 0], [.5, 2900], [1, 5100], [2, 8600], [3, 13300], [5, 20800], [7, 30100], [9, 38600], [11, 47000], [13, 55300], [15, 63700], [17, 72800], [20, 85300], [23, 99000], [26, 112600], [29, 127100], [33, 147300], [37, 165900], [42, 192300], [47, 217200], [53, 253000], [60, 293400], [68, 339900], [77, 395300], [87, 459700]];      // timmar, xp
export const XP_SEN = 6200;      // per timme när allt är klart
export const KLART = 91;      // efter så här många timmar är allt köpt
export const BATAR = [['af_bat1', 0, 1, 1], ['af_bat2', 3.6, 1.36, 1.29], ['af_bat3', 7.65, 1.71, 1.57], ['af_bat4', 19.3, 2.09, 1.87], ['af_bat5', 31.3, 2.51, 2.23], ['af_bat6', 48.8, 2.94, 2.59], ['af_bat7', 62.85, 3.43, 2.97], ['af_bat8', 84.9, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .3, 2.35, 5.55, 8.6, 15.15, 22.2, 28.85, 36.25, 46.55, 51.9, 69.55, 78.1, 86.6];      // timmar till varje område, i samma ordning som OMR
export const FORE = [787800, 139];      // xp och timmar från världarna före
