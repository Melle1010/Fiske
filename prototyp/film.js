// ================= FILMGRAFIK: det höga grafikläget i 3D-vyn =================
// Avstängt från början. Slås på i profilen (profil.js) och gäller bara den här telefonen (localStorage, inte det sparade spelet).
// Samma värld och samma spel som vanligt, men med skarpare träd, mark och moln, riktiga skuggor, botten som syns genom vattnet, dis och
// morgondimma, och en bild som behandlas som i en film: ljus som bländar, strålar från solen, mjuka toppar och lite korn.
//
// Telefonen ska aldrig kunna fastna i det:
//   * Går det för långsamt sänks upplösningen i steg. Räcker inte det går spelet tillbaka till vanlig grafik av sig självt.
//   * Medan läget används ligger en lapp i localStorage. Kraschar sidan ligger lappen kvar, och då startar spelet med vanlig grafik.
//   * Klarar telefonen inte bildformaten (kan nedan) går läget inte att slå på.
(() => {
const NYCKEL = 'fiske-film', LAPP = 'fiske-film-igang';
const las = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const skriv = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };

// NYCKEL: '1' = på, 'tung' = spelet slog av det självt eftersom telefonen inte orkade
let pa = las(NYCKEL) === '1';
const logga = (...x) => { if (window.Dagbok) window.Dagbok.skriv('grafik', ...x); };
if (las(LAPP)) {              // sidan kraschade förra gången: tillbaka till vanlig grafik
  if (pa) { pa = false; skriv(NYCKEL, 'tung'); addEventListener('load', () => logga(0, 'krasch')); }
  skriv(LAPP, null);
}
const F = window.Film = {
  get pa() { return pa; },
  get kan() { return F.kanInte !== true; },
  kanInte: navigator.deviceMemory < 3,      // för lite minne (Android talar om det, iPhone gör det inte)
  get tung() { return las(NYCKEL) === 'tung'; },
  // varfor = spelet slår av det självt: 'langsam' (för få bilder i sekunden) eller 'grafik' (grafikkortet gav upp)
  satt(v, varfor) { v = !!v && F.kan; if (v === pa) return; pa = v; skriv(NYCKEL, v ? '1' : varfor ? 'tung' : '0'); logga(v ? 1 : 0, ...(varfor ? [varfor] : [])); if (!v) lapp(false); },
};
let lappUte = false;
function lapp(v) { if (v === lappUte) return; lappUte = v; skriv(LAPP, v ? '1' : null); }
addEventListener('pagehide', () => lapp(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) lapp(false); });

