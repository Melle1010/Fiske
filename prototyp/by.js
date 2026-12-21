// ================= BYAR MED BRYGGOR OCH BUTIKER =================
// Byarna ritas på kartan i Båt-fliken (bat.js anropar BY.rita). Åk fram till bryggan, så öppnas byns butik.
// Tryck på en by så åker båten till bryggan. Datan (byar, spön, beten, båtar) finns i utrustning.js.
(() => {
const U = window.UTRUSTNING, cv = document.getElementById('batCanvas');
if (!U || !cv) return;
const B = () => window.__bat;
const SPEL = () => window.SPEL;

// ---------- lägg ut byarna: hitta stranden närmast byns punkt ----------
let byar = null;          // [{ ...by, strand:{x,y}, n:[x,y], p:[x,y], tipp, stopp, hus:[], trad:[] }]
function slumpare(fro) { let s = fro; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; }
function lutning(x, y) {
  const st = B().strand, h = 25, gx = st(x + h, y) - st(x - h, y), gy = st(x, y + h) - st(x, y - h), l = Math.hypot(gx, gy) || 1;
  return [gx / l, gy / l];     // pekar ut mot vattnet
}
function placera() {
  const st = B().strand;
  byar = U.byar.map((by, bi) => {
    let x = by.land.x, y = by.land.y;
    for (let i = 0; i < 300; i++) {          // gå till strandkanten
      const d = st(x, y); if (Math.abs(d) < 6) break;
      const [gx, gy] = lutning(x, y), s = Math.max(-250, Math.min(250, -d));
      x += gx * s; y += gy * s;
    }
    // riktningen ut i vattnet: medel av lutningen runt stranden (jämnare)
    let nx = 0, ny = 0;
    for (let k = -2; k <= 2; k++) { const [gx, gy] = lutning(x + k * 60, y + k * 60); nx += gx; ny += gy; }
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const px = -ny, py = nx;                 // längs stranden
    const at = (a, b) => ({ x: x + nx * a + px * b, y: y + ny * a + py * b });
    const r = slumpare(bi * 7919 + 17);
    // hus på land bakom bryggan
    const hus = [], trad = [];
    const TAK = ['#a8382e', '#8f3a2a', '#b5452f', '#5d636d', '#7a4a32'];
    const platser = [[-260, 0, 1.25], [-300, -330, 1], [-280, 340, 1], [-620, -140, 1], [-600, 230, .95], [-560, -520, .9], [-560, 560, .9], [-900, 60, .9]];
    for (const [a, b, sk] of platser) {
      const p = at(a + (r() - .5) * 60, b + (r() - .5) * 60);
      if (st(p.x, p.y) > -110) continue;     // inte i vattnet
      hus.push({ ...p, v: Math.atan2(ny, nx) + (r() - .5) * .5, w: 210 * sk, h: 140 * sk, tak: hus.length === 0 ? by.farg : TAK[Math.floor(r() * TAK.length)], butik: hus.length === 0 });
    }
    for (let i = 0; i < 26; i++) {
      const p = at(-200 - r() * 1100, (r() - .5) * 2000);
      if (st(p.x, p.y) > -90) continue;
      if (hus.some(h => Math.hypot(h.x - p.x, h.y - p.y) < h.w * .75 + 50)) continue;
      trad.push({ ...p, r: 45 + r() * 45, m: r() });
    }
    return { ...by, strand: { x, y }, n: [nx, ny], p: [px, py], rot: at(-40, 0), tipp: at(420, 0), stopp: at(240, 260), mitt: at(-450, 0), skyltPos: at(-1250, 0), hus, trad };
  });
}

// ---------- rita på kartan (ctx har redan världens koordinater) ----------
const SOL = [.62, .78];     // skuggans riktning, samma som båtens
function ritaBy(ctx, by, t) {
  // träd
  for (const tr of by.trad) {
    ctx.fillStyle = 'rgba(0,25,10,.28)';
    ctx.beginPath(); ctx.arc(tr.x + SOL[0] * 30, tr.y + SOL[1] * 30, tr.r, 0, 6.3); ctx.fill();
    ctx.fillStyle = tr.m > .5 ? '#2f5d2a' : '#3b6e2f';
    ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(160,210,110,.35)';
    ctx.beginPath(); ctx.arc(tr.x - tr.r * .3, tr.y - tr.r * .3, tr.r * .55, 0, 6.3); ctx.fill();
  }
  // bryggan
  const [nx, ny] = by.n, [px, py] = by.p, a = by.rot, b = by.tipp, BW = 70;
  const hor = (x, y, l, w) => [[x + px * w, y + py * w], [x + nx * l + px * w, y + ny * l + py * w], [x + nx * l - px * w, y + ny * l - py * w], [x - px * w, y - py * w]];
  const poly = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  ctx.fillStyle = 'rgba(0,20,40,.35)'; poly(hor(a.x + SOL[0] * 22, a.y + SOL[1] * 22, L, BW / 2)); ctx.fill();
  ctx.fillStyle = '#9a6b3c'; poly(hor(a.x, a.y, L, BW / 2)); ctx.fill();
  // tvärgående bryggan längst ut (T-form)
  ctx.fillStyle = 'rgba(0,20,40,.35)'; poly(hor(b.x - nx * 70 + SOL[0] * 22, b.y - ny * 70 + SOL[1] * 22, 70, 160)); ctx.fill();
  ctx.fillStyle = '#a5753f'; poly(hor(b.x - nx * 70, b.y - ny * 70, 70, 160)); ctx.fill();
  ctx.strokeStyle = 'rgba(70,40,15,.45)'; ctx.lineWidth = 5;
  for (let d = 20; d < L - 70; d += 26) { ctx.beginPath(); ctx.moveTo(a.x + nx * d + px * BW / 2, a.y + ny * d + py * BW / 2); ctx.lineTo(a.x + nx * d - px * BW / 2, a.y + ny * d - py * BW / 2); ctx.stroke(); }
  ctx.fillStyle = '#5a3b1e';
  for (const s of [-1, 1]) for (const d of [120, 260, L - 10]) {
    const w = d > L - 20 ? 160 : BW / 2;
    ctx.beginPath(); ctx.arc(a.x + nx * d + px * w * s, a.y + ny * d + py * w * s, 11, 0, 6.3); ctx.fill();
  }
  // husen, sedda uppifrån: tak med nock, solsida och skuggsida
  for (const h of by.hus) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.v);
    const w = h.w, d = h.h;
    ctx.save(); ctx.rotate(-h.v); ctx.fillStyle = 'rgba(0,20,10,.38)'; ctx.translate(SOL[0] * 34, SOL[1] * 34); ctx.rotate(h.v); ctx.fillRect(-w / 2, -d / 2, w, d); ctx.restore();
    ctx.fillStyle = h.tak; ctx.fillRect(-w / 2, -d / 2, w, d);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(-w / 2, -d / 2, w, d / 2);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(-w / 2, 0, w, d / 2);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 4, 0); ctx.lineTo(w / 2 - 4, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -d / 2, w, d);
    ctx.fillStyle = '#5b5148'; ctx.fillRect(w * .18, -d * .38, 22, 22);   // skorsten
    if (h.butik) {          // butiken: vit markis mot bryggan och en flagga
      ctx.fillStyle = '#f4f1e8'; ctx.fillRect(w / 2, -d * .36, 34, d * .72);
      ctx.fillStyle = by.farg; for (let i = 0; i < 4; i++) ctx.fillRect(w / 2, -d * .36 + i * d * .18, 34, d * .09);
    }
    ctx.restore();
  }
  // flaggstång vid butiken med vimpel som fladdrar
  const h0 = by.hus[0];
  if (h0) {
    const fx = h0.x + px * (h0.w * .5 + 60) + nx * 60, fy = h0.y + py * (h0.w * .5 + 60) + ny * 60;
    ctx.fillStyle = 'rgba(0,20,10,.3)'; ctx.beginPath(); ctx.arc(fx + 14, fy + 18, 10, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(fx, fy, 10, 0, 6.3); ctx.fill();
    const v = Math.sin(t * 3 + fx) * 12;
    ctx.fillStyle = by.farg; ctx.beginPath(); ctx.moveTo(fx, fy - 12); ctx.quadraticCurveTo(fx + 60, fy - 12 + v, fx + 120, fy + v * .6); ctx.quadraticCurveTo(fx + 60, fy + 12 + v, fx, fy + 12); ctx.fill();
  }
}
// namnskylt i skärmpixlar (lika stor oavsett zoom)
function ritaSkylt(ctx, by, narhet) {
  const b = B(), DPR = b.DPR, S = b.S;
  const sx = (by.skyltPos.x - b.kam.x) * S + b.W / 2, sy = (by.skyltPos.y - b.kam.y) * S + b.CY + 26;
  if (sx < -200 || sy < -100 || sx > b.W + 200 || sy > b.H + 100) { by.skylt = null; return; }
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.font = '900 20px Nunito, system-ui, sans-serif';
  const namn = by.namn, w1 = ctx.measureText(namn).width;
  ctx.font = '800 14px Nunito, system-ui, sans-serif';
  const under = 'Butik', w2 = ctx.measureText(under).width;
  const w = Math.max(w1, w2) + 34, h = 52, x = sx - w / 2, y = sy - h - 14;
  by.skylt = { x, y, w, h: h + 14 };
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = by.farg; ctx.beginPath(); ctx.roundRect(x, y, 10, h, [18, 0, 0, 18]); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#14243d'; ctx.font = '900 20px Nunito, system-ui, sans-serif'; ctx.fillText(namn, sx + 4, y + 25);
  ctx.fillStyle = '#4a5d78'; ctx.font = '800 14px Nunito, system-ui, sans-serif'; ctx.fillText(under, sx + 4, y + 43);
  ctx.restore();
}

