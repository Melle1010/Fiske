// ---------------- vilken sida som visas ----------------
// Adressen: #spelare-4-fiskar är fliken Fiskar hos spelare nr 4. Ger [sidan, id, flik]
function vag() {
  const [typ, ...r] = location.hash.slice(1).split('-'); if (!Object.hasOwn(VYER, typ) || typ === 'spelaren') return ['oversikt', '', ''];
  return typ === 'spelare' && /^\d+$/.test(r[0]) ? ['spelaren', r[0], r[1] || ''] : [typ === 'platser' ? 'karta' : typ, r.join('-'), ''];
}
const SIDOR = [['oversikt', 'Översikt', 'hem'], ['spelare', 'Spelare', 'spelare'], ['event', 'Event', 'event'], ['karta', 'Karta', 'karta'], ['konton', 'Inloggningar', 'nyckel'], ['bottar', 'Bottar', 'bott'], ['statistik', 'Statistik', 'statistik'], ['logg', 'Logg', 'logg']], HEMMA = { spelaren: 'spelare', gammal: 'spelare', bott: 'bottar', nybott: 'bottar' };
let vy = null, vyNamn = '', vyVarld = '', vyVarldar = '', utkast = null, valtSjalv = false;
// Sidorna som handlar om en enda värld. En spelares sida visar världen hen är i, och en bott står i sin (#bott-afrika-bottaf4). På de andra gäller den som är vald,
// och har Melvin inte valt själv visar översikten och kartan den där flest spelar just nu.
const EN_VARLD = ['oversikt', 'karta', 'bottar', 'bott', 'nybott', 'spelaren'];
function sidansVarld(typ, id) {
  if (!lage.varldar) return 'norden'; let v = valdVarld;
  if (typ === 'bott') v = id.split('-').slice(0, -1)[0] || 'norden'; else if (typ === 'spelaren') v = dV([inneNu(+id), detaljer.get(+id), register && register.rader.find(d => d.nr === +id)].find(Boolean) || {});
  else if (!valtSjalv && ['oversikt', 'karta'].includes(typ) && !vyNamn) { const flest = [...lage.varldar].sort((a, b) => b.spelare - a.spelare)[0]; if (flest.spelare && !(lage.varldar.find(x => x.id === v) || {}).spelare) v = flest.id; }
  return lage.varldar.some(x => x.id === v) ? v : 'norden';
}
function visa(om) {
  const [typ, id, flik] = vag(), n = typ + '-' + id; if (!lage) return; if (n !== vyNamn && vyNamn && vyNamn !== 'vantar') stangRutor();
  const nytt = n !== vyNamn, enVarld = EN_VARLD.includes(typ); if (nytt) { vyNamn = ''; valBottar.clear(); } const v = valdVarld = sidansVarld(typ, id), finns = varldarna().map(v => v.id).join(); $('vy').inert = byterVarld() && !nytt;
  // en värld har kommit till, eller spelaren har åkt till en annan: det man höll på att skriva finns kvar
  if (!nytt && !om) { if (enVarld && vyVarld !== nuV() || vyVarldar !== finns) { om = true; utkast = ifyllt(); } else { if (vy.flik && vyFlik !== flik) { vyFlik = flik; vy.flik(flik); } return; } }
  menyn(typ); if (enVarld && v !== nuV()) { if (nytt) { aktivLogg = null; $('vy').inert = false; $('vy').replaceChildren(skelett()); vy = { rita() {} }; vyNamn = 'vantar'; } return; }      // rätt värld är inte hämtad än
  if (vyVarld !== nuV()) valBottar.clear(); vyNamn = n; vyFlik = flik; vyVarld = nuV(); vyVarldar = finns; aktivLogg = null; const ut = el('div', { class: 'sida vy-' + typ }); $('vy').replaceChildren(ut); vy = VYER[typ](ut, id || null, flik); vy.rita();
}
let vyFlik = ''; const skelett = () => el('div', { class: 'skelett' }, el('i'), el('i'), el('i'));
function menyn(typ) {
  const nu = HEMMA[typ] || typ; for (const a of document.querySelectorAll('#meny a,#flikar a')) a.hash === '#' + nu ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  const mer = $('flikar').lastChild; ['konton', 'bottar', 'statistik', 'logg'].includes(nu) ? mer.setAttribute('aria-current', 'page') : mer.removeAttribute('aria-current');
  document.title = `${(SIDOR.find(s => s[0] === nu) || ['', 'Översikt'])[1]} – Fiske`;
}
function rita() {
  visa(); if (!vy) return; vy.rita(); if (utkast) { const u = utkast; utkast = null; fyllI(u); vy.rita(); } if (rutan) rutan.rita();
  const antal = { spelare: lage.spelare.length, event: lage.event.filter(e => e.start <= lage.nu).length + (lage.framme || []).filter(b => !b.nr).length }; for (const e of document.querySelectorAll('[data-antal]')) { const n = antal[e.dataset.antal]; e.hidden = !n; if (e.textContent !== String(n)) e.textContent = n; }
  $('version').textContent = lage.app ? 'Version ' + (lage.app.nr || lage.app.v) : 'Version okänd'; $('version').title = apptext(); klockrad();
}
// klockan och regnet i spelet, i menyn och högst upp på telefonen
function klockrad() {
  if (!lage) return; const h = DYGN.tid, d = dygnet(h), [regnar, min] = regnlaget(), t = `${klockslag(h)} ${d}`, r = regnar ? 'Regnar' + (min < 1440 ? ` ${Math.ceil(min)} min till` : '') : `Regn om ${Math.ceil(min)} min`;
  for (const e of document.querySelectorAll('.klockan')) { if (e.dataset.d !== d) { e.dataset.d = d; e.firstChild.replaceChildren(ik({ natt: 'mane', dag: 'sol' }[d] || d)); } e.children[1].textContent = t; e.lastChild.textContent = r; e.title = dygntext(); e.classList.toggle('regnar', regnar); }
}
// Lägger tillbaka det som var ifyllt. Listorna bestämmer vad som finns i de andra fälten, så de går först, och fälten får veta det precis som när Melvin väljer själv.
// Finns valet inte längre får listan vara som den är
function fyllI(u) {
  const satt = (id, v, vet) => { const e = $(id); if (!e) return; if (e.type === 'checkbox' || e.type === 'radio') e.checked = v; else if (e.tagName !== 'SELECT') e.value = v; else if ([...e.options].some(o => o.value === v)) e.value = v; else return; if (vet && !(e.type === 'radio' && !v)) for (const h of ['input', 'change']) e.dispatchEvent(new Event(h, { bubbles: true })); };
  const forst = id => { const e = $(id); return e && (e.tagName === 'SELECT' || e.type === 'radio') ? 0 : 1; }, alla = Object.entries(u).sort((a, b) => forst(a[0]) - forst(b[0])); for (const [id, v] of alla) satt(id, v, true); for (const [id, v] of alla) satt(id, v);
}
addEventListener('hashchange', () => { const [typ, id] = vag(), samma = typ + '-' + id === vyNamn; if (!samma) for (const k in skrivet) delete skrivet[k]; visa(); if (!samma) scrollTo(0, 0); if (behov() || byterVarld()) uppdatera(); });
let bredd = innerWidth; addEventListener('resize', () => { if (innerWidth !== bredd) { bredd = innerWidth; if (vy && lage) vy.rita(); } });
const skrivet = {}, ifyllt = () => Object.fromEntries(Object.keys(skrivet).map($).filter(Boolean).map(e => [e.id, e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value]));      // det man håller på att skriva, så att det finns kvar om sidan byggs om
$('vy').addEventListener('input', e => { if (e.target.id) skrivet[e.target.id] = 1; });

