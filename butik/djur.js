// ================= DELAR TILL DE ANDRA VÄRLDARNAS BETEN =================
// Fiskar, insekter, skaldjur, wobblers, skeddrag och jiggar som går att färga och forma om. Används av beten-<värld>.js.
// Precis som i beten.js: främre änden åt höger (x), y uppåt och z mot kameran.
import { THREE, V, M, stal, krokstal, massing, duk, farg, nat, ror, ring, trekrok, kropp, mjuk, fjall, svep, stra, slump, enkelkrok } from './beten.js';
const PI2 = Math.PI * 2, grupp = (...b) => { const g = new THREE.Group(); if (b.length) g.add(...b); return g; };
const lack = (f, o = {}) => M({ color: f, roughness: .24, clearcoat: 1, clearcoatRoughness: .08, ...o }), matt = (f, o = {}) => M({ color: f, roughness: .55, clearcoat: .25, ...o });
const sken = (f, e = f, i = .5) => M({ color: f, emissive: e, emissiveIntensity: i, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 });
const guld = M({ color: 0xffc94a, metalness: 1, roughness: .22 }), silver = M({ color: 0xe6edf2, metalness: 1, roughness: .16 }), koppar = M({ color: 0xe08a55, metalness: 1, roughness: .24 }), svartlack = lack(0x0b0c10, { roughness: .1 });
for (const m of [guld, silver, koppar, svartlack]) m.side = THREE.DoubleSide;      // svep() sätter det på allt den får. Här från början, så att en bild blir likadan vilka andra som än tas samtidigt
const boll = (x, y, z, r, m, sx = 1, sy = 1, sz = 1, seg = 28) => { const s = nat(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), m); s.position.set(x, y, z); s.scale.set(sx, sy, sz); return s; };
const lod = (x, b, h, stopp) => { const l = x.createLinearGradient(0, 0, 0, h); stopp.forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h); };      // färgerna uppifrån och ner: rygg till buk
const bula = (rita, b = 1024, h = 512) => duk(b, h, (x, w, q) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, q); rita(x, w, q); });
const prickar = (x, b, h, n, f, r0, r1, y0 = 0, y1 = 1, x0 = 0, x1 = 1) => { for (let i = 0; i < n; i++) { x.fillStyle = typeof f === 'function' ? f(i) : f; x.beginPath(); x.arc(slump(x0, x1) * b, slump(y0, y1) * h, slump(r0, r1), 0, 7); x.fill(); } };
const mjukkurva = (p, n) => { const k = new THREE.CatmullRomCurve3(p.map(q => V(...q)), false, 'centripetal'); return k.getPoints(n); };
// ett smalnande rör genom punkterna: ben, spröt, klor
const lem = (p, r0, r1, m, n = 60, k = 14) => svep(p.map(q => Array.isArray(q) ? V(...q) : q), t => (r0 + (r1 - r0) * t) * Math.min(1, .35 + 12 * Math.min(t, 1 - t)), t => (r0 + (r1 - r0) * t) * Math.min(1, .35 + 12 * Math.min(t, 1 - t)), m, n, k);
// ett ben med leder: raka bitar som smalnar, och en kula i varje led
function ben(p, r, m) { const g = grupp(); for (let i = 1; i < p.length; i++) { const a = V(...p[i - 1]), b = V(...p[i]), ra = r * Math.pow(.72, i - 1), rb = ra * (i === p.length - 1 ? .3 : .75); g.add(svep([a, a.clone().lerp(b, .5), b], t => (ra + (rb - ra) * t) * (1 + .25 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (i < 3 ? 1 : 0)), t => ra + (rb - ra) * t, m, 24, 12), boll(a.x, a.y, a.z, ra * 1.12, m, 1, 1, 1, 12)); } return g; }
// ögat på ett konstgjort bete: färgad iris, svart kant, pupill och en blänk
function oga(x, y, z, r, { iris = 0xffc928, vrid = .22, platt = .5, pupill = .56 } = {}) {
  const g = grupp(boll(0, 0, 0, r, lack(iris, { metalness: .3, roughness: .2 }), 1, 1, platt), boll(r * .06, 0, r * platt * .55, r * pupill, svartlack, 1, 1, platt), ring(0, 0, r * .07, r * .98, r * .14, matt(0x111418), 0)), b = boll(-r * .2, r * .3, r * platt * 1.05, r * .17, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1, 1, .4, 12);
  g.add(b); g.position.set(x, y, z); g.rotation.y = vrid; return g;
}
const svartoga = (x, y, z, r) => grupp(boll(x, y, z, r, svartlack), boll(x - r * .3, y + r * .4, z + r * .8, r * .22, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1, 1, .5, 10));

