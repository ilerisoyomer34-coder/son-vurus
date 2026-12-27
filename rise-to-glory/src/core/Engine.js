// Çizim motoru: sahne, kamera, çözünürlük ve WebGL bağlam kurtarma
import * as T from 'three';

export const scene = new T.Scene();
export const shared = { time: { value: 0 }, light: { value: 1 }, wet: { value: 0 }, gol: { value: 0 } }; // gölgelendiricilerin ortak değerleri
export const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping;
export const camera = new T.PerspectiveCamera(40, 1, .1, 600);
export const canvasTex = (w, h, ciz, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz?.(c.getContext('2d'), c); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const quality = { level: 2, ratio: 1, auto: true, listeners: [] };
export function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, [1, 1.5, 2][quality.level]) * quality.ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
export function setQuality(l) { quality.level = l; quality.listeners.forEach(f => f(l)); resize(); }
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); quality.lost = true; });
renderer.domElement.addEventListener('webglcontextrestored', () => { quality.lost = false; scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); });
