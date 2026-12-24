// Kartorna i de andra världarna (karta/LASMIG.md), utan webbläsare: bildernas storlek, att varje område bara nås genom sin passage från området i lasUpp.fran,
// att båten kommer fram överallt, att bommarna och bojlinjerna hamnar rätt, att bryggorna och skeppet får plats, och att kustområden, guldplatser och bossar ligger
// där man kan åka. Kör: node test/varldskartor.js [världens id] (cirka 30 sekunder för alla fyra)
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const rot = path.join(__dirname, '..', 'prototyp'), VE = 20, C = 40, BARR = 800, KANT = 150;      // samma mått som i prototyp/bat.js
const MATT = { nordamerika: [36800, 25200, 10, 3.2, 'na_'], amazonas: [41600, 28800, 12, 3.5, 'am_'], afrika: [47200, 32800, 14, 3.8, 'af_'], korallhavet: [55200, 38400, 16, 4.2, 'ko_'], urtiden: [64000, 44800, 17, 4.6, 'ur_'] };
const fel = []; let var_ = ''; const koll = (ok, text) => { if (!ok) fel.push(var_ + ': ' + text); return !!ok; };

// PNG med 1 eller 8 bitars gråskala, eller 8 bitars RGB -> { w, h, k (kanaler), px }
function png(fil) {
  const f = fs.readFileSync(fil), idat = []; let w, h, bitar, k;
  for (let i = 8; i < f.length;) {
    const n = f.readUInt32BE(i), typ = f.toString('latin1', i + 4, i + 8), d = f.subarray(i + 8, i + 8 + n); i += n + 12;
    if (typ === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bitar = d[8]; k = { 0: 1, 2: 3 }[d[9]]; if (!k || d[12] || (bitar !== 8 && (bitar !== 1 || k > 1))) throw new Error('okänt bildformat: ' + fil); }
    if (typ === 'IDAT') idat.push(d);
  }
  const rad = Math.ceil(w * k * bitar / 8), r = zlib.inflateSync(Buffer.concat(idat)), px = new Uint8Array(w * h * k); let forra = new Uint8Array(rad);
  for (let y = 0; y < h; y++) {
    const filter = r[y * (rad + 1)], b = new Uint8Array(r.subarray(y * (rad + 1) + 1, (y + 1) * (rad + 1)));
    if (filter) for (let x = 0; x < rad; x++) {
      const a = x >= k ? b[x - k] : 0, u = forra[x], c = x >= k ? forra[x - k] : 0;
      if (filter === 1) b[x] += a; else if (filter === 2) b[x] += u; else if (filter === 3) b[x] += (a + u) >> 1;
      else { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); b[x] += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
    }
    if (bitar === 8) px.set(b, y * w * k); else for (let x = 0; x < w; x++) px[y * w + x] = (b[x >> 3] >> (7 - (x & 7)) & 1) * 255;
    forra = b;
  }
  return { w, h, k, px };
}

// avståndet till stranden i världsenheter (+ i vatten, - på land), som strand() i prototyp/bat.js
function strandfalt({ w, h, px }) {
  const N = w * h, L = Math.max(w, h) + 1, v = new Int32Array(L), z = new Float64Array(L + 1), g = new Float64Array(L);
  const edt = vatten => {
    const f = new Float64Array(N); for (let i = 0; i < N; i++) f[i] = px[i] > 127 === vatten ? 0 : 1e12;
    const rad = (i0, steg, n) => {
      let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 0; q < n; q++) g[q] = f[i0 + q * steg];
      for (let q = 1; q < n; q++) { let s; while ((s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k--; v[++k] = q; z[k] = s; z[k + 1] = 1e20; }
      for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; f[i0 + q * steg] = (q - v[j]) ** 2 + g[v[j]]; }
    };
    for (let x = 0; x < w; x++) rad(x, w, h); for (let y = 0; y < h; y++) rad(y * w, 1, w); return f;
  };
  const land = edt(false), vatten = edt(true), D = new Float32Array(N); for (let i = 0; i < N; i++) D[i] = (px[i] > 127 ? Math.sqrt(land[i]) - .5 : .5 - Math.sqrt(vatten[i])) * VE;
  return (x, y) => {
    const gx = Math.max(0, Math.min(w - 1.001, x / VE - .5)), gy = Math.max(0, Math.min(h - 1.001, y / VE - .5)), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * w + ix;
    return (D[i] * (1 - fx) + D[i + 1] * fx) * (1 - fy) + (D[i + w] * (1 - fx) + D[i + w + 1] * fx) * fy;
  };
}

