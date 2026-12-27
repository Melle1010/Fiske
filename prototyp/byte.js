// ================= FISKHANDLAREN: BYTE =================
// Knappen Byte i Hinken (Melvin 2026-12-22). En fiskhandlare kommer fram, väljer några av fiskarna i hinken och ger en annan fisk tillbaka.
// Reglerna (hur han väljer, humören, vad fisken blir värd och när han säger nej) står i bytesregler.js. Här är knappen och scenen.
//   * Knappen är grå bara medan han vilar, och då räknar den ner. Går det inte att byta av något annat skäl kommer han ändå fram och säger varför.
//   * Arten är alltid en som lever i en sjö som man har låst upp. Den räknas i indexet, precis som en fångad fisk.
//   * Bonusarna som inte har med själva fisket att göra gäller hans fisk också (Melvin 2026-12-24): pokalerna, utrustningen och en ny art, men inte regn, område eller Lyckopriser.
//     Pokalerna och utrustningen ingår redan i det han räknar med (medBonusarnaI i app.js), så bara den nya arten gör fisken mer värd. Den kommer en gång per art, och tar
//     han tillbaka fisken räknar han bort den (handlarpris, varde i bytesregler.js), så kedjor lönar sig inte.
//   * Allt är klart och sparat redan när man trycker på knappen. Stängs spelet mitt i animationen ligger den nya fisken i hinken.
//   * Ibland är bytet ett fynd eller en skatt (TUR i bytesregler.js), och det har egna animationer (ger och skatten). Skatten märks inte på strecken längst ner.
//   * Efter väldigt många byten går han upp i nivå (NIVAER i bytesregler.js), och då spelas en egen animation före bytet (UPPGANG). Inget i spelet får visa att den är på väg.
// Animationen är fyra delar (DELAR längre ner), och den blir inte likadan två gånger (regi). Ett tryck hoppar till nästa del, och gör man inget spelas
// alla i rad. Sist kommer fångstkortet (app.js bytt). Bilderna ritas av byte/rita_handlare.py och byte/rita_stand.py.
(() => {
const SPEL = window.SPEL, F = window.Fiske, S = () => SPEL.S, SP = SPEL.SP, LJ = SPEL.LJ, T = F.tabeller, R = window.Bytesregler;

// ---------------- bytet ----------------
const hjalp = { niva: F.niva, saga: f => !!SP[f.sp].saga, namn: f => SP[f.sp].namn.split(' / ')[0] };
const slump = (a, b) => a + Math.random() * (b - a), en = l => l[Math.random() * l.length | 0];
// i nya spel är det sällsynta svårare att få i början (sallsynt.js), och då gäller det här också
const lattare = () => { const B = window.Sallsynt, u = window.utrustning; return B && u && !B.gammal(S()) ? R.START + (1 - R.START) * B.framsteg((u.spo().sallsynt || 1) * (u.bete().sallsynt || 1)) : 1; };
const oppnaSjoar = () => (window.OMRADEN || []).filter(o => !window.UPPLASNING || window.UPPLASNING.upplast(o.id));

function gor() {
  if (R.vilar(S(), Date.now()) || R.nej(S(), hjalp)) return null;
  const H = R.handlare(S()), upp = R.uppgang(H), lista = S().hink.filter(f => R.tar(f, hjalp)), val = R.valj(lista, hjalp, H.niva), { tagna } = val, bort = new Set(tagna.map(f => f.uid)), fore = S().hink, summa = tagna.reduce((s, f) => s + R.varde(f), 0), perMinut = F.PER_MINUT(window.PROFIL ? window.PROFIL.varldslevel : 1);
  const x = R.fisk(tagna, val, R.utbud(oppnaSjoar(), SP, T, F.niva, window.OVANLIG), hjalp, lattare() * R.NIVAER[H.niva].finare, sp => !!S().idx[sp]?.orig?.kunglig), ny = F.skapaFisk(x.sp, x.storlek, x.look, x.orig);
  ny.pris = x.pris; ny.omrade = x.omrade; ny.byte = 1;
  F.medBonusarnaI(ny); if (window.Artbonus) window.Artbonus.ge([ny]); if (window.Summabonus) window.Summabonus.ge([ny]);
  const bonusar = {}; for (const k of ['pokal', 'utrustning', 'forsta', 'ihop']) if (ny[k]) { bonusar[k] = ny[k]; delete ny[k]; }      // bara till animationen på kortet (bytt i app.js): fisken sparas nu, och de ska inte med
  if (bonusar.forsta) ny.handlarpris = bonusar.forsta.utan;      // sparas: så mycket räknar han med om han tar tillbaka den
  S().hink = [ny, ...fore.filter(f => !bort.has(f.uid))]; S().bytesTid = Date.now(); S().bytesVila = R.vila(summa, perMinut); H.poang += R.poang(R.vila(summa * R.farskt(tagna), perMinut));
  const nya = F.registrera(ny, 'byte');      // sparar också spelet
  if (window.Dagbok) window.Dagbok.skriv('byte', window.Dagbok.fisk(ny), tagna.length, Math.round(tagna.reduce((s, f) => s + f.pris, 0)), nya.art ? 'art' : nya.kombo ? 'kombo' : '', tagna.map(window.Dagbok.fisk), ...(val.tur ? [val.tur] : []));
  if (upp && window.Dagbok) window.Dagbok.skriv('handlare', upp);
  return { ...val, kvar: fore.filter(f => !bort.has(f.uid)), ny, nya, bonusar };
}

// ---------------- regin: så att han aldrig gör likadant två gånger ----------------
// Vad han säger när fisken är framme, efter hur bra bytet blev för spelaren
const GER = [[.9, ['Så kan det gå!', 'Bättre tur nästa gång!', 'Hehe, tack för affären!', 'Den luktar lite!']], [1.25, ['Varsågod!', 'Den här blir din!', 'Så där, nu är vi kvitt!', 'Hoppas den smakar!']],
  [Infinity, ['Den är du värd!', 'Den sparade jag åt dig!', 'Idag är jag snäll!', 'Den blir du glad åt!']]];
const TURTEXT = { fynd: ['Oj! Vilket fynd!', 'Dagens finaste fisk!', 'Den hade jag gömt!', 'Vilken tur du har!', 'Titta vad jag hittade!'], skatt: ['Oj oj oj! En skatt!', 'Jag tror inte mina ögon!', 'Den har jag aldrig sett!', 'Hurra! Hurra! Hurra!'], ror: ['Vad var det?', 'Den rör sig!', 'Hörde du?', 'Va? Den lever!'] };
function halsning(humor) {
  const D = window.DYGN, egna = R.NIVAER[R.handlare(S()).sedd].hej, natt = D && (D.tid >= D.SOLNER || D.tid < D.SOLUPP), r = Math.random();
  return r < .12 && natt ? en(['God kväll!', 'Är du också vaken?']) : r < .2 && S().hink.length > 20 ? 'Oj, vad mycket fisk!' : en(egna.length && r > .7 ? egna : humor.hej);
}
function regi(b) {
  const n = F.niva(b.ny), finast = Math.max(...b.tagna.map(F.niva)), r = Math.random(), bra = b.kvot >= 1.25 || n > finast && b.kvot > 1, gav = b.ny.pris / b.tagna.reduce((s, f) => s + f.pris, 0);      // gav = så mycket mer eller mindre värd är fisken för spelaren, också när arten är ny
  // hur han skakar: ljuset blir finare för varje gång. Överraskningen: han tror att det är klart, men så hoppar lådan till och ljuset blir ännu finare
  const steg = [Math.min(n, 1), Math.ceil(n / 2), n], skatt = b.tur === 'skatt', extra = !skatt && bra && n > 0 && Math.random() < (b.tur ? .65 : .5); if (skatt) steg.splice(0, 3, 0, Math.min(1, n), Math.min(2, n)); /* det finaste avslöjas först i skatten() */ if (extra) steg.splice(1, 2, Math.floor(n / 2), n - 1);
  return { hej: halsning(b.humor), in: b.humor.id === 'trott' ? 'gasp' : en(['upp', 'upp', 'titt', 'sida']), vink: en([1, 2, 3]), tur: b.tur, steg: !extra && !skatt && r < .18 ? steg.slice(1) : steg, extra,
    kika: !skatt && Math.random() < (bra || n > 2 ? .4 : .12), angrar: b.tagna.length > 2 && r > .8 ? 'till' : b.kvar.length && r > .62 ? 'inte' : '', ger: en(TURTEXT[b.tur] || GER.find(x => gav < x[0])[1]) };
}

// ---------------- bilderna ----------------
const NAMN = ['vila', 'blink', 'hej1', 'hej2', 'hej3', 'hej4', 'hej5', 'lyft1', 'lyft2', 'halla', 'titta1', 'titta2', 'titta3', 'titta4', 'titta5', 'lock1', 'lock2', 'knip', 'ge1', 'ge2', 'ge3', 'ge4', 'h-halla', 'h-titta1', 'h-titta', 'h-lock2'], BB = 880, BH = 1056;
const STAND = ['bak', 'disk', 'markis', 'lada-bak', 'lada-fram', 'lock'], bilder = {};
// I varje nivå har han nya kläder: samma bilder i en egen mapp (n1 till n4), och "stolt" när han visar upp dem. I nivå 1 och 2 är tröjan densamma, så då är armarna på lådan (h-…) de vanliga
const fil = (namn, niva) => niva && (niva > 2 || !namn.startsWith('h-')) ? `n${niva}/${namn}` : namn, drakt = niva => [...NAMN, ...(niva ? ['stolt'] : [])].map(n => fil(n, niva));
// hämtas när man öppnar Hinken, så att de är framme när man trycker på knappen
function hamta() {
  const H = R.handlare(S()), nasta = H.niva > H.sedd ? H.niva : R.redo(H) ? H.niva + 1 : 0, behovs = new Set([...STAND, ...drakt(H.sedd), ...(nasta ? drakt(nasta) : [])]);
  for (const n in bilder) if (!behovs.has(n)) delete bilder[n];      // de gamla kläderna behövs inte mer, och bilderna tar mycket minne
  for (const n of behovs) if (!bilder[n]) { const i = bilder[n] = new Image(); i.klar = new Promise(r => { i.onload = i.onerror = r; }); i.src = `img/byte/${n}.webp`; if (STAND.includes(n) && i.decode) i.klar = i.decode().catch(() => {}); }
}
// En bild av gubben tar flera bildrutor att packa upp på en telefon, och annars sker det mitt i animationen, i samma stund som den ritas. Därför packas
// bilderna till varje del upp i förväg vid sidan av spelet (BILDER). Bara några åt gången, för uppackade tar de mycket minne. Är en inte klar ritas den som vanligt
const uppackade = new Map();
function packaUpp(namn) {
  if (!window.createImageBitmap) return;
  for (const [n, b] of uppackade) if (!namn.includes(n)) { uppackade.delete(n); if (b.close) b.close(); }
  for (const n of namn) if (!uppackade.has(n) && bilder[n]) { const vantar = {}; uppackade.set(n, vantar); fetch(bilder[n].src).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { if (uppackade.get(n) === vantar) uppackade.set(n, b); else b.close(); }).catch(() => {}); }
}
const gubbild = n => { const b = uppackade.get(n), i = bilder[n]; return b && b.close ? b : i && i.complete && i.naturalWidth ? i : null; };
const har = niva => drakt(niva).every(n => bilder[n] && bilder[n].complete && bilder[n].naturalWidth);
const framme = () => Promise.race([Promise.all(Object.values(bilder).map(i => i.klar)), new Promise(r => setTimeout(r, 2500))]);      // långsamt nät: börja ändå

// ---------------- scenen ----------------
const FARG = ['#b7d6ee', '#8ff0ab', '#7cc4ff', '#c993ff', '#ffa544', '#ffd84a', '#ff7ad9'];      // ljuset i lådan, efter nivån
const lugn = matchMedia('(prefers-reduced-motion: reduce)');
let igang = false;

// byte = från gor(), eller { nej } när han bara ska säga varför det inte går
function scen(byte) {
  const { tagna = [], kvar = [], ny = null, nej = null, upp = 0, tur = '' } = byte, skatt = tur === 'skatt', delar = nej ? NEJ : [DELAR[0], ...(upp ? UPPGANG : []), ...DELAR.slice(1, 3), ...(skatt ? [SKATT] : []), DELAR[3]], val = nej ? { hej: '', in: en(['upp', 'titt', 'sida']), vink: 0, ...window.Byte.prova } : { ...regi(byte), ...(upp ? { hej: '', in: en(['upp', 'sida']) } : {}), ...window.Byte.prova }, el = document.createElement('div'), n = ny ? F.niva(ny) : 0; el.className = 'byte-scen' + (nej ? ' nej' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', TXT('Fiskhandlaren'));
  const visade = [...tagna, ...kvar.slice(0, Math.max(0, 14 - tagna.length))].sort(() => Math.random() - .5);      // på disken: alla han tar, och några av dem som blir kvar
  const bild = (namn, klass) => `<img class="${klass}" src="img/byte/${namn}.webp" alt="" draggable="false">`;
  el.innerHTML = `<div class="bs-allt">${bild('bak', 'bs-bak')}<div class="bs-ljus"></div><div class="bs-stralar"></div>${upp || skatt ? '<div class="bs-natt"></div><div class="bs-gloria"></div><div class="bs-pelare"></div>' : ''}${upp ? '<div class="bs-orbar bak"></div>' : ''}
    <canvas class="bs-gubbe" width="${BB}" height="${BH}"></canvas>${upp ? `<canvas class="bs-vit" width="${BB}" height="${BH}"></canvas><i class="bs-blank" style="--img:url('img/byte/${fil('stolt', upp)}.webp')"></i>` : ''}
    <div class="bs-disk"></div>
    <div class="bs-lada">${bild('lada-bak', '')}<i class="bs-sken"></i><div class="bs-i"></div>${bild('lada-fram', 'bs-fram')}<i class="bs-springor"></i>${bild('lock', 'bs-lock')}</div>
    <canvas class="bs-hander" width="${BB}" height="${BH}"></canvas>
    <div class="bs-fiskar">${visade.map(f => `<div class="bs-fisk" data-uid="${f.uid}">${SPEL.fiskbild(f, { mini: true })}</div>`).join('')}</div>
    <div class="bs-ny"><i class="bs-glod"></i><i class="bs-form"><b${ny ? ` style="--img:url('${SPEL.fiskFil(ny)}')"` : ''}></b></i></div>
    ${upp ? '<div class="bs-orbar"></div>' : ''}${upp || tur ? '<i class="bs-ring"></i><i class="bs-ring"></i>' : ''}<div class="bs-markis"></div></div>
    ${upp || skatt ? '<div class="bs-blixt"></div>' : ''}
    <div class="bs-bubbla"><span></span></div>
    <div class="bs-morker"></div>
    <div class="bs-delar">${delar.filter(d => !d[3]).map(() => '<i><b></b></i>').join('')}</div>`;
  const $ = s => el.querySelector(s), allt = $('.bs-allt'), gubbe = $('.bs-gubbe'), hander = $('.bs-hander'), lada = $('.bs-lada'), lock = $('.bs-lock'), nya = $('.bs-ny'), bubbla = $('.bs-bubbla'), stralar = $('.bs-stralar');
  el.style.setProperty('--nf', FARG[n]);

  let kladd = R.handlare(S()).sedd; const krona = Math.max(kladd, upp) === 4 ? .07 : 0; el.style.setProperty('--krona', krona);      // kronan är högre än mössan, så då sitter bubblan högre upp
  // måtten: allt räknas från gubbens bredd (g), så att han, lådan och disken har samma skala på alla skärmar
  let M = {}; const fiskarna = [...el.querySelectorAll('.bs-fisk')];
  function matt() {
    const w = innerWidth, h = innerHeight, ligg = w > h, topp = parseFloat(getComputedStyle(el).paddingTop) || 0, g = Math.min(w * 1.06, h * (ligg ? krona ? .66 : .72 : .53)), disk = ligg ? h * .69 : Math.max(h * (nej ? .62 : .585), topp + (nej ? 140 : 76) + g * (.9 + krona)), antal = visade.length;      // disk = diskens bakre kant, topp = kamerans plats överst på skärmen. Pratbubblan ska få plats ovanför mössan, och när han säger nej är den upp till tre rader
    M = { w, h, g, disk, ligg, topp, mitt: w / 2 }; for (const [k, v] of Object.entries({ g, disk, w, h })) el.style.setProperty('--' + k, v + 'px');
    el.classList.toggle('ligg', ligg);
    // var fiskarna ligger: i rader framför lådan, eller på liggande skärm i två högar bredvid den
    const hogar = ligg ? 2 : 1, iHog = Math.ceil(antal / hogar), rader = Math.min(ligg ? 3 : 4, Math.ceil(iHog / (ligg ? 3 : 4))), perRad = Math.ceil(iHog / rader);
    const bredd = ligg ? Math.min((w - g * .98) / 2 - 12, g * .95) : Math.min(w - 32, g), fb = Math.min(g * .30, bredd / perRad * 1.25), yta = ligg ? [disk + g * .09, Math.min(h - fb * .42, disk + g * .33)] : [disk + g * .24, Math.min(h - 74, disk + g * .52)];
    el.style.setProperty('--bredf', fb + 'px');
    fiskarna.forEach((x, i) => {
      if (x.classList.contains('i')) return;      // ligger redan i lådan
      const hog = i % hogar, nr = i / hogar | 0, rad = nr / perRad | 0, irad = Math.min(perRad, Math.ceil((antal - hog) / hogar) - rad * perRad), mitt = ligg ? w / 2 + (hog ? 1 : -1) * (g * .49 + bredd / 2) : w / 2;
      x.slump ||= [slump(-1, 1), slump(-1, 1), slump(-13, 13)];
      x.plats = { x: Math.max(fb * .56, Math.min(w - fb * .56, mitt + ((nr % perRad + .5) / irad - .5) * (bredd - fb * .15) + x.slump[0] * fb * .06)), y: yta[0] + (rader === 1 ? .4 : rad / (rader - 1)) * (yta[1] - yta[0]) + x.slump[1] * fb * .05, v: x.slump[2] };
      x.style.left = x.plats.x - fb / 2 + 'px'; x.style.top = x.plats.y - fb * .22 + 'px';
    });
  }
  // en bild av gubben. hand = bilden av armarna när de är framför lådan: den ligger ovanpå lådan, och det som lådan skymmer är genomskinligt
  let nu = '';
  function visa(namn, hand = '') {
    if (nu === kladd + namn + hand) return; nu = kladd + namn + hand;
    for (const [duk, n] of [[gubbe, namn], [hander, hand]]) { const x = duk.getContext('2d'), b = gubbild(fil(n, kladd)); x.clearRect(0, 0, BB, BH); if (b) x.drawImage(b, 0, 0, BB, BH); }
  }

  // ---- tiden: allt i en del går att hoppa över. Då är väntan slut direkt, animationerna hamnar i sitt slutläge och ljuden hoppas över ----
  let del = null;
  const v = ms => del.hopp ? Promise.resolve() : new Promise(r => { const d = del, slut = () => { clearTimeout(t); d.vantar.delete(slut); r(); }, t = setTimeout(slut, lugn.matches ? ms * .6 : ms); d.vantar.add(slut); });
  const an = (x, ram, o) => { const a = x.animate(ram, { fill: 'forwards', easing: 'ease-out', ...o }); if (del.hopp) a.finish(); else del.anim.add(a); return a; };
  const lat = (namn, ...a) => { if (!del.hopp && LJ[namn]) LJ[namn](...a); };
  const spraj = (...a) => { if (!del.hopp) SPEL.burst(...a); };
  const hoppa = klar => { if (!del || del.hopp || !klar && performance.now() < del.fran) return; const d = del; d.hopp = true; for (const a of d.anim) { try { if (a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (e) {} } for (const s of [...d.vantar]) s(); };
  const serie = async (rad, ms) => { for (const [a, b] of rad) { visa(a, b); await v(ms); } };
  const knuff = (kraft = 1, ms = 170) => { for (const x of [gubbe, hander]) an(x, [{ transform: 'none' }, { transform: `scale(${1 + .035 * kraft},${1 - .045 * kraft})`, offset: .4 }, { transform: 'none' }], { duration: ms * 1.6, fill: 'none' }); };      // armarna ligger i två lager, så båda rör sig alltid lika
  // Bubblan är en rad om det går, med lite mindre text om det behövs. Blir det fler rader slutar den tätt runt dem, och den hamnar aldrig utanför skärmen
  function skriv(text) {      // det han säger står på svenska i listorna och blir engelska här, om spelet är det (sprak.js)
    text = TXT(text);
    const s = bubbla.firstChild, rader = () => { const k = getComputedStyle(s); return Math.round((s.offsetHeight - parseFloat(k.paddingTop) - parseFloat(k.paddingBottom)) / parseFloat(k.lineHeight)); }; s.style.cssText = bubbla.style.marginTop = ''; s.textContent = text;
    if (rader() > 1 && !nej) s.style.fontSize = parseFloat(getComputedStyle(s).fontSize) * .82 + 'px';
    if (rader() > 1) { const r = document.createRange(), k = getComputedStyle(s); r.selectNodeContents(s); s.style.width = Math.ceil(Math.max(...[...r.getClientRects()].map(x => x.width))) + 2 + parseFloat(k.paddingLeft) + parseFloat(k.paddingRight) + 'px'; }
    if (!M.ligg) bubbla.style.marginTop = Math.max(0, M.topp + 6 - (bubbla.offsetTop - bubbla.offsetHeight)) + 'px';
  }
  function sag(text) { skriv(text); an(bubbla, [{ opacity: 0, transform: 'scale(.3) rotate(-6deg)' }, { opacity: 1, transform: 'scale(1.08) rotate(1deg)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 320 }); }
  const tyst = () => an(bubbla, [{ opacity: 1 }, { opacity: 0 }], { duration: 140 });

  const H = { el, $, v, an, lat, spraj, serie, knuff, visa, sag, skriv, tyst, allt, gubbe, hander, lada, lock, nya, bubbla, stralar, tagna, kvar, ny, n, val, nej, vill: byte.vill, blundar: byte.infall === 'blundar', upp, tur, klader: niva => { kladd = niva; }, get M() { return M; }, get hopp() { return del.hopp; } };
  matt(); addEventListener('resize', matt); document.getElementById('lager').appendChild(el); window.Byte.scen = H;

  return { el, async spela() {
    const start = performance.now();
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (performance.now() - start > 250) hoppa(); });
    const tangent = e => { if ([' ', 'Enter', 'Escape', 'ArrowRight'].includes(e.key)) { e.preventDefault(); hoppa(); } }; addEventListener('keydown', tangent);
    const streck = [...el.querySelectorAll('.bs-delar b')];
    for (const [spela, ms, minst = 0, dold] of delar) {
      del = { fran: performance.now() + minst, hopp: false, vantar: new Set(), anim: new Set() };
      if (!dold) an(streck.shift(), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: typeof ms === 'function' ? ms(val) : ms, easing: 'linear' });
      if (BILDER.has(spela)) packaUpp(BILDER.get(spela)(val).map(n => fil(n, kladd)));
      await spela(H);
      hoppa(true);                                 // inget från den här delen får ligga kvar och störa nästa
    }
    packaUpp([]); removeEventListener('keydown', tangent); removeEventListener('resize', matt); window.Byte.scen = null;
  } };
}

// ---------------- delarna: [animationen, ungefär hur lång den är i ms, hur länge den inte går att hoppa över] ----------------
const INGANG = { upp: 900, titt: 1950, sida: 1150, gasp: 2150 }, OVERRASKNING = 950;
const DELAR = [[kommer, v => INGANG[v.in] + 1050 + v.vink * 320], [valjer, v => 5000 + (v.angrar ? 1000 : 0)], [skakar, v => 900 + v.steg.length * 750 + (v.extra ? OVERRASKNING + 560 : 0)], [ger, v => 2450 + (v.kika ? 1050 : 0) + (v.tur === 'skatt' ? 1100 : 0)]];
const SKATT = [skatten, 4300, 700, true];      // mellan skakar och ger
const NEJ = [[kommer, v => INGANG[v.in]], [vagrar, 6000, 700]];      // när det inte går att byta. 700 = så länge går det inte att trycka bort det han säger, om man trycker snabbt

// bilderna av gubben som varje del behöver, i den ordning de visas, och sist de första i nästa del (packaUpp). En del som inte står här tar det som finns
const BILDER = new Map([
  [kommer, v => ['vila', 'blink', ...(v.in === 'titt' ? ['titta3', 'titta2', 'titta4'] : v.in === 'gasp' ? ['lyft1', 'ge2', 'ge4'] : []), ...(v.hej ? ['hej1', 'hej2', 'hej3', 'hej4', 'hej5'] : []), 'lyft1', 'lyft2']],
  [vagrar, () => ['lyft1', 'lyft2', 'vila', 'blink']],
  [valjer, () => ['lyft1', 'lyft2', 'halla', 'h-halla', 'titta1', 'h-titta1', 'titta2', 'h-titta', 'titta3', 'titta4', 'titta5', 'lock1']],
  [skakar, () => ['lock1', 'lock2', 'h-lock2', 'knip', 'ge1', 'ge2', 'ge3']],
  [ger, () => ['ge1', 'ge2', 'ge3', 'ge4']],
]);

// 1. Ståndet fälls upp och fiskhandlaren kommer fram: han reser sig, tittar upp över disken först, går in från sidan, eller vaknar och gäspar
async function kommer({ el, $, v, an, lat, serie, visa, sag, tyst, gubbe, val, M }) {
  visa('vila');
  an(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); lat('byteStand');
  an($('.bs-bak'), [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 900 });
  an($('.bs-markis'), [{ transform: 'translateY(-105%)' }, { transform: 'translateY(6%)', offset: .7 }, { transform: 'none' }], { duration: 520, delay: 80, fill: 'both' });
  an($('.bs-disk'), [{ transform: 'translateY(70%)' }, { transform: 'translateY(-2%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: 60, fill: 'both' });
  const res = (delay, fran = M.g) => an(gubbe, [{ transform: `translateY(${fran}px) scale(.96,1.05)` }, { transform: 'translateY(-5%) scale(.97,1.04)', offset: .62 }, { transform: 'translateY(1.5%) scale(1.03,.97)', offset: .82 }, { transform: 'none' }], { duration: 620, delay, fill: 'both' });
  if (val.in === 'titt') {      // bara mössan och ögonen, en titt åt varje håll, ner igen, och så hoppar han upp
    const lag = `translateY(${M.g * .50}px)`; visa('titta3');
    an(gubbe, [{ transform: `translateY(${M.g}px)` }, { transform: lag }], { duration: 380, delay: 420, fill: 'both' }); await v(900);
    visa('titta2'); await v(230); visa('titta4'); await v(230); visa('vila');
    an(gubbe, [{ transform: lag }, { transform: `translateY(${M.g}px)` }], { duration: 170, easing: 'ease-in' }); await v(270); res(0); await v(320);
  } else if (val.in === 'sida') {      // han går in bakom disken
    const fran = (Math.random() < .5 ? -1 : 1) * (M.w * .5 + M.g * .6);
    an(gubbe, Array.from({ length: 13 }, (_, k) => { const t = k / 12; return { transform: `translate(${fran * (1 - t) ** 1.6}px,${k % 2 ? -M.g * .028 : 0}px) rotate(${k % 4 === 1 ? 2.4 : k % 4 === 3 ? -2.4 : 0}deg)` }; }), { duration: 820, delay: 280, easing: 'linear', fill: 'both' });
    for (let i = 0; i < 3; i++) v(400 + i * 240).then(() => lat('byteDuns', .22)); await v(1100);
  } else { res(380); await v(700); }
  lat('byteDuns', .5); await v(180); visa('blink'); await v(80);
  if (val.in === 'gasp') { visa('lyft1'); await v(110); visa('ge2'); sag('Gäääsp!'); lat('byteGasp'); await v(150); visa('ge4'); await v(780); visa('lyft1'); await v(110); visa('blink'); await v(90); }
  visa('vila'); await v(60);
  if (!val.hej) return;
  sag(val.hej); lat('byteHej');
  const sidan = (fran, till) => an(gubbe, [{ transform: `translateX(${fran}%)` }, { transform: `translateX(${till}%)` }], { duration: 260, easing: 'ease-in-out' });      // han lutar sig åt sidan, så att handen får plats på smala skärmar
  sidan(0, -6); await serie([['hej1'], ['hej2'], ['hej3']], 65);
  for (let i = 0; i < val.vink; i++) await serie([['hej4'], ['hej5'], ['hej5'], ['hej4'], ['hej3'], ['hej3']], 52);
  await v((3 - val.vink) * 110); sidan(-6, 0); await serie([['hej2'], ['hej1']], 65); visa('vila');
  await v(260); tyst();
}

// ---------------- han går upp i nivå ----------------
// Kommer en gång ungefär var femte timme, mellan att han har kommit fram och att han väljer. Den första delen går att hoppa över, men då kommer avslöjandet direkt, så att man aldrig missar det.
// Inga streck och inga ord om nivåer: det bara händer
const UPPGANG = [[laddar, 5000, 900, true], [avslojar, 3900, 1500, true]];
const UPPFARG = ['', '#5ff0dc', '#ff9a5c', '#b78bff', '#ffd84a'], UPPTEXT = [[], ['Titta, nya kläder!', 'Nämen, så fin jag blev!'], ['Titta, en medalj!', 'Kapten! Det är jag det!'], ['Giv akt! Jag är amiral!', 'Oj, två medaljer!'], ['En krona? Till mig?', 'Jag är kung!']],
  UPPFORE = ['Oj! Det pirrar i mössan!', 'Hoppsan! Vad händer nu?', 'Oj! Det kittlar i skägget!'], UPPEFTER = ['Nu blir det finare fisk!', 'Nu gör vi riktiga affärer!', 'Nu ska du få se på byten!'];
const LYFT = M => (M.ligg ? -.045 : -.10) * M.g;      // så högt svävar han: det som är under disken får aldrig synas, och på liggande skärm är det trångt ovanför mössan
// en vit siluett av honom, i vilka kläder som helst
function vitBild(duk, namn, niva, farg) {
  const b = bilder[fil(namn, niva)], x = duk.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BB, BH); if (!b || !b.complete || !b.naturalWidth) return;
  x.drawImage(b, 0, 0, BB, BH); x.globalCompositeOperation = 'source-in'; const g = x.createLinearGradient(0, BH * .1, 0, BH); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#fffdf4'); g.addColorStop(1, farg); x.fillStyle = g; x.fillRect(0, 0, BB, BH);
}
// Det pirrar i mössan, det blir mörkt, ljuset kommer underifrån, han lyfter, blir en lysande siluett och snurrar fortare och fortare medan kläderna byts
async function laddar({ el, $, v, an, lat, spraj, serie, visa, sag, tyst, gubbe, allt, upp, M }) {
  const farg = UPPFARG[upp], fran = R.handlare(S()).sedd, vit = $('.bs-vit'), lyft = LYFT(M); el.style.setProperty('--uf', farg);
  const ton = (i, t = 0) => v(t).then(() => lat('byteLaddar', i, upp));
  an($('.bs-delar'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  visa('lyft1'); await v(70); visa('lyft2'); sag(en(UPPFORE)); ton(0);
  const darra = (kraft, ms, y0 = 0, y1 = 0) => { const n = Math.round(ms / 45); an(gubbe, Array.from({ length: n + 1 }, (_, k) => { const s = k === n || !k ? 0 : k % 2 ? 1 : -1; return { transform: `translate(${s * kraft * M.g * .01}px,${y0 + (y1 - y0) * (k / n) ** 1.5}px) rotate(${s * kraft * .5}deg)` }; }), { duration: ms, easing: 'linear' }); };
  darra(.35, 900); ton(1, 480); await v(620);
  an($('.bs-natt'), [{ opacity: 0 }, { opacity: 1 }], { duration: 900 }); for (const x of ['.bs-disk', '.bs-markis']) an($(x), [{ filter: 'brightness(1)' }, { filter: 'brightness(.42)' }], { duration: 900 });
  await v(280);
  // han kniper och skakar, och gnistor stiger upp bakom disken
  visa('knip'); darra(.8, 760); ton(2); ton(3, 400);
  an($('.bs-pelare'), [{ opacity: 0, transform: 'scaleX(.05)' }, { opacity: .55, transform: 'scaleX(.35)' }], { duration: 760, easing: 'ease-in' });
  an(allt, Array.from({ length: 41 }, (_, k) => { const a = k === 40 ? 0 : k / 40; return { transform: `translate(${(k % 2 ? 1 : -1) * a * M.g * .006}px,${(k % 4 < 2 ? 1 : -1) * a * M.g * .005}px)` }; }), { duration: 3300, easing: 'linear', fill: 'none' });      // hela ståndet skakar mer och mer
  const stig = (antal, fart) => spraj(M.mitt + slump(-.3, .3) * M.g, M.disk, antal, { farger: [farg, '#ffffff', '#fff3c4'], form: 'gnista', vinkel: -Math.PI / 2, spridning: .7, fart, g: -.03, st: 6, liv: 60 });
  for (let i = 0; i < 9; i++) v(100 + i * 260).then(() => stig(3 + (i >> 1), 6 + i * .6));
  await v(480); tyst(); await v(280);
  // han lyfter, och ljusen kretsar runt honom, framför och bakom
  visa('lyft1'); darra(.5, 1050, 0, lyft); ton(4); ton(5, 340); ton(6, 660);
  an($('.bs-pelare'), [{ opacity: .55, transform: 'scaleX(.35)' }, { opacity: .95, transform: 'none' }], { duration: 1000 }); an($('.bs-gloria'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: .8, transform: 'scale(.9)' }], { duration: 1500 });
  an($('.bs-markis'), [{ transform: 'none' }, { transform: 'translateY(-55%)' }], { duration: 900, easing: 'ease-in-out' });
  const antal = 5, svans = 4, T = 2550, steg = 44;
  for (const [nr, lager] of [...el.querySelectorAll('.bs-orbar')].entries()) for (let i = 0; i < antal; i++) for (let s = 0; s < svans; s++) {
    const o = document.createElement('i'); lager.appendChild(o);
    an(o, Array.from({ length: steg + 1 }, (_, k) => {
      const t = Math.max(0, k / steg - s * .012), a = i / antal * 6.2832 + t * t * 22 + t * 5, djup = Math.sin(a), ut = Math.min(1, t * 5) * (1 - .82 * Math.max(0, (t - .72) / .28) ** 2), y = -.02 - .52 * t + .06 * Math.sin(i * 2.4 + t * 7);
      return { transform: `translate(${Math.cos(a) * .56 * ut * M.g}px,${(y + djup * .085 * ut) * M.g}px) scale(${(.75 + djup * .3) * (1 - s * .2)})`, opacity: (djup > 0) === (nr === 1) ? Math.min(1, t * 8) * (1 - s * .24) : 0 };
    }), { duration: T, easing: 'linear', fill: 'both' });
  }
  await v(200); visa('lyft2'); await v(260); visa('ge2'); await v(220); visa('ge4'); await v(370);
  // siluetten
  an(gubbe, [{ transform: `translateY(${lyft}px)` }, { transform: `translateY(${lyft}px)` }], { duration: 1 }); vitBild(vit, 'ge4', fran, farg); vit.style.visibility = 'visible';
  an(vit, [{ opacity: 0, transform: `translateY(${lyft}px)` }, { opacity: 1, transform: `translateY(${lyft}px)` }], { duration: 380 }); ton(7); await v(390); gubbe.style.visibility = 'hidden';
  let nya = false; const varv = [300, 260, 220, 180, 150, 130, 110, 100];
  for (const [i, ms] of varv.entries()) {
    const s = 1 + .008 * i, lage = x => ({ transform: `translateY(${lyft}px) scale(${x * s},${s})` }); if (i % 2 === 0) ton(8 + i / 2);
    an(vit, [lage(1), lage(.03)], { duration: ms / 2, easing: 'ease-in' }); await v(ms / 2); nya = !nya || i === varv.length - 1; vitBild(vit, nya ? 'stolt' : 'ge4', nya ? upp : fran, farg);
    an(vit, [lage(.03), lage(1)], { duration: ms / 2, easing: 'ease-out' }); await v(ms / 2);
  }
  // han drar ihop sig, precis innan det smäller
  an(vit, [{ transform: `translateY(${lyft}px) scale(1.056)` }, { transform: `translateY(${lyft}px) scale(.8)` }], { duration: 170, easing: 'ease-in' }); an($('.bs-pelare'), [{ opacity: .95, transform: 'none' }, { opacity: 1, transform: 'scaleX(.12)' }], { duration: 170, easing: 'ease-in' }); await v(180);
}
// Det smäller, och där är han i sina nya kläder. Han landar, det blänker till i kläderna och han säger något
async function avslojar({ el, $, v, an, lat, spraj, visa, sag, skriv, tyst, gubbe, allt, klader, upp, M }) {
  const H = R.handlare(S()), farg = UPPFARG[upp], vit = $('.bs-vit'), lyft = LYFT(M), y = M.disk - M.g * .45, kung = upp === 4;
  H.sedd = H.niva; SPEL.spara(); klader(upp); visa('stolt'); gubbe.style.visibility = ''; vitBild(vit, 'stolt', upp, farg); vit.style.visibility = 'visible';      // sparas nu, så att den bara visas en gång men aldrig missas
  for (const x of el.querySelectorAll('.bs-orbar')) x.remove();
  lat('byteNyNiva', upp);
  an($('.bs-blixt'), [{ opacity: lugn.matches ? .3 : .95 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' });
  an(vit, [{ transform: `translateY(${lyft}px) scale(.8)`, opacity: 1 }, { transform: `translateY(${lyft}px) scale(1.05)`, opacity: 1, offset: .3 }, { transform: `translateY(${lyft}px)`, opacity: 0 }], { duration: 620 });
  const landa = [{ transform: `translateY(${lyft}px) scale(.8)` }, { transform: `translateY(${lyft}px) scale(1.05)`, offset: .13 }, { transform: `translateY(${lyft}px)`, offset: .27 }, { transform: `translateY(${lyft * 1.04}px)`, offset: .6, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.05,.94)', offset: .8 }, { transform: 'translateY(-1.2%) scale(.985,1.015)', offset: .9 }, { transform: 'none' }];
  an(gubbe, landa, { duration: 1400 }); v(1120).then(() => lat('byteDuns', 1));
  [...el.querySelectorAll('.bs-ring')].forEach((x, i) => an(x, [{ transform: 'scale(.12)', opacity: 1 }, { opacity: .8, offset: .5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 800 + i * 260, delay: i * 110, fill: 'both', easing: 'cubic-bezier(.1,.6,.3,1)' }));
  an($('.bs-pelare'), [{ opacity: 1, transform: 'scaleX(1.5)' }, { opacity: 0, transform: 'scaleX(.6)' }], { duration: 900 }); an($('.bs-gloria'), [{ opacity: 1, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: .5 }, { opacity: 1, transform: 'none' }], { duration: 700 });
  if (!lugn.matches) an(allt, Array.from({ length: 13 }, (_, k) => { const a = (1 - k / 12) ** 2; return { transform: `translate(${(k % 2 ? 1 : -1) * a * M.g * .022}px,${(k % 4 < 2 ? 1 : -1) * a * M.g * .018}px)` }; }), { duration: 520, easing: 'linear', fill: 'none' });
  spraj(M.mitt, y + lyft, 60 + upp * 12, { farger: [farg, '#ffffff', '#ffd84a', '#ff7ad9', '#7cc4ff'], fart: 15, upp: 5, liv: 120 }); spraj(M.mitt, y + lyft, 18 + upp * 5, { farger: ['#fff7c2', '#ffffff'], form: 'stjarna', fart: 11, g: .03, st: 10, liv: 90 });
  if (kung) for (let i = 0; i < 4; i++) v(500 + i * 420).then(() => { spraj(M.w * [.18, .82, .3, .7][i], M.h * [.2, .16, .1, .24][i], 40, { farger: [[farg, '#ff7ad9', '#7cc4ff', '#8ff0ab'][i], '#fff'], form: 'gnista', fart: 8, g: .08, st: 5, liv: 65, drag: .96 }); lat('fyrverkeri'); });
  await v(700); an($('.bs-natt'), [{ opacity: 1 }, { opacity: .55 }], { duration: 600 }); for (const x of ['.bs-disk', '.bs-markis']) an($(x), [{ filter: 'brightness(.42)' }, { filter: 'brightness(.8)' }], { duration: 600 });
  await v(520); sag(en(UPPTEXT[upp]));
  an($('.bs-blank'), [{ backgroundPosition: '130% 0', opacity: 1 }, { backgroundPosition: '-30% 0', opacity: 1 }], { duration: 750, easing: 'ease-in-out', fill: 'none' }); lat('byteBlank');      // ett blänk glider över kläderna
  await v(1500 + (kung ? 500 : 0)); sag(en(UPPEFTER)); lat('byteHej', 1); await v(850);
  // allt lugnar sig, och så fortsätter bytet som vanligt
  an($('.bs-gloria'), [{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); an($('.bs-natt'), [{ opacity: .55 }, { opacity: 0 }], { duration: 420 }); for (const x of ['.bs-disk', '.bs-markis']) an($(x), [{ filter: 'brightness(.8)' }, { filter: 'brightness(1)' }], { duration: 420 });
  an($('.bs-markis'), [{ transform: 'translateY(-55%)' }, { transform: 'translateY(4%)', offset: .7 }, { transform: 'none' }], { duration: 480 }); an($('.bs-delar'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  await v(260); tyst(); visa('vila'); await v(240);
}

// Det går inte att byta: han slår ut med händerna, skakar på huvudet och säger varför. Bubblan ligger kvar så länge att man hinner läsa
async function vagrar({ el, v, an, lat, visa, sag, gubbe, nej, M }) {
  visa('lyft1'); await v(80); visa('lyft2'); sag(nej.text); lat('byteNej');
  an(gubbe, Array.from({ length: 9 }, (_, k) => { const s = k % 8 ? k % 2 ? 1 : -1 : 0; return { transform: `translateX(${s * 1.7}%) rotate(${s * 1.3}deg)` }; }), { duration: 920, easing: 'ease-in-out', fill: 'none' });
  await v(1500); visa('lyft1'); await v(90); visa('vila');
  for (const ms of [900, 1500, 900]) { await v(ms); visa('blink'); await v(110); visa('vila'); }
  await v(250); an(gubbe, [{ transform: 'none' }, { transform: 'translateY(-4%)', offset: .3 }, { transform: `translateY(${M.g}px)` }], { duration: 380, easing: 'ease-in' });
  await v(160); an(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }); await v(260);
}

// 2. Lådan ställs fram, fiskarna hamnar på disken, han tittar igenom dem och tar dem han vill ha
async function valjer({ el, $, v, an, lat, spraj, serie, knuff, visa, sag, skriv, tyst, lada, tagna, val, vill, blundar, M }) {
  serie([['lyft1'], ['lyft2']], 90); lada.style.visibility = 'visible';      // händerna är uppe när lådan kommer, och tar sedan tag i kanten
  an(lada, [{ transform: `translateX(${M.w * .5 + M.g * .5}px) rotate(3deg)` }, { transform: 'translateX(-2.5%) rotate(-1.2deg)', offset: .74 }, { transform: 'none' }], { duration: 500 }); v(350).then(() => lat('byteDuns', 1));
  const fiskar = [...el.querySelectorAll('.bs-fisk')], tas = new Set(tagna.map(f => String(f.uid)));
  fiskar.forEach((x, i) => {
    x.style.visibility = 'visible'; const d = 220 + i * Math.min(45, 520 / fiskar.length), vr = x.plats.v;
    an(x, [{ transform: `translate(${(M.mitt - x.plats.x) * .5}px,${M.h - x.plats.y + 90}px) rotate(${vr * 5}deg)` }, { transform: `translate(0,${-M.g * .06}px) rotate(${vr * 1.6}deg)`, offset: .66 }, { transform: `rotate(${vr}deg)` }], { duration: 430, delay: d, fill: 'both' });
    if (i % 2 === 0 || fiskar.length < 8) v(d + 400).then(() => lat('byteFisk', .35));
  });
  await v(520); visa('halla', 'h-halla'); knuff(.5); await v(260);
  await serie([['titta1', 'h-titta1'], ['titta2', 'h-titta']], 85); await v(slump(250, 520)); visa('titta3', 'h-titta'); await v(120); visa('titta4', 'h-titta'); lat('byteHm'); await v(slump(260, 460));
  // vad han har fått för infall
  const valda = fiskar.filter(x => tas.has(x.dataset.uid)), resten = fiskar.filter(x => !tas.has(x.dataset.uid));
  sag(vill); lat('byteHej'); visa('titta5', 'h-titta'); await v(blundar ? 900 : 120); if (!blundar) { visa('titta4', 'h-titta'); await v(780); }
  visa('titta3', 'h-titta'); await v(70); visa('halla', 'h-halla'); knuff(.8);
  if (val.angrar === 'inte' && resten.length) {      // en fisk är på väg ner i lådan, men så ångrar han sig
    const x = resten[Math.random() * resten.length | 0], r = lada.getBoundingClientRect(), dx = (r.left + r.width / 2 - x.plats.x) * .8, dy = r.top + M.g * .02 - x.plats.y, vr = x.plats.v; x.style.zIndex = 5;
    an(x, [{ transform: `rotate(${vr}deg)` }, { transform: `translate(${dx}px,${dy}px) rotate(${vr + 14}deg) scale(.86)` }], { duration: 300 }); await v(330); sag('Nej, inte den!'); lat('byteHm'); visa('titta4', 'h-titta');
    an(x, [0, 1, 2, 3, 4].map(k => ({ transform: `translate(${dx}px,${dy}px) rotate(${vr + 14 + (k % 4 ? k % 2 ? 9 : -9 : 0)}deg) scale(.86)` })), { duration: 420 }); await v(470);
    an(x, [{ transform: `translate(${dx}px,${dy}px) rotate(${vr + 14}deg) scale(.86)` }, { transform: `rotate(${vr}deg)` }], { duration: 280, easing: 'ease-in' }); await v(290); x.style.zIndex = ''; lat('byteFisk', .5); visa('halla', 'h-halla');
  }
  // de som han tar hoppar ner i lådan, en i taget och fortare och fortare. Halvvägs byter de lager, så att de landar bakom framsidan
  const hem = $('.bs-i'), r = lada.getBoundingClientRect(), tid = Math.min(150, 1250 / valda.length), upp = 250, ner = 190; let inne = 0;
  for (const [i, x] of valda.entries()) {
    if (val.angrar === 'till' && i === valda.length - 1) { await v(560); tyst(); visa('titta2', 'h-titta'); await v(330); sag(en(['Den där också!', 'Och en till!', 'Vänta, den med!'])); lat('byteHej'); await v(480); visa('halla', 'h-halla'); }      // han kom på en till
    const fb = x.offsetWidth, sk = .62, till = { x: r.width / 2 + slump(-.20, .20) * M.g, y: (.288 - .045 * i / Math.max(8, valda.length) - slump(0, .012)) * M.g }, over = { x: r.width / 2 + (till.x - r.width / 2) * .8, y: -.07 * M.g };      // var i lådan den landar, och högst upp på vägen dit
    const s = Math.random() < .5 ? -1 : 1, slut = slump(-24, 24), varv = 360 * s + slut - x.plats.v, dx = r.left + over.x - x.plats.x, dy = r.top + over.y - x.plats.y;
    x.style.zIndex = 5; an(x, Array.from({ length: 7 }, (_, k) => { const t = k / 6; return { transform: `translate(${dx * t}px,${dy * (1 - (1 - t) ** 2)}px) rotate(${x.plats.v + varv * .56 * t}deg) scale(${1 - (1 - sk) * .7 * t})` }; }), { duration: upp, easing: 'linear' });
    v(upp).then(() => {
      hem.appendChild(x); x.classList.add('i'); x.style.zIndex = ''; x.style.left = till.x - fb / 2 + 'px'; x.style.top = till.y - fb * .22 + 'px';
      an(x, Array.from({ length: 6 }, (_, k) => { const t = k / 5; return { transform: `translate(${(over.x - till.x) * (1 - t)}px,${(over.y - till.y) * (1 - t * t)}px) rotate(${slut - varv * .44 * (1 - t)}deg) scale(${sk + (1 - sk) * .3 * (1 - t)})` }; }), { duration: ner, easing: 'linear' });
      return v(ner);
    }).then(() => {
      lat('byteFisk', .6 + .4 * i / valda.length); inne = Math.max(inne, i + 1); if (!(val.angrar === 'till' && i > valda.length - 3)) skriv(TXT`Jag tar ${inne}!`);
      spraj(r.left + till.x, r.top + M.g * .24, 4, { farger: ['#e6f6ff', '#ffffff', '#b5e2f7'], form: 'droppe', fart: 4, upp: 3, st: 6, liv: 34 });
    });
    await v(tid);
  }
  await v(500);
  skriv(TXT`Jag tar ${tagna.length}!`);
  // resten får man tillbaka
  resten.forEach((x, i) => an(x, [{ transform: `rotate(${x.plats.v}deg)` }, { transform: `translate(${(M.mitt - x.plats.x) * .4}px,${M.h - x.plats.y + 120}px) rotate(${x.plats.v * 3}deg)` }], { duration: 330, delay: i * 25, easing: 'ease-in', fill: 'both' }));
  await v(resten.length ? 480 : 380);
}

// 3. Locket på, och så skakar han. Ljuset i lådan blir finare för varje skakning, ända upp till nivån på den nya fisken
async function skakar({ el, $, v, an, lat, spraj, serie, knuff, visa, sag, tyst, gubbe, hander, lada, lock, allt, n, val, M }) {
  tyst(); visa('lock1'); await v(70); lock.style.visibility = 'visible';
  an(lock, [{ transform: `translate(${M.w * .5 + M.g * .5}px,-62%) rotate(16deg)` }, { transform: 'translate(2%,-40%) rotate(-3deg)', offset: .68, easing: 'ease-in' }, { transform: 'none' }], { duration: 380 });
  await v(380); lat('byteDuns', .9); for (const x of $('.bs-i').children) x.style.visibility = 'hidden';
  await v(60); visa('lock2', 'h-lock2'); knuff(.7); await v(240);
  const ljus = [$('.bs-sken'), $('.bs-springor')], sista = val.steg.length - 1; let styrka = 0;
  // gubben, armarna och lådan skakar runt samma punkt (lådans botten) och lika långt, så att händerna sitter kvar på locket
  gubbe.style.transformOrigin = hander.style.transformOrigin = '50% 89.8%';
  const lysa = (niva, till, ms) => { el.style.setProperty('--ljus', FARG[niva]); for (const x of ljus) an(x, [{ opacity: styrka }, { opacity: till, offset: .7 }, { opacity: till }], { duration: ms }); styrka = till; };
  const gnistor = (niva, antal, kraft) => { const r = lada.getBoundingClientRect(); spraj(r.left + r.width / 2, r.top + r.height * .34, antal, { farger: [FARG[niva], '#ffffff'], form: 'gnista', fart: 5 + kraft * 3, upp: 3, g: .08, st: 5 + kraft, liv: 46 }); };
  async function skaka(i, niva, slut) {      // i = hur hårt (0–2)
    visa('knip', 'h-lock2'); lat('byteSkaka', i, niva); const k = (.55 + i * .42) * M.g * .01, T = 460 + i * 90, varv = 5 + i;
    const ram = Array.from({ length: varv * 2 + 1 }, (_, j) => { const s = j === 0 || j === varv * 2 ? 0 : j % 2 ? 1 : -1; return { transform: `translate(${s * 1.9 * k}px,${-Math.abs(s) * (j % 4 < 2 ? 1.9 : .3) * k}px) rotate(${s * 1.2 * (.55 + i * .42)}deg)` }; });
    for (const x of [lada, gubbe, hander]) an(x, ram, { duration: T, easing: 'linear', fill: 'none' });
    lysa(niva, [.45, .72, 1][i], T);
    if (slut) an(allt, [{ transform: 'none' }, { transform: `scale(${M.ligg ? 1.015 : 1.035})` }], { duration: T + 250, easing: 'ease-in-out' });
    await v(T * .55); gnistor(niva, 6 + i * 9, i); await v(T * .45); visa('lock2', 'h-lock2'); await v([210, 170, 120][i]);
  }
  for (const [i, niva] of val.steg.entries()) await skaka(val.extra ? Math.min(i, 1) : i + 2 - sista, niva, !val.extra && i === sista);
  if (!val.extra) return;
  // överraskningen: han tror att det är klart, men lådan hoppar till av sig själv, och ljuset blir finare
  visa('lock1'); sag('Klart!'); await v(420);
  an(lada, [{ transform: 'none' }, { transform: 'translateY(-7%) rotate(-3deg)', offset: .3 }, { transform: 'translateY(0) rotate(0)', offset: .6 }, { transform: 'translateY(-2.5%) rotate(2deg)', offset: .78 }, { transform: 'none' }], { duration: 360, fill: 'none' }); lat('byteDuns', 1); lysa(n, .9, 300); gnistor(n, 14, 1);
  await v(130); sag('Oj! Vänta!'); await v(400); visa('lock2', 'h-lock2'); knuff(.6); await v(60); tyst(); await skaka(2, n, true);
}

// Skatten: han tror att det är klart, men då rör sig lådan av sig själv. Det mörknar, lådan hoppar högre och högre medan ljuset byter färg ända upp till fiskens
// nivå, allt blir tyst ett ögonblick, och sedan flyger locket av (ger)
async function skatten({ el, $, v, an, lat, spraj, visa, sag, tyst, gubbe, hander, lada, allt, n, M }) {
  const ljus = [$('.bs-sken'), $('.bs-springor')], lys = (niva, till, ms) => { for (const k of ['--ljus', '--uf']) el.style.setProperty(k, FARG[niva]); for (const x of ljus) an(x, [{ opacity: .5 }, { opacity: till }], { duration: ms }); };
  const hopp = (hojd, vr, ms) => an(lada, [{ transform: 'none' }, { transform: `translateY(${-hojd}%) rotate(${vr}deg)`, offset: .36 }, { transform: 'translateY(0) scale(1.05,.93)', offset: .74, easing: 'ease-out' }, { transform: 'none' }], { duration: ms, fill: 'none' });
  const gnistor = (niva, antal, kraft) => { const r = lada.getBoundingClientRect(); spraj(r.left + r.width / 2, r.top + r.height * .34, antal, { farger: [FARG[niva], '#ffffff'], form: 'gnista', fart: 6 + kraft * 2, upp: 4, g: .08, st: 5 + kraft / 2, liv: 52 }); };
  visa('lock1'); sag('Klart!'); await v(620);
  hopp(4, -2, 300); lat('byteDuns', .5); await v(180); visa('titta3'); tyst(); await v(420);
  hopp(7, 3, 330); lat('byteDuns', .8); gnistor(1, 5, 0); await v(120); visa('lyft1'); await v(70); visa('lyft2'); sag(en(TURTEXT.ror)); await v(560);
  an($('.bs-natt'), [{ opacity: 0 }, { opacity: 1 }], { duration: 520 }); for (const x of ['.bs-disk', '.bs-markis']) an($(x), [{ filter: 'brightness(1)' }, { filter: 'brightness(.42)' }], { duration: 520 });
  an($('.bs-gloria'), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: .75, transform: 'scale(.95)' }], { duration: 1900 }); an($('.bs-pelare'), [{ opacity: 0, transform: 'scaleX(.1)' }, { opacity: .8, transform: 'none' }], { duration: 1900, easing: 'ease-in' }); await v(260); tyst();
  if (!lugn.matches) an(allt, Array.from({ length: 37 }, (_, k) => { const a = k === 36 ? 0 : k / 36; return { transform: `translate(${(k % 2 ? 1 : -1) * a * M.g * .008}px,${(k % 4 < 2 ? 1 : -1) * a * M.g * .007}px)` }; }), { duration: 1750, easing: 'linear', fill: 'none' });
  const slag = 6; for (let i = 0; i < slag; i++) {
    const niva = Math.round(1 + (n - 1) * i / (slag - 1)), ms = 400 - i * 38; lys(niva, .6 + i * .08, ms * .6); hopp(8 + i * 2.6, (i % 2 ? 1 : -1) * (2 + i * .7), ms); lat('byteLaddar', i * 2 + 1, n); lat('byteDuns', .4 + i * .1); gnistor(niva, 7 + i * 3, i);
    visa(i % 2 ? 'ge2' : 'lyft2'); await v(ms);
  }
  // tyst ett ögonblick
  visa('ge3'); an(lada, [{ transform: 'none' }, { transform: 'scale(1.07,.84)' }], { duration: 300 }); an($('.bs-pelare'), [{ opacity: .8, transform: 'none' }, { opacity: .5, transform: 'scaleX(.1)' }], { duration: 300 }); await v(430);
}

// 4. Locket flyger av och den nya fisken stiger upp framför honom, som en skugga i nivåns färg. Den växer sakta medan scenen tonas bort, och så kommer kortet
async function ger({ el, $, v, an, lat, spraj, serie, visa, sag, tyst, allt, lada, lock, nya, stralar, bubbla, n, val, tur, M }) {
  if (val.kika) {      // han lyfter lite på locket och kikar själv först
    visa('lock1'); await v(60); an(lock, [{ transform: 'none' }, { transform: 'translate(1.5%,-9%) rotate(5deg)' }], { duration: 200 }); lat('byteFisk', .3); await v(200);
    visa('titta3'); sag(n > 2 ? en(['Oj oj oj!', 'Nej, men titta!', 'Jösses!']) : en(['Hm, jaha!', 'Aha!', 'Ser man på!'])); lat('byteHm'); await v(560); an(lock, [{ transform: 'translate(1.5%,-9%) rotate(5deg)' }, { transform: 'none' }], { duration: 110, easing: 'ease-in' }); await v(110); lat('byteDuns', .6); tyst(); await v(120);
  }
  const r = lada.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .40; el.style.setProperty('--ljus', FARG[n]);
  an(lock, [{ transform: 'none' }, { transform: `translate(${M.g * .40}px,${-M.g * .46}px) rotate(64deg)`, offset: .42, easing: 'ease-in' }, { transform: `translate(${M.w * .5 + M.g * .55}px,${M.h * .5}px) rotate(210deg)` }], { duration: 800, easing: 'ease-out' });
  lat('byteUpp', n); spraj(x, y, 26 + n * 8, { farger: [FARG[n], '#ffffff', '#fff3c4'], form: 'gnista', fart: 12, upp: 6, st: 7, liv: 70 });
  an(stralar, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 620 });
  if (tur) {      // ett fynd: en ring och guldregn. En skatt: det smäller, och sedan blir det fyrverkeri
    const stor = tur === 'skatt'; el.style.setProperty('--uf', FARG[n]); if (!stor) lat('byteBlank');
    [...el.querySelectorAll('.bs-ring')].slice(0, stor ? 2 : 1).forEach((q, i) => { q.style.top = `calc(var(--disk) - var(--g)*.16)`; an(q, [{ transform: 'scale(.1)', opacity: 1 }, { opacity: .8, offset: .5 }, { transform: 'scale(1)', opacity: 0 }], { duration: 800 + i * 260, delay: i * 110, fill: 'both', easing: 'cubic-bezier(.1,.6,.3,1)' }); });
    spraj(x, y, stor ? 100 : 34, { farger: [FARG[n], '#ffffff', '#ffd84a', ...(stor ? ['#ff7ad9', '#7cc4ff'] : [])], fart: stor ? 16 : 12, upp: 6, liv: stor ? 120 : 90 }); spraj(x, y, stor ? 34 : 12, { farger: ['#fff7c2', '#ffffff'], form: 'stjarna', fart: 11, upp: 3, g: .05, st: 10, liv: 90 });
    if (stor) {
      lat('byteNyNiva', 2); an(lada, [{ transform: 'scale(1.07,.84)' }, { transform: 'scale(.95,1.1)', offset: .3 }, { transform: 'none' }], { duration: 420 }); an($('.bs-blixt'), [{ opacity: lugn.matches ? .3 : .95 }, { opacity: 0 }], { duration: 620 });
      an($('.bs-pelare'), [{ opacity: 1, transform: 'scaleX(1.4)' }, { opacity: 0, transform: 'scaleX(.6)' }], { duration: 900 }); an($('.bs-gloria'), [{ opacity: .75, transform: 'scale(.95)' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 700 }); an($('.bs-natt'), [{ opacity: 1 }, { opacity: .45 }], { duration: 900 }); for (const q of ['.bs-disk', '.bs-markis']) an($(q), [{ filter: 'brightness(.42)' }, { filter: 'brightness(.85)' }], { duration: 900 });
      if (!lugn.matches) an(allt, Array.from({ length: 13 }, (_, k) => { const a = (1 - k / 12) ** 2; return { transform: `translate(${(k % 2 ? 1 : -1) * a * M.g * .022}px,${(k % 4 < 2 ? 1 : -1) * a * M.g * .018}px)` }; }), { duration: 520, easing: 'linear', fill: 'none' });
      for (let i = 0; i < 4; i++) v(450 + i * 380).then(() => { spraj(M.w * [.18, .82, .3, .7][i], M.h * [.2, .16, .1, .24][i], 40, { farger: [[FARG[n], '#ff7ad9', '#7cc4ff', '#8ff0ab'][i], '#fff'], form: 'gnista', fart: 8, g: .08, st: 5, liv: 65, drag: .96 }); lat('fyrverkeri'); });
    }
  }
  visa('ge1'); nya.style.visibility = 'visible';
  const upp = -M.g * .15, lage = (dy, s, v = 0) => `translate(-50%,-50%) translateY(${dy}px) scale(${s}) rotate(${v}deg)`;
  an(nya, [{ transform: lage(-M.g * .02, .3, -10), opacity: 0 }, { transform: lage(upp * .5, .7, 3), opacity: 1, offset: .35 }, { transform: lage(upp * 1.08, 1.03, -2), offset: .78 }, { transform: lage(upp, 1) }], { duration: 820, easing: 'ease-in-out' });
  await v(150); visa('ge2'); await v(330); visa('ge3'); await v(200);
  sag(val.ger); lat('byteHej', 1);
  await serie([['ge4'], ['ge4'], ['ge3'], ['ge4'], ['ge4']], 130); if (tur === 'skatt') await serie([['ge3'], ['ge4'], ['ge2'], ['ge4'], ['ge3'], ['ge4']], 180); await v(400);
  an(bubbla, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); an($('.bs-delar'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  // den växer bara lite och mjukt, och tonas bort innan kortet kommer
  an(nya, [{ transform: lage(upp, 1), opacity: 1 }, { transform: lage(upp - M.g * .015, 1.09), opacity: 1, offset: .55 }, { transform: lage(upp - M.g * .03, 1.18), opacity: 0 }], { duration: 560, easing: 'ease-in-out' });
  an(stralar, [{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: 'ease-in' }); an($('.bs-morker'), [{ opacity: 0 }, { opacity: 1 }], { duration: 560, easing: 'ease-in-out' });
  await v(500);
}

// ---------------- knappen ----------------
const knapp = document.getElementById('byteKnapp'); let klocka = 0;
// medan han vilar är den grå och räknar ner, och sedan går den att trycka på igen
function ritaKnapp() {
  clearTimeout(klocka); const kvar = R.vilar(S(), Date.now()), s = Math.ceil(kvar / 1000), text = kvar ? TXT`Byte ${`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`}` : TXT('Byte');
  knapp.disabled = !!kvar; if (knapp.firstElementChild.textContent !== text) knapp.firstElementChild.textContent = text;
  if (kvar) klocka = setTimeout(ritaKnapp, kvar % 1000 + 5);
}
async function oppna() {
  if (igang || F.upptagen || R.vilar(S(), Date.now())) return; hamta(); igang = true;
  try {
    const nej = R.nej(S(), hjalp), byte = nej ? { nej } : gor(), H = R.handlare(S()); ritaKnapp();
    await F.bytt(byte.ny, byte.nya, async () => {
      if (LJ.byteKnapp) LJ.byteKnapp();
      await framme();
      if (!nej && H.niva > H.sedd && har(H.niva)) byte.upp = H.niva;      // är de nya kläderna inte hämtade än kommer animationen nästa gång
      const s = scen(byte);
      try { await s.spela(); } catch (e) { console.error(e); }      // går något fel med animationen visas kortet ändå
      if (nej) { s.el.remove(); return; }
      SPEL.ritaHink();
      s.el.style.pointerEvents = 'none';      // scenen är mörk nu och tonas bort först när kortets suddiga bakgrund ligger över den, så att Hinken inte lyser igenom
      s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 320, fill: 'both' }).finished.catch(() => {}).then(() => s.el.remove());
    }, byte.bonusar);
  } finally { igang = false; hamta(); }      // går han upp i nivå nästa gång hinner de nya kläderna hämtas till dess
}
knapp.addEventListener('click', oppna);
document.querySelector('#flikar [data-v=hinken]').addEventListener('click', hamta);

// scen = det som visas just nu (testet läser det). prova = bestäm regin själv, till exempel Byte.prova = { in: 'titt', angrar: 'inte', extra: true, kika: true }
window.Byte = { gor, oppna, ritaKnapp, regi, GER, TURTEXT: Object.values(TURTEXT).flat(), UPPTEXT: [...UPPFORE, ...UPPTEXT.flat(), ...UPPEFTER], hjalp, prova: null, scen: null, get igang() { return igang; } };
ritaKnapp();
})();
