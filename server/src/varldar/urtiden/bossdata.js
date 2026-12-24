// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'ur_urhajen', namn: 'Urhajen', omraden: ['megalodonhavet', 'kritahavet', 'meteorkratern'] },
  { id: 'ur_flodkungen', namn: 'Flodkungen', omraden: ['spinosaurusfloden', 'ormbunkssjon', 'koltrasket', 'langhalsfloden', 'tyrannosjon'] },
  { id: 'ur_pansarkungen', namn: 'Pansarkungen', omraden: ['pansarhavet', 'trilobitrevet', 'saltoknen', 'vulkanhavet'] },
  { id: 'ur_djupskracken', namn: 'Djupskräcken', omraden: ['fiskodlebukten', 'kalklagunen', 'flygodlelagunen', 'vulkanhavet'] },
  { id: 'ur_kritakungen', namn: 'Kritakungen', omraden: ['kritahavet', 'megalodonhavet', 'meteorkratern', 'kalklagunen'] },
];
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
  { id: 'ur_tyrannofisken', namn: 'Tyrannofisken' },
  { id: 'ur_trehornsfisken', namn: 'Trehornsfisken' },
  { id: 'ur_stegofisken', namn: 'Taggryggen' },
  { id: 'ur_mammutfisken', namn: 'Mammutfisken' },
  { id: 'ur_barnstensfisken', namn: 'Bärnstensfisken' },
  { id: 'ur_fossilkungen', namn: 'Fossilkungen' },
  { id: 'ur_ammonitdrottningen', namn: 'Ammonitdrottningen' },
  { id: 'ur_magmaodlan', namn: 'Magmaödlan' },
  { id: 'ur_tidsalen', namn: 'Tidsålen' },
  { id: 'ur_meteorfisken', namn: 'Meteorfisken' },
];
export const SAGA = { chans: 0.01, minuter: 10 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  ormbunkssjon: '82,217:9/10/1/11/4/3 123,202:7 77,235:1/5/11/0/2 96,249:2/3 102,210:8/6/11/3 88,194:8/6 59,240:0/5/1/11 99,228:11/3/1/2/9/8 65,222:9/4/10/0/5 139,208:7',
  kottepalmsviken: '102,314:17/16 84,309:12/16/17 117,303:21/20/18 99,290:14 55,309:22 91,277:15/14 118,286:18/20/21 57,326:22 80,335:13/19 80,295:12/16',
  koltrasket: '97,406:29 70,380:26/24/25 121,383:27 41,412:32/34 72,411:31/23 73,390:24 79,382:25/24/26 79,353:30 49,397:33 97,397:29',
  langhalsfloden: '174,196:35/45 213,231:42 242,227:44 155,205:35/45 212,185:41/40/35 191,219:37/38/43 232,205:39/36/41 191,183:40/35/43/41 196,242:42 200,201:43/40/36',
  flygodlelagunen: '285,245:51/47/49/50/54 283,219:46/53 288,189:53 266,267:54/48/51 302,235:52 283,269:50/49/48/51 274,231:47 280,202:53/46 258,230:47 298,221:55',
  rodaklyftan: '115,104:56/58 78,67:63/62/64 83,167:60 49,51:57/67 74,47:62/63 53,128:61 98,118:58 99,70:66 77,109:65 117,82:56',
  kalklagunen: '343,197:81 391,254:72 402,210:69/78/79/73/83 320,234:77/75 351,246:82 358,222:81/72/83/75/73 382,189:79/69 392,229:73/83/69/79 341,264:70/74/82/76 397,274:80',
  spinosaurusfloden: '160,107:86/95/92 219,70:85/87 165,76:92 245,65:87/85/96/93 180,136:91/84 238,95:96/87 200,56:93 220,44:88 266,101:89 187,77:90',
  tyrannosjon: '224,330:104 235,298:101/100/105/103 156,307:112/110 207,296:103/106/105 184,297:106/107/112 229,278:105/100 165,332:99 203,318:102/106 198,268:111 192,338:108',
  trilobitrevet: '397,325:117 334,341:114 328,402:125 358,406:118/123 378,408:118 359,314:124 316,384:119 386,370:113/126/127 357,347:115/120 325,309:128',
  saltoknen: '198,405:137/130 273,394:138/134/132 287,382:132/138/134/139 269,410:133/139/136/135 243,397:129/134 214,408:130/137 257,392:134/129 253,409:135/133 273,377:138 286,402:138/132',
  fiskodlebukten: '328,47:148/154 369,69:152/143/146 399,116:147/155/150 344,134:153/156 373,44:143/144/145/142 338,109:153/154 343,62:154 365,153:156/151/141 395,70:146/143/155 347,30:144',
  vulkanhavet: '455,130:168 461,172:165 478,129:172/159 442,111:160/168/166 426,90:164/167 468,109:161 482,63:170 449,62:169 493,152:171 473,44:170',
  pansarhavet: '475,330:182/183 427,398:176/178/174 414,304:180 498,337:183/184/187 482,364:187/186 444,318:181/188 494,386:186/187/175 432,344:177/185/181/174 457,374:178/185/186 512,310:184',
  kritahavet: '515,200:198/189 469,184:199 468,253:195/194/201/203/192 511,274:191 441,243:192/203/194/190 428,273:190 459,279:194 488,276:201/191/195 446,189:199/193/197 426,190:199/197/193',
  megalodonhavet: '599,205:214/217 610,375:207 557,305:213 542,287:213 606,277:206/216/219 588,371:209 604,413:207/215/220 541,217:218 567,350:211 586,263:210/219',
  meteorkratern: '563,138:232 526,112:231/235/230/226/222 564,161:229/232 583,71:224/221 558,66:228/234/224/222 543,132:235/230/231 528,83:222/226/228/234/231 583,110:223 594,139:232/225/223 607,118:225/223/232',
};
