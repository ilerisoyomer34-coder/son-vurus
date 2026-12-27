// Hücum: koşu yolları, boş alan arama, ofsayttan kaçınma, topla buluşma
export function startRuns(match) { // vuruşla birlikte herkes koşusuna çıkar
  const son = match.foes.map(o => o.z).sort((a, b) => a - b), hat = Math.min(match.keeper.z < 3 ? son[0] ?? 99 : son[0] ?? 99, 99);
  for (const o of match.mates) { if (o === match.holder) continue; const r = o.route; if (r) { o.wi++; o.goTo = r; } else o.goTo = openSpace(o, match, hat); o.tempo = 1; }
}
export function openSpace(o, m, hat) { // çevrede birkaç nokta dene: rakibe uzak, kaleye yakın, ofsayt değil
  let en = -1e9, s = null; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = o.x + Math.cos(a) * 4, z = Math.max(5, o.z + Math.sin(a) * 3.5 - 1.5); if (Math.abs(x) > 32) continue; let r = 9; for (const d of m.foes) r = Math.min(r, Math.hypot(d.x - x, d.z - z)); let y = 9; for (const d of m.mates) if (d !== o) y = Math.min(y, Math.hypot(d.x - x, d.z - z)); const p = Math.min(6, r) * 1.6 + Math.min(6, y) * .6 - z * .16 - Math.abs(x) * .06 - (z < hat - .3 && z < m.ball.p.z ? 5 : 0); if (p > en) { en = p; s = { x, z }; } } return s;
}
