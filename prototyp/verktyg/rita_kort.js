// Vykorten på korten när man möter skeppet och när man kommer fram (resa.js): img/varldar/<id>/kort.webp för alla världar, även Norden, 640 x 420. De tas i
// spelets egen 3D-vy med filmgrafik, från en plats på kartan, med en av världens båtar i bilden. På korten syns mest mitten i höjdled, och texten ligger längst
// ner till vänster. Kör om när naturen, båtarna eller världens påhitt (twist.js) har ändrats:
//   node prototyp/verktyg/rita_kort.js [värld ...]        ingen värld = alla. Norden heter norden
// Leta fler platser: ändra i KORT. x, y = kamerans plats på kartan, h = höjden i meter, a = åt vilket håll (radianer, 0 = österut, medurs), klocka = tid på dygnet,
// upp = blicken uppåt (negativt: neråt), t = sekunder (flyttar molnen), spegla = vänd bilden, så att båten hamnar till höger om texten. Båten: fram och sida i meter från kameran, v = båtens riktning räknat från kamerans, f = åt vilken sida gubben fiskar (1 eller -1)
const fs = require('fs'), path = require('path');
const KORT = {
  norden: { x: 31716, y: 5180, a: -3.35, h: 2.2, fov: 40, klocka: 19.1, t: 900, batar: [{ typ: 'traeka', fram: 20, sida: -1, v: -1.9, f: -1 }] },               // skärgården en sommarkväll
  nordamerika: { x: 9963, y: 10694, a: -2.5, upp: -.015, h: 2.3, fov: 40, klocka: 9.5, t: 140, spegla: true, batar: [{ typ: 'na_bat2', fram: 22, sida: -4.6, v: 1.9, f: 1 }] },          // Klippiga bergen med snö, och lönnarna i höstfärg
  amazonas: { x: 14676, y: 17495, a: 1.2, upp: -.015, h: 2.3, fov: 42, klocka: 9.5, t: 140, spegla: true, batar: [{ typ: 'am_bat3', fram: 19, sida: -4, v: -1.9, f: -1 }] },          // floden vid Flodbyn, med det gula trädet
  afrika: { x: 29854, y: 13450, a: -.36, upp: -.015, h: 2.2, fov: 36, klocka: 18.6, t: 500, spegla: true, batar: [{ typ: 'af_bat3', fram: 26, sida: -4.8, v: 1.2, f: 1 }] },              // Viktoriasjön med baobabträden och berget med snö på toppen
  korallhavet: { x: 15757, y: 14338, a: 1.1, upp: -.015, h: 2.6, fov: 42, klocka: 9.5, t: 300, spegla: true, batar: [{ typ: 'ko_bat3', fram: 24, sida: -5, v: 1.2, f: 1 }] },            // Clownrevet, med vulkanen långt borta
  urtiden: { x: 6104, y: 24452, a: 3.2, upp: .01, h: 2.2, fov: 43, klocka: 9.5, tid: 1058, batar: [{ typ: 'ur_bat9', fram: 15, sida: 3.5, v: -1.9, f: -1 }] },            // Ormbunkssjön, där långhalsarna går längs vattnet. tid = dinosauriernas klocka (TWIST)
};
const VY = `
window.__kort = {
  async ladda() {                          // samma förberedelser som i spelet medan båten ligger still, fast så fort det går
    const b = B(); b.bat.v = 0; for (let i = 0; i < 4000 && !(varm === 3 && natur.film); i++) { forbered(b); if (i % 5 === 0) await new Promise(r => setTimeout(r)); } return { varm, film: !!film && film.igang, skarpa: natur.film };
  },
  // (x, y) i världsenheter, h = kamerans höjd i meter, a = åt vilket håll (som båtens riktning), upp = blicken uppåt i radianer, fov = grader i höjdled
  async ta({ x, y, h = 2, a, upp = 0, fov = 40, B: W = 1280, H = 840, klocka = 13, t = 40, tid, batar = [] }) {
    const b = B(); if (tid !== undefined) { TWIST.tid(0); TWIST.tid(tid - TWIST.klocka()); } DYGN.prova = klocka; b.bat.x = x; b.bat.y = y; b.bat.h = a; b.ritaNu(t * 1000 + Math.random()); ljusVid = ''; const O = window.Online; O.andra.clear(); uppdateraAndra(t); scene.traverse(o => { if (o.material === bojMat || o.userData.vanlig === bojMat) o.visible = false; });      // båtarna från förra bilden försvinner, och bojarna skymmer utsikten
    // en båt: { typ, fram, sida (meter från kameran), v = riktning räknat från kamerans, f = 1 eller -1 åt vilket håll gubben fiskar, 0 = han ror eller kör }
    batar.forEach(({ typ, fram, sida, v = Math.PI / 2, f = 1 }, i) => { const m = 1 / U, T = window.UTRUSTNING.hitta('bat', typ); if (!T) throw Error('Ingen båt heter ' + typ);
      O.andra.set('kort' + i, { id: 'kort' + i, typ: T, plats: { x: x + (Math.cos(a) * fram - Math.sin(a) * sida) * m, y: y + (Math.sin(a) * fram + Math.cos(a) * sida) * m, h: a + v }, v: 0, alfa: 1, fiske: { fas: f ? 'vantar' : 'ror', t: 1, rodd: .2 }, sida: { x: b.fiskPos ? b.fiskPos.x : -9, y: 0, r: (f || 1) * Math.PI / 2 } }); });
    klart(byggSkog(x * U, y * U)); natur.valj(x * U, y * U, a, a + 3, h); if (natur.vid()) natur.vid().skog = skogVid;
    const ny = karta('nyans', x, y); if (PIX.nyans) vatten.material.uniforms.uDjupF.value.setRGB(ny[0], ny[1], ny[2]); if (natur.vattenVid) natur.vattenVid(x * U, y * U);
    byggResan(); byggTwist(); await new Promise(r => setTimeout(r, 60)); uppdateraLjus();
    R.setPixelRatio(1); R.setSize(W, H, false); kamera.aspect = W / H; kamera.fov = fov; kamera.updateProjectionMatrix(); film.storlek(W, H); vatten.material.uniforms.uRes.value.set(W, H);
    kamera.position.set(x * U, h, y * U); kamera.rotation.set(upp, Math.atan2(-Math.cos(a), -Math.sin(a)), 0); kamera.updateMatrixWorld();
    for (const o of [gubbe, spo, spoLina, arm, lina, egenKropp, batGrupp, foto]) o.visible = false; if (flote) flote.visible = false;
    batGrupp.position.set(1e5, 0, 1e5); himmel.position.copy(kamera.position); himmel.material.uniforms.uT.value = t; vatten.position.set(Math.round(x * U / 100) * 100, 0, Math.round(y * U / 100) * 100);
    for (let i = 0; i < 60 && (i < batar.length + 1 || andraMod.size < batar.length || [...andraMod.values()].some(a => a.typ.bygg && !a.dm)); i++) { uppdateraAndra(t); await new Promise(r => setTimeout(r, 50)); }
    uppdateraAndra(t); uppdateraResan(t); for (let i = 0; i < 2; i++) for (const T of twisten || []) { T.uppdatera(t, { p: 1, stod: { x: x * U, y: y * U, a }, fas: 'vantar' }); if (T.klar) await T.klar(); }      // två gånger: först hämtas det som ligger i närheten (vrak.js)
    scene.fog.near = 120; scene.fog.far = 760; natur.G.uDis.value = 1 / (520 * (natur.VN && natur.VN.sikt || 1)); natur.G.uT.value = t; natur.blick(kamera); fore = t * 1000; rita(); rita();
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(R.domElement, 0, 0); return c.toDataURL('image/png').split(',')[1];
  },
};`;
// filmgrafiken med full skärpa, utan att först prova hur snabbt grafikkortet är, och VY sist i pov3d.js, där den når allt i 3D-vyn
const tillagg = { 'film.js': d => `localStorage.setItem('fiske-film', '1'); localStorage.setItem('fiske-film-steg', '0 ' + Date.now());\n` + d,
  'pov3d.js': d => { const i = d.lastIndexOf('}'); return d.slice(0, i) + VY + d.slice(i); } };
