// ---------------- byggdelarna: kort, fält, rutor, listor och tabeller ----------------
const val = (id, lista, egen = {}) => el('span', { class: 'valj' }, el('select', { id, ...egen }, lista.map(([v, t]) => el('option', { value: v }, t))), ik('ner'));
const nummer = (id, value, egen = {}) => el('input', { type: 'number', id, value, inputMode: 'numeric', ...egen });
const las = id => { const v = $(id).value.trim(); return v === '' ? NaN : +v.replace(',', '.'); };
const alternativ = l => l.map(([v, t]) => el('option', { value: v }, t)), fyll = (e, ...nya) => { const v = e.value; e.replaceChildren(...nya); if (v && [...e.options].some(o => o.value === v)) e.value = v; };      // byter alternativen i en lista, men behåller det som är valt
const listan = e => e.querySelector('select');      // själva listan i det som val() ger
// ett fält med rubrik ovanför och en förklaring under
const falt = (rubrik, id, ...barn) => { const hjalp = barn.at(-1) && barn.at(-1).hjalp; return el('div', { class: 'falt' }, id ? el('label', { htmlFor: id }, rubrik) : el('b', {}, rubrik), el('div', { class: 'kontroll' }, ...(hjalp ? barn.slice(0, -1) : barn)), hjalp && el('small', {}, hjalp)); };
// ett nummer med − och + bredvid. steg = hur mycket ett tryck ändrar
function stegare(id, value, { steg = 1, efter, ...egen } = {}) {
  const f = nummer(id, value, egen), andra = n => () => { const nu = +f.value || 0, nya = n > 0 ? Math.floor(nu / steg + 1) * steg : Math.ceil(nu / steg - 1) * steg; f.value = Math.max(+(egen.min ?? 0), Math.min(+(egen.max ?? 1e9), nu === +(egen.min ?? 0) && n > 0 && steg > 1 ? steg : nya)); f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); };
  return el('span', { class: 'stegare' }, knapp('', andra(-1), { ikon: 'minus', stil: 'tom', titel: 'Mindre' }), f, efter && el('i', {}, efter), knapp('', andra(1), { ikon: 'plus', stil: 'tom', titel: 'Mer' }));
}
// en strömbrytare
const brytare = (id, text, checked, onchange, egen = {}) => el('label', { class: 'brytare' }, el('input', { type: 'checkbox', id, checked, onchange, ...egen }), el('i'), el('span', {}, text));
// några få val bredvid varandra, där ett är valt. varde() och satt(v)
function segment(id, lista, vald, onchange = () => {}) {
  const e = el('div', { class: 'segment', role: 'radiogroup', id }, lista.map(([v, t, ikon]) => el('label', {}, el('input', { type: 'radio', name: id, id: id + '-' + v, value: v, checked: v === vald, onchange: () => onchange(v) }), el('span', {}, ikon && ik(ikon), t))));
  return { el: e, varde: () => (e.querySelector('input:checked') || {}).value, satt(v) { const f = e.querySelector(`input[value="${v}"]`); if (f) f.checked = true; } };
}
// små knappar som slår av och på eller väljer något
const chip = (text, onclick, { pa = false, ikon, antal, ...egen } = {}) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!pa), onclick, ...egen }, ikon && (ikon instanceof Node ? ikon : ik(ikon)), el('span', {}, text), antal !== undefined && el('em', {}, String(antal)));
// ett kort på sidan: rubrik, knappar till höger och innehåll
const panel = (titel, { ikon, hoger, klass = '', id } = {}, ...barn) => el('section', { class: ('kort ' + klass).trim(), id }, titel && el('header', {}, ikon && ik(ikon), el('h3', {}, titel), hoger && el('div', { class: 'hoger' }, hoger)), ...barn);
const tomt = (ikon, rubrik, text, ...barn) => el('div', { class: 'tomt' }, ik(IKON[ikon] ? ikon : 'info'), el('b', {}, rubrik), text && el('p', {}, text), ...barn);
const marke = (text, klass = '', ikon) => el('span', { class: ('marke ' + klass).trim() }, ikon && ik(ikon), text);
const gra = (...t) => el('p', { class: 'gra' }, ...t);
// Byter innehållet bara när det har ändrats, så att det man håller på att trycka på ligger still
function byt(plats, ...nya) { const l = nya.flat().filter(x => x != null && x !== false), s = l.map(x => x instanceof Node ? x.outerHTML : String(x)).join('\u0001'); if (plats.sagt === s) return; plats.sagt = s; plats.replaceChildren(...l); }

