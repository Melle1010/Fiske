// Kontrollerar att ljudet är 20 % på dator och oförändrat på telefon och surfplatta (prototyp/ljud.js), och att allt ljud går den vägen.
// Kör: node test/ljud.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const mapp = path.join(__dirname, '..', 'prototyp'), kod = fs.readFileSync(path.join(mapp, 'ljud.js'), 'utf8');

// spelar ett ljud på en låtsad enhet och ger förstärkningen närmast högtalaren
function styrka(userAgent, maxTouchPoints, fin) {
  const till = new Map(), param = () => new Proxy({ value: 1 }, { get: (o, k) => k === 'value' ? o.value : () => {}, set: (o, k, v) => (o[k] = v, true) });
  const nod = typ => { const n = { typ, connect: m => (till.set(n, m), m), start() {}, stop() {} }; return new Proxy(n, { get: (o, k) => k in o ? o[k] : (o[k] = param()), set: (o, k, v) => (o[k] = v, true) }); };
  class AudioContext { constructor() { this.sampleRate = 8000; this.currentTime = 0; this.state = 'running'; this.destination = nod('högtalare'); }
    createBuffer(k, n) { return { getChannelData: () => new Float32Array(n) }; } }
  for (const t of ['Gain', 'DynamicsCompressor', 'Oscillator', 'BiquadFilter', 'BufferSource', 'StereoPanner']) AudioContext.prototype['create' + t] = () => nod(t);
  const window = { AudioContext }, ctx = vm.createContext({ window, navigator: { userAgent, maxTouchPoints }, matchMedia: () => ({ matches: fin }), addEventListener() {}, setTimeout() {}, Math, Float32Array });
  vm.runInContext(kod, ctx); window.LJUD.kop(); assert(!window.__ljudFel, String(window.__ljudFel));
  const sista = [...till].filter(([, m]) => m.typ === 'högtalare'); assert.strictEqual(sista.length, 1, 'bara en väg till högtalaren');
  return sista[0][0].gain.value;
}
const WK = 'AppleWebKit/537.36 (KHTML, like Gecko)';
for (const [vad, ska, ...e] of [
  ['Windows', .2, `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${WK} Chrome/143.0.0.0 Safari/537.36`, 0, true],
  ['Windows med pekskärm', .2, `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${WK} Chrome/143.0.0.0 Safari/537.36`, 10, false],
  ['Mac', .2, `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WK} Version/26.0 Safari/605.1.15`, 0, true],
  ['Chromebook', .2, `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${WK} Chrome/143.0.0.0 Safari/537.36`, 10, true],
  ['Linux', .2, 'Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0', 0, true],
  ['iPhone', 1, `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${WK} Version/26.0 Mobile/15E148 Safari/604.1`, 5, false],
  ['iPad', 1, `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WK} Version/26.0 Safari/605.1.15`, 5, false],
  ['iPad med mus', 1, `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WK} Version/26.0 Safari/605.1.15`, 5, true],
  ['Android-telefon', 1, `Mozilla/5.0 (Linux; Android 10; K) ${WK} Chrome/143.0.0.0 Mobile Safari/537.36`, 5, false],
  ['Android-platta som visar datorsidor', 1, `Mozilla/5.0 (X11; Linux x86_64) ${WK} Chrome/143.0.0.0 Safari/537.36`, 5, false],
]) assert.strictEqual(styrka(...e), ska, vad);

// nya ljud ska gå genom ljud.js, annars blir de fem gånger så starka på dator
const filer = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? filer(path.join(d, f.name)) : /\.(js|html)$/.test(f.name) && f.name !== 'tre.js' ? [path.join(d, f.name)] : []);
for (const f of filer(mapp)) if (f !== path.join(mapp, 'ljud.js')) assert(!/AudioContext|new Audio\(|<audio/.test(fs.readFileSync(f, 'utf8')), `${path.relative(mapp, f)} spelar ljud utanför ljud.js`);
console.log('Ljudet är 20 % på dator och oförändrat på telefon och surfplatta.');
