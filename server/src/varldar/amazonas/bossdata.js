// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna och tiderna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'am_kungsarapaima', namn: 'Kungsarapaiman', omraden: ['nackrossjon', 'flodmotet', 'lillalagunen'] },
  { id: 'am_storpiraiba', namn: 'Storpiraíban', omraden: ['flodmotet', 'vitafloden', 'deltat'] },
  { id: 'am_urelal', namn: 'Urelålen', omraden: ['skogen', 'svartafloden', 'flodbyn'] },
  { id: 'am_jattepiraya', namn: 'Jättepirayan', omraden: ['pirayasjon', 'forsarna', 'vitafloden'] },
];
export const AUTO = { var: 3, timmar: 1.5 };
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
  { id: 'am_eldorado', namn: 'Eldoradofisken' },
  { id: 'am_yacumama', namn: 'Yacumama' },
  { id: 'am_curupira', namn: 'Curupiran' },
  { id: 'am_iara', namn: 'Iaran' },
  { id: 'am_boto', namn: 'Botofisken' },
  { id: 'am_jaguar', namn: 'Jaguarfisken' },
  { id: 'am_morfo', namn: 'Morfofisken' },
  { id: 'am_ara', namn: 'Arafisken' },
  { id: 'am_tempel', namn: 'Tempelfisken' },
  { id: 'am_eldflugemal', namn: 'Eldflugemalen' },
];
export const SAGA = { chans: 0.01, minuter: 10 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  flodbyn: '203,171:7/5/4 173,174:4/3/5/0/7/2 151,168:2/0/3/4 182,181:4/5/3 191,170:5/7/4/3 162,175:3/4/0/2/5 138,166:2/0/3 205,186:7 181,167:5/4/7 156,187:1',
  lillalagunen: '148,257:13/9/12/15 138,255:15/13/9/12 172,241:12 121,234:10 154,207:11 176,237:12 144,253:13 140,213:14 157,257:9/12/13/15 153,213:11',
  svartafloden: '124,118:28 139,44:17 149,86:19 160,46:26 188,144:18 126,100:25 121,43:23/17 107,117:20 169,83:27 161,130:22',
  nackrossjon: '227,233:36/35/33/34 214,220:33/34/35/36 217,226:33/35/36/34 209,225:34/33/35/36 220,233:35/36/33/34 242,228:32 203,240:30 203,222:34/33/35/36 224,239:36/35/33 225,226:33/36/35/34',
  skogen: '227,66:44 239,102:38 259,86:40 208,80:37/46 257,56:43 217,102:45/41/38 243,80:40 210,62:44 200,96:39/46 226,87:42',
  vitafloden: '48,166:52 88,167:56/53/54 28,185:49/48 122,167:50 73,230:47 82,188:51 60,241:47 100,182:55/51 72,202:51 69,169:53',
  pirayasjon: '284,214:61/60/57/59/58 295,238:58/60/61 287,232:58/60/57/61 296,220:57/58/60/61 301,245:58 283,224:60/58/61/57 295,228:58/57/60/61 276,221:60/61/59/58/57 276,213:61/60/59/57/58 269,225:60',
  forsarna: '74,119:65 67,109:71/66 65,138:68 57,135:68 59,140:68 71,123:65 72,107:71/66 62,134:68 77,123:65 48,111:67',
  andersjon: '51,51:77/73/74 38,72:76/78/72/74/73 51,64:72/74/76/78 47,71:76/72/74/78 54,43:73/77/74 59,50:74/77/73 56,80:75 42,62:76 42,54:77 56,57:74/73',
  flodmotet: '291,158:82/83 273,142:83/86/84 266,163:84/86/83 300,62:80 317,149:88 296,113:87/81 248,169:84/86 229,167:85 302,84:79 301,143:88/86',
  deltat: '342,142:100/93 343,151:93/100 342,146:100/93 339,152:93/100 338,146:100/93 356,108:94/97 335,151:93/100 332,148:100/93 334,144:100/93 382,124:91',
  atlantkusten: '382,242:101/102/105 367,57:103 378,81:103/109/106/115 386,211:107/101/113 390,52:110/106 361,241:105 352,259:114/105 390,32:110 390,98:115/109/103/116 390,188:113/107/112',
};
