// Afrikas beten i 3D. Bilderna prototyp/img/varldar/afrika/beten/<id>.webp tas av: node butik/bilder.cjs afrika
import { THREE, V, M, PI2, stal, krokstal, massing, farg, nat, ror, ring, trekrok, kropp, mjuk, fjall, svep, stra, slump, ringat, enkelkrok, grupp, lack, matt, sken, guld, silver, koppar, svartlack, boll, lod, bula, prickar, lem, ben, oga, svartoga, fena, fisk, KOGGE, wobbla, skeddrag, jigg, knippe, myra, skalbagge, krabba, ledfisk } from './djur.js';

// zebrans ränder: vågiga band som smalnar av nedåt
const zebra = (x, b, h, n, f = '#15151a', luta = .06) => { x.fillStyle = f; for (let i = 0; i < n; i++) { const q = (i + .5) / n * b, w = b / n * slump(.24, .34), v = slump(-.03, .03) * b; x.beginPath(); x.moveTo(q - w, 0); x.bezierCurveTo(q - w * .6 + v, h * .3, q - w * .9 - v + luta * b, h * .6, q + luta * b, h * (.9 + slump(-.08, .08))); x.bezierCurveTo(q + w * .5 - v + luta * b, h * .6, q + w + v, h * .3, q + w, 0); x.fill(); } };

