// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna och tiderna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'storgadda', namn: 'Storgäddan', omraden: ['hemsjon', 'skogstjarnen', 'skargarden'] },
  { id: 'jattemal', namn: 'Jättemalen', omraden: ['storsjon', 'hemsjon', 'myrtjarnen'] },
  { id: 'urstor', namn: 'Urstören', omraden: ['langsjon', 'fjallsjon', 'havet'] },
];
export const AUTO = { var: 3, timmar: 1.5 };
// Sagofiskarna (../prototyp/saga.js) kan också vara boss: chansen varje hel timme, och hur länge den är kvar
export const SAGOR = [
  { id: 'drakgaddan', namn: 'Drakgäddan' },
  { id: 'enhorningslaxen', namn: 'Enhörningslaxen' },
  { id: 'fenixfisken', namn: 'Fenixfisken' },
  { id: 'isdrottningen', namn: 'Isdrottningen' },
  { id: 'mankarpen', namn: 'Månkarpen' },
  { id: 'trollmalen', namn: 'Trollmalen' },
  { id: 'nackrosfisken', namn: 'Näckrosfisken' },
  { id: 'askhajen', namn: 'Åskhajen' },
  { id: 'sjokungen', namn: 'Sjökungen' },
  { id: 'storsjoodjuret', namn: 'Storsjöodjuret' },
];
export const SAGA = { chans: 0.01, minuter: 10 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  hemsjon: '64,162:3/9/8/5/4/7 58,147:7/1/4 79,147:0/6/2/11/10/1 55,163:4/8/9/3/7/5 83,165:5/10/3/8/4 88,155:10/2/11/0/6 65,171:8/3/5/9/4/7 88,146:11/2/0/10/6/1 73,164:5/3/9/8/4/7 69,144:1/6/0/2/11/10',
  skogstjarnen: '49,95:16/13 31,92:12/14/15/16 38,97:15 35,91:14/15/12 46,98:16 32,97:12/15/14/16 52,93:13/16 54,97:13/16/15/12 50,89:13 35,95:15/12/14/16',
  storsjon: '139,105:22/20 106,135:23/27/25/30/17/19 175,126:32/29/26/21/18 153,140:19 131,138:24/19/25/27 110,115:17/30/31/23/27/25 183,100:21 161,99:26 153,120:32 119,97:31/20/17/23',
  myrtjarnen: '161,194:37/35/33 138,187:34/36 145,189:34 159,191:35/37/33 143,183:36/34 147,182:36/34 157,194:37/35/33 142,187:34/36/33',
  langsjon: '151,60:39/42 124,61:45/38 101,42:46/44/43/41 130,45:47/38 143,46:38/47 175,60:40 86,45:41/44/43/46 117,47:46/45 137,60:42/47/45 157,49:39/38',
  fjallsjon: '51,38:50/55 61,26:53/48 58,40:55/50 72,38:51/52/55 65,27:53/51/48 76,37:52/51/55 68,39:51/52/55 55,36:50/55 69,35:51 54,41:55/50',
  skargarden: '223,124:62/60/68 240,121 252,102:58 248,103:67/58 219,126 268,88:57 216,129:60 227,124:62/68/60',
  havet: '292,69:75/73 294,129:74/71/72/78 287,104:72/79/71/73/74 291,142:74/76/80/72 291,168:76/80/74 290,116:72/71/74/79 290,155:76/74/80 286,180 279,76:75 294,93:73',
};
