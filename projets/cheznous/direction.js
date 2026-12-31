// La direction artistique de Chez Nous : les couleurs sont cinq sauces, chacune sa surface (SEA, chez-nous/outils/pots.py) ; les matières et les pièces sont de vrais volumes (volumes/), une seule carte graphique pour les deux. Appelé par modules/fiche/fiche.js, dessin dans direction.css.
const DIRECTION = {
  couleurs: ({ p, img }) => `<ul class="pots">${p.palette.map(([code, nom], i) => `<li><button type="button" data-code="${code}" aria-label="Copier ${nom}, ${code}"><i>${img(`sauce-${i}`, 'loading="lazy"')}${img('pot', 'loading="lazy"')}</i><b>${nom}</b><small>${code}</small></button></li>`).join('')}</ul>`,
  matieres: ({ p }) => `<div class="objets"><ul>${p.objets.map(([id, nom, matiere]) => `<li class="objet--${id}"><button type="button" data-objet="${id}" aria-label="${nom}, à faire tourner"></button><b>${nom}</b><span>${matiere}</span></li>`).join('')}</ul><canvas aria-hidden="true"></canvas></div>`,
  pieces: ({ p, R, img }) => `<div class="broche"><i class="bord" style="background-image:url(${R}images/bordures/creme.webp)" aria-hidden="true"></i>${img('nuit', 'class="broche__nuit" loading="lazy"')}<canvas aria-hidden="true"></canvas><div class="broche__liste">${p.pieces.map(([, , , nom]) => `<button type="button">${nom}</button>`).join('')}</div></div>`,

  vivre(section, { p, R, calme, copier }) {
    // Un pot touché : la sauce fait un tour dans son bol, le code est copié
    section.querySelector('.pots').addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return; const s = b.querySelector('small');
      if (!calme) { const [sauce, pot] = b.querySelectorAll('img'); sauce.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 1100, easing: 'cubic-bezier(.3,.7,.2,1)' }); pot.parentNode.animate([{ rotate: '0deg', scale: 1 }, { rotate: '-7deg', scale: .95, offset: .2 }, { rotate: '4deg', scale: 1.02, offset: .55 }, { rotate: '0deg', scale: 1 }], { duration: 800, easing: 'ease-out' }); }
      if (await copier(b.dataset.code)) { s.textContent = 'Copié'; setTimeout(() => { s.textContent = b.dataset.code; }, 1300); }
    });
    // Les volumes se montent quand on approche, et rendent la carte graphique quand on s'éloigne : la dernière image reste
    const objets = section.querySelector('.objets'), broche = section.querySelector('.broche'), pres = new Set(); let atelier = null, monte = 0;
    async function monter() {
      const moi = ++monte, [{ ouvrir }, { matieres }, { pieces }, formes] = await Promise.all([import('./volumes/atelier.js'), import('./volumes/matieres.js'), import('./volumes/pieces.js'), fetch('volumes/formes.json').then(r => r.json())]); if (moi !== monte) return;
      const a = atelier = ouvrir(`${R}images/projets/cheznous/`); await matieres(a, objets, formes, calme); if (moi === monte) await pieces(a, broche, formes, p.pieces, calme);
    }
    const oeil = new IntersectionObserver(l => { const avant = pres.size; for (const e of l) pres[e.isIntersecting ? 'add' : 'delete'](e.target); if (pres.size && !avant) monter(); else if (!pres.size && avant) { monte++; atelier?.fermer(); atelier = null; } }, { rootMargin: '90% 0px' }); oeil.observe(objets); oeil.observe(broche);
  },
};
