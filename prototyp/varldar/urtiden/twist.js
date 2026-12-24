// ================= URTIDENS PÅHITT: meteorerna och dinosaurierna =================
// Ungefär var femte minut faller en meteor i varje område: ett eldklot över himlen, och sedan ligger den och glöder på bottnen så att vattnet bubblar och ångar. Fiskarna
// dras till värmen. Ligger båten där nappar det snabbare, och lite finare, tills nästa meteor faller på ett annat ställe. De kan aldrig träffa eller skada en båt.
// På stränderna går flockar av dinosaurier fram och tillbaka och dricker ur vattnet. De är i verklig storlek och bara till för att titta på.
// Var allt är räknas ur serverns klocka (DYGN), så att alla ser samma sak. Dinosaurierna är 3D-modeller fotograferade uppifrån (twist/urtiden_rita.py), och platserna
// är uträknade ur kartan (twist/urtiden_platser.py). Prova i konsolen: TWIST.prova('meteor'), TWIST.prova('nedslag') och TWIST.prova('langhals').
(() => {
const ARK = {"langhals":{"px":0.4,"b":[[370,51,-202.2,-25.5,601,638,229,638],[370,51,-202.2,-25.5,1345,638,973,638],[370,51,-202.2,-25.5,372,693,0,693],[370,51,-202.2,-25.5,1116,693,744,693],[370,51,-202.2,-25.5,0,746,1488,693],[370,51,-202.2,-25.5,744,746,372,746],[370,51,-202.2,-25.5,1488,746,1116,746],[370,51,-202.2,-25.5,372,799,0,799],[370,51,-202.2,-25.5,1116,799,744,799],[373,51,-202.2,-25.5,0,852,1488,799],[376,51,-202.2,-25.5,753,852,375,852],[379,51,-202.2,-25.5,1512,852,1131,852]]},"rex":{"px":0.46,"b":[[260,61,-138.5,-30.5,1564,184,1302,184],[260,61,-138.5,-30.5,262,276,0,276],[260,61,-138.5,-30.5,786,276,524,276],[260,61,-138.5,-30.5,1310,276,1048,276],[260,61,-138.5,-30.5,0,339,1572,276],[260,61,-138.5,-30.5,524,339,262,339],[260,61,-138.5,-30.5,1048,339,786,339],[260,61,-138.5,-30.5,1572,339,1310,339],[260,61,-138.5,-30.5,262,402,0,402],[259,61,-138.5,-30.5,785,402,524,402],[257,61,-138.5,-30.5,1305,402,1046,402],[254,61,-138.5,-30.5,0,465,1564,402]]},"trehorning":{"px":0.52,"b":[[215,90,-102.9,-44.5,217,0,0,0],[215,90,-102.9,-44.5,651,0,434,0],[215,90,-102.9,-44.5,1085,0,868,0],[215,90,-102.9,-44.5,1519,0,1302,0],[215,90,-102.9,-44.5,0,92,1736,0],[215,90,-102.9,-44.5,434,92,217,92],[215,90,-102.9,-44.5,868,92,651,92],[215,90,-102.9,-44.5,1302,92,1085,92],[215,90,-102.9,-44.5,1736,92,1519,92],[215,90,-102.9,-44.5,217,184,0,184],[215,90,-102.9,-45.5,651,184,434,184],[215,90,-102.9,-44.5,1085,184,868,184]]},"plattodla":{"px":0.52,"b":[[230,53,-130.9,-26.5,488,465,256,465],[230,53,-130.9,-26.5,952,465,720,465],[230,53,-130.9,-26.5,1416,465,1184,465],[230,53,-130.9,-26.5,0,528,1648,465],[230,53,-130.9,-26.5,464,528,232,528],[230,53,-130.9,-26.5,928,528,696,528],[230,53,-130.9,-26.5,1392,528,1160,528],[230,53,-130.9,-26.5,0,583,1624,528],[230,53,-130.9,-26.5,464,583,232,583],[229,53,-130.9,-26.5,927,583,696,583],[228,53,-130.9,-26.5,1388,583,1158,583],[227,53,-130.9,-26.5,0,638,1618,583]]},"hornkam":{"px":0.5,"b":[[232,44,-122.6,-22.0,234,905,0,905],[232,44,-122.6,-22.0,702,905,468,905],[232,44,-122.6,-22.0,1170,905,936,905],[232,44,-122.6,-22.0,1638,905,1404,905],[232,44,-122.6,-22.0,234,951,0,951],[232,44,-122.6,-22.0,702,951,468,951],[232,44,-122.6,-22.0,1170,951,936,951],[232,44,-122.6,-22.0,1638,951,1404,951],[232,44,-122.6,-22.0,234,997,0,997],[229,44,-122.6,-22.0,699,997,468,997],[225,44,-122.6,-22.0,1157,997,930,997],[219,44,-122.6,-22.0,1605,997,1384,997]]}};
// ett revir i taget: [området, platserna som meteorerna faller på i tur och ordning]. Stora vatten har flera revir
const NEDSLAG = [["ormbunkssjon",[[6430,23470],[13750,20550],[8970,19150],[11010,24290],[5930,20550],[9030,22130],[11250,20950],[12830,22710],[8650,24390]]],["kottepalmsviken",[[8190,30710],[13470,30110],[4250,31350],[9350,27210],[8290,33790],[10890,31710],[11090,29150],[6410,32330],[6010,29770]]],["koltrasket",[[7510,38250],[12970,38690],[4210,41710],[9810,40730],[7030,41330],[7730,35630],[5230,39390],[5750,37410],[9590,39450]]],["langhalsfloden",[[20070,19050],[22510,24130],[15670,20970],[23570,20510],[18910,22890],[17450,19070],[24250,22670],[20390,16850],[18830,20750]]],["flygodlelagunen",[[28570,25090],[28630,18550],[26910,21850],[25890,26590],[29970,22110],[27950,27130],[28530,20590],[27970,23350]]],["rodaklyftan",[[7570,6050],[8290,17330],[11290,11470],[4970,11770],[11390,7410],[4650,4530],[8070,10790],[6350,14710],[12310,9470]]],["kalklagunen",[[37270,24410],[38150,18290],[41790,21730],[41390,26510],[38570,21450],[37190,27270],[39850,24390],[36650,19990],[39370,27390]]],["kalklagunen",[[36750,23030],[32890,19330],[33090,26830],[37010,27090],[32230,23110],[36510,19510],[34490,21570],[35110,25110],[32550,21210]]],["spinosaurusfloden",[[17490,9250],[22510,3750],[20670,15010],[18630,5250],[17090,13210],[22190,7370],[20250,10050],[15570,11030],[19390,7610]]],["spinosaurusfloden",[[24090,7230],[27970,14010],[26790,10210],[22530,4830],[23950,9990],[26170,12490],[28250,11830],[25750,8450],[22350,6950]]],["tyrannosjon",[[19470,29990],[23610,34130],[24290,29290],[19510,26310],[20370,33250],[21690,28150],[22110,31070],[18990,28130]]],["tyrannosjon",[[19350,29990],[14750,33930],[20290,34470],[15510,30110],[17490,32470],[17350,27730],[19810,32230],[17470,30510]]],["trilobitrevet",[[35290,41510],[40650,36610],[35790,36750],[39530,43150],[31850,38770],[38230,39410],[32810,42750],[34370,38790],[38210,36270]]],["trilobitrevet",[[37010,30790],[40230,36310],[34230,28370],[40130,28870],[37170,34370],[39750,32470],[39230,34550],[36070,32790],[38890,30390]]],["trilobitrevet",[[35590,33530],[32450,28770],[32170,37310],[32470,32410],[35730,36710],[33430,35010],[35010,31030],[36970,35050],[33130,30590]]],["saltoknen",[[27950,38730],[18630,41290],[22990,38010],[24890,42090],[21650,40770],[25330,39410],[27310,41250],[21270,39010],[23830,40330]]],["fiskodlebukten",[[38010,6450],[35370,1510],[40250,1550],[37830,3390],[39310,9090],[40370,4790],[36950,8630],[35710,3910],[40050,7010]]],["fiskodlebukten",[[34330,11370],[33650,17910],[36390,14890],[32590,14470],[34410,15850],[34670,13570],[32290,16470],[33050,9870],[36090,16790]]],["fiskodlebukten",[[37910,12510],[40950,17150],[36650,16310],[39210,9270],[41010,13770],[38770,14910],[39870,11430],[36410,14150],[38670,17090]]],["fiskodlebukten",[[33130,7270],[32210,1530],[35710,3950],[36210,6970],[32410,4430],[34350,9750],[34350,2110],[34330,5530],[32530,9170]]],["vulkanhavet",[[49250,15910],[48730,9770],[44070,15690],[46970,13030],[47190,17850],[46550,15450],[49310,13430],[45190,17350],[50850,16910]]],["vulkanhavet",[[44990,5950],[49110,1530],[41950,1530],[48910,5490],[45510,1570],[42390,7190],[42850,4170],[46150,3850],[46950,6250]]],["vulkanhavet",[[44350,11350],[42690,16830],[42930,7670],[47550,11030],[41010,10150],[43030,13930],[45810,13350],[42410,12030],[44170,15490]]],["pansarhavet",[[44490,32710],[41970,36630],[41210,30050],[46250,36510],[45890,29170],[41090,33410],[46690,33970],[43670,30370],[44070,35150]]],["pansarhavet",[[48850,37830],[51190,43230],[46710,42050],[51450,39990],[46130,36770],[46590,39370],[49290,41470],[50530,36130],[48250,43250]]],["pansarhavet",[[42610,39890],[46590,43210],[46030,36810],[41890,43250],[46190,40030],[42250,36790],[44230,41990],[44450,38510],[40790,41170]]],["pansarhavet",[[48290,31530],[50590,36010],[52570,31530],[47350,34810],[45970,29190],[50390,33250],[50370,29950],[46550,32590],[51930,34490]]],["kritahavet",[[45530,26550],[51590,27370],[48870,24510],[42550,24330],[42570,27470],[48570,27550],[46190,23610],[44470,28310]]],["kritahavet",[[50750,19970],[51590,26530],[47050,22330],[50370,23350],[47870,18970],[48790,20970],[51690,18170],[48770,24390]]],["kritahavet",[[43870,19490],[42730,24210],[46970,22270],[47230,17890],[44270,22090],[46310,20010],[45170,17410],[42730,18110]]],["megalodonhavet",[[58130,37390],[53210,42990],[62410,43290],[57810,42190],[53730,38470],[62390,38730],[60510,41030],[55250,40990],[58250,39810]]],["megalodonhavet",[[62410,24290],[53170,18650],[55530,25210],[59470,18830],[56370,21290],[52990,22610],[58910,24250],[62410,20630],[56330,18290]]],["megalodonhavet",[[62230,24570],[52710,28110],[62350,32050],[58190,28230],[55270,25370],[61930,28290],[55470,30690],[58830,24930],[59730,30770]]],["megalodonhavet",[[58950,36550],[52590,31710],[53210,37470],[62490,32270],[57250,32330],[62470,35930],[55790,35370],[59910,33730],[52650,34590]]],["meteorkratern",[[56970,13950],[52010,10650],[61090,11070],[55410,10910],[53510,13650],[56210,17070],[59810,13670],[58250,11150],[57890,15790]]],["meteorkratern",[[58450,7070],[51830,10450],[61050,11030],[54090,6710],[55350,10730],[58250,10070],[60870,8370],[56310,8390],[53750,9010]]]];
// flockarna: [sort, x1, y1, x2, y2, hur många]. De går fram och tillbaka mellan punkterna. Där växer inga träd (stigar i natur.js)
const HJORDAR = [["hornkam",5190,20390,5016,21374,4],["langhals",4430,23970,5579,24934,3],["trehorning",9910,27170,9910,28070,3],["plattodla",7370,28270,6524,28577,2],["hornkam",2410,40450,1910,41316,4],["langhals",24150,20290,24663,21699,3],["langhals",20890,24030,22189,24780,3],["hornkam",24430,23470,25414,23643,4],["hornkam",30250,24390,30076,25374,4],["plattodla",25310,26750,25888,27439,2],["plattodla",8650,10350,9550,10350,2],["rex",7850,17850,7850,19150,1],["trehorning",32250,20570,31800,21349,3],["langhals",42450,26290,41485,27439,3],["hornkam",24090,10730,24856,11372,4],["rex",15730,7430,14894,8425,1],["trehorning",14890,10990,15340,11769,3],["langhals",21670,3230,20705,4379,3],["rex",19030,25910,18804,27190,1],["trehorning",18030,34610,18930,34610,3],["rex",23950,34650,22728,35094,1],["hornkam",16510,27750,15867,28516,4],["langhals",42310,16050,41560,17349,3],["hornkam",38030,17650,37163,18150,4],["rex",40650,9490,40205,10711,1],["trehorning",42450,13590,41871,14279,3],["trehorning",52450,19170,52757,20015,3],["langhals",48370,28770,49847,29030,3],["hornkam",51370,36250,51712,37189,4],["rex",55570,16970,55570,18270,1]];
const { PI, cos, sin, hypot, min, max, floor, round, abs, atan2 } = Math, TAU = PI * 2;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n, vinkel = a => mod(a + PI, TAU) - PI;
const slump = (...tal) => { let h = 0x9e3779b9; for (const n of tal) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; } h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };      // samma tal ger alltid samma slump
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches, morker = () => window.DYGN ? window.DYGN.morker : 0;
const nara = b => klamp(2 - b.zoom, 0, 1);      // allt tonas bort när kameran zoomar in för att fiska
const syns = (b, x, y, m) => abs(x - b.kam.x) < b.W / 2 / b.skala + m && y > b.kam.y - b.CY / b.skala - m && y < b.kam.y + (b.H - b.CY) / b.skala + m;
const oppet = o => { const U = window.UPPLASNING; return o === window.VARLD.hem || !U || U.upplast(o); };

// ---------------- klockan: sekunder, samma för alla spelare (som i Afrikas twist.js) ----------------
// Dygnet följer serverns klocka på sekunden, men bara inom dygnet. Vilket dygn det är räknas ut av hur fel telefonen går (sparat av dygn.js)
let fel = 0, felVid = -1e9, flytt = 0;
function klocka() {
  const D = window.DYGN, t = Date.now(); if (abs(t - felVid) > 4000) { felVid = t; try { fel = +localStorage.getItem('fiske-klocka') || 0; } catch (e) {} }
  if (D.prova !== null && D.prova !== undefined) return t / 1000 + flytt;      // fryst klockslag när man provar: djuren ska röra sig ändå
  const m = D.minuterTill(D.tid, D.SOLUPP); return (round(((t + fel) / 6e4 - m) / D.MINUTER) * D.MINUTER + m) * 60 + flytt;
}

// ================= METEORERNA =================
const PASS = 300, FALL = 3.2, KALLNAR = 16;      // sekunder mellan nedslagen, hur länge man ser den falla, och hur fort den gamla slocknar när en ny har fallit
const NARA = 560;                // så nära nedslaget ska båten ligga
const BONUS = { napp: 1.5, storlek: 1.12, art: { v: 1, o: 1.12, s: 1.22, m: 1.22, l: 1.22 } };      // snabbare napp, lite större och lite ovanligare fisk. Aldrig under 1
const REVIR = NEDSLAG.map(([o, L], i) => ({ o, L, i, fas: slump(i, 77) })), ordningar = new Map(), flyttade = new Map();
function ordning(r, varv) {      // platserna i ny ordning varje varv, aldrig samma två gånger i rad
  const id = r.i + '|' + varv; let o = ordningar.get(id); if (o) return o; if (ordningar.size > 200) ordningar.clear();
  const blanda = v => { const a = r.L.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = floor(slump(r.i, v, k) * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  o = blanda(varv); if (o[0] === blanda(varv - 1)[r.L.length - 1]) [o[0], o[1]] = [o[1], o[0]]; ordningar.set(id, o); return o;
}
const platsen = (r, n) => { const f = flyttade.get(r.i + '|' + n); if (f) return f; const K = r.L.length, v = floor(n / K); return r.L[ordning(r, v)[n - v * K]]; };
const lagetNu = (r, T) => { const u = T / PASS + r.fas, n = floor(u); return [n, (u - n) * PASS]; };
// meteorerna som ligger och glöder i ett revir just nu: { n, x, y, a = hur mycket (0-1), sedan = sekunder sedan den föll }
function glodande(r, T) {
  const [n, s] = lagetNu(r, T), ut = []; if (s < KALLNAR) { const [x, y] = platsen(r, n - 1); ut.push({ r, n: n - 1, x, y, a: 1 - s / KALLNAR, sedan: PASS + s }); } const [x, y] = platsen(r, n); ut.push({ r, n, x, y, a: 1, sedan: s }); return ut;
}
function vid(x, y, T = klocka()) {      // meteoren som båten ligger vid
  for (const r of REVIR) if (oppet(r.o)) for (const q of glodande(r, T)) if (q.a > .4 && hypot(q.x - x, q.y - y) < NARA) return q; return null;
}
// en meteor som är på väg ner precis där min egen båt ligger faller bredvid i stället
function undvik(b, T) {
  for (const r of REVIR) { const [n, s] = lagetNu(r, T); if (s < PASS - FALL - .3 || s > PASS - FALL + .3) continue; const id = r.i + '|' + (n + 1), [x, y] = platsen(r, n + 1); if (flyttade.has(id) || hypot(b.bat.x - x, b.bat.y - y) > 240) continue;
    let bast = null; for (let k = 0; k < 16; k++) { const v = k * TAU / 16, q = [b.bat.x + 330 * cos(v), b.bat.y + 330 * sin(v)], d = b.strand(...q); if (!bast || d > bast.d) bast = { d, q }; } if (flyttade.size > 50) flyttade.clear(); if (bast.d > 60) flyttade.set(id, bast.q); }
}

// ================= DINOSAURIERNA =================
const SORT = {      // fart (världsenheter i sekunden), hur långt den kommer på ett steg med båda benen, sekunder i varje ände, avståndet mellan två i flocken, och hur hög den är
  langhals: { fart: 40, steg: 133, paus: 46, isar: 420, hojd: 190 }, rex: { fart: 62, steg: 196, paus: 24, isar: 500, hojd: 130 }, trehorning: { fart: 33, steg: 86, paus: 38, isar: 230, hojd: 80 },
  plattodla: { fart: 26, steg: 86, paus: 42, isar: 260, hojd: 90 }, hornkam: { fart: 45, steg: 110, paus: 34, isar: 210, hojd: 90 },
}, KARTA = 1.22, VAND = 7;      // på kartan ritas de lite större än i verkligheten, så att man ser dem på en telefon. VAND = sekunder det tar att vända sig om
const FLOCKAR = HJORDAR.map(([sort, x1, y1, x2, y2, n], i) => {
  const S = SORT[sort], L = hypot(x2 - x1, y2 - y1), v = atan2(y2 - y1, x2 - x1), spridd = min(L * .5, S.isar * (n - 1)), vag = L - spridd, sida = sort === 'langhals' ? 70 : 48, halva = VAND + vag / S.fart + S.paus;
  return { i, sort, S, n, v, vag, halva, x: (x1 + x2) / 2, y: (y1 + y2) / 2, r: L / 2 + 460, mot: 0, D: Array.from({ length: n }, (_, k) => { const s = n > 1 ? spridd * k / (n - 1) : 0, unge = n > 2 && k === n - 1, u = (k % 2 ? 1 : -1) * (n > 1 ? sida : 0) + (slump(i, k, 1) - .5) * 24; return { x: x1 + cos(v) * s - sin(v) * u, y: y1 + sin(v) * s + cos(v) * u, k: unge ? .5 : 1 - .13 * slump(i, k, 2), sen: k * 1.6 + slump(i, k, 3) * 1.5, k0: k }; }) };
});
// var en dinosaurie är: { x, y, h, steg (0-1, eller -1 när den står still), ner (0-1, huvudet), k }
function dinon(f, d, T) {
  const { S, halva, vag, v } = f, t = mod(T + slump(f.i, 5) * halva * 2 - d.sen, halva * 2), j = t >= halva ? 1 : 0, s = t - j * halva, tid = vag / S.fart, fram = j ? v + PI : v, stod = f.mot * (j ? -1 : 1) * .95;      // f.mot = åt vilket håll vattnet är (1 = till höger när den går ut, -1 = till vänster)
  let p = 0, h = fram, steg = -1, ner = 0;
  if (s < VAND) { const hall = f.mot * (j ? 1 : -1), u = sstep(.2, VAND - .4, s); h = fram - hall * (PI - .95) * (1 - u); if (s > .2 && s < VAND - .3) steg = mod(s * .42, 1); }      // den vänder sig om med huvudet ut mot vattnet
  else if (s < VAND + tid) { const a = s - VAND; p = a / tid; steg = mod(a * S.fart / (S.steg * d.k), 1); h = fram + .05 * sin(a * .5 + d.k0); }
  else { const a = s - VAND - tid, b = S.paus - a; p = 1; const u = sstep(0, 3.6, a); h = fram + stod * u; if (a < 3.4) steg = mod(a * .4, 1); else { const m = (S.paus - 5) / 2, c = mod(a - 4.2, m); ner = b > 1.4 && a > 4.2 ? sstep(0, 2.4, c) * (1 - sstep(m - 3.6, m - 1.4, c)) : 0; } }
  const q = (j ? 1 - p : p) * vag; return { x: d.x + cos(v) * q, y: d.y + sin(v) * q, h, steg, ner, k: d.k };
}
function motVattnet(f, b) { if (f.mot) return; const c = cos(f.v), s = sin(f.v); f.mot = b.strand(f.x - s * 240, f.y + c * 240) > b.strand(f.x + s * 240, f.y - c * 240) ? 1 : -1; }

// ================= BILDERNA =================
let ark = null, mork = null, redo = false; const SK = .5;
function framme() {
  if (!ark) { ark = new Image(); ark.onload = () => { mork = document.createElement('canvas'); mork.width = ark.naturalWidth * SK; mork.height = ark.naturalHeight * SK; const x = mork.getContext('2d'); x.drawImage(ark, 0, 0, mork.width, mork.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0c1408'; x.fillRect(0, 0, mork.width, mork.height); redo = true; }; ark.onerror = () => setTimeout(() => { ark = null; }, 5000); ark.src = window.VARLD.bild('twist/djur.webp'); }      // dålig uppkoppling: ett nytt försök om en stund
  return redo;
}
let ljusX = -.63, ljusY = -.78, lang = .9, styrka = 1;
function ljuset() { const L = window.KartNatur && window.KartNatur.LJ, D = window.DYGN; if (L) { ljusX = L.sol[0]; ljusY = L.sol[1]; styrka = L.styrka; } if (D && D.sol[1] > .02) lang = klamp(hypot(D.sol[0], D.sol[2]) / D.sol[1], .35, 1.5); }
function rita(ctx, namn, i, x, y, r, k, a, spegel) {      // en bild ur arket: de två ljusen blandas efter hur djuret är vänt mot solen (som i liv.js)
  if (a < .01) return; const A = ARK[namn], q = A.b[i], s = k / A.px, [w, h, dx, dy, vx, vy, hx, hy] = q; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s); if (hx === undefined) { ctx.globalAlpha = a; ctx.drawImage(ark, vx, vy, w, h, dx, dy, w, h); ctx.restore(); return; }
  const v = .5 + .5 * (ljusX * sin(r) - ljusY * cos(r)) * (spegel ? -1 : 1); if (v < .96) { ctx.globalAlpha = a; ctx.drawImage(ark, hx, hy, w, h, dx, dy, w, h); } if (v > .04) { ctx.globalAlpha = v < .96 ? a * v : a; ctx.drawImage(ark, vx, vy, w, h, dx, dy, w, h); } ctx.restore();
}
function skugga(ctx, namn, i, x, y, r, k, a, spegel) { if (a < .01) return; const A = ARK[namn], [w, h, dx, dy, vx, vy] = A.b[i], s = k / A.px; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, spegel ? -s : s); ctx.drawImage(mork, vx * SK, vy * SK, w * SK, h * SK, dx, dy, w, h); ctx.restore(); }
const duk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
let ringen = null, dis = null, fiskar = null, moln = null, glod = null, sten = null, svans = null;
// dinosauriernas hud, gråskala runt mitten: runda fjäll i olika storlek med mörka fåror emellan. Bilden går ihop i kanterna
function hudbild() {
  const n = 256, m = 13, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), I = x.createImageData(n, n), P = Array.from({ length: m * m }, (_, i) => [(i % m + .15 + .7 * slump(i, 61)) / m, (floor(i / m) + .15 + .7 * slump(i, 62)) / m, slump(i, 63)]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = j / n, a = floor(u * m), b = floor(v * m); let d1 = 9, d2 = 9, s = 0;
    for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { const p = P[mod(b + q, m) * m + mod(a + r, m)]; let dx = abs(u - p[0]), dy = abs(v - p[1]); dx = min(dx, 1 - dx); dy = min(dy, 1 - dy); const d = hypot(dx, dy) * m; if (d < d1) { d2 = d1; d1 = d; s = p[2]; } else if (d < d2) d2 = d; }
    const g = 255 * (.18 + .42 * sstep(.02, .30, d2 - d1) + .10 * (1 - d1) + .20 * (s - .5)), k = (j * n + i) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = g; I.data[k + 3] = 255;
  }
  x.putImageData(I, 0, 0); return c;
}
function smabilder() {
  ringen = duk(96, 96, x => { const g = x.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [k, f] of [[0, '6,48,58,0'], [.44, '6,48,58,0'], [.54, '232,248,245,.38'], [.63, '6,48,58,.30'], [.74, '6,48,58,.12'], [.86, '240,251,250,.95'], [.93, '240,251,250,.35'], [1, '240,251,250,0']]) g.addColorStop(k, `rgba(${f})`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); });
  dis = duk(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(255,255,255,${(.8 * (1 - sstep(0, 1, k / 8))).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  moln = duk(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let k = 0; k <= 10; k++) g.addColorStop(k / 10, `rgba(4,26,30,${(.9 * (1 - sstep(.15, 1, k / 10))).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  // en fisk uppifrån i åtta lägen av ett stjärtslag. Raden under är samma fisk i silver, som blixtrar till när den vänder sidan upp
  fiskar = duk(8 * 72, 2 * 30, x => { for (let i = 0; i < 16; i++) { const f = i % 8, v = sin(f / 8 * TAU); x.save(); x.translate(f * 72 + 36, (i >> 3) * 30 + 15); const mitt = u => v * 5.5 * (1 - u) ** 2 - v * 1.2 * u, bredd = u => 6.4 * (u < .3 ? .10 + .25 * u / .3 : u < .72 ? mix(.35, 1, sstep(.3, .72, u)) : Math.sqrt(max(0, 1 - ((u - .72) / .28) ** 2)));
    const lager = i > 7 ? [['rgba(225,240,236,.95)', .8]] : [['rgba(6,30,34,.34)', 1.5], ['rgba(5,24,28,.92)', .95]]; for (const [farg, t] of lager) { x.fillStyle = farg; x.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16; x[k ? 'lineTo' : 'moveTo'](-27 + 57 * u, mitt(u) - bredd(u) * t); } for (let k = 16; k >= 0; k--) { const u = k / 16; x.lineTo(-27 + 57 * u, mitt(u) + bredd(u) * t); } x.closePath(); x.fill(); x.beginPath(); x.moveTo(-24, mitt(.06)); x.quadraticCurveTo(-30, mitt(-.05) - 3 * t, -35, mitt(-.16) - 5.5 * t); x.quadraticCurveTo(-31.5, mitt(-.1), -35, mitt(-.16) + 5.5 * t); x.quadraticCurveTo(-30, mitt(-.05) + 3 * t, -24, mitt(.06)); x.fill(); if (i < 8) { x.beginPath(); x.moveTo(12, mitt(.7) - 5 * t); x.lineTo(2, mitt(.55) - 10.5 * t); x.lineTo(4, mitt(.55) - 4 * t); x.moveTo(12, mitt(.7) + 5 * t); x.lineTo(2, mitt(.55) + 10.5 * t); x.lineTo(4, mitt(.55) + 4 * t); x.fill(); } } x.restore(); } });
  const rund = (n, f) => duk(n, n, x => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (let k = 0; k <= 16; k++) g.addColorStop(k / 16, f(k / 16)); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  glod = rund(128, u => { const e = (1 - sstep(0, 1, u)) ** 1.5; return `rgba(${round(255)},${round(mix(70, 190, e * e))},${round(mix(10, 90, e ** 4))},${(e * .95).toFixed(3)})`; });
  // meteoren på bottnen: en svart sten med sprickor som glöder
  sten = duk(192, 192, x => {
    x.translate(96, 96); const P = Array.from({ length: 15 }, (_, k) => { const v = k / 15 * TAU, r = 62 + 22 * slump(k, 4); return [cos(v) * r, sin(v) * r * .9]; }), ytan = () => { x.beginPath(); P.forEach((p, k) => { const q = P[(k + 1) % 15], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; k ? x.quadraticCurveTo(...p, ...m) : x.moveTo((P[14][0] + p[0]) / 2, (P[14][1] + p[1]) / 2) || x.quadraticCurveTo(...p, ...m); }); x.closePath(); };
    x.shadowColor = 'rgba(255,110,20,.9)'; x.shadowBlur = 22; x.fillStyle = '#2a1712'; ytan(); x.fill(); x.shadowBlur = 0; x.save(); ytan(); x.clip(); const g = x.createRadialGradient(-22, -26, 6, 0, 0, 92); g.addColorStop(0, '#6a4434'); g.addColorStop(.5, '#38201a'); g.addColorStop(1, '#170c0a'); x.fillStyle = g; x.fillRect(-96, -96, 192, 192);
    for (let k = 0; k < 9; k++) { const a = slump(k, 8) * TAU, r = 50 * slump(k, 9) ** .5; x.fillStyle = 'rgba(10,5,4,.55)'; x.beginPath(); x.ellipse(cos(a) * r, sin(a) * r, 6 + 9 * slump(k, 10), 5 + 6 * slump(k, 11), a, 0, TAU); x.fill(); }
    for (const [b, f] of [[9, 'rgba(255,70,0,.35)'], [4.5, 'rgba(255,130,20,.85)'], [1.8, '#ffe9a0']]) { x.strokeStyle = f; x.lineWidth = b; x.lineCap = 'round'; for (let k = 0; k < 7; k++) { let a = k / 7 * TAU + slump(k, 21), px = cos(a) * 9, py = sin(a) * 9; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 6; j++) { a += (slump(k, j, 22) - .5) * 1.3; px += cos(a) * 15; py += sin(a) * 15; x.lineTo(px, py); } x.stroke(); } }
    x.restore();
  });
  // eldklotets svans: huvudet i högra änden
  svans = duk(512, 96, x => { const d = x.createImageData(512, 96); for (let i = 0; i < 512; i++) { const u = 1 - i / 511; for (let j = 0; j < 96; j++) { const br = .16 + .84 * u ** .6, n = .75 + .25 * sin(i * .11 + 2 * sin(j * .16) + sin(i * .043 + j * .09) * 2.4), v = abs(j - 47.5) / 48 / br, e = max(0, 1 - v * v) ** 1.6 * (1 - u) ** 1.25 * mix(n, 1, 1 - u), h = max(0, 1 - (v * 2.4) ** 2) * (1 - u) ** 2.2, o = (j * 512 + i) * 4; d.data[o] = 255; d.data[o + 1] = klamp(70 + 150 * e + 190 * h, 0, 255); d.data[o + 2] = klamp(10 + 40 * e + 200 * h, 0, 255); d.data[o + 3] = 255 * klamp(e * 1.1 + h, 0, 1); } } x.putImageData(d, 0, 0); });
}
const ring = (ctx, x, y, r, a) => { if (a > .01) { ctx.globalAlpha = min(1, a); ctx.drawImage(ringen, x - r, y - r, r * 2, r * 2); } };
// droppar och dimma ur ett frö: samma varje gång, och inget behöver sparas. t = sekunder sedan plasket, vid = hur brett det sprider sig
function plask(ctx, x, y, h, t, n, kraft, vid, fro, a, dim, stor = 1) {
  if (lugnt || t < 0) return; ctx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const s = k => slump(fro, i, k), v = h + (s(1) - .5) * vid, f = kraft * mix(.35, 1, s(2)), vz = kraft * mix(.7, 1.5, s(3)), z = vz * t - 310 * t * t; if (z < 0) continue; ctx.globalAlpha = a * .9 * (1 - klamp(t / .9, 0, 1)); ctx.beginPath(); ctx.arc(x + cos(v) * f * t, y + sin(v) * f * t - z * .55, mix(3, 8, s(4)) * stor, 0, TAU); ctx.fill(); }
  if (dim) for (let i = 0; i < 6; i++) { const s = k => slump(fro, i, k + 20), v = h + (s(1) - .5) * vid * .7, d = kraft * (.15 + .5 * s(2)) * (1 - Math.exp(-t * 2.6)), r = (22 + 60 * s(3) * (.4 + t)) * stor; ctx.globalAlpha = a * dim * (1 - klamp(t / 1.6, 0, 1)) ** 1.5; ctx.drawImage(dis, x + cos(v) * d - r, y + sin(v) * d - r, r * 2, r * 2); }
}

// ---------------- fiskarna som dras till värmen ----------------
const ANTAL = 34, stimtal = new Map(); let fx = 0, fy = 0;
function slumpen(r, n) {      // varje fisks egna tal: banans radie, fart, vinkel och hur den vinglar. Räknas ut en gång för varje plats
  const id = r.i + '|' + n; let t = stimtal.get(id); if (t) return t; if (stimtal.size > 40) stimtal.clear(); const hall = slump(r.i, n, 3) < .5 ? 1 : -1;
  t = Array.from({ length: ANTAL }, (_, i) => { const s = k => slump(r.i, n, i, k), rad = 135 + 190 * Math.sqrt(s(1)); return { rad, w: (.46 - .22 * rad / 325) * hall, a: s(2) * TAU, b: s(3) * TAU, c: s(4) * TAU, d: s(5) * TAU, djup: s(6), f: s(9) }; }); stimtal.set(id, t); return t;
}
function fisken(q, o, T, in_) { const a = o.a + o.w * T, u = (o.rad + 420 * (1 - in_)) * (1 + .13 * sin(T * .43 + o.b)); fx = q.x + cos(a) * u + 14 * sin(T * .9 + o.c); fy = q.y + sin(a) * u * .86 + 14 * cos(T * .8 + o.d); }
function ritaStim(ctx, q, T, a, natt) {
  const m = ctx.getTransform(), K = m.a, in_ = sstep(3, 24, q.sedan), a2 = a * sstep(3, 16, q.sedan); if (a2 < .02) return; T = T % 1e5;
  for (const o of slumpen(q.r, q.n)) {
    const bl = mod(T * .21 + o.f * 7, 1) * 7, blank = sstep(0, .12, bl) * (1 - sstep(.12, .42, bl)); fisken(q, o, T, in_); const x = fx, y = fy; fisken(q, o, T + .06, in_); const dx = fx - x, dy = fy - y, k = (1.0 + .8 * o.f) * (1 - .22 * o.djup) * K / (hypot(dx, dy) || 1), c = dx * k, s = dy * k, bild = floor(mod(T * (2.1 + o.f) + o.f * 8, 1) * 8); ctx.setTransform(c, s, -s, c, K * x + m.e, K * y + m.f);
    ctx.globalAlpha = a2 * (.74 - .38 * o.djup); ctx.drawImage(fiskar, bild * 72, 0, 72, 30, -36, -15, 72, 30); if (blank > .05 && natt < .5) { ctx.globalAlpha = a2 * blank * .6 * (1 - .6 * o.djup); ctx.drawImage(fiskar, bild * 72, 30, 72, 30, -36, -15, 72, 30); }
  }
  ctx.setTransform(m);
}
const flimra = (T, i) => .86 + .08 * sin(T * 3.1 + i) + .06 * sin(T * 7.7 + i * 2.3), het = q => q.a * (.62 + .38 * Math.exp(-q.sedan / 30));      // hur starkt den glöder: mest i början
const rund = (ctx, bild, x, y, r, a) => { if (a > .008) { ctx.globalAlpha = min(1, a); ctx.drawImage(bild, x - r, y - r, r * 2, r * 2); } };
function ritaGlod(ctx, q, T, a, natt) {      // skenet i vattnet, stenen och bitarna runt den
  const h = het(q), f = lugnt ? .94 : flimra(T % 1e4, q.r.i), v = slump(q.r.i, q.n, 2) * TAU; ctx.globalCompositeOperation = 'lighter'; rund(ctx, glod, q.x, q.y, 330 * f, a * h * mix(.34, .55, natt)); rund(ctx, glod, q.x, q.y, 170 * f, a * h * .55); ctx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(v); ctx.globalAlpha = a * (q.sedan > PASS ? q.a : 1) * .92; ctx.drawImage(sten, -62, -62, 124, 124); ctx.restore();
  for (let i = 0; i < 9; i++) { const s = k => slump(q.r.i, q.n, i, k), w = s(1) * TAU, d = 74 + 120 * s(2), r = 5 + 9 * s(3), x = q.x + cos(w) * d, y = q.y + sin(w) * d; ctx.globalAlpha = a * .8 * q.a; ctx.fillStyle = '#22130f'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .8, w, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; rund(ctx, glod, x, y, r * 3.6, a * h * .6 * f); ctx.globalCompositeOperation = 'source-over'; }
}
function ritaBubblor(ctx, q, T, a) {      // det kokar: bubblor som stiger och spricker vid ytan
  if (lugnt) return; const k = a * q.a; for (let i = 0; i < 16; i++) { const p = 1.1 + 1.2 * slump(q.r.i, i, 7), n = floor(T / p + i * .37), t = T / p + i * .37 - n, s = k => slump(q.r.i, n, i, k), v = s(1) * TAU, d = 105 * Math.sqrt(s(2)), x = q.x + cos(v) * d, y = q.y + sin(v) * d; if (t < .7) { const r = mix(2, 7 + 5 * s(3), t / .7); ctx.globalAlpha = k * .55 * sstep(0, .2, t); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); } else ring(ctx, x, y, 10 + 46 * (t - .7) / .3, k * .5 * (1 - (t - .7) / .3)); }
}
function ritaAnga(ctx, q, T, a) {      // ånga som driver med vinden
  if (lugnt) return; for (let i = 0; i < 7; i++) { const p = 5.5 + i * .5, u = mod(T / p + i / 7, 1), n = floor(T / p + i / 7), s = k => slump(q.r.i, n, i, k), v = s(1) * TAU, r = 40 + 120 * u, x = q.x + cos(v) * 50 * s(2) + 130 * u, y = q.y + sin(v) * 40 * s(2) - 190 * u; rund(ctx, dis, x, y, r, a * q.a * (.20 + .22 * Math.exp(-q.sedan / 14)) * sstep(0, .18, u) * (1 - u) ** 1.2); }
}
// eldklotet: u = 0 när det syns först, 1 när det slår i vattnet. Det kommer uppifrån, från höger eller vänster
function ritaFall(ctx, r, n, u, a) {
  const [x0, y0] = platsen(r, n), sida = slump(r.i, n, 41) < .5 ? -1 : 1, v = atan2(1900, -sida * (900 + 700 * slump(r.i, n, 42))), w = u ** 1.35, d = 2350 * (1 - w), x = x0 - cos(v) * d, y = y0 - sin(v) * d, k = mix(1.9, 1, w); ctx.globalCompositeOperation = 'lighter'; rund(ctx, glod, x0, y0, 120 + 520 * w, a * .55 * w ** 2);
  ctx.save(); ctx.translate(x, y); ctx.rotate(v); ctx.globalAlpha = a; ctx.drawImage(svans, -1050 * k, -62 * k, 1090 * k, 124 * k); ctx.globalAlpha = a * .55; ctx.drawImage(svans, -700 * k, -110 * k, 745 * k, 220 * k); ctx.restore(); rund(ctx, glod, x, y, 210 * k, a * .85); rund(ctx, dis, x, y, 62 * k, a); rund(ctx, dis, x, y, 40 * k, a);
  if (!lugnt) for (let i = 0; i < 22; i++) { const s = k => slump(r.i, n, i, k), b = s(1) * 1000 * k + 40, t = (s(2) - .5) * (60 + b * .16), g = 1 - b / (1040 * k); rund(ctx, glod, x - cos(v) * b - sin(v) * t, y - sin(v) * b + cos(v) * t, (7 + 14 * s(3)) * k, a * g * (.5 + .5 * sin(u * 60 + i))); } ctx.globalCompositeOperation = 'source-over';
}
function ritaNedslag(ctx, q, a) {      // plasket, de stora ringarna, blixten och ångmolnet när den slår i
  const t = q.sedan; if (t > 6) return; for (const [f0, r1, k, l] of [[0, 420, .95, 2.4], [.16, 300, .7, 2.2], [.42, 560, .5, 3.2], [.8, 460, .35, 3]]) if (t > f0 && t < f0 + l) ring(ctx, q.x, q.y, 30 + r1 * (1 - (1 - (t - f0) / l) ** 1.7), a * k * (1 - (t - f0) / l) ** 1.2);
  plask(ctx, q.x, q.y, 0, t, 90, 430, TAU, q.n * 31 + q.r.i, a, 0, 1.7); plask(ctx, q.x, q.y, 0, t, 60, 240, TAU, q.n * 31 + q.r.i + 7, a, 0, 1.3);
}
function ritaMoln(ctx, q, a) { const t = q.sedan; if (t < 7) for (let i = 0; i < 16; i++) { const s = k => slump(q.n, i, k + 60), v = s(1) * TAU, d = (40 + 300 * s(2)) * (1 - Math.exp(-t * 1.7)), r = 70 + 150 * s(3) * (.35 + min(1, t * .8)); rund(ctx, dis, q.x + cos(v) * d + 16 * t, q.y + sin(v) * d * .8 - 26 * t, r, a * .55 * (1 - t / 7) ** 1.6 * sstep(0, .15, t)); } if (t < .5) { ctx.globalCompositeOperation = 'lighter'; rund(ctx, glod, q.x, q.y, 760, a * (1 - t / .5) ** 1.5); rund(ctx, dis, q.x, q.y, 300, a * (1 - t / .5) ** 2); ctx.globalCompositeOperation = 'source-over'; } }

function ritaDino(ctx, f, d, T, a, natt) {
  const q = dinon(f, d, T), A = ARK[f.sort]; q.k *= KARTA; const i = q.steg >= 0 ? floor(q.steg * 8) % 8 : 8 + round(q.ner * (A.b.length - 9)), h = f.S.hojd * q.k * .5 * lang, r = q.k * A.b[8][0] / A.px * .38; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.h); ctx.globalAlpha = a * .34; ctx.drawImage(moln, -r, -r * .42, r * 2, r * .84); ctx.restore();
  for (const k of [.45, 1]) skugga(ctx, f.sort, i, q.x - ljusX * h * k, q.y - ljusY * h * k, q.h, q.k, a * .24 * min(1, styrka) * (1 - .6 * natt)); rita(ctx, f.sort, i, q.x, q.y, q.h, q.k, a);
}

// ---------------- varje bild ----------------
let fore = 0, T = 0, dt = 0, glodar = [], faller = [], flockar = [];
function stega(t, b) { if (t === fore) return; dt = klamp(t - fore, 0, .1); fore = t; T = klocka(); undvik(b, T); }
const TWIST = window.TWIST = {
  under(ctx, t, b) {
    if (b.zoom >= 2) return; stega(t, b); glodar = []; faller = []; const a = nara(b), natt = morker();
    for (const r of REVIR) if (oppet(r.o)) { for (const q of glodande(r, T)) if (syns(b, q.x, q.y, 520)) glodar.push(q); const [n, s] = lagetNu(r, T), u = 1 - (PASS - s) / FALL; if (u > 0 && !lugnt) { const [x, y] = platsen(r, n + 1); if (syns(b, x, y, 2400)) faller.push([r, n + 1, u]); } }
    flockar = FLOCKAR.filter(f => syns(b, f.x, f.y, f.r)); if (!glodar.length && !flockar.length && !faller.length) return; if (!ringen) smabilder(); ljuset(); ctx.save();
    for (const q of glodar) { ritaGlod(ctx, q, T, a, natt); ritaStim(ctx, q, T, a * q.a * (1 - .35 * natt), natt); ritaBubblor(ctx, q, T, a); if (!lugnt) ritaNedslag(ctx, q, a); }
    if (flockar.length && framme()) for (const f of flockar) { motVattnet(f, b); for (const d of f.D) ritaDino(ctx, f, d, T, a, natt); }
    ctx.restore();
  },
  rita(ctx, t, b) {      // ovanpå nattens mörker: glöden lyser upp vattnet
    const natt = morker(), a = nara(b) * sstep(.25, .9, natt); if (a < .02 || b.zoom >= 2 || !ringen || !glodar.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const q of glodar) { const f = flimra(T % 1e4, q.r.i), h = het(q); rund(ctx, glod, q.x, q.y, 420 * f, a * h * .42); rund(ctx, glod, q.x, q.y, 120 * f, a * h * .75); } ctx.restore();
  },
  over(ctx, t, b) {
    const a = nara(b); if (a < .01 || b.zoom >= 2 || !ringen || !glodar.length && !faller.length) return; ctx.save(); for (const q of glodar) { ritaAnga(ctx, q, T, a); if (!lugnt) ritaMoln(ctx, q, a); } for (const [r, n, u] of faller) ritaFall(ctx, r, n, u, a); ctx.restore();
  },
  // vid meteoren nappar det snabbare och lite finare. Platsen gäller hela kastet, även om en ny faller under tiden
  plats(p, x, y) { return vid(x, y) ? { niva: 'vanlig', namn: 'Vanlig plats', ...p, napp: (p && p.napp || 1) * BONUS.napp, storlek: (p && p.storlek || 1) * BONUS.storlek, meteor: true } : p; },
  vikt(om, pl) { if (!pl || !pl.meteor || !om || !om.lista) return () => 1; const r = Object.fromEntries(om.lista.map(x => [x.art.id, x.r])); return id => BONUS.art[r[id]] || 1; },
  // i 3D-vyn: dinosaurierna går på stranden där de går på kartan, glöden och ångan syns framför båten, och nya meteorer faller från himlen
  bygg3D(THREE, w) {
    const { scene, speglad, plaska, tona, U } = w, grupp = new THREE.Group(); scene.add(grupp); if (!ringen) smabilder(); const FORMER = {}, V = Math.exp;
    // huden: fjäll och rynkor ur en liten bild, som läggs på från tre håll efter var på kroppen punkten är, så att den följer med när den går
    const LJUSHET = { langhals: [2.3, 2.2, 1.95], rex: [2.35, 2.05, 1.75], trehorning: [1.6, 1.5, 1.34], plattodla: [2.15, 2.05, 1.8], hornkam: [1.7, 1.62, 1.45] }; let hud = null;
    const hudpa = mat => { if (!hud) { hud = new THREE.CanvasTexture(hudbild()); hud.wrapS = hud.wrapT = THREE.RepeatWrapping; hud.anisotropy = 4; } mat.onBeforeCompile = s => {
      s.uniforms.uHud = { value: hud }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHudP, vHudN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHudP = position; vHudN = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uHud; varying vec3 vHudP, vHudN;\nfloat hudVid(vec3 p, vec3 w) { return dot(w, vec3(texture2D(uHud, p.zy).g, texture2D(uHud, p.xz + .37).g, texture2D(uHud, p.xy + .71).g)); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 hw = pow(abs(normalize(vHudN)) + .001, vec3(4.)); hw /= hw.x + hw.y + hw.z; float hl = 1. - .8 * smoothstep(.52, .78, min(vColor.r, vColor.g)); diffuseColor.rgb *= mix(vec3(1.), vec3((.52 + .96 * hudVid(vHudP * .9, hw)) * (.84 + .32 * hudVid(vHudP * .11 + .5, hw))), hl);'); };
      return mat; };
    function hamta(sort) {      // en fil per sort, när en flock är i närheten
      if (FORMER[sort]) return FORMER[sort]; const F = FORMER[sort] = { mesh: [], klar: false };
      F.hamtas = fetch(window.VARLD.bild(`twist/${sort}.bin`)).then(r => r.ok ? r.arrayBuffer() : null).then(d => {
        if (!d) return; const m = new Uint32Array(d, 0, 1)[0], { n, i, former } = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, m))), jamn = x => x + 3 & ~3, start = 4 + m + former * jamn(n * 6);      // punkterna i filen är x framåt, y åt vänster och z upp
        const P = k => { const q = new Int16Array(d, 4 + m + k * jamn(n * 6), n * 3), ut = new Float32Array(n * 3); for (let j = 0; j < n * 3; j += 3) { ut[j] = q[j] / 2000; ut[j + 1] = q[j + 2] / 2000; ut[j + 2] = -q[j + 1] / 2000; } return new THREE.BufferAttribute(ut, 3); };
        const g = new THREE.BufferGeometry(), f = new Uint8Array(d, start, n * 3), c = new Float32Array(n * 3); for (let j = 0; j < c.length; j++) c[j] = (f[j] / 255) ** 1.55; g.setAttribute('position', P(0)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(d, start + jamn(n * 3), i), 1)); g.computeVertexNormals(); g.morphAttributes.position = Array.from({ length: former - 1 }, (_, k) => P(k + 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3;
        const mat = hudpa(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(...LJUSHET[sort]) })); for (let k = 0; k < 4; k++) { const o = speglad(new THREE.Mesh(g, mat)); o.visible = false; grupp.add(o); F.mesh.push(o); } F.klar = true;
      }).catch(() => { delete FORMER[sort]; }); return F;
    }
    const plan = (n, m) => Array.from({ length: n }, () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m()); o.visible = false; grupp.add(o); return { o, t: 99, lang: 1 }; }), text = c => new THREE.CanvasTexture(c), ljus = map => () => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false }), gT = text(glod), dT = text(dis), rT = text(ringen), sT = text(svans);
    const skT = text(moln), skuggor = plan(8, () => new THREE.MeshBasicMaterial({ map: skT, transparent: true, depthWrite: false, opacity: .5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), sken = plan(2, ljus(gT)), puffar = plan(16, () => tona(new THREE.MeshBasicMaterial({ map: dT, transparent: true, depthWrite: false, opacity: 0 }))), ringar = plan(10, () => tona(new THREE.MeshBasicMaterial({ map: rT, transparent: true, depthWrite: false, opacity: 0 }))), klot = plan(3, ljus(gT)), eld = plan(2, ljus(sT));
    for (const q of [...skuggor, ...sken, ...ringar]) q.o.geometry.rotateX(-PI / 2); for (const q of [...sken, ...ringar]) q.o.renderOrder = 1; for (const q of eld) q.o.geometry.translate(-.5, 0, 0);
    const ringa = (x, z, r, a, lang = 2.2) => { const q = ringar.find(q => q.t > q.lang); if (q) Object.assign(q, { t: 0, x, z, r, a, lang }); }, puffa = (x, z, v, k, lang = 2.6) => { const q = puffar.find(q => q.t > q.lang); if (q) Object.assign(q, { t: 0, x, z, v, k, lang }); };
    const fiskTex = text(duk(72, 30, x => x.drawImage(fiskar, 0, 0, 72, 30, 0, 0, 72, 30))), SKUGGOR = 18, sk = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, .42).rotateX(-PI / 2), tona(new THREE.MeshBasicMaterial({ map: fiskTex, transparent: true, depthWrite: false, opacity: .5 })), SKUGGOR); sk.renderOrder = 1; sk.frustumCulled = false; sk.visible = false; grupp.add(sk); const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P0 = new THREE.Vector3(), S0 = new THREE.Vector3(), UPP = new THREE.Vector3(0, 1, 0), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), C3 = new THREE.Vector3();
    let dju = 0, nastaPuff = 0, nastaRing = 0, slog = '';
    return { FORMER, sk, eld, klar: () => Promise.all(Object.values(FORMER).map(F => F.hamtas)), uppdatera(t, { p, stod, fas }) {
      const b = window.__bat, inne = p > .3 && !!stod; grupp.visible = inne; if (!inne) { dju = 0; return; } stega(t, b); const ca = cos(stod.a), sa = sin(stod.a), natt = morker(), pl = b.fiske.plats, bx = stod.x / U, by = stod.y / U;
      // dinosaurierna
      let sn = 0; for (const s in FORMER) FORMER[s].n = 0;
      for (const f of FLOCKAR) if (hypot(f.x - bx, f.y - by) < f.r + 5200) { const F = hamta(f.sort); if (!F.klar) continue; motVattnet(f, b); for (const d of f.D) { const o = F.mesh[F.n]; if (!o) break; const q = dinon(f, d, T), x = q.x * U, z = q.y * U; if (hypot(x - stod.x, z - stod.y) > 210) continue; F.n++; const y = w.hojdVid(x, z), M = o.morphTargetInfluences; o.visible = true; o.position.set(x, y - .06, z); o.rotation.y = -q.h; o.scale.setScalar(q.k); M.fill(0); if (q.steg >= 0) { const u = q.steg * 4, i = floor(u) % 4; M[i] = 1 - (u - floor(u)); M[(i + 1) % 4] += u - floor(u); } else M[4] = q.ner; const g = skuggor[sn++]; if (g) { const r = o.geometry.boundingSphere.radius * q.k; g.o.visible = true; g.o.position.set(x, y + .10, z); g.o.rotation.y = -q.h; g.o.scale.set(r * 1.5, 1, r * .62); g.o.material.opacity = .55 * (1 - .5 * natt); } } }
      for (const s in FORMER) for (let i = FORMER[s].n; i < FORMER[s].mesh.length; i++) FORMER[s].mesh[i].visible = false; for (; sn < skuggor.length; sn++) skuggor[sn].o.visible = false;
      // glöden framför båten, som andas och bubblar
      const mal = pl && pl.meteor ? 1 : 0, cx = stod.x + ca * 10.5, cz = stod.y + sa * 10.5; dju += (mal - dju) * (1 - V(-dt * 1.4)); const f = lugnt ? .94 : flimra(T % 1e4, 1); sken.forEach((q, i) => { q.o.visible = dju > .02; q.o.position.set(cx, .012 + i * .002, cz); q.o.scale.setScalar([17, 7][i] * f); q.o.material.opacity = dju * [mix(.42, .62, natt), .55][i] * f; });
      if (dju > .4 && !lugnt) { if (t > nastaPuff) { nastaPuff = t + .42; const v = slump(floor(t * 10), 1) * TAU, d = 2.4 * slump(floor(t * 10), 2); puffa(cx + cos(v) * d, cz + sin(v) * d, v, .8 + slump(floor(t * 10), 3)); } if (t > nastaRing) { nastaRing = t + .24; const v = slump(floor(t * 10), 4) * TAU, d = 3 * Math.sqrt(slump(floor(t * 10), 5)); ringa(cx + cos(v) * d, cz + sin(v) * d, .5 + .5 * slump(floor(t * 10), 6), .5, 1.1); } }
      // en ny meteor faller från himlen
      let fall = null, slag = null; if (!lugnt) for (const r of REVIR) if (oppet(r.o)) { const [n, s] = lagetNu(r, T), u = 1 - (PASS - s) / FALL, ny = u > 0, [x, y] = platsen(r, ny ? n + 1 : n), d = hypot(x - bx, y - by) * U; if (d > 420) continue; if (!ny && s < .9 && (!slag || d < slag.d)) slag = { x: x * U, z: y * U, s, d }; if (ny) fall = { r, n: n + 1, u, x: x * U, z: y * U, d }; else if (s < .6 && slog !== r.i + '|' + n && d < 300) { slog = r.i + '|' + n; const X = x * U, Z = y * U; for (const [k, v] of [[90, 3.4], [70, 2.4], [40, 1.5]]) plaska(X, .05, Z, k, v); ringa(X, Z, 15, .9, 3); ringa(X, Z, 9, .8, 2.4); for (let i = 0; i < 9; i++) puffa(X + 3 * cos(i * 2.4), Z + 3 * sin(i * 2.4), i * 2.4, 3.2 + slump(i, 9) * 2, 5); } }
      for (const q of klot) q.o.visible = !!(fall || slag); for (const q of eld) q.o.visible = !!fall;
      if (!fall && slag) klot.forEach((q, i) => { const l = 1 - slag.s / .9; q.o.position.set(slag.x, 1.5, slag.z); q.o.quaternion.copy(w.kamera.quaternion); q.o.scale.setScalar([70, 30, 12][i] * (1 + slag.d * .008) * (.6 + .4 * (1 - l * l))); q.o.material.opacity = [.6, .8, 1][i] * l * l; });      // skenet när den slår i vattnet
      if (fall) {
        const k = fall.u ** 1.35, h = slump(fall.r.i, fall.n, 41) < .5 ? -1 : 1, D = 1 - k, nx = -sa, nz = ca; A3.set(fall.x + (nx * h * .75 + ca * .35) * 170 * D, 86 * D + .2, fall.z + (nz * h * .75 + sa * .35) * 170 * D); B3.set((nx * h * .75 + ca * .35) * 170, 86, (nz * h * .75 + sa * .35) * 170).normalize(); const st = 1 + fall.d * .008;
        klot.forEach((q, i) => { q.o.position.copy(A3); q.o.quaternion.copy(w.kamera.quaternion); q.o.scale.setScalar([22, 9, 4][i] * st); q.o.material.opacity = [.55, .9, 1][i]; });
        eld.forEach((q, i) => { q.o.position.copy(A3); C3.copy(w.kamera.position).sub(A3).normalize(); const X = B3.clone().negate(), Y = C3.clone().cross(X).normalize(), Z = X.clone().cross(Y); Mx.makeBasis(X, Y, Z); q.o.quaternion.setFromRotationMatrix(Mx); q.o.scale.set([62, 40][i] * st, [5, 9][i] * st, 1); q.o.material.opacity = [1, .55][i]; });
      }
      for (const q of puffar) { q.t += dt; q.o.visible = q.t < q.lang; if (!q.o.visible) continue; const u = q.t / q.lang, r = (.7 + 2.4 * (1 - (1 - u) ** 2)) * q.k; q.o.position.set(q.x + cos(q.v) * u * .7 * q.k, .3 + r * .32 + u * 1.7 * q.k, q.z + sin(q.v) * u * .7 * q.k); q.o.scale.set(r, r * .9, 1); q.o.quaternion.copy(w.kamera.quaternion); q.o.material.opacity = .30 * (1 - u) ** 1.4 * sstep(0, .12, u); }
      for (const q of ringar) { q.t += dt; q.o.visible = q.t < q.lang; if (!q.o.visible) continue; const u = q.t / q.lang; q.o.position.set(q.x, .016, q.z); q.o.scale.setScalar(.2 + q.r * (1 - (1 - u) ** 1.8)); q.o.material.opacity = q.a * (1 - u) ** 1.4; }
      sk.visible = dju > .02 && p > .7 && fas !== 'upp' && fas !== 'fangst'; if (sk.visible) { sk.material.opacity = .55 * dju * (1 - .3 * natt); const Tk = T % 1e5; for (let i = 0; i < SKUGGOR; i++) { const s = k => slump(i, k, 5), r = 2.2 + 4.4 * s(1), v = (.42 - .045 * r) * (s(2) < .85 ? 1 : -1), a = s(3) * TAU + v * Tk, R1 = r * (1 + .16 * sin(Tk * .5 + s(4) * TAU)), l = .7 + .7 * s(5); P0.set(cx + cos(a) * R1, .018 + i * .0006, cz + sin(a) * R1); Q.setFromAxisAngle(UPP, -(a + (v > 0 ? PI / 2 : -PI / 2) + .16 * sin(Tk * 5 + i))); S0.set(l, 1, l * (1 + .1 * sin(Tk * 6 + i))); sk.setMatrixAt(i, Mx.compose(P0, Q, S0)); } sk.instanceMatrix.needsUpdate = true; }
    } };
  },
  // i konsolen: prova('meteor') flyttar båten till närmaste meteor, prova('nedslag') till nästa ställe strax innan den faller, och prova('rex') till närmaste flock av den sorten. sekunder = hoppa framåt i tiden
  prova(vad, sekunder = 0) {
    flytt += sekunder; const b = window.__bat, T = klocka(), nara = L => L.sort((p, q) => hypot(p[0] - b.bat.x, p[1] - b.bat.y) - hypot(q[0] - b.bat.x, q[1] - b.bat.y))[0], bredvid = (x, y, r) => Array.from({ length: 24 }, (_, k) => [x + r * cos(k * PI / 12), y + r * sin(k * PI / 12)]).sort((a, c) => min(500, b.strand(...c)) - min(500, b.strand(...a)))[0]; let p = null;
    if (SORT[vad]) { const f = FLOCKAR.filter(f => f.sort === vad).sort((f, g) => hypot(f.x - b.bat.x, f.y - b.bat.y) - hypot(g.x - b.bat.x, g.y - b.bat.y))[0]; for (const r of [420, 560, 720, 900]) { p = bredvid(f.x, f.y, r); if (b.strand(...p) > 170) break; } }
    else if (vad) { const r = REVIR.filter(r => oppet(r.o)), n = vad === 'nedslag' ? 1 : 0; p = nara(r.map(r => { const [k, s] = lagetNu(r, T); return [...platsen(r, k + n), PASS - s]; })); if (n) flytt += p[2] - FALL - 2; p = bredvid(p[0], p[1], 330); }
    if (p) { b.bat.x = b.kam.x = p[0]; b.bat.y = b.kam.y = p[1]; b.bat.v = 0; } return p;
  },
  BONUS, NARA, PASS, NEDSLAG, HJORDAR, ARK, klocka, REVIR, FLOCKAR, glodande, platsen, lagetNu, dinon, motVattnet, vid, tid(ms) { flytt = ms; },
};
})();
