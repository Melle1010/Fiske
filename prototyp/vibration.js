// ================= VIBRATIONER =================
// Små klickiga vibrationer medan man kämpar med fisken (drillningen i bat.js), som spärren i en riktig rulle,
// och ett klick när Kasta-knappen blir guld eller diamant.
// Android: navigator.vibrate. iPhone saknar det; där används det lilla klick som iOS 17.4–26.4 ger när ett
// reglage (input switch) slås om. Nyare iPhone och iPad vibrerar inte, och då händer ingenting.
// Styrkan går inte att ställa in, bara hur länge och hur ofta det vibrerar. Allt är hälften av vad det var från början
// (Melvin 2026-12-23), men inget är kortare än 9 ms, för då känns det inte alls på vissa telefoner.
(function () {
  const r = (a, b) => a + Math.random() * (b - a);
  const kan = typeof navigator.vibrate === 'function';
  const iPhone = !kan && /iPhone/.test(navigator.userAgent);
  const MAX_DELAR = 99;            // Chrome kapar längre mönster
  let timrar = [];

  // klicken under en drillning: [{ t, ms }], t och ms i millisekunder.
  // Varje varv på veven går från glesa till täta klick. Finare fisk (nivå n) rycker fler gånger: kraftigare, snabba klick.
  function klicken(dur, n) {
    const slut = dur * 1000, ryck = [], ut = [];
    const antal = 1 + Math.min(3, Math.floor((n || 0) / 2));
    for (let i = 0; i < antal; i++) ryck.push(slut * (i + r(.35, .65)) / antal);
    for (let t = 0; t < slut - 60;) {
      const drar = ryck.some(x => t >= x && t < x + 240);
      ut.push({ t: Math.round(t), ms: drar ? 13 : 9 });
      t += drar ? 84 : 172 - 58 * ((t / 690) % 1);
    }
    return ut;
  }
  function monster(k) {            // [vibrera, paus, vibrera, ...]
    const m = [];
    k.forEach((x, i) => { m.push(x.ms); if (k[i + 1]) m.push(k[i + 1].t - x.t - x.ms); });
    return m.slice(0, MAX_DELAR);
  }
  function iosKlick() {
    const l = document.createElement('label'), i = document.createElement('input');
    i.type = 'checkbox'; i.setAttribute('switch', '');
    l.style.display = 'none'; l.appendChild(i);
    l.addEventListener('click', e => e.stopPropagation());
    document.head.appendChild(l); l.click(); l.remove();
  }
  function stopp() {
    timrar.forEach(clearTimeout); timrar = [];
    if (kan) navigator.vibrate(0);
  }
  window.VIBRATION = {
    drill(dur, n) {
      stopp();
      const k = klicken(dur, n);
      if (kan) navigator.vibrate(monster(k));
      else if (iPhone) k.forEach(x => { if (x.t) timrar.push(setTimeout(iosKlick, x.t)); else iosKlick(); });
    },
    // fisken släpper från vattnet: en lite fylligare duns som avslutar kampen (ersätter det som är kvar av mönstret)
    upp() { stopp(); if (kan) navigator.vibrate(14); else if (iPhone) iosKlick(); },
    // man tar tag i fisken i luften (svep.js): ett litet klick
    grepp() { stopp(); if (kan) navigator.vibrate(9); else if (iPhone) iosKlick(); },
    // båtens turbo slår till (turbo.js): ett litet klick och en stöt
    turbo() { stopp(); if (kan) navigator.vibrate([9, 40, 22]); else if (iPhone) iosKlick(); },
    // Kasta-knappen blir guld eller diamant: ett litet klick
    plats(niva) { stopp(); if (kan) navigator.vibrate(niva === 'diamant' ? 11 : 9); else if (iPhone) iosKlick(); },
    // vita hajen biter (haj.js): två stötar, den andra längre
    haj() { stopp(); if (kan) navigator.vibrate([45, 40, 110]); else if (iPhone) iosKlick(); },
    stopp,
  };
})();
