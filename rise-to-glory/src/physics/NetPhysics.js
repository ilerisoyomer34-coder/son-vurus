// Kale direkleri ve kumaş fizikli file (Verlet)
import * as T from 'three';
import { scene, canvasTex } from '../core/Engine.js';
export const KALE = { en: 3.66, boy: 2.44, r: .06 };

const kale = new T.Group(); scene.add(kale); const DERIN = 2.05;
{
  const m = new T.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: .3, clearcoat: .6 }), { en, boy, r } = KALE;
  const boru = (a, b, q = r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = new T.Mesh(new T.CylinderGeometry(q, q, A.distanceTo(B), 18), m); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); o.castShadow = true; kale.add(o); };
  const e = en + r, y = boy + r; boru([-e, 0, 0], [-e, y + r, 0]); boru([e, 0, 0], [e, y + r, 0]); boru([-e, y, 0], [e, y, 0]);
  const D = DERIN; for (const s of [-1, 1]) { boru([s * e, 0, -D], [s * e, .02, 0], .03); boru([s * e, 0, -D], [s * e, y + .03, -D], .034); boru([s * e, y, 0], [s * e, y, -D], .012); } boru([-e, 0, -D], [e, 0, -D], .03); // kutu kale: arka direkler ve taban
}
const fileD = canvasTex(64, 64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 5.5; g.strokeRect(0, 0, 64, 64); }); fileD.wrapS = fileD.wrapT = T.RepeatWrapping;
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

