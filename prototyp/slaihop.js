// ================= SPELAT PÅ TVÅ ENHETER: spelen slås ihop (Melvin 2026-12-23) =================
// Har man spelat på telefonen utan nät och på datorn samtidigt finns det två spel som började likadant. Då behöver ingen välja: allt som har hänt på båda
// räknas, och ingenting räknas två gånger. konto.js använder det när spelet på servern och spelet här har gått åt var sitt håll.
//   SLAIHOP.ihop(bas, har, dar, { pris, platser })   bas = spelet som båda bygger på (servern sparar det), har = spelet här, dar = spelet på servern.
//       Alla tre är delar från SPARNING.allt: { nyckel i webbläsaren: text }. Ger de nya delarna, eller null om spelen inte hör ihop (man har börjat om från noll).
//   SLAIHOP.hant(bas, har)   har det hänt något här som är värt att spara, eller har bara tiden gått?
// Så här räknas det, för varje sak i det sparade spelet:
//   * Har bara den ena ändrat något gäller det. Det mesta är sådant.
//   * Pengar, antal fiskar, kilo och speltid: det som har kommit till här läggs på det som finns där.
//   * Fiskar har ett nummer (uid). En fisk som fanns från början och som är såld på den ena enheten är såld. De nya från båda är kvar, med egna nummer.
//   * Är samma fisk såld på båda, samma sak köpt på båda, eller har akvariet tjänat pengar på båda samtidigt, rättas pengarna så att det bara räknas en gång.
//   * Rekord: det bästa. Det som är upplåst, köpt eller fångat för första gången: allt från båda.
//   * Ett nytt fält som inte står här: det största talet, och allt som har kommit till. Behöver fältet något annat läggs det i VARLD eller DELAT nedan.
// Ren uträkning utan webbläsare. Test: node test/slaihop.js
(() => {
const arO = x => !!x && typeof x === 'object' && !Array.isArray(x), tal = x => typeof x === 'number' && isFinite(x) ? x : 0;
function lika(a, b) {
  if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a).filter(x => a[x] !== undefined); return k.length === Object.keys(b).filter(x => b[x] !== undefined).length && k.every(x => lika(a[x], b[x]));
}
const nycklar = (...x) => [...new Set(x.flatMap(o => arO(o) ? Object.keys(o) : []))];
const karta = (fn, b, h, d) => { const ut = {}; for (const k of nycklar(d, h)) { const v = fn(arO(b) ? b[k] : undefined, arO(h) ? h[k] : undefined, arO(d) ? d[k] : undefined, k); if (v !== undefined) ut[k] = v; } return ut; };

// ---------------- reglerna: (b = från början, h = här, d = där) ----------------
// en lista där varje sak har ett namn: det som är borta på den ena är borta, och det nya från båda är med
function listan(b, h, d, namn = x => typeof x === 'object' ? JSON.stringify(x) : x) {
  const B = new Set((b || []).map(namn)), H = new Set((h || []).map(namn)), D = new Set((d || []).map(namn));
  return [...(d || []).filter(x => H.has(namn(x)) || !B.has(namn(x))), ...(h || []).filter(x => !B.has(namn(x)) && !D.has(namn(x)))];
}
function tre(b, h, d) {
  if (lika(h, d) || lika(d, b)) return h; if (lika(h, b)) return d; if (h === undefined || d === undefined) return h === undefined ? d : h;
  if (arO(h) && arO(d)) return karta(tre, b, h, d); if (Array.isArray(h) && Array.isArray(d)) return listan(Array.isArray(b) ? b : [], h, d);
  return typeof h === 'number' && typeof d === 'number' ? Math.max(h, d) : h;
}
const summa = (b, h, d) => h === undefined && d === undefined ? undefined : Math.max(0, tal(d) + tal(h) - tal(b));
const storst = (b, h, d) => h === undefined && d === undefined ? undefined : Math.max(tal(h), tal(d));
const har = (b, h, d) => lika(h, b) ? d : h;                                                             // hör till enheten man spelar på nu
const forst = (b, h, d) => karta((x, y, z) => lika(y, x) ? z : lika(z, x) ? y : y && z ? Math.min(y, z) : y || z, b, h, d);      // när något låstes upp
const medId = (b, h, d) => listan(b, h, d, x => x && x.id || JSON.stringify(x));
// en art i indexet, eller en sagofisk
const arten = (b, h, d) => {
  if (!arO(h) || !arO(d)) return tre(b, h, d); const ut = tre(b, h, d); ut.antal = summa(tal(b && b.antal), h.antal, d.antal);
  for (const [k, f] of [['tyngst', 'tyngstF'], ['bast', 'bastF']]) { const x = tal(h[k]) > tal(d[k]) ? h : d; ut[k] = tal(x[k]); if (x[f] !== undefined) ut[f] = x[f]; else delete ut[f]; }
  if (h.forst && d.forst) ut.forst = Math.min(h.forst, d.forst); return ut;
};
// de bestämda fångsterna som Melvin har lagt ut: de som har nappat på någon av enheterna är borta
const kon = (b, h, d) => {
  b = b || []; const kvar = x => { x = x || []; for (let i = 0; i <= b.length; i++) if (b.slice(i).every((f, j) => lika(f, x[j]))) return [b.length - i, x.slice(b.length - i)]; return [0, x]; }, [nh, mh] = kvar(h), [nd, md] = kvar(d);
  const ut = [...b.slice(b.length - Math.min(nh, nd)), ...md, ...mh].slice(-50); return ut.length ? ut : undefined;
};
// sagofisken på kroken: är den uppe på den ena enheten är den inte kvar på den andra
const pakroken = (b, h, d) => { const samma = x => !!(b && x && x.fro === b.fro && x.id === b.id); if (!b) return h || d; const nya = [h, d].filter(x => x && !samma(x)); return nya[0] || (samma(h) && samma(d) ? tal(h.kraft) < tal(d.kraft) ? h : d : undefined); };
const VARLD = {
  totKg: summa, akvTid: storst, batPlats: har, sagaNu: pakroken, nasta: kon, tagna: medId, omraden: forst, pokaler: forst,
  idx: (b, h, d) => karta(arten, b, h, d), saga: (b, h, d) => h || d ? karta(arten, b, h, d) : undefined,
  handlare: (b, h, d) => arO(h) && arO(d) ? { ...d, poang: summa(b && b.poang, h.poang, d.poang), niva: storst(0, h.niva, d.niva), sedd: storst(0, h.sedd, d.sedd) } : tre(b, h, d),
};
const DELAT = {
  profil: (b, h, d) => ({ ...tre(b, h, d), tid: summa(b && b.tid, h && h.tid, d && d.tid), ...((h && h.bonusXp || d && d.bonusXp) && { bonusXp: summa(b && b.bonusXp, h && h.bonusXp, d && d.bonusXp) }) }),
  fatt: (b, h, d) => listan(b, h, d).slice(-200), egnaEvent: medId, bossevent: (b, h, d) => lika(h, b) ? d : lika(d, b) || !d || (h && h.start > d.start) ? h : d,
  biljetter: forst, varldspokaler: forst, batstil: har, varld: (b, h) => h, batMott: (b, h, d) => karta(summa, b, h, d),
};

// ---------------- en värld: fiskarna och pengarna ----------------
const LISTOR = ['hink', 'akv', 'undanlagda'];
const nyaBada = (b, h, d) => (h || []).filter(x => !(b || []).includes(x) && (d || []).includes(x));
const agda = s => [...(s.utr && Array.isArray(s.utr.ager) ? s.utr.ager : []), ...Object.keys(s.omraden || {})];
function varlden(b, h, d, { pris, platser, tillbaka = 0 }) {      // tillbaka = kronor för det som är köpt på båda men gäller i alla världar
  if (lika(h, b)) return d; if (lika(d, b)) return h;
  const ut = karta((x, y, z, k) => VARLD[k] ? VARLD[k](x, y, z) : tre(x, y, z), b, h, d), var_ = s => new Map(LISTOR.flatMap(l => (Array.isArray(s[l]) ? s[l] : []).map(f => [f.uid, [l, f]]))), B = var_(b), H = var_(h), D = var_(d);
  let nasta = Math.max(1, tal(b.uid), tal(h.uid), tal(d.uid), ...[...H.keys(), ...D.keys()].map(u => tal(u) + 1)); const L = { hink: [], akv: [], undanlagda: [] };
  // samma sagofisk uppe på båda: den låg på kroken när spelen skildes åt
  let dubbel = null; const s0 = b.sagaNu;
  if (s0) { const kvar = x => x.sagaNu && x.sagaNu.fro === s0.fro, ny = (x, X) => LISTOR.flatMap(l => x[l] || []).find(f => f.sp === s0.id && !B.has(f.uid)), antal = x => tal(((x.saga || {})[s0.id] || {}).antal);
    if (!kvar(h) && !kvar(d) && antal(h) > antal(b) && antal(d) > antal(b)) { ut.saga[s0.id].antal--; const fh = ny(h), fd = ny(d); if (fh && fd && Math.abs(fh.kg - fd.kg) < 1e-6) { dubbel = fh; ut.totKg = Math.max(0, tal(ut.totKg) - fh.kg); } } }
  for (const l of LISTOR) for (const f of h[l] || []) if (!B.has(f.uid) && f !== dubbel) L[l].push(D.has(f.uid) ? { ...f, uid: nasta++ } : f);
  for (const l of LISTOR) for (const f of d[l] || []) { if (!B.has(f.uid)) { L[l].push(f); continue; } if (!H.has(f.uid)) continue; const nu = H.get(f.uid)[0]; L[nu !== B.get(f.uid)[0] ? nu : l].push(f); }
  if (L.akv.length > platser) { const kvar = new Set([...L.akv].sort((x, y) => y.pris - x.pris).slice(0, platser)); L.hink.unshift(...L.akv.filter(f => !kvar.has(f))); L.akv = L.akv.filter(f => kvar.has(f)); }
  ut.hink = L.hink; if (h.akv || d.akv) ut.akv = L.akv; if (L.undanlagda.length) ut.undanlagda = L.undanlagda; else delete ut.undanlagda; ut.uid = nasta;

  // pengarna: det som har kommit till på båda, utan det som annars skulle räknas två gånger
  const plus = (x, k) => tal(x[k]) - tal(b[k]), kostat = lista => lista.reduce((n, id) => n + tal(pris(id)), 0), fran_ = agda(b), kopt = x => kostat(agda(x).filter(id => !fran_.includes(id)));
  const salt = x => Math.max(0, plus(x, 'pengar') - plus(x, 'akvTjanat') + kopt(x)), saldaBada = [...B].reduce((n, [uid, [, f]]) => n + (H.has(uid) || D.has(uid) ? 0 : tal(f.pris)), 0);
  let pengar = tal(d.pengar) + plus(h, 'pengar') - Math.min(saldaBada, salt(h), salt(d)) + kostat(nyaBada(fran_, agda(h), agda(d))) + tillbaka;
  const tjanat = x => Math.max(0, plus(x, 'akvKassa') + plus(x, 'akvTjanat')), samtidigt = Math.min(tjanat(h), tjanat(d));      // akvariet är samma, och tiden går bara en gång
  const kassa = tal(b.akvKassa) + plus(h, 'akvKassa') + plus(d, 'akvKassa') - samtidigt, rest = Math.max(0, -kassa);      // under noll: samma pengar är hämtade på båda
  if (h.akvKassa !== undefined || d.akvKassa !== undefined) ut.akvKassa = Math.max(0, kassa); if (h.akvTjanat !== undefined || d.akvTjanat !== undefined) ut.akvTjanat = Math.max(0, tal(b.akvTjanat) + plus(h, 'akvTjanat') + plus(d, 'akvTjanat') - rest); ut.pengar = Math.max(0, pengar - rest); return ut;
}

// ---------------- hela spelet ----------------
const tolka = t => { try { const s = JSON.parse(t); return arO(s) ? s : null; } catch (e) { return null; } };
// det sparade spelet i delar: det som är samma överallt, och varje värld för sig (Norden ligger överst, se sparning.js)
function dela(s, EGET) { const delat = {}, varldar = { norden: {} }; for (const k in s) if (k === 'varldar') { for (const [id, v] of Object.entries(s.varldar || {})) if (arO(v)) varldar[id] = v; } else (EGET.includes(k) ? varldar.norden : delat)[k] = s[k]; return { delat, varldar }; }
// det man har fiskat upp på kartan: allt från båda, och det minsta som är kvar
const kartan = (b, h, d) => h === undefined || d === undefined ? h === undefined ? d : h : Array.isArray(h) && Array.isArray(d) ? tal(h[0]) <= tal(d[0]) ? h : d : arO(h) && arO(d) ? karta(kartan, b, h, d) : typeof h === 'number' && typeof d === 'number' ? Math.max(h, d) : h;

function ihop(bas, har_, dar, { pris = () => 0, platser = 8 } = {}) {
  const { NYCKEL, FORE, EGET } = window.SPARNING, [b, h, d] = [bas, har_, dar].map(x => tolka(x[NYCKEL])); if (!b || !h || !d) return null;
  const p = [b, h, d].map(s => s.profil || {}); if (p.some(x => x.id !== p[0].id || (x.start && p.some(y => y.start && y.start !== x.start)))) return null;
  const [B, H, D] = [b, h, d].map(s => dela(s, EGET)), delat = karta((x, y, z, k) => DELAT[k] ? DELAT[k](x, y, z) : tre(x, y, z), B.delat, H.delat, D.delat), varldar = {};
  // samma biljett köpt på båda: den betalas i världen man är i
  const i = h.varld || 'norden', tillbaka = i === (d.varld || 'norden') ? nyaBada(...[b, h, d].map(s => Object.keys(s.biljetter || {}))).reduce((n, id) => n + tal(pris('biljett:' + id)), 0) : 0;
  for (const id of nycklar(D.varldar, H.varldar)) varldar[id] = varlden(B.varldar[id] || {}, H.varldar[id] || {}, D.varldar[id] || {}, { pris, platser, tillbaka: id === i ? tillbaka : 0 });
  if (h.bytesTid && d.bytesTid) delat.bytesVila = (h.bytesTid >= d.bytesTid ? h : d).bytesVila;      // fiskhandlaren vilar efter det senaste bytet
  const { norden, ...andra } = varldar, ut = { [NYCKEL]: JSON.stringify({ ...norden, ...delat, ...(Object.keys(andra).length && { varldar: andra }) }) };
  for (const k of nycklar(dar, har_)) if (k !== NYCKEL) { const [y, z] = [har_[k], dar[k]]; ut[k] = k === FORE || y === undefined || z === undefined || y === z ? z === undefined ? y : z : JSON.stringify(kartan(null, tolka(y) || {}, tolka(z) || {})); }
  return ut;
}
const GAR = ['akvKassa', 'akvTjanat', 'akvTid', 'batPlats', 'torka', 'uid'];      // det som ändras av sig självt
function hant(bas, har_) {
  const { NYCKEL, EGET } = window.SPARNING, [b, h] = [bas, har_].map(x => { const s = tolka(x[NYCKEL]) || {}, { delat, varldar } = dela(s, EGET); delat.profil = { ...delat.profil, tid: 0 }; delete delat.varldsinfo; delete delat.varld; for (const id in varldar) { varldar[id] = { ...varldar[id] }; for (const k of GAR) delete varldar[id][k]; } return { delat, varldar }; });
  return !lika(b, h);
}
window.SLAIHOP = { ihop, hant, lika };
})();
