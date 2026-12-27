// ================= BOSSBONUSEN: en fångad boss ger 20 till 70 % till =================
// Melvin 2026-12-24: bossarna gav för lite. Utöver att de är värda mer från början (BOSS_MER i app.js) får varje boss en slumpad procent mellan 20 och
// 70, och den ska synas med en animation på värdet. Alla procent är lika vanliga, så i snitt blir det 45. Det gäller allt som är boss på kartan, även en
// sagofisk, men inte sagofisken på kroken.
//
//   ge(f, fro)     lägger på bonusen när bossen är uppe (bat.js), sist av bonusarna men före den som slår ihop dem. fro = eventet. Slumpen är bestämd av eventet
//                  och spelaren, precis som bossens värde, så det går inte att ladda om spelet och få en ny procent. f.bossbonus = { utan, procent } är
//                  bara till animationen: visaFangst tar bort det igen, så det sparas aldrig
//   folj(el, f)    animationen på fångstkortet: bossen hoppar ut ur sin bild och simmar varv efter varv runt en stor lapp, som räknar upp en procent i taget.
//                  Den saktar in mer och mer, så att man inte vet var den stannar. Sedan tar bossen ett språng, dyker rakt på lappen och slår ner den i priset
//   MINST, MEST    balans/simulera.js läser dem
//
// Bossen är bilden på kortet, delad i smala remsor som följer en bana i rummet (X åt höger, Y uppåt, Z mot spelaren). Därför böjer den sig runt lappen, och
// det som är bakom lappen ritas på en egen duk under den.
(() => {
const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;      // går fortare när man trycker på skärmen (kortklocka.js)
const MINST = 20, MEST = 70;
function ge(f, fro) {
  const P = window.SPEL.S.profil || {}, slump = window.Boss.slump('bossbonus' + fro + (P.id || P.start)), procent = MINST + Math.floor(slump() * (MEST - MINST + 1));
  f.bossbonus = { utan: f.pris, procent }; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + procent / 100)));      // minst en krona, som de andra bonusarna
}

// ---------------- på fångstkortet ----------------
const SATS = 170, UT = 580, SPRANG = 520, VARV = 2;    // ms: bossen drar ihop sig i bilden, är framme i ringen, och språnget ner i priset. VARV = minst så många varv runt lappen
const rakna = p => 950 + 13 * (p - MINST);             // ms som procenten räknas upp: 0,95 s för 20 % och 1,6 s för 70 %
const REMSOR = 46, STEG = 2;                           // så många remsor är bossen delad i, och px mellan punkterna i banan
const reducera = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), mjuk = u => u * u * (3 - 2 * u), blanda = (a, b, k) => a + (b - a) * k;
const text = p => `+${SPRAK.procent(p)}`;
const ny = (tagg, klass, inuti = '') => { const e = document.createElement(tagg); e.className = klass; e.setAttribute('aria-hidden', 'true'); e.innerHTML = inuti; return e; };
let igang = false;

// banan: lika långt mellan alla punkter, så att bossen är lika lång hur den än svänger
function bana() {
  const p = [], ut = { p, langd: () => (p.length - 1) * STEG };
  let rest = 0, sist = null;
  const punkt = (x, y, z) => {
    if (!sist) { p.push([x, y, z]); sist = [x, y, z]; return; }
    const d = Math.hypot(x - sist[0], y - sist[1], z - sist[2]); let t = STEG - rest;
    while (t <= d) { const k = t / d; p.push([blanda(sist[0], x, k), blanda(sist[1], y, k), blanda(sist[2], z, k)]); t += STEG; }
    rest = d - (t - STEG); sist = [x, y, z];
  };
  ut.rakt = (a, b) => { for (let i = 0; i <= 40; i++) punkt(...a.map((v, j) => blanda(v, b[j], i / 40))); return ut; };
  // en mjuk kurva från a till b, med riktningen (och farten) ta och tb
  ut.kurva = (a, ta, b, tb) => { for (let i = 1; i <= 90; i++) { const t = i / 90, t2 = t * t, t3 = t2 * t; punkt(...a.map((v, j) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * ta[j] + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * tb[j])); } return ut; };
  ut.ring = (r, fran, till) => { const n = Math.ceil(Math.abs(till - fran) * 26); for (let i = 1; i <= n; i++) { const v = blanda(fran, till, i / n); punkt(Math.cos(v) * r, 0, Math.sin(v) * r); } return ut; };
  ut.vid = s => { const i = klamp(s / STEG, 0, p.length - 1), a = p[Math.floor(i)], b = p[Math.min(p.length - 1, Math.floor(i) + 1)], k = i % 1; return [blanda(a[0], b[0], k), blanda(a[1], b[1], k), blanda(a[2], b[2], k)]; };
  return ut;
}

