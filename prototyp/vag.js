// ================= Vägsökning för båten =================
// window.Vagsok.hitta(fritt, bredd, hojd, start, mal, kant) ger en lista med punkter som båten kan följa
// från start till mal utan att gå på land. fritt(x, y) är avståndet till närmaste hinder (land, bojlinjen,
// spärrar m.m.) i världsenheter; allt som fritt räknar som hinder räknas alltså som land här.
// Om målet ligger på land (eller inte går att nå) blir målet den närmaste punkten i vattnet som går att nå.
(() => {
const CELL = 20;
let cache = null;
window.addEventListener('spärrar-ändrade', () => { cache = null; });   // rutnätets ruta i världsenheter (samma som en pixel i kartan)

function hitta(fritt, bredd, hojd, start, mal, kant) {
  const GW = Math.ceil(bredd / CELL), GH = Math.ceil(hojd / CELL), N = GW * GH;
  const cx = i => (i % GW + .5) * CELL, cy = i => ((i / GW | 0) + .5) * CELL;
  const cell = (x, y) => Math.max(0, Math.min(GH - 1, Math.floor(y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(x / CELL)));

  // 1. fritt avstånd i varje ruta. Sparas, och byggs om när spärrarna ändras (händelsen 'spärrar-ändrade').
  if (!cache || cache.fritt !== fritt || cache.N !== N) {
    const F = new Float32Array(N);
    for (let i = 0; i < N; i++) F[i] = fritt(cx(i), cy(i));
    cache = { fritt, N, F };
  }
  const F = cache.F;
  const ok = i => F[i] >= kant;

  // 2. startrutan: där båten är, annars närmaste farbara ruta
  let s = cell(start.x, start.y);
  if (!ok(s)) { s = narmast(s, ok); if (s < 0) return null; }

  // 3. sammanhängande vattenområden (8 grannar, inte snett mellan två landrutor); sparas också
  if (!cache.omr) {
    const omr = new Int32Array(N), ko = new Int32Array(N); let id = 0;
    for (let s0 = 0; s0 < N; s0++) {
      if (omr[s0] || !ok(s0)) continue;
      id++; let h = 0, t = 0; ko[t++] = s0; omr[s0] = id;
      while (h < t) {
        const i = ko[h++], x = i % GW, y = i / GW | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
          const j = ny * GW + nx; if (omr[j] || !ok(j)) continue;
          if (dx && dy && !(ok(y * GW + nx) && ok(ny * GW + x))) continue;
          omr[j] = id; ko[t++] = j;
        }
      }
    }
    cache.omr = omr;
  }
  const O = cache.omr, hem = O[s], nas = i => O[i] === hem;

  // 4. målrutan: där man tryckte, eller närmaste ruta som går att nå
  let g = cell(mal.x, mal.y), exakt = true;
  if (!nas(g)) { g = narmast(g, nas); exakt = false; if (g < 0) return null; }

  // 5. A*. Det kostar lite extra att åka nära land, så att båten håller sig mitt i åar och sund.
  const kost = new Float32Array(N).fill(Infinity), fran = new Int32Array(N).fill(-1), klar = new Uint8Array(N);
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
      if (k < kost[j]) { kost[j] = k; fran[j] = i; hp.push(j, k + hval(j)); }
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
    for (let k = 1; k < n; k++) { const f = k / n; if (fritt(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f) < kant + 10) return false; }
    return true;
  };
  const vag = []; let a = 0;
  while (a < pts.length - 1) {
    let b = a + 1;
    while (b + 1 < pts.length && fri(pts[a], pts[b + 1])) b++;
    vag.push(pts[b]); a = b;
  }
  return vag;

  // närmaste ruta (räknat fågelvägen) där villkoret gäller, sökt i växande ringar
  function narmast(i0, villkor) {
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

window.Vagsok = { hitta, glom: () => { cache = null; } };
})();
