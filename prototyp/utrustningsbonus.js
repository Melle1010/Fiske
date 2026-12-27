// ================= UTRUSTNINGSBONUSEN: varje spö, bete och båt man har köpt gör alla fiskar värda mer =================
// Melvin 2026-12-25: varje spö, bete och båt man köper gör alla fiskar värda 0,5 % mer, för alltid och i alla världar, och det ska synas med en animation.
// Då finns det en anledning att köpa allt även i de världar man redan har klarat. Procenten läggs ihop: 26 saker finns att köpa i Norden (13 %) och 195 i alla världar (97,5 %).
//
//   BONUS          så mycket mer för varje sak. balans/simulera.js läser den
//   bonus()        1,13 = allt är värt 13 % mer. Läggs på priset efter pokalerna (medBonusar i app.js)
//   lista()        det bästa man har köpt av varje sort, till animationen: [{ typ, bild, mer }], där mer är hur mycket alla spön, alla beten eller alla båtar ger tillsammans
//   folj(el, f)    animationen på fångstkortet (raknaPris i app.js). f.utrustning = { utan, lista } sätts när fisken nappar
//   kopt(ruta)     procenten som ökar när man har köpt något i Butiken (butik.js). ruta = var Köp-knappen är på skärmen
//
// Inget nytt sparas. Allt räknas ur det man äger i varje värld (S.utr.ager), så gamla sparade spel får sin bonus direkt. I varje värld räknas hur långt man har kommit för spön, beten och
// båtar, inte hur många saker som ligger i listan: gamla spel kan ha hoppat över en sak, och en gåva kan göra det. De sakerna går inte att köpa efteråt, så de räknas också.
//
// På fångstkortet kastar ens eget bästa spö ut ens bästa bete, som landar i priset, och sedan kommer båten i full fart och kör rakt in i det. Varje sak som slår i höjer
// procenten. Har man bara köpt spön är det bara spöet som kommer, och så vidare. Allt ritas på en enda duk.
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const BONUS = .005, TYPER = ['spo', 'bete', 'bat'];

// ---------------- vad man har köpt ----------------
// { spo: { antal, sak }, bete, bat }: antal i alla världar tillsammans, och den bästa saken från världen man är i, eller från den senaste världen där man har köpt någon
function kopta() {
  const S = window.SPEL.S, V = window.VARLD, U = window.UTRUSTNING, andra = S.varldar || {}, ut = {}; for (const typ of TYPER) ut[typ] = { antal: 0, sak: null };
  for (const varld of [V.id, ...V.LISTA.map(v => v.id).filter(id => id !== V.id).reverse()]) {
    const utr = varld === V.id ? S.utr : andra[varld] && andra[varld].utr, hogst = {};
    for (const id of utr && Array.isArray(utr.ager) ? utr.ager : []) { const s = U.steg(id); if (s && s.steg > (hogst[s.typ] ? hogst[s.typ].steg : 0)) hogst[s.typ] = { id, varld, steg: s.steg }; }
    for (const typ in hogst) { ut[typ].antal += hogst[typ].steg; ut[typ].sak = ut[typ].sak || hogst[typ]; }
  }
  return ut;
}
const bonus = () => { const k = kopta(); return 1 + BONUS * TYPER.reduce((n, typ) => n + k[typ].antal, 0); };
function bilden(typ, sak) {
  const egen = typ === 'bat' && sak.varld === window.VARLD.id && window.BATSTIL && window.utrustning.bat().id === sak.id && window.BATSTIL.min();      // båten ser ut som man har gjort den (batstil.js)
  return egen && egen.bild ? egen.bild.src : window.UTRUSTNING.bild(sak.id, sak.varld);
}
const lista = () => { const k = kopta(); return TYPER.filter(typ => k[typ].antal).map(typ => ({ typ, mer: BONUS * k[typ].antal, bild: bilden(typ, k[typ].sak) })); };

// ---------------- på fångstkortet ----------------
const IN = 210, SNART = 130, FLYKT = 230, FALL = 330, FARD = 560, EFTER = 330;      // ms: spöet kommer fram, slår framåt, betet flyger (eller faller, om man inte har något spö), båtens färd, och så lång tid mellan betet och båten
const LUFT = 420;                                      // ms efter det sista slaget tills duken tas bort, så att svallvågorna hinner lägga sig
const VATTEN = ['#ffffff', '#d8f4ff', '#8fd6f7', '#3fa9e0'], GULD = ['#ffffff', '#fff1a8', '#f7c948', '#5fe3d3'];
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), mjuk = u => u * u * (3 - 2 * u), GRAD = Math.PI / 180;
const siffra = x => (x * 100).toLocaleString(SPRAK.lokal, { maximumFractionDigits: 1 }), text = x => `+${SPRAK.procent(siffra(x))}`;
let slutar = 0;

