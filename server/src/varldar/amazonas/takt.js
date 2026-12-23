// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs amazonas. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 41600, H = 28800;      // världsenheter
export const OMR = ['flodbyn', 'lillalagunen', 'svartafloden', 'nackrossjon', 'skogen', 'vitafloden', 'pirayasjon', 'forsarna', 'andersjon', 'flodmotet', 'deltat', 'atlantkusten'];
export const XP = [[0, 0], [.5, 2700], [1, 4800], [2, 8800], [3, 12800], [5, 20800], [7, 29500], [9, 38400], [11, 46800], [13, 56400], [15, 65900], [17, 75000], [20, 89500], [23, 104200], [26, 118800], [29, 133700], [33, 153600], [37, 173800], [42, 199100]];      // timmar, xp
export const XP_SEN = 5000;      // per timme när allt är klart
export const KLART = 49;      // efter så här många timmar är allt köpt
export const BATAR = [['am_bat1', 0, 1, 1], ['am_bat2', 1.4, 1.42, 1.33], ['am_bat3', 3.65, 1.83, 1.67], ['am_bat4', 6.75, 2.3, 2.05], ['am_bat5', 11.85, 2.8, 2.47], ['am_bat6', 22.75, 3.33, 2.9], ['am_bat7', 42.9, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .15, .8, 2.05, 3.3, 5.6, 8.2, 10.85, 15.5, 20.9, 29.25, 39.2];      // timmar till varje område, i samma ordning som OMR
export const FORE = [332700, 62];      // xp och timmar från världarna före
