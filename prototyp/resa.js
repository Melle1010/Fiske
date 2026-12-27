// ================= RESAN: bryggan, biljetten och skeppet till nästa värld =================
// I det sista området i varje värld ligger ett skepp vid en brygga. Åker man dit visas ett kort: först vad som krävs för biljetten till nästa
// värld (samma sorts kort som fiskekorten i omraden.js), och de världar man redan har varit i. Att åka dit igen är alltid gratis.
// Det går inte att använda förrän området där det ligger är upplåst. I en ny värld ligger en brygga nära platsen där man börjar, så att man alltid kan åka tillbaka.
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
// Ligger skeppet i ett område som är låst (omraden.js) hör det bara till kartan: inget vykort, inget kort och inget att trycka på. I de nya världarna ligger det
// första skeppet där man börjar, så hem kommer man alltid. Har man fått en biljett i Norden (gavor.js) går skeppet där att använda ändå, för det är det enda.
let karta = false; const laddad = () => { karta = true; }; Promise.resolve(window.kartaKlar).then(laddad, laddad);      // innan dess svarar omradeVid alltid området man börjar i
const last = b => !karta || !!window.UPPLASNING && !window.UPPLASNING.upplast(window.omradeVid(b.sx, b.sy).id) && !(V.hemma && dit().length);
const antalArter = () => Object.keys(S().idx).length;
const oppna = () => { const U = window.UPPLASNING, L = U ? U.lista : []; return [L.filter(o => U.upplast(o.id)).length, L.length]; };
const kan = v => { const [n, m] = oppna(); return n >= m && antalArter() >= v.biljett.arter && S().pengar >= v.biljett.kr; };
// { xp, arter ... } om världen man lämnar, till leveln och kortet vid bryggan
const info = () => ({ xp: window.PROFIL.varldsXp, arter: antalArter(), sagor: Object.keys(S().saga || {}).length, omraden: oppna()[0], klar: antalArter() >= window.ARTER.length, t: Date.now() });

// Skrivs också medan man är borta: hamnar man hemma utan att åka (världens filer går inte att hämta, se varld.js) är leveln ändå densamma
if (!V.hemma) { const minns = () => { S().varldsinfo = { ...S().varldsinfo, [V.id]: info() }; }; addEventListener('load', minns); setInterval(minns, 30e3); }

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
  const d = tacke(v), [hamtat] = await Promise.all([V.forbered(id).then(() => true, () => false), new Promise(ok => setTimeout(ok, 1100))]);
  const forsta = !(S().varldar && S().varldar[id]);
  try { sessionStorage.setItem(FLAGGA, JSON.stringify([id, v.namn, forsta && id !== 'norden' ? 1 : 0])); } catch (e) {}
  if (hamtat && window.SPARNING.bytVarld(S(), id, info())) location.reload();
  else { d.remove(); pagar = false; try { sessionStorage.removeItem(FLAGGA); } catch (e) {} }      // gick inte att spara, eller inget nät: stanna kvar
  return true;
}
function kop(v) {
  if (!kan(v)) return;
  S().pengar -= v.biljett.kr; (S().biljetter = S().biljetter || {})[v.id] = Date.now(); SPEL.spara(); SPEL.ritaPengar();
  if (window.Dagbok) window.Dagbok.skriv('biljett', v.id, v.biljett.kr);
  res(v.id);
}

