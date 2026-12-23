// Naturen i Korallhavet: vad som växer var, och färgerna på marken, vattnet och himlen. Vad fälten betyder står i varldar/LASMIG.md.
// Växterna är gjorda av natur/varldar.py. En rad i en lista är [sort, hur vanlig, minsta storlek, största, färgton].
(() => {
const KALK = [['sten1', 1, .5, 1.2], ['sten2', .9, .5, 1.3], ['sten3', .4, .5, 1.1]], LAVA = [['lava1', 1, .5, 1.3], ['lava2', 1, .5, 1.3], ['lava3', .6, .5, 1.25]];
const PALMER = [['kokos1', 1.2, .7, 1.1], ['kokos2', 1.2, .7, 1.1], ['kokos3', .8, .7, 1.05]];
VARLD.lagg('korallhavet', { natur: {
  // kronans form uppifrån: hur högt kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden)
  former: { kokos: [.66, .92, .7], mandel: [.35, .85], regn: [.28, .86], mangrove: [.38, .88], pandan: [.45, .90, .6], ormtrad: [.66, .92, .7], banan: [.45, .92], lava: [.12, .62] },
  vind: { kokos: .16, mandel: .05, regn: .06, mangrove: .03, pandan: .06, ormtrad: .07, banan: .08, gras: .08, matta: 0, sjogras: .01, drivved: 0, lava: 0 },
  luftiga: ['kokos1', 'kokos2', 'kokos3', 'kokos4', 'pandan1', 'ormtrad1', 'banan1'],
  // klar havsluft: djupt blå himmel och starkt, vitt ljus
  sikt: 1.35, dimma: .35,
  himmel: { topp: [[.18, .48, .86], [.27, .32, .62], [.025, .06, .18]], hor: [[.74, .89, .97], [1, .66, .50], [.13, .23, .40]], under: [[.62, .82, .88], [.62, .50, .54], [.06, .12, .21]], moln: [[1, 1, 1], [1, .74, .64], [.24, .32, .48]], molnS: [[.78, .85, .92], [.62, .46, .58], [.11, .16, .29]] },
  ljus: { dag: { sol: [2.3, 2.14, 1.84], him: [.50, .64, .80], mark: [.27, .28, .22], dis: [.66, .83, .93] }, skymning: { dis: [.92, .60, .50] }, natt: { dis: [.11, .20, .35] } },
  farg: {
    GRAS1: [.200, .300, .095], GRAS2: [.355, .430, .155], TORRT: [.62, .56, .36], SKOG: [.225, .185, .105], SAND1: [.955, .905, .79], SAND2: [.86, .785, .64], STEN: [.66, .61, .52], MOSSA1: [.36, .40, .19], MOSSA2: [.50, .44, .30], SNO1: [.53, .595, .69], SNO2: [.66, .695, .745],
    MYR1: [.22, .29, .10], MYR2: [.35, .40, .15], GOL: [.10, .24, .23], GRUNT: [.12, .42, .40], BOTTEN: [.96, .90, .74], GENOM: [.60, .95, .94], DY: [.42, .34, .20], KORALL1: [.80, .37, .33], KORALL2: [.60, .46, .19], SANDIG: .50, REV: .8, FIN: .18,
  },
  miljoer: [
    { // korallöarna: vit sand, kokospalmer och låga buskar, och rev runt om
      tat: .75, glesa: .035, skog: [...PALMER, ['mandel1', .6, .7, 1.05], ['pandan1', .5, .7, 1.1], ['regn1', .25, .5, .8], ['kokos4', .6, .7, 1.1]], strand: [...PALMER, ['pandan1', .5, .6, 1], ['kokos4', .9, .7, 1.1], ['buske1', .8, .8, 1.3]], glest: [...PALMER, ['kokos4', 1, .7, 1.1], ['buske1', .7, .8, 1.3]], berg: [['buske1', 1, .7, 1.1], ['pandan1', .6, .6, .9]], myr: [['mangrove2', 1, .7, 1.1], ['kokos4', .5, .7, 1]],
      vass: [['sjogras1', 1, .8, 1.2]], vasstat: .5, flyter: [], vattenkant: [], sten: KALK, stentat: .45,
      kant: [['matta1', .055, .6, 1.2], ['gras1', .10, .6, 1.2], ['buske1', .022, .5, 1], ['drivved1', .008, .6, 1.05], ['sten1', .01, .4, .7]], golv: [['kant1', .20, .6, 1.1], ['gras2', .16, .6, 1.1], ['buske1', .05, .5, 1.1], ['buske2', .015, .6, 1], ['bunke', .07, .6, 1]], oppet: [['gras1', .20, .7, 1.25], ['matta1', .06, .6, 1.2], ['buske1', .03, .5, 1.1], ['kant1', .06, .5, .9]], hojd: [.55, .9], farg: {},
    },
    { // mangroven: träd på styltor som står i vattnet, gyttja och grönt vatten
      tat: 1.05, glesa: .06, ivatten: [['mangrove1', 1, .65, 1.05], ['mangrove2', 1.1, .7, 1.1]], vattentat: .75, ut: 2.8, skog: [['mangrove1', 1.4, .8, 1.3], ['mangrove2', .7, .8, 1.2], ['regn1', .4, .5, .8], ['kokos2', .22, .7, 1.05]], strand: [['mangrove1', 1.3, .7, 1.15], ['mangrove2', 1, .7, 1.2]], glest: [['mangrove2', 1, .7, 1.2], ['pandan1', .5, .7, 1.1], ['kokos4', .4, .7, 1]], berg: [['mangrove2', 1, .6, .9]], myr: [['mangrove1', 1, .7, 1.2], ['mangrove2', 1, .7, 1.2]],
      vass: [['mangrove2', .5, .45, .75], ['sjogras1', 1, .8, 1.2]], vasstat: .45, flyter: [], vattenkant: [['gras2', 1, .6, 1]], sten: KALK, stentat: .12,
      kant: [['gras2', .18, .6, 1.1], ['kant2', .10, .5, .9], ['buske1', .02, .5, .9], ['drivved1', .010, .6, 1]], golv: [['kant2', .16, .6, 1], ['bunke', .12, .6, 1], ['gras2', .10, .6, 1]], oppet: [['gras2', .28, .7, 1.25], ['buske1', .03, .6, 1.1]], hojd: [.4, .8],
      farg: { GRAS1: [.165, .235, .080], GRAS2: [.275, .345, .125], SKOG: [.145, .125, .070], SAND1: [.66, .56, .42], SAND2: [.45, .365, .26], SANDIG: 0, GRUNT: [.13, .23, .13], BOTTEN: [.62, .52, .35], GENOM: [.72, .84, .66], DY: [.27, .21, .12], REV: .12, FIN: .4 },
    },
    { // vulkanön: svart lava och svart sand, och djungel på den bördiga jorden
      tat: 1.0, glesa: .03, skog: [['regn1', 1.3, .7, 1.15], ['kokos1', .7, .7, 1.1], ['kokos2', .5, .7, 1.1], ['ormtrad1', .9, .7, 1.2], ['banan1', .5, .8, 1.2], ['mandel1', .5, .7, 1.05]], strand: [['kokos1', 1, .7, 1.1], ['kokos2', 1, .7, 1.1], ['regn1', .8, .5, .85], ['ormtrad1', .5, .6, 1], ['pandan1', .5, .7, 1.1]], glest: [['ormtrad1', 1, .7, 1.2], ['kokos4', .7, .7, 1.1], ['buske2', .8, .8, 1.3], ['kokos1', .5, .7, 1.05]], berg: [['ormtrad1', 1, .5, .8], ['buske2', .7, .6, 1]], myr: [['ormtrad1', 1, .7, 1.1]],
      vass: [['sjogras1', 1, .8, 1.1]], vasstat: .3, flyter: [], vattenkant: [], sten: LAVA, stentat: 1.7,
      kant: [['kant2', .12, .55, 1], ['gras2', .16, .6, 1.1], ['buske2', .03, .6, 1.1], ['bunke', .06, .6, 1], ['lava2', .012, .4, .8], ['drivved1', .005, .6, 1]], golv: [['kant2', .26, .6, 1.15], ['bunke', .22, .7, 1.2], ['buske2', .04, .6, 1.1], ['banan1', .012, .6, 1]], oppet: [['gras2', .26, .7, 1.25], ['bunke', .10, .7, 1.1], ['buske2', .03, .6, 1.1], ['kant2', .08, .5, .9]], hojd: [1.1, 1.7],
      farg: { GRAS1: [.145, .235, .075], GRAS2: [.260, .360, .115], TORRT: [.34, .33, .16], SKOG: [.105, .105, .060], SAND1: [.225, .215, .210], SAND2: [.155, .148, .148], STEN: [.170, .160, .160], MOSSA1: [.185, .27, .085], MOSSA2: [.29, .17, .11], SNO1: [.20, .175, .170], SNO2: [.27, .225, .205], SNO3: [.24, .20, .19], GRUNT: [.03, .27, .30], BOTTEN: [.31, .33, .34], GENOM: [.55, .92, .95], SANDIG: .12, REV: .55, FIN: .3 },
    },
    { // sandrevlarna och sjögräsängen: bara sand, gräs och enstaka palmer, och gröna fläckar av sjögräs på botten
      tat: .85, glesa: .022, skog: [['kokos2', 1, .7, 1.1], ['kokos4', 1, .7, 1.15], ['buske1', 1, .8, 1.4], ['pandan1', .5, .7, 1.05]], strand: [['kokos4', 1, .7, 1.1], ['buske1', 1, .8, 1.3], ['kokos2', .8, .7, 1.05]], glest: [['kokos4', 1, .7, 1.1], ['kokos2', .8, .7, 1.05], ['buske1', .9, .8, 1.3]], berg: [['buske1', 1, .7, 1.1]], myr: [['buske1', 1, .7, 1.1]],
      vass: [['sjogras1', 1, .8, 1.3]], vasstat: .9, flyter: [], vattenkant: [], sten: KALK, stentat: .2,
      kant: [['matta1', .07, .6, 1.25], ['gras1', .16, .6, 1.2], ['drivved1', .010, .6, 1.05]], golv: [['gras1', .26, .7, 1.2], ['matta1', .08, .7, 1.2], ['kant1', .10, .5, 1], ['buske1', .04, .5, 1.1]], oppet: [['gras1', .30, .7, 1.25], ['matta1', .09, .7, 1.25], ['buske1', .02, .5, 1]], hojd: [.38, .8],
      farg: { SKOG: [.36, .34, .19], SANDIG: .75, KORALL1: [.13, .24, .085], KORALL2: [.21, .32, .11], REV: .34 },
    },
  ],
  // områdets miljö, och hur klart vattnet är (0-1). Fyra tal: en del av en annan miljö blandas in, [miljö, klart, den andra, så mycket]
  omraden: { lagunen: [3, .90, 0, .3], sandrevlan: [3, 1], mangroven: [1, .42], clownrevet: [0, 1], sjograsangen: [3, .88], atollen: [0, 1, 3, .25], koralltorget: [0, 1], vulkanon: [2, .82], skeppsvraket: [0, .85, 3, .5], yttrerevet: [0, 1], hajpasset: [0, .95], storabarriaren: [0, 1], blahalet: [0, 1], oppnahavet: [3, 1], djuphavsbranten: [0, 1], djuphavsgraven: [2, 1] },
} });
})();