// en fena eller en vinge mellan två kanter, med strålar. f0 = färgen vid basen, f1 = i kanten. rita(x, b, h) målar i stället själv
function fena(bas, topp, { f0 = '#2a5f7a', f1 = '#6fb0c8', stralar = 14, stral = 'rgba(0,0,0,.28)', alfa = .92, vag = .02, glans = .8, rita, metall = 0 } = {}) {
  const n = 48, k = 12, A = mjukkurva(bas, n), B = mjukkurva(topp, n), P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const q = A[i].clone().lerp(B[i], j / k); q.z += Math.sin(i / n * stralar * PI2) * vag * j / k; P.push(q.x, q.y, q.z); U.push(i / n, j / k); }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const karta = farg(1024, 512, (x, b, h) => {
    if (rita) return rita(x, b, h);
    lod(x, b, h, [[0, f1], [1, f0]]); x.strokeStyle = stral; for (let i = 0; i <= stralar; i++) { const q = i / stralar * b; x.lineWidth = 9; x.beginPath(); x.moveTo(q, h); x.lineTo(q, 0); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(q, h * .5); x.lineTo(q + b / stralar * .4, 0); x.stroke(); }
  });
  return nat(g, M({ map: karta, transparent: true, opacity: alfa, roughness: .35, clearcoat: glans, metalness: metall, side: THREE.DoubleSide }));
}
// vinge av tunn hinna med ådror
const vinge = (bas, topp, { hinna = 'rgba(190,220,235,.45)', adra = 'rgba(40,32,24,.95)', flack, ...o } = {}) => fena(bas, topp, { vag: 0, alfa: 1, glans: 1, ...o, rita: (x, b, h) => {
  x.clearRect(0, 0, b, h); x.fillStyle = hinna; x.fillRect(0, 0, b, h); x.strokeStyle = adra; x.lineWidth = 14; x.strokeRect(0, 0, b, h); x.lineWidth = 7; for (const y of [.18, .38, .6, .8]) { x.beginPath(); x.moveTo(0, h * y); x.bezierCurveTo(b * .3, h * (y - .06), b * .7, h * (y + .06), b, h * y); x.stroke(); }
  x.lineWidth = 3.5; for (let i = 0; i < 90; i++) { const q = slump(0, b), y = slump(0, h * .9); x.beginPath(); x.moveTo(q, y); x.lineTo(q + slump(-14, 14), y + h * .16); x.stroke(); } if (flack) flack(x, b, h);
} });

// ---------- fiskar ----------
// h, d och c som i kropp(): halva höjden, halva tjockleken och mittens höjd efter t (0 = stjärtroten, 1 = nosen). rita(x, b, h) målar sidan, ryggen upptill
function fisk({ L = 2.4, h, d = t => h(t) * .5, c = () => 0, rita, fjallen = 'rgba(255,255,255,.28)', metall = .35, blank = .22, oga: o = { t: .87, y: .15, r: .13 }, stjart, fenor = [], bulig = 1 }) {
  const g = grupp(), karta = farg(1400, 640, (x, b, hh) => { rita(x, b, hh); if (fjallen) fjall(x, b, hh, fjallen, 20, b * .76); if (o) { x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 6; x.beginPath(); x.arc(b * (o.t - .14), hh * .5, hh * .3, -1, 1); x.stroke(); } });
  g.add(kropp(L, h, d, c, M({ map: karta, metalness: metall, roughness: blank, clearcoat: 1, clearcoatRoughness: .1, bumpMap: fjallen ? bula((x, b, hh) => fjall(x, b, hh, '#777', 20, b * .76), 1400, 640) : null, bumpScale: bulig })));
  const pa = (t, a) => V((t - .5) * L, c(t) + Math.cos(a) * h(t), Math.sin(a) * d(t));
  if (o) g.add(oga((o.t - .5) * L, c(o.t) + h(o.t) * o.y, d(o.t) * (o.ut || .86), o.r, { iris: 0xf3e2a0, ...o }));
  if (stjart) { const { f0, f1, langd = .7, hojd = .55, klyka = .45, ...r } = stjart, x0 = -L / 2 + .06, y0 = c(0), q = Math.max(h(0) * .9, .05); g.add(fena([[x0, y0 - q], [x0 - .05, y0], [x0, y0 + q]], [[x0 - langd, y0 - hojd], [x0 - langd * (1 - klyka), y0], [x0 - langd, y0 + hojd]], { f0, f1, stralar: 16, ...r })); }
  for (const { bas, topp, ...r } of fenor) g.add(fena(bas, topp, r)); g.pa = pa; return g;
}

