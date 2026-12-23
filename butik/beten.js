// ================= BETENA I 3D =================
// En modell per bete i butiken (utrustning.js). Spelet laddar inte den här filen: bilderna prototyp/img/beten/<id>.webp tas av bilder.cjs.
// De andra världarnas beten ligger i beten-<värld>.js och är byggda av delarna här och i djur.js.
// Allt ligger längs x med främre änden åt höger; y är uppåt och z mot kameran. Bilden zoomas och centreras av sig själv.
import * as THREE from 'three';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), M = (o) => new THREE.MeshPhysicalMaterial(o);
const stal = M({ color: 0xc9d2da, metalness: 1, roughness: .22 }), krokstal = M({ color: 0x59636e, metalness: 1, roughness: .28 }), massing = M({ color: 0xffcf62, metalness: 1, roughness: .26 });
const duk = (b, h, rita) => { const c = document.createElement('canvas'); c.width = b; c.height = h; rita(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const farg = (b, h, rita) => { const t = duk(b, h, rita); t.colorSpace = THREE.SRGBColorSpace; return t; };
const nat = (g, m) => new THREE.Mesh(g, m);
function ror(p, r, m, slut = true) {           // ett rör genom punkterna med runda ändar
  const g = new THREE.Group(), k = new THREE.CatmullRomCurve3(p); g.add(nat(new THREE.TubeGeometry(k, p.length * 12, r, 12), m));
  if (slut) for (const q of [p[0], p[p.length - 1]]) { const s = nat(new THREE.SphereGeometry(r, 12, 10), m); s.position.copy(q); g.add(s); } return g;
}
const ring = (x, y, z, R, r, m, vrid = 0) => { const t = nat(new THREE.TorusGeometry(R, r, 12, 32), m); t.position.set(x, y, z); t.rotation.y = vrid; return t; };
// en böj med spets och hulling. Skaftet går neråt från (0,0), böjen åt höger
function krokben(l, R, r, m, g) {
  const p = [V(0, -l * .55)]; for (let i = 0; i <= 10; i++) { const v = Math.PI + i / 10 * Math.PI * 1.02; p.push(V(R + Math.cos(v) * R, -l + Math.sin(v) * R)); } p.push(V(R * 2.02, -l + R * .5)); g.add(ror(p, r, m));
  const s = nat(new THREE.ConeGeometry(r * 1.02, R * .75, 12), m); s.position.set(R * 2.03, -l + R * .82, 0); g.add(s);
  const h = nat(new THREE.ConeGeometry(r * .7, R * .5, 8), m); h.position.set(R * 1.84, -l + R * .42, 0); h.rotation.z = 2.55; g.add(h);
}
function trekrok(x, y, s, vrid = .35, luta = 0) {
  const g = new THREE.Group(); g.add(ring(0, -.09, 0, .085, .028, krokstal, .5)); g.add(ror([V(0, -.16), V(0, -.62)], .042, krokstal));
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); krokben(.55, .17, .036, krokstal, b); b.rotation.y = vrid + i * Math.PI * 2 / 3; g.add(b); }
  g.position.set(x, y, 0); g.scale.setScalar(s); g.rotation.z = luta; return g;
}
// yta runt x: h = höjd, d = djup, c = mittens höjd, alla efter t 0–1 från bakre till främre änden. u = t, v = 0 på ryggen och 1 på buken
function kropp(L, h, d, c, m, n = 90, k = 48) {
  const P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n; for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2; P.push((t - .5) * L, c(t) + Math.cos(a) * h(t), Math.sin(a) * d(t)); U.push(t, 1 - (1 - Math.cos(a)) / 2); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return nat(g, m);
}
const mjuk = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const fjall = (x, B, H, stil, x0 = 0, x1 = B) => { x.strokeStyle = stil; x.lineWidth = 3; for (let j = 0, y = -10; y < H; y += 17, j++) for (let i = x0 - 20 + (j % 2) * 14; i < x1; i += 28) { x.beginPath(); x.arc(i, y, 15, -1.25, 1.25); x.stroke(); } };

