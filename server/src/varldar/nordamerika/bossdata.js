// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna och tiderna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'na_vitajatten', namn: 'Vita jätten', omraden: ['laxfloden', 'klippigabergen', 'fallen'] },
  { id: 'na_jattemaskan', namn: 'Jättemaskalungen', omraden: ['storasjoarna', 'lonnsjon', 'fallen'] },
  { id: 'na_alligatorjatten', namn: 'Alligatorjätten', omraden: ['mississippi', 'trasket', 'baverdammen'] },
  { id: 'na_jatteharven', namn: 'Jätteharven', omraden: ['golfen', 'floridakusten'] },
];
export const AUTO = { var: 3, timmar: 1.5 };
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
  { id: 'na_lonnfenan', namn: 'Lönnfenan' },
  { id: 'na_palsoringen', namn: 'Pälsöringen' },
  { id: 'na_guldgravaren', namn: 'Guldgrävaren' },
  { id: 'na_bergavaktaren', namn: 'Bergaväktaren' },
  { id: 'na_alligatordraken', namn: 'Alligatordraken' },
  { id: 'na_fallensande', namn: 'Fallens ande' },
  { id: 'na_orkanhajen', namn: 'Orkanhajen' },
  { id: 'na_kaktusfisken', namn: 'Kaktusfisken' },
  { id: 'na_hjulbatsmalen', namn: 'Hjulbåtsmalen' },
  { id: 'na_ornlaxen', namn: 'Örnlaxen' },
];
export const SAGA = { chans: 0.01, minuter: 10 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  lonnsjon: '122,127:8/1 143,117:1/0 172,101:4 116,120:8/1 153,124:3 149,110:1 166,122:7 119,109:5 135,104:6 134,120:1',
  baverdammen: '96,158:11 82,145:9/14/12 76,150:12/14/9 76,146:12/14/9 80,148:9/12/14 97,154:13/11 112,164:10 101,155:11/13 78,143:14/12/9 116,164:10',
  storasjoarna: '264,78:28 213,47:27 177,51:15/24/25 289,122:20/21/22 278,100:16/21 294,73:16 313,116:21 197,59:25/27 243,59:17 194,38:26/24/15',
  fallen: '339,88:29/31/35 334,91:31/29/35 341,85:29/35/31 319,80:33/36 332,88:31 336,86:31/29/34 336,94:31/29/34/35 322,78:33/36 322,82:33/36',
  klippigabergen: '75,98:41/40 61,84:40/41 80,67:38 73,90:41 68,76:40 66,104:41 64,90:40/41 74,40:43 86,64:38 63,111:41',
  laxfloden: '50,162:50/48 42,175:45/52 39,217:51/49 46,142:53/48 40,208:51/49 28,221:49/51 55,184:52 50,132:53 45,154:50/48 39,184:45',
  mississippi: '152,159:57/56 197,159:62/61 170,151:56 247,154:60 144,160:57 218,136:58 208,137:58 200,134:58 230,134:55 160,156:57',
  trasket: '246,201:64 179,202:66/68/70 226,184:65/69 204,202:67 183,196:66/70 228,190:65 173,203:68 187,189:70/66 252,198:64 225,178:65/69',
  floridakusten: '335,207:76/73/84/82 280,223:77/85/83/75 301,226:85/77 324,220:73 282,185:71 342,189:78/76/81/79 272,206:71/77/75 263,225:83/75/77/71 342,225:86/82/84/72 335,173:78',
  golfen: '120,206:88/97/87/100/98/94 205,226:95/91/93/92 145,204:98/88/97 142,221:87/99/88/92 117,225:94/88/87 104,213:100/88/97 159,225:96/92/87 131,193:98/88/87 177,226:92 222,226:93/95/90/91',
};