// ---------- konstgjorda beten ----------
const KOGGE = (kraft = .62, topp = .92, r = .6) => t => r * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, topp))), kraft) + .012;
// en wobbler: målad kropp med öglor och krokar. nos: 'sked' (dyker), 'skal' (popper med urgröpt nos), 'propeller', eller inget
function wobbla({ L = 2.9, h = KOGGE(), d = t => h(t) * .64, c = t => .1 * Math.sin(t * Math.PI), rita, fjallen = 'rgba(255,255,230,.3)', fjallbula = true, metall = .12, blank = .3, oga: o = { t: .83, y: .22, r: .17 }, nos = 'sked', skal = 0xd3160e, krokar = [-.7, .42], bakkrok = false, lapp = 0xd5ecf8, sjalvljus = 0 }) {
  const g = grupp(), karta = farg(1400, 640, (x, b, hh) => { rita(x, b, hh); if (fjallen) fjall(x, b, hh, fjallen, 60, b * .72); });
  g.add(kropp(L, h, d, c, M({ map: karta, bumpMap: fjallen && fjallbula ? bula((x, b, hh) => fjall(x, b, hh, '#777', 60, b * .68), 1400, 640) : null, bumpScale: 1.2, roughness: blank, metalness: metall, clearcoat: 1, clearcoatRoughness: .06, emissive: sjalvljus ? 0xffffff : 0, emissiveMap: sjalvljus ? karta : null, emissiveIntensity: sjalvljus })));
  if (o) g.add(oga((o.t - .5) * L, c(o.t) + h(o.t) * o.y, d(o.t) * (o.ut || .93), o.r, o));
  const fram = L / 2, y1 = c(1);
  if (nos === 'sked') {
    const f = new THREE.Shape(); f.moveTo(0, -.17); f.lineTo(.5, -.25); f.quadraticCurveTo(.86, -.23, .86, 0); f.quadraticCurveTo(.86, .23, .5, .25); f.lineTo(0, .17); f.lineTo(0, -.17);
    const s = nat(new THREE.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelSize: .02, bevelThickness: .015, bevelSegments: 3, curveSegments: 24 }), M({ color: lapp, transparent: true, opacity: .66, roughness: .06, clearcoat: 1, metalness: .05, side: THREE.DoubleSide })); s.rotation.set(-1.05, 0, 0); const hall = grupp(s); hall.position.set(fram - .39, c(.87) - h(.87) * .85, .02); hall.rotation.z = -.72; hall.scale.setScalar(.86); g.add(hall);
  }
  if (nos === 'skal') {      // urgröpt nos: en liten skål
    const R = h(1), Rz = d(1), P = [], I = [], n = 14, k = 40; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const q = i / n, a = j / k * PI2; P.push(fram + .02 - .3 * R * (1 - q * q), y1 + Math.cos(a) * R * q, Math.sin(a) * Rz * q); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); g.add(nat(G, lack(skal, { side: THREE.DoubleSide }))); const r = nat(new THREE.TorusGeometry(1, .06, 10, 48), lack(skal)); r.rotation.y = Math.PI / 2; r.scale.set(Rz, R, 1); r.position.set(fram + .01, y1, 0); r.scale.z = .8; g.add(r);
  }
  const ox = nos === 'skal' ? fram - .22 : fram + .15; g.add(ring(ox + (nos === 'skal' ? .34 : 0), y1 + (nos === 'skal' ? 0 : -.05), 0, .085, .03, stal), ror([V(fram - .2, y1 - .02), V(ox + (nos === 'skal' ? .26 : -.08), y1 - .03)], .03, stal));
  const bx = -L / 2; if (nos === 'propeller') {
    g.add(ror([V(bx + .1, c(0)), V(bx - .62, c(0))], .03, stal), boll(bx - .12, c(0), 0, .09, guld), boll(bx - .42, c(0), 0, .07, guld)); for (const s of [1, -1]) { const p = kropp(.74, t => .2 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .86 * t)), .7), () => .022, () => 0, silver); p.rotation.set(s * .75, 0, s * Math.PI / 2); p.position.set(bx - .27, c(0) + s * .39, 0); g.add(p); }
    g.add(ring(bx - .7, c(0), 0, .08, .03, stal), trekrok(bx - .72, c(0) - .02, .95, .5, -Math.PI / 2 + .5));
  } else { g.add(ring(bx - .13, c(0) + .02, 0, .08, .03, stal), ror([V(bx + .06, c(0) + .02), V(bx - .05, c(0) + .02)], .03, stal)); if (bakkrok) g.add(trekrok(bx - .16, c(0), .95, .5, -Math.PI / 2 + .6)); }
  for (const x of krokar) { const t = x / L + .5, y = c(t) - h(t); g.add(ring(x, y - .02, 0, .06, .024, stal, Math.PI / 2), trekrok(x, y - .02, .92, x < 0 ? .5 : .25)); }
  return g;
}
// ett skeddrag: välvd plåt med bild på. form(t) = halva bredden, t = 0 baktill
function skeddrag({ L = 2.6, form = t => .5 * Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .75) + .02, djup = .3, rita, metall = 1, blank = .2, boj = .14, krok = true, bump, skimmer = 0 }) {
  const n = 70, k = 36, P = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const t = i / n, s = j / k * 2 - 1; P.push((t - .5) * L, s * form(t), djup * (1 - s * s) * Math.sin(Math.PI * (.1 + .8 * t)) + boj * Math.sin(t * PI2)); U.push(t, (s + 1) / 2); }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals();
  const g = grupp(nat(G, M({ map: farg(1400, 640, rita), metalness: metall, roughness: blank, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide, iridescence: skimmer, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 420], bumpMap: bump ? bula(bump, 1400, 640) : null, bumpScale: 2 })));
  g.add(ring(L / 2 + .06, 0, 0, .1, .03, stal, .4), ring(-L / 2 - .06, 0, 0, .1, .03, stal, .4)); if (krok) g.add(trekrok(-L / 2 - .14, 0, 1.1, .5, -Math.PI / 2 + .3)); return g;
}
// en jigg: blyhuvud med öga på en enkelkrok, och något mjukt bakom. svans(g) lägger dit fjädrar, trådar eller en gummikropp
function jigg({ huvud = lack(0xd3160e), r = .36, iris = 0xffc928, svans, krokm = krokstal }) {
  const g = grupp(), p = [V(.75, .05), V(0, 0), V(-1.2, -.02)]; for (let i = 1; i <= 12; i++) { const v = -Math.PI / 2 - i / 12 * Math.PI; p.push(V(-1.2 + Math.cos(v) * .42, .40 + Math.sin(v) * .42)); } p.push(V(-1.0, .85));
  g.add(ror(p, .052, krokm)); const s = nat(new THREE.ConeGeometry(.054, .32, 14), krokm); s.position.set(-.86, .87, 0); s.rotation.z = -1.45; g.add(s);
  g.add(kropp(r * 2.5, t => r * Math.pow(Math.sin(Math.PI * (.12 + .86 * Math.pow(t, .85))), .6), t => r * .86 * Math.pow(Math.sin(Math.PI * (.12 + .86 * Math.pow(t, .85))), .6), () => 0, huvud).translateX(.55)); g.add(ring(.62, r + .08, 0, .1, .036, krokm, .4)); g.add(oga(.72, .06, r * .76, r * .42, { iris }));
  if (svans) svans(g); return g;
}
// ett knippe fjädrar eller trådar bakåt från x0
const knippe = (n, x0, L, r, farger, { tjock = .024, spr = 1, djup = .7, sank = 0, y0 = 0 } = {}) => { const g = grupp(); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n), l = L * slump(.72, 1.05), y = Math.cos(a) * q, z = Math.sin(a) * q; g.add(stra(V(x0, y0 + y * r * .5, z * r * .5), V(x0 - l * .45, y0 + y * r * 1.3 * spr, z * r * 1.3 * djup), V(x0 - l, y0 + y * r * 1.7 * spr - sank * l, z * r * 1.6 * djup), tjock, farger[i % farger.length])); } return g; };

