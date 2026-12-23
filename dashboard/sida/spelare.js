// ---------------- listan över alla spelare ----------------
let spelarfilter = '', spelarsok = '', spelarvarld = '', soktid = 0;
const FILTER = [['', 'Alla', () => true], ['inne', 'Inne nu', d => d.s, 'spelare'], ['idag', 'I dag', d => d.s || dagen(d.senast) === 'I dag', 'klocka'], ['stjarna', 'Stjärnmärkta', d => stjarnor.has(d.nr), 'stjarna'], ['event', 'Har event', d => d.event && d.event.length, 'event'], ['ant', 'Anteckning', d => d.anteckning, 'penna'], ['vantar', 'Har gåvor som väntar', d => d.vantar, 'gava'], ['aldre', 'Äldre version', d => !senaste(d), 'telefon']];
VYER.spelare = ut => {
  const under = el('p', { class: 'under' }), falt_ = el('input', { type: 'search', id: 'sok', value: spelarsok, placeholder: 'Namn, nr eller anteckning', 'aria-label': 'Sök spelare', maxLength: 40, autocomplete: 'off', oninput: () => { spelarsok = falt_.value.trim(); leta(); rita_(); } });
  // Listan har de 200 som var inne senast. Finns det fler söker servern bland alla
  const leta = () => { clearTimeout(soktid); const nytt = register && register.alla > allaSpelare.length ? spelarsok : ''; if (nytt !== sok) soktid = setTimeout(() => { sok = nytt; uppdatera(); }, 350); };
  const mal = d => d.nr || 'g' + d.id, valjer = () => ut.classList.contains('valjer'), nummer_ = () => [...valSpelare].filter(n => typeof n === 'number');
  const kryss = d => d.nr ? el('input', { type: 'checkbox', class: 'kryss', 'aria-label': 'Välj ' + (d.namn || 'nr ' + d.nr), checked: valSpelare.has(d.nr), 'data-pa': String(valSpelare.has(d.nr)), onchange: e => { e.target.checked ? valSpelare.add(d.nr) : valSpelare.delete(d.nr); rita_(); } }) : '';
  const kol = [
    ['', kryss, { klass: 'kryssen' }],
    ['Namn', d => el('a', { class: 'vem', href: spellank(d) }, avatar(d.bat, d.s), el('span', { class: 'vad' }, el('b', {}, d.namn || 'Utan namn', stjarnor.has(d.nr) && ik('stjarna', 'guld'), d.dold && ik('dolj'), d.stangd > Date.now() && ik('franko')), el('small', {}, el('span', { class: d.s ? 'gron' : '' }, d.s ? d.lage : d.stangd > Date.now() ? 'Bortkopplad' : sedan(d.senast)), flera() && ` · ${W[dV(d)].namn}`), el('small', { class: 'sorterad' }, extra(d)))), { sort: d => d.namn || '', klass: 'namnet' }],
    ['Level', d => d.level ?? '', { tal: 1, sort: d => d.level, klass: 'level' }], ['Pengar', d => d.pengar == null ? '' : kr(d.pengar), { tal: 1, sort: d => d.pengar, klass: 'pengar' }],
    ['Nr', d => d.nr || '–', { tal: 1, sort: d => d.nr, klass: 'mer3' }], ['Läge', d => d.lage, { sort: d => (d.s ? 0 : 1) + d.lage, klass: 'mer3' }], ['Värld', d => W[dV(d)].namn, { sort: d => VARLDSID.indexOf(dV(d)), klass: 'mer3 varld' }],
    ['Båt', d => namnet('bat', d.bat), { sort: d => BATNR.indexOf(d.bat), klass: 'mer3' }], ['Område', d => omrade(d.x, d.y, dV(d)), { sort: d => omrade(d.x, d.y, dV(d)), klass: 'mer1' }],
    ['Speltid', d => d.tid == null ? '' : lang(d.tid), { tal: 1, sort: d => d.tid, klass: 'mer1' }], ['Fiskar', d => d.fiskar == null ? '' : tal(d.allaFiskar ?? d.fiskar), { tal: 1, sort: d => d.allaFiskar ?? d.fiskar, klass: 'mer1' }], ['Arter', d => d.allaArter ?? d.arter ?? '', { tal: 1, sort: d => d.allaArter ?? d.arter, klass: 'mer2' }],
    ['Event', d => d.event && d.event.length || '', { tal: 1, sort: d => d.event ? d.event.length : 0, klass: 'mer3' }], ['Version', versionen, { sort: d => senaste(d) ? 1e9 : d.version ? d.version.nr : -1, klass: 'mer2' }], ['Senast inne', d => d.s ? 'Nu' : nar(d.senast), { sort: d => d.s ? 9e15 : d.senast, klass: 'mer2' }], ['Anteckning', d => (d.anteckning || '').slice(0, 60), { sort: d => d.anteckning || '', klass: 'mer3 ant' }],
    ['', d => d.nr ? knapp('', () => ge(d.nr), { ikon: 'gava', stil: 'mjuk', titel: 'Ge till ' + (d.namn || 'nr ' + d.nr) }) : '', { klass: 'dragen' }],
  ], IX = t => kol.findIndex(k => k[0] === t), forval = minne.las('spelarordning', ['Senast inne', -1]);
  // på en telefon syns bara namn, level och pengar: då står det som listan är sorterad efter under namnet
  const extra = d => { const [i] = t ? t.ordning : [IX(forval[0])], [namn, fn, o] = kol[i]; if (['Namn', 'Level', 'Pengar', 'Senast inne', 'Läge', 'Värld'].includes(namn)) return ''; const v = fn(d); return v === '' ? '' : `${namn}: ${v}`; };
  let t = null; t = tabell(kol, { nyckel: mal, klass: d => [d.s && 'inne', valSpelare.has(d.nr) && 'vald'].filter(Boolean).join(' '), tom: tomt('sok', 'Inga spelare hittades', 'Prova att skriva något annat, eller välj Alla.'), sort: [Math.max(1, IX(forval[0])), forval[1]], sorterat: () => rita_() });
  // hela raden går att trycka på
  t.el.addEventListener('click', e => { const tr = e.target.closest('tbody tr'); if (!tr) return; if (valjer() && !e.target.closest('input')) { e.preventDefault(); const c = tr.querySelector('.kryss'); if (c) c.click(); return; } if (!e.target.closest('a,button,input')) { const a = tr.querySelector('a.vem'); if (a) location.hash = a.hash; } });
  const SORT = [['Senast inne', -1, 'Senast inne'], ['Namn', 1, 'Namn'], ['Level', -1, 'Högst level'], ['Pengar', -1, 'Mest pengar'], ['Speltid', -1, 'Längst speltid'], ['Fiskar', -1, 'Flest fiskar'], ['Arter', -1, 'Flest arter'], ['Nr', -1, 'Nyast nr'], ['Läge', 1, 'Läge'], ['Värld', 1, 'Värld'], ['Båt', -1, 'Bäst båt'], ['Område', 1, 'Område'], ['Event', -1, 'Flest event'], ['Version', -1, 'Version'], ['Anteckning', -1, 'Anteckning']];
  const sortval = val('sSort', SORT.map(([k, , n]) => [k, n]), { 'aria-label': 'Sortera', onchange: e => { const [k, h] = SORT.find(s => s[0] === e.target.value); t.sortera(IX(k), h); } }), delar = FILTER.map(([id, text, , ikon]) => chip(text, () => { spelarfilter = spelarfilter === id ? '' : id; rita_(); }, { ikon, antal: '' }));
  const vv = varldsval({ vald: () => spelarvarld, valj: v => { spelarvarld = v; rita_(); }, lista: () => flera() ? [{ id: '', namn: 'Alla världar' }, ...varldarna()] : [] });
  const flerK = knapp('Välj flera', () => { ut.classList.toggle('valjer'); if (!valjer()) valSpelare.clear(); rita_(); }, { ikon: 'bock', stil: 'mjuk' });
  const antal = el('b'), rad = el('div', { class: 'valrad2', hidden: true }, antal, el('div', { class: 'knappar' }, knapp('Alla som är inne', () => { for (const s of lage.spelare) if (s.nr) valSpelare.add(s.nr); rita_(); }, { stil: 'mjuk', ikon: 'spelare' }), knapp('Alla i listan', () => { for (const d of visade) if (d.nr) valSpelare.add(d.nr); rita_(); }, { stil: 'mjuk' }), knapp('Event', () => nagra() && ge(nummer_(), 'event'), { stil: 'mjuk', ikon: 'event' }), knapp('Ge något', () => nagra() && ge(nummer_()), { stil: 'prim', ikon: 'gava' }), knapp('', () => { valSpelare.clear(); ut.classList.remove('valjer'); rita_(); }, { ikon: 'x', stil: 'tom', titel: 'Klar' }))), nagra = () => valSpelare.size > 0 || (status('Välj minst en spelare i listan först.', true), false);
  const dolda = el('div'), stangda = el('div'); let visade = [], forra = '';
  ut.append(sidhuvud('Spelare', { under, hoger: [flerK] }), el('div', { class: 'sokrad' }, el('span', { class: 'sokfalt' }, ik('sok'), falt_), sortval), el('div', { class: 'chips rulla' }, delar), vv.el, el('div', { class: 'kort tat spelarlista' }, t.el), rad, stangda, dolda); listan(sortval).value = forval[0];
  function rita_() {
    if (!register) return; const s = spelarsok.toLowerCase();
    const utan = lage.spelare.filter(s => !s.nr).map(s => ({ ...s, s, inne: 0, lage: syssla(s) })), alla = [...utan, ...(sok ? register.rader : allaSpelare).map(d => { const s = inneNu(d.nr); return { ...d, ...(s && { namn: s.namn || d.namn, level: s.level, bat: s.bat, varld: s.varld, x: s.x, y: s.y }), s, lage: lageText(d, s) }; })];
    const i = alla.filter(d => (!s || String(d.nr) === s || `${d.namn || ''}\n${d.anteckning || ''}`.toLowerCase().includes(s)) && (!spelarvarld || dV(d) === spelarvarld));
    FILTER.forEach(([id, , fn], j) => { const n = i.filter(fn).length, e = delar[j].querySelector('em'); e.textContent = tal(n); delar[j].hidden = !n && !!id && id !== spelarfilter; delar[j].setAttribute('aria-pressed', String(id === spelarfilter)); });
    visade = i.filter(FILTER.find(f => f[0] === spelarfilter)[2]); t.rita(visade); vv.rita(); ut.classList.toggle('flera', flera());
    const [k, h] = t.ordning; minne.satt('spelarordning', [kol[k][0], h]); if (listan(sortval).value !== kol[k][0]) listan(sortval).value = kol[k][0];
    under.textContent = `${lage.spelare.length} inne nu · ${register.idag} i dag · ${register.vecka} de senaste 7 dagarna · ${register.alla} i registret.` + (register.alla > allaSpelare.length ? ` Listan visar de ${allaSpelare.length} som var inne senast. Sök för att hitta andra.` : '');
    rad.hidden = !valSpelare.size && !valjer(); antal.textContent = valSpelare.size === 1 ? '1 vald' : valSpelare.size + ' valda'; flerK.lastChild.textContent = valjer() ? 'Klar' : 'Välj flera'; flerK.classList.toggle('pa', valjer());
    // någon ny kom in eller gick: hämta listan igen
    const nu = lage.spelare.map(s => s.nr).sort().join(); if (forra && nu !== forra) hamtat.register = 0; forra = nu || '-';
    const poster = (plats, rubrik, text, L) => { const s = JSON.stringify(L.map(x => x[0])); if (plats.dataset.s === s) return; plats.dataset.s = s; plats.replaceChildren(...(L.length ? [panel(rubrik, { ikon: plats === dolda ? 'dolj' : 'franko' }, gra(text), ...L.map(([t, b]) => el('div', { class: 'sakrad' }, el('span', { class: 'vad' }, el('b', {}, t)), b)))] : [])); };
    poster(dolda, 'Dolda namn', 'Alla som heter så här visas som Fiskare för andra.', lage.dolda.map(n => [n, gorknapp('Visa igen', { gor: 'visa', namn: n }, n + ' visas igen.', null, { stil: 'mjuk liten', ikon: 'visa' })]));
    poster(stangda, 'Bortkopplade nätverk', 'Spelare med en äldre version av spelet, och alla andra på samma wifi.', lage.stangda.map(x => [(x.namn || 'Utan namn') + ', till ' + nar(x.till), gorknapp('Släpp in', { gor: 'slapp', id: x.id }, (x.namn || 'Spelaren') + ' får komma in igen.', null, { stil: 'mjuk liten', ikon: 'in' })]));
  }
  return { rita: rita_ };
};

