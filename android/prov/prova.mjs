// Provkör appen (debug-bygget) i en emulator: startbilden, spelet, bakåtknappen, tangentbordet, skärmen som hålls tänd, liggande läge och inget nät.
// Körs av .github/workflows/android-prov.yml. För hand: node android/prov/prova.mjs <mapp för bilder>, med en emulator igång och appen installerad.
// ENKEL=1: en liten sida i stället för spelet, för gamla emulatorer vars inbyggda webbläsare är för gammal för spelet (telefoner uppdaterar sin).
import { execFileSync } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const BILDER = process.argv[2] || 'bilder', ENKEL = !!process.env.ENKEL, ROT = process.env.SPELET || 'prototyp', APP = 'com.molfie.fiske';
fs.mkdirSync(BILDER, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 5e7 }), skal = k => String(adb('shell', k)).trim(), vanta = ms => new Promise(r => setTimeout(r, ms));
const bild = n => fs.writeFileSync(path.join(BILDER, n + '.png'), adb('exec-out', 'screencap', '-p'));
const tills = async (vad, f, langst = 60000) => { const t = Date.now(); for (;;) { let s; try { s = await f(); } catch (e) { s = false; } if (s) return s; if (Date.now() - t > langst) { bild('fel'); throw new Error('Väntade för länge på: ' + vad); } await vanta(400); } };

const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const LITEN = `<!doctype html><meta name=viewport content="width=device-width"><body style="margin:0;background:#cfe"><h1 style="padding-top:env(safe-area-inset-top)">Prov</h1><script>
var kort=1;window.__bat={klar:true};FiskeApp.klar();window.FISKE_BAK=function(){if(kort){kort=0;return true}return false}</script>`;
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); let d;
  try { d = ENKEL && u === '/index.html' ? LITEN : fs.readFileSync(path.join(ROT, u)); } catch (e) { s.writeHead(404); s.end(); return; }
  s.writeHead(200, { 'content-type': MIME[u.split('.').pop()] || 'application/octet-stream' }); s.end(d);
});
const oppna = () => new Promise(r => server.listen(8080, '0.0.0.0', r)), stang = () => new Promise(r => { server.close(r); server.closeAllConnections(); });

// spelets sida, genom webbläsarens utvecklarverktyg
let nr = 0;
async function js(kod) {
  const pid = skal('pidof ' + APP); adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid);
  const sida = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(s => s.type === 'page'), ws = new WebSocket(sida.webSocketDebuggerUrl);
  try {
    await new Promise((ok, fel) => { ws.onopen = ok; ws.onerror = () => fel(new Error('ingen kontakt')); });
    const svar = new Promise((ok, fel) => { ws.onmessage = e => ok(JSON.parse(e.data)); setTimeout(() => fel(new Error('inget svar')), 15000); });
    ws.send(JSON.stringify({ id: ++nr, method: 'Runtime.evaluate', params: { expression: kod, awaitPromise: true, returnByValue: true } }));
    const r = (await svar).result; if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value;
  } finally { ws.close(); }
}
const framme = () => skal('dumpsys activity activities').split('\n').some(r => /(topResumedActivity|mResumedActivity|ResumedActivity)/.test(r) && r.includes(APP));
const starta = () => skal(`am start -n ${APP}/.MainActivity`), klar = () => tills('spelet', () => js('!!(window.__bat&&window.__bat.klar)'), 120000);
const texter = () => { skal('uiautomator dump /sdcard/u.xml'); return skal('cat /sdcard/u.xml'); };
const mitt = (xml, text) => { const m = xml.match(new RegExp(`text="${text}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`)); assert(m, 'hittar inte ' + text); return [(+m[1] + +m[3]) / 2, (+m[2] + +m[4]) / 2].map(Math.round); };

