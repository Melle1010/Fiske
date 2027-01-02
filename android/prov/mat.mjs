// Mäter hur fort spelets karta ritas i appen och i Chrome, i samma emulator. Körs för hand från en gren (.github/workflows/android-mat.yml), inte vid varje push.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const ROT = process.env.SPELET || 'prototyp', APP = 'com.molfie.fiske', KROM = 'com.android.chrome';
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 2e8 }), skal = k => { try { return String(adb('shell', k)).trim(); } catch (e) { return ''; } }, vanta = ms => new Promise(r => setTimeout(r, ms));
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
// enkla sidor: bara en 2D-duk, bara en WebGL-duk, eller båda, lika stora som i spelet
const PROV = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#0b3d66}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas id=g></canvas><canvas id=c></canvas><script>
window.FiskeApp&&FiskeApp.klar();
const g=document.getElementById('g'),c=document.getElementById('c'),L=new URLSearchParams(location.search).get('l')||'2g',D=+(new URLSearchParams(location.search).get('d')||2);
if(!L.includes('g'))g.remove();if(!L.includes('2'))c.remove();
for(const d of [g,c]){d.width=innerWidth*D;d.height=innerHeight*D}
const gl=L.includes('g')&&g.getContext('webgl',{antialias:false,alpha:false}),x=L.includes('2')&&c.getContext('2d');let n=0;
window.__n=0;(function f(t){requestAnimationFrame(f);window.__n++;n++;if(gl){gl.clearColor(0,.3,n%60/60,1);gl.clear(16384)}
if(x){x.clearRect(0,0,c.width,c.height);for(let i=0;i<60;i++){x.fillStyle='hsl('+i*6+',70%,50%)';x.beginPath();x.arc((i*97+n*3)%c.width,(i*53)%c.height,20,0,6.3);x.fill()}}})();
</script>`;
http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); let d;
  try { d = q.url.startsWith('/?l=') ? PROV : fs.readFileSync(path.join(ROT, u)); } catch (e) { s.writeHead(404); s.end(); return; }
  s.writeHead(200, { 'content-type': MIME[u.split('.').pop()] || 'application/octet-stream' }); s.end(d);
}).listen(8080, '0.0.0.0');
const koppla = async url => {
  const ws = new WebSocket(url), vantar = new Map(), lyss = []; let nr = 0; await new Promise((ok, fel) => { ws.onopen = ok; ws.onerror = () => fel(new Error('ingen kontakt')); });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const v = vantar.get(m.id); vantar.delete(m.id); if (v) m.error ? v[1](new Error(JSON.stringify(m.error))) : v[0](m.result); } else lyss.forEach(f => f(m)); };
  return { lyss, skicka: (method, params = {}) => new Promise((ok, fel) => { const id = ++nr; vantar.set(id, [ok, fel]); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => fel(new Error('inget svar: ' + method)), 60000); }), stang: () => ws.close() };
};
const uttag = { app: () => 'webview_devtools_remote_' + skal('pidof ' + APP), chrome: () => 'chrome_devtools_remote' };
async function sidan(vem) {
  for (let i = 0; i < 60; i++) { try { adb('forward', 'tcp:9333', 'localabstract:' + uttag[vem]()); const l = await (await fetch('http://127.0.0.1:9333/json', { signal: AbortSignal.timeout(5000) })).json(), s = l.find(s => s.type === 'page' && /8080/.test(s.url)); if (s) return s; } catch (e) {} await vanta(1000); }
  throw new Error('ingen sida i ' + vem);
}
const js = async (k, kod) => { const r = await k.skicka('Runtime.evaluate', { expression: kod, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
const RAKNA = ms => `new Promise(r=>{let n=0,a=performance.now(),s=0,f=a,d=[];const g=t=>{const nu=performance.now();d.push(nu-f);f=nu;n++;if(nu-a<${ms})requestAnimationFrame(g);else{d.sort((a,b)=>a-b);r({bilder:+(n/(nu-a)*1000).toFixed(1),median:+d[d.length>>1].toFixed(1),p90:+d[Math.floor(d.length*.9)].toFixed(1)})}};requestAnimationFrame(g)})`;
async function spar(k, ms) {      // hur upptagen varje tråd är
  const h = []; const klar = new Promise(r => k.lyss.push(m => { if (m.method === 'Tracing.dataCollected') h.push(...m.params.value); if (m.method === 'Tracing.tracingComplete') r(); }));
  await k.skicka('Tracing.start', { transferMode: 'ReportEvents', categories: 'toplevel,gpu,viz,cc,android_webview,blink,skia,disabled-by-default-gpu.service,__metadata' }); await vanta(ms); await k.skicka('Tracing.end'); await klar;
  const namn = {}, summa = {}, trad = {}; for (const e of h) if (e.ph === 'M' && e.name === 'thread_name') namn[e.pid + ':' + e.tid] = e.args.name;
  for (const e of h) if (e.ph === 'X' && e.dur) { const t = namn[e.pid + ':' + e.tid] || e.tid, n = t + ' | ' + e.name; (summa[n] = summa[n] || [0, 0])[0] += e.dur / 1000; summa[n][1]++; }
  return Object.entries(summa).sort((a, b) => b[1][0] - a[1][0]).slice(0, 45).map(([n, [d, a]]) => `${(d / ms * 100).toFixed(1).padStart(6)} % ${String(a).padStart(6)} st  ${n}`).join('\n');
}
async function oppna(vem, url) {
  if (vem === 'app') { skal('am force-stop ' + APP); await vanta(800); skal(`am start -n ${APP}/.MainActivity`); } else { skal('am force-stop ' + KROM); await vanta(800); skal(`am start -a android.intent.action.VIEW -d '${url}' ${KROM}`); }
  const s = await sidan(vem), k = await koppla(s.webSocketDebuggerUrl); await k.skicka('Page.enable'); if (!s.url.endsWith(url.split('8080')[1])) { await k.skicka('Page.navigate', { url }); await vanta(2500); } return k;
}
const U = 'http://10.0.2.2:8080';
skal(`echo "chrome --disable-fre --no-default-browser-check --no-first-run --disable-notifications" > /data/local/tmp/chrome-command-line; chmod 755 /data/local/tmp/chrome-command-line; am set-debug-app --persistent ${KROM}`);
console.log(skal('dumpsys package ' + KROM + ' | grep versionName'), skal('dumpsys webviewupdate | grep -i "current webview"'));
for (const vem of (process.env.VEM || 'app,chrome').split(',')) try {
  console.log('\n======== ' + vem); let k = await oppna(vem, U + '/?l=2g'), v = await (await fetch('http://127.0.0.1:9333/json/version')).json(); console.log(v.Browser, v['User-Agent']);
  try { const b = await koppla(v.webSocketDebuggerUrl), i = await b.skicka('SystemInfo.getInfo'); console.log(JSON.stringify(i.gpu.featureStatus), JSON.stringify(i.gpu.devices), JSON.stringify(i.gpu.auxAttributes), i.commandLine); b.stang(); } catch (e) { console.log('SystemInfo:', e.message); }
  console.log('grafikkort', await js(k, `(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return [g.getParameter(g.VERSION),e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL),innerWidth,innerHeight,devicePixelRatio,navigator.hardwareConcurrency,navigator.deviceMemory].join(' | ')})()`));
  for (const l of ['', 'g', '2', '2g']) { if (l) await k.skicka('Page.navigate', { url: U + '/?l=' + l }); else await k.skicka('Page.navigate', { url: U + '/?l=x' }); await vanta(3000); console.log(('enkel sida ' + (l || 'tom')).padEnd(18), JSON.stringify(await js(k, RAKNA(5000)))); }
  await k.skicka('Page.navigate', { url: U + '/?l=2' }); await vanta(2500); try { console.log(await spar(k, 4000)); } catch (e) { console.log('spår:', e.message); }
  // spelet
  await k.skicka('Page.navigate', { url: U + '/' }); for (let i = 0; i < 120 && !(await js(k, '!!(window.__bat&&window.__bat.klar)').catch(() => 0)); i++) await vanta(1000);
  await js(k, `document.querySelectorAll('#lager > *').forEach(x=>x.remove())`); await vanta(15000);
  const koll = `({gl:[batGL.width,batGL.height],duk:[batCanvas.width,batCanvas.height]})`; console.log('spelet', JSON.stringify(await js(k, koll)));
  for (const [n, kod] of [['som det är', '0'], ['liten WebGL', `batGL.width=54;batGL.height=120;0`], ['liten båda', `batCanvas.width=54;batCanvas.height=120;0`], ['bara 2D', `dispatchEvent(new Event('resize'));batGL.style.display='none';batCanvas.style.width='99.9%';0`]]) { await js(k, kod); await vanta(2500); if (n === 'bara 2D') await js(k, `batGL.width=54;batGL.height=120;0`); await vanta(1500); console.log(n.padEnd(14), JSON.stringify(await js(k, RAKNA(8000))), JSON.stringify(await js(k, koll))); }
  try { console.log(await spar(k, 5000)); } catch (e) { console.log('spår:', e.message); } k.stang();
} catch (e) { console.error(vem, e); }
process.exit();
