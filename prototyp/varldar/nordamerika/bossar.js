// Nordamerikas bossar, pokaler och väder. Formatet står i varldar/LASMIG.md. Bilderna på nivå 1: fiskar/varldar/nordamerika/bossar.py
VARLD.lagg('nordamerika', {
  bossar: {      // samma fält som BOSSAR i boss.js. Vita jätten är världens stora boss
    na_vitajatten: { namn: 'Vita jätten', art: 'na_vitstor', en: ['En uråldrig vit jättestör', 'En frostig vit jättestör', 'En vit jättestör av is'], element: 'is', oga: [.88, .405], dov: .62, omrade: 'laxfloden', fler: ['klippigabergen', 'fallen'], bild: 'img/varldar/nordamerika/boss/na_vitajatten.webp', langd: 7, tjock: .8, look: 'albino' },
    na_jattemaskan: { namn: 'Jättemaskalungen', art: 'na_maskalung', en: ['En jättemaskalung', 'En elektrisk jättemaskalung', 'En jättemaskalung full av blixtar'], element: 'blixt', oga: [.866, .442], omrade: 'storasjoarna', fler: ['lonnsjon', 'fallen'], bild: 'img/varldar/nordamerika/boss/na_jattemaskan.webp', langd: 6.6, tjock: .62, look: 'silvrig' },
    na_alligatorjatten: { namn: 'Alligatorjätten', art: 'na_alligatorgadda', en: ['En jättelik alligatorgädda', 'En glödande alligatorgädda', 'En brinnande alligatorgädda'], element: 'eld', oga: [.815, .436], omrade: 'mississippi', fler: ['trasket', 'baverdammen'], bild: 'img/varldar/nordamerika/boss/na_alligatorjatten.webp', langd: 6.8, tjock: .78, look: 'guldig' },
    na_jatteharven: { namn: 'Jätteharven', art: 'na_goliatgrouper', en: ['En jättelik goliatgrouper', 'En elektrisk goliatgrouper', 'En goliatgrouper full av blixtar'], element: 'blixt', oga: [.88, .376], omrade: 'golfen', fler: ['floridakusten'], bild: 'img/varldar/nordamerika/boss/na_jatteharven.webp', langd: 6.6, tjock: .72, look: 'guldig' },
  },
  pokaler: {      // fisken på pokalen och färgen på bandet
    lonnsjon: ['na_solabborre', '#c8501e'], baverdammen: ['na_kedjegadda', '#6e2c10'], storasjoarna: ['na_glasogongos', '#1c4fa0'], fallen: ['na_stenabborre', '#22a0c4'], klippigabergen: ['na_strupsnittsoring', '#5c6880'],
    laxfloden: ['na_rodlax', '#b81e2e'], mississippi: ['na_platthuvudmal', '#7d8a1c'], trasket: ['na_bagfena', '#2c6b34'], floridakusten: ['na_tarpon', '#0f9a8c'], golfen: ['na_rodsnapper', '#141f66'],
  },
  vader: { regn: .7, skur: [4.5, 7] },      // andelen pass på 24 minuter med en skur, och hur många minuter den är (vader.js)
});