skal('logcat -c'); skal('settings put system accelerometer_rotation 0'); skal('settings put secure immersive_mode_confirmations confirmed'); skal('settings put secure show_ime_with_hard_keyboard 1');
try {
  // inget nät: rutan med Försök igen, och sedan spelet
  starta(); let x = await tills('rutan utan nät', () => { const t = texter(); return t.includes('No internet') && t; }); bild('1-inget-nat');
  await oppna(); skal('input tap ' + mitt(x, 'Try again').join(' '));
  await klar(); console.log('✓ Inget internet, Försök igen och sedan spelet'); await vanta(4000); bild('2-spelet');

  const m = await js(`({ b: innerWidth, h: innerHeight, sb: screen.width, sh: screen.height, app: /FiskeApp/.test(navigator.userAgent), vib: typeof navigator.vibrate })`);
  assert(m.app); if (Math.abs(m.h - m.sh) >= 2) console.log(skal('dumpsys activity ' + APP + ' | grep -A25 "View Hierarchy"'), skal('dumpsys window windows | grep -iE "molfie|inset|sysui|vis=" | head -40')); assert(Math.abs(m.b - m.sb) < 2 && Math.abs(m.h - m.sh) < 2, 'inte helskärm: ' + JSON.stringify(m)); assert.strictEqual(m.vib, 'function'); console.log('✓ Helskärm', m.b + 'x' + m.h);

  // träden på kartan: webbvyn är strängare än Chrome med hur grafikprogrammen är skrivna, och säger den nej saknas de
  if (!ENKEL) { const k = await tills('träden på kartan', () => js('window.KartNatur.klar && window.KartNatur.antal > 0 && window.KartNatur.antal'), 40000); console.log('✓ Kartans träd: ' + k + ' trianglar, ' + await js(`(() => { const g = document.createElement('canvas').getContext('webgl'), i = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER); })()`)); }

  // skärmen hålls tänd
  const tand = () => skal('dumpsys window windows').split('Window #').some(w => w.includes(APP + '/') && /KEEP_SCREEN_ON/.test((w.match(/\bfl=.*/) || [''])[0]));
  await tills('släckt skärm', () => !tand(), 10000);      // utvecklarverktygen håller skärmen tänd så länge provet pratar med sidan
  await js('FiskeApp.vaken(true)'); await vanta(2500); await tills('tänd skärm', tand, 8000); await js('FiskeApp.vaken(false)'); await tills('släppt skärm', () => !tand(), 8000); console.log('✓ Skärmen hålls tänd, och släpps');

  // tangentbordet täcker inte fältet
  await js(`(() => { const i = document.createElement('input'); i.id = 'prov'; i.style.cssText = 'position:fixed;z-index:999;left:20%;bottom:60px;width:60%;height:44px'; document.body.append(i); })()`); await vanta(800);
  const r = await js(`(() => { const r = document.getElementById('prov').getBoundingClientRect(), d = devicePixelRatio; return [(r.x + r.width / 2) * d, (r.y + r.height / 2) * d].map(Math.round); })()`);
  skal('input tap ' + r.join(' ')); await tills('tangentbordet', async () => /mInputShown=true/.test(skal('dumpsys input_method')), 20000); await vanta(1500); bild('3-tangentbord');
  const h = await js('innerHeight'); assert(h < m.h - 100, `spelet blev inte lägre: ${h} av ${m.h}`); skal('input keyevent 4'); await tills('tangentbordet borta', async () => Math.abs(await js('innerHeight') - m.h) < 2, 15000);
  await js(`document.getElementById('prov').remove()`); assert(framme(), 'bakåt stängde appen i stället för tangentbordet'); console.log('✓ Tangentbordet');

  // bakåt stänger ett steg i taget och lägger sedan undan appen, som är kvar när man öppnar den igen
  if (ENKEL) { skal('input keyevent 4'); await vanta(1500); assert(framme(), 'spelet skulle ha tagit bakåt'); assert.strictEqual(await js('kort'), 0); } else {
    await js(`document.querySelectorAll('#lager > *').forEach(x => x.remove()); document.querySelector('#flikar [data-v=index]').click()`); await vanta(2500); bild('4-index');
    skal('input keyevent 4'); await tills('båten', () => js(`document.querySelector('#flikar .vald').dataset.v === 'bat'`), 10000); assert(framme());
    await js(`window.__bat.kasta()`); await tills('3D-vyn', () => js(`!!document.querySelector('.pov-sluta.syns')`), 40000); await vanta(2500); bild('5-fiskar');
    skal('input keyevent 4'); await tills('sluta fiska', () => js(`window.__bat.fiske.fas === 'sitter' && !document.querySelector('#lager > *')`), 20000); assert(framme());
    await tills('ute ur 3D-vyn', () => js(`!window.POV3D.aktiv && !document.querySelector('.pov-sluta.syns')`), 40000);
  }
  await js('window.__kvar = 1'); skal('input keyevent 4'); await tills('hemskärmen', () => !framme(), 15000); starta(); await tills('appen igen', framme, 15000); assert.strictEqual(await js('window.__kvar'), 1); console.log('✓ Bakåtknappen');

  // liggande
  const vrid = n => { for (const k of ['cmd window user-rotation lock ' + n, 'cmd window set-user-rotation lock ' + n]) try { skal(k + ' 2>&1 || true'); } catch (e) {} skal('settings put system user_rotation ' + n); };
  vrid(1); await tills('liggande', () => js('innerWidth > innerHeight'), 20000).catch(e => { console.log(skal('dumpsys window displays | grep -iE "rotation|orientation" | head -40')); throw e; }); await vanta(3000); bild('6-liggande'); assert.strictEqual(await js('window.__kvar'), 1, 'spelet laddades om när telefonen vreds'); vrid(0); console.log('✓ Liggande läge utan omladdning');

  // en krasch i webbläsaren startar om spelet i stället för appen
  if (!ENKEL) { const pid = skal('pidof ' + APP); try { await js(`setTimeout(() => location.href = 'chrome://crash', 0)`); } catch (e) {} await vanta(1500); assert.strictEqual(skal('pidof ' + APP), pid); }

  // andra gången, utan nät: spelet startar ändå ur telefonen
  if (!ENKEL) { await tills('kopian i telefonen', () => js(`navigator.serviceWorker.ready.then(() => caches.open('fiske-v1')).then(c => c.keys()).then(k => k.length > 0)`), 30000).catch(() => console.log('(ingen kopia, http)')); }
  const fel = String(adb('logcat', '-d', '-b', 'crash')); assert(!fel.includes(APP), fel); console.log('Appen fungerar.');
} catch (e) { console.error(e); try { bild('fel'); fs.writeFileSync(path.join(BILDER, 'logcat.txt'), adb('logcat', '-d', '-t', '4000')); } catch (_) {} process.exitCode = 1; }
skal('am force-stop ' + APP); await stang().catch(() => {}); process.exit();
