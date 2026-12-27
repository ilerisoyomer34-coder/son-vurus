// node --import ./tests/three-resolve.mjs tests/physics.test.mjs
import * as T from 'three'; import assert from 'assert';
import { simulate, Ball, R } from '../src/physics/BallPhysics.js'; import { solve } from '../src/controls/ShotCalculator.js';
const env = (wet, wind = [0, 0]) => ({ wet, wind: new T.Vector3(wind[0], 0, wind[1]), mu: wet ? .24 : .5, roll: wet ? .75 : 1.15, bounce: g => wet ? .45 : Math.min(.66, Math.max(.46, .66 - g * .014)) }), V = (x, y, z) => new T.Vector3(x, y, z), z0 = b => b.p.z <= 0; let n = 0; const t = (ad, f) => { f(); n++; console.log('ok  ' + ad); };
t('çizilen hedefe gerçekten gider', () => { for (const [x, y, s, b, d] of [[3, 2, 24, 0, 18], [-3.2, .4, 28, 1.6, 22], [0, 1.8, 12, 0, 16], [3.3, 1.2, 25, -2, 25], [0, 1.6, 20, 3, 20], [-3, 1, 22, -3.5, 24]]) { const p = solve(V(0, R, d), V(x, y, 0), { air: true, speed: s, bend: b, maxSpin: 80, back: 8, env: env(false), iter: 16 }), r = simulate(V(0, R, d), p.v, p.w, p.kn, env(false), z0); assert(Math.abs(r.p.x - x) < .05 && Math.abs(r.p.y - y) < .05, `${r.p.x},${r.p.y}`); if (b) assert(Math.sign(p.bend) === Math.sign(b) && Math.abs(p.bend - b) < .15); } });
t('falso yönü dönüşle değişir', () => { const f = w => simulate(V(0, R, 20), V(0, 5, -24), V(0, w, 0), 0, env(false), z0).p.x; assert(f(-60) > 1 && f(60) < -1); });
t('ıslak zeminde pas daha uzağa gider', () => { const f = w => simulate(V(0, R, 40), V(0, 0, -14), V(-80, 0, 0), 0, env(w), b => b.v.length() < 6, null, 8, 9).p.z; assert(f(true) < f(false) - 1); });
t('rüzgâr topu sürükler', () => { const f = w => simulate(V(0, R, 30), V(0, 8, -20), V(0, 0, 0), 0, env(false, [w, 0]), b => b.p.y <= R && b.t > .2).p.x; assert(f(8) > .4); });
t('kare hızından bağımsız', () => { const f = d => { const b = new Ball(); b.place(V(0, R, 18)); b.kick({ v: V(1, 6, -22), w: V(0, -40, 0) }); for (let i = 0; i < .6 / d; i++) b.step(d, env(false), () => { }); return b.p; }; assert(f(1 / 60).distanceTo(f(1 / 30)) < .12); });
t('üstten dönüş topu düşürür', () => { const f = w => simulate(V(0, R, 25), V(0, 7, -24), V(w, 0, 0), 0, env(false), z0).p.y; assert(f(-50) < f(0) - .4); });
console.log(n + ' test geçti');
