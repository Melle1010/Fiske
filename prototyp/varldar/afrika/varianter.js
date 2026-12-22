// Afrikas egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const NEMES = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 100' class='af-nemes' aria-hidden='true'><path d='M22 78Q8 60 14 38 20 8 56 4q36 4 42 34 6 22-8 40l-12-4q6-20 2-34-10-12-24-12t-24 12q-4 14 2 34z' fill='#f7c948' stroke='#6b4300' stroke-width='2'/><path d='M17 60l13-2M15 49l14-1M17 38l13 3M22 27l12 8M32 16l8 12M44 9l4 14M95 60l-13-2M97 49l-14-1M95 38l-13 3M90 27l-12 8M80 16l-8 12M68 9l-4 14M19 70l12-3M93 70l-12-3' stroke='#1f4fb8' stroke-width='5'/><path d='M30 41q26-17 52 0l-1-7Q56 18 31 34z' fill='#ffe27a' stroke='#6b4300' stroke-width='1.6'/><path d='M33 38q-3 30 9 42 14 10 28 0 12-12 9-42-23-12-46 0z' fill='#ffd968' stroke='#6b4300' stroke-width='1.6'/><path d='M37 52q6-6 14 0-7 5-14 0zM61 52q8-6 14 0-7 5-14 0z' fill='#fff' stroke='#1b2f7a' stroke-width='2.2'/><circle cx='44.500' cy='51.600' r='2.4' fill='#1b2f7a'/><circle cx='67.500' cy='51.600' r='2.4' fill='#1b2f7a'/><path d='M36 46q7-5 15-1M61 45q8-4 15 1' fill='none' stroke='#1b2f7a' stroke-width='2.6' stroke-linecap='round'/><path d='M56 50v12l-4 3h8' fill='none' stroke='#b57a12' stroke-width='2'/><path d='M49 71q7 4 14 0' fill='none' stroke='#8a3b12' stroke-width='3' stroke-linecap='round'/><path d='M51 82h10l-1.500 16h-7z' fill='#1f4fb8' stroke='#6b4300' stroke-width='1.6'/><path d='M52 87h8M52 92h8' stroke='#f7c948' stroke-width='1.6'/><path d='M50 30q-3-16 6-22 9 6 6 22l-6 4z' fill='#f7c948' stroke='#6b4300' stroke-width='1.6'/><path d='M53 26V15M59 26V15' stroke='#1f4fb8' stroke-width='2.4'/><circle cx='56' cy='14' r='2.6' fill='#c9302c'/></svg>`;
const OGA = `<svg viewBox='0 0 34 40'><circle cx='17' cy='20' r='16' fill='#1f4fb8' stroke='#ffd34d' stroke-width='2'/><g transform='translate(2 7) scale(.98)' fill='none' stroke='#ffe27a' stroke-width='2.6' stroke-linecap='round'><path d='M2 14q12-12 26 0-14 10-26 0zM15 20q-1 8-7 12M16 21q5 8 12 8 5-2 2-6' /><circle cx='15' cy='13.500' r='3.4' fill='#ffe27a'/><path d='M1 7q13-9 28-1'/></g></svg>`;
const SOL = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="#ffb21c" stroke="#fff" stroke-width="2"/><path d="M20 2v5M20 33v5M2 20h5M33 20h5M7 7l4 4M29 29l4 4M33 7l-4 4M7 33l4-4" stroke="#ff7a1c" stroke-width="3.2" stroke-linecap="round"/></svg>';

