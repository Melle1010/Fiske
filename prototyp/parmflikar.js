// ================= PÄRMFLIKARNA i Butik och Index: byta sida =================
// Kortet överst står alltid kvar, det byter bara färg (style.css). Det som hör till fliken glider i sidled: ligger den nya
// fliken till höger kommer dess sida in från höger. Sidorna ligger på samma plats i en .flikbyte, och bara en av dem syns
// (de andra har hidden). Trycker man på en ny flik mitt i ett byte fortsätter allt därifrån det är.
window.PARMFLIKAR = (() => {
const lugn = matchMedia('(prefers-reduced-motion: reduce)'), TID = { duration: 340, easing: 'cubic-bezier(.25,.8,.3,1)' };
const pagar = new WeakMap();      // .flikbyte -> animationerna som är igång
const lage = el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;

function glid(ny) {
  const ruta = ny.parentNode, sidor = [...ruta.children], gammal = sidor.find(x => x !== ny && !x.hidden && !x.classList.contains('lamnar'));
  if (!gammal) return;
  const bredd = ruta.offsetWidth + 16, hall = sidor.indexOf(ny) > sidor.indexOf(gammal) ? 1 : -1, hojd = ruta.offsetHeight;
  const fran = ny.hidden ? hall * bredd : lage(ny), ut = lage(gammal);
  for (const a of pagar.get(ruta) || []) a.cancel();
  for (const x of sidor) { x.hidden = x !== ny && x !== gammal; x.classList.toggle('lamnar', x === gammal); }
  const klar = () => { gammal.hidden = true; gammal.classList.remove('lamnar'); };
  if (lugn.matches) { pagar.delete(ruta); klar(); return; }
  const flytt = (el, a, b, tona) => el.animate({ transform: [`translateX(${a}px)`, `translateX(${b}px)`], ...tona }, { ...TID, fill: 'forwards' });
  // på breda skärmar når listan inte ut ur bild, så där tonas den också bort. Kortet klipper sitt innehåll vid kanten.
  const kort = ruta.classList.contains('kort'), bred = !kort && ruta.getBoundingClientRect().left > 40, bort = flytt(gammal, ut, -hall * bredd, bred && { opacity: [1, 0] });
  const alla = [bort, flytt(ny, fran, 0, bred && { opacity: [.2, 1] })], nyHojd = ruta.offsetHeight;
  if (kort && nyHojd !== hojd) alla.push(ruta.animate({ height: [hojd + 'px', nyHojd + 'px'] }, TID));
  pagar.set(ruta, alla);
  bort.onfinish = () => { klar(); alla.forEach(a => a.cancel()); pagar.delete(ruta); };
}

// visar sidorna i nya, en för varje .flikbyte
function byt(...nya) {
  // är den nya sidan kortare får den inte hoppa om man har rullat ner en bit
  const vy = nya[0].closest('.vy'), rullat = Math.max(scrollY, document.body.scrollTop) > 0;
  vy.style.minHeight = rullat ? innerHeight - vy.getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById('app')).paddingBottom) + 'px' : '';
  nya.forEach(glid);
}
document.getElementById('flikar').addEventListener('click', () => document.querySelectorAll('.vy').forEach(v => { v.style.minHeight = ''; }));
return { byt };
})();