// ---------- insekter ----------
// en myra eller en termit. bak = bakkroppens material, blad = ett bladstycke i käkarna
function myra({ m = lack(0x9a3a1a), bak = m, stor = 1, blad, vingar }) {
  const g = grupp(); g.add(boll(.78, .06, 0, .3, m, 1.1, .92, 1.08), boll(.26, .02, 0, .2, m, 1.35, .9, .85), boll(-.12, 0, 0, .1, m), boll(-.29, .03, 0, .1, m, 1, 1.25, 1), kropp(.95 * stor, t => .34 * stor * Math.pow(Math.sin(Math.PI * (.04 + .93 * t)), .65), t => .33 * stor * Math.pow(Math.sin(Math.PI * (.04 + .93 * t)), .65), () => 0, bak).translateX(-.36 - .475 * stor));
  for (const z of [1, -1]) {
    g.add(svartoga(.92, .12, z * .27, .055)); g.add(ben([[.98, .16, z * .12], [1.24, .5, z * .28], [1.7, .42, z * .4]], .036, m)); g.add(lem([[1.02, -.05, z * .15], [1.2, -.1, z * .16], [1.28, -.14, z * .02]], .05, .02, m, 24, 10));
    for (const [x, x1, x2] of [[.42, .78, 1.05], [.26, .28, .3], [.1, -.24, -.55]]) g.add(ben([[x, -.06, z * .13], [(x + x1) / 2, .3, z * .5], [x1, -.18, z * .78], [x2, -.62, z * .98]], .052, m));
  }
  if (vingar) for (const z of [1, -1]) g.add(vinge([[.3, .18, z * .06], [-.4, .3, z * .2], [-1.75, .42, z * .32]], [[.22, .2, z * .1], [-.6, .34, z * .62], [-1.8, .44, z * .5]], vingar));
  if (blad) { const b = fena([[-.62, 0], [0, -.12], [.62, 0]], [[-.45, .72], [.02, 1.02], [.5, .66]], { f0: '#3f8f2a', f1: '#7fc93c', stralar: 7, stral: 'rgba(230,255,170,.5)', vag: .03, glans: .6 }); b.position.set(1.28, -.06, 0); b.rotation.set(.1, .5, .22); g.add(b); }
  return g;
}
// en skalbagge sedd snett uppifrån. skal = täckvingarna, hals = halsskölden
function skalbagge({ skal, hals, huvud = hals, benm = lack(0x14110d), L = 1.9, B = .82, H = .62, spr = 1 }) {
  const g = grupp(), f = t => Math.pow(Math.max(0, Math.sin(Math.PI * (.03 + .72 * Math.pow(t, .95)))), .55) * Math.pow(Math.min(1, t * 14 + .01), .5);
  g.add(kropp(L, t => H * f(t), t => B * f(t), () => .05, skal).translateX(-.35)); g.add(kropp(.66, t => H * .92 * Math.pow(Math.sin(Math.PI * (.28 + .6 * t)), .6), t => B * .88 * Math.pow(Math.sin(Math.PI * (.3 + .56 * t)), .6), () => .02, hals).translateX(.86));
  g.add(kropp(.5, t => .3 * Math.pow(Math.sin(Math.PI * (.2 + .72 * t)), .6), t => .4 * Math.pow(Math.sin(Math.PI * (.2 + .72 * t)), .6), () => -.04, huvud).translateX(1.28));
  for (const z of [1, -1]) {
    g.add(svartoga(1.32, .12, z * .32, .075)); g.add(ben([[1.42, .04, z * .2], [1.72, .2, z * .42], [2.02, .18, z * .5]], .034, benm)); g.add(boll(2.05, .18, z * .51, .07, benm, 1.5, .7, 1));
    for (const [x, x1, x2] of [[.86, 1.25, 1.62], [.3, .32, .3], [-.35, -.72, -1.15]]) g.add(ben([[x, -.12, z * B * .7], [(x * .6 + x1 * .4), .02, z * (B + .3) * spr], [x1, -.2, z * (B + .62) * spr], [x2, -.42, z * (B + .78) * spr]], .085, benm));
  }
  return g;
}
const skalkarta = (rita) => farg(1024, 512, rita);

