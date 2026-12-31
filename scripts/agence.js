// L'agence. Trois mots géants, et à droite, dans la fenêtre penchée, le vrai travail qui va avec : la page défile dedans pendant qu'on défile. Aucun dessin, aucun faux commerce. Puis le ticket s'imprime : comment ça se passe.
// Les textes : METIERS et ETAPES, dans donnees.js. Tout suit le défilement, dans les deux sens ; la boucle ne tourne que tant que la scène est à l'écran et bouge encore.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = t => t * t * (3 - 2 * t), alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const zone = $('.metiers'), liste = $('.metiers__liste'), N = METIERS.length;
  liste.innerHTML = METIERS.map((m, i) => `<li style="--accent:${m.accent}"><button type="button" data-i="${i}"><b>${m.mot}</b><span>${m.dit}</span></button></li>`).join('');
  $('.metiers__ecrans').innerHTML = METIERS.map(m => `<div class="metiers__ecran" style="--accent:${m.accent}"><div class="fenetre"><div class="echelle"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${m.nom}</span></div><div class="metiers__vue">${m.bande ? `<img src="${m.bande}" width="1000" height="${m.h}" alt="" draggable="false">` : `<video src="${m.film}" poster="${m.affiche}" muted loop playsinline preload="metadata"></video>`}</div></div></div></div>`).join('');
  METIERS.forEach((m, i) => zone.insertAdjacentHTML('beforeend', `<i class="metiers__ancre" id="${m.ancre}" style="top:calc((100% - 100svh)*${((i + .5) / N).toFixed(3)})"></i>`));
  const mots = $$('li', liste), ecrans = $$('.metiers__ecran'), vues = ecrans.map(e => $('.metiers__vue', e)), bandes = vues.map(v => $('img', v)), film = $('video', zone); let vu = 0, avant = 0, demande = 0, visible = false, ici = -1;
  function battre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), r = zone.getBoundingClientRect(), but = borner(-r.top / Math.max(1, r.height - innerHeight)) * N; avant = t; vu = calme ? but : vu + (but - vu) * (1 - Math.exp(-9 * dt)); if (Math.abs(but - vu) < .0006) vu = but;
    const n = Math.min(N - 1, Math.floor(vu)); if (n !== ici) { ici = n; mots.forEach((l, i) => { l.classList.toggle('est-ici', i === n); $('button', l).setAttribute('aria-current', i === n); }); }
    // Un écran arrive d'en bas pendant que l'autre s'en va vers le haut : jamais deux l'un sur l'autre
    ecrans.forEach((e, i) => { const d = vu - i, arrive = i ? doux(borner((d + .16) / .32)) : 1, part = i < N - 1 ? doux(borner((d - .84) / .32)) : 0, y = (1 - arrive) * 118 - part * 118; e.style.visibility = Math.abs(y) < 117 ? 'visible' : 'hidden'; e.style.transform = innerWidth < 760 ? `translateX(${y}vw)` : `translateY(${y}svh) rotate(${(1 - arrive) * 7 - part * 7}deg)`;   // au téléphone, il sort par le côté : il ne passe jamais sur les mots
      if (bandes[i]) bandes[i].style.transform = `translateY(${-borner((d - .1) / .78) * Math.max(0, bandes[i].offsetHeight - vues[i].offsetHeight)}px)`; });
    if (film) { const la = ecrans[N - 1].style.visibility === 'visible'; if (la && film.paused && !calme) film.play().catch(() => {}); else if (!la && !film.paused) film.pause(); }
    if (vu !== but) suivre();
  }
  const suivre = () => { if (!demande && visible) demande = requestAnimationFrame(battre); };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre); new IntersectionObserver(([e]) => { visible = e.isIntersecting; avant = performance.now(); if (!visible) film?.pause(); suivre(); }, { rootMargin: '20% 0px' }).observe(zone);
  liste.onclick = e => { const b = e.target.closest('button'); if (b) $(`#${METIERS[b.dataset.i].ancre}`).scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); };

  /* ---------- Le ticket : il sort de la fente à mesure qu'on défile ; chaque ligne reçoit son sticker ---------- */
  const ticket = $('.ticket'), papier = $('.ticket__papier'); $('.ticket__lignes').innerHTML = ETAPES.map(([t, d, s]) => `<li><span>1 ×</span><div><h3>${t}</h3><p>${d}</p></div><img src="images/stickers/${s}.webp" alt="" width="256" height="256" loading="lazy" draggable="false"></li>`).join('');
  const code = $('.ticket__code'); code.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="width:${1 + (alea(i + 5) * 4 | 0)}px"></i>`).join('');
  const lignes = $$('.ticket li'); let tVu = false, tDem = 0, tFait = -1;
  const imprimer = () => { tDem = 0; const b = ticket.getBoundingClientRect(), k = calme ? 1 : borner((innerHeight * .86 - b.top) / (b.height * .95)); if (k === tFait) return; tFait = k; const cran = Math.round(k * 60) / 60, h = papier.offsetHeight; papier.style.transform = `translateY(${(cran - 1) * 100}%)`; lignes.forEach(l => l.classList.toggle('est-sortie', (l.offsetTop + l.offsetHeight * .5) > h * (1 - cran) + 30)); };
  new IntersectionObserver(([e]) => { tVu = e.isIntersecting; if (tVu) imprimer(); }, { rootMargin: '20% 0px' }).observe(ticket); addEventListener('scroll', () => { if (tVu && !tDem) tDem = requestAnimationFrame(imprimer); }, { passive: true });
}
