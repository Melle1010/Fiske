// Skapad av server/verktyg/bossar.mjs, ändra inte för hand. Var bossarna kan vara i varje område (boss.js), x,y i hundratal världsenheter.
window.BOSSPLATSER = {
  hemsjon: '64,162 58,147 79,147 55,163 83,165 88,155 65,171 88,146 73,164 69,144',
  skogstjarnen: '49,95 31,92 38,97 35,91 46,98 32,97 52,93 54,97 50,89 35,95',
  storsjon: '139,105 106,135 175,126 153,140 131,138 110,115 183,100 161,99 153,120 119,97',
  myrtjarnen: '161,194 138,187 145,189 159,191 143,183 147,182 157,194 142,187',
  langsjon: '151,60 124,61 101,42 130,45 143,46 175,60 86,45 117,47 137,60 157,49',
  fjallsjon: '51,38 61,26 58,40 72,38 65,27 76,37 68,39 55,36 69,35 54,41',
  skargarden: '223,124 240,121 252,102 248,103 219,126 268,88 216,129 227,124',
  havet: '292,69 294,129 287,104 291,142 291,168 290,116 290,155 286,180 282,70 294,93',
};
if (window.VARLD && window.VARLD.data.bossplatser) window.BOSSPLATSER = window.VARLD.data.bossplatser;      // en annan värld (varld.js)
