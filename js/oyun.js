// Son Vuruş: oyun akışı, top fiziği, kontroller, kameralar ve menüler
import * as T from 'three';
import { sahne, kamera, renderer, KALE, stadyumYukle, taraftarYukle, tribun, takimRenk, ledYaz, fileAdim, fileSinir, fileMat, havaAyarla, hava, kaliteAyarla, kalite, boyut, sahneAdim, konfeti, zaman, cimSac, fileSars, fileDalga, tavanSinir } from './sahne.js';
import { bedenAyar, Futbolcu, Kaleci, oyuncuYukle, KLIP, POZ, yum, karistir, SEVINC, UZUNTU, KALECI, Arkadas } from './oyuncu.js';
import * as ses from './ses.js';
import { kariyerKur } from './kariyer.js';
const V = T.Vector3, $ = s => document.querySelector(s), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), kis = (x, a, b) => Math.min(b, Math.max(a, x)), gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random()), sec = l => l[Math.random() * l.length | 0];
const TRK = ['BYZ', 'KRF', 'ABK', 'EGD'], BY = (s, t) => s.toLocaleUpperCase(TRK.includes(t.kisaltma) ? 'tr' : 'en'); let zirve = null;
const kac = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const NOKTA = new V(0, .11, 11), TR = .11;
document.body.replaceChild(renderer.domElement, $('#c')); renderer.domElement.id = 'c';

/* ---------- KAYIT ---------- */
const kayit = { kontrol: 'kaydir', zorluk: 'orta', hava: 'gece', takim: 'BYZ', rakip: 'KRF', kalite: matchMedia('(pointer:coarse)').matches ? 1 : 2, tekrar: true, rekor: 0, muzik: .55, tribun: .9, spiker: 1, kupa: null, kupalar: 0 };
try { Object.assign(kayit, JSON.parse(localStorage.getItem('sonvurus') || '{}')); } catch { }
const kaydet = () => { try { localStorage.setItem('sonvurus', JSON.stringify(kayit)); } catch { } };
const sesKur = () => { Object.assign(ses.ayar, { muzik: kayit.muzik, tribun: kayit.tribun, spiker: kayit.spiker }); ses.sesAyarla(); };

/* ---------- TAKIMLAR ---------- */
let takimlar = []; const takim = k => takimlar.find(t => t.kisaltma === k);
const DESEN = { BYZ: 'capraz', KRF: 'cubuk', ABK: 'omuz', EGD: 'bant', RTC: 'yarim', NGU: '', RAC: 'ince', DKL: 'zikzak' }, KKIT = { BYZ: ['#b8e01f', '#14181a'], KRF: ['#f58a1f', '#14181a'], ABK: ['#f2d21b', '#14181a'], EGD: ['#f04e98', '#1a1420'], RTC: ['#7b3fd1', '#ffffff'], NGU: ['#23b7d9', '#0e2a33'], RAC: ['#101418', '#f2c230'], DKL: ['#e8413a', '#ffffff'] };
const TEN = ['#ffffff', '#f3e2d4', '#e9d0bb', '#cfa98a', '#a97c5c', '#7c553c', '#5f3f2d'];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function gorunum(t, o, kaleci) {
  const h = hash(o.id), ten = t.kisaltma === 'DKL' ? TEN[4 + h % 3] : t.kisaltma === 'RTC' ? TEN[1 + h % 5] : t.kisaltma === 'NGU' ? TEN[[0, 1, 0, 4][h % 4]] : TEN[h % 4], k = KKIT[t.kisaltma];
  const iki = t.kisaltma === 'DKL' ? h % 5 > 1 : t.kisaltma === 'RTC' ? h % 2 : h % 9 === 4; return { model: iki ? 2 : 1, yuz: iki ? 0 : (h >>> 3) % 6, kafa: iki ? 0 : [0, 1, 3, 5, 6, 7, 8, 0, 1, 5, 4, 6][(h >>> 5) % (t.kisaltma === 'NGU' ? 7 : 12)], ten, a: kaleci ? k[0] : t.forma.ana, b: kaleci ? k[1] : t.forma.ikinci, desen: kaleci ? '' : DESEN[t.kisaltma], no: o.no, ad: o.kah ? o.ad.toLocaleUpperCase('tr') : BY(o.ad.split(' ').slice(1).join(' '), t), kisa: t.kisaltma, kaleci: !!kaleci, ters: !kaleci && o.ayak === 'sol', boy: o.boyCm, sort: t.kisaltma === 'RAC' ? '#ffffff' : undefined, ...(o.kah || {}) };
}
const atanlar = t => t.oyuncular.filter(o => o.mevki !== 'KL').sort((a, b) => b.ozellikler.sut - a.ozellikler.sut), kaleciOf = t => t.oyuncular.find(o => o.mevki === 'KL');
const arma = t => `<svg viewBox="0 0 40 44"><path d="M3 3h34v20c0 11-10 16-17 19C13 39 3 34 3 23z" fill="${t.forma.ana}" stroke="${t.forma.ana === '#FFFFFF' ? '#6A3FA0' : '#101613'}" stroke-width="2"/><path d="M4 4h32v9H4z" fill="${t.forma.ikinci}"/><text x="20" y="28" font-size="12" font-weight="900" text-anchor="middle" fill="${t.forma.ana === '#FFFFFF' ? '#6A3FA0' : '#fff'}">${t.kisaltma}</text></svg>`;

