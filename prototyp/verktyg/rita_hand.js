// Ritar handen som visar en ny spelare hur man gör (../hand.js): en vit handske i 3D, och dess skugga för sig, så att skuggan kan krypa in
// under fingret när handen trycker. Kör: node prototyp/verktyg/rita_hand.js   (behöver Playwright)   -> img/hand.webp och img/hand-skugga.webp
// Handen är en formel (avståndet till närmaste yta), inte en modell: ändra punkterna i varld() för att flytta ett finger.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const B = 242, H = 440;          // bildens storlek i pixlar. Fingertoppen ligger 33,7 % in och 7,7 % ner (TOPP i hand.js)
const FORM = `#version 300 es
precision highp float;
uniform vec2 R; out vec4 ut;
const int AA = 4;
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
// rak kon med runda ändar
float kon(vec3 p, vec3 a, vec3 b, float r0, float r1) { vec3 q = p - a, d = b - a; float t = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * t) - mix(r0, r1, t); }
// mjukt böjd kon: en båge från A till C med B som styrpunkt
float bage(vec3 p, vec3 A, vec3 B, vec3 C, float r0, float r1) {
  vec3 a = B - A, b = A - 2. * B + C, c = a * 2., d = A - p;
  float k = 1. / dot(b, b), kx = k * dot(a, b), ky = k * (2. * dot(a, a) + dot(d, b)) / 3., kz = k * dot(d, a), m = ky - kx * kx, q = kx * (2. * kx * kx - 3. * ky) + kz, h = q * q + 4. * m * m * m;
  if (h >= 0.) { h = sqrt(h); vec2 x = (vec2(h, -h) - q) / 2., u = sign(x) * pow(abs(x), vec2(1. / 3.)); float t = clamp(u.x + u.y - kx, 0., 1.); return length(d + (c + b * t) * t) - mix(r0, r1, t); }
  float z = sqrt(-m), v = acos(clamp(q / (m * z * 2.), -1., 1.)) / 3., co = cos(v), si = sin(v) * 1.732050808; vec2 t = clamp(vec2(co + co, -si - co) * z - kx, 0., 1.);
  return min(length(d + (c + b * t.x) * t.x) - mix(r0, r1, t.x), length(d + (c + b * t.y) * t.y) - mix(r0, r1, t.y));
}
// en ring runt handleden: mitt, radie, halva höjden, hur rund kanten är, hur mycket den smalnar av uppåt
float ring(vec3 p, float y, float r, float h, float rund, float smal) { vec3 q = (p - vec3(0., y, 0.)) * vec3(1., 1., 1.1); return length(max(vec2(length(q.xz) - r + smal * q.y, abs(q.y) - h), 0.)) - rund; }
// x = avståndet till ytan, y = vad det är (0 handsken, 1 kanten, 2 ärmen)
vec2 varld(vec3 p) {
  // handflatan: fyra ben från handleden till knogarna
  float d = kon(p, vec3(-.10, -.52, .0), vec3(-.27, .22, .03), .21, .205);
  d = smin(d, kon(p, vec3(-.03, -.52, .02), vec3(-.03, .24, .05), .21, .21), .12);
  d = smin(d, kon(p, vec3(.04, -.52, .02), vec3(.19, .20, .03), .21, .20), .12);
  d = smin(d, kon(p, vec3(.10, -.50, .0), vec3(.36, .10, -.01), .20, .18), .12);
  // pekfingret, de tre böjda fingrarna och tummen
  d = smin(d, bage(p, vec3(-.29, .20, .05), vec3(-.32, .70, .10), vec3(-.31, 1.12, -.02), .178, .152), .10);
  d = smin(d, min(kon(p, vec3(-.02, .25, .04), vec3(-.005, .55, -.02), .175, .172), kon(p, vec3(-.005, .55, -.02), vec3(.0, .42, -.26), .172, .16)), .035);
  d = smin(d, min(kon(p, vec3(.215, .22, .03), vec3(.235, .485, -.04), .165, .160), kon(p, vec3(.235, .485, -.04), vec3(.22, .36, -.26), .160, .15)), .035);
  d = smin(d, min(kon(p, vec3(.40, .12, -.01), vec3(.425, .36, -.07), .142, .138), kon(p, vec3(.425, .36, -.07), vec3(.36, .26, -.26), .138, .12)), .035);
  d = smin(d, bage(p, vec3(-.16, -.36, .0), vec3(-.58, -.06, -.05), vec3(-.59, .30, -.14), .19, .138), .09);
  float kant = ring(p, -.68, .29, .05, .08, 0.), arm = ring(p, -.90, .265, .17, .06, .08);
  return kant < d && kant < arm ? vec2(kant, 1.) : arm < d ? vec2(arm, 2.) : vec2(d, 0.);
}
vec3 normal(vec3 p) { vec2 e = vec2(.0015, 0.); return normalize(vec3(varld(p + e.xyy).x - varld(p - e.xyy).x, varld(p + e.yxy).x - varld(p - e.yxy).x, varld(p + e.yyx).x - varld(p - e.yyx).x)); }
float vra(vec3 p, vec3 n) { float s = 0., w = 1.; for (int i = 1; i <= 6; i++) { float h = .035 * float(i); s += (h - varld(p + n * h).x) * w; w *= .78; } return clamp(1. - 2.1 * s, 0., 1.); }      // mörkt i vecken
float skugga(vec3 p, vec3 l) { float r = 1., t = .03; for (int i = 0; i < 40; i++) { float h = varld(p + l * t).x; r = min(r, 9. * h / t); t += clamp(h, .015, .12); if (r < .005 || t > 2.) break; } return clamp(r, 0., 1.); }
vec4 bild(vec2 px) {
  vec2 u = (px / R - .5) * vec2(1.364, 2.48) + vec2(-.088, .044);
  float lut = .2; mat3 V = mat3(1., 0., 0., 0., cos(lut), sin(lut), 0., -sin(lut), cos(lut)); vec3 o = V * vec3(u, 3.), r = V * vec3(0., 0., -1.);
  float t = 0.; vec2 h; bool tr = false; for (int i = 0; i < 120; i++) { h = varld(o + r * t); if (h.x < .0008) { tr = true; break; } t += h.x * .85; if (t > 6.) break; }
  if (!tr) return vec4(0.);
  vec3 p = o + r * t, n = normal(p), l = normalize(vec3(-.55, .75, .85)); float sk = skugga(p + n * .01, l), kant = pow(1. - max(dot(n, -r), 0.), 2.2); bool vit = h.y < .5, guld = h.y > .5 && h.y < 1.5;
  vec3 farg = vit ? vec3(.99, .985, .975) : guld ? vec3(.98, .72, .19) : vec3(.085, .20, .36);
  vec3 ljus = vec3(1.05, 1.02, .97) * smoothstep(-.45, 1.05, dot(n, l)) * mix(.55, 1., sk) * .86 + (guld ? vec3(.56, .46, .40) : mix(vec3(.36, .43, .56), vec3(.52, .58, .68), n.y * .5 + .5)) * .6 * mix(.3, 1., vra(p, n));
  vec3 c = farg * ljus;
  c = mix(c, farg * (guld ? vec3(.74, .52, .40) : vec3(.44, .55, .74)), kant * .6);      // mörkare åt kanterna i stället för en ritad kontur
  c += pow(max(dot(reflect(-l, n), -r), 0.), 22.) * sk * (vit ? .06 : .16);
  return vec4(clamp(c / (1. + max(c - .9, 0.) * .9), 0., 1.), 1.);
}
void main() { vec4 s = vec4(0.); for (int i = 0; i < AA; i++) for (int j = 0; j < AA; j++) s += bild(gl_FragCoord.xy + (vec2(i, j) + .5) / float(AA) - .5); ut = s / float(AA * AA); }`;

