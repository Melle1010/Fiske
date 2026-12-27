// ================= KARTA: områden, fisktabeller och djup =================
// Kartan ritas av karta/rita_karta.py. Världsenheter: hela världen är 32000 × 22000 (båten är 200 lång).
//
// Det här exponeras (för fiske, byar, upplåsning m.m.):
//   window.OMRADEN               lista med alla 8 områden (nr, id, nyans, namn, vatten, beskrivning, arter)
//                                nyans = vattnets färg på djupet i området (samma som img/nyans.png)
//   window.omradeVid(x, y)       området på en världsposition (även på land: närmaste område)
//   window.arterVid(x, y)        [{ art, r, vikt }] fiskarna som finns där (art = objekt ur window.ARTER)
//   window.djupVid(x, y)         vattendjup 0..1 (0 = land/strandkant, 1 = djupast)
//   window.vassVid(x, y)         hur mycket vass det är där 0..1
//   window.saltVid(x, y)         hur salt vattnet är där 0..1 (0 = sjö, 1 = hav)
//   window.KARTA_PASSAGER        { områdesnamn: [x, y] } en punkt mitt i passagen in till området
//   window.kartaKlar             Promise som löses när kartbilderna är inlästa
//
// varde = fiskarna här är värda så många gånger mer (längre bort = finare fisk, så att det lönar sig att åka vidare).
// Sällsynthet per område: v = vanlig, o = ovanlig, s = sällsynt, m = mycket sällsynt, l = legendarisk.
// vikt = chans i förhållande till de andra arterna på samma ställe (se VIKT).
(() => {
const VIKT = { v: 100, o: 35, s: 10, m: 2.5, l: .5 };

const OMRADEN = [
  { nr: 1, id: 'hemsjon', varde: 1, nyans: '#0d456e', namn: 'Hemsjön', vatten: 'söt',
    beskrivning: 'Lugn, grund sjö med vass och näckrosor. Här börjar man.',
    arter: { abborre: 'v', mort: 'v', gars: 'v', loja: 'v', braxen: 'o', gadda: 'o', sarv: 'o', bjorkna: 'o', sutare: 's',
             ruda: 'o', id: 's', storspigg: 'v', lake: 's', al: 'm', karp: 'm' } },
  { nr: 2, id: 'skogstjarnen', varde: 1, nyans: '#103a2c', namn: 'Skogstjärnen', vatten: 'söt',
    beskrivning: 'Liten brun tjärn mitt i skogen, med en bäck in.',
    arter: { abborre: 'v', ruda: 'v', gadda: 'o', mort: 'o', sutare: 'o', oring: 's', backroding: 's', elritsa: 'v',
             stensimpa: 'o', backnejonoga: 's', smaspigg: 'o', lake: 's' } },
  { nr: 3, id: 'storsjon', varde: 1.15, nyans: '#0a307d', namn: 'Storsjön', vatten: 'söt',
    beskrivning: 'Stor och djup sjö med öar, grund och djupa hålor.',
    arter: { gos: 'o', gadda: 'v', abborre: 'v', braxen: 'v', mort: 'v', sik: 'o', sikloja: 'v', nors: 'v', gars: 'o',
             lake: 'o', asp: 's', id: 'o', farna: 'o', faren: 's', stam: 's', vimma: 's', bjorkna: 'o', mal: 'm',
             lax: 'm', sandkrypare: 'o' } },
  { nr: 4, id: 'myrtjarnen', varde: 1.3, nyans: '#2c220e', namn: 'Myrtjärnen', vatten: 'söt',
    beskrivning: 'Grund, mörk tjärn i myren. Mycket vass.',
    arter: { ruda: 'v', sutare: 'v', gadda: 'o', abborre: 'o', silverruda: 'o', karp: 's', gronling: 's', nissoga: 's',
             smaspigg: 'v', storspigg: 'o', al: 's', mort: 'o' } },
  { nr: 5, id: 'langsjon', varde: 1.45, nyans: '#08545c', namn: 'Långsjön', vatten: 'söt',
    beskrivning: 'Lång, klar och kall sjö nedanför fjällen.',
    arter: { sik: 'v', harr: 'o', oring: 'o', roding: 's', gadda: 'o', abborre: 'v', lake: 'o', sikloja: 'v',
             regnbage: 's', hornsimpa: 's', stensimpa: 'o', flodnejonoga: 's', nors: 'o', stor: 'l' } },
  { nr: 6, id: 'fjallsjon', varde: 1.1, nyans: '#046482', namn: 'Fjällsjön', vatten: 'söt',
    beskrivning: 'Kristallklar, djup sjö högt upp bland fjällen.',
    arter: { roding: 'v', oring: 'v', harr: 'o', backroding: 'o', kanadaroding: 's', elritsa: 'v', bergsimpa: 'o',
             lake: 's', sik: 'o', regnbage: 's' } },
  { nr: 7, id: 'skargarden', varde: 2.6, nyans: '#264a3c', namn: 'Skärgården', vatten: 'bräckt',
    beskrivning: 'Kobbar, skär och berghällar. Bräckt vatten där sjö möter hav.',
    arter: { sill: 'v', skarpsill: 'v', abborre: 'v', gadda: 'o', sik: 'o', skrubbskadda: 'v', piggvar: 's', torsk: 'o',
             hornfisk: 'o', tanglake: 'o', rotsimpa: 'o', stenbit: 's', al: 's', oring: 's', lax: 's', tangspigg: 'o',
             svart_smorbult: 'o', svartmunnad_smorbult: 'o', sandstubb: 'v', lerstubb: 'o', tangsnalla: 's',
             mindre_havsnal: 'o', storspigg: 'v', nors: 'o', berggylta: 'o', stensnultra: 'o', skarsnultra: 'o',
             grassnultra: 's', blagylta: 's', ringbuk: 's', tejstefisk: 's', majfisk: 'm', staksill: 's',
             havsnejonoga: 's', gos: 's', hornsimpa: 's', smaspigg: 'o', flodnejonoga: 's' } },
  { nr: 8, id: 'havet', varde: 3, nyans: '#061e4e', namn: 'Havet', vatten: 'salt',
    beskrivning: 'Öppet, djupt hav bortom skärgården. Här finns de största fiskarna.',
    arter: { torsk: 'v', makrill: 'v', sill: 'v', vitling: 'v', kolja: 'o', sej: 'o', lyrtorsk: 'o', rodspatta: 'v',
             langa: 's', tonfisk: 'l', halleflundra: 'm', sjotunga: 's', havskatt: 's', knot: 'o', fjarsing: 'o',
             skaggtorsk: 'o', smatorsk: 'o', brosme: 's', kummel: 's', blalanga: 'm', paddtorsk: 's', kolmule: 'o',
             fyrtommad_skarlanga: 's', slatvar: 's', bergskadda: 's', rodtunga: 's', lerskadda: 'o', sandskadda: 'o',
             glasvar: 's', ansjovis: 's', sardin: 's', taggmakrill: 'o', glyskolja: 's', sjustralig_smorbult: 's',
             tobis: 'v', tobiskung: 's', oxsimpa: 's', rodknot: 's', storre_havsnal: 's', marulk: 'm', pigghaj: 's',
             hagal: 's', smafl_rodhaj: 's', habrand: 'm', brugd: 'l', klorocka: 's', knaggrocka: 's', havsmus: 's',
             havsabborre: 'm', multe: 's', sankt_persfisk: 'm', kungsfisk: 'm', silverfisk: 'm', parlemorfisk: 'm',
             sjokock: 's', klumpfisk: 'l', stor: 'l', lax: 's', piggvar: 's', berggylta: 'o' } },
];

if (window.SPRAK) window.SPRAK.lista(OMRADEN, 'namn', 'beskrivning');      // på engelska om spelet är det (sprak.js)
const NORDENS_VIKT = { ...VIKT };
if (window.VARLD) {      // en annan värld har egna områden (varld.js), ovanligare arter (vikt), och några av de sällsynta är mycket sällsynta (svara), så att det alltid finns någon kvar att leta efter
  window.VARLD.byt(OMRADEN, 'omraden'); Object.assign(VIKT, window.VARLD.data.vikt);
  for (const id of (window.VARLD.data.svara || '').split(' ')) for (const o of OMRADEN) if (o.arter[id] === 's') o.arter[id] = 'm';
}
window.OVANLIG = r => VIKT[r] / NORDENS_VIKT[r];      // så mycket ovanligare en sådan art är här än i Norden (fiskhandlaren följer det, byte.js)

// gör om { id: 'v' } till [{ art, r, vikt }] när artlistan finns (okända id hoppas över)
const perId = {};
for (const a of window.ARTER || []) perId[a.id] = a;
for (const o of OMRADEN) {
  o.lista = Object.entries(o.arter).filter(([id, r]) => r && perId[id]).map(([id, r]) => ({ art: perId[id], r, vikt: VIKT[r] }));
  o.arter = Object.fromEntries(o.lista.map(x => [x.art.id, x.r]));
}

// ---------------- kartbilderna: områden (omraden.png) och vatten (vatten.png) ----------------
const NRSTEG = window.VARLD && !window.VARLD.hemma ? 15 : 30;      // omraden.png: områdets nummer gånger det här (de andra världarna har upp till 16 områden)
const VE = 40;          // världsenheter per pixel i de små kartbilderna (800 × 550)
let OW = 0, OH = 0, OMR = null, VATTEN = null;
function lasBild(src) {
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      ok({ w: c.width, h: c.height, px: x.getImageData(0, 0, c.width, c.height).data });
    };
    im.onerror = () => ok(null);
    im.src = src;
  });
}
const klar = Promise.all(['omraden.png', 'vatten.png'].map(f => lasBild(window.VARLD ? window.VARLD.bild(f) : 'img/' + f))).then(([o, v]) => {
  if (o) {
    OW = o.w; OH = o.h; OMR = new Uint8Array(OW * OH);
    for (let i = 0; i < OMR.length; i++) OMR[i] = Math.round(o.px[i * 4] / NRSTEG);
  }
  if (v) VATTEN = v;
});

