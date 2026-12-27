// Bölümler veri dosyalarından okunur; yeni sezon eklemek için data/levels altına JSON koymak yeterlidir
import { json } from '../core/AssetManager.js';
export const SEASONS = ['data/levels/season-01.json'];
export async function loadSeasons() { const l = await Promise.all(SEASONS.map(json)); for (const s of l) for (const v of s.levels) if (!v.ball || !v.mates?.length || !v.goals) throw Error('Eksik bölüm verisi: ' + v.id); return l; }
