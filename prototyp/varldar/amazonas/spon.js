// Amazonas fiskespön i 3D. Byggs av samma delar som Nordens (prototyp/spomodell.js, som laddas efter den här filen och ger oss delarna i D).
// Ändras något här: node spon/bilder.cjs amazonas
VARLD.lagg('amazonas', { spomodeller(D) {
const { LANG, RULLE, PI2, lerp, yta, bit, krage, lindning, klinga, oglor, haspelrulle, multirulle, lagrulle, skivrulle, handtag, smal, bladform, bana, varv, RAD_S, RAD_M, KORK, EVA, STAL, MORK, SVART, GULD, MASSING } = D;
const T = D.monster({
  tra: D.TRA,
  // flätad rotting: breda band som går över och under varandra
  flata: 'vec2 q=runt(a,s,R,vP,10.,.0105),g=fract(q)-.5,c=floor(q);float o=mod(c.x+c.y,2.),v=syns(q.y);vec2 w=o>.5?g:g.yx;f*=mix(.92,(.55+.6*(1.-pow(abs(w.y*2.),3.)))*(.86+.28*h2(c)),v);N=normalize(N+v*((o>.5?vT:normalize(cross(vT,N)))*w.y*1.3));',
  // fjällen på pirayan: silver med röd buk
  piraya: 'vec2 q=runt(a,s,R,vP,9.,.0052);q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-.5;float v=syns(q.y),d=length(g*vec2(1.,.8)-vec2(0.,.12));f*=1.+v*(.34-.75*d);f=mix(f,vec3(.80,.10,.07),smoothstep(.1,.75,-sin(a))*.9*step(R,.024));f+=.25*v*step(.86,h2(floor(q)));',
  // jaguarens fläckar: brutna svarta ringar med mörkare gult i mitten
  jaguar: 'vec2 q=runt(a,s,R,vP,4.,.0165);vec3 c=cell(q,4.);float o=br(q*5.5)*.10,d=c.x+o-.05,i=step(.25,c.z),ring=smoothstep(.17,.21,d)*(1.-smoothstep(.31,.35,d))*step(.30,br(q*3.1+c.z*9.)),v=syns(q.y);f=mix(f,f*vec3(.80,.60,.38),i*v*(1.-smoothstep(.2,.26,d)));f=mix(f,vec3(.075,.05,.035),v*max(i*ring,(1.-i)*(1.-smoothstep(.16,.2,d))));',
  // morfofjärilen: blått som skiftar mot turkos när man vrider på det
  morfo: 'float k=max(dot(N,V),0.),n=br(vec2(a*7.,s*60.));f=mix(vec3(.02,.10,.62),mix(vec3(.02,.36,.98),vec3(.18,.86,1.),smoothstep(.55,1.,k+n*.22)),smoothstep(.08,.6,k+n*.12));f*=.88+.24*br(vec2(a*30.,s*500.))*syns(s*500.);sjalv=.12+.10*smoothstep(.5,1.,k);',
  // orkidé: små prickar på ljusa blad
  prick: 'vec2 q=runt(a,s,R,vP,7.,.0068);vec3 c=cell(q,7.);f=mix(f,vec3(.62,.06,.38),syns(q.y)*(1.-smoothstep(.12+.16*c.z,.17+.18*c.z,c.x))*step(.35,c.z));',
  // ormskinn: fjäll i rutor och stora svarta fläckar på båda sidor
  orm: 'vec2 q=runt(a,s,R,vP,10.,.0048);q.x+=.5*mod(floor(q.y),2.);vec2 g=abs(fract(q)-.5);float v=syns(q.y),e=max(g.x*.9+g.y*.55,g.y);vec2 z=runt(a,s,R,vP,3.,.034);vec3 c=cell(z,3.);float d=c.x+.08*br(z*7.);f=mix(f,f*vec3(1.5,1.45,.75),(1.-smoothstep(.36,.42,d))*.75);f=mix(f,vec3(.035,.04,.02),1.-smoothstep(.25,.30,d));f*=mix(1.,1.12-.62*smoothstep(.30,.48,e),v);N=normalize(N+v*vT*(fract(q.y)-.5)*.5);',
  // eldflugor som tänds och släcks i mörkret
  glim: 'vec2 q=runt(a,s,R,vP,4.,.026);vec3 c=cell(q,4.);float p=.25+.75*pow(.5+.5*sin(uT*(.7+c.z)+c.z*40.),3.),g=exp(-c.x*c.x*38.)*p,k=1.-smoothstep(.07,.11,c.x);f=mix(f,vec3(.86,1.,.28),clamp(g*.8+k*p,0.,1.));sjalv=g*.55+k*p*.7;',
  // slipad smaragd: varje yta blänker åt sitt håll, och djupet är mörkare
  adel: 'vec2 q=runt(a,s,R,vP,5.,.0125);vec3 c=cell(q,5.);float v=syns(q.y);vec3 A=normalize(cross(vT,N));N=normalize(N+v*(A*(fract(c.z*7.)-.5)+vT*(fract(c.z*13.)-.5))*1.1);float k=max(dot(N,V),0.);f=mix(f*.42,f*1.5+vec3(.05,.16,.08),pow(k,2.)*(.5+.5*fract(c.z*29.)));f+=vec3(.35,.6,.42)*(1.-smoothstep(.0,.05,c.y-c.x))*v*.35;sjalv=.16+.22*pow(.5+.5*sin(uT*1.2+c.z*30.),10.);',
  // El Dorado: trappmönster i guldet med smaragder i, och ett sken som vandrar längs spöet
  eldorado: 'vec2 q=runt(a,s,R,vP,4.,.026),g=fract(q)-.5;float v=syns(q.y*5.),l=floor(abs(g.x)*10.)+floor(abs(g.y)*10.),sp=l>3.5&&l<4.5?1.:0.,k=abs(g.y)>.44?1.:0.,st=l<.5?1.:0.,d=pow(.5+.5*sin(s*4.-uT*1.4),6.);sp=max(sp,k);f*=1.-.55*sp*v;b*=1.-.3*sp*v;f=mix(f,vec3(.05,.72,.42),st*v);metall*=1.-st*v*.7;sjalv=.04+.45*sp*d*v+st*v*(.25+.4*d);',
});
const rot = yta(0x7a5a34, 0, .15, 6), bark = yta(0x6d5130, 0, .2, T.tra), blad = (t, q) => yta([lerp(.20, .46, t) + (Math.abs(q) < .1 ? .16 : 0), lerp(.52, .78, t), lerp(.16, .24, t)], 0, .55);
// ett blad som sitter på spöet: v = åt vilket håll det pekar, L = längden
const lov = (F, s, r, v, L, o = {}) => { const c = Math.cos(v), z = Math.sin(v); F.blad([c * r, z * r, s], [c * .75, z * .75, o.lut === undefined ? .8 : o.lut], [-c * .6, -z * .6 + .3, .8], L, bladform(L * (o.b || .1)), o.y || blad, { boj: o.boj === undefined ? .35 : o.boj, vik: o.vik === undefined ? .35 : o.vik, n: 8, k: 2, vrid: o.vrid || 0 }); };
const under = (F, r, rest) => ({ ...r, rull: -.55, ...rest });      // rullen hänger under spöet, och vrids lite så att man ser den

return {
  // en färsk bambukäpp, grön och med några blad kvar
  am_spo1(F) {
    const rb = s => lerp(.0138, .0026, Math.pow(s / LANG, .9)), led = D.ror(F, rb, yta(0x7fae45, 0, .6, 2), yta(0x4c7429, 0, .4, 2), yta(0xc9dc92, 0, .5, 2));
    bit(F, [[.1, .012], [.103, .0162], [.415, .0148], [.418, .011]], rot); for (const s of [.1, .418]) lindning(F, () => .0148, s, .014, yta(0x3c2a18, 0, .3, 5));
    for (const [i, v, L] of [[5, .5, .13], [6, 2.7, .15], [8, .9, .13], [10, 2.3, .11]]) { lov(F, led[i], rb(led[i]), v, L); lov(F, led[i] + .004, rb(led[i]), v + .9, L * .7); }
    return { lina: D.knutenlina(F, rb, yta(0x3c2a18, 0, .4, 5)), bojning: 1.15 };
  },
  // två lianer som har vuxit runt en gren
  am_spo2(F) {
    const rb = s => lerp(.0112, .0022, Math.pow(s / LANG, .85)), p = Array.from({ length: 41 }, (_, i) => { const s = i / 40 * LANG, k = i > 38 || !i ? 0 : 1; return [Math.sin(i * 1.3) * .0016 * k, Math.cos(i * .9) * .0016 * k, s]; });
    F.ror(p, t => rb(t * LANG) * (t ? 1 : .3), bark, { seg: 9, del: 3 });
    const l1 = yta(0x6f9c3c, 0, .4, T.tra), l2 = yta(0xa9b45c, 0, .4, T.tra); F.ror(varv(.012, .15, .0146, .6, .4, 12), .006, l1, { seg: 7 }); F.ror(varv(0, .15, .0136, .7, 3.5, 12), .0048, l2, { seg: 6 });
    F.ror(varv(.39, 2.62, s => rb(s) + .0026, 9.4, 2, 130), t => lerp(.0060, .0014, t) * (1 + .14 * Math.sin(t * 90)), l1, { seg: 7 }); F.ror(varv(.39, 2.2, s => rb(s) + .0014, 9, 5.1, 120), t => lerp(.0042, .001, t), l2, { seg: 6 });      // gömda under snöret runt handtaget
    bit(F, [[.13, .015], [.135, .0186], [.4, .0166], [.405, .0135]], yta(0xa98a58, 0, .15, 6));
    for (const [s, v, L] of [[.47, .7, .085], [.56, 2.5, .095], [.7, .3, .1], [.84, 2.1, .09], [1.02, 1, .09], [1.25, 2.8, .08], [1.55, .6, .07], [1.9, 2.2, .06]]) lov(F, s, rb(s) + .003, v, L, { b: .24, boj: .5 });
    F.ror(bana([[.012, .006, .43], [.03, .012, .47], [.034, .03, .5], [.022, .036, .5], [.018, .026, .49], [.024, .022, .487]], 5), t => lerp(.0022, .0008, t), yta(0x6f9a3a, 0, .4), { seg: 6 });      // en klängande ranka
    return { lina: D.knutenlina(F, rb, yta(0x4f3a20, 0, .4, 5)), bojning: 1.1 };
  },
  // blåsröret: ett rakt rör av palmträ med munstycke, och ett koger med pilar
  am_spo3(F) {
    const rb = s => lerp(.0118, .0062, s / LANG), tra = yta(0x4b2b1a, 0, .7, T.tra), harts = yta(0x1d1410, 0, .75), bom = yta(0xe9dfc6, 0, .15, 6), rod = yta(0xa8321e, 0, .4, 5);
    bit(F, [[0, .004, harts], [0, .0165], [.004, .0182], [.02, .0176], [.045, .0135], [.055, .0125]], yta(0x8a5a30, 0, .6, T.tra)); klinga(F, rb, .05, tra, 30);
    bit(F, [[LANG - .001, rb(LANG)], [LANG + .001, rb(LANG) * 1.1], [LANG + .001, rb(LANG) * .6], [LANG - .01, rb(LANG) * .55]], harts, { ank: LANG }); lindning(F, rb, LANG - .02, .03, bom, harts);
    bit(F, [[.118, .0116], [.12, .0132], [.38, .0126], [.382, .011]], bom); for (const s of [.119, .381]) krage(F, s, .006, .0136, harts); for (const s of [.16, .34]) bit(F, [[s - .012, .0128], [s - .011, .0139], [s + .011, .0138], [s + .012, .0128]], rod);
    for (const s of [.62, .95, 1.3, 1.65, 2.0, 2.3, 2.55]) { lindning(F, rb, s, .05, bom, harts); lindning(F, s => rb(s) + .0008, s, .012, rod); }
    // kogret hänger bredvid
    const k = [-.02, -.03], o = z => [k[0], k[1], z]; F.svarv([[0, 0], [0, .0155], [.004, .017], [.115, .0162], [.118, .0172], [.128, .0172], [.13, .0145], [.12, .013]], yta(0xc09a55, 0, .4, 2), { o: o(.36), seg: 16 });
    for (const z of [.385, .465]) F.svarv([[-.005, .0166], [-.004, .0182], [.004, .0182], [.005, .0166]], yta(0x8c2a1a, 0, .3, 5), { o: o(z), seg: 16 });
    for (let i = 0; i < 7; i++) { const v = i / 7 * PI2, x = k[0] + Math.cos(v) * .0082 * (i ? 1 : 0), y = k[1] + Math.sin(v) * .0082, l = .515 + (i * 5 % 7) * .006; F.stag([x, y, .47], [x, y, l], .0011, .0011, yta(0xd8bc85), { seg: 5 }); F.klot([x, y, l + .004], .0052, yta(0xf6f1e4, 0, .1), { seg: 7, kz: 1.5 }); }
    F.trad([[-.002, -.012, .39], [-.018, -.012, .392], [-.028, -.02, .392]], .0016, yta(0x5a4024, 0, .2), { seg: 5 }); F.trad([[-.002, -.012, .47], [-.018, -.012, .472], [-.028, -.02, .472]], .0016, yta(0x5a4024, 0, .2), { seg: 5 });
    return { lina: [[0, rb(LANG) + .001, LANG - .03], [0, .004, LANG]], bojning: .8 };
  },
  // rotting: flätat handtag, lackat rör och en rulle av trä
  am_spo4(F) {
    const rb = smal(.0092, .0021), hon = yta(0xd99a45, 0, .75, 2), flat = yta(0xe0b36a, 0, .4, T.flata), mork = yta(0x5b3017, 0, .7, T.tra), kant = yta(0x7b3f1c, 0, .5, 5);
    bit(F, [[0, 0], [.001, .0125], [.005, .0165], [.018, .017], [.024, .015]], mork); bit(F, [[.024, .0148], [.07, .0158], [.18, .0146], [.29, .015]], flat); krage(F, .294, .012, .0163, mork);
    bit(F, [[.3, .0136], [.43, .0136]], mork); krage(F, .436, .012, .016, mork); bit(F, [[.442, .0148], [.5, .0146], [.55, .0118], [.558, .01]], flat); krage(F, .56, .008, .0115, MASSING);
    klinga(F, rb, .56, hon); for (let i = 0; i < 7; i++) lindning(F, rb, .74 + i * .3, .012, yta(0x8a5722, 0, .5)); lindning(F, rb, .6, .04, kant, MASSING);
    const r = skivrulle(F, RULLE, 1.2, { flans: yta(0x8c5226, 0, .75, T.tra), kant: yta(0xb87a3c, 0, .7), nav: MASSING, fot: MASSING, halyta: yta(0x2a1409, 0, .3), hal: 6, knopp: yta(0xe8dcc0, 0, .7), lina: yta(0xe9e2c4, 0, .3, 9), bredd: 1.15, tjock: 1.5 });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .8]), { ram: MASSING, inre: MASSING, trad: kant, kant: MASSING })] });
  },
  // pirayan: silverfjäll med röd buk, och en käft full av tänder
  am_spo5(F) {
    const rb = smal(.0088, .0019), fjall = yta(0x9fb0b8, .55, .9, T.piraya), rod = yta(0xd5281b, .3, .9), stal = yta(0x55646d, .85, .85), tand = yta(0xfdf6e3, 0, .9);
    handtag(F, { bak: fjall, fram: fjall, faste: yta(0x27333a, .3, .85), metall: stal, ring: rod, knopp: rod, tjock: 1.06 }); klinga(F, rb, .56, fjall);
    // käften: två rader tänder som biter ihop
    for (const [s, r] of [[.562, 1], [.604, -1]]) { bit(F, [[s - .011 * r, .0095], [s - .008 * r, .0165], [s, .0188], [s + .006 * r, .0172], [s + .007 * r, .0095]].sort((a, b) => a[0] - b[0]), rod); for (let i = 0; i < 9; i++) { const v = (i + (r > 0 ? 0 : .5)) / 9 * PI2, c = Math.cos(v), z = Math.sin(v); F.svarv([[0, .0048], [.008, .0042], [.017, .0022], [.0235, 0]], tand, { o: [c * .0158, z * .0158, s + .005 * r], d: [c * .06, z * .06, r], u: [c, z, 0], ky: .42, seg: 6 }); } }
    lindning(F, rb, .65, .035, yta(0x8f1610, .1, .7, 5), stal);
    const r = haspelrulle(F, RULLE, 1.14, { hus: yta(0x8fa1aa, .6, .9, T.piraya), spole: rod, detalj: rod, lina: yta(0xe7ecea, 0, .35, 9), knopp: tand });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: stal, inre: rod, trad: yta(0x8f1610, .1, .7, 5), kant: stal })] });
  },
  // röd ara: rött, gult och blått, med långa stjärtfjädrar
  am_spo6(F) {
    const rb = smal(.0082, .0018), rod = yta(0xd61f1c, .15, .9), gul = yta(0xffc21a, .15, .9), bla = yta(0x1560c4, .2, .92), vit = yta(0xf6f2e8, 0, .8), svart = yta(0x1b1c20, .1, .8);
    handtag(F, { bak: rod, fram: bla, faste: gul, metall: yta(0x2b3138, .8, .85), ring: svart, knopp: svart }); klinga(F, rb, .56, s => s < .82 ? bla : s < 1.12 ? gul : rod);
    for (const s of [.04, .055, .07]) krage(F, s, .005, .0163, vit); for (const s of [.82, 1.12]) lindning(F, rb, s, .02, svart, vit);
    const farger = [[rod, bla], [bla, gul], [rod, gul], [bla, rod], [gul, bla]];
    farger.forEach(([a, b], i) => { const v = [1.57, 2.45, .69, 3.25, -.1][i], L = [.27, .22, .22, .16, .16][i], c = Math.cos(v), z = Math.sin(v); F.blad([c * .009, z * .009, .565], [c * .2, z * .2, 1], [c, z, -.2], L, t => .0105 * Math.pow(Math.sin(Math.PI * (.1 + .88 * t)), .55), (t, q) => Math.abs(q) < .1 ? svart : t > .72 ? b : t < .12 ? vit : a, { n: 9, k: 4, boj: .14, vik: .35 }); });
    krage(F, .567, .014, .0142, svart); krage(F, .578, .006, .0125, gul);
    const r = haspelrulle(F, RULLE, 1.16, { hus: bla, spole: gul, detalj: gul, lina: yta(0xf6f2e8, 0, .35, 9), knopp: rod });
    return under(F, r, { lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: svart, inre: gul, trad: yta(0x1b1c20, .1, .7, 5), kant: gul })] });
  },
  // jaguaren
  am_spo7(F) {
    const rb = smal(.0098, .0021), pals = yta(0xe9a53c, 0, .5, T.jaguar), svart = yta(0x15130f, .3, .9), guld = yta(0xd9a440, 1, .85), klo = yta(0xe9dcc0, 0, .85);
    handtag(F, { bak: pals, fram: pals, faste: svart, metall: guld, avtryckare: true, ring: guld, knopp: svart, tjock: 1.15 }); klinga(F, rb, .56, yta(0xe9a53c, 0, .85, T.jaguar), 44);
    lindning(F, rb, .6, .03, yta(0x15130f, .1, .7, 5), guld);
    for (let i = 0; i < 5; i++) { const v = i / 5 * PI2 + .3, c = Math.cos(v), z = Math.sin(v); F.ror(bana([[c * .01, z * .01, .556], [c * .0185, z * .0185, .57], [c * .0195, z * .0195, .592], [c * .0125, z * .0125, .612]], 3), t => .0034 * (1 - t * .93), klo, { seg: 7 }); }      // klorna
    const r = multirulle(F, RULLE, 1.2, { gavel: pals, ram: svart, spole: guld, lina: yta(0x2b2a26, 0, .4, 9), knopp: svart });
    return { ...r, bojning: .9, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.12]), { ram: svart, inre: guld, trad: yta(0x15130f, .1, .8, 5), kant: guld, bred: 1.1 })] };
  },
  // morfofjärilen: skimrande blått, med två par vingar
  am_spo8(F) {
    const rb = smal(.0084, .0017), bla = yta(0x1a7ff0, .55, .95, T.morfo), svart = yta(0x0d1020, .3, .92), silver = yta(0xc9d8ea, 1, .92), vit = yta(0xffffff, 0, .7);
    handtag(F, { bak: svart, fram: svart, faste: bla, metall: silver, avtryckare: true, delat: true, mitten: bla, ring: silver, knopp: bla }); klinga(F, rb, .56, bla);
    lindning(F, rb, .6, .03, yta(0x0d1020, .2, .85, 5), silver);
    F.ror([[0, .013, .585], [0, .0165, .6], [0, .0165, .63], [0, .0155, .66], [0, .013, .69]], t => .0042 * Math.sin(Math.PI * (.12 + .84 * t)), svart, { seg: 8 }); for (const x of [-1, 1]) F.trad([[x * .001, .018, .593], [x * .008, .026, .57], [x * .013, .032, .552]].reverse(), .0007, svart, { seg: 4 });
    for (const x of [-1, 1]) {
      const ving = (d, L, B, p, z) => F.blad([x * .002, .0165, z], [x * d[0], d[1], d[2]], [0, 1, 0], L, t => B * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t * .97 + .02), p)), .62), (t, q) => t > .84 || Math.abs(q) > .86 ? (t > .84 && Math.abs(Math.abs(q) - .5) < .2 ? vit : svart) : t < .06 ? svart : bla, { n: 12, k: 8, boj: -.12, vik: .12 });
      ving([1, .34, .55], .112, .046, 1.45, .637); ving([1, .3, -.62], .092, .043, 1.25, .618);
    }
    const r = lagrulle(F, RULLE, 1.3, { hus: bla, detalj: silver, spole: svart, lina: yta(0xeaf6ff, 0, .35, 9), knopp: svart });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: silver, inre: svart, trad: yta(0x0d1020, .2, .85, 5), kant: silver })] };
  },
  // orkidén: vitt och rosa med blommor på en grön stjälk
  am_spo9(F) {
    const rb = smal(.0086, .0018), vit = yta(0xfbeef4, .1, .92, T.prick), rosa = yta(0xe04a9a, .35, .93), gron = yta(0x4f9a3f, .1, .7), guld = yta(0xf0cf86, 1, .9), slat = yta(0xfdf3f8, .1, .93);
    handtag(F, { bak: vit, fram: vit, faste: rosa, metall: guld, ring: guld, knopp: rosa, tjock: 1.04 }); klinga(F, rb, .56, s => s < 1.5 ? vit : slat);
    F.ror(varv(.5, 1.75, s => (s < .56 ? .0135 : rb(s)) + .0016, 5, 1.2, 80), t => lerp(.0024, .0008, t), gron, { seg: 6 });
    // en blomma: fem kronblad och en läpp
    const blomma = (s, v, R, r) => {
      const c = Math.cos(v), z = Math.sin(v), n = [c, z + .15, -.75], l = Math.hypot(...n), N = n.map(q => q / l), A = [-z, c, 0], B = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]], o = [c * (r + .008), z * (r + .008), s];
      for (const [w, L, b] of [[0, 1, .30], [2.2, .95, .26], [-2.2, .95, .26], [1.15, 1.05, .46], [-1.15, 1.05, .46]]) { const d = A.map((q, i) => q * Math.sin(w) + B[i] * Math.cos(w) + N[i] * .28); F.blad(o, d, N, R * L, t => R * b * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t * .97 + .02, .8))), .6), (t, q) => yta([lerp(.86, .99, t), lerp(.18, .78, t * (1 - .3 * Math.abs(q))), lerp(.52, .90, t)], 0, .6), { n: 5, k: 4, boj: .22, vik: .25, ank: s }); }
      F.blad(o.map((q, i) => q + N[i] * .003), B.map((q, i) => -q * .8 + N[i] * .9), N, R * .62, t => R * .24 * Math.sin(Math.PI * (.15 + .8 * t)), yta(0xb5126a, .1, .8), { n: 4, k: 2, boj: .5, vik: .6, ank: s }); F.klot(o.map((q, i) => q + N[i] * .004), R * .11, yta(0xffd23e, 0, .7), { ank: s, seg: 7 });
    };
    blomma(.575, 1.9, .040, .0125); blomma(.68, .7, .036, .0085); blomma(.80, 2.3, .031, .008); blomma(1.02, 1.2, .026, .0072);
    for (const [s, v] of [[.61, 2.7], [.72, 1.4], [.86, .5]]) lov(F, s, rb(s), v, .06, { b: .22, boj: .4 });
    const r = haspelrulle(F, RULLE, 1.2, { hus: slat, spole: guld, detalj: rosa, lina: yta(0xffb7da, .1, .5, 9), knopp: rosa });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: guld, inre: rosa, trad: yta(0x3f8a38, .1, .7, 5), kant: guld })] });
  },
  // anakondan slingrar sig runt spöet
  am_spo10(F) {
    const rb = smal(.0092, .002), skinn = yta(0x73803a, .1, .8, T.orm), buk = yta(0xd9c46a, 0, .6), brons = yta(0xa8803c, 1, .8), mork = yta(0x23291a, .3, .85), oga = yta(0xffb52b, .2, 1);
    handtag(F, { bak: skinn, fram: skinn, faste: mork, metall: brons, avtryckare: true, ring: brons, knopp: brons, tjock: 1.12 }); klinga(F, rb, .56, yta(0x2f3a20, .3, .92));
    lindning(F, rb, .6, .03, yta(0x23291a, .1, .7, 5), brons);
    const slut = 1.42, orm = varv(.585, slut, s => rb(s) + lerp(.0072, .0064, (s - .585) / .8), -5.5, 2.2, 104), t = orm[orm.length - 1];
    F.ror([...orm].reverse(), q => .0086 * Math.pow(Math.min(1, (1 - q) * 5 + .04), .7) * (.82 + .36 * Math.sin(Math.PI * Math.min(1, q * 1.4))), skinn, { seg: 9 });      // från huvudet till svansen
    const n = orm[orm.length - 2], d = t.map((v, i) => v - n[i]), l = Math.hypot(...d), h = d.map(v => v / l), hd = [h[0] * .5, h[1] * .5 + .45, .8];
    F.svarv([[-.012, .0058], [-.004, .0076], [.006, .0098], [.016, .0088], [.026, .0058], [.031, .003], [.032, 0]], skinn, { o: t, d: hd, kx: 1.15, ky: .7, seg: 12 });
    { const L = Math.hypot(...hd), H = hd.map(v => v / L), S = [H[2], 0, -H[0]], U = [H[1] * S[2] - H[2] * S[1], H[2] * S[0] - H[0] * S[2], H[0] * S[1] - H[1] * S[0]], p = (a, b, c) => t.map((v, i) => v + H[i] * a + S[i] * b + U[i] * c), up = U[1] < 0 ? -1 : 1; for (const x of [-1, 1]) F.klot(p(.013, x * .0075, up * .0042), .0021, oga, { seg: 8 }); F.trad([p(.03, 0, 0), p(.041, 0, up * .001)], .0009, yta(0xc02030), { seg: 4 }); for (const x of [-1, 1]) F.trad([p(.04, 0, up * .001), p(.048, x * .004, up * .002)], .0007, yta(0xc02030), { seg: 4 }); }
    const r = multirulle(F, RULLE, 1.22, { gavel: skinn, ram: brons, spole: mork, lina: yta(0xd9c46a, 0, .4, 9), knopp: mork });
    return { ...r, bojning: .9, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.slice(2).map(([s, R]) => [s, R * 1.2]), { ram: brons, inre: buk, trad: yta(0x23291a, .1, .7, 5), kant: brons, bred: 1.1 })] };
  },
  // eldflugor i djungelnatten
  am_spo11(F) {
    const rb = smal(.0088, .0018), natt = yta(0x0c1f22, .45, .95, T.glim), sken = yta(0xd9ff52, 0, .9), mork = yta(0x122a2c, .7, .9), silver = yta(0x9fc7b8, 1, .9), lyser = { ...yta(0xe6ff70, 0, .9, T.glim) };
    handtag(F, { bak: natt, fram: natt, faste: mork, metall: silver, avtryckare: true, ring: silver, knopp: lyser, tjock: 1.06 }); klinga(F, rb, .56, natt);
    lindning(F, rb, .6, .03, yta(0x0c1f22, .3, .8, 5), silver);
    // en eldfluga sitter på spöet
    const fluga = (s, v, k) => { const c = Math.cos(v), z = Math.sin(v), r = rb(s) + .004 * k, p = (q, h) => [c * (r + h * k), z * (r + h * k), s + q * k]; F.ror([p(-.024, 0), p(-.018, .001), p(-.008, .0015), p(.0, .0015)], t => .0066 * k * Math.sin(Math.PI * (.14 + .5 * t)), sken, { seg: 9 }); F.ror([p(-.004, .002), p(.006, .002), p(.016, .0015), p(.021, .001)], t => .0066 * k * Math.sin(Math.PI * (.42 + .54 * t)), mork, { seg: 9 }); F.klot(p(.021, .001), .0036 * k, yta(0xb5402a, .1, .8), { seg: 8 });
      for (const x of [-1, 1]) F.blad(p(.013, .006), [-z * x * .5 + c * .35, c * x * .5 + z * .35, -.9], [c, z, .2], .034 * k, t => .0085 * k * Math.sin(Math.PI * (.12 + .8 * t)), yta(0x5d8f86, .5, .95), { n: 5, k: 2, vik: .3 }); };
    fluga(.66, 1.75, 1.7); fluga(.9, .8, 1.45); fluga(1.2, 2.3, 1.2);
    const r = lagrulle(F, RULLE, 1.32, { hus: natt, detalj: silver, spole: sken, lina: yta(0xd9ff52, 0, .4, 9), knopp: sken });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: silver, inre: sken, trad: yta(0x0c1f22, .3, .8, 5), kant: silver })] };
  },
  // smaragden: slipad grön sten i guld
  am_spo12(F) {
    const rb = smal(.0092, .002), sten = yta(0x0fa862, .25, 1, T.adel), guld = yta(0xffd06a, 1, .93), slat = yta(0x19c27a, .3, 1), grav = yta(0xe9b848, 1, .8, 11);
    handtag(F, { bak: sten, fram: sten, faste: grav, metall: guld, ring: guld, knopp: slat, tjock: 1.1 }); klinga(F, rb, .56, sten, 44);
    for (const s of [.105, .19]) { krage(F, s, .012, .0166, guld); } lindning(F, rb, .64, .02, { ...guld, t: 5 }, guld);
    // en krans av smaragdkristaller
    krage(F, .566, .016, .0142, guld); for (let i = 0; i < 9; i++) { const v = i / 9 * PI2, c = Math.cos(v), z = Math.sin(v), L = i % 2 ? .034 : .05, r = i % 2 ? .0042 : .0055; F.svarv([[0, r * .8], [L * .66, r], [L, 0]], sten, { o: [c * .0112, z * .0112, .568], d: [c * .42, z * .42, 1], horn: 2, seg: 6 }); }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const v = k / 4 * PI2 + i * .78, s = .72 + i * .05; F.klot([Math.cos(v) * rb(s), Math.sin(v) * rb(s), s], .0032, slat, { seg: 6 }); }
    const r = haspelrulle(F, RULLE, 1.28, { hus: sten, spole: guld, detalj: guld, lina: yta(0xbff7d8, .1, .5, 9), knopp: slat });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * 1.08]), { ram: guld, inre: slat, trad: { ...guld, t: 5 }, kant: slat })] });
  },
  // El Dorado: guldstadens spö
  am_spo13(F) {
    const rb = smal(.0098, .0022), guld = yta(0xffc93f, 1, .94), skrift = yta(0xffc437, 1, .86, T.eldorado), ljus = yta(0xfff0b4, 1, .96), sten = yta(0x18d08a, .3, 1), matt = yta(0xe0a02c, 1, .6);
    handtag(F, { bak: skrift, fram: skrift, faste: guld, metall: ljus, ring: ljus, knopp: sten, tjock: 1.12 }); klinga(F, rb, .56, skrift, 44);
    // trappan upp till soltemplet, och solens strålar
    for (let i = 0; i < 4; i++) bit(F, [[.548 + i * .009, .012], [.548 + i * .009, .0205 - i * .0024], [.557 + i * .009, .0205 - i * .0024], [.557 + i * .009, .01]], i % 2 ? matt : guld, { horn: 7, seg: 16 });
    for (let i = 0; i < 12; i++) { const v = i / 12 * PI2, c = Math.cos(v), z = Math.sin(v), L = i % 2 ? .026 : .044; F.svarv([[0, .0042], [L * .3, .004], [L, 0]], i % 2 ? ljus : guld, { o: [c * .0165, z * .0165, .5525], d: [c, z, .3], u: [0, 0, 1], ky: .5, seg: 6 }); if (!(i % 2)) F.klot([c * .0215, z * .0215, .5515], .0032, sten, { seg: 7 }); }
    for (const s of [.7, .76]) { krage(F, s, .012, rb(s) * 1.35, ljus); for (let k = 0; k < 5; k++) { const v = k / 5 * PI2 + .3; F.klot([Math.cos(v) * rb(s) * 1.3, Math.sin(v) * rb(s) * 1.3, s], .0026, sten, { seg: 6 }); } }
    const r = haspelrulle(F, RULLE, 1.32, { hus: guld, spole: ljus, detalj: sten, lina: yta(0xfff0b4, .3, .6, 9), knopp: sten });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * 1.12]), { ram: guld, inre: sten, trad: { ...matt, t: 5 }, kant: ljus, bred: 1.1 })] });
  },
};
} });
