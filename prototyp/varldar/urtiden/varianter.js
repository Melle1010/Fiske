// Urtidens egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, fram = det som rör sig framför fisken (bakgrunden står i fiskbakgrund.js), mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
// kronan: ett band av guld med tyrannosauriens tänder, och bärnsten i bandet
const KRONA = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 82' class='ur-krona' aria-hidden='true'>${[[16, 34, -15, .8], [36, 20, -7, 1], [60, 10, 0, 1.18], [84, 20, 7, 1], [104, 34, 15, .8]].map(([x, y, v, k]) => `<g transform='translate(${x} 62) rotate(${v}) scale(${k})'><path d='M-10 0Q-12 -26 1 ${y === 10 ? -46 : -42}Q12 -24 10 0Z' fill='#fff6dc' stroke='#7a4a12' stroke-width='3' stroke-linejoin='round'/><path d='M-5 -3Q-7 -22 0 -36' stroke='#e0c188' stroke-width='3.500' fill='none' stroke-linecap='round'/></g>`).join('')}<path d='M8 58Q60 72 112 58L108 78Q60 90 12 78Z' fill='#f2b632' stroke='#7a4a12' stroke-width='3' stroke-linejoin='round'/><path d='M12 62Q60 75 108 62' stroke='#ffe9a0' stroke-width='3' fill='none'/><g stroke='#7a3a06' stroke-width='1.800'><ellipse cx='60' cy='75' rx='8' ry='5.500' fill='#e8641a'/><ellipse cx='33' cy='72' rx='5' ry='4' fill='#d8321e'/><ellipse cx='87' cy='72' rx='5' ry='4' fill='#d8321e'/></g><ellipse cx='58' cy='73' rx='3' ry='1.600' fill='#ffd9a0'/></svg>`;
const TAND = `<svg viewBox='0 0 30 48'><path d='M3 5Q15 -1 27 5Q29 28 13 47Q8 30 3 5Z' fill='#fff6dc' stroke='#8a5a1c' stroke-width='2.500' stroke-linejoin='round'/><path d='M4 6Q15 12 26 6L26 13Q15 18 5 13Z' fill='#d9a860'/><path d='M10 18Q11 30 14 39' stroke='#e2c792' stroke-width='3' fill='none' stroke-linecap='round'/></svg>`;
const BARNSTEN = `<svg viewBox='0 0 40 40'><path d='M9 6Q22 -1 33 8Q41 20 32 32Q20 42 8 33Q-2 19 9 6Z' fill='#f09a14' stroke='#a85406' stroke-width='2'/><path d='M11 9Q21 3 30 10Q22 10 14 17Z' fill='#ffe09a' opacity='.9'/><g stroke='#4a2204' stroke-width='1.600' fill='none' stroke-linecap='round'><path d='M20 17v11M20 19l-7-4M20 21l-8 2M20 24l-6 6M20 19l7-4M20 21l8 2M20 24l6 6'/></g><ellipse cx='20' cy='21' rx='2.400' ry='5' fill='#4a2204'/></svg>`;
const AMMONIT = `<svg viewBox='0 0 40 40'><circle cx='20' cy='20' r='17.500' fill='#d8b27a' stroke='#6a4420' stroke-width='2.200'/><path d='M20 20q2-3 5 0t-1 7-10-1 0-13 15 2 1 18-20 1-3-22' fill='none' stroke='#6a4420' stroke-width='2.200' stroke-linecap='round'/><path d='M20 3v7M31 7l-4 6M37 17l-7 2M36 28l-7-3M26 36l-3-7M13 36l2-7M5 29l6-3M3 18l7 1M9 7l4 6' stroke='#8a6030' stroke-width='1.800'/></svg>`;

