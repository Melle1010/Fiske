// ================= SCHEMAT: när eventen och bossarna kommer av sig själva =================
// Allt lottas, men lotten räknas ut ur klockan. Därför får alla spelare samma event och bossar samtidigt utan att spelet frågar servern.
// Filen är en exakt kopia av server/src/schema.js (test/live.js kollar det): servern behöver bossarna till bottarna och allt till dashboarden.
// Ändra här, kopiera dit, och lägg ut servern samtidigt som spelet.
//
// EVENT: varje halvtimme dras en lott. Oftast blir det inget eller ett event, ibland två eller tre samtidigt. Det blir aldrig tomt två
// gånger i rad. När det börjar, hur länge det varar och hur starkt det är lottas också. Ungefär varannan dag kommer en Fiskefest med fem.
// BOSSAR: en lott i timmen. Nästan alltid kommer en boss, och var tionde gång två i olika sjöar.
// Bara sorterna i EVENT.sorter och EVENT.paket kan komma av sig själva. De negativa eventen är aldrig med (Melvin 2026-12-23): dem startar bara han.
//
//   event(t)          passet som t ligger i: { start, slut, paket, fest, event: [{ typ, procent }], reserv: [samma] }. Tom lista = inget den här gången
//   bossar(t, lista)  bossarna i passet som t ligger i. lista = världens bossar: [{ id, omraden }]
//   bonus(fro)        det som en fångad boss lämnar efter sig: { minuter, event: [att välja bland, i ordning] } eller null
(() => {
const MIN = 6e4, EVENT = {
  pass: 30, minuter: [8, 20],              // minuter: ett pass, och hur länge eventen varar (kortast, längst)
  antal: [.40, .41, .15, .04],             // chansen att det blir inget, ett, två eller tre
  parat: .6,                               // så ofta är två event ett färdigt paket, annars två vilka som helst
  // vikt = hur ofta sorten kommer jämfört med de andra. styrka = [svagast, starkast, steg] i procent. Oftast blir det närmare det svaga.
  // ensam = kommer aldrig tillsammans med något annat, och varar alltid precis så många minuter
  sorter: {
    extratur: { vikt: 3, styrka: [30, 150, 10] }, napp: { vikt: 3, styrka: [30, 120, 10] }, flerfisk: { vikt: 3, styrka: [50, 200, 50] },
    fiskpris: { vikt: 3, styrka: [20, 150, 10] }, lyckopris: { vikt: 3, styrka: [10, 25, 5] }, guldrush: { vikt: 3 },
    autofiske: { vikt: 4, ensam: 5 },      // (Melvin 2026-12-24: bara fem minuter)
    storfisk: { vikt: 2, styrka: [60, 300, 20] }, varianter: { vikt: 2, styrka: [60, 300, 20] }, nyaarter: { vikt: 2, styrka: [100, 500, 50] },
    sagofiske: { vikt: 2, styrka: [200, 900, 100] }, stjarnfall: { vikt: 1, styrka: [500, 3000, 100] },
    merxp: { vikt: 2, styrka: [50, 300, 10] }, akvarium: { vikt: 2, styrka: [50, 300, 10] }, medvind: { vikt: 1, styrka: [30, 100, 10] },
    allrea: { vikt: 2, styrka: [10, 40, 5], rea: true }, batrea: { vikt: 1, styrka: [15, 50, 5], rea: true }, sporea: { vikt: 1, styrka: [15, 50, 5], rea: true },
    betesrea: { vikt: 1, styrka: [15, 50, 5], rea: true }, kortrea: { vikt: 1, styrka: [15, 50, 5], rea: true },
    regn: { vikt: 0 },                     // bara i paket, vanliga skurar kommer ändå (vader.js)
  },
  // event som passar ihop. Namnet står på korten
  paket: {
    Skattjakt: ['guldrush', 'fiskpris'], Skyfall: ['regn', 'extratur'], Snabbfiske: ['napp', 'flerfisk'], Rekordjakt: ['storfisk', 'merxp'],
    Samlarstund: ['nyaarter', 'varianter'], Sagostund: ['sagofiske', 'stjarnfall'], Marknad: ['allrea', 'lyckopris'], Långtur: ['medvind', 'guldrush'],
  },
  // veckan delas i lika många delar som det blir fester, och i varje del kommer en på en slumpad halvtimme mellan de här klockslagen (UTC, så 8–21 på
  // vintern och 9–22 på sommaren i Sverige). En ren lott kunde ge tio dagar utan, eller bara fester på natten
  fest: { namn: 'Fiskefest', perVecka: 4, timmar: [7, 20], antal: 5, sorter: ['extratur', 'napp', 'flerfisk', 'fiskpris', 'guldrush', 'storfisk', 'varianter', 'merxp', 'lyckopris'] },
};
const BOSS = {
  pass: 60, minuter: [30, 40],
  ingen: .1, dubbel: .1,                   // chansen att det inte kommer någon (aldrig två gånger i rad), och att det kommer två
  nivaer: [.6, .3, .1],                    // nivå 1, 2 och 3
  bonus: { chans: .25, minuter: 5, sorter: ['extratur', 'napp', 'flerfisk', 'fiskpris', 'lyckopris', 'storfisk', 'varianter', 'merxp'] },
};

// slumptal 0–1 som alltid blir desamma för samma text
function hash(text) {
  let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0;
}
function slumpare(fro) { let a = hash(fro); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const heltal = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function blanda(lista, r) { const L = [...lista]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
// fest = den starka halvan
function styrka(typ, r, fest) {
  const S = EVENT.sorter[typ].styrka, x = r() ** 2; if (!S) return 100;
  return S[0] + Math.round((S[1] - S[0]) * (fest ? .5 + x / 2 : x) / S[2]) * S[2];
}
const krockar = (a, b) => a === b || !!EVENT.sorter[a].rea && !!EVENT.sorter[b].rea;

// Passen räknas ut en vecka i taget, i ordning, eftersom det som kommer beror på vad som kom nyss. De senaste veckorna sparas.
const PER_VECKA = 7 * 24 * 60;
function veckovis(regler, rakna) {
  const antal = PER_VECKA / regler.pass, minne = new Map();
  return (t, ...mer) => {
    const nr = Math.floor(t / (regler.pass * MIN)), v = Math.floor(nr / antal), nyckel = v + '/' + JSON.stringify(mer);
    if (!minne.has(nyckel)) { if (minne.size > 12) minne.clear(); minne.set(nyckel, rakna(v, antal, i => (v * antal + i) * regler.pass * MIN, ...mer)); }
    return minne.get(nyckel)[nr - v * antal];
  };
}
// när i passet: en slumpad längd och en slumpad start, så att allt ryms i passet
function tid(regler, r, start, minst = 0, precis = 0) { const m = precis || Math.max(minst, heltal(r, ...regler.minuter)), fran = start + heltal(r, 0, regler.pass - m) * MIN; return { start: fran, slut: fran + m * MIN }; }

const event = veckovis(EVENT, (v, antal, start) => {
  const r = slumpare('event' + v), ALLA = Object.keys(EVENT.sorter), PAKET = Object.keys(EVENT.paket), pass = [];
  let lek = [], paketlek = [], forra = [], tom = false;
  const F = EVENT.fest, rf = slumpare('fest' + v), fester = new Set(Array.from({ length: F.perVecka }, (_, del) => {
    const kan = []; for (let i = Math.ceil(del * antal / F.perVecka); i < (del + 1) * antal / F.perVecka; i++) { const h = new Date(start(i)).getUTCHours(); if (h >= F.timmar[0] && h < F.timmar[1]) kan.push(i); }
    return kan[Math.floor(rf() * kan.length)];
  }));
  // sorterna dras som ur en kortlek, så att alla kommer. Aldrig en som kom förra gången eller som krockar med en som redan är dragen. En som ska vara
  // ensam ligger kvar i leken tills det bara blir ett event
  const dra = (tagna, n) => {
    for (;;) { const i = lek.findIndex(typ => !(n > 1 && EVENT.sorter[typ].ensam) && ![...tagna, ...forra].some(x => krockar(typ, x))); if (i >= 0) return lek.splice(i, 1)[0]; lek.push(...blanda(ALLA.flatMap(typ => Array(EVENT.sorter[typ].vikt).fill(typ)), r)); }
  };
  const draPaket = () => {
    for (let varv = 0; varv < 2; varv++) { const i = paketlek.findIndex(p => !EVENT.paket[p].some(typ => forra.includes(typ))); if (i >= 0) return paketlek.splice(i, 1)[0]; paketlek.push(...blanda(PAKET, r)); }
    return paketlek.shift();
  };
  for (let i = 0; i < antal; i++) {
    let x = r(), n = 0; if (tom || i === antal - 1) x = EVENT.antal[0] + x * (1 - EVENT.antal[0]);      // inte tomt igen, och aldrig sist i veckan, för nästa vecka vet inte det
    while (n < EVENT.antal.length - 1 && x >= EVENT.antal[n]) x -= EVENT.antal[n++];
    const fest = fester.has(i); if (fest) n = F.antal; tom = !n; let paket = '', L = [];
    if (fest) { paket = F.namn; L = blanda(F.sorter, r).slice(0, F.antal); }
    else { if (n > 2 || n === 2 && r() < EVENT.parat) { paket = draPaket(); L = [...EVENT.paket[paket]]; } while (L.length < n) L.push(dra(L, n)); }
    // reserv = det som kommer i stället för den som inte har nytta av ett av eventen (rea på båtar när man har alla)
    pass.push({ ...tid(EVENT, r, start(i), fest ? 20 : n > 1 ? 12 : 0, n === 1 && EVENT.sorter[L[0]].ensam), paket, fest, event: L.map(typ => ({ typ, procent: styrka(typ, r, fest) })), reserv: blanda(ALLA.filter(typ => EVENT.sorter[typ].vikt > 1 && !EVENT.sorter[typ].ensam && !L.includes(typ)), r).map(typ => ({ typ, procent: styrka(typ, r) })) });
    if (n) forra = L;
  }
  return pass;
});

const bossar = veckovis(BOSS, (v, antal, start, lista) => {
  const r = slumpare('boss' + v), pass = []; let forra = [], tom = false;
  const dra = (L, tagna, helst = []) => {      // aldrig en av de tagna, och helst ingen av de andra heller (om det finns så många att välja på)
    const fria = L.filter(x => !tagna.includes(x)), nya = fria.filter(x => !helst.includes(x)), val = nya.length ? nya : fria.length ? fria : L; return val[Math.floor(r() * val.length)];
  };
  for (let i = 0; i < antal; i++) {
    const x = r(), t = tid(BOSS, r, start(i)), dubbel = r() < BOSS.dubbel, slumptal = [r(), r()]; tom = !tom && i < antal - 1 && x < BOSS.ingen;
    const rader = []; if (!tom && lista.length) for (let k = 0; k < (dubbel && lista.length > 1 ? 2 : 1); k++) {
      const forsta = rader[0], kan = lista.filter(b => !forsta || b.omraden.some(o => o !== forsta.omrade)).map(b => b.id); if (!kan.length) break;      // den andra i en annan sjö
      const id = dra(kan, forsta ? [forsta.boss] : [], forra), b = lista.find(b => b.id === id), y = slumptal[k];
      const omrade = dra(b.omraden, forsta ? [forsta.omrade] : []), rad = { boss: b.id, niva: y < BOSS.nivaer[0] ? 1 : y < BOSS.nivaer[0] + BOSS.nivaer[1] ? 2 : 3, omrade, ...t, fro: b.id + new Date(t.start).toISOString() };
      rader.push(forsta ? { ...rad, par: { fro: forsta.fro, omrade: forsta.omrade } } : rad);      // par = den andra bossen, så att de aldrig hamnar på samma ställe
    }
    if (rader.length) forra = rader.map(b => b.boss);
    pass.push(rader);
  }
  return pass;
});

// fro = bossen och spelaren, så att det inte går att ladda om spelet och få ett nytt svar
function bonus(fro) { const B = BOSS.bonus, r = slumpare('bonus' + fro); return r() < B.chans ? { minuter: B.minuter, event: blanda(B.sorter, r).map(typ => ({ typ, procent: styrka(typ, r) })) } : null; }

(typeof window === 'undefined' ? globalThis : window).SCHEMA = { EVENT, BOSS, hash, slumpare, blanda, event, bossar, bonus };
})();
