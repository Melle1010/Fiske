// ================= FISKESPÖNA I 3D =================
// En modell per spö i butiken (utrustning.js): handtag, rulle, klinga, öglor och lina. Samma modell syns i 3D-vyn (pov3d.js), på
// bilderna i butiken (img/spon/<id>.webp) och uppifrån i båten (img/gubbe/spo/). Bilderna tas av spon/bilder.cjs: kör det
// när något här har ändrats.
// Ett spö är en enda form och ett enda material, så det ritas i ett svep. Det byggs rakt en gång, och grafikkortet böjer det längs
// en kurva i varje bild. Måtten är i meter: x åt höger, y uppåt och s längs spöet från knoppen till toppen.
// De andra världarnas spön ligger i varldar/<id>/spon.js, som laddas före den här filen och får delarna härifrån (DELAR, långt ner).
(() => {
const LANG = 2.85;                          // spöets längd
const PI2 = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- ytor: färg (0–1), metall, blankhet och mönster ----------
// mönster: 0 slätt, 1 kork, 2 bambu, 3 kolfiberväv, 4 skumgummi, 5 lindad tråd, 6 lindat snöre, 7 räfflat gummi, 8 gänga, 9 lina på spole,
// 10 pärlemor som skiftar färg, 11 graverad metall, 12 blixtar, 13 lina på haspelrulle
const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255);
const yta = (h, metall = 0, blank = .4, typ = 0) => ({ f: typeof h === 'number' ? rgb(h) : h, m: metall, b: blank, t: typ });
const KORK = yta(0xc99a66, 0, .12, 1), BURL = yta(0x7d4f2c, 0, .25, 1), EVA = yta(0x34373e, 0, .08, 4), GUMMI = yta(0x292b30, 0, .15, 7);
const STAL = yta(0xd3d9df, 1, .85), MORK = yta(0x4a4f57, 1, .7), SVART = yta(0x17191d, .25, .8), GULD = yta(0xf2b735, 1, .88), MASSING = yta(0xc99a45, 1, .7);
const LINA = yta(0xe9ecd9, 0, .35, 9);

// ---------- formbyggaren ----------
// Allt är svarvat: en profil av punkter [t, radie] runt en axel. Ringar, stag, plattor och kulor är samma sak med olika profil och tvärsnitt.
function Form() {
  const P = [], N = [], A = [], F = [], M = [], ko = [], svarv = (...a) => { ko.push([svarva, a]); };      // delarna ställs i kö och svarvas lite i taget (geo)
  // o: var axeln börjar, d: åt vilket håll, u: ungefär åt vilket håll tvärsnittets andra led pekar. kx/ky plattar till tvärsnittet, horn > 2 gör det kantigt.
  // ank: vilken plats på spöet delen sitter fast i (utelämnas den följer varje punkt spöets böj). del: 1 = vevas, 2 = snurrar runt spolen, 3 = klinga
  function svarva(prof, y, { o = [0, 0, 0], d = [0, 0, 1], u = [0, 1, 0], kx = 1, ky = 1, horn = 2, seg = 12, ank = null, del = 0 } = {}) {
    const dl = Math.hypot(...d), D = d.map(v => v / dl);
    let e1 = [u[1] * D[2] - u[2] * D[1], u[2] * D[0] - u[0] * D[2], u[0] * D[1] - u[1] * D[0]]; const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1);
    const e2 = [D[1] * e1[2] - D[2] * e1[1], D[2] * e1[0] - D[0] * e1[2], D[0] * e1[1] - D[1] * e1[0]];
    const runt = []; for (let k = 0; k <= seg; k++) {
      const a = k / seg * PI2 + (horn > 2 ? Math.PI / seg : 0), c = Math.cos(a), s = Math.sin(a), g = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / horn), q = v => Math.sign(v) * Math.pow(Math.abs(v), 2 - 2 / horn);
      runt.push([g(c), g(s), q(c), q(s)]);
    }
    const band = prof.length - 1, bn = [];
    for (let i = 0; i < band; i++) { const dt = prof[i + 1][0] - prof[i][0], dr = prof[i + 1][1] - prof[i][1], l = Math.hypot(dt, dr) || 1; bn.push([dt / l, -dr / l]); }   // [utåt, längs axeln]
    const hor = (i, j) => { const a = bn[i], b = bn[j]; if (!b || a[0] * b[0] + a[1] * b[1] < .6) return a; const x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };   // mjuk övergång om vinkeln är liten
    const punkt = (i, n, k) => {
      const q = prof[i], t = q[0], r = q[1], Y = q[2] && typeof q[2] === 'object' ? q[2] : y, u = runt[k], x = u[0] * r * kx, w = u[1] * r * ky, z = o[2] + e1[2] * x + e2[2] * w + D[2] * t, fast = ank === null ? z : ank;
      let a = n[0] * u[2] / kx, b = n[0] * u[3] / ky; const l = Math.sqrt(a * a + b * b + n[1] * n[1]) || 1, c = n[1] / l; a /= l; b /= l;
      P.push(o[0] + e1[0] * x + e2[0] * w + D[0] * t, o[1] + e1[1] * x + e2[1] * w + D[1] * t, z - fast); A.push(fast);
      N.push(e1[0] * a + e2[0] * b + D[0] * c, e1[1] * a + e2[1] * b + D[1] * c, e1[2] * a + e2[2] * b + D[2] * c); F.push(Y.f[0], Y.f[1], Y.f[2]); M.push(Y.m, Y.b, Y.t, del);
    };
    for (let i = 0; i < band; i++) {
      if (prof[i][0] === prof[i + 1][0] && prof[i][1] === prof[i + 1][1]) continue;
      const n0 = hor(i, i - 1), n1 = hor(i, i + 1);
      for (let k = 0; k < seg; k++) { punkt(i, n0, k); punkt(i, n0, k + 1); punkt(i + 1, n1, k); punkt(i, n0, k + 1); punkt(i + 1, n1, k + 1); punkt(i + 1, n1, k); }
    }
  }
  // ---- det som inte går att svarva: krokiga rör och tunna blad (används av de andra världarnas spön) ----
  // rutnätet hörn för hörn: p[rad][kolumn] = [plats, normal, yta]
  function rutnat(p, ank, del) {
    const h = ([q, n, Y]) => { const fast = ank === null ? q[2] : ank; P.push(q[0], q[1], q[2] - fast); A.push(fast); N.push(...n); F.push(Y.f[0], Y.f[1], Y.f[2]); M.push(Y.m, Y.b, Y.t, del); };
    for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < p[0].length - 1; k++) { const a = p[i][k], b = p[i][k + 1], c = p[i + 1][k], d = p[i + 1][k + 1]; h(a); h(b); h(c); h(b); h(d); h(c); }
  }
  // rör genom punkterna p. r och y får vara funktioner av hur långt man har kommit (0–1), y även av varvet (0–1)
  function roret(p, r, y, { seg = 8, ank = null, del = 0 } = {}) {
    const n = p.length - 1, R = typeof r === 'function' ? r : () => r, Y = typeof y === 'function' ? y : () => y, rad = []; let e = null;
    for (let i = 0; i <= n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], t = b.map((v, c) => v - a[c]), l = Math.hypot(...t) || 1e-9, T = t.map(v => v / l), r0 = R(i / n), lut = (R(Math.min(1, (i + 1) / n)) - R(Math.max(0, (i - 1) / n))) / l;
      if (!e) e = Math.abs(T[1]) > .9 ? [0, 0, 1] : [0, 1, 0];
      const g = e[0] * T[0] + e[1] * T[1] + e[2] * T[2]; e = e.map((v, c) => v - g * T[c]); const le = Math.hypot(...e) || 1; e = e.map(v => v / le);
      const f = [T[1] * e[2] - T[2] * e[1], T[2] * e[0] - T[0] * e[2], T[0] * e[1] - T[1] * e[0]], kant = i === 0 || i === n ? .4 : 1, w = Math.hypot(1, lut);
      rad.push(Array.from({ length: seg + 1 }, (_, k) => { const v = k / seg * PI2, c = Math.cos(v), s = Math.sin(v), d = e.map((q, j) => q * c + f[j] * s); return [p[i].map((q, j) => q + d[j] * r0 * kant), d.map((q, j) => (q - T[j] * lut) / w), Y(i / n, k / seg)]; }));
    }
    rutnat(rad, ank, del);
  }
  // tunt blad: börjar i o och växer åt d, med ovansidan åt u. form(t) = halva bredden, boj = hur mycket det hänger, vik = hur mycket kanterna viks upp. y(t, q): q går från −1 till 1 tvärs över
  function bladet(o, d, u, L, form, y, { boj = 0, vik = 0, n = 8, k = 2, ank = null, del = 0, vrid = 0 } = {}) {
    const nm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = nm(d), S0 = nm(X(D, u)), U0 = X(S0, D), Y = typeof y === 'function' ? y : () => y;
    const plats = (i, j) => { const t = i / n, q = j / k * 2 - 1, v = vrid * t, S = S0.map((x, c) => x * Math.cos(v) + U0[c] * Math.sin(v)), U = U0.map((x, c) => x * Math.cos(v) - S0[c] * Math.sin(v)), b = form(klamp(t, 0, 1)) * q, h = -boj * t * t * L + vik * Math.abs(b); return o.map((x, c) => x + D[c] * t * L * (1 - Math.abs(boj) * t * .25) + S[c] * b + U[c] * h); };
    for (const sida of [1, -1]) {
      const rad = []; for (let i = 0; i <= n; i++) rad.push(Array.from({ length: k + 1 }, (_, j) => {
        const p = plats(i, j), e = 1e-3, a = plats(i + e, j), b = plats(i - e, j), f = form(i / n) < 1e-6 ? Math.min(Math.max(i, .2), n - .2) : i, c1 = plats(f, j + (j === k ? 0 : e)), c2 = plats(f, j - (j === 0 ? 0 : e)), nn = nm(X(a.map((v, c) => (v - b[c]) * 1e4), c1.map((v, c) => (v - c2[c]) * 1e4)));
        return [p.map((v, c) => v + nn[c] * sida * 1e-4), nn.map(v => v * sida), Y(i / n, j / k * 2 - 1)];
      }));
      rutnat(rad, ank, del);
    }
  }
  const ror = (...a) => { ko.push([roret, a]); }, blad = (...a) => { ko.push([bladet, a]); };
  const stag = (a, b, r0, r1, y, o = {}) => { const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), e = Math.min(r0, L / 3), f = Math.min(r1, L / 3); svarv([[0, 0], [e * .3, r0 * .75], [e, r0], [L - f, r1], [L - f * .3, r1 * .75], [L, 0]], y, { o: a, d, seg: 8, u: Math.abs(d[1]) > L * .9 ? [0, 0, 1] : [0, 1, 0], ...o }); };
  const ring = (c, d, R, r, y, o = {}) => { const n = o.n || 6; svarv(Array.from({ length: n + 1 }, (_, i) => [-Math.sin(i / n * PI2) * r, R + Math.cos(i / n * PI2) * r]).reverse(), y, { o: c, d, seg: o.seg || 16, u: Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0], ...o }); };
  const klot = (c, r, y, o = {}) => { const n = o.n || 8; svarv(Array.from({ length: n + 1 }, (_, i) => [-Math.cos(i / n * Math.PI) * r * (o.kz || 1), Math.sin(i / n * Math.PI) * r]), y, { o: c, ...o }); };
  const trad = (p, r, y, o = {}) => { for (let i = 1; i < p.length; i++) { const d = p[i].map((v, c) => v - p[i - 1][c]), L = Math.hypot(...d); svarv([[-r * .25, r], [L + r * .25, r]], y, { o: p[i - 1], d, seg: 7, u: Math.abs(d[1]) > L * .9 ? [0, 0, 1] : [0, 1, 0], ...o }); } };
  // färdig form, några delar i taget så att spelet inte hackar. Hörnen läggs så att utsidan syns (koordinaterna är spegelvända jämfört med världen)
  function* geo(THREE) {
    for (const [gor, a] of ko) { gor(...a); yield; }
    const LISTOR = [[P, 3], [N, 3], [F, 3], [M, 4], [A, 1]];
    for (let i = 0; i < P.length; i += 9) {
      if (i % 9000 === 0) yield;
      const j = i / 3, z = k => P[i + k * 3 + 2] + A[j + k], ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = z(1) - z(0), bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = z(2) - z(0);
      const n = (ay * bz - az * by) * (N[i] + N[i + 3] + N[i + 6]) + (az * bx - ax * bz) * (N[i + 1] + N[i + 4] + N[i + 7]) + (ax * by - ay * bx) * (N[i + 2] + N[i + 5] + N[i + 8]);
      if (n > 0) for (let l = 0; l < 5; l++) { const [L, s] = LISTOR[l]; for (let c = 0; c < s; c++) { const a = (j + 1) * s + c, b = a + s, v = L[a]; L[a] = L[b]; L[b] = v; } }
    }
    const g = new THREE.BufferGeometry(), B = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', B(P, 3)); g.setAttribute('normal', B(N, 3)); g.setAttribute('farg', B(F, 3)); g.setAttribute('mat', B(M, 4)); g.setAttribute('ank', B(A, 1));
    return g;
  }
  return { svarv, stag, ring, klot, trad, ror, blad, geo };
}