// ---------------- kortet ----------------
let kort = null, vid = null, visat = 0, senast = '', pavag = null;      // pavag = skeppet som man har tryckt på och är på väg till
const bild = v => `img/varldar/${v.id}/kort.webp`;
const batsaker = id => { const L = window.BATSTIL ? window.BATSTIL.LISTOR : {}; return Object.values(L).flat().filter(x => x.varld === id).length; };      // världens egna saker till båten (batvarldar.js)
const krav = (ok, text) => `<div class="omr-krav ${ok ? 'ok' : ''}"><i aria-hidden="true"></i><span>${text}</span></div>`;
function biljettDel(v) {
  const [n, m] = oppna(), a = antalArter(), p = S().pengar, okO = n >= m, okA = a >= v.biljett.arter, okP = p >= v.biljett.kr;
  return `<div class="omr-sjo"><div class="omr-bild resa-bild" style="background-image:url(${bild(v)})"><b>${esc(v.namn)}</b><span>${batsaker(v.id) ? TXT`${v.arter} nya arter och ${batsaker(v.id)} nya saker till båten. Allt börjar om från början` : TXT`${v.arter} nya arter, och allt börjar om från början`}</span></div></div>
    <div class="omr-kop"><div class="omr-kraven">${krav(okO, okO ? TXT('Alla områden') : TXT`${n} av ${m} områden`)}${krav(okA, okA ? TXT`${v.biljett.arter} arter` : TXT`${a} av ${v.biljett.arter} arter`)}</div>
    ${okP ? `<button class="knapp gron" data-kop="${v.id}" ${okO && okA ? '' : 'disabled'}><span>${TXT`Köp biljett ${kr(v.biljett.kr)}`}</span></button>`
      : `<div class="spar"><i style="width:${(p / v.biljett.kr * 100).toFixed(1)}%"></i><b>${TXT`${Math.floor(p).toLocaleString(SPRAK.lokal)} av ${kr(v.biljett.kr)}`}</b></div>`}</div>`;
}
const platsRad = v => { const i = (S().varldsinfo || {})[v.id]; return `<button class="resa-rad" data-res="${v.id}"><img src="${bild(v)}" alt=""><span><b>${esc(v.namn)}</b><small>${i ? TXT`${i.arter} av ${v.arter} arter` : TXT`${v.arter} arter`}</small></span><em>${TXT('Åk')}</em></button>`; };
function visa(b) {
  stang(); const v = nasta(b), L = dit(); if (!v && !L.length) return;
  const annat = document.querySelector('.omr-kort:not(.borta) [data-a=stang]'); if (annat) annat.click();      // ett fiskekort (omraden.js) skulle ligga på samma ställe
  kort = document.createElement('div'); kort.className = 'omr-kort resa-kort'; kort.setAttribute('role', 'dialog'); kort.setAttribute('aria-label', TXT('Skeppet'));
  kort.innerHTML = `${L.length ? `<div class="resa-lista"><h3>${TXT('Vart vill du åka?')}</h3>${L.map(platsRad).join('')}</div>` : ''}${v ? biljettDel(v) : ''}<div class="omr-kop"><button class="knapp vit-bla" data-a="stang"><span>${TXT('Inte nu')}</span></button></div>`;
  const f = document.getElementById('flikar').getBoundingClientRect(); kort.style.bottom = (f.width > f.height ? Math.max(0, innerHeight - f.top) : 0) + 14 + 'px';
  kort.onclick = e => { const r = e.target.closest('[data-res]'), k = e.target.closest('[data-kop]'); if (r) res(r.dataset.res); else if (k) kop(V.hitta(k.dataset.kop)); else if (e.target.closest('[data-a=stang]')) avvisa(); else visat = 0; };
  scen.appendChild(kort); vid = b; senast = nyckel();
}
const nyckel = () => [Math.floor(S().pengar), antalArter(), oppna()[0]].join();
function stang() { if (kort) kort.remove(); kort = vid = null; }
function avvisa() { if (!kort) return; const k = kort; vid.avvisad = true; kort = vid = null; k.classList.add('borta'); setTimeout(() => k.remove(), 300); }

