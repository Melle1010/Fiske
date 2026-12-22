// ================= POKALERNA I 3D =================
// En pokal per sjö (samlingar.js): guldbägare med ett band och vatten i sjöns färg, sjöns fisk i guld som hoppar upp ur den, och namnet
// på en skylt. Fisken görs av samma bild som i resten av spelet, så en ny sjö behöver bara en färg och en fisk.
//   Pokal3D.bygg({ namn, farg, bild })   -> THREE.Group, 3,5 hög med foten i origo och skylten mot +z (går att ställa var som helst, t.ex. på båten). grov: true = färre trianglar
//   Pokal3D.visa(canvas, sjo)            -> { rita(t, vrid), stoppa() } en pokal som snurrar i en egen genomskinlig canvas
// Bilderna i img/pokal/ ritas härifrån av verktyg/rita_pokaler.js.
import * as THREE from './tre.js';

const VERT = `
attribute vec2 slag; varying vec3 vN, vP, vO; varying vec2 vUv, vSlag;
void main(){ vUv = uv; vSlag = slag; vO = position; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`;
// Guldet speglar en påhittad studio (himmel, två stora lampor och ett mörkt golv) i stället för riktiga ljus: det ser ut som metall och kostar nästan inget.
// slag.x = vad ytan är: 0 guld, 1 mörkt trä, 2 vatten, 3 fisken, 4 skylten, 5 bägaren (guld med bandet i sjöns färg)
const FRAG = `
uniform vec3 farg, ton; uniform float linjar; uniform sampler2D bild; uniform vec2 px; uniform float t, puls;
varying vec3 vN, vP, vO; varying vec2 vUv, vSlag;
float lampa(vec3 d, vec3 l, float a, float b){ return smoothstep(a, b, dot(d, normalize(l))); }
vec3 studio(vec3 d){
  vec3 c = mix(vec3(.10, .065, .04), vec3(.42, .46, .54), smoothstep(-.25, .85, d.y));
  c *= mix(.42, 1., smoothstep(.0, .22, abs(d.y + .06)));
  c += vec3(1.9, 1.8, 1.65) * lampa(d, vec3(-.62, .5, .62), .80, .95);
  c += vec3(1.0, 1.02, 1.1) * lampa(d, vec3(.85, .25, .45), .88, .97);
  c += vec3(.75, .6, .4) * lampa(d, vec3(.25, -.55, .8), .72, 1.);
  c += vec3(.9) * lampa(d, vec3(.1, 1., -.3), .7, .98);
  return c;
}
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float typ = floor(vSlag.x + .5), a = 1., v = atan(vO.x, vO.z), skugga = vSlag.y;
  vec3 GULD = vec3(1., .68, .20), c;
  if (typ == 3.) {                                    // fisken: bildens fjäll, fenor och öga blir gravyr
    vec4 b = texture2D(bild, vUv); a = smoothstep(.12, .45, b.a); if (a < .04) discard;
    float l = dot(b.rgb, vec3(.3, .6, .1)), lx = dot(texture2D(bild, vUv + vec2(px.x, 0.)).rgb, vec3(.3, .6, .1)) - l, ly = dot(texture2D(bild, vUv + vec2(0., px.y)).rgb, vec3(.3, .6, .1)) - l;
    vec3 T = normalize(cross(vec3(0., 1., 0.), N) + 1e-4); N = normalize(N - (T * lx * sign(vSlag.y) + cross(N, T) * ly) * 1.5);
    skugga = .62 + .5 * smoothstep(.05, .62, l);
  }
  if (dot(N, V) < 0.) N = -N;
  if (typ == 5. && vO.y < 1.62) { float r = cos(v * 18.), m = smoothstep(1.2, 1.28, vO.y) * smoothstep(1.62, 1.5, vO.y); vec3 T = normalize(cross(vec3(0., 1., 0.), N)); N = normalize(N + T * sin(v * 18.) * .38 * m); skugga *= 1. - .3 * m * (1. - abs(r)); }
  vec3 R = reflect(-V, N); float f = pow(1. - max(dot(N, V), 0.), 5.);
  vec3 S = studio(R);
  c = S * mix(GULD, vec3(1., .95, .85), f * .6) * skugga * 1.18 + GULD * .07 * skugga;
  if (typ == 1.) {                                    // polerat mörkt trä
    float ad = sin(vO.y * 85. + sin(v * 2.) * 2.2 + sin(v * 5. + vO.y * 9.) * .8) * .5 + .5;
    c = mix(vec3(.040, .015, .007), vec3(.066, .026, .012), ad) * (1. + 2.2 * max(dot(N, normalize(vec3(-.5, .7, .6))), 0.)) * skugga + S * (.035 + .5 * f);
  }
  if (typ == 2.) {                                    // vattnet i bägaren
    float r = length(vO.xz), k = sin(r * 26. - t * 4.) * .16 * smoothstep(0., .3, r);
    N = normalize(vec3(vO.x / (r + .01) * k, 1., vO.z / (r + .01) * k)); R = reflect(-V, N);
    c = farg * (1.5 + k * 3.) + studio(R) * (.10 + .6 * pow(1. - max(dot(N, V), 0.), 4.));
  }
  if (typ == 5.) {                                    // emaljbandet: vågor i sjöns färg med guldkanter
    float o = 1.80 + .035 * sin(v * 8.), u = 1.63, k1 = smoothstep(u, u + .012, vO.y) * smoothstep(o, o - .012, vO.y), v2 = u + .075 + .022 * sin(v * 8. + 1.5), k2 = smoothstep(.013, .006, abs(vO.y - v2));
    vec3 e = (farg * (1.15 + 1.1 * max(dot(N, normalize(vec3(-.5, .6, .7))), 0.)) * mix(1.25, .8, step(vO.y, v2)) + S * (.09 + .6 * f)) * skugga;
    c = mix(c, e, k1 * (1. - k2));
  }
  if (typ == 4.) { float g = texture2D(bild, vUv).r; c = mix(c * .92 + GULD * .10, vec3(.055, .022, .008), g); }
  c += puls * vec3(1., .85, .5) * (.25 + f);
  c = c * (1. + c * .18) / (1. + c * .55); if (linjar < .5) c = pow(max(c, 0.), vec3(1. / 2.2));
  gl_FragColor = vec4(c * ton, a);
}`;

