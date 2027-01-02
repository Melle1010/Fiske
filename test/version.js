// Ger spelet ett versionsnummer. Körs bara vid utläggningen (.github/workflows/pages.yml): node test/version.js <mappen> [commit] [nummer]
// Sätter ?v=<version> på spelets egna skript och css i index.html och telefon.html, och skriver version.json som öppna spel kollar (uppdatering.js).
// Numret (hur många gånger spelet har lagts ut) och tiden är till för dashboarden, och läggs också i index.html så att spelet kan säga vilket det har.
// Versionen räknas ut från innehållet i filerna. Ändras bara servern, dokumentation eller live.json är den densamma, och då laddar ingen om i onödan.
const fs = require('fs'), path = require('path'), [, , mapp, commit = '', nr = '0'] = process.argv, t = Math.round(Date.now() / 1000);
if (!mapp || !/^\w*$/.test(commit) || !/^\d+$/.test(nr)) { console.error('Användning: node test/version.js <mappen med spelet> [commit] [nummer]'); process.exit(1); }
const UTAN = ['live.json', 'integritetspolicy.html', 'integritetspolicy-en.html', 'ta-bort-konto.html', 'version.json', 'verktyg'];      // hämtas för sig, eller hör inte till spelet
const filer = fs.readdirSync(mapp, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => !UTAN.includes(f.split('/')[0]) && fs.statSync(path.join(mapp, f)).isFile()).sort();
const summa = require('crypto').createHash('sha256');
for (const f of filer) summa.update(f + '\n').update(fs.readFileSync(path.join(mapp, f))).update('\n');
const v = summa.digest('hex').slice(0, 10), fil = path.join(mapp, 'index.html');
let antal = 0;
const marka = f => fs.readFileSync(f, 'utf8').replace(/(<script[^>]* src="|<link rel="stylesheet" href=")([\w-]+\.(?:js|css))"/g, (_, a, namn) => { antal++; return `${a}${namn}?v=${v}"`; }), ut = marka(fil);
if (antal < 10) { console.error('Hittade bara ' + antal + ' filer i ' + fil + ', något är fel'); process.exit(1); }
fs.writeFileSync(fil, ut.replace('<head>', `<head>\n<meta name="version" content="${nr} ${t}">`)); fs.writeFileSync(path.join(mapp, 'version.json'), JSON.stringify({ v, commit, nr: +nr, t }) + '\n');
const sidan = path.join(mapp, 'telefon.html'); if (fs.existsSync(sidan)) fs.writeFileSync(sidan, marka(sidan));      // sidan som Android-telefoner får
console.log(`${antal} filer fick version ${v} (nummer ${nr})`);
