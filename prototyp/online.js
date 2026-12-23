// ================= ANDRA SPELARES BÅTAR =================
// Visar de andra spelarnas båtar på kartan (och i 3D-vyn, pov3d.js). Man kan inte påverka varandra, bara se varandra.
// Spelet är alltid single player i grunden: det här ansluter tyst i bakgrunden när spelet har startat. Går servern inte att nå,
// eller tappas nätet, tonas de andra båtarna bort och inget annat händer. Inga felmeddelanden, och inget sparas.
// Servern ligger i server/ (Cloudflare). Dit skickas båtens plats, riktning, fart, typ och utseende, om gubben fiskar, namn och level,
// hur långt man har kommit i spelet (gavor.js) och vad som har hänt (dagbok.js), som bara visas i Melvins dashboard.
// Trycker man på en annan båt visas spelarens namn och level en stund ovanför den.
// Härifrån kommer också guld- och diamantplatserna (platser.js), så att alla ser samma.
(() => {
const SERVER = 'wss://fiske-online.fiskespelet.workers.dev/v1';
// Bara den riktiga sidan ansluter. Vid test på den egna datorn: index.html?server=ws://localhost:8787/v1
const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const adress = location.hostname === 'melle1010.github.io' ? SERVER : lokal ? new URLSearchParams(location.search).get('server') : null;

const TAKT = 250;            // så ofta kollas om de andra behöver få veta något nytt (ms)
const FEL = 45;              // så långt fel (världsenheter, båten är 300 lång) får de andra gissa innan de får ett nytt besked
const LIV = 4;               // åker man rakt fram länge skickas ändå ett besked så här ofta (s)
const GISSA = 6;             // en båt som inte hörs av gissas framåt så här länge (s), sedan stannar den
const TONA = 1.2;            // båtar tonas in och ut (s)
const SYNS = .75;            // andras båtar är lite genomskinliga på kartan, så att man ser vilken som är ens egen (Melvin 2026-12-22)
const MELLAN = 300;          // båtar som ligger på samma ställe ritas minst så här långt isär
const FAS = { siktar: 1, kastar: 1, vantar: 1, napp: 1, drillar: 2, upp: 2, boss: 2 };   // vad gubben gör, som siffra till servern

const andra = new Map();     // id -> båt
const vy = document.getElementById('vy-bat');
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const nuS = () => performance.now() / 1000;
const TRAEKA = { id: 'traeka', fart: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272 };
const battyp = id => (window.UTRUSTNING && window.UTRUSTNING.hitta('bat', id)) || TRAEKA;   // okänd båt (nyare version av spelet): träekan

// ---------------- anslutningen ----------------
let ws = null, oppen = false, skickat = null, presenterad = '', presT = 0, nasta = 0, vantetid = 3, livT = 0, svarT = 0, doljT = 0, rapT = 0;

function anslut() {
  clearTimeout(nasta); nasta = 0;
  if (!adress || ws || document.hidden) return;
  let s; try { s = new WebSocket(adress); } catch (e) { return; }
  ws = s;
  const nog = setTimeout(() => tappad(s), 10000);      // inget svar: försök igen senare
  s.onopen = () => {
    if (ws !== s) return;
    clearTimeout(nog); oppen = true; skickat = null; presenterad = ''; svarT = nuS();
    rapportera(true); presentera(); beratta();
  };
  s.onmessage = e => {
    if (ws !== s) return;
    svarT = nuS();
    if (e.data === 'o') { vantetid = 3; return; }
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m && m.klocka && window.DYGN) window.DYGN.synka(m.klocka);                          // serverns klocka: samma dag och natt för alla (dygn.js)
    if (Array.isArray(m)) taEmot(m);
    else if (m && Array.isArray(m.platser) && window.Platser && window.Platser.delade) window.Platser.delade(m.platser, m.allt);   // guld- och diamantplatserna
    else if (m && Array.isArray(m.kuster) && window.Kuster) window.Kuster.egna(m.kuster);                                         // kustområden som är utlagda från dashboarden
    else if (m && Array.isArray(m.event) && window.LIVE && window.LIVE.franServern) window.LIVE.franServern(m.event);      // liveevent för alla
    else if (m && Array.isArray(m.gava) && window.Gavor) window.Gavor.taEmot(m.gava);      // något från dashboarden
    else if (m && m.dagbok && window.Dagbok) window.Dagbok.framme(m.dagbok);                // servern har sparat det som har hänt (dagbok.js)
  };
  s.onclose = s.onerror = () => { clearTimeout(nog); tappad(s); };
}
function koppla() {          // stäng utan att försöka igen
  const s = ws; ws = null; oppen = false;
  if (s) { s.onopen = s.onmessage = s.onclose = s.onerror = null; try { s.close(1000); } catch (e) {} }
}
function tappad(s) {
  if (ws !== s) return;
  koppla();
  // båtarna får vara kvar en liten stund, ett kort avbrott ska inte synas
  setTimeout(() => { if (!oppen) for (const o of andra.values()) o.borta = true; }, 4000);
  clearTimeout(nasta);
  nasta = setTimeout(anslut, vantetid * 1000 * (.7 + Math.random() * .6));
  vantetid = Math.min(300, vantetid * 2);
}
setInterval(() => {
  if (!oppen) return;
  beratta();
  const n = nuS();
  if (n - presT > 5) presentera();
  if (n - rapT > 2) rapportera();
  if (n - livT > 30) { livT = n; try { ws.send('p'); } catch (e) {} }
  if (n - svarT > 45) tappad(ws);        // servern har slutat svara
}, TAKT);

if (adress) {
  if (document.readyState === 'complete') setTimeout(anslut, 1500);
  else addEventListener('load', () => setTimeout(anslut, 1500));     // spelet startar först
  addEventListener('online', () => { vantetid = 3; anslut(); });
  addEventListener('pagehide', () => { if (oppen) rapportera(); koppla(); });
  addEventListener('pageshow', e => { if (e.persisted) anslut(); });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(doljT);
    if (document.hidden) doljT = setTimeout(koppla, 5000);           // man har bytt app: båten försvinner för de andra
    else { vantetid = 3; anslut(); }
  });
}

