// En påhittad spelare för provsidan, så att butiken fungerar utan resten av spelet. Inget läses från eller sparas i det riktiga spelet.
(() => {
const ORDNING = ['traeka', 'plast', 'alu', 'snabb', 'fiskebat', 'lyx'], vald = Math.max(0, ORDNING.indexOf(new URLSearchParams(location.search).get('bat') || 'plast'));
const S = { pengar: 41250, utr: { ager: ['bambu', 'glasfiber', 'mask', 'majs', ...ORDNING.slice(0, vald + 1)] }, batstil: null };
window.SPEL = { S, spara() {}, ritaPengar() {}, toast() {}, LJ: { kop() {} }, centrum: () => [0, 0], burst() {} };
// det som kraven i sortiment.js behöver. I spelet räknas det ut ur indexet, områdena, bossarna och hajen.
window.BATSPELARE = {
  arter: 47, omraden: { skogstjarnen: 1, storsjon: 1, myrtjarnen: 1, langsjon: 1, fjallsjon: 1, skargarden: 1, havet: 1 }, utseenden: ['silvrig', 'guldig', 'regnbage'], bossar: ['storgadda', 'jattemal'], haj: true,
  sjoar: { hemsjon: [21, 21], skogstjarnen: [12, 12], storsjon: [19, 26], havet: [8, 41] }, rekord: { bild: '08_karp.webp', text: 'KARP 18,4 KG' },
};
})();
