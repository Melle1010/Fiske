// Välj bakgrundsvariant för flikarna (förhandsvisning i Testa tills Melvin har valt en)
(() => {
  const NAMN = ['Ingen', '1. Miljö', '2. Stora former', '3. Ränder och rutor'];
  const satt = v => { document.documentElement.classList.remove('bgv1', 'bgv2', 'bgv3'); if (v) document.documentElement.classList.add('bgv' + v); };
  let v = +(localStorage.getItem('fiske-bgv') || 0);
  satt(v);
  const vy = document.getElementById('vy-testa'); if (!vy) return;
  const kort = document.createElement('div'); kort.className = 'kort bgval';
  kort.innerHTML = '<h2>Bakgrund på flikarna</h2><p class="sub">Prova varianterna och titta sedan på Butik, Hinken, Akvarium och Index.</p><div class="bgval-rad"></div>';
  const rad = kort.querySelector('.bgval-rad');
  const rita = () => rad.innerHTML = NAMN.map((n, i) => `<button class="bgval-knapp${i === v ? ' vald' : ''}" data-bgv="${i}">${n}</button>`).join('');
  rad.onclick = e => { const b = e.target.closest('[data-bgv]'); if (!b) return; v = +b.dataset.bgv; localStorage.setItem('fiske-bgv', v); satt(v); rita(); };
  rita(); vy.prepend(kort);
})();