function prova(id) {
  var_ = id; const [bredd, hojd, antal, slut, prefix] = MATT[id], W = { data: {}, lagg(_, d) { Object.assign(this.data, d); } }, start0 = Date.now();
  for (const f of ['karta', 'kustdata']) vm.runInNewContext(fs.readFileSync(path.join(rot, `varldar/${id}/${f}.js`), 'utf8'), { VARLD: W });
  const { omraden: O, start: S, bryggor: BR, kustdata, gulddata, bossplatser, fall = [], vrak = [], vulkan } = W.data, nr = Object.fromEntries(O.map((o, i) => [o.id, i])), FRAN = O.map(o => o.lasUpp ? nr[o.lasUpp.fran] : -1);

  // ---------- bilderna ----------
  const bild = n => path.join(rot, `img/varldar/${id}/${n}.png`), B = {}; let vikt = 0;
  for (const n of ['karta', 'terrang', 'vatten', 'nyans', 'omraden']) {
    vikt += fs.statSync(bild(n)).size; B[n] = png(bild(n)); const d = n === 'karta' ? VE : C;
    koll(B[n].w === bredd / d && B[n].h === hojd / d, `${n}.png är ${B[n].w} × ${B[n].h}`); koll(B[n].k === (n === 'karta' || n === 'omraden' ? 1 : 3), `${n}.png har ${B[n].k} kanaler`);
  }
  koll(vikt < 1.5e6, `bilderna är ${vikt} byte tillsammans`);
  const w = bredd / C, h = hojd / C, omr = new Int8Array(w * h), strand = strandfalt(B.karta);
  const skepp = BR.map(b => ({ x: b.x + Math.cos(b.v) * 605, y: b.y + Math.sin(b.v) * 605, c: Math.cos(b.v), s: Math.sin(b.v) }));      // som land för båten (batHinder i resa.js)
  const vidSkepp = (x, y) => Math.min(...skepp.map(b => Math.hypot(Math.max(0, Math.abs((x - b.x) * b.s - (y - b.y) * b.c) - 505), (x - b.x) * b.c + (y - b.y) * b.s) - 165));
  const fritt = (x, y) => Math.min(strand(x, y), x - BARR, bredd - BARR - x, y - BARR, hojd - BARR - y, vidSkepp(x, y));
  const omrade = (x, y) => omr[Math.max(0, Math.min(h - 1, Math.floor(y / C))) * w + Math.max(0, Math.min(w - 1, Math.floor(x / C)))];
  let konstig = 0; B.omraden.px.forEach((p, i) => { omr[i] = p / 15 - 1; if (p % 15 || p < 15 || p > 15 * antal) konstig++; }); koll(!konstig, `${konstig} punkter i omraden.png är inte nr × 15`);

  // ---------- karta.js ----------
  koll(O.length === antal, `${O.length} områden`); koll(O[0].varde === 1 && O[antal - 1].varde === slut && O[2].varde <= 1.2, 'varde börjar eller slutar fel');
  O.forEach((o, i) => {
    koll(o.nr === i + 1 && o.beskrivning && o.beskrivning.length < 130 && o.kuster >= 1 && o.kuster <= 3, `${o.id} saknar något`); if (!i) return;
    const a = O[i - 1], l = o.lasUpp, f = a.lasUpp || { arter: 0, kr: 0 }, bat = x => x && x.bat ? +x.bat.slice(prefix.length + 3) : 0;
    koll(o.varde > a.varde, `${o.id}: varde ska öka`); koll(FRAN[i] >= 0 && FRAN[i] < i, `${o.id} låses upp från ${l.fran}, som kommer senare`); koll(l.arter > f.arter && l.kr > f.kr && bat(l) >= bat(f), `${o.id}: lasUpp ska öka`);
    koll(!l.bat || new RegExp(`^${prefix}bat[2-9]$`).test(l.bat), `${o.id}: båten ${l.bat}`);
  });

  // ---------- båtens rutnät: var den får plats, och hur långt det är från starten genom bara de områden som måste vara öppna ----------
  const F = new Float32Array(w * h), vat = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, X = (x + .5) * C, Y = (y + .5) * C; F[i] = fritt(X, Y); vat[i] = strand(X, Y) > 0 ? 1 : 0; }
  const ruta = (x, y) => Math.floor(y / C) * w + Math.floor(x / C);
  function vag(ok, x, y) {                          // bredden först i åtta riktningar: avståndet i världsenheter till varje ruta, -1 = går inte att nå
    const d = new Float32Array(w * h).fill(-1); let nu = [ruta(x, y)]; d[nu[0]] = 0;
    while (nu.length) { const nya = []; for (const i of nu) for (const [j, l] of [[i - 1, 40], [i + 1, 40], [i - w, 40], [i + w, 40], [i - w - 1, 56.6], [i - w + 1, 56.6], [i + w - 1, 56.6], [i + w + 1, 56.6]]) if (F[j] >= KANT && ok[omr[j]] && (d[j] < 0 || d[j] > d[i] + l + 1)) { d[j] = d[i] + l; nya.push(j); } nu = nya; }
    return d;
  }
  const kedja = i => { const ok = O.map(() => false); for (let k = i; k >= 0; k = FRAN[k]) ok[k] = true; return ok; };
  koll(fritt(S.x, S.y) >= 450 && omrade(S.x, S.y) === 0, 'starten ligger inte i öppet vatten i det första området');
  const alla = vag(O.map(() => true), S.x, S.y), NAR = O.map((_, i) => vag(kedja(i), S.x, S.y));
  O.forEach((o, i) => {
    let ut = 0, nar = 0, vatten = 0; for (let k = 0; k < w * h; k++) if (omr[k] === i) { vatten += vat[k]; if (F[k] >= KANT) { ut++; if (NAR[i][k] >= 0) nar++; } }
    koll(vatten * C * C > 10e6, `${o.id} har bara ${(vatten * C * C / 1e6).toFixed(1)} miljoner enheter vatten`); koll(nar > ut * .97, `${o.id}: båten når bara ${(nar / ut * 100).toFixed(0)} % av vattnet när områdena på vägen dit är öppna`);
  });

  // ---------- gränserna: bara mot fran, i en enda öppning, där passage säger ----------
  const granser = O.map(() => []), fela = new Map();
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (!vat[i]) continue;
    for (const j of [i + 1, i + w]) { const a = omr[i], b = omr[j]; if (a === b || !vat[j]) continue; const X = ((x + .5) * C + (j % w + .5) * C) / 2, Y = ((y + .5) * C + (Math.floor(j / w) + .5) * C) / 2;
      if (FRAN[a] === b) granser[a].push([X, Y]); else if (FRAN[b] === a) granser[b].push([X, Y]); else fela.set([O[a].id, O[b].id].sort().join(' och '), [X, Y]); }
  }
  for (const [k, p] of fela) koll(false, `vatten mellan ${k} vid ${p}, utan bom`);
  let kortast = 1e9, langst = 0;
  O.forEach((o, i) => {
    if (!i) return; const g = granser[i], [px, py] = o.passage; if (!koll(g.length, `${o.id} har ingen gräns mot ${o.lasUpp.fran}`)) return;
    const grupp = new Set([0]), ko = [0]; while (ko.length) { const a = g[ko.pop()]; g.forEach((b, k) => { if (!grupp.has(k) && Math.hypot(a[0] - b[0], a[1] - b[1]) < 130) { grupp.add(k); ko.push(k); } }); }
    koll(grupp.size === g.length, `${o.id} har mer än en öppning mot ${o.lasUpp.fran}`);
    const bredast = Math.max(...g.map(([x, y]) => fritt(x, y))) * 2, narmast = Math.min(...g.map(([x, y]) => Math.hypot(x - px, y - py))), lang = Math.max(...g.map(a => Math.hypot(a[0] - g[0][0], a[1] - g[0][1])));
    koll(bredast >= 700, `passagen till ${o.id} är bara ${bredast.toFixed(0)} bred`); koll(o.lasUpp.boj || lang < 2300, `passagen till ${o.id} är ${lang.toFixed(0)} bred, för bred för en bom`); koll(narmast < 120 && fritt(px, py) >= 300, `passage för ${o.id} ligger inte i öppningen`);
    if (FRAN[i] === 0) { const d = alla[ruta(px, py)]; kortast = Math.min(kortast, d); langst = Math.max(langst, d); }
    // spelets bom (byggSparrar i omraden.js): ett rakt streck längs gränsen, som ska gå från land till land
    if (!o.lasUpp.boj) {
      let mx = 0, my = 0, a = 0, b = 0, c = 0; for (const [x, y] of g) { mx += x / g.length; my += y / g.length; } for (const [x, y] of g) { a += (x - mx) ** 2; b += (y - my) ** 2; c += (x - mx) * (y - my); }
      const v = .5 * Math.atan2(2 * c, a - b), t = g.map(([x, y]) => (x - mx) * Math.cos(v) + (y - my) * Math.sin(v)), P = u => [mx + Math.cos(v) * u, my + Math.sin(v) * u];
      for (const u of [Math.min(...t) - 130, Math.max(...t) + 130]) koll(strand(...P(u)) < 60, `bommen till ${o.id} når inte land vid ${P(u).map(Math.round)}`);
      for (const [x, y] of g) koll(Math.abs((y - my) * Math.cos(v) - (x - mx) * Math.sin(v)) < 90, `gränsen till ${o.id} är inte rak vid ${x}, ${y}`);
    }
  });
  koll(kortast > 1800 && langst < 9500, `från starten är det ${kortast.toFixed(0)} till ${langst.toFixed(0)} till de första passagerna`);      // startbåten gör 190 i sekunden

  // ---------- bryggorna och skeppet (resa.js) ----------
  koll(BR.length === 2 && omrade(BR[0].x + Math.cos(BR[0].v) * 600, BR[0].y + Math.sin(BR[0].v) * 600) === 0, 'den första bryggan ska ligga i det första området'); koll(id === 'urtiden' ? !BR.some(b => b.sista) : BR[1].sista && !BR[0].sista, 'sista på bryggorna');
  BR.forEach((b, i) => {
    const c = Math.cos(b.v), s = Math.sin(b.v), P = (ut, sida) => [b.x + c * ut - s * sida, b.y + s * ut + c * sida], o = omrade(...P(600, 0)), n = `bryggan vid ${b.x}, ${b.y}`; if (b.sista) koll(o === antal - 1, `${n} ska ligga i det sista området`);
    koll(Math.abs(strand(b.x, b.y)) < 50, `${n} börjar inte vid stranden`); for (let u = 100; u <= 430; u += 30) koll(strand(...P(u, 0)) > 0, `${n} går över land`);
    for (const u of [440, 605, 770]) for (let k = -625; k <= 625; k += 125) koll(strand(...P(u, k)) > 60 && omrade(...P(u, k)) === o, `${n}: skeppet går på grund vid ${P(u, k).map(Math.round)}`);
    koll([-500, 0, 500].some(k => fritt(...P(1150, k)) >= KANT && NAR[o][ruta(...P(1150, k))] >= 0), `${n}: båten kommer inte fram till skeppet`);
    if (!i) koll(Math.hypot(P(605, 0)[0] - S.x, P(605, 0)[1] - S.y) < 5500, 'den första bryggan ligger långt från starten');
    O.forEach(q => q.passage && koll(Math.hypot(P(605, 0)[0] - q.passage[0], P(605, 0)[1] - q.passage[1]) > 1100, `skeppet ligger i vägen vid passagen till ${q.id}`));
  });

  // ---------- kustområdena, guldplatserna och bossarna ----------
  const inomhall = (x, y, i) => omrade(x, y) === i && fritt(x, y) >= KANT && NAR[i][ruta(x, y)] >= 0;
  O.forEach((o, i) => {
    for (const [namn, lista] of [['kustdata', kustdata[o.id]], ['gulddata', gulddata[o.id]]]) {
      koll(lista.length >= 3, `${o.id} har bara ${lista.length} sträckor i ${namn}`);
      for (const rad of lista) {
        const p = rad.split(' ').map(q => q.split(',').map(t => t * 10)); let bra = 0, n = 0;
        for (let k = 6; k < p.length - 6; k++) {      // de sex första och sista punkterna är bara stranden bredvid
          const [x, y] = p[k], a = p[k - 1], b = p[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; n++;
          if (Math.abs(strand(x, y)) < 150 && [240, 300, 360].some(d => inomhall(x + nx * d, y + ny * d, i))) bra++;
        }
        koll(bra > n * .75, `${o.id}: sträckan i ${namn} vid ${p[p.length >> 1]} går inte att nå`); koll(p.slice(6, -6).every(q => BR.every(b => Math.hypot(b.x - q[0], b.y - q[1]) > 200)), `${o.id}: sträckan i ${namn} vid ${p[p.length >> 1]} går under bryggan`);
      }
    }
    const boss = bossplatser[o.id].split(' ').map(q => q.split(',').map(t => t * 100)); koll(boss.length >= 5, `${o.id} har bara ${boss.length} platser för bossar`);
    for (const [x, y] of boss) koll(inomhall(x, y, i) && fritt(x, y) >= 420, `${o.id}: bossen vid ${x}, ${y} ligger fel`);
  });

  // ---------- vattnet ----------
  const M = O.map(() => ({ n: 0, salt: 0, vass: 0, djup: 0 })); for (let i = 0; i < w * h; i++) if (vat[i]) { const m = M[omr[i]], v = B.vatten.px; m.n++; m.vass += v[i * 3] > 140 ? 1 : 0; m.kal = (m.kal || 0) + (v[i * 3] > 140 && v[i * 3 + 2] >= 153 ? 1 : 0); m.djup = Math.max(m.djup, v[i * 3 + 1]); m.salt += v[i * 3 + 2] / 255; }
  O.forEach((o, i) => {
    const m = M[i], salt = m.salt / m.n; koll(o.vatten === 'salt' ? salt > .85 : o.vatten === 'bräckt' ? salt > .3 && salt < .85 : salt < .3, `${o.id} är ${o.vatten} men saltet är ${salt.toFixed(2)}`);
    koll(m.vass < m.n * .35, `${o.id}: vassen täcker ${(m.vass / m.n * 100).toFixed(0)} %, där går det inte att fiska`); koll(!m.kal, `${o.id}: ${m.kal} rutor där det inte går att kasta, men inget växer (salt minst .6, se kartnatur.js)`); koll(m.djup > 40, `${o.id} har inget djup`);
  });
  koll(B.vatten.px[ruta(S.x, S.y) * 3] < 120, 'starten ligger i vassen');
  for (const f of fall) koll(strand(...f.fran) > -60 && strand(...f.till) > -60 && strand((f.fran[0] + f.till[0]) / 2, (f.fran[1] + f.till[1]) / 2) < 0, `fallet vid ${f.fran} ska gå från vatten över land till vatten`);
  for (const v of vrak) koll(strand(v.x, v.y) > 150, `vraket vid ${v.x}, ${v.y} ligger på land`); if (vulkan) koll(strand(vulkan.x, vulkan.y) < -vulkan.r, 'kratern ska ligga på land');
  console.log(`${id}: ${Math.round(vikt / 1024)} kB, ${kortast.toFixed(0)} till ${langst.toFixed(0)} enheter från starten till de första passagerna, ${((Date.now() - start0) / 1000).toFixed(1)} s`);
}

for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(MATT).filter(id => fs.existsSync(path.join(__dirname, '..', 'prototyp', 'varldar', id)))) prova(id);
if (fel.length) { console.error(`${fel.length} fel:\n  ` + fel.slice(0, 60).join('\n  ')); process.exit(1); }
console.log('✓ kartorna');
