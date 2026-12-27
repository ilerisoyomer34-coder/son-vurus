// Beden fiziği: eller, kollar, bacaklar ve gövde; kendi vücudundan, yerden, direkten ve başka oyuncudan geçemez.
// Her uzuv iki kemikli bir zincirdir. Çarpışmalar kapsüllerle bulunur, konum tabanlı çözücüyle (PBD) kemik boyları korunarak itilir.
import * as T from 'three';
const V = T.Vector3, Q = T.Quaternion, _a = new V(), _b = new V(), _c = new V(), _d = new V(), _q = new Q(), _r = new Q();
export const ayar = { acik: true, engel: [] }; // engel: dünya kapsülleri [ax,ay,az,bx,by,bz,r] (metre), ör. kale direkleri
const oyuncular = new Set();
export const bedenEkle = f => oyuncular.add(f);
const itme = (P, r, K, n, cik) => { // noktayı bütün kapsüllerin dışına iten vektör
  cik.set(0, 0, 0); let en = 0;
  for (let i = 0; i < n; i++) { const k = K[i], ux = k[3] - k[0], uy = k[4] - k[1], uz = k[5] - k[2], L = ux * ux + uy * uy + uz * uz; let t = L > 1e-6 ? ((P.x - k[0]) * ux + (P.y - k[1]) * uy + (P.z - k[2]) * uz) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const x = P.x - k[0] - ux * t, y = P.y - k[1] - uy * t, z = P.z - k[2] - uz * t, m = Math.sqrt(x * x + y * y + z * z), R = r + k[6]; if (m < R && m > 1e-4) { const g = (R - m) / m; cik.x += x * g; cik.y += y * g; cik.z += z * g; if (R - m > en) en = R - m; } }
  if (P.y < r) { cik.y += r - P.y; if (r - P.y > en) en = r - P.y; } const m = cik.length(); if (m > en * 1.4) cik.multiplyScalar(en * 1.4 / m); return en;
};
const KOL = [[.3, 4], [.65, 3.8], [1, 3.6], [1.32, 4.6]], BAC = [[.5, 5], [1, 4.4]];
function uzuv(J0, J1, J2, orn, r1, K, n, yn) { // J0 sabit; J1 dirsek/diz, J2 bilek
  const l1 = J0.distanceTo(J1), l2 = J1.distanceTo(J2); let enb = 0;
  for (let it = 0; it < 7; it++) {
    let e = 0, x = itme(J1, r1, K, n, _c); if (x > 0) { J1.add(_c); e = x; }
    for (const [t, r] of orn) { _b.copy(J1).lerp(J2, t); x = itme(_b, r, K, n, _c); if (x > .02) { e = Math.max(e, x); const w2 = Math.min(1, t), w1 = 1 - w2, s = 1 / (w1 * w1 + w2 * w2); J1.addScaledVector(_c, w1 * s); J2.addScaledVector(_c, w2 * s); } }
    J1.sub(J0).setLength(l1).add(J0); J2.sub(J1).setLength(l2).add(J1); if (!it) enb = e; if (e < .05) break;
  }
  return enb;
}
export function bedenCoz(f, p, dt) {
  const { at, O, Ri } = f.v, W = f.fq, C = f.fp, no = f.no, N = at.length, kok = f.kok, S = kok.scale.y, ay = kok.scale.x < 0 ? -1 : 1, ca = Math.cos(kok.rotation.y), sa = Math.sin(kok.rotation.y), px = kok.position.x, pz = kok.position.z, py = kok.position.y;
  const fk = () => { for (let i = 0; i < N; i++) { const q = 3 + i * 4; W[i].set(p[q], p[q + 1], p[q + 2], p[q + 3]); if (at[i] < 0) C[i].set(p[0], p[1], p[2]); else { W[i].premultiply(W[at[i]]); C[i].copy(O[i]).applyQuaternion(W[at[i]]).add(C[at[i]]); } } }; fk();
  const B = f.bd ||= { K: Array.from({ length: 40 }, () => new Float32Array(7)), D: Array.from({ length: 11 }, () => new Float32Array(7)), kal: 0, u: {}, ix: 0, iz: 0 }; if (!B.kayit) { B.kayit = true; bedenEkle(f); }
  const yon = (i, x, y, z, c) => c.set(x, y, z).applyQuaternion(_q.copy(W[i]).multiply(Ri[i])), kap = (k, a, b, r) => { k[0] = a.x; k[1] = a.y; k[2] = a.z; k[3] = b.x; k[4] = b.y; k[5] = b.z; k[6] = r; };
  const K = B.K; let n = 0;
  // 1) gövde yere ve direğe gömülmez
  const G = [[no.Pelvis, 9.5, 0], [no.Spine2, 12.5, 0], [no.Head, 9.5, 9]]; let kal = 0; for (const [i, r, u] of G) { yon(i, 0, u, 0, _a).add(C[i]); if (_a.y < r) kal = Math.max(kal, r - _a.y); }
  B.kal += (kal - B.kal) * (1 - Math.exp(-dt * (kal > B.kal ? 50 : 10))); if (B.kal > .05) { p[1] += B.kal; for (const c of C) c.y += B.kal; }
  const yerel = (k, w) => { for (const o of [0, 3]) { const x = (w[o] - px) * 100 / S, y = (w[o + 1] - py) * 100 / S, z = (w[o + 2] - pz) * 100 / S; k[o] = (x * ca - z * sa) * ay; k[o + 1] = y; k[o + 2] = z * ca + x * sa; } k[6] = w[6] * 100 / S; };
  // 2) kendi gövdesi: yan yana iki kapsül, baş, uyluklar, baldırlar
  const govde = (s, e) => { yon(no.Pelvis, 7 * s, -4, .5, _a).add(C[no.Pelvis]); yon(no.Spine2, 8 * s, 9, 0, _b).add(C[no.Spine2]); kap(K[n++], _a, _b, 10.8 + e); };
  govde(1, 0); govde(-1, 0); yon(no.Head, 0, 9, 2, _a).add(C[no.Head]); kap(K[n++], C[no.Head], _a, 9.2);
  for (const s of ['L_', 'R_']) { _a.copy(C[no[s + 'Thigh']]).lerp(C[no[s + 'Calf']], .12); kap(K[n++], _a, C[no[s + 'Calf']], 7.4); kap(K[n++], C[no[s + 'Calf']], C[no[s + 'Foot']], 5); }
  const kendi = n;
  // 3) çevre: direkler ve yakındaki oyuncular
  for (const w of ayar.engel) { if (Math.abs(w[0] - px - p[0] * .01) > 3 && Math.abs(w[3] - px - p[0] * .01) > 3 || Math.abs(w[2] - pz) > 3) continue; if (n < 36) yerel(K[n++], w); }
  for (const o of oyuncular) { if (o === f || !o.kok.visible || !o.bd?.hazir) continue; const w = o.bd.D[0], X = w[0] - (B.gx ?? px), Z = w[2] - (B.gz ?? pz); if (X * X + Z * Z > 2.6) continue; for (const d of o.bd.D) if (n < 40) yerel(K[n++], d); }
  // 4) uzuvları çöz, düzeltmeyi zamanda yumuşat
  let enb = 0; const lying = p[1] < 58;
  for (const [ad, u, m, l, orn, r1] of [['LK', 'L_UpperArm', 'L_Forearm', 'L_Hand', KOL, 4.4], ['RK', 'R_UpperArm', 'R_Forearm', 'R_Hand', KOL, 4.4], ...(lying || n > kendi ? [['LB', 'L_Thigh', 'L_Calf', 'L_Foot', BAC, 5.4], ['RB', 'R_Thigh', 'R_Calf', 'R_Foot', BAC, 5.4]] : [])]) {
    const iu = no[u], im = no[m], il = no[l], st = B.u[ad] ||= { a: new V(), b: new V() }, J0 = C[iu], J1 = (st.J1 ||= new V()).copy(C[im]), J2 = (st.J2 ||= new V()).copy(C[il]), bacak = ad[1] === 'B', KK = bacak ? K.slice(kendi, n) : K; const x = uzuv(J0, J1, J2, orn, r1, KK, bacak ? n - kendi : n); enb = Math.max(enb, x);
    J1.sub(C[im]); J2.sub(C[il]); for (const [h, j] of [[st.a, J1], [st.b, J2]]) h.lerp(j, 1 - Math.exp(-dt * (j.lengthSq() > h.lengthSq() ? 48 : 13)));
    if (st.a.lengthSq() + st.b.lengthSq() < .01) continue; const l1 = J0.distanceTo(C[im]), l2 = C[im].distanceTo(C[il]); J1.copy(C[im]).add(st.a).sub(J0).setLength(l1).add(J0); J2.copy(C[il]).add(st.b).sub(J1).setLength(l2).add(J1);
    const wl = _r.copy(W[il]); _q.setFromUnitVectors(_a.subVectors(C[im], J0).normalize(), _b.subVectors(J1, J0).normalize()); W[iu].premultiply(_q); _q.setFromUnitVectors(_a.subVectors(C[il], C[im]).normalize(), _b.subVectors(J2, J1).normalize()); W[im].premultiply(_q); if (!bacak) W[il].premultiply(_q); C[im].copy(J1); C[il].copy(J2);
    for (const i of [iu, im, il]) _q.copy(W[at[i]]).invert().multiply(W[i]).toArray(p, 3 + i * 4);
    if (!bacak) { const o = no[l]; const e = _b.subVectors(J2, J1).normalize(); if (J2.y + e.y * 8 < 3) { /* parmak ucu yerde: bilek kalkar */ const k = Math.min(.9, (3 - J2.y - e.y * 8) / 8); _d.set(e.z, 0, -e.x); if (_d.lengthSq() > .01) { _q.setFromAxisAngle(_d.normalize(), -k); W[o].premultiply(_q); _q.copy(W[at[o]]).invert().multiply(W[o]).toArray(p, 3 + o * 4); } } }
  }
  B.gir = enb;
  // 5) bu oyuncunun dünya kapsülleri: başkaları buna çarpar
  const dn = (v, o, d) => { const X = v.x * ay * S / 100, Z = v.z * S / 100; d[o] = X * ca + Z * sa + px; d[o + 1] = v.y * S / 100 + py; d[o + 2] = Z * ca - X * sa + pz; }, D = B.D; let j = 0; const ekle = (a, b, r) => { dn(a, 0, D[j]); dn(b, 3, D[j]); D[j++][6] = r * S / 100; };
  for (const s of [1, -1]) { yon(no.Pelvis, 7 * s, -4, .5, _a).add(C[no.Pelvis]); yon(no.Spine2, 8 * s, 9, 0, _b).add(C[no.Spine2]); ekle(_a, _b, 10.8); } yon(no.Head, 0, 9, 2, _a).add(C[no.Head]); ekle(C[no.Head], _a, 9.2);
  for (const s of ['L_', 'R_']) { ekle(C[no[s + 'Thigh']], C[no[s + 'Calf']], 7.4); ekle(C[no[s + 'Calf']], C[no[s + 'Foot']], 5); ekle(C[no[s + 'UpperArm']], C[no[s + 'Forearm']], 4.4); ekle(C[no[s + 'Forearm']], C[no[s + 'Hand']], 3.8); }
  B.gx = D[0][0]; B.gz = D[0][2]; B.hazir = true;
}