// ---------- skaldjur ----------
// en klo: handen och två fingrar. Ligger längs x med spetsen åt höger
function klo(m, spets = m, gap = .3) {
  const g = grupp(kropp(.8, t => .28 * Math.pow(Math.sin(Math.PI * (.08 + .72 * t)), .6), t => .2 * Math.pow(Math.sin(Math.PI * (.08 + .72 * t)), .6), () => 0, m)); g.add(lem([[.24, -.1], [.62, -.17], [.96, -.04]], .15, .03, m, 40)); g.add(lem([[.2, .13], [.55, .2 + gap * .55], [.94, .06 + gap * .3]], .12, .025, m, 40)); g.add(boll(.95, -.04, 0, .035, spets), boll(.94, .06 + gap * .3, 0, .03, spets)); return g;
}
// en krabba sedd snett uppifrån och framifrån
function krabba({ m, ljus = m, spets = lack(0x1a1210), buk = m, taggar = 7, benm = m }) {
  const g = grupp(), s = kropp(2.1, t => .42 * Math.pow(Math.sin(Math.PI * (.03 + .94 * t)), .55), t => .78 * Math.pow(Math.sin(Math.PI * (.03 + .94 * t)), .6), () => 0, m); g.add(s);
  for (let i = 0; i < taggar; i++) for (const q of [1, -1]) { const v = (i + .6) / taggar * 1.25, x = q * Math.sin(v) * 1.02, z = Math.cos(v) * .76; const k = nat(new THREE.ConeGeometry(.055, .17, 10), ljus); k.position.set(x, .02, z); k.rotation.set(Math.PI / 2 * Math.cos(v), 0, -q * Math.PI / 2 * Math.sin(v)); g.add(k); }
  for (const q of [1, -1]) {
    g.add(ror([V(q * .22, .18, .66), V(q * .25, .42, .74)], .045, ljus)); g.add(svartoga(q * .25, .5, .76, .1)); g.add(stra(V(q * .1, .1, .76), V(q * .16, .24, 1.0), V(q * .3, .2, 1.2), .022, ljus));
    g.add(ben([[q * .78, 0, .42], [q * 1.28, .12, .85], [q * 1.42, .1, 1.05]], .15, benm)); const c = klo(m, spets, .36); c.position.set(q * 1.2, .12, 1.32); c.rotation.set(-1.15, q > 0 ? Math.PI : 0, q > 0 ? 0 : 0); c.scale.set(1.12, 1.12, 1.12); g.add(c);
    for (let i = 0; i < 4; i++) { const v = -.28 + i * .42, cx = q * Math.cos(v), cz = -Math.sin(v) + .22; g.add(ben([[cx * .88, -.05, cz * .55], [cx * 1.5, .34 - i * .04, cz * .95], [cx * 1.95, -.08, cz * 1.25 - .04], [cx * 2.28, -.52, cz * 1.42 - .05]], .105, benm)); }
  }
  return g;
}
// ---------- en groda, sittande och sedd från sidan ----------
function groda({ rita, m, tass = m, iris = 0xffc928, blank = .22, metall = .05 }) {
  const g = grupp(), karta = farg(1400, 640, rita), hud = M({ map: karta, roughness: blank, metalness: metall, clearcoat: 1, clearcoatRoughness: .08 });
  const b = kropp(2.3, t => .54 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 1.98 - .99), t < .5 ? 2.2 : 3.4)), .55), t => .62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 1.98 - .99), t < .5 ? 2.2 : 3)), .55), t => -.3 + .6 * t, hud); b.rotation.z = .1; g.add(b);
  for (const z of [1, -1]) {
    g.add(boll(.60, .66, z * .36, .22, m, 1.1, 1, .9)); g.add(oga(.66, .70, z * .5, .165, { iris, vrid: z > 0 ? .35 : 2.8, pupill: .6 }));
    // frambenet
    g.add(ben([[.55, -.02, z * .46], [.72, -.46, z * .72], [.98, -.78, z * .74]], .135, m)); for (const [dx, dz] of [[.3, -.12], [.34, .06], [.24, .22]]) { g.add(lem([[.96, -.8, z * .74], [.96 + dx * .6, -.82, z * .74 + dz * .6], [.96 + dx, -.84, z * .74 + dz]], .052, .032, tass, 20, 10), boll(.98 + dx, -.84, z * .74 + dz, .062, tass, 1, .7, 1, 14)); }
    // bakbenet: lår, smalben och en lång fot
    g.add(svep([V(-.72, -.2, z * .42), V(-.45, .06, z * .7), V(-.12, .02, z * .86)], t => .27 * (1 - .45 * t), t => .24 * (1 - .4 * t), m, 60, 20), svep([V(-.12, .02, z * .86), V(-.5, -.32, z * .92), V(-.86, -.66, z * .86)], t => .165 * (1 - .4 * t) * Math.min(1, .7 + t * 3), t => .15 * (1 - .4 * t), m, 60, 18), boll(-.12, .02, z * .86, .16, m), svep([V(-.86, -.66, z * .86), V(-.5, -.8, z * .98), V(-.12, -.84, z * 1.04)], t => .1 * (1 - .2 * t), t => .09, m, 40, 16), boll(-.86, -.66, z * .86, .105, m));
    for (const [dx, dz] of [[.36, -.12], [.46, .02], [.4, .16], [.24, .26]]) g.add(lem([[-.14, -.84, z * 1.04], [-.14 + dx * .6, -.86, z * 1.04 + dz * .6], [-.14 + dx, -.86, z * 1.04 + dz]], .055, .032, tass, 20, 10), boll(-.12 + dx, -.86, z * 1.04 + dz, .062, tass, 1, .7, 1, 14));
  }
  return g;
}
// ---------- flugor ----------
// en bunden fluga på krok. farger: kropp = [bakre, främre, rand], tradar = material till hackel, vinge och stjärt
function flugbete({ kropp: [k0, k1, rand], rib = guld, hackel, vingen, stjart, huvud = guld, tork = false, antal = 1, krok = krokstal, kroppm = {}, hl = [.75, 1.02], vl = [1.75, 2.35], tj = .02 }) {
  const g = grupp(), p = [V(1.35, .1), V(.4, .1), V(-.7, .1)]; for (let i = 1; i <= 12; i++) { const v = Math.PI / 2 + i / 12 * Math.PI; p.push(V(-.7 + Math.cos(v) * .5, -.4 + Math.sin(v) * .5)); } p.push(V(-.3, -.88)); g.add(ror(p, .05, krok), ring(1.47, .1, 0, .11, .04, krok));
  const s = nat(new THREE.ConeGeometry(.052, .34, 14), krok); s.position.set(-.14, -.85, 0); s.rotation.z = -1.4; g.add(s); const h = nat(new THREE.ConeGeometry(.04, .22, 10), krok); h.position.set(-.33, -.79, 0); h.rotation.z = 1; g.add(h);
  const f = t => .07 + .15 * Math.sin(Math.PI * Math.min(1, .12 + .75 * t)), kr = kropp(1.75, f, f, () => .1, M({ map: farg(2048, 32, (x, b, q) => { const l = x.createLinearGradient(0, 0, b, 0); l.addColorStop(0, k0); l.addColorStop(1, k1); x.fillStyle = l; x.fillRect(0, 0, b, q); x.fillStyle = rand; for (let i = 0; i < 46; i++) x.fillRect((i + .36) * b / 46, 0, b / 46 * .24, q); }), roughness: .7, sheen: 1, ...kroppm })); kr.position.x = .1; g.add(kr);
  for (let i = 0; i < 6; i++) { const x = -.62 + i * .25, t = (x - .1) / 1.75 + .5; g.add(ring(x, .1, 0, .005 + f(t), .022, rib, Math.PI / 2 - .25)); }
  for (let i = 0; i < 120 * antal; i++) { const a = slump(0, 6.283), l = slump(...hl), c = Math.cos(a), d = Math.sin(a), x = .92 + slump(-.12, .12); g.add(stra(V(x, .1 + c * .14, d * .14), V(x - (tork ? .02 : .12), .1 + c * l * .62, d * l * .62), V(x - (tork ? .1 : .48), .1 + c * l, d * l), tj, hackel[i % hackel.length])); }
  for (let i = 0; i < 85 * antal; i++) { const o = slump(-1, 1), l = slump(...vl); g.add(stra(V(.82, .22, o * .1), V(.2, (tork ? .55 : .72) + slump(0, .2), o * .25), V(.85 - l, (tork ? .5 : .62) + slump(-.12, tork ? .42 : .52), o * .42), tj * 1.05, vingen[i % vingen.length])); }
  for (let i = 0; i < 26; i++) g.add(stra(V(-.72, .12, 0), V(-1.05, .2, slump(-.1, .1)), V(slump(-1.65, -1.4), slump(-.02, .42), slump(-.2, .2)), tj, stjart[i % stjart.length]));
  if (huvud) g.add(boll(1.13, .1, 0, .17, huvud)); return g;
}
// ---------- en gräshoppa från sidan ----------
function grashoppa({ m, mage, lar = m, vingm, benm = m, rander = '#2c3a12' }) {
  const g = grupp(), lm = M({ map: farg(512, 256, (x, b, h) => { x.fillStyle = '#' + lar.color.getHexString(); x.fillRect(0, 0, b, h); x.strokeStyle = rander; x.lineWidth = 9; for (let i = 0; i < 11; i++) { const q = b * (.18 + i * .07); x.beginPath(); x.moveTo(q, h * .2); x.lineTo(q + 22, h * .5); x.lineTo(q, h * .8); x.stroke(); } }), roughness: .3, clearcoat: .8 });
  g.add(svep([V(-1.75, -.12), V(-1.0, -.1), V(0, 0), V(.5, .04)], t => .30 * Math.pow(Math.sin(Math.PI * (.04 + .55 * t)), .6) * (1 + .03 * Math.cos(t * 11 * PI2)), t => .24 * Math.pow(Math.sin(Math.PI * (.04 + .55 * t)), .6), mage, 200, 28)); g.add(kropp(.95, t => .42 * Math.pow(Math.sin(Math.PI * (.2 + .56 * t)), .6), t => .33 * Math.pow(Math.sin(Math.PI * (.2 + .56 * t)), .6), () => .04, m).translateX(.55)); g.add(boll(1.14, .02, 0, .34, m, .82, 1.18, .86), boll(1.24, -.26, 0, .17, m, .9, 1.1, 1));
  for (const z of [1, -1]) {
    g.add(svartoga(1.2, .2, z * .26, .115)); g.add(lem([[1.24, .34, z * .1], [1.75, .85, z * .22], [2.35, 1.0, z * .34]], .032, .012, benm, 40, 8));
    for (const [x, x1, x2] of [[.9, 1.3, 1.62], [.45, .55, .82]]) g.add(ben([[x, -.25, z * .2], [x1, -.42, z * .52], [x2 - .1, -.92, z * .55], [x2 + .1, -.98, z * .56]], .062, benm));
    const q = z * .42, l = kropp(1.75, t => .05 + .2 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .8 * t)), 1.1) * (.45 + .75 * t), t => .05 + .12 * Math.sin(Math.PI * Math.min(1, .1 + .8 * t)), () => 0, lm); l.position.set(-.52, .38, q); l.rotation.z = -.72; g.add(l); g.add(boll(-1.18, .96, q, .105, lar));
    g.add(svep([V(-1.18, .96, q), V(-1.3, .1, q * 1.05), V(-1.38, -.92, q * 1.1)], t => .062 * (1 - .35 * t), t => .055 * (1 - .35 * t), benm, 60, 12)); for (let i = 0; i < 7; i++) g.add(stra(V(-1.26 - i * .018, .5 - i * .19, q * 1.03), V(-1.36 - i * .018, .47 - i * .19, q * 1.03), V(-1.43 - i * .018, .42 - i * .19, q * 1.03), .022, benm)); g.add(ben([[-1.38, -.92, q * 1.1], [-1.1, -1.0, q * 1.12], [-.92, -1.0, q * 1.12]], .055, benm));
    if (vingm) g.add(fena([[.35, .02, z * .3], [-.8, -.06, z * .3], [-2.0, .06, z * .16]], [[.38, .36, z * .16], [-.8, .30, z * .16], [-2.05, .14, z * .14]], { vag: 0, ...vingm }));
  }
  return g;
}
// ---------- en kräfta sedd ovanifrån ----------
function krafta({ m, klom = m, spets = lack(0x2a1410), ljus = m, benm = m }) {
  const g = grupp(); g.add(kropp(1.5, t => .40 * Math.pow(Math.sin(Math.PI * (.12 + .8 * t)), .55), t => .40 * Math.pow(Math.sin(Math.PI * (.14 + .8 * t)), .6), () => 0, m).translateX(.35)); { const k = nat(new THREE.ConeGeometry(.12, .42, 12), m); k.position.set(1.22, .06, 0); k.rotation.z = -Math.PI / 2; g.add(k); }
  for (let i = 0; i < 6; i++) g.add(boll(-.46 - i * .235, .02 - i * i * .006, 0, .33 - i * .021, m, .52, .8, 1.02));
  for (const [v, s] of [[0, 1], [.5, 1], [-.5, 1], [.98, .92], [-.98, .92]]) { const f = boll(0, 0, 0, .27, v ? ljus : m, 1.15 * s, .16, .5), q = grupp(f); f.position.x = -.26; q.position.set(-1.72, -.12, 0); q.rotation.y = v; g.add(q); }
  for (const z of [1, -1]) {
    g.add(ror([V(1.0, .16, z * .16), V(1.1, .24, z * .2)], .04, m), svartoga(1.13, .28, z * .21, .075)); for (const [x, q] of [[1.15, .18], [1.0, .36]]) g.add(lem([[1.1, .05, z * .1], [1.7, .25, z * (q + .1)], [2.3 * x, .15, z * q * 3.2]], .024, .009, klom, 60, 8));
    g.add(ben([[.75, 0, z * .3], [1.0, .1, z * .72], [1.42, .06, z * .8]], .11, klom)); const k = klo(klom, spets, .42); k.position.set(1.86, .06, z * .78); k.rotation.set(-Math.PI / 2, 0, 0); k.scale.set(1.1, z * 1.1, 1.1); g.add(k);
    for (let i = 0; i < 4; i++) { const x = .55 - i * .24; g.add(ben([[x, -.05, z * .32], [x + .18 - i * .14, .1, z * .74], [x + .22 - i * .24, -.22, z * 1.12]], .05, benm)); }
  }
  return g;
}
// ---------- en ledad fisk: flera bitar med gångjärn emellan ----------
function ledfisk({ L = 3.2, h, d = t => h(t) * .5, rita, bitar = [[0, .2], [.215, .4], [.415, .63], [.645, 1]], vrid = [.22, -.2, .16, 0], oga: o = { t: .87, y: .16, r: .15 }, stjart, metall = .3, blank = .24, skimmer = 0, fjallen = 'rgba(255,255,255,.3)', fenor = [] }) {
  const g = grupp(), karta = farg(1600, 640, (x, b, hh) => { rita(x, b, hh); if (fjallen) fjall(x, b, hh, fjallen, 20, b * .78); }); let hall = g, x0 = 0;
  for (let i = bitar.length - 1; i >= 0; i--) {
    const [a, b] = bitar[i], dt = b - a, k = karta.clone(); k.needsUpdate = true; k.repeat.x = dt; k.offset.x = a; const kant = t => Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(t * 2 - 1) - (1 - .12 / dt * .5)) / (.12 / dt * .5), 2)), .5), e = i === bitar.length - 1 ? t => t > .5 ? 1 : kant(t) : kant;
    const q = grupp(), m = kropp(L * dt, t => Math.max(.006, h(a + dt * t) * (.12 + .88 * e(t))), t => Math.max(.006, d(a + dt * t) * (.12 + .88 * e(t))), () => 0, M({ map: k, metalness: metall, roughness: blank, clearcoat: 1, clearcoatRoughness: .08, iridescence: skimmer, iridescenceIOR: 1.6 }), 60, 48);
    q.position.set(i === bitar.length - 1 ? L / 2 : -x0, 0, 0); q.rotation.y = vrid[i]; m.position.x = -L * dt / 2; q.add(m); hall.add(q); const gap = i ? (a - bitar[i - 1][1]) * L : 0; if (i) q.add(ror([V(-L * dt + .06, .1 * h(a) / .3), V(-L * dt - gap - .06, .1 * h(a) / .3)], .035, stal), ror([V(-L * dt + .06, -.1 * h(a) / .3), V(-L * dt - gap - .06, -.1 * h(a) / .3)], .035, stal));
    if (i === bitar.length - 1 && o) { const xo = (o.t - 1) * L; q.add(oga(xo, h(o.t) * o.y, d(o.t) * (o.ut || .9), o.r, o)); q.add(ring(.1, 0, 0, .08, .03, stal), ror([V(-.1, 0), V(.03, 0)], .03, stal)); }
    for (const f of fenor) if (f.bit === i) { const w = fena(f.bas, f.topp, f); q.add(w); }
    if (i === 0 && stjart) { const { langd = .75, hojd = .6, klyka = .5, ...r } = stjart, xs = -L * dt + .05, y = h(0) * .8; q.add(fena([[xs, -y], [xs - .05, 0], [xs, y]], [[xs - langd, -hojd], [xs - langd * (1 - klyka), 0], [xs - langd, hojd]], { stralar: 14, ...r })); }
    x0 = L * dt + gap; hall = q;
  }
  return g;
}
export { groda, flugbete, grashoppa, krafta, ledfisk, THREE, PI2, grupp, lack, matt, sken, guld, silver, koppar, svartlack, boll, lod, bula, prickar, mjukkurva, lem, ben, oga, svartoga, fena, vinge, fisk, KOGGE, wobbla, skeddrag, jigg, knippe, myra, skalbagge, skalkarta, klo, krabba };
export * from './beten.js';
