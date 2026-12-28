// ================= VÄRLDARNAS SAKER TILL BÅTEN =================
// Varje ny värld (varld.js) har egna färger, mönster, flaggor, troféer och prylar till båten. De syns i vyn "Ändra utseende" från den dag man har rest dit,
// och de låses upp av det man gör i just den världen (Melvin 2026-12-23). Det man har låst upp kan man ha på båten överallt, och alla andra ser det.
// Listorna läggs till sist i Nordens i batstil.js, som läser den här filen. Där står också hur kraven räknas.
//
//   varld    världen saken hör till. Kraven räknas bara där: ['antal', 40] = 40 fiskar fångade i den världen
//   text     vad man ska göra, när den vanliga texten för kravet (TEXT i batstil.js) inte räcker
//   plats    prylar: sitter på samma ställe som en av Nordens prylar, så bara en av dem får plats åt gången. Allt annat får vara med samtidigt
//   rita     färger: målar båtens sida själv, i stället för en enda färg (hex är färgen inuti båten)
//   pokal    troféer: [fisken på pokalen, färgen på bandet, sjöns namn]. Samma som pokaler i världens bossar.js (test/batvarldar.js jämför dem)
//
// Id:n börjar på världens tecken och får aldrig ändras. De är korta för att hela stilen ska få plats i texten till servern (STIL i server/src/register.js).
// 3D-modellerna finns i batsaker-varldar.js. Lägg till något: se batdesign/LASMIG.md.
(() => {
const TXT = window.TXT || ((s, ...v) => s.raw ? String.raw({ raw: s }, ...v) : s);      // engelska om spelet är det (sprak.js). Utanför spelet är det alltid svenska
const TAU = Math.PI * 2, slump = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------- färger som inte är en enda ton ----------
const tona = (...f) => (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H * .86); f.forEach((c, i) => g.addColorStop(i / (f.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
// slipad malakit: gröna band som ringlar sig runt varandra, som årsringar
function malakit(x, W, H) {
  x.fillStyle = '#0c6b4c'; x.fillRect(0, 0, W, H); const u = H / 250, F = ['#0a5a40', '#17936a', '#0d7352', '#39b98a', '#0b6145', '#1f9f74', '#74d6ae', '#0f7d59'];
  const y = (i, k) => k * 15 * u + Math.sin(i / (97 * u) + k * .16) * 17 * u + Math.sin(i / (41 * u) + 1.7 + k * .09) * 7 * u + Math.sin(i / (263 * u) + .6) * 26 * u;
  for (let k = -4; k < H / (15 * u) + 4; k++) { x.beginPath(); for (let i = 0; i <= W; i += 8 * u) x.lineTo(i, y(i, k)); x.lineTo(W, H + 9); x.lineTo(0, H + 9); x.fillStyle = F[(k + 80) % 8]; x.fill(); }
  for (let k = 0; k < 9; k++) {             // "ögon", där banden går runt
    const cx = W * (k + .5 + (slump(k) - .5) * .7) / 9, cy = H * (.2 + .45 * slump(k + 20)), r = (34 + 26 * slump(k + 40)) * u;
    for (let j = 0; j < 7; j++) { x.beginPath(); x.ellipse(cx, cy, r * 1.5 * (1 - j / 7), r * (1 - j / 7), .2, 0, TAU); x.fillStyle = F[(j + k) % 8]; x.fill(); }
  }
}
// djuphavet: mörkt med små varelser som lyser
function djuphav(x, W, H) {
  tona('#12306b', '#0a1a44', '#050b22')(x, W, H); const u = H / 250;
  for (let k = 0; k < 120; k++) {
    const cx = W * slump(k * 3), cy = H * (.06 + .74 * slump(k * 3 + 1)), r = (k % 9 ? 2.2 + 3 * slump(k * 3 + 2) : 8) * u, f = k % 4 ? '80,235,255' : '190,130,255', g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 4);
    g.addColorStop(0, `rgba(${f},.55)`); g.addColorStop(1, `rgba(${f},0)`); x.fillStyle = g; x.fillRect(cx - r * 4, cy - r * 4, r * 8, r * 8); x.fillStyle = '#e8feff'; x.beginPath(); x.arc(cx, cy, r * .62, 0, TAU); x.fill();
  }
}

// stelnad lava: svarta plattor (Voronoi) med glöden kvar i sprickorna, ljusast längst ner
function lava(x, W, H) {
  const u = H / 250, R = 58 * u, P = []; tona('#ffb52e', '#ff7a16', '#ffd45a')(x, W, H); for (let j = -1; j < H / (R * .8) + 1; j++) for (let i = -1; i < W / R + 2; i++) { const k = P.length; P.push([(i + (j % 2 ? .5 : 0) + (slump(k + 40) - .5) * .8) * R, (j + .3 + (slump(k + 900) - .5) * .7) * R * .8]); }
  P.forEach(([a, b], k) => {
    let F = [[-R, -R], [R, -R], [R, R], [-R, R]]; const spr = (1.6 + 3.6 * b / H * (.5 + slump(k + 77))) * u;
    for (const [c, d] of P) { const nx = c - a, ny = d - b, l = Math.hypot(nx, ny); if (!l || l > R * 2.6) continue; const m = l / 2 - spr, s = p => (p[0] * nx + p[1] * ny) / l - m, N = []; F.forEach((p, i) => { const q = F[(i + 1) % F.length], e = s(p), f = s(q); if (e <= 0) N.push(p); if ((e < 0) !== (f < 0) && e !== f) { const t = e / (e - f); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); F = N; if (F.length < 3) return; }
    x.beginPath(); F.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](a + p[0], b + p[1])); x.closePath(); const t = slump(k + 5); x.fillStyle = `rgb(${46 + 26 * t | 0},${28 + 16 * t | 0},${26 + 14 * t | 0})`; x.fill(); x.lineWidth = 2.4 * u; x.strokeStyle = 'rgba(150,44,10,.75)'; x.stroke();
  });
}
// dinosaurieskinn: fjäll i förband, mörkare ränder och en ljusare mage
function skinn(x, W, H) {
  tona('#3f5a2a', '#6b8a3e', '#c9bd7a')(x, W, H); const u = H / 250; for (let k = 0; k < 26; k++) { const cx = W * (k + .5) / 26, b = (20 + 16 * slump(k)) * u; x.fillStyle = 'rgba(34,46,18,.42)'; x.beginPath(); x.moveTo(cx - b, 0); x.quadraticCurveTo(cx - b * .2, H * .3, cx + (slump(k + 9) - .5) * 40 * u, H * (.42 + .2 * slump(k + 19))); x.quadraticCurveTo(cx + b * .6, H * .25, cx + b, 0); x.fill(); }
  const r = 11 * u; for (let j = 0; j < H / (r * 1.5); j++) for (let i = 0; i < W / (r * 1.9) + 1; i++) { const k = i * 7 + j * 131, cx = (i + (j % 2 ? .5 : 0)) * r * 1.9, cy = j * r * 1.5, stor = slump(k) > .955 && j < 9 ? 1.75 : 1; x.fillStyle = `rgba(255,248,190,${.10 + .12 * slump(k + 3)})`; x.beginPath(); x.ellipse(cx - r * .15, cy - r * .2, r * .72 * stor, r * .58 * stor, 0, 0, TAU); x.fill(); x.lineWidth = 1.6 * u; x.strokeStyle = 'rgba(24,34,12,.40)'; x.beginPath(); x.ellipse(cx, cy, r * .92 * stor, r * .78 * stor, 0, 0, TAU); x.stroke(); }
}
// opal: mjölkigt blått med flagor av alla regnbågens färger
function opal(x, W, H) {
  tona('#bfeee8', '#5cc4d2', '#3a86c8', '#4a58b4')(x, W, H); const u = H / 250; for (let k = 0; k < 420; k++) { const cx = W * slump(k * 3), cy = H * slump(k * 3 + 1), r = (9 + 26 * slump(k * 3 + 2)) * u, v = slump(k + 71) * TAU; x.fillStyle = `hsla(${(cx / W * 900 + slump(k + 13) * 120) % 360 | 0},92%,${58 + 16 * slump(k + 33)}%,${.22 + .4 * slump(k + 53)})`; x.beginPath(); for (let i = 0; i < 5; i++) { const a = v + i / 5 * TAU, q = r * (.55 + .6 * slump(k * 5 + i)); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * .7); } x.closePath(); x.fill(); }
}

// ---------- mönstren ----------
// Samma sorts bild som i ritaSida (batstil.js): båtens sida 2048 x 250, vänster = aktern, överkanten = relingen, det nedersta är under vattnet. x har redan mönstrets färg (m)
const LONNLOV = 'm-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z';
let lovet = null; const lonnlov = (x, cx, cy, r, v = 0) => { lovet = lovet || new Path2D(LONNLOV); x.save(); x.translate(cx, cy); x.rotate(v); x.scale(r / 2030, r / 2030); x.fill(lovet); x.restore(); };
const stjarna = (x, cx, cy, r, n = 5, inre = .382, v = 0) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = v - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inre : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
// en flik av ett blad från (0, 0) till (l, 0), så bred som b. bladform ritar formen, och den som anropar fyller den
const bladform = (x, l, b) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * .28, -b, l * .72, -b * .9, l, 0); x.bezierCurveTo(l * .72, b * .9, l * .28, b, 0, 0); };
const MONSTER = {
  na_lov(x, W, H) {                         // löven virvlar bakåt längs sidan, tätast i fören
    const u = H / 250; for (let k = 0; k < 34; k++) { const q = (k + .5) / 34, s = 1 - (1 - q) ** 1.25; x.globalAlpha = k % 3 === 1 ? .5 : 1; lonnlov(x, W * (.985 - .97 * (1 - s)), H * (.1 + .52 * slump(k + 3)), (24 + 21 * slump(k + 50) * (.4 + .6 * q)) * u, (slump(k + 90) - .5) * 3.6); }
  },
  na_stjarna(x, W, H) {                     // ett band med stjärnor mellan två ränder, som på gamla flodbåtar
    const y = H * .32, b = H * .125; x.fillRect(0, y - b * 1.62, W, H * .032); x.fillRect(0, y + b * 1.36, W, H * .032); for (let i = 0; i < 27; i++) stjarna(x, W * (i + .5) / 27, y + b * .08, i % 2 ? b * .52 : b);
  },
  am_blad(x, W, H) {                        // palmblad och hålblad (monstera) som växer upp från vattnet
    const u = H / 250; x.save();
    const palm = (cx, cy, v, l) => { x.save(); x.translate(cx, cy); x.rotate(v); x.fillRect(0, -1.8 * u, l * .96, 3.6 * u); for (let i = 1; i < 12; i++) for (const s of [-1, 1]) { const q = i / 12; x.save(); x.translate(l * q * .94, 0); x.rotate(s * (1.12 - .62 * q)); bladform(x, l * .46 * Math.sin(Math.PI * (.2 + .72 * q)), 5.6 * u); x.fill(); x.restore(); } x.restore(); };
    const hal = (cx, cy, v, r) => {
      x.save(); x.translate(cx, cy); x.rotate(v); x.beginPath(); x.moveTo(-r * .55, 0);
      for (const s of [-1, 1]) { const P = [[-.95, .42], [-.62, .92], [0, 1.02], [.62, .8], [1.5, 0]]; if (s > 0) P.reverse(); x.lineTo(s > 0 ? r * 1.5 : -r * .55, 0); (s > 0 ? P.slice(1) : P).forEach(([a, b]) => x.lineTo(a * r, b * r * -s)); }
      x.closePath(); x.lineJoin = x.lineCap = 'round'; x.globalCompositeOperation = 'destination-out'; x.lineWidth = r * .62; x.stroke();      // luft runt bladet, så att det syns mot palmerna
      x.globalCompositeOperation = 'source-over'; x.lineWidth = r * .22; x.stroke(); x.fill(); x.globalCompositeOperation = 'destination-out';      // flikarna: skåror in från kanten, och hål längs mittnerven
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.42 + i * .42; x.lineWidth = r * .13; x.beginPath(); x.moveTo((a + .12) * r, s * r * .42); x.lineTo((a + .5) * r, s * r * 1.3); x.stroke(); x.beginPath(); x.ellipse((a + .02) * r, s * r * .21, r * .085, r * .045, s * .7, 0, TAU); x.fill(); }
      x.restore();
    };
    // ritas för sig, så att skårorna visar båtens färg
    const c = x.canvas.ownerDocument.createElement('canvas'); c.width = W; c.height = H; const y = c.getContext('2d'), farg = x.fillStyle; y.fillStyle = y.strokeStyle = farg; const ut = x; x = y;
    for (let k = 0; k < 13; k++) { const cx = W * (k + .5) / 13 + (slump(k) - .5) * 40 * u; palm(cx - 46 * u, H * .98, -1.15 - .5 * slump(k + 9), (160 + 60 * slump(k + 5)) * u); palm(cx + 36 * u, H * .98, -1.75 - .5 * slump(k + 19), (150 + 60 * slump(k + 15)) * u); }
    for (let k = 0; k < 13; k++) hal(W * (k + (k % 2 ? .1 : .16)) / 13 + 30 * u, H * (.36 + .16 * slump(k + 31)), -1.3 + (slump(k + 32) - .5) * 1.3, (38 + 10 * slump(k + 33)) * u);
    ut.restore(); ut.drawImage(c, 0, 0);
  },
  am_orm(x, W, H) {                         // anakondans fläckar: ringar i två rader, och en ljus rand under
    const u = H / 250, form = (cx, cy, a, b, v) => { x.beginPath(); for (let i = 0; i <= 28; i++) { const w = i / 28 * TAU, r = 1 + .1 * Math.sin(w * 3 + v) + .06 * Math.sin(w * 5 + v * 2); x.lineTo(cx + Math.cos(w) * a * r, cy + Math.sin(w) * b * r); } x.closePath(); };
    for (let k = 0; k < 25; k++) { const s = 1 - .35 * Math.abs(k / 24 - .45) * 2, cx = W * (k + .5) / 25; form(cx, H * .2, 31 * u * s, 24 * u * s, k * 2.1); x.fill(); form(cx + W / 50, H * .455, 22 * u * s, 19 * u * s, k * 1.3 + 4); x.lineWidth = 8 * u; x.stroke(); x.beginPath(); x.arc(cx + W / 50, H * .455, 6.5 * u * s, 0, TAU); x.fill(); }
    for (let k = 0; k < 90; k++) { x.beginPath(); x.ellipse(W * (k + .5) / 90, H * .6, W / 215, 4.4 * u, 0, 0, TAU); x.fill(); }
  },
  af_zebra(x, W, H) {                       // ränder som delar sig nedåt, smalare mot fören
    const u = H / 250; for (let k = 0; k < 44; k++) {
      const q = k / 44, cx = W * (1 - (1 - q) ** 1.12), b = (15 - 5 * q + 5 * slump(k)) * u, l = (14 + 30 * slump(k + 7)) * u, y = d => H * d, v = d => cx + Math.sin(d * 3.2 + k * .7) * 11 * u - l * d;
      x.beginPath(); x.moveTo(v(0) - b, 0); x.bezierCurveTo(v(.25) - b * 1.25, y(.25), v(.5) - b, y(.5), v(.86) - b * .15, y(.86)); x.bezierCurveTo(v(.5) + b * .8, y(.5), v(.25) + b * .95, y(.25), v(0) + b, 0); x.fill();
      if (k % 3 === 0) { x.beginPath(); x.moveTo(v(.32) - b, y(.32)); x.quadraticCurveTo(v(.5) - b * 2.9, y(.5), v(.74) - b * 3, y(.8)); x.quadraticCurveTo(v(.5) - b * 1.4, y(.52), v(.42) + b * .2, y(.42)); x.fill(); }
    }
  },
  af_giraff(x, W, H) {                      // fläckar som nästan möts: varje fläck är alla punkter som är närmast den (Voronoi), indragna från kanten
    const u = H / 250, P = [], R = 62 * u; for (let j = -1; j < H * .92 / (R * .82) + 1; j++) for (let i = -1; i < W / R + 2; i++) { const k = P.length; P.push([(i + (j % 2 ? .5 : 0) + (slump(k) - .5) * .52) * R, (j + .3 + (slump(k + 500) - .5) * .5) * R * .82]); }
    for (const [a, b] of P) {
      let F = [[-R, -R], [R, -R], [R, R], [-R, R]];
      for (const [c, d] of P) { const nx = c - a, ny = d - b, l = Math.hypot(nx, ny); if (!l || l > R * 2.4) continue; const m = l / 2 - 5 * u, s = p => (p[0] * nx + p[1] * ny) / l - m, N = []; F.forEach((p, i) => { const q = F[(i + 1) % F.length], e = s(p), f = s(q); if (e <= 0) N.push(p); if ((e < 0) !== (f < 0) && e !== f) { const t = e / (e - f); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); F = N; if (F.length < 3) break; }
      if (F.length < 3) continue; x.beginPath(); F.forEach((p, i) => { const q = F[(i + 1) % F.length], n = F[(i + 2) % F.length], m = (e, f) => [a + (e[0] + f[0]) / 2, b + (e[1] + f[1]) / 2]; if (!i) x.moveTo(...m(p, q)); x.quadraticCurveTo(a + q[0], b + q[1], ...m(q, n)); }); x.closePath(); x.fill();
    }
  },
  ko_tapa(x, W, H) {                        // band med trianglar, romber och vågor, som på målat barktyg från Stilla havet
    const u = H / 250, y0 = H * .1, band = (y, h) => x.fillRect(0, y, W, h); band(y0, 5 * u); band(y0 + 118 * u, 5 * u); band(y0 + 38 * u, 4 * u); band(y0 + 82 * u, 4 * u);
    const n = 64, b = W / n; for (let i = 0; i < n; i++) { const a = i * b; x.beginPath(); x.moveTo(a, y0 + 38 * u); x.lineTo(a + b / 2, y0 + 9 * u); x.lineTo(a + b, y0 + 38 * u); x.fill(); x.beginPath(); x.moveTo(a, y0 + 86 * u); x.lineTo(a + b / 2, y0 + 114 * u); x.lineTo(a + b, y0 + 86 * u); x.fill(); }
    const m = 32, c = W / m; x.lineWidth = 4.5 * u; for (let i = 0; i < m; i++) { const cx = (i + .5) * c, cy = y0 + 62 * u, r = 15 * u; if (i % 2) { x.beginPath(); x.moveTo(cx - r * 1.7, cy); x.lineTo(cx, cy - r); x.lineTo(cx + r * 1.7, cy); x.lineTo(cx, cy + r); x.closePath(); x.stroke(); x.beginPath(); x.arc(cx, cy, 4.6 * u, 0, TAU); x.fill(); } else for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .72, cy, r * .68, 0, TAU); x.stroke(); } }
  },
  ko_rev(x, W, H) {                         // koraller från vattnet och uppåt, med bubblor och små fiskar
    const u = H / 250; x.lineCap = x.lineJoin = 'round';
    const gren = (px, py, v, l, b, d) => { const qx = px + Math.cos(v) * l, qy = py + Math.sin(v) * l; x.lineWidth = b; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); if (d) for (const s of [-1, 1]) gren(qx, qy, v + s * (.36 + .22 * slump(px + py * 3 + s)), l * (.7 + .16 * slump(qx + s)), b * .76, d - 1); };
    const solfj = (cx, cy, r) => { x.lineWidth = 4 * u; for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * .2; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a) * r * .5 + i * 1.5 * u, cy + Math.sin(a) * r * .6, cx + Math.cos(a * .94 - .09) * r, cy + Math.sin(a) * r); x.stroke(); } for (const k of [.45, .7, .95]) { x.beginPath(); x.arc(cx, cy, r * k, -Math.PI / 2 - .8, -Math.PI / 2 + .8); x.stroke(); } };
    for (let k = 0; k < 18; k++) { const cx = W * (k + .5) / 18 + (slump(k) - .5) * 46 * u; if (k % 3 === 1) solfj(cx, H * .8, (92 + 34 * slump(k + 8)) * u); else gren(cx, H * .84, -Math.PI / 2 + (slump(k + 4) - .5) * .3, (42 + 15 * slump(k + 6)) * u, 13 * u, 3); }
    for (let k = 0; k < 40; k++) { x.lineWidth = 3 * u; x.beginPath(); x.arc(W * slump(k + 200), H * (.06 + .34 * slump(k + 240)), (3 + 6 * slump(k + 280)) * u, 0, TAU); x.stroke(); }
    for (let k = 0; k < 11; k++) { const cx = W * (k + .3 + .4 * slump(k + 60)) / 11, cy = H * (.1 + .16 * slump(k + 70)), r = 17 * u; x.beginPath(); x.ellipse(cx, cy, r, r * .52, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(cx - r * .8, cy); x.lineTo(cx - r * 1.65, cy - r * .55); x.lineTo(cx - r * 1.65, cy + r * .55); x.fill(); }
  },
  ur_spar(x, W, H) {                        // en flock har gått förbi: tre tår och en klo i varje steg, i två rader
    const u = H / 250, kloform = (l, b) => { x.beginPath(); x.moveTo(0, -b); x.bezierCurveTo(l * .5, -b * 1.25, l * .8, -b * .55, l, 0); x.bezierCurveTo(l * .8, b * .55, l * .5, b * 1.25, 0, b); x.bezierCurveTo(-b * .9, b * .6, -b * .9, -b * .6, 0, -b); x.fill(); };
    const fot = (cx, cy, s, v) => { x.save(); x.translate(cx, cy); x.rotate(v); for (const [a, l] of [[-.62, 37], [0, 47], [.62, 37]]) { x.save(); x.rotate(a); x.translate(9 * s, 0); kloform(l * s, 8.4 * s); x.restore(); } x.beginPath(); x.ellipse(-5 * s, 0, 17 * s, 13.5 * s, 0, 0, TAU); x.fill(); x.restore(); };
    for (let k = 0; k < 17; k++) { fot(W * (k + .35) / 17, H * (k % 2 ? .17 : .36), 1.02 * u, (k % 2 ? .16 : -.16)); fot(W * (k + .85) / 17, H * (k % 2 ? .63 : .52), .56 * u, (k % 2 ? -.2 : .2)); }
  },
  ur_kaft(x, W, H) {                        // en tyrannosaurus gap i fören, med öga och ränder bakåt
    const u = H / 250, x0 = W * .66, x1 = W * .985, over = q => H * (.40 - .13 * q + .10 * Math.sin(q * Math.PI)), under = q => H * (.62 - .12 * q - .02 * Math.sin(q * 9)), px = q => x0 + (x1 - x0) * q;
    x.save(); x.lineWidth = 7 * u; x.lineCap = 'round'; for (const f of [over, under]) { x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(px(i / 40), f(i / 40)); x.stroke(); }
    for (let i = 0; i < 17; i++) { const q = (i + .6) / 17, s = .55 + .6 * Math.sin(Math.PI * Math.min(1, q * 1.1)) * (i % 2 ? .8 : 1.1), b = W * .0078 * (.7 + .5 * s); for (const [f, h] of [[over, 46 * s], [under, -34 * s]]) { const X = px(q), y = f(q); x.beginPath(); x.moveTo(X - b, y); x.quadraticCurveTo(X - b * .75, y + h * u * .6, X - b * .55, y + h * u); x.quadraticCurveTo(X + b * .7, y + h * u * .55, X + b, y); x.fill(); } }
    const ox = W * .80, oy = H * .125; x.lineWidth = 6 * u; x.beginPath(); x.ellipse(ox, oy, 31 * u, 17 * u, .12, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(ox, oy, 5.5 * u, 15 * u, .1, 0, TAU); x.fill(); x.beginPath(); x.moveTo(ox - 58 * u, oy - 6 * u); x.quadraticCurveTo(ox, oy - 40 * u, ox + 50 * u, oy - 8 * u); x.quadraticCurveTo(ox, oy - 27 * u, ox - 58 * u, oy - 6 * u); x.fill(); x.beginPath(); x.ellipse(W * .955, H * .12, 10 * u, 6 * u, -.4, 0, TAU); x.fill();
    for (let k = 0; k < 17; k++) { const q = k / 17, cx = W * (.62 - .61 * q), b = (17 - 7 * q) * u, h = H * (.44 + .22 * slump(k + 4)) * (1 - .25 * q); x.beginPath(); x.moveTo(cx - b, 0); x.bezierCurveTo(cx - b * 1.1, h * .5, cx - b * 1.6, h * .8, cx - b * 2.2, h); x.bezierCurveTo(cx - b * .2, h * .75, cx + b * .9, h * .4, cx + b, 0); x.fill(); } x.restore();
  },
  ur_ben(x, W, H) {                         // skelettet av en långhals längs hela sidan: skallen i fören och svansen i aktern
    const u = H / 250, y = q => H * (.30 - .10 * Math.sin(q * Math.PI * .92) - .09 * Math.max(0, q - .72) / .28 + .16 * Math.max(0, .3 - q) / .3), X = q => W * (.02 + .90 * q); x.save(); x.lineCap = x.lineJoin = 'round';
    for (let i = 0; i < 74; i++) { const q = i / 73, s = .35 + .95 * Math.sin(Math.PI * Math.min(1, .06 + q * .94)) ** .8, r = 7.5 * u * s; x.save(); x.translate(X(q), y(q)); x.beginPath(); x.ellipse(0, 0, W / 73 * .38, r, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-3 * u, -r); x.lineTo(-7 * u * s, -r - 13 * u * s); x.lineTo(3 * u, -r); x.fill(); x.restore(); }
    for (let i = 0; i < 13; i++) { const q = .40 + i * .0205, l = H * .36 * Math.sin(Math.PI * (.2 + .62 * i / 12)); x.lineWidth = 6.4 * u; x.beginPath(); x.moveTo(X(q), y(q) + 6 * u); x.bezierCurveTo(X(q) + 26 * u, y(q) + l * .4, X(q) + 18 * u, y(q) + l * .85, X(q) - 12 * u, y(q) + l); x.stroke(); }
    const ben = (q, v, l) => { let a = X(q), b = y(q) + 9 * u; for (const [d, t, w] of [[v, l, 13], [-v * .9, l * .86, 10]]) { const c = a + Math.sin(d) * t * u, e = b + Math.cos(d) * t * u; x.lineWidth = w * u; x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); for (const [m, n] of [[a, b], [c, e]]) { x.beginPath(); x.arc(m, n, w * .72 * u, 0, TAU); x.fill(); } a = c; b = e; } x.beginPath(); x.ellipse(a + 9 * u, b + 4 * u, 17 * u, 6 * u, 0, 0, TAU); x.fill(); };
    ben(.375, .25, 58); ben(.405, -.28, 58); ben(.64, .3, 54); ben(.665, -.25, 54);
    x.translate(X(1) + 26 * u, y(1) + 4 * u); x.beginPath(); x.moveTo(-28 * u, -12 * u); x.bezierCurveTo(-6 * u, -27 * u, 18 * u, -20 * u, 46 * u, -1 * u); x.quadraticCurveTo(52 * u, 9 * u, 36 * u, 10 * u); x.lineTo(-18 * u, 11 * u); x.closePath(); x.moveTo(-2 * u, -7 * u); x.arc(-8 * u, -7 * u, 6.5 * u, 0, TAU, true); x.moveTo(20 * u, -6 * u); x.arc(16 * u, -5 * u, 4 * u, 0, TAU, true); x.fill('evenodd'); x.lineWidth = 7 * u; x.beginPath(); x.moveTo(-18 * u, 21 * u); x.lineTo(34 * u, 18 * u); x.stroke(); x.restore();
  },
};