/* ---------- TOP ---------- */
const top = { bir: 0, ez: 0, en: new V(0, 0, 1), kn: 0, p0: new V(), c: new V(), m: null, p: NOKTA.clone(), v: new V(), w: new V(), egri: 0, canli: false, gol: null, tut: false, t: 0, direk: 0, dokun: null, gecti: null };
const TOPR = { a: { value: new T.Vector3(.78, .05, .035) }, b: { value: new T.Vector3(.03, .035, .045) } }, topRenk = n => { TOPR.a.value.set(...[[.78, .05, .035], [.1, .35, .9], [.03, .035, .045], [.95, .8, .3]][n]); TOPR.b.value.set(...[[.03, .035, .045], [.02, .05, .2], [.9, .28, .02], [.62, .4, .06]][n]); };
async function topYap() {
  const d = await (await fetch('model/top.json')).json(), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d.v, 3)); g.setIndex(d.i); g.computeVertexNormals();
  const m = new T.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35, clearcoatRoughness: .4 }); const G = (1 + 5 ** .5) / 2, P = []; for (const s of [1, -1]) for (const t of [1, -1]) for (let k = 0; k < 3; k++) { const a = [0, s, t * G], v = new V(a[(3 - k) % 3], a[(4 - k) % 3], a[(5 - k) % 3]).normalize(); P.push(`vec3(${v.toArray().map(x => x.toFixed(5))})`); }
  m.onBeforeCompile = s => { s.uniforms.tR1 = TOPR.a; s.uniforms.tR2 = TOPR.b; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 tR1,tR2;const vec3 PT[12]=vec3[12](' + P.join() + ');').replace('#include <color_fragment>', `vec3 q=normalize(vO);float b=0.;vec3 pn=PT[0];for(int i=0;i<12;i++){float x=dot(q,PT[i]);if(x>b){b=x;pn=PT[i];}}float a=acos(min(b,1.));float r=length(vO);float dik=smoothstep(.965,.985,r);vec3 cc=vec3(.93);cc=mix(tR2,cc,smoothstep(.335,.345,a));cc=mix(cc,tR1,(1.-smoothstep(.012,.02,abs(a-.43))));diffuseColor.rgb=cc*mix(.35,1.,dik);`); };
  top.m = new T.Mesh(g, m); top.m.matrixAutoUpdate = false; top.m.castShadow = true; sahne.add(top.m); topKoy();
}
function topKoy() { top.p.copy(NOKTA); top.v.set(0, 0, 0); top.w.set(0, 0, 0); Object.assign(top, { canli: false, gol: null, tut: false, t: 0, direk: 0, dokun: null, gecti: null, egri: 0, dis: false, file: false, bir: 0, ez: 0, kn: 0 }); top.p0.copy(top.p); top.m.position.copy(top.p); top.m.quaternion.setFromEuler(new T.Euler(.4, .7, .2)); }
/* Hava: sürüklenme hızla değişir (kritik hız ~12 m/s), Magnus gerçek 3B dönüşten gelir, dönüşsüz sert şut hafifçe oynar */
const H = 1 / 240, _s = new V(), _n1 = new V(), _n2 = new V();
const ivme = (v, w, a, kn = 0, t = 0) => { const s = v.length() || 1, u = kis((s - 8) / 8, 0, 1), cd = .42 - .23 * u * u * (3 - 2 * u); a.copy(v).multiplyScalar(-.0535 * cd * s); _s.crossVectors(w, v); const m = _s.length(), en = .0235 * s * s; if (m > 1e-4) a.addScaledVector(_s, Math.min(.0058, en / m)); if (kn) { a.x += kn * Math.sin(t * 17); a.y += kn * .5 * Math.sin(t * 13 + 1); } a.y -= 9.81; return a; };
const donus = (hiz, egri, pan) => pan ? new V(26, -egri * 30, 0) : new V(hiz > 27 ? -26 * (hiz - 27) / 5 - 8 : 14 - (hiz - 16) * 2, -egri * 69, 0); // yerden kesilen topa geri, sert şuta öne dönüş
function coz(hx, hy, hiz, egri, pan) { // hedefe giden ilk hızı bul: oyundakiyle aynı adım ve aynı hava
  const v = new V(hx, hy - TR, -11).normalize().multiplyScalar(hiz), a = new V(), p = new V(), u = new V(), w0 = donus(hiz, egri, pan), w = new V(), kn = !pan && hiz > 25 && Math.abs(egri) < .12 ? (hx > 0 ? 1 : -1) * 3.2 : 0; let sure = .5; const sn = Math.exp(-.25 * H);
  for (let k = 0; k < 16; k++) { p.copy(NOKTA); u.copy(v); w.copy(w0); let t = 0; while (p.z > 0 && t < 3) { ivme(u, w, a, kn, t); u.addScaledVector(a, H); p.addScaledVector(u, H); w.multiplyScalar(sn); t += H; } sure = t; v.x += (hx - p.x) / t * .9; v.y += (hy - p.y) / t * .9; const s = hiz / Math.hypot(v.x, v.z, Math.min(v.y, hiz * .5)); v.x *= s; v.z *= s; }
  return { v, sure, w: w0, kn };
}
function carp(n, e, mu) { // yüzeye çarpma: sekme + sürtünme; dönüş hıza, hız dönüşe geçer (içi boş küre)
  const { v, w } = top, q = v.dot(n); if (q >= 0) return 0; const jn = -(1 + e) * q; v.addScaledVector(n, jn); surt(n, mu * jn); return -q;
}
function surt(n, en) { const { v, w } = top; _n1.copy(n).multiplyScalar(-TR); _n2.crossVectors(w, _n1).add(v); _n2.addScaledVector(n, -_n2.dot(n)); const m = _n2.length(); if (m < 1e-5) return; const j = -Math.min(en, .4 * m) / m; _n2.multiplyScalar(j); v.add(_n2); w.add(_n1.cross(_n2).multiplyScalar(1.5 / (TR * TR))); }
const ezil = (n, g) => { const e = kis(g * .011, 0, .3); if (e > top.ez * .8) { top.ez = e; top.ezT = 0; top.en.copy(n); } };
const _m1 = new T.Matrix4(), _m2 = new T.Matrix4(), _q1 = new T.Quaternion(), _y = new V(0, 1, 0);
function topCiz() { // çarpma anında top yüzey yönünde yassılır
  const m = top.m, e = top.ez * Math.exp(-(top.ezT || 0) * 26) * Math.cos((top.ezT || 0) * 62), k = 1 - e, g = 1 + e * .45; m.matrix.makeRotationFromQuaternion(m.quaternion); if (Math.abs(e) > .004) { _q1.setFromUnitVectors(_y, top.en); _m1.makeRotationFromQuaternion(_q1); _m2.copy(_m1).transpose(); m.matrix.premultiply(_m2).premultiply(_m2.makeScale(g, k, g)).premultiply(_m1); } m.matrix.premultiply(_m2.makeScale(TR, TR, TR)).setPosition(m.position); m.matrixWorldNeedsUpdate = true;
}
const _a = new V(), _d = new V(), _e = new V();
const enYakin = (p, a, b, c) => { _d.subVectors(b, a); const t = kis(_e.subVectors(p, a).dot(_d) / (_d.lengthSq() || 1), 0, 1); return c.copy(a).addScaledVector(_d, t); };
const direkler = [[new V(-3.72, 0, 0), new V(-3.72, 2.5, 0)], [new V(3.72, 0, 0), new V(3.72, 2.5, 0)], [new V(-3.72, 2.5, 0), new V(3.72, 2.5, 0)]], _c = new V();
let kapsul = []; bedenAyar.engel = direkler.map(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z, KALE.r]);
function topAdim(dt) {
  top.ezT = (top.ezT || 0) + dt; if (!top.canli) return; if (top.tut) { const e = kale.yer('Bip01_L_Hand').add(kale.yer('Bip01_R_Hand')).multiplyScalar(.5); const go = kale.yer('Bip01_Spine2'); e.addScaledVector(e.clone().sub(go).normalize(), .1); top.p.lerp(e, 1 - Math.exp(-dt * 30)); top.p.y = Math.max(TR, top.p.y); top.p0.copy(top.p); top.v.set(0, 0, 0); top.w.multiplyScalar(Math.exp(-dt * 14)); }
  else for (top.bir += dt; top.bir >= H; top.bir -= H) { top.p0.copy(top.p); topKare(H); if (top.tut) { top.bir = 0; break; } }
  const s = top.w.length(); if (s > .05) top.m.quaternion.premultiply(_q1.setFromAxisAngle(_c.copy(top.w).divideScalar(s), Math.min(s, 95) * dt)).normalize();
}
const YUKARI = new V(0, 1, 0);
function topKare(h) { // sabit adım: her telefonda aynı fizik
  const z0 = top.p.z, { p, v, w } = top, islak = hava === 'yagmur'; ivme(v, w, _a, top.dokun || top.gecti || top.direk || top.yer ? 0 : top.kn, top.t); if (top.gol) { _a.y = -9.81; } v.addScaledVector(_a, h); p.addScaledVector(v, h); w.multiplyScalar(1 - .25 * h); top.t += h;
  if (p.y < TR) {
    p.y = TR; const g = -v.y; if (g > .55) { top.yer = true; carp(YUKARI, islak ? kis(.5 - g * .012, .36, .5) : kis(.66 - g * .014, .46, .66), islak ? .24 : .5); if (g > 2) { ezil(YUKARI, g * .8); cimSac(p.x, p.z, islak ? 5 : 2, v.x * .06, v.z * .06); } }
    else { if (v.y < 0) v.y = 0; surt(YUKARI, (islak ? .24 : .5) * 9.81 * h); const m = Math.hypot(v.x, v.z), y = Math.max(0, m - (islak ? .75 : 1.15) * h - m * .16 * h); if (m > 0) { v.x *= y / m; v.z *= y / m; } if (y < .02) w.multiplyScalar(.9); } // yuvarlanma direnci
    w.y *= 1 - 2.2 * h;
  }
  for (const [a, b] of direkler) { enYakin(p, a, b, _c); _d.subVectors(p, _c); const m = _d.length(); if (m < TR + KALE.r) { _d.divideScalar(m || 1); p.copy(_c).addScaledVector(_d, TR + KALE.r); const q = carp(_d, .64, .3); if (q > 0) ezil(_d, q); if (q > 2) { fileSars(q / 22); top.direk = a.y > 1 ? 2 : 1; top.dir_t = top.t; ses.cal('direk', kis(q / 16, .3, 1.1)); } } }
  if (p.z < 2 && p.z > -1.4) for (const [a, b, r, tur] of kapsul) { enYakin(p, a, b, _c); _d.subVectors(p, _c); const m = _d.length(), R = r + TR + (tur === 'el' && kaleInsan ? .07 : 0); if (m < R) { _d.divideScalar(m || 1); if (_d.z < .25) { _d.z = .25 + Math.abs(_d.z) * .4; _d.normalize(); } const q = v.dot(_d), ilk = !top.dokun; if (ilk) { top.dokun = tur; top.dok_t = top.t; ses.cal('eldiven', .9); titre(25); if (tur === 'el' && v.length() < 24 && Math.random() < .42) { top.tut = kale.tuttu = true; return; } } p.copy(_c).addScaledVector(_d, R); if (q < 0) { ezil(_d, -q); surt(_d, -q * .5); v.addScaledVector(_d, -(tur === 'el' ? 1.28 : 1.45) * q); v.multiplyScalar(tur === 'el' ? .5 : .72); if (ilk) { v.x += Math.sign(p.x || 1) * rnd(1, 4); v.y += rnd(.5, 2.5); w.x += rnd(-14, 14); w.z += rnd(-14, 14); } } } }
  if (!top.gecti && z0 >= -.02 && p.z < -.02) { top.gecti = { x: p.x, y: p.y }; const ic = Math.abs(p.x) < KALE.en && p.y < KALE.boy; if (ic) { top.gol = true; top.hizG = v.clone(); } else top.dis = true; }
  if (top.gol) { // ağ: gerildikçe sertleşir, enerjiyi yutar, geri fırlatmaz; top ağdan süzülüp düşer
    let t = 0; const ag = (d, x, y, z) => { t = 1; const hn = v.x * x + v.y * y + v.z * z, k = 190 * d + 760 * d * d, c = hn > 0 ? 15 : 4.5; const e = (k - hn * c) * h; v.x += x * e; v.y += y * e; v.z += z * e; };
    const zs = -fileSinir(p.y) + .06, eg = .42; if (p.z < zs) ag(zs - p.z, 0, 0, 1); if (Math.abs(p.x) > KALE.en - .07) ag(Math.abs(p.x) - KALE.en + .07, -Math.sign(p.x), 0, 0); const tv = tavanSinir(p.x, p.z) - .07; if (p.y > tv) ag(p.y - tv, 0, -1, 0);
    if (t) { const f = Math.exp(-2.6 * h); v.x *= f; v.y *= v.y > 0 ? Math.exp(-7 * h) : Math.exp(-1.2 * h); w.multiplyScalar(Math.exp(-5 * h)); if (!top.file) { top.file = true; ses.cal('file', 1.1); fileDalga(p, _d.copy(top.hizG || v)); } } if (p.z > -.25 && v.z > 0) v.z *= -.15;
  } else if (top.dis) { if (p.z < -3.72 && p.y < 1.5 && v.z < 0) v.z *= -.4; if (p.z < -9 && v.z < 0) { v.multiplyScalar(.3); v.z *= -1; } if (p.z < .2 && p.z > -fileSinir(p.y) - .1 && Math.abs(p.x) > 3.6 && Math.abs(p.x) < 3.9 && p.y < 2.4) v.x += Math.sign(p.x) * 60 * h; }
}
const titre = ms => { try { navigator.vibrate?.(ms); } catch { } };

const vurus = s => { top.egri = s.falso; top.kn = s.kn; top.yer = false; top.bir = 0; top.p0.copy(top.p); top.w.copy(s.w); ezil(_c.copy(s.v).normalize(), s.hiz * .95); };

/* ---------- OYUNCULAR ---------- */
let atan, kale, kaleInsan = false; const SUT = { sutA: 1, sutB: 1 };
const atis = { klip: 'sutA', t: 0, durum: 'bekle', ofs: [0, 0], F0: 14, ayna: 1 };
function atanKur(t, o) {
  const g = gorunum(t, o); atan.giydir(g); atis.klip = sec(Object.keys(SUT)); const c = KLIP()[atis.klip]; atis.k = c.k / 30; atis.ayna = g.ters ? -1 : 1; const b = atan.boy / 100;
  atan.kok.rotation.y = Math.PI; atan.kok.position.set(c.toe[0] * b * atis.ayna, 0, NOKTA.z + (c.toe[2] + 13) * b); // ayak ucu topa denk gelir
  atis.F0 = 12 / 30; const f = new Float32Array(POZ); atan.klipOyna(atis.klip, atis.F0, 0); f.set(atan.ham); atis.ofs = [f[0], f[2]]; atis.durum = 'bekle'; atis.t = rnd(3); atan.gec = 1; atan.dz = null; atis.yer = atan.kok.position.clone(); atanAdim(0);
}
const kalePt = new V(1.6, 1.1, 0), KOSU_EL = [.3, .42, .48, .52, .56], RAHAT_EL = [.18, .3, .36, .42, .48];
function atanAdim(dt) {
  { const z = atan.dz, a = z && z.l[z.i]; atan.bakW = .75; atan.bakHedef = a ? (a.yon === 0 && !a.don && /bekle|sevinc/.test(a.k || '') ? kamera.position : null) : atis.durum === 'bekle' ? (top.canli || Math.sin(atis.t * .8) < .35 ? top.p : kalePt) : atis.durum === 'sut' && !atis.vurdu ? top.p : null; if (atis.durum === 'sut') atan.bakW = .45; atan.elR = z ? atan.elR : atis.durum === 'sut' ? KOSU_EL : RAHAT_EL; }
  atis.t += dt; if (atan.dz) { atan.dizAdim(dt); const z = atan.dz; if (z.l[z.i].kayma && z.t < 1.5 && z.t > .15) { const q = atan.yer('Bip01_L_Calf'); cimSac(q.x, q.z, 1, 0, 0, .7); } return; } if (atis.durum === 'bekle') atan.klipOyna('bekle', atis.t, dt, true, atis.ofs);
  else if (atis.durum === 'sut') { const c = KLIP()[atis.klip], t = atis.F0 + atis.t * atis.hiz; atan.klipOyna(atis.klip, t, dt); if (!atis.vurdu && t >= atis.k) { atis.vurdu = true; atis.olay?.(); } if (t > (c.n - 2) / 30) { atis.ofs = [atan.ham[0], atan.ham[2]]; atan.gecis(.5); atis.durum = 'bekle'; atis.t = 0; } }
  else atan.klipOyna(atis.durum, atis.t, dt, true, atis.ofs);
}
function kos() { atan.gecis(.35); atis.durum = 'sut'; atis.t = 0; atis.hiz = 1.12; atis.vurdu = atis.sek = false; }
const vurusaKalan = () => atis.durum === 'sut' && !atis.vurdu ? (atis.k - atis.F0) / atis.hiz - atis.t : 0;
// golü atana koşan arkadaşlar: takım başına iki kişi
const arkadas = [[], []];
function arkadasKur() { if (!kayit.kalite) return arkadas.flat().forEach(a => a.birak()); mac.t.forEach((t, i) => { const l = atanlar(t).slice(-2); l.forEach((o, k) => { const a = arkadas[i][k] ||= new Arkadas(sahne); a.giydir({ ...gorunum(t, o), ters: false }); a.birak(); }); }); }
function arkadasGelsin(i) { if (!kayit.kalite) return; const q = atan.yer('Bip01'), y = kam.yan || 1; arkadas[i].forEach((a, k) => a.gel(q.x + y * (k ? 9.5 : -5), q.z + (k ? -3.4 : 1.5), 1.1 + k * .45, k ? y : -y)); }
const IMZA = {}; // her oyuncunun sevdiği bir sevinç var
function sevincSec(o) { const l = Object.keys(SEVINC).filter(k => (k !== 'yagmurda' || hava === 'yagmur') && !sonSevinc.includes(k)); IMZA[o.id] ||= Object.keys(SEVINC)[hash(o.id + 'x') % Object.keys(SEVINC).length]; const k = hava === 'yagmur' && Math.random() < .3 && l.includes('yagmurda') ? 'yagmurda' : l.includes(IMZA[o.id]) && Math.random() < .5 ? IMZA[o.id] : sec(l); sonSevinc.push(k); if (sonSevinc.length > 7) sonSevinc.shift(); return k; }
const atanOyna = k => { atan.dz = null; atan.gecis(.3); atis.durum = k; atis.t = 0; };

