// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs amazonas. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
// PLATSHÅLLARE: arter, karta, utrustning, batar är inte klara i spelet än, så siffrorna är ungefärliga.
export const B = 32000, H = 22000;      // världsenheter
export const OMR = ['flodbyn', 'lillalagunen', 'svartafloden', 'nackrossjon', 'skogen', 'vitafloden', 'pirayasjon', 'forsarna', 'andersjon', 'flodmotet', 'deltat', 'atlantkusten'];
export const XP = [[0, 0], [.5, 2500], [1, 4600], [2, 8600], [3, 12800], [5, 20800], [7, 29000], [9, 37500], [11, 46200], [13, 55500], [15, 64200], [17, 73600], [20, 87700], [23, 102100], [26, 116400], [29, 131200], [33, 151500], [37, 171700], [42, 196800], [47, 221500], [53, 252000], [60, 288000], [68, 329800], [77, 376000], [87, 428500]];      // timmar, xp
export const XP_SEN = 5200;      // per timme när allt är klart
export const KLART = 93;      // efter så här många timmar är allt köpt
export const BATAR = [['am_bat1', 0, 1, 1], ['am_bat2', 1.8, 1.42, 1.33], ['am_bat3', 3.3, 1.83, 1.67], ['am_bat4', 6.7, 2.3, 2.05], ['am_bat5', 12.35, 2.8, 2.47], ['am_bat6', 24.2, 3.33, 2.9], ['am_bat7', 44.85, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .45, .75, 1.5, 3.05, 5.05, 11.05, 19.9, 32.85, 64.15, 89.9, 92.9];      // timmar till varje område, i samma ordning som OMR
export const FORE = [440400, 83];      // xp och timmar från världarna före
