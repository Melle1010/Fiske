// Nordamerikas beten i 3D. Bilderna prototyp/img/varldar/nordamerika/beten/<id>.webp tas av: node butik/bilder.cjs nordamerika
import { THREE, V, M, PI2, stal, krokstal, massing, farg, nat, ror, ring, trekrok, kropp, mjuk, fjall, svep, stra, slump, ringat, enkelkrok, grupp, lack, matt, sken, guld, silver, koppar, svartlack, boll, lod, bula, prickar, lem, ben, oga, fena, vinge, KOGGE, wobbla, skeddrag, jigg, knippe, groda, flugbete, grashoppa, krafta, ledfisk } from './djur.js';

// en gräshoppa från ängen
function na_bete1() {
  const g = grashoppa({ m: lack(0x7f9a34), mage: M({ map: ringat([[0, '#a8963c'], [.5, '#c9bb58'], [1, '#93a63e']], 'rgba(70,60,20,.45)', 11), roughness: .35, clearcoat: .7 }), lar: lack(0x9aae3e), benm: lack(0xb0762c), vingm: { f0: '#8c7a34', f1: '#6f8a30', stralar: 22, stral: 'rgba(50,40,10,.32)', alfa: 1 } });
  g.rotation.set(.2, -.28, .1); return { g };
}
// små marshmallows
function na_bete2() {
  const g = grupp(), puder = bula((x, b, h) => prickar(x, b, h, 1500, '#d8d8d8', 1, 5), 512, 512), m = f => M({ color: f, roughness: .85, sheen: 1, sheenColor: new THREE.Color(0xffffff), bumpMap: puder, bumpScale: .6 }), F = [m(0xfffdf8), m(0xffc3d2), m(0xfff0b0), m(0xbfe6c8)];
  const profil = [[0, -.46], [.2, -.47], [.33, -.45], [.42, -.39], [.455, -.28], [.445, 0], [.455, .28], [.42, .39], [.33, .45], [.2, .47], [0, .46]].map(p => new THREE.Vector2(...p));
  for (const [x, y, z, f, a, b] of [[-1.2, -.5, .1, 0, .3, 1.35], [-.2, -.52, .45, 1, .5, .15], [.85, -.5, .2, 0, .4, -1.2], [1.75, -.55, -.1, 2, .3, .3], [-.72, .34, .1, 3, .5, -.5], [.35, .36, .15, 0, .55, 1.0], [1.28, .32, -.1, 1, .5, -.25], [.2, 1.16, 0, 2, .5, .45], [-1.85, -.56, -.4, 1, .3, .2]]) { const k = nat(new THREE.LatheGeometry(new THREE.SplineCurve(profil).getPoints(60), 48), F[f]); k.position.set(x, y, z); k.rotation.set(a, 0, b); g.add(k); }
  return { g };
}
// rom från laxen: genomskinliga orange kulor
function na_bete3() {
  const g = grupp(), m = M({ color: 0xff6a1f, roughness: .06, clearcoat: 1, transmission: 0, emissive: 0xff3c00, emissiveIntensity: .22, transparent: true, opacity: .9 }), k = M({ color: 0xff2e0a, roughness: .3, emissive: 0xd81800, emissiveIntensity: .35 }), dimma = M({ color: 0xffd0a0, transparent: true, opacity: .35, roughness: .1, clearcoat: 1, side: THREE.BackSide });
  const P = [[-1.25, -.5, 0], [-.42, -.6, .35], [.45, -.58, .3], [1.28, -.5, 0], [-.85, .18, .15], [.0, .12, .5], [.85, .2, .15], [-.42, .86, 0], [.46, .84, .05], [-.8, -.2, -.5], [.8, -.2, -.5], [0, .5, -.4], [2.02, -.62, .1], [-2.0, -.62, .15]];
  P.forEach(([x, y, z], i) => { const r = .455 - (i % 3) * .02; g.add(boll(x, y, z, r * .97, dimma), boll(x + slump(-.1, .1), y - .06, z - .08, r * .34, k), boll(x, y, z, r, m, 1, 1, 1, 40)); });
  return { g };
}
// en rödbrun kräfta
function na_bete4() {
  const hud = M({ map: farg(1024, 512, (x, b, h) => { lod(x, b, h, [[0, '#7d2413'], [.35, '#b23a1c'], [.7, '#d9672f'], [1, '#e9a25c']]); prickar(x, b, h, 500, 'rgba(60,12,6,.35)', 2, 6, 0, .6); }), roughness: .26, clearcoat: 1 }), g = krafta({ m: hud, klom: lack(0xa8321a), ljus: lack(0xc4522a), benm: lack(0xc9602f), spets: lack(0xf0b070) });
  g.rotation.set(.98, 0, .22); return { g };
}
// torrfluga med älghår
function na_bete5() {
  const t = f => matt(f, { sheen: .6 }), g = flugbete({ kropp: ['#5b6b2c', '#8c9a42', 'rgba(20,24,8,.55)'], hackel: [t(0x7a4a22), t(0xa8692e), t(0x4a2c14), t(0xd9c7a0)], vingen: [t(0xe3cfa4), t(0xc9ac78), t(0xf2e4c2), t(0x8f6f42)], stjart: [t(0xc9ac78), t(0x7a4a22)], huvud: lack(0x3a2212), tork: true, hl: [.62, .8], vl: [1.95, 2.35] });
  g.rotation.set(.1, 0, .12); return { g };
}
// lila gummimask med glitter
function na_bete6() {
  const g = grupp(), kr = M({ color: 0x59636e, metalness: 1, roughness: .28 });
  const karta = farg(2048, 128, (x, b, h) => { const l = x.createLinearGradient(0, 0, b, 0); [[0, '#ff4fb0'], [.12, '#e03a9e'], [.24, '#5b2a9e'], [.7, '#4a2290'], [1, '#6a35b8']].forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h); x.fillStyle = 'rgba(20,4,50,.35)'; for (let i = 0; i < 40; i++) x.fillRect((i + .4) * b / 40, 0, b / 40 * .2, h); prickar(x, b, h, 700, i => ['rgba(255,255,255,.85)', 'rgba(120,220,255,.8)', 'rgba(255,140,220,.8)'][i % 3], 1, 2.6); });
  const m = M({ map: karta, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .97 });
  g.add(svep([V(-2.0, .5), V(-2.3, .1), V(-2.05, -.32), V(-1.55, -.3), V(-1.15, .1), V(-.65, .3), V(-.05, .1), V(.5, -.16), V(1.05, .0), V(1.62, .16)], t => (.09 + .17 * mjuk(.02, .5, t)) * Math.min(1, .15 + 9 * t) * Math.pow(Math.min(1, (1 - t) * 16 + .05), .5) * (1 + .05 * Math.cos(t * 40 * PI2)) * (t < .2 ? .75 + 1.2 * t : 1), t => (.05 + .2 * mjuk(.12, .5, t)) * Math.pow(Math.min(1, (1 - t) * 16 + .05), .5), m, 620, 28));
  const p = [V(1.72, .18), V(1.5, .16), V(1.36, -.12), V(1.1, -.2), V(.1, -.56), V(-.25, -.6)]; for (let i = 1; i <= 10; i++) { const v = -Math.PI / 2 - i / 10 * Math.PI * .92; p.push(V(-.25 + Math.cos(v) * .4, -.2 + Math.sin(v) * .4)); } p.push(V(.05, .36)); g.add(ror(p, .045, kr), ring(1.82, .19, 0, .1, .036, kr, .4)); const s = nat(new THREE.ConeGeometry(.047, .3, 12), kr); s.position.set(.18, .42, 0); s.rotation.z = -1.1; g.add(s);
  g.add(boll(1.62, .16, 0, .19, lack(0x2b2f36, { metalness: .6 }), 1.4, 1, 1)); g.rotation.z = .16; return { g };
}
// röd och vit popper
function na_bete7() {
  const h = t => (.13 + .44 * Math.pow(t, .62)) * Math.pow(Math.min(1, t * 9 + .02), .5), g = wobbla({ L: 2.5, h, d: t => h(t) * .92, c: t => .06 * t, nos: 'skal', skal: 0xc4140c, krokar: [.25], oga: { t: .8, y: .28, r: .18, iris: 0xffe14a, ut: .9 }, fjallen: 'rgba(120,140,160,.22)', rita: (x, b, hh) => { lod(x, b, hh, [[0, '#e8edf2'], [.4, '#ffffff'], [1, '#f2f4f6']]); const l = x.createLinearGradient(b * .52, 0, b * .72, 0); l.addColorStop(0, 'rgba(220,24,14,0)'); l.addColorStop(1, 'rgba(220,24,14,1)'); x.fillStyle = l; x.fillRect(b * .5, 0, b * .5, hh); x.fillStyle = '#d3160e'; x.fillRect(b * .72, 0, b * .28, hh); } });
  g.add(ring(-1.4, 0, 0, .07, .028, stal), trekrok(-1.44, 0, 1.05, .4, -Math.PI / 2 + .1)); g.add(knippe(70, -1.36, 1.25, .3, [matt(0xffffff), matt(0xe8edf2), matt(0xd3160e)], { tjock: .022 }));
  g.rotation.z = .16; return { g };
}
// djupdykande wobbler målad som en kräfta
function na_bete8() {
  const h = KOGGE(.6, 1.12, .78), g = wobbla({ L: 2.5, h, d: t => h(t) * .72, c: () => 0, krokar: [-.62, .32], oga: { t: .84, y: .2, r: .17, iris: 0xffd23a, ut: .92 }, lapp: 0xffc9a0, rita: (x, b, hh) => {
    lod(x, b, hh, [[0, '#4a1408'], [.28, '#8f2a12'], [.5, '#cf4c1a'], [.72, '#ff8a2a'], [1, '#ffb84a']]); x.strokeStyle = 'rgba(28,8,4,.8)'; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { x.lineWidth = 20 - i; const q = b * (.12 + i * .085); x.beginPath(); x.moveTo(q, 0); x.quadraticCurveTo(q + 46, hh * .3, q - 6, hh * .58); x.stroke(); }
    x.fillStyle = '#7a1f0e'; x.strokeStyle = 'rgba(28,8,4,.9)'; x.lineWidth = 9; const K = (cx, cy, r, v) => { x.save(); x.translate(cx, cy); x.rotate(v); x.beginPath(); x.ellipse(0, 0, r * 1.5, r * .8, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(r * 1.7, -r * .45, r * 1.0, r * .36, -.3, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(r * 1.7, r * .4, r * .9, r * .3, .3, 0, 7); x.fill(); x.stroke(); x.restore(); }; K(b * .63, hh * .56, 46, .35); prickar(x, b, hh, 160, 'rgba(40,10,4,.5)', 3, 8, .4, .9, .05, .7); } });
  g.rotation.z = .14; return { g };
}
// ihålig gummigroda till vassen
function na_bete9() {
  const g = groda({ m: lack(0x5f9a2c), tass: lack(0x86bb46), iris: 0xffc21a, rita: (x, b, h) => { lod(x, b, h, [[0, '#3f7a1e'], [.36, '#6fae34'], [.52, '#b9d66a'], [.66, '#f4f1cf'], [1, '#fffbe8']]); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(28,52,14,.9)'; x.strokeStyle = 'rgba(190,220,110,.8)'; x.lineWidth = 6; x.beginPath(); x.ellipse(slump(.04, .94) * b, slump(0, .42) * h, slump(18, 40), slump(14, 28), slump(0, 3), 0, 7); x.fill(); x.stroke(); } x.strokeStyle = 'rgba(50,60,20,.8)'; x.lineWidth = 9; x.beginPath(); x.moveTo(b, h * .5); x.quadraticCurveTo(b * .88, h * .62, b * .76, h * .56); x.stroke(); } });
  // trådar i stället för bakben som sprattlar, och dubbelkroken uppe på ryggen
  g.add(knippe(70, -1.0, 1.35, .3, [matt(0x6fae34), matt(0xf4f1cf), matt(0x2c4a14)], { tjock: .024, sank: .1, y0: -.3 })); g.add(ror([V(1.1, .22), V(1.4, .26)], .035, stal), ring(1.5, .27, 0, .1, .034, stal, .4));
  for (const z of [1, -1]) { const p = [V(-.55, -.02, z * .3), V(-.95, .3, z * .36)]; for (let i = 1; i <= 8; i++) { const v = Math.PI * 1.05 - i / 8 * Math.PI * .95; p.push(V(-.62 + Math.cos(v) * .36, .5 + Math.sin(v) * .34, z * .34)); } g.add(ror(p, .045, krokstal)); const s = nat(new THREE.ConeGeometry(.047, .26, 12), krokstal); s.position.set(-.25, .42, z * .34); s.rotation.z = Math.PI + .1; g.add(s); }
  g.rotation.set(.12, -.35, .04); return { g };
}
// dubbelsked: två blad som snurrar ovanför en jigg med kjol
function na_bete10() {
  const g = grupp(), j = jigg({ huvud: lack(0xf4f6f2), r: .34, iris: 0xe0281c, svans: k => { k.add(knippe(100, .3, 1.75, .36, [matt(0xffffff), matt(0xd8f03a), matt(0xffd21e), matt(0xe8edf2)], { tjock: .026, spr: 1.2 })); k.add(ring(.26, 0, 0, .27, .05, lack(0xd8f03a), Math.PI / 2)); } }); j.children.splice(j.children.findIndex(c => c.geometry && c.geometry.type === 'TorusGeometry'), 1); j.position.set(-.1, -.72, 0); g.add(j);
  g.add(ror([V(.75, -.62), V(1.5, -.1), V(1.72, .12)], .035, stal), ring(1.78, .2, 0, .085, .035, stal, 0), ror([V(1.72, .28), V(1.35, .52), V(.3, .95), V(-.72, 1.32)], .035, stal));
  const blad = (x, y, s, v, m) => { const b = skeddrag({ L: 1.9, form: t => .36 * Math.pow(Math.sin(Math.PI * Math.pow(t * .97 + .02, 1.1)), .8) + .01, djup: .2, boj: 0, krok: false, blank: .14, rita: (c, w, h) => { c.fillStyle = m; c.fillRect(0, 0, w, h); }, bump: (c, w, h) => { fjall(c, w, h, '#888', 0, w); } }); b.children.length = 1; b.position.set(-.95, 0, 0); const k = grupp(b); k.position.set(x, y, .1); k.rotation.set(-.4, .1, v); k.scale.setScalar(s); g.add(k, ring(x, y, .06, .075, .026, stal, .9)); };
  blad(-.82, 1.36, .98, .06, '#ffc94a'); blad(.32, .94, .74, .2, '#eef3f6'); g.add(boll(.1, 1.03, 0, .08, lack(0xd3160e)), boll(-.08, 1.1, 0, .07, guld), boll(.56, .86, 0, .07, guld));
  return { g };
}
// ledad wobbler målad som en regnbågsforell
function na_bete11() {
  const h = t => (.12 + .46 * Math.pow(Math.sin(Math.PI * Math.pow(t * .94 + .04, .82)), .85)), g = grupp(ledfisk({ L: 3.5, h, d: t => h(t) * .55, metall: .3, stjart: { f0: '#5f7a3a', f1: '#9ab060', langd: .75, hojd: .58, klyka: .3, stral: 'rgba(20,30,10,.35)' }, oga: { t: .9, y: .2, r: .13, iris: 0xffd76a },
    fenor: [{ bit: 2, bas: [[-.62, .46], [-.35, .52], [-.08, .55]], topp: [[-.72, .72], [-.45, .98], [-.18, .82]], f0: '#5f7a3a', f1: '#9ab060', stralar: 8 }, { bit: 3, bas: [[-1.0, -.42], [-.88, -.46], [-.78, -.46]], topp: [[-1.35, -.78], [-1.15, -.86], [-.98, -.76]], f0: '#c98a5a', f1: '#e6c08a', stralar: 6 }, { bit: 1, bas: [[-.42, -.32], [-.25, -.36], [-.1, -.4]], topp: [[-.62, -.62], [-.42, -.7], [-.26, -.62]], f0: '#c98a5a', f1: '#e6c08a', stralar: 6 }],
    rita: (x, b, hh) => { lod(x, b, hh, [[0, '#3c5a22'], [.24, '#6f8f3a'], [.38, '#a9bd7a'], [.44, '#f08a96'], [.54, '#e65a78'], [.62, '#f3b4b4'], [.72, '#eef2ea'], [1, '#ffffff']]); prickar(x, b, hh, 420, 'rgba(18,24,10,.85)', 3, 8, .0, .6, 0, .96); x.fillStyle = 'rgba(226,70,100,.75)'; x.beginPath(); x.ellipse(b * .85, hh * .5, 60, 90, 0, 0, 7); x.fill(); } }));
  g.add(trekrok(.55, -.52, .95, .3), trekrok(-.95, -.38, .85, .5)); g.rotation.set(.16, .1, .12); return { g };
}
// blixtflugan: glöder blått och vitt
function na_bete12() {
  const l = (f, e, i) => M({ color: f, emissive: e, emissiveIntensity: i, roughness: .35, clearcoat: .6 }), vit = l(0xeaf7ff, 0x9fd8ff, .55), bla = l(0x4aa8ff, 0x1e78ff, .55), lila = l(0x4a34c4, 0x3420a8, .4), gul = l(0xffd65a, 0xffa800, .3);
  const g = flugbete({ kropp: ['#2a1c78', '#3a4ae0', 'rgba(190,230,255,.8)'], hackel: [bla, vit, lila, bla], vingen: [vit, bla, bla, lila, gul], stjart: [gul, vit], huvud: guld, antal: 1.35, hl: [.8, 1.15], vl: [1.9, 2.7], tj: .021, kroppm: { emissive: 0x2a3aff, emissiveIntensity: .35 } });
  // en blixt av guld längs vingen
  const f = new THREE.Shape(); [[.95, .0], [.12, .30], [.26, .42], [-.95, .98], [-.36, .46], [-.5, .36], [.2, .06]].forEach((p, i) => i ? f.lineTo(...p) : f.moveTo(...p)); f.closePath();
  const t = farg(256, 256, (x, b, h) => { const q = x.createLinearGradient(0, h, b * .3, 0); q.addColorStop(0, '#ff9a10'); q.addColorStop(.45, '#ffd04a'); q.addColorStop(1, '#fffbe0'); x.fillStyle = q; x.fillRect(0, 0, b, h); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(.5, 1); t.offset.set(.5, 0);
  const b = nat(new THREE.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .05, bevelSegments: 4 }), M({ map: t, emissive: 0xffb400, emissiveIntensity: .25, metalness: .35, roughness: .16, clearcoat: 1 })); b.position.set(-.28, .24, .5); b.rotation.set(-.15, .2, -.12); b.scale.setScalar(.95); g.add(b);
  g.rotation.z = .12; return { g, sken: '110,185,255' };
}
const MODELLER = { na_bete1, na_bete2, na_bete3, na_bete4, na_bete5, na_bete6, na_bete7, na_bete8, na_bete9, na_bete10, na_bete11, na_bete12 };
export { MODELLER };
