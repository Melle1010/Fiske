// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs urtiden. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 64000, H = 44800;      // världsenheter
export const OMR = ['ormbunkssjon', 'kottepalmsviken', 'koltrasket', 'langhalsfloden', 'flygodlelagunen', 'rodaklyftan', 'kalklagunen', 'spinosaurusfloden', 'tyrannosjon', 'trilobitrevet', 'saltoknen', 'fiskodlebukten', 'vulkanhavet', 'pansarhavet', 'kritahavet', 'megalodonhavet', 'meteorkratern'];
export const XP = [[0, 0], [.5, 2500], [1, 4200], [2, 7700], [3, 11300], [5, 19300], [7, 26400], [9, 33600], [11, 40500], [13, 47600], [15, 55700], [17, 64600], [20, 75600], [23, 87400], [26, 98600], [29, 110100], [33, 125800], [37, 141400], [42, 163100], [47, 184300], [53, 208500], [60, 239900], [68, 275300], [77, 317200], [87, 366800], [98, 424500], [110, 488300], [125, 574200], [140, 658500], [160, 780500]];      // timmar, xp
export const XP_SEN = 5800;      // per timme när allt är klart
export const KLART = 165;      // efter så här många timmar är allt köpt
export const BATAR = [['ur_bat1', 0, 1, 1], ['ur_bat2', 9.25, 1.28, 1.22], ['ur_bat3', 12.45, 1.56, 1.44], ['ur_bat4', 23.2, 1.83, 1.67], ['ur_bat5', 47.35, 2.13, 1.91], ['ur_bat6', 69.05, 2.47, 2.19], ['ur_bat7', 81.6, 2.8, 2.47], ['ur_bat8', 103.3, 3.13, 2.74], ['ur_bat9', 125.15, 3.56, 3.07], ['ur_bat10', 128.15, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, 3.5, 14.55, 31.25, 38.05, 55.15, 75.9, 91.7, 100.4, 116.35, 134.45, 141.2, 145.45, 155.35, 158.35, 161.35, 164.35];      // timmar till varje område, i samma ordning som OMR
export const FORE = [1948200, 364];      // xp och timmar från världarna före