// bilderna, ritade en gång var med en mjuk skugga. Spöet vrids så att det ligger ner med spetsen åt höger, och tonas ut längst bak där bilden är klippt
const SPETS = [376, 26], HAND = [0, 402], SPOLANGD = Math.hypot(SPETS[0] - HAND[0], SPETS[1] - HAND[1]), SPO = 216;      // i spönas bilder, som alla är tagna på samma sätt (spon/bilder.cjs). SPO = så långt spöet är på kortet
function duk(b, h) { const c = document.createElement('canvas'); c.width = Math.ceil(b); c.height = Math.ceil(h); return c; }
function ritaBild(typ, bild, skala) {
  if (typ === 'spo') {
    const k = SPO * skala / SPOLANGD, c = duk(SPOLANGD * k + 12 * skala, 300 * k), g = c.getContext('2d'); c.mitt = 150 * k; c.langd = SPOLANGD * k;
    g.translate(0, c.mitt); g.rotate(Math.atan2(HAND[1] - SPETS[1], SPETS[0] - HAND[0])); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.drawImage(bild, -HAND[0], -HAND[1]);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const t = g.createLinearGradient(0, 0, c.langd * .2, 0); t.addColorStop(.12, 'transparent'); t.addColorStop(1, '#000'); g.fillStyle = t; g.fillRect(0, 0, c.width, c.height); return c;
  }
  const b = (typ === 'bat' ? 128 : 66) * skala, h = b * bild.naturalHeight / bild.naturalWidth, m = 8 * skala, c = duk(b + 2 * m, h + 2 * m), g = c.getContext('2d');
  g.shadowColor = 'rgba(5,30,60,.45)'; g.shadowBlur = 5 * skala; g.shadowOffsetY = 2.5 * skala; g.imageSmoothingQuality = 'high'; g.drawImage(bild, m, m, b, h); return c;
}

