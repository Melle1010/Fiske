// ================= BUTIK-fliken: köp spön, beten och båtar =================
// Sortimentet och effekterna finns i utrustning.js. Det spelaren äger sparas i S.utr.
(() => {
const U = window.UTRUSTNING, lista = document.getElementById('butikLista'), flikarna = document.getElementById('butikFlikar');
if (!U || !lista || !flikarna) return;
const SPEL = () => window.SPEL, BS = window.BATSTIL;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
const prickar = (n, max = 5) => `<span class="prickar" aria-label="${n} av ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'pa' : ''}"></i>`).join('')}</span>`;
// prickarna räknas från sämsta till bästa saken i butiken, så att det bästa spöet/båten har fem prickar
const skala = (v, lista, nyckel) => { const vs = lista.map(x => x[nyckel]), lo = Math.min(...vs), hi = Math.max(...vs); return hi > lo ? 1 + Math.round((v - lo) / (hi - lo) * 4) : 1; };
const nivaStorlek = v => skala(v, U.spon, 'storlek');
const nivaSallsynt = v => skala(v, U.spon, 'sallsynt');
const nivaFart = v => skala(v, U.batar, 'fart');

// enkla bilder på sakerna
function bildFor(typ, s) {
  if (typ === 'bat') { const egen = BS && window.utrustning.bat().id === s.id && BS.min(); return `<img src="${egen ? egen.bild.src : s.bild}" alt="" class="sak-bat">`; }      // båten man har visas som man har gjort den (batstil.js)
  if (typ === 'spo') return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M14 70 L112 8" stroke="${s.farg}" stroke-width="5" stroke-linecap="round"/><path d="M14 70 L34 57" stroke="#8a5a33" stroke-width="9" stroke-linecap="round"/><circle cx="40" cy="60" r="9" fill="#d5dbe2" stroke="#6b7c93" stroke-width="3"/><path d="M112 8 Q116 40 104 62" fill="none" stroke="#9aabbd" stroke-width="1.5"/><path d="M104 62 v6 a4 4 0 0 1 -8 0" fill="none" stroke="#6b7c93" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  const f = s.farg, b = {
    mask: `<path d="M20 50 C35 20 50 70 65 40 S95 30 100 50" fill="none" stroke="${f}" stroke-width="10" stroke-linecap="round"/>`,
    majs: [[40, 30], [60, 26], [80, 32], [50, 50], [70, 48], [60, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="9" fill="${f}" stroke="#c99a10" stroke-width="2"/>`).join(''),
    spinnare: `<path d="M20 40 H58" stroke="#6b7c93" stroke-width="3"/><ellipse cx="74" cy="40" rx="20" ry="11" fill="${f}" stroke="#8494a5" stroke-width="2"/><ellipse cx="68" cy="36" rx="7" ry="3" fill="#fff" opacity=".7"/><path d="M94 40 h6 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    fluga: `<path d="M30 40 L80 40" stroke="#4a3020" stroke-width="7" stroke-linecap="round"/><path d="M40 38 C50 10 70 10 82 30 M40 42 C50 70 70 70 82 50" fill="${f}" opacity=".85"/><path d="M80 40 h10 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    rakor: `<path d="M30 50 C30 20 80 15 90 40 C80 34 60 34 52 48 Z" fill="${f}"/><path d="M90 40 l14 -10 M88 44 l16 0" stroke="${f}" stroke-width="3"/>`,
    pirk: `<path d="M18 40 C30 28 80 28 96 40 C80 52 30 52 18 40Z" fill="${f}" stroke="#6b7c93" stroke-width="2"/><path d="M28 36 C45 31 70 31 86 36" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/><path d="M96 40 h6 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    larver: [[34, 34], [52, 46], [70, 32], [86, 48], [46, 60]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" transform="rotate(${i * 37 - 30} ${x} ${y})" fill="${f}" stroke="#b9a582" stroke-width="2"/>`).join(''),
    nattkrypare: `<path d="M14 54 C30 20 46 66 62 36 S90 20 106 46" fill="none" stroke="${f}" stroke-width="13" stroke-linecap="round"/><path d="M14 54 C30 20 46 66 62 36 S90 20 106 46" fill="none" stroke="#b56d5a" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>`,
    wobbler: `<path d="M22 40 C30 24 78 22 94 40 C78 58 30 56 22 40Z" fill="${f}"/><path d="M22 40 C40 44 76 46 94 40 C78 58 30 56 22 40Z" fill="#f2c230"/><circle cx="82" cy="36" r="4" fill="#fff"/><circle cx="83" cy="36" r="2" fill="#111"/><path d="M94 40 L108 48 L100 34Z" fill="#cfe3f2" opacity=".85"/><path d="M40 56 v6 a4 4 0 0 0 8 0 M66 56 v6 a4 4 0 0 0 8 0" fill="none" stroke="#4a5d78" stroke-width="2.5"/>`,
    blackfisk: `<ellipse cx="44" cy="40" rx="22" ry="15" fill="${f}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M62 ${30 + i * 5} C80 ${24 + i * 7} 92 ${30 + i * 5} 108 ${22 + i * 9}" fill="none" stroke="${f}" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="38" cy="36" r="3.5" fill="#fff"/>`,
    lysbete: `<circle cx="60" cy="40" r="26" fill="${f}" opacity=".25"/><circle cx="60" cy="40" r="17" fill="${f}" opacity=".5"/><path d="M42 40 C50 28 72 28 80 40 C72 52 50 52 42 40Z" fill="#e9fffa" stroke="${f}" stroke-width="3"/><path d="M80 40 h10 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    sillbit: `<path d="M24 52 L40 26 H86 L98 52 Z" fill="${f}"/><path d="M24 52 L40 26 H86 L98 52" fill="none" stroke="#e9eef2" stroke-width="4"/><path d="M44 44 H80" stroke="#c96d6d" stroke-width="6"/>`,
  }[s.id] || '';
  return `<svg viewBox="0 0 120 80" aria-hidden="true">${b}</svg>`;
}
function effekter(typ, s) {
  if (typ === 'spo') return `<div class="eff"><span>Större fiskar</span>${prickar(nivaStorlek(s.storlek))}</div><div class="eff"><span>Sällsynta fiskar</span>${prickar(nivaSallsynt(s.sallsynt))}</div>${s.napp < 1 ? `<div class="eff"><span>Snabbare napp</span><b>${Math.round((1 - s.napp) * 100)} %</b></div>` : ''}${s.fler ? `<div class="eff"><span>Fiskar per kast</span><b>upp till ${s.fler.max}</b></div>` : ''}`;
  if (typ === 'bete') return `<div class="eff"><span>Större fiskar</span>${prickar(skala(s.storlek, U.beten, 'storlek'))}</div><div class="eff"><span>Sällsynta fiskar</span>${prickar(skala(s.sallsynt, U.beten, 'sallsynt'))}</div>${s.napp < 1 ? `<div class="eff"><span>Snabbare napp</span><b>${Math.round((1 - s.napp) * 100)} %</b></div>` : ''}${s.fler ? `<div class="eff"><span>Flera fiskar</span><b>lite oftare</b></div>` : ''}`;
  return `<div class="eff"><span>Fart</span>${prickar(nivaFart(s.fart))}</div><div class="eff"><span>Stannar snabbt</span>${prickar(skala(s.broms || 1, U.batar, 'broms'))}</div>`;
}
const LISTA = { spo: 'spon', bete: 'beten', bat: 'batar' };
let flik = 'spo';
const andring = rea => (rea > 0 ? '−' : '+') + Math.abs(rea) + ' %';
function sakKort(typ, s) {
  const u = window.utrustning, ager = u.ager(s.id), anv = u[typ]().id === s.id, pengar = SPEL().S.pengar, pris = u.pris(s);
  let knapp;
  // under en rea (live.js): röd lapp på bilden och det vanliga priset ovanför knappen. Är det dyrare är lappen grå.
  const rea = !ager && pris !== s.pris && window.LIVE.lapp(typ), lapp = rea ? `<span class="rea-lapp${rea < 0 ? ' dyr' : ''}">${andring(rea)}</span>` : '', ord = rea ? `<div class="ord-pris">Vanligt pris <s>${kr(s.pris)}</s></div>` : '';
  const last = !ager && !u.upplast(typ, s);
  if (last) {
    const fore = u.foregaende(typ, s);
    return `<div class="sak last"><div class="sak-bild">${bildFor(typ, s)}<span class="las" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></span>${lapp}</div><div class="sak-text"><h4>${esc(s.namn)}</h4><p>Låst. Köp ${esc(fore ? fore.namn : '')} först.</p></div><div class="sak-knapp">${ord}<button class="knapp liten" disabled><span>Låst · ${kr(pris)}</span></button></div></div>`;
  }
  if (anv) knapp = `<div class="anvands">Används nu</div>${typ === 'bat' && BS ? '<button class="knapp bla liten" data-utseende><span>Ändra utseende</span></button>' : ''}`;
  else if (ager) knapp = `<button class="knapp gron liten" data-anvand="${s.id}"><span>Använd</span></button>`;
  else if (pengar >= pris) knapp = `<button class="knapp guld liten" data-kop="${s.id}"><span>Köp för ${kr(pris)}</span></button>`;
  else knapp = `<button class="knapp liten" disabled><span>${kr(pris)}</span></button><div class="saknas">Du behöver ${kr(pris - pengar)} till</div>`;
  return `<div class="sak${anv ? ' anv' : ''}"><div class="sak-bild">${bildFor(typ, s)}${lapp}</div><div class="sak-text"><h4>${esc(s.namn)}</h4><p>${esc(s.text)}</p>${effekter(typ, s)}</div><div class="sak-knapp">${ord}${knapp}</div></div>`;
}
function rita() {
  flikarna.querySelectorAll('button').forEach(b => {
    b.classList.toggle('vald', b.dataset.f === flik);
    const rea = window.LIVE && window.utrustning.kvar(b.dataset.f) ? window.LIVE.lapp(b.dataset.f) : 0;
    if (rea) b.dataset.rea = andring(rea); else delete b.dataset.rea;
  });
  const u = window.utrustning;
  // spön och båtar: bara det man använder och det som är bättre (sämre saker försvinner, inga dåliga val)
  const synliga = U[LISTA[flik]].filter(s => !u.rangordnat(flik) || u[flik]().id === s.id || u.bättreAn(flik, s));
  lista.innerHTML = synliga.map(s => sakKort(flik, s)).join('');
}
flikarna.onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; flik = b.dataset.f; rita(); };
lista.onclick = e => {
  const sp = SPEL();
  const kop = e.target.closest('[data-kop]');
  if (kop) {
    const id = kop.dataset.kop, sak = U.hitta(U.typAv(id), id);
    if (window.utrustning.kop(id)) {
      sp.toast(`Du köpte ${sak.namn}!`);
      try { sp.LJ.kop(); } catch (err) {}
      const [x, y] = sp.centrum(kop); sp.burst(x, y, 14, { form: 'mynt', fart: 7, upp: 5, st: 8, liv: 50 });
      rita();
    }
    return;
  }
  if (e.target.closest('[data-utseende]')) { BS.oppna(); return; }
  const anv = e.target.closest('[data-anvand]');
  if (anv) { window.utrustning.anvand(anv.dataset.anvand); rita(); }
};
// rita om när fliken öppnas (pengarna kan ha ändrats)
document.getElementById('flikar').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && b.dataset.v === 'butik') rita(); });
window.utrustning.vidAndring(rita);              // något köptes, eller kom från dashboarden (gavor.js)
if (BS) BS.vidBild(b => { if (flik === 'bat' && (!b || b.egen)) rita(); });      // båten har fått ett nytt utseende
if (window.LIVE) window.LIVE.vidAndring(rita);   // en rea började eller slutade
rita();
})();
