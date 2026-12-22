// Nordamerikas fiskespön i 3D. Byggs av samma delar som Nordens (prototyp/spomodell.js, som laddas efter den här filen och ger oss delarna i D).
// Ändras något här: node spon/bilder.cjs nordamerika
VARLD.lagg('nordamerika', { spomodeller(D) {
const { LANG, RULLE, PI2, lerp, yta, bit, krage, lindning, klinga, oglor, haspelrulle, multirulle, lagrulle, skivrulle, handtag, smal, lov, under, bana, varv, RAD_S, RAD_M, KORK, BURL, EVA, STAL, MORK, SVART, GULD, MASSING } = D;
const T = D.monster({
  tra: D.TRA,
  // barken är täljd bort i en slinga runt käppen
  taljd: 'float q=fract(a/6.2832+s/.085+.04*br(vec2(a*4.,s*60.))),k=smoothstep(.46,.50,q)*(1.-smoothstep(.96,1.,q)),n=br(vec2(a*20.,s*22.)),m=br(vec2(a*6.,s*160.));f=mix(f*(.62+.55*m)*(.8+.3*n),vec3(.93,.76,.50)*(.86+.22*n),k);N=normalize(N+vT*(smoothstep(.40,.48,q)*(1.-smoothstep(.48,.56,q)))*-.6);b*=mix(.4,1.3,k);',
  // bäverns tänder har gnagt fram ljust trä i små skåror
  gnagd: 'vec2 q=runt(a,s,R,vP,6.,.019);q.x+=.5*mod(floor(q.y),2.);vec3 c=cell(q,6.);float v=syns(q.y);vec3 A=normalize(cross(vT,N));vec2 g=fract(q)-.5;N=normalize(N+v*(A*g.x*.7+vT*(g.y*1.1)));f*=.84+.2*c.z*v+.12*br(vec2(a*30.,s*40.));f*=1.-.3*v*(1.-smoothstep(.0,.09,c.y-c.x));',
  // kluven bambu: sex plana sidor
  sexkant: 'float k=1.0472,m=(floor(a/k)+.5)*k,n=br(vec2(floor(a/k)*7.,s*3.))*.5+br(vec2(a*30.,s*12.))*.5;vec3 A=normalize(cross(N,vT));N=normalize(N+A*(a-m)*-.75);f*=.82+.34*n;f*=1.-.35*smoothstep(.40,.52,abs(a-m));',
  // bikakor
  kaka: 'vec2 q=runt(a,s,R,vP,9.,.0085);q.x+=.5*mod(floor(q.y),2.);vec2 g=abs(fract(q)-.5);float e=max(g.x*.9+g.y*.5,g.y),v=syns(q.y);f*=mix(1.,.65+1.1*smoothstep(.38,.46,e),v);',
  // alligatorns skinn: stora kantiga plåtar
  alligator: 'vec2 q=runt(a,s,R,vP,7.,.0125);q.x+=.35*sin(q.y*1.9);vec2 g=fract(q)-.5;float v=syns(q.y),e=max(abs(g.x),abs(g.y)),h=h2(floor(q));f*=mix(1.,(.72+.5*h)*(1.2-.85*smoothstep(.30,.48,e)),v);vec3 A=normalize(cross(N,vT));N=normalize(N+v*(A*g.x+vT*g.y)*1.2*smoothstep(.12,.45,e));',
  // marlinen: mörkblå rygg, ljusblå ränder och silvrig buk
  marlin: 'float y=sin(a),r=.5+.5*sin(s*120.),v=syns(s*20.);vec3 rygg=mix(vec3(.03,.13,.42),vec3(.12,.46,.86),smoothstep(.45,.75,r)*v);f=mix(mix(vec3(.86,.92,.97),vec3(.45,.72,.92),smoothstep(.5,.8,r)*v*.55),rygg,smoothstep(-.25,.15,y+.06*sin(s*40.)));',
  // kanjonens lager av röd, gul och vit sten, med floden längst ner
  lager: 'float q=s/.034+.35*br(vec2(a*1.5,s*14.))+.12*br(vec2(a*5.,s*70.)),k=floor(q),h=h2(vec2(k,4.)),g=fract(q);vec3 c=h<.22?vec3(.93,.76,.55):h<.45?vec3(.80,.38,.17):h<.66?vec3(.62,.22,.12):h<.84?vec3(.90,.55,.27):vec3(.50,.25,.27);f=c*(.84+.26*br(vec2(a*9.,s*260.)));f*=1.-.4*(1.-smoothstep(.0,.14,g))*syns(q);float w=abs(a+1.9+.45*sin(s*17.)+.2*sin(s*41.));f=mix(f,vec3(.10,.68,.72),1.-smoothstep(.16,.22,w));b=mix(b,1.,1.-smoothstep(.16,.22,w));',
  // guldådror i mörk sten
  guldader: 'float n=br(vec2(a*2.2,s*20.))+.5*br(vec2(a*5.,s*52.)),w=abs(n-.74),v=1.-smoothstep(.02,.055,w),h=br(vec2(a*12.,s*150.));f*=.6+.7*h;f=mix(f,vec3(1.,.74,.22),v);metall=mix(metall,1.,v);b=mix(b,.9,v);float p=step(.90,h2(floor(vec2(a*9.,s*380.))))*syns(s*380.);f=mix(f,vec3(1.,.8,.3),p*.8);sjalv=.16*v;',
  // fjädrar som ligger om lott, med ljusa kanter
  fjader: 'vec2 q=runt(a,s,R,vP,6.,.017);q.y=-q.y;q.x+=.5*mod(floor(q.y),2.);vec2 g=fract(q)-vec2(.5,.0);float v=syns(q.y),d=length(vec2(g.x*1.15,g.y*.82));f*=mix(1.,.72+.55*(1.-g.y),v);f=mix(f,vec3(.96,.86,.66),v*smoothstep(.50,.56,d)*(1.-smoothstep(.60,.66,d))*.75);f*=1.-.5*v*smoothstep(.62,.70,d);f*=1.-.25*v*(1.-smoothstep(.0,.05,abs(g.x)));',
  // turkos med svarta ådror
  // blixtar som slår längs spöet: vit kärna, blått sken och små grenar
  aska: 'float d=9.;for(int i=0;i<3;i++){float o=float(i)*2.0944+.6,z=a-o+(br(vec2(s*22.,float(i)*9.))-.5)*2.2+(br(vec2(s*75.,float(i)*5.+2.))-.5)*1.1;z=abs(mod(z+3.1416,6.2832)-3.1416);d=min(d,z);}float g=exp(-d*3.6),k=.6+.4*pow(.5+.5*sin(uT*1.5-s*4.),4.),w=1.-smoothstep(.05,.13,d);f=mix(f,vec3(.35,.55,1.),g*.7*k);f=mix(f,vec3(.93,.97,1.),w);metall*=1.-g;sjalv=(g*.45+w*.6)*k;',
  turkos: 'vec2 q=runt(a,s,R,vP,4.,.021);vec3 c=cell(q+.35*br(q*3.),4.);float e=c.y-c.x,v=syns(q.y);f*=.80+.34*c.z+.14*br(q*6.);f=mix(f,vec3(.13,.09,.06),v*(1.-smoothstep(.025,.075,e))*step(.35,br(q*2.+7.)));',
});
const LADER = yta(0x8a5128, 0, .3, 6), SNORE = yta(0xb99263, 0, .12, 6), fjader = (a, b, topp = .7) => (t, q) => Math.abs(q) < .12 ? yta([.92, .88, .78], 0, .5) : t > topp ? b : a;      // en fjäder med ljust skaft

return {
  // en käpp av hickory, täljd i en slinga
  na_spo1(F) {
    const rb = s => lerp(.0138, .0026, Math.pow(s / LANG, .9)) * (1 + .07 * Math.sin(s * 31) * Math.sin(s * 13)), bark = yta(0x6b5a48, 0, .3, T.taljd);
    F.ror(Array.from({ length: 53 }, (_, i) => { const s = i / 52 * LANG, k = i > 50 ? 0 : 1; return [Math.sin(s * 9) * .0022 * k, Math.cos(s * 7) * .0016 * k, s]; }), t => rb(t * LANG) * (t ? 1 : .55), bark, { seg: 12, del: 3 });
    bit(F, [[.0, 0], [.0005, rb(0) * .8], [.002, rb(0)]], yta(0xe3bd84, 0, .3)); for (const [s, v] of [[.6, .8], [.93, 2.4], [1.3, .3], [1.72, 2.9]]) { const r = rb(s), c = Math.cos(v), z = Math.sin(v); F.stag([c * r * .5, z * r * .5, s], [c * r * 1.7, z * r * 1.7, s + r * .5], r * .55, r * .42, yta(0x6b5a48, 0, .25), { ank: s, seg: 8 }); F.klot([c * r * 1.68, z * r * 1.68, s + r * .5], r * .40, yta(0xe3bd84, 0, .3), { ank: s, seg: 8, kz: .5 }); }
    bit(F, [[.12, .009], [.124, .0175], [.4, .0160], [.404, .012]], SNORE); for (const s of [.12, .403]) bit(F, [[s - .009, .008], [s - .008, .0178], [s + .007, .0172], [s + .009, .008]], yta(0xa8301f, 0, .3, 5));
    return { lina: D.knutenlina(F, rb, yta(0xa8301f, 0, .4, 5)), bojning: 1.1 };
  },
  // ett spö som bävern har gnagt till
  na_spo2(F) {
    const rb = s => lerp(.0142, .0027, Math.pow(s / LANG, .88)), gnag = yta(0xeccb92, 0, .35, T.gnagd), bark = yta(0x5a3a26, 0, .25, T.tra), kant = yta(0xd9a662, 0, .3);
    F.svarv([[0, 0], [.004, .0035], [.03, .0085], [.055, .0118], [.075, .0142]], gnag, { seg: 14 }); klinga(F, rb, .075, gnag, 34);
    for (const [s, l] of [[.09, .03], [.5, .09], [.82, .07], [1.18, .1], [1.62, .07], [2.05, .09], [2.4, .05]]) { const a = s - l / 2, b = s + l / 2; bit(F, [[a, rb(a)], [a + .003, rb(a) + .0008], [a + .007, rb(a) + .0024], [b - .007, rb(b) + .0022], [b - .003, rb(b) + .0008], [b, rb(b)]], bark, { seg: 12 }); }      // det som är kvar av barken
    bit(F, [[.13, .0135], [.134, .0178], [.4, .0164], [.404, .012]], LADER);
    // bäverns platta svans, snidad i trä, hänger i en rem
    F.trad([[0, -.012, .405], [-.003, -.03, .42], [-.004, -.04, .43]], .0014, yta(0x4a2a16, 0, .2), { seg: 5 });
    F.svarv([[0, 0], [.004, .005], [.014, .008], [.036, .0165], [.066, .022], [.09, .0195], [.104, .011], [.107, 0]], yta(0x4a3428, 0, .55, T.alligator), { o: [-.004, -.038, .428], d: [-.5, -.75, .35], u: [1, .1, .9], ky: .2, seg: 14 });
    for (const [s, v] of [[.66, .6], [1.02, 2.5], [1.42, 1.2]]) { const r = rb(s), c = Math.cos(v), z = Math.sin(v); F.svarv([[0, r * .75], [r * 1.1, r * .5], [r * 1.6, 0]], kant, { o: [c * r * .6, z * r * .6, s], d: [c, z, .4], seg: 8 }); }
    return { lina: D.knutenlina(F, rb, yta(0x4a2a16, 0, .4, 5)), bojning: 1.05 };
  },
  // flugspö av kluven bambu från Klippiga bergen
  na_spo3(F) {
    const rb = smal(.0076, .0016), bambu = yta(0xc98a3a, 0, .92, T.sexkant), gron = yta(0x1f5a36, 0, .7, 5), silver = yta(0xd9dee2, 1, .9), tra = yta(0x6e3a1c, 0, .8, T.tra);
    bit(F, [[0, 0], [.001, .0105], [.005, .0145], [.018, .015], [.022, .013]], silver); bit(F, [[.022, .0132], [.09, .0138], [.2, .0132], [.285, .0138]], KORK); krage(F, .29, .01, .0148, silver);
    bit(F, [[.295, .0128], [.43, .0128]], tra); krage(F, .30, .016, .0142, silver); krage(F, .428, .016, .0142, silver); bit(F, [[.436, .0128], [.45, .0146], [.5, .0148], [.545, .0112], [.556, .0088]], KORK); krage(F, .56, .008, .0098, silver);
    klinga(F, rb, .56, bambu); for (let i = 0; i < 9; i++) lindning(F, rb, .59 + i * .012, .005, gron); lindning(F, rb, 1.7, .05, silver, gron);
    // en fluga väntar i sin ögla
    F.ring([0, .0112, .622], [1, 0, 0], .0032, .0007, silver, { ank: .622, seg: 10 }); for (let i = 0; i < 9; i++) { const v = i / 9 * PI2; F.blad([0, .015, .646], [Math.cos(v) * .5, .28 + Math.sin(v) * .5, .9], [0, 1, 0], .024, D.bladform(.0021), i % 3 ? yta(0xe8a23a, 0, .4) : yta(0xa8301f, 0, .4), { n: 3, k: 2 }); } F.klot([0, .015, .642], .0036, GULD, { seg: 8, kz: 1.8 });
    const r = skivrulle(F, RULLE, 1.22, { flans: silver, kant: yta(0xf2f5f7, 1, .95), nav: silver, fot: silver, hal: 12, halyta: yta(0x20262a, .2, .6), knopp: tra, lina: yta(0xd6e36a, 0, .35, 9), bredd: .95 });
    return under(F, r, { bojning: 1.2, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * .62]), { ram: silver, inre: silver, trad: gron, kant: silver })] });
  },
  // för bass i vassen: svart och neongrönt med låg rulle
  na_spo4(F) {
    const rb = smal(.0078, .0017), svart = yta(0x1b1f22, .5, .95, T.kaka), gron = yta(0x62d21c, .35, .93), mork = yta(0x23292b, .6, .85), lack = yta(0x1f2427, .4, .95);
    handtag(F, { bak: EVA, faste: svart, metall: mork, avtryckare: true, delat: true, mitten: gron, ring: gron, knopp: gron }); klinga(F, rb, .56, s => s > 2.05 ? gron : lack);
    lindning(F, rb, .6, .04, yta(0x62d21c, .1, .7, 5), mork); for (const s of [.655, .672]) lindning(F, rb, s, .006, yta(0x62d21c, .1, .7, 5));
    const r = lagrulle(F, RULLE, 1.32, { hus: svart, detalj: gron, spole: mork, lina: yta(0xc8f26a, 0, .35, 9), knopp: EVA });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M, { ram: mork, inre: gron, trad: yta(0x15181a, .1, .8, 5), kant: gron })] };
  },
  // tvåhandsspö för lax: rött som laxen när den vandrar, grönt som dess huvud
  na_spo5(F) {
    const rb = smal(.0092, .002), rod = yta(0xc81f22, .3, .94), gron = yta(0x3c5b38, .35, .92), silver = yta(0xe3e8ea, 1, .92), svart = yta(0x17191b, .4, .9);
    bit(F, [[0, 0], [.001, .0125], [.006, .0165], [.02, .0168], [.026, .0145]], gron); bit(F, [[.026, .0148], [.09, .0158], [.2, .0132], [.285, .0142]], KORK); krage(F, .289, .009, .0152, silver);
    D.faste(F, .292, .44, gron, silver); bit(F, [[.445, .0132], [.46, .0148], [.56, .0142], [.66, .0118], [.69, .0098]], KORK); krage(F, .694, .01, .0108, silver);
    klinga(F, rb, .69, s => s < .84 ? gron : rod); for (const s of [.74, .765, .79]) lindning(F, rb, s, .012, yta(0xd9b65a, .7, .7, 5)); lindning(F, rb, .85, .03, yta(0x23351f, .1, .7, 5), silver);
    const r = skivrulle(F, RULLE, 1.5, { flans: svart, kant: yta(0xd9b65a, 1, .9), nav: yta(0xd9b65a, 1, .9), fot: silver, hal: 9, halyta: yta(0xc81f22, .4, .9), knopp: yta(0xc81f22, .2, .9), lina: yta(0xf0873a, 0, .35, 9), bredd: 1.25 });
    return under(F, r, { bojning: 1.1, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.slice(1).map(([s, R]) => [s - .02, R * .95]), { ram: silver, inre: silver, trad: yta(0x23351f, .1, .7, 5), kant: silver })] });
  },
  // träsket: alligatorskinn, cypressträ och mossa som hänger
  na_spo6(F) {
    const rb = smal(.0098, .0022), skinn = yta(0x4c5a34, .1, .75, T.alligator), cyp = yta(0x7d6a52, 0, .5, T.tra), mas = yta(0xa87f3c, 1, .72), tand = yta(0xf1e7cc, 0, .85), mork = yta(0x2b2a1c, .2, .7);
    handtag(F, { bak: skinn, fram: skinn, faste: cyp, metall: mas, avtryckare: true, ring: mas, knopp: mas, tjock: 1.14 }); klinga(F, rb, .56, cyp, 26);
    krage(F, .565, .014, .0136, mork); for (let i = 0; i < 9; i++) { const v = i / 9 * PI2, c = Math.cos(v), z = Math.sin(v); F.ror(bana([[c * .012, z * .012, .568], [c * .0190, z * .0190, .583], [c * .0175, z * .0175, .612]], 3), t => .0033 * (1 - t * .95), tand, { seg: 4 }); }
    // mossan
    let n = 3; const sl = () => (n = n * 16807 % 2147483647) / 2147483647; for (const [s0, s1, m, L] of [[.68, .86, 11, .09], [1.05, 1.2, 7, .075], [1.5, 1.62, 5, .055]]) for (let i = 0; i < m; i++) { const s = lerp(s0, s1, i / (m - 1)), x = (sl() - .5) * .012, l = L * (.55 + .6 * sl()); F.blad([x * .5, -rb(s) * .7, s], [x * 14, -1, (sl() - .5) * .5], [0, .2, 1], l, t => .0026 * (1 - t * .8) * (1 + .5 * Math.sin(t * 20 + i)), (t) => yta([lerp(.42, .62, t), lerp(.50, .68, t), lerp(.30, .46, t)], 0, .1), { n: 4, k: 1, boj: .15 * (sl() - .5), vrid: 3 }); }
    lindning(F, rb, .655, .03, yta(0x2b2a1c, 0, .5, 5), mas);
    const r = multirulle(F, RULLE, 1.2, { gavel: yta(0x59683c, .1, .75, T.alligator), ram: mas, spole: mas, lina: yta(0x6d7a48, 0, .35, 9), knopp: cyp });
    return { ...r, bojning: .9, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.12]), { ram: mas, inre: mas, trad: yta(0x2b2a1c, 0, .6, 5), kant: mas })] };
  },
  // golfen: ett grovt spö i marlinens färger
  na_spo7(F) {
    const rb = smal(.0118, .0032), marlin = yta(0x1a55b0, .35, .94, T.marlin), bla = yta(0x0f2f7a, .4, .93), vit = yta(0xf3f6f8, .1, .9), guld = yta(0xf0b93c, 1, .88), grepp = yta(0x1d2836, 0, .15, 7);
    handtag(F, { bak: grepp, fram: grepp, faste: guld, metall: guld, tjock: 1.24, knopp: guld, ring: vit }); klinga(F, rb, .56, marlin, 44);
    bit(F, [[.552, .014], [.56, .0172], [.68, .017], [.71, .0128]], grepp); krage(F, .714, .01, .0142, guld); for (const [s, l] of [[.76, .05], [.82, .016]]) lindning(F, rb, s, l, yta(0xf3f6f8, 0, .7, 5), guld);
    // ryggfenan reser sig bakom greppet
    F.blad([0, rb(.86) * .6, .855], [0, .16, 1], [1, 0, 0], .30, t => .034 * Math.pow(t, .22) * Math.pow(1 - t, .55) * (1 - .25 * Math.pow(Math.sin(t * 34), 2)), (t, q) => Math.abs(Math.sin(t * 34)) > .9 ? bla : yta([.09 + .1 * t, .30 + .2 * t, .72 + .16 * t], .2, .9), { n: 26, k: 4, boj: 0, vik: 0 });
    const r = multirulle(F, RULLE, 1.38, { gavel: bla, ram: guld, spole: guld, lina: yta(0xf6f1da, 0, .35, 9), knopp: bla, bredd: 1.08 });
    return { ...r, bojning: .75, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.slice(1).map(([s, R]) => [s, R * 1.5]), { ram: guld, inre: vit, trad: yta(0x0f2f7a, 0, .8, 5), kant: vit, bred: 1.3 })] };
  },
  // kanjonen: lager på lager av röd sten
  na_spo8(F) {
    const rb = smal(.0094, .002), sten = yta(0xc8662c, 0, .45, T.lager), slat = yta(0xc8662c, 0, .9, T.lager), koppar = yta(0xd98a55, 1, .85), flod = yta(0x1fb8bd, .3, .97), mork = yta(0x4a2018, .3, .8);
    handtag(F, { bak: sten, fram: sten, faste: mork, metall: koppar, ring: koppar, knopp: flod, tjock: 1.12 }); klinga(F, rb, .56, slat, 44); lindning(F, rb, .61, .04, yta(0x1fb8bd, .1, .7, 5), koppar);
    // klippor som sticker upp
    for (let i = 0; i < 9; i++) { const v = i / 9 * PI2, c = Math.cos(v), z = Math.sin(v), h = [.030, .018, .025, .016, .028, .020, .024, .015, .022][i]; F.svarv([[0, .0062], [h * .55, .0058], [h * .56, .0046], [h * .92, .0044], [h, .0036], [h, 0]], sten, { o: [c * .0092, z * .0092, .556], d: [c * .3, z * .3, 1], horn: 6, seg: 8 }); }
    const r = haspelrulle(F, RULLE, 1.2, { hus: sten, spole: koppar, detalj: koppar, lina: yta(0x8fe6e4, 0, .4, 9), knopp: flod });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S, { ram: koppar, inre: flod, trad: yta(0x5e2416, 0, .7, 5), kant: koppar })] });
  },
  // guldgrävarens spö: guldådror i mörk sten, och rullen är en vaskpanna
  na_spo9(F) {
    const rb = smal(.0096, .0021), malm = yta(0x3a332e, .1, .75, T.guldader), guld = yta(0xffc53a, 1, .85), jarn = yta(0x5c5a58, .9, .6), tra = yta(0x6d4526, 0, .5, T.tra), klimp = yta(0xf5b32e, 1, .72);
    bit(F, [[0, 0], [.001, .013], [.006, .017], [.02, .0172], [.026, .0155]], jarn); bit(F, [[.026, .0155], [.09, .0162], [.2, .0146], [.284, .0154]], tra); for (const s of [.06, .15, .24]) krage(F, s, .01, .0172, jarn); krage(F, .289, .01, .0165, guld);
    D.faste(F, .292, .44, malm, guld); bit(F, [[.444, .0145], [.5, .0152], [.545, .0126], [.556, .0105]], tra); krage(F, .56, .01, .0122, guld); klinga(F, rb, .56, malm, 44);
    // guldklimpar
    let n = 7; const sl = () => (n = n * 16807 % 2147483647) / 2147483647, klump = (s, v, R, r0) => { const c = Math.cos(v), z = Math.sin(v); for (let i = 0; i < 4; i++) F.klot([c * r0 + (sl() - .5) * R * 1.1, z * r0 + (sl() - .5) * R * 1.1, s + (sl() - .5) * R * 1.4], R * (.5 + .4 * sl()), klimp, { seg: 6, kz: .8 + .5 * sl() }); };
    for (const [s, v, R] of [[.585, 1.2, .0085], [.60, 2.7, .007], [.592, .1, .007], [.68, 1.9, .006], [.74, .6, .0055], [.86, 2.4, .005], [1.0, 1.2, .0045]]) klump(s, v, R, rb(s) * 1.05);
    const r = skivrulle(F, RULLE, 1.42, { flans: jarn, kant: guld, nav: klimp, fot: jarn, knopp: tra, lina: yta(0xf7dd8c, .2, .5, 9), bredd: 1.2, tjock: 1.3, hal: 0 }), k = 1.42, y = r.y;
    F.svarv([[0, .0315 * k], [-.006 * k, .036 * k], [-.0072 * k, .0368 * k], [-.0072 * k, .0352 * k], [-.001 * k, .0305 * k], [0, .020 * k], [0, .008 * k]].map(([t, q]) => [-t, q]), jarn, { o: [-.0168 * k, y, RULLE], d: [-1, 0, 0], seg: 26, ank: RULLE, del: 1 });      // vaskpannan
    for (let i = 0; i < 7; i++) { const v = i * .8 + 2.4, q = (.013 + .011 * sl()) * k; F.klot([-.0185 * k, y + Math.sin(v) * q, RULLE + Math.cos(v) * q], (.0022 + .0018 * sl()) * k, klimp, { ank: RULLE, del: 1, seg: 6 }); }
    return under(F, r, { bojning: .9, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s, R * 1.05]), { ram: guld, inre: guld, trad: yta(0x4a2d18, 0, .6, 5), kant: guld })] });
  },
  // örnen: bruna fjädrar, vitt huvud och gula klor
  na_spo10(F) {
    const rb = smal(.0092, .002), brun = yta(0x4f3421, 0, .6, T.fjader), slat = yta(0x4a2f1d, .15, .92), vit = yta(0xf5f3ec, .05, .85), gul = yta(0xf5b81e, .15, .88), klo = yta(0x1b1a1c, .3, .92), guld = yta(0xe5b04a, 1, .88);
    handtag(F, { bak: brun, fram: brun, faste: slat, metall: guld, ring: gul, knopp: vit, tjock: 1.12 }); klinga(F, rb, .56, s => s > 1.75 ? vit : slat); lindning(F, rb, 1.75, .02, yta(0xf5b81e, .2, .7, 5), guld);
    // vingpennorna och de vita stjärtfjädrarna
    [[1.57, .24, 1], [2.3, .20, 0], [.84, .20, 0], [2.95, .17, 0], [.2, .17, 0], [1.95, .2, 1], [1.2, .2, 1]].forEach(([v, L, w]) => F.blad([Math.cos(v) * .009, Math.sin(v) * .009, .575], [Math.cos(v) * .24, Math.sin(v) * .24, 1], [Math.cos(v), Math.sin(v), -.2], L, t => .0115 * Math.pow(Math.max(0, Math.sin(Math.PI * (.1 + .88 * t))), .55), fjader(w ? vit : yta(0x5b3c26, 0, .6), w ? yta(0xe3ddd0, 0, .6) : yta(0x2a1a10, 0, .6), .66), { n: 9, k: 4, boj: .12, vik: .35 }));
    // klorna griper om spöet
    for (let i = 0; i < 4; i++) { const v = i / 4 * PI2 + .78, c = Math.cos(v), z = Math.sin(v); F.ror(bana([[c * .0125, z * .0125, .53], [c * .0185, z * .0185, .548], [c * .0190, z * .0190, .57], [c * .0145, z * .0145, .588]], 3), t => .0052 * (1 - t * .2), gul, { seg: 8 }); F.ror(bana([[c * .0150, z * .0150, .585], [c * .0142, z * .0142, .597], [c * .0095, z * .0095, .606]], 3), t => .0036 * (1 - t * .92), klo, { seg: 7 }); }
    krage(F, .572, .012, .0128, gul);
    const r = haspelrulle(F, RULLE, 1.24, { hus: brun, spole: guld, detalj: gul, lina: yta(0xf5f3ec, 0, .35, 9), knopp: vit });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.05]), { ram: guld, inre: gul, trad: yta(0x2a1a10, .1, .7, 5), kant: guld })] });
  },
  // turkos och silver
  na_spo11(F) {
    const rb = smal(.0092, .0019), tur = yta(0x1fb5ad, .05, .95, T.turkos), silver = yta(0xf0f3f6, 1, .93), grav = yta(0xdfe5ea, 1, .82, 11), korall = yta(0xd8402e, .1, .95), slat = yta(0x27c2b8, .1, .97);
    handtag(F, { bak: tur, fram: tur, faste: grav, metall: silver, avtryckare: true, ring: silver, knopp: silver, tjock: 1.08 }); klinga(F, rb, .56, tur, 34);
    for (const s of [.09, .19]) { krage(F, s, .018, .0166, grav); for (let i = 0; i < 6; i++) { const v = i / 6 * PI2; F.klot([Math.cos(v) * .0162, Math.sin(v) * .0162, s], .0032, i % 2 ? korall : slat, { seg: 6, n: 4 }); } }
    krage(F, .568, .022, .0128, grav); for (let i = 0; i < 8; i++) { const v = i / 8 * PI2, c = Math.cos(v), z = Math.sin(v); F.svarv([[0, 0], [.002, .0036], [.014, .0044], [.027, 0]], silver, { o: [c * .0125, z * .0125, .574], d: [c * .42, z * .42, 1], u: [c, z, 0], ky: .35, seg: 6 }); F.klot([c * .0132, z * .0132, .569], .0029, i % 2 ? korall : slat, { seg: 6, n: 4 }); }
    for (const s of [.68, .72, .76]) { krage(F, s, .01, rb(s) * 1.3, silver); }
    const r = lagrulle(F, RULLE, 1.36, { hus: silver, detalj: tur, spole: silver, lina: yta(0xbff3ee, .1, .5, 9), knopp: slat });
    for (const x of [-1, 1]) F.klot([x * .0182 * 1.36 + x * .0165 * 1.36, .0135 + .017 * 1.36, RULLE - .0054], .0062 * 1.36, x > 0 ? korall : slat, { ank: RULLE, seg: 12, kz: 1 });
    return { ...r, bojning: .95, lina: [...r.lina, ...oglor(F, rb, 1, RAD_M.map(([s, R]) => [s, R * 1.05]), { ram: silver, inre: korall, trad: yta(0xcfd6dc, .9, .8, 5), kant: slat })] };
  },
  // åskfågeln: nattblått med blixtar, och två vingar som glöder i kanten
  na_spo12(F) {
    const rb = smal(.0098, .0021), natt = yta(0x231c52, .55, .96, T.aska), slat = yta(0x2a2168, .6, .95), guld = yta(0xffcf5a, 1, .93), el = yta(0x7fd6ff, .2, 1), glod = yta(0xbfeaff, .1, 1, 10);
    handtag(F, { bak: natt, fram: natt, faste: guld, metall: guld, ring: guld, knopp: el, tjock: 1.12 }); klinga(F, rb, .56, natt, 44);
    for (const s of [.1, .115, .19, .205]) krage(F, s, .006, .0166, guld); krage(F, .566, .014, .0142, guld);
    // fågeln sitter lite snett på spöet, eftersom det vrids när rullen hänger under. Sju pennor i varje vinge
    const V = .38, p = (x, y, z) => [x * Math.cos(V) - y * Math.sin(V), x * Math.sin(V) + y * Math.cos(V), z];
    for (const x of [-1, 1]) for (let i = 0; i < 7; i++) { const k = i / 6, v = lerp(1.35, .12, k), L = lerp(.135, .072, k); F.blad(p(x * .006, .011, .588 + k * .05), p(x * Math.sin(v), .12 + .2 * (1 - k), Math.cos(v) * 1.1 - .25), p(0, 1, 0), L, t => L * .105 * Math.pow(Math.max(0, Math.sin(Math.PI * (.12 + .86 * t))), .5), (t, q) => t > .72 ? el : Math.abs(q) > .7 && t > .1 ? guld : slat, { n: 7, k: 4, boj: -.18, vik: .15 }); }
    F.svarv([[0, 0], [.004, .0072], [.014, .0092], [.024, .0072], [.03, .0048]], slat, { o: p(0, .014, .626), d: p(0, .32, 1), seg: 10 }); F.ror(bana([p(0, .0235, .654), p(0, .0245, .663), p(0, .0215, .671), p(0, .0155, .673)], 3), t => .0046 * (1 - t * .9), guld, { seg: 7 }); for (const x of [-1, 1]) F.klot(p(x * .0062, .0245, .645), .0022, el, { seg: 6, n: 5 });
    const r = haspelrulle(F, RULLE, 1.34, { hus: natt, spole: guld, detalj: guld, lina: yta(0x9be2ff, .1, .6, 9), knopp: el });
    return under(F, r, { bojning: .95, lina: [...r.lina, ...oglor(F, rb, -1, RAD_S.map(([s, R]) => [s + .02, R * 1.12]), { ram: guld, inre: el, trad: yta(0x1a1440, .2, .85, 5), kant: guld, bred: 1.1 })] });
  },
};
} });
