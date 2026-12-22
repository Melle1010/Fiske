// ================= Vägsökning för båten =================
// window.Vagsok.hitta(fritt, bredd, hojd, start, mal, kant) ger en lista med punkter som båten kan följa
// från start till mal utan att gå på land. fritt(x, y) är avståndet till närmaste hinder (land, bojlinjen,
// spärrar m.m.) i världsenheter; allt som fritt räknar som hinder räknas alltså som land här.
// Om målet ligger på land (eller inte går att nå) blir målet den närmaste punkten i vattnet som går att nå.
(() => {
const CELL = 20;
let cache = null, falt = null;
window.addEventListener('spärrar-ändrade', () => { cache = bygge = null; });   // rutnätets ruta i världsenheter (samma som en pixel i kartan)

// Rutnätet som sökningen behöver: F = fritt avstånd i varje ruta, omr = vilket sammanhängande vattenområde rutan hör till
// (8 grannar, inte snett mellan två landrutor). Sparas, och byggs om när spärrarna ändras (händelsen 'spärrar-ändrade').
// Byggs lite i taget i bakgrunden (yield = paus), annars hackade spelet till vid första trycket på vattnet.
let bygge = null;
function* bygg(fritt, bredd, hojd, kant) {
  const GW = Math.ceil(bredd / CELL), GH = Math.ceil(hojd / CELL), N = GW * GH;
  const F = new Float32Array(N), omr = new Int32Array(N), ko = new Int32Array(N);
  for (let y = 0, i = 0; y < GH; y++) { for (let x = 0; x < GW; x++, i++) F[i] = fritt((x + .5) * CELL, (y + .5) * CELL); if (!(y & 7)) yield; }
  let id = 0, steg = 0; const antal = [0];   // antal rutor i varje vattenområde
  for (let s0 = 0; s0 < N; s0++) {
    if (omr[s0] || !(F[s0] >= kant)) continue;
    id++; let h = 0, t = 0; ko[t++] = s0; omr[s0] = id;
    while (h < t) {
      if (!(++steg & 4095)) yield;
      const i = ko[h++], x = i % GW, y = i / GW | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        const j = ny * GW + nx; if (omr[j] || !(F[j] >= kant)) continue;
        if (dx && dy && !(F[y * GW + nx] >= kant && F[ny * GW + x] >= kant)) continue;
        omr[j] = id; ko[t++] = j;
      }
    }
    antal[id] = t;
  }
  cache = { fritt, N, GW, GH, F, omr, antal };
}
// anropas varje bild av bat.js: bygger högst ms millisekunder i taget tills rutnätet är klart
function forbered(fritt, bredd, hojd, kant, ms) {
  if (cache) return;
  if (!bygge) bygge = bygg(fritt, bredd, hojd, kant);
  const t0 = performance.now();
  do { if (bygge.next().done) { bygge = null; return; } } while (performance.now() - t0 < ms);
}

function hitta(fritt, bredd, hojd, start, mal, kant) {
  const GW = Math.ceil(bredd / CELL), GH = Math.ceil(hojd / CELL), N = GW * GH;
  const cx = i => (i % GW + .5) * CELL, cy = i => ((i / GW | 0) + .5) * CELL;
  const cell = (x, y) => Math.max(0, Math.min(GH - 1, Math.floor(y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(x / CELL)));

  // 1. rutnätet (oftast redan klart, se forbered)
  if (!cache || cache.fritt !== fritt || cache.N !== N) {
    const b = bygge || bygg(fritt, bredd, hojd, kant); bygge = null;
    while (!b.next().done);
  }
  const F = cache.F;
  const ok = i => F[i] >= kant;

  // 2. startrutan: där båten är, annars närmaste farbara ruta
  let s = cell(start.x, start.y);
  if (!ok(s)) { s = narmast(GW, GH, s, ok); if (s < 0) return null; }

  // En liten ficka i en vik (några få rutor) hänger inte ihop med resten av vattnet i rutnätet. Ligger båten i en sådan
  // börjar vägen i det stora vattnet precis intill, annars skulle båten inte komma därifrån.
  if (cache.antal[cache.omr[s]] < 2000) {
    const i = narmast(GW, GH, s, j => cache.antal[cache.omr[j]] >= 2000), dx = i % GW - s % GW, dy = (i / GW | 0) - (s / GW | 0);
    if (i >= 0 && Math.hypot(dx, dy) * CELL < 260) s = i;
  }

  // 3. bara rutor i samma vattenområde som båten går att nå
  const O = cache.omr, hem = O[s], nas = i => O[i] === hem;

  // 4. målrutan: där man tryckte, eller närmaste ruta som går att nå
  let g = cell(mal.x, mal.y), exakt = fritt(mal.x, mal.y) >= kant;
  if (!nas(g)) { g = narmast(GW, GH, g, nas); exakt = false; if (g < 0) return null; }

  // 5. A*. Det kostar lite extra att åka nära land, så att båten håller sig mitt i åar och sund.
  // Fälten sparas mellan sökningarna (de är stora). Bara rutor som användes förra gången behöver nollställas.
  if (!falt || falt.N !== N) falt = { N, kost: new Float32Array(N).fill(Infinity), fran: new Int32Array(N).fill(-1), klar: new Uint8Array(N), rorda: [] };
  const { kost, fran, klar, rorda } = falt;
  for (const i of rorda) { kost[i] = Infinity; fran[i] = -1; klar[i] = 0; }
  rorda.length = 0; rorda.push(s);
  const gx = g % GW, gy = g / GW | 0;
  const hval = i => { const dx = Math.abs(i % GW - gx), dy = Math.abs((i / GW | 0) - gy); return (dx + dy - .5858 * Math.min(dx, dy)); };
  const straff = i => 1 + 1.2 * Math.max(0, 1 - (F[i] - kant) / 300);
  const hp = new Heap(); kost[s] = 0; hp.push(s, hval(s));
  while (hp.n) {
    const i = hp.pop(); if (klar[i]) continue; klar[i] = 1;
    if (i === g) break;
    const x = i % GW, y = i / GW | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const j = ny * GW + nx; if (!nas(j) || klar[j]) continue;
      if (dx && dy && !(nas(y * GW + nx) && nas(ny * GW + x))) continue;
      const k = kost[i] + (dx && dy ? 1.4142 : 1) * straff(j);
      if (k < kost[j]) { if (kost[j] === Infinity) rorda.push(j); kost[j] = k; fran[j] = i; hp.push(j, k + hval(j)); }
    }
  }
  if (!klar[g]) return null;
  const rutor = []; for (let i = g; i >= 0; i = fran[i]) rutor.push(i);
  rutor.reverse();

  // 6. räta ut vägen: hoppa över punkter så länge en rak linje håller sig ute på vattnet
  const pts = rutor.map(i => ({ x: cx(i), y: cy(i) }));
  pts[0] = { x: start.x, y: start.y };
  if (exakt) pts[pts.length - 1] = { x: mal.x, y: mal.y };
  const fri = (a, b) => {
    const l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(l / (CELL / 2));
    for (let k = 1; k < n; k++) { const f = k / n; if (fritt(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f) < kant - 2) return false; }
    return true;
  };
  const vag = []; let a = 0;
  while (a < pts.length - 1) {
    let b = a + 1;
    while (b + 1 < pts.length && fri(pts[a], pts[b + 1])) b++;
    vag.push(pts[b]); a = b;
  }
  return vag;
}

// närmaste ruta (räknat fågelvägen) där villkoret gäller, sökt i växande ringar
function narmast(GW, GH, i0, villkor) {
  const x0 = i0 % GW, y0 = i0 / GW | 0;
  let bast = -1, bd = Infinity;
  for (let r = 1; r < Math.max(GW, GH); r++) {
    if (r > Math.sqrt(bd) + 1) break;
    for (let y = y0 - r; y <= y0 + r; y++) {
      if (y < 0 || y >= GH) continue;
      const steg = (y === y0 - r || y === y0 + r) ? 1 : 2 * r;
      for (let x = x0 - r; x <= x0 + r; x += steg) {
        if (x < 0 || x >= GW) continue;
        const j = y * GW + x;
        if (villkor(j)) { const d = (x - x0) ** 2 + (y - y0) ** 2; if (d < bd) { bd = d; bast = j; } }
      }
    }
  }
  return bast;
}

// Går p att nå från hem? Ger null om båten kan ligga kvar vid p, annars den närmaste punkten som går att nå.
// Ger undefined tills rutnätet är klart (se forbered).
function nabar(hem, p) {
  if (!cache) return undefined;
  const { GW, GH, omr } = cache, ruta = q => Math.max(0, Math.min(GH - 1, Math.floor(q.y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(q.x / CELL)));
  const h = omr[ruta(hem)], i0 = ruta(p);
  if (!h || omr[i0] === h) return null;
  const i = narmast(GW, GH, i0, i => omr[i] === h), x = (i % GW + .5) * CELL, y = ((i / GW | 0) + .5) * CELL;
  return Math.hypot(x - p.x, y - p.y) < 3 * CELL ? null : { x, y };   // precis vid stranden är också bra
}

// ---------------- mjuk kurva ----------------
// kurva(fritt, start, pts, kant, { radie, mjuk }) gör om hittas punkter till en enda mjuk kurva som en riktig båt skulle åka:
// den börjar åt det håll båten pekar (start.h), tar ut svängarna i god tid och går aldrig närmare land än kant.
// Kurvan är som en böjlig stång: den vill vara rak och kort, men trycks ut från land. Går det inte att göra den så mjuk (trånga
// sund) görs den styvare bara just där. Går inget av det blir det hittas raka vägen, så det finns alltid en väg som fungerar.
// Ger { x, y, h, s, v, n, langd }: punkter tätt längs kurvan, riktning, sträcka från start och högsta fart där för svängens skull.
const VRID = 1.7;            // så snabbt (radianer per sekund) båten som mest svänger längs kurvan
const vrid = a => Math.atan2(Math.sin(a), Math.cos(a));

function jamnt(p, steg, minst) {              // dela upp en linje [[x, y], ...] i lika långa steg
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = s[s.length - 1], n = Math.max(minst, Math.ceil(L / steg)), ut = [];
  for (let k = 0, i = 1; k <= n; k++) {
    const d = L * k / n; while (i < p.length - 1 && s[i] < d) i++;
    const f = Math.min(1, (d - s[i - 1]) / (s[i] - s[i - 1] || 1));
    ut.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
  }
  return ut;
}
// båge med radien R från start (riktning start.h) åt sidan sida (1 eller -1) som sedan går rakt mot q. null om q ligger i svängen
function bage(start, q, R, sida) {
  const cx = start.x - Math.sin(start.h) * R * sida, cy = start.y + Math.cos(start.h) * R * sida;
  const d = Math.hypot(q[0] - cx, q[1] - cy); if (d < R * 1.02) return null;
  const a0 = start.h - sida * Math.PI / 2, a1 = Math.atan2(q[1] - cy, q[0] - cx) - sida * Math.acos(R / d);
  let sv = (a1 - a0) * sida; sv = ((sv % 6.28318) + 6.28318) % 6.28318; if (sv > 6.27) sv = 0;
  const ut = [], n = Math.max(1, Math.ceil(sv / .2));
  for (let k = 0; k <= n; k++) { const a = a0 + sida * sv * k / n; ut.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
  return { p: ut, langd: sv * R + Math.sqrt(d * d - R * R), fast: Math.max(0, sv - .5) * R };
}
// böj linjen p (jämna steg ds) till en mjuk stång. De q första punkterna och den sista ligger fast.
// styv[i] = svängarnas storlek vid punkt i, hall[i] = hur hårt punkt i hålls kvar där den är (0 = inte alls)
function boj(fritt, p, ds, q, styv, hall, avst) {
  const n = p.length, m = n - 1 - q; if (m < 1) return p;
  const rho = 1 / (260 * 260), A = new Float64Array(m), B = new Float64Array(m), C = new Float64Array(m);   // mittdiagonal och två bredvid
  const fx = new Float64Array(m), fy = new Float64Array(m);   // de fasta punkternas bidrag
  const lagg = (i, j, w) => {
    const a = i - q, b = j - q, fa = a < 0 || a >= m, fb = b < 0 || b >= m;
    if (fa) return;
    if (fb) { fx[a] -= w * p[j][0]; fy[a] -= w * p[j][1]; return; }
    if (a === b) A[a] += w; else if (b === a + 1) B[a] += w; else if (b === a + 2) C[a] += w;
  };
  const w1 = 1 / (ds * ds);
  for (let i = 1; i < n; i++) { lagg(i - 1, i - 1, w1); lagg(i, i, w1); lagg(i - 1, i, -w1); lagg(i, i - 1, -w1); }
  const K = [1, -2, 1];
  for (let i = 1; i < n - 1; i++) { const w = styv[i] * styv[i] * w1 * w1; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) lagg(i - 1 + a, i - 1 + b, w * K[a] * K[b]); }
  for (let i = 0; i < m; i++) { const w = hall[i + q]; A[i] += w; fx[i] += w * p[i + q][0]; fy[i] += w * p[i + q][1]; }
  // LDL-uppdelning av bandmatrisen (en gång), sedan går varje varv fort
  const d = new Float64Array(m), l1 = new Float64Array(m), l2 = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    let v = A[i] + rho; if (i > 0) v -= l1[i - 1] * l1[i - 1] * d[i - 1]; if (i > 1) v -= l2[i - 2] * l2[i - 2] * d[i - 2];
    d[i] = v; l1[i] = (B[i] - (i > 0 ? l1[i - 1] * l2[i - 1] * d[i - 1] : 0)) / v; l2[i] = C[i] / v;
  }
  const los = r => {
    for (let i = 0; i < m; i++) { if (i > 0) r[i] -= l1[i - 1] * r[i - 1]; if (i > 1) r[i] -= l2[i - 2] * r[i - 2]; }
    for (let i = 0; i < m; i++) r[i] /= d[i];
    for (let i = m - 1; i >= 0; i--) { if (i < m - 1) r[i] -= l1[i] * r[i + 1]; if (i < m - 2) r[i] -= l2[i] * r[i + 2]; }
  };
  const zx = new Float64Array(m), zy = new Float64Array(m), ux = new Float64Array(m), uy = new Float64Array(m), rx = new Float64Array(m), ry = new Float64Array(m);
  for (let i = 0; i < m; i++) { zx[i] = p[i + q][0]; zy[i] = p[i + q][1]; }
  for (let varv = 0; varv < 90; varv++) {
    for (let i = 0; i < m; i++) { rx[i] = fx[i] + rho * (zx[i] - ux[i]); ry[i] = fy[i] + rho * (zy[i] - uy[i]); }
    los(rx); los(ry);
    for (let i = 0; i < m; i++) {
      let x = rx[i] + ux[i], y = ry[i] + uy[i];
      for (let k = 0; k < 2; k++) {
        const f = fritt(x, y); if (f >= avst) break;
        const gx = (fritt(x + 20, y) - fritt(x - 20, y)) / 40, gy = (fritt(x, y + 20) - fritt(x, y - 20)) / 40, g = Math.max(.3, gx * gx + gy * gy);
        const st = Math.min(120, avst - f) / g; x += gx * st; y += gy * st;
      }
      ux[i] += rx[i] - x; uy[i] += ry[i] - y; zx[i] = x; zy[i] = y;
    }
  }
  const ut = p.slice(); for (let i = 0; i < m; i++) ut[i + q] = [rx[i], ry[i]];
  return ut;
}
// dubbelt så många punkter, på en mjuk kurva genom de gamla
function tatare(p) {
  const ut = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    ut.push(b, [(9 * (b[0] + c[0]) - a[0] - d[0]) / 16, (9 * (b[1] + c[1]) - a[1] - d[1]) / 16]);
  }
  ut.push(p[p.length - 1]); return ut;
}
function kurva(fritt, start, pts, kant, val) {
  const rak = [[start.x, start.y], ...pts.map(q => [q.x, q.y])], mal = rak[rak.length - 1];
  let rakL = 0; for (let i = 1; i < rak.length; i++) rakL += Math.hypot(rak[i][0] - rak[i - 1][0], rak[i][1] - rak[i - 1][1]);
  // båten får svänga lite närmare land alldeles i början, annars kommer den aldrig ut när den ligger med fören mot stranden
  const golv = (x, y, n) => { const d = Math.hypot(x - start.x, y - start.y); return kant - 12 - (d < 220 ? n * Math.min(1, (220 - d) / 60) : 0); };
  const fel = (p, n, slack = 0) => {                    // första punkten som ligger för nära land, eller -1
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
      for (let j = 1; j <= k; j++) { const x = a[0] + (b[0] - a[0]) * j / k, y = a[1] + (b[1] - a[1]) * j / k; if (fritt(x, y) < golv(x, y, n) - slack) return i; }
    }
    return -1;
  };
  // 1. hur båten vänder från sin riktning in på vägen: prova stora svängar först, sedan mindre, åt båda hållen
  const start0 = Math.min(0, fritt(start.x, start.y) - kant), forslag = [];
  for (const R of [val.radie, val.radie * .7, val.radie * .45, val.radie * .3, 45, 25]) for (const sida of [1, -1]) {
    // sikta på vägens första punkter: en punkt längre fram ger en finare sväng om det är fritt dit
    for (let j = 1; j < Math.min(4, rak.length); j++) {
      const b = bage(start, rak[j], R, sida); if (!b) continue;
      let L = b.langd; for (let i = j + 1; i < rak.length; i++) L += Math.hypot(rak[i][0] - rak[i - 1][0], rak[i][1] - rak[i - 1][1]);
      const n = Math.max(R < 80 ? 32 : 8, -start0 - 10), p = b.p.concat(rak.slice(j));
      forslag.push({ p, n, fast: b.fast, pris: L + (val.radie - R) * 8 * Math.min(1, rakL / 1200) });
    }
  }
  forslag.sort((a, b) => a.pris - b.pris);
  let bast = null, prov = 0; const t0 = performance.now();
  for (const f of forslag) {
    // går bågen lite för nära land kan kurvan ofta böjas ut därifrån, så den får några försök den också
    const nara = fel(f.p, f.n) >= 0, sen = performance.now() - t0; if (nara && sen > 25) continue;   // långsam telefon: leta inte för länge
    if (prov && sen > 60) break;
    if (nara && fel(f.p, f.n, 90) >= 0) continue;
    // 2. böj ut hela vägen till en mjuk kurva
    let L = 0; for (let i = 1; i < f.p.length; i++) L += Math.hypot(f.p[i][0] - f.p[i - 1][0], f.p[i][1] - f.p[i - 1][1]);
    const p0 = jamnt(f.p, Math.max(28, L / 420), 12), n = p0.length, ds = L / (n - 1);
    let q = 2; while (q < n - 4 && q * ds < f.fast) q++;   // en stor vändning görs med jämn radie, bara slutet av den mjukas ut
    if (q === 2) p0[1] = [start.x + Math.cos(start.h) * ds, start.y + Math.sin(start.h) * ds];
    const styv = new Float64Array(n).fill(Math.min(val.mjuk, L / 3)), hall = new Float64Array(n), fl = new Uint8Array(n);
    for (let forsok = 0; forsok < (nara ? 3 : 8); forsok++) {
      const p = tatare(boj(fritt, p0, ds, q, styv, hall, kant + (forsok < 3 ? 14 : 2)));
      if (fel(p, f.n) < 0) { bast = p; break; }
      // för nära land: styvare just där det blev fel, och efter några försök hålls den nära den raka vägen där
      fl.fill(0);
      for (let k = 1; k < p.length; k++) {
        const x = (p[k][0] + p[k - 1][0]) / 2, y = (p[k][1] + p[k - 1][1]) / 2;
        if (fritt(x, y) >= golv(x, y, f.n) && fritt(p[k][0], p[k][1]) >= golv(p[k][0], p[k][1], f.n)) continue;
        const c = k >> 1; for (let j = Math.max(0, c - 10); j <= Math.min(n - 1, c + 10); j++) fl[j] = 1;
      }
      for (let j = 0; j < n; j++) if (fl[j]) { styv[j] *= .45; if (forsok > 1) hall[j] = Math.max(1e-5, hall[j] * 6); }
    }
    if (bast) break;
    if (!prov && !nara) prov = f.p;                    // bågen och de raka linjerna går i alla fall bra
  }
  const niva = bast ? 0 : prov ? 1 : 2;
  const p = bast || jamnt(prov || rak, 14, 4), n = p.length;
  // 3. riktning, sträcka och högsta fart i varje punkt
  const ut = { n, x: new Float64Array(n), y: new Float64Array(n), h: new Float64Array(n), s: new Float64Array(n), v: new Float64Array(n), langd: 0, niva };
  for (let i = 0; i < n; i++) { ut.x[i] = p[i][0]; ut.y[i] = p[i][1]; if (i) ut.s[i] = ut.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); }
  ut.langd = ut.s[n - 1];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); ut.h[i] = Math.atan2(ut.y[b] - ut.y[a], ut.x[b] - ut.x[a]); }
  if (niva < 2) ut.h[0] = start.h;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), kr = Math.abs(vrid(ut.h[b] - ut.h[a])) / Math.max(1, ut.s[b] - ut.s[a]);
    ut.v[i] = Math.max(35, VRID / Math.max(1e-5, kr));
  }
  for (let i = n - 2; i >= 0; i--) ut.v[i] = Math.min(ut.v[i], Math.sqrt(ut.v[i + 1] ** 2 + 2 * 420 * (ut.s[i + 1] - ut.s[i])));   // sakta in i tid
  return ut;
}

// enkel binär min-heap (ruta, prioritet)
class Heap {
  constructor() { this.i = []; this.p = []; this.n = 0; }
  push(i, p) {
    let k = this.n++; this.i[k] = i; this.p[k] = p;
    while (k) { const f = (k - 1) >> 1; if (this.p[f] <= p) break; this.i[k] = this.i[f]; this.p[k] = this.p[f]; k = f; }
    this.i[k] = i; this.p[k] = p;
  }
  pop() {
    const top = this.i[0], li = this.i[--this.n], lp = this.p[this.n];
    let k = 0;
    while (true) {
      let c = 2 * k + 1; if (c >= this.n) break;
      if (c + 1 < this.n && this.p[c + 1] < this.p[c]) c++;
      if (this.p[c] >= lp) break;
      this.i[k] = this.i[c]; this.p[k] = this.p[c]; k = c;
    }
    this.i[k] = li; this.p[k] = lp;
    return top;
  }
}

window.Vagsok = { hitta, kurva, nabar, forbered, glom: () => { cache = bygge = null; } };
})();
