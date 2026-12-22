// ================= LIV PÅ KARTAN: molnens skuggor, måsar, svanfamiljer och fiskar som hoppar (Melvin 2026-12-22) =================
// Bara till för att titta på: det påverkar inte fisket, går inte att trycka på och är aldrig i vägen. Allt ritas en gång i små bilder och
// flyttas sedan runt, så det kostar nästan inget. Måsarna och molnskuggorna är borta på natten och när det regnar (vader.js).
//   under(ctx, t, b)   det som ligger i vattnet, före nattens hinna (bat.js): svanarna och fiskarna
//   over(ctx, t, b)    det som är ovanför allt: måsarna och molnskuggorna
(() => {
const PX = 7.7, UPP = 3;      // bilderna nedan är ritade i mått där 1 = 7,7 världsenheter, och tre gånger så stora som de visas på en vanlig telefon
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ruta = (i, j) => Math.imul(i, 7919) + Math.imul(j, 104729);
function bild(w, h, rita, upp = UPP) { const c = document.createElement('canvas'); c.width = Math.ceil(w * upp); c.height = Math.ceil(h * upp); const x = c.getContext('2d'); x.scale(upp, upp); x.translate(w / 2, h / 2); rita(x); c.b = w; c.h = h; return c; }
// suddigt utan suddfilter (som saknas i Safari): formen ritas många gånger, tunt och lite större för varje gång
const mjuk = (x, farg, n, rand, form) => { x.fillStyle = farg; for (let i = 0; i < n; i++) { x.beginPath(); form(rand * (1 - 2 * i / (n - 1))); x.fill(); } };
function visa(ctx, im, x, y, r, k, a) { if (a < .01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k * PX, k * PX); ctx.drawImage(im, -im.b / 2, -im.h / 2, im.b, im.h); ctx.restore(); }

// ---------------- bilderna ----------------
let B = null;
function bilder() {
  // en mås uppifrån, i tre lägen av vingslaget (f), och dess skugga
  const vinge = (x, l, f, s) => { x.moveTo(-3.2, -s); x.bezierCurveTo(-2, -l * .3 * s, 3 - f, -l * .5 * s, 1 - f * 3, -l * .62 * s); x.quadraticCurveTo(-5 - f * 3, -l * .86 * s, -11 - f * 3, -l * s); x.quadraticCurveTo(-9, -l * .72 * s, -6.5 - f, -l * .52 * s); x.quadraticCurveTo(-7.5, -l * .25 * s, -6.5, -s); x.closePath(); };
  const kropp = (x, m = 0) => { x.ellipse(-2, 0, 10 + m, 3.5 + m, 0, 0, 7); x.moveTo(-10, 0); x.lineTo(-17 - m, -3.6 - m); x.lineTo(-17 - m, 3.6 + m); x.closePath(); };
  const mas = (f, langd) => bild(50, 60, x => {
    for (const s of [1, -1]) {
      const g = x.createLinearGradient(0, 0, 0, -langd * s); for (const [k, c] of [[0, '#dfe5ea'], [.55, '#b4bfc9'], [.80, '#9aa7b3'], [.86, '#23282e'], [1, '#15181c']]) g.addColorStop(k, c);
      x.fillStyle = g; x.beginPath(); vinge(x, langd, f, s); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = .9; x.beginPath(); x.moveTo(-6.6, -2 * s); x.quadraticCurveTo(-7.4, -7 * s, -6.6 - f, -13 * s); x.stroke();
    }
    x.fillStyle = '#fbfcfd'; x.beginPath(); kropp(x); x.fill(); x.beginPath(); x.arc(8.5, 0, 3, 0, 7); x.fill();
    x.fillStyle = '#f0a81c'; x.beginPath(); x.moveTo(11, -1.2); x.lineTo(15, 0); x.lineTo(11, 1.2); x.fill();
  });
  const masSkugga = (f, langd) => bild(50, 60, x => mjuk(x, 'rgba(3,18,36,.11)', 5, 1.2, m => { for (const s of [1, -1]) vinge(x, langd + m, f, s); kropp(x, m); }), 1.5);
  const svan = unge => bild(70, 40, x => {
    mjuk(x, 'rgba(3,22,40,.09)', 5, 1.4, m => x.ellipse(2, 3, 12 + m, 7 + m, 0, 0, 7));
    x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = 1; for (const q of [1, -1]) { x.beginPath(); x.moveTo(9, q * 4); x.quadraticCurveTo(-8, q * 9, -26, q * 15); x.stroke(); }
    const g = x.createRadialGradient(0, -2, 1, 0, 0, 12); g.addColorStop(0, unge ? '#c9c2b6' : '#ffffff'); g.addColorStop(1, unge ? '#8f877a' : '#cfd8df'); x.fillStyle = g;
    x.beginPath(); x.moveTo(-13, 0); x.quadraticCurveTo(-7, -7, 3, -6); x.quadraticCurveTo(10, -4, 10, 0); x.quadraticCurveTo(10, 4, 3, 6); x.quadraticCurveTo(-7, 7, -13, 0); x.fill();
    x.strokeStyle = 'rgba(110,130,150,.5)'; x.lineWidth = .7; x.beginPath(); x.moveTo(6, 0); x.lineTo(-9, 0); x.stroke();
    x.strokeStyle = unge ? '#b5ad9f' : '#fff'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(8, 0); x.quadraticCurveTo(13, 2.6, 17, 0); x.stroke();
    x.fillStyle = unge ? '#6d665c' : '#e8792b'; x.beginPath(); x.moveTo(18, -1.4); x.lineTo(22.5, 0); x.lineTo(18, 1.4); x.fill();
  });
  const moln = n => bild(300, 150, x => {
    const bollar = Array.from({ length: 6 }, (_, i) => [(i - 2.5) * 37 + slump(n, i) * 22, (slump(n, i + 9) - .5) * 38, 24 + 26 * slump(n, i + 20) * (1 - Math.abs(i - 2.5) / 4)]);
    for (const [a, b, r] of bollar) { const g = x.createRadialGradient(0, 0, 0, 0, 0, r * 1.5); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(4,16,34,${(.72 * (1 - sstep(.1, 1, k / 8))).toFixed(3)})`); x.save(); x.translate(a, b); x.scale(1, .72); x.fillStyle = g; x.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); x.restore(); }
  }, .8);
  const ring = bild(44, 44, x => { x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.stroke(); });
  return { mas: [[-1, 21], [1, 25], [2.4, 22]].map(q => mas(...q)), masSk: [[-1, 21], [1, 25], [2.4, 22]].map(q => masSkugga(...q)), svan: svan(0), unge: svan(1), moln: [1, 2, 3].map(moln), ring };
}
const syns = (b, x, y, m) => Math.abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nara = b => klamp(2 - b.zoom, 0, 1);      // allt tonas bort när kameran zoomar in för att fiska
const natt = () => window.DYGN ? window.DYGN.morker : 0, regn = () => window.VADER ? window.VADER.regn : 0;

// ---------------- svanarna: en familj här och där nära stränderna, alltid på samma ställen. De simmar runt i en liten oval och håller undan för båten ----------------
const SVANRUTA = 5600, familjer = new Map();
const oval = (f, q) => [f.x + Math.cos(q) * f.rx, f.y + Math.sin(q) * f.ry];
function familj(i, j, b) {
  const n = ruta(i, j); if (familjer.has(n)) return familjer.get(n);
  let f = null;
  if (slump(n, 0) < .8) for (let k = 0; k < 40 && !f; k++) {
    const x = (i + .15 + .7 * slump(n, k * 2 + 1)) * SVANRUTA, y = (j + .15 + .7 * slump(n, k * 2 + 2)) * SVANRUTA, q = { n, x, y, rx: 380 + 140 * slump(n, 40), ry: 260 + 100 * slump(n, 41), dx: 0, dy: 0, a: 0, hall: slump(n, 42) < .5 ? 1 : -1 }, d = b.strand(x, y);
    if (d > 420 && d < 1000 && [0, 1, 2, 3, 4, 5, 6, 7].every(v => { const [px, py] = oval(q, v * .785); return b.strand(px, py) > 190; })) f = q;
  }
  familjer.set(n, f); return f;
}
function svanar(ctx, t, b, dt) {
  const mx = b.W / 2 / b.skala + 900, y0 = b.kam.y - b.CY / b.skala - 900, y1 = b.kam.y + (b.H - b.CY) / b.skala + 900;
  for (let j = Math.floor(y0 / SVANRUTA); j * SVANRUTA < y1; j++) for (let i = Math.floor((b.kam.x - mx) / SVANRUTA); i * SVANRUTA < b.kam.x + mx; i++) {
    const f = familj(i, j, b); if (!f || !syns(b, f.x, f.y, 900)) continue;
    const q0 = f.hall * t * .038 + slump(f.n, 43) * 6.28, fx = f.x + f.dx, fy = f.y + f.dy, bx = fx - b.bat.x, by = fy - b.bat.y, d = Math.hypot(bx, by) || 1;
    // båten kommer: hela familjen glider undan, och tonas bort om det inte finns plats
    const undan = klamp((1150 - Math.hypot(f.x - b.bat.x, f.y - b.bat.y)) * .8, 0, 700), k = Math.min(1, dt * .9), ox = bx / d * undan, oy = by / d * undan, fritt = b.strand(f.x + ox, f.y + oy) > 230;
    if (fritt) { f.dx += (ox - f.dx) * k; f.dy += (oy - f.dy) * k; }
    const mal = d < 700 && !fritt ? 0 : 1; f.a += (mal - f.a) * Math.min(1, dt * 2);
    // ungarna simmar efter: bak och sida är hur långt bakom och bredvid den första, i samma mått som bilderna
    for (const [bak, sida, stor, im] of [[0, 0, .95, B.svan], [18, 27, .88, B.svan], [35, 2, .46, B.unge], [47, 17, .46, B.unge], [58, -4, .46, B.unge]]) {
      const q = q0 - f.hall * bak * PX * 2 / (f.rx + f.ry), [x, y] = oval(f, q), r = Math.atan2(Math.cos(q) * f.ry * f.hall, -Math.sin(q) * f.rx * f.hall), g = Math.sin(t * 1.7 + bak) * 3;
      const px = x + f.dx - Math.sin(r) * sida * PX, py = y + f.dy + Math.cos(r) * sida * PX + g; if (b.strand(px, py) > 40) visa(ctx, im, px, py, r, stor, f.a * nara(b));
    }
  }
}

// ---------------- fisken som hoppar: en av de vanliga arterna i sjön, då och då någonstans i bild ----------------
let hopp = null, nastaHopp = 6;
function nyttHopp(b, t) {
  nastaHopp = t + 8 + Math.random() * 9;
  for (let k = 0; k < 12; k++) {
    const x = b.kam.x + (Math.random() - .5) * b.W * .84 / b.skala, y = b.kam.y + (b.H * (.16 + .50 * Math.random()) - b.CY) / b.skala;
    if (b.strand(x, y) < 170 || Math.hypot(x - b.bat.x, y - b.bat.y) < 650) continue;
    const A = window.arterVid ? window.arterVid(x, y).filter(a => a.r === 'v' || a.r === 'o') : []; if (!A.length) return;
    const im = new Image(); im.src = A[Math.random() * A.length | 0].art.img; hopp = { x, y, im, t: -1, h: Math.random() < .5 ? 1 : -1, r: -.5 + Math.random() }; return;
  }
}
function fisken(ctx, t, b, dt) {
  if (!hopp) { if (t > nastaHopp + 60) nastaHopp = t + 5; if (t > nastaHopp && !lugnt && b.zoom < 1.05) nyttHopp(b, t); return; }
  if (hopp.t < 0) { if (hopp.im.complete) { if (!hopp.im.naturalWidth) { hopp = null; return; } hopp.t = 0; } else return; }
  const h = hopp, TID = .95; h.t += dt; const p = h.t / TID, a = nara(b); if (p > 2.6) { hopp = null; return; }
  const LANG = 34 * h.h, ner = p - 1;
  for (const [t0, x] of [[p, -LANG / 2], [ner, LANG / 2]]) if (t0 > 0) for (let i = 0; i < 3; i++) { const q = t0 * 1.1 - i * .3; if (q > 0 && q < 1) visa(ctx, B.ring, h.x + x * PX, h.y, 0, .15 + q * .8, (1 - q) ** 1.5 * .6 * a); }
  if (p < 1) {      // bågen genom luften, med skuggan rakt under
    const x = h.x + (p - .5) * LANG * PX, hojd = Math.sin(p * Math.PI) * 17 * PX, w = 34 * PX, hh = w * h.im.naturalHeight / h.im.naturalWidth;
    ctx.save(); ctx.globalAlpha = .22 * a; ctx.fillStyle = '#021424'; ctx.beginPath(); ctx.ellipse(x + 4 * PX, h.y + 5 * PX, w * .36, hh * .4, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = a * sstep(0, .12, p) * (1 - sstep(.9, 1, p)); ctx.translate(x, h.y - hojd); ctx.scale(h.h, 1); ctx.rotate((p - .5) * 1.9); ctx.drawImage(h.im, -w / 2, -hh / 2, w, hh); ctx.restore();
  }
  // stänket när den lämnar vattnet och när den slår i igen
  ctx.save(); ctx.fillStyle = '#fff';
  for (const [t0, x] of [[p * 1.7, -LANG / 2], [ner * 1.7, LANG / 2]]) if (t0 > 0 && t0 < 1) for (let i = 0; i < 13; i++) { const v = i * 2.4, r = (3 + (i * 37 % 11)) * (.4 + t0); ctx.globalAlpha = (1 - t0) * .95 * a; ctx.beginPath(); ctx.arc(h.x + (x + Math.cos(v) * r) * PX, h.y + (Math.sin(v) * r * .7 - Math.sin(t0 * Math.PI) * (4 + i % 4 * 2)) * PX, (.7 + i % 3 * .5) * PX, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------- måsarna: en, två eller tre som glider förbi ----------------
let flock = null, nastaFlock = 4;
function nyFlock(b, t) {
  nastaFlock = t + 14 + Math.random() * 22;
  const v = Math.random() * 6.28, R = Math.hypot(b.W, b.H) / 2 / b.skala + 420, sida = (Math.random() - .5) * R * .9, antal = 1 + (Math.random() * 3 | 0);
  flock = { x: b.kam.x - Math.cos(v) * R - Math.sin(v) * sida, y: b.kam.y - Math.sin(v) * R + Math.cos(v) * sida, v, sv: (Math.random() - .5) * .05, slut: 2 * R / 470 + 4, t: 0, R, plats: [[0, 0, 1], [-250, 215, .9], [-330, -190, .82]].slice(0, antal).map(p => [...p, Math.random() * 9]) };
}
function masar(ctx, t, b, dt, a) {
  if (!flock) { if (t > nastaFlock + 60) nastaFlock = t + 3; if (t > nastaFlock && a > .6 && !lugnt) nyFlock(b, t); return; }
  const f = flock; f.t += dt; f.v += f.sv * dt; f.x += Math.cos(f.v) * 470 * dt; f.y += Math.sin(f.v) * 470 * dt;
  if (f.t > 3 && !syns(b, f.x, f.y, 900) || f.t > 60) { flock = null; return; }
  const c = Math.cos(f.v), s = Math.sin(f.v);
  for (const lager of [0, 1]) for (const [px, py, stor, fas] of f.plats) {
    const g = Math.sin(t * .7 + fas) * 26, x = f.x + c * px - s * (py + g), y = f.y + s * px + c * (py + g), slag = Math.sin(t * .45 + fas * 2) > .35 ? Math.sin(t * 9 + fas) : 0, n = slag > .5 ? 0 : slag < -.5 ? 2 : 1, r = f.v + Math.cos(t * .7 + fas) * .08;
    if (lager) visa(ctx, B.mas[n], x, y, r, stor, a); else visa(ctx, B.masSk[n], x + 26 * PX * stor, y + 34 * PX * stor, r, stor * .82, a);
  }
}

// ---------------- molnens skuggor: driver sakta med vinden över hela kartan ----------------
const MOLNRUTA = [4700, 3600], VIND = [46, 17];
function molnen(ctx, t, b, a) {
  if (a < .02) return;
  const ox = t * VIND[0], oy = t * VIND[1], mx = b.W / 2 / b.skala + 1400, y0 = b.kam.y - b.CY / b.skala - 900, y1 = b.kam.y + (b.H - b.CY) / b.skala + 900;
  for (let j = Math.floor((y0 - oy) / MOLNRUTA[1]); j * MOLNRUTA[1] + oy < y1; j++) for (let i = Math.floor((b.kam.x - mx - ox) / MOLNRUTA[0]); i * MOLNRUTA[0] + ox < b.kam.x + mx; i++) {
    const n = ruta(i, j); if (slump(n, 50) > .62) continue;
    visa(ctx, B.moln[slump(n, 51) * 3 | 0], (i + .2 + .6 * slump(n, 52)) * MOLNRUTA[0] + ox, (j + .2 + .6 * slump(n, 53)) * MOLNRUTA[1] + oy, -.35, .85 + .5 * slump(n, 54), a);
  }
}

let fore = 0, dt = 0;
window.LIV = {
  under(ctx, t, b) { if (!B) B = bilder(); dt = klamp(t - fore, 0, .1); fore = t; if (b.zoom >= 2) return; svanar(ctx, t, b, dt); fisken(ctx, t, b, dt); },
  over(ctx, t, b) { if (!B || b.zoom >= 2) return; const ljust = (1 - sstep(.15, .6, natt())) * nara(b); molnen(ctx, t, b, .5 * ljust * (1 - regn())); masar(ctx, t, b, dt, ljust * (1 - .9 * regn())); },
  // för test: börja direkt, och var närmaste svanfamilj är
  nu() { nastaHopp = nastaFlock = 0; hopp = flock = null; },
  familj: (b, x, y) => { let bast = null; for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { const f = familj(Math.floor(x / SVANRUTA) + i, Math.floor(y / SVANRUTA) + j, b); if (f && (!bast || Math.hypot(f.x - x, f.y - y) < Math.hypot(bast.x - x, bast.y - y))) bast = f; } return bast; },
  get lage() { return { hopp, flock }; },
};
})();
