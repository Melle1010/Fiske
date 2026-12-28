// ================= SAMLINGAR: en pokal för varje sjö =================
// Har man fångat alla arter som finns i en sjö får man sjöns pokal, och varje pokal gör alla fiskar man fångar värda lite mer, för alltid och i alla sjöar.
// En art räknas var man än fångade den, så gamla sparade spel får sina pokaler direkt (utan firande, de står i Index).
// Syns på så få ställen som möjligt: fliken Troféer i Index, en rad när man får en ny art, firandet när en sjö blir klar
// och sjöns namn i guld när man åker in i den.
// Sparas i S.pokaler = { områdesid: när (ms) }. En pokal man har fått försvinner aldrig, inte ens om sjön får fler arter senare.
(() => {
const BONUS = .05;              // så mycket mer är alla fiskar värda för varje pokal. De läggs ihop: två pokaler ger 10 % och alla åtta 40 %
const POKAL = {                 // fisken på pokalen och färgen på bandet (pokal3d.js). Ny sjö: lägg till den här och kör verktyg/rita_pokaler.js
  hemsjon: ['abborre', '#1c58a0'], skogstjarnen: ['ruda', '#1f6f3d'], storsjon: ['gos', '#2a36b8'], myrtjarnen: ['sutare', '#54260b'],
  langsjon: ['harr', '#0c8584'], fjallsjon: ['roding', '#2ba6cf'], skargarden: ['gadda', '#55806c'], havet: ['tonfisk', '#10206e'],
};
if (window.VARLD) { window.VARLD.NORDENS_POKALER = { ...POKAL }; window.VARLD.byt(POKAL, 'pokaler'); }      // Nordens pokaler kan stå på båten i alla världar (batsaker.js)
const { SP, esc } = window.SPEL, S = () => window.SPEL.S, $ = s => document.querySelector(s);
const SJOAR = window.OMRADEN.filter(o => POKAL[o.id]).map(o => ({ id: o.id, namn: o.namn, nyans: o.nyans, arter: [...o.lista].sort((a, b) => b.vikt - a.vikt).map(x => x.art), fisk: SP[POKAL[o.id][0]], farg: POKAL[o.id][1], bild: window.VARLD.bild(`pokal/${window.SPRAK.en ? 'en/' : ''}${o.id}.webp`) }));
const sjo = id => SJOAR.find(o => o.id === id);
const har = a => !!S().idx[a.id];
const antal = o => o.arter.filter(har).length;
const klar = id => !!(S().pokaler && S().pokaler[id]);
const oppen = o => !window.UPPLASNING || window.UPPLASNING.upplast(o.id);
const klara = () => SJOAR.filter(o => klar(o.id)).length;
const bonus = () => 1 + BONUS * klara();
// pokalerna som ger bonusen, i den ordning man fick dem, och världspokalerna sist: det som flyger in på fångstkortet (pokalbonus.js)
const bonusar = () => [...SJOAR.filter(o => klar(o.id)).sort((a, b) => S().pokaler[a.id] - S().pokaler[b.id]).map(o => ({ bild: o.bild, mer: BONUS })),
  ...(window.VARLD.flera ? Object.keys(S().varldspokaler || {}).filter(id => window.VARLD.hitta(id)).map(() => ({ bild: 'img/pokal/varld.webp', mer: window.VARLD.POKALBONUS, varld: true })) : [])];
const haer = () => window.VARLD.flera ? ' ' + window.VARLD.nu.i : '';      // sjöarnas pokaler räknas i den värld de hör till
const procent = (n = 1) => SPRAK.procent(Math.round(BONUS * 100 * n));

// ---------- nya pokaler ----------
const ko = [];                  // sjöar som ska firas efter fångstkortet
// Världspokalen: alla arter i hela världen. Då är alla fiskar i alla världar värda lite mer (POKALBONUS i varld.js). S.varldspokaler = { världens id: när (ms) }
const V = window.VARLD, varldKlar = id => !!(S().varldspokaler && S().varldspokaler[id]), varldProcent = SPRAK.procent(Math.round(V.POKALBONUS * 100));
const varldsAntal = () => Object.keys(S().idx).filter(id => SP[id] && !SP[id].saga).length;
function kollaVarlden(tyst) {
  if (varldKlar(V.id) || varldsAntal() < window.ARTER.length) return;
  (S().varldspokaler = S().varldspokaler || {})[V.id] = Date.now(); if (!tyst && V.flera) ko.push({ varld: true, id: V.id, namn: V.nu.namn, farg: '#c8961e', nyans: '#1d5f86', arter: window.ARTER, fisk: SJOAR[SJOAR.length - 1].fisk, bild: 'img/pokal/varld.webp' });
  if (window.Dagbok) window.Dagbok.skriv('varldspokal', V.id);
}
function kolla(tyst) {
  for (const o of SJOAR) if (!klar(o.id) && antal(o) >= o.arter.length) {
    (S().pokaler = S().pokaler || {})[o.id] = Date.now(); if (!tyst) ko.push(o);
    if (window.Dagbok) window.Dagbok.skriv('pokal', o.id);
  }
  kollaVarlden(tyst);
}
kolla(true);
async function fira() { while (ko.length) await fest(ko.shift()); }

// ---------- färger ----------
const bland = (hex, mot, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(mot.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const farger = o => `--sj1:${bland(o.nyans, o.farg, .7)};--sj2:${bland(o.nyans, '#000000', .1)};--sjk:${bland(o.nyans, '#000000', .45)}`;
// Bägaren blir guld nerifrån och upp medan samlingen växer (skuggan bakom, guldet framför, klippt). Fisken överst är kvar som skugga tills den sista arten är fångad
const pokalbild = o => { const k = klar(o.id) ? 1 : antal(o) / o.arter.length; return `<span class="pokal"><img src="${o.bild}" alt="" draggable="false">${k ? `<img src="${o.bild}" alt="" draggable="false" style="clip-path:inset(${k < 1 ? 92 - 48 * k : -3}% 0 0)">` : ''}</span>`; };
const las = `<svg class="sjo-las" viewBox="0 0 24 24" aria-label="${TXT('Låst')}"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="currentColor"/></svg>`;

// ---------- Troféer i Index ----------
// fliken Troféer i Index: det som står i kortet överst, och en ruta för varje sjö
function topp() {
  const n = klara(), del = n / SJOAR.length * 100;
  return `<h2>${TXT('Dina troféer')}</h2>
    <div class="prog-rad"><span>${TXT`${n} av ${SJOAR.length} sjöar klara`}</span><span>${SPRAK.procent(Math.round(del))}</span></div><div class="prog"><i style="width:${del}%"></i></div>
    <p class="sub">${!n ? TXT`Fånga alla arter i en sjö så får du sjöns pokal, och alla fiskar du fångar${haer()} blir värda ${procent()} mer.`
      : `${del === 100 ? TXT('Du har alla troféer!') + ' ' : ''}${TXT`Alla fiskar du fångar${haer()} är värda ${procent(n)} mer.`}${del === 100 ? '' : ' ' + TXT`Varje ny pokal ger ${procent()} till.`}`}</p>`;
}
function lista() {
  return diplom() + '<div class="idx-grid sjoar">' + SJOAR.map(o => {
    const n = antal(o), k = klar(o.id), kvar = o.arter.filter(a => !har(a));
    const under = k ? `<span class="sjo-text">${TXT`Alla fiskar värda ${procent()} mer`}</span>` : kvar.length <= 3 ? `<span class="sjo-kvar"><b>${TXT`Bara ${kvar.length} kvar`}</b>${kvar.map(a => `<img src="${a.img}" alt="">`).join('')}</span>` : '';
    return `<button class="sjo ${k ? 'full' : ''} ${oppen(o) ? '' : 'last'}" data-sjo="${o.id}" style="${farger(o)}">${pokalbild(o)}
      <span class="sjo-info"><b class="sjo-namn">${esc(o.namn)}${oppen(o) ? '' : las}</b><span class="sjo-tal">${k ? TXT`Alla ${o.arter.length} arter fångade` : TXT`${n} av ${o.arter.length} arter`}</span>
      <span class="minibar"><i style="width:${k ? 100 : n / o.arter.length * 100}%"></i></span>${under}</span></button>`;
  }).join('') + varldsRuta() + '</div>';
}
// först bland troféerna när alla arter i världen är fångade: ett inramat diplom med spelarens namn
function diplom() {
  if (!varldKlar(V.id)) return ''; const namn = V.nu.namn, fiskar = [0, SJOAR.length - 1, SJOAR.length >> 1].map(i => SJOAR[i].fisk);
  return `<div class="diplom"><div><small>${TXT('Diplom')}</small><h3>${SPRAK.en ? 'Champion ' + V.nu.i.replace(/^in /, 'of ') : /s$/.test(namn) ? namn + ' mästare' : namn + 's mästare'}</h3><p class="fiskar">${fiskar.map(a => `<img src="${a.img}" alt="">`).join('')}</p>
    <p>${TXT`${`<b>${esc((S().profil || {}).namn || '')}</b>`} har fångat ${'<br>'}alla ${window.ARTER.length} arter ${V.nu.i}`}</p><p class="under"><span>${window.SPEL.datum(S().varldspokaler[V.id])}</span><i></i></p></div></div>`;
}
// sist bland troféerna, när det finns fler världar än Norden
function varldsRuta() {
  if (!V.flera) return ''; const k = varldKlar(V.id), n = varldsAntal(), m = window.ARTER.length, o = { nyans: '#1d5f86', farg: '#c8961e' };
  return `<div class="sjo varlden ${k ? 'full' : ''}" style="${farger(o)}"><span class="pokal"><img src="img/pokal/varld.webp" alt="" draggable="false">${n || k ? `<img src="img/pokal/varld.webp" alt="" draggable="false" style="clip-path:inset(${k ? -3 : 92 - 48 * n / m}% 0 0)">` : ''}</span>
    <span class="sjo-info"><b class="sjo-namn">${TXT`Hela ${esc(V.nu.namn)}`}</b><span class="sjo-tal">${k ? TXT`Alla ${m} arter fångade` : TXT`${n} av ${m} arter`}</span><span class="minibar"><i style="width:${k ? 100 : n / m * 100}%"></i></span><span class="sjo-text">${k ? TXT`All fisk i alla världar är värd ${varldProcent} mer` : TXT`Alla arter ger ${varldProcent} mer i alla världar`}</span></span></div>`;
}
// sjöns blad. Är pokalen inte klar kan båten åka dit direkt, som till en boss (bat.js). Är sjön låst åker den till bommen, där man köper
// fiskekortet, om det går att komma fram till den (omraden.js).
// Båtvyn visas först: att räkna ut en lång väg kan ta en stund på en långsam telefon
function akDit(id) { $('#flikar [data-v=bat]').click(); requestAnimationFrame(() => setTimeout(() => oppen(sjo(id)) ? window.__bat.akTillSjo(id) : window.UPPLASNING.akTillPort(id))); }
const arHar = id => window.omradeVid(window.__bat.bat.x, window.__bat.bat.y).id === id;
function oppna(id) {
  const o = sjo(id), n = antal(o), k = klar(id), dit = k || !oppen(o) && !window.UPPLASNING.port(id) ? '' : arHar(id) ? `<p class="sjo-dit">${TXT('Du är här')}</p>` : `<button class="knapp liten sjo-dit" data-a="dit"><span>${TXT('Åk dit')}</span></button>`, el = document.createElement('div');
  el.className = 'skym';
  el.innerHTML = `<div class="blad tva sjo-blad ${k ? 'full' : ''}" role="dialog" aria-label="${esc(o.namn)}" style="${farger(o)}">
    <button class="rund stang" aria-label="${TXT('Stäng')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="blad-v">${pokalbild(o)}<h3>${esc(o.namn)}</h3></div>
    <div class="blad-h"><div class="prog-rad"><span>${TXT`${n} av ${o.arter.length} arter`}</span><span>${SPRAK.procent(Math.floor(n / o.arter.length * 100))}</span></div><div class="prog"><i style="width:${n / o.arter.length * 100}%"></i></div>
    <p class="sjo-lofte">${k ? TXT`Pokalen gör alla fiskar du fångar värda ${procent()} mer, för alltid.` : TXT`Fånga alla så får du pokalen, och alla fiskar du fångar blir värda ${procent()} mer.`}</p>${dit}
    <div class="sjo-arter">${o.arter.map(a => `<button data-art="${a.id}" class="${har(a) ? '' : 'okand'} ${har(a) && /[^ ]{11}/.test(a.namn) ? 'lang' : ''}"><img src="${a.img}" alt=""><span>${har(a) ? esc(a.namn) : '???'}</span></button>`).join('')}</div></div></div>`;
  el.addEventListener('click', e => { const a = e.target.closest('[data-art]'); if (a) window.SPEL.visaArt(a.dataset.art); else if (e.target.closest('[data-a=dit]')) { el.remove(); akDit(id); } else if (e.target === el || e.target.closest('.stang')) el.remove(); });
  $('#lager').appendChild(el);
}
$('#idxTrofeer').addEventListener('click', e => { const b = e.target.closest('[data-sjo]'); if (b) oppna(b.dataset.sjo); });

// raden på "NY ART!": hur långt man har kommit i sjön där fisken fångades
function rad(f) {
  const o = sjo(f.omrade) || SJOAR.find(o => o.arter.some(a => a.id === f.sp)); if (!o || !o.arter.some(a => a.id === f.sp)) return '';
  return `<p class="saml-rad"><img src="${o.bild}" alt="">${TXT`${`<b>${antal(o)}</b>`} av ${o.arter.length} i ${esc(o.namn)}`}</p>`;
}
// lappen i 3D-vyn medan man väntar på napp (pov3d.js): de vanligaste av fiskarna som saknas i sjön, som skuggor. Tomt när alla är fångade
function saknas(x, y) {
  const o = window.omradeVid(x, y), l = o && o.lista ? o.lista.map(x => x.art).filter(a => !har(a)) : []; if (!l.length) return '';
  return `<span role="img" aria-label="${TXT`${l.length} arter kvar att fånga här`}">${l.sort((a, b) => 'vosml'.indexOf(o.arter[a.id]) - 'vosml'.indexOf(o.arter[b.id])).slice(0, 3).map(a => `<img src="${a.img}" alt="">`).join('')}<b>${TXT`${l.length} kvar`}</b></span>`;
}
// sjöns namn när man åker in i den (omraden.js): guldtext när man har pokalen, annars som vanligt
function skylt(el, id) { el.classList.toggle('pokal-namn', klar(id)); }

// ---------- firandet ----------
// Sjöns alla fiskar simmar in i en virvel, det blixtrar till och pokalen stiger upp i mitten. Fiskarna fortsätter att simma runt den.
const T = { fram: 2.3, snurr: 2.6 };      // sekunder: när pokalen kommer, och hur länge den snurrar innan den stannar med skylten framåt
const MAX_FISK = 26;
const slump = (a, b) => a + Math.random() * (b - a), klamp = (x, a, b) => Math.max(a, Math.min(b, x));
function fest(o) {
  return new Promise(async res => {
    const { LJ, burst } = window.SPEL, lugn = matchMedia('(prefers-reduced-motion: reduce)').matches, el = document.createElement('div');
    el.className = 'skym mork saml-fest'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', TXT`${o.namn} är klar`); el.style.cssText = farger(o);
    el.innerHTML = `<div class="saml-scen"><div class="saml-sken"></div><div class="stralar"></div><canvas></canvas></div>
      <div class="saml-info"><div class="stampel">${esc(o.namn)}</div><h3>${TXT`Alla ${o.arter.length} arter fångade!`}</h3><p>${o.varld ? TXT`Alla fiskar i alla världar är nu ${'<br>'}värda ${varldProcent} mer, för alltid.` : TXT`Alla fiskar du fångar${haer()} blir nu ${'<br>'}värda ${procent()} mer, för alltid.`}</p><button class="knapp gron"><span>${TXT('Härligt!')}</span></button></div>`;
    $('#lager').appendChild(el);
    const scen = el.querySelector('.saml-scen'), cv = el.querySelector('canvas'), st = el.querySelector('.stampel');
    const plats = el.querySelector('.saml-info').clientWidth; if (st.scrollWidth > plats) st.style.fontSize = Math.floor(parseFloat(getComputedStyle(st).fontSize) * plats / st.scrollWidth) + 'px';      // Skogstjärnen
    // 3D-pokalen laddas medan fiskarna simmar in. Går det inte visas bilden i stället
    let P = null; const laddar = window.Pokal3D ? window.Pokal3D.visa(cv, o.varld ? { namn: o.namn, farg: '#1d5f96', bild: o.fisk.img, jord: true } : { namn: o.namn, farg: o.farg, bild: o.fisk.img }) : Promise.resolve(null);
    laddar.then(p => { P = p; if (!p) { const i = new Image(); i.src = o.bild; i.alt = ''; cv.replaceWith(i); } else if (!el.isConnected) p.stoppa(); });

    const visas = o.arter.length <= MAX_FISK ? o.arter : [...o.arter].sort(() => Math.random() - .5).slice(0, MAX_FISK);
    const fiskar = visas.map((a, i) => {
      const im = new Image(); im.src = a.img; im.alt = ''; im.className = 'saml-fisk'; scen.appendChild(im);
      return { im, v: i / visas.length * Math.PI * 2 + slump(-.12, .12), y: ((i * .618) % 1) * 1.7 - 1, r: slump(.84, 1.08), sen: slump(0, .5), g: slump(0, 6) };
    });
    let start = performance.now(), hopp = 0, framme = false, slut = false;
    const fram = () => {
      framme = true; el.classList.add('fram'); LJ.niva(5); LJ.fyrverkeri();
      document.getElementById('blixt').animate([{ opacity: .9 }, { opacity: 0 }], { duration: 550, easing: 'ease-out' });
      const r = scen.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      burst(x, y, 90, { farger: ['#f7c948', '#fff1a8', '#ffffff', o.farg], fart: 15, upp: 4, liv: 120 }); burst(x, y, 34, { farger: ['#fff7c2'], form: 'stjarna', fart: 10, g: .04, st: 10, liv: 90 });
    };
    if (lugn) hopp = T.fram + T.snurr; else LJ.forvantan(T.fram);
    const steg = () => {
      if (slut) return;
      const t = (performance.now() - start) / 1000 + hopp, B = scen.clientWidth, H = scen.clientHeight, br = Math.min(B, 620) * (B > 500 ? .15 : .21) * (visas.length > 18 ? .82 : 1), nu = lugn ? T.fram : t;
      // virveln: fort i början, sedan lugnt. fart = varv per sekund runt pokalen, integrerat till en vinkel
      const vinkel = .32 * nu + 3.4 * (1 - Math.exp(-nu * 1.05)), in_ = klamp(nu / T.fram, 0, 1), rx = Math.min(B * .5 - br * .42, 330) * (1 + 1.5 * (1 - in_) ** 2) * (framme ? 1 : 1 - .42 * klamp((in_ - .72) / .28, 0, 1) ** 2);
      // medan de simmar in är fiskarna större och mitt på skärmen, sedan ger de plats åt pokalen
      const l = lugn ? 1 : klamp((nu - T.fram + .15) / .9, 0, 1), ner = (1 - l * l * (3 - 2 * l)), stor = 1 + .75 * ner, mitt = ner * Math.max(0, el.clientHeight / 2 - scen.offsetTop - H / 2);
      for (const f of fiskar) {
        const v = f.v + vinkel, z = Math.sin(v), k = .74 + .26 * z, vand = -z, sx = Math.sign(vand || 1) * Math.max(.16, Math.min(1, Math.abs(vand) * 1.6));
        const x = Math.cos(v) * rx * f.r, y = f.y * H * (.36 + .1 * ner) + z * H * .06 + mitt + Math.sin(nu * 1.6 + f.g) * 5;
        f.im.style.width = br + 'px'; f.im.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${sx * k * stor},${k * stor})`;
        f.im.style.zIndex = z > 0 ? 3 : 1; f.im.style.opacity = klamp((nu - f.sen) / .5, 0, 1) * (z > 0 ? 1 : .55 + .45 * (z + 1));
      }
      if (t >= T.fram && !framme && (P || t > T.fram + 1.5 || !cv.isConnected)) { hopp -= t - T.fram; fram(); }      // väntar in 3D-pokalen om telefonen är långsam
      if (framme && P) {
        const p = klamp((t - T.fram) / T.snurr, 0, 1), kvar = (1 - p) ** 3, vagg = klamp((t - T.fram - T.snurr) / 2, 0, 1);
        P.rita(t, lugn ? 0 : -kvar * Math.PI * 7 + Math.sin((t - T.fram - T.snurr) * .7) * .5 * vagg, lugn ? 0 : 1.3 * Math.exp(-(t - T.fram) * 2.6));
      }
      if (!(lugn && framme && P)) requestAnimationFrame(steg);
    };
    requestAnimationFrame(steg);
    const klart = () => { if (slut) return; slut = true; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => { el.remove(); if (P) P.stoppa(); res(); }); };
    el.addEventListener('click', e => {
      if (e.target.closest('button')) { if (framme) klart(); }
      else if (!framme) hopp += Math.max(0, T.fram - (performance.now() - start) / 1000 - hopp);      // ett tryck hoppar över virveln
    });
  });
}

if (!window.VARLD.hemma) {      // flikarnas bilder i Index är världens egen fisk och pokal (i Norden står de i index.html)
  $('#idxFlikar [data-f=fiskar] img').src = window.ARTER[0].img; $('#idxFlikar [data-f=trofeer] img').src = SJOAR[0].bild;
}
window.Samlingar = { SJOAR, varldKlar, bonus, bonusar, klar, antal: id => antal(sjo(id)), kolla: () => kolla(), fira, fest: id => fest(sjo(id)), topp, lista, oppna, akDit, rad, saknas, skylt };
})();
