// ================= BOSSARNAS EFFEKTER I 3D: NIVÅ 2 OCH 3 =================
// En boss på nivå 1 ser ut som en vanlig fisk, bara jättestor. På nivå 2 lyser den, och på nivå 3 får den också taggar och en egen storm.
// Varje boss har sitt eget element (BOSSAR i boss.js), så att ingen är lik någon annan:
//   eld    glödande sprickor och gnistor      nivå 3: förkolnad, med flammor längs ryggen och röd himmel
//   is     frost som gnistrar och kall dimma  nivå 3: iskristaller på ryggen, snöstorm och isflak i vattnet
//   blixt  strömmar som rusar längs kroppen   nivå 3: spetsar på ryggen, blixtar från himlen och mörka moln
// Mönstret på kroppen ligger i en liten bild (karta) som räknas ut en gång, så grafikkortet behöver bara rita den och få den att röra sig.
// Bilderna på korten (img/boss/*-2.webp och *-3.webp) är tagna av samma modell: boss/bilder.cjs. Kör den om något här ändras.
(() => {
// f1 = färgen på skenet, f2 = det ljusaste, ton = kroppens färg under mönstret, natt = vad himlen och vattnet mörknar till under kampen
const ELEMENT = {
  eld: { typ: 0, f1: [1, .36, .05], f2: [1, .86, .36], ton: { 2: [.8, .27, .1], 3: [.24, .13, .11] }, natt: { 2: [.72, .55, .48], 3: [.4, .2, .17] }, oga: 0xffc23a },
  is: { typ: 1, f1: [.3, .72, 1], f2: [.93, 1, 1], ton: { 2: [.6, .84, 1], 3: [.26, .52, .86] }, natt: { 2: [.66, .76, .9], 3: [.3, .43, .62] }, oga: 0x9af0ff },
  blixt: { typ: 2, f1: [.45, .4, 1], f2: [.82, .95, 1], ton: { 2: [.36, .4, .66], 3: [.16, .15, .3] }, natt: { 2: [.62, .62, .78], 3: [.2, .2, .34] }, oga: 0xc9b8ff },
};
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, S = Math.random, spann = (a, b) => a + S() * (b - a);
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function tal(fro) { let n = fro; return () => { n = (n * 48271) % 2147483647; return n / 2147483647; }; }      // samma mönster varje gång

// ---------------- mönstret på kroppen ----------------
// röd = det som lyser starkast, grön = det mjuka skenet runt om, blå = olika för olika ställen (så att inte allt pulserar i takt)
function sudda(F, w, h, r) {
  const G = new Float32Array(F.length);
  for (let varv = 0; varv < 2; varv++) for (const [A, B, n, m, sn, sm] of [[F, G, h, w, w, 1], [G, F, w, h, 1, w]]) for (let i = 0; i < n; i++) {
    let s = 0; for (let j = -r; j <= r; j++) s += A[i * sn + klamp(j, 0, m - 1) * sm];
    for (let j = 0; j < m; j++) { B[i * sn + j * sm] = s / (2 * r + 1); s += A[i * sn + Math.min(m - 1, j + r + 1) * sm] - A[i * sn + Math.max(0, j - r) * sm]; }
  }
  return F;
}
// sprickor eller fasetter: varje punkt hör till det närmaste fröet. Ger avståndet till kanten och cellens tal. drag = utdragna på längden, sned = lutar, vrid = hur krokiga kanterna är
function celler(w, h, cell, fro, drag = 1, sned = 0, vrid = 0) {
  const m1 = moln(w, h, cell * .8, fro + 1), m2 = moln(w, h, cell * .8, fro + 2), nx = Math.ceil((w / drag + h * sned + vrid * 2) / cell) + 3, ny = Math.ceil((h + vrid * 2) / cell) + 3, s = tal(fro), P = Array.from({ length: nx * ny }, (_, i) => [((i % nx) - 1 + s()) * cell, (Math.floor(i / nx) - 1 + s()) * cell, s()]);
  const kant = new Float32Array(w * h), nr = new Float32Array(w * h);
  for (let v_ = 0; v_ < h; v_++) for (let u_ = 0; u_ < w; u_++) {
    const n_ = v_ * w + u_, x = u_ / drag + v_ * sned + m1[n_] * vrid * 2, y = v_ + m2[n_] * vrid * 2;
    const cx = Math.floor(x / cell) + 1, cy = Math.floor(y / cell) + 1; let a = 1e9, b = 1e9, v = 0;
    for (let j = Math.max(0, cy - 1); j <= Math.min(ny - 1, cy + 1); j++) for (let i = Math.max(0, cx - 1); i <= Math.min(nx - 1, cx + 1); i++) { const p = P[j * nx + i], d = Math.hypot(p[0] - x, p[1] - y); if (d < a) { b = a; a = d; v = p[2]; } else if (d < b) b = d; }
    kant[n_] = (b - a) / cell; nr[n_] = v;
  }
  return { kant, nr };
}
function moln(w, h, cell, fro) { const s = tal(fro), F = new Float32Array(w * h).map(() => 0), nx = Math.ceil(w / cell) + 2, P = Array.from({ length: nx * (Math.ceil(h / cell) + 2) }, s); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = Math.floor(x / cell), j = Math.floor(y / cell), u = sstep(0, 1, x / cell - i), v = sstep(0, 1, y / cell - j); F[y * w + x] = lerp(lerp(P[j * nx + i], P[j * nx + i + 1], u), lerp(P[(j + 1) * nx + i], P[(j + 1) * nx + i + 1], u), v); } return F; }
function karta(sort, w, h, lykta) {            // w × h = bildens form, här i mindre skala. lykta = [x, y, radie] på en fisk som bär på ett ljus (0–1 av bildens bredd och höjd, radien av bredden)
  const c = document.createElement('canvas'); h = c.height = Math.round(520 * h / w); w = c.width = 520;
  const x = c.getContext('2d', { willReadFrequently: true }), n = w * h; let R = new Float32Array(n), B = moln(w, h, 46, 7), G;
  if (sort === 'eld') {
    const stora = celler(w, h, 38, 11, 1.5, .25, 17), sma = celler(w, h, 17, 19, 1.3, 0, 9), grov = moln(w, h, 26, 5);      // stora sprickor, och små som bara finns här och var
    for (let i = 0; i < n; i++) R[i] = Math.max(sstep(.02 + .15 * grov[i], .01, stora.kant[i]), sstep(.12, .02, sma.kant[i]) * sstep(.5, .75, grov[i]) * .7);
    G = sudda(R.slice(), w, h, 5).map((v, i) => v * 1.7 + sstep(.55, .95, B[i]) * .3);
  } else if (sort === 'is') {
    const { kant, nr } = celler(w, h, 19, 23, 2.3, .6, 4), fin = celler(w, h, 10, 31, 1.6, -.4, 3);      // långa sneda skärvor med fin frost i
    for (let i = 0; i < n; i++) { R[i] = Math.max(sstep(.09, .01, kant[i]), sstep(.1, .02, fin.kant[i]) * .35); B[i] = nr[i]; }
    G = R.map((v, i) => .08 + .55 * nr[i] * nr[i] + .16 * B[i] * fin.nr[i]);
  } else {                                     // blixtar: taggiga linjer från stjärt till nos, med grenar
    const s = tal(17); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineJoin = 'bevel';
    const linje = (px, py, vx, vy, langd, tjock, gren) => {
      x.lineWidth = tjock; x.beginPath(); x.moveTo(px, py);
      for (let l = 0; l < langd;) { const d = 7 + s() * 15; l += d; px += vx * d + (s() - .5) * 5; py += vy * d + (s() - .5) * 15; x.lineTo(px, py); if (gren && s() < .3) { x.stroke(); const upp = s() < .5 ? -1 : 1; linje(px, py, .55, upp * .8, 18 + s() * 34, tjock * .55, false); x.lineWidth = tjock; x.beginPath(); x.moveTo(px, py); } }
      x.stroke();
    };
    for (let i = 0; i < 7; i++) linje(-5, h * (.2 + i * .1), 1, 0, w * 1.05, i % 2 ? 1.8 : 2.8, true);
    const px = x.getImageData(0, 0, w, h).data; for (let i = 0; i < n; i++) R[i] = px[i * 4] / 255;
    G = sudda(R.slice(), w, h, 5).map(v => v * 2.2);
  }
  if (lykta) for (let i = 0; i < n; i++) { const k = sstep(lykta[2], lykta[2] * .6, Math.hypot(i % w / w - lykta[0], (Math.floor(i / w) / h - lykta[1]) * h / w)); R[i] = Math.max(R[i] * (1 - k), k); G[i] = Math.max(G[i] * (1 - k), k); B[i] = Math.max(B[i], k); }      // hela lyktan lyser, och skenet runt den får inga sprickor
  const bild = x.createImageData(w, h); for (let i = 0; i < n; i++) { bild.data[i * 4] = R[i] * 255; bild.data[i * 4 + 1] = Math.min(255, G[i] * 255); bild.data[i * 4 + 2] = B[i] * 255; bild.data[i * 4 + 3] = 255; }
  x.putImageData(bild, 0, 0); return c;
}

// ---------------- former på ryggen ----------------
const BOJ = 'float u_=clamp(.5-p.x/uL,0.,1.);p.z+=uBoj*u_*u_*sin(uFas-u_*2.6);';      // samma böjning som kroppen (VERTEX i boss.js)
const FLAMMA_V = `uniform float uBoj,uFas,uL,uT,uLut;attribute vec2 aF;varying vec2 vF;varying vec3 vW;
#include <clipping_planes_pars_vertex>
void main(){vec3 p=position;float v=aF.y;p.x-=v*v*uLut;p.z+=sin(uT*7.+aF.x*3.)*.09*v;${BOJ}vF=aF;
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <clipping_planes_vertex>
}`;
const FLAMMA_F = `uniform sampler2D uBrus;uniform float uT,uKraft;varying vec2 vF;varying vec3 vW;
#include <clipping_planes_pars_fragment>
void main(){
 #include <clipping_planes_fragment>
 float a=texture2D(uBrus,vec2(vF.x*.17,vF.y*.3-uT*.5)).r,b=texture2D(uBrus,vec2(vF.x*.5+.3,vF.y*.62-uT*1.15)).g;
 float f=(a*.85+b*.55+.16-vF.y*1.2)*uKraft,k=smoothstep(.14,.44,f)*smoothstep(0.,.17,vF.y+.01)*smoothstep(-.1,.15,vW.y);
 vec3 c=mix(vec3(.7,.05,0.),vec3(1.,.36,.03),smoothstep(.16,.42,f));c=mix(c,vec3(1.,.8,.26),smoothstep(.42,.72,f));c=mix(c,vec3(1.,.97,.78),smoothstep(.78,1.1,f));
 gl_FragColor=vec4(c*k,k*.85);}`;
const TAGG_V = `uniform float uBoj,uFas,uL;attribute float aH;varying float vH;varying vec3 vN,vW;
#include <clipping_planes_pars_vertex>
void main(){vec3 p=position;${BOJ}vH=aH;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <clipping_planes_vertex>
}`;
const TAGG_F = `uniform vec3 uSol,uF1,uF2;uniform float uTyp,uT;varying float vH;varying vec3 vN,vW;
#include <clipping_planes_pars_fragment>
void main(){
 #include <clipping_planes_fragment>
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 float d=max(dot(N,uSol),0.),fr=pow(1.-max(dot(N,V),0.),2.),s=pow(max(dot(reflect(-V,N),uSol),0.),24.);vec3 c;
 if(uTyp<.5)c=mix(vec3(1.,.45,.08),vec3(.10,.06,.055)*(1.+d*1.5),smoothstep(.02,.5,vH+.06*sin(uT*3.+vW.x*4.)))+vec3(1.,.4,.1)*fr*.35;
 else if(uTyp<1.5)c=mix(vec3(.22,.55,.92),vec3(.74,.94,1.),vH*.65+d*.35)+vec3(.8,.95,1.)*fr*.55+s*.9;
 else c=mix(vec3(.12,.12,.24)*(1.+d*1.6)+uF1*fr*.5,uF2,smoothstep(.5,1.,vH)*(.72+.28*sin(uT*17.+vW.x*9.)))+s*.4;
 gl_FragColor=vec4(c,1.);}`;
// rygg = kroppens form från stjärt till nos: [x, mitten y, halva höjden, halva bredden] (byggKropp i boss.js)
function flammor(THREE, rygg, langd) {
  const pos = [], f = [], idx = [], R = 6, L = rygg.slice(4, -5), n = L.length;
  for (const z of [-1, 0, 1]) {
    const start = pos.length / 3;
    L.forEach(([x, y, hh, br], i) => { const q = i / (n - 1), H = .16 * langd * Math.pow(Math.sin(Math.PI * (.12 + .8 * q)), .8) * (z ? .72 : 1); for (let k = 0; k <= R; k++) { const v = k / R; pos.push(x, y + hh * .86 + v * H, z * (br * .5 + v * H * .38)); f.push(x + z * 2.7, v); } });
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < R; k++) { const p = start + i * (R + 1) + k, q = p + R + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(f, 2)); g.setIndex(idx); return g;
}
// Spetsar längs ryggen: iskristaller (tjocka, åt alla håll), svarta taggar i elden och strömförande spetsar
const TAGGAR = { eld: { antal: 15, hojd: .075, tjock: .2, spretar: .15, midja: .35 }, is: { antal: 30, hojd: .115, tjock: .21, spretar: .95, midja: .62 }, blixt: { antal: 13, hojd: .1, tjock: .13, spretar: 0, midja: .3 } };
function taggar(THREE, rygg, langd, sort) {
  const T = TAGGAR[sort], pos = [], nor = [], hj = [], s = tal(41), SID = 5, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nn = new THREE.Vector3(), upp = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let i = 0; i < T.antal; i++) {
    const q = (i + .5) / T.antal, [x, y, hh, br] = rygg[Math.round(lerp(5, rygg.length - 9, q))], v = (s() - .5) * 2 * T.spretar, H = langd * T.hojd * (.35 + .75 * Math.sin(Math.PI * (.1 + .75 * q))) * (.65 + s() * .6), r = H * T.tjock;
    upp.set(-.55 - s() * .25, Math.cos(v), Math.sin(v)).normalize(); e1.set(0, 0, 1).cross(upp).normalize(); e2.crossVectors(upp, e1);
    const bas = [x, y + Math.cos(v) * hh * .9, Math.sin(v) * br * .9], vrid = s() * 6;
    const punkt = (k, h, rad, ut) => { const w = vrid + k / SID * 6.2832; return ut.set(bas[0], bas[1], bas[2]).addScaledVector(upp, h * H).addScaledVector(e1, Math.cos(w) * rad).addScaledVector(e2, Math.sin(w) * rad); };
    const yta = (P, H3) => { nn.crossVectors(e1c.subVectors(P[1], P[0]), e2c.subVectors(P[2], P[0])).normalize(); P.forEach((p, j) => { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); hj.push(H3[j]); }); };
    const e1c = new THREE.Vector3(), e2c = new THREE.Vector3(), d = new THREE.Vector3(), M = T.midja, rm = sort === 'is' ? 1.12 : .72;
    for (let k = 0; k < SID; k++) {
      punkt(k, -.12, r, a); punkt(k + 1, -.12, r, b); punkt(k, M, r * rm, c); punkt(k + 1, M, r * rm, d); yta([a, b, c], [0, 0, M]); yta([b, d, c], [0, M, M]);
      const topp = new THREE.Vector3(...bas).addScaledVector(upp, H); yta([c, d, topp], [M, M, 1]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(hj, 1)); return g;
}
// det som bossen lämnar efter sig på vattnet: brinnande fläckar, isflak eller ringar av ström
function sparbild(sort) {
  const c = document.createElement('canvas'), n = c.width = c.height = 128, x = c.getContext('2d'), s = tal(9); x.translate(64, 64);
  if (sort === 'is') {
    x.lineJoin = 'round'; const P = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, r = 40 + s() * 18; return [Math.cos(a) * r, Math.sin(a) * r]; });
    x.beginPath(); P.forEach(p => x.lineTo(...p)); x.closePath(); const g = x.createLinearGradient(-50, -50, 50, 50); g.addColorStop(0, '#f4fcff'); g.addColorStop(1, '#8fd0f5'); x.fillStyle = g; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke();
    x.lineWidth = 1.6; x.strokeStyle = 'rgba(40,120,190,.55)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(...P[i * 2]); x.lineTo((s() - .5) * 20, (s() - .5) * 20); x.lineTo(...P[(i * 2 + 5) % 9]); x.stroke(); }
  } else for (let i = 0; i < 34; i++) {
    const a = s() * 6.283, r = s() * 42, w = sort === 'eld' ? 5 + s() * 13 : 2 + s() * 4, g = x.createRadialGradient(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(a) * r, w); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128);
    if (sort === 'blixt' && i < 9) { let px = 0, py = 0; x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 0); for (let k = 1; k < 7; k++) { px = Math.cos(a) * k * 9 + (s() - .5) * 12; py = Math.sin(a) * k * 9 + (s() - .5) * 12; x.lineTo(px, py); } x.stroke(); }
  }
  return c;
}