// ---------------- den lilla rutan längst ner som säger hur det gick ----------------
let svarklocka = 0;
function status(text, fel, angra) {
  const r = $('svarruta'), hem = document.querySelector('dialog[open]:last-of-type') || document.body; if (r.parentNode !== hem) hem.append(r);
  clearTimeout(svarklocka); $('svar').textContent = text; $('svar').className = fel ? 'rod' : ''; $('svarikon').replaceChildren(ik(fel ? 'varning' : 'klart')); r.className = 'visas' + (fel ? ' fel' : '');
  $('svarknapp').replaceChildren(...(angra ? [knapp('Ångra', async () => { r.className = ''; await angra(); }, { stil: 'liten', ikon: 'angra' })] : [])); svarklocka = setTimeout(() => { r.className = ''; }, fel || angra ? 9000 : 4500);
}

// ---------------- rutor ovanpå sidan ----------------
// rutan = den som är öppen och ska ritas om när läget hämtas: { el, rita, nr?, register? }. Fler kan ligga ovanpå varandra (en fråga över en ruta).
let rutan = null;
function oppna({ titel, ikon, klass = '', nr, register: vill, stangd = () => {} }, bygg) {
  const forra = rutan, rubrik = el('h2', { tabIndex: -1, autofocus: true }, titel), bak = el('span'), kropp = el('div', { class: 'ruta-kropp' }), fot = el('div', { class: 'ruta-fot', hidden: true });
  const d = el('dialog', { class: 'ruta ' + klass, 'aria-label': titel }, el('header', {}, bak, ikon && ik(ikon), rubrik, knapp('', () => d.close(), { ikon: 'x', stil: 'tom', titel: 'Stäng' })), kropp, fot);
  const denna = { el: d, nr, register: vill, rubrik, kropp, fot, bak, stang: () => d.open && d.close(), rita() {} };
  // släpps knappen utanför rutan utan att ha börjat där (till exempel när man markerar text) ska den inte stängas
  let ner = null; d.addEventListener('pointerdown', e => { ner = e.target; }); d.addEventListener('click', e => { if (e.target === d && ner === d) d.close(); });
  d.addEventListener('close', () => { if (d.contains($('svarruta'))) document.body.append($('svarruta')); rutan = forra && forra.el.open ? forra : null; d.remove(); if (!document.querySelector('dialog[open]')) document.body.classList.remove('ruta-uppe'); stangd(); });
  document.body.append(d); rutan = denna; bygg(denna); document.body.classList.add('ruta-uppe'); d.showModal(); return denna;
}
const stangRutor = () => { for (const d of [...document.querySelectorAll('dialog[open]')].reverse()) d.close(); };
// Frågar innan något händer. Ger true om Melvin trycker på ja. Knappen säger vad som händer, inte bara Ja
function saker({ titel, text, knapp: ja = 'Ja', farlig = true, mer }) {
  return new Promise(klar => { let svar = false; const forra = rutan;
    const r = oppna({ titel, klass: 'fraga', stangd: () => klar(svar) }, r => { r.kropp.append(el('p', {}, text), ...(mer ? [mer] : [])); r.fot.hidden = false; const nej = knapp('Avbryt', () => r.stang(), { stil: 'mjuk' }); r.fot.append(nej, knapp(ja, () => { svar = true; r.stang(); }, { stil: farlig ? 'rod' : 'prim' })); });
    if (forra) { rutan = forra; r.el.addEventListener('close', () => { rutan = forra.el.open ? forra : null; }); } r.fot.firstChild.focus(); });
}
// en liten meny med val, vid sidan av en knapp
const meny = (titel, rader) => oppna({ titel, klass: 'meny' }, r => r.kropp.append(...rader.filter(Boolean).map(([text, ikon, fn, stil]) => el('button', { type: 'button', class: 'menyrad ' + (stil || ''), onclick: () => { r.stang(); fn(); } }, ik(ikon), el('span', {}, text)))));

