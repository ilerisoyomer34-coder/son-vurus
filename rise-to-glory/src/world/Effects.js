// Konfeti ve çim parçacıkları (nesne havuzu)
import * as T from 'three';
import { scene } from '../core/Engine.js';

const kon = new T.InstancedMesh(new T.PlaneGeometry(.07, .11), new T.MeshBasicMaterial({ side: T.DoubleSide }), 700); kon.frustumCulled = false; kon.visible = false; scene.add(kon);
const konV = []; const konO = new T.Object3D();
export function konfeti(renkler, yer = [0, 0, 6], n = 700) {
  konV.length = 0; kon.count = n; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; konV.push({ p: [yer[0] + s * 5, .3, yer[2]], v: [-s * (1 + Math.random() * 6), 7 + Math.random() * 8, (Math.random() - .5) * 7], r: Math.random() * 6, w: 3 + Math.random() * 8 }); kon.setColorAt(i, new T.Color(renkler[i % renkler.length])); }
  kon.instanceColor.needsUpdate = true; kon.visible = true; kon.omur = 9;
}
function konAdim(dt) {
  if (!kon.visible) return; if ((kon.omur -= dt) < 0) { kon.visible = false; return; }
  konV.forEach((k, i) => { const f = Math.exp(-1.7 * dt); k.v[0] *= f; k.v[2] *= f; k.v[1] = Math.max(-1.5, k.v[1] * f - 6 * dt); for (let c = 0; c < 3; c++) k.p[c] += k.v[c] * dt; k.p[1] = Math.max(.02, k.p[1]); if (k.p[1] > .03) k.r += k.w * dt; konO.position.set(...k.p); konO.rotation.set(k.r, k.r * .7, k.p[1] > .03 ? 0 : k.r); konO.updateMatrix(); kon.setMatrixAt(i, konO.matrix); }); kon.instanceMatrix.needsUpdate = true;
}


const TOZ = 160, tz = new T.InstancedMesh(new T.PlaneGeometry(.018, .05), new T.MeshBasicMaterial({ side: T.DoubleSide }), TOZ), tzV = Array.from({ length: TOZ }, () => ({ o: 0, p: [0, -1, 0], v: [0, 0, 0], r: 0 })); tz.frustumCulled = false; scene.add(tz); let tzI = 0;
for (let i = 0; i < TOZ; i++) tz.setColorAt(i, new T.Color(i % 4 ? 0x2f7a22 : 0x4a3a1c));
export function cimSac(x, z, n = 18, vx = 0, vz = 0, g = 1) { for (let i = 0; i < n; i++) { const k = tzV[tzI = (tzI + 1) % TOZ]; k.o = .5 + Math.random() * .6; k.p = [x + (Math.random() - .5) * .25, .03, z + (Math.random() - .5) * .25]; k.v = [vx * Math.random() + (Math.random() - .5) * 1.6 * g, (.8 + Math.random() * 2.1) * g, vz * Math.random() + (Math.random() - .5) * 1.6 * g]; k.r = Math.random() * 6; } }
function tozAdim(dt) { tzV.forEach((k, i) => { if (k.o > 0) { k.o -= dt; k.v[1] -= 9.8 * dt; for (let c = 0; c < 3; c++) k.p[c] += k.v[c] * dt; if (k.p[1] < .02) { k.p[1] = .02; k.v = [0, 0, 0]; } k.r += dt * 9; } konO.position.set(...k.p); konO.rotation.set(k.r, k.r * .6, 0); konO.scale.setScalar(k.o > 0 ? 1 : 0); konO.updateMatrix(); tz.setMatrixAt(i, konO.matrix); }); konO.scale.setScalar(1); tz.instanceMatrix.needsUpdate = true; }

export const effectsStep = dt => { konAdim(dt); tozAdim(dt); };