// ---------- former ----------
function form(delar) {
  const pos = [], nor = [], uv = [], sl = [], idx = [];
  for (const d of delar) { const b = pos.length / 3; pos.push(...d.pos); nor.push(...d.nor); uv.push(...d.uv); sl.push(...d.sl); for (const i of d.idx) idx.push(b + i); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('slag', new THREE.Float32BufferAttribute(sl, 2)); g.setIndex(idx);
  return g;
}
let fin = 1;                                // 1 = helt runda former, mindre = lättare att rita (på båten i 3D-vyn när man fiskar)
const tom = () => ({ pos: [], nor: [], uv: [], sl: [], idx: [] });
// mjuk kurva genom punkterna (Catmull-Rom), n steg mellan varje
function kurva(P, n) {
  const ut = [], p = i => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); ut.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
  ut.push(P[P.length - 1]); return ut;
}
// svarvad form: L = [[radie, höjd], ...] nerifrån och upp. skugga(y) = mörkare i vecken
function svarva(L, typ, skugga = () => 1, seg = Math.round(72 * fin)) {
  const d = tom(), n = L.length;
  for (let i = 0; i < n; i++) {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
    for (let j = 0; j <= seg; j++) { const v = j / seg * Math.PI * 2, s = Math.sin(v), c = Math.cos(v); d.pos.push(L[i][0] * s, L[i][1], L[i][0] * c); d.nor.push(dy / l * s, -dr / l, dy / l * c); d.uv.push(j / seg, i / (n - 1)); d.sl.push(typ, skugga(L[i][1])); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; d.idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return d;
}
// klots med rundade kanter
function klots(r, y0, y1, k, typ, skugga) {
  const L = [[0, y0], [r - k, y0]]; for (let i = 0; i <= 6; i++) { const v = i / 6 * Math.PI / 2; L.push([r - k + k * Math.sin(v), y0 + k - k * Math.cos(v)]); }
  for (let i = 0; i <= 6; i++) { const v = i / 6 * Math.PI / 2; L.push([r - k + k * Math.cos(v), y1 - k + k * Math.sin(v)]); } L.push([0, y1]);
  return svarva(L, typ, skugga);
}
// rör längs en kurva: P = [[x, y, z, tjocklek], ...]
function ror(P, typ, seg = Math.round(14 * fin)) {
  const d = tom(), K = kurva(P, Math.round(10 * fin)), n = K.length; let nx = 0, ny = 0, nz = 1;
  K.forEach((p, i) => {
    const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
    for (let j = 0; j <= seg; j++) { const v = j / seg * Math.PI * 2, c = Math.cos(v), s = Math.sin(v), X = nx * c + bx * s, Y = ny * c + by * s, Z = nz * c + bz * s; d.pos.push(p[0] + X * p[3], p[1] + Y * p[3], p[2] + Z * p[3]); d.nor.push(X, Y, Z); d.uv.push(0, 0); d.sl.push(typ, 1); }
  });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; d.idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return d;
}
function kula(x, y, z, r, typ) {
  const d = tom(), n = Math.round(10 * fin), m = Math.round(14 * fin);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * Math.PI, b = j / m * Math.PI * 2, X = Math.sin(a) * Math.cos(b), Y = Math.cos(a), Z = Math.sin(a) * Math.sin(b); d.pos.push(x + X * r, y + Y * r, z + Z * r); d.nor.push(X, Y, Z); d.uv.push(0, 0); d.sl.push(typ, 1); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; d.idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return d;
}
// Fisken: bildens kontur blir en uppblåst form, tjockast mitt i kroppen och tunn ute i fenorna. Fram- och baksidan är likadana.
function fiskform(bild, langd) {
  const w = Math.round(150 * fin), h = Math.round(w * bild.naturalHeight / bild.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bild, 0, 0, w, h);
  const A = x.getImageData(0, 0, w, h).data, D = new Float32Array(w * h), g = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : D[j * w + i];
  for (let i = 0; i < w * h; i++) D[i] = A[i * 4 + 3] > 110 ? 1e3 : 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = Math.min(g(i, j), g(i - 1, j) + 1, g(i, j - 1) + 1, g(i - 1, j - 1) + 1.41, g(i + 1, j - 1) + 1.41);
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) D[j * w + i] = Math.min(g(i, j), g(i + 1, j) + 1, g(i, j + 1) + 1, g(i + 1, j + 1) + 1.41, g(i - 1, j + 1) + 1.41);
  const max = Math.max(...D), H = new Float32Array(w * h), tj = Math.min(.2, max / w * langd * .62);
  for (let i = 0; i < w * h; i++) { const k = Math.min(1, D[i] / max); H[i] = D[i] ? tj * (.10 + .90 * Math.sqrt(1 - (1 - k) ** 2) * Math.min(1, k * 2.2)) : .1 * tj; }
  for (let n = 0; n < 5; n++) { const F = H.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += F[(j + b) * w + i + a]; H[j * w + i] = s / 9; } }
  const d = tom(), sk = langd / w, q = (i, j) => H[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))];
  for (const sida of [1, -1]) {
    const b = d.pos.length / 3;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = -(q(i + 1, j) - q(i - 1, j)) / (2 * sk), dy = (q(i, j + 1) - q(i, j - 1)) / (2 * sk), l = Math.hypot(dx, dy, 1);
      d.pos.push((i + .5 - w / 2) * sk, (h / 2 - j - .5) * sk, q(i, j) * sida); d.nor.push(dx / l, dy / l, sida / l); d.uv.push((i + .5) / w, 1 - (j + .5) / h); d.sl.push(3, sida);
    }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = b + j * w + i; if (!(g(i, j) || g(i + 1, j) || g(i, j + 1) || g(i + 1, j + 1))) { let nara = 0; for (let v = -2; v < 4 && !nara; v++) for (let u = -2; u < 4; u++) if (g(i + u, j + v)) { nara = 1; break; } if (!nara) continue; }
      if (sida > 0) d.idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); else d.idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  return d;
}

