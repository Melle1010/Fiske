// ================= SCENEN: vattnet, himlen, stranden och ljuset runt båten i vyn där man ändrar utseendet (batvy.js) =================
import * as THREE from './tre.js';

const lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function brus(x, y, per = 1e9) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), m = v => ((v % per) + per) % per;
  return lerp(lerp(hash(m(ix), iy), hash(m(ix + 1), iy), ux), lerp(hash(m(ix), iy + 1), hash(m(ix + 1), iy + 1), ux), uy);
}
const duk = (w, h, rita) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h); return c; };

const SOL = new THREE.Vector3(.36, .70, .62).normalize();        // solen från höger framifrån, så att sidan man ser är ljus

// ---------- himlen och stranden: en bild runt om (även det som speglas i lack och metall) ----------
function himmelBild(kvall, reflex) {      // reflex: bilden som speglas i lack och metall, med ljusare och neutralare mark än vattnet, så att guld ser ut som guld
  return duk(2048, 1024, (x, w, h) => {
    const mitt = h / 2, g = x.createLinearGradient(0, 0, 0, mitt);
    (kvall ? [[0, '#16233f'], [.55, '#3a4a74'], [.82, '#a56a78'], [1, '#f0a26a']] : [[0, '#2f7fcb'], [.45, '#6fb1e6'], [.8, '#b4daf3'], [1, '#e2f0f7']]).forEach(([p, c]) => g.addColorStop(p, c));
    x.fillStyle = g; x.fillRect(0, 0, w, mitt);
    // mjuka moln, bara ovanför träden
    for (let i = 0; i < 26; i++) {
      const cx = hash(i, 1) * w, cy = mitt * (.42 + .42 * hash(i, 2)), s = 40 + 90 * hash(i, 3);
      for (let k = 0; k < 9; k++) {
        const px = cx + (hash(i, 10 + k) - .5) * s * 3.4, py = cy + (hash(i, 30 + k) - .5) * s * .32, r = s * (.35 + .4 * hash(i, 50 + k));
        for (const v of [-w, 0, w]) { const m = x.createRadialGradient(px + v, py, 0, px + v, py, r); m.addColorStop(0, kvall ? 'rgba(255,190,160,.13)' : 'rgba(255,255,255,.30)'); m.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = m; x.save(); x.translate(0, py); x.scale(1, .42); x.translate(0, -py); x.fillRect(px + v - r, py - r, r * 2, r * 2); x.restore(); }
      }
    }
    // solen (stark, så att den syns som en glimt i blank färg)
    const sx = (Math.atan2(SOL.z, SOL.x) / (2 * Math.PI) + .5) * w, sy = (.5 - Math.asin(SOL.y) / Math.PI) * h;
    if (!kvall) for (const [r, a] of [[210, .28], [70, .6], [20, 1]]) { const m = x.createRadialGradient(sx, sy, 0, sx, sy, r); m.addColorStop(0, `rgba(255,252,240,${a})`); m.addColorStop(1, 'rgba(255,250,230,0)'); x.fillStyle = m; x.fillRect(sx - r, sy - r, 2 * r, 2 * r); }
    // vatten under horisonten (speglas i undersidan av saker)
    const v = x.createLinearGradient(0, mitt, 0, h); (reflex ? ['#c3cbc9', '#8f9a98', '#5f6664'] : kvall ? ['#7a5e6a', '#2c3a55', '#101a2c'] : ['#9dc0cf', '#4f8399', '#1f4a5c']).forEach((f, i) => v.addColorStop([0, .2, 1][i], f)); x.fillStyle = v; x.fillRect(0, mitt, w, mitt);
    // berg och skog runt sjön
    const lager = kvall ? [['#6b5a78', 20, 34, 9], ['#3b3f5c', 12, 22, 21], ['#1c2738', 5, 15, 61]] : [['#a9c3d2', 20, 34, 9], ['#7fa3a4', 12, 22, 21], ['#3f6b52', 5, 15, 61]];
    lager.forEach(([farg, bas, hojd, frek], n) => {
      x.fillStyle = farg; x.beginPath(); x.moveTo(0, mitt + 1);
      for (let i = 0; i <= w; i++) {
        const u = i / w * frek; let y = bas + hojd * (brus(u, n * 7, frek) * .7 + brus(u * 2, n * 7 + 3, frek * 2) * .3);
        if (n === 2) y += (Math.abs(((i * .19 + 3 * brus(i * .05, 5)) % 1) - .5) * -9 + 4) * (.5 + brus(i * .11, 9)) + 3 * brus(i * .5, 2);    // granarnas toppar
        x.lineTo(i, mitt - y);
      }
      x.lineTo(w, mitt + 1); x.fill();
    });
    const dis = x.createLinearGradient(0, mitt - 16, 0, mitt + 2); dis.addColorStop(0, 'rgba(255,255,255,0)'); dis.addColorStop(1, kvall ? 'rgba(255,190,160,.18)' : 'rgba(235,245,248,.45)'); x.fillStyle = dis; x.fillRect(0, mitt - 16, w, 18);
  });
}
function vagKarta() {                       // samma sorts vågor som i 3D-vyn när man fiskar
  const N = 256, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4), n = new THREE.Vector3();
  for (let i = 0; i < 28; i++) {
    const a = hash(i, 3) * 6.28, k = 1 + Math.floor(hash(i, 7) * 9), kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), f = hash(i, 11) * 6.28, am = 1 / (k * .7 + 1);
    const s = Array.from({ length: N }, (_, q) => Math.sin(q / N * 2 * Math.PI + f) * am);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += s[(kx * x + ky * y) & (N - 1)];
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    n.set((h[y * N + (x + N - 1) % N] - h[y * N + (x + 1) % N]) * 2.2, (h[((y + N - 1) % N) * N + x] - h[((y + 1) % N) * N + x]) * 2.2, 1).normalize();
    const i = (y * N + x) * 4; d[i] = (n.x * .5 + .5) * 255; d[i + 1] = (n.y * .5 + .5) * 255; d[i + 2] = n.z * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// Det som speglas i lack och metall, även i 3D-vyn när man fiskar (pov3d.js)
