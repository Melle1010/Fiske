// ================= POKALERNA I 3D =================
// En pokal per sjö (samlingar.js): guldbägare med ett band och vatten i sjöns färg, sjöns fisk i guld som hoppar upp ur den, och namnet
// på en skylt. Fisken görs av samma bild som i resten av spelet, så en ny sjö behöver bara en färg och en fisk.
//   Pokal3D.bygg({ namn, farg, bild })   -> THREE.Group, 3,5 hög med foten i origo och skylten mot +z (går att ställa var som helst, t.ex. på båten). grov: true = färre trianglar
//   Världspokalen (alla arter i en hel värld): bygg({ ..., jord: true }), samma bägare på en högre fot, med en jordglob i. Utan namn blir det stjärnor på skylten
//   Pokal3D.visa(canvas, sjo)            -> { rita(t, vrid), stoppa() } en pokal som snurrar i en egen genomskinlig canvas
// Bilderna i img/pokal/ ritas härifrån av verktyg/rita_pokaler.js.
import * as THREE from './tre.js';

const VERT = `
attribute vec2 slag; varying vec3 vN, vP, vO; varying vec2 vUv, vSlag;
void main(){ vUv = uv; vSlag = slag; vO = position; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`;
// Guldet speglar en påhittad studio (himmel, två stora lampor och ett mörkt golv) i stället för riktiga ljus: det ser ut som metall och kostar nästan inget.
// slag.x = vad ytan är: 0 guld, 1 mörkt trä, 2 vatten, 3 fisken, 4 skylten, 5 bägaren (guld med bandet i sjöns färg), 6 jordgloben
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
  if (typ == 6.) {                                    // jordgloben: länderna är upphöjt guld (bild.r), havet blå emalj
    float d = 1.4 / 1024., l = texture2D(bild, vUv).r, lx = texture2D(bild, vUv + vec2(d, 0.)).r - texture2D(bild, vUv - vec2(d, 0.)).r, ly = texture2D(bild, vUv + vec2(0., d * 2.)).r - texture2D(bild, vUv - vec2(0., d * 2.)).r;
    vec3 T = normalize(cross(vec3(0., 1., 0.), N) + 1e-4); N = normalize(N - (T * lx + cross(N, T) * ly) * .9); skugga = l;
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
  if (typ == 6.) {
    vec2 g = abs(fract(vUv * vec2(12., 6.) + .5) - .5) / fwidth(vUv * vec2(12., 6.)); float land = smoothstep(.42, .58, skugga), nat = 1. - smoothstep(.35, 1.1, min(g.x, g.y)), ljus = max(dot(N, normalize(vec3(-.5, .65, .65))), 0.);
    c = S * mix(GULD, vec3(1., .95, .85), f * .6) * 1.18 + GULD * (.10 + .16 * ljus);
    vec3 hav = farg * (.55 + 1.5 * ljus) + S * (.07 + .6 * f); hav = mix(hav, hav * .55, smoothstep(.05, .42, skugga)); c = mix(mix(hav, c * .8, nat * .5), c, land);
  }
  if (typ == 4.) { float g = texture2D(bild, vUv).r; c = mix(c * .92 + GULD * .10, vec3(.055, .022, .008), g); }
  c += puls * vec3(1., .85, .5) * (.25 + f);
  c = c * (1. + c * .18) / (1. + c * .55); if (linjar < .5) c = pow(max(c, 0.), vec3(1. / 2.2));
  gl_FragColor = vec4(c * ton, a);
}`;

// ---------- former ----------
function form(delar) {
  const pos = [], nor = [], uv = [], sl = [], idx = [];
  for (const d of delar) { const b = pos.length / 3; for (const [till, fran] of [[pos, d.pos], [nor, d.nor], [uv, d.uv], [sl, d.sl]]) for (const x of fran) till.push(x); for (const i of d.idx) idx.push(b + i); }      // (inte push(...x): en hög fisk har för många punkter för det)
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
  const kv = bild.naturalHeight / bild.naturalWidth, w = Math.round(150 * fin * Math.min(1, Math.sqrt(.85 / kv))), h = Math.round(w * kv), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bild, 0, 0, w, h);
  const A = x.getImageData(0, 0, w, h).data, D = new Float32Array(w * h), g = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : D[j * w + i];
  for (let i = 0; i < w * h; i++) D[i] = A[i * 4 + 3] > 110 ? 1e3 : 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = Math.min(g(i, j), g(i - 1, j) + 1, g(i, j - 1) + 1, g(i - 1, j - 1) + 1.41, g(i + 1, j - 1) + 1.41);
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) D[j * w + i] = Math.min(g(i, j), g(i + 1, j) + 1, g(i, j + 1) + 1, g(i + 1, j + 1) + 1.41, g(i - 1, j + 1) + 1.41);
  const max = D.reduce((a, b) => Math.max(a, b), 0), H = new Float32Array(w * h), tj = Math.min(.2, max / w * langd * .62);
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
  if (!namn) { for (const i of [-1, 0, 1]) { x.save(); x.translate(512 + i * 190, 116 - (i ? 0 : 4)); x.scale(i ? .8 : 1.05, i ? .8 : 1.05); x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 28 : 66, a = k * Math.PI / 5; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } x.fill(); x.restore(); } namn = ''; }
  x.font = "900 132px Nunito, system-ui, sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
  const b = x.measureText(namn.toUpperCase()).width || 1; x.save(); x.translate(512, 120); x.scale(Math.min(1, 900 / b), 1); x.fillText(namn.toUpperCase(), 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// länderna, grovt: [längd, bredd] i grader
const LANDER = `-168 66 -156 71 -130 70 -110 68 -95 72 -82 68 -88 64 -94 59 -85 55 -80 51 -78 58 -77 62 -70 61 -65 58 -57 52 -60 47 -66 45 -70 42 -75 37 -81 31 -80 25 -83 29 -90 30 -97 27 -97 21 -91 18 -87 21 -88 16 -83 14 -82 9 -77 8 -82 7 -86 12 -94 16 -105 20 -109 25 -113 31 -114 29 -110 23 -117 32 -122 37 -124 43 -123 49 -131 55 -140 60 -150 60 -158 56 -165 55 -158 59 -165 61 -162 65
-55 60 -44 60 -32 68 -20 73 -18 80 -35 83 -60 81 -70 77 -56 72 -52 66|-78 8 -72 12 -62 10 -52 5 -50 0 -35 -6 -39 -14 -41 -22 -48 -26 -54 -34 -58 -38 -65 -42 -68 -50 -69 -55 -74 -50 -73 -40 -71 -30 -70 -18 -76 -14 -81 -5 -80 0 -77 4
-6 35 10 37 11 33 20 32 32 31 35 27 43 12 51 11 45 3 40 -4 40 -15 35 -20 35 -25 31 -30 25 -34 18 -34 15 -27 12 -18 13 -9 9 -1 9 4 5 6 -4 5 -8 4 -13 8 -17 14 -16 22 -10 30|49 -12 50 -16 47 -25 44 -24 44 -17
-9 37 -9 43 -2 43 -4 48 2 51 8 54 8 57 11 56 13 54 20 54 24 58 29 60 22 60 25 65 21 65 17 61 18 59 14 55 11 59 5 59 6 63 14 68 25 71 40 67 33 66 44 66 46 68 60 69 68 68 70 73 80 73 100 77 113 74 140 73 160 70 180 69 180 65 172 60 163 59 157 51 155 58 142 59 136 54 140 48 131 43 127 39 129 35 126 35 125 39 118 39 122 37 119 34 122 30 117 23 110 20 107 20 109 13 105 9 100 13 104 1 101 3 98 9 97 17 91 22 86 20 80 14 77 8 73 17 72 21 67 25 57 26 51 28 48 30 52 24 56 26 60 22 55 17 44 12 39 20 35 28 35 36 27 37 27 41 41 41 38 47 30 46 28 42 23 40 23 37 20 40 13 45 18 40 16 38 10 44 3 43 0 39 -5 36
-5 50 1 51 0 54 -3 58 -6 57 -3 54 -5 52|-10 52 -6 52 -6 55 -9 54|-24 65 -22 64 -14 64 -15 66 -22 66|130 31 136 34 141 36 142 40 145 44 141 45 140 40 135 35 130 33|95 5 104 -3 106 -6 101 -3|106 -6 114 -7 114 -9 106 -8|109 1 117 7 119 5 116 -4 110 -3|120 1 125 1 121 -1 122 -5 120 -5|131 -1 141 -3 150 -10 143 -9 138 -8 133 -4|120 18 122 18 126 7 122 8 121 14
114 -22 122 -18 130 -12 136 -12 136 -16 140 -17 142 -11 146 -19 153 -26 150 -37 144 -38 138 -35 131 -31 124 -33 115 -34|145 -41 148 -41 147 -44|173 -35 178 -38 175 -41 174 -39|173 -41 174 -42 168 -46 167 -45|-85 22 -75 20 -78 20|-62 66 -73 73 -80 73 -73 67 -66 62|-117 70 -105 73 -105 69|-90 77 -62 82 -80 83 -95 80|52 71 60 76 68 77 57 71
-180 -90 -180 -78 -150 -76 -120 -73 -90 -73 -62 -64 -60 -75 -30 -77 0 -70 40 -69 90 -66 140 -66 170 -71 180 -78 180 -90`.split(/[|\n]/).map(l => l.trim().split(' ').map(Number));
function jordbild() {                       // världskartan i gråskala: vitt land med mjuk kant, till reliefen
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.lineJoin = 'round';
  for (const [b, f] of [[9, '#222'], [5, '#555'], [2, '#999'], [0, '#fff']]) for (const L of LANDER) { x.beginPath(); for (let i = 0; i < L.length; i += 2) { const j = (i + 2) % L.length, X = k => (L[k] + 180) / 360 * 1024, Y = k => (90 - L[k + 1]) / 180 * 512; i || x.moveTo((X(L.length - 2) + X(0)) / 2, (Y(L.length - 2) + Y(0)) / 2); x.quadraticCurveTo(X(i), Y(i), (X(i) + X(j)) / 2, (Y(i) + Y(j)) / 2); } x.closePath(); x.fillStyle = x.strokeStyle = f; x.fill(); if (b) { x.lineWidth = b; x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}
const TOPP = 3.5;
// ton = [r, g, b] som pokalen gångras med (dygn.js: mörkare på natten). linjar: 1 när den ritas till en bild som räknar i linjärt ljus (batvy.js)
function bygg({ namn, farg, bild, ton = [1, 1, 1], grov = false, jord = false }) {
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
  if (jord) {                               // världspokalen: allt står på en bredare fot till, och jorden ligger i bägaren med en guldring runt om
    const FOT = .34; for (const m of grupp.children) m.position.y = FOT; lagg([klots(1.02, 0, FOT, .05, 1, y => .6 + .4 * Math.min(1, y / .2)), klots(1.036, .035, .085, .022, 0), klots(1.03, FOT - .05, FOT - .012, .016, 0)]);
    const G = new THREE.Group(), r = .80, n = Math.round(48 * fin), k = tom(); for (let i = 0; i <= n; i++) for (let j = 0; j <= n * 2; j++) { const a = i / n * Math.PI, b = (j / n / 2 - .5) * 2 * Math.PI, X = Math.sin(a) * Math.sin(b), Y = Math.cos(a), Z = Math.sin(a) * Math.cos(b); k.pos.push(X * r, Y * r, Z * r); k.nor.push(X, Y, Z); k.uv.push(j / n / 2, 1 - i / n); k.sl.push(6, 1); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const a = i * (n * 2 + 1) + j, b = a + n * 2 + 1; k.idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const klot = lagg([k], jordbild()); klot.rotation.y = .62; const N = Math.round(40 * fin), ring = tom(), P = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * 2 * Math.PI; return [Math.cos(a), Math.sin(a)]; });      // ringen är ett platt band från pol till pol
    for (const [ra, rb, z0, z1, nr, nz] of [[r + .05, r + .05, -.055, .055, -1, 0], [r + .12, r + .12, .055, -.055, 1, 0], [r + .05, r + .12, .055, .055, 0, 1], [r + .12, r + .05, -.055, -.055, 0, -1]]) { const b = ring.pos.length / 3; for (const [c, s] of P) { ring.pos.push(c * ra, s * ra, z0, c * rb, s * rb, z1); ring.nor.push(c * nr, s * nr, nz, c * nr, s * nr, nz); ring.uv.push(0, 0, 0, 0); ring.sl.push(0, 1, 0, 1); } for (let i = 0; i < N; i++) { const a = b + i * 2; ring.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const band = lagg([ring, ...[-1, 1].map(s => ror([[0, s * (r - .02), 0, .05], [0, s * (r + .07), 0, .05], [0, s * (r + .17), 0, .045], [0, s * (r + .21), 0, .02]], 0))]); G.add(klot, band); G.rotation.z = -.38; G.position.set(0, 2.52 + FOT, 0); grupp.add(G); grupp.userData.uniforms = []; grupp.traverse(x => { if (x.isMesh) grupp.userData.uniforms.push(x.material.uniforms); }); return grupp;
  }
  // fisken på väg upp ur vattnet, med droppar runt om
  const tex = new THREE.CanvasTexture(bild); tex.anisotropy = 4;
  // En fisk som är lika hög som den är lång (skalaren, sjöhästen) skulle försvinna ner i bägaren: hog 0–1 gör den större, rakare och lyfter den
  const kvot = bild.naturalHeight / bild.naturalWidth, hog = Math.max(0, Math.min(1, (kvot - .8) / .15)), L = Math.min(2.05, (1.12 + .26 * hog) / kvot), fisk = lagg([fiskform(bild, L)], tex), v = .5 - .3 * hog * Math.min(1.6, kvot);
  fisk.rotation.z = v; fisk.position.set(.05, (1.98 + L / 2 * Math.sin(v) + kvot * L * .22) * (1 - hog) + (1.96 + kvot * L / 2) * hog, 0);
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
    const bort = Math.max(1, .8 / (b / h)) * (sjo.jord ? 1.1 : 1); kam.position.set(0, 2.35, 9.4 * bort);      // smal canvas: längre bort, så att handtagen får plats
     kam.lookAt(0, TOPP / 2 - .02 + (sjo.jord ? .2 : 0), 0);
    return {
      rita(t, vrid, puls = 0) { pokal.rotation.y = vrid; for (const u of pokal.userData.uniforms) { u.t.value = t; u.puls.value = puls; } R.render(scen, kam); },
      stoppa() { const alla = []; pokal.traverse(m => { if (m.isMesh) alla.push(m); }); for (const m of alla) { m.geometry.dispose(); if (m.material.uniforms.bild.value) m.material.uniforms.bild.value.dispose(); m.material.dispose(); } R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); },
    };
  } catch (e) { if (R) R.dispose(); return null; }
}
window.Pokal3D = { bygg, visa };