// termiter: ljusa kroppar och mörka huvuden
function af_bete1() {
  const g = grupp(), m = lack(0xc27a35, { roughness: .3 }), bak = M({ map: ringat([[0, '#e9c98d'], [.5, '#fbe9c0'], [1, '#e2b877']], 'rgba(150,95,40,.42)', 8), roughness: .28, clearcoat: 1 });
  for (const [x, y, z, s, rx, ry, rz] of [[-.35, -.35, .5, 1, .34, -.2, .1], [1.35, .55, -.5, .74, .3, .25, -.1], [-1.35, .85, -.7, .7, .3, -.1, .2]]) { const t = myra({ m, bak, stor: 1.12 }); t.position.set(x, y, z); t.rotation.set(rx, ry, rz); t.scale.setScalar(s); g.add(t); }
  return { g };
}
// degbollar av majsmjöl, en sitter på kroken
function af_bete2() {
  const g = grupp(), knol = bula((x, b, h) => { prickar(x, b, h, 900, '#8c8c8c', 3, 12); prickar(x, b, h, 500, '#d8d8d8', 2, 7); }, 1024, 512), m = f => M({ map: farg(1024, 512, (x, b, h) => { x.fillStyle = f; x.fillRect(0, 0, b, h); prickar(x, b, h, 260, 'rgba(255,190,40,.55)', 3, 9); prickar(x, b, h, 200, 'rgba(255,250,225,.6)', 3, 10); }), bumpMap: knol, bumpScale: 2.4, roughness: .72, clearcoat: .15 }), A = m('#f2cf7a'), B = m('#e8bd62');
  const b = (x, y, z, r, q) => { const k = boll(x, y, z, r, q, 1.04, .95, 1, 44); k.rotation.set(x * 2, y * 3, x + y); g.add(k); };
  b(-1.15, -.52, .1, .58, A); b(1.2, -.56, .0, .54, B); b(.0, -.62, .42, .52, B); b(-.55, .22, -.35, .5, B); b(.72, .22, -.35, .47, A);
  const p = [V(.62, 1.62), V(.5, 1.2), V(.32, .62), V(.22, .25)]; for (let i = 1; i <= 10; i++) { const v = -i / 10 * Math.PI * 1.02; p.push(V(-.15 + Math.cos(v) * .37, .22 + Math.sin(v) * .37)); } p.push(V(-.54, .52)); g.add(ror(p, .045, krokstal), ring(.65, 1.72, 0, .1, .036, krokstal)); const s = nat(new THREE.ConeGeometry(.047, .28, 12), krokstal); s.position.set(-.55, .62, 0); g.add(s);
  b(.06, .5, .16, .5, A); return { g };
}
// mopanelarv: tjock, med små taggar och färgglada band
function af_bete3() {
  const n = 10, karta = farg(2048, 512, (x, b, h) => { for (let i = 0; i < n; i++) { const q = i * b / n, w = b / n, s = [[.0, '#1b201c'], [.13, '#e9efe2'], [.27, '#e8c02c'], [.36, '#d8481e'], [.44, '#e8c02c'], [.54, '#c9dcae'], [.80, '#86a08a'], [.9, '#1b201c']]; s.forEach(([o, f], j) => { x.fillStyle = f; x.fillRect(q + o * w, 0, w * ((s[j + 1] || [1])[0] - o) + 1, h); }); } prickar(x, b, h, 2600, 'rgba(255,255,255,.75)', 2, 5); prickar(x, b, h, 1500, 'rgba(20,28,24,.7)', 2, 5); });
  const g = grupp(), r = t => .40 * Math.pow(Math.min(1, t * 9 + .05), .5) * Math.pow(Math.min(1, (1 - t) * 9 + .12), .5) * (1 - .08 * Math.pow(Math.abs(Math.cos(t * n * Math.PI)), 6)), k = svep([V(-2.15, -.32), V(-1.45, -.18), V(-.75, .34), V(0, .52), V(.75, .2), V(1.4, -.2), V(1.95, -.06)], r, r, M({ map: karta, roughness: .42, clearcoat: .5 }), 520, 40); g.add(k);
  const T = V(), Q = V(); for (let i = 0; i < n; i++) for (const a of [-.9, -.3, .3, .9]) { const t = (i + .5) / n; k.bana.getPointAt(t, Q); k.bana.getTangentAt(t, T); const u = V(-T.y, T.x, 0).multiplyScalar(Math.cos(a)).add(V(0, 0, Math.sin(a))), p = Q.clone().addScaledVector(u, r(t) * .96); g.add(stra(p, p.clone().addScaledVector(u, .1), p.clone().addScaledVector(u, .24).add(V(-.05, 0, 0)), .038, svartlack)); }
  g.add(boll(2.0, -.05, 0, .29, lack(0x6a1f12), .9, 1.05, 1)); for (const z of [1, -1]) for (const y of [0, .09]) g.add(boll(2.19, -.02 + y, z * .17, .03, svartlack));
  for (let i = 0; i < 9; i++) for (const z of [1, -1]) { const t = i < 3 ? .97 - i * .06 : .66 - (i - 3) * .1; k.bana.getPointAt(Math.max(.05, t), Q); g.add(lem([[Q.x, Q.y - r(t) * .75, z * .18], [Q.x + .02, Q.y - r(t) * 1.05, z * .21], [Q.x + .06, Q.y - r(t) * 1.25, z * .2]], i < 3 ? .06 : .11, i < 3 ? .02 : .075, lack(i < 3 ? 0x6a1f12 : 0x9bb08a), 20, 12)); }
  g.rotation.z = .06; return { g };
}
// dyngbagge som rullar sin boll
function af_bete4() {
  const g = grupp(), skal = M({ map: farg(1024, 512, (x, b, h) => { lod(x, b, h, [[0, '#14342f'], [.5, '#1d5248'], [1, '#0a1c1a']]); x.strokeStyle = 'rgba(0,8,8,.7)'; x.lineWidth = 6; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(0, h * i / 26); x.lineTo(b, h * i / 26); x.stroke(); } }), roughness: .2, metalness: .45, clearcoat: 1, iridescence: .7, iridescenceIOR: 1.6 }), hals = lack(0x1c4a42, { metalness: .5, roughness: .2 });
  const s = skalbagge({ skal, hals, L: 1.92, B: .78, H: .62 }); s.position.set(-1.0, -.1, .1); s.rotation.set(.5, .12, -.1); s.scale.setScalar(.95); g.add(s);
  const jord = M({ map: farg(1024, 512, (x, b, h) => { x.fillStyle = '#7a5230'; x.fillRect(0, 0, b, h); prickar(x, b, h, 700, i => ['rgba(50,30,14,.5)', 'rgba(170,125,75,.5)', 'rgba(205,165,100,.45)'][i % 3], 3, 16); x.strokeStyle = 'rgba(222,190,120,.7)'; x.lineWidth = 4; for (let i = 0; i < 160; i++) { const q = slump(0, b), y = slump(0, h); x.beginPath(); x.moveTo(q, y); x.lineTo(q + slump(-46, 46), y + slump(-22, 22)); x.stroke(); } }), bumpMap: bula((x, b, h) => { prickar(x, b, h, 700, '#777', 6, 24); prickar(x, b, h, 500, '#ccc', 4, 14); }), bumpScale: 3, roughness: .95 });
  g.add(boll(1.25, .1, .12, .98, jord, 1, .97, 1, 60)); return { g };
}
// en liten sardin
function af_bete5() {
  const g = grupp(), h = t => .40 * Math.pow(Math.sin(Math.PI * (.045 + .93 * Math.pow(t, .84))), .72), F = () => fisk({ L: 3.2, h, d: t => h(t) * .55, metall: .5, blank: .2, fjallen: 'rgba(255,255,255,.35)', oga: { t: .9, y: .14, r: .13, iris: 0xeef2e6 }, rita: (x, b, q) => { lod(x, b, q, [[0, '#1c3f52'], [.2, '#2f6f86'], [.32, '#7fb6bf'], [.42, '#dfeaea'], [.75, '#f7fafa'], [1, '#ffffff']]); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(18,34,46,.65)'; x.beginPath(); x.arc(b * (.14 + i * .068), q * .37, 11, 0, 7); x.fill(); } },
    stjart: { f0: '#7f97a0', f1: '#b9c9cc', langd: .68, hojd: .52, klyka: .55, alfa: .9 }, fenor: [{ bas: [[-.25, .37], [.05, .39], [.3, .38]], topp: [[-.5, .62], [-.2, .84], [.16, .78]], f0: '#7f97a0', f1: '#c4d2d4', stralar: 9, alfa: .85 }, { bas: [[-1.15, -.22], [-.9, -.28], [-.6, -.32]], topp: [[-1.25, -.4], [-1.0, -.52], [-.72, -.56]], f0: '#aebcc0', f1: '#dfe6e6', stralar: 8, alfa: .8 }, { bas: [[.65, -.3], [.75, -.33], [.85, -.34]], topp: [[.3, -.6], [.42, -.66], [.56, -.6]], f0: '#aebcc0', f1: '#dfe6e6', stralar: 6, alfa: .8 }] });
  for (const [x, y, z, s, v] of [[.05, -.32, .4, 1, .1], [-.35, .72, -.4, .78, .16]]) { const f = F(); f.position.set(x, y, z); f.scale.setScalar(s); f.rotation.set(.06, .1, v); g.add(f); } return { g };
}
// flodkrabba: blågrå skal och orange klor
function af_bete6() {
  const m = M({ map: farg(1024, 512, (x, b, h) => { lod(x, b, h, [[0, '#3b4f86'], [.35, '#4f6db0'], [.6, '#7c93c9'], [1, '#e2d2b4']]); prickar(x, b, h, 420, 'rgba(18,26,60,.4)', 2, 8, 0, .6); prickar(x, b, h, 120, 'rgba(190,210,250,.45)', 2, 5, 0, .5); }), roughness: .24, clearcoat: 1 }), g = krabba({ m, ljus: lack(0xe8763a), spets: lack(0xfff0dc), taggar: 0, benm: lack(0xd9602c) });
  g.rotation.set(.62, 0, 0); return { g };
}
// spinnare med kopparblad och pärlor i alla färger
function af_bete7() {
  const g = grupp(ror([V(-1.3, 0), V(1.55, 0)], .026, stal), ring(1.65, 0, 0, .1, .026, stal)), F = [0xd3231c, 0xffffff, 0x1f5fd0, 0xffb71c, 0x1f9a4c, 0x14141a]; let x = .98;
  [[.13, 3], [.17, 0], [.2, 1], [.23, 2], [.25, 3], [.255, 0], [.245, 4], [.225, 1], [.2, 0], [.165, 5], [.13, 3]].forEach(([r, f]) => { const w = r * .82; x -= w * .5; const k = nat(new THREE.TorusGeometry(r * .62, r * .40, 16, 40), lack(F[f], { roughness: .14 })); k.position.set(x, 0, 0); k.rotation.y = Math.PI / 2; k.scale.z = 1.1; g.add(k); x -= w * .5; });
  const b = skeddrag({ L: 1.95, form: t => .5 * Math.pow(Math.sin(Math.PI * Math.pow((1 - t) * .97 + .015, 1.4)), .75) + .015, djup: .26, boj: 0, krok: false, blank: .22, rita: (c, w, h) => { c.fillStyle = '#e8925c'; c.fillRect(0, 0, w, h); }, bump: (c, w, h) => { for (let i = 0; i < 150; i++) { const r = slump(26, 46), a = slump(0, w), d = slump(0, h), l = c.createRadialGradient(a, d, 0, a, d, r); l.addColorStop(0, 'rgba(90,90,90,.8)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.beginPath(); c.arc(a, d, r, 0, 7); c.fill(); } } }); b.children.length = 1; b.position.x = -.97;
  const hall = grupp(b); hall.position.set(1.12, .06, .12); hall.rotation.set(-.35, .1, -.52); g.add(hall, ring(1.12, .05, .04, .09, .024, stal, 1.1)); g.add(trekrok(-1.25, 0, 1.15, .4, -Math.PI / 2)); g.add(knippe(60, -1.25, 1.05, .3, [matt(0xd3231c), matt(0xffffff), matt(0xffb71c)], { tjock: .024 }));
  g.rotation.z = .4; return { g };
}
// wobbler målad som en tigerfisk, med tänder och röda fenor
function af_bete8() {
  const h = t => .05 + .5 * Math.pow(Math.sin(Math.PI * Math.pow(t * .96 + .02, .86)), .75), g = wobbla({ L: 3.0, h, d: t => h(t) * .58, c: t => .05 * Math.sin(t * Math.PI), metall: .45, blank: .2, krokar: [-.55, .5], oga: { t: .87, y: .24, r: .16, iris: 0xffb52a, ut: .9 }, rita: (x, b, hh) => {
    lod(x, b, hh, [[0, '#3f5560'], [.2, '#7d949c'], [.4, '#dfe8ea'], [.8, '#ffffff'], [1, '#f4f6f4']]); x.strokeStyle = 'rgba(16,20,26,.88)'; x.lineCap = 'round'; for (let i = 0; i < 7; i++) { x.lineWidth = 15; x.beginPath(); x.moveTo(b * .03, hh * (.2 + i * .072)); x.bezierCurveTo(b * .3, hh * (.1 + i * .085), b * .6, hh * (.1 + i * .085), b * .78, hh * (.2 + i * .06)); x.stroke(); }
    // munnen med vassa tänder
    x.fillStyle = '#5a1410'; x.beginPath(); x.moveTo(b, hh * .5); x.quadraticCurveTo(b * .92, hh * .54, b * .87, hh * .62); x.quadraticCurveTo(b * .93, hh * .66, b, hh * .62); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const q = b * (.885 + i * .02); x.beginPath(); x.moveTo(q - 12, hh * (.575 - i * .011)); x.lineTo(q + 12, hh * (.565 - i * .011)); x.lineTo(q, hh * .635); x.fill(); } } });
  const r = { f0: '#ff9a2a', f1: '#e0261a', stral: 'rgba(110,10,0,.35)', vag: .02 }; g.add(fena([[-1.42, -.1], [-1.5, .02], [-1.42, .14]], [[-2.15, -.62], [-1.85, 0], [-2.15, .66]], { ...r, stralar: 14 }), fena([[-.35, .5], [-.05, .54], [.25, .53]], [[-.6, .82], [-.25, 1.12], [.1, .98]], { ...r, stralar: 9 }), fena([[-1.1, -.28], [-.9, -.36], [-.75, -.4]], [[-1.35, -.55], [-1.12, -.72], [-.9, -.66]], { ...r, stralar: 7 }));
  g.rotation.z = .12; return { g };
}
// zebrarandig popper
function af_bete9() {
  const h = t => (.14 + .44 * Math.pow(t, .7)) * Math.pow(Math.min(1, t * 9 + .02), .5), g = wobbla({ L: 2.6, h, d: t => h(t) * .92, c: t => .05 * t, nos: 'skal', skal: 0x15151a, krokar: [.2], fjallen: null, oga: { t: .8, y: .3, r: .18, iris: 0xffc928, ut: .9 }, rita: (x, b, hh) => { lod(x, b, hh, [[0, '#fbf8f0'], [.6, '#ffffff'], [1, '#f1ede2']]); zebra(x, b, hh, 10); x.save(); x.translate(0, hh); x.scale(1, -1); zebra(x, b, hh * .35, 10); x.restore(); } });
  g.add(ring(-1.44, 0, 0, .07, .028, stal), trekrok(-1.48, 0, 1.05, .4, -Math.PI / 2 + .1)); g.add(knippe(76, -1.4, 1.3, .32, [matt(0x15151a), matt(0xffffff), matt(0x15151a), matt(0xf4efe2)], { tjock: .024 }));
  // man av styva strån
  for (let i = 0; i < 90; i++) { const t = .16 + i / 90 * .52, x = (t - .5) * 2.6, y = .05 * t + h(t) * .96, z = slump(-.05, .05), l = .24 + .12 * Math.sin(i / 90 * Math.PI); g.add(stra(V(x, y, z), V(x - .02, y + l * .6, z), V(x - .1, y + l, z * 1.6), .026, matt(Math.floor(i / 7) % 2 ? 0xffffff : 0x15151a))); }
  g.rotation.z = .16; return { g };
}
// wobbler målad som en ciklid från den stora sjön
function af_bete10() {
  const h = t => .06 + .66 * Math.pow(Math.sin(Math.PI * Math.pow(t * .95 + .03, .84)), .72), g = wobbla({ L: 2.7, h, d: t => h(t) * .46, c: () => 0, krokar: [-.5, .42], metall: .2, oga: { t: .84, y: .2, r: .18, iris: 0xffd23a, ut: .9 }, lapp: 0xbfe2ff, rita: (x, b, hh) => { lod(x, b, hh, [[0, '#1036b8'], [.35, '#1f7cf0'], [.62, '#3fb4ff'], [1, '#a8e4ff']]); x.fillStyle = 'rgba(8,14,70,.85)'; for (let i = 0; i < 7; i++) { const q = b * (.09 + i * .095); x.beginPath(); x.moveTo(q - 20, 0); x.bezierCurveTo(q - 34, hh * .35, q - 14, hh * .6, q, hh * .84); x.bezierCurveTo(q + 24, hh * .6, q + 34, hh * .35, q + 24, 0); x.fill(); } x.fillStyle = '#ffd21e'; x.beginPath(); x.moveTo(b * .74, hh); x.quadraticCurveTo(b * .84, hh * .66, b, hh * .62); x.lineTo(b, hh); x.fill(); } });
  const r = { f0: '#1f6cf0', f1: '#ffd21e', stral: 'rgba(6,14,80,.4)', vag: .02 }; g.add(fena([[-1.0, .38], [-.3, .68], [.55, .64]], [[-1.35, .66], [-.45, 1.06], [.5, .92]], { ...r, stralar: 15 }), fena([[-1.28, -.14], [-1.36, 0], [-1.28, .14]], [[-1.95, -.52], [-1.86, 0], [-1.95, .54]], { ...r, stralar: 12 }), fena([[-1.0, -.36], [-.8, -.48], [-.62, -.55]], [[-1.3, -.66], [-1.05, -.88], [-.72, -.8]], { ...r, stralar: 8 }));
  g.rotation.z = .1; return { g };
}
// ledad krokodil i miniatyr
function af_bete11() {
  const h = t => t > .74 ? .125 + .07 * Math.pow(Math.max(0, 1 - Math.abs(t - .97) / .05), .5) + .13 * mjuk(.84, .74, t) : .025 + .33 * Math.pow(Math.sin(Math.PI * Math.min(.62, .03 + t * .83)), 1.15), L = 4.2;
  const g = grupp(ledfisk({ L, h, d: t => t > .74 ? .15 + .15 * mjuk(.88, .74, t) : h(t) * 1.05, metall: .08, blank: .32, fjallen: null, bitar: [[0, .20], [.21, .38], [.39, .60], [.61, 1]], vrid: [.12, -.22, .2, 0], oga: null, rita: (x, b, q) => {
    lod(x, b, q, [[0, '#3a5224'], [.4, '#5f7f34'], [.56, '#93a552'], [.68, '#e6dfa4'], [1, '#f4efcc']]); x.strokeStyle = 'rgba(24,36,10,.55)'; x.lineWidth = 5; for (let i = 0; i < 62; i++) for (let j = 0; j < 13; j++) { x.beginPath(); x.rect(i * b / 62 + (j % 2) * 10, j * q / 18, b / 62, q / 18); x.stroke(); } x.fillStyle = 'rgba(24,38,12,.55)'; for (let i = 0; i < 11; i++) { const u = b * (.04 + i * .066); x.beginPath(); x.ellipse(u, q * .3, 22, q * .24, .1, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(30,24,10,.9)'; x.lineWidth = 7; x.beginPath(); x.moveTo(b, q * .52); x.bezierCurveTo(b * .93, q * .47, b * .87, q * .60, b * .77, q * .5); x.stroke(); } }));
  const hall = grupp(), T = M({ color: 0xfffbea, roughness: .3, clearcoat: 1 }), rygg = lack(0x3a5224), huv = L / 2, X = t => (t - 1) * L + huv; g.add(hall);
  for (let i = 0; i < 11; i++) for (const z of [1, -1]) { const k = nat(new THREE.ConeGeometry(.024, i % 4 === 1 ? .13 : .09, 8), T), t = .985 - i * .018; k.position.set(X(t), -.02 + (i % 2 ? .04 : -.03) + .02 * Math.sin(i), z * (.142 + .004 * i)); k.rotation.x = i % 2 ? Math.PI : 0; hall.add(k); }
  for (const z of [1, -1]) { hall.add(boll(X(.80), .27, z * .17, .115, lack(0x5f7f34), 1.2, 1, 1)); hall.add(oga(X(.805), .30, z * .24, .085, { iris: 0xffc21a, vrid: z > 0 ? .2 : 2.9, pupill: .45 })); hall.add(boll(X(.975), .17, z * .06, .05, rygg)); hall.add(ben([[X(.66), -.12, z * .28], [X(.68), -.36, z * .5], [X(.73), -.54, z * .52]], .1, lack(0x5f7f34))); }
  for (let i = 0; i < 6; i++) for (const z of [.09, -.09]) { const k = nat(new THREE.ConeGeometry(.05, .13, 8), rygg), t = .625 + i * .022; k.position.set(X(t), h(t) + .03, z); hall.add(k); }
  // taggar längs de bakre lederna följer med varje led
  let led = g.children[0].children.find(c => c.type === 'Group'); for (const [n, r] of [[7, .34], [6, .28], [7, .2]]) { led = led.children.filter(c => c.type === 'Group').pop(); if (!led) break; for (let i = 0; i < n; i++) { const k = nat(new THREE.ConeGeometry(.05, .16, 8), rygg); k.position.set(-.1 - i * .105, r - i * .012 * (r < .25 ? 1.6 : .8), 0); led.add(k); } if (n === 6) for (const z of [1, -1]) led.add(ben([[-.2, -.1, z * .2], [-.12, -.32, z * .42], [-.02, -.5, z * .44]], .09, lack(0x5f7f34))); }
  g.add(trekrok(.15, -.36, .9, .3), trekrok(-1.0, -.28, .85, .5)); g.rotation.set(.3, .1, .12); return { g };
}
// jigg av rosa fjädrar
function af_bete12() {
  const F = [matt(0xff7f9a, { sheen: .8 }), matt(0xffa3b4, { sheen: .8 }), matt(0xff5f84, { sheen: .8 }), matt(0xffd0d8, { sheen: .8 })], g = jigg({ huvud: lack(0xff6f8e), iris: 0xfff2a0, svans: k => {
    k.add(knippe(170, .32, 2.3, .52, F, { tjock: .03, spr: 1.15, sank: .06 })); k.add(knippe(26, .3, 1.5, .5, [matt(0x17151a)], { tjock: .034, spr: 1.2 }));
    for (const [y, z, v] of [[.12, .22, .16], [-.1, .26, -.1], [.02, -.2, .05]]) { const f = fena([[.2, y, z], [-.8, y + v, z * 1.4], [-2.1, y + v * 2.6, z * 1.3]], [[.2, y + .14, z], [-.9, y + v + .38, z * 1.6], [-2.2, y + v * 2.6 + .12, z * 1.3]], { f0: '#ff6f8e', f1: '#ffc4cf', stralar: 34, stral: 'rgba(200,40,90,.3)', vag: .02, glans: .2 }); k.add(f); }
    for (const x of [.3, .22]) k.add(ring(x, 0, 0, .27, .05, x > .25 ? svartlack : lack(0xffffff), Math.PI / 2)); } });
  // den svarta näbbspetsen
  g.add(boll(1.0, -.02, 0, .13, svartlack, 1.15, 1, 1)); g.rotation.z = .16; return { g };
}
// skeddrag med en sol i guld och rött
function af_bete13() {
  const g = skeddrag({ L: 2.9, form: t => .68 * Math.pow(Math.sin(Math.PI * Math.pow(t * .97 + .015, .9)), .62) + .02, metall: .5, blank: .2, rita: (x, b, h) => {
    const cx = b * .5, cy = h * .5; x.fillStyle = '#ffb928'; x.fillRect(0, 0, b, h); const l = x.createRadialGradient(cx, cy, 60, cx, cy, b * .5); l.addColorStop(0, '#ffd86a'); l.addColorStop(.6, '#ffa61e'); l.addColorStop(1, '#e86a10'); x.fillStyle = l; x.fillRect(0, 0, b, h);
    for (let i = 0; i < 20; i++) { const v = i / 20 * PI2; x.save(); x.translate(cx, cy); x.rotate(v); x.fillStyle = i % 2 ? '#d8261a' : '#fff0a0'; x.beginPath(); x.moveTo(168, -26); x.quadraticCurveTo(i % 2 ? 250 : 330, 16, i % 2 ? 292 : 480, 0); x.quadraticCurveTo(i % 2 ? 230 : 290, 30, 168, 27); x.fill(); x.restore(); }
    for (const [r, f] of [[176, '#c8260f'], [156, '#ffe27a'], [112, '#ff8a14'], [70, '#fff4b8']]) { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } x.strokeStyle = '#fff0a8'; x.lineWidth = 22; x.beginPath(); x.ellipse(cx, cy, b * .47, h * .455, 0, 0, 7); x.stroke(); },
    bump: (x, b, h) => { x.strokeStyle = '#444'; x.lineWidth = 7; for (const r of [176, 112, 70]) { x.beginPath(); x.arc(b * .5, h * .5, r, 0, 7); x.stroke(); } } });
  g.rotation.set(-.1, .1, .36); return { g };
}
// den gyllene skarabén med utbredda vingar och solen mellan frambenen
function af_bete14() {
  const g = grupp(), G = M({ color: 0xffc53a, metalness: 1, roughness: .2, emissive: 0x7a4a00, emissiveIntensity: .35 }), bla = M({ color: 0x1546d0, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, emissive: 0x0a24a0, emissiveIntensity: .35 }), tur = sken(0x1fd0c0, 0x0a8a80, .35), rod = sken(0xf04a22, 0xb01a00, .4);
  // vingarna: tre rader stavar i guldfattning
  for (const q of [1, -1]) {
    const v = (r, a) => V(q * (.42 + Math.cos(a) * r), -.18 + Math.sin(a) * r * .86, -.06 - r * .05);
    [[.40, .80, 7, tur], [.86, 1.30, 11, rod], [1.36, 1.92, 15, bla]].forEach(([r0, r1, n, m], k) => { for (let i = 0; i < n; i++) { const a = .02 + (i + .5) / n * 1.02, w = 1.02 / n * .5; const p = [v(r0, a), v((r0 + r1) / 2, a), v(r1, a)], b = svep(p, t => (r0 + (r1 - r0) * t) * w * .80 * Math.pow(Math.min(1, (1 - t) * 6 + .1), .5), t => .05, m, 30, 16); g.add(b); } g.add(ror(Array.from({ length: 24 }, (_, i) => v(r0 - .03, -.02 + i / 23 * 1.1)), .034, G)); });
    g.add(ror(Array.from({ length: 30 }, (_, i) => v(1.96, -.02 + i / 29 * 1.1)), .045, G), ror([v(.3, -.03), v(1.1, -.03), v(1.98, -.03)], .045, G), ror([v(.3, 1.09), v(1.1, 1.09), v(1.98, 1.09)], .06, G));
  }
  // kroppen sedd ovanifrån
  const k = grupp(), skal = M({ map: farg(1024, 512, (x, b, h) => { x.fillStyle = '#ffcb45'; x.fillRect(0, 0, b, h); x.strokeStyle = 'rgba(130,72,0,.7)'; x.lineWidth = 7; for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(0, h * i / 20); x.lineTo(b, h * i / 20); x.stroke(); } }), roughness: .2, metalness: .9, clearcoat: 1, clearcoatRoughness: .03, emissive: 0x8a5200, emissiveIntensity: .4 });
  k.add(boll(0, -.42, .1, .56, skal, .92, 1.18, .62, 48), boll(0, .24, .12, .46, bla, 1.02, .62, .66, 40), boll(0, .56, .12, .27, G, 1.15, .72, .7, 32)); k.add(ror([V(0, .02, .42), V(0, -.4, .47), V(0, -1.04, .2)], .03, G)); { const r = nat(new THREE.TorusGeometry(.5, .045, 12, 60), G); r.position.set(0, .03, .12); r.scale.set(1.02, .26, 1); r.rotation.x = -.5; k.add(r); } for (const q of [1, -1]) k.add(boll(q * .2, .64, .22, .07, svartlack));
  for (const q of [1, -1]) { k.add(ben([[q * .3, .4, .1], [q * .62, .74, .16], [q * .44, 1.12, .12]], .075, G), ben([[q * .42, -.6, .06], [q * .72, -.86, .1], [q * .5, -1.24, .08]], .075, G)); }
  // solskivan
  k.add(boll(0, 1.28, .1, .36, sken(0xff5a1e, 0xff3a00, .55), 1, 1, .5, 40)); { const r = nat(new THREE.TorusGeometry(.38, .05, 14, 60), G); r.position.set(0, 1.28, .1); k.add(r); }
  g.add(k); g.add(ring(0, 1.78, .1, .09, .03, stal)); { const t = trekrok(0, -1.12, .95, .4); g.add(ring(0, -1.12, .02, .08, .03, stal), t); } g.rotation.set(-.12, .16, .06); g.scale.setScalar(.95);
  return { g, sken: '255,190,60' };
}
const MODELLER = { af_bete1, af_bete2, af_bete3, af_bete4, af_bete5, af_bete6, af_bete7, af_bete8, af_bete9, af_bete10, af_bete11, af_bete12, af_bete13, af_bete14 };
export { MODELLER };