/* ---------- KAMERA ---------- */
const kam = { p: new V(0, 3, 20), l: new V(0, 1, 0), hp: new V(0, 3, 20), hl: new V(0, 1, 0), hiz: 4, fov: 40, en: 14, mod: 'menu', t: 0, sars: 0 };
function kamKur(mod, kes) { kam.mod = mod; kam.t = 0; kam.kes = kes; kamHedef(0); if (kes) { kam.p.copy(kam.hp); kam.l.copy(kam.hl); kam.fovS = kam.fov; } }
const dikey = () => innerWidth < innerHeight;
function kamHedef(dt) {
  kam.t += dt; const t = kam.t, d = dikey(); let en = 14, enaz = 30; kam.hiz = 4;
  if (kam.mod.startsWith('k_')) [en, enaz] = zirve.kamera(kam, dt); else switch (kam.mod) {
    case 'menu': kam.hp.set(Math.sin(t * .16) * 1.5 + (d ? .1 : -1.3), 1.05 + Math.sin(t * .11) * .15, 11.9); kam.hl.set(d ? .1 : -.95, d ? 1.34 : 1.2, 7.5); en = 8; enaz = 32; break;
    case 'tanitim': { const k = t / 6; kam.hp.set(-26 + 40 * k, 13 - 8 * k, 42 - 18 * k); kam.hl.set(0, 5 - 3 * k, -4); en = 12; enaz = 44; kam.hiz = 2.4; break; }
    case 'sut': kam.hp.set(-.15, 2.05, 19.3); kam.hl.set(-.05, 1.35, 0); en = 12.7; enaz = 27; kam.hiz = 5; break;
    case 'takip': kam.hp.set(.1, 1.95, 17.6); kam.hl.set(top.p.x * .3, 1.25 + top.p.y * .15, 0); en = 12.6; enaz = 27; kam.hiz = 4; break;
    case 'kaleci': kam.hp.set(0, 5.3, -10.8); kam.hl.set(0, d ? 2.3 : 1.2, 1.5); en = 20.5; enaz = 34; kam.hiz = 5; break;
    case 'atanYuz': { const q = atan.yer('Bip01_Neck'); kam.hp.set(q.x + 1.6 - t * .12, 1.5, q.z - 3.1); kam.hl.set(q.x, 1.35, q.z); en = 8.5; enaz = 32; kam.hiz = 3; break; }
    case 'kaleYuz': { const q = kale.yer('Bip01_Spine1'); kam.hp.set(q.x * .75 + .9 - t * .12, 1.05, q.z + 4.5 - Math.min(.8, t * .2)); kam.hl.set(q.x, kis(q.y * .6 + .45, .65, 1.4), q.z); en = 11; enaz = 32; kam.hiz = 3; break; }
    case 'sevinc': { const q = atan.yer('Bip01_Spine1'), y = kam.yan || 1, st = kam.stil || 0, g = Math.min(1, t / 3.2); en = 11; enaz = 34; kam.hiz = 4.5; kam.hl.set(q.x, kis(q.y * .6 + .45, .75, 1.5), q.z);
      if (st === 0) kam.hp.set(q.x + y * (1.3 - Math.min(1, t * .3) * 1.6), 1.2 + Math.min(.35, t * .05), q.z + 4.8 - Math.min(.8, t * .2));
      else if (st === 1) { const a = y * (.9 - 1.25 * g); kam.hp.set(q.x + Math.sin(a) * 4.5, .5 + .35 * g, q.z + Math.cos(a) * 4.5); kam.hl.y += .1; } // yerden dönen kamera
      else { kam.hp.set(q.x - y * .5, 3.3 - 2 * g, q.z + 6.4 - 1.7 * g); en = 10.5; } break; } // vinç
    case 'uzgun': { const q = atan.yer('Bip01_Spine1'); kam.hp.set(q.x + 1.7 - t * .15, 1.05, q.z - 3.6); kam.hl.set(q.x, kis(q.y * .7 + .3, .7, 1.3), q.z); en = 9.5; enaz = 33; kam.hiz = 4; break; }
    case 'r1': kam.hp.set(-6.6, .75, -.9); kam.hl.copy(top.p).lerp(kale.yer('Bip01_Spine1'), .5 + .2 * yum(6, 1, top.p.z)); en = 18; enaz = 42; kam.hiz = 7; break;
    case 'r2': kam.hp.set(2.7, 1.5, -3.4); kam.hl.copy(top.p).lerp(new V(0, 1, 4), .45); en = 17; enaz = 50; kam.hiz = 7; break;
    case 'r3': kam.hp.copy(top.p).add(new V(.5, .45, 3.2)); kam.hl.copy(top.p).add(new V(0, .1, -4)); en = 13; enaz = 40; kam.hiz = 9; break;
    case 'r4': kam.hp.set(.2, 1.35, 5.4); { const q = kale.yer('Bip01_Spine1'); kam.hl.set(q.x * .75 + kis(top.p.x, -3.6, 3.6) * .2, Math.max(.8, q.y * .9), 0); } en = 21; enaz = 44; kam.hiz = 6; break; // kaleciye yakın
    case 'kupa': kam.hp.set(Math.sin(t * .25) * 4.2, 1.1 + t * .05, 6 + Math.cos(t * .25) * 4.2); kam.hl.set(0, 1.3, 6); en = 11; enaz = 36; break;
  }
  kam.fov = kis(2 * Math.atan(Math.tan(en * Math.PI / 180) / kamera.aspect) * 180 / Math.PI, enaz, 84);
}
// en: yatay yarım açı (derece); dikey ekranda kale her zaman sığar
function kamAdim(dt, g) {
  kamHedef(dt); const k = 1 - Math.exp(-kam.hiz * g); kam.p.lerp(kam.hp, k); kam.l.lerp(kam.hl, k); kam.fovS = (kam.fovS || kam.fov) + (kam.fov - (kam.fovS || kam.fov)) * k; kam.sars *= Math.exp(-5 * g);
  kamera.position.copy(kam.p); if (kam.sars > .001) kamera.position.add(new V(gauss(), gauss(), 0).multiplyScalar(kam.sars * .03)); kamera.lookAt(kam.l); if (Math.abs(kamera.fov - kam.fovS) > .01) { kamera.fov = kam.fovS; kamera.updateProjectionMatrix(); }
}

/* ---------- ZAMAN VE BEKLEME ---------- */
let hizK = 1, durdu = false, oturum = 0, bekleyenler = [];
class Iptal extends Error { }
const bekle = s => { const o = oturum; return new Promise((r, x) => bekleyenler.push({ s, r, x, o })); };
const sureli = (p, o = oturum) => p.then(v => { if (o !== oturum) throw new Iptal(); return v; });
let iptalEt = []; const olay = f => { const o = oturum; return new Promise((r, x) => { iptalEt.push(x); f(v => o === oturum && r(v)); }); };
function yeniOturum() { oturum++; const e = iptalEt; iptalEt = []; const b = bekleyenler; bekleyenler = []; e.forEach(x => x(new Iptal())); b.forEach(q => q.x(new Iptal())); hizK = 1; tekrarK = null; atla = null; ses.sus(); }

/* ---------- KAYIT / TEKRAR ---------- */
const TK = { n: 300, i: 0, dolu: 0, v: [] }; let tekrarK = null, atla = null;
function kareYaz(dt) { let k = TK.v[TK.i]; if (!k) k = TK.v[TK.i] = { a: new Float32Array(POZ), k: new Float32Array(POZ), p: new V(), q: new T.Quaternion(), dt: 0 }; k.a.set(atan.poz); k.k.set(kale.poz); k.p.copy(top.canli && !top.tut ? _c.copy(top.p0).lerp(top.p, top.bir / H) : top.p); k.q.copy(top.m.quaternion); k.ez = top.ez; k.et = top.ezT || 0; k.en = (k.en || new V()).copy(top.en); k.dt = dt; k.v = top.canli; TK.i = (TK.i + 1) % TK.n; TK.dolu = Math.min(TK.n, TK.dolu + 1); }
async function tekrarOyna(mod) {
  const kareler = []; for (let i = 0; i < TK.dolu; i++) kareler.push(TK.v[(TK.i - TK.dolu + i + TK.n) % TK.n]); let s = kareler.findIndex(k => k.v); if (s < 0) return; s = Math.max(0, s - 28); let top_t = 0, e = s; while (e < kareler.length - 1 && top_t < 2.05) top_t += kareler[e++].dt;
  $('#tekrar').style.display = 'block'; arkadas.flat().forEach(a => a.birak()); kaleGor(false); atan.dz = kale.dz = null; atan.kok.position.copy(atis.yer); atan.kok.rotation.y = Math.PI; await olay(r => { tekrarK = { kareler: kareler.slice(s, e), t: 0, bit: r }; atla = r; kamKur(mod, true); }).catch(x => { $('#tekrar').style.display = 'none'; throw x; }); tekrarK = null; atla = null; $('#tekrar').style.display = 'none';
}
const tekA = [0, 0]; // tekrar: kayıtlı kareler arasında kesintisiz ara değer
function tekrarAdim(dt) { const r = tekrarK, f = r.kareler; r.t += dt * .46; let t = r.t, i = 0; while (i < f.length - 1 && t >= f[i + 1].dt) t -= f[++i].dt; const a = f[i], b = f[Math.min(i + 1, f.length - 1)], k = i < f.length - 1 ? kis(t / (b.dt || 1), 0, 1) : 0; tekA[0] ||= new Float32Array(POZ); tekA[1] ||= new Float32Array(POZ); atan.yaz(karistir(a.a, b.a, k, tekA[0])); kale.yaz(karistir(a.k, b.k, k, tekA[1])); atan.parmak(dt * .46); kale.parmak(dt * .46); top.p.copy(a.p).lerp(b.p, k); top.m.quaternion.copy(a.q).slerp(b.q, k); const e = b.ez > a.ez || b.et < a.et ? a : b; top.ez = e.ez; top.ezT = e === a ? a.et + t : a.et + (b.et - a.et) * k; top.en.copy(e.en); if (i >= f.length - 1) r.bit(); }

