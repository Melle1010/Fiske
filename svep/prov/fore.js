// Körs före allt annat i provsidan. Spelet får ett eget tomt minne, så att provet aldrig rör ett sparat spel, och en klocka som går att sakta ner.
(() => {
  const minne = () => { const m = new Map(); return { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
  for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { configurable: true, value: minne() });
  const pn = performance.now.bind(performance), rAF = window.requestAnimationFrame.bind(window); let fart = 1, t0 = pn(), v0 = t0;
  const nu = t => v0 + (t - t0) * fart;
  performance.now = () => nu(pn()); window.requestAnimationFrame = f => rAF(t => f(nu(t)));
  window.PROV = { fel: [], get fart() { return fart; }, set fart(x) { const t = pn(); v0 = nu(t); t0 = t; fart = x; } };
  addEventListener('error', e => PROV.fel.push(e.message || 'fel')); addEventListener('unhandledrejection', e => PROV.fel.push(String(e.reason && e.reason.message || e.reason)));
})();
