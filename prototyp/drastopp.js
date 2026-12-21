// Telefonens "dra neråt för att ladda om" ska aldrig starta om spelet.
// style.css (overscroll-behavior) räcker på Android, men iPhone bryr sig inte
// om det. Därför stoppas draget här när det inte finns något att rulla uppåt.
(() => {
  let x0 = 0, y0 = 0;
  const kanRullaUpp = el => {
    for (; el && el !== document.documentElement; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (el.scrollTop > 0 && /auto|scroll/.test(s.overflowY)) return true;
      if (s.position === 'fixed') return false; // det som ligger bakom rullar inte med
    }
    return false;
  };
  addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true, capture: true });
  addEventListener('touchmove', e => {
    if (!e.cancelable || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    // under 5 px är det ett vanligt tryck med lite darr på handen
    if (dy > 0 && Math.hypot(dx, dy) >= 5 && !kanRullaUpp(e.target)) e.preventDefault();
  }, { passive: false, capture: true });
})();
