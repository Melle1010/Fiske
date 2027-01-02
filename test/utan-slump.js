// Stänger av liveeventen som kommer av sig själva (prototyp/schema.js) i en testwebbläsare, så att priser, napp och tider är likadana varje gång.
// Spelet är på svenska i testen, vilket språk webbläsaren än har (prototyp/sprak.js). sprak.js provar engelskan, och SPRAK=en node test/x.js kör ett annat test på engelska (de som läser texter går då sönder).
// Webbvyn i Android-appen är strängare än Chrome: ett attribut och en uniform med samma namn i samma program duger inte där, fast det går bra här. Då blir det ett fel på sidan.
// Används före goto: await require('./utan-slump.js')(sidan)
module.exports = (s, sprak = process.env.SPRAK || 'sv') => s.addInitScript(sprak => {
  for (const W of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (W) {
    const P = W.prototype, { shaderSource, attachShader, linkProgram } = P, kod = new WeakMap(), delar = new WeakMap(), namn = (k, r) => new Set([...k.replace(/\/\/.*/g, '').matchAll(r)].flatMap(m => m[1].split(',').map(x => x.trim().split('[')[0])));
    P.shaderSource = function (o, k) { kod.set(o, k); return shaderSource.call(this, o, k); }; P.attachShader = function (p, o) { delar.set(p, (delar.get(p) || '') + '\n' + kod.get(o)); return attachShader.call(this, p, o); };
    P.linkProgram = function (p) {
      linkProgram.call(this, p); const k = delar.get(p) || '', U = namn(k, /\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+([^;{]+);/g), krock = [...namn(k, /\b(?:attribute|layout\s*\([^)]*\)\s*in)\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+([^;]+);/g)].filter(n => U.has(n));
      if (krock.length && this.getProgramParameter(p, this.LINK_STATUS)) { const alla = (n, f) => Array.from({ length: this.getProgramParameter(p, n) }, (_, i) => f.call(this, p, i).name.split('[')[0]), A = alla(this.ACTIVE_ATTRIBUTES, this.getActiveAttrib), B = alla(this.ACTIVE_UNIFORMS, this.getActiveUniform), n = krock.find(n => A.includes(n) && B.includes(n)); if (n) setTimeout(() => { throw new Error('Går inte i Android-appen: ' + n + ' är både ett attribut och en uniform'); }); }
    };
  }
  try { localStorage['fiske-sprak'] ||= sprak; } catch (e) {} let L; Object.defineProperty(window, 'LIVE', { configurable: true, get: () => L, set: v => { v.slump = false; L = v; } }); }, sprak);
