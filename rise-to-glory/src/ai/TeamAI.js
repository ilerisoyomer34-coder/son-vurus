// Topun fizikle tahmin edilen yoluna göre kim nerede buluşur
export const inBox = q => q[2] < 15 && q[2] > 1 && Math.abs(q[0]) < 13;
export function assign(m) {
  const { path, phase, ball, diff } = m, t0 = phase.t; let en = 9, dost = null, loose = phase.kind !== 'shot' || ball.touch || ball.post;
  for (const o of m.all) { if (o.state === 'act') continue; o.cut = null; const e = o.team, gec = e ? Math.max(0, .8 - diff * .34 - (o.st.reflex - 60) * .003 - t0) : .1; if (e && (!loose || o.wall)) continue; if (o === m.lastKicker && t0 < .7) continue;
    for (const q of path) { const d = Math.max(0, Math.hypot(q[0] - o.x, q[2] - o.z) - (e ? .35 : .6)), boy = inBox(q) && !e ? 2.25 : 1.35; if (q[1] > boy || q[2] < .3) continue; if (d / o.max + gec + (d > 1 ? .16 : 0) <= q[3]) { o.cut = q; break; } } if (!e && o.cut && o.cut[3] < en) { en = o.cut[3]; dost = o; } }
  if (phase.target && phase.target.cut && phase.target.cut[3] < en + .35) dost = phase.target;
  if (!dost && loose && path.length) { const s = path[path.length - 1]; let u = 99; for (const o of m.mates) if (o !== m.lastKicker) { const d = Math.hypot(o.x - s[0], o.z - s[2]); if (d < u) { u = d; dost = o; } } if (dost) dost.cut = s; }
  if (dost && loose) { dost.goTo = { x: dost.cut[0], z: dost.cut[2] }; dost.tempo = 1; } let n = 0; for (const o of m.foes.filter(o => o.cut && !o.wall).sort((a, b) => a.cut[3] - b.cut[3])) if (n++ < 2) { o.goTo = { x: o.cut[0], z: o.cut[2] }; o.tempo = 1; o.busy = true; } else o.busy = false;
}
export function separate(l) { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], A = a.state === 'free', B = b.state === 'free'; if (!A && !B) continue; const dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz) || .01; if (m < .66) { const e = (.66 - m) / m, k = A ? B ? .5 : 1 : 0; a.x -= dx * e * k; a.z -= dz * e * k; b.x += dx * e * (1 - k); b.z += dz * e * (1 - k); } } }
