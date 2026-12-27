// Topun görünümü: panel deseni gölgelendiricide; çarpınca yüzey yönünde yassılır
import * as T from 'three';
import { scene } from '../core/Engine.js';
import { json } from '../core/AssetManager.js';
import { R } from '../physics/BallPhysics.js';
const V = T.Vector3, TOPR = { a: { value: new T.Vector3(.04, .3, .95) }, b: { value: new T.Vector3(.02, .03, .07) } }; export let mesh;
export async function loadBall() {
  const d = await json('assets/models/top.json'), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d.v, 3)); g.setIndex(d.i); g.computeVertexNormals();
  const m = new T.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35, clearcoatRoughness: .4 }); const G = (1 + 5 ** .5) / 2, P = []; for (const s of [1, -1]) for (const t of [1, -1]) for (let k = 0; k < 3; k++) { const a = [0, s, t * G], v = new V(a[(3 - k) % 3], a[(4 - k) % 3], a[(5 - k) % 3]).normalize(); P.push(`vec3(${v.toArray().map(x => x.toFixed(5))})`); }
  m.onBeforeCompile = s => { s.uniforms.tR1 = TOPR.a; s.uniforms.tR2 = TOPR.b; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 tR1,tR2;const vec3 PT[12]=vec3[12](' + P.join() + ');').replace('#include <color_fragment>', `vec3 q=normalize(vO);float b=0.;vec3 pn=PT[0];for(int i=0;i<12;i++){float x=dot(q,PT[i]);if(x>b){b=x;pn=PT[i];}}float a=acos(min(b,1.));float r=length(vO);float dik=smoothstep(.965,.985,r);vec3 cc=vec3(.93);cc=mix(tR2,cc,smoothstep(.335,.345,a));cc=mix(cc,tR1,(1.-smoothstep(.012,.02,abs(a-.43))));diffuseColor.rgb=cc*mix(.35,1.,dik);`); };
  mesh = new T.Mesh(g, m); mesh.matrixAutoUpdate = false; mesh.castShadow = true; scene.add(mesh);
}
const M1 = new T.Matrix4(), M2 = new T.Matrix4(), Q1 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
export function drawBall(b) { b.render(mesh.position); const m = mesh, e = b.squash * Math.exp(-b.squashT * 26) * Math.cos(b.squashT * 62), k = 1 - e, g = 1 + e * .45; m.matrix.makeRotationFromQuaternion(b.q); if (Math.abs(e) > .004) { Q1.setFromUnitVectors(UP, b.squashN); M1.makeRotationFromQuaternion(Q1); M2.copy(M1).transpose(); m.matrix.premultiply(M2).premultiply(M2.makeScale(g, k, g)).premultiply(M1); } m.matrix.premultiply(M2.makeScale(R, R, R)).setPosition(m.position); m.matrixWorldNeedsUpdate = true; }