/* ---------- GİRİŞ (KONTROLLER) ---------- */
const isin = new T.Raycaster(), duz = new T.Plane(new V(0, 0, 1), 0), izc = $('#iz'), ig = izc.getContext('2d');
const kaleyeYansit = (x, y) => { kamera.updateMatrixWorld(); isin.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, kamera); return isin.ray.intersectPlane(duz, new V()); };
let giris = null, yol = [], izGizli = false; const nisan = { x: 0, y: 1.2, guc: 0, dolu: false, falso: 0 };
const cz = renderer.domElement;
cz.addEventListener('pointerdown', e => { if (atla) return atla(); if (zirve?.sahada) { try { cz.setPointerCapture(e.pointerId); } catch { } return zirve.bas(e); } if (!giris) return; if (giris.tur === 'kaleci') { const h = kaleyeYansit(e.clientX, e.clientY); if (h) giris.bit(h); return; } try { cz.setPointerCapture(e.pointerId); } catch { } yol = [[e.clientX, e.clientY, performance.now()]]; });
cz.addEventListener('pointermove', e => { if (zirve?.sahada) return zirve.kay(e); if (!giris || giris.tur !== 'sut' || !yol.length) return; const l = yol[yol.length - 1]; if (kayit.kontrol === 'nisan') { nisan.x = kis(nisan.x + (e.clientX - l[0]) / innerWidth * 11, -4.4, 4.4); nisan.y = kis(nisan.y - (e.clientY - l[1]) / innerHeight * 12, .12, 3.4); yol = [[e.clientX, e.clientY, 0]]; } else yol.push([e.clientX, e.clientY, performance.now()]); });
const birak = () => { if (!giris || giris.tur !== 'sut' || kayit.kontrol !== 'kaydir') { yol = []; return; } const y = yol; yol = []; if (y.length < 3) return; const a = y[0], b = y[y.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (dy > -innerHeight * .07 || L < 40) return; let sap = 0; for (const p of y) { const d = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L; if (Math.abs(d) > Math.abs(sap)) sap = d; } const h = kaleyeYansit(b[0], b[1]); if (!h) return; const sn = Math.max(.05, (b[2] - a[2]) / 1000), hz = L / innerHeight / sn; giris.bit({ x: h.x, y: h.y, guc: kis((hz - .35) / 2.5, 0, 1), falso: kis(-sap / L * 5.5, -1, 1) }); };
cz.addEventListener('pointerup', () => zirve?.sahada ? zirve.kalk() : birak()); cz.addEventListener('pointercancel', () => { yol = []; zirve?.vazgec(); });
const vurBas = e => { e.preventDefault(); if (giris?.tur === 'sut' && kayit.kontrol === 'nisan') { nisan.dolu = true; nisan.guc = 0; nisan.yon = 1; } }, vurBirak = () => { if (nisan.dolu && giris?.tur === 'sut') { nisan.dolu = false; giris.bit({ x: nisan.x, y: nisan.y, guc: nisan.guc, falso: nisan.falso }); } nisan.dolu = false; };
$('#vur').addEventListener('pointerdown', vurBas); addEventListener('pointerup', vurBirak); $('#fal').onclick = () => { nisan.falso = nisan.falso === 0 ? .7 : nisan.falso > 0 ? -.7 : 0; falYaz(); }; const falYaz = () => $('#fal').textContent = 'Falso: ' + (nisan.falso > 0 ? 'sağa' : nisan.falso < 0 ? 'sola' : 'yok');
const tus = {}; addEventListener('keydown', e => { if (e.repeat) return; tus[e.code] = 1; if (e.code === 'Escape' && mac && !durdu) duraklat(); if (e.code === 'Space') { if (atla) return atla(); vurBas(e); } const i2 = { KeyQ: 0, KeyW: 1, KeyE: 2, KeyA: 3, KeyS: 4, KeyD: 5 }[e.code]; if (i2 !== undefined && ikiBit) ikiBit(i2); if (e.code === 'KeyF') $('#fal').click(); }); addEventListener('keyup', e => { tus[e.code] = 0; if (e.code === 'Space') vurBirak(); });
const KARSI = matchMedia('(pointer:coarse)').matches; if (!KARSI) $('#iki').classList.add('duz');
let ikiBit = null; $('#iki').innerHTML = ['Sol üst', 'Orta üst', 'Sağ üst', 'Sol alt', 'Orta', 'Sağ alt'].map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); $('#iki').addEventListener('pointerdown', e => { const i = e.target.dataset?.i; if (i !== undefined) ikiBit?.(+i); });
const sutGirisi = () => olay(r => { giris = { tur: 'sut', bit: v => { giris = null; kontrolGor(false); r(v); } }; nisan.x = 0; nisan.y = 1.2; nisan.guc = 0; kontrolGor(true); });
function kontrolGor(a) { const n = a && kayit.kontrol === 'nisan'; $('#ipucu').classList.toggle('yk', n); $('#nsn').style.display = n ? 'flex' : 'none'; $('#guc').style.display = n ? 'block' : 'none'; }
const hedefH = new T.Mesh(new T.RingGeometry(.2, .27, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, side: T.DoubleSide, toneMapped: false })); hedefH.add(new T.Mesh(new T.CircleGeometry(.045, 20), hedefH.material)); hedefH.renderOrder = 9; hedefH.visible = false; sahne.add(hedefH);
function girisCiz(dt) {
  ig.clearRect(0, 0, izc.width, izc.height); zirve?.ciz(ig, izc.width / innerWidth); const n = giris?.tur === 'sut';
  if (n && kayit.kontrol === 'nisan') { const s = dt * 3.4; if (tus.ArrowLeft) nisan.x -= s; if (tus.ArrowRight) nisan.x += s; if (tus.ArrowUp) nisan.y += s * .7; if (tus.ArrowDown) nisan.y -= s * .7; nisan.x = kis(nisan.x, -4.4, 4.4); nisan.y = kis(nisan.y, .12, 3.4); if (nisan.dolu) { nisan.guc += dt * 1.05 * nisan.yon; if (nisan.guc > 1) { nisan.guc = 1; nisan.yon = -1; } if (nisan.guc < 0) { nisan.guc = 0; nisan.yon = 1; } } $('#guc u').style.left = `calc(${nisan.guc * 100}% - 2px)`; hedefH.visible = true; hedefH.position.set(nisan.x + Math.sin(zaman.value * 2.2) * .04, nisan.y + Math.cos(zaman.value * 1.9) * .04, .05); hedefH.material.color.set(0xffffff); hedefH.material.opacity = 1; hedefH.scale.setScalar(1); }
  else if (!ipucuTop && !hedefler.length) hedefH.visible = false;
  if (n && yol.length > 1 && kayit.kontrol === 'kaydir' && !izGizli) { const s = izc.width / innerWidth; ig.lineCap = 'round'; ig.lineJoin = 'round'; for (let i = 1; i < yol.length; i++) { ig.strokeStyle = `rgba(255,255,255,${.25 + .75 * i / yol.length})`; ig.lineWidth = (3 + 8 * i / yol.length) * s; ig.beginPath(); ig.moveTo(yol[i - 1][0] * s, yol[i - 1][1] * s); ig.lineTo(yol[i][0] * s, yol[i][1] * s); ig.stroke(); } }
}

/* ---------- ARAYÜZ ---------- */
const goster = id => { for (const e of document.querySelectorAll('.ek')) e.classList.toggle('a', e.id === id); };
const ipucu = (m, s = 0) => { const e = $('#ipucu'); clearTimeout(ipucu.z); if (!m) { e.style.opacity = 0; return; } e.textContent = m; e.style.opacity = 1; if (s) ipucu.z = setTimeout(() => e.style.opacity = 0, s * 1000); };
const buyuk = (b, a) => { const e = $('#sonuc'); e.children[0].textContent = b; e.children[1].textContent = a; e.classList.remove('g'); void e.offsetWidth; e.classList.add('g'); };
const kisi = (t, o, a) => { const e = $('#kisi'); if (!t) { e.style.display = 'none'; return; } e.style.display = 'flex'; e.children[0].textContent = o.no; e.children[0].style.cssText = `background:${t.forma.ana};color:${t.forma.ana === '#FFFFFF' ? '#6A3FA0' : '#fff'}`; e.querySelector('b').textContent = o.ad; e.querySelector('small').textContent = a; };
function skorCiz() {
  const e = $('#skor'); if (!mac) { e.style.display = 'none'; $('#dur').style.display = 'none'; return; } e.style.display = 'block'; $('#dur').style.display = 'block'; if (mac.mod === 'zirve') { e.style.display = 'none'; return; } if (mac.mod === 'antrenman') { e.innerHTML = `<div class="r"><i style="background:var(--k)"></i><b>Puan</b><span class="n">${mac.kalan} top</span><span class="z">${mac.puan}</span></div><div class="r"><i style="background:var(--m)"></i><b>Rekor</b><span></span><span class="z">${kayit.rekor}</span></div>`; return; }
  const n = Math.max(5, mac.s[0].length, mac.s[1].length), ilk = Math.max(0, n - 5), sat = i => { const t = mac.t[i], s = mac.s[i]; let u = ''; for (let k = ilk; k < n; k++) u += `<u class="${s[k] === 1 ? 'g' : s[k] === 0 ? 'k' : ''}${k === s.length && mac.sira === i ? ' f' : ''}"></u>`; return `<div class="r"><i style="background:${t.forma.ana === '#FFFFFF' ? t.forma.ikinci : t.forma.ana}"></i><b>${kac(t.ad)}</b><span class="n">${u}</span><span class="z">${s.reduce((a, b) => a + b, 0)}</span></div>`; }; e.innerHTML = sat(0) + sat(1);
}
const kaleGor = a => { fileMat.opacity = a ? .4 : 1; };