// ritas i vattnet i kustområdena (kuster.js)
// en flodhäst som tittar upp ur vattnet, sedd uppifrån. upp = 0 under ytan, 1 uppe
function flodhast(ctx, x, y, R, v, t, upp, a) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#f4ecc8'; for (let i = 0; i < 2; i++) { const u = (t * .35 + i * .5) % 1; ctx.globalAlpha = a * upp * (1 - u) * .6; ctx.lineWidth = 7 * (1 - u); ctx.beginPath(); ctx.ellipse(0, 0, R * (1.1 + u), R * (.95 + u), 0, 0, 6.3); ctx.stroke(); }
  ctx.rotate(v); const g = (f, l) => { for (const [cx, cy, rx, ry, c] of l) { ctx.fillStyle = f || c; ctx.beginPath(); ctx.ellipse(cx * R, cy * R, rx * R, ry * R, 0, 0, 6.3); ctx.fill(); } };
  ctx.globalAlpha = a * upp * .55; g(null, [[-.95, 0, .95, .62, '#4a3c38']]); ctx.globalAlpha = a * upp;      // kroppen skymtar under ytan
  g(null, [[-.42, -.46, .16, .13, '#8c6f69'], [-.42, .46, .16, .13, '#8c6f69'], [-.42, -.46, .08, .07, '#d99a94'], [-.42, .46, .08, .07, '#d99a94'], [-.05, 0, .52, .42, '#8c6f69'], [.55, 0, .40, .50, '#9c7d76'], [.62, 0, .28, .38, '#b08f86'], [-.02, -.30, .15, .13, '#a4857d'], [-.02, .30, .15, .13, '#a4857d'], [.02, -.33, .07, .065, '#1a1210'], [.02, .33, .07, .065, '#1a1210'], [.78, -.17, .055, .075, '#3a2724'], [.78, .17, .055, .075, '#3a2724']]); ctx.restore();
}
// tecknen på plattorna: streck [x, y, ...] och ringar [x, y, r]
const TECKEN = [[[[-1, 0, -.3, -.5, .4, -.5, 1, 0, .4, .4, -.3, .4, -1, 0], [-.1, .4, -.3, 1], [.3, .4, .7, .9, 1, .7]], [[.1, -.05, .3]]], [[[-1, -.5, -.5, 0, 0, -.5, .5, 0, 1, -.5], [-1, .3, -.5, .8, 0, .3, .5, .8, 1, .3]], []], [[[0, -.1, 0, 1], [-.6, .1, .6, .1]], [[0, -.55, .4]]], [[[-.9, .7, .8, .7], [-.5, .7, -.5, .2, -.9, -.1, -.6, -.6, -.2, -.3, .7, .3, .9, .1], [-.6, -.6, -.95, -.45]], []], [[], [[0, 0, .8], [0, 0, .2]]], [[[0, .9, 0, -.4], [-.6, .9, -.6, -.1, 0, -.9, .6, -.1, .6, .9], [-.8, .9, .8, .9]], []]];
function tecken(ctx, n) { const [L, R] = TECKEN[(n % TECKEN.length + TECKEN.length) % TECKEN.length]; ctx.beginPath(); for (const l of L) { ctx.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) ctx.lineTo(l[i], l[i + 1]); } for (const [x, y, r] of R) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.3); } }