// ---------- ritas i vattnet i kustområdena (kuster.js), allt sett uppifrån ----------
// en form som smalnar av längs en linje: P = [[x, y, halva bredden]]
function smal(ctx, P, farg) {
  const V = [], H = []; P.forEach(([x, y, b], i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l * b, ny = (c[0] - a[0]) / l * b; V.push([x + nx, y + ny]); H.unshift([x - nx, y - ny]); });
  ctx.fillStyle = farg; ctx.beginPath(); for (const [x, y] of [...V, ...H]) ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
}
// ryggraden på en långhals som simmar: svansen, kroppen och den långa halsen som vajar. Ger punkter i djurets egna mått (L = längden)
const PROFIL = [[-.52, .002], [-.38, .012], [-.25, .032], [-.14, .078], [-.03, .098], [.06, .072], [.13, .034], [.22, .021], [.34, .017], [.42, .017], [.455, .026], [.49, .024], [.525, .010]];
const rygg = (L, t, s = 1) => PROFIL.map(([x, b]) => [x * L, (x > .08 ? Math.sin(t * .9 + x * 5) * .10 * (x - .08) * 2.4 : x < -.12 ? Math.sin(t * 1.3 + x * 7) * .10 * (-.12 - x) * 2 : 0) * L, b * L * s]);
function langhals(ctx, x, y, h, L, t, farg, ljus, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = farg;
  for (const m of [-1, 1]) for (const [a, l, f] of [[.045, .20, 0], [-.13, .155, 1.5]]) { ctx.save(); ctx.translate(a * L, m * .062 * L); ctx.rotate(m * (1.95 + .40 * Math.sin(t * 1.5 + f))); ctx.beginPath(); ctx.moveTo(0, -.026 * L * s); ctx.quadraticCurveTo(l * .55 * L, -.050 * L * s, l * L, .010 * L); ctx.quadraticCurveTo(l * .55 * L, .040 * L * s, 0, .028 * L * s); ctx.fill(); ctx.restore(); }
  const P = rygg(L, t, s); smal(ctx, P, farg);
  if (ljus) { smal(ctx, P.slice(2, -2).map(([a, b, c]) => [a, b, c * .34]), ljus); const [a, b] = P[P.length - 2]; ctx.fillStyle = '#10202c'; for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(a - .012 * L, b + m * .015 * L, .006 * L, 0, 6.3); ctx.fill(); } }
  ctx.restore();
}
// samma djur som ett skelett: kotor, revben, skalle och fenornas ben
function skelett(ctx, x, y, h, L, t, farg, glod) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(h); const P = rygg(L, t), i2 = (a) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < a * L) i++; const u = (a * L - P[i][0]) / (P[i + 1][0] - P[i][0]); return [a * L, P[i][1] + (P[i + 1][1] - P[i][1]) * u, P[i][2] + (P[i + 1][2] - P[i][2]) * u]; };
  for (const [w, f] of glod ? [[3.2, glod], [1, farg]] : [[1, farg]]) {
    ctx.strokeStyle = ctx.fillStyle = f; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = L * .010 * w; ctx.beginPath(); for (let a = -.19; a < .085; a += .032) { const [px, py, b] = i2(a); for (const m of [-1, 1]) { ctx.moveTo(px + .012 * L, py); ctx.quadraticCurveTo(px + .008 * L, py + m * b * .9, px - .030 * L, py + m * b * 1.05); } } ctx.stroke();
    ctx.lineWidth = L * .013 * w; ctx.beginPath(); for (const m of [-1, 1]) for (const [a, l, fas] of [[.05, .17, 0], [-.135, .13, 1.5]]) { const [px, py] = i2(a), v = m * (1.95 + .35 * Math.sin(t * 1.5 + fas)), c = Math.cos(v), s = Math.sin(v), r = m * .055 * L; ctx.moveTo(px, py + m * .02 * L); ctx.lineTo(px + c * l * .45 * L, py + r + s * l * .45 * L); for (const g of [-.22, 0, .22]) { ctx.moveTo(px + c * l * .45 * L, py + r + s * l * .45 * L); ctx.lineTo(px + Math.cos(v + g) * l * L, py + r + Math.sin(v + g) * l * L); } } ctx.stroke();
    for (let a = -.50; a < .45; a += .022) { const [px, py, b] = i2(a); ctx.beginPath(); ctx.arc(px, py, Math.min(.011 * L, .003 * L + b * .45) * (w > 1 ? 1.9 : 1), 0, 6.3); ctx.fill(); }
    const [px, py] = i2(.47); ctx.beginPath(); ctx.ellipse(px, py, .050 * L * (w > 1 ? 1.25 : 1), .027 * L * (w > 1 ? 1.4 : 1), 0, 0, 6.3); ctx.fill();
  }
  const [px, py] = i2(.47); ctx.fillStyle = '#122238'; for (const m of [-1, 1]) { ctx.beginPath(); ctx.ellipse(px - .012 * L, py + m * .012 * L, .010 * L, .008 * L, 0, 0, 6.3); ctx.fill(); } ctx.restore();
}
// ett fotspår med tre tår, i botten
function fotspar(ctx, x, y, v, L, farg, kant) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); const form = (dx, dy, k, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(-.20 * L + dx, dy, .20 * L * k, .17 * L * k, 0, 0, 6.3); ctx.fill(); for (const a of [-.62, 0, .62]) { ctx.save(); ctx.translate(-.14 * L + dx, dy); ctx.rotate(a); const l = (a ? .46 : .60) * L * k; ctx.beginPath(); ctx.moveTo(0, -.11 * L * k); ctx.quadraticCurveTo(l * .7, -.14 * L * k, l, 0); ctx.quadraticCurveTo(l * .7, .14 * L * k, 0, .11 * L * k); ctx.fill(); ctx.restore(); } };
  form(L * .03, L * .04, 1.05, kant); form(0, 0, 1, farg); ctx.restore();
}
// ett snäckhus av en ammonit, som en fossil i stenen
function ammonit(ctx, x, y, R, v, ljus, mork) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(60,34,10,.45)'; ctx.beginPath(); ctx.arc(R * .10, R * .14, R * 1.02, 0, 6.3); ctx.fill(); ctx.rotate(v); const r = a => R * Math.exp(-a * .118); ctx.beginPath(); ctx.moveTo(R * 1.02, R * .06); for (let a = 0; a <= 6.4; a += .16) ctx.lineTo(Math.cos(a) * r(a) * 1.02, -Math.sin(a) * r(a) * 1.02); ctx.lineTo(r(6.283), 0); ctx.closePath(); ctx.fillStyle = ljus; ctx.fill();
  ctx.strokeStyle = mork; ctx.lineCap = 'round'; ctx.lineWidth = R * .030; ctx.beginPath(); for (let a = 0; a < 15; a += .20) { const y1 = r(a), y0 = r(a + 6.283), b = .10; ctx.moveTo(Math.cos(a) * y1 * .97, -Math.sin(a) * y1 * .97); ctx.quadraticCurveTo(Math.cos(a + b) * (y1 + y0) * .5, -Math.sin(a + b) * (y1 + y0) * .5, Math.cos(a + .04) * y0 * 1.05, -Math.sin(a + .04) * y0 * 1.05); } ctx.stroke();
  ctx.lineWidth = R * .060; ctx.beginPath(); for (let a = 0; a < 26; a += .16) ctx.lineTo(Math.cos(a) * r(a), -Math.sin(a) * r(a)); ctx.stroke(); ctx.restore();
}
// fossilen av en fisk
function fiskben(ctx, x, y, v, L, farg, skugga) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); for (const [d, f] of [[L * .018, skugga], [0, farg]]) { ctx.save(); ctx.translate(d, d * 1.3); ctx.strokeStyle = ctx.fillStyle = f; ctx.lineCap = 'round'; ctx.lineWidth = L * .016; ctx.beginPath(); ctx.moveTo(-.40 * L, 0); ctx.lineTo(.28 * L, 0); for (let a = -.34; a < .24; a += .045) { const b = .15 * L * Math.sin((a + .44) / .72 * 3.14) ** .8; for (const m of [-1, 1]) { ctx.moveTo(a * L, 0); ctx.quadraticCurveTo((a - .01) * L, m * b * .6, (a - .055) * L, m * b); } } for (const m of [-1, 1]) for (const k of [.35, .65, 1]) { ctx.moveTo(-.40 * L, 0); ctx.lineTo(-.53 * L, m * .15 * L * k); } ctx.stroke(); ctx.beginPath(); ctx.moveTo(.24 * L, -.10 * L); ctx.quadraticCurveTo(.42 * L, -.10 * L, .50 * L, .01 * L); ctx.quadraticCurveTo(.40 * L, .09 * L, .24 * L, .10 * L); ctx.quadraticCurveTo(.29 * L, 0, .24 * L, -.10 * L); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = skugga; ctx.beginPath(); ctx.arc(.37 * L, -.02 * L, .024 * L, 0, 6.3); ctx.fill(); ctx.restore();
}
// en bit bärnsten som flyter, med en insekt i
function barnsten(ctx, x, y, R, v, K) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); const form = k => { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = i * .6283, r = R * k * (.90 + .14 * Math.sin(a * 2 + 1) + .07 * Math.sin(a * 3)); if (i) { const b = a - .314, q = R * k * 1.06 * (.90 + .14 * Math.sin(b * 2 + 1) + .07 * Math.sin(b * 3)); ctx.quadraticCurveTo(Math.cos(b) * q, Math.sin(b) * q * .82, Math.cos(a) * r, Math.sin(a) * r * .82); } else ctx.moveTo(r, 0); } ctx.closePath(); };
  ctx.save(); ctx.translate(R * .14, R * .20); form(1.03); ctx.fillStyle = 'rgba(90,40,0,.42)'; ctx.fill(); ctx.restore(); const g = ctx.createRadialGradient(-R * .3, -R * .3, R * .05, 0, 0, R * 1.05); g.addColorStop(0, '#ffe58a'); g.addColorStop(.45, '#ffb320'); g.addColorStop(.85, '#e07a0a'); g.addColorStop(1, '#a84c04'); form(1); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = 'rgba(70,28,4,.88)'; ctx.lineCap = 'round'; ctx.lineWidth = R * .035; ctx.beginPath(); for (const m of [-1, 1]) for (const [a, b, c] of [[-.10, .30, -.26], [0, .36, .04], [.10, .28, .30]]) { ctx.moveTo(a * R, m * .05 * R); ctx.quadraticCurveTo((a + c) * .6 * R, m * b * .9 * R, (a + c * 1.4) * R, m * b * 1.25 * R); } ctx.stroke(); ctx.beginPath(); ctx.ellipse(.06 * R, 0, .25 * R, .075 * R, 0, 0, 6.3); ctx.ellipse(-.24 * R, 0, .09 * R, .08 * R, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,240,190,.55)'; ctx.beginPath(); ctx.ellipse(.16 * R, -.16 * R, .26 * R, .075 * R, .5, 0, 6.3); ctx.ellipse(.16 * R, .16 * R, .26 * R, .075 * R, -.5, 0, 6.3); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,235,.85)'; ctx.beginPath(); ctx.ellipse(-R * .42, -R * .40, R * .20, R * .085, -.65, 0, 6.3); ctx.fill(); ctx.restore();
}
// ett isflak med en mammutbete som sticker upp ur snön
function bete(ctx, x, y, L, v) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); for (const [dx, dy, k, f] of [[.05, .08, 1.02, 'rgba(20,60,90,.35)'], [0, 0, 1, '#8a6a3c'], [0, 0, .74, '#f7ecd0'], [-.008, -.012, .26, '#fffdf4']]) { const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = -2.5 + u * 3.3; P.push([Math.cos(a) * .42 * L * (1 - .10 * u) + dx * L, Math.sin(a) * .36 * L + dy * L, L * .062 * (1 - u) ** .62 * k + L * .002]); } smal(ctx, P, f); } ctx.restore();
}
// tyrannosauriens skalle av guld, från sidan
function skalle(ctx, x, y, L, v) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); ctx.scale(L / 100, L / 100); ctx.lineJoin = 'round'; const ovre = () => { ctx.beginPath(); ctx.moveTo(-46, 8); ctx.quadraticCurveTo(-52, -20, -26, -30); ctx.quadraticCurveTo(-6, -36, 8, -28); ctx.quadraticCurveTo(38, -26, 49, -9); ctx.quadraticCurveTo(51, 0, 46, 5); ctx.quadraticCurveTo(20, 10, -6, 6); ctx.quadraticCurveTo(-22, 6, -30, 14); ctx.closePath(); }, kake = () => { ctx.beginPath(); ctx.moveTo(-44, 9); ctx.quadraticCurveTo(-34, 20, -12, 21); ctx.quadraticCurveTo(18, 25, 42, 22); ctx.quadraticCurveTo(46, 31, 36, 33); ctx.quadraticCurveTo(0, 38, -26, 31); ctx.quadraticCurveTo(-42, 25, -46, 12); ctx.closePath(); }, tander = (f, k) => { ctx.fillStyle = f; ctx.strokeStyle = k; ctx.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = -4 + i * 5.7, l = [7, 9, 11, 13, 12, 13, 11, 9, 8][i]; ctx.beginPath(); ctx.moveTo(a, 5); ctx.lineTo(a + 5.2, 5); ctx.lineTo(a + 1.6, 5 + l); ctx.closePath(); ctx.fill(); ctx.stroke(); } for (let i = 0; i < 8; i++) { const a = -1 + i * 5.6; ctx.beginPath(); ctx.moveTo(a, 24); ctx.lineTo(a + 4.8, 24); ctx.lineTo(a + 2, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); } };
  ctx.save(); ctx.translate(7, 9); ctx.fillStyle = 'rgba(40,0,0,.45)'; ovre(); ctx.fill(); kake(); ctx.fill(); ctx.restore(); const g = ctx.createLinearGradient(0, -34, 0, 36); g.addColorStop(0, '#fff0a8'); g.addColorStop(.38, '#f7c640'); g.addColorStop(1, '#b97812'); tander('#fffaf0', '#9a6a1c'); ctx.strokeStyle = '#6a3c04'; ctx.lineWidth = 3; for (const f of [kake, ovre]) { f(); ctx.stroke(); ctx.fillStyle = g; ctx.fill(); }
  ctx.fillStyle = '#4a1206'; for (const [a, b, c, d, r] of [[-17, -14, 7, 8, 0], [-36, -8, 5, 10, .2], [6, -12, 9, 6.5, -.1], [38, -11, 4.5, 3.2, .5], [-26, 25, 6, 2.4, .2]]) { ctx.beginPath(); ctx.ellipse(a, b, c, d, r, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#ff5a1e'; ctx.beginPath(); ctx.arc(-16, -13, 3.2, 0, 6.3); ctx.fill(); ctx.restore();
}

VARLD.lagg('urtiden', {
  varianter: {
    look: {
      norrsken: { n: 'Opal', klass: 'ur-opal', ton: [1.2, 1.4, 2], fisk: ['en opalfisk', 'opalfiskar'], ikoner: [['stjarna', '#4fe3ff'], ['stjarna', '#ff6ab0'], ['stjarna', '#9dff7a'], ['stjarna', '#ffb04a']], gnistor: ['#dff8ff', 10],
        fram: (mini, slump) => strö(mini ? 3 : 11, i => `<i class="ur-flinga" style="left:${slump(4, 94)}%;top:${slump(8, 92)}%;--h:${i * 47 % 360}deg;--b:${mini ? 4 : slump(5, 11)}px;--t:${slump(2.4, 4.6)}s;animation-delay:${-slump(0, 5)}s"></i>`) },
      kristall: { n: 'Bärnsten', klass: 'ur-barnsten', ton: [2, 1.3, .4], fisk: ['en fisk av bärnsten', 'fiskar av bärnsten'], ikoner: [['egen', BARNSTEN], ['egen', BARNSTEN]], gnistor: ['#ffd98a', 9],
        fram: (mini, slump) => strö(mini ? 2 : 7, i => `<i class="ur-droppe" style="left:${(mini ? [7, 87] : [5, 90, 15, 80, 32, 95, 66])[i]}%;top:${(mini ? [70, 14] : [66, 15, 85, 79, 8, 45, 5])[i]}%;--b:${mini ? 7 : [16, 13, 10, 18, 9, 10, 8][i]}px;--t:${slump(2.2, 3.8)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
      flackig: { n: 'Rexrandig', klass: 'ur-rex', ton: [1.8, .8, .4] },
    },
    orig: {
      frusen: { n: 'Istidsfödd', klass: 'ur-istid', fisk: ['en fisk från istiden', 'fiskar från istiden'], ikoner: [['stjarna', '#fff'], ['stjarna', '#bfe8ff']] },
      uraldrig: { n: 'Fossil', klass: 'ur-fossil', fisk: ['en fossilfisk', 'fossilfiskar'], ikoner: [['egen', AMMONIT], ['egen', AMMONIT]] },
      spoklik: { n: 'Benspöke', klass: 'ur-benspok', mork: true, ikoner: [['stjarna', '#d8ecff']] },
      stormfodd: { n: 'Meteorfödd', klass: 'ur-meteor', mork: true, fisk: ['en meteorfödd fisk', 'meteorfödda fiskar'], ikoner: [['stjarna', '#ffb040'], ['stjarna', '#ff6a1e']] },
      kunglig: { n: 'Tyrannkung', klass: 'ur-tyrann', mork: true, ikoner: [['egen', TAND], ['egen', BARNSTEN], ['egen', TAND]], fram: () => KRONA },
    },
    storlek: { kolossal: { n: 'Långhalsstor', klass: 'ur-langhals' } },
  },
  kuster: {
    // Kustområdena (kuster.js). hem = områdena där sorten är tre gånger så vanlig. De med vatten hör till en variant som har bytts ut
    vild: { hem: ['ormbunkssjon', 'koltrasket'] }, mork: { hem: ['tyrannosjon', 'kritahavet'] }, albino: { hem: ['saltoknen'] }, silvrig: { hem: ['kottepalmsviken'] }, glittrig: { hem: ['flygodlelagunen'] }, djuphavs: { hem: ['kritahavet', 'megalodonhavet'] },
    glodande: { hem: ['vulkanhavet', 'trilobitrevet'] }, regnbage: { hem: ['flygodlelagunen', 'trilobitrevet'] }, manfisk: { hem: ['ormbunkssjon'] }, mytisk: { hem: [] },
    // jättehålan, med långhalsar som simmar i stället för stora fiskar
    jatte: { namn: 'Långhalsviken', hem: ['langhalsfloden', 'spinosaurusfloden'],
      ritas(ctx, q, t, K) { for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 3, t, 80, 200, 390), L = [480, 370, 240][i]; langhals(ctx, x + 18, y + 26, h, L * 1.02, t * .8 + i * 2, 'rgba(0,4,20,.4)'); langhals(ctx, x, y, h, L, t * .8 + i * 2, ['#4f7a5a', '#5c8a72', '#7a9a62'][i], ['#a9c98a', '#b4d6b4', '#cfdc98'][i]); } } },
    // kåda som glider runt som honung, och bitar av bärnsten med insekter i
    kristall: { namn: 'Bärnstensviken', farg: [.93, .58, .12], hem: ['kottepalmsviken', 'ormbunkssjon'], vatten: `
 float e=KANT(160.,60.);vec2 w=vec2(noise(p*.003+uT*.04),noise(p*.003+7.-uT*.03));float n=noise(p*.0036+w*2.4),b=abs(fract(n*4.+d*.0036-uT*.025)-.5)*2.;
 vec3 c=mix(vec3(.78,.34,.02),vec3(1.,.74,.20),smoothstep(.12,.92,n*.6+b*.45));c=mix(c,vec3(1.,.92,.56),smoothstep(.80,1.,b)*.65);c*=1.-.16*smoothstep(.20,.0,b);
 vec3 q=cell(p/64.+vec2(noise(p*.004)*.5,uT*.05));float bu=q.x*64.,r=5.+9.*fract(q.z*7.3);c=mix(c,vec3(1.,.95,.70),smoothstep(3.,0.,abs(bu-r))*step(.55,q.z)*.75);
 c+=.22*pow(max(0.,sin((p.x+p.y)*.0042-uT*.8+n*4.)),12.);
 return farg(min(c,1.),smoothstep(-10.,150.,e)*.86)+vec4(1.,.95,.75,.5)*glitter(p+33.,140.,.25,1.3)*.7*smoothstep(0.,60.,e);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .82, n = Math.max(2, Math.round(h / 190));
        for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .3) * h / (n - .3), 110 + 190 * K.slump(i + 40, 5)), R = 34 + 22 * K.slump(i + 40, 6), g = Math.sin(t * .9 + i * 1.7); barnsten(ctx, x, y + g * 6, R, i * 1.3 + g * .10, K); const s = Math.sin(t * 1.3 + i * 2.1); if (s > .7) { ctx.fillStyle = '#fff'; K.stjarna(ctx, x - R * .4, y + g * 6 - R * .4, R * .9 * (s - .7) * 3.3); } }
      } },
    // fjäll i rött och brunt med mörka ränder, och stora fotspår i botten
    flackig: { namn: 'Rexviken', farg: [.78, .36, .18], hem: ['tyrannosjon', 'rodaklyftan'], vatten: `
 float e=KANT(150.,50.);vec2 sv=vec2(sin(uT*.7+p.y*.010+p.x*.004),cos(uT*.6+p.x*.010))*.12;vec3 q=cell(p/44.+sv);float fj=q.y-q.x,n=noise(p*.0050+uT*.03);
 float st=smoothstep(.10,.55,sin(s*.021+n*4.2+d*.003)*(.7+.3*sin(d*.011+n*3.)));
 vec3 c=mix(vec3(.76,.30,.11),vec3(.96,.64,.32),noise(p*.0040+5.)*.7+q.z*.3);c=mix(c,vec3(.26,.09,.06),st*.92);
 c*=.66+.46*smoothstep(.0,.30,fj);c+=.10*smoothstep(.45,.0,q.x);
 return farg(min(c,1.),smoothstep(0.,110.,e)*.88);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .86, n = Math.max(3, Math.round(h / 105)); for (let i = -n; i <= n; i++) { const s = q.c + i * h / n, d = 250 + 90 * Math.sin(i * .55) + (i & 1 ? 34 : -34), [x, y, v] = K.punkt(q.S, s, d), [x2, y2] = K.punkt(q.S, s + 30, 250 + 90 * Math.sin((i + 30 * n / h) * .55) + (i & 1 ? 34 : -34)); fotspar(ctx, x, y, Math.atan2(y2 - y, x2 - x), 92, 'rgba(58,16,8,.80)', 'rgba(255,196,130,.55)'); }
        for (let i = 0; i < 4; i++) { const [x, y, f] = K.simmar(q, i + 71, t, 120, 140, 430), L = 200 - i * 14; K.fisk(ctx, x + 10, y + 15, f, L * 1.05, t * 1.4 + i, 'rgba(50,10,6,.55)'); K.fisk(ctx, x, y, f, L, t * 1.4 + i, '#e8a05a', '#2a0d06'); ctx.save(); ctx.translate(x, y); ctx.rotate(f); ctx.strokeStyle = '#4a1a0c'; ctx.lineCap = 'round'; for (const [a, b] of [[.22, .085], [.10, .105], [-.02, .10], [-.14, .07], [-.26, .04]]) { ctx.lineWidth = L * .034; ctx.beginPath(); ctx.moveTo((a - .02) * L, -b * L); ctx.quadraticCurveTo((a + .03) * L, 0, (a - .02) * L, b * L); ctx.stroke(); } ctx.restore(); }
      } },
    // istiden: snö på flaken, blått vatten emellan, och mammutens betar
    frusen: { namn: 'Istidsviken', farg: [.74, .9, .97], hem: ['megalodonhavet', 'pansarhavet'], vatten: `
 vec2 w=vec2(noise(p*.006),noise(p*.006+9.))*.34;vec3 q=cell(p/176.+w+vec2(uT*.004,uT*.006));float e=KANT(130.,50.),kc=e+(q.z-.5)*110.,kn=(q.y-q.x)*.5+(noise(p*.030)-.5)*.050;
 vec3 v=mix(vec3(.03,.26,.44),vec3(.12,.54,.72),noise(p*.007+vec2(uT*.10,0.)));v+=.10*pow(max(0.,sin(p.x*.02+p.y*.03+uT*1.4)),8.);
 float is=smoothstep(.055,.072,kn),sn=noise(p*.013+q.z*20.);vec3 c=mix(vec3(.72,.88,.96),vec3(1.),smoothstep(.25,.62,sn));c=mix(c,vec3(.50,.80,.94),smoothstep(.150,.075,kn)*.75);c*=.95+.09*noise(p*.06);
 c=mix(v,c,is);c=mix(c,vec3(.01,.16,.30),smoothstep(.030,.055,kn)*(1.-is)*.45);
 return farg(min(c,1.),smoothstep(0.,40.,kc)*.94)+vec4(1.,1.,1.,.6)*glitter(p+13.,120.,.20,1.1)*.7*is*smoothstep(0.,60.,kc);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .78, n = Math.max(1, Math.round(h / 270)); for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y, v] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 240 + 80 * Math.sin(i * 2.3)); bete(ctx, x, y, 170 - 30 * K.slump(i + 30, 1), v + K.slump(i + 30, 2) * 5); }
        const a = ctx.globalAlpha; ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const p = K.stund(q, i + 700, t, 3.4 + i % 5 * .5, 40, 480); ctx.globalAlpha = a * Math.sin(p.u * 3.14) * .95; ctx.beginPath(); ctx.arc(p.x + p.u * 60 + Math.sin(p.u * 8 + i) * 14, p.y + p.u * 110, 4 + 5 * K.slump(p.n, 4), 0, 6.3); ctx.fill(); } ctx.globalAlpha = a;
      } },
    // sandsten i lager, med ammoniter och fiskar som har blivit till sten
    uraldrig: { namn: 'Fossilviken', farg: [.82, .68, .44], hem: ['kalklagunen', 'saltoknen', 'fiskodlebukten'], vatten: `
 float e=KANT(110.,30.),n=noise(p*.0040+2.)*.62+noise(p*.0100+7.)*.28+noise(p*.030)*.06,la=n*8.,ra=floor(la),fr=fract(la);vec4 r=rnd4(vec2(ra,3.),1.);
 vec3 c=mix(vec3(.74,.56,.34),vec3(.95,.85,.63),r.x);c=mix(c,vec3(.80,.48,.30),step(.72,r.y)*.5);c*=.80+.26*smoothstep(0.,.20,fr);c=mix(c,vec3(1.,.95,.80),smoothstep(.10,.0,abs(fr-.16))*.35);c*=.88+.20*noise(p*.075);
 vec2 w=vec2(noise(p*.006+uT*.16),noise(p*.006+5.-uT*.14));vec3 q=cell(p/120.+w*.8);
 vec4 f=farg(vec3(.20,.44,.42),smoothstep(-20.,90.,e)*.62);f=ovanpa(f,farg(c,smoothstep(10.,90.,e+(noise(p*.012)-.5)*60.)*.88));
 return f+vec4(.60,.62,.46,0.)*smoothstep(.13,.02,q.y-q.x)*.22*smoothstep(0.,120.,e);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .80, n = Math.max(2, Math.round(h / 170)); for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y, v] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 235 + 120 * Math.sin(i * 2.3)); if (i % 3) ammonit(ctx, x, y, 44 + 34 * K.slump(i + 30, 1), i * 1.9, '#f0d9a6', '#7a5024'); else fiskben(ctx, x, y, v + (K.slump(i + 30, 2) - .5) * 2, 215, '#fff4d8', 'rgba(96,58,20,.75)'); }
        for (let i = 0; i < 3; i++) { const [x, y, f] = K.simmar(q, i + 421, t, 110, 150, 430), L = 130 - i * 10; K.fisk(ctx, x + 7, y + 10, f, L, t * 1.4 + i, 'rgba(60,40,10,.4)'); K.fisk(ctx, x, y, f, L, t * 1.4 + i, ['#4fb0a8', '#e07a4a', '#5a86c4'][i], '#20160a'); }
      } },
    // månljus dimma över land och vatten, och skelett som simmar som om de levde
    spoklik: { namn: 'Bendimman', farg: [.46, .55, .72], land: '210.', hem: ['koltrasket', 'tyrannosjon'], vatten: `
 vec2 w=vec2(fbm(p*.0022+uT*.05),fbm(p*.0022+4.-uT*.04))-.5;
 float n=fbm(p*.0040+w*3.6+vec2(uT*.05,0.)),n2=fbm(p*.0085-w*4.-uT*.03),a=smoothstep(-170.,190.,k+w.x*320.),di=smoothstep(.32,.70,n*.7+n2*.3);
 vec4 f=farg(vec3(.05,.08,.22),a*.74*smoothstep(-20.,60.,ut));
 return ovanpa(f,farg(mix(vec3(.44,.52,.74),vec3(.90,.95,1.),di),a*di*.74));`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 171, t, 62, 170, 410), L = [400, 300, 220][i]; ctx.globalAlpha = a * (.72 + .28 * Math.sin(t * .7 + i * 1.9)); K.sken(ctx, x, y, L * .55, '150,195,255', .42); skelett(ctx, x, y, h, L, t * .8 + i * 2, '#f6fbff', 'rgba(120,175,255,.34)'); } ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = K.stund(q, i + 180, t, 4, 60, 480); K.sken(ctx, p.x + Math.sin(t + i) * 40, p.y - p.u * 60, 70, '165,205,255', .8 * Math.sin(p.u * 3.14)); } ctx.globalCompositeOperation = 'source-over';
      } },
    // het aska på vattnet, och meteorer som slår ner med ringar av glöd
    stormfodd: { namn: 'Meteorviken', farg: [.36, .17, .24], hem: ['meteorkratern', 'vulkanhavet'], vatten: `
 float e=KANT(180.,70.),a=smoothstep(-30.,120.,e);vec2 o=p-uM;float R=length(o),n=fbm(p*.0046+vec2(uT*.03,-uT*.02)),m=fbm(p*.0110-vec2(uT*.05,uT*.03)+n);
 vec3 c=mix(vec3(.07,.05,.14),vec3(.40,.17,.25),smoothstep(.22,.78,n));c=mix(c,vec3(.62,.27,.20),smoothstep(.52,.80,m)*.55);
 float ri=pow(max(0.,sin(R*.040-uT*2.6+n*2.5)),6.)*exp(-R*.0050);c+=vec3(1.,.46,.12)*ri*.80;
 vec3 q=cell(p/90.+vec2(n,m)*.8);c+=vec3(1.,.40,.08)*smoothstep(.10,.0,q.y-q.x)*smoothstep(520.,60.,R)*(.55+.25*sin(uT*1.7+q.z*6.));
 c=mix(c,vec3(1.,.90,.55),exp(-R*.026)*(.80+.20*sin(uT*2.3)));c+=vec3(1.,.80,.55)*uB*.45;
 return farg(min(c,1.),a*.92);`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {      // den första halvan faller den, den andra är nedslaget
          const p = K.stund(q, i + 500, t, 1.9 + i % 4 * .45, 80, 470), f = p.u / .42; if (f < 1) { const x = p.x + (1 - f) * 360, y = p.y - (1 - f) * 620, g = ctx.createLinearGradient(x, y, x + 150, y - 258); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(.25, 'rgba(255,150,40,.85)'); g.addColorStop(1, 'rgba(255,70,10,0)'); ctx.strokeStyle = g; ctx.lineWidth = 22; ctx.globalAlpha = a * Math.min(1, f * 4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 150, y - 258); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; K.sken(ctx, x, y, 80, '255,170,70', .95); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#3a1a10'; ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.arc(x - 3, y + 4, 9, 0, 6.3); ctx.fill(); }
          else { const u = (p.u - .42) / .58; ctx.globalCompositeOperation = 'lighter'; K.sken(ctx, p.x, p.y, 60 + 150 * u, '255,140,50', .95 * (1 - u)); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#ffe6b0'; ctx.globalAlpha = a * (1 - u) * .9; for (const [k, b] of [[1, 9], [.55, 5]]) { ctx.lineWidth = b * (1 - u * .6); ctx.beginPath(); ctx.arc(p.x, p.y, 16 + 130 * k * u ** .7, 0, 6.3); ctx.stroke(); } }
          ctx.globalAlpha = a;
        }
      } },
    // kungens fjäll med guld emellan, en kant av tänder, och skallar av guld
    kunglig: { namn: 'Tyrannviken', farg: [.52, .08, .08], hem: [], vatten: `
 float e=KANT(70.,0.),px=1.5/uS;vec3 q=cell(p/72.);float fj=q.y-q.x,gl=.5+.5*sin((p.x+p.y*.6)*.006-uT*1.2);vec3 gu=mix(vec3(.88,.58,.10),vec3(1.,.92,.52),gl*gl);
 vec3 c=mix(vec3(.36,.04,.07),vec3(.74,.15,.09),q.z*.7+.3*smoothstep(.6,.0,q.x));c=mix(c,vec3(.20,.02,.08),smoothstep(.12*uQ.z,.9*uQ.z,d)*.45);c*=.74+.42*smoothstep(.06,.45,fj);
 c+=.20*pow(max(0.,sin(s*.0052-uT*1.0+d*.004+q.z*2.)),10.);c=mix(c,gu,smoothstep(.085,.045,fj)*.92);
 float z=abs(fract(s/62.)-.5)*2.,ho=74.*(1.-pow(z,1.35)),ta=smoothstep(-px,px,ho-(e-22.))*step(22.,e);c*=1.-.45*smoothstep(-26.,-2.,ho-(e-22.))*(1.-ta);
 vec3 be=mix(vec3(.90,.76,.50),vec3(1.,.98,.90),smoothstep(.95,.15,z))*(.80+.20*smoothstep(22.,60.,e));c=mix(c,be,ta);
 float ka=smoothstep(3.,3.+px*2.,e)*smoothstep(28.,28.-px*2.,e);c=mix(c,gu*(.80+.30*smoothstep(24.,8.,e)),ka);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.94);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 300)); for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 285 + 55 * Math.sin(i * 2.1)), g = Math.sin(t * 1.3 + i * 1.3); K.sken(ctx, x, y, 210, '255,210,110', .5); skalle(ctx, x, y + g * 8, 190, (i % 2 ? -.10 : .10) + g * .05); ctx.fillStyle = '#fff'; K.stjarna(ctx, x - 20, y + g * 8 - 52, 46 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5); }
      } },
  },
});
})();
