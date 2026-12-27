// Stadyum, saha, ışık, taraftar, kale filesi ve hava durumu
import * as T from 'three';
import { GLTFLoader } from '../lib/GLTFLoader.js';

export const KALE = { en: 3.66, boy: 2.44, r: 0.06 };
export const sahne = new T.Scene();
export const zaman = { value: 0 };
export const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
export const kamera = new T.PerspectiveCamera(40, 1, 0.1, 600);

const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const doku = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

// ikili model dosyaları tek JSON içinde durur (base64)
let paketS; export const ikili = async ad => { const p = await (paketS ||= fetch('model/modeller.json').then(r => r.json())), s = atob(p[ad]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };

/* ---------- IŞIK ---------- */
const gunes = new T.DirectionalLight(0xffffff, 3);
gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 5, far: 90 });
gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.02;
gunes.target.position.set(0, 0, 6);
const dolgu = new T.DirectionalLight(0xffffff, 1), arka = new T.DirectionalLight(0xffffff, 1);
const gok = new T.HemisphereLight(0xffffff, 0x446633, 1);
sahne.add(gunes, gunes.target, dolgu, arka, gok);

const gokMat = new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false,
  uniforms: { ust: { value: new T.Color() }, alt: { value: new T.Color() }, bulut: { value: 0 }, zaman },
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 ust,alt;uniform float bulut,zaman;varying vec3 p;
  float h(vec2 a){return fract(sin(dot(a,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(alt,ust,pow(y,.55));
  vec2 q=d.xz/(d.y+.12)*1.6+zaman*.01;float b=n(q)*.5+n(q*2.1)*.3+n(q*4.3)*.2;
  c=mix(c,mix(vec3(1.),alt,.25)*(bulut>1.?.62:1.),smoothstep(.48,.8,b)*min(bulut,1.)*smoothstep(0.,.25,d.y));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
const gokKup = new T.Mesh(new T.SphereGeometry(400, 32, 16), gokMat);
sahne.add(gokKup);

/* ---------- SAHA ---------- */
const isik = { value: 1 }; // taraftar parlaklığı
const cim = tuval(512, 512);
{
  const g = cim.getContext('2d'); g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, l = 3 + Math.random() * 8, a = Math.random() * 6.3, v = 70 + Math.random() * 130 | 0;
    g.strokeStyle = `rgba(${v},${v},${v * .8 | 0},.45)`; g.lineWidth = .7 + Math.random();
    for (const ox of [0, x < 12 ? 512 : x > 500 ? -512 : 0]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }
}
const cimDoku = doku(cim, false); cimDoku.wrapS = cimDoku.wrapT = T.RepeatWrapping;
const islak = { value: 0 };
const cizgiKod = `
float kut(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float cizgi(vec2 w){float d=1e3;vec2 q=vec2(w.x,w.y-52.5);
 d=min(d,abs(kut(q,vec2(33.94,52.44))));d=min(d,max(abs(q.y),abs(w.x)-34.));d=min(d,abs(length(q)-9.15));d=min(d,length(q)-.06);
 vec2 k=vec2(w.x,52.5-abs(q.y));d=min(d,abs(kut(k-vec2(0.,4.),vec2(20.1,12.44))));d=min(d,abs(kut(k-vec2(0.,0.),vec2(9.1,5.44))));
 float a=abs(length(k-vec2(0.,11.))-9.15);if(k.y>16.5)d=min(d,a);d=min(d,length(k-vec2(0.,11.))-.05);
 return abs(q.x)>34.2||abs(q.y)>52.7?1e3:d;}
vec3 cimRenk(vec2 w){float s=smoothstep(-.03,.03,sin(w.y*3.14159/5.5));vec3 c=mix(vec3(.022,.105,.014),vec3(.036,.150,.020),s);
 float e=exp(-pow(length((w-vec2(0.,.4))*vec2(.35,.9)),2.))*.5+exp(-pow(length((w-vec2(0.,11.35))*vec2(1.5,1.1)),2.))*.45;return mix(c,vec3(.085,.085,.03),e);}`;
const sahaMat = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 });
sahaMat.onBeforeCompile = s => {
  s.uniforms.cimT = { value: cimDoku }; s.uniforms.islak = islak;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform sampler2D cimT;uniform float islak;' + cizgiKod)
    .replace('#include <color_fragment>', `float t1=texture2D(cimT,vW*.9).r,t2=texture2D(cimT,vW*.13+.3).r,t3=texture2D(cimT,vW*.021).r;
      vec3 c=cimRenk(vW)*(.35+t1*1.25)*(.8+t2*.4)*(.7+t3*.55);float d=cizgi(vW),aa=length(fwidth(vW))*.6+.004;
      c=mix(c,vec3(.82,.85,.8)*(.7+t1*.5),(1.-smoothstep(.055-aa*.5,.055+aa,d))*.92);diffuseColor.rgb=c*(1.-islak*.35);`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.5+texture2D(cimT,vW*.2).r*.4,islak);');
};
const saha = new T.Mesh(new T.PlaneGeometry(200, 240).rotateX(-Math.PI / 2), sahaMat);
saha.position.set(0, 0, 52.5); saha.receiveShadow = true; sahne.add(saha);

// penaltı noktası çevresinde gerçek çim yaprakları
const yaprakG = new T.InstancedBufferGeometry();
yaprakG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.006, 0, 0, .006, 0, 0, 0, .045, .008]), 3));
{
  const n = 26000, a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = (Math.random() - .5) * 9; a[i * 4 + 1] = 5.5 + Math.random() * 10.5; a[i * 4 + 2] = Math.random() * 6.28; a[i * 4 + 3] = .5 + Math.random() * .7; }
  yaprakG.setAttribute('yer', new T.InstancedBufferAttribute(a, 4)); yaprakG.instanceCount = n;
}
const yaprakMat = new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { zaman, isik: { value: 1 }, renk: { value: new T.Color(1, 1, 1) }, islak },
  vertexShader: `attribute vec4 yer;uniform float zaman;varying float vy;varying vec2 w;void main(){vy=position.y/.045;w=yer.xy;float c=cos(yer.z),s=sin(yer.z);vec3 p=position*yer.w*(1.-smoothstep(13.,21.,distance(cameraPosition.xz,yer.xy)))*smoothstep(0.,1.2,min(4.5-abs(yer.x),min(yer.y-5.5,16.-yer.y)));p.x*=1.3;
   p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);p.xz+=yer.xy+vy*vy*.006*vec2(sin(zaman*2.+yer.x*3.),cos(zaman*1.7+yer.y*2.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform float isik,islak;uniform vec3 renk;varying float vy;varying vec2 w;${cizgiKod}
   void main(){vec3 c=cimRenk(w)*(.55+vy*1.05);float d=cizgi(w);if(d<.05)c=mix(c,vec3(.8),.8);gl_FragColor=vec4((c+islak*vec3(.012,.018,.014))*isik*renk*(1.-islak*.2),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`
});
const yaprak = new T.Mesh(yaprakG, yaprakMat); yaprak.frustumCulled = false; sahne.add(yaprak);