// ---------- framme vid bryggan? ----------
let vidBy = null, stangd = null;   // stangd = byn där spelaren stängde butiken (öppnas inte igen förrän man åkt därifrån)
const knapp = document.createElement('button');
knapp.className = 'knapp guld by-knapp monster-guld';
knapp.hidden = true;
document.querySelector('.bat-scen').appendChild(knapp);
knapp.onclick = () => vidBy && oppna(vidBy);
function kollaBrygga() {
  const bt = B().bat;
  let nara = null;
  for (const by of byar) {
    const d = Math.min(Math.hypot(bt.x - by.stopp.x, bt.y - by.stopp.y), Math.hypot(bt.x - by.tipp.x, bt.y - by.tipp.y));
    if (d < 380) nara = by;
    if (stangd === by && d > 900) stangd = null;
  }
  if (nara !== vidBy) { vidBy = nara; knapp.innerHTML = nara ? `<span>Gå in i butiken i ${nara.namn}</span>` : ''; }
  const oppen = !!document.querySelector('.by-skym');
  knapp.hidden = !vidBy || oppen;
  if (vidBy && !oppen && stangd !== vidBy && bt.v < 25 && !B().mal && !B().hall) oppna(vidBy);
}

window.BY = {
  get byar() { return byar; },
  rita(ctx, t) {
    if (!byar) { if (B().strand(0, 0) === 1e4) return; placera(); }
    const b = B(), mx = b.W / 2 / b.S + 1500, my = b.H / b.S + 1500;
    for (const by of byar) if (Math.abs(by.mitt.x - b.kam.x) < mx && Math.abs(by.mitt.y - b.kam.y) < my) ritaBy(ctx, by, t);
    kollaBrygga();
    // skyltarna ritas sist i bat.js ordning (före båten) men i skärmkoordinater
    for (const by of byar) ritaSkylt(ctx, by);
  },
  oppna: id => oppna(byar.find(b => b.id === id)),
};

