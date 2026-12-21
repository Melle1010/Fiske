// ================= BÅT v2: rund sjö, kamera följer båten =================
// Kort tryck = liten splash + båten åker dit. Håll inne = båten åker åt det hållet.
(() => {
const cv = document.getElementById('batCanvas');
if (!cv) return;
const ctx = cv.getContext('2d');
const SJO_R = 1600;          // sjöns radie (världsenheter), mitten i (0,0)
const KANT = 40;             // båtens avstånd till stranden
const SYN = 480;             // så många världsenheter syns på skärmens kortaste sida
const VMAX = 190, SVANG = 2.8;
const HALL_MS = 200, HALL_PX = 14;

const bat = { x: 0, y: 0, h: -Math.PI / 2, v: 0 };
const kam = { x: 0, y: 0 };
let mal = null;              // punkt att åka till (efter tryck)
let hall = null;             // { sx, sy } skärmpunkt när man håller inne
let kolv = [], kolvT = 0, splash = [];
let S = 1, W = 0, H = 0, DPR = 1;

const vinkel = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const innanfor = (x, y) => {           // flytta in en punkt i sjön
  const d = Math.hypot(x, y), max = SJO_R - KANT;
  return d <= max ? { x, y } : { x: x / d * max, y: y / d * max };
};
const tillVarld = (sx, sy) => ({ x: kam.x + (sx - W / 2) / S, y: kam.y + (sy - H / 2) / S });

function styrMot(px, py, dt, fullFart) {
  const dx = px - bat.x, dy = py - bat.y, d = Math.hypot(dx, dy);
  const diff = vinkel(Math.atan2(dy, dx) - bat.h);
  bat.h += Math.max(-SVANG * dt, Math.min(SVANG * dt, diff));
  const rikt = Math.max(.18, Math.cos(diff));
  return (fullFart ? VMAX : Math.min(VMAX, d * 1.5 + 12)) * rikt;
}

function uppdatera(dt) {
  let vMal = 0;
  if (hall) {
    const p = tillVarld(hall.sx, hall.sy);
    if (Math.hypot(p.x - bat.x, p.y - bat.y) > 20) vMal = styrMot(p.x, p.y, dt, true);
  } else if (mal) {
    if (Math.hypot(mal.x - bat.x, mal.y - bat.y) < 7) mal = null;
    else vMal = styrMot(mal.x, mal.y, dt, false);
  }
  bat.v += (vMal - bat.v) * Math.min(1, dt * (vMal > bat.v ? 2.2 : 3.2));
  let nx = bat.x + Math.cos(bat.h) * bat.v * dt, ny = bat.y + Math.sin(bat.h) * bat.v * dt;
  const d = Math.hypot(nx, ny), max = SJO_R - KANT;
  if (d > max) {                       // glid längs stranden
    nx = nx / d * max; ny = ny / d * max;
    const sp = Math.hypot(nx - bat.x, ny - bat.y) / Math.max(dt, 1e-4);
    bat.v = Math.min(bat.v, sp);
  }
  bat.x = nx; bat.y = ny;
  // kameran följer mjukt
  const k = Math.min(1, dt * 4);
  kam.x += (bat.x - kam.x) * k; kam.y += (bat.y - kam.y) * k;
  // kölvatten
  kolvT += dt;
  if (bat.v > 18 && kolvT > .05) {
    kolvT = 0;
    const c = Math.cos(bat.h), s = Math.sin(bat.h);
    for (const sida of [-1, 1]) kolv.push({ x: bat.x - c * 34 - s * 11 * sida, y: bat.y - s * 34 + c * 11 * sida, vx: -s * sida * 18 - c * 8, vy: c * sida * 18 - s * 8, t: 0, max: 1.4, styrka: Math.min(1, bat.v / VMAX) });
  }
  for (const q of kolv) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .98; q.vy *= .98; }
  kolv = kolv.filter(q => q.t < q.max);
  for (const q of splash) q.t += dt;
  splash = splash.filter(q => q.t < .55);
}

// liten vågmarkering per ruta, utspridd med en hash så att mönstret ligger stilla i världen
const RUTA = 70;
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const skrov = new Path2D('M36 0 C28 -10 16 -15 2 -15 L-26 -14 Q-32 -14 -32 -8 L-32 8 Q-32 14 -26 14 L2 15 C16 15 28 10 36 0Z');
function ritaBat(t) {
  ctx.save();
  ctx.translate(bat.x, bat.y); ctx.rotate(bat.h + Math.sin(t * 2.1) * .025); ctx.scale(1.3, 1.3);
  ctx.save(); ctx.translate(4, 7); ctx.fillStyle = 'rgba(10,40,70,.28)'; ctx.fill(skrov); ctx.restore();
  ctx.fillStyle = '#2b3a50'; ctx.beginPath(); ctx.roundRect(-42, -7, 12, 14, 3); ctx.fill();
  ctx.fillStyle = '#c9302c'; ctx.beginPath(); ctx.roundRect(-40, -5, 7, 10, 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fill(skrov);
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#1f5f99'; ctx.stroke(skrov);
  ctx.save(); ctx.translate(1, 0); ctx.scale(.8, .72); ctx.fillStyle = '#c98d52'; ctx.fill(skrov); ctx.restore();
  ctx.strokeStyle = 'rgba(138,90,51,.55)'; ctx.lineWidth = 1.2;
  for (const y of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(-23, y); ctx.lineTo(22, y * .8); ctx.stroke(); }
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(9, -10, 5, 20); ctx.fillRect(-14, -10.5, 5, 21);
  ctx.fillStyle = '#14243d'; ctx.beginPath(); ctx.ellipse(-20, 0, 6, 9, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#f2b630'; ctx.beginPath(); ctx.arc(-19, 0, 6.2, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#d99a1c'; ctx.beginPath(); ctx.arc(-18, 0, 3.2, 0, 6.3); ctx.fill();
  ctx.restore();
}

function rita(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#93c46f'; ctx.fillRect(0, 0, W, H);          // land
  ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * (W / 2 - kam.x * S), DPR * (H / 2 - kam.y * S));
  // vatten
  ctx.beginPath(); ctx.arc(0, 0, SJO_R, 0, 6.2832);
  ctx.lineWidth = 30; ctx.strokeStyle = '#e8d6a2'; ctx.stroke();  // smal strandkant
  ctx.fillStyle = '#3a86c0'; ctx.fill();
  ctx.save(); ctx.clip();
  // vågmönster (bara det som syns)
  const x0 = kam.x - W / 2 / S, x1 = kam.x + W / 2 / S, y0 = kam.y - H / 2 / S, y1 = kam.y + H / 2 / S;
  ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
  for (let i = Math.floor(x0 / RUTA) - 1; i <= Math.ceil(x1 / RUTA); i++)
    for (let j = Math.floor(y0 / RUTA) - 1; j <= Math.ceil(y1 / RUTA); j++) {
      const a = hash(i, j), b = hash(j + 7, i - 3);
      const x = (i + a) * RUTA + Math.sin(t * .5 + a * 6) * 3, y = (j + b) * RUTA, l = 10 + a * 10;
      ctx.globalAlpha = .12 + .14 * (Math.sin(t * 1.2 + b * 6.28) + 1) / 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 4, x + l, y); ctx.stroke();
    }
  // kölvatten
  for (const q of kolv) {
    const p = q.t / q.max;
    ctx.globalAlpha = (1 - p) * .7 * q.styrka; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(q.x, q.y, 3 + p * 12, 0, 6.3); ctx.stroke();
  }
  // splash: liten ring + några droppar
  for (const q of splash) {
    const p = q.t / .55;
    ctx.globalAlpha = (1 - p) * .85; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(q.x, q.y, 4 + p * 16, 0, 6.3); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 5; k++) {
      const a = q.a + k * 1.2566, r = 3 + p * 14;
      ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r - Math.sin(p * Math.PI) * 6, 2 * (1 - p) + .5, 0, 6.3); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ritaBat(t);
}

// --- storlek
function storlek() {
  W = cv.clientWidth; if (!W) return false;
  const smal = W < 560;
  const ar = smal ? '3/4' : '4/3';
  if (cv.style.aspectRatio !== ar) cv.style.aspectRatio = ar;
  H = Math.round(W * (smal ? 4 / 3 : 3 / 4));
  DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  S = Math.min(W, H) / SYN;
  return true;
}
let redo = false;
new ResizeObserver(() => { redo = storlek(); }).observe(cv);

// --- tryck och håll
const skarm = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
let ner = null, hallTimer = 0;
const startaHall = () => { if (ner) { hall = { sx: ner.sx, sy: ner.sy }; mal = null; } };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); cv.setPointerCapture(e.pointerId);
  const [sx, sy] = skarm(e);
  ner = { sx, sy, x0: sx, y0: sy };
  clearTimeout(hallTimer); hallTimer = setTimeout(startaHall, HALL_MS);
});
cv.addEventListener('pointermove', e => {
  if (!ner) return;
  const [sx, sy] = skarm(e); ner.sx = sx; ner.sy = sy;
  if (hall) { hall.sx = sx; hall.sy = sy; }
  else if (Math.hypot(sx - ner.x0, sy - ner.y0) > HALL_PX) { clearTimeout(hallTimer); startaHall(); }
});
const slapp = () => {
  clearTimeout(hallTimer);
  if (!ner) return;
  if (hall) { hall = null; mal = null; }          // släpp: båten saktar in och stannar
  else {                                          // kort tryck
    const p = tillVarld(ner.sx, ner.sy);
    if (Math.hypot(p.x, p.y) < SJO_R) splash.push({ x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 });
    mal = innanfor(p.x, p.y);
  }
  ner = null;
};
cv.addEventListener('pointerup', slapp);
cv.addEventListener('pointercancel', () => { clearTimeout(hallTimer); ner = null; hall = null; });

// --- slinga (bara när fliken syns)
const vy = document.getElementById('vy-bat');
let fore = performance.now();
function slinga(n) {
  const dt = Math.min(.05, (n - fore) / 1000); fore = n;
  if (vy.classList.contains('aktiv')) {
    if (!redo) redo = storlek();
    if (redo) { uppdatera(dt); rita(n / 1000); }
  }
  requestAnimationFrame(slinga);
}
requestAnimationFrame(slinga);
window.__bat = { bat, get mal() { return mal; }, get hall() { return hall; }, get splash() { return splash.length; } };
})();
