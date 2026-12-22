// Skapad av verktyg/bossar.mjs, ändra inte för hand. Bossarna och tiderna i ../prototyp/boss.js: id, namn och områdena där den kan dyka upp.
export const BOSSAR = [
  { id: 'storgadda', namn: 'Storgäddan', omraden: ['hemsjon', 'skogstjarnen', 'skargarden'] },
  { id: 'jattemal', namn: 'Jättemalen', omraden: ['storsjon', 'hemsjon', 'myrtjarnen'] },
  { id: 'urstor', namn: 'Urstören', omraden: ['langsjon', 'fjallsjon', 'havet'] },
];
export const AUTO = { var: 3, timmar: 1.5 };
// Ställena i varje område: x,y i hundratal världsenheter, och efter kolonet numren på bottarnas fiskeställen (rutter.js) som det går att åka
// rakt från, det närmaste först
export const STALLEN = {
  hemsjon: '64,162:3/9/8/5/4/7 58,147:7/1/4 79,147:0/6/2/11/10/1 55,163:4/8/9/3/7/5 83,165:5/10/3/8/4 88,155:10/2/11/0/6 65,171:8/3/5/9/4/7 88,146:11/2/0/10/6/1 73,164:5/3/9/8/4/7 69,144:1/6/0/2/11/10',
  skogstjarnen: '49,95:16/13 31,92:12/14/15/16 38,97:15 35,91:14/15/12 46,98:16 32,97:12/15/14/16 52,93:13/16 54,97:13/16/15/12 50,89:13 35,95:15/12/14/16',
  storsjon: '139,105:22/20 106,135:23/27/25/30/17/19 175,126:32/29/26/21/18 153,140:19 131,138:24/19/25/27 110,115:17/30/31/23/27/25 183,100:21 161,99:26 153,120:32 119,97:31/20/17/23',
  myrtjarnen: '161,194:37/35/33 138,187:34/36 145,189:34 159,191:35/37/33 143,183:36/34 147,182:36/34 157,194:37/35/33 142,187:34/36/33',
  langsjon: '151,60:39/42 124,61:45/38 101,42:46/44/43/41 130,45:47/38 143,46:38/47 175,60:40 86,45:41/44/43/46 117,47:46/45 137,60:42/47/45 157,49:39/38',
  fjallsjon: '51,38 61,26 58,40 72,38 65,27 76,37 68,39 55,36 69,35 54,41',
  skargarden: '223,124 240,121 252,102 248,103 219,126 268,88 216,129 227,124',
  havet: '292,69 294,129 287,104 291,142 291,168 290,116 290,155 286,180 279,76 294,93',
};
