// ================= PENGAHÖGEN: extra animation efter fiskens värde =================
// Allt annat på fångstkortet (färg, strålar, konfetti) visar hur SÄLLSYNT fisken är. Det här visar bara vad den är VÄRD:
// mynt sprutar ur prisrutan och samlas i en hög bakom kortet. Ju mer fisken är värd, desto högre hög, med tackor och
// ädelstenar i, och för de allra dyraste fylls hela skärmen runt kortet.
//
// app.js anropar bara Varde.folj(kortets lager, pris) när kortet visas. Högen följer talet som just då står i prisrutan (.vtal),
// hur det än räknas upp, och finalen kommer när talet når priset. Högen är aldrig i vägen för knapparna.
(() => {
const GRANS = [100, 500, 2000, 10000, 50000];      // kr för nivå 1–5. Under den första händer inget extra
const REGN = [0, 10, 34, 70, 120, 190];            // så många mynt faller från himlen
const SPRUT = [0, 9, 22, 38, 60, 95];              // och så många sprutar ur prisrutan i finalen
const TID = [0, .5, .9, 1.4, 2, 2.8];              // sekunder som myntregnet varar

const niva = v => GRANS.filter(g => v >= g).length;
// samma sak steglöst (0–5): 1 000 kr ligger ungefär mitt emellan nivå 2 och 3, så högen är aldrig lika för två olika priser
const grad = v => { const n = niva(v); return !n || n === 5 ? n : n + Math.log(v / GRANS[n - 1]) / Math.log(GRANS[n] / GRANS[n - 1]); };
const slump = (a, b) => a + Math.random() * (b - a);
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const TATT = () => Math.min(2, devicePixelRatio || 1);

// ---------------- bilderna: ritas en gång i minnet första gången de behövs ----------------
const duk = (b, h, rita, stl) => { const c = document.createElement('canvas'), t = TATT() * stl; c.width = Math.ceil(b * t); c.height = Math.ceil(h * t); const x = c.getContext('2d'); x.scale(t, t); rita(x); c.b = b * stl; c.h = h * stl; return c; };
const LUT = 9, R = 15;                             // antal lutningar på myntet, och dess radie
let bilder = null;
function mynt(x, k) {                              // k = 1: rakt framifrån, 0: på högkant
  const cx = R + 2, cy = R + 2, ry = Math.max(1.4, R * k), tj = 5 * Math.sqrt(1 - k * k) + .8;
  const kant = x.createLinearGradient(0, 0, cx * 2, 0); kant.addColorStop(0, '#8a5a06'); kant.addColorStop(.3, '#e0a21c'); kant.addColorStop(.5, '#b87c0c'); kant.addColorStop(1, '#6e4503');
  x.fillStyle = kant; x.beginPath(); x.ellipse(cx, cy + tj, R, ry, 0, 0, Math.PI); x.lineTo(cx - R, cy); x.ellipse(cx, cy, R, ry, 0, Math.PI, 0, true); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(cx, cy, R, ry, 0, 0, 7); x.fill();
  const yta = x.createLinearGradient(cx - R, cy - ry, cx + R, cy + ry); yta.addColorStop(0, '#fff3b4'); yta.addColorStop(.35, '#fbd052'); yta.addColorStop(.7, '#eab02a'); yta.addColorStop(1, '#c98a10');
  x.fillStyle = yta; x.beginPath(); x.ellipse(cx, cy, R, ry, 0, 0, 7); x.fill();
  if (k > .2) {
    x.strokeStyle = 'rgba(140,90,5,.55)'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(cx, cy, R * .74, ry * .74, 0, 0, 7); x.stroke();
    x.strokeStyle = 'rgba(255,250,215,.75)'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy + .9, R * .74, ry * .74, 0, .2, 2.9); x.stroke();
    x.fillStyle = 'rgba(150,98,8,.5)'; x.save(); x.translate(cx, cy); x.scale(1, k);      // en liten fisk är präglad i myntet
    x.beginPath(); x.moveTo(6.5, 0); x.quadraticCurveTo(1, -6, -4, 0); x.lineTo(-7.5, -3.6); x.lineTo(-7.5, 3.6); x.lineTo(-4, 0); x.quadraticCurveTo(1, 6, 6.5, 0); x.fill(); x.restore();
  }
  x.strokeStyle = 'rgba(255,252,225,.9)'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx, cy, R - .8, Math.max(.6, ry - .8), 0, 3.4, 5.4); x.stroke();
}
function tacka(x) {
  const yta = (p, a, b, y0, y1) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.fill(); };
  yta([[13, 3], [55, 3], [49, 12], [7, 12]], '#fffbd6', '#ffe07a', 3, 12);                 // ovansidan
  yta([[7, 12], [49, 12], [54, 29], [2, 29]], '#f8c63f', '#c4850d', 12, 29);               // framsidan
  yta([[55, 3], [60, 19], [54, 29], [49, 12]], '#b87c0c', '#7a4d04', 3, 29);               // gaveln
  x.strokeStyle = 'rgba(130,82,4,.5)'; x.lineWidth = 1.4; x.strokeRect(16, 16.5, 24, 7.5);
  x.strokeStyle = 'rgba(255,253,232,.9)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(7.5, 12.4); x.lineTo(48.6, 12.4); x.stroke();
}
function sten(x, [ljus, mitt, mork]) {
  const f = (p, c) => { x.fillStyle = c; x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.fill(); };
  f([[8, 2], [26, 2], [33, 11], [17, 31], [1, 11]], mitt);
  f([[8, 2], [12, 11], [1, 11]], ljus); f([[8, 2], [17, 2], [12, 11]], '#fff'); f([[17, 2], [22, 11], [12, 11]], ljus); f([[26, 2], [33, 11], [22, 11]], mork);
  f([[1, 11], [12, 11], [17, 31]], ljus); f([[22, 11], [33, 11], [17, 31]], mork);
}
function hamtaBilder(stl) {                        // stl = storlek: lite större mynt på platta än på telefon
  if (bilder && bilder.t === TATT() && bilder.stl === stl) return bilder;
  const d = 2 * R + 4;
  bilder = { t: TATT(), stl,
    mynt: Array.from({ length: LUT }, (_, i) => duk(d, d + 7, x => mynt(x, (i + .35) / (LUT - .65)), stl)),
    // mynten i högen har en skugga under sig och finns i fyra ljusheter, så att högen blir bucklig i stället för ett platt mönster
    hogar: [0, .14, .28, .42].map(m => [2, 3, 4, 5, LUT - 2].map(i => duk(d, d + 7, x => {
      const k = (i + .35) / (LUT - .65); mynt(x, k); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(84,42,0,${m})`; x.fillRect(0, 0, d, d + 7);
      x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(66,34,0,.5)'; x.beginPath(); x.ellipse(R + 2, R + 6, R + 1.6, R * k + 3, 0, 0, 7); x.fill();
    }, stl))),
    tacka: duk(62, 32, tacka, stl),
    stenar: [['#ff9aa8', '#e0213f', '#8d0c22'], ['#9df5c0', '#16a85a', '#07592d'], ['#a9d4ff', '#2374e1', '#0d3c86'], ['#e2b8ff', '#9436dd', '#4d1183']].map(f => duk(34, 33, x => sten(x, f), stl)) };
  return bilder;
}
// (setTransform i stället för save och restore: det här körs för varje mynt i varje bildruta)
const lagg = (x, b, cx, cy, vr, s = 1) => { const t = TATT(), c = Math.cos(vr) * t * s, d = Math.sin(vr) * t * s; x.setTransform(c, d, -d, c, cx * t, cy * t); x.drawImage(b, -b.b / 2, -b.h / 2, b.b, b.h); x.setTransform(t, 0, 0, t, 0, 0); };
const SAMLA = 24;                                  // så många landade mynt ritas in i högen på en gång
let ritadVid = -1e9;                               // när ett myntregn senast ritades (Varde.igang)

// ---------------- högen runt ett kort ----------------
function folj(el, pris) {
  const slutNiva = niva(pris), kort = el.querySelector('.fangst'), tal = el.querySelector('.vtal'); if (!slutNiva || !kort || !tal) return;
  const slutGrad = grad(pris), lugn = reducera.matches; let B;
  const lager = document.createElement('div'); lager.className = 'vd-lager'; lager.setAttribute('aria-hidden', 'true');
  lager.innerHTML = '<div class="vd-sken"></div><div class="vd-hog"><canvas></canvas></div><canvas class="vd-regn"></canvas>';
  el.insertBefore(lager, el.querySelector('.ikonfalt') || kort);      // framför strålarna men bakom ikonerna och kortet
  const [sken, hog, regn] = lager.children, hc = hog.firstChild, hx = hc.getContext('2d'), rx = regn.getContext('2d');
  const EXTRA = 46;                                // högen fortsätter nedanför skärmen, så att den kan studsa och skaka utan att det blir en glipa
  let bredd, golv, H, topp, tak, ko, koVid, dod = false;  // tak = kortets överkant (där mynt kan bli liggande)

  // hur hög högen är (px) vid en viss grad: först bara i utrymmet under kortet, sedan upp längs sidorna och till sist ovanför kortet
  function hojd(g) {
    const k = tak, fritt = Math.max(26, golv - k.bottom), utspridda = x => Math.min(1, x) * 20 + Math.max(0, x - 1) * Math.min(26, fritt * .4); if (g < 2) return utspridda(g);   // nivå 1: bara några mynt här och där
    const under = Math.max(utspridda(2), Math.min(140, fritt * .8)), steg = [0, 0, under, Math.max(under + 6, Math.min(240, fritt * 1.15)), golv - (k.bottom - k.height * .55), golv - k.top + Math.min(90, k.top * .85)];
    const i = Math.min(4, Math.floor(g)); return steg[i] + (steg[i + 1] - steg[i]) * (g - i);
  }
  function mat() {
    const r = kort.getBoundingClientRect(), y = lager.getBoundingClientRect(), t = TATT(), k = parseFloat(kort.style.scale) || 1;
    // kortet kan vara mitt i sin inkomst-animation: räkna från dess plats i lagret i stället för från rutan på skärmen.
    // Och det blir högre när Behåll och Sälj kommer (valknappar.js)
    const h = (kort.offsetHeight || r.height) * k + (+kort.dataset.vaxer || 0), b = (kort.offsetWidth || r.width) * k;
    bredd = y.width; golv = y.height; const s = getComputedStyle(el), po = parseFloat(s.paddingTop) || 0, pn = parseFloat(s.paddingBottom) || 0;
    const mittY = po + (golv - po - pn) / 2;
    tak = { left: (bredd - b) / 2, right: (bredd + b) / 2, top: mittY - h / 2, bottom: mittY + h / 2, height: h };
    B = hamtaBilder(Math.min(bredd, golv) > 600 ? 1.35 : 1); H = hojd(slutGrad); regn.style.cssText = ''; regn.width = bredd * t; regn.height = golv * t; rx.setTransform(t, 0, 0, t, 0, 0);
    hc.width = bredd * t; hc.height = (H + 40 + EXTRA) * t; hc.style.width = bredd + 'px'; hc.style.height = H + 40 + EXTRA + 'px'; hog.style.height = hc.style.height; hog.style.bottom = -EXTRA + 'px';
    hx.setTransform(t, 0, 0, t, 0, 0);
    // högens överkant: några mjuka kullar. På nivå 1 går dalarna ner under skärmen, så att det blir små högar med luft emellan
    const f = [slump(0, 7), slump(0, 7), slump(0, 7)];
    topp = Array.from({ length: Math.ceil(bredd / 6) + 2 }, (_, i) => { const x = i * 6 / (170 * B.stl); const v = (1 - .55 * Math.sin(x * 1.9 + f[0]) - .3 * Math.sin(x * 4.3 + f[1]) - .15 * Math.sin(x * 8.7 + f[2])) / 2; return 40 + (slutGrad < 2 ? H * v * (3.4 - slutGrad) : Math.min(80 * B.stl, H * .38) * v); });
  }
  const yta = x => topp[Math.max(0, Math.min(topp.length - 1, Math.round(x / 6)))];

  // Hela högen ritas i förväg i en bild, några rader per bildruta, medan kortet flyger in. Sedan flyttas bara bilden uppåt.
  function byggRader() {
    ko = []; koVid = 0; const hjd = H + 40 + EXTRA, DX = 21 * B.stl, DY = 8.5 * B.stl;
    for (let y = 40; y < hjd + 8; y += DY) for (let x = -8 + ((y / DY | 0) % 2) * DX / 2; x < bredd + 16; x += DX) {
      const px = x + slump(-5, 5), py = y + slump(-3, 3), dj = py - yta(px); if (dj < 0) continue;
      ko.push([px, py, dj]);
    }
    let sist = -99, sistX = -99;
    for (const m of ko) {                          // tackor (från nivå 3) och ädelstenar (från nivå 4), flest överst och aldrig för tätt
      if (Math.hypot(m[1] - sist, m[0] - sistX) < 40 * B.stl) continue;
      const r = Math.random(), t = m[2] < 60 ? 1 : .5, v = slutNiva >= 4 && r < (slutNiva - 2) * .016 * t ? 2 : slutNiva >= 3 && r > 1 - .05 * t ? 1 : 0; if (v) { m[3] = v; sist = m[1]; sistX = m[0]; }
    }
    const g = hx.createLinearGradient(0, 40, 0, hjd); g.addColorStop(0, '#c98a10'); g.addColorStop(1, '#7c5005');
    if (slutGrad >= 2) { hx.fillStyle = g; hx.beginPath(); hx.moveTo(0, hjd); for (let i = 0; i < topp.length; i++) hx.lineTo(i * 6, topp[i] + 9); hx.lineTo(bredd, hjd); hx.fill(); }
  }
  function ritaRader(max) {
    for (let i = 0; i < max && koVid < ko.length; i++) {
      const [x, y, dj, v] = ko[koVid++];
      if (v === 2) lagg(hx, B.stenar[Math.random() * 4 | 0], x, y - 4, slump(-.7, .7), slump(.8, 1.05));
      else if (v === 1) lagg(hx, B.tacka, x, y - 3, slump(-.3, .3), .95);
      else lagg(hx, hogmynt(x, y, dj), x, y, slump(-.38, .38));
    }
  }

  // ett mynt till högen: ljusast överst och på bucklorna, mörkare i groparna och längre ner
  const buckla = [slump(0, 7), slump(0, 7), slump(0, 7)];
  function hogmynt(x, y, dj) {
    const u = x / (52 * B.stl), w = y / (30 * B.stl), v = Math.sin(u + buckla[0] + Math.sin(w * .7)) * Math.sin(w + buckla[1]) + .6 * Math.sin(u * 2.3 - w * 1.4 + buckla[2]);
    const m = Math.min(1, dj / (50 * B.stl)) * (1.1 - v * .95 + Math.min(.5, dj / 1400)) + slump(-.45, .45);
    return B.hogar[Math.max(0, Math.min(3, Math.round(m)))][Math.random() < .1 ? 4 : Math.random() * 4 | 0];
  }

  mat(); byggRader();
  let nu = 0, fart = 0, mal = 0, visat = 0, spr = 0, sattUt = 0, nasta = 0, sist = 0, finalen = false, klart = false, senast = 0, ljudVid = 0;
  const fall = [], ligger = [], landat = [], kantH = new Float32Array(Math.ceil(bredd / 8) + 2);
  const sjunkit = () => Math.max(-30, H - nu), plats = () => { hog.style.transform = `translate3d(0,${sjunkit()}px,0)`; };
  plats();

  function slappMynt() {
    // på nivå 1 siktar mynten på de små högarna
    let x = slump(6, bredd - 6); for (let i = 0; i < 12 && yta(x) > 40 + H; i++) x = slump(6, bredd - 6);
    fall.push({ x, y: slump(-70, -20), vx: slump(-25, 25), vy: slump(120, 420), r: slump(0, 6), vr: slump(-9, 9), k: slump(0, 6), vk: slump(6, 15), s: slump(.9, 1.1), st: 0 });
  }
  // Högens bild är stor, och varje gång den ändras måste hela skickas till skärmen igen. Därför ritas landade mynt först i regnets bild,
  // på sin plats i högen, och läggs in i högen många på en gång
  function tillHogen() { for (const [b, x, y, r] of landat) lagg(hx, b, x, y, r); landat.length = 0; }
  // allt ligger still: bilden för regnet krymps till remsan med mynten på kortets överkant, eller göms om det inte ligger några där
  function krymp() {
    if (!ligger.length) { regn.style.display = 'none'; return; }
    const t = TATT(), m = 24 * B.stl, y0 = Math.floor(Math.min(...ligger.map(l => l.y)) - m), h = Math.ceil(Math.max(...ligger.map(l => l.y)) + m) - y0;
    regn.height = h * t; regn.style.cssText = `top:${y0}px;height:${h}px`;
    for (const l of ligger) { l.y -= y0; rita(l); }
  }
  function rita(m) { lagg(rx, B.mynt[Math.min(LUT - 1, Math.abs(Math.cos(m.k)) * LUT | 0)], m.x, m.y, m.r, m.s); }
  function steg(t) {
    if (!el.isConnected || dod) { sluta(); return; }
    const dt = Math.min(.033, (t - (sist || t)) / 1000); sist = t; ritadVid = performance.now();
    if (koVid < ko.length) ritaRader(260);
    // högen reser sig med en liten studs när priset hoppar upp
    fart += ((mal - nu) * 95 - fart * 15) * dt; nu += fart * dt; plats();
    // myntregnet följer med priset, men aldrig snabbare än att man hinner se det
    nasta -= dt; const lov = Math.round(REGN[slutNiva] * (visat ? grad(visat) / slutGrad : 0));
    while (nasta <= 0 && sattUt < lov) { slappMynt(); sattUt++; nasta += TID[slutNiva] / REGN[slutNiva]; } if (nasta < 0) nasta = 0;
    rx.clearRect(0, 0, bredd, golv);
    const hogY = golv - H - 40 + sjunkit(); for (const [b, x, y, r] of landat) lagg(rx, b, x, y + hogY, r);
    for (const m of ligger) rita(m);
    for (let i = fall.length - 1; i >= 0; i--) {
      const m = fall[i], fore = m.y; m.vy += 1500 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.r += m.vr * dt; m.k += m.vk * dt;
      const kx = Math.max(0, Math.min(kantH.length - 1, Math.round(m.x / 8))), kantY = tak.top - 5 - kantH[kx];
      if (slutNiva >= 3 && fore <= kantY && m.y > kantY && m.x > tak.left + 30 && m.x < tak.right - 30 && ligger.length < 14 * (slutNiva - 1)) {   // blir liggande på kortets överkant
        m.y = kantY; m.r = slump(-.3, .3); m.k = Math.acos(slump(.3, .55)); ligger.push(m); fall.splice(i, 1);
        for (let j = -1; j <= 1; j++) if (kantH[kx + j] !== undefined) kantH[kx + j] = Math.min(20, kantH[kx + j] + 3);
        kling(t); continue;
      }
      const y0 = golv - Math.min(H, nu) + yta(m.x) - 40;
      if (m.vy > 0 && m.y > y0) {
        if (!m.st && m.vy > 260) { m.st = 1; m.y = y0; m.vy *= -slump(.18, .32); m.vx = slump(-70, 70); kling(t); }           // en liten studs
        else { fall.splice(i, 1); if (y0 < golv) landat.push([B.hogar[0][Math.random() * 4 | 0], m.x, Math.max(yta(m.x), 40) + 2, slump(-.4, .4)]); continue; }   // och så är det en del av högen
      }
      if (m.y > golv + 40) { fall.splice(i, 1); continue; }
      rita(m);
    }
    if (landat.length >= SAMLA) tillHogen();
    if (finalen && !fall.length && koVid >= ko.length && sattUt >= lov && Math.abs(mal - nu) < .4 && Math.abs(fart) < 2) { nu = mal; plats(); tillHogen(); krymp(); klart = true; return; }   // allt ligger still: ritar inget mer
    requestAnimationFrame(steg);
  }
  const kling = t => { if (t - ljudVid > 75) { ljudVid = t; SPEL.LJ.mynt(Math.random() * 4 | 0); } };

  // mynten sprutar uppåt ur prisrutans överkant, så att de inte täcker siffran
  const spruta = n => { const r = (tal.closest('.varde') || tal).getBoundingClientRect(); SPEL.burst(r.left + r.width / 2, r.top + 4, n, { form: 'mynt', vinkel: -Math.PI / 2, spridning: 1.9, fart: 9 + slutNiva * 1.7, upp: 2 + slutNiva * .5, st: 7 + slutNiva * .6, liv: 85, g: .32 }); };
  function final() {
    if (finalen) return; finalen = true;
    const ruta = tal.closest('.varde'); if (ruta) { ruta.classList.add('vd-pris', 'vd-p' + slutNiva); ruta.insertAdjacentHTML('beforeend', '<i class="vd-svep"><i></i></i>'); }
    lager.classList.add('vd-klar', 'vd-n' + slutNiva);
    SPEL.LJ.skatt(slutNiva);
    if (!lugn) { spruta(SPRUT[slutNiva]); fart += Math.min(420, H * 1.6); }
    // glitter som blinkar på högen så länge kortet är framme
    const antal = [0, 0, 5, 9, 14, 22][slutNiva]; let h = '';
    for (let i = 0; i < antal; i++) { const x = slump(10, bredd - 10), y = yta(x); if (y > 40 + H) continue; h += `<i class="vd-glim" style="left:${x}px;top:${y + slump(-4, Math.min(H * .7, 150))}px;--b:${slump(12, 26)}px;animation-delay:${-slump(0, 2.4)}s"></i>`; }
    hog.insertAdjacentHTML('beforeend', h);
  }
  function las() {
    if (dod) return;
    const v = Math.min(pris, +(tal.dataset.varde || tal.textContent).replace(/\D/g, '') || 0); if (v <= visat) return;      // data-varde: om siffrorna rullar i egna rutor går talet inte att läsa ur texten
    if (!lugn && niva(v) > niva(visat) && v < pris) spruta(3 + niva(v));            // priset passerade en gräns på vägen upp
    visat = v; mal = hojd(grad(v));
    if (v >= pris) final();
    if (lugn) { ritaRader(1e5); nu = mal = H; plats(); }
  }
  const vakt = new MutationObserver(las); vakt.observe(tal, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['data-varde'] });

  // man trycker Behåll eller Sälj: högen sjunker undan medan kortet flyger till hinken
  const tryck = e => {
    const b = e.target.closest('[data-a]'); if (dod || !b || !b.onclick) return; dod = true; sluta();      // utan onclick: kortet flyger fortfarande in, och då gör knappen inget än
    lager.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(70px)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
  };
  el.addEventListener('click', tryck, true);
  // skärmen vrids: allt läggs om efter kortets nya plats, utan nytt regn. (passa() i app.js lyssnar först, så kortet är redan ändrat)
  const vrid = () => { if (!el.isConnected || dod) { sluta(); return; } fall.length = ligger.length = landat.length = 0; kantH.fill(0); hog.querySelectorAll('.vd-glim').forEach(x => x.remove()); rx.clearRect(0, 0, bredd, golv); mat(); byggRader(); ritaRader(1e5); mal = hojd(grad(visat)); nu = mal; fart = 0; plats(); };
  addEventListener('resize', vrid);
  function sluta() { vakt.disconnect(); removeEventListener('resize', vrid); }
  if (!lugn) requestAnimationFrame(steg);
}

// igang: mynten faller just nu. Under tiden ritas inte 3D-vyn bakom kortet om (bakomKort i bat.js)
window.Varde = { folj, niva, GRANS, mynt, get igang() { return performance.now() - ritadVid < 150; } };
})();
