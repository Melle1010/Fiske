// Urtidens bossar, pokaler och väder. Formatet står i varldar/LASMIG.md. Bilderna på nivå 1: fiskar/varldar/urtiden/bossar.py
VARLD.lagg('urtiden', {
  bossar: {      // samma fält som BOSSAR i boss.js. Flodkungen finns i de första områdena, Urhajen är spelets sista stora boss
    ur_urhajen: { namn: 'Urhajen', art: 'ur_megalodon', en: ['En jättelik megalodon', 'En elektrisk megalodon', 'En megalodon full av blixtar'], element: 'blixt', oga: [.909, .498], omrade: 'megalodonhavet', fler: ['kritahavet', 'meteorkratern'], bild: 'img/varldar/urtiden/boss/ur_urhajen.webp', langd: 7, tjock: .72, look: 'silvrig' },
    ur_flodkungen: { namn: 'Flodkungen', art: 'ur_spinosaurus', en: ['En jättelik spinosaurus', 'En glödande spinosaurus', 'En brinnande spinosaurus'], element: 'eld', oga: [.843, .476], omrade: 'spinosaurusfloden', fler: ['ormbunkssjon', 'koltrasket', 'langhalsfloden', 'tyrannosjon'], bild: 'img/varldar/urtiden/boss/ur_flodkungen.webp', langd: 7, tjock: .5, look: 'guldig' },
    ur_pansarkungen: { namn: 'Pansarkungen', art: 'ur_dunkleosteus', en: ['En jättelik pansarhaj', 'En glödande pansarhaj', 'En brinnande pansarhaj'], element: 'eld', oga: [.886, .469], omrade: 'pansarhavet', fler: ['trilobitrevet', 'saltoknen', 'vulkanhavet'], bild: 'img/varldar/urtiden/boss/ur_pansarkungen.webp', langd: 6.6, tjock: .85, look: 'mork' },
    ur_djupskracken: { namn: 'Djupskräcken', art: 'ur_liopleurodon', en: ['En jättelik svanödla', 'En frostig svanödla', 'En svanödla av is'], element: 'is', oga: [.805, .229], omrade: 'fiskodlebukten', fler: ['kalklagunen', 'flygodlelagunen', 'vulkanhavet'], bild: 'img/varldar/urtiden/boss/ur_djupskracken.webp', langd: 7, tjock: .62, look: 'silvrig' },
    ur_kritakungen: { namn: 'Kritakungen', art: 'ur_mosasaurus', en: ['En jättelik mosasaurus', 'En frostig mosasaurus', 'En mosasaurus av is'], element: 'is', oga: [.813, .363], omrade: 'kritahavet', fler: ['megalodonhavet', 'meteorkratern', 'kalklagunen'], bild: 'img/varldar/urtiden/boss/ur_kritakungen.webp', langd: 7, tjock: .62, look: 'glittrig' },
  },
  pokaler: {      // fisken på pokalen och färgen på bandet
    ormbunkssjon: ['ur_sinamia', '#3f8f3a'], kottepalmsviken: ['ur_mastodonsaurus', '#c2852a'], koltrasket: ['ur_rhizodus', '#3a3f34'], langhalsfloden: ['ur_scheenstia', '#2f7f86'],
    flygodlelagunen: ['ur_anhanguera', '#18a7b8'], rodaklyftan: ['ur_tiktaalik', '#c2502a'], kalklagunen: ['ur_rhamphorhynchus', '#d9c48a'], spinosaurusfloden: ['ur_spinosaurus', '#e0622c'],
    tyrannosjon: ['ur_deinosuchus', '#8a3324'], trilobitrevet: ['ur_anomalocaris', '#d93a6e'], saltoknen: ['ur_helicoprion', '#e8d6b0'], fiskodlebukten: ['ur_ichthyosaurus', '#1f6fb0'],
    vulkanhavet: ['ur_shonisaurus', '#a8231a'], pansarhavet: ['ur_dunkleosteus', '#5a6672'], kritahavet: ['ur_elasmosaurus', '#2aa6c8'], megalodonhavet: ['ur_megalodon', '#123c8c'],
    meteorkratern: ['ur_albertonectes', '#5b2e91'],
  },
  vader: { regn: .72, skur: [4, 7] },      // andelen pass på 24 minuter med en skur, och hur många minuter den är (vader.js)
});