// ---------- flaggorna ---------- (vänster kant sitter mot stången)
const falt = (x, w, h, farg) => { x.fillStyle = farg; x.fillRect(0, 0, w, h); };
function unionJack(x, w, h) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); falt(x, w, h, '#012169'); const linje = (a, b, c, d, farg, t) => { x.strokeStyle = farg; x.lineWidth = t; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }, cx = w / 2, cy = h / 2;
  linje(0, 0, w, h, '#fff', h * .2); linje(w, 0, 0, h, '#fff', h * .2);
  for (const [a, b] of [[0, 0], [w, h], [w, 0], [0, h]]) { const l = Math.hypot(w, h), nx = (cy - b) / l * 2, ny = -(cx - a) / l * 2, d = h * .034; linje(a - nx * d, b - ny * d, cx - nx * d, cy - ny * d, '#e4002b', h * .068); }
  x.fillStyle = '#fff'; x.fillRect(cx - h * .167, 0, h * .333, h); x.fillRect(0, cy - h * .167, w, h * .333); x.fillStyle = '#e4002b'; x.fillRect(cx - h * .1, 0, h * .2, h); x.fillRect(0, cy - h * .1, w, h * .2); x.restore();
}
const FLAGGOR = {
  na_kanada(x, w, h) { falt(x, w, h, '#fff'); x.fillStyle = '#d80621'; x.fillRect(0, 0, w * .25, h); x.fillRect(w * .75, 0, w * .25, h); lonnlov(x, w / 2, h * .5, h * .42); },
  na_usa(x, w, h) {
    for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fff' : '#b31942'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } const W = w * .42, H = h * 7 / 13; x.fillStyle = '#0a3161'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff';
    for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) stjarna(x, W * (i * 2 + (j % 2 ? 2 : 1)) / 12, H * (j + 1) / 10, h * .031);
  },
  na_alaska(x, w, h) {                      // Karlavagnen och Polstjärnan
    falt(x, w, h, '#0f204b'); x.fillStyle = '#ffb612'; for (const [a, b] of [[.13, .25], [.26, .35], [.345, .43], [.425, .525], [.41, .69], [.565, .765], [.645, .6]]) stjarna(x, w * a, h * b, h * .055); stjarna(x, w * .86, h * .19, h * .09);
  },
  am_brasilien(x, w, h) {
    falt(x, w, h, '#009739'); x.fillStyle = '#fedd00'; x.beginPath(); x.moveTo(w * .085, h / 2); x.lineTo(w / 2, h * .12); x.lineTo(w * .915, h / 2); x.lineTo(w / 2, h * .88); x.fill();
    const cx = w / 2, cy = h / 2, r = h * .25; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = '#012169'; x.fill(); x.clip(); x.fillStyle = '#fff'; for (let k = 0; k < 20; k++) { const a = slump(k * 2) * TAU, q = Math.sqrt(slump(k * 2 + 1)) * .82, px = cx + Math.cos(a) * r * q, py = cy + Math.abs(Math.sin(a)) * r * q * .9 + r * .1; stjarna(x, k ? px : cx + r * .25, k ? py : cy - r * .52, r * (.035 + .035 * slump(k + 60))); }
    x.strokeStyle = '#fff'; x.lineWidth = r * .24; x.beginPath(); x.arc(cx - r * .35, cy + r * 1.62, r * 1.78, -2.4, -.5); x.stroke(); x.strokeStyle = '#009739'; x.lineWidth = r * .1; x.setLineDash([r * .055, r * .04]); x.beginPath(); x.arc(cx - r * .35, cy + r * 1.62, r * 1.78, -2.02, -.93); x.stroke(); x.restore();
  },
  am_colombia(x, w, h) { falt(x, w, h, '#fcd116'); x.fillStyle = '#003893'; x.fillRect(0, h * .5, w, h * .25); x.fillStyle = '#ce1126'; x.fillRect(0, h * .75, w, h * .25); },
  am_peru(x, w, h) { falt(x, w, h, '#fff'); x.fillStyle = '#d91023'; x.fillRect(0, 0, w / 3, h); x.fillRect(w * 2 / 3, 0, w / 3 + 1, h); },
  af_kenya(x, w, h) {
    falt(x, w, h, '#fff'); for (const [f, a, b] of [['#111', 0, .3], ['#bb1a1a', .345, .655], ['#00662e', .7, 1]]) { x.fillStyle = f; x.fillRect(0, a * h, w, (b - a) * h); }
    const cx = w / 2, cy = h / 2, a = h * .4, b = h * .165, form = k => { x.beginPath(); x.moveTo(cx, cy - a * k); x.bezierCurveTo(cx + b * 1.35 * k, cy - a * .42 * k, cx + b * 1.35 * k, cy + a * .42 * k, cx, cy + a * k); x.bezierCurveTo(cx - b * 1.35 * k, cy + a * .42 * k, cx - b * 1.35 * k, cy - a * .42 * k, cx, cy - a * k); };
    for (const s of [-1, 1]) { x.save(); x.translate(cx, cy); x.rotate(s * .5); x.fillStyle = '#fff'; x.fillRect(-h * .013, -h * .43, h * .026, h * .86); x.beginPath(); x.moveTo(0, -h * .5); x.lineTo(h * .036, -h * .38); x.lineTo(-h * .036, -h * .38); x.fill(); x.restore(); }
    form(1); x.fillStyle = '#bb1a1a'; x.fill(); x.save(); x.clip(); x.fillStyle = '#111'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * b * 1.12, cy, b * .62, a * .66, 0, 0, TAU); x.fill(); } x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx, cy + s * a * .35, b * .13, a * .22, 0, 0, TAU); x.fill(); } x.beginPath(); x.ellipse(cx, cy, b * .26, a * .085, 0, 0, TAU); x.fill(); x.restore();
  },
  af_tanzania(x, w, h) {
    falt(x, w, h, '#00a3dd'); x.fillStyle = '#1eb53a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(0, h); x.fill(); const l = (t, f) => { x.strokeStyle = f; x.lineWidth = t; x.beginPath(); x.moveTo(-w * .1, h * 1.1); x.lineTo(w * 1.1, -h * .1); x.stroke(); }; l(h * .4, '#fcd116'); l(h * .28, '#111');
  },
  af_sydafrika(x, w, h) {
    falt(x, w, h, '#001489'); x.fillStyle = '#e03c31'; x.fillRect(0, 0, w, h / 2); x.lineJoin = 'miter'; const m = w * .46, y = (farg, t) => { x.strokeStyle = farg; x.lineWidth = t; x.beginPath(); x.moveTo(-m * .3, -h * .15); x.lineTo(m, h / 2); x.lineTo(-m * .3, h * 1.15); x.stroke(); x.beginPath(); x.moveTo(m, h / 2); x.lineTo(w * 1.1, h / 2); x.stroke(); };
    y('#fff', h / 3); x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(m, h / 2); x.lineTo(0, h); x.clip(); falt(x, w, h, '#111'); x.strokeStyle = '#ffb81c'; x.lineWidth = h / 3; x.beginPath(); x.moveTo(-m * .3, -h * .15); x.lineTo(m, h / 2); x.lineTo(-m * .3, h * 1.15); x.stroke(); x.restore(); y('#007749', h / 5);
  },
  ko_dyk(x, w, h) { falt(x, w, h, '#e0202c'); x.strokeStyle = '#fff'; x.lineWidth = h * .2; x.beginPath(); x.moveTo(-w * .1, -h * .1); x.lineTo(w * 1.1, h * 1.1); x.stroke(); },      // dykare i vattnet
  ko_palau(x, w, h) { falt(x, w, h, '#4aadd6'); x.fillStyle = '#ffde00'; x.beginPath(); x.arc(w * .44, h / 2, h * .3, 0, TAU); x.fill(); },
  ko_australien(x, w, h) {
    falt(x, w, h, '#012169'); unionJack(x, w / 2, h / 2); x.fillStyle = '#fff'; stjarna(x, w * .25, h * .75, h * .15, 7, .444); for (const [a, b, r, n] of [[.75, .835, .071, 7], [.625, .445, .071, 7], [.75, .165, .071, 7], [.861, .371, .071, 7], [.8, .54, .042, 5]]) stjarna(x, w * a, h * b, h * r, n, n === 7 ? .444 : .382);
  },
  ur_fot(x, w, h) {                         // ett dinosauriespår
    falt(x, w, h, '#2f7d43'); x.fillStyle = '#f4e8c4'; x.beginPath(); x.arc(w / 2, h / 2, h * .37, 0, TAU); x.fill(); x.fillStyle = '#5a3216'; x.save(); x.translate(w / 2, h * .64); const s = h / 240;
    for (const [a, l] of [[-.6, 88], [0, 112], [.6, 88]]) { x.save(); x.rotate(a - Math.PI / 2); x.translate(16 * s, 0); x.scale(s, s); x.beginPath(); x.moveTo(0, -17); x.bezierCurveTo(l * .55, -23, l * .82, -9, l, 0); x.bezierCurveTo(l * .82, 9, l * .55, 23, 0, 17); x.fill(); x.restore(); } x.beginPath(); x.ellipse(0, 6 * s, 27 * s, 30 * s, 0, 0, TAU); x.fill(); x.restore();
  },
  ur_trilobit(x, w, h) {                    // en trilobit på sand mellan två blå band
    falt(x, w, h, '#1d5f8f'); x.fillStyle = '#ecd6a0'; x.fillRect(0, h * .13, w, h * .74); x.save(); x.translate(w / 2, h * .5); const s = h / 310; x.scale(s, s); const F = '#b4442a'; x.fillStyle = x.strokeStyle = F; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-58, -34); x.bezierCurveTo(-54, -98, 54, -98, 58, -34); x.quadraticCurveTo(66, -10, 62, 16); x.quadraticCurveTo(48, -14, 40, -22); x.lineTo(-40, -22); x.quadraticCurveTo(-48, -14, -62, 16); x.quadraticCurveTo(-66, -10, -58, -34); x.fill();
    for (let i = 0; i < 9; i++) { const y = -10 + i * 10, b = 46 - i * 2.6; x.lineWidth = 7.4; x.beginPath(); x.moveTo(-b, y + 7); x.quadraticCurveTo(-b * .55, y - 3, 0, y - 2); x.quadraticCurveTo(b * .55, y - 3, b, y + 7); x.stroke(); } x.beginPath(); x.moveTo(-26, 78); x.quadraticCurveTo(0, 116, 26, 78); x.fill();
    x.strokeStyle = '#f7ecd0'; x.lineWidth = 3.4; for (const v of [-1, 1]) { x.beginPath(); x.moveTo(v * 15, -24); x.lineTo(v * 12, 82); x.stroke(); x.fillStyle = '#f7ecd0'; x.beginPath(); x.ellipse(v * 27, -52, 10, 14, v * .3, 0, TAU); x.fill(); } x.restore();
  },
  ur_komet(x, w, h) {                       // meteoren som faller i natten
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1440'); g.addColorStop(1, '#4a1a4c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (const [a, b, r] of [[.12, .2, .03], [.3, .42, .022], [.2, .72, .034], [.62, .82, .024], [.86, .66, .032], [.48, .12, .02]]) stjarna(x, w * a, h * b, h * r * 1.5);
    x.save(); x.translate(w * .40, h * .68); x.rotate(-.56); for (const [b, l, f] of [[.17, .86, '#d4351a'], [.125, .7, '#ff8a1f'], [.075, .52, '#ffd34a']]) { x.fillStyle = f; x.beginPath(); x.moveTo(0, -h * b); x.quadraticCurveTo(w * l * .4, -h * b * .7, w * l, 0); x.quadraticCurveTo(w * l * .4, h * b * .7, 0, h * b); x.fill(); } x.fillStyle = '#ff8a1f'; x.beginPath(); x.arc(0, 0, h * .17, 0, TAU); x.fill(); x.fillStyle = '#3a1c18'; x.beginPath(); x.arc(0, 0, h * .118, 0, TAU); x.fill(); x.fillStyle = '#ffd34a'; for (const [a, b, r] of [[-.03, -.03, .026], [.045, .02, .02], [-.01, .06, .016]]) { x.beginPath(); x.arc(h * a, h * b, h * r, 0, TAU); x.fill(); } x.restore();
  },
};