/* ---------- PENALTI ---------- */
let mac = null, ipucuTop = false; const ZOR = { kolay: { oku: .34, hata: .6, gec: .17, yavas: .42, nisan: .6 }, orta: { oku: .5, hata: .38, gec: .1, yavas: .55, nisan: .42 }, zor: { oku: .66, hata: .24, gec: .045, yavas: .74, nisan: .3 } };
function sutUygula(g, o) { // giriş -> gerçek hedef
  const s = o.ozellikler.sut, tt = kis((100 - s) / 30, .1, 1.4), guc = g.guc, pan = guc < .13 && Math.abs(g.x) < 1.5, fazla = kis((guc - .82) / .18, 0, 1); let x = g.x + gauss() * (.04 + .1 * tt + .3 * fazla * tt), y = g.y + gauss() * (.03 + .08 * tt + .2 * fazla * tt) + fazla * fazla * rnd(.1, .75) * tt; y = kis(y, .13, 5); x = kis(x, -6, 6); const hiz = pan ? 10.8 : 16.5 + guc * 15.5; return { x, y, hiz, falso: g.falso || 0, pan, ...coz(x, y, hiz, g.falso || 0, pan) };
}
function yzSut(o, erken) { const s = o.ozellikler.sut; let yon = Math.random() < .5 ? -1 : 1; if (erken && Math.random() < .6) yon = -Math.sign(erken) || yon; if (Math.random() < .09) return { x: rnd(-.5, .5), y: rnd(.6, 1.7), guc: Math.random() < .35 ? .1 : .6, falso: 0 }; const u = Math.random(); return { x: yon * rnd(1.7, 3.25), y: u < .55 ? rnd(.18, .75) : u < .82 ? rnd(.8, 1.5) : rnd(1.6, 2.2), guc: rnd(.42, .6 + s / 330), falso: rnd(-.5, .5) }; }
async function penalti({ i, insan, kInsan, iki, no }) {
  const T1 = mac.t[i], T2 = mac.t[1 - i], l = atanlar(T1), o = l[no % l.length], kl = kaleciOf(T2), Z = ZOR[kayit.zorluk]; mac.sira = i; mac.oyuncu = o; kaleInsan = kInsan; skorCiz();
  topKoy(); atanKur(T1, o); kale.x0 = 0; kale.giydir(gorunum(T2, kl, true)); kale.bekle(); kale.egil = 0; TK.dolu = 0; kayitDur = false; arkadas.flat().forEach(a => a.birak()); tribun.coskuA.value = tribun.coskuB.value = 0; ipucuTop = false; hedefH.visible = false;
  kisi(T1, o, `Şut ${o.ozellikler.sut}`); kaleGor(false); ses.soyle('!', 'ad:' + o.id); if (Math.random() < .75) ses.soyle(kritik(i) || (Math.random() < .55 ? 'basinda' : 'gergin')); kamKur('atanYuz', true); mars();
  await Promise.race([bekle(1.7), olay(r => atla = r)]); atla = null;
  let sonuc, g, dalis = null; kisi(T1, o, `Şut ${o.ozellikler.sut}`);
  if (insan) {
    kamKur('sut', true); ipucu(kayit.kontrol === 'kaydir' ? 'Toptan kaleye doğru kaydır' : 'Nişanı sürükle, Vur düğmesini basılı tut'); izGizli = iki; g = await sutGirisi(); ipucu('');
  } else { kisi(T2, kl, 'Kaleci sensin'); kaleGor(true); kamKur('kaleci', true); ipucu('Şut gelince köşeye dokun, oraya uçarsın'); await bekle(.7 + rnd(.6)); }
  kale.egil = 1; ses.cal('duduk', .55); ses.seviye('ugultu', .55, .6); if (Math.random() < .4) ses.soyle('!', 'duduk'); await bekle(insan ? .25 : .6);
  kos(); const vur = olay(r => atis.olay = r); let kalanS = 9, sutV = null; const dal = (x, y, s) => { if (dalis) return; dalis = { x, y }; const enG = (s - .1) * (kInsan || iki ? 6.4 : 5.4) + .1, D = Math.hypot(x - kale.x0, y - .8), izin = 1.22 + Math.max(.05, enG); if (D > izin) { const k = izin / D; x = kale.x0 + (x - kale.x0) * k; y = .8 + (y - .8) * k; } kale.ucus(x, y, s); };
  if (kInsan && !iki) { giris = { tur: 'kaleci', bit: h => { giris = null; ipucu(''); const k = vurusaKalan(); dal(kis(h.x, -3.7, 3.7), kis(h.y, .15, 2.5), sutV ? Math.max(.3, sutV.sure - top.t - .02) : k + .5); if (!sutV) dalis.erken = k; } }; }
  if (iki) { $('#iki').style.display = 'grid'; ikiBit = n => { ikiBit = null; $('#iki').style.display = 'none'; const x = [-2.75, 0, 2.75][n % 3] * (KARSI ? -1 : 1), y = n < 3 ? 1.75 : n === 4 ? .9 : .4; dal(x, y, sutV ? Math.max(.3, sutV.sure - top.t) : Math.min(.75, vurusaKalan() + .45)); if (!sutV) dalis.erken = 1; }; }
  // bilgisayar kalecisinin kararı
  if (!kInsan && !iki) {
    const beceri = (kl.ozellikler.kalecilik - 80) / 60, h = sutUygula(g, o); sutV = null; mac.sutPlan = h; const dogru = Math.abs(h.x) < .7 ? Math.random() < .42 : Math.random() < Z.oku + beceri; bekle(Math.max(.05, vurusaKalan() + (dogru ? Z.gec + rnd(.04) : rnd(-.12, .03)))).then(() => { const S = Math.max(.32, h.sure - (sutV ? top.t : -.02)); if (Math.abs(h.x) < .7 && !dogru) dal((Math.random() < .5 ? -1 : 1) * rnd(1.8, 2.7), rnd(.4, 1.5), S); else if (dogru) dal(h.x + gauss() * Z.hata * .6, kis(h.y + gauss() * Z.hata * .45, .15, 2.4), S); else dal(-Math.sign(h.x) * rnd(1.5, 2.8), rnd(.35, 1.6), S); }).catch(() => { });
  }
  await vur; ses.sus(); if (!g) g = yzSut(o, dalis?.erken > .16 ? dalis.x : 0); if (!insan && dalis?.erken > .16 && Math.abs(g.x) < 1) { } sutV = mac.sutPlan || sutUygula(g, o); mac.sutPlan = null; top.canli = true; top.t = 0; top.v.copy(sutV.v); vurus(sutV); ses.cal('vurus', .55 + sutV.hiz / 45, .95 + rnd(.1)); titre(18); cimSac(NOKTA.x, NOKTA.z, 14, 0, -2.5); tribun.flas.value = 5; kam.sars = insan ? .8 : 0;
  if (kInsan && !iki) { hizK = Z.yavas; if (kayit.zorluk !== 'zor') { ipucuTop = true; hedefH.position.set(sutV.x, sutV.y, .1); hedefH.material.color.set(0xff3b2b); hedefH.material.opacity = 0; hedefH.visible = Math.abs(sutV.x) < 3.9 && sutV.y < 2.7; ipucuTop = { sure: sutV.sure, gec: kayit.zorluk === 'kolay' ? 0 : .3 }; } } else if (insan) kamKur('takip');
  // sonucu bekle
  await olay(r => sonucBak = () => { const t = top.t; if (top.gol && (top.file || t > 2)) r(sonuc = 'gol'); else if (top.tut) r(sonuc = 'kurtar'); else if (top.dis && top.p.z < -.5) r(sonuc = top.dokun ? 'kurtar' : top.direk ? 'direk' : top.gecti.y > 2.44 ? 'ust' : 'aut'); else if ((top.dokun && !top.gecti && t - top.dok_t > .75) || (top.direk && !top.gecti && t - top.dir_t > .8)) r(sonuc = top.dokun ? 'kurtar' : 'direk'); else if (t > 3.4 || (top.v.length() < .5 && t > .5)) r(sonuc = 'kurtar'); }); sonucBak = null; giris = null; ikiBit = null; $('#iki').style.display = 'none'; hizK = 1; ipucuTop = false; hedefH.visible = false; ipucu(''); tribun.flas.value = 1;
  const gol = sonuc === 'gol'; mac.s[i].push(gol ? 1 : 0); mac.sira = -1; skorCiz(); const evSevinc = gol === (i === 0); tribun[evSevinc ? 'coskuA' : 'coskuB'].value = 1;
  const yakin = dalis && Math.hypot((top.gecti?.x ?? 9) - dalis.x, (top.gecti?.y ?? 9) - dalis.y) < .9;
  if (gol) { ses.cal('gol', evSevinc ? 1.15 : .6, 1, 'tribun'); ses.soyle('!', ...(!sutV.pan && Math.random() < .6 ? ['uzungol'] : []), sutV.pan ? 'panenka' : top.gecti.y > 1.7 && Math.abs(top.gecti.x) > 2.5 ? 'doksan' : yakin ? 'golyakin' : 'gol', 'ad:' + o.id); buyuk('Gol', o.ad); }
  else { ses.cal(evSevinc ? 'gol' : 'ooh', 1, 1, 'tribun'); if (evSevinc) ses.cal('ooh', .4, 1, 'tribun'); ses.soyle('!', sonuc === 'kurtar' ? (top.tut || Math.random() < .7 ? 'kurtaris' : 'parmak') : sonuc === 'direk' ? (top.direk === 2 ? 'ustdirek' : 'direk') : sonuc === 'ust' ? 'ustten' : 'aut', ...(sonuc === 'kurtar' ? ['ad:' + kl.id] : [])); buyuk(sonuc === 'kurtar' ? 'Kurtardı' : sonuc === 'direk' ? 'Direk' : 'Kaçtı', sonuc === 'kurtar' ? kl.ad : o.ad); }
  if (evSevinc) ses.donguDur('mars1', .5); titre(gol ? [40, 60, 90] : 60); await bekle(gol ? .7 : sonuc === 'kurtar' ? 1 : .8); kayitDur = true; kaleGor(false); kisi(null);
  // kesintisiz sevinç: herkes olduğu yerden devam eder
  if (gol) { const y = kam.yan = Math.random() < .5 ? 1 : -1, ev = i === 0 || iki; atan.dizi(SEVINC[sevincSec(o)](y * 1.45)); kam.stil = Math.random() * 3 | 0; arkadasGelsin(i); if (ev) { konfeti([T1.forma.ana, T1.forma.ikinci, '#ffffff'], [0, 0, -.4], 260); } kale.kalk(sec(KALECI.yedi)()); kamKur('sevinc', !insan); }
  else { atan.dizi(sec(UZUNTU)()); if (sonuc === 'kurtar') { kale.kalk(sec(KALECI.kurtardi)()); kamKur('kaleYuz', !kInsan ? false : true); if (top.tut) { await Promise.race([bekle(1.3), olay(r => atla = r)]); top.tut = false; top.canli = false; top.p.set(kale.yer('Bip01').x + .6, TR, .5); } } else { kale.kalk(KALECI.kurtardi[1]()); kamKur('uzgun', true); } }
  await Promise.race([bekle(gol ? 5.4 : 2.8), olay(r => atla = r)]); atla = null;
  if (kayit.tekrar && (gol || sonuc !== 'aut') && Math.random() < .6) await tekrarOyna(sonuc === 'kurtar' ? sec(['r1', 'r2', 'r4']) : sec(['r1', 'r2', 'r3', 'r4']));
  tribun.coskuA.value = tribun.coskuB.value = 0; ses.seviye('ugultu', .85, 1); return gol;
}
let sonucBak = null, kayitDur = false, sonSevinc = [];
const topla = a => a.reduce((x, y) => x + y, 0);
function bittiMi(s) { const [a, b] = s, A = topla(a), B = topla(b); if (a.length <= 5 && b.length <= 5) return A > B + (5 - b.length) || B > A + (5 - a.length); return a.length === b.length && A !== B; }
function kritik(i) { const s = mac.s.map(x => [...x]); if (s[i].length < 2) return null; const v = s.map(x => [...x]), y = s.map(x => [...x]); v[i].push(1); y[i].push(0); if (bittiMi(v)) return 'atarsa'; if (bittiMi(y)) return 'kacirirsa'; return s[i].length >= 4 ? 'kritik' : null; }
function mars() { const f = topla(mac.s[0]) - topla(mac.s[1]), m = f > 0 ? 'mars1' : f < 0 ? 'tempo' : Math.random() < .5 ? 'mars2' : 'mars1'; for (const k of ['mars1', 'mars2', 'tempo']) if (k !== m) ses.donguDur(k, 1.5); ses.donguCal(m, .62); }
function sahaHazir(a, b) { takimRenk(a, b); ledYaz([[BY(a.ad, a), a.forma.ana, a.forma.ikinci], ['SON VURUŞ', '#e3261b', '#ffffff'], [BY(b.ad, b), b.forma.ana, b.forma.ikinci], ['PENALTI KUPASI', '#ffffff', '#101613']]); havaAyarla(kayit.hava); ses.donguDur('menu', .8); ses.donguCal('ugultu', .85); kayit.hava === 'yagmur' ? ses.donguCal('yagmur', .5) : ses.donguDur('yagmur'); }
async function macOyna(a, b, { iki = false, kupa = null } = {}) {
  yeniOturum(); goster(''); mac = { mod: iki ? 'iki' : kupa ? 'kupa' : 'seri', t: [a, b], s: [[], []], sira: 0 }; sahaHazir(a, b); atanKur(a, atanlar(a)[0]); kale.giydir(gorunum(b, kaleciOf(b), true)); kale.bekle(); topKoy(); arkadasKur(); skorCiz(); kamKur('tanitim', true); ses.donguCal('mars1', .7); tribun.coskuA.value = .4;
  if (kupa) ses.soyle('tur' + kupa.tur, 'takim:' + a.kisaltma, 'takim:' + b.kisaltma); else ses.soyle('acilis', kayit.hava); ipucu(iki ? `1. oyuncu: ${a.ad}. 2. oyuncu: ${b.ad}` : `${a.ad} karşısında ${b.ad}`, 5);
  await Promise.race([bekle(4.6), olay(r => atla = r)]); atla = null; ipucu(''); let n = 0;
  while (!bittiMi(mac.s)) { const i = n % 2, no = n >> 1; if (n === 10) { ses.soyle('uzuyor'); buyuk('Uzatma', 'İlk farkı açan kazanır'); await bekle(1.8); } if (iki) ipucu(i === 0 ? '1. oyuncu atıyor, 2. oyuncu kalede' : '2. oyuncu atıyor, 1. oyuncu kalede', 2.4); await penalti({ i, insan: iki || i === 0, kInsan: iki || i === 1, iki, no }); n++; if (n % 2 === 0 && n < 10 && !bittiMi(mac.s) && topla(mac.s[0]) === topla(mac.s[1]) && Math.random() < .5) ses.soyle('esit'); }
  const kz = topla(mac.s[0]) > topla(mac.s[1]) ? 0 : 1, K = mac.t[kz], ben = kz === 0 || iki; ses.cal('duduk3', .6); atanKur(K, atanlar(K)[0]); atan.kok.position.set(0, 0, 6); atan.kok.rotation.y = 0; atan.klipOyna('bekle', 0, 0); atan.gec = 1; atan.dizi([...sec([SEVINC.salto, SEVINC.yumruk, SEVINC.burgu])(0).slice(1), { k: 'sevinc2', s: 4.4, gec: .3, yon: 0 }, { k: 'sevinc4', s: 4.4, gec: .3, yon: 0 }]); arkadas[kz].forEach((a, k) => a.gel(k ? 5 : -5, 4 + k * 3, .3 + k * .3, k ? 1 : -1)); kamKur('kupa', true); tribun[kz ? 'coskuB' : 'coskuA'].value = 1; const samp = kupa?.tur === 2 && ben; if (ben) konfeti([K.forma.ana, K.forma.ikinci, '#ffffff'], [0, 0, 6], samp ? 700 : 320); ses.cal('gol', ben ? 1 : .6, 1, 'tribun'); ses.soyle(samp ? 'sampiyon' : 'bitti', 'takim:' + K.kisaltma, ...(samp ? ['samp'] : [])); if (!ben) ses.soyle('kayip'); ses.donguCal(ben ? 'mars1' : 'mars2', .8); buyuk(samp ? 'Şampiyon' : 'Bitti', K.ad); await bekle(3.4);
  const sk = mac.s.map(topla); return { kz, sk, kac: mac.s[0].filter(x => !x).length };
}
const sar = f => (...a) => f(...a).catch(e => { if (!(e instanceof Iptal)) { console.error(e); ipucu('Bir hata oldu: ' + e.message, 6); } });
const seri = sar(async iki => { const a = takim(kayit.takim), b = takim(kayit.rakip), r = await macOyna(a, b, { iki }); sonEkran(r.kz === 0 || iki ? (iki ? `${[1, 2][r.kz]}. oyuncu kazandı` : 'Kazandın') : 'Kaybettin', a, b, r.sk, [['Tekrar oyna', () => seri(iki)], ['Ana menü', menu]]); });
function sonEkran(bas, a, b, sk, dug) { $('#son').innerHTML = `<div class="kart" style="margin-bottom:0"><h2>${kac(bas)}</h2><div class="em" style="margin-top:14px;font-size:21px"><b>${kac(a.ad)}</b><b style="font-size:34px;text-align:center">${sk[0]} - ${sk[1]}</b><b>${kac(b.ad)}</b></div>${dug.map((d, i) => `<button class="bas ${i ? 'iki' : ''}" data-i="${i}">${d[0]}</button>`).join('')}</div>`; $('#son').querySelectorAll('button').forEach(e => e.onclick = () => dug[e.dataset.i][1]()); goster('son'); }

