// ================= AKVARIETS TANK I 3D (WebGL) =================
// Ritar allt som är innanför glaset: vattnet, sanden, växterna och sakerna på olika djup, bubblorna och fiskarna. Fiskarnas kroppar byggs av samma
// bilder som i resten av spelet och böjer sig när de simmar. Ramen, lampan och bänken runt om är vanlig HTML (akvarium.css).
//   const T = Akvarietank.starta(canvas)       null om telefonen saknar WebGL (då ritas en enklare tank utan 3D, se enkel())
//   T.matt(b, h, dpr, ram)                     tankens storlek i css-punkter. ram = på väg till eller från helskärm (akvarievila.js): då är duken större än tanken, { x, y } är
//                                              tankens hörn i duken, { B, H } dukens storlek, k = hur långt den har kommit (0 till 1), forh = tankens form från början, fisk = så mycket större fiskarna är
//   T.fiskar([{ f, langd }])                   vilka fiskar som simmar (f = fisken i det sparade spelet). De som redan finns simmar vidare
//   T.rita(t, dt)                              en bild. t och dt i sekunder
//   T.mata(x)                                  strör mat på ytan ovanför x (css-punkter). Den sjunker, och fiskarna simmar dit och äter
//   T.var(uid) -> { x, y, b, h } eller null    var fisken syns, i css-punkter      T.traff(x, y) -> f eller null
// Rummet: x åt höger, y neråt (0 = tankens överkant), z = 0 vid glaset och -djupet längst bak, allt i css-punkter. Rutan vid glaset är lika stor som canvasen,
// och kameran står C punkter framför den, så det som är längre bak blir mindre. Kameran rör sig lite i sidled, och i höjdled när man rullar (T.blick).
// Bilderna (img/tank/) görs av akvarium/rita_tank.py, som också skriver ut tabellen SAKER.
(() => {
const SAKER = {               // [x, y, bredd, höjd i saker.webp, var i sidled den står, hur stor del som är nere i sanden]
  gras1: [4, 4, 200, 602, .496, .011], gras2: [212, 4, 253, 474, .447, .007], gras3: [1375, 4, 177, 305, .366, .028], rod: [1003, 4, 245, 355, .623, .018],
  rosett1: [4, 614, 215, 171, .355, .002], rosett2: [227, 614, 188, 138, .534, .003], rosett3: [1168, 614, 106, 90, .504, .004], rot: [473, 4, 522, 356, .524, .015],
  kista: [1560, 4, 294, 246, .475, .099], filter: [1256, 4, 111, 336, .599, .007], matta: [1282, 614, 420, 59, .504, .108],
  sten1: [799, 614, 361, 118, .507, .122], sten2: [423, 614, 368, 132, .516, .109],
};
const ARK = [2048, 1024];     // storleken på saker.webp
const VAJAR = { gras1: 1, gras2: 1, gras3: 1, rod: .5, rosett1: .22, rosett2: .22, rosett3: .2, matta: .12 };
// Vad som står var. x: 'v' från vänster glas, 'h' från höger, 'm' = del av bredden. d = djupet (0 vid glaset, 1 längst bak), s = storlek, a = bara i tankar som är minst så breda (bredd/höjd), v = spegelvänd
const PLATS = [
  ['gras1', 'v', .42, .95, 1], ['gras2', 'v', 1.02, .90, 1], ['gras1', 'h', .28, .84, .95, 0, 1], ['filter', 'h', .74, .97, 1.06], ['gras2', 'h', 1.28, .92, .92, 0, 1],
  ['gras3', 'm', .40, .96, 1.1, 1.25], ['gras2', 'm', .58, .95, .85, 1.9], ['gras1', 'm', .30, .97, .85, 1.9], ['rod', 'm', .70, .86, 1, 1.9],
  ['rod', 'v', .52, .70, 1.05], ['rosett1', 'h', .52, .62, 1.05], ['rot', 'm', .47, .56, .86], ['sten1', 'v', .66, .44, .92], ['sten2', 'h', .62, .40, .9],
  ['rosett2', 'm', .36, .50, .95, 1.25], ['kista', 'm', .60, .30, .74], ['rosett2', 'v', 1.12, .26, .82], ['rosett3', 'h', .30, .20, .9],
  ['matta', 'v', .55, .34, .8], ['matta', 'h', .5, .28, .8], ['matta', 'v', .28, .09, .85], ['matta', 'h', .12, .07, .9], ['rosett3', 'v', .20, .13, .85],
];
const klamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, jamn = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- fiskarnas bilder: samma utseende som på korten, målat i en bild som 3D-kroppen kan ha på sig ----------
// Utseendena är CSS (.look-... i style.css och i världarnas stil.css). Filtret på bilden och lagren .fv-ov/.fv-ov2 läses härifrån, så ett nytt utseende fungerar av sig självt
const delar = s => { const ut = []; let djup = 0, start = 0, cit = ''; for (let i = 0; i <= s.length; i++) { const c = s[i]; if (cit) { if (c === cit) cit = ''; } else if (c === '"' || c === "'") cit = c; else if (c === '(') djup++; else if (c === ')') djup--; else if (i === s.length || (c === ',' && !djup)) { ut.push(s.slice(start, i).trim()); start = i + 1; } } return ut; };
const osynlig = f => f === 'transparent' || /^rgba\(.*,\s*0\)$/.test(f);
const langd = (v, hel) => v.endsWith('%') ? parseFloat(v) / 100 * hel : parseFloat(v) || 0;
const ladda = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function toning(x, def, b, h) {                  // en css-gradient -> en CanvasGradient
  const typ = def.slice(0, def.indexOf('(')), arg = delar(def.slice(def.indexOf('(') + 1, -1)), upprepad = typ.startsWith('repeating'); let g, L;
  const forst = arg[0], sagd = !/^(#|rgb|color|transparent)/.test(forst); if (sagd) arg.shift();
  if (typ.includes('linear')) {
    const v = (sagd ? /deg/.test(forst) ? parseFloat(forst) : { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 }[forst] ?? 180 : 180) * Math.PI / 180, sx = Math.sin(v), sy = -Math.cos(v);
    L = Math.abs(b * sx) + Math.abs(h * sy); g = x.createLinearGradient(b / 2 - sx * L / 2, h / 2 - sy * L / 2, b / 2 + sx * L / 2, h / 2 + sy * L / 2);
  } else {
    const at = /at\s+(\S+)\s+(\S+)/.exec(sagd ? forst : ''), px = at ? langd(at[1], b) : b / 2, py = at ? langd(at[2], h) : h / 2;
    if (typ.includes('conic')) { if (!x.createConicGradient) return 'transparent'; L = 1; g = x.createConicGradient(-Math.PI / 2, px, py); } else { L = Math.hypot(Math.max(px, b - px), Math.max(py, h - py)); g = x.createRadialGradient(px, py, 0, px, py, L); }
  }
  let st = []; for (const a of arg) { const m = /^(rgba?\([^)]*\)|#\w+|\w+)\s*(.*)$/.exec(a); if (m) for (const p of m[2] ? m[2].split(/\s+/) : [null]) st.push([m[1], p === null ? null : langd(p, L) / L]); }
  if (!st.length) return 'transparent'; if (st[0][1] === null) st[0][1] = 0; if (st[st.length - 1][1] === null) st[st.length - 1][1] = 1;
  for (let i = 1; i < st.length; i++) if (st[i][1] === null) { let j = i; while (st[j][1] === null) j++; const a = st[i - 1][1], n = j - i + 1; for (let k = i; k < j; k++) st[k][1] = a + (st[j][1] - a) * (k - i + 1) / n; }
  st = st.map(([f, p], i) => { if (!osynlig(f)) return [f, p]; const n = [st[i - 1], st[i + 1]].find(q => q && !osynlig(q[0])); const t = n && /rgba?\(([^)]*)\)/.exec(n[0]); return [t ? `rgba(${t[1].split(',').slice(0, 3)},0)` : 'rgba(255,255,255,0)', p]; });      // genomskinligt i grannens färg, som css räknar
  if (upprepad) { const p = st[st.length - 1][1]; if (p > .01) { const ett = st; st = []; for (let k = 0; k * p < 1; k++) for (const [f, q] of ett) st.push([f, k * p + q]); } }
  let forra = 0; for (const [f, p] of st) { if (p > 1) break; g.addColorStop(forra = klamp(Math.max(p, forra), 0, 1), f); } return g;
}
async function malaLager(x, cs, X, Y, B, H, hela) {     // alla bakgrunder i ett element, den sista underst
  const bilder = delar(cs.backgroundImage), stl = delar(cs.backgroundSize), pos = delar(cs.backgroundPosition), rep = delar(cs.backgroundRepeat), fran = (L, i) => L[i % L.length];
  if (cs.backgroundColor && !osynlig(cs.backgroundColor)) { x.fillStyle = cs.backgroundColor; x.fillRect(X, Y, B, H); }
  for (let i = bilder.length - 1; i >= 0; i--) {
    if (bilder[i] === 'none') continue; let bild = null, forh = B / H;
    if (bilder[i].startsWith('url')) {
      let u = bilder[i].slice(4, -1).replace(/^["']|["']$/g, '').replace(/\\(["'])/g, '$1');
      if (u.startsWith('data:image/svg+xml')) { let s = u.slice(u.indexOf(',') + 1); try { s = decodeURIComponent(s); } catch (e) {} const m = /viewBox=['"]\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s); if (m) { forh = m[1] / m[2]; if (!/<svg[^>]*\swidth=/.test(s)) s = s.replace('<svg', `<svg width="${m[1] * 3}" height="${m[2] * 3}"`); } u = 'data:image/svg+xml,' + encodeURIComponent(s); }
      bild = await ladda(u); if (!bild) continue;
    }
    const [sb, sh = 'auto'] = (hela ? '100% 100%' : fran(stl, i)).split(/\s+/);
    let b, h;
    if (sb === 'contain' || sb === 'cover') { const k = (sb === 'contain' ? Math.min : Math.max)(B / forh, H); h = k; b = k * forh; } else { b = sb === 'auto' ? null : langd(sb, B); h = sh === 'auto' ? null : langd(sh, H); if (b === null && h === null) { b = bild ? bild.width : B; h = bild ? bild.height : H; } else if (b === null) b = bild ? h * forh : B; else if (h === null) h = bild ? b / forh : H; }
    if (b < 1 || h < 1) continue; const [px, py = '50%'] = fran(pos, i).split(/\s+/), x0 = px.endsWith('%') ? parseFloat(px) / 100 * (B - b) : parseFloat(px) || 0, y0 = py.endsWith('%') ? parseFloat(py) / 100 * (H - h) : parseFloat(py) || 0, en = /no-repeat/.test(fran(rep, i));
    const ruta = document.createElement('canvas'), k = 2; ruta.width = Math.max(1, Math.round(b * k)); ruta.height = Math.max(1, Math.round(h * k)); const r = ruta.getContext('2d'); r.scale(ruta.width / b, ruta.height / h); if (bild) r.drawImage(bild, 0, 0, b, h); else { r.fillStyle = toning(r, bilder[i], b, h); r.fillRect(0, 0, b, h); }
    x.save(); x.beginPath(); x.rect(X, Y, B, H); x.clip(); for (let yy = en ? y0 : y0 - Math.ceil(y0 / h) * h; yy < H; yy += h) { for (let xx = en ? x0 : x0 - Math.ceil(x0 / b) * b; xx < B; xx += b) { x.drawImage(ruta, X + xx, Y + yy, b, h); if (en) break; } if (en) break; } x.restore();
  }
}
const BLANDA = { screen: 'screen', multiply: 'multiply', 'hard-light': 'hard-light', 'soft-light': 'soft-light', overlay: 'overlay', color: 'color' };
// -> { duk, sken: [r, g, b] eller null, glans: 0 till 1 }
async function malaFisk(f) {
  const S = window.SPEL, src = S.fiskFil(f), im = await ladda(src); if (!im) return null;
  const b = im.naturalWidth, h = im.naturalHeight, duk = document.createElement('canvas'), x = duk.getContext('2d', { willReadFrequently: true }); duk.width = b; duk.height = h; x.drawImage(im, 0, 0);
  if (f.boss && f.bossNiva > 1) return { duk, form: im, sken: null, glans: 0 };          // egna bilder som inte ska färgas om
  const B = 240, H = B * h / b, el = document.createElement('div'); el.className = 'look-' + S.lookKlass(f.look); el.style.cssText = `position:fixed;left:0;top:0;visibility:hidden;width:${B}px;height:${H}px`;      // korten är ungefär så breda, och mönstren är gjorda för det
  el.innerHTML = '<div class="fv-fish" style="position:absolute;inset:0;width:100%;height:100%;transform:none">' + (S.lookKlass(f.look) === 'glodande' ? '<i class="glodsken"><i></i></i>' : '') + '<img alt=""><div class="fv-ov" style="animation:none"></div><div class="fv-ov2" style="animation:none"></div></div>'; document.body.appendChild(el);
  let sken = null, glans = 0;
  try {
    const bild = el.querySelector('img'), cb = getComputedStyle(bild), px = x.getImageData(0, 0, b, h); if (window.Boss && window.Boss.filtrera) window.Boss.filtrera(px.data, cb.filter); const ge = +cb.opacity; if (ge < 1) for (let i = 3; i < px.data.length; i += 4) px.data[i] *= lerp(1, ge, .6); x.putImageData(px, 0, 0);
    const eget = el.querySelector('.glodsken i'), s = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(eget ? getComputedStyle(eget, '::before').backgroundColor : getComputedStyle(el.firstChild).filter);      // skenet runt fisken
     if (s && +s[1] + +s[2] + +s[3] > 150) sken = [s[1] / 255, s[2] / 255, s[3] / 255];
    for (const lager of el.querySelectorAll('.fv-ov,.fv-ov2')) {
      const cs = getComputedStyle(lager), syns = +cs.opacity; if (!syns) continue;
      const T = document.createElement('canvas'), y = T.getContext('2d'); T.width = b; T.height = h; y.scale(b / B, h / H); await malaLager(y, cs, 0, 0, B, H);
      for (const p of ['::before', '::after']) { const c = getComputedStyle(lager, p); if (!c.content || c.content === 'none' || c.backgroundImage === 'none') continue;
        if (c.animationName === 'svep') { glans = Math.max(glans, syns * (cs.mixBlendMode === 'soft-light' ? .5 : 1)); continue; }      // en glansstrimma som sveper förbi: den ritas i rörelse av 3D-kroppen
        if (cs.mixBlendMode === 'color') { await malaLager(y, c, 0, 0, B, H, true); continue; }      // regnbågen är flera gånger så bred som fisken och rör sig: här får hela plats på fisken
        const m = /matrix\(([^)]*)\)/.exec(c.transform), [, , , , mx, my] = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0], w = parseFloat(c.width) + (c.boxSizing === 'border-box' ? 0 : parseFloat(c.paddingLeft) || 0), hh = c.boxSizing === 'border-box' ? parseFloat(c.height) : parseFloat(c.height) + (parseFloat(c.paddingBottom) || 0); if (w > 1 && hh > 1) await malaLager(y, c, (parseFloat(c.left) || 0) + (parseFloat(c.marginLeft) || 0) + mx, (parseFloat(c.top) || 0) + (parseFloat(c.marginTop) || 0) + my, w, hh); }
      y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(im, 0, 0); x.globalCompositeOperation = BLANDA[cs.mixBlendMode] || 'source-over'; x.globalAlpha = syns; x.drawImage(T, 0, 0); x.globalAlpha = 1;
    }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over';
  } catch (e) { console.warn('akvariet: utseendet', f.look, e); } finally { el.remove(); }
  return { duk, form: im, sken, glans };
}

// ---------- fiskens form: för varje kolumn i bilden är den täckande delen kroppen (fenorna är lite genomskinliga), och den blir en oval ----------
const NU = 24, NV = 14, NF = 26;                 // kroppens ringar och hörn i varje ring, och fenskivans kolumner
function form(im, tjock) {
  const b = 200, h = Math.max(8, Math.round(b * im.naturalHeight / im.naturalWidth)), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = b; c.height = h; x.drawImage(im, 0, 0, b, h);
  const px = x.getImageData(0, 0, b, h).data, topp = new Float32Array(b), hojd = new Float32Array(b);
  for (let i = 0; i < b; i++) { let s = -1; for (let j = 0; j <= h; j++) { const full = j < h && px[(j * b + i) * 4 + 3] > 246; if (full && s < 0) s = j; else if (!full && s >= 0) { if (j - s > hojd[i]) { hojd[i] = j - s; topp[i] = s; } s = -1; } } }
  let mitt = 0; for (let i = 0; i < b; i++) if (hojd[i] > hojd[mitt]) mitt = i;
  let v = mitt, n = mitt; const hm = hojd[mitt]; while (v > 0 && hojd[v - 1] > hm * .15) v--; while (n < b - 1 && hojd[n + 1] > 1) n++;
  const med = (F, i) => { let s = 0, k = 0; for (let d = -4; d <= 4; d++) if (i + d >= v && i + d <= n) { s += F[i + d]; k++; } return s / k; }, ringar = [];
  for (let i = 0; i <= NU; i++) { const q = i / NU, kol = Math.min(n, Math.round(lerp(v, n, 1 - Math.pow(1 - q, 1.4)))), hh = i === NU ? 0 : med(hojd, kol), t = med(topp, kol); ringar.push([(kol + .5) / b, (t + med(hojd, kol) / 2) / h, hh / 2 / h, hh / 2 / b * tjock * lerp(.4, 1, jamn(0, .5, q))]); }      // var, mitten, halva höjden, halva bredden (i längder)
  return { ringar, forh: h / b, tjock: hm / b };
}

// ---------- skuggningen på grafikkortet ----------
const GEM = `precision highp float; uniform vec4 uRum; uniform vec3 uKam; uniform float uTid;
vec4 plats(vec3 p){ float w = (uRum.z - p.z) / uRum.z; vec2 s = uKam.xy + (p.xy - uKam.xy) / w; return vec4((s.x / uRum.x * 2. - 1.) * w, (1. - s.y / uRum.y * 2.) * w, 0., w); }
vec3 vatten(float y){ y = clamp(y, 0., 1.); return mix(mix(vec3(.33, .74, .84), vec3(.085, .47, .64), smoothstep(0., .42, y)), vec3(.02, .24, .38), smoothstep(.36, 1., y)); }
vec3 dis(vec3 c, vec3 p, float k){ float d = clamp(-p.z / uRum.w, 0., 1.), y = p.y / uRum.y; c = clamp(c, 0., 1.25); vec3 m = min(c, 1.); c = mix(c, m * m * (3. - 2. * m), .35); c *= mix(1.12, .84, smoothstep(.05, .9, y)); return mix(c, vatten(y), k * d); }`;
const PROG = {
  // stora ytor. uTyp: 0 bakväggen, 1 sanden, 2 sidoglaset, 3 vattenytan underifrån, 4 vattenlinjen och luften ovanför, 5 gruset mot glaset, 6 ljusstrålarna
  yta: [`attribute vec3 aP; varying vec3 vP; void main(){ vP = aP; gl_Position = plats(aP); }`,
    `varying vec3 vP; uniform float uTyp, uYta, uSk; uniform sampler2D uSand, uGrus, uKau;
float ljusnat(vec2 q){ float a = texture2D(uKau, q + vec2(uTid * .021, uTid * .013)).r, b = texture2D(uKau, q * .83 + vec2(.37 - uTid * .017, uTid * .019)).r; return min(a, b); }
void main(){ float x = vP.x / uRum.x, y = vP.y / uRum.y, d = clamp(-vP.z / uRum.w, 0., 1.); vec4 c = vec4(1.);
  if (uTyp < .5) { float l = exp(-pow((x - .5) * 1.7, 2.)); vec3 v = vatten(y) * (.78 + .34 * l); v += vec3(.12, .20, .19) * exp(-y * 8.) * (.6 + .5 * l); v += vec3(.10, .16, .15) * ljusnat(vec2(vP.x + vP.y * .4, vP.y * .22) / uSk * .9) * (1. - smoothstep(.0, .75, y)); c.rgb = v; }
  else if (uTyp < 1.5) { vec2 q = vec2(vP.x, vP.z * 1.15) / uSk; vec3 s = texture2D(uSand, q * 1.55).rgb; float k = ljusnat(q * .95); s = s * (.88 + .30 * exp(-pow((x - .5) * 1.8, 2.))) + vec3(.62, .64, .50) * k * (1. - .45 * d); c.rgb = mix(s, vatten(.95) * 1.35, .06 + .40 * d); c.rgb *= 1. - .30 * smoothstep(.82, 1., d); }
  else if (uTyp < 2.5) { float kant = smoothstep(.10, 0., d); c = vec4(vatten(y) * .72 + vec3(.0, .05, .05), .56 + .20 * d); c.rgb += vec3(.40, .62, .58) * kant * .55 + vec3(.02, .06, .07) * smoothstep(.93, 1., d); c.a = mix(c.a, .85, kant); }
  else if (uTyp < 3.5) { vec2 q = vec2(vP.x, vP.z * .8) / uSk; float k = ljusnat(q * 1.3), k2 = texture2D(uKau, q * .6 - uTid * .02).r; c.rgb = mix(vec3(.40, .80, .86), vec3(.20, .60, .72), d) + vec3(.6, .5, .42) * (k * 1.3 + k2 * .22); c.a = .93; }
  else if (uTyp < 4.5) { float w = uYta + sin(vP.x * .045 + uTid * 1.7) * .7 + sin(vP.x * .021 - uTid * 1.1) * .8, r = vP.y - w; if (r > 5.) discard; vec3 luft = mix(vec3(.99, 1., .97), vec3(.70, .88, .90), clamp(vP.y / uYta, 0., 1.)); c = r < 0. ? vec4(luft, 1.) : vec4(vec3(.93, 1., 1.), .0); float l = smoothstep(2.2, .2, abs(r - .6)); c = vec4(mix(c.rgb, vec3(1.), l), max(c.a, l * .92)); c = mix(c, vec4(.03, .28, .36, .5), smoothstep(1.6, 3., r) * smoothstep(5., 3., r)); }
  else if (uTyp < 5.5) { vec3 g = texture2D(uGrus, vec2(vP.x / uSk * .62, (vP.y - uYta) / (uRum.y - uYta))).rgb; float r = (vP.y - uYta) / (uRum.y - uYta); c.rgb = g * vec3(.93, .98, .98) * (.80 + .26 * exp(-pow((x - .5) * 1.8, 2.))) * mix(1.05, .72, r) + vec3(.35, .38, .30) * smoothstep(.07, .0, r); }
  else { float s = 0., u = x - (y - .1) * .16 * (x - .4); s += smoothstep(.10, .0, abs(u - .22 - .02 * sin(uTid * .23))) * (.7 + .3 * sin(uTid * .5)); s += smoothstep(.06, .0, abs(u - .43 + .015 * sin(uTid * .31))) * (.6 + .4 * sin(uTid * .37 + 2.)); s += smoothstep(.12, .0, abs(u - .64)) * (.6 + .4 * sin(uTid * .29 + 4.)); s += smoothstep(.05, .0, abs(u - .85 - .02 * sin(uTid * .19))) * (.6 + .4 * sin(uTid * .43 + 1.)); c = vec4(vec3(.72, .92, .86) * s * .11 * pow(max(0., 1. - y), 1.3), 0.); }
  gl_FragColor = vec4(c.rgb * (uTyp > 5.5 ? 1. : c.a), c.a); }`],
  // växterna och sakerna. aV = hur mycket hörnet vajar, och när
  sak: [`attribute vec3 aP; attribute vec2 aU, aV; varying vec2 vU; varying vec3 vP; void main(){ vU = aU; vec3 p = aP; p.x += aV.x * (sin(uTid * .9 + aV.y) * .7 + sin(uTid * 1.7 + aV.y * 2.3 + p.y * .02) * .3); vP = p; gl_Position = plats(p); }`,
    `varying vec2 vU; varying vec3 vP; uniform sampler2D uBild, uKau; uniform float uSk, uSpeg; void main(){ vec4 c = texture2D(uBild, vU); if (c.a < .01) discard; vec3 f = c.rgb / c.a; float k = min(texture2D(uKau, vec2(vP.x + vP.z, vP.y * .55) / uSk * 1.5 + uTid * vec2(.02, .012)).r, texture2D(uKau, vec2(vP.x - vP.z, vP.y * .5) / uSk * 1.3 - uTid * vec2(.017, -.014)).r); f += f * k * .95 * smoothstep(.95, .2, vP.y / uRum.y); f = dis(f, vP, .34); if (uSpeg > 0.) f = mix(f, vatten(vP.y / uRum.y), .25); gl_FragColor = vec4(f * c.a, c.a); }`],
  // fiskarna. aN = åt vilket håll ytan vetter
  fisk: [`attribute vec3 aP, aN; attribute vec2 aU; uniform vec2 uZ; varying vec3 vP, vN; varying vec2 vU; void main(){ vP = aP; vN = aN; vU = aU; gl_Position = plats(aP); gl_Position.z = (uZ.x - (aP.z - uZ.y) * .00002) * gl_Position.w; }`,
    `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D uBild, uKau; uniform float uSk, uGlans, uFas, uSyn; void main(){ vec4 c = texture2D(uBild, vU); if (c.a < .02) discard; vec3 f = c.rgb / c.a, N = normalize(vN); float upp = -N.y, mot = abs(N.z);
  f *= .74 + .34 * mot + .22 * upp; float k = min(texture2D(uKau, vec2(vP.x, vP.z - vP.y * .4) / uSk * 1.1 + uTid * vec2(.022, .015)).r, texture2D(uKau, vec2(vP.x, vP.z + vP.y * .3) / uSk * .9 - uTid * vec2(.018, -.012)).r); f += (f * .9 + .10) * k * 1.7 * smoothstep(-.1, .75, upp + .15);
  if (uGlans > 0.) { float g = fract(uTid * .22 + uFas) * 2.2 - .6, s = smoothstep(.13, 0., abs(vU.x + (vU.y - .5) * .25 - g)); f = 1. - (1. - min(f, 1.)) * (1. - s * uGlans * .62); }
  f = dis(f, vP, .26); gl_FragColor = vec4(f * c.a, c.a) * uSyn; }`],
  // mjuka fläckar: skuggor på sanden och skenet runt fina fiskar. aF = färgen
  flack: [`attribute vec3 aP; attribute vec2 aU; attribute vec4 aF; varying vec2 vU; varying vec4 vF; void main(){ vU = aU; vF = aF; gl_Position = plats(aP); }`, `varying vec2 vU; varying vec4 vF; void main(){ float r = length(vU), a = pow(max(0., 1. - r), 1.6); gl_FragColor = vF * a; }`],
  // maten: små flagor. aF = färgen och storleken, aS = hur den är vriden
  mat: [`attribute vec3 aP; attribute vec4 aF; attribute vec2 aS; uniform float uDpr; varying vec3 vF, vP; varying vec2 vS; void main(){ vF = aF.rgb; vS = aS; vP = aP; gl_Position = plats(aP); gl_PointSize = aF.w * uDpr / gl_Position.w; }`,
    `varying vec3 vF, vP; varying vec2 vS; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float c = cos(vS.x), s = sin(vS.x); q = mat2(c, s, -s, c) * q; q.y *= 1.35 + .5 * sin(vS.x * .7); float v = atan(q.y, q.x), r = length(q) + .10 * sin(v * 3. + vS.x) + .05 * sin(v * 7.), a = smoothstep(.86, .70, r) * vS.y; if (a < .01) discard; gl_FragColor = vec4(dis(vF * (.86 + .30 * (gl_PointCoord.x < .5 ? 1. - gl_PointCoord.y : .6)), vP, .35), 1.) * a; }`],
  // bubblorna. aB = kolumnens plats, aD = [fas, fart, storlek, hur mycket den vinglar]
  bubbla: [`attribute vec3 aB; attribute vec4 aD; uniform float uYta, uDpr; varying float vA; void main(){ float t = fract(aD.x + uTid * aD.y), y = mix(aB.y, uYta + 3., t); vec3 p = vec3(aB.x + sin(t * 17. + aD.x * 40.) * aD.w * (.3 + t), y, aB.z + cos(t * 13. + aD.x * 20.) * aD.w * .6); gl_Position = plats(p); gl_PointSize = aD.z * (.65 + .55 * t) * uDpr / gl_Position.w; vA = smoothstep(0., .05, t) * smoothstep(1., .97, t); }`,
    `varying float vA; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = length(q); if (r > 1.) discard; float kant = smoothstep(.55, .92, r) * smoothstep(1., .9, r), g = smoothstep(.34, .0, length(q - vec2(-.34, -.38))), n = smoothstep(.5, .1, length(q - vec2(.25, .42))) * .35; float a = (kant * .62 + g * .95 + n + .07) * vA; gl_FragColor = vec4(vec3(.90, .99, 1.) * a, a); }`],
};

function starta(cv) {
  const val = { alpha: false, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' };
  const gl = cv.getContext('webgl2', val) || cv.getContext('webgl', val); if (!gl) return enkel(cv);
  let W = 360, H = 430, C = 1400, D = 230, dpr = 1, U = 430, YTA = 26, SANDY = 396, P = {}, tex = {}, redo = false, buf = {}, skarp = null, saker = [], antalSaker = 0, spegelN = 0, bubN = 0, dod = false, ram = null, FS = 1;      // FS = så mycket större (och snabbare) fiskarna är i helskärm
  const kam = { x: 180, y: 180, mal: 0, rull: 0 }, akt = [], SK = () => U * .62, golv = z => SANDY + z * .10;      // sanden stiger lite bakåt
  function skugga(typ, kod) { const s = gl.createShader(typ); gl.shaderSource(s, GEM + '\n' + kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function bygg() {
    skarp = gl.getExtension('EXT_texture_filter_anisotropic'); P = {}; for (const n in PROG) { const p = gl.createProgram(); gl.attachShader(p, skugga(gl.VERTEX_SHADER, PROG[n][0])); gl.attachShader(p, skugga(gl.FRAGMENT_SHADER, PROG[n][1])); gl.linkProgram(p); const a = {}, u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const q = gl.getActiveAttrib(p, i).name; a[q] = gl.getAttribLocation(p, q); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } P[n] = { p, a, u }; }
    for (const n of ['yta', 'sak', 'fisk', 'flack', 'bubbla', 'mat', 'index']) buf[n] = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const id = []; for (let i = 0; i < NU; i++) for (let k = 0; k < NV; k++) { const a = i * (NV + 1) + k, b = a + NV + 1; id.push(a, b, a + 1, a + 1, b, b + 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW);
  }
  const TVA = !!gl.texStorage2D;
  function textur(bild, upprepa) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); const pot = TVA || !(bild.width & (bild.width - 1) || bild.height & (bild.height - 1)); if (pot) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); const r = upprepa ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); if (skarp && upprepa) gl.texParameterf(gl.TEXTURE_2D, skarp.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
  const filer = {}; const bilder = Promise.all(['saker', 'sand', 'grus', 'kaustik'].map(async n => { filer[n] = await ladda(`img/tank/${n}.webp`); }));
  const laggUpp = () => { for (const n in filer) if (filer[n]) tex[n] = textur(filer[n], n !== 'saker'); redo = !!(tex.saker && tex.sand && tex.grus && tex.kaustik); };
  try { bygg(); } catch (e) { console.warn('akvariet:', e); return enkel(cv); }
  bilder.then(() => { if (!gl.isContextLost()) { laggUpp(); stall(); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dod = true; redo = false; });
  cv.addEventListener('webglcontextrestored', () => { dod = false; try { bygg(); laggUpp(); if (redo) stall(); for (const q of akt) if (q.bild) q.tex = textur(q.bild.duk); } catch (e) { console.warn('akvariet:', e); } });

  // ---------- ställ ut allt efter hur stor tanken är ----------
  function stall() {
    const k = Math.min((SANDY - YTA) / 3.18, W / 2.6), L = [], forh = W / H, smal = klamp(W / (k * 3.5), .72, 1);      // k = så många punkter en enhet i Blender blir (i en hög och smal tank når växterna inte ända upp). smal = lite mindre saker i en smal tank
    PLATS.forEach(([n, fran, x, d, storlek, minst = 0, vand], nr) => {
      const s = storlek * (ram ? lerp(ram.forh >= minst, ram.B / ram.H >= minst, jamn(.15, 1, ram.k)) : forh >= minst); if (s < .02) return;      // det som bara får plats i helskärm växer upp ur sanden på vägen dit
      const [ax, ay, b, h, mx, my] = SAKER[n], z = -d * D, m = k / 190 * s * (n.startsWith('gras') || n === 'filter' ? 1 : smal), sm = fran === 'm' ? 1 : smal; const X = fran === 'v' ? x * k * sm : fran === 'h' ? W - x * k * sm : x * W; L.push({ n, z, X, B: b * m, H: h * m, mx: vand ? 1 - mx : mx, my, u: [ax / ARK[0], ay / ARK[1], (ax + b) / ARK[0], (ay + h) / ARK[1]], vand, fas: nr * 2.4 % 6.28 });
    });
    const filt = L.find(q => q.n === 'filter'); saker = L.sort((a, b) => a.z - b.z); const v = []; let fro = 3; const r = () => (fro = fro * 16807 % 2147483647) / 2147483647;
    const lagg = (q, X, vand) => {               // en skiva med några rader, så att växten böjer sig mjukt
      const rader = VAJAR[q.n] ? 7 : 1, y0 = q.n === 'filter' ? YTA + 14 + q.H * (1 - q.my) : golv(q.z), fas = q.fas, mx = vand ? 1 - q.mx : q.mx; let [u0, v0, u1, v1] = q.u; if (vand !== !!q.vand) [u0, u1] = [u1, u0];
      for (let i = 0; i < rader; i++) { const hor = j => { const a = j / rader, sv = (VAJAR[q.n] || 0) * q.H * .055 * Math.pow(1 - a, 1.7); return [[X - q.B * mx, y0 - q.H * (1 - q.my) + q.H * a, q.z, u0, v0 + (v1 - v0) * a, sv, fas], [X + q.B * (1 - mx), y0 - q.H * (1 - q.my) + q.H * a, q.z, u1, v0 + (v1 - v0) * a, sv, fas]]; }, [a, b] = hor(i), [c, d] = hor(i + 1); v.push(...a, ...c, ...b, ...b, ...c, ...d); }
      return rader * 6;
    };
    antalSaker = 0; for (const q of saker) { q.start = antalSaker; q.antal = lagg(q, q.X, false); antalSaker += q.antal; }
    spegelN = 0; for (const q of saker) for (const X of [-q.X, 2 * W - q.X]) if (X + q.B > -.25 * W && X - q.B < 1.25 * W) spegelN += lagg(q, X, true);      // det som speglas i sidoglasen: samma saker utanför tanken, spegelvända
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.sak); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    // ytorna
    const ruta = (a, b, c, d) => [...a, ...b, ...c, ...c, ...b, ...d], M = W * .6, y = [];
    y.push(...ruta([-M, YTA, -D], [-M, SANDY, -D], [W + M, YTA, -D], [W + M, SANDY, -D]));                       // 0 bakväggen
    y.push(...ruta([-M, golv(-D), -D], [-M, SANDY, 0], [W + M, golv(-D), -D], [W + M, SANDY, 0]));               // 1 sanden
    y.push(...ruta([0, YTA, -D], [0, golv(-D), -D], [0, YTA, 0], [0, SANDY, 0]), ...ruta([W, YTA, 0], [W, SANDY, 0], [W, YTA, -D], [W, golv(-D), -D]));      // 2 sidoglasen
    y.push(...ruta([-M, YTA, -D], [-M, YTA, 0], [W + M, YTA, -D], [W + M, YTA, 0]));                             // 3 ytan
    y.push(...ruta([0, 0, 0], [0, YTA + 6, 0], [W, 0, 0], [W, YTA + 6, 0]));                                     // 4 luften och vattenlinjen
    y.push(...ruta([0, SANDY, 0], [0, H, 0], [W, SANDY, 0], [W, H, 0]));                                         // 5 gruset
    y.push(...ruta([0, YTA, 0], [0, H, 0], [W, YTA, 0], [W, H, 0]));                                             // 6 strålarna
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.yta); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(y), gl.STATIC_DRAW);
    // bubblorna: en jämn strom från filtret, och några ur kistan
    const bub = [], kista = saker.find(q => q.n === 'kista'), strom = (x, y, z, n, stor, vid, lugn) => { fro = lugn ? 7 : 3; for (let i = 0; i < n; i++) bub.push(x + (r() - .5) * vid, y, z + (r() - .5) * vid, r(), (lugn ? .13 : .17) + r() * .07, stor * (.5 + r() * .8) * Math.min(1, n - i), 2 + r() * 5); };
    strom(filt.X - filt.B * .9, golv(filt.z) - 4, filt.z + 14, 26 * klamp(H / 430, .6, 1.2), U * .017, 16); if (kista) strom(kista.X, golv(kista.z) - kista.H * .5, kista.z, 7, U * .02, kista.B * .4, true);
    bubN = bub.length / 7; gl.bindBuffer(gl.ARRAY_BUFFER, buf.bubbla); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bub), gl.STATIC_DRAW);
  }
  function matt(b, h, d, r = null) {
    const db = r ? r.B : b, dh = r ? r.H : h, nd = Math.min(d, 3, Math.sqrt(3.7e6 / (db * dh))), B = Math.round(db * nd), Ho = Math.round(dh * nd); if (b === W && h === H && cv.width === B && cv.height === Ho && !r && !ram) return;
    const gW = W, gH = H, gD = D, folj = r || ram, hel = r ? v => v : Math.round; ram = r; FS = r ? r.fisk : 1; W = b; H = h; dpr = nd; if (cv.width !== B || cv.height !== Ho) { cv.width = B; cv.height = Ho; }
    U = Math.min(H, W * 1.25); D = klamp(W * .55, 170, 300); C = D * 5.6; YTA = hel(klamp(H * .06, 16, 30 * FS) * (r ? 1 - .5 * r.k : 1)); SANDY = hel(H - klamp(H * .085, 22, 42 * FS)); kam.x = W / 2; kam.y *= H / gH;
    for (const q of akt) { q.x = q.x / gW * W; q.y = q.y / gH * H; q.z = klamp(q.z / gD * D, -D * .8, -D * .1); if (folj) { q.mx = q.mx / gW * W; q.my = q.my / gH * H; q.mz = q.mz / gD * D; } else nyttMal(q); } if (redo) stall();      // på väg till helskärm simmar de vidare dit de var på väg, och vattnet stiger så att den ljusa luften överst inte bländar
  }

  // ---------- hur fiskarna simmar ----------
  const grans = q => ({ x0: q.L * .5 + 10, x1: W - q.L * .5 - 10, y0: YTA + q.h * .55 + 10, y1: SANDY - q.h * .5 - D * .05 - 12, z0: -D * .82, z1: -D * .10 });
  const vart = (q, mx, my, fart, t) => [q.x + klamp(mx - q.x, -fart * t, fart * t), q.y + klamp(my - q.y, -13 * t, 13 * t)];      // ungefär var fisken är om t sekunder
  function nyttMal(q) {
    const g = grans(q), fart = q.fart = (15 + Math.random() * 15) * klamp(W / 420, .85, 1.5); let bast = null, b = 1e9;
    const kant = Math.random() < .75 ? q.x < W / 2 ? .75 : 0 : -1;      // oftast över till andra sidan, så att den hinner simma en bit
    for (let i = 0; i < 14; i++) {               // den av fjorton vägar där den är minst i vägen för de andra: då syns alla
      const rx = kant < 0 ? Math.random() : kant + Math.random() * .25, m = [lerp(g.x0, Math.max(g.x0, g.x1), rx), lerp(g.y0, Math.max(g.y0, g.y1), Math.random()), lerp(g.z0, g.z1, Math.random())]; let n = Math.random() * .15;
      for (let t = 1.5; t < 10; t += 1.7) { const [x, y] = vart(q, m[0], m[1], fart, t);
        for (const o of akt) if (o !== q) { const [ox, oy] = vart(o, o.mx, o.my, o.fart || 20, t), kx = 1 - Math.abs(x - ox) / ((q.L + o.L) * .55), ky = 1 - Math.abs(y - oy) / ((q.h + o.h) * .6); if (kx > 0 && ky > 0) n += Math.min(1, kx * 2) * ky; } }
      if (n < b) { b = n; bast = m; }
    }
    [q.mx, q.my, q.mz] = bast; q.vila = Math.random() < .28 ? 1 + Math.random() * 2.5 : 0; q.kvar = 14;
  }
  // ---------- maten: bara för skojs skull, ingen fisk är hungrig eller mår dåligt utan den ----------
  const mat = [], MATFARG = [[.86, .36, .12], [.93, .55, .18], [.72, .20, .10], [.80, .62, .26]];      // flagorna i vattnet: { x, y, z, ... tar = fisken som är på väg till den }
  function stro(px) {
    for (let i = 0; i < 16 && mat.length < 64; i++) {
      const z = -D * (.22 + .34 * Math.random()), w = (C - z) / C, x = kam.x + (px - kam.x) * w + (Math.random() + Math.random() - 1) * Math.min(80, W * .16);
      mat.push({ x: klamp(x, 14, W - 14), y: YTA + 2, z, flyter: .15 + Math.random() * 1.1, fart: 17 + Math.random() * 17, fas: Math.random() * 6.3, r: (6.5 + Math.random() * 4.5) * FS, farg: MATFARG[i % 4], syn: 0, ligger: 0 });
    }
  }
  function sjunk(dt) {
    for (let i = mat.length; i--;) {
      const m = mat[i]; m.fas += dt * 1.6; m.flyter -= dt; const botten = golv(m.z) - 3;
      if (m.y < botten) { m.syn = Math.min(1, m.syn + dt * 6); if (m.flyter < 0) { m.y = Math.min(botten, m.y + m.fart * dt); m.x = klamp(m.x + Math.sin(m.fas * 1.7) * 9 * dt, 8, W - 8); } }
      else if ((m.ligger += dt) > 5) m.syn -= dt * .8;      // det ingen hann med löses upp på botten
      if (m.syn < 0) mat.splice(i, 1);
    }
  }
  // flagan fisken är på väg till: den närmaste som ingen annan tar, och hellre en framför nosen än en bakom
  function byte(q) {
    if (q.bit && mat.includes(q.bit)) return q.bit; let bast = null, b = 1e9; const at = Math.cos(q.v) < 0 ? -1 : 1;
    for (const m of mat) { if (m.ligger > 3.5) continue; const fram = (m.x - q.x) * at, n = Math.hypot(m.x - q.x - at * q.L * .45, (m.y - q.y) * 1.2, (m.z - q.z) * .5) + (fram < q.L * .3 ? q.L * .8 : 0) + (akt.some(o => o !== q && o.bit === m) ? 160 : 0); if (n < b) { b = n; bast = m; } }
    return q.bit = bast;
  }
  // -> true medan fisken jagar en flaga. Den simmar fort dit, bromsar in framför den och snappar åt sig den med munnen
  function jaga(q, g, dt) {
    const m = mat.length ? byte(q) : null; if (!m) { if (q.jagar) { q.jagar = false; q.bit = null; nyttMal(q); } return false; }
    q.jagar = true; q.vila = 0; q.kvar = 14; const c = Math.cos(q.v), mun = q.x + c * q.L * .45, dx = m.x - mun, dy = klamp(m.y, g.y0, Math.max(g.y0, g.y1)) - q.y;
    q.mz = klamp(m.z, g.z0, g.z1); q.mx = Math.abs(m.x - q.x) < q.L * .32 ? q.x + (c < 0 ? -1 : 1) * 40 : m.x; q.my = q.y + dy;
    q.jfart = Math.abs(dx) < 30 || dx * c < 0 ? .7 : Math.abs(dx) < 90 ? 1.7 : 3.2; q.jhojd = klamp(dy * 2.2, -62, 62);
    if (Math.abs(dx) < 11 + q.L * .06 && Math.abs(m.y - q.y) < 12 + q.h * .4 && Math.abs(m.z - q.z) < D * .3) { mat.splice(mat.indexOf(m), 1); q.bit = null; q.slag = 1.3; }
    return true;
  }
  function simma(q, dt) {
    const g = grans(q), jagar = jaga(q, g, dt); q.vila = Math.max(0, q.vila - dt); q.kvar -= dt;
    let dx = q.mx - q.x; if (!jagar && (Math.abs(dx) < 14 || q.kvar < 0)) { nyttMal(q); dx = q.mx - q.x; }
    const at = dx > 0 ? 1 : -1, dz = klamp((q.mz - q.z) / 90, -.42, .42), mal = q.vila ? Math.round(q.v / Math.PI) * Math.PI + .1 * Math.sin(q.fas * .13) : at > 0 ? dz : Math.PI - dz;      // 0 = åt höger, pi = åt vänster, pi/2 = mot glaset
    if (Math.abs(Math.cos(q.v) - at) > 1.2 && !q.vander && !q.vila) q.vander = q.z > -D * .45 ? -1 : 1;      // vänder bort från glaset om den är nära det, annars mot det
    let d = mal - q.v; d = Math.atan2(Math.sin(d), Math.cos(d)); if (q.vander) { if (Math.abs(d) < .5) q.vander = 0; else if (q.vander * (Math.cos(q.v) >= 0 ? 1 : -1) * d < 0 && Math.abs(d) > 2) d += d < 0 ? 2 * Math.PI : -2 * Math.PI; }
    const lat = klamp(120 / q.L, .55, 1.25); q.vf += (klamp(d * 2.6, -2.5, 2.5) * lat - q.vf) * Math.min(1, dt * 5); q.v += q.vf * dt;
    const vf = Math.abs(q.vf), onskad = q.vila ? 2.5 : q.fart * FS * (vf > .8 ? .55 : 1) * (jagar ? q.jfart : 1); q.nu += (onskad - q.nu) * Math.min(1, dt * 1.6);
    let und = 0; for (const o of akt) { if (o === q || !o.form) continue; const bx = (q.L + o.L) * .5, by = (q.h + o.h) * .5, ax = Math.abs(q.x - o.x), y = q.y - o.y; if (ax < bx && Math.abs(y) < by) und += (y > 0 || (!y && q.f.uid > o.f.uid) ? 1 : -1) * (1 - Math.abs(y) / by) * Math.min(1, (1 - ax / bx) * 2) * o.L / (q.L + o.L); }
    q.und += (klamp(und * 95, -20, 20) - q.und) * Math.min(1, dt * 2.5);      // två som möts glider undan i höjdled, så att de inte ligger på varandra
    q.x = klamp(q.x + Math.cos(q.v) * q.nu * dt, Math.min(g.x0, W / 2), Math.max(g.x1, W / 2)); const vy = (jagar ? q.jhojd : klamp((q.my - q.y) * .4, -15, 15) * (q.vila ? .3 : 1)) + q.und; q.y = klamp(q.y + vy * dt, g.y0, Math.max(g.y0, g.y1)); q.z = klamp(q.z + (klamp((q.mz - q.z) * .3, -14, 14) + Math.sin(q.v) * q.nu * .3) * dt, g.z0, g.z1);
    q.lut += (klamp(vy / Math.max(16, q.nu) * .55, -.22, .22) - q.lut) * Math.min(1, dt * 2); q.slag += (klamp(.30 + q.nu / FS / 34 + vf * .42, .3, 1.35) - q.slag) * Math.min(1, dt * 3); q.fas += dt * (3.6 + q.slag * 5.2) * lat;
  }
  // Ryggraden: från huvudet och bakåt vrids varje bit lite mer än den förra. Stjärten slår i en våg, och släpar efter när fisken vänder.
  const SEG = 24, rx = new Float32Array(SEG + 1), rz = new Float32Array(SEG + 1), rv = new Float32Array(SEG + 1), VPF = (NU + 1) * (NV + 1) + (NF + 1) * 2; let hor = new Float32Array(0);
  function kropp(q, i0) {
    const L = q.L, F = q.form; let x = 0, z = 0; const lut = Math.sin(q.lut), cl = Math.cos(q.lut);
    for (let i = 0; i <= SEG; i++) { const s = i / SEG; rv[i] = q.v - q.vf * s * .34 + (.035 + .62 * s * s) * q.slag * .62 * Math.sin(q.fas - s * 5.2); if (i) { x -= Math.cos(rv[i]) * L / SEG; z -= Math.sin(rv[i]) * L / SEG; } rx[i] = x; rz[i] = z; }
    const m = Math.round(SEG * .42), ox = rx[m], oz = rz[m]; let o = i0 * 8;
    const punkt = (u, y, b, ny, nb, U_, V_) => {  // u = längs bilden (0 stjärten, 1 nosen), y = höjden från mitten, b = utåt från mitten
      const s = (1 - u) * SEG, j = Math.min(SEG - 1, s | 0), k = s - j, cx = rx[j] + (rx[j + 1] - rx[j]) * k - ox, cz = rz[j] + (rz[j + 1] - rz[j]) * k - oz, v = rv[j] + (rv[j + 1] - rv[j]) * k, sv = Math.sin(v), cv_ = Math.cos(v), fram = (.58 - s / SEG) * L;
      hor[o++] = q.x + cx - sv * b; hor[o++] = q.y + y * cl + fram * lut; hor[o++] = q.z + (cz + cv_ * b) * .62; hor[o++] = -sv * nb; hor[o++] = ny; hor[o++] = cv_ * nb; hor[o++] = U_; hor[o++] = V_;
    };
    const Hh = L * F.forh;
    for (const [u, my, hy, by] of F.ringar) for (let k = 0; k <= NV; k++) { const a = k / NV * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); punkt(u, (my - .5 - c * hy) * Hh, s * by * L, -c, s, u, my - c * hy * .97); }
    for (let i = 0; i <= NF; i++) for (const y of [0, 1]) punkt(i / NF, (y - .5) * Hh, 0, -.15, 1, i / NF, y);
  }
  function satt(lista) {
    const finns = new Map(akt.map(q => [q.f.uid, q])); akt.length = 0;
    for (const { f, langd: L } of lista) {
      let q = finns.get(f.uid); finns.delete(f.uid); if (q) { q.f = f; q.L = L; q.h = L * (q.form ? q.form.forh : .4); akt.push(q); continue; }
      const v = Math.random() < .5 ? 0 : Math.PI; q = { f, L, h: L * .4, x: W * (.2 + .6 * Math.random()), y: H * (.16 + .66 * ((akt.length * .382 + .1) % 1)), z: -D * (.15 + .6 * Math.random()), v, vf: 0, nu: 10, lut: 0, slag: .5, und: 0, fas: Math.random() * 20, vander: 0, mx: W / 2, my: H / 2, mz: -D / 2, syn: 0, egen: Math.random() }; akt.push(q);
      malaFisk(f).then(b => { if (!b || !akt.includes(q)) return; q.bild = b; q.form = form(b.form, .52); q.h = q.L * q.form.forh; if (!gl.isContextLost()) q.tex = textur(b.duk); nyttMal(q); });
    }
    for (const q of finns.values()) if (q.tex) gl.deleteTexture(q.tex); if (hor.length < akt.length * VPF * 8) hor = new Float32Array(Math.max(8, akt.length) * VPF * 8);
    for (const q of akt) if (!q.form) nyttMal(q);
  }

  // ---------- en bild ----------
  const satta = (p, buffert, falt) => { gl.useProgram(p.p); gl.uniform4f(p.u.uRum, W, H, C, D); gl.uniform3f(p.u.uKam, kam.x, kam.y, 0); if (p.u.uTid) gl.uniform1f(p.u.uTid, tid); if (p.u.uSk) gl.uniform1f(p.u.uSk, SK()); gl.bindBuffer(gl.ARRAY_BUFFER, buffert); const steg = falt.reduce((s, f) => s + f[1], 0) * 4; for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); let o = 0; for (const [n, a] of falt) { if (p.a[n] >= 0) { gl.enableVertexAttribArray(p.a[n]); gl.vertexAttribPointer(p.a[n], a, gl.FLOAT, false, steg, o); } o += a * 4; } };
  const bind = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u, n); };
  let tid = 0;
  function rita(t, dt) {
    tid = t % 3600; if (mat.length) sjunk(dt); for (const q of akt) if (q.form) { simma(q, dt); q.syn = Math.min(1, q.syn + dt * 2.5); }
    if (!redo || dod) return false;
    kam.x = W * (.5 + .20 * Math.sin(t * .21)); kam.y += (H * .40 + kam.rull - kam.y) * Math.min(1, dt * 8 || 1);
    if (ram) { const x = Math.round(ram.x * dpr), y = Math.round((ram.H - ram.y - H) * dpr); gl.viewport(x, y, Math.round((ram.x + W) * dpr) - x, Math.round((ram.H - ram.y) * dpr) - y); } else gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clearColor(.1, .4, .55, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    const yta = (typ, start, n = 6) => { gl.uniform1f(P.yta.u.uTyp, typ); gl.drawArrays(gl.TRIANGLES, start * 6, n); }, borjaYta = y0 => { satta(P.yta, buf.yta, [['aP', 3]]); bind(0, tex.sand, P.yta.u.uSand); bind(1, tex.grus, P.yta.u.uGrus); bind(2, tex.kaustik, P.yta.u.uKau); gl.uniform1f(P.yta.u.uYta, y0); };
    const borjaSak = speg => { satta(P.sak, buf.sak, [['aP', 3], ['aU', 2], ['aV', 2]]); bind(0, tex.saker, P.sak.u.uBild); bind(2, tex.kaustik, P.sak.u.uKau); gl.uniform1f(P.sak.u.uSpeg, speg); };
    borjaYta(YTA); yta(0, 0); yta(1, 1); borjaSak(1); gl.drawArrays(gl.TRIANGLES, antalSaker, spegelN); borjaYta(YTA); yta(3, 4); yta(2, 2, 12);
    // skuggorna på sanden, och skenet bakom de fina fiskarna
    const fl = [], flack = (x, y, z, b, h, platt, F) => { const p = (i, j) => platt ? [x + i * b, y, z + j * h] : [x + i * b, y + j * h, z]; for (const [i, j] of [[-1, -1], [-1, 1], [1, -1], [1, -1], [-1, 1], [1, 1]]) { const [X, Y, Z] = p(i, j); fl.push(X, platt ? golv(Math.min(0, Z)) - .5 : Y, platt ? klamp(Z, -D, 0) : Z, i, j, ...F); } };
    for (const q of saker) if (!q.n.startsWith('gras') && q.n !== 'filter' && q.n !== 'matta') flack(q.X + q.B * (.5 - q.mx), 0, q.z + 4, q.B * .56, q.B * .22, true, [0, .02, .03, q.n === 'rot' ? .32 : .55]);
    for (const q of akt) if (q.tex) { const hog = klamp((golv(q.z) - q.y) / H, 0, 1); flack(q.x, 0, q.z, q.L * (.42 + .25 * hog) * (.35 + .65 * Math.abs(Math.cos(q.v))), q.L * .17 + 10, true, [0, .03, .05, q.syn * (.55 - .42 * hog)]); }
    const nSk = fl.length / 9, lysande = akt.filter(q => q.tex && q.bild.sken); for (const q of lysande) { q.fl = fl.length / 9; const k = q.syn * (.34 + .10 * Math.sin(t * 2 + q.egen * 6)); flack(q.x, q.y, q.z, q.L * .74, q.h * 1.15 + q.L * .10, false, [q.bild.sken[0] * k, q.bild.sken[1] * k, q.bild.sken[2] * k, 0]); }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.flack); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fl), gl.DYNAMIC_DRAW); const borjaFlack = () => satta(P.flack, buf.flack, [['aP', 3], ['aU', 2], ['aF', 4]]);
    if (nSk) { borjaFlack(); gl.drawArrays(gl.TRIANGLES, 0, nSk); }
    // sakerna och fiskarna bakifrån och framåt
    const F = akt.filter(q => q.tex).sort((a, b) => a.z - b.z); F.forEach((q, i) => kropp(q, i * VPF)); if (F.length) { gl.bindBuffer(gl.ARRAY_BUFFER, buf.fisk); gl.bufferData(gl.ARRAY_BUFFER, hor.subarray(0, F.length * VPF * 8), gl.DYNAMIC_DRAW); }
    let si = 0, bub = false; const sakerTill = z => { const a = si; while (si < saker.length && saker[si].z <= z) si++; if (si > a) { borjaSak(0); gl.drawArrays(gl.TRIANGLES, saker[a].start, saker[si - 1].start + saker[si - 1].antal - saker[a].start); } };
    const bubblor = () => { bub = true; satta(P.bubbla, buf.bubbla, [['aB', 3], ['aD', 4]]); gl.uniform1f(P.bubbla.u.uYta, YTA); gl.uniform1f(P.bubbla.u.uDpr, dpr); gl.drawArrays(gl.POINTS, 0, bubN); };
    let matad = !mat.length; const flagor = () => {
      matad = true; const l = []; for (const m of mat) l.push(m.x, m.y, m.z, ...m.farg, m.r, m.fas, klamp(m.syn, 0, 1));
      satta(P.mat, buf.mat, [['aP', 3], ['aF', 4], ['aS', 2]]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.DYNAMIC_DRAW); gl.uniform1f(P.mat.u.uDpr, dpr); gl.drawArrays(gl.POINTS, 0, mat.length);
    };
    F.forEach((q, i) => {
      if (!bub && q.z > -D * .6) { sakerTill(-D * .6); bubblor(); } sakerTill(q.z); if (!matad && q.z > -D * .3) flagor(); if (q.bild.sken) { borjaFlack(); gl.drawArrays(gl.TRIANGLES, q.fl, 6); }
      satta(P.fisk, buf.fisk, [['aP', 3], ['aN', 3], ['aU', 2]]); const p = P.fisk; gl.uniform2f(p.u.uZ, .9 - i * .09, q.z); bind(0, q.tex, p.u.uBild); bind(2, tex.kaustik, p.u.uKau); gl.uniform1f(p.u.uGlans, q.bild.glans); gl.uniform1f(p.u.uFas, q.egen); gl.uniform1f(p.u.uSyn, q.syn);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, i * VPF + (NU + 1) * (NV + 1), (NF + 1) * 2);      // fenorna, en skiva mitt i kroppen
      gl.depthMask(true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.index); let o = 0; for (const [n, a] of [['aP', 3], ['aN', 3], ['aU', 2]]) { gl.vertexAttribPointer(p.a[n], a, gl.FLOAT, false, 32, i * VPF * 32 + o); o += a * 4; } gl.drawElements(gl.TRIANGLES, NU * NV * 6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    });
    if (!bub) { sakerTill(-D * .6); bubblor(); } if (!matad) flagor(); sakerTill(1);
    borjaYta(YTA); gl.blendFunc(gl.ONE, gl.ONE); yta(6, 7); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); yta(4, 5); gl.uniform1f(P.yta.u.uYta, SANDY); yta(5, 6); return true;
  }
  const syns = q => { const w = (C - q.z) / C; return { x: kam.x + (q.x - kam.x) / w, y: kam.y + (q.y - kam.y) / w, b: q.L / w * (.3 + .7 * Math.abs(Math.cos(q.v))), h: q.h / w }; };
  return { matt, fiskar: satt, rita, mata: stro, blick: px => { kam.rull = klamp(px, -H * .5, H * .9); }, var: uid => { const q = akt.find(a => a.f.uid === uid); return q ? syns(q) : null; },
    traff(x, y) { let b = null, n = 1; for (const q of akt) { if (!q.form) continue; const s = syns(q), d = Math.hypot((x - s.x) / (s.b / 2 + 14), (y - s.y) / (s.h / 2 + 16)) - (q.z / D + 1) * .2;      // ligger två över varandra gäller den som är närmast glaset
      if (d < n) { n = d; b = q.f; } } return b; }, get redo() { return redo && akt.every(q => q.tex); }, prov: { akt, kam, gl, hoppa(s) { for (; s > 0; s -= .04) for (const q of akt) if (q.form) { simma(q, .04); q.syn = Math.min(1, q.syn + .1); } }, mat } };      // prov: för filmning och test, hoppa = låt fiskarna simma s sekunder utan att rita
}

