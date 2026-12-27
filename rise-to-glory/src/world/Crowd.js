// Tribün: on binlerce seyirci tek çizim çağrısıyla (instanced billboard)
import * as T from 'three';
import { scene, shared, quality } from '../core/Engine.js';
import { binary } from '../core/AssetManager.js';
import { GENIS } from './Stadium.js';

export const tribun = { coskuA: { value: 0 }, coskuB: { value: 0 }, mars: { value: 0 }, renkA: { value: new T.Color() }, renkB: { value: new T.Color() }, renkA2: { value: new T.Color() }, renkB2: { value: new T.Color() }, flas: { value: 0 } };
export let taraftar;
export async function taraftarYukle() {
  const b = new Int16Array(await binary('koltuk.bin')), n = b.length / 3 | 0, tl = new T.TextureLoader();
  const [d, m] = await Promise.all(['assets/models/taraftar.png', 'assets/models/taraftar_m.png'].map(u => tl.loadAsync(u)));
  d.colorSpace = T.SRGBColorSpace; for (const t of [d, m]) { t.anisotropy = 4; t.generateMipmaps = true; }
  const p = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p[i * 4] = b[i * 3] / 100 * GENIS; p[i * 4 + 1] = b[i * 3 + 1] / 100; p[i * 4 + 2] = b[i * 3 + 2] / 100; p[i * 4 + 3] = Math.random(); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.57, 0, 0, .57, 0, 0, .57, 2.28, 0, -.57, 2.28, 0]), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('yer', new T.InstancedBufferAttribute(p, 4)); g.instanceCount = n;
  const mat = new T.ShaderMaterial({
    uniforms: { zaman: shared.time, d: { value: d }, m: { value: m }, isik: shared.light, ...tribun, sis: { value: new T.Color() }, sisK: { value: 0 } },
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
  taraftar = new T.Mesh(g, mat); taraftar.frustumCulled = false; taraftar.toplam = n; scene.add(taraftar);
}

quality.listeners.push(k => { if (taraftar) taraftar.geometry.instanceCount = taraftar.toplam * [.45, .75, 1][k] | 0; });
export const crowdColors = (a, b) => { tribun.renkA.value.set(a.kit.a); tribun.renkA2.value.set(a.kit.b); tribun.renkB.value.set(b.kit.a); tribun.renkB2.value.set(b.kit.b); };
