// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs afrika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 47200, H = 32800;      // världsenheter
export const OMR = ['savannsjon', 'papyruskarret', 'viktoriasjon', 'nilen', 'flodhastsjon', 'okavango', 'zambezi', 'victoriafallen', 'malawisjon', 'tanganyikasjon', 'kongofloden', 'rodahavet', 'zanzibar', 'godahoppsudden'];
export const XP = [[0, 0], [.5, 2900], [1, 5200], [2, 8800], [3, 13500], [5, 21200], [7, 30100], [9, 39000], [11, 47200], [13, 55600], [15, 63500], [17, 72600], [20, 85700], [23, 99500], [26, 112500], [29, 126900], [33, 146100], [37, 168000], [42, 192400], [47, 216800], [53, 251500], [60, 292400], [68, 339300], [77, 395200], [87, 459500]];      // timmar, xp
export const XP_SEN = 6200;      // per timme när allt är klart
export const KLART = 92;      // efter så här många timmar är allt köpt
export const BATAR = [['af_bat1', 0, 1, 1], ['af_bat2', 4.15, 1.36, 1.29], ['af_bat3', 8.85, 1.71, 1.57], ['af_bat4', 21, 2.09, 1.87], ['af_bat5', 31.2, 2.51, 2.23], ['af_bat6', 49.05, 2.94, 2.59], ['af_bat7', 61.9, 3.43, 2.97], ['af_bat8', 84.5, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .3, 2.45, 5.65, 9.9, 16.8, 23.65, 29.5, 35.3, 46, 52.6, 69.9, 77.85, 88.05];      // timmar till varje område, i samma ordning som OMR
export const FORE = [783400, 139];      // xp och timmar från världarna före