/* ---------- STADYUM ---------- */
export const stad = new T.Group(); sahne.add(stad);
let projektor;
const GENIS = 1.13; // yan tribünler korner köşesini kapatmasın
export async function stadyumYukle() {
  const g = await new GLTFLoader().parseAsync(await ikili('stadyum.glb'), '');
  g.scene.traverse(o => {
    if (!o.isMesh) return;
    o.material.flatShading = true; o.material.side = T.DoubleSide;
    if (o.name === 'Floodlight_glass') { projektor = o.material = new T.MeshBasicMaterial({ color: 0xffffff }); }
    if (o.name === 'Weathered_pale_concrete') o.material.color.set(0x5a5f68);
  });
  g.scene.scale.x *= GENIS; stad.add(g.scene); stad.updateMatrixWorld(true);
  g.scene.traverse(o => { // modelin kendi kale destekleri bizim kaleyle çakışmasın
    if (o.name !== 'White_painted_tubular_steel') return; const p = o.geometry.attributes.position, x = o.geometry.index, v = new T.Vector3(), ic = i => { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); return Math.abs(v.x) < 4.6 && v.z < .6 && v.z > -3.4 && v.y < 3.2; }, y = [], n = x ? x.count : p.count;
    for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map(k => x ? x.getX(i + k) : i + k); if (!q.every(ic)) y.push(...q); } o.geometry.setIndex(y);
  });
}
// projektör parlamaları
const parlama = [];
{
  const c = tuval(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(235,245,255,.75)'); r.addColorStop(.4, 'rgba(190,215,255,.16)'); r.addColorStop(1, 'rgba(160,200,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const m = new T.SpriteMaterial({ map: doku(c), blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
  for (const x of [-31, 31]) for (let i = 0; i < 9; i++) { const s = new T.Sprite(m); s.position.set(x, 46.2, 2 + i * 12.6); s.scale.setScalar(9); parlama.push(s); stad.add(s); }
}

/* ---------- TARAFTAR ---------- */
export const tribun = { coskuA: { value: 0 }, coskuB: { value: 0 }, mars: { value: 0 }, renkA: { value: new T.Color() }, renkB: { value: new T.Color() }, renkA2: { value: new T.Color() }, renkB2: { value: new T.Color() }, flas: { value: 0 } };
let taraftar;
export async function taraftarYukle() {
  const b = new Int16Array(await ikili('koltuk.bin')), n = b.length / 3 | 0, tl = new T.TextureLoader();
  const [d, m] = await Promise.all(['model/taraftar.png', 'model/taraftar_m.png'].map(u => tl.loadAsync(u)));
  d.colorSpace = T.SRGBColorSpace; for (const t of [d, m]) { t.anisotropy = 4; t.generateMipmaps = true; }
  const p = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p[i * 4] = b[i * 3] / 100 * GENIS; p[i * 4 + 1] = b[i * 3 + 1] / 100; p[i * 4 + 2] = b[i * 3 + 2] / 100; p[i * 4 + 3] = Math.random(); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.57, 0, 0, .57, 0, 0, .57, 2.28, 0, -.57, 2.28, 0]), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('yer', new T.InstancedBufferAttribute(p, 4)); g.instanceCount = n;
  const mat = new T.ShaderMaterial({
    uniforms: { zaman, d: { value: d }, m: { value: m }, isik, ...tribun, sis: { value: new T.Color() }, sisK: { value: 0 } },
    vertexShader: `attribute vec4 yer;uniform float zaman,coskuA,coskuB,mars;uniform vec3 renkA,renkB,renkA2,renkB2;varying vec2 u;varying vec3 r;varying float fan,sd,gol,uz;
    float h(float a){return fract(sin(a*91.7)*4758.5);}
    void main(){float s=yer.w,h1=h(s+.13),h2=h(s+.37),h3=h(s+.71);sd=s;
     bool B=yer.x>26.&&yer.z<34.&&yer.z>-22.;float c=B?coskuB:coskuA;fan=h1<.78?1.:0.;r=B?(h2<.72?renkB:renkB2):(h2<.72?renkA:renkA2);
     float katil=step(h3*.75,c)*c;float vur=zaman*2.;float satir=0.;float zip=0.;
     if(katil>.05){satir=2.+step(.5,fract(zaman*(1.1+h2*.6)+h3));zip=abs(sin(zaman*(5.+h1*2.)+s*20.))*.28*katil;}
     else if(mars>.3&&!B){satir=step(.5,fract(vur*.5+h2*.12))*(h3<.6?1.:2.);zip=abs(sin(vur*3.14159+h2*.5))*.13*mars;}
     else satir=step(.93,h(floor(zaman*.4+s*9.)+s));
     float sut=floor(h2*11.99);u=vec2((sut+(h1>.5?uv.x:1.-uv.x))/12.,1.-(satir+1.-uv.y)/4.);
     vec3 w=vec3(yer.x,yer.y-.62+zip,yer.z);vec2 k=normalize(cameraPosition.xz-w.xz);float bo=.93+h3*.14;w+=vec3(k.y,0.,-k.x)*position.x*bo;w.y+=position.y*bo;
     w.x+=mars*(1.-katil)*(B?0.:1.)*sin(vur*1.5708)*.05*uv.y;gol=clamp(.62+yer.y/40.,.62,1.)*(.86+h1*.28);vec4 e=viewMatrix*vec4(w,1.);uz=-e.z;gl_Position=uz<5.?vec4(2.,2.,2.,1.):projectionMatrix*e;}`,
    fragmentShader: `uniform sampler2D d,m;uniform float isik,flas,zaman,sisK;uniform vec3 sis;varying vec2 u;varying vec3 r;varying float fan,sd,gol,uz;
    void main(){vec4 c=texture2D(d,u);if(c.a<.5)discard;float k=texture2D(m,u).r*fan;float l=dot(c.rgb,vec3(.4,.45,.15));c.rgb=mix(c.rgb,r*(.35+l*1.1),smoothstep(.3,.75,k));
     c.rgb*=isik*gol*(.55+.45*smoothstep(0.,.18,fract(u.y*4.)));
     float f=fract(sin(floor(zaman*9.)*3.1+sd*7919.)*43758.5);vec2 fq=(fract(u*vec2(12.,4.))-vec2(.5,.66))*vec2(1.,2.);if(f>1.-.003*flas)c.rgb+=vec3(5.)*smoothstep(.13,.02,length(fq));
     c.rgb=mix(c.rgb,sis,1.-exp(-uz*sisK));gl_FragColor=vec4(c.rgb,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`
  });
  taraftar = new T.Mesh(g, mat); taraftar.frustumCulled = false; taraftar.toplam = n; sahne.add(taraftar);
}

// dev bayraklar
const bayraklar = [];
{
  const g = new T.PlaneGeometry(3.4, 2.1, 14, 6).translate(1.7, 0, 0);
  for (let i = 0; i < 16; i++) {
    const m = new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { zaman, isik, a: { value: new T.Color() }, b: { value: new T.Color() }, f: { value: Math.random() * 9 }, tur: { value: i % 3 } },
      vertexShader: 'uniform float zaman,f;varying vec2 u;varying float s;void main(){u=uv;vec3 p=position;float w=sin(p.x*2.1-zaman*6.+f)*.26*uv.x;p.z+=w;p.y+=cos(p.x*1.7-zaman*5.+f)*.1*uv.x;s=.8+cos(p.x*2.1-zaman*6.+f)*.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform vec3 a,b;uniform float isik,tur;varying vec2 u;varying float s;void main(){float k=tur<.5?step(.5,u.y):tur<1.5?step(.5,fract(u.y*2.5)):step(length((u-.5)*vec2(1.6,1.)),.27);gl_FragColor=vec4(mix(a,b,k)*s*isik,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    const o = new T.Group(), k = new T.Mesh(g, m); k.position.y = 3.2; o.add(k, new T.Mesh(new T.CylinderGeometry(.025, .025, 4.4, 5).translate(0, 2.1, 0), new T.MeshStandardMaterial({ color: 0xcccccc })));
    const sira = i % 2; o.position.set(-24 + (i >> 1) * 6.4 + sira * 2.4, sira ? 7.5 : 2.6, sira ? -21.5 : -12.4); o.userData.f = Math.random() * 6; o.b = i >= 13; bayraklar.push(o); sahne.add(o);
  }
}

/* ---------- LED PANOLAR ---------- */
const led = tuval(2048, 64), ledD = doku(led); ledD.wrapS = T.RepeatWrapping;
const ledM = new T.MeshBasicMaterial({ map: ledD, toneMapped: false, color: 0xd8d8d8 });
for (const [x, z, w, r] of [[0, -3.86, 48, 0], [-38.34, 41, 42, Math.PI / 2], [38.34, 41, 42, -Math.PI / 2]]) {
  const g = new T.PlaneGeometry(w, 1.2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * w / 38.4);
  const p = new T.Mesh(g, ledM); p.position.set(x, .81, z); p.rotation.y = r; sahne.add(p);
}
export function ledYaz(parcalar) {
  const g = led.getContext('2d'); let x = 0, i = 0; g.textBaseline = 'middle'; g.font = '800 44px "Saira Condensed",sans-serif';
  while (x < 2048) { const [t, a, b] = parcalar[i++ % parcalar.length], w = Math.max(120, g.measureText(t).width + 70); g.fillStyle = a; g.fillRect(x, 0, w + 1, 64); g.fillStyle = b; g.fillText(t, x + 35, 35); x += w; }
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 64; y += 3) g.fillRect(0, y, 2048, 1); ledD.needsUpdate = true;
}

/* ---------- KALE VE FİLE ---------- */
const kale = new T.Group(); sahne.add(kale); const DERIN = 2.05;
{
  const m = new T.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: .3, clearcoat: .6 }), { en, boy, r } = KALE;
  const boru = (a, b, q = r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = new T.Mesh(new T.CylinderGeometry(q, q, A.distanceTo(B), 18), m); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); o.castShadow = true; kale.add(o); };
  const e = en + r, y = boy + r; boru([-e, 0, 0], [-e, y + r, 0]); boru([e, 0, 0], [e, y + r, 0]); boru([-e, y, 0], [e, y, 0]);
  const D = DERIN; for (const s of [-1, 1]) { boru([s * e, 0, -D], [s * e, .02, 0], .03); boru([s * e, 0, -D], [s * e, y + .03, -D], .034); boru([s * e, y, 0], [s * e, y, -D], .012); } boru([-e, 0, -D], [e, 0, -D], .03); // kutu kale: arka direkler ve taban
}
const fileC = tuval(64, 64); { const g = fileC.getContext('2d'); g.clearRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 5.5; g.strokeRect(0, 0, 64, 64); }
const fileD = doku(fileC); fileD.wrapS = fileD.wrapT = T.RepeatWrapping;
export const fileMat = new T.MeshStandardMaterial({ map: fileD, transparent: true, side: T.DoubleSide, depthWrite: false, roughness: .9, alphaTest: .02, color: 0xffffff });
class Kumas {
  constructor(nu, nv, yer, sabit, uo, vo) {
    this.nu = nu; this.nv = nv; const n = nu * nv; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.r = new Float32Array(n * 3); this.s = new Uint8Array(n);
    const uv = new Float32Array(n * 2), ix = [];
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const i = v * nu + u, q = yer(u / (nu - 1), v / (nv - 1)); this.p.set(q, i * 3); this.o.set(q, i * 3); this.r.set(q, i * 3); this.s[i] = sabit(u, v) ? 1 : 0; uv[i * 2] = u / (nu - 1) * uo; uv[i * 2 + 1] = v / (nv - 1) * vo; if (u < nu - 1 && v < nv - 1) ix.push(i, i + 1, i + nu, i + 1, i + nu + 1, i + nu); }
    this.b = []; const ekle = (a, b) => { const l = Math.hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2]); this.b.push([a, b, l * 1.03]); };
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const i = v * nu + u; if (u < nu - 1) ekle(i, i + 1); if (v < nv - 1) ekle(i, i + nu); }
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.Mesh(g, fileMat); m.frustumCulled = false; m.renderOrder = 3; kale.add(m); this.uyku = 1;
  }
  adim(dt, top) {
    const { p, o, r, s } = this; let en = 0; const R = .21;
    if (top && top.z < .3) this.uyku = 0; if (this.uyku > 90) return;
    for (let i = 0; i < s.length; i++) {
      if (s[i]) continue; const k = i * 3;
      for (let c = 0; c < 3; c++) { const v = (p[k + c] - o[k + c]) * .982; o[k + c] = p[k + c]; p[k + c] += v + (r[k + c] - p[k + c]) * 17 * dt * dt + (c === 1 ? -3 * dt * dt : 0); en += Math.abs(v); }
      if (top) { const x = p[k] - top.x, y = p[k + 1] - top.y, z = p[k + 2] - top.z, d = Math.hypot(x, y, z); if (d < R && d > 1e-4) { const q = (R - d) / d; p[k] += x * q; p[k + 1] += y * q; p[k + 2] += z * q; } }
    }
    for (let t = 0; t < 4; t++) for (const [a, b, l] of this.b) { const A = a * 3, B = b * 3; let x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2]; const d = Math.hypot(x, y, z) || 1e-5; if (d < l) continue; const q = (d - l) / d, wa = s[a] ? 0 : s[b] ? 1 : .5, wb = s[b] ? 0 : s[a] ? 1 : .5; x *= q; y *= q; z *= q; p[A] += x * wa; p[A + 1] += y * wa; p[A + 2] += z * wa; p[B] -= x * wb; p[B + 1] -= y * wb; p[B + 2] -= z * wb; }
    this.uyku = en < .025 ? this.uyku + 1 : 0; this.g.attributes.position.needsUpdate = true; if ((this.kr = !this.kr)) this.g.computeVertexNormals();
  }
}
const E = KALE.en + .05, Y = KALE.boy + .06, SARK = .34, topla = DERIN + Y;
const sarkma = (x, z) => SARK * Math.max(0, 1 - (x / E) ** 2) * Math.sin(Math.PI * Math.min(1, Math.max(0, -z / DERIN)) * .92); // üst ağ ortada sarkar
const kumas = [new Kumas(38, 22, (u, v) => { const x = -E + 2 * E * u, a = v * topla; if (a < DERIN) return [x, Y - sarkma(x, -a), -a]; const k = (a - DERIN) / Y, e = sarkma(x, -DERIN) * (1 - k); return [x, Y * (1 - k) - e + .01, -DERIN - .05 * Math.sin(Math.PI * k) * (1 - (x / E) ** 2)]; }, (u, v) => v === 0 || v === 21 || u === 0 || u === 37, 62, 38)];
for (const s of [-1, 1]) kumas.push(new Kumas(10, 13, (u, v) => [s * E, Y * (1 - v) + .005, -DERIN * u], (u, v) => u === 0 || v === 0 || v === 12 || u === 9, 17, 21));
// top ağa girince: vuruş noktasından yayılan dalga bütün fileyi sallar
export const fileDalga = (p, v) => { const h = v.length() || 1, g = Math.min(1.15, h / 22); for (const k of kumas) { k.uyku = 0; for (let i = 0; i < k.s.length; i++) if (!k.s[i]) { const j = i * 3, m = (k.p[j] - p.x) ** 2 + (k.p[j + 1] - p.y) ** 2 + (k.p[j + 2] - p.z) ** 2, w = (Math.exp(-m / .5) * .12 + Math.exp(-m / 5) * .045) * g; k.o[j] -= v.x / h * w; k.o[j + 1] -= v.y / h * w * .6 - w * .1; k.o[j + 2] -= v.z / h * w; } } };
export const fileSars = g => { for (const k of kumas) { k.uyku = 0; for (let i = 0; i < k.s.length; i++) if (!k.s[i]) { const f = Math.min(1, g) * .05; k.o[i * 3] += (Math.random() - .5) * f; k.o[i * 3 + 1] += (Math.random() - .5) * f; k.o[i * 3 + 2] += (Math.random() - .3) * f; } } };
export const fileAdim = (dt, top) => { for (const k of kumas) k.adim(dt, top); };
export const fileSinir = () => DERIN;
export const tavanSinir = (x, z) => KALE.boy - sarkma(x, z) * .85;

