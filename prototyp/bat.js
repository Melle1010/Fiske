// ================= BÅT v3: helskärm, realistiskt vatten (WebGL), kamera följer båten =================
// Kort tryck = liten splash + båten åker dit. Håll inne = båten åker åt det hållet.
(() => {
const gl0 = document.getElementById('batGL');
const cv = document.getElementById('batCanvas');
if (!cv || !gl0) return;
const ctx = cv.getContext('2d');
const SJO_R = 1600;          // sjöns radie (världsenheter), mitten i (0,0)
const KANT = 74;             // båtens avstånd till stranden
const SYN = 875;             // zoom: (bredd + höjd) / 2 delat med SYN, så att stående och liggande skärm får samma zoom
const VMAX = 190, SVANG = 2.6;
const HALL_MS = 200, HALL_PX = 14;
const SPAR_N = 40, SPAR_DT = .08;   // kölvattnets minnespunkter

const bat = { x: 0, y: 0, h: -Math.PI / 2, v: 0 };
const kam = { x: 0, y: 0 };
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
uniform vec2 uRes,uCtr,uCam;uniform float uS,uT,uR;uniform vec4 uTr[${SPAR_N}];uniform vec4 uBoat;uniform sampler2D uN;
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
 float e=length((l-vec2(2.,0.))/vec2(65.,29.));
 f+=smoothstep(1.3,1.,e)*uBoat.w*(.7+smoothstep(15.,55.,l.x)*1.2);
 return f;}
void main(){
 vec2 fc=gl_FragCoord.xy;
 vec2 p=vec2(uCam.x+(fc.x-uCtr.x)/uS,uCam.y-(fc.y-uCtr.y)/uS);
 float edge=uR-length(p);
 float ang=atan(p.y,p.x);
 float swash=sin(uT*.8+ang*40.)*2.+sin(uT*.55-ang*23.)*3.+(noise(p*.03+uT*.08)-.5)*16.;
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
    for (const n of ['uRes', 'uCtr', 'uCam', 'uS', 'uT', 'uR', 'uTr', 'uBoat', 'uN']) U[n] = gl.getUniformLocation(prog, n);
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
const trData = new Float32Array(SPAR_N * 4);
function ritaVatten(t) {
  if (!prog) return;
  gl.viewport(0, 0, gl0.width, gl0.height);
  gl.uniform2f(U.uRes, gl0.width, gl0.height);
  gl.uniform2f(U.uCtr, W / 2 * GDPR, (H - CY) * GDPR);
  gl.uniform2f(U.uCam, kam.x, kam.y);
  gl.uniform1f(U.uS, S * GDPR);
  gl.uniform1f(U.uT, t % 1000);
  gl.uniform1f(U.uR, SJO_R);
  trData.fill(0);
  spar.forEach((q, i) => { trData.set([q.x, q.y, t - q.t0, q.s], i * 4); });
  gl.uniform4fv(U.uTr, trData);
  gl.uniform4f(U.uBoat, bat.x, bat.y, bat.h, Math.min(1, bat.v / VMAX));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------------- båten: förritad med skuggning ----------------
const PX = 6, OX = 68, OY = 26, BW = 124, BH = 52;
const sprite = document.createElement('canvas');
function ritaBatSprite() {
  sprite.width = BW * PX; sprite.height = BH * PX;
  const c = sprite.getContext('2d');
  c.setTransform(PX, 0, 0, PX, OX * PX, OY * PX);
  const yttre = new Path2D('M50 0 C44 -12 30 -20.5 8 -20.5 L-40 -19.5 Q-46 -19.5 -46 -13.5 L-46 13.5 Q-46 19.5 -40 19.5 L8 20.5 C30 20.5 44 12 50 0 Z');
  const inre = new Path2D('M40 0 C35 -8.5 25 -15.5 8 -15.5 L-38 -15 Q-42 -15 -42 -11 L-42 11 Q-42 15 -38 15 L8 15.5 C25 15.5 35 8.5 40 0 Z');
  const lg = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, f]) => g.addColorStop(o, f)); return g; };
  const rg = (x, y, r, st) => { const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); st.forEach(([o, f]) => g.addColorStop(o, f)); return g; };
  // motor: fäste, rigg och kåpa
  c.fillStyle = '#6d747c'; c.fillRect(-50, -4, 5, 8);
  c.fillStyle = lg(0, -9, 0, 9, [[0, '#4a5058'], [.35, '#2a2e34'], [1, '#0e1013']]);
  c.beginPath(); c.roundRect(-64, -8.5, 16, 17, 6); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-57, -4.5, 5.5, 2.2, 0, 0, 6.3); c.fill();
  c.fillStyle = '#c9302c'; c.fillRect(-62.5, -1, 13, 2);
  c.strokeStyle = '#1a1d21'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-50, 2); c.lineTo(-36, 9); c.stroke();
  c.strokeStyle = '#3b3f45'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-38, 8); c.lineTo(-34, 10); c.stroke();
  // skrov (glasfiber, rundad med ljus från vänster upp)
  c.fillStyle = lg(0, -20.5, 0, 20.5, [[0, '#c9d2da'], [.12, '#fbfcfd'], [.5, '#f1f4f6'], [.88, '#d5dce2'], [1, '#8f9ca8']]);
  c.fill(yttre);
  c.save(); c.clip(yttre);
  c.fillStyle = lg(-46, 0, 50, 0, [[0, 'rgba(0,0,0,.08)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.25)']]); c.fill(yttre);
  c.strokeStyle = 'rgba(31,79,128,.85)'; c.lineWidth = 2.4; c.stroke(yttre);   // marinblå list längs relingen
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8;
  c.beginPath(); c.moveTo(-40, -17.6); c.lineTo(8, -18.6); c.bezierCurveTo(28, -18.6, 41, -11, 47, -1); c.stroke();
  c.restore();
  c.strokeStyle = 'rgba(10,30,50,.25)'; c.lineWidth = .4; c.stroke(yttre);
  // insidan: trädurk med plankor och mjuk inre skugga
  c.save(); c.clip(inre);
  c.fillStyle = lg(0, -15, 0, 15, [[0, '#8a5a30'], [.5, '#b27a45'], [1, '#7d5029']]); c.fill(inre);
  for (let y = -14; y <= 14; y += 4) {
    c.fillStyle = `rgba(${y % 8 ? '255,220,170,.07' : '60,30,10,.08'})`; c.fillRect(-42, y, 84, 4);
    c.strokeStyle = 'rgba(50,25,8,.45)'; c.lineWidth = .35; c.beginPath(); c.moveTo(-42, y); c.lineTo(42, y); c.stroke();
  }
  for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(60,30,10,.12)'; c.lineWidth = .25; const y = -15 + Math.random() * 30, x = -42 + Math.random() * 80; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6 + Math.random() * 10, y + (Math.random() - .5) * .4); c.stroke(); }
  for (let k = 0; k < 6; k++) { c.strokeStyle = `rgba(20,10,0,${.1 - k * .014})`; c.lineWidth = 2 + k * 2.2; c.stroke(inre); }
  // toftar (sittbrädor)
  for (const x of [16, -16]) {
    c.fillStyle = 'rgba(30,15,5,.35)'; c.fillRect(x + 1.2, -16, 7, 33);
    c.fillStyle = lg(x, 0, x + 7, 0, [[0, '#d7a66d'], [.5, '#c18d55'], [1, '#93622f']]); c.fillRect(x, -16, 7, 32);
    c.strokeStyle = 'rgba(70,40,15,.5)'; c.lineWidth = .3; c.beginPath(); c.moveTo(x + 2.3, -16); c.lineTo(x + 2.3, 16); c.moveTo(x + 4.7, -16); c.lineTo(x + 4.7, 16); c.stroke();
  }
  // akterbänk
  c.fillStyle = lg(-42, 0, -32, 0, [[0, '#93622f'], [1, '#c99a62']]); c.fillRect(-42, -16, 9, 32);
  // spö som ligger i båten
  c.strokeStyle = '#1b1b1b'; c.lineWidth = .9; c.beginPath(); c.moveTo(-12, -11); c.lineTo(36, -3.5); c.stroke();
  c.strokeStyle = '#b98b55'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -11); c.lineTo(-3, -9.6); c.stroke();
  c.fillStyle = '#9aa3ab'; c.beginPath(); c.arc(-1, -9.4, 1.6, 0, 6.3); c.fill();
  // grönt betesask
  c.fillStyle = 'rgba(20,10,0,.35)'; c.beginPath(); c.roundRect(1, 4.6, 11, 7.5, 1.2); c.fill();
  c.fillStyle = lg(0, 3.5, 0, 11, [[0, '#4f9a5a'], [1, '#2c6a37']]); c.beginPath(); c.roundRect(0, 3.5, 11, 7.5, 1.2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(1, 4.2, 9, 1);
  c.restore();
  // klyss i fören
  c.fillStyle = lg(0, -2, 0, 2, [[0, '#f1f3f5'], [1, '#7c858e']]); c.beginPath(); c.roundRect(41, -3.2, 2.2, 6.4, 1); c.fill();
  // fiskaren: gul regnjacka, sydväst
  c.fillStyle = 'rgba(20,10,0,.35)'; c.beginPath(); c.ellipse(-35, 1.5, 8.5, 13, 0, 0, 6.3); c.fill();
  c.fillStyle = rg(-37, 0, 13, [[0, '#ffd75a'], [.6, '#f0b321'], [1, '#b37a0c']]);
  c.beginPath(); c.ellipse(-37, 0, 8, 12.5, 0, 0, 6.3); c.fill();
  c.strokeStyle = '#d99a14'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, 9); c.quadraticCurveTo(-31, 11, -35, 9.5); c.stroke();  // arm mot rorkulten
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(-34, 10, 1.6, 0, 6.3); c.fill();
  c.fillStyle = 'rgba(20,10,0,.3)'; c.beginPath(); c.arc(-35, 1.2, 7.4, 0, 6.3); c.fill();
  c.fillStyle = rg(-36, 0, 7.2, [[0, '#ffe07a'], [.7, '#f2b630'], [1, '#c08812']]); c.beginPath(); c.arc(-36, 0, 7, 0, 6.3); c.fill();
  c.fillStyle = rg(-36.2, -.2, 4.2, [[0, '#fff0b0'], [1, '#e3a81f']]); c.beginPath(); c.arc(-36.2, -.2, 4.1, 0, 6.3); c.fill();
}
ritaBatSprite();