// tryck på en by eller dess skylt: åk till bryggan
let ner = null;
cv.addEventListener('pointerdown', e => { ner = { x: e.clientX, y: e.clientY, t: performance.now() }; });
cv.addEventListener('pointerup', e => {
  if (!ner || !byar) return;
  const kort = performance.now() - ner.t < 400 && Math.hypot(e.clientX - ner.x, e.clientY - ner.y) < 14;
  ner = null; if (!kort) return;
  const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
  const p = B().tillVarld(sx, sy);
  const by = byar.find(by => (by.skylt && sx > by.skylt.x - 10 && sx < by.skylt.x + by.skylt.w + 10 && sy > by.skylt.y - 10 && sy < by.skylt.y + by.skylt.h + 10)
    || Math.hypot(p.x - by.mitt.x, p.y - by.mitt.y) < 750 || Math.hypot(p.x - by.tipp.x, p.y - by.tipp.y) < 300);
  if (by) { stangd = null; B().akTill(by.stopp.x, by.stopp.y); }
});

// ================= BUTIKEN =================
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
const prickar = (n, max = 5) => `<span class="prickar" aria-label="${n} av ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'pa' : ''}"></i>`).join('')}</span>`;
const nivaStorlek = v => v >= 3 ? 5 : v >= 2 ? 4 : v >= 1.6 ? 3 : v >= 1.3 ? 2 : 1;
const nivaSallsynt = v => v >= 4 ? 5 : v >= 2 ? 4 : v >= 1.5 ? 3 : v >= 1.2 ? 2 : 1;
const nivaFart = v => v >= 2.4 ? 5 : v >= 1.6 ? 3 : 1;

// enkla bilder på sakerna
function bildFor(typ, s) {
  if (typ === 'bat') return `<img src="${s.bild}" alt="" class="sak-bat">`;
  if (typ === 'spo') return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M14 70 L112 8" stroke="${s.farg}" stroke-width="5" stroke-linecap="round"/><path d="M14 70 L34 57" stroke="#8a5a33" stroke-width="9" stroke-linecap="round"/><circle cx="40" cy="60" r="9" fill="#d5dbe2" stroke="#6b7c93" stroke-width="3"/><path d="M112 8 Q116 40 104 62" fill="none" stroke="#9aabbd" stroke-width="1.5"/><path d="M104 62 v6 a4 4 0 0 1 -8 0" fill="none" stroke="#6b7c93" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  const f = s.farg, b = {
    mask: `<path d="M20 50 C35 20 50 70 65 40 S95 30 100 50" fill="none" stroke="${f}" stroke-width="10" stroke-linecap="round"/>`,
    majs: [[40, 30], [60, 26], [80, 32], [50, 50], [70, 48], [60, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="9" fill="${f}" stroke="#c99a10" stroke-width="2"/>`).join(''),
    spinnare: `<path d="M20 40 H58" stroke="#6b7c93" stroke-width="3"/><ellipse cx="74" cy="40" rx="20" ry="11" fill="${f}" stroke="#8494a5" stroke-width="2"/><ellipse cx="68" cy="36" rx="7" ry="3" fill="#fff" opacity=".7"/><path d="M94 40 h6 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    fluga: `<path d="M30 40 L80 40" stroke="#4a3020" stroke-width="7" stroke-linecap="round"/><path d="M40 38 C50 10 70 10 82 30 M40 42 C50 70 70 70 82 50" fill="${f}" opacity=".85"/><path d="M80 40 h10 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    rakor: `<path d="M30 50 C30 20 80 15 90 40 C80 34 60 34 52 48 Z" fill="${f}"/><path d="M90 40 l14 -10 M88 44 l16 0" stroke="${f}" stroke-width="3"/>`,
    pirk: `<path d="M18 40 C30 28 80 28 96 40 C80 52 30 52 18 40Z" fill="${f}" stroke="#6b7c93" stroke-width="2"/><path d="M28 36 C45 31 70 31 86 36" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/><path d="M96 40 h6 v8 a5 5 0 0 1 -10 0" fill="none" stroke="#4a5d78" stroke-width="3"/>`,
    sillbit: `<path d="M24 52 L40 26 H86 L98 52 Z" fill="${f}"/><path d="M24 52 L40 26 H86 L98 52" fill="none" stroke="#e9eef2" stroke-width="4"/><path d="M44 44 H80" stroke="#c96d6d" stroke-width="6"/>`,
  }[s.id] || '';
  return `<svg viewBox="0 0 120 80" aria-hidden="true">${b}</svg>`;
}
function effekter(typ, s) {
  if (typ === 'spo') return `<div class="eff"><span>Större fiskar</span>${prickar(nivaStorlek(s.storlek))}</div><div class="eff"><span>Sällsynta fiskar</span>${prickar(nivaSallsynt(s.sallsynt))}</div>${s.napp < 1 ? `<div class="eff"><span>Snabbare napp</span><b>${Math.round((1 - s.napp) * 100)} %</b></div>` : ''}`;
  if (typ === 'bete') return s.lockar.length ? `<div class="eff"><span>Lockar</span><b>${esc(s.grupp)}</b></div>` : '';
  return `<div class="eff"><span>Fart</span>${prickar(nivaFart(s.fart))}</div>`;
}
const LISTA = { spo: 'spon', bete: 'beten', bat: 'batar' };
const FLIK_NAMN = { salj: 'Sälj fisk', spo: 'Spön', bete: 'Beten', bat: 'Båtar' };
let flik = 'salj';
function sakKort(typ, s, by) {
  const u = window.utrustning, ager = u.ager(s.id), anv = u[typ]().id === s.id, pengar = SPEL().S.pengar;
  let knapp;
  if (anv) knapp = `<div class="anvands">Används nu</div>`;
  else if (ager) knapp = `<button class="knapp gron liten" data-anvand="${s.id}"><span>Använd</span></button>`;
  else if (pengar >= s.pris) knapp = `<button class="knapp guld liten" data-kop="${s.id}"><span>Köp för ${kr(s.pris)}</span></button>`;
  else knapp = `<button class="knapp liten" disabled><span>${kr(s.pris)}</span></button><div class="saknas">Du behöver ${kr(s.pris - pengar)} till</div>`;
  return `<div class="sak${anv ? ' anv' : ''}"><div class="sak-bild">${bildFor(typ, s)}</div><div class="sak-text"><h4>${esc(s.namn)}</h4><p>${esc(s.text)}</p>${effekter(typ, s)}</div><div class="sak-knapp">${knapp}</div></div>`;
}
function innehall(by) {
  const S = SPEL().S;
  if (flik === 'salj') {
    const n = S.hink.length, tot = S.hink.reduce((a, f) => a + f.pris, 0);
    if (!n) return `<div class="by-tom"><b>Hinken är tom</b>Fiska lite och kom tillbaka, så köper vi dina fiskar.</div>`;
    const lista = [...S.hink].sort((a, b) => b.pris - a.pris);
    return `<p class="by-sub">Du har ${n} ${n === 1 ? 'fisk' : 'fiskar'} i hinken.</p>
      <button class="knapp guld monster-guld by-saljalla" data-saljalla><span>Sälj alla för ${kr(tot)}</span></button>
      <div class="by-fiskar">${lista.map(f => { const a = SPEL().SP[f.sp]; return `<div class="by-fisk"><img src="${a.img}" alt=""><div><b>${esc(a.namn)}</b><small>${SPEL().vikt(f.kg)}</small></div><button class="knapp guld liten" data-salj="${f.uid}"><span>${kr(f.pris)}</span></button></div>`; }).join('')}</div>`;
  }
  const alla = U[LISTA[flik]], u = window.utrustning;
  const egna = alla.filter(s => u.ager(s.id));
  const tillSalu = alla.filter(s => by.salj.includes(s.id) && !u.ager(s.id));
  let h = `<h3 class="by-rubrik">Dina ${FLIK_NAMN[flik].toLowerCase()}</h3>` + egna.map(s => sakKort(flik, s, by)).join('');
  h += `<h3 class="by-rubrik">Till salu i ${esc(by.namn)}</h3>`;
  h += tillSalu.length ? tillSalu.map(s => sakKort(flik, s, by)).join('') : `<div class="by-tom liten">Inget nytt här. Andra byar har andra saker.</div>`;
  return h;
}
function ritaButik(el, by) {
  el.querySelector('.by-pengar').textContent = kr(SPEL().S.pengar);
  el.querySelectorAll('.by-flikar button').forEach(b => b.classList.toggle('vald', b.dataset.f === flik));
  el.querySelector('.by-innehall').innerHTML = innehall(by);
}
function oppna(by) {
  if (!by || document.querySelector('.by-skym')) return;
  const S = SPEL().S;
  flik = S.hink.length ? 'salj' : 'spo';
  const el = document.createElement('div');
  el.className = 'skym by-skym';
  el.innerHTML = `<div class="blad butik" role="dialog" aria-label="Butiken i ${esc(by.namn)}" style="--bf:${by.farg}">
    <div class="butik-topp"><div><h2>${esc(by.namn)}</h2><p>Bryggan vid ${esc(by.vid)}</p></div><div class="pengar by-pengar"></div></div>
    <p class="by-halsning">${esc(by.halsning)}</p>
    <div class="seg by-flikar">${Object.entries(FLIK_NAMN).map(([k, n]) => `<button data-f="${k}">${n}</button>`).join('')}</div>
    <div class="by-innehall"></div>
    <button class="knapp vit-bla by-lamna"><span>Lämna bryggan</span></button>
  </div>`;
  const stang = () => { stangd = by; el.remove(); };
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('.by-lamna')) return stang();
    const f = e.target.closest('[data-f]');
    if (f) { flik = f.dataset.f; ritaButik(el, by); el.querySelector('.by-innehall').scrollTop = 0; return; }
    const sp = SPEL(), S = sp.S;
    const kop = e.target.closest('[data-kop]');
    if (kop) {
      const id = kop.dataset.kop, sak = U.hitta(U.typAv(id), id);
      if (window.utrustning.kop(id)) {
        sp.toast(`Du köpte ${sak.namn}!`);
        try { sp.LJ.mynt(0); } catch (err) {}
        const [x, y] = sp.centrum(kop); sp.burst(x, y, 14, { form: 'mynt', fart: 7, upp: 5, st: 8, liv: 50 });
        ritaButik(el, by);
      }
      return;
    }
    const anv = e.target.closest('[data-anvand]');
    if (anv) { window.utrustning.anvand(anv.dataset.anvand); ritaButik(el, by); return; }
    const salj = e.target.closest('[data-salj]');
    if (salj) {
      const uid = +salj.dataset.salj, f = S.hink.find(x => x.uid === uid); if (!f) return;
      S.hink = S.hink.filter(x => x.uid !== uid);
      saljFor(el, by, salj, f.pris); return;
    }
    const alla = e.target.closest('[data-saljalla]');
    if (alla) {
      const tot = S.hink.reduce((a, f) => a + f.pris, 0); if (!tot) return;
      S.hink = [];
      saljFor(el, by, alla, tot);
    }
  });
  document.getElementById('lager').appendChild(el);
  ritaButik(el, by);
}
function saljFor(el, by, fran, belopp) {
  const sp = SPEL(), S = sp.S, fore = S.pengar;
  S.pengar += belopp; sp.spara(); sp.ritaPengar(); sp.ritaHink();
  const [x, y] = sp.centrum(fran);
  sp.burst(x, y, Math.min(24, 8 + Math.round(Math.log10(belopp + 1) * 5)), { form: 'mynt', fart: 10, upp: 7, st: 10, liv: 80 });
  for (let i = 0; i < 6; i++) setTimeout(() => { try { sp.LJ.mynt(i); } catch (err) {} }, i * 70);
  ritaButik(el, by);
  const p = el.querySelector('.by-pengar'), t0 = performance.now();
  p.classList.add('puls');
  const steg = n => { const k = Math.min(1, (n - t0) / 600); p.textContent = kr(fore + belopp * k); k < 1 ? requestAnimationFrame(steg) : p.classList.remove('puls'); };
  requestAnimationFrame(steg);
}
})();
