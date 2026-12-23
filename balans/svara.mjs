// Väljer ut vilka av de sällsynta arterna i en värld som är extra svåra att få (fältet svara i varldar/<id>/karta.js). De blir "Mycket sällsynt här".
// Störst först, bara sådana som finns på ett enda ställe, jämnt över områdena men inga i de två första, och alltid så att nästa fiskekort går att nå
// (1,3 gånger så många vanligare arter som det kräver, LASMIG.md).   node balans/svara.mjs korallhavet 20 [skriv]
import fs from 'node:fs'; import vm from 'node:vm';
const [varld, antal, skriv] = process.argv.slice(2), rot = new URL('../prototyp/varldar/' + varld + '/', import.meta.url), D = {}, ctx = vm.createContext({ VARLD: { lagg: (id, x) => Object.assign(D, x) }, window: {} }); for (const f of ['arter', 'karta']) vm.runInContext(fs.readFileSync(new URL(f + '.js', rot), 'utf8'), ctx);
const art = Object.fromEntries(D.arter.map(a => [a.id, a])), hem = {}; for (const o in D.fiskar) for (const a in D.fiskar[o]) (hem[a] ||= []).push(o);
const OM = D.omraden, svara = new Set(), latta = i => { const s = new Set(); for (const o of OM.slice(0, i)) for (const a in D.fiskar[o.id]) if (!'ml'.includes(D.fiskar[o.id][a]) && !svara.has(a)) s.add(a); return s.size; };
const gar = () => OM.every((o, i) => !i || latta(i) >= 1.3 * o.lasUpp.arter), pokal = new Set(Object.values(D.pokaler || {}).map(p => p[0]));
for (let varv = 0; svara.size < +antal && varv < 6; varv++) for (const o of OM.slice(2)) {
  if (svara.size >= +antal) break; const kan = Object.entries(D.fiskar[o.id]).filter(([a, r]) => r === 's' && hem[a].length === 1 && !svara.has(a) && !pokal.has(a)).map(([a]) => art[a]).sort((a, b) => b.max - a.max);
  for (const a of kan) { svara.add(a.id); if (gar()) break; svara.delete(a.id); }
}
console.log(varld, svara.size, [...svara].map(a => art[a].namn).join(', '));
if (skriv) { const f = new URL('karta.js', rot); let k = fs.readFileSync(f, 'utf8').replace(/\nsvara: '[^']*',/, ''); k = k.replace(/(\nvikt: [^\n]*)/, `$1\nsvara: '${[...svara].join(' ')}',`); fs.writeFileSync(f, k); }
