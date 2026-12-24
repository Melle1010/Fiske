// Skapad av verktyg/takt.mjs, ändra inte för hand. Kör node verktyg/varld.mjs urtiden. Hur långt en vanlig spelare har kommit efter så här många timmar i världen, och kartans storlek.
export const B = 64000, H = 44800;      // världsenheter
export const OMR = ['ormbunkssjon', 'kottepalmsviken', 'koltrasket', 'langhalsfloden', 'flygodlelagunen', 'rodaklyftan', 'kalklagunen', 'spinosaurusfloden', 'tyrannosjon', 'trilobitrevet', 'saltoknen', 'fiskodlebukten', 'vulkanhavet', 'pansarhavet', 'kritahavet', 'megalodonhavet', 'meteorkratern'];
export const XP = [[0, 0], [.5, 2300], [1, 4000], [2, 7600], [3, 11300], [5, 18900], [7, 25900], [9, 33400], [11, 40800], [13, 48000], [15, 55700], [17, 64500], [20, 76000], [23, 87300], [26, 98400], [29, 109400], [33, 124800], [37, 141100], [42, 162700], [47, 184400], [53, 209400], [60, 240100], [68, 275600], [77, 317500], [87, 367300], [98, 427500], [110, 493000], [125, 575600], [140, 664200], [160, 786600]];      // timmar, xp
export const XP_SEN = 5900;      // per timme när allt är klart
export const KLART = 164;      // efter så här många timmar är allt köpt
export const BATAR = [['ur_bat1', 0, 1, 1], ['ur_bat2', 8.75, 1.28, 1.22], ['ur_bat3', 12.6, 1.56, 1.44], ['ur_bat4', 27.2, 1.83, 1.67], ['ur_bat5', 50.85, 2.13, 1.91], ['ur_bat6', 72.3, 2.47, 2.19], ['ur_bat7', 80.5, 2.8, 2.47], ['ur_bat8', 100.75, 3.13, 2.74], ['ur_bat9', 119.2, 3.56, 3.07], ['ur_bat10', 122.2, 4, 3.4]];      // id, timmar, fart, broms
export const OPPNA = [0, 3.35, 15.15, 33.85, 38.9, 56.85, 77.5, 87.75, 96.3, 112.7, 130.9, 141.05, 146.7, 154.2, 157.2, 160.2, 163.2];      // timmar till varje område, i samma ordning som OMR
export const FORE = [1948200, 364];      // xp och timmar från världarna före
