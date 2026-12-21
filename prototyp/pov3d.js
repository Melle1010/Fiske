// ================= 3D-VY FRÅN GUBBENS ÖGON (experiment) =================
// När man kastar dyker kameran ner från 2D-vyn ovanifrån, hela vägen in i gubbens huvud, och världen blir 3D:
// man ser vattnet, stränderna, skogen och himlen, sitt eget spö och flötet. När fisken är uppe och fångstkortet
// stängts stiger kameran upp igen och 2D-vyn tar över.
// Läser båtens och fiskets läge från window.__bat (bat.js) varje bild. Själva fisket (napp, drillning, fångst)
// sköts fortfarande av bat.js, den här filen ritar det bara i 3D.
// Världen byggs från samma kartor som 2D-vyn: img/karta.png (via strand()), img/terrang.png, img/vatten.png, img/nyans.png.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';   // three.js r188 (MIT)

const B = () => window.__bat;
const scen = document.querySelector('.bat-scen');
if (scen) start();

function start() {
THREE.ColorManagement.enabled = false;        // färgerna skrivs som de ska synas (samma som 2D-shadern)

// ---------- canvas och renderare ----------
const cv = document.createElement('canvas');
cv.id = 'pov3d'; cv.setAttribute('aria-hidden', 'true');
const knapp = document.getElementById('batKasta');
scen.insertBefore(cv, knapp);                 // ovanpå 2D-vyn men under Kasta-knappen
const sluta = document.createElement('button');
sluta.className = 'knapp pov-sluta'; sluta.textContent = 'Sluta fiska';
sluta.addEventListener('click', e => { e.preventDefault(); B() && B().slutaFiska(); });
scen.appendChild(sluta);

let R;
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
catch (e) { console.warn('3D-vyn kunde inte starta', e); cv.remove(); sluta.remove(); return; }
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.setClearColor(0x9fc4e4);

const U = 5.1 / 200;          // meter per världsenhet (träekan är 200 enheter och 5,1 m lång)
const OGA = 1.12;             // ögonhöjd över vattnet (sittande i ekan)
const SOL = new THREE.Vector3(-.42, .74, -.52).normalize();   // samma sol som i 2D-vyn
const HORISONT = new THREE.Color(.80, .89, .96);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HORISONT, 120, 760);
const kamera = new THREE.PerspectiveCamera(60, 1, .05, 3000);
kamera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight(0xdbeaff, 0x5a6b4a, 1.25));
const sol = new THREE.DirectionalLight(0xfff4e0, 1.25);
sol.position.copy(SOL).multiplyScalar(100);
scene.add(sol);

// ---------- små verktyg ----------
const lerp = (a, b, k) => a + (b - a) * k;
const klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mjuk = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function brus(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), ux), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux), uy);
}
const fbm = (x, y) => brus(x, y) * .5 + brus(x * 2.1 + 5, y * 2.1) * .27 + brus(x * 4.3, y * 4.3 + 9) * .15 + brus(x * 8.7 + 2, y * 8.7) * .08;
function laddaPixlar(src) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res({ w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data, im }); };
    im.onerror = () => res(null);
    im.src = src;
  });
}
const PIX = {};
Promise.all(['terrang', 'vatten', 'nyans'].map(n => laddaPixlar('img/' + n + '.png').then(p => { PIX[n] = p; })));
// läs en bildkarta (0–1 per kanal) i världsposition (världsenheter)
function karta(namn, x, y) {
  const p = PIX[namn], b = B(); if (!p || !b) return [0, 0, 0];
  const [MW, MH] = b.varld;
  const gx = klamp(x / MW * p.w - .5, 0, p.w - 1.001), gy = klamp(y / MH * p.h - .5, 0, p.h - 1.001);
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, ut = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const i = (iy * p.w + ix) * 4 + c;
    ut[c] = lerp(lerp(p.d[i], p.d[i + 4], fx), lerp(p.d[i + p.w * 4], p.d[i + p.w * 4 + 4], fx), fy) / 255;
  }
  return ut;
}

// ---------- himlen ----------
const himmel = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uSol: { value: SOL }, uT: { value: 0 } },
  vertexShader: `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 uSol;uniform float uT;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);float y=d.y;
   vec3 c=mix(vec3(.80,.89,.96),vec3(.33,.58,.89),pow(clamp(y,0.,1.),.55));
   c=mix(c,vec3(.72,.80,.86),smoothstep(.0,-.2,y));
   float s=max(dot(d,uSol),0.);
   c+=vec3(1.,.93,.78)*(pow(s,900.)*3.+pow(s,40.)*.22+pow(s,6.)*.08);
   if(y>0.){vec2 q=d.xz/(y+.12)*1.3+vec2(uT*.004,0.);
    float m=smoothstep(.52,.78,fb(q));c=mix(c,mix(vec3(1.),vec3(.78,.83,.90),smoothstep(.6,.9,fb(q+.3))),m*.85*smoothstep(0.,.18,y));}
   gl_FragColor=vec4(c,1.);}`,
}));
himmel.frustumCulled = false; himmel.renderOrder = -1;
scene.add(himmel);

