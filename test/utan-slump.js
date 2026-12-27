// Stänger av liveeventen som kommer av sig själva (prototyp/schema.js) i en testwebbläsare, så att priser, napp och tider är likadana varje gång.
// Spelet är på svenska i testen, vilket språk webbläsaren än har (prototyp/sprak.js). sprak.js provar engelskan, och SPRAK=en node test/x.js kör ett annat test på engelska (de som läser texter går då sönder).
// Används före goto: await require('./utan-slump.js')(sidan)
module.exports = (s, sprak = process.env.SPRAK || 'sv') => s.addInitScript(sprak => { try { localStorage['fiske-sprak'] ||= sprak; } catch (e) {} let L; Object.defineProperty(window, 'LIVE', { configurable: true, get: () => L, set: v => { v.slump = false; L = v; } }); }, sprak);