// ---------- delar som flera spön har ----------
// en cylindrisk bit av spöet: [[s, radie, yta], ...]
const bit = (F, p, y, o) => F.svarv(p, y, { seg: 14, ...o });
const krage = (F, s, l, r, y) => bit(F, [[s - l / 2, 0], [s - l / 2, r * .9], [s - l * .3, r], [s + l * .3, r], [s + l / 2, r * .9], [s + l / 2, 0]], y);
const lindning = (F, rb, s, l, y, kant) => { const r = rb(s) + .0011; bit(F, [[s - l / 2 - .003, rb(s) - .0003], [s - l / 2, r], [s + l / 2, r], [s + l / 2 + .003, rb(s) - .0003]], y, { seg: 10 }); if (kant) for (const k of [-1, 1]) bit(F, [[s + k * l / 2 - .002, r + .0004], [s + k * l / 2 + .002, r + .0004]], kant, { seg: 10 }); };
function klinga(F, rb, s0, y, n = 40) { bit(F, Array.from({ length: n + 1 }, (_, i) => { const s = lerp(s0, LANG, i / n); return [s, rb(s), typeof y === 'function' ? y(s) : y]; }), y, { seg: 10, del: 3 }); }
// öglor: sida = 1 ovanpå spöet (multirulle), −1 under (haspelrulle). Lindade fast med tråd, minst längst ut
function oglor(F, rb, sida, lista, { ram, inre, trad: tr, kant, bred = 1 }) {
  const lina = [];
  for (const [s, R] of lista) {
    const r = rb(s), h = r + R * .55 + .003 + R, c = [0, sida * h, s], t = Math.max(.0009, R * .13) * bred, fot = R * .9 + .007;
    F.ring(c, [0, 0, 1], R, t, ram, { ank: s, seg: 18 }); F.ring(c, [0, 0, 1], R - t * .9, t * .75, inre, { ank: s, seg: 18 });
    for (const [x, z] of [[-1, 1], [1, 1], [0, -1]]) F.stag([x * R * .55, sida * (h - R * (x ? .84 : 1)), s], [x * r * .25, sida * (r + .0006), s + z * fot], t * .8, t * .8, ram, { ank: s, seg: 6 });
    for (const z of [-1, 1]) lindning(F, rb, s + z * (fot + .004), .02 + R * .6, tr, kant);
    lina.push([0, sida * (h - (sida > 0 ? R * .5 : -R * .4)), s]);
  }
  F.svarv([[-.012, rb(LANG) * 1.5], [.004, rb(LANG) * 1.4], [.006, 0]], ram, { o: [0, 0, LANG - .004], seg: 8, ank: LANG });           // toppöglan
  F.ring([0, sida * .0035, LANG + .003], [0, 0, 1], .0036, .0011, ram, { ank: LANG, seg: 12 });
  lina.push([0, sida * .003, LANG]); return lina;
}
const RAD_S = [[1.02, .017], [1.36, .0125], [1.65, .009], [1.9, .007], [2.11, .0058], [2.3, .005], [2.47, .0045], [2.62, .004], [2.75, .0038]];
const RAD_M = [[.98, .0105], [1.27, .0085], [1.53, .007], [1.77, .006], [1.98, .0053], [2.17, .0048], [2.34, .0044], [2.5, .004], [2.63, .0038], [2.75, .0036]];
// rullfästet: ett rör med gänga och två hylsor som håller fast rullens fot
function faste(F, s0, s1, y, metall, avtryckare) {
  const r = .0138;
  bit(F, [[s0, .0125], [s0 + .004, r], [s1 - .05, r], [s1 - .05, r - .0012]], y); bit(F, [[s1 - .05, r - .0012], [s1 - .006, r - .0012]], { ...metall, t: 8 });
  bit(F, [[s1 - .036, r], [s1 - .034, r + .0016], [s1 - .012, r + .0016], [s1 - .01, r]], { ...metall, t: 7 });
  bit(F, [[s0 - .002, r], [s0, r + .002], [s0 + .02, r + .002], [s0 + .026, r]], metall); bit(F, [[s1 - .006, r], [s1 - .003, r + .0014], [s1 + .002, r + .0014], [s1 + .004, .011]], metall);
  if (avtryckare) F.trad([[0, -r * .8, s0 + .062], [0, -r - .012, s0 + .066], [0, -r - .021, s0 + .076], [0, -r - .024, s0 + .088]], .0042, y, { ank: s0 + .07, seg: 8, kx: 1.3 });
}
// haspelrulle: hänger under spöet, spolen pekar framåt och bygeln snurrar runt den
function haspelrulle(F, s, k, { hus, spole, detalj, lina = LINA, knopp }) {
  const y = -.0135 - .052 * k, a = { ank: s }, S = v => s + v * k, seg = 22;
  F.svarv([[-.034 * k, .3], [-.03 * k, .55], [.03 * k, .55], [.036 * k, .25]].map(([t, r]) => [t, r * .011 * k]), hus, { ...a, o: [0, -.0145, s], kx: 1, ky: .32, seg: 10 });      // foten
  F.svarv([[0, .0105 * k], [.012 * k, .0068 * k], [.03 * k, .0072 * k], [.046 * k, .013 * k]], hus, { ...a, o: [0, -.014, S(.002)], d: [0, -1, -.28], u: [0, 0, 1], kx: 1.5, ky: .75, seg: 12 });     // halsen
  F.svarv([[-.0155, .001], [-.0155, .016], [-.012, .0205], [.012, .0205], [.0155, .016], [.0155, .001]].map(p => p.map(v => v * k)), hus, { ...a, o: [0, y, S(-.016)], d: [1, 0, 0], ky: 1.18, seg });      // huset
  for (const x of [-1, 1]) { F.svarv([[0, .0135], [.0022, .0125], [.0022, .0085], [.001, .008], [.001, 0]].map(p => p.map(v => v * k)), detalj, { ...a, o: [x * .0155 * k, y, S(-.016)], d: [x, 0, 0], seg }); }
  F.svarv([[-.052, 0], [-.051, .009], [-.044, .0145], [-.03, .017]].map(p => p.map(v => v * k)), hus, { ...a, o: [0, y, s], seg: 16 });                                    // bakstycket
  F.svarv([[-.052, .0095], [-.049, .0125], [-.046, .013]].map(p => p.map(v => v * k)), detalj, { ...a, o: [0, y, s], seg: 16 });
  const R = { ...a, o: [0, y, s], del: 2, seg: 26 };
  F.svarv([[-.002, .012], [0, .022], [.006, .0245], [.02, .0245], [.021, .0225], [.021, .012]].map(p => p.map(v => v * k)), hus, R);                               // rotorn
  F.svarv([[.0065, .0247], [.0085, .0252], [.0105, .0247]].map(p => p.map(v => v * k)), detalj, R);
  const G = { ...a, o: [0, y, s], seg: 26 }, m = q => q.map(p => p.map(v => v * k));
  F.svarv(m([[.02, .0235], [.0215, .0242], [.0265, .0242], [.028, .0225]]), spole, G); F.svarv(m([[.028, .0205], [.036, .0208], [.05, .0203]]), { ...lina, t: 13 }, G);                      // spolen med lina
  F.svarv(m([[.05, .0215], [.0515, .0236], [.0535, .0236], [.056, .0205], [.0572, .0168]]), spole, G); F.svarv(m([[.0572, .0168], [.0572, .0135], [.0545, .013]]), MORK, G);
  F.svarv(m([[.0545, .0125], [.063, .0118], [.065, .0095], [.065, 0]]), { ...detalj, t: 7 }, G);                                                                     // bromsratten
  for (const x of [-1, 1]) F.stag([x * .0245 * k, y, S(.012)], [x * .0285 * k, y, S(.046)], .0068 * k, .0045 * k, hus, { ank: s, del: 2, seg: 10, kx: .55 });      // armarna
  const by = []; for (let i = 0; i <= 14; i++) { const v = i / 14 * Math.PI; by.push([-Math.cos(v) * .0285 * k, y + Math.sin(v) * .031 * k, S(.046 + Math.sin(v) * .013)]); } F.trad(by, .0013 * k, STAL, { ank: s, del: 2 });
  F.stag([-.026 * k, y, S(.044)], [-.0345 * k, y, S(.047)], .0042 * k, .0034 * k, detalj, { ank: s, del: 2, seg: 10 });                                                      // linrullen
  // veven sitter åt vänster
  const V = { ank: s, del: 1 }, x0 = -.018 * k, ax = -.032 * k, z = S(-.016);
  F.stag([x0, y, z], [ax, y, z], .0055 * k, .0042 * k, detalj, { ...V, seg: 10 }); F.stag([ax, y - .006 * k, z - .002 * k], [ax - .006 * k, y + .05 * k, z + .012 * k], .0048 * k, .0034 * k, detalj, { ...V, seg: 10, kx: .6 });
  F.stag([ax - .006 * k, y + .05 * k, z + .012 * k], [ax - .012 * k, y + .05 * k, z + .012 * k], .0032 * k, .0032 * k, STAL, V);
  F.svarv(m([[0, 0], [.0005, .006], [.004, .0088], [.012, .0095], [.019, .008], [.022, .004], [.0225, 0]]), knopp, { ...V, o: [ax - .012 * k, y + .05 * k, z + .012 * k], d: [-1, 0, 0], ky: .8, seg: 14 });
  return { y, s: -.016 * k, lina: [[0, y + .022 * k, S(.045)]], ank: s };
}
// multirulle: sitter ovanpå spöet, spolen ligger tvärs över mellan två runda gavlar. raknare = linräknare på toppen
function multirulle(F, s, k, { gavel, ram, spole, lina = LINA, knopp, raknare, bredd = 1 }) {
  const y = .0135 + .029 * k, a = { ank: s }, b = .0245 * k * bredd, m = q => q.map(p => p.map(v => v * k)), T = { ...a, d: [1, 0, 0], seg: 28 };
  F.svarv([[-.034 * k, .3], [-.03 * k, .55], [.03 * k, .55], [.036 * k, .3]].map(([t, r]) => [t, r * .012 * k]), ram, { ...a, o: [0, .0145, s], ky: .32, seg: 10 });
  F.stag([-b * .8, .0165, s], [b * .8, .0165, s], .005 * k, .005 * k, ram, { ...a, ky: 1.8, seg: 10 });
  for (const x of [-1, 1]) {                // gavlarna med blanka kanter
    F.svarv(m([[0, .0135], [0, .0262], [.0022, .0278], [.0058, .0278]]), ram, { ...T, o: [x * b, y, s], d: [x, 0, 0] });
    F.svarv(m([[.0058, .0278], [.0066, .0262], [.0088, .0248], [.0105, .019], [.0112, .01], [.0112, 0]]), gavel, { ...T, o: [x * b, y, s], d: [x, 0, 0] });
    F.ring([x * (b + .0092 * k), y, s], [1, 0, 0], .0215 * k, .0011 * k, ram, { ...a, seg: 26 });
    for (let i = 0; i < 4; i++) { const v = i * 1.571 + .5; F.klot([x * (b + .0088 * k), y + Math.sin(v) * .0235 * k, s + Math.cos(v) * .0235 * k], .0017 * k, STAL, { ...a, seg: 6, kz: .6 }); }
  }
  for (const v of [.15, 1.05, 2.5, 3.5, 5.6]) F.stag([-b, y + Math.sin(v) * .0243 * k, s + Math.cos(v) * .0243 * k], [b, y + Math.sin(v) * .0243 * k, s + Math.cos(v) * .0243 * k], .0021 * k, .0021 * k, ram, { ...a, seg: 8 });
  F.svarv([[-b, .0225 * k], [-b + .0025 * k, .0225 * k], [-b + .003 * k, .0165 * k]], spole, { ...T, o: [0, y, s] }); F.svarv([[b - .003 * k, .0165 * k], [b - .0025 * k, .0225 * k], [b, .0225 * k]], spole, { ...T, o: [0, y, s] });
  F.svarv([[-b + .003 * k, .0185 * k], [-b * .4, .0196 * k], [b * .4, .0196 * k], [b - .003 * k, .0185 * k]], lina, { ...T, o: [0, y, s] });
  F.ring([0, y - .002 * k, s + .0285 * k], [0, 0, 1], .0034 * k, .0012 * k, STAL, { ...a, seg: 12 });                                                                 // linföraren
  // stjärnbroms och vev åt vänster
  const V = { ank: s, del: 1 }, x0 = -b - .011 * k, zz = s;
  for (let i = 0; i < 5; i++) { const v = i / 5 * PI2; F.stag([x0 - .004 * k, y, zz], [x0 - .006 * k, y + Math.sin(v) * .0185 * k, zz + Math.cos(v) * .0185 * k], .0036 * k, .0026 * k, ram, { ...V, seg: 8 }); }
  F.stag([x0, y, zz], [x0 - .015 * k, y, zz], .006 * k, .0045 * k, ram, { ...V, seg: 12 });
  const ax = x0 - .013 * k, q = .034 * k, kv = v => [ax - .003 * k, y + Math.sin(v) * q, zz + Math.cos(v) * q];
  F.stag(kv(.7), kv(.7 + Math.PI), .0042 * k, .0042 * k, ram, { ...V, kx: 1.3, seg: 8 });
  for (const v of [.7, .7 + Math.PI]) F.svarv(m([[0, 0], [.0005, .005], [.004, .0078], [.011, .0084], [.017, .007], [.0195, .0035], [.02, 0]]), knopp, { ...V, o: kv(v), d: [-1, 0, 0], ky: .85, seg: 12 });
  if (raknare) {
    const o = [0, y + .026 * k, s + .006 * k];
    F.svarv(m([[-.019, 0], [-.019, .0095], [-.017, .0112], [.017, .0112], [.019, .0095], [.019, 0]]), raknare, { ...a, o, d: [1, 0, 0], horn: 5, seg: 16, ky: .85 });
    F.svarv([[-.013 * k, 0], [-.013 * k, .0052 * k], [.013 * k, .0052 * k], [.013 * k, 0]], yta(0xeef3e4, 0, .8), { ...a, o: [0, o[1] + .0058 * k, o[2] - .0068 * k], d: [1, 0, 0], u: [0, 1, 1], horn: 6, ky: .5, seg: 12 });
    for (let i = -1; i <= 1; i++) F.stag([i * .0075 * k, o[1] + .0058 * k + .0035 * k, o[2] - .0068 * k - .0002], [i * .0075 * k + .0028 * k, o[1] + .0058 * k + .0035 * k, o[2] - .0068 * k - .0002], .0028 * k, .0028 * k, SVART, { ...a, seg: 6 });
  }
  return { y, s: 0, lina: [[0, y + .0195 * k, s], [0, y - .002 * k, s + .0285 * k]], ank: s };
}
// låg multirulle: en slät droppformad kropp
function lagrulle(F, s, k, { hus, detalj, spole, lina = LINA, knopp }) {
  const y = .0135 + .017 * k, a = { ank: s }, m = q => q.map(p => p.map(v => v * k));
  F.svarv([[-.034 * k, .3], [-.03 * k, .55], [.03 * k, .55], [.036 * k, .3]].map(([t, r]) => [t, r * .012 * k]), hus, { ...a, o: [0, .0145, s], ky: .32, seg: 10 });
  for (const x of [-1, 1]) {
    F.svarv(m([[0, .0195], [.006, .02], [.011, .0185], [.015, .0135], [.0165, .006], [.0165, 0]]), hus, { ...a, o: [x * .0165 * k, y, s + .001], d: [x, 0, 0], kx: 1.45, ky: .92, seg: 26 });
    F.svarv(m([[0, .0202], [.0018, .0202]]), detalj, { ...a, o: [x * .0165 * k, y, s + .001], d: [x, 0, 0], kx: 1.45, ky: .92, seg: 26 });
    F.svarv(m([[.0152, .0085], [.0175, .008], [.0182, .006], [.0182, 0]]), { ...detalj, t: 11 }, { ...a, o: [x * .0165 * k, y, s - .004 * k], d: [x, 0, 0], seg: 18 });
  }
  F.svarv(m([[-.017, .0095], [.017, .0095]]), hus, { ...a, o: [0, y + .0065 * k, s + .019 * k], d: [1, 0, 0], kx: 1.1, ky: .85, seg: 18 });       // nosen
  F.svarv(m([[-.017, .005], [.017, .005]]), hus, { ...a, o: [0, y - .001, s - .024 * k], d: [1, 0, 0], seg: 12 });                                // tumstödet
  const T = { ...a, o: [0, y + .001, s - .003 * k], d: [1, 0, 0], seg: 24 };
  F.svarv(m([[-.0162, .0185], [-.0145, .0185], [-.014, .014]]), spole, T); F.svarv(m([[.014, .014], [.0145, .0185], [.0162, .0185]]), spole, T); F.svarv(m([[-.014, .016], [0, .0168], [.014, .016]]), lina, T);
  F.ring([0, y + .003 * k, s + .0285 * k], [0, 0, 1], .003 * k, .0011 * k, STAL, { ...a, seg: 12 });
  const V = { ank: s, del: 1 }, x0 = -.033 * k;
  for (let i = 0; i < 5; i++) { const v = i / 5 * PI2; F.stag([x0 - .002 * k, y, s], [x0 - .004 * k, y + Math.sin(v) * .016 * k, s + Math.cos(v) * .016 * k], .0034 * k, .0024 * k, detalj, { ...V, seg: 8 }); }
  const ax = x0 - .011 * k, q = .038 * k, kv = v => [ax, y + Math.sin(v) * q, s + Math.cos(v) * q];
  F.stag([x0, y, s], [ax - .003 * k, y, s], .005 * k, .0045 * k, detalj, { ...V, seg: 12 }); F.stag(kv(.7), kv(.7 + Math.PI), .0045 * k, .0045 * k, detalj, { ...V, kx: 1.35, seg: 10 });
  for (const v of [.7, .7 + Math.PI]) F.svarv(m([[0, 0], [.0005, .0052], [.004, .0082], [.011, .0088], [.017, .0072], [.0195, .0035], [.02, 0]]), knopp, { ...V, o: kv(v), d: [-1, 0, 0], ky: .85, seg: 14 });
  return { y, s: 0, lina: [[0, y + .0165 * k, s - .003 * k], [0, y + .003 * k, s + .0285 * k]], ank: s };
}
// handtag av kork eller skumgummi: bakre delen, rullfästet och det främre greppet, avslutat med en metallring
function handtag(F, { bak, fram = bak, faste: fy, metall, knopp = GUMMI, avtryckare, delat, ring = metall, tjock = 1, mitten }) {
  const t = tjock;
  bit(F, [[0, 0], [.001, .0125 * t], [.005, .0152 * t], [.02, .0156 * t], [.024, .015 * t]], knopp); krage(F, .0265, .005, .0154 * t, ring);
  if (delat) { bit(F, [[.029, .0148 * t], [.06, .0152 * t], [.09, .0132 * t], [.112, .0105]], bak); krage(F, .114, .005, .0112, ring); bit(F, [[.115, .0092], [.172, .0092]], mitten || SVART); krage(F, .173, .005, .0112, ring); bit(F, [[.175, .0105], [.2, .013 * t], [.24, .0138 * t], [.284, .0128 * t]], bak); }
  else bit(F, [[.029, .0148 * t], [.07, .0142 * t], [.15, .0128 * t], [.22, .0134 * t], [.27, .0138 * t], [.284, .013 * t]], bak);
  krage(F, .287, .006, .0145, ring); faste(F, .29, .438, fy, metall, avtryckare);
  bit(F, [[.442, .0128 * t], [.45, .0142 * t], [.48, .014 * t], [.53, .0118 * t], [.552, .0098]], fram); krage(F, .556, .008, .0104, ring); krage(F, .563, .004, .0092, metall);
}