// ---------------- världsval ----------------
// Knapparna för att välja värld, med hur många riktiga spelare som är där. Syns bara när det finns fler än en att välja på.
function varldsval({ vald = nuV, valj = valjVarld, lista = varldarna, text = 'Värld', antal = v => v.spelare } = {}) {
  const rad = el('div', { class: 'varldar chips', role: 'group', 'aria-label': text, hidden: true }); let knappar = {}, sedd = null;
  return { el: rad, rita() {
    const l = lista(); rad.hidden = l.length < 2; if (Object.keys(knappar).join() !== l.map(v => v.id).join()) { knappar = Object.fromEntries(l.map(v => [v.id, chip(v.namn, () => valj(v.id), { antal: '', title: W[v.id] ? W[v.id].namn : v.namn })])); rad.replaceChildren(...Object.values(knappar)); }
    for (const v of l) { const k = knappar[v.id], n = antal(v), e = k.querySelector('em'), t = n === undefined || n === null ? '' : String(n); if (e.textContent !== t) e.textContent = t; e.hidden = !t; k.classList.toggle('lever', +n > 0); k.setAttribute('aria-pressed', String(v.id === vald())); }
    // på telefon går raden att dra i sidled: den som är vald ska synas
    const v = knappar[vald()]; if (v && sedd !== vald() && rad.clientWidth) { sedd = vald(); rad.scrollLeft = v.offsetLeft - rad.offsetLeft - (rad.clientWidth - v.offsetWidth) / 2; }
  } };
}

