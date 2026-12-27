// İkili modeller tek JSON pakette durur; her dosya bir kez indirilir ve ilerleme bildirilir
let pack; const memo = new Map(); export const progress = { n: 0, total: 1, on: null };
export const json = u => memo.get(u) || memo.set(u, fetch(u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r.json(); })).get(u);
export async function binary(ad) { const p = await (pack ||= json('assets/models/modeller.json')), s = atob(p[ad]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b.buffer; }
export const track = l => { progress.total = l.length; progress.n = 0; return Promise.all(l.map(p => p.then(v => { progress.n++; progress.on?.(progress.n / progress.total); return v; }))); };
