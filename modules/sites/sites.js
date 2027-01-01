// Les sites, chacun sur son côté, dans une fenêtre penchée. Elle montre le vrai loader du site, figé. On clique : la
// fenêtre s'agrandit, le loader part, et on est dans le vrai site.
// La page de la fenêtre a la taille du navigateur : une fois ouverte, le site est à l'échelle 1, et la fenêtre tient
// toujours en entier. La croix la remet sur son loader.
// Le bouton de chaque site est un vrai bouton de chez lui : la fourchette de Hashtag, la pelle de Gusto, la plaque
// émaillée de Chez Nous (SEA, outils/3DWEB/sites) ; il fait son geste, puis on entre.
// Sous lui, de la même largeur, « Direction artistique » mène à la fiche (projets/<id>/), écrit sur un objet de chez
// lui aussi : un coup de pinceau, le rabat d'un carton à pizza, la devanture du kebab.
{
  const zone = document.querySelector('.sites'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, BARRE = 30, BORD = 10;
  // Une adresse posée dans une variable se lit depuis la feuille qui s'en sert : elle part donc entière
  const ici = image => new URL(image, document.baseURI).href;
  const BOUTONS = {
    hashtag: 'Visiter<span class="visite__rond"><svg viewBox="0 0 84 84" aria-hidden="true"><path id="visite-tour" d="M42 42m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0" fill="none"/><text textLength="204"><textPath href="#visite-tour" textLength="204">ONLY YOU MATTER • </textPath></text></svg><i></i></span><img class="visite__goutte" src="images/boutons/goutte.webp" alt=""><img class="visite__fourchette" src="images/boutons/fourchette.webp" alt="" width="900" height="149"><img class="visite__cri" src="images/boutons/grrrr-cri.webp" alt="">',
    gusto: '<img class="visite__bois" src="images/boutons/pelle.webp" alt="" width="820" height="285"><img class="visite__pizza" src="images/boutons/pizza.webp" alt="" width="460" height="460"><b>Visiter</b>',
    cheznous: '<img src="images/boutons/visiter-cheznous.webp" alt="" width="744" height="240">',
  };
  // Le geste de chacun : la fourchette se secoue, crie et goutte ; la pizza saute de la pelle ; la plaque se balance
  const GESTES = {
    hashtag: b => { b.querySelector('.visite__fourchette').animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '-3deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 520); b.querySelector('.visite__cri').animate([{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1.1, offset: .25 }, { opacity: 1, scale: 1, offset: .75 }, { opacity: 0, scale: .9 }], { duration: 760, easing: 'cubic-bezier(.3,1.4,.5,1)' }); b.querySelector('.visite__goutte').animate([{ opacity: 0, translate: '0 0', scale: '.6 .5' }, { opacity: 1, translate: '0 2px', scale: 1, offset: .3 }, { opacity: 0, translate: '0 44px', scale: '.8 1.2' }], { duration: 900, easing: 'ease-in' }); },
    gusto: b => b.querySelector('.visite__pizza').animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-46%) scale(1.16) rotate(190deg)', offset: .48, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'scale(1.05,.95) rotate(360deg)', offset: .84 }, { transform: 'rotate(360deg)' }], 720),
    cheznous: b => b.animate([{ rotate: '0deg' }, { rotate: '7deg', offset: .16 }, { rotate: '-7deg', offset: .36 }, { rotate: '4deg', offset: .56 }, { rotate: '-3deg', offset: .76 }, { rotate: '0deg' }], 1100),
  };
  let interdit = false, ouverte = null;
  // La barre de défilement du site laisse une gouttière blanche à droite : sa largeur, mesurée ici, sort du cadre
  const gouttiere = () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;width:100px;height:100px;overflow:scroll;scrollbar-width:auto'; document.body.append(d); const l = d.offsetWidth - d.clientWidth; d.remove(); return l; };
  document.addEventListener('securitypolicyviolation', e => { if (/frame|child/.test(e.effectiveDirective)) { interdit = true; } });
  zone.innerHTML = SITES.map((s, i) => `<article class="site site--${i % 2 ? 'gauche' : 'droite'}" id="site-${s.id}" data-etape="${s.nom}" data-cote="${i % 2 ? 'droite' : 'gauche'}" style="--fond:${s.fond};--accent:${s.accent};--sur:${s.sur};--police:'${s.police}';--facteur:${s.taille}">
    <i class="lisiere" data-m="${s.bord}" aria-hidden="true"></i>
    <div class="site__dit"><h2${s.haut ? ' class="est-haut"' : ''}>${s.nom}</h2><p>${s.dit}</p>${s.adresse ? `<button class="visite visite--${s.id}" type="button" aria-label="Visiter ${s.nom}">${BOUTONS[s.id]}</button>` : ''}<a class="site__fiche site__fiche--${s.id}" href="projets/${s.id}/" aria-label="Direction artistique de ${s.nom}"><b>Direction artistique</b></a></div>
    <div class="site__scene"><div class="fenetre"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i>${SIGNE}<button type="button" class="fenetre__sortir" aria-label="Sortir du site"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20"/><path d="m4 4 16 16M20 4 4 20"/></svg></button></div>
      <div class="fenetre__vue" style="--pc:url(${ici(`images/loaders/${s.id}-pc.webp`)});--tel:url(${ici(`images/loaders/${s.id}-tel.webp`)})"></div>${s.adresse ? `<button class="fenetre__toucher" type="button" aria-label="Visiter le site ${s.nom}"></button>` : ''}</div></div></div>
  </article>`).join('') + '<div class="sites__voile"></div>';
  const voile = zone.querySelector('.sites__voile');
  zone.querySelectorAll('.site').forEach((el, i) => {
    const f = el.querySelector('.fenetre'), vue = el.querySelector('.fenetre__vue'), s = SITES[i]; let k = 1;
    const mesurer = () => {
      if (ouverte?.f === f) return; const tel = innerWidth < 760, w = vue.clientWidth; if (!w) return; k = (innerWidth - (tel ? 0 : 48)) / (w + 2 * BORD);
      const l = w * k, h = innerHeight - (tel ? 0 : 28) - (BARRE + 2 * BORD) * k; f.style.setProperty('--l', l.toFixed(1)); f.style.setProperty('--h', h.toFixed(1)); f.style.setProperty('--e', 1 / k); f.style.setProperty('--gouttiere', gouttiere());
    };
    new ResizeObserver(mesurer).observe(vue); addEventListener('resize', mesurer); mesurer();
    if (!s.adresse) return;   // fermé : la fenêtre se regarde, on n'y entre pas
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fetch(s.adresse, { mode: 'no-cors' }).catch(() => {}); } }, { rootMargin: '60% 0px' }).observe(el);   // le site est déjà là quand on clique
    const entrer = () => {
      if (interdit) { Object.assign(document.createElement('a'), { href: s.adresse, target: '_blank', rel: 'noopener' }).click(); return; } if (ouverte) return; mesurer();
      const b = f.parentNode.getBoundingClientRect(), cadre = Object.assign(document.createElement('iframe'), { title: s.nom, src: s.adresse }), depart = performance.now();
      // Le loader figé reste dessous jusqu'à ce que le vrai soit peint : aucun écran vide entre les deux
      (function attendre() { if (!cadre.isConnected && performance.now() - depart > 60) return; let la = false; try { la = cadre.contentDocument.URL !== 'about:blank' && cadre.contentDocument.body?.childElementCount > 0; } catch { la = performance.now() - depart > 500; } if (la) requestAnimationFrame(() => requestAnimationFrame(() => cadre.classList.add('est-prete'))); else requestAnimationFrame(attendre); })(); vue.append(cadre);
      f.style.setProperty('--vx', `${innerWidth / 2 - (b.left + b.width / 2)}px`); f.style.setProperty('--vy', `${innerHeight / 2 - (b.top + b.height / 2)}px`); f.style.setProperty('--vk', k);
      ouverte = { f, el, cadre, large: innerWidth, d: el.querySelector('.visite') }; el.classList.add('est-dedans'); voile.classList.add('est-la'); document.documentElement.classList.add('dedans'); el.querySelector('.fenetre__sortir').focus({ preventScroll: true, focusVisible: false });
    };
    const b = el.querySelector('.visite'); let geste = 0; const remuer = () => { if (calme || performance.now() - geste < 1100) return; geste = performance.now(); GESTES[s.id](b); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') remuer(); }); b.onclick = () => { geste = 0; remuer(); setTimeout(entrer, calme || interdit ? 0 : 340); }; el.querySelector('.fenetre__toucher').onclick = entrer; el.querySelector('.fenetre__sortir').onclick = sortir;
  });
  function sortir() { if (!ouverte) return; const o = ouverte; ouverte = null; o.el.classList.remove('est-dedans'); o.el.classList.add('sort'); o.cadre.classList.remove('est-prete'); setTimeout(() => { o.el.classList.remove('sort'); o.cadre.remove(); }, 700); voile.classList.remove('est-la'); document.documentElement.classList.remove('dedans'); o.d.focus({ preventScroll: true, focusVisible: false }); }
  voile.onclick = sortir; addEventListener('keydown', e => { if (e.key === 'Escape') sortir(); }); addEventListener('resize', () => { if (ouverte && innerWidth !== ouverte.large) sortir(); });
  // La fenêtre se redresse un peu en passant au milieu, et suit la souris
  const scenes = [...zone.querySelectorAll('.site__scene')]; const pencher = () => scenes.forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom < -200 || b.top > innerHeight + 200) return; e.style.setProperty('--p', ((b.top + b.height / 2) / innerHeight - .5).toFixed(3)); });
  if (!calme) addEventListener('scroll', pencher, { passive: true }); pencher();
}
