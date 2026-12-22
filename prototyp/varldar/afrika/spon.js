// Afrikas fiskespön i 3D. Byggs av samma delar som Nordens (prototyp/spomodell.js, som laddas efter den här filen och ger oss delarna i D).
// Ändras något här: node spon/bilder.cjs afrika
VARLD.lagg('afrika', { spomodeller(D) {
const { LANG, RULLE, PI2, lerp, yta, bit, krage, lindning, klinga, oglor, haspelrulle, multirulle, lagrulle, skivrulle, handtag, smal, lov, under, bladform, bana, varv, RAD_S, RAD_M, KORK, EVA, STAL, MORK, SVART, GULD, MASSING } = D;
const T = D.monster({
  tra: D.TRA,
  // inbränt mönster i kalebassen: trianglar i rader
  brant: 'vec2 q=runt(a,s,R,vP,8.,.013),g=fract(q);float v=syns(q.y*2.),r=mod(floor(q.y),4.),k=0.;if(r==1.)k=step(abs(g.x-.5)*2.,g.y);if(r==2.)k=step(abs(g.y-.5),.10);if(r==3.)k=1.-smoothstep(.20,.26,length(g-.5));f*=.88+.2*br(vec2(a*6.,s*80.));f=mix(f,vec3(.20,.09,.04),k*v*.92);',
  // snidade sicksackband i svart trä
  snidat: 'vec2 q=runt(a,s,R,vP,8.,.030),g=fract(q);float v=syns(q.y*4.),z=abs(g.x-.5)*2.,y=g.y*4.,k=0.;k=max(1.-smoothstep(.10,.16,abs(y-1.-z*.9)),1.-smoothstep(.10,.16,abs(y-1.55-z*.9)));k=max(k,1.-smoothstep(.05,.10,abs(y-3.6)));k=max(k,(1.-smoothstep(.16,.22,abs(g.x-.5)+abs(y-3.1)*.5)));f*=.8+.5*br(vec2(a*14.,s*30.));f=mix(f,vec3(.90,.78,.55),k*v*step(R,.024));',
  // brons med ärg i groparna
  arg: 'float n=br(vec2(a*2.5,s*30.))*.6+br(vec2(a*7.,s*95.))*.4,k=smoothstep(.50,.62,n);vec2 q=runt(a,s,R,vP,9.,.009);vec3 c=cell(q,9.);N=normalize(N+syns(q.y)*(normalize(cross(vT,N))*(fract(c.z*7.)-.5)+vT*(fract(c.z*13.)-.5))*.16);f*=.86+.3*br(vec2(a*5.,s*60.));f=mix(f,vec3(.27,.66,.56),k*.9);metall=mix(metall,.1,k);b=mix(b,.35,k);',
  zebra: 'float q=s*38.+(br(vec2(a*1.6,s*16.))-.5)*4.2+sin(a*2.+s*9.)*.7,k=smoothstep(-.12,.12,sin(q*2.2)-.05);f=mix(f,vec3(.05,.045,.045),k*mix(.5,1.,syns(q)));',
  giraff: 'vec2 q=runt(a,s,R,vP,4.,.021);vec3 c=cell(q+.12*br(q*4.),4.);float e=c.y-c.x,v=syns(q.y),k=smoothstep(.09,.15,e);f=mix(f,vec3(.62,.30,.10)*(.72+.5*c.z)*(.9+.2*br(q*9.)),k*v+.55*(1.-v));',
  // leopardens rosor: små brutna ringar tätt ihop
  leopard: 'vec2 q=runt(a,s,R,vP,6.,.0105);vec3 c=cell(q,6.);float o=br(q*6.)*.12,d=c.x+o-.06,v=syns(q.y),ring=smoothstep(.15,.20,d)*(1.-smoothstep(.33,.38,d))*step(.36,br(q*3.7+c.z*9.));f=mix(f,vec3(.80,.52,.24),v*(1.-smoothstep(.2,.26,d))*.8);f=mix(f,vec3(.09,.055,.035),ring*v);',
  // rader av små glaspärlor
  parla: 'vec2 q=runt(a,s,R,vP,floor(max(8.,R*1900.)),.0034);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float v=syns(q.y),d=length(g);f*=mix(1.,1.15-1.5*d*d,v);N=normalize(N+v*(normalize(cross(vT,N))*g.x+vT*g.y)*1.6);b*=mix(1.,1.2-.7*step(.46,d),v);',
  // elefantens skinn: grå veck
  skinn: 'vec2 q=runt(a,s,R,vP,7.,.011);vec3 c=cell(q+.3*br(q*2.),7.);float e=c.y-c.x,v=syns(q.y);f*=.86+.22*br(q*5.);f*=1.-.45*v*(1.-smoothstep(.02,.12,e));',
  // berget: savann, skog, klippa och snö, efter hur långt upp på spöet man är
  berg: 'float n=br(vec2(a*2.5,s*30.))*.6+br(vec2(a*7.,s*85.))*.4,h=(R>.024?.42:s)+(n-.5)*.16;vec3 c=mix(vec3(.84,.66,.26),vec3(.25,.42,.16),smoothstep(.08,.16,h));c=mix(c,vec3(.33,.32,.40),smoothstep(.24,.30,h));c*=.72+.55*n;float k=smoothstep(.43,.47,h);f=mix(c,f*(.92+.12*n),k);b=mix(.3,b,k);float g=step(.965,h2(floor(vec2(a*12.,s*520.))))*syns(s*260.)*k;sjalv=k*.06+g*.8;',
  // solens yta: glödande bubblor som rör sig sakta
  sol: 'vec2 q=runt(a,s,R,vP,6.,.017);vec3 c=cell(q+.35*vec2(br(q*1.7+uT*.25),br(q*1.7-uT*.2+5.)),6.);float v=syns(q.y),k=smoothstep(.0,.55,c.y-c.x),p=.8+.2*sin(uT*1.6+c.z*20.);f=mix(vec3(.93,.26,.03),mix(vec3(1.,.56,.06),vec3(1.,.90,.42),k),mix(.7,.25+.75*k,v));metall=0.;sjalv=.34+.40*k*p;',
  // snö: ljus även i skuggan, med gnistrande korn
  glimmer: 'f*=.94+.1*br(vec2(a*9.,s*160.));sjalv=.22+.6*step(.97,h2(floor(vec2(a*14.,s*600.))))*syns(s*300.);',
  // lyser av sig självt i sin egen färg
  glod: 'sjalv=.55;',
  // mjuka små fjädrar som ligger om lott
  dun: 'vec2 q=runt(a,s,R,vP,7.,.0135);q.y=-q.y;q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-vec2(.5,.0);float v=syns(q.y),d=length(vec2(g.x*1.15,g.y*.85));f=mix(f,f*vec3(1.05,1.35,1.3),v*(1.-g.y)*.55);f*=1.-.30*v*smoothstep(.52,.66,d);',
  // faraos randiga duk: guld och lapis lazuli
  randig: 'float q=s/.012+a/6.2832*2.,g=fract(q),v=syns(q),k=smoothstep(.44,.50,g)*(1.-smoothstep(.94,1.,g));vec3 L=vec3(.06,.16,.58)*(.75+.6*br(vec2(a*9.,s*130.)));float p=step(.93,h2(floor(vec2(a*10.,s*420.))))*syns(s*420.);L=mix(L,vec3(1.,.8,.35),p*.7);f=mix(f,L,k*v);metall*=1.-k*v*.9;sjalv=.05*(1.-k);',
});
const TROSS = yta(0xb58d55, 0, .12, 6), LADER = yta(0x7a3f1e, 0, .3, 6);

return {
  // ett knippe vass som är bundet ihop
  af_spo1(F) {
    const rb = s => lerp(.0105, .0024, Math.pow(s / LANG, .8)), stran = [[0, 0, LANG, .0062], [.0072, .4, 2.35, .0052], [.0072, 1.66, 1.95, .0050], [.0072, 2.92, 2.2, .0052], [.0072, 4.17, 1.6, .0050], [.0072, 5.43, 2.05, .0050]];
    stran.forEach(([r, v, slut, t], i) => { const n = 26, p = Array.from({ length: n + 1 }, (_, j) => { const s = j / n * slut, q = r * (1 - .72 * s / LANG); return [Math.cos(v + s * .25) * q, Math.sin(v + s * .25) * q, s + (i % 3) * .003]; }), a = yta([0xc9b35a, 0xa9ab4c, 0xd6bf72, 0xb5a84e, 0xc7ac58, 0x9fa648][i], 0, .5, 2); F.ror(p, q => t * lerp(1, .36, q * slut / LANG) * (1 + .12 * (Math.sin(q * slut * 26 + i) > .97 ? 1 : 0)), a, { seg: 7, del: i ? 0 : 3 }); });
    for (const s of [.5, .72, .98, 1.26, 1.55, 1.85, 2.15]) lindning(F, q => rb(q) + .0014, s, .022, TROSS);
    bit(F, [[.1, .010], [.104, .0178], [.405, .0162], [.41, .010]], TROSS);
    // lösa strån och en vippa
    for (const [s, v, L] of [[.62, 1.9, .16], [1.12, .7, .15], [1.7, 2.4, .12]]) lov(F, s, .008, v, L, t => yta([lerp(.62, .82, t), lerp(.64, .70, t), lerp(.24, .36, t)], 0, .4), { b: .035, lut: 2.2, boj: .3 });
    for (let i = 0; i < 26; i++) { const v = i / 26 * PI2 + (i % 2) * .2; F.blad([0, .008, .80], [Math.cos(v) * .8, .6 + Math.sin(v) * .8, .5], [0, 1, .2], .068 + (i % 3) * .010, t => .0019 * (1 - t * .3), (t) => yta(t > .8 ? 0xb58a3a : 0x9fb04a, 0, .3), { n: 4, k: 1, boj: .45 }); }
    return { lina: D.knutenlina(F, s => rb(s) * .62 + .001, yta(0x7a3f1e, 0, .4, 5)), bojning: 1.2 };
  },
  // en gren av akacia med långa vita taggar
  af_spo2(F) {
    const rb = s => lerp(.0132, .0026, Math.pow(s / LANG, .85)) * (1 + .06 * Math.sin(s * 37)), bark = yta(0x6e3a24, 0, .35, T.tra), tagg = yta(0xf1e6cf, 0, .7), lovy = (t) => yta([lerp(.30, .52, t), lerp(.50, .66, t), lerp(.16, .26, t)], 0, .5);
    F.ror(Array.from({ length: 49 }, (_, i) => { const s = i / 48 * LANG, k = i > 46 ? 0 : 1; return [((Math.floor(s / .19) % 2 ? 1 : -1) * (.5 - Math.abs(s / .19 % 1 - .5)) * .0085) * k, Math.sin(s * 11) * .0022 * k, s]; }), t => rb(t * LANG) * (t ? 1 : .5), bark, { seg: 10, del: 3 });
    for (let i = 0; i < 13; i++) { const s = .47 + i * .15, r = rb(s) * .6, v = i * 2.3 + .7, c = Math.cos(v), z = Math.sin(v), L = .045 * (1 - i * .045); F.klot([c * r, z * r, s], rb(s) * .85, bark, { seg: 6, n: 5, ank: s }); for (const q of [-.55, .55]) F.svarv([[0, .0024], [L * .6, .0012], [L, 0]], tagg, { o: [c * r, z * r, s], d: [Math.cos(v + q), Math.sin(v + q), .35], seg: 6 }); }
    for (const [s, v] of [[.62, 1.2], [.92, 2.2], [1.22, .7], [1.67, 1.9]]) for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const x = Math.cos(v), y = Math.sin(v), t = .010 + i * .0095; if (!i && q > 0) F.stag([x * .006, y * .006, s], [x * .052, y * .052, s + .026], .0013, .0006, bark, { seg: 5 }); F.blad([x * t, y * t, s + i * .006], [-y * q + x * .3, x * q + y * .3, .5], [x * .3, y * .3, -1], .020, bladform(.0058), lovy, { n: 4, k: 2 }); }
    bit(F, [[.115, .010], [.12, .0180], [.4, .0166], [.405, .010]], LADER); for (const s of [.128, .392]) krage(F, s, .01, .0186, yta(0xc99a3a, 0, .3, 5));
    return { lina: D.knutenlina(F, rb, yta(0x5a2a18, 0, .4, 5)), bojning: 1.05 };
  },
  // kalebassen är rulle: linan är lindad runt halsen
  af_spo3(F) {
    const rb = smal(.0092, .0022), stav = yta(0xb98a50, 0, .55, T.tra), skal = yta(0xd98e34, 0, .8, T.brant), slat = yta(0xc9782a, 0, .8), mork = yta(0x3a1d0e, 0, .6, 5), rem = yta(0x7a3f1e, 0, .3, 5);
    bit(F, [[0, 0], [.001, .012], [.006, .0158], [.02, .0162], [.026, .014]], skal); bit(F, [[.026, .0138], [.12, .0150], [.29, .0140], [.43, .0138], [.55, .0112], [.56, .0096]], stav); bit(F, [[.06, .0146], [.062, .0160], [.27, .0156], [.272, .0142]], LADER); klinga(F, rb, .555, stav);
    for (const [s, l] of [[.31, .016], [.418, .016], [.5, .03], [.60, .04]]) lindning(F, s < .56 ? () => .0142 : rb, s, l, rem, mork); for (const [s, v] of [[.565, 1.1], [.575, 2.3]]) for (let i = 0; i < 3; i++) F.klot([Math.cos(v + i * .5) * .0125, Math.sin(v + i * .5) * .0125, s], .004, yta([0xc0301c, 0xf3e6c4, 0x1f5f9a][i], 0, .8), { seg: 7, n: 5 });
    const s = RULLE, y = -.058, V = { ank: s, del: 1, seg: 24, o: [0, y, s] };
    for (const z of [-.028, .028]) F.trad([[0, -.012, s + z], [.004, y * .55, s + z * .55], [.004, y, s]], .0034, stav, { ank: s, seg: 7 });
    F.svarv([[.058, 0], [.056, .012], [.046, .030], [.030, .0385], [.014, .034], [.004, .022], [-.004, .0165]].reverse(), skal, { ...V, d: [1, 0, 0] });      // den runda magen, till höger
    F.svarv([[-.020, .0215], [-.006, .0215], [-.002, .017]], yta(0xf0e6c8, 0, .3, 9), { ...V, d: [1, 0, 0] }); F.svarv([[-.052, .0], [-.0515, .009], [-.046, .0125], [-.034, .013], [-.022, .0195], [-.020, .0195]], slat, { ...V, d: [1, 0, 0] }); for (const x of [-.0205, -.0025]) F.ring([x, y, s], [1, 0, 0], .0218, .0022, mork, { ank: s, del: 1, seg: 20 });
    F.stag([-.050, y, s], [-.056, y, s], .006, .005, mork, { ank: s, del: 1 }); F.stag([-.055, y - .004, s], [-.055, y + .026, s + .012], .0036, .003, stav, { ank: s, del: 1 }); F.stag([-.055, y + .026, s + .012], [-.078, y + .026, s + .012], .0048, .0056, skal, { ank: s, del: 1, seg: 10 });
    return { y, s: 0, ank: s, rull: -.55, lina: [[-.013, y + .021, s], ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .75]), { ram: yta(0x6b4a24, 0, .4), inre: yta(0x6b4a24, 0, .4), trad: rem, kant: mork })], bojning: 1.05 };
  },
  // ebenholts: svart trä med snidade mönster
  af_spo4(F) {
    const rb = smal(.0092, .002), eb = yta(0x231915, 0, .82, T.snidat), slat = yta(0x271a15, 0, .9, T.tra), kobolt = yta(0xc98c3e, 1, .82), ben = yta(0xe9d9b4, 0, .7);
    handtag(F, { bak: eb, fram: eb, faste: slat, metall: kobolt, ring: kobolt, knopp: ben, tjock: 1.06 }); klinga(F, rb, .56, slat); for (let i = 0; i < 5; i++) lindning(F, rb, .6 + i * .02, .007, yta(0xc98c3e, .9, .7, 5)); for (const s of [1.55, 2.02]) lindning(F, rb, s + .02, .03, yta(0xe9d9b4, 0, .5, 5), kobolt);
    const r = skivrulle(F, RULLE, 1.3, { flans: slat, kant: ben, nav: kobolt, fot: kobolt, hal: 8, halyta: ben, knopp: ben, lina: yta(0xefe3c2, 0, .3, 9), bredd: 1.1, tjock: 1.5 });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .85]), { ram: kobolt, inre: kobolt, trad: yta(0xe9d9b4, 0, .5, 5), kant: kobolt })] });
  },
  // brons som har fått ärg, med spiraler
  af_spo5(F) {
    const rb = smal(.0092, .002), brons = yta(0xc07a36, 1, .82, T.arg), blank = yta(0xdb9a4c, 1, .88), mork = yta(0x5a3a1e, .8, .7), arg = yta(0x3f9c84, .2, .6);
    handtag(F, { bak: brons, fram: brons, faste: mork, metall: blank, ring: blank, knopp: arg, tjock: 1.05 }); klinga(F, rb, .56, brons, 34); F.ror(varv(.585, .80, s => rb(s) + .0022, 9, 0, 108), .0024, blank, { seg: 6 });
    // spiralerna: fyra upprullade trådar
    for (let i = 0; i < 4; i++) { const v = i / 4 * PI2 + .78, c = Math.cos(v), z = Math.sin(v), p = []; for (let j = 0; j <= 26; j++) { const t = j / 26, w = t * 1.7 * PI2, q = .0125 * (1 - t * .82); p.push([c * (.0215 - Math.cos(w) * q), z * (.0215 - Math.cos(w) * q), .574 + Math.sin(w) * q]); } F.ror(p, .0024, blank, { seg: 6 }); }
    const r = skivrulle(F, RULLE, 1.32, { flans: brons, kant: blank, nav: blank, fot: blank, hal: 6, halyta: arg, knopp: arg, lina: yta(0xe8dcb8, 0, .35, 9), bredd: 1.15, tjock: 1.2 });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: blank, inre: arg, trad: yta(0x5a3a1e, .5, .7, 5), kant: blank })] });
  },
  // zebran, med man
  af_spo6(F) {
    const rb = smal(.0088, .0019), rand = yta(0xf6f3ea, .05, .75, T.zebra), svart = yta(0x161517, .3, .92), vit = yta(0xf6f3ea, .05, .9), stal = yta(0x4a4c52, .9, .85);
    handtag(F, { bak: rand, fram: rand, faste: svart, metall: stal, ring: svart, knopp: svart, tjock: 1.08 }); klinga(F, rb, .56, yta(0xf6f3ea, .05, .92, T.zebra), 40); lindning(F, rb, .6, .03, yta(0x161517, .1, .7, 5), vit);
    for (let i = 0; i < 30; i++) { const s = .625 + i * .0105, L = .030 * (1 - Math.pow(i / 30, 3) * .6); F.blad([0, rb(s) * .7, s], [((i * 7) % 5 - 2) * .05, 1, .25], [0, .3, -1], L, t => .0052 * (1 - t * .55), t => Math.floor(i / 3) % 2 || t > .86 ? svart : vit, { n: 3, k: 1, boj: .1 }); }
    const r = haspelrulle(F, RULLE, 1.16, { hus: rand, spole: svart, detalj: svart, lina: yta(0xf6f3ea, 0, .35, 9), knopp: svart });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: svart, inre: vit, trad: yta(0x161517, .1, .8, 5), kant: vit })] });
  },
  // giraffen, med horn och öron
  af_spo7(F) {
    const rb = smal(.0098, .0021), skinn = yta(0xf3dca6, 0, .5, T.giraff), slat = yta(0xf3dca6, 0, .9, T.giraff), brun = yta(0x6b3a18, .1, .7), mork = yta(0x3a2010, .2, .85), guld = yta(0xd9a34c, 1, .85), ljus = yta(0xf6e4b8, 0, .6);
    handtag(F, { bak: skinn, fram: skinn, faste: mork, metall: guld, avtryckare: true, ring: guld, knopp: mork, tjock: 1.12 }); klinga(F, rb, .56, slat, 40); lindning(F, rb, .6, .025, yta(0x3a2010, .1, .7, 5), guld);
    for (const x of [-1, 1]) { F.ror(bana([[x * .005, .006, .700], [x * .012, .030, .705], [x * .015, .054, .700]], 3), t => .0062 - .0016 * t, ljus, { seg: 7 }); F.klot([x * .0152, .058, .699], .0088, mork, { seg: 8, n: 6 }); F.blad([x * .008, .006, .690], [x, .34, .1], [0, .6, -1], .052, bladform(.0130, .6, .7), (t, q) => Math.abs(q) > .6 ? brun : ljus, { n: 5, k: 4, vik: .3, boj: .15 }); }
    for (let i = 0; i < 22; i++) { const s = .725 + i * .013; F.blad([0, rb(s) * .7, s], [((i * 5) % 3 - 1) * .07, 1, .3], [0, .3, -1], .017, t => .0055 * (1 - t * .4), brun, { n: 2, k: 1 }); }
    const r = multirulle(F, RULLE, 1.1, { gavel: skinn, ram: guld, spole: mork, lina: yta(0xf6e4b8, 0, .35, 9), knopp: mork });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.slice(1).map(([s, R]) => [s, R * 1.15]), { ram: guld, inre: mork, trad: yta(0x3a2010, .1, .8, 5), kant: guld })] };
  },
  // pärlor i rött, blått och vitt, med breda kragar
  af_spo8(F) {
    const rb = smal(.0088, .0019), P = h => yta(h, .05, .9, T.parla), rod = P(0xd3201c), bla = P(0x1552b8), vit = P(0xf7f4ea), org = P(0xf28a1c), gron = P(0x1f9a4a), svart = yta(0x1a1718, .2, .85), silver = yta(0xe3e7ea, 1, .9), slat = yta(0xc81f1c, .15, .93);
    const rader = (s0, s1, r, L) => { let s = s0; const n = L.reduce((a, b) => a + b[1], 0), k = (s1 - s0) / n, p = []; for (const [y, l] of L) { p.push([s, r(s), y], [s + l * k, r(s + l * k), y]); s += l * k; } bit(F, [[s0, r(s0) * .8, L[0][0]], ...p, [s1, r(s1) * .8, L[L.length - 1][0]]], rod); };
    bit(F, [[0, 0], [.001, .0125], [.006, .016], [.02, .0165], [.026, .0148]], silver); rader(.027, .285, s => .0152 + .0008 * Math.sin(s * 12), [[rod, 5], [vit, 1], [bla, 3], [vit, 1], [org, 1], [rod, 5], [vit, 1], [gron, 2], [vit, 1], [rod, 5], [bla, 3], [vit, 1], [rod, 4]]);
    krage(F, .289, .008, .0162, silver); D.faste(F, .292, .44, svart, silver, true); rader(.444, .552, s => lerp(.0148, .0118, (s - .444) / .108), [[rod, 3], [vit, 1], [bla, 2], [org, 1], [rod, 3]]); krage(F, .556, .008, .0126, silver); klinga(F, rb, .56, slat);
    // kragarna: platta skivor av pärlrader
    for (const [s, R] of [[.575, .040], [.612, .029]]) { const F0 = [rod, vit, bla, vit, org, rod, gron, vit, rod], n = 9, p = []; for (let i = 0; i < n; i++) { const a = lerp(.0085, R, i / n), b = lerp(.0085, R, (i + 1) / n); p.push([-(a - .0085) * .22, a, F0[i % 9]], [-(b - .0085) * .22, b, F0[i % 9]]); } const q = p.slice().reverse().map(([t, r, y]) => [t + .0024, r, y]); F.svarv([...p, ...q], rod, { o: [0, 0, s], seg: 20 }); for (let i = 0; i < 12; i++) { const v = i / 12 * PI2; if (s < .6) F.svarv([[0, .0018], [.004, .0032], [.0085, 0]], silver, { o: [Math.cos(v) * R, Math.sin(v) * R, s - .005], d: [Math.cos(v), Math.sin(v), -.3], seg: 5 }); } }
    for (const [s, y] of [[.75, vit], [.77, bla], [.79, org]]) lindning(F, q => rb(q) + .001, s, .014, y);
    const r = lagrulle(F, RULLE, 1.3, { hus: slat, detalj: silver, spole: silver, lina: yta(0xf7f4ea, 0, .35, 9), knopp: yta(0x1552b8, .1, .92) });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: silver, inre: yta(0x1552b8, .1, .9), trad: yta(0xf7f4ea, 0, .7, 5), kant: silver })] };
  },
  // flamingon: rosa med svarta vingpennor, och halsen i en båge
  af_spo9(F) {
    const rb = smal(.0086, .0018), rosa = yta(0xff7f96, .1, .9), dunig = yta(0xff7890, .05, .75, T.dun), ljus = yta(0xffc2c8, .05, .88), het = yta(0xf0506e, .2, .92), svart = yta(0x1b171a, .2, .88), vit = yta(0xfff4f0, 0, .85), silver = yta(0xf0dcdc, 1, .9);
    const dun = (t, q) => yta([1, lerp(.42, .72, t), lerp(.50, .76, t)], 0, .6);
    handtag(F, { bak: dunig, fram: dunig, faste: svart, metall: silver, ring: vit, knopp: svart, tjock: 1.05 }); klinga(F, rb, .56, s => s > 2.0 ? svart : s > 1.2 ? ljus : rosa); lindning(F, rb, .61, .03, yta(0xf0506e, .1, .7, 5), silver);
    const V = .42, p = (x, y, z) => [x * Math.cos(V) - y * Math.sin(V), x * Math.sin(V) + y * Math.cos(V), z];      // fågeln lutar åt andra hållet mot rullen
    F.ror(bana([p(0, .006, .60), p(0, .022, .61), p(0, .040, .634), p(0, .060, .634), p(0, .078, .612), p(0, .094, .606), p(0, .106, .620), p(0, .107, .636)], 5), t => .0058 - .0022 * t + (t > .9 ? .003 * Math.sin((t - .9) * 31) : 0), rosa, { seg: 9 }); F.klot(p(0, .1065, .640), .0076, rosa, { seg: 9, n: 7, kz: 1.25 });
    F.ror(bana([p(0, .106, .647), p(0, .104, .656), p(0, .097, .662), p(0, .089, .662)], 3), (t) => .0046 * (1 - t * .75), t => t > .45 ? svart : vit, { seg: 8 }); for (const x of [-1, 1]) F.klot(p(x * .0062, .109, .641), .0018, yta(0xffd84a, 0, .9), { seg: 6, n: 4 });
    for (const x of [-1, 1]) for (let i = 0; i < 5; i++) { const k = i / 4; F.blad(p(x * .007, .007 - k * .004, .592 - k * .006), p(x * lerp(.75, .5, k), lerp(.5, -.1, k), 1), p(x * .4, 1, -.2), lerp(.105, .085, k), t => .0125 * Math.pow(Math.max(0, Math.sin(Math.PI * (.12 + .84 * t))), .6), (t, q) => t > .66 && i > 1 ? svart : dun(t, q), { n: 7, k: 4, boj: .1, vik: .3 }); }
    const r = haspelrulle(F, RULLE, 1.2, { hus: dunig, spole: silver, detalj: svart, lina: yta(0xfff4f0, 0, .4, 9), knopp: het });
    return under(F, r, { bojning: 1, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R]), { ram: silver, inre: het, trad: yta(0x1b171a, .1, .7, 5), kant: silver })] });
  },
  // leoparden, med svansen lindad runt spöet
  af_spo10(F) {
    const rb = smal(.0094, .002), pals = yta(0xf0c27a, 0, .5, T.leopard), slat = yta(0x2a1b12, .3, .92), guld = yta(0xf0bd52, 1, .9), svart = yta(0x120f0e, .3, .92), gron = yta(0xa6d63a, .2, 1);
    handtag(F, { bak: pals, fram: pals, faste: svart, metall: guld, ring: guld, knopp: svart, tjock: 1.15 }); klinga(F, rb, .56, slat); lindning(F, rb, .6, .03, { ...guld, t: 5 }, svart);
    const p = varv(.62, 1.24, s => rb(s) + .0068, 3.2, .4, 66); F.ror(p, t => .0072 * Math.min(1, .5 + t * 8) * (1 - .15 * t) * (t > .97 ? .55 : 1), t => t > .86 ? svart : pals, { seg: 9 });
    for (const s of [.1, .2]) krage(F, s, .01, .0174, guld); for (let i = 0; i < 6; i++) { const v = i / 6 * PI2; F.klot([Math.cos(v) * .0118, Math.sin(v) * .0118, .562], .0034, gron, { seg: 7, n: 5 }); }
    const r = haspelrulle(F, RULLE, 1.24, { hus: pals, spole: guld, detalj: svart, lina: yta(0xf6e2b0, .1, .45, 9), knopp: gron });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.slice(1).map(([s, R]) => [s, R * 1.15]), { ram: guld, inre: svart, trad: yta(0x120f0e, .1, .8, 5), kant: guld })] });
  },
  // elefanten: grått skinn, och betar snidade av nöt
  af_spo11(F) {
    const rb = smal(.0104, .0023), gra = yta(0x8b8784, 0, .4, T.skinn), vit = yta(0xf9f0da, .02, .9), snid = yta(0xf6ead0, .1, .8, 11), guld = yta(0xffd070, 1, .92), sten = yta(0xb5202a, .3, 1);
    handtag(F, { bak: gra, fram: gra, faste: snid, metall: guld, avtryckare: true, ring: guld, knopp: vit, tjock: 1.2 }); klinga(F, rb, .56, vit, 24); for (const s of [.60, .64]) krage(F, s, .012, .0128, guld); for (const s of [.95, 1.5]) { bit(F, [[s, rb(s)], [s + .004, rb(s) + .0014], [s + .08, rb(s + .08) + .0014], [s + .084, rb(s + .084)]], snid); }
    for (const x of [-1, 1]) F.ror(bana([[x * .010, -.004, .600], [x * .034, -.008, .625], [x * .056, .004, .680], [x * .060, .034, .745], [x * .046, .068, .795]], 4), t => .0098 * Math.pow(1 - t, .7) + .0006, vit, { seg: 8 }); for (const x of [-1, 1]) F.ring([x * .030, -.007, .620], [x * .8, .0, .9], .0095, .0024, guld, { seg: 14 });
    for (let i = 0; i < 6; i++) { const v = i / 6 * PI2 + .5; F.klot([Math.cos(v) * .0142, Math.sin(v) * .0142, .566], .0036, sten, { seg: 6, n: 4 }); } krage(F, .566, .014, .0140, guld);
    const r = multirulle(F, RULLE, 1.14, { gavel: vit, ram: guld, spole: guld, lina: yta(0xf9f0da, 0, .35, 9), knopp: sten });
    return { ...r, bojning: .85, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.filter((_, i) => i !== 1).map(([s, R]) => [s + .05 * (1 - (s - .98) / 1.8), R * 1.25]), { ram: guld, inre: vit, trad: { ...guld, t: 5 }, kant: vit, bred: 1.15 })] };
  },
  // Kilimanjaro: savannen nederst, sedan klippa, och snö på toppen
  af_spo12(F) {
    const rb = smal(.0096, .002), berg = yta(0xf4faff, .1, .9, T.berg), sno = yta(0xffffff, 0, .6, T.glimmer), is = yta(0xbfe6ff, .2, 1), klippa = yta(0x5a5768, .1, .4), silver = yta(0xe2edf6, 1, .93);
    handtag(F, { bak: berg, fram: berg, faste: klippa, metall: silver, ring: silver, knopp: yta(0xd9a83c, 0, .5), tjock: 1.14 }); klinga(F, rb, .56, berg, 40);
    // berget: en bred topp med platt krater och en taggigare bredvid, snö upptill och klippa nertill
    const V = .4, upp = [-Math.sin(V), Math.cos(V), 0];
    for (const [s, h, r, platt, g] of [[.635, .050, .0400, .20, .10], [.590, .030, .0240, .04, .18]]) { const n = (q, j) => 1 + g * Math.sin(q * 5 + j * .6) + g * .5 * Math.sin(q * 11 + j); F.svarv([[h * .02, r * .2, klippa], [h * .10, r * .96, klippa], [h * .16, r * .92, klippa], [h * .34, r * .70, klippa], [h * .46, r * .55, klippa], [h * .42, r * .63, sno], [h * .60, r * .44, sno], [h * .82, r * .27, sno], [h, r * platt, sno], [h * (platt > .1 ? .93 : 1), 0, is]], klippa, { o: [0, 0, s], d: upp, u: [0, 0, 1], ky: 1.1, seg: 14, n }); }
    lindning(F, rb, .69, .03, yta(0xbfe6ff, .2, .8, 5), silver);
    const r = haspelrulle(F, RULLE, 1.26, { hus: sno, spole: silver, detalj: klippa, lina: yta(0xcdeaff, .1, .5, 9), knopp: is });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.08]), { ram: silver, inre: is, trad: yta(0xbfe6ff, .2, .8, 5), kant: silver })] });
  },
  // solen: glödande spö med strålar, och rullen är en solskiva
  af_spo13(F) {
    const rb = smal(.0098, .0021), sol = yta(0xffa21c, 0, .8, T.sol), guld = yta(0xffd25a, 1, .93), ljus = yta(0xfff2b0, 0, .9, T.sol), mork = yta(0x7a2a0c, .5, .85), flamma = (t) => yta([1, lerp(.88, .30, t), lerp(.40, .03, t)], 0, .8, T.glod);
    handtag(F, { bak: sol, fram: sol, faste: mork, metall: guld, ring: guld, knopp: ljus, tjock: 1.12 }); klinga(F, rb, .56, sol, 40); krage(F, .567, .016, .0145, guld);
    for (let i = 0; i < 14; i++) { const v = i / 14 * PI2, c = Math.cos(v), z = Math.sin(v), L = i % 2 ? .036 : .056; F.blad([c * .0125, z * .0125, .574], [c, z, .42], [0, 0, -1], L, t => (i % 2 ? .0052 : .0068) * Math.pow(1 - t, .8) * (1 + .25 * Math.sin(t * 9)), flamma, { n: 6, k: 2, boj: .12, vrid: (i % 2 ? .5 : -.5) }); }
    lindning(F, rb, .635, .03, { ...guld, t: 5 }, mork);
    const k = 1.34, r = skivrulle(F, RULLE, k, { flans: sol, kant: guld, nav: guld, fot: guld, hal: 0, knopp: guld, lina: yta(0xfff0b0, .1, .5, 9), bredd: 1.15, tjock: 1.3 }); for (const x of [-1, 1]) for (let i = 0; i < 10; i++) { const v = i / 10 * PI2; F.svarv([[0, .0088], [.0125, 0]], guld, { o: [x * .0135 * k, r.y + Math.sin(v) * .0305 * k, RULLE + Math.cos(v) * .0305 * k], d: [x * .12, Math.sin(v), Math.cos(v)], u: [1, 0, 0], ky: .4, seg: 5, ank: RULLE, del: 1 }); }
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.1]), { ram: guld, inre: ljus, trad: yta(0x7a2a0c, .2, .8, 5), kant: guld, bred: 1.1 })] });
  },
  // faraos spö: guld och lapis lazuli, med kobran som vakar
  af_spo14(F) {
    const rb = smal(.0098, .0021), rand = yta(0xffca48, 1, .92, T.randig), guld = yta(0xffcf52, 1, .94), lapis = yta(0x1a3fb0, .15, .97), turkos = yta(0x1fc3b8, .1, .97), karneol = yta(0xe0461f, .15, .97), ljus = yta(0xfff0b4, 1, .96);
    handtag(F, { bak: rand, fram: rand, faste: guld, metall: ljus, ring: ljus, knopp: turkos, tjock: 1.14 }); klinga(F, rb, .56, rand, 34);
    // halskragen: rader av stavar i guld, turkos och röd karneol
    for (const [r0, r1, y, n, z] of [[.0105, .020, lapis, 10, 0], [.019, .029, turkos, 14, -.002], [.028, .036, karneol, 18, -.005]]) for (let i = 0; i < n; i++) { const v = i / n * PI2, c = Math.cos(v), q = Math.sin(v); F.svarv([[0, .0016], [.001, .0026], [r1 - r0 - .001, .0032], [r1 - r0, .002]], y, { o: [c * r0, q * r0, .566 + z], d: [c, q, -.24], u: [0, 0, 1], ky: .55, seg: 5 }); }
    for (const [R, z] of [[.0195, .001], [.0285, -.0015], [.0370, -.005]]) F.ring([0, 0, .566 + z], [0, 0, 1], R, .0013, guld, { seg: 26, n: 4 }); krage(F, .567, .014, .0135, guld);
    // kobran reser sig framför kragen
    const V = .4, p = (x, y, z) => [x * Math.cos(V) - y * Math.sin(V), x * Math.sin(V) + y * Math.cos(V), z];
    F.ror(bana([p(0, .009, .72), p(0, .0125, .66), p(0, .020, .628), p(0, .036, .616), p(0, .056, .622), p(0, .070, .620), p(0, .076, .608), p(0, .075, .596)], 5), t => .0048 * Math.min(1, .25 + t * 4) * (t > .86 ? 1.25 : 1) * (t > .985 ? .5 : 1), guld, { seg: 9 });
    F.blad(p(0, .026, .6185), p(0, 1, .06), p(0, .06, -1), .047, t => .0165 * Math.pow(Math.max(0, Math.sin(Math.PI * (.06 + .88 * t))), .8), (t, q) => Math.abs(q) > .82 ? ljus : Math.floor(t * 9) % 2 ? lapis : Math.abs(q) < .3 ? karneol : turkos, { n: 14, k: 6, vik: -.25 }); for (const x of [-1, 1]) F.klot(p(x * .0048, .0785, .600), .002, karneol, { seg: 6, n: 4 });
    const r = haspelrulle(F, RULLE, 1.34, { hus: guld, spole: lapis, detalj: turkos, lina: yta(0xfff0b4, .3, .6, 9), knopp: karneol });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.12]), { ram: guld, inre: turkos, trad: yta(0x1a3fb0, .2, .85, 5), kant: ljus, bred: 1.1 })] });
  },
};
} });
