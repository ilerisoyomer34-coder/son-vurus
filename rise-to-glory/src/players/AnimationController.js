// Futbolcu iskeleti, hareket klipleri, forma boyama ve kaleci uçuşları
import * as T from 'three';
import { GLTFLoader } from '../../lib/GLTFLoader.js';
import { binary } from '../core/AssetManager.js';
import { formaCiz } from './Kit.js';
import { clone } from '../../lib/SkeletonUtils.js';
import { bedenCoz, ayar as bedenAyar } from '../physics/BodyPhysics.js';
export { bedenAyar };
const V = T.Vector3, Q = T.Quaternion, _q = new T.Quaternion(), _r = new T.Quaternion(), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
export const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let kafalar = [], kemik, klip, veri, adim, model = [], resim = [], dokular = [];
export let POZ; // poz dizisi uzunluğu
export const KLIP = () => klip;

// ek kafalar (Microsoft Rocketbox): aynı iskelete oturan ayrı yüzler
async function kafaYukle() {
  const tl = new T.TextureLoader(), j = await (await fetch('assets/models/kafalar.json')).json(), b = await binary('kafalar.bin'); const dk = async (u, renk) => { const t = await tl.loadAsync(u); if (renk) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  kafalar = await Promise.all(j.l.map(async k => { const par = k.par.map(q => { let o = q.o; const g = new T.BufferGeometry(), al = (C, n) => { const a = new C(b.slice(o, o + n * C.BYTES_PER_ELEMENT)); o += n * C.BYTES_PER_ELEMENT; return a; }, P = al(Int16Array, q.n * 3), uv = al(Uint16Array, q.n * 2), si = al(Uint8Array, q.n * 4), sw = al(Uint8Array, q.n * 4), ix = al(Uint16Array, q.i), no = al(Int8Array, q.n * 4), p = new Float32Array(q.n * 3), n3 = new Float32Array(q.n * 3);
      for (let i = 0; i < q.n; i++) { p[i * 3] = P[i * 3] / 100; p[i * 3 + 1] = -P[i * 3 + 2] / 100; p[i * 3 + 2] = P[i * 3 + 1] / 100; n3[i * 3] = no[i * 4] / 127; n3[i * 3 + 1] = -no[i * 4 + 2] / 127; n3[i * 3 + 2] = no[i * 4 + 1] / 127; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n3, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1)); return { tur: q.tur, g, si }; });
    return { oran: k.oran, par, renk: await dk(`assets/models/k${k.k}.jpg`, true), nor: await dk(`assets/models/k${k.k}_n.jpg`), sac: par.some(x => x.tur === 'sac') ? await dk(`assets/models/k${k.k}_s.png`, true) : null, kemik: j.kemik }; }));
}
function kafaTak(v, i, ten) { // i: 0 modelin kendi kafası, 1.. ek kafalar
  v.kf ||= {}; for (const o of v.asil) o.visible = !i; for (const k in v.kf) v.kf[k].forEach(o => o.visible = +k === i); if (!i || v.kf[i]) { v.kf[i]?.forEach(o => o.material.color.set(ten)); return; }
  const k = kafalar[i - 1], sk = v.vucut.skeleton, es = k.kemik.map(n => Math.max(0, sk.bones.findIndex(b => b.name === n || b.name === n.replace(/ /g, '_'))));
  v.kf[i] = k.par.map(q => { if (!q.hazir) { q.hazir = true; q.g.setAttribute('skinIndex', new T.BufferAttribute(q.si.map(x => es[x]), 4)); } const m = q.tur === 'kafa' ? new T.MeshStandardMaterial({ map: k.renk, normalMap: k.nor, roughness: .6 }) : new T.MeshStandardMaterial({ map: k.sac, alphaTest: .35, side: T.DoubleSide, roughness: .8 }); m.color.set(ten); const o = new T.SkinnedMesh(q.g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.position.copy(v.vucut.position); o.quaternion.copy(v.vucut.quaternion); o.scale.copy(v.vucut.scale); v.vucut.parent.add(o); o.bind(sk, v.vucut.bindMatrix); return o; });
}
export const KAFA = () => kafalar.length;
export async function oyuncuYukle(ilerle) {
  const kf = kafaYukle();
  const tl = new T.TextureLoader(), il = new T.ImageLoader(), gl = new GLTFLoader();
  const [j, b, ...r] = await Promise.all([fetch('assets/models/hareket.json').then(r => r.json()), binary('hareket.bin'), ...[1, 2].map(async i => {
    const [g, bc, bn, hc, hn] = await Promise.all([binary(`oyuncu${i}.glb`).then(b => gl.parseAsync(b, '')), il.loadAsync(`assets/models/o${i}_body_color.jpg`), tl.loadAsync(`assets/models/o${i}_body_normal.jpg`), tl.loadAsync(`assets/models/o${i}_head_color.jpg`), tl.loadAsync(`assets/models/o${i}_head_normal.jpg`)]); ilerle?.();
    const yz = i === 1 ? await Promise.all([1, 2, 3, 4].map(k => tl.loadAsync(`assets/models/yuz${k}.jpg`))) : []; yz.unshift(hc); for (const t of yz) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; }
    const sac = i === 2 ? await tl.loadAsync('assets/models/o2_sac.png') : null; hc.colorSpace = T.SRGBColorSpace; if (sac) sac.colorSpace = T.SRGBColorSpace; for (const t of [bn, hc, hn]) t.anisotropy = 4; return { g: g.scene, bc, bn, hc, hn, sac, yz };
  })]);
  await kf; kemik = j.bones; klip = j.clips; veri = new Int16Array(b); adim = 3 + kemik.length * 4; POZ = adim; model = r; for (const k in klip) duzelt(klip[k], /^sut/.test(k) ? [.5, .25, 0] : [.375, .25, .0625]);
}

