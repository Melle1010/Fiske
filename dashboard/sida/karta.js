// ---------------- kartan ----------------
// Det finns bara en karta, och den ser likadan ut överallt (Melvin 2026-12-22): knapparna för vad som ska synas, kartan och raden om bossen.
// valj = funktion som får { x, y } när man trycker på kartan. tryck = får det man trycker på (en guldplats, ett kustområde eller en boss).
// lankar = går spelare och bottar att öppna. rita(jag): jag = båten som sidan handlar om. Den syns alltid, med en ring runt.
function karta({ valj, tryck, lankar = true } = {}) {
  const v = kartval(() => rita(senast)), k = vattnet({ valj, tryck, lankar }), boss = gra(); let senast = null;
  function rita(jag) { senast = jag; k.rita([...(jag ? [{ ...jag, typ: jag.typ + ' jag' }] : []), ...v.las().filter(b => !jag || b.id !== jag.id)]); if (boss.textContent !== bosstext()) boss.textContent = bosstext(); }
  return { el: el('div', { class: 'kartdel' }, v.el, k.el, boss), rita, rensa: k.rensa };
}
function vattnet({ valj, tryck, lankar }) {
  const { b: B, h: H, sjoar, bild: bilden } = W[nuV()].karta, k = el('div', { class: 'karta' + (valj ? ' kan' : ''), style: `aspect-ratio:${B}/${H};--karta:url(data:image/webp;base64,${bilden})` }), batar = new Map(), mal = el('span', { class: 'mal', hidden: true }), rull = el('div', { class: 'kartrull' }, k);
  let zoom = 1, nu = [];
  W[nuV()].omr.forEach((o, i) => k.append(el('span', { class: 'sjo', style: `left:${sjoar[i][0] * 100}%;top:${sjoar[i][1] * 100}%` }, o[1]))); k.append(mal);
  if (valj) k.addEventListener('click', e => { if (e.target.closest('a,button')) return; const r = k.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * B), y = Math.round((e.clientY - r.top) / r.height * H); mal.style.left = x / B * 100 + '%'; mal.style.top = y / H * 100 + '%'; mal.hidden = false; valj({ x: Math.max(0, Math.min(B, x)), y: Math.max(0, Math.min(H, y)) }); });
  // zooma: kartan blir större inuti sin ram och går att dra runt med fingret. Mitten av det som syns ligger kvar
  const zooma = n => { const z = Math.max(1, Math.min(4, n)), mx = (rull.scrollLeft + rull.clientWidth / 2) / k.clientWidth, my = (rull.scrollTop + rull.clientHeight / 2) / k.clientHeight; zoom = z; k.style.width = z * 100 + '%'; rull.classList.toggle('inzoomad', z > 1); rull.scrollLeft = mx * k.clientWidth - rull.clientWidth / 2; rull.scrollTop = my * k.clientHeight - rull.clientHeight / 2; ut.disabled = z === 1; inn.disabled = z === 4; rita(nu); };
  const inn = knapp('', () => zooma(zoom + 1), { ikon: 'plus', titel: 'Zooma in' }), ut = knapp('', () => zooma(zoom - 1), { ikon: 'minus', titel: 'Zooma ut', disabled: true });
  function rita(lista) {                              // [{ id, href, typ, namn, x, y, sak }]. Guld- och diamantplatser har titel i stället för namn
    nu = lista; const finns = new Set();
    for (const b of lista) {
      finns.add(b.id); let m = batar.get(b.id); if (m && m.sort !== b.typ) { m.remove(); m = null; }
      if (!m) {
        const oppnas = b.href && lankar; m = el(oppnas ? 'a' : b.sak && tryck ? 'button' : 'span', { class: 'bat ' + b.typ }, el('b')); m.sort = b.typ; if (oppnas) m.href = b.href; else if (b.sak && tryck) { m.type = 'button'; m.addEventListener('click', () => tryck(m.sak)); }
        batar.set(b.id, m); k.append(m);
      }
      m.sak = b.sak; m.style.left = b.x / B * 100 + '%'; m.style.top = b.y / H * 100 + '%'; m.firstChild.textContent = b.namn || ''; const t = b.titel || b.namn; if (t && m.title !== t) { m.title = t; m.setAttribute('aria-label', t); }
    }
    for (const [id, m] of batar) if (!finns.has(id)) { m.remove(); batar.delete(id); }
    const bred = k.clientWidth, tagna = lista.filter(b => /spelare|boss/.test(b.typ)).map(b => [b.x / B * bred - 8, b.y / B * bred - 8, b.x / B * bred + 8, b.y / B * bred + 8, b.id]);      // namnen visas där de får plats, spelarnas och bossarnas först, och aldrig ovanpå en spelares båt
    for (const b of lista) { if (!b.namn) continue; const m = batar.get(b.id); m.classList.remove('tyst'); const w = m.firstChild.offsetWidth / 2, x0 = b.x / B * bred, x = Math.max(w + 3, Math.min(bred - w - 3, x0)), y = b.y / B * bred + 18, r = [x - w, y - 10, x + w, y + 12]; if (tagna.some(t => t[4] !== b.id && r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) m.classList.add('tyst'); else { tagna.push(r); m.firstChild.style.marginLeft = x === x0 ? '' : x - x0 + 'px'; } }      // nära kanten flyttas namnet inåt
  }
  return { el: el('div', { class: 'kartram' }, rull, el('div', { class: 'zoom' }, inn, ut)), rita, rensa() { mal.hidden = true; } };
}
const kusten = (id, v = nuV()) => { const x = W[v].kust.find(x => x[0] === id); return x ? `${x[1]} (${x[2].toLowerCase()})` : id; }, kusterna = () => (lage.kuster || []).map(k => ({ ...k, typ: 'kust' }));      // kustområdena saknas i svaret från en äldre server
const bottlank = id => '#bott-' + (nuV() === 'norden' ? '' : nuV() + '-') + id;
const platsnamn = p => (p.typ === 'kust' ? 'Kustområde: ' + kusten(p.sort) : p.typ === 'guld' ? 'Guldplats' : 'Diamantplats'), platsPaKarta = p => ({ id: p.typ + p.id, typ: p.typ + (p.egen ? ' egen' : ''), x: p.x, y: p.y, sak: p, titel: `${platsnamn(p)}, försvinner om ${lang((p.till - lage.nu) / 1000)}` });
// kartan där man väljer en plats, med knappen "Flytta hit"
function flyttkarta(id, kommando, klar) {
  let plats = null; const FRAGA = 'Tryck på kartan där båten ska ligga.', text = el('span', { class: 'gra' }, FRAGA), b = gorknapp('Flytta hit', () => kommando(plats), klar, () => { plats = null; b.disabled = true; text.textContent = FRAGA; k.rensa(); }, { stil: 'prim', ikon: 'flytta', disabled: true, id });
  const k = karta({ lankar: false, valj: p => { plats = p; b.disabled = false; text.textContent = 'Till ' + (omrade(p.x, p.y) || 'land'); } });
  return { el: el('div', {}, k.el, el('div', { class: 'knapprad' }, b, text)), rita: k.rita };
}