// ---------------- sökrutan: hitta en sida, en spelare, en bott eller något att göra ----------------
function sokruta() {
  if (document.querySelector('.palett')) return; let val_ = 0, traff = [];
  oppna({ titel: 'Sök', klass: 'palett', register: true }, r => {
    const f = el('input', { type: 'search', id: 'palett', placeholder: 'Sök spelare, sida, bott eller något att göra', 'aria-label': 'Sök', autocomplete: 'off', spellcheck: false, role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'traffar' }), ut = el('div', { class: 'traffar', id: 'traffar', role: 'listbox' });
    const ga = h => () => { location.hash = h; }, GOR = [['Ge något till en spelare', 'gava', () => valjSpelare('Vem ska få något?', nr => ge(nr)), 'gåva pengar skicka'], ['Ge pengar', 'pengar', () => valjSpelare('Vem ska få pengar?', nr => ge(nr, 'pengar')), 'kronor'], ['Ge en fisk', 'fisk', () => valjSpelare('Vem ska få en fisk?', nr => ge(nr, 'fisk')), ''], ['Lägg ut en haj', 'haj', () => valjSpelare('Vem ska få en haj?', nr => ge(nr, 'haj')), 'vit mörk guldhaj'], ['Lägg ut en sagofisk', 'sagofisk', () => valjSpelare('Vem ska få en sagofisk?', nr => ge(nr, 'saga')), ''], ['Starta ett event', 'event', ga('event'), 'liveevent'], ['Starta regn', 'regn', ga('event-regn'), 'väder'], ['Släpp en boss', 'boss', ga('event-boss'), ''], ['Lägg ut en guldplats', 'diamant', ga('karta-ny'), 'diamant kustområde plats'], ['Lägg till en bott', 'bott', ga('nybott'), 'ny'], ['Nytt lösenord till en spelare', 'nyckel', ga('konton'), 'glömt inloggning konto']];
    const passar = (s, ...t) => t.some(t => String(t || '').toLowerCase().includes(s)), forst = (s, a) => String(a || '').toLowerCase().startsWith(s) ? 0 : 1;
    const rita = r.rita = () => {
      const s = f.value.trim().toLowerCase(), P = sorteradeSpelare().filter(d => !s || String(d.nr) === s || passar(s, d.namn, d.anteckning)).sort((a, b) => s ? forst(s, a.namn) - forst(s, b.namn) : 0).slice(0, s ? 8 : 5), del = (rubrik, l) => l.length ? [[rubrik], ...l] : [];
      const rader = [...del('Spelare', P.flatMap(d => [{ ikon: avatar(d.bat, d.s, 'liten'), text: d.namn || 'Utan namn', under: `Nr ${d.nr} · level ${d.level} · ${d.s ? 'inne nu' : sedan(d.senast)}`, gor: ga('spelare-' + d.nr) }, ...(s && P.length < 4 ? [{ ikon: 'gava', text: 'Ge till ' + (d.namn || 'nr ' + d.nr), gor: () => ge(d.nr) }] : [])])),
        ...del('Gör', GOR.filter(g => !s || passar(s, g[0], g[3])).slice(0, s ? 6 : 5).map(([text, ikon, gor]) => ({ ikon, text, gor }))), ...del('Sidor', SIDOR.filter(x => !s || passar(s, x[1])).map(([h, text, ikon]) => ({ ikon, text, gor: ga(h) }))),
        ...(s ? del('Event', SORTER.filter(e => passar(s, e[1], e[2])).slice(0, 5).map(e => ({ ikon: eventikon(e[0]), text: e[1], under: ENSKILDA.includes(e[0]) ? 'Ge till en spelare' : 'Starta event', gor: ENSKILDA.includes(e[0]) ? () => valjSpelare(`Vem ska få ${e[1].toLowerCase()}?`, nr => ge(nr, 'event')) : ga('event-' + e[0]) }))) : []), ...(s ? del('Bottar', lage.bottar.filter(b => passar(s, b.namn)).slice(0, 5).map(b => ({ ikon: avatar(b.bat, b.inne, 'liten'), text: b.namn, under: `Level ${b.level} · ${bottlage(b)}`, gor: () => { location.hash = bottlank(b.id); } }))) : [])];
      traff = rader.filter(x => !Array.isArray(x)); val_ = Math.min(val_, Math.max(0, traff.length - 1)); let i = 0;
      ut.replaceChildren(...(rader.length ? rader.map(x => { if (Array.isArray(x)) return el('h4', {}, x[0]); const j = i++; return el('button', { type: 'button', class: 'valrad', role: 'option', id: 'traff' + j, tabIndex: -1, 'aria-selected': String(j === val_), onclick: () => valj(j), onpointermove: () => { if (val_ !== j) { val_ = j; markera(); } } }, x.ikon instanceof Node ? x.ikon : el('span', { class: 'rund' }, ik(x.ikon)), el('span', { class: 'vad' }, el('b', {}, x.text), x.under && el('small', {}, x.under))); }) : [gra('Inget passar det du skrev.')])); f.setAttribute('aria-activedescendant', 'traff' + val_);
    }, markera = () => { [...ut.querySelectorAll('.valrad')].forEach((e, i) => { e.setAttribute('aria-selected', String(i === val_)); if (i === val_) e.scrollIntoView({ block: 'nearest' }); }); f.setAttribute('aria-activedescendant', 'traff' + val_); }, valj = j => { const x = traff[j]; if (!x) return; r.stang(); x.gor(); };
    f.addEventListener('input', () => { val_ = 0; rita(); ut.scrollTop = 0; }); f.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); val_ = (val_ + (e.key === 'ArrowDown' ? 1 : -1) + traff.length) % (traff.length || 1); markera(); } else if (e.key === 'Enter') { e.preventDefault(); valj(val_); } });
    r.rubrik.replaceWith(el('span', { class: 'sokfalt' }, ik('sok'), f)); r.kropp.append(ut); if (lage) rita(); if (!register) setTimeout(uppdatera); setTimeout(() => f.focus());
  });
}
// resten av menyn på en telefon: sidorna som inte får plats, klockan i spelet och uppdateringen
const mermeny = () => { const rad = $('lagesrad'); return oppna({ titel: 'Mer', klass: 'mermeny', stangd: () => $('sida').append(rad) }, r => r.kropp.append(...SIDOR.slice(4).map(([h, t, ikon]) => el('a', { class: 'menyrad', href: '#' + h, onclick: () => r.stang() }, ik(ikon), el('span', {}, t))), rad)); };