/* ---------- ANTRENMAN ---------- */
let hedefler = [];
const antrenman = sar(async () => {
  yeniOturum(); goster(''); const a = takim(kayit.takim), b = takim(kayit.rakip); mac = { mod: 'antrenman', t: [a, b], s: [[], []], puan: 0, kalan: 10, seri: 0 }; sahaHazir(a, b); const l = atanlar(a); kale.kok.visible = false; kaleInsan = false; let rek = false; ses.soyle('!', 'antrenman'); ses.donguCal('mars2', .4);
  const halka = [0, 1, 2].map(i => { const m = new T.Mesh(new T.RingGeometry([0, .2, .42][i], [.13, .3, .5][i], 48), new T.MeshBasicMaterial({ color: [0xe3261b, 0xffffff, 0xe3261b][i], side: T.DoubleSide, transparent: true, opacity: .92, toneMapped: false })); return m; }), H = new T.Group(); H.add(...halka); sahne.add(H); hedefler = [H];
  try {
    for (let n = 0; n < 10; n++) {
      mac.kalan = 10 - n; skorCiz(); topKoy(); const o = l[n % l.length]; atanKur(a, o); kisi(a, o, `Şut ${o.ozellikler.sut}`); const hx = (n % 2 ? 1 : -1) * rnd(.6, 3), hy = rnd(.6, 1.95), zorla = 1 - n * .045; H.scale.setScalar(zorla); H.userData = { x: hx, y: hy, gez: n > 5 ? .7 : 0 }; H.position.set(hx, hy, .04); kapsul = []; TK.dolu = 0; kamKur('sut', n === 0); ipucu(kayit.kontrol === 'kaydir' ? 'Toptan hedefe doğru kaydır' : 'Nişanı hedefe getir, Vur düğmesini basılı tut', 3);
      izGizli = false; const g = await sutGirisi(); ipucu(''); kos(); await olay(r => atis.olay = r); const s = sutUygula(g, o); top.canli = true; top.v.copy(s.v); vurus(s); ses.cal('vurus', .9); kamKur('takip'); let kon = null;
      await olay(r => sonucBak = () => { if (top.gecti && !kon) { const d = Math.hypot(top.gecti.x - H.position.x, top.gecti.y - H.position.y) / zorla; kon = d; } if ((top.gol && top.file) || top.dis || top.t > 2.6 || (top.direk && top.t - top.dir_t > .7)) r(); }); sonucBak = null;
      const p = kon === null || !top.gol ? 0 : kon < .24 ? 100 : kon < .42 ? 60 : kon < .66 ? 30 : 10; mac.seri = p >= 30 ? mac.seri + 1 : 0; const top_ = p + (mac.seri > 1 ? (mac.seri - 1) * 10 : 0); mac.puan += top_; tribun.coskuA.value = p >= 60 ? 1 : p ? .4 : 0; if (p >= 30) { ses.cal('gol', p === 100 ? 1 : .6, 1, 'tribun'); if (p === 100) ses.soyle('!', 'doksan'); } else ses.cal('ooh', .7, 1, 'tribun'); buyuk(p ? '+' + top_ : top.gol ? 'Boş' : 'Kaçtı', p === 100 ? 'Tam isabet' : mac.seri > 1 ? `${mac.seri} isabet üst üste` : p ? 'İsabet' : 'Hedefi tuttur'); mac.kalan = 9 - n; skorCiz(); await bekle(1.7); tribun.coskuA.value = 0;
    }
    if (mac.puan > kayit.rekor) { kayit.rekor = mac.puan; kaydet(); rek = true; ses.soyle('!', 'rekor'); konfeti(['#e3261b', '#ffffff', '#f2c230'], [0, 0, 5], 400); } skorCiz();
  } finally { sahne.remove(H); hedefler = []; kale.kok.visible = true; }
  kisi(null); $('#son').innerHTML = `<div class="kart" style="margin-bottom:0"><h2>${rek ? 'Yeni rekor' : 'Antrenman bitti'}</h2><p style="font-size:64px;font-weight:900;margin:8px 0;line-height:1">${mac.puan} puan</p><p style="margin:0;color:var(--s)">Rekorun: ${kayit.rekor}</p><button class="bas" id="yn">Tekrar oyna</button><button class="bas iki" id="mn">Ana menü</button></div>`; $('#yn').onclick = antrenman; $('#mn').onclick = menu; goster('son');
});