function wobbler() {
  const g = new THREE.Group(), L = 2.9, B = 1400, H = 640;
  const h = t => .6 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, .92))), .62) + .012, d = t => h(t) * .64, c = t => .1 * Math.sin(t * Math.PI);
  const karta = farg(B, H, (x, b, hh) => {
    const lg = (...s) => { const q = x.createLinearGradient(0, 0, 0, hh); s.forEach(([o, f]) => q.addColorStop(o, f)); return q; };
      x.fillStyle = lg([0, '#07361a'], [.16, '#0f6a33'], [.34, '#55b32e'], [.5, '#f1e02c'], [.68, '#ffc31f'], [.86, '#ff7a1c'], [1, '#e8480f']); x.fillRect(0, 0, b, hh);
      fjall(x, b, hh, 'rgba(255,255,210,.34)', 60, b * .72); fjall(x, b, hh * .3, 'rgba(0,30,10,.35)', 60, b * .72);
      x.fillStyle = 'rgba(5,32,15,.86)'; for (let i = 0; i < 6; i++) { const m = 190 + i * 142; x.beginPath(); x.moveTo(m - 34, 0); x.bezierCurveTo(m - 24, hh * .25, m + 12, hh * .4, m + 2, hh * .64); x.bezierCurveTo(m + 34, hh * .4, m + 40, hh * .2, m + 42, 0); x.fill(); }
      const q = x.createLinearGradient(b * .7, 0, b * .82, 0); q.addColorStop(0, 'rgba(214,44,16,0)'); q.addColorStop(.4, 'rgba(214,44,16,.95)'); q.addColorStop(1, 'rgba(214,44,16,0)'); x.fillStyle = q; x.fillRect(b * .7, hh * .36, b * .12, hh * .64);
    x.strokeStyle = 'rgba(0,0,0,.38)'; x.lineWidth = 7; x.beginPath(); x.arc(b * .7, hh * .5, hh * .3, -1, 1); x.stroke();
  });
  const bula = duk(B, H, (x, b, hh) => { x.fillStyle = '#fff'; x.fillRect(0, 0, b, hh); fjall(x, b, hh, '#777', 60, b * .68); });
  g.add(kropp(L, h, d, c, M({ map: karta, bumpMap: bula, bumpScale: 1.2, roughness: .34, metalness: .12, clearcoat: 1, clearcoatRoughness: .06 })));
  {                                       // ögat
    const t = .83, ox = (t - .5) * L, oy = c(t) + h(t) * .22, oz = d(t) * .93;
    const vit = nat(new THREE.SphereGeometry(.17, 32, 24), M({ color: 0xffc928, roughness: .2, clearcoat: 1, metalness: .3 })); vit.position.set(ox, oy, oz); vit.scale.z = .5; vit.rotation.y = .22; g.add(vit);
    const kant = ring(ox, oy, oz + .012, .167, .024, M({ color: 0x111418, roughness: .4 }), .22); g.add(kant);
    const pup = nat(new THREE.SphereGeometry(.096, 24, 18), M({ color: 0x050608, roughness: .05, clearcoat: 1 })); pup.position.set(ox + .012, oy, oz + .048); pup.scale.z = .5; pup.rotation.y = .22; g.add(pup);
    const gl = nat(new THREE.SphereGeometry(.03, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(ox - .03, oy + .05, oz + .1); gl.scale.z = .4; g.add(gl);
  }
  const f = new THREE.Shape(); f.moveTo(0, -.17); f.lineTo(.5, -.25); f.quadraticCurveTo(.86, -.23, .86, 0); f.quadraticCurveTo(.86, .23, .5, .25); f.lineTo(0, .17); f.lineTo(0, -.17);
  const sked = nat(new THREE.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelSize: .02, bevelThickness: .015, bevelSegments: 3, curveSegments: 24 }), M({ color: 0xd5ecf8, transparent: true, opacity: .66, roughness: .06, clearcoat: 1, metalness: .05, side: THREE.DoubleSide }));
  sked.rotation.set(-1.05, 0, 0); const hall = new THREE.Group(); hall.add(sked); hall.position.set(1.06, -.27, .02); hall.rotation.z = -.72; hall.scale.setScalar(.86); g.add(hall);
  g.add(ring(1.6, .05, 0, .085, .03, stal), ror([V(1.4, .04), V(1.52, .05)], .03, stal)); g.add(ring(-1.58, .02, 0, .08, .03, stal), ror([V(-1.4, .02), V(-1.5, .02)], .03, stal));
  for (const x of [-.7, .42]) { const t = x / L + .5, y = c(t) - h(t); g.add(ring(x, y - .02, 0, .06, .024, stal, Math.PI / 2), trekrok(x, y - .02, .92, x < 0 ? .5 : .25)); }
  g.rotation.z = .14; return { g };
}

function spinnare() {
  const g = new THREE.Group(); g.add(ror([V(-1.15, 0), V(1.5, 0)], .026, stal), ring(1.6, 0, 0, .1, .026, stal));
  const rod = M({ color: 0xd3160e, roughness: .12, clearcoat: 1 }), G = (x, r, m, sx = 1) => { const s = nat(new THREE.SphereGeometry(r, 28, 20), m); s.position.x = x; s.scale.x = sx; g.add(s); };
  G(.72, .1, massing); G(.5, .15, rod); G(.24, .13, massing, .8);
  g.add(kropp(1.15, t => .06 + .16 * Math.sin(Math.PI * Math.min(1, t * .62 + .3)), t => .06 + .16 * Math.sin(Math.PI * Math.min(1, t * .62 + .3)), () => 0, massing).translateX(-.44));
  for (const x of [-.75, -.5, -.25, 0]) { const r = ring(x, 0, 0, .17 + (x + .75) * .05, .03, x === -.5 || x === 0 ? rod : stal, Math.PI / 2); g.add(r); }
  // skeden: välvd, blank mässing
  const n = 40, P = [], I = [], L = 1.75; for (let i = 0; i <= n; i++) for (let j = 0; j <= 24; j++) { const t = i / n, s = j / 24 * 2 - 1, w = .47 * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.45)), .7) + .02; P.push(-t * L, s * w, .26 * (1 - s * s) * Math.sin(Math.PI * t)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 24; j++) { const a = i * 25 + j, b = a + 25; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setIndex(I); B.computeVertexNormals();
  const blad = new THREE.Group(); blad.add(nat(B, M({ color: 0xffd66b, metalness: 1, roughness: .2, clearcoat: 1, side: THREE.DoubleSide }))); blad.position.set(.93, .06, .1); blad.rotation.set(-.35, .12, -.5); g.add(blad, ring(.93, .05, .03, .09, .024, stal, 1.1));
  const kr = trekrok(-1.08, 0, 1.15, .4, -Math.PI / 2); g.add(kr);
  // röda fjädrar runt trekroken
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .1 + .2 * ((i * 7) % 11) / 11, l = .62 + .3 * ((i * 5) % 7) / 7; g.add(ror([V(-1.18, Math.cos(a) * .05, Math.sin(a) * .05), V(-1.18 - l * .5, Math.cos(a) * r * .75, Math.sin(a) * r * .75), V(-1.18 - l, Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15)], .022, i % 3 ? rod : M({ color: 0xff5a3c, roughness: .5 }), false)); }
  g.rotation.z = .42; return { g };
}

