// Büyük stadyum: model, projektörler, dev bayraklar ve LED panolar
import * as T from 'three';
import { GLTFLoader } from '../../lib/GLTFLoader.js';
import { scene, shared, canvasTex } from '../core/Engine.js';
import { binary } from '../core/AssetManager.js';

export const stad = new T.Group(); scene.add(stad);
export let projektor;
export const GENIS = 1.13; // yan tribünler korner köşesini kapatmasın
export async function stadyumYukle() {
  const g = await new GLTFLoader().parseAsync(await binary('stadyum.glb'), '');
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
export const parlama = [];
{
  const par = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(235,245,255,.75)'); r.addColorStop(.4, 'rgba(190,215,255,.16)'); r.addColorStop(1, 'rgba(160,200,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); const m = new T.SpriteMaterial({ map: par, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
  for (const x of [-31, 31]) for (let i = 0; i < 9; i++) { const s = new T.Sprite(m); s.position.set(x, 46.2, 2 + i * 12.6); s.scale.setScalar(9); parlama.push(s); stad.add(s); }
}

// dev bayraklar
const bayraklar = [];
{
  const g = new T.PlaneGeometry(3.4, 2.1, 14, 6).translate(1.7, 0, 0);
  for (let i = 0; i < 16; i++) {
    const m = new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { zaman: shared.time, isik: shared.light, a: { value: new T.Color() }, b: { value: new T.Color() }, f: { value: Math.random() * 9 }, tur: { value: i % 3 } },
      vertexShader: 'uniform float zaman,f;varying vec2 u;varying float s;void main(){u=uv;vec3 p=position;float w=sin(p.x*2.1-zaman*6.+f)*.26*uv.x;p.z+=w;p.y+=cos(p.x*1.7-zaman*5.+f)*.1*uv.x;s=.8+cos(p.x*2.1-zaman*6.+f)*.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform vec3 a,b;uniform float isik,tur;varying vec2 u;varying float s;void main(){float k=tur<.5?step(.5,u.y):tur<1.5?step(.5,fract(u.y*2.5)):step(length((u-.5)*vec2(1.6,1.)),.27);gl_FragColor=vec4(mix(a,b,k)*s*isik,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    const o = new T.Group(), k = new T.Mesh(g, m); k.position.y = 3.2; o.add(k, new T.Mesh(new T.CylinderGeometry(.025, .025, 4.4, 5).translate(0, 2.1, 0), new T.MeshStandardMaterial({ color: 0xcccccc })));
    const sira = i % 2; o.position.set(-24 + (i >> 1) * 6.4 + sira * 2.4, sira ? 7.5 : 2.6, sira ? -21.5 : -12.4); o.userData.f = Math.random() * 6; o.b = i >= 13; bayraklar.push(o); stad.add(o);
  }
}


const ledD = canvasTex(2048, 64), led = ledD.image; ledD.wrapS = T.RepeatWrapping;
const ledM = new T.MeshBasicMaterial({ map: ledD, toneMapped: false, color: 0xd8d8d8 });
for (const [x, z, w, r] of [[0, -3.86, 48, 0], [-38.34, 41, 42, Math.PI / 2], [38.34, 41, 42, -Math.PI / 2]]) {
  const g = new T.PlaneGeometry(w, 1.2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * w / 38.4);
  const p = new T.Mesh(g, ledM); p.position.set(x, .81, z); p.rotation.y = r; stad.add(p);
}
export function ledYaz(parcalar) {
  const g = led.getContext('2d'); let x = 0, i = 0; g.textBaseline = 'middle'; g.font = '800 44px "Saira Condensed",sans-serif';
  while (x < 2048) { const [t, a, b] = parcalar[i++ % parcalar.length], w = Math.max(120, g.measureText(t).width + 70); g.fillStyle = a; g.fillRect(x, 0, w + 1, 64); g.fillStyle = b; g.fillText(t, x + 35, 35); x += w; }
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 64; y += 3) g.fillRect(0, y, 2048, 1); ledD.needsUpdate = true;
}


export const flagColors = (a, b) => bayraklar.forEach(o => { const t = o.b ? b : a, m = o.children[0].material.uniforms; m.a.value.set(t.kit.a); m.b.value.set(t.kit.b); });
export function stadiumStep(dt, cosku) { ledD.offset.x += dt * .022; for (const o of bayraklar) o.rotation.z = Math.sin(shared.time.value * 1.5 + o.userData.f) * (.12 + cosku * .3); }
