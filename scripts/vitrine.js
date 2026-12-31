// Mes projets : quatre grandes pages posées l'une sur l'autre, chacune dans la robe de son projet, avec ses vrais écrans. On défile, la suivante recouvre celle d'avant par sa matière, et le MacBook change d'écran pendant qu'on s'arrête.
// Tout le bloc ouvre la robe (projets/<id>/). Le contenu vient de projets-donnees.js, les appareils d'appareils.js ; le dessin : la fin de style.css. Rien ne bouge hors de l'écran, tout passe par transform.
{
  const zone = document.querySelector('.vitrine'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = v => Math.min(1, Math.max(0, v)), doux = t => t * t * (3 - 2 * t);
  const image = (p, n, l, h) => `<img data-src="images/projets/${p.id}/${n}.webp" width="${l}" height="${h}" alt="" draggable="false">`;
  // Le bouton de chaque projet est un objet de chez lui
  const BOUTONS = {
    hashtag: '<b>Direction artistique</b><img data-src="images/boutons/fourchette.webp" width="900" height="149" alt="" draggable="false">',
    gusto: '<img data-src="images/projets/gusto/pelle.webp" width="700" height="243" alt="" draggable="false"><b>Direction artistique</b>',
    cheznous: '<b>Direction artistique</b>',
    cab: '<b>Direction artistique</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const BORDS = { gusto: 'images/projets/gusto/m1.webp', cheznous: 'images/bordures/creme.webp' };
  const ordre = ['hashtag', 'gusto', 'cab', 'cheznous'].map(n => PROJETS.find(p => p.id === n));   // deux rouges ne se suivent pas
  zone.insertAdjacentHTML('beforeend', ordre.map(p => `<a class="robe robe--${p.id}${p.haut ? ' est-haut' : ''}" href="projets/${p.id}/" aria-label="Direction artistique de ${p.nom}" style="--fond:${p.fonds[0]};--encre:${p.encres[0]};--police:${p.police.replace(/"/g, '\'')}">
    ${BORDS[p.id] ? `<i class="robe__bord" style="background-image:url(${BORDS[p.id]})" aria-hidden="true"></i>` : p.id === 'cab' ? '<svg class="robe__vague" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 91V52c50-12 100 20 190 20S440 18 610 32s246 42 388 72 262-36 442-70v57z"/></svg>' : ''}
    <div class="robe__dedans">${p.mur ? '<i class="robe__mur" aria-hidden="true"></i>' : ''}
      <h3>${p.nom}</h3><p class="robe__etat">${p.etat}</p>
      <div class="robe__mac">${APPAREILS.mac(image(p, 'pc0', 1360, 850) + image(p, 'pc1', 1360, 850))}</div>
      ${p.tel.slice(0, 2).map(([n, haut], i) => `<div class="tel robe__tel robe__tel--${i}">${APPAREILS.iphone(image(p, n, 640, 1385), haut)}</div>`).join('')}
      <dl>${[['Secteur', p.secteur], ['Année', '2026'], ['Mon rôle', p.role], ['Fait avec', p.avec]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <span class="robe__voir">${BOUTONS[p.id]}</span>
    </div></a>`).join(''));
  const fiches = [...zone.querySelectorAll('.robe')].map(e => ({ e, dedans: e.querySelector('.robe__dedans'), nom: e.querySelector('h3'), mac: e.querySelector('.robe__mac'), second: e.querySelector('.mac__vue img+img'), tels: [...e.querySelectorAll('.robe__tel')] }));
  // Les images partent bien avant qu'on arrive
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); zone.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.decode?.().catch(() => {}); }); }, { rootMargin: '300% 0px' }).observe(zone);
  // Le nom prend la largeur de sa place, sans dépasser sa part de la hauteur (--part)
  const mesurer = l => { const n = document.createRange(); n.selectNodeContents(l); return n.getBoundingClientRect().width; };
  let visible = false, demande = 0, colle = true;
  const poser = () => {
    demande = 0; if (!visible) return; const h = innerHeight;
    fiches.forEach((f, i) => {
      const haut = f.e.getBoundingClientRect().top, suivante = fiches[i + 1]?.e.getBoundingClientRect().top ?? h * 2; if (haut > h * 1.2 || (colle && suivante < -h * .1)) return;
      const entre = doux(borner(1 - haut / h)), reste = colle ? borner((h * 1.44 - suivante) / (h * .34)) : borner((h * .3 - haut) / (h * .4));   // reste : on est arrêté dessus
      f.mac.style.transform = `translate3d(0,${((1 - entre) * 22).toFixed(2)}%,0)`; f.tels.forEach((t, n) => { t.style.transform = `translate3d(0,${((1 - entre) * (n ? 74 : 46)).toFixed(2)}%,0)`; });
      f.second.style.transform = `translate3d(0,${((1 - doux(i === fiches.length - 1 ? borner(-(fiches[i].e.parentNode.getBoundingClientRect().bottom - h * 1.42) / (h * .34)) : reste)) * 100).toFixed(2)}%,0)`;
    });
  };
  const suivre = () => { if (!demande && visible) demande = requestAnimationFrame(poser); }, tout = () => { colle = getComputedStyle(fiches[0].e).position === 'sticky'; for (const { nom, dedans } of fiches) { nom.style.fontSize = '100px'; const part = parseFloat(getComputedStyle(nom).getPropertyValue('--part')) || .2; nom.style.fontSize = `${Math.min(100 * nom.clientWidth / mesurer(nom), dedans.clientHeight * part).toFixed(1)}px`; } suivre(); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; suivre(); }, { rootMargin: '20% 0px' }).observe(zone); if (!calme) addEventListener('scroll', suivre, { passive: true }); else fiches.forEach(f => { f.second.style.visibility = 'hidden'; });
  new ResizeObserver(tout).observe(zone); document.fonts.ready.then(tout); for (const p of PROJETS) document.fonts.load(`40px ${p.police}`).then(tout);
}