function ritaBat(t) {
  const fart = Math.min(1, bat.v / VMAX);
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.rotate(bat.h + Math.sin(t * 1.9) * .018);
  const bob = 1.25 * (1 + Math.sin(t * 2.3) * .008);
  ctx.scale(bob, bob);
  ctx.shadowColor = 'rgba(0,18,35,.45)';
  ctx.shadowBlur = 10 * S * DPR;
  const so = 9 * S * DPR;
  ctx.shadowOffsetX = so * .62; ctx.shadowOffsetY = so * .78;
  ctx.drawImage(sprite, -OX, -OY, BW, BH);
  ctx.restore();
}

// ---------------- rörelse ----------------
const vinkel = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const innanfor = (x, y) => { const d = Math.hypot(x, y), m = SJO_R - KANT; return d <= m ? { x, y } : { x: x / d * m, y: y / d * m }; };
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
  const d = Math.hypot(nx, ny), m = SJO_R - KANT;
  if (d > m) { nx = nx / d * m; ny = ny / d * m; bat.v = Math.min(bat.v, Math.hypot(nx - bat.x, ny - bat.y) / Math.max(dt, 1e-4)); }
  bat.x = nx; bat.y = ny;
  const k = Math.min(1, dt * 3.5);
  kam.x += (bat.x - kam.x) * k; kam.y += (bat.y - kam.y) * k;
  sparT += dt;
  if (sparT > SPAR_DT) {
    sparT = 0;
    const s = Math.min(1, bat.v / VMAX);
    if (s > .06) spar.push({ x: bat.x - Math.cos(bat.h) * 52, y: bat.y - Math.sin(bat.h) * 52, t0: t, s });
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
  ritaBat(t);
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
    if (Math.hypot(p.x, p.y) < SJO_R) splash.push({ x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 });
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
    if (redo) { const t = n / 1000; uppdatera(dt, t); ritaVatten(t); ritaOverlay(t); }
  }
  requestAnimationFrame(slinga);
}
requestAnimationFrame(slinga);
window.__bat = { bat, kam, get spar() { return spar; }, set spar(v) { spar = v; }, get mal() { return mal; }, get hall() { return hall; }, get splash() { return splash.length; }, gl: !!prog };
})();
