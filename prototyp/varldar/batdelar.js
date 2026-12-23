// ================= VERKTYGSLÅDAN FÖR BÅTARNA I DE ANDRA VÄRLDARNA =================
// Allt som sticker upp på en båt (tak, master, segel, ratt, motor, räcken ...) byggs med de här verktygen av båtens delar(D) i varldar/<värld>/batar.js.
// Mått i cm: x = framåt, h = höjden i samma mått som höjdkartan (0 = botten, 10 = vattenytan, 63 = relingen på Nordens båtar), z = åt höger.
// Samma delar används i vyn Ändra utseende (bat3d.js), på kartan (bilderna tas därifrån) och i 3D-vyn när man fiskar (batsaker.js).
// Laddas bara när man är i en annan värld än Norden.
import * as THREE from '../tre.js';

const { ror: stangen, rundLada: rund, linj } = window.BAT3D;
const lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hash = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 3.7) * 43758.5453; return v - Math.floor(v); };
const nypa = hex => typeof hex === 'string' ? parseInt(hex.slice(1), 16) : hex;

// ---------- bilderna på materialen (ritas en gång) ----------
const bilder = {};
const bild = (namn, w, h, rita) => bilder[namn] || (bilder[namn] = (() => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})());
const MONSTER = {     // ljusa bilder, färgen kommer från materialet
  tra: () => bild('tra', 512, 256, (x, w, h) => {      // ådring längs med, 1 m x 0,5 m
    x.fillStyle = '#e9e0d4'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 230; i++) { const y = hash(i) * h, a = 2 + 5 * hash(i, 1); x.strokeStyle = `rgba(${hash(i, 2) > .6 ? '255,250,240' : '92,62,36'},${.08 + .22 * hash(i, 3)})`; x.lineWidth = .6 + 1.8 * hash(i, 4) ** 2; for (const o of [0, -h, h]) { x.beginPath(); for (let u = 0; u <= w; u += 32) x.lineTo(u, y + o + a * Math.sin(u / w * 2 * Math.PI * (1 + i % 2) + i)); x.stroke(); } }
  }),
  plank: () => bild('plank', 1024, 512, (x, w, h) => {      // däcksplankor längs med, 4 m x 1 m, åtta plankor i bredd
    const b = h / 8; for (let i = 0; i < 8; i++) { const f = hash(i, 7) * .5 + .5; x.fillStyle = `rgb(${205 + 40 * f | 0},${196 + 38 * f | 0},${180 + 36 * f | 0})`; x.fillRect(0, i * b, w, b);
      for (let k = 0; k < 26; k++) { const y = i * b + 3 + hash(i, k) * (b - 6); x.strokeStyle = `rgba(${hash(k, i) > .6 ? '255,250,238' : '96,68,42'},${.06 + .16 * hash(i + 9, k)})`; x.lineWidth = .8 + 1.6 * hash(k, i + 3); x.beginPath(); for (let u = 0; u <= w; u += 64) x.lineTo(u, y + 1.6 * Math.sin(u / w * 6.283 * (1 + k % 3) + k)); x.stroke(); } }
    x.fillStyle = 'rgba(48,34,24,.85)'; for (let i = 0; i < 8; i++) { x.fillRect(0, i * b - 1.6, w, 3.2); x.fillRect(((i * 3) % 8) / 8 * w, i * b, 3, b); } x.fillRect(0, h - 1.6, w, 1.6);
  }),
  bambu: () => bild('bambu', 256, 512, (x, w, h) => {      // v = längs röret, en led var 40:e cm (0,8 m på höjden)
    x.fillStyle = '#f2ead2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '255,255,240' : '120,96,40'},${.05 + .12 * hash(i, 1)})`; x.fillRect(hash(i, 2) * w, 0, 1 + 5 * hash(i, 3), h); }
    for (const y of [h * .25, h * .75]) { const g = x.createLinearGradient(0, y - 26, 0, y + 26); g.addColorStop(0, 'rgba(120,90,40,0)'); g.addColorStop(.42, 'rgba(110,80,36,.35)'); g.addColorStop(.47, 'rgba(255,250,225,.9)'); g.addColorStop(.53, 'rgba(255,250,225,.9)'); g.addColorStop(.56, 'rgba(70,48,20,.85)'); g.addColorStop(.62, 'rgba(110,80,36,.25)'); g.addColorStop(1, 'rgba(120,90,40,0)'); x.fillStyle = g; x.fillRect(0, y - 26, w, 52); }
  }),
  palm: () => bild('palm', 1024, 256, (x, w, h) => {      // en rad palmblad, spetsarna neråt
    x.clearRect(0, 0, w, h); for (let i = 0; i < 620; i++) { const u = hash(i) * w, l = h * (.62 + .37 * hash(i, 1)), b = 3 + 6 * hash(i, 2), v = (hash(i, 3) - .5) * 26, f = hash(i, 4), q = Math.round(150 + 95 * f); x.fillStyle = `rgb(${q},${Math.round(q * (.84 + .06 * hash(i, 5)))},${Math.round(q * (.52 + .12 * hash(i, 6)))})`; for (const o of [0, -w, w]) { x.beginPath(); x.moveTo(u - b + o, 0); x.lineTo(u + b + o, 0); x.lineTo(u + v + b * .5 + o, l * .75); x.lineTo(u + v * 1.3 + o, l); x.lineTo(u + v - b * .5 + o, l * .75); x.fill(); } }
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(60,40,14,.75)'); g.addColorStop(.3, 'rgba(60,40,14,.12)'); g.addColorStop(1, 'rgba(60,40,14,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  }),
  duk: () => bild('duk', 256, 256, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { x.fillStyle = `rgba(90,80,60,${.05 + .05 * hash(i)})`; x.fillRect(i, 0, 1.4, h); x.fillRect(0, i, w, 1.4); } for (let i = 0; i < 60; i++) { const g = x.createRadialGradient(hash(i) * w, hash(i, 1) * h, 0, hash(i) * w, hash(i, 1) * h, 50); g.addColorStop(0, `rgba(120,100,70,${.05 * hash(i, 2)})`); g.addColorStop(1, 'rgba(120,100,70,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } }),
  rep: () => bild('rep', 64, 64, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(92,70,40,.6)'; x.lineWidth = 6; for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); } }),
  plat: () => bild('plat', 512, 512, (x, w, h) => { x.fillStyle = '#eceef0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '255,255,255' : '40,44,50'},${.03 + .06 * hash(i, 1)})`; x.fillRect(0, hash(i, 2) * h, w, 1 + hash(i, 3)); } }),
  rost: () => bild('rost', 512, 512, (x, w, h) => { x.fillStyle = '#efe6e0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const a = hash(i) * w, b = hash(i, 1) * h, r = 4 + 46 * hash(i, 2) ** 3; for (const o of [0, w, -w]) for (const q of [0, h, -h]) { const g = x.createRadialGradient(a + o, b + q, 0, a + o, b + q, r); g.addColorStop(0, `rgba(116,58,24,${.35 + .4 * hash(i, 3)})`); g.addColorStop(.6, `rgba(130,70,34,${.2 * hash(i, 4)})`); g.addColorStop(1, 'rgba(130,70,34,0)'); x.fillStyle = g; x.fillRect(a + o - r, b + q - r, 2 * r, 2 * r); } } }),
  korg: () => bild('korg', 256, 256, (x, w, h) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const u = (i + j) % 2, g = u ? x.createLinearGradient(i * 16, 0, i * 16 + 16, 0) : x.createLinearGradient(0, j * 16, 0, j * 16 + 16); g.addColorStop(0, '#8d7752'); g.addColorStop(.5, '#f4e8cc'); g.addColorStop(1, '#8d7752'); x.fillStyle = g; x.fillRect(i * 16, j * 16, 16, 16); } }),
};
const SKALA = { tra: [1, 2], plank: [.25, 1], duk: [2.5, 2.5], rep: [12, 12], plat: [1, 1], rost: [.8, .8], korg: [4, 4], palm: [1, 1], bambu: [1, 1.25] };      // upprepningar per meter

// o: bat = måtten (matt() i bat3d.js), sort = bygg i batar.js, motor = bat3d.js utombordare, fin, malbar, stil = { hex, yta }: spelarens färg när den inte dras ut som i vyn
export function verkstad({ fin = 1, malbar = null, stil = null, bat = null, sort = {}, motor = null }) {
  const g = new THREE.Group(), mats = new Map(), vantar = [], sidor = n => Math.max(6, Math.round(n * fin)), rundLada = (l, h, b, r) => fin < .5 ? new THREE.BoxGeometry(l, h, b) : rund(l, h, b, r, fin < 1 ? 2 : 5);
  const V = (x, h, z) => new THREE.Vector3(x / 100, h / 100 - .1, z / 100);
  let mal = g;                              // gruppen som delarna hamnar i (se grupp)
  // material: mat('lack', färg). Samma sort och färg ger samma material, så att allt kan ritas på en gång när man fiskar
  const SORTER = {
    lack: c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }), malat: c => new THREE.MeshStandardMaterial({ color: c, roughness: .5 }), matt: c => new THREE.MeshStandardMaterial({ color: c, roughness: .88 }),
    metall: c => new THREE.MeshStandardMaterial({ color: c, roughness: .42, metalness: .85 }), krom: c => new THREE.MeshStandardMaterial({ color: c, roughness: .15, metalness: 1 }),
    guld: c => new THREE.MeshStandardMaterial({ color: c, roughness: .24, metalness: 1, emissive: linj(0x3a1e00) }), jarn: c => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .6 }),
    ruta: c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .06, metalness: .1, clearcoat: 1, clearcoatRoughness: .03 }),
    glas: c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .05, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    lampa: c => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .5, roughness: .3 }); m.userData.ljus = [.5, 5]; return m; },
    tra: c => med('tra', c, .62), plank: c => med('plank', c, .6), bambu: c => med('bambu', c, .5), duk: c => med('duk', c, .9, { side: THREE.DoubleSide }), rep: c => med('rep', c, .92), plat: c => med('plat', c, .42, { metalness: .8 }), rost: c => med('rost', c, .8), korg: c => med('korg', c, .85),
    palm: c => med('palm', c, .9, { side: THREE.DoubleSide, alphaTest: .45 }),
  };
  const med = (m, color, roughness, mer = {}) => new THREE.MeshStandardMaterial({ color, roughness, map: MONSTER[m](), ...mer });
  const GRUND = { krom: 0xe2e7eb, metall: 0xaeb4ba, guld: 0xffc963, jarn: 0x3a3f46, ruta: 0x18242e, glas: 0xeaf6ff, bambu: 0xc9a95c, palm: 0xb99a5a, rep: 0xd8c79c, duk: 0xf2efe6, plat: 0xb4bac0, tra: 0xb07c4a, plank: 0xd0a474 };
  // 'farg' = spelarens färg, och hex är färgen båten har från början
  function mat(namn, hex = GRUND[namn] ?? 0xffffff) {
    if (namn.isMaterial) return namn; const k = namn + hex; let m = mats.get(k); if (m) return m;
    if (namn === 'farg') {
      const s = stil && stil.hex ? stil : null, y = s && s.yta || [0, .3, 0]; m = new THREE.MeshPhysicalMaterial({ color: linj(s ? s.hex : hex), roughness: s ? y[1] : .34, metalness: s ? y[0] : 0, clearcoat: s && y[0] ? 0 : .8, clearcoatRoughness: .12 });
      if (malbar) malbar(m);
    } else m = SORTER[namn](linj(hex));
    m.userData.hex = nypa(namn === 'farg' && stil && stil.hex ? stil.hex : hex); m.userData.bild = SKALA[namn] ? namn : null; mats.set(k, m); return m;
  }
  // bilden läggs på efter måtten: varje yta får den från det håll den är vänd åt. langs = 'x', 'y' eller 'z': åt vilket håll ådringen går
  function klad(geo, m, langs = 'x') {
    const s = SKALA[m.userData.bild]; if (!s || geo.userData.egenUv) return geo;
    const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], L = 'xyz'.indexOf(langs), bort = N.indexOf(Math.max(...N)), a = bort === L ? (L + 1) % 3 : L, b = 3 - a - bort; uv[i * 2] = P[a] * s[0] + (bort === L ? .37 : 0); uv[i * 2 + 1] = P[b] * s[1] + bort * .31; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
  }
  function M(geo, m, langs) { const o = new THREE.Mesh(klad(geo, m, langs), m); o.castShadow = o.receiveShadow = true; mal.add(o); return o; }
  const yta = (pos, uv, idx, egen) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); if (egen) q.userData.egenUv = 1; return q; };
  // rutnät av punkter: f(u, v) -> [x, h, z], u och v från 0 till 1
  const natet = (nu, nv, f, uvf) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0] / 100, p[1] / 100 - .1, p[2] / 100); uv.push(...(uvf ? uvf(i / nu, j / nv) : [i / nu, j / nv])); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } return yta(pos, uv, idx, !!uvf); };

  const D = {
    THREE, g, bat, V, mat, M, natet, hash, lerp, klamp, fin, sidor,
    klar: () => Promise.all(vantar), vantar,
    // allt som byggs i f hamnar i en egen grupp, som kan flyttas (x, h, z i cm), vridas och få ett namn
    grupp(f, { x = 0, h = 10, z = 0, r = 0, rx = 0, rz = 0, s = 1, namn } = {}) { const fore = mal, q = new THREE.Group(); mal = q; f(); mal = fore; q.position.copy(V(x, h, z)); q.position.y += 0; q.rotation.set(rx, r, rz, 'YXZ'); q.scale.setScalar(s); if (namn) q.name = namn; mal.add(q); return q; },
    // ---------- grundformer ----------
    lada: (x0, x1, h0, h1, z0, z1, m, r = 1.5, langs = 'x') => { const o = M(rundLada((x1 - x0) / 100, (h1 - h0) / 100, (z1 - z0) / 100, r / 100), m, langs); o.position.copy(V((x0 + x1) / 2, (h0 + h1) / 2, (z0 + z1) / 2)); return o; },
    ror: (a, b, r0, r1, m, kanter = 12) => { const o = stangen(V(...a).toArray(), V(...b).toArray(), r0 / 100, (r1 ?? r0) / 100, m, sidor(kanter)); if (SKALA[m.userData.bild]) { const s = SKALA[m.userData.bild], uv = o.geometry.attributes.uv, L = V(...a).distanceTo(V(...b)); for (let i = 0; i < uv.count; i++) { if (m.userData.bild === 'tra' || m.userData.bild === 'duk') uv.setXY(i, uv.getY(i) * L * s[0], uv.getX(i) * .25); else uv.setY(i, uv.getY(i) * L * s[1]); } } mal.add(o); return o; },
    slang: (pkt, r, m, n = 40, sluten = false) => { const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt.map(p => V(...p)), sluten), Math.round(n * Math.max(fin, .5)), r / 100, sidor(9), sluten); if (m.userData.bild === 'rep') { let L = 0; pkt.forEach((p, i) => { if (i) L += V(...p).distanceTo(V(...pkt[i - 1])); }); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L * 14); geo.userData.egenUv = 1; } return M(geo, m); },
    klot: (x, h, z, r, m, sx = 1, sy = 1, sz = 1) => { const o = M(new THREE.SphereGeometry(r / 100, sidor(24), sidor(16)).scale(sx, sy, sz), m); o.position.copy(V(x, h, z)); return o; },
    svarv: (x, h, z, p, m, n = 40) => { const o = M(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r / 100, y / 100)), sidor(n)), m, 'y'); o.position.copy(V(x, h, z)); return o; },
    skiva: (x, h, z, r, tjock, m, axel = 'y', r2) => { const q = new THREE.CylinderGeometry((r2 ?? r) / 100, r / 100, tjock / 100, sidor(28)); if (axel === 'x') q.rotateZ(-Math.PI / 2); if (axel === 'z') q.rotateX(Math.PI / 2); const o = M(q, m); o.position.copy(V(x, h, z)); return o; },
    ring: (x, h, z, R, r, m, axel = 'y', bage = 2 * Math.PI) => { const q = new THREE.TorusGeometry(R / 100, r / 100, fin < .5 ? 4 : sidor(10), fin < .5 ? 10 : sidor(40), bage); if (axel === 'y') q.rotateX(Math.PI / 2); if (axel === 'x') q.rotateY(Math.PI / 2); const o = M(q, m); o.position.copy(V(x, h, z)); return o; },
    // en platta med valfri form: punkter [x, z] sedda uppifrån, h = överkanten
    platta: (pkt, h, tjock, m, r = .8, langs = 'x') => { const s = new THREE.Shape(); pkt.forEach(([x, z], i) => i ? s.lineTo(x / 100, -z / 100) : s.moveTo(x / 100, -z / 100)); const b = Math.min(r, tjock / 2.2) / 100; const q = new THREE.ExtrudeGeometry(s, { depth: tjock / 100 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: fin < .5 ? 1 : 2, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, -tjock / 100 + b, 0); const o = M(q, m, langs); o.position.y = h / 100 - .1; return o; },
    // en skiva som står upp: punkter [x, h] från sidan, mellan z0 och z1
    vagg: (pkt, z0, z1, m, r = .6, langs = 'x') => { const s = new THREE.Shape(); pkt.forEach(([x, h], i) => i ? s.lineTo(x / 100, h / 100 - .1) : s.moveTo(x / 100, h / 100 - .1)); const t = (z1 - z0) / 100, b = Math.min(r / 100, t / 2.2); const q = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: fin < .5 ? 1 : 2, curveSegments: 12 }).translate(0, 0, z0 / 100 + b); return M(q, m, langs); },
    motor: (o, z = 0) => { const q = motor(o, mat('farg', sort.farg ?? 0x8a4a2c), fin); q.position.z = z / 100; q.position.y = (o.lyft || 0) / 100; mal.add(q); return q; },
    // ---------- sammansatta delar ----------
    // hörnen på en rektangel med rundade hörn, till platta(). r = [bak, fram] eller samma i alla hörn
    rundad(x0, x1, z0, z1, r = 10, n = 6) { const [a, b] = Array.isArray(r) ? r : [r, r], ut = []; for (const [cx, cz, rr, v] of [[x1 - b, z1 - b, b, 0], [x0 + a, z1 - a, a, 1], [x0 + a, z0 + a, a, 2], [x1 - b, z0 + b, b, 3]]) for (let i = 0; i <= (rr ? n : 0); i++) { const w = (v + (rr ? i / n : 0)) * Math.PI / 2; ut.push([cx + rr * Math.cos(w), cz + rr * Math.sin(w)]); } return ut; },
    // räcke längs punkterna [x, z]: stolpar från h0 till h1 och ledstänger. h0 och h1 kan vara tal eller funktioner av x
    racke(pkt, h0, h1, m, { r = 1.6, mellan = 70, rader = 2, topp = m, rt = r * 1.25 } = {}) {
      const f0 = typeof h0 === 'function' ? h0 : () => h0, f1 = typeof h1 === 'function' ? h1 : () => h1, h = (x, k) => lerp(f0(x), f1(x), k); let rest = 0;
      for (let i = 0; i < pkt.length - 1; i++) {
        const [a, b] = [pkt[i], pkt[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let k = 1; k <= rader; k++) D.ror([a[0], h(a[0], k / rader), a[1]], [b[0], h(b[0], k / rader), b[1]], k === rader ? rt : r * .7, undefined, k === rader ? topp : m, 7);
        for (; rest <= L; rest += mellan) { const x = lerp(a[0], b[0], rest / L), z = lerp(a[1], b[1], rest / L); D.ror([x, h(x, 0), z], [x, h(x, 1), z], r, undefined, m, 7); } rest -= L;
      }
      const s = pkt[pkt.length - 1]; D.ror([s[0], h(s[0], 0), s[1]], [s[0], h(s[0], 1), s[1]], r, undefined, m, 7);
    },
    // en rad fönster på väggen mellan a och b ([x, z]): karm och glas som sticker ut lite
    fonster(a, b, h0, h1, n, { ram = mat('tra', 0x8a4a22), glas = mat('ruta'), mellan = 12, karm = 4, ut = 1.6, r = 1.2 } = {}) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), v = -Math.atan2(b[1] - a[1], b[0] - a[0]), w = (L - mellan * (n + 1)) / n;
      for (let i = 0; i < n; i++) { const k = (mellan + w / 2 + i * (w + mellan)) / L, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k);
        for (const [d, m2, u] of [[karm, ram, ut], [0, glas, ut + .5]]) { const o = M(rundLada((w + d * 2) / 100, (h1 - h0 + d * 2) / 100, u * 2 / 100, r / 100), m2); o.position.copy(V(x, (h0 + h1) / 2, z)); o.rotation.y = v; } }
    },
    // rund ventil i skrovet
    ventil(x, h, z, r, ringen = mat('guld'), glas = mat('ruta')) { const s = Math.sign(z) || 1; D.ring(x, h, z, r, r * .2, ringen, 'z'); D.skiva(x, h, z - s * .3, r, 1.4, glas, 'z'); },
    // luftintag: ett böjt rör med tratt, öppningen åt håll v
    luftror(x, h, z, r, hojd, m, inne = mat('malat', 0xb5362c), v = 0) {
      D.grupp(() => { D.slang([[0, 0, 0], [0, hojd * .55, 0], [r * .15, hojd * .82, 0], [r * .95, hojd, 0], [r * 1.5, hojd, 0]], r * .62, m, 26); D.ring(r * 1.5, hojd, 0, r, r * .1, m, 'x'); const q = natet(D.sidor(24), 6, (u, k) => { const a = u * 6.2832, R = lerp(r * .6, r, k * k); return [r * (.9 + .6 * k), hojd + Math.sin(a) * R, Math.cos(a) * R]; }); M(q, m); D.skiva(r * 1.32, hojd, 0, r * .9, .6, inne, 'x'); D.skiva(0, 1.5, 0, r * .8, 3, m); }, { x, h: h, z, r: v });
    },
    // livbåt på två stöttor, med presenning
    livbat(x, h, z, L, B, m, duk) {
      const b = u => B / 2 * Math.max(0, 1 - Math.abs(u) ** 2.4) ** .7, ut = natet(28, 10, (a, k) => { const u = a * 2 - 1, v = (k * 2 - 1) * Math.PI / 2, w = Math.abs(u) ** 2.4; return [x + u * L / 2 * (1 - .06 * Math.cos(v)), h + B * .42 * (1 - Math.cos(v) * (1 - .55 * w)) + B * .12 * w, z + b(u) * Math.sin(v)]; });
      M(ut, m).material.side = THREE.DoubleSide; M(natet(24, 8, (a, k) => { const u = a * 2 - 1, v = k * 2 - 1; return [x + u * L / 2 * .985, h + B * .42 + B * .12 * Math.abs(u) ** 2.4 + 1 + B * .11 * (1 - v * v) * (1 - u * u), z - b(u) * v * 1.03]; }), duk); for (const s of [-1, 1]) D.lada(x + s * L * .25 - 3, x + s * L * .25 + 3, h - B * .3, h + B * .18, z - B * .3, z + B * .3, mat('tra', 0x8a5a34), 1);
    },
    // ratt på en stång: lut = hur mycket den lutar bakåt (0 = plan som ett fat, 1,57 = står rakt upp)
    ratt: (x, h, z, R, lut, m, nav = mat('krom'), ekrar = 3) => D.grupp(() => { D.ring(0, 10, 0, R, R * .1, m); for (let i = 0; i < ekrar; i++) { const v = i / ekrar * 6.2832 + .5; D.ror([0, 9, 0], [Math.cos(v) * R, 10, Math.sin(v) * R], R * .07, undefined, nav, 6); } D.klot(0, 9.5, 0, R * .2, nav, 1, .6, 1); D.ror([0, 9, 0], [0, 10 - R * .9, 0], R * .13, undefined, mat('jarn'), 8); }, { x, h, z, rz: lut }),
    // propeller med blad i ett plan tvärs över båten (axeln framåt)
    propeller(x, h, z, R, n, m, bredd = .2, vrid = .5) {
      for (let i = 0; i < n; i++) { const v = i / n * 6.2832 + .35, bl = natet(3, 10, (u, k) => { const r = R * (.08 + .92 * k), b = R * bredd * (.55 + .8 * k * (1 - k) * 2) * (k > .97 ? .6 : 1) * (u - .5), a = vrid * (1 - .6 * k), t = Math.cos(a) * b; return [x + Math.sin(a) * b, h + Math.cos(v) * r - Math.sin(v) * t, z + Math.sin(v) * r + Math.cos(v) * t]; }); const o = M(bl, m); o.material.side = THREE.DoubleSide; }
      D.klot(x, h, z, R * .1, m, 1.3, 1, 1);
    },
    // skovelhjul tvärs över: skovlar på ekrar, och ringar som håller ihop dem
    skovelhjul(x, h, R, B, n, m, m2 = m) {
      for (let i = 0; i < n; i++) D.grupp(() => { D.lada(R * .74, R, 9, 11.4, -B / 2, B / 2, m, .5); for (const z of [-B * .4, 0, B * .4]) D.ror([0, 10, z], [R * .97, 10, z], R * .028, undefined, m2, 6); }, { x, h, rz: i / n * 6.2832 });
      for (const z of [-B * .4, 0, B * .4]) for (const q of [.52, .84]) D.ring(x, h, z, R * q, R * .024, m2, 'z'); D.ror([x, h, -B / 2 - 6], [x, h, B / 2 + 6], R * .07, undefined, mat('jarn'), 10);
    },
    // spänt tyg mellan fyra kanter: buk = hur mycket det välver sig uppåt (minus = hänger), kant = hur långt tyget hänger ner på sidorna
    soltak(x0, x1, z0, z1, h, buk, m, kant = 8, vag = 0) {
      const o = M(natet(28, 22, (u, v) => { const q = v * 2 - 1, p = u * 2 - 1, ut = Math.max(0, Math.abs(q) - .9) / .1, z = lerp(z0, z1, klamp((q / .9 + 1) / 2, 0, 1)); return [lerp(x0, x1, u), h + buk * (1 - Math.min(1, Math.abs(q / .9)) ** 2.2) * (1 - .25 * p * p) - ut * (kant - vag * (.5 - .5 * Math.cos(u * 6.2832 * Math.round((x1 - x0) / 14)))), z]; }, (u, v) => [u * (x1 - x0) / 40, v * (z1 - z0) / 40]), m); o.material.side = THREE.DoubleSide; return o;
    },
    // sadeltak av palmblad längs båten, i rader som ligger omlott: zb = halva bredden, h0 = takfoten, h1 = nocken
    palmtak(x0, x1, zb, h0, h1, { rader = 5, m = mat('palm'), under = mat('matt', 0x6e5228), z = 0 } = {}) {
      const L = x1 - x0, lut = (h1 - h0) / zb;
      for (const s of [-1, 1]) {
        const o = M(natet(1, 1, (u, v) => [s > 0 ? lerp(x0 + 3, x1 - 3, u) : lerp(x1 - 3, x0 + 3, u), lerp(h1 - 2, h0 + 3, v), z + s * lerp(0, zb - 5, v)]), under); o.material.side = THREE.DoubleSide;
        for (let r = rader - 1; r >= 0; r--) { const a = r / rader, b = Math.min(1.12, (r + 1.75) / rader), n = Math.max(8, Math.round(28 * fin)); M(natet(n, 2, (u, v) => { const k = lerp(a, b, v), x = s > 0 ? lerp(x0 - 4, x1 + 4, u) : lerp(x1 + 4, x0 - 4, u), t = 1.6 + 3.4 * v + 1.3 * Math.sin(x * .21 + r * 2 + s) * v; return [x, h1 - lut * zb * k + t, z + s * (zb * k + t * lut * .5)]; }, (u, v) => [u * L / 150 + r * .37 + (s > 0 ? .2 : 0), 1 - v]), m); }
      }
      // gavlarna, och nocken som binder ihop taket
      for (const e of [0, 1]) for (const f of [-1, 1]) M(natet(6, 2, (u, v) => { const k = (e === (f > 0 ? 1 : 0) ? 1 - u : u) * f; return [e ? x1 + 1 + 5 * v : x0 - 1 - 5 * v, h1 - lut * zb * Math.abs(k) * .96 - v * 19 + 1, z + k * zb * .96]; }, (u, v) => [u * zb / 150 + e * .3, 1 - v]), m);
      M(natet(Math.max(8, Math.round(24 * fin)), 10, (u, v) => { const a = (v - .5) * 2, x = lerp(x0 - 6, x1 + 6, u); return [x, h1 + 5.5 - Math.abs(a) * 15 * (.35 + .65 * lut) + 1.2 * Math.sin(x * .5) * Math.abs(a), z + a * 15]; }, (u, v) => [u * L / 150, v < .5 ? 1 - Math.abs(v - .5) * 1.7 : 1 - Math.abs(v - .5) * 1.7]), m);
      for (let x = x0 + 10; x < x1; x += 26) D.slang([[x, h1 - 6 * lut, z - 13], [x, h1 + 6, z], [x, h1 - 6 * lut, z + 13]], 1, mat('rep'), 10);
    },
    // en fjäder: rot i (x, h, z), längd L, bredd b, v = lutning i sidled, lut = lutning bakåt
    fjader(x, h, z, L, b, v, lut, m, skaft = mat('malat', 0xf2ead0)) {
      const p = (k, t) => { const l = L * k, q = l * (1 - .12 * k); return [x - Math.sin(lut) * l * Math.cos(v) - 6 * k * k, h + Math.cos(lut) * Math.cos(v) * q + t * -Math.sin(v), z + Math.sin(v) * q + t * Math.cos(v)]; };
      const o = M(natet(4, 14, (u, k) => p(k, (u - .5) * b * Math.sin(Math.PI * Math.min(1, .12 + k * .9)) ** .7)), m); o.material.side = THREE.DoubleSide; D.slang([p(0, 0), p(.5, 0), p(.92, 0)], b * .05 + .25, skaft, 10);
    },
    // något som hänger på utsidan av skrovet: t = var på relingen (0 bak, .5 fören), h = höjd, ut = cm utanför kanten. I f är z utåt
    utanpa(t, h, ut, f) { const K = bat.K, n = K.length, p = K[((Math.round(t * n) % n) + n) % n]; return D.grupp(f, { x: p.x + p.nx * ut, h: h + p.lyft * 100, z: p.z + p.nz * ut, r: Math.atan2(p.nx, p.nz) }); },
    // trekantigt segel mellan A, B och C ([x, h, z]). buk = hur mycket vinden fyller det i sidled, tyger = våderna, från linjen A-B in mot C
    segel(A, B, C, buk, tyger, sno = .6) {
      const n = tyger.length, L = Math.hypot(...A.map((v, i) => v - B[i])), punkt = (u, v) => { const k = v ** sno, q = i => lerp(lerp(A[i], B[i], u), C[i], v); return [q(0) - 3 * Math.sin(Math.PI * u) * k, q(1), q(2) + buk * Math.sin(Math.PI * u) ** .8 * Math.sin(Math.PI * Math.min(1, v * .93 + .05)) + .8 * Math.sin(u * L * .16) * (1 - v)]; };
      tyger.forEach((m, i) => { const o = M(natet(Math.max(8, Math.round(26 * fin)), Math.max(2, Math.round(26 / n * fin)), (u, v) => punkt(1 - u, lerp(i / n, (i + 1) / n, v)), (u, v) => [u * L / 40, (i + v) / n * L / 40]), m); o.material.side = THREE.DoubleSide; });
      const kant = mat('rep', 0xe8dcc0); for (const r of [Array.from({ length: 13 }, (_, i) => punkt(i / 12, 0)), Array.from({ length: 13 }, (_, i) => punkt(0, i / 12.3)), Array.from({ length: 13 }, (_, i) => punkt(1, i / 12.3))]) D.slang(r, .9, kant, 24);
    },
    // en hoprullad tross
    tross(x, h, z, R, varv = 3, m = mat('rep')) { for (let i = 0; i < varv; i++) D.ring(x, h + 1.5 + i * 2.6, z, R - (i % 2) * 1.6, 1.7, m); D.ring(x, h + 1.4, z, R * .6, 1.6, m); },
    // boj: en boll med ögla
    boj(x, h, z, r, m) { D.klot(x, h + r, z, r, m, 1, 1.05, 1); D.skiva(x, h + 2.1 * r, z, r * .3, r * .35, m); D.ring(x, h + 2.4 * r, z, r * .2, r * .08, mat('jarn'), 'x'); },
    // ---------- paddlar, åror och stakar: ligger i båten, och är borta ur bilden medan gubben paddlar (namnet aror) ----------
    aror(f) { return D.grupp(f, { namn: 'aror' }); },
    paddel(a, b, m = mat('tra', 0xc08a50), blad = [13, 46]) {      // från greppet a till bladets spets b
      const A = V(...a), B = V(...b), L = A.distanceTo(B), N = 44, K = sidor(12), pos = [], uv = [], idx = [], bl = 1 - blad[1] / 100 / L;
      for (let i = 0; i <= N; i++) { const t = i / N, q = klamp((t - bl) / (1 - bl), 0, 1), slut = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .965) / .035) ** 2)), form = q > 0 ? Math.sin(Math.min(1, q * 1.9) * Math.PI / 2) ** 1.3 : 0, grepp = t < .05 ? 1.9 : 1, br = lerp(1.5 * grepp, blad[0] / 2, form) * slut, tj = lerp(1.4, .75, form) * slut; for (let k = 0; k <= K; k++) { const v = k / K * 2 * Math.PI; pos.push(t * L, Math.sin(v) * tj / 100, Math.cos(v) * br / 100); uv.push(t * L, k / K * .3); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const p = i * (K + 1) + k, q = p + K + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
      const o = M(yta(pos, uv, idx, true), m), d = B.sub(A); o.position.copy(A); o.rotation.set(0, -Math.atan2(d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ'); return o;
    },
  };
  return D;
}
// Allt i en grupp som en enda form med färg i varje punkt, till andra spelares båtar i 3D-vyn (de ses alltid på håll)
export function enkel(rot, vilka = () => true) {
  const P = [], N = [], C = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(); rot.updateMatrixWorld(true);
  rot.traverse(o => {
    if (!o.isMesh || o.name === 'aror') return; const m = o.material; if (m.blending === THREE.AdditiveBlending || !vilka(m)) return;
    const h = m.userData.hex ?? 0x888888, q = m.userData.bild ? .86 : 1, f = [h >> 16 & 255, h >> 8 & 255, h & 255].map(x => x / 255 * q), { position: p, normal: q2 } = o.geometry.attributes, ix = o.geometry.index, n = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < n; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q2, j).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(...f); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
