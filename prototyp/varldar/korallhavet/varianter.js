// Korallhavets egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const BLIXT = '<svg class="ko-blixt" style="left:VX%" viewBox="0 0 40 100"><path d="M24 0 L6 52 H20 L10 100 L36 40 H22 L32 0Z" fill="#e6fbff"/></svg>';
const KRONA = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 82' class='ko-krona' aria-hidden='true'><g fill='none' stroke-linecap='round'><path d='M22 58Q19.3 52.9 17.9 47.8' stroke='#8a1f2c' stroke-width='7.6'/><path d='M17.9 47.8Q14.4 45.5 12.4 43.1M17.9 47.8Q17.6 44.2 18.1 40.7' stroke='#8a1f2c' stroke-width='6.5'/><path d='M12.4 43.1Q9.9 43 6.6 42.9M12.4 43.1Q11 40.7 10.1 38.3M18.1 40.7Q16.9 38.4 14.9 36M18.1 40.7Q18.4 38.2 18.3 35.8M18.1 40.7Q20.4 38.4 21.6 36' stroke='#8a1f2c' stroke-width='5.6'/></g><g fill='none' stroke-linecap='round'><path d='M22 58Q19.3 52.9 17.9 47.8' stroke='#ff6f61' stroke-width='5'/><path d='M17.9 47.8Q14.4 45.5 12.4 43.1M17.9 47.8Q17.6 44.2 18.1 40.7' stroke='#ff6f61' stroke-width='3.9'/><path d='M12.4 43.1Q9.9 43 6.6 42.9M12.4 43.1Q11 40.7 10.1 38.3M18.1 40.7Q16.9 38.4 14.9 36M18.1 40.7Q18.4 38.2 18.3 35.8M18.1 40.7Q20.4 38.4 21.6 36' stroke='#ff6f61' stroke-width='3.0'/></g><g fill='none' stroke-linecap='round'><path d='M40 58Q37.4 51.1 37.5 44.2' stroke='#8a1f2c' stroke-width='7.6'/><path d='M37.5 44.2Q33.1 40.5 30.4 36.8M37.5 44.2Q40.6 38.9 41.7 33.5' stroke='#8a1f2c' stroke-width='6.5'/><path d='M30.4 36.8Q27.2 35 22.5 33.2M30.4 36.8Q30.3 33.3 28.8 29.9M41.7 33.5Q41 29.2 40.6 24.8M41.7 33.5Q45.1 30.7 47.3 27.8' stroke='#8a1f2c' stroke-width='5.6'/></g><g fill='none' stroke-linecap='round'><path d='M40 58Q37.4 51.1 37.5 44.2' stroke='#ff6f61' stroke-width='5'/><path d='M37.5 44.2Q33.1 40.5 30.4 36.8M37.5 44.2Q40.6 38.9 41.7 33.5' stroke='#ff6f61' stroke-width='3.9'/><path d='M30.4 36.8Q27.2 35 22.5 33.2M30.4 36.8Q30.3 33.3 28.8 29.9M41.7 33.5Q41 29.2 40.6 24.8M41.7 33.5Q45.1 30.7 47.3 27.8' stroke='#ff6f61' stroke-width='3.0'/></g><g fill='none' stroke-linecap='round'><path d='M60 58Q58.1 49.5 60 41' stroke='#8a1f2c' stroke-width='7.6'/><path d='M60 41Q57 36.1 53.7 31.2M60 41Q63.3 35.6 65.2 30.2' stroke='#8a1f2c' stroke-width='6.5'/><path d='M53.7 31.2Q48.8 28.7 45.2 26.2M53.7 31.2Q53.7 27.3 53.2 23.5M65.2 30.2Q63.7 25.3 64.2 20.4M65.2 30.2Q68.6 27.5 71 24.8' stroke='#8a1f2c' stroke-width='5.6'/></g><g fill='none' stroke-linecap='round'><path d='M60 58Q58.1 49.5 60 41' stroke='#ff6f61' stroke-width='5'/><path d='M60 41Q57 36.1 53.7 31.2M60 41Q63.3 35.6 65.2 30.2' stroke='#ff6f61' stroke-width='3.9'/><path d='M53.7 31.2Q48.8 28.7 45.2 26.2M53.7 31.2Q53.7 27.3 53.2 23.5M65.2 30.2Q63.7 25.3 64.2 20.4M65.2 30.2Q68.6 27.5 71 24.8' stroke='#ff6f61' stroke-width='3.0'/></g><g fill='none' stroke-linecap='round'><path d='M80 58Q81.6 51.1 82.5 44.2' stroke='#8a1f2c' stroke-width='7.6'/><path d='M82.5 44.2Q81.1 39.8 79.9 35.3M82.5 44.2Q86.8 39.5 89.5 34.7' stroke='#8a1f2c' stroke-width='6.5'/><path d='M79.9 35.3Q77.8 32.9 74 30.5M79.9 35.3Q80.2 31.7 82.4 28M89.5 34.7Q90 30.2 89 25.7M89.5 34.7Q92.8 32.9 96.4 31.1' stroke='#8a1f2c' stroke-width='5.6'/></g><g fill='none' stroke-linecap='round'><path d='M80 58Q81.6 51.1 82.5 44.2' stroke='#ff6f61' stroke-width='5'/><path d='M82.5 44.2Q81.1 39.8 79.9 35.3M82.5 44.2Q86.8 39.5 89.5 34.7' stroke='#ff6f61' stroke-width='3.9'/><path d='M79.9 35.3Q77.8 32.9 74 30.5M79.9 35.3Q80.2 31.7 82.4 28M89.5 34.7Q90 30.2 89 25.7M89.5 34.7Q92.8 32.9 96.4 31.1' stroke='#ff6f61' stroke-width='3.0'/></g><g fill='none' stroke-linecap='round'><path d='M98 58Q99.1 52.9 102.1 47.8' stroke='#8a1f2c' stroke-width='7.6'/><path d='M102.1 47.8Q100 44.1 99.8 40.5M102.1 47.8Q104.1 45.4 107.7 43.1' stroke='#8a1f2c' stroke-width='6.5'/><path d='M99.8 40.5Q97.6 38.2 95.8 35.9M99.8 40.5Q100.7 38.1 100.5 35.6M107.7 43.1Q108.6 40.6 110.3 38M107.7 43.1Q110 42.2 112.8 41.4' stroke='#8a1f2c' stroke-width='5.6'/></g><g fill='none' stroke-linecap='round'><path d='M98 58Q99.1 52.9 102.1 47.8' stroke='#ff6f61' stroke-width='5'/><path d='M102.1 47.8Q100 44.1 99.8 40.5M102.1 47.8Q104.1 45.4 107.7 43.1' stroke='#ff6f61' stroke-width='3.9'/><path d='M99.8 40.5Q97.6 38.2 95.8 35.9M99.8 40.5Q100.7 38.1 100.5 35.6M107.7 43.1Q108.6 40.6 110.3 38M107.7 43.1Q110 42.2 112.8 41.4' stroke='#ff6f61' stroke-width='3.0'/></g><path d='M10 54q50 14 100 0l-3 20q-47 12-94 0z' fill='#f7c948' stroke='#8a5206' stroke-width='2'/><path d='M12 60q48 13 96 0' stroke='#fff3b0' stroke-width='2.4' fill='none'/><path d='M60 71Q43.099999999999994 59.3 47 51.5q3.9-5.2 6.5-2.6 2.6-6.5 6.5-5.2 3.9-1.3 6.5 5.2 5.2-2.6 6.5 2.6Q76.9 59.3 60 71z' fill='#ffd9e6' stroke='#b5607e' stroke-width='1.4'/><path d='M60 68.4L52.2 52.8M60 68.4V48.9M60 68.4L67.8 52.8' stroke='#b5607e' stroke-width='1'/><circle cx='26' cy='67' r='4.4' fill='#fff' stroke='#b9a7c9' stroke-width='1.2'/><circle cx='24.7' cy='65.7' r='1.3' fill='#ffe3f2'/><circle cx='40' cy='70' r='4.4' fill='#fff' stroke='#b9a7c9' stroke-width='1.2'/><circle cx='38.7' cy='68.7' r='1.3' fill='#ffe3f2'/><circle cx='80' cy='70' r='4.4' fill='#fff' stroke='#b9a7c9' stroke-width='1.2'/><circle cx='78.7' cy='68.7' r='1.3' fill='#ffe3f2'/><circle cx='94' cy='67' r='4.4' fill='#fff' stroke='#b9a7c9' stroke-width='1.2'/><circle cx='92.7' cy='65.7' r='1.3' fill='#ffe3f2'/></svg>`;
const PARLA = `<svg viewBox='0 0 36 36'><circle cx='18' cy='18' r='15' fill='#f6eef8' stroke='#fff' stroke-width='2'/><path d='M7 22a12 12 0 0 0 20 5' stroke='#c9a8d6' stroke-width='4' fill='none' stroke-linecap='round'/><circle cx='13' cy='12' r='4' fill='#fff'/></svg>`, UDD = `<svg viewBox='0 0 30 48'><path d='M15 47V6M5 8v8q0 8 10 8t10-8V8' fill='none' stroke='#fff' stroke-width='7' stroke-linecap='round'/><path d='M15 46V6M5 9v7q0 8 10 8t10-8V9' fill='none' stroke='#f0b020' stroke-width='4' stroke-linecap='round'/><path d='M15 1l5 8H10zM5 4l4 7H1zM25 4l4 7h-8z' fill='#ffd34d'/></svg>`;
const SKEN = ['#ff5ec4', '#3fe9ff', '#ffb04a', '#7dffb4'];
const bubblor = (mini, slump) => strö(mini ? 3 : 8, () => `<i class="ko-bubbla" style="left:${slump(2, 94)}%;--b:${mini ? slump(4, 7) : slump(6, 15)}px;--t:${slump(4, 8)}s;animation-delay:${-slump(0, 8)}s"></i>`);

