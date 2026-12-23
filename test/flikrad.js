// Flikraden och landskapet bakom den (flikrad.css, flikrad/rita_flikrad.py): varje värld har sina bilder, texten och ikonerna går att läsa överallt,
// och raden, knapparna och Kasta har exakt samma form och plats som utan landskapet. Kör: node test/flikrad.js [värld ...]   (behöver Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const rot = path.join(__dirname, '..', 'prototyp'), MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' }, html = fs.readFileSync(path.join(rot, 'index.html'), 'utf8');
// bara flikarna och Kasta med spelets egen css, så att det går fort
const sida = `<!DOCTYPE html><html><meta name="viewport" content="width=device-width, initial-scale=1">${html.match(/<link rel="stylesheet" href="[^"]+\.css">/g).join('')}<body style="background:#446">${html.match(/<button class="knapp bat-kasta[^]*?<\/button>/)[0]}${html.match(/<nav class="flikar"[^]*?<\/nav>/)[0]}<script src="ikoner.js"></script></body></html>`;
const server = http.createServer((q, s) => { let d; const fil = q.url.split('?')[0].slice(1); try { d = fil ? fs.readFileSync(path.join(rot, fil)) : sida; } catch (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': fil ? MIME[fil.split('.').pop()] || 'application/octet-stream' : 'text/html' }); s.end(d); });
const STORLEKAR = [[320, 568], [360, 640], [390, 844], [820, 1180], [568, 260], [667, 375], [844, 390], [1280, 650], [1440, 900]];
const ljus = c => c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), kontrast = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
(async () => {
  await new Promise(r => server.listen(0, r)); const wb = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] }), s = await wb.newPage(), fattas = [];
  s.on('response', r => { if (r.status() === 404) fattas.push(r.url()); });
  const ids = [...fs.readFileSync(path.join(rot, 'varld.js'), 'utf8').matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]), vilka = process.argv.slice(2); assert(ids.length >= 5);
  await s.goto(`http://localhost:${server.address().port}/`); let samst = { text: 99, ikon: 99 };
  for (const id of ids.filter(id => !vilka.length || vilka.includes(id))) for (const [w, h] of STORLEKAR) {
    await s.setViewportSize({ width: w, height: h });
    const bild = await s.evaluate(async id => {
      document.documentElement.dataset.varld = id; document.getElementById('hinkAntal').textContent = '14'; document.getElementById('batKasta').className = 'knapp bat-kasta kasta';
      const url = getComputedStyle(document.getElementById('flikar')).backgroundImage.match(/url\("(.+)"\)/); if (!url) return null; const i = new Image(); i.src = url[1]; await i.decode(); return url[1];
    }, id), namn = `${id} ${w}x${h}`;
    assert(bild && bild.includes(`/${id}/flikrad${w > h ? '-hog' : ''}.webp`), `${namn}: fel bild, ${bild}`);
    for (const vald of ['bat', 'index']) {
      const m = await s.evaluate(vald => {
        const flikar = document.getElementById('flikar'), knappar = [...flikar.querySelectorAll('button')], egen = [...document.styleSheets].find(b => /flikrad\.css/.test(b.href)); flikar.style.transition = 'none'; knappar.forEach(b => { b.style.transition = 'none'; b.classList.toggle('vald', b.dataset.v === vald); });
        const lage = () => JSON.stringify([flikar, document.getElementById('batKasta'), ...flikar.querySelectorAll('*')].map(e => { const r = e.getBoundingClientRect(), k = getComputedStyle(e); return [e.dataset.v || e.id || e.className.baseVal || e.className || e.tagName, r.left, r.top, r.width, r.height, k.borderRadius, k.fontSize]; }));
        const med = lage(); egen.disabled = true; const utan = lage(); egen.disabled = false;
        const ut = knappar.map(b => {
          const t = b.querySelector('.flik-text'), i = b.querySelector('.flik-ikon'), q = document.createRange(), k = b.getBoundingClientRect(); q.selectNodeContents(t);
          const ir = i.getBoundingClientRect(), upp = Math.max(ir.top, k.top + 3), ikon = { x: ir.left, y: upp, w: ir.width, h: Math.min(ir.bottom, k.bottom - 3) - upp };      // på de lägsta telefonerna når ikonen upp till knappens kant
          // varje textrad för sig, ner till bokstävernas nederkant. Långa ord går ända ut till knappens kant, så rutan räknas en bit in
          const rader = [...q.getClientRects()].filter(r => r.width > 4).map(r => { const v = Math.max(r.left, k.left + 5), h = Math.min(r.right, k.right - 5); return { x: v, y: r.top, w: h - v, h: Math.min(r.bottom - 3, k.bottom - 3) - r.top }; }).filter(r => r.w > 1);
          return { v: b.dataset.v, text: rader, ikon, textfarg: getComputedStyle(t).color, ikonfarg: getComputedStyle(i).color };
        });
        return { ut, med, utan };
      }, vald);
      assert.strictEqual(m.med, m.utan, `${namn}: landskapet får inte ändra formen eller platsen på något`);
      // bakgrunden utan text och ikoner: den sämsta punkten bakom varje text och ikon räknas
      const gom = await s.addStyleTag({ content: '.flikar .flik-text,.flikar .flik-ikon,.flikar b{visibility:hidden}' }), png = (await s.screenshot()).toString('base64'); await gom.evaluate(e => e.remove());
      const punkter = await s.evaluate(async ([png, rutor]) => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return rutor.map(R => [].concat(R).flatMap(r => [...x.getImageData(Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)).data])); }, [png, m.ut.flatMap(k => [k.text, k.ikon])]);
      m.ut.forEach((k, n) => [['text', k.textfarg, 4.5], ['ikon', k.ikonfarg, 3]].forEach(([del, farg, krav], j) => {
        const f = ljus(farg.match(/\d+/g).slice(0, 3).map(Number)), p = punkter[n * 2 + j]; let min = 99; for (let i = 0; i < p.length; i += 4) min = Math.min(min, kontrast(f, ljus([p[i], p[i + 1], p[i + 2]])));
        if (k.v === vald) return;      // den valda fliken har sin egen färg, landskapet syns inte bakom den
        samst[del] = Math.min(samst[del], min); assert(min >= krav, `${namn}: ${del}en på ${k.v} är svår att läsa (${min.toFixed(1)}:1)`);
      }));
    }
  }
  await wb.close(); server.close(); assert.deepStrictEqual(fattas, []); console.log(`Flikraden fungerar. Lägsta kontrasten är ${samst.text.toFixed(1)}:1 på texten och ${samst.ikon.toFixed(1)}:1 på ikonerna.`);
})().catch(e => { console.error(e.message); process.exit(1); });
