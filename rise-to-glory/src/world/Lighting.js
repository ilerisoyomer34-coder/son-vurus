// Güneş, dolgu ve gök ışıkları; hareketli gölge kutusu
import * as T from 'three';
import { scene, quality } from '../core/Engine.js';

export const gunes = new T.DirectionalLight(0xffffff, 3);
gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 5, far: 90 });
gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.02;
gunes.target.position.set(0, 0, 6);
export const dolgu = new T.DirectionalLight(0xffffff, 1), arka = new T.DirectionalLight(0xffffff, 1);
export const gok = new T.HemisphereLight(0xffffff, 0x446633, 1);
scene.add(gunes, gunes.target, dolgu, arka, gok);

quality.listeners.push(k => { const s = [1024, 1024, 2048][k]; if (gunes.shadow.mapSize.x !== s) { gunes.shadow.mapSize.set(s, s); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } });
const fark = new T.Vector3(); export const isikYon = new T.Vector3(-16, 34, 26);
export function shadowFocus(x, z, r = 11) { // gölge haritası oyunun olduğu yere odaklanır
  const c = gunes.shadow.camera, q = r * 2 / gunes.shadow.mapSize.x; fark.set(Math.round(x / q) * q, 0, Math.round(z / q) * q); gunes.target.position.copy(fark); gunes.position.copy(fark).add(isikYon); if (Math.abs(c.right - r) > .5) { c.left = -r; c.right = r; c.top = r * 1.15; c.bottom = -r * 1.15; c.updateProjectionMatrix(); }
}