// ---------------- start ----------------
function start(sparat) {
  utkast = sparat && sparat.skrivet || null; const antal = { spelare: 'inne nu', event: 'pågår nu' }, menylank = ([h, t, ikon]) => el('a', { href: '#' + h }, ik(ikon), el('span', {}, t), antal[h] && el('em', { 'data-antal': h, hidden: true, title: antal[h] }));
  $('meny').replaceChildren(...SIDOR.map(menylank)); $('flikar').replaceChildren(...SIDOR.slice(0, 4).map(menylank), el('button', { type: 'button', onclick: mermeny }, ik('meny'), el('span', {}, 'Mer'))); for (const e of document.querySelectorAll('[data-ik]')) e.replaceWith(ik(e.dataset.ik));
  try { $('live').checked = localStorage.getItem('live') !== 'nej'; } catch (e) {}
  $('live').onchange = () => { try { localStorage.setItem('live', $('live').checked ? 'ja' : 'nej'); } catch (e) {} $('live').checked ? uppdatera() : clearTimeout(klocka); };
  $('igen').onclick = async () => { $('igen').disabled = true; await uppdatera(); $('igen').disabled = false; }; $('nu').onclick = async () => { hamtat = {}; await uppdatera(); };
  for (const e of document.querySelectorAll('.sokknapp')) e.onclick = sokruta;
  addEventListener('keydown', e => { const skriver = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox'; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !skriver) { e.preventDefault(); if (lage) sokruta(); } });
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(klocka) : $('live').checked && !pagar && uppdatera());
  setInterval(klockrad, 1000); menyn(vag()[0]); $('vy').replaceChildren(skelett()); uppdatera();
}
window.claude?.hot?.snapshot?.(() => ({ skrivet: ifyllt() }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