// namn, level (profil.js) och båtens utseende (batstil.js) skickas när man ansluter och när de ändras. Servern byter ut fula namn.
function presentera() {
  presT = nuS();
  const P = window.PROFIL; if (!P) return;
  const m = JSON.stringify([P.namn, P.level, window.BATSTIL ? window.BATSTIL.kod : '']);
  if (m !== presenterad) try { ws.send(m); presenterad = m; } catch (e) {}
}
// hur långt man har kommit, och vilka gåvor man har fått (gavor.js), till Melvins dashboard
function rapportera(forst) {
  rapT = nuS();
  const G = window.Gavor; if (!G) return;
  for (const m of G.attSkicka(!!forst)) try { ws.send(m); } catch (e) {}
}
// ---------------- berätta var den egna båten är ----------------
// De andra räknar själva båten framåt. Därför behövs ett nytt besked bara när den svänger, bromsar eller gör något annat.
function beratta() {
  const B = window.__bat; if (!B || !B.redo) return;
  const b = B.bat, nu = nuS(), s = skickat;
  const n = { x: b.x, y: b.y, h: vinkel(b.h), v: vy.classList.contains('aktiv') && b.v > 8 ? b.v : 0, f: (FAS[B.fiske.fas] || 0) * (B.fiskPos.r < 0 ? -1 : 1), bat: B.batNu().id, nu };
  if (s) {
    const dt = nu - s.nu, fel = Math.hypot(n.x - s.x - Math.cos(s.h) * s.v * dt, n.y - s.y - Math.sin(s.h) * s.v * dt);
    if (n.f === s.f && n.bat === s.bat && !n.v === !s.v && fel < FEL && Math.abs(vinkel(n.h - s.h)) < .25 && !(n.v && dt > LIV)) return;
  }
  try { ws.send(JSON.stringify([Math.round(n.x), Math.round(n.y), Math.round(n.h * 100) / 100, Math.round(n.v), n.f, n.bat])); skickat = n; } catch (e) {}
}