/* ---- klip örnekleme ---- */
function duzelt(c, w) { // yakalama titremesini gideren hafif süzgeç
  const n = c.n, g = Float32Array.from(veri.subarray(c.o, c.o + n * adim));
  for (let i = 1; i < n; i++) for (let q = 3; q < adim; q += 4) { const a = i * adim + q, b = a - adim; let d = 0; for (let x = 0; x < 4; x++) d += g[a + x] * g[b + x]; if (d < 0) for (let x = 0; x < 4; x++) g[a + x] *= -1; }
  for (let i = 1; i < n - 1; i++) { const y = i > 1 && i < n - 2 ? w : [w[0] + w[2] * 2, w[1], 0]; for (let x = 0; x < adim; x++) { const a = i * adim + x; veri[c.o + a] = Math.round(g[a] * y[0] + (g[a - adim] + g[a + adim]) * y[1] + (y[2] ? (g[a - 2 * adim] + g[a + 2 * adim]) * y[2] : 0)); } }
  for (const i of [0, n - 1]) for (let x = 0; x < adim; x++) veri[c.o + i * adim + x] = g[i * adim + x];
}
export function ornekle(ad, t, cikti, don = false) { // kareler arası kübik geçiş: hız da kesintisiz
  const c = klip[ad]; let f = t * c.fps; const N = c.n - 1; if (don) f = ((f % N) + N) % N; f = Math.min(N - .001, Math.max(0, f));
  const i = f | 0, k = f - i, a = c.o + i * adim, b = a + adim, i0 = i > 0 ? i - 1 : don ? N - 1 : 0, i3 = i + 2 <= N ? i + 2 : don ? 1 : N, z = c.o + i0 * adim, e = c.o + i3 * adim, k2 = k * k, k3 = k2 * k, w0 = (2 * k2 - k3 - k) / 2, w1 = (3 * k3 - 5 * k2 + 2) / 2, w2 = (4 * k2 - 3 * k3 + k) / 2, w3 = (k3 - k2) / 2;
  for (let x = 0; x < 3; x++) { const A = veri[a + x], B = veri[b + x], Z0 = i > 0 ? veri[z + x] : 2 * A - B, E = i + 2 <= N ? veri[e + x] : 2 * B - A; cikti[x] = (Z0 * w0 + A * w1 + B * w2 + E * w3) / 20; }
  for (let q = 3; q < adim; q += 4) {
    let d0 = 0, d2 = 0, d3 = 0; for (let x = 0; x < 4; x++) { const A = veri[a + q + x]; d0 += A * veri[z + q + x]; d2 += A * veri[b + q + x]; d3 += A * veri[e + q + x]; }
    const s0 = d0 < 0 ? -w0 : w0, s2 = d2 < 0 ? -w2 : w2, s3 = d3 < 0 ? -w3 : w3; let m = 0; for (let x = 0; x < 4; x++) { const y = veri[z + q + x] * s0 + veri[a + q + x] * w1 + veri[b + q + x] * s2 + veri[e + q + x] * s3; cikti[q + x] = y; m += y * y; } m = 1 / Math.sqrt(m || 1); for (let x = 0; x < 4; x++) cikti[q + x] *= m;
  }
  return cikti;
}
export function karistir(a, b, k, c) {
  for (let x = 0; x < 3; x++) c[x] = a[x] + (b[x] - a[x]) * k;
  for (let q = 3; q < adim; q += 4) { let d = 0; for (let x = 0; x < 4; x++) d += a[q + x] * b[q + x]; const s = d < 0 ? -k : k; for (let x = 0; x < 4; x++) c[q + x] = a[q + x] * (1 - k) + b[q + x] * s; }
  return c;
}

