// ================= SPELET SOM ANDROID-APP =================
// Appen på Google Play (mappen android/) visar det här spelet i helskärm och lägger till window.FiskeApp. I en vanlig webbläsare finns den
// inte, och då gör den här filen ingenting. Appen är bara ett skal: allt som ändras i spelet kommer in i appen av sig själv.
(() => {
const APP = window.FiskeApp; if (!APP) return;

// startbilden ligger kvar tills kartan är ritad, eller tills man ska logga in
const klocka = setInterval(() => { if (!(window.__bat && window.__bat.klar) && !document.querySelector('.konto')) return; clearInterval(klocka); APP.klar(); }, 60);

// skärmen hålls tänd (autofiske.js, akvarievila.js). Appens webbläsare kan inte det själv, så appen gör det. Låset släpps när man byter app, som i Chrome
let antal = 0;
Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { async request() {
  let kvar = true; if (++antal === 1) APP.vaken(true);
  const las = { get released() { return !kvar; }, async release() { if (!kvar) return; kvar = false; alla.delete(las); if (!--antal) APP.vaken(false); } }; alla.add(las); return las;
} } });
const alla = new Set(); document.addEventListener('visibilitychange', () => { if (document.hidden) for (const l of [...alla]) l.release(); });

// Bakåt på telefonen, från appen. Stänger det som är öppet, ett steg i taget, och svarar false när det inte finns något kvar: då läggs appen undan.
// Bakåt får aldrig välja åt spelaren eller förstöra något: på ett fångstkort (Behåll eller Sälj), mitt i en kamp och vid en boss händer ingenting.
window.FISKE_BAK = () => {
  const en = s => document.querySelector(s), B = window.__bat, tryck = el => { el.click(); return true; };
  if (window.AkvarieVila && window.AkvarieVila.lage) { window.AkvarieVila.vackas(); return true; }
  if (window.BATSTIL && window.BATSTIL.oppen) { const k = en('.bd.redo .bd-klar'); return k ? tryck(k) : true; }
  const kort = [...document.querySelectorAll('#lager > *')].pop();
  if (kort) {
    const x = kort.querySelector('.stang'); if (x) return tryck(x);
    if (kort.querySelector('.konto')) return false;      // inloggningen går inte att stänga
    if (kort.querySelector('.blad')) kort.remove(); return true;
  }
  const skylt = en('.omr-kort:not(.borta) [data-a=stang]'); if (skylt) return tryck(skylt);
  if (en('.omr-fest, .byte-scen, .resa-tacke')) return true;
  if (B && B.fiske && B.fiske.fas === 'boss') return true;
  const sluta = en('.pov-sluta.syns'); if (sluta) return tryck(sluta);
  if ((window.POV3D && window.POV3D.aktiv) || (window.Fiske && window.Fiske.upptagen) || (B && B.fiske && !['sitter', 'ror'].includes(B.fiske.fas))) return true;
  const bat = en('#flikar [data-v=bat]'); return bat && !bat.classList.contains('vald') ? tryck(bat) : false;
};
})();