// ---------- listorna ----------
const V = {
  nordamerika: { tecken: 'na', i: 'i Nordamerika', namn: 'Nordamerika',
    farg: [
      { id: 'na_lonn', namn: 'Lönnröd', hex: '#a8341a', m: '#ffd9a0', krav: ['antal', 40], rita: tona('#d9541e', '#b23a1b', '#7d2012') },
      { id: 'na_neon', namn: 'Neonrosa', hex: '#ff2f9e', m: '#4df3ff', krav: ['look', 'glodande', 12], text: 'Fånga neonfiskar av 12 olika arter' },
      { id: 'na_koppar', namn: 'Koppar', hex: '#f29c6e', m: '#0e4a50', yta: [1, .2, 0], krav: ['allt'] },
    ],
    monster: [
      { id: 'na_lov', namn: 'Lönnlöv', krav: ['omrade', 'baverdammen'] },
      { id: 'na_stjarna', namn: 'Stjärnor', krav: ['kop', 45000] },
    ],
    flagga: [
      { id: 'na_kanada', namn: 'Kanada', krav: ['omrade', 'fallen'] },
      { id: 'na_alaska', namn: 'Alaska', krav: ['fisk', 'na_kungslax', 15], text: 'Fånga 15 kungslaxar' },
      { id: 'na_usa', namn: 'USA', krav: ['omrade', 'mississippi'] },
    ],
    pokaler: { lonnsjon: ['na_solabborre', '#c8501e', 'Lönnsjön'], baverdammen: ['na_kedjegadda', '#6e2c10', 'Bäverdammen'], storasjoarna: ['na_glasogongos', '#1c4fa0', 'Stora sjöarna'], fallen: ['na_stenabborre', '#22a0c4', 'Fallen'], klippigabergen: ['na_strupsnittsoring', '#5c6880', 'Klippiga bergen'], laxfloden: ['na_rodlax', '#b81e2e', 'Laxfloden'], mississippi: ['na_platthuvudmal', '#7d8a1c', 'Mississippi'], trasket: ['na_bagfena', '#2c6b34', 'Träsket'], floridakusten: ['na_tarpon', '#0f9a8c', 'Floridakusten'], golfen: ['na_rodsnapper', '#141f66', 'Golfen'] },
    bossar: { na_vitajatten: 'Vita jätten', na_jattemaskan: 'Jättemaskalungen', na_alligatorjatten: 'Alligatorjätten', na_jatteharven: 'Jätteharven' },
    saga: { na_hjulbatsmalen: 'Hjulbåtsmalen', na_ornlaxen: 'Örnlaxen' },
    pryl: [
      { id: 'na_hatt', namn: 'Cowboyhatt', plats: 'hav', krav: ['fisk', 'na_platthuvudmal', 5], text: 'Fånga 5 platthuvudmalar' },
      { id: 'na_pumpa', namn: 'Pumpalykta', plats: 'burk', ljus: true, krav: ['natt', 60] },
      { id: 'na_snosko', namn: 'Snöskor', plats: 'livboj', krav: ['omrade', 'klippigabergen'] },
      { id: 'na_tina', namn: 'Hummertina', plats: 'fika', krav: ['kop', 2500] },
      { id: 'na_orn', namn: 'Havsörn', plats: 'mas', krav: ['arter', 70] },
    ] },
  amazonas: { tecken: 'am', i: 'i Amazonas', namn: 'Amazonas',
    farg: [
      { id: 'am_arabla', namn: 'Arablå', hex: '#1470cc', m: '#ffcb2e', krav: ['antal', 50] },
      { id: 'am_smaragd', namn: 'Smaragd', hex: '#12a06a', m: '#e4ffe9', yta: [.7, .14, 0], krav: ['look', 'kristall', 12], text: 'Fånga smaragdfiskar av 12 olika arter' },
      { id: 'am_morfo', namn: 'Morfoblå', hex: '#1267e8', m: '#0b1430', yta: [.45, .2, 3], krav: ['saga', 'am_morfo'], text: 'Fånga Morfofisken' },
    ],
    monster: [
      { id: 'am_blad', namn: 'Djungelblad', krav: ['arter', 25] },
      { id: 'am_orm', namn: 'Anakonda', krav: ['kop', 60000] },
    ],
    flagga: [
      { id: 'am_brasilien', namn: 'Brasilien', krav: ['omrade', 'svartafloden'] },
      { id: 'am_colombia', namn: 'Colombia', krav: ['fisk', 'am_cariba', 12], text: 'Fånga 12 orinocopirayor' },
      { id: 'am_peru', namn: 'Peru', krav: ['omrade', 'andersjon'] },
    ],
    pokaler: { flodbyn: ['am_metallmal', '#d9822b', 'Flodbyn'], lillalagunen: ['am_skalar', '#2c6fb3', 'Lilla lagunen'], svartafloden: ['am_kardinal', '#7d1a2c', 'Svarta floden'], nackrossjon: ['am_bladiskus', '#2f8a4c', 'Näckrossjön'], skogen: ['am_tambaqui', '#4a2410', 'Översvämmade skogen'], vitafloden: ['am_rodstjart', '#ddd3bd', 'Vita floden'], pirayasjon: ['am_rodpiraya', '#c62a1c', 'Pirayasjön'], forsarna: ['am_payara', '#38a9d0', 'Forsarna'], andersjon: ['am_gulkarachi', '#6a55b8', 'Andersjön'], flodmotet: ['am_zebramal', '#1f3a5a', 'Flodmötet'], deltat: ['am_robalo', '#7c9a3a', 'Deltat'], atlantkusten: ['am_flamkejsare', '#0e7f8c', 'Atlantkusten'] },
    bossar: { am_kungsarapaima: 'Kungsarapaiman', am_storpiraiba: 'Storpiraíban', am_urelal: 'Urelålen', am_jattepiraya: 'Jättepirayan' },
    saga: { am_ara: 'Arafisken', am_jaguar: 'Jaguarfisken' },
    pryl: [
      { id: 'am_frukt', namn: 'Fruktkorg', plats: 'fika', krav: ['kop', 1800] },
      { id: 'am_fluga', namn: 'Eldflugor', plats: 'burk', ljus: true, krav: ['natt', 100] },
      { id: 'am_blom', namn: 'Orkidéer', plats: 'blommor', krav: ['omrade', 'skogen'] },
      { id: 'am_ara', namn: 'Papegoja', plats: 'mas', krav: ['look', 'regnbage', 20], text: 'Fånga papegojfärgade fiskar av 20 olika arter' },
      { id: 'am_trog', namn: 'Sengångare', plats: 'livboj', krav: ['antal', 5000] },
    ] },
  afrika: { tecken: 'af', i: 'i Afrika', namn: 'Afrika',
    farg: [
      { id: 'af_ockra', namn: 'Ockra', hex: '#c67f28', m: '#3a1a0c', krav: ['antal', 60] },
      { id: 'af_solned', namn: 'Solglöd', hex: '#d9552e', m: '#3b1238', krav: ['kust', 6], rita: tona('#5b2a70', '#c93a5c', '#f5782e', '#ffc44d') },
      { id: 'af_malakit', namn: 'Malakit', hex: '#128a63', m: '#f4e3b2', yta: [.1, .12, 0], krav: ['fisk', 'af_goliattigerfisk', 1], text: 'Fånga en goliattigerfisk', rita: malakit },
    ],
    monster: [
      { id: 'af_giraff', namn: 'Giraff', krav: ['look', 'flackig', 15], text: 'Fånga giraffmönstrade fiskar av 15 olika arter' },
      { id: 'af_zebra', namn: 'Zebra', krav: ['look', 'silvrig', 55], text: 'Fånga zebrarandiga fiskar av 55 olika arter' },
    ],
    flagga: [
      { id: 'af_kenya', namn: 'Kenya', krav: ['omrade', 'viktoriasjon'] },
      { id: 'af_tanzania', namn: 'Tanzania', krav: ['omrade', 'tanganyikasjon'] },
      { id: 'af_sydafrika', namn: 'Sydafrika', krav: ['omrade', 'godahoppsudden'] },
    ],
    pokaler: { savannsjon: ['af_almal', '#c8862a', 'Savannsjön'], papyruskarret: ['af_aethiopicus', '#4c8a3a', 'Papyruskärret'], viktoriasjon: ['af_nyererei', '#c8362e', 'Viktoriasjön'], nilen: ['af_nilabborre', '#1f6fb0', 'Nilen'], flodhastsjon: ['af_flodhastputsare', '#8a5a78', 'Flodhästsjön'], okavango: ['af_nembwe', '#2f9a6a', 'Okavango'], zambezi: ['af_vundu', '#4c2412', 'Zambezi'], victoriafallen: ['af_lilalabeo', '#6a4fc0', 'Victoriafallen'], malawisjon: ['af_rodzebra', '#e8701e', 'Malawisjön'], tanganyikasjon: ['af_frontosa', '#2a4fb8', 'Tanganyikasjön'], kongofloden: ['af_goliattigerfisk', '#1f5a44', 'Kongofloden'], rodahavet: ['af_maskfjaril', '#e0b01c', 'Röda havet'], zanzibar: ['af_puderkirurg', '#1fa6c4', 'Zanzibar'], godahoppsudden: ['af_rodroman', '#a82848', 'Godahoppsudden'] },
    bossar: { af_jattenilabborre: 'Jättenilabborren', af_isgoliaten: 'Isgoliaten', af_askmalen: 'Åskmalen', af_urvundun: 'Urvundun' },
    saga: { af_faraofisken: 'Faraofisken', af_lejonkarpen: 'Lejonkarpen' },
    pryl: [
      { id: 'af_trumma', namn: 'Trumma', plats: 'fika', krav: ['kop', 3500] },
      { id: 'af_kikare', namn: 'Kikare', plats: 'hav', krav: ['arter', 35] },
      { id: 'af_lykta', namn: 'Kalebasslykta', plats: 'fotogen', ljus: true, krav: ['natt', 150] },
      { id: 'af_skold', namn: 'Sköld', plats: 'livboj', krav: ['haj', 16] },
      { id: 'af_surikat', namn: 'Surikat', plats: 'mas', krav: ['omrade', 'okavango'] },
    ] },
  korallhavet: { tecken: 'ko', i: 'i Korallhavet', namn: 'Korallhavet',
    farg: [
      { id: 'ko_korall', namn: 'Korall', hex: '#ff6a55', m: '#fff3e2', krav: ['antal', 80] },
      { id: 'ko_lagun', namn: 'Lagun', hex: '#1fb5bd', m: '#ffffff', krav: ['kop', 200000], rita: tona('#a5f3e4', '#3ccfd0', '#0f8fc0', '#0b5f9e') },
      { id: 'ko_parla', namn: 'Svart pärla', hex: '#3a4048', m: '#e9dcff', yta: [.55, .14, 4], krav: ['look', 'kristall', 40], text: 'Fånga pärlemorfiskar av 40 olika arter' },
      { id: 'ko_djup', namn: 'Djuphav', hex: '#0d1f4f', m: '#5cf0ff', yta: [.2, .22, 0], krav: ['omrade', 'djuphavsgraven'], rita: djuphav },
    ],
    monster: [
      { id: 'ko_tapa', namn: 'Tapa', krav: ['arter', 45] },
      { id: 'ko_rev', namn: 'Korallrev', krav: ['omrade', 'koralltorget'] },
    ],
    flagga: [
      { id: 'ko_dyk', namn: 'Dykflagga', krav: ['kop', 15000] },
      { id: 'ko_palau', namn: 'Palau', krav: ['omrade', 'clownrevet'] },
      { id: 'ko_australien', namn: 'Australien', krav: ['omrade', 'storabarriaren'] },
    ],
    pokaler: { lagunen: ['ko_picasso', '#18b5b0', 'Lagunen'], sandrevlan: ['ko_gitarrocka', '#d8a13a', 'Sandrevlan'], mangroven: ['ko_sprutfisk', '#4f6b2a', 'Mangroven'], clownrevet: ['ko_clownfisk', '#f0641e', 'Clownrevet'], sjograsangen: ['ko_sjohast', '#3fa34d', 'Sjögräsängen'], atollen: ['ko_napoleon', '#1f6fd0', 'Atollen'], koralltorget: ['ko_kejsarfisk', '#d93a86', 'Koralltorget'], vulkanon: ['ko_eldhok', '#a8231a', 'Vulkanön'], skeppsvraket: ['ko_drakfisk', '#4c2616', 'Skeppsvraket'], yttrerevet: ['ko_enhorning', '#1d8f7a', 'Yttre revet'], hajpasset: ['ko_hammarhaj', '#5a6672', 'Hajpasset'], storabarriaren: ['ko_buffelpapegoj', '#e6b422', 'Stora barriären'], blahalet: ['ko_blixtfisk', '#123c8c', 'Blå hålet'], oppnahavet: ['ko_segelfisk', '#2aa6e0', 'Öppna havet'], djuphavsbranten: ['ko_huggorm', '#5b2e91', 'Djuphavsbranten'], djuphavsgraven: ['ko_djupmarulk', '#14141f', 'Djuphavsgraven'] },
    bossar: { ko_havsjatten: 'Havsjätten', ko_revkungen: 'Revkungen', ko_spjutkungen: 'Spjutkungen', ko_lyktjatten: 'Lyktjätten' },
    saga: { ko_korallkungen: 'Korallkungen', ko_spokskutan: 'Spökskutan' },
    pryl: [
      { id: 'ko_uke', namn: 'Ukulele', plats: 'hav', krav: ['kop', 6000] },
      { id: 'ko_tiki', namn: 'Tikifackla', plats: 'krafta', ljus: true, krav: ['natt', 200] },
      { id: 'ko_ratt', namn: 'Skeppsratt', plats: 'livboj', krav: ['omrade', 'skeppsvraket'] },
      { id: 'ko_pelikan', namn: 'Pelikan', plats: 'mas', krav: ['kust', 10] },
      { id: 'ko_hjalm', namn: 'Dykarhjälm', plats: 'fika', krav: ['vikt', 250000] },
    ] },
  urtiden: { tecken: 'ur', i: 'i Urtiden', namn: 'Urtiden',
    farg: [
      { id: 'ur_lava', namn: 'Lava', hex: '#3a201c', m: '#ffb13a', krav: ['antal', 100], rita: lava },
      { id: 'ur_skinn', namn: 'Dinoskinn', hex: '#5f7d38', m: '#f6dc8c', krav: ['fisk', 'ur_spinosaurus', 1], text: 'Fånga en spinosaurus', rita: skinn },
      { id: 'ur_barnsten', namn: 'Bärnsten', hex: '#ea961c', m: '#4a2206', yta: [.12, .1, 0], krav: ['look', 'kristall', 50], text: 'Fånga bärnstensfiskar av 50 olika arter', rita: tona('#ffd668', '#f6a424', '#cf6a0c', '#8f3f04') },
      { id: 'ur_opal', namn: 'Opal', hex: '#4fb4cc', m: '#ffffff', yta: [.12, .16, 1], krav: ['omrade', 'meteorkratern'], rita: opal },
    ],
    monster: [
      { id: 'ur_spar', namn: 'Dinospår', krav: ['arter', 60] },
      { id: 'ur_kaft', namn: 'Rexkäft', krav: ['omrade', 'tyrannosjon'] },
      { id: 'ur_ben', namn: 'Skelett', krav: ['orig', 'uraldrig', 25], text: 'Fånga fossilfiskar av 25 olika arter' },
    ],
    flagga: [
      { id: 'ur_fot', namn: 'Dinospår', krav: ['omrade', 'kottepalmsviken'] },
      { id: 'ur_trilobit', namn: 'Trilobit', krav: ['fisk', 'ur_phacops', 10], text: 'Fånga 10 grodögda trilobiter' },
      { id: 'ur_komet', namn: 'Meteor', krav: ['omrade', 'vulkanhavet'] },
    ],
    pokaler: { ormbunkssjon: ['ur_sinamia', '#3f8f3a', 'Ormbunkssjön'], kottepalmsviken: ['ur_mastodonsaurus', '#c2852a', 'Kottepalmsviken'], koltrasket: ['ur_rhizodus', '#3a3f34', 'Kolträsket'], langhalsfloden: ['ur_scheenstia', '#2f7f86', 'Långhalsfloden'], flygodlelagunen: ['ur_anhanguera', '#18a7b8', 'Flygödlelagunen'], rodaklyftan: ['ur_tiktaalik', '#c2502a', 'Röda klyftan'], kalklagunen: ['ur_rhamphorhynchus', '#d9c48a', 'Kalklagunen'], spinosaurusfloden: ['ur_spinosaurus', '#e0622c', 'Spinosaurusfloden'], tyrannosjon: ['ur_deinosuchus', '#8a3324', 'Tyrannosjön'], trilobitrevet: ['ur_anomalocaris', '#d93a6e', 'Trilobitrevet'], saltoknen: ['ur_helicoprion', '#e8d6b0', 'Saltöknen'], fiskodlebukten: ['ur_ichthyosaurus', '#1f6fb0', 'Fisködlebukten'], vulkanhavet: ['ur_shonisaurus', '#a8231a', 'Vulkanhavet'], pansarhavet: ['ur_dunkleosteus', '#5a6672', 'Pansarhavet'], kritahavet: ['ur_elasmosaurus', '#2aa6c8', 'Kritahavet'], megalodonhavet: ['ur_megalodon', '#123c8c', 'Megalodonhavet'], meteorkratern: ['ur_albertonectes', '#5b2e91', 'Meteorkratern'] },
    bossar: { ur_urhajen: 'Urhajen', ur_flodkungen: 'Flodkungen', ur_pansarkungen: 'Pansarkungen', ur_djupskracken: 'Djupskräcken', ur_kritakungen: 'Kritakungen' },
    saga: { ur_tyrannofisken: 'Tyrannofisken', ur_mammutfisken: 'Mammutfisken', ur_meteorfisken: 'Meteorfisken' },
    pryl: [
      { id: 'ur_agg', namn: 'Dinoägg', plats: 'fika', krav: ['kop', 8000] },
      { id: 'ur_lykta', namn: 'Bärnstenslykta', plats: 'burk', ljus: true, krav: ['natt', 250] },
      { id: 'ur_ammonit', namn: 'Ammonit', plats: 'livboj', krav: ['omrade', 'kalklagunen'] },
      { id: 'ur_unge', namn: 'Dinounge', plats: 'mas', krav: ['arter', 150] },
      { id: 'ur_skalle', namn: 'Rexskalle', plats: 'hav', krav: ['vikt', 1000000] },
      { id: 'ur_meteor', namn: 'Meteorlykta', plats: 'krafta', ljus: true, krav: ['kop', 300000] },
    ] },
};

// pokalerna, bossarna, sagofiskarna och världspokalen blir troféer
for (const [id, v] of Object.entries(V)) v.trofe = [
  ...Object.entries(v.pokaler).map(([sjo, pokal]) => ({ id: 'pokal-' + sjo, namn: TXT`${TXT(pokal[2])}s pokal`, krav: ['sjo', sjo], pokal })),
  ...Object.entries(v.bossar).map(([b, namn]) => ({ id: b, namn, krav: ['boss', b] })), ...Object.entries(v.saga).map(([f, namn]) => ({ id: 's_' + f, namn, krav: ['saga', f], text: TXT`Fånga ${TXT(namn)}` })),
  { id: 'varld-' + id, namn: TXT(v.namn.replace(/([^s])$/, '$1s') + ' världspokal'), krav: ['varld'], pokal: ['', '#c8961e', v.namn] },
];
const TYPER = ['farg', 'monster', 'flagga', 'trofe', 'pryl'];
window.BATVARLDAR = { VARLDAR: V, MONSTER, FLAGGOR,
  // världarnas saker av en sort, i ordning, till listorna i batstil.js
  lista: typ => Object.entries(V).flatMap(([varld, v]) => (v[typ] || []).map(x => ({ ...x, varld }))), TYPER };
})();