// ---------- pokalen ----------
const lin = hex => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
function skyltbild(namn) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 224; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 224); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 7; x.strokeRect(22, 22, 980, 180);
  x.font = "900 132px Nunito, system-ui, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
  const b = x.measureText(namn.toUpperCase()).width; x.save(); x.translate(512, 120); x.scale(Math.min(1, 900 / b), 1); x.fillText(namn.toUpperCase(), 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
const TOPP = 3.5;
// ton = [r, g, b] som pokalen gångras med (dygn.js: mörkare på natten). linjar: 1 när den ritas till en bild som räknar i linjärt ljus (batvy.js)
function bygg({ namn, farg, bild, ton = [1, 1, 1], grov = false }) {
  fin = grov ? .45 : 1;
  const vatten = lin(farg);
  const mat = karta => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, alphaToCoverage: true,
    uniforms: { farg: { value: new THREE.Vector3(...vatten) }, bild: { value: karta || null }, px: { value: new THREE.Vector2(1.6 / bild.naturalWidth, 1.6 / bild.naturalHeight) }, t: { value: 0 }, puls: { value: 0 }, ton: { value: ton }, linjar: { value: 0 } } });
  const grupp = new THREE.Group(), lagg = (d, karta) => { const n = new THREE.Mesh(form(d), mat(karta)); grupp.add(n); return n; };

  const bagare = kurva([[.50, .72], [.46, .755], [.30, .80], [.155, .90], [.105, 1.0], [.115, 1.045], [.185, 1.085], [.185, 1.12], [.115, 1.16], [.13, 1.19], [.30, 1.225], [.52, 1.34], [.665, 1.52], [.725, 1.72], [.715, 1.90], [.735, 2.02], [.80, 2.10], [.815, 2.125]], Math.round(7 * fin));
  const kant = kurva([[.815, 2.125], [.812, 2.15], [.785, 2.155], [.745, 2.10], [.69, 2.0], [.66, 1.9]], Math.round(6 * fin));
  const vik = y => y < 1.2 ? .72 + .28 * Math.min(1, Math.abs(y - 1.17) * 9) : y > 1.84 && y < 2.08 ? .82 : 1;
  lagg([
    klots(.80, 0, .52, .045, 1, y => .55 + .45 * Math.min(1, y / .25)), klots(.70, .50, .62, .035, 1, () => .85),
    klots(.815, .035, .085, .022, 0), klots(.715, .505, .54, .015, 0), klots(.52, .61, .725, .03, 0, y => y < .65 ? .7 : 1),
    svarva(bagare, 5, vik), svarva(kant, 0, y => y < 2.08 ? .7 : 1),
    svarva([[0, 2.03], [.2, 2.03], [.4, 2.03], [.55, 2.03], [.71, 2.03]], 2),
    ...[-1, 1].map(s => ror([[.70, 1.99, 0, .045], [.92, 2.12, 0, .05], [1.12, 2.02, 0, .056], [1.13, 1.78, 0, .056], [.96, 1.55, 0, .05], [.80, 1.44, 0, .045], [.60, 1.44, 0, .05]].map(([x, y, z, r]) => [x * s, y, z, r]), 0)),
    ...[-1, 1].map(s => ror([[1.08, 2.05, 0, .05], [1.17, 2.15, 0, .044], [1.27, 2.17, 0, .038], [1.31, 2.09, 0, .034]].map(([x, y, z, r]) => [x * s, y, z, r]), 0)), kula(-1.31, 2.08, 0, .05, 0), kula(1.31, 2.08, 0, .05, 0),
  ]);
  // skylten, böjd efter foten
  const s = tom(), n = 24, B = .92; for (let i = 0; i <= n; i++) for (const k of [0, 1]) { const v = (i / n - .5) * 2 * B; s.pos.push(.812 * Math.sin(v), .115 + k * .335, .812 * Math.cos(v)); s.nor.push(Math.sin(v), 0, Math.cos(v)); s.uv.push(i / n, k); s.sl.push(4, 1); }
  for (let i = 0; i < n; i++) { const a = i * 2; s.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  lagg([s], skyltbild(namn));
  // fisken på väg upp ur vattnet, med droppar runt om
  const tex = new THREE.CanvasTexture(bild); tex.anisotropy = 4;
  const kvot = bild.naturalHeight / bild.naturalWidth, L = Math.min(2.05, 1.12 / kvot), fisk = lagg([fiskform(bild, L)], tex), v = .5;
  fisk.rotation.z = v; fisk.position.set(.05, 1.98 + L / 2 * Math.sin(v) + kvot * L * .22, 0);
  lagg([[-.62, 2.32, .1, .05], [-.40, 2.24, .26, .04], [.02, 2.2, .3, .035], [.30, 2.30, .16, .045], [.48, 2.2, -.05, .032], [-.15, 2.22, -.3, .045]].map(k => kula(...k, 0)));
  grupp.userData.uniforms = grupp.children.map(x => x.material.uniforms);
  return grupp;
}