// ett bamburör eller vasstrå med leder. Ger ledernas platser
function ror(F, r, gul, led, ljus) {
  const leder = [0]; for (let s = .075, d = .15; s < LANG; s += d, d = Math.min(.235, d * 1.07)) leder.push(s); leder.push(LANG);
  for (let i = 0; i < leder.length - 1; i++) {
    const a = leder[i], b = leder[i + 1], l = b - a, p = [[a, r(a) * (i ? 1.02 : .9), led], [a + .0015, r(a) * 1.19, led], [a + .005, r(a) * 1.21, ljus], [a + .0085, r(a) * 1.06, ljus], [a + .011, r(a) * 1.0, gul], [a + l * .5, r(a + l * .5) * .97, gul], [b - .012, r(b) * 1.03, gul], [b, r(b) * 1.12, led]];
    const q = i === 0 ? [[0, 0, led], [.001, r(0) * .9, led], [.004, r(0), gul], ...p.slice(5)] : p;
    F.svarv(q, gul, { o: [0, 0, 0], seg: 12, del: 3 });
    if (i > 2 && i % 2) { const v = i * 2.1, s = b + .004, R = r(b); F.stag([Math.cos(v) * R * .8, Math.sin(v) * R * .8, s], [Math.cos(v) * R * 1.75, Math.sin(v) * R * 1.75, s + R * 1.1], R * .34, R * .2, led, { ank: s, seg: 6 }); }     // rest av en kvist
  }
  return leder;
}
// ett spö utan rulle: linan är knuten i toppen
function knutenlina(F, rb, trad, ogla = yta(0xe8e2cc, 0, .3)) {
  lindning(F, rb, LANG - .035, .03, trad); lindning(F, rb, LANG - .11, .016, trad); F.ring([0, .003, LANG + .003], [1, 0, 0], .004, .0009, ogla, { ank: LANG, seg: 10 });
  return [[0, .0035, LANG - .035], [0, .003, LANG]];
}
// formen på ett blad till F.blad: B = halva bredden, brett nertill och spetsigt i toppen
const bladform = (B, bas = .6, spets = .85) => { const topp = bas / (bas + spets), m = Math.pow(topp, bas) * Math.pow(1 - topp, spets); return t => B * Math.pow(t, bas) * Math.pow(1 - t, spets) / m; };
// ett blad, en fjäder eller en fena som sitter på spöet: v = åt vilket håll runt spöet, L = längden, lut = hur mycket det pekar framåt (− = mot handtaget), b = halva bredden mot längden
const lov = (F, s, r, v, L, y, { lut = .8, b = .1, boj = .35, vik = .35, n = 8, k = 2, form, vrid = 0, ank = null } = {}) => { const c = Math.cos(v), z = Math.sin(v); F.blad([c * r, z * r, s], [c * .75, z * .75, lut], [-c * .6, -z * .6 + .3, .8], L, form || bladform(L * b), y, { boj, vik, n, k, vrid, ank }); };
// en haspelrulle eller skivrulle hänger under spöet, och spöet vrids lite så att man ser den
const under = (F, r, rest) => ({ ...r, rull: -.55, ...rest });
// skivrulle (flugrulle, trärulle): en trumma mellan två skivor, hänger under spöet. Hela trumman vevas. hal = antal hål i skivan, tjock = skivornas tjocklek
function skivrulle(F, s, k, { flans, nav, fot, lina = LINA, knopp, kant = flans, halyta = SVART, hal = 0, bredd = 1, tjock = 1 }) {
  const y = -.0135 - .036 * k, a = { ank: s }, b = .0105 * k * bredd, m = q => q.map(p => p.map(v => v * k)), V = { ...a, del: 1, seg: 30 }, tj = .0024 * k * tjock;
  F.svarv([[-.034 * k, .3], [-.03 * k, .55], [.03 * k, .55], [.036 * k, .25]].map(([t, r]) => [t, r * .011 * k]), fot, { ...a, o: [0, -.0145, s], ky: .32, seg: 10 });
  F.stag([b + tj * 1.6, -.0135, s], [b + tj * 1.6, y, s], .0062 * k, .0068 * k, fot, { ...a, seg: 10, ky: .5 }); F.stag([-.004, -.015, s], [b + tj * 1.7, -.016, s], .0045 * k, .0045 * k, fot, { ...a, seg: 8 });      // benet på högersidan
  F.svarv(m([[0, .012], [.003, .0115], [.0045, .008], [.0045, 0]]), nav, { ...a, o: [b + tj * 1.6, y, s], d: [1, 0, 0], seg: 18 });
  F.svarv([[-b, .0225 * k], [-b * .3, .0238 * k], [b * .3, .0238 * k], [b, .0225 * k]], lina, { ...V, o: [0, y, s], d: [1, 0, 0] });
  for (const x of [-1, 1]) F.svarv([[-tj * .3, .02 * k], [-tj * .3, .0305 * k], [tj * .15, .0318 * k, kant], [tj * .85, .0318 * k, kant], [tj * 1.3, .0305 * k], [tj * 1.3, .012 * k], [tj * 1.3, 0]], flans, { ...V, o: [x * b, y, s], d: [x, 0, 0] });
  const x0 = -b - tj * 1.3; for (let i = 0; i < hal; i++) { const v = (i + .5) / hal * PI2; F.svarv([[0, .0034 * k], [.0004 * k, .003 * k], [.0004 * k, 0]], halyta, { ...V, seg: 10, o: [x0, y + Math.sin(v) * .0205 * k, s + Math.cos(v) * .0205 * k], d: [-1, 0, 0] }); }
  F.svarv(m([[0, .0105], [.003, .0095], [.0045, .006], [.006, .0045], [.0062, 0]]), nav, { ...V, seg: 18, o: [x0, y, s], d: [-1, 0, 0] });
  F.svarv(m([[0, .0036], [.003, .0036], [.0035, .0062], [.008, .0072], [.015, .0064], [.0175, .0035], [.018, 0]]), knopp, { ...V, seg: 12, o: [x0, y + .0215 * k, s + .0125 * k], d: [-1, 0, 0] });
  return { y, s: 0, lina: [[0, y + .0235 * k, s + .004]], ank: s };
}
// punkter längs en mjuk bana genom p (till F.ror), n per sträcka
function bana(p, n = 6) {
  const ut = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; ut.push(b.map((v, q) => .5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t * t + (3 * v - a[q] - 3 * c[q] + d[q]) * t * t * t))); } }
  ut.push(p[p.length - 1]); return ut;
}
// något som slingrar sig runt spöet från s0 till s1: r(s) = avståndet från mitten, antal varv, var = var det börjar
const varv = (s0, s1, r, antal, var0 = 0, n = Math.ceil(Math.abs(antal) * 14)) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = lerp(s0, s1, t), v = var0 + t * antal * PI2, q = typeof r === 'function' ? r(s) : r; return [Math.cos(v) * q, Math.sin(v) * q, s]; });

