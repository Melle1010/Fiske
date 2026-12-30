// Helskärm: första trycket i spelet gör spelet till helskärm, så att
// webbläsarens (eller Claudes) list längst upp försvinner.
// Fungerar på Android, iPad och dator. iPhone tillåter inte helskärm för
// webbsidor; där får man lägga spelet på hemskärmen i stället.
(() => {
  const d = document, el = d.documentElement;
  const fristaende = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const be = el.requestFullscreen || el.webkitRequestFullscreen;
  if (fristaende || !be || window.FiskeApp) return;      // Android-appen (appen.js) är redan i helskärm
  let gjort = false;
  const forsok = () => {
    if (gjort || d.querySelector('.konto')) return;      // inte medan man skriver sitt namn och lösenord: då försvinner tangentbordet (konto.js)
    gjort = true;
    if (d.fullscreenElement || d.webkitFullscreenElement) return;
    try {
      const p = be.call(el, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  };
  addEventListener('pointerup', forsok, true);
  addEventListener('click', forsok, true);
})();
