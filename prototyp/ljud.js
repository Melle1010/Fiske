// ================= LJUDMOTOR =================
// Alla ljud byggs i webbläsaren (Web Audio) av brus och toner, inga ljudfiler.
// Vatten = filtrerat brus + "bubbelploppar" (en ton som glider uppåt, så låter en riktig droppe),
// rullen = korta mekaniska klick, mynt = metalliska övertoner som inte ligger jämnt (som riktig metall).
// app.js använder window.LJUD via LJ; ljudet är alltid på (S.ljud i gamla sparade spel används inte längre).
(function () {
  let AC = null, ut = null, brus = null;
  const r = (a, b) => a + Math.random() * (b - a);
  // på dator är allt ljud 20 % av vad det är på telefon och surfplatta (iPad utger sig för att vara en Mac, men har pekskärm)
  const u = navigator.userAgent, mobil = /Android|iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const STYRKA = !mobil && (/Windows|CrOS/.test(u) || matchMedia('(pointer:fine)').matches) ? 0.2 : 1;

  function ctx() {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      // kompressor så att många ljud samtidigt inte blir för starka
      const k = AC.createDynamicsCompressor();
      k.threshold.value = -16; k.knee.value = 12; k.ratio.value = 4; k.attack.value = 0.003; k.release.value = 0.2;
      ut = AC.createGain(); ut.gain.value = 0.9;
      // efter kompressorn, så att allt sänks precis lika mycket och låter likadant för övrigt
      const styrka = AC.createGain(); styrka.gain.value = STYRKA;
      ut.connect(k).connect(styrka).connect(AC.destination);
      const n = AC.sampleRate * 2; brus = AC.createBuffer(1, n, AC.sampleRate);
      const d = brus.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); }
    return AC;
  }
  // iPad/iPhone: ljudet måste låsas upp av en tryckning
  const las = () => { try { ctx(); } catch (e) {} };
  addEventListener('pointerdown', las, { passive: true }); addEventListener('touchend', las, { passive: true });

  // ett fel i ljudet får aldrig stoppa spelet; t = sekunder från nu
  const kor = fn => (...a) => { try { ctx(); fn(...a); } catch (e) { (window.__ljudFel = window.__ljudFel || []).push(String(e)); } };
  const nu = s => AC.currentTime + (s || 0);
  // allt som fn spelar får styrkan v (1 = som vanligt)
  const medStyrka = (v, fn) => (...a) => { const hel = ut; ut = AC.createGain(); ut.gain.value = v; ut.connect(hel); try { fn(...a); } finally { ut = hel; } };

  // ---- byggstenar ----
  // brus genom ett filter, med valfritt svep av filtrets frekvens
  function brusP(t, dur, o) {
    const s = AC.createBufferSource(); s.buffer = brus; s.loop = true;
    const f = AC.createBiquadFilter(); f.type = o.typ || 'bandpass'; f.Q.value = o.q ?? 1;
    const t0 = nu(t);
    f.frequency.setValueAtTime(o.f1, t0);
    if (o.fm) f.frequency.exponentialRampToValueAtTime(o.fm, t0 + dur * (o.mitt ?? 0.4));
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur);
    const g = AC.createGain(), a = o.a ?? 0.005, v = o.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a);
    if (o.hall) g.gain.setValueAtTime(v, t0 + a + o.hall);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let sista = g;
    if (o.pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = o.pan; g.connect(p); sista = p; }
    s.connect(f).connect(g); sista.connect(ut);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.05);
  }
  // ton, valfritt glidande, med snabb attack och mjuk avklingning
  function tonP(t, f1, f2, dur, typ, vol, a) {
    const o = AC.createOscillator(), g = AC.createGain(), t0 = nu(t);
    o.type = typ || 'sine'; o.frequency.setValueAtTime(f1, t0);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur * 0.9);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (a || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ut); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  // en vattenbubbla/droppe: tonen stiger snabbt (så låter en riktig droppe i vatten)
  function bubbla(t, f, vol) {
    tonP(t, f, f * r(1.8, 2.6), r(0.05, 0.09), 'sine', vol);
  }
  // mekaniskt klick (rullens spärr)
  function klick(t, f, vol) {
    brusP(t, 0.02, { typ: 'bandpass', f1: f, q: 2, vol: vol * 9, a: 0.0008 });
    tonP(t, f * 0.5, f * 0.45, 0.012, 'square', vol * 0.3, 0.0005);
  }
  // plask: dov duns + väsande vatten + droppar som faller tillbaka. s = 0..1 storlek
  function plaskP(t, s) {
    brusP(t, 0.12 + s * 0.15, { typ: 'lowpass', f1: 700 + s * 300, f2: 180, q: 0.8, vol: 0.25 + s * 0.3, a: 0.003 });
    brusP(t, 0.25 + s * 0.45, { typ: 'bandpass', f1: 2500, fm: 1600, f2: 900, q: 0.7, vol: 0.12 + s * 0.22, a: 0.006 });
    brusP(t + 0.01, 0.15 + s * 0.2, { typ: 'highpass', f1: 5000, f2: 3500, q: 0.5, vol: 0.05 + s * 0.08, a: 0.004 });
    tonP(t, 160 + s * 40, 60, 0.12 + s * 0.08, 'sine', 0.12 + s * 0.15);
    const antal = 3 + Math.round(s * 9);
    for (let i = 0; i < antal; i++) bubbla(t + r(0.04, 0.25 + s * 0.6), r(500, 1500) * (1.15 - s * 0.3), r(0.02, 0.06));
  }
  // susande rörelse genom luften (spöet, fisken)
  function sus(t, dur, f1, fm, f2, vol) {
    brusP(t, dur, { typ: 'bandpass', f1, fm, f2, q: 1.4, vol, a: dur * 0.35, mitt: 0.45 });
  }
  // metallisk klang: övertonerna ligger ojämnt, som ett riktigt mynt eller en klocka
  function metall(t, f, vol, langd, kvoter) {
    (kvoter || [1, 1.47, 2.09, 2.56, 3.42]).forEach((k, i) => tonP(t, f * k * r(0.995, 1.005), 0, langd * (1 - i * 0.14), 'sine', vol / (1 + i * 0.6), 0.001));
    brusP(t, 0.02, { typ: 'highpass', f1: 6000, q: 0.5, vol: vol * 0.8, a: 0.0006 });
  }
  // mjuk marimba-klang till fanfarerna (grundton + svaga höga övertoner som klingar av fort)
  function not(t, f, dur, vol) {
    tonP(t, f, 0, dur, 'sine', vol, 0.004);
    tonP(t, f * 2, 0, dur * 0.5, 'triangle', vol * 0.25, 0.003);
    tonP(t, f * 4, 0, dur * 0.18, 'sine', vol * 0.18, 0.002);
  }

  // ---- musiken när man fiskar på en boss (boss.js) ----
  // Låg och diskret (Melvin 2026-12-22): alltid svagare än ljuden i kampen. D-moll i lugn takt, fyra takter som går runt.
  // Bara korta toner som läggs ut strax innan de ska höras. Slutar spelet att anropa (man byter app) tystnar den alltså av sig själv.
  const TAKT = 60 / 92 / 2, MOLL = [0, 0, 3, 0, 0, 2, 3, 2], DUR = [0, 0, 4, 0, 0, 2, 4, 2];       // sekunder per åttondel, och basens steg från grundtonen
  const ACKORD = [{ bas: 73.42, steg: MOLL, over: [220, 293.66, 349.23] }, { bas: 58.27, steg: DUR, over: [233.08, 293.66, 349.23] },
    { bas: 49, steg: MOLL, over: [196, 293.66, 466.16] }, { bas: 55, steg: [0, 0, 1, 0, 0, 1, 4, 1], over: [220, 277.18, 329.63] }];
  const M = { buss: null, nasta: 0, n: 0, niva: 0 };
  let aska0 = -9;
  // stråke: två sågtandade toner som skaver lite mot varandra, genom ett filter som tar bort det vassa
  function strakP(vid, f, dur, vol, ljus, a) {
    const g = AC.createGain(), fi = AC.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.value = ljus; fi.Q.value = .6;
    g.gain.setValueAtTime(.0001, vid); g.gain.linearRampToValueAtTime(vol, vid + a); g.gain.setValueAtTime(vol, vid + Math.max(a, dur * .55)); g.gain.linearRampToValueAtTime(.0001, vid + dur);
    for (const d of [-5, 6]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(fi); o.start(vid); o.stop(vid + dur + .05); }
    fi.connect(g).connect(M.buss);
  }
  function pukaP(vid, vol) {
    const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(128, vid); o.frequency.exponentialRampToValueAtTime(58, vid + .16);
    g.gain.setValueAtTime(.0001, vid); g.gain.exponentialRampToValueAtTime(vol, vid + .008); g.gain.exponentialRampToValueAtTime(.0001, vid + .5);
    o.connect(g).connect(M.buss); o.start(vid); o.stop(vid + .55);
  }
  // Anropas varje bild. niva: 0 = tyst, 1 = väntar på att bossen ska nappa (bara långa stråkar), 2 = kampen. trott = 0 till 1, hur trött bossen är: då blir klangen ljusare
  // bossNiva 3: samma musik med en mörk ton underst och tätare pukor
  function musik(niva, trott, bossNiva) {
    if (!niva && !M.niva) return;
    const t = AC.currentTime;
    if (!M.buss) { M.buss = AC.createGain(); M.buss.gain.value = 0; M.buss.connect(ut); }
    if (niva && !M.niva) { M.nasta = t + .06; M.n = 0; }
    if (!niva !== !M.niva) { M.buss.gain.cancelScheduledValues(t); M.buss.gain.setTargetAtTime(niva ? .36 : 0, t, .4); }      // tonas in och ut
    M.niva = niva;
    if (!niva) return;
    if (M.nasta < t) M.nasta = t + .05;                    // spelet har stått stilla en stund: fortsätt härifrån
    for (; M.nasta < t + .4; M.nasta += TAKT, M.n++) {
      const i = M.n % 8, A = ACKORD[(M.n >> 3) % ACKORD.length], v = M.nasta;
      if (!i) for (const f of [A.bas * 2, ...A.over]) strakP(v, f, TAKT * 8.6, .022, 620 + trott * 500, .5);          // ackordet, en hel takt
      if (niva < 2) { if (!i) pukaP(v, .12); continue; }
      const bas = A.bas * 2 ** (A.steg[i] / 12);
      for (const [okt, vol] of [[2, .05], [4, .042]]) strakP(v, bas * okt, TAKT * .92, i % 4 ? vol * .7 : vol, 700 + trott * 600, .02);      // basgången, och samma en oktav upp för små högtalare
      if (i === 0 || i === 3 || i === 6) pukaP(v, i ? .11 : .18); else if (bossNiva === 3 && i !== 4) pukaP(v, .06);
      if (bossNiva === 3 && !i) strakP(v, A.bas, TAKT * 7.6, .03, 420, .2);                                               // nivå 3: en mörk ton underst
      if (trott > .5 && i % 2) strakP(v, A.over[(i >> 1) % 3] * 2, TAKT * .8, .012, 1500, .03);                       // sista delen: lite högre toner emellan
    }
  }

  // vattenfallen (varldar/fall.js): ett lågt, dovt brus. Anropas några gånger i sekunden med styrkan 0-1 så länge båten är nära, och tystnar av sig självt när anropen slutar
  let fallet = null;
  function brusaFall(v) {
    const t = AC.currentTime; if (!v) { if (fallet) { fallet.g.gain.cancelScheduledValues(t); fallet.g.gain.setTargetAtTime(0, t, .5); for (const s of fallet.s) s.stop(t + 4); fallet = null; } return; }
    if (!fallet) {
      const g = AC.createGain(); g.gain.value = 0; g.connect(ut); fallet = { g, s: [] };
      for (const [typ, f, q, vol, fart] of [['lowpass', 480, .5, .12, .71], ['bandpass', 1250, .45, .034, .93]]) { const s = AC.createBufferSource(), fi = AC.createBiquadFilter(), k = AC.createGain(); s.buffer = brus; s.loop = true; s.playbackRate.value = fart; fi.type = typ; fi.frequency.value = f; fi.Q.value = q; k.gain.value = vol; s.connect(fi).connect(k).connect(g); s.start(t, Math.random()); fallet.s.push(s); }
    }
    fallet.g.gain.cancelScheduledValues(t); fallet.g.gain.setTargetAtTime(v, t, .5); fallet.g.gain.setTargetAtTime(0, t + 1, .5);
  }

  const LJUD = {
    ctx,
    fall: kor(brusaFall),
    bossMusik: kor((niva, trott, bossNiva) => musik(niva, trott || 0, bossNiva || 1)),
    // bossarna på nivå 2 och 3 (bosseffekter.js): elden flammar till, isen spricker, strömmen slår. s = styrka
    bossEffekt: kor((sort, s) => {
      if (sort === 'eld') { brusP(0, .7 * s + .2, { typ: 'bandpass', f1: 260, fm: 900, f2: 200, q: .7, vol: .16 * s, a: .12, mitt: .3 }); for (let i = 0; i < 6; i++) klick(r(.05, .7), r(1800, 3400), .03); }
      else if (sort === 'is') { for (let i = 0; i < 7; i++) metall(r(0, .32), r(2100, 4600), .016 * s, r(.2, .5), [1, 2.41, 3.9]); brusP(0, .16, { typ: 'highpass', f1: 5200, f2: 2600, q: .6, vol: .07 * s, a: .002 }); }
      else { for (let i = 0; i < 9; i++) brusP(i * .035 + r(0, .02), .03, { typ: 'bandpass', f1: r(2400, 6500), q: 2.5, vol: .1 * s, a: .001 }); tonP(0, 98, 62, .4, 'sawtooth', .03 * s, .005); }
    }),
    // sagofiskarna reser sig ur vattnet (sagaeffekter.js). dan = ett djupt slag med en klang över, glitter = klockor uppåt, vral = odjuret ryter
    sagaLjud: kor((sort, s) => {
      if (sort === 'glitter') [0, 2, 4, 7, 9, 12, 16].forEach((n, i) => metall(i * .055 + r(0, .012), 1046.5 * 2 ** (n / 12), .03 * s, .7 - i * .04, [1, 2, 3.01]));
      else if (sort === 'dan') { tonP(0, 92, 46, .9, 'sine', .26 * s, .006); brusP(0, .5, { typ: 'lowpass', f1: 520, f2: 90, q: .7, vol: .16 * s, a: .004 }); [293.66, 440, 587.33, 739.99].forEach((f, i) => not(.02 + i * .018, f, 1.3, .05 * s)); }
      else { tonP(0, 74, 41, 1.5, 'sawtooth', .07 * s, .18); tonP(.06, 111, 58, 1.3, 'triangle', .12 * s, .2); brusP(0, 1.5, { typ: 'bandpass', f1: 170, fm: 420, f2: 120, q: 1.1, vol: .2 * s, a: .22, mitt: .4 }); }
    }),
    // åskan långt borta, högst var sjätte sekund
    aska: kor(s => { if (AC.currentTime - aska0 < 6) return; aska0 = AC.currentTime; brusP(.25, 2.2, { typ: 'lowpass', f1: 420, fm: 180, f2: 70, q: .6, vol: .2 * s, a: .08, mitt: .3 }); brusP(.9, 1.7, { typ: 'lowpass', f1: 150, f2: 60, q: .6, vol: .16 * s, a: .3 }); }),
    // spöet svischar och linan rusar ut från rullen
    kast: kor(() => {
      sus(0, 0.32, 350, 2600, 700, 0.22);
      brusP(0.12, 0.55, { typ: 'highpass', f1: 7000, f2: 4000, q: 0.6, vol: 0.05, a: 0.03 });
      let t = 0.14, d = 0.012;
      while (t < 0.75) { klick(t, r(3600, 4400), 0.035 * (1 - (t - 0.14) / 0.7)); t += d; d *= 1.09; }
    }),
    // flötet och betet landar i vattnet: litet plopp
    plopp: kor(() => {
      bubbla(0, r(380, 460), 0.3);
      brusP(0, 0.08, { typ: 'bandpass', f1: 1800, f2: 800, q: 1, vol: 0.1, a: 0.002 });
      bubbla(r(0.08, 0.14), r(900, 1200), 0.08);
      bubbla(r(0.16, 0.26), r(1200, 1600), 0.05);
    }),
    plask: kor(s => plaskP(0, s ?? 0.5)),
    // det nappar: flötet dras under (blubb) + en tydlig liten klocka så att man hör det
    napp: kor(() => {
      tonP(0, 110, 70, 0.14, 'sine', 0.18);
      bubbla(0.02, 320, 0.14); bubbla(0.1, 420, 0.1); bubbla(0.17, 560, 0.06);
      metall(0.05, 1320, 0.07, 0.7, [1, 2.76, 5.4]);
      metall(0.25, 1760, 0.06, 0.8, [1, 2.76, 5.4]);
    }),
    // man drar till: spöet svischar uppåt och det skvätter
    hugg: kor(() => {
      sus(0, 0.2, 600, 3200, 1200, 0.2);
      plaskP(0.06, 0.45);
    }),
    // drillning: rullen vevas (spärrklick), bromsen gnisslar när fisken drar, vattnet skvätter
    // 35 % lägre än från början på alla enheter (Melvin 2026-12-23)
    drill: kor(medStyrka(0.65, (dur, n) => {
      n = n || 0;
      let t = 0;
      while (t < dur) {
        const fas = (t * 2.4) % 1;                       // ett varv på veven
        klick(t, 2400 + fas * 900, 0.05);
        t += 0.045 + Math.random() * 0.012;
      }
      // fisken drar ut lina: bromsen surrar (snabba klick) några gånger
      const mer = Math.max(1, dur / (1.8 + n * .25));      // en lång kamp (en dyr fisk) låter lika mycket hela vägen
      const drag = Math.round((1 + Math.min(4, n)) * mer);
      for (let i = 0; i < drag; i++) {
        let tt = r(0.15, Math.max(0.2, dur - 0.45)); const slut = tt + r(0.18, 0.3);
        while (tt < slut) { klick(tt, r(4500, 5200), 0.03); tt += 0.016; }
      }
      // linan sjunger av spänningen
      brusP(0, dur, { typ: 'bandpass', f1: 2200, fm: 2600, f2: 2000, q: 18, vol: 0.02, a: 0.2, hall: Math.max(0, dur - 0.5) });
      // fisken slåss i vattenytan
      const skvatt = Math.round((3 + n * 2) * mer);
      for (let i = 0; i < skvatt; i++) plaskP(r(0.05, dur - 0.1), r(0.12, 0.3 + n * 0.05));
    })),
    // fisken slipper: linan slaknar och det plaskar lite
    slapp: kor(() => { sus(0, 0.18, 1500, 900, 500, 0.08); plaskP(0.05, 0.2); }),
    // fisken flyger upp ur vattnet: stort plask, sus uppåt, droppar som regnar ner
    upp: kor(n => {
      n = n || 0;
      plaskP(0.12, 0.75 + Math.min(0.25, n * 0.05));      // när den bryter ytan (RYCK.slapp i pov3d.js)
      sus(0.1, 0.7, 300, 1400, 2200, 0.13);
      for (let i = 0; i < 14; i++) bubbla(r(0.3, 1.4), r(700, 2200), r(0.015, 0.04));
      brusP(0.25, 1.1, { typ: 'highpass', f1: 4500, f2: 6000, q: 0.4, vol: 0.03, a: 0.2 });   // vatten som rinner av
    }),
    // fisken landar i båten: blöt smäll och några sprattel
    landar: kor(() => {
      tonP(0, 150, 60, 0.13, 'sine', 0.25);
      brusP(0, 0.09, { typ: 'lowpass', f1: 2200, f2: 400, q: 0.7, vol: 0.3, a: 0.002 });
      [0.22, 0.38, 0.5].forEach((t, i) => { brusP(t, 0.06, { typ: 'bandpass', f1: 1400, f2: 600, q: 0.9, vol: 0.12 / (i + 1), a: 0.002 }); tonP(t, 130, 70, 0.06, 'sine', 0.08 / (i + 1)); });
    }),
    // båtens turbo slår till (turbo.js): ett sus som stiger, en dov knuff och vatten som börjar forsa
    turbo: kor(medStyrka(.8, () => { sus(0, .75, 260, 1500, 620, .24); tonP(0, 62, 128, .6, 'sine', .16, .09); plaskP(.06, .45); brusP(.12, 1.5, { typ: 'highpass', f1: 2600, f2: 4200, q: .5, vol: .05, a: .2 }); })),
    // man tar tag i fisken i luften (svep.js): ett litet blött klatsch
    grepp: kor(() => { brusP(0, 0.05, { typ: 'bandpass', f1: 1700, f2: 700, q: 0.8, vol: 0.13, a: 0.002 }); bubbla(0.02, 900, 0.03); }),
    // och sveper ner den i båten: ett kort sus neråt
    svep: kor(() => { sus(0, 0.24, 2400, 1300, 380, 0.17); }),
    // vita hajen (haj.js). På väg: dova hjärtslag som kommer tätare och tätare, över ett mullrande brus
    hajNara: kor(dur => {
      let t = .35, d = .72;
      while (t < dur - .12) {
        const k = t / dur, v = .12 + k * .2;
        for (const [n, s] of [[0, 1], [.15, .65]]) { tonP(t + n, 92, 46, .2, 'sine', v * s, .008); tonP(t + n, 176, 88, .1, 'triangle', v * .3 * s, .006); }
        t += d; d = Math.max(.27, d * .82);
      }
      brusP(0, dur, { typ: 'lowpass', f1: 120, fm: 170, f2: 420, q: 1, vol: .16, a: dur * .7, mitt: .7 });
    }),
    // hoppet upp ur vattnet: ett jätteplask och ett sus som växer mot en
    hajHopp: kor(() => {
      plaskP(0, 1); plaskP(.08, .9);
      brusP(0, .7, { typ: 'bandpass', f1: 260, fm: 900, f2: 2400, q: .8, vol: .3, a: .4, mitt: .6 });
      tonP(.1, 70, 190, .6, 'sawtooth', .05, .3);
    }),
    // käkarna slår ihop: tändernas klapp och en dov duns, som att vara inne i munnen
    hajBett: kor(() => {
      for (let i = 0; i < 6; i++) klick(i * .009, r(1100, 2300), .11);
      brusP(0, .1, { typ: 'bandpass', f1: 1500, f2: 420, q: .9, vol: .4, a: .001 });
      tonP(0, 130, 38, .38, 'sine', .42, .002);
      brusP(.05, .42, { typ: 'lowpass', f1: 340, f2: 130, q: 2, vol: .26, a: .02 });
    }),
    // hajen faller tillbaka i vattnet
    hajPlums: kor(() => {
      tonP(0, 110, 36, .4, 'sine', .36, .004);
      plaskP(0, 1); plaskP(.06, 1); plaskP(.2, .6);
      for (let i = 0; i < 16; i++) bubbla(r(.4, 1.6), r(420, 1300), r(.015, .045));
    }),
    // fångstkortet glider fram (papperssus + litet tapp)
    kort: kor(() => {
      sus(0, 0.22, 1500, 4200, 2500, 0.14);
      tonP(0.2, 220, 120, 0.06, 'sine', 0.1);
    }),
    // fisken läggs i hinken: vatten skvalpar
    behall: kor(() => {
      tonP(0, 140, 70, 0.14, 'sine', 0.16);
      brusP(0, 0.45, { typ: 'lowpass', f1: 400, fm: 1100, f2: 300, q: 2, vol: 0.35, a: 0.02 });
      bubbla(0.05, 500, 0.08); bubbla(0.13, 760, 0.06); bubbla(0.22, 1000, 0.04); bubbla(0.3, 1300, 0.03);
    }),
    // ett mynt som klingar mot de andra
    mynt: kor(i => { metall(0, r(2300, 2900) + ((i || 0) % 4) * 60, 0.1, 0.35); }),
    // försäljning: kassaapparatens lucka (klonk) + klocka (pling) + mynt som skramlar
    kaching: kor(belopp => {
      const stor = (belopp || 0) >= 500;
      brusP(0, 0.05, { typ: 'bandpass', f1: 900, q: 2, vol: 0.18, a: 0.001 });
      tonP(0, 180, 90, 0.1, 'sine', 0.16);
      klick(0.07, 1800, 0.12);
      metall(0.12, 1975, 0.13, 1.3, [1, 2.0, 2.76, 3.5, 5.4]);
      if (stor) metall(0.3, 2637, 0.08, 1.1, [1, 2.0, 2.76, 5.4]);
      const n = stor ? 9 : 5;
      for (let i = 0; i < n; i++) metall(0.16 + r(0, 0.4), r(2400, 3400), 0.025, 0.22);
    }),
    // pengahögen runt fångstkortet (varde.js), nivå 1–5: mynt som rasar, fler och längre ju mer fisken är värd, och en ljus klang ovanpå
    skatt: kor(n => {
      const antal = [0, 4, 9, 15, 22, 30][n], tid = [0, .25, .5, .8, 1.2, 1.7][n];
      for (let i = 0; i < antal; i++) metall(tid * Math.pow(i / antal, 1.3) + r(0, .05), r(2100, 3500), .045 * (1 - i / antal * .5), .28, [1, 1.47, 2.56]);
      if (n >= 3) brusP(0, tid + .3, { typ: 'bandpass', f1: 3800, fm: 5200, f2: 3000, q: .8, vol: .03 + n * .008, a: .06 });       // skramlet från hela högen
      if (n >= 4) { tonP(0, 120, 48, .5, 'sine', .28, .005); brusP(0, .35, { typ: 'lowpass', f1: 420, f2: 120, q: .8, vol: .22, a: .004 }); }   // dunsen när den landar
      [784, 988, 1175, 1568, 1976, 2349].slice(0, n + 1).forEach((f, i) => not(.05 + i * .07, f, i === n ? 1.1 : .4, .06 + n * .01));
    }),
    // köp i butiken
    kop: kor(() => {
      for (let i = 0; i < 4; i++) metall(r(0, 0.18), r(2400, 3200), 0.035, 0.25);
      klick(0.22, 1600, 0.1); tonP(0.22, 160, 90, 0.08, 'sine', 0.1);
    }),
    // fiskhandlaren (byte.js). Knappen: dörrklockan i hans stånd. Ståndet: tyget fladdrar och brädorna faller på plats
    byteKnapp: kor(() => { metall(0, 1568, .07, .9, [1, 2.0, 2.76, 5.4]); metall(.13, 2093, .06, 1.1, [1, 2.0, 2.76, 5.4]); }),
    byteStand: kor(() => { sus(0, .4, 300, 1300, 500, .16); brusP(.02, .3, { typ: 'lowpass', f1: 900, f2: 250, q: .7, vol: .12, a: .08 }); for (const [i, t] of [.42, .5].entries()) { tonP(t, 170 - i * 30, 90, .09, 'triangle', .14, .002); klick(t, 900, .07); } }),
    // trä mot trä: händerna på disken, lådan som ställs ner och locket som slår igen
    byteDuns: kor(s => { tonP(0, 150, 72, .13, 'sine', .3 * s, .002); tonP(0, 310, 190, .06, 'triangle', .12 * s, .001); brusP(0, .06, { typ: 'bandpass', f1: 900, f2: 380, q: 1.1, vol: .26 * s, a: .001 }); }),
    // en blöt fisk landar bland isen
    byteFisk: kor(s => { brusP(0, .07, { typ: 'lowpass', f1: 1900 + s * 900, f2: 420, q: .8, vol: .24 * s, a: .002 }); tonP(0, 170 + s * 60, 80, .07, 'sine', .14 * s); for (let i = 0; i < 3; i++) metall(r(.01, .09), r(2900, 4700), .012 * s, .12, [1, 2.41]); }),
    // han hälsar och funderar: två eller tre mjuka toner, som ett vänligt "hej hej"
    byteHej: kor(glad => (glad ? [523, 659, 784] : [440, 587]).forEach((f, i) => not(i * .13, f, .38, .09))),
    byteHm: kor(() => { not(0, 330, .3, .06); not(.2, 294, .4, .06); }),
    byteNej: kor(() => { not(0, 392, .28, .08); not(.17, 330, .28, .08); not(.34, 262, .5, .08); }),
    byteGasp: kor(() => { tonP(0, 300, 470, .4, 'sine', .07, .12); tonP(.38, 470, 190, .75, 'sine', .07, .04); }),
    // skakningen i (0–2): lådan skramlar, fiskarna och isen far runt, och en ton stiger efter hur fint ljuset är (n = nivån)
    byteSkaka: kor((i, n) => {
      const T = .46 + i * .09, slag = 5 + i;
      for (let j = 0; j < slag * 2; j++) { const t = j / (slag * 2) * T; klick(t, r(700, 1300), .05 + i * .015); brusP(t, .05, { typ: 'bandpass', f1: r(500, 1100), q: 1.2, vol: .10 + i * .04, a: .002 }); if (j % 2) metall(t + r(0, .02), r(2700, 4400), .012, .1, [1, 2.41]); }
      const f = 196 * 2 ** ((n * 2 + i) / 12); tonP(0, f, f * 1.5, T + .15, 'triangle', .05 + i * .02, T * .6); tonP(.02, f * 2, f * 3, T + .15, 'sine', .025 + i * .012, T * .6);
    }),
    // fiskhandlaren går upp i nivå. Laddningen kommer i korta bitar (i = 0 till 11), så att det blir tyst direkt om man hoppar över den: ett muller som växer och klockor som stiger
    byteLaddar: kor((i, n) => {
      const f = 196 * 2 ** ((i * 2 + n) / 12), s = .35 + i / 11 * .65; tonP(0, 48 + i * 4, 56 + i * 5, .5, 'triangle', .16 * s, .08); brusP(0, .5, { typ: 'lowpass', f1: 140 + i * 40, f2: 220 + i * 60, q: .8, vol: .15 * s, a: .1 });
      tonP(0, f, f * 1.122, .42, 'triangle', .05 * s, .1); [0, 4, 7, 12].slice(0, 2 + (i >> 2)).forEach((h, k) => metall(k * .07, f * 4 * 2 ** (h / 12), .02 * s, .5, [1, 2.76]));
    }),
    // smällen och fanfaren när han visar sina nya kläder. Kungen (n = 4) får en längre
    byteNyNiva: kor(n => {
      tonP(0, 120, 38, .9, 'sine', .34, .003); brusP(0, .5, { typ: 'lowpass', f1: 2600, f2: 120, q: .7, vol: .3, a: .002 }); sus(0, 1.1, 5200, 2600, 900, .12); for (let i = 0; i < 10; i++) metall(.05 + i * .06 + r(0, .02), r(2400, 5200), .018, .7, [1, 2.41, 3.9]);
      const t = 2 ** (n / 12), F = [[.16, .16, [392]], [.32, .16, [392]], [.48, .34, [523, 659]], [.84, .3, [587, 784]], ...(n > 3 ? [[1.16, .16, [659, 880]], [1.32, .3, [784, 988]], [1.66, 1.6, [523, 784, 1047, 1319]]] : [[1.16, 1.3, [523, 659, 784, 1047]]])];
      for (const [vid, dur, ack] of F) for (const f of ack) { tonP(vid, f * t, f * t, dur + .12, 'sawtooth', .026, .02); not(vid, f * t, dur + .5, .06); metall(vid, f * t * 2, .012, .6, [1, 2.76]); }
    }),
    byteBlank: kor(() => [0, 4, 7, 12, 16].forEach((h, i) => metall(i * .06, 2093 * 2 ** (h / 12), .02, .7, [1, 2, 3.01]))),
    // locket flyger av och fisken stiger upp
    byteUpp: kor(n => { tonP(0, 140, 60, .16, 'sine', .28, .002); brusP(0, .1, { typ: 'bandpass', f1: 1300, f2: 500, q: 1, vol: .26, a: .001 }); sus(0, .7, 400, 2200, 3200, .14); [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + Math.min(3, n)).forEach((f, i) => { not(.08 + i * .07, f, .5, .08); metall(.1 + i * .07, f * 2, .02, .6, [1, 2.76, 5.4]); }); }),
    // värdet räknas upp: mjukt mekaniskt tick (som ett räkneverk)
    tick: kor(() => klick(0, r(2800, 3300), 0.03)),
    // Lyckopriser på fångstkortet (lycka.js): tärningen knackar i lappen, varje studs en ton högre, och den sista är en klar klang
    tarning: kor((i, stor) => {
      const f = [523, 587, 659, 784, 988][i] || 988;
      klick(0, 900 + i * 130, .16); tonP(0, 260, 150, .07, 'triangle', .16, .001); klick(.035, 1500 + i * 150, .06); metall(0, f * 2, .05, .3);
      if (!stor) return;
      [1, 1.26, 1.5, 2].forEach((k, j) => not(.03 + j * .055, f * k, .8, .085)); for (let j = 0; j < 6; j++) metall(.1 + r(0, .4), r(2400, 3800), .022, .3);
    }),
    // priset hoppar uppåt: varje hopp landar en ton högre, och det sista är en hel klang med mynt
    hopp: kor((i, klart) => {
      const f = [523, 587, 659, 784, 880, 1047, 1175][i] || 1175;
      klick(0, 1500 + i * 150, 0.07); not(0, f, klart ? 0.9 : 0.3, 0.13); metall(0, f * 3, 0.05, 0.3);
      if (!klart) return;
      not(0.02, f * 1.26, 0.9, 0.09); not(0.04, f * 1.5, 1, 0.09); metall(0.05, 2637, 0.07, 1, [1, 2.0, 2.76, 5.4]);
      for (let j = 0; j < 3 + i * 2; j++) metall(0.08 + r(0, 0.35), r(2400, 3400), 0.025, 0.22);
    }),
    // områdesbonusen på fångstkortet (platsbonus.js): fem små droppar i en stigande skala, och den sista är ett plask med en ljus klang
    platsdroppe: kor((i, stor) => {
      const f = [440, 523, 587, 659, 880][i] || 880;
      bubbla(0, f * .8, .2); bubbla(.045, f * 1.4, .07); tonP(0, f * 2, 0, .18, 'sine', .06, .002);
      if (!stor) return;
      plaskP(0, .3); not(.03, f, .8, .09); not(.07, f * 1.5, .9, .07);
      for (let j = 0; j < 6; j++) bubbla(r(.12, .5), r(1000, 2300), r(.015, .035));
    }),
    // nya arter-bonusen på fångstkortet (artbonus.js): kortet far ut med ett sus, vänds med en klang som öppnar sig, varje stjärna är en ton högre än den förra, och kortet smäller i
    artkort: kor((del, i = 0) => {
      if (del === 'ut') { brusP(0, .34, { typ: 'bandpass', f1: 500, f2: 2600, q: 1.4, vol: .13, a: .05 }); tonP(0, 294, 587, .32, 'triangle', .06, .04); for (let j = 0; j < 4; j++) klick(j * .07, 1500 + j * 200, .03); }
      if (del === 'vands') { klick(0, 1900, .08); [659, 880, 1109, 1319].forEach((f, j) => { not(j * .03, f, .9, .075); metall(j * .03, f * 2, .02, .7, [1, 2.0, 2.76]); }); for (let j = 0; j < 5; j++) metall(.08 + r(0, .3), r(3000, 4600), .012, .25); }
      if (del === 'stjarna') { const f = [659, 740, 880, 988][i] || 988; not(0, f, .28, .1); metall(0, f * 2, .04, .35, [1, 2.0, 2.76]); }
      if (del === 'slar') { tonP(0, 190, 70, .22, 'sine', .2, .003); klick(0, 1200, .12); [880, 1109, 1319, 1760].forEach((f, j) => { not(.01 + j * .045, f, .9, .085); metall(.01 + j * .045, f * 2, .022, .8, [1, 2.0, 2.76, 5.4]); }); }
    }),
    // bossbonusen på fångstkortet (bossbonus.js): bossen plaskar ut ur bilden med ett morrande, varje procent är ett klick som blir ljusare, var tionde en ton
    // högre, sedan ett ackord när den stannar, ett sus i dyket och en tung smäll när lappen slås ner i priset. i = procenten
    bossbonus: kor((del, i = 0) => {
      if (del === 'ut') { plaskP(0, .45); tonP(0, 70, 150, .5, 'sawtooth', .05, .08); tonP(0, 105, 220, .45, 'triangle', .1, .06); brusP(.04, .5, { typ: 'bandpass', f1: 300, f2: 1700, q: 1.2, vol: .14, a: .12 }); }
      if (del === 'tick' || del === 'tio') { klick(0, 900 + i * 26, .07); tonP(0, 300 + i * 9, 0, .045, 'triangle', .05, .002); }
      if (del === 'tio') { const f = [0, 392, 440, 523, 587, 659, 784, 880][Math.floor(i / 10)] || 880; not(0, f, .3, .11); metall(0, f * 2, .03, .35, [1, 2.0, 2.76]); }
      if (del === 'stopp') { klick(0, 2400, .1); [523, 659, 784, 1047].slice(0, i >= 45 ? 4 : 3).forEach((f, j) => { not(j * .03, f * (i >= 60 ? 1.26 : 1), .8, .095); metall(j * .03, f * 2, .024, .7, [1, 2.0, 2.76]); }); }
      if (del === 'dyk') { brusP(0, .2, { typ: 'bandpass', f1: 2800, f2: 500, q: 1.2, vol: .18, a: .03 }); tonP(0, 880, 220, .18, 'triangle', .07, .01); }
      if (del === 'slar') { tonP(0, 150, 36, .5, 'sine', .34, .003); brusP(0, .32, { typ: 'lowpass', f1: 1900, f2: 160, q: .7, vol: .24, a: .002 }); plaskP(.02, .4); [523, 784, 1047, 1319, ...(i >= 60 ? [1568, 2093] : [])].forEach((f, j) => { not(.03 + j * .04, f, 1, .085); metall(.04 + j * .04, f * 2, .022, .8, [1, 2.0, 2.76, 5.4]); }); }
    }),
    // regnbonusen på fångstkortet (regnbonus.js): varje droppe låter en ton högre än den förra, och den sista är ett plask med en ljus klang
    regndroppe: kor((i, stor) => {
      const f = [523, 659, 784, 1047][i] || 1047;
      bubbla(0, f * .75, .22); bubbla(.05, f * 1.3, .08); tonP(0, f * 2, 0, .22, 'sine', .07, .002);
      if (!stor) return;
      plaskP(0, .35); not(.03, f, .9, .1); not(.07, f * 1.25, .9, .08); not(.11, f * 1.5, 1.1, .08);
      for (let j = 0; j < 7; j++) bubbla(r(.12, .6), r(900, 2100), r(.015, .04));
    }),
    // pokalbonusen på fångstkortet (pokalbonus.js): varje pokal slår i guldet en ton högre än den förra, alltid upp till samma sista ton, och den sista är en hel fanfar
    pokalslag: kor((i, n) => {
      const skala = [392, 440, 523, 587, 659, 784, 880, 1047], f = i === n - 1 ? 1047 : skala[Math.max(0, Math.min(6, 7 - n + 1 + i))];
      klick(0, 1300 + f, .05); metall(0, f * 2, .045, .4); not(0, f, .3, .11);
      if (i < n - 1) return;
      tonP(0, 130, 65, .2, 'sine', .16, .003);
      [784, 1047, 1319].forEach((g, j) => { not(j * .055, g, .9, .09); metall(j * .055, g * 2, .025, .8, [1, 2.0, 2.76, 5.4]); });
      for (let j = 0; j < 5; j++) metall(.16 + r(0, .3), r(2600, 3900), .016, .25);
    }),
    // utrustningsbonusen på fångstkortet (utrustningsbonus.js): spöet viner genom luften och snärtar till, betet plumsar i, och båtmotorn varvar upp och kör rakt in i priset med
    // ett plask och ett ackord. Det sista som slår i får alltid ackordet (stor). kopt = procenten som ökar när man har köpt något i Butiken
    utrustning: kor((del, stor) => {
      if (del === 'kast') { sus(0, .32, 500, 2600, 900, .2); for (let i = 0; i < 5; i++) klick(.04 + i * .035, 2100 + i * 130, .03); }
      if (del === 'spo') { brusP(0, .05, { typ: 'highpass', f1: 3200, q: .7, vol: .2, a: .001 }); tonP(0, 240, 110, .1, 'triangle', .16, .002); not(0, 523, .3, .1); metall(0, 1047, .04, .35, [1, 2.0, 2.76]); }
      if (del === 'bete') { plaskP(0, .12); bubbla(.03, 620, .12); not(0, 659, .3, .1); metall(0, 1319, .04, .35, [1, 2.0, 2.76]); }
      if (del === 'motor') { tonP(0, 62, 128, .44, 'sawtooth', .07, .06); tonP(0, 93, 190, .44, 'square', .025, .06); brusP(0, .46, { typ: 'bandpass', f1: 500, f2: 1700, q: .8, vol: .12, a: .16 }); }
      if (del === 'bat') { tonP(0, 150, 52, .26, 'sine', .28, .003); plaskP(0, .4); }
      if (del === 'kopt') { tonP(0, 190, 80, .16, 'sine', .16, .003); klick(0, 1500, .08); }
      if (stor) [659, 784, 988, 1319].forEach((f, j) => { not(.02 + j * .045, f, .9, .09); metall(.02 + j * .045, f * 2, .024, .8, [1, 2.0, 2.76, 5.4]); });
    }),
    // bonusarna smälter ihop till en enda procent på fångstkortet (summabonus.js): varje lapp lyfter med en ton, ringen snurrar med ett sus som stiger,
    // smältan är en mjuk smäll med ett öppet ackord, totalen hoppar upp en ton för varje bonus, alltid till samma sista ton, med ett sus i volten, och slår ner med en klang
    summa: kor((del, i = 0, n = 0) => {
      if (del === 'lyfter') { const f = [523, 659, 784, 1047, 1319][i] || 1319; tonP(0, f * .75, f, .16, 'triangle', .09, .006); metall(0, f * 2, .018, .25, [1, 2.76]); }
      if (del === 'snurrar') { brusP(0, .56, { typ: 'bandpass', f1: 380, f2: 3400, q: 1.6, vol: .15, a: .3 }); tonP(0, 220, 880, .54, 'triangle', .07, .3); tonP(.04, 331, 1319, .5, 'sine', .045, .3); }
      if (del === 'smalter') { tonP(0, 170, 55, .34, 'sine', .28, .003); brusP(0, .22, { typ: 'lowpass', f1: 2400, f2: 260, q: .7, vol: .16, a: .002 }); [523, 784, 1047, 1568].forEach((f, j) => { not(.01 + j * .035, f, .9, .07); metall(.02 + j * .035, f * 2, .018, .7, [1, 2.0, 2.76]); }); }
      if (del === 'hoppar') { const f = [659, 784, 880, 1047, 1319][Math.max(0, 5 - n + i)] || 1319, sista = i === n - 1; klick(0, 1400 + i * 250, .09); not(0, f, sista ? .7 : .2, sista ? .13 : .1); metall(0, f * 2, .04, sista ? .8 : .25, [1, 2.0, 2.76]); if (sista) { not(.03, f * 1.26, .7, .07); not(.06, f * 1.5, .8, .07); } }
      if (del === 'volt') brusP(0, .3, { typ: 'bandpass', f1: 500, f2: 2600, q: 1.3, vol: .13, a: .12 });
      // lappens utseende, nivå i (summabonus.js): ju finare desto högre ton. Siden och glitter tindrar, guld får en kvint och pärlemorn ett helt ackord med ett svep
      if (del === 'niva') {
        const f = [0, 587, 740, 988, 1319][i] || 1319; tonP(0, f * .5, f, .12, 'triangle', .13, .004); not(.02, f, .35 + i * .12, .1); metall(.02, f * 2, .03, .3 + i * .15, [1, 2.0, 2.76]);
        if (i < 3) for (let j = 0; j < 3 * i; j++) metall(.05 + j * .06, 2600 + r(0, 1500), .014, .22);
        if (i > 2) { not(.04, f * 1.5, .7, .07); tonP(0, 110, 52, .4, 'sine', .22, .004); }
        if (i > 3) { [1, 1.26, 1.5, 2].forEach((k, j) => not(.05 + j * .045, f * k, 1.1, .07)); brusP(0, .8, { typ: 'bandpass', f1: 700, f2: 6000, q: 1.2, vol: .12, a: .25 }); }
      }
      if (del === 'landar' && i > 1) { tonP(0, 150 - i * 12, 44, .3 + i * .06, 'sine', .1 + i * .05, .003); if (i > 2) [1047, 1319, 1568, 2093].slice(0, i).forEach((f, j) => { not(.04 + j * .05, f, 1, .07); metall(.05 + j * .05, f * 2, .02, .8, [1, 2.0, 2.76]); }); }
      if (del === 'landar') { klick(0, 1500, .1); tonP(0, 240, 120, .1, 'triangle', .16, .002); not(0, 1047, .5, .1); not(.05, 1319, .7, .09); metall(.03, 2637, .045, .9, [1, 2.0, 2.76, 5.4]); }
    }),
    // Behåll (0) och Sälj (1) faller ner på fångstkortet (valknappar.js): en liten träskylt som slår till, vatten eller mynt, och en ton uppåt
    skylt: kor(i => {
      klick(0, 900 + i * 260, .1); tonP(0, 300 + i * 60, 150, .09, 'triangle', .15, .002);
      if (i) metall(.02, 2500, .035, .3); else { bubbla(.03, 620, .05); bubbla(.09, 900, .035); }
      not(.01, i ? 1047 : 784, .35, .07);
    }),
    // fyrverkeri: visslande raket och en smäll med gnistor
    fyrverkeri: kor(() => {
      tonP(0, 900, 2400, 0.45, 'sine', 0.025, 0.05);
      brusP(0, 0.45, { typ: 'bandpass', f1: 1500, f2: 3500, q: 6, vol: 0.03, a: 0.1 });
      brusP(0.45, 0.5, { typ: 'lowpass', f1: 1800, f2: 150, q: 0.7, vol: 0.28, a: 0.002 });
      for (let i = 0; i < 10; i++) brusP(0.5 + r(0, 0.6), 0.02, { typ: 'highpass', f1: 5000, q: 0.5, vol: 0.04, a: 0.001 });
    }),
    // förväntan: trumvirvel som växer + stigande ton
    forvantan: kor(dur => {
      let t = 0;
      while (t < dur) {
        const k = t / dur;
        brusP(t, 0.07, { typ: 'bandpass', f1: 220, q: 1.2, vol: 0.05 + k * 0.2, a: 0.002 });
        tonP(t, 95, 80, 0.06, 'sine', 0.03 + k * 0.08);
        t += 0.045;
      }
      tonP(0, 180, 720, dur, 'triangle', 0.03, dur * 0.8);
      metall(dur, 1047, 0.12, 1.4, [1, 2.0, 2.76, 5.4]);    // cymbal-pling när det avslöjas
      brusP(dur, 1.2, { typ: 'highpass', f1: 6000, f2: 4000, q: 0.5, vol: 0.12, a: 0.003 });
    }),
    // fanfarer per nivå (samma melodier som förut, men med mjukare klang)
    niva: kor(n => {
      const skalor = [[523, 659], [523, 659, 784], [523, 659, 784, 1047], [587, 740, 880, 1175, 1480], [523, 659, 784, 1047, 1319, 1568],
        [392, 523, 659, 784, 1047, 1319, 1568, 2093], [523, 659, 784, 1047, 784, 1047, 1319, 1568, 2093, 2637]];
      const s = skalor[n], steg = n >= 5 ? 0.09 : 0.08;
      s.forEach((f, i) => not(i * steg, f, i === s.length - 1 ? 0.9 : 0.4, 0.13));
      if (n >= 5) s.forEach((f, i) => metall(0.8 + i * 0.05, f * 2, 0.03, 0.6, [1, 2.76, 5.4]));
    }),
    nyart: kor(() => {
      [392, 523, 659, 784].forEach((f, i) => not(i * 0.12, f, 0.5, 0.12));
      not(0.5, 1047, 1.2, 0.14); not(0.5, 1319, 1.2, 0.08);
      metall(0.5, 2093, 0.05, 1.2, [1, 2.76, 5.4]);
    }),
    // Kasta-knappen byter utseende (vanlig, guld, diamant eller ett kustområde): lågt och diskret, rikare ju finare plats
    plats: kor(n => {
      const v = 0.035;
      if (n === 'guld') {                                                                             // guld: liten klockslinga
        [523, 659, 784, 1047, 1319].forEach((f, i) => not(i * 0.07, f, 0.6, v));
        metall(0.32, 2093, v * 0.7, 0.9, [1, 2.76, 5.4]); metall(0.42, 2637, v * 0.5, 0.8, [1, 2.76, 5.4]); return;
      }
      if (n === 'diamant') {                                                                          // diamant: högt glitter
        [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => not(i * 0.06, f, 0.7, v));
        [0.3, 0.42, 0.55, 0.7].forEach((t, i) => metall(t, 2637 + i * 440, v * 0.6, 1, [1, 2.76, 5.4])); return;
      }
      if (window.Kuster && window.Kuster.SORTER[n]) {                                                 // kustområden: tre mjuka toner, i dur eller moll efter hur det ser ut där
        (['mork', 'djuphavs', 'spoklik', 'stormfodd', 'jatte', 'manfisk'].includes(n) ? [440, 523, 659] : [587, 740, 988]).forEach((f, i) => not(i * 0.08, f, 0.6, v)); return;
      }
      not(0, 523, 0.35, v); not(0.09, 659, 0.45, v * 0.8);                                            // vanlig: två mjuka toner
    }),
    // ny kombination
    nykombo: kor(() => { not(0, 1319, 0.4, 0.08); not(0.1, 1760, 0.6, 0.07); }),
    not: kor((f, t, dur, vol) => not(t || 0, f, dur || 0.4, vol || 0.1)),
    ton: kor((f, start, dur, typ, vol) => tonP(start, f, 0, dur, typ, vol, 0.015)),
    glid: kor((f1, f2, start, dur, typ, vol) => tonP(start, f1, f2, dur, typ, vol, 0.004)),
  };
  window.LJUD = LJUD;
})();