// ---------- terräng: hela kartan som höjdkarta, med sand, gräs, myr, berg och snö ----------
let terrang = null, hojd = null, TN = 0, TM = 0, TSTEG = 0, hojdTex = null, varldM = [1, 1];
function landHojd(d, T, x, y) {          // d = avstånd till stranden i meter (+ vatten), T = skog/berg/myr
  if (d > 0) return -Math.min(3.6, .25 + d * .11) - (fbm(x * .03, y * .03) - .5) * .5;
  const L = -d, n = fbm(x * .02, y * .02);
  return .25 + Math.min(L * .16, 5) * (.7 + .6 * n) + T[1] * 26 * sstep(2, 40, L) * (.6 + .7 * fbm(x * .012 + 3, y * .012)) + (brus(x * .15, y * .15) - .5) * .35 * sstep(0, 6, L);
}
function byggTerrang() {
  const b = B(), [MW, MH] = b.varld;
  TSTEG = b.VE * 4;                       // ett hörn var fjärde kartpixel (ungefär 2 m)
  TN = Math.round(MW / TSTEG) + 1; TM = Math.round(MH / TSTEG) + 1;
  varldM = [MW * U, MH * U];
  hojd = new Float32Array(TN * TM);
  const pos = new Float32Array(TN * TM * 3), col = new Float32Array(TN * TM * 3), ht = new Uint8Array(TN * TM * 4);
  const c = new THREE.Color();
  for (let j = 0; j < TM; j++) for (let i = 0; i < TN; i++) {
    const wx = i * TSTEG, wy = j * TSTEG, x = wx * U, y = wy * U;
    const d = b.strand(wx, wy) * U, T = karta('terrang', wx, wy);
    const h = landHojd(d, T, x, y), k = j * TN + i;
    hojd[k] = h;
    pos.set([x, h, y], k * 3);
    // färg
    const n = fbm(x * .05, y * .05), L = -d;
    if (d > 0) c.setRGB(.62, .55, .40).multiplyScalar(.75 + .3 * n);                      // sjöbotten
    else {
      const sand = new THREE.Color(.86, .78, .60).multiplyScalar(.9 + .15 * n);
      const grs = new THREE.Color().setRGB(lerp(.26, .42, n), lerp(.44, .60, n), lerp(.18, .25, n));
      grs.lerp(new THREE.Color(.56, .53, .32), sstep(.15, .6, T[2]));                       // myr
      grs.multiplyScalar(1 - .3 * sstep(.2, .7, T[0]));                                      // mörkare under skogen
      const berg = sstep(.22, .42, T[1] + (n - .5) * .25);
      const sten = new THREE.Color(.55, .53, .51).multiplyScalar(.85 + .3 * brus(x * .3, y * .3));
      c.copy(grs).lerp(sten, berg);
      c.lerp(new THREE.Color(.94, .96, .99), sstep(.72, .82, T[1] + (n - .5) * .15));      // snö
      c.lerp(sand.lerp(sten, berg), 1 - sstep(1.5, 5 + n * 4, L));                          // strand
    }
    col.set([c.r, c.g, c.b], k * 3);
    const hv = Math.round(klamp(-h / 4, 0, 1) * 255);
    ht[k * 4] = hv; ht[k * 4 + 3] = 255;
  }
  const idx = new Uint32Array((TN - 1) * (TM - 1) * 6);
  let q = 0;
  for (let j = 0; j < TM - 1; j++) for (let i = 0; i < TN - 1; i++) {
    const a = j * TN + i, bb = a + 1, cc = a + TN, dd = cc + 1;
    idx.set([a, cc, bb, bb, cc, dd], q); q += 6;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  terrang = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  scene.add(terrang);
  hojdTex = new THREE.DataTexture(ht, TN, TM, THREE.RGBAFormat);
  hojdTex.magFilter = hojdTex.minFilter = THREE.LinearFilter; hojdTex.needsUpdate = true;
  vatten.material.uniforms.uDjup.value = hojdTex;
  vatten.material.uniforms.uVarld.value.set(varldM[0], varldM[1]);
}
function hojdVid(x, y) {               // terrängens höjd i meter, x/y i meter
  if (!hojd) return 0;
  const gx = klamp(x / (TSTEG * U), 0, TN - 1.001), gy = klamp(y / (TSTEG * U), 0, TM - 1.001);
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, k = iy * TN + ix;
  return lerp(lerp(hojd[k], hojd[k + 1], fx), lerp(hojd[k + TN], hojd[k + TN + 1], fx), fy);
}

// ---------- skog och vass runt båten (byggs om när man kastar på ett nytt ställe) ----------
const MAX_GRAN = 5000, MAX_LOV = 2500, MAX_VASS = 5000;
const granG = (() => {
  const a = new THREE.ConeGeometry(.42, .62, 7).translate(0, .52, 0), b = new THREE.ConeGeometry(.3, .5, 7).translate(0, .8, 0);
  const s = new THREE.CylinderGeometry(.05, .07, .3, 5).translate(0, .15, 0);
  return slaIhop([a, b, s], [[.16, .34, .17], [.17, .36, .18], [.36, .27, .2]]);
})();
const lovG = (() => {
  const k = new THREE.IcosahedronGeometry(.36, 1).scale(1, 1.15, 1).translate(0, .66, 0);
  const s = new THREE.CylinderGeometry(.04, .06, .45, 5).translate(0, .22, 0);
  return slaIhop([k, s], [[.38, .58, .2], [.85, .83, .78]]);
})();
// slå ihop delar till en geometri med en färg per del (instansens färg gör varje träd lite ljusare/mörkare)
function slaIhop(delar, farger) {
  const pos = [], nor = [], col = [];
  delar.forEach((g0, i) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    const f = farger[i] || [1, 1, 1];
    for (let k = 0; k < g.attributes.position.count; k++) col.push(...f);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const granar = new THREE.InstancedMesh(granG, new THREE.MeshLambertMaterial({ vertexColors: true }), MAX_GRAN);
const lov = new THREE.InstancedMesh(lovG, new THREE.MeshLambertMaterial({ vertexColors: true }), MAX_LOV);
const vassG = new THREE.ConeGeometry(.022, 1, 4).translate(0, .5, 0);
const vass = new THREE.InstancedMesh(vassG, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x2a3010 }), MAX_VASS);
for (const m of [granar, lov, vass]) { m.count = 0; m.frustumCulled = false; scene.add(m); }
let skogVid = null;
function byggSkog(cx, cy) {                // cx, cy i meter
  skogVid = { x: cx, y: cy };
  const b = B(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  let ng = 0, nl = 0, nv = 0;
  const RAD = 280, STEG = 3.2;
  for (let gy = Math.floor((cy - RAD) / STEG); gy <= (cy + RAD) / STEG && ng < MAX_GRAN; gy++)
    for (let gx = Math.floor((cx - RAD) / STEG); gx <= (cx + RAD) / STEG; gx++) {
      const x = (gx + .1 + .8 * hash(gx, gy)) * STEG, y = (gy + .1 + .8 * hash(gy, gx + 7)) * STEG;
      const avst = Math.hypot(x - cx, y - cy);
      if (avst > RAD || x < 0 || y < 0 || x > varldM[0] || y > varldM[1]) continue;
      const d = b.strand(x / U, y / U) * U;
      if (d < -2.5) {                       // land: skog där terrang.r säger det
        const T = karta('terrang', x / U, y / U);
        const tat = T[0] * (1 - sstep(.7, .8, T[1])) * 1.1 + .04 * (1 - T[1]);
        if (hash(gx * 3 + 1, gy * 5 + 2) > tat) continue;
        const h = hojdVid(x, y), stor = 6 + 7 * hash(gx + 11, gy) + 3 * T[0];
        const ar = hash(gx, gy + 31) < .68 && ng < MAX_GRAN;
        if (!ar && nl >= MAX_LOV) continue;
        q.setFromAxisAngle(up, hash(gx + 5, gy + 5) * 6.28);
        s.set(stor * (ar ? .9 : 1.05) * (.85 + .3 * hash(gy, gx)), stor, stor * (ar ? .9 : 1.05) * (.85 + .3 * hash(gx + 2, gy)));
        p.set(x, h - .2, y);
        m.compose(p, q, s);
        const v = .75 + .4 * hash(gx + 9, gy + 3);
        if (ar) { c.setRGB(v, v * (.95 + .1 * hash(gy, gx + 4)), v); granar.setMatrixAt(ng, m); granar.setColorAt(ng++, c); }
        else { c.setRGB(lerp(.75, 1.25, hash(gx, gy + 1)) * v, lerp(.85, 1.1, hash(gy, gx + 1)) * v, v); lov.setMatrixAt(nl, m); lov.setColorAt(nl++, c); }
      } else if (d > .5 && avst < 170 && nv < MAX_VASS - 30) {   // vass i grunt vatten vid stranden
        const V = karta('vatten', x / U, y / U);
        if (V[0] < .3 || hash(gx + 3, gy + 8) > V[0] * 1.4) continue;
        for (let k = 0; k < 26; k++) {        // en tuva med strån
          const a = hash(gx * 7 + k, gy) * 6.28, r = Math.sqrt(hash(gx, gy * 3 + k)) * 1.6;
          const sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r, hh = 1.2 + 1.1 * hash(k, gx + gy);
          q.setFromEuler(new THREE.Euler((hash(k, gx) - .5) * .35, 0, (hash(gy, k) - .5) * .35));
          s.set(1.4, hh + .6, 1.4); p.set(sx, -.6, sy); m.compose(p, q, s);
          const v = hash(k + 3, gy);
          c.setRGB(lerp(.30, .62, v), lerp(.42, .60, v), lerp(.16, .30, v));
          vass.setMatrixAt(nv, m); vass.setColorAt(nv++, c);
        }
      }
    }
  granar.count = ng; lov.count = nl; vass.count = nv;
  for (const im of [granar, lov, vass]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
}

// ---------- vattnet: vågor, spegling av stranden och himlen, grunt vatten vid stranden ----------
function vagKarta() {                      // upprepande höjdkarta (summa av periodiska vågor) -> normalkarta
  const N = 256, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  const vag = [];
  for (let i = 0; i < 28; i++) { const a = hash(i, 3) * 6.28, k = 1 + Math.floor(hash(i, 7) * 9); vag.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), hash(i, 11) * 6.28, 1 / (k * .7 + 1)]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0; for (const [kx, ky, f, a] of vag) s += Math.sin((kx * x + ky * y) / N * 6.2832 + f) * a;
    h[y * N + x] = s;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    const n = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize(), i = (y * N + x) * 4;
    d[i] = (n.x * .5 + .5) * 255; d[i + 1] = (n.y * .5 + .5) * 255; d[i + 2] = n.z * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
const spegel = new THREE.WebGLRenderTarget(256, 256, { type: THREE.UnsignedByteType });
const vatten = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  fog: false,
  uniforms: {
    uT: { value: 0 }, uSpegel: { value: spegel.texture }, uNorm: { value: vagKarta() }, uDjup: { value: null }, uVarld: { value: new THREE.Vector2(1, 1) },
    uRes: { value: new THREE.Vector2(1, 1) }, uKam: { value: new THREE.Vector3() }, uSol: { value: SOL },
    uDjupF: { value: new THREE.Color(.10, .30, .42) }, uFog: { value: HORISONT }, uFogN: { value: 120 }, uFogF: { value: 760 },
  },
  vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vW;uniform float uT,uFogN,uFogF;uniform sampler2D uSpegel,uNorm,uDjup;uniform vec2 uRes,uVarld;uniform vec3 uKam,uSol,uDjupF,uFog;
  vec3 nk(vec2 p){vec3 n=texture2D(uNorm,p).xyz*2.-1.;return n;}
  void main(){
   vec2 p=vW.xz;float dist=length(uKam-vW);
   // två lager vågor som rör sig åt olika håll, plus långa dyningar; tonas ut på avstånd (annars flimmer)
   vec3 n1=nk(p*.11+vec2(uT*.018,uT*.011)),n2=nk(p*.043*vec2(1.,1.3)-vec2(uT*.009,-uT*.014)),n3=nk(p*.31+vec2(-uT*.03,uT*.04));
   vec2 g=n1.xy*.55+n2.xy*.75+n3.xy*.3*smoothstep(25.,4.,dist);
   g*=mix(1.,.25,smoothstep(20.,260.,dist));
   vec3 n=normalize(vec3(g.x,1.,g.y));
   vec3 v=normalize(uKam-vW);
   // djup från terrängen (0 = strand, 1 = 4 m eller djupare)
   float dj=texture2D(uDjup,p/uVarld).r;
   float fr=.025+.975*pow(1.-max(dot(n,v),0.),5.);
   vec2 su=gl_FragCoord.xy/uRes+n.xz*vec2(.06,.10)*(1./(1.+dist*.04)+.15);
   vec3 sp=texture2D(uSpegel,su).rgb;
   vec3 grunt=uDjupF*1.25+vec3(.17,.30,.24);
   vec3 kropp=mix(mix(vec3(.62,.66,.52),grunt,smoothstep(0.,.12,dj)),uDjupF,smoothstep(.05,.7,dj));
   kropp*=.62+.3*max(dot(n,uSol),0.);
   vec3 c=mix(kropp,sp,clamp(fr*1.5+.05,0.,.92));
   vec3 r=reflect(-v,n);float s=max(dot(r,uSol),0.);
   c+=vec3(1.,.95,.82)*(pow(s,700.)*2.2+pow(s,60.)*.18);
   // skum mot stranden
   float sk=smoothstep(.06,0.,dj)*(.45+.55*sin(dist*.0+p.x*.9+p.y*.7+uT*1.4)*.5+.25);
   c=mix(c,vec3(.95,.98,1.),clamp(sk,0.,1.)*.6);
   c=mix(c,uFog,smoothstep(uFogN,uFogF,dist));
   gl_FragColor=vec4(c,1.);}`,
}));
vatten.frustumCulled = false;
scene.add(vatten);

// ---------- båten: bilden ovanifrån som durk + sidor som byggs från bildens kontur ----------
const batGrupp = new THREE.Group(); scene.add(batGrupp);
let batId = null;
const bildCache = {};
function byggBat(info) {
  batId = info.bild;
  while (batGrupp.children.length) { const c = batGrupp.children.pop(); c.geometry.dispose(); }
  const p = bildCache[info.bild] || (bildCache[info.bild] = laddaPixlar(info.bild));
  p.then(px => {
    if (!px || batId !== info.bild) return;
    const L = info.lang / 100, BR = 2, mitt = info.mitt / 100;           // meter
    const tex = new THREE.Texture(px.im); tex.needsUpdate = true; tex.anisotropy = 4;
    const durk = new THREE.Mesh(new THREE.PlaneGeometry(L, BR).rotateX(-Math.PI / 2).translate(L / 2 - mitt, .1, 0),
      new THREE.MeshLambertMaterial({ map: tex, alphaTest: .5, transparent: false }));
    batGrupp.add(durk);
    // konturen: halva bredden i varje kolumn (där bilden inte är genomskinlig)
    const N = 48, kont = [];
    let medel = [0, 0, 0], nm = 0;
    for (let i = 0; i <= N; i++) {
      const u = .01 + .98 * i / N, x = Math.round(u * (px.w - 1));
      let topp = -1;
      for (let y = 0; y < px.h / 2; y++) if (px.d[(y * px.w + x) * 4 + 3] > 128) { topp = y; break; }
      if (topp < 0) continue;
      const hb = (px.h / 2 - topp) / px.h * BR;
      kont.push([u * L - mitt, hb]);
      const k = ((topp + 3) * px.w + x) * 4; medel[0] += px.d[k]; medel[1] += px.d[k + 1]; medel[2] += px.d[k + 2]; nm++;
    }
    medel = medel.map(v => v / nm / 255);
    // sidorna: från strax under vattnet upp till relingen, som stiger lite mot fören
    const pos = [], nor = [], col = [];
    const ytter = new THREE.Color(...medel), inner = new THREE.Color(...medel).multiplyScalar(.72), reling = new THREE.Color(...medel).multiplyScalar(.55);
    const topp = x => .46 + Math.pow(klamp((x + mitt - L * .55) / (L * .45), 0, 1), 2) * .2;
    const fyra = (a, b, c, d, f, n) => { for (const v of [a, b, c, a, c, d]) { pos.push(...v); col.push(f.r, f.g, f.b); nor.push(...n); } };
    for (const sida of [1, -1]) for (let i = 0; i < kont.length - 1; i++) {
      const [x0, w0] = kont[i], [x1, w1] = kont[i + 1], t0 = topp(x0), t1 = topp(x1);
      const nx = -(w1 - w0) * sida, n = new THREE.Vector3(nx, 0, sida * (x1 - x0)).normalize().toArray();
      const ut = (x, w, y, e) => [x, y, (w + e) * sida];
      fyra(ut(x0, w0, -.08, .02), ut(x1, w1, -.08, .02), ut(x1, w1, t1, .03), ut(x0, w0, t0, .03), ytter, n);          // utsidan
      fyra(ut(x0, w0, .1, -.03), ut(x0, w0, t0, -.03), ut(x1, w1, t1, -.03), ut(x1, w1, .1, -.03), inner, n.map(v => -v)); // insidan
      fyra(ut(x0, w0, t0, -.035), ut(x0, w0, t0, .035), ut(x1, w1, t1, .035), ut(x1, w1, t1, -.035), reling, [0, 1, 0]); // relingen
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    batGrupp.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  });
}

// gubben ovanifrån (syns bara i början och slutet av kameraåket, medan man ser båten uppifrån)
const GUBBE = { siktar: [230, 145, 170, 50], kastar: [280, 110, 45, 50], vantar: [285, 120, 45, 50], drillar: [270, 170, 50, 50], sitter: [120, 90, 45, 45] };
const gubbTex = {};
const tl = new THREE.TextureLoader();
for (const k in GUBBE) { gubbTex[k] = tl.load('img/gubbe/' + k + '.webp'); }
const gubbe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
gubbe.renderOrder = 2; scene.add(gubbe);
let gubbBild = '';
function stallGubbe(k) {
  if (k === gubbBild) return; gubbBild = k;
  const [w, h, cx, cy] = GUBBE[k];
  gubbe.geometry.dispose();
  gubbe.geometry = new THREE.PlaneGeometry(w / 100, h / 100).rotateX(-Math.PI / 2).translate((w / 2 - cx) / 100, 0, (h / 2 - cy) / 100);
  gubbe.material.map = gubbTex[k]; gubbe.material.needsUpdate = true;
}

// ---------- spöet och händerna (sitter fast i kameran) ----------
function rutigTex() {                       // röd-svart rutig jacka (gubbe C)
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#b3241f'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(20,10,12,.55)'; x.fillRect(0, 0, 22, 64); x.fillRect(0, 0, 64, 22);
  x.fillStyle = 'rgba(20,10,12,.45)'; x.fillRect(0, 0, 22, 22);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 64; i += 4) x.fillRect(i, 0, 1, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.magFilter = THREE.NearestFilter;
  return t;
}
const hand = new THREE.Group(); scene.add(hand);
const SPO_N = 24;
const spoG = new THREE.BufferGeometry();
const spoPos = new Float32Array((SPO_N + 1) * 7 * 3), spoCol = new Float32Array((SPO_N + 1) * 7 * 3);
{
  const idx = [];
  for (let i = 0; i < SPO_N; i++) for (let k = 0; k < 6; k++) { const a = i * 7 + k, b = a + 7; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  spoG.setIndex(idx);
  spoG.setAttribute('position', new THREE.BufferAttribute(spoPos, 3));
  spoG.setAttribute('color', new THREE.BufferAttribute(spoCol, 3));
  for (let i = 0; i <= SPO_N; i++) {
    const kork = i / SPO_N < .14, c = kork ? [.72, .55, .36] : i % 6 === 0 && i < SPO_N * .8 ? [.85, .8, .7] : [.16, .22, .20];
    for (let k = 0; k < 7; k++) spoCol.set(c, (i * 7 + k) * 3);
  }
}
const spo = new THREE.Mesh(spoG, new THREE.MeshLambertMaterial({ vertexColors: true }));
spo.frustumCulled = false; scene.add(spo);
const rulle = new THREE.Group();
{
  const m = new THREE.MeshLambertMaterial({ color: 0x3a3f45 });
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .022, 16).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xb9bec4 }));
  sp.position.set(0, -.045, 0);
  const fot = new THREE.Mesh(new THREE.BoxGeometry(.008, .035, .015).translate(0, -.02, 0), m);
  const vev = new THREE.Mesh(new THREE.BoxGeometry(.035, .006, .006).translate(.03, -.045, 0), m);
  rulle.add(sp, fot, vev);
}
scene.add(rulle);
const arm = new THREE.Group();
{
  const jacka = new THREE.MeshLambertMaterial({ map: rutigTex(), emissive: 0x2a0a08 }), hud = new THREE.MeshLambertMaterial({ color: 0xf0b890, emissive: 0x3a2014 });
  const arm1 = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .5, 6, 12), jacka); arm1.name = 'arm';
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10).scale(1.05, .9, 1.3), hud); n1.name = 'hand';
  
  const mudd = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .05, 14), new THREE.MeshLambertMaterial({ color: 0x2a2224 })); mudd.name = 'mudd';
  arm.add(arm1, n1, mudd);
}
scene.add(arm);
const lina = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf1f0e6, transparent: true, opacity: .85 }));
lina.frustumCulled = false; scene.add(lina);

// flötet (lite större än i verkligheten så att det syns bra)
const flote = new THREE.Group();
{
  const vit = new THREE.MeshLambertMaterial({ color: 0xf6f3ea }), rod = new THREE.MeshLambertMaterial({ color: 0xd8312a, emissive: 0x3a0806 });
  const kropp = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12).scale(1, 1.4, 1), vit);
  const topp = new THREE.Mesh(new THREE.SphereGeometry(.071, 16, 8, 0, 6.29, 0, 1.6).scale(1, 1.4, 1), rod);
  topp.position.y = .002;
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.008, .01, .16, 6).translate(0, .16, 0), rod);
  flote.add(kropp, topp, ant);
  flote.scale.setScalar(1.8);
}
scene.add(flote);
// ringar på vattnet
const ringar = [];
for (let i = 0; i < 4; i++) {
  const r = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  r.renderOrder = 1; scene.add(r); ringar.push(r);
}
// stänk
const STANK = 160;
const stank = { p: new Float32Array(STANK * 3), v: new Float32Array(STANK * 3), liv: new Float32Array(STANK), i: 0 };
const stankG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stank.p, 3));
const prick = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const stankP = new THREE.Points(stankG, new THREE.PointsMaterial({ size: .07, map: prick, transparent: true, depthWrite: false, color: 0xf4fbff }));
stankP.frustumCulled = false; scene.add(stankP);
function plaska(x, y, z, n, kraft) {
  for (let k = 0; k < n; k++) {
    const i = stank.i++ % STANK, a = Math.random() * 6.28, r = Math.random() * kraft;
    stank.p.set([x, y, z], i * 3); stank.v.set([Math.cos(a) * r, kraft * (1.2 + Math.random() * 1.6), Math.sin(a) * r], i * 3);
    stank.liv[i] = 1;
  }
}

// fisken som dras upp: en siluett i sällsynthetens färg (samma som i 2D-vyn)
const SIL_FARG = ['#8a96a6', '#2fb35a', '#2a7fd4', '#8a4fd6', '#f07a1e', '#f5c21b', null];
const fiskForm = (() => {
  const s = new THREE.Shape(), L = 1;
  s.moveTo(.5 * L, 0);
  s.quadraticCurveTo(.32 * L, .26 * L, -.12 * L, .17 * L); s.quadraticCurveTo(-.24 * L, .12 * L, -.3 * L, .05 * L);
  s.lineTo(-.5 * L, .22 * L); s.quadraticCurveTo(-.43 * L, 0, -.5 * L, -.22 * L); s.lineTo(-.3 * L, -.05 * L);
  s.quadraticCurveTo(-.24 * L, -.12 * L, -.12 * L, -.17 * L); s.quadraticCurveTo(.32 * L, -.26 * L, .5 * L, 0);
  const f = new THREE.Shape(); f.moveTo(.08, .2); f.quadraticCurveTo(-.02, .36, -.16, .3); f.lineTo(-.14, .16);
  return [s, f];
})();
const fisk = new THREE.Mesh(new THREE.ShapeGeometry(fiskForm), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false }));
const glod = new THREE.Sprite(new THREE.SpriteMaterial({ map: prick, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
fisk.add(glod); glod.scale.setScalar(2.4); glod.position.z = -.01;
fisk.visible = false; scene.add(fisk);

// bojarna vid barriären ute till havs
const bojG = new THREE.SphereGeometry(.45, 16, 10);
const bojM = new THREE.InstancedMesh(bojG, new THREE.MeshLambertMaterial({ color: 0xd9342b }), 600);
bojM.count = 0; bojM.frustumCulled = false; scene.add(bojM);
let bojarKlara = false;

// ---------- läge ----------
const POV = { aktiv: false, tacker: false };
window.POV3D = POV;
let p = 0, alfa = 0, inne = false, ut = false, fore = 0, fasFore = '', fasT = 0;
let stod = null;                            // där gubben sitter och åt vilket håll han tittar, låst under hela kastet
let floteMal = null, sanktFlote = 0;
const FISKE = { siktar: 1, kastar: 1, vantar: 1, napp: 1, drillar: 1, upp: 1 };

function storlek() {
  const w = scen.clientWidth, h = scen.clientHeight;
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  R.setPixelRatio(dpr); R.setSize(w, h, false);
  kamera.aspect = w / h;
  kamera.fov = w < h ? 68 : 52;              // stående skärm: lite vidare, så att relingen och spöet syns
  kamera.updateProjectionMatrix();
  const bw = Math.max(1, Math.round(w * dpr / 2)), bh = Math.max(1, Math.round(h * dpr / 2));
  spegel.setSize(bw, bh);
  vatten.material.uniforms.uRes.value.set(w * dpr, h * dpr);
  return { w, h };
}
let mat = { w: 1, h: 1 };
new ResizeObserver(() => { mat = storlek(); }).observe(scen);

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function lokalt(v) { return v.clone().applyQuaternion(kamera.quaternion).add(kamera.position); }

function laseStod() {
  const b = B(), fp = b.fiskPos, bat = b.bat, CMm = b.CM * U;   // meter per cm
  const c = Math.cos(bat.h), s = Math.sin(bat.h);
  const lx = fp.x * CMm, ly = fp.y * CMm;
  const x = bat.x * U + c * lx - s * ly, y = bat.y * U + s * lx + c * ly;
  const a = bat.h + fp.r;
  // ögonen lite in mot båtens mitt (han sitter på toften), så att relingen syns nertill
  stod = { x: x - Math.cos(a) * .2, y: y - Math.sin(a) * .2, a, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) };
  // flötet landar en bit ut (längre än i 2D-vyn så att det syns bra mot horisonten), men aldrig på land
  let avst = 9;
  while (avst > 3 && b.strand((x + Math.cos(a) * avst) / U, (y + Math.sin(a) * avst) / U) * U < 1.2) avst -= 1;
  floteMal = { x: x + Math.cos(a) * avst, y: y + Math.sin(a) * avst };
  if (!skogVid || Math.hypot(skogVid.x - x, skogVid.y - y) > 60) byggSkog(x, y);
  // vattnets färg i området där man fiskar (samma nyans som i 2D-vyn)
  const ny = karta('nyans', bat.x, bat.y);
  if (PIX.nyans) vatten.material.uniforms.uDjupF.value.setRGB(ny[0], ny[1], ny[2]);
}
// våghöjd vid flötet (enkla dyningar, ungefär som vattnets normalkarta)
const vag = (x, y, t) => Math.sin(x * .9 + t * 1.6) * .025 + Math.sin(y * 1.3 - t * 1.25) * .02 + Math.sin((x + y) * 2.1 + t * 2.4) * .01;

function uppdateraSpo(t, f, fas, ft) {
  // spöet i kamerans koordinater: handtaget nere till höger, toppen ut och upp mot vattnet
  // handtaget så långt ut till höger som skärmen tillåter (stående mobil är smal)
  const th = Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2), tw = th * kamera.aspect;
  const grepp = V3(Math.min(.22, .6 * tw * .62), -Math.min(.36, .6 * th * .5), -.6);
  let lyft = .55, sid = -.12, bojd = 0;
  if (fas === 'siktar') { const k = mjuk(klamp(ft / .7, 0, 1)); lyft = lerp(.55, 1.9, k); sid = lerp(-.12, .02, k); }
  else if (fas === 'kastar') { const k = mjuk(klamp(ft / .45, 0, 1)); lyft = lerp(1.9, .38, k); sid = lerp(.02, -.15, k); }
  else if (fas === 'vantar' || fas === 'napp') { lyft = .42 + Math.sin(t * .8) * .012; sid = -.15; }
  else if (fas === 'drillar') { lyft = .78 + Math.sin(t * 6.1) * .05; bojd = .32 + Math.sin(t * 9.3) * .07; sid = -.1 + Math.sin(t * 3.7) * .08; }
  else if (fas === 'upp') { const k = klamp(ft / 2, 0, 1); lyft = lerp(.8, 1.05, mjuk(Math.min(1, k * 2))); bojd = .25 * (1 - k); }
  const dir = V3(sid, lyft, -1).normalize();
  const L = 2.5;
  const topp0 = grepp.clone().addScaledVector(dir, L);
  // böj: toppen dras ner mot linan
  const topp = topp0.clone().add(V3(0, -bojd * 1.1, -bojd * .2));
  const mitt = grepp.clone().addScaledVector(dir, L * .55).add(V3(0, -bojd * .2, 0));
  const kurva = new THREE.QuadraticBezierCurve3(grepp.clone().addScaledVector(dir, -.35), mitt, topp);
  const ax = V3(0, 0, 0), ay = V3(0, 0, 0), tang = V3(0, 0, 0);
  for (let i = 0; i <= SPO_N; i++) {
    const u = i / SPO_N, pt = kurva.getPoint(u); kurva.getTangent(u, tang);
    ax.crossVectors(tang, V3(0, 1, 0)).normalize(); ay.crossVectors(ax, tang).normalize();
    const r = u < .14 ? .017 : lerp(.011, .0025, (u - .14) / .86);
    for (let k = 0; k < 7; k++) {
      const a = k / 6 * 6.2832, q = pt.clone().addScaledVector(ax, Math.cos(a) * r).addScaledVector(ay, Math.sin(a) * r);
      lokalt(q).toArray(spoPos, (i * 7 + k) * 3);
    }
  }
  spoG.attributes.position.needsUpdate = true; spoG.computeVertexNormals(); spoG.computeBoundingSphere();
  // rullen under handtaget
  const rp = kurva.getPoint(.2); kurva.getTangent(.2, tang);
  rulle.position.copy(lokalt(rp));
  rulle.quaternion.copy(kamera.quaternion).multiply(new THREE.Quaternion().setFromUnitVectors(V3(1, 0, 0), tang));
  // armen och handen som håller handtaget
  const hp = kurva.getPoint(.07);
  const axel = grepp.clone().add(V3(.26, -.62, .5)), riktn = hp.clone().sub(axel), len = riktn.length();
  const armM = arm.getObjectByName('arm'), handM = arm.getObjectByName('hand'), mudd = arm.getObjectByName('mudd');
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), riktn.clone().normalize());
  armM.position.copy(axel.clone().addScaledVector(riktn, .45)); armM.quaternion.copy(q); armM.scale.set(1, (len * .9) / .65, 1);
  mudd.position.copy(axel.clone().addScaledVector(riktn, .93)); mudd.quaternion.copy(q);
  handM.position.copy(hp.clone().add(V3(.012, -.01, .01))); handM.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), tang));
  arm.position.copy(kamera.position); arm.quaternion.copy(kamera.quaternion);
  return lokalt(topp);
}

function uppdatera(t, dt) {
  const b = B(), f = b.fiske, fas = f.fas, kort = b.kortOppet;
  if (fas !== fasFore) { fasFore = fas; fasT = 0; } else fasT += dt;
  const vill = !!FISKE[fas] || (inne && kort);
  if (vill && !inne) {                       // kastet börjar: dyk ner i gubbens huvud
    if (!terrang && PIX.terrang && b.redo) byggTerrang();
    if (!terrang) return;
    if (!bojarKlara && b.bojar.length) {
      const m = new THREE.Matrix4(); b.bojar.forEach((o, i) => { m.makeTranslation(o.x * U, .1, o.y * U); bojM.setMatrixAt(i, m); });
      bojM.count = Math.min(600, b.bojar.length); bojM.instanceMatrix.needsUpdate = true; bojarKlara = true;
    }
    laseStod(); inne = true; ut = false; fisk.visible = false;
    const bn = b.batNu(); if (bn.bild !== batId) byggBat(bn);
  }
  if (!vill && inne) { inne = false; ut = true; }
  // p: 0 = ovanifrån (som 2D-vyn), 1 = gubbens ögon. alfa: hur mycket 3D-vyn syns.
  if (inne) { p = Math.min(1, p + dt / 2.1); alfa = Math.max(alfa, sstep(.1, .3, p)); }
  else if (ut) { p = Math.max(0, p - dt / (fas === 'ror' ? .7 : 1.25)); if (p < .12) alfa = Math.max(0, alfa - dt / .25); if (alfa <= 0) { ut = false; p = 0; } }
  POV.aktiv = inne || (ut && alfa > 0);
  POV.tacker = alfa >= 1 && p > .02;
  cv.style.opacity = alfa;
  cv.style.visibility = alfa > 0 ? 'visible' : 'hidden';
  sluta.classList.toggle('syns', inne && p > .9 && (fas === 'vantar' || fas === 'napp') && !kort);
  if (alfa <= 0 || !stod) return false;

  // ---------- kameran ----------
  const bat = b.bat, k = mjuk(p);
  // båten gungar (samma rytm som i 2D-vyn)
  const gung = Math.sin(t * 1.9) * .018, rull = Math.sin(t * 1.3) * .025 + Math.sin(t * 2.7) * .01, hiv = Math.sin(t * 2.3) * .035;
  // höjden ovanifrån som motsvarar 2D-vyns zoom
  const synH = mat.h / (b.skala || 1) * U;
  const hTopp = synH / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2);
  const hNu = Math.exp(lerp(Math.log(hTopp), Math.log(OGA), Math.pow(k, .8))) + hiv * k;
  const k2 = sstep(.25, 1, p);              // vridningen kommer lite efter dyket
  const kx = lerp(b.kam.x * U, stod.x, sstep(0, .6, p)), kz = lerp(b.kam.y * U, stod.y, sstep(0, .6, p));
  kamera.position.set(kx, hNu, kz);
  let dyaw = stod.yaw; while (dyaw > Math.PI) dyaw -= 6.2832; while (dyaw < -Math.PI) dyaw += 6.2832;
  kamera.rotation.set(lerp(-Math.PI / 2, -.13, k2), lerp(0, dyaw, k2), rull * k2);
  kamera.updateMatrixWorld();
  himmel.position.copy(kamera.position);
  himmel.material.uniforms.uT.value = t;

  // båten
  batGrupp.position.set(bat.x * U, hiv * .9, bat.y * U);
  batGrupp.rotation.set(0, -(bat.h + gung), 0);
  batGrupp.rotateX(rull * .9);
  // gubben ovanifrån syns bara högt upp
  const gk = fas === 'napp' || fas === 'upp' ? 'vantar' : GUBBE[fas] ? fas : 'sitter';
  stallGubbe(gk);
  gubbe.position.set(stod.x, .75, stod.y); gubbe.rotation.set(0, -stod.a, 0);
  gubbe.material.opacity = sstep(6, 14, hNu); gubbe.visible = gubbe.material.opacity > .01;
  // spöet, handen och linan syns när man är nere
  const nere = p > .8;
  spo.visible = rulle.visible = arm.visible = nere;
  const topp = uppdateraSpo(t, f, fas, fasT);

  // flötet
  let fp = null, dopp = 0;
  const fx = floteMal.x, fz = floteMal.y;
  if (fas === 'siktar' && nere) fp = topp.clone().add(V3(0, -.35, 0));
  else if (fas === 'kastar' && nere) {
    const q = klamp(fasT / .55, 0, 1), start = topp.clone();
    fp = V3(lerp(start.x, fx, q), lerp(start.y, 0, q) + Math.sin(q * Math.PI) * 2.2, lerp(start.z, fz, q));
    if (q >= 1 && sanktFlote === 0) { sanktFlote = 1; }
  } else if (fas === 'vantar' || fas === 'napp' || fas === 'drillar') {
    if (fasFore === 'vantar' && sanktFlote === 1) { sanktFlote = 2; plaska(fx, 0, fz, 14, .9); }
    if (fas === 'napp') dopp = Math.max(0, Math.sin(fasT * 11)) * (fasT > .8 ? 1 : .55);
    let x = fx, z = fz;
    if (fas === 'drillar') {               // fisken drar runt under ytan
      x += Math.sin(t * 2.3) * 1.1 + Math.sin(t * 5.1) * .25; z += Math.cos(t * 1.7) * .9; dopp = 1.6;
      if (Math.random() < dt * 18) plaska(x, 0, z, 3, 1.1 + Math.random());
    }
    fp = V3(x, vag(x, z, t) - dopp * .09, z);
    if (fas === 'napp' && Math.random() < dt * 6 * dopp) plaska(x, 0, z, 2, .6);
  }
  if (fas !== 'kastar' && fas !== 'vantar' && fas !== 'napp' && fas !== 'drillar') sanktFlote = 0;
  flote.visible = !!fp && fas !== 'drillar';
  if (fp) { flote.position.copy(fp); flote.rotation.set(Math.sin(t * 1.7) * .12 + dopp * .2, 0, Math.cos(t * 1.3) * .12); }
  // ringar runt flötet
  ringar.forEach((r, i) => {
    const syns = fp && (fas === 'vantar' || fas === 'napp' || fas === 'drillar');
    r.visible = !!syns; if (!syns) return;
    const fart = fas === 'vantar' ? .35 : 1.1, q = (t * fart + i / ringar.length) % 1;
    r.position.set(fp.x, .01, fp.z);
    r.scale.setScalar(.08 + q * (fas === 'drillar' ? 1.6 : .8));
    r.material.opacity = (1 - q) * (fas === 'vantar' ? .35 : .7);
  });
  // linan: från spötoppen till flötet (eller fisken), slak när man väntar, sträckt när man drillar
  const lp = lina.geometry.attributes.position.array;
  let slut = fp;
  if (fas === 'upp' && fisk.visible) slut = fisk.position;
  lina.visible = !!slut && nere;
  if (slut) {
    const slak = fas === 'drillar' || fas === 'upp' ? .02 : fas === 'kastar' ? .1 : .5;
    for (let i = 0; i < 40; i++) {
      const u = i / 39;
      tmp.lerpVectors(topp, slut, u); tmp.y -= Math.sin(u * Math.PI) * slak * Math.min(1, topp.distanceTo(slut) / 6);
      if (fas === 'drillar') tmp.y += Math.sin(u * Math.PI * 3 + t * 30) * .004;
      tmp.toArray(lp, i * 3);
    }
    lina.geometry.attributes.position.needsUpdate = true;
  }

  // fisken dras upp och flyger mot kameran
  if (fas === 'upp') {
    if (!fisk.visible) {
      fisk.visible = true; fisk.userData.fran = fp ? fp.clone() : V3(fx, 0, fz);
      plaska(fisk.userData.fran.x, 0, fisk.userData.fran.z, 40, 1.6);
      const n = klamp(f.niva || 0, 0, 6);
      fisk.userData.n = n;
      if (SIL_FARG[n]) fisk.material.color.set(SIL_FARG[n]);
      glod.visible = n >= 3; if (SIL_FARG[n]) glod.material.color.set(SIL_FARG[n]);
    }
    const q = klamp(fasT / 2, 0, 1), e = mjuk(q), fran = fisk.userData.fran;
    const mal = lokalt(V3(0, -.05, -1.6));
    fisk.position.set(lerp(fran.x, mal.x, e), lerp(0, mal.y, e) + Math.sin(q * Math.PI) * 1.1, lerp(fran.z, mal.z, e));
    fisk.quaternion.copy(kamera.quaternion);
    fisk.rotateZ(Math.sin(t * 18) * .35 * (1 - q * .6) + .3);
    fisk.scale.setScalar(.55 * (1 + Math.sin(q * Math.PI) * .25));
    if (fisk.userData.n === 6) { const c = new THREE.Color().setHSL((t * .66) % 1, .95, .58); fisk.material.color.copy(c); glod.material.color.copy(c); glod.visible = true; }
    if (Math.random() < dt * 25 * (1 - q)) plaska(fisk.position.x, fisk.position.y, fisk.position.z, 1, .2);
  } else if (!kort) fisk.visible = false;

  // stänk
  for (let i = 0; i < STANK; i++) {
    if (stank.liv[i] <= 0) { stank.p[i * 3 + 1] = -99; continue; }
    stank.liv[i] -= dt * 1.4;
    stank.v[i * 3 + 1] -= 9.8 * dt;
    for (let c = 0; c < 3; c++) stank.p[i * 3 + c] += stank.v[i * 3 + c] * dt;
    if (stank.p[i * 3 + 1] < -.05) stank.liv[i] = 0;
  }
  stankG.attributes.position.needsUpdate = true;
  vatten.position.set(Math.round(kamera.position.x / 100) * 100, 0, Math.round(kamera.position.z / 100) * 100);
  const u = vatten.material.uniforms; u.uT.value = t; u.uKam.value.copy(kamera.position);
  // dimman på avstånd minskar när man är högt upp (annars blir allt grått ovanifrån)
  const dimma = Math.max(1, hNu / 8);
  scene.fog.near = 120 * dimma; scene.fog.far = 760 * dimma; u.uFogN.value = scene.fog.near; u.uFogF.value = scene.fog.far;
  return true;
}

function rita() {
  // spegelbilden: hela världen speglad i vattenytan, ritad från samma kamera (halv upplösning)
  vatten.visible = false; gubbe.visible = false;
  const dolda = [spo, rulle, arm, lina];
  const synligt = dolda.map(o => o.visible); dolda.forEach(o => { o.visible = false; });
  scene.scale.y = -1; scene.updateMatrixWorld();
  R.clippingPlanes = [new THREE.Plane(V3(0, -1, 0), .02)];
  R.setRenderTarget(spegel); R.render(scene, kamera);
  R.setRenderTarget(null); R.clippingPlanes = [];
  scene.scale.y = 1; scene.updateMatrixWorld();
  dolda.forEach((o, i) => { o.visible = synligt[i]; });
  vatten.visible = true; gubbe.visible = gubbe.material.opacity > .01;
  R.render(scene, kamera);
}

function slinga(n) {
  requestAnimationFrame(slinga);
  const dt = Math.min(.05, (n - fore) / 1000); fore = n;
  const b = B();
  if (!b || !b.redo || !document.getElementById('vy-bat').classList.contains('aktiv')) { if (alfa > 0) { alfa = 0; inne = ut = false; p = 0; cv.style.visibility = 'hidden'; POV.aktiv = POV.tacker = false; sluta.classList.remove('syns'); } return; }
  if (uppdatera(n / 1000, dt)) rita();
}
requestAnimationFrame(slinga);
// för test: stega fram utan requestAnimationFrame
POV.steg = (t, dt) => { if (uppdatera(t, dt)) rita(); };
POV.lage = () => ({ p, alfa, inne, ut });
}
