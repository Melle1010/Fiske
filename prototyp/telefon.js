// Sidan som Android-telefoner får i stället för spelet (telefon.html). Vilka det gäller och hur spelet sparas först står i bara-appen.js.
(() => {
const B = window.BARA_APPEN; if (!B.stangt) return;
// Så länge appen bara är i sluten test är det här sidan där man går med i testet. När appen är ute för alla: byt PUBLIK till true
const PUBLIK = false, APPEN = PUBLIK ? 'https://play.google.com/store/apps/details?id=com.molfie.fiske' : 'https://play.google.com/apps/testing/com.molfie.fiske';
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), lage = B.lage(), k = B.konto;
const knapp = (href, text, farg) => `<a class="knapp ${farg}" href="${esc(href)}"><span>${text}</span></a>`, hamta = farg => knapp(APPEN, TXT('Hämta appen'), farg);
const sparat = lage === 'klar', kvar = lage === 'spara' || lage === 'auto';      // kvar = spelet finns bara här, eller är inte kontrollerat

document.title = TXT('Fiske finns som app');
document.getElementById('kort').innerHTML = `<h1>${TXT('Spela i appen')}</h1>
  <p>${TXT('På telefonen spelar du Fiske i appen från Google Play.')}</p>
  ${sparat ? `<div class="spelet"><b>${TXT('Ditt spel är sparat')}</b><p>${k.namn ? TXT`Logga in i appen med namnet ${`<strong>${esc(k.namn)}</strong>`} och ditt lösenord. Då är allt kvar.` : TXT('Logga in i appen med ditt namn och lösenord. Då är allt kvar.')}</p>${k.token ? `<a class="lank" href="${esc(B.till('./', { spara: 'losen' }))}">${TXT('Jag har glömt lösenordet')}</a>` : ''}</div>` : ''}
  ${kvar ? `<div class="spelet"><b>${B.fel ? TXT('Det gick inte att spara spelet') : TXT('Spara ditt spel först')}</b><p>${B.fel ? TXT('Det ligger kvar på telefonen. Kolla att du har internet och försök igen.') : TXT('Det finns ett spel på den här telefonen. Spara det, så finns allt kvar när du loggar in i appen.')}</p>${knapp(B.till('./', { spara: 1 }), B.fel ? TXT('Försök igen') : TXT('Spara mitt spel'), 'gron monster-gron')}</div>` : ''}
  ${hamta(kvar ? 'vit-bla' : 'gron monster-gron')}
  ${PUBLIK ? '' : `<p class="not">${TXT('Appen testas just nu, så alla kan inte hämta den än.')}</p>`}
  <p class="not">${TXT('På dator och surfplatta spelar du här på webbplatsen.')}</p>`;
document.getElementById('kort').append(SPRAK.val());
// kommer man tillbaka hit från Google Play eller sparläget ska sidan stämma
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
