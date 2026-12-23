// Ritar lagren i en fisk som png. In: rader med JSON { svg, ut, w, h } på stdin, ett svar per rad
const { chromium } = require('playwright'), fs = require('fs'), rl = require('readline');
(async () => {
  const b = await chromium.launch(), s = await b.newPage();
  for await (const rad of rl.createInterface({ input: process.stdin })) {
    if (!rad.trim()) continue; const j = JSON.parse(rad);
    try { await s.setViewportSize({ width: j.w, height: j.h }); await s.setContent('<style>*{margin:0}svg{display:block}</style>' + fs.readFileSync(j.svg, 'utf8')); await s.screenshot({ path: j.ut, omitBackground: true }); console.log('ok'); } catch (e) { console.log('fel ' + e.message.split('\n')[0]); }
  }
  await b.close();
})();