// ---------- spöna ----------
const RULLE = .365;                         // rullens plats
const smal = (r0, r1, k = .85) => s => lerp(r0, r1, Math.pow(klamp((s - .56) / (LANG - .56), 0, 1), k));
const BYGG = {
  // bambukäpp med snöre runt handtaget, linan knuten i toppen
  bambu(F) {
    const rb = s => lerp(.0142, .0026, Math.pow(s / LANG, .9)); ror(F, rb, yta(0xd9b168, 0, .5, 2), yta(0x8d6a34, 0, .3, 2), yta(0xe9cf94, 0, .4, 2));
    const R = .0166; bit(F, [[.1, .012], [.103, R], [.415, R - .0014], [.418, .011]], yta(0xb99263, 0, .12, 6));
    for (const s of [.1, .418]) lindning(F, () => R - .0012, s, .014, yta(0x7a3420, 0, .3, 5));
    lindning(F, rb, LANG - .035, .03, yta(0xa8301f, 0, .4, 5)); lindning(F, rb, LANG - .11, .016, yta(0xa8301f, 0, .4, 5));
    F.ring([0, .003, LANG + .003], [1, 0, 0], .004, .0009, yta(0xe8e2cc, 0, .3), { ank: LANG, seg: 10 });
    return { lina: [[0, .0035, LANG - .035], [0, .003, LANG]], bojning: 1.15 };
  },
  // teleskopspö av glasfiber: varje del är smalare än den förra
  glasfiber(F) {
    const gron = yta(0x2f9d50, 0, .9), mork = yta(0x1c6b35, 0, .9), vit = yta(0xf0efe4, 0, .8), svart = yta(0x32353b, 0, .12, 7);
    bit(F, [[0, 0], [.001, .0135], [.006, .0165], [.03, .0168], [.036, .0155]], yta(0x191a1d, 0, .3)); bit(F, [[.036, .0155], [.4, .0148], [.404, .0155], [.41, .0155]], svart);
    for (const s of [.06, .385]) krage(F, s, .006, .0162, GULD); krage(F, .414, .01, .0158, STAL);
    const L = [.418, .83, 1.22, 1.58, 1.91, 2.2, 2.45, 2.67, LANG], r = [.0128, .0106, .0088, .0072, .0058, .0045, .0034, .0025, .0019];
    for (let i = 0; i < 8; i++) {
      const a = L[i], b = L[i + 1], r0 = r[i], r1 = r[i] * .9; F.svarv([[a, r0, mork], [a + .02, r0, gron], [b - .05, r1, gron], [b, r1, mork]], gron, { seg: 12, del: 3 });
      if (i < 7) { bit(F, [[b - .034, r1], [b - .031, r1 + .0013], [b - .003, r1 + .0013], [b, r1 * .8]], mork, { seg: 12 }); for (const z of [-.027, -.008]) bit(F, [[b + z - .003, r1 + .0017], [b + z + .003, r1 + .0017]], i % 2 ? GULD : vit, { seg: 12 }); }
    }
    for (const [s, l, y] of [[.5, .05, vit], [.545, .012, GULD], [.455, .012, GULD]]) bit(F, [[s - l / 2, .0131], [s + l / 2, .013]], y, { seg: 12 });
    F.klot([0, 0, LANG], .0034, STAL, { ank: LANG, seg: 8 }); F.ring([0, .004, LANG + .003], [1, 0, 0], .0034, .0009, STAL, { ank: LANG, seg: 10 });
    return { lina: [[0, .003, LANG]], bojning: 1.1 };
  },
  // kastspö med avtryckare och en klassisk rund multirulle
  kastspo(F) {
    const bla = yta(0x1f64ad, .25, .92), rb = smal(.0082, .0019);
    handtag(F, { bak: KORK, faste: SVART, metall: STAL, avtryckare: true }); klinga(F, rb, .56, bla);
    lindning(F, rb, .6, .05, yta(0xd8dde2, .3, .6, 5), GULD); lindning(F, rb, .68, .02, yta(0xc02a22, .1, .6, 5), GULD);
    const r = multirulle(F, RULLE, 1.12, { gavel: yta(0xb3201c, .45, .9), ram: STAL, spole: STAL, knopp: yta(0x1b1c1f, 0, .7) });
    return { ...r, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: STAL, inre: yta(0x2b2f36, .2, .9), trad: yta(0x17407a, .1, .6, 5), kant: STAL })] };
  },
  // haspelspö med helt korkhandtag
  haspel(F) {
    const tur = yta(0x12898d, .2, .92), rb = smal(.0076, .0018);
    handtag(F, { bak: KORK, faste: yta(0x23272c, .2, .7), metall: STAL }); klinga(F, rb, .56, tur);
    lindning(F, rb, .605, .055, yta(0xe8b23a, .3, .6, 5), STAL);
    const r = haspelrulle(F, RULLE, 1.12, { hus: yta(0x33383f, .6, .75), spole: STAL, detalj: yta(0x1aa3a6, .7, .85), knopp: yta(0x202327, 0, .5) });
    return { ...r, rull: -.55, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: STAL, inre: yta(0x31363d, .2, .9), trad: yta(0x0b5558, .1, .6, 5), kant: yta(0xe8b23a, .6, .7) })] };
  },
  // kolfiber: synlig väv, delat svart handtag och röda detaljer
  kolfiber(F) {
    const kol = yta(0x34383f, .55, .95, 3), rod = yta(0xd3222a, .85, .88), rb = smal(.0074, .0016);
    handtag(F, { bak: EVA, faste: yta(0x2c3036, .5, .92, 3), metall: MORK, delat: true, ring: rod, mitten: kol }); klinga(F, rb, .56, kol);
    lindning(F, rb, .605, .05, yta(0x15171b, .2, .8, 5), rod);
    const r = haspelrulle(F, RULLE, 1.15, { hus: yta(0x1f2227, .55, .88), spole: yta(0x3a3e45, .9, .85), detalj: rod, lina: yta(0xb9e04c, 0, .35, 9), knopp: EVA });
    return { ...r, rull: -.55, bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: MORK, inre: yta(0x101216, .3, .95), trad: yta(0x17191e, .2, .8, 5), kant: rod })] };
  },
  // havsspö: grovt, räfflat grepp, stor förgylld multirulle
  havsspo(F) {
    const rod = yta(0xc4262a, .2, .92), vit = yta(0xf4f1e8, 0, .85), rb = smal(.0112, .003), grepp = yta(0x353940, 0, .15, 7);
    handtag(F, { bak: grepp, fram: grepp, faste: MORK, metall: GULD, tjock: 1.2, knopp: STAL }); klinga(F, rb, .56, s => s > 2.35 ? vit : rod);
    bit(F, [[.552, .0135], [.56, .0165], [.66, .0165], [.69, .0125]], grepp); krage(F, .694, .008, .0133, GULD);
    for (const [s, l] of [[.74, .06], [.8, .02]]) lindning(F, rb, s, l, yta(0xf0ead8, 0, .7, 5), GULD); lindning(F, rb, 2.35, .03, yta(0x20242b, 0, .7, 5), GULD);
    const r = multirulle(F, RULLE, 1.3, { gavel: yta(0x1d2026, .3, .9), ram: GULD, spole: GULD, lina: yta(0x3f8f62, 0, .35, 9), knopp: yta(0x8f1d1d, .1, .85) });
    return { ...r, bojning: .8, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s + .06 * (1 - (s - .98) / 1.8), R * 1.35]), { ram: GULD, inre: yta(0x2b2f36, .2, .9), trad: yta(0x16181c, 0, .8, 5), kant: vit, bred: 1.25 })] };
  },
  // trollingspö: långt grepp och en bred rulle med linräknare
  trolling(F) {
    const org = yta(0xe06a1c, .2, .92), svart = yta(0x1b1d21, .2, .9), rb = smal(.0104, .0026);
    handtag(F, { bak: EVA, fram: EVA, faste: SVART, metall: MORK, tjock: 1.15, ring: yta(0xe8742a, .8, .85), knopp: GUMMI }); klinga(F, rb, .56, s => s < .9 ? svart : org);
    lindning(F, rb, .61, .04, yta(0xe8742a, .2, .7, 5), STAL); lindning(F, rb, .9, .05, yta(0xf2efe6, 0, .7, 5), STAL);
    const r = multirulle(F, RULLE, 1.25, { gavel: yta(0x23262b, .4, .85), ram: MORK, spole: yta(0xe8742a, .85, .85), lina: yta(0xf3c74a, 0, .35, 9), knopp: yta(0x17181b, 0, .5), raknare: yta(0x202329, .1, .7), bredd: 1.12 });
    return { ...r, bojning: .85, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.25]), { ram: MORK, inre: yta(0xe8e4d8, 0, .95), trad: yta(0x1a1c20, 0, .8, 5), kant: yta(0xe8742a, .7, .8), bred: 1.2 })] };
  },
  // mästarspöet: rotkork, lila klinga och en låg rulle
  mastare(F) {
    const lila = yta(0x7434ad, .5, .96), guld = yta(0xe6bd6a, 1, .9), rb = smal(.0078, .0016);
    handtag(F, { bak: BURL, fram: BURL, faste: yta(0x3a2150, .4, .95), metall: guld, avtryckare: true, delat: true, mitten: lila, knopp: BURL }); klinga(F, rb, .56, lila);
    lindning(F, rb, .6, .045, yta(0x2a1540, .2, .85, 5), guld); for (const s of [.655, .675, .695]) lindning(F, rb, s, .006, yta(0xe6bd6a, .7, .7, 5));
    const r = lagrulle(F, RULLE, 1.3, { hus: yta(0x5b2a8c, .75, .93), detalj: guld, spole: guld, lina: yta(0xf1f3ea, 0, .35, 9), knopp: yta(0x241530, 0, .7) });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: guld, inre: yta(0x1c1622, .3, .96), trad: yta(0x2a1540, .2, .85, 5), kant: guld })] };
  },
  // stormspöet: stålblått med blixtar och en stor havsrulle
  storm(F) {
    const blixt = yta(0x35557f, .6, .95, 12), is = yta(0xcfe6ff, .9, .92), rb = smal(.0098, .0022);
    handtag(F, { bak: EVA, faste: yta(0x2a3f5c, .7, .9), metall: is, delat: true, tjock: 1.12, mitten: blixt, knopp: yta(0x2a3f5c, .8, .85) }); klinga(F, rb, .56, blixt);
    lindning(F, rb, .61, .05, yta(0x18263a, .2, .85, 5), is);
    const r = haspelrulle(F, RULLE, 1.36, { hus: yta(0x3f6390, .85, .9), spole: is, detalj: yta(0xe9f1f8, 1, .92), lina: yta(0x54b7ff, 0, .4, 9), knopp: yta(0x1c2a3e, .1, .7) });
    return { ...r, rull: -.55, bojning: .85, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.12]), { ram: is, inre: yta(0x1b2b42, .4, .96), trad: yta(0x18263a, .2, .85, 5), kant: is, bred: 1.15 })] };
  },
  // guldspöet: allt är av guld
  guldspo(F) {
    const g = yta(0xffc53a, 1, .93), matt = yta(0xe2a52c, 1, .6), grav = yta(0xf4b838, 1, .8, 11), rb = smal(.0092, .0022);
    handtag(F, { bak: grav, fram: grav, faste: g, metall: yta(0xfff0b8, 1, .95), avtryckare: true, ring: yta(0xfff0b8, 1, .95), knopp: yta(0xb3141f, .4, .97) }); klinga(F, rb, .56, g);
    for (const [s, l] of [[.6, .05], [.67, .02], [.71, .01]]) lindning(F, rb, s, l, { ...matt, t: 5 }, yta(0xfff0b8, 1, .95));
    const r = multirulle(F, RULLE, 1.2, { gavel: grav, ram: g, spole: g, lina: yta(0xffe9a6, .3, .6, 9), knopp: yta(0xb3141f, .4, .97) });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.1]), { ram: g, inre: yta(0xb3141f, .5, .97), trad: { ...matt, t: 5 }, kant: yta(0xfff0b8, 1, .95) })] };
  },
  // legendspöet: pärlemor som skiftar färg, silver och ädelstenar
  legend(F) {
    const skal = yta(0xe85a92, .55, .98, 10), parla = yta(0xf6e6ee, .25, .95, 10), silver = yta(0xf3f3fa, 1, .96), sten = yta(0x46e0e6, .5, 1), rb = smal(.009, .002);
    handtag(F, { bak: parla, fram: parla, faste: yta(0xc23b78, .7, .95), metall: silver, ring: silver, knopp: sten }); klinga(F, rb, .56, skal);
    for (const [s, l] of [[.6, .05], [.67, .02]]) lindning(F, rb, s, l, yta(0xf2f2fa, .8, .8, 5), silver);
    for (let i = 0; i < 6; i++) { const v = i / 6 * PI2; F.klot([Math.cos(v) * .0112, Math.sin(v) * .0112, .556], .0026, sten, { ank: .556, seg: 6 }); }
    const r = haspelrulle(F, RULLE, 1.28, { hus: yta(0xd94b86, .8, .95), spole: silver, detalj: silver, lina: yta(0xffd3ea, .1, .5, 9), knopp: { ...parla } });
    return { ...r, rull: -.55, bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * 1.08]), { ram: silver, inre: sten, trad: yta(0xf2f2fa, .8, .8, 5), kant: silver })] };
  },
};

