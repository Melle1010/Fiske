// Bakgrunderna bakom fiskarna: en bild per ursprung och per stor storlek, i alla världar, och det som rör sig i den (dimma, regn, blixtar, gnistor, djur).
// Bilderna ligger i img/bakgrund/<mapp>/ och ritas av bakgrunder/rita.py. Hur det som rör sig ser ut står i fiskbakgrund.css.
//   bak.webp = hela bilden, mini.webp = allt i en liten bild till hinken och akvariet, övriga = lager som rör sig för sig själva
window.Fiskbakgrund = (() => {
  const slump = (a, b) => a + Math.random() * (b - a), fil = (mapp, del) => `img/bakgrund/${mapp}/${del}.webp`, lager = (mapp, del, klass = del) => `<i class="bg-${klass}" style="background-image:url(${fil(mapp, del)})"></i>`;
  // små ljuspunkter: upp = stiger, ned = faller, glim = tänds och släcks där de är. x och y i procent, b = bredden i px, t = hur många sekunder ett varv tar
  const korn = (typ, antal, farg, b, t, x = [2, 98], y = [6, 94]) => ({ html: mini => Array.from({ length: mini ? Math.ceil(antal / 3) : antal }, (_, i) => `<i class="bg-korn ${typ}" style="left:${slump(...x)}%;top:${typ === 'ned' ? 0 : typ === 'upp' ? y[1] : slump(...y)}%;--b:${(slump(...b) * (mini ? .7 : 1)).toFixed(1)}px;--f:${[].concat(farg)[i % [].concat(farg).length]};--x:${slump(-24, 24).toFixed()}px;--t:${slump(...t).toFixed(1)}s;animation-delay:${-slump(0, t[1]).toFixed(1)}s"></i>`).join('') });
  const bubblor = antal => ({ html: mini => Array.from({ length: mini ? Math.ceil(antal / 3) : antal }, () => `<i class="bubbla" style="left:${slump(4, 94)}%;--b:${mini ? slump(4, 8) : slump(5, 14)}px;--t:${slump(3.5, 7)}s;animation-delay:${-slump(0, 7)}s"></i>`).join('') });
  const regn = { html: () => '<i class="bg-regn"></i>' };
  // css-klassen (det som står efter orig- eller storlek-) → mapp, färgerna uppifrån och ner tills bilden har hämtats, det som rör sig bakom fisken (bilder med namn, eller korn) och framför den
  const SCENER = {
    vild: ['vild', '#b1c0be,#948e75,#68756f', [korn('glim', 7, '#fff0b8', [3, 6], [3, 6], [2, 98], [40, 90])], ['fram']],
    djuphavs: ['djuphavs', '#4abfe1,#256685,#24586a', ['manet', bubblor(8)]],
    frusen: ['frusen', '#3c8bbe,#66a7ce,#4285b5', [korn('ned', 14, '#fff', [4, 9], [5, 10])]],
    spoklik: ['spoklik', '#7e779f,#9487c0,#4a465b', ['dimma']],
    uraldrig: ['uraldrig', '#857a4e,#9e8b65,#4f5223', [korn('glim', 9, '#ffeeb0', [3, 6], [3, 6])]],
    manfisk: ['manfisk', '#6c7ea8,#617aad,#4b5777', [korn('glim', 9, '#fff', [3, 6], [2, 5], [2, 98], [3, 34])]],
    stormfodd: ['stormfodd', '#808b99,#737f8b,#2a323a', ['blixt', regn]],
    mytisk: ['mytisk', '#7938b3,#a456bf,#401755', [korn('glim', 12, ['#ffd6ff', '#cdb4ff'], [5, 11], [2, 5])]],
    kunglig: ['kunglig', '#711b0a,#720d06,#7c130a', [korn('glim', 11, '#ffe39a', [4, 8], [3, 6])]],
    gudomlig: ['gudomlig', '#acb3bc,#f7e4a4,#edd08f', [korn('glim', 8, '#fff', [5, 11], [3, 6])], ['fram']],
    saga: ['saga', '#636096,#7980b9,#33474b', [korn('glim', 14, ['#fff1a0', '#a8fff0'], [5, 9], [3, 6], [2, 98], [25, 92])]],
    galaktisk: ['galaktisk', '#221943,#3f2f6e,#26204f', [korn('glim', 8, '#fff', [4, 9], [2, 5])], [], 'galax'],
    'na-vildmark': ['na-vild', '#7498ba,#565c5a,#48585f', ['orn']],
    'na-prarie': ['na-spoklik', '#81537c,#964d5e,#78393d', ['buske']],
    'na-fossil': ['na-uraldrig', '#a47a4f,#997249,#8d603a', [korn('glim', 10, '#fff1cf', [3, 5], [3, 6])]],
    'na-tornado': ['na-stormfodd', '#9ba79f,#8f998c,#6f5a25', ['blixt', regn]],
    'na-sheriff': ['na-kunglig', '#ba8e89,#a1784c,#9f6b43', [korn('glim', 10, '#ffe2a0', [3, 6], [3, 6])]],
    'am-lian': ['am-frusen', '#4c7427,#5d7240,#4b542e', [korn('glim', 10, '#f6ffc0', [3, 6], [3, 6])]],
    'am-inka': ['am-uraldrig', '#c0d1d1,#b3b0a1,#585c42', []],
    'am-skyfall': ['am-stormfodd', '#758f80,#7e977f,#2c3c2c', ['blixt', regn]],
    'am-eldorado': ['am-kunglig', '#8b8665,#7f6833,#be944c', [korn('glim', 12, ['#ffe88a', '#fff'], [4, 9], [2, 5])]],
    'am-anakonda': ['am-kolossal', '#829061,#859463,#6a6f3f', [], [], 'djur'],
    'af-savann': ['af-vild', '#ceb9a4,#e7d29e,#a6722b', [korn('glim', 7, '#ffe9b0', [3, 5], [3, 6], [2, 98], [45, 90])], ['fram']],
    'af-oken': ['af-frusen', '#9aacc4,#a2764d,#c28248', []],
    'af-hieroglyf': ['af-uraldrig', '#ad7540,#c67634,#955522', [korn('upp', 6, '#ffb84a', [4, 7], [3, 6], [1, 14], [0, 60]), korn('upp', 6, '#ffb84a', [4, 7], [3, 6], [86, 99], [0, 60])]],
    'af-sandstorm': ['af-stormfodd', '#6da0c0,#d19d61,#e39e50', ['dimma']],
    'af-farao': ['af-kunglig', '#393b68,#ca9d7c,#b77f58', [korn('glim', 8, '#fff', [3, 7], [2, 5], [2, 98], [2, 36]), korn('upp', 5, '#ffb347', [4, 7], [2, 5], [4, 20], [0, 88]), korn('upp', 5, '#ffb347', [4, 7], [2, 5], [88, 99], [0, 72])]],
    'af-elefant': ['af-kolossal', '#b6a6a5,#a28e6e,#99764a', [], [], 'djur'],
    'ko-lava': ['ko-frusen', '#95552c,#7e3116,#bd6a22', [korn('upp', 16, ['#ffb040', '#ff7a22'], [4, 9], [2.5, 6], [2, 98], [0, 104])]],
    'ko-atlantis': ['ko-uraldrig', '#8adadc,#71b4be,#abc9b2', [bubblor(8)]],
    'ko-vrak': ['ko-spoklik', '#62d3b9,#38886f,#3d8462', [bubblor(5)]],
    'ko-tyfon': ['ko-stormfodd', '#89a4a9,#3e8381,#407479', ['blixt', regn]],
    'ko-neptun': ['ko-kunglig', '#9ee3ea,#78acd9,#ced1d1', [bubblor(9)]],
    'ko-val': ['ko-kolossal', '#91d0de,#4c8db9,#3c6f85', [bubblor(6)], [], 'djur'],
    'ur-istid': ['ur-frusen', '#a9c6dc,#b9cfdd,#dfe9ee', [korn('ned', 14, '#fff', [4, 9], [5, 10])]],
    'ur-fossil': ['ur-uraldrig', '#c9a76f,#c29c62,#a98450', [korn('glim', 9, '#fff1cf', [3, 5], [3, 6])]],
    'ur-benspok': ['ur-spoklik', '#2f4a78,#2b4468,#1a2a40', [korn('glim', 8, ['#bfe0ff', '#8fb8ff'], [3, 7], [3, 6]), 'dimma']],
    'ur-meteor': ['ur-stormfodd', '#4a2a44,#8a3f35,#3a2026', ['meteor', korn('upp', 10, ['#ffc060', '#ff7a30'], [3, 7], [3, 6], [2, 98], [0, 104])]],
    'ur-tyrann': ['ur-kunglig', '#c98a4a,#b8703a,#5c3018', [korn('upp', 12, ['#ffd27a', '#ff9a3c'], [3, 7], [3, 6], [2, 98], [0, 104])]],
    'ur-langhals': ['ur-kolossal', '#e0a878,#c98a68,#6a5a48', [], [], 'djur'],
  };
  const visa = (S, del, mini) => typeof del !== 'string' ? del.html(mini) : mini ? '' : lager(S[0], del);      // i de små korten finns lagren redan i bilden
  const galax = (mapp, mini) => `<i class="bg-galax"><i style="background-image:url(${fil(mapp, mini ? 'galaxmini' : 'galax')})"></i></i>`, stor = (S, mini) => S[4] === 'galax' ? galax(S[0], mini) : lager(S[0], mini ? S[4] + 'mini' : S[4], `djur ${S[0]}`);
  // orig och storlek = css-klasserna. Är ursprunget vanligt syns storlekens egen bild, annars ligger bara djuret eller galaxen ovanpå ursprungets
  function bak(orig, storlek, mini) {
    const o = SCENER[orig], s = SCENER[storlek], S = o || s; if (!S) return ['', ''];
    return [`background:url(${fil(S[0], mini ? 'mini' : 'bak')}) center/cover,linear-gradient(${S[1]})`, S[2].map(d => visa(S, d, mini)).join('') + (s && (o || !mini || s[4] === 'galax') && s[4] ? stor(s, mini) : '')];
  }
  const fram = (orig, mini) => { const S = SCENER[orig]; return S && S[3] && !mini ? S[3].map(d => `<i class="bg-ram">${lager(S[0], d, `fram ${S[0]}`)}</i>`).join('') : ''; };
  // hämtar bilderna i förväg: en fisk som är på väg upp (bat.js), och hela världens i lugn och ro efter starten
  const hamtade = {}, hamta1 = url => hamtade[url] || (hamtade[url] = new Promise(klar => { const b = new Image(); b.onload = b.onerror = () => klar(); b.src = url; }));
  // kortens yta (kortyta.css): en för varje ursprung, men inte för storlekarna. hog = akvariet, bred = hinken, stor = fångstkortet, lang = fångstkortet på en telefon som ligger ner
  const UTAN_KORT = ['galaktisk', 'am-anakonda', 'af-elefant', 'ko-val', 'ur-langhals'], kort = (klass, former = ['hog', 'bred', 'stor', 'lang']) => klass === 'vanlig' || SCENER[klass] && !UTAN_KORT.includes(klass) ? former.map(d => `img/kort/${klass}-${d}.webp`) : [];
  const yta = klass => kort(klass, ['stor', 'lang']).map((url, i) => `--${['stor', 'lang'][i]}:url(${url})`).join(';'), fangst = klass => kort(klass, [matchMedia('(orientation:landscape) and (max-height:680px)').matches ? 'lang' : 'stor']);
  const filer = klass => { const S = SCENER[klass]; return S ? ['bak', ...S[2].concat(S[3] || [], S[4] || []).filter(d => typeof d === 'string')].map(d => fil(S[0], d)) : []; };
  const lista = klass => kort(klass, ['hog', 'bred']), hamta = klasser => { const f = Promise.all(klasser.flatMap(k => [...filer(k), ...fangst(k)]).map(hamta1)); klasser.flatMap(lista).forEach(hamta1); return f; };      // korten i hinken behövs först senare, så ingen väntar på dem
  const alla = async klasser => { if ((navigator.connection || {}).saveData) return; for (const k of klasser) await Promise.all([hamta([k]), ...lista(k).map(hamta1)]); };
  return { bak, fram, hamta, alla, kort, yta, SCENER };
})();
