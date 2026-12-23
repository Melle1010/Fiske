// ================= SKEPPSVRAKEN OCH VULKANEN I KORALLHAVET =================
// Bara till för att titta på: det påverkar inte fisket, är inget hinder och går inte att trycka på. Platserna står i världens karta.js (data.vrak och data.vulkan).
//   vraken     ritas av kartans eget vatten (VRAK i bat.js), så att de har samma färger, vågor och ljus som botten runt om. Små fiskstim simmar in i dem och ut igen
//   vulkanen   ligger på marken under träden och ritas i kartans egen grafik (mark, anropas av bat.js), så att solen, månen och skuggorna stämmer. Lavan rör sig långsamt.
//              Röken är moln som stiger, driver med vinden och kastar skugga
//   3D-vyn     vulkanen reser sig på ön med rök, och vrakens master och stävar sticker upp ur vattnet (bygg3D)
// Bilderna görs av karta/varldar/marken/ och hämtas först när man är i närheten.
(() => {
const DATA = window.VARLD.data, V = DATA.vulkan, { PI, cos, sin, hypot, min, max, floor, abs, exp } = Math, TAU = PI * 2, U = .0255;      // U = meter per världsenhet
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches, morker = () => window.DYGN ? window.DYGN.morker : 0, ljus = () => window.KartNatur.LJ;
const nara = b => klamp(2 - b.zoom, 0, 1);      // det som ritas ovanpå kartan tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;
// null tills bilden är framme. Gick den inte att hämta blir det ett nytt försök om en stund
const bilder = {}, hamta = namn => { let q = bilder[namn]; if (!q) { q = bilder[namn] = new Image(); q.onerror = () => setTimeout(() => { delete bilder[namn]; }, 5000); q.src = window.VARLD.bild('marken/' + namn + '.webp'); } return q.complete && q.naturalWidth ? q : null; };

// ================= VRAKEN I VATTNET =================
// Kartans eget vatten ritar dem (VRAK i bat.js), så att färgerna, vågorna och ljuset är desamma som runt om. Här står bara var de är. RUTOR: var varje vrak ligger på bilden
// (vänster, överkant, bredd, höjd, och om det är vridet ett kvarts varv), en halv bildpunkt per världsenhet. Samma tal finns i vrak.py. Ordningen är den i data.vrak
const RUTOR = [[0, 364, 700, 425, 0], [0, 0, 1000, 360, 0], [706, 364, 310, 500, 1]], VRAK = (DATA.vrak || []).slice(0, 3).map((q, i) => { const [x, y, b, h, kv] = RUTOR[i]; return { ...q, i, hb: kv ? h : b, hh: kv ? b : h, bild: [cos(q.v), sin(q.v), (x + b / 2) / 2048, (y + h / 2) / 1024], halv: [b / 4096, h / 2048, kv, 0] }; });      // hb, hh = halva bredden och höjden på kartan
const uVr = new Float32Array(12), uVrA = new Float32Array(12), uVrB = new Float32Array(12); for (const q of VRAK) { uVrA.set(q.bild, q.i * 4); uVrB.set(q.halv, q.i * 4); }
let vraktex = null;
function vatten(gl, U) {      // före vattnet: vilka vrak som syns
  const b = window.__bat; let nagot = false; for (const q of VRAK) { const s = syns(b, q.x, q.y, 1300); if (s) nagot = true; uVr.set(s ? [q.x, q.y, q.hb, q.hh] : [0, 0, 0, 0], q.i * 4); } if (!vraktex) { const nar = VRAK.some(q => syns(b, q.x, q.y, 5000)), im = nar && hamta('vrak'); if (im) vraktex = textur(gl, im, true); if (!vraktex) { nagot = false; uVr.fill(0); } }
  if (!nagot && !vatten.var) return; vatten.var = nagot; gl.uniform4fv(U.uVr, uVr); if (!nagot) return; gl.activeTexture(gl.TEXTURE0 + ENHET); gl.bindTexture(gl.TEXTURE_2D, vraktex); gl.uniform1i(U.uVrT, ENHET); gl.uniform4fv(U.uVrA, uVrA); gl.uniform4fv(U.uVrB, uVrB);
}

// ---------------- stimmen: små fiskar som simmar in i vraken och ut igen ----------------
// Varje stim har en slinga runt sitt vrak (i meter, x framåt och y åt höger). Det tredje talet är hur väl de syns: 0 = inne i vraket
const STIM = [
  [{ L: [[-15, 2, .7], [-9, 6.5, 1], [-2, 5.5, 1], [.5, 1.2, 0], [4, -2.5, 0], [10, -7.5, 1], [2, -9.5, 1], [-8, -9, .9], [-17, -3, .6]], fart: 1.15, n: 36, bild: 0, k: 1 }, { L: [[9, 3.5, 1], [4, 7, 1], [-4, 9.5, .9], [-10, 7, 1], [-7, 2.5, 0], [-1, 1.5, 0], [3.5, 2.5, 1]], fart: .8, n: 24, bild: 1, k: .85 }],
  [{ L: [[2, -6, 1], [.5, -1, 1], [-1.5, 2.5, 1], [-6, 6.5, .9], [-14, 7.5, .8], [-19, 3, .8], [-22, -4, .7], [-12, -9.5, .8], [-4, -7.5, 1]], fart: 1.25, n: 41, bild: 0, k: 1 }, { L: [[1, .5, 1], [5, 1, 0], [9, 5.8, 1], [15, 5.5, .9], [18, -4.5, .9], [10, -6, 1], [4, -2, 0], [0, -2, 1]], fart: .9, n: 26, bild: 2, k: .9 }],
  [{ L: [[-6, 4.5, 1], [-1, 5, 1], [2.5, 2, 0], [6, -1, 0], [8, -5, 1], [1, -6, 1], [-6, -5.5, 1], [-11, -1, .9]], fart: 1.0, n: 34, bild: 1, k: .95 }, { L: [[-3.5, .5, 1], [-6, 1.5, 1], [-9.5, 4.5, .9], [-12, 0, .8], [-8, -4, 1], [-4.5, -1.5, 1]], fart: .6, n: 22, bild: 2, k: .8 }],
];
for (const q of VRAK) q.stim = STIM[q.i].map(s => {      // slingan mäts upp med lika långa steg, så att farten är jämn
  const L = s.L, n = L.length, P = []; for (let i = 0; i < n; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = [0, 1, 2, 3].map(j => L[(i + j) % n]); P.push([0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); }
  const D = [0]; for (let i = 1; i <= P.length; i++) { const [a, b] = [P[i - 1], P[i % P.length]]; D.push(D[i - 1] + hypot(a[0] - b[0], a[1] - b[1])); } const hel = D[P.length], N = 96, T = new Float32Array(N * 3); let j = 0; for (let i = 0; i < N; i++) { const m = i / N * hel; while (D[j + 1] < m) j++; const f = (m - D[j]) / (D[j + 1] - D[j] || 1), a = P[j], b = P[(j + 1) % P.length]; for (let k = 0; k < 3; k++) T[i * 3 + k] = mix(a[k], b[k], f) * (k < 2 ? 1 / U : 1); }
  return { ...s, T, N, langd: hel / U, fart: s.fart / U };
});
const FL = 18, FB = 9; let fiskar = null;      // tre sorter, fyra lägen på stjärten. Ungefär så stora som de blir på en skarp skärm, så att de inte blir kantiga
function fiskbilder() {
  fiskar = document.createElement('canvas'); fiskar.width = FL * 4; fiskar.height = FB * 3; const x = fiskar.getContext('2d');
  [['#0b3f58', '#eafbff', '#86d8e8'], ['#7a5206', '#ffee9a', '#f2bd2c'], ['#0c3040', '#a4d8de', '#2a7a90']].forEach(([rygg, glans, sida], r) => { for (let i = 0; i < 4; i++) {
    const v = sin(i / 4 * TAU), w = sin(i / 4 * TAU - 1); x.save(); x.translate((i + .5) * FL, (r + .5) * FB); x.scale(FL / 28, FL / 28); x.fillStyle = sida; x.beginPath(); x.moveTo(11, 0); x.quadraticCurveTo(5, -4.6, -4, -1.8 + v * .5); x.lineTo(-7, -.4 + v); x.lineTo(-12, -3 + w * 2.4); x.lineTo(-10.4, w * 2); x.lineTo(-12, 3 + w * 2.4); x.lineTo(-7, .4 + v); x.lineTo(-4, 1.8 + v * .5); x.quadraticCurveTo(5, 4.6, 11, 0); x.fill();
    x.fillStyle = rygg; x.beginPath(); x.ellipse(2, 0, 8, 1.5, 0, 0, TAU); x.fill(); x.fillStyle = glans; x.beginPath(); x.ellipse(3.4, -2, 4.6, .8, -.08, 0, TAU); x.fill(); x.restore(); } });
}
function stimmen(ctx, t, b, a) {
  if (!fiskar) fiskbilder(); const T = lugnt ? 300 : t + 300, m = skarm(ctx), kr = b.kam, natt = morker(); a *= mix(.92, .55, natt); ctx.save();
  for (const q of VRAK) {
    if (!syns(b, q.x, q.y, 1100)) continue; const c = cos(q.v), s = sin(q.v);
    q.stim.forEach((z, j) => { const tal = z.tal || (z.tal = Float32Array.from({ length: z.n * 6 }, (_, i) => slump(i, q.i * 10 + j)));
      for (let i = 0; i < z.n; i++) {
        const r = k => tal[i * 6 + k], lag = (r(0) - .5) * 300 + 26 * sin(T * .43 + r(1) * TAU), bred = (r(2) - .5) * 125 * (.75 + .25 * sin(T * .21 + j)) + 14 * sin(T * .9 + r(3) * TAU), d = ((z.fart * T + lag) / z.langd % 1 + 1) % 1 * z.N, k = floor(d), f = d - k, A = k * 3, B = (k + 1) % z.N * 3, C = (k + 3) % z.N * 3, P = z.T;
        const syn = mix(P[A + 2], P[B + 2], f); if (syn < .04) continue; let hx = P[C] - P[A], hy = P[C + 1] - P[A + 1]; const l = hypot(hx, hy) || 1; hx /= l; hy /= l; const lx = mix(P[A], P[B], f) - hy * bred, ly = mix(P[A + 1], P[B + 1], f) + hx * bred, v = q.v + Math.atan2(hy, hx) + .16 * sin(T * 1.7 + r(4) * TAU), kk = z.k * (1.3 + .6 * r(5)) * K, X = q.x + c * lx - s * ly, Y = q.y + s * lx + c * ly;
        const nb = hypot(X - b.bat.x, Y - b.bat.y); ctx.setTransform(cos(v) * kk, sin(v) * kk, -sin(v) * kk, cos(v) * kk, K * X + ME, K * Y + MF); ctx.globalAlpha = a * min(1, syn) * (.55 + .45 * r(4)) * sstep(90, 260, nb); ctx.drawImage(fiskar, floor(T * (5 + 3 * r(3)) + r(1) * 4) % 4 * FL, z.bild * FB, FL, FB, -14, -7, 28, 14);
      }
    });
  } ctx.restore(); ctx.setTransform(m);
}

// ================= VULKANEN PÅ MARKEN =================
// Bilden har färgen överst, och därunder hur marken lutar och hur hög den är (vulkan.py). HALV = halva bildens sida, LAVA = lavasjöns mitt och radie i meter från kraterns mitt
const HALV = 2100, LAVA = [.6, -.5, 6.3], VS = `attribute vec2 a;uniform vec2 uRes,uCtr,uCam,uMitt;uniform float uS;varying vec2 v;
void main(){v=a*${HALV}.;vec2 p=uMitt+v;gl_Position=vec4(vec2((p.x-uCam.x)*uS+uCtr.x,uCtr.y-(p.y-uCam.y)*uS)/uRes*2.-1.,0.,1.);}`;
const FS = () => `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define NOGA highp
#else
precision mediump float;
#define NOGA mediump
#endif
varying vec2 v;uniform vec2 uRes,uCtr,uCam,uMitt,uKS,uBat;uniform float uS,uT,uNatt;uniform vec3 uTon,uLyft;uniform sampler2D uB,uN,uC,uForm,uMark;uniform NOGA sampler2D uD;
${window.KartNatur.LJUSKOD}
float sdf(vec2 p){vec4 t=texture2D(uD,p/uKS);return (t.r*65280.+t.g*255.-32896.)*.5;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=texture2D(uN,(mod(i,256.)+.5)/256.);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec2 rnd(vec2 c){return texture2D(uC,vec2((mod(c.x,256.)+.5)/2048.,(mod(c.y,256.)+.5)/256.)).xy;}
vec3 falt(vec2 p){vec2 q=clamp(p/${HALV * 2}.+.5,.002,.998);return texture2D(uB,vec2(q.x,q.y*.5+.5)).rgb;}      // hur marken lutar (r, g) och höjden (b)
// sprickorna mellan skorpans flak: 1 i sprickan. Flaken har olika form, och kanterna är ojämna
float sprickor(vec2 p,float vid){p+=vec2(noise(p*2.1),noise(p*2.1+31.))*.55;vec2 i=floor(p),f=p-i;float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=g+.1+.8*rnd(i+g)-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return exp(-(sqrt(b)-sqrt(a))*vid);}
// skorpan driver från ena sidan av sjön till den andra. Två lager som börjar om turvis, så att den aldrig sträcks ut
float skorpa(vec2 p){float s=sprickor(p,11.),f=sprickor(p*2.3+9.,9.);return max(s,f*.55*smoothstep(.35,.75,noise(p*.9+5.)));}
float lava(vec2 p,vec2 e,float t){vec2 fl=normalize(vec2(.8,.6)+.9*vec2(-e.y,e.x)*(1.-dot(e,e)*.5))*(.5+.5*noise(e*2.+7.))*(1.-.7*dot(e,e));float u=fract(t),w=fract(t+.5);
 return mix(skorpa(p-fl*(w-.5)*1.7+40.),skorpa(p-fl*(u-.5)*1.7),1.-abs(2.*u-1.));}
vec3 glod(float h){return mix(mix(vec3(.055,.024,.020),vec3(.78,.085,.012),smoothstep(.10,.42,h)),mix(vec3(1.,.40,.045),vec3(1.,.86,.46),smoothstep(.62,1.05,h)),smoothstep(.36,.66,h));}
void main(){
 float r=length(v),n=noise(v*.0052+3.)*.6+noise(v*.017)*.4,a=1.-smoothstep(1500.,1960.,r+(n-.5)*620.);vec2 p=uMitt+v;
 if(a>0.)a*=smoothstep(-30.,-190.,sdf(p)+(n-.5)*90.);if(a<.004)discard;
 vec2 rr=p-uCam,q=clamp(v/${HALV * 2}.+.5,.002,.998),ff=(gl_FragCoord.xy/uRes)-.5;vec3 c=texture2D(uB,vec2(q.x,q.y*.5)).rgb,L=falt(v);vec4 k=ljuskarta(rr);
 // sten och grus när man är nära, ur samma bilder som resten av marken
 vec3 m1=texture2D(uMark,p*.00131).rgb,m2=texture2D(uMark,p.yx*.0037).rgb;c*=.60+.50*m1.g+.32*m2.b;
 vec2 lut=(L.rg-.5)*6.+(texture2D(uForm,p*.0024).rg-.5)*.7,ld=-uSkd*${U};float h=L.b*40.,sol=clamp((1.-dot(lut,ld))*.74,.0,1.9);
 // bergets egen skugga: går mot solen och ser om något är i vägen
 float sk=0.;for(int i=1;i<=9;i++){float d=float(i)*(.55+float(i)*.16);sk=max(sk,smoothstep(.0,1.4,falt(v-uSkd*d).b*40.-h-d-.32));}
 vec2 e=(v*${U}-vec2(${LAVA[0].toFixed(2)},${LAVA[1].toFixed(2)}))/${LAVA[2].toFixed(2)};float an=atan(e.y,e.x),d=length(e)/(1.+.06*sin(3.*an+1.)+.035*sin(5.*an)),inne=1.-smoothstep(480.,640.,r);
 sol*=(1.-sk*.92)*(1.-k.g)*(1.-k.a);vec3 ljus=uSolF*sol+uHimF*(1.-.62*k.b)*mix(1.,.62,inne*smoothstep(36.,27.,h));
 vec2 nb=p-uBat;vec3 f=slut(c*sqrt(max(ljus,0.)),nb,ff),het=vec3(1.,.27,.045);
 if(r<760.){
  // skenet på kraterns väggar, starkast närmast lavan och på det som är vänt mot den. Det flämtar långsamt
  float sken=exp(-max(d-1.,0.)*1.55)*(.55+.45*clamp(dot(lut,normalize(e+.0001))*.8+.4,0.,1.))*(.86+.28*noise(vec2(uT*.35,3.)+e*.6));f+=c*het*sken*(1.1+2.7*uNatt)*(1.-.5*smoothstep(560.,740.,r));
  if(d<1.06){
   vec2 g=e*${(LAVA[2] / 1.75).toFixed(2)};float t=uT/46.,s=lava(g,e,t),kant=smoothstep(.80,1.,d+.12*(noise(e*5.+uT*.05)-.5)),varm=noise(e*1.6+vec2(uT*.017,-uT*.011));
   vec2 k1=vec2(.34*sin(uT*.021+1.),.38*cos(uT*.017)),k2=vec2(-.45+.12*sin(uT*.013),-.25+.2*cos(uT*.019+2.));      // två ställen där det väller upp
   float upp=smoothstep(.26,.0,length(e-k1))*(.55+.45*sin(uT*.9))+smoothstep(.20,.0,length(e-k2))*(.5+.5*sin(uT*.63+2.));
   float he=.03+.30*varm*varm+.10*(noise(g*7.)-.5)+s*(.42+.72*varm)+kant*(.22+.50*noise(e*4.+uT*.22))+upp*(.25+.55*noise(e*9.-uT*.35));vec3 lv=glod(he);
   f=mix(f,lv*(.93+.10*uNatt)+.025*(1.-uNatt)*(1.-s),smoothstep(1.05,.985,d));}
 }
 gl_FragColor=vec4(f*a,a);}`;
let GL = null, sten = null;      // programmet, bufferten och bilden på grafikkortet. Byggs första gången vulkanen är i närheten
const kladd = document.getElementById('batGL'); if (kladd) kladd.addEventListener('webglcontextrestored', () => { GL = null; sten = vraktex = null; vatten.var = true; });      // telefonen kastade ut grafikminnet: allt byggs igen
function program(gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS()), pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(pr)); return { fel: true }; }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name; u[a] = gl.getUniformLocation(pr, a); }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); return { pr, u, buf };
}
const ENHET = 15;      // ledig plats för en bild på grafikkortet: kartan har 0-14
function textur(gl, bild, genom) {      // genom = bilden är genomskinlig: färgen gångras med täckningen, så att kanterna blir rena
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ENHET); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!genom); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t;
}
function mark(gl, v, varld) {      // ritas på marken, efter vattnet och före träden
  const b = window.__bat; if (!V || !syns(b, V.x, V.y, 5200)) return; const im = hamta('vulkan'); if (!im) return; if (!GL) { GL = program(gl); return; } if (GL.fel) return; if (!sten) { sten = textur(gl, im); return; } if (!syns(b, V.x, V.y, 2000)) return;
  const { pr, u } = GL; gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0 + ENHET); gl.bindTexture(gl.TEXTURE_2D, sten); gl.bindBuffer(gl.ARRAY_BUFFER, GL.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); window.KartNatur.satt(u, v);
  for (const [n, k] of [['uB', ENHET], ['uN', 0], ['uD', 1], ['uC', 5], ['uMark', 7], ['uForm', 8]]) gl.uniform1i(u[n], k);
  gl.uniform2f(u.uRes, v.w, v.h); gl.uniform2fv(u.uCtr, v.ctr); gl.uniform2fv(u.uCam, v.cam); gl.uniform2f(u.uMitt, V.x, V.y); gl.uniform2fv(u.uKS, varld); gl.uniform2fv(u.uBat, v.bat); gl.uniform1f(u.uS, v.s); gl.uniform1f(u.uT, lugnt ? 20 : v.t % 5000); gl.uniform1f(u.uNatt, v.natt); gl.uniform3fv(u.uTon, v.ton); gl.uniform3fv(u.uLyft, v.lyft);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
}

