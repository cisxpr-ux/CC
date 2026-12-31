// Les sites, chacun sur son côté, dans une fenêtre penchée. Elle montre le vrai loader du site, figé. On clique : la fenêtre s'agrandit, le loader part, et on est dans le vrai site.
// La page de la fenêtre a la taille du navigateur : une fois ouverte, le site est à l'échelle 1, et la fenêtre tient toujours en entier. « Sortir » la remet sur son loader.
{
  const zone = document.querySelector('.sites'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, BARRE = 30, BORD = 10;
  let interdit = false, ouverte = null;
  // La barre de défilement du site laisse une gouttière blanche à droite : sa largeur, mesurée ici, sort du cadre
  const gouttiere = () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;width:100px;height:100px;overflow:scroll;scrollbar-width:auto'; document.body.append(d); const l = d.offsetWidth - d.clientWidth; d.remove(); return l; };
  document.addEventListener('securitypolicyviolation', e => { if (/frame|child/.test(e.effectiveDirective)) { interdit = true; } });
  zone.innerHTML = SITES.map((s, i) => `<article class="site site--${i % 2 ? 'gauche' : 'droite'}" id="site-${s.id}" data-etape="${s.nom}" data-cote="${i % 2 ? 'droite' : 'gauche'}" style="--fond:${s.fond};--accent:${s.accent};--sur:${s.sur};--police:'${s.police}';--facteur:${s.taille}">
    <svg class="vague" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="${['M0 120V62C190 8 372 4 566 46s352 62 540 22 254-62 334-34v86z', 'M0 120V40c150-44 330-32 520 14s338 60 520 20S1330 6 1440 44v76z', 'M0 120V70C210 118 356 14 590 26s372 84 566 58 210-70 284-62v98z'][i % 3]}"/></svg>
    <div class="site__dit"><h2${s.haut ? ' class="est-haut"' : ''}>${s.nom}</h2><p>${s.dit}</p><button class="appel" type="button">Visiter</button></div>
    <div class="site__scene"><div class="fenetre"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${s.nom}</span><button type="button" class="fenetre__sortir">Sortir</button></div>
      <div class="fenetre__vue" style="--pc:url(images/loaders/${s.id}-pc.webp);--tel:url(images/loaders/${s.id}-tel.webp)"></div><button class="fenetre__toucher" type="button" aria-label="Visiter le site ${s.nom}"></button></div></div></div>
  </article>`).join('') + '<div class="sites__voile"></div>';
  const voile = zone.querySelector('.sites__voile');
  zone.querySelectorAll('.site').forEach((el, i) => {
    const f = el.querySelector('.fenetre'), vue = el.querySelector('.fenetre__vue'), s = SITES[i]; let k = 1;
    const mesurer = () => {
      if (ouverte?.f === f) return; const tel = innerWidth < 760, w = vue.clientWidth; if (!w) return; k = (innerWidth - (tel ? 0 : 48)) / (w + 2 * BORD);
      const l = w * k, h = innerHeight - (tel ? 0 : 28) - (BARRE + 2 * BORD) * k; f.style.setProperty('--l', l.toFixed(1)); f.style.setProperty('--h', h.toFixed(1)); f.style.setProperty('--e', 1 / k); f.style.setProperty('--gouttiere', gouttiere());
    };
    new ResizeObserver(mesurer).observe(vue); addEventListener('resize', mesurer); mesurer();
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fetch(s.adresse, { mode: 'no-cors' }).catch(() => {}); } }, { rootMargin: '60% 0px' }).observe(el);   // le site est déjà là quand on clique
    const entrer = () => {
      if (interdit) { Object.assign(document.createElement('a'), { href: s.adresse, target: '_blank', rel: 'noopener' }).click(); return; } if (ouverte) return; mesurer();
      if (s.vu) try { localStorage.setItem(s.vu, '1'); } catch { /* navigation privée : le mot s'affiche */ }
      const b = f.parentNode.getBoundingClientRect(), cadre = Object.assign(document.createElement('iframe'), { title: s.nom, src: s.adresse }), depart = performance.now();
      // Le loader figé reste dessous jusqu'à ce que le vrai soit peint : aucun écran vide entre les deux
      (function attendre() { if (!cadre.isConnected && performance.now() - depart > 60) return; let la = false; try { la = cadre.contentDocument.URL !== 'about:blank' && cadre.contentDocument.body?.childElementCount > 0; } catch { la = performance.now() - depart > 500; } if (la) requestAnimationFrame(() => requestAnimationFrame(() => cadre.classList.add('est-prete'))); else requestAnimationFrame(attendre); })(); vue.append(cadre);
      f.style.setProperty('--vx', `${innerWidth / 2 - (b.left + b.width / 2)}px`); f.style.setProperty('--vy', `${innerHeight / 2 - (b.top + b.height / 2)}px`); f.style.setProperty('--vk', k);
      ouverte = { f, el, cadre, large: innerWidth, d: el.querySelector('.appel') }; el.classList.add('est-dedans'); voile.classList.add('est-la'); document.documentElement.classList.add('dedans'); el.querySelector('.fenetre__sortir').focus({ preventScroll: true, focusVisible: false });
    };
    el.querySelector('.appel').onclick = el.querySelector('.fenetre__toucher').onclick = entrer; el.querySelector('.fenetre__sortir').onclick = sortir;
  });
  function sortir() { if (!ouverte) return; const o = ouverte; ouverte = null; o.el.classList.remove('est-dedans'); o.el.classList.add('sort'); o.cadre.classList.remove('est-prete'); setTimeout(() => { o.el.classList.remove('sort'); o.cadre.remove(); }, 700); voile.classList.remove('est-la'); document.documentElement.classList.remove('dedans'); o.d.focus({ preventScroll: true, focusVisible: false }); }
  voile.onclick = sortir; addEventListener('keydown', e => { if (e.key === 'Escape') sortir(); }); addEventListener('resize', () => { if (ouverte && innerWidth !== ouverte.large) sortir(); });
  // La fenêtre se redresse un peu en passant au milieu, et suit la souris
  const scenes = [...zone.querySelectorAll('.site__scene')]; const pencher = () => scenes.forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom < -200 || b.top > innerHeight + 200) return; e.style.setProperty('--p', ((b.top + b.height / 2) / innerHeight - .5).toFixed(3)); });
  if (!calme) addEventListener('scroll', pencher, { passive: true }); pencher();
}
