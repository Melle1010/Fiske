// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs amazonas. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 41600, H = 28800;      // världsenheter
export const OMR = ['flodbyn', 'lillalagunen', 'svartafloden', 'nackrossjon', 'skogen', 'vitafloden', 'pirayasjon', 'forsarna', 'andersjon', 'flodmotet', 'deltat', 'atlantkusten'];
export const XP = [[0, 0], [.5, 3000], [1, 5000], [2, 9200], [3, 13800], [5, 22900], [7, 32700], [9, 42200], [11, 51800], [13, 61900], [15, 71200], [17, 80500], [20, 96100], [23, 113000], [26, 128800], [29, 145200], [33, 167300], [37, 190100], [42, 220600], [47, 249900], [53, 286200], [60, 331100]];      // timmar, xp
export const XP_SEN = 6100;      // per timme när allt är klart
export const KLART = 64;      // efter så här många timmar är allt köpt
export const BATAR = [['am_bat1', 0, 1, 1], ['am_bat2', 2.95, 1.42, 1.33], ['am_bat3', 7.55, 1.83, 1.67], ['am_bat4', 13.9, 2.3, 2.05], ['am_bat5', 22.85, 2.8, 2.47], ['am_bat6', 39.9, 3.33, 2.9], ['am_bat7', 61.3, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .25, 1.9, 4.35, 6.7, 11.75, 17.7, 21.4, 29.75, 36.9, 51.55, 57.7];      // timmar till varje område, i samma ordning som OMR
export const FORE = [427900, 75];      // xp och timmar från världarna före
