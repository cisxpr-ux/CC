// La page : les pages penchées, les savoir-faire, le message, les crédits.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });

  /* La barre se range quand on descend, revient quand on remonte. */
  const barre = $('.barre'); let avant = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) > 6) { barre.classList.toggle('est-rangee', y > avant && y > 120); avant = y; } }, { passive: true });
  addEventListener('entree', () => barre.classList.remove('est-rangee'));   // l'anneau s'est posé : la barre arrive

  /* Les applications se redressent en arrivant au milieu de l'écran ; les films jouent seulement à l'écran. */
  const pages = $$('.page'), redresser = () => pages.forEach(p => { const b = p.getBoundingClientRect(), m = (b.top + b.height / 2) / innerHeight - .5; p.style.setProperty('--penche', Math.min(1.5, .55 + Math.abs(m) * 1.3).toFixed(3)); });
  if (!calme) addEventListener('scroll', redresser, { passive: true }); redresser();
  new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => { if (isIntersecting && !calme) target.play().catch(() => {}); else target.pause(); })).observe($('.page video'));
  const carnet = $('iframe[data-src]');
  new IntersectionObserver(([e], g) => { if (e.isIntersecting) { g.disconnect(); carnet.src = carnet.dataset.src; } }, { rootMargin: '900px' }).observe(carnet);

  $('.savoir dl').innerHTML = SAVOIR.map(([i, t, d]) => `<div><img src="images/objets/${i}.webp" alt="" width="560" height="560" loading="lazy" draggable="false"><dt>${t}</dt><dd>${d}</dd></div>`).join('');

  /* Le message s'écrit avec ce qu'on choisit. */
  const metier = $('#metier'), choix = $('.choix'), envoi = $('#envoi'), copie = $('#copie');
  choix.innerHTML = ENVIES.map(e => `<button type="button" aria-pressed="false">${e}</button>`).join('');
  const message = () => { const v = $$('[aria-pressed=true]', choix).map(b => b.textContent.toLowerCase()); return ['Bonjour Charles,', '', metier.value.trim() ? `Mon activité : ${metier.value.trim()}.` : '', v.length ? `J'aimerais : ${v.join(', ')}.` : '', '', 'On en parle ?'].filter((l, i, t) => l || t[i - 1]).join('\n'); };
  const ecrire = () => { envoi.href = `mailto:cisxpr@gmail.com?subject=${encodeURIComponent('Mon site')}&body=${encodeURIComponent(message())}`; };
  choix.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); ecrire(); } });
  metier.addEventListener('input', ecrire); $('.parler form').addEventListener('submit', e => e.preventDefault()); ecrire();
  copie.onclick = async () => { let dit = 'Message copié'; try { await navigator.clipboard.writeText(message()); } catch { dit = 'Copie refusée'; } copie.textContent = dit; setTimeout(() => { copie.textContent = 'Copier le message'; }, 1800); };

  const credits = $('.credits'); $('#credits-ouvrir').onclick = () => credits.showModal(); $('button', credits).onclick = () => credits.close();
}
