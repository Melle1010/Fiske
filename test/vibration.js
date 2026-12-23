// Kontrollerar att vibrationerna är hälften så starka som från början (prototyp/vibration.js), men aldrig så korta att de inte känns.
// Kör: node test/vibration.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const mapp = path.join(__dirname, '..', 'prototyp'), kod = fs.readFileSync(path.join(mapp, 'vibration.js'), 'utf8');
const KORTAST = 9;                 // ms

let senast;
const window = {}, navigator = { userAgent: 'Android', vibrate: m => { if (m) senast = [].concat(m); return true; } };
vm.runInNewContext(kod, { window, navigator, setTimeout, clearTimeout, Math });
const V = window.VIBRATION, tid = m => m.reduce((s, x, i) => s + (i % 2 ? 0 : x), 0), kanns = (m, vad) => m.forEach((x, i) => assert(i % 2 ? x > 0 : x >= KORTAST, `${vad}: ${x} ms`));

// [vad, så länge vibrerade det från början, anropet]
for (const [vad, forr, ...a] of [['fisken lyfter', 28, 'upp'], ['guldplats', 15, 'plats', 'guld'], ['diamantplats', 22, 'plats', 'diamant'], ['hajen biter', 310, 'haj']]) {
  V[a[0]](a[1]); kanns(senast, vad);
  assert(tid(senast) <= Math.max(KORTAST, forr / 2), `${vad}: ${tid(senast)} ms är mer än hälften av ${forr}`);
}

// kampen med fisken: andelen av tiden som det vibrerar, i snitt för fiskar på nivå 0, 2, 4 och 6 (mätt i den första versionen)
for (const [n, forr] of [[0, .151], [2, .166], [4, .176], [6, .180]]) {
  let pa = 0, allt = 0; const dur = 1.55 + n * .25;
  for (let i = 0; i < 2000; i++) { V.drill(dur, n); kanns(senast, 'kampen'); assert(senast.length <= 99); pa += tid(senast); allt += dur * 1000; }
  const andel = pa / allt / forr;
  console.log(`nivå ${n}: ${Math.round(andel * 100)} % av den första versionen`);
  assert(andel > .42 && andel < .56, `nivå ${n}: ${andel}`);
}

// nappet vibrerar direkt från bat.js
const napp = fs.readFileSync(path.join(mapp, 'bat.js'), 'utf8').match(/navigator\.vibrate\((\d+)\)/g);
assert.deepStrictEqual(napp, ['navigator.vibrate(75)']);
console.log('Vibrationerna är hälften så starka och känns fortfarande.');
