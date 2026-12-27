// Testar namnfiltret: node namntest.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import { rentNamn, RESERV } from './src/namn.js';
for (const n of ['Melvin', 'Åke Öberg', 'Thora', 'Kanalen', 'Sexton', 'Bogvisir', 'Dick', 'Anna-Lisa', 'Gäddkungen 🎣', "O'Hara", 'Farmor 72', '张伟', 'Slut på mask', 'Nigeria']) assert.strictEqual(rentNamn(n), n);
for (const n of ['Fitta', 'F I T T A', 'fuuuck', 'Kuk99', 'k u k', 'f1tta', 'N4zi', 'StorHora', 'hora', 'Bög', 'sex', '070-1234567', '0701234567', '', '   ', '???', '\u200b\u200b', null, 5, 'h0ra']) assert.strictEqual(rentNamn(n), RESERV, String(n));
assert.strictEqual(rentNamn('<b>Olle</b>'), 'bOlleb'); assert.strictEqual(rentNamn('www.olle.se'), 'wwwollese');
assert.strictEqual([...rentNamn('Å'.repeat(40))].length, 16); assert.strictEqual(rentNamn('A\u0335\u0336\u0337nna\u202e'), 'Anna');
// alla namn som spelet självt slumpar fram ska gå igenom
const p = fs.readFileSync(new URL('../prototyp/profil.js', import.meta.url), 'utf8'), lista = n => [...new RegExp(`const ${n} = \\[(.*?)\\]`).exec(p)[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
let antal = 0;
for (const a of lista('ORD')) for (const b of lista('FISK')) for (let i = 10; i < 1000; i++) { assert.strictEqual(rentNamn(a + b + i), a + b + i); antal++; }
// och de engelska, när spelet är på engelska
const [forst, sist] = /const ENGELSKA = \[\[(.*?)\], \[(.*?)\]\]/.exec(p).slice(1).map(l => [...l.matchAll(/'([^']+)'/g)].map(x => x[1]));
for (const a of forst) for (const b of sist) for (let i = 10; i < 1000; i++) { assert.strictEqual(rentNamn(a + b + i), a + b + i); antal++; }
console.log('Namnfiltret fungerar,', antal, 'slumpnamn godkända.');
