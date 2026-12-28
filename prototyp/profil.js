// ================= PROFIL =================
// Öppnas från det lila kortet i Index. Namn, level och speltid syns bara här (Melvin 2026-12-21): inga nivåpopuper.
// Andra spelare ser namn och level när de trycker på ens båt (online.js, Melvin 2026-12-22).
// Sparas i S.profil = { namn, tid (spelade sekunder), start (första gången man spelade, ms) }.
(() => {
const S = () => window.SPEL.S;
const MAX_NAMN = 16;

// ---------- namn ----------
const ORD = ['Snabb', 'Glad', 'Lugn', 'Modig', 'Stark', 'Klok', 'Pigg', 'Stolt', 'Kvick', 'Rask', 'Lurig', 'Tyst'];
const FISK = ['Gädda', 'Abborre', 'Lax', 'Mört', 'Öring', 'Lake', 'Gös', 'Torsk', 'Makrill', 'Harr', 'Sik', 'Braxen', 'Röding'];
const ENGELSKA = [['Quick', 'Happy', 'Calm', 'Brave', 'Strong', 'Clever', 'Lively', 'Proud', 'Swift', 'Keen', 'Crafty', 'Quiet'], ['Pike', 'Perch', 'Salmon', 'Roach', 'Trout', 'Burbot', 'Zander', 'Cod', 'Bass', 'Carp', 'Tuna', 'Bream', 'Char']];
const en = lista => lista[Math.floor(Math.random() * lista.length)];
const slumpnamn = () => (SPRAK.en ? ENGELSKA : [ORD, FISK]).map(en).join('') + (10 + Math.floor(Math.random() * 990));   // t.ex. SnabbGädda482
const stada = t => [...String(t).replace(/\p{C}/gu, '').replace(/\s+/g, ' ').trim()].slice(0, MAX_NAMN).join('').trim();

// ---------- level ----------
// Räknas ut från det som redan sparas (fångade fiskar, arter, kombinationer, områden), så gamla sparade spel får rätt level direkt.
// Inget av det kan minska, så man kan aldrig gå ner i level. bonusXp = det extra från dashboarden och från eventet Snabbare nivåer (borttaget 2026-12-24), kan saknas.
// Efter ett event med mindre xp kan den vara under noll, men aldrig med mer än det som just fångades gav.
const XP_FISK = { v: 10, o: 15, s: 25, m: 50, l: 120 };   // per fångad fisk, efter hur sällsynt arten är
const XP_ART = 40, XP_KOMBO = 8, XP_OMRADE = 150;
const omraden = () => { const U = window.UPPLASNING; return U ? [U.lista.filter(o => U.upplast(o.id)).length, U.lista.length] : [1, 1]; };
// det man har gjort i världen man är i
function varldsXp() {
  let x = 0;
  for (const [id, e] of [...Object.entries(S().idx), ...Object.entries(S().saga || {})]) x += XP_ART + e.antal * (XP_FISK[window.SPEL.SP[id]?.r] || XP_FISK.v);
  return x + Object.keys(S().kombo).length * XP_KOMBO + (omraden()[0] - 1) * XP_OMRADE;
}
// och i alla världar tillsammans. Hur mycket det var i de andra skrevs ner när man åkte därifrån (resa.js)
const andraXp = () => Object.entries(S().varldsinfo || {}).reduce((n, [id, v]) => n + (id !== window.VARLD.id && v && v.xp > 0 ? v.xp : 0), 0);
const xp = () => varldsXp() + andraXp() + (Math.round(+(S().profil || {}).bonusXp) || 0);
const xpFor = l => 25 * l * (l - 1);   // xp som krävs för level l: 0, 50, 150, 300 … (första fisken ger level 2, ett klart spel ungefär level 70)
const levelVid = x => Math.floor((1 + Math.sqrt(1 + x * 4 / 25)) / 2);
function level() {
  const x = xp(), l = levelVid(x);
  return { l, del: (x - xpFor(l)) / (xpFor(l + 1) - xpFor(l)) };
}

// Titeln under namnet i profilen (och bara där): den växer med nivån. Ett klart spel i Norden ger ungefär nivå 70
const TITLAR = [[1, 'Nybörjare'], [4, 'Hobbyfiskare'], [8, 'Van fiskare'], [15, 'Skicklig fiskare'], [25, 'Storfiskare'], [40, 'Mästerfiskare'], [60, 'Fiskelegend'], [85, 'Havens mästare'], [120, 'Världsmästare'], [170, 'Tidernas fiskare']];
const titel = l => TXT(TITLAR.filter(([n]) => l >= n).pop()[1]);

// ---------- speltid ----------
// Äldre sparade spel har ingen speltid: då uppskattas den från antalet fiskar (men aldrig längre än sedan första fisken).
const SEK_PER_FISK = 20;
function starta() {
  const p = S().profil || (S().profil = {}), poster = Object.values(S().idx);
  const forst = Math.min(Date.now(), ...poster.map(e => e.forst).filter(t => t > 0));
  if (p.namn && p.tid >= 0 && p.start) return;
  if (!p.namn) p.namn = slumpnamn();
  if (!p.start) p.start = forst;
  if (!(p.tid >= 0)) p.tid = Math.round(Math.min((Date.now() - forst) / 1000, poster.reduce((a, e) => a + e.antal, 0) * SEK_PER_FISK));
  window.SPEL.spara();
}
starta();
// Räknas bara när spelet syns. Sparas tillsammans med allt annat (akvarium.js sparar var tionde sekund och när man lämnar spelet).
let forra = performance.now();
setInterval(() => {
  const nu = performance.now(), sek = Math.min(5, (nu - forra) / 1000);   // taket: telefonen kan ha sovit
  forra = nu;
  if (!document.hidden) S().profil.tid = Math.round((S().profil.tid + sek) * 10) / 10;
}, 1000);
const tidText = sek => {
  const m = Math.floor(sek / 60), h = Math.floor(m / 60);
  return m < 1 ? TXT('Under 1 min') : h ? TXT`${h.toLocaleString(SPRAK.lokal)} tim ${m % 60} min` : `${m} min`;
};

// ---------- profilen ----------
function visa() {
  const { esc } = window.SPEL, p = S().profil, { l, del } = level(), [oppna, alla] = omraden();
  const procent = Math.floor(del * 100);
  const ruta = (titel, varde) => `<div><small>${titel}</small><b>${esc(varde)}</b></div>`;
  const el = document.createElement('div');
  el.className = 'skym';
  el.innerHTML = `<div class="blad profil" role="dialog" aria-label="${TXT('Profil')}">
    <button class="rund stang" aria-label="${TXT('Stäng')}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="profil-topp"></div>
    <div class="prog-rad"><span>${TXT`Nivå ${l}`}</span><span>${SPRAK.procent(procent)}</span></div>
    <div class="prog"><i style="width:${procent}%"></i></div>
    <div class="idx-stat">${ruta(TXT('Speltid'), tidText(p.tid))}${ruta(TXT('Började spela'), new Date(p.start).toLocaleDateString(SPRAK.lokal, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', ''))}${ruta(TXT('Områden'), TXT`${oppna} av ${alla}`)}${ruta(TXT('Båt'), window.utrustning ? window.utrustning.bat().namn : TXT('Träeka'))}</div>
    ${window.KONTO && window.KONTO.inloggad ? `<div class="profil-konto"><button class="knapp liten" type="button" data-k="kontot"><span>${TXT('Konto')}</span></button><button class="knapp liten" type="button" data-k="loggaUt"><span>${TXT('Logga ut')}</span></button></div>` : ''}
  </div>`;
  el.firstElementChild.append(SPRAK.val());
  const topp = el.querySelector('.profil-topp');
  const visaNamn = () => {
    topp.innerHTML = `<h3>${esc(p.namn)}</h3><p class="profil-titel">${titel(l)}</p><button class="knapp liten profil-byt" type="button"><span>${TXT('Byt namn')}</span></button>`;
    topp.querySelector('button').onclick = andra;
    // långa namn blir mindre i stället för att delas på två rader
    const h = topp.querySelector('h3'), plats = h.clientWidth - parseFloat(getComputedStyle(h).paddingRight), bredd = h.scrollWidth;
    if (bredd > plats) {
      const px = Math.floor(32 * plats / bredd);
      h.style.fontSize = Math.max(18, px) + 'px';
      if (px < 18) h.style.whiteSpace = 'normal';   // bara extremt breda namn (WWWW…): då får det bli två rader
    }
  };
  // ett tomt namn sparas aldrig: då behåller man det man hade. Har man ett konto är det också namnet man loggar in med, och då får ingen annan ha det (konto.js)
  const sparaNamn = async () => {
    const falt = topp.querySelector('input'); if (!falt || falt.disabled) return;
    let namn = stada(falt.value);
    if (namn && namn !== p.namn) {
      falt.disabled = true; const svar = window.KONTO ? await window.KONTO.bytNamn(namn) : { namn };
      if (svar.fel) { falt.disabled = false; topp.querySelector('small').textContent = svar.fel; topp.querySelector('small').classList.add('fel'); return; }
      namn = svar.namn; if (window.Dagbok) window.Dagbok.skriv('namn', p.namn, namn); p.namn = namn; window.SPEL.spara();
    }
    visaNamn();
  };
  const andra = () => {
    topp.innerHTML = `<form><input type="text" maxlength="${MAX_NAMN}" aria-label="${TXT('Ditt namn')}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="knapp liten profil-byt"><span>${TXT('Spara')}</span></button><small>${TXT('Andra spelare kan se ditt namn')}</small></form>`;
    const falt = topp.querySelector('input');
    falt.value = p.namn; falt.focus(); falt.select();
    topp.querySelector('form').onsubmit = e => { e.preventDefault(); sparaNamn(); };
  };
  const stang = () => { sparaNamn(); el.remove(); };   // stänger man mitt i sparas det man skrivit
  document.getElementById('lager').appendChild(el);
  visaNamn();
  // båtens namn på en rad: långa namn blir mindre i stället för att delas
  for (const b of el.querySelectorAll('.idx-stat b')) if (b.scrollWidth > b.clientWidth) { const px = parseFloat(getComputedStyle(b).fontSize) * b.clientWidth / b.scrollWidth; b.style.fontSize = Math.max(13, Math.floor(px * 2) / 2) + 'px'; if (px < 13) b.style.whiteSpace = 'normal'; }
  el.querySelector('.stang').onclick = stang; for (const b of el.querySelectorAll('[data-k]')) b.onclick = () => { stang(); window.KONTO[b.dataset.k](); };
  el.addEventListener('click', e => { if (e.target === el) stang(); });
}
document.getElementById('idxProfil').addEventListener('click', visa);
window.PROFIL = { get namn() { return S().profil.namn; }, get level() { return level().l; }, get xp() { return xp(); }, xpFor,
  get varldsXp() { return varldsXp(); }, get varldslevel() { return window.VARLD.hemma ? levelVid(xp() - andraXp()) : levelVid(varldsXp()); }, stada };      // varldslevel: bossarnas värde (app.js) följer den
})();