const cell = (x, y) => {
  const gx = Math.max(0, Math.min(OW - 1, Math.floor(x / VE))), gy = Math.max(0, Math.min(OH - 1, Math.floor(y / VE)));
  return gy * OW + gx;
};
function omradeVid(x, y) {
  if (!OMR) return OMRADEN[0];
  return OMRADEN[(OMR[cell(x, y)] || 1) - 1];
}
function kanal(x, y, k) {
  if (!VATTEN) return 0;
  const w = VATTEN.w, h = VATTEN.h;
  const gx = Math.max(0, Math.min(w - 1.001, x / VE - .5)), gy = Math.max(0, Math.min(h - 1.001, y / VE - .5));
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, p = VATTEN.px, i = (iy * w + ix) * 4 + k;
  return ((p[i] * (1 - fx) + p[i + 4] * fx) * (1 - fy) + (p[i + w * 4] * (1 - fx) + p[i + w * 4 + 4] * fx) * fy) / 255;
}

window.OMRADEN = OMRADEN;
window.omradeVid = omradeVid;
window.arterVid = (x, y) => omradeVid(x, y).lista;
window.djupVid = (x, y) => kanal(x, y, 1);
window.vassVid = (x, y) => kanal(x, y, 0);
window.saltVid = (x, y) => kanal(x, y, 2);
window.kartaKlar = klar;
// en punkt mitt i passagen IN till varje område (världsenheter), för spärrar/upplåsning
window.KARTA_PASSAGER = {
  'Skogstjärnen': [4800, 12000],     // Hembäcken
  'Storsjön': [10500, 14000],        // Lillån
  'Myrtjärnen': [14700, 16500],      // Kärrdiket
  'Långsjön': [11500, 8000],         // Forsån
  'Fjällsjön': [8400, 4450],         // Fjällbäcken
  'Skärgården': [21500, 12600],      // Storälven
  'Havet': [27900, 11000],           // gränsen skärgård/hav går ungefär längs x = 27900 (från norr till söder)
};
if (window.VARLD && !window.VARLD.hemma) window.KARTA_PASSAGER = Object.fromEntries(OMRADEN.filter(o => o.passage).map(o => [o.namn, o.passage]));
})();
