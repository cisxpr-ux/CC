// L'agence. Trois mots géants, et à droite, dans la fenêtre penchée, le vrai travail qui va avec : la page défile dedans pendant qu'on défile. Aucun dessin, aucun faux commerce. Le ticket : ticket.js.
// Les textes : METIERS, dans donnees.js. Tout suit le défilement, dans les deux sens ; la boucle ne tourne que tant que la scène est à l'écran et bouge encore.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = t => t * t * (3 - 2 * t);
  const zone = $('.metiers'), liste = $('.metiers__liste'), N = METIERS.length;
  liste.innerHTML = METIERS.map((m, i) => `<li style="--accent:${m.accent}"><button type="button" data-i="${i}"><b>${m.mot}</b><span>${m.dit}</span></button></li>`).join('');
  $('.metiers__ecrans').innerHTML = METIERS.map(m => `<div class="metiers__ecran" style="--accent:${m.accent}"><div class="fenetre"><div class="echelle"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${m.nom}</span></div><div class="metiers__vue"${m.fond ? ` style="background:${m.fond}"` : ''}>${m.bande ? `<img src="${m.bande}" width="1000" height="${m.h}" alt="" draggable="false">` : `<video${m.fond ? ' class="est-entier"' : ''} src="${m.film}" poster="${m.affiche}" muted${m.etapes ? '' : ' loop'} playsinline preload="auto"></video>${m.etapes ? `<video class="metiers__retour" src="${m.retour}" muted playsinline preload="auto"></video>` : ''}<i class="metiers__pause"><svg viewBox="0 0 24 24"><path d="M7 4.500c0-1.200 1.300-2 2.400-1.300l10.500 6.500c1 .6 1 2 0 2.600L9.400 20.800C8.300 21.500 7 20.700 7 19.500z"/></svg></i>`}</div></div></div></div>`).join('');
  // Un métier dont le clip avance étape par étape prend plus de place : un cran de défilement par étape. DEBUT : où chacun commence, de 0 à 1
  const POIDS = METIERS.map(m => m.etapes ? m.etapes.length * .8 : 1), TOTAL = POIDS.reduce((a, b) => a + b), DEBUT = POIDS.map((_, i) => POIDS.slice(0, i).reduce((a, b) => a + b, 0) / TOTAL); zone.style.height = `calc(${(TOTAL + 1) * 100}svh)`;
  const rang = q => { let i = N - 1; while (i && q < DEBUT[i]) i--; return i + Math.min(1, (q - DEBUT[i]) * TOTAL / POIDS[i]); };
  METIERS.forEach((m, i) => zone.insertAdjacentHTML('beforeend', `<i class="metiers__ancre" id="${m.ancre}" style="top:calc((100% - 100svh)*${(DEBUT[i] + (m.etapes ? .06 : .5) * POIDS[i] / TOTAL).toFixed(3)})"></i>`));
  const mots = $$('li', liste), ecrans = $$('.metiers__ecran'), vues = ecrans.map(e => $('.metiers__vue', e)), bandes = vues.map(v => $('img', v)), films = vues.map((v, i) => METIERS[i].etapes ? null : $('video', v)), pas = vues.map((v, i) => METIERS[i].etapes && derouler(...$$('video', v), METIERS[i].etapes)); let vu = 0, avant = 0, demande = 0, visible = false, ici = -1;
  // Le clip par étapes : chaque cran de défilement joue la suivante ; en remontant, la même à l'envers, par le film retourné (une vidéo ne sait pas reculer sans hoqueter). (Clément, 31/12/2026, 5 h 37)
  function derouler(aller, revenir, etapes) {
    let ici = etapes[0], vers = ici, joue = null, cherche = false, n = 0, pause = false; const autre = v => v === aller ? revenir : aller, temps = (v, t) => v === aller ? t : v.duration - t;
    aller.addEventListener('loadedmetadata', () => { aller.currentTime = ici; }, { once: true }); revenir.style.visibility = 'hidden';
    function prendre(v) { cherche = true; v.addEventListener('seeked', () => { v.style.visibility = 'visible'; autre(v).style.visibility = 'hidden'; autre(v).pause(); joue = v; cherche = false; }, { once: true }); v.currentTime = temps(v, ici) + .001; }
    function suite() {
      n = 0; if (pause) return; if (!aller.duration || !revenir.duration) { n = requestAnimationFrame(suite); return; } if (cherche) { n = requestAnimationFrame(suite); return; }
      if (joue) ici = temps(joue, joue.currentTime); const d = vers - ici, v = d > 0 ? aller : revenir;
      if (Math.abs(d) < .03 || (joue && joue === autre(v) && Math.abs(d) < .12)) { joue?.pause(); ici = vers; return; }
      if (joue !== v) prendre(v); else { v.playbackRate = Math.abs(d) > 5 ? 3 : 1.5; if (v.paused) v.play().catch(() => {}); } n = requestAnimationFrame(suite);
    }
    // Toucher la fenêtre : en marche, il s'arrête là ; arrêté, il reprend ; à la fin d'une étape, il passe à la suivante
    const toucher = () => { if (pause) { pause = false; n ||= requestAnimationFrame(suite); } else if (n) { pause = true; joue?.pause(); } else return 'suivante'; return pause ? 'pause' : 'marche'; };
    return Object.assign(e => { const t = etapes[e]; if (t === vers) return; vers = t; if (pause) { pause = false; ecrans.forEach(x => x.classList.remove('est-pause')); } if (calme) { aller.currentTime = ici = vers; return; } n ||= requestAnimationFrame(suite); }, { toucher });
  }
  function battre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), r = zone.getBoundingClientRect(), but = rang(borner(-r.top / Math.max(1, r.height - innerHeight))); avant = t; vu = calme ? but : vu + (but - vu) * (1 - Math.exp(-9 * dt)); if (Math.abs(but - vu) < .0006) vu = but;
    const n = Math.min(N - 1, Math.floor(vu)); if (n !== ici) { ici = n; mots.forEach((l, i) => { l.classList.toggle('est-ici', i === n); $('button', l).setAttribute('aria-current', i === n); }); }
    // Un écran arrive d'en bas pendant que l'autre s'en va vers le haut : jamais deux l'un sur l'autre
    ecrans.forEach((e, i) => { const d = vu - i, arrive = i ? doux(borner((d + .16) / .32)) : 1, part = i < N - 1 ? doux(borner((d - .84) / .32)) : 0, y = (1 - arrive) * 118 - part * 118; e.style.visibility = Math.abs(y) < 117 ? 'visible' : 'hidden'; e.style.transform = innerWidth < 760 ? `translateX(${y}vw)` : `translateY(${y}svh) rotate(${(1 - arrive) * 7 - part * 7}deg)`;   // au téléphone, il sort par le côté : il ne passe jamais sur les mots
      if (bandes[i]) bandes[i].style.transform = `translateY(${-borner((d - .1) / .78) * Math.max(0, bandes[i].offsetHeight - vues[i].offsetHeight)}px)`; });
    pas.forEach((f, i) => f?.(Math.min(METIERS[i].etapes.length - 1, Math.floor(borner((but - i) / .86) * METIERS[i].etapes.length))));
    films.forEach((f, i) => { if (!f) return; const la = ecrans[i].style.visibility === 'visible'; if (la && f.paused && !calme && !f.dataset.pause) f.play().catch(() => {}); else if (!la && !f.paused) { f.pause(); f.currentTime = 0; } if (!la && f.dataset.pause) { f.dataset.pause = ''; ecrans[i].classList.remove('est-pause'); } });   // un clip repart toujours de son début
    if (vu !== but) suivre();
  }
  const suivre = () => { if (!demande && visible) demande = requestAnimationFrame(battre); };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre); new IntersectionObserver(([e]) => { visible = e.isIntersecting; avant = performance.now(); if (!visible) films.forEach(f => f?.pause()); suivre(); }, { rootMargin: '20% 0px' }).observe(zone);
  // Lecture et pause, sur la fenêtre elle-même (6 h 09)
  ecrans.forEach((e, i) => { e.onclick = () => { const f = films[i]; if (f) { if (f.paused) f.play().catch(() => {}); else f.pause(); e.classList.toggle('est-pause', f.paused); f.dataset.pause = f.paused ? 1 : ''; return; } const r = pas[i]?.toucher(); if (r === 'suivante') scrollBy({ top: innerHeight * .8, behavior: calme ? 'auto' : 'smooth' }); else e.classList.toggle('est-pause', r === 'pause'); }; });
  liste.onclick = e => { const b = e.target.closest('button'); if (b) $(`#${METIERS[b.dataset.i].ancre}`).scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); };

}