// ---------------- de andras båtar ----------------
// Båten säger vilken värld den hör till (na_, am_, af_ och ko_ först i id:t, inget i Norden). En båt i en annan värld visas aldrig.
const varldAv = typ => ({ na_: 'nordamerika', am_: 'amazonas', af_: 'afrika', ko_: 'korallhavet' })[String(typ).slice(0, 3)] || 'norden';
function taEmot([allt, batar, bort]) {
  const nu = nuS(), finns = new Set();
  for (const [id, x, y, h, v, f, typ, namn, level, bott, stil] of batar) {
    if (varldAv(typ) !== (window.VARLD ? window.VARLD.id : 'norden')) continue;
    finns.add(id);
    let o = andra.get(id);
    if (!o || Math.hypot(o.x - x, o.y - y) > 2500) o = { id, x, y, h, v: 0, dx: 0, dy: 0, alfa: 0, fiske: { fas: 'sitter', t: 0, rodd: Math.random() }, sida: { x: -9, y: 0, r: Math.PI / 2 } };
    Object.assign(o, { mx: x, my: y, mh: h, mv: v, mf: f, nu, typ: battyp(typ), borta: false });
    if (namn) { o.namn = String(namn); o.level = level; o.bott = !!bott; o.stil = typeof stil === 'string' ? stil : ''; }
    if (f) o.sida.r = Math.sign(f) * Math.PI / 2;
    andra.set(id, o);
  }
  for (const id of bort) if (andra.has(id)) andra.get(id).borta = true;
  if (allt) for (const o of andra.values()) if (!finns.has(o.id)) o.borta = true;
}
function gubbensFas(o, dt) {
  const f = o.fiske, vill = Math.abs(o.mf), byt = fas => { if (f.fas !== fas) { f.fas = fas; f.t = 0; } };
  f.t += dt;
  if (o.v > 8) { byt('ror'); f.rodd += dt * (.55 + 1.1 * Math.min(1, o.v / (190 * o.typ.fart))); }
  else if (vill === 1) {
    if (f.fas === 'siktar') { if (f.t > .7) byt('kastar'); }
    else if (f.fas === 'kastar') { if (f.t > .55) byt('vantar'); }
    else if (f.fas !== 'vantar') byt('siktar');
  } else if (vill === 2) { if (f.fas === 'drillar') { if (f.t > 2.5) byt('upp'); } else if (f.fas !== 'upp') byt('drillar'); }
  else byt('sitter');
}
// båtens eget utseende: o.utseende = bilderna från batstil.js, null tills de är klara (då visas den vanliga båten)
function kladd(o) {
  const vill = o.stil ? o.typ.id + '|' + o.stil : ''; if (o.kladd === vill) return;
  o.utseende = vill && window.BATSTIL ? window.BATSTIL.bilden(o.typ.id, o.stil) : null; if (!vill || o.utseende) o.kladd = vill;
}
function uppdatera(dt) {
  flyttaSkylt();
  if (!andra.size) return;
  const B = window.__bat, nu = nuS(), lista = [...andra.values()];
  for (const o of lista) {
    o.alfa += (o.borta ? -dt : dt) / TONA;
    if (o.alfa <= 0 && o.borta) { andra.delete(o.id); continue; }
    o.alfa = Math.min(1, o.alfa);
    // där båten borde vara nu, men aldrig uppe på land
    const s = Math.min(GISSA, nu - o.nu), tyst = nu - o.nu > GISSA;
    const x = o.mx + Math.cos(o.mh) * o.mv * s, y = o.my + Math.sin(o.mh) * o.mv * s;
    if (B.strand(x, y) > 40 || !o.gx) { o.gx = x; o.gy = y; }
    o.v += ((tyst ? 0 : o.mv) - o.v) * Math.min(1, dt * 3);
    // glid mjukt dit i stället för att hoppa
    const k = Math.min(1, dt * 3), fart = tyst ? 0 : o.mv;
    o.x += Math.cos(o.mh) * fart * dt; o.y += Math.sin(o.mh) * fart * dt;
    o.x += (o.gx - o.x) * k; o.y += (o.gy - o.y) * k;
    o.h += vinkel(o.mh - o.h) * Math.min(1, dt * 5);
    gubbensFas(o, dt); kladd(o);
  }
  isar(lista, dt, B);
}
// Båtar som ligger på samma ställe (alla nya spelare börjar mitt i Hemsjön) ritas en bit isär, och den egna båten knuffas aldrig.
// Det ändrar bara var de ritas (o.plats), inte var de är.
function isar(lista, dt, B) {
  const alla = [{ x: B.bat.x, y: B.bat.y, fast: true }, ...lista.map(o => ({ x: o.x + o.dx / 2, y: o.y + o.dy / 2, o }))];   // halva: båten glider tillbaka när det blir plats
  for (let i = 0; i < alla.length; i++) for (let j = i + 1; j < alla.length; j++) {
    const a = alla[i], b = alla[j]; let x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y);
    if (d >= MELLAN) continue;
    if (d < 1) { const v = parseInt(b.o.id, 36) % 628 / 100; x = Math.cos(v); y = Math.sin(v); d = 1; }
    const k = (MELLAN - d) / d * (a.fast ? 1 : .5);
    b.x += x * k; b.y += y * k; if (!a.fast) { a.x -= x * k; a.y -= y * k; }
  }
  const k = Math.min(1, dt * 2.5);
  for (const { x, y, o } of alla) {
    if (!o) continue;
    let vx = x - o.x, vy_ = y - o.y;
    for (let i = 0; i < 8 && B.strand(o.x + vx, o.y + vy_) < 90; i++) {   // knuffa ingen upp på land: prova ett annat håll
      if (i === 7) { vx = vy_ = 0; break; }
      const c = Math.SQRT1_2; [vx, vy_] = [c * (vx - vy_), c * (vx + vy_)];
    }
    const f = o.plats ? k : 1;                      // helt nya båtar ritas på rätt plats direkt
    o.dx += (vx - o.dx) * f; o.dy += (vy_ - o.dy) * f;
    o.plats = { x: o.x + o.dx, y: o.y + o.dy, h: o.h };
  }
}

