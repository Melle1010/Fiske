// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs nordamerika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 36800, H = 25200;      // världsenheter
export const OMR = ['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen', 'laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen'];
export const XP = [[0, 0], [.5, 2900], [1, 5400], [2, 9600], [3, 14000], [5, 22600], [7, 32300], [9, 41500], [11, 50500], [13, 59700], [15, 69300], [17, 79600], [20, 97100], [23, 113800], [26, 130600], [29, 149100], [33, 173900], [37, 199000], [42, 229400]];      // timmar, xp
export const XP_SEN = 6200;      // per timme när allt är klart
export const KLART = 46;      // efter så här många timmar är allt köpt
export const BATAR = [['na_bat1', 0, 1, 1], ['na_bat2', 1.95, 1.5, 1.4], ['na_bat3', 7.5, 2, 1.8], ['na_bat4', 14.2, 2.6, 2.3], ['na_bat5', 26.5, 3.2, 2.8], ['na_bat6', 45, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .2, .9, 3, 5.75, 10.15, 16.75, 19.95, 28.4, 35.7];      // timmar till varje område, i samma ordning som OMR
export const FORE = [175500, 29];      // xp och timmar från världarna före
