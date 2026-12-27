// Sevinç, üzüntü ve kaleci tepkileri: hareket yakalama + el koreografisi
import * as T from 'three';
import { yum, EL } from './AnimationController.js';
const V = T.Vector3, Q = T.Quaternion, Y = new V(0, 1, 0), Z = new V(0, 0, 1);
/* ---- sevinç ve üzüntü koreografileri ---- */
export const KOL = { // [üst kol, ön kol] göğse göre
  acik: [[1, .22, .12], [1, .34, .1]], yumruk: [[.3, 1, .25], [.05, 1, .12]], gok: [[.35, 1, .1], [.12, 1, .05]], guc: [[1, .12, .15], [.12, 1, .1]], bas: [[.86, .34, .4], [-.8, .56, -.16]], asagi: [[.55, -1, .1], [.6, -1, .25]], yuz: [[.35, .1, .9], [-.75, .75, .25]],
  kulak: [[.86, .22, .2], [-.5, .84, .12]], sus: [[.42, -.4, .72], [-.52, .8, .2]], kalp: [[.5, .12, .82], [-.72, .66, .12]], kavusuk: [[.34, -.84, .42], [-.93, .16, .34]], omuz: [[1, .2, .12], [.86, .2, .42]], ileri: [[.35, .25, .95], [.25, .35, .95]]
};
export const iki = (ad, gir = .2, cik = 99) => (p, t, u, o) => { const w = yum(0, gir, t) * (1 - yum(cik, cik + .2, t)); if (w > .01) for (const s of 'LR') { const f = s === 'L' ? 0 : 1.7, n = Math.sin(t * 2.6 + f) * .06 + Math.sin(t * 5.3 + f * 2) * .025, m = Math.sin(t * 3.4 + f + 1) * .05, A = KOL[ad]; o.kol(p, s, [A[0][0], A[0][1] + n, A[0][2] + m], [A[1][0] - m, A[1][1] + n * 1.3, A[1][2] + n], w); if (w > .35) o.elH[s] = EL[ad]; } };
export const tek = (ad, gir, cik, pompa = 0) => (p, t, u, o) => { const w = yum(gir, gir + .16, t) * (1 - yum(cik, cik + .2, t)); if (w < .01) return; if (w > .35) o.elH.R = EL[ad]; const k = pompa ? Math.abs(Math.sin(t * pompa)) : 1, a = KOL[ad]; o.kol(p, 'R', [a[0][0], a[0][1] * (.45 + .55 * k), a[0][2] + (1 - k) * .5], a[1], w); };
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