VARLD.lagg('afrika', {
  varianter: {
    look: {
      norrsken: { n: 'Solnedgång', klass: 'af-solnedgang', ton: [2, .8, .7], fisk: ['en fisk i solnedgångens färger', 'fiskar i solnedgångens färger'], ikoner: [['egen', SOL], ['stjarna', '#ff6a1f'], ['stjarna', '#e2286e']], gnistor: ['#ffe08a', 14],
        fram: (mini, slump) => strö(mini ? 1 : 3, i => `<i class="af-faglar" style="left:${(mini ? [56] : [6, 58, 30])[i]}%;top:${(mini ? [2] : [9, 3, 80])[i]}%;--b:${mini ? 26 : slump(46, 66)}px;--t:${slump(5, 8)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
      silvrig: { n: 'Zebrarandig', klass: 'af-zebra', ton: [1.5, 1.5, 1.5] },
      flackig: { n: 'Giraffmönstrad', klass: 'af-giraff', ton: [1.6, 1.15, .7] },
    },
    orig: {
      vild: { n: 'Savannvild', klass: 'af-savann', bak: () => '<i class="af-gras"></i>', fram: () => '<i class="af-kant"><i class="af-gras fram"></i></i>' },
      frusen: { n: 'Ökenfödd', klass: 'af-oken', ikoner: [['egen', SOL], ['egen', SOL]], bak: () => '<i class="af-karavan"></i>',
        fram: (mini, slump) => '<i class="af-kant"><i class="af-dyn"></i>' + strö(mini ? 3 : 9, () => `<i class="af-korn" style="bottom:${slump(4, 24)}%;--b:${slump(8, 20)}px;--t:${slump(1.6, 3.2)}s;animation-delay:${-slump(0, 3)}s"></i>`) + '</i>' },
      uraldrig: { n: 'Hieroglyf', klass: 'af-hieroglyf', ikoner: [['egen', OGA]], bak: () => '<i class="af-glod a"></i><i class="af-glod b"></i><i class="af-glod c"></i>' },
      stormfodd: { n: 'Sandstormsfödd', klass: 'af-sandstorm', mork: true, fisk: ['en sandstormsfödd fisk', 'sandstormsfödda fiskar'], ikoner: [['egen', SOL]], bak: () => '<i class="af-sandmoln upp"></i><i class="af-sandmoln"></i>', fram: () => '<i class="af-svep"></i>' },
      kunglig: { n: 'Farao', klass: 'af-farao', mork: true, ikoner: [['egen', OGA], ['egen', OGA], ['mynt']], fram: () => NEMES,
        bak: (mini, slump) => '<i class="stralar2"></i>' + strö(mini ? 5 : 14, () => `<i class="af-stjarna" style="left:${slump(2, 97)}%;top:${slump(2, 46)}%;--t:${slump(1.6, 3)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
    },
    storlek: { kolossal: { n: 'Elefantstor', klass: 'af-elefant', bak: () => '<i class="af-elefant"></i>' } },
  },
  kuster: {
    // Kustområdena (kuster.js). hem = områdena där sorten är tre gånger så vanlig. De med vatten hör till en variant som har bytts ut
    jatte: { hem: ['viktoriasjon', 'godahoppsudden'] }, mork: { hem: ['kongofloden'] }, albino: { hem: ['flodhastsjon'] }, glittrig: { hem: ['malawisjon'] }, djuphavs: { hem: ['tanganyikasjon'] }, kristall: { hem: ['malawisjon'] },
    glodande: { hem: ['zanzibar'] }, spoklik: { hem: ['kongofloden', 'papyruskarret'] }, regnbage: { hem: ['victoriafallen'] }, manfisk: { hem: ['tanganyikasjon'] }, mytisk: { hem: [] },
    // giraffens stora bruna fläckar med ljusa stråk emellan
    flackig: { namn: 'Giraffviken', farg: [.76, .48, .2], hem: ['okavango', 'flodhastsjon'], vatten: `
 float e=KANT(170.,60.);vec2 w=vec2(noise(p*.004+uT*.04),noise(p*.004+9.-uT*.035))*.5;vec3 q=cell(p/140.+w);
 float kn=(q.y-q.x)*.5+(noise(p*.026)-.5)*.05,fl=smoothstep(.055,.085,kn);
 vec3 b=mix(vec3(.84,.44,.10),vec3(.62,.27,.04),q.z);b=mix(b,b*1.28,smoothstep(.34,.10,q.x));
 vec3 c=mix(mix(vec3(1.,.90,.62),vec3(1.,.82,.48),noise(p*.01)),b,fl);
 return farg(min(c,1.),smoothstep(0.,120.,e)*.92);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 71, t, 110, 170, 420), L = 190 - i * 14; K.fisk(ctx, x + 8, y + 12, h, L, t + i, 'rgba(60,30,8,.45)'); K.fisk(ctx, x, y, h, L, t + i, '#ffefc4', '#2a1505'); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = '#9a5418'; for (const [a, b, r] of [[.25, -.045, .046], [.24, .06, .036], [.13, .03, .05], [.12, -.085, .036], [.01, -.03, .05], [.02, .085, .036], [-.09, .035, .042], [-.10, -.05, .030], [-.19, 0, .03]]) { ctx.beginPath(); for (let k = 0; k < 5; k++) { const v = k * 1.257 + a * 9, l = r * L * (.9 + .3 * K.slump(k, a * 100)); ctx.lineTo(a * L + Math.cos(v) * l, b * L + Math.sin(v) * l); } ctx.fill(); } ctx.restore(); }
      } },
    // zebrans ränder följer stranden och rör sig sakta
    silvrig: { namn: 'Zebraviken', farg: [.74, .77, .8], hem: ['savannsjon', 'zambezi'], vatten: `
 float e=KANT(150.,60.),v=d*.052+(fbm(p*.0036+uT*.02)-.5)*9.+sin(s*.0046+uT*.12)*1.3,r=sin(v)+.42*sin(v*.5+s*.012),px=.10;
 vec3 c=mix(vec3(.20,.22,.26),vec3(.94,.94,.93),smoothstep(-px,px,r));c*=.90+.18*noise(p*.018+uT*.1);
 return farg(c,smoothstep(0.,130.,e)*.82);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 5; i++) { const [x, y, h] = K.simmar(q, i + 51, t, 150, 150, 430), L = 165 - i * 10; K.fisk(ctx, x + 8, y + 12, h, L, t * 1.6 + i, 'rgba(10,20,30,.5)'); K.fisk(ctx, x, y, h, L * 1.05, t * 1.6 + i, '#1b1e24'); K.fisk(ctx, x, y, h, L * .96, t * 1.6 + i, '#ffffff', '#101318'); ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.strokeStyle = '#1b1e24'; ctx.lineWidth = L * .034; ctx.lineCap = 'round'; for (const [a, b] of [[.21, .095], [.12, .11], [.03, .10], [-.06, .08], [-.15, .055]]) { ctx.beginPath(); ctx.moveTo((a - .03) * L, -b * L); ctx.quadraticCurveTo((a + .03) * L, 0, (a - .03) * L, b * L); ctx.stroke(); } ctx.restore(); }
      } },
    // högt gyllene gräs i vattnet, och flodhästar som tittar upp
    vild: { namn: 'Savannviken', farg: [.52, .5, .18], hem: ['savannsjon', 'papyruskarret', 'okavango'], vatten: `
 float e=KANT(130.,40.),a=smoothstep(-10.,120.,e);
 vec4 f=farg(mix(vec3(.26,.32,.12),vec3(.44,.46,.18),noise(p*.008+uT*.04)),a*.76);
 for(int j=0;j<4;j++){float J=float(j),B=52.-J*5.,x=s/B+J*.37;x+=sin(d*.010-uT*1.1+J*1.7+s*.003)*(.10+d/uQ.z*.80);
  float i=floor(x);vec4 r=rnd4(vec2(i,J*13.+5.),1.);float H=uQ.z*(.34+.56*r.x*r.x)*(1.-.08*J)*clamp((k+d)/uQ.z,0.,1.),u=d/max(H,1.);if(u>1.||k<-20.)continue;
  float br=(.17+.10*r.y)*(1.-u*.72),x2=abs(fract(x)-.5),ax=smoothstep(.70,.76,u)*smoothstep(1.,.92,u)*(.24+.10*r.z);br=max(br,ax);
  vec3 c=mix(vec3(.74,.52,.08),vec3(1.,.82,.28),r.w*.6+u*.4);c=mix(c,vec3(.74,.46,.14),step(.02,ax)*.6);c*=.78+.34*smoothstep(.0,.35,fract(x)-.3);
  f=ovanpa(f*(1.-.22*smoothstep(br+.18,br,x2)),farg(c,smoothstep(br,br-.09,x2)*.94*smoothstep(-20.,20.,k)));}
 return f;`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 11, t, 190, 170, 430); K.fisk(ctx, x, y, h, 125 - i * 8, t * 2 + i, i % 2 ? '#f0d487' : '#3b3a14'); }
        const a = ctx.globalAlpha, b = K.halva(q) * .8; for (let i = 0; i < 3; i++) { const n = Math.floor((t + i * 5) / 15), u = (t + i * 5) / 15 - n, upp = K.sstep(0, .12, u) * K.sstep(1, .8, u), [x, y] = K.punkt(q.S, q.c + ((i - 1) * .62 + (K.slump(n, i, 7) - .5) * .3) * b, 300 + 90 * K.slump(n, i, 8)); if (upp > .02) flodhast(ctx, x, y, 78, (K.slump(n, i, 9) - .5) * 2.4 + Math.PI / 2 + Math.sin(t * .4 + i) * .12, t + i * 3, upp, a); } ctx.globalAlpha = a;
      } },
    // sandbottnar med vågor av vind
    frusen: { namn: 'Ökenviken', farg: [.93, .77, .48], hem: ['nilen', 'rodahavet'], vatten: `
 float e=KANT(170.,60.);vec2 g=vec2(s*.0034+noise(p*.0030)*1.1,d*.0135);float v=g.y*1.25+sin(g.x*3.1)*.62+noise(vec2(g.x*2.2,g.y*.8))*1.5-uT*.030,f=fract(v),fi=noise(vec2(d*.075+noise(p*.010)*5.,s*.010));
 vec3 c=mix(vec3(.90,.62,.28),vec3(1.,.88,.58),smoothstep(.0,.86,f));c=mix(c,vec3(.74,.46,.18),smoothstep(.86,.93,f)*smoothstep(1.,.95,f)*.85+smoothstep(.12,.0,f)*.45);
 c*=.93+.12*fi;c=mix(c,vec3(.44,.82,.80),.30*smoothstep(uQ.z*.35,uQ.z*.05,k));                             // vattnet syns ovanför sanden längst ut
 return farg(min(c,1.),smoothstep(-10.,150.,e)*.94);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 41, t, 95, 160, 420), L = 170 - i * 12; K.fisk(ctx, x + 16, y + 26, h, L, t + i, 'rgba(110,62,14,.42)'); K.fisk(ctx, x, y, h, L, t + i, ['#fff3d2', '#e9b368', '#fbe0a4', '#d99a4c'][i], '#4a2606'); }
        const a = ctx.globalAlpha; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff4d4'; ctx.lineWidth = 5; for (let i = 0; i < 12; i++) { const p = K.stund(q, i + 150, t, 2.6 + i % 4 * .5, 40, 470), x = p.x + p.u * 190 - 95, y = p.y - p.u * 26; ctx.globalAlpha = a * Math.sin(p.u * 3.14) * .75; ctx.beginPath(); ctx.moveTo(x - 60, y + 9); ctx.quadraticCurveTo(x - 20, y - 7, x + 20, y); ctx.stroke(); } ctx.globalAlpha = a;
      } },
    // sanden yr in över land och vatten
    stormfodd: { namn: 'Sandstormsviken', farg: [.7, .46, .2], blixt: false, land: '210.', hem: ['rodahavet', 'nilen'], vatten: `
 vec2 r=vec2(p.x*.93+p.y*.36,p.y*.93-p.x*.36);float n=fbm(vec2(r.x*.0026-uT*.42,r.y*.0062)),n2=noise(vec2(r.x*.0072-uT*1.5,r.y*.026)),a=smoothstep(-170.,190.,k+(n-.5)*340.),t2=smoothstep(.30,.66,n*.78+n2*.22);
 return ovanpa(farg(vec3(.50,.28,.08),a*.60*smoothstep(-20.,60.,ut)),farg(mix(vec3(.78,.47,.15),vec3(1.,.82,.48),t2),a*(.34+.58*t2)));`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff0c6'; for (let i = 0; i < 26; i++) { const p = K.stund(q, i + 520, t, .9 + i % 5 * .16, -60, 520), x = p.x + p.u * 420 - 210, y = p.y + p.u * 160 - 80; ctx.globalAlpha = a * Math.sin(p.u * 3.14) * .7; ctx.lineWidth = 3 + i % 3 * 1.5; ctx.beginPath(); ctx.moveTo(x - 80, y - 30); ctx.lineTo(x, y); ctx.stroke(); } ctx.globalAlpha = a;
      } },
    // faraos blå och gyllene ränder
    kunglig: { namn: 'Faraoviken', farg: [.07, .17, .58], hem: [], vatten: `
 float e=KANT(70.,0.),px=1.5/uS,v=s/104.+sin(d*.004)*.35,f=abs(fract(v)-.5)*104.;
 vec3 c=mix(vec3(.02,.09,.42),vec3(.07,.28,.80),.5+.5*sin(d*.012+noise(p*.006)*5.-uT*.5));c*=.88+.24*noise(p*.022);
 float gl=.6+.5*pow(max(0.,sin((p.x+p.y*.6)*.006-uT*1.2)),6.);vec3 gu=mix(vec3(.92,.60,.08),vec3(1.,.90,.46),gl-.3);
 float ra=smoothstep(17.,17.-px*1.5,f);c*=1.-.35*smoothstep(26.,17.,f)*(1.-ra);c=mix(c,gu*(1.-.34*smoothstep(4.,17.,f)),ra*.94);
 float ka=smoothstep(4.,4.+px*2.,e)*smoothstep(62.,62.-px*2.,e),st=smoothstep(14.,14.-px*2.,length(vec2((fract(s/62.)-.5)*62.,e-33.)));
 c=mix(c,gu,ka);c=mix(c,mix(vec3(.05,.62,.60),vec3(.80,.12,.08),step(.5,fract(s/124.))),st*ka);c*=1.-.40*smoothstep(62.,66.,e)*smoothstep(98.,66.,e);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.93);`,
      ritas(ctx, q, t, K) {                            // livets nyckel i guld
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 300));
        for (let i = -n; i <= n; i++) {
          if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 275 + 60 * Math.sin(i * 2.1)), g = Math.sin(t * 1.4 + i * 1.3); K.sken(ctx, x, y, 210, '255,220,110', .55); ctx.save(); ctx.translate(x, y + g * 9); ctx.rotate(g * .08); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
          const form = (b, f) => { ctx.strokeStyle = f; ctx.lineWidth = b; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-58, -46, -42, -104, 0, -104); ctx.bezierCurveTo(42, -104, 58, -46, 0, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 98); ctx.moveTo(-60, 8); ctx.lineTo(60, 8); ctx.stroke(); };
          ctx.save(); ctx.translate(8, 12); form(36, 'rgba(0,8,40,.5)'); ctx.restore(); ctx.lineCap = 'square'; form(35, '#7d4e00'); form(24, '#f5bf34'); ctx.lineCap = 'round'; form(7, '#fff0b0'); ctx.fillStyle = '#fff'; K.stjarna(ctx, -26, -70, 44 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5); ctx.restore();
        }
      } },
    // sandstensplattor med tecken som börjar lysa, några i taget
    uraldrig: { namn: 'Hieroglyfviken', farg: [.76, .58, .32], hem: ['nilen'], vatten: `
 float e=KANT(110.,30.),ra=floor(d/124.),x=s/176.+.5*mod(ra,2.),fx=abs(fract(x)-.5)*176.,fy=abs(fract(d/124.)-.5)*124.;vec4 r=rnd4(vec2(floor(x),ra+9.),1.);
 float kn=min(88.-fx,62.-fy)-7.+(noise(p*.035)-.5)*9.,px=1.5/uS,a=smoothstep(-px,px,kn);
 vec3 c=mix(vec3(.90,.60,.22),vec3(1.,.82,.42),r.x*.7+.4*noise(p*.018)-.05);c*=.72+.34*smoothstep(0.,15.,kn);c=mix(c,c*.72,smoothstep(.70,.80,noise(p*.014+r.z*20.))*.6);
 vec4 f=farg(vec3(.32,.17,.04),smoothstep(-20.,80.,e)*.74);f+=vec4(.62,.36,.06,0.)*smoothstep(0.,120.,e)*(.22+.16*sin(uT*1.1))*(1.-a);
 return ovanpa(f,farg(min(c,1.),a*smoothstep(0.,60.,e-20.+(r.w-.5)*60.)*.95));`,
      ritas(ctx, q, t, K) {                            // ett tecken mitt på varje platta (samma rutor som i shadern)
        const a = ctx.globalAlpha, h = K.halva(q); ctx.lineCap = ctx.lineJoin = 'round';
        for (let r = 0; r < 3; r++) for (let i = Math.ceil((q.c - h) / 176); i < (q.c + h) / 176; i++) {
          const s = (i + (r % 2 ? 0 : .5)) * 176, d = (r + .5) * 124; if (Math.abs(s - q.c) > h * .92 || d > K.BRED * (.84 - .3 * ((s - q.c) / h) ** 2 + K.bukt(q, s, t))) continue;
          const [x, y] = K.punkt(q.S, s, d), gl = Math.max(0, Math.sin(t * .8 + i * 2.4 + r * 1.9)) ** 2; ctx.save(); ctx.translate(x, y); ctx.scale(34, 34); ctx.lineWidth = .24; ctx.strokeStyle = '#6b3b0c'; tecken(ctx, i * 3 + r * 5); ctx.stroke();
          if (gl > .02) { ctx.globalAlpha = a * gl; ctx.lineWidth = .62; ctx.strokeStyle = 'rgba(255,160,20,.45)'; ctx.stroke(); ctx.lineWidth = .28; ctx.strokeStyle = '#ffcf4a'; ctx.stroke(); ctx.lineWidth = .11; ctx.strokeStyle = '#fffbe0'; ctx.stroke(); ctx.globalAlpha = a; } ctx.restore();
        }
      } },
  },
});
})();
