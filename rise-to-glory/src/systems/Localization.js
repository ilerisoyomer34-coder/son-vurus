// Türkçe ve İngilizce metinler data/languages altındaki JSON dosyalarından gelir
import { json } from '../core/AssetManager.js';
let D = {}, dil = 'tr'; export const lang = () => dil; export async function setLang(l) { dil = l === 'en' ? 'en' : 'tr'; D = await json(`data/languages/${dil}.json`); document.documentElement.lang = dil; } export const t = (k, o) => { let s = D[k] ?? k; if (o) for (const a in o) s = s.replaceAll(`{${a}}`, o[a]); return s; }; export const loc = o => typeof o === 'string' ? o : o?.[dil] ?? o?.tr ?? '';
