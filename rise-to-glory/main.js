import { Game } from './src/core/Game.js';
const g = new Game(); window.rtg = g;
g.start().catch(e => { console.error(e); document.querySelector('#loadT').textContent = 'Yüklenemedi / Failed: ' + e.message; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js').catch(() => { });