// ---------------- på kartan ----------------
const skepp = new Image(), brygga = new Image(); if (V.flera) { skepp.src = 'img/resa/skepp.webp'; brygga.src = 'img/resa/brygga.webp'; }
// bildens form i en enda färg, en gång för alla: suddig till skuggan, skarp till hinnan som gör skeppet mörkare på natten (som båtarna i bat.js). k = bildpunkter per världsenhet
function form(im, b, h, k, sudd) {
  const c = document.createElement('canvas'), m = sudd * 2, x = c.getContext('2d'); c.width = Math.ceil((b + 2 * m) * k); c.height = Math.ceil((h + 2 * m) * k); x.imageSmoothingQuality = 'high';
  if (sudd) { x.shadowColor = 'rgba(0,18,35,.42)'; x.shadowBlur = sudd * k; x.shadowOffsetX = c.width + 10; x.drawImage(im, m * k - c.width - 10, m * k, b * k, h * k); } else x.drawImage(im, 0, 0, c.width, c.height);
  return { c, x, m, farg: '' };
}
const former = new Map();
function ritaSak(ctx, im, px, py, v, x, b, h, hojd) {      // hojd = hur långt bort skuggan faller
  let f = former.get(im); if (!f) former.set(im, f = { skugga: form(im, b, h, .6, hojd * .42), hinna: form(im, b, h, 1, 0) });
  const rita = (c, dx, dy, m = 0) => { ctx.save(); ctx.translate(px + dx, py + dy); ctx.rotate(v); ctx.drawImage(c, x - m, -h / 2 - m, b + 2 * m, h + 2 * m); ctx.restore(); };
  rita(f.skugga.c, hojd * .62, hojd * .78, f.skugga.m); rita(im, 0, 0);
  const N = window.DYGN && window.DYGN.hinna, a = N ? N[3] * .8 : 0; if (a < .01) return;
  const farg = N.slice(0, 3).map(q => Math.round(Math.max(0, q) * 40) * 6).join(), H = f.hinna; if (H.farg !== farg) { H.farg = farg; H.x.globalCompositeOperation = 'source-in'; H.x.fillStyle = `rgb(${farg})`; H.x.fillRect(0, 0, H.c.width, H.c.height); }
  ctx.globalAlpha = a; rita(H.c, 0, 0); ctx.globalAlpha = 1;
}
// en mjuk prick: röken ur skorstenen, och skenet från lyktorna på natten
const prick = farg => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${farg},1)`); g.addColorStop(.45, `rgba(${farg},.45)`); g.addColorStop(1, `rgba(${farg},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
let rok = null, sken = null;
const LYKTOR = [[105, 57, 95], [260, -57, 95]], SKEPPSLJUS = [[251, 0, 80], [-90, 0, 105], [-90, -40, 60], [-90, 40, 60]];      // [x, y, storlek] på bryggan och på skeppet (skylightet över salongen)
const RORLIG = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let forra = 0, start = true;
function rita(ctx, t) {
  if (!V.flera) return;
  const dt = Math.min(.5, Math.max(0, t - forra)), mx = B.W / 2 / B.skala + 900, my = B.H / B.skala + 900; forra = t;
  for (const b of BRYGGOR) {
    if (Math.abs(b.sx - B.kam.x) < mx && Math.abs(b.sy - B.kam.y) < my) {
      const g = Math.sin(t * .9) * 5, x = b.sx + Math.cos(b.v) * g, y = b.sy + Math.sin(b.v) * g, v = b.sv + Math.sin(t * .37) * .004, c = Math.cos(v), s = Math.sin(v);
      if (brygga.naturalWidth) ritaSak(ctx, brygga, b.x, b.y, b.v, -70, UT + 70, BRED, 20);
      if (skepp.naturalWidth) ritaSak(ctx, skepp, x, y, v, -SKEPP.langd / 2, SKEPP.langd, SKEPP.bredd, 46);
      // en lätt rök som driver iväg med vinden
      rok = rok || prick('236,240,244'); const rx = x + c * 59, ry = y + s * 59, T = RORLIG ? t : 3;
      for (let i = 0; i < 12; i++) { const k = (T / 8 + i / 12) % 1, r = 22 + 66 * k, fx = k * 210 + Math.sin(i * 2.4 + T * .5) * 16 * k, fy = -k * 250 + Math.cos(i * 1.7 + T * .4) * 14 * k; ctx.globalAlpha = .8 * Math.min(1, k * 9) * (1 - k) ** 1.4; ctx.drawImage(rok, rx + fx - r, ry + fy - r, r * 2, r * 2); }
      const m = window.BATSTIL ? window.BATSTIL.morker() : 0; if (m > .02) {
        sken = sken || prick('255,196,106'); ctx.globalCompositeOperation = 'lighter'; const lys = (X, Y, r, i) => { ctx.globalAlpha = m * (.5 + .03 * Math.sin(t * 7 + i * 2)); ctx.drawImage(sken, X - r, Y - r, r * 2, r * 2); };
        LYKTOR.forEach(([p, q, r], i) => lys(b.x + Math.cos(b.v) * p - Math.sin(b.v) * q, b.y + Math.sin(b.v) * p + Math.cos(b.v) * q, r, i)); SKEPPSLJUS.forEach(([p, q, r], i) => lys(x + c * p - s * q, y + s * p + c * q, r, i + 3)); ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1;
    }
    const d = Math.hypot(b.sx - B.bat.x, b.sy - B.bat.y);
    if (start && d < BORTA) b.avvisad = true;                    // man har just kommit hit med skeppet, eller startat spelet här
    if (d > BORTA && pavag !== b) b.avvisad = false;            // (säger man Inte nu på vägen dit kommer kortet inte upp igen när man är framme)
    if (d < NARA && !b.avvisad && vid !== b && !last(b) && B.fiske.fas === 'sitter' && !pagar && document.getElementById('vy-bat').classList.contains('aktiv')) { visat = 0; visa(b); }
    if (vid === b) { if (d > BORTA && pavag !== b || last(b)) stang(); else if (nyckel() !== senast) visa(b); else if ((visat += pavag === b && B.fiske.fas === 'ror' ? 0 : dt) > KORT_TID || B.fiske.fas !== 'sitter' && B.fiske.fas !== 'ror') avvisa(); }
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
// ---------------- vykortet som pekar på skeppet ----------------
// Visar vart skeppet går, med en bild därifrån, så att man förstår att det går att trycka på. På håll syns det inte alls. När båten
// kommer nära tonas det fram och växer, om området är upplåst (last). Det ritas ovanpå kartan och båtarna, och håller sig innanför skärmens kanter så länge skeppet syns.
const VYKORT = { h: 50, bild: 60, luft: 6, rund: 12, namn: '900 18px Nunito, system-ui, sans-serif', text: '900 14px Nunito, system-ui, sans-serif' };
const LITET = .42, SYNS_VID = 1200, STORT_VID = 850;      // hur litet det är när det börjar synas, och hur nära skeppet båten är då och när det är stort (världsenheter)
const bilder = new Map(), bildAv = id => { let b = bilder.get(id); if (!b) { b = new Image(); b.src = bild({ id }); bilder.set(id, b); } return b; };
// { namn, text, L = världarna på bilden }, eller null om man inte kan åka någonstans
function vart(b) {
  const v = nasta(b), L = v ? [v] : dit(); if (!L.length) return null; const nr = v => V.LISTA.findIndex(q => q.id === v.id);
  return { namn: L.length > 2 ? TXT`${L.length} andra världar` : L.map(v => v.namn).join(TXT(' och ')), text: L.every(v => nr(v) < nr(V)) ? TXT('Åk tillbaka') : TXT('Åk hit'), L };
}
// en ruta med rundade hörn och en spets från kanten till (sx, sy). upp = spetsen sitter på ovansidan
function pratbubbla(c, w, h, r, sx, sy, upp) {
  const m = Math.max(r + 9, Math.min(w - r - 9, sx)), y = upp ? 0 : h, d = upp ? 1 : -1;
  c.beginPath(); c.moveTo(m + 9 * d, y); c.lineTo(sx, sy); c.lineTo(m - 9 * d, y);
  if (upp) { c.arcTo(0, 0, 0, h, r); c.arcTo(0, h, w, h, r); c.arcTo(w, h, w, 0, r); c.arcTo(w, 0, 0, 0, r); } else { c.arcTo(w, h, w, 0, r); c.arcTo(w, 0, 0, 0, r); c.arcTo(0, 0, 0, h, r); c.arcTo(0, h, w, h, r); }
  c.closePath();
}
function ritaVykort(c, w, sx, sy, upp, T) {
  const { h, bild, luft, rund } = VYKORT, bh = h - luft * 2, x = luft + bild + 10;
  c.save(); c.translate(0, 4); pratbubbla(c, w, h, rund, sx, sy, upp); c.fillStyle = 'rgba(5,20,40,.4)'; c.fill(); c.restore(); pratbubbla(c, w, h, rund, sx, sy, upp); c.fillStyle = '#fff'; c.fill();
  c.save(); c.beginPath(); c.roundRect(luft, luft, bild, bh, 7); c.clip(); c.fillStyle = '#2f6f8f'; c.fillRect(luft, luft, bild, bh); c.imageSmoothingQuality = 'high';
  T.L.forEach((v, i) => {      // en remsa av bilden för varje värld
    const im = bildAv(v.id), b = bild / T.L.length; if (!im.naturalWidth) return; const s = Math.max(b / im.naturalWidth, bh / im.naturalHeight), kb = b / s, kh = bh / s;
    c.drawImage(im, (im.naturalWidth - kb) / 2, (im.naturalHeight - kh) / 2, kb, kh, luft + i * b, luft, b, bh); if (i) { c.fillStyle = '#fff'; c.fillRect(luft + i * b - .75, luft, 1.5, bh); }
  });
  c.restore(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = VYKORT.namn; c.fillStyle = '#14243d'; c.fillText(T.namn, x, 23); c.font = VYKORT.text; c.fillStyle = '#23803f'; c.fillText(T.text, x, 40);
  const p = x + c.measureText(T.text).width + 8; c.strokeStyle = '#23803f'; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p, 31.2); c.lineTo(p + 4, 35.4); c.lineTo(p, 39.6); c.stroke();
}
function ritaVart(ctx) {
  const syns = V.flera ? Math.min(1, 1 - (B.zoom - 1) / 1.2) : 0, S = B.skala, k = Math.max(.92, Math.min(1.5, S / B.zoom / .117)), dpr = ctx.canvas.width / B.W;      // tonas bort när kameran zoomar in för att fiska, och följer skärmens storlek som skyltarna vid bommarna (omraden.js)
  for (const b of BRYGGOR) {
    b.vykort = null; const X = B.W / 2 + (b.sx - B.kam.x) * S, Y = B.CY + (b.sy - B.kam.y) * S, R = SKEPP.langd / 2 * S;
    const a = Math.max(0, Math.min(1, (SYNS_VID - Math.hypot(b.sx - B.bat.x, b.sy - B.bat.y)) / (SYNS_VID - STORT_VID))), n = a * a * (3 - 2 * a);      // 0 på håll, 1 nära
    const T = syns > 0 && n > 0 && X > B.vkant - R && X < B.W + R && Y > -R && Y < B.H + R && !last(b) ? vart(b) : null; if (!T) continue;
    ctx.font = VYKORT.namn; let w = ctx.measureText(T.namn).width; ctx.font = VYKORT.text; w = Math.ceil(Math.max(w, ctx.measureText(T.text).width + 16)) + VYKORT.luft + VYKORT.bild + 24;
    const full = Math.min(k, (B.W - B.vkant - 24) / w), q = full * (LITET + (1 - LITET) * n), h = VYKORT.h * q, ned = 2 * (B.CY - 10);      // ned = flikarnas överkant (bat.js)
    // ovanför skeppet, eller under det när båtarna lägger till på ovansidan, så att det aldrig ligger på den egna båten. langst = hur långt upp skeppet når, mitt = skrovets kant rakt ovanför mitten
    const upp = Math.sin(b.v) < -.5, c = Math.abs(Math.cos(b.sv)), s = Math.abs(Math.sin(b.sv)), langst = (s * SKEPP.langd + c * SKEPP.bredd) / 2 * S, mitt = Math.min(SKEPP.bredd / 2 / Math.max(c, .01), SKEPP.langd / 2 / Math.max(s, .01)) * S;
    const x = Math.max(B.vkant + 12, Math.min(B.W - 12 - w * q, X - w * q / 2)), y = Math.max(B.vkant ? 12 : 74, Math.min(ned - h - 14, upp ? Y + langst + 11 * q : Y - langst - 11 * q - h));      // 74 = under pengarna
    const sx = Math.max(0, Math.min(w, (X - x) / q)), sy = (Y + (upp ? 1 : -1) * (mitt - 4) - y) / q, spets = upp ? Math.min(0, sy) : Math.max(VYKORT.h, sy);
    // ritas på en egen duk, så att det blir jämnt genomskinligt, och bara när något har ändrats
    const D = b.duk = b.duk || document.createElement('canvas'), m = 4, topp = Math.max(0, -spets) + m, dh = topp + Math.max(VYKORT.h, spets) + 4 + m, K = dpr * full, nyckel = [T.namn, T.text, w, sx.toFixed(1), spets.toFixed(1), K, T.L.map(v => bildAv(v.id).naturalWidth)].join();
    if (b.nyckel !== nyckel) { b.nyckel = nyckel; D.width = Math.ceil((w + 2 * m) * K); D.height = Math.ceil(dh * K); const c = D.getContext('2d'); c.scale(K, K); c.translate(m, topp); ritaVykort(c, w, sx, spets, upp, T); }
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = syns * Math.min(1, n * 1.5); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(D, x - m * q, y - topp * q, D.width / K * q, D.height / K * q); ctx.restore();
    const lx = Math.max(8, (52 - w * q) / 2), ly = Math.max(8, (52 - h) / 2); b.vykort = { x: x - lx, y: y - ly, w: w * q + 2 * lx, h: h + 2 * ly, n };      // ytan man kan trycka på är minst 52 px
  }
}
// ligger punkten (x, y) på kartan på vykortet?
function paVykortet(b, x, y) { const k = b.vykort, px = B.W / 2 + (x - B.kam.x) * B.skala, py = B.CY + (y - B.kam.y) * B.skala; return !!k && px > k.x && px < k.x + k.w && py > k.y && py < k.y + k.h; }
// Trycker man på skeppet, bryggan eller vykortet kommer kortet upp direkt, hur långt bort båten än är, och båten åker dit under tiden (bat.js).
// vid = vilket skepp som ligger på en punkt på kartan, marg = hur långt utanför man får trycka (så mycket som ett finger täcker om inget annat sägs)
function skeppVid(x, y, marg = 24 / B.skala) {
  if (!V.flera) return null;
  const inom = (dx, dy, v, fran, till, halv) => { const c = Math.cos(v), s = Math.sin(v), u = dx * c + dy * s, w = Math.abs(-dx * s + dy * c); return u > fran - marg && u < till + marg && w < halv + marg; };
  const L = BRYGGOR.filter(b => !last(b)); return L.find(b => paVykortet(b, x, y)) || L.find(b => inom(x - b.sx, y - b.sy, b.sv, -SKEPP.langd / 2, SKEPP.langd / 2, SKEPP.bredd / 2) || inom(x - b.x, y - b.y, b.v, 0, UT, BRED / 2)) || null;
}
function valj(b) { if (!pagar && !last(b)) { b.avvisad = false; pavag = b; visat = 0; visa(b); } return { x: b.sx + Math.cos(b.v) * 420, y: b.sy + Math.sin(b.v) * 420 }; }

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
  f.innerHTML = `<div class="omr-fest-kort"><div class="omr-bild resa-bild" style="background-image:url(${bild(V.nu)})"></div><p class="omr-liten">${TXT('Välkommen till')}</p><h2>${esc(namn)}</h2><p>${batsaker(V.id) ? TXT`Här finns ${V.nu.arter} nya arter att fånga och ${batsaker(V.id)} nya saker till båten att låsa upp.` : TXT`Här finns ${V.nu.arter} nya arter att fånga.`} ${TXT('Tryck på skeppet när du vill åka hem.')}</p><button class="knapp gron"><span>${TXT('Nu fiskar vi!')}</span></button></div>`;
  const bort = () => { f.classList.add('borta'); setTimeout(() => f.remove(), 400); }; f.querySelector('button').onclick = bort; scen.appendChild(f);
  if (window.LJUD) [392, 523, 659, 784].forEach((x, i) => window.LJUD.not(x, .05 + i * .15, i === 3 ? 1.1 : .35, .15));
}
framme();

window.RESA = { rita, vart, last, ritaVart, res, vid: skeppVid, valj, stang: avvisa, slapp: () => { pavag = null; }, BRYGGOR, SKEPP, UT, BRED, visa: () => visa(BRYGGOR[BRYGGOR.length - 1]), valkommen, info, biljett, get oppet() { return !!kort; } };
})();
