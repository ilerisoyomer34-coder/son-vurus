// Futbolcu iskeleti, hareket klipleri, forma boyama ve kaleci uçuşları
import * as T from 'three';
import { GLTFLoader } from '../lib/GLTFLoader.js';
import { ikili } from './sahne.js';
import { clone } from '../lib/SkeletonUtils.js';
import { bedenCoz, ayar as bedenAyar } from './beden.js';
export { bedenAyar };
const V = T.Vector3, Q = T.Quaternion, _q = new T.Quaternion(), _r = new T.Quaternion(), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
export const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let kafalar = [], kemik, klip, veri, adim, model = [], resim = [], dokular = [];
export let POZ; // poz dizisi uzunluğu
export const KLIP = () => klip;

// ek kafalar (Microsoft Rocketbox): aynı iskelete oturan ayrı yüzler
async function kafaYukle() {
  const tl = new T.TextureLoader(), j = await (await fetch('model/kafalar.json')).json(), b = await ikili('kafalar.bin'); const dk = async (u, renk) => { const t = await tl.loadAsync(u); if (renk) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  kafalar = await Promise.all(j.l.map(async k => { const par = k.par.map(q => { let o = q.o; const g = new T.BufferGeometry(), al = (C, n) => { const a = new C(b.slice(o, o + n * C.BYTES_PER_ELEMENT)); o += n * C.BYTES_PER_ELEMENT; return a; }, P = al(Int16Array, q.n * 3), uv = al(Uint16Array, q.n * 2), si = al(Uint8Array, q.n * 4), sw = al(Uint8Array, q.n * 4), ix = al(Uint16Array, q.i), no = al(Int8Array, q.n * 4), p = new Float32Array(q.n * 3), n3 = new Float32Array(q.n * 3);
      for (let i = 0; i < q.n; i++) { p[i * 3] = P[i * 3] / 100; p[i * 3 + 1] = -P[i * 3 + 2] / 100; p[i * 3 + 2] = P[i * 3 + 1] / 100; n3[i * 3] = no[i * 4] / 127; n3[i * 3 + 1] = -no[i * 4 + 2] / 127; n3[i * 3 + 2] = no[i * 4 + 1] / 127; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n3, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1)); return { tur: q.tur, g, si }; });
    return { oran: k.oran, par, renk: await dk(`model/k${k.k}.jpg`, true), nor: await dk(`model/k${k.k}_n.jpg`), sac: par.some(x => x.tur === 'sac') ? await dk(`model/k${k.k}_s.png`, true) : null, kemik: j.kemik }; }));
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
  const [j, b, ...r] = await Promise.all([fetch('model/hareket.json').then(r => r.json()), ikili('hareket.bin'), ...[1, 2].map(async i => {
    const [g, bc, bn, hc, hn] = await Promise.all([ikili(`oyuncu${i}.glb`).then(b => gl.parseAsync(b, '')), il.loadAsync(`model/o${i}_body_color.jpg`), tl.loadAsync(`model/o${i}_body_normal.jpg`), tl.loadAsync(`model/o${i}_head_color.jpg`), tl.loadAsync(`model/o${i}_head_normal.jpg`)]); ilerle?.();
    const yz = i === 1 ? await Promise.all([1, 2, 3, 4].map(k => tl.loadAsync(`model/yuz${k}.jpg`))) : []; yz.unshift(hc); for (const t of yz) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; }
    const sac = i === 2 ? await tl.loadAsync('model/o2_sac.png') : null; hc.colorSpace = T.SRGBColorSpace; if (sac) sac.colorSpace = T.SRGBColorSpace; for (const t of [bn, hc, hn]) t.anisotropy = 4; return { g: g.scene, bc, bn, hc, hn, sac, yz };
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

/* ---- forma ---- */
const koyu = h => { const c = new T.Color(h); return c.r * .3 + c.g * .6 + c.b * .1 < .28; };
const rgb = h => '#' + new T.Color(h).getHexString();
function formaCiz(m, s) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.drawImage(m.bc, 0, 0, 1024, 1024);
  g.globalCompositeOperation = 'multiply'; { const c = new T.Color(s.ten), k = s.kafa && kafalar[s.kafa - 1]; if (k) { const h = c.clone().convertLinearToSRGB(), y = [h.r * k.oran[0], h.g * k.oran[1], h.b * k.oran[2]].map(x => Math.min(255, x * 255 | 0)); g.fillStyle = `rgb(${y})`; } else g.fillStyle = s.ten; } g.fillRect(0, 0, 1024, 1024); g.globalCompositeOperation = 'source-over';
  const { a, b, desen, kaleci } = s, R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, iki = (x, y, w, h, f) => { R(x, y, w, h, f); R(1024 - x - w, y, w, h, f); };
  const alt = i => i === 2 ? 934 : 868, son = alt(s.model);
  // gövde
  g.save(); g.beginPath(); g.rect(334, 12, 358, son - 12); g.clip(); R(334, 12, 358, 930, a);
  if (desen === 'cubuk') for (let i = 0; i < 4; i++) R(352 + i * 92, 12, 46, 930, b);
  if (desen === 'bant') { R(334, 206, 358, 62, b); R(334, 622, 358, 62, b); }
  if (desen === 'capraz') { g.strokeStyle = b; g.lineWidth = 60; for (const [y0, y1] of [[640, 900], [340, 70]]) { g.beginPath(); g.moveTo(320, y0); g.lineTo(704, y1); g.stroke(); } }
  if (desen === 'yarim') { R(513, 480, 180, 460, b); R(334, 12, 179, 468, b); }
  if (desen === 'ince') for (let i = 0; i < 12; i++) R(340 + i * 31, 12, 4, 930, b);
  if (desen === 'omuz') { g.fillStyle = b; g.fillRect(334, 390, 358, 190); }
  if (desen === 'zikzak') { g.strokeStyle = b; g.lineWidth = 12; for (let k = 0; k < 13; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo'](334 + i * 30, 20 + k * 78 + (i % 2) * 24); g.stroke(); } }
  g.restore();
  // kollar, şort, çorap
  const kol = desen === 'cubuk' || desen === 'omuz' || desen === 'yarim' ? b : a, kolB = kol === a ? b : a;
  iki(256, 292, 156, 350, kol); iki(256, 292, 20, 350, kolB); iki(286, 292, 6, 350, kolB);
  g.fillStyle = kolB; g.beginPath(); g.ellipse(512, 484, 58, 46, 0, 0, 7); g.fill();
  const sort = s.sort || (kaleci ? a : koyu(a) ? a : b), sortB = sort === a ? b : a, corap = kaleci ? a : a;
  iki(0, 0, 296, 211, sort); iki(0, 192, 296, 19, sortB); iki(262, 0, 12, 211, sortB);
  iki(0, 316, 274, 268, corap); iki(0, 330, 274, 26, b); iki(0, 366, 274, 9, b);
  if (kaleci) { iki(0, 598, 312, 262, a); iki(0, 836, 312, 14, b); iki(0, 850, 214, 174, '#f3f3ef'); iki(0, 850, 214, 26, '#1b1b1f'); iki(0, 930, 214, 12, b); }
  // kumaş dokusu
  const d = g.getImageData(0, 0, 1024, 640); for (let i = 0; i < d.data.length; i += 4) { const n = ((i >> 2) % 2 ^ (i >> 12) % 2) * 5 - 3; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0);
  if (s.bant) R(612, 520, 156, 58, s.bant);
  // isim, numara, arma
  const yazi = kaleci ? (koyu(a) ? '#fff' : '#15161a') : desen === 'cubuk' || desen === 'yarim' ? (koyu(a) === koyu(b) ? '#fff' : koyu(a) ? '#fff' : '#15161a') : koyu(a) ? (b === '#ffffff' ? '#fff' : b) : (koyu(b) ? b : '#15161a');
  const kenar = koyu(yazi) ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.6)', ay = s.ters ? -1 : 1;
  const yaz = (t, x, y, px, don, w = 999, k = 0) => { g.save(); g.translate(x, y); g.rotate(don); g.scale(ay, 1); g.font = `800 ${px}px "Saira Condensed","Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (k) { g.lineWidth = k; g.lineJoin = 'round'; g.strokeStyle = kenar; g.strokeText(t, 0, 0, w); } g.fillStyle = yazi; g.fillText(t, 0, 0, w); g.restore(); };
  if (s.no != null) { yaz(String(s.no), 512, 268, 200, Math.PI, 260, 12); yaz(s.ad, 512, 396, 40, Math.PI, 250, desen ? 7 : 0); yaz(String(s.no), 178, 128, 58, 0, 90, 5); }
  const arma = (x, y) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-24, -26); g.lineTo(24, -26); g.lineTo(24, 4); g.quadraticCurveTo(22, 24, 0, 34); g.quadraticCurveTo(-22, 24, -24, 4); g.closePath(); g.fillStyle = b; g.fill(); g.lineWidth = 4; g.strokeStyle = koyu(b) ? '#fff' : '#15161a'; g.stroke(); g.scale(ay, 1); g.fillStyle = koyu(b) ? '#fff' : '#15161a'; g.font = '800 20px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.kisa || '', 0, 1); g.restore(); };
  if (s.kisa) arma(560, 596); if (s.no != null && !kaleci) yaz(String(s.no), 470, 596, 48, 0, 60, 5);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---- eylemsiz geçiş yardımcıları ---- */
const _u = new Q(), _w = new Q(), _x = new Q(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V(), _v5 = new V(), _v6 = new V();
function farkVek(a, b, i, c, j) { // a*b⁻¹ dönüşünün vektörü
  _u.set(a[i], a[i + 1], a[i + 2], a[i + 3]).normalize().multiply(_w.set(-b[i], -b[i + 1], -b[i + 2], b[i + 3]).normalize()); if (_u.w < 0) _u.set(-_u.x, -_u.y, -_u.z, -_u.w); const s = Math.hypot(_u.x, _u.y, _u.z), k = s > 1e-7 ? 2 * Math.atan2(s, _u.w) / s : 2; c[j] = _u.x * k; c[j + 1] = _u.y * k; c[j + 2] = _u.z * k;
}
function vekUygula(p, i, x, j) { const a = Math.hypot(x[j], x[j + 1], x[j + 2]); if (a < 1e-6) return; const s = Math.sin(a / 2) / a; _u.set(x[j] * s, x[j + 1] * s, x[j + 2] * s, Math.cos(a / 2)).multiply(_w.set(p[i], p[i + 1], p[i + 2], p[i + 3])).toArray(p, i); }
const EL = { yumruk: [.9, 1, 1, 1, 1], guc: [.9, 1, 1, 1, 1], gok: [.7, .02, .95, 1, 1], sus: [.7, .02, .95, 1, 1], acik: [0, .06, .04, .06, .1], bas: [.1, .2, .2, .2, .25], kulak: [0, .08, .06, .08, .12], kalp: [.1, .45, .45, .5, .5], asagi: [.9, 1, 1, 1, 1], kavusuk: [.2, .3, .3, .3, .3], omuz: [.1, .3, .3, .3, .35], ileri: [0, .1, .1, .1, .1], yuz: [.1, .2, .2, .2, .2] };
const RAHAT = [.18, .3, .36, .42, .48], KOSU = [.45, .62, .68, .72, .76];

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
    v.mat.vucut.map?.dispose(); v.mat.vucut.map = formaCiz(m, s); v.mat.vucut.needsUpdate = true; v.mat.kafa.color.set(s.ten); v.mat.kafa.map = m.yz[(s.yuz || 0) % m.yz.length]; if (v.mat.sac) v.mat.sac.color.set(s.ten); kafaTak(v, s.model === 1 ? s.kafa || 0 : 0, s.ten);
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
      D[b('UpperArm')] = cerceve(d1, ku).multiply(cerceve(r1, GERI).invert()); D[b('Forearm')] = cerceve(d2, ku).multiply(cerceve(r2, GERI).invert()); D[b('Hand')] = D[b('Forearm')]; p[b('Forearm')] = dir; ko(b('Hand'), b('Forearm'));
      ko(b('Thigh'), 'Bip01_Spine'); const kd = o.diz[s], [e1, e2, dz] = uzuv(p[b('Thigh')], o.ayak[s], l('Thigh', 'Calf'), l('Calf', 'Foot'), kd), q1 = P[b('Calf')].clone().sub(P[b('Thigh')]), q2 = P[b('Foot')].clone().sub(P[b('Calf')]);
      D[b('Thigh')] = cerceve(e1, kd).multiply(cerceve(q1, Z).invert()); D[b('Calf')] = cerceve(e2, kd).multiply(cerceve(q2, Z).invert()); p[b('Calf')] = dz; ko(b('Foot'), b('Calf')); D[b('Foot')] = D[b('Calf')].clone().slerp(o.taban[s], o.basik); D[b('Toe0')] = D[b('Foot')];
    }
    const W = n => D[n].clone().multiply(R[n]); cikti[0] = o.p.x; cikti[1] = o.p.y; cikti[2] = o.p.z;
    const ata = this.atalar();
    kemik.forEach((n, i) => { const q = ata[n] ? W(ata[n]).invert().multiply(W(n)) : W(n); q.toArray(cikti, 3 + i * 4); }); this.son = p; return cikti;
  }
  yer(n, c = new V()) { return this.v.k[n].getWorldPosition(c); }
}

/* ---- dünya yönlü poz çözücü ---- */
const cerceve = (d, kutup) => { const y = d.clone().normalize(), x = kutup.clone().cross(y); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).cross(y); x.normalize(); const z = x.clone().cross(y); return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
function uzuv(kok, hedef, l1, l2, kutup) { // iki kemikli ters kinematik
  const d = hedef.clone().sub(kok), L = Math.min(l1 + l2 - .5, Math.max(Math.abs(l1 - l2) + 4, d.length())); d.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), k = kutup.clone().addScaledVector(d, -kutup.dot(d)).normalize(), a = kok.clone().addScaledVector(d, l1 * c).addScaledVector(k, l1 * Math.sqrt(Math.max(0, 1 - c * c))), e = kok.clone().addScaledVector(d, L); return [a.clone().sub(kok), e.clone().sub(a), a, e];
}
const GERI = new V(0, -.25, -1).normalize();
export class Kaleci extends Futbolcu {
  constructor(s) { super(s); this.durum = 'bekle'; this.t = 0; this.faz = Math.random() * 6; this.x0 = 0; }
  hazirPoz(t, cikti, egil = 0) { // çizgide yaylanma; egil: 0 rahat, 1 şuta hazır
    const e = egil, hz = 3.1, s = Math.sin(t * hz + this.faz), z = Math.abs(s), ge = 1 - e, dans = Math.sin(t * .9 + this.faz) * 26 * ge, x = this.x0 * 100 + s * 6 * (1 + ge * .5) + dans, sek = this.sekme || 0, kal = ge * (.5 + .5 * Math.sin(t * 1.7 + this.faz)), y = 79 - e * 13 + z * 2.6 + sek * 11;
    const g = new Q().setFromEuler(new T.Euler(.2 + e * .16, 0, -s * .045)), u = new Q().setFromEuler(new T.Euler(.32 + e * .34, 0, -s * .08)), el = k => new V(x + k * (44 + kal * 22 - e * 3), 88 + kal * 48 + k * s * 6 - e * 6 + sek * 14, 36 - kal * 14 + e * 6), ay = (k, a) => { const f = (t * hz + this.faz) / Math.PI - (k > 0 ? 0 : 1), n = Math.floor(f), kalk = ((n % 2) + 2) % 2 === 0, u = f - n, C = m => Math.sin(((m + (k > 0 ? 0 : 1)) * Math.PI - this.faz) / hz * .9 + this.faz) * 26 * ge, c = kalk ? C(n - 1) + (C(n + 1) - C(n - 1)) * yum(.05, .95, u) : C(n); return new V(this.x0 * 100 + c + k * (29 + e * 8), 9.5 + a * 6 + sek * 9, -3); };
    return this.poseEt({ p: new V(x, y, -6), g, ust: u, bas: new Q().setFromEuler(new T.Euler(.02 - e * .06, 0, 0)), el: { L: el(1), R: el(-1) }, ayak: { L: ay(1, Math.max(0, s)), R: ay(-1, Math.max(0, -s)) }, diz: { L: new V(.35, 0, 1), R: new V(-.35, 0, 1) }, taban: { L: new Q().setFromAxisAngle(Y, .3), R: new Q().setFromAxisAngle(Y, -.3) }, basik: 1 - sek * .5 }, cikti);
  }
  sek() { this.sekT = 0; }
  ucus(x, y, sure) { // metre cinsinden hedef ve topa varış süresi
    const S = Math.max(.3, sure), bx = this.poz[0], h = new V(x * 100 / this.boy, Math.max(13, y * 100 / this.boy), 24), A = new V(bx, 70, -4), d = h.clone().sub(A); d.z = 0; const D = d.length(), yy = Math.sign(d.x) || 1, w = yum(58, 128, Math.abs(d.x) + Math.max(0, D - Math.abs(d.x)) * .15), hz = Math.min(.23, Math.max(.13, S * .4));
    const P0 = new V(A.x + yy * 25 * w, 64 - (h.y < 60 ? 8 : 0), 0), dd = h.clone().sub(P0); dd.z = 0; const u = dd.clone().normalize(), L = dd.length(), Pf = P0.clone().addScaledVector(u, Math.max(0, L - 126)); Pf.y = Math.max(25, Pf.y + (h.y < 70 ? 3 : 10) * w); const e = h.clone().sub(Pf); e.z = 0; e.normalize();
    const T = S - hz, vx = (Pf.x - P0.x) / T, vy = (Pf.y - P0.y + 490 * T * T) / T, yer = 21, tL = hz + (vy + Math.sqrt(Math.max(0, vy * vy + 1960 * (P0.y - yer)))) / 980, uzak = yum(60, 130, L - 126);
    Object.assign(this, { durum: 'ucus', t: 0, sure: S, dz: null }); this.gec = 1; this.ilk = new Float32Array(this.poz); this.u = { h, A, P0, Pf, u: e, w, y: yy, hz, vx, vy, tL, yer, uzak, S }; this.dustu = false;
  }
  ucusPoz(t, cikti) {
    const { h, A, P0, u, w, y, hz, vx, vy, tL, yer, uzak, S } = this.u, X = new V(1, 0, 0), eks = (a, v) => new Q().setFromAxisAngle(v, a); if (w < .5) return this.ortaPoz(t, cikti);
    const yuk = yum(0, hz, t), f = Math.min(1, Math.max(0, (t - hz) / (S - hz))), in_ = Math.max(0, t - tL), X_ = a => a < S ? P0.x + vx * (a - hz) : P0.x + vx * (S - hz) + vx * .15 * (1 - Math.exp(-(a - S) * 4.6)), p = new V();
    // kalça: yüklen, it, serbest düşüş yayı, yere değ, kay
    if (t < hz) { p.copy(A).lerp(P0, yum(0, hz, t)); p.y -= Math.sin(yuk * Math.PI) * 7; } else if (t < tL) { const q = t - hz; p.set(X_(t), P0.y + vy * q - 490 * q * q, 0); } else { p.set(X_(t), yer + Math.max(0, Math.sin(in_ * 15)) * 6 * Math.exp(-in_ * 9), 0); }
    p.y = Math.max(yer, p.y);
    // gövde dönüşü
    const tam = new Q().setFromUnitVectors(Y, u), yan = eks(-y * 1.63, Z), r = new Q().slerp(tam, Math.min(1, yum(hz * .25, S * .96, t))); r.slerp(yan, yum(S * .92, tL + .05, t)); const acik = eks(y * (.42 * yum(hz * .5, S, t) - .75 * yum(tL, tL + .4, t)), Y), g = r.clone().multiply(acik);
    const yay = Math.sin(Math.min(1, f) * Math.PI), kivril = yum(tL - .02, tL + .35, t), yanEgil = y * (-.3 * yuk * (1 - f) + .13 * yay * w), ust = r.clone().multiply(eks(y * (.2 * f - .3 * kivril), Y)).multiply(eks(-yanEgil, Z)).multiply(eks(.5 * (1 - yum(hz * .6, S * .8, t)) - .2 * yay + .42 * kivril, X));
    const up = Y.clone().applyQuaternion(g), on = Z.clone().applyQuaternion(g), sag = X.clone().applyQuaternion(g), uUp = Y.clone().applyQuaternion(ust), uOn = Z.clone().applyQuaternion(ust), uSag = X.clone().applyQuaternion(ust), el = {}, ayak = {}, diz = {}, tab = {}, gogus = p.clone().addScaledVector(uUp, 40);
    for (const s of 'LR') {
      const k = s === 'L' ? 1 : -1, on_ = k === y, hazir = new V(A.x + k * 41, 82, 42);
      // eller: önce aşağı salınım, sonra hedefe fırla; uzak köşede üst el daha uzağa
      const sal = hazir.clone().add(new V(-y * 16, -26, -16)).lerp(hazir, 1 - Math.sin(yuk * Math.PI)), vz = h.clone().addScaledVector(uSag, k * (10.5 + uzak * 4)).addScaledVector(u, on_ ? -20 * uzak : 5 * uzak), ul = yum(hz * (on_ ? .55 : .8), S * .97, t), e = sal.lerp(vz, ul); e.y += Math.sin(ul * Math.PI) * (on_ ? 4 : 17);
      if (t > S) { const q = t - S, tasi = new V(p.x - (P0.x + vx * (S - hz)), 0, 0); if (this.tuttu) { e.copy(h).add(tasi).addScaledVector(uSag, k * 11); e.y = Math.max(13, h.y - 490 * q * q); e.lerp(gogus.clone().addScaledVector(uOn, 27).addScaledVector(uSag, k * 12).addScaledVector(uUp, 4), yum(.05, .42, q)); } else { e.add(tasi); e.y -= 440 * q * q; e.addScaledVector(u, -12 * Math.sin(Math.min(1, q * 5) * Math.PI)); const yere = p.clone().addScaledVector(uUp, on_ ? 98 : 62).addScaledVector(uOn, on_ ? 6 : 38); yere.y = 8; e.lerp(yere, yum(tL - S - .06, tL - S + .22, q)); } }
      e.y = Math.max(7, e.y); el[s] = e;
      // bacaklar: iten bacak gerilir, üstteki diz göğse çekilir, sonra makas ve düşüş
      const kalca = p.clone().addScaledVector(sag, k * 9), yere = new V(A.x + k * 36, 9.5, -3); let a;
      if (on_) { const ad = yere.clone().add(new V(y * 27 * w, 0, 5)), at = yum(0, hz * .7, t); a = yere.lerp(ad, at); a.y += Math.sin(at * Math.PI) * 9; const uc = kalca.clone().addScaledVector(up, -82 + 7 * f).addScaledVector(on, -9 - 13 * yay); a.lerp(uc, yum(hz * 1.02, hz + (S - hz) * .38, t)); }
      else { const cek = kalca.clone().addScaledVector(up, -40).addScaledVector(on, 24), uz = kalca.clone().addScaledVector(up, -76).addScaledVector(on, -4).add(new V(0, 15 * yay + 4, 0)); a = yere; a.lerp(cek, yum(hz * .55, hz + (S - hz) * .32, t)); a.lerp(uz, yum(hz + (S - hz) * .42, S * 1.02, t)); }
      if (t > tL - .12) { const q = yum(tL - .12, tL + .3, t), sek = Math.max(0, Math.sin((t - tL) * 10)) * 15 * Math.exp(-Math.max(0, t - tL) * 5), son = kalca.clone().addScaledVector(up, on_ ? -66 : -58).addScaledVector(on, on_ ? -16 : 25); son.y = 10 + (on_ ? 0 : 3); a.lerp(son, q); a.y += sek * (on_ ? .5 : 1); }
      a.y = Math.max(9, a.y); ayak[s] = a; diz[s] = new V(k * .35, 0, 1).lerp(on.clone().add(new V(0, on_ ? -.1 : .55, 0)), yum(hz * .4, hz * 1.3, t)).normalize(); tab[s] = eks(k * .3, Y);
    }
    // baş topu izler
    const bak = (this.bak || h).clone().sub(p.clone().addScaledVector(uUp, 72)).normalize(), bas = ust.clone().slerp(new Q().setFromUnitVectors(Z, bak).multiply(eks(-y * .5 * f, Z)), .55 * (1 - .6 * kivril));
    this.poseEt({ p, g, ust, bas, el, ayak, diz, taban: tab, basik: 1 - yum(hz * .8, hz * 1.5, t) }, cikti); const gz = yum(0, Math.min(.1, hz * .7), t); if (gz < 1) karistir(this.ilk, cikti, gz, cikti); return cikti;
  }
  ortaPoz(t, cikti) { // üstüne gelen toplar: çök, göğüsle ya da sıçra
    const { h, A, S, y } = this.u, X = new V(1, 0, 0), q = yum(0, S * .9, t), alcak = h.y < 62, yuksek = Math.max(0, h.y - 178), gec = Math.max(0, t - S), kx = (h.x - A.x) * .8, zip = yuksek ? Math.max(0, Math.sin(Math.min(1, t / (S * 1.9)) * Math.PI)) * (yuksek * .9 + 10) : 0, p = new V(A.x + kx * q, alcak ? 70 - 25 * q : 74 + 4 * q - Math.sin(yum(0, S * .5, t) * Math.PI) * 9 + zip, alcak ? -8 * q : -5);
    const g = new Q().setFromEuler(new T.Euler(.3 + (alcak ? .3 : -.2) * q, 0, -(h.x - A.x) * .006 * q)), ust = new Q().setFromEuler(new T.Euler(.5 + (alcak ? .5 : yuksek ? -.55 : -.1) * q, 0, -(h.x - A.x) * .008 * q)), uUp = Y.clone().applyQuaternion(ust), uOn = Z.clone().applyQuaternion(ust), sar = this.tuttu ? yum(0, .3, gec) : 0, el = {}, ayak = {}, diz = {}, tab = {};
    for (const s of 'LR') { const k = s === 'L' ? 1 : -1, ar = alcak && k !== y; el[s] = new V(A.x + k * 41, 82, 42).lerp(h.clone().add(new V(k * 11, 0, 12)), q).lerp(p.clone().addScaledVector(uUp, 38).addScaledVector(uOn, 26).add(new V(k * 12, 0, 0)), sar); if (!this.tuttu && gec > 0) el[s].z -= 10 * Math.sin(Math.min(1, gec * 5) * Math.PI); ayak[s] = new V(A.x + k * (33 - (alcak ? 13 : 5) * q) + kx * .7 * q, 9.5 + zip * .85, ar ? -3 - 36 * q : -3 + (alcak ? 10 * q : 0)); if (yuksek && k === y) ayak[s].add(new V(0, zip * .5, -zip * .3)); diz[s] = new V(k * (ar ? .05 : .35), ar ? -.7 * q : 0, 1).normalize(); tab[s] = new Q().setFromAxisAngle(Y, k * .3); }
    this.poseEt({ p, g, ust, bas: ust.clone().slerp(new Q().setFromAxisAngle(X, alcak ? .6 * q : -.1 * q), .6), el, ayak, diz, taban: tab, basik: 1 - Math.min(1, zip / 12) }, cikti); const gz = yum(0, .1, t); if (gz < 1) karistir(this.ilk, cikti, gz, cikti); return cikti;
  }
  adim(dt) {
    this.t += dt; if (this.sekT !== undefined) { this.sekT += dt; this.sekme = Math.sin(Math.min(1, this.sekT / .24) * Math.PI); if (this.sekT > .24) { this.sekT = undefined; this.sekme = 0; } }
    this.kilit = this.durum !== 'ucus' || !!this.dz; this.elR = this.dz ? RAHAT : this.durum === 'ucus' ? this.tuttu ? [.2, .42, .42, .44, .46] : [0, .1, .06, .1, .14] : [.05, .2, .2, .24, .28];
    if (this.dz) return this.dizAdim(dt); if (this.durum === 'ucus' && this.bak && !this.tuttu && this.t > this.u.S - .17 && this.t < this.u.S + .01) { const { h } = this.u, b = this.bak, m = Math.hypot(b.x - h.x, b.y - h.y); if (m < 28 && b.z > -20) { const k = 1 - Math.exp(-dt * 13); h.x += (b.x - h.x) * k; h.y += (Math.max(13, b.y) - h.y) * k; } }
    if (this.durum === 'bekle') { this.ht = (this.ht || 0) + dt; this.eg = (this.eg || 0) + ((this.egil || 0) - (this.eg || 0)) * Math.min(1, dt * 5); this.uygula(this.hazirPoz(this.ht, this.ham, this.eg), dt); } else if (this.durum === 'ucus') { this.uygula(this.ucusPoz(this.t, this.ham), dt); if (!this.dustu && this.u.w > .5 && this.t > this.u.tL) { this.dustu = true; this.dususOlay?.(this); } } else this.klipOyna(this.durum, this.t, dt, true, this.ofs);
  }
  kalk(sonra) { const y = this.durum === 'ucus' && this.u.w > .5 ? this.u.y : 0; this.dizi([...(y ? [{ k: y > 0 ? 'kalkS' : 'kalkD', hiz: 1.55, s: 3.5, gec: .5 }] : []), ...sonra], false); }
  bekle() { this.durum = 'bekle'; this.gec = 1; this.t = 0; this.dz = null; this.tuttu = false; this.eg = this.egil = 0; this.sekme = 0; this.sekT = undefined; }
  oyna(k) { this.dz = null; this.gecis(.45); this.ofs = [this.durum === 'ucus' ? this.ham[0] : 0, 0]; this.durum = k; this.t = 0; }
  kapsuller() { // [a,b,yarıçap,tür]
    const y = n => this.yer('Bip01_' + n), r = [], el = {}; for (const s of 'LR') { const f = y(s + '_Forearm'), h = y(s + '_Hand'), u = h.clone().addScaledVector(h.clone().sub(f).normalize(), .1); el[s] = u; r.push([h, u, .1, 'el'], [f, h, .065, 'kol'], [y(s + '_UpperArm'), f, .07, 'kol'], [y(s + '_Thigh'), y(s + '_Calf'), .09, 'bacak'], [y(s + '_Calf'), y(s + '_Foot'), .075, 'bacak'], [y(s + '_Foot'), y(s + '_Toe0'), .06, 'bacak']); }
    if (el.L.distanceTo(el.R) < .34) r.push([el.L, el.R, .08, 'el']); r.push([y('Spine'), y('Neck'), .17, 'govde'], [y('Head'), y('Head').add(new V(0, .1, 0)), .11, 'kafa']); return r;
  }
}

/* ---- sevinç ve üzüntü koreografileri ---- */
const KOL = { // [üst kol, ön kol] göğse göre
  acik: [[1, .22, .12], [1, .34, .1]], yumruk: [[.3, 1, .25], [.05, 1, .12]], gok: [[.35, 1, .1], [.12, 1, .05]], guc: [[1, .12, .15], [.12, 1, .1]], bas: [[.86, .34, .4], [-.8, .56, -.16]], asagi: [[.55, -1, .1], [.6, -1, .25]], yuz: [[.35, .1, .9], [-.75, .75, .25]],
  kulak: [[.86, .22, .2], [-.5, .84, .12]], sus: [[.42, -.4, .72], [-.52, .8, .2]], kalp: [[.5, .12, .82], [-.72, .66, .12]], kavusuk: [[.34, -.84, .42], [-.93, .16, .34]], omuz: [[1, .2, .12], [.86, .2, .42]], ileri: [[.35, .25, .95], [.25, .35, .95]]
};
const iki = (ad, gir = .2, cik = 99) => (p, t, u, o) => { const w = yum(0, gir, t) * (1 - yum(cik, cik + .2, t)); if (w > .01) for (const s of 'LR') { const f = s === 'L' ? 0 : 1.7, n = Math.sin(t * 2.6 + f) * .06 + Math.sin(t * 5.3 + f * 2) * .025, m = Math.sin(t * 3.4 + f + 1) * .05, A = KOL[ad]; o.kol(p, s, [A[0][0], A[0][1] + n, A[0][2] + m], [A[1][0] - m, A[1][1] + n * 1.3, A[1][2] + n], w); if (w > .35) o.elH[s] = EL[ad]; } };
const tek = (ad, gir, cik, pompa = 0) => (p, t, u, o) => { const w = yum(gir, gir + .16, t) * (1 - yum(cik, cik + .2, t)); if (w < .01) return; if (w > .35) o.elH.R = EL[ad]; const k = pompa ? Math.abs(Math.sin(t * pompa)) : 1, a = KOL[ad]; o.kol(p, 'R', [a[0][0], a[0][1] * (.45 + .55 * k), a[0][2] + (1 - k) * .5], a[1], w); };
const X1 = new V(1, 0, 0), eg = (x, y = 0, z = 0) => new Q().setFromEuler(new T.Euler(x, y, z));
function dizKay(t) { // dizlerinin üstünde kayış
  const v = 430, yol = v * (1 - Math.exp(-t * 2.1)) / 2.1, gir = yum(0, .26, t), ge = yum(.15, .6, t), son = yum(1.5, 2.1, t), y = 82 - 35 * gir + Math.sin(gir * Math.PI) * 5, sal = Math.sin(t * 9) * 3 * Math.exp(-t * 1.5), p = new V(0, y, yol), g = eg(.25 - .62 * ge + .25 * son), u = eg(.35 - .95 * ge + .5 * son), el = {}, ayak = {}, diz = {}, taban = {}, up = Y.clone().applyQuaternion(u), on = Z.clone().applyQuaternion(u), om = p.clone().addScaledVector(up, 55), pom = son * Math.abs(Math.sin(t * 8)) * 14;
  for (const s of 'LR') { const k = s === 'L' ? 1 : -1; el[s] = om.clone().add(new V(k * 56, 14 + sal * k, -8)).lerp(om.clone().addScaledVector(on, 30).add(new V(k * 26, 26 + pom, 0)), son); ayak[s] = new V(k * 13, 9.5, yol + 6).lerp(new V(k * 17, 9, yol - 41), gir); diz[s] = new V(k * .22, -.25 * gir, 1).normalize(); taban[s] = eg(1.35 * gir); }
  return { p, g, ust: u, bas: eg(.1 - .75 * ge + .35 * son), el, ayak, diz, taban, basik: 1 };
}
function dizCok(t) { // kaçırınca yere çöküş, eller yüzde
  const q = yum(0, .75, t), n = Math.sin(t * 2.2) * 1.5 * q, p = new V(0, 84 - 47 * q, -6 * q), g = eg(.05 + .35 * q), u = eg(.1 + .75 * q), el = {}, ayak = {}, diz = {}, taban = {}, up = Y.clone().applyQuaternion(u), on = Z.clone().applyQuaternion(u), bas = p.clone().addScaledVector(up, 64 + n);
  for (const s of 'LR') { const k = s === 'L' ? 1 : -1; el[s] = p.clone().add(new V(k * 28, -4, 14)).lerp(bas.clone().addScaledVector(on, 21).add(new V(k * 9, 3, 0)), yum(.35, .95, t)); ayak[s] = new V(k * 12, 9.5, 0).lerp(new V(k * 14, 9, -40), q); diz[s] = new V(k * .2, -.3 * q, 1).normalize(); taban[s] = eg(1.3 * q); }
  return { p, g, ust: u, bas: eg(.2 + 1.05 * q), el, ayak, diz, taban, basik: 1 };
}
const kosu = (s, yon, kol) => ({ k: 'kos', don: true, s, hiz: .9, yon, donus: .55, gec: .3, ust: kol && iki(kol, .35) });
const sag = (ad, gir, cik) => (p, t, u, o) => { const w = yum(gir, gir + .2, t) * (1 - yum(cik, cik + .22, t)); if (w > .01) o.kol(p, 'R', ...KOL[ad], w); if (w > .35) o.elH.R = EL[ad]; };
const art = (...f) => (p, t, u, o) => f.forEach(q => q(p, t, u, o)); // üst üste el hareketi
const opucuk = (p, t, u, o) => { const k = t % 1.5; for (const [s, g] of [['R', 0], ['L', .1]]) { const q = k - g, a = yum(0, .3, q) * (1 - yum(1.15, 1.4, q)); if (a > .01) { const f = yum(.45, .7, q), A = KOL.sus, B = KOL.acik, m = i => A[i].map((v, j) => v + (B[i][j] * .8 + (j === 2 ? .6 : .1) - v) * f); o.kol(p, s, m(0), m(1), a); } } };
export const SEVINC = {
  kulak: y => [kosu(.95, y), { k: 'bekle', yon: .35, donus: .4, s: 1.9, gec: .3, ust: sag('kulak', .15, 1.75) }, { k: 'sevinc2', yon: 0, s: 2.6, gec: .3, ust: tek('yumruk', .1, 2.2, 7) }],
  sus: y => [kosu(.8, y), { k: 'yuru', don: true, yon: .3, donus: .4, s: 1.8, gec: .3, hiz: .8, ust: sag('sus', .1, 1.7) }, { k: 'bekle', yon: 0, s: 2.4, gec: .3, ust: iki('kavusuk', .3) }],
  kalp: y => [kosu(.7, y), { k: 'bekle', yon: 0, s: 2.2, gec: .3, ust: iki('kalp', .3, 2) }, { k: 'bekle2', yon: 0, s: 3, gec: .2, ust: opucuk }],
  buz: y => [kosu(.8, y), { k: 'sicra', a: .62, s: 1.3, yon: 0, donus: .4, gec: .2 }, { k: 'bekle', yon: 0, s: 3.4, gec: .25, ust: iki('kavusuk', .22) }],
  kazak: y => [kosu(.45, y), { k: 'kazak', yon: 0, donus: .4, s: 5.6, gec: .3 }],
  ayyuruyus: y => [kosu(.6, y), { k: 'geri', yon: -y, donus: .3, gec: .28, s: 3 }, { k: 'bekle', yon: 0, s: 2.2, gec: .3, ust: tek('gok', .1, 2) }],
  breyk: y => [kosu(.35, y), { k: 'breyk', s: 3.4, gec: .28 }, { k: 'kalkS', a: .9, hiz: 1.7, s: 3.2, gec: .45 }, { k: 'sevinc4', yon: 0, s: 2, gec: .3 }],
  makarena: y => [kosu(.35, y), { k: 'makarena', yon: 0, donus: .4, s: 5.8, hiz: 1.15, gec: .3 }],
  tavuk: y => [kosu(.35, y), { k: 'tavuk', yon: 0, donus: .4, s: 4.6, gec: .3 }],
  yagmurda: y => [{ k: 'yagmurda', yon: y, donus: .5, s: 5.4, gec: .35 }],
  kanat: y => [{ k: 'kanat', yon: y, donus: .5, gec: .25, ust: iki('acik', .3) }, { poz: dizKay, s: 3.1, gec: .16, kayma: true }],
 // yon: koşulan köşe (dünya açısı), kameraya dönüş = 0
  ucak: y => [kosu(.55, y), { k: 'ucak', a: .75, s: 3.5, gec: .3 }, { k: 'sevinc2', yon: 0, s: 2.6, gec: .35, ust: tek('gok', .3, 2.2) }],
  takla: y => [kosu(.85, y), { k: 'takla', gec: .1 }, { k: 'bekle', yon: 0, donus: .5, s: 2.8, gec: .3, ust: iki('guc', .35) }],
  salto: y => [kosu(.7, y), { k: 'bekle', yon: 0, s: .35, gec: .22 }, { k: 'salto', gec: .16 }, { k: 'sevinc2', s: 2.6, yon: 0, gec: .3, ust: iki('acik', .3, 1.4) }],
  diz: y => [kosu(1.05, y, 'acik'), { poz: dizKay, s: 3.1, gec: .14, kayma: true }],
  yumruk: y => [kosu(.8, y), { k: 'sicra', a: .62, s: 1.35, yon: 0, donus: .4, gec: .2, ust: tek('yumruk', .2, .95) }, { k: 'bekle', yon: 0, s: 2.4, gec: .3, ust: (p, t, u, o) => { iki('asagi', .18, .8)(p, t, u, o); if (t > .8) iki('acik', .3)(p, t - .8, u, o); } }],
  burgu: y => [kosu(.45, y), { k: 'burgu', a: .55, s: 2.7, gec: .3 }, { k: 'sevinc4', yon: 0, s: 2, gec: .3, ust: tek('yumruk', .2, 1.8, 7) }],
  nese: y => [kosu(.4, y), { k: 'nese', a: .2, s: 3.6, gec: .3 }, { k: 'sevinc2', yon: 0, s: 2, gec: .3 }]
};
export const UZUNTU = [() => [{ k: 'bekle', s: 1.5, gec: .35, ust: iki('bas', .35) }, { poz: dizCok, s: 4, gec: .25 }], () => [{ poz: dizCok, s: 4.5, gec: .3 }], () => [{ k: 'uzgun', s: 3.8, gec: .4, ust: iki('bas', .5) }]];
export const KALECI = { kurtardi: [() => [{ k: 'sicra', a: .62, s: 1.35, gec: .3, yon: 0, ust: tek('yumruk', .2, .95) }, { k: 'bekle', s: 3, gec: .3, yon: 0, ust: iki('guc', .25) }], () => [{ k: 'bekle', s: 1.7, gec: .35, yon: 0, ust: tek('yumruk', .1, 1.6, 9) }, { k: 'sevinc2', s: 3, gec: .3, yon: 0 }], () => [{ k: 'sevinc2', s: 4, gec: .3, yon: 0 }]], yedi: [() => [{ k: 'uzgun', s: 6, gec: .4 }], () => [{ k: 'bekle', s: 6, gec: .4, ust: iki('bas', .5) }]] };

export const hizi = ad => { const c = klip[ad]; if (!c.v) { const i = c.o, e = c.o + (c.n - 1) * adim; c.v = Math.hypot(veri[e] - veri[i], veri[e + 2] - veri[i + 2]) / 20 / ((c.n - 1) / 30) / 100; } return c.v; };
/* ---- golü atana koşan takım arkadaşı ---- */
export class Arkadas extends Futbolcu {
  gel(x, z, gecik, yan) { this.kok.position.set(x, 0, z); Object.assign(this, { bekleme: gecik, yan, hal: 'kos', t: Math.random(), aktif: true, dz: null, gec: 1 }); this.kok.visible = false; }
  birak() { this.aktif = false; this.kok.visible = false; }
  adimAt(dt, hedef) {
    this.bakHedef = (this.bh ||= new V()).copy(hedef).setY(1.6); this.bakW = .7; if (!this.aktif) return; if ((this.bekleme -= dt) > 0) return; this.kok.visible = true; this.t += dt; const k = this.kok, hx = hedef.x + this.yan * .74, hz = hedef.z - .12, dx = hx - k.position.x, dz = hz - k.position.z, m = Math.hypot(dx, dz);
    const don = a => { k.rotation.y += (((a - k.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 9); };
    if (this.hal === 'kos') { const v = Math.min(5.2, 1.2 + m * 2.6); k.position.x += dx / m * Math.min(m, v * dt); k.position.z += dz / m * Math.min(m, v * dt); don(Math.atan2(dx, dz)); this.elR = KOSU; this.ft = (this.ft || this.t) + dt * v / (hizi('kos') * k.scale.y); ornekle('kos', this.ft, this.ham, true); this.ham[0] = this.ham[2] = 0; if (m < 1.6) iki('acik', .01)(this.ham, 1, 0, this); this.uygula(this.ham, dt); if (m < .12) { this.hal = 'sarıl'; this.t = 0; this.gecis(.25); this.klip = Math.random() < .5 ? 'sevinc4' : 'sevinc2'; } }
    else { this.elR = RAHAT; don(-this.yan * .55); ornekle(this.klip, this.t, this.ham, true); this.ham[0] = this.ham[2] = 0; this.ham[1] += Math.abs(Math.sin(this.t * 6.2 + this.yan)) * 7; const w = yum(0, .3, this.t); this.kol(this.ham, this.yan > 0 ? 'R' : 'L', ...KOL.omuz, w * .95); this.uygula(this.ham, dt); if (m > 1.1) { this.hal = 'kos'; this.gecis(.2); } else { k.position.x += dx * Math.min(1, dt * 4); k.position.z += dz * Math.min(1, dt * 4); } }
  }
}
