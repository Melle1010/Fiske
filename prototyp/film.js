// ================= FILMGRAFIK: det höga grafikläget i 3D-vyn =================
// Så ser 3D-vyn ut för alla, och det finns inget att välja på. Spelet byter aldrig till vanlig grafik för att telefonen är långsam, utan anpassar
// filmgrafiken:
//   1. Första gången ritas några osynliga bilder medan båten ligger still, och telefonen tar tid på dem (U.prova). Den börjar i ett mellansteg (START) och går uppåt
//      så länge det går fort nog, annars neråt. Förr började den högst upp, och då hackade kartan på långsamma telefoner medan de provades.
//   2. Medan man fiskar mäts varje bild (U.matt), för en telefon kan bli varm och långsam. Då sänks skärpan också. Speglingarna är alltid kvar.
//   3. Telefoner med lite minne har samma bilder på träden som den vanliga grafiken (latt nedan). Så ser det också ut medan de skarpa bilderna hämtas.
//   4. Medan filmgrafiken används ligger en lapp i localStorage. Kraschar sidan ligger lappen kvar, och nästa gång används de lättare bilderna. Kraschar
//      det ändå blir det vanlig grafik i en månad, annars skulle spelet inte gå att öppna på den telefonen. Sedan får den en ny chans.
//      I Android-appen (appen.js) räknas det bara som en krasch när sidan börjar om inom några sekunder, för det gör appen själv efter en krasch. Stänger man
//      appen med ett svep hinner lappen nämligen inte tas bort, och förr fick man då sämre grafik fast inget hade kraschat.
// Svaret sparas (localStorage, inte det sparade spelet), så att telefonen inte prövas om vid varje start.
//
// Samma värld och samma spel som vanligt, men med skarpare träd, mark och moln, riktiga skuggor, botten som syns genom vattnet, dis och
// morgondimma, och en bild som behandlas som i en film: ljus som bländar, strålar från solen, mjuka toppar och lite korn.
(() => {
const NYCKEL = 'fiske-film', STEGET = 'fiske-film-steg', LATT = 'fiske-film-latt', LAPP = 'fiske-film-igang';
const las = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const skriv = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const APP = !!window.FiskeApp, APPEN = 'fiske-film-app';      // det som räknades som krascher i appen före den 2 januari 2027 var ofta bara svep: glöm det en gång
if (APP && !las(APPEN)) { for (const k of [NYCKEL, LATT, STEGET, LAPP]) skriv(k, null); skriv(APPEN, '1'); }

// upplösningen i de olika stegen: [skärmens punkter per punkt (högst), kantutjämning, spegelbildens storlek, skuggornas storlek, miljoner punkter (högst)]
const STEG = [[2.5, 4, .8, 3072, 3.2], [2, 4, .7, 3072, 2.4], [1.5, 4, .65, 2048, 1.5], [1.15, 2, .7, 2048, .9], [.9, 2, .75, 1024, .55]], SISTA = STEG.length - 1, START = 2;
const MJUKT = 1000 / 34, SEG = 1000 / 27;  // ms per bild: långsammare än MJUKT ger mindre skärpa. Är det snabbare än SEG och hjälper det inte att sänka får skärpan vara kvar
const PROV_BRA = 24;                       // så många ms får en osynlig bild ta. De ritas utan att vänta på skärmen
const DAGAR = 7 * 864e5;                   // så länge gäller en sänkt skärpa. Sedan prövas steget över igen, för telefonen var kanske bara varm
const VILA = 30 * 864e5;                   // så länge har en telefon där spelet har kraschat två gånger vanlig grafik
const RACKVIDD = 78;                       // meter: så långt bort från båten finns riktiga skuggor

// iPhone och iPad: systemets version. De som har kvar 16 eller äldre har lite minne. 0 = något annat än Apple
const ua = navigator.userAgent, APPLE = /AppleWebKit/.test(ua) && !/Chrom|Android/.test(ua) ? +(ua.match(/(?:iPhone OS |CPU OS |Version\/)(\d+)/) || [0, 0])[1] : 0;
// lite minne (Android talar om hur mycket den har), har kraschat, eller sparar surf: inga extra bilder på träden
let latt = navigator.deviceMemory < 3 || (APPLE > 0 && APPLE < 17) || !!(navigator.connection && navigator.connection.saveData) || las(LATT) === '1', kanInte = false;

// NYCKEL: 'krasch tid' = telefonen klarade inte filmgrafiken, '1' = filmgrafik även utan grafikkort (testerna), annars inget. Från den 22 december 2026 kan
// det också stå '0' (valde vanlig grafik, när det gick att välja) eller 'tung' (telefonen var för långsam). De får filmgrafik igen
let [val, kraschTid] = (las(NYCKEL) || '').split(' '); const nyChans = val === 'krasch' && !(Date.now() - kraschTid < VILA);
if (val && val !== '1' && (val !== 'krasch' || nyChans)) { skriv(NYCKEL, null); val = ''; } let pa = val !== 'krasch';
// STEGET: 'steg tid', finns när telefonen är provad
let [steg, stegTid] = (las(STEGET) || START + ' 0').split(' ').map(Number), provad = stegTid > 0;
let golv = 0;                              // så skarpt får det bli: steget under har visat sig vara för långsamt
if (!(steg >= 0 && steg <= SISTA)) { steg = START; provad = false; }
if (nyChans) { steg = golv = SISTA; provad = false; } else if (provad && steg > 0 && Date.now() - stegTid > DAGAR) { golv = --steg; provad = false; }
const spara = n => { steg = n; provad = true; skriv(STEGET, n + ' ' + Date.now()); };

const logga = (...x) => { const f = () => { if (window.Dagbok) window.Dagbok.skriv('grafik', ...x); }; if (document.readyState === 'complete') f(); else addEventListener('load', f); };
const F = window.Film = {
  APPLE, tid: () => performance.now(),
  get pa() { return pa; },
  get tung() { return val === 'krasch'; },
  get latt() { return latt; },
  get steg() { return steg; },
  satt(v, varfor) {                        // varfor = 'krasch' eller 'grafik' (grafikkortet gav upp). Utan varfor är det bara testerna som byter
    v = !!v && !kanInte; if (v === pa) return; pa = v; val = v ? '1' : varfor ? 'krasch' : ''; skriv(NYCKEL, val === 'krasch' ? val + ' ' + Date.now() : val || null);
    if (v) { steg = START; golv = 0; provad = false; skriv(STEGET, null); } else lapp(false); if (varfor) logga(0, varfor);
  },
};
// telefonen klarade det inte: lättare bilder, och har den redan dem blir det vanlig grafik
function lattare(varfor) { if (latt) { F.satt(false, varfor); return; } latt = true; skriv(LATT, '1'); spara(Math.max(steg, 2)); logga(1, 'latt', varfor); }
let lappUte = false, synlig = performance.now();
function lapp(v) { if (v === lappUte) return; lappUte = v; skriv(LAPP, v ? APP ? Date.now() : '1' : null); }
if (APP) setInterval(() => { if (lappUte) skriv(LAPP, Date.now()); }, 1500);
addEventListener('pagehide', () => lapp(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) lapp(false); else synlig = performance.now(); });
if (las(LAPP)) { const krasch = !APP || Date.now() - las(LAPP) < 6000; skriv(LAPP, null); if (pa && krasch) lattare('krasch'); }                         // sidan kraschade förra gången

const HEL_V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LJUST = `varying vec2 v;uniform sampler2D a;uniform vec2 px;
vec3 l(vec2 o){vec3 c=texture2D(a,v+o*px).rgb;c=min(c*c,vec3(24.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(.75,1.7,m)/(1.+m*.12);}
void main(){vec3 c=l(vec2(0.))*.25+(l(vec2(-1.,-1.))+l(vec2(1.,-1.))+l(vec2(-1.,1.))+l(vec2(1.,1.)))*.1875;gl_FragColor=vec4(c,1.);}`;
const NER = `varying vec2 v;uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,v).rgb*.25;
for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(a,v+o*px).rgb*.125+texture2D(a,v+o*px*2.).rgb*.0625;}gl_FragColor=vec4(c,1.);}`;
const UPP = `varying vec2 v;uniform sampler2D a,b;uniform vec2 px;uniform float mer;void main(){vec3 c=texture2D(a,v).rgb*.25;
c+=(texture2D(a,v+vec2(px.x,0.)).rgb+texture2D(a,v-vec2(px.x,0.)).rgb+texture2D(a,v+vec2(0.,px.y)).rgb+texture2D(a,v-vec2(0.,px.y)).rgb)*.125;
c+=(texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb)*.0625;
gl_FragColor=vec4(texture2D(b,v).rgb+c*mer,1.);}`;
// strålarna: det ljusa runt solen dras ut från solens plats på skärmen, så att träden framför kastar skuggor i luften
const STRALAR = `varying vec2 v;uniform sampler2D a;uniform vec2 sol;uniform float steg,forsta,aspekt;uniform vec3 hor;void main(){vec2 d=(sol-v)*steg;vec3 c=vec3(0.);float w=1.,t=0.;vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.8;
for(int i=0;i<14;i++){vec3 q=texture2D(a,p).rgb;if(forsta>.5){vec2 e=(p-sol)*vec2(aspekt,1.);q=min(q*q,vec3(6.));q*=smoothstep(.45,1.1,max(q.r,max(q.g,q.b)))*exp(-dot(e,e)*3.2)*smoothstep(-.004,.012,dot(vec3(p,1.),hor));}c+=q*w;t+=w;w*=.94;p+=d;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;}gl_FragColor=vec4(c/14./.7,1.);}`;
const SIST = `varying vec2 v;uniform sampler2D a,b,s;uniform vec2 px;uniform float styrka,tid,strale,morker;uniform vec3 stralF;
vec3 kurva(vec3 x){vec3 t=max(x-.42,0.);return min(x,.42)+.58*(1.-exp(-t/.58*.92));}
void main(){
 vec3 r=texture2D(a,v).rgb,c=r;
 // lite skarpare, som ett bra objektiv
 vec3 m=(texture2D(a,v+vec2(px.x,0.)).rgb+texture2D(a,v-vec2(px.x,0.)).rgb+texture2D(a,v+vec2(0.,px.y)).rgb+texture2D(a,v-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp(c-m,-.07,.07)*.42,0.);
 c*=c;c+=texture2D(b,v).rgb*.085+texture2D(s,v).rgb*stralF*strale;
 c=kurva(c*1.22);float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,1.07);c*=mix(vec3(.93,1.0,1.07),vec3(1.05,1.005,.94),smoothstep(.0,.35,l));         // skuggorna lite kallare, det ljusa lite varmare
 c=sqrt(max(c,0.));c=mix(c,c*c*(3.-2.*c),.30);
 vec2 q=(v-.5)*vec2(1.,.92);c*=1.-smoothstep(.14,.60,dot(q,q))*.42;
 float k=fract(sin(dot(gl_FragCoord.xy+fract(tid)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5;c+=k*.022*(1.-.5*l);
 gl_FragColor=vec4(mix(min(r,vec3(1.)),clamp(c,0.,1.),styrka),1.);}`;

// Byggs av pov3d.js. h = { R, scene, kamera, natur, vatten, himmel, foto, spegel, storlek, gom } (gom = det som inte ska kasta skugga)
F.bygg = (THREE, h) => {
  const { R, kamera, natur, vatten, himmel, foto } = h;
  const gl = R.getContext(), kort = gl.getExtension('WEBGL_debug_renderer_info');
  if (!R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) { kanInte = true; pa = false; return null; }      // går inte att rita alls
  if (R.capabilities.maxTextureSize < 4096) latt = true;
  // en dator utan grafikkort: vanlig grafik om man inte väljer något annat
  if (!val && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(kort ? kort.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) pa = false;
  const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let niva = steg, igang = false, mark = null, bilder = null, laddar = null, mal = null, spegel = null, skugga = null, skuggVid = '', malVid = '', bredd = 0, hojd = 0;

  // ---------- hela skärmen ----------
  const kam0 = new THREE.PerspectiveCamera(), scen0 = new THREE.Scene(), yta = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); yta.frustumCulled = false; scen0.add(yta);
  const mat = (kod, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: HEL_V, fragmentShader: kod, uniforms: Object.fromEntries(Object.entries({ a: null, b: null, px: V2(1, 1), ...u }).map(([k, value]) => [k, { value }])) });
  const M = { ljust: mat(LJUST), ner: mat(NER), upp: mat(UPP, { mer: 1 }), stral: mat(STRALAR, { sol: V2(.5, .5), steg: .1, forsta: 1, aspekt: 1, hor: V3(0, 1, 0) }), sist: mat(SIST, { s: null, styrka: 1, tid: 0, strale: 0, morker: 0, stralF: V3(1, 1, 1) }) };
  const kor = (m, till, v) => { for (const k in v) m.uniforms[k].value = v[k]; yta.material = m; R.setRenderTarget(till); R.render(scen0, kam0); };
  const px = t => V2(1 / t.width, 1 / t.height);

  // ---------- skuggorna: allt runt båten sett från solen ----------
  // Träden och marken står still, så skuggbilden räknas bara om när solen har flyttat sig eller när man fiskar på ett nytt ställe.
  const skKam = new THREE.OrthographicCamera(-RACKVIDD, RACKVIDD, RACKVIDD, -RACKVIDD, 1, 320), skMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { SKUGGPASS: 1 }, vertexShader: natur.platt.vertexShader, fragmentShader: natur.platt.fragmentShader, uniforms: natur.platt.uniforms });
  const markSk = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: 'void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
  const BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function skuggor() {
    const v = natur.vid(); if (!v) return; const S = natur.G.uSol.value, n = [v.x.toFixed(1), v.y.toFixed(1), v.kast.toFixed(1), ...S.toArray().map(q => q.toFixed(2)), niva, v.film].join(); if (n === skuggVid) return; skuggVid = n;
    const mitt = V3(v.x, 0, v.y); skKam.position.copy(mitt).addScaledVector(S, 160); skKam.up.set(0, 1, 0); skKam.lookAt(mitt); skKam.updateMatrixWorld(); skKam.updateProjectionMatrix();
    // hela världen utom träden och marken göms medan skuggbilden tas
    const terr = h.terrang(), gomda = []; for (const o of h.scene.children) if (o.visible && o !== natur.grupp && o !== terr) { gomda.push(o); o.visible = false; }
    const synliga = natur.bitar.map(b => b.visible); natur.bitar.forEach(b => { b.visible = b.geometry.instanceCount > 0; b.material = skMat; }); const tm = terr ? terr.children.map(o => o.material) : []; if (terr) terr.children.forEach(o => { o.material = markSk; });
    const f = natur.SK.uSkugga.value; natur.SK.uSkugga.value = natur.tom; R.setRenderTarget(skugga); R.clear(); R.render(h.scene, skKam); natur.SK.uSkugga.value = f;
    natur.bitar.forEach((b, i) => { b.visible = synliga[i]; b.material = b.userData.vanlig; }); if (terr) terr.children.forEach((o, i) => { o.material = tm[i]; }); gomda.forEach(o => { o.visible = true; });
    natur.SK.uSkugga.value = skugga.depthTexture; natur.SK.uSkuggM.value.copy(BIAS).multiply(skKam.projectionMatrix).multiply(skKam.matrixWorldInverse); natur.SK.uSkuggPx.value = 1 / skugga.width;
  }

  // båten har en egen, finare skuggbild. Den räknas i båtens eget rum, så att den stämmer även när båten gungar
  const baKam = new THREE.OrthographicCamera(-3.4, 3.4, 3.4, -3.4, .1, 12), baT = new THREE.WebGLRenderTarget(1536, 1536, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(1536, 1536, THREE.UnsignedIntType) }); let batVid = '';
  function batSkuggor() {
    const S = natur.G.uSol.value, g = h.batGrupp, n = [h.batNr(), g.rotation.y.toFixed(1), h.egenKropp.rotation.y.toFixed(1), ...S.toArray().map(q => q.toFixed(2))].join(); if (n === batVid || !g.children.length) return; batVid = n; g.updateMatrixWorld(true);
    baKam.position.copy(g.position).addScaledVector(S, 6); baKam.lookAt(g.position); baKam.updateMatrixWorld(); baKam.updateProjectionMatrix();
    const gomda = []; for (const o of h.scene.children) if (o.visible && o !== g && o !== h.egenKropp) { gomda.push(o); o.visible = false; } const ks = h.egenKropp.visible; h.egenKropp.visible = true;
    const mt = new Map(); for (const q of [g, h.egenKropp]) q.traverse(o => { if (!o.isMesh && !o.isSprite && !o.isPoints || !o.visible) return; if (o.isMesh && !o.material.transparent) { mt.set(o, o.material); o.material = markSk; } else { gomda.push(o); o.visible = false; } });
    R.setRenderTarget(baT); R.clear(); R.render(h.scene, baKam); for (const [o, m] of mt) o.material = m; h.egenKropp.visible = ks; gomda.forEach(o => { o.visible = true; });
    natur.BAT.uBatSk.value = baT.depthTexture; natur.BAT.uBatM.value.copy(BIAS).multiply(baKam.projectionMatrix).multiply(baKam.matrixWorldInverse).multiply(g.matrixWorld);
  }

  // ---------- storlek ----------
  const slang = o => { if (o) { if (o.depthTexture) o.depthTexture.dispose(); o.dispose(); } };
  function rivMal() { if (mal) for (const t of [mal.bild, ...mal.kedja, ...mal.upp, mal.s1, mal.s2]) slang(t); slang(spegel); slang(skugga); mal = spegel = skugga = null; skuggVid = malVid = ''; }
  function byggMal() {
    const n = [bredd, hojd, niva].join(); if (n === malVid) return; rivMal(); malVid = n; const [, prov, sp, sk] = STEG[niva], HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, rt = (k, o) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(bredd * k)), Math.max(2, Math.round(hojd * k)), { ...HF, ...o });
    mal = { bild: rt(1, { depthBuffer: true, samples: Math.min(prov, R.capabilities.maxSamples || 4) }), kedja: [.5, .25, .125, .0625, .03125].map(k => rt(k)), upp: [.5, .25, .125, .0625].map(k => rt(k)), s1: rt(.25), s2: rt(.25) };
    spegel = rt(sp, { depthBuffer: true });
    skugga = new THREE.WebGLRenderTarget(sk, sk, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(sk, sk, THREE.UnsignedIntType) });
  }
  const U = {
    get igang() { return igang; }, get niva() { return niva; },
    dpr: (w, hh) => Math.min(STEG[niva][0], window.devicePixelRatio || 1, Math.sqrt(STEG[niva][4] * 1e6 / Math.max(1, w * hh))),
    get spegel() { return spegel; },
    storlek(w, hh) { bredd = Math.max(2, w); hojd = Math.max(2, hh); if (igang) byggMal(); },
  };

  // ---------- på och av ----------
  function stallIn(v) {
    igang = v; niva = steg; prov = null; hjalpte = 0; last = false; for (const m of [natur.platt, natur.plattS, natur.markMat, natur.markMat.userData.spegel, vatten.material, himmel.material, ...h.batar()]) { m.defines = m.defines || {}; if (v) m.defines.FILM = 1; else delete m.defines.FILM; m.needsUpdate = true; }
    Object.assign(himmel.material.defines, v ? { HETT: '38.', MANE: '1.7' } : { HETT: '3.', MANE: '1.' });
    natur.film = v && !!bilder; natur.satt(natur.film ? bilder : natur.vanlig); if (!v) { rivMal(); natur.SK.uSkugga.value = null; lapp(false); }
    h.storlek(); h.nytt(); matt = 0; langsam = 0;
  }
  function nyNiva(n) { niva = n; h.storlek(); }
  // Bilderna på marken är små och hämtas direkt. De skarpa träden och molnen är stora: de hämtas i bakgrunden när telefonen är provad, och tills dess är det
  // samma träd som i den vanliga grafiken
  const MARK = { uGras: 'gras', uSkog: 'skog', uGrus: 'grus', uBerg: 'berg' };
  let varv = 0, vantat = 0, borjar = 0;
  function hamta(vad) {
    if (laddar) return; laddar = true; const v = varv;
    vad().then(() => { if (v === varv) laddar = null; }).catch(e => { console.warn('filmgrafikens bilder kunde inte hämtas', e.message); setTimeout(() => { if (v === varv) laddar = null; }, 15e3); });
  }
  U.ladda = () => { if (!pa || mark) return; const v = varv; hamta(() => Promise.all(Object.values(MARK).map(n => natur.hamtaMark(R, 'film-mark-' + n))).then(m => { if (v !== varv) return; mark = m; Object.keys(MARK).forEach((k, i) => { natur.markU[k].value = m[i]; }); })); };
  function laddaBilder() { const v = varv; hamta(() => natur.hamta(R, 'film').then(s => { if (v === varv) bilder = s; else for (const k in s) natur.slapp(s[k]); })); }
  // sant de första sekunderna, tills det går att börja med filmgrafik direkt
  U.vantar = () => pa && !igang && ++borjar < 180;
  // anropas varje bild när inget syns i 3D (byt = det går att byta läge utan att det märks). Svarar true när läget just byttes
  U.byt = () => {
    if (pa) { lapp(true); U.ladda(); } const vill = pa && (igang || !!mark); if (vill !== igang) { stallIn(vill); return true; }
    if (!pa) { if (mark) slappBilder(); return false; }
    if (igang && !latt && !bilder && (provad || ++vantat > 600)) laddaBilder();
    if (igang && bilder && !natur.film) { natur.film = true; natur.satt(bilder); h.nyaTrad(); return true; }
    return false;
  };
  // grafikkortet började om (pov3d.js): allt som låg i det är borta
  U.glom = () => { varv++; natur.film = false; mark = bilder = laddar = null; for (const k in MARK) natur.markU[k].value = natur.tom; natur.BAT.uBatSk.value = natur.tom; batVid = skuggVid = ''; };
  // avstängt: bilderna lämnar grafikminnet
  function slappBilder() { if (bilder) for (const t of [bilder.bild, bilder.a, bilder.b, bilder.moln]) natur.slapp(t); mark.forEach(natur.slapp); slang(baT); U.glom(); }

  // ---------- provet ----------
  // rita = ritar en osynlig bild. En bild i taget, och grafikkortet säger till när den är klar, så spelet stannar inte. Den första i varje steg räknas inte (då
  // laddas allt in), och sedan räknas den snabbaste (ett grafikkort som vilar är långsamt i början). Anropas varje bild medan båten ligger still, och slutar själv.
  let prov = null, klarat = -1;              // klarat = det skarpaste steget som har gått fort nog
  const klar_ = () => { klarat = -1; spara(niva); logga(1, 'klarar', niva); };
  U.prova = rita => {
    if (provad || !igang || !pa || (prov && prov.vantar)) return;
    const p = prov || (prov = { n: 0, bast: Infinity }), fran = F.tid(); p.vantar = true; rita(); const klar = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    const kolla = () => {
      const ms = F.tid() - fran, vantar = p === prov && !document.hidden && gl.clientWaitSync(klar, 0, 0) === gl.TIMEOUT_EXPIRED; if (vantar && ms < 2500) { setTimeout(kolla, 2); return; }
      gl.deleteSync(klar); if (p !== prov) return; if (document.hidden || gl.isContextLost()) { prov = null; return; }
      p.vantar = false; if (p.n++) p.bast = Math.min(p.bast, ms); if (p.n < (p.bast > PROV_BRA * 2 ? 3 : 5) && !vantar) return;
      const bra = p.bast <= PROV_BRA; prov = null;
      if (bra && niva > golv) { klarat = niva; nyNiva(steg = niva - 1); }
      else if (!bra && klarat >= 0) { nyNiva(steg = klarat); klar_(); }
      else if (!bra && niva < SISTA) { golv = niva + 1; nyNiva(steg = p.bast > 300 ? SISTA : Math.min(SISTA, niva + (p.bast > PROV_BRA * 2 ? 2 : 1))); }
      else klar_();
    };
    setTimeout(kolla, 2);
  };

  // ---------- hastigheten medan man fiskar ----------
  let matt = 0, tidSum = 0, langsam = 0, forra = 0, langa = 0, hjalpte = 0, fran = 0, last = false;
  U.matt = (nu, irad) => {
    prov = null; const ms = nu - forra; forra = nu; if (!irad || !pa) return;
    if (ms > 400 || ms <= 0) {              // en paus, inte en bild. Men många i rad betyder att telefonen inte alls orkar
      matt = 0; tidSum = 0; if (++langa > 5 && niva < SISTA) { nyNiva(SISTA); spara(SISTA); } return;
    }
    langa = 0; tidSum += ms; if (++matt < 40 && tidSum < 1500) return; const snitt = tidSum / matt; matt = 0; tidSum = 0;
    if (snitt <= (last ? SEG : MJUKT)) { langsam = 0; hjalpte = 0; return; }
    langsam += snitt > SEG * 1.4 ? 2 : 1; if (langsam < 2) return; langsam = 0; last = false;
    // hjälpte det inte att sänka skärpan är det något annat som bromsar, som en telefon som sparar batteri och bara visar 30 bilder i sekunden. Då är den kvar
    if (hjalpte && snitt <= SEG && snitt > hjalpte * .93) { last = true; hjalpte = 0; nyNiva(fran); spara(fran); }
    else if (niva < SISTA) { hjalpte = snitt; fran = niva; nyNiva(Math.min(SISTA, niva + (snitt > SEG * 1.4 ? 2 : 1))); spara(niva); }
  };

  // ---------- bilden ----------
  // horisonten på skärmen som en linje (positiv ovanför), så att bara himlen ger strålar och inte solens spegelbild i vattnet
  const hA = V3(0, 0, 0), hB = V3(0, 0, 0);
  function horisont(k) {
    hA.set(0, 0, -1).applyQuaternion(k.quaternion); const w = Math.atan2(hA.z, hA.x), p = (v, q) => q.set(Math.cos(w + v), 0, Math.sin(w + v)).multiplyScalar(1000).add(k.position).project(k); p(-.2, hA); p(.2, hB);
    const ax = hA.x * .5 + .5, ay = hA.y * .5 + .5, bx = hB.x * .5 + .5, by = hB.y * .5 + .5, l = Math.hypot(bx - ax, by - ay) || 1; M.stral.uniforms.hor.value.set(-(by - ay) / l, (bx - ax) / l, ((by - ay) * ax - (bx - ax) * ay) / l);
  }
  const solP = V3(0, 0, 0), stralF = V3(1, 1, 1);
  U.fore = () => { lapp(true); skuggor(); batSkuggor(); };
  U.rita = (scene, kamera, t) => {
    R.setRenderTarget(mal.bild); R.render(scene, kamera);
    const styrka = foto.visible ? 1 - foto.material.opacity : 1;
    // ljuset som bländar: det ljusaste i bilden görs suddigt i flera storlekar och läggs på igen
    kor(M.ljust, mal.kedja[0], { a: mal.bild.texture, px: px(mal.bild) });
    for (let i = 1; i < 5; i++) kor(M.ner, mal.kedja[i], { a: mal.kedja[i - 1].texture, px: px(mal.kedja[i - 1]) });
    let q = mal.kedja[4]; for (let i = 3; i >= 0; i--) { kor(M.upp, mal.upp[i], { a: q.texture, b: mal.kedja[i].texture, px: px(q), mer: 1.15 }); q = mal.upp[i]; }
    // solens strålar
    const S = himmel.material.uniforms.uSol.value; solP.copy(S).multiplyScalar(1000).add(kamera.position); const fram = solP.clone().sub(kamera.position).applyQuaternion(kamera.quaternion.clone().invert()).z < 0; solP.project(kamera);
    const ute = Math.max(Math.abs(solP.x), Math.abs(solP.y)), strale = fram && S.y > -.04 ? Math.max(0, 1 - Math.max(0, ute - .8) / .7) * (S.y < .5 ? 1 : .7) : 0;
    if (strale > 0) { const sol = V2(solP.x * .5 + .5, solP.y * .5 + .5), aspekt = bredd / hojd; horisont(kamera); kor(M.stral, mal.s1, { a: mal.bild.texture, sol, steg: .062, forsta: 1, aspekt }); kor(M.stral, mal.s2, { a: mal.s1.texture, sol, steg: .012, forsta: 0, aspekt }); }
    stralF.copy(natur.G.uSolF.value).multiplyScalar(.5 / Math.max(.3, natur.G.uSolF.value.x));
    kor(M.sist, null, { a: mal.bild.texture, b: mal.upp[0].texture, s: mal.s2.texture, px: px(mal.bild), styrka, tid: t % 10, strale: strale * .9, stralF });
  };
  // grafikkortet gav upp. Händer det i bakgrunden, eller precis när man kommer tillbaka, är det bara telefonen som har städat
  R.domElement.addEventListener('webglcontextlost', () => { if (pa && (igang || laddar) && !document.hidden && performance.now() - synlig > 3000) lattare('grafik'); });
  return U;
};
})();