// ---------- de andra världarnas spön ----------
// varldar/<id>/spon.js är laddad redan (varld.js) och har lagt in spomodeller(DELAR) → { am_spo1(F) { ... }, ... }, byggda precis som de här ovanför.
// Egna mönster på ytorna skrivs i GLSL och registreras med DELAR.monster({ namn: kod }) → { namn: numret till yta() }. De hamnar bara i den världens
// material, så i Norden är materialet lika litet som förut. I koden finns f (färgen), metall, b (blankhet), sjalv (sken), a (vinkeln runt spöet), s, R, N, V och uT,
// och cell(): rundade fläckar som går ihop runt spöet.
const EGNA = [];
const TRA = `vec2 q=vec2(a*3.,s*7.);float n=br(q*vec2(1.6,1.)+br(q)*1.5),r=.5+.5*sin((n*7.+a*2.+br(vec2(a*2.,s*3.))*5.)*2.2);f*=.80+.30*r*r+.16*(br(vec2(a*34.,s*26.))-.5)*syns(a*34.);b*=.8+.3*r;`;      // ådrat trä
const DELAR = {
  LANG, RULLE, PI2, lerp, klamp, rgb, yta, bit, krage, lindning, klinga, oglor, faste, haspelrulle, multirulle, lagrulle, skivrulle, ror, knutenlina, handtag, smal, bladform, lov, under, bana, varv, TRA, RAD_S, RAD_M,
  KORK, BURL, EVA, GUMMI, STAL, MORK, SVART, GULD, MASSING, LINA,
  monster: o => Object.fromEntries(Object.entries(o).map(([namn, kod]) => [namn, 13 + EGNA.push(kod)])),
};
const VARLDENS = window.VARLD && window.VARLD.data.spomodeller, NYA = VARLDENS ? VARLDENS(DELAR) : BYGG; if (VARLDENS) Object.assign(BYGG, NYA);

