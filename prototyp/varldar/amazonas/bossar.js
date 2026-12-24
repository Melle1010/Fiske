// Amazonas bossar, pokaler och väder. Formatet står i varldar/LASMIG.md och prototyp/boss.js. Bilderna på nivå 1 målas av fiskar/verktyg/ljus, ritningarna står i fiskar/varldar/amazonas/bossar.py
VARLD.lagg('amazonas', {
  bossar: {      // Kungsarapaiman är världens stora boss
    am_kungsarapaima: { namn: 'Kungsarapaiman', art: 'am_arapaima', en: ['En jättearapaima', 'En glödande jättearapaima', 'En brinnande jättearapaima'], element: 'eld', oga: [.914, .422], omrade: 'nackrossjon', fler: ['flodmotet', 'lillalagunen'], bild: 'img/varldar/amazonas/boss/am_kungsarapaima.webp', langd: 7.2, tjock: .78, look: 'guldig' },
    am_storpiraiba: { namn: 'Storpiraíban', art: 'am_piraiba', en: ['En jättepiraíba', 'En frostig jättepiraíba', 'En jättepiraíba av is'], element: 'is', oga: [.883, .485], dov: .62, omrade: 'flodmotet', fler: ['vitafloden', 'deltat'], bild: 'img/varldar/amazonas/boss/am_storpiraiba.webp', langd: 7, tjock: .85, look: 'silvrig' },
    am_urelal: { namn: 'Urelålen', art: 'am_elal', en: ['En uråldrig jätteelål', 'En gnistrande jätteelål', 'En jätteelål full av blixtar'], element: 'blixt', oga: [.928, .379], omrade: 'skogen', fler: ['svartafloden', 'flodbyn'], bild: 'img/varldar/amazonas/boss/am_urelal.webp', langd: 7.4, tjock: .8, look: 'glodande' },
    am_jattepiraya: { namn: 'Jättepirayan', art: 'am_rodpiraya', en: ['En jättepiraya', 'En glödande jättepiraya', 'En brinnande jättepiraya'], element: 'eld', oga: [.874, .485], omrade: 'pirayasjon', fler: ['forsarna', 'vitafloden'], bild: 'img/varldar/amazonas/boss/am_jattepiraya.webp', langd: 5.4, tjock: .56, look: 'glittrig' }
  },
  pokaler: {      // en fisk som är typisk för området, och färgen på bandet
    flodbyn: ['am_metallmal', '#d9822b'], lillalagunen: ['am_skalar', '#2c6fb3'], svartafloden: ['am_kardinal', '#7d1a2c'], nackrossjon: ['am_bladiskus', '#2f8a4c'],
    skogen: ['am_tambaqui', '#4a2410'], vitafloden: ['am_rodstjart', '#ddd3bd'], pirayasjon: ['am_rodpiraya', '#c62a1c'], forsarna: ['am_payara', '#38a9d0'],
    andersjon: ['am_gulkarachi', '#6a55b8'], flodmotet: ['am_zebramal', '#1f3a5a'], deltat: ['am_robalo', '#7c9a3a'], atlantkusten: ['am_flamkejsare', '#0e7f8c']
  },
  vader: { regn: .92, skur: [6, 9] }      // andelen pass på 24 minuter med en skur, och hur många minuter den är (vader.js)
});
