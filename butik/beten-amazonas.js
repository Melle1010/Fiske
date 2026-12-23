// Amazonas beten i 3D. Bilderna prototyp/img/varldar/amazonas/beten/<id>.webp tas av: node butik/bilder.cjs amazonas
import { THREE, V, M, PI2, stal, krokstal, massing, farg, nat, ror, ring, trekrok, kropp, mjuk, fjall, svep, stra, slump, ringat, enkelkrok, raka, grupp, lack, matt, sken, guld, silver, svartlack, boll, lod, bula, prickar, mjukkurva, lem, ben, oga, svartoga, fena, vinge, fisk, KOGGE, wobbla, skeddrag, jigg, knippe, myra, skalbagge, skalkarta, groda } from './djur.js';

// mörkröda bär på en kvist
function am_bete1() {
  const g = grupp(), k = lack(0x6d4a22), karta = farg(512, 512, (x, b, h) => { lod(x, b, h, [[0, '#e8354a'], [.3, '#b31338'], [.65, '#7d0c34'], [1, '#430628']]); prickar(x, b, h, 260, 'rgba(255,190,170,.25)', 1, 3); }), m = M({ map: karta, roughness: .16, clearcoat: 1, clearcoatRoughness: .04 }), gron = matt(0x5f8f2c);
  const bar = (x, y, z, r, tx, ty) => { const b = boll(x, y, z, r, m, 1, .96, 1, 40); b.rotation.z = slump(-.5, .5); g.add(b); const d = V(tx - x, ty - y, -z).normalize(), p = V(x, y, z).addScaledVector(d, r * .96); g.add(stra(V(tx, ty, 0), V((tx + p.x) / 2 + .06, (ty + p.y) / 2, z * .5), p, .045, k)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI2, s = V(Math.cos(a), 0, Math.sin(a)).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); g.add(stra(p.clone(), p.clone().addScaledVector(s, r * .1).addScaledVector(d, .02), p.clone().addScaledVector(s, r * .2).addScaledVector(d, .0), .045, k)); } };
  g.add(lem([[-1.9, .95], [-.9, 1.08], [.2, 1.0], [1.6, 1.2]], .085, .05, k, 80)); bar(-1.15, -.05, .1, .52, -.85, 1.06); bar(-.12, -.42, .3, .56, -.1, 1.02); bar(.95, -.12, .1, .53, .75, 1.04); bar(-.55, .28, -.5, .46, -.4, 1.04); bar(.5, .32, -.45, .45, .3, 1.02);
  const blad = (x, y, v, s) => { const b = fena([[0, 0], [.7, -.26], [1.5, 0]], [[0, 0], [.7, .30], [1.5, 0]], { f0: '#2f7d2b', f1: '#5fae3a', stralar: 9, stral: 'rgba(210,255,170,.35)', vag: .03 }); b.position.set(x, y, .1); b.rotation.set(-.3, .25, v); b.scale.setScalar(s); g.add(b); };
  blad(1.15, 1.12, .28, .95); blad(-1.35, 1.0, 2.75, .8); blad(.1, 1.02, .95, .62);
  return { g };
}
// bladskärarmyror med bladbitar i käkarna
function am_bete2() {
  const g = grupp(), m = lack(0xa8431d, { roughness: .3 }), bak = lack(0x7c2c14, { roughness: .28 });
  const a = myra({ m, bak, blad: true }); a.position.set(-.15, .28, .3); a.rotation.set(.32, -.18, .12); g.add(a);
  const b = myra({ m, bak, blad: true }); b.position.set(1.5, -.75, -.5); b.rotation.set(.32, .2, -.02); b.scale.setScalar(.72); g.add(b); const c = myra({ m, bak }); c.position.set(-1.7, -.95, .2); c.rotation.set(.35, -.1, .06); c.scale.setScalar(.7); g.add(c);
  return { g };
}
// feta palmlarver
function am_bete3() {
  const g = grupp(), m = M({ map: ringat([[0, '#c98f4a'], [.08, '#f1d79a'], [.5, '#fbeec6'], [.85, '#f0cf8c'], [1, '#d59a50']], 'rgba(160,100,40,.38)', 11), roughness: .3, clearcoat: .9, clearcoatRoughness: .12 }), hu = lack(0x7a2f12);
  const larv = (x, y, z, v, s, spegla = 1) => { const k = grupp(), r = t => .44 * Math.pow(Math.sin(Math.PI * (.05 + .88 * t)), .5) * (1 + .06 * Math.cos(t * 11 * PI2)); k.add(svep([V(-1.05, .34), V(-.62, -.12), V(0, -.26), V(.62, -.1), V(1.0, .34)], r, r, m, 260, 34)); k.add(boll(1.05, .46, 0, .24, hu, 1, .95, 1)); for (const q of [1, -1]) k.add(lem([[1.12, .6, q * .06], [1.2, .68, q * .07], [1.2, .74, q * .01]], .06, .02, svartlack, 16, 8)); for (let i = 0; i < 6; i++) k.add(stra(V(.5 + i * .09, .1 + i * .05, .3 - i * .02), V(.5 + i * .09, .22 + i * .05, .38), V(.55 + i * .09, .3 + i * .05, .34), .045, hu)); k.position.set(x, y, z); k.rotation.set(.1, spegla < 0 ? Math.PI : 0, v); k.scale.setScalar(s); g.add(k); };
  larv(-.95, -.35, 0, .12, 1); larv(1.05, -.42, .1, .1, 1, -1); larv(.05, .55, -.35, -.1, .98);
  return { g };
}
// en trollslända med genomskinliga vingar
function am_bete4() {
  const g = grupp(), m = M({ map: ringat([[0, '#0a5f7a'], [.3, '#12a0b8'], [.8, '#1ec6c8'], [1, '#0f7f9a']], 'rgba(0,20,40,.75)', 9), roughness: .22, metalness: .35, clearcoat: 1 }), kr = lack(0x127f98, { metalness: .35 }), b = matt(0x14181c);
  g.add(svep([V(-2.25, .26), V(-1.4, .12), V(-.6, .05), V(.12, .02)], t => (.085 + .06 * mjuk(.55, 1, t) + .025 * mjuk(.12, 0, t)) * Math.min(1, .3 + t * 14), t => (.085 + .06 * mjuk(.55, 1, t)) * Math.min(1, .3 + t * 14), m, 260, 20)); g.add(boll(.38, .08, 0, .3, kr, 1.35, 1.05, .95), boll(.84, .1, 0, .13, kr));
  for (const z of [1, -1]) { g.add(boll(1.02, .16, z * .15, .19, lack(0x7a2414, { roughness: .08 }), .95, 1.05, .95)); for (const [x, q] of [[.62, .5], [.46, .3], [.3, .05]]) g.add(ben([[x, -.18, z * .12], [x + q * .6, -.42, z * .38], [x + q, -.72, z * .3]], .036, b)); }
  g.add(boll(1.12, -.02, 0, .11, kr));
  const flack = (x, b, h) => { x.fillStyle = 'rgba(40,20,10,.95)'; x.fillRect(b * .82, h * .0, b * .07, h * .22); }, vm = { hinna: 'rgba(205,236,244,.50)', flack };
  for (const z of [1, -1]) for (const [x, lut, B, L] of [[.58, .16, .5, 1.75], [.2, -.2, .66, 1.65]]) { const p = (a, b) => [a * lut * 2 + b, .02 * a, z * a * L]; g.add(vinge([p(0, x), p(.4, x + .1), p(.8, x + .08), p(1, x - B * .35)], [p(0, x - .12), p(.4, x - B * .72), p(.8, x - B * .95), p(1, x - B * .4)], vm).translateY(.32)); }
  g.rotation.set(.92, -.1, .12); return { g };
}
// neontetror: små blå och röda fiskar
function am_bete5() {
  const g = grupp(), tetra = () => fisk({ L: 2.3, h: t => .4 * Math.pow(Math.sin(Math.PI * (.05 + .93 * Math.pow(t, .82))), .8), d: t => .2 * Math.pow(Math.sin(Math.PI * (.05 + .93 * Math.pow(t, .82))), .8), metall: .25, fjallen: 'rgba(255,255,255,.16)', oga: { t: .86, y: .16, r: .13, iris: 0xbfe9f2, pupill: .62 },
    rita: (x, b, h) => { lod(x, b, h, [[0, '#33462a'], [.22, '#5c6f45'], [.32, '#8a9c78'], [.62, '#e6ece6'], [1, '#ffffff']]); x.fillStyle = '#e4202a'; x.beginPath(); x.moveTo(0, h * .36); x.lineTo(b * .52, h * .46); x.quadraticCurveTo(b * .56, h * .7, b * .44, h * .86); x.lineTo(0, h * .72); x.fill(); const l = x.createLinearGradient(0, h * .22, 0, h * .46); l.addColorStop(0, '#0a62d8'); l.addColorStop(.5, '#27e2ff'); l.addColorStop(1, '#0b7ae6'); x.fillStyle = l; x.beginPath(); x.moveTo(b * .06, h * .3); x.quadraticCurveTo(b * .5, h * .17, b * .97, h * .34); x.lineTo(b * .97, h * .47); x.quadraticCurveTo(b * .5, h * .42, b * .06, h * .38); x.fill(); },
    stjart: { f0: '#e8b8b0', f1: '#f7efe8', langd: .62, hojd: .42, klyka: .5, alfa: .75, stral: 'rgba(120,60,50,.3)' },
    fenor: [{ bas: [[-.1, .36], [.1, .39], [.3, .37]], topp: [[-.35, .72], [-.1, .8], [.22, .74]], f0: '#cfd8c8', f1: '#f2f4ee', stralar: 8, alfa: .7 }, { bas: [[-.85, -.2], [-.5, -.3], [-.1, -.38]], topp: [[-.95, -.42], [-.6, -.6], [-.2, -.68]], f0: '#e88', f1: '#f7e6e0', stralar: 10, alfa: .75 }, { bas: [[.2, -.36], [.3, -.38], [.38, -.38]], topp: [[-.02, -.62], [.12, -.68], [.24, -.6]], f0: '#eee', f1: '#fff', stralar: 5, alfa: .75 }] });
  for (const [x, y, z, s, v] of [[-.55, -.35, .5, 1, .06], [.75, .55, -.3, .86, .12], [-1.25, .75, -.6, .7, .02]]) { const t = tetra(); t.position.set(x, y, z); t.scale.setScalar(s); t.rotation.set(.08, .14, v); g.add(t); }
  return { g };
}
// en cikada
function am_bete6() {
  const g = grupp(), kk = farg(1024, 512, (x, b, h) => { lod(x, b, h, [[0, '#2c5a2e'], [.4, '#4f8a3a'], [.7, '#c7b35a'], [1, '#e6d79a']]); x.fillStyle = 'rgba(14,26,14,.75)'; for (let i = 0; i < 9; i++) x.fillRect(b * (.05 + i * .075), 0, b * .028, h * .6); }), m = M({ map: kk, roughness: .28, clearcoat: 1 }), gron = lack(0x3f7a34), mork = lack(0x1b2618);
  g.add(kropp(1.75, t => .5 * Math.pow(Math.sin(Math.PI * (.02 + .62 * t)), .7), t => .46 * Math.pow(Math.sin(Math.PI * (.02 + .62 * t)), .7), () => 0, m).translateX(-.55)); g.add(kropp(.9, t => .5 * Math.pow(Math.sin(Math.PI * (.24 + .5 * t)), .6), t => .54 * Math.pow(Math.sin(Math.PI * (.24 + .5 * t)), .6), () => .04, gron).translateX(.62)); g.add(boll(1.1, .02, 0, .42, gron, .6, .9, 1.35));
  for (let i = 0; i < 4; i++) g.add(stra(V(.35, .5, -.2 + i * .13), V(.62, .57, -.2 + i * .13), V(.92, .5, -.16 + i * .1), .04, mork));
  for (const z of [1, -1]) { g.add(boll(1.14, .16, z * .5, .17, lack(0xd6301c, { roughness: .08 })), stra(V(1.3, .08, z * .12), V(1.46, .2, z * .2), V(1.56, .18, z * .28), .028, mork)); for (const [x, x1, x2] of [[.85, 1.25, 1.5], [.5, .62, .72], [.1, -.15, -.45]]) g.add(ben([[x, -.36, z * .3], [x1, -.42, z * .74], [x2, -.86, z * .8]], .072, gron)); }
  const v = (z, y0) => { const w = vinge([[.35, 0, 0], [-.8, -.18, 0], [-1.9, -.04, 0], [-2.3, .24, 0]], [[.3, .22, 0], [-.7, .62, 0], [-1.8, .56, 0], [-2.3, .28, 0]], { hinna: 'rgba(214,240,226,.38)', adra: 'rgba(38,70,34,.95)' }); w.position.set(.28, y0, z * .42); w.rotation.set(z > 0 ? -.55 : -1.0, 0, .05); return w; };
  g.add(v(-1, .22), v(1, .16)); g.rotation.set(.42, -.3, .12); return { g };
}
// en stor flodräka med långa blå klor
function am_bete7() {
  const g = grupp(), bla = lack(0x1f6fb8), led = lack(0xe88a3a);
  const r = raka({ skal: ['#3f6b62', '#7fa58f', '#d8e2c8'], kant: ['rgba(240,250,235,.7)', 'rgba(110,150,130,.2)', 'rgba(30,70,80,.6)'], prick: '30,60,70', orange: 0x4a7f86, ljus: 0xa8c4a8, extra: (k, vid) => { for (const [z, a] of [[.2, 0], [-.18, .22]]) { const p = [vid(.16, -.2, z), vid(.12, -.62, z * 2.4), vid(-0 + .0, -.55, z * 2.6).add(V(-.62 - a, -.12 + a, 0)), vid(0, -.3, z * 2.6).add(V(-1.0 - a, .18 + a, 0))]; k.add(svep(p, t => .062 + .022 * mjuk(.72, .86, t), t => .062 + .022 * mjuk(.72, .86, t), bla, 90, 14)); const e = p[3], q = p[3].clone().sub(p[2]).normalize(), n = V(-q.y, q.x); for (const s of [1, -1]) k.add(stra(e, e.clone().addScaledVector(q, .22).addScaledVector(n, s * .12), e.clone().addScaledVector(q, .48).addScaledVector(n, s * .02), .062, s > 0 ? bla : led)); k.add(boll(p[1].x, p[1].y, p[1].z, .085, led, 1, 1, 1, 14), boll(p[2].x, p[2].y, p[2].z, .08, led, 1, 1, 1, 14)); } } });
  r.rotation.z = -.15; g.add(r); g.scale.x = -1; const h = grupp(g); return { g: h };
}
// ytbete med propeller, målat som en påfågelciklid
function am_bete8() {
  const g = wobbla({ L: 3.0, h: KOGGE(.7, .82, .46), d: t => KOGGE(.7, .82, .46)(t) * .86, c: () => 0, nos: null, krokar: [.35, -.65], oga: { t: .87, y: .15, r: .15, iris: 0xe0281c }, metall: .2, rita: (x, b, h) => {
    lod(x, b, h, [[0, '#2c5a1a'], [.2, '#5f9a24'], [.42, '#e0c92c'], [.68, '#ffb21e'], [1, '#ff7a1a']]); x.fillStyle = 'rgba(14,24,12,.86)'; for (const m of [.3, .5, .69]) { x.beginPath(); x.moveTo(b * (m - .035), 0); x.quadraticCurveTo(b * (m - .01), h * .45, b * m, h * .66); x.quadraticCurveTo(b * (m + .025), h * .4, b * (m + .045), 0); x.fill(); }
    x.fillStyle = '#111'; x.beginPath(); x.arc(b * .11, h * .36, 44, 0, 7); x.fill(); x.lineWidth = 16; x.strokeStyle = '#ffe27a'; x.stroke(); x.fillStyle = 'rgba(214,40,20,.85)'; x.beginPath(); x.ellipse(b * .8, h * .78, b * .09, h * .17, 0, 0, 7); x.fill(); } , nos: 'propeller' });
  g.rotation.set(.1, 0, .16); return { g };
}
// en wobbler som ser ut som en piraya
function am_bete9() {
  const h = t => .82 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t * .97 + .015, .9))), .72) * (.8 + .2 * mjuk(0, .5, t)) + .02;
  const g = wobbla({ L: 2.6, h, d: t => h(t) * .42, c: () => 0, nos: 'sked', krokar: [-.55, .4], metall: .35, blank: .24, oga: { t: .82, y: .2, r: .17, iris: 0xe2321e, ut: .9 }, fjallen: 'rgba(235,245,255,.5)', rita: (x, b, hh) => { lod(x, b, hh, [[0, '#27343c'], [.25, '#5d7480'], [.5, '#a9bac0'], [.66, '#e0572c'], [.85, '#e0281a'], [1, '#a81412']]); prickar(x, b, hh, 220, 'rgba(20,30,36,.4)', 4, 10, .02, .5, .05, .78); x.fillStyle = '#7c1010'; x.beginPath(); x.moveTo(b, hh * .52); x.quadraticCurveTo(b * .93, hh * .7, b * .85, hh * .66); x.quadraticCurveTo(b * .92, hh * .82, b, hh * .74); x.fill(); } });
  // tänder, ryggfena och stjärt
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) { const t = .985 - i * .02, k = nat(new THREE.ConeGeometry(.035, .13, 8), lack(0xfffaf0)); k.position.set((t - .5) * 2.6 - .01, -h(t) * (s > 0 ? .28 : .5) - .02, h(t) * .42 * .93 + .015); k.rotation.z = s > 0 ? Math.PI : 0; g.add(k); }
  g.add(fena([[-.7, .5], [-.25, .74], [.3, .8]], [[-.86, .6], [-.55, 1.18], [-.1, 1.22], [.26, .84]], { f0: '#33424b', f1: '#6c808a', stralar: 9 }), fena([[-1.24, -.14], [-1.28, 0], [-1.24, .14]], [[-1.95, -.62], [-1.68, 0], [-1.95, .62]], { f0: '#33424b', f1: '#8a3a30', stralar: 12 }));
  g.rotation.z = .12; return { g };
}
// jigg med arafjädrar
function am_bete10() {
  const g = jigg({ huvud: lack(0xffc21a), r: .4, iris: 0xffffff, svans: k => {
    const F = [0xd61f1c, 0xe8402a].map(f => matt(f, { sheen: 1 })), B = [0x1560c4, 0x2f8ae0].map(f => matt(f, { sheen: 1 })), Y = [matt(0xffc21a), matt(0xffdf5a)]; k.add(knippe(110, .22, 2.5, .3, [...F, F[0]], { tjock: .022, y0: .12, spr: 1.25 }), knippe(60, .22, 1.7, .36, B, { tjock: .024, y0: -.06, spr: 1.35 }), knippe(46, .24, .95, .42, Y, { tjock: .024, spr: 1.5 }));
    const fj = (y, z, a, f, f2, l) => { const w = fena([[.1, 0], [-l * .5, -.03], [-l, 0]], [[.05, .06], [-l * .5, .24], [-l, .03]], { f0: f, f1: f2, stralar: 34, stral: 'rgba(0,0,0,.13)', vag: 0, glans: .4 }), v = fena([[.1, 0], [-l * .5, -.03], [-l, 0]], [[.05, -.06], [-l * .5, -.24], [-l, -.03]], { f0: f, f1: f2, stralar: 34, stral: 'rgba(0,0,0,.13)', vag: 0, glans: .4 }), q = grupp(w, v, stra(V(.1, 0, .01), V(-l * .5, -.03, .015), V(-l, 0, .01), .026, matt(0x222222))); q.position.set(.1, y, z); q.rotation.set(.1, 0, a); k.add(q); };
    fj(.2, .3, -.16, '#d61f1c', '#ff8a2a', 2.5); fj(.02, .42, .02, '#1560c4', '#3fb6ff', 2.2); k.add(ring(.18, 0, 0, .3, .055, lack(0x1b1c20), Math.PI / 2)); } });
  g.rotation.z = .3; return { g };
}
// skeddrag som skimrar som en morfofjäril
function am_bete11() {
  const g = skeddrag({ L: 2.9, form: t => .62 * Math.pow(Math.sin(Math.PI * Math.pow(t * .97 + .015, .78)), .7) + .02, metall: .3, blank: .2, skimmer: 1, rita: (x, b, h) => {
    const l = x.createLinearGradient(0, 0, b, h); [[0, '#0a3fd0'], [.3, '#1c8cff'], [.5, '#46e0ff'], [.68, '#1878f4'], [1, '#0a2aa8']].forEach(([o, f]) => l.addColorStop(o, f)); x.fillStyle = l; x.fillRect(0, 0, b, h);
    x.strokeStyle = 'rgba(6,16,60,.75)'; x.lineWidth = 9; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(b, h * .5); x.bezierCurveTo(b * .7, h * (.5 + (i - 3) * .06), b * .4, h * (.5 + (i - 3) * .13), 0, h * (.5 + (i - 3) * .2)); x.stroke(); }
    x.fillStyle = '#0a0f22'; x.beginPath(); x.rect(0, 0, b, h); x.ellipse(b * .53, h * .5, b * .475, h * .435, 0, 0, 7, true); x.fill('evenodd'); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const v = 1.9 + i * .3; x.beginPath(); x.ellipse(b * .53 + Math.cos(v) * b * .485, h * .5 + Math.sin(v) * h * .455, 13, 10, 0, 0, 7); x.fill(); } } });
  g.rotation.set(-.12, .1, .4); return { g };
}
// en gummigroda i samma färger som pilgiftsgrodan
function am_bete12() {
  const bla = lack(0x1546d8, { roughness: .16 }), g = groda({ m: bla, tass: lack(0x0b1c6a), iris: 0xffdf4a, rita: (x, b, h) => { lod(x, b, h, [[0, '#ffd21e'], [.30, '#ffc107'], [.42, '#1c5cf0'], [1, '#1238b0']]); for (let i = 0; i < 46; i++) { x.fillStyle = '#0b0d18'; x.beginPath(); x.ellipse(slump(.04, .96) * b, slump(0, .36) * h, slump(16, 46), slump(12, 30), slump(0, 3), 0, 7); x.fill(); } prickar(x, b, h, 60, '#07103c', 6, 16, .45, .95); x.strokeStyle = 'rgba(4,8,30,.8)'; x.lineWidth = 9; x.beginPath(); x.moveTo(b, h * .5); x.quadraticCurveTo(b * .88, h * .62, b * .76, h * .56); x.stroke(); } });
  g.rotation.set(.12, -.35, .04); return { g };
}
// eldflugan: lyser i mörkret
function am_bete13() {
  const skal = M({ map: skalkarta((x, b, h) => { lod(x, b, h, [[0, '#5a3a14'], [.03, '#1d1712'], [.5, '#2b211a'], [.86, '#6a4a22'], [1, '#c98f34']]); x.fillStyle = '#e0a832'; x.fillRect(0, h * .0, b, h * .018); x.fillRect(0, h * .60, b, h * .05); }), roughness: .22, clearcoat: 1 }), hals = M({ map: skalkarta((x, b, h) => { lod(x, b, h, [[0, '#d8402a'], [.5, '#ff8a3a'], [1, '#ffc04a']]); x.fillStyle = 'rgba(20,12,10,.85)'; x.beginPath(); x.ellipse(b * .5, 0, b * .26, h * .3, 0, 0, 7); x.fill(); }), roughness: .2, clearcoat: 1 });
  const g = grupp(), e = skalbagge({ skal, hals, huvud: lack(0x17130f), L: 1.75, B: .6, H: .4 }); g.add(e);
  const ljus = sken(0xe8ff5a, 0xd2ff28, .75), karta = ringat([[0, '#f6ffa8'], [.5, '#e4ff50'], [1, '#c9f02a']], 'rgba(120,160,0,.35)', 5); ljus.map = karta; g.add(kropp(1.35, t => .44 * Math.pow(Math.sin(Math.PI * (.04 + .7 * t)), .6), t => .5 * Math.pow(Math.sin(Math.PI * (.04 + .7 * t)), .6), () => -.16, ljus).translateX(-1.15));
  for (const z of [1, -1]) { const w = vinge([[.35, 0, 0], [-.5, -.1, 0], [-1.35, .0, 0], [-1.65, .24, 0]], [[.3, .2, 0], [-.4, .62, 0], [-1.25, .54, 0], [-1.65, .28, 0]], { hinna: 'rgba(240,250,200,.42)', adra: 'rgba(90,80,40,.8)' }); w.position.set(.3, .3, z * .3); w.rotation.set(z > 0 ? .5 : -.9, 0, -.42); g.add(w); }
  g.rotation.set(.62, -.22, .3); g.add(ror([V(1.4, .02), V(1.78, .06)], .03, stal), ring(1.87, .07, 0, .1, .034, stal, .3)); return { g, sken: '214,255,70' };
}
const MODELLER = { am_bete1, am_bete2, am_bete3, am_bete4, am_bete5, am_bete6, am_bete7, am_bete8, am_bete9, am_bete10, am_bete11, am_bete12, am_bete13 };
export { MODELLER };