/* ---------- KUPA ---------- */
const TUR = ['Çeyrek final', 'Yarı final', 'Final'];
function yeniKupa() { const d = takimlar.map(t => t.kisaltma).filter(k => k !== kayit.takim).sort(() => Math.random() - .5); kayit.kupa = { takim: kayit.takim, tur: 0, e: [[[kayit.takim, d[0]], [d[1], d[2]], [d[3], d[4]], [d[5], d[6]]].map(m => ({ t: m, s: null }))] }; kaydet(); }
function simule(m) { const [a, b] = m.t.map(takim), s = [0, 0], p = t => .73 + (t.guc - 82) * .008; for (let n = 0; n < 5; n++) { s[0] += Math.random() < p(a); s[1] += Math.random() < p(b); } while (s[0] === s[1]) { s[0] += Math.random() < p(a); s[1] += Math.random() < p(b); } m.s = s; }
const galip = m => m.t[m.s[0] > m.s[1] ? 0 : 1];
function kupaEkran() {
  if (!kayit.kupa) return secim('kupa'); const K = kayit.kupa, bit = K.bitti; kamKur('menu'); $('#kupa').innerHTML = `<div class="kart"><div class="ust"><h2>${bit ? (bit === K.takim ? 'Kupa senin' : 'Kupa bitti') : TUR[K.tur]}</h2><button class="x" id="kg">Geri</button></div>${K.e.map((r, i) => `<div class="tb">${TUR[i]}</div><div class="ag">${r.map(m => { const w = m.s && galip(m); return `<div class="em ${m.t.includes(K.takim) ? 'ben' : ''}">${m.t.map((k, j) => { const x = w && w !== k ? ['<s>', '</s>'] : ['', '']; return `<b>${x[0]}${kac(takim(k).ad)}${x[1]}</b>`; }).join(`<span>${m.s ? m.s.join(' - ') : 'vs'}</span>`)}</div>`; }).join('')}</div>`).reverse().join('')}${bit ? `<p class="tb">Şampiyon: ${kac(takim(bit).ad)}. Kazandığın kupa: ${kayit.kupalar}</p>` : ''}<button class="bas" id="kb">${bit ? 'Yeni kupa' : 'Maça çık'}</button></div>`;
  $('#kg').onclick = menu; $('#kb').onclick = () => { if (bit) { kayit.kupa = null; kaydet(); secim('kupa'); } else kupaMac(); }; goster('kupa');
}
const kupaMac = sar(async () => {
  const K = kayit.kupa, r = K.e[K.tur], m = r.find(x => x.t.includes(K.takim)), rk = m.t.find(k => k !== K.takim), s = await macOyna(takim(K.takim), takim(rk), { kupa: K }); m.s = m.t[0] === K.takim ? s.sk : [s.sk[1], s.sk[0]]; r.filter(x => !x.s).forEach(simule);
  const g = r.map(galip); if (s.kz === 0 && g.length > 1) { K.tur++; const y = []; for (let i = 0; i < g.length; i += 2) y.push({ t: [g[i], g[i + 1]], s: null }); K.e.push(y); } else if (s.kz === 0) { K.bitti = K.takim; kayit.kupalar++; } else { let q = g; while (q.length > 1) { const y = []; for (let i = 0; i < q.length; i += 2) { const mm = { t: [q[i], q[i + 1]], s: null }; simule(mm); y.push(mm); } K.e.push(y); q = y.map(galip); } K.bitti = q[0]; } kaydet(); yeniOturum(); mac = null; skorCiz(); kupaEkran();
});

/* ---------- MENÜLER ---------- */
function menuSahne() { const t = takim(kayit.takim), o = atanlar(t)[0]; takimRenk(t, takim(kayit.rakip)); ledYaz([['SON VURUŞ', '#e3261b', '#ffffff'], [BY(t.ad, t), t.forma.ana, t.forma.ikinci], ['PENALTI KUPASI', '#ffffff', '#101613']]); atanKur(t, o); atan.kok.position.set(dikey() ? .1 : .9, 0, 8); atan.kok.rotation.y = .1; atis.ofs = [0, 0]; atis.durum = 'bekle'; topKoy(); top.p.set(dikey() ? .62 : 1.5, TR, 8.5); top.m.position.copy(top.p); kale.giydir(gorunum(t, kaleciOf(t), true)); kale.bekle(); havaAyarla(kayit.hava); }
function menu() { yeniOturum(); zirve?.temizle(); topRenk(0); mac = null; durdu = false; arkadas.flat().forEach(a => a.birak()); skorCiz(); kisi(null); ipucu(''); kontrolGor(false); giris = null; kaleGor(false); tribun.coskuA.value = tribun.coskuB.value = 0; for (const k of ['mars1', 'mars2', 'tempo', 'yagmur']) ses.donguDur(k); ses.donguCal('ugultu', .35); ses.donguCal('menu', .8, 'muzik'); menuSahne(); kamKur('menu', true); goster('ana'); }
const MOD = [['zirve', 'Zirve Yolu', 'Pas çiz, çalım at, gol at: 50 bölüm'], ['seri', 'Penaltı serisi', 'Hem at hem kurtar, 5 atış'], ['kupa', 'Kupa', '8 takım, 3 tur, tek şampiyon'], ['iki', '2 kişi', 'Aynı cihazda karşılıklı'], ['antrenman', 'Antrenman', 'Hedefleri vur, rekor kır']];
$('#modlar').innerHTML = MOD.map((m, i) => `<button class="md ${i ? '' : 'bir'}" data-m="${m[0]}"><i></i><span><b>${m[1]}</b><small>${m[2]}</small></span></button>`).join('');
$('#modlar').onclick = e => { const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return; ses.baslat(); if (m === 'zirve') return zirve.harita(); m === 'kupa' && kayit.kupa ? kupaEkran() : secim(m); };
const sgr = (ad, l) => `<div class="sg" data-a="${ad}">${l.map(([k, m]) => `<button data-k="${k}" class="${String(kayit[ad]) === String(k) ? 's' : ''}">${m}</button>`).join('')}</div>`;
const sgBag = (kok, f) => kok.querySelectorAll('.sg').forEach(g => g.onclick = e => { const k = e.target.dataset.k; if (k === undefined) return; const a = g.dataset.a; kayit[a] = a === 'kalite' ? +k : a === 'tekrar' ? k === 'true' : k; kaydet(); g.querySelectorAll('button').forEach(b => b.classList.toggle('s', b === e.target)); f?.(a); });
const HAVA = [['gece', 'Gece'], ['gunduz', 'Gündüz'], ['yagmur', 'Yağmur']], ZR = [['kolay', 'Kolay'], ['orta', 'Orta'], ['zor', 'Zor']];
function secim(mod, adim = 0) {
  const ras = mod === 'seri' || mod === 'iki', e = $('#sec'), alan = adim ? 'rakip' : 'takim'; if (adim && kayit.rakip === kayit.takim) kayit.rakip = takimlar.find(t => t.kisaltma !== kayit.takim).kisaltma;
  e.innerHTML = `<div class="kart"><div class="ust"><h2>${mod === 'iki' ? (adim ? '2. oyuncu' : '1. oyuncu') : adim ? 'Rakibin' : 'Takımın'}</h2><button class="x">Geri</button></div><div class="tk">${takimlar.filter(t => !adim || t.kisaltma !== kayit.takim).map(t => `<button class="t ${kayit[alan] === t.kisaltma ? 's' : ''}" data-k="${t.kisaltma}">${arma(t)}<span><b>${kac(t.ad)}</b><small>Güç ${t.guc}</small></span></button>`).join('')}</div>${ras && !adim ? '' : `${mod === 'iki' || mod === 'antrenman' ? '' : `<div class="sat"><span>Zorluk</span>${sgr('zorluk', ZR)}</div>`}<div class="sat"><span>Hava</span>${sgr('hava', HAVA)}</div>`}<button class="bas">${ras && !adim ? 'Devam' : 'Başla'}</button></div>`;
  e.querySelector('.x').onclick = () => adim ? secim(mod, 0) : menu(); e.querySelector('.tk').onclick = q => { const k = q.target.closest('.t')?.dataset.k; if (!k) return; kayit[alan] = k; kaydet(); e.querySelectorAll('.t').forEach(b => b.classList.toggle('s', b.dataset.k === k)); if (!adim) menuSahne(); }; sgBag(e, a => a === 'hava' && havaAyarla(kayit.hava)); e.querySelector('.bas').onclick = () => { if (ras && !adim) return secim(mod, 1); if (mod === 'kupa') { yeniKupa(); kupaEkran(); } else if (mod === 'antrenman') { if (kayit.rakip === kayit.takim) kayit.rakip = takimlar.find(t => t.kisaltma !== kayit.takim).kisaltma; antrenman(); } else seri(mod === 'iki'); }; goster('sec');
}
const sesDurum = () => { const d = ses.durum(); return `Spiker: ${d.spiker === d.toplam ? 'Mustafa, tamamı yüklü' : d.spiker ? (d.mac ? 'Mustafa' : 'goller ve isimler Mustafa, ara yorumlar Orhan') : d.yedek ? 'Orhan' : 'cihazın kendi sesi'}. Marşlar: ${d.mars ? 'sözlü' : 'sözsüz'}.`; };
function ayarEkran(geri = menu) {
  const e = $('#ayar'); e.innerHTML = `<div class="kart"><div class="ust"><h2>Ayarlar</h2><button class="x">Tamam</button></div><div class="sat" style="margin-top:0"><span>Şut</span>${sgr('kontrol', [['kaydir', 'Kaydır'], ['nisan', 'Nişan ve güç']])}</div><div class="sat"><span>Grafik</span>${sgr('kalite', [[0, 'Düşük'], [1, 'Orta'], [2, 'Yüksek']])}</div><div class="sat"><span>Gol tekrarı</span>${sgr('tekrar', [[true, 'Açık'], [false, 'Kapalı']])}</div>${[['spiker', 'Spiker'], ['tribun', 'Tribün ve efekt'], ['muzik', 'Müzik']].map(([k, m]) => `<div class="sat"><label for="r${k}">${m}</label><input type="range" id="r${k}" min="0" max="1" step=".05" value="${kayit[k]}"></div>`).join('')}<div class="tb" id="pd">${sesDurum()}</div><button class="bas iki" id="pk" style="font-size:20px;min-height:50px;margin-top:6px">Ses dosyalarını seç</button><input type="file" id="pf" accept="audio/*,.mp3" multiple hidden></div>`;
  e.querySelector('.x').onclick = geri; sgBag(e, a => a === 'kalite' && kaliteAyarla(kayit.kalite)); for (const k of ['spiker', 'tribun', 'muzik']) $('#r' + k).oninput = q => { kayit[k] = +q.target.value; sesKur(); kaydet(); }; $('#pk').onclick = () => $('#pf').click(); $('#pf').onchange = async q => { const l = [...q.target.files]; if (!l.length) return; $('#pd').textContent = 'Yükleniyor'; const r = await ses.paketYukle(l); if (!$('#pd')) return; $('#pd').textContent = sesDurum() + (r.hata ? ` Yüklenemeyen: ${r.hata}.` : ''); if (r.n) ses.soyle('!', 'gol'); }; goster('ayar');
}
$('#ayarAc').onclick = () => { ses.baslat(); ayarEkran(); };
$('#hakAc').onclick = () => { const e = $('#ara'); e.innerHTML = `<div class="kart"><div class="ust"><h2>Yapanlar</h2><button class="x">Geri</button></div><p style="margin:0 0 10px">Son Vuruş, Ömer'in penaltı oyunu.</p><div class="ag" style="font-size:16px;line-height:1.4"><span><b>Stadyum:</b> Amsterdam ArenA, Jungle Jim (Sketchfab), CC BY 4.0. Sadeleştirildi, portre ve tabelalar çıkarıldı.</span><span><b>Top:</b> football/soccer ball, MAD_DUDE (Sketchfab), CC BY 4.0. Yeniden renklendirildi.</span><span><b>Futbolcular, taraftarlar ve sevinç hareketleri:</b> Microsoft Rocketbox, MIT lisansı.</span><span><b>Şut hareketleri:</b> CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), NSF EIA-0196217 desteğiyle.</span><span><b>Spiker ve marşlar:</b> ElevenLabs (elevenlabs.io), spiker sesleri Orhan ve Mustafa Silici.</span><span><b>3B motor:</b> three.js, MIT lisansı.</span><span>Takım ve oyuncu isimleri kurgudur.</span></div></div>`; e.querySelector('.x').onclick = menu; goster('ara'); };
function duraklat() { if (!mac || durdu || $('#son').classList.contains('a')) return; durdu = true; ses.sus(); const e = $('#ara'); e.innerHTML = `<div class="kart"><h2>Duraklatıldı</h2><button class="bas" id="dv">Devam et</button><button class="bas iki" id="da">Ayarlar</button>${mac.mod === 'zirve' ? '<button class="bas iki" id="db">Baştan başla</button><button class="bas iki" id="dh">Bölümler</button>' : ''}<button class="bas iki" id="dm">Ana menü</button></div>`; if (mac.mod === 'zirve') { const m = mac; $('#db').onclick = () => { durdu = false; m.tekrar(); }; $('#dh').onclick = () => { durdu = false; m.harita(); }; } $('#dv').onclick = () => { durdu = false; goster(''); kontrolGor(giris?.tur === 'sut'); }; $('#da').onclick = () => ayarEkran(() => { durdu = false; duraklat(); }); $('#dm').onclick = menu; goster('ara'); }
$('#dur').onclick = duraklat; document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });

