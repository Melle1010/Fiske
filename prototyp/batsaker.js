// ================= SAKERNA PÅ BÅTEN I 3D: flaggor, troféer och prylar =================
// Varje sak är en funktion som ger en THREE.Group med botten i origo. Var den hamnar på båten står i stallSak längst ner.
// Används i vyn där man ändrar båtens utseende (batvy.js) och i 3D-vyn när man fiskar (pov3d.js).
// Sakerna från de andra världarna byggs i batsaker-varldar.js, med verktygen härifrån (VERKTYG), och läggs in med lagg().
import * as THREE from './tre.js';

const { ror, rundLada, linj } = window.BAT3D;
const lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hash = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, roughness = .5, metalness = 0, mer = {}) => new THREE.MeshStandardMaterial({ color: linj(color), roughness, metalness, ...mer });
const lack = (color, mer = {}) => new THREE.MeshPhysicalMaterial({ color: linj(color), roughness: .35, clearcoat: 1, clearcoatRoughness: .1, ...mer });
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const grupp = (...d) => { const g = new THREE.Group(); g.add(...d); return g; };
let fin = 1;                                // hur många sidor runda former har: 1 i vyn där man designar, mindre i 3D-vyn när man fiskar (iSpelet)
const klot = (r, b = 24, h = 16) => new THREE.SphereGeometry(r, Math.max(6, Math.round(b * fin)), Math.max(5, Math.round(h * fin)));
const svarv = (p, n = 48) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), Math.round(n * fin));
const slang = (pkt, r, n = 40, sluten = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt, sluten), n > 100 ? n : Math.round(n * fin), r, fin < 1 ? 6 : 10, sluten);
const bild = (w, h, rita, mer = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return Object.assign(t, mer); };

const MASSING = () => std(0xf0bd68, .26, 1, { emissive: linj(0x241300) }), JARN = () => std(0x34383e, .5, .7), REP = () => std(0xcdb88c, .9);
const SOCKEL = () => lack(0x5a2f1b, { roughness: .4 });
const uT = { value: 0 };                    // klockan, för allt som rör sig
const klocka = uT;

// ---------- flaggor ----------
const kors = (bak, kors1, kors2) => (x, w, h) => {
  x.fillStyle = bak; x.fillRect(0, 0, w, h);
  const cx = w * .36, cy = h / 2;
  for (const [farg, b] of [[kors1, .2], kors2 && [kors2, .1]].filter(Boolean)) { x.fillStyle = farg; x.fillRect(cx - h * b / 2, 0, h * b, h); x.fillRect(0, cy - h * b / 2, w, h * b); }
};
function ritaFisk(x, cx, cy, s, farg) {
  x.fillStyle = farg; x.beginPath(); x.moveTo(cx + s, cy); x.bezierCurveTo(cx + s * .55, cy - s * .62, cx - s * .25, cy - s * .55, cx - s * .62, cy - s * .06);
  x.lineTo(cx - s * 1.05, cy - s * .42); x.quadraticCurveTo(cx - s * .86, cy, cx - s * 1.05, cy + s * .42); x.lineTo(cx - s * .62, cy + s * .06); x.bezierCurveTo(cx - s * .25, cy + s * .55, cx + s * .55, cy + s * .62, cx + s, cy); x.fill();
}
const FLAGGOR = {
  sverige: kors('#1062ae', '#fccb16'), norge: kors('#c8232f', '#ffffff', '#15306b'), danmark: kors('#cf1f33', '#ffffff'), finland: kors('#ffffff', '#1c4f9c'), skane: kors('#cf2b2b', '#fccb16'),
  fiske(x, w, h) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b7fc0'); g.addColorStop(1, '#14507f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    ritaFisk(x, w * .53, h * .46, h * .34, '#ffffff'); x.fillStyle = '#14507f'; x.beginPath(); x.arc(w * .53 + h * .2, h * .42, h * .028, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = h * .035; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const u = w * (.12 + .78 * i / 60), v = h * .87 + Math.sin(i / 60 * 25) * h * .022; i ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke();
  },
  // Norrlandsflaggan: vit med ett gult kors i blå kant, måtten är 6-1-2-1-6 på höjden och 7,6-1-2-1-14 på längden. Bytte ut regnbågen 2026-12-22 och har kvar
  // dess id, så att den som hade regnbågen får den här i stället (id står i sparade spel och får aldrig ändras)
  regnbage(x, w, h) {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    for (const [farg, b] of [['#1062ae', 4], ['#fccb16', 2]]) { x.fillStyle = farg; x.fillRect((9.6 - b / 2) / 25.6 * w, 0, b / 25.6 * w, h); x.fillRect(0, (8 - b / 2) / 16 * h, w, b / 16 * h); }
  },
  pirat(x, w, h) {
    x.fillStyle = '#15171b'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .42, r = h * .2; x.strokeStyle = x.fillStyle = '#f3f1ea'; x.lineCap = 'round'; x.lineWidth = h * .075;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx - s * h * .36, h * .62); x.lineTo(cx + s * h * .36, h * .88); x.stroke(); for (const e of [-1, 1]) for (const q of [-1, 1]) { x.beginPath(); x.arc(cx + e * h * .37, h * .75 + e * s * h * .135 + q * h * .034, h * .052, 0, 7); x.fill(); } }
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.beginPath(); x.roundRect(cx - r * .55, cy + r * .5, r * 1.1, r * .75, r * .2); x.fill();
    x.fillStyle = '#15171b'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .42, cy + r * .08, r * .26, r * .3, s * .2, 0, 7); x.fill(); } x.beginPath(); x.moveTo(cx, cy + r * .38); x.lineTo(cx - r * .13, cy + r * .66); x.lineTo(cx + r * .13, cy + r * .66); x.fill();
    for (const k of [-.27, 0, .27]) x.fillRect(cx + k * r - r * .03, cy + r * .92, r * .06, r * .33);
  },
  mal(x, w, h) { const n = 8, m = 5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { x.fillStyle = (i + j) % 2 ? '#f5f5f2' : '#17191d'; x.fillRect(i * w / n, j * h / m, w / n + 1, h / m + 1); } },
  guld(x, w, h) {
    const g = x.createLinearGradient(0, 0, w, h); ['#f7d774', '#d9a324', '#fbe9a6', '#cf9518', '#f3cf62'].forEach((f, i) => g.addColorStop(i / 4, f)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#7d1420'; x.lineWidth = h * .06; x.strokeRect(h * .03, h * .03, w - h * .06, h - h * .06); ritaFisk(x, w / 2, h * .6, h * .24, '#7d1420');
    x.fillStyle = '#7d1420'; x.beginPath(); const cx = w / 2, y = h * .33, b = h * .17; x.moveTo(cx - b, y); x.lineTo(cx - b * 1.15, y - b * .95); x.lineTo(cx - b * .5, y - b * .45); x.lineTo(cx, y - b * 1.15); x.lineTo(cx + b * .5, y - b * .45); x.lineTo(cx + b * 1.15, y - b * .95); x.lineTo(cx + b, y); x.fill();
  },
};
const { VARLDAR, platsen } = window.BATSTIL, VB = window.BATVARLDAR || { FLAGGOR: {} }; Object.assign(FLAGGOR, VB.FLAGGOR);
function flagga(id) {
  const g = new THREE.Group(), H = 1.32, L = .84, B = .525;
  const stang = grupp(ror([0, 0, 0], [0, H, 0], .016, .012, lack(0xf4f1e8)), M(klot(.026), MASSING(), 0, H + .012, 0), M(new THREE.CylinderGeometry(.03, .034, .05, 20), MASSING(), 0, .025, 0));
  const geo = new THREE.PlaneGeometry(L, B, 36, 14).translate(L / 2, 0, 0), t = bild(1024, 640, FLAGGOR[id]);
  const mat = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: id === 'guld' ? .38 : .78, metalness: id === 'guld' ? .5 : 0 });
  // duken böljar i vinden: hela tiden lite, mer ju längre ut från stången
  mat.onBeforeCompile = s => {
    s.uniforms.uT = uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT;float bolja(vec2 p){float u=p.x/${L};return (sin(p.x*9.5-uT*5.2+p.y*1.8)*.052+sin(p.x*17.-uT*8.1-p.y*3.)*.016)*smoothstep(0.,.55,u);}`)
      .replace('#include <beginnormal_vertex>', `float e=.01,bz=bolja(position.xy);vec3 objectNormal=normalize(vec3(-(bolja(position.xy+vec2(e,0.))-bz)/e,-(bolja(position.xy+vec2(0.,e))-bz)/e,1.));`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;transformed.z+=bz;transformed.y-=.05*pow(position.x/${L},1.6);transformed.x*=.965;`);
  };
  const duk = new THREE.Mesh(geo, mat); duk.receiveShadow = true; duk.castShadow = true; duk.position.set(.014, H - B / 2 - .03, 0);
  const vrid = grupp(duk); vrid.rotation.y = Math.PI; vrid.name = 'bild';     // duken blåser akteröver
  g.add(stang, vrid); return g;
}

