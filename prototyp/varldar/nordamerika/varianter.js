// Nordamerikas egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const BLIXT = '<svg class="blixtpil" style="left:74%" viewBox="0 0 40 100"><path d="M24 0 L6 52 H20 L10 100 L36 40 H22 L32 0Z" fill="#f4ffcf"/></svg>';
const HATT = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 74' class='na-hatt' aria-hidden='true'><path d='M4 52Q0 44 12 44q20 4 48 4t48-4q12 0 8 8-14 16-56 16T4 52z' fill='#7a4520' stroke='#3d1f0a' stroke-width='2'/><path d='M28 50Q28 22 36 10q8-8 24 1 16-9 24-1 8 12 8 40-14 6-32 6t-32-6z' fill='#96582b' stroke='#3d1f0a' stroke-width='2'/><path d='M40 12q10 4 20 14 10-10 20-14-6 14-20 17-14-3-20-17z' fill='#6b3a18'/><path d='M27.500 43q32 10 65 0l.5 9q-33 9-66 0z' fill='#3d1f0a'/><path d='M8 50q52 14 104 0' fill='none' stroke='#c98a4e' stroke-width='2' opacity='.7'/><path d='M60 33L63.1 39.6L70.4 39L66.2 45L70.4 51L63.1 50.4L60 57L56.9 50.4L49.6 51L53.8 45L49.6 39L56.9 39.6Z' fill='#ffd34d' stroke='#8a5206' stroke-width='1.2' stroke-linejoin='round'/><circle cx='60' cy='33' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='70.4' cy='39' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='70.4' cy='51' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='60' cy='57' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='49.6' cy='51' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='49.6' cy='39' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/></svg>`;
const STJARNA = `<svg viewBox='0 0 44 44'><path d='M22 4L26.7 13.9L37.6 13L31.4 22L37.6 31L26.7 30.1L22 40L17.3 30.1L6.4 31L12.6 22L6.4 13L17.3 13.9Z' fill='#ffd34d' stroke='#8a5206' stroke-width='1.8' stroke-linejoin='round'/><circle cx='22' cy='4' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='37.6' cy='13' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='37.6' cy='31' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='22' cy='40' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='6.4' cy='31' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='6.4' cy='13' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='22' cy='22' r='7' fill='none' stroke='#8a5206' stroke-width='1.6'/></svg>`;
const LOV = `<svg viewBox='0 0 44 44'><path d='M22 2L25.2 8.8L29.6 6.4L27.6 18L33.2 12.4L34.4 15.6L40.8 14.4L38.4 20.8L41.2 22.8L32 30.4L33.2 34L23.2 32.4L23 42L21 42L20.8 32.4L10.8 34L12 30.4L2.8 22.8L5.6 20.8L3.2 14.4L9.6 15.6L10.8 12.4L16.4 18L14.4 6.4L18.8 8.8Z' fill='#e2380c' stroke='#fff' stroke-width='1.6' stroke-linejoin='round'/></svg>`;

VARLD.lagg('nordamerika', {
  varianter: {
    look: {
      norrsken: { n: 'Fyrverkeri', klass: 'na-fyrverkeri', ton: [.8, .7, 1.5], fisk: ['en fyrverkerifisk', 'fyrverkerifiskar'], ikoner: [['stjarna', '#ff4a3d'], ['stjarna', '#7fd8ff'], ['stjarna', '#ffd24a']], gnistor: ['#ffe9a8', 14],
        fram: (mini, slump) => strö(mini ? 2 : 5, i => `<i class="na-small ${'abc'[i % 3]}" style="left:${(mini ? [16, 86] : [12, 88, 34, 70, 93])[i]}%;top:${(mini ? [20, 74] : [18, 22, 88, 84, 78])[i]}%;--b:${mini ? 26 : slump(48, 82)}px;--t:${slump(2.3, 3.4)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
      flackig: { n: 'Lönnröd', klass: 'na-lonn', ton: [1.9, .75, .35], ikoner: [['egen', LOV], ['egen', LOV]],
        fram: (mini, slump) => strö(mini ? 2 : 4, i => `<i class="na-lov ${'rom'[i % 3]}" style="left:${(mini ? [10, 76] : [6, 84, 30, 62])[i]}%;--b:${mini ? 13 : slump(19, 28)}px;--t:${slump(5, 8)}s;animation-delay:${-slump(0, 8)}s"></i>`) },
      glodande: { n: 'Neon', klass: 'na-neon', ton: [1.5, .6, 1.7], fisk: ['en neonfisk', 'neonfiskar'], ikoner: [['stjarna', '#ff4fd2'], ['stjarna', '#25e6ff']], gnistor: ['#ffd1f5', 5] },
    },
    orig: {
      vild: { n: 'Vildmark', klass: 'na-vildmark', bak: () => '<i class="na-orn"></i><i class="na-skog bak"></i><i class="na-dimma" style="bottom:18%;--t:9s"></i><i class="na-skog"></i><i class="na-dimma" style="bottom:-6%;--t:12s;animation-delay:-5s"></i>' },
      spoklik: { n: 'Präriespöke', klass: 'na-prarie', mork: true, bak: () => '<i class="na-buske"></i><i class="dimma" style="left:-12%;top:52%"></i><i class="dimma" style="left:44%;top:66%;animation-delay:-3s"></i>' },
      uraldrig: { n: 'Fossil', klass: 'na-fossil', bak: (mini, slump) => '<i class="na-ammonit"></i>' + strö(mini ? 4 : 12, () => `<i class="na-damm" style="left:${slump(3, 95)}%;top:${slump(8, 92)}%;--b:${slump(2, 4)}px;--t:${slump(3, 6)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
      stormfodd: { n: 'Tornadofödd', klass: 'na-tornado', mork: true, fisk: ['en tornadofödd fisk', 'tornadofödda fiskar'], ikoner: [['blixt'], ['blixt']],
        bak: (mini, slump) => BLIXT + '<i class="na-tratt"></i><i class="na-stoft"></i><i class="na-tak"></i>' + strö(mini ? 2 : 6, i => `<i class="na-brate" style="top:${[30, 72, 50, 18, 84, 62][i]}%;--t:${slump(.9, 1.7)}s;animation-delay:${-slump(0, 2)}s"></i>`) },
      kunglig: { n: 'Sheriff', klass: 'na-sheriff', mork: true, ikoner: [['egen', STJARNA], ['egen', STJARNA]], bak: () => '<i class="stralar2"></i><i class="na-stjarna"></i>', fram: () => HATT },
    },
    storlek: { kolossal: { n: 'Bisonstor', klass: 'na-bison', bak: () => '<i class="na-bison"></i>' } },
  },
  kuster: {

  },
});
})();
