// Les sites, chacun sur son côté, dans une fenêtre penchée où tourne le vrai site. On ne le défile qu'une fois entré dedans : un toucher la redresse et l'agrandit, sans rien recharger.
{
  const zone = document.querySelector('.sites'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PC = { l: 1440, h: 900 }, TEL = { l: 390, h: 720 };
  let interdit = false, ouverte = null;
  document.addEventListener('securitypolicyviolation', e => { if (/frame|child/.test(e.effectiveDirective)) { interdit = true; zone.querySelectorAll('iframe').forEach(i => i.remove()); } });
  zone.innerHTML = SITES.map((s, i) => `<article class="site site--${i % 2 ? 'gauche' : 'droite'}" id="site-${s.id}" data-etape="${s.nom}" data-cote="${i % 2 ? 'droite' : 'gauche'}" style="--fond:${s.fond};--accent:${s.accent};--sur:${s.sur};--police:'${s.police}';--facteur:${s.taille}">
    <svg class="vague" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="${['M0 120V62C190 8 372 4 566 46s352 62 540 22 254-62 334-34v86z', 'M0 120V40c150-44 330-32 520 14s338 60 520 20S1330 6 1440 44v76z', 'M0 120V70C210 118 356 14 590 26s372 84 566 58 210-70 284-62v98z'][i % 3]}"/></svg>
    <div class="site__dit"><h2${s.haut ? ' class="est-haut"' : ''}>${s.nom}</h2><p>${s.dit}</p><button class="appel" type="button">Visiter</button></div>
    <div class="site__scene"><div class="fenetre"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${s.nom}</span><button type="button" class="fenetre__sortir">Sortir</button></div>
      <div class="fenetre__vue" style="background-image:url(images/affiches/${s.id}.webp)"></div><button class="fenetre__toucher" type="button" aria-label="Visiter le site ${s.nom}"></button></div></div></div>
  </article>`).join('') + '<div class="sites__voile"></div>';
  const voile = zone.querySelector('.sites__voile');
  zone.querySelectorAll('.site').forEach((el, i) => {
    const f = el.querySelector('.fenetre'), vue = el.querySelector('.fenetre__vue'), s = SITES[i]; let cadre = null;
    const mesurer = () => { const F = innerWidth < 760 ? TEL : PC; f.style.setProperty('--l', F.l); f.style.setProperty('--h', F.h); f.style.setProperty('--e', vue.clientWidth / F.l); };
    new ResizeObserver(mesurer).observe(vue); mesurer();
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !cadre && !interdit) { cadre = Object.assign(document.createElement('iframe'), { title: s.nom, src: s.adresse, tabIndex: -1 }); cadre.onload = () => cadre?.classList.add('est-prete'); vue.append(cadre); } else if (!e.isIntersecting && cadre && ouverte?.f !== f) { cadre.remove(); cadre = null; } }, { rootMargin: '70% 0px' }).observe(el);
    const entrer = () => {
      if (interdit) { const a = Object.assign(document.createElement('a'), { href: s.adresse, target: '_blank', rel: 'noopener' }); a.click(); return; } if (ouverte) return;
      // de sa place penchée jusqu'au milieu de l'écran, à la plus grande taille qui tienne
      const b = f.parentNode.getBoundingClientRect(), l = f.offsetWidth, h = f.offsetHeight, tel = innerWidth < 760, k = Math.min((innerWidth - (tel ? 0 : 60)) / l, (innerHeight - (tel ? 0 : 44)) / h);
      f.style.setProperty('--vx', `${innerWidth / 2 - (b.left + b.width / 2)}px`); f.style.setProperty('--vy', `${innerHeight / 2 - (b.top + b.height / 2)}px`); f.style.setProperty('--vk', k);
      ouverte = { f, el, d: el.querySelector('.appel') }; el.classList.add('est-dedans'); voile.classList.add('est-la'); document.documentElement.classList.add('dedans'); if (cadre) cadre.tabIndex = 0; el.querySelector('.fenetre__sortir').focus({ preventScroll: true, focusVisible: false });
    };
    el.querySelector('.appel').onclick = el.querySelector('.fenetre__toucher').onclick = entrer; el.querySelector('.fenetre__sortir').onclick = sortir;
  });
  function sortir() { if (!ouverte) return; const o = ouverte; ouverte = null; o.el.classList.remove('est-dedans'); o.el.classList.add('sort'); setTimeout(() => o.el.classList.remove('sort'), 700); voile.classList.remove('est-la'); document.documentElement.classList.remove('dedans'); const i = o.f.querySelector('iframe'); if (i) i.tabIndex = -1; o.d.focus({ preventScroll: true, focusVisible: false }); }
  voile.onclick = sortir; addEventListener('keydown', e => { if (e.key === 'Escape') sortir(); }); addEventListener('resize', sortir);
  // La fenêtre se redresse un peu en passant au milieu, et suit la souris
  const scenes = [...zone.querySelectorAll('.site__scene')]; const pencher = () => scenes.forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom < -200 || b.top > innerHeight + 200) return; e.style.setProperty('--p', ((b.top + b.height / 2) / innerHeight - .5).toFixed(3)); });
  if (!calme) addEventListener('scroll', pencher, { passive: true }); pencher();
}