module.exports = { VY: tillagg };
if (require.main === module) (async () => {
  for (const v of process.argv[2] ? process.argv.slice(2) : Object.keys(KORT)) {
    if (!KORT[v]) throw new Error('Inget vykort för ' + v); const { s, rot, stang } = await require('./kartvy.js')(v === 'norden' ? '' : v, { width: 640, height: 420 }, tillagg), l = await s.evaluate(() => window.__kort.ladda()); if (!l.film || !l.skarpa) throw new Error('Filmgrafiken laddades inte: ' + JSON.stringify(l));
    // tas dubbelt så stor och förminskas, så blir kanterna mjuka
    const url = await s.evaluate(async o => { const i = new Image(); i.src = 'data:image/png;base64,' + await window.__kort.ta(o); await i.decode(); const c = document.createElement('canvas'); c.width = 640; c.height = 420; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; if (o.spegla) { k.translate(640, 0); k.scale(-1, 1); } k.drawImage(i, 0, 0, 640, 420); return c.toDataURL('image/webp', .84); }, KORT[v]);
    const ut = path.join(rot, 'img', 'varldar', v); fs.mkdirSync(ut, { recursive: true }); fs.writeFileSync(path.join(ut, 'kort.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(v, Math.round(url.length * .75 / 1024) + ' kB'); await stang();
  }
})().catch(e => { console.error(e); process.exit(1); });
