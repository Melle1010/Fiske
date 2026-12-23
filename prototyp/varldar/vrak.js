// ================= SKEPPSVRAKEN OCH VULKANEN I KORALLHAVET =================
// Bara till för att titta på: det påverkar inte fisket, är inget hinder och går inte att trycka på. Platserna står i världens karta.js (data.vrak och data.vulkan).
//   vulkanen   ligger på marken under träden och ritas i kartans egen grafik (mark, anropas av bat.js), så att solen, månen och skuggorna stämmer. Lavan rör sig långsamt.
//              Röken är moln som stiger, driver med vinden och kastar skugga
// Bilderna görs av karta/varldar/marken/ och hämtas först när man är i närheten.
(() => {
const DATA = window.VARLD.data, V = DATA.vulkan, { PI, cos, sin, hypot, min, max, floor, abs, exp } = Math, TAU = PI * 2, U = .0255;      // U = meter per världsenhet
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const slump = (n, k) => { let h = Math.imul(n ^ 0x2545f491, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches, morker = () => window.DYGN ? window.DYGN.morker : 0, ljus = () => window.KartNatur.LJ;
const nara = b => klamp(2 - b.zoom, 0, 1);      // det som ritas ovanpå kartan tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;
const bilder = {}, hamta = namn => { const q = bilder[namn] || (bilder[namn] = new Image()); if (!q.src) q.src = window.VARLD.bild('marken/' + namn + '.webp'); return q.complete && q.naturalWidth ? q : null; };      // null tills den är framme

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
const kladd = document.getElementById('batGL'); if (kladd) kladd.addEventListener('webglcontextrestored', () => { GL = null; sten = null; });      // telefonen kastade ut grafikminnet: allt byggs igen
function program(gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS()), pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(pr)); return { fel: true }; }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name; u[a] = gl.getUniformLocation(pr, a); }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); return { pr, u, buf };
}
const ENHET = 15;      // ledig plats för en bild på grafikkortet: kartan har 0-14
function textur(gl, bild) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ENHET); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); gl.generateMipmap(gl.TEXTURE_2D);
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
function skenet(ctx, t, a) {      // ljuset ur kratern när det är mörkt
  if (a < .02) return; if (!sken) { sken = document.createElement('canvas'); sken.width = sken.height = 128; const x = sken.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const k = i / 12; g.addColorStop(k, `rgba(255,${100 - 45 * k | 0},${24 - 14 * k | 0},${(.62 * (1 - sstep(0, 1, k)) ** 1.5).toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const x = V.x + LAVA[0] / U, y = V.y + LAVA[1] / U, f = lugnt ? 1 : .93 + .05 * sin(t * .8) + .03 * sin(t * 1.93 + 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [r, s] of [[1150, .55], [430, .55]]) { ctx.globalAlpha = min(1, a * s * f); ctx.drawImage(sken, x - r, y - r, r * 2, r * 2); } ctx.restore();
}

// ================= VARJE BILD =================
(window.MARKEN = window.MARKEN || []).push({
  mark, ladda: () => Promise.all((V ? ['vulkan', 'rok'] : []).map(n => { hamta(n); return bilder[n].decode().catch(() => {}); })),      // ladda: hämta allt direkt, för verktygen som tar bilder av kartan
  under(ctx, t, b) { const a = nara(b); if (a < .01) return; if (roksyns(b)) { const im = hamta('rok'); if (im) { arken(im); rokskugga(ctx, t, b, a); } } },
  rita(ctx, t, b) { if (V && syns(b, V.x, V.y, 1200)) skenet(ctx, t, nara(b) * morker()); },
  over(ctx, t, b) { const a = nara(b); if (a > .01 && ark && roksyns(b)) roken(ctx, t, b, a); },
});
})();