// ---------- materialet ----------
const KURVA = `
uniform vec3 uA,uB,uC,uD,uUpp;uniform float uL,uRull,uVev,uKap,uPx,uTjock;uniform vec2 uAxel;
vec3 kurva(float u,out vec3 T){float w=1.-u;T=normalize(3.*w*w*(uB-uA)+6.*w*u*(uC-uB)+3.*u*u*(uD-uC));return w*w*w*uA+3.*w*w*u*uB+3.*w*u*u*uC+u*u*u*uD;}
vec2 vrid(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void ram(float s,out vec3 C,out vec3 X,out vec3 Y,out vec3 T){C=kurva(s/uL,T);X=normalize(cross(T,abs(dot(T,uUpp))>.999?vec3(1.,0.,0.):uUpp));Y=cross(X,T);}`;
const HORN = KURVA + `
attribute vec3 farg;attribute vec4 mat;attribute float ank;
varying vec3 vN,vV,vF,vP,vT;varying vec4 vM;
void main(){
  vec3 p=position,n=normal,C,X,Y,T;float s=ank;
  vP=vec3(p.xy,s+p.z);
  if(mat.w>.5&&mat.w<1.5){p.yz=vrid(p.yz-uAxel,uVev)+uAxel;n.yz=vrid(n.yz,uVev);}
  else if(mat.w>1.5&&mat.w<2.5){p.xy=vrid(p.xy-vec2(0.,uAxel.x),uVev*3.)+vec2(0.,uAxel.x);n.xy=vrid(n.xy,uVev*3.);}
  p.xy=vrid(p.xy,uRull);n.xy=vrid(n.xy,uRull);
  p*=uTjock;ram(max(s,uKap),C,X,Y,T);
  if(mat.w>2.5){float d=length(C-cameraPosition),r=length(p.xy);p.xy*=max(1.,uPx*d/max(r,1e-5));}   // klingan blir aldrig smalare än en pixel
  vec3 W=C+X*p.x+Y*p.y+T*p.z;
  vN=X*n.x+Y*n.y+T*n.z;vV=W;vF=farg;vM=mat;vT=T;
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;
const PIXEL = `
varying vec3 vN,vV,vF,vP,vT;varying vec4 vM;uniform vec3 uSol,uBlick,uTon;uniform float uT,uLjus,uOrto;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*p.y*7.);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float syns(float x){return 1.-smoothstep(.25,.7,fwidth(x));}                  // mönster som blir mindre än ett par pixlar tonas ut
// det som speglas i blanka delar: himlen, skogsbrynet, vattnet och båten
vec3 omgivning(vec3 r,float b){
  float m=mix(.5,.08,b);vec3 sky=mix(vec3(.93,.96,1.),vec3(.30,.54,.88),smoothstep(.05,.9,r.y)),mark=mix(vec3(.13,.27,.35),vec3(.30,.20,.12),smoothstep(-.25,-.85,r.y));
  float a=atan(r.z,r.x),skog=.13+.03*sin(a*5.);
  vec3 c=mix(vec3(.09,.17,.10),sky,smoothstep(skog-m,skog+m,r.y));return mix(mark,c,smoothstep(-.02-m,.02+m,r.y));
}
void main(){
  vec3 N=normalize(vN),V=uOrto>.5?-uBlick:normalize(cameraPosition-vV),f=vF;float metall=vM.x,b=vM.y,typ=floor(vM.z+.5),sjalv=0.;
  float a=atan(vP.y,vP.x),s=vP.z,R=length(vP.xy);
  if(typ==1.){                                       // kork: ringar som är limmade ihop, med mörka porer
    float n=br(vec2(a*9.,s*420.)),p=br(vec2(a*16.+7.,s*900.)),k=fract(s/.0127);
    f*=.84+.3*n;f=mix(f,f*vec3(.42,.34,.28),smoothstep(.68,.82,p)*syns(s*900.)*.85);f*=1.-.22*(1.-smoothstep(.02,.07,min(k,1.-k)))*syns(s/.0127);f*=.9+.2*h2(vec2(floor(s/.0127),3.));
  }else if(typ==2.){                                 // bambu: långa fibrer och solblekta fläckar
    float n=br(vec2(a*14.,s*9.)),m=br(vec2(a*2.+3.,s*14.));f*=.86+.24*n*syns(a*14.)+.08*(1.-syns(a*14.));f=mix(f,f*vec3(.74,.60,.42),smoothstep(.55,.9,m)*.6);f=mix(f,f*vec3(.82,.95,.7),smoothstep(.6,.95,br(vec2(a+9.,s*5.)))*.35);
  }else if(typ==3.){                                 // kolfiber: varannan tråd ligger åt sitt håll och blänker olika
    vec2 q=vec2(a*max(R,.004)/.0042,s/.0042);vec2 c=floor(q);float t=mod(c.x+c.y,4.)<2.?1.:-1.,v=syns(q.y);vec2 g=fract(q)-.5;
    vec3 A=normalize(cross(vT,N));N=normalize(N+v*(t>0.?A*g.x*.9:vT*g.y*.9));f*=1.+v*t*.38;
  }else if(typ==4.){f*=.86+.3*br(vec2(a*24.,s*1500.))*syns(s*1500.)+.12*br(vec2(a*5.,s*90.));}
  else if(typ==5.){                                  // lindad tråd under lack
    float q=s/.0011,v=syns(q);f*=1.-.28*v*pow(abs(cos(q*3.1416)),3.);N=normalize(N+vT*sin(q*6.2832)*.22*v);
  }else if(typ==6.){                                 // snöre lindat runt handtaget
    float q=s/.0052+a/6.2832,k=fract(q),tv=br(vec2(a*20.+q*2.,k*3.));f*=.62+.5*sqrt(max(0.,1.-pow(2.*k-1.,2.)))+.16*(tv-.5);N=normalize(N+vT*(k-.5)*1.5);
  }else if(typ==7.){                                 // rutmönstrade räfflor
    float n=floor(6.2832*max(R,.008)/.0055),p=a*n/6.2832,q=s/.0055,v=syns(q)*step(abs(dot(N,vT)),.8);vec2 g=fract(vec2(p+q,p-q)*.5)-.5;float e=max(abs(g.x),abs(g.y));f*=mix(1.,1.18-.75*smoothstep(.34,.48,e),v);N=normalize(N+v*.35*(vT*(g.x-g.y)+normalize(cross(vT,N))*(g.x+g.y)));
  }else if(typ==8.){float q=s/.0021+a/6.2832,v=syns(q);N=normalize(N+vT*sin(q*6.2832)*.8*v);f*=1.-.25*v*(.5+.5*cos(q*6.2832));}
  else if(typ==9.||typ==13.){                         // lina på spolen (13: spolen pekar framåt)
    float q=(typ==9.?vP.x:s)/.0011,v=syns(q);f*=.9-.26*v*pow(abs(cos(q*3.1416)),2.);
  }else if(typ==10.){                                // pärlemor
    float fr=1.-max(dot(N,V),0.),n=br(vec2(a*2.,s*16.))+.5*br(vec2(a*5.,s*45.));vec3 skift=.5+.5*cos(6.2832*(fr*.9+n*.55+s*.35+uT*.06+vec3(0.,.33,.67)));
    f=mix(f,skift*1.05,.42);sjalv=.10+.10*pow(.5+.5*sin(s*5.-uT*1.6),8.);
  }else if(typ==11.){                                // graverade slingor i metall
    float q=s/.03,p=a*3.,v=sin(p+sin(q*6.2832)*1.6)*sin(p-sin(q*6.2832)*1.6),w=smoothstep(0.,.12,abs(v));w=mix(1.,w,syns(q*6.));f*=.58+.42*w;b*=.75+.25*w;
  }else if(typ==12.){                                // ljusa blixtar inuti lacken
    float d=9.;for(int i=0;i<2;i++){float o=float(i)*3.1416+1.2,z=a-o+(br(vec2(s*26.,float(i)*9.))-.5)*2.4+(br(vec2(s*90.,float(i)*5.+2.))-.5)*.9;z=abs(mod(z+3.1416,6.2832)-3.1416);d=min(d,z);}
    float g=exp(-d*5.),k=.55+.45*pow(.5+.5*sin(uT*1.3-s*3.),6.);f=mix(f,vec3(.80,.93,1.),clamp(g*1.4,0.,1.)*k);sjalv=g*.55*k;metall*=1.-g;
  }
/*EGNA*/  vec3 L=uSol,H=normalize(L+V),r=reflect(-V,N);float nl=max(dot(N,L),0.),nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
  vec3 dif=f*(mix(vec3(.30,.29,.24),vec3(.60,.66,.74),N.y*.5+.5)+vec3(.62,.58,.50)*nl);
  float sk=mix(6.,420.,b*b*b);vec3 blank=vec3(1.,.97,.9)*pow(max(dot(N,H),0.),sk)*mix(.03,1.9,b*b)*step(.001,nl);
  vec3 om=omgivning(r,b);om=mix(om,vec3(dot(om,vec3(.3,.5,.2)))*vec3(1.06,1.,.93),metall*.72);vec3 F0=mix(vec3(.045),f,metall),F=F0+(1.-F0)*fr*b;
  vec3 c=dif*(1.-metall*.94)+om*F*mix(.35,1.12,b)*(metall>.5?1.:.9)+blank*mix(vec3(1.),f*1.15,metall);
  c=c*mix(uTon,vec3(1.),.12)+f*sjalv;                  // tiden på dygnet, och det som lyser av sig självt
  gl_FragColor=vec4(c*uLjus,1.);
}`;
// närmaste cellen i ett ojämnt rutnät med n celler runt om: [avstånd till mitten, avstånd till nästa cells mitt, cellens slump]
const CELL = `
vec3 cell(vec2 p,float n){vec2 i=floor(p),g=fract(p);float d=9.,e=9.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=vec2(mod(i.x+o.x,n),i.y+o.y),r=o+vec2(h2(c+.5),h2(c+37.7))*.7+.15-g;float q=dot(r,r);if(q<d){e=d;d=q;k=h2(c+91.3);}else if(q<e)e=q;}return vec3(sqrt(d),sqrt(e),k);}
vec2 runt(float a,float s,float R,vec3 P,float n,float l){return R>.024?vec2(P.y+P.x*.6,s)/l:vec2((a/6.2832+.5)*n,s/l);}      // rutnätet runt spöet, och rakt från sidan på rullen
`;
function material(THREE) {
  const v = () => ({ value: new THREE.Vector3() }), t = x => ({ value: x });
  const uniforms = { uA: v(), uB: v(), uC: v(), uD: v(), uUpp: { value: new THREE.Vector3(0, 1, 0) }, uL: t(LANG), uRull: t(0), uVev: t(0), uKap: t(0), uPx: t(0), uTjock: t(1), uAxel: { value: new THREE.Vector2() }, uSol: { value: new THREE.Vector3(-.42, .74, -.52).normalize() }, uT: t(0), uLjus: t(1), uTon: t([1, 1, 1]), uOrto: t(0), uBlick: v() };
  const pixel = PIXEL.replace('/*EGNA*/', EGNA.map((kod, i) => `  ${i ? 'else ' : ''}if(typ==${14 + i}.){${kod}}\n`).join('')).replace('void main(){', EGNA.length ? CELL + 'void main(){' : 'void main(){');
  return new THREE.ShaderMaterial({ uniforms, vertexShader: HORN, fragmentShader: pixel, fog: false });
}
// linan längs spöet, från rullen genom öglorna till toppen (delar uniforms med spöet)
const linjemat = (THREE, m) => new THREE.ShaderMaterial({ uniforms: m.uniforms, transparent: true, fog: false,
  vertexShader: KURVA + `attribute float ank;void main(){vec3 C,X,Y,T;ram(max(ank,uKap),C,X,Y,T);vec2 p=vrid(position.xy,uRull);gl_Position=projectionMatrix*viewMatrix*vec4(C+X*p.x+Y*p.y+T*position.z,1.);}`,
  fragmentShader: 'uniform vec3 uTon;void main(){gl_FragColor=vec4(vec3(.95,.95,.90)*uTon,.8);}' });

// bygger spöet med ett visst id, lite i taget (byggSteg) eller på en gång (bygg). Okänt id ger bambuspöet.
function* byggSteg(THREE, id) {
  const F = Form(), d = (BYGG[id] || BYGG.bambu)(F), g = yield* F.geo(THREE), l = new THREE.BufferGeometry(), A = i => new THREE.BufferAttribute(new Float32Array(i), 1);
  l.setAttribute('position', new THREE.BufferAttribute(new Float32Array(d.lina.flatMap(p => [p[0], p[1], 0])), 3)); l.setAttribute('ank', A(d.lina.map(p => p[2])));
  return { id, geo: g, lina: l, axel: d.ank === undefined ? null : [d.y, d.s], rull: d.rull || 0, bojning: d.bojning || 1 };
}
const bygg = (THREE, id) => { const s = byggSteg(THREE, id); for (;;) { const r = s.next(); if (r.done) return r.value; } };
window.Spomodell = { LANG, RULLE, ID: Object.keys(NYA), bygg, byggSteg, material, linjemat };
})();
