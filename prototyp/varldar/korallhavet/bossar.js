// Korallhavets bossar, pokaler och väder. Formatet står i varldar/LASMIG.md. Bilderna på nivå 1: fiskar/varldar/korallhavet/bossar.py
VARLD.lagg('korallhavet', {
  bossar: {      // samma fält som BOSSAR i boss.js. Havsjätten är världens (och spelets) största boss. Revkungen finns i de första områdena
    ko_havsjatten: { namn: 'Havsjätten', art: 'ko_valhaj', en: ['En jättevalhaj', 'En elektrisk jättevalhaj', 'En jättevalhaj full av blixtar'], element: 'blixt', oga: [.906, .587], omrade: 'oppnahavet', fler: ['hajpasset', 'blahalet'], bild: 'img/varldar/korallhavet/boss/ko_havsjatten.webp', langd: 7, tjock: .85, look: 'silvrig' },
    ko_revkungen: { namn: 'Revkungen', art: 'ko_jattetrevally', en: ['En jättelik trevally', 'En glödande jättetrevally', 'En brinnande jättetrevally'], element: 'eld', oga: [.868, .437], omrade: 'atollen', fler: ['lagunen', 'mangroven', 'yttrerevet'], bild: 'img/varldar/korallhavet/boss/ko_revkungen.webp', langd: 6.6, tjock: .58, look: 'guldig' },
    ko_spjutkungen: { namn: 'Spjutkungen', art: 'ko_blamarlin', en: ['En jättemarlin', 'En frostig jättemarlin', 'En jättemarlin av is'], element: 'is', oga: [.747, .517], omrade: 'oppnahavet', fler: ['yttrerevet', 'hajpasset'], bild: 'img/varldar/korallhavet/boss/ko_spjutkungen.webp', langd: 7, tjock: .62, look: 'glittrig' },
    ko_lyktjatten: { namn: 'Lyktjätten', art: 'ko_djupmarulk', en: ['En jättelik djuphavsmarulk', 'En glödande jättemarulk', 'En brinnande jättemarulk'], element: 'eld', oga: [.74, .43], lykta: [.887, .18, .09], omrade: 'djuphavsgraven', fler: ['djuphavsbranten', 'blahalet'], bild: 'img/varldar/korallhavet/boss/ko_lyktjatten.webp', langd: 6.6, tjock: .85, look: 'mork' },
  },
  pokaler: {      // fisken på pokalen och färgen på bandet
    lagunen: ['ko_picasso', '#18b5b0'], sandrevlan: ['ko_gitarrocka', '#d8a13a'], mangroven: ['ko_sprutfisk', '#4f6b2a'], clownrevet: ['ko_clownfisk', '#f0641e'],
    sjograsangen: ['ko_sjohast', '#3fa34d'], atollen: ['ko_napoleon', '#1f6fd0'], koralltorget: ['ko_kejsarfisk', '#d93a86'], vulkanon: ['ko_eldhok', '#a8231a'],
    skeppsvraket: ['ko_drakfisk', '#4c2616'], yttrerevet: ['ko_enhorning', '#1d8f7a'], hajpasset: ['ko_hammarhaj', '#5a6672'], storabarriaren: ['ko_buffelpapegoj', '#e6b422'],
    blahalet: ['ko_blixtfisk', '#123c8c'], oppnahavet: ['ko_segelfisk', '#2aa6e0'], djuphavsbranten: ['ko_huggorm', '#5b2e91'], djuphavsgraven: ['ko_djupmarulk', '#14141f'],
  },
  vader: { regn: .75, skur: [4, 7] },      // andelen pass på 24 minuter med en skur, och hur många minuter den är (vader.js)
});
