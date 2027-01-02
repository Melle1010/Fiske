// ================= PÅ ANDROID-TELEFONER SPELAR MAN I APPEN (Melvin 2027-01-02) =================
// Webbplatsen är stängd i webbläsaren på Android-telefoner och visar telefon.html i stället, som skickar en vidare till appen på Google Play.
// Datorer, surfplattor och iPhone har kvar spelet som vanligt. Appen visar samma webbplats men har window.FiskeApp, och stängs aldrig.
// Laddas först av allt i index.html, så att resten av spelet inte hinner hämtas.
//
// INGET SPARAT SPEL FÅR GÅ FÖRLORAT: appen har ett eget lager och ser inte spelet i webbläsaren. Det följer med genom kontot (konto.js). Därför kontrolleras det
// först att allt som finns här ligger på kontot (sparläget nedan). Spelet startar då bakom ett täcke, så att den vanliga koden i konto.js laddar upp det,
// slår ihop det med det som har hänt på andra enheter, eller låter den som saknar konto välja namn och lösenord. Inget tas någonsin bort ur webbläsaren.
//
// lage() är var spelet i den här webbläsaren finns:
//   'ny'     det finns inget spel här
//   'klar'   allt ligger på kontot, det är bara att logga in i appen
//   'auto'   man är inloggad men det är inte kontrollerat att allt är uppladdat: det görs direkt, av sig självt
//   'spara'  spelet finns bara här. Man behöver välja namn och lösenord (eller logga in igen) först
// Prov: node test/bara-appen.js. På den egna datorn är inget stängt utan ?stangt i adressen.
(() => {
const SPELET = 'fiske-prototyp-v1', KLART = 'fiske-app-klar', STARTA = 60, SPARA = 20;      // så många sekunder får spelet ta på sig att starta, och sedan att nå kontot, innan vi säger att det inte gick
const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), fraga = new URLSearchParams(location.search), sida = document.currentScript.dataset.sida, u = navigator.userAgent;
const appen = !!window.FiskeApp || /FiskeApp\//.test(u);
const telefon = /Android/.test(u) ? /Mobile/.test(u) : /Linux/.test(u) && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 500;      // det andra är en telefon som har bett om webbplatsen för datorer
const stangt = telefon && !appen && (location.hostname === 'melle1010.github.io' || (lokal && fraga.has('stangt')));

const las = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, tolka = t => { try { const x = JSON.parse(t); return x && typeof x === 'object' ? x : null; } catch (e) { return null; } };
const nagot = x => !!x && typeof x === 'object' && Object.keys(x).length > 0;
function lage() {
  const text = las(SPELET) || las(SPELET + '-kopia'), s = tolka(text), konto = tolka(las('fiske-konto')) || {}, p = (s && s.profil) || {}, k = tolka(las(KLART));
  const tomt = !text || (!!s && !(nagot(s.idx) || nagot(s.saga) || nagot(s.hink) || nagot(s.akv) || s.pengar || s.varldsinfo || las(SPELET + '-fore')));      // som tomt() i konto.js
  if (fraga.has('sparat')) return 'klar';
  if (k && p.id && k.id === p.id && (p.tid || 0) <= k.tid + 60) return 'klar';      // har man spelat mer här sedan dess (om webbplatsen har varit öppen igen) sparas det en gång till
  return konto.token ? 'auto' : tomt ? 'ny' : 'spara';
}
const till = (fil, mer = {}) => { const q = new URLSearchParams(lokal ? location.search : ''); for (const k of ['spara', 'sparat', 'fel']) q.delete(k); for (const k in mer) q.set(k, mer[k]); return fil + (String(q) ? '?' + q : ''); };
const B = window.BARA_APPEN = { stangt, sparar: false, lage, till, fel: fraga.has('fel'), get konto() { return tolka(las('fiske-konto')) || {}; } };

if (sida === 'telefon') {      // telefon.html
  if (!stangt) location.replace(till('./')); else if (!B.fel && lage() === 'auto') location.replace(till('./'));
  return;
}
if (!stangt) return;
const l = lage(), vill = fraga.get('spara');      // spara = man har tryckt på Spara mitt spel, losen = man har glömt sitt lösenord och vill välja ett nytt
if (l === 'auto' || (vill && l === 'spara') || (vill === 'losen' && l === 'klar')) sparlage(); else location.replace(till('telefon.html'));

// ---------------- sparläget ----------------
function sparlage() {
  B.sparar = true; document.documentElement.classList.add('sparar');
  try { sessionStorage.setItem('fiske-konto-vill', '1'); sessionStorage.removeItem('fiske-konto-paus'); } catch (e) {}      // det är det här spelet som ska upp, även om det är öppet på en annan enhet (konto.js)
  const stil = document.createElement('style');
  stil.textContent = `html.sparar body::before{content:'';position:fixed;inset:0;z-index:99;background:#e3ecf5}
    html.sparar .spartext{position:fixed;left:24px;right:24px;top:50%;z-index:99;transform:translateY(-50%);margin:0;text-align:center;font:800 24px/1.35 'Nunito',system-ui,sans-serif;color:#143a5e}
    html.sparar #lager{z-index:100} html.sparar #lager>:not(.konto-skym){display:none}`;
  document.head.append(stil);
  let t0 = performance.now(), startat = false, jobbar = false, fragat = vill !== 'losen', text = null; const ga = (fil, mer) => { clearInterval(klocka); location.replace(till(fil, mer)); };
  const klocka = setInterval(async () => {
    if (!text && window.TXT && document.body) { text = document.createElement('p'); text.className = 'spartext'; text.setAttribute('role', 'status'); text.textContent = TXT('Sparar ditt spel …'); document.body.append(text); }
    const nu = performance.now(), K = window.KONTO, S = window.SPEL && window.SPEL.S; if (jobbar) return;
    if (document.hidden || document.querySelector('.konto')) { t0 = nu; return; }      // man skriver sitt namn och lösenord
    const redo = !!(K && S && S.profil && S.profil.id); if (redo && !startat) { startat = true; t0 = nu; }
    if (redo && K.klar) {
      if (!fragat) { fragat = true; K.nyttLosen(); return; }
      jobbar = true; window.SPEL.spara(); const svar = await K.skicka();
      if (svar && svar.ok) {
        const { id, tid } = S.profil; window.SPARNING.pausa(); try { localStorage.setItem(KLART, JSON.stringify({ id, tid })); } catch (e) {}
        ga('telefon.html', lage() === 'klar' ? {} : { sparat: 1 }); return;      // sparat: telefonen är full, så det gick inte att minnas
      }
      jobbar = false;
    }
    if (nu - t0 > (startat ? SPARA : STARTA) * 1000 || navigator.onLine === false) ga('telefon.html', { fel: 1 });
  }, 250);
}
})();