// kölvattnet ritas en gång till en egen bild: skum närmast båten (höger) som breder ut sig i ett V och försvinner
const SKUM = document.createElement('canvas');
{
  SKUM.width = 256; SKUM.height = 96;
  const x = SKUM.getContext('2d'), n = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 700; i++) {
    const k = n(i), sida = i % 3 ? (i % 2 ? 1 : -1) * (.75 + .25 * n(i + 900)) : (n(i + 900) - .5) * 1.4, r = 2 + 5 * k * n(i + 300) + 2 * n(i + 500);
    x.fillStyle = `rgba(245,250,255,${.3 * Math.pow(1 - k, 1.6)})`;
    x.beginPath(); x.arc(250 - k * 240, 48 + sida * (10 + 32 * Math.sqrt(k)), r, 0, 6.3); x.fill();
  }
}
function rita(ctx, t) {
  if (!andra.size) return;
  const B = window.__bat, mx = B.W / 2 / B.skala + 350, my = B.H / B.skala + 350;
  for (const o of andra.values()) {
    const p = o.plats;
    if (!p || Math.abs(p.x - B.kam.x) > mx || Math.abs(p.y - B.kam.y) > my) continue;
    const a = Math.max(0, o.alfa) * SYNS;
    const fart = Math.min(1, o.v / 190);
    if (fart > .05) {                               // kölvattnet, längre ju fortare båten åker
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.h);
      ctx.globalAlpha = a * fart;
      const L = 150 + Math.min(500, o.v * .9); ctx.drawImage(SKUM, -95 - L, -75, L, 150);
      ctx.restore();
    }
    ctx.globalAlpha = a;
    B.ritaBat(t + (parseInt(o.id, 36) % 100) / 10, p, o.fiske, o.typ, o.sida, o.utseende || null);
  }
  ctx.globalAlpha = 1;
}