function folj(el, f) {
  const B = f.bossbonus; if (!B || !(B.utan > 0) || B.utan >= f.pris) return null;
  const P = B.procent, lugn = reducera.matches, ruta = el.querySelector('.varde'), fisk = el.querySelector('.fv-fish'), skugga = el.querySelector('.fv-skugga'), img = fisk && fisk.querySelector('img');
  // färgerna är bossens egna (boss.css): eld, is, blixt eller sagofiskarnas, och lila på nivå 1
  const boss = f.boss && window.Boss.BOSSAR[f.boss], element = (boss ? window.Boss.klass(boss, f.bossNiva || 1) : 'boss-saga').split(' ')[0], styrka = boss ? f.bossNiva || 1 : 3;
  const L = window.Regnbonus.lapp(el, text(P), TXT`${P} procent mer för en boss`, 'bb-lapp ' + element), { lapp: lappen, plats } = L;
  const vag = ny('span', 'bb-vag ' + element, '<i></i>'); ruta.prepend(vag); ruta.classList.add('rb-ruta');
  const s = getComputedStyle(lappen), farg = n => s.getPropertyValue(n).trim(), LJUS = farg('--bl') || '#7440a8', FARGER = [LJUS, LJUS, farg('--br') || '#bea0ff', '#ffffff'];
  let slut = null, klar = false, startat = false; const flyger = [], ror = [];
  const LJ = (...a) => window.SPEL.LJ.bossbonus(...a), gnistor = (x, y, n, o) => window.SPEL.burst(x, y, n, { farger: FARGER, ...o });

  // allt på plats: lappen bredvid ordet Värd, och bossen tillbaka i sin bild
  function framme() { klar = true; igang = false; for (const e of flyger) e.remove(); for (const a of ror) a.cancel(); L.visa(); L.klar(); if (slut) slut(); }
  // vågen i bossens färg slår upp i prisrutan, bakom ordet och siffran
  function slag() {
    vag.firstChild.animate([{ transform: 'translateY(105%)', opacity: 1 }, { transform: 'translateY(8%)', opacity: 1, offset: .16 }, { transform: 'translateY(30%)', opacity: .9, offset: .5 }, { transform: 'translateY(105%)', opacity: .5 }], { duration: 1150, easing: 'ease-out' });
    plats.animate([{ transform: 'scale(1.5,.5)' }, { transform: 'scale(.9,1.24) rotate(-3deg)', offset: .28 }, { transform: 'scale(1.08,.94)', offset: .58 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    ruta.animate([{ transform: 'none' }, { transform: 'translateY(8px) scale(1.02,.93)', offset: .2 }, { transform: 'translateY(-3px) scale(.995,1.02)', offset: .55 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    const r = ruta.getBoundingClientRect(), l = plats.getBoundingClientRect(), stor = P >= 60;
    // vattnet och gnistorna sprutar upp från rutans båda sidor, så att de inte täcker siffran
    for (const v of [-1, 1]) {
      const x = r.left + r.width * (.5 + v * .46), y = r.top + r.height * .3;
      gnistor(x, y, 10 + 3 * styrka, { form: 'droppe', vinkel: -Math.PI / 2 + v * .7, spridning: 1, fart: 11, upp: 2, g: .36, st: 7.5, liv: 52 });
      gnistor(x, y, 8 + 4 * styrka, { form: 'stjarna', vinkel: -Math.PI / 2 + v * .9, spridning: 1.3, fart: 8 + P / 12, upp: 1.5, g: .1, st: 9, liv: 62 });
      if (stor) gnistor(x, y, 16, { farger: ['#fff1a8', '#f7c948', LJUS, '#ffffff'], form: 'konf', vinkel: -Math.PI / 2 + v * .5, spridning: 1, fart: 14, g: .22, st: 8, liv: 90 });
    }
    gnistor(l.left + l.width / 2, l.top, 8, { form: 'gnista', vinkel: -Math.PI / 2, spridning: 2.4, fart: 9, g: .16, st: 6.5, liv: 34 });
    LJ('slar', P); if (window.SPEL.skaka) window.SPEL.skaka(stor ? 2 : 1);
  }

  function spela() {
    const e = el.getBoundingClientRect(), r = ruta.getBoundingClientRect(), l = lappen.getBoundingClientRect(), b = (fisk || ruta).getBoundingClientRect(), stl = klamp(Math.min(e.width, e.height) / 390, .72, 1.45);
    // den stora lappen: samma som den i prisrutan, ritad så stor som den blir
    const stor = ny('div', 'bb-stor', ''), gloria = ny('div', 'bb-gloria ' + element), kopia = lappen.cloneNode(true); kopia.classList.add('rb-pa'); kopia.classList.remove('rb-liten', 'rb-bort'); kopia.style.cssText = ''; stor.append(kopia); el.append(gloria, stor); flyger.push(gloria, stor);
    const siffran = kopia.querySelector('.rb-tal'), GB = 300 * stl, GH = 190 * stl; stor.style.fontSize = 34 * stl + 'px'; siffran.style.minWidth = siffran.offsetWidth + 'px'; const sb = stor.offsetWidth, sh = stor.offsetHeight, liten = l.height / sh; stor.style.visibility = 'hidden';
    const R = 94 * stl, LUT = .54, DJUP = 460 * stl, LANGD = 186 * stl, kant = Math.max(R * 1.2, sb * .7) + 4, cx = klamp(r.left + r.width / 2 - e.left, kant, e.width - kant), cy = Math.max(86 * stl, r.top - e.top - 74 * stl);      // ringens mitt, och hur mycket man ser den uppifrån
    gloria.style.cssText = `left:${cx - GB / 2}px;top:${cy - GH / 2}px;width:${GB}px;height:${GH}px;opacity:0`;
    const mal = [l.left + l.width / 2 - e.left, l.top + l.height / 2 - e.top], prick = ([x, y, z]) => { const k = 1 + z / DJUP; return [cx + x * k, cy - y * k + z * LUT, k]; };
    // bilden på kortet, med bossens sken runt om. Ritas en gång, i den storlek som behövs
    const MARG = 26, SB = 620, bb = img && img.naturalWidth || 1000, bh = img && img.naturalHeight || 290, SH = Math.round((SB - 2 * MARG) * bh / bb) + 2 * MARG, bild = document.createElement('canvas'); bild.width = SB; bild.height = SH;
    if (img && img.naturalWidth) { const g = bild.getContext('2d'), fil = getComputedStyle(img).filter; if (fil && fil !== 'none' && 'filter' in g) g.filter = fil; g.shadowColor = LJUS; g.shadowBlur = 20; g.drawImage(img, MARG, MARG, SB - 2 * MARG, SH - 2 * MARG); }
    const L0 = Math.max(LANGD, Math.min(b.width * .94, 420 * stl)), hojd = SH / SB;      // så lång är den i bilden på kortet

    // banan. Den börjar som en rak fisk mitt i bilden, simmar ut mot spelaren och ner i ringen, varv efter varv, och tar sedan ett språng rakt ner i lappen
    const x0 = b.left + b.width / 2 - e.left - cx, y0 = cy - (b.top + b.height / 2 - e.top), ovan = x0 + LANGD / 2 > -R, in_ = ovan ? Math.PI / 2 : -Math.PI / 2, dit = ovan ? [0, 0, R] : [0, 0, -R], tar = (ovan ? -1 : 1) * 260 * stl;
    const V = Math.PI * 2 * (VARV + Math.round((P - MINST) / 25) * .5), slutvinkel = -Math.PI / 2 + Math.PI * 2 * Math.ceil((in_ + V + Math.PI / 2) / (Math.PI * 2) - .001);      // ringen slutar alltid längst bak, på väg åt höger
    const G = bana().rakt([x0 - LANGD / 2, y0, 0], [x0 + LANGD / 2, y0, 0]), s0 = G.langd(), G0 = bana().rakt([x0 - L0 / 2, y0, 0], [x0 + L0 / 2, y0, 0]); G.kurva([x0 + LANGD / 2, y0, 0], [190 * stl, 0, (ovan ? 200 : 60) * stl], dit, [tar, -30 * stl, 0]); const s1 = G.langd();
    G.ring(R, in_, slutvinkel); const s2 = G.langd(), topp = Math.min(104 * stl, cy - 24 * stl), bort = [mal[0] - cx, cy - mal[1], 0];
    G.kurva([0, 0, -R], [150 * stl, 20 * stl, 0], [R * .82, topp, -10 * stl], [-120 * stl, 34 * stl, 60 * stl]).kurva([R * .82, topp, -10 * stl], [-120 * stl, 34 * stl, 60 * stl], bort, [-50 * stl, -230 * stl, 0]); const s3 = G.langd();
    let st = s3; while (st > s2 && prick(G.vid(st))[1] > cy - 12 * stl) st -= STEG;      // här når nosen lappen

    // två dukar, en under och en över lappen, bara så stora som banan behöver
    let v = 1e9, h = -1e9, o = 1e9, u = -1e9; for (const q of [...G0.p, ...G.p]) { const [x, y] = prick(q); v = Math.min(v, x); h = Math.max(h, x); o = Math.min(o, y); u = Math.max(u, y); }
    const LUFT = LANGD * hojd * .62 + 8; v = Math.floor(Math.max(0, v - LUFT)); o = Math.floor(Math.max(0, o - LUFT)); const W = Math.ceil(Math.min(e.width, h + LUFT) - v), H = Math.ceil(Math.min(e.height, u + LUFT) - o), dpr = Math.min(2, devicePixelRatio || 1);
    const [bak, fram] = ['bb-bak', 'bb-fram'].map(k => { const c = ny('canvas', 'bb-duk ' + k); c.width = W * dpr; c.height = H * dpr; c.style.cssText = `left:${v}px;top:${o}px;width:${W}px;height:${H}px`; el.append(c); flyger.push(c); return c.getContext('2d'); });

    const RAKNA = rakna(P), T1 = UT, T2 = T1 + RAKNA, T3 = T2 + SPRANG, SVALJ = 150, t0 = performance.now(); let sagt = 0, puls = 0, pulsad = 0, spar = 0, dykt = false, slagit = false, fas = 0, forra = t0;
    igang = true; LJ('ut'); gnistor(b.left + b.width / 2, b.top + b.height / 2, 14 + 4 * styrka, { form: 'droppe', fart: 9, upp: 4, g: .3, st: 7.5, liv: 46 }); gnistor(b.left + b.width / 2, b.top + b.height / 2, 12, { form: 'stjarna', fart: 8, upp: 1, g: .06, st: 9, liv: 54 });
    const hela = T3 + SVALJ, n1 = 30 / hela, n2 = (T3 + 60) / hela; if (fisk) for (const d of [fisk, skugga]) if (d) ror.push(d.animate([{ opacity: 1 }, { opacity: 0, offset: n1 }, { opacity: 0, offset: n2 }, { opacity: 1 }], { duration: hela }));      // bilden är tom så länge

    // var nosen är på banan vid tiden t: drar ihop sig, far ut, simmar fort och sedan allt långsammare, och tar fart ner
    const FART = (s2 - s1) * 1.7 / RAKNA;
    function nos(t) {
      if (t < SATS) return s0; if (t < T1) { const w = (t - SATS) / (T1 - SATS), d = s1 - s0, a = klamp(FART * (T1 - SATS) / d, .6, 2.6); return s0 + d * (w * w * (3 - a) + w * w * w * (a - 2)); }      // samma fart in i ringen som den har där
      if (t < T2) return s1 + (s2 - s1) * (1 - (1 - (t - T1) / RAKNA) ** 1.7); if (t < T3) { const w = (t - T2) / SPRANG; return s2 + (s3 - s2) * (.42 * w + .58 * w ** 2.6); } return s3 + LANGD * 1.1 * (t - T3) / SVALJ;
    }
    function rita(nosen, t) {
      const w0 = klamp(t / SATS, 0, 1), langd = blanda(L0, LANGD, w0 * w0 * (3 - 2 * w0)), d = langd / REMSOR, V = t < SATS ? G0 : G, slutar = t < SATS ? 1e9 : s3; if (t < SATS) nosen = (L0 + langd) / 2; const sida = [[], []];
      for (const c of [bak, fram]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); }
      let A = null;
      for (let i = 0; i <= REMSOR; i++) {
        const s = nosen - i * d, q = V.vid(s), f1 = V.vid(s + 5), f0 = V.vid(s - 5); let tx = f1[0] - f0[0], ty = f1[1] - f0[1], tz = f1[2] - f0[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        // uppåt för bossen: rakt upp, minus det som pekar framåt. Och åt sidan, dit stjärten slår
        let ux = -ty * tx, uy = 1 - ty * ty, uz = -ty * tz; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
        const slar = Math.sin(fas - i * .16) * (i / REMSOR) ** 1.6 * 13 * stl * klamp((t - 60) / 200, 0, 1), [px, py, k] = prick([q[0] + (ty * uz - tz * uy) * slar, q[1] + (tz * ux - tx * uz) * slar, q[2] + (tx * uy - ty * ux) * slar]), hk = langd * k / SB;
        const C = { x: px, y: py, ux: ux * hk, uy: (-uy + uz * LUT) * hk, z: q[2], s }; if (A && C.s < slutar) sida[(A.z + C.z) / 2 < 0 ? 0 : 1].push([A, C, i]); A = C;
      }
      const w = SB / REMSOR;
      for (const j of [0, 1]) {
        const c = j ? fram : bak; sida[j].sort((a, b) => a[0].z + a[1].z - b[0].z - b[1].z);
        for (const [a, q, i] of sida[j]) {      // en remsa: från q (bakåt) till a (framåt), och höjden längs bossens rygg
          let ex = a.x - q.x, ey = a.y - q.y; const m = Math.hypot(ex, ey); if (m < .9) { const k = m > .01 ? .9 / m : 0; ex = k ? ex * k : .9; ey *= k; }
          const sx = SB - i * w; c.setTransform(dpr * ex / w, dpr * ey / w, -dpr * a.ux, -dpr * a.uy, dpr * (q.x - v), dpr * (q.y - o)); c.drawImage(bild, sx, 0, w, SH, 0, -SH / 2, w * (1 + .8 / Math.max(.9, m)), SH);
        }
        if (!j && sida[0].length) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(8,14,40,.2)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over'; }      // mörkare när den är bakom
      }
    }
    function bild_() {
      if (klar && !slagit) return; if (!el.isConnected) { framme(); return; }
      const nu = performance.now(), t = nu - t0, nosen = nos(t); fas += (nu - forra) * (t > T1 && t < T2 ? blanda(.03, .012, (t - T1) / RAKNA) : .026); forra = nu;
      if (t < T3 + SVALJ) rita(nosen, t);
      // spåret efter stjärten, utåt från lappen så att siffrorna alltid syns
      if (t < T3 && nu - spar > 30 - 4 * styrka) { spar = nu; const [x, y] = prick(G.vid(nosen - LANGD * (.5 + .45 * Math.random()))); gnistor(e.left + x, e.top + y, 1, { form: Math.random() < .35 ? 'stjarna' : 'gnista', vinkel: Math.atan2(y - cy, x - cx), spridning: 1.2, fart: 3.5, g: .05, st: 6.5, liv: 30 }); }
      if (t >= T1 - 40 && !slagit) {
        // en procent i taget, och allt långsammare. Var tionde slår lappen till extra
        const p = t >= T2 ? P : klamp(Math.round(P * (1 - (1 - klamp((t - T1) / RAKNA, 0, 1)) ** 1.75)), 1, P); if (p !== sagt) {
          const tio = Math.floor(p / 10) > Math.floor(sagt / 10), sista = p === P; stor.style.visibility = ''; siffran.textContent = text(p); pulsad = nu; puls = sista ? .2 : tio ? .15 : .05; LJ(sista ? 'stopp' : tio ? 'tio' : 'tick', p); sagt = p;
          if (tio || sista) for (const w of [-1, 1]) gnistor(e.left + cx + w * sb * .55, e.top + cy, sista ? 12 : 4, { form: 'stjarna', vinkel: w < 0 ? Math.PI : 0, spridning: 1.4, fart: sista ? 9 : 5, upp: 1, g: .08, st: 8, liv: sista ? 54 : 34 });
        }
        if (nosen >= st && !dykt) { dykt = true; LJ('dyk'); }
        const inn = klamp((t - T1 + 40) / 200, 0, 1), over = 1 + 2.7 * (inn - 1) ** 3 + 1.7 * (inn - 1) ** 2, w = klamp((nosen - st) / (s3 - st), 0, 1), st_ = puls * Math.exp((pulsad - nu) / 95), k = blanda(over * (.82 + .36 * sagt / MEST) * (1 + st_), liten, w * w);
        stor.style.transform = `translate(${blanda(cx, mal[0], w) - sb / 2}px,${blanda(cy, mal[1], w) - sh / 2}px) rotate(${-4 * st_ / .15 * (sagt % 2 ? 1 : -1) * .4}deg) scale(${k * (1 + .22 * Math.sin(Math.PI * w))},${k * (1 - .3 * Math.sin(Math.PI * w))})`;
        gloria.style.opacity = over * (1 - w) * (.35 + .65 * sagt / MEST);
      }
      if (t >= T3 && !slagit) {      // bossen slår ner lappen i prisrutan
        slagit = klar = true; stor.remove(); L.visa(); L.klar(); slag(); slut();
      }
      if (t >= T3 + SVALJ) {         // och är tillbaka i sin bild
        igang = false; for (const d of flyger) d.remove(); if (!fisk) return;
        fisk.animate([{ scale: .55 }, { scale: 1.12, offset: .45 }, { scale: .98, offset: .75 }, { scale: 1 }], { duration: 420, easing: 'ease-out' }); const q = fisk.getBoundingClientRect(); gnistor(q.left + q.width / 2, q.top + q.height / 2, 12, { form: 'droppe', fart: 8, upp: 3, g: .3, st: 7, liv: 40 }); return;
      }
      requestAnimationFrame(bild_);
    }
    bild_();
  }

  return {
    grund: B.utan, antal: 1, ms: () => 620,
    droppe() { if (!startat) { startat = true; return new Promise(res => { slut = res; spela(); }); } return Promise.resolve(); },
    // man har tryckt på Behåll eller Sälj, eller vill ha mindre rörelse: hela bonusen direkt
    klar() {
      if (klar) { for (const e of flyger) e.remove(); igang = false; return; } framme(); if (lugn) return;
      plats.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.22) rotate(-3deg)', offset: .45 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    },
  };
}

window.Bossbonus = { MINST, MEST, ge, folj, get igang() { return igang; } };      // igang: bossen simmar just nu (bakomKort i bat.js)
})();