/* ---------- ANA DÖNGÜ ---------- */
let son = 0; const boy = () => { boyut(); const s = Math.min(devicePixelRatio, 2); izc.width = innerWidth * s; izc.height = innerHeight * s; }; addEventListener('resize', boy);
function adim(g) {
  const dt = durdu ? 0 : g * hizK; if (!durdu) { for (const b of [...bekleyenler]) if ((b.s -= g) <= 0) { bekleyenler.splice(bekleyenler.indexOf(b), 1); b.o === oturum ? b.r() : b.x(new Iptal()); } }
  if (tekrarK) tekrarAdim(g); else if (!durdu && zirve.sahada) { zirve.adim(dt); zirve.kare(); if (!zirve.dondu && dt) { if (top.canli) (kale.bak ||= new V()).copy(top.p).multiplyScalar(100 / kale.boy); kale.bakHedef = kale.durum === 'bekle' && !kale.dz ? top.p : null; kale.bakW = .9; kale.adim(dt); kale.kok.updateMatrixWorld(true); kapsul = top.canli && !kale.dz ? kale.kapsuller() : []; topAdim(dt); } }
  else if (!durdu) { atanAdim(dt); { const h = arkadas[0].concat(arkadas[1]).filter(a => a.aktif); if (h.length) { atan.kok.updateMatrixWorld(true); const q = atan.yer('Bip01'); h.forEach(a => a.adimAt(dt, q)); } } if (kale.kok.visible) { if (top.canli) (kale.bak ||= new V()).copy(top.p).multiplyScalar(100 / kale.boy); if (atis.durum === 'sut' && !atis.vurdu && vurusaKalan() < .21 && !atis.sek) { atis.sek = true; if (kale.durum === 'bekle') kale.sek(); } kale.bakHedef = kale.durum === 'bekle' && !kale.dz ? top.p : null; kale.bakW = .9; kale.adim(dt); kale.kok.updateMatrixWorld(true); kapsul = top.canli && !kale.dz ? kale.kapsuller() : []; } topAdim(dt); if (mac && !kayitDur) kareYaz(dt); sonucBak?.(); }
  if (tekrarK || !top.canli || top.tut) top.m.position.copy(top.p); else top.m.position.copy(top.p0).lerp(top.p, top.bir / H); topCiz(); fileAdim(Math.min(1 / 60, zirve.sahada && zirve.dondu && !zirve.tekrar ? .001 : dt || g * .46), top.p); for (const H of hedefler) if (H.userData.gez) H.position.x = kis(H.userData.x + Math.sin(zaman.value * 1.5) * H.userData.gez, -3.1, 3.1);
  if (ipucuTop?.sure) { hedefH.material.opacity = kis((top.t / ipucuTop.sure - ipucuTop.gec) * 4, 0, .9); hedefH.scale.setScalar(1.6 - .6 * Math.min(1, top.t / ipucuTop.sure)); }
  tribun.mars.value = mac && !tribun.coskuA.value ? .8 : .35; sahneAdim(durdu ? 0 : g); kamAdim(tekrarK ? g * .6 : durdu ? 0 : g, g); girisCiz(g); if (!window.__nr) renderer.render(sahne, kamera);
  if (fotoIste && (fotoIste.t -= g) <= 0) { const f = fotoIste, c = document.createElement('canvas'), k = renderer.domElement, o = 1.5, w = Math.min(k.width, k.height * o), h = w / o; fotoIste = null; c.width = 720; c.height = 480; try { c.getContext('2d').drawImage(k, (k.width - w) / 2, (k.height - h) * .42, w, h, 0, 0, 720, 480); f.r(window.__nr ? null : c.toDataURL('image/jpeg', .8)); } catch { f.r(null); } }
}
let fotoIste = null;
function dongu(t) { requestAnimationFrame(dongu); if (window.__el) return; const g = Math.min(.05, (t - son) / 1000 || .016); son = t; adim(g); }
(async () => {
  const yz = (k, m) => { if (!$('#yuk')) return; $('#yuk u').style.width = k * 100 + '%'; if (m) $('#yukY').textContent = m; }; let n = 0; const ad = () => yz(.05 + .9 * ++n / 7);
  try {
    takimlar = (await (await fetch('takimlar.json')).json()).takimlar; ses.isimKaydet(takimlar); ad();
    await Promise.all([stadyumYukle().then(ad), taraftarYukle().then(() => { ad(); yz(.5, 'Taraftarlar yerini alıyor'); }), oyuncuYukle(ad), topYap().then(ad), Promise.race([document.fonts.load('800 40px "Saira Condensed"', 'ĞŞİ'), new Promise(r => setTimeout(r, 2500))]).catch(() => { })]);
    if (!takim(kayit.takim)) kayit.takim = 'BYZ'; if (!takim(kayit.rakip)) kayit.rakip = 'KRF'; atan = new Futbolcu(sahne); kale = new Kaleci(sahne); kale.dususOlay = k => { const q = k.yer('Bip01'); cimSac(q.x, q.z, 26, k.u.y * 2.2, .4); }; zirve = kariyerKur({ top, kale, atan, kam, ivme, kamKur, vurus, topKoy, gorunum, kaleciOf, bekle, olay, sar, yeniOturum, goster, ipucu, buyuk, titre, dikey, penalti, macOyna, menu, arma, takim, BY, DESEN, KKIT, TRK, topRenk, hava: () => hava, atla: v => atla = v, hizK: v => hizK = v, kaleInsan: v => kaleInsan = v, mac: v => { mac = v; skorCiz(); return mac; }, sonGecti: () => top.gecti,
      foto: s => { const p = new Promise(r => { fotoIste = { t: s, r }; }); return () => { if (fotoIste) fotoIste.t = 0; return Promise.race([p, bekle(1).then(() => null)]); }; },
      vitrin: (t, o) => { takimRenk(t, takim(kayit.rakip)); atanKur(t, o); atan.kok.position.set(0, 0, 8); atan.kok.rotation.y = .12; atis.ofs = [0, 0]; atis.durum = 'bekle'; topKoy(); top.p.set(.75, TR, 8.5); top.m.position.copy(top.p); kale.giydir(gorunum(t, kaleciOf(t), true)); kale.bekle(); havaAyarla('gece'); kam.kim = { f: atan }; kamKur('k_portre', true); },
      dene: l => { atan.kok.position.set(0, 0, 6); atan.kok.rotation.y = 0; atan.dz = null; atan.klipOyna('bekle', 0, 0); atan.dizi([...l, { k: 'bekle', s: 99, gec: .4, yon: 0 }]); kam.kim = { f: atan }; kam.yan = 1; kam.stil = 0; kamKur('k_sevinc'); }, sahne1: (a, b) => { const o = a.oyuncular.find(q => q.kah); atanKur(a, o); kale.giydir(gorunum(b, kaleciOf(b), true)); kale.bekle(); topKoy(); kamKur('atanYuz', true); } });
    boy(); kaliteAyarla(kayit.kalite); sesKur(); menu(); yz(1, 'Takımlar sahada'); adim(.016); requestAnimationFrame(dongu); setTimeout(() => { const y = $('#yuk'); if (!y) return; y.style.opacity = 0; setTimeout(() => y.remove(), 500); }, 350);
    addEventListener('pointerdown', () => ses.baslat(), { once: true }); window.__o = { zirve, adim, kamKur, kam, top, atan, kale, seri, antrenman, menu, kayit, get mac() { return mac; }, get giris() { return giris; }, atis, tribun, havaAyarla, coz, kamera };
  } catch (e) { console.error(e); $('#yukY').textContent = 'Yüklenemedi: ' + e.message; }
})();
