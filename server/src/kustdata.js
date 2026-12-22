// Skapad av verktyg/kuster.mjs, ändra inte för hand. Sorterna (namn, hur vanliga de är och områdena där de är tre gånger så vanliga) och tiderna i
// ../prototyp/kuster.js, och sträckorna i ../prototyp/kustdata.js: tre punkter ute i vattnet, den mittersta är mitten. x,y i tiotal världsenheter.
export const SORTER = {
  jatte: ['Jättehålan', 10, 'storsjon', 'havet'],
  vild: ['Tångskogen', 10, 'hemsjon', 'skogstjarnen', 'myrtjarnen'],
  mork: ['Bläckviken', 8, 'myrtjarnen'],
  albino: ['Vita viken', 8, 'hemsjon'],
  silvrig: ['Silverstimmet', 8, 'skargarden'],
  flackig: ['Prickviken', 8, 'skogstjarnen'],
  glittrig: ['Glitterviken', 7, 'langsjon'],
  djuphavs: ['Djupet', 7, 'havet'],
  kristall: ['Kristallkusten', 6, 'fjallsjon'],
  frusen: ['Isviken', 6, 'fjallsjon', 'langsjon'],
  glodande: ['Mareldsviken', 5, 'skargarden'],
  spoklik: ['Spökdimman', 5, 'myrtjarnen', 'skogstjarnen'],
  regnbage: ['Regnbågsviken', 4, 'storsjon'],
  uraldrig: ['Runviken', 4, 'langsjon'],
  manfisk: ['Månviken', 3, 'fjallsjon'],
  stormfodd: ['Stormviken', 3, 'havet', 'skargarden'],
  mytisk: ['Trollvirveln', 2],
  kunglig: ['Kungsviken', 1],
};
export const TIDER = {"PASS":1060,"LIV":[360,540],"FANGSTER":[3,6],"SAMTIDIGT":{"hemsjon":1,"skogstjarnen":1,"storsjon":2,"myrtjarnen":1,"langsjon":2,"fjallsjon":1,"skargarden":1,"havet":2}};
export const STRACKOR = {
  hemsjon: ['517,1705 607,1723 657,1753', '716,1727 795,1687 850,1669', '498,1562 486,1654 481,1703', '535,1458 505,1503 497,1566', '787,1405 724,1404 650,1410', '475,1685 496,1704 567,1702', '636,1747 686,1747 745,1705', '845,1673 876,1628 916,1578'],
  skogstjarnen: ['475,1005 548,997 562,953', '554,931 527,886 497,857', '305,994 358,1000 447,1056', '281,908 286,948 297,984', '397,864 335,881 291,897'],
  storsjon: ['1176,1520 1233,1508 1291,1483', '1696,1439 1645,1373 1715,1312', '1062,1134 991,1171 926,1202', '1830,973 1761,965 1701,949', '1403,970 1354,975 1293,979', '1601,964 1519,991 1445,971', '1295,1273 1224,1240 1208,1160', '1136,971 1116,1021 1089,1107', '920,1205 864,1250 861,1296', '1821,1126 1853,1059 1875,1012', '1538,1483 1600,1498 1657,1474', '1735,1305 1811,1277 1866,1258'],
  myrtjarnen: ['1391,1899 1449,1928 1490,1967', '1569,1984 1631,1975 1655,1921', '1399,1820 1346,1861 1365,1889', '1463,1940 1517,1984 1592,1984', '1641,1956 1665,1904 1608,1887', '1457,1780 1414,1809 1366,1840'],
  langsjon: ['1713,667 1781,681 1834,682', '1708,552 1639,527 1595,472', '1239,421 1154,414 1066,402', '1455,430 1389,425 1325,424', '1305,629 1364,632 1419,632', '1816,607 1771,580 1727,559', '1493,633 1566,630 1649,630', '1584,464 1523,441 1455,430', '1066,401 1013,385 970,382', '872,497 943,512 1021,537'],
  fjallsjon: ['502,420 552,433 627,416', '689,272 667,231 622,191', '386,319 462,364 503,421', '382,286 358,301 394,322'],
  skargarden: ['2151,1314 2198,1293 2270,1277', '2295,1260 2360,1257 2428,1280', '2362,1204 2287,1209 2218,1205', '2485,1245 2430,1154 2463,1072', '2537,1267 2537,1255 2505,1246', '2212,1205 2185,1235 2098,1240', '2374,968 2361,992 2377,995', '2449,1058 2397,1099 2370,1200'],
  havet: ['2973,1942 2963,2012 2871,2019', '2937,764 2985,829 2943,885', '2885,1870 2882,1818 2956,1773', '2941,1769 3027,1782 3042,1882'],
};