// ritas i vattnet i kustområdena (kuster.js), allt sett uppifrån
function val(ctx, x, y, h, L, t, farg, ljus) {
  const v = Math.sin(t * 1.7) * .05 * L, fen = .86 + .14 * Math.sin(t * 1.7 + 1); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = farg;
  for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(.20 * L, m * .09 * L); ctx.quadraticCurveTo(.12 * L, m * .30 * L * fen, -.10 * L, m * .33 * L * fen); ctx.quadraticCurveTo(0, m * .20 * L, .06 * L, m * .08 * L); ctx.fill(); ctx.beginPath(); ctx.moveTo(-.42 * L, v * .8); ctx.quadraticCurveTo(-.50 * L, v + m * .05 * L, -.60 * L, v + m * .17 * L); ctx.quadraticCurveTo(-.50 * L, v + m * .15 * L, -.40 * L, v * .8 + m * .012 * L); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(.50 * L, 0); ctx.bezierCurveTo(.48 * L, -.13 * L, .22 * L, -.14 * L, .02 * L, -.11 * L); ctx.quadraticCurveTo(-.24 * L, -.07 * L, -.46 * L, v - .018 * L); ctx.lineTo(-.46 * L, v + .018 * L); ctx.quadraticCurveTo(-.24 * L, .07 * L, .02 * L, .11 * L); ctx.bezierCurveTo(.22 * L, .14 * L, .48 * L, .13 * L, .50 * L, 0); ctx.fill();
  if (ljus) { ctx.strokeStyle = ljus; ctx.globalAlpha *= .7; ctx.lineWidth = L * .010; ctx.lineCap = 'round'; ctx.beginPath(); for (const m of [-1, 1]) { ctx.moveTo(.46 * L, m * .035 * L); ctx.quadraticCurveTo(.36 * L, m * .085 * L, .20 * L, m * .085 * L); } ctx.moveTo(.42 * L, 0); ctx.lineTo(.26 * L, 0); ctx.stroke(); ctx.fillStyle = '#12283a'; ctx.beginPath(); ctx.ellipse(.23 * L, -.012 * L, .014 * L, .006 * L, 0, 0, 6.3); ctx.ellipse(.23 * L, .012 * L, .014 * L, .006 * L, 0, 0, 6.3); ctx.fill(); } ctx.restore();
}
function parla(ctx, x, y, r) { ctx.fillStyle = 'rgba(70,40,100,.35)'; ctx.beginPath(); ctx.arc(x + r * .3, y + r * .45, r, 0, 6.3); ctx.fill(); const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#fdf0fa'); g.addColorStop(.75, '#d5c3ea'); g.addColorStop(1, '#a58fc4'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); }
// en mussla som öppnar sig (o = 0–1) med en pärla i
function mussla(ctx, x, y, R, v, o, K) {
  const skal = (m, f, k) => { ctx.beginPath(); ctx.moveTo(0, R * .62); for (let i = 0; i <= 6; i++) { const a = -2.62 + i * .698, b = a + .349, r = R * (i === 6 ? 0 : 1.06); const px = Math.cos(a - .0) * R * .98, py = Math.sin(a) * R * .92 * m; if (!i) ctx.lineTo(px, py); if (i < 6) ctx.quadraticCurveTo(Math.cos(b) * R * 1.22, Math.sin(b) * R * 1.14 * m, Math.cos(a + .698) * R * .98, Math.sin(a + .698) * R * .92 * m); } ctx.closePath(); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = k; ctx.lineWidth = R * .05; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = R * .035; ctx.beginPath(); for (let i = 1; i < 6; i++) { const a = -2.62 + i * .698; ctx.moveTo(0, R * .55); ctx.lineTo(Math.cos(a) * R * .84, Math.sin(a) * R * .78 * m); } ctx.stroke(); };
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(v) * .7); ctx.save(); ctx.translate(R * .16, R * .24); ctx.fillStyle = 'rgba(70,40,100,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.05, R * .9, 0, 0, 6.3); ctx.fill(); ctx.restore();
  skal(1, '#fbe3ee', '#c987a6'); if (o > .1) { ctx.fillStyle = '#e8b3cc'; ctx.beginPath(); ctx.ellipse(0, R * .02, R * .62, R * .42, 0, 0, 6.3); ctx.fill(); parla(ctx, 0, R * .02, R * .27); if (o > .8) { ctx.fillStyle = '#fff'; K.stjarna(ctx, -R * .1, -R * .1, R * .55 * (o - .8) * 5); } }
  ctx.translate(0, R * .55); ctx.scale(1, 1 - .78 * o); ctx.translate(0, -R * .55); skal(1, '#f3a9c6', '#a85a80'); ctx.restore();
}
function clown(ctx, x, y, h, L, t, K) {
  K.fisk(ctx, x, y, h, L * 1.05, t, '#1c0d08'); K.fisk(ctx, x, y, h, L * .96, t, '#ff7a12', '#140804'); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.lineCap = 'round';
  for (const [a, b, w] of [[.24, .098, .062], [.02, .108, .078], [-.19, .05, .044]]) for (const [m, f] of [[1.6, '#1c0d08'], [1, '#fff']]) { ctx.strokeStyle = f; ctx.lineWidth = w * L * m; ctx.beginPath(); ctx.moveTo((a - .02) * L, -b * L); ctx.quadraticCurveTo((a + .03) * L, 0, (a - .02) * L, b * L); ctx.stroke(); } ctx.restore();
}
// en marmorpelare som har fallit
function pelare(ctx, x, y, L, v, bruten) {
  const b = L * .13, form = (f, k) => { ctx.fillStyle = f; ctx.beginPath(); ctx.rect(-L * .5, -b, L * (bruten ? .74 : .86), b * 2); ctx.rect(-L * .56, -b * 1.42, L * .09, b * 2.84); if (!bruten) { ctx.rect(L * .36, -b * 1.3, L * .06, b * 2.6); ctx.rect(L * .42, -b * 1.62, L * .09, b * 3.24); } ctx.fill(); if (k) { ctx.strokeStyle = k; ctx.lineWidth = b * .16; ctx.beginPath(); for (const u of [-.6, -.2, .2, .6]) { ctx.moveTo(-L * .44, u * b); ctx.lineTo(L * (bruten ? .20 : .34), u * b); } ctx.stroke(); } };
  ctx.save(); ctx.translate(x, y); ctx.save(); ctx.translate(12, 18); ctx.rotate(v); form('rgba(4,50,60,.45)'); ctx.restore(); ctx.rotate(v); form('#eef7f0', '#9cc4c0'); ctx.fillStyle = 'rgba(60,130,130,.35)'; ctx.fillRect(-L * .5, b * .5, L * (bruten ? .74 : .86), b * .5); if (bruten) { ctx.fillStyle = '#eef7f0'; ctx.beginPath(); ctx.arc(L * .40, b * .5, b, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#9cc4c0'; ctx.lineWidth = b * .16; ctx.beginPath(); ctx.arc(L * .40, b * .5, b * .62, 0, 6.3); ctx.stroke(); } ctx.restore();
}
// ett genomskinligt segelskepp
function skepp(ctx, x, y, h, L, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(h + Math.sin(t * .6) * .03); const skrov = (m, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(.50 * L, 0); ctx.quadraticCurveTo(.30 * L, -.15 * L * m, .02 * L, -.14 * L * m); ctx.quadraticCurveTo(-.30 * L, -.14 * L * m, -.44 * L, -.09 * L * m); ctx.lineTo(-.44 * L, .09 * L * m); ctx.quadraticCurveTo(-.30 * L, .14 * L * m, .02 * L, .14 * L * m); ctx.quadraticCurveTo(.30 * L, .15 * L * m, .50 * L, 0); ctx.fill(); };
  skrov(1, '#0d3a3a'); skrov(.8, '#2a6a62'); ctx.strokeStyle = 'rgba(10,50,48,.7)'; ctx.lineWidth = L * .010; ctx.beginPath(); for (const u of [-.06, 0, .06]) { ctx.moveTo(-.40 * L, u * L); ctx.lineTo(.34 * L, u * L); } ctx.moveTo(.50 * L, 0); ctx.lineTo(.64 * L, 0); ctx.stroke();
  for (const [a, b] of [[.22, .24], [-.02, .29], [-.27, .21]]) { const buk = (.075 + .012 * Math.sin(t * 1.3 + a * 9)) * L; ctx.fillStyle = 'rgba(220,255,240,.88)'; ctx.beginPath(); ctx.moveTo(a * L, -b * L); ctx.quadraticCurveTo(a * L + buk * 1.5, -b * L * .4, a * L + buk, -b * L * .1); ctx.lineTo(a * L + buk * .35, b * L * .06); ctx.lineTo(a * L + buk * 1.1, b * L * .22); ctx.quadraticCurveTo(a * L + buk * 1.4, b * L * .6, a * L, b * L); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#0d3a3a'; ctx.lineWidth = L * .018; ctx.beginPath(); ctx.moveTo(a * L, -b * L * 1.05); ctx.lineTo(a * L, b * L * 1.05); ctx.stroke(); }
  ctx.restore();
}

VARLD.lagg('korallhavet', {
  varianter: {
    look: {
      norrsken: { n: 'Korallsken', klass: 'ko-sken', ton: [1.6, .8, 2], fisk: ['en fisk med korallsken', 'fiskar med korallsken'], ikoner: [['stjarna', '#ff5ec4'], ['stjarna', '#3fe9ff'], ['stjarna', '#ffb04a'], ['stjarna', '#7dffb4']], gnistor: ['#ffd1f5', 10],
        fram: (mini, slump) => strö(mini ? 3 : 12, i => `<i class="ko-plankton" style="left:${slump(4, 94)}%;top:${slump(18, 94)}%;--f:${SKEN[i % 4]};--b:${mini ? 3 : slump(3, 6)}px;--x:${slump(-18, 18)}px;--t:${slump(4, 8)}s;animation-delay:${-slump(0, 8)}s"></i>`) },
      kristall: { n: 'Pärlemor', klass: 'ko-parlemor', ton: [1.6, 1.3, 1.6], ikoner: [['egen', PARLA], ['egen', PARLA]], gnistor: ['#fff', 9],
        fram: (mini, slump) => strö(mini ? 2 : 6, i => `<i class="ko-parla" style="left:${(mini ? [6, 86] : [4, 90, 14, 80, 30, 95])[i]}%;top:${(mini ? [70, 12] : [68, 14, 84, 80, 6, 46])[i]}%;--b:${mini ? 7 : [17, 14, 11, 19, 10, 9][i]}px;--t:${slump(2, 3.4)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
      flackig: { n: 'Clownrandig', klass: 'ko-clown', ton: [1.9, 1, .5] },
    },
    orig: {
      frusen: { n: 'Lavafödd', klass: 'ko-lava', mork: true, ikoner: [['stjarna', '#ff6a10'], ['stjarna', '#ffd24a']], fram: () => '<i class="ko-ram"><i class="ko-skorpa"></i></i>',
        bak: (mini, slump) => '<i class="ko-varme"></i>' + strö(mini ? 5 : 15, () => `<i class="ko-gnista" style="left:${slump(3, 95)}%;--b:${mini ? slump(3, 5) : slump(4, 9)}px;--t:${slump(2.4, 5)}s;animation-delay:${-slump(0, 5)}s"></i>`) },
      uraldrig: { n: 'Atlantis', klass: 'ko-atlantis', ikoner: [['egen', UDD], ['egen', PARLA]], bak: (mini, slump) => '<i class="ko-ruin"></i>' + bubblor(mini, slump) },
      spoklik: { n: 'Vrakspöke', klass: 'ko-vrak', mork: true, ikoner: [['stjarna', '#9dffe0']], bak: () => '<i class="ko-dis h"></i><i class="ko-skepp"></i><i class="ko-dis"></i>', fram: () => '<i class="ko-ram"><i class="ko-dis" style="opacity:.6;animation-delay:-4s"></i></i>' },
      stormfodd: { n: 'Tyfonfödd', klass: 'ko-tyfon', mork: true, fisk: ['en tyfonfödd fisk', 'tyfonfödda fiskar'], ikoner: [['blixt'], ['blixt']],
        bak: (mini, slump) => '<i class="ko-oga"></i>' + BLIXT.replace('VX', slump(6, 22)) + (mini ? '' : BLIXT.replace('VX', slump(70, 84)).replace('style="', 'style="animation-delay:-2.4s;')) + '<i class="ko-vag"></i>', fram: () => '<i class="ko-ram"><i class="ko-vag f"></i></i>' },
      kunglig: { n: 'Neptun', klass: 'ko-neptun', mork: true, ikoner: [['egen', UDD], ['egen', PARLA], ['egen', UDD]], fram: () => KRONA, bak: (mini, slump) => '<i class="stralar2"></i><i class="ko-udd"></i>' + bubblor(mini, slump) },
    },
    storlek: { kolossal: { n: 'Valstor', klass: 'ko-val', bak: () => '<i class="ko-val"></i>' } },
  },
  kuster: {
    // Kustområdena (kuster.js). hem = områdena där sorten är tre gånger så vanlig. De med vatten hör till en variant som har bytts ut
    vild: { hem: ['sjograsangen', 'mangroven'] }, mork: { hem: ['blahalet'] }, albino: { hem: ['sandrevlan'] }, silvrig: { hem: ['yttrerevet', 'hajpasset'] }, glittrig: { hem: ['atollen'] }, djuphavs: { hem: ['djuphavsgraven', 'djuphavsbranten'] },
    glodande: { hem: ['mangroven', 'djuphavsbranten'] }, regnbage: { hem: ['koralltorget', 'storabarriaren'] }, manfisk: { hem: ['lagunen'] }, mytisk: { hem: [] },
    // jättehålan, med valar i stället för stora fiskar
    jatte: { namn: 'Valviken', hem: ['oppnahavet', 'hajpasset', 'storabarriaren'],
      ritas(ctx, q, t, K) { for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 3, t, 80, 200, 390), L = [440, 330, 210][i]; val(ctx, x + 16, y + 24, h, L * 1.03, t * .8 + i * 2, 'rgba(0,4,20,.4)'); val(ctx, x, y, h, L, t * .8 + i * 2, ['#4d8db8', '#5a9ac2', '#6aa9cd'][i], '#a9d3e6'); } } },
    // pärlemor som skiftar i rosa, grönt och blått, och musslor som öppnar sig
    kristall: { namn: 'Pärlviken', farg: [.84, .8, .93], hem: ['lagunen', 'atollen'], vatten: `
 float e=KANT(160.,60.);vec2 w=vec2(noise(p*.003+uT*.05),noise(p*.003+7.-uT*.04));float n=noise(p*.0036+w*2.4),b=abs(fract(n*5.+d*.0042-uT*.03)-.5)*2.;
 vec3 c=.5+.5*cos(6.2832*(n*1.0+s*.0006+uT*.02+vec3(.0,.30,.60)));c=mix(c,vec3(1.,.94,.98),.70);
 c=mix(c,vec3(1.),smoothstep(.72,1.,b)*.55);c*=1.-.14*smoothstep(.22,.0,b);
 c+=.20*pow(max(0.,sin((p.x+p.y)*.0042-uT*.9+n*4.)),12.);
 return farg(min(c,1.),smoothstep(-10.,150.,e)*.84)+vec4(1.,1.,1.,.6)*glitter(p+33.,140.,.30,1.3)*.8*smoothstep(0.,60.,e);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .82, n = Math.max(2, Math.round(h / 180));
        for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .3) * h / (n - .3), 110 + 190 * K.slump(i + 40, 5)), R = 40 + 14 * K.slump(i + 40, 6); if (i % 2) mussla(ctx, x, y, R * 1.35, i * 1.3, K.sstep(-.3, .5, Math.sin(t * .5 + i * 1.9)), K); else parla(ctx, x, y, R * .62); }
      } },
    // havsanemoner som vajar, och clownfiskar som bor i dem
    flackig: { namn: 'Clownviken', farg: [.96, .5, .22], hem: ['clownrevet', 'koralltorget'], vatten: `
 float e=KANT(150.,50.);vec2 sv=vec2(sin(uT*.9+p.y*.010+p.x*.004),cos(uT*.7+p.x*.010))*.20;vec3 q=cell(p/54.+sv);float gr=noise(p*.0052+3.);
 vec3 f1=mix(vec3(.94,.30,.10),vec3(.86,.26,.46),smoothstep(.40,.60,gr)),f2=mix(vec3(1.,.72,.34),vec3(1.,.74,.80),smoothstep(.40,.60,gr));
 vec3 c=mix(f1*.55,mix(f1,f2,smoothstep(.40,.14,q.x)),smoothstep(.62,.40,q.x));c=mix(c,vec3(1.,.95,.86),smoothstep(.17,.09,q.x)*.8);
 c*=.90+.22*q.z;
 return farg(min(c,1.),smoothstep(0.,110.,e)*.86);`,
      ritas(ctx, q, t, K) { for (let i = 0; i < 6; i++) { const [x, y, h] = K.simmar(q, i + 71, t, 120, 150, 430), L = 205 - i * 13; K.fisk(ctx, x + 11, y + 16, h, L * 1.1, t * 1.5 + i, 'rgba(60,8,20,.6)'); clown(ctx, x, y, h, L, t * 1.5 + i, K); } } },
    // svart lava med glöd i sprickorna, och bubblor som stiger
    frusen: { namn: 'Lavaviken', farg: [.42, .1, .03], lyser: true, hem: ['vulkanon'], vatten: `
 vec2 w=vec2(noise(p*.005+uT*.02),noise(p*.005+9.-uT*.016))*.5;vec3 q=cell(p/158.+w+vec2(0.,uT*.006));float e=KANT(130.,50.),kc=e+(q.z-.5)*120.,kn=(q.y-q.x)*.5+(noise(p*.028)-.5)*.055;
 float pu=.62+.38*sin(uT*.9+q.z*6.+noise(p*.004)*6.),br=.045+.06*noise(p*.006+uT*.05);
 vec3 c=mix(vec3(.10,.06,.06),vec3(.25,.15,.13),noise(p*.020)*.6+q.z*.4);c*=.82+.5*smoothstep(br,br+.13,kn)*smoothstep(br+.32,br+.10,kn);
 vec3 gl=mix(vec3(1.,.26,.02),vec3(1.,.86,.34),smoothstep(br*.8,.0,kn));float g=smoothstep(br+.02,br-.02,kn);
 c=mix(c,gl*(.80+.30*pu),g)+vec3(.85,.22,.02)*smoothstep(br+.20,br,kn)*(1.-g)*.42*pu;
 return farg(min(c,1.),smoothstep(0.,40.,kc)*.95);`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const p = K.stund(q, i + 600, t, 3 + i % 4 * .5, 80, 450), y = p.y - p.u * 120; K.sken(ctx, p.x + Math.sin(p.u * 7 + i) * 16, y, 44, '255,140,40', .85 * Math.sin(p.u * 3.14)); } ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = '#ffe9d2'; ctx.lineWidth = 5; for (let i = 0; i < 14; i++) { const p = K.stund(q, i + 130, t, 2.6 + i % 4 * .5, 90, 470), r = (8 + 16 * K.slump(p.n, 3)) * (.5 + p.u * .8); ctx.globalAlpha = a * Math.sin(p.u * 3.14) * .7; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.u * 9 + i) * 12, p.y - p.u * 80, r, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = a;
        for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 411, t, 90, 160, 410), L = 170 - i * 14; K.fisk(ctx, x, y, h, L * 1.08, t + i, '#ff8a2c'); K.fisk(ctx, x, y, h, L * .94, t + i, '#2a1412', '#ffd24a'); }
      } },
    // den sjunkna stadens golv av marmor, med omkullvälta pelare
    uraldrig: { namn: 'Atlantisviken', farg: [.36, .74, .72], hem: ['blahalet', 'sandrevlan'], vatten: `
 float e=KANT(110.,30.),ra=floor(d/104.),x=s/104.,fx=abs(fract(x)-.5)*104.,fy=abs(fract(d/104.)-.5)*104.;vec4 r=rnd4(vec2(floor(x),ra+9.),1.);
 float kn=min(52.-fx,52.-fy)-3.5+(noise(p*.035)-.5)*5.,px=1.5/uS,a=smoothstep(-px,px,kn)*step(.13,r.y),ru=mod(floor(x)+ra,2.),D=fx+fy;
 vec3 c=mix(vec3(.80,.95,.90),vec3(.40,.76,.76),ru);c=mix(c,mix(vec3(.90,.68,.24),vec3(.96,.98,.94),ru),smoothstep(26.+px,26.-px,D)*step(9.,D)*.6);c*=.84+.24*noise(p*.020);
 vec2 w=vec2(noise(p*.006+uT*.16),noise(p*.006+5.-uT*.14));vec3 q=cell(p/120.+w*.8);                       // ljusets nät på botten
 vec4 f=farg(vec3(.10,.46,.52),smoothstep(-20.,90.,e)*.70);f=ovanpa(f,farg(c,a*smoothstep(0.,60.,e-20.+(r.w-.5)*70.)*.86));
 return f+vec4(.62,.85,.72,0.)*smoothstep(.13,.02,q.y-q.x)*.26*smoothstep(0.,120.,e);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .78, n = Math.max(1, Math.round(h / 260));
        for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y, v] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 250 + 90 * Math.sin(i * 2.3)); pelare(ctx, x, y, 210 - 50 * K.slump(i + 30, 1), v + (K.slump(i + 30, 2) - .5) * 1.8, i % 2); }
        for (let i = 0; i < 3; i++) { const [x, y, h2] = K.simmar(q, i + 421, t, 110, 150, 430), L = 130 - i * 10; K.fisk(ctx, x + 7, y + 10, h2, L, t * 1.4 + i, 'rgba(4,50,60,.4)'); K.fisk(ctx, x, y, h2, L, t * 1.4 + i, ['#ffd35c', '#ff9c6b', '#fff1b8'][i], '#0c3a44'); }
      } },
    // grönt dis över land och vatten, och ett spökskepp som glider förbi
    spoklik: { namn: 'Vrakdimman', farg: [.26, .56, .5], land: '210.', hem: ['skeppsvraket'], vatten: `
 vec2 w=vec2(fbm(p*.0022+uT*.05),fbm(p*.0022+4.-uT*.04))-.5;
 float n=fbm(p*.0040+w*3.6+vec2(uT*.05,0.)),n2=fbm(p*.0085-w*4.-uT*.03),a=smoothstep(-170.,190.,k+w.x*320.),di=smoothstep(.30,.68,n*.7+n2*.3);
 vec4 f=farg(vec3(.02,.18,.18),a*.72*smoothstep(-20.,60.,ut));
 return ovanpa(f,farg(mix(vec3(.36,.72,.60),vec3(.84,1.,.90),di),a*di*.80));`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 171, t, 70, 170, 420); ctx.globalAlpha = a * Math.max(0, Math.sin(t * .8 + i * 1.7)) * .85; K.sken(ctx, x, y, 150, '20,120,100', .5); K.fisk(ctx, x, y, h, 190 - i * 14, t * .7 + i, 'rgba(232,255,246,.92)', '#0c4a40'); }
        const [x, y, h] = K.simmar(q, 431, t, 48, 210, 360); ctx.globalAlpha = a * (.62 + .30 * Math.sin(t * .5)); K.sken(ctx, x, y, 260, '150,255,220', .5); skepp(ctx, x, y, h, 330, t); ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = K.stund(q, i + 180, t, 4, 60, 480); K.sken(ctx, p.x + Math.sin(t + i) * 40, p.y - p.u * 60, 70, '130,255,205', .8 * Math.sin(p.u * 3.14)); } ctx.globalCompositeOperation = 'source-over';
      } },
    // en stor virvel med vita skumarmar runt ett lugnt öga
    stormfodd: { namn: 'Tyfonviken', farg: [.12, .34, .46], hem: ['oppnahavet', 'yttrerevet'], vatten: `
 float e=KANT(180.,70.),a=smoothstep(-30.,120.,e);vec2 o=p-uM;float R=length(o),an=atan(o.y,o.x),lr=log(R+30.);
 float n=noise(p*.0085+vec2(uT*.3,-uT*.2)),v=an*3.+lr*5.2-uT*1.5,ar=sin(v+n*1.5),vi=smoothstep(560.,200.,R)*smoothstep(34.,78.,R);
 vec3 c=mix(vec3(.03,.20,.32),vec3(.16,.50,.62),smoothstep(.25,.75,n*.6+.2+ar*.22*vi));
 c=mix(c,vec3(.92,.98,1.),smoothstep(.30,.95,ar)*vi*(.40+.60*noise(p*.022+vec2(ar,uT*.6))));
 c=mix(c,vec3(.02,.14,.25),smoothstep(74.,30.,R)*.85);c=mix(c,vec3(.80,.95,1.),smoothstep(12.,.0,abs(R-70.))*.55);
 vec2 r=vec2(p.x*.80+p.y*.60,p.y*.80-p.x*.60);float va=noise(vec2(r.x*.0085-uT*.8,r.y*.0036))+.5*noise(vec2(r.x*.019-uT*1.4,r.y*.0085+3.));
 c=mix(c,vec3(.88,.96,1.),smoothstep(.92,1.16,va)*(1.-vi)*.8);
 c+=vec3(.70,.88,1.)*uB*(.30+.5*exp(-R*.0022));
 return farg(min(c,1.),a*.92);`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; ctx.strokeStyle = '#e6fbff'; ctx.lineCap = 'round'; ctx.lineWidth = 4.500; ctx.globalAlpha = a * .6; ctx.beginPath(); for (let i = 0; i < 22; i++) { const p = K.stund(q, i + 500, t, .5 + i % 5 * .07, 30, 500), y = p.y - (1 - p.u) * 170, x = p.x + (1 - p.u) * 150; ctx.moveTo(x, y); ctx.lineTo(x + 48, y - 54); } ctx.stroke(); ctx.globalAlpha = a; K.norden.stormfodd(ctx, q, t);
      } },
    // havskungens fjäll med guldkant, och treuddar av guld
    kunglig: { namn: 'Neptunviken', farg: [.03, .42, .52], hem: [], vatten: `
 float e=KANT(70.,0.),px=1.5/uS;vec2 g=vec2(s/104.,d/62.);float ra=floor(g.y),fy=g.y-ra,x1=fract(g.x+.5*mod(ra,2.))-.5,L=length(vec2(x1,fy*.60));if(L>.50){ra+=1.;x1=fract(g.x+.5*mod(ra,2.))-.5;fy-=1.;L=length(vec2(x1,fy*.60));}
 vec4 r=rnd4(vec2(floor(g.x+.5*mod(ra,2.)),ra),1.);
 float gl=.6+.5*pow(max(0.,sin((p.x+p.y*.6)*.006-uT*1.2)),6.);vec3 gu=mix(vec3(.90,.62,.12),vec3(1.,.92,.52),gl-.3);
 vec3 c=mix(vec3(.02,.34,.48),vec3(.08,.66,.66),r.x*.6+.4*smoothstep(.5,.0,L));c=mix(c,vec3(.03,.20,.44),smoothstep(.12*uQ.z,.9*uQ.z,d)*.45);c+=.22*pow(max(0.,sin(s*.0052-uT*1.0+d*.004+r.y)),10.);
 c*=1.-.40*smoothstep(.30,.46,L);c=mix(c,gu,smoothstep(.435,.455,L)*smoothstep(.505,.485,L)*.85);
 float ka=smoothstep(4.,4.+px*2.,e)*smoothstep(52.,52.-px*2.,e),pa=length(vec2((fract(s/58.)-.5)*58.,e-28.));
 c=mix(c,gu,ka);c=mix(c,mix(vec3(.80,.74,.86),vec3(1.),smoothstep(12.,3.,pa)),smoothstep(14.,14.-px*2.,pa)*ka);c*=1.-.40*smoothstep(52.,56.,e)*smoothstep(90.,56.,e);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.93);`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 300));
        for (let i = -n; i <= n; i++) {
          if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 275 + 60 * Math.sin(i * 2.1)), g = Math.sin(t * 1.4 + i * 1.3); K.sken(ctx, x, y, 220, '215,255,235', .5); ctx.save(); ctx.translate(x, y + g * 9); ctx.rotate(.5 + g * .08);
          const form = (b, f, dx = 0) => { ctx.strokeStyle = ctx.fillStyle = f; ctx.lineWidth = b; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(dx, 118); ctx.lineTo(dx, -84); ctx.moveTo(-46 + dx, -70); ctx.lineTo(-46 + dx, -46); ctx.quadraticCurveTo(-44 + dx, -4, dx, -4); ctx.quadraticCurveTo(44 + dx, -4, 46 + dx, -46); ctx.lineTo(46 + dx, -70); ctx.stroke(); for (const [a, l] of [[-46, 0], [0, -22], [46, 0]]) { ctx.beginPath(); ctx.moveTo(a + dx, -112 + l); ctx.lineTo(a - 17 + dx, -70 + l); ctx.lineTo(a + 17 + dx, -70 + l); ctx.closePath(); ctx.lineWidth = b * .5; ctx.stroke(); ctx.fill(); } };
          ctx.save(); ctx.translate(12, 8); form(24, 'rgba(0,20,44,.5)'); ctx.restore(); form(25, '#7d4e00'); form(14, '#f7c640'); ctx.strokeStyle = '#fff2b4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-3, 114); ctx.lineTo(-3, -80); ctx.stroke(); ctx.fillStyle = '#18b8b0'; ctx.beginPath(); ctx.arc(0, -2, 13, 0, 6.3); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#7d4e00'; ctx.stroke();
          ctx.fillStyle = '#fff'; K.stjarna(ctx, 0, -92, 46 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5); ctx.restore();
        }
      } },
  },
});
})();
