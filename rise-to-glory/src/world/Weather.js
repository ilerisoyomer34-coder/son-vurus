// Gök, yağmur ve hava koşulları; top fiziği ıslaklık ve rüzgârı buradan alır
import * as T from 'three';
import { scene, shared, renderer } from '../core/Engine.js';
import { gunes, dolgu, arka, gok, isikYon } from './Lighting.js';
import { yaprakMat } from './Pitch.js';
import { parlama, projektor } from './Stadium.js';
import { taraftar } from './Crowd.js';
const gokMat = new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false,
  uniforms: { ust: { value: new T.Color() }, alt: { value: new T.Color() }, bulut: { value: 0 }, zaman: shared.time },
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
scene.add(gokKup);


const yagG = new T.InstancedBufferGeometry(); yagG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.006, 0, 0, .006, 0, 0, 0, .55, 0]), 3));
{ const n = 5000, a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); yagG.setAttribute('yer', new T.InstancedBufferAttribute(a, 3)); yagG.instanceCount = n; }
const yagmur = new T.Mesh(yagG, new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { zaman: shared.time },
  vertexShader: 'attribute vec3 yer;uniform float zaman;varying float a;void main(){vec3 b=vec3(26.,15.,26.);vec3 w=yer*b;w.y-=zaman*(15.+yer.x*4.);w.x+=zaman*1.2;w=mod(w-cameraPosition+b*.5,b)-b*.5+cameraPosition;vec2 k=normalize(cameraPosition.xz-w.xz);w+=vec3(k.y,0.,-k.x)*position.x;w.y+=position.y;w.x-=position.y*.08;a=w.y<0.?0.:1.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.8,.87,.95,.24*a);}'
})); yagmur.frustumCulled = false; yagmur.renderOrder = 5; yagmur.visible = false; scene.add(yagmur);


const HAVA = { // konum, renk, güç | dolgu | arka | gök | gökyüzü | taraftar ışığı, çim, sis, pozlama
  day: { g: [-22, 30, 34, 0xfff0d8, 3.6], d: [0xcfe2ff, .5], a: .7, s: [0xcfe4ff, 0x4f6b3b, 1.6], k: [0x2f78c8, 0xbfdcf0, .8], i: 1.15, y: [2.2, 0xfff8e8], f: [0xc4d9e8, .0009], p: .95 },
  sunset: { g: [-34, 15, 30, 0xffb070, 3.9], d: [0x8fa8ff, .7], a: 1.1, s: [0xd9a48f, 0x4a5a34, 1.15], k: [0x27406f, 0xf2a06a, .7], i: 1, y: [1.9, 0xffe2c0], f: [0xd99a78, .0013], p: 1, lamba: 1 },
  night: { g: [-16, 34, 26, 0xf2f6ff, 2.7], d: [0xeaf1ff, 1.3], a: 1.7, s: [0x9fb4d8, 0x2a4427, .9], k: [0x030711, 0x16233c, .12], i: .8, y: [1.75, 0xf0f5ff], f: [0x1b2536, .0012], p: 1.02, lamba: 1 },
  rain: { g: [6, 40, 16, 0xdfe8f2, 1.9], d: [0xcfe2ff, .7], a: .8, s: [0xb9c6d3, 0x4f6b3b, 1.5], k: [0x59646f, 0x9aa5ad, 1.2], i: .72, y: [1.5, 0xfff8e8], f: [0x8d989f, .0062], p: .95, lamba: 1, islak: 1 }
};
export const weather = { ad: 'night', islak: false, ruzgar: new T.Vector3() };
export function setWeather(ad, ruzgar = [0, 0]) {
  const h = HAVA[ad] || HAVA.day; weather.ad = ad; weather.islak = !!h.islak; weather.ruzgar.set(ruzgar[0], 0, ruzgar[1]); isikYon.set(h.g[0], h.g[1], h.g[2]); gunes.position.copy(gunes.target.position).add(isikYon); gunes.color.set(h.g[3]); gunes.intensity = h.g[4]; dolgu.position.set(24, 26, 30); dolgu.color.set(h.d[0]); dolgu.intensity = h.d[1]; arka.position.set(4, 26, -34); arka.intensity = h.a; gok.color.set(h.s[0]); gok.groundColor.set(h.s[1]); gok.intensity = h.s[2];
  const u = gokMat.uniforms; u.ust.value.set(h.k[0]); u.alt.value.set(h.k[1]); u.bulut.value = h.k[2]; shared.light.value = h.i; yaprakMat.uniforms.isik.value = h.y[0]; yaprakMat.uniforms.renk.value.set(h.y[1]); shared.wet.value = h.islak ? 1 : 0; parlama.forEach(s => { s.visible = !!h.lamba; s.scale.setScalar(ad === 'night' ? 10 : 6); }); projektor?.color.set(h.lamba ? 0xffffff : 0x99a0a8);
  const sis = new T.Color(h.f[0]); scene.fog = new T.FogExp2(sis, h.f[1] * 1.2); if (taraftar) { taraftar.material.uniforms.sis.value.copy(sis); taraftar.material.uniforms.sisK.value = h.f[1]; } yagmur.visible = !!h.islak; renderer.toneMappingExposure = h.p;
}