// upplösningen i de olika stegen: [skärmens punkter per punkt (högst), kantutjämning, spegelbildens storlek, skuggornas storlek]
const STEG = [[2.5, 4, .8, 3072], [2, 4, .7, 3072], [1.5, 4, .6, 2048], [1.15, 2, .5, 2048]];
const SEG = 1000 / 27, SNABBT = 45;        // ms per bild: långsammare än så i ett par sekunder är för långsamt
const RACKVIDD = 78;                       // meter: så långt bort från båten finns riktiga skuggor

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
  if (F.kanInte || R.capabilities.maxTextureSize < 4096 || !R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) { F.kanInte = true; if (pa) F.satt(false, 'grafik'); return null; }
  const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let niva = 0, igang = false, bilder = null, laddar = null, mal = null, spegel = null, skugga = null, skuggVid = '', bredd = 0, hojd = 0;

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
  function rivMal() { if (mal) for (const t of [mal.bild, ...mal.kedja, ...mal.upp, mal.s1, mal.s2]) slang(t); slang(spegel); slang(skugga); mal = spegel = skugga = null; skuggVid = ''; }
  function byggMal() {
    rivMal(); const [, prov, sp, sk] = STEG[niva], HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, rt = (k, o) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(bredd * k)), Math.max(2, Math.round(hojd * k)), { ...HF, ...o });
    mal = { bild: rt(1, { depthBuffer: true, samples: Math.min(prov, R.capabilities.maxSamples || 4) }), kedja: [.5, .25, .125, .0625, .03125].map(k => rt(k)), upp: [.5, .25, .125, .0625].map(k => rt(k)), s1: rt(.25), s2: rt(.25) };
    spegel = rt(sp, { depthBuffer: true });
    skugga = new THREE.WebGLRenderTarget(sk, sk, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(sk, sk, THREE.UnsignedIntType) });
  }
  const U = {
    get igang() { return igang; }, get niva() { return niva; },
    dpr: () => Math.min(STEG[niva][0], window.devicePixelRatio || 1),
    get spegel() { return spegel; },
    storlek(w, hh) { bredd = Math.max(2, w); hojd = Math.max(2, hh); if (igang) byggMal(); },
  };

  // ---------- på och av ----------
  function stallIn(v) {
    igang = v; for (const m of [natur.platt, natur.plattS, natur.markMat, natur.markMat.userData.spegel, vatten.material, himmel.material, ...h.batar()]) { m.defines = m.defines || {}; if (v) m.defines.FILM = 1; else delete m.defines.FILM; m.needsUpdate = true; }
    Object.assign(himmel.material.defines, v ? { HETT: '38.', MANE: '1.7' } : { HETT: '3.', MANE: '1.' });
    natur.film = v; natur.satt(v ? bilder : natur.vanlig); if (!v) { rivMal(); natur.SK.uSkugga.value = null; lapp(false); }
    vatten.material.uniforms.uSpegel.value = null; h.storlek(); vatten.material.uniforms.uSpegel.value = (v ? spegel : h.spegel).texture; h.nytt(); matt = 0; langsam = 0;
  }
  // hämtar de skarpa bilderna i bakgrunden. Tills de är framme är det vanlig grafik
  U.ladda = () => {
    if (laddar || !natur.klar) return; laddar = true;
    Promise.all([natur.hamta(R, 'film'), ...['gras', 'skog', 'grus', 'berg'].map(n => natur.hamtaMark(R, 'film-mark-' + n))]).then(([s, ...m]) => { bilder = s; ['uGras', 'uSkog', 'uGrus', 'uBerg'].forEach((k, i) => { natur.markU[k].value = m[i]; }); })
      .catch(e => { console.warn('filmgrafikens bilder kunde inte hämtas', e.message); setTimeout(() => { laddar = null; }, 15e3); });
  };
  // anropas varje bild när inget syns i 3D (byt = det går att byta läge utan att det märks). Svarar true när läget just byttes
  U.byt = () => { if (pa && !bilder) U.ladda(); const vill = pa && !!bilder; if (vill !== igang) { stallIn(vill); return true; } if (!pa && bilder) slappBilder(); return false; };
  // avstängt: de skarpa bilderna lämnar grafikminnet
  function slappBilder() { for (const t of [bilder.bild, bilder.a, bilder.b, bilder.moln]) natur.slapp(t); for (const k of ['uGras', 'uSkog', 'uGrus', 'uBerg']) { natur.slapp(natur.markU[k].value); natur.markU[k].value = natur.tom; } slang(baT); batVid = ''; natur.BAT.uBatSk.value = natur.tom; bilder = null; laddar = null; }

  // ---------- hastigheten ----------
  let matt = 0, tidSum = 0, langsam = 0, forra = 0, langa = 0;
  U.matt = (nu, irad) => {
    const ms = nu - forra; forra = nu; if (!irad) return false;
    if (ms > 400 || ms <= 0) {              // en paus, inte en bild. Men många i rad betyder att telefonen inte alls orkar
      matt = 0; tidSum = 0; if (++langa > 5) F.satt(false, 'langsam'); return false;
    }
    langa = 0;
    tidSum += ms; if (++matt < 40) return false; const snitt = tidSum / matt; matt = 0; tidSum = 0;
    langsam = snitt > SEG ? langsam + (snitt > SEG * 1.8 ? 2 : 1) : 0; if (langsam < 2) return false; langsam = 0;
    if (niva < STEG.length - 1) { niva++; h.storlek(); vatten.material.uniforms.uSpegel.value = spegel.texture; return true; }
    if (snitt > SNABBT) F.satt(false, 'langsam');          // räcker inte det heller: vanlig grafik, från och med nästa gång 3D-vyn är stängd
    return false;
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
  R.domElement.addEventListener('webglcontextlost', () => { if (igang) F.satt(false, 'grafik'); });      // grafikkortet gav upp
  return U;
};
})();
