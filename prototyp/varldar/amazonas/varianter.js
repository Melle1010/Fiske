// Amazonas egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const BLIXT = '<svg class="am-blixt" style="left:VX%" viewBox="0 0 40 100"><path d="M24 0 L6 52 H20 L10 100 L36 40 H22 L32 0Z" fill="#d9fff6"/></svg>';
const SOL = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 80' class='am-sol' aria-hidden='true'><path d='M33 52.6L9 54.6L9 57.4L33 59.4Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='9' cy='56' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M34.1 48.2L18 47L17.5 49.8L32.8 54.8Z' fill='#1fb5a8' stroke='#8a5206' stroke-width='1'/><path d='M36.1 44.1L13.1 36.7L12 39.3L33.4 50.3Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='12.6' cy='38' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M38.8 40.4L24.4 33.2L22.8 35.5L35 46Z' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M42.1 37.3L23.8 21.8L21.8 23.8L37.3 42.1Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='22.8' cy='22.8' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M46 35L35.5 22.8L33.2 24.4L40.4 38.8Z' fill='#e8502e' stroke='#8a5206' stroke-width='1'/><path d='M50.3 33.4L39.3 12L36.7 13.1L44.1 36.1Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='38' cy='12.6' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M54.8 32.8L49.8 17.5L47 18L48.2 34.1Z' fill='#1fb5a8' stroke='#8a5206' stroke-width='1'/><path d='M59.4 33L57.4 9L54.6 9L52.6 33Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='56' cy='9' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M63.8 34.1L65 18L62.2 17.5L57.2 32.8Z' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M67.9 36.1L75.3 13.1L72.7 12L61.7 33.4Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='74' cy='12.6' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M71.6 38.8L78.8 24.4L76.5 22.8L66 35Z' fill='#e8502e' stroke='#8a5206' stroke-width='1'/><path d='M74.7 42.1L90.2 23.8L88.2 21.8L69.9 37.3Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='89.2' cy='22.8' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M77 46L89.2 35.5L87.6 33.2L73.2 40.4Z' fill='#1fb5a8' stroke='#8a5206' stroke-width='1'/><path d='M78.6 50.3L100 39.3L98.9 36.7L75.9 44.1Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='99.4' cy='38' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M79.2 54.8L94.5 49.8L94 47L77.9 48.2Z' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><path d='M79 59.4L103 57.4L103 54.6L79 52.6Z' fill='#f7c948' stroke='#8a5206' stroke-width='1'/><circle cx='103' cy='56' r='3.6' fill='#ffe27a' stroke='#8a5206' stroke-width='1'/><circle cx='56' cy='54' r='23' fill='#f7c948' stroke='#8a5206' stroke-width='2'/><circle cx='56' cy='54' r='18' fill='#ffdf6b'/><path d='M44 50q5-5 9 0M59 50q4-5 9 0' fill='none' stroke='#6b3d00' stroke-width='3' stroke-linecap='round'/><path d='M56 50v8l-4 2h8' fill='none' stroke='#a86a0b' stroke-width='2'/><path d='M47 63h18' stroke='#6b3d00' stroke-width='4' stroke-linecap='round'/><path d='M50 63h12' stroke='#1fb5a8' stroke-width='1.6'/><circle cx='34' cy='58' r='5' fill='#1fb5a8' stroke='#8a5206' stroke-width='1.4'/><circle cx='78' cy='58' r='5' fill='#1fb5a8' stroke='#8a5206' stroke-width='1.4'/></svg>`;
const SMARAGD = `<svg viewBox='0 0 36 40'><path d='M10 2h16l8 9v18l-8 9H10l-8-9V11z' fill='#18b56e' stroke='#fff' stroke-width='2' stroke-linejoin='round'/><path d='M13 10h10l4 4v12l-4 4H13l-4-4V14z' fill='#7df0b8'/><path d='M10 2l3 8M26 2l-3 8M34 11l-7 3M2 11l7 3M2 29l7-3M34 29l-7-3M10 38l3-8M26 38l-3-8' stroke='#0a6b42' stroke-width='1.4'/></svg>`;
const FJARIL = '<svg viewBox="0 0 100 76"><g id="v"><path d="M49 34C40 8 14-2 4 8c-6 8 4 32 24 35-14 1-20 14-14 24 7 9 26 4 35-20z" fill="#07123f" stroke="#fff" stroke-width="2"/><path d="M46 34C38 14 18 5 9 11c-4 7 6 24 25 28zM46 45c-9-1-24 3-27 11-1 8 14 9 27-11z" fill="#2aa7ff"/></g><use href="#v" transform="matrix(-1 0 0 1 100 0)"/></svg>';
const LOV = '<svg viewBox="0 0 40 40"><path d="M4 36C4 12 18 4 37 3c0 20-9 33-29 31z" fill="#57b83c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M6 35L30 10" stroke="#2f7f27" stroke-width="2.4" stroke-linecap="round"/></svg>';

