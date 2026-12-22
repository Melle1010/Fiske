// ================= RESAN: bryggan, biljetten och skeppet till nästa värld =================
// I det sista området i varje värld ligger ett skepp vid en brygga. Åker man dit visas ett kort: först vad som krävs för biljetten till nästa
// värld (samma sorts kort som fiskekorten i omraden.js), och de världar man redan har varit i. Att åka dit igen är alltid gratis.
// I en ny värld ligger en brygga nära platsen där man börjar, så att man alltid kan åka tillbaka.
//
// Det finns inget att se förrän det finns mer än en färdig värld (VARLD.flera i varld.js).
//   S.biljetter = { världens id: när man köpte den (ms) }      gäller i alla världar
//   S.varldsinfo = { världens id: { xp, arter, sagor, omraden, klar } }      skrivs när man åker därifrån (sparning.js bytVarld)
// Bryggorna: VARLD.data.bryggor = [{ x, y, v, sista }]. (x, y) = där bryggan möter land, v = åt vilket håll den går ut, sista = härifrån går båten till nästa värld
(() => {
const V = window.VARLD, B = window.__bat, SPEL = window.SPEL, scen = document.querySelector('#vy-bat .bat-scen');
if (!V || !B || !SPEL || !scen) return;
const S = () => SPEL.S, { esc, kr } = SPEL, FLAGGA = 'fiske-varldsresa';
const BRYGGOR = V.hemma ? [{ x: 28540, y: 8200, v: Math.PI, sista: true }] : V.data.bryggor || [];
const UT = 430, BRED = 130, SKEPP = { langd: 1250, bredd: 330 };      // bryggans längd och bredd, och skeppet som ligger tvärs över änden (världsenheter, träekan är 300)
const NARA = 780, BORTA = 1500, KORT_TID = 14;
for (const b of BRYGGOR) { const c = Math.cos(b.v), s = Math.sin(b.v), d = UT + SKEPP.bredd / 2 + 10; Object.assign(b, { sx: b.x + c * d, sy: b.y + s * d, sv: b.v + Math.PI / 2, avvisad: false }); }

// ---------------- vart kan man åka? ----------------
const biljett = id => id === 'norden' || !!(S().biljetter && S().biljetter[id]);
const dit = () => V.LISTA.filter(v => v.id !== V.id && V.finns(v.id) && biljett(v.id));
const nasta = b => b.sista ? V.LISTA.find(v => v.fran === V.id && V.finns(v.id) && !biljett(v.id)) : null;
const antalArter = () => Object.keys(S().idx).length;
const oppna = () => { const U = window.UPPLASNING, L = U ? U.lista : []; return [L.filter(o => U.upplast(o.id)).length, L.length]; };
const kan = v => { const [n, m] = oppna(); return n >= m && antalArter() >= v.biljett.arter && S().pengar >= v.biljett.kr; };
// { xp, arter ... } om världen man lämnar, till leveln, indexet och kortet vid bryggan
const info = () => ({ xp: window.PROFIL.varldsXp, arter: antalArter(), sagor: Object.keys(S().saga || {}).length, omraden: oppna()[0], klar: antalArter() >= window.ARTER.length, t: Date.now() });

// ---------------- åka ----------------
let pagar = false;
function tacke(v) {      // havet och skeppet som täcker skärmen medan sidan laddas om. Samma sak ritas av index.html när den nya världen startar
  const d = document.createElement('div'); d.className = 'resa-tacke'; d.innerHTML = `<div class="resa-hav"><img src="img/resa/skepp-sida.webp" alt=""></div><b>${esc(v.namn)}</b>`; document.body.appendChild(d); return d;
}
async function res(id) {
  const v = V.hitta(id); if (pagar || !v || id === V.id || !V.finns(id) || !biljett(id)) return false;
  pagar = true; stang();
  if (window.LJUD) [196, 147].forEach((f, i) => window.LJUD.not(f, i * .5, .9, .16));      // skeppets tuta
  if (window.Dagbok) window.Dagbok.skriv('varld', id);
  const d = tacke(v); await new Promise(ok => setTimeout(ok, 1100));
  const forsta = !(S().varldar && S().varldar[id]);
  try { sessionStorage.setItem(FLAGGA, JSON.stringify([id, v.namn, forsta && id !== 'norden' ? 1 : 0])); } catch (e) {}
  if (window.SPARNING.bytVarld(S(), id, info())) location.reload();
  else { d.remove(); pagar = false; try { sessionStorage.removeItem(FLAGGA); } catch (e) {} }      // gick inte att spara: stanna kvar
  return true;
}
function kop(v) {
  if (!kan(v)) return;
  S().pengar -= v.biljett.kr; (S().biljetter = S().biljetter || {})[v.id] = Date.now(); SPEL.spara(); SPEL.ritaPengar();
  if (window.Dagbok) window.Dagbok.skriv('biljett', v.id, v.biljett.kr);
  res(v.id);
}

// ---------------- kortet ----------------
let kort = null, vid = null, visat = 0, senast = '';
const bild = v => `img/varldar/${v.id}/kort.webp`;
const krav = (ok, text) => `<div class="omr-krav ${ok ? 'ok' : ''}"><i aria-hidden="true"></i><span>${text}</span></div>`;
function biljettDel(v) {
  const [n, m] = oppna(), a = antalArter(), p = S().pengar, okO = n >= m, okA = a >= v.biljett.arter, okP = p >= v.biljett.kr;
  return `<div class="omr-sjo"><div class="omr-bild resa-bild" style="background-image:url(${bild(v)})"><b>${esc(v.namn)}</b><span>${v.arter} nya arter, och allt börjar om från början</span></div></div>
    <div class="omr-kop"><div class="omr-kraven">${krav(okO, okO ? 'Alla områden' : `${n} av ${m} områden`)}${krav(okA, okA ? `${v.biljett.arter} arter` : `${a} av ${v.biljett.arter} arter`)}</div>
    ${okP ? `<button class="knapp gron" data-kop="${v.id}" ${okO && okA ? '' : 'disabled'}><span>Köp biljett ${kr(v.biljett.kr)}</span></button>`
      : `<div class="spar"><i style="width:${(p / v.biljett.kr * 100).toFixed(1)}%"></i><b>${Math.floor(p).toLocaleString('sv-SE')} av ${kr(v.biljett.kr)}</b></div>`}</div>`;
}
const platsRad = v => { const i = (S().varldsinfo || {})[v.id]; return `<button class="resa-rad" data-res="${v.id}"><img src="${bild(v)}" alt=""><span><b>${esc(v.namn)}</b><small>${i ? `${i.arter} av ${v.arter} arter` : `${v.arter} arter`}</small></span><em>Åk</em></button>`; };
function visa(b) {
  stang(); const v = nasta(b), L = dit(); if (!v && !L.length) return;
  kort = document.createElement('div'); kort.className = 'omr-kort resa-kort'; kort.setAttribute('role', 'dialog'); kort.setAttribute('aria-label', 'Skeppet');
  kort.innerHTML = `${L.length ? `<div class="resa-lista"><h3>Vart vill du åka?</h3>${L.map(platsRad).join('')}</div>` : ''}${v ? biljettDel(v) : ''}<div class="omr-kop"><button class="knapp vit-bla" data-a="stang"><span>Inte nu</span></button></div>`;
  const f = document.getElementById('flikar').getBoundingClientRect(); kort.style.bottom = (f.width > f.height ? Math.max(0, innerHeight - f.top) : 0) + 14 + 'px';
  kort.onclick = e => { const r = e.target.closest('[data-res]'), k = e.target.closest('[data-kop]'); if (r) res(r.dataset.res); else if (k) kop(V.hitta(k.dataset.kop)); else if (e.target.closest('[data-a=stang]')) avvisa(); else visat = 0; };
  scen.appendChild(kort); vid = b; senast = nyckel();
}
const nyckel = () => [Math.floor(S().pengar), antalArter(), oppna()[0]].join();
function stang() { if (kort) kort.remove(); kort = vid = null; }
function avvisa() { if (!kort) return; const k = kort; vid.avvisad = true; kort = vid = null; k.classList.add('borta'); setTimeout(() => k.remove(), 300); }

// ---------------- på kartan ----------------
const skepp = new Image(), brygga = new Image(); if (V.flera) { skepp.src = 'img/resa/skepp.webp'; brygga.src = 'img/resa/brygga.webp'; }
let forra = 0, start = true;
function rita(ctx, t) {
  if (!V.flera) return;
  const dt = Math.min(.5, Math.max(0, t - forra)), mx = B.W / 2 / B.skala + 900, my = B.H / B.skala + 900; forra = t;
  for (const b of BRYGGOR) {
    if (Math.abs(b.sx - B.kam.x) < mx && Math.abs(b.sy - B.kam.y) < my) {
      const g = Math.sin(t * .9) * 5;
      if (brygga.naturalWidth) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.v); ctx.drawImage(brygga, -70, -BRED / 2, UT + 70, BRED); ctx.restore(); }
      if (skepp.naturalWidth) { ctx.save(); ctx.translate(b.sx + Math.cos(b.v) * g, b.sy + Math.sin(b.v) * g); ctx.rotate(b.sv); ctx.drawImage(skepp, -SKEPP.langd / 2, -SKEPP.bredd / 2, SKEPP.langd, SKEPP.bredd); ctx.restore(); }
    }
    const d = Math.hypot(b.sx - B.bat.x, b.sy - B.bat.y);
    if (start && d < BORTA) b.avvisad = true;                    // man har just kommit hit med skeppet, eller startat spelet här
    if (d > BORTA) b.avvisad = false;
    if (d < NARA && !b.avvisad && vid !== b && B.fiske.fas === 'sitter' && !pagar && document.getElementById('vy-bat').classList.contains('aktiv')) { visat = 0; visa(b); }
    if (vid === b) { if (d > BORTA) stang(); else if (nyckel() !== senast) visa(b); else if ((visat += dt) > KORT_TID || B.fiske.fas !== 'sitter' && B.fiske.fas !== 'ror') avvisa(); }
  }
  start = false;
}
// skeppet är i vägen för båten: avståndet till dess sida, som en rundad ruta
const hinder = window.batHinder;
if (V.flera) window.batHinder = (x, y) => {
  let m = hinder ? hinder(x, y) : 1e9;
  for (const b of BRYGGOR) { const dx = x - b.sx, dy = y - b.sy, c = Math.cos(b.sv), s = Math.sin(b.sv), u = Math.abs(dx * c + dy * s) - SKEPP.langd / 2 + 120, w = Math.abs(-dx * s + dy * c); m = Math.min(m, Math.hypot(Math.max(0, u), w) - SKEPP.bredd / 2); }
  return m;
};
// trycker man på skeppet visas kortet igen
function tryckt(x, y) { if (!V.flera) return null; const b = BRYGGOR.find(b => Math.hypot(b.sx - x, b.sy - y) < SKEPP.langd / 2); if (!b) return null; b.avvisad = false; return { x: b.sx + Math.cos(b.v) * 420, y: b.sy + Math.sin(b.v) * 420 }; }