/* ---------- YAĞMUR ---------- */
const yagG = new T.InstancedBufferGeometry(); yagG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.006, 0, 0, .006, 0, 0, 0, .55, 0]), 3));
{ const n = 5000, a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); yagG.setAttribute('yer', new T.InstancedBufferAttribute(a, 3)); yagG.instanceCount = n; }
const yagmur = new T.Mesh(yagG, new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { zaman },
  vertexShader: 'attribute vec3 yer;uniform float zaman;varying float a;void main(){vec3 b=vec3(26.,15.,26.);vec3 w=yer*b;w.y-=zaman*(15.+yer.x*4.);w.x+=zaman*1.2;w=mod(w-cameraPosition+b*.5,b)-b*.5+cameraPosition;vec2 k=normalize(cameraPosition.xz-w.xz);w+=vec3(k.y,0.,-k.x)*position.x;w.y+=position.y;w.x-=position.y*.08;a=w.y<0.?0.:1.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.8,.87,.95,.24*a);}'
})); yagmur.frustumCulled = false; yagmur.renderOrder = 5; yagmur.visible = false; sahne.add(yagmur);

/* ---------- KONFETİ ---------- */
const kon = new T.InstancedMesh(new T.PlaneGeometry(.07, .11), new T.MeshBasicMaterial({ side: T.DoubleSide }), 700); kon.frustumCulled = false; kon.visible = false; sahne.add(kon);
const konV = []; const konO = new T.Object3D();
export function konfeti(renkler, yer = [0, 0, 6], n = 700) {
  konV.length = 0; kon.count = n; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; konV.push({ p: [yer[0] + s * 5, .3, yer[2]], v: [-s * (1 + Math.random() * 6), 7 + Math.random() * 8, (Math.random() - .5) * 7], r: Math.random() * 6, w: 3 + Math.random() * 8 }); kon.setColorAt(i, new T.Color(renkler[i % renkler.length])); }
  kon.instanceColor.needsUpdate = true; kon.visible = true; kon.omur = 9;
}
function konAdim(dt) {
  if (!kon.visible) return; if ((kon.omur -= dt) < 0) { kon.visible = false; return; }
  konV.forEach((k, i) => { const f = Math.exp(-1.7 * dt); k.v[0] *= f; k.v[2] *= f; k.v[1] = Math.max(-1.5, k.v[1] * f - 6 * dt); for (let c = 0; c < 3; c++) k.p[c] += k.v[c] * dt; k.p[1] = Math.max(.02, k.p[1]); if (k.p[1] > .03) k.r += k.w * dt; konO.position.set(...k.p); konO.rotation.set(k.r, k.r * .7, k.p[1] > .03 ? 0 : k.r); konO.updateMatrix(); kon.setMatrixAt(i, konO.matrix); }); kon.instanceMatrix.needsUpdate = true;
}

