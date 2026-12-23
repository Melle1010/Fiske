// Stänger av liveeventen som kommer av sig själva (prototyp/schema.js) i en testwebbläsare, så att priser, napp och tider är likadana varje gång.
// Används före goto: await require('./utan-slump.js')(sidan)
module.exports = s => s.addInitScript(() => { let L; Object.defineProperty(window, 'LIVE', { configurable: true, get: () => L, set: v => { v.slump = false; L = v; } }); });