function miljo() {
  // speglingarna behöver äkta ljusstyrka (solen är många gånger ljusare än himlen), annars ser guld och silver matta ut
  const c = duk(512, 256, x => x.drawImage(himmelBild(false, true), 0, 0, 512, 256)), d = c.getContext('2d').getImageData(0, 0, 512, 256).data, f = new Uint16Array(512 * 256 * 4), lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const sx = (Math.atan2(SOL.z, SOL.x) / (2 * Math.PI) + .5) * 512, sy = (.5 - Math.asin(SOL.y) / Math.PI) * 256;
    for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) { const a = (j * 512 + i) * 4, b = ((255 - j) * 512 + i) * 4, r = Math.hypot(i - sx, j - sy), k = (j < 128 ? 1.35 : 1) + 26 * Math.exp(-((r / 5) ** 2)) + 2.2 * Math.exp(-((r / 22) ** 2)); for (let n = 0; n < 3; n++) f[b + n] = THREE.DataUtils.toHalfFloat(lin(d[a + n]) * k); f[b + 3] = THREE.DataUtils.toHalfFloat(1); }
    const t = new THREE.DataTexture(f, 512, 256, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.LinearSRGBColorSpace; t.needsUpdate = true; return t;
}

function byggScen(R) {
  const scene = new THREE.Scene(), uT = { value: 0 }, uKvall = { value: 0 };
  const T = [[false], [true]].map(k => { const t = new THREE.CanvasTexture(himmelBild(...k)); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t; });
  scene.environment = miljo();
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: T[0] }, b: { value: T[1] }, uKvall },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // lite oskarp, som bakgrunden på ett foto
    fragmentShader: `uniform sampler2D a,b;uniform float uKvall;varying vec3 vP;
      vec3 h(sampler2D t,vec2 u){vec3 c=vec3(0.);for(int i=0;i<5;i++)for(int j=0;j<3;j++)c+=texture2D(t,u+vec2(float(i)-2.,float(j)-1.)*vec2(.00042,.0006)).rgb;return c/15.;}
      void main(){vec3 d=normalize(vP);vec2 u=vec2(atan(d.z,d.x)/6.28318+.5,asin(clamp(d.y,-1.,1.))/3.14159+.5);
      gl_FragColor=vec4(mix(h(a,u),h(b,u),uKvall),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  himmel.renderOrder = -10; scene.add(himmel);

  const sol = new THREE.DirectionalLight(BAT3D.linj(0xfff1dc), 3.1); sol.position.copy(SOL).multiplyScalar(9); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 18 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 3;
  const himmelsljus = new THREE.HemisphereLight(BAT3D.linj(0xdfeeff), BAT3D.linj(0x5d7f86), .35);
  scene.add(sol, sol.target, himmelsljus);

  // vattnet: speglar båten och stranden, och har samma vågor som i spelet
  const spegel = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 0 });
  const vatten = new THREE.Mesh(new THREE.PlaneGeometry(700, 700, 32, 32).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uT, uKvall, uSpegel: { value: spegel.texture }, uNorm: { value: vagKarta() }, uRes: { value: new THREE.Vector2(1, 1) }, uSol: { value: SOL }, uSkugga: { value: null }, uPlums: { value: new THREE.Vector4(0, 0, 9, 0) } },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vW;uniform float uT,uKvall;uniform sampler2D uSpegel,uNorm,uSkugga;uniform vec2 uRes;uniform vec3 uSol;uniform vec4 uPlums;
      vec3 nk(vec2 p){return texture2D(uNorm,p).xyz*2.-1.;}
      void main(){
       vec2 p=vW.xz;float dist=length(cameraPosition-vW);
       vec2 g=nk(p*.16+vec2(uT*.016,uT*.010)).xy*.5+nk(p*.06*vec2(1.,1.3)-vec2(uT*.008,-uT*.012)).xy*.6+nk(p*.47+vec2(-uT*.028,uT*.034)).xy*.30*smoothstep(26.,4.,dist)+nk(p*1.25+vec2(uT*.05,-uT*.043)).xy*.16*smoothstep(14.,3.,dist);
       g*=mix(.62,.12,smoothstep(8.,120.,dist));
       float r=length(p-uPlums.xy),q=r-uPlums.z*1.5;                                   // ringar när något landar i båten
       g+=(p-uPlums.xy)/max(r,.1)*sin(q*16.)*exp(-q*q*5.)*uPlums.w*.5;
       vec3 n=normalize(vec3(g.x,1.,g.y)),v=normalize(cameraPosition-vW);
       float fr=.022+.978*pow(1.-max(dot(n,v),0.),5.);
       vec2 su=gl_FragCoord.xy/uRes;su.y=1.-su.y;su+=n.xz*vec2(.05,-.09);
       vec3 sp=min(texture2D(uSpegel,su).rgb,vec3(1.1));
       float sk=texture2D(uSkugga,(p+vec2(0.)+n.xz*.25)/vec2(8.,8.)+.5).r;           // båtens skugga på vattnet
       vec3 djup=mix(vec3(.012,.115,.205),vec3(.006,.016,.034),uKvall),kropp=djup*(.75+.5*max(dot(n,uSol),0.)*(1.-sk*.75))*(1.-sk*.35);
       vec3 c=mix(kropp,sp,clamp(fr*1.35+.07,0.,.94));
       float s=max(dot(reflect(-v,n),uSol),0.);c+=vec3(1.,.95,.84)*(pow(s,900.)*5.+pow(s,90.)*.12)*(1.-uKvall)*(1.-sk);
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
  }));
  scene.add(vatten);
  const under = new THREE.Plane(new THREE.Vector3(0, 1, 0), .015), spegelKam = new THREE.PerspectiveCamera();
  let mal = new THREE.Vector3();
  return {
    scene, sol, vatten, himmelsljus, uT, uKvall,
    // båtens skugga på vattnet (konturen, suddig och flyttad bort från solen)
    skugga(K) {
      const c = duk(512, 512, x => {
        x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.filter = 'blur(9px)'; x.fillStyle = '#fff';
        for (const h of [0, .2, .4, .55]) { x.globalAlpha = .55; x.beginPath(); K.forEach((p, i) => { const a = (p.x / 100 - SOL.x / SOL.y * h) / 8 * 512 + 256, b = (p.z / 100 - SOL.z / SOL.y * h) / 8 * 512 + 256; i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.fill(); }
      });
      const t = new THREE.CanvasTexture(c); t.flipY = false; vatten.material.uniforms.uSkugga.value = t;
    },
    storlek(w, h) { vatten.material.uniforms.uRes.value.set(w, h); spegel.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); },
    kvall(k) {
      uKvall.value = k; scene.environmentIntensity = lerp(.62, .13, k); sol.intensity = lerp(3.1, .16, k); sol.color.setRGB(1, lerp(.93, .62, k), lerp(.84, .5, k));
      himmelsljus.intensity = lerp(.35, .28, k); himmelsljus.color.setRGB(lerp(.87, .5, k), lerp(.93, .55, k), 1);
    },
    rita(kamera, riktning) {                // först spegelbilden, sedan själva bilden
      spegelKam.projectionMatrix.copy(kamera.projectionMatrix); spegelKam.projectionMatrixInverse.copy(kamera.projectionMatrixInverse);
      spegelKam.position.set(kamera.position.x, -kamera.position.y, kamera.position.z);
      mal.copy(riktning); mal.y = -mal.y; spegelKam.lookAt(mal); spegelKam.updateMatrixWorld();
      const tm = R.toneMapping, sk = R.shadowMap.autoUpdate; R.toneMapping = THREE.NoToneMapping; R.clippingPlanes = [under]; vatten.visible = false;
      R.setRenderTarget(spegel); R.render(scene, spegelKam); R.setRenderTarget(null);
      R.toneMapping = tm; R.clippingPlanes = []; vatten.visible = true; R.shadowMap.autoUpdate = false;
      R.render(scene, kamera); R.shadowMap.autoUpdate = sk;
    },
  };
}

window.BATSCEN = { byggScen, miljo, SOL };
