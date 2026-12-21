// ================= IKONER på flikarna längst ner (ikonen ovanför texten, så texten står kvar i mitten) =================
// Nya flikar får ikon av sig själva om deras data-v finns här nedan.
(() => {
const svg = d => `<svg class="flik-ikon" viewBox="0 0 32 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IKONER = {
  bat: svg('<path d="M3 13 H29 L25 21 H8 Z"/><path d="M10 13 V9 M22 13 V9"/><path d="M2 25 q3.5 -2.5 7 0 t7 0 t7 0 t7 0" stroke-width="2.2"/>'),
  butik: svg('<path d="M4 11 L6 4 H26 L28 11"/><path d="M4 11 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0"/><path d="M6 13 V25 H26 V13"/><path d="M13 25 V18 H19 V25"/>'),
  hinken: svg('<path d="M5 9 H27 L24 25 H8 Z"/><path d="M5 9 Q16 -2 27 9"/><path d="M11 16 c3 -3 7 -3 9 0 c-2 3 -6 3 -9 0z M20 16 l3 -2 v4z" stroke-width="2"/>'),
  index: svg('<path d="M16 7 C12 4 7 4 3 5 V24 C7 23 12 23 16 26 C20 23 25 23 29 24 V5 C25 4 20 4 16 7 Z"/><path d="M16 7 V26"/>'),
  testa: svg('<path d="M5 25 L20 10"/><path d="M20 10 l3 -3"/><path d="M25 2 v4 M23 4 h4 M10 4 v3 M8.5 5.5 h3 M27 13 v3 M25.5 14.5 h3"/>'),
  akvarium: svg('<rect x="3" y="5" width="26" height="20" rx="3"/><path d="M3 10 H29" stroke-width="2"/><path d="M10 18 c3 -3 7 -3 9 0 c-2 3 -6 3 -9 0z M19 18 l3 -2 v4z" stroke-width="2"/><circle cx="24" cy="14" r="1"/>'),
};
function satt() {
  document.querySelectorAll('#flikar button[data-v]').forEach(b => {
    if (b.querySelector('.flik-ikon') || !IKONER[b.dataset.v]) return;
    // texten läggs i en span så att märket (t.ex. antal fiskar i hinken) står kvar i hörnet
    const text = [...b.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
    const span = document.createElement('span'); span.className = 'flik-text';
    span.textContent = text.map(n => n.textContent.trim()).join(' ');
    text.forEach(n => n.remove());
    b.insertAdjacentHTML('afterbegin', IKONER[b.dataset.v]);
    b.querySelector('.flik-ikon').after(span);
  });
}
satt();
const nav = document.getElementById('flikar');
if (nav) new MutationObserver(satt).observe(nav, { childList: true });
})();