// en spelare med en äldre version av spelet, som inte berättar så mycket
VYER.gammal = (ut, id) => {
  const u = uppgifter(), huvud = sidhuvud('', { tillbaka: ['#spelare', 'Alla spelare'] }), rubrik = huvud.querySelector('h1'), dolj = el('span'), tid = val('oTid', [[60, '1 timme'], [1440, '1 dygn']]), borta = tomt('ut', 'Spelaren är inte inne längre', ''), allt = el('div', {}, panel(null, {}, u.el, gra('Spelaren har en äldre version av spelet. När hen laddar om spelet hamnar hen i registret, och då går det att göra mer.')),
    panel('Hantera', { ikon: 'installningar' }, falt('Namnet för andra', null, dolj), falt('Koppla bort', 'oTid', tid, gorknapp('Koppla bort', () => ({ gor: 'stang', id, minuter: +listan(tid).value }), 'Spelaren är bortkopplad.', null, { stil: 'fara', ikon: 'franko' }), { hjalp: 'Gäller alla på samma wifi.' })));
  ut.append(huvud, borta, allt); let sagt = '';
  return { rita() {
    const s = lage.spelare.find(s => s.id === id); allt.hidden = !s; borta.hidden = !!s; if (!s) return; if (s.nr) { location.hash = 'spelare-' + s.nr; return; }
    rubrik.textContent = s.namn || 'Utan namn'; u.rita({ Läge: `Inne i ${lang(s.inne)}. ${syssla(s)}`, Namn: s.namn + (s.dold ? ' (visas som Fiskare för andra)' : ''), Level: String(s.level), Båt: namnet('bat', s.bat), Plats: omrade(s.x, s.y, dV(s)) });
    if (sagt !== s.dold + s.namn) { sagt = s.dold + s.namn; dolj.replaceChildren(!s.namn || s.namn === 'Fiskare' ? 'Fiskare' : s.dold ? gorknapp('Visa namnet', { gor: 'visa', namn: s.namn }, 'Namnet visas igen.', null, { stil: 'mjuk', ikon: 'visa' }) : gorknapp('Dölj namnet', { gor: 'dolj', namn: s.namn }, 'Namnet är dolt.', null, { stil: 'mjuk', ikon: 'dolj' })); }
  } };
};