// en kropp längs en böjd bana: r = höjd i banans plan, rz = djup. u = längs med, v = runt (0 = utsidan)
function svep(punkter, r, rz, m, n = 420, kv = 26) {
  const bana = new THREE.CatmullRomCurve3(punkter), P = [], U = [], I = [], q = new THREE.Vector3(), T = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n; bana.getPointAt(t, q); bana.getTangentAt(t, T); const l = Math.hypot(T.x, T.y) || 1, nx = -T.y / l, ny = T.x / l; for (let j = 0; j <= kv; j++) { const a = j / kv * Math.PI * 2, c = Math.cos(a) * r(t), d = Math.sin(a) * rz(t); P.push(q.x + nx * c, q.y + ny * c, q.z + d); U.push(t, j / kv); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < kv; j++) { const a = i * (kv + 1) + j, b = a + kv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); m.side = THREE.DoubleSide; const x = nat(G, m); x.bana = bana; return x;
}
// ett smalnande strå genom tre punkter (fjädrar, känselspröt, ben)
function stra(a, b, c, r, m, n = 14) { const k = new THREE.QuadraticBezierCurve3(a, b, c); return svep(k.getPoints(6), t => r * (1 - t * .93), t => r * (1 - t * .93), m, n, 7); }
let fro = 11; const slump = (a = 0, b = 1) => { fro = fro * 16807 % 2147483647; return a + (b - a) * fro / 2147483647; };
const ringat = (stopp, linje, antal) => farg(2048, 32, (x, b, h) => { const l = x.createLinearGradient(0, 0, b, 0); stopp.forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h); x.fillStyle = linje; for (let i = 0; i < antal; i++) x.fillRect((i + .36) * b / antal, 0, b / antal * .24, h); });

function enkelkrok(R, m, r = .058) {
  const k = new THREE.Group(), p = [V(0, 1.15), V(0, .4), V(0, -.35)]; for (let i = 1; i <= 12; i++) { const v = Math.PI + i / 12 * Math.PI; p.push(V(R + Math.cos(v) * R, -.35 + Math.sin(v) * R)); } p.push(V(R * 2, -.1)); k.add(ror(p, r, m), ring(0, 1.28, 0, .13, .048, m));
  const s = nat(new THREE.ConeGeometry(r * 1.03, .34, 14), m); s.position.set(R * 2.0, .06, 0); k.add(s); const h = nat(new THREE.ConeGeometry(r * .78, .26, 10), m); h.position.set(R * 1.86, -.12, 0); h.rotation.z = 2.5; k.add(h); return k;
}
const maskkropp = (p, tjock, stopp, band, antal) => svep(p, ...[0, 0].map(() => t => tjock * Math.pow(Math.min(1, t * 14 + .03), .5) * Math.pow(Math.min(1, (1 - t) * 9 + .02), .6) * (1 + .12 * mjuk(band - .01, band + .01, t) * (1 - mjuk(band + .1, band + .12, t))) * (1 + .035 * Math.cos(t * antal * Math.PI * 2))),
  M({ map: ringat(stopp, 'rgba(50,4,8,.42)', antal), roughness: .32, clearcoat: .85, clearcoatRoughness: .2 }), 560);