// ---------- fiskar till statyer och rekordtavlan: kroppen byggs av fiskens bild (samma idé som bossarna) ----------
const fiskbild = {};
const lasBild = src => fiskbild[src] || (fiskbild[src] = new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fel; i.src = src; }));
function fiskkropp(im, langd, tjock, boj, metall) {
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0); const b = x.getImageData(0, 0, w, h), d = b.data, topp = new Float32Array(w), hojd = new Float32Array(w);
  for (let i = 0; i < w; i++) { let s = -1; for (let j = 0; j <= h; j++) { const full = j < h && d[(j * w + i) * 4 + 3] > 250; if (full && s < 0) s = j; else if (!full && s >= 0) { if (j - s > hojd[i]) { hojd[i] = j - s; topp[i] = s; } s = -1; } } }
  let mitt = 0; for (let i = 0; i < w; i++) if (hojd[i] > hojd[mitt]) mitt = i;
  let v = mitt, n = mitt; while (v > 0 && hojd[v - 1] > hojd[mitt] * .16) v--; while (n < w - 1 && hojd[n + 1] > 1) n++;
  const m = langd / w, my = topp[mitt] + hojd[mitt] / 2, jamn = (F, i) => { let s = 0, k = 0; for (let q = -5; q <= 5; q++) if (i + q >= v && i + q <= n) { s += F[i + q]; k++; } return s / k; };
  // hela fisken böjs i en båge i höjdled, som när den hoppar
  const bo = (X, Y) => { if (!boj) return [X, Y]; const r = langd / boj, a = X / r; return [Math.sin(a) * (r + Y), Math.cos(a) * (r + Y) - r]; };
  const NU = Math.round(60 * fin), NV = fin < 1 ? 16 : 24, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const q = i / NU, k = Math.min(n, Math.round(lerp(v, n, 1 - (1 - q) ** 1.35))), hh = i === NU ? 0 : jamn(hojd, k), ym = jamn(topp, k) + jamn(hojd, k) / 2, br = hh / 2 * tjock * lerp(.4, 1, klamp(q / .45, 0, 1));
    for (let j = 0; j <= NV; j++) { const a = j / NV * 2 * Math.PI, yy = ym - Math.cos(a) * hh / 2, [X, Y] = bo((k - w / 2) * m, (my - yy) * m); pos.push(X, Y, Math.sin(a) * br * m); uv.push((k + .5) / w, 1 - (ym - Math.cos(a) * hh / 2 * .97) / h); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const p = i * (NV + 1) + j, q = p + NV + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal.array; for (let i = 0; i <= NU; i++) { const p = i * (NV + 1) * 3, q = p + NV * 3; for (let k = 0; k < 3; k++) N[p + k] = N[q + k] = N[p + k] + N[q + k]; }
  const f = new THREE.PlaneGeometry(langd, h * m, 48, 6).translate(0, (my - h / 2) * m, 0), F = f.attributes.position.array; for (let i = 0; i < F.length; i += 3) [F[i], F[i + 1]] = bo(F[i], F[i + 1]); f.computeVertexNormals();
  if (metall) {                             // gjuten staty: bara ljus och mörker från fiskens teckning, metallen ger färgen
    let s = 0, k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s += d[i] + d[i + 1] + d[i + 2]; k += 3; }
    for (let i = 0; i < d.length; i += 4) { const l = klamp(205 + ((d[i] + d[i + 1] + d[i + 2]) / 3 - s / k) * .75, 60, 255); d[i] = d[i + 1] = d[i + 2] = l; if (d[i + 3] > 40) d[i + 3] = 255; } x.putImageData(b, 0, 0);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mat = o => metall ? new THREE.MeshStandardMaterial({ map: t, color: linj(metall.farg), roughness: metall.matt, metalness: 1, emissive: linj(metall.sken || 0), ...o }) : new THREE.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .8, clearcoatRoughness: .2, ...o });
  return grupp(M(g, mat({})), M(f, mat({ side: THREE.DoubleSide, alphaTest: .35 })));
}
const plat = (b, h, text) => M(new THREE.BoxGeometry(b, h, .006), [0, 1, 2, 3, 4, 5].map(i => i === 4 && text ? new THREE.MeshStandardMaterial({ roughness: .3, metalness: .9, map: bild(256, Math.round(256 * h / b), (x, w, H) => { x.fillStyle = '#e2b657'; x.fillRect(0, 0, w, H); x.fillStyle = '#4a2f0a'; x.font = `900 ${H * .52}px Nunito,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, H * .55, w * .9); }) }) : MASSING()));

// ---------- troféer ----------
// Båten följer med till alla världar med Nordens pokaler och rekordfisk på, men där har spelets listor bara den världens sjöar och fiskar. Då tas Nordens härifrån
const nordens = art => [...(window.NORDENS_ARTER || []), ...(window.VARLD && window.VARLD.NORDENS_SAGA || [])].find(a => a.id === art);
// och fångades rekordfisken i någon av de andra världarna hämtas den därifrån
const annans = async art => { const v = window.VARLD.LISTA.find(v => v.tecken && String(art).startsWith(v.tecken + '_')), h = v && await window.VARLD.hamta(v.id).catch(() => null); return h && [...h.arter, ...(h.saga || [])].find(a => a.id === art); };
// sjöarna i de andra världarna: fisken, färgen och namnet står i batvarldar.js, så att pokalen går att bygga var man än är
function varldsPokal(id) { for (const v in VARLDAR) { const p = VARLDAR[v].pokaler[id]; if (p) return { namn: TXT(p[2]), farg: p[1], fisk: { img: `img/varldar/${v}/fisk/${p[0]}.webp` } }; } return null; }
function nordensPokal(id) { const [art, farg] = window.VARLD.NORDENS_POKALER[id]; return { namn: TXT(window.BATSTIL.SJO[id]), farg, fisk: nordens(art) }; }
// sjöarnas pokaler är desamma som i Index (pokal3d.js)
async function pokal(id) {
  const grov = fin < 1, o = varldsPokal(id) || window.Samlingar.SJOAR.find(x => x.id === id) || nordensPokal(id), im = await lasBild(o.fisk.img); if (document.fonts) await document.fonts.load('900 40px Nunito').catch(() => {});
  const g = window.Pokal3D.bygg({ namn: o.namn, farg: o.farg, bild: im, grov }), ut = grupp(g); g.scale.setScalar(.122); g.traverse(o => { o.castShadow = !!o.isMesh; }); return ut;
}
async function varldspokal(id) {            // jordgloben för alla arter i en hel värld (samlingar.js)
  if (document.fonts) await document.fonts.load('900 40px Nunito').catch(() => {});
  const g = window.Pokal3D.bygg({ namn: TXT(VARLDAR[id].namn), farg: '#1d5f96', bild: { naturalWidth: 1024, naturalHeight: 512 }, jord: true, grov: fin < 1 }), ut = grupp(g); g.scale.setScalar(.122); g.traverse(o => { o.castShadow = !!o.isMesh; }); return ut;
}
async function staty(src, langd, metall, boj, text, tjock = .62, levande = false) {      // levande = fisken har sina egna färger, och bara vågorna är av metall
  const f = fiskkropp(await lasBild(src), langd, tjock, boj, levande ? null : metall), g = new THREE.Group(), trad = std(metall.farg, metall.matt, 1, { emissive: linj(metall.sken || 0) });
  f.rotation.z = .34; f.position.y = .31; g.add(f, M(svarv([[0, 0], [.13, 0], [.13, .014], [.12, .022], [.112, .066], [.1, .076], [0, .076]], 56), SOCKEL()));
  // vågor under fisken som håller upp den
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + .4; g.add(M(slang([V(Math.cos(a) * .085, .07, Math.sin(a) * .085), V(Math.cos(a + .5) * .07, .13, Math.sin(a + .5) * .07), V(Math.cos(a + 1.1) * .03, .2, Math.sin(a + 1.1) * .03), V(.0, .275, 0)], .011), trad)); }
  const p = plat(.13, .034, text); p.position.set(0, .042, .121); p.rotation.x = -.12; g.add(p); return g;
}
function hajkaft(ben = std(0xe6dabd, .55), tra = 0x5a2f1b, namn = TXT('HAJEN')) {      // hajens käkar, uppspända på en träsköld
  const g = new THREE.Group(), tand = lack(0xffffff, { roughness: .18 }), t = new THREE.Group(), R = [.2, .17];
  const skold = new THREE.Shape(); skold.moveTo(0, -.245); skold.bezierCurveTo(-.17, -.2, -.25, -.06, -.245, .19); skold.quadraticCurveTo(-.12, .2, 0, .245); skold.quadraticCurveTo(.12, .2, .245, .19); skold.bezierCurveTo(.25, -.06, .17, -.2, 0, -.245);
  t.add(M(new THREE.ExtrudeGeometry(skold, { depth: .016, bevelSize: .012, bevelThickness: .01, bevelSegments: 4, curveSegments: 24 }), lack(tra, { roughness: .4 }), 0, 0, -.05));
  // två bågar som möts i mungiporna: överkäken bred och hög, underkäken smalare och framskjuten
  const bage = upp => Array.from({ length: 17 }, (_, i) => { const a = Math.PI * i / 16, c = Math.cos(a), s = Math.sin(a); return V(c * lerp(R[0], R[upp > 0 ? 0 : 1], s), .005 + upp * s ** .8 * (upp > 0 ? .155 : .165), s * (upp > 0 ? .02 : .055)); });
  for (const upp of [1, -1]) {
    const k = new THREE.CatmullRomCurve3(bage(upp)); t.add(M(new THREE.TubeGeometry(k, Math.round(60 * fin), .026, fin < 1 ? 8 : 12), ben));
    for (const [rad, n, s] of [[0, 13, 1], [1, 12, .7]]) for (let i = 0; i < n; i++) {
      const u = lerp(.1, .9, i / (n - 1)), p = k.getPoint(u), L = .092 * s * (.5 + .5 * Math.sin(u * Math.PI)), c = new THREE.Mesh(new THREE.ConeGeometry(L * .36, L, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .4).translate(0, L / 2, 0), tand);
      c.castShadow = true; const inn = V(-p.x * .55, -upp, rad ? -.1 : .12).normalize(); c.position.copy(p).addScaledVector(inn, .014); c.position.z += rad ? -.012 : .012; c.quaternion.setFromUnitVectors(V(0, 1, 0), inn); t.add(c);
    }
  }
  for (const s of [-1, 1]) t.add(M(klot(.034), ben, s * R[0], .005, 0));
  t.position.y = .3; t.rotation.x = -.16; g.add(t, M(rundLada(.3, .05, .16, .015), SOCKEL(), 0, .025, -.01)); const p = plat(namn.length > 6 ? .19 : .15, .034, namn); p.position.set(0, .026, .073); g.add(p);
  return g;
}
async function rekord(src, namn) {          // den tyngsta fisken man har fångat, på en trätavla
  const s = new THREE.Shape(), b = .3, h = .15, g = new THREE.Group(), t = new THREE.Group(); s.moveTo(-b, 0); s.bezierCurveTo(-b, h * 1.05, -b * .45, h * 1.12, 0, h * 1.12); s.bezierCurveTo(b * .45, h * 1.12, b, h * 1.05, b, 0); s.bezierCurveTo(b, -h * 1.05, b * .45, -h * 1.12, 0, -h * 1.12); s.bezierCurveTo(-b * .45, -h * 1.12, -b, -h * 1.05, -b, 0);
  t.add(M(new THREE.ExtrudeGeometry(s, { depth: .018, bevelSize: .012, bevelThickness: .01, bevelSegments: 4, curveSegments: 28 }), lack(0x7a4526, { roughness: .4 })));
  const f = fiskkropp(await lasBild(src), .5, .8, 0, null); f.position.set(0, .025, .062); t.add(f); const p = plat(.2, .034, namn); p.position.set(0, -.115, .032); t.add(p);
  t.position.y = .2; t.rotation.x = -.2; g.add(t, ror([0, .02, -.12], [0, .26, -.03], .012, .012, SOCKEL()), M(rundLada(.3, .03, .16, .01), SOCKEL(), 0, .015, -.02)); return g;
}

// ---------- prylar ----------
const glod = (() => { let t; return () => t || (t = bild(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); })); })();
const sken = (farg, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: glod(), color: linj(farg), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .0 })); o.scale.setScalar(s); o.userData.sken = 1; return o; };
const lampmat = (farg, dag, natt) => { const m = new THREE.MeshStandardMaterial({ color: linj(farg), emissive: linj(farg), emissiveIntensity: dag, roughness: .3 }); m.userData.ljus = [dag, natt]; return m; };
// glaset lägger bara till ljus, annars blir lågan bakom det grå
const glas = (farg = 0xffffff, opacity = .26) => new THREE.MeshPhysicalMaterial({ color: linj(farg), transparent: true, opacity, roughness: .05, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
function lykta() {
  const g = new THREE.Group(), j = std(0x2f3f38, .4, .6), H = .62;
  g.add(ror([0, 0, 0], [0, H, 0], .013, .011, j), M(slang([V(0, H, 0), V(.02, H + .05, 0), V(.08, H + .06, 0), V(.115, H + .025, 0)], .009), j), M(new THREE.CylinderGeometry(.03, .036, .03, 20), j, 0, .015, 0));
  const l = new THREE.Group(); l.position.set(.115, H + .015, 0); l.name = 'bild';
  l.add(M(new THREE.TorusGeometry(.017, .004, 8, 20), j, 0, -.012, 0), M(svarv([[0, -.03], [.02, -.032], [.03, -.055], [.062, -.075], [.064, -.084], [0, -.084]]), j), M(svarv([[0, -.222], [.056, -.222], [.06, -.212], [.056, -.2], [0, -.2]]), j));
  l.add(new THREE.Mesh(svarv([[.044, -.2], [.052, -.17], [.052, -.12], [.044, -.085]]), glas(0xfff2d8, .28)), new THREE.Mesh(klot(.024).scale(1, 1.6, 1), lampmat(0xffc061, 1.6, 9)));
  l.children[4].position.y = -.145; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; l.add(ror([Math.cos(a) * .055, -.205, Math.sin(a) * .055], [Math.cos(a) * .055, -.08, Math.sin(a) * .055], .0032, .0032, j, 6)); }
  const s = sken(0xffb457, .95); s.position.y = -.145; const p = new THREE.PointLight(linj(0xffa94d), 0, 4.5, 1.6); p.position.y = -.145; p.userData.ljus = [0, 5]; l.add(s, p); g.add(l); return g;
}
function slinga(bat) {                      // kulörta lampor som hänger i bågar längs relingen
  const g = new THREE.Group(), trad = std(0x23262b, .7), farger = [0xffd36b, 0xff6b5e, 0x7fd6ff, 0x9be37d, 0xff9ad0], delar = farger.map(() => []), N = bat.bagar || 26, gl = [];
  for (const [fran, till] of [[.045, .485], [.515, .955]]) {
    const p = []; const n = N / 2; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const u = lerp(fran, till, (i + k / 6) / n), v = bat.kant(u, -1.6); v.y += -.035 - .06 * Math.sin(k / 6 * Math.PI); p.push(v); if (k === 3 || k === 0) delar[(i * 2 + (k ? 1 : 0)) % 5].push(v); }
    p.push(bat.kant(till, -1.6).add(V(0, -.035, 0))); g.add(M(slang(p, .0045, 260), trad));
  }
  const q = new THREE.Matrix4(); delar.forEach((l, i) => {
    const m = new THREE.InstancedMesh(klot(.019, 14, 10).scale(1, 1.35, 1).translate(0, -.026, 0), lampmat(farger[i], .75, 5), l.length); l.forEach((v, k) => m.setMatrixAt(k, q.makeTranslation(v.x, v.y, v.z))); m.frustumCulled = false; g.add(m);
    for (const v of l) { const s = sken(farger[i], .24); s.position.copy(v).add(V(0, -.026, 0)); gl.push(s); }
  });
  g.add(...gl); for (const [x, z] of [[1.1, .8], [-.9, 1.1], [1.1, -.8], [-.9, -1.1]]) { const p = new THREE.PointLight(linj(0xffc98a), 0, 3, 1.7); p.position.set(x, .42, z); p.userData.ljus = [0, 1.5]; g.add(p); }
  return g;
}
// Genomskinligt ljus (strålar och skenet i vattnet). styrka = [på dagen, på natten], satt av vyn (batvy.js) och 3D-vyn när man fiskar (iSpelet)
const VAG = `float vag(vec2 p,float t){return .74+.26*sin(p.x*6.3+t*1.3+sin(p.y*5.1-t))*sin(p.y*7.1-t*1.1+sin(p.x*4.3+t*.7));}`;
function ljusmat(farg, natt, frag, vert = '') {
  const m = new THREE.ShaderMaterial({ uniforms: { styrka: { value: 0 }, farg: { value: new THREE.Color(farg) }, uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float u;varying float vU,vK;varying vec2 vP;void main(){vU=u;vec4 w=modelMatrix*vec4(position,1.),p=viewMatrix*w;vP=w.xz;vK=1.;${vert}gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform float styrka,uT;uniform vec3 farg;varying float vU,vK;varying vec2 vP;${VAG}void main(){float a;vec3 f=farg;${frag}gl_FragColor=vec4(f,a*styrka);}` });
  m.userData.styrka = [0, natt]; return m;
}
const lysande = (geo, mat, ordning = 4) => { const o = new THREE.Mesh(geo, mat); o.frustumCulled = false; o.renderOrder = ordning; return o; };
// en ljusstråle längs x-axeln: starkast vid lampan och mitt i, borta längst ut
function strale(langd, r0, r1, farg, natt) {
  const g = new THREE.CylinderGeometry(r1, r0, langd, Math.max(16, Math.round(32 * fin)), 1, true).translate(0, langd / 2, 0), y = g.attributes.position.array;
  g.setAttribute('u', new THREE.Float32BufferAttribute(Array.from({ length: y.length / 3 }, (_, i) => y[i * 3 + 1] / langd), 1)); g.rotateZ(-Math.PI / 2);
  return lysande(g, ljusmat(farg, natt, 'a=pow(1.-vU,1.5)*smoothstep(.0,.9,vK);', 'vK=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));'));
}
// en ljusfläck på vattnet
function flack(langd, bredd, farg, natt) {
  const n = 32, P = [0, 0, 0], U = [0], I = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; P.push(Math.cos(a) * langd / 2, 0, Math.sin(a) * bredd / 2); U.push(1); if (i < n) I.push(0, i + 1, i + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(U, 1)); g.setIndex(I);
  return lysande(g, ljusmat(farg, natt, 'a=pow(1.-vU,1.4)*vag(vP,uT);'), 3);
}
const punktljus = (farg, natt, langt, x, y, z) => { const p = new THREE.PointLight(linj(farg), 0, langt, 1.6); p.position.set(x, y, z); p.userData.ljus = [0, natt]; return p; };
const vidLampan = (farg, storlek, x, y, z) => { const s = sken(farg, storlek); s.position.set(x, y, z); return s; };
const laga = (x, y, z, s = 1) => { const m = new THREE.Mesh(klot(.013 * s, 14, 12).scale(1, 2.1, 1).translate(0, .012 * s, 0), lampmat(0xffb648, 1.7, 9)); m.position.set(x, y, z); return m; };
function burk() {                           // ett stearinljus i en glasburk med snöre om halsen
  const g = new THREE.Group(), R = .056, trad = std(0x8b9096, .35, .8);
  g.add(M(new THREE.CylinderGeometry(.032, .033, .056, 24), std(0xfff3dc, .6, 0, { emissive: linj(0xff9c3a), emissiveIntensity: .12 }), 0, .036, 0), laga(0, .068, 0), new THREE.Mesh(svarv([[0, .004], [R - .006, .004], [R, .012], [R, .098], [.044, .112], [.044, .13], [.047, .132]]), glas(0xf2fbff, .3)));
  for (const y of [.112, .117, .122]) g.add(M(new THREE.TorusGeometry(.0465, .0034, 8, 28).rotateX(Math.PI / 2), REP(), 0, y, 0)); for (const s of [-1, 1]) g.add(ror([.046, .116, .004 * s], [.062, .083, .013 * s], .003, .003, REP(), 6));
  g.add(M(slang([V(-.046, .125, 0), V(-.044, .175, 0), V(0, .212, 0), V(.044, .175, 0), V(.046, .125, 0)], .0024), trad), vidLampan(0xffa94a, .62, 0, .085, 0), punktljus(0xffa040, 3, 3.6, 0, .16, 0)); g.scale.setScalar(1.3); return g;
}
function fotogen() {                        // röd stormlykta för fotogen
  const g = new THREE.Group(), rod = lack(0xb3222b), stal = std(0xb9bec4, .3, .9);
  g.add(M(svarv([[0, 0], [.066, 0], [.072, .008], [.072, .042], [.058, .058], [.026, .066], [.026, .082], [.04, .088], [.04, .098], [0, .098]]), rod), M(new THREE.CylinderGeometry(.013, .013, .012, 14), stal, .05, .058, .02));
  g.add(new THREE.Mesh(svarv([[.034, .098], [.052, .125], [.055, .15], [.046, .185], [.032, .208]]), glas(0xfff4e2, .28)), laga(0, .118, 0, 1.25), M(svarv([[.036, .206], [.043, .21], [.043, .22], [.03, .236], [.03, .262], [.04, .268], [.026, .286], [0, .29]]), rod));
  for (const s of [-1, 1]) g.add(M(slang([V(0, .035, s * .068), V(0, .07, s * .084), V(0, .15, s * .086), V(0, .222, s * .078), V(0, .248, s * .03)], .0075), rod));      // luftrören på sidorna
  for (const y of [.13, .165]) g.add(M(new THREE.TorusGeometry(y < .15 ? .0555 : .0535, .0022, 6, 28).rotateX(Math.PI / 2), stal, 0, y, 0));
  g.add(M(slang([V(0, .23, -.08), V(.02, .3, -.07), V(.03, .352, 0), V(.02, .3, .07), V(0, .23, .08)], .0035), stal), vidLampan(0xffa64a, .85, 0, .15, 0), punktljus(0xffa246, 3.6, 4, 0, .19, 0)); g.scale.setScalar(1.12); return g;
}
function krafta() {                         // den leende månen från kräftskivan, i en böjd stång
  const g = new THREE.Group(), R = .155, H = .86, tra = std(0x7b4f2c, .7), n = 512;
  g.add(ror([0, 0, 0], [0, H - .1, 0], .0125, .01, tra), M(new THREE.CylinderGeometry(.024, .03, .035, 16), MASSING(), 0, .0175, 0), M(slang([V(0, H - .11, 0), V(.012, H, 0), V(.09, H + .055, 0), V(.19, H + .03, 0), V(.215, H - .01, 0)], .0095), tra));
  const t = bild(n * 2, n, (x, w, h) => {
    const b = x.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#ffd23f'); b.addColorStop(.5, '#ffe37a'); b.addColorStop(1, '#ffc02e'); x.fillStyle = b; x.fillRect(0, 0, w, h);
    for (const m of [w * .25, w * .75]) {     // ett ansikte på var sida
      const p = (a, b) => [m + a * h * .5, h * .5 + b * h * .5]; x.fillStyle = 'rgba(240,110,40,.5)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(...p(s * .3, .1), h * .055, h * .045, 0, 0, 7); x.fill(); }
      x.fillStyle = x.strokeStyle = '#7a3410'; x.lineCap = 'round'; x.lineWidth = h * .022; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(...p(s * .165, -.12), h * .026, h * .042, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(...p(s * .245, -.27)); x.quadraticCurveTo(...p(s * .165, -.335), ...p(s * .085, -.275)); x.stroke(); }
      x.beginPath(); x.moveTo(...p(-.25, .13)); x.quadraticCurveTo(...p(0, .43), ...p(.25, .13)); x.stroke(); x.lineWidth = h * .017; x.beginPath(); x.moveTo(...p(0, -.09)); x.quadraticCurveTo(...p(.075, .05), ...p(-.01, .06)); x.stroke();
    }
    for (let k = 1; k < 15; k++) { x.fillStyle = 'rgba(190,95,10,.2)'; x.fillRect(0, k * h / 15 - 1.5, w, 3); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, k * h / 15 + 2, w, 3); }      // vecken i papperet
  });
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: linj(0xffc890), emissiveMap: t, emissiveIntensity: .3, roughness: .85 }); m.userData.ljus = [.3, .72];
  const l = new THREE.Group(); l.name = 'bild'; l.position.set(.215, H - .22, 0); l.add(M(klot(R, 40, 26).scale(1, 1, .62), m), ror([0, R * .97, 0], [0, .2, 0], .0025, .0025, std(0x3b3f45), 6)); for (const s of [-1, 1]) l.add(M(new THREE.CylinderGeometry(.034, .034, .012, 20), std(0x3b2a18, .8), 0, s * R * .985, 0));
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; l.add(ror([Math.cos(a) * .012, -R, Math.sin(a) * .012], [Math.cos(a) * .022, -R - .075, Math.sin(a) * .022], .0055, .004, std(k % 2 ? 0xe0452b : 0xf6b52c, .9), 6)); }
  l.add(vidLampan(0xffa63c, 1.1, 0, 0, -.03), punktljus(0xffb050, 3.6, 4.4, 0, -.24, .1)); g.add(l); return g;
}
function lanternor(bat) {                   // röd lanterna till vänster och grön till höger i fören, som på riktiga båtar
  const g = new THREE.Group(), svart = std(0x1c1f24, .45, .3), krom = std(0xd5dade, .16, 1);
  for (const [t, farg, ljus] of [[.455, 0xff2a20, 0xff3b30], [.545, 0x0fd468, 0x27f08a]]) {
    const l = new THREE.Group(), s = t < .5 ? -1 : 1, p = bat.kant(t, 3); l.position.copy(p); l.rotation.y = bat.foto ? -Math.PI / 2 + s * .3 : -s * .8;      // glaset sitter mot x
    l.add(M(new THREE.CylinderGeometry(.034, .04, .014, 24), krom, 0, .007, 0), M(new THREE.CylinderGeometry(.031, .031, .05, 24), svart, 0, .039, 0), new THREE.Mesh(new THREE.CylinderGeometry(.0345, .0345, .036, 24, 1, false, Math.PI / 2 - 1.2, 2.4), lampmat(farg, .7, 5)), M(svarv([[.036, 0], [.037, .006], [.024, .018], [0, .022]]), svart, 0, .062, 0));
    l.children[2].position.y = .04; l.add(vidLampan(ljus, .5, .03, .042, 0)); g.add(l);
  }
  return g;
}
function stralkastare() {                   // en strålkastare på fot: strålen går framåt och ner mot vattnet
  const g = new THREE.Group(), krom = std(0xdfe4e8, .14, 1), vit = lack(0xf2f1ec), h = new THREE.Group(), LUT = .155, L = 3.6;
  g.add(M(new THREE.CylinderGeometry(.036, .046, .02, 24), krom, 0, .01, 0), ror([0, .015, 0], [0, .075, 0], .014, .014, krom), M(slang([V(0, .185, -.092), V(0, .11, -.09), V(0, .078, 0), V(0, .11, .09), V(0, .185, .092)], .009), krom));
  h.position.y = .185; h.rotation.z = -LUT; h.name = 'bild'; const lada = svarv([[0, -.085], [.04, -.08], [.066, -.05], [.075, 0], [.077, .055]]).rotateZ(-Math.PI / 2);
  h.add(M(lada, vit), M(new THREE.TorusGeometry(.078, .0085, 12, 36).rotateY(Math.PI / 2), krom, .056, 0, 0)); for (const s of [-1, 1]) h.add(M(new THREE.CylinderGeometry(.014, .014, .02, 16).rotateX(Math.PI / 2), krom, 0, 0, s * .088));
  const lins = new THREE.Mesh(klot(.074, 28, 14).scale(.22, 1, 1), lampmat(0xfff3d2, .55, 7)); lins.position.x = .05; h.add(lins, vidLampan(0xfff0c8, .75, .075, 0, 0)); const st = strale(L, .07, .58, 0xffefc6, .28); st.position.x = .06; h.add(st); g.add(h);
  const f = flack(2.5, 1.15, 0xffefc6, .45); f.position.set(3.5, -.5, 0); g.add(f); g.scale.setScalar(1.08); return g;
}
function vatten(bat) {                      // blå lampor under båten, så att vattnet lyser runt skrovet
  const g = new THREE.Group(), krom = std(0xd9dee3, .15, 1);
  if (bat.foto) { g.add(M(svarv([[0, 0], [.1, 0], [.112, .008], [.112, .02], [.086, .034], [.078, .03]]).rotateX(Math.PI / 2), krom), M(klot(.08, 30, 16).scale(1, 1, .32), lampmat(0x35c8ff, .85, 4), 0, 0, .018)); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.add(M(klot(.0075, 10, 8), std(0x7d858d, .3, .9), Math.cos(a) * .099, Math.sin(a) * .099, .024)); } return g; }
  const n = Math.round(72 * Math.max(fin, .7)), R = [[12, 0], [-6, .1], [-28, .25], [-60, .45], [-105, .7], [-165, 1]], P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) for (const [inn, u] of R) { const p = bat.kant(i / n, inn); P.push(p.x, .05, p.z); U.push(u); }
  for (let i = 0; i < n; i++) for (let k = 0; k < R.length - 1; k++) { const a = i * R.length + k, b = a + R.length; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('u', new THREE.Float32BufferAttribute(U, 1)); geo.setIndex(I);
  g.add(lysande(geo, ljusmat(0x1498ff, .62, 'float k=1.-vU;a=k*k*vag(vP,uT);f=mix(farg,vec3(.45,.9,1.),pow(k,6.)*.7);'), 3)); return g;
}
function fyr() {                            // en liten fyr vars ljus går runt
  const g = new THREE.Group(), H = .4, rand = bild(16, 256, (x, w, h) => { for (let k = 0; k < 5; k++) { x.fillStyle = k % 2 ? '#f6f3ea' : '#c4252c'; x.fillRect(0, k * h / 5, w, h / 5 + 1); } }), svart = std(0x202429, .45, .4), sten = std(0x7d8288, .95), rod = lack(0xc4252c);
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + hash(k) * .4, r = .085 + .018 * hash(k + 5); g.add(M(klot(.036 + .014 * hash(k + 9), 10, 7).scale(1.15, .72, 1), sten, Math.cos(a) * r, .02, Math.sin(a) * r)); }
  g.add(M(new THREE.CylinderGeometry(.1, .11, .03, 24), sten, 0, .015, 0), M(new THREE.CylinderGeometry(.05, .078, H, 36, 1), std(0xffffff, .5, 0, { map: rand }), 0, .03 + H / 2, 0), M(new THREE.CylinderGeometry(.068, .056, .02, 32), svart, 0, .04 + H, 0), M(new THREE.TorusGeometry(.066, .003, 6, 32).rotateX(Math.PI / 2), svart, 0, .083 + H, 0));
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; g.add(ror([Math.cos(a) * .066, .05 + H, Math.sin(a) * .066], [Math.cos(a) * .066, .083 + H, Math.sin(a) * .066], .0022, .0022, svart, 5)); }
  const Y = .092 + H; g.add(new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .082, 24, 1, true).translate(0, Y, 0), glas(0xfff8e0, .3)), M(svarv([[0, .072], [.008, .068], [.012, .05], [.036, .026], [.052, .004], [.052, 0], [0, 0]]), rod, 0, Y + .04, 0), M(klot(.009), MASSING(), 0, Y + .118, 0));
  const lampa = new THREE.Mesh(klot(.021, 18, 12).scale(1, 1.35, 1), lampmat(0xffe9b0, 1.2, 9)); lampa.position.y = Y; const snurr = new THREE.Group(); snurr.position.y = Y; for (const a of [0, Math.PI]) { const s = strale(1.9, .028, .26, 0xffe6a6, .42); s.rotation.y = a; snurr.add(s); } snurr.userData.rors = t => { snurr.rotation.y = -t * .85; };
  g.add(lampa, snurr, vidLampan(0xffdf9a, .72, 0, Y, 0), punktljus(0xffd894, 3.4, 4, 0, Y + .1, 0)); g.scale.setScalar(1.15); return g;
}
function livboj() {
  const t = bild(1024, 64, (x, w, h) => { x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#e4521b'; for (let k = 0; k < 4; k++) x.fillRect(k * w / 4 + w * .055, 0, w * .14, h); });
  const g = grupp(M(new THREE.TorusGeometry(.2, .058, 20, 64), new THREE.MeshPhysicalMaterial({ map: t, roughness: .5, clearcoat: .3 })), M(new THREE.TorusGeometry(.262, .007, 8, 64), REP()));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .0, b = M(new THREE.TorusGeometry(.0605, .009, 8, 20), REP(), Math.cos(a) * .2, Math.sin(a) * .2, 0); b.rotation.set(Math.PI / 2, 0, 0); b.rotation.order = 'ZXY'; b.rotation.z = a; g.add(b); }
  return g;
}
function mas() {                            // fiskmåsen: vrider på huvudet ibland
  const g = new THREE.Group(), vit = std(0xf8f8f5, .75), gra = std(0x9aa5b0, .7), svart = std(0x202226, .6), gul = std(0xf0b32a, .45), kropp = new THREE.Group();
  kropp.add(M(klot(.085, 32, 20).scale(1.5, .92, .92), vit)); const br = M(klot(.062).scale(1, 1.1, .95), vit, .085, .03, 0); kropp.add(br);
  for (const s of [-1, 1]) { const v = M(klot(.075, 28, 16).scale(1.75, .72, .3), gra, -.035, .018, s * .066); v.rotation.set(0, s * .1, .16); const sp = M(new THREE.ConeGeometry(.026, .15, 12).scale(1, 1, .42), svart, -.185, -.012, s * .04); sp.rotation.z = Math.PI / 2 + .1; kropp.add(v, sp); }
  const stj = M(new THREE.ConeGeometry(.045, .13, 14).scale(1, 1, .35), vit, -.165, -.0, 0); stj.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZXY'); kropp.add(stj);
  const h = new THREE.Group(); h.position.set(.115, .115, 0); h.add(M(klot(.05).scale(1.12, 1, .95), vit), M(new THREE.CylinderGeometry(.034, .055, .1, 18), vit, -.012, -.05, 0));
  const nabb = M(new THREE.ConeGeometry(.0145, .07, 12), gul, .082, -.006, 0); nabb.rotation.z = -Math.PI / 2 - .12; h.add(nabb, M(klot(.005, 8, 6), std(0xd23a22), .092, -.014, 0)); for (const s of [-1, 1]) h.add(M(klot(.0075, 12, 8), std(0x15161a, .15), .032, .012, s * .0395));
  h.userData.rors = t => { const a = Math.floor(t / 2.3), k = klamp((t / 2.3 - a) * 7, 0, 1), v = i => (hash(i) - .5) * 1.7; h.rotation.y = lerp(v(a - 1), v(a), k * k * (3 - 2 * k)); }; kropp.add(h); kropp.position.y = .175; kropp.rotation.z = .14; g.add(kropp);
  for (const s of [-1, 1]) g.add(ror([-.005, .012, s * .03], [-.01, .11, s * .03], .006, .007, gul, 8), M(new THREE.CylinderGeometry(.026, .03, .008, 3).rotateY(Math.PI / 2 + Math.PI), gul, .012, .006, s * .03));
  g.scale.setScalar(1.18); return g;
}
// Pelargoner i en låda på relingens utsida. Allt sitter ihop: grenarna växer ur jorden, och varje blad och varje blomklase har en egen stjälk från sin gren
// (Melvin 2026-12-22: blommorna och bladen svävade i luften). Man sitter precis bredvid lådan när man fiskar, så formerna är lika fina där (fin används inte).
const hornfarg = (P, C, I) => {             // en form med färg i varje hörn
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
function pelargonblad() {                   // runt och vågigt med en mörk ring, fästet i origo, bladet åt +x
  const P = [.62, 0, 0], C = [1.3, 1.15, .9], I = [], N = 14;
  for (const [r, y, f] of [[.6, .14, [.42, .55, .5]], [1, .03, [1.2, 1.1, .8]]]) for (let k = 0; k < N; k++) {
    const a = k / N * 6.2832, faste = k === N / 2, R = r * (faste ? .62 : k % 2 ? .95 : 1.03); P.push(.62 + Math.cos(a) * R, faste ? y * .3 : y + (r < 1 ? 0 : k % 2 ? -.035 : .035), Math.sin(a) * R); C.push(...f);
  }
  for (let k = 0; k < N; k++) { const a = 1 + k, b = 1 + (k + 1) % N; I.push(0, b, a, a, b, b + N, a, b + N, a + N); }
  return hornfarg(P, C, I);
}
function pelargonblomma() {                 // fem rundade kronblad, vänd uppåt
  const P = [0, 0, 0], C = [.72, .5, .45], I = [];
  for (let k = 0; k < 20; k++) { const [v, r, y, f] = [[-36, .46, .1, .72], [-21, .95, .26, 1], [0, 1.08, .2, 1.05], [21, .95, .26, 1]][k % 4], a = ((k >> 2) * 72 + v) * Math.PI / 180; P.push(Math.cos(a) * r, y, Math.sin(a) * r); C.push(f, f, f); I.push(0, 1 + (k + 1) % 20, 1 + k); }
  return hornfarg(P, C, I);
}
function stjalkar(lista) {                  // alla stjälkar i en form: [från, via, till, tjocklek nere, tjocklek uppe], de tunna har färre sidor
  const P = [], N = [], I = [], p = V(), t = V(), u = V(), w = V();
  for (const [a, b, c, r0, r1] of lista) for (let i = 0, start = P.length / 3, S = r0 < .003 ? 3 : 4, K = r0 < .003 ? 3 : 5; i < S; i++) {
    const s = i / (S - 1); p.copy(a).multiplyScalar((1 - s) ** 2).addScaledVector(b, 2 * s * (1 - s)).addScaledVector(c, s * s); t.copy(b).sub(a).multiplyScalar(1 - s).addScaledVector(w.copy(c).sub(b), s).normalize();
    u.set(t.y, -t.x, .001).normalize(); w.crossVectors(t, u);
    for (let k = 0; k < K; k++) { const v = k / K * 6.2832, x = Math.cos(v), y = Math.sin(v), r = lerp(r0, r1, s), n = [u.x * x + w.x * y, u.y * x + w.y * y, u.z * x + w.z * y]; P.push(p.x + n[0] * r, p.y + n[1] * r, p.z + n[2] * r); N.push(...n); if (i) { const e = start + i * K + k, f = start + i * K + (k + 1) % K; I.push(e - K, f - K, f, e - K, f, e); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
function blommor() {
  const g = new THREE.Group(), L = .72, JORD = .13, kant = std(0x6f4426, .7), jord = std(0x35241a, 1), UPP = V(0, 1, 0);
  g.add(M(rundLada(L, .124, .14, .014), std(0x8a5a35, .75), 0, .062, 0), M(new THREE.BoxGeometry(L, .004, .138), jord, 0, JORD - .006, 0), M(klot(1, 24, 10).scale(L / 2 - .008, .02, .066), jord, 0, JORD - .014, 0));
  for (const s of [-1, 1]) g.add(M(rundLada(L + .03, .026, .02, .006), kant, 0, .131, s * .0725), M(new THREE.BoxGeometry(.019, .025, .128), kant, s * (L / 2 + .005), .131, 0));
  const blad = [], blom = [], karna = [], stj = [], o = new THREE.Mesh(), x = V(), y = V(), z = V(), m = new THREE.Matrix4();
  const FARG = [0xd3202f, 0xf27ba2, 0xfaf7f2].map(linj), GRON = linj(0x4c873a), ton = (f, k) => f.clone().multiplyScalar(k);
  for (let i = 0; i < 18; i++) {            // sex plantor med tre grenar var, en färg per planta
    const planta = Math.floor(i / 3), j = i % 3 - 1, h = k => hash(i * 17 + k), farg = FARG[planta % 3], px = lerp(-.42, .42, planta / 5) * L, sida = (i + planta) % 2 ? 1 : -1;
    const rot = V(px + j * .022, JORD - .01, sida * .014), topp = V(px + j * .046, .2 + h(1) * .022, sida * (.022 + h(2) * .016)), mitt = V(lerp(rot.x, topp.x, .25), .172, lerp(rot.z, topp.z, .2)); stj.push([rot, mitt, topp, .0052, .0036]);
    for (let k = 0; k < 8; k++) {           // bladen, störst och mest hängande längst ner, och mörkare där (det finns inga skuggor när man fiskar)
      const u = k / 7, s = .3 + .66 * u, a = k * 2.4 + h(3) * 6.3, R = lerp(.037, .025, u) * (.88 + .28 * h(10 + k)), l = lerp(.036, .018, u), dx = Math.cos(a), dz = Math.sin(a) * .72;
      const fran = rot.clone().multiplyScalar((1 - s) ** 2).addScaledVector(mitt, 2 * s * (1 - s)).addScaledVector(topp, s * s), till = V(fran.x + dx * l, fran.y + lerp(.012, .022, u) + h(20 + k) * .01, fran.z + dz * l);
      stj.push([fran, V((fran.x + till.x) / 2, till.y, (fran.z + till.z) / 2), till, .0022, .0016]);
      x.set(dx, -lerp(.42, .05, u) - .25 * h(30 + k), dz).normalize(); z.crossVectors(x, UPP).normalize(); y.crossVectors(z, x); m.makeBasis(x, y, z); o.quaternion.setFromRotationMatrix(m); o.position.copy(till); o.scale.setScalar(R); o.updateMatrix(); blad.push([o.matrix.clone(), ton(GRON, lerp(.5, 1.05, u) + .3 * h(40 + k))]);
    }
    const R = .032 + .013 * h(4), mal = V(topp.x + (h(5) - .5) * .03, .268 + h(6) * .042, topp.z * (1.1 + h(7) * .6));      // blomklasen vilar precis ovanför bladen
    stj.push([topp, V(topp.x, lerp(topp.y, mal.y, .6), topp.z), mal, .0036, .003]); o.position.copy(mal); o.quaternion.identity(); o.scale.set(R * .82, R * .58, R * .82); o.updateMatrix(); karna.push([o.matrix.clone(), ton(farg, .55)]);
    for (let k = 0; k < 19; k++) { const v = 1 - (k + .5) / 19 * 1.55, r = Math.sqrt(1 - v * v), a = k * 2.39996 + i; y.set(Math.cos(a) * r, v, Math.sin(a) * r); o.position.set(mal.x + y.x * R * .8, mal.y + y.y * R * .56, mal.z + y.z * R * .8); o.quaternion.setFromUnitVectors(UPP, y); o.rotateY(h(50 + k) * 6.3); o.scale.setScalar(.0165 + .004 * h(70 + k)); o.updateMatrix(); blom.push([o.matrix.clone(), ton(farg, lerp(.62, .95, v * .5 + .5) + .16 * h(90 + k))]); }
  }
  const satt = (geo, mat, l) => { const n = new THREE.InstancedMesh(geo, mat, l.length); l.forEach(([p, f], i) => { n.setMatrixAt(i, p); n.setColorAt(i, f); }); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; g.add(n); }, vit = { vertexColors: true, side: THREE.DoubleSide };
  satt(pelargonblad(), std(0xffffff, .72, 0, vit), blad); satt(pelargonblomma(), std(0xffffff, .62, 0, vit), blom); satt(klot(1, 7, 5), std(0xffffff, .8), karna); g.add(M(stjalkar(stj), std(0x5d8f3c, .75))); return g;
}
function fika() {                           // korg med termos, mugg och rutig duk
  const g = new THREE.Group(), flata = bild(256, 128, (x, w, h) => { x.fillStyle = '#b98246'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const u = (i + j) % 2, gr = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, u ? '#8a5a2a' : '#c99a5c'); gr.addColorStop(.5, u ? '#d2a366' : '#a8733a'); gr.addColorStop(1, u ? '#8a5a2a' : '#c99a5c'); x.fillStyle = gr; x.fillRect(i * 16, j * 16 + 1, 16, 14); } }); flata.wrapS = THREE.RepeatWrapping; flata.repeat.set(3, 1);
  const korg = M(new THREE.CylinderGeometry(.19, .165, .16, 48, 1, true).scale(1, 1, .72), std(0xffffff, .8, 0, { map: flata, side: THREE.DoubleSide }), 0, .08, 0), kant = M(new THREE.TorusGeometry(.19, .013, 10, 48).rotateX(Math.PI / 2).scale(1, 1, .72), std(0xb07a3e, .8), 0, .16, 0);
  const ruta = bild(256, 256, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(200,35,45,.55)'; for (let i = 0; i < 8; i += 2) { x.fillRect(i * 32, 0, 32, w); x.fillRect(0, i * 32, w, 32); } });
  const dg = new THREE.PlaneGeometry(.36, .3, 30, 24).rotateX(-Math.PI / 2), p = dg.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const r = Math.hypot(p[i] / .19, p[i + 2] / .137); p[i + 1] = .012 + .012 * Math.sin(p[i] * 40) * Math.cos(p[i + 2] * 34) - (r > .95 ? (r - .95) * .16 : 0); } dg.computeVertexNormals();
  g.add(korg, kant, M(dg, std(0xffffff, .9, 0, { map: ruta, side: THREE.DoubleSide }), 0, .158, 0), M(slang([V(-.185, .16, 0), V(-.16, .29, 0), V(0, .345, 0), V(.16, .29, 0), V(.185, .16, 0)], .011), std(0xa06c34, .8)));
  g.add(M(svarv([[0, .13], [.045, .13], [.045, .29], [.036, .305], [.036, .31], [0, .31]]), lack(0x1f6b5a), .06, 0, .02), M(svarv([[.038, .305], [.038, .35], [.032, .357], [0, .357]]), std(0xc9ced3, .25, 1), .06, 0, .02), M(svarv([[0, .16], [.03, .16], [.034, .225], [.031, .225], [.028, .17], [0, .168]]), lack(0xf5f3ec), -.06, 0, .03)); return g;
}
function ankare() {
  const g = new THREE.Group(), j = JARN(); g.add(ror([0, .02, 0], [0, .44, 0], .018, .014, j), M(new THREE.TorusGeometry(.032, .008, 10, 24), j, 0, .47, 0), ror([0, .39, -.12], [0, .39, .12], .011, .011, j), M(klot(.018), j, 0, .39, -.12), M(klot(.018), j, 0, .39, .12));
  g.add(M(slang(Array.from({ length: 13 }, (_, i) => { const a = lerp(-1.15, 1.15, i / 12); return V(Math.sin(a) * .185, .2 - Math.cos(a) * .185, 0); }), .0165), j)); for (const s of [-1, 1]) { const f = M(new THREE.ConeGeometry(.045, .1, 4).scale(1, 1, .3), j, s * .172, .14, 0); f.rotation.z = -s * .35; g.add(f); }
  g.add(M(slang([V(0, .5, 0), V(.02, .56, .01), V(.01, .62, .03)], .009), REP())); return g;
}
function hav() {                            // håven, ligger över en toft
  const g = new THREE.Group(), al = std(0x2f8f6a, .35, .5), R = .19; g.add(ror([-.85, 0, 0], [.02, .0, 0], .013, .013, al), ror([-.87, 0, 0], [-.62, 0, 0], .019, .019, std(0x1c1e22, .9)));
  const ring = M(new THREE.TorusGeometry(R, .009, 10, 48).rotateX(Math.PI / 2).scale(1.18, 1, 1), al, .02 + R * 1.18, 0, 0), nat = bild(256, 256, x => { x.clearRect(0, 0, 256, 256); x.strokeStyle = '#e9efe9'; x.lineWidth = 3; for (let i = -256; i < 512; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); } });
  nat.wrapS = THREE.RepeatWrapping; nat.repeat.set(2, 1); g.add(ring, M(svarv([[0, -.17], [.07, -.16], [.12, -.12], [.165, -.05], [R, 0]], 40).scale(1.18, 1, 1), std(0xffffff, .9, 0, { map: nat, alphaTest: .4, side: THREE.DoubleSide }), .02 + R * 1.18, 0, 0)); return g;
}

// ---------- alla saker och var de sitter ----------
const BILD = 'img/';
const GULD = { farg: 0xffc963, matt: .25, sken: 0x4a2600 };
const BYGG = {
  gadda: () => staty(BILD + 'boss/gadda.webp', .74, GULD, .85, TXT('STORGÄDDAN')), mal: () => staty(BILD + 'boss/mal.webp', .68, { farg: 0xf0f2f4, matt: .3 }, .8, TXT('JÄTTEMALEN'), .85), stor: () => staty(BILD + 'boss/stor.webp', .76, { farg: 0xc6ced8, matt: .24 }, .8, TXT('URSTÖREN'), .8),
  haj: () => hajkaft(), svartkaft: () => hajkaft(std(0x2b3038, .3, .75), 0x15171c, TXT('MÖRKA HAJEN')), guldkaft: () => hajkaft(std(0xffc75a, .24, 1, { emissive: linj(0x3a1e00) }), 0x5c1420, TXT('GULDHAJEN')),
  drake: () => staty(BILD + 'saga/drakgaddan-stor.webp', .8, GULD, .7, TXT('DRAKGÄDDAN'), .6, true), kung: () => staty(BILD + 'saga/sjokungen-stor.webp', .76, GULD, .6, TXT('SJÖKUNGEN'), .6, true),
  async rekord(art) { const SP = window.SPEL.SP, f = SP[art] || nordens(art) || await annans(art) || SP.gadda || nordens('gadda'); return rekord(f.img, f.namn.toUpperCase()); },
  lykta, slinga: (art, bat) => slinga(bat), livboj, mas, blommor, fika, ankare, hav,
  burk, fotogen, krafta, lanternor: (art, bat) => lanternor(bat), stralk: stralkastare, vatten: (art, bat) => vatten(bat), fyr,
};
const arTrofe = id => window.BATSTIL.TROFEER.some(t => t.id === id);
// id som i listorna i batstil.js, men flaggorna heter flagga-<id>. art = fisken på rekordtavlan
async function byggSak(id, art, bat, stil) {
  const g = id === 'delar' ? await window.BAT3D.delar(bat.id, { fin: Math.max(fin, .7), stil: window.BATSTIL.FARGER.find(f => f.id === stil.farg) }) : id.startsWith('flagga-') ? flagga(id.slice(7)) : id.startsWith('pokal-') ? await pokal(id.slice(6)) : id.startsWith('varld-') ? await varldspokal(id.slice(6)) : await BYGG[id](art, bat);
  g.traverse(o => { if (o.userData.sken) o.renderOrder = 5; }); return g;
}
// [x, y, z, vridning] på just den här båten. plats: 0 = fören, 1 och 2 = akterbänkens hörn (bara troféer)
function stallSak(g, id, bat, plats = 0) {
  const s = (x, y, z, r = 0, rx = 0) => { g.position.set(x, y, z); g.rotation.set(rx, r, 0, 'YXZ'); };
  // P = båtens egna platser (bygg.plats i batar.js, bara i de andra världarna), annars samma som på Nordens båtar. Ett tal är var på relingen, [x, z] är nere i båten
  const P = bat.plats, vid = (id, t) => P[id] ?? t, ner = q => new THREE.Vector3(q[0], bat.yta(q[0], q[1]) + .002, q[1]);
  if (id.startsWith('flagga-')) { const t = vid('flagga', .905), p = t.length ? ner(t) : bat.kant(t, 3.5); s(p.x, p.y, p.z); g.rotation.z = .1; return; }
  if (arTrofe(id)) {
    const [x, z, r] = (P.trofe || [[bat.dack ? 1.52 : 1.07, 0, .5], [-1.68, .43, .25], [-1.68, -.43, .25]])[plats]; s(x, bat.yta(x, z) + .002, z, r); g.scale.multiplyScalar(plats ? 1.2 : 1.35); return;
  }
  const k = t => t.length ? ner(t) : bat.kant(t, 3.4), nere = (id, x, z) => ner(vid(id, [x, z])).toArray();
  if (EGEN[id]) return EGEN[id](g, s, { bat, P, vid, k, nere });      // sitter inte riktigt som den som brukar ha platsen
  switch (platsen(id)) {
    case 'lykta': { const p = bat.kant(vid('lykta', .5), 7); return s(p.x, p.y, p.z); }
    case 'slinga': case 'lanternor': case 'vatten': return s(0, 0, 0);
    case 'burk': { const p = k(vid('burk', .74)); return s(p.x, p.y, p.z, .5); }
    case 'fotogen': { const p = k(vid('fotogen', P.mas > .3 ? P.mas + .045 : .4)); return s(p.x, p.y, p.z, .9); }
    case 'krafta': { const p = k(vid('krafta', .165)); return s(p.x, p.y, p.z, .68); }
    case 'stralk': { const p = k(vid('stralk', P.krafta > .2 ? P.krafta - .035 : .31)); return s(p.x, p.y, p.z, -.3); }
    case 'fyr': return s(...nere('fyr', -1.02, .32));
    case 'livboj': { const t = vid('livboj', .8), p = bat.kant(t, -5.4); return s(p.x, Math.max(p.y - .2, .27), p.z, bat.kantvinkel(t), .1); }      // på låga båtar hänger den högre, så att den inte doppas
    case 'mas': { const p = k(vid('mas', .115)); return s(p.x, p.y, p.z, -.6); }
    case 'blommor': { const t = vid('blommor', .675), p = bat.kant(t, -7.5); return s(p.x, p.y - .13, p.z, bat.kantvinkel(t)); }
    case 'fika': g.scale.setScalar(1.25); return s(...nere('fika', -.62, -.3), .5);
    case 'ankare': { const t = vid('ankare', .565), p = bat.kant(t, -5.5), n = Math.min(1, (p.y + .06) / .56); g.scale.multiplyScalar(n); return s(p.x, p.y - .56 * n, p.z, bat.kantvinkel(t)); }      // och ankaret är mindre där
    case 'hav': return s(...(P.hav || [.28, .4, -.06, .16]));
  }
}

// ================= I 3D-VYN NÄR MAN FISKAR (pov3d.js) =================
// Där räknas färgerna ut som de ska synas (inte i linjärt ljus), båtarna är 1,5 gånger så breda och långa som på riktigt men lika höga, och det finns
// inga skuggor eller extra lampor, för fartens skull. Därför får sakernas material egna slutsteg här, och speglar himlen med miljo() från batscen.js.
const SLUT = `{ vec3 c = gl_FragColor.rgb * 1.55; float t = max(max(c.r, c.g), c.b); if (t > .8) c *= (1. - .2 * .2 / (t - .8 + .2)) / t;      // starka glimtar mjukas av
  gl_FragColor.rgb = mix(1.055 * pow(max(c, 0.), vec3(.41666)) - .055, c * 12.92, vec3(lessThan(c, vec3(.0031308)))); }`;
const EGEN = {};                            // sakens id -> egen placering, från batsaker-varldar.js
const HANGER = { livboj: 1.25, ankare: 1.08, blommor: 1.35 };      // hänger på utsidan: lite mindre, så att de inte doppas i vattnet
const HELA = new Set(['slinga', 'lanternor', 'vatten', 'delar']);        // är byggda efter hela båten, inte på ett ställe
function placera(g, id, bat, plats, skala) {
  stallSak(g, id, bat, plats); g.position.x *= skala; g.position.z *= skala;
  if (HELA.has(id)) g.scale.set(skala, 1, skala); else g.scale.multiplyScalar(HANGER[platsen(id)] || skala);
}
const allaSaker = stil => [...(stil.flagga === 'ingen' ? [] : [['flagga-' + stil.flagga, 0]]), ...stil.trofeer.map((id, i) => [id, i]).filter(x => x[0]), ...stil.prylar.map(id => [id, 0])];
// Allt i en sak som har samma material och sitter still blir en enda form, så att den ritas på en gång
function slaIhop(rot) {
  rot.updateMatrixWorld(true); const hopar = new Map(), bort = [], m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  rot.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const mats = [].concat(o.material); if (mats.some(m => m.isShaderMaterial || Object.hasOwn(m, 'onBeforeCompile'))) return;
    let hem = o.parent; while (hem !== rot && !hem.userData.rors) hem = hem.parent; if (!hopar.has(hem)) hopar.set(hem, new Map());
    const g = o.geometry, ix = g.index, antal = ix ? ix.count : g.attributes.position.count, delar = mats.length > 1 ? g.groups.map(x => [mats[x.materialIndex], x.start, x.count]) : [[mats[0], 0, antal]];
    for (const [m, a, n] of delar) { const L = hopar.get(hem); if (!L.has(m)) L.set(m, []); L.get(m).push([o, a, n]); } bort.push(o);
  });
  for (const o of bort) o.removeFromParent();
  for (const [hem, L] of hopar) for (const [mat, bitar] of L) {
    const n = bitar.reduce((a, b) => a + b[2], 0), P = [], N = [], T = [], I = new Uint32Array(n); let k = 0;
    for (const [o, a, antal] of bitar) {
      const { position: p, normal: q, uv } = o.geometry.attributes, ix = o.geometry.index, nytt = new Map(); m4.copy(hem.matrixWorld).invert().multiply(o.matrixWorld); n3.getNormalMatrix(m4);
      for (let i = a; i < a + antal; i++) { const j = ix ? ix.getX(i) : i; let u = nytt.get(j); if (u === undefined) { nytt.set(j, u = P.length / 3); v.fromBufferAttribute(p, j).applyMatrix4(m4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, j).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); T.push(uv ? uv.getX(j) : 0, uv ? uv.getY(j) : 0); } I[k++] = u; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(new THREE.BufferAttribute(P.length / 3 < 65536 ? new Uint16Array(I) : I, 1)); hem.add(new THREE.Mesh(g, mat));
  }
  for (const o of bort) o.geometry.dispose();
}
// ljusprickar som alltid är vända mot kameran, alla ritas på en gång: [[x, y, z, färg (THREE.Color), storlek]]
function prickar(lista) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('mitt', new THREE.InstancedBufferAttribute(new Float32Array(lista.flatMap(p => [p[0], p[1], p[2], p[4]])), 4)); g.setAttribute('ljus', new THREE.InstancedBufferAttribute(new Float32Array(lista.flatMap(p => p[3].toArray())), 3)); g.instanceCount = lista.length;
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: glod() }, styrka: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec4 mitt;attribute vec3 ljus;varying vec2 v;varying vec3 f;void main(){v=position.xy+.5;f=ljus;vec4 p=modelViewMatrix*vec4(mitt.xyz,1.);p.xy+=position.xy*mitt.w*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform sampler2D map;uniform float styrka;varying vec2 v;varying vec3 f;void main(){vec4 t=texture2D(map,v);gl_FragColor=vec4(f*t.rgb,t.a*styrka);}' }));
  o.frustumCulled = false; o.renderOrder = 5; return o;
}
// den egna båtens saker. -> { g, steg(t, morker, ljus), slang() }   ljus = hur starkt himlen speglas (0–1), ton = DYGN.ton
async function iSpelet(bat, stil, skala, miljo, ton, vila) {
  const g = new THREE.Group(), ljus = [], rors = [], mat = new Set();
  for (const [id, plats] of [...(bat.egna ? [['delar', 0]] : []), ...allaSaker(stil)]) {      // delar = taket, masten och annat som hör till båten (bat3d.js)
    fin = .55; const vantar = byggSak(id, stil.art, bat, stil); fin = 1; const s = await vantar, bort = [], gl = []; slaIhop(s); s.traverse(o => { if (o.userData.sken) gl.push(o); }); if (gl.length) { s.updateMatrixWorld(true); s.add(prickar(gl.map(o => [...o.getWorldPosition(new THREE.Vector3()).toArray(), o.material.color, o.scale.x]))); for (const o of gl) { o.removeFromParent(); o.material.dispose(); } }
    placera(s, id, bat, plats, skala); await vila();
    s.traverse(o => {
      if (o.isPointLight) { bort.push(o); return; }
      if (o.userData.rors) rors.push(o);
      for (const m of o.material ? [].concat(o.material) : []) { if (mat.has(m)) continue; mat.add(m);
      if (m.uniforms) { if (m.uniforms.ton) m.uniforms.ton.value = ton; if (m.uniforms.styrka) ljus.push([m, m.userData.styrka || [.08, .85]]); continue; }
      if (m.userData.ljus) ljus.push([m, m.userData.ljus]);
      if (!m.isMeshStandardMaterial) continue;
      const innan = m.onBeforeCompile, nyckel = 'spel' + (Object.hasOwn(m, 'onBeforeCompile') ? 'duk' : ''); m.envMap = miljo; if (m.clearcoat) m.clearcoat *= .25;
      m.onBeforeCompile = (sh, r) => { innan.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <colorspace_fragment>', SLUT); }; m.customProgramCacheKey = () => nyckel; }
    });
    bort.forEach(o => o.removeFromParent()); g.add(s);
  }
  return { g,
    steg(t, morker, himmel) {
      uT.value = t; for (const o of rors) o.userData.rors(t);
      for (const m of mat) if (m.envMap) m.envMapIntensity = (m.metalness > .5 ? .7 : .12) * himmel;      // himlens ljus på det matta finns redan i vyns lampor
      for (const [m, l] of ljus) { const bl = 1 + .04 * Math.sin(t * 9 + m.id); const v = lerp(l[0], l[1], morker) * bl; if (m.uniforms) { m.uniforms.styrka.value = v; m.visible = v > 0; } else m.emissiveIntensity = v; }
    },
    slang() { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.dispose && o.isInstancedMesh) o.dispose(); }); for (const m of mat) { if (m.map && m.map !== glod()) m.map.dispose(); if (m.uniforms && m.uniforms.bild && m.uniforms.bild.value) m.uniforms.bild.value.dispose(); m.dispose(); } } };
}

