// ================= FISKHANDLAREN: BYTE =================
// Knappen Byte i Hinken (Melvin 2026-12-22). En fiskhandlare kommer fram, väljer några av fiskarna i hinken och ger en bättre fisk tillbaka.
// Så fungerar bytet:
//   * Han väljer själv: oftast många, ibland alla och ibland bara några, högst MAX.
//   * Man kan aldrig förlora på det. Den nya fisken är alltid värd mer än allt han tog tillsammans (OKNING), och minst lika fin som den finaste han tog.
//   * Legendariska fiskar, sagofiskar och bossar tar han aldrig, och inte heller en fisk som han själv har gett (f.byte). Annars gick det att
//     byta samma fisk om och om igen och bli rik utan att fiska.
//   * Arten är alltid en som lever i en sjö som man har låst upp. Den räknas i indexet, precis som en fångad fisk.
//   * Allt är klart och sparat redan när man trycker på knappen. Stängs spelet mitt i animationen ligger den nya fisken i hinken.
// Animationen är fyra delar (DELAR längre ner). Ett tryck hoppar till nästa del, och gör man inget spelas alla i rad. Sist kommer fångstkortet (app.js bytt).
// Bilderna ritas av byte/rita_handlare.py och byte/rita_stand.py.
(() => {
const SPEL = window.SPEL, F = window.Fiske, S = () => SPEL.S, SP = SPEL.SP, LJ = SPEL.LJ, T = F.tabeller;

// ---------------- bytet ----------------
const MINST = 2, MAX = 24;                       // så många fiskar behövs, och så många ryms i lådan
const OKNING = [[.62, 1.1, 1.35], [.27, 1.35, 1.8], [.09, 1.8, 2.6], [.02, 3, 5]];      // [hur ofta, från, till]: så många gånger mer är den nya värd än allt han tog. 1,4 i snitt
const FINARE = [1, .85, .65, .45, .28, .02, 0];  // chansen att den nya fisken är en nivå finare än den finaste han tog (index = nivån, 0–6)
// i nya spel är det sällsynta svårare att få i början (sallsynt.js), och då gäller det här också: en femtedel av chansen med startutrustningen, hela med den bästa
const lattare = () => { const B = window.Sallsynt, u = window.utrustning; return B && u && !B.gammal(S()) ? .2 + .8 * B.framsteg((u.spo().sallsynt || 1) * (u.bete().sallsynt || 1)) : 1; };
const slump = (a, b) => a + Math.random() * (b - a);
const tar = f => !f.byte && !f.boss && !SP[f.sp].saga && F.niva(f) < 5;
const mojliga = () => S().hink.filter(tar);

function valjUt(lista) {
  const n = lista.length, r = Math.random();
  const antal = r < .15 ? slump(MINST, Math.max(MINST, n * .4)) : r < .75 ? slump(n * .5, n * .9) : n;      // några, många, alla
  const kvar = [...lista]; for (let i = kvar.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [kvar[i], kvar[j]] = [kvar[j], kvar[i]]; }
  return kvar.slice(0, Math.min(n, MAX, Math.max(MINST, Math.round(antal))));
}
function lotta(lista, vikt) { let r = Math.random() * lista.reduce((s, x) => s + vikt(x), 0); for (const x of lista) if ((r -= vikt(x)) <= 0) return x; return lista[lista.length - 1]; }
// En riktig fisk som passar värdet: nivån lottas först, sedan art och varianter. Det som är ovanligt på kroken är ovanligt här också.
function nyFisk(tagna) {
  const summa = tagna.reduce((s, f) => s + f.pris, 0), finast = Math.max(...tagna.map(F.niva)), [, fran, till] = lotta(OKNING, x => x[0]), pris = Math.max(summa + 1, Math.round(summa * slump(fran, till)));
  const U = window.UPPLASNING, arter = new Map();
  for (const o of window.OMRADEN || []) if (!U || U.upplast(o.id)) for (const id in o.arter) if (SP[id] && !(arter.has(id) && arter.get(id).varde >= o.varde)) arter.set(id, o);
  const nivaer = Array.from({ length: 7 }, () => []), vanliga = lista => lista.filter(x => !x.chans && x.m >= 1);
  for (const [sp, o] of arter) for (const st of vanliga(T.STORLEK)) for (const ut of vanliga(T.UTSEENDE)) for (const ur of vanliga(T.URSPRUNG)) {
    if (ur.id === 'kunglig' && S().idx[sp]?.orig?.kunglig) continue;                        // en kunglig per art, som på kroken
    const varde = T.ART_RAR[SP[sp].r].p * st.m * ut.m * ur.m * o.varde;                     // ungefär vad en sådan fisk brukar vara värd
    if (varde <= pris * 1.4) nivaer[F.niva({ sp, storlek: st.id, look: ut.id, orig: ur.id })].push({ sp, o, st, ut, ur, varde, p: T.ART_RAR[SP[sp].r].w * st.p * ut.p * ur.p });
  }
  let n = finast; const l = lattare(); if (Math.random() < FINARE[n] * l) n++; if (Math.random() < FINARE[n] * .35 * l) n++;
  while (n < 5 && nivaer[n].length && Math.max(...nivaer[n].map(x => x.varde)) * 3 < pris) n++;      // mycket mer värd än nivån brukar vara: då är den finare
  while (n > finast && !nivaer[n].length) n--;
  while (n < 6 && !nivaer[n].length) n++;
  const x = lotta(nivaer[n].length ? nivaer[n] : nivaer.flat(), x => { const l = Math.log(x.varde / pris); return Math.pow(x.p, .6) * Math.exp(-l * l / 2); });
  const f = F.skapaFisk(x.sp, x.st.id, x.ut.id, x.ur.id); f.pris = pris; f.omrade = x.o.id; f.byte = 1; return f;
}
function gor() {
  const lista = mojliga(); if (lista.length < MINST) return null;
  const tagna = valjUt(lista), ny = nyFisk(tagna), bort = new Set(tagna.map(f => f.uid)), kvar = lista.filter(f => !bort.has(f.uid));
  S().hink = [ny, ...S().hink.filter(f => !bort.has(f.uid))];
  const nya = F.registrera(ny, 'byte');      // sparar också spelet
  if (window.Dagbok) window.Dagbok.skriv('byte', window.Dagbok.fisk(ny), tagna.length, Math.round(tagna.reduce((s, f) => s + f.pris, 0)), nya.art ? 'art' : nya.kombo ? 'kombo' : '', tagna.map(window.Dagbok.fisk));
  return { tagna, kvar, ny, nya };
}

// ---------------- bilderna ----------------
const NAMN = ['vila', 'blink', 'hej1', 'hej2', 'hej3', 'hej4', 'hej5', 'lyft1', 'lyft2', 'halla', 'titta1', 'titta2', 'titta3', 'titta4', 'titta5', 'lock1', 'lock2', 'knip', 'ge1', 'ge2', 'ge3', 'ge4', 'h-halla', 'h-titta1', 'h-titta', 'h-lock2'], BB = 880, BH = 1056;
const STAND = ['bak', 'disk', 'markis', 'lada-bak', 'lada-fram', 'lock'], bilder = {};
// hämtas när man öppnar Hinken, så att de är framme när man trycker på knappen
function hamta() { for (const n of [...NAMN, ...STAND]) if (!bilder[n]) { const i = bilder[n] = new Image(); i.src = `img/byte/${n}.webp`; i.klar = i.decode ? i.decode().catch(() => {}) : Promise.resolve(); } }
const framme = () => Promise.race([Promise.all(Object.values(bilder).map(i => i.klar)), new Promise(r => setTimeout(r, 2500))]);      // långsamt nät: börja ändå

// ---------------- scenen ----------------
const FARG = ['#b7d6ee', '#8ff0ab', '#7cc4ff', '#c993ff', '#ffa544', '#ffd84a', '#ff7ad9'];      // ljuset i lådan, efter nivån
const lugn = matchMedia('(prefers-reduced-motion: reduce)');
let igang = false;

function scen(byte) {
  const { tagna, kvar, ny } = byte, el = document.createElement('div'), n = F.niva(ny); el.className = 'byte-scen'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Fiskhandlaren');
  const visade = [...tagna, ...kvar.slice(0, Math.max(0, 14 - tagna.length))].sort(() => Math.random() - .5);      // på disken: alla han tar, och några av dem som blir kvar
  const bild = (namn, klass) => `<img class="${klass}" src="img/byte/${namn}.webp" alt="" draggable="false">`;
  el.innerHTML = `<div class="bs-allt">${bild('bak', 'bs-bak')}<div class="bs-ljus"></div><div class="bs-stralar"></div>
    <canvas class="bs-gubbe" width="${BB}" height="${BH}"></canvas>
    <div class="bs-disk"></div>
    <div class="bs-lada">${bild('lada-bak', '')}<i class="bs-sken"></i><div class="bs-i"></div>${bild('lada-fram', 'bs-fram')}<i class="bs-springor"></i>${bild('lock', 'bs-lock')}</div>
    <canvas class="bs-hander" width="${BB}" height="${BH}"></canvas>
    <div class="bs-fiskar">${visade.map(f => `<div class="bs-fisk" data-uid="${f.uid}">${SPEL.fiskbild(f, { mini: true })}</div>`).join('')}</div>
    <div class="bs-ny"><i class="bs-glod"></i><i class="bs-form"><b style="--img:url('${SPEL.fiskFil(ny)}')"></b></i></div>
    <div class="bs-markis"></div></div>
    <div class="bs-bubbla"><span></span></div>
    <div class="bs-morker"></div>
    <div class="bs-delar">${DELAR.map(() => '<i><b></b></i>').join('')}</div>`;
  const $ = s => el.querySelector(s), allt = $('.bs-allt'), gubbe = $('.bs-gubbe'), hander = $('.bs-hander'), lada = $('.bs-lada'), lock = $('.bs-lock'), nya = $('.bs-ny'), bubbla = $('.bs-bubbla'), stralar = $('.bs-stralar');
  el.style.setProperty('--nf', FARG[n]);

  // måtten: allt räknas från gubbens bredd (g), så att han, lådan och disken har samma skala på alla skärmar
  let M = {}; const fiskarna = [...el.querySelectorAll('.bs-fisk')];
  function matt() {
    const w = innerWidth, h = innerHeight, ligg = w > h, topp = parseFloat(getComputedStyle(el).paddingTop) || 0, g = Math.min(w * 1.06, h * (ligg ? .72 : .53)), disk = ligg ? h * .69 : Math.max(h * .585, topp + 76 + g * .9), antal = visade.length;      // disk = diskens bakre kant, topp = kamerans plats överst på skärmen. Pratbubblan ska få plats ovanför mössan
    M = { w, h, g, disk, ligg, mitt: w / 2 }; for (const [k, v] of Object.entries({ g, disk, w, h })) el.style.setProperty('--' + k, v + 'px');
    el.classList.toggle('ligg', ligg);
    // var fiskarna ligger: i rader framför lådan, eller på liggande skärm i två högar bredvid den
    const hogar = ligg ? 2 : 1, iHog = Math.ceil(antal / hogar), rader = Math.min(ligg ? 3 : 4, Math.ceil(iHog / (ligg ? 3 : 4))), perRad = Math.ceil(iHog / rader);
    const bredd = ligg ? Math.min((w - g * .98) / 2 - 12, g * .95) : Math.min(w - 32, g), fb = Math.min(g * .30, bredd / perRad * 1.25), yta = ligg ? [disk + g * .09, Math.min(h - fb * .42, disk + g * .33)] : [disk + g * .24, Math.min(h - 74, disk + g * .52)];
    el.style.setProperty('--bredf', fb + 'px');
    fiskarna.forEach((x, i) => {
      if (x.classList.contains('i')) return;      // ligger redan i lådan
      const hog = i % hogar, nr = i / hogar | 0, rad = nr / perRad | 0, irad = Math.min(perRad, Math.ceil((antal - hog) / hogar) - rad * perRad), mitt = ligg ? w / 2 + (hog ? 1 : -1) * (g * .49 + bredd / 2) : w / 2;
      x.slump ||= [slump(-1, 1), slump(-1, 1), slump(-13, 13)];
      x.plats = { x: mitt + ((nr % perRad + .5) / irad - .5) * (bredd - fb * .15) + x.slump[0] * fb * .06, y: yta[0] + (rader === 1 ? .4 : rad / (rader - 1)) * (yta[1] - yta[0]) + x.slump[1] * fb * .05, v: x.slump[2] };
      x.style.left = x.plats.x - fb / 2 + 'px'; x.style.top = x.plats.y - fb * .22 + 'px';
    });
  }
  // en bild av gubben. hand = bilden av armarna när de är framför lådan: den ligger ovanpå lådan, och det som lådan skymmer är genomskinligt
  let nu = '';
  function visa(namn, hand = '') {
    if (nu === namn + hand) return; nu = namn + hand;
    for (const [duk, b] of [[gubbe, bilder[namn]], [hander, bilder[hand]]]) { const x = duk.getContext('2d'); x.clearRect(0, 0, BB, BH); if (b && b.complete && b.naturalWidth) x.drawImage(b, 0, 0, BB, BH); }
  }

  // ---- tiden: allt i en del går att hoppa över. Då är väntan slut direkt, animationerna hamnar i sitt slutläge och ljuden hoppas över ----
  let del = null;
  const v = ms => del.hopp ? Promise.resolve() : new Promise(r => { const d = del, slut = () => { clearTimeout(t); d.vantar.delete(slut); r(); }, t = setTimeout(slut, lugn.matches ? ms * .6 : ms); d.vantar.add(slut); });
  const an = (x, ram, o) => { const a = x.animate(ram, { fill: 'forwards', easing: 'ease-out', ...o }); if (del.hopp) a.finish(); else del.anim.add(a); return a; };
  const lat = (namn, ...a) => { if (!del.hopp && LJ[namn]) LJ[namn](...a); };
  const spraj = (...a) => { if (!del.hopp) SPEL.burst(...a); };
  const hoppa = () => { if (!del || del.hopp) return; const d = del; d.hopp = true; for (const a of d.anim) { try { if (a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) {} } for (const s of [...d.vantar]) s(); };
  const serie = async (rad, ms) => { for (const [a, b] of rad) { visa(a, b); await v(ms); } };
  const knuff = (kraft = 1, ms = 170) => { for (const x of [gubbe, hander]) an(x, [{ transform: 'none' }, { transform: `scale(${1 + .035 * kraft},${1 - .045 * kraft})`, offset: .4 }, { transform: 'none' }], { duration: ms * 1.6, fill: 'none' }); };      // armarna ligger i två lager, så båda rör sig alltid lika
  function sag(text) { bubbla.firstChild.textContent = text; an(bubbla, [{ opacity: 0, transform: 'scale(.3) rotate(-6deg)' }, { opacity: 1, transform: 'scale(1.08) rotate(1deg)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 320 }); }
  const tyst = () => an(bubbla, [{ opacity: 1 }, { opacity: 0 }], { duration: 140 });

  const H = { el, $, v, an, lat, spraj, serie, knuff, visa, sag, tyst, allt, gubbe, hander, lada, lock, nya, bubbla, stralar, tagna, kvar, ny, n, get M() { return M; }, get hopp() { return del.hopp; } };
  matt(); addEventListener('resize', matt); document.getElementById('lager').appendChild(el);

  return { el, async spela() {
    const start = performance.now();
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (performance.now() - start > 250) hoppa(); });
    const tangent = e => { if ([' ', 'Enter', 'Escape', 'ArrowRight'].includes(e.key)) { e.preventDefault(); hoppa(); } }; addEventListener('keydown', tangent);
    const streck = [...el.querySelectorAll('.bs-delar b')];
    for (const [i, [spela, ms]] of DELAR.entries()) {
      del = { hopp: false, vantar: new Set(), anim: new Set() };
      an(streck[i], [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: ms, easing: 'linear' });
      await spela(H);
      hoppa();                                     // inget från den här delen får ligga kvar och störa nästa
    }
    removeEventListener('keydown', tangent); removeEventListener('resize', matt);
  } };
}

// ---------------- de fyra delarna: [animationen, ungefär hur lång den är i ms] ----------------
const DELAR = [[kommer, 2700], [valjer, 4200], [skakar, 3150], [ger, 2250]];

// 1. Ståndet fälls upp och fiskhandlaren reser sig bakom disken och vinkar
async function kommer({ el, $, v, an, lat, serie, visa, sag, tyst, gubbe, M }) {
  visa('vila');
  an(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); lat('byteStand');
  an($('.bs-bak'), [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 900 });
  an($('.bs-markis'), [{ transform: 'translateY(-105%)' }, { transform: 'translateY(6%)', offset: .7 }, { transform: 'none' }], { duration: 520, delay: 80, fill: 'both' });
  an($('.bs-disk'), [{ transform: 'translateY(70%)' }, { transform: 'translateY(-2%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: 60, fill: 'both' });
  an(gubbe, [{ transform: `translateY(${M.g}px) scale(.96,1.05)` }, { transform: 'translateY(-5%) scale(.97,1.04)', offset: .62 }, { transform: 'translateY(1.5%) scale(1.03,.97)', offset: .82 }, { transform: 'none' }], { duration: 620, delay: 380, fill: 'both' });
  await v(700); lat('byteDuns', .5); await v(180); visa('blink'); await v(80); visa('vila'); await v(60);
  sag('Hej! Ska vi byta?'); lat('byteHej');
  const sidan = (fran, till) => an(gubbe, [{ transform: `translateX(${fran}%)` }, { transform: `translateX(${till}%)` }], { duration: 260, easing: 'ease-in-out' });      // han lutar sig åt sidan, så att handen får plats på smala skärmar
  sidan(0, -6); await serie([['hej1'], ['hej2'], ['hej3']], 65);
  for (let i = 0; i < 3; i++) await serie([['hej4'], ['hej5'], ['hej5'], ['hej4'], ['hej3'], ['hej3']], 52);
  sidan(-6, 0); await serie([['hej2'], ['hej1']], 65); visa('vila');
  await v(140); tyst();
}

// 2. Lådan ställs fram, fiskarna hamnar på disken, han tittar igenom dem och tar dem han vill ha
async function valjer({ el, $, v, an, lat, spraj, serie, knuff, visa, sag, lada, tagna, M }) {
  serie([['lyft1'], ['lyft2']], 90); lada.style.visibility = 'visible';      // händerna är uppe när lådan kommer, och tar sedan tag i kanten
  an(lada, [{ transform: `translateX(${M.w * .5 + M.g * .5}px) rotate(3deg)` }, { transform: 'translateX(-2.5%) rotate(-1.2deg)', offset: .74 }, { transform: 'none' }], { duration: 500 }); v(350).then(() => lat('byteDuns', 1));
  const fiskar = [...el.querySelectorAll('.bs-fisk')], tas = new Set(tagna.map(f => String(f.uid)));
  fiskar.forEach((x, i) => {
    x.style.visibility = 'visible'; const d = 220 + i * Math.min(45, 520 / fiskar.length), vr = x.plats.v;
    an(x, [{ transform: `translate(${(M.mitt - x.plats.x) * .5}px,${M.h - x.plats.y + 90}px) rotate(${vr * 5}deg)` }, { transform: `translate(0,${-M.g * .06}px) rotate(${vr * 1.6}deg)`, offset: .66 }, { transform: `rotate(${vr}deg)` }], { duration: 430, delay: d, fill: 'both' });
    if (i % 2 === 0 || fiskar.length < 8) v(d + 400).then(() => lat('byteFisk', .35));
  });
  await v(520); visa('halla', 'h-halla'); knuff(.5); await v(260);
  await serie([['titta1', 'h-titta1'], ['titta2', 'h-titta']], 85); await v(460); visa('titta3', 'h-titta'); await v(120); visa('titta4', 'h-titta'); lat('byteHm'); await v(360); visa('titta5', 'h-titta'); await v(110); visa('titta4', 'h-titta'); await v(170);
  visa('titta3', 'h-titta'); await v(70); visa('halla', 'h-halla'); knuff(.8);
  // de som han tar hoppar ner i lådan, en i taget och fortare och fortare. Halvvägs byter de lager, så att de landar bakom framsidan
  const valda = fiskar.filter(x => tas.has(x.dataset.uid)), hem = $('.bs-i'), r = lada.getBoundingClientRect(), tid = Math.min(150, 1250 / valda.length), upp = 250, ner = 190; sag('Jag tar 1!');
  for (const [i, x] of valda.entries()) {
    const fb = x.offsetWidth, sk = .62, till = { x: r.width / 2 + slump(-.20, .20) * M.g, y: (.288 - .045 * i / Math.max(8, valda.length) - slump(0, .012)) * M.g }, over = { x: r.width / 2 + (till.x - r.width / 2) * .8, y: -.07 * M.g };      // var i lådan den landar, och högst upp på vägen dit
    const s = Math.random() < .5 ? -1 : 1, slut = slump(-24, 24), varv = 360 * s + slut - x.plats.v, dx = r.left + over.x - x.plats.x, dy = r.top + over.y - x.plats.y;
    x.style.zIndex = 5; an(x, Array.from({ length: 7 }, (_, k) => { const t = k / 6; return { transform: `translate(${dx * t}px,${dy * (1 - (1 - t) ** 2)}px) rotate(${x.plats.v + varv * .56 * t}deg) scale(${1 - (1 - sk) * .7 * t})` }; }), { duration: upp, easing: 'linear' });
    v(upp).then(() => {
      hem.appendChild(x); x.classList.add('i'); x.style.zIndex = ''; x.style.left = till.x - fb / 2 + 'px'; x.style.top = till.y - fb * .22 + 'px';
      an(x, Array.from({ length: 6 }, (_, k) => { const t = k / 5; return { transform: `translate(${(over.x - till.x) * (1 - t)}px,${(over.y - till.y) * (1 - t * t)}px) rotate(${slut - varv * .44 * (1 - t)}deg) scale(${sk + (1 - sk) * .3 * (1 - t)})` }; }), { duration: ner, easing: 'linear' });
      return v(ner);
    }).then(() => {
      lat('byteFisk', .6 + .4 * i / valda.length); $('.bs-bubbla span').textContent = `Jag tar ${Math.max(i + 1, parseInt($('.bs-bubbla span').textContent.slice(8)) || 1)}!`;
      spraj(r.left + till.x, r.top + M.g * .24, 4, { farger: ['#e6f6ff', '#ffffff', '#b5e2f7'], form: 'droppe', fart: 4, upp: 3, st: 6, liv: 34 });
    });
    await v(tid);
  }
  await v(500);
  $('.bs-bubbla span').textContent = `Jag tar ${tagna.length}!`;
  // resten får man tillbaka
  const resten = fiskar.filter(x => !tas.has(x.dataset.uid));
  resten.forEach((x, i) => an(x, [{ transform: `rotate(${x.plats.v}deg)` }, { transform: `translate(${(M.mitt - x.plats.x) * .4}px,${M.h - x.plats.y + 120}px) rotate(${x.plats.v * 3}deg)` }], { duration: 330, delay: i * 25, easing: 'ease-in', fill: 'both' }));
  await v(resten.length ? 480 : 380);
}

// 3. Locket på, och så skakar han. Ljuset i lådan blir finare för varje skakning, ända upp till nivån på den nya fisken
async function skakar({ el, $, v, an, lat, spraj, serie, knuff, visa, tyst, gubbe, hander, lada, lock, allt, n, M }) {
  tyst(); visa('lock1'); await v(70); lock.style.visibility = 'visible';
  an(lock, [{ transform: `translate(${M.w * .5 + M.g * .5}px,-62%) rotate(16deg)` }, { transform: 'translate(2%,-40%) rotate(-3deg)', offset: .68, easing: 'ease-in' }, { transform: 'none' }], { duration: 380 });
  await v(380); lat('byteDuns', .9); for (const x of $('.bs-i').children) x.style.visibility = 'hidden';
  await v(60); visa('lock2', 'h-lock2'); knuff(.7); await v(240);
  const ljus = [$('.bs-sken'), $('.bs-springor')], steg = [Math.min(n, 1), Math.ceil(n / 2), n];
  // gubben, armarna och lådan skakar runt samma punkt (lådans botten) och lika långt, så att händerna sitter kvar på locket
  gubbe.style.transformOrigin = hander.style.transformOrigin = '50% 89.8%';
  for (let i = 0; i < 3; i++) {
    visa('knip', 'h-lock2'); lat('byteSkaka', i, steg[i]); const k = (.55 + i * .42) * M.g * .01, T = 460 + i * 90, varv = 5 + i;
    const ram = Array.from({ length: varv * 2 + 1 }, (_, j) => { const s = j === 0 || j === varv * 2 ? 0 : j % 2 ? 1 : -1; return { transform: `translate(${s * 1.9 * k}px,${-Math.abs(s) * (j % 4 < 2 ? 1.9 : .3) * k}px) rotate(${s * 1.2 * (.55 + i * .42)}deg)` }; });
    for (const x of [lada, gubbe, hander]) an(x, ram, { duration: T, easing: 'linear', fill: 'none' });
    el.style.setProperty('--ljus', FARG[steg[i]]);
    const styrka = [.45, .72, 1][i], fore = [0, .45, .72][i]; for (const x of ljus) an(x, [{ opacity: fore }, { opacity: styrka, offset: .7 }, { opacity: styrka }], { duration: T });
    if (i === 2) an(allt, [{ transform: 'none' }, { transform: `scale(${M.ligg ? 1.015 : 1.035})` }], { duration: T + 250, easing: 'ease-in-out' });
    await v(T * .55); const r = lada.getBoundingClientRect(); spraj(r.left + r.width / 2, r.top + r.height * .34, 6 + i * 9, { farger: [FARG[steg[i]], '#ffffff'], form: 'gnista', fart: 5 + i * 3, upp: 3, g: .08, st: 5 + i, liv: 46 });
    await v(T * .45); visa('lock2', 'h-lock2'); await v([210, 170, 120][i]);
  }
}

// 4. Locket flyger av och den nya fisken stiger upp framför honom, som en skugga i nivåns färg. Den växer sakta medan scenen tonas bort, och så kommer kortet
async function ger({ el, $, v, an, lat, spraj, serie, visa, sag, allt, lada, lock, nya, stralar, bubbla, n, M }) {
  const r = lada.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .40; el.style.setProperty('--ljus', FARG[n]);
  an(lock, [{ transform: 'none' }, { transform: `translate(${M.g * .40}px,${-M.g * .46}px) rotate(64deg)`, offset: .42, easing: 'ease-in' }, { transform: `translate(${M.w * .5 + M.g * .55}px,${M.h * .5}px) rotate(210deg)` }], { duration: 800, easing: 'ease-out' });
  lat('byteUpp', n); spraj(x, y, 26 + n * 8, { farger: [FARG[n], '#ffffff', '#fff3c4'], form: 'gnista', fart: 12, upp: 6, st: 7, liv: 70 });
  an(stralar, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 620 });
  visa('ge1'); nya.style.visibility = 'visible';
  const upp = -M.g * .15, lage = (dy, s, v = 0) => `translate(-50%,-50%) translateY(${dy}px) scale(${s}) rotate(${v}deg)`;
  an(nya, [{ transform: lage(-M.g * .02, .3, -10), opacity: 0 }, { transform: lage(upp * .5, .7, 3), opacity: 1, offset: .35 }, { transform: lage(upp * 1.08, 1.03, -2), offset: .78 }, { transform: lage(upp, 1) }], { duration: 820, easing: 'ease-in-out' });
  await v(150); visa('ge2'); await v(330); visa('ge3'); await v(200);
  sag('Varsågod!'); lat('byteHej', 1);
  await serie([['ge4'], ['ge4'], ['ge3'], ['ge4'], ['ge4']], 130); await v(200);
  an(bubbla, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); an($('.bs-delar'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  // den växer bara lite och mjukt, och tonas bort innan kortet kommer
  an(nya, [{ transform: lage(upp, 1), opacity: 1 }, { transform: lage(upp - M.g * .015, 1.09), opacity: 1, offset: .55 }, { transform: lage(upp - M.g * .03, 1.18), opacity: 0 }], { duration: 560, easing: 'ease-in-out' });
  an(stralar, [{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: 'ease-in' }); an($('.bs-morker'), [{ opacity: 0 }, { opacity: 1 }], { duration: 560, easing: 'ease-in-out' });
  await v(500);
}

// ---------------- knappen ----------------
async function oppna() {
  if (igang || F.upptagen) return; hamta();
  const byte = gor(); if (!byte) return; igang = true;
  try {
    await F.bytt(byte.ny, byte.nya, async () => {
      if (LJ.byteKnapp) LJ.byteKnapp();
      await framme();
      const s = scen(byte);
      try { await s.spela(); } catch (e) { console.error(e); }      // går något fel med animationen visas kortet ändå
      SPEL.ritaHink();
      s.el.style.pointerEvents = 'none';      // scenen är mörk nu och tonas bort först när kortets suddiga bakgrund ligger över den, så att Hinken inte lyser igenom
      s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 320, fill: 'both' }).finished.catch(() => {}).then(() => s.el.remove());
    });
  } finally { igang = false; }
}
document.getElementById('byteKnapp').addEventListener('click', oppna);
document.querySelector('#flikar [data-v=hinken]').addEventListener('click', hamta);

window.Byte = { gar: () => mojliga().length >= MINST, tar, valjUt, nyFisk, gor, oppna, OKNING, MINST, MAX, get igang() { return igang; } };
SPEL.ritaHink();
})();
