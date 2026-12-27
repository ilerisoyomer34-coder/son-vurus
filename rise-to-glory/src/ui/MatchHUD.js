// Maç ekranı: skor, dakika, görevler, geri sarma, kamera ve parmağın çizdiği çizgi
import { $, esc } from './dom.js';
import { t } from '../systems/Localization.js';
import { label } from '../levels/ObjectiveSystem.js';
import { toScreen } from '../controls/DrawingSystem.js';
import { camera } from '../core/Engine.js';
let tz;
export class MatchHUD {
  constructor(G) { this.G = G; this.c = $('#ink'); this.g = this.c.getContext('2d'); $('#undo').onclick = () => { G.tap(); G.undo(); }; $('#view').onclick = () => { G.tap(); G.nextView(); }; $('#pause').onclick = () => G.pause(); }
  resize() { const s = Math.min(devicePixelRatio, 2); this.c.width = innerWidth * s; this.c.height = innerHeight * s; this.s = s; }
  open(l, a, b) { document.body.classList.add('in'); $('#score').innerHTML = `<b style="--c:${a.kit.a}">${esc(a.short)}</b><i>${l.mode ? l.streak : l.score[0]}</i>${l.mode ? '' : `<i>${l.score[1]}</i><b class="r" style="--c:${b.kit.a}">${esc(b.short)}</b>`}`; $('#minute').textContent = l.mode ? t('streak') : l.minute + "'"; $('#goals').innerHTML = [t('goal.score'), ...l.goals.map(label)].map(x => `<span>${x}</span>`).join(''); this.trail = null; this.state(false); }
  goal(l) { if (!l.mode) $('#score').querySelector('i').textContent = l.score[0] + 1; }
  state(on, undo) { document.body.classList.toggle('draw', on); $('#undo').disabled = !undo; } close() { document.body.classList.remove('in', 'draw'); this.hint(''); this.trail = null; }
  hint(m, s = 0) { const e = $('#hint'); clearTimeout(tz); e.textContent = m; e.classList.toggle('on', !!m); if (s) tz = setTimeout(() => e.classList.remove('on'), s * 1000); }
  big(a, b, k = '') { const e = $('#big'); e.className = k; e.innerHTML = `<b>${a}</b><span>${esc(b || '')}</span>`; void e.offsetWidth; e.classList.add('go'); }
  draw(m, D, pl, dt) {
    const g = this.g, w = innerWidth, h = innerHeight; g.setTransform(this.s, 0, 0, this.s, 0, 0); g.clearRect(0, 0, w, h); if (document.querySelector('.screen.on') || m.replay.play) return; g.lineCap = g.lineJoin = 'round'; if (this.trail && (m.phase.name === 'aim' || m.phase.name === 'live')) this.follow(m, dt); if (m.phase.name !== 'decide') return; const T = performance.now() / 1000;
    const [bx, by] = toScreen(m.ball.p.x, m.ball.p.y, m.ball.p.z); if (!D.active) { const k = (T * .85) % 1; g.strokeStyle = `rgba(47,139,255,${1 - k})`; g.lineWidth = 4; g.beginPath(); g.arc(bx, by, 13 + k * 32, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 15, 0, 7); g.stroke(); return; }
    const v = D.world(m.ball.p); if (v) this.stroke(v.P, D.cancelling ? .3 : 1);
  }
  follow(m, dt) { // vuruştan sonra çizgi sahada kalır, top geçtikçe silinir
    const q = this.trail, b = m.ball; if (m.phase.name === 'live') q.a -= dt * 1.1; if (q.a <= 0) { this.trail = null; return; } const s = Math.hypot(b.p.x - q.b.x, b.p.z - q.b.z), P = m.phase.name === 'live' ? q.p.filter(k => Math.hypot(k.x - q.b.x, k.z - q.b.z) > s) : q.p; if (P.length > 2) this.stroke(P, Math.min(1, q.a * 1.4));
  }
  stroke(W, a) { // sahanın üstüne boyanmış gibi: uzaklaştıkça incelir, ucunda ok
    if (W.length < 3) return; const g = this.g, k = innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360)), P = W.map(q => { const [x, y] = toScreen(q.x, q.y, q.z); return [x, y, Math.min(15, Math.max(4.5, .3 * k / camera.position.distanceTo(q)))]; }), n = P.length - 1, u = P[n], r = Math.max(11, u[2] * 2.1); let c = n; while (c > 1 && Math.hypot(P[c][0] - u[0], P[c][1] - u[1]) < r * 1.5) c--; const A = Math.atan2(u[1] - P[c][1], u[0] - P[c][0]), bx = u[0] - Math.cos(A) * r * 1.1, by = u[1] - Math.sin(A) * r * 1.1;
    const bant = (ek, dy) => { const L = [], R = []; for (let i = 0; i <= c; i++) { const p = P[i], q = P[Math.min(n, i + 1)], o = P[Math.max(0, i - 1)], t = Math.atan2(q[1] - o[1], q[0] - o[0]), s = p[2] * (.45 + .55 * Math.min(1, i / n * 5)) / 2 + ek; L.push([p[0] - Math.sin(t) * s, p[1] + Math.cos(t) * s + dy]); R.push([p[0] + Math.sin(t) * s, p[1] - Math.cos(t) * s + dy]); } const s = P[c][2] / 2 + ek; L.push([bx - Math.sin(A) * s, by + Math.cos(A) * s + dy]); R.push([bx + Math.sin(A) * s, by - Math.cos(A) * s + dy]); g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); R.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); const e = r + ek * 1.6; g.beginPath(); g.moveTo(u[0] + Math.cos(A) * ek * 1.6, u[1] + Math.sin(A) * ek * 1.6 + dy); for (const y of [2.5, -2.5]) g.lineTo(u[0] + Math.cos(A + y) * e * 1.35, u[1] + Math.sin(A + y) * e * 1.35 + dy); g.closePath(); g.fill(); };
    g.globalAlpha = a * .28; g.fillStyle = '#04102a'; bant(2, 4); g.globalAlpha = a; g.fillStyle = '#2f8bff'; bant(2.4, 0); g.fillStyle = '#fff'; bant(0, 0); g.globalAlpha = 1;
  }
}
