// Knappen "Ändra utseende" på kortet för båten man har (Butik, Båtar). I spelet blir det en rad i butik.js.
const lista = document.getElementById('butikLista'), S = window.SPEL.S;
let laddar = null, bild = null;
function satt() {
  const kort = lista.querySelector('.sak.anv'), b = window.utrustning.bat();
  if (!kort || !kort.querySelector('.sak-bat')) return;
  if (bild) kort.querySelector('.sak-bat').src = bild;             // kortet visar båten så som man har gjort den
  if (kort.querySelector('.bd-oppna')) return;
  const k = document.createElement('button'); k.className = 'knapp liten bd-oppna'; k.innerHTML = '<span>Ändra utseende</span>';
  k.onclick = async () => { const D = await (laddar || (laddar = import('./design.js'))); D.oppna({ bat: b.id, stil: S.batstil, spelare: window.BATSPELARE, klar(stil, ny) { S.batstil = stil; bild = ny; satt(); } }); };
  kort.querySelector('.sak-knapp').appendChild(k);
}
new MutationObserver(satt).observe(lista, { childList: true });
document.querySelector('#butikFlikar [data-f=bat]').click(); satt();