function mask() {
  const g = new THREE.Group(); g.add(enkelkrok(.56, M({ color: 0x8d99a5, metalness: 1, roughness: .2 })));
  g.add(maskkropp([V(-1.62, .1, .1), V(-1.32, .44, .15), V(-.98, .3, .2), V(-.78, -.12, .2), V(-.4, -.24, .16), V(-.05, .18, -.12), V(.12, .5, -.2), V(.42, .42, 0), V(.42, .02, .16), V(.16, -.42, .22), V(.26, -.84, .05), V(.7, -.98, -.2), V(1.06, -.64, -.2), V(1.2, -.16, .1), V(1.5, .02, .2), V(1.78, -.2, .12), V(1.98, -.12, .1)],
    .165, [[0, '#7a2723'], [.12, '#b2463f'], [.4, '#c4544a'], [.64, '#b0443d'], [.665, '#e08068'], [.77, '#e08068'], [.79, '#a53b35'], [1, '#742420']], .665, 66));
  g.rotation.z = .06; return { g };
}
function nattkrypare() {     // tjock och saftig, hopslingrad utan krok
  const g = new THREE.Group();
  g.add(maskkropp([V(-1.75, -.35, 0), V(-1.35, -.72, 0), V(-.7, -.72, 0), V(-.3, -.25, .05), V(-.62, .22, .12), V(-1.05, .5, .1), V(-.8, .92, .05), V(-.2, .9, .05), V(.25, .5, .1), V(.4, -.05, .12), V(.62, -.6, .1), V(1.15, -.72, .05), V(1.5, -.3, .05), V(1.42, .25, .05), V(1.62, .66, .05), V(1.98, .74, 0)],
    .27, [[0, '#4a1f24'], [.15, '#743238'], [.5, '#86404a'], [.6, '#7a3640'], [.625, '#d08a70'], [.735, '#d08a70'], [.76, '#6e2c36'], [1, '#3c161c']], .625, 58));
  return { g };
}
function majs() {
  const g = new THREE.Group(), karta = farg(256, 256, (x, b, h) => { const l = x.createLinearGradient(0, 0, b, 0); [[0, '#fff0c0'], [.13, '#ffe07a'], [.32, '#ffcf2e'], [.75, '#ffc012'], [1, '#f7a600']].forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h); });
  const m = M({ map: karta, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 });
  const korn = (x, y, z, v, vy = 0, s = 1) => {
    const f = t => (.42 + .58 * mjuk(.0, .62, t)) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 4.2)), .5) + .008;
    const k = kropp(1.02, t => .52 * f(t), t => .36 * f(t), () => 0, m, 60, 40), P = k.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const px = P.getX(i), q = Math.hypot(P.getY(i) / .5, P.getZ(i) / .34); if (px > .3) P.setX(i, px - .13 * Math.max(0, 1 - q * 1.25)); } k.geometry.computeVertexNormals();      // den lilla gropen i toppen
    k.position.set(x, y, z); k.rotation.set(.25, vy, v); k.scale.setScalar(s); g.add(k);
  };
  korn(-1.12, -.42, 0, 2.75, .25); korn(1.12, -.42, 0, .4, -.3); korn(-.34, -.56, .28, 1.95, .2); korn(.5, -.5, .3, 1.1, -.25); korn(-.72, .3, .3, 1.35, .3); korn(.14, .34, .5, 1.75, -.2); korn(.95, .36, .2, 2.0, .25); korn(.05, 1.02, -.05, 1.2, .3, .95);
  return { g };
}
function larver() {
  const g = new THREE.Group(), m = M({ map: ringat([[0, '#d9bd84'], [.1, '#f0dfb4'], [.6, '#f8edcf'], [.92, '#ecd49c'], [1, '#c99b58']], 'rgba(150,105,50,.34)', 12), roughness: .3, clearcoat: .8, clearcoatRoughness: .15 }), mork = M({ color: 0x4a2a14, roughness: .3, clearcoat: 1 });
  const larv = (x, y, z, v, boj, s = 1) => { const r = t => .235 * Math.pow(Math.sin(Math.PI * (.035 + .93 * Math.pow(t, 1.15))), .5) * (1.12 - .5 * t) * (1 + .045 * Math.cos(t * 12 * Math.PI * 2)), k = new THREE.Group(); k.add(svep([V(-.72, boj), V(-.36, boj * .2), V(0, 0), V(.36, boj * .25), V(.72, boj)], r, r, m, 200)); const h = nat(new THREE.SphereGeometry(.05, 14, 10), mork); h.position.set(.725, boj, .01); k.add(h); k.position.set(x, y, z); k.rotation.z = v; k.scale.setScalar(s); g.add(k); };
  larv(-1.05, -.55, 0, .2, .16); larv(.98, -.56, 0, -.16 + Math.PI, -.16); larv(-.08, -.66, .35, .02, .14); larv(-.7, -.02, .42, 2.62, .2); larv(.62, -.02, .5, .42, -.16); larv(-.02, .42, .2, -.3, .2); larv(1.22, .3, .05, 2.3, .16, .95); larv(-1.3, .42, -.1, .75, -.18, .95); larv(.62, .82, -.1, .25, -.16, .95); larv(-.42, .86, -.15, 2.9, -.14, .95);
  return { g };
}
function fluga() {
  const g = new THREE.Group(), p = [V(1.35, .1), V(.4, .1), V(-.7, .1)]; for (let i = 1; i <= 12; i++) { const v = Math.PI / 2 + i / 12 * Math.PI; p.push(V(-.7 + Math.cos(v) * .5, -.4 + Math.sin(v) * .5)); } p.push(V(-.3, -.88)); g.add(ror(p, .05, krokstal), ring(1.47, .1, 0, .11, .04, krokstal));
  const s = nat(new THREE.ConeGeometry(.052, .34, 14), krokstal); s.position.set(-.14, -.85, 0); s.rotation.z = -1.4; g.add(s); const h = nat(new THREE.ConeGeometry(.04, .22, 10), krokstal); h.position.set(-.33, -.79, 0); h.rotation.z = 1; g.add(h);
  const kr = kropp(1.75, t => .07 + .15 * Math.sin(Math.PI * Math.min(1, .12 + .75 * t)), t => .07 + .15 * Math.sin(Math.PI * Math.min(1, .12 + .75 * t)), () => .1, M({ map: ringat([[0, '#2c1440'], [1, '#4a1f6c']], 'rgba(0,0,0,.5)', 46), roughness: .7, sheen: 1 })); kr.position.x = .1; g.add(kr);
  for (let i = 0; i < 6; i++) { const x = -.62 + i * .25, t = (x - .1) / 1.75 + .5; g.add(ring(x, .1, 0, .075 + .155 * Math.sin(Math.PI * Math.min(1, .12 + .75 * t)), .022, massing, Math.PI / 2 - .25)); }
  const lila = [0x7a35c4, 0x9a55e0, 0x5a2196].map(f => M({ color: f, roughness: .5, sheen: 1, sheenColor: new THREE.Color(0xd9b0ff), clearcoat: .3 })), rosa = M({ color: 0xff5aa0, roughness: .5 }), gul = M({ color: 0xffc93c, roughness: .5 });
  for (let i = 0; i < 120; i++) { const a = slump(0, 6.283), l = slump(.75, 1.02), c = Math.cos(a), d = Math.sin(a), x = .92 + slump(-.1, .1); g.add(stra(V(x, .1 + c * .14, d * .14), V(x - .12, .1 + c * l * .62, d * l * .62), V(x - .48, .1 + c * l, d * l), .019, lila[i % 3])); }       // hacklet
  for (let i = 0; i < 80; i++) { const o = slump(-1, 1), l = slump(1.75, 2.35); g.add(stra(V(.85, .22, o * .1), V(.2, .72 + slump(0, .2), o * .25), V(.85 - l, .62 + slump(-.12, .52), o * .42), .021, i % 5 ? lila[(i + 1) % 3] : rosa)); }      // vingen
  for (let i = 0; i < 26; i++) g.add(stra(V(-.72, .12, 0), V(-1.05, .2, slump(-.1, .1)), V(slump(-1.65, -1.4), slump(-.02, .42), slump(-.2, .2)), .02, i % 3 ? gul : rosa));      // stjärten
  const hu = nat(new THREE.SphereGeometry(.17, 28, 20), massing); hu.position.set(1.13, .1, 0); g.add(hu);
  g.rotation.z = .12; return { g };
}
// en räka. Färgerna går att byta: skal = ryggen, sidan, mitten (färger), kant = [ljus, mitt, mörk] på varje led, prick, orange och ljus = benen
function raka({ skal: sf = ['#ff7a48', '#ffa583', '#ffd9c6'], kant = ['rgba(255,240,228,.85)', 'rgba(255,170,130,.2)', 'rgba(226,70,30,.55)'], prick = '222,66,28', orange: of = 0xff7d4d, ljus: lf = 0xffb08e, extra } = {}) {
  const k = new THREE.Group(), seg = 7, saga = t => { const q = (t - .3) / .7 * seg; return t < .3 ? 0 : 1 - (q - Math.floor(q)); };
  const p = []; for (let i = 0; i <= 14; i++) { const v = 2.55 - i / 14 * 3.75; p.push(V(Math.cos(v) * (.92 - i * .012), Math.sin(v) * (.88 - i * .01))); }
  const r = t => (.335 * Math.pow(Math.min(1, t * 5 + .12), .5) * (1 - .66 * Math.pow(t, 1.7))) * (1 + .1 * saga(t));
  const karta = farg(1024, 256, (x, b, h) => { const l = x.createLinearGradient(0, 0, 0, h); [[0, sf[0]], [.3, sf[1]], [.5, sf[2]], [.7, sf[1]], [1, sf[0]]].forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h); for (let i = 0; i < seg; i++) { const q = b * (.3 + .7 * i / seg), w = x.createLinearGradient(q, 0, q + b * .1, 0); w.addColorStop(0, kant[0]); w.addColorStop(.35, kant[1]); w.addColorStop(.9, kant[2]); x.fillStyle = w; x.fillRect(q, 0, b * .1, h); }
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${prick},${slump(.12, .4)})`; x.beginPath(); x.arc(slump(0, b), slump(0, h), slump(1, 3.4), 0, 7); x.fill(); } });
  const skal = M({ map: karta, roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }), orange = M({ color: of, roughness: .3, clearcoat: .8 }), ljus = M({ color: lf, roughness: .35, clearcoat: .6 });
  const kr = svep(p.reverse().reverse(), r, t => r(t) * .74, skal, 300); k.add(kr);
  const vid = (t, n, z = 0) => { const q = kr.bana.getPointAt(t), T = kr.bana.getTangentAt(t); return V(q.x - T.y * n, q.y + T.x * n, z); };
  // stjärtfenan
  for (const [v, s] of [[-.75, .8], [-.38, .95], [0, 1], [.38, .95], [.75, .8]]) { const f = nat(new THREE.SphereGeometry(.3, 24, 16), orange), q = vid(1, 0), T = kr.bana.getTangentAt(1), a = Math.atan2(T.y, T.x) + v; f.scale.set(1 * s, .36, .1); f.position.set(q.x + Math.cos(a) * .24, q.y + Math.sin(a) * .24, v * .1); f.rotation.z = a; k.add(f); }
  // ben, ögon, horn och känselspröt. Insidan av böjen är negativ
  const S = -1; for (let i = 0; i < 6; i++) for (const z of [.12, -.1]) { const t = .1 + i * .045; k.add(stra(vid(t, S * .2, z), vid(t + .03, S * .5, z * 1.8), vid(t - .05, S * .74, z), .034, i % 2 ? orange : ljus)); }
  for (let i = 0; i < 5; i++) { const t = .42 + i * .095; k.add(stra(vid(t, S * .2, .08), vid(t + .03, S * .36, .12), vid(t + .055, S * .46, .06), .05, ljus)); }
  const o = nat(new THREE.SphereGeometry(.085, 20, 16), M({ color: 0x0c0c10, roughness: .05, clearcoat: 1 })); o.position.copy(vid(.045, .1, .23)); k.add(o);
  k.add(stra(vid(.1, .24, .02), vid(-0 + .0, .3, .02), vid(0, .22, 0).add(kr.bana.getTangentAt(0).multiplyScalar(-.42)), .05, orange));
  const b0 = vid(.01, .02, .1), T0 = kr.bana.getTangentAt(0).multiplyScalar(-1); for (const [a, l, z] of [[.9, 1.25, .1], [.35, 1.5, .15], [-.3, .5, .1], [-.55, .42, .12]]) { const d = V(T0.x * Math.cos(a) - T0.y * Math.sin(a), T0.x * Math.sin(a) + T0.y * Math.cos(a)); k.add(stra(b0, b0.clone().add(V(T0.x * l * .45, T0.y * l * .45, z)), b0.clone().add(d.multiplyScalar(l)), .024, orange, 24)); }
  if (extra) extra(k, vid, kr.bana); return k;
}
function rakor() {
  const g = new THREE.Group();
  const b = raka(); b.position.set(.82, -.1, -.45); b.rotation.set(0, 0, -.5); b.scale.setScalar(.92); const a = raka(); a.position.set(-.62, .02, .35); g.add(b, a);
  return { g };
}
function pirk() {
  const g = new THREE.Group(), L = 2.75, f = t => Math.pow(Math.sin(Math.PI * Math.pow(t * .985 + .01, .7)), .8) + .03;
  const fjallbild = (x, b, h) => fjall(x, b, h, 'rgba(255,255,255,.5)', 40, b * .8);
  const karta = farg(1400, 640, (x, b, h) => { const l = x.createLinearGradient(0, 0, 0, h); [[0, '#0d3f86'], [.2, '#1f74c4'], [.34, '#7fc0ea'], [.42, '#f3f7fa'], [.75, '#e3e9ee'], [1, '#c3ccd4']].forEach(([o, c]) => l.addColorStop(o, c)); x.fillStyle = l; x.fillRect(0, 0, b, h); fjallbild(x, b, h); x.fillStyle = '#d8231a'; x.beginPath(); x.ellipse(b * .8, h * .56, 34, h * .2, 0, 0, 7); x.fill(); });
  const bula = duk(1400, 640, (x, b, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, b, h); fjall(x, b, h, '#666', 40, b * .8); });
  // kantig genomskärning: slipade sidor som blänker var för sig
  const n = 90, k = 72, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n; for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = v => Math.sign(v) * Math.pow(Math.abs(v), 1.45); P.push((t - .5) * L, q(c) * .42 * f(t), q(s) * .36 * f(t)); U.push(t, 1 - (1 - c) / 2); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); g.add(nat(G, M({ map: karta, metalness: .82, roughness: .2, bumpMap: bula, bumpScale: 1, clearcoat: 1, clearcoatRoughness: .05 })));
  const v = nat(new THREE.SphereGeometry(.105, 24, 18), M({ color: 0xffdf4a, roughness: .15, clearcoat: 1 })); v.position.set(1.02, .05, .13); v.scale.z = .5; g.add(v); const pu = nat(new THREE.SphereGeometry(.058, 18, 14), M({ color: 0x050608, roughness: .05 })); pu.position.set(1.03, .05, .165); pu.scale.z = .5; g.add(pu);
  g.add(ring(1.47, 0, 0, .11, .032, stal, .3), ring(-1.46, 0, 0, .11, .032, stal, .3)); const kr = trekrok(-1.56, 0, 1.1, .5, -Math.PI / 2 + .35); g.add(kr);
  g.rotation.z = .42; return { g };
}
function sillbit() {
  const g = new THREE.Group();
  const skinn = farg(900, 640, (x, b, h) => { const l = x.createLinearGradient(0, 0, 0, h); [[0, '#123a5c'], [.2, '#1f6a8f'], [.34, '#63a9bd'], [.44, '#dfe9ee'], [.75, '#f7fafb'], [1, '#d5dee4']].forEach(([o, c]) => l.addColorStop(o, c)); x.fillStyle = l; x.fillRect(0, 0, b, h); fjall(x, b, h, 'rgba(70,110,140,.4)', 0, b); }), bula = duk(900, 640, (x, b, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, b, h); fjall(x, b, h, '#666', 0, b); });
  const kott = farg(512, 512, (x, b, h) => { x.fillStyle = '#e88f86'; x.fillRect(0, 0, b, h); const l = x.createRadialGradient(b / 2, h * .45, 20, b / 2, h / 2, b * .52); l.addColorStop(0, '#d8665f'); l.addColorStop(.3, '#f0a398'); l.addColorStop(.8, '#f6bdb0'); l.addColorStop(1, '#dfa49c'); x.fillStyle = l; x.fillRect(0, 0, b, h);
    x.strokeStyle = 'rgba(255,240,232,.75)'; x.lineWidth = 9; for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { x.beginPath(); x.ellipse(b / 2 + s * 18, h * .47, i * 40, i * 46, 0, s > 0 ? -1.25 : Math.PI - 1.25, s > 0 ? 1.25 : Math.PI + 1.25); x.stroke(); }
    x.strokeStyle = 'rgba(190,70,66,.8)'; x.lineWidth = 7; x.beginPath(); x.moveTo(b / 2, h * .06); x.lineTo(b / 2, h * .96); x.stroke(); x.fillStyle = '#fff4ea'; x.beginPath(); x.arc(b / 2, h * .46, 30, 0, 7); x.fill(); x.fillStyle = '#c3524c'; x.beginPath(); x.arc(b / 2, h * .46, 13, 0, 7); x.fill(); });
  const L = 2.1, h = t => .74 * (1 - .8 * Math.pow(t, 1.35)), d = t => .46 * (1 - .84 * Math.pow(t, 1.25)), c = t => .1 * t;
  const kr = kropp(L, h, d, c, M({ map: skinn, bumpMap: bula, bumpScale: 1.4, metalness: .4, roughness: .24, clearcoat: 1, side: THREE.DoubleSide }), 60, 60); g.add(kr);
  const kv = 60, r = 14, Q = [], W = [], J = []; for (let i = 0; i <= r; i++) for (let j = 0; j <= kv; j++) { const a = j / kv * Math.PI * 2, q = i / r, y = Math.cos(a), z = Math.sin(a); Q.push(-L / 2 - .07 * (1 - q * q), y * q * h(0), z * q * d(0)); W.push(.5 + z * q * .47, .5 + y * q * .49); } for (let i = 0; i < r; i++) for (let j = 0; j < kv; j++) { const a = i * (kv + 1) + j, b = a + kv + 1; J.push(a, a + 1, b, b, a + 1, b + 1); }
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); F.setAttribute('uv', new THREE.Float32BufferAttribute(W, 2)); F.setIndex(J); F.computeVertexNormals(); g.add(nat(F, M({ map: kott, roughness: .28, clearcoat: .8, clearcoatRoughness: .2, side: THREE.DoubleSide })));
  const fena = (p, x, y, m) => { const f = new THREE.Shape(); f.moveTo(...p[0]); for (let i = 1; i < p.length; i += 2) f.quadraticCurveTo(...p[i], ...p[i + 1]); const q = nat(new THREE.ExtrudeGeometry(f, { depth: .02, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }), m); q.position.set(x, y, -.01); g.add(q); };
  const fm = M({ color: 0x4d7c96, roughness: .35, clearcoat: .8, metalness: .25 }), stral = M({ color: 0x2c566f, roughness: .5 });
  fena([[-.12, -.12], [.3, -.2], [.92, -.78], [.72, -.22], [.52, .02], [.74, .34], [.98, .92], [.34, .4], [-.12, .16], [-.2, 0], [-.12, -.12]], 1.05, .08, fm);
  for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1, y = q * .72; g.add(stra(V(1.02, .1 + q * .1, .02), V(1.36, .1 + y * .42, .03), V(1.52 + Math.abs(q) * .36, .1 + y, .03), .016, stral)); }
  fena([[-.1, 0], [.1, -.3], [.62, -.26], [.42, -.1], [.36, .06], [.1, .06], [-.1, 0]], -.05, -.42, fm);
  g.rotation.set(.05, .78, .16); return { g };
}
const prickig = (bas, prick) => farg(1024, 512, (x, b, h) => { const l = x.createLinearGradient(0, 0, 0, h); bas.forEach(([o, c]) => l.addColorStop(o, c)); x.fillStyle = l; x.fillRect(0, 0, b, h); for (let i = 0; i < 520; i++) { const y = Math.pow(slump(), 1.5) * h; x.fillStyle = prick.replace('A', slump(.2, .65).toFixed(2)); x.beginPath(); x.arc(slump(0, b), y, slump(2, 7), 0, 7); x.fill(); } });
function blackfisk() {
  const g = new THREE.Group(), hud = M({ map: prickig([[0, '#a93f86'], [.4, '#d477b2'], [.75, '#f3b6d6'], [1, '#e79ac6']], 'rgba(112,20,84,A)'), roughness: .28, clearcoat: 1, clearcoatRoughness: .12 }), arm = M({ color: 0xd06cab, roughness: .3, clearcoat: .9 }), arm2 = M({ color: 0xe697c8, roughness: .3, clearcoat: .9 });
  const mantel = kropp(1.75, t => .5 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), .62) * (.86 + .14 * Math.min(1, t * 4)) + .012, t => .44 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), .62) * (.86 + .14 * Math.min(1, t * 4)) + .012, () => 0, hud); mantel.position.x = .75; g.add(mantel);
  for (const s of [1, -1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(-.2, .62, -.72, .56); f.quadraticCurveTo(-1.02, .36, -1.05, 0); f.lineTo(0, 0); const x = nat(new THREE.ExtrudeGeometry(f, { depth: .04, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 24 }), arm2); x.position.set(1.62, s * .1, -.02); x.scale.y = s; x.rotation.x = s * -.25; g.add(x); }
  const hu = nat(new THREE.SphereGeometry(.36, 32, 24), hud); hu.position.set(-.28, 0, 0); hu.scale.set(1.05, .98, .95); g.add(hu); g.add(ring(-.1, 0, 0, .39, .05, arm2, Math.PI / 2));
  const o = nat(new THREE.SphereGeometry(.16, 28, 20), M({ color: 0xfff3d2, roughness: .15, clearcoat: 1 })); o.position.set(-.33, .07, .29); o.scale.z = .55; g.add(o); const pu = nat(new THREE.SphereGeometry(.1, 20, 16), M({ color: 0x07070c, roughness: .04, clearcoat: 1 })); pu.position.set(-.34, .07, .355); pu.scale.z = .5; g.add(pu); const gl = nat(new THREE.SphereGeometry(.032, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(-.37, .12, .41); g.add(gl);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283, y = Math.cos(a), z = Math.sin(a), l = 1.12 + .22 * Math.sin(i * 2.3); const p = [0, 1, 2, 3, 4].map(q => V(-.5 - q / 4 * l, y * (.2 + q * .1) + .12 * Math.sin(q * 1.7 + i), z * (.18 + q * .055))); g.add(svep(p, t => .095 * (1 - t * .86), t => .095 * (1 - t * .86), i % 2 ? arm : arm2, 90, 14)); }
  for (const s of [1, -1]) { const p = [V(-.5, s * .06, .2), V(-1.1, s * .2, .3), V(-1.7, s * .1 + .06, .3), V(-2.15, s * .32 + .02, .25)]; g.add(svep(p, t => .05 + .06 * mjuk(.72, .86, t) * (1 - mjuk(.93, 1, t)), t => .05 + .05 * mjuk(.72, .86, t) * (1 - mjuk(.93, 1, t)), arm, 110, 14)); }
  g.rotation.set(.1, .12, .36); return { g };
}
function lysbete() {       // självlysande jigg med tentakler av silikon
  const g = new THREE.Group(), sken = (f, e, i = 1) => M({ color: f, emissive: e, emissiveIntensity: i, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 });
  const karta = farg(1024, 512, (x, b, h) => { const l = x.createLinearGradient(0, 0, 0, h); [[0, '#0fb79f'], [.3, '#3ff0cf'], [.55, '#d8fff4'], [.8, '#5ff5d6'], [1, '#12b8a2']].forEach(([o, c]) => l.addColorStop(o, c)); x.fillStyle = l; x.fillRect(0, 0, b, h); fjall(x, b, h, 'rgba(255,255,255,.55)', 40, b * .7); });
  const m = M({ map: karta, emissive: 0xffffff, emissiveMap: karta, emissiveIntensity: .5, roughness: .14, clearcoat: 1 }); const kr = kropp(1.75, t => .46 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + .84 * Math.pow(t, 1.1))), .7) + .02, t => .36 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + .84 * Math.pow(t, 1.1))), .7) + .02, () => 0, m); kr.position.x = .55; g.add(kr);
  const v = nat(new THREE.SphereGeometry(.17, 28, 20), M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .25, roughness: .1, clearcoat: 1 })); v.position.set(.98, .08, .27); v.scale.z = .5; v.rotation.y = .3; g.add(v); const pu = nat(new THREE.SphereGeometry(.1, 22, 16), M({ color: 0x06131a, roughness: .04, clearcoat: 1 })); pu.position.set(1.0, .08, .34); pu.scale.z = .5; g.add(pu);
  g.add(ring(1.5, 0, 0, .11, .034, stal, .3), ring(-.3, 0, 0, .24, .06, sken(0xffffff, 0x9ffff0, .5), Math.PI / 2));
  const s1 = sken(0x35e8c8, 0x18cfae, .55), s2 = sken(0xc6fff2, 0x7ff5e0, .55); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, y = Math.cos(a), z = Math.sin(a), l = 1.15 + .25 * Math.sin(i * 1.9), p = [0, 1, 2, 3, 4].map(q => V(-.32 - q / 4 * l, y * (.2 + q * .085) + .07 * Math.sin(q * 1.5 + i * 1.3), z * (.18 + q * .06))); g.add(svep(p, t => .058 * (1 - t * .7), t => .058 * (1 - t * .7), i % 2 ? s1 : s2, 70, 12)); }
  g.add(trekrok(-1.0, 0, 1.15, .45, -Math.PI / 2)); g.rotation.z = .36; return { g, sken: '70,240,210' };
}

const MODELLER = { mask, majs, larver, spinnare, fluga, nattkrypare, rakor, wobbler, pirk, sillbit, blackfisk, lysbete };
// delarna, till de andra världarna. nySlump = samma slump varje gång, så att en bild blir likadan även när den tas ensam
const nySlump = n => { fro = n; };
export { MODELLER, THREE, V, M, stal, krokstal, massing, duk, farg, nat, ror, ring, krokben, trekrok, kropp, mjuk, fjall, svep, stra, slump, nySlump, ringat, enkelkrok, maskkropp, prickig, raka };
