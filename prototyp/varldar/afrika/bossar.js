// Afrikas bossar, pokalerna och vädret (formatet står i varldar/LASMIG.md)
VARLD.lagg('afrika', {
  // Bilderna på nivå 1 målas av fiskar/verktyg/ljus, ritningarna står i fiskar/varldar/afrika/bossar.py. oga = ögats plats i bilden (0-1). Bossen kommer till omrade eller något i fler, och arten finns i alla dem
  bossar: {
    af_jattenilabborre: { namn: 'Jättenilabborren', art: 'af_nilabborre', en: ['En jättenilabborre', 'En glödande jättenilabborre', 'En brinnande jättenilabborre'], element: 'eld', oga: [.872, .511], omrade: 'viktoriasjon', fler: ['nilen', 'flodhastsjon'], bild: 'img/varldar/afrika/boss/af_jattenilabborre.webp', langd: 7.2, tjock: .62, look: 'guldig' },
    af_isgoliaten: { namn: 'Isgoliaten', art: 'af_goliattigerfisk', en: ['En jättelik goliattigerfisk', 'En frostig goliattigerfisk', 'En goliattigerfisk av is'], element: 'is', oga: [.872, .475], dov: .62, omrade: 'kongofloden', fler: [], bild: 'img/varldar/afrika/boss/af_isgoliaten.webp', langd: 6.6, tjock: .56, look: 'silvrig' },
    af_askmalen: { namn: 'Åskmalen', art: 'af_elektriskmal', en: ['En jättelik elektrisk mal', 'En sprakande elektrisk jättemal', 'En elektrisk jättemal full av blixtar'], element: 'blixt', oga: [.899, .311], omrade: 'nilen', fler: ['flodhastsjon'], bild: 'img/varldar/afrika/boss/af_askmalen.webp', langd: 6.6, tjock: .9, look: 'glittrig' },
    af_urvundun: { namn: 'Urvundun', art: 'af_vundu', en: ['En uråldrig jättevundu', 'En glödande jättevundu', 'En brinnande jättevundu'], element: 'eld', oga: [.921, .381], omrade: 'zambezi', fler: ['kongofloden'], bild: 'img/varldar/afrika/boss/af_urvundun.webp', langd: 7, tjock: .82, look: 'mork' }
  },
  // fisken på pokalen och färgen på bandet: en fisk som man förknippar med platsen, och inte samma färg som grannen
  pokaler: {
    savannsjon: ['af_almal', '#c8862a'],
    papyruskarret: ['af_aethiopicus', '#4c8a3a'],
    viktoriasjon: ['af_nyererei', '#c8362e'],
    nilen: ['af_nilabborre', '#1f6fb0'],
    flodhastsjon: ['af_flodhastputsare', '#8a5a78'],
    okavango: ['af_nembwe', '#2f9a6a'],
    zambezi: ['af_vundu', '#4c2412'],
    victoriafallen: ['af_lilalabeo', '#6a4fc0'],
    malawisjon: ['af_rodzebra', '#e8701e'],
    tanganyikasjon: ['af_frontosa', '#2a4fb8'],
    kongofloden: ['af_goliattigerfisk', '#1f5a44'],
    rodahavet: ['af_maskfjaril', '#e0b01c'],
    zanzibar: ['af_puderkirurg', '#1fa6c4'],
    godahoppsudden: ['af_rodroman', '#a82848']
  },
  // savannen: torrare än hemma, men när det väl regnar öser det ner lite längre
  vader: { regn: .5, skur: [4, 6.5] }      // andelen pass på 24 minuter med en skur, och hur många minuter den är (vader.js)
});
