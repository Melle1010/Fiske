// Sätter ?v=<version> på spelets egna skript och css i index.html. Körs bara vid utläggningen (.github/workflows/pages.yml).
const fs = require('fs'), [, , fil, v] = process.argv;
if (!fil || !/^\w+$/.test(v || '')) { console.error('Användning: node test/version.js <index.html> <version>'); process.exit(1); }
let antal = 0;
const ut = fs.readFileSync(fil, 'utf8').replace(/(<script[^>]* src="|<link rel="stylesheet" href=")([\w-]+\.(?:js|css))"/g, (_, a, namn) => { antal++; return `${a}${namn}?v=${v}"`; });
if (antal < 10) { console.error('Hittade bara ' + antal + ' filer i ' + fil + ', något är fel'); process.exit(1); }
fs.writeFileSync(fil, ut);
console.log(antal + ' filer fick version ' + v);
