// La page : les applis, les crédits. Le message : parler.js. L'agence : agence.js ; la tête : tete.js.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });

  /* Les applis : des clips dans des fenêtres ; ils jouent seulement à l'écran. */
  const cadre = (dedans, nom, classe = '') => `<div class="fenetre fenetre--fixe ${classe}"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${nom}</span></div>${dedans}</div></div>`;
  $('.applis__pages').innerHTML = APPLIS.map(a => `<figure class="page" style="--accent:${a.accent}">${cadre(`<video src="films/${a.film}.mp4" poster="images/affiches/${a.film}.webp" width="1280" height="800" muted loop playsinline preload="metadata"></video>${a.garde ? `<div class="garde"><i class="garde__cadenas" aria-hidden="true"></i><b>${a.garde}</b><a class="coeur" aria-label="Demander à voir ${a.nom}"><svg viewBox="0 0 120 108" aria-hidden="true"><path class="coeur__onde" d="M60 101C36 83 9 62 9 36 9 19 21 8 36 8c10 0 19 5 24 14C65 13 74 8 84 8c15 0 27 11 27 28 0 26-27 47-51 65z"/><path d="M60 101C36 83 9 62 9 36 9 19 21 8 36 8c10 0 19 5 24 14C65 13 74 8 84 8c15 0 27 11 27 28 0 26-27 47-51 65z"/><path class="coeur__reflet" d="M22 37c0-9 6-15 14-16"/><path class="coeur__curseur" d="M44 32l37 16.500-15.500 5.500L60 69.500z"/></svg></a></div>` : ''}`, a.nom)}<figcaption><h3>${a.titre}</h3><p>${a.dit}</p></figcaption></figure>`).join('');
  const films = new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => { if (isIntersecting && !calme) target.play().catch(() => {}); else target.pause(); })); $$('.page video').forEach(v => films.observe(v));

  const envoi = $('#envoi');
  /* Dinislam est gardé : le cœur part avec un message déjà écrit, sur WhatsApp, ou par e-mail tant que WHATSAPP est vide (donnees.js). Le curseur s'envole, puis la fenêtre s'ouvre. */
  const coeur = $('.coeur'), demande = encodeURIComponent('Bonjour Charles,\n\nJ’aimerais découvrir Dinislam.'); coeur.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${demande}` : `${envoi.href.split('?')[0]}?subject=${encodeURIComponent('Découvrir Dinislam')}&body=${demande}`; if (WHATSAPP) { coeur.target = '_blank'; coeur.rel = 'noopener'; }
  coeur.addEventListener('click', () => { if (!calme) $('.coeur__curseur', coeur).animate([{ transform: 'none' }, { transform: 'translate(-7px,-5px) scale(.9)', offset: .22 }, { transform: 'translate(74px,58px) scale(.5)', opacity: 0, offset: .6 }, { transform: 'translate(-30px,-22px) scale(.5)', opacity: 0, offset: .61 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }); });

  const credits = $('.credits'); $('#credits-ouvrir').onclick = () => credits.showModal(); $('button', credits).onclick = () => credits.close();
}