// ritas i vattnet i kustområdena (kuster.js)
// en anakonda som slingrar sig fram längs stranden
function orm(ctx, q, i, t, K) {
  const h = K.halva(q) * .72, N = 26, a = t * .16 * (i ? -1 : 1) + i * 2.4, P = []; for (let k = 0; k < N; k++) { const u = Math.sin(a - (i ? -1 : 1) * k * .030), v = a * 9 - k * .42; P.push(K.punkt(q.S, q.c + u * h, 250 + i * 95 + Math.sin(v) * 42 + 30 * Math.sin(a * 2.1))); }
  const b = k => (k < 2 ? 21 : 27) * Math.min(1, (N - k) / 15) * (k === 1 ? .8 : 1), rand = (dx, dy, m, f) => { ctx.strokeStyle = f; ctx.lineCap = 'round'; for (let k = 1; k < N; k++) { ctx.lineWidth = 2 * b(k) * m; ctx.beginPath(); ctx.moveTo(P[k - 1][0] + dx, P[k - 1][1] + dy); ctx.lineTo(P[k][0] + dx, P[k][1] + dy); ctx.stroke(); } };
  rand(12, 18, 1.05, 'rgba(0,10,20,.16)'); rand(0, 0, 1, '#5d7a2e'); rand(0, 0, .62, '#7c9a3c'); ctx.fillStyle = '#24330f'; for (let k = 3; k < N - 1; k++) { ctx.beginPath(); ctx.ellipse(P[k][0], P[k][1], b(k) * .52, b(k) * .36, Math.atan2(P[k - 1][1] - P[k][1], P[k - 1][0] - P[k][0]), 0, 6.3); ctx.fill(); }
  const [x, y] = P[0], v = Math.atan2(y - P[1][1], x - P[1][0]); ctx.save(); ctx.translate(x, y); ctx.rotate(v); ctx.fillStyle = '#6b8a34'; ctx.beginPath(); ctx.ellipse(12, 0, 42, 27, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(24, -14, 6, 0, 6.3); ctx.arc(24, 14, 6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#10180a'; ctx.beginPath(); ctx.arc(25, -14, 3, 0, 6.3); ctx.arc(25, 14, 3, 0, 6.3); ctx.fill(); ctx.restore();
}
// en slipad smaragd sedd uppifrån
function smaragd(ctx, x, y, R, v, blank, K) {
  const H = [[-.62, -1], [.62, -1], [1, -.62], [1, .62], [.62, 1], [-.62, 1], [-1, .62], [-1, -.62]], F = ['#5fe6a4', '#2fbf7c', '#138a54', '#0a6a3f', '#0b7547', '#189a5e', '#3fd08d', '#8af5c3'], form = m => { ctx.beginPath(); for (const [a, b] of H) ctx.lineTo(a * R * .74 * m, b * R * m); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.save(); ctx.translate(8, 12); ctx.rotate(v); form(1.03); ctx.fillStyle = 'rgba(0,30,18,.45)'; ctx.fill(); ctx.restore(); ctx.rotate(v);
  H.forEach(([a, b], i) => { const [c, d] = H[(i + 1) % 8], X = R * .74; ctx.beginPath(); ctx.moveTo(a * X, b * R); ctx.lineTo(c * X, d * R); ctx.lineTo(c * X * .56, d * R * .56); ctx.lineTo(a * X * .56, b * R * .56); ctx.closePath(); ctx.fillStyle = F[i]; ctx.fill(); }); form(.57); ctx.fillStyle = '#25b877'; ctx.fill(); ctx.fillStyle = 'rgba(214,255,234,.55)'; ctx.beginPath(); ctx.moveTo(-.34 * R, -.5 * R); ctx.lineTo(.02 * R, -.5 * R); ctx.lineTo(-.30 * R, .34 * R); ctx.lineTo(-.40 * R, .30 * R); ctx.closePath(); ctx.fill(); ctx.rotate(-v);
  if (blank > .05) { ctx.fillStyle = '#fff'; K.stjarna(ctx, -R * .3, -R * .4, 60 * blank); } ctx.restore();
}
const fjader = (ctx, x, y, L, v, farg) => { ctx.save(); ctx.translate(x, y); ctx.rotate(v); ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-L * .2, -L * .42, L, 0); ctx.quadraticCurveTo(-L * .2, L * .42, -L, 0); ctx.fillStyle = farg; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3.500; ctx.beginPath(); ctx.moveTo(-L * 1.3, 0); ctx.lineTo(L * .8, 0); ctx.stroke(); ctx.restore(); };
// en ara uppifrån, i = vilken färg (null = bara skuggan)
function ara(ctx, x, y, h, L, t, i) {
  const s = i === null, slag = .62 + .38 * Math.sin(t * 5), F = s ? Array(4).fill('rgba(0,20,30,.28)') : i ? ['#1573e8', '#ffc21f', '#0c4fb0', '#ffe27a'] : ['#e3261a', '#ffc21f', '#1573e8', '#ff6a4a']; ctx.save(); ctx.translate(x, y); ctx.rotate(h);
  ctx.fillStyle = F[2]; ctx.beginPath(); ctx.moveTo(-.10 * L, -.05 * L); ctx.lineTo(-.92 * L, -.015 * L); ctx.lineTo(-.92 * L, .015 * L); ctx.lineTo(-.10 * L, .05 * L); ctx.fill();
  for (const m of [-1, 1]) { ctx.save(); ctx.scale(1, m * slag); for (const [r, f] of [[1, F[2]], [.80, F[1]], [.60, F[0]]]) { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(.16 * L, 0); ctx.quadraticCurveTo(.24 * L, -.42 * L * r, -.02 * L, -.72 * L * r); ctx.quadraticCurveTo(-.20 * L * r, -.40 * L * r, -.14 * L, 0); ctx.fill(); } ctx.restore(); }
  ctx.fillStyle = F[0]; ctx.beginPath(); ctx.ellipse(.06 * L, 0, .25 * L, .085 * L, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.arc(.30 * L, 0, .075 * L, 0, 6.3); ctx.fill(); if (!s) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(.335 * L, 0, .052 * L, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a2320'; ctx.beginPath(); ctx.moveTo(.35 * L, -.04 * L); ctx.lineTo(.44 * L, 0); ctx.lineTo(.35 * L, .04 * L); ctx.fill(); } ctx.restore();
}
const blomma = (ctx, x, y, R, v, oppen, farg) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(0,30,14,.35)'; ctx.beginPath(); ctx.arc(6, 9, R * .9, 0, 6.3); ctx.fill(); ctx.rotate(v); for (const [m, f] of [[1, farg], [.62, '#ffd3ea']]) { ctx.fillStyle = f; for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3 + (m < 1 ? .09 : 0)); ctx.beginPath(); ctx.ellipse(0, -R * .56 * m * oppen, R * .27 * m, R * .52 * m * oppen, 0, 0, 6.3); ctx.fill(); } } ctx.fillStyle = '#ffd23c'; ctx.beginPath(); ctx.arc(0, 0, R * .2, 0, 6.3); ctx.fill(); ctx.restore(); };

VARLD.lagg('amazonas', {
  varianter: {
    look: {
      norrsken: { n: 'Fjärilsvinge', klass: 'am-fjaril', ton: [.7, 1.2, 2.2], fisk: ['en fisk med fjärilsvinge', 'fiskar med fjärilsvinge'], ikoner: [['egen', FJARIL], ['stjarna', '#7fe6ff'], ['egen', FJARIL]], gnistor: ['#c4f4ff', 14],
        fram: (mini, slump) => strö(mini ? 2 : 6, i => `<i class="am-fj" style="left:${(mini ? [6, 74] : [2, 82, 20, 66, 44, 90])[i] + slump(-3, 3)}%;top:${(mini ? [2, 60] : [8, 66, 74, 4, 82, 24])[i]}%;--b:${mini ? 20 : slump(26, 44)}px;--x:${slump(-26, 26)}px;--t:${slump(5, 8)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
      kristall: { n: 'Smaragd', klass: 'am-smaragd', ton: [.5, 1.7, 1], ikoner: [['egen', SMARAGD], ['egen', SMARAGD]], gnistor: ['#d6ffe9', 8] },
      flackig: { n: 'Jaguarfläckig', klass: 'am-jaguar', ton: [1.7, 1.15, .5] },
      regnbage: { n: 'Papegoja', klass: 'am-papegoja', ton: [1.6, 1, .8], fisk: ['en papegojfärgad fisk', 'papegojfärgade fiskar'], ikoner: [['stjarna', '#f0301c'], ['stjarna', '#ffd21f'], ['stjarna', '#1486f5'], ['stjarna', '#12b56a']], gnistor: ['#fff', 5],
        fram: (mini, slump) => strö(mini ? 2 : 5, i => `<i class="am-dun ${'rbg'[i % 3]}" style="left:${(mini ? [12, 78] : [6, 88, 30, 70, 50])[i]}%;--b:${mini ? 5 : slump(8, 12)}px;--t:${slump(6, 9)}s;animation-delay:${-slump(0, 9)}s"></i>`) },
    },
    orig: {
      frusen: { n: 'Lianklädd', klass: 'am-lian', ikoner: [['egen', LOV], ['egen', LOV]], bak: () => '<i class="am-hang"></i><i class="am-lovram"></i>', fram: () => '<i class="am-ranka"></i>' },
      uraldrig: { n: 'Inka', klass: 'am-inka', ikoner: [['egen', SOL.replace(/ class='[^']*'/, '')]], bak: () => '<i class="am-solsten"></i><i class="am-glod"></i>' },
      stormfodd: { n: 'Skyfallsfödd', klass: 'am-skyfall', mork: true, fisk: ['en skyfallsfödd fisk', 'skyfallsfödda fiskar'], ikoner: [['blixt'], ['egen', LOV]],
        bak: (mini, slump) => '<i class="am-moln" style="left:4%"></i><i class="am-moln" style="left:56%;animation-delay:-3s"></i>' + BLIXT.replace('VX', slump(8, 26)) + (mini ? '' : BLIXT.replace('VX', slump(66, 80)).replace('style="', 'style="animation-delay:-2.1s;')) + strö(mini ? 3 : 8, () => `<i class="am-stank" style="left:${slump(2, 92)}%;--t:${slump(.7, 1.3)}s;animation-delay:${-slump(0, 1)}s"></i>`),
        fram: () => '<i class="am-regnfram"></i>' },
      kunglig: { n: 'Eldorado', klass: 'am-eldorado', mork: true, ikoner: [['egen', SOL.replace(/ class='[^']*'/, '')], ['mynt'], ['mynt']], fram: () => SOL,
        bak: (mini, slump) => '<i class="stralar2"></i><i class="am-pyramid"></i>' + strö(mini ? 6 : 14, () => `<i class="am-stoft" style="left:${slump(3, 96)}%;--b:${slump(2, 5)}px;--x:${slump(-20, 20)}px;--t:${slump(3, 6)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
    },
    storlek: { kolossal: { n: 'Anakondastor', klass: 'am-anakonda', bak: () => '<i class="am-orm"></i>' } },
  },
  kuster: {
    // Kustområdena (kuster.js). hem = områdena där sorten är tre gånger så vanlig. De med vatten hör till en variant som har bytts ut
    vild: { hem: ['skogen', 'lillalagunen'] }, mork: { hem: ['svartafloden'] }, albino: { hem: ['vitafloden'] }, silvrig: { hem: ['flodmotet', 'forsarna'] }, glittrig: { hem: ['lillalagunen'] }, djuphavs: { hem: ['atlantkusten'] },
    glodande: { hem: ['svartafloden'] }, spoklik: { hem: ['svartafloden', 'pirayasjon'] }, manfisk: { hem: ['nackrossjon'] }, mytisk: { hem: [] },
    // jättehålan, med anakondor i stället för stora fiskar
    jatte: { namn: 'Anakondaviken', hem: ['flodmotet', 'atlantkusten'],
      ritas(ctx, q, t, K) { for (let i = 0; i < 2; i++) orm(ctx, q, i, t, K); } },
    // slipade smaragder på botten
    kristall: { namn: 'Smaragdviken', farg: [.08, .62, .38], hem: ['andersjon', 'forsarna'], vatten: `
 vec3 q=cell(p/150.);float kc=uQ.z*.96-length(vec2(max(sdf(cM*150.),0.),max(abs(s-uQ.x)-uQ.y,0.)))+(q.z-.5)*180.;if(kc<0.)return vec4(0.);
 vec2 dd=p/150.-cM;float an=atan(dd.y,dd.x)+q.z*6.28,n=6.,fa=floor(an*n/6.2832),lj=.5+.5*sin(fa*2.1+q.z*20.),kn=q.y-q.x,bo=smoothstep(.40,.44,kn);
 vec3 c=mix(vec3(.0,.26,.14),vec3(.10,.70,.42),lj);c=mix(c,vec3(.16,.80,.50)+.16*sin(q.z*30.),bo*.8);      // det flata bordet i mitten
 c=mix(c,vec3(.72,1.,.86),smoothstep(.07,.02,abs(kn-.41))*.45+smoothstep(.09,.03,kn)*.45);
 float bl=pow(max(0.,sin((p.x+p.y)*.0042-uT*.9+q.z*2.)),16.);c+=vec3(.55,.8,.62)*bl*.7;
 return farg(min(c,1.),smoothstep(0.,.02,kn)*.74*smoothstep(0.,60.,kc));`,
      ritas(ctx, q, t, K) {
        const h = K.halva(q) * .8, n = Math.max(2, Math.round(h / 190));
        for (let i = -n; i <= n; i++) { if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .3) * h / (n - .3), 130 + 150 * K.slump(i + 40, 5)); smaragd(ctx, x, y, 58 + 26 * K.slump(i + 40, 6), i * .7, Math.max(0, Math.sin(t * 1.3 + i * 2.1)) ** 9, K); }
      } },
    // guldgult vatten med jaguarens rosetter
    flackig: { namn: 'Jaguarviken', farg: [.88, .6, .2], hem: ['flodbyn', 'skogen'], vatten: `
 float e=KANT(170.,60.);vec2 w=vec2(noise(p*.004+uT*.05),noise(p*.004+9.-uT*.04))*.5,g=p/136.+w;vec3 q=cell(g);vec2 o=g-cM;float an=atan(o.y,o.x),R=length(o),r=.25+.08*q.z+.035*sin(an*3.+q.z*20.);
 vec3 c=mix(vec3(1.,.74,.20),vec3(1.,.56,.06),noise(p*.007));c*=.92+.16*noise(p*.03);
 c=mix(c,vec3(.80,.44,.10),smoothstep(r+.02,r-.05,R)*.75);
 float ri=smoothstep(.060,.035,abs(R-r))*smoothstep(-.75,-.45,sin(an*2.+q.z*40.)+.55*sin(an*3.-q.z*17.)),pr=smoothstep(.055,.03,R)*step(.4,q.z);
 c=mix(c,vec3(.16,.08,.03),max(ri,pr));
 return farg(c,smoothstep(0.,120.,e)*.97);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 71, t, 110, 170, 420), L = 190 - i * 14; K.fisk(ctx, x + 8, y + 12, h, L, t + i, 'rgba(60,30,8,.4)'); K.fisk(ctx, x, y, h, L, t + i, '#ffd98a', '#1c0f04'); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.strokeStyle = '#2b1606'; ctx.lineWidth = L * .022; for (const [a, b, r] of [[.24, -.05, .040], [.12, .06, .045], [.02, -.06, .042], [-.09, .035, .036], [-.18, -.02, .026]]) for (const v of [0, 2.2, 4.3]) { ctx.beginPath(); ctx.arc(a * L, b * L, r * L, v, v + 1.5); ctx.stroke(); } ctx.restore(); }
      } },
    // fjädrar i rader från rött till blått, och aror som flyger över
    regnbage: { namn: 'Papegojviken', farg: [.9, .42, .16], hem: ['flodbyn', 'deltat'], vatten: `
 float e=KANT(150.,50.);vec2 g=vec2(s/80.,d/54.);float ra=floor(g.y),fy=g.y-ra,x1=fract(g.x+.5*mod(ra,2.))-.5,L=length(vec2(x1*1.05,fy*.62));
 if(L>.52){ra+=1.;x1=fract(g.x+.5*mod(ra,2.))-.5;fy-=1.;L=length(vec2(x1*1.05,fy*.62));}
 float h=clamp((ra*54.+(noise(vec2(floor(g.x+.5*mod(ra,2.))*.7,ra)+3.)-.5)*90.)/(uQ.z*.95),0.,1.);
 vec3 c=h<.34?mix(vec3(.90,.10,.06),vec3(1.,.42,.05),h/.34):h<.55?mix(vec3(1.,.42,.05),vec3(1.,.82,.12),(h-.34)/.21):h<.72?mix(vec3(1.,.82,.12),vec3(.12,.70,.34),(h-.55)/.17):mix(vec3(.12,.70,.34),vec3(.06,.36,.92),(h-.72)/.28);
 c*=1.-.42*smoothstep(.30,.52,L);c=mix(c,min(c*1.5+.12,1.),smoothstep(.05,.02,abs(x1))*.5);                 // fjäderns skaft är ljusare
 c+=.22*pow(max(0.,sin(s*.0052-uT*1.0+d*.004)),10.);
 return farg(min(c,1.),smoothstep(-10.,80.,e)*.84);`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; for (let i = 0; i < 8; i++) { const p = K.stund(q, i + 110, t, 7 + i % 3, 60, 460), v = p.n + Math.sin(p.u * 6) * .7; ctx.globalAlpha = a * Math.min(1, Math.sin(p.u * 3.14) * 2.4); fjader(ctx, p.x + Math.sin(p.u * 6 + i) * 34, p.y + p.u * 50, 46, v, ['#e3261a', '#1573e8', '#ffc21f', '#14a85a'][i % 4]); }
        ctx.globalAlpha = a; for (let i = 0; i < 2; i++) { const [x, y, h] = K.simmar(q, i + 440, t, 190, 140, 430); ara(ctx, x + 22, y + 60, h, 150, t * 1.5 + i * 2, null); ara(ctx, x, y, h, 150, t * 1.5 + i * 2, i); }
      } },
    // lianer med blad och blommor växer ut över vattnet
    frusen: { namn: 'Lianviken', farg: [.2, .5, .22], hem: ['skogen', 'nackrossjon'], vatten: `
 float e=KANT(130.,40.),a=smoothstep(-10.,120.,e);
 vec4 f=farg(mix(vec3(.05,.30,.20),vec3(.16,.50,.28),noise(p*.007+uT*.05)),a*.72);
 for(int j=0;j<4;j++){float J=float(j),m=uQ.z*(.10+.215*J)+sin(s*.0068+J*2.1+uT*.12)*52.+sin(s*.017-J*1.3)*20.,y=d-m,B=58.;
  float i=floor(s/B),x=(fract(s/B)-.5)*B,sida=mod(i+J,2.)*2.-1.;vec4 r=rnd4(vec2(i,J*7.+2.),1.);
  vec2 o=vec2(x,y-sida*25.);o=mat2(.82,-.57*sida,.57*sida,.82)*o;float bl=length(o*vec2(.036,.075)),sm=smoothstep(-10.,40.,k)*step(.12,r.x);
  float sk=smoothstep(9.,5.,abs(y));
  f=ovanpa(f*(1.-.28*max(smoothstep(1.5,.8,bl)*sm,smoothstep(22.,6.,abs(y)))*a),farg(vec3(.30,.30,.12),sk*.95*smoothstep(-10.,40.,k)));
  vec3 c=mix(vec3(.12,.46,.14),vec3(.42,.76,.22),r.y);c*=.80+.35*smoothstep(-.2,.6,o.y*.05);c=mix(c,vec3(.72,.92,.46),smoothstep(3.4,1.4,abs(o.y))*.5);
  f=ovanpa(f,farg(c,smoothstep(1.06,.92,bl)*sm*.96));}
 return f;`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 11, t, 100, 170, 420), L = 130 - i * 9; K.fisk(ctx, x, y, h, L, t * 1.3 + i, ['#ffd36b', '#8be0c4', '#ffb08a'][i], '#143018'); }
        const h = K.halva(q) * .86; for (let i = 0; i < 9; i++) { const s = q.c + (i / 8 * 2 - 1) * h, [x, y] = K.punkt(q.S, s, 60 + 330 * K.slump(i, 41) * (1 - .3 * ((s - q.c) / h) ** 2)); blomma(ctx, x, y, 34 + 14 * K.slump(i, 42), i + Math.sin(t * .5 + i) * .12, .82 + .18 * Math.sin(t * .8 + i * 1.7), i % 3 ? '#ff7ac0' : '#fff2f7'); }
      } },
    // skyfall: tusen droppar slår i vattnet, och en turkos blixt då och då
    stormfodd: { namn: 'Skyfallsviken', farg: [.1, .36, .36], hem: ['flodmotet', 'deltat'], vatten: `
 float e=KANT(180.,70.),a=smoothstep(-30.,120.,e),n=fbm(p*.0046+vec2(uT*.10,-uT*.06));
 vec3 c=mix(vec3(.03,.20,.22),vec3(.16,.46,.44),smoothstep(.28,.70,n));
 for(int j=0;j<3;j++){float J=float(j);vec2 g=p/(86.-J*14.)+J*3.7,i=floor(g);vec4 z=rnd4(i+J*31.,1.);float tt=fract(uT*(1.05+.25*J)+z.z),L=length(g-i-.32-.36*z.xy);
  c+=vec3(.72,.95,.90)*(smoothstep(.060,.0,abs(L-tt*.32))*(1.-tt)*.75+smoothstep(.07,.02,L)*smoothstep(.16,.0,tt))*step(z.w,.86);}
 c+=vec3(.55,1.,.92)*uB*(.30+.5*exp(-length(p-uM)*.0022));
 return farg(min(c,1.),a*.90);`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; ctx.strokeStyle = '#dcfff8'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.globalAlpha = a * .75; ctx.beginPath(); for (let i = 0; i < 34; i++) { const p = K.stund(q, i + 500, t, .55 + i % 5 * .07, 30, 500), y = p.y - (1 - p.u) * 210, x = p.x + (1 - p.u) * 58; ctx.moveTo(x, y); ctx.lineTo(x + 17, y - 62); } ctx.stroke(); ctx.globalAlpha = a; K.norden.stormfodd(ctx, q, t);
      } },
    // guldmönster på djupgrönt vatten och en kant av guld
    kunglig: { namn: 'Eldoradoviken', farg: [.36, .4, .1], hem: [], vatten: `
 float e=KANT(70.,0.),px=1.5/uS;vec2 g=p/196.;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5),st=floor(f*12.);float m=st.x+st.y;
 vec3 c=mix(vec3(.02,.22,.15),vec3(.07,.42,.28),.5+.5*sin(s*.010+noise(p*.006)*5.+uT*.4));c*=.86+.28*noise(p*.022);
 float gl=.6+.5*pow(max(0.,sin((p.x+p.y*.6)*.006-uT*1.2)),6.);vec3 gu=mix(vec3(.88,.58,.10),vec3(1.,.90,.46),gl-.3);
 float ma=(m==5.?1.:0.)+(m<2.?1.:0.);c=mix(c,gu,ma*.88);
 float ka=smoothstep(4.,4.+px*2.,e)*smoothstep(54.,54.-px*2.,e),tr=step(.5,fract(s/44.))*step(18.,e)*step(e,40.);
 c=mix(c,gu*(1.-.48*tr),ka);c*=1.-.40*smoothstep(54.,58.,e)*smoothstep(92.,58.,e);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.93);`,
      ritas(ctx, q, t, K) {                            // solgudar av guld som guppar
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 300));
        for (let i = -n; i <= n; i++) {
          if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 275 + 60 * Math.sin(i * 2.1)), g = Math.sin(t * 1.4 + i * 1.3); K.sken(ctx, x, y, 220, '255,220,90', .5); ctx.save(); ctx.translate(x, y + g * 9); ctx.rotate(g * .06); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#8a5a08';
          const stralar = () => { ctx.beginPath(); for (let k = 0; k < 24; k++) { const v = k * Math.PI / 12, l = k % 2 ? 66 : k % 4 ? 84 : 100; ctx.lineTo(Math.sin(v) * l, -Math.cos(v) * l); } ctx.closePath(); };
          ctx.save(); ctx.translate(8, 12); stralar(); ctx.fillStyle = 'rgba(0,30,18,.55)'; ctx.fill(); ctx.restore(); stralar(); ctx.fillStyle = '#eeb32c'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 56, 0, 6.3); ctx.fillStyle = '#ffd95c'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7a4a04'; for (const x2 of [-21, 21]) ctx.fillRect(x2 - 11, -17, 22, 10); ctx.fillRect(-5, -10, 10, 22); ctx.fillRect(-20, 20, 40, 9); ctx.fillStyle = '#12a08c'; for (const x2 of [-38, 38]) { ctx.beginPath(); ctx.arc(x2, 12, 8, 0, 6.3); ctx.fill(); }
          ctx.fillStyle = '#fff'; K.stjarna(ctx, -26, -30, 44 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5); ctx.restore();
        }
      } },
    // inkafolkets runda terrasser fortsätter ner i vattnet
    uraldrig: { namn: 'Inkaviken', farg: [.56, .5, .28], hem: ['andersjon'], vatten: `
 float e=min(KANT(120.,30.),ut*1.1-14.),dj=clamp(e/88.,0.,4.99),st=floor(dj),fr=fract(dj),b=s/54.+st*.37;
 vec3 g=mix(vec3(.40,.62,.24),vec3(.56,.74,.32),noise(p*.02));
 vec3 m=mix(vec3(.80,.54,.32),vec3(.94,.72,.46),rnd4(vec2(floor(b),st),1.).x);m*=.70+.30*smoothstep(.02,.10,abs(fract(b)-.5)*-1.+.5);m*=.80+.34*smoothstep(.0,.20,fr);
 vec3 c=mix(m,g,smoothstep(.36,.39,fr));c*=1.-.42*smoothstep(.56,.37,fr)*step(.37,fr);                      // murens skugga på gräset nedanför
 c=mix(c,vec3(.10,.42,.44),st*.15);
 return farg(c,smoothstep(-6.,24.,e)*.92);`,
      ritas(ctx, q, t, K) {                            // solstenar som glöder, i en rad längs stranden
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 250));
        for (let i = -n; i <= n; i++) {
          if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 270 + 70 * Math.sin(i * 2.3)), gl = .55 + .45 * Math.sin(t * 1.5 - i * .9), R = 84; ctx.save(); ctx.translate(x, y); ctx.rotate(t * .05 + i);
          const ring = (r, f) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fillStyle = f; ctx.fill(); }; ctx.save(); ctx.rotate(-t * .05 - i); ctx.translate(9, 13); ring(R * 1.03, 'rgba(40,18,4,.5)'); ctx.restore();
          ring(R, '#b5532a'); ring(R * .84, '#eec27c'); ctx.fillStyle = '#1f8f86'; for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-13, -R * .56); ctx.lineTo(0, -R * .80); ctx.lineTo(13, -R * .56); ctx.fill(); } ring(R * .50, '#b5532a');
          if (K.morker()) ring(R * 1.02, `rgba(8,14,58,${.5 * K.morker()})`);      // bara solen lyser på natten
          ctx.globalCompositeOperation = 'lighter'; K.sken(ctx, 0, 0, R * 1.3, '255,160,40', .7 * gl); ctx.globalCompositeOperation = 'source-over'; ring(R * .30, `rgba(255,216,96,${.6 + .4 * gl})`); ring(R * .17, `rgba(255,250,215,${.5 + .5 * gl})`); ctx.restore();
        }
      } },
  },
});
})();