// ---------- utan WebGL: samma saker som platta bilder ----------
function enkel(cv) {
  const x = cv.getContext('2d'); if (!x) return null; let W = 360, H = 430, dpr = 1, ark = null; const akt = []; ladda('img/tank/saker.webp').then(i => { ark = i; });
  const mal = q => { q.mx = q.L / 2 + Math.random() * Math.max(1, W - q.L); q.my = H * (.15 + .55 * Math.random()); };
  let ram = null;
  return { matt(b, h, d, r = null) { for (const q of akt) { q.x *= b / W; q.y *= h / H; q.mx *= b / W; q.my *= h / H; } const nya = b !== W && !r && !ram; ram = r; W = b; H = h; dpr = Math.min(2, d); const B = Math.round((r ? r.B : b) * dpr), Ho = Math.round((r ? r.H : h) * dpr); if (cv.width !== B || cv.height !== Ho) { cv.width = B; cv.height = Ho; } if (nya) akt.forEach(mal); }, blick() {}, mata() {}, get redo() { return !!ark; }, prov: { akt },
    fiskar(l) { const g = new Map(akt.map(q => [q.f.uid, q])); akt.length = 0; for (const { f, langd: L } of l) { let q = g.get(f.uid); if (q) { q.L = L; if (q.duk) q.h = L * q.duk.height / q.duk.width; } else { q = { f, L, h: L * .4, x: W * Math.random(), y: H * .4, dir: 1, fas: Math.random() * 6 }; mal(q); malaFisk(f).then(b => { if (b) { q.duk = b.duk; q.h = q.L * b.duk.height / b.duk.width; } }); } akt.push(q); } },
    rita(t, dt) {
      x.setTransform(dpr, 0, 0, dpr, ram ? ram.x * dpr : 0, ram ? ram.y * dpr : 0); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fc4d8'); g.addColorStop(.45, '#1678a3'); g.addColorStop(1, '#0a4262'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#cdb88f'; x.fillRect(0, H * .9, W, H * .1);
      const k = Math.min(H * .8 / 3.1, W / 2.6) / 190, stall = fram => { if (ark) for (const [n, fran, sx, d, s, minst = 0] of PLATS) { if (W / H < minst || (d < .4) !== fram) continue; const [ax, ay, b, h, mx] = SAKER[n], m = k * s, X = fran === 'v' ? sx * k * 190 : fran === 'h' ? W - sx * k * 190 : sx * W; x.drawImage(ark, ax, ay, b, h, X - b * m * mx, (n === 'filter' ? H * .08 : H * (.96 - .08 * d) - h * m), b * m, h * m); } };
      stall(false); for (const q of akt) { const dx = q.mx - q.x, dy = q.my - q.y, a = Math.hypot(dx, dy); q.fas += dt * 3; if (a < 8) mal(q); else { q.x += dx / a * 26 * dt; q.y += dy / a * 16 * dt; if (Math.abs(dx) > 4) q.dir = dx > 0 ? 1 : -1; } if (q.duk) { x.save(); x.translate(q.x, q.y + Math.sin(q.fas) * 3); x.scale(q.dir, 1); x.drawImage(q.duk, -q.L / 2, -q.h / 2, q.L, q.h); x.restore(); } } stall(true); return true;
    },
    var: uid => { const q = akt.find(a => a.f.uid === uid); return q ? { x: q.x, y: q.y, b: q.L, h: q.h } : null; }, traff: (px, py) => { const q = akt.find(q => Math.abs(px - q.x) < q.L / 2 + 8 && Math.abs(py - q.y) < q.h / 2 + 12); return q ? q.f : null; } };
}
window.Akvarietank = { starta, SAKER, malaFisk };
})();