// ---------------- framme ----------------
function framme() {
  const d = document.getElementById('resaTacke'); if (!d) return;
  const [, namn, forsta] = JSON.parse(d.dataset.resa || '[]'), t0 = performance.now();
  const klar = setInterval(() => {
    if (!B.klar && performance.now() - t0 < 12000) return;
    clearInterval(klar); d.classList.add('borta'); setTimeout(() => d.remove(), 900);
    if (forsta) setTimeout(valkommen, 900, namn);
  }, 100);
}
function valkommen(namn) {
  const f = document.createElement('div'); f.className = 'omr-fest resa-fest'; f.setAttribute('role', 'status');
  f.innerHTML = `<div class="omr-fest-kort"><div class="omr-bild resa-bild" style="background-image:url(${bild(V.nu)})"></div><p class="omr-liten">Välkommen till</p><h2>${esc(namn)}</h2><p>Här finns ${V.nu.arter} nya arter att fånga. Skeppet ligger kvar om du vill åka hem.</p><button class="knapp gron"><span>Nu fiskar vi!</span></button></div>`;
  const bort = () => { f.classList.add('borta'); setTimeout(() => f.remove(), 400); }; f.querySelector('button').onclick = bort; scen.appendChild(f);
  if (window.LJUD) [392, 523, 659, 784].forEach((x, i) => window.LJUD.not(x, .05 + i * .15, i === 3 ? 1.1 : .35, .15));
}
framme();

window.RESA = { rita, res, tryckt, BRYGGOR, SKEPP, UT, BRED, visa: () => visa(BRYGGOR[BRYGGOR.length - 1]), valkommen, info, biljett, get oppet() { return !!kort; } };
})();