(async () => {
  const wb = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await wb.newPage();
  const bilder = await s.evaluate(async ({ FORM, B, H }) => {
    const c = Object.assign(document.createElement('canvas'), { width: B, height: H }), g = c.getContext('webgl2', { preserveDrawingBuffer: true }), p = g.createProgram();
    for (const [typ, kod] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }'], [g.FRAGMENT_SHADER, FORM]]) { const q = g.createShader(typ); g.shaderSource(q, kod); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); }
    g.linkProgram(p); g.useProgram(p); g.uniform2f(g.getUniformLocation(p, 'R'), B, H); g.enable(g.SCISSOR_TEST);
    for (let y = 0; y < H; y += 40) { g.scissor(0, y, B, 40); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }
    // skuggan: samma form i mörkblått, suddig, med lika stor marginal på alla sidor (MARGINAL i hand.js) och i halv storlek
    const m = 40, k = Object.assign(document.createElement('canvas'), { width: B / 2 + m, height: H / 2 + m }), x = k.getContext('2d'); x.filter = 'blur(7px) brightness(0)'; x.drawImage(c, m / 2, m / 2, B / 2, H / 2);
    x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = '#04162a'; x.fillRect(0, 0, k.width, k.height);
    return [c.toDataURL('image/webp', .92), k.toDataURL('image/webp', .8)];
  }, { FORM, B, H });
  ['hand', 'hand-skugga'].forEach((namn, i) => { const fil = path.join(__dirname, '../img', namn + '.webp'), d = Buffer.from(bilder[i].split(',')[1], 'base64'); fs.writeFileSync(fil, d); console.log(path.relative(process.cwd(), fil), Math.round(d.length / 102.4) / 10 + ' kB'); });
  await wb.close();
})().catch(e => { console.error(e); process.exit(1); });
