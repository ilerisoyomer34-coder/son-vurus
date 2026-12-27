// Modüller birbirini tanımadan haberleşir
const m = new Map();
export const bus = { on(e, f) { (m.get(e) || m.set(e, new Set()).get(e)).add(f); return () => m.get(e).delete(f); }, emit(e, ...a) { m.get(e)?.forEach(f => f(...a)); } };