// ---------------- delas med sagofiskarna (sagaeffekter.js) ----------------
// ett sken: ljust i mitten och mjukt ut mot ingenting (h.prick är en jämn rund prick)
function glodbild(THREE) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(Math.pow(1 - i / 10, 2.2)).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
// Himlen, skogen och vattnet mörknar runt bossen: en yta över hela bilden som bara gör det som redan är ritat mörkare. Bossen ritas efter och
// behåller sitt ljus. I spegelbilden gör den ingenting, för den läggs ändå på vattnet sedan. styrka() = 0–1
function nattduk(THREE, styrka) {
  const uN = { uFarg: { value: new THREE.Vector3(1, 1, 1) }, uK: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: uN,
    vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 uFarg;uniform float uK;varying vec2 vP;void main(){gl_FragColor=vec4(mix(vec3(1.),uFarg,uK*(.78+.22*min(1.,dot(vP,vP)))),1.);}' }));
  mesh.onBeforeRender = (r, scen) => { uN.uK.value = scen.scale.y < 0 ? 0 : styrka() * (1 - .8 * (window.DYGN ? window.DYGN.morker : 0)); };      // på natten är det redan mörkt
  return { mesh, uN };
}
// taggiga band av ström som alltid är vända mot kameran. rita(nr, från, till, bredd, hur taggigt, styrka, hur högt det välver sig)
function blixtband(THREE, h, uF1, antal, SEG = 12) {
  const bP = new Float32Array(antal * (SEG + 1) * 6), bS = new Float32Array(antal * (SEG + 1) * 4), bIdx = [];
  for (let b = 0; b < antal; b++) for (let i = 0; i <= SEG; i++) { const p = (b * (SEG + 1) + i) * 2; bS[p * 2] = -1; bS[p * 2 + 2] = 1; if (i < SEG) bIdx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  const bG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(bP, 3)).setAttribute('aS', new THREE.BufferAttribute(bS, 2)); bG.setIndex(bIdx);
  const mesh = new THREE.Mesh(bG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide, uniforms: { uF1 }, vertexShader: 'attribute vec2 aS;varying vec2 vS;void main(){vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uF1;varying vec2 vS;void main(){float d=abs(vS.x),k=smoothstep(.26,.1,d),g=pow(1.-d,2.)*.8;gl_FragColor=vec4((uF1*g+vec3(1.,1.,1.)*k)*vS.y,k*vS.y*.6);}' }));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
  function rita(nr, fran, till, bred, tagg, styrka, hojd) {
    const o = nr * (SEG + 1); v1.subVectors(till, fran);
    const lang = v1.length(); v3.copy(fran).sub(h.kamera.position).cross(v1).normalize();     // åt sidan, sett från kameran
    for (let i = 0; i <= SEG; i++) {
      const q = i / SEG, m = Math.sin(q * Math.PI), j = (S() - .5) * lang * tagg * Math.min(1, m * 3), w = bred * (.45 + .55 * m);
      v2.copy(fran).addScaledVector(v1, q).addScaledVector(v3, j); v2.y += m * hojd + (S() - .5) * lang * tagg * .5 * Math.min(1, m * 3);
      for (const s of [0, 1]) { v4.copy(v2).addScaledVector(v3, s ? w : -w); bP.set([v4.x, v4.y, v4.z], (o + i) * 6 + s * 3); bS[((o + i) * 2 + s) * 2 + 1] = styrka; }
    }
  }
  function slack(nr) { const o = nr * (SEG + 1) * 4; for (let i = 0; i <= SEG; i++) bS[o + i * 4 + 1] = bS[o + i * 4 + 3] = 0; }
  return { mesh, rita, slack, klar() { for (const a of ['position', 'aS']) bG.attributes[a].needsUpdate = true; } };
}

