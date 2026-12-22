// Naturen i Amazonas: vad som växer var, och färgerna på marken, vattnet och himlen. Vad fälten betyder står i varldar/LASMIG.md.
// Växterna är gjorda av natur/varldar.py. En rad i en lista är [sort, hur vanlig, minsta storlek, största, färgton].
(() => {
const REGN = [['regn1', 1, .72, 1.12], ['regn2', 1.1, .7, 1.1], ['regn3', .8, .6, 1.15], ['kapok1', .30, .72, 1.02], ['cecropia1', .22, .7, 1.15], ['acai1', .28, .7, 1.05], ['ipe1', .07, .75, 1.05]];
const STRANDSKOG = [['regn3', 1, .5, .95], ['regn2', .6, .5, .85], ['acai1', .7, .6, 1], ['cecropia1', .45, .6, 1.1], ['banan1', .5, .8, 1.25], ['regn1', .35, .6, .9]];
const SNAR = [['kant1', .20, .6, 1.15], ['kant2', .20, .6, 1.15], ['bunke', .16, .6, 1.1], ['heliko1', .05, .7, 1.2], ['buske2', .05, .5, .9]];
const KANT = [['kant1', .12, .55, 1], ['kant2', .12, .55, 1], ['gras1', .22, .6, 1.15], ['bunke', .07, .6, 1], ['heliko1', .045, .7, 1.15], ['buske1', .035, .5, .95], ['buske2', .04, .6, 1.1], ['banan1', .018, .7, 1.1], ['stock1', .008, .7, 1.05]];
const OPPET = [['gras1', .30, .6, 1.2], ['kant1', .06, .5, .9], ['buske2', .02, .5, 1], ['bunke', .05, .6, 1]];
const STEN = [['sten1', 1, .5, 1.3], ['sten2', .8, .5, 1.3], ['sten3', .5, .5, 1.2]];
VARLD.lagg('amazonas', { natur: {
  // kronans form uppifrån: hur högt kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden)
  former: { kapok: [.78, .93], regn: [.28, .86], ipe: [.40, .88], cecropia: [.70, .93], acai: [.66, .92], buriti: [.72, .93], polylepis: [.55, .90], banan: [.45, .92], heliko: [.35, .8] },
  vind: { kapok: .05, regn: .06, ipe: .08, cecropia: .08, acai: .16, buriti: .10, polylepis: .04, banan: .07, heliko: .06, aninga: .05, viktoria: 0, hyacint: .01, gras: .07, ichu: .06 },
  luftiga: ['kapok1', 'acai1', 'cecropia1', 'buriti1', 'ipe1', 'polylepis1', 'banan1'],
  // fuktig luft: diset ligger tätare än i Norden, och ljuset är varmt och lite grönt
  sikt: .72, dimma: 1.5,
  himmel: { topp: [[.36, .58, .82], [.31, .34, .56], [.035, .065, .16]], hor: [[.84, .90, .91], [.99, .70, .45], [.15, .22, .34]], under: [[.70, .76, .74], [.62, .50, .44], [.07, .11, .17]], moln: [[1, 1, .98], [1, .74, .56], [.24, .31, .44]], molnS: [[.74, .79, .84], [.60, .44, .48], [.11, .15, .25]] },
  ljus: { dag: { sol: [2.2, 1.98, 1.56], him: [.50, .61, .66], mark: [.16, .20, .09], dis: [.70, .80, .82] }, skymning: { dis: [.90, .62, .42] }, natt: { dis: [.12, .18, .30] } },
  ton: [.98, .90, .98],
  farg: {
    GRAS1: [.150, .235, .075], GRAS2: [.275, .360, .115], TORRT: [.42, .38, .19], SKOG: [.105, .115, .055], SAND1: [.66, .43, .27], SAND2: [.50, .315, .20], STEN: [.44, .375, .325], MOSSA1: [.20, .27, .10], MOSSA2: [.30, .24, .15], SNO1: [.53, .595, .69], SNO2: [.66, .695, .745],
    MYR1: [.20, .245, .085], MYR2: [.33, .37, .13], GOL: [.085, .075, .040], GRUNT: [.17, .115, .035], BOTTEN: [.62, .42, .22], GENOM: [.86, .66, .36], DY: [.20, .13, .06], KORALL1: [.2, .2, .1], KORALL2: [.2, .2, .1], SANDIG: 0, REV: 0, FIN: .55,
  },
  miljoer: [
    { // regnskogen: tät ända ner till vattnet, med röd lera i strandkanten
      tat: .62, glesa: .04, skog: REGN, strand: STRANDSKOG, glest: [['regn3', 1, .5, .95], ['acai1', .7, .7, 1.05], ['cecropia1', .8, .7, 1.1], ['banan1', .8, .8, 1.2], ['regn2', .5, .6, .9]], berg: [['regn3', 1, .45, .8], ['regn2', .6, .5, .8]], myr: [['buriti1', 1.4, .7, 1.05], ['acai1', 1, .7, 1.05], ['regn3', .3, .5, .7]],
      vass: [['aninga1', 1, .65, 1.05, [.80, .76, .85]], ['aninga2', .8, .65, 1.1, [.80, .76, .85]]], flyter: [['hyacint1', 1, .7, 1.2], ['viktoria2', .5, .7, 1, [.80, .78, .85]]], vattenkant: [['aninga2', 1, .5, .85, [.80, .76, .85]], ['gras1', .8, .6, 1]], sten: STEN, stentat: .45,
      kant: KANT, golv: SNAR, oppet: OPPET, farg: {},
    },
    { // den översvämmade skogen och de svarta floderna: vit sand, tesvart vatten, buritipalmer, jättenäckrosor, och träd som står i vattnet
      tat: .62, glesa: .04, ivatten: [['regn3', 1, .5, .85], ['regn2', .7, .5, .75], ['acai1', .5, .6, .95], ['buriti1', .4, .6, .9]], vattentat: .55, ut: 2.6,
      skog: [['regn1', 1, .7, 1.05], ['regn2', 1.2, .65, 1.05], ['regn3', 1, .55, 1.05], ['buriti1', .5, .75, 1.1], ['acai1', .6, .7, 1.05], ['kapok1', .22, .7, .95]], strand: [['buriti1', .8, .7, 1.05], ['regn3', 1, .5, .9], ['acai1', .8, .6, 1], ['regn2', .5, .5, .8]], glest: [['buriti1', 1.4, .7, 1.1], ['acai1', .8, .7, 1], ['regn3', .5, .5, .8]], myr: [['buriti1', .8, .7, 1.1], ['acai1', .6, .7, 1], ['regn1', .8, .7, 1.05], ['regn2', 1, .65, 1.05], ['regn3', .7, .55, 1.05]],
      vass: [['aninga1', 1.2, .7, 1.1, [.80, .76, .85]], ['aninga2', .5, .7, 1.1, [.80, .76, .85]]], vasstat: .7, flyter: [['viktoria1', 1.5, .75, 1.1, [.80, .78, .85]], ['viktoria2', 1.2, .75, 1.15, [.80, .78, .85]], ['hyacint1', .35, .7, 1.1]], falt: 1, vattenkant: [['aninga1', 1, .5, .8, [.80, .76, .85]], ['aninga2', 1, .5, .8, [.80, .76, .85]]], sten: STEN, stentat: .15,
      kant: KANT, golv: SNAR, oppet: OPPET, farg: { SAND1: [.80, .76, .66], SAND2: [.62, .56, .46], GRUNT: [.16, .070, .012], BOTTEN: [.70, .50, .27], GENOM: [.90, .56, .22], DY: [.16, .085, .03], SANDIG: .10, FIN: .3 },
    },
    { // Anderna: gult ichugräs, grå sten, snö högst upp och små krokiga polylepisträd. Klart, kallt vatten
      tat: .55, glesa: .012, skog: [['polylepis1', 1, .7, 1.25]], strand: null, glest: [['polylepis1', 1, .6, 1.1]], berg: [['polylepis1', 1, .5, .85]], myr: [['polylepis1', 1, .5, .7]],
      vass: [['aninga2', .001, .5, .6, [.80, .76, .85]], ['gras1', 1, .9, 1.4]], flyter: [], vattenkant: [['ichu1', 1, .7, 1.2]], sten: STEN.map(([s, v, a, b]) => [s, v, a * 1.1, b * 1.35, [1.05, 1.08, 1.12]]), stentat: 1.5,
      kant: [['ichu1', .42, .7, 1.5], ['gras1', .04, .4, .7, [1.3, 1.1, .9]]], golv: [['ichu1', .30, .7, 1.4]], oppet: [['ichu1', .46, .7, 1.6]], hojd: [1, 1.35],
      farg: { GRAS1: [.32, .285, .135], GRAS2: [.47, .405, .20], TORRT: [.58, .48, .27], SKOG: [.22, .20, .10], SAND1: [.58, .53, .46], SAND2: [.47, .43, .385], STEN: [.50, .475, .455], MOSSA1: [.36, .32, .16], MOSSA2: [.42, .33, .22], MYR1: [.32, .30, .12], MYR2: [.44, .39, .17], GOL: [.07, .13, .16], GRUNT: [.10, .27, .26], BOTTEN: [.62, .58, .48], GENOM: [.58, .86, .86], DY: [.28, .24, .13], FIN: 1 },
    },
    { // kusten: gul sand, palmer och låg grönska
      tat: .60, glesa: .05, ivatten: [['regn3', 1, .4, .65], ['buske1', 1, .8, 1.3]], vattentat: .28, ut: 1.8, skog: [['acai1', 1.2, .7, 1.05], ['regn3', 1, .5, .9], ['regn2', .7, .55, .85], ['buriti1', .4, .7, 1]], strand: [['acai1', 1.4, .6, 1], ['regn3', .6, .4, .7], ['buske1', .5, .8, 1.2]], glest: [['acai1', 1.3, .65, 1.05], ['buriti1', .5, .7, 1], ['buske1', .7, .8, 1.3]], myr: [['buriti1', 1, .7, 1], ['acai1', 1, .7, 1]],
      vass: [['aninga1', .8, .6, 1, [.80, .76, .85]], ['gras1', 1, .9, 1.4]], flyter: [['hyacint1', 1, .7, 1.1]], vattenkant: [['gras1', 1, .6, 1.1]], sten: STEN, stentat: .5,
      kant: [['gras1', .26, .6, 1.2], ['kant1', .07, .5, .9], ['buske1', .03, .5, .9], ['buske2', .04, .6, 1], ['stock1', .010, .7, 1.05]], golv: SNAR, oppet: OPPET,
      farg: { SAND1: [.82, .73, .54], SAND2: [.68, .58, .42], SANDIG: .22, GRAS2: [.36, .41, .16], GRUNT: [.13, .22, .15], BOTTEN: [.76, .64, .42], GENOM: [.70, .84, .70], FIN: .3 },
    },
  ],
  // områdets miljö, och hur klart vattnet är (0-1). Fyra tal: en del av en annan miljö blandas in, [miljö, klart, den andra, så mycket]
  omraden: { flodbyn: [0, .42], lillalagunen: [0, .5, 1, .25], svartafloden: [1, .45], nackrossjon: [1, .5], skogen: [1, .4], vitafloden: [0, .06], pirayasjon: [0, .34, 1, .3], forsarna: [0, .62, 2, .3], andersjon: [2, .85], flodmotet: [0, .2, 1, .2], deltat: [3, .22, 0, .3], atlantkusten: [3, .55] },
} });
})();
