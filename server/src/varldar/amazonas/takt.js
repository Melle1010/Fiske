// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs amazonas. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 41600, H = 28800;      // världsenheter
export const OMR = ['flodbyn', 'lillalagunen', 'svartafloden', 'nackrossjon', 'skogen', 'vitafloden', 'pirayasjon', 'forsarna', 'andersjon', 'flodmotet', 'deltat', 'atlantkusten'];
export const XP = [[0, 0], [.5, 3100], [1, 4900], [2, 9400], [3, 14200], [5, 23500], [7, 33400], [9, 42500], [11, 52100], [13, 62300], [15, 71400], [17, 80200], [20, 95500], [23, 111400], [26, 128000], [29, 143500], [33, 166200], [37, 189200], [42, 219800], [47, 250200], [53, 286200], [60, 332900]];      // timmar, xp
export const XP_SEN = 6300;      // per timme när allt är klart
export const KLART = 64;      // efter så här många timmar är allt köpt
export const BATAR = [['am_bat1', 0, 1, 1], ['am_bat2', 2.55, 1.42, 1.33], ['am_bat3', 7.6, 1.83, 1.67], ['am_bat4', 14.25, 2.3, 2.05], ['am_bat5', 25.3, 2.8, 2.47], ['am_bat6', 41.75, 3.33, 2.9], ['am_bat7', 60.45, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .25, 1.7, 3.85, 6.5, 11.15, 18.55, 22.6, 30.55, 38.3, 52.6, 58.9];      // timmar till varje område, i samma ordning som OMR
export const FORE = [429700, 75];      // xp och timmar från världarna före
