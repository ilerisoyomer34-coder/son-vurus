// Küçük arayüz yardımcıları
export const $ = s => document.querySelector(s); export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const screen = id => { for (const e of document.querySelectorAll('.screen')) e.classList.toggle('on', e.id === id); };
export const STAR = a => `<svg viewBox="0 0 24 24" class="${a ? 'd' : ''}" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`; export const stars3 = m => `<span class="stars">${STAR(m & 1)}${STAR(m & 2)}${STAR(m & 4)}</span>`; export const count = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