// Andra spelares båtar ses alltid på håll: där är sakerna bilder (img/batstil/saker/) som vänder sig mot en, och bara flaggan rör sig.
let mattP = null; const bildmatt = () => mattP || (mattP = fetch('img/batstil/saker/matt.json').then(r => r.json()).catch(() => { mattP = null; return {}; }));
const dukG = new THREE.PlaneGeometry(.84, .525, 10, 3).translate(.42, 0, 0), stangG = new THREE.CylinderGeometry(.013, .018, 1.32, 6).translate(0, .66, 0), ruta = new THREE.PlaneGeometry(1, 1), flaggbilder = {};
const flaggbild = id => flaggbilder[id] || (flaggbilder[id] = (() => { const t = bild(256, 160, FLAGGOR[id]); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; })());
function dukMat(id) {
  const m = new THREE.MeshBasicMaterial({ map: flaggbild(id), side: THREE.DoubleSide, transparent: true });
  m.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying float vVag;').replace('#include <begin_vertex>', 'float v=position.x*9.5-uT*5.2+position.y*1.8;vec3 transformed=position;transformed.z+=sin(v)*.055*smoothstep(0.,.5,position.x);vVag=.9+.13*cos(v);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vVag;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vVag;'); };
  m.customProgramCacheKey = () => 'dukgles'; return m;
}
// var bilden sitter i sidled när lampan hänger i en arm, och skenet från lamporna: [x, höjd, färg, storlek]
const ARM = { lykta: .07, krafta: .1 };
const GLOD = { lykta: [.115, .5, 0xffb457, .8], burk: [0, .11, 0xffa94a, .7], fotogen: [0, .17, 0xffa64a, .85], krafta: [.215, .64, 0xffb64c, 1.15], stralk: [.08, .2, 0xfff0c8, .9], fyr: [0, .57, 0xffdf9a, .95] };
async function iSpeletGles(bat, stil, skala, tex) {
  const M = await bildmatt(), g = new THREE.Group(), plana = [], mat = [], lampor = [], ytor = [], ny = (geo, m) => { const o = new THREE.Mesh(geo, m); o.renderOrder = 1; mat.push(m); return o; };
  for (const [id, plats] of allaSaker(stil)) {
    const s = new THREE.Group(); placera(s, id, bat, plats, skala);
    if (id.startsWith('flagga-')) { const d = ny(dukG, dukMat(stil.flagga)); d.position.set(.014, 1.03, 0); const v = grupp(d); v.rotation.y = Math.PI; s.add(ny(stangG, new THREE.MeshBasicMaterial({ color: 0xf4f1e8, transparent: true })), v); g.add(s); continue; }
    if (id === 'slinga') {
      const n = 26, F = [0xffd36b, 0xff6b5e, 0x7fd6ff, 0x9be37d, 0xff9ad0].map(f => new THREE.Color(f)), o = prickar(Array.from({ length: n }, (_, i) => { const k = bat.kant((i + .5) / n, -1.6); return [k.x, k.y - .06, k.z, F[i % 5], .24]; })); lampor.push(o); s.add(o); g.add(s); continue;
    }
    if (id === 'lanternor') { const o = prickar([[.455, 0xff3b30], [.545, 0x27f08a]].map(([t, f]) => { const k = bat.kant(t, 3); return [k.x, k.y + .042, k.z, new THREE.Color(f), .5]; })); lampor.push(o); s.add(o); g.add(s); continue; }
    if (id === 'vatten') { fin = .5; const v = vatten(bat); fin = 1; ytor.push(v.children[0]); s.add(v); g.add(s); continue; }
    if (!M[id]) continue;
    const [b, h, y] = M[id], r = ny(ruta, new THREE.MeshBasicMaterial({ map: tex(`img/batstil/saker/${id}.webp`), transparent: true, alphaTest: .3 })); r.scale.set(b, h, 1); r.position.y = id === 'hav' ? 0 : y; if (ARM[id]) r.position.x = ARM[id]; plana.push(s); s.add(r); s.rotation.set(0, 0, 0);
    if (GLOD[id]) { const [x, h, farg, stor] = GLOD[id], l = prickar([[x, h, 0, new THREE.Color(farg), stor]]); lampor.push(l); s.add(l); }
    g.add(s);
  }
  return { g, steg(vridning, alfa, morker, ton) { for (const s of plana) s.rotation.y = vridning; for (const m of mat) { m.opacity = alfa; m.color.setRGB(ton[0], ton[1], ton[2]); } for (const l of lampor) l.material.uniforms.styrka.value = alfa * lerp(.12, .95, morker); for (const y of ytor) { y.visible = morker > 0; y.material.uniforms.styrka.value = alfa * morker * y.material.userData.styrka[1]; } },
    slang() { for (const m of mat) m.dispose(); for (const l of [...lampor, ...ytor]) { l.material.dispose(); l.geometry.dispose(); } } };
}
// en osynlig av varje sort, så att grafikprogrammen för andras båtar byggs i förväg
function prov() {
  const g = grupp(new THREE.Mesh(dukG, dukMat('sverige')), new THREE.Mesh(ruta, new THREE.MeshBasicMaterial({ map: glod(), transparent: true, alphaTest: .3 })), new THREE.Mesh(stangG, new THREE.MeshBasicMaterial({ transparent: true })), prickar([[0, 0, 0, new THREE.Color(), 1]]), vatten({ kant: () => V(0, 0, 0) }));
  g.visible = false; return g;
}

// fler saker: bygg = { id: funktion som ger en grupp }, egen = { id: placering } (se stallSak), glod och arm som i GLOD och ARM
const lagg = ({ bygg, egen = {}, glod = {}, arm = {} }) => { Object.assign(BYGG, bygg); Object.assign(EGEN, egen); Object.assign(GLOD, glod); Object.assign(ARM, arm); };
const VERKTYG = { V, std, lack, M, grupp, klot, svarv, slang, bild, lerp, klamp, hash, MASSING, JARN, REP, SOCKEL, GULD, sken, lampmat, glas, laga, punktljus, vidLampan, hornfarg, stjalkar, staty, get fin() { return fin; } };
window.BATSAKER = { byggSak, stallSak, klocka, arTrofe, iSpelet, iSpeletGles, prov, lagg, VERKTYG };
