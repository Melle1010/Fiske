// Afrikas egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const NEMES = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 100' class='af-nemes' aria-hidden='true'><path d='M22 78Q8 60 14 38 20 8 56 4q36 4 42 34 6 22-8 40l-12-4q6-20 2-34-10-12-24-12t-24 12q-4 14 2 34z' fill='#f7c948' stroke='#6b4300' stroke-width='2'/><path d='M17 60l13-2M15 49l14-1M17 38l13 3M22 27l12 8M32 16l8 12M44 9l4 14M95 60l-13-2M97 49l-14-1M95 38l-13 3M90 27l-12 8M80 16l-8 12M68 9l-4 14M19 70l12-3M93 70l-12-3' stroke='#1f4fb8' stroke-width='5'/><path d='M30 41q26-17 52 0l-1-7Q56 18 31 34z' fill='#ffe27a' stroke='#6b4300' stroke-width='1.6'/><path d='M33 38q-3 30 9 42 14 10 28 0 12-12 9-42-23-12-46 0z' fill='#ffd968' stroke='#6b4300' stroke-width='1.6'/><path d='M37 52q6-6 14 0-7 5-14 0zM61 52q8-6 14 0-7 5-14 0z' fill='#fff' stroke='#1b2f7a' stroke-width='2.2'/><circle cx='44.500' cy='51.600' r='2.4' fill='#1b2f7a'/><circle cx='67.500' cy='51.600' r='2.4' fill='#1b2f7a'/><path d='M36 46q7-5 15-1M61 45q8-4 15 1' fill='none' stroke='#1b2f7a' stroke-width='2.6' stroke-linecap='round'/><path d='M56 50v12l-4 3h8' fill='none' stroke='#b57a12' stroke-width='2'/><path d='M49 71q7 4 14 0' fill='none' stroke='#8a3b12' stroke-width='3' stroke-linecap='round'/><path d='M51 82h10l-1.500 16h-7z' fill='#1f4fb8' stroke='#6b4300' stroke-width='1.6'/><path d='M52 87h8M52 92h8' stroke='#f7c948' stroke-width='1.6'/><path d='M50 30q-3-16 6-22 9 6 6 22l-6 4z' fill='#f7c948' stroke='#6b4300' stroke-width='1.6'/><path d='M53 26V15M59 26V15' stroke='#1f4fb8' stroke-width='2.4'/><circle cx='56' cy='14' r='2.6' fill='#c9302c'/></svg>`;
const OGA = `<svg viewBox='0 0 34 40'><circle cx='17' cy='20' r='16' fill='#1f4fb8' stroke='#ffd34d' stroke-width='2'/><g transform='translate(2 7) scale(.98)' fill='none' stroke='#ffe27a' stroke-width='2.6' stroke-linecap='round'><path d='M2 14q12-12 26 0-14 10-26 0zM15 20q-1 8-7 12M16 21q5 8 12 8 5-2 2-6' /><circle cx='15' cy='13.500' r='3.4' fill='#ffe27a'/><path d='M1 7q13-9 28-1'/></g></svg>`;
const SOL = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="#ffb21c" stroke="#fff" stroke-width="2"/><path d="M20 2v5M20 33v5M2 20h5M33 20h5M7 7l4 4M29 29l4 4M33 7l-4 4M7 33l4-4" stroke="#ff7a1c" stroke-width="3.2" stroke-linecap="round"/></svg>';

VARLD.lagg('afrika', {
  varianter: {
    look: {
      norrsken: { n: 'Solnedgång', klass: 'af-solnedgang', ton: [2, .8, .7], fisk: ['en fisk i solnedgångens färger', 'fiskar i solnedgångens färger'], ikoner: [['egen', SOL], ['stjarna', '#ff6a1f'], ['stjarna', '#e2286e']], gnistor: ['#ffe08a', 14],
        fram: (mini, slump) => strö(mini ? 1 : 3, i => `<i class="af-faglar" style="left:${(mini ? [56] : [6, 58, 30])[i]}%;top:${(mini ? [2] : [9, 3, 80])[i]}%;--b:${mini ? 26 : slump(46, 66)}px;--t:${slump(5, 8)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
      silvrig: { n: 'Zebrarandig', klass: 'af-zebra', ton: [1.5, 1.5, 1.5] },
      flackig: { n: 'Giraffmönstrad', klass: 'af-giraff', ton: [1.6, 1.15, .7] },
    },
    orig: {
      vild: { n: 'Savannvild', klass: 'af-savann', bak: () => '<i class="af-gras"></i>', fram: () => '<i class="af-kant"><i class="af-gras fram"></i></i>' },
      frusen: { n: 'Ökenfödd', klass: 'af-oken', ikoner: [['egen', SOL], ['egen', SOL]], bak: () => '<i class="af-karavan"></i>',
        fram: (mini, slump) => '<i class="af-kant"><i class="af-dyn"></i>' + strö(mini ? 3 : 9, () => `<i class="af-korn" style="bottom:${slump(4, 24)}%;--b:${slump(8, 20)}px;--t:${slump(1.6, 3.2)}s;animation-delay:${-slump(0, 3)}s"></i>`) + '</i>' },
      uraldrig: { n: 'Hieroglyf', klass: 'af-hieroglyf', ikoner: [['egen', OGA]], bak: () => '<i class="af-glod a"></i><i class="af-glod b"></i><i class="af-glod c"></i>' },
      stormfodd: { n: 'Sandstormsfödd', klass: 'af-sandstorm', mork: true, fisk: ['en sandstormsfödd fisk', 'sandstormsfödda fiskar'], ikoner: [['egen', SOL]], bak: () => '<i class="af-sandmoln upp"></i><i class="af-sandmoln"></i>', fram: () => '<i class="af-svep"></i>' },
      kunglig: { n: 'Farao', klass: 'af-farao', mork: true, ikoner: [['egen', OGA], ['egen', OGA], ['mynt']], fram: () => NEMES,
        bak: (mini, slump) => '<i class="stralar2"></i>' + strö(mini ? 5 : 14, () => `<i class="af-stjarna" style="left:${slump(2, 97)}%;top:${slump(2, 46)}%;--t:${slump(1.6, 3)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
    },
    storlek: { kolossal: { n: 'Elefantstor', klass: 'af-elefant', bak: () => '<i class="af-elefant"></i>' } },
  },
  kuster: {

  },
});
})();
