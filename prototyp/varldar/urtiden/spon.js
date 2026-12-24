// Urtidens fiskespön i 3D. Byggs av samma delar som Nordens (prototyp/spomodell.js, som laddas efter den här filen och ger oss delarna i D).
// Ändras något här: node spon/bilder.cjs urtiden
VARLD.lagg('urtiden', { spomodeller(D) {
const { LANG, RULLE, PI2, lerp, yta, bit, krage, lindning, klinga, oglor, haspelrulle, multirulle, lagrulle, skivrulle, handtag, smal, lov, under, bladform, bana, varv, knutenlina, RAD_S, SVART } = D;
const T = D.monster({
  tra: D.TRA,
  // ormbunkens luden stjälk: korta fjun åt ett håll
  luden: 'float n=br(vec2(a*9.,s*70.)),m=br(vec2(a*26.,s*230.)),v=syns(s*230.);f*=.76+.36*n;f=mix(f,vec3(.46,.27,.12),smoothstep(.56,.78,m)*.55*v);b*=.6;',
  // kottepalmens stam: fästen efter gamla blad i spiral
  kotte: 'vec2 q=runt(a,s,R,vP,6.,.019);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float v=syns(q.y),d=max(abs(g.x)*1.2+abs(g.y)*.9,abs(g.y)*1.5),i=h2(floor(q));f*=.70+.5*i*v+.2*(1.-v)*.5;f=mix(f,f*.36,smoothstep(.42,.56,d)*v);f=mix(f,vec3(.80,.62,.40),(1.-smoothstep(.05,.22,d))*v*.55);N=normalize(N+vT*g.y*v*.8);',
  // fjällträdets rutor på snedden
  rutor: 'vec2 q=runt(a,s,R,vP,5.,.030);float v=syns(q.y),u=abs(fract(q.x+q.y)-.5)*2.,w=abs(fract(q.x-q.y)-.5)*2.,k=max(u,w),m=1.-smoothstep(.0,.20,max(1.-u,1.-w)-.0);f*=.80+.32*br(vec2(a*6.,s*60.));f=mix(f,f*.40,smoothstep(.76,.94,k)*v);f=mix(f,vec3(.86,.76,.56),smoothstep(.40,.10,k)*v*.75);N=normalize(N+vT*(fract(q.x+q.y)-.5)*v*.5);',
  // fräkens leder: räfflor på längden och en mörk krage vid varje led
  leder: 'float q=s/.105,g=fract(q),v=syns(q*6.),r=.5+.5*sin(a*14.);f*=.84+.24*r*v;f=mix(f,vec3(.10,.13,.05),(1.-smoothstep(.02,.07,g))*v);f=mix(f,vec3(.80,.86,.52),smoothstep(.06,.085,g)*(1.-smoothstep(.09,.15,g))*v*.8);',
  // vingen på en trollslända: ådror, och hinnan skiftar i färg
  adror: 'vec2 q=vP.xz*vec2(130.,95.);vec3 c=cell(q,97.);float e=c.y-c.x,l=abs(dot(N,V));vec3 k=.5+.5*cos(6.2832*(l*.8+br(vP.xz*30.)*.9+vec3(.0,.3,.62)));f=mix(f,k*vec3(.75,1.,1.),.42);f=mix(f,vec3(.10,.20,.18),(1.-smoothstep(.03,.09,e))*.7);sjalv=.16;',
  // bärnsten: ljuset samlas inuti, med bubblor och små strimmor
  barnsten: 'float n=br(vP.xz*vec2(70.,24.)+vP.y*40.),m=br(vP.xy*180.+s*60.),l=abs(dot(N,V));f=mix(vec3(.56,.17,.01),vec3(1.,.64,.10),smoothstep(.15,.95,l*.8+n*.5));f=mix(f,vec3(1.,.90,.50),smoothstep(.66,.80,m)*.55);f*=.82+.36*n;sjalv=.22;b=1.;',
  // ammonitens pärlemor: eldfärger mellan ribborna
  opal: 'float n=br(vP.xy*60.+s*21.),m=br(vP.yz*150.+a),l=abs(dot(N,V));vec3 k=.5+.5*cos(6.2832*(n*1.3+m*.5+l*.7+vec3(.02,.36,.70)));k=mix(vec3(dot(k,vec3(.33))),k,.55)*vec3(1.12,.86,.66);f=mix(f,k,.50);f*=.76+.36*smoothstep(.3,.6,m);sjalv=.09;',
  // trilobitens leder: tre valkar på längden och ränder tvärs över
  trilobit: 'float q=s/.0125,g=fract(q),v=syns(q),u=abs(fract(a/6.2832*3.+.25)-.5)*2.;f*=.86+.26*br(vec2(a*5.,s*90.));f*=1.-.55*v*(1.-smoothstep(.0,.26,g));f*=1.+.20*v*smoothstep(.45,.7,g);f=mix(f,f*.45,smoothstep(.80,.96,u)*.8);N=normalize(N+vT*v*(g-.5)*.9);',
  // flygödlans hud: ådror och tunna veck, varmare där ljuset går igenom
  hinna: 'float n=br(vec2(a*3.,s*18.)),w=abs(fract(s*16.+br(vec2(a*2.,s*9.))*1.6)-.5),v=syns(s*16.);f*=.80+.38*n;f=mix(f,f*.48,(1.-smoothstep(.02,.09,w))*v*.8);f+=vec3(.10,.03,.01)*smoothstep(.5,.8,n);',
  // små knottriga fjäll med mörka ränder
  knottra: 'vec2 q=runt(a,s,R,vP,11.,.0088);vec3 c=cell(q,11.);float v=syns(q.y),r=smoothstep(.10,.32,abs(fract(s*5.4+.16*sin(a)+.2*br(vec2(a*2.,s*14.)))-.5));f*=mix(1.,.70+.55*smoothstep(.55,.05,c.x),v);f*=mix(.44,1.,r);N=normalize(N+vT*(c.x-.3)*v*.35);',
  // pansar: benplattor med rundade knoppar
  pansar: 'vec2 q=runt(a,s,R,vP,4.,.034);vec3 c=cell(q,4.);float e=c.y-c.x,v=syns(q.y),k=br(vP.xy*420.+s*300.);f*=.74+.34*c.z+.22*smoothstep(.45,.75,k);f=mix(f,vec3(.10,.09,.08),(1.-smoothstep(.03,.11,e))*v);f=mix(f,f*1.35,smoothstep(.5,.1,c.x)*v*.6);N=normalize(N+vT*(c.x-.35)*v*.4);',
  // seglet: röda och mörka band
  segel: 'float n=br(vP.xy*40.+s*12.),w=.5+.5*sin(s*62.+n*4.);f=mix(f,vec3(.88,.24,.06),smoothstep(.45,.85,w)*.9);f=mix(f,vec3(.09,.08,.07),smoothstep(.30,.05,w)*.7);f*=.95+.34*n;sjalv=.16;',
  // hajskinn: mörk rygg och ljus buk
  haj: 'float o=smoothstep(-.35,.15,sin(a)+(br(vec2(a*3.,s*22.))-.5)*.5);f=mix(vec3(.88,.90,.90),f,o);float p=br(vec2(a*26.,s*420.));f*=.9+.2*mix(.5,p,syns(s*420.));',
  // järnmeteorit: kristaller som korsar varandra, som när en meteorit har slipats och etsats
  meteor: 'float x=a*R*1000.,y=s*1000.,p1=abs(fract((x+y*.58)*.13+br(vec2(y*.05,1.))*.4)-.5),p2=abs(fract((x-y*.58)*.13+br(vec2(y*.05,7.))*.4)-.5),p3=abs(fract(y*.15+.3)-.5),v=syns(s*150.),k=max(step(.36,p1)*.55,max(step(.38,p2)*.8,step(.40,p3)));f*=mix(1.,.62+.75*k,v);metall=.95;b=.75+.2*k;',
  // rymdsten som glöder i sprickorna: violett innerst och blått längst ut
  rymd: 'vec2 q=runt(a,s,R,vP,5.,.026);vec3 c=cell(q+.25*br(q*3.),5.);float e=c.y-c.x,v=syns(q.y),n=br(q*1.3+vec2(uT*.12,-uT*.09)),k=(1.-smoothstep(.02,.05+.17*n,e))*mix(.6,1.,v),st=step(.965,h2(floor(q*7.)))*v;f*=.65+.7*br(q*6.);vec3 L=mix(vec3(.52,.10,1.),vec3(.45,.95,1.),smoothstep(.0,1.,k*n*1.7));f=mix(f,L,k);f+=st*(.5+.5*sin(uT*2.+q.x*9.));metall*=1.-k;b=mix(b,.35,1.-k);sjalv=k*(.6+.3*n)+st*.5;',
  glod: 'sjalv=.62;', moln: 'sjalv=.18;',
});
// en platt cirkel av samma punkter vridna runt spöet: V tar ut att rullen hänger lite snett (under)
const V = .4, upp = (x, y, z) => [x * Math.cos(V) - y * Math.sin(V), x * Math.sin(V) + y * Math.cos(V), z];
const BEN = yta(0xf1e6cc, 0, .7), BENMORK = yta(0xc9b48c, 0, .5), BRONS = yta(0xc98a4a, 1, .82), SENA = yta(0x9a6a3c, 0, .3, 5);
// en tand eller klo: s = var roten sitter, d = åt vilket håll den pekar, krok = hur mycket den böjer sig mot k
const tand = (F, o, d, L, r, y, { krok = 0, k = [0, 0, 1], n = 6, platt = 1 } = {}) => F.ror(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return o.map((x, j) => x + d[j] * L * t + k[j] * L * krok * t * t); }), t => r * Math.pow(Math.max(0, 1 - t), .8) * platt + .0002, y, { seg: 7 });
// ett ormbunksblad: mittnerv med småblad på var sida
const ormblad = (F, o, d, u, L, y, n = 12) => {
  const l = Math.hypot(...d), e = d.map(x => x / l), s = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], P = t => o.map((x, j) => x + e[j] * L * t + u[j] * L * (.30 * t - .55 * t * t));
  F.ror([0, .25, .5, .75, 1].map(P), t => .0013 * (1 - t * .7), y, { seg: 4 });
  for (let i = 1; i < n; i++) for (const m of [-1, 1]) { const t = i / n; F.blad(P(t), s.map((x, j) => x * m + e[j] * .55), u, L * .34 * Math.pow(Math.sin(Math.PI * Math.min(1, .10 + t * .9)), .8), bladform(L * .042, .4, .8), y, { n: 3, k: 1, boj: .12 }); }
};