function folj(el, f) {
  const u = f.utrustning, mal = f.forsta ? f.forsta.utan : f.pris; if (!u || !u.lista.length || u.utan >= mal) return null;
  const saker = u.lista, n = saker.length, sist = n - 1, lugn = reducera.matches, ruta = el.querySelector('.varde'), hela = saker.reduce((s, x) => s + x.mer, 0); let hittills = 0; const mer = saker.map(x => hittills += x.mer);
  const L = window.Regnbonus.lapp(el, text(hela), TXT`${siffra(hela)} procent mer för dina spön, beten och båtar`, 'ub-lapp'), { lapp: lappen, plats, tal } = L; tal.style.minWidth = tal.offsetWidth + 'px';
  const nat = document.createElement('span'); nat.className = 'ub-nat'; nat.setAttribute('aria-hidden', 'true'); nat.innerHTML = '<i><i></i></i>'; ruta.prepend(nat); ruta.classList.add('rb-ruta');
  const maskor = nat.firstChild, bilder = Object.fromEntries(saker.map(x => { const b = new Image(); b.src = x.bild; return [x.typ, b]; })), har = typ => saker.some(x => x.typ === typ);      // hämtas medan priset räknas upp

  // när varje sak slår i, i ms från starten
  const landar = {}; let t0 = 0; if (har('spo')) t0 = landar.spo = IN + SNART; if (har('bete')) t0 = landar.bete = har('spo') ? t0 + FLYKT : FALL; if (har('bat')) t0 = landar.bat = t0 ? Math.max(t0 + EFTER, FARD) : FARD;
  const tider = saker.map(x => landar[x.typ]), slut = t0;
  let nar = null, losen = [], klar = false, styrka = 0, c = null, nasta = 0;

  function skimra(till, ms) { maskor.animate([{ opacity: styrka }, { opacity: till }], { duration: ms, easing: 'ease-out', fill: 'forwards' }); styrka = till; }
  // sak i slår i lappen: procenten stiger, och nätet i prisrutan syns mer. Den sista slår hårdast
  function landa(i) {
    const stor = i === sist, typ = saker[i].typ; tal.textContent = text(mer[i]); L.visa(); skimra(stor ? 1 : .35 + .5 * (i + 1) / n, stor ? 140 : 200);
    if (!i && !stor) plats.animate([{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.18) rotate(-3deg)', offset: .55 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    else plats.animate([{ transform: `scale(${stor ? .7 : .86})` }, { transform: `scale(${stor ? 1.36 : 1.16}) rotate(${stor ? 4 : -3}deg)`, offset: .3 }, { transform: 'none' }], { duration: stor ? 620 : 230, easing: 'ease-out' });
    const r = plats.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (typ !== 'spo') window.SPEL.burst(x, y, typ === 'bat' ? 26 : 9, { farger: VATTEN, form: 'droppe', fart: typ === 'bat' ? 9 : 5, upp: typ === 'bat' ? 4.5 : 3, g: .34, st: typ === 'bat' ? 7 : 5.5, liv: typ === 'bat' ? 50 : 32 });
    window.SPEL.burst(x, y, stor ? 16 : 6, { farger: GULD, form: stor ? 'stjarna' : 'gnista', fart: stor ? 8 : 5.5, upp: 2, g: stor ? .1 : .2, st: stor ? 10 : 5.5, liv: stor ? 58 : 26 });
    window.SPEL.LJ.utrustning(typ, stor);
    if (stor) ruta.animate([{ transform: 'none' }, { transform: typ === 'bat' ? 'translate(5px,3px) rotate(.7deg) scale(.985)' : 'translateY(4px) scale(.98)', offset: .22 }, { transform: 'translate(-1.5px,-1px)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });      // slaget känns i hela rutan
    if (!stor) return;
    klar = true; L.klar(); slutar = Math.min(slutar, performance.now() + 500); setTimeout(() => { if (el.isConnected) skimra(0, 1000); }, 480);
  }

  function starta() {
    const e = el.getBoundingClientRect(), l = lappen.getBoundingClientRect(), s = klamp(Math.min(e.width, e.height) / 390, .72, 1.45), px = Math.min(2, devicePixelRatio || 1);
    const mx = l.left - e.left + l.height * .62, my = l.top - e.top + l.height * .45;      // mitt på lappens ikon
    const x0 = Math.max(0, mx - 400 * s), x1 = Math.min(e.width, mx + 270 * s), y0 = Math.max(0, my - 330 * s), y1 = Math.min(e.height, my + 80 * s);      // duken är bara så stor som den behöver vara
    c = duk((x1 - x0) * px, (y1 - y0) * px); c.className = 'ub-duk'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`; el.append(c);
    const g = c.getContext('2d'), figur = {}, fig = typ => figur[typ] || (bilder[typ].complete && bilder[typ].naturalWidth ? figur[typ] = ritaBild(typ, bilder[typ], s * px) : null);      // har bilden inte kommit än syns den inte, men allt annat händer ändå

    // spöet: handen är still uppe till vänster, och spöet slår från bakom axeln till lappen. vinkel(t) i grader, 0 = rakt åt höger
    const R = SPO * s, SIKTE = 25, HX = mx - R * Math.cos(SIKTE * GRAD), HY = my - R * Math.sin(SIKTE * GRAD), T1 = landar.spo, T2 = landar.bete, upp = T2 || T1 + 150;
    const vinkel = t => { if (t < IN) return -128 - 26 * mjuk(t / IN); if (t < T1) return -154 + (154 + SIKTE) * ((t - IN) / SNART) ** 1.7; if (t < upp) return SIKTE - 17 * Math.sin(Math.min(1, (t - T1) / 190) * Math.PI / 2); return SIKTE - 17 - 62 * mjuk(klamp((t - upp) / 230, 0, 1)); };      // efter kastet rycker man till
    const boj = t => t < IN ? .02 : t < T1 ? -.34 * Math.sin((t - IN) / SNART * Math.PI) : t < upp ? .17 * Math.exp((T1 - t) / 80) * Math.sin((t - T1) / 24) : .24 * Math.sin(klamp((t - upp) / 260, 0, 1) * Math.PI);      // spetsen släpar efter och svänger tillbaka
    const spets = t => { const v = vinkel(t) * GRAD, b = boj(t); return [HX + R * (Math.cos(v) - b * Math.sin(v)), HY + R * (Math.sin(v) + b * Math.cos(v))]; };
    // betet: släpar efter spetsen i linan, och flyger i en båge ner i lappen när spöet stannar
    const slapp = har('spo') ? (() => { const [x, y] = spets(T1 - 46); return [x - 6 * s, y - 14 * s]; })() : null;
    const betet = t => {
      if (!har('spo')) { const w = klamp(t / FALL, 0, 1); return [mx + 9 * s * Math.sin(t / 70) * (1 - w), y0 - 40 * s + (my - y0 + 40 * s) * w * w, 10 * Math.sin(t / 60)]; }
      if (t < T1) { const k = mjuk(klamp((t - IN + 40) / SNART, 0, 1)), [x, y] = spets(Math.max(0, t - 46 * k)); return [x - 6 * s * k, y + 24 * s * (1 - k) - 14 * s * k, -30 * k]; }
      const w = klamp((t - T1) / FLYKT, 0, 1), q = 1 - w, kx = mx + 78 * s, ky = my - 175 * s; return [q * q * slapp[0] + 2 * q * w * kx + w * w * mx, q * q * slapp[1] + 2 * q * w * ky + w * w * my, -30 + 250 * w];
    };
    // båten: kommer in från höger, svänger runt ovanför kortets rutor och kör rakt ner i lappen, så att den aldrig är i vägen för ordet Värd eller priset. Banan är delad i lika långa bitar, så att farten blir jämn
    const P = [[mx + Math.min(250 * s, e.width - mx + 80 * s), my - 40 * s], [mx + 50 * s, my - 290 * s], [mx - 160 * s, my - 300 * s], [mx, my]], bana = [], BIT = 80; let langd = 0;
    for (let i = 0; i <= BIT; i++) { const w = i / BIT, q = 1 - w, p = [0, 1].map(j => q ** 3 * P[0][j] + 3 * q * q * w * P[1][j] + 3 * q * w * w * P[2][j] + w ** 3 * P[3][j]); if (i) langd += Math.hypot(p[0] - bana[i - 1][0], p[1] - bana[i - 1][1]); bana.push([...p, langd]); }
    const paBanan = d => { let i = 1; while (i < BIT && bana[i][2] < d) i++; const a = bana[i - 1], b = bana[i], k = klamp((d - a[2]) / (b[2] - a[2] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    const T3 = landar.bat, batstart = T3 - FARD, SVALL = 420;
    const baten = t => { const w = klamp((t - batstart) / FARD, 0, 1), [x, y, v] = paBanan(langd * w ** 1.35); return { x, y, v, k: 1 - .62 * mjuk(klamp((w - .8) / .2, 0, 1)) }; };      // k = storleken, den blir mindre när den far ner i lappen

    function lina(x, y, x2, y2, slak, alfa) {
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 + slak, x2, y2); g.lineCap = 'round';
      g.globalAlpha = alfa * .3; g.strokeStyle = '#0b2a45'; g.lineWidth = 3.6 * s; g.stroke(); g.globalAlpha = alfa; g.strokeStyle = '#ffffff'; g.lineWidth = 1.7 * s; g.stroke();
    }
    function ritaSpo(t) {
      const syns = klamp(t / 90, 0, 1) * (1 - klamp((t - upp - 110) / 170, 0, 1)); if (!syns) return; const F = fig('spo');
      // luften efter spetsen
      if (t > IN && t < T1 + 110) { const bak = klamp((t - T1) / 110, 0, 1); for (let i = 0; i < 12; i++) { const a = spets(Math.min(T1, t) - i * 8), b = spets(Math.min(T1, t) - (i + 1) * 8); g.globalAlpha = .75 * (1 - i / 12) * (1 - bak); g.strokeStyle = '#e9fbff'; g.lineWidth = 13 * s * (1 - i / 12); g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
      if (!F) return; const v = vinkel(t) * GRAD, b = boj(t), ANT = 22, bit = F.width / ANT;
      g.save(); g.globalAlpha = syns; g.translate(HX, HY); g.rotate(v); const vaxer = .6 + .4 * mjuk(klamp(t / 150, 0, 1)); g.scale(vaxer, vaxer);
      for (let i = 0; i < ANT; i++) { const w = i / ANT, y = R * b * w ** 2.4; g.save(); g.translate(R * w * F.width / F.langd, y * F.width / F.langd); g.rotate(Math.atan(b * 2.4 * w ** 1.4)); g.drawImage(F, i * bit, 0, bit, F.height, 0, -F.mitt / px, bit / px + .7, F.height / px); g.restore(); }
      g.restore();
    }
    function ritaBete(t) {
      if (t > T2) { const k = 1 - klamp((t - T2 - 130) / 120, 0, 1); if (har('spo') && k) { const [x, y] = spets(t); lina(x, y, mx, my, 0, k); } return; }      // linan är spänd medan man rycker till, och går sedan av
      const syns = klamp(t / 90, 0, 1), [x, y, v] = betet(t), F = fig('bete');
      if (har('spo')) { const [a, b] = spets(t); lina(a, b, x, y, t < T1 ? 4 * s : -70 * s * Math.sin(klamp((t - T1) / FLYKT, 0, 1) * Math.PI) * .8, syns); } else lina(x, y0 - 10, x, y, 0, syns);
      if (!F) return; const w = klamp((t - T2 + 70) / 70, 0, 1), k = 1 - .45 * w; g.save(); g.globalAlpha = syns; g.translate(x, y); g.rotate(v * GRAD); g.scale(k, k); g.drawImage(F, -F.width / px / 2, -F.height / px / 2, F.width / px, F.height / px); g.restore();
    }
    function ritaBat(t) {
      if (t < batstart) return; const F = fig('bat'), spar = [];
      // svallet där båten har varit de senaste SVALL ms: ett blått stråk som breder ut sig, vita kanter, och skum från motorn som sprids och löses upp
      for (let q = Math.max(batstart, t - SVALL); q <= Math.min(t, T3); q += 12) { const { x, y, v, k } = baten(q), alder = (t - q) / SVALL, sin = Math.sin(v), cos = Math.cos(v); spar.push({ x: x - cos * 50 * s * k, y: y - sin * 50 * s * k, sin, cos, bred: (12 * k + 30 * alder) * s, syns: 1 - alder }); }
      const vid = (q, sida) => [q.x - q.sin * q.bred * sida, q.y + q.cos * q.bred * sida]; g.lineCap = 'round';
      for (let i = 1; i < spar.length; i++) {
        const a = spar[i - 1], b = spar[i]; g.globalAlpha = .5 * b.syns; g.fillStyle = '#4fb4ea'; g.beginPath(); g.moveTo(...vid(a, 1)); g.lineTo(...vid(b, 1)); g.lineTo(...vid(b, -1)); g.lineTo(...vid(a, -1)); g.fill();
        g.globalAlpha = .9 * b.syns ** 1.4; g.strokeStyle = '#ffffff'; g.lineWidth = 3.4 * s * (.4 + .6 * b.syns); for (const sida of [1, -1]) { g.beginPath(); g.moveTo(...vid(a, sida)); g.lineTo(...vid(b, sida)); g.stroke(); }
      }
      g.fillStyle = '#ffffff';
      for (let nr = Math.ceil(Math.max(0, t - SVALL - batstart) / 9); nr * 9 <= Math.min(t, T3) - batstart; nr++) {      // en fläck var nionde ms, alltid på samma ställe
        const q = batstart + nr * 9, { x, y, v, k } = baten(q), alder = (t - q) / SVALL, slump = (nr * .618034) % 1 * 2 - 1, slump2 = (nr * .7548777) % 1, ut = slump * (7 + 20 * alder) * s * k;
        g.globalAlpha = (.55 + .4 * slump2) * (1 - alder) ** 1.2; g.beginPath(); g.arc(x - Math.cos(v) * 52 * s * k - Math.sin(v) * ut, y - Math.sin(v) * 52 * s * k + Math.cos(v) * ut, (2 + 4 * slump2) * s * (.7 + .9 * alder) * (.5 + .5 * k), 0, 7); g.fill();
      }
      if (t >= T3 || !F) return; const { x, y, v, k } = baten(t);
      g.save(); g.globalAlpha = klamp((t - batstart) / 70, 0, 1); g.translate(x, y); g.rotate(v); g.scale(k * (1 + .035 * Math.sin(t / 32)), k);
      g.drawImage(F, -F.width / px / 2, -F.height / px / 2, F.width / px, F.height / px); g.restore();
    }

    const start = performance.now(); slutar = start + slut + 500; if (har('spo')) setTimeout(() => { if (!klar && el.isConnected) window.SPEL.LJ.utrustning('kast'); }, IN - 60); if (har('bat')) setTimeout(() => { if (!klar && el.isConnected) window.SPEL.LJ.utrustning('motor'); }, batstart + 40);
    nar = tider.map(() => new Promise(r => losen.push(r)));
    (function rita() {
      if (!el.isConnected || !c) return; const t = performance.now() - start;
      while (!klar && nasta < n && t >= tider[nasta]) { landa(nasta); losen[nasta++](); }
      if (t > slut + LUFT) { c.remove(); c = null; return; }
      g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px); g.globalAlpha = 1; g.clearRect(x0, y0, x1 - x0, y1 - y0);
      if (har('bete')) ritaBete(t); if (har('spo')) ritaSpo(t); if (har('bat')) ritaBat(t);
      requestAnimationFrame(rita);
    })();
  }
  return {
    grund: u.utan, antal: n, del: i => mer[i] / hela, ms: i => i === sist ? 320 : klamp(tider[i + 1] - tider[i] - 40, 90, 200),
    // väntar tills sak i har slagit i. Den första gången kommer spöet fram
    droppe(i) { if (!nar) starta(); return nar[i]; },
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() { if (klar) return; if (c) { c.remove(); c = null; } if (lugn) { klar = true; tal.textContent = text(hela); L.visa(); L.klar(); return; } landa(sist); },
  };
}

// ---------------- i Butiken ----------------
// Man har köpt något: lappen "+0,5 %" hoppar upp ur knappen man tryckte på, flyger upp till raden "Du köpte ..." (rad) och slår upp procenten där
function kopt(ruta, rad) {
  const nu = bonus() - 1, fore = nu - BONUS, lugn = reducera.matches, tal = x => text(x).slice(1), under = document.createElement('div'); under.className = 'ub-kopt';
  under.innerHTML = TXT`All fisk är värd ${`<span class="ub-lapp"><span class="rb-plats"><span class="ub-tal">${tal(lugn ? nu : fore)}</span></span></span>`} mer`; rad.append(under); rad.classList.add('ub-toast'); if (lugn) return;
  const lappen = under.querySelector('.rb-plats'), siffran = under.querySelector('.ub-tal'), flyg = document.createElement('div'), x = ruta.left + ruta.width / 2, y = ruta.top + ruta.height / 2; siffran.style.minWidth = siffran.offsetWidth + 'px';
  flyg.className = 'ub-flyg ub-lapp'; flyg.setAttribute('aria-hidden', 'true'); flyg.innerHTML = `<span class="rb-plats"><span>${text(BONUS)}</span></span>`; flyg.style.left = x + 'px'; flyg.style.top = y + 'px'; document.body.append(flyg);
  const b = flyg.offsetWidth, h = flyg.offsetHeight, m = r => `translate(${r[0] - b / 2}px,${r[1] - h / 2}px)`; let mal = [0, 0];
  window.setTimeout(() => {      // raden har glidit ner på sin plats: då syns det var lappen ligger
    if (!lappen.isConnected) { flyg.remove(); return; } const r = lappen.getBoundingClientRect(); mal = [r.left + r.width / 2 - x, r.top + r.height / 2 - y];
    flyg.animate([{ transform: `${m([0, -14])} scale(1.5)`, easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: `${m([0, 6])} scale(1.62,1.4)`, offset: .2, easing: 'cubic-bezier(.4,0,.8,.7)' }, { transform: `${m([mal[0] * .5 + 34, mal[1] * .62])} scale(1.45) rotate(8deg)`, offset: .66, easing: 'linear' }, { transform: `${m(mal)} scale(.8)` }], { duration: 460, fill: 'forwards' }).finished.then(() => {
      flyg.remove(); if (!lappen.isConnected) return; siffran.textContent = tal(nu); window.SPEL.LJ.utrustning('kopt', true);
      lappen.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.42) rotate(-4deg)', offset: .3 }, { transform: 'scale(.95)', offset: .65 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); lappen.parentNode.classList.add('rb-klar');
      const r2 = lappen.getBoundingClientRect(); for (const [form, st] of [['stjarna', 9], ['gnista', 5.5]]) window.SPEL.burst(r2.left + r2.width / 2, r2.top + r2.height / 2, 14, { farger: GULD, form, fart: 7, upp: 1, g: .12, st, liv: 46 });
    });
  }, 560);
  flyg.animate([{ transform: `${m([0, 10])} scale(0) rotate(-24deg)` }, { transform: `${m([0, -22])} scale(1.75) rotate(4deg)`, offset: .55 }, { transform: `${m([0, -14])} scale(1.5)` }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
}

window.Utrustningsbonus = { BONUS, bonus, lista, folj, kopt, text, get igang() { return performance.now() < slutar; } };      // igang: spöet, betet och båten är framme just nu (bakomKort i bat.js)
})();
