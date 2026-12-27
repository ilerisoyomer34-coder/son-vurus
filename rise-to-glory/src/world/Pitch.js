// Çim, çizgiler ve kameraya yakın gerçek çim yaprakları (GPU instancing)
import * as T from 'three';
import { scene, shared, canvasTex, quality } from '../core/Engine.js';

const cimDoku = canvasTex(512, 512, g => {
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, l = 3 + Math.random() * 8, a = Math.random() * 6.3, v = 70 + Math.random() * 130 | 0;
    g.strokeStyle = `rgba(${v},${v},${v * .8 | 0},.45)`; g.lineWidth = .7 + Math.random();
    for (const ox of [0, x < 12 ? 512 : x > 500 ? -512 : 0]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }
}, false);
cimDoku.wrapS = cimDoku.wrapT = T.RepeatWrapping;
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
  s.uniforms.cimT = { value: cimDoku }; s.uniforms.islak = shared.wet;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform sampler2D cimT;uniform float islak;' + cizgiKod)
    .replace('#include <color_fragment>', `float t1=texture2D(cimT,vW*.9).r,t2=texture2D(cimT,vW*.13+.3).r,t3=texture2D(cimT,vW*.021).r;
      vec3 c=cimRenk(vW)*(.35+t1*1.25)*(.8+t2*.4)*(.7+t3*.55);float d=cizgi(vW),aa=length(fwidth(vW))*.6+.004;
      c=mix(c,vec3(.82,.85,.8)*(.7+t1*.5),(1.-smoothstep(.055-aa*.5,.055+aa,d))*.92);diffuseColor.rgb=c*(1.-islak*.35);`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.5+texture2D(cimT,vW*.2).r*.4,islak);');
};
const saha = new T.Mesh(new T.PlaneGeometry(200, 240).rotateX(-Math.PI / 2), sahaMat);
saha.position.set(0, 0, 52.5); saha.receiveShadow = true; scene.add(saha);

// penaltı noktası çevresinde gerçek çim yaprakları
const yaprakG = new T.InstancedBufferGeometry();
yaprakG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.006, 0, 0, .006, 0, 0, 0, .045, .008]), 3));
{
  const n = 26000, a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a[i * 4] = (Math.random() - .5) * 11; a[i * 4 + 1] = (Math.random() - .5) * 11; a[i * 4 + 2] = Math.random() * 6.28; a[i * 4 + 3] = .5 + Math.random() * .7; }
  yaprakG.setAttribute('yer', new T.InstancedBufferAttribute(a, 4)); yaprakG.instanceCount = n;
}
export const yaprakMat = new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { zaman: shared.time, orta: { value: new T.Vector2(0, 11) }, isik: { value: 1 }, renk: { value: new T.Color(1, 1, 1) }, islak: shared.wet },
  vertexShader: `attribute vec4 yer;uniform vec2 orta;uniform float zaman;varying float vy;varying vec2 w;void main(){vy=position.y/.045;w=orta+mod(yer.xy-orta+5.5,11.)-5.5;float c=cos(yer.z),s=sin(yer.z);vec3 p=position*yer.w*(1.-smoothstep(13.,21.,distance(cameraPosition.xz,w)))*smoothstep(0.,1.6,5.5-max(abs(w.x-orta.x),abs(w.y-orta.y)));p.x*=1.3;
   p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);p.xz+=w+vy*vy*.006*vec2(sin(zaman*2.+yer.x*3.),cos(zaman*1.7+yer.y*2.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform float isik,islak;uniform vec3 renk;varying float vy;varying vec2 w;${cizgiKod}
   void main(){vec3 c=cimRenk(w)*(.55+vy*1.05);float d=cizgi(w);if(d<.05)c=mix(c,vec3(.8),.8);gl_FragColor=vec4((c+islak*vec3(.012,.018,.014))*isik*renk*(1.-islak*.2),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`
});
const yaprak = new T.Mesh(yaprakG, yaprakMat); yaprak.frustumCulled = false; scene.add(yaprak);

quality.listeners.push(k => yaprakG.instanceCount = [0, 11000, 26000][k]);
export const grassFocus = (x, z) => yaprakMat.uniforms.orta.value.set(x, z); // yapraklar kameranın baktığı topla birlikte gelir