// bossarna på kartan: där de ligger, och reservplatsen i det första området för den som inte har öppnat bossens område
function bossarPaKarta() {
  return (lage.framme || []).flatMap(b => {
    const kvar = b.slut === null ? 'tills vidare' : `försvinner om ${lang((b.slut - lage.nu) / 1000)}`, vem = b.nr ? `, bara ${b.namn || 'nr ' + b.nr}` : '', id = `boss${b.boss}${b.start}${b.nr || ''}`, sak = { ...b, typ: 'boss' };
    return [{ id, typ: 'boss', namn: bossnamn(b) + vem, x: b.x, y: b.y, sak, titel: `${bossnamn(b)}${vem}, ${kvar}` }, b.hem && { id: id + 'hem', typ: 'boss reserv', namn: `${namnet('boss', b.boss)} för den som inte har öppnat ${namnet('omr', b.omrade)}`, ...b.hem, sak: { ...sak, reserv: true }, titel: `Här ligger ${bossnamn(b)} för den som inte har öppnat ${namnet('omr', b.omrade)}` }].filter(Boolean);
  });
}
function bosstext() {
  const alla = (lage.framme || []).filter(b => !b.nr), nasta = (lage.bossar || []).find(b => b.start > lage.nu);
  return (alla.length ? alla.map(b => `${bossnamn(b)} är i ${namnet('omr', b.omrade)} ${b.slut === null ? 'tills vidare' : 'till ' + klockan(b.slut)}.`).join(' ') : 'Ingen boss är framme just nu.') + (nasta ? ` Nästa är ${bossnamn(nasta)} i ${namnet('omr', nasta.omrade)} klockan ${klockan(nasta.start)}.` : '');
}
// knapparna över kartan: vad som ska synas. Samma val gäller på alla kartor, och ligger kvar till nästa gång.
const kartvalen = { spelare: true, bottar: true, guld: true, diamant: true, kust: true, bossar: true, ...minne.las('kartan', {}) };
function kartval(andrat) {
  const v = kartvalen, antal = {}, TEXT = { spelare: ['Spelare', 'spelare'], bottar: ['Bottar', 'bott'], guld: ['Guldplatser', 'guld'], diamant: ['Diamantplatser', 'diamant'], kust: ['Kustområden', 'kust'], bossar: ['Bossar', 'boss'] };
  const ruta = (typ, text, klass) => el('label', { class: 'chip val' }, el('input', { type: 'checkbox', id: 'kVisa' + typ, checked: v[typ], onchange: e => { v[typ] = e.target.checked; minne.satt('kartan', v); andrat(); } }), el('i', { class: 'prick ' + klass }), el('span', {}, text), antal[typ] = el('em'));
  return { el: el('div', { class: 'chips', role: 'group', 'aria-label': 'Visa på kartan' }, ...Object.keys(TEXT).map(typ => ruta(typ, ...TEXT[typ]))), las() {
    const allt = { spelare: lage.spelare.filter(s => dV(s) === nuV()).map(s => ({ id: 's' + s.id, typ: 'spelare', href: '#' + (s.nr ? 'spelare-' + s.nr : 'gammal-' + s.id), namn: s.namn || 'Fiskare', x: s.x, y: s.y })), bossar: bossarPaKarta(), bottar: lage.bottar.filter(b => b.inne).map(b => ({ id: b.id, typ: 'bott', href: bottlank(b.id), namn: b.namn, x: b.x, y: b.y })), ...Object.fromEntries(['guld', 'diamant'].map(t => [t, lage.platser.filter(q => q.typ === t).map(platsPaKarta)])), kust: kusterna().map(platsPaKarta) };
    for (const typ in antal) { const n = String(typ === 'bossar' ? (lage.framme || []).length : allt[typ].length); if (antal[typ].textContent !== n) antal[typ].textContent = n; }
    return Object.keys(allt).filter(typ => v[typ]).flatMap(typ => allt[typ]);
  } };
}
