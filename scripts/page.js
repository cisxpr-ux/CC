// La page : la barre, les applis, le message, les crédits. L'agence : agence.js.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });

  /* La barre se range quand on descend, revient quand on remonte. */
  const barre = $('.barre'); let avant = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) > 6) { barre.classList.toggle('est-rangee', y > avant && y > 120); avant = y; } }, { passive: true });
  addEventListener('entree', () => barre.classList.remove('est-rangee'));   // sorti du menu : la barre arrive

  /* Les applis : des clips dans des fenêtres ; ils jouent seulement à l'écran. */
  const cadre = (dedans, nom, classe = '') => `<div class="fenetre fenetre--fixe ${classe}"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${nom}</span></div>${dedans}</div></div>`;
  $('.applis__pages').innerHTML = APPLIS.map(a => `<figure class="page" style="--accent:${a.accent}">${cadre(`<video src="films/${a.film}.mp4" poster="images/affiches/${a.film}.webp" width="1280" height="800" muted loop playsinline preload="metadata"></video>${a.garde ? `<div class="garde"><i class="garde__cadenas" aria-hidden="true"></i><b>${a.garde[0]}</b>${a.garde.slice(1).map(l => `<p>${l}</p>`).join('')}<a class="coeur" aria-label="Demander à voir ${a.nom}"><svg viewBox="0 0 120 108" aria-hidden="true"><path class="coeur__onde" d="M60 101C36 83 9 62 9 36 9 19 21 8 36 8c10 0 19 5 24 14C65 13 74 8 84 8c15 0 27 11 27 28 0 26-27 47-51 65z"/><path d="M60 101C36 83 9 62 9 36 9 19 21 8 36 8c10 0 19 5 24 14C65 13 74 8 84 8c15 0 27 11 27 28 0 26-27 47-51 65z"/><path class="coeur__reflet" d="M22 37c0-9 6-15 14-16"/><path class="coeur__curseur" d="M44 32l37 16.500-15.500 5.500L60 69.500z"/></svg></a></div>` : ''}`, a.nom)}<figcaption><h3>${a.nom}</h3><p>${a.dit}</p></figcaption></figure>`).join('');
  const films = new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => { if (isIntersecting && !calme) target.play().catch(() => {}); else target.pause(); })); $$('.page video').forEach(v => films.observe(v));

  /* Le message s'écrit avec ce qu'on choisit. */
  const metier = $('#metier'), choix = $('.choix'), envoi = $('#envoi'), copie = $('#copie');
  choix.innerHTML = ENVIES.map(([e, s]) => `<button type="button" aria-pressed="false"><img src="images/stickers/${s}.webp" alt="" width="256" height="256" loading="lazy" draggable="false">${e}</button>`).join('');
  const message = () => { const v = $$('[aria-pressed=true]', choix).map(b => b.textContent.toLowerCase()); return ['Bonjour Charles,', '', metier.value.trim() ? `Mon activité : ${metier.value.trim()}.` : '', v.length ? `J'aimerais : ${v.join(', ')}.` : '', '', 'On en parle ?'].filter((l, i, t) => l || t[i - 1]).join('\n'); };
  const ecrire = () => { envoi.href = `mailto:cisxpr@gmail.com?subject=${encodeURIComponent('Mon site')}&body=${encodeURIComponent(message())}`; };
  choix.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); ecrire(); } });
  metier.addEventListener('input', ecrire); $('.parler form').addEventListener('submit', e => e.preventDefault()); ecrire();
  copie.onclick = async () => { let dit = 'Message copié'; try { await navigator.clipboard.writeText(message()); } catch { dit = 'Copie refusée'; } copie.textContent = dit; setTimeout(() => { copie.textContent = 'Copier le message'; }, 1800); };

  /* Dinislam est gardé : le cœur part avec un message déjà écrit, sur WhatsApp, ou par e-mail tant que WHATSAPP est vide (donnees.js). Le curseur s'envole, puis la fenêtre s'ouvre. */
  const coeur = $('.coeur'), demande = encodeURIComponent('Bonjour Charles,\n\nJ’aimerais découvrir Dinislam.'); coeur.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${demande}` : `${envoi.href.split('?')[0]}?subject=${encodeURIComponent('Découvrir Dinislam')}&body=${demande}`; if (WHATSAPP) { coeur.target = '_blank'; coeur.rel = 'noopener'; }
  coeur.addEventListener('click', () => { if (!calme) $('.coeur__curseur', coeur).animate([{ transform: 'none' }, { transform: 'translate(-7px,-5px) scale(.9)', offset: .22 }, { transform: 'translate(74px,58px) scale(.5)', opacity: 0, offset: .6 }, { transform: 'translate(-30px,-22px) scale(.5)', opacity: 0, offset: .61 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }); });

  const credits = $('.credits'); $('#credits-ouvrir').onclick = () => credits.showModal(); $('button', credits).onclick = () => credits.close();
}
