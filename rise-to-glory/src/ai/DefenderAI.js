// Savunma: markaj, alan, pas kanalı ve pres. Kullanıcının bitmemiş çizimini okumaz; vuruştan sonra tepki verir
export function defend(m, dt) {
  const { foes, mates, holder, ball, diff } = m, sira = foes.filter(o => !o.wall).sort((a, b) => Math.hypot(a.x - ball.p.x, a.z - ball.p.z) - Math.hypot(b.x - ball.p.x, b.z - ball.p.z));
  for (const o of foes) {
    if (o.state !== 'free' || o.wall || o.busy && ball.live) continue; o.think -= dt;
    if (m.phase.kind === 'dribble' && holder) { const i = sira.indexOf(o); if (i < 2 && m.phase.t > .52 - diff * .22) { const d = Math.hypot(o.x - ball.p.x, o.z - ball.p.z); o.goTo = { x: ball.p.x + holder.vx * d * .07, z: ball.p.z + holder.vz * d * .07 }; o.tempo = .92; continue; } }
    if (o.think > 0) continue; o.think = .28; let ad = null, en = 99; for (const q of mates) { const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < en) { en = d; ad = q; } } if (!ad) continue; const hx = ad.goTo?.x ?? ad.x, hz = ad.goTo?.z ?? ad.z, L = Math.hypot(hx, hz) || 1; o.goTo = { x: o.x * .45 + (hx - hx / L * 2.1) * .55, z: o.z * .45 + (hz - hz / L * 2.1) * .55 }; o.tempo = .6 + diff * .15;
  }
}
