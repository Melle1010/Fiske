// ================= TURBO: har båten åkt i 10 sekunder utan att stanna går den 50 % fortare =================
// Det gäller alla båtar i alla världar, och tar slut när båten stannar. Byter man mål i farten fortsätter den. Ingen text och ingen knapp:
// det syns på vattnet. När turbon slår till rycker båten till och en ring av skum går ut, och sedan sprutar vattnet från fören, två vågor
// breder ut sig bakom båten och den drar ett långt vitt kölvatten. Kameran backar en aning, så att man ser lite längre fram.
//
// bat.js anropar:
//   steg(dt, b)      varje bild. b = { bat, vmax (högsta farten utan turbo), aker (på väg någonstans), kvar (så långt till målet) }
//   mer              1 eller 1,5: så många gånger fortare båten får gå just nu
//   ritaVatten(gl, v) skummet, på grafikkortet, ovanpå vattnet men under vassen och träden. Ett eget litet program som bara körs där skummet ligger
//   rita(ctx)        dropparna, ovanpå båten
//   gupp, lyft, vy   hur båten sträcks, hur högt den går (skuggan) och hur mycket kameran backar
(() => {
const EFTER = 10, MER = 1.5;                // sekunder utan stopp, och så många gånger fortare det går sedan
const TATT = .04, RING = 1.05;              // sekunder mellan kölvattnets punkter, och så länge ringen syns när turbon slår till
const liv = v => klamp(2.6 * Math.sqrt(760 / Math.max(v, 1)), 2.2, 4.4);      // sekunder skummet ligger kvar: längre efter en långsam båt, så att även den får ett långt kölvatten
const AKTER = 128, FOR = 96;                // från båtens mitt till aktern, och dit där fören klyver vattnet (världsenheter, båten är 300 lång)
const lugn = matchMedia('(prefers-reduced-motion: reduce)');      // då varken rycker båten eller backar kameran
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, slump = (a, b) => a + Math.random() * (b - a);

let tid = 0, pa = false, kraft = 0, sedan = 9, vy = 1;      // kraft = hur mycket som syns (0-1), sedan = sekunder sedan turbon slog till
let klocka = 0, sparT = 0, vag = 0, spar = [], ring = null, droppar = [], rest = 0;

function steg(dt, { bat, vmax, aker, kvar }) {
  klocka += dt; sedan += dt;
  if (bat.v > 8 || aker && tid && bat.v > 1) tid += dt; else { tid = 0; pa = false; }      // båten står still
  if (!aker) pa = false;                                                          // den bromsar in för att stanna
  // slår till på en raksträcka, inte mitt i en vändning eller när båten ändå är framme strax
  if (!pa && aker && tid > EFTER && bat.v > vmax * .6 && kvar > vmax * 1.3) tand(bat);
  const mal = pa ? sstep(.5, 1.12, bat.v / vmax) : 0;                             // i en tvär sväng går båten långsammare, och då skummar det mindre
  kraft += (mal - kraft) * Math.min(1, dt * (mal > kraft ? 6 : 3)); if (kraft < .004 && !mal) kraft = 0;
  vy += ((lugn.matches ? 1 : 1 - .09 * kraft) - vy) * Math.min(1, dt * 1.7); if (!kraft && vy > .9995) vy = 1;
  // kölvattnet: var båten har varit
  const c = Math.cos(bat.h), s = Math.sin(bat.h); vag += bat.v * dt; sparT += dt;
  if (kraft && sparT > TATT) { sparT = 0; spar.push({ x: bat.x - c * AKTER, y: bat.y - s * AKTER, h: bat.h, t0: klocka, k: kraft, s: vag, v: bat.v, liv: liv(bat.v) }); }
  while (spar.length && klocka - spar[0].t0 > spar[0].liv) spar.shift();
  if (ring && klocka - ring.t0 > RING) ring = null;
  // droppar från fören och aktern
  rest += kraft * dt * 58; for (; rest > 1; rest--) { const sida = Math.random() < .5 ? -1 : 1; droppe(bat, slump(FOR - 60, FOR + 8), sida * slump(24, 46), slump(-.42, .1) * bat.v, sida * slump(120, 330), slump(120, 260)); }
  for (const d of droppar) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.vz -= 620 * dt; const m = Math.exp(-1.5 * dt); d.vx *= m; d.vy *= m; }
  droppar = droppar.filter(d => d.z > 0);
}
// en droppe. f och l = var i båten (framåt, åt sidan), vf och vl = farten åt samma håll, vz = farten uppåt
function droppe(b, f, l, vf, vl, vz) {
  const c = Math.cos(b.h), s = Math.sin(b.h); if (droppar.length > 140) return;
  droppar.push({ x: b.x + c * f - s * l, y: b.y + s * f + c * l, vx: c * (vf + b.v * .55) - s * vl, vy: s * (vf + b.v * .55) + c * vl, z: 4, vz, r: slump(3.2, 8.5), t: 0 });
}
function tand(b) {
  pa = true; sedan = 0; ring = { x: b.x - Math.cos(b.h) * AKTER * .7, y: b.y - Math.sin(b.h) * AKTER * .7, h: b.h, t0: klocka };
  for (let i = 0; i < 54; i++) { const a = slump(-1, 1); droppe(b, -AKTER + slump(-10, 60), a * 44, -slump(.5, 1.5) * 420, a * slump(120, 460), slump(150, 420)); }
  const L = window.LJUD; if (L && L.turbo) L.turbo();
  if (window.VIBRATION && window.VIBRATION.turbo) window.VIBRATION.turbo();
}

// ---------------- skummet på vattnet ----------------
// Allt är band av trianglar: kölvattnet mitt bakom båten (sort 0), de två vågorna från fören (sort 1), och två rutor: vattnet som sprutar runt båten (sort 2)
// och ringen (sort 3). aP = plats (från kameran), tvärs över bandet (-1 till 1), ålder (0-1). aQ = styrka, sort, hur långt längs vägen, halva bredden
const VS = `attribute vec4 aP,aQ;uniform vec2 uRes,uCtr;uniform float uS;varying vec4 vP,vQ;
void main(){vP=aP;vQ=aQ;gl_Position=vec4((uCtr+vec2(aP.x,-aP.y)*uS)/uRes*2.-1.,0.,1.);}`;
const FS = () => `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define NOGA highp
#else
precision mediump float;
#define NOGA mediump
#endif
varying vec4 vP,vQ;uniform vec2 uCam,uBat,uRes,uKS;uniform NOGA sampler2D uD;uniform float uT,uNatt,uS;uniform vec3 uTon,uLyft;uniform sampler2D uN;
${window.KartNatur.LJUSKOD}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);vec4 h=texture2D(uN,(mod(i,256.)+.5)/256.);return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y);}
// skum: tre lager bubblor, vridna mot varandra. Det finaste tonas ut när det är mindre än ett par pixlar
const mat2 R=mat2(.8,.6,-.6,.8);
float skum(vec2 p){p+=(vec2(noise(p*.012),noise(p.yx*.012+31.))-.5)*60.;p=R*p;float n=noise(p*.022)*.38;p=R*p;n+=noise(p*.049+7.)*.34;p=R*p;return (n+mix(noise(p*.105+19.),.5,smoothstep(.12,.55,.105/uS))*.28-.5)*1.6+.5;}
void main(){
 vec2 p=vP.xy+uCam;float l=vP.z,a=vP.w,k=vQ.x,s=vQ.z,b=vQ.w,vit=0.,bla=0.,m=1.-l*l,n=skum(p);
 if(vQ.y<.5){                                                    // kölvattnet: tätt och vitt närmast båten, sedan spricker det upp till spets. Ljust turkost vatten med luft i ligger kvar längst
  float st=noise(vec2(s*.007,l*b*.06+3.)),g=mix(.02,.92,pow(a,.55)),r=abs(l)+(n-.5)*.35;
  vit=smoothstep(g,g+.30,n*.80+st*.30+m*.12-.10)*smoothstep(1.,.62,r)*(1.-a*a);
  vit=max(vit,smoothstep(.50,.74,r)*smoothstep(1.,.80,r)*smoothstep(.30+.5*a,.70+.5*a,n)*(1.-a));       // kanterna av fåran är vitare
  bla=smoothstep(1.,.35,r)*pow(1.-a,1.2)*.60;
 }else if(vQ.y<1.5){                                             // vågen från fören: skarp ytterkant (l = 1), och skum som rinner av den inåt
  float o=l+(n-.5)*.5,g=mix(.10,.80,pow(a,.7))+.42*smoothstep(.55,-.9,o);
  vit=smoothstep(g,g+.26,n)*smoothstep(.98,.72,o)*pow(1.-a,1.1);
  bla=smoothstep(-1.,.4,l)*smoothstep(1.,.7,l)*pow(1.-a,1.5)*.34;
 }else if(vQ.y<2.5){                                             // vattnet som sprutar ut åt båda sidor om fören. Här är vP.zw platsen i båten
  float f=${FOR}.+30.-vP.z,y=abs(vP.w),u=f/290.;
  if(f>0.&&u<1.){
   float inn=min(44.,8.+f*.62),ut=20.+f*.80-f*f*.00085,q=(y-inn)/max(ut-inn,5.);                          // q: 0 vid skrovet, 1 ytterst
   vec2 w=vec2(f-uT*900.,y*1.5+sign(vP.w)*90.);float r=noise(w*vec2(.014,.05))*.5+noise(w*vec2(.034,.11)+5.)*.5;
   vit=smoothstep(.72*u,.30+.72*u,r+.22*(1.-abs(q-.75)))*smoothstep(-.5,.1,q)*smoothstep(1.25,.80,q+.7*(r-.5))*smoothstep(0.,16.,f)*(1.-u*u);
   bla=smoothstep(1.2,.5,q)*smoothstep(0.,16.,f)*(1.-u)*.35;
  }
 }else{                                                          // ringen när turbon slår till: en våg med skum på kammen
  a=s;float r=length(vP.zw),R1=max(.03,1.-pow(1.-a,2.4))*.93+(n-.5)*.06*a,d=(r-R1)/(.035+.10*a);
  if(r<1.){vit=smoothstep(1.,.2,d)*smoothstep(-2.2+a,-.1,d)*smoothstep(.95*a-.1,.95*a+.35,n+.25*smoothstep(-1.,.2,d))*pow(1.-a,.7);
   bla=smoothstep(1.2,0.,d)*smoothstep(0.,1.,r/R1)*pow(1.-a,1.6)*.45;}
 }
 vec4 L=texture2D(uD,p/uKS);k*=smoothstep(-2.,20.,(L.r*65280.+L.g*255.-32896.)*.5+(n-.5)*24.);      // aldrig uppe på land (avståndet till stranden, samma bild som i bat.js)
 vit*=k;bla*=k;float A=vit+bla*(1.-vit);if(A<.004)discard;
 vec4 j=ljuskarta(vP.xy);float sol=(1.-j.g*.85)*(1.-j.a),h=clamp((n-skum(p+uSolR*13.))*1.1,-.22,.14);vec2 q=gl_FragCoord.xy/uRes-.5,nb=p-uBat;      // h: bubblorna är ljusare på sidan mot solen
 vec3 c=mix(vec3(.46,.86,.90),vec3(1.02,1.05,1.07)*(1.+h),vit/max(A,.001))*(.70+.30*sol);
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.09+.18*uNatt)*(uTon+uNatt*vec3(.30,.29,.20)*exp(-dot(nb,nb)/140000.))+uLyft;      // samma ton som vattnet (vattenTon i bat.js)
 gl_FragColor=vec4(min(c*(.94-.33*dot(q,q)),1.)*A,A);
}`;
let P = null, buf = null, data = new Float32Array(4096);
// Programmet byggs i bakgrunden medan båten åker, långt innan turbon slår till, så att det inte hackar då
function bygg(gl) {
  if (P && P.u) return P;
  if (P === null) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS());
    gl.attachShader(pr, v); gl.attachShader(pr, f); gl.bindAttribLocation(pr, 0, 'aP'); gl.bindAttribLocation(pr, 1, 'aQ'); gl.linkProgram(pr); P = { pr, f }; return null;
  }
  if (!P) return null;                                                            // gick inte att bygga: då syns bara dropparna
  const { pr, f } = P, sida = gl.getExtension('KHR_parallel_shader_compile'); if (gl.isContextLost() || sida && !gl.getProgramParameter(pr, sida.COMPLETION_STATUS_KHR)) return null;
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('turbo', gl.getShaderInfoLog(f)); P = false; return null; }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name; u[a] = gl.getUniformLocation(pr, a); }
  buf = gl.createBuffer(); return (P = { pr, u });
}
let n = 0;
const punkt = (x, y, l, a, k, sort, s, b) => { if (n + 8 > data.length) { const ny = new Float32Array(data.length * 2); ny.set(data); data = ny; } data[n] = x; data[n + 1] = y; data[n + 2] = l; data[n + 3] = a; data[n + 4] = k; data[n + 5] = sort; data[n + 6] = s; data[n + 7] = b; n += 8; };
// ett band längs punkterna q = [x, y, nx, ny, ålder, styrka, väg, halva bredden]
function band(q, sort) {
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], h = (o, l) => punkt(o[0] + o[2] * o[7] * l, o[1] + o[3] * o[7] * l, l, o[4], o[5], sort, o[6], o[7]); h(a, -1); h(a, 1); h(b, -1); h(b, -1); h(a, 1); h(b, 1); }
}
function ruta(x, y, h, x0, y0, x1, y1, sort, a, k, skala) {       // en ruta som följer riktningen h. Platsen i rutan delas med skala
  const c = Math.cos(h), s = Math.sin(h), i = (f, l) => punkt(x + c * f - s * l, y + s * f + c * l, f / skala, l / skala, k, sort, a, 0);
  i(x0, y0); i(x1, y0); i(x0, y1); i(x0, y1); i(x1, y0); i(x1, y1);
}
function ritaVatten(gl, v) {
  if (tid < 2 && !spar.length && !ring) return; const p = bygg(gl); if (!p || !(kraft || spar.length || ring)) return;
  const [cx, cy] = v.cam, b = window.__bat.bat; n = 0;
  if (spar.length || kraft) {
    // sist en punkt precis vid aktern, så att skummet alltid sitter ihop med båten
    const c = Math.cos(b.h), s = Math.sin(b.h), alla = [...spar, { x: b.x - c * AKTER * .8, y: b.y - s * AKTER * .8, h: b.h, t0: klocka, k: kraft, s: vag, v: b.v, liv: 3 }], mitt = [], sida = [[], []];
    for (const q of alla) {
      const T = klocka - q.t0, a = Math.min(1, T / q.liv), nx = -Math.sin(q.h), ny = Math.cos(q.h), x = q.x - cx, y = q.y - cy;
      mitt.push([x, y, nx, ny, a, q.k, q.s, 44 + 105 * (1 - Math.exp(-1.15 * T))]);
      const ut = 46 + (64 + q.v * .15) * T, a2 = T / (q.liv * .8); if (a2 < 1) for (const i of [0, 1]) { const g = i ? 1 : -1; sida[i].push([x + nx * ut * g, y + ny * ut * g, nx * g, ny * g, a2, q.k, q.s, 20 + 34 * T]); }
    }
    band(sida[0], 1); band(sida[1], 1); band(mitt, 0);
    if (kraft > .02) ruta(b.x - cx, b.y - cy, b.h, -170, -210, FOR + 34, 210, 2, 0, kraft, 1);
  }
  if (ring) ruta(ring.x - cx, ring.y - cy, ring.h, -470, -470, 470, 470, 3, (klocka - ring.t0) / RING, 1, 470);
  if (!n) return;
  gl.useProgram(p.pr); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
  window.KartNatur.satt(p.u, v); gl.uniform1i(p.u.uN, 0); gl.uniform1i(p.u.uD, 1); gl.uniform2fv(p.u.uKS, window.__bat.varld); gl.uniform2f(p.u.uRes, v.w, v.h); gl.uniform2fv(p.u.uCtr, v.ctr); gl.uniform2fv(p.u.uCam, v.cam); gl.uniform2fv(p.u.uBat, v.bat); gl.uniform1f(p.u.uS, v.s); gl.uniform1f(p.u.uT, klocka % 100);
  gl.uniform1f(p.u.uNatt, v.natt); gl.uniform3fv(p.u.uTon, v.ton); gl.uniform3fv(p.u.uLyft, v.lyft);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, n / 8); gl.disable(gl.BLEND); gl.disableVertexAttribArray(1);
}

