// ================= ANDRA SPELARES BÅTAR =================
// Visar de andra spelarnas båtar på kartan (och i 3D-vyn, pov3d.js). Man kan inte påverka varandra, bara se varandra.
// Spelet är alltid single player i grunden: det här ansluter tyst i bakgrunden när spelet har startat. Går servern inte att nå,
// eller tappas nätet, tonas de andra båtarna bort och inget annat händer. Inga felmeddelanden, och inget sparas.
// Servern ligger i server/ (Cloudflare). Dit skickas båtens plats, riktning, fart, typ och utseende, om gubben fiskar, namn och level,
// hur långt man har kommit i spelet (gavor.js) och vad som har hänt (dagbok.js), som bara visas i Melvins dashboard.
// Trycker man på en annan båt visas spelarens namn och level en stund ovanför den.
// Härifrån kommer också guld- och diamantplatserna (platser.js), så att alla ser samma.
//
// Varje värld är sin egen server: man ser bara dem som är i samma värld. Servern sover nästan hela tiden för att räcka till på gratisnivån, och därför är
// det spelet som gör jobbet: bottarna kommer som en film några minuter i taget och spelas upp här (taFilm), servern säger var alla andra spelare är och
// spelet väljer vilka som är nära nog att synas (valj), och är ingen annan i närheten sägs det bara då och då var den egna båten är (marginal).
(() => {
const SERVER = 'wss://fiske-online.fiskespelet.workers.dev/v1';
// Bara den riktiga sidan ansluter. Vid test på den egna datorn: index.html?server=ws://localhost:8787/v1
const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const adress = location.hostname === 'melle1010.github.io' ? SERVER : lokal ? new URLSearchParams(location.search).get('server') : null;

// v=2: spelet förstår filmerna (server/src/index.js). Utan varld är det Norden
const lank = adress && adress + (adress.includes('?') ? '&' : '?') + 'v=2' + (window.VARLD && !window.VARLD.hemma ? '&varld=' + window.VARLD.id : '');

const TAKT = 250;            // så ofta kollas om de andra behöver få veta något nytt (ms)
const FEL = 45;              // så långt fel (världsenheter, båten är 300 lång) får de andra gissa innan de får ett nytt besked
const LIV = 4;               // åker man rakt fram länge skickas ändå ett besked så här ofta (s)
const GISSA = 6;             // en båt som inte hörs av gissas framåt så här länge (s), sedan stannar den
const NARA = 5500, BORTA = 6500;   // en båt börjar synas inom NARA och slutar synas utanför BORTA (skärmen visar som mest ungefär 3 800)
const HOGST = 30;            // så många båtar syns som mest på en gång: de närmaste, och spelare före bottar
const TONA = 1.2;            // båtar tonas in och ut (s)
const SYNS = .75;            // andras båtar är lite genomskinliga på kartan, så att man ser vilken som är ens egen (Melvin 2026-12-22)
const MELLAN = 300;          // båtar som ligger på samma ställe ritas minst så här långt isär
const FAS = { siktar: 1, kastar: 1, vantar: 1, napp: 1, drillar: 2, upp: 2, boss: 2 };   // vad gubben gör, som siffra till servern

const andra = new Map();     // id -> båt som syns
const kanda = new Map();     // id -> det senaste servern har sagt om en båt, också de som är för långt bort för att synas
const vy = document.getElementById('vy-bat');
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const nuS = () => performance.now() / 1000;
const TRAEKA = { id: 'traeka', fart: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272 };
const battyp = id => (window.UTRUSTNING && window.UTRUSTNING.hitta('bat', id)) || TRAEKA;   // okänd båt (nyare version av spelet): träekan

// ---------------- anslutningen ----------------
let ws = null, oppen = false, skickat = null, presenterad = '', presT = 0, nasta = 0, vantetid = 3, livT = 0, svarT = 0, doljT = 0, rapT = 0;
let film = [];               // det bottarna ska göra: [när (nuS), id, x, y, h, v, f, båt, namn, level, 1, stil], bara [när, id] = loggar ut, [när, null, plats] = guld eller diamant
let skillnad = null;         // hur serverns klocka går mot den här (s), mätt på det besked som kom fortast fram
let samlar = false;          // servern skickar filmer: då räcker det att berätta sällan och allt på en gång
let tatt = false, tittar = 0, sagt = false;      // tatt = så många spelare att servern bara berättar om de närmaste, tittar = Melvin tittar i dashboarden till dess, sagt = första rapporten är skickad

function anslut() {
  clearTimeout(nasta); nasta = 0;
  if (!adress || ws || document.hidden || (window.KONTO && window.KONTO.vantar) || window.SPARNING.pausad) return;      // en helt ny spelare väljer namn eller loggar in först (konto.js), annars hamnar hen i registret två gånger
  let s; try { s = new WebSocket(lank); } catch (e) { return; }
  ws = s;
  const nog = setTimeout(() => tappad(s), 10000);      // inget svar: försök igen senare
  s.onopen = () => {
    if (ws !== s) return;
    clearTimeout(nog); oppen = true; skickat = skillnad = null; presenterad = ''; svarT = rapT = nuS(); samlar = tatt = sagt = false; tittar = 0;
    presentera(); beratta();
  };
  s.onmessage = e => {
    if (ws !== s) return;
    svarT = nuS();
    if (e.data === 'o') { vantetid = 3; return; }
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m && m.klocka && window.DYGN) window.DYGN.synka(m.klocka);                          // serverns klocka: samma dag och natt för alla (dygn.js)
    if (Array.isArray(m)) taEmot(m);
    else if (m && Array.isArray(m.film)) taFilm(m);                                         // bottarna de närmaste minuterna
    else if (m && m.tatt !== undefined) tatt = !!m.tatt;
    else if (m && m.ofta) { tittar = nuS() + m.ofta; rapportera(); }
    else if (m && Array.isArray(m.platser) && window.Platser && window.Platser.delade) window.Platser.delade(m.platser, m.allt);   // guld- och diamantplatserna
    else if (m && Array.isArray(m.kuster) && window.Kuster) window.Kuster.egna(m.kuster);                                         // kustområden som är utlagda från dashboarden
    else if (m && Array.isArray(m.event)) {                                                 // liveevent för alla. De kommer alltid när man ansluter, efter filmen: nu vet vi vad servern kan
      if (!sagt) rapportera(true);
      if (window.LIVE && window.LIVE.franServern) window.LIVE.franServern(m.event);
    }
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
  setTimeout(() => { if (!oppen) { film = []; kanda.clear(); for (const o of andra.values()) o.borta = true; } }, 4000);
  clearTimeout(nasta);
  nasta = setTimeout(anslut, vantetid * 1000 * (.7 + Math.random() * .6));
  vantetid = Math.min(300, vantetid * 2);
}
setInterval(() => {
  if (!oppen) return;
  spela(); beratta();
  const n = nuS();
  if (n - presT > 5) presentera();
  if (sagt ? n - rapT > 2 : n - rapT > 4) rapportera(!sagt);
  if (n - livT > 30) { livT = n; try { ws.send('p'); } catch (e) {} }
  if (n - svarT > 45) tappad(ws);        // servern har slutat svara
}, TAKT);

if (adress) {
  if (document.readyState === 'complete') setTimeout(anslut, 1500);
  else addEventListener('load', () => setTimeout(anslut, 1500));     // spelet startar först
  addEventListener('online', () => { vantetid = 3; anslut(); });
  addEventListener('pagehide', () => { if (oppen) rapportera(false, true); koppla(); });
  addEventListener('pageshow', e => { if (e.persisted) anslut(); });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(doljT);
    if (document.hidden) { if (oppen) rapportera(false, true); doljT = setTimeout(koppla, 5000); }      // man har bytt app: båten försvinner för de andra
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
// hur långt man har kommit, och vilka gåvor man har fått (gavor.js), till Melvins dashboard. forst = anslutningen är ny, sist = spelet stängs eller läggs undan
function rapportera(forst, sist) {
  rapT = nuS();
  const G = window.Gavor; if (!G) return; if (forst) sagt = true;
  const lista = G.attSkicka(!!forst, samlar && { sist, ofta: tittar > rapT }); if (samlar && lista.length) beratta(true);
  for (const m of lista) try { ws.send(m); } catch (e) {}
}
// ---------------- berätta var den egna båten är ----------------
// De andra räknar själva båten framåt. Därför behövs ett nytt besked bara när den svänger, bromsar eller gör något annat. Är ingen annan i närheten
// behövs det ännu mer sällan: då är det bara att båten har kommit en bit som spelar roll, och är man ensam i världen sägs det med rapporten (rapportera).
// Så långt fel får servern ha om var båten är. Alla spel räknar likadant, så två som närmar sig varandra säger till oftare och oftare och vet precis i god tid
function marginal(b) {
  if (!samlar || tatt || tittar > nuS()) return FEL;
  let d = Infinity; for (const k of kanda.values()) if (!k.bott) { const [x, y] = dar(k); d = Math.min(d, Math.hypot(x - b.x, y - b.y)); }
  return Math.max(FEL, (d - BORTA - 1000) / 3);
}
function beratta(anda) {     // anda = något annat ska ändå skickas: då följer platsen med
  const B = window.__bat; if (!B || !B.redo) return;
  const b = B.bat, nu = nuS(), s = skickat;
  const n = { x: b.x, y: b.y, h: vinkel(b.h), v: vy.classList.contains('aktiv') && b.v > 8 ? Math.min(1200, b.v) : 0, f: (FAS[B.fiske.fas] || 0) * (B.fiskPos.r < 0 ? -1 : 1), bat: B.batNu().id, nu };
  if (s) {
    const dt = nu - s.nu, d = Math.min(GISSA, dt), fel = Math.hypot(n.x - s.x - Math.cos(s.h) * s.v * d, n.y - s.y - Math.sin(s.h) * s.v * d), far = marginal(b);
    if (far > FEL ? fel < (anda ? FEL : far) : n.f === s.f && n.bat === s.bat && !n.v === !s.v && fel < FEL && Math.abs(vinkel(n.h - s.h)) < .25 && !(n.v && dt > LIV)) return;
  }
  try { ws.send(JSON.stringify([Math.round(n.x), Math.round(n.y), Math.round(n.h * 100) / 100, Math.round(n.v), n.f, n.bat])); skickat = n; } catch (e) {}
}

// ---------------- de andras båtar ----------------
// Var en båt är nu, om den har fortsatt rakt fram
function dar(k, nu = nuS()) { const s = Math.min(GISSA, Math.max(0, nu - k.nu)) * k.v; return [k.x + Math.cos(k.h) * s, k.y + Math.sin(k.h) * s]; }
// ett besked om en båt. nu = när det gäller från
function minns([id, x, y, h, v, f, typ, namn, level, bott, stil], nu = nuS()) {
  const k = kanda.get(id) || { id, namn: '', stil: '' }; Object.assign(k, { x, y, h, v, f, typ, nu });
  if (namn) Object.assign(k, { namn: String(namn), level, bott: !!bott, stil: typeof stil === 'string' ? stil : '' });
  kanda.set(id, k); const o = andra.get(id); if (o && !o.borta) visa(k);
}
function visa(k) {
  const [x, y] = dar(k); let o = andra.get(k.id);
  if (!o || Math.hypot(o.x - x, o.y - y) > 2500) o = { id: k.id, x, y, h: k.h, v: 0, dx: 0, dy: 0, alfa: 0, fiske: { fas: 'sitter', t: 0, rodd: Math.random() }, sida: { x: -9, y: 0, r: Math.PI / 2 } };
  Object.assign(o, { mx: k.x, my: k.y, mh: k.h, mv: k.v, mf: k.f, nu: k.nu, typ: battyp(k.typ), borta: false, namn: k.namn, level: k.level, bott: k.bott, stil: k.stil });
  if (k.f) o.sida.r = Math.sign(k.f) * Math.PI / 2;
  andra.set(k.id, o);
}
// vilka som är nära nog att synas
function valj() {
  const B = window.__bat, nu = nuS(), nara = []; if (!B) return;
  for (const k of kanda.values()) { const [x, y] = dar(k, nu), d = Math.hypot(x - B.bat.x, y - B.bat.y), o = andra.get(k.id); if (d < (o && !o.borta ? BORTA : NARA)) nara.push([d + (k.bott ? 1e6 : 0), k]); }
  if (nara.length > HOGST) { nara.sort((a, b) => a[0] - b[0]); nara.length = HOGST; }
  const syns = new Set(nara.map(([, k]) => k.id));
  for (const [, k] of nara) { const o = andra.get(k.id); if (!o || o.borta) visa(k); }
  for (const o of andra.values()) if (!syns.has(o.id)) o.borta = true;
}
// båtarna från servern. allt = listan ersätter allt vi visste (men bottarna har sin film, när servern skickar en)
function taEmot([allt, batar, bort]) {
  if (allt) for (const k of [...kanda.values()]) if (!(samlar && k.bott)) kanda.delete(k.id);
  for (const rad of batar) minns(rad);
  for (const id of bort) kanda.delete(id);
  valj();
}
// Bottarna de närmaste minuterna, och guld och diamant som dyker upp under tiden: se packa() i server/src/film.js. fran = när filmen börjar (ms från det att
// den skickades), och tiderna i den är i fjärdedelar av en sekund därifrån. Allt läggs i kö och görs av spela() när det är dags.
function taFilm({ film: bottar, allt, klocka, fran, nya }) {
  const nu = nuS(), s = nu - klocka / 1000; skillnad = skillnad === null ? s : Math.min(skillnad, s); samlar = true;
  const start = klocka / 1000 + skillnad + fran / 1000, nar = k => start + k / 4;
  if (allt) { film = []; for (const k of [...kanda.values()]) if (k.bott) kanda.delete(k.id); }
  for (const [id, r, nytt, ut] of bottar) {
    for (let i = 0, j = 0; i < r.length; i += 6) { const [k, bat, namn, level, stil] = nytt[j + 1] && nytt[j + 1][0] <= r[i] ? nytt[++j] : nytt[j]; film.push([nar(r[i]), id, ...r.slice(i + 1, i + 6), bat, ...(namn && k === r[i] ? [namn, level, 1, stil] : [])]); }
    for (const k of ut) film.push([nar(k), id]);
  }
  for (const p of nya || []) film.push([nu + p[8] / 1000, null, p.slice(0, 8)]);
  film.sort((a, b) => a[0] - b[0]); if (window.Platser && window.Platser.delade) window.Platser.delade([], 0);      // servern finns: då gör spelet inga egna platser
  spela();
}
function spela() {
  if (!film.length && !kanda.size) return; const nu = nuS(), platser = []; let i = 0;
  for (; i < film.length && film[i][0] <= nu; i++) { const [t, id, ...r] = film[i]; if (id === null) platser.push(r[0]); else if (r.length) minns([id, ...r], t); else kanda.delete(id); }
  film.splice(0, i); if (platser.length && window.Platser) window.Platser.delade(platser, 0); valj();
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
  skyltNamn.textContent = o.namn || TXT('Fiskare');
  skyltLevel.textContent = o.level ? TXT`Nivå ${o.level}` : '';      // att en båt är en bott ska inte synas (Melvin 2026-12-22)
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

window.Online = { anslut, koppla() { if (oppen) rapportera(false, true); koppla(); }, andra, kanda, uppdatera, vid, visaNamn, rita, taEmot, get oppen() { return oppen; } };
})();
