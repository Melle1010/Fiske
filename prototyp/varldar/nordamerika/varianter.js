// Nordamerikas egna varianter och kustområden. Id:t, hur ovanliga de är och vad de är värda är Nordens (app.js), bara namnet och utseendet är eget.
// klass = look-, orig- eller storlek- i stil.css, bak och fram = det som rör sig bakom och framför fisken, mork = kortet i hinken har ljus text,
// ikoner = det som flyger ut runt fångstkortet, ton = färgen i hajens mun, fisk = "Fånga en ..." i båtens utseende
(() => {
const strö = (antal, f) => Array.from({ length: Math.round(antal) }, (_, i) => f(i)).join('');
const BLIXT = '<svg class="blixtpil" style="left:74%" viewBox="0 0 40 100"><path d="M24 0 L6 52 H20 L10 100 L36 40 H22 L32 0Z" fill="#f4ffcf"/></svg>';
const HATT = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 74' class='na-hatt' aria-hidden='true'><path d='M4 52Q0 44 12 44q20 4 48 4t48-4q12 0 8 8-14 16-56 16T4 52z' fill='#7a4520' stroke='#3d1f0a' stroke-width='2'/><path d='M28 50Q28 22 36 10q8-8 24 1 16-9 24-1 8 12 8 40-14 6-32 6t-32-6z' fill='#96582b' stroke='#3d1f0a' stroke-width='2'/><path d='M40 12q10 4 20 14 10-10 20-14-6 14-20 17-14-3-20-17z' fill='#6b3a18'/><path d='M27.500 43q32 10 65 0l.5 9q-33 9-66 0z' fill='#3d1f0a'/><path d='M8 50q52 14 104 0' fill='none' stroke='#c98a4e' stroke-width='2' opacity='.7'/><path d='M60 33L63.1 39.6L70.4 39L66.2 45L70.4 51L63.1 50.4L60 57L56.9 50.4L49.6 51L53.8 45L49.6 39L56.9 39.6Z' fill='#ffd34d' stroke='#8a5206' stroke-width='1.2' stroke-linejoin='round'/><circle cx='60' cy='33' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='70.4' cy='39' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='70.4' cy='51' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='60' cy='57' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='49.6' cy='51' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/><circle cx='49.6' cy='39' r='1.8' fill='#ffd34d' stroke='#8a5206' stroke-width='1'/></svg>`;
const STJARNA = `<svg viewBox='0 0 44 44'><path d='M22 4L26.7 13.9L37.6 13L31.4 22L37.6 31L26.7 30.1L22 40L17.3 30.1L6.4 31L12.6 22L6.4 13L17.3 13.9Z' fill='#ffd34d' stroke='#8a5206' stroke-width='1.8' stroke-linejoin='round'/><circle cx='22' cy='4' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='37.6' cy='13' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='37.6' cy='31' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='22' cy='40' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='6.4' cy='31' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='6.4' cy='13' r='2.7' fill='#ffd34d' stroke='#8a5206' stroke-width='1.4'/><circle cx='22' cy='22' r='7' fill='none' stroke='#8a5206' stroke-width='1.6'/></svg>`;
const LOV = `<svg viewBox='0 0 44 44'><path d='M22 2L25.2 8.8L29.6 6.4L27.6 18L33.2 12.4L34.4 15.6L40.8 14.4L38.4 20.8L41.2 22.8L32 30.4L33.2 34L23.2 32.4L23 42L21 42L20.8 32.4L10.8 34L12 30.4L2.8 22.8L5.6 20.8L3.2 14.4L9.6 15.6L10.8 12.4L16.4 18L14.4 6.4L18.8 8.8Z' fill='#e2380c' stroke='#fff' stroke-width='1.6' stroke-linejoin='round'/></svg>`;

// Bisonstor har två bakgrunder att välja mellan: 'sol' (prärien i solnedgången) och 'sno' (på nära håll i snöfall)
const BISON = 'sol', bisonfil = del => `img/varldar/nordamerika/bison/${BISON}-${del}.webp`, bisonbild = del => `background-image:url(${bisonfil(del)})`;
const bison = (mini, slump) => `<i class="na-bison ${BISON}"><i class="bak" style="${bisonbild('bak')}"></i><i class="djur" style="${bisonbild('bison')}"></i>` + (BISON === 'sno'
  ? strö(mini ? 7 : 20, () => `<i class="na-flinga" style="left:${slump(2, 112)}%;--b:${slump(1.5, mini ? 3 : 5)}px;--o:${slump(.55, .95)};--t:${slump(4, 8)}s;animation-delay:${-slump(0, 8)}s"></i>`)
  : strö(mini ? 3 : 10, () => `<i class="na-damm" style="left:${slump(3, 95)}%;top:${slump(20, 90)}%;--b:${slump(1.5, 3.5)}px;--t:${slump(3, 6)}s;animation-delay:${-slump(0, 6)}s"></i>`)) + `<i class="fram" style="${bisonbild('fram')}"></i></i>`;
// bilderna hämtas i lugn och ro efter starten, så att de redan finns när man får sin första
if (window.addEventListener) window.addEventListener('load', () => setTimeout(() => ['bak', 'bison', 'fram'].forEach(del => { new Image().src = bisonfil(del); }), 6000));

// ritas i vattnet i kustområdena (kuster.js)
const LOV_FORM = [0, -1, .16, -.62, .36, -.72, .32, -.36, .62, -.58, .68, -.40, .98, -.42, .84, -.18, 1, -.06, .60, .22, .64, .40, .22, .34, .05, .40, .05, .92, -.05, .92];
const lov = (ctx, x, y, r, v, farg) => { ctx.save(); ctx.translate(x, y); ctx.rotate(v); ctx.scale(r, r); ctx.beginPath(); for (let i = 0; i < 28; i += 2) ctx.lineTo(LOV_FORM[i], LOV_FORM[i + 1]); for (let i = 26; i >= 0; i -= 2) ctx.lineTo(-LOV_FORM[i], LOV_FORM[i + 1]); ctx.closePath(); ctx.fillStyle = farg; ctx.fill(); ctx.restore(); };
// en fisk av bara ben som slår med stjärten
function ben(ctx, x, y, h, L, t, farg, oga) {
  const b = u => Math.sin(t * 4.2 + u * 3) * .05 * (1 - u) * L; ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.strokeStyle = ctx.fillStyle = farg; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = L * .035; ctx.beginPath(); ctx.moveTo(.28 * L, 0); for (let i = 1; i < 9; i++) ctx.lineTo((.28 - i * .085) * L, b(1 - i / 8)); ctx.stroke();
  ctx.lineWidth = L * .026; for (let i = 0; i < 6; i++) { const u = 1 - (i + 1) / 8, bx = (.20 - i * .085) * L, r = (.17 - i * .021) * L; ctx.beginPath(); ctx.moveTo(bx - r * .45, b(u) - r); ctx.quadraticCurveTo(bx + r * .1, b(u) - r * .5, bx, b(u)); ctx.quadraticCurveTo(bx + r * .1, b(u) + r * .5, bx - r * .45, b(u) + r); ctx.stroke(); }
  const s = b(0); ctx.beginPath(); ctx.moveTo(-.38 * L, s); ctx.lineTo(-.54 * L, s * 1.8 - .15 * L); ctx.lineTo(-.47 * L, s * 1.5); ctx.lineTo(-.54 * L, s * 1.8 + .15 * L); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(.52 * L, 0); ctx.quadraticCurveTo(.42 * L, -.15 * L, .26 * L, -.13 * L); ctx.quadraticCurveTo(.31 * L, 0, .26 * L, .13 * L); ctx.quadraticCurveTo(.42 * L, .15 * L, .52 * L, 0); ctx.fill();
  if (oga) { ctx.fillStyle = oga; ctx.beginPath(); ctx.arc(.37 * L, -.055 * L, .024 * L, 0, 6.3); ctx.arc(.37 * L, .055 * L, .024 * L, 0, 6.3); ctx.fill(); } ctx.restore();
}

VARLD.lagg('nordamerika', {
  varianter: {
    look: {
      norrsken: { n: 'Fyrverkeri', klass: 'na-fyrverkeri', ton: [.8, .7, 1.5], fisk: ['en fyrverkerifisk', 'fyrverkerifiskar'], ikoner: [['stjarna', '#ff4a3d'], ['stjarna', '#7fd8ff'], ['stjarna', '#ffd24a']], gnistor: ['#ffe9a8', 14],
        fram: (mini, slump) => strö(mini ? 2 : 5, i => `<i class="na-small ${'abc'[i % 3]}" style="left:${(mini ? [16, 86] : [12, 88, 34, 70, 93])[i]}%;top:${(mini ? [20, 74] : [18, 22, 88, 84, 78])[i]}%;--b:${mini ? 26 : slump(48, 82)}px;--t:${slump(2.3, 3.4)}s;animation-delay:${-slump(0, 3)}s"></i>`) },
      flackig: { n: 'Lönnröd', klass: 'na-lonn', ton: [1.9, .75, .35], ikoner: [['egen', LOV], ['egen', LOV]],
        fram: (mini, slump) => strö(mini ? 2 : 4, i => `<i class="na-lov ${'rom'[i % 3]}" style="left:${(mini ? [10, 76] : [6, 84, 30, 62])[i]}%;--b:${mini ? 13 : slump(19, 28)}px;--t:${slump(5, 8)}s;animation-delay:${-slump(0, 8)}s"></i>`) },
      glodande: { n: 'Neon', klass: 'na-neon', ton: [1.5, .6, 1.7], fisk: ['en neonfisk', 'neonfiskar'], ikoner: [['stjarna', '#ff4fd2'], ['stjarna', '#25e6ff']], gnistor: ['#ffd1f5', 5] },
    },
    orig: {
      vild: { n: 'Vildmark', klass: 'na-vildmark', bak: () => '<i class="na-orn"></i><i class="na-skog bak"></i><i class="na-dimma" style="bottom:18%;--t:9s"></i><i class="na-skog"></i><i class="na-dimma" style="bottom:-6%;--t:12s;animation-delay:-5s"></i>' },
      spoklik: { n: 'Präriespöke', klass: 'na-prarie', mork: true, bak: () => '<i class="na-buske"></i><i class="dimma" style="left:-12%;top:52%"></i><i class="dimma" style="left:44%;top:66%;animation-delay:-3s"></i>' },
      uraldrig: { n: 'Fossil', klass: 'na-fossil', bak: (mini, slump) => '<i class="na-ammonit"></i>' + strö(mini ? 4 : 12, () => `<i class="na-damm" style="left:${slump(3, 95)}%;top:${slump(8, 92)}%;--b:${slump(2, 4)}px;--t:${slump(3, 6)}s;animation-delay:${-slump(0, 6)}s"></i>`) },
      stormfodd: { n: 'Tornadofödd', klass: 'na-tornado', mork: true, fisk: ['en tornadofödd fisk', 'tornadofödda fiskar'], ikoner: [['blixt'], ['blixt']],
        bak: (mini, slump) => BLIXT + '<i class="na-tratt"></i><i class="na-stoft"></i><i class="na-tak"></i>' + strö(mini ? 2 : 6, i => `<i class="na-brate" style="top:${[30, 72, 50, 18, 84, 62][i]}%;--t:${slump(.9, 1.7)}s;animation-delay:${-slump(0, 2)}s"></i>`) },
      kunglig: { n: 'Sheriff', klass: 'na-sheriff', mork: true, ikoner: [['egen', STJARNA], ['egen', STJARNA]], bak: () => '<i class="stralar2"></i><i class="na-stjarna"></i>', fram: () => HATT },
    },
    storlek: { kolossal: { n: 'Bisonstor', klass: 'na-bison', bak: bison } },
  },
  kuster: {
    // Kustområdena (kuster.js). hem = områdena där sorten är tre gånger så vanlig. De med vatten hör till en variant som har bytts ut
    jatte: { hem: ['storasjoarna', 'golfen'] }, mork: { hem: ['trasket'] }, albino: { hem: ['mississippi'] }, silvrig: { hem: ['laxfloden'] }, glittrig: { hem: ['fallen'] }, djuphavs: { hem: ['golfen'] },
    kristall: { hem: ['klippigabergen'] }, frusen: { hem: ['storasjoarna', 'klippigabergen'] }, regnbage: { hem: ['fallen'] }, manfisk: { hem: ['lonnsjon'] }, mytisk: { hem: [] },
    // höstskogen speglar sig i vattnet, och lönnlöv driver på ytan
    flackig: { namn: 'Lönnviken', farg: [.78, .32, .1], hem: ['lonnsjon', 'baverdammen'], vatten: `
 float e=KANT(170.,60.);vec2 w=vec2(noise(p*.004+uT*.05),noise(p*.004+9.-uT*.04));
 float n=fbm(vec2(s*.0062+w.x*1.5,d*.0030+w.y*.8));
 vec3 c=mix(vec3(.64,.15,.03),vec3(.95,.38,.05),smoothstep(.24,.44,n));c=mix(c,vec3(1.,.74,.20),smoothstep(.44,.62,n));
 c*=.86+.28*noise(vec2(s*.006,d*.034-uT*.5));                       // krusningar över spegelbilden
 return farg(c,smoothstep(-10.,150.,e)*.84);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 3; i++) { const [x, y, h] = K.simmar(q, i + 71, t, 100, 170, 410), L = 180 - i * 14; K.fisk(ctx, x + 8, y + 12, h, L, t + i, 'rgba(60,12,4,.4)'); K.fisk(ctx, x, y, h, L, t + i, ['#ffb648', '#f4742a', '#ffd07a'][i], '#5a1405'); }
        const a = ctx.globalAlpha; for (let i = 0; i < 15; i++) { const p = K.stund(q, i + 300, t, 9 + i % 4, 50, 470), r = 26 + 16 * K.slump(p.n, 3), x = p.x + Math.sin(p.u * 5 + i) * 26, y = p.y + p.u * 40; ctx.globalAlpha = a * Math.min(1, Math.sin(p.u * 3.14) * 2.4); lov(ctx, x + 6, y + 9, r, p.n + p.u * 2.4, 'rgba(50,10,4,.4)'); lov(ctx, x, y, r, p.n + p.u * 2.4, ['#e3341a', '#ff8a1c', '#ffc93c', '#b91f16'][i % 4]); } ctx.globalAlpha = a;
      } },
    // neonskyltarnas ljus darrar i det mörka vattnet
    glodande: { namn: 'Neonviken', farg: [.42, .1, .66], hem: ['floridakusten', 'golfen'], vatten: `
 float e=KANT(170.,50.),a=smoothstep(-20.,150.,e),v=sin(d*.043-uT*1.5+noise(p*.006)*5.)*.5+sin(d*.021+uT*.8)*.6;
 float x=s/170.+v*.11,i=floor(x),f=abs(fract(x)-.5);vec4 r=rnd4(vec2(i,3.),1.);
 float bl=(.7+.3*sin(uT*1.1+r.y*30.))*smoothstep(uQ.z,uQ.z*.35,d*(.8+.5*r.z)),st=smoothstep(.17,.03,f)*(.45+.55*smoothstep(-.4,.5,sin(d*.058+uT*1.9+r.z*9.)));
 vec3 n=r.w<.34?vec3(1.,.20,.70):r.w<.67?vec3(.12,.84,1.):vec3(.66,.36,1.);
 return vec4(vec3(.05,.02,.16)*a*.84+n*bl*(st*.9+.20*smoothstep(.5,.0,f))*a,a*.84);`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 5; i++) { const [x, y, h] = K.simmar(q, i + 101, t, 130, 150, 420), f = ['255,70,190', '60,225,255', '180,110,255'][i % 3], L = 140 - i * 8; ctx.globalCompositeOperation = 'lighter'; K.sken(ctx, x, y, 140, f, .55 + .15 * Math.sin(t * 2.4 + i)); ctx.globalCompositeOperation = 'source-over'; K.fisk(ctx, x, y, h, L * 1.12, t * 1.4 + i, `rgb(${f})`); K.fisk(ctx, x, y, h, L * .86, t * 1.4 + i, '#1b0b3c', '#fff'); }
      } },
    // granskogen speglar sig i en klar bergssjö
    vild: { namn: 'Vildmarksviken', farg: [.1, .36, .32], hem: ['baverdammen', 'laxfloden', 'klippigabergen'], vatten: `
 float e=KANT(130.,40.),a=smoothstep(-10.,130.,e);
 vec4 f=farg(mix(vec3(.13,.36,.42),vec3(.30,.58,.58),noise(p*.007+uT*.06)),a*.74);
 for(int j=0;j<3;j++){float J=float(j),B=176.-J*26.,x=s/B+J*.37+sin(d*.055+uT*1.3+J*2.)*.035;vec4 r=rnd4(vec2(floor(x),J*13.+5.),1.);
  float H=uQ.z*(.46+.50*r.x)*(1.-.10*J)*clamp((k+d)/uQ.z,0.,1.),u=d/max(H,1.);if(u>1.||k<-20.)continue;
  float w=1.-u,br=.52*w*(.62+.38*fract(w*4.+.02)),x2=abs(fract(x)-.5),tt=smoothstep(br,br-.05,x2);
  vec3 c=mix(vec3(.03,.17,.15),vec3(.10,.36,.25),r.w*.6+J*.15);c+=vec3(.10,.16,.12)*smoothstep(.5,1.,sin(d*.07-uT*1.6+r.z*6.));
  f=ovanpa(f,farg(c,tt*.86*smoothstep(-20.,20.,k)));}
 return f;`,
      ritas(ctx, q, t, K) {
        for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 11, t, 170, 170, 430), L = 150 - i * 10; K.fisk(ctx, x + 7, y + 10, h, L, t * 1.8 + i, 'rgba(2,24,26,.4)'); K.fisk(ctx, x, y, h, L, t * 1.8 + i, i % 2 ? '#e9b38a' : '#b9cbb4', '#10261f'); }
        const a = ctx.globalAlpha; ctx.strokeStyle = '#eaffff'; for (let i = 0; i < 4; i++) { const p = K.stund(q, i + 20, t, 2.8, 200, 460); for (const m of [1, .55]) { ctx.lineWidth = 7 * (1 - p.u); ctx.globalAlpha = a * (1 - p.u) * .8; ctx.beginPath(); ctx.ellipse(p.x, p.y, (12 + p.u * 82) * m, (12 + p.u * 82) * m * .8, 0, 0, 6.3); ctx.stroke(); } } ctx.globalAlpha = a;
      } },
    // skymningsdis från prärien, även in över land
    spoklik: { namn: 'Präriedimman', farg: [.62, .36, .5], hem: ['mississippi', 'trasket'], land: '210.', vatten: `
 vec2 w=vec2(fbm(p*.0022+uT*.05),fbm(p*.0022+4.-uT*.04))-.5;
 float n=fbm(p*.0040+w*3.6+vec2(uT*.05,0.)),n2=fbm(p*.0085-w*4.-uT*.03),a=smoothstep(-170.,190.,k+w.x*320.),di=smoothstep(.30,.68,n*.7+n2*.3);
 vec4 f=farg(vec3(.34,.08,.20),a*.72*smoothstep(-20.,60.,ut));
 return ovanpa(f,farg(mix(vec3(.90,.42,.40),vec3(1.,.84,.58),di),a*di*.96));`,
      ritas(ctx, q, t, K) {
        const a = ctx.globalAlpha; for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 171, t, 70, 170, 420); ctx.globalAlpha = a * Math.max(0, Math.sin(t * .8 + i * 1.7)) * .9; K.sken(ctx, x, y, 170, '150,60,110', .5); K.fisk(ctx, x, y, h, 215 - i * 14, t * .7 + i, 'rgba(255,244,230,.92)', '#5a1c48'); } ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = K.stund(q, i + 180, t, 4, 60, 480); K.sken(ctx, p.x + Math.sin(t + i) * 40, p.y - p.u * 60, 70, '255,196,110', .8 * Math.sin(p.u * 3.14)); } ctx.globalCompositeOperation = 'source-over';
      } },
    // ammoniter i sandstenen på botten, och fiskar av bara ben
    uraldrig: { namn: 'Fossilviken', farg: [.68, .52, .34], hem: ['klippigabergen'], vatten: `
 float e=KANT(140.,40.);vec2 g=p/265.;vec3 q=cell(g);vec2 o=(g-cM)*265.;float an=atan(o.y,o.x)*(q.z>.5?1.:-1.),h=an/6.2832;
 vec3 c=mix(vec3(.70,.42,.18),vec3(1.,.77,.42),smoothstep(.28,.72,noise(vec2(d*.020+noise(p*.004)*3.4,s*.0014))));c*=.88+.24*noise(p*.030);
 float v=log(max(length(o),1.)/(86.+42.*q.z))/.72-h,f=fract(v),finns=step(.22,q.z);                       // snäckans varv blir större och större
 float sn=smoothstep(.0,-.07,v)*finns,ri=.5+.5*sin(an*17.+v*2.);
 c*=1.-.45*smoothstep(.22,.0,v)*finns;
 c=mix(c,mix(vec3(.44,.22,.07),vec3(1.,.93,.72),smoothstep(.0,.22,f)*smoothstep(1.,.80,f)*(.62+.38*ri)),sn);
 return farg(c,smoothstep(-10.,110.,e)*.96);`,
      ritas(ctx, q, t, K) { for (let i = 0; i < 4; i++) { const [x, y, h] = K.simmar(q, i + 401, t, 85, 165, 420), L = 210 - i * 16; ben(ctx, x + 8, y + 12, h, L, t + i * 1.4, 'rgba(50,28,10,.45)'); ben(ctx, x, y, h, L, t + i * 1.4, '#fff8e6', '#4a2c14'); } } },
    // en skydrag som virvlar upp vattnet
    stormfodd: { namn: 'Tornadoviken', farg: [.24, .33, .29], hem: ['mississippi', 'golfen'], vatten: `
 float e=KANT(180.,70.),a=smoothstep(-30.,120.,e);vec2 o=p-uM;float R=length(o),an=atan(o.y,o.x);
 float n=noise(vec2(p.x*.008-uT*.6,p.y*.0045))+.5*noise(vec2(p.x*.018-uT*1.1,p.y*.010+3.));
 vec3 c=mix(vec3(.11,.17,.16),vec3(.34,.44,.38),smoothstep(.35,1.1,n));
 float ar=sin(an*3.+log(R+20.)*7.-uT*2.6+noise(p*.010)*1.6),vi=smoothstep(340.,120.,R);
 c=mix(c,vec3(.86,.93,.86),smoothstep(.45,.98,ar)*vi*.85);c=mix(c,vec3(.10,.14,.13),smoothstep(90.,30.,R)*.7);
 c=mix(c,vec3(.88,.94,.90),smoothstep(1.02,1.18,n)*(1.-vi)*.7);
 c+=vec3(.75,.85,.75)*uB*(.30+.5*exp(-R*.0022));
 return farg(min(c,1.),a*.92);`,
      ritas(ctx, q, t, K) {
        const [x, y] = K.punkt(q.S, q.c - K.halva(q) * .52, K.BRED * .5), a = ctx.globalAlpha;      // samma ställe som uM i shadern
        for (let i = 0; i < 22; i++) { const u = i / 21, r = 26 + 120 * u ** 1.7, x2 = x + Math.sin(t * 1.1 - u * 3.4) * 34 * u, y2 = y - u * 300; ctx.globalAlpha = a * (.44 - .24 * u); ctx.fillStyle = i % 2 ? '#dfe8df' : '#8fa197'; ctx.beginPath(); ctx.ellipse(x2, y2, r, r * .30, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = a * .9 * (1 - u * .55); ctx.strokeStyle = '#f4faf4'; ctx.lineWidth = 5; ctx.lineCap = 'round'; const v = t * 6 - i * .8; ctx.beginPath(); ctx.ellipse(x2, y2, r, r * .30, 0, v, v + 1.9); ctx.stroke(); }
        ctx.globalAlpha = a * .9; ctx.fillStyle = '#4a3a26'; for (let i = 0; i < 6; i++) { const v = t * 2.6 + i * 1.05, u = .12 + .13 * i, r = 60 + 120 * u; ctx.save(); ctx.translate(x + Math.cos(v) * r + Math.sin(t * 1.1 - u * 3.4) * 34 * u, y - u * 300 + Math.sin(v) * r * .3); ctx.rotate(v * 2); ctx.fillRect(-15, -4, 30, 8); ctx.restore(); }
        ctx.globalAlpha = a; K.norden.stormfodd(ctx, q, t);
      } },
    // läderbrunt vatten med sheriffstjärnor och en kant av guldrep
    kunglig: { namn: 'Sheriffviken', farg: [.46, .26, .1], hem: [], hjalp: `
// avståndet till en stjärna med fem uddar (minus = inne i den)
float stj5(vec2 p,float r){float m=1.25664,a=mod(atan(p.x,p.y)+m*.5,m)-m*.5;vec2 q=length(p)*vec2(cos(a),abs(sin(a))),A=vec2(r,0.),B=r*.46*vec2(cos(m*.5),sin(m*.5)),n=normalize(vec2(B.y-A.y,A.x-B.x));return dot(q-A,n);}`, vatten: `
 float e=KANT(70.,0.),px=1.5/uS;vec2 g=p/210.;g.x+=.5*mod(floor(g.y),2.);vec2 f=(fract(g)-.5)*210.;
 vec3 c=mix(vec3(.42,.18,.03),vec3(.70,.36,.10),.5+.5*sin(s*.010+noise(p*.006)*5.+uT*.4));c*=.84+.32*noise(p*.022);
 float gl=.6+.5*pow(max(0.,sin((p.x+p.y*.6)*.006-uT*1.2)),6.);vec3 gu=mix(vec3(.86,.58,.16),vec3(1.,.90,.54),gl-.3);
 float D=stj5(f,56.);c*=1.-.35*smoothstep(16.,2.,D);c=mix(c,gu,smoothstep(px,-px,D)*.92);c=mix(c,vec3(.50,.28,.06),smoothstep(px,-px,abs(length(f)-17.)-3.)*.8);
 float ka=smoothstep(4.,4.+px*2.,e)*smoothstep(46.,46.-px*2.,e),rp=.5+.5*sin(s*.16+e*.12);
 c=mix(c,gu*(.62+.46*rp)*(1.-.5*pow(abs(e-25.)/21.,3.)),ka);c*=1.-.45*smoothstep(46.,50.,e)*smoothstep(84.,50.,e);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.97);`,
      ritas(ctx, q, t, K) {                            // stora sheriffstjärnor som guppar
        const h = K.halva(q) * .74, n = Math.max(1, Math.round(h / 300));
        for (let i = -n; i <= n; i++) {
          if (!i) continue; const [x, y] = K.punkt(q.S, q.c + (i - Math.sign(i) * .35) * h / (n - .35), 275 + 60 * Math.sin(i * 2.1)), g = Math.sin(t * 1.4 + i * 1.3); K.sken(ctx, x, y, 210, '255,205,90', .5); ctx.save(); ctx.translate(x, y + g * 9); ctx.rotate(g * .09); ctx.lineJoin = 'round';
          const form = r => { ctx.beginPath(); for (let k = 0; k < 10; k++) { const v = k * Math.PI / 5, l = k % 2 ? r * .5 : r; ctx.lineTo(Math.sin(v) * l, -Math.cos(v) * l); } ctx.closePath(); };
          ctx.save(); ctx.translate(8, 12); form(92); ctx.fillStyle = 'rgba(30,12,2,.55)'; ctx.fill(); ctx.restore(); form(92); ctx.fillStyle = '#f7c948'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#8a5a08'; ctx.stroke(); form(66); ctx.fillStyle = '#ffe28a'; ctx.fill();
          for (let k = 0; k < 5; k++) { const v = k * Math.PI * .4, bx = Math.sin(v) * 94, by = -Math.cos(v) * 94; ctx.beginPath(); ctx.arc(bx, by, 13, 0, 6.3); ctx.fillStyle = '#ffd95c'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
          ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.3); ctx.fillStyle = '#e39f0d'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#fff'; K.stjarna(ctx, -26, -30, 44 * Math.max(0, Math.sin(t * 2.1 + i * 1.9)) ** 5); ctx.restore();
        }
      } },
  },
});
})();
