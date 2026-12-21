// ================= BÅT v4: helskärm, realistiskt vatten (WebGL), kamera följer båten, stor världskarta =================
// Kort tryck = liten splash + båten åker dit. Håll inne = båten åker åt det hållet.
(() => {
const gl0 = document.getElementById('batGL');
const cv = document.getElementById('batCanvas');
if (!cv || !gl0) return;
const ctx = cv.getContext('2d');
// Världskartan: img/karta.png (vit = vatten, svart = land), ritad av karta/rita_karta.py.
// 1 pixel i kartan = VE världsenheter. Kartan blir ett avståndsfält (avstånd till stranden, + i vatten, - på land).
const VE = 20;
const START = { x: 700 * 10, y: 1560 * 10 };   // mitt i Hemsjön
const BARR = 40 * VE;        // barriären (bojlinjen) ute till havs ligger så här långt in från kartans kant
const BOJ_AVST = 520;        // avstånd mellan bojarna
const KANT = 100;            // båtens avstånd till stranden
const SYN = 875;             // zoom: (bredd + höjd) / 2 delat med SYN, så att stående och liggande skärm får samma zoom
const VMAX = 190, SVANG = 2.6;
const HALL_MS = 200, HALL_PX = 14;
const SPAR_N = 40, SPAR_DT = .08;   // kölvattnets minnespunkter

const bat = { x: START.x, y: START.y, h: -Math.PI / 2, v: 0 };
const kam = { x: START.x, y: START.y };
let mal = null, hall = null;
let spar = [], sparT = 0, splash = [];
let S = 1, W = 0, H = 0, DPR = 1, GDPR = 1, CY = 0;

// ---------------- WebGL: vatten, strand och land ----------------
const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes,uCtr,uCam,uKS;uniform float uS,uT;uniform vec4 uTr[${SPAR_N}];uniform vec4 uBoat;uniform sampler2D uN,uD;
// avstånd till stranden (världsenheter), lagrat i två kanaler (16 bitar)
float sdf(vec2 p){vec4 t=texture2D(uD,p/uKS);return (t.r*65280.+t.g*255.-32768.)*.5;}
// brus från en slumptextur (stabilt även på mobilers grafikkort, ingen sin/fract-hash)
float tx(vec2 i){return texture2D(uN,(mod(i,256.)+.5)/256.).x;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(tx(i),tx(i+vec2(1,0)),u.x),mix(tx(i+vec2(0,1)),tx(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float wake(vec2 p){float w=0.;
 for(int i=0;i<${SPAR_N};i++){vec4 q=uTr[i];if(q.w<=0.)continue;
  vec2 d=p-q.xy;float r=length(d);float R=q.z*60.+12.;if(r>R+30.)continue;
  w+=sin((r-R)*.24)*exp(-q.z*1.0)*q.w*smoothstep(R+30.,R-10.,r)*smoothstep(0.,R*.6,r)*1.4;}
 return w;}
float hgt(vec2 p){float t=uT,w=0.;
 w+=sin(dot(p,vec2(.8,.6))*.035+t*1.0)*1.2;
 w+=sin(dot(p,vec2(-.55,.83))*.052+t*1.35)*.8;
 w+=sin(dot(p,vec2(.96,-.28))*.083+t*1.8)*.5;
 w+=sin(dot(p,vec2(.2,.98))*.13+t*2.4)*.28;
 w+=(fbm(p*.018+vec2(t*.04,t*.025))-.5)*3.2;
 w+=(noise(p*.07+vec2(-t*.25,t*.16))-.5)*.35;
 return w+wake(p);}
float foam(vec2 p){float f=0.;
 for(int i=0;i<${SPAR_N};i++){vec4 q=uTr[i];if(q.w<=0.)continue;
  float wd=6.+q.z*10.;vec2 d=p-q.xy;f+=exp(-dot(d,d)/(wd*wd))*max(0.,1.-q.z/2.4)*q.w*.5;}
 vec2 d=p-uBoat.xy;float c=cos(uBoat.z),s=sin(uBoat.z);vec2 l=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);
 float e=length((l-vec2(4.,0.))/vec2(90.,37.));
 f+=smoothstep(1.3,1.,e)*uBoat.w*(.7+smoothstep(25.,75.,l.x)*1.2);
 return f;}
void main(){
 vec2 fc=gl_FragCoord.xy;
 vec2 p=vec2(uCam.x+(fc.x-uCtr.x)/uS,uCam.y-(fc.y-uCtr.y)/uS);
 float edge=sdf(p);
 float swash=(noise(p*.02+vec2(uT*.35,0.))-.5)*6.+(noise(p*.03+uT*.08)-.5)*16.;
 float e2=edge+swash;
 vec3 sun=normalize(vec3(-.42,-.52,.74));
 vec3 v=normalize(vec3(uCam-p,1100.));
 vec3 col;
 if(e2<0.){
  float n1=fbm(p*.035);
  vec3 sand=vec3(.87,.79,.62)*(.88+.18*n1)+(noise(p*.7)-.5)*.06;
  float wet=smoothstep(-55.,0.,e2+ (n1-.5)*20.);
  sand=mix(sand,sand*vec3(.66,.62,.55),wet);
  vec3 grass=mix(vec3(.24,.45,.18),vec3(.40,.60,.26),fbm(p*.02+3.))*(.9+.14*noise(p*.2));
  grass=mix(grass,vec3(.18,.36,.15),smoothstep(.62,.8,fbm(p*.012+7.))*.8);
  float g=smoothstep(-100.,-150.,e2+(n1-.5)*80.);
  col=mix(sand,grass,g);
  float hx=fbm((p+vec2(3,0))*.035)-n1,hy=fbm((p+vec2(0,3))*.035)-n1;
  vec3 nn=normalize(vec3(-hx*25.,-hy*25.,1.));
  col*=.78+.38*max(dot(nn,sun),0.);
  col=mix(col,vec3(.97,.98,1.),smoothstep(-6.,0.,e2)*.5*(.5+noise(p*.1+uT*.4)));
 }else{
  float e=1.5;float h0=hgt(p),hx=hgt(p+vec2(e,0.)),hy=hgt(p+vec2(0.,e));
  float damp=mix(.3,1.,smoothstep(0.,140.,edge));
  float k=4.2*damp;
  vec3 n=normalize(vec3(-(hx-h0)/e*k,-(hy-h0)/e*k,1.));
  float depth=smoothstep(0.,520.,edge);
  vec3 shallow=vec3(.24,.62,.62),deep=vec3(.05,.27,.43);
  vec3 body=mix(shallow,deep,pow(depth,.65));
  vec2 rp=p+n.xy*14.;
  float c1=noise(rp*.045+vec2(uT*.12,uT*.07)),c2=noise(rp*.045*1.37-vec2(uT*.09,-uT*.11));
  float ca=pow(1.-abs(c1-c2),12.);
  vec3 bed=vec3(.80,.72,.52)*(.75+.35*fbm(rp*.04))+ca*.45;
  float sh=smoothstep(0.,200.,edge);
  body=mix(bed*vec3(.62,.86,.84),body,sh);
  body*=.62+.55*max(dot(n,sun),0.);
  float ndv=max(dot(n,v),0.);
  float fr=.03+.97*pow(1.-ndv,5.);
  vec3 r=reflect(-v,n);
  vec3 sky=mix(vec3(.86,.93,.98),vec3(.36,.60,.90),clamp(r.z*1.3-.2,0.,1.));
  sky=mix(sky,vec3(1.),smoothstep(.5,.75,fbm(r.xy/max(r.z,.2)*1.6+vec2(uT*.006,0.)))*.55);
  col=mix(body,sky,clamp(fr*2.2+.05,0.,.85));
  float sp=max(dot(r,sun),0.);
  col+=vec3(1.,.96,.86)*(pow(sp,600.)*1.6+pow(sp,50.)*.16);
  float f=foam(p);
  f*=smoothstep(.15,.75,f*.6+fbm(p*.07+vec2(uT*.3,0.))*.8);
  col=mix(col,vec3(.94,.97,1.),clamp(f,0.,1.)*.9);
  float sf=smoothstep(16.,0.,e2)*(.55+.6*noise(p*.11+uT*.35));
  sf+=smoothstep(40.,24.,e2)*smoothstep(10.,24.,e2)*.35*noise(p*.2-uT*.3);
  col=mix(col,vec3(.97,.99,1.),clamp(sf,0.,1.)*.85);
 }
 vec2 q=(fc-uRes*.5)/uRes;col*=1.-.35*dot(q,q);
 gl_FragColor=vec4(pow(col,vec3(.98)),1.);
}`;
const gl = gl0.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
let prog = null, U = {};
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); prog = null; }
  else {
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uCtr', 'uCam', 'uKS', 'uS', 'uT', 'uTr', 'uBoat', 'uN', 'uD']) U[n] = gl.getUniformLocation(prog, n);
    // 256×256 slumptextur för bruset (upprepas, interpoleras i shadern för full precision)
    const N = 256, data = new Uint8Array(N * N * 4);
    let sd = 12345; for (let i = 0; i < data.length; i++) { sd = (sd * 1103515245 + 12345) >>> 0; data[i] = sd >>> 24; }
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.uniform1i(U.uN, 0);
  }
}

// ---------------- världskartan: avståndsfält ----------------
let KW = 0, KH = 0, D = null;      // D[i] = avstånd till stranden i världsenheter
function edt1(f, n, d, v, z) {     // Felzenszwalb: 1D kvadratiskt avståndsfält
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(mal) {                // avstånd (i pixlar, i kvadrat) till närmaste pixel där mal = 1
  const n = Math.max(KW, KH), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const g = new Float64Array(KW * KH);
  for (let i = 0; i < g.length; i++) g[i] = mal[i] ? 0 : 1e20;
  for (let x = 0; x < KW; x++) { for (let y = 0; y < KH; y++) f[y] = g[y * KW + x]; edt1(f, KH, d, v, z); for (let y = 0; y < KH; y++) g[y * KW + x] = d[y]; }
  for (let y = 0; y < KH; y++) { for (let x = 0; x < KW; x++) f[x] = g[y * KW + x]; edt1(f, KW, d, v, z); for (let x = 0; x < KW; x++) g[y * KW + x] = d[x]; }
  return g;
}
const KARTA = new Image();
KARTA.onload = () => {
  KW = KARTA.naturalWidth; KH = KARTA.naturalHeight;
  const c = document.createElement('canvas'); c.width = KW; c.height = KH;
  const cx = c.getContext('2d'); cx.drawImage(KARTA, 0, 0);
  const px = cx.getImageData(0, 0, KW, KH).data;
  const vatten = new Uint8Array(KW * KH), land = new Uint8Array(KW * KH);
  for (let i = 0; i < vatten.length; i++) { vatten[i] = px[i * 4] > 127 ? 1 : 0; land[i] = 1 - vatten[i]; }
  const tillLand = edt(land), tillVatten = edt(vatten);
  D = new Float32Array(KW * KH);
  const tex = new Uint8Array(KW * KH * 4);
  for (let i = 0; i < D.length; i++) {
    const d = vatten[i] ? (Math.sqrt(tillLand[i]) - .5) * VE : -(Math.sqrt(tillVatten[i]) - .5) * VE;
    D[i] = d;
    const k = Math.max(0, Math.min(65535, Math.round(d * 2) + 32768));
    tex[i * 4] = k >> 8; tex[i * 4 + 1] = k & 255; tex[i * 4 + 3] = 255;
  }
  if (prog) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, KW, KH, 0, gl.RGBA, gl.UNSIGNED_BYTE, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uD, 1); gl.uniform2f(U.uKS, KW * VE, KH * VE);
    gl.activeTexture(gl.TEXTURE0);
  }
  bojar = [];
  const x0 = BARR, y0 = BARR, x1 = KW * VE - BARR, y1 = KH * VE - BARR;
  const kant = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
  for (const [ax, ay, bx, by] of kant) {
    const n = Math.round(Math.hypot(bx - ax, by - ay) / BOJ_AVST);
    for (let i = 0; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (strand(x, y) > 60) bojar.push({ x, y, f: bojar.length }); }
  }
};
KARTA.src = 'img/karta.png';
let bojar = [];
// avstånd till stranden i (x, y), interpolerat
function strand(x, y) {
  if (!D) return 1e4;
  const gx = Math.max(0, Math.min(KW - 1.001, x / VE - .5)), gy = Math.max(0, Math.min(KH - 1.001, y / VE - .5));
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * KW + ix;
  return (D[i] * (1 - fx) + D[i + 1] * fx) * (1 - fy) + (D[i + KW] * (1 - fx) + D[i + KW + 1] * fx) * fy;
}
// fritt avstånd för båten: stranden eller barriären ute till havs, det som är närmast
const fritt = (x, y) => Math.min(strand(x, y), x - BARR, KW * VE - BARR - x, y - BARR, KH * VE - BARR - y);
function lutning(x, y) {
  const h = VE, gx = fritt(x + h, y) - fritt(x - h, y), gy = fritt(x, y + h) - fritt(x, y - h), l = Math.hypot(gx, gy) || 1;
  return [gx / l, gy / l];
}
// skjut ut en punkt så att den ligger minst m från land/barriär
function utOm(x, y, m) {
  for (let i = 0; i < 80; i++) { const f = fritt(x, y); if (f >= m) break; const [gx, gy] = lutning(x, y); const s = Math.min(m - f + 2, 400); x += gx * s; y += gy * s; }
  return { x, y };
}
const trData = new Float32Array(SPAR_N * 4);
function ritaVatten(t) {
  if (!prog) return;
  gl.viewport(0, 0, gl0.width, gl0.height);
  gl.uniform2f(U.uRes, gl0.width, gl0.height);
  gl.uniform2f(U.uCtr, W / 2 * GDPR, (H - CY) * GDPR);
  gl.uniform2f(U.uCam, kam.x, kam.y);
  gl.uniform1f(U.uS, S * GDPR);
  gl.uniform1f(U.uT, t % 1000);
  trData.fill(0);
  spar.forEach((q, i) => { trData.set([q.x, q.y, t - q.t0, q.s], i * 4); });
  gl.uniform4fv(U.uTr, trData);
  gl.uniform4f(U.uBoat, bat.x, bat.y, bat.h, Math.min(1, bat.v / VMAX));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------------- båten: färdigrenderad bild, träekan (se bat/rita_varianter.py A) ----------------
// Bilden är 510 x 200 cm, fören åt höger; båtens mitt ligger 272 cm från vänsterkanten.
const BATBILD = new Image();
BATBILD.src = 'img/bat.png';
const BAT_L = 200;                   // båtens längd i världsenheter (med motor)
const BAT_H = BAT_L * 200 / 510, BAT_OX = BAT_L * 272 / 510;

function ritaBat(t) {
  if (!BATBILD.complete || !BATBILD.naturalWidth) return;
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.rotate(bat.h + Math.sin(t * 1.9) * .018);
  const bob = 1 + Math.sin(t * 2.3) * .008;
  ctx.scale(bob, bob);
  ctx.shadowColor = 'rgba(0,18,35,.45)';
  ctx.shadowBlur = 12 * S * DPR;
  const so = 11 * S * DPR;
  ctx.shadowOffsetX = so * .62; ctx.shadowOffsetY = so * .78;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(BATBILD, -BAT_OX, -BAT_H / 2, BAT_L, BAT_H);
  ctx.restore();
}

// ---------------- rörelse ----------------
const vinkel = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const innanfor = (x, y) => utOm(x, y, KANT);
const tillVarld = (sx, sy) => ({ x: kam.x + (sx - W / 2) / S, y: kam.y + (sy - CY) / S });
function styrMot(px, py, dt, full) {
  const dx = px - bat.x, dy = py - bat.y, d = Math.hypot(dx, dy);
  const diff = vinkel(Math.atan2(dy, dx) - bat.h);
  bat.h += Math.max(-SVANG * dt, Math.min(SVANG * dt, diff));
  return (full ? VMAX : Math.min(VMAX, d * 1.5 + 12)) * Math.max(.18, Math.cos(diff));
}
function uppdatera(dt, t) {
  let vMal = 0;
  if (hall) { const p = tillVarld(hall.sx, hall.sy); if (Math.hypot(p.x - bat.x, p.y - bat.y) > 24) vMal = styrMot(p.x, p.y, dt, true); }
  else if (mal) { if (Math.hypot(mal.x - bat.x, mal.y - bat.y) < 7) mal = null; else vMal = styrMot(mal.x, mal.y, dt, false); }
  bat.v += (vMal - bat.v) * Math.min(1, dt * (vMal > bat.v ? 1.8 : 2.6));
  let nx = bat.x + Math.cos(bat.h) * bat.v * dt, ny = bat.y + Math.sin(bat.h) * bat.v * dt;
  if (fritt(nx, ny) < KANT) {   // glid längs stranden / barriären
    const p = utOm(nx, ny, KANT); nx = p.x; ny = p.y;
    bat.v = Math.min(bat.v, Math.hypot(nx - bat.x, ny - bat.y) / Math.max(dt, 1e-4));
  }
  bat.x = nx; bat.y = ny;
  const k = Math.min(1, dt * 3.5);
  kam.x += (bat.x - kam.x) * k; kam.y += (bat.y - kam.y) * k;
  sparT += dt;
  if (sparT > SPAR_DT) {
    sparT = 0;
    const s = Math.min(1, bat.v / VMAX);
    if (s > .06) spar.push({ x: bat.x - Math.cos(bat.h) * 84, y: bat.y - Math.sin(bat.h) * 84, t0: t, s });
    spar = spar.filter(q => t - q.t0 < 3.2).slice(-SPAR_N);
  }
  for (const q of splash) q.t += dt;
  splash = splash.filter(q => q.t < .6);
}

function ritaOverlay(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(S * DPR, 0, 0, S * DPR, DPR * (W / 2 - kam.x * S), DPR * (CY - kam.y * S));
  for (const q of splash) {
    const p = q.t / .6;
    ctx.globalAlpha = (1 - p) * .75; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 4 + p * 15, 3 + p * 11, 0, 0, 6.3); ctx.stroke();
    ctx.globalAlpha = (1 - p) * .5; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 2 + p * 8, 1.5 + p * 6, 0, 0, 6.3); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 6; k++) {
      const a = q.a + k * 1.047, r = 2 + p * 13;
      ctx.globalAlpha = (1 - p) * .9;
      ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .8 - Math.sin(p * Math.PI) * 7, 1.4 * (1 - p) + .4, 0, 6.3); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ritaBojar(t);
  ritaBat(t);
}

// ---------------- bojlinjen (barriären ute till havs) ----------------
function ritaBojar(t) {
  const mx = W / 2 / S + 300, my = H / S + 300;
  const syns = b => Math.abs(b.x - kam.x) < mx && Math.abs(b.y - kam.y) < my;
  // rep mellan bojarna
  ctx.strokeStyle = 'rgba(250,245,230,.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < bojar.length; i++) {
    const a = bojar[i], b = bojar[(i + 1) % bojar.length];
    if (Math.hypot(b.x - a.x, b.y - a.y) > BOJ_AVST * 1.5 || !(syns(a) || syns(b))) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    const sx = (a.x + b.x) / 2 + Math.sin(t * .9 + a.f) * 14, sy = (a.y + b.y) / 2 + Math.cos(t * .7 + a.f) * 14;
    ctx.quadraticCurveTo(sx, sy, b.x, b.y); ctx.stroke();
  }
  for (const b of bojar) {
    if (!syns(b)) continue;
    const g = Math.sin(t * 2 + b.f * 1.7) * 2;
    ctx.fillStyle = 'rgba(0,20,40,.3)'; ctx.beginPath(); ctx.arc(b.x + 9, b.y + 11, 24, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#e8eef2'; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#d9342b'; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, -1.1, .7); ctx.lineTo(b.x, b.y + g); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 2.05, 3.85); ctx.lineTo(b.x, b.y + g); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 0, 6.3); ctx.stroke();
  }
}

// ---------------- storlek ----------------
function storlek() {
  W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return false;
  DPR = Math.min(2, devicePixelRatio || 1);
  GDPR = Math.min(DPR, 1.5, Math.sqrt(2.4e6 / (W * H)));
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  gl0.width = Math.round(W * GDPR); gl0.height = Math.round(H * GDPR);
  const f = document.getElementById('flikar');
  const fh = f ? Math.max(0, H - f.getBoundingClientRect().top) : 0;
  CY = (H - fh) / 2 + 10;
  S = (W + (H - fh)) / 2 / SYN;
  return true;
}
let redo = false;
new ResizeObserver(() => { redo = storlek(); }).observe(cv);

// ---------------- tryck och håll ----------------
const tips = document.getElementById('batTips');
let tipsTimer = 0;
const gomTips = () => tips && tips.classList.add('borta');
const skarm = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
let ner = null, hallTimer = 0;
const startaHall = () => { if (ner) { hall = { sx: ner.sx, sy: ner.sy }; mal = null; } };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); cv.setPointerCapture(e.pointerId); gomTips();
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
cv.addEventListener('pointerup', () => {
  clearTimeout(hallTimer);
  if (!ner) return;
  if (hall) { hall = null; mal = null; }
  else {
    const p = tillVarld(ner.sx, ner.sy);
    if (strand(p.x, p.y) > 0) splash.push({ x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 });
    mal = innanfor(p.x, p.y);
  }
  ner = null;
});
cv.addEventListener('pointercancel', () => { clearTimeout(hallTimer); ner = null; hall = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---------------- slinga (bara när fliken syns) ----------------
const vy = document.getElementById('vy-bat');
let fore = performance.now(), varAktiv = false;
function slinga(n) {
  const dt = Math.min(.05, (n - fore) / 1000); fore = n;
  const aktiv = vy.classList.contains('aktiv');
  if (aktiv && !varAktiv) { redo = storlek(); if (tips) { tips.classList.remove('borta'); clearTimeout(tipsTimer); tipsTimer = setTimeout(gomTips, 7000); } }
  varAktiv = aktiv;
  if (aktiv) {
    if (!redo) redo = storlek();
    if (redo && D) { const t = n / 1000; uppdatera(dt, t); ritaVatten(t); ritaOverlay(t); }
  }
  requestAnimationFrame(slinga);
}
requestAnimationFrame(slinga);
window.__bat = { bat, kam, strand, fritt, get bojar() { return bojar; }, get spar() { return spar; }, set spar(v) { spar = v; }, get mal() { return mal; }, get hall() { return hall; }, get splash() { return splash.length; }, gl: !!prog };
})();