/* ---- eylemsiz geçiş yardımcıları ---- */
const _u = new Q(), _w = new Q(), _x = new Q(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V(), _v5 = new V(), _v6 = new V();
function farkVek(a, b, i, c, j) { // a*b⁻¹ dönüşünün vektörü
  _u.set(a[i], a[i + 1], a[i + 2], a[i + 3]).normalize().multiply(_w.set(-b[i], -b[i + 1], -b[i + 2], b[i + 3]).normalize()); if (_u.w < 0) _u.set(-_u.x, -_u.y, -_u.z, -_u.w); const s = Math.hypot(_u.x, _u.y, _u.z), k = s > 1e-7 ? 2 * Math.atan2(s, _u.w) / s : 2; c[j] = _u.x * k; c[j + 1] = _u.y * k; c[j + 2] = _u.z * k;
}
function vekUygula(p, i, x, j) { const a = Math.hypot(x[j], x[j + 1], x[j + 2]); if (a < 1e-6) return; const s = Math.sin(a / 2) / a; _u.set(x[j] * s, x[j + 1] * s, x[j + 2] * s, Math.cos(a / 2)).multiply(_w.set(p[i], p[i + 1], p[i + 2], p[i + 3])).toArray(p, i); }
export const EL = { yumruk: [.9, 1, 1, 1, 1], guc: [.9, 1, 1, 1, 1], gok: [.7, .02, .95, 1, 1], sus: [.7, .02, .95, 1, 1], acik: [0, .06, .04, .06, .1], bas: [.1, .2, .2, .2, .25], kulak: [0, .08, .06, .08, .12], kalp: [.1, .45, .45, .5, .5], asagi: [.9, 1, 1, 1, 1], kavusuk: [.2, .3, .3, .3, .3], omuz: [.1, .3, .3, .3, .35], ileri: [0, .1, .1, .1, .1], yuz: [.1, .2, .2, .2, .2] };
export const RAHAT = [.18, .3, .36, .42, .48], KOSU = [.45, .62, .68, .72, .76];

/* ---- iskelet ---- */
export class Futbolcu {
  constructor(sahne) { this.kok = new T.Group(); sahne.add(this.kok); this.poz = new Float32Array(POZ); this.eski = new Float32Array(POZ); this.ham = new Float32Array(POZ); this.gec = 1; this.gecSure = .25; this.ofs = [0, 0]; this.govdeler = {};
    const n = 3 + kemik.length * 3; this.ex = new Float32Array(n); this.ev = new Float32Array(n); this.hiz = new Float32Array(n); this.hamO = new Float32Array(POZ); this.ak = { L: { x: 0, y: 0, z: 0 }, R: { x: 0, y: 0, z: 0 } }; this.fq = kemik.map(() => new Q()); this.fp = kemik.map(() => new V()); this.bakQ = new Q(); this.elH = { L: RAHAT, R: RAHAT }; this.elS = { L: [...RAHAT], R: [...RAHAT] }; this.elR = RAHAT; this.kilit = true; }
  giydir(s) { // s: {model,ten,a,b,desen,no,ad,kisa,kaleci,ters,boy}
    const an = JSON.stringify(s); if (an === this.anahtar) return; this.anahtar = an;
    let v = this.govdeler[s.model]; const m = model[s.model - 1];
    if (!v) {
      const g = clone(m.g); v = this.govdeler[s.model] = { g, k: {}, mat: {} }; g.scale.setScalar(.01); g.traverse(o => { if (/^Bip01/.test(o.name) && !v.k[o.name]) v.k[o.name] = o; });
      v.mat.vucut = new T.MeshStandardMaterial({ normalMap: m.bn, roughness: .78, normalScale: new T.Vector2(1.25, 1.25) }); v.mat.kafa = new T.MeshStandardMaterial({ map: m.hc, normalMap: m.hn, roughness: .62 });
      if (m.sac) v.mat.sac = new T.MeshStandardMaterial({ map: m.sac, alphaTest: .35, side: T.DoubleSide, roughness: .8 });
      g.traverse(o => { if (o.isMesh) { o.material = v.mat[o.name] || v.mat.vucut; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); this.kok.add(g); v.asil = []; g.traverse(o => { if (o.isMesh) { if (o.name === 'vucut') v.vucut = o; else v.asil.push(o); } });
      g.updateMatrixWorld(true); const ters = new T.Matrix4().copy(this.kok.matrixWorld).invert(); v.R = {}; v.P = {}; v.L = {};
      for (const n of kemik) { const M = ters.clone().multiply(v.k[n].matrixWorld), p = new V(), q = new Q(), sc = new V(); M.decompose(p, q, sc); v.R[n] = q; v.P[n] = p.multiplyScalar(100); v.L[n] = v.k[n].quaternion.clone(); }
      v.F = []; for (const s of 'LR') for (let i = 0; i < 5; i++) for (const e of ['', '1', '2']) { const o = v.k[`Bip01_${s}_Finger${i}${e}`]; if (o) v.F.push([o, o.quaternion.clone(), s, i, e]); }
      this.v = v; this.ata = null; const at = this.atalar(); v.at = kemik.map(n => at[n] ? kemik.indexOf(at[n]) : -1); v.O = kemik.map((n, i) => v.at[i] < 0 ? new V() : v.P[n].clone().sub(v.P[at[n]]).applyQuaternion(v.R[at[n]].clone().invert())); v.Ri = kemik.map(n => v.R[n].clone().invert());
    }
    for (const k in this.govdeler) this.govdeler[k].g.visible = this.govdeler[k] === v; this.v = v;
    v.mat.vucut.map?.dispose(); v.mat.vucut.map = formaCiz(m, s, kafalar); v.mat.vucut.needsUpdate = true; v.mat.kafa.color.set(s.ten); v.mat.kafa.map = m.yz[(s.yuz || 0) % m.yz.length]; if (v.mat.sac) v.mat.sac.color.set(s.ten); kafaTak(v, s.model === 1 ? s.kafa || 0 : 0, s.ten);
    const b = (s.boy || 181) / 181; this.kok.scale.set(s.ters ? -b : b, b, b); this.boy = b;
  }
  gecis(sure = .25) { this.gec = 0; this.gecSure = sure; this.gt = -1; }
  uygula(ham, dt = 0) { // yeni hareket, eskisinin konumunu ve hızını devralıp yumuşakça söndürür
    const { ex, ev, hiz, hamO, poz, eski } = this, n = kemik.length;
    if (dt > 0 && this.gec < 1) {
      if (this.gt < 0) { this.gt = 0; for (let x = 0; x < 3; x++) { const yatay = this.dz && x !== 1; ex[x] = yatay ? 0 : poz[x] - ham[x]; ev[x] = yatay ? 0 : hiz[x]; } for (let i = 0; i < n; i++) farkVek(poz, ham, 3 + i * 4, ex, 3 + i * 3); for (let i = 3; i < ev.length; i++) ev[i] = hiz[i]; for (let i = 0; i < ex.length; i++) ex[i] += ev[i] * dt; hamO.set(ham); }
      else {
        if (!this.gt) { const h = this.hh ||= new Float32Array(ev.length); for (let i = 0; i < n; i++) farkVek(ham, hamO, 3 + i * 4, h, 3 + i * 3); for (let x = 0; x < 3; x++) h[x] = this.dz && x !== 1 ? 0 : ham[x] - hamO[x]; // hız farkı
          for (let j = 0; j < ev.length; j += 3) { let m = 0, l = 0, c = 0; const S = j ? 11 : 160; for (let x = 0; x < 3; x++) { ev[j + x] -= h[j + x] / dt; m += ev[j + x] ** 2; l += ex[j + x] ** 2; c += ev[j + x] * ex[j + x]; } m = Math.sqrt(m); const k = m > S ? S / m : 1; c = l > 1e-8 && c > 0 ? c / l * .7 : 0; for (let x = 0; x < 3; x++) ev[j + x] = (ev[j + x] - c * ex[j + x]) * k; } }
        const w = 4.8 / this.gecSure, e = Math.exp(-w * dt); for (let i = 0; i < ex.length; i++) { const c = ev[i] + w * ex[i]; ex[i] = (ex[i] + c * dt) * e; ev[i] = (ev[i] - w * c * dt) * e; } this.gt += dt; this.gec = this.gt > this.gecSure * 2.4 ? 1 : .5;
      }
      poz.set(ham); for (let x = 0; x < 3; x++) poz[x] += ex[x]; for (let i = 0; i < n; i++) vekUygula(poz, 3 + i * 4, ex, 3 + i * 3);
    } else poz.set(ham);
    if (dt > 0) { this.sonIslem(poz, dt); const g = this.kes ? 1 : .7; for (let x = 0; x < 3; x++) hiz[x] += ((poz[x] - eski[x]) / dt - hiz[x]) * g; const h = this.hv ||= new Float32Array(3); for (let i = 0; i < n; i++) { farkVek(poz, eski, 3 + i * 4, h, 0); for (let x = 0; x < 3; x++) hiz[3 + i * 3 + x] += (h[x] / dt - hiz[3 + i * 3 + x]) * g; } }
    eski.set(poz); this.yaz(poz); if (dt > 0) this.parmak(dt);
  }
  parmak(dt) { const k = 1 - Math.exp(-dt * 13); for (const s of 'LR') { const h = this.elH[s]; for (let i = 0; i < 5; i++) this.elS[s][i] += (h[i] - this.elS[s][i]) * k; } for (const [o, q, s, i, e] of this.v.F) { const c = this.elS[s][i]; o.quaternion.copy(q).multiply(_u.setFromAxisAngle(Z, i ? c * (e === '' ? 1.3 : e === '1' ? 1.55 : .95) - .1 : c * (e === '' ? .35 : e === '1' ? .7 : .9))); } this.elH.L = this.elH.R = this.elR; }
  /* ---- son işlem: ayaklar yere basınca kaymaz, zemine gömülmez; baş hedefe döner ---- */
  sonIslem(p, dt) {
    const { at, O, Ri, P } = this.v, W = this.fq, C = this.fp, no = this.no ||= Object.fromEntries(kemik.map((n, i) => [n.slice(6) || 'kok', i])), kok = this.kok, S = kok.scale.y, ay = kok.scale.x < 0 ? -1 : 1, ca = Math.cos(kok.rotation.y), sa = Math.sin(kok.rotation.y);
    for (let i = 0; i < kemik.length; i++) { const q = 3 + i * 4; W[i].set(p[q], p[q + 1], p[q + 2], p[q + 3]); if (at[i] < 0) C[i].set(p[0], p[1], p[2]); else { W[i].premultiply(W[at[i]]); C[i].copy(O[i]).applyQuaternion(W[at[i]]).add(C[at[i]]); } }
    const yaz = (i, w) => { _u.copy(W[at[i]]).invert().multiply(w).toArray(p, 3 + i * 4); };
    if (this.kilit) for (const s of 'LR') {
      const a = this.ak[s], iu = no[s + '_Thigh'], ib = no[s + '_Calf'], ia = no[s + '_Foot'], it = no[s + '_Toe0'], uc = C[it], bi = C[ia], ty = P[kemik[it]].y, fy = P[kemik[ia]].y, tp = () => _v1.set(0, -fy, -5).applyQuaternion(_x.copy(W[ia]).multiply(Ri[ia])).add(bi).y, dik = p[1] > 58; let topuk = tp(), duz = false; const fark = Math.min(uc.y - ty - topuk, -topuk * 1.3);
      if (dik && fark > .3) { const f = _v2.set(uc.x - bi.x, 0, uc.z - bi.z).normalize(); _x.setFromAxisAngle(_v3.set(f.z, 0, -f.x), Math.asin(Math.min(.6, fark / 18))); W[ia].premultiply(_x); W[it].premultiply(_x); uc.sub(bi).applyQuaternion(_x).add(bi); topuk = tp(); duz = true; } // topuğu gömülen ayak yere yatar
      const alt = Math.min(uc.y - ty, topuk);
      const X = uc.x * ay, wx = (X * ca + uc.z * sa) * S + kok.position.x * 100, wz = (uc.z * ca - X * sa) * S + kok.position.z * 100, hx = (wx - a.wx) / dt, hz = (wz - a.wz) / dt, v = Math.hypot(hx, hz); a.wx = wx; a.wz = wz;
      if (!(v < 2500)) { a.x = a.y = a.z = 0; a.k = false; } else if (a.k) { a.x = a.tx - wx; a.z = a.tz - wz; if (!dik || alt > 6.5 || v > 170 || Math.hypot(a.x, a.z) > 15) a.k = false; }
      else { const e = Math.exp(-dt * 11); a.x *= e; a.z *= e; if (dik && alt < 4 && v < 85) { a.k = true; a.tx = wx + a.x; a.tz = wz + a.z; } }
      a.y = Math.max(dik ? Math.min(9, Math.max(0, -alt)) : 0, a.y * Math.exp(-dt * 14)); if (Math.abs(a.x) + Math.abs(a.z) + a.y < .15) { if (duz) yaz(ia, W[ia]); continue; }
      const lx = (a.x * ca - a.z * sa) / S * ay, lz = (a.z * ca + a.x * sa) / S, A = C[iu], B = C[ib], hed = _v2.set(bi.x + lx, bi.y + a.y, bi.z + lz), l1 = A.distanceTo(B), l2 = B.distanceTo(bi), d = _v3.subVectors(hed, A), L = Math.min(l1 + l2 - .4, d.length()); d.normalize(); hed.copy(A).addScaledVector(d, L);
      const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), pol = _v4.subVectors(B, A); pol.addScaledVector(d, -pol.dot(d)); if (pol.lengthSq() < .5) pol.set(0, 0, 1).applyQuaternion(_x.copy(W[iu]).multiply(Ri[iu])).addScaledVector(d, -pol.dot(d)); pol.normalize();
      const diz = _v5.copy(A).addScaledVector(d, l1 * c).addScaledVector(pol, l1 * Math.sqrt(Math.max(0, 1 - c * c)));
      const q1 = _x.setFromUnitVectors(_v1.subVectors(B, A).normalize(), _v6.subVectors(diz, A).normalize()); W[iu].premultiply(q1); q1.setFromUnitVectors(_v1.subVectors(bi, B).normalize(), _v6.subVectors(hed, diz).normalize()); W[ib].premultiply(q1); yaz(iu, W[iu]); yaz(ib, W[ib]); yaz(ia, W[ia]);
    }
    const ih = no.Head, ib = no.Neck, hedef = _x.set(0, 0, 0, 1); // bakış
    if (this.bakHedef) { const h = this.bakHedef, x = (h.x - kok.position.x) * 100 / S, y = (h.y - kok.position.y) * 100 / S, z = (h.z - kok.position.z) * 100 / S; const d = _v1.set((x * ca - z * sa) * ay, y, z * ca + x * sa).sub(C[ih]).normalize(), on = _v2.set(0, 0, 1).applyQuaternion(_w.copy(W[ih]).multiply(Ri[ih])), g = _v3.set(0, 0, 1).applyQuaternion(_w.copy(W[no.Spine2]).multiply(Ri[no.Spine2])); const aci = Math.acos(Math.max(-1, Math.min(1, g.dot(d)))); if (aci < 1.75) { hedef.setFromUnitVectors(on, d); const t = 2 * Math.acos(Math.min(1, Math.abs(hedef.w))); const w = (this.bakW ?? .8) * Math.min(1, .95 / (t || 1)) * (1 - yum(1.25, 1.75, aci)); hedef.slerp(_w.set(0, 0, 0, 1), 1 - w); } }
    this.bakQ.slerp(hedef, 1 - Math.exp(-dt * 7)); if (Math.abs(this.bakQ.w) < .99999) { const n = _w.set(0, 0, 0, 1).slerp(this.bakQ, .4), wn = _q.copy(n).multiply(W[ib]), wh = _r.copy(this.bakQ).multiply(W[ih]); _u.copy(W[at[ib]]).invert().multiply(wn).toArray(p, 3 + ib * 4); _u.copy(wn).invert().multiply(wh).toArray(p, 3 + ih * 4); }
    if (bedenAyar.acik) bedenCoz(this, p, dt);
  }
  yaz(p) { const k = this.v.k; k.Bip01.position.set(p[0], p[1], p[2]); kemik.forEach((n, i) => { const q = 3 + i * 4; k[n].quaternion.set(p[q], p[q + 1], p[q + 2], p[q + 3]).normalize(); }); }
  klipOyna(ad, t, dt, don, ofs = [0, 0]) { ornekle(ad, t, this.ham, don); this.ham[0] += ofs[0]; this.ham[2] += ofs[1]; this.uygula(this.ham, dt); }
  /* ---- pozlara sonradan müdahale ---- */
  yon(p) { const f = Z.clone().applyQuaternion(_q.set(p[3], p[4], p[5], p[6]).normalize().multiply(_r.copy(this.v.R.Bip01).invert())); return Math.atan2(f.x, f.z); } // gövdenin baktığı yön
  cevir(p, a) { const c = Math.cos(a), s = Math.sin(a), x = p[0], z = p[2]; p[0] = x * c + z * s; p[2] = z * c - x * s; _r.setFromAxisAngle(Y, a).multiply(_q.set(p[3], p[4], p[5], p[6])).toArray(p, 3); return p; }
  kol(p, s, ust, alt, w) { // kolu göğse göre verilen yöne çevir (ust: üst kol, alt: ön kol)
    const v = this.v, W = {}, i = n => 3 + kemik.indexOf(n) * 4, q = n => new Q(p[i(n)], p[i(n) + 1], p[i(n) + 2], p[i(n) + 3]), ata = this.atalar(), dun = n => W[n] ||= ata[n] ? dun(ata[n]).clone().multiply(q(n)) : q(n), b = n => `Bip01_${s}_${n}`;
    const G = dun('Bip01_Spine2').clone().multiply(v.R.Bip01_Spine2.clone().invert()), k = s === 'L' ? 1 : -1, y = a => new V(a[0] * k, a[1], a[2]).normalize().applyQuaternion(G), ku = GERI.clone().applyQuaternion(G).add(new V(k * .4, 0, 0).applyQuaternion(G));
    const d1 = y(ust), d2 = y(alt), D1 = cerceve(d1, ku).multiply(cerceve(v.P[b('Forearm')].clone().sub(v.P[b('UpperArm')]), GERI).invert()), D2 = cerceve(d2, ku).multiply(cerceve(v.P[b('Hand')].clone().sub(v.P[b('Forearm')]), GERI).invert());
    const Wc = dun(b('Clavicle')), Wu = D1.clone().multiply(v.R[b('UpperArm')]), Wf = D2.clone().multiply(v.R[b('Forearm')]), Wh = D2.clone().multiply(v.R[b('Hand')]);
    for (const [n, P, C] of [['UpperArm', Wc, Wu], ['Forearm', Wu, Wf], ['Hand', Wf, Wh]]) q(b(n)).slerp(P.clone().invert().multiply(C), w).toArray(p, i(b(n)));
  }
  atalar() { return this.ata ||= Object.fromEntries(kemik.map(n => { let a = this.v.k[n].parent; while (a && !kemik.includes(a.name)) a = a.parent; return [n, a?.name]; })); }
  /* ---- hareket dizisi: klipler konum ve yön kopmadan art arda oynar ---- */
  dizi(liste, dunya = true) {
    if (dunya) { const k = this.kok, S = k.scale, h = this.hiz, c = Math.cos(k.rotation.y), s = Math.sin(k.rotation.y); for (const j of [0, 3]) { const x = h[j], z = h[j + 2]; h[j] = x * c + z * s; h[j + 2] = z * c - x * s; } this.cevir(this.poz, k.rotation.y); this.poz[0] += k.position.x / S.x * 1 * 100; this.poz[2] += k.position.z / S.z * 100; k.position.set(0, 0, 0); k.rotation.y = 0; this.eski.set(this.poz); } // S.x işareti aynalı oyuncuyu korur
    this.dz = { l: liste, i: -1, t: 0, y: this.yon(this.poz), b: [this.poz[0], this.poz[2]] }; this.dzSonra();
  }
  dzSonra() { const z = this.dz, p = z.l[z.i + 1]; if (!p) { z.bitti = true; return; } z.i++; z.t = 0; this.gecis(p.gec ?? .22); z.b = [this.poz[0], this.poz[2]]; z.y0 = this.yon(this.poz); z.y = z.y0; if (p.k) { const a = new Float32Array(POZ); ornekle(p.k, p.a || 0, a); z.k0 = [a[0], a[2]]; z.ky = this.yon(a); const c = klip[p.k]; if (p.don) { const e = ornekle(p.k, 99, new Float32Array(POZ)), a0 = ornekle(p.k, 0, new Float32Array(POZ)); z.tur = [e[0] - a0[0], e[2] - a0[2]]; } } const q0 = z.y0 - (p.k ? z.ky : 0); let nx, nz; if (p.k) { const a = new Float32Array(POZ), b = new Float32Array(POZ), t0 = p.a || 0, r = p.don ? .5 : 1; ornekle(p.k, t0, a); ornekle(p.k, t0 + 1 / 30, b); const m = 30 * (p.hiz || 1) * (p.git ?? 1) * r; nx = (b[0] - a[0]) * m; nz = (b[2] - a[2]) * m; } else { const a = p.poz(0, 0, this).p, b = p.poz(.02, .02, this).p; nx = (b.x - a.x) * 50; nz = (b.z - a.z) * 50; }
    const c = Math.cos(q0), s = Math.sin(q0); z.v = [this.hiz[0] - (nx * c + nz * s), this.hiz[2] - (nz * c - nx * s)]; const m = Math.hypot(...z.v), k = m > 260 ? 260 / m : 1; z.v[0] *= k; z.v[1] *= k; this.elR = p.don && p.k === 'kos' ? KOSU : RAHAT; p.basla?.(this); }
  dizAdim(dt) {
    const z = this.dz, p = z.l[z.i], h = this.ham; z.t += dt * (p.hiz || 1) * (p.k === 'kos' ? (.5 + .5 * yum(0, .4, z.t + .04)) * (1 - .45 * yum((p.s || 9) - .28, p.s || 9, z.t)) : 1); { const e = Math.exp(-dt * 8.5); z.b[0] += z.v[0] * dt; z.b[1] += z.v[1] * dt; z.v[0] *= e; z.v[1] *= e; } const sure = p.s ?? (klip[p.k].n - 2) / 30 - (p.a || 0), u = Math.min(1, z.t / sure), ay = this.kok.scale.x < 0 ? -1 : 1;
    if (p.yon !== undefined) { const hed = p.yon * ay; let f = ((hed - z.y0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI; z.y = z.y0 + f * yum(0, p.donus ?? .45, z.t); }
    if (p.k) {
      const t = (p.a || 0) + (p.don ? z.t : Math.min(z.t, sure)); ornekle(p.k, t, h, p.don); let tx = 0, tz = 0; if (p.don) { const n = Math.floor(t * 30 / (klip[p.k].n - 1)); tx = z.tur[0] * n; tz = z.tur[1] * n; }
      const g = p.git ?? 1; h[0] = (h[0] + tx - z.k0[0]) * g; h[2] = (h[2] + tz - z.k0[1]) * g; if (p.yon !== undefined && p.don) { // yön dönerken yol düz birikir
        const d = [h[0] - (z.o?.[0] || 0), h[2] - (z.o?.[1] || 0)]; if (z.ilk !== z.i) { z.ilk = z.i; z.o = [0, 0]; d[0] = h[0]; d[1] = h[2]; } z.o = [h[0], h[2]]; const a = z.y - z.ky, c = Math.cos(a), s = Math.sin(a); z.b[0] += d[0] * c + d[1] * s; z.b[1] += d[1] * c - d[0] * s; h[0] = h[2] = 0; }
      this.cevir(h, z.y - z.ky);
    } else { this.poseEt(p.poz(z.t, u, this), h); this.cevir(h, z.y); }
    h[0] += z.b[0]; h[2] += z.b[1]; p.ust?.(h, z.t, u, this); this.uygula(h, dt); if (u >= 1 && !p.tut) this.dzSonra();
  }
  poseEt(o, cikti) {
    const { R, P, L } = this.v, D = {}, p = {}, I = new Q(); D.Bip01 = D.Bip01_Pelvis = D.Bip01_Spine = o.g; p.Bip01 = o.p.clone();
    const ko = (c, b) => { p[c] = p[b].clone().add(P[c].clone().sub(P[b]).applyQuaternion(D[b])); };
    ko('Bip01_Spine', 'Bip01'); D.Bip01_Spine1 = o.g.clone().slerp(o.ust, .5); ko('Bip01_Spine1', 'Bip01_Spine'); D.Bip01_Spine2 = o.ust; ko('Bip01_Spine2', 'Bip01_Spine1'); ko('Bip01_Neck', 'Bip01_Spine2'); D.Bip01_Neck = o.ust.clone().slerp(o.bas, .5); ko('Bip01_Head', 'Bip01_Neck'); D.Bip01_Head = o.bas;
    for (const s of 'LR') {
      const b = n => `Bip01_${s}_${n}`; ko(b('Clavicle'), 'Bip01_Neck'); const el = o.el[s], om = p[b('Clavicle')].clone().add(P[b('UpperArm')].clone().sub(P[b('Clavicle')]).applyQuaternion(o.ust));
      const kal = yum(35, 75, el.clone().sub(om).applyQuaternion(o.ust.clone().invert()).y) * .55 * (s === 'L' ? 1 : -1); D[b('Clavicle')] = o.ust.clone().multiply(new Q().setFromAxisAngle(Z, kal)); ko(b('UpperArm'), b('Clavicle'));
      const l = (a, c) => P[b(a)].distanceTo(P[b(c)]), ku = GERI.clone().applyQuaternion(o.ust).add(new V(s === 'L' ? .5 : -.5, 0, 0).applyQuaternion(o.ust));
      const [d1, d2, dir] = uzuv(p[b('UpperArm')], el, l('UpperArm', 'Forearm'), l('Forearm', 'Hand'), ku); const r1 = P[b('Forearm')].clone().sub(P[b('UpperArm')]), r2 = P[b('Hand')].clone().sub(P[b('Forearm')]);
      D[b('UpperArm')] = cerceve(d1, ku).multiply(cerceve(r1, GERI).invert()); D[b('Forearm')] = cerceve(d2, ku).multiply(cerceve(r2, GERI).invert()); D[b('Hand')] = D[b('Forearm')]; if (o.avuc) avucCevir(this.v, D, b, s, d2, o.avuc[s] || o.avuc, o.avucW ?? 1); p[b('Forearm')] = dir; ko(b('Hand'), b('Forearm'));
      ko(b('Thigh'), 'Bip01_Spine'); const kd = o.diz[s], [e1, e2, dz] = uzuv(p[b('Thigh')], o.ayak[s], l('Thigh', 'Calf'), l('Calf', 'Foot'), kd), q1 = P[b('Calf')].clone().sub(P[b('Thigh')]), q2 = P[b('Foot')].clone().sub(P[b('Calf')]);
      D[b('Thigh')] = cerceve(e1, kd).multiply(cerceve(q1, Z).invert()); D[b('Calf')] = cerceve(e2, kd).multiply(cerceve(q2, Z).invert()); p[b('Calf')] = dz; ko(b('Foot'), b('Calf')); D[b('Foot')] = D[b('Calf')].clone().slerp(o.taban[s], o.basik); D[b('Toe0')] = D[b('Foot')];
    }
    const W = n => D[n].clone().multiply(R[n]); cikti[0] = o.p.x; cikti[1] = o.p.y; cikti[2] = o.p.z;
    const ata = this.atalar();
    kemik.forEach((n, i) => { const q = ata[n] ? W(ata[n]).invert().multiply(W(n)) : W(n); q.toArray(cikti, 3 + i * 4); }); this.son = p; return cikti;
  }
  yer(n, c = new V()) { return this.v.k[n].getWorldPosition(c); }
}

/* ---- avuç içi topa döner: dönüşün yarısı ön kola, kalanı bileğe ---- */
function avucCevir(v, D, b, s, d2, hedef, w) {
  v.avuc ||= {}; const n0 = v.avuc[s] ||= (() => { const f = k => v.F.find(q => q[2] === s && q[3] === k && q[4] === '')[0], el = v.P[b('Hand')], W = i => f(i).position.clone(), a = W(1), c = W(4), q = v.R[b('Hand')], n = a.applyQuaternion(q).normalize().cross(c.applyQuaternion(q).normalize()).normalize(); return n.dot(new V(s === 'L' ? -.7 : .7, -.7, 0)) < 0 ? n.negate() : n; })();
  const e = d2.clone().normalize(), sim = n0.clone().applyQuaternion(D[b('Forearm')]), t = hedef.clone(); sim.addScaledVector(e, -sim.dot(e)); t.addScaledVector(e, -t.dot(e)); if (sim.lengthSq() < 1e-4 || t.lengthSq() < 1e-3) return; sim.normalize(); t.normalize();
  const a = Math.max(-1.9, Math.min(1.9, Math.atan2(sim.clone().cross(t).dot(e), sim.dot(t)))) * w; D[b('Forearm')] = new Q().setFromAxisAngle(e, a * .5).multiply(D[b('Forearm')]); const ek = new Q().setFromAxisAngle(t.clone().cross(e).normalize(), -.32 * w); D[b('Hand')] = ek.multiply(new Q().setFromAxisAngle(e, a * .5)).multiply(D[b('Forearm')]);
}

/* ---- dünya yönlü poz çözücü ---- */
export const cerceve = (d, kutup) => { const y = d.clone().normalize(), x = kutup.clone().cross(y); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).cross(y); x.normalize(); const z = x.clone().cross(y); return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
export function uzuv(kok, hedef, l1, l2, kutup) { // iki kemikli ters kinematik
  const d = hedef.clone().sub(kok), L = Math.min(l1 + l2 - .5, Math.max(Math.abs(l1 - l2) + 4, d.length())); d.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), k = kutup.clone().addScaledVector(d, -kutup.dot(d)).normalize(), a = kok.clone().addScaledVector(d, l1 * c).addScaledVector(k, l1 * Math.sqrt(Math.max(0, 1 - c * c))), e = kok.clone().addScaledVector(d, L); return [a.clone().sub(kok), e.clone().sub(a), a, e];
}
export const GERI = new V(0, -.25, -1).normalize();
export const hizi = ad => { const c = klip[ad]; if (!c.v) { const i = c.o, e = c.o + (c.n - 1) * adim; c.v = Math.hypot(veri[e] - veri[i], veri[e + 2] - veri[i + 2]) / 20 / ((c.n - 1) / 30) / 100; } return c.v; };