const bilder = {};
const hamta = src => bilder[src] || (bilder[src] = new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fel; i.src = src; }));
// löser till null om telefonen inte klarar 3D: då används bilden i img/pokal/ i stället
async function visa(canvas, sjo, skarpa = Math.min(2, devicePixelRatio || 1)) {
  let R; try {
    const bild = await hamta(sjo.bild); await (document.fonts ? document.fonts.load('900 40px Nunito') : 0);
    R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false });
    const b = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height; R.setPixelRatio(skarpa); R.setSize(b, h, false);
    const scen = new THREE.Scene(), kam = new THREE.PerspectiveCamera(24, b / h, .1, 40), pokal = bygg({ ...sjo, bild }); scen.add(pokal);
    const bort = Math.max(1, .8 / (b / h)); kam.position.set(0, 2.35, 9.4 * bort);      // smal canvas: längre bort, så att handtagen får plats
     kam.lookAt(0, TOPP / 2 - .02, 0);
    return {
      rita(t, vrid, puls = 0) { pokal.rotation.y = vrid; for (const u of pokal.userData.uniforms) { u.t.value = t; u.puls.value = puls; } R.render(scen, kam); },
      stoppa() { for (const m of pokal.children) { m.geometry.dispose(); if (m.material.uniforms.bild.value) m.material.uniforms.bild.value.dispose(); m.material.dispose(); } R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); },
    };
  } catch (e) { if (R) R.dispose(); return null; }
}
window.Pokal3D = { bygg, visa };
