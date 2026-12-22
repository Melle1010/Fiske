// Testar servern. Starta den lokalt med "npx wrangler dev" i den här mappen och kör sedan: node test.mjs
// Mot den riktiga servern: node test.mjs wss://fiske-online.….workers.dev/v1
import assert from 'node:assert';
const URL_ = process.argv[2] || 'ws://127.0.0.1:8787/v1';
const vanta = ms => new Promise(r => setTimeout(r, ms));
const oppna = (origin = 'https://melle1010.github.io') => new Promise((ok, fel) => {
  const ws = new WebSocket(URL_, { headers: { origin } }), s = { ws, ser: new Map(), namn: new Map(), bottar: new Map(), platser: [], antal: 0, pong: 0 };
  ws.onmessage = e => {
    if (e.data === 'o') { s.pong++; return; }
    const m = JSON.parse(e.data); if (m.platser) { s.platser.push(m); return; }      // guld- och diamantplatserna
    if (!Array.isArray(m)) return;      // liveevent och frågor om registret har egna test
    const [allt, alla, bort] = m, batar = alla.filter(b => !b[0].startsWith('bott')), forr = s.ser.size;
    for (const b of alla) if (b[0].startsWith('bott')) s.bottar.set(b[0], { ...s.bottar.get(b[0]), plats: b.slice(1, 7), ...(b[7] && { namn: b[7], level: b[8], bott: b[9] }) });
    if (allt) s.ser.clear();
    if (allt || batar.length || bort.some(id => s.ser.has(id)) || s.ser.size !== forr) s.antal++;      // bottarna räknas inte
    for (const b of batar) { if (b.length > 7) s.namn.set(b[0], b.slice(7)); s.ser.set(b[0], b.slice(0, 7)); }
    for (const id of bort) s.ser.delete(id);
  };
  s.sag = (...m) => ws.send(JSON.stringify(m));
  ws.onopen = () => ok(s); ws.onerror = () => fel(new Error('Kunde inte ansluta')); ws.onclose = e => { s.stangd = e.code; };
});
// långt från platser där riktiga spelare brukar vara, så att testet kan köras mot den riktiga servern
const X = 31000, Y = 21000;

await assert.rejects(oppna('https://nagon-annan.example'), undefined, 'andra sidor får inte ansluta');

const a = await oppna(), b = await oppna(), c = await oppna();
b.sag('Testbåten', 12);
a.sag(X, Y, 0, 0, 0, 'traeka'); b.sag(X - 500, Y, 1, 0, 1, 'lyx'); c.sag(X - 14000, Y, 0, 0, 0, 'alu');
await vanta(900);
assert.strictEqual(a.ser.size, 1, 'a ser b men inte c'); assert.strictEqual(b.ser.size, 1);
assert.deepStrictEqual([...a.ser.values()][0].slice(1), [X - 500, Y, 1, 0, 1, 'lyx']);
assert.strictEqual(c.ser.size, 0, 'c är för långt bort');
assert.deepStrictEqual([...a.namn.values()], [['Testbåten', 12]], 'namn och level'); assert.strictEqual(b.namn.size, 0, 'a har inget namn (gammal version av spelet)');
// guld- och diamantplatserna: alla får samma, en gång när de ansluter
for (const s of [a, b, c]) { assert(Math.abs(s.platser[0].klocka - Date.now()) < 60e3, 'serverns klocka följer med, för dag och natt (dygn.js)'); assert(s.platser[0].allt === 1 && s.platser[0].platser.length > 1); assert(s.platser.slice(1).every(m => m.allt === 0)); }
const p = s => s.platser[0].platser.map(q => q.slice(0, 5)); assert.deepStrictEqual(p(a), p(b)); assert.deepStrictEqual(p(a), p(c));
console.log(p(a).filter(q => q[1] === 'guld').length, 'guldplatser och', p(a).filter(q => q[1] === 'diamant').length, 'diamantplatser');
// båtens utseende följer med namnet, och det som inte ser ut som ett utseende släpps inte igenom
{ const kod = 'rod/rand/sverige/haj,,rekord/livboj,lykta/karp', far = () => [...a.namn.values()][0]; b.sag('Testbåten', 12, kod); await vanta(600); assert.deepStrictEqual(far(), ['Testbåten', 12, 0, kod]); assert.strictEqual(a.ser.size, 1);
  b.sag('Testbåten', 12, '<script>'); await vanta(600); assert.deepStrictEqual(far(), ['Testbåten', 12]); b.sag('Testbåten', 12, kod); await vanta(600); b.sag('Testbåten', 12, ''); await vanta(600); assert.deepStrictEqual(far(), ['Testbåten', 12]); }
b.sag('Kuk', 13); await vanta(600);
assert.deepStrictEqual([...a.namn.values()], [['Fiskare', 13]], 'fula namn byts ut'); assert.strictEqual(a.ser.size, 1);

// trasiga meddelanden gör ingenting
for (const t of ['x', '[]', '[1,2,3,4,5,6]', '{"a":1}', '[null,1,1,1,1,"alu"]', '[1,1,1,1,1,"<b>"]', '["a"]', '{}', '"' + 'a'.repeat(5000) + '"']) b.ws.send(t);
b.ws.send('p'); await vanta(500);
assert.deepStrictEqual([...a.ser.values()][0].slice(1), [X - 500, Y, 1, 0, 1, 'lyx']); assert.strictEqual(b.pong, 1, 'livstecken');

// c åker mot de andra med full fart: den ska dyka upp utan att skicka mer än enstaka besked
for (let i = 0, x = X - 14000; i < 14 && a.ser.size < 2; i++) { c.sag(x, Y, 0, 1200, 0, 'alu'); await vanta(1000); x += 1200; }
assert.strictEqual(a.ser.size, 2, 'c syns när den kommer nära'); assert.strictEqual(c.ser.size, 2);

// b försvinner
b.ws.close(1000); await vanta(800);
assert.strictEqual(a.ser.size, 1, 'b är borta');
// c åker iväg igen
c.sag(X - 14000, Y, 0, 0, 0, 'alu'); await vanta(800);
assert.strictEqual(a.ser.size, 0); assert.strictEqual(c.ser.size, 0);
const n = a.antal; await vanta(2500);
assert.strictEqual(a.antal, n, 'inget skickas när allt står still');
b.ws.close(); c.ws.close();

// tio bottar är inne när någon är inne (någon kan bytas av medan testet letar): a åker runt på kartan och letar upp dem
for (let y = 4000; y < 22000; y += 7000) for (let x = 4000; x < 32000; x += 8000) { a.sag(x, y, 0, 0, 0, 'alu'); await vanta(450); }
const bottar = [...a.bottar.values()]; console.log(bottar.map(b => `${b.namn} level ${b.level} ${b.plats[5]}`).join(', '));
assert(bottar.length >= 10 && bottar.length <= 12, 'tio bottar'); assert.strictEqual(new Set(bottar.map(b => b.namn)).size, bottar.length);
a.ws.close();
console.log('Servern fungerar.');