// ---------------- namn och level när man trycker på en båt ----------------
const skylt = document.createElement('div');
skylt.className = 'annan-namn borta'; skylt.setAttribute('aria-live', 'polite');
const skyltNamn = document.createElement('b'), skyltLevel = document.createElement('small');
skylt.append(skyltNamn, skyltLevel);
document.querySelector('.bat-scen').appendChild(skylt);
let vald = null, valdTill = 0, under = false;
// var på skärmen en båt syns: { x, y, r }, r = ungefär halva båten i pixlar. I 3D-vyn svarar pov3d.js.
function skarm(o) {
  const P = window.POV3D, B = window.__bat;
  if (P && P.aktiv) return P.tacker && P.skarm ? P.skarm(o) : null;
  return o.plats && { x: B.W / 2 + (o.plats.x - B.kam.x) * B.skala, y: B.CY + (o.plats.y - B.kam.y) * B.skala, r: 110 * B.skala };
}
// den andra båten vid en punkt på skärmen, med god marginal för fingret
function vid(sx, sy) {
  let bast = null, avst = 1e9;
  for (const o of andra.values()) {
    const p = o.borta ? null : skarm(o); if (!p) continue;
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < Math.max(30, Math.min(110, p.r + 14)) && d < avst) { bast = o; avst = d; }
  }
  return bast;
}
function visaNamn(o) {
  if (!o) { vald = null; skylt.classList.add('borta'); return; }
  vald = o; valdTill = nuS() + 4;
  skyltNamn.textContent = o.namn || 'Fiskare';
  skyltLevel.textContent = (o.bott ? 'Bott · ' : '') + (o.level ? 'Level ' + o.level : '');   // bottarna körs av servern (server/src/bottar.js)
  // skylten sitter ovanför båten, men under den om den annars skulle täcka den egna båten
  const p = skarm(o), B = window.__bat, P = window.POV3D;
  if (p && !(P && P.aktiv)) {
    const dx = Math.abs(B.W / 2 + (B.bat.x - B.kam.x) * B.skala - p.x), dy = p.y - (B.CY + (B.bat.y - B.kam.y) * B.skala);
    under = dx < skylt.offsetWidth / 2 + p.r && dy > 0 && dy < p.r * 2 + skylt.offsetHeight + 12;
  } else under = false;
  skylt.classList.remove('borta'); flyttaSkylt();
}
function flyttaSkylt() {
  if (!vald) return;
  const p = nuS() < valdTill && andra.get(vald.id) === vald && !vald.borta ? skarm(vald) : null;
  if (!p) { visaNamn(null); return; }
  const B = window.__bat, b = skylt.offsetWidth / 2 + 10, h = skylt.offsetHeight;
  const y = under ? p.y + p.r + 10 : Math.max(12, p.y - p.r - 10 - h);
  skylt.style.transform = `translate(${Math.round(Math.max(b + (B.vkant || 0), Math.min(B.W - b, p.x)))}px,${Math.round(y)}px) translate(-50%,0)`;
}

window.Online = { andra, uppdatera, vid, visaNamn, rita, taEmot, get oppen() { return oppen; } };
})();