/* ---------- ÇİM PARÇALARI ---------- */
const TOZ = 160, tz = new T.InstancedMesh(new T.PlaneGeometry(.018, .05), new T.MeshBasicMaterial({ side: T.DoubleSide }), TOZ), tzV = Array.from({ length: TOZ }, () => ({ o: 0, p: [0, -1, 0], v: [0, 0, 0], r: 0 })); tz.frustumCulled = false; sahne.add(tz); let tzI = 0;
for (let i = 0; i < TOZ; i++) tz.setColorAt(i, new T.Color(i % 4 ? 0x2f7a22 : 0x4a3a1c));
export function cimSac(x, z, n = 18, vx = 0, vz = 0, g = 1) { for (let i = 0; i < n; i++) { const k = tzV[tzI = (tzI + 1) % TOZ]; k.o = .5 + Math.random() * .6; k.p = [x + (Math.random() - .5) * .25, .03, z + (Math.random() - .5) * .25]; k.v = [vx * Math.random() + (Math.random() - .5) * 1.6 * g, (.8 + Math.random() * 2.1) * g, vz * Math.random() + (Math.random() - .5) * 1.6 * g]; k.r = Math.random() * 6; } }
function tozAdim(dt) { tzV.forEach((k, i) => { if (k.o > 0) { k.o -= dt; k.v[1] -= 9.8 * dt; for (let c = 0; c < 3; c++) k.p[c] += k.v[c] * dt; if (k.p[1] < .02) { k.p[1] = .02; k.v = [0, 0, 0]; } k.r += dt * 9; } konO.position.set(...k.p); konO.rotation.set(k.r, k.r * .6, 0); konO.scale.setScalar(k.o > 0 ? 1 : 0); konO.updateMatrix(); tz.setMatrixAt(i, konO.matrix); }); konO.scale.setScalar(1); tz.instanceMatrix.needsUpdate = true; }