// ================= RÖKEN =================
// Ett moln i taget lämnar kratern. Vart det är och hur stort det är räknas ur dess ålder, så inget behöver sparas. Ibland kommer ett par större
const VIND = [-.88, -.48], TAKT = 1.15, ALDER = 30, RUT = 112, KAMH = 520;      // vinden är åt samma håll som molnens skuggor (kartnatur.js), TAKT = sekunder mellan molnen, KAMH = kamerans höjd i meter, som för träden
function molnen(t, f) {      // f(nummer, ålder 0-1, x, y (världsenheter från kratern), höjd i meter, radie, styrka)
  const n1 = floor(t / TAKT), n0 = n1 - floor(ALDER / TAKT);
  for (let n = n0; n <= n1; n++) {
    const s = k => slump(n, k), a = t - n * TAKT, u = a / ALDER; if (u >= 1 || u < 0) continue; const stor = slump(floor(n / 3), 77) < .07 ? 1 : 0, tun = s(1) < .12 ? .4 : 1;      // de större kommer tre i rad
    const z = 5 + (46 + 14 * s(2) + 12 * stor) * (1 - exp(-a / 9)), fram = 26 * a + 44 * max(0, a - 3.2 * (1 - exp(-a / 3.2))), sid = (s(3) - .5) * (110 + 21 * a) + 26 * sin(a * .33 + n), v0 = s(4) * TAU, r0 = 120 * Math.sqrt(s(5));
    f(n, u, LAVA[0] / U + cos(v0) * r0 + VIND[0] * fram - VIND[1] * sid, LAVA[1] / U + sin(v0) * r0 + VIND[1] * fram + VIND[0] * sid, z, (105 + 17 * a + 60 * s(6)) * (1 + .5 * stor) * (.75 + .25 * sstep(0, 3, a)), sstep(0, 2.6, a) * (1 - sstep(.18, 1, u)) ** 1.25 * tun * (1 + .3 * stor), a);
  }
}
let ark = null, mork = null, eld = null, tonVid = '';
function arken(im) {      // röken i ljuset som är just nu, en mörk till skuggan, och en som lyser underifrån av lavan. Görs om när ljuset har ändrats
  const N = window.DYGN, ton = N ? N.ton : [1, 1, 1], lyft = N ? N.lyft : [0, 0, 0], regn = window.VADER ? window.VADER.regn : 0, f = (1 - .22 * regn), farg = [0, 1, 2].map(i => Math.round(klamp((ton[i] * [.97, .965, .95][i] + lyft[i] * 1.5) * f, 0, 1) * 40) * 6.375 | 0), id = farg.join(); if (ark && id === tonVid) return; tonVid = id;
  const duk = (gammal, farg, satt) => { const c = gammal || document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = satt; x.fillStyle = farg; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return c; };
  ark = duk(ark, `rgb(${farg})`, 'multiply'); if (!mork) { mork = duk(null, '#06131f', 'source-in'); eld = duk(null, 'rgb(255,92,20)', 'multiply'); }
}
const rokbild = (ctx, q, n, x, y, r, a, v) => { if (a < .012) return; const c = cos(v) * r, s = sin(v) * r; ctx.setTransform(c * K, s * K, -s * K, c * K, K * x + ME, K * y + MF); ctx.globalAlpha = min(1, a); ctx.drawImage(q, floor(slump(n, 11) * 6) * RUT, 0, RUT, RUT, -1, -1, 2, 2); };
let K = 1, ME = 0, MF = 0; const skarm = ctx => { const m = ctx.getTransform(); K = m.a; ME = m.e; MF = m.f; return m; };      // att sätta matrisen själv är snabbare än save och restore för varje moln
const roksyns = b => V && syns(b, V.x - 900, V.y - 500, 2300);      // även röken, som driver åt väster
const tid = t => lugnt ? 500 : t + 500;
function rokskugga(ctx, t, b, a) {
  const L = ljus(), s = a * L.styrka * .34; if (s < .02) return; const m = skarm(ctx), sk = L.skd; ctx.save();
  molnen(tid(t), (n, u, x, y, z, r, st) => { const h = max(0, z - 6) * .8; rokbild(ctx, mork, n, V.x + x + sk[0] * h, V.y + y + sk[1] * h, r * 1.06, s * st * (1 - .4 * u), (slump(n, 12) - .5) * .5); }); ctx.restore(); ctx.setTransform(m);
}
function roken(ctx, t, b, a) {
  const m = skarm(ctx), natt = morker(); ctx.save();
  molnen(tid(t), (n, u, x, y, z, r, st, al) => {      // det som är högt upp är närmare kameran: lite större, och längre ut från bildens mitt
    const k = 1 / (1 - z / KAMH), X = b.kam.x + (V.x + x - b.kam.x) * k, Y = b.kam.y + (V.y + y - b.kam.y) * k, v = (slump(n, 12) - .5) * .5 + (slump(n, 13) - .5) * .02 * al; rokbild(ctx, ark, n, X, Y, r * k, a * .58 * st, v);
    const e = (.14 + 1.1 * natt) * exp(-al / 4.2); if (e > .03) { ctx.globalCompositeOperation = 'lighter'; rokbild(ctx, eld, n, X, Y, r * k, a * st * e * .8, v); ctx.globalCompositeOperation = 'source-over'; }
  }); ctx.restore(); ctx.setTransform(m);
}
let sken = null;
function skenbild() { if (sken) return sken; sken = document.createElement('canvas'); sken.width = sken.height = 128; const x = sken.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const k = i / 12; g.addColorStop(k, `rgba(255,${100 - 45 * k | 0},${24 - 14 * k | 0},${(.62 * (1 - sstep(0, 1, k)) ** 1.5).toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return sken; }
function skenet(ctx, t, a) {      // ljuset ur kratern när det är mörkt
  if (a < .02) return; skenbild(); const x = V.x + LAVA[0] / U, y = V.y + LAVA[1] / U, f = lugnt ? 1 : .93 + .05 * sin(t * .8) + .03 * sin(t * 1.93 + 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [r, s] of [[1150, .55], [430, .55]]) { ctx.globalAlpha = min(1, a * s * f); ctx.drawImage(sken, x - r, y - r, r * 2, r * 2); } ctx.restore();
}

// ================= I 3D-VYN, NÄR MAN FISKAR =================
// Vulkanens kon läggs ovanpå marken och går ner i den runt om. Den får sin form och färg av samma bild som på kartan. Av vraken syns det som sticker upp ur vattnet (modellerna
// ligger i vrak.bin, gjorda av vrak.py). Allt byggs när båten är i närheten och ritas bara medan man fiskar
const LUFT = 'uniform vec3 uKam,uDisF;uniform float uDis;', DIS = 'exp(-pow(distance(uKam,w)*uDis,1.25))';      // luften mellan ögat och det man ser, samma som natur.js
let forbered3D = null;
function bygg3D(THREE, h) {
  const { scene, speglad, natur, hojdVid } = h, G = natur.G, grupp = new THREE.Group(); grupp.visible = false; scene.add(grupp); const VX = V ? V.x * U : 0, VZ = V ? V.y * U : 0; let kon = null, rok = null, skot = null, vrak = null; const startat = {};
  const bara = (namn, f) => { if (!startat[namn]) startat[namn] = f().catch(() => { setTimeout(() => { startat[namn] = null; }, 8000); }); };      // en gång. Gick det inte att hämta försöker den igen om en stund
  const bilden = async namn => { hamta(namn); await bilder[namn].decode(); return bilder[namn]; };
  async function byggVulkan() {
    const [im, rokIm] = await Promise.all([bilden('vulkan'), bilden('rok')]), S = 512, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = S; c.height = S * 2; x.drawImage(im, 0, 0, S, S * 2); const d = x.getImageData(0, S, S, S).data, sida = HALV * 2 * U, hojd = (a, o) => { const i = klamp((a / sida + .5) * S - .5, 0, S - 1.01), j = klamp((o / sida + .5) * S - .5, 0, S - 1.01), k = i | 0, l = j | 0, f = i - k, g = j - l, q = (m, n) => d[(n * S + m) * 4 + 2]; return mix(mix(q(k, l), q(k + 1, l), f), mix(q(k, l + 1), q(k + 1, l + 1), f), g) / 255 * 40; };
    const R = [0, 4, 7, 9, 11, 12.5, 13.5, 14.3, 15, 15.7, 16.5, 17.6, 19, 21, 23.5, 26.5, 30, 34, 38, 42, 46, 50], N = 88, P = new Float32Array(R.length * N * 3), I = [];
    R.forEach((r, j) => { for (let i = 0; i < N; i++) { const v = i / N * TAU, a = r * cos(v), o = r * sin(v), m = hojdVid(VX + a, VZ + o), u = sstep(34, 47, r + 3 * sin(v * 3 + 1) + 2 * sin(v * 7)), k = (j * N + i) * 3; P[k] = VX + a; P[k + 1] = j === R.length - 1 ? m - 3 : mix(max(hojd(a, o), r > 16 ? m + .3 : 0), m - 1.2, u); P[k + 2] = VZ + o; if (j) { const q = (j - 1) * N, n = (i + 1) % N; I.push(q + i, q + n, j * N + i, q + n, j * N + n, j * N + i); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 4;
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...G, uMark: natur.markU.uMark, uB: { value: t }, uNatt: { value: 0 } },
      vertexShader: `${LUFT}varying vec3 w,n;varying float vD;void main(){w=position;n=normal;vD=${DIS};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec3 uSol,uSolF,uHimF,uDisF;uniform float uNatt,uT;uniform sampler2D uB,uMark;varying vec3 w,n;varying float vD;void main(){vec2 q=(w.xz-vec2(${VX.toFixed(3)},${VZ.toFixed(3)})),m=clamp(q/${sida.toFixed(3)}+.5,.002,.998);
       vec3 c=texture2D(uB,vec2(m.x,m.y*.5)).rgb,l=texture2D(uB,vec2(m.x,m.y*.5+.5)).rgb,a=texture2D(uMark,w.xz*.21+w.y*.13).rgb,s=texture2D(uMark,w.zx*.047).rgb;c=mix(c,vec3(.175,.170,.178),smoothstep(-.12,.12,length(q)/34.-.74+(s.r-.5)*.9+(a.g-.5)*.25));c*=(.55+.5*a.b+.45*s.g);      // längre ner är det samma mörka lavasten som i marken runt om

       vec2 g=(l.rg-.5)*6.;vec3 k=normalize(mix(normalize(vec3(-g.x,1.,-g.y)),normalize(n)*sign(n.y+.0001),.35));float r=length(q),sol=max(dot(k,uSol),0.),inne=smoothstep(15.6,13.,r);
       c*=sqrt(uSolF*sol+uHimF*(.55+.45*k.y));c+=vec3(1.,.25,.04)*(inne*(.25+.9*uNatt)+.20*uNatt*exp(-max(r-14.5,0.)*.55))*(.92+.08*sin(uT*.8));gl_FragColor=vec4(mix(uDisF,c,vD),1.);}` });
    mat.userData.spegel = mat; kon = speglad(new THREE.Mesh(g, mat)); kon.renderOrder = 190; grupp.add(kon);
    // röken: en platta per moln, alltid vänd mot ögat, i ett enda anrop till grafikkortet
    const rt = new THREE.Texture(rokIm); rt.premultiplyAlpha = true; rt.flipY = false; rt.needsUpdate = true; const n = 28, A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); rg.setAttribute('aA', A); rg.setAttribute('aB', B); A.usage = B.usage = 35048;
    const rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: 201, blendDst: 205, uniforms: { ...G, uR: { value: rt } },
      vertexShader: `${LUFT}attribute vec4 aA,aB;varying vec2 v;varying vec3 vP;varying float vD;void main(){vec3 w=aA.xyz;vD=${DIS};float c=cos(aB.z),s=sin(aB.z);vec2 p=vec2(c*position.x-s*position.y,s*position.x+c*position.y)*aA.w;vec4 q=modelViewMatrix*vec4(w,1.);p.y*=sign(modelMatrix[1][1]);
       v=vec2((aB.y+position.x*.49+.5)/6.,.5-position.y*.49);vP=vec3(aB.x,aB.w,position.y);gl_Position=projectionMatrix*(q+vec4(p,0.,0.));}`,
      fragmentShader: `uniform sampler2D uR;uniform vec3 uSolF,uHimF,uDisF;varying vec2 v;varying vec3 vP;varying float vD;void main(){vec4 t=texture2D(uR,v)*vP.x;vec3 l=sqrt(uSolF*(.24+.14*vP.z)+uHimF*(.72+.14*vP.z));gl_FragColor=vec4(mix(uDisF*t.a,t.rgb*l+vec3(1.,.30,.06)*t.a*vP.y*(.75-.25*vP.z),vD),t.a);}` });
    rok = new THREE.Mesh(rg, rm); rok.frustumCulled = false; rok.renderOrder = 2; rok.userData = { A, B, n }; grupp.add(rok);
    skot = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(skenbild()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); skot.position.set(VX + LAVA[0], 37, VZ + LAVA[1]); skot.scale.set(74, 52, 1); skot.renderOrder = 1; grupp.add(skot);
  }
  async function byggVrak() {      // filen: hur lång listan är, listan ({ namn: { v: punkter, f: trianglar } }), och så punkterna i millimeter, färgerna och trianglarna för ett vrak i taget
    const r = await fetch(window.VARLD.bild('marken/vrak.bin')); if (!r.ok) throw Error(r.status); const d = await r.arrayBuffer(), n = new Uint32Array(d, 0, 1)[0], L = Object.values(JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n)))), jamn = x => x + 3 & ~3; let i = 4 + n;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, color: new THREE.Color(1.5, 1.48, 1.45) });
    vrak = VRAK.map((q, k) => { const { v, f } = L[k], g = new THREE.BufferGeometry(), P = new Float32Array(new Int16Array(d, i, v * 3)).map(x => x / 1000); i += jamn(v * 6); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(d, i, v * 3), 3, true)); i += jamn(v * 3); g.setIndex(new THREE.BufferAttribute(new Uint16Array(d, i, f * 3), 1)); i += jamn(f * 6);
      g.computeVertexNormals(); const m = speglad(new THREE.Mesh(g, mat)); m.position.set(q.x * U, 0, q.y * U); m.rotation.y = -q.v; grupp.add(m); return m; });
  }
  const avst = (q, x, y) => hypot(q.x * U - x, q.y * U - y);
  forbered3D = (x, y, marg) => { if (V && avst(V, x, y) < 340 + marg) bara('vulkan', byggVulkan); if (VRAK.some(q => avst(q, x, y) < 150 + marg)) bara('vrak', byggVrak); };
  return { klar: () => Promise.all(Object.values(startat)), uppdatera(t, { p, stod }) {      // klar: när allt som är på väg har kommit (för verktygen)
    const inne = p > .02 && !!stod; grupp.visible = inne; if (!inne) return; forbered3D(stod.x, stod.y, 450); if (vrak) VRAK.forEach((q, i) => { vrak[i].visible = avst(q, stod.x, stod.y) < 420; });
    if (!skot) return; const a = avst(V, stod.x, stod.y), natt = morker(); kon.visible = rok.visible = a < 1100; skot.visible = kon.visible && natt > .02; if (!kon.visible) return; kon.material.uniforms.uNatt.value = natt; skot.material.opacity = natt * .8 * exp(-a / 520) * (lugnt ? 1 : .94 + .06 * sin(t * .8));
    const { A, B, n } = rok.userData; let i = 0; molnen(tid(t), (nr, u, x, y, z, r, st, al) => { if (i >= n) return; A.setXYZW(i, VX + x * U, 22 + z, VZ + y * U, r * U * 1.4); B.setXYZW(i, min(1, .62 * st), floor(slump(nr, 11) * 6), (slump(nr, 12) - .5) * .5, (.08 + .55 * natt) * exp(-al / 5)); i++; }); rok.geometry.instanceCount = i; A.needsUpdate = B.needsUpdate = true;
  } };
}

// ================= VARJE BILD =================
(window.MARKEN = window.MARKEN || []).push({
  vatten, mark, bygg3D, ladda: () => Promise.all([...(V ? ['vulkan', 'rok'] : []), ...(VRAK.length ? ['vrak'] : [])].map(n => { hamta(n); return bilder[n].decode().catch(() => {}); })),      // ladda: hämta allt direkt, för verktygen som tar bilder av kartan
  under(ctx, t, b) { if (forbered3D) forbered3D(b.bat.x * U, b.bat.y * U, 0); const a = nara(b); if (a < .01) return; if (vraktex && vatten.var) stimmen(ctx, t, b, a); if (roksyns(b)) { const im = hamta('rok'); if (im) { arken(im); rokskugga(ctx, t, b, a); } } },
  rita(ctx, t, b) { if (V && syns(b, V.x, V.y, 1200)) skenet(ctx, t, nara(b) * morker()); },
  over(ctx, t, b) { const a = nara(b); if (a > .01 && ark && roksyns(b)) roken(ctx, t, b, a); },
});
})();