// ---------------- listor ----------------
// En lista där raderna behålls när inget har ändrats. rad(d) ger ett element, nyckel(d) vad raden heter. grupp(d) = rubriken som raden står under
function lista(rad, { nyckel = (d, i) => i, tom, klass = '', grupp } = {}) {
  const rader = new Map(), ut = el('div', { class: ('lista ' + klass).trim() });
  return { el: ut, rita(data) {
    const finns = new Set(), ordning = []; let forra = null;
    const plats = (n, gor, s) => { finns.add(n); let r = rader.get(n); if (!r || r.sagt !== s) { r = { sagt: s, el: gor() }; rader.set(n, r); } ordning.push(r.el); };
    data.forEach((d, i) => { if (grupp) { const g = grupp(d); if (g !== forra) { forra = g; plats('grupp' + g, () => el('h4', {}, g), g); } } const e = rad(d, i); plats(nyckel(d, i), () => e, e.outerHTML); });
    if (!data.length && tom) plats('tom', () => tom instanceof Node ? tom : gra(tom), 'tom');
    for (const n of [...rader.keys()]) if (!finns.has(n)) rader.delete(n);
    ordning.forEach((e, i) => { if (ut.children[i] !== e) ut.insertBefore(e, ut.children[i] || null); }); while (ut.children.length > ordning.length) ut.lastChild.remove();
  } };
}
// kol: [rubrik, d => text | element, { tal, sort: d => värde, klass }]. Rader och celler behålls när inget har ändrats. På en telefon blir raderna kort (stil.css): den första
// spalten är rubriken, och de andra står med sitt namn. sort = [spalt, 1 | -1] från början. bild = d => en bild först på raden, tryck = d => vad som händer när man trycker på den
function tabell(kol, { nyckel = (d, i) => i, tom = 'Inget här.', klass, sort = null, sida = 50, sorterat } = {}) {
  const rader = new Map(), kropp = el('tbody'), tomrad = tom instanceof Node ? tom : gra(tom); let data = [], ordning = sort, visas = sida;
  const huvud = el('tr', {}, kol.map(([t, , o = {}], i) => el('th', { class: [o.tal && 'tal', o.klass].filter(Boolean).join(' '), scope: 'col' }, o.sort && t ? el('button', { type: 'button', onclick: () => { ordning = ordning && ordning[0] === i ? [i, -ordning[1]] : [i, o.tal ? -1 : 1]; rita(data); if (sorterat) sorterat(); } }, t, ik('upp')) : t)));
  const tab = el('table', {}, el('thead', {}, huvud), kropp), fler = knapp('Visa fler', () => { visas += 200; rita(data); }, { stil: 'mjuk' }), ram = el('div', { class: 'rull' }, tab);
  function rita(nya) {
    data = nya; let l = nya;
    if (ordning) { const [i, h] = ordning, f = kol[i][2].sort; l = [...nya].sort((a, b) => { const x = f(a), y = f(b); return h * (typeof x === 'string' ? x.localeCompare(y, 'sv') : (x || 0) - (y || 0)); }); [...huvud.children].forEach((th, j) => { const s = j === i ? (h > 0 ? 'ascending' : 'descending') : null; s ? th.setAttribute('aria-sort', s) : th.removeAttribute('aria-sort'); }); }
    const alla = l.length, finns = new Set(); l = l.slice(0, visas); fler.hidden = alla <= visas; fler.lastChild.textContent = `Visa fler (${tal(alla - l.length)} till)`;
    l.forEach((d, i) => {
      const n = nyckel(d, i); finns.add(n); let r = rader.get(n);
      if (!r) { r = { celler: [], sagt: [], el: el('tr') }; kol.forEach(([t, , o = {}]) => { const td = el('td', { class: [o.tal && 'tal', o.klass].filter(Boolean).join(' '), 'data-l': t }); r.celler.push(td); r.el.append(td); }); rader.set(n, r); }
      if (klass) r.el.className = klass(d) || '';
      kol.forEach(([, fn], j) => { const v = fn(d, i), s = v instanceof Node ? v.outerHTML : String(v ?? ''); if (s !== r.sagt[j]) { r.sagt[j] = s; r.celler[j].replaceChildren(v ?? ''); } });
      if (kropp.children[i] !== r.el) kropp.insertBefore(r.el, kropp.children[i] || null);
    });
    for (const [n, r] of rader) if (!finns.has(n)) { r.el.remove(); rader.delete(n); }
    ram.hidden = !l.length; tomrad.hidden = l.length > 0;
  }
  return { el: el('div', { class: 'tabell' }, ram, tomrad, fler), rita, sortera(i, h) { ordning = [i, h]; rita(data); }, get ordning() { return ordning; } };
}
// uppgifter: rubrik och värde bredvid varandra. rader: { rubrik: text | element }. Tomma rader hoppas över
function uppgifter() {
  const t = el('dl', { class: 'uppg' }); return { el: t, rita(rader) { byt(t, Object.entries(rader).filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== false).map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))); } };
}
// en fisk på en rad: bilden, namnet, vikten och värdet, och knappar till höger
const fiskrad = (f, ...hoger) => el('div', { class: 'fiskrad' }, bild(f[0]), el('div', { class: 'vad' }, el('b', {}, f[7] ? bossen(f[7], f[8]) : fisknamn(f)), el('small', {}, `${vikt(f[4])} · ${kr(f[5])}`)), ...hoger);
// spelarens båt i en ruta, med en grön prick när hen är inne
const avatar = (bat, inne, klass = '') => el('span', { class: ('avatar ' + (inne ? 'inne ' : '') + klass).trim() }, bild(bat || 'traeka'));
// en mätare
const matare = (n, klass = '') => el('span', { class: ('matare ' + klass).trim() }, el('i', { style: `width:${Math.round(n * 1000) / 10}%` }));
