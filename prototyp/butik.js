// ================= BUTIK-fliken: köp spön, beten och båtar =================
// Sortimentet och effekterna finns i utrustning.js. Det spelaren äger sparas i S.utr.
(() => {
const U = window.UTRUSTNING, lista = document.getElementById('butikLista'), flikarna = document.getElementById('butikFlikar'), sida = document.getElementById('butikSida');
if (!U || !lista || !flikarna) return;
const SPEL = () => window.SPEL, BS = window.BATSTIL;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kr = n => Math.round(n).toLocaleString(SPRAK.lokal) + ' kr';
// bilder på sakerna
function bildFor(typ, s) {
  if (typ === 'bat') { const egen = BS && window.utrustning.bat().id === s.id && BS.min(); return `<img src="${egen ? egen.bild.src : s.bild}" alt="" class="sak-bat">`; }      // båten man har visas som man har gjort den (batstil.js)
  if (typ === 'spo') return `<img src="${window.VARLD.bild('spon/' + s.id + '.webp')}" alt="" width="400" height="400" loading="lazy" class="sak-spo">`;   // samma modell som i 3D-vyn (spon/bilder.cjs)
  return `<img src="${window.VARLD.bild('beten/' + s.id + '.webp')}" alt="" width="330" height="220" loading="lazy" class="sak-bete">`;      // tas av butik/bilder.cjs
}
// staplarna: det mörkgröna är det man har nu, det ljusa hur mycket bättre det blir. Logaritmisk skala från den sämsta till den bästa
// saken i butiken, så att varje steg syns ungefär lika mycket (inga siffror: de är dolda, Melvin)
const EGENSKAPER = { spo: [['Större fiskar', x => x.storlek], ['Sällsynta', x => x.sallsynt], ['Snabbare napp', x => 1 / x.napp]], bat: [['Fart', x => x.fart], ['Stannar snabbt', x => x.broms]] };
EGENSKAPER.bete = EGENSKAPER.spo;
function staplar(typ, s, nu) {
  const rad = ([namn, tal]) => { const b = x => 7 + 93 * Math.log(tal(x)) / Math.log(Math.max(...U[LISTA[typ]].map(tal))), a = b(nu), n = b(s); return `<div class="stapel"><span>${TXT(namn)}</span><div>${n > a ? `<i class="battre" style="width:${n.toFixed(1)}%"></i>` : ''}<i style="width:${a.toFixed(1)}%"></i></div></div>`; };
  const fler = !s.fler ? '' : typ === 'spo' ? `<div class="stapel"><span>${TXT('Fiskar per kast')}</span><b>${TXT`upp till ${s.fler.max}`}</b></div>` : `<div class="stapel"><span>${TXT('Flera fiskar')}</span><b>${TXT('lite oftare')}</b></div>`;
  const varde = s === nu || !window.Utrustningsbonus ? '' : `<div class="stapel"><span>${TXT('All fisk värd')}</span><b>${TXT`${window.Utrustningsbonus.text(window.Utrustningsbonus.BONUS)} i alla världar`}</b></div>`;      // utrustningsbonus.js
  return EGENSKAPER[typ].map(rad).join('') + fler + varde + (s === nu ? '' : `<div class="stapel-text"><i></i>${TXT('Du har nu')}<i class="battre"></i>${TXT('Så mycket bättre')}</div>`);
}
const LISTA = { spo: 'spon', bete: 'beten', bat: 'batar' };
let flik = 'spo';
const andring = rea => (rea > 0 ? '−' : '+') + Math.abs(rea) + (SPRAK.en ? '%' : ' %');
function sakKort(typ, s) {
  const u = window.utrustning, ager = u.ager(s.id), anv = u[typ]().id === s.id, pengar = SPEL().S.pengar, pris = u.pris(s);
  let knapp;
  // under en rea (live.js): röd lapp på bilden och det vanliga priset ovanför knappen. Är det dyrare är lappen grå.
  const rea = !ager && pris !== s.pris && window.LIVE.lapp(typ), lapp = rea ? `<span class="rea-lapp${rea < 0 ? ' dyr' : ''}">${andring(rea)}</span>` : '', ord = rea ? `<div class="ord-pris">${TXT('Vanligt pris')} <s>${kr(s.pris)}</s></div>` : '';
  const utseende = typ === 'bat' && BS && anv ? `<button class="knapp bla liten${BS.nagotNytt() ? ' nytt' : ''}" data-utseende><span>${TXT('Ändra utseende')}</span></button>` : '';
  // det man har blir en smal rad så länge det finns något bättre att köpa, så att nästa sak får platsen
  if (anv && u.kvar(typ)) return `<div class="sak anv smal"><div class="sak-bild ${typ}">${bildFor(typ, s)}</div><h4>${esc(s.namn)}</h4><div class="anvands">${TXT('Används nu')}</div>${utseende}</div>`;
  if (anv) knapp = `<p class="basta">${TXT({ spo: 'Du har det bästa spöet', bete: 'Du har det bästa betet', bat: 'Du har den bästa båten' }[typ])}</p>${utseende}`;
  else if (ager) knapp = `<button class="knapp gron liten" data-anvand="${s.id}"><span>${TXT('Använd')}</span></button>`;
  else if (pengar >= pris) knapp = `<button class="knapp guld liten" data-kop="${s.id}"><span>${TXT`Köp för ${kr(pris)}`}</span></button>`;
  else knapp = `<div class="spar"><i style="width:${(Math.max(0, pengar) / pris * 100).toFixed(1)}%"></i><b>${TXT`${Math.floor(pengar).toLocaleString(SPRAK.lokal)} av ${kr(pris)}`}</b></div>`;
  return `<div class="sak stor${anv ? ' anv' : ''}"><div class="sak-bild ${typ}"><div>${bildFor(typ, s)}</div>${lapp}</div><div class="sak-text"><h4>${esc(s.namn)}</h4><div class="sak-knapp">${ord}${knapp}</div><p>${esc(s.text)}</p>${staplar(typ, s, u[typ]())}</div></div>`;
}
// det som kommer efter nästa sak: bara skuggor, så att det finns något att se fram emot
const VANTAR = { spo: n => n === 1 ? TXT('1 spö till väntar') : TXT`${n} spön till väntar`, bete: n => n === 1 ? TXT('1 bete till väntar') : TXT`${n} beten till väntar`, bat: n => n === 1 ? TXT('1 båt till väntar') : TXT`${n} båtar till väntar` };
const skuggor = (typ, l) => l.length ? `<div class="sak-kommer"><b>${VANTAR[typ](l.length)}</b><div>${l.map(s => `<span class="${typ}">${bildFor(typ, s)}</span>`).join('')}</div></div>` : '';
const battre = typ => U[LISTA[typ]].filter(s => window.utrustning.bättreAn(typ, s));      // i den ordning de köps
// ---------- pricken på fliken Butik: man har råd med nästa sak, och har inte tittat i butiken sedan dess ----------
// S.butikSett = { spo, bete, bat }: den sak man hade råd med när man var i butiken senast
const knappen = document.querySelector('#flikar [data-v=butik]'), rad = typ => { const s = battre(typ)[0]; return s && SPEL().S.pengar >= window.utrustning.pris(s) ? s.id : ''; };
const nya = () => { const sett = SPEL().S.butikSett || {}; return Object.keys(LISTA).filter(typ => rad(typ) && sett[typ] !== rad(typ)); };
const iButiken = () => lista.closest('.vy').classList.contains('aktiv');
function prick() { if (iButiken()) tittat(); else knappen.classList.toggle('prick', nya().length > 0); }
function tittat() {
  const l = nya(); knappen.classList.remove('prick'); if (!l.length) return;
  SPEL().S.butikSett = { ...SPEL().S.butikSett, ...Object.fromEntries(l.map(typ => [typ, rad(typ)])) }; SPEL().spara();
}
// flikarnas bilder är världens egna saker (i Norden står de i index.html)
if (window.VARLD && !window.VARLD.hemma) for (const [typ, i] of [['spo', 2], ['bete', 2], ['bat', 1]]) { const s = U[LISTA[typ]][i]; if (s) flikarna.querySelector(`[data-f=${typ}] img`).src = typ === 'bat' ? s.bild : window.VARLD.bild(`${typ === 'spo' ? 'spon' : 'beten'}/${s.id}.webp`); }
const sidor = {}, ritat = {};      // varje flik har sin egen lista, som bara ritas om när något i den har ändrats
for (const el of lista.children) sidor[el.dataset.f] = el;
function rita() {
  flikarna.querySelectorAll('button').forEach(b => {
    b.classList.toggle('vald', b.dataset.f === flik); b.setAttribute('aria-selected', b.dataset.f === flik);
    const rea = window.LIVE && window.utrustning.kvar(b.dataset.f) ? window.LIVE.lapp(b.dataset.f) : 0, text = b.querySelector('span');
    if (rea) text.dataset.rea = andring(rea); else delete text.dataset.rea;
  });
  sida.dataset.f = flik;
  const u = window.utrustning;
  for (const typ in sidor) {
    // bara det man använder och nästa sak att köpa (sämre saker försvinner, inga dåliga val). Resten är skuggor
    const [nasta, ...sen] = battre(typ), html = [u[typ](), nasta].filter(Boolean).map(s => sakKort(typ, s)).join('') + skuggor(typ, sen);
    if (ritat[typ] !== html) sidor[typ].innerHTML = ritat[typ] = html;
  }
  // när man är i butiken hämtas bilderna i alla tre flikarna, så att de finns när man byter
  if (iButiken()) lista.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
}
const visa = f => { if (f === flik) return; flik = f; rita(); window.PARMFLIKAR.byt(sidor[flik]); };
flikarna.onclick = e => { const b = e.target.closest('[data-f]'); if (b) visa(b.dataset.f); };
lista.onclick = e => {
  const sp = SPEL();
  const kop = e.target.closest('[data-kop]');
  if (kop) {
    const id = kop.dataset.kop, sak = U.hitta(U.typAv(id), id);
    const ruta = kop.getBoundingClientRect();      // innan listan ritas om
    if (window.utrustning.kop(id)) {
      const rad = sp.toast(TXT`Du köpte ${sak.namn}!`, 3600); if (window.Utrustningsbonus) window.Utrustningsbonus.kopt(ruta, rad);      // och hur mycket mer all fisk är värd nu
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
// rita om när fliken öppnas (pengarna kan ha ändrats). Lyste pricken visas sidan med det man har råd med
document.getElementById('flikar').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.dataset.v !== 'butik') return; const l = nya(); rita(); if (l.length && !l.includes(flik)) visa(l[0]); tittat(); });
window.utrustning.vidAndring(() => { rita(); prick(); });              // något köptes, eller kom från dashboarden (gavor.js)
if (BS) BS.vidBild(b => { if (!b || b.egen) rita(); });      // båten har fått ett nytt utseende
if (window.LIVE) window.LIVE.vidAndring(() => { rita(); prick(); });   // en rea började eller slutade
rita(); prick();
window.BUTIK = { prick };
})();
