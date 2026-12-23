// Naturen i Nordamerika: vad som växer var, och färgerna på marken, vattnet och himlen. Vad fälten betyder står i varldar/LASMIG.md.
// Växterna är gjorda av natur/varldar.py. En rad i en lista är [sort, hur vanlig, minsta storlek, största, färgton].
(() => {
const STEN = [['sten1', 1, .5, 1.4], ['sten2', .9, .5, 1.4], ['sten3', .7, .5, 1.35]];
const LONN = [['lonn1', 1, .7, 1.12, [.94, .92, .92]], ['lonn2', 1, .7, 1.12, [.95, .92, 1]], ['lonn3', .7, .7, 1.1, [.92, .85, 1.2]], ['lonn4', .5, .7, 1.2, [.94, .92, .92]], ['asp1', .6, .7, 1.05, [.92, .85, 1.2]]], BARR = [['douglas1', .55, .7, 1.02], ['gran1', .8, .7, 1.1], ['gran2', .3, .7, 1.2], ['tall1', .35, .7, 1.05]];
VARLD.lagg('nordamerika', { natur: {
  // kronans form uppifrån: hur högt kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden)
  former: { lonn: [.28, .86], asp: [.36, .88], douglas: [.10, .53], gran: [.10, .53], tall: [.62, .93], cypress: [.36, .84], ek: [.62, .92], sabal: [.68, .92], kokos: [.66, .92], mangrove: [.38, .88], hostbuske: [.25, .85] },
  vind: { lonn: .08, asp: .14, douglas: .05, gran: .05, tall: .09, cypress: .05, ek: .04, sabal: .08, kokos: .15, mangrove: .03, hostbuske: .04, palmetto: .03, vass: .10, dun: .07, nackros: 0, starr: .05, prarie: .08 },
  luftiga: ['kokos1', 'sabal1', 'tall1'],
  // hög, klar höstluft
  sikt: 1.2, dimma: 1.1,
  himmel: { topp: [[.24, .51, .86], [.28, .34, .62], [.035, .065, .17]], hor: [[.80, .89, .96], [1, .68, .48], [.15, .22, .38]], molnS: [[.78, .83, .90], [.62, .46, .54], [.11, .15, .27]] },
  ljus: { dag: { sol: [2.25, 1.98, 1.60], mark: [.24, .20, .12] }, skymning: { dis: [.92, .62, .46] } },
  farg: {
    GRAS1: [.300, .285, .120], GRAS2: [.455, .405, .180], TORRT: [.56, .43, .22], SKOG: [.300, .150, .062], SAND1: [.74, .66, .52], SAND2: [.60, .555, .485], STEN: [.545, .530, .515], MOSSA1: [.31, .30, .14], MOSSA2: [.46, .25, .13], SNO1: [.53, .595, .69], SNO2: [.66, .695, .745],
    MYR1: [.36, .285, .125], MYR2: [.50, .39, .175], GOL: [.105, .135, .135], GRUNT: [.14, .30, .24], BOTTEN: [.76, .68, .50], GENOM: [.62, .87, .84], DY: [.28, .19, .09], KORALL1: [.40, .22, .16], KORALL2: [.33, .29, .14], SANDIG: 0, REV: 0, FIN: .9,
  },
  miljoer: [
    { // höstskogen: lönnar i rött, orange och gult, med granar emellan
      tat: 1.05, glesa: .035, skog: [...LONN, ...BARR], strand: [['lonn4', .8, .7, 1.2], ['lonn2', .8, .6, .95], ['asp1', 1, .7, 1.05], ['lonn1', .7, .6, .95], ['gran1', .5, .6, .9], ['lonn3', .6, .6, .95], ['hostbuske1', .6, .8, 1.3]], glest: [['asp1', 1, .7, 1.05], ['lonn4', 1, .7, 1.2], ['lonn3', .7, .7, 1], ['gran2', .6, .7, 1.2], ['tall1', .5, .7, 1], ['hostbuske1', .5, .8, 1.3]], berg: [['tall1', 1, .55, .9], ['gran2', .8, .6, 1], ['hostbuske2', .5, .7, 1.2]], myr: [['gran2', 1, .6, 1], ['tall1', .6, .45, .7], ['hostbuske2', 1, .8, 1.3]],
      vass: [['vass1', 1.3, .7, 1.05], ['dun1', 1, .7, 1.1]], flyter: [['nackros1', 1, .7, 1.15]], vattenkant: [['starr1', 1, .8, 1.3]], sten: STEN, stentat: 1,
      kant: [['starr1', .28, .7, 1.3], ['prarie1', .08, .6, 1], ['hostbuske1', .020, .5, 1], ['hostbuske2', .030, .5, 1.1], ['kant1', .05, .5, .9], ['stock1', .007, .7, 1.05]], golv: [['kant1', .26, .55, 1.15], ['bunke', .24, .7, 1.2], ['hostbuske2', .025, .6, 1.1], ['stock1', .004, .7, 1]], oppet: [['prarie1', .22, .7, 1.2], ['starr1', .10, .7, 1.2], ['kant1', .10, .5, 1], ['hostbuske2', .02, .6, 1.1]], mjuk: [['starr1', .46, .8, 1.5], ['dun1', .04, .6, .9], ['hostbuske2', .03, .6, 1]], farg: {},
    },
    { // bergen: douglasgran, grå klippor med snö, och turkost, iskallt vatten
      tat: .95, glesa: .02, skog: [['douglas1', 1.6, .7, 1.04], ['gran1', 1.1, .7, 1.12], ['gran2', .5, .7, 1.25], ['asp1', .55, .7, 1], ['tall1', .4, .7, 1]], strand: [['gran1', 1, .6, 1], ['douglas1', .8, .6, .9], ['asp1', .9, .7, 1], ['gran2', .6, .7, 1.2]], glest: [['gran2', 1, .7, 1.25], ['asp1', 1, .6, 1], ['tall1', .6, .7, 1]], berg: [['gran2', 1, .55, 1], ['gran1', .6, .5, .8], ['tall1', .5, .5, .8]], myr: [['gran2', 1, .6, 1], ['hostbuske2', 1, .8, 1.3]],
      vass: [['starr1', 1, 1, 1.6]], flyter: [], vattenkant: [['starr1', 1, .7, 1.1]], sten: STEN.map(([s, v, a, b]) => [s, v, a * 1.1, b * 1.25]), stentat: 1.7,
      kant: [['starr1', .20, .7, 1.2], ['hostbuske2', .035, .5, 1.1], ['prarie1', .06, .6, 1], ['stock1', .010, .7, 1.05]], golv: [['bunke', .10, .6, 1], ['kant1', .12, .5, .9], ['starr1', .12, .6, 1.1]], oppet: [['prarie1', .24, .7, 1.15], ['starr1', .14, .7, 1.2], ['hostbuske2', .025, .6, 1.1]], hojd: [1, 1.45],
      farg: { GRAS1: [.275, .285, .125], GRAS2: [.430, .405, .185], SKOG: [.170, .150, .080], GRUNT: [.12, .38, .34], BOTTEN: [.64, .63, .57], GENOM: [.55, .90, .90], SAND1: [.66, .63, .57], SAND2: [.555, .54, .51], FIN: 1 },
    },
    { // floden och sumpskogen i söder: cypresser i vattnet, ekar, spansk mossa och solfjäderpalmer
      tat: 1.0, glesa: .035, ivatten: [['cypress1', 1, .6, 1], ['cypress2', 1.3, .65, 1.05]], vattentat: .55, ut: 2.8, skog: [['cypress1', 1, .7, 1.05], ['cypress2', .9, .7, 1.1], ['ek1', .8, .7, 1.05], ['sabal1', .5, .7, 1.1], ['buske1', .35, .8, 1.4]], strand: [['cypress2', 1.2, .7, 1.05], ['cypress1', .8, .65, .95], ['sabal1', .7, .7, 1.05], ['buske1', .5, .8, 1.3]], glest: [['ek1', 1, .7, 1.05], ['sabal1', .8, .7, 1.1], ['cypress2', .5, .7, 1], ['palmetto1', .7, .8, 1.3]], berg: [['buske1', 1, .7, 1.1]], myr: [['cypress2', 1.2, .7, 1.05], ['sabal1', .5, .7, 1], ['buske1', .6, .8, 1.3]],
      vass: [['dun1', 1.1, .7, 1.15], ['vass1', .7, .7, 1]], flyter: [['nackros1', 1, .8, 1.25]], falt: .7, vattenkant: [['dun1', .6, .6, .85], ['starr1', 1, .7, 1.2, [.8, 1, .8]]], sten: STEN, stentat: .12,
      kant: [['starr1', .20, .7, 1.3, [.78, 1, .8]], ['kant2', .12, .55, 1], ['palmetto1', .045, .6, 1.1], ['buske1', .02, .5, 1], ['stock1', .010, .7, 1.05]], golv: [['kant2', .28, .6, 1.15], ['palmetto1', .07, .7, 1.2], ['bunke', .10, .7, 1.1, [.45, .95, .55]]], oppet: [['prarie1', .18, .7, 1.2], ['starr1', .16, .7, 1.2, [.8, 1, .8]], ['palmetto1', .03, .7, 1.2]], mjuk: [['starr1', .34, .8, 1.5, [.8, 1, .8]], ['dun1', .10, .6, 1]], hojd: [.55, .8],
      farg: { GRAS1: [.215, .260, .100], GRAS2: [.360, .375, .150], TORRT: [.50, .43, .22], SKOG: [.165, .140, .070], SAND1: [.70, .58, .40], SAND2: [.52, .43, .30], MYR1: [.235, .265, .095], MYR2: [.370, .375, .150], GOL: [.085, .095, .050], GRUNT: [.15, .16, .055], BOTTEN: [.56, .44, .26], GENOM: [.80, .76, .46], DY: [.18, .14, .06], FIN: .5 },
    },
    { // Floridakusten och golfen: vit sand, palmer, palmetto och mangrove, och turkost vatten
      tat: .75, glesa: .035, ivatten: [['mangrove1', 1, .65, 1.1]], vattentat: .55, ut: 2.6, skog: [['sabal1', 1.3, .7, 1.12], ['kokos1', .8, .7, 1.08], ['mangrove1', .7, .8, 1.3], ['ek1', .25, .6, .9], ['palmetto1', .8, .8, 1.4]], strand: [['sabal1', .9, .7, 1.1], ['kokos1', 1.2, .7, 1.08], ['mangrove1', 1, .7, 1.2], ['palmetto1', .7, .8, 1.3]], glest: [['sabal1', 1.2, .7, 1.1], ['kokos1', .7, .7, 1.05], ['palmetto1', 1, .8, 1.4]], berg: [['palmetto1', 1, .7, 1.1]], myr: [['sabal1', .7, .7, 1], ['mangrove1', 1, .7, 1.1], ['palmetto1', .8, .8, 1.3]],
      vass: [['mangrove1', .35, .4, .65], ['vass1', 1, .6, .9]], vasstat: .8, flyter: [], vattenkant: [['starr1', 1, .7, 1.1, [.8, 1, .85]]], sten: STEN.map(([s, v, a, b]) => [s, v, a, b, [1.2, 1.17, 1.08]]), stentat: .3,
      kant: [['prarie1', .13, .6, 1.1, [1.1, 1.15, 1]], ['palmetto1', .035, .6, 1.1], ['starr1', .08, .7, 1.1, [.8, 1, .85]], ['stock1', .006, .7, 1]], golv: [['palmetto1', .13, .7, 1.25], ['kant2', .20, .55, 1.1], ['prarie1', .08, .6, 1]], oppet: [['prarie1', .24, .7, 1.2], ['palmetto1', .05, .7, 1.2], ['starr1', .08, .7, 1.1, [.8, 1, .85]]], hojd: [.5, .8],
      farg: { GRAS1: [.265, .300, .125], GRAS2: [.440, .430, .195], TORRT: [.64, .555, .355], SKOG: [.225, .190, .100], SAND1: [.935, .885, .77], SAND2: [.80, .73, .60], GRUNT: [.11, .38, .36], BOTTEN: [.92, .86, .70], GENOM: [.62, .93, .91], DY: [.36, .29, .17], SANDIG: .32, REV: .45, FIN: .22 },
    },
  ],
  // områdets miljö, och hur klart vattnet är (0-1). Fyra tal: en del av en annan miljö blandas in, [miljö, klart, den andra, så mycket]
  omraden: { lonnsjon: [0, .58], baverdammen: [0, .34], storasjoarna: [0, .85, 1, .2], fallen: [0, .72, 1, .15], klippigabergen: [1, .88], laxfloden: [1, .74, 0, .35], mississippi: [2, .14, 0, .30], trasket: [2, .30], floridakusten: [3, .93], golfen: [3, .95] },
  // längst i söder blir höstskogen och bergsskogen till Mexikanska golfens kust, också långt från vattnet
  soder: [.67, .76, 3, [0, 1]],
} });
})();
