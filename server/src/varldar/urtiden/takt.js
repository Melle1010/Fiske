// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs urtiden. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 64000, H = 44800;      // världsenheter
export const OMR = ['ormbunkssjon', 'kottepalmsviken', 'koltrasket', 'langhalsfloden', 'flygodlelagunen', 'rodaklyftan', 'kalklagunen', 'spinosaurusfloden', 'tyrannosjon', 'trilobitrevet', 'saltoknen', 'fiskodlebukten', 'vulkanhavet', 'pansarhavet', 'kritahavet', 'megalodonhavet', 'meteorkratern'];
export const XP = [[0, 0], [.5, 2300], [1, 4100], [2, 7500], [3, 10900], [5, 19000], [7, 26000], [9, 33100], [11, 40800], [13, 48100], [15, 56500], [17, 64500], [20, 75300], [23, 86000], [26, 97600], [29, 108600], [33, 123400], [37, 140200], [42, 161300], [47, 182800], [53, 207700], [60, 240800], [68, 275700], [77, 317300], [87, 368300], [98, 426400], [110, 491800], [125, 576500], [140, 659400], [160, 784500]];      // timmar, xp
export const XP_SEN = 5900;      // per timme när allt är klart
export const KLART = 165;      // efter så här många timmar är allt köpt
export const BATAR = [['ur_bat1', 0, 1, 1], ['ur_bat2', 9.55, 1.28, 1.22], ['ur_bat3', 13, 1.56, 1.44], ['ur_bat4', 25.85, 1.83, 1.67], ['ur_bat5', 47.25, 2.13, 1.91], ['ur_bat6', 70.35, 2.47, 2.19], ['ur_bat7', 84.25, 2.8, 2.47], ['ur_bat8', 100.5, 3.13, 2.74], ['ur_bat9', 127.3, 3.56, 3.07], ['ur_bat10', 130.3, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, 3.85, 14.55, 33.9, 40.45, 55.05, 78.75, 90.95, 98.35, 112.25, 133.35, 141.35, 145.9, 155.35, 158.35, 161.35, 164.35];      // timmar till varje område, i samma ordning som OMR
export const FORE = [1948200, 364];      // xp och timmar från världarna före