// ---------------- allt tillsammans ----------------
// h = samma som till bygg3D i boss.js, u = kroppens uniforms, boss = gruppen som kroppen sitter i
function bygg(THREE, h, u, boss) {
  const f1 = u.uF1.value, f2 = u.uF2.value, premul = { transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide };
  const tom = () => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const lagg = (o, ordning, var_ = h.scene) => { o.renderOrder = ordning; o.visible = false; o.frustumCulled = false; var_.add(o); return o; };
  const spegla = o => { h.speglad(o); o.userData.spegel.uniforms = o.material.uniforms; return o; };
  const glod = glodbild(THREE);
  const brus = (() => { const n = 64, d = new Uint8Array(n * n * 4), A = [8, 16].map((r, k) => { const s = tal(3 + k), P = Array.from({ length: r * r }, s); return (x, y) => { x *= r / n; y *= r / n; const i = Math.floor(x), j = Math.floor(y), a = sstep(0, 1, x - i), b = sstep(0, 1, y - j), q = (p, o) => P[(o % r) * r + p % r]; return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); }; }); for (let i = 0; i < n * n; i++) { d[i * 4] = A[0](i % n, Math.floor(i / n)) * 255; d[i * 4 + 1] = A[1](i % n, Math.floor(i / n)) * 255; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

  let morker = 0, blixtrar = 0; const { mesh: duken, uN } = nattduk(THREE, () => morker * (1 - blixtrar)), natt = lagg(duken, -10);

  const uFl = { uBoj: u.uBoj, uFas: u.uFas, uL: u.uL, uT: u.uT, uLut: { value: .6 }, uKraft: { value: 1 }, uBrus: { value: brus } };
  const flamma = spegla(lagg(new THREE.Mesh(tom(), new THREE.ShaderMaterial({ ...premul, clipping: true, vertexShader: FLAMMA_V, fragmentShader: FLAMMA_F, uniforms: uFl })), -2, boss));
  const tagg = spegla(lagg(new THREE.Mesh(tom(), new THREE.ShaderMaterial({ clipping: true, transparent: true, side: THREE.DoubleSide, vertexShader: TAGG_V, fragmentShader: TAGG_F, uniforms: { uBoj: u.uBoj, uFas: u.uFas, uL: u.uL, uT: u.uT, uSol: u.uSol, uF1: u.uF1, uF2: u.uF2, uTyp: u.uTyp } })), -3, boss));
  const sken = (o = {}) => new THREE.SpriteMaterial({ map: glod, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });
  const aura = lagg(new THREE.Sprite(sken()), -6), ogon = [0, 1].map(() => lagg(new THREE.Sprite(sken()), -1, boss));
  const platt = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ljus = lagg(new THREE.Mesh(platt, new THREE.MeshBasicMaterial({ map: glod, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), -8);
  const spar = Array.from({ length: 12 }, () => { const o = lagg(new THREE.Mesh(platt, new THREE.MeshBasicMaterial({ map: h.prick, transparent: true, depthWrite: false, fog: false })), -7); o.userData = { liv: 0, max: 1, s: 1 }; return o; });

  // gnistor, snö, rök och dimma. Varje korn har egen färg och storlek. klar = hur mycket det täcker (0 = bara lyser, 1 = helt)
  const N = 220, P = new Float32Array(N * 3), F = new Float32Array(N * 4), D = new Float32Array(N * 2), V = new Float32Array(N * 3), L = new Float32Array(N), O = Array.from({ length: N }, () => ({ max: 1, alfa: 1, g: 0, mot: 0, vax: 0 }));
  const kG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)).setAttribute('aF', new THREE.BufferAttribute(F, 4)).setAttribute('aD', new THREE.BufferAttribute(D, 2)), uH = { value: 800 };
  const korn = lagg(new THREE.Points(kG, new THREE.ShaderMaterial({ ...premul, uniforms: { map: { value: h.prick }, uH }, vertexShader: 'attribute vec4 aF;attribute vec2 aD;uniform float uH;varying vec4 vF;varying float vK;void main(){vF=aF;vK=aD.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aF.a>.003?min(aD.x*projectionMatrix[1][1]*uH*.5/max(.1,-m.z),uH*.5):0.;}', fragmentShader: 'uniform sampler2D map;varying vec4 vF;varying float vK;void main(){float a=texture2D(map,gl_PointCoord).a*vF.a;gl_FragColor=vec4(vF.rgb*a,a*vK);}' })), 3);
  const storlek = new THREE.Vector2(); korn.onBeforeRender = r => { const m = r.getRenderTarget(); uH.value = m ? m.height : r.getDrawingBufferSize(storlek).y; };
  let ki = 0;
  function nytt(x, y, z, vx, vy, vz, farg, s, liv, o = {}) {
    const i = ki++ % N; P.set([x, y, z], i * 3); V.set([vx, vy, vz], i * 3); F.set([...farg, 0], i * 4); D.set([s, o.klar || 0], i * 2); L[i] = liv;
    Object.assign(O[i], { max: liv, alfa: o.alfa ?? 1, g: o.g || 0, mot: o.mot || 0, vax: o.vax || 0 }); korn.visible = true;
  }
  function flyg(dt, t) {
    let lever = false;
    for (let i = 0; i < N; i++) {
      if (L[i] <= 0) continue; const o = O[i], j = i * 3; L[i] -= dt; if (L[i] <= 0 || P[j + 1] < -.1) { L[i] = 0; F[i * 4 + 3] = 0; continue; } lever = true;
      const b = Math.exp(-o.mot * dt); V[j] = V[j] * b + Math.sin(t * 2.3 + i) * dt * .5; V[j + 1] = V[j + 1] * b - o.g * dt; V[j + 2] = V[j + 2] * b + Math.cos(t * 1.9 + i * 2) * dt * .5;
      for (let k = 0; k < 3; k++) P[j + k] += V[j + k] * dt;
      D[i * 2] += o.vax * dt; const q = L[i] / o.max; F[i * 4 + 3] = o.alfa * Math.min(1, q * 2.5, (1 - q) * 9 + .15);
    }
    for (const n of ['position', 'aF', 'aD']) kG.attributes[n].needsUpdate = true; korn.visible = lever;
  }

  // blixtarna: de första hoppar längs kroppen, den sista slår ner från himlen
  const BAGAR = 8, band = blixtband(THREE, h, u.uF1, BAGAR + 1), bagar = lagg(band.mesh, 4), slack = band.slack;
  const B = Array.from({ length: BAGAR + 1 }, () => ({ liv: 0, vanta: S(), a: new THREE.Vector3(), b: new THREE.Vector3(), hojd: 0, ny: 0 })), v1 = new THREE.Vector3();
  const pa = (i, dy, ut) => { const [x, y, hh] = form.rygg[klamp(Math.round(i), 0, form.rygg.length - 1)], a = klamp(.5 - x / form.langd, 0, 1); return ut.set(x, y + hh * dy, u.uBoj.value * a * a * Math.sin(u.uFas.value - a * 2.6)).applyMatrix4(boss.matrixWorld); };
  const ritaBage = (nr, bred, tagg_, styrka) => band.rita(nr, B[nr].a, B[nr].b, bred, tagg_, styrka, B[nr].hojd);
  function askan(dt, t, niva, uppe, stod) {
    let nagon = false;
    B.forEach((b, i) => {
      const himlen = i === BAGAR, med = himlen ? niva === 3 && stod : uppe && i < (niva === 3 ? BAGAR : 3);
      if (b.liv > 0) {
        b.liv -= dt; nagon = true;
        if (b.liv <= 0) { slack(i); b.vanta = himlen ? spann(1.1, 3.4) : niva === 3 ? spann(.02, .3) : spann(.2, 1); return; }
        if (t > b.ny) { b.ny = t + .055; if (himlen) ritaBage(i, 1.5, .16, 1); else ritaBage(i, niva === 3 ? .17 : .12, .2, 1); }
        return;
      }
      b.vanta -= dt; if (b.vanta > 0 || !med) return;
      b.liv = himlen ? .3 : spann(.09, .26); b.ny = 0; nagon = true;
      if (himlen) { const f = spann(45, 80), s = (S() < .5 ? -1 : 1) * spann(.12, .5) * f, c = Math.cos(stod.a), n = Math.sin(stod.a); b.b.set(stod.x + c * f - n * s, 2, stod.y + n * f + c * s); b.a.copy(b.b).add(v1.set(spann(-9, 9), 44, spann(-9, 9))); b.hojd = 0; blixtrar = .75; LJ('aska', .5); return; }
      const n = form.rygg.length, p = spann(3, n - 4); pa(p, 1, b.a);
      if (S() < .3 && boss.position.y < 1) { b.b.copy(b.a).add(v1.set(spann(-1.6, 1.6), 0, spann(-1.6, 1.6))); b.b.y = .03; b.hojd = .3; }      // ner i vattnet
      else { pa(p + (S() < .5 ? -1 : 1) * spann(5, 17), S() < .6 ? 1 : -.3, b.b); b.hojd = spann(.15, niva === 3 ? 1 : .4); }
    });
    band.klar(); bagar.visible = nagon;
  }
  const LJ = (n, ...a) => { const l = window.LJUD; if (l && l[n]) l[n](...a); };

  let form = null, sort = 'eld', niva = 1, E = ELEMENT.eld, rest = {}, sparT = 0, si = 0;
  // m = kroppen från byggKropp (eller null medan bilden laddas), b = bossen, n = nivån
  function stall(b, n, m) {
    niva = n; sort = b.element; E = ELEMENT[sort] || ELEMENT.eld; form = null;      // sagofiskarna (saga.js) har inget element
    const pa_ = n > 1;
    f1.set(...E.f1); f2.set(...E.f2); u.uTon.value.set(...(E.ton[n] || [1, 1, 1]).map(x => n === 2 ? x * (b.dov || 1) : x)); u.uTyp.value = E.typ; u.uNiva.value = 0;
    for (const o of [flamma, tagg, ...ogon]) o.visible = false; slackAllt();
    if (!m || !pa_) return;
    form = { rygg: m.rygg, langd: b.langd };
    if (u.uKarta.value !== h.prick) u.uKarta.value.dispose(); u.uKarta.value = new THREE.CanvasTexture(karta(sort, m.w, m.h, b.lykta)); u.uKarta.value.anisotropy = 4;
    u.uNiva.value = n; u.uTonad.value = n === 3 ? 1 : .78; u.uMangd.value = n === 3 ? 1 : .8;
    if (n === 3) {
      tagg.geometry.dispose(); tagg.geometry = taggar(THREE, m.rygg, b.langd, sort); tagg.visible = true;
      if (sort === 'eld') { flamma.geometry.dispose(); flamma.geometry = flammor(THREE, m.rygg, b.langd); flamma.visible = true; }
    }
    ogon.forEach((o, i) => { o.visible = true; o.material.color.setHex(E.oga); o.position.set(m.oga[0], m.oga[1], (i ? 1 : -1) * (m.oga[2] + .07)); });
    const bild = new THREE.CanvasTexture(sparbild(sort)); if (spar[0].material.map !== h.prick) spar[0].material.map.dispose();
    for (const o of spar) { o.material.map = bild; o.material.color.setRGB(...(sort === 'is' ? [1, 1, 1] : E.f1)); o.material.blending = sort === 'is' ? THREE.NormalBlending : THREE.AdditiveBlending; }
    ljus.material.color.setRGB(...E.f1); aura.material.color.setRGB(...E.f1); uN.uFarg.value.set(...E.natt[n]);
  }
  function slackAllt() { L.fill(0); for (let i = 0; i < N; i++) F[i * 4 + 3] = 0; korn.visible = bagar.visible = aura.visible = ljus.visible = natt.visible = false; for (const o of spar) { o.visible = false; o.userData.liv = 0; } B.forEach((b, i) => { b.liv = 0; slack(i); }); morker = blixtrar = 0; }
  // så många som ska fram den här bilden när det kommer n i sekunden
  const antal = (vad, n, dt) => { const s = (rest[vad] || 0) + n * dt, h_ = Math.floor(s); rest[vad] = s - h_; return h_; };

  // o = { x, y, z, skala, kamp (slåss den?), fiskar (har man kastat?), fart (0–1), drar, stod }
  function uppdatera(dt, t, o) {
    if (niva < 2 || !form) return;
    const tre = niva === 3, K = h.kamera, uppe = o.kamp && o.y > -1.4, ute = o.kamp && o.y > -.8, hl = form.langd * o.skala / 2, arg = tre && o.trott > .5 ? 1.35 : 1;       // arg: halva orken borta på nivå 3, då tar den i mer
    morker += ((o.kamp ? 1 : o.fiskar ? .45 : 0) - morker) * (1 - Math.exp(-dt * 1.6)); blixtrar = Math.max(0, blixtrar - dt * 2.6); natt.visible = morker > .01;
    uFl.uLut.value += ((.35 + o.fart * 1.3) - uFl.uLut.value) * Math.min(1, dt * 4); uFl.uKraft.value = (.96 + .07 * Math.sin(t * 5.3)) * (arg > 1 ? 1.14 : 1) + (o.drar ? .18 : 0);
    u.uRand.value = (tre ? 1 : .7) * (o.drar ? 1.6 : 1);
    // skenet runt om och på vattnet
    const puls = sort === 'blixt' ? .7 + .3 * Math.sin(t * 23) * Math.sin(t * 7) : .85 + .15 * Math.sin(t * 4.1) * Math.sin(t * 2.3);
    aura.visible = uppe; if (uppe) { v1.set(o.x, o.y, o.z).sub(K.position).normalize(); aura.position.set(o.x, o.y + .4, o.z).addScaledVector(v1, 1.6); aura.scale.set(hl * (tre ? 5 : 3.8), hl * (tre ? 3.6 : 2.3), 1); aura.material.opacity = (tre ? .75 : .45) * puls * arg; }
    ljus.visible = o.syns > 0; ljus.position.set(o.x, .02, o.z); ljus.rotation.y = -o.r; ljus.scale.set(hl * (uppe ? 5.4 : 3.2), 1, hl * (uppe ? 3.4 : 1.4)); ljus.material.opacity = o.syns * puls * (uppe ? tre ? .95 : .65 : tre ? .85 : .6) * (1 - .5 * sstep(.5, 2.5, o.y));
    ogon.forEach(q => { q.visible = uppe; q.scale.setScalar((tre ? .85 : .6) * (.9 + .1 * Math.sin(t * 9))); q.material.opacity = tre ? .95 : .75; });
    // det som blir kvar på vattnet
    sparT -= dt; if (ute && o.y < .5 && sparT <= 0) { sparT = tre ? .22 : .42; const m = spar[si++ % spar.length], d = m.userData, a = spann(-.8, .8) * hl; m.position.set(o.x + Math.cos(o.r) * a, .024 + si % 12 * .001, o.z + Math.sin(o.r) * a); m.rotation.y = S() * 6; d.max = d.liv = tre ? 2.6 : 1.8; d.s = spann(.9, 1.7) * (tre ? 1.25 : .9); m.visible = true; }
    for (const m of spar) { const d = m.userData; if (d.liv <= 0) continue; d.liv -= dt; const q = Math.max(0, d.liv / d.max); m.visible = q > 0; m.scale.setScalar(d.s * (sort === 'is' ? 1 : 1.5 - q * .5)); m.material.opacity = Math.min(1, q * 2, (1 - q) * 8) * (sort === 'is' ? .85 : sort === 'blixt' ? .75 * (.6 + .4 * Math.sin(t * 31 + d.s * 9)) : .8); }
    // kornen
    const kropp = (dy, f) => { pa(spann(3, form.rygg.length - 4), dy, v1); f(v1.x + spann(-.2, .2), Math.max(.05, v1.y), v1.z + spann(-.2, .2)); };
    if (uppe) {
      if (sort === 'eld') {
        for (let i = antal('g', (tre ? 62 : 26) * arg, dt); i--;) kropp(1, (x, y, z) => nytt(x, y, z, spann(-.5, .5), spann(.7, 2.3), spann(-.5, .5), [1, spann(.3, .75), spann(.03, .2)], spann(.05, tre ? .15 : .1), spann(.7, 1.7), { mot: .5, g: -.6, klar: .3 }));
        for (let i = antal('r', tre ? 9 : 3, dt); i--;) kropp(1, (x, y, z) => nytt(x, y + .5, z, spann(-.3, .3), spann(.6, 1.2), spann(-.3, .3), tre ? [.1, .07, .07] : [.6, .56, .54], .7, 1.9, { alfa: tre ? .3 : .16, klar: 1, vax: .8 }));
      } else if (sort === 'is') {
        for (let i = antal('g', tre ? 26 : 20, dt); i--;) kropp(spann(-.4, 1.1), (x, y, z) => nytt(x, y, z, spann(-.15, .15), spann(-.1, .4), spann(-.15, .15), [.85, .97, 1], spann(.08, .2), spann(.25, .6), { klar: .2 }));
        for (let i = antal('d', tre ? 11 : 6, dt); i--;) { const a = spann(-1, 1) * hl, s = spann(-1, 1); nytt(o.x + Math.cos(o.r) * a - Math.sin(o.r) * s, .12, o.z + Math.sin(o.r) * a + Math.cos(o.r) * s, spann(-.3, .3), spann(.02, .2), spann(-.3, .3), [.86, .95, 1], spann(.9, 1.5), 2.2, { alfa: tre ? .3 : .22, klar: 1, vax: .5 }); }
      } else for (let i = antal('g', (tre ? 42 : 15) * arg, dt); i--;) kropp(1, (x, y, z) => nytt(x, y, z, spann(-2.4, 2.4), spann(.5, 3.4), spann(-2.4, 2.4), S() < .5 ? [.75, .9, 1] : [.62, .5, 1], spann(.05, .1), spann(.18, .5), { g: 7, klar: .3 }));
    }
    if (tre && sort === 'is' && morker > .2 && o.stod) for (let i = antal('s', 62 * morker, dt); i--;) { const f = spann(1.6, 13), s = spann(-.75, .75) * f, c = Math.cos(o.stod.a), n = Math.sin(o.stod.a); nytt(o.stod.x + c * f - n * s, spann(1.6, 2 + f * .5), o.stod.y + n * f + c * s, -n * 1.6 + spann(-.4, .4), spann(-1.7, -.8), c * 1.6 + spann(-.4, .4), [.97, .99, 1], spann(.04, .1), 2.4, { klar: .9, alfa: .95 }); }
    if (sort === 'blixt') askan(dt, t, niva, uppe, o.kamp ? o.stod : null);
    if (korn.visible || uppe) flyg(dt, t);
  }
  // vad = 'ut' (hoppar upp ur vattnet), 'in' (landar) eller 'drag' (man drog den närmare)
  function handelse(vad, x, z, y = .1) {
    if (niva < 2 || !form) return;
    const n = (vad === 'in' ? 70 : vad === 'ut' ? 46 : 26) * (niva === 3 ? 1 : .55), k = vad === 'in' ? 1.35 : vad === 'ut' ? 1.15 : .8;
    for (let i = 0; i < n; i++) {
      const a = S() * 6.283, r = Math.sqrt(S()) * 3.1 * k, upp = spann(1.6, 5.4) * k, X = x + Math.cos(a) * .6, Z = z + Math.sin(a) * .6;
      if (sort === 'eld') nytt(X, y, Z, Math.cos(a) * r, upp, Math.sin(a) * r, [1, spann(.3, .8), .1], spann(.07, .22), spann(.6, 1.5), { g: 4.2, mot: .3, klar: .3 });
      else if (sort === 'is') nytt(X, y, Z, Math.cos(a) * r, upp, Math.sin(a) * r, S() < .5 ? [1, 1, 1] : [.55, .85, 1], spann(.08, .24), spann(.6, 1.3), { g: 8, klar: .85 });
      else nytt(X, y, Z, Math.cos(a) * r * 1.6, upp * 1.1, Math.sin(a) * r * 1.6, S() < .5 ? [.85, .95, 1] : [.62, .5, 1], spann(.06, .15), spann(.3, .8), { g: 7, klar: .3 });
    }
    if (sort === 'blixt' && niva === 3 && vad !== 'ut') { blixtrar = Math.max(blixtrar, .6); B[BAGAR].vanta = Math.min(B[BAGAR].vanta, .15); }
    LJ('bossEffekt', sort, vad === 'drag' ? .6 : 1);
  }
  return { stall, uppdatera, handelse, gom: slackAllt, slapp: () => stall({}, 1), get niva() { return niva; } };
}
window.BossEffekter = { ELEMENT, bygg, karta, glodbild, nattduk, blixtband };
})();
