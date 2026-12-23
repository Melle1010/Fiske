// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs nordamerika. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 36800, H = 25200;      // världsenheter
export const OMR = ['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen', 'laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen'];
export const XP = [[0, 0], [.5, 2800], [1, 4800], [2, 9600], [3, 13900], [5, 22400], [7, 31900], [9, 40300], [11, 49500], [13, 59400], [15, 68200], [17, 78900], [20, 95500], [23, 112900], [26, 128700], [29, 147500], [33, 171800], [37, 196900], [42, 227600]];      // timmar, xp
export const XP_SEN = 6200;      // per timme när allt är klart
export const KLART = 46;      // efter så här många timmar är allt köpt
export const BATAR = [['na_bat1', 0, 1, 1], ['na_bat2', 2.1, 1.5, 1.4], ['na_bat3', 7.7, 2, 1.8], ['na_bat4', 13.6, 2.6, 2.3], ['na_bat5', 25.8, 3.2, 2.8], ['na_bat6', 45.5, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, .25, 1.05, 3.2, 5.5, 10.4, 16.5, 20.55, 27.45, 34.4];      // timmar till varje område, i samma ordning som OMR
export const FORE = [175500, 29];      // xp och timmar från världarna före
