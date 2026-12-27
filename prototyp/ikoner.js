// ================= IKONER på flikarna längst ner (ikonen ovanför texten, så texten står kvar i mitten) =================
// Nya flikar får ikon av sig själva om deras data-v finns här nedan.
(() => {
const svg = d => `<svg class="flik-ikon" viewBox="0 0 32 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IKONER = {
  bat: svg('<path d="M3 13 H29 L25 21 H8 Z"/><path d="M10 13 V9 M22 13 V9"/><path d="M2 25 q3.5 -2.5 7 0 t7 0 t7 0 t7 0" stroke-width="2.2"/>'),
  butik: svg('<path d="M4 11 L6 4 H26 L28 11"/><path d="M4 11 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0"/><path d="M6 13 V25 H26 V13"/><path d="M13 25 V18 H19 V25"/>'),
  hinken: svg('<path d="M6 11 H26 L23 25 H9 Z"/><path d="M7 11 Q16 1 25 11"/>'),
  index: svg('<path d="M16 7 C12 4 7 4 3 5 V24 C7 23 12 23 16 26 C20 23 25 23 29 24 V5 C25 4 20 4 16 7 Z"/><path d="M16 7 V26"/>'),
  testa: svg('<path d="M5 25 L20 10"/><path d="M20 10 l3 -3"/><path d="M25 2 v4 M23 4 h4 M10 4 v3 M8.5 5.5 h3 M27 13 v3 M25.5 14.5 h3"/>'),
  akvarium: svg('<path d="M5 14 C10 6 20 6 24 14 C20 22 10 22 5 14 Z"/><path d="M24 14 L30 9 V19 Z"/>'),
};
function satt() {
  document.querySelectorAll('#flikar button[data-v]').forEach(b => {
    if (b.querySelector('.flik-ikon') || !IKONER[b.dataset.v]) return;
    // texten läggs i en span så att märket (t.ex. antal fiskar i hinken) står kvar i hörnet
    const text = [...b.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
    const span = document.createElement('span'); span.className = 'flik-text';
    span.textContent = text.map(n => n.textContent.trim()).join(' ');
    // mjukt bindestreck: på smala telefoner får långa ord delas på två rader i stället för att överlappa
    const delning = { Akvarium: 'Akva\u00ADrium', Hinken: 'Hin\u00ADken', Aquarium: 'Aqua\u00ADrium' };
    if (delning[span.textContent]) span.textContent = delning[span.textContent];
    text.forEach(n => n.remove());
    b.insertAdjacentHTML('afterbegin', IKONER[b.dataset.v]);
    b.querySelector('.flik-ikon').after(span);
  });
}
satt();
const nav = document.getElementById('flikar');
if (nav) new MutationObserver(satt).observe(nav, { childList: true });
})();
