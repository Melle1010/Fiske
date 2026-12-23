// Korallhavets fiskespön i 3D. Byggs av samma delar som Nordens (prototyp/spomodell.js, som laddas efter den här filen och ger oss delarna i D).
// Ändras något här: node spon/bilder.cjs korallhavet
VARLD.lagg('korallhavet', { spomodeller(D) {
const { LANG, RULLE, PI2, lerp, yta, bit, krage, lindning, klinga, oglor, haspelrulle, multirulle, lagrulle, skivrulle, handtag, smal, lov, under, bladform, bana, varv, knutenlina, RAD_S, RAD_M, KORK, EVA, STAL, MORK, SVART, GULD } = D;
const T = D.monster({
  tra: D.TRA,
  // palmstammen: ringar efter gamla blad
  palm: 'float q=s/.021+.35*br(vec2(a*2.,s*9.)),g=fract(q),v=syns(q);f*=.86+.24*br(vec2(a*12.,s*40.));f*=1.-.42*v*(1.-smoothstep(.0,.22,g));f*=1.+.14*v*smoothstep(.7,1.,g);N=normalize(N+vT*v*(g-.5)*.5);',
  // flätade blad: över och under
  flata: 'vec2 q=runt(a,s,R,vP,8.,.0125),g=fract(q)-.5;float t=mod(floor(q.x)+floor(q.y),2.),v=syns(q.y);vec2 h=t>.5?g:g.yx;f*=mix(.9,.74+.36*(1.-4.*h.x*h.x),v);f=mix(f,f*vec3(1.16,1.08,.82),t*v*.7);N=normalize(N+v*(t>.5?normalize(cross(vT,N))*g.x:vT*g.y)*.9);',
  // kokosskal: korta ljusa fibrer
  kokos: 'float n=br(vec2(a*5.,s*60.)+vP.xy*70.),m=br(vec2(a*22.,s*160.)+vP.yz*vec2(300.,40.));f*=.72+.5*n;f=mix(f,vec3(.72,.52,.32),smoothstep(.62,.80,m)*.6);b*=.7;',
  // ljuset som dansar på lagunens botten
  lagun: 'vec2 q=runt(a,s,R,vP,4.,.034);vec3 c=cell(q+.3*vec2(br(q*1.6+uT*.35),br(q*1.6-uT*.3+9.)),4.);float e=c.y-c.x,v=syns(q.y);f=mix(f,f*.72,smoothstep(.2,.8,e)*.6);f=mix(f,vec3(.80,1.,.96),(1.-smoothstep(.02,.16,e))*v*.72);sjalv=.10*(1.-smoothstep(.02,.16,e))*v;',
  // clownfiskens band: vitt med svarta kanter
  clown: 'float q=s/.150+.10*sin(a*2.+1.),g=abs(fract(q)-.5),v=syns(q*4.);f*=.92+.14*br(vec2(a*4.,s*30.));f=mix(f,vec3(.05,.045,.05),(1.-smoothstep(.150,.166,g))*v);f=mix(f,vec3(.97,.97,.95),1.-smoothstep(.104,.120,g));',
  // koralldjurens små öppningar
  korall: 'vec2 q=runt(a,s,R,vP,7.,.0085);vec3 c=cell(q,7.);float v=syns(q.y);f*=.9+.2*br(q*3.);f=mix(f,vec3(1.,.90,.86),(1.-smoothstep(.12,.24,c.x))*v*.85);',
  // sköldpaddsmönster: bärnsten med mörka moln (målat)
  padda: 'vec2 q=vec2(cos(a),sin(a))*1.1;float n=br(vec2(q.x*2.+s*17.,q.y*2.-s*11.))*.62+br(vec2(q.x*4.-s*31.,q.y*4.+s*37.))*.38,k=smoothstep(.46,.56,n);f*=.9+.3*br(vec2(a*2.,s*22.));f=mix(f,vec3(.20,.075,.03),k*.93);f=mix(f,vec3(1.,.74,.30),smoothstep(.36,.22,n)*.5);',
  // skölden: plattor med ljusa fogar och ringar
  skold: 'vec2 q=runt(a,s,R,vP,4.,.026);vec3 c=cell(q,4.);float e=c.y-c.x,v=syns(q.y);f*=.70+.45*smoothstep(.0,.5,c.x)+.12*sin(e*26.)*v;f=mix(f,vec3(.86,.80,.52),(1.-smoothstep(.05,.11,e))*v);',
  // hajens skinn: mörk rygg, vit buk och små grå prickar
  haj: 'float o=smoothstep(-.35,.15,sin(a)+(br(vec2(a*3.,s*22.))-.5)*.5);f=mix(vec3(.90,.93,.95),f,o);float p=br(vec2(a*26.,s*420.));f*=.9+.2*mix(.5,p,syns(s*420.));',
  // blåringad bläckfisk: lysande blå ringar
  ringar: 'vec2 q=runt(a,s,R,vP,5.,.0165);vec3 c=cell(q,5.);float v=syns(q.y),p=.75+.25*sin(uT*1.7+c.z*25.),k=(smoothstep(.13,.18,c.x)*(1.-smoothstep(.29,.34,c.x)))*v,m=(1.-smoothstep(.34,.44,c.x))*v;f*=.86+.24*br(q*4.);f=mix(f,vec3(.24,.13,.07),m*.75);f=mix(f,vec3(.05,.42,1.),k);sjalv=k*.62*p;',
  // pärlemor från ett havsöra: grönt, blått och lila i vågor
  havsora: 'vec2 q=vec2(cos(a),sin(a));float n=br(q*1.4+s*vec2(9.,13.)),m=br(q*2.6+s*vec2(33.,-21.)+n*2.),l=abs(dot(N,V));vec3 k=.5+.5*cos(6.2832*(n*1.5+m*.7+l*.55+vec3(.0,.33,.62)));k=mix(vec3(dot(k,vec3(.3,.5,.2))),k,.52)*vec3(.74,.98,1.)+vec3(.10,.14,.17);f=mix(f,k,.78);f*=.78+.34*smoothstep(.35,.6,m);sjalv=.10;',
  // lava som glöder i sprickorna
  lava: 'vec2 q=runt(a,s,R,vP,5.,.024);vec3 c=cell(q+.25*br(q*3.),5.);float e=c.y-c.x,v=syns(q.y),n=br(q*1.3+vec2(uT*.12,-uT*.09)),k=(1.-smoothstep(.02,.05+.17*n,e))*mix(.6,1.,v);f*=.75+.6*br(q*6.);vec3 L=mix(vec3(.95,.16,.02),vec3(1.,.80,.22),smoothstep(.0,1.,k*n*1.7));f=mix(f,L,k);metall*=1.-k;b=mix(b,.2,1.-k);sjalv=k*(.55+.25*n);',
  // molnen som virvlar runt tyfonens öga
  virvel: 'float q=s*13.-a/6.2832*2.,n=br(vec2(cos(a)*1.3+q*1.1,sin(a)*1.3+q*.4)),m=br(vec2(q*5.+n*2.,a*0.+n*7.)),g=fract(q+n*.55),k=smoothstep(.30,.62,g)*(1.-smoothstep(.80,1.,g))*(.55+.6*m);f*=.75+.45*n;f=mix(f,vec3(.90,.96,1.),k*.9);metall*=1.-k;float w=smoothstep(.985,1.,sin(uT*.9+s*3.))*.5;sjalv=.06+.12*k+w*k*.4;',
  // djuphavets egna lampor: rader av prickar som blinkar sakta
  prickar: 'vec2 q=runt(a,s,R,vP,6.,.0165);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float i=h2(floor(q)+3.),v=syns(q.y),r=length(g),p=.55+.45*sin(uT*1.3+i*20.),t=step(.35,i),k=(1.-smoothstep(.10,.17,r))*v*t,h=(1.-smoothstep(.1,.5,r))*v*t;f*=.7+.5*br(q*3.);f=mix(f,vec3(.10,.85,.95),k);f+=vec3(.0,.20,.26)*h*p;sjalv=(k*.75+h*.2)*p;',
  // havsgudens fjäll: turkos med guldkanter
  fjall: 'vec2 q=runt(a,s,R,vP,8.,.0125);q.y=-q.y;q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-vec2(.5,.0);float v=syns(q.y),d=length(vec2(g.x*1.1,g.y*.9)),k=smoothstep(.44,.50,d)*(1.-smoothstep(.60,.68,d))*v,i=h2(floor(q));f*=.72+.5*i+.25*g.y;f=mix(f,vec3(1.,.78,.28),k);metall=mix(metall,1.,k);f*=1.-.35*v*smoothstep(.62,.80,d);sjalv=.05;',
  // lyser av sig självt i sin egen färg, moln lite svagare
  glod: 'sjalv=.6;', moln: 'sjalv=.16;',
  // pärlor: en svag skiftning i rosa och grönt
  skimmer: 'float l=abs(dot(N,V));f=mix(f,f*(.75+.5*cos(6.2832*(l*.9+br(vPQ)*.4+vec3(.0,.3,.6)))),.28);sjalv=.10;'.replace('vPQ', 'vP.xz*60.'),
});
const REP = yta(0xcdb488, 0, .12, 6), BLAREP = yta(0x2f86ad, 0, .15, 6), PARLA = yta(0xfbf4ee, .15, .97, T.skimmer);
// en platt cirkel av samma punkter vridna runt spöet: V tar ut att rullen hänger lite snett (under)
const V = .4, upp = (x, y, z) => [x * Math.cos(V) - y * Math.sin(V), x * Math.sin(V) + y * Math.cos(V), z];
// en sjöstjärna som ligger mot spöet: o = platsen, v = åt vilket håll den sitter
const stjarna = (F, s, r, v, R, y) => { const c = Math.cos(v), z = Math.sin(v), o = [c * r, z * r, s]; for (let i = 0; i < 5; i++) { const q = i / 5 * PI2 + .3, d = [-z * Math.sin(q), c * Math.sin(q), Math.cos(q)]; F.stag([o[0] - c * .001, o[1] - z * .001, o[2]], [o[0] + d[0] * R, o[1] + d[1] * R, o[2] + d[2] * R], R * .30, R * .09, y, { ank: s, seg: 7 }); } F.klot([o[0] + c * R * .10, o[1] + z * R * .10, s], R * .30, y, { seg: 8, n: 5, ank: s }); };

return {
  // drivved, slipad av havet, med en sjöstjärna fast i repet
  ko_spo1(F) {
    const rb = s => lerp(.0138, .0026, Math.pow(s / LANG, .82)) * (1 + .07 * Math.sin(s * 23) + .04 * Math.sin(s * 51)), ved = yta(0xcfc6b8, 0, .3, T.tra), mork = yta(0x9d9184, 0, .3, T.tra);
    F.ror(Array.from({ length: 57 }, (_, i) => { const s = i / 56 * LANG, k = i > 53 ? 0 : Math.min(1, Math.max(0, (s - .40) / .2)); return [Math.sin(s * 6.1) * .0062 * k, Math.sin(s * 4.3 + 1) * .0040 * k, s]; }), t => rb(t * LANG) * (t ? 1 : .6), ved, { seg: 10, del: 3 });
    for (const [s, v, L] of [[.60, .6, .045], [.93, 2.6, .035], [1.36, 1.3, .028], [1.8, 3.4, .020]]) { const c = Math.cos(v), z = Math.sin(v), x = Math.sin(s * 6.1) * .0062, y = Math.sin(s * 4.3 + 1) * .0040; F.ror(bana([[x, y, s], [x + c * L * .5, y + z * L * .5, s + L * .35], [x + c * L * .8, y + z * L * .8, s + L * .95]], 4), t => rb(s) * lerp(.62, .22, t), t => t > .9 ? mork : ved, { seg: 7 }); F.klot([x + c * rb(s) * .3, y + z * rb(s) * .3, s], rb(s) * .95, ved, { seg: 7, n: 5, ank: s }); }
    bit(F, [[.1, .012], [.104, .0186], [.405, .0172], [.41, .012]], BLAREP); for (const s of [.112, .398]) bit(F, [[s - .012, .017], [s - .01, .0196], [s + .01, .0194], [s + .012, .017]], yta(0xf0ece0, 0, .15, 6)); stjarna(F, .475, .0135, 1.9, .034, yta(0xf07a35, 0, .35, T.korall));
    return { lina: knutenlina(F, s => rb(s) * .8, yta(0x2f86ad, 0, .4, 5)), bojning: 1.1 };
  },
  // en liten palm med krona och kokosnötter
  ko_spo2(F) {
    const rb = s => lerp(.0142, .0024, Math.pow(s / LANG, .85)), stam = yta(0xb98f5c, 0, .35, T.palm), blad = (t, q) => yta([lerp(.18, .52, t), lerp(.50, .76, t), lerp(.20, .24, t)], 0, .6), not = yta(0x5a3218, 0, .4, T.kokos);
    F.ror(Array.from({ length: 45 }, (_, i) => { const s = i / 44 * LANG; return [Math.sin(s * 2.2) * .006 * (i > 42 ? 0 : 1), 0, s]; }), t => rb(t * LANG) * (t ? 1 : .6), stam, { seg: 10, del: 3 });
    bit(F, [[.1, .012], [.104, .0190], [.25, .0180], [.405, .0174], [.41, .012]], yta(0x9fb048, 0, .4, T.flata)); for (const s of [.108, .40]) lindning(F, () => .0176, s, .014, yta(0x7a5a2c, 0, .2, 6));
    const x = s => Math.sin(s * 2.2) * .006; for (let i = 0; i < 11; i++) { const v = i / 11 * PI2 + .2, s = .70 + (i % 3) * .008, L = .125 + (i % 2) * .022; F.blad([x(s) + Math.cos(v) * .006, Math.sin(v) * .006, s], [Math.cos(v), Math.sin(v), .75], [0, 0, 1], L, t => .0175 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .10 + t * .90))), .7) * (Math.round(t * 12) % 2 ? 1 : .45), blad, { n: 12, k: 2, boj: .55, vik: -.45 }); }
    for (let i = 0; i < 4; i++) { const v = i / 4 * PI2 + .9; F.klot([x(.685) + Math.cos(v) * .0165, Math.sin(v) * .0165, .682], .0105, not, { seg: 9, n: 7 }); }
    return { lina: knutenlina(F, rb, yta(0x7a5a2c, 0, .4, 5)), bojning: 1.15 };
  },
  // rullen är en delad kokosnöt
  ko_spo3(F) {
    const rb = smal(.0094, .0022), tra = yta(0x6b3f22, 0, .75, T.tra), skal = yta(0x6a3e20, 0, .35, T.kokos), kott = yta(0xfffaf0, 0, .7), rep = yta(0x9c6b3a, 0, .1, 6);
    bit(F, [[0, 0], [.001, .012], [.006, .0165], [.022, .0170], [.03, .0155]], skal); bit(F, [[.03, .0150], [.285, .0142], [.287, .0132]], rep); bit(F, [[.287, .0130], [.43, .0134], [.45, .0138], [.54, .0112], [.56, .0096]], tra); for (const s of [.30, .43, .548]) lindning(F, () => .0126, s, .014, yta(0xf0e4c8, 0, .3, 5)); klinga(F, rb, .555, tra);
    const s = RULLE, y = -.060, A = { ank: s, del: 1, seg: 22, o: [0, y, s], d: [1, 0, 0] };
    for (const z of [-.026, .026]) F.trad([[.002, -.012, s + z], [.004, y * .5, s + z * .6], [.004, y, s]], .0034, tra, { ank: s, seg: 7 });
    F.svarv([[-.013, 0], [-.013, .030], [-.0125, .0345], [-.015, .0385, skal], [-.027, .0365, skal], [-.040, .026, skal], [-.047, .012, skal], [-.0485, 0, skal]].reverse(), kott, A); F.svarv([[.013, 0], [.013, .030], [.0125, .0345], [.015, .0385, skal], [.027, .0365, skal], [.040, .026, skal], [.047, .012, skal], [.0485, 0, skal]], kott, A);
    F.svarv([[-.013, .0262], [0, .0272], [.013, .0262]], yta(0xf4ead0, 0, .3, 9), A); for (const v of [.4, 2.5, 4.6]) F.klot([-.0435, y + Math.sin(v) * .011, s + Math.cos(v) * .011], .0042, yta(0x24120a, 0, .3), { ank: s, del: 1, seg: 7, n: 5 });      // nötens tre prickar
    F.stag([-.046, y, s], [-.056, y, s], .0055, .0045, tra, { ank: s, del: 1 }); F.stag([-.055, y - .004, s], [-.055, y + .028, s + .012], .0040, .0034, tra, { ank: s, del: 1 }); F.stag([-.055, y + .028, s + .012], [-.077, y + .028, s + .012], .0048, .0062, kott, { ank: s, del: 1, seg: 10 });
    lindning(F, rb, .60, .03, yta(0xf0e4c8, 0, .3, 5), rep); return { y, s: 0, ank: s, rull: -.55, lina: [[0, y + .027, s], ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .8]), { ram: yta(0xf4ead8, 0, .7), inre: kott, trad: yta(0x9c6b3a, 0, .3, 5), kant: yta(0xf0e4c8, 0, .4) })], bojning: 1.05 };
  },
  // en stor snäcka som rulle och små porslinssnäckor längs spöet
  ko_spo4(F) {
    const rb = smal(.0090, .0020), elf = yta(0xf8e6d0, .02, .92), rosa = yta(0xf0a58c, 0, .6, 5), brun = yta(0xb0532c, .05, .9), guld = yta(0xe8b46a, 1, .88);
    handtag(F, { bak: yta(0xe9c9a4, 0, .35, T.flata), fram: yta(0xe9c9a4, 0, .35, T.flata), faste: elf, metall: guld, ring: guld, knopp: elf, tjock: 1.05 }); klinga(F, rb, .56, elf); for (const [s, l] of [[.60, .03], [1.52, .025]]) lindning(F, rb, s, l, rosa, guld);
    for (let i = 0; i < 6; i++) { const s = .645 + i * .034, v = 1.95 + (i % 2) * .5 - .25, r = rb(s) + .0025; F.klot([Math.cos(v) * r, Math.sin(v) * r, s], .0078 - i * .0005, i % 2 ? brun : elf, { seg: 9, n: 6, kz: 1.45 }); F.ror([[Math.cos(v) * (r + .0076), Math.sin(v) * (r + .0076), s - .008], [Math.cos(v) * (r + .0085), Math.sin(v) * (r + .0085), s], [Math.cos(v) * (r + .0076), Math.sin(v) * (r + .0076), s + .008]], .0009, i % 2 ? elf : brun, { seg: 4 }); }
    const k = 1.24, r = skivrulle(F, RULLE, k, { flans: elf, kant: guld, nav: guld, fot: guld, knopp: PARLA, lina: yta(0xfbeedd, 0, .35, 9), bredd: 1.05, tjock: 1 }), n = 64, x0 = -.0105 * k * 1.05 - .004, y = r.y;
    // snäckan: en spiral som växer, med ränder tvärs över
    F.ror(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, v = .4 - t * 2.35 * PI2, R = .0235 * k * Math.pow(t, 1.35) + .0006; return [x0 - .012 * Math.pow(1 - t, 1.2) - .003, y + Math.sin(v) * R, RULLE + Math.cos(v) * R]; }), t => .0012 + .0138 * Math.pow(t, 1.25), (t, q) => t > .985 ? yta(0xffd9c4, 0, .9) : t < .22 ? yta(0xf7d9bd, 0, .9) : (Math.floor(t * t * 26) % 2 && q > .06 && q < .62) ? brun : elf, { seg: 12, ank: RULLE, del: 1 });
    return under(F, r, { bojning: 1.0, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .92]), { ram: guld, inre: elf, trad: rosa, kant: guld })] });
  },
  // lagunen: ljuset dansar över turkost vatten
  ko_spo5(F) {
    const vatten = yta(0x17b8c2, .1, .96, T.lagun), sand = yta(0xf6ead0, 0, .2, 4), vit = yta(0xf7fbfb, .1, .92), stal = yta(0xdfeef2, 1, .92), tur = yta(0x0d8c9c, .3, .9), rb = smal(.0082, .0017);
    handtag(F, { bak: sand, fram: sand, faste: vit, metall: stal, avtryckare: true, delat: true, mitten: vatten, ring: tur, knopp: tur }); klinga(F, rb, .56, vatten); lindning(F, rb, .605, .045, yta(0xf7fbfb, .1, .8, 5), tur); lindning(F, rb, .665, .015, yta(0xffb347, .1, .7, 5));
    const r = lagrulle(F, RULLE, 1.36, { hus: vatten, detalj: vit, spole: stal, lina: yta(0xffd98a, 0, .35, 9), knopp: sand });
    return { ...r, bojning: 1, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.05]), { ram: stal, inre: tur, trad: yta(0xf7fbfb, .1, .8, 5), kant: tur })] };
  },
  // clownfisken, med fenor
  ko_spo6(F) {
    const org = yta(0xff7416, .05, .92, T.clown), slat = yta(0xff7416, .05, .92), svart = yta(0x131215, .2, .93), vit = yta(0xf9f9f5, .05, .92), stal = yta(0xe6ebee, 1, .9), rb = smal(.0092, .0019);
    handtag(F, { bak: org, fram: slat, faste: svart, metall: stal, ring: svart, knopp: svart, tjock: 1.12 }); klinga(F, rb, .56, org, 34); lindning(F, rb, .60, .03, yta(0x131215, .1, .8, 5), vit);
    const fenan = (t, q) => t > .86 ? svart : t > .76 ? vit : yta([1, lerp(.36, .56, t), lerp(.05, .14, t)], .05, .8);
    for (const x of [-1, 1]) F.blad(upp(x * .008, .002, .628), upp(x, .25, .35), upp(0, 1, 0), .070, t => .0275 * Math.pow(Math.sin(Math.PI * (.12 + .74 * t)), .7) + .001, fenan, { n: 9, k: 4, boj: .12, vik: .12 });
    for (let i = 0; i < 17; i++) { const t = i / 16, s = .665 + t * .20, L = .016 + .034 * Math.pow(Math.sin(Math.PI * (.12 + .80 * t)), .8) * (Math.abs(t - .52) < .07 ? .72 : 1), o = upp(0, rb(s) * .6, s); F.blad(o, upp(0, 1, -.38), upp(1, 0, 0), L, () => .0074, fenan, { n: 5, k: 1 }); }
    const r = haspelrulle(F, RULLE, 1.2, { hus: slat, spole: vit, detalj: svart, lina: yta(0xf4f8f8, 0, .35, 9), knopp: svart });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: svart, inre: slat, trad: yta(0x131215, .1, .8, 5), kant: vit })] });
  },
  // korallgrenar som växer på spöet
  ko_spo7(F) {
    const kor = yta(0xff5c6c, .02, .6, T.korall), ljus = yta(0xffa9a0, .02, .6), topp = yta(0xfff0e6, 0, .6), sand = yta(0xfbe3d2, 0, .75, T.korall), silver = yta(0xf0eef0, 1, .92), lila = yta(0x9a4fc4, .1, .7, T.korall), rb = smal(.0094, .0020);
    handtag(F, { bak: kor, fram: kor, faste: sand, metall: silver, ring: silver, knopp: sand, tjock: 1.1 }); klinga(F, rb, .56, sand); lindning(F, rb, .58, .02, yta(0xff5c6c, 0, .6, 5), silver);
    const gren = (p, d, L, r, niva, y) => {
      const n = Math.hypot(...d), D1 = d.map(v => v / n), q = p.map((v, c) => v + D1[c] * L), m = p.map((v, c) => v + D1[c] * L * .55); m[2] += L * .06; F.ror([p, m, q], t => r * lerp(1, .68, t), y, { seg: 6 });
      if (!niva) { F.klot(q, r * .86, topp, { seg: 6, n: 4 }); return; }
      const e = [-D1[1], D1[0], 0], l = Math.hypot(...e) || 1; for (const k of niva > 1 ? [-1, .15, 1] : [-1, 1]) gren(q, D1.map((v, c) => v + e[c] / l * k * .72 + (c === 2 ? .12 * (k ? 1 : 0) : 0)), L * .68, r * .74, niva - 1, y);
    };
    gren(upp(0, .004, .61), upp(-.50, 1, .35), .050, .0082, 2, kor); gren(upp(.006, 0, .66), upp(1, .40, .45), .042, .0066, 1, lila); gren(upp(-.006, 0, .70), upp(-1, .35, .5), .038, .0062, 1, ljus); gren(upp(0, .005, .76), upp(.45, 1, .5), .038, .0060, 1, kor); gren(upp(0, .004, .86), upp(-.6, .8, .7), .026, .0046, 1, lila);
    const r = haspelrulle(F, RULLE, 1.22, { hus: kor, spole: silver, detalj: sand, lina: yta(0xfff3ea, 0, .35, 9), knopp: lila });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R]), { ram: silver, inre: kor, trad: yta(0xff5c6c, 0, .6, 5), kant: silver })] });
  },
  // sköldpaddan simmar framåt längs spöet
  ko_spo8(F) {
    const pad = yta(0xe08a2a, .05, .97, T.padda), skold = yta(0x6f7a34, .02, .85, T.skold), hud = yta(0x86a45c, 0, .6), guld = yta(0xe4b45c, 1, .9), mork = yta(0x3a1a0c, .1, .9), rb = smal(.0096, .0020);
    handtag(F, { bak: pad, fram: pad, faste: mork, metall: guld, ring: guld, knopp: pad, tjock: 1.14 }); klinga(F, rb, .56, pad, 36); lindning(F, rb, .585, .025, yta(0x2f6f5c, .1, .7, 5), guld); lindning(F, rb, .80, .03, yta(0x2f6f5c, .1, .7, 5), guld);
    const S = .69; F.svarv([[-.002, 0], [-.001, .0285], [.003, .0300], [.008, .0275], [.0145, .0215], [.0185, .0120], [.0198, 0]], skold, { o: upp(0, .006, S), d: upp(0, 1, 0), u: [0, 0, 1], ky: 1.28, seg: 18 }); F.ring(upp(0, .0075, S), upp(0, 1, 0), .0296, .0022, guld, { u: [0, 0, 1], ky: 1.28, seg: 20, n: 5 });
    F.svarv([[0, .0075], [.012, .0085], [.022, .0100], [.032, .0085], [.038, .004], [.039, 0]], hud, { o: upp(0, .011, S + .030), d: upp(0, .14, 1), seg: 10 }); for (const x of [-1, 1]) F.klot(upp(x * .0075, .0185, S + .058), .0024, SVART, { seg: 6, n: 4 });
    for (const x of [-1, 1]) { F.blad(upp(x * .018, .009, S + .022), upp(x, .16, .15), upp(0, 1, 0), .062, t => .0125 * Math.pow(Math.sin(Math.PI * (.16 + .80 * t)), .7), hud, { n: 7, k: 2, boj: .16, vrid: x * .2 }); F.blad(upp(x * .016, .007, S - .028), upp(x * .75, .08, -.8), upp(0, 1, 0), .034, t => .0095 * Math.pow(Math.sin(Math.PI * (.16 + .78 * t)), .7), hud, { n: 5, k: 2, boj: .1 }); }
    const r = skivrulle(F, RULLE, 1.32, { flans: pad, kant: guld, nav: guld, fot: guld, hal: 6, halyta: skold, knopp: mork, lina: yta(0xf4e4c0, 0, .35, 9), bredd: 1.15, tjock: 1.3 });
    return under(F, r, { bojning: .98, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * .95]), { ram: guld, inre: mork, trad: yta(0x2f6f5c, .1, .7, 5), kant: guld })] });
  },
  // hajen: ryggfena, gälar och rader av tänder
  ko_spo9(F) {
    const haj = yta(0x5f7688, .15, .72, T.haj), slat = yta(0x526a7c, .3, .85), tand = yta(0xfffdf4, 0, .95), rod = yta(0xc21f2c, .1, .85), stal = yta(0xcfd9e0, 1, .9), svart = yta(0x14181d, .2, .85), rb = smal(.0100, .0021);
    handtag(F, { bak: haj, fram: haj, faste: svart, metall: stal, ring: rod, knopp: slat, tjock: 1.16 }); klinga(F, rb, .56, haj, 34); krage(F, .570, .020, .0142, rod);
    for (const [s, n, R, L] of [[.578, 11, .0128, .026], [.571, 11, .0136, .017]]) for (let i = 0; i < n; i++) { const v = (i + (L < .02 ? .5 : 0)) / n * PI2, c = Math.cos(v), z = Math.sin(v); F.svarv([[-.002, .0036], [L * .35, .0029], [L * .75, .0012], [L, 0]], tand, { o: [c * R, z * R, s], d: [c * .55, z * .55, 1], u: [c, z, 0], ky: .5, seg: 6 }); }
    // ryggfenan
    F.blad(upp(0, rb(.7) * .4, .730), upp(0, 1, -.42), upp(1, 0, 0), .092, t => .056 * Math.pow(1 - t, .62) * (1 - .25 * t) + .0015, (t, q) => t > .82 ? svart : slat, { n: 10, k: 4, boj: 0 }); for (const x of [-1, 1]) F.blad(upp(x * .006, 0, .665), upp(x, -.10, -.45), upp(0, 1, 0), .072, t => .0200 * Math.pow(1 - t, .6) + .001, (t) => t > .84 ? svart : slat, { n: 7, k: 2, boj: .1 });
    for (let i = 0; i < 3; i++) F.ring([0, 0, .625 + i * .008], [0, 0, 1], rb(.63) + .0004, .0011, svart, { seg: 14, n: 4 }); lindning(F, rb, .86, .03, yta(0xc21f2c, .1, .7, 5), stal);
    const r = haspelrulle(F, RULLE, 1.28, { hus: slat, spole: stal, detalj: rod, lina: yta(0xeaf2f4, 0, .35, 9), knopp: svart });
    return under(F, r, { bojning: .92, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.05]), { ram: stal, inre: rod, trad: yta(0x14181d, .1, .8, 5), kant: stal })] });
  },
  // blåringad bläckfisk som slingrar armarna om spöet
  ko_spo10(F) {
    const hud = yta(0xe2b04a, .02, .85, T.ringar), slat = yta(0xeec878, .02, .8), bla = yta(0x136ae0, .1, .95, T.glod), mork = yta(0x4a2a16, .1, .85), silver = yta(0xf1e6cf, 1, .92), rb = smal(.0092, .0020);
    handtag(F, { bak: hud, fram: hud, faste: mork, metall: silver, ring: bla, knopp: hud, tjock: 1.14 }); klinga(F, rb, .56, mork, 26);
    // huvudet sitter runt spöet, och fyra armar går framåt
    F.svarv([[-.030, .0100], [-.024, .0215], [-.010, .0265], [.006, .0245], [.018, .0185], [.028, .0150]], hud, { o: [0, 0, .605], seg: 16 }); for (const x of [-1, 1]) { F.klot(upp(x * .0150, .0140, .628), .0066, slat, { seg: 9, n: 6 }); F.klot(upp(x * .0190, .0175, .631), .0036, SVART, { seg: 7, n: 5 }); }
    for (let i = 0; i < 4; i++) { const l = .42 + (i % 2) * .18, n = 34; F.ror(varv(.622, .622 + l, s => rb(s) + .0062 + .009 * Math.max(0, 1 - (s - .622) / .10) + .0035 * Math.sin((s - .62) * 30 + i), 1.5 + l * 1.4, i / 4 * PI2 + .4, n), t => .0072 * (1 - t * .84), hud, { seg: 6 }); }
    const r = haspelrulle(F, RULLE, 1.24, { hus: hud, spole: silver, detalj: mork, lina: yta(0x8ccaff, .1, .5, 9), knopp: bla });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .06, R]), { ram: silver, inre: bla, trad: yta(0x1a6fe0, .1, .8, 5), kant: silver })] });
  },
  // skattkistan: mörkt trä, järnband, guldmynt och ädelstenar
  ko_spo11(F) {
    const tra = yta(0x6a3518, .02, .85, T.tra), guld = yta(0xffc53c, 1, .92), mynt = yta(0xf6bd3c, 1, .84, 11), jarn = yta(0x3b3f46, .9, .7), rb = smal(.0098, .0021), sten = [yta(0xc0102a, .3, 1), yta(0x12a85c, .3, 1), yta(0x1c5fe0, .3, 1), yta(0xb02ad0, .3, 1)];
    handtag(F, { bak: tra, fram: tra, faste: jarn, metall: guld, ring: guld, knopp: sten[0], tjock: 1.18 }); for (const s of [.07, .155, .24, .50]) { bit(F, [[s - .008, .0150], [s - .0075, .0182], [s + .0075, .0180], [s + .008, .0150]], jarn, { seg: 16 }); for (let i = 0; i < 6; i++) F.klot([Math.cos(i * 1.047 + .5) * .0182, Math.sin(i * 1.047 + .5) * .0182, s], .0021, guld, { seg: 5, n: 3 }); }
    klinga(F, rb, .56, tra, 28); for (const [s, l] of [[.60, .03], [1.52, .02]]) lindning(F, rb, s, l, { ...guld, t: 5 }, guld);
    // mynten sitter i en krans, och ett pärlhalsband slingrar sig framåt
    for (let i = 0; i < 9; i++) { const v = i / 9 * PI2, c = Math.cos(v), z = Math.sin(v), R = i % 2 ? .0225 : .0265; F.svarv([[-.0016, 0], [-.0016, .0098], [-.0010, .0115], [.0010, .0115], [.0016, .0098], [.0016, 0]], mynt, { o: [c * R, z * R, .572 + (i % 2) * .007], d: [c * .35, z * .35, 1], u: [c, z, 0], seg: 10 }); } krage(F, .570, .018, .0152, guld);
    for (let i = 0; i < 4; i++) { const v = i / 4 * PI2 + .6; F.klot([Math.cos(v) * .0158, Math.sin(v) * .0158, .584], .0052, sten[i], { seg: 7, n: 5 }); }
    varv(.63, .95, s => rb(s) + .0042, 3.0, 1, 26).forEach(p => F.klot(p, .0046, PARLA, { seg: 6, n: 4 }));
    const k = 1.38, r = skivrulle(F, RULLE, k, { flans: mynt, kant: guld, nav: guld, fot: jarn, lina: yta(0xf2e2b4, 0, .35, 9), knopp: sten[0], bredd: 1.2, tjock: 1.6 }), x0 = -.0105 * k * 1.2 - .0024 * k * 1.6 * 1.3; for (let i = 0; i < 8; i++) { const v = i / 8 * PI2; F.klot([x0, r.y + Math.sin(v) * .0255 * k, RULLE + Math.cos(v) * .0255 * k], .0040, sten[i % 4], { ank: RULLE, del: 1, seg: 7, n: 5 }); }
    return under(F, r, { bojning: .92, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.05]), { ram: guld, inre: sten[2], trad: { ...guld, t: 5 }, kant: guld })] });
  },
  // pärlemor: en öppen mussla med en pärla
  ko_spo12(F) {
    const ora = yta(0x9fd8d0, .35, .97, T.havsora), silver = yta(0xf3f7fa, 1, .96), lila = yta(0x5a3f96, .3, .95), rb = smal(.0092, .0020), skal = (t, q) => Math.abs(Math.sin(q * 11)) > .93 ? lila : ora;
    handtag(F, { bak: ora, fram: ora, faste: lila, metall: silver, ring: silver, knopp: PARLA, tjock: 1.12 }); klinga(F, rb, .56, ora, 34); for (const [s, l] of [[.585, .02], [.80, .03]]) lindning(F, rb, s, l, yta(0xf3f7fa, .8, .8, 5), silver);
    const form = t => .034 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + .66 * t)), .85) * (t > .95 ? .90 : 1); F.blad(upp(0, .008, .715), upp(0, .10, -1), upp(0, 1, 0), .078, form, ora, { n: 10, k: 8, boj: -.10, vik: .30 }); F.blad(upp(0, .010, .715), upp(0, 1, .12), upp(0, .12, -1), .078, form, skal, { n: 10, k: 8, boj: -.12, vik: .30 }); F.klot(upp(0, .0275, .668), .0135, PARLA, { seg: 16, n: 11 }); F.klot(upp(0, .009, .717), .0072, silver, { seg: 9, n: 6 });
    for (let i = 0; i < 9; i++) { const v = i / 9 * PI2; F.klot([Math.cos(v) * .0132, Math.sin(v) * .0132, .566], .0039, PARLA, { seg: 7, n: 5 }); } for (let i = 0; i < 9; i++) { const s = .845 + i * .026; F.klot(upp(0, rb(s) + .0014, s), .0040 - i * .00022, PARLA, { seg: 6, n: 5 }); }
    const r = haspelrulle(F, RULLE, 1.28, { hus: ora, spole: silver, detalj: lila, lina: yta(0xd8f4f4, .1, .5, 9), knopp: PARLA });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.05]), { ram: silver, inre: lila, trad: yta(0x5a3f96, .3, .8, 5), kant: silver })] });
  },
  // vulkanen under havet
  ko_spo13(F) {
    const sten = yta(0x2b2629, .1, .35, T.lava), slat = yta(0x37302f, .3, .6), glod = yta(0xff7a1a, 0, .7, T.glod), het = yta(0xf5b42a, 0, .8, T.glod), jarn = yta(0x5a5256, .9, .8), rb = smal(.0102, .0022);
    handtag(F, { bak: sten, fram: sten, faste: slat, metall: jarn, ring: glod, knopp: glod, tjock: 1.18 }); klinga(F, rb, .56, sten, 36);
    // kratern: spöet kommer upp ur den som en stråle av lava
    F.svarv([[-.006, .012], [0, .036], [.012, .0315], [.030, .0240], [.050, .0190], [.058, .0185], [.056, .0165, glod], [.046, .0125, het], [.044, .009, het]], sten, { o: [0, 0, .570], seg: 18 }); for (let i = 0; i < 7; i++) { const v = i / 7 * PI2 + .3, c = Math.cos(v), z = Math.sin(v), L = .55 + (i * 3 % 4) * .16; F.ror([[c * .0178, z * .0178, .627], [c * .0205, z * .0205, .621], [c * lerp(.0205, .0345, L), z * lerp(.0205, .0345, L), lerp(.621, .574, L)]], t => .0030 * (1 - t * .3), t => t < .4 ? het : glod, { seg: 5 }); }
    for (let i = 0; i < 9; i++) { const v = i * 2.4, s = .650 + i * .017, R = .020 + (i % 3) * .005; F.blad([Math.cos(v) * rb(s), Math.sin(v) * rb(s), .632 + i * .012], [Math.cos(v) * .55, Math.sin(v) * .55, 1], [Math.cos(v), Math.sin(v), 0], .044 - i * .002, bladform(.0052, .5, 1), t => t < .5 ? het : glod, { n: 5, k: 2, vrid: i % 2 ? .6 : -.6 }); }
    const k = 1.36, r = skivrulle(F, RULLE, k, { flans: sten, kant: jarn, nav: glod, fot: jarn, hal: 7, halyta: glod, knopp: het, lina: yta(0xffb05a, .1, .5, 9), bredd: 1.2, tjock: 1.5 });
    return under(F, r, { bojning: .92, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.05]), { ram: jarn, inre: glod, trad: yta(0xb0300c, .1, .7, 5), kant: jarn, bred: 1.1 })] });
  },
  // tyfonen: en virvel av moln runt spöet
  ko_spo14(F) {
    const hav = yta(0x173a78, .3, .92, T.virvel), djup = yta(0x122650, .4, .92), silver = yta(0xe2ecf6, 1, .94), rb = smal(.0098, .0021), moln = (t) => yta([lerp(.97, .42, t), lerp(.99, .68, t), lerp(1, .95, t)], .05, .7, T.moln);
    handtag(F, { bak: hav, fram: hav, faste: djup, metall: silver, ring: silver, knopp: djup, tjock: 1.16 }); klinga(F, rb, .56, hav, 36);
    for (let i = 0; i < 3; i++) F.ror(varv(.572, 1.10, s => rb(s) + .0035 + .034 * Math.pow(Math.max(0, 1 - (s - .572) / .528), 2.1), 3.6, i / 3 * PI2, 64), t => .0058 * Math.pow(1 - t, .75) * (t < .04 ? .5 : 1) + .0007, t => i === 1 ? yta([lerp(.36, .20, t), lerp(.66, .48, t), lerp(.95, .85, t)], .1, .8, T.moln) : moln(t), { seg: 6 });
    krage(F, .568, .014, .0140, silver); lindning(F, rb, 1.13, .03, yta(0xe2ecf6, .8, .8, 5), silver);
    const r = haspelrulle(F, RULLE, 1.34, { hus: hav, spole: silver, detalj: yta(0x59b4ff, .3, .95), lina: yta(0xc4e4ff, .1, .5, 9), knopp: djup });
    return under(F, r, { bojning: .9, lina: [...r.lina, ...oglor(F, rb, -1, [[1.20, .0150], ...RAD_S.slice(1).map(([s, R]) => [s + .05, R * 1.1])], { ram: silver, inre: yta(0x59b4ff, .3, .95), trad: yta(0x122650, .2, .8, 5), kant: silver, bred: 1.1 })] });
  },
  // marulken från djupet, med sin lykta
  ko_spo15(F) {
    const hud = yta(0x1c1830, .1, .8, T.prickar), slat = yta(0x2a2244, .2, .85), ljus = yta(0x46cfe0, 0, 1, T.glod), tand = yta(0xe8f6f4, 0, .95), lila = yta(0x5a3f9c, .2, .9), silver = yta(0x9fb2c8, 1, .9), rb = smal(.0098, .0021);
    handtag(F, { bak: hud, fram: hud, faste: slat, metall: silver, ring: lila, knopp: ljus, tjock: 1.16 }); klinga(F, rb, .56, hud, 36);
    // gapet runt spöet är öppet mot den som håller i det, med långa tänder
    F.svarv([[-.040, .0125], [-.022, .0190], [-.004, .0265], [.010, .0300], [.026, .0290], [.030, .0264], [.026, .0230, lila], [.012, .0180, lila], [.004, .010, lila]], hud, { o: [0, 0, .640], d: [0, 0, -1], seg: 18 }); for (let i = 0; i < 12; i++) { const v = i / 12 * PI2 + .13, c = Math.cos(v), z = Math.sin(v), L = i % 2 ? .036 : .024; F.svarv([[-.002, .0032], [L * .5, .0020], [L, 0]], tand, { o: [c * .0265, z * .0265, .613], d: [-c * .22, -z * .22, -1], seg: 5 }); } for (const x of [-1, 1]) { F.klot(upp(x * .0175, .0225, .624), .0070, silver, { seg: 9, n: 6 }); F.klot(upp(x * .0195, .0255, .6195), .0046, ljus, { seg: 7, n: 5 }); }
    // lyktan på sitt spröt
    F.ror(bana([upp(0, .024, .640), upp(0, .066, .640), upp(0, .094, .605), upp(0, .092, .555), upp(0, .078, .532)], 5), t => .0036 * (1 - t * .5), t => t > .7 ? lila : slat, { seg: 6 }); F.klot(upp(0, .064, .526), .0135, ljus, { seg: 14, n: 10 }); F.svarv([[0, .0040], [.006, .0066], [.008, .0040]], lila, { o: upp(0, .081, .532), d: upp(0, -1, -.3), seg: 9 }); for (const q of [-.6, 0, .6]) F.ror([upp(q * .008, .052, .524), upp(q * .016, .042, .520), upp(q * .030, .032, .512)], t => .0015 * (1 - t * .7), ljus, { seg: 4 });
    for (const x of [-1, 1]) F.blad(upp(x * .022, 0, .652), upp(x, .10, .55), upp(0, 1, 0), .058, t => .018 * Math.pow(Math.sin(Math.PI * (.2 + .6 * t)), .7), (t, q) => Math.abs(Math.sin(q * 6)) > .86 ? lila : slat, { n: 5, k: 4, boj: .1 });
    const r = haspelrulle(F, RULLE, 1.3, { hus: hud, spole: silver, detalj: lila, lina: yta(0x7ff4ff, .1, .6, 9), knopp: ljus });
    return under(F, r, { bojning: .93, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .03, R * 1.05]), { ram: silver, inre: ljus, trad: yta(0x5a3f9c, .2, .8, 5), kant: silver })] });
  },
  // Neptuns treudd: guld och havsgröna fjäll
  ko_spo16(F) {
    const fjall = yta(0x12a89c, .35, .94, T.fjall), guld = yta(0xffcb4a, 1, .94), ljus = yta(0xfff2c0, 1, .97), sten = yta(0x1fc4ba, .1, 1, T.glod), grav = yta(0xf6bd3c, 1, .86, 11), rb = smal(.0100, .0022);
    handtag(F, { bak: fjall, fram: fjall, faste: guld, metall: ljus, ring: ljus, knopp: sten, tjock: 1.2 }); klinga(F, rb, .56, fjall, 36); krage(F, .568, .018, .0160, guld);
    // treudden: två böjda uddar bredvid spöet, och spöet självt är den mellersta
    bit(F, [[.592, .0105], [.600, .0165], [.612, .0190], [.626, .0165], [.640, .0120], [.70, .0112]], grav, { seg: 16 });
    for (const x of [-1, 1]) {
      F.ror(bana([upp(0, 0, .612), upp(x * .030, 0, .606), upp(x * .056, 0, .628), upp(x * .060, 0, .690), upp(x * .052, 0, .760), upp(x * .050, 0, .835)], 5), t => .0088 * (1 - .42 * t), t => t > .82 ? ljus : guld, { seg: 9 }); F.svarv([[0, .0040], [.002, .0120], [.012, .0095], [.030, .0050], [.052, 0]], ljus, { o: upp(x * .050, 0, .828), d: upp(-x * .02, 0, 1), u: upp(0, 1, 0), ky: .45, seg: 10 });
      F.ror(bana([upp(x * .056, 0, .632), upp(x * .074, .002, .618), upp(x * .080, .004, .598), upp(x * .070, .004, .588), upp(x * .064, .003, .598)], 4), t => .0044 * (1 - .6 * t), guld, { seg: 6 }); F.klot(upp(x * .058, .0085, .650), .0050, sten, { seg: 9, n: 6 });
    }
    F.svarv([[0, .0105], [.003, .0190], [.016, .0150], [.040, .0108], [.066, .0088]], ljus, { o: [0, 0, .826], u: upp(0, 1, 0), ky: .62, seg: 12 }); lindning(F, rb, .80, .03, { ...guld, t: 5 }, ljus); F.klot(upp(0, .0185, .613), .0080, sten, { seg: 12, n: 8 }); F.ring(upp(0, .0175, .613), upp(0, 1, 0), .0088, .0016, ljus, { seg: 14, n: 5 });
    for (let i = 0; i < 10; i++) { const v = i / 10 * PI2; F.klot([Math.cos(v) * .0168, Math.sin(v) * .0168, .568], .0036, PARLA, { seg: 6, n: 5 }); }
    const r = haspelrulle(F, RULLE, 1.34, { hus: fjall, spole: guld, detalj: ljus, lina: yta(0xc8fff4, .1, .5, 9), knopp: sten });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .04, R * 1.1]), { ram: guld, inre: sten, trad: { ...guld, t: 5 }, kant: ljus, bred: 1.1 })] });
  },
};
} });