return {
  // en ormbunke, med toppen hoprullad som ett snigelhus
  ur_spo1(F) {
    const rb = s => lerp(.0136, .0026, Math.pow(s / LANG, .82)), stjalk = yta(0x7c8a34, 0, .35, T.luden), gron = (t, q) => yta([lerp(.16, .42, t || 0), lerp(.42, .70, t || 0), .14], 0, .5), brun = yta(0x5a3a1c, 0, .3, T.luden);
    F.ror(Array.from({ length: 49 }, (_, i) => { const s = i / 48 * LANG; return [Math.sin(s * 2.6) * .0065 * (i > 46 ? 0 : 1), Math.sin(s * 1.9 + 1) * .0035 * (i > 46 ? 0 : 1), s]; }), t => rb(t * LANG) * (t ? 1 : .6), stjalk, { seg: 10, del: 3 });
    bit(F, [[.1, .012], [.104, .0188], [.405, .0174], [.41, .012]], yta(0xb58a50, 0, .2, 6)); for (const s of [.112, .398]) bit(F, [[s - .010, .017], [s - .008, .0196], [s + .008, .0194], [s + .010, .017]], brun);
    for (const [s, v, L] of [[.60, 1.2, .150], [.66, 3.4, .135], [.72, 5.4, .120], [.92, 2.2, .100], [1.16, 4.4, .078]]) { const c = Math.cos(v), z = Math.sin(v); ormblad(F, [Math.sin(s * 2.6) * .0065 + c * .006, z * .006, s], [c, z, .9], [-c * .5, -z * .5, .8], L, gron); }
    for (const [s, v, k] of [[.545, 1.97, 1], [.80, .4, .6]]) { const c = Math.cos(v), z = Math.sin(v), o = [c * .014, z * .014, s], p = (x, y) => [o[0] + c * x, o[1] + z * x, o[2] + y]; F.ror([[0, 0], [.012, .010], [.022, .030], ...Array.from({ length: 22 }, (_, i) => { const w = -1.2 + i * .50, R = .019 * (1 - i / 24); return [.040 - Math.cos(w) * R, .040 + Math.sin(w) * R]; })].map(([x, y]) => p(x * k, y * k)), t => (.0056 - .0036 * t) * k, gron(.7), { seg: 7, ank: s }); }
    return { lina: knutenlina(F, s => rb(s) * .8, yta(0xb58a50, 0, .4, 5)), bojning: 1.12 };
  },
  // stammen på en kottepalm med styva blad och en kotte
  ur_spo2(F) {
    const rb = s => lerp(.0150, .0025, Math.pow(s / LANG, .85)), stam = yta(0x8a5f3a, 0, .3, T.kotte), blad = t => yta([lerp(.10, .30, t), lerp(.34, .56, t), lerp(.16, .26, t)], 0, .7), kotte = yta(0xe0842a, 0, .5), k2 = yta(0xf6b24a, 0, .6);
    F.ror(Array.from({ length: 45 }, (_, i) => { const s = i / 44 * LANG; return [Math.sin(s * 2) * .004 * (i > 42 ? 0 : 1), 0, s]; }), t => rb(t * LANG) * (t ? 1 : .6), stam, { seg: 11, del: 3 });
    bit(F, [[.1, .012], [.104, .0196], [.25, .0184], [.405, .0178], [.41, .012]], yta(0xd8b26a, 0, .25, 6)); for (let i = 0; i < 15; i++) { const v = i * 2.4, s = .66 + i * .0035, L = .150 - (i % 3) * .016, c = Math.cos(v), z = Math.sin(v); F.blad([c * .008, z * .008, s], [c, z, .55 + i * .05], [-c * .4, -z * .4, 1], L, t => .0125 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .12 + t * .88))), .6) * (Math.round(t * 16) % 2 ? 1 : .34), blad, { n: 16, k: 2, boj: .22, vik: -.35 }); }
    for (let r = 0; r < 7; r++) for (let i = 0; i < 7; i++) { const v = (i + r * .5) / 7 * PI2, R = .0165 * Math.sin(Math.PI * (.22 + .72 * r / 7)); F.klot([Math.cos(v) * R, Math.sin(v) * R, .69 + r * .0085], .0052, r % 2 ? kotte : k2, { seg: 6, n: 4, ank: .7 }); }
    return { lina: knutenlina(F, rb, yta(0xd8b26a, 0, .4, 5)), bojning: 1.1 };
  },
  // en gren från ett fjällträd, med en träskiva som rulle
  ur_spo3(F) {
    const rb = smal(.0104, .0023), bark = yta(0x8d8468, 0, .25, T.rutor), tra = yta(0xb07b45, 0, .5, T.tra), mork = yta(0x4a3a26, 0, .3, T.rutor), rep = yta(0xcdb488, 0, .12, 6), gron = yta(0x5f8a34, 0, .5);
    bit(F, [[0, 0], [.001, .013], [.008, .0185], [.034, .0190], [.044, .0165]], mork); bit(F, [[.044, .0160], [.285, .0150], [.287, .0138]], rep); bit(F, [[.287, .0148], [.43, .0150], [.45, .0150], [.54, .0124], [.56, .0106]], bark); for (const s of [.30, .43, .55]) lindning(F, () => .0140, s, .012, yta(0x5a3a1c, 0, .3, 6)); klinga(F, rb, .555, bark);
    for (let i = 0; i < 26; i++) { const v = i * 2.4, s = .60 + i * .0042, c = Math.cos(v), z = Math.sin(v); F.blad([c * rb(s) * .8, z * rb(s) * .8, s], [c, z, 1.1], [-c, -z, .6], .058 - i * .0007, bladform(.0030, .3, .8), gron, { n: 4, k: 1, boj: .35 }); }
    const r = skivrulle(F, RULLE, 1.2, { flans: tra, kant: mork, nav: mork, fot: mork, lina: yta(0xe9dcc0, 0, .3, 9), knopp: tra, bredd: 1.1, tjock: 2 });
    return under(F, r, { bojning: 1.05, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .85]), { ram: mork, inre: tra, trad: rep, kant: yta(0x5a3a1c, 0, .3) })] });
  },
  // jättefräken: ledad, med kransar av smala blad
  ur_spo4(F) {
    const rb = smal(.0094, .0019), stam = yta(0x7fae3a, 0, .55, T.leder), ljus = yta(0xb8d468, 0, .55), mork = yta(0x35501c, 0, .5), kott = yta(0xd98a34, 0, .5);
    handtag(F, { bak: yta(0xd9c48a, 0, .25, 6), fram: yta(0xd9c48a, 0, .25, 6), faste: mork, metall: BRONS, ring: mork, knopp: stam, tjock: 1.05 }); klinga(F, rb, .56, stam, 46);
    for (const [s, L, n] of [[.63, .070, 14], [.735, .058, 13], [.84, .046, 12], [1.155, .034, 10]]) { bit(F, [[s - .007, rb(s)], [s - .005, rb(s) + .0024], [s + .004, rb(s) + .0030], [s + .006, rb(s)]], mork, { seg: 10 }); for (let i = 0; i < n; i++) { const v = i / n * PI2, c = Math.cos(v), z = Math.sin(v), R = rb(s); F.ror([[c * R, z * R, s], [c * (R + L * .45), z * (R + L * .45), s + L * .34], [c * (R + L * .70), z * (R + L * .70), s + L * .95]], t => .0017 * (1 - t * .75), ljus, { seg: 4 }); } }
    for (const v of [1.2, 3.2, 5.1]) { const c = Math.cos(v), z = Math.sin(v); F.ror([[c * .008, z * .008, .585], [c * .020, z * .020, .600], [c * .026, z * .026, .632]], () => .0018, ljus, { seg: 5 }); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const w = (i + r * .5) / 6 * PI2, q = .0062 * Math.sin(Math.PI * (.2 + .7 * r / 5)); F.klot([c * .0265 + Math.cos(w) * q, z * .0265 + Math.sin(w) * q, .634 + r * .0056], .0026, kott, { seg: 5, n: 3 }); } }
    const r = skivrulle(F, RULLE, 1.22, { flans: ljus, kant: mork, nav: BRONS, fot: BRONS, lina: yta(0xf2efd0, 0, .3, 9), knopp: kott, hal: 6, halyta: mork, bredd: 1.05, tjock: 1.2 });
    return under(F, r, { bojning: 1.05, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .92]), { ram: BRONS, inre: ljus, trad: yta(0x35501c, 0, .6, 5), kant: BRONS })] });
  },
  // en jättetrollslända har satt sig på spöet
  ur_spo5(F) {
    const kropp = yta(0x1c7a6a, .35, .9, 7), mork = yta(0x123a38, .3, .85), vinge = yta(0xbfe6e2, .1, .95, T.adror), oga = yta(0xc8401c, .2, 1), silver = yta(0xd8e4e4, 1, .9), rb = smal(.0086, .0018);
    handtag(F, { bak: mork, fram: mork, faste: silver, metall: silver, ring: oga, knopp: kropp, tjock: 1.02 }); klinga(F, rb, .56, yta(0x174e4a, .3, .9), 28); lindning(F, rb, .60, .03, yta(0x35c2aa, .1, .8, 5), silver);
    F.ror([upp(0, .016, .985), upp(0, .018, .90), upp(0, .019, .80), upp(0, .020, .72)], t => .0044 + .0012 * Math.abs(Math.sin(t * 26)), kropp, { seg: 8, ank: .8 }); F.svarv([[0, .004], [.008, .0098], [.024, .0112], [.040, .0072], [.046, .004]], kropp, { o: upp(0, .021, .676), seg: 12 }); F.klot(upp(0, .021, .664), .0082, mork, { seg: 10, n: 7 }); for (const x of [-1, 1]) F.klot(upp(x * .0066, .0245, .660), .0066, oga, { seg: 10, n: 7 });
    for (const x of [-1, 1]) for (const [s, L, w, z] of [[.690, .158, .0240, -.24], [.716, .146, .0290, .30]]) F.blad(upp(x * .005, .026, s), upp(x, .16, z), upp(0, 1, 0), L, t => w * Math.pow(Math.sin(Math.PI * (.10 + .84 * t)), .55), (t, q) => t > .80 && t < .87 && q > .5 ? mork : vinge, { n: 14, k: 4, boj: .05 });
    for (const x of [-1, 1]) for (const s of [.682, .694, .706]) F.ror([upp(x * .006, .016, s), upp(x * .017, .013, s - .004), upp(x * .010, .002, s - .002)], () => .0011, mork, { seg: 4 });
    const r = haspelrulle(F, RULLE, 1.2, { hus: mork, spole: silver, detalj: kropp, lina: yta(0xd8f4ee, 0, .4, 9), knopp: oga });
    return under(F, r, { bojning: 1, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .06, R]), { ram: silver, inre: kropp, trad: yta(0x35c2aa, .1, .8, 5), kant: silver })] });
  },
  // bärnsten, med en mygga som har suttit fast i hundra miljoner år
  ur_spo6(F) {
    const barn = yta(0xf09a1c, 0, 1, T.barnsten), guld = yta(0xe8b25a, 1, .9), brun = yta(0x5a2c0c, .05, .85, T.tra), svart = yta(0x1a0f08, 0, .5), rb = smal(.0090, .0019);
    handtag(F, { bak: brun, fram: brun, faste: guld, metall: guld, ring: barn, knopp: barn, tjock: 1.08 }); klinga(F, rb, .56, barn, 34); for (const [s, l] of [[.585, .02], [1.54, .025]]) lindning(F, rb, s, l, yta(0x7a3c10, 0, .7, 5), guld);
    // klumpen som myggan sitter i, hållen av tre klor av guld
    F.svarv([[0, .004], [.006, .0150], [.022, .0235], [.044, .0250], [.066, .0190], [.078, .0110], [.082, .004]], barn, { o: upp(0, .020, .625), u: upp(0, 1, 0), ky: .78, seg: 14 }); for (const v of [.2, 2.3, 4.4]) F.ror(bana([upp(Math.cos(v) * .010, .004 + Math.sin(v) * .008, .604), upp(Math.cos(v) * .026, .020 + Math.sin(v) * .021, .622), upp(Math.cos(v) * .0262, .020 + Math.sin(v) * .021, .660)], 4), t => .0030 * (1 - t * .6), guld, { seg: 6 });
    F.ror([upp(0, .0405, .652), upp(0, .0418, .664), upp(.001, .0405, .682)], t => .0022 * (1 - t * .6), svart, { seg: 6 }); F.klot(upp(0, .0412, .6485), .0021, svart, { seg: 6, n: 4 }); for (const x of [-1, 1]) { F.blad(upp(x * .001, .0415, .657), upp(x * .75, .02, 1), upp(0, 1, 0), .018, bladform(.0026, .6, .5), yta(0x8a5a2a, 0, .9), { n: 4, k: 1, boj: .3 }); for (const s of [.655, .660, .665]) F.ror([upp(x * .001, .041, s), upp(x * .0075, .0405, s + (s - .660) * 1.4), upp(x * .0125, .0355, s + (s - .660) * 2.2)], () => .0005, svart, { seg: 3 }); }
    const r = haspelrulle(F, RULLE, 1.22, { hus: barn, spole: guld, detalj: brun, lina: yta(0xffe0a0, 0, .4, 9), knopp: barn });
    return under(F, r, { bojning: 1, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R]), { ram: guld, inre: barn, trad: yta(0x7a3c10, 0, .7, 5), kant: guld })] });
  },
  // en ammonit som rulle, med skal av opal
  ur_spo7(F) {
    const opal = yta(0xd08a5a, .15, .97, T.opal), sten = yta(0x5a4a3c, 0, .4), brons = BRONS, vit = yta(0xf2e8d4, .05, .85), rb = smal(.0092, .0020);
    handtag(F, { bak: yta(0x4a3a30, 0, .3, 6), fram: yta(0x4a3a30, 0, .3, 6), faste: brons, metall: brons, ring: opal, knopp: opal, tjock: 1.08 }); klinga(F, rb, .56, sten, 30); for (const [s, l] of [[.60, .03], [.86, .025], [1.52, .025]]) lindning(F, rb, s, l, { ...opal, t: T.opal }, brons);
    const skal = (o, y0, R0, ank, x0, bred) => { const n = 88; F.ror(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, v = .4 - t * 3.0 * PI2, R = R0 * Math.exp(-2.35 * (1 - t)) ; return [x0 - (1 - t) * .001, y0 + Math.sin(v) * R, o + Math.cos(v) * R]; }), t => R0 * .335 * Math.exp(-2.35 * (1 - t)) * (1 + .10 * Math.sin(t * 190)) * bred, t => t > .985 ? vit : opal, { seg: 11, ank, del: ank === RULLE ? 1 : 0 }); };
    const k = 1.24, r = skivrulle(F, RULLE, k, { flans: sten, kant: brons, nav: brons, fot: brons, lina: yta(0xf2e8d4, 0, .35, 9), knopp: opal, bredd: 1.05, tjock: 1 }); skal(RULLE, r.y, .0400 * k, RULLE, -.0105 * k * 1.05 - .010, .92);
    for (const [s, R, v] of [[.665, .0150, 1.97], [.735, .0118, 2.5], [.795, .0092, 1.5]]) { const c = Math.cos(v), z = Math.sin(v), n = 40; F.ror(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = -t * 2.4 * PI2, q = R * Math.exp(-2.1 * (1 - t)), x = Math.sin(w) * q, h = rb(s) + .003; return [c * h - z * x, z * h + c * x, s + Math.cos(w) * q]; }), t => R * .32 * Math.exp(-2.1 * (1 - t)), opal, { seg: 7, ank: s }); }
    return under(F, r, { bojning: 1, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * .95]), { ram: brons, inre: opal, trad: yta(0x8a4a2a, 0, .6, 5), kant: brons })] });
  },
  // en trilobit håller sig fast framför handtaget
  ur_spo8(F) {
    const skal = yta(0x7a5636, .12, .8, T.trilobit), slat = yta(0x8f683f, .12, .85), mork = yta(0x3a2716, .1, .7), oga = yta(0x9fd0c8, .3, 1), rb = smal(.0094, .0020), M = .655;
    handtag(F, { bak: skal, fram: skal, faste: mork, metall: BRONS, ring: BRONS, knopp: slat, tjock: 1.12 }); klinga(F, rb, .56, yta(0x5a3f28, .1, .6), 30);
    // kroppen: huvudskölden, tolv leder och stjärten
    F.svarv([[-.030, .002], [-.027, .0180], [-.016, .0270], [0, .0300], [.008, .0290]], slat, { o: upp(0, .004, M), u: upp(0, 1, 0), ky: .62, seg: 18 }); F.svarv([[-.028, .001], [-.022, .0090], [-.006, .0125], [.010, .0100]], slat, { o: upp(0, .0165, M), u: upp(0, 1, 0), ky: .80, seg: 12 });
    for (const x of [-1, 1]) { F.klot(upp(x * .0165, .0175, M - .008), .0056, oga, { seg: 9, n: 6 }); F.ror(bana([upp(x * .0285, .003, M), upp(x * .0330, .001, M + .020), upp(x * .0290, 0, M + .050)], 4), t => .0032 * (1 - t * .85), slat, { seg: 5 }); }
    for (let i = 0; i < 12; i++) { const s = M + .012 + i * .0082, w = lerp(1, .52, Math.pow(i / 11, 1.4)); F.svarv([[-.0044, .0225 * w], [-.0020, .0272 * w], [.0024, .0268 * w], [.0050, .0225 * w]], i % 2 ? slat : skal, { o: upp(0, .003, s), u: upp(0, 1, 0), ky: .58, seg: 14 }); F.klot(upp(0, .0155 * lerp(1, .8, i / 11), s), .0062 * w, slat, { seg: 7, n: 5, kz: .72 }); for (const x of [-1, 1]) F.ror([upp(x * .0245 * w, .003, s), upp(x * .0320 * w, -.001, s + .006), upp(x * .0350 * w, -.002, s + .016)], t => .0019 * (1 - t * .8), mork, { seg: 4 }); }
    F.svarv([[-.002, .0150], [.010, .0118], [.020, .0050], [.024, 0]], slat, { o: upp(0, .003, M + .108), u: upp(0, 1, 0), ky: .58, seg: 12 });
    const r = haspelrulle(F, RULLE, 1.24, { hus: skal, spole: BRONS, detalj: mork, lina: yta(0xe8d8b0, 0, .35, 9), knopp: oga });
    return under(F, r, { bojning: .98, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R]), { ram: BRONS, inre: oga, trad: yta(0x3a2716, .1, .6, 5), kant: BRONS })] });
  },
  // flygödlan: huvudet med näbb och kam, och vingarna utfällda
  ur_spo9(F) {
    const hud = yta(0xb8532e, .02, .6, T.hinna), mork = yta(0x4a2016, .05, .55, T.hinna), nabb = yta(0xf2c25a, 0, .85), vinge = yta(0xd9743e, 0, .6, T.hinna), stal = yta(0xd8cdbc, 1, .85), rb = smal(.0098, .0021);
    handtag(F, { bak: mork, fram: mork, faste: hud, metall: stal, ring: nabb, knopp: hud, tjock: 1.14 }); klinga(F, rb, .56, hud, 32);
    F.svarv([[-.020, .010], [-.010, .0170], [.006, .0175], [.020, .0120], [.030, .0080]], hud, { o: upp(0, .012, .640), u: upp(0, 1, 0), ky: 1.05, seg: 12 }); F.svarv([[0, .0095], [.030, .0058], [.070, .0028], [.092, 0]], nabb, { o: upp(0, .0125, .660), d: upp(0, .03, 1), u: upp(0, 1, 0), kx: .8, ky: 1.1, seg: 10 }); F.blad(upp(0, .020, .650), upp(0, .75, -1), upp(1, 0, 0), .082, t => .0165 * Math.pow(1 - t, .5) * (1 - .3 * t) + .001, t => t > .55 ? mork : nabb, { n: 8, k: 3, boj: 0 }); for (const x of [-1, 1]) F.klot(upp(x * .0135, .0170, .648), .0042, SVART, { seg: 8, n: 5 });
    for (const x of [-1, 1]) { F.ror([upp(x * .010, .002, .690), upp(x * .058, .016, .660), upp(x * .150, .012, .755)], t => .0040 * (1 - t * .75), hud, { seg: 6 }); for (const [a, b, w] of [[.0, 1, .044], [.34, .72, .040]]) F.blad(upp(x * lerp(.012, .062, a), .010, lerp(.694, .672, a)), upp(x, .02, a ? .78 : .26), upp(0, 1, 0), a ? .118 : .070, t => w * Math.pow(Math.sin(Math.PI * (.30 + .68 * t)), .8), vinge, { n: 8, k: 4, boj: .06 }); }
    const r = haspelrulle(F, RULLE, 1.28, { hus: hud, spole: stal, detalj: nabb, lina: yta(0xffe9c8, 0, .35, 9), knopp: mork });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.05]), { ram: stal, inre: nabb, trad: yta(0x4a2016, .1, .7, 5), kant: stal })] });
  },
  // rovdinosauriens klor griper om spöet
  ur_spo10(F) {
    const hud = yta(0x4f6a58, .05, .6, T.knottra), klo = yta(0x20242a, .2, .97), ljus = yta(0x9fb48a, .05, .6, T.knottra), silver = yta(0xc6d0cc, 1, .9), rod = yta(0xd8502a, .1, .8), rb = smal(.0098, .0021);
    handtag(F, { bak: hud, fram: hud, faste: klo, metall: silver, ring: rod, knopp: klo, tjock: 1.16 }); klinga(F, rb, .56, hud, 34);
    F.svarv([[-.030, .0110], [-.016, .0180], [.004, .0205], [.020, .0160], [.030, .0110]], hud, { o: [0, 0, .600], seg: 14 });
    for (const [v, L] of [[0, 1], [1.05, .84], [-1.05, .84], [3.14, .74]]) { const w = v + Math.PI / 2 + V, c = Math.cos(w), z = Math.sin(w), p = (h, s) => [c * h, z * h, s]; F.ror(bana([p(.012, .606), p(.029, .622), p(.034, .606 + .046 * L), p(.026, .606 + .074 * L)], 4), t => .0082 * (1 - t * .28) * (1 + .12 * Math.sin(t * 15)), t => t > .3 && t < .4 ? ljus : hud, { seg: 8 }); F.ror(bana([p(.026, .604 + .072 * L), p(.033, .604 + .092 * L), p(.027, .604 + .118 * L), p(.012, .604 + .132 * L)], 4), t => .0072 * Math.pow(1 - t, .75) + .0003, klo, { seg: 8 }); }
    for (let i = 0; i < 6; i++) F.blad(upp(0, rb(.8) * .5, .80 + i * .045), upp(0, .55, 1), upp(1, 0, 0), .070 - i * .006, bladform(.0085 - i * .0006, .5, .7), i % 2 ? rod : ljus, { n: 6, k: 2, boj: .05 });
    const r = haspelrulle(F, RULLE, 1.3, { hus: hud, spole: silver, detalj: rod, lina: yta(0xe6efe0, 0, .35, 9), knopp: klo });
    return under(F, r, { bojning: .93, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R], i) => [s + (i ? .02 : .12), R * 1.05]), { ram: silver, inre: rod, trad: yta(0x20242a, .1, .8, 5), kant: silver })] });
  },
  // stegosaurien: två rader plattor och fyra taggar
  ur_spo11(F) {
    const hud = yta(0x6f7a3a, .02, .5, T.knottra), platta = (t, q) => yta([lerp(.86, 1, t), lerp(.36, .66, t), lerp(.12, .24, t)], 0, .7, T.moln), tagg = BEN, brons = BRONS, rb = smal(.0104, .0022);
    handtag(F, { bak: hud, fram: hud, faste: brons, metall: brons, ring: yta(0xc2562a, 0, .7), knopp: hud, tjock: 1.18 }); klinga(F, rb, .56, hud, 36);
    for (const v of [-.9, -.3, .3, .9]) { const c = Math.sin(v), z = Math.cos(v); tand(F, upp(c * .010, z * .010, .585), upp(c, z, -.55), .062, .0056, tagg, { krok: .18, k: upp(0, 0, -1) }); }
    for (let i = 0; i < 13; i++) { const x = i % 2 ? 1 : -1, s = .650 + i * .046, g = Math.sin(Math.PI * Math.min(1, .16 + i / 13 * .80)), L = .020 + .052 * g; F.blad(upp(x * rb(s) * .55, rb(s) * .55, s), upp(x * .30, 1, -.16), upp(1, -x * .3, 0), L, t => L * .66 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .24 + .76 * t))), .75) + .0006, platta, { n: 7, k: 4, boj: 0 }); }
    const r = skivrulle(F, RULLE, 1.32, { flans: hud, kant: yta(0xe08a3c, 0, .7), nav: brons, fot: brons, lina: yta(0xf0e6c4, 0, .35, 9), knopp: tagg, hal: 5, halyta: yta(0xc2562a, 0, .7), bredd: 1.15, tjock: 1.5 });
    return under(F, r, { bojning: .94, lina: [...r.lina, ...oglor(F, rb, -1, [[1.26, .0150], ...RAD_S.slice(1).map(([s, R]) => [s + .06, R * 1.05])], { ram: brons, inre: yta(0xe08a3c, 0, .7), trad: yta(0x4a5222, 0, .6, 5), kant: brons })] });
  },
  // trehorningen: nackskölden runt spöet och tre horn framåt
  ur_spo12(F) {
    const hud = yta(0x8a6a4a, .02, .5, T.knottra), skold = yta(0xb8743c, .05, .6), rand = yta(0xe0b45a, .05, .75), horn = BEN, spets = yta(0x5a4632, 0, .8), silver = yta(0xded2ba, 1, .88), rb = smal(.0104, .0022);
    handtag(F, { bak: hud, fram: hud, faste: silver, metall: silver, ring: rand, knopp: horn, tjock: 1.2 }); klinga(F, rb, .56, hud, 34);
    F.svarv([[.010, .0120], [.002, .0250], [-.012, .0400], [-.020, .0440], [-.017, .0450], [-.002, .0300], [.014, .0190], [.020, .0120]], skold, { o: [0, 0, .600], seg: 24 }); for (let i = 0; i < 17; i++) { const v = i / 17 * PI2; F.svarv([[-.003, .0045], [.006, .0034], [.013, 0]], rand, { o: [Math.cos(v) * .0425, Math.sin(v) * .0425, .580], d: [Math.cos(v) * .8, Math.sin(v) * .8, -.8], seg: 6 }); } for (let i = 0; i < 9; i++) { const v = i / 9 * PI2 + .2; F.klot([Math.cos(v) * .0315, Math.sin(v) * .0315, .5905], .0050, rand, { seg: 7, n: 5, ank: .59 }); }
    F.svarv([[-.006, .0165], [.012, .0200], [.034, .0165], [.052, .0125]], hud, { o: [0, 0, .610], seg: 14 }); for (const x of [-1, 1]) { F.ror(bana([upp(x * .011, .014, .626), upp(x * .021, .030, .660), upp(x * .024, .030, .705), upp(x * .021, .023, .748)], 4), t => .0070 * Math.pow(1 - t, .7) + .0003, t => t > .72 ? spets : horn, { seg: 8 }); F.klot(upp(x * .0165, .0095, .638), .0040, SVART, { seg: 8, n: 5 }); } tand(F, upp(0, .012, .652), upp(0, .75, 1), .040, .0056, horn, { krok: .1, k: upp(0, 1, 0) });
    const r = haspelrulle(F, RULLE, 1.32, { hus: hud, spole: silver, detalj: rand, lina: yta(0xf4ead0, 0, .35, 9), knopp: horn });
    return under(F, r, { bojning: .93, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.05]), { ram: silver, inre: rand, trad: yta(0x5a3a22, 0, .6, 5), kant: silver })] });
  },
  // pansarhajen: benplattor och käkar som saxar
  ur_spo13(F) {
    const pansar = yta(0x8c7f70, .12, .55, T.pansar), slat = yta(0x6f6459, .15, .6), klinge = yta(0xe8dcc0, .05, .85), rost = yta(0xa8482a, .1, .7), jarn = yta(0x8b9298, 1, .82), oga = yta(0xf2b63c, .1, 1), rb = smal(.0106, .0023);
    handtag(F, { bak: pansar, fram: pansar, faste: jarn, metall: jarn, ring: rost, knopp: slat, tjock: 1.22 }); klinga(F, rb, .56, pansar, 36);
    F.svarv([[-.034, .0130], [-.028, .0230], [-.010, .0300], [.010, .0300], [.030, .0240], [.040, .0180], [.036, .0150, rost], [.020, .0120, rost]], pansar, { o: [0, 0, .610], seg: 18 }); for (const s of [.584, .612, .636]) F.ring([0, 0, s], [0, 0, 1], s === .636 ? .0262 : s === .612 ? .0304 : .0266, .0022, jarn, { seg: 22, n: 5 });
    for (const x of [-1, 1]) { F.klot(upp(x * .0215, .0170, .624), .0060, oga, { seg: 9, n: 6 }); F.klot(upp(x * .0240, .0190, .6265), .0030, SVART, { seg: 7, n: 5 }); }
    for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) F.blad(upp(x * .0135, y * .0165, .640), upp(-x * .05, -y * .10, 1), upp(x, 0, 0), .054, t => .0098 * Math.pow(1 - t, .55) * (1 + .4 * Math.sin(t * 5)) + .0006, klinge, { n: 8, k: 2, boj: .06, ank: .64 });
    const k = 1.36, r = skivrulle(F, RULLE, k, { flans: pansar, kant: jarn, nav: jarn, fot: jarn, lina: yta(0xe6dcc6, 0, .35, 9), knopp: slat, bredd: 1.2, tjock: 1.7 }), x0 = -.0105 * k * 1.2 - .0024 * k * 1.7 * 1.3; for (let i = 0; i < 8; i++) { const v = i / 8 * PI2; F.klot([x0, r.y + Math.sin(v) * .0255 * k, RULLE + Math.cos(v) * .0255 * k], .0036, jarn, { ank: RULLE, del: 1, seg: 7, n: 5 }); }
    return under(F, r, { bojning: .9, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.08]), { ram: jarn, inre: klinge, trad: yta(0x5a2a1a, 0, .6, 5), kant: jarn, bred: 1.1 })] });
  },
  // spinosaurien: ett segel längs hela spöet
  ur_spo14(F) {
    const hud = yta(0x5c6a4a, .03, .55, T.knottra), segel = yta(0xf0a04a, 0, .55, T.segel), tagg = yta(0x3a3020, 0, .5), nos = yta(0x7c8a5e, .03, .6, T.knottra), guld = yta(0xe0b050, 1, .88), rb = smal(.0104, .0022);
    handtag(F, { bak: hud, fram: hud, faste: tagg, metall: guld, ring: yta(0xd84a1c, .1, .8), knopp: nos, tjock: 1.18 }); klinga(F, rb, .56, hud, 40);
    const h = s => .074 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (s - .585) / .62)))), .62), n = 22; for (let i = 0; i < n; i++) { const a = .590 + i * .028, L = (h(a) + h(a + .028)) / 2; F.blad(upp(0, rb(a) * .5, a + .014), upp(0, 1, -.05), upp(1, 0, 0), L + rb(a) * .5, () => .0148, segel, { n: 5, k: 1, boj: 0, ank: a + .014 }); if (i % 2 === 0) F.stag(upp(0, rb(a) * .4, a), upp(0, h(a) + rb(a) * .5 + .003, a - .004), .0024, .0012, tagg, { ank: a, seg: 6 }); }
    const r = haspelrulle(F, RULLE, 1.36, { hus: hud, spole: guld, detalj: yta(0xd84a1c, .1, .8), lina: yta(0xf6e2b8, 0, .35, 9), knopp: tagg });
    return under(F, r, { bojning: .92, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .04, R * 1.08]), { ram: guld, inre: yta(0xd84a1c, .1, .8), trad: yta(0x3a3020, .1, .7, 5), kant: guld, bred: 1.05 })] });
  },
  // tyrannosaurien biter om spöet
  ur_spo15(F) {
    const hud = yta(0x5a4030, .03, .55, T.knottra), nos = yta(0x7a5a40, .03, .6, T.knottra), gom = yta(0x8e2a26, 0, .85), t0 = yta(0xf6ecd0, 0, .92), oga = yta(0xffb31c, 0, 1, T.glod), svart = yta(0x15100c, .2, .85), guld = yta(0xc9a05a, 1, .85), rb = smal(.0108, .0023);
    handtag(F, { bak: hud, fram: hud, faste: svart, metall: guld, ring: gom, knopp: nos, tjock: 1.24 }); klinga(F, rb, .56, hud, 36);
    // huvudet sitter runt spöet, och käkarna öppnar sig framåt
    F.svarv([[-.046, .0130], [-.036, .0225], [-.012, .0300], [.012, .0290], [.022, .0240]], hud, { o: [0, 0, .625], u: upp(0, 1, 0), ky: 1.10, seg: 16 });
    for (const [m, L, r0] of [[1, .105, .0215], [-1, .088, .0175]]) {
      F.svarv([[0, r0 * 1.12], [L * .30, r0 * 1.02], [L * .62, r0 * .86], [L * .88, r0 * .72], [L * .98, r0 * .42], [L, 0]], nos, { o: upp(0, m * .0165, .636), d: upp(0, m * .20, 1), u: upp(0, 1, 0), ky: .62, seg: 14 }); F.svarv([[0, r0 * .94], [L * .60, r0 * .70], [L * .92, 0]], gom, { o: upp(0, m * .0110, .638), d: upp(0, m * .19, 1), u: upp(0, 1, 0), ky: .42, seg: 12 });
      for (let i = 0; i < 8; i++) for (const x of [-1, 1]) { const t = .14 + i * .108, l = (.0165 - Math.abs(i - 3) * .0016) * (m > 0 ? 1 : .8); tand(F, upp(x * r0 * lerp(1.02, .56, t * t), m * (.0100 + t * L * .195), .636 + t * L), upp(x * .05, -m, .06), l, .0031, t0, { krok: .22, k: upp(0, 0, -1), n: 4 }); }
    }
    for (const x of [-1, 1]) { F.klot(upp(x * .0205, .0270, .640), .0058, oga, { seg: 9, n: 6 }); F.klot(upp(x * .0245, .0285, .6415), .0024, svart, { seg: 6, n: 4 }); F.ror([upp(x * .016, .0345, .624), upp(x * .021, .0360, .640), upp(x * .016, .0330, .662)], t => .0040 * Math.sin(Math.PI * (.15 + .7 * t)), nos, { seg: 6 }); F.klot(upp(x * .0062, .0445, .724), .0021, svart, { seg: 6, n: 4 }); }
    const r = haspelrulle(F, RULLE, 1.38, { hus: hud, spole: guld, detalj: gom, lina: yta(0xf2dcb8, 0, .35, 9), knopp: t0 });
    return under(F, r, { bojning: .9, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .04, R * 1.08]), { ram: guld, inre: gom, trad: yta(0x8e2a26, .1, .7, 5), kant: guld, bred: 1.1 })] });
  },
  // tänder från en megalodon, stora som händer
  ur_spo16(F) {
    const haj = yta(0x3f5568, .15, .7, T.haj), emalj = yta(0xe9edf0, .05, .97), rot = yta(0x4b3a30, 0, .4), djup = yta(0x16283a, .3, .9), silver = yta(0xd4e2ea, 1, .93), bla = yta(0x3aa6e8, .1, 1, T.glod), rb = smal(.0106, .0023);
    handtag(F, { bak: haj, fram: haj, faste: djup, metall: silver, ring: bla, knopp: djup, tjock: 1.22 }); klinga(F, rb, .56, haj, 36); krage(F, .572, .026, .0170, djup); krage(F, .572, .010, .0186, silver);
    // tre stora tänder pekar framåt, och en rad mindre följer efter
    const storTand = (v, s, L, lut) => { const c = Math.cos(v), z = Math.sin(v), o = [c * .012, z * .012, s]; F.blad(o, [c * lut, z * lut, 1], [c, z, 0], L, t => L * .43 * Math.pow(Math.max(0, 1 - t), .72) * (1 - .10 * Math.sin(t * 40)) + .0004, (t, q) => t < .20 + .10 * Math.sin((q || 0) * 3.14) ? rot : emalj, { n: 14, k: 6, boj: .10, vik: -.5 }); F.svarv([[-.006, .004], [-.004, L * .30], [.006, L * .36], [.012, L * .24]], rot, { o: [c * .0145, z * .0145, s], d: [c * lut, z * lut, 1], u: [c, z, 0], ky: .34, seg: 10 }); };
    for (let i = 0; i < 3; i++) storTand(i / 3 * PI2 + V + Math.PI / 2, .598, .078, .36); for (let i = 0; i < 5; i++) for (const v of [V + Math.PI / 2 + (i % 2 ? 1.05 : 0)]) storTand(v, .715 + i * .052, .040 - i * .0045, .28);
    const r = haspelrulle(F, RULLE, 1.4, { hus: haj, spole: silver, detalj: bla, lina: yta(0xbfe2f6, .1, .5, 9), knopp: emalj });
    return under(F, r, { bojning: .9, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .04, R * 1.1]), { ram: silver, inre: bla, trad: yta(0x16283a, .2, .8, 5), kant: silver, bred: 1.1 })] });
  },
  // smitt av meteoriten: stenen som ändrade allt brinner fortfarande
  ur_spo17(F) {
    const rymd = yta(0x1c1428, .2, .5, T.rymd), jarn = yta(0xc8c2cc, .95, .8, T.meteor), glod = yta(0x9a5cff, 0, 1, T.glod), het = yta(0x8cf0ff, 0, 1, T.glod), vit = yta(0xf6f0ff, 0, 1, T.glod), mork = yta(0x2a2036, .5, .8), rb = smal(.0106, .0023);
    handtag(F, { bak: jarn, fram: jarn, faste: mork, metall: yta(0xe6e0f0, 1, .95), ring: glod, knopp: het, tjock: 1.22 }); klinga(F, rb, .56, rymd, 40); krage(F, .570, .018, .0168, jarn);
    // stenen svävar runt spöet, med en svans av eld bakåt längs klingan
    F.svarv([[-.034, .006], [-.028, .0215], [-.012, .0320], [.008, .0310], [.024, .0235], [.034, .0120], [.038, .006]], rymd, { o: [0, 0, .640], u: upp(0, 1, 0), horn: 2.6, seg: 11 }); for (let i = 0; i < 9; i++) { const v = i * 2.4, q = .72 + (i * 5 % 7) / 7 * .4, c = Math.cos(v), z = Math.sin(v); F.svarv([[-.008, .003], [-.003, .0092 * q], [.005, .0080 * q], [.010, .002]], i % 3 ? rymd : jarn, { o: [c * .0285, z * .0285, .616 + (i * 3 % 9) * .0056], d: [c, z, .3], horn: 3, seg: 6 }); }
    for (let i = 0; i < 12; i++) { const v = i * 2.4 + .3, c = Math.cos(v), z = Math.sin(v), L = .150 + (i * 7 % 5) * .030; F.blad([c * .017, z * .017, .662], [c * .10, z * .10, 1], [c, z, 0], L, bladform(.0068, .35, 1.2), t => t < .22 ? vit : t < .55 ? het : glod, { n: 9, k: 2, vrid: i % 2 ? .8 : -.8, boj: .10 }); }
    for (let i = 0; i < 9; i++) { const v = i * 2.1, s = .56 + i * .060, R = .030 + .012 * Math.sin(i * 1.7); F.klot([Math.cos(v) * R, Math.sin(v) * R, s], .0030 - (i % 3) * .0006, i % 2 ? rymd : het, { seg: 5, n: 4, ank: s }); }
    F.ring([0, 0, .640], upp(.35, .55, 1), .0480, .0016, het, { seg: 40, n: 5 }); F.ring([0, 0, .640], upp(-.55, .25, 1), .0540, .0012, glod, { seg: 40, n: 5 });
    const r = haspelrulle(F, RULLE, 1.42, { hus: rymd, spole: jarn, detalj: glod, lina: yta(0xd8c8ff, .1, .6, 9), knopp: het });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .05, R * 1.12]), { ram: jarn, inre: het, trad: yta(0x5a2cb0, .2, .8, 5), kant: jarn, bred: 1.1 })] });
  },
};
} });
