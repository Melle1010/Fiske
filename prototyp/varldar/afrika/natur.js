// Naturen i Afrika: vad som växer var, och färgerna på marken, vattnet och himlen. Vad fälten betyder står i varldar/LASMIG.md.
// Växterna är gjorda av natur/varldar.py. En rad i en lista är [sort, hur vanlig, minsta storlek, största, färgton].
(() => {
const STEN = [['sten1', 1, .5, 1.4], ['sten2', .8, .5, 1.4], ['sten3', .7, .5, 1.4]];
const TORR = [1.12, .98, .80];      // savannens lövträd är lite torrare i färgen än regnskogens
const SAVANN = [['gras1', .34, .7, 1.25], ['gras3', .24, .7, 1.3], ['gras2', .05, .6, 1.1], ['kant1', .05, .5, .9], ['torne1', .014, .5, 1], ['buske1', .012, .5, 1], ['termit1', .0035, .6, 1.1], ['aloe1', .006, .7, 1.1]];
VARLD.lagg('afrika', { natur: {
  // kronans form uppifrån: hur högt kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden)
  former: { akacia: [.86, .95, .4], baobab: [.60, .90, .6], mahogny: [.30, .87], jatte: [.74, .92], kokos: [.66, .92], dadel: [.62, .90], dum: [.55, .90], torne: [.25, .85, .6], termit: [.05, .5] },
  vind: { akacia: .035, baobab: .02, mahogny: .06, jatte: .05, kokos: .14, dadel: .10, dum: .09, torne: .03, fynbos: .03, aloe: 0, papyrus: .10, nackros: 0, gras: .08, termit: 0 },
  luftiga: ['akacia1', 'akacia2', 'akacia3', 'baobab1', 'baobab2', 'jatte1', 'kokos1', 'dadel1', 'dum1'],
  // torr luft med lite damm: varmt ljus, och solnedgångar i orange
  sikt: .95, dimma: .5,
  himmel: { topp: [[.34, .57, .87], [.34, .34, .56], [.035, .065, .17]], hor: [[.90, .89, .84], [1, .62, .32], [.16, .22, .36]], under: [[.78, .74, .66], [.66, .48, .40], [.08, .11, .18]], moln: [[1, .99, .96], [1, .70, .46], [.25, .31, .45]], molnS: [[.82, .81, .82], [.66, .43, .42], [.12, .15, .26]] },
  ljus: { dag: { sol: [2.2, 2.02, 1.74], him: [.52, .59, .68], mark: [.26, .20, .11], dis: [.82, .82, .79] }, skymning: { sol: [2.4, .98, .34], dis: [.96, .58, .34] }, natt: { dis: [.14, .19, .31] } },
  farg: {
    GRAS1: [.415, .332, .185], GRAS2: [.600, .483, .298], TORRT: [.60, .395, .225], SKOG: [.30, .195, .095], SAND1: [.80, .60, .40], SAND2: [.62, .405, .255], STEN: [.55, .39, .285], MOSSA1: [.42, .35, .16], MOSSA2: [.46, .28, .17], OKEN1: [.66, .490, .300], OKEN2: [.80, .635, .420], SNO1: [.53, .595, .69], SNO2: [.66, .695, .745],
    MYR1: [.27, .30, .095], MYR2: [.40, .41, .145], GOL: [.115, .125, .085], GRUNT: [.20, .19, .09], BOTTEN: [.72, .52, .31], GENOM: [.80, .80, .56], DY: [.27, .18, .085], KORALL1: [.40, .20, .17], KORALL2: [.40, .33, .16], SANDIG: .06, REV: 0, FIN: .6,
  },
  miljoer: [
    { // savannen: högt gyllene gräs, akacior och baobab, röd jord
      tat: .34, glesa: .055, skog: [['akacia1', 1.3, .7, 1.1], ['akacia2', 1.3, .65, 1.1], ['akacia3', .9, .7, 1.15], ['mahogny2', .4, .5, .8, TORR], ['torne1', .7, .8, 1.3]], strand: [['akacia2', 1.2, .6, 1], ['akacia3', 1, .7, 1.1], ['mahogny2', .5, .5, .8, TORR], ['dum1', .5, .7, 1.05], ['buske1', .8, .7, 1.2]], glest: [['akacia1', .9, .7, 1.1], ['akacia3', 1, .7, 1.15], ['baobab1', .28, .8, 1.1], ['baobab2', .30, .8, 1.15], ['torne1', .6, .8, 1.3]],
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
    { // den torra kusten: sand och kala berg vid Röda havet, låga buskar med blommor vid Godahoppsudden, kokospalmer och vit sand vid Zanzibar (de står i omraden)
      tat: .16, glesa: .006, skog: [['dadel1', 1, .65, 1], ['torne1', 1, .7, 1.1]], strand: [['dadel1', 1, .65, 1.05], ['dum1', .4, .7, 1], ['torne1', .5, .7, 1.1]], glest: [['torne1', 1, .7, 1.1], ['dadel1', .8, .6, 1]], berg: [['torne1', 1, .5, .9]], myr: [['dadel1', 1, .7, 1]],
      vass: [['gras2', 1, .9, 1.5]], flyter: [], vattenkant: [['gras3', 1, .7, 1.1]], sten: STEN.map(([s, v, a, b]) => [s, v, a, b * 1.15, [1.12, 1.18, 1.20]]), stentat: 1,
      kant: [['gras3', .06, .6, 1.1], ['torne1', .008, .5, .9], ['stock1', .006, .7, 1.05]], golv: [['gras3', .16, .6, 1.1], ['torne1', .03, .5, 1]], oppet: [['gras3', .12, .6, 1.1], ['gras1', .05, .5, 1], ['torne1', .010, .5, .9]], hojd: [.8, 1.15],
      farg: { GRAS1: [.485, .400, .250], GRAS2: [.660, .555, .370], TORRT: [.70, .540, .360], SKOG: [.38, .29, .16], SAND1: [.93, .855, .72], SAND2: [.80, .69, .53], STEN: [.62, .470, .370], SNO1: [.52, .390, .300], SNO2: [.66, .505, .390], SNO3: [.62, .470, .365], SANDIG: .22, GRUNT: [.10, .34, .32], BOTTEN: [.90, .83, .66], GENOM: [.62, .92, .90], DY: [.40, .32, .18], REV: .8, FIN: .25 },
    },
  ],
  // områdets miljö, och hur klart vattnet är (0-1). Fyra tal: en del av en annan miljö blandas in, [miljö, klart, den andra, så mycket]. Sist: det som är eget för just det området
  omraden: { savannsjon: [0, .40], papyruskarret: [1, .34], viktoriasjon: [0, .55, 1, .35], nilen: [1, .30, 3, .25], flodhastsjon: [0, .14], okavango: [1, .72], zambezi: [0, .34, 1, .3], victoriafallen: [2, .55, 0, .4], malawisjon: [0, .64], tanganyikasjon: [0, .60, 2, .25], kongofloden: [2, .22], rodahavet: [3, 1], 
    zanzibar: [3, .98, 2, .22, { tat: .8, glesa: .03, skog: [['kokos1', 2, .7, 1.1], ['mahogny2', .5, .5, .8], ['buske1', .5, .8, 1.3]], strand: [['kokos1', 1.6, .65, 1.1], ['buske1', .4, .7, 1.2]], glest: [['kokos1', 1.5, .7, 1.1], ['buske1', .4, .8, 1.3]], berg: [['buske1', 1, .7, 1.1]], kant: [['gras2', .08, .6, 1], ['gras3', .04, .7, 1.2], ['stock1', .006, .7, 1.05]], golv: [['gras2', .20, .6, 1.1], ['kant2', .20, .5, 1]], oppet: [['gras2', .26, .6, 1.2], ['gras3', .10, .7, 1.2], ['kant2', .05, .5, 1]] }],
    godahoppsudden: [3, .45, 0, .2, { tat: .12, glesa: .008, skog: [['fynbos1', 1.4, .9, 1.5], ['mahogny2', .6, .4, .65, TORR]], strand: [['fynbos1', 1, .8, 1.4]], glest: [['fynbos1', 1, .9, 1.5], ['mahogny2', .2, .4, .6, TORR]], berg: [['fynbos1', 1, .8, 1.4]], kant: [['fynbos1', .05, .7, 1.2], ['gras2', .16, .6, 1.1], ['aloe1', .012, .7, 1.1], ['stock1', .006, .7, 1.05]], golv: [['fynbos1', .22, .7, 1.3], ['gras2', .24, .6, 1.1]], oppet: [['fynbos1', .17, .7, 1.3], ['gras2', .20, .6, 1.1], ['gras3', .10, .7, 1.2], ['aloe1', .025, .7, 1.2]] }] },
} });
})();
