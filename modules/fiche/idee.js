// L'idée d'un projet, en deux lignes, et ce qu'elle change.
import { p, zone } from './socle.js';
export const html = () => zone(1, 'idee', `<h2 style="--accent:${p.fort ?? p.accent}">${p.idee.map(l => `<span data-large=".8">${l}</span>`).join('')}</h2><ul>${p.phrases.map(l => `<li>${l}</li>`).join('')}</ul>`);