/* ---------- HAVA VE KALİTE ---------- */
export let hava = 'gece';
export function havaAyarla(h) {
  hava = h; const gece = h === 'gece', yag = h === 'yagmur';
  gunes.position.set(...(gece ? [-16, 34, 26] : yag ? [6, 40, 16] : [-22, 30, 34])).add(gunes.target.position);
  gunes.color.set(gece ? 0xf2f6ff : yag ? 0xdfe8f2 : 0xfff0d8); gunes.intensity = gece ? 2.7 : yag ? 1.9 : 3.6;
  dolgu.position.set(24, 26, 30); dolgu.color.set(gece ? 0xeaf1ff : 0xcfe2ff); dolgu.intensity = gece ? 1.3 : yag ? .7 : .5;
  arka.position.set(4, 26, -34); arka.color.set(0xffffff); arka.intensity = gece ? 1.7 : yag ? .8 : .7;
  gok.color.set(gece ? 0x9fb4d8 : yag ? 0xb9c6d3 : 0xcfe4ff); gok.groundColor.set(gece ? 0x2a4427 : 0x4f6b3b); gok.intensity = gece ? .9 : yag ? 1.5 : 1.6;
  gokMat.uniforms.ust.value.set(gece ? 0x030711 : yag ? 0x59646f : 0x2f78c8); gokMat.uniforms.alt.value.set(gece ? 0x16233c : yag ? 0x9aa5ad : 0xbfdcf0); gokMat.uniforms.bulut.value = gece ? .12 : yag ? 1.2 : .8;
  isik.value = gece ? .8 : yag ? .72 : 1.15; yaprakMat.uniforms.isik.value = gece ? 1.75 : yag ? 1.5 : 2.2; yaprakMat.uniforms.renk.value.set(gece ? 0xf0f5ff : 0xfff8e8); islak.value = yag ? 1 : 0;
  parlama.forEach(s => { s.visible = gece || yag; s.scale.setScalar(gece ? 10 : 6); }); if (projektor) projektor.color.set(h === 'gunduz' ? 0x99a0a8 : 0xffffff);
  const sis = new T.Color(gece ? 0x1b2536 : yag ? 0x8d989f : 0xc4d9e8), k = gece ? .0012 : yag ? .0062 : .0009; sahne.fog = new T.FogExp2(sis, k * 1.2); if (taraftar) { taraftar.material.uniforms.sis.value.copy(sis); taraftar.material.uniforms.sisK.value = k; }
  yagmur.visible = yag; renderer.toneMappingExposure = gece ? 1.02 : .95;
}
export let kalite = 2, oran = 1;
export function kaliteAyarla(k) { kalite = k; yaprakG.instanceCount = [0, 11000, 26000][k]; if (taraftar) taraftar.geometry.instanceCount = taraftar.toplam * [.45, .75, 1][k] | 0; const s = [1024, 1024, 2048][k]; if (gunes.shadow.mapSize.x !== s) { gunes.shadow.mapSize.set(s, s); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } boyut(); }
export function boyut() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, [1, 1.5, 2][kalite]) * oran); renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
export function takimRenk(a, b) {
  const y = (u, v, t) => { u.value.set(t.forma.ana); v.value.set(t.forma.ikinci); }; y(tribun.renkA, tribun.renkA2, a); y(tribun.renkB, tribun.renkB2, b);
  bayraklar.forEach(o => { const t = o.b ? b : a, m = o.children[0].material.uniforms; m.a.value.set(t.forma.ana); m.b.value.set(t.forma.ikinci); });
}
let fs = 0, fn = 0;
export function sahneAdim(dt) {
  zaman.value += dt; ledD.offset.x += dt * .022; for (const o of bayraklar) o.rotation.z = Math.sin(zaman.value * 1.5 + o.userData.f) * (.12 + tribun.coskuA.value * .3);
  konAdim(dt); tozAdim(dt); fs += dt; if (++fn === 90) { const f = fn / fs; if (f < 38 && oran > .6) { oran = Math.max(.6, oran - .15); boyut(); } fs = fn = 0; }
}
