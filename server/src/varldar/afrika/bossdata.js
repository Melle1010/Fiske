// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna och tiderna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'af_jattenilabborre', namn: 'Jättenilabborren', omraden: ['viktoriasjon', 'nilen', 'flodhastsjon'] },
  { id: 'af_isgoliaten', namn: 'Isgoliaten', omraden: ['kongofloden'] },
  { id: 'af_askmalen', namn: 'Åskmalen', omraden: ['nilen', 'flodhastsjon'] },
  { id: 'af_urvundun', namn: 'Urvundun', omraden: ['zambezi', 'kongofloden'] },
];
export const AUTO = { var: 3, timmar: 1.5 };
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
  { id: 'af_mokele', namn: 'Mokele-mbembe' },
  { id: 'af_inkanyamba', namn: 'Inkanyamba' },
  { id: 'af_grootslang', namn: 'Grootslang' },
  { id: 'af_faraofisken', namn: 'Faraofisken' },
  { id: 'af_lejonkarpen', namn: 'Lejonkarpen' },
  { id: 'af_flamingofisken', namn: 'Flamingofisken' },
  { id: 'af_baobabmalen', namn: 'Baobabmalen' },
  { id: 'af_lavafisken', namn: 'Lavafisken' },
  { id: 'af_maskdansaren', namn: 'Maskdansaren' },
  { id: 'af_anansi', namn: 'Anansi' },
];
export const SAGA = { chans: 0.01, minuter: 10 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  savannsjon: '215,130:0/2 231,121:3/4 228,132:2/4/0 212,153:1 206,145:1/0 235,130:4/2/3/0 209,139:0 242,131:2/0 221,133:2/0/6/4 209,122:6',
  papyruskarret: '152,102:10 140,87:13/8 157,126:12 169,90:9 146,90:13/8 136,122:14/11 130,118:14/11 158,105:10 151,85:8/13 143,123:14',
  viktoriasjon: '284,141:25/18/20 295,121:16/22/21/24/23/25 305,110:23/19/16/24 314,119:19/23/21 298,138:25/22/16/20/21 274,150:20/18/25 274,133:20/17/18 283,124:24/16/22 288,109:21/19 263,127:17',
  nilen: '261,78:35/26 231,37:27/29 210,72:32 305,63:31 198,59:32 327,85:30 295,40:36 287,57:37 320,42:34 205,43:32',
  flodhastsjon: '204,185:40/41/42/39/44 191,188:42/40/41 199,193:42/41/40/39 221,189:39/41/40/42 211,191:41/40/39/42 196,182:40/42/41/44/39 212,183:40/41/39/42 183,196:44 210,169:43 230,189:39',
  okavango: '116,245:50/47 126,241:53 96,221:54 100,212:52/54/49 154,226:45 115,228:46 139,209:51/48 108,245:50 131,209:48 133,238:53',
  zambezi: '249,239:60 243,229:59 193,246:57 260,236:60/56 185,245:57 239,207:62 224,229:55 243,236:60 258,213:62 245,210:62',
  victoriafallen: '283,247:69/68/63/67 294,258:70/63/64 320,240:65 281,228:67/69/68 280,241:69/67/68/63 299,264:64/70/63 309,245:66 284,234:67/69/68 302,258:64 326,243:65',
  malawisjon: '373,221:73/72/78/79/75 353,193:75/71/79 345,169:74/76 355,208:79/78/75/73/71/72 355,178:74/71 366,207:78/79/73 360,253:77 374,234:72/78 339,186:76 362,217:79/73/78/72/75',
  tanganyikasjon: '299,193:85/81 301,197:85/81 311,194:85/84 315,194:85/84 287,174:82 307,194:85/84 303,193:85/84 287,193:84',
  kongofloden: '46,36:92/88 113,149:94 55,102:86 152,46:90 100,85:91 81,157:93 58,135:97 45,180:87 94,141:94 67,79:99',
  rodahavet: '370,31:106/108/110 375,66:107 444,106:111/109 400,91:103/114 353,47:113 416,97:114 350,27:110/104 385,81:103 438,86:105 385,50:106',
  zanzibar: '444,136:115/120 438,191:127/116 443,224:122/118 425,200:116 410,194:125 426,239:122/118 411,238:122/118 434,172:120 442,156:120 446,240:118/122',
  godahoppsudden: '81,292:142 116,300:142 437,301:134 421,251:137 26,283:139/131/132/138 189,299:143/136 392,300:133 26,249:141/138/132 60,297:139 303,301:135',
};