// ---------------- ovanpå båten: dropparna ----------------
function rita(ctx) {
  if (!droppar.length) return;
  const N = window.DYGN, ljus = N ? N.ton.map(x => Math.min(1, x + .22 * N.morker)) : [1, 1, 1], farg = `rgb(${[250, 253, 255].map((x, i) => Math.round(x * ljus[i])).join()})`;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = farg;
  for (const d of droppar) {      // utdragna av farten. Högre upp är närmare kameran
    const x = d.x, y = d.y - d.z * .55, r = d.r * (1 + d.z * .006); ctx.globalAlpha = .92 * Math.min(1, d.z / 16) * Math.min(1, d.t * 14); ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d.vx * .022, y - (d.vy - d.vz * .55) * .022); ctx.stroke();
  }
  ctx.restore();
}

window.TURBO = {
  EFTER, MER, steg, ritaVatten, rita,
  get mer() { return pa ? MER : 1; }, get pa() { return pa; }, get tid() { return tid; }, get kraft() { return kraft; }, get vy() { return vy; }, get syns() { return !!(kraft || spar.length || ring || droppar.length); },
  // båten sträcks ut när turbon slår till och fjädrar tillbaka, och studsar sedan lätt på vågorna: [längden, bredden]
  get gupp() { if (!kraft || lugn.matches) return [1, 1]; const e = Math.exp(-4.2 * sedan), r = Math.sin(Math.min(sedan * 13, 40)) * e * .17 + .028 * kraft + Math.sin(klocka * 17) * .008 * kraft; return [1 + r, 1 - r * .45]; },
  get lyft() { return kraft * (9 + 2.5 * Math.sin(klocka * 17)); },      // den går högre i vattnet: skuggan hamnar längre bort
  // spelet laddade om sig självt medan båten åkte (uppdatering.js): turbon fortsätter utan att slå till en gång till
  fortsatt(t) { tid = t || 0; pa = tid > EFTER; },
  glom() { P = null; buf = null; },                                       // telefonen kastade ut grafikminnet
};
})();
