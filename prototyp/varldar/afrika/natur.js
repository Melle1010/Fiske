// Naturen i Afrika: vad som växer var, och färgerna på marken, vattnet och himlen. Vad fälten betyder står i varldar/LASMIG.md.
// Växterna är gjorda av natur/varldar.py. En rad i en lista är [sort, hur vanlig, minsta storlek, största, färgton].
(() => {
const STEN = [['sten1', 1, .5, 1.4], ['sten2', .8, .5, 1.4], ['sten3', .7, .5, 1.4]];
const SAVANN = [['gras1', .34, .7, 1.25], ['gras3', .20, .7, 1.3], ['gras2', .06, .6, 1.1], ['kant1', .05, .5, .9], ['torne1', .014, .5, 1], ['buske1', .012, .5, 1], ['termit1', .0035, .6, 1.1], ['aloe1', .006, .7, 1.1]];
VARLD.lagg('afrika', { natur: {
  // kronans form uppifrån: hur högt kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden)
  former: { akacia: [.86, .95], baobab: [.60, .90], mahogny: [.30, .87], jatte: [.74, .92], kokos: [.66, .92], dadel: [.62, .90], dum: [.55, .90], torne: [.25, .85], termit: [.05, .5] },
  vind: { akacia: .035, baobab: .02, mahogny: .06, jatte: .05, kokos: .14, dadel: .10, dum: .09, torne: .03, fynbos: .03, aloe: 0, papyrus: .10, nackros: 0, gras: .08, termit: 0 },
  luftiga: ['akacia1', 'akacia2', 'akacia3', 'baobab1', 'baobab2', 'jatte1', 'kokos1', 'dadel1', 'dum1'],
  // torr luft med lite damm: varmt ljus, och solnedgångar i orange
  sikt: .95, dimma: .5,
  himmel: { topp: [[.34, .57, .87], [.34, .34, .56], [.035, .065, .17]], hor: [[.90, .89, .84], [1, .62, .32], [.16, .22, .36]], under: [[.78, .74, .66], [.66, .48, .40], [.08, .11, .18]], moln: [[1, .99, .96], [1, .70, .46], [.25, .31, .45]], molnS: [[.82, .81, .82], [.66, .43, .42], [.12, .15, .26]] },
  ljus: { dag: { sol: [2.3, 2.02, 1.58], him: [.52, .59, .68], mark: [.26, .20, .11], dis: [.82, .82, .79] }, skymning: { sol: [2.4, .98, .34], dis: [.96, .58, .34] }, natt: { dis: [.14, .19, .31] } },
  farg: {
    GRAS1: [.375, .305, .130], GRAS2: [.545, .435, .185], TORRT: [.60, .385, .205], SKOG: [.30, .195, .095], SAND1: [.80, .60, .40], SAND2: [.62, .405, .255], STEN: [.55, .39, .285], MOSSA1: [.42, .35, .16], MOSSA2: [.46, .28, .17], SNO1: [.53, .595, .69], SNO2: [.66, .695, .745],
    MYR1: [.27, .30, .095], MYR2: [.40, .41, .145], GOL: [.115, .125, .085], GRUNT: [.20, .19, .09], BOTTEN: [.72, .52, .31], GENOM: [.80, .80, .56], DY: [.27, .18, .085], KORALL1: [.40, .20, .17], KORALL2: [.40, .33, .16], SANDIG: .06, REV: 0, FIN: .6,
  },
  miljoer: [
    { // savannen: högt gyllene gräs, akacior och baobab, röd jord
      tat: .20, glesa: .014, skog: [['akacia1', 1, .7, 1.1], ['akacia2', 1.1, .65, 1.1], ['akacia3', .8, .7, 1.15], ['mahogny2', .7, .5, .85], ['torne1', .7, .8, 1.3]], strand: [['akacia2', 1, .6, 1], ['akacia3', 1, .7, 1.1], ['mahogny2', .7, .5, .8], ['dum1', .5, .7, 1.05], ['buske1', .8, .7, 1.2]], glest: [['akacia1', .9, .7, 1.1], ['akacia3', 1, .7, 1.15], ['baobab1', .28, .8, 1.1], ['baobab2', .30, .8, 1.15], ['torne1', .6, .8, 1.3]],
      berg: [['torne1', 1, .6, 1], ['akacia3', .5, .5, .8]], myr: [['dum1', 1, .7, 1.05], ['mahogny2', .5, .5, .8]],
      vass: [['papyrus1', 1, .7, 1.05], ['papyrus2', .9, .7, 1.1], ['gras2', .3, 1, 1.6]], flyter: [['nackros1', 1, .7, 1.15]], vattenkant: [['papyrus2', .5, .6, .85], ['gras2', 1, .7, 1.1]], sten: STEN, stentat: .7,
      kant: [['gras2', .24, .7, 1.25], ['gras1', .14, .6, 1.1], ['gras3', .08, .7, 1.2], ['buske1', .022, .5, 1], ['torne1', .016, .5, .9], ['stock1', .005, .7, 1.05]], golv: [['gras1', .24, .7, 1.2], ['kant1', .14, .5, 1], ['gras3', .16, .7, 1.2], ['torne1', .02, .5, 1]], oppet: SAVANN, mjuk: [['papyrus2', .16, .6, 1], ['gras2', .40, .8, 1.4]], farg: {},
    },
    { // papyruskärret, Nilen och Okavango: grönt runt vattnet, papyrus och dadelpalmer
      tat: .38, glesa: .02, skog: [['mahogny2', 1, .6, 1], ['akacia2', .8, .65, 1.05], ['dum1', .8, .7, 1.1], ['dadel1', .6, .7, 1.05], ['mahogny1', .4, .6, .8]], strand: [['dadel1', 1, .65, 1.05], ['dum1', 1, .7, 1.1], ['mahogny2', .6, .5, .8], ['buske1', .8, .8, 1.3]], glest: [['dadel1', 1, .7, 1.05], ['dum1', .8, .7, 1.1], ['akacia2', .7, .7, 1], ['baobab2', .12, .8, 1.1]],
      berg: [['torne1', 1, .6, 1]], myr: [['dum1', 1, .7, 1.1], ['dadel1', .7, .7, 1]],
      vass: [['papyrus1', 1.5, .75, 1.1], ['papyrus2', .7, .7, 1.1]], flyter: [['nackros1', 1, .8, 1.25]], falt: .7, vattenkant: [['papyrus1', .8, .6, .85], ['papyrus2', 1, .6, .9]], sten: STEN, stentat: .3,
      kant: [['gras2', .34, .8, 1.35], ['papyrus2', .05, .6, .9], ['kant2', .08, .6, 1], ['buske1', .03, .6, 1.1], ['stock1', .005, .7, 1]], golv: [['kant2', .22, .6, 1.1], ['gras2', .30, .7, 1.2]], oppet: [['gras2', .34, .7, 1.25], ['gras1', .14, .6, 1.1], ['kant1', .05, .5, .9], ['buske1', .015, .5, 1]], mjuk: [['papyrus1', .10, .6, .95], ['papyrus2', .18, .6, 1], ['gras2', .30, .8, 1.4]],
      farg: { GRAS1: [.245, .275, .100], GRAS2: [.420, .400, .155], TORRT: [.56, .43, .21], SKOG: [.21, .17, .08], GRUNT: [.17, .20, .08], DY: [.21, .16, .07], BOTTEN: [.70, .55, .34] },
    },
    { // regnskogen vid Kongofloden: mörk och tät
      tat: 1.0, glesa: .05, skog: [['mahogny1', 1.2, .7, 1.1], ['mahogny2', .9, .7, 1.1], ['jatte1', .45, .75, 1.03], ['dum1', .12, .7, 1]], strand: [['mahogny2', 1.2, .6, 1], ['mahogny1', .5, .6, .85], ['buske1', .3, .8, 1.4]], glest: [['mahogny2', 1, .6, .95], ['buske1', .6, .8, 1.4], ['jatte1', .2, .7, .9]], berg: [['mahogny2', 1, .5, .8]], myr: [['mahogny2', 1, .5, .8], ['dum1', .6, .7, 1]],
      vass: [['papyrus1', 1, .7, 1.05], ['papyrus2', .5, .7, 1.05]], flyter: [['nackros1', 1, .8, 1.2]], vattenkant: [['papyrus2', 1, .6, .85], ['gras2', .6, .7, 1]], sten: STEN, stentat: .4,
      kant: [['kant2', .24, .55, 1.05], ['gras2', .18, .7, 1.1], ['buske1', .05, .6, 1.2], ['stock1', .010, .7, 1.05]], golv: [['kant2', .42, .6, 1.15], ['buske1', .04, .5, 1]], oppet: [['gras2', .30, .7, 1.2], ['kant2', .08, .5, .9]],
      farg: { GRAS1: [.165, .225, .075], GRAS2: [.300, .350, .120], TORRT: [.44, .36, .17], SKOG: [.115, .110, .055], SAND1: [.70, .50, .33], SAND2: [.52, .335, .21], MOSSA1: [.20, .26, .10], GRUNT: [.17, .12, .04], GENOM: [.86, .70, .40], BOTTEN: [.62, .43, .24], DY: [.19, .125, .055] },
    },
    { // kusten: vit sand och kokospalmer vid Zanzibar, kala berg vid Röda havet och Godahoppsudden (färre träd där terrängen är berg)
      tat: .55, glesa: .025, skog: [['kokos1', 1.4, .7, 1.1], ['mahogny2', .6, .5, .8], ['buske1', .6, .8, 1.3]], strand: [['kokos1', 1.6, .65, 1.1], ['buske1', .5, .7, 1.2]], glest: [['kokos1', 1.3, .7, 1.1], ['dadel1', .4, .7, 1], ['buske1', .5, .8, 1.3]], berg: [['fynbos1', 1, .8, 1.4], ['torne1', .5, .6, 1]], myr: [['kokos1', 1, .7, 1]],
      vass: [['gras2', 1, .9, 1.5]], flyter: [], vattenkant: [['gras3', 1, .7, 1.1]], sten: STEN.map(([s, v, a, b]) => [s, v, a, b * 1.15, [1.12, 1.18, 1.20]]), stentat: 1,
      kant: [['gras3', .10, .7, 1.2], ['gras2', .05, .6, 1], ['fynbos1', .012, .7, 1.1], ['stock1', .007, .7, 1.05]], golv: [['gras2', .20, .6, 1.1], ['kant2', .10, .5, 1], ['fynbos1', .05, .7, 1.2]], oppet: [['gras3', .22, .7, 1.2], ['gras2', .08, .6, 1.1], ['fynbos1', .05, .7, 1.25], ['aloe1', .010, .7, 1.1]], hojd: [.8, 1.15],
      farg: { GRAS1: [.345, .345, .150], GRAS2: [.500, .455, .215], TORRT: [.66, .545, .345], SKOG: [.27, .22, .11], SAND1: [.93, .865, .73], SAND2: [.80, .70, .55], STEN: [.60, .475, .375], SANDIG: .30, GRUNT: [.10, .34, .32], BOTTEN: [.90, .83, .66], GENOM: [.62, .92, .90], DY: [.40, .32, .18], REV: .5, FIN: .25 },
    },
  ],
  // områdets miljö, och hur klart vattnet är (0-1). Fyra tal: en del av en annan miljö blandas in, [miljö, klart, den andra, så mycket]
  omraden: { savannsjon: [0, .40], papyruskarret: [1, .34], viktoriasjon: [0, .55, 1, .35], nilen: [1, .30], flodhastsjon: [0, .14], okavango: [1, .72], zambezi: [0, .34, 1, .3], victoriafallen: [2, .55, 0, .4], malawisjon: [0, .92], tanganyikasjon: [0, .95, 2, .35], kongofloden: [2, .22], rodahavet: [3, 1], zanzibar: [3, .98], godahoppsudden: [3, .6] },
} });
})();
